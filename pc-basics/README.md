# はじめてのPC操作

画面の中の「練習用パソコン」を、本物のマウスとキーボードで動かしながら、パソコンの基本操作を身につけるハンズオン教材（全8つの練習）。
`index.html` 1つで動き、外部とは通信しない。つづきと記録は共通のセーブ（`shared/save.ts`）で、そのブラウザの中に自動で残る。「つづきを保存」のファイルで別の端末に移せて、「記録を消す」で消せる。練習のとちゅうは残らない（提出したいときは「記録を出す」で画像に保存し、Teamsの課題に添付する）。本物のファイルや設定にはさわらない。

## 直し方

`index.html` は自動生成なので、`src/` を直してからビルドする。
[google/fonts](https://github.com/google/fonts) の `ofl/bizudpgothic/` から、`BIZUDPGothic-Regular.ttf` と `BIZUDPGothic-Bold.ttf` を `fonts/` に置いておく（リポジトリには入れない）。

```sh
pip install fonttools brotli
npm install
npm run build
```

- `src/lessons.ts` 練習の指示、できたかどうかの判定、まちがえたときの返事
- `src/pc.ts` 練習用パソコン（電源、デスクトップ、ウィンドウ、ファイル、アプリ）
- `src/main.ts` 案内のらんと進行、`src/art.ts` 絵
- `../shared/record.ts` 学習の記録（ほかの教材と共通）

手順を足すときは、`ok`（できたの判定）と `fix`（とばしたときに同じ状態を作る操作）を必ず組にする。

文字は BIZ UDPGothic（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
