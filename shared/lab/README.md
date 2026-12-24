# 情報Ⅰの体験教材（5つ）の共通部分

`mail-check`、`ai-words`、`digital-lab`、`web-studio`、`cipher-lab` の `index.html` は、ここのビルドで作る。それぞれ1ファイルで動き、外部とは通信しない。直すときは各フォルダの `src/` を直してから作り直す。

```
npm ci
pip install fonttools brotli   # 丸い書体を、使う文字だけにしぼるため
npm run build                 # 全部。1つだけなら npm run build -- cipher-lab
LC_ALL=C.UTF-8 PLAYWRIGHT=<playwrightの場所> CHROME=<Chromeの場所> node play.cjs <名前> <画像を置くフォルダ>
```

- `lab.ts` と `lab.css` 画面の部品と見た目、`build.ts` 1ファイルにまとめる処理、`play.cjs` 操作の確認
- `stage.ts` はじめの画面、案内役のふきだし、紙ふぶき。`people.ts` 花子とソラの絵
- 案内役は冒険ゲームの `*-adventure/src/chars.ts` を使う（書きかえない）。各教材の舞台と小さな絵は `src/art.ts`
- `card.ts` トップページのカードの絵（`photo/`）を、各教材の舞台から作る
- 提出用の記録は `../record.ts`（冒険ゲームと共通）
- `cipher-lab` のSHA-256は `../../white-hacker/src/sha256.ts` を使う
- `cipher-lab/src/rsa.ts` は、しくみを見るために数を小さくしたもの。本物の暗号には使えない
