import { art, h, tabs } from "../../shared/lab/lab.ts";
import { saves } from "../../shared/lab/saves.ts";
import { confetti, icon, opening, type Chara } from "../../shared/lab/stage.ts";
import { ask, askDone, askMiss, page, panel, pickIn, quiz, result, sortDone, sorter, sortMiss, store, tally, terms, write, type Base, type Sort } from "../../shared/lab/kit.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { DEVICE, hayakawa, koduchi, mori, PICT, POST, SCENE, TAB, takahashi, tanaka } from "./art.ts";
import { court, courtDone, courtParts, judged } from "./court.ts";
import { BASIC, CASES, CHIPS, CLUES, FIXES, lastYear, LICENSE, MAP, PARTS, PERSON, QUIZ, RIGHTS, SONG, SOURCES, TERM, USE, WORK, type Who } from "./data.ts";

const TITLE = "SNSトラブル裁判所";
export interface State extends Base { hide: string[]; chips: string[]; chipOk: boolean; now: string; picks: Record<string, number[]>; checked: Record<string, boolean> }
const st = store<State>("think-lab-rights-court", { ans: {}, text: {}, hide: [], chips: [], chipOk: false, now: "", picks: {}, checked: {} }, (s) => {
  s.hide = CLUES.map((c) => c.id).filter((id) => s.hide.includes(id)); s.chips = CHIPS.filter((c) => s.chips.includes(c));
  if (!CASES.some((c) => c.id === s.now)) s.now = "";
  for (const c of CASES) {
    const p: unknown = s.picks[c.id];
    if (p !== undefined) s.picks[c.id] = Array.isArray(p) ? c.facts.map((_, i) => i).filter((i) => p.includes(i)).slice(0, 3) : [];
  }
});
const { S, keep } = st;
const app = document.querySelector<HTMLElement>("#app")!;
const CAST: Record<Who, Chara> = { sora, girl, tanaka, takahashi, hayakawa, mori, koduchi };
const make = (title: string, text: string): ReturnType<typeof page> => page(SCENE, koduchi, "コヅチさん", title, text);
const marks = (): void => TABS.forEach((t) => document.getElementById(`tab-${t.id}`)?.classList.toggle("done", t.done()));

// ---- 1
const PART: Sort = { key: "part", bins: [...RIGHTS], items: PARTS.map((p, i) => ({ t: `${i + 1} ${p.name}：${p.t}`, a: p.a, why: p.why })) };
const p1 = make("1 知財マップ", "ようこそ。人が考えて作ったものを守る権利を、知的財産権という。1台のゲーム機に、いくつの権利がつまっているかな？");
function map(): HTMLElement {
  const device = art(DEVICE, "つくりもののゲーム機クルリコ。6つの場所に番号がついている");
  device.classList.add("device");
  const done = sortDone(S, PART);
  const paint = (): void => { const at = PART.items.findIndex((_, i) => !S.ans[`part${i}`]); device.querySelectorAll<SVGElement>("[data-pin]").forEach((e, i) => { e.classList.toggle("on", i === at); e.classList.toggle("ok", !!S.ans[`part${i}`]); }); };
  paint();
  p1.put(
    panel("ゲーム機の、どこを、どの権利で守る？", h("div", { class: "cols wide" }, device, sorter(st, PART, () => { paint(); marks(); if (sortDone(S, PART) && !done) { map(); p1.say("これで地図がそろったぞ。登録がいる権利と、いらない権利に分かれるんだ。", "proud"); } }))),
    done && panel("知的財産権の地図", h("div", { class: "map" },
      h("div", { class: "trunk" }, "知的財産権"),
      h("section", { class: "limb" }, h("h3", {}, "産業財産権"), h("p", {}, "特許庁に出願し、登録されると生まれる"), h("ul", {}, ...MAP.map((m) => h("li", {}, h("b", {}, m.right), h("span", {}, m.what), h("small", {}, m.term))))),
      h("section", { class: "limb copy2" }, h("h3", {}, "著作権"), h("p", {}, "登録しなくても、作った時点で生まれる"), h("ul", {},
        h("li", {}, h("b", {}, "著作者人格権"), h("span", {}, "作者の気持ちを守る。公表権、氏名表示権、同一性保持権"), h("small", {}, "ゆずれない")),
        h("li", {}, h("b", {}, "著作権（財産権）"), h("span", {}, "コピーやネットでの公開など、使い方を決める"), h("small", {}, "死後70年まで。ゆずれる")),
        h("li", {}, h("b", {}, "著作隣接権"), h("span", {}, "歌手、レコード会社、放送局など、作品を伝える人の権利"), h("small", {}, "実演やレコードは70年、放送は50年"))))),
      h("p", { class: "sub" }, "ほかに、植物の新しい品種を守る育成者権などもある。期間は、いちばん長い場合の原則。")));
  return p1.box;
}

