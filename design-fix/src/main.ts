import { h, tabs } from "../../shared/lab/lab.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { guide, icon, opening } from "../../shared/lab/stage.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { withSheet } from "../../shared/grade.ts";
import { memoAt } from "../../shared/save.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { BAND, haru, SCENE, TAB } from "./art.ts";
import { check } from "./check.ts";
import { LESSONS, SCREEN } from "./data.ts";
import { still } from "./draw.ts";
import { learn } from "./learn.ts";
import { METHOD_NAMES, methods } from "./methods.ts";
import { screen } from "./screen.ts";
import { KEY, keep, sheet, state } from "./state.ts";
import { chosenWork, savePicture, work } from "./work.ts";

const ASKS = ["直す前のポスターは、どこが見づらかったか。", "どの原則を使って、どう直したか。", "人の意見を聞いて、直した所や考えたこと。"];
const TITLE = "ダメなデザイン改善チャレンジ", box = h("div");
const kept = memoAt(`${KEY}:sheet`);
function parts(): Part[] {
  const w = chosenWork(), fr = w ? state.friends[w.id] ?? [] : [], r = w ? check(w, sheet(w).items, sheet(w).bg) : [];
  const lines = LESSONS.map((l) => `${l.principle}：${state.sheets[l.id]?.done ? "直せた" : "まだ"}`).join("　");
  const tries = state.tries.map((t, i) => `${i + 1}回目 ${t.sec.toFixed(1)}秒、押しまちがい${t.miss}回（点検 ${t.fixed} / ${SCREEN.checks.length}）`).join("\n") || "まだ使っていない";
  return [
    { title: "4つの原則と3つの手法", score: `${lines}\n${METHOD_NAMES.map(([k, n]) => `${n}：${state.methods[k] ?? "まだ"}`).join("　")}`, items: [], ask: "", text: "" },
    { title: "注文画面の改善", score: tries, items: [], ask: "", text: "" },
    { title: `ポスターの改善${w ? `（${w.title}）` : ""}`, score: w ? `点検 ${r.filter((c) => c.ok).length} / ${r.length}\n${fr.length ? fr.map((f, i) => `見た人${i + 1}：${f.right ? "3秒で伝わった" : "伝わらなかった"}${f.eye ? `。最初に目に入ったもの ${f.eye}` : ""}${f.comment ? `。意見 ${f.comment}` : ""}`).join("\n") : "まだ人に見せていない"}` : "まだ選んでいない", items: [], ask: ASKS[0], text: state.notes[0] },
    { title: "使った原則", score: "", items: [], ask: ASKS[1], text: state.notes[1] },
    { title: "人の意見から", score: "", items: [], ask: ASKS[2], text: state.notes[2] },
  ];
}
function result(): void {
  const w = chosenWork(), says = h("span", { class: "sub", "aria-live": "polite" });
  const areas = ASKS.map((q, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, q)), h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: state.notes[i], oninput: (e: Event) => { state.notes[i] = (e.target as HTMLTextAreaElement).value; keep(); } })));
  box.replaceChildren(guide(BAND, haru, "ハルさん", "まとめ", w ? "直す前と後を見くらべて、何を変えたか言葉にしてみよう。" : "ポスターを直すと、ここに直す前と後が並ぶよ。", w ? "happy" : "normal").el,
    w ? h("div", { class: "panel" }, h("h2", {}, w.title), h("div", { class: "pair" }, h("figure", {}, still(w, w.items, w.bg, "直す前のポスター"), h("figcaption", {}, "直す前")), h("figure", {}, still(w, sheet(w).items, sheet(w).bg, "直した後のポスター"), h("figcaption", {}, "直した後"))),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: () => void savePicture(w).catch(() => { says.textContent = "画像にできませんでした。もう一度試してください。"; }) }, "作品を画像で保存"), says)) : h("div"),
    h("div", { class: "panel" }, ...areas, h("div", { class: "row", style: "margin-top:18px" },
      h("button", { class: "btn main", onclick: () => { const p = parts(); openRecord(TITLE, "", withSheet(p, { facts: `${LESSONS.length}つの原則のうち${LESSONS.filter((l) => state.sheets[l.id]?.done).length}つで直せた。注文画面の点検 ${Math.max(0, ...state.tries.map((t) => t.fixed))} / ${SCREEN.checks.length}`, reflect: p[4], ...kept }), () => { state.notes = p.slice(2).map((x) => x.text); keep(); result(); }, "教材にもどる"); } }, "記録を提出用に出す"))));
}
function start(): void {
  const app = document.querySelector<HTMLElement>("#app")!;
  const go = (id: string): void => { show(id); window.scrollTo(0, 0); };
  const show = tabs(app, [
    { id: "learn", title: "4つの原則", icon: icon(TAB.learn), draw: () => learn(() => go("screen")) },
    { id: "screen", title: "注文画面を直す", icon: icon(TAB.screen), draw: () => screen(() => go("poster")) },
    { id: "poster", title: "ポスターを直す", icon: icon(TAB.poster), draw: () => work(() => go("result")) },
    { id: "method", title: "3つの手法", icon: icon(TAB.method), draw: methods },
    { id: "result", title: "まとめと提出", icon: icon(TAB.result), draw: () => box },
  ], (id) => id === "result" && result());
  opening({ extra: savesOf(KEY, TITLE), title: "ダメなデザイン|改善チャレンジ", copy: "読めない、伝わらない、押せない。そのデザイン、直せるだろうか？", scene: SCENE, cast: [girl("surprise"), haru("happy"), sora("think")] });
}
// 文字の幅をはかって並べるので、書体の準備ができてから始める
void Promise.all([400, 800].flatMap((w) => ["MPR", "MPR2"].map((f) => document.fonts.load(`${w} 20px ${f}`, "あ亜")))).catch(() => undefined).then(start);
