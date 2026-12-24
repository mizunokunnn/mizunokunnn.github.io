import { h, shuffle, tabs } from "../../shared/lab/lab.ts";
import { confetti, icon, opening } from "../../shared/lab/stage.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { peta, SCENE, TAB, tamura } from "./art.ts";
import { BRANCHES, CRITERIA, GOALS, plan, QUIZ, RULES, TALKS, tasks, VOICES } from "./data.ts";
import { clock, GOAL, run } from "./sim.ts";
import { act, chart, choose, history, names, schedule, total } from "./solve.ts";
import { fill, isDone, keep, missing, restored, S, STEPS, wipe, type Step } from "./state.ts";
import { find, group, notes, storm, tree } from "./think.ts";
import { page, panel } from "./ui.ts";

const TITLE = "売店の行列をなくせ！";
const TITLES: Record<Step, string> = { find: "問題を見つける", storm: "意見を出す", group: "まとめる", tree: "原因をしぼる", pick: "解決策を選ぶ", plan: "計画を立てる", act: "実行と見直し", end: "まとめと提出" };
const app = document.querySelector<HTMLElement>("#app")!;
const DRAW: Record<Step, (next: () => HTMLElement) => HTMLElement> = { find, storm, group, tree, pick: choose, plan: schedule, act, end };
const boxes = Object.fromEntries(STEPS.map((s) => [s, h("div")])) as unknown as Record<Step, HTMLElement>;

// ---- 8
const p8 = page("8 まとめと提出", "おつかれさま！ 問題を見つけてから解決するまでを、ひと回りしたね。");
const mixed = QUIZ.map((q) => shuffle(q.a));
const REFLECT = ["売店の列を短くできたのは、どの手順のおかげだと思うか。理由も書こう。", "自分の学校やクラスの困りごとを1つ選び、理想と現実の差を、数字を使って書こう。"];
let praised = false;
function end(): HTMLElement {
  const again = (): void => { end(); };
  const last = S.cycles.slice(0, S.ran).at(-1) ?? [], r = run(last), answered = Object.keys(S.quiz).length, right = QUIZ.filter((q, i) => S.quiz[i] === q.a[0]).length;
  p8.say(answered === QUIZ.length ? (right === QUIZ.length ? "全問正解！ 問題解決の手順は、もうばっちりだね。" : `${QUIZ.length}問中${right}問正解。まちがえた所は、説明を読んでおこう。`) : "おつかれさま！ 問題を見つけてから解決するまでを、ひと回りしたね。最後に、言葉を確かめよう。", answered === QUIZ.length ? "proud" : "happy");
  if (right === QUIZ.length && !praised) { praised = true; confetti(); }
  const row = (n: string, t: string, ...kids: (Node | string)[]): HTMLElement => h("li", {}, h("b", {}, n), h("div", {}, h("strong", {}, t), ...kids));
  p8.put(
    panel("解決までの道のり", h("ol", { class: "road" },
      row("1", "目標", h("p", {}, GOALS[2].text)),
      row("2・3", `意見 ${notes().length}まいを整理`, h("p", {}, S.groups.filter((g) => g.ids.length).map((g) => `${g.name}（${g.ids.length}）`).join("、"))),
      row("4", "大きな原因", h("p", {}, "お金を払う、おつりをもらう時間（24秒のうち13秒）")),
      row("5", "はじめに選んだ解決策", h("p", {}, `${plan(S.chosen).name}（評価表 ${total(S.chosen)}点）${S.why ? `。${S.why}` : ""}`)),
      row("6", "計画", chart(tasks(plan(S.chosen).make))),
      row("7", r.last <= GOAL ? "目標達成" : `今の結果 ${clock(r.last)}`, history(S.ran)))),
    panel("確認問題", h("ol", { class: "quiz" }, ...QUIZ.map((q, i) => { const a = S.quiz[i]; return h("li", {}, h("p", {}, q.q), h("div", { class: "choices" }, ...mixed[i].map((t, k) => h("button", { class: `btn${a && t === q.a[0] ? " yes" : a === t ? " no" : ""}`, id: `q${i}-${k}`, disabled: !!a, "aria-pressed": String(a === t), onclick: () => { S.quiz[i] = t; keep(); again(); } }, t))), a && h("p", { class: `mark ${a === q.a[0] ? "good" : "bad"}`, role: "status" }, `${a === q.a[0] ? "正解。" : `正しくは「${q.a[0]}」。`}${q.why}`)); }))),
    panel("ふり返り", ...REFLECT.map((t, i) => h("div", {}, h("label", { class: "asklabel", for: `r${i}` }, t), h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: S.reflect[i], oninput: (e: Event) => { S.reflect[i] = (e.target as HTMLTextAreaElement).value; keep(); } }))),
      h("div", { class: "row", style: "margin-top:18px" }, h("button", { class: "btn main", id: "record", onclick: () => { const p = parts(); openRecord(TITLE, "", p, () => { S.reflect = [p[3].text, p[4].text]; keep(); again(); }, "教材にもどる"); } }, "記録を提出用に出す"))));
  return p8.box;
}
function misses(): Item[] {
  const m = S.miss, out: Item[] = [], add = (k: string, q: string, right: string): void => { if (m[k]) out.push({ q, mine: m[k], right }); };
  for (const v of VOICES) add(`v-${v.id}`, `「${v.text}」は事実か、意見か`, v.fact ? "事実" : "意見");
  add("goal", "目標を決める", GOALS[2].text);
  for (const t of TALKS) if (t.breaks !== undefined) add(`x-${t.id}`, `「${t.text}」で守られていないルール`, RULES[t.breaks]);
  for (const b of BRANCHES) add(`b-${b.id}`, "買い終わるのがおそいのは、なぜか", "1人にかかる時間、レジや人の数、一度に集まる");
  add("cause", "いちばん効きそうな所", "お金を払う、おつりをもらう");
  add("window", "はじめにやる解決策", "予算5,000円、2週間でできる案");
  if (m.late) add("late", "1日おくれると、全体もおくれる作業", tasks(plan(S.chosen).make)[2].name);
  return out;
}
function parts(): Part[] {
  const wrong = QUIZ.flatMap((q, i): Item[] => (S.quiz[i] && S.quiz[i] !== q.a[0] ? [{ q: q.q, mine: S.quiz[i], right: q.a[0] }] : []));
  const none = { items: [] as Item[], ask: "", text: "" };
  return [
    { ...none, title: "目標と原因", score: `目標：${GOALS[2].text}。自分の意見：${S.own.join("、") || "なし"}。まとめ方：${S.groups.filter((g) => g.ids.length).map((g) => g.name).join("、")}。${S.sample.length ? `見本で進めた手順：${S.sample.map((s) => TITLES[s]).join("、")}。` : ""}`, items: misses() },
    { ...none, title: "解決策と結果", score: `評価表：${S.plans.map((id) => `${plan(id).name} ${total(id)}点（${CRITERIA.map((c, i) => `${c}${S.score[id]?.[i] ?? 0}`).join("、")}）`).join("、")}。選んだ案：${plan(S.chosen).name}。理由：${S.why || "（書いていない）"}。結果：はじめ ${clock(run([]).last)}、${S.cycles.slice(0, S.ran).map((c, i) => `${i + 1}回目（${names(c)}）${clock(run(c).last)}`).join("、")}。` },
    { ...none, title: "確認問題", score: `正解 ${QUIZ.length - wrong.length - QUIZ.filter((_, i) => !S.quiz[i]).length} / ${QUIZ.length}`, items: wrong },
    { ...none, title: "ふり返り", score: "", ask: REFLECT[0], text: S.reflect[0] },
    { ...none, title: "自分の身近な問題", score: "", ask: REFLECT[1], text: S.reflect[1] },
  ];
}

