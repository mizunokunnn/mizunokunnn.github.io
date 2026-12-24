import { DATA } from "./data.ts";
import { MOCK1 } from "./mock1.ts";
import { NETWORK } from "./network.ts";
import { PROGRAM } from "./program.ts";
import { STATS } from "./stats.ts";
import type { ExamSet, FieldId, Group } from "./types.ts";

export const FIELDS: { id: FieldId; name: string; sets: ExamSet[] }[] = [
  { id: "data", name: "データ量", sets: DATA },
  { id: "program", name: "プログラム", sets: PROGRAM },
  { id: "network", name: "ネットワーク", sets: NETWORK },
  { id: "stats", name: "統計", sets: STATS },
];
export const SETS: ExamSet[] = FIELDS.flatMap((f) => f.sets);
/** 共通テストに似せた模試。大問4つで100点 */
export const PAPERS: { id: string; name: string; sets: ExamSet[] }[] = [{ id: "m1", name: "模試 第1回", sets: MOCK1 }];
export const EVERY: ExamSet[] = [...PAPERS.flatMap((p) => p.sets), ...SETS];
/** 分野か模試の名前と、その中の大問 */
export const homeOf = (s: ExamSet): { name: string; sets: ExamSet[] } => [...PAPERS, ...FIELDS].find((f) => f.sets.includes(s))!;
export const groupsOf = (s: ExamSet): Group[] => s.qs.flatMap((q) => q.groups);
export const full = (s: ExamSet): number => groupsOf(s).reduce((n, g) => n + g.pts, 0);
export const CIRCLED = "⓪①②③④⑤⑥⑦⑧⑨";
