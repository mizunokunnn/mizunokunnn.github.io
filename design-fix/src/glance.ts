/** 3秒テスト。作品を3秒だけ見せて、質問に答えてもらう */
import { h } from "../../shared/lab/lab.ts";
import type { Item, Task } from "./data.ts";
import { still } from "./draw.ts";

const wait = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
/** 置き場所 box の中で進める。答えた文字を返す */
export function glance(task: Task, src: { items: Item[]; bg: string }, lead: string): { el: HTMLElement; answer: Promise<string> } {
  const el = h("div", { class: "glance", style: `--w:${task.w};--h:${task.h}` });
  const answer = new Promise<string>((ok) => {
    const start = h("button", { class: "btn main", onclick: async () => {
      const bar = h("div", { class: "clock" }, h("i"));
      el.replaceChildren(still(task, src.items, src.bg, "3秒だけ見える作品"), bar);
      await wait(3000);
      el.replaceChildren(h("div", { class: "quiz" }, h("p", { class: "q" }, task.quiz.q), h("div", { class: "row" }, ...[...task.quiz.choices, "分からなかった"].map((c) => h("button", { class: "btn", onclick: () => ok(c) }, c)))));
      el.querySelector("button")?.focus({ preventScroll: true });
    } }, "3秒だけ見る");
    el.append(h("div", { class: "quiz" }, h("p", { class: "q" }, "3秒テスト"), h("p", {}, lead), start));
  });
  return { el, answer };
}
