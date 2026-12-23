"""実行した行と、そのときの変数の中身を記録する。"""
import ast
import inspect
import json
import sys
import types

import _playground as host

MAX_ROWS = 500
MAX_STEPS = 20_000
MAX_ITEMS = 50
MAX_TEXT = 100

_HIDDEN = (
    types.ModuleType,
    types.FunctionType,
    types.BuiltinFunctionType,
    types.MethodType,
    type,
)


def show(value, depth=0):
    """画面用の文字列。生徒が作った __repr__ は呼ばない（print などの副作用を避ける）。"""
    kind = type(value)
    if kind is str:
        if len(value) > MAX_TEXT:
            return f"{value[:MAX_TEXT]!r}…（全{len(value)}文字）"
        return repr(value)
    if kind is int:
        return repr(value) if value.bit_length() < 1000 else "（とても大きい整数）"
    if value is None or kind in (bool, float, complex, range):
        return repr(value)
    if kind in (list, tuple, set, frozenset, dict):
        if depth >= 3:
            return "…"
        items = []
        for item in value:
            if len(items) == MAX_ITEMS:
                items.append(f"…（全{len(value)}個）")
                break
            text = show(item, depth + 1)
            items.append(f"{text}: {show(value[item], depth + 1)}" if kind is dict else text)
        body = ", ".join(items)
        if kind is list:
            return f"[{body}]"
        if kind is tuple:
            return f"({body},)" if len(value) == 1 else f"({body})"
        return f"{{{body}}}" if value or kind is dict else "set()"
    if kind.__module__ == "__main__":
        if depth >= 3:
            return kind.__name__
        inside = getattr(value, "__dict__", {})
        return f"{kind.__name__}({', '.join(f'{k}={show(v, depth + 1)}' for k, v in list(inside.items()))})"
    try:
        text = repr(value)
    except Exception:
        return kind.__name__
    return text if len(text) <= MAX_TEXT else text[:MAX_TEXT] + "…"


class Lines:
    """コードの形から分かる、行番号ごとの情報。"""

    def __init__(self, tree):
        # 1つの文なのに行の合図が何度も来る行 -> その文の最初の行（複数行の文と、内包表記）
        self.start = {}
        self.targets = {}  # 最初の行 -> 代入先の変数名（同じ値を入れ直したときも色をつけるため）
        self.loops = {}  # for と while の行 -> (forの変数名, くり返す部分の行の範囲)
        compound = set()
        for node in ast.walk(tree):
            if not isinstance(node, ast.stmt):
                continue
            last = node.end_lineno
            body = getattr(node, "body", None)
            if body:
                compound.add(node.lineno)
                last = max(node.lineno, body[0].lineno - 1)
                if isinstance(node, (ast.For, ast.While)) and body[0].lineno > node.lineno:
                    names = self._names([node.target]) if isinstance(node, ast.For) else set()
                    self.loops[node.lineno] = names, range(body[0].lineno, body[-1].end_lineno + 1)
            repeats = not body and any(
                isinstance(part, (ast.ListComp, ast.SetComp, ast.DictComp)) for part in ast.walk(node)
            )
            if (last > node.lineno or repeats) and not isinstance(node, ast.Try):
                for line in range(node.lineno, last + 1):
                    self.start[line] = node.lineno
            if isinstance(node, ast.Assign):
                self.targets.setdefault(node.lineno, set()).update(self._names(node.targets))
            elif isinstance(node, (ast.AugAssign, ast.AnnAssign)) and node.value:
                self.targets.setdefault(node.lineno, set()).update(self._names([node.target]))
        # 「if a: b = 1」のような1行の書き方は、代入まで進んだかを行番号だけでは決められない
        for line in compound:
            self.targets.pop(line, None)

    @staticmethod
    def _names(targets):
        return {
            part.id
            for target in targets
            for part in ast.walk(target)
            if isinstance(part, ast.Name) and isinstance(part.ctx, ast.Store)
        }


