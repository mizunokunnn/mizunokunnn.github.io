/** 部品の棚と、図を組み立てる場所。課題と「自由に作る」の両方で使う */
import { art, h, save } from "../../shared/lab/lab.ts";
import { icon } from "../../shared/lab/stage.ts";
import { drawChart, FILL, picture, type Point } from "./chart.ts";
import { flat, KIND, kids, type Kind, type Node, type Part, type Resolve, walk } from "./engine.ts";
import { read, write } from "./store.ts";

const FORM: Record<Kind, string> = { act: "M5 13H43V35H5Z", io: "M12 13H45L36 35H3Z", if: "M24 8L46 24L24 40L2 24Z", loop: "M12 11H36L43 18V37H5V18Z" };
export const symbol = (k: Kind): HTMLElement => icon(`<path d="${FORM[k]}" fill="${FILL[k]}"/>`, "icon sym");
/** 反復の書き方は、どの図でも同じにする */
let diamond = read("diamond", false);
const redraws = new Set<() => void>();
export const loopStyle = (): boolean => diamond;
export function loopSwitch(): HTMLElement {
  const one = (v: boolean, t: string): HTMLButtonElement => h("button", { onclick: () => { diamond = v; write("diamond", v); redraws.forEach((f) => f()); } }, t);
  const a = one(false, "ループ端"), b = one(true, "ひし形"), show = (): void => { a.setAttribute("aria-pressed", String(!diamond)); b.setAttribute("aria-pressed", String(diamond)); };
  redraws.add(show); show();
  return h("div", { class: "seg", role: "group", "aria-label": "反復の書き方" }, h("span", {}, "反復の書き方"), a, b);
}
export const onLoopStyle = (f: () => void): void => { redraws.add(f); };
/** 図を枠に入れる。中心の線が、いつも枠のまん中に来る */
export function frame(box: HTMLElement, svg: SVGElement): void {
  // 横に長い図は、読める大きさの範囲で縮めて、枠に入れる
  const room = box.clientWidth, w = Number(svg.getAttribute("width")), extra = parseFloat(svg.style.marginRight) || 0, k = room ? Math.max(.75, Math.min(1, room / (w + extra))) : 1;
  svg.setAttribute("width", String(w * k)); svg.setAttribute("height", String(Number(svg.getAttribute("height")) * k));
  svg.style.marginRight = `${extra * k}px`;
  svg.style.marginLeft = `${Math.max(0, Math.min(room / 2 - Number(svg.dataset.center) * k, room - (w + extra) * k))}px`;
  box.replaceChildren(svg);
}
/** 動いている箱が見えるように、枠の中だけを動かす */
export function follow(box: HTMLElement, e: Element | null): void {
  if (!e) return;
  const a = box.getBoundingClientRect(), b = e.getBoundingClientRect(), top = b.height > a.height * .6 ? b.top - 60 : b.top + b.height / 2 - a.height / 2;
  if (b.top < a.top + 30 || b.top + Math.min(b.height, 90) > a.bottom - 40) box.scrollTop += top - a.top;
  if (b.left < a.left) box.scrollLeft -= a.left - b.left + 20; else if (b.right > a.right) box.scrollLeft += b.right - a.right + 20;
}

export interface EditorOptions {
  parts: Part[]; find: Resolve; name: () => string; changed: () => void;
  /** 部品を置くときの、最初の中身 */
  args?: (part: string) => string[] | undefined;
  /** 選んだ箱の中身を変える欄 */
  form?: (n: Node, changed: () => void) => HTMLElement | null;
  note: (text: string) => void;
}
export class Editor {
  readonly shelf = h("div", { class: "shelf", role: "group", "aria-label": "部品" });
  readonly chart = h("div", { class: "paper", tabindex: -1 });
  readonly tools = h("div", { class: "tools-row" });
  program: Node[] = [];
  private held: string | null = null;
  private picked: Node | null = null;
  private cursor: { list: Node[]; at: number } | null = null;
  private past: string[] = [];
  private points: Point[] = [];
  private busy = false;
  private mark: { active?: Node; answer?: boolean; wrong?: Node } = {};
  private undo = h("button", { class: "btn", onclick: () => this.back() }, "1つ戻す");
  private wipe = h("button", { class: "btn", onclick: () => { this.keep(); this.program.length = 0; this.reset(); this.opt.changed(); } }, "全部はずす");
  private bar = h("div", { class: "pickbar", hidden: true });

