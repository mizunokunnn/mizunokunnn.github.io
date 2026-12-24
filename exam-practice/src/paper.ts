/** 模試を60分で通して解く。大問を行き来でき、採点は最後にまとめてする */
import { h } from "../../shared/lab/lab.ts";
import { clock, exam, type Exam } from "./exam.ts";
import { full, groupsOf } from "./sets.ts";
import { gradeSet, keep, restart, state } from "./state.ts";
import type { ExamSet } from "./types.ts";

const LIMIT = 60 * 60;
export const paperScore = (sets: ExamSet[]): number | undefined => (sets.every((s) => state(s).first) ? sets.reduce((n, s) => n + state(s).first!.score, 0) : undefined);

export function paper(name: string, sets: ExamSet[], go: { home: () => void; open: (s: ExamSet) => void }): Exam {
  // 前の答えが残っていて、まだ採点していなければ、続きから始める
  if (sets.some((s) => state(s).graded)) sets.forEach(restart);
  const el = h("div"), box = h("div"), note = h("p", { class: "sub", "aria-live": "polite" });
  let now: Exam | undefined, at = 0, sure = false, over = false;
  const used = (): number => sets.reduce((n, s) => n + state(s).sec, 0), rest = (): string => `残り ${clock(Math.max(0, LIMIT - used()))}`;
  const nav = sets.map((s, i) => h("button", { onclick: () => open(i) }, s.title));
  const empty = (s: ExamSet): number => groupsOf(s).reduce((n, g) => n + [...g.keys].filter((k) => state(s).marks[k] === undefined).length, 0);
  function open(i: number): void {
    now?.stop(); at = i; sure = false; note.textContent = "";
    nav.forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    now = exam(sets[i], name, { home: leave, again: () => open(i), result: leave, paper: { time: rest, label: i + 1 < sets.length ? `次へ：${sets[i + 1].title}` : "全部を採点する", go: () => (i + 1 < sets.length ? open(i + 1) : finish()) } });
    box.replaceChildren(now.el); window.scrollTo(0, 0);
  }
  const leave = (): void => { stop(); go.home(); };
  const finish = (): void => {
    const left = sets.filter((s) => empty(s));
    if (left.length && !sure) { sure = true; note.textContent = `まだマークしていない解答欄がある（${left.map((s) => `${s.title} ${empty(s)}か所`).join("、")}）。このまま採点するなら、もう一度「全部を採点する」を押そう。`; note.scrollIntoView({ block: "center" }); return; }
    grade();
  };
  function grade(): void {
    stop(); over = true;
    const sec = used(), got = sets.map((s) => { const n = gradeSet(s); state(s).seen = true; return n; }), sum = got.reduce((a, b) => a + b, 0);
    keep();
    const weak = [...new Set(sets.flatMap((s) => groupsOf(s).filter((g) => !state(s).done.includes(g.keys)).map((g) => g.skill)))];
    el.replaceChildren(h("section", { class: "panel" }, h("h2", { tabindex: -1 }, `${name}　${sum} ／ 100点`), h("p", {}, `かかった時間 ${clock(sec)}${sec >= LIMIT ? "（時間切れ）" : ""}。大問を押すと、答えと解説が見られる。`),
      ...sets.map((s, i) => h("button", { class: "set", "data-id": s.id, onclick: () => go.open(s) }, h("b", {}, s.title), h("span", {}, s.learn), h("em", {}, `${got[i]}／${full(s)}点`))),
      weak.length > 0 && h("div", {}, h("h3", {}, "見直したいこと"), h("p", {}, weak.join("、"))), h("button", { class: "btn", onclick: go.home }, "一覧へもどる")));
    window.scrollTo(0, 0); el.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
  }
  const timer = setInterval(() => { if (!over && used() >= LIMIT) grade(); }, 500);
  function stop(): void { clearInterval(timer); now?.stop(); }
  el.append(h("nav", { class: "papernav", "aria-label": "大問" }, ...nav, h("button", { class: "end", onclick: finish }, "全部を採点する")), note, box);
  open(at);
  return { el, stop };
}
