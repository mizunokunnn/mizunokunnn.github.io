import type { Item } from "../../shared/record.ts";

/** 進みぐあい。ブラウザには残さず、続きは「再開コード」で始める */
export type Stars = [find: boolean, fix: boolean, report: boolean];
/** 提出用の記録。依頼ごとに、このページを開いてから最初に解いたときのものだけを残す（再開コードには入らない） */
export interface Log { hints: number; items: Item[]; stars: Stars; text: string }
export const logs: (Log | undefined)[] = Array(6).fill(undefined);
export const state = { name: "", done: Array<Stars | null>(6).fill(null) };

const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const check = (n: number): string => ABC[(n ^ (n >>> 5) * 3 ^ (n >>> 11) * 7 ^ (n >>> 17) * 11 ^ 21) & 31]!;
export function toCode(done: (Stars | null)[]): string {
  let n = 0;
  done.forEach((s, i) => { if (s) n |= (1 | (s[0] ? 2 : 0) | (s[1] ? 4 : 0) | (s[2] ? 8 : 0)) << (i * 4); });
  let t = "";
  for (let i = 0; i < 5; i++) t += ABC[(n >>> (i * 5)) & 31];
  t += check(n);
  return t.slice(0, 3) + "-" + t.slice(3);
}
export function fromCode(text: string): (Stars | null)[] | null {
  const t = text.normalize("NFKC").toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (t.length !== 6 || [...t].some((c) => !ABC.includes(c))) return null;
  let n = 0;
  for (let i = 0; i < 5; i++) n |= ABC.indexOf(t[i]!) << (i * 5);
  if (n >>> 24 || check(n) !== t[5]) return null;
  return Array.from({ length: 6 }, (_, i) => { const b = (n >>> (i * 4)) & 15; return b & 1 ? [!!(b & 2), !!(b & 4), !!(b & 8)] : null; });
}
