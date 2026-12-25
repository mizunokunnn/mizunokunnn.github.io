import { hakaru, hokorin } from "../../digital-adventure/src/chars.ts";
import { shimau } from "../../pc-adventure/src/chars.ts";
import { h, tabs } from "../../shared/lab/lab.ts";
import { guide, icon, opening } from "../../shared/lab/stage.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { did, withSheet } from "../../shared/grade.ts";
import { memoAt } from "../../shared/save.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { SCENE, TAB } from "./art.ts";
import { ASK_ALL, askLab } from "./ask.ts";
import { cleanLab } from "./clean.ts";
import { ISSUES, live, mean, median, nums, ROWS, show, table } from "./data.ts";
import { histLab, READ_ALL } from "./hist.ts";
import { KIND_ALL, kindLab } from "./kind.ts";
import { keep, KEY, log } from "./log.ts";

const app = document.querySelector<HTMLElement>("#app")!, box = h("div");
const reflect = [
  { title: "データの大そうじ", ask: "外れ値を見つけたとき、すぐに消してはいけないのはなぜか。表の例を使って書こう。", text: "" },
  { title: "ヒストグラム", ask: "階級の幅を変えると、図の見え方はどう変わったか。どの幅がよいと思うか、理由も書こう。", text: "" },
  { title: "自分のアンケート", ask: "調べたいことと、質問を1つ書こう。答えがよごれないように、どんな工夫をしたか。", text: "" },
];
reflect.forEach((p, i) => { p.text = log.notes[i]; });
const TITLE = "データの大そうじ", store = (): void => { log.notes = reflect.map((p) => p.text); keep(); };
const kept = memoAt(`${KEY}:sheet`);
function facts(): string {
  const all = [log.kind, log.ask, log.clean, log.read], sum = (k: "all" | "right"): number => all.reduce((a, s) => a + s[k], 0);
  return `${did(sum("all"), sum("right"), "問", "は1回目で正解")}。データを整理した所 ${table.done.size} / ${ISSUES.length}か所`;
}
function parts(): Part[] {
  const s = nums(live(), "sleep"), old = nums(ROWS, "sleep");
  return [
    { title: "データの種類", score: log.kind.text(KIND_ALL), items: log.kind.items, ask: "", text: "" },
    { title: "アンケートの聞き方", score: log.ask.text(ASK_ALL), items: log.ask.items, ask: "", text: "" },
    { ...reflect[0], score: `整理した所 ${table.done.size} / ${ISSUES.length}か所\n${log.clean.text(ISSUES.length)}\n睡眠時間の平均 ${show(mean(old))} → ${show(mean(s))}時間、中央値 ${show(median(old))} → ${show(median(s))}時間`, items: log.clean.items },
    { ...reflect[1], score: `${log.read.text(READ_ALL)}${log.graphs.length ? `\n記録した図\n${log.graphs.join("\n")}` : ""}`, items: log.read.items },
    { ...reflect[2], score: "", items: [] },
  ];
}
function result(): void {
  const list: [string, string, string][] = [["kind", "データの種類", log.kind.text(KIND_ALL)], ["ask", "聞き方", log.ask.text(ASK_ALL)], ["clean", "大そうじ", `${table.done.size} / ${ISSUES.length}か所`], ["hist", "ヒストグラム", log.read.text(READ_ALL)]];
  box.replaceChildren(guide(SCENE, shimau, "シマウ館長", "まとめ", table.done.size === ISSUES.length ? "……表は、ぴかぴかです。学んだことを、言葉にして、しまいましょう。" : "……大そうじの途中でも、記録は出せます。学んだことを、書いてください。", table.done.size === ISSUES.length ? "happy" : "normal").el,
    h("ul", { class: "wall" }, ...list.map(([id, t, s]) => h("li", {}, h("button", { onclick: () => go(id) }, icon(TAB[id as keyof typeof TAB]), h("b", {}, t), h("span", {}, s))))),
    h("div", { class: "panel" }, ...reflect.flatMap((p, i) => [h("h3", { class: i ? "" : "first" }, h("label", { for: `r${i}` }, p.ask)), h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: p.text, oninput: (e: Event) => { p.text = (e.target as HTMLTextAreaElement).value; store(); } })]),
      h("div", { class: "row", style: "margin-top:18px" }, h("button", { class: "btn main", onclick: () => { const ps = parts(); openRecord(TITLE, "", withSheet(ps, { facts: facts(), ...kept }), () => { reflect.forEach((p, i) => { p.text = ps[i + 2].text; }); store(); result(); }, "教材にもどる"); } }, "記録を提出用に出す"))));
}
const go = tabs(app, [
  { id: "kind", title: "データの種類", icon: icon(TAB.kind), draw: kindLab },
  { id: "ask", title: "聞き方", icon: icon(TAB.ask), draw: askLab },
  { id: "clean", title: "大そうじ", icon: icon(TAB.clean), draw: () => cleanLab(() => { go("hist"); scrollTo(0, 0); }) },
  { id: "hist", title: "ヒストグラム", icon: icon(TAB.hist), draw: histLab },
  { id: "result", title: "まとめと提出", icon: icon(TAB.result), draw: () => box },
], (id) => { if (id === "result") result(); if (id === "hist") document.dispatchEvent(new Event("table")); });
opening({ extra: savesOf(KEY, TITLE), title: "データの|大そうじ", copy: "よごれたアンケートを整えて、本当の形を見つけよう。", scene: SCENE, cast: [hokorin("proud"), shimau("happy"), hakaru("happy")] });
