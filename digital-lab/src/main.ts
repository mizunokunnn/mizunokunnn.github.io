import { hogan, metro, oriyo } from "../../digital-adventure/src/chars.ts";
import { h, tabs } from "../../shared/lab/lab.ts";
import { guide, icon, opening } from "../../shared/lab/stage.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { disk, memoAt, strings } from "../../shared/save.ts";
import { did, withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { SCENE, TAB } from "./art.ts";
import { drill, score } from "./drill.ts";
import { imageLab } from "./image.ts";
import { numberLab } from "./numbers.ts";
import { soundLab } from "./sound.ts";
import { KEY, log, old, saved, unit } from "./units.ts";

const app = document.querySelector<HTMLElement>("#app")!;
const toggle = h("button", { onclick: () => { unit.k = unit.k === 1024 ? 1000 : 1024; label(); saved.put(); document.dispatchEvent(new Event("unit")); } });
const label = (): void => { toggle.textContent = `1KB＝${unit.k}B`; toggle.setAttribute("aria-label", `1KBを${unit.k}Bで計算中。押すと切りかえ`); };
label();
document.querySelector("#tools")!.append(toggle);

const reflect: Part[] = [
  { title: "画像のデジタル化", score: "", items: [], ask: "画素の数や階調を変えると、見た目とデータ量はどうなったか。", text: "" },
  { title: "音のデジタル化", score: "", items: [], ask: "声の録音と音楽の録音では、どんな条件を選ぶか。理由も書こう。", text: "" },
];
reflect.forEach((p, i) => { p.text = strings([old.notes[i]])[0] ?? ""; });
saved.put = () => disk.put(KEY, { k: unit.k, ...log, score: { ...score, items: score.items.slice(-10) }, notes: reflect.map((p) => p.text) });
const kept = memoAt(`${KEY}:sheet`);
const TITLE = "デジタル化の実験室", box = h("div");
function result(): void {
  const lists = [log.image, log.sound];
  const areas = reflect.map((p, i) => h("textarea", { class: "field", id: `r${i}`, rows: 4, maxlength: 300, value: p.text, oninput: () => { p.text = areas[i].value; saved.put(); } }));
  box.replaceChildren(guide(SCENE, hogan, "ホーガン先生", "まとめ", lists.some((l) => l.length) ? "記録がそろってきましたね。細かさとデータ量の関係を、言葉にしてみましょう。" : "実験の画面で「この条件を記録する」を押すと、ここに記録が出ますよ。").el,
    h("div", { class: "cols" }, ...reflect.map((p, i) => h("div", { class: "panel" }, h("h2", {}, p.title), lists[i].length ? h("ul", {}, ...lists[i].map((t) => h("li", {}, t))) : h("p", { class: "sub" }, "まだ記録がありません。"), h("p", {}, h("label", { for: `r${i}` }, h("b", {}, p.ask))), areas[i]))),
    h("div", { class: "panel" }, h("h2", {}, "計算の練習"), h("p", {}, score.all ? `1回目で正解 ${score.right} / ${score.all}問` : "まだ解いていません。"),
    h("button", { class: "btn main", onclick: () => {
      reflect.forEach((p, i) => { p.score = lists[i].length ? `実験の記録\n${lists[i].join("\n")}` : "実験の記録なし"; });
      openRecord(TITLE, "", withSheet([...reflect, { title: "計算の練習", score: `1回目で正解 ${score.right} / ${score.all}問`, items: score.items.slice(-10), ask: "", text: "" }], { facts: `${did(score.all, score.right, "問", "は1回目で正解", "計算")}。実験の記録 ${lists.reduce((a, l) => a + l.length, 0)}回`, ...kept }), () => { saved.put(); result(); }, "教材にもどる");
    } }, "記録を提出用に出す")));
}
tabs(app, [{ id: "image", title: "画像", icon: icon(TAB.image), draw: imageLab }, { id: "sound", title: "音", icon: icon(TAB.sound), draw: soundLab }, { id: "number", title: "2進数", icon: icon(TAB.number), draw: numberLab }, { id: "drill", title: "計算の練習", icon: icon(TAB.drill), draw: drill }, { id: "result", title: "まとめと提出", icon: icon(TAB.result), draw: () => box }], (id) => id === "result" && result());
opening({ extra: savesOf(KEY, TITLE), title: "デジタル化の|実験室", copy: "絵も音も、最後は0と1になる。どこまで粗くしても、伝わるだろう？", scene: SCENE, cast: [metro("happy"), hogan("happy"), oriyo("happy")] });
