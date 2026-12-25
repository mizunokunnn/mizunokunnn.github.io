/** 「SNSトラブル裁判所」と「うわさの出どころをさがせ！」で共通の部品。
 *  手順ごとの画面、1枚ずつ仕分けるカード、確認問題、途中の答えの保存 */
import { disk, fit, type Source } from "../save.ts";
import { h, shuffle } from "./lab.ts";
import { guide, icon, type Chara, type Mood } from "./stage.ts";
import { did, type Memo } from "../grade.ts";
import type { Item } from "../record.ts";

type Kid = Node | string | false | undefined | null;

/** 途中の答え。この端末のブラウザにだけ残す。残せない設定の端末では、毎回はじめから */
export interface Base { ans: Record<string, string>; text: Record<string, string> }
export interface Store<T> { S: T; keep: () => void; restored: boolean; /** セーブ（つづきを保存、読みこむ、記録を消す）に渡す形 */ source: (title: string, redraw: () => void) => Source }
/** tidy は、教材ごとの値の範囲をそろえる処理。こわれた記録や、手で書きかえたファイルで画面が止まらないようにする */
export function store<T extends Base>(key: string, fresh: T, tidy: (s: T) => void = () => {}): Store<T> {
  const blank = structuredClone(fresh);
  const take = (from: unknown): void => {
    Object.assign(fresh, fit(blank, from));
    for (const r of [fresh.ans, fresh.text]) for (const [k, v] of Object.entries(r)) if (typeof v !== "string") delete r[k];
    tidy(fresh);
  };
  take(disk.json(key));
  const keep = (): void => disk.put(key, fresh), restored = JSON.stringify(fresh) !== JSON.stringify(blank);
  return {
    S: fresh, keep, restored,
    source: (title, redraw) => ({
      app: key, title, restored,
      pack: () => structuredClone(fresh),
      unpack: (data) => { if (!data || typeof data !== "object" || !Object.keys(blank).some((k) => k in data)) return false; take(structuredClone(data)); return true; },
      wipe: () => disk.drop(key),
      redraw: () => { latest.clear(); keep(); redraw(); },
    }),
  };
}

export interface Page { box: HTMLElement; say: (t: string, m?: Mood) => void; put: (...kids: Kid[]) => void }
/** 1つの手順の画面。案内役の帯は残し、下だけを描き直す。押したボタンには焦点を戻す */
export function page(scene: string, chara: Chara, name: string, title: string, text: string): Page {
  const g = guide(scene, chara, name, title, text, "happy"), body = h("div");
  let last = text;
  return {
    box: h("div", {}, g.el, body),
    say: (t, m = "happy") => { if (t !== last) { last = t; g.say(t, m); } },
    put: (...kids) => {
      const id = body.contains(document.activeElement) ? document.activeElement?.id : "";
      body.replaceChildren(...kids.filter((k): k is Node => !!k));
      if (id) document.getElementById(id)?.focus({ preventScroll: true });
    },
  };
}
export const panel = (title: string, ...kids: Kid[]): HTMLElement => h("section", { class: "panel" }, h("h2", {}, title), ...kids.map((k) => k || undefined));
export const result = (good: boolean, head: string, text: string): HTMLElement => h("div", { class: `say ${good ? "good" : "bad"}`, role: "status" }, h("p", {}, h("strong", {}, head)), text && h("p", {}, text));
export const terms = (...list: [string, string][]): HTMLElement => h("dl", { class: "terms" }, ...list.map(([t, d]) => h("div", {}, h("dt", {}, t), h("dd", {}, d))));

