import { art, h, tabs } from "../../shared/lab/lab.ts";
import { confetti, icon, opening } from "../../shared/lab/stage.ts";
import { ask, askDone, askMiss, page, panel, quiz, result, sortDone, sorter, sortMiss, store, tally, terms, write, type Base, type Sort } from "../../shared/lab/kit.ts";
import { saves } from "../../shared/lab/saves.ts";
import { girl } from "../../shared/lab/people.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { penguin, PEOPLE, photo, PLAZA, rajimaru, SCENE, TAB } from "./art.ts";
import { FACTS, FEED, HEAD, JUDGE, KIND, LEVELS, MASS, MEDIA, MODEL, NEWS, QUIZ, RUMORS, ruSort, SOURCES, TOOLS, TOPICS, TRAITS, VISITS, type Media } from "./data.ts";

const TITLE = "うわさの出どころをさがせ！";
const GOALS = ["大にぎわい", "がらがら"];
interface State extends Base { step: number; shots: string[]; zero: boolean; tools: Record<string, number[]>; at: number; taps: number[] }
const st = store<State>("think-lab-media-check", { ans: {}, text: {}, step: 0, shots: [], zero: false, tools: {}, at: 0, taps: [] }, (s) => {
  const int = (n: number, max: number): number => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0), list = (a: unknown, max: number): number[] => (Array.isArray(a) ? a.filter((n) => Number.isInteger(n) && n >= 0 && n <= max) : []);
  s.step = int(s.step, NEWS.length); s.at = int(s.at, RUMORS.length - 1); s.taps = list(s.taps, TOPICS.length - 1).slice(0, 6); s.shots = GOALS.filter((g) => s.shots.includes(g));
  for (const k of Object.keys(s.tools)) s.tools[k] = [...new Set(list(s.tools[k], TOOLS.length - 1))];
});
const { S, keep } = st;
const app = document.querySelector<HTMLElement>("#app")!;
const make = (title: string, text: string): ReturnType<typeof page> => page(SCENE, rajimaru, "ラジまる", title, text);
const marks = (): void => TABS.forEach((t) => document.getElementById(`tab-${t.id}`)?.classList.toggle("done", t.done()));

// ---- 1
const p1 = make("1 3つで比べる", "ピピッ、大ニュースだよ！ 水族館のペンギンが、町を歩いているんだって。時間を進めて、3つのメディアを比べてみよう。");
const rated = (): boolean => MEDIA.every((m) => TRAITS.every((_, i) => S.ans[`rate-${m}-${i}`]));
/** 今とどいたばかりの情報だけを動かす */
let fresh = -1;
function compare(): HTMLElement {
  const all = S.step >= NEWS.length, again = (): void => { compare(); marks(); }, shown = NEWS.slice(0, S.step);
  const rate = (m: Media, i: number): HTMLElement => h("div", { class: "rate", role: "group", "aria-label": `${m}の${TRAITS[i]}` }, ...LEVELS.map((l, k) => h("button", { id: `rate-${MEDIA.indexOf(m)}-${i}-${k}`, "aria-pressed": String(S.ans[`rate-${m}-${i}`] === l), "aria-label": ["とても当てはまる", "当てはまる", "あまり当てはまらない"][k], onclick: () => { S.ans[`rate-${m}-${i}`] = l; keep(); again(); } }, l)));
  p1.put(
    panel("ペンギンのニュース", h("div", { class: "row clock" }, h("b", { "aria-live": "polite" }, S.step ? NEWS[S.step - 1].time : "12時00分"),
      !all ? h("button", { class: "btn main", id: "next", onclick: () => { S.step++; fresh = S.step - 1; keep(); again(); fresh = -1; const n = NEWS[S.step - 1]; p1.say(["わっ、もう広まってる！ 本当かな？", "大けが？ この人は、自分で見たのかな。", "水族館が発表したよ。さっきの話と、どこがちがう？", "テレビのニュースが始まったよ。", "次の朝の新聞だ。これで全部そろったね。下の問題を考えよう。"][S.step - 1], S.step < 3 ? "surprise" : "happy"); if (n) document.getElementById(`news${S.step - 1}`)?.scrollIntoView({ block: "nearest" }); } }, "時間を進める") : h("span", {}, "5つの情報がそろった")),
      h("div", { class: "columns" }, ...MEDIA.map((m) => h("section", { class: "column" }, h("h3", {}, m), ...shown.flatMap((n, i) => (n.media === m ? [h("article", { class: `news n${MEDIA.indexOf(m)}${i === fresh ? " fresh" : ""}`, id: `news${i}` }, h("small", {}, `${n.time}　${n.who}`), h("p", {}, n.text), h("small", {}, n.more))] : [])), !shown.some((n) => n.media === m) && h("p", { class: "yet" }, "まだ何も伝えていない"))))),
    all && panel("情報の食いちがい", quiz(st, "fact", FACTS, again)),
    all && askDone(S, "fact", FACTS) && panel("メディアの特徴を比べる", h("p", {}, "今回のニュースをもとに、◎○△をつけよう。"),
      h("div", { class: "scroll" }, h("table", { class: "grid" }, h("tr", {}, h("th", {}, ""), ...MEDIA.map((m) => h("th", { scope: "col" }, m))), ...TRAITS.map((t, i) => h("tr", {}, h("th", { scope: "row" }, t), ...MEDIA.map((m) => h("td", {}, rate(m, i), rated() && h("p", {}, h("b", {}, `例 ${MODEL[m][i][0]} `), MODEL[m][i][1]))))))),
      rated() && h("p", { class: "sub" }, "例は考え方の1つ。同じメディアでも、だれがどう確かめたかで変わる。"),
      rated() && write(st, "trust", "自分なら、どのメディアをいちばん頼りにするか。わけと、気をつけることも書こう。")));
  return p1.box;
}

