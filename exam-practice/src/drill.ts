/** 1問ずつ解く画面と、問題1つ分の部品 */
import { h, shuffle } from "../../shared/lab/lab.ts";
import { catOf, item } from "./bank/index.ts";
import { answer, entry, mark } from "./log.ts";
import { CIRCLED } from "./sets.ts";
import type { Item } from "./types.ts";
import { draw, rich } from "./view.ts";

/** 解説から開ける、くわしく学ぶ教材 */
const MORE: Record<string, [string, string]> = {
  info: ["売店の行列をなくせ！", "problem-solving"], sec: ["詐欺メール判定チャレンジ", "mail-check"], design: ["ダメなデザイン改善チャレンジ", "design-fix"], digit: ["デジタル化の実験室", "digital-lab"], media: ["デジタル化の実験室", "digital-lab"],
  comp: ["論理回路メーカー", "logic-maker"], prog: ["フローチャート工房", "flow-studio"], algo: ["フローチャート工房", "flow-studio"], sim: ["Pythonでデータ分析", "data-lab"], net: ["パチとネットワーク", "network-adventure"], crypt: ["暗号の工房", "cipher-lab"], db: ["SQLプレイグラウンド", "sql-playground"], stat: ["Pythonでデータ分析", "data-lab"],
};
const value = (t: string): number => { const m = /^約?(-?[\d,]+(?:\.\d+)?)[^\d、]*$/.exec(t); return m ? Number(m[1].replace(/,/g, "")) : NaN; };
/** 数の選択肢は小さい順、ほかは毎回並べ替える */
const order = (o: string[]): string[] => (o.every((t) => !Number.isNaN(value(t))) ? [...o].sort((a, b) => value(a) - value(b)) : shuffle(o));

export interface Card { q: Item; el: HTMLElement; choose: (i: number) => void; open: () => void; mine: () => string | undefined }
/** instant なら選んだらすぐ答え合わせをする。そうでなければ、open を呼ぶまで選び直せる */
export function card(q: Item, instant: boolean, done?: () => void): Card {
  const opts = order(q.opts), right = opts.indexOf(q.opts[0]);
  let mine = -1, opened = false;
  const no = (i: number): string => CIRCLED[i];
  const buttons = opts.map((t, i) => h("button", { class: "opt", "aria-pressed": "false", onclick: () => choose(i) }, h("i", {}, no(i)), h("span", {}, ...rich(t)), h("em")));
  const skip = h("button", { class: "btn skip", onclick: () => open() }, "わからない（解説を見る）");
  const ex = h("section", { class: "ex", tabindex: -1, hidden: true, "aria-label": "答えと解説" });
  function choose(i: number): void {
    if (opened || !opts[i]) return;
    mine = !instant && mine === i ? -1 : i;
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === mine)));
    if (instant) open(); else done?.();
  }
  function open(): void {
    if (opened) return;
    opened = true; skip.remove();
    const ok = mine === right;
    answer(q, opts[mine]);
    buttons.forEach((b, i) => { b.disabled = true; b.classList.toggle("ok", i === right); b.classList.toggle("ng", i === mine && !ok); b.querySelector("em")!.textContent = i === right ? "正解" : i === mine ? "あなたの答え" : ""; });
    const wrong = opts.map((t, i) => ({ t, i, why: q.why[q.opts.indexOf(t) - 1] })).filter((o) => o.i !== right).sort((a, b) => Number(b.i === mine) - Number(a.i === mine));
    const code = q.code?.map((l) => l.replace("【ア】", q.opts[0].replaceAll("`", ""))), more = MORE[catOf(q.id).id];
    ex.replaceChildren(
      h("p", { class: ok ? "judge ok" : "judge" }, h("strong", {}, ok ? "○ 正解" : mine < 0 ? "答え" : "× 不正解"), h("span", {}, "正しい答えは ", h("b", {}, `${no(right)} `, ...rich(q.opts[0])))),
      h("h3", {}, "解説"), h("p", {}, ...rich(q.ex)),
      h("h3", {}, "ほかの選択肢がちがう理由"), h("ul", { class: "why" }, ...wrong.map(({ t, i, why }) => h("li", { class: i === mine ? "mine" : "" }, h("b", {}, `${no(i)} `, ...rich(t)), h("span", {}, ...rich(why))))));
    if (code && code.length > 1) ex.append(draw({ run: { code, base: 0 } }));
    // ファイル1つだけを配ったときは、ほかの教材が開けないので出さない
    if (more && location.protocol === "https:") ex.append(h("p", { class: "sub" }, "くわしく学ぶ教材：", h("a", { href: `../${more[1]}/index.html`, target: "_blank" }, more[0])));
    ex.hidden = false;
    if (instant) done?.();
  }
  const flag = h("button", { class: "flagb", "aria-pressed": String(entry(q.id).flag), onclick: () => { const v = !entry(q.id).flag; mark(q.id, v); flag.setAttribute("aria-pressed", String(v)); } }, "あとで見直す");
  const el = h("article", { class: "panel ask" }, h("div", { class: "meta" }, h("span", {}, catOf(q.id).name), q.name && h("span", {}, q.name), flag),
    h("div", { class: "text" }, draw(q.text), q.code && draw({ code: q.code }), q.table && draw({ table: q.table })),
    h("div", { class: "opts", role: "group", "aria-label": "選択肢" }, ...buttons), instant && skip, ex);
  return { q, el, choose, open, mine: () => opts[mine] };
}

