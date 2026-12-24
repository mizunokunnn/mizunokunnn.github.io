/** 図を動かす係。舞台の絵、動かすボタン、変数の表 */
import { h } from "../../shared/lab/lab.ts";
import { flat, type Node, type Resolve, run, type State, type Step, Stop, walk } from "./engine.ts";
import { read, write } from "./store.ts";

const SPEED: [string, number][] = [["ゆっくり", 1200], ["ふつう", 600], ["はやい", 90]];
let speed = read("speed", 1);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 舞台の絵を入れかえる。同じ data-k のものは、前の場所からすべらせる */
export function redraw(box: HTMLElement, svg: string, time: number): void {
  const old = new Map([...box.querySelectorAll<SVGElement>("[data-k]")].map((e) => [e.dataset.k, e.style.transform]));
  box.innerHTML = svg;
  if (!still && time) for (const e of box.querySelectorAll<SVGElement>("[data-k]")) { const from = old.get(e.dataset.k); if (from && from !== e.style.transform) e.animate([{ transform: from }, { transform: e.style.transform }], { duration: Math.min(320, time * .7), easing: "ease-in-out" }); }
}

export interface PlayerOptions {
  program: () => Node[]; find: Resolve; start: () => State; draw: (s: State) => string; label: () => string;
  mark: (active?: Node, answer?: boolean, wrong?: Node) => void; lock: (on: boolean) => void;
  /** 最後まで動いたとき。error は、途中で止まった理由 */
  done: (s: State, error: string | null) => void; begin?: () => void;
}
export class Player {
  readonly stage = h("div", { class: "stage", role: "img" });
  private go = h("button", { class: "btn main play", onclick: () => this.toggle() }, "動かす");
  private one = h("button", { class: "btn", onclick: () => { this.pause(); if (!this.it) this.open(); this.next(); } }, "1つ進める");
  private quit = h("button", { class: "btn", onclick: () => this.stop() }, "最初にもどす");
  private pace = h("select", { class: "field", "aria-label": "動かす速さ", onchange: () => { speed = this.pace.selectedIndex; write("speed", speed); } }, ...SPEED.map(([t], i) => h("option", { selected: i === speed }, t)));
  readonly controls = h("div", { class: "row controls" }, this.go, this.one, this.quit, this.pace);
  readonly table = h("div", { class: "trace", tabindex: 0, role: "region", "aria-label": "変数の表" });
  private it: Iterator<Step, void> | null = null;
  private s!: State;
  private timer = 0;
  private names: string[] = [];
  private body = h("tbody");
  private count = 0;
  private before: Record<string, number> = {};

  constructor(private readonly opt: PlayerOptions) { this.stop(); }

  /** 最初のようすにもどす */
  stop(): void { this.pause(); this.it = null; this.s = this.opt.start(); this.paint(0); this.blank(); this.opt.lock(false); this.opt.mark(); this.buttons(); }
  get running(): boolean { return !!this.it; }
  private paint(time: number): void { redraw(this.stage, `<svg viewBox="0 0 400 240">${this.opt.draw(this.s)}</svg>`, time); this.stage.setAttribute("aria-label", this.opt.label()); }
  private buttons(): void { this.go.textContent = this.timer ? "一時停止" : this.it ? "続きを動かす" : "動かす"; this.quit.disabled = !this.it && !this.count; }
  private pause(): void { clearTimeout(this.timer); this.timer = 0; this.buttons(); }
  private toggle(): void {
    if (this.timer) { this.pause(); return; }
    if (!this.it) this.open();
    this.loop();
  }
  private loop(): void {
    // 先にタイマーの印を立て、next が終わりを見つけたら消す
    this.timer = 1;
    this.next();
    if (!this.it) { this.timer = 0; this.buttons(); return; }
    this.timer = window.setTimeout(() => this.loop(), SPEED[speed][1]);
    this.buttons();
  }
  private open(): void {
    this.s = this.opt.start(); this.before = { ...this.s.v }; this.paint(0); this.blank();
    this.it = run(this.opt.program(), this.opt.find, this.s);
    this.opt.begin?.(); this.opt.lock(true);
  }
  private next(): void {
    if (!this.it) return;
    const time = this.timer ? SPEED[speed][1] : 600;
    try {
      const r = this.it.next();
      this.paint(time);
      if (r.done) { this.end(null); return; }
      this.opt.mark(r.value.node, r.value.result);
      this.row(r.value);
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      this.paint(time);
      this.end(e.message, e.node);
    }
    this.buttons();
  }
  private end(error: string | null, wrong?: Node): void {
    clearTimeout(this.timer); this.timer = 0; this.it = null;
    this.opt.lock(false);
    this.opt.mark(undefined, undefined, wrong);
    this.opt.done(this.s, error);
    this.buttons();
  }
  private blank(): void {
    const set = new Set(Object.keys(this.s.v));
    for (const n of walk(this.opt.program())) { const v = this.opt.find(n).sets; if (v) set.add(v); }
    this.names = [...set]; this.count = 0;
    this.body = h("tbody", {}, this.names.some((v) => v in this.s.v) && h("tr", {}, h("td", {}, "0"), h("td", {}, "最初の値"), ...this.names.map((v) => h("td", {}, v in this.s.v ? String(this.s.v[v]) : "")), h("td")));
    this.table.replaceChildren(h("table", {}, h("thead", {}, h("tr", {}, ...["順", "動かした箱", ...this.names, "表示"].map((t) => h("th", {}, t)))), this.body));
  }
  private row(t: Step): void {
    const answer = t.result === undefined ? "" : t.result ? "　はい" : "　いいえ";
    this.body.append(h("tr", {}, h("td", {}, String(++this.count)), h("td", {}, flat(t.part.label), answer && h("b", {}, answer)),
      ...this.names.map((v) => h("td", { class: v in t.vars && this.before[v] !== t.vars[v] ? "changed" : "" }, v in t.vars ? String(t.vars[v]) : "")), h("td", {}, t.out)));
    this.before = t.vars;
    this.table.scrollTop = this.table.scrollHeight;
  }
}