// ---- 2
const p2 = make("2 メディアの分類", "メディアは「間に入って伝えるもの」。働きで3つに分けられるよ。");
const kinds = (): HTMLElement => {
  p2.put(panel("表す、運ぶ、ためる", sorter(st, KIND, () => { marks(); if (sortDone(S, KIND)) kinds(); }),
    sortDone(S, KIND) && h("div", { class: "chain" }, h("p", {}, "テレビのニュースを録画すると、3つ全部を使う"), h("ol", {}, ...[["動画", "表現"], ["電波", "伝達"], ["ハードディスク", "記録"]].map(([a, b]) => h("li", {}, h("b", {}, a), `${b}メディア`))), h("p", { class: "sub" }, "紙のように、記録と伝達の両方に使えるものもある。"))),
  panel("マスメディアとソーシャルメディア", sorter(st, MASS, marks)));
  return p2.box;
};

// ---- 3
const p3 = make("3 切り取りの実験", "きみは新聞部のカメラマン。同じ広場なのに、写す所を変えると、ぜんぜんちがう写真になるよ。");
let left = 330, width = 760, start = 0;
/** 写った人の数と、こみぐあい */
const crowd = (): { n: number; full: number } => { const n = PEOPLE.filter(([x]) => x > left + 8 && x < left + width - 8).length; return { n, full: n / width * 100 }; };
const mood = (): string => { const { n, full } = crowd(); return full >= 2.6 ? "大にぎわい" : n <= 1 ? "がらがら" : "ふつう"; };
function frame(): HTMLElement {
  const again = (): void => { frame(); marks(); };
  const wide = art(`<svg viewBox="0 0 1200 400">${PLAZA}<g class="shade"><path/><rect fill="none" stroke="#ef4f3f" stroke-width="9"/></g></svg>`, "広場の全体。人は左の舞台のまわりに集まっている"), cut = art(`<svg preserveAspectRatio="xMidYMid slice">${PLAZA}</svg>`, "切り取った写真"), says = h("p", { "aria-live": "polite" });
  wide.classList.add("plaza"); cut.classList.add("cut");
  const xIn = h("input", { type: "range", id: "left", min: 0, max: 1000, value: left }), wIn = h("input", { type: "range", id: "width", min: 200, max: 1200, step: 10, value: width });
  const draw = (): void => {
    left = Math.min(left, 1200 - width); xIn.max = String(1200 - width); xIn.value = String(left);
    const t = Math.min(400, width * .6), y = 400 - t;
    const g = wide.querySelector(".shade")!, r = g.querySelector("rect")!;
    g.querySelector("path")!.setAttribute("d", `M0 0H1200V400H0Z M${left} ${y}V400H${left + width}V${y}Z`);
    for (const [k, v] of [["x", left], ["y", y], ["width", width], ["height", t]] as const) r.setAttribute(k, String(v));
    cut.firstElementChild!.setAttribute("viewBox", `${left} ${y} ${width} ${t}`);
    const m = mood();
    says.replaceChildren(h("b", {}, { 大にぎわい: "「すごい人気！ 行けばよかった」", がらがら: "「あれ、だれも来なかったの？」", ふつう: "「まあまあ来ているね」" }[m]!), `　写っている人：${crowd().n}人`);
  };
  xIn.oninput = () => { left = Number(xIn.value); draw(); }; wIn.oninput = () => { width = Number(wIn.value); draw(); };
  draw();
  const both = GOALS.every((g) => S.shots.includes(g)), max = VISITS[2][1], bars = h("div", { class: "bars", role: "img" }), axis = h("b"), feel = h("p", { "aria-live": "polite" });
  const chart = (): void => {
    axis.textContent = `${start}人`;
    const ratio = (max - start) / (VISITS[0][1] - start);
    bars.setAttribute("aria-label", `目盛りが${start}人から始まる棒グラフ。${VISITS.map(([n, v]) => `${n}${v}人`).join("、")}`);
    bars.replaceChildren(h("span", { class: "zero" }, `${start}`), ...VISITS.map(([n, v]) => h("div", {}, h("i", { style: `height:${(v - start) / (max - start) * 190}px` }, h("b", {}, String(v))), h("span", {}, n))));
    feel.textContent = `棒の高さは、今年がおととしの約${ratio.toFixed(ratio < 2 ? 2 : 1)}倍に見える。本当の人数は1.05倍。`;
  };
  chart();
  p3.put(
    panel("同じ広場から、2まいの写真を撮る", h("div", { class: "cols snap" }, h("div", {}, wide,
      h("label", { class: "slide" }, "カメラの向き", xIn), h("label", { class: "slide" }, "写す広さ", wIn)), h("div", {}, cut, h("div", { class: "say" }, says),
      h("div", { class: "row" }, ...GOALS.map((g) => h("button", { class: "btn main", id: `shot-${GOALS.indexOf(g)}`, disabled: S.shots.includes(g), onclick: () => {
        if (mood() === g) { S.shots.push(g); keep(); again(); p3.say(S.shots.length === 2 ? "2まいとも、本物の写真だよ。でも、伝わることは正反対だね。" : "撮れた！ 今度は、反対の写真も撮ってみよう。", "proud"); } else p3.say(g === "大にぎわい" ? "まだすき間が見えるよ。人の多い所に寄ってみよう。" : "まだ人が写っているよ。人のいない所をさがそう。", "think");
      } }, S.shots.includes(g) ? `✓「${g}」が撮れた` : `「${g}」の写真を撮る`))))),
    both && result(true, "どちらも、うそではない", "写真は、だれかが選んだ「一部」。写っていない所に何があるかを考えよう。")),
    panel("グラフの目盛り", h("p", {}, "文化祭の来場者を、棒グラフにした。目盛りの始まりを動かしてみよう。"), h("div", { class: "cols" }, bars, h("div", {}, h("label", { class: "slide" }, "目盛りの始まり", axis, h("input", { type: "range", id: "axis", min: 0, max: 980, step: 20, value: start, oninput: (e: Event) => { start = Number((e.target as HTMLInputElement).value); chart(); if (start >= 900 && !S.zero) { S.zero = true; keep(); marks(); } } })), h("div", { class: "say" }, feel), h("p", { class: "sub" }, "棒グラフは、ふつう0から始める。途中から始まるグラフを見たら、数字も読もう。")))),
    panel("見出しの選び方", ask(st, "head", HEAD, again)));
  return p3.box;
}