  constructor(private readonly opt: EditorOptions) {
    this.tools.append(this.undo, this.wipe, opt.parts.some((p) => p.kind === "loop") && loopSwitch() || "", h("button", { class: "btn", onclick: async () => { const b = await picture(this.program, opt.find, diamond); if (b) save(`フローチャート_${opt.name()}.png`, b); else opt.note("画像を作れませんでした。画面の写真を使ってください。"); } }, "図を画像で保存"));
    this.chart.addEventListener("click", () => { if (!this.busy && (this.picked || this.cursor || this.held)) this.reset(); });
    this.chart.addEventListener("keydown", (e) => { if ((e.key === "Delete" || e.key === "Backspace") && this.picked && !this.busy) { e.preventDefault(); this.remove(this.picked); } });
    new ResizeObserver(() => this.draw()).observe(this.chart);
    onLoopStyle(() => this.draw());
    void document.fonts.ready.then(() => this.draw());
  }
  get view(): HTMLElement { return h("div", { class: "board" }, this.tools, this.chart, this.bar); }
  load(p: Node[]): void { this.program = p; this.past = []; this.mark = {}; this.reset(); }
  /** 見本などに入れかえる。「1つ戻す」で元の図にもどれる */
  replace(p: Node[]): void { this.keep(); this.program.splice(0, Infinity, ...p); this.reset(); this.opt.changed(); }
  /** 動かしている間は、図を変えられない */
  lock(on: boolean): void { if (on === this.busy) return; this.busy = on; this.held = null; this.picked = null; this.cursor = null; this.draw(); }
  show(active?: Node, answer?: boolean, wrong?: Node): void { this.mark = { active, answer, wrong }; this.draw(); follow(this.chart, this.chart.querySelector(".node.on, .node.wrong")); }

  private keep(): void { this.past.push(JSON.stringify(this.program)); if (this.past.length > 60) this.past.shift(); }
  private back(): void { const p = this.past.pop(); if (!p) return; this.program.splice(0, Infinity, ...JSON.parse(p) as Node[]); this.reset(); this.opt.changed(); }
  private reset(): void { this.held = null; this.picked = null; this.cursor = null; this.draw(); }
  private left(p: Part): number { return (p.max ?? 1) - [...walk(this.program)].filter((n) => n.part === p.id).length; }
  private make(id: string): Node {
    const p = this.opt.parts.find((x) => x.id === id)!, args = this.opt.args?.(id);
    return { part: id, ...(args && { args }), ...(p.kind === "if" ? { yes: [], no: [] } : p.kind === "loop" ? { body: [] } : {}) };
  }
  private inside(n: Node, list: Node[]): boolean { return kids(n).some((k) => k === list || k.some((c) => this.inside(c, list))); }
  private find(n: Node, list = this.program): Node[] | null { if (list.includes(n)) return list; for (const x of list) for (const k of kids(x)) { const r = this.find(n, k); if (r) return r; } return null; }

  private put(id: string, list: Node[], at: number): void {
    this.keep();
    const n = this.make(id);
    list.splice(at, 0, n);
    this.held = null; this.cursor = null;
    // 中身を書く部品は、置いたらすぐ書けるように選んだままにする
    this.picked = this.opt.form && this.opt.form(n, () => {}) ? n : null;
    this.done(n);
  }
  private shift(n: Node, list: Node[], at: number): void {
    const from = this.find(n);
    if (!from || this.inside(n, list)) return;
    this.keep();
    const i = from.indexOf(n);
    from.splice(i, 1);
    list.splice(from === list && i < at ? at - 1 : at, 0, n);
    this.picked = null;
    this.done(n);
  }
  private remove(n: Node): void { const from = this.find(n); if (!from) return; this.keep(); from.splice(from.indexOf(n), 1); this.reset(); this.opt.changed(); this.chart.focus({ preventScroll: true }); }
  private done(n: Node): void {
    this.mark = {};
    this.draw(); this.opt.changed();
    for (const [e, x] of this.shown) if (x === n) { (e as SVGElement).classList.add("new"); (e as SVGElement).focus({ preventScroll: true }); follow(this.chart, e); }
  }
  private shown = new Map<Element, Node>();

  private hold(id: string): void {
    if (this.busy) return;
    if (this.cursor) { this.put(id, this.cursor.list, this.cursor.at); return; }
    this.held = this.held === id ? null : id; this.picked = null;
    this.draw();
    if (this.held) this.opt.note("図の中の ＋ を押すと、そこに入ります。");
  }

