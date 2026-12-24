import { DATA } from "./data.ts";
import { MOCK1 } from "./mock1.ts";
import { MOCK2 } from "./mock2.ts";
import { MOCK3 } from "./mock3.ts";
import { MOCK4 } from "./mock4.ts";
import { MOCK5 } from "./mock5.ts";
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
export const PAPERS: { id: string; name: string; sets: ExamSet[] }[] = [MOCK1, MOCK2, MOCK3, MOCK4, MOCK5].map((sets, i) => ({ id: `m${i + 1}`, name: `模試 第${i + 1}回`, sets }));
export const EVERY: ExamSet[] = [...PAPERS.flatMap((p) => p.sets), ...SETS];
/** 分野か模試の名前と、その中の大問 */
export const homeOf = (s: ExamSet): { name: string; sets: ExamSet[] } => [...PAPERS, ...FIELDS].find((f) => f.sets.includes(s))!;
export const groupsOf = (s: ExamSet): Group[] => s.qs.flatMap((q) => q.groups);
export const full = (s: ExamSet): number => groupsOf(s).reduce((n, g) => n + g.pts, 0);
export const CIRCLED = "⓪①②③④⑤⑥⑦⑧⑨";
