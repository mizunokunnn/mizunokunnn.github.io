/** 4択問題の記録 */
import { ALL } from "./bank/index.ts";
import type { Item } from "./types.ts";
import { read, write } from "./store.ts";

export interface Miss { q: string; mine: string; right: string }
export interface Entry { /** 解いた回数 */ n: number; /** 正解した回数 */ c: number; /** 最後に正解したか */ last: boolean; flag: boolean; /** 最後にまちがえたときの答え */ miss?: Miss }
export interface Test { at: string; score: number; total: number; sec: number }
export const LOG = "exam-practice-drill-1";
const log = new Map<string, Entry>();
export const tests: Test[] = [];
const count = (v: unknown): number => (typeof v === "number" && v >= 0 && v < 1e6 ? Math.floor(v) : 0), text = (v: unknown): string => (typeof v === "string" ? v.slice(0, 300) : "");
try {
  const raw = JSON.parse(read(LOG) ?? "{}");
  for (const id of ALL) {
    const r = raw.log?.[id];
    if (!r || typeof r !== "object") continue;
    log.set(id, { n: count(r.n), c: count(r.c), last: r.last === true, flag: r.flag === true, ...(r.miss && typeof r.miss === "object" ? { miss: { q: text(r.miss.q), mine: text(r.miss.mine), right: text(r.miss.right) } } : {}) });
  }
  if (Array.isArray(raw.tests)) for (const t of raw.tests.slice(-20)) if (t && typeof t === "object") tests.push({ at: text(t.at), score: count(t.score), total: count(t.total) || 20, sec: count(t.sec) });
} catch { /* 記録が読めないときは、はじめから */ }

export const entry = (id: string): Entry => log.get(id) ?? { n: 0, c: 0, last: false, flag: false };
export const saveLog = (): void => write(LOG, JSON.stringify({ log: Object.fromEntries(log), tests }));
/** mine が undefined なら「わからない」 */
export function answer(q: Item, mine: string | undefined): void {
  const e = entry(q.id), ok = mine === q.opts[0];
  log.set(q.id, { ...e, n: e.n + 1, c: e.c + Number(ok), last: ok, ...(ok ? {} : { miss: { q: q.text, mine: mine ?? "わからない", right: q.opts[0] } }) });
  saveLog();
}
export function mark(id: string, flag: boolean): void { log.set(id, { ...entry(id), flag }); saveLog(); }
export function addTest(t: Test): void { tests.push(t); if (tests.length > 20) tests.shift(); saveLog(); }
export function wipeLog(): void { log.clear(); tests.length = 0; saveLog(); }

export type Pick = "all" | "new" | "miss" | "flag";
export const fits = (id: string, p: Pick): boolean => { const e = entry(id); return p === "all" || (p === "new" ? !e.n : p === "miss" ? e.n > 0 && !e.last : e.flag); };
