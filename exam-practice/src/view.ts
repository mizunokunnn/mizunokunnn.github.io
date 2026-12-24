/** 問題の文や図を画面の部品にする。{ア} は解答欄の箱になり、マークした答えがその中に出る */
import { art, h } from "../../shared/lab/lab.ts";
import { execute, type Step } from "./run.ts";
import { CIRCLED } from "./sets.ts";
import type { Block, Program } from "./types.ts";

export type Blanks = Map<string, HTMLElement[]>;

export function rich(text: string, blanks?: Blanks): Node[] {
  return text.split(/(\{[ア-ン]+\}|`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((t) => {
    if (t[0] === "{") return h("span", { class: "blanks" }, ...[...t.slice(1, -1)].map((k) => { const v = h("b"), e = h("span", { class: "blank" }, h("i", {}, k), v); if (blanks) blanks.set(k, [...(blanks.get(k) ?? []), v]); return e; }));
    if (t[0] === "`") return h("code", {}, t.slice(1, -1));
    if (t.startsWith("**")) return h("strong", {}, t.slice(2, -2));
    return document.createTextNode(t);
  });
}
/** プログラム。｜ と ⎿ は線で描く */
function listing(code: string[], blanks?: Blanks, numbered = true): { el: HTMLElement; rows: HTMLElement[] } {
  const rows = code.map((c, i) => {
    const m = /^((?:[｜⎿] )*)(.*)$/.exec(c)!;
    return h("div", { class: "line" }, numbered && h("span", { class: "no" }, `(${String(i + 1).padStart(2, "0")})`), ...[...m[1].replaceAll(" ", "")].map((b) => h("span", { class: b === "⎿" ? "bar end" : "bar" })), h("span", { class: "src" }, ...rich(m[2], blanks)));
  });
  return { el: h("div", { class: "code" }, ...rows), rows };
}
function runner(p: Program): HTMLElement {
  let steps: Step[] = [], at = 0;
  const code = listing(p.code), note = h("p", { class: "note", "aria-live": "polite" }), vars = h("dl", { class: "vars" }), out = h("output");
  const back = h("button", { class: "btn", onclick: () => move(at - 1) }, "1つ戻る"), next = h("button", { class: "btn main", onclick: () => move(at + 1) }, "1行進める");
  const bar = h("input", { type: "range", min: 0, "aria-label": "動かす位置", oninput: () => move(Number(bar.value)) });
  function move(n: number): void {
    const was = at;
    at = Math.max(0, Math.min(steps.length - 1, n));
    const s = steps[at], old = at > 0 && at === was + 1 ? steps[was].vars : s.vars;
    code.rows.forEach((r, i) => { r.classList.toggle("now", i === s.line); if (i === s.line) r.setAttribute("aria-current", "step"); else r.removeAttribute("aria-current"); });
    vars.replaceChildren(...Object.entries(s.vars).filter(([, v]) => v[0] !== "[").map(([k, v]) => h("div", { class: old[k] !== v ? "new" : "" }, h("dt", {}, k), h("dd", {}, v))));
    note.textContent = `${at + 1} / ${steps.length}　(${String(s.line + 1).padStart(2, "0")})行目を実行した。${s.note}`;
    out.textContent = s.out.join("\n") || "（まだ何も表示していない）";
    bar.value = String(at); back.disabled = !at; next.disabled = at === steps.length - 1;
  }
  const load = (v?: number): void => { steps = execute(p, v); bar.max = String(steps.length - 1); at = 0; move(0); };
  const pick = p.inputs && h("label", { class: "row" }, "入力する番号", h("select", { class: "field", onchange: (e: Event) => load(Number((e.target as HTMLSelectElement).value)) }, ...p.inputs.map((n) => h("option", { value: n }, String(n)))));
  load();
  return h("details", { class: "runner" }, h("summary", {}, `${p.name ?? "プログラム"}を1行ずつ動かす`), pick, code.el, note, h("div", { class: "row" }, back, next), bar, vars, h("div", { class: "screen" }, h("b", {}, "画面の表示"), out));
}
const option = (t: string, i: number, asArt?: true): HTMLElement => { const label = h("b", {}, CIRCLED[i]); return asArt ? h("li", {}, label, art(t, `選択肢${CIRCLED[i]}の箱ひげ図`)) : h("li", {}, label, h("span", {}, ...rich(t))); };

export function draw(b: Block, blanks?: Blanks): HTMLElement {
  if (typeof b === "string") return h("p", {}, ...rich(b, blanks));
  if ("say" in b) return h("dl", { class: "talk" }, ...b.say.flatMap(([w, t]) => [h("dt", { class: w === "先生" ? "teacher" : "" }, w), h("dd", {}, ...rich(t, blanks))]));
  if ("code" in b) return h("figure", {}, listing(b.code, blanks, b.code.length > 1).el, b.cap && h("figcaption", {}, b.cap));
  if ("opts" in b) return h("div", { class: "options" }, h("div", { class: "for" }, `${b.for} の選択肢`), h("ol", { class: b.art ? "pics" : b.opts.every((o) => o.replace(/`/g, "").length < 13) ? "short" : "" }, ...b.opts.map((o, i) => option(o, i, b.art))));
  if ("svg" in b) return h("figure", {}, art(b.svg, b.label), b.cap && h("figcaption", {}, b.cap));
  if ("table" in b) { const [head, ...rows] = b.table, row = (r: string[], top = false): HTMLElement => h("tr", {}, ...r.map((c, i) => (top || i === 0 ? h("th", { scope: top ? "col" : "row" }, c) : h("td", {}, c)))); return h("figure", { class: "table", tabindex: 0 }, h("table", {}, h("tbody", {}, row(head, rows.length > 0), ...rows.map((r) => row(r)))), b.cap && h("figcaption", {}, b.cap)); }
  if ("box" in b) return h("div", { class: "boxed" }, ...b.box.split("\n").map((t) => h("div", {}, ...rich(t, blanks))));
  return runner(b.run);
}