// ---- 4
const p4 = make("4 うわさを確かめる", "町に6つの話が流れているよ。虫めがねで調べて、「確かめられた」「誤り」「まだ分からない」に分けよう。広めるのは、確かめてから！");
const rumorDone = (): boolean => RUMORS.every((_, i) => S.ans[`rumor${i}`]);
function check(): HTMLElement {
  const again = (): void => { check(); marks(); }, r = RUMORS[S.at], used = S.tools[r.id] ?? [], mine = S.ans[`rumor${S.at}`];
  p4.put(panel(`うわさ ${S.at + 1} / ${RUMORS.length}`,
    h("div", { class: "row dots" }, ...RUMORS.map((x, i) => h("button", { id: `ru${i}`, "aria-label": `うわさ${i + 1}${S.ans[`rumor${i}`] ? (S.ans[`rumor${i}`] === x.a ? " 正解" : " 不正解") : ""}`, "aria-current": i === S.at ? "true" : undefined, class: S.ans[`rumor${i}`] ? (S.ans[`rumor${i}`] === x.a ? "ok" : "ng") : "", onclick: () => { S.at = i; keep(); again(); } }, String(i + 1)))),
    h("div", { class: "cols rumor" }, h("article", { class: "post" }, h("b", {}, r.who), h("p", {}, r.text), art(photo(r.id))),
      h("div", {}, h("div", { class: "tools4" }, ...TOOLS.map((t, i) => { const on = used.includes(i) || !!mine; return h("div", { class: on ? "on" : "" }, on ? h("b", {}, t) : h("button", { class: "btn", id: `tool${i}`, onclick: () => { S.tools[r.id] = [...used, i]; keep(); again(); } }, icon(TAB.check), t), on && h("p", {}, r.clues[i])); })))),
    mine ? result(mine === r.a, mine === r.a ? `正解：${r.a}` : `正しくは「${r.a}」`, r.why)
      : h("div", { class: "judge" }, h("p", {}, used.length ? `${used.length}つ調べた。どう判断する？` : "まず、どれか1つ調べよう。"), h("div", { class: "row" }, ...JUDGE.map((j, k) => h("button", { class: "btn main", id: `j${k}`, disabled: !used.length, onclick: () => {
        S.ans[`rumor${S.at}`] = j; S.ans[`used${S.at}`] = String(used.length); keep(); again();
        p4.say(j === r.a ? "うん、よく見ているね！" : used.length < 3 ? "おっと。もう少し調べると、見えてきたかも。" : "おっと、おしい。わけを読んでみよう。", j === r.a ? "happy" : "surprise");
        if (rumorDone() && !sortMiss(S, ruSort).length) confetti();
      } }, j)))),
    mine && S.at + 1 < RUMORS.length && h("button", { class: "btn main", id: "nextru", onclick: () => { S.at++; keep(); again(); } }, "次のうわさ")),
  rumorDone() && panel("広める前の4つの確認", terms(["だれが", "出した人や団体は、そのことを知る立場か。売りたい、目立ちたいなどの目的はないか。"], ["いつ", "今の話か。古い情報や、冗談の日のものではないか。"], ["元は", "写真、数字、発言の元をたどる。本人や役所などが直接出した情報を「一次情報」という。"], ["ほかは", "出どころのちがう情報と比べる。"]), h("p", {}, "それでも分からなければ、広めない。うその情報を広めると、書いた人でなくても責任を問われることがある。")));
  return p4.box;
}