// ---- 2
const p2 = make("2 作品の権利", "きみのノートの落書きにも、もう著作権がある。作者にはどんな権利があるのか、1つずつ見ていこう。");
let death = 1980;
function song(): HTMLElement {
  const year = new Date().getFullYear(), again = (): void => { song(); marks(); };
  const out = h("div", { class: "term", "aria-live": "polite" }), draw = (): void => {
    const end = lastYear(death), free = year > end;
    out.className = `term ${free ? "free" : "held"}`;
    out.replaceChildren(h("b", {}, `${end}年12月31日まで`), h("span", {}, free ? "今は、だれでも自由に使える" : `あと${end - year}年ほど、守られている`),
      h("p", {}, death <= 1967 ? `${death}年＋50年で計算。70年に延びる前に切れていて、一度切れた権利は復活しない。` : `${death}年＋70年で計算。${death < 2018 ? "延びた日に、まだ守られていたので、70年になった。" : ""}`));
  };
  const num = h("b", {}, `${death}年`);
  draw();
  p2.put(
    panel("著作物はどれ？", h("p", {}, "著作物とは、考えや気持ちを、自分なりに表したもの。"), sorter(st, WORK, marks)),
    panel("1つの曲を守る権利", h("p", {}, "曲や歌詞には、作者の権利と、作品を伝える人の権利がある。勝手にされたことに合う権利を選ぼう。"), sorter(st, SONG, marks)),
    panel("いつまで守られる？", h("p", {}, "著作権（財産権）が続くのは、原則として、作者が亡くなった次の年から70年間。ただし、1967年までに亡くなった作者は50年間。終わった作品は、みんなの財産になる。"),
      h("label", { class: "slide" }, "作者が亡くなった年", num, h("input", { type: "range", id: "death", min: 1945, max: year, value: death, oninput: (e: Event) => { death = Number((e.target as HTMLInputElement).value); num.textContent = `${death}年`; draw(); } })), out,
      h("p", { class: "sub" }, "50年から70年へ延びたのは、2018年12月30日。1967年と1968年を比べてみよう。団体の名前で出した作品や映画、外国の作品は、数え方がちがう。"),
      ask(st, "term", TERM, again)));
  return p2.box;
}