  draw(): void {
    const key = this.chart.contains(document.activeElement) ? document.activeElement?.getAttribute("data-key") : null;
    const { svg, points, nodes } = drawChart(this.program, {
      find: this.opt.find, diamond, ...this.mark, selected: this.picked, cursor: this.cursor, points: true,
      live: (list) => !this.busy && !(this.picked && this.inside(this.picked, list)),
      onPoint: (list, at) => {
        if (this.held) this.put(this.held, list, at);
        else if (this.picked) this.shift(this.picked, list, at);
        else { this.cursor = this.cursor?.list === list && this.cursor.at === at ? null : { list, at }; this.draw(); if (this.cursor) this.opt.note("ここに入れる部品を選んでください。"); }
      },
      onNode: this.busy ? undefined : (n) => { this.held = null; this.cursor = null; this.picked = this.picked === n ? null : n; this.draw(); },
    });
    this.points = points; this.shown = nodes;
    svg.classList.toggle("ready", !!(this.held || this.picked || this.cursor));
    const { scrollTop, scrollLeft } = this.chart;
    frame(this.chart, svg);
    this.chart.scrollTop = scrollTop; this.chart.scrollLeft = scrollLeft;
    if (!this.busy) for (const [e, n] of nodes) this.drag(e as SVGElement, () => ({ node: n }), flat(this.opt.find(n).label));
    if (key) this.chart.querySelector<SVGElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    this.drawShelf(); this.drawBar();
    this.undo.disabled = this.busy || !this.past.length; this.wipe.disabled = this.busy || !this.program.length;
  }
  private drawShelf(): void {
    const focus = this.shelf.contains(document.activeElement) ? document.activeElement?.getAttribute("data-id") : null;
    this.shelf.replaceChildren(...this.opt.parts.map((p) => {
      const left = this.left(p), b = h("button", { class: "part", "data-id": p.id, "aria-pressed": String(this.held === p.id), disabled: this.busy || left <= 0, onclick: () => this.hold(p.id) },
        symbol(p.kind), h("span", { class: "label" }, flat(p.label)), h("span", { class: "hide" }, `（${KIND[p.kind]}）`), (p.max ?? 1) > 1 && left < 90 && h("span", { class: "left" }, `あと${left}`));
      if (!b.disabled) this.drag(b, () => ({ part: p.id }), flat(p.label));
      return b;
    }));
    if (focus) this.shelf.querySelector<HTMLElement>(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
  }
  private formOf: Node | null = null;
  private drawBar(): void {
    const n = this.picked;
    this.bar.hidden = !n;
    if (!n) { this.formOf = null; return; }
    if (this.formOf === n && this.bar.contains(document.activeElement)) return;
    this.formOf = n;
    const form = this.opt.form?.(n, () => { this.draw(); this.opt.changed(); });
    this.bar.replaceChildren(...(form ? [form] : [h("b", {}, flat(this.opt.find(n).label))]), h("span", { class: "sub" }, "＋を押すと、そこへ動きます。"),
      h("button", { class: "btn", onclick: () => this.remove(n) }, kids(n).some((k) => k.length) ? "中身ごとはずす" : "はずす"));
  }

  /** マウスでは、つかんで運ぶこともできる */
  private drag(e: HTMLElement | SVGElement, what: () => { part?: string; node?: Node }, label: string): void {
    e.addEventListener("pointerdown", (ev) => {
      const d = ev as PointerEvent;
      if (d.pointerType === "touch" || d.button) return;
      let ghost: HTMLElement | null = null, over: Point | null = null;
      const w = what();
      const near = (x: number, y: number): Point | null => {
        const a = this.chart.getBoundingClientRect();
        if (x < a.left || x > a.right || y < a.top || y > a.bottom) return null;
        const ds = this.points.filter((p) => !w.node || !this.inside(w.node, p.list)).map((p) => { const r = p.el.getBoundingClientRect(); return { p, d: Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) }; }).sort((m, k) => m.d - k.d);
        return ds[0]?.d < 90 ? ds[0].p : null;
      };
      const moveTo = (m: PointerEvent): void => {
        if (!ghost) {
          if (Math.hypot(m.clientX - d.clientX, m.clientY - d.clientY) < 7) return;
          ghost = h("div", { class: "ghost" }, label); document.body.append(ghost);
          this.chart.querySelector(".chart")?.classList.add("ready");
        }
        ghost.style.translate = `${m.clientX + 12}px ${m.clientY + 8}px`;
        const a = this.chart.getBoundingClientRect();
        if (m.clientX > a.left && m.clientX < a.right) { if (m.clientY > a.bottom - 36) this.chart.scrollTop += 12; else if (m.clientY < a.top + 36 && m.clientY > a.top - 20) this.chart.scrollTop -= 12; }
        over?.el.classList.remove("here"); over = near(m.clientX, m.clientY); over?.el.classList.add("here");
      };
      const end = (up: Event): void => {
        removeEventListener("pointermove", moveTo); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
        if (!ghost) return;
        ghost.remove();
        // 運んだあとの click で、部品を選んだことにならないようにする
        const stop = (c: Event): void => { c.stopPropagation(); c.preventDefault(); };
        addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => removeEventListener("click", stop, { capture: true }), 0);
        if (over && up.type === "pointerup") { if (w.node) this.shift(w.node, over.list, over.at); else if (w.part) this.put(w.part, over.list, over.at); } else this.draw();
      };
      addEventListener("pointermove", moveTo); addEventListener("pointerup", end); addEventListener("pointercancel", end);
    });
  }
}

/** 記号の意味 */
export const legend = (): HTMLElement => h("details", { class: "legend" }, h("summary", {}, "記号の意味"), h("ul", {},
  ...([["act", "処理", "計算や、動作をする"], ["io", "データ", "入力や、表示をする"], ["if", "判断", "条件で道を分ける"], ["loop", "ループ端", "上と下ではさんだ所をくり返す"]] as const).map(([k, a, b]) => h("li", {}, symbol(k), h("b", {}, a), h("span", {}, b))),
  h("li", {}, art(`<svg viewBox="0 0 48 48"><rect x="4" y="14" width="40" height="20" rx="10" fill="#fff" stroke="#3a2b3c" stroke-width="3"/></svg>`), h("b", {}, "端子"), h("span", {}, "始まりと終わり"))));
