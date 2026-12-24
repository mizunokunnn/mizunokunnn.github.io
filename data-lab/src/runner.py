"""生徒のコードを実行し、表とグラフとエラーを画面に渡す。"""
import ast
import base64
import builtins
import io
import json
import linecache
import logging
import sys
import traceback
import warnings

import _playground as host

logging.disable(logging.WARNING)
warnings.filterwarnings("ignore", module=r"matplotlib|<")

import matplotlib

matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd
from matplotlib import font_manager

FILE = "main.py"
FONT = "/home/pyodide/font.ttf"

font_manager.fontManager.addfont(FONT)
matplotlib.rcParams.update({
    "font.family": font_manager.FontProperties(fname=FONT).get_name(),
    "axes.unicode_minus": False,
    "figure.figsize": (8, 4.8),
    "figure.dpi": 130,
    "figure.autolayout": True,
    "font.size": 12,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.axisbelow": True,
})
_defaults = dict(matplotlib.rcParams)
pd.set_option("display.unicode.east_asian_width", True, "display.width", 100, "display.max_columns", 20)


class _Stream:
    encoding = "utf-8"
    errors = "strict"

    def __init__(self, err):
        self._err = err

    def write(self, text):
        if text:
            host.write(str(text), self._err)
        return len(text)

    def flush(self):
        host.flush()

    def isatty(self):
        return False

    def writable(self):
        return True


def _show(*_, **__):
    """plt.show() の代わり。いまあるグラフを画像にして画面に出す。"""
    for number in plt.get_fignums():
        figure = plt.figure(number)
        if figure.axes:
            image = io.BytesIO()
            figure.savefig(image, format="png", facecolor="white")
            host.image(base64.b64encode(image.getvalue()).decode())
    plt.close("all")


def _input(prompt="", /):
    raise RuntimeError("input is not available")


def _cell(value):
    if value is None or value is pd.NaT or (isinstance(value, float) and value != value):
        return None
    if isinstance(value, bool):
        return str(value)
    if hasattr(value, "item"):
        value = value.item()
    return value if isinstance(value, (int, float)) and abs(value) != float("inf") else str(value)


def _table(value):
    """最後の行に書いた表を、見やすい表で出す。"""
    if isinstance(value, pd.Series):
        value = value.to_frame(value.name if value.name is not None else "")
    part = value.head(200)
    index = [" ".join(map(str, i)) if isinstance(i, tuple) else str(i) for i in part.index]
    columns = [" ".join(map(str, c)) if isinstance(c, tuple) else str(c) for c in part.columns]
    rows = [[_cell(v) for v in row] for row in part.itertuples(index=False, name=None)]
    names = [str(n) for n in value.index.names if n is not None]
    host.table(json.dumps({"index": index, "indexName": " ".join(names), "columns": columns, "rows": rows, "total": len(value)}, ensure_ascii=False))


def _describe(exc):
    report = traceback.TracebackException.from_exception(exc)
    line = None
    if isinstance(exc, SyntaxError) and exc.filename == FILE:
        line = exc.lineno
        message = exc.msg
    else:
        message = "".join(report.format_exception_only()).strip().removeprefix(type(exc).__name__).removeprefix(": ")
        mine = [frame.lineno for frame in report.stack if frame.filename == FILE]
        line = mine[-1] if mine else None
    return {
        "type": type(exc).__name__,
        "message": message,
        "line": line,
        "source": linecache.getline(FILE, line) if line else "",
        "traceback": "".join(report.format_exception_only()),
    }


plt.show = _show


def run(code):
    """エラーの内容（JSON）を返す。正常なら "null"。"""
    sys.stdout, sys.stderr = _Stream(False), _Stream(True)
    builtins.input = _input
    builtins.exit = builtins.quit = sys.exit
    plt.close("all")
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        matplotlib.rcParams.update(_defaults)
    linecache.cache[FILE] = (len(code), None, code.splitlines(keepends=True), FILE)
    main = type(sys)("__main__")
    main.__dict__.update({"__builtins__": builtins, "__file__": FILE})
    sys.modules["__main__"] = main
    try:
        tree = ast.parse(code, FILE)
        last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, FILE, "exec"), main.__dict__)
        if last:
            value = eval(compile(ast.Expression(last.value), FILE, "eval"), main.__dict__)
            if isinstance(value, (pd.DataFrame, pd.Series)):
                _table(value)
        _show()
    except SystemExit:
        _show()
    except BaseException as exc:
        _show()
        return json.dumps(_describe(exc))
    return "null"