class Tracer:
    """実行した行を1つずつ、終わった時点の変数の中身といっしょに送る。"""

    def __init__(self, filename, tree):
        self._file = filename
        self._lines = Lines(tree)
        self._line = 0
        self._waiting = False  # _line の行をまだ送っていない
        self._failed = False
        self._output = ""
        self._rows = 0
        self._steps = 0
        self._globals = {}
        self._locals = {}  # 実行中の関数ごとの、前に見たときの中身

    def printed(self, text):
        if len(self._output) <= MAX_TEXT:
            self._output += text[: MAX_TEXT + 1]

    def _look(self, variables, prefix):
        return {
            prefix + name: show(value)
            for name, value in list(variables.items())
            if not name.startswith(("_", ".")) and not isinstance(value, _HIDDEN)
        }

    def _go(self, line):
        self._line = self._lines.start.get(line, line)
        self._waiting = True

    def _record(self, frame, next_line=0, note=""):
        """直前に実行した行を送る。"""
        before = self._globals
        now = self._globals = self._look(frame.f_globals, "")
        scope = ""
        if frame.f_code.co_name != "<module>":
            scope = frame.f_code.co_name + ":"
            before = before | self._locals.get(frame, {})
            mine = self._locals[frame] = self._look(frame.f_locals, scope)
            now = now | mine
        if not self._waiting:
            return
        self._waiting = False

        assigned = set()
        if self._failed:
            note = "error"
        else:
            assigned |= self._lines.targets.get(self._line, set())
            if self._line in self._lines.loops:
                names, body = self._lines.loops[self._line]
                if next_line in body:
                    assigned |= names
                else:
                    note = "loopEnd"
        self._failed = False
        assigned = {scope + name if scope + name in now else name for name in assigned}

        output, self._output = self._output, ""
        if len(output) > MAX_TEXT:
            output = output[:MAX_TEXT] + "…"
        self._rows += 1
        host.trace(json.dumps({
            "line": self._line,
            "changed": [name for name in now if now[name] != before.get(name) or name in assigned]
            + [name for name in before if name not in now],
            "values": now,
            "output": output.removesuffix("\n"),
            "note": note,
        }))

    def _stop(self):
        sys.settrace(None)
        self._locals.clear()
        host.traceFull()

    def __call__(self, frame, event, arg):
        try:
            return self._watch(frame, event, arg)
        except RecursionError:
            # 記録する側で深さの上限に当たった。生徒のコードの行でエラーになるよう、記録だけやめる
            self._stop()
            return None

    def _watch(self, frame, event, arg):
        code = frame.f_code
        if code.co_filename != self._file:
            return None
        if code.co_name != "<module>" and (code.co_name[0] == "<" or not code.co_flags & inspect.CO_OPTIMIZED):
            return None  # 内包表記、lambda、classの中身は、外側の1行として扱う
        if event == "exception":
            if issubclass(arg[0], Exception):
                self._failed = True
            elif not issubclass(arg[0], SystemExit):
                self._waiting = False  # 入力待ちで中断した行は、まだ終わっていない
            return self
        self._steps += 1
        if self._rows >= MAX_ROWS or self._steps > MAX_STEPS:
            self._stop()
            return None
        if event == "call":
            self._waiting = False
            if code.co_name != "<module>" and frame not in self._locals:
                self._go(frame.f_lineno)  # 引数は def の行で入る
                self._record(frame, note="call")
        elif event == "line":
            line = frame.f_lineno
            same = self._lines.start.get(line) == self._line
            if not (self._waiting and same):
                self._record(frame, line)
                self._go(line)
        elif event == "return":
            failed = self._failed
            self._record(frame)
            if not code.co_flags & inspect.CO_GENERATOR:
                self._locals.pop(frame, None)
            caller = frame.f_back
            if caller and caller.f_code.co_filename == self._file:
                self._go(caller.f_lineno)
                self._failed = failed and arg is None
        return self
