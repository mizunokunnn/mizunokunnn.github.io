"""生徒のコードを実行し、エラーを画面用の形にまとめる。"""
import ast
import builtins
import json
import linecache
import random
import sys
import time
import traceback

import _playground as host
from _tracer import Tracer
from pyodide.ffi import can_run_sync, run_sync

FILE = "main.py"


class _NeedInput(BaseException):
    """途中で待てないブラウザで、入力が足りなくなった合図。"""


class _Stream:
    encoding = "utf-8"
    errors = "strict"

    def __init__(self, err):
        self._err = err

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError(f"write() argument must be str, not {type(text).__name__}")
        if text:
            host.write(text, self._err)
            if _tracer and not self._err:
                _tracer.printed(text)
        return len(text)

    def writelines(self, lines):
        for line in lines:
            self.write(line)

    def flush(self):
        host.flush()

    def isatty(self):
        return False

    def writable(self):
        return True


class _Stdin:
    encoding = "utf-8"

    def readline(self, *_):
        return builtins.input() + "\n"

    def __iter__(self):
        while True:
            yield self.readline()


_inputs = []
_tracer = None


def _input(prompt="", /):
    sys.stdout.write(str(prompt))
    host.flush()
    if can_run_sync():
        return run_sync(host.ask())
    if _inputs:
        return _inputs.pop(0)
    raise _NeedInput


_real_sleep = time.sleep


def _sleep(seconds, /):
    host.flush()
    _real_sleep(seconds)


def _describe(exc):
    report = traceback.TracebackException.from_exception(exc)
    # 実行のしくみ側の行は見せず、生徒のコードの行だけ残す
    seen = report
    while seen is not None:
        seen.stack = traceback.StackSummary.from_list(
            [frame for frame in seen.stack if frame.filename == FILE]
        )
        seen = seen.__cause__ or seen.__context__
    line = None
    if isinstance(exc, SyntaxError) and exc.filename == FILE:
        line = exc.lineno
        message = exc.msg
    else:
        # 「Did you mean」の候補は、表示用の文にだけ付く
        shown = "".join(report.format_exception_only()).strip()
        message = shown.removeprefix(type(exc).__name__).removeprefix(": ")
        if report.stack:
            line = report.stack[-1].lineno
    return {
        "type": type(exc).__name__,
        "message": message,
        "line": line,
        "source": linecache.getline(FILE, line) if line else "",
        "traceback": "".join(report.format()),
    }


def _prepare(code):
    """生徒のコードを動かす場所を、毎回新しく作る。"""
    linecache.cache[FILE] = (len(code), None, code.splitlines(keepends=True), FILE)
    main = type(sys)("__main__")
    main.__dict__.update({"__builtins__": builtins, "__file__": FILE})
    sys.modules["__main__"] = main
    return main


def run(code, inputs, seed):
    """エラーの内容（JSON）を返す。正常なら "null"、入力待ちなら "input"。"""
    global _tracer
    _tracer = None
    _inputs[:] = json.loads(inputs)
    sys.stdout, sys.stderr = _Stream(False), _Stream(True)
    sys.stdin = _Stdin()
    builtins.input = _input
    builtins.exit = builtins.quit = sys.exit
    time.sleep = _sleep
    random.seed(seed)
    main = _prepare(code)
    try:
        tree = ast.parse(code, FILE)
        program = compile(tree, FILE, "exec")
        _tracer = Tracer(FILE, tree)
        sys.settrace(_tracer)
        try:
            exec(program, main.__dict__)
        finally:
            sys.settrace(None)
    except _NeedInput:
        return "input"
    except SystemExit as exc:
        if exc.code not in (None, 0) and not isinstance(exc.code, int):
            print(exc.code, file=sys.stderr)
    except BaseException as exc:
        return json.dumps(_describe(exc))
    return "null"


class _TooMuch(BaseException):
    """判定のとき、表示が多すぎる合図。"""