/** 1枚ずつ出るカードを、合う箱へ入れる。答えるとすぐ、わけが出る */
export interface Sort { key: string; bins: string[]; items: { t: string; a: string; why: string; pic?: string }[] }
export const sorted = (s: Base, d: Sort): number => d.items.filter((_, i) => s.ans[`${d.key}${i}`]).length;
export const sortDone = (s: Base, d: Sort): boolean => sorted(s, d) === d.items.length;
export const sortMiss = (s: Base, d: Sort): Item[] => d.items.flatMap((x, i) => { const m = s.ans[`${d.key}${i}`]; return m && m !== x.a ? [{ q: x.t, mine: m, right: x.a }] : []; });
/** 最後に答えたカード。画面を描き直しても、わけを残す */
const latest = new Map<string, number>();
export function sorter(st: Store<Base>, d: Sort, changed: () => void): HTMLElement {
  const { S, keep } = st, box = h("div", { class: "sorter", id: `sort-${d.key}` });
  const draw = (): void => {
    const last = latest.get(d.key) ?? -1, at = d.items.findIndex((_, i) => !S.ans[`${d.key}${i}`]), now = d.items[at], prev = d.items[last];
    const focus = box.contains(document.activeElement) ? document.activeElement!.id : "";
    box.replaceChildren(
      ...(now ? [h("div", { class: "now" }, h("span", { class: "count" }, `${at + 1} / ${d.items.length}`), now.pic ? icon(now.pic) : "", h("p", {}, now.t))] : []),
      h("div", { class: "bins", style: `--n:${d.bins.length}` }, ...d.bins.map((b, k) => {
        const inside = d.items.flatMap((x, i) => (S.ans[`${d.key}${i}`] && x.a === b ? [h("li", { class: S.ans[`${d.key}${i}`] === b ? "" : "ng" }, x.t)] : []));
        return h("div", { class: "bin" }, now ? h("button", { class: "btn", id: `${d.key}-b${k}`, onclick: () => { S.ans[`${d.key}${at}`] = b; latest.set(d.key, at); keep(); draw(); changed(); } }, b) : h("b", { class: "name" }, b), inside.length ? h("ul", {}, ...inside) : null);
      })),
      ...(prev ? [result(S.ans[`${d.key}${last}`] === prev.a, S.ans[`${d.key}${last}`] === prev.a ? "正解" : `正しくは「${prev.a}」`, `「${prev.t}」${prev.why}`)] : []),
      ...(!now ? [h("details", { class: "whys" }, h("summary", {}, `${d.items.length}枚のわけを、まとめて見る（正解 ${d.items.length - sortMiss(S, d).length}枚）`), h("ul", {}, ...d.items.map((x) => h("li", {}, h("b", {}, `${x.t}：${x.a}`), x.why))))] : []),
    );
    if (focus) (document.getElementById(focus) ?? box.querySelector<HTMLElement>("summary"))?.focus({ preventScroll: true });
  };
  draw();
  return box;
}

/** 選択肢の問題。a の先頭が正解で、並びは毎回まぜる */
export interface Ask { q: string; a: string[]; why: string }
const mixed = new Map<Ask, string[]>();
export const askMiss = (s: Base, key: string, list: Ask[]): Item[] => list.flatMap((q, i) => { const m = s.ans[`${key}${i}`]; return m && m !== q.a[0] ? [{ q: q.q, mine: m, right: q.a[0] }] : []; });
export const askDone = (s: Base, key: string, list: Ask[]): boolean => list.every((_, i) => s.ans[`${key}${i}`]);
export function ask(st: Store<Base>, key: string, q: Ask, changed: () => void): HTMLElement {
  if (!mixed.has(q)) mixed.set(q, shuffle(q.a));
  const mine = st.S.ans[key];
  return h("div", { class: "ask" }, h("p", { class: "q" }, q.q),
    h("div", { class: "choices" }, ...mixed.get(q)!.map((t, k) => h("button", { class: `btn${mine && t === q.a[0] ? " yes" : mine === t ? " no" : ""}`, id: `${key}-${k}`, disabled: !!mine, "aria-pressed": String(mine === t), onclick: () => { st.S.ans[key] = t; st.keep(); changed(); } }, t))),
    mine && result(mine === q.a[0], mine === q.a[0] ? "正解" : `正しくは「${q.a[0]}」`, q.why));
}
export const quiz = (st: Store<Base>, key: string, list: Ask[], changed: () => void): HTMLElement => h("ol", { class: "quiz" }, ...list.map((q, i) => h("li", {}, ask(st, `${key}${i}`, q, changed))));

/** 提出用の評価欄に出す、やった数と正解の数 */
export function tally(s: Base, sorts: Sort[], asks: [string, Ask[]][]): string {
  const done = sorts.reduce((a, d) => a + sorted(s, d), 0) + asks.reduce((a, [k, l]) => a + l.filter((_, i) => s.ans[`${k}${i}`]).length, 0);
  return did(done, done - sorts.reduce((a, d) => a + sortMiss(s, d).length, 0) - asks.reduce((a, [k, l]) => a + askMiss(s, k, l).length, 0));
}
/** 評価欄で選んだ理由を、教材の答えといっしょに残す */
export const pickIn = (st: Store<Base>): Memo => ({ reflect: "", get pick() { return st.S.text.pick ?? ""; }, set pick(v) { st.S.text.pick = v; st.keep(); } });

/** 自分の言葉で書く欄。書いた文は、提出用の記録にも出る */
export function write(st: Store<Base>, key: string, label: string, rows = 3, hint = ""): HTMLElement {
  return h("div", { class: "write" }, h("label", { for: key }, label), hint && h("p", { class: "sub" }, hint),
    h("textarea", { class: "field", id: key, rows, maxlength: 300, value: st.S.text[key] ?? "", oninput: (e: Event) => { st.S.text[key] = (e.target as HTMLTextAreaElement).value; st.keep(); } }));
}