// ---- 3
const p3 = make("3 引用を直す", "花子さんのレポートだ。人の文章は、ルールを守れば許可なしで引用できる。でも、このままでは困るぞ。あやしい所を5つ見つけて、直してくれ。");
let open = "", note = "";
const fixed = (id: string): boolean => !!S.ans[`fix-${id}`];
const fixDone = (): boolean => FIXES.every((f) => fixed(f.id));
function quote(): HTMLElement {
  const go = (id: string, ok = ""): void => { open = id; note = ok; quote(); };
  // button は行の途中で折り返せないので、span をボタンとして使う
  const press = (id: string, cls: string, act: () => void, ...kids: (Node | string)[]): HTMLElement => h("span", { class: `spot ${cls}`, id: `s-${id}`, role: "button", tabindex: 0, "aria-pressed": String(open === id), onclick: act, onkeydown: (e: Event) => { if (["Enter", " "].includes((e as KeyboardEvent).key)) { e.preventDefault(); act(); } } }, ...kids);
  const spot = (id: string, ...kids: (Node | string)[]): HTMLElement => press(id, fixed(id === "mark2" ? "mark" : id) ? "ok" : "", () => go(id === "mark2" ? "mark" : id), ...kids);
  const fine = (id: string, text: string, why: string): HTMLElement => press(id, "", () => go(id, why), text);
  const q = fixed("mark"), short = fixed("main"), f = FIXES.find((x) => x.id === open);
  const word = spot("same", fixed("same") ? "約6割" : "ほとんど");
  const paper = h("article", { class: "paper", "aria-label": "花子のレポート" },
    h("h3", {}, "海のプラスチックごみを減らすには"),
    h("p", {}, fine("own", "夏に海岸を歩くと、ペットボトルがいくつも落ちていた。ごみの原因が気になって、本で調べた。", "自分が見たことと、調べた理由。自分の文なので、問題ない。")),
    h("p", { class: "cited" }, spot("mark", q ? "本には「海のごみの" : "海のごみの"), word, spot("mark2", `は、プラスチックである。${short ? "" : "町から川を通って、海へ流れるものも多い。軽いので、遠くの国まで運ばれることもある。波や光でくだけると、小さな粒になり、回収がむずかしくなる。魚や鳥が、えさとまちがえて食べることもある。"}${q ? "」と書いてある。" : ""}`)),
    h("p", {}, spot("source", fixed("source") ? "出所：海野みさき『海とごみの話』みなと書房、2025年、12ページ" : "ネットより")),
    h("p", {}, spot("main", short ? "海岸で20個のごみを数えると、13個が飲み物の容器だった。本の「約6割」と近い。流れてからでは拾いにくいので、町で出さないことが大事だと思う。まず、水筒を持ってくる人を増やしたい。" : "だから、ごみを減らしたいと思った。")),
    fixed("need") ? null : spot("need", icon('<circle cx="24" cy="26" r="17" fill="#ffd23f"/><path d="M10 16 L8 4 L19 10 M38 16 L40 4 L29 10" fill="#ffd23f"/><path d="M17 24 v3 M31 24 v3 M18 33 Q24 38 30 33"/>', "deco"), "人気アニメのキャラクター"));
  const left = FIXES.filter((x) => !fixed(x.id)).length;
  p3.put(panel(left ? `レポートを直す　あと${left}か所` : "直したレポート", h("div", { class: "cols report" }, h("div", {}, paper,
    h("details", { class: "book" }, h("summary", {}, "花子さんが見た本を開く（つくりもの）"), h("p", {}, "海のごみの約6割は、プラスチックである。町から川を通って、海へ流れるものも多い。軽いので、遠くの国まで運ばれることもある。…"), h("p", { class: "sub" }, "海野みさき『海とごみの話』みなと書房、2025年、12ページ"))),
  h("div", { class: "fix" },
    f ? h("div", {}, h("h3", { class: "first" }, f.name), h("p", {}, f.bad), fixed(f.id) ? result(true, "直した", f.options.find((o) => o.ok)!.why) : h("div", { class: "choices" }, ...f.options.map((o, i) => h("button", { class: "btn", id: `o-${f.id}-${i}`, onclick: () => {
      if (o.ok) { S.ans[`fix-${f.id}`] = o.t; note = ""; if (fixDone()) { p3.say("見ちがえた！ 自分の考えが中心の、りっぱなレポートだ。", "proud"); confetti(); } } else { S.ans[`fixmiss-${f.id}`] ??= o.t; note = o.why; }
      keep(); quote(); marks(); } }, o.t))), note && !fixed(f.id) && result(false, "まだ直っていない", note))
      : note ? result(true, "ここは問題なし", note) : h("p", {}, "レポートの中の、あやしいと思う所を押そう。"),
    h("ul", { class: "lamps" }, ...FIXES.map((x) => h("li", { class: fixed(x.id) ? "on" : "" }, fixed(x.id) ? x.name : "？"))),
    left > 0 && h("button", { class: "btn", id: "hint", onclick: () => go(FIXES.find((x) => !fixed(x.id))!.id) }, "ヒント：直す所を1つ見せる")))),
  !left && panel("引用の5つのルール", terms(["区別", "「　」などで、自分の文と分ける。"], ["元の文のまま", "言葉や数字を変えない。"], ["出所", "著者名、題名、出版社やサイト名、年、ページやURLを書く。サイトは見た日も書く。"], ["主と従", "自分の文が中心で、引用はそれを助ける分だけ。"], ["必要性", "説明に必要なものだけ。元の作品が、すでに公表されていることも条件。"])));
  return p3.box;
}