class _Capture(_Stream):
    def __init__(self):
        super().__init__(False)
        self.parts = []
        self._size = 0

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError(f"write() argument must be str, not {type(text).__name__}")
        self.parts.append(text)
        self._size += len(text)
        if self._size > 10_000:
            raise _TooMuch
        return len(text)

    def flush(self):
        pass

    def take(self):
        text = "".join(self.parts)
        self.parts.clear()
        return text


def _replace_lists(tree, given):
    """「points = [...]」の右側を、判定用のリストに入れかえる。main に加える変数を返す。"""
    left = dict(given)
    hidden = {f"<{name}>": values for name, values in given.items()}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            name = node.targets[0].id
            if left.pop(name, None) is not None:
                node.value = ast.copy_location(ast.Name(f"<{name}>", ast.Load()), node.value)
    return hidden | left


def _set_scene(output, test):
    """画面の代わりに output へ出し、input には用意した値を渡す。"""
    inputs = list(test.get("inputs", []))

    def next_input(prompt="", /):
        str(prompt)
        if not inputs:
            raise _NeedInput
        return inputs.pop(0)

    sys.stdout, sys.stderr = output, _Capture()
    sys.stdin = _Stdin()
    builtins.input = next_input
    builtins.exit = builtins.quit = sys.exit
    time.sleep = lambda seconds, /: None
    random.seed(0)


def judge(code, test):
    """課題の判定を1回行う。inputのメッセージは結果に入れない。"""
    global _tracer
    _tracer = None
    test = json.loads(test)
    capture = _Capture()
    _set_scene(capture, test)
    main = _prepare(code)
    error = None
    problem = ""
    try:
        tree = ast.parse(code, FILE)
        main.__dict__.update(_replace_lists(tree, test.get("given", {})))
        try:
            exec(compile(tree, FILE, "exec"), main.__dict__)
        except SystemExit:
            pass
        if call := test.get("call"):
            capture.take()
            if not callable(getattr(main, call.partition("(")[0], None)):
                problem = "missing"
            else:
                value = eval(compile(call, "<judge>", "eval"), main.__dict__)
                capture.take()
                capture.write(str(value))
    except _NeedInput:
        problem = "input"
    except _TooMuch:
        problem = "flood"
    except BaseException as exc:
        error = _describe(exc)
    output = "" if problem == "flood" else capture.take()
    return json.dumps({"output": output, "error": error, "problem": problem})


def _counted(values):
    """比べられた回数を数える整数のリストと、回数を返す関数を作る。

    同じ組を続けて比べたとき（if a == b のあとの elif a < b など）は、1回と数える。
    """
    count = 0
    last = None

    def counting(name):
        compare = getattr(int, name)

        def method(self, other):
            nonlocal count, last
            pair = (id(self), id(other) if type(other) is Counted else None)
            if pair != last:
                last = pair
                count += 1
            return compare(self, other)

        return method

    names = ("__lt__", "__le__", "__gt__", "__ge__", "__eq__", "__ne__")
    Counted = type("int", (int,), {name: counting(name) for name in names} | {"__hash__": int.__hash__})
    return [Counted(value) for value in values], lambda: count


def measure(code, test):
    """リストの中の値を比べた回数を数える。表示は時間がかかるので、しない。"""
    global _tracer
    _tracer = None
    test = json.loads(test)
    _set_scene(_Capture(), test)
    main = _prepare(code)
    (name, values), = test["given"].items()
    counted, total = _counted(values)
    real_print = builtins.print
    builtins.print = lambda *args, **options: None
    try:
        tree = ast.parse(code, FILE)
        main.__dict__.update(_replace_lists(tree, {name: counted}))
        exec(compile(tree, FILE, "exec"), main.__dict__)
    except SystemExit:
        pass
    except BaseException:
        return json.dumps({"count": None})
    finally:
        builtins.print = real_print
    return json.dumps({"count": total()})
