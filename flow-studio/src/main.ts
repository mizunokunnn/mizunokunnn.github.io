import { kachiko, nejimaru, pachi } from "../../pc-adventure/src/chars.ts";
import { h, tabs } from "../../shared/lab/lab.ts";
import { guide, icon, opening } from "../../shared/lab/stage.ts";
import { did, withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { SCENE, TAB } from "./art.ts";
import { free } from "./free.ts";
import { cleared, make, runs } from "./make.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { strings } from "../../shared/save.ts";
import { KEY, read, write } from "./store.ts";
import { GROUPS, nameOf, TASKS } from "./tasks.ts";
import { trace, traceLog } from "./trace.ts";

const reflect: Part[] = [
  { title: "3つのつくり", score: "", items: [], ask: "順次、分岐、反復は、それぞれどんなつくりか。身のまわりの手順を例にして説明しよう。", text: "" },
  { title: "直した所", score: "", items: [], ask: "うまく動かなかった図を1つえらび、どの箱で何が起きて、どう直したかを書こう。", text: "" },
];
const TITLE = "フローチャート工房", keep = (): void => write("notes", reflect.map((p) => p.text)), notes = strings(read("notes", []));
reflect.forEach((p, i) => { p.text = notes[i] ?? ""; });
const areas = reflect.map((p, i) => h("textarea", { class: "field", id: `r${i}`, rows: 4, maxlength: 300, value: p.text, oninput: () => { p.text = areas[i].value; keep(); } }));
const list = h("div");
const count = (): number => TASKS.filter((t) => cleared.has(t.id)).length;
const drawList = (): void => list.replaceChildren(h("p", { class: "score" }, h("b", {}, `${count()} / ${TASKS.length}`), " クリア"),
  h("ul", { class: "sum" }, ...GROUPS.map((g) => h("li", {}, h("b", {}, g.title), ...g.tasks.map((t) => h("span", { class: cleared.has(t.id) ? "yes" : "" }, `${cleared.has(t.id) ? "✓ " : ""}${t.title}`))))),
  h("p", {}, traceLog.score.size ? `トレース　${[...traceLog.score].map(([a, b]) => `${a}（${b}）`).join("、")}` : "トレースは、まだやっていません。"));
function result(): HTMLElement {
  return h("div", {}, guide(SCENE, nejimaru, "ネジまる", "ふり返りと提出", "見事な仕事ぶりでござった。自分の言葉でふり返りを書いて、記録を提出してくだされ。", "proud").el, h("div", { class: "panel" }, list),
    h("div", { class: "panel" }, ...reflect.map((p, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)), areas[i])),
      h("button", { class: "btn main", style: "margin-top:18px", onclick: () => openRecord(TITLE, "", withSheet([
        { title: "組み立てた図", score: `${count()} / ${TASKS.length} クリア\n${TASKS.filter((t) => cleared.has(t.id)).map((t) => `${nameOf(t)}　動かした回数 ${runs[t.id] ?? 1}回`).join("\n")}`.trim(), items: [], ask: "", text: "" },
        { title: "トレース", score: [...traceLog.score].map(([a, b]) => `${a}　${b}`).join("\n") || "まだやっていない", items: traceLog.items, ask: "", text: "" }, ...reflect], { facts: did(TASKS.filter((t) => runs[t.id] || cleared.has(t.id)).length, count(), "問", "クリア"), reflect: reflect[1] }), () => { areas.forEach((a, i) => { a.value = reflect[i].text; }); keep(); }, "教材にもどる") }, "記録を提出用に出す")));
}
tabs(document.querySelector<HTMLElement>("#app")!, [
  { id: "make", title: "組み立てる", icon: icon(TAB.make), draw: make }, { id: "trace", title: "トレース", icon: icon(TAB.trace), draw: trace },
  { id: "free", title: "自由に作る", icon: icon(TAB.free), draw: free }, { id: "result", title: "まとめと提出", icon: icon(TAB.result), draw: result },
], (id) => { if (id === "result") drawList(); });
opening({ extra: savesOf(KEY, TITLE), title: "フロー|チャート|工房", copy: "手順を図にして、動かして、直す。", scene: SCENE, cast: [nejimaru("proud"), kachiko("happy"), pachi("happy")] });
