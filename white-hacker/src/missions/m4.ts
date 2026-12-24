import { esc } from "../dom.ts";
import type { Mission, Page, Req, Test } from "../types.ts";
import { autoScripts, textOf } from "../web.ts";

const HOST = "minatofes.example";
interface Post { name: string; text: string }
const START: Post[] = [
  { name: "2年B組", text: "焼きそば、先着100食！ 中庭でやってます" },
  { name: "数学部", text: "クイズ：3<5 は正しい？ 正解者にアメあげます" },
  { name: "軽音部", text: "13時から体育館でライブします♪" },
];
export const COOKIE: Record<string, string> = { あなた: "session=guest-0192", アオイ委員長: "session=iincho-7f3a" };

/** fix: 0=<script>という文字を消す 1=30文字まで 2=表示のときに文字へ変える 3=< があれば断る */
const accept = (t: string, fix: number | null): boolean => !(fix === 3 && t.includes("<"));
function show(t: string, fix: number | null): string {
  if (fix === 0) return t.replaceAll("<script>", "").replaceAll("</script>", "");
  if (fix === 1) return t.slice(0, 30);
  return fix === 2 ? esc(t) : t;
}
const page = (posts: Post[], fix: number | null, viewer: string, msg = ""): Page => ({ title: "ミナト高校 文化祭けいじばん", html: `<!DOCTYPE html>
<html lang="ja">
<head>
  <title>ミナト高校 文化祭けいじばん</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body class="fes">
  <img class="hero" src="/img/festival.svg" alt="旗でかざった校舎">
  <header><h1>文化祭けいじばん</h1><p class="login">見ている人：${viewer}</p></header>
  <main>
    ${msg}
    <form action="/post" method="post">
      <p><label>名前 <input name="name" placeholder="例 1年A組"></label></p>
      <p><label>書きこみ <textarea name="text" rows="2" placeholder="みんなへのお知らせ"></textarea></label></p>
      <button>書きこむ</button>
    </form>
${posts.map((p) => `    <article class="post"><b class="by">${esc(p.name)}</b><div class="say">${show(p.text, fix)}</div></article>`).join("\n")}
    <p><a href="/reset">けいじばんを最初の状態にもどす</a></p>
  </main>
</body>
</html>` });

function test(c: number[]): Test[] {
  const f = c[0]!;
  const runs = (t: string): boolean => accept(t, f) && autoScripts(page([{ name: "?", text: t }], f, "").html).length > 0;
  const a = runs("<script>alert(1)</script>"), b = runs("<img src=x onerror=alert(1)>");
  const quiz = START[1]!.text, n = accept(quiz, f) && textOf(show(quiz, f)) === quiz;
  const long = "【落とし物】赤い水とうを、2階の階段で見つけました。心当たりのある人は、生徒会室まで来てください。", l = accept(long, f) && textOf(show(long, f)) === long;
  return [
    { attack: true, name: "<script>alert(1)</script> と書きこむ", ok: !a, note: a ? "見た人の画面で、スクリプトが動いた" : "動かない" },
    { attack: true, name: "<img src=x onerror=alert(1)> と書きこむ", ok: !b, note: b ? "<script> を使わない方法で、動いてしまった" : "動かない" },
    { attack: false, name: "数学部が「3<5 は正しい？」と書きこむ", ok: n, note: n ? "そのまま表示される" : "< が入っているだけで、ことわられた" },
    { attack: false, name: "落とし物のお知らせ（50文字くらい）を書きこむ", ok: l, note: l ? "そのまま表示される" : "とちゅうで切れて、どこに行けばいいか分からない" },
  ];
}

