import { nozokin } from "../../network-adventure/src/chars.ts";
import { jo } from "../../security-adventure/src/chars.ts";
import { art, h } from "../../shared/lab/lab.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { figure, guide } from "../../shared/lab/stage.ts";
import { PARCEL, SCENE } from "./art.ts";

const bits = (n: number): string => n.toString(2).padStart(8, "0");
/** 送る人・通り道・受け取る人が、それぞれ何を知っているかを並べる */
export function road(cols: [string, string, string, (Node | string)[]][]): HTMLElement {
  return h("div", { class: "road" }, ...cols.map(([cls, title, who, body]) => h("div", { class: cls }, h("div", { class: "face" }, figure(who), cls === "net" && art(PARCEL)), h("h3", {}, title), ...body.map((b) => (typeof b === "string" ? h("p", {}, b) : b)))));
}
export function common(): HTMLElement {
  const text = h("input", { class: "field mono", id: "msg", maxlength: 6, value: "9JI", autocomplete: "off", "aria-label": "送る文（半角6文字まで）", oninput: () => draw() });
  const keyIn = (id: string, v: number, label: string): HTMLInputElement => h("input", { class: "field mono num", id, type: "number", min: 0, max: 255, value: v, "aria-label": label, oninput: () => draw() });
  const a = keyIn("ka", 90, "花子の鍵"), b = keyIn("kb", 90, "ソラの鍵"), table = h("table", { class: "mono" }), stage = h("div");
  const num = (i: HTMLInputElement): number => Math.max(0, Math.min(255, Math.floor(Number(i.value) || 0)));
  const hid = h("p", { class: "big mono" }), got = h("p", { class: "big mono", id: "got" }), note = h("p", { "aria-live": "polite" });
  const draw = (): void => {
    const codes = [...text.value.normalize("NFKC")].filter((c) => c.charCodeAt(0) < 128).map((c) => c.charCodeAt(0)), ka = num(a), kb = num(b);
    table.replaceChildren(h("thead", {}, h("tr", {}, ...["文字", "文字コード", "鍵", "暗号文", "ソラの鍵で戻す"].map((t) => h("th", {}, t)))),
      h("tbody", {}, ...codes.map((c) => h("tr", {}, h("td", {}, String.fromCharCode(c)), h("td", {}, bits(c)), h("td", {}, bits(ka)), h("td", {}, h("b", {}, bits(c ^ ka))), h("td", {}, bits(c ^ ka ^ kb))))));
    hid.textContent = codes.map((c) => (c ^ ka).toString(16).toUpperCase().padStart(2, "0")).join(" ") || "—";
    got.textContent = codes.map((c) => { const x = c ^ ka ^ kb; return x > 32 && x < 127 ? String.fromCharCode(x) : x === 32 ? "␣" : "□"; }).join("") || "—";
    note.textContent = ka === kb ? "同じ鍵なので、元に戻りました。" : "鍵が違うので、元に戻りません。";
  };
  stage.append(road([["me", "花子", girl("happy"), ["ソラに送る文", text, "花子の鍵（0〜255）", a]], ["net", "通り道", nozokin("think"), ["ここはだれでも見られます。", hid]], ["you", "ソラ", sora("happy"), ["ソラの鍵（0〜255）", b, "戻した文", got, note]]]));
  const people = h("input", { type: "range", id: "people", min: 2, max: 40, value: 10, oninput: () => count() }), pv = h("b"), sum = h("p", { class: "calc" }), net = h("div", { class: "net-art" });
  const count = (): void => { const n = Number(people.value); pv.textContent = `${n}人`;
    const at = (i: number): string => `${(Math.sin(i / n * 2 * Math.PI) * 88).toFixed(1)} ${(-Math.cos(i / n * 2 * Math.PI) * 88).toFixed(1)}`;
    let lines = ""; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) lines += `M${at(i)}L${at(j)}`;
    net.replaceChildren(art(`<svg viewBox="-104 -104 208 208"><path d="${lines}" stroke="#e0a52e" stroke-width="${n > 15 ? .8 : 2}"/>${Array.from({ length: n }, (_, i) => `<circle r="${n > 20 ? 5 : 9}" transform="translate(${at(i)})" fill="${["#ef6a5b", "#62a8ff", "#59b67f", "#b98ae0"][i % 4]}" stroke="#3a2b3c" stroke-width="2.500"/>`).join("")}</svg>`), h("p", { class: "sub" }, "線1本が、共通鍵1個")); sum.replaceChildren(`共通鍵だと ${n}×${n - 1}÷2 ＝ `, h("b", {}, `${n * (n - 1) / 2}個`), `　公開鍵だと 1人に2個で `, h("b", {}, `${n * 2}個`)); };
  draw(); count();
  return h("div", {}, guide(SCENE, jo, "ジョーさん", "同じ鍵でかくして、同じ鍵で戻す（共通鍵暗号）", "よう！ 番人のジョーだ。文字を0と1にして、鍵と違うけたを1にする（XOR）。同じ鍵でもう一度やると、元に戻るぜ。", "happy").el, stage,
    h("details", { class: "panel" }, h("summary", {}, "0と1の変わり方を見る"), h("div", { class: "scroll" }, table)),
    h("div", { class: "panel" }, h("h2", {}, "鍵は、どうやって渡す？"),
      h("p", {}, "ソラに読んでもらうには、花子の鍵を先に伝えなければなりません。でも、同じ通り道で鍵を送ると、のぞいた人も文を読めてしまいます。これを鍵配送問題といいます。"),
      h("p", {}, "人数が増えると、鍵の数も問題になります。全員がほかの全員と、別々の鍵でやりとりするとします。"),
      h("div", { class: "cols" }, h("div", {}, h("label", { class: "slide", for: "people" }, "やりとりする人数", pv), people, sum), net)));
}
