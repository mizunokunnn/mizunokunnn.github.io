# 情報Ⅰの体験教材の共通部分

`mail-check`、`ai-words`、`digital-lab`、`web-studio`、`cipher-lab`、`data-cleaning`、`exam-practice`、`design-fix`、`rights-court`、`media-check` の `index.html` は、ここのビルドで作る。それぞれ1ファイルで動き、外部とは通信しない。直すときは各フォルダの `src/` を直してから作り直す。

```
npm ci
pip install fonttools brotli   # 丸い書体を、使う文字だけにしぼるため
npm run build                 # 全部。1つだけなら npm run build -- cipher-lab
LC_ALL=C.UTF-8 PLAYWRIGHT=<playwrightの場所> CHROME=<Chromeの場所> node play.cjs <名前> <画像を置くフォルダ>
```

- `lab.ts` と `lab.css` 画面の部品と見た目、`build.ts` 1ファイルにまとめる処理、`play.cjs` 操作の確認
- `stage.ts` はじめの画面、案内役のふきだし、紙ふぶき。`people.ts` 花子とソラの絵
- 案内役は冒険ゲームの `*-adventure/src/chars.ts` を使う（書きかえない）。各教材の舞台と小さな絵は `src/art.ts`
- `web-studio` だけは、PythonとSQLのプレイグラウンドに見た目をそろえる（表紙とキャラなし、`lab.css` は使わない）
- `web-studio/src/tasks.ts` が課題（16問）。`play.cjs` が、最初は未クリアで答えの例だとクリアになることを全問確かめる。課題の `id` は記録に使うので変えない
- `problem-solving`（売店の行列をなくせ！）も同じビルドで作る。列の計算は `src/sim.ts`、せりふと問題は `src/data.ts`。対策の秒数を変えたら、1つだけでは目標にとどかず、2つでとどくことを確かめる。途中の答えは端末の localStorage にだけ残す
- `exam-practice`（情報Ⅰ 問題道場）の4択問題は `src/bank/`。記録は番号で覚えるので、問題は各分野の最後に足し、途中に入れたり消したりしない。数が毎回変わる計算問題は `bank/calc.ts`。共通テストに似せた模試は `mock1.ts` から `mock5.ts`（次の回は同じ形のファイルを作り、`sets.ts` の `PAPERS` に足す。短い書き方は `make.ts`、図は `figs.ts`）、通して解く画面は `paper.ts`。分野別の大問は `src/data.ts`、`program.ts`、`network.ts`、`stats.ts`。URLに `#net` のように分野の名前を付けると、その分野だけを選んだ状態で開く。はじめの画面とキャラは置かず、見た目は質素にする（利用者の希望）。白地に文字と細い線だけにし、書体は埋めこまない（`build.ts` の `bare`）
- `exam-practice` の問題を直したら `node exam-check.ts` を必ず動かす。計算で出せる答え、配点、記号の順、選択肢の数を、問題文とは別に確かめる。問題の `id` は途中の記録に使うので変えない。`play.cjs` は `ONLY=問題`、`ONLY=大問`、`ONLY=模試` で分けて同時に動かせる
- `exam-practice/src/run.ts` は、共通テストの書き方のプログラムを1行ずつ動かす。教材に出てくる書き方だけに対応
- `card.ts` トップページのカードの絵（`photo/`）を、`web-studio` を除く各教材の舞台から作る
- `data-cleaning/src/data.ts` が架空のアンケートと、直す20か所の答え。値を変えたら `play.cjs` の度数と平均も合わせる
- 提出用の記録は `../record.ts`（冒険ゲームと共通）。提出先はTeamsの課題で、画像1枚を添付する形
- 記録の一番上には3観点の評価欄を出す（`../grade.ts`）。新しい教材では、`openRecord` に渡す並びを `withSheet` で包み、やった数とできた数の文（`did`）を渡す。A・B・Cの目安は出さない（利用者の希望）。確認は `node shared/sheet-check.cjs`
- 理由を書く欄は `../why.ts`（論理回路メーカー、SQL、Pythonの2つで使う）。`logic-maker/index.html` は手で書いた1ファイルなので、`record.ts`、`why.ts`、`grade.ts` を直したら `npm run embed` で埋めこみ直し、`node logic-check.cjs` で確かめる
- `cipher-lab` のSHA-256は `../../white-hacker/src/sha256.ts` を使う
- `cipher-lab/src/rsa.ts` は、しくみを見るために数を小さくしたもの。本物の暗号には使えない
- `design-fix` の作品は `src/data.ts`。`good` が直した例で、`play.cjs` はその形まで実際に操作して、点検が全部できることを確かめる。点検の中身は `src/check.ts`
- `flow-studio`（フローチャート工房）も同じビルドで作る。課題は `flow-studio/src/tasks.ts`（`id` は記録に使うので変えない）、図の形は `chart.ts`、動かすしくみは `engine.ts`。確認は `flow-studio/test.cjs` で、`play.cjs` から呼ばれる（`ONLY=課題` か `ONLY=ほか` で半分ずつ動く）
- `rights-court`（SNSトラブル裁判所）と `media-check`（うわさの出どころをさがせ！）は、`kit.ts` と `kit.css` の部品（仕分けカード、確認問題、記入欄、途中の保存）を使う。問題と事件は、それぞれの `src/data.ts`。確認は各フォルダの `test.cjs` で、`play.cjs` から呼ばれる
- `rights-court` の法律の内容は2026年12月に公式資料で確かめた（資料名は `data.ts` の `SOURCES`）。著作権法と個人情報保護法は2026年に改正が公布され、施行日がこれから決まるので、授業の前に見直す。模擬裁判の事実カードは、原告に有利な3まい、被告に有利な3まい、関係なし1まいをくずさない
- `media-check` の人の並び（`art.ts` の `PEOPLE`）や、こみぐあいの基準（`main.ts` の `mood`）を変えたら、「大にぎわい」と「がらがら」の両方が撮れることを確かめる
- セーブは全教材で共通の `shared/save.ts`（自動セーブ、つづきを保存、読みこむ、記録を消す）。答えは `disk` で出し入れし、画面の用意が終わったあとに `mount` を1回だけ呼ぶ。右上に `#tools` がある教材は `saves.ts`、`kit.ts` の教材は `store` と `source`、パチの4作は `shared/story.ts` の `save` から使う
- 記録の名前（localStorage のキー）は、教材ごとに分ける。同じサイトの全教材で置き場所が共通だから。名前を変えると、生徒の今までの記録が開けなくなる
- 論理回路メーカーとデジタ島ぐらしはビルドがない。`shared/save.ts` を直したら `npm run embed`
- 確かめ方: `node shared/save-check.cjs`（全教材。名前を付けるとその教材だけ。`OLD=前の版のフォルダ` で、前の版の記録が開けるかも見る）
