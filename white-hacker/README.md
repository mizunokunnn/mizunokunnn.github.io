# ホワイトハッカー

架空の港町ミナト市で、頼まれたシステムの弱点を見つけ、直し、報告書を書く、情報セキュリティの学習ゲーム（全6つの依頼）。
`index.html` 1つで動き、外部とは通信しない。つづきと記録は共通のセーブ（`shared/save.ts`）で、そのブラウザの中に自動で残る。「つづきを保存」のファイルで別の端末に移せて、「記録を消す」で消せる。依頼のとちゅうは残らない。

生徒が入力したSQLやスクリプトは、ゲームの中の模型が読みとるだけで、本物としては実行しない。

## 直し方

`index.html` は自動生成なので、`src/` を直してからビルドする。
[google/fonts](https://github.com/google/fonts) の `ofl/` から、`BIZUDPGothic-Regular.ttf`、`BIZUDPGothic-Bold.ttf`、`BIZUDGothic-Regular.ttf`、`DelaGothicOne-Regular.ttf` を `fonts/` に置いておく（リポジトリには入れない）。

```sh
pip install fonttools brotli
npm install
npm run build
```

- `src/missions/m1.ts`〜`m6.ts` 依頼ごとのせりふ、サイト、直し方、報告書の問題
- `src/desk.ts` 依頼中の画面、`src/main.ts` 表紙・街・依頼書・認定証
- `src/practice.ts` 依頼3と6の前の、SQLとターミナルの練習
- `src/web.ts` ゲームの中のブラウザ、`src/sql.ts` データベース、`src/shell.ts` ターミナル
- `src/art.ts` 絵、`src/save.ts` 記録と、前の版の再開コードの読みとり

文字は BIZ UDPGothic、BIZ UDGothic、Dela Gothic One（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
