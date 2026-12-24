# 情報Ⅰの体験教材（5つ）の共通部分

`mail-check`、`ai-words`、`digital-lab`、`web-studio`、`cipher-lab` の `index.html` は、ここのビルドで作る。それぞれ1ファイルで動き、外部とは通信しない。直すときは各フォルダの `src/` を直してから作り直す。

```
npm ci
npm run build                 # 全部。1つだけなら npm run build -- cipher-lab
LC_ALL=C.UTF-8 PLAYWRIGHT=<playwrightの場所> CHROME=<Chromeの場所> node play.cjs <名前> <画像を置くフォルダ>
```

- `lab.ts` と `lab.css` 画面の部品と見た目、`build.ts` 1ファイルにまとめる処理、`play.cjs` 操作の確認
- 提出用の記録は `../record.ts`（冒険ゲームと共通）
- `cipher-lab` のSHA-256は `../../white-hacker/src/sha256.ts` を使う
- `cipher-lab/src/rsa.ts` は、しくみを見るために数を小さくしたもの。本物の暗号には使えない