// ---- 4
const p4 = make("4 許可はいる？", "人の作品を使うときは、作者の許可をとるのが基本だ。ただし、許可なしで使える場合が法律で決まっている。見分けられるかな？");
const use = (): HTMLElement => {
  p4.put(panel("この使い方、許可なしでできる？", sorter(st, USE, () => { marks(); if (sortDone(S, USE)) use(); })),
    sortDone(S, USE) && panel("許可なしで使える、おもな場合", terms(["私的使用", "個人や家庭など、限られた範囲で使うためのコピー。違法と知りながらのダウンロードは、入らない。"], ["授業", "先生と生徒が、授業に必要な範囲で使う。ドリルを買わずにコピーするなど、作者の利益を不当に害する使い方はできない。"], ["引用", "5つのルールを守ってのせる。"], ["営利でない演奏や上映", "もうけが目的でない、料金をとらない、出る人に報酬がない。この3つがそろうとき。"], ["保護期間の終わり", "期間が過ぎた作品。"]),
      h("h3", {}, "作者がつける「使い方のしるし」"), h("p", {}, "クリエイティブ・コモンズ・ライセンスは、使ってよい条件を作者が前もって示すしるし。「フリー素材」も、条件を読んでから使う。"),
      h("ul", { class: "cc" }, ...LICENSE.map(([a, b]) => h("li", {}, h("b", {}, a), b))),
      h("p", { class: "sub" }, "著作権を侵害すると、使うのをやめるよう求められたり、損害賠償を請求されたりする。10年以下の拘禁刑や1000万円以下の罰金が科されることもある。")));
  return p4.box;
};

// ---- 5
const p5 = make("5 個人の情報", "ここからは、人の権利だ。花子さんが、だれでも見られるSNSにのせようとしている。知らない人に「どこのだれか」が分からないように、かくしてくれ。");
const seen = (id: string): boolean => !S.hide.includes(id);
const safe = (): boolean => CLUES.every((c) => c.keep ? seen(c.id) : !seen(c.id));
function person(): HTMLElement {
  const flip = (id: string): void => { S.hide = seen(id) ? [...S.hide, id] : S.hide.filter((x) => x !== id); keep(); person(); marks(); if (safe()) p5.say("これなら、夕焼けのきれいさだけが伝わるな。", "proud"); };
  const pic = art(POST(new Set(S.hide), girl("happy")), "駅で撮った花子の写真");
  pic.classList.add("shot");
  pic.addEventListener("click", (e) => { const c = (e.target as Element).closest<SVGElement>("[data-clue]"); if (c) flip(c.dataset.clue!); });
  const words = (id: string, text: string): HTMLElement => h("button", { class: `mask${seen(id) ? "" : " off"}`, id: `m-${id}`, "aria-label": seen(id) ? `「${text}」をかくす` : "かくした文をもどす", onclick: () => flip(id) }, seen(id) ? text : "■".repeat(6));
  const known = CLUES.filter((c) => c.tells && seen(c.id));
  const place = seen("school") || seen("tag") || seen("station"), who = seen("name");
  const level = who && place ? "「どこのだれか」が分かる" : seen("time") && place ? "名前がなくても、駅で待てば会えてしまう" : known.length ? "まだ手がかりが残っている" : "知らない人には、だれか分からない";
  const check = (): void => { S.chipOk = BASIC.every((b) => S.chips.includes(b)) && S.chips.length === 4; if (!S.chipOk) S.ans.chipmiss ??= S.chips.join("、"); keep(); tried = true; person(); marks(); };
  p5.put(panel("投稿する前に、かくす", h("div", { class: "cols post" }, h("div", { class: "card" }, pic, h("p", {}, "きれいな夕焼け！ ", words("time", "毎週火曜は17時20分の電車"), " ", words("tag", "#みなと南高1年2組"))),
    h("div", {}, h("div", { class: `say ${known.length ? "bad" : "good"}`, "aria-live": "polite" }, h("p", {}, h("strong", {}, level)), known.length ? h("ul", {}, ...known.map((c) => h("li", {}, c.tells))) : h("p", {}, seen("sky") ? "1つでは分からない手がかりも、組み合わせると特定につながる。" : "でも、見せたかった夕焼けまで消えている。もどそう。")),
      h("p", { class: "sub" }, "写真の中や文を押すと、かくせる。下のボタンでもできる。"),
      h("div", { class: "row clues" }, ...CLUES.map((c) => h("button", { class: "chip", id: `c-${c.id}`, "aria-pressed": String(!seen(c.id)), onclick: () => flip(c.id) }, c.name))))),
  safe() && h("p", { class: "sub" }, "写真のデータに、撮った場所の位置情報が入っていることもある。スマホの設定も確かめよう。")),
  panel("基本4情報", h("p", {}, "役所の手続きなどで、本人かどうかを確かめるときの基本になる4つを選ぼう。"),
    h("div", { class: "row" }, ...CHIPS.map((c, i) => h("button", { class: "chip", id: `k${i}`, disabled: S.chipOk, "aria-pressed": String(S.chips.includes(c)), onclick: () => { S.chips = S.chips.includes(c) ? S.chips.filter((x) => x !== c) : [...S.chips, c]; tried = false; keep(); person(); } }, c))),
    S.chipOk ? result(true, "正解", "氏名、住所、性別、生年月日。生きている個人について、だれのことか分かる情報を「個人情報」という。ほかの情報と合わせると分かるものや、顔や指紋のデータ、マイナンバーも入る。")
      : h("div", {}, h("button", { class: "btn main", id: "chips", disabled: S.chips.length !== 4, onclick: check }, S.chips.length === 4 ? "これで決める" : `4つ選ぶ（今は${S.chips.length}つ）`), tried && result(false, "おしい", `${S.chips.filter((c) => BASIC.includes(c)).length}つ合っている。`))),
  panel("人を守る権利と法律", sorter(st, PERSON, () => { marks(); if (sortDone(S, PERSON)) person(); }),
    sortDone(S, PERSON) && terms(["だれが守る法律？", "個人情報保護法は、個人情報を仕事で扱う会社や店、学校などが守る。友だちどうしの投稿は、この法律ではなく、プライバシーや肖像権の問題として考える。"], ["2026年の改正", "2026年7月に、個人情報保護法の改正が公布された。16歳未満の人の情報では、本人のかわりに保護者などから同意をとることが、はっきり決められる。始まるのは、原則として公布から2年以内。"])));
  return p5.box;
}
let tried = false;

