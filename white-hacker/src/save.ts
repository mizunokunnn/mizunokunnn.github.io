import type { Item } from "../../shared/record.ts";

/** 進みぐあい。ブラウザには残さず、続きは「再開コード」で始める */
export type Stars = [find: boolean, fix: boolean, report: boolean];
/** 提出用の記録。依頼ごとに、このページを開いてから最初に解いたときのものだけを残す（再開コードには入らない） */
export interface Log { /** 前に解いたことのある依頼を、遊び直した */ replay: boolean; hints: number; items: Item[]; stars: Stars; text: string }
export const logs: (Log | undefined)[] = Array(6).fill(undefined);
/** done は、いちばんよいときの星。first は、初めて解いたときの星（遊び直しても変わらない） */
export const state = { name: "", done: Array<Stars | null>(6).fill(null), first: Array<Stars | null>(6).fill(null) };

const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
/** 依頼1つにつき28通り（まだ、または、星3つがそれぞれ「なし・遊び直しで取った・初めから取った」）。文字は6つ、おしまいに確かめ用を1つ */
const sum = (d: number[]): string => ABC[(d.reduce((n, v, i) => n + v * (2 * i + 3), 7) % 31)]!;
export function toCode(done: (Stars | null)[], first: (Stars | null)[]): string {
  let n = done.reduce((t, s, i) => t * 28 + (s ? 1 + s.reduce((k, on, j) => k * 3 + (on ? (first[i]?.[j] ? 2 : 1) : 0), 0) : 0), 0);
  const d = Array.from({ length: 6 }, () => { const v = n % 32; n = Math.floor(n / 32); return v; });
  const t = d.map((v) => ABC[v]).join("") + sum(d);
  return t.slice(0, 3) + "-" + t.slice(3);
}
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