// ---- 画面の切りかえ
const gate = page("ここから始める", "前の手順がまだ終わっていないみたい。順番に進むのがおすすめだけど、見本の答えで埋めて、ここから始めることもできるよ。");
const marks = (): void => STEPS.forEach((s) => document.getElementById(`tab-${s}`)?.classList.toggle("done", isDone(s) || (s === "end" && Object.keys(S.quiz).length === QUIZ.length)));
function open(id: Step): void {
  // 開いている手順だけを置く（同じ id のボタンを2つにしない）
  STEPS.forEach((s) => s !== id && boxes[s].replaceChildren());
  const m = missing(id);
  if (m.length) {
    gate.put(panel(`「${TITLES[id]}」の前に`, h("p", {}, `まだの手順：${m.map((s) => TITLES[s]).join("、")}`), h("div", { class: "row" },
      h("button", { class: "btn main", id: "back", onclick: () => jump(m[0]) }, `「${TITLES[m[0]]}」へ進む`), h("button", { class: "btn", id: "fill", onclick: () => { fill(id); open(id); } }, "見本で埋めて、ここから始める"))));
    boxes[id].replaceChildren(gate.box);
  } else boxes[id].replaceChildren(DRAW[id](() => jump(STEPS[STEPS.indexOf(id) + 1])));
  marks();
  const tab = document.getElementById(`tab-${id}`)!, bar = tab.parentElement!;
  bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
}
function jump(id: Step): HTMLElement { show(id); window.scrollTo(0, 0); document.getElementById(`tab-${id}`)?.focus({ preventScroll: true }); return boxes[id]; }
let ready = false;
const show = tabs(app, STEPS.map((s) => ({ id: s, title: TITLES[s], icon: icon(TAB[s]), draw: () => boxes[s] })), (id) => { if (ready) open(id as Step); });
ready = true;
const now = location.hash ? (document.querySelector<HTMLElement>("[role=tab][aria-selected=true]")!.id.slice(4) as Step) : (STEPS.find((s) => !isDone(s)) ?? "end");
show(now);
new MutationObserver(marks).observe(app, { childList: true, subtree: true });

let sure = false;
const reset = h("button", { onclick: () => { if (sure) { wipe(); location.replace(location.pathname); return; } sure = true; reset.textContent = "本当に消して、はじめから"; setTimeout(() => { sure = false; reset.textContent = "はじめから"; }, 5000); } }, "はじめから");
document.querySelector("#tools")!.append(reset);
if (restored) {
  const bar = h("p", { class: "resume" }, "前の続きを開きました。ほかの人の続きなら、右上の「はじめから」を2回押してください。 ", h("button", { "aria-label": "お知らせを閉じる", onclick: () => bar.remove() }, "閉じる"));
  app.prepend(bar);
}
opening({ title: "売店の|行列を|なくせ！", copy: "昼休みの困りごとを、8つの手順で解決しよう（問題解決）", scene: SCENE, cast: [girl("think"), peta("happy"), tamura("surprise"), sora("happy")], button: restored ? "つづきから" : undefined });
