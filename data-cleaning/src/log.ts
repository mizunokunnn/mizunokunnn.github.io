import type { Item } from "../../shared/record.ts";
import { disk, fit, strings } from "../../shared/save.ts";
import { h } from "../../shared/lab/lab.ts";
import { icon } from "../../shared/lab/stage.ts";
import { SHINE } from "./art.ts";
import { apply, ISSUES, table } from "./data.ts";

/** 1回目で正解したかどうかの記録。まちがえた問題は提出用の紙に載せる */
export class Score {
  right = 0; all = 0; items: Item[] = [];
  /** 問題ごとの、最初のまちがい。1回目で正解なら null */
  readonly seen = new Map<string, Item | null>();
  constructor(old: unknown) {
    for (const x of Array.isArray(old) ? old : []) {
      const [q, it] = (Array.isArray(x) ? x : []) as [unknown, Partial<Item> | null];
      if (typeof q !== "string" || this.seen.has(q)) continue;
      if (it === null) { this.all++; this.right++; this.seen.set(q, null); continue; }
      if (typeof it?.mine !== "string" || typeof it.right !== "string") continue;
      const miss: Item = { q, mine: it.mine, right: it.right, ...(it.again === true ? { again: true } : {}) };
      this.all++; this.items.push(miss); this.seen.set(q, miss);
    }
  }
  /** もう正解した問題か */
  solved(q: string): boolean { const it = this.seen.get(q); return it === null || it?.again === true; }
  add(q: string, mine: string, answer: string, good: boolean): void {
    const old = this.seen.get(q);
    if (old === undefined) {
      const it = good ? null : { q, mine, right: answer };
      this.all++; if (good) this.right++; else this.items.push(it!);
      this.seen.set(q, it);
    } else if (good && old) old.again = true;
    keep();
  }
  text(total: number): string { return this.all ? `1回目で正解 ${this.right} / ${total}問${this.all < total ? `（${this.all}問まで）` : ""}` : "まだ解いていません"; }
}
export const KEY = "think-lab-data-cleaning";
const old = fit({ kind: [] as unknown[], ask: [] as unknown[], clean: [] as unknown[], read: [] as unknown[], graphs: [] as unknown[], notes: [] as unknown[], done: [] as unknown[], stacked: false }, disk.json(KEY));
/** 途中の記録。notes はふり返りの文、stacked はヒストグラムを最後まで積んだか */
export const log = {
  kind: new Score(old.kind), ask: new Score(old.ask), clean: new Score(old.clean), read: new Score(old.read),
  graphs: strings(old.graphs).slice(-8), notes: [0, 1, 2].map((i) => strings([old.notes[i]])[0] ?? ""), stacked: old.stacked,
};
ISSUES.forEach((x, i) => { if (old.done.includes(i)) apply(x); });
export function keep(): void {
  const { kind, ask, clean, read, ...rest } = log;
  disk.put(KEY, { ...rest, kind: [...kind.seen], ask: [...ask.seen], clean: [...clean.seen], read: [...read.seen], done: ISSUES.flatMap((x, i) => (table.done.has(x) ? [i] : [])) });
}

/** 進みぐあい。星が、終わった問題 */
export const stars = (done: number, all: number): HTMLElement => h("div", { class: "stars", role: "img", "aria-label": `${all}問のうち${done}問まで終わり` }, ...Array.from({ length: all }, (_, i) => icon(i < done ? SHINE : '<circle cx="24" cy="24" r="7" fill="#fff"/>')));
export const note = (good: boolean, title: string, text: string): HTMLElement => h("div", { class: `say ${good ? "good" : "bad"}` }, h("p", {}, h("strong", {}, title)), h("p", {}, text));
