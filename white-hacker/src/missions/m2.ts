import type { Mission, Page, Req, Test } from "../types.ts";

const HOST = "umihoshi.example";
interface Booking { id: string; owner: string; day: string; seat: string; tel: string; secret: string }
const LIST: Booking[] = [
  { id: "2038", owner: "大野 みなと", day: "8月3日 10:00", seat: "大人1", tel: "090-0000-3310", secret: "4410982716" },
  { id: "2039", owner: "石川 ゆう", day: "8月3日 11:00", seat: "大人2・子ども1", tel: "090-0000-7125", secret: "9027716354" },
  { id: "2040", owner: "橋本 りん", day: "8月3日 13:00", seat: "大人2", tel: "090-0000-0468", secret: "7718204593" },
  { id: "2041", owner: "調査用 しろぼうし", day: "8月3日 13:30", seat: "大人1", tel: "00-0000-0000", secret: "5563120987" },
  { id: "2042", owner: "藤井 そら", day: "8月4日 10:00", seat: "大人2・子ども3", tel: "090-0000-5592", secret: "3309184472" },
  { id: "2043", owner: "村上 あきら", day: "8月4日 10:30", seat: "団体28（小学校の遠足）", tel: "090-0000-6047", secret: "8841937205" },
  { id: "2044", owner: "上田 なぎさ", day: "8月4日 14:00", seat: "大人1・子ども2", tel: "090-0000-2283", secret: "6170558391" },
];
const ME = "調査用 しろぼうし";
const page = (title: string, body: string, user: string): Page => ({ title, html: `<!DOCTYPE html>
<html lang="ja">
<head>
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body class="aqua">
  <header>
    <h1>うみほし水族館</h1>
    <nav><a href="/">ホーム</a> <a href="/mypage">マイページ</a></nav>
    <p class="login">${user ? `ログイン中：${user} さん` : "ログインしていません"}</p>
  </header>
${body}
</body>
</html>` });

/** fix: 0=番号を画面から消す 1=ログイン必須 2=持ち主を確かめる 3=番号をでたらめな10けたに */
function serve(r: Req, fix: number | null, user = ME): Page {
  const key = (b: Booking): string => (fix === 3 ? b.secret : b.id);
  const no = (t: string, m: string): Page => ({ status: 403, ...page(t, `  <main><h2>${t}</h2><p>${m}</p></main>`, user) });
  if (r.path === "/") return page("うみほし水族館", `  <img class="hero" src="/img/aquarium.svg" alt="イルカと魚が泳ぐ大きな水そう">
  <main>
    <h2>夏の夜の水族館、予約受付中</h2>
    <p>8月は21時まで開いています。クラゲの部屋の明かりは、日が落ちてからがおすすめです。</p>
    <p><a class="btn" href="/mypage">予約を確かめる</a></p>
  </main>`, user);
  if (r.path === "/mypage") {
    const mine = LIST.filter((b) => b.owner === user);
    return page("マイページ", `  <main>
    <h2>${user} さんの予約</h2>
    <ul>
${mine.map((b) => `      <li><a href="/booking?id=${key(b)}">${b.day} の予約を見る</a></li>`).join("\n")}
    </ul>
  </main>`, user);
  }
  if (r.path === "/booking") {
    const b = LIST.find((x) => key(x) === (r.q.id ?? "").trim());
    if (fix === 1 && !user) return no("ログインしてください", "予約を見るには、ログインが必要です。");
    if (!b) return { status: 404, ...page("予約が見つかりません", `  <main><h2>予約が見つかりません</h2><p>番号「${/^\d{1,12}$/.test(r.q.id ?? "") ? r.q.id : "?"}」の予約はありません。</p></main>`, user) };
    if (fix === 2 && b.owner !== user) return no("この予約は見られません", "ご自分の予約だけが見られます。");
    return page(`予約 ${fix === 0 ? "" : key(b)}`, `  <main>
    <h2>予約の内容</h2>
    <table>
      ${fix === 0 ? "" : `<tr><th>予約番号</th><td>${key(b)}</td></tr>`}
      <tr><th>お名前</th><td>${b.owner}</td></tr>
      <tr><th>日時</th><td>${b.day}</td></tr>
      <tr><th>人数</th><td>${b.seat}</td></tr>
      <tr><th>電話</th><td>${b.tel}</td></tr>
    </table>
  </main>`, user);
  }
  return { status: 404, ...page("404", `  <main><h2>ページが見つかりません</h2></main>`, user) };
}
const req = (path: string, id = ""): Req => ({ host: HOST, path, q: { id }, form: null, viewer: "" });

