/** 大問の途中の記録とふり返りの文 */
import { read, write } from "./store.ts";
import { EVERY as SETS, groupsOf } from "./sets.ts";
import type { ExamSet, Group } from "./types.ts";

export interface First { marks: Record<string, string>; score: number; sec: number }
export interface State { marks: Record<string, string>; sec: number; /** 1回目の採点。解き直しても変えない */ first?: First; /** 正解した解答欄 */ done: string[]; /** 採点したあとか */ graded: boolean; /** 解説を開いた */ seen: boolean; /** 全部正解した */ flag: boolean }
export const KEY = "exam-practice-1", fresh = (): State => ({ marks: {}, sec: 0, done: [], graded: false, seen: false, flag: false });
export const notes = ["", ""];
const all = new Map<string, State>(SETS.map((s) => [s.id, fresh()]));
export const state = (s: ExamSet): State => all.get(s.id)!;

const marks = (v: unknown): Record<string, string> => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k, x]) => /^[ア-ン]$/.test(k) && typeof x === "string" && /^[0-9a-f]$/.test(x)));
const num = (v: unknown): number => (typeof v === "number" && v >= 0 && v < 1e5 ? v : 0);
try {
  const raw = JSON.parse(read(KEY) ?? "{}");
  for (const s of SETS) {
    const r = raw.sets?.[s.id];
    if (!r || typeof r !== "object") continue;
    const keys = groupsOf(s).map((g) => g.keys);
    all.set(s.id, { marks: marks(r.marks), sec: num(r.sec), done: Array.isArray(r.done) ? keys.filter((k) => r.done.includes(k)) : [], graded: r.graded === true, seen: r.seen === true, flag: r.flag === true, ...(r.first && typeof r.first === "object" ? { first: { marks: marks(r.first.marks), score: num(r.first.score), sec: num(r.first.sec) } } : {}) });
  }
  if (Array.isArray(raw.notes)) notes.forEach((_, i) => { if (typeof raw.notes[i] === "string") notes[i] = raw.notes[i].slice(0, 300); });
} catch { /* 記録が読めないときは、はじめから */ }
export function keep(): void { write(KEY, JSON.stringify({ sets: Object.fromEntries(all), notes })); }
export function restart(s: ExamSet): void { const { first, flag } = state(s); all.set(s.id, { ...fresh(), flag, ...(first ? { first } : {}) }); keep(); }
export function wipe(): void { for (const s of SETS) all.set(s.id, fresh()); notes.fill(""); keep(); }
export const right = (g: Group, m: Record<string, string>): boolean => { const v = [...g.keys].map((k) => m[k] ?? "-"); return (g.any ? v.sort() : v).join("") === g.ans; };
/** 採点する。得点を返す */
export function gradeSet(s: ExamSet): number {
  const st = state(s), ok = groupsOf(s).filter((g) => right(g, st.marks)), score = ok.reduce((n, g) => n + g.pts, 0);
  st.graded = true; st.done = ok.map((g) => g.keys);
  st.first ??= { marks: { ...st.marks }, score, sec: Math.round(st.sec) };
  if (ok.length === groupsOf(s).length) { st.flag = true; st.seen = true; }
  return score;
}