export const m4: Mission = {
  id: "festival", no: 4, name: "動く書きこみ", client: "ミナト高校 文化祭実行委員会", who: "アオイ", minutes: 12,
  ask: "あやしい言葉を1つずつ消す直し方では、足りないのは、なぜ？",
  request: "文化祭のけいじばんを開くと、変な画面が出ることがあるって言われました。書きこんだのは、だれでもない「名無し」です。",
  may: ["調査用のけいじばんに書きこむ", "アオイ委員長の画面で、どう見えるか確かめる"],
  mayNot: ["本物のけいじばんに、あやしい書きこみをする", "ほかの人のログイン情報を使う"],
  words: [
    ["HTMLのタグ", "`<b>` のように `< >` で囲んだ、ページの部品の書き方。"],
    ["クロスサイトスクリプティング（XSS）", "書きこみなどにスクリプトを混ぜて、見た人のブラウザで動かす攻撃。"],
    ["Cookie（クッキー）", "ログイン中のしるしなどを、ブラウザが覚えておくしくみ。盗まれると、なりすまされる。"],
    ["エスケープ", "`<` を `&lt;` に変えるなどして、「部品」ではなく「ただの文字」として見せること。"],
  ],
  real: "2005年には、SNSの自己紹介らんにスクリプトを入れた人のいたずらが、1日もたたずに100万人以上へ広がりました（Samyワーム）。作った人は罰を受けました。いたずらのつもりでも、本物のサイトでやれば犯罪です。",
  open(ctx) {
    let posts = [...START];
    let cookieTold = false;
    return {
      talk: [["アオイ", "実行委員長のアオイです。文化祭は明日なんです、助けてください！"], ["ナギ", "調査用のけいじばんを借りたよ。まずは **書きこみに飾りを付けられるか** 試そう。`<b>こんにちは</b>` と書いてみて。"]],
      goals: [
        { id: "tag", text: "<b>こんにちは</b> と書きこんで、どう表示されるか見る", hints: ["書きこみの欄に `<b>こんにちは</b>` と入れよう。`< >` は半角だよ。"], after: [["ナギ", "`<b>` が文字として出ないで、**太字** になったね。書きこみが「ページの部品」として読まれてる証拠だ。"], ["三雲", "太字だけならかわいいものだ。だが、ページの部品には **スクリプト（プログラム）** もある。`<script>` と `</script>` で囲むと動く。"]] },
        { id: "script", text: "書きこみで、メッセージの画面 alert(1) を出してみる", hints: ["`<b>` のときと同じ形で、`script` というタグを使おう。", "`<script>alert(1)</script>` と書きこもう。`alert(1)` は「1と書いた小さな画面を出す」命令だよ。"], after: [["ナギ", "動いた。`alert` は無害だけど、「好きなプログラムを動かせる」しるしなんだ。"], ["ナギ", "次は **見ている人** を「アオイ委員長」に変えて、委員長の画面でどうなるか見てみよう。ブラウザの右上で変えられるよ。"]] },
        { id: "other", text: "「見ている人」をアオイ委員長に変えて、けいじばんを開く", hints: ["ブラウザの右上にある「見ている人」を変えよう。スクリプトの書きこみは残しておいてね。", "書きこみを消してしまったら、もう一度 `<script>alert(document.cookie)</script>` と書きこもう。"],
          after: [["アオイ", "何も押してないのに、わたしの画面で動いた……！"], ["三雲", "`alert(document.cookie)` と書けば、その人の **ログインのしるし** まで読める。悪い人なら、画面に出さずに自分のところへ送る。"], ["ナギ", "委員長になりすまして、お知らせを書きかえることもできちゃう。早く直そう！"]] },
        { id: "fix", text: "「修理」で、書きこみがただの文字として出るようにする", hints: ["スクリプトを動かす書き方は、`<script>` のほかにもたくさんある。1つずつふさぐのは大変だ。", "数学部は `3<5` と書きたい。`<` を使わせたまま、部品にしない方法を選ぼう。"], after: [["ナギ", "`<script>` がそのまま文字で見えるようになった。もう、だれの画面でも動かない。"]] },
        { id: "report", text: "「報告書」を書いて、依頼人にわたす", hints: ["だれのブラウザで、何が動いたのかを思い出そう。"] },
      ],
      home: `http://${HOST}/`,
      viewers: ["あなた", "アオイ委員長"],
      sites: [{ host: HOST, handle(r: Req) {
        const f = ctx.fix?.[0] ?? null;
        if (r.path === "/reset") { posts = [...START]; return page(posts, f, r.viewer, `<p class="ok">最初の状態にもどしました。</p>`); }
        if (r.path === "/post" && r.form) {
          const text = (r.form.text ?? "").trim();
          if (!text) return page(posts, f, r.viewer, `<p class="err">書きこみが空です。</p>`);
          posts = [{ name: r.form.name?.trim() || "名無し", text }, ...posts].slice(0, 12);
          return page(posts, f, r.viewer);
        }
        return r.path === "/" || r.path === "/post" ? page(posts, f, r.viewer) : { status: 404, title: "404", html: `<body class="fes"><main><h2>ページが見つかりません</h2><p><a href="/">けいじばんへ</a></p></main></body>` };
      } }],
      guard: (r) => (r.host !== HOST ? "書きこんでいいのは **調査用のけいじばん** だけだ。" : null),
      onPage(r) {
        const t = r.form?.text ?? "";
        if (/[＜＞]/.test(t)) ctx.say(["ナギ", "`＜` と `＞` が全角になってるよ。半角の `<` と `>` で書いてみて。"]);
        if (r.path === "/post" && /<(b|i|u|s|h[1-4]|font|marquee|big|em|strong|del|mark|img|p)\b[^>]*>/i.test(t)) ctx.done("tag");
      },
      onScript(code, viewer) {
        ctx.done("script");
        if (viewer !== "あなた") ctx.done("other");
        if (code.includes("cookie") && !cookieTold) { cookieTold = true; ctx.say(["ナギ", "いま出たのが Cookie。ログイン中のしるしだよ。これを盗まれると、パスワードなしで **なりすまされる** んだ。"]); }
      },
      repair: {
        lead: "書きこみを、ページの部品にしないためには？", file: "board.ts",
        before: `for (const 書きこみ of けいじばん) {\n`, after: `}`,
        slots: [{ title: "書きこみを画面に出すところ", options: [
          { label: "<script> という文字を消す", code: `  画面に出す(書きこみ.消す("<script>").消す("</script>"));` },
          { label: "書きこみを30文字までにする", code: `  画面に出す(書きこみ.はじめから(30));` },
          { label: "表示するときに、< や > を「ただの文字」に変える", code: `  画面に出す(\n    書きこみ.変える("&", "&amp;").変える("<", "&lt;").変える(">", "&gt;")\n  );` },
          { label: "< が入った書きこみは、受け付けない", code: `  if (書きこみ.ふくむ("<")) continue; // ことわる\n  画面に出す(書きこみ);` },
        ] }],
        test, done: "どんな書きこみも、書いたとおりの文字で表示されるようになった。",
      },
      report: [
        { q: "スクリプトが動いたのは、だれのブラウザ？", opts: ["書きこんだ人だけ", "けいじばんを開いた人、みんな", "サーバーの中だけ"], a: 1, no: ["アオイ委員長の画面でも動きました。", "", "サーバーは文字を送っただけ。動いたのは、受け取った側です。"], why: "書きこみはページの一部になるので、開いた人のブラウザで動きます。" },
        { q: "委員長に起こりえた、いちばん大きな被害は？", opts: ["委員長のパソコンが、こわれて動かなくなる", "ログインのしるしを盗まれて、なりすまされる", "委員長のパスワードそのものを、読まれる"], a: 1, no: ["ブラウザの中で動くだけなので、ふつうパソコンはこわれません。こわいのは、見ていた人のログインです。", "", "読めたのはCookieです。パスワードは入っていませんでした。それでも、大きな被害になります。"], why: "Cookieを読まれると、パスワードを知られなくてもログイン中の人になりすまされます。" },
        { q: "直し方の考え方として正しいのは？", opts: ["あやしい言葉の一覧を作って、1つずつ消す", "表示するときに、全部を「ただの文字」にする", "< が入った書きこみを、全部ことわる"], a: 1, no: ["<script> を消しても、別の書き方で動きました。一覧では追いつきません。", "", "数学部の「3<5」まで、ことわってしまいます。"], why: "あやしい書き方は無数にあり、一覧では追いつきません。出口でまとめて文字に変えるのが確実です。" },
      ],
      end: [["アオイ", "数学部のクイズも、ちゃんと出てます！ 明日、よかったら来てください。"], ["ナギ", "行く！ 焼きそば100食、間に合うかな。"]],
    };
  },
};
