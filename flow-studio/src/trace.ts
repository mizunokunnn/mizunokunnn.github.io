/** トレース：次に何が起こるかを、自分で考えて1つずつ進める */
import { kachiko } from "../../pc-adventure/src/chars.ts";
import type { Item } from "../../shared/record.ts";
import { h, pick } from "../../shared/lab/lab.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { fit } from "../../shared/save.ts";
import { SCENE } from "./art.ts";
import { drawChart } from "./chart.ts";
import { follow, frame, loopStyle, loopSwitch, onLoopStyle } from "./editor.ts";
import { read, write } from "./store.ts";
import { flat, type Node, type Part, type Resolve, run, type State, type Step, vars } from "./engine.ts";

interface Drill { id: string; title: string; text: string; from: string; pick: number[]; parts: Part[]; program: Node[] }
const set = (id: string, name: string, label: string, f: (v: State["v"]) => number): Part => ({ id, kind: "act", label, sets: name, do: ({ v }) => { v[name] = f(v); } });
const DRILLS: Drill[] = [
  { id: "coin", title: "おつり計算", text: "おつりを50円玉と10円玉で返すと、硬貨は何枚になるだろう。", from: "残り", pick: [70, 80, 60, 110, 120], parts: [
    set("k0", "枚数", "枚数 ← 0", () => 0), { id: "l50", kind: "loop", label: "残り ≧ 50", test: ({ v }) => v.残り >= 50 }, { id: "l10", kind: "loop", label: "残り ≧ 10", test: ({ v }) => v.残り >= 10 },
    set("m50", "残り", "残り ← 残り − 50", (v) => v.残り - 50), set("m10", "残り", "残り ← 残り − 10", (v) => v.残り - 10), set("k1", "枚数", "枚数 ← 枚数 ＋ 1", (v) => v.枚数 + 1), { id: "show", kind: "io", label: "枚数を表示する", do: (s) => { s.out.push(String(s.v.枚数)); } }],
    program: [{ part: "k0" }, { part: "l50", body: [{ part: "m50" }, { part: "k1" }] }, { part: "l10", body: [{ part: "m10" }, { part: "k1" }] }, { part: "show" }] },
  { id: "sum", title: "1日1回ずつ増やす腹筋", text: "1日目は1回、2日目は2回と増やしていく。全部で何回になるだろう。", from: "日数", pick: [3, 4], parts: [
    set("t0", "合計", "合計 ← 0", () => 0), set("d1", "日", "日 ← 1", () => 1), { id: "l", kind: "loop", label: "日 ≦ 日数", test: ({ v }) => v.日 <= v.日数 }, set("add", "合計", "合計 ← 合計 ＋ 日", (v) => v.合計 + v.日), set("d", "日", "日 ← 日 ＋ 1", (v) => v.日 + 1), { id: "show", kind: "io", label: "合計を表示する", do: (s) => { s.out.push(String(s.v.合計)); } }],
    program: [{ part: "t0" }, { part: "d1" }, { part: "l", body: [{ part: "add" }, { part: "d" }] }, { part: "show" }] },
  { id: "point", title: "ポイント3倍の日", text: "お店に毎日通う。偶数の日は3ポイント、ほかの日は1ポイント。何ポイントたまるだろう。", from: "日数", pick: [3, 4], parts: [
    set("p0", "ポイント", "ポイント ← 0", () => 0), set("d1", "日", "日 ← 1", () => 1), { id: "l", kind: "loop", label: "日 ≦ 日数", test: ({ v }) => v.日 <= v.日数 }, { id: "even", kind: "if", label: "日は偶数？", test: ({ v }) => v.日 % 2 === 0 },
    set("p3", "ポイント", "ポイント ← |ポイント ＋ 3", (v) => v.ポイント + 3), set("p1", "ポイント", "ポイント ← |ポイント ＋ 1", (v) => v.ポイント + 1), set("d", "日", "日 ← 日 ＋ 1", (v) => v.日 + 1), { id: "show", kind: "io", label: "ポイントを表示する", do: (s) => { s.out.push(String(s.v.ポイント)); } }],
    program: [{ part: "p0" }, { part: "d1" }, { part: "l", body: [{ part: "even", yes: [{ part: "p3" }], no: [{ part: "p1" }] }, { part: "d" }] }, { part: "show" }] },
];
/** 提出用：練習ごとの結果と、まちがえた所 */
export const traceLog: { score: Map<string, string>; items: Item[] } = (() => {
  const old = fit({ score: [] as unknown[], items: [] as unknown[] }, read<unknown>("trace", null));
  return {
    score: new Map(old.score.filter((x): x is [string, string] => Array.isArray(x) && x.length === 2 && x.every((t) => typeof t === "string"))),
    items: old.items.filter((x): x is Item => { const i = x as Partial<Item> | null; return typeof i?.q === "string" && typeof i.mine === "string" && typeof i.right === "string"; }),
  };
})();
const keep = (): void => write("trace", { score: [...traceLog.score], items: traceLog.items });

export function trace(): HTMLElement {
  const g = guide(SCENE, kachiko, "カチコ", "トレースしてみよう", "カチカチ！ あたしはカチコ。光っている箱を動かすと、次はどうなるかしら。コンピュータになったつもりで答えてね。", "happy");
  const tabs = h("div", { class: "row", role: "group", "aria-label": "練習をえらぶ" }), area = h("div");
  const open = (d: Drill): void => { [...tabs.children].forEach((b, i) => b.setAttribute("aria-pressed", String(DRILLS[i] === d))); area.replaceChildren(drill(d, g.say)); };
  tabs.append(...DRILLS.map((d) => h("button", { class: "btn", onclick: () => open(d) }, d.title)));
  open(DRILLS[0]);
  return h("div", {}, g.el, tabs, area);
}

