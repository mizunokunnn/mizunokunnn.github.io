"""変数に値が入ったところを、行番号といっしょに記録する。"""
import ast
import json
import sys
import types

import _playground as host

MAX_ROWS = 300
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


def find_targets(tree):
    """行番号ごとの代入先。同じ値をもう一度入れた行も表に出すために使う。

    値は (変数名の集まり, forの本体の行の範囲)。forでなければ範囲は None。
    実行されたかどうかを行番号だけで決められない書き方は含めない。
    """
    found = {}
    compound = set()
    for node in ast.walk(tree):
        if hasattr(node, "body") and hasattr(node, "lineno"):
            compound.add(node.lineno)
        body = None
        if isinstance(node, ast.Assign):
            targets = node.targets
        elif isinstance(node, (ast.AugAssign, ast.AnnAssign)) and node.value:
            targets = [node.target]
        elif isinstance(node, ast.For) and node.body[0].lineno > node.lineno:
            targets = [node.target]
            body = range(node.body[0].lineno, node.body[-1].end_lineno + 1)
        else:
            continue
        if body is None and node.lineno != node.end_lineno:
            continue
        names = {
            part.id
            for target in targets
            for part in ast.walk(target)
            if isinstance(part, ast.Name) and isinstance(part.ctx, ast.Store)
        }
        found.setdefault(node.lineno, []).append((names, body))
    return {
        line: entries
        for line, entries in found.items()
        if line not in compound or all(body for _, body in entries)
    }


class Tracer:
    def __init__(self, filename, tree):
        self._targets = find_targets(tree)
        self._failed = False
        self._file = filename
        self._line = 0
        self._rows = 0
        self._steps = 0
        self._globals = {}
        self._locals = {}  # 実行中の関数ごとの、前に見たときの中身

    def _look(self, variables, prefix):
        return {
            prefix + name: show(value)
            for name, value in list(variables.items())
            if not name.startswith(("_", ".")) and not isinstance(value, _HIDDEN)
        }

    def _assigned(self, frame, now, next_line):
        """直前に実行した行で値が入った変数。"""
        if self._failed:
            return set()
        scope = frame.f_code.co_name + ":"
        keys = set()
        for names, body in self._targets.get(self._line, ()):
            if body is None or next_line in body:
                keys |= {scope + n if scope + n in now else n for n in names}
        return keys

    def _go(self, line):
        self._line = line
        self._failed = False

    def _record(self, frame, next_line=0):
        """値が入った変数があれば、直前に実行した行の結果として送る。"""
        before = self._globals
        now = self._globals = self._look(frame.f_globals, "")
        if frame.f_code.co_name != "<module>":
            before = before | self._locals.get(frame, {})
            mine = self._locals[frame] = self._look(frame.f_locals, frame.f_code.co_name + ":")
            now = now | mine
        assigned = self._assigned(frame, now, next_line)
        changed = [name for name in now if now[name] != before.get(name) or name in assigned]
        changed += [name for name in before if name not in now]
        if not changed:
            return
        self._rows += 1
        host.trace(json.dumps({"line": self._line, "changed": changed, "values": now}))

    def _stop(self):
        sys.settrace(None)
        self._locals.clear()
        host.traceFull()

    def __call__(self, frame, event, _arg):
        try:
            return self._watch(frame, event)
        except RecursionError:
            # 記録する側で深さの上限に当たった。生徒のコードの行でエラーになるよう、記録だけやめる
            self._stop()
            return None

    def _watch(self, frame, event):
        code = frame.f_code
        if code.co_filename != self._file or (code.co_name[0] == "<" and code.co_name != "<module>"):
            return None
        if event == "exception":
            self._failed = True
            return self
        self._steps += 1
        if self._rows >= MAX_ROWS or self._steps > MAX_STEPS:
            self._stop()
            return None
        if event == "call":
            self._go(frame.f_lineno)  # 引数は def の行で入る
            if code.co_name != "<module>":
                self._record(frame)
        elif event == "line":
            self._record(frame, frame.f_lineno)
            self._go(frame.f_lineno)
        elif event == "return":
            self._record(frame)
            self._locals.pop(frame, None)
            caller = frame.f_back
            if caller and caller.f_code.co_filename == self._file:
                failed = self._failed
                self._go(caller.f_lineno)
                self._failed = failed
        return self
