# 仕訳道場

日商簿記3級の第1問（仕訳）を練習するページ。`index.html` 1ファイルで動き、外部とは通信しない。ファイルを直接開いても使える。

`index.html` は自動生成なので、直すときは `src/`（TypeScript）を直してから作り直す。

```
npm ci
npm run check                                  # 全問を300回ずつ作り、貸借や科目名を確かめる
FONT_DIR=<ttfの場所> npm run build              # 要 fonttools, brotli。BIZUDPGothic-Regular/Bold、KaiseiTokumin-ExtraBold
PLAYWRIGHT=<場所> node tools/play.cjs index.html 1280x720 <出力先>
```

- `src/questions1〜3.ts` 問題。1問は「文、借方、貸方、まちがいの選択肢、考え方」で、数字は出すたびに変わる
- 問題の `scope`：`old` は2027年3月まで、`new` は2027年4月から、`both` は両方。切りかえは入口の「受験する時期」
- `src/judge.ts` 採点と、まちがい方に合わせた助言（まぎらわしい科目の組は `PAIRS`）
- 勘定科目の名前・分類・意味は `../shared/accounts.ts`、提出用の記録は `../shared/record.ts` を使う
- 授業では `index.html#goods` のように、単元を直接開ける（`cash` `goods` `credit` `bills` `cogs` `fixed` `loans` `costs` `tax` `equity` `closing` `docs` `fix`、試合は `match`）
- 進みと記録は、共通のセーブ（`shared/save.ts`）で自動で残る

出題範囲は、日本商工会議所の[2027年度からの出題区分表の改定](https://www.kentei.ne.jp/wp/wp-content/uploads/2014/10/2027_kaitei_shushi_fixed.pdf)にもとづく。問題文は自作。