// ---- 6・7
PICT.photo = PICT.photo.replace("@@", `<g transform="translate(160 26) scale(.74)">${girl("sad")}</g><g transform="translate(410 34) rotate(5)"><rect width="150" height="214" rx="18" fill="#4a5a7a" stroke="#3a2b3c" stroke-width="6"/><rect x="11" y="18" width="128" height="178" rx="6" fill="#fff"/><rect x="20" y="28" width="110" height="92" rx="4" fill="#bfe8f7"/><g transform="translate(34 32) scale(.29)">${girl("sad")}</g><text x="22" y="144" font-size="17" font-weight="800" fill="#3a2b3c">大号泣www</text><text x="22" y="168" font-size="14" fill="#3a2b3c">1年2組 花子</text><text x="22" y="188" font-size="14" fill="#b9352b">300回 広まった</text></g></svg>`);
const p6 = make("6 模擬裁判", "いよいよ開廷だ。3つの事件から選んで、原告、被告、裁判官のどれかになろう。3人で役を分けてもいいし、1人で順番にやってもいい。");
const trial = (): HTMLElement => court(st, p6, CAST, marks);

const p7 = make("7 まとめと提出", "おつかれさま！ 最後に、大事な言葉を確かめよう。");
let praised = false;
function end(): HTMLElement {
  const again = (): void => { end(); marks(); }, done = askDone(S, "quiz", QUIZ), wrong = askMiss(S, "quiz", QUIZ).length;
  if (done) p7.say(wrong ? `${QUIZ.length}問中${QUIZ.length - wrong}問正解。まちがえた所は、わけを読んでおこう。` : "全問正解！ きみは、もうりっぱな法律家だ。", wrong ? "happy" : "proud");
  if (done && !wrong && !praised) { praised = true; confetti(); }
  p7.put(panel("確認問題", quiz(st, "quiz", QUIZ, again)),
    panel("ふり返り", write(st, "r0", R[0]), write(st, "r1", R[1]),
      h("div", { class: "row" }, h("button", { class: "btn main", id: "record", onclick: () => { const p = parts(); openRecord(TITLE, "", withSheet(p, { facts: `${tally(S, [PART, WORK, SONG, USE, PERSON], [["quiz", QUIZ]])}。模擬裁判で${CASES.filter((c) => judged(S, c)).length} / ${CASES.length}件の判決を出した`, reflect: p[p.length - 2], memo: pickIn(st) }), () => { const n = p.length; S.text.r0 = p[n - 2].text; S.text.r1 = p[n - 1].text; for (const c of CASES) { const x = p.find((y) => y.title === `判決文：${c.title}`); if (x) S.text[`${c.id}-why`] = x.text; } keep(); end(); }, "教材にもどる"); } }, "記録を提出用に出す"))),
    h("details", { class: "panel src" }, h("summary", {}, "確かめた資料（先生へ）"), h("p", {}, `${SOURCES}。2026年12月に確かめました。事件はつくりもので、判断の例は授業用の考え方です。実際の裁判では、くわしい事情で結果が変わります。`)));
  return p7.box;
}
const R = ["人の作品や写真を使うとき、これから自分がすることを2つ書こう。", "模擬裁判で、いちばん迷ったことは何か。どう考えて決めたか。"];
function parts(): Part[] {
  const none = { ask: "", text: "" }, n = (l: Item[], all: number, done: number): string => `正解 ${done - l.length} / ${all}`;
  const sorts = (title: string, ...l: Sort[]): Part => { const m = l.flatMap((d) => sortMiss(S, d)), all = l.reduce((a, d) => a + d.items.length, 0), done = l.reduce((a, d) => a + d.items.filter((_, i) => S.ans[`${d.key}${i}`]).length, 0); return { ...none, title, score: n(m, all, done), items: m }; };
  const works = sorts("作品の権利", WORK, SONG);
  if (S.ans.term && S.ans.term !== TERM.a[0]) works.items.push({ q: TERM.q, mine: S.ans.term, right: TERM.a[0] });
  const miss = askMiss(S, "quiz", QUIZ);
  return [sorts("知財マップ", PART), works,
    { ...none, title: "引用を直す", score: `直した所 ${FIXES.filter((f) => fixed(f.id)).length} / ${FIXES.length}`, items: FIXES.filter((f) => S.ans[`fixmiss-${f.id}`]).map((f) => ({ q: `${f.name}：${f.bad}`, mine: S.ans[`fixmiss-${f.id}`], right: f.options.find((o) => o.ok)!.t })) },
    sorts("許可はいる？", USE), { ...sorts("個人の権利", PERSON), ...(S.ans.chipmiss ? { items: [{ q: "基本4情報", mine: S.ans.chipmiss, right: BASIC.join("、") }, ...sortMiss(S, PERSON)] } : {}) },
    ...courtParts(S),
    { ...none, title: "確認問題", score: n(miss, QUIZ.length, QUIZ.filter((_, i) => S.ans[`quiz${i}`]).length), items: miss },
    { title: "ふり返り", score: "", items: [], ask: R[0], text: S.text.r0 ?? "" }, { title: "模擬裁判をふり返って", score: "", items: [], ask: R[1], text: S.text.r1 ?? "" }];
}

