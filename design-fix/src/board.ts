/** 作品を動かして直す台。ドラッグ、矢印キー、右の道具で直す */
import { art, h } from "../../shared/lab/lab.ts";
import { check, linesOf, sizeOf, type Result } from "./check.ts";
import { PALETTE, type Item, type Task, type Tool } from "./data.ts";
import { boardSvg } from "./draw.ts";
import { fresh, keep, sheet } from "./state.ts";

const SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72];
const VIEWS = [["", "ふつう"], ["blur", "ぼかす"], ["gray", "白黒"], ["cvd", "赤と緑が見分けにくい目"]] as const;
/** 色の見え方のちがいの目安（Machadoら 2009 の2型の行列） */
const FILTER = '<svg width="0" height="0" style="position:absolute"><filter id="cvd"><feColorMatrix values="0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0 0 0 0 1 0"/></filter></svg>';
const same = (a: Item[], b: Item[]): boolean => JSON.stringify(a) === JSON.stringify(b);

export interface Editor { el: HTMLElement; paper: HTMLElement; results: () => Result[]; redraw: () => void }
export function editor(task: Task, onChange: (r: Result[]) => void): Editor {
  const st = sheet(task), can = (t: Tool): boolean => task.tools.includes(t);
  let chosen = new Set<string>(), multi = false, before = false, view = "", past: { items: Item[]; bg: string }[] = [], copied: Item | null = null, painting = false;
  let drag: { x: number; y: number; from: Map<string, { x: number; y: number }>; moved: boolean; tap: string; was: { items: Item[]; bg: string } } | null = null;
  let rope: { x: number; y: number; w: number; h: number; x0: number; y0: number } | null = null, guides: string[] = [];
  const paper = h("div", { class: "paper edit", style: `--w:${task.w};--h:${task.h}` }), list = h("ul", { class: "checks" }), tools = h("div", { class: "toolbox" }), filter = art(FILTER);
  const picked = (): Item[] => st.items.filter((i) => chosen.has(i.id) && !i.hide);
  const snap = (): { items: Item[]; bg: string } => ({ items: st.items.map((i) => ({ ...i })), bg: st.bg });
  const nameOf = (i: Item): string => (i.deco ? "飾りの絵" : i.t.replace("\n", " ") || "（文字なし）");

  const draw = (): void => {
    const focus = (document.activeElement as HTMLElement | null)?.closest?.(".edit") === paper ? (document.activeElement as HTMLElement).dataset.id : "";
    const marks = st.items.filter((i) => chosen.has(i.id) && !i.hide).map((i) => { const b = sizeOf(i); return `<rect x="${b.x - 4}" y="${b.y - 4}" width="${b.w + 8}" height="${b.h + 8}" class="mark"/>`; }).join("");
    const lines = task.checks.includes("line") && !before && !view && drag === null ? linesOf(st.items).map((l) => `<path d="M${l.x} 0 V${task.h}" class="hair"/>`).join("") : "";
    const box = rope ? `<rect x="${rope.x}" y="${rope.y}" width="${rope.w}" height="${rope.h}" class="rope"/>` : "";
    const src = before ? { items: fresh(task), bg: task.bg } : st;
    paper.innerHTML = boardSvg(task, src.items, src.bg, before ? "" : lines + marks + guides.join("") + box, (i) => (before ? "" : ` tabindex="0" role="button" aria-pressed="${chosen.has(i.id)}" aria-label="${nameOf(i).replace(/[&<>"]/g, " ")}"`));
    paper.dataset.view = view;
    if (focus) paper.querySelector<SVGElement>(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
  };
  const drawChecks = (): Result[] => {
    const r = check(task, st.items, st.bg);
    list.replaceChildren(...r.map((c) => h("li", { class: c.ok ? "ok" : "ng" }, h("b", {}, h("span", { class: "tick", "aria-label": c.ok ? "できた" : "まだ" }, c.ok ? "✓" : ""), c.name), h("span", {}, c.text),
      !c.ok && c.bad.length > 0 && h("button", { onclick: () => { chosen = new Set(c.bad); draw(); drawTools(); }, "aria-label": `${c.name}で直す所を選ぶ` }, "どこ？"))));
    return r;
  };
  const change = (was: { items: Item[]; bg: string } | null): void => {
    if (was) { if (same(was.items, st.items) && was.bg === st.bg) return; past.push(was); past = past.slice(-60); }
    keep(); draw(); drawTools(); onChange(drawChecks());
  };
  const edit = (fn: (i: Item) => void): void => { const was = snap(); picked().forEach(fn); change(was); };

  const swatches = (name: string, now: (string | undefined)[], set: (c: string | undefined) => void, none = false): HTMLElement => h("div", { class: "tool" }, h("b", {}, name), h("div", { class: "swatches", role: "group", "aria-label": name },
    none && h("button", { class: "none", "aria-label": `${name} なし`, title: "なし", "aria-pressed": String(now.length > 0 && now.every((c) => !c)), onclick: () => set(undefined) }),
    ...PALETTE.map(([n, c]) => h("button", { style: `background:${c}`, "aria-label": `${name} ${n}`, title: n, "aria-pressed": String(now.length > 0 && now.every((x) => x === c)), onclick: () => set(c) }))));
  const small = (t: string, onclick: () => void, on?: boolean, off = false): HTMLElement => h("button", { class: "mini", onclick, "aria-pressed": on === undefined ? undefined : String(on), disabled: off }, t);
  function align(k: 0 | .5 | 1): void {
    const l = picked().map((i) => sizeOf(i)), at = k === 0 ? Math.min(...l.map((b) => b.x)) : k === 1 ? Math.max(...l.map((b) => b.x + b.w)) : l.reduce((s, b) => s + b.x + b.w / 2, 0) / l.length;
    edit((i) => { i.x = Math.round(at - sizeOf(i).w * k); });
  }
  function spread(): void {
    const l = picked().sort((a, b) => a.y - b.y), last = l[l.length - 1], room = last.y - l[0].y - l.slice(0, -1).reduce((s, i) => s + sizeOf(i).h, 0), step = Math.max(4, room / (l.length - 1)), was = snap();
    let y = l[0].y;
    for (const i of l) { i.y = Math.round(y); y += sizeOf(i).h + step; }
    change(was);
  }
  function drawTools(): void {
    const p = picked(), words = p.filter((i) => !i.deco), one = p.length === 1 ? p[0] : null;
    const active = document.activeElement as HTMLElement | null, key = active && tools.contains(active) ? active.getAttribute("aria-label") ?? active.textContent : null;
    const step = (d: number): void => edit((i) => { if (i.deco) { i.s = Math.min(320, Math.max(40, i.s + d * 20)); return; } const at = SIZES.findIndex((s) => s >= i.s); i.s = SIZES[Math.min(SIZES.length - 1, Math.max(0, at + d))]; });
    tools.replaceChildren(...[
      h("p", { class: "now", "aria-live": "polite" }, painting ? "同じ見た目にしたいものを、次々に押そう。" : p.length ? h("b", {}, one ? nameOf(one) : `${p.length}つ選んでいる`) : "直したいものを押して選ぼう。"),
      h("div", { class: "tool row2" }, small("いくつも選ぶ", () => { multi = !multi; painting = false; drawTools(); }, multi), small("選ぶのをやめる", () => { chosen.clear(); painting = false; draw(); drawTools(); }, undefined, !p.length)),
      can("copy") && h("div", { class: "tool row2" }, small(painting ? "うつすのを終わる" : "見た目をうつす", () => { painting = !painting; copied = painting ? { ...one! } : null; multi = false; drawTools(); }, painting, !painting && (!one || !!one.deco))),
      can("size") && h("div", { class: "tool" }, h("b", {}, "大きさ"), h("div", { class: "row2" }, h("button", { class: "mini", "aria-label": "小さくする", disabled: !p.length, onclick: () => step(-1) }, "−"), h("span", { class: "num" }, one ? String(one.s) : p.length ? "いろいろ" : "　"), h("button", { class: "mini", "aria-label": "大きくする", disabled: !p.length, onclick: () => step(1) }, "＋"),
        can("bold") && small("太字", () => { const on = !words.every((i) => i.b); edit((i) => { if (!i.deco) i.b = on; }); }, words.length > 0 && words.every((i) => i.b), !words.length))),
      can("color") && swatches("文字の色", words.map((i) => i.c), (c) => edit((i) => { if (!i.deco) i.c = c!; })),
      can("label") && swatches("ラベルの色", words.map((i) => i.f), (c) => edit((i) => { if (!i.deco) i.f = c; }), true),
      can("bg") && swatches("背景の色", [st.bg], (c) => { const was = snap(); st.bg = c!; change(was); }),
      can("align") && h("div", { class: "tool" }, h("b", {}, "選んだものをそろえる"), h("div", { class: "row2" }, small("左", () => align(0), undefined, p.length < 2), small("中央", () => align(.5), undefined, p.length < 2), small("右", () => align(1), undefined, p.length < 2), small("上下の間を同じに", spread, undefined, p.length < 3))),
      can("words") && one?.words && h("div", { class: "tool" }, h("b", {}, "ボタンの言葉"), h("div", { class: "row2" }, ...one.words.map((w) => small(w, () => edit((i) => { i.t = w; }), one.t === w)))),
      can("text") && one && !one.deco && h("label", { class: "tool" }, h("b", {}, "言葉"), h("textarea", { class: "field", rows: 2, maxlength: 60, "aria-label": "言葉", onchange: (e: Event) => { const v = (e.target as HTMLTextAreaElement).value.trim(); if (v) edit((i) => { i.t = v; }); } }, one.t)),
      can("hide") && h("div", { class: "tool row2" }, small("しまう", () => { const was = snap(); picked().forEach((i) => { i.hide = true; }); chosen.clear(); change(was); }, undefined, !p.length),
        ...st.items.filter((i) => i.hide).map((i) => small(`「${nameOf(i)}」を出す`, () => { const was = snap(); i.hide = false; chosen = new Set([i.id]); change(was); }))),
    ].filter((e) => e instanceof HTMLElement));
    if (key) [...tools.querySelectorAll<HTMLElement>("button,textarea")].find((b) => (b.getAttribute("aria-label") ?? b.textContent) === key)?.focus({ preventScroll: true });
    undo.toggleAttribute("disabled", !past.length);
  }

  const at = (e: PointerEvent): { x: number; y: number } => { const r = paper.firstElementChild!.getBoundingClientRect(); return { x: (e.clientX - r.left) * task.w / r.width, y: (e.clientY - r.top) * task.h / r.height }; };
  const press = (id: string, add: boolean): void => {
    if (painting && copied) { const was = snap(), i = st.items.find((x) => x.id === id)!; if (!i.deco) { i.s = copied.s; i.c = copied.c; i.b = copied.b; i.f = copied.f; } chosen = new Set([id]); change(was); return; }
    if (add) { if (chosen.has(id)) chosen.delete(id); else chosen.add(id); } else chosen = new Set([id]);
    draw(); drawTools();
  };
  paper.addEventListener("pointerdown", (e) => {
    if (before || e.button) return;
    const id = (e.target as Element).closest<SVGElement>("[data-id]")?.dataset.id, p = at(e);
    if (!id) { if (e.pointerType !== "mouse") { chosen.clear(); draw(); drawTools(); return; } rope = { ...p, w: 0, h: 0, x0: p.x, y0: p.y }; paper.setPointerCapture(e.pointerId); return; }
    const add = multi || e.shiftKey;
    if (!chosen.has(id) || painting) press(id, add);
    drag = { ...p, from: new Map(picked().map((i) => [i.id, { x: i.x, y: i.y }])), moved: false, tap: chosen.has(id) && add ? id : "", was: snap() };
    paper.setPointerCapture(e.pointerId);
    paper.querySelector<SVGElement>(`[data-id="${id}"]`)?.focus({ preventScroll: true });
    e.preventDefault();
  });
  paper.addEventListener("pointermove", (e) => {
    const p = at(e);
    if (rope) {
      rope = { ...rope, x: Math.min(p.x, rope.x0), y: Math.min(p.y, rope.y0), w: Math.abs(p.x - rope.x0), h: Math.abs(p.y - rope.y0) };
      const r = rope;
      chosen = new Set(st.items.filter((i) => { const b = sizeOf(i); return !i.hide && b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y; }).map((i) => i.id));
      draw(); return;
    }
    if (!drag || painting) return;
    let dx = p.x - drag.x, dy = p.y - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    const mine = picked(), rest = st.items.filter((i) => !i.hide && !i.deco && !chosen.has(i.id));
    mine.forEach((i) => { const f = drag!.from.get(i.id)!; i.x = f.x + dx; i.y = f.y + dy; });
    // ほかの文字の左、中央、右、上に近づいたら、ぴたっと合わせる
    guides = [];
    if (mine.length && !mine[0].deco) {
      const a = mine.map(sizeOf), L = Math.min(...a.map((b) => b.x)), R = Math.max(...a.map((b) => b.x + b.w)), T = Math.min(...a.map((b) => b.y));
      const near = (v: number, w: number): boolean => Math.abs(v - w) <= 6;
      let sx: [number, number] | null = null, sy: [number, number] | null = null;
      for (const b of rest.map(sizeOf)) {
        for (const [m, o] of [[L, b.x], [(L + R) / 2, b.x + b.w / 2], [R, b.x + b.w]]) if (near(m, o) && (!sx || Math.abs(o - m) < Math.abs(sx[0]))) sx = [o - m, o];
        if (near(T, b.y) && (!sy || Math.abs(b.y - T) < Math.abs(sy[0]))) sy = [b.y - T, b.y];
      }
      if (sx) { dx += sx[0]; guides.push(`<path d="M${sx[1]} 0 V${task.h}" class="guide"/>`); }
      if (sy) { dy += sy[0]; guides.push(`<path d="M0 ${sy[1]} H${task.w}" class="guide"/>`); }
    }
    mine.forEach((i) => { const f = drag!.from.get(i.id)!, b = sizeOf(i); i.x = Math.round(Math.min(task.w - 16, Math.max(16 - b.w, f.x + dx))); i.y = Math.round(Math.min(task.h - 16, Math.max(16 - b.h, f.y + dy))); });
    draw();
  });
  const end = (): void => {
    guides = [];
    if (rope) { if (rope.w < 4 && rope.h < 4) chosen.clear(); rope = null; draw(); drawTools(); return; }
    const d = drag; drag = null;
    if (!d) return;
    if (d.moved) change(d.was); else draw();
  };
  paper.addEventListener("pointerup", end);
  paper.addEventListener("pointercancel", end);
  paper.addEventListener("keydown", (e) => {
    const id = (e.target as SVGElement).dataset?.id;
    if (!id || before) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(id, multi || e.shiftKey); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    if (!chosen.has(id)) chosen = new Set([id]);
    const step = e.shiftKey ? 20 : 4;
    edit((i) => { i.x += d[0] * step; i.y += d[1] * step; });
  });
  const undo = h("button", { class: "mini", onclick: () => { const p = past.pop(); if (!p) return; st.items = p.items; st.bg = p.bg; change(null); } }, "1つ戻す");
  const redo = h("button", { class: "mini", onclick: () => { const was = snap(); st.items = fresh(task); st.bg = task.bg; chosen.clear(); change(was); } }, "はじめの形にする");
  const compare = h("button", { class: "mini", "aria-pressed": "false", onclick: () => { before = !before; compare.setAttribute("aria-pressed", String(before)); draw(); } }, "直す前を見る");
  const looks = h("div", { class: "looks", role: "group", "aria-label": "見え方" }, h("b", {}, "見え方"), ...VIEWS.map(([v, n]) => h("button", { class: "mini", "aria-pressed": String(v === view), onclick: (e: Event) => { view = v; looks.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); draw(); } }, n)));
  const el = h("div", { class: "fix" }, h("div", { class: "easel" }, filter, h("div", { class: "row2 top" }, undo, redo, compare), paper, looks), h("div", { class: "side" }, h("h3", { class: "first" }, "点検"), list, h("h3", {}, "道具"), tools));
  draw(); drawTools(); drawChecks();
  return { el, paper, results: () => check(task, st.items, st.bg), redraw: () => { draw(); drawTools(); drawChecks(); } };
}