/** 数字キー0から3で答え、Enterで次へ進む */
const keys = new Map<string, (e: KeyboardEvent) => void>();
document.addEventListener("keydown", (e) => { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !(e.target as HTMLElement).closest("input,textarea,select,summary,#rec")) keys.forEach((f) => f(e)); });
export const onKeys = (who: "drill" | "mock", f?: (e: KeyboardEvent) => void): void => { if (f) keys.set(who, f); else keys.delete(who); };

export function drill(ids: string[], mix: boolean, home: () => void): HTMLElement {
  const el = h("div", { class: "solve" }), loop = ids.every((id) => id.startsWith("calc")) && ids.length > 1;
  let list = mix ? shuffle(ids) : ids, at = 0, solved = 0, good = 0, missed: string[] = [];
  const bar = (t: string): HTMLElement => h("div", { class: "top" }, h("button", { class: "btn", onclick: home }, "問題を選び直す"), h("b", {}, t), h("span", { class: "tally" }, solved ? `正解 ${good} ／ ${solved}問（${Math.round((good / solved) * 100)}％）` : "まだ解いていない"));
  const again = (next: string[]): void => { list = mix ? shuffle(next) : next; at = 0; solved = 0; good = 0; missed = []; show(); };
  function end(): void {
    onKeys("drill");
    el.replaceChildren(bar("この範囲は全部解いた"), h("section", { class: "panel" }, h("h2", { tabindex: -1 }, `${solved}問のうち ${good}問 正解`), h("p", {}, missed.length ? `まちがえた${missed.length}問を、もう一度解いておこう。` : "全部正解。次は、ほかの分野にも進もう。"),
      h("div", { class: "row" }, missed.length > 0 && h("button", { class: "btn main", onclick: () => again(missed) }, "まちがえた問題を解き直す"), h("button", { class: missed.length ? "btn" : "btn main", onclick: () => again(ids) }, "同じ範囲をもう一度"), h("button", { class: "btn", onclick: home }, "問題を選び直す"))));
    el.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
  }
  function show(): void {
    if (at >= list.length) { if (!loop) { end(); window.scrollTo(0, 0); return; } list = shuffle(list); at = 0; }
    const q = item(list[at]), title = loop ? `${solved + 1}問目` : `${at + 1} ／ ${list.length}問`;
    const go = (): void => { at++; show(); window.scrollTo(0, 0); };
    const next = h("button", { class: "btn main next", hidden: true, onclick: go }, at + 1 < list.length || loop ? "次の問題へ" : "結果を見る");
    const c = card(q, true, () => {
      solved++; if (c.mine() === q.opts[0]) good++; else missed.push(q.id);
      next.hidden = false;
      el.firstElementChild!.replaceWith(bar(title));
      const ex = c.el.querySelector<HTMLElement>(".ex")!;
      ex.focus({ preventScroll: true });
      if (ex.getBoundingClientRect().top > innerHeight - 220) c.el.querySelector(".opts")!.scrollIntoView({ block: "start" });
    });
    el.replaceChildren(bar(title), c.el, h("div", { class: "nextbar" }, next));
    onKeys("drill", (e) => { if (!el.offsetParent) return; if (/^[0-3]$/.test(e.key)) c.choose(Number(e.key)); else if (e.key === "Enter" && !next.hidden && !(e.target as HTMLElement).closest("button,a")) { e.preventDefault(); go(); } });
  }
  show();
  return el;
}
