import { esc } from "../dom.ts";
import { runSql, type Row, type SqlResult } from "../sql.ts";
import type { Mission, Page, Req, Test } from "../types.ts";

const HOST = "library.minato.example";
const MEMBERS: Row[] = [
  { id: "kancho", pin: "8g2Lq7", name: "館長 フミ", book: "（館長は全員の貸出記録を見られます）" },
  { id: "mori", pin: "0415", name: "森 はるか", book: "はじめての手話／港町の歴史" },
  { id: "o'hara", pin: "7731", name: "オハラ ショーン", book: "日本の昔ばなし" },
  { id: "test", pin: "0000", name: "調査用アカウント", book: "（なし）" },
];
const page = (title: string, body: string, dev?: string): Page => ({ title, dev, html: `<!DOCTYPE html>
<html lang="ja">
<head>
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body class="library">
  <header><h1>ミナト市立図書館</h1><nav><a href="/">ログイン</a></nav></header>
${body}
</body>
</html>` });
const form = (msg = ""): string => `  <img class="hero" src="/img/library.svg" alt="本棚がならぶ部屋">
  <main>
    <h2>借りている本を確かめる</h2>
    ${msg}
    <form action="/login" method="post">
      <p><label>利用者ID <input name="id" placeholder="例 test"></label></p>
      <p><label>暗証番号 <input name="pin" placeholder="例 0000"></label></p>
      <button>ログイン</button>
    </form>
  </main>`;

/** fix: 0='を消す 1=エラーを見せない 2=プレースホルダ 3=20文字まで */
function login(id: string, pin: string, fix: number | null): { r: SqlResult; dev: string } {
  if (fix === 0) { id = id.replaceAll("'", ""); pin = pin.replaceAll("'", ""); }
  if (fix === 2) return { r: { rows: MEMBERS.filter((m) => m.id === id && m.pin === pin) }, dev: `SELECT * FROM members WHERE id = ? AND pin = ?\n  ?1 ← ただの文字として「${id}」\n  ?2 ← ただの文字として「${pin}」` };
  if (fix === 3 && (id.length > 20 || pin.length > 20)) return { r: { rows: [] }, dev: "（20文字より長いので、実行しませんでした）" };
  const sql = `SELECT * FROM members WHERE id = '${id}' AND pin = '${pin}'`;
  return { r: runSql(sql, "members", MEMBERS), dev: sql };
}
function serve(r: Req, fix: number | null): Page {
  if (r.path === "/") return page("ミナト市立図書館", form());
  if (r.path === "/login" && r.form) {
    const { r: res, dev } = login(r.form.id ?? "", r.form.pin ?? "", fix);
    if ("error" in res) return { status: 500, ...page("エラー", form(fix === 1 ? `<p class="err">ただいま使えません。</p>` : `<p class="err">データベースのエラー：${esc(res.error)}</p>`), dev) };
    const u = res.rows[0];
    if (!u) return page("ログインできません", form(`<p class="err">利用者IDか暗証番号がちがいます。</p>`), dev);
    return page(`${u.name} さんのページ`, `  <main>
    <h2>ようこそ、${esc(u.name!)} さん</h2>
    <h3>借りている本</h3>
    <p>${esc(u.book!)}</p>
    ${u.id === "kancho" ? `<h3>全員の貸出記録</h3>\n    <p>……ほかの人が何を読んでいるかが、全部見えてしまう。</p>` : ""}
    <p><a href="/">ログアウト</a></p>
  </main>`, dev);
  }
  return { status: 404, ...page("404", "  <main><h2>ページが見つかりません</h2></main>") };
}
const ok = (id: string, pin: string, f: number): string => { const { r } = login(id, pin, f); return "rows" in r ? (r.rows[0]?.name ?? "") : ""; };

function test(c: number[]): Test[] {
  const f = c[0]!, a = ok("kancho' --", "", f), b = ok("", "' OR '1'='1", f), n = ok("mori", "0415", f), o = ok("o'hara", "7731", f);
  return [
    { attack: true, name: "ID に kancho' -- と入れる", ok: !a, note: a ? `暗証番号なしで「${a}」としてログインできた` : "ログインできない" },
    { attack: true, name: "暗証番号に ' OR '1'='1 と入れる", ok: !b, note: b ? `でたらめなのに「${b}」としてログインできた` : "ログインできない" },
    { attack: false, name: "森さん（mori）が、正しい暗証番号で入る", ok: !!n, note: n ? "いつもどおり入れる" : "入れない" },
    { attack: false, name: "オハラさん（o'hara）が、正しい暗証番号で入る", ok: !!o, note: o ? "名前に ' があっても入れる" : "本人なのに、IDの ' のせいで入れなくなった" },
  ];
}

