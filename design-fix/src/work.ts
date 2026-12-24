/** 総仕上げ。ポスターを選んで直し、友だちに見せて、もう一度直す */
import { h, save } from "../../shared/lab/lab.ts";
import { confetti, guide, icon } from "../../shared/lab/stage.ts";
import { BAND, haru, PIC } from "./art.ts";
import { editor } from "./board.ts";
import { WORKS, type Work } from "./data.ts";
import { picture, still } from "./draw.ts";
import { glance } from "./glance.ts";
import { example, keep, sheet, state } from "./state.ts";

export const chosenWork = (): Work | undefined => WORKS.find((w) => w.id === state.work);
export async function savePicture(w: Work): Promise<void> { save(`デザイン改善_${w.title}.png`, await picture(w, w, sheet(w))); }

export function work(next: () => void): HTMLElement {
  const box = h("div");
  const g = guide(BAND, haru, "ハルさん", "ポスターを直そう", "ここが腕の見せどころ。4つの原則を全部使って、1枚のポスターを直してみて。", "happy");
  function choose(): void {
    box.replaceChildren(h("div", { class: "panel" }, h("h2", {}, "直すポスターを選ぶ"), h("div", { class: "choose" }, ...WORKS.map((w) => h("button", { class: "pickwork", onclick: () => { state.work = w.id; keep(); open(w); } }, still(w, sheet(w).items, sheet(w).bg, ""), h("b", {}, icon(`<g transform="scale(.48)">${PIC[w.icon]}</g>`), w.title), h("span", {}, w.who))))));
  }
  function friends(w: Work): HTMLElement {
    const el = h("div"), log = (state.friends[w.id] ??= []);
    const draw = (): void => el.replaceChildren(h("div", {},
      log.length > 0 && h("ol", { class: "friends" }, ...log.map((f) => h("li", {}, h("b", { class: f.right ? "good" : "bad" }, f.right ? "3秒で伝わった" : `伝わらなかった（答え：${f.answer}）`), f.eye && h("span", {}, `最初に目に入ったもの：${f.eye}`), f.comment && h("span", {}, `意見：${f.comment}`)))),
      h("button", { class: "btn main", onclick: ask }, log.length ? "別の人にも見せる" : "となりの人に見せる")));
    const ask = (): void => {
      const t = glance(w, sheet(w), "見る人に画面を向けて、3秒だけ見てもらおう。");
      el.replaceChildren(t.el);
      void t.answer.then((answer) => {
        const eye = h("input", { class: "field", maxlength: 40, id: "eye" }), comment = h("textarea", { class: "field", rows: 2, maxlength: 200, id: "comment" });
        const right = answer === w.quiz.right;
        el.replaceChildren(h("div", { class: `say ${right ? "good" : "bad"}` }, h("p", {}, h("strong", {}, right ? "3秒で伝わった" : `正しくは「${w.quiz.right}」`))),
          h("label", { class: "ask2" }, h("b", {}, "最初に目に入ったものは？"), eye), h("label", { class: "ask2" }, h("b", {}, "もっとよくするための意見"), comment),
          h("button", { class: "btn main", onclick: () => { log.push({ answer, right, eye: eye.value.trim(), comment: comment.value.trim() }); keep(); draw(); g.say("意見がもらえたね。取り入れたい所を、もう一度直してみよう。", "happy"); } }, "意見を残す"));
        eye.focus({ preventScroll: true });
      });
    };
    draw();
    return el;
  }
  function open(w: Work): void {
    const st = sheet(w), after = h("div", { "aria-live": "polite" });
    const finish = (): void => {
      const ex = example(w), pic = h("div", { class: "example narrow", hidden: true }, still(w, ex.items, ex.bg, "直した例"), h("p", { class: "sub" }, "これは一例。自分のポスターとくらべてみよう。"));
      const show = h("button", { class: "btn", "aria-expanded": "false", onclick: () => { pic.hidden = !pic.hidden; show.setAttribute("aria-expanded", String(!pic.hidden)); } }, "直した例を見る");
      after.replaceChildren(h("div", { class: "row" }, show), pic);
    };
    const e = editor(w, (r) => { if (r.every((c) => c.ok) && !st.done) { st.done = true; keep(); finish(); g.say("点検は全部クリア！ 次は、本当に伝わるか、となりの人に見せてみよう。", "happy"); confetti(); } });
    const saved = h("span", { class: "sub", "aria-live": "polite" });
    box.replaceChildren(h("div", { class: "panel" }, h("h2", {}, w.title), h("p", {}, h("b", {}, w.who), h("br"), "点検は、原則に合っているかを見る目安。全部できたら、見る人に合う色や並びも考えてみよう。"), e.el, after),
      h("div", { class: "panel" }, h("h2", {}, "人に見せて、また直す"), h("p", {}, "作った本人は内容を知っているので、伝わるかどうかは分かりにくい。初めて見る人に試してもらおう。"), friends(w)),
      h("div", { class: "row" }, h("button", { class: "btn main", onclick: next }, "まとめへ進む"), h("button", { class: "btn", onclick: () => void savePicture(w).catch(() => { saved.textContent = "画像にできませんでした。もう一度試してください。"; }) }, "作品を画像で保存"), h("button", { class: "btn", onclick: choose }, "別のポスターを選ぶ"), saved));
    if (st.done) finish();
  }
  const w = chosenWork();
  if (w) open(w); else choose();
  return h("div", {}, g.el, box);
}