function test(c: number[]): Test[] {
  const f = c[0]!, b = LIST[4]!;
  const near = ["2039", "2040", "2042", "2043"].filter((id) => serve(req("/booking", id), f).html.includes("090-0000")).length;
  const shared = serve(req("/booking", f === 3 ? b.secret : b.id), f).html.includes(b.tel);
  const guest = serve(req("/booking", b.id), f, "").html.includes(b.tel);
  const href = /href="\/booking\?id=(\d+)"/.exec(serve(req("/mypage"), f, b.owner).html)?.[1] ?? "", own = serve(req("/booking", href), f, b.owner).html.includes(b.tel);
  return [
    { attack: true, name: "番号を1つずつ変えて、となりの予約を開く", ok: !near, note: near ? `4件ためして ${near}件の電話番号が見えた` : "4件ためして、1件も見えない" },
    { attack: true, name: "SNSの写真に写りこんだ、他人の予約のアドレスを開く", ok: !shared, note: shared ? "アドレスさえ分かれば、だれの予約でも見えた" : "本人ではないので断られた" },
    { attack: true, name: "ログインしないで開く", ok: !guest, note: guest ? "ログインしていないのに見えた" : "見えない" },
    { attack: false, name: "藤井さんが、自分の予約を見る", ok: own, note: own ? "いつもどおり見られる" : "本人なのに見られない" },
  ];
}

