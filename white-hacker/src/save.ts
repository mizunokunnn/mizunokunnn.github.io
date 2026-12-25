import type { Item } from "../../shared/record.ts";
import { answers, disk, fit, keyed, strings, type Source } from "../../shared/save.ts";

/** 進みぐあい。前の版で配った「再開コード」も、入力すれば続きから始められる */
export type Stars = [find: boolean, fix: boolean, report: boolean];
/** 提出用の記録。依頼ごとに、最初に解いたときのものだけを残す */
export interface Log { /** 前に解いたことのある依頼を、遊び直した */ replay: boolean; hints: number; items: Item[]; stars: Stars; text: string }
export const logs: (Log | undefined)[] = Array(6).fill(undefined);
/** done は、いちばんよいときの星。first は、初めて解いたときの星（遊び直しても変わらない） */
export const state = { name: "", done: Array<Stars | null>(6).fill(null), first: Array<Stars | null>(6).fill(null) };

const KEY = "white-hacker";
const stars = (v: unknown): Stars | null => (Array.isArray(v) && v.length === 3 ? (v.map((x) => x === true) as Stars) : null);
const old = disk.json(KEY) as Record<string, unknown> | null, list = (v: unknown): unknown[] => Array.from({ length: 6 }, (_, i) => (Array.isArray(v) ? v[i] : null));
state.name = strings([old?.name])[0]?.slice(0, 10) ?? "";
state.done = list(old?.done).map(stars);
state.first = list(old?.first).map((v, i) => state.done[i] && (stars(v) ?? state.done[i]!));
list(old?.logs).forEach((v, i) => {
  if (!v || !state.done[i]) return;
  const l = fit({ replay: false, hints: 0, items: [] as unknown[], stars: [] as unknown[], text: "" }, v);
  logs[i] = { ...l, items: answers(l.items), stars: stars(l.stars) ?? state.done[i]! };
});
/** 提出用の評価欄で選んだ理由と、ふり返り */
export const sheet = fit({ pick: "", reflect: "" }, old?.sheet);
export const save = (): void => disk.put(KEY, { ...state, logs, sheet });
export const source = (): Source => keyed({ app: KEY, title: "ホワイトハッカー", keys: (k) => k === KEY });

const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
/** 依頼1つにつき28通り（まだ、または、星3つがそれぞれ「なし・遊び直しで取った・初めから取った」）。文字は6つ、おしまいに確かめ用を1つ */
const sum = (d: number[]): string => ABC[(d.reduce((n, v, i) => n + v * (2 * i + 3), 7) % 31)]!;
type Saved = Pick<typeof state, "done" | "first">;
export function fromCode(text: string): Saved | null {
  const t = text.normalize("NFKC").toUpperCase().replace(/[^0-9A-Z]/g, "");
  if ([...t].some((c) => !ABC.includes(c))) return null;
  if (t.length === 6) return fromOld(t);
  const d = [...t.slice(0, 6)].map((c) => ABC.indexOf(c));
  if (t.length !== 7 || sum(d) !== t[6]) return null;
  let n = d.reduceRight((a, v) => a * 32 + v, 0);
  if (n >= 28 ** 6) return null;
  const done: Saved["done"] = [], first: Saved["first"] = [];
  for (let i = 0; i < 6; i++) {
    let k = (n % 28) - 1;
    n = Math.floor(n / 28);
    const v = [0, 0, 0].map(() => { const x = k % 3; k = Math.floor(k / 3); return x; }).reverse();
    done.unshift(k < 0 ? null : (v.map((x) => x > 0) as Stars));
    first.unshift(k < 0 ? null : (v.map((x) => x === 2) as Stars));
  }
  return { done, first };
}
/** 前の版の、6文字の再開コード。初めての星は入っていないので、そのときの星を初めての星とみなす */
function fromOld(t: string): Saved | null {
  const check = (n: number): string => ABC[(n ^ (n >>> 5) * 3 ^ (n >>> 11) * 7 ^ (n >>> 17) * 11 ^ 21) & 31]!;
  let n = 0;
  for (let i = 0; i < 5; i++) n |= ABC.indexOf(t[i]!) << (i * 5);
  if (n >>> 24 || check(n) !== t[5]) return null;
  const read = (): (Stars | null)[] => Array.from({ length: 6 }, (_, i) => { const b = (n >>> (i * 4)) & 15; return b & 1 ? [!!(b & 2), !!(b & 4), !!(b & 8)] : null; });
  return { done: read(), first: read() };
}