export const m3: Mission = {
  id: "library", no: 3, name: "合言葉のいらない客", client: "ミナト市立図書館", who: "フミ", minutes: 15,
  ask: "' を消すより、命令の形を先に決める直し方がよいのは、なぜ？",
  request: "だれも操作していない時間に、館長のアカウントでログインされていました。暗証番号は、だれにも教えていません。",
  may: ["調査用に作ったコピーのサイトで、ログインを試す", "ログインの弱点を確かめる"],
  mayNot: ["本物の図書館のサイトで試す", "見えた貸出記録を、人に話す"],
  words: [
    ["データベースとSQL", "たくさんのデータをしまう場所と、そこから取り出すための命令文。"],
    ["SQLインジェクション", "入力欄に命令のかけらを入れて、データベースへの命令を作りかえる攻撃。"],
    ["プレースホルダ", "命令の形を先に決めておき、入力は「ただの文字」としてあとから入れる方法。"],
  ],
  real: "SQLインジェクションは1990年代から知られているのに、今も被害が出ています。IPA（情報処理推進機構）の「安全なウェブサイトの作り方」でも最初に取り上げられ、根本の対策としてプレースホルダがすすめられています。",
  open(ctx) {
    return {
      talk: [["フミ", "司書のフミです。だれが何を読んだかは、図書館がいちばん守りたい秘密です。どうか調べてください。"], ["ナギ", "本物とは別の、**調査用のコピー**を用意してもらったよ。画面の下に、サーバーが実行した **SQL** も出るようにしてある。"], ["ナギ", "まずはふつうにログインしてみて。IDは `test`、暗証番号は `0000`。"]],
      goals: [
        { id: "login", text: "IDは test、暗証番号は 0000 でログインし、下のSQLを見る", hints: ["IDの欄に `test`、暗証番号の欄に `0000` と入れて、ログインを押そう。"], after: [["ナギ", "SQLは「IDが **'test'** で、暗証番号が **'0000'** の人を出して」という意味。入力した文字が、`'` と `'` のあいだにそのまま入ってるね。"], ["ナギ", "じゃあ、入力に `'` そのものを混ぜたら……？ IDに `'` を1つだけ入れてみて。"]] },
        { id: "error", text: "IDに ' を入れて、エラーを起こす", hints: ["`'` は半角で入れよう。キーボードなら Shift＋7 だよ。", "IDの欄を `'` だけにして、ログインを押そう。"], after: [["ナギ", "やっぱり。サーバーが、入力の `'` を **命令の一部** だと思いこんで、文の形がくずれたんだ。"], ["三雲", "くずせるなら、作りかえることもできる。SQLでは `--` から後ろは **メモ** として無視される。暗証番号を調べる部分を、メモにしてしまえたら？"]] },
        { id: "break", text: "暗証番号を知らないまま、館長（kancho）としてログインする", hints: ["`kancho` のすぐ後ろで `'` を閉じて、残りを全部メモにするには、何を足せばいいかな。", "`'` で文字を閉じてから、`--` を書く。下のSQLを見ながら試そう。", "IDの欄に `kancho' --` と入れて、暗証番号は空のままログインしよう。"],
          after: [["フミ", "暗証番号なしで入れてしまうなんて……。わたしが、だれかに教えてしまったのかと思っていました。"], ["三雲", "あなたのせいじゃない。悪いのは、入力を命令に混ぜてしまう作り方だ。"], ["ナギ", "直そう。`'` を使えなくすればいい……って思うけど、本当にそれでいいかな？"]] },
        { id: "fix", text: "「修理」で、入力が命令にならないようにする", hints: ["利用者には、名前に `'` が入る人もいる。消してしまうと、その人が困る。", "命令の形を先に決め、入力は「ただの文字」としてあとから渡す直し方を選ぼう。"], after: [["ナギ", "`' OR '1'='1` と書いても、「そういう名前の人」を探すだけ。もう命令にはならないよ。"], ["三雲", "気になることが、もう1つある。暗証番号が **そのままの形** で保存されている。名簿がもれたら、全員分が読まれてしまう。守り方は、依頼5「もれた名簿」で考えよう。"]] },
        { id: "report", text: "「報告書」を書いて、依頼人にわたす", hints: ["入力した文字が、どこで何に変わってしまったかを思い出そう。"] },
      ],
      home: `http://${HOST}/`,
      sites: [{ host: HOST, handle: (r) => serve(r, ctx.fix?.[0] ?? null) }],
      guard: (r) => (r.host !== HOST ? "調べていいのは **調査用のコピー** だけだ。ほかのサイトに同じことを試したら、それは攻撃になる。" : null),
      onPage(r, p) {
        if (r.path !== "/login" || !r.form) return;
        if (p.title.startsWith("調査用")) ctx.done("login");
        if (p.status === 500) ctx.done("error");
        if (!ctx.fix && p.title.endsWith("さんのページ") && !p.title.startsWith("調査用")) {
          const pin = MEMBERS.find((m) => p.title.startsWith(m.name!))?.pin;
          if (pin === r.form.pin) return;
          if (p.title.startsWith("館長")) ctx.done("break");
          else ctx.say(["ナギ", "すごい、別の人として入れちゃった！ 同じやり方で、`kancho` もできるかな。"]);
        }
      },
      repair: {
        lead: "入力を、命令に混ぜないためには？", file: "login.ts",
        before: `const { id, pin } = request.入力;\n`, after: `return 結果 ? マイページ(結果) : "IDか暗証番号がちがいます";`,
        slots: [{ title: "データベースに聞くところ", options: [
          { label: "入力から ' を消してしまう", code: `const i = id.replaceAll("'", ""), p = pin.replaceAll("'", "");\nconst 結果 = db.実行("... WHERE id = '" + i + "' AND pin = '" + p + "'");` },
          { label: "エラーの中身を、画面に出さない", code: `const 結果 = db.実行("... WHERE id = '" + id + "' AND pin = '" + pin + "'");\nエラーなら("ただいま使えません");` },
          { label: "命令の形を先に決め、入力はあとから文字として渡す", code: `const 結果 = db.実行(\n  "SELECT * FROM members WHERE id = ? AND pin = ?",\n  [id, pin]\n);` },
          { label: "入力を20文字までにする", code: `if (id.length > 20 || pin.length > 20) return "長すぎます";\nconst 結果 = db.実行("... WHERE id = '" + id + "' AND pin = '" + pin + "'");` },
        ] }],
        test, done: "入力は、いつでも「ただの文字」としてあつかわれるようになった。",
      },
      report: [
        { q: "この弱点の名前は？", opts: ["SQLインジェクション", "総当たり攻撃", "フィッシング"], a: 0, no: ["", "暗証番号を1つずつ試したのではなく、調べる部分をメモに変えて入りました。", "にせのサイトで、館長をだましたわけではありません。"], why: "インジェクションは「注入」のこと。入力欄から、命令のかけらを注入します。" },
        { q: "弱点が生まれた原因は？", opts: ["館長の暗証番号が短かった", "入力した文字を、そのままSQLの文につなげた", "エラーの中身が、画面に出ていた"], a: 1, no: ["暗証番号は使わずに入れました。長くしても、防げません。", "", "手がかりにはなりますが、かくしても攻撃は通ります。原因は、命令の作り方です。"], why: "文字をつなげて命令を作ると、入力の一部が命令として読まれることがあります。" },
        { q: "「' を消す」直し方がよくない理由は？", opts: ["o'hara さんのように、' を使う人が困るから", "' を消しても、kancho' -- で入れてしまうから", "' を消すと、計算に時間がかかるから"], a: 0, no: ["", "「修理」の試験では、この攻撃は止まりました。失敗したのは、別の試験です。", "時間は、ほとんど変わりません。困るのは人のほうです。"], why: "使える文字をけずる方法は、ふつうの人を困らせます。けずり忘れも起こりやすくなります。" },
      ],
      end: [["フミ", "これで、安心して本を借りてもらえます。侵入された記録は、市にも報告しました。"], ["ナギ", "このログイン画面を作ったのも、ツバメ制作所なんだって。あちこちで名前を見るね。"]],
    };
  },
};
