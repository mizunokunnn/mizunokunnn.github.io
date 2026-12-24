import { DATA } from "./data.ts";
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
export const groupsOf = (s: ExamSet): Group[] => s.qs.flatMap((q) => q.groups);
export const full = (s: ExamSet): number => groupsOf(s).reduce((n, g) => n + g.pts, 0);
export const CIRCLED = "⓪①②③④⑤⑥⑦⑧⑨";
