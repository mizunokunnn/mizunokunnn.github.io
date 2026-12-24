/** 途中の答え。2時間に分けて使えるように、この端末のブラウザにだけ残す */
import { GOOD_DAYS, SAMPLE_GROUPS, TALKS, VOICES } from "./data.ts";
import type { PlanId } from "./sim.ts";

export const STEPS = ["find", "storm", "group", "tree", "pick", "plan", "act", "end"] as const;
export type Step = (typeof STEPS)[number];
export interface Group { name: string; ids: string[] }
export interface State {
  done: Step[]; watched: boolean; voices: Record<string, boolean>; goal: string;
  turn: number; own: string[]; groups: Group[]; grouped: boolean;
  branches: string[]; looked: string[]; cause: string;
  plans: PlanId[]; score: Record<string, number[]>; weight: number[]; chosen: PlanId | ""; why: string;
  days: Record<string, number>; planned: boolean; late: string;
  /** サイクルごとに、使っている対策 */
  cycles: PlanId[][]; ran: number; checked: number;
  quiz: Record<number, string>; reflect: string[];
  /** 最初にまちがえた答え。提出用の記録にのせる */
  miss: Record<string, string>;
  /** 見本で埋めた手順 */
  sample: Step[];
}
const KEY = "think-lab-problem-solving";
const fresh = (): State => ({ done: [], watched: false, voices: {}, goal: "", turn: 0, own: [], groups: [{ name: "", ids: [] }, { name: "", ids: [] }, { name: "", ids: [] }], grouped: false, branches: [], looked: [], cause: "", plans: [], score: {}, weight: [1, 1, 1], chosen: "", why: "", days: {}, planned: false, late: "", cycles: [], ran: 0, checked: 0, quiz: {}, reflect: ["", ""], miss: {}, sample: [] });

export const S: State = fresh();
export let restored = false;
try {
  const old = localStorage.getItem(KEY);
  if (old) { Object.assign(S, JSON.parse(old)); restored = S.watched; }
} catch { /* 残せない設定の端末では、毎回はじめから */ }
export const keep = (): void => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 同じ */ } };
export const wipe = (): void => { try { localStorage.removeItem(KEY); } catch { /* 同じ */ } };

export const isDone = (s: Step): boolean => S.done.includes(s);
export const finish = (s: Step): void => { if (!isDone(s)) S.done.push(s); keep(); };
/** 前の手順を直したとき、その答えを使う後の手順をやり直しにする */
export function undo(from: Step): void {
  const at = STEPS.indexOf(from);
  S.done = S.done.filter((s) => STEPS.indexOf(s) < at);
  if (at <= STEPS.indexOf("plan")) { S.days = {}; S.planned = false; S.late = ""; }
  if (at <= STEPS.indexOf("act")) { S.cycles = []; S.ran = 0; S.checked = 0; }
}
export const missing = (s: Step): Step[] => STEPS.slice(0, STEPS.indexOf(s)).filter((x) => !isDone(x));
/** 休んだ人や、記録が消えた人のために、前の手順を見本の答えで埋める */
export function fill(s: Step): void {
  for (const m of missing(s)) {
    if (m === "find") { S.watched = true; for (const v of VOICES) S.voices[v.id] = v.fact; S.goal = "good"; }
    if (m === "storm") S.turn = TALKS.length;
    if (m === "group") { S.groups = SAMPLE_GROUPS.map(([name, ids]) => ({ name, ids: [...ids] })); S.own.forEach((_, i) => S.groups[0].ids.push(`own${i}`)); S.grouped = true; }
    if (m === "tree") { S.branches = ["time", "desk", "rush"]; S.looked = ["time", "desk", "rush"]; S.cause = "pay"; }
    if (m === "pick") { S.plans = ["menu", "money", "reserve"]; S.score = { menu: [2, 3, 3], money: [3, 3, 3], reserve: [3, 2, 2] }; S.chosen = "money"; }
    if (m === "plan") { S.days = { ...GOOD_DAYS }; S.planned = true; S.late = "c"; }
    if (m === "act") { S.cycles = [["money"], ["money", "menu"]]; S.ran = 2; S.checked = 2; }
    S.done.push(m); S.sample.push(m);
  }
  keep();
}