const TABS = [
  { id: "map", title: "知財マップ", draw: map, done: () => sortDone(S, PART) },
  { id: "song", title: "作品の権利", draw: song, done: () => sortDone(S, WORK) && sortDone(S, SONG) && !!S.ans.term },
  { id: "quote", title: "引用を直す", draw: quote, done: fixDone },
  { id: "use", title: "許可はいる？", draw: use, done: () => sortDone(S, USE) },
  { id: "person", title: "個人の情報", draw: person, done: () => safe() && S.chipOk && sortDone(S, PERSON) },
  { id: "court", title: "模擬裁判", draw: trial, done: () => courtDone(S) },
  { id: "end", title: "まとめと提出", draw: end, done: () => askDone(S, "quiz", QUIZ) },
];
const show = tabs(app, TABS.map((t) => ({ id: t.id, title: t.title, icon: icon(TAB[t.id]), draw: t.draw })), (id) => { if (id === "end") end(); });
const resume = (): void => show((TABS.find((t) => !t.done()) ?? TABS[6]).id);
if (!location.hash && st.restored) resume();
marks();
const extra = saves(st.source(TITLE, () => { open = note = ""; tried = praised = false; for (const t of TABS) t.draw(); resume(); marks(); }));
opening({ title: "SNSトラブル|裁判所", copy: "作品の権利と人の権利を学んで、3つの事件をさばこう（知的財産権と個人の権利）", scene: SCENE, cast: [sora("think"), koduchi("happy"), girl("surprise")], button: st.restored ? "つづきから" : undefined, extra });