// ---- 5
const p5 = make("5 おすすめのしくみ", "動画アプリの「おすすめ」を試そう。見たいものを、6回選んでみて。画面は、どう変わるかな？");
const ROUNDS = 6;
const weights = (): number[] => TOPICS.map((_, t) => 3 ** S.taps.filter((x) => x === t).length);
/** 6つの枠を、見た回数の重みで分ける。端数は大きい順 */
function feedOf(w: number[]): number[] {
  const sum = w.reduce((a, b) => a + b), raw = w.map((x) => x / sum * 6), n = raw.map(Math.floor);
  const order = raw.map((x, i) => [x - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; n.reduce((a, b) => a + b) < 6; k++) n[order[k][1]]++;
  return n.flatMap((c, t) => Array<number>(c).fill(t));
}
function feed(): HTMLElement {
  const again = (): void => { feed(); marks(); }, now = feedOf(weights()), done = S.taps.length >= ROUNDS, kindsLeft = new Set(now).size;
  const bar = (label: string, list: number[]): HTMLElement => h("div", { class: "share" }, h("span", {}, label), h("div", {}, ...TOPICS.map((t, i) => { const c = list.filter((x) => x === i).length; return c ? h("i", { style: `flex:${c};background:${t.color}` }, `${t.name} ${c}`) : null; })));
  const count: Record<number, number> = {};
  p5.put(panel(done ? "6回見たあとのおすすめ" : `おすすめ　${S.taps.length + 1}回目`, h("div", { class: "feed" }, ...now.map((t, i) => { const c = (count[t] = (count[t] ?? -1) + 1), T = TOPICS[t]; return h("button", { id: `f${i}`, disabled: done, style: `--c:${T.color}`, onclick: () => { S.taps.push(t); keep(); again(); if (S.taps.length === ROUNDS) p5.say(new Set(feedOf(weights())).size <= 2 ? "いつのまにか、同じ話題ばかり！ 町のニュースは、どこへ行ったのかな。" : "いろいろ見たから、まだ話題が残っているね。1つの話題だけを選ぶと、どうなるかな？", "surprise"); } }, h("small", {}, T.name), h("b", {}, T.titles[(c + S.taps.length) % 6])); })),
    S.taps.length > 0 && h("div", {}, bar("はじめ", feedOf([1, 1, 1, 1, 1])), bar("今", now)),
    done && result(kindsLeft > 3, `出なくなった話題：${5 - kindsLeft}つ`, "おすすめは、よく見たものに似たものを増やす。便利だけれど、知らないうちに見える世界がせまくなる。"),
    S.taps.length > 0 && h("div", { class: "row" }, h("button", { class: "btn", id: "again", onclick: () => { S.taps = []; S.ans.feedtry = "1"; keep(); again(); } }, "ちがう選び方で、もう一度"))),
  panel("2つの言葉", quiz(st, "feed", FEED, again)),
  askDone(S, "feed", FEED) && panel("泡の外へ出るには", h("ul", { class: "out" }, h("li", {}, "ふだん見ない話題を、自分から検索する"), h("li", {}, "新聞やニュースの一覧を、ざっとながめる"), h("li", {}, "ちがう意見の人が、なぜそう考えるのかを読む"))));
  return p5.box;
}

// ---- 6
const p6 = make("6 まとめと提出", "おつかれさま！ これできみも、うわさに強い人だ。最後に、大事なことを確かめよう。");
const R = ["おどろくような情報が回ってきたとき、広める前に自分がすることを書こう。"];
let praised = false;
function end(): HTMLElement {
  const again = (): void => { end(); marks(); }, done = askDone(S, "quiz", QUIZ), wrong = askMiss(S, "quiz", QUIZ).length;
  if (done) p6.say(wrong ? `${QUIZ.length}問中${QUIZ.length - wrong}問正解。まちがえた所は、わけを読んでおこう。` : "全問正解！ ピピッ、花まるのニュースです！", wrong ? "happy" : "proud");
  if (done && !wrong && !praised) { praised = true; confetti(); }
  p6.put(panel("確認問題", quiz(st, "quiz", QUIZ, again)),
    panel("ふり返り", write(st, "r0", R[0]), h("div", { class: "row" }, h("button", { class: "btn main", id: "record", onclick: () => { const p = parts(); openRecord(TITLE, "", withSheet(p, { facts: tally(S, [KIND, MASS, ruSort], [["fact", FACTS], ["feed", FEED], ["quiz", QUIZ]]), reflect: p[p.length - 1] }), () => { S.text.trust = p[0].text; S.text.r0 = p[p.length - 1].text; keep(); end(); }, "教材にもどる"); } }, "記録を提出用に出す"))),
    h("details", { class: "panel src" }, h("summary", {}, "参考にした資料（先生へ）"), h("p", {}, `${SOURCES}。ニュース、うわさ、数字は全部つくりものです。`)));
  return p6.box;
}
function parts(): Part[] {
  const none = { ask: "", text: "" }, sorts = (title: string, ...l: Sort[]): Part => { const items = l.flatMap((d) => sortMiss(S, d)), all = l.reduce((a, d) => a + d.items.length, 0), done = l.reduce((a, d) => a + d.items.filter((_, i) => S.ans[`${d.key}${i}`]).length, 0); return { ...none, title, score: `正解 ${done - items.length} / ${all}`, items }; };
  const rum = sorts("うわさを確かめる", ruSort), miss = askMiss(S, "quiz", QUIZ);
  rum.score += `　調べた手がかり ${RUMORS.reduce((a, _, i) => a + Number(S.ans[`used${i}`] ?? 0), 0)} / ${RUMORS.length * 4}`;
  return [
    { title: "3つのメディアを比べる", score: rated() ? MEDIA.map((m) => `${m}：${TRAITS.map((t, i) => `${t}${S.ans[`rate-${m}-${i}`]}`).join("　")}`).join("\n") : "（比較の表はまだ）", items: askMiss(S, "fact", FACTS), ask: "いちばん頼りにするメディアと、そのわけ", text: S.text.trust ?? "" },
    sorts("メディアの分類", KIND, MASS), rum,
    { ...none, title: "切り取りの実験とおすすめ", score: `撮れた写真：${S.shots.join("、") || "なし"}`, items: [...(S.ans.head && S.ans.head !== HEAD.a[0] ? [{ q: HEAD.q, mine: S.ans.head, right: HEAD.a[0] }] : []), ...askMiss(S, "feed", FEED)] },
    { ...none, title: "確認問題", score: `正解 ${QUIZ.filter((q, i) => S.ans[`quiz${i}`] === q.a[0]).length} / ${QUIZ.length}`, items: miss },
    { title: "ふり返り", score: "", items: [], ask: R[0], text: S.text.r0 ?? "" }];
}

const TABS = [
  { id: "compare", title: "3つで比べる", draw: compare, done: () => askDone(S, "fact", FACTS) && rated() },
  { id: "sort", title: "メディアの分類", draw: kinds, done: () => sortDone(S, KIND) && sortDone(S, MASS) },
  { id: "frame", title: "切り取りの実験", draw: frame, done: () => S.shots.length === 2 && S.zero && !!S.ans.head },
  { id: "check", title: "うわさを確かめる", draw: check, done: rumorDone },
  { id: "feed", title: "おすすめのしくみ", draw: feed, done: () => (S.taps.length >= ROUNDS || !!S.ans.feedtry) && askDone(S, "feed", FEED) },
  { id: "end", title: "まとめと提出", draw: end, done: () => askDone(S, "quiz", QUIZ) },
];
const show = tabs(app, TABS.map((t) => ({ id: t.id, title: t.title, icon: icon(TAB[t.id]), draw: t.draw })), (id) => { if (id === "end") end(); });
const resume = (): void => show((TABS.find((t) => !t.done()) ?? TABS[5]).id);
if (!location.hash && st.restored) resume();
marks();
const fromFile = saves(st.source(TITLE, () => { praised = false; for (const t of TABS) t.draw(); resume(); marks(); }));
opening({ title: "うわさの|出どころを|さがせ！", copy: "町に流れるニュースを、くらべて、調べて、確かめよう（メディアの特性と信頼性）", scene: SCENE, cast: [girl("surprise"), rajimaru("happy"), penguin("normal")], button: st.restored ? "つづきから" : undefined, extra: fromFile });
