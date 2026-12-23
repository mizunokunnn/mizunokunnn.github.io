# Pythonプレイグラウンド

ブラウザだけで動くPythonの練習ページ。`index.html` 1ファイルにPython本体（Pyodide）も入っていて、外部とは通信しない。ファイルを直接開いても使える。

`index.html` は自動生成なので、直すときは `src/`（TypeScript）を直してから作り直す。

```
npm ci
npm run build
```

- `src/main.ts` 画面、`src/worker.ts` Pythonを動かす側、`src/runner.py` 生徒のコードの実行、`src/tracer.py` と `src/trace.ts` 変数トレース
- `src/errors.ts` エラーの日本語の説明、`src/samples.ts` 見本のコード、`src/theme.ts` コード欄の配色

## 同梱しているもの

- [Pyodide](https://github.com/pyodide/pyodide)（MPL-2.0）と、その中の [CPython](https://github.com/python/cpython)（PSF License）
- [CodeMirror](https://codemirror.net/)（MIT）
