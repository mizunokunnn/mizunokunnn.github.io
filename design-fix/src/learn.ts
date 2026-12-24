/** 4つの原則を、1つずつ直して身につける */
import { h } from "../../shared/lab/lab.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { BAND, haru } from "./art.ts";
import { editor } from "./board.ts";
import { check } from "./check.ts";
import { LESSONS } from "./data.ts";
import { still } from "./draw.ts";
import { glance } from "./glance.ts";
import { example, keep, sheet, state } from "./state.ts";

export function learn(next: () => void): HTMLElement {
  let now = Math.max(0, LESSONS.findIndex((l) => !state.sheets[l.id]?.done));
  const g = guide(BAND, haru, "ハルさん", "4つの原則で直そう", "わたしは掲示板係のハル。見づらいお知らせが4枚あるんだ。1枚ずつ、原則を1つ使って直してみよう。", "happy");
  const steps = h("ol", { class: "steps4" }), stage = h("div", { class: "panel" });
  const drawSteps = (): void => steps.replaceChildren(...LESSONS.map((l, i) => h("li", {}, h("button", { class: state.sheets[l.id]?.done ? "done" : undefined, "aria-current": i === now ? "step" : undefined, onclick: () => { now = i; drawAll(true); } }, h("b", {}, l.principle), h("span", {}, l.short)))));
  function drawAll(talk = false): void {
    const l = LESSONS[now], st = sheet(l), after = h("div", { "aria-live": "polite" });
    drawSteps();
    if (talk) g.say(st.first === undefined ? "まずは3秒だけ見て、伝わるかどうか試してみよう。" : l.intro, "think");
    const finish = (celebrate: boolean): void => {
      const ex = example(l), pic = h("div", { class: "example", hidden: true }, still(l, ex.items, ex.bg, "直した例"), h("p", { class: "sub" }, "これは一例。直し方は1つではない。"));
      const show = h("button", { class: "btn", "aria-expanded": "false", onclick: () => { pic.hidden = !pic.hidden; show.setAttribute("aria-expanded", String(!pic.hidden)); } }, "直した例を見る");
      after.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, `${l.principle}：${l.short}`)), h("p", {}, l.why)),
        h("div", { class: "row" }, h("button", { class: "btn main", onclick: () => { const left = LESSONS.findIndex((x) => !state.sheets[x.id]?.done); if (left < 0) next(); else { now = left; drawAll(true); steps.scrollIntoView({ block: "start" }); } } }, LESSONS.every((x) => state.sheets[x.id]?.done) ? "注文画面を直しに行く" : "次のお知らせへ"), show), pic);
      if (celebrate) { g.say(l.done, "happy"); confetti(); }
    };
    const open = (): void => {
      const e = editor(l, (r) => {
        const ok = r.every((c) => c.ok);
        if (ok && !st.done) { st.done = true; keep(); drawSteps(); finish(true); }
      });
      const right = st.first === l.quiz.right;
      stage.replaceChildren(h("h2", {}, l.title), h("p", {}, st.first && h("span", { class: `seen ${right ? "good" : "bad"}` }, right ? "3秒で読めた。でも、もっと楽に読めるはず。" : `3秒では伝わらなかった。正しくは「${l.quiz.right}」。`), l.intro), e.el, after);
      if (st.done && check(l, st.items, st.bg).every((c) => c.ok)) finish(false);
    };
    if (st.first !== undefined) { open(); return; }
    const t = glance(l, l, "廊下を歩きながら見るつもりで。3秒たつと、お知らせがかくれるよ。");
    const go = (a: string): void => { st.first = a; keep(); g.say(!a ? l.intro : a === l.quiz.right ? "読み取れたね！ 直すと、もっと楽になるよ。" : "3秒だと、むずかしいよね。どこを直せばいいかな。", a === l.quiz.right ? "happy" : "think"); open(); };
    void t.answer.then((a) => { if (LESSONS[now] === l) go(a); });
    stage.replaceChildren(h("h2", {}, l.title), t.el, h("p", { class: "skip" }, h("button", { class: "mini", onclick: () => go("") }, "テストをとばして直す")));
  }
  drawAll();
  return h("div", {}, g.el, steps, stage);
}
