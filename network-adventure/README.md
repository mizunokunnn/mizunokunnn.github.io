# パチとネットワークの大冒険

「[パチとPCの大冒険](../pc-adventure/)」の続編。友だちへのひとことの返事を4つに分け、主人公・パチ・ネジまる・ホコリンの4人で運ぶ、ネットワークの学習ゲーム（全6章）。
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
- `src/ch1.ts`〜`src/ch6.ts` 章ごとのせりふと流れ、`src/quiz.ts` クイズ、`src/games.ts` `src/games2.ts` ミニゲーム
- `src/crew.ts` 4人の仲間の登場、`src/ui.ts` 会話、カメラ、歩く操作

文字は M PLUS Rounded 1c（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