export const m2: Mission = {
  id: "aquarium", no: 2, name: "となりの予約", client: "うみほし水族館", who: "シオリ", minutes: 8,
  ask: "ログインしているかを確かめるだけでは足りなかったのは、なぜ？「認可」という言葉を使って書こう。",
  request: "夜の水族館の予約サイトを作りました。公開して3日、もう700件以上の予約があります。安全かどうか見てください。",
  may: ["調査用のお客さん（予約番号2041）としてサイトを使う", "弱点があると分かるところまで試す"],
  mayNot: ["必要以上に、ほかのお客さんの情報を見る", "予約を書きかえたり、消したりする"],
  words: [
    ["URLのパラメータ", "アドレスの `?id=2041` の部分。見る人が自由に書きかえられる。"],
    ["認証と認可", "認証は「だれか」を確かめること。認可は「その人がしてよいことか」を確かめること。"],
    ["IDOR", "番号を変えるだけで、他人のデータに手が届いてしまう弱点の名前。"],
  ],
  real: "「番号を変えたら他人の情報が見えた」という弱点は、世界のWebサイトの弱点ランキング（OWASP Top 10）で1位になった「アクセス制御の不備」の代表例です。もし本物のサイトで気づいたら、試し続けずに、運営者かIPAに知らせます。",
  open(ctx) {
    const seen = new Set<string>();
    let warned = false;
    return {
      talk: [["シオリ", "うみほし水族館のシオリです。調査用に、1件だけ予約を入れておきました。予約番号は 2041 です。"], ["ナギ", "まずはお客さんになりきって、自分の予約を開いてみよう。開いたら、**アドレスの欄** もよく見てね。"]],
      goals: [
        { id: "mine", text: "マイページから、自分の予約を開く", hints: ["「予約を確かめる」から、マイページに進めるよ。"], after: [["ナギ", "アドレスのおしりに `id=2041` ってあるね。予約番号がそのまま入ってる。……これ、**ほかの数字にしたら**どうなると思う？"]] },
        { id: "other", text: "アドレスの番号を変えて、何が起きるか確かめる", hints: ["アドレスの欄は、自分で書きかえられるよ。", "`id=2041` の数字を `2042` にして「開く」を押そう。"],
          after: [["シオリ", "えっ……藤井さんの電話番号が出てる。ログインはちゃんと付けたのに！"], ["三雲", "そこで止まろう。**1件見えれば、証拠は十分**だ。見えるからといって、のぞいて回ってはいけない。"], ["ナギ", "ログインで「だれか」は分かってるのに、「この予約を見ていい人か」を確かめてないんだ。「修理」へ行こう。"]] },
        { id: "fix", text: "「修理」で、本人だけが予約を見られるようにする", hints: ["今は、番号に合う予約を探して、そのまま返している。何を確かめればいいだろう。", "「予約の持ち主」と「ログイン中の人」をくらべる直し方を選ぼう。"], after: [["ナギ", "番号を変えても、もう他人の予約は見えない。ブラウザでもう一度試してみてもいいよ。"]] },
        { id: "report", text: "「報告書」を書いて、依頼人にわたす", hints: ["ログインは「だれか」の確認。足りなかったのは、もう1つの確認だよ。"] },
      ],
      home: `http://${HOST}/`,
      sites: [{ host: HOST, handle: (r) => serve(r, ctx.fix?.[0] ?? null) }],
      guard: (r) => (r.host !== HOST ? "依頼されたのは **うみほし水族館のサイトだけ** だよ。ほかのサイトは調べない。" : null),
      onPage(r, p) {
        if (!p.title.startsWith("予約") || p.status) return;
        const id = r.q.id ?? "";
        if (id === "2041") ctx.done("mine");
        else if (!ctx.fix) {
          seen.add(id);
          ctx.done("other");
          if (seen.size >= 3 && !warned) { warned = true; ctx.say(["三雲", "もう3人分も開いているよ。相手には、見られたくない事情があるかもしれない。**必要な分だけ見る** のも、この仕事の腕前だ。"]); }
        }
      },
      repair: {
        lead: "他人の予約を見せないようにするには？", file: "booking.ts",
        before: `const 予約 = 予約一覧.さがす(request.id);\n`, after: `return 予約の画面(予約);`,
        slots: [{ title: "あいだに入れる直し方", options: [
          { label: "画面に予約番号を出さないようにする", code: `予約の画面.番号をかくす();` },
          { label: "ログインしていない人には見せない", code: `if (!ログイン中の人) {\n  return ログイン画面();\n}` },
          { label: "予約の持ち主と、ログイン中の人が同じか確かめる", code: `if (予約.持ち主 !== ログイン中の人) {\n  return "この予約は見られません";\n}` },
          { label: "予約番号を、でたらめな10けたの数字にする", code: `予約.番号 = でたらめな数字(10);` },
        ] }],
        test, done: "番号を変えても、自分の予約しか見られなくなった。",
      },
      report: [
        { q: "足りなかった確認は？", opts: ["その人が、だれなのか（認証）", "その人が、その予約を見てよいのか（認可）", "予約番号が、正しい形かどうか（入力の確認）"], a: 1, no: ["ログインで、だれかは分かっていました。", "", "2042 は、正しい形の番号でした。それでも、見せてはいけない相手でした。"], why: "ログインでだれかは分かっていました。予約の持ち主かどうかを確かめていませんでした。" },
        { q: "どれくらい危険だった？", opts: ["自分の予約しか見えないので、問題ない", "番号を順に変えれば、全員の名前と電話番号を集められた", "予約番号を教えてもらわないかぎり、他人の予約は見られない"], a: 1, no: ["番号を変えると、ほかの人の予約も見えました。", "", "番号は続き番号です。教えてもらわなくても当てられます。"], why: "番号は続き番号です。機械で順に試せば、短い時間で全員分を集められます。" },
        { q: "調査で他人の予約が見えたとき、正しいふるまいは？", opts: ["全員分を保存して、証拠として依頼人に送る", "1件で止めて、見えた内容は外に出さない", "見えた人に、直接電話して知らせる"], a: 1, no: ["必要より多くの個人情報を集めることになります。弱点の証拠は、1件で十分です。", "", "見えた電話番号を使うことになります。お客さんに知らせるのは、依頼人の役目です。"], why: "弱点があると分かれば十分です。見えた情報を集めたり使ったりしてはいけません。" },
      ],
      end: [["シオリ", "公開を急いで、大事な確認が抜けていました。記録を調べて、ほかにのぞかれていないかも確かめます。"], ["三雲", "アドレスの番号を変える。たったそれだけのことだ。だからこそ、見つけた人の心がけが問われる。"]],
    };
  },
};
