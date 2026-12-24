import type { Item } from "../../shared/record.ts";
import { h } from "../../shared/lab/lab.ts";
import { icon } from "../../shared/lab/stage.ts";
import { SHINE } from "./art.ts";

/** 1回目で正解したかどうかの記録。まちがえた問題は提出用の紙に載せる */
export class Score {
  right = 0; all = 0; items: Item[] = [];
  private seen = new Map<string, Item | null>();
  add(q: string, mine: string, answer: string, good: boolean): void {
    const old = this.seen.get(q);
    if (old === undefined) {
      const it = good ? null : { q, mine, right: answer };
      this.all++; if (good) this.right++; else this.items.push(it!);
      this.seen.set(q, it);
    } else if (good && old) old.again = true;
  }
  text(total: number): string { return this.all ? `1回目で正解 ${this.right} / ${total}問${this.all < total ? `（${this.all}問まで）` : ""}` : "まだ解いていません"; }
}
export const log = { kind: new Score(), ask: new Score(), clean: new Score(), read: new Score(), graphs: [] as string[] };

/** 進みぐあい。星が、終わった問題 */
export const stars = (done: number, all: number): HTMLElement => h("div", { class: "stars", role: "img", "aria-label": `${all}問のうち${done}問まで終わり` }, ...Array.from({ length: all }, (_, i) => icon(i < done ? SHINE : '<circle cx="24" cy="24" r="7" fill="#fff"/>')));
export const note = (good: boolean, title: string, text: string): HTMLElement => h("div", { class: `say ${good ? "good" : "bad"}` }, h("p", {}, h("strong", {}, title)), h("p", {}, text));
