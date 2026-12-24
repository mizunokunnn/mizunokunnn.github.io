import type { Mission, Page, Req, Test } from "../types.ts";

const HOST = "komugido.example";
const page = (title: string, body: string, note = ""): Page => ({ title, html: `<!DOCTYPE html>
<html lang="ja">
<head>
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body class="bakery">
${note}  <header>
    <h1>こむぎ堂</h1>
    <nav><a href="/">ホーム</a> <a href="/access">お店の場所</a></nav>
  </header>
${body}
  <footer>© こむぎ堂　制作：<a href="http://tsubame-works.example/">ツバメ制作所</a></footer>
</body>
</html>` });
const MEMO = (staff = false): Page => page("店員メモ", `  <main>
    <h2>店員メモ（お店の人だけ）</h2>
    ${staff ? "<p>ログイン中：店員</p>" : ""}
    <h3>今日の取り置き</h3>
    <table>
      <tr><th>名前</th><th>電話</th><th>品物</th></tr>
      <tr><td>青木 さくら</td><td>090-0000-1204</td><td>食パン 2斤</td></tr>
      <tr><td>西田 けん</td><td>090-0000-8831</td><td>誕生日ケーキ</td></tr>
      <tr><td>森 はるか</td><td>090-0000-4576</td><td>あんぱん 10こ</td></tr>
    </table>
    <h3>サイトの管理</h3>
    <p>管理画面は <a href="/admin">/admin</a></p>
    <p>ID：<code>tsubame</code>　パスワード：<code>tsubame2024</code></p>
    <p><small>※ほかのお店と同じ設定です（ツバメ制作所）</small></p>
  </main>`);
const none = (): Page => ({ status: 404, ...page("404", `  <main><h2>404 ページが見つかりません</h2><p>アドレスを確かめてください。</p></main>`) });
const lock = (): Page => ({ status: 403, ...page("店員ログイン", `  <main><h2>店員ログイン</h2><p>このページは、ログインした店員だけが見られます。</p></main>`) });

/** fix: null=直す前 0=robotsの行を消す 1=名前を変える 2=店員だけ 3=全部ログイン */
function serve(r: Req, fix: number | null, staff = false): Page {
  if (fix === 3 && !staff) return lock();
  const memo = fix === 1 ? "/staff-memo-x7q/" : "/staff-memo/";
  const path = r.path === "/staff-memo" ? "/staff-memo/" : r.path === "/staff-memo-x7q" ? "/staff-memo-x7q/" : r.path;
  if (path === "/") return page("こむぎ堂 | ミナト市のパン屋さん", `  <img class="hero" src="/img/bakery.svg" alt="パンがならぶ店内">
  <main>
    <h2>毎朝5時から焼いています</h2>
    <table>
      <tr><td>食パン</td><td>320円</td></tr>
      <tr><td>あんぱん</td><td>180円</td></tr>
      <tr><td>クリームパン</td><td>200円</td></tr>
      <tr><td>カレーパン（11時ごろ焼き上がり）</td><td>240円</td></tr>
    </table>
    <p>取り置きは、お電話でどうぞ。</p>
  </main>`, fix === null ? "  <!-- ツバメ：公開前に店員用ページを消すこと！ 場所は robots.txt に書いた -->\n" : "");
  if (path === "/access") return page("お店の場所", `  <main><h2>お店の場所</h2><p>ミナト市 港通り 3-2（市電「港通り」から歩いて2分）</p><p>営業時間 7:00〜18:00　水曜休み</p></main>`);
  if (path === "/robots.txt") return { title: "robots.txt", plain: true, html: fix === 0 || fix === 2 ? "User-agent: *\nDisallow:" : `# 検索サイトのロボットへ：ここは見に来ないでください\nUser-agent: *\nDisallow: ${memo}` };
  if (path === memo) return fix === 2 && !staff ? lock() : MEMO(staff);
  if (path === "/admin") return page("管理画面", `  <main><h2>管理画面</h2><form action="/admin" method="post"><p>ID <input name="id"></p><p>パスワード <input name="pw"></p><button>ログイン</button></form></main>`);
  return none();
}
const req = (path: string): Req => ({ host: HOST, path, q: {}, form: null, viewer: "" });