function drill(d: Drill, speak: (t: string, m?: "happy" | "think" | "normal" | "surprise") => void): HTMLElement {
  const find: Resolve = (n) => d.parts.find((p) => p.id === n.part)!;
  const paper = h("div", { class: "paper read" }), quiz = h("div", { class: "quiz" }), table = h("div", { class: "trace", tabindex: 0, role: "region", "aria-label": "トレース表" });
  const names = [d.from, ...new Set(d.parts.flatMap((p) => (p.sets && p.sets !== d.from ? [p.sets] : [])))];
  let steps: Step[] = [], at = 0, miss = 0, first = 0, start = 0;
  const show = (): void => {
    const t = steps[at];
    frame(paper, drawChart(d.program, { find, diamond: loopStyle(), active: t?.node }).svg);
    follow(paper, paper.querySelector(".node.on"));
    table.replaceChildren(h("table", {}, h("thead", {}, h("tr", {}, ...["順", "動かした箱", ...names, "表示"].map((x) => h("th", {}, x)))), h("tbody", {},
      h("tr", {}, h("td", {}, "0"), h("td", {}, "最初の値"), ...names.map((v) => h("td", {}, v === d.from ? String(start) : "")), h("td")),
      ...steps.slice(0, at).map((s, i) => h("tr", {}, h("td", {}, String(i + 1)), h("td", {}, flat(s.part.label), s.result !== undefined && h("b", {}, s.result ? "　はい" : "　いいえ")), ...names.map((v) => h("td", { class: s.part.sets === v ? "changed" : "" }, v in s.vars ? String(s.vars[v]) : "")), h("td", {}, s.out))))));
    table.scrollTop = table.scrollHeight;
  };
  const ask = (): void => {
    show();
    const t = steps[at];
    if (!t) {
      const right = steps.length - first;
      traceLog.score.set(d.title, `${d.from}${start}：${steps.length}問のうち、${right}問を1回で正解`);
      keep();
      quiz.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "最後まで追えました")), h("p", {}, `${steps.length}問のうち、${right}問を1回で正解しました。`), h("button", { class: "btn main", onclick: begin }, "別の数でもう一度")));
      quiz.querySelector("button")!.focus({ preventScroll: true });
      speak(first ? "最後まで来たわ！ まちがえた所は、変数の表を見直してみて。" : "全部1回で正解！ すばらしいテンポよ！", "happy");
      if (!first) confetti();
      return;
    }
    miss = 0;
    const note = h("p", { class: "sub", "aria-live": "polite" }), name = flat(t.part.label);
    const judge = (mine: string, right: string): void => {
      if (mine === right) { at++; speak(pick(["そう、その調子！", "カチッ、正解！", "ぴったりよ！"]), "happy"); ask(); return; }
      if (!miss++) { first++; traceLog.items.push({ q: `「${d.title}」（${d.from}＝${start}）の${at + 1}番目「${name}」`, mine, right }); keep(); }
      note.textContent = miss < 2 ? "ちがいます。表のいちばん下の行が、今の変数の値です。" : t.result === undefined ? `今の値を入れて、「${name}」を計算してみよう。` : `今の値を入れて、「${name}」が成り立つか考えよう。`;
      speak("おっと、もう一度。今の変数の値を見て。", "think");
    };
    if (t.result !== undefined) {
      const b = (v: string): HTMLElement => h("button", { class: "btn main", onclick: () => judge(v, t.result ? "はい" : "いいえ") }, v);
      quiz.replaceChildren(h("p", { class: "q" }, `「${name}」は？`), h("div", { class: "row" }, b("はい"), b("いいえ")), note);
      if (at) quiz.querySelector("button")!.focus({ preventScroll: true });
    } else {
      const right = t.part.sets ? String(t.vars[t.part.sets]) : t.out!, inp = h("input", { class: "field", id: "guess", inputmode: "numeric", autocomplete: "off", maxlength: 6 });
      quiz.replaceChildren(h("form", { onsubmit: (e: Event) => { e.preventDefault(); const v = inp.value.normalize("NFKC").replace(/[^\d-]/g, ""); if (v) judge(String(Number(v)), right); else note.textContent = "数を入れてください。"; } },
        h("label", { class: "q", for: "guess" }, t.part.sets ? `「${name}」を動かすと、${t.part.sets}は？` : `「${name}」で、何が表示される？`), h("div", { class: "row" }, inp, h("button", { class: "btn main" }, "答える"))), note);
      if (at) inp.focus({ preventScroll: true });
    }
  };
  const begin = (): void => {
    start = pick(d.pick.filter((x) => x !== start));
    steps = [...run(d.program, find, { v: vars({ [d.from]: start }), w: null, out: [] })];
    at = 0; first = 0;
    ask();
  };
  begin();
  onLoopStyle(show);
  new ResizeObserver(show).observe(paper);
  return h("div", { class: "drill" }, h("div", { class: "board" }, h("div", { class: "tools-row" }, loopSwitch()), paper), h("div", { class: "show" }, h("p", { class: "ask" }, d.text), quiz, table));
}
