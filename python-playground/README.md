# Pythonプレイグラウンド

ブラウザだけで動くPythonの練習ページ。`index.html` 1ファイルにPython本体（Pyodide）も入っていて、外部とは通信しない。ファイルを直接開いても使える。

`index.html` は自動生成なので、直すときは `src/`（TypeScript）を直してから作り直す。

```
npm ci
npm run build
PLAYWRIGHT=<playwrightの場所> node tools/play.cjs   # 全部の課題の答えと、提出用の記録を確かめる
```

- `src/main.ts` 画面、`src/worker.ts` Pythonを動かす側、`src/runner.py` 生徒のコードの実行、`src/tracer.py` と `src/trace.ts` 変数トレース
- `src/errors.ts` エラーの日本語の説明、`src/samples.ts` 見本のコード、`src/theme.ts` コード欄の配色
- `src/tasks.ts` 課題の問題・ヒント・答え・判定のデータ、`src/scenes.ts` 課題のイラスト、`src/challenge.ts` 課題モードの画面
- `src/asks.ts` クリアしたあとに書く「なぜ」の問い。課題を足したら、ここにも足す。提出用の記録は `../shared/record.ts` と `../shared/why.ts`
- `src/race.ts` と `src/algorithms.ts` 計算量の競争アニメーション、`src/measure.ts` 生徒のコードが比べた回数のグラフ

課題を足すときは、`src/tasks.ts` に問題を、`src/scenes.ts` に同じ `id` の絵を足す。アドレスの後ろに `#task=menu` のように付けると、その課題が開く。`#race=search` と `#race=sort` は競争アニメーション。

## 同梱しているもの

- [Pyodide](https://github.com/pyodide/pyodide)（MPL-2.0）と、その中の [CPython](https://github.com/python/cpython)（PSF License）
- [CodeMirror](https://codemirror.net/)（MIT）
