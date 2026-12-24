# パチとセキュリティの大冒険

「[パチとPCの大冒険](../pc-adventure/)」「[パチとネットワークの大冒険](../network-adventure/)」に続く、話の順で最後の作品。2人になったパチのうち、本物を見分ける旅をしながら、情報セキュリティを学ぶゲーム（全6章）。
`index.html` 1つで動き、外部とは通信しない。名前や記録も保存しない。1章の名前の入力欄は「だまされる体験」のしかけで、入力した名前はどこにも送らない。

## 直し方

`index.html` は自動生成なので、`src/` を直してからビルドする。

```sh
pip install fonttools brotli
npm install
npm run build
```

- `src/chars.ts` 登場人物の絵、`src/scenes.ts` `src/scenes2.ts` 背景
- `src/ch1.ts`〜`src/ch6.ts` 章ごとのせりふと流れ、`src/quiz.ts` クイズ、`src/games.ts` ミニゲーム
- `src/crew.ts` 場面のはじめかた、`src/ui.ts` 会話、カメラ、歩く操作

文字は M PLUS Rounded 1c（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