function test(c: number[]): Test[] {
  const f = c[0]!;
  const leak = (p: Page): boolean => p.html.includes("tsubame2024");
  const bots = serve(req("/robots.txt"), f), next = /Disallow: (\S+)/.exec(bots.html)?.[1];
  const viaBots = !!next && leak(serve(req(next), f)), direct = leak(serve(req("/staff-memo/"), f));
  const menu = serve(req("/"), f).html.includes("クリームパン"), staff = leak(serve(req(f === 1 ? "/staff-memo-x7q/" : "/staff-memo/"), f, true));
  return [
    { attack: true, name: "robots.txt に書かれた場所を開く", ok: !viaBots, note: viaBots ? "新しい名前も robots.txt に書いてあり、たどって開けた" : "店員メモにはたどり着けない" },
    { attack: true, name: "前に知ったアドレスを直接開く", ok: !direct, note: direct ? "書かれていないだけで、アドレスを知っていれば今も開けた" : "中身は出てこない" },
    { attack: false, name: "お客さんがメニューを見る", ok: menu, note: menu ? "いつもどおり見られる" : "お客さんにまでログイン画面が出て、値段も見られない" },
    { attack: false, name: "店員がログインしてメモを読む", ok: staff, note: "店員は読める" },
  ];
}

export const m1: Mission = {
  id: "bakery", no: 1, name: "閉めわすれた裏口", client: "パン屋「こむぎ堂」", who: "ムギタ", minutes: 8,
  ask: "robots.txt に書いて「見ないで」と頼んでも、かくしたことにならないのは、なぜ？",
  request: "お客さんから「変なページが見えてるよ」と言われました。うちのサイト、何かもれていませんか。",
  may: ["こむぎ堂のサイトのページを見る", "見つけた問題の直し方を考える"],
  mayNot: ["見つけたパスワードを使って中に入る", "ほかの会社のサイトを調べる"],
  words: [
    ["ソース（HTML）", "ページのもとになる文章。ブラウザを使えば、だれでも読める。"],
    ["robots.txt", "検索サイトのロボットに「見に来ないで」と頼むファイル。だれでも読めて、カギの役目はない。"],
    ["アクセス制御", "だれに何を見せるかを、サーバーが確かめてから返すしくみ。"],
  ],
  real: "設定のまちがいで、名簿や社内資料がだれでも見られる状態になっていた事故は、実際に何度も起きています。特別な技術がなくても見えてしまうので、「公開前に外から見て確かめる」ことが大切です。",
  open(ctx) {
    let source = false;
    return {
      talk: [
        ["三雲", "初仕事だね。わたしは三雲、この「しろぼうし」の所長だ。依頼書にサインをもらったから、こむぎ堂のサイトは調べていい。"],
        ["ナギ", "技術担当のナギだよ、よろしく！ まずは「ブラウザ」でふつうに見て回ろう。気になったら **ソース** ボタンで、ページの裏側も読んでみて。"],
      ],
      goals: [
        { id: "clue", text: "サイトを見て、店員用ページの手がかりを見つける", hints: ["ブラウザの上にある「ソース」を押すと、ページのもとになっている文章が読めるよ。", "ホームのソースに、`<!-- -->` ではさまれたメモがある。画面には出ない、作った人のひとり言だ。", "アドレスのうしろを `/robots.txt` に変えて開いてみよう。"],
          after: [["ナギ", "`robots.txt` は、検索ロボットに「ここは見に来ないで」と頼むファイル。……隠したい場所を、自分で教えちゃってるね。"]] },
        { id: "open", text: "書かれていた場所を開いて、何が見えるか確かめる", hints: ["`Disallow:` のうしろに書いてある文字が、場所の名前だよ。", "アドレスを `komugido.example/staff-memo/` にして開こう。"],
          after: [["ムギタ", "うわっ、お客さんの電話番号！ 店員だけが知ってる場所だから、だいじょうぶだと思ってました……。"], ["三雲", "アドレスを知られていないことは、カギの代わりにならない。書いてあるパスワードは **使わない** こと。見つけた事実だけで十分だ。"], ["ナギ", "証拠はそろったね。「修理」のタブが使えるようになったよ。"]] },
        { id: "fix", text: "「修理」で、店員だけが読めるように直す", hints: ["アドレスを知っている人が来ても、中身を見せない方法はどれかな。", "「店員としてログインしているか」を、サーバーが確かめる直し方を選ぼう。"],
          after: [["ナギ", "うん、外からは開けない。もれたパスワードは「もう知られたもの」として、変えてもらおう。"], ["三雲", "最後は報告書だ。何が起きていて、どう直したかを依頼人に伝えるまでが仕事だよ。"]] },
        { id: "report", text: "「報告書」を書いて、依頼人にわたす", hints: ["ここまでに見たことを思い出そう。まちがえても書き直せるよ。"] },
      ],
      home: `http://${HOST}/`,
      sites: [{ host: HOST, handle: (r) => serve(r, ctx.fix?.[0] ?? null) }],
      guard: (r) => r.host !== HOST ? "そこは **ほかの会社のサイト** だ。こむぎ堂の依頼書では、調べていいことになっていない。気になることがあれば、調べずに連絡しよう。"
        : r.path === "/admin" && r.form ? "待った。そのパスワードは **使わない** 約束だ。人のIDとパスワードで勝手に入ると、いたずらでも **不正アクセス禁止法** の違反になる。" : null,
      onPage(r, p) {
        if (r.path === "/robots.txt") ctx.done("clue");
        if (p.title === "店員メモ") ctx.done("open");
        if (r.path === "/?source" && !source) { source = true; ctx.say(["ナギ", "お、`<!-- -->` のメモを見つけた？ 画面には出なくても、ソースを開けばだれでも読めるんだ。`robots.txt` って書いてあるね……。"]); }
      },
      repair: {
        lead: "店員メモを、店員だけが読めるようにするには？", file: "server.ts",
        before: `const 客 = だれが来たか(request);\n`, after: `return ページを返す(request.path);`,
        slots: [{ title: "あいだに入れる直し方", options: [
          { label: "robots.txt から、場所を書いた行を消す", code: `robots.消す("Disallow: /staff-memo/");` },
          { label: "ページの名前を、当てにくいものに変える", code: `名前を変える("/staff-memo/", "/staff-memo-x7q/");` },
          { label: "店員メモは、店員のログインを確かめてから見せる", code: `if (request.path === "/staff-memo/" && !客.店員) {\n  return ログイン画面();\n}` },
          { label: "サイト全部を、ログインしないと見られなくする", code: `if (!客.店員) {\n  return ログイン画面();\n}` },
        ] }],
        test, done: "店員メモは、ログインした店員だけのものになった。",
      },
      report: [
        { q: "いちばんの原因は？", opts: ["検索サイトのロボットを、ことわっていなかった", "店員用ページに、見る人を確かめるしくみがなかった", "アドレスが短くて、当てられやすかった"], a: 1, no: ["robots.txt で、ことわってはいました。でも、守るかどうかは相手しだいです。", "", "長いアドレスにしても、知られたら開けます。"], why: "場所を隠していただけで、来た人が店員かどうかを確かめていませんでした。" },
        { q: "もれた可能性がある情報は？", opts: ["お客さんの名前と電話番号だけ", "お客さんの名前と電話番号、管理画面のパスワード", "お客さんのクレジットカードの番号"], a: 1, no: ["店員メモには、もう1つ大事なものが書いてありました。", "", "店員メモに、カードの番号はありませんでした。見ていないことは、報告書に書きません。"], why: "名前と電話番号は個人情報です。パスワードも書かれていました。" },
        { q: "ページを直したあと、お店に必ずしてもらうことは？", opts: ["もれたパスワードを変える", "robots.txt を、もっと読みにくく書き直す", "もう開けないので、そのまま様子を見る"], a: 0, no: ["", "かくし方を工夫しても、知られたパスワードはそのままです。", "直す前に、だれかが見たかもしれません。そのパスワードで、管理画面に入られます。"], why: "直しても、すでに見られたパスワードは知られたままです。同じものを使っている場所も、全部変えます。" },
      ],
      end: [["ムギタ", "ありがとうございました！ お客さんにも、ちゃんと説明しておわびします。焼きたて、持っていってください。"], ["三雲", "「ほかのお店と同じ設定」という一文が気になるな。ツバメ制作所に知らせておいたが、返事がない。"]],
    };
  },
};
