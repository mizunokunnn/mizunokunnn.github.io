# SQLプレイグラウンド

ブラウザだけで動くSQLの練習ページ。`index.html` 1ファイルに、SQLを動かすしくみ（SQLite）とデータが入っていて、外部とは通信しない。ファイルを直接開いても使える。

`index.html` と `data/opendata.sqlite` は自動生成なので、直すときは `src/`（TypeScript）か `data/*.csv` を直してから作り直す。

```
npm ci
npm run build
PLAYWRIGHT=<playwrightの場所> node tools/play.cjs   # 全部の課題の例と答えを確かめる
```

- `src/tasks.ts` 課題、`src/art.ts` 課題のイラスト、`src/judge.ts` 判定
- `src/main.ts` 画面、`src/worker.ts` SQLを動かす側、`src/chart.ts` グラフ、`src/complete.ts` 入力の候補
- `src/er.ts` と `src/er.css` ER図（`../data-lab/` でも使う）
- `src/errors.ts` エラーの日本語の説明、`src/schema.ts` 表と列の説明

## データ

`data/*.csv` は、独立行政法人統計センター「[教育用標準データセット（SSDSE）](https://www.nstac.go.jp/use/literacy/ssdse/)」の E-2026、B-2026、C-2026、F-2023v3 を加工したもの。使う列だけを選び、名前を短くし、地方の列を足し、買い物は1行に1品目の形に直した（「他の〜」の品目は除いた）。

新しい年のデータに変えるときは、CSVをダウンロードして `node data/import.ts <フォルダ>` を実行する。列の名前や年が変わったら `data/import.ts` を直す。課題の「クリア」の文にある数や順位も見直す。

## 同梱しているもの

- [sql.js](https://github.com/sql-js/sql.js)（MIT）と、その中の [SQLite](https://www.sqlite.org/)（パブリックドメイン）
- [CodeMirror](https://codemirror.net/)（MIT）
