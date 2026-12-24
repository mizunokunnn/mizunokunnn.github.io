# パチとデジタルの大冒険

「[パチとPCの大冒険](../pc-adventure/)」「[パチとネットワークの大冒険](../network-adventure/)」「[パチとセキュリティの大冒険](../security-adventure/)」に続く4作目。色あせて消えかけた絵を0と1に変えて救い出しながら、情報のデジタル化を学ぶゲーム（全6章）。
`index.html` 1つで動き、外部とは通信しない。名前や記録も保存しない。

## 直し方

`index.html` は自動生成なので、`src/` を直してからビルドする。

```sh
pip install fonttools brotli
npm install
npm run build
```

- `src/chars.ts` 登場人物の絵、`src/scenes.ts` `src/scenes2.ts` 背景
- `src/ch1.ts`〜`src/ch6.ts` 章ごとのせりふと流れ、`src/quiz.ts` クイズ、`src/games.ts` ミニゲーム
- `src/pixels.ts` ドットなどの画素の絵。`src/chars.ts` の `hinata` を、ます目で区切って写したもの
- `src/crew.ts` 場面のはじめかた、`src/ui.ts` 会話、カメラ、歩く操作

文字は M PLUS Rounded 1c（SIL Open Font License、`OFL.txt`）を、使う字だけにしぼって埋めこんでいる。
