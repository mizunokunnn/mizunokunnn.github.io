/** 1題分の画面。左に問題文、右に小問と解答欄（マーク）を置く */
import { h } from "../../shared/lab/lab.ts";
import { confetti } from "../../shared/lab/stage.ts";
import { CIRCLED, full, groupsOf } from "./sets.ts";
import { keep, restart, right, state } from "./state.ts";
import type { ExamSet, Group } from "./types.ts";
import { draw, type Blanks } from "./view.ts";

export const clock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
export const shown = (g: Group, m: Record<string, string>): string => [...g.keys].map((k) => (m[k] === undefined ? "−" : g.opts ? CIRCLED[Number(m[k])] : m[k])).join("");

export interface Exam { el: HTMLElement; stop: () => void }
export function exam(s: ExamSet, peak: string, go: { home: () => void; again: () => void; result: () => void; next?: { title: string; open: () => void } }): Exam {
  const st = state(s), gs = groupsOf(s), blanks: Blanks = new Map(), rows = new Map<Group, () => void>(), max = full(s);
  const left = h("span"), time = h("span"), foot = h("div", { class: "panel foot" }), talk = h("div", { "aria-live": "polite" });
  let warned = false;

  const blank = (g: Group): void => [...g.keys].forEach((k, i) => (blanks.get(k) ?? []).forEach((e) => {
    const v = st.seen ? g.ans[i] : st.marks[k];
    e.textContent = v === undefined ? "" : g.opts ? CIRCLED[Number(v)] : v;
    e.parentElement!.classList.toggle("ok", st.done.includes(g.keys) || st.seen);
  }));
  const status = (): void => {
    const n = gs.reduce((a, g) => a + [...g.keys].filter((k) => st.marks[k] === undefined).length, 0);
    left.textContent = st.seen ? "解説を見ている" : n ? `空いている解答欄 ${n}` : "全部マークした";
    time.textContent = `${clock(st.sec)} ／ 目安 ${s.min}分`;
  };
  const sheet = (g: Group): HTMLElement => {
    const marks = g.opts ? [...CIRCLED].slice(0, g.opts).map((c, i) => [String(i), c]) : [..."0123456789", ...(g.hex ? "abcdef" : "")].map((c) => [c, c]);
    const verdict = h("div", { class: "verdict" }), lines: { k: string; b: HTMLButtonElement[] }[] = [];
    const box = h("div", { class: "group" }, ...[...g.keys].map((k, i) => {
      const b = marks.map(([v, t]) => h("button", { "aria-label": `${k}に${t}をマーク`, "data-v": v, onclick: () => { if (st.marks[k] === v) delete st.marks[k]; else st.marks[k] = v; box.classList.remove("ng"); verdict.replaceChildren(); warned = false; refresh(); status(); keep(); } }, t));
      lines.push({ k, b });
      return h("div", { class: "mark", role: "group", "aria-label": `解答欄${k}` }, h("b", {}, k), h("div", { class: g.opts ? "ovals" : g.hex ? "ovals digits hex" : "ovals digits" }, ...b), i === 0 && h("span", { class: "pts" }, `${g.keys.length > 1 ? `${g.keys}で` : ""}${g.pts}点`));
    }), verdict);
    const refresh = (): void => {
      const ok = st.done.includes(g.keys), lock = ok || st.seen;
      lines.forEach(({ k, b }, i) => b.forEach((x) => { const v = x.dataset.v; x.setAttribute("aria-pressed", String(st.marks[k] === v)); x.disabled = lock; x.classList.toggle("answer", st.seen && !ok && g.ans[i] === v); }));
      blank(g);
    };
    rows.set(g, () => {
      refresh();
      const ok = st.done.includes(g.keys);
      box.classList.toggle("ok", st.graded && ok); box.classList.toggle("ng", st.graded && !ok);
      verdict.replaceChildren(...(!st.graded ? [] : ok ? [h("strong", {}, "○ 正解")] : st.seen ? [h("strong", {}, `× 正解は ${shown(g, Object.fromEntries([...g.keys].map((k, i) => [k, g.ans[i]])))}`)] : [h("strong", {}, "× もう一度"), h("span", {}, `ヒント：${g.hint}`)]));
    });
    return box;
  };
  const lead = h("aside", { class: "panel lead", id: "lead", "aria-label": "問題文" }, h("h2", {}, s.title), ...s.lead.map((b) => draw(b, blanks)));
  const panels = s.qs.map((q) => {
    const ex = h("div", { class: "ex", hidden: true }, h("h4", {}, "解説"), ...q.ex.map((b) => draw(b)));
    return { ex, el: h("section", { class: "panel q" }, h("h3", {}, q.title), ...q.body.map((b) => draw(b, blanks)), h("div", { class: "sheet" }, ...q.groups.map(sheet)), ex) };
  });
  const grade = (): void => {
    const empty = gs.flatMap((g) => [...g.keys].filter((k) => st.marks[k] === undefined));
    if (empty.length && !warned) { warned = true; talk.replaceChildren(h("p", { class: "say bad" }, `まだマークしていない解答欄がある（${empty.join("、")}）。このまま採点するなら、もう一度「採点する」を押そう。`)); return; }
    st.graded = true; warned = false;
    st.done = gs.filter((g) => right(g, st.marks)).map((g) => g.keys);
    const score = gs.filter((g) => st.done.includes(g.keys)).reduce((n, g) => n + g.pts, 0);
    st.first ??= { marks: { ...st.marks }, score, sec: Math.round(st.sec) };
    if (score === max) { if (!st.flag) confetti(); st.flag = true; st.seen = true; }
    keep(); redraw(); foot.scrollIntoView({ block: "nearest" });
    foot.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  };
  const open = (): void => { st.seen = true; keep(); redraw(); panels[Math.max(0, s.qs.findIndex((q) => q.groups.some((g) => !st.done.includes(g.keys))))].el.scrollIntoView(); };
  function redraw(): void {
    rows.forEach((f) => f());
    panels.forEach((p) => { p.ex.hidden = !st.seen; });
    status(); talk.replaceChildren();
    const score = gs.filter((g) => st.done.includes(g.keys)).reduce((n, g) => n + g.pts, 0), rest = gs.length - st.done.length;
    const btn = (t: string, f: () => void, main = false): HTMLElement => h("button", { class: main ? "btn main" : "btn", onclick: f }, t);
    if (!st.graded) { foot.replaceChildren(h("div", { class: "row" }, btn("採点する", grade, true), btn("山の一覧へもどる", go.home)), talk); return; }
    foot.replaceChildren(
      h("h3", { tabindex: -1, class: "score" }, h("b", {}, String(score)), ` ／ ${max}点`, st.first && st.first.score !== score && h("small", {}, `1回目は ${st.first.score}点`)),
      h("p", {}, score === max ? `全部正解。${s.level}の旗が立った！ 解き方は、それぞれの問いの「解説」で確かめよう。` : st.seen ? "赤い所が正解。解説を読んだら、はじめから解き直して旗をねらおう。" : `あと${rest}か所。ヒントを読んでマークを直すと、もう一度採点できる。`),
      h("div", { class: "row" }, ...(st.seen ? [go.next && score === max ? btn(`次へ：${go.next.title}`, go.next.open, true) : btn("はじめから解き直す", () => { restart(s); go.again(); }, true), btn("結果を見る", go.result), btn("山の一覧へもどる", go.home)] : [btn("直して採点する", grade, true), btn("解説と答えを見る", open), btn("山の一覧へもどる", go.home)])), talk);
  }
  redraw();

  // 目安の時間。画面を見ている間だけ数え、採点したら止める
  let last = Date.now();
  const tick = setInterval(() => { const now = Date.now(); if (!st.graded && !document.hidden && el.offsetParent) { st.sec += Math.min(2, (now - last) / 1000); if (Math.floor(st.sec) % 10 === 0) keep(); status(); } last = now; }, 1000);
  // せまい画面では、下の問いを解きながら問題文を重ねて見られる
  const peek = h("button", { class: "btn peekb", "aria-expanded": "false", "aria-controls": "lead", onclick: () => { const on = lead.classList.toggle("peek"); peek.setAttribute("aria-expanded", String(on)); peek.textContent = on ? "問題文を閉じる" : "問題文を見る"; lead.scrollTop = 0; } }, "問題文を見る");
  const el = h("div", { class: "exam" }, h("div", { class: "head" }, h("button", { class: "btn", onclick: go.home }, "もどる"), h("div", {}, h("b", {}, `${peak}　${s.level}`), h("span", {}, `${s.title}（${s.learn}）`)), h("div", { class: "meter" }, time, left)),
    h("div", { class: "desk" }, lead, h("div", {}, ...panels.map((p) => p.el), foot)), peek);
  return { el, stop: () => clearInterval(tick) };
}
