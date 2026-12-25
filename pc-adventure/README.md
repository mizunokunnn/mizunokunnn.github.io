# パチとPCの大冒険

ちぢんだ主人公が、電気の子「パチ」とパソコンの中を旅する、五大装置の学習ゲーム（全5章）。話の順では「[パチとデジタルの大冒険](../digital-adventure/)」の次。
`index.html` 1つで動き、外部とは通信しない。つづきと記録は共通のセーブ（`shared/save.ts`）で、そのブラウザの中に自動で残る。「つづきを保存」のファイルで別の端末に移せて、「記録を消す」で消せる。ボタンはタイトルと「メニュー」にある。

## 直し方

`index.html` は自動生成なので、`src/` を直してからビルドする。

```sh
pip install fonttools brotli
npm install
python3 ../shared/yomi.py $(basename "$PWD")   # せりふを変えたとき（ふりがなの表。要 sudachipy）
npm run build
```

- `src/chars.ts` 登場人物の絵、`src/scenes.ts` `src/scenes2.ts` 背景
- `src/ch1.ts`〜`src/ch5.ts` 章ごとのせりふと流れ、`src/quiz.ts` クイズ、`src/games.ts` `src/games2.ts` ミニゲーム
- `src/ui.ts` 会話、カメラ、歩く操作

文字は M PLUS Rounded 1c（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
