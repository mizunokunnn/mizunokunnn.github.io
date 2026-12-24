/** 模試を書くための短い書き方 */
import type { Block, Group } from "./types.ts";

/** 1つの採点。more は、選択肢の数か、順不同（any）や16進（hex）の指定 */
export const g = (keys: string, ans: string, pts: number, skill: string, hint: string, more: number | Partial<Group> = {}): Group => ({ keys, ans, pts, skill, hint, ...(typeof more === "number" ? { opts: more } : more) });
export const pick = (name: string, ...opts: string[]): Block => ({ for: name, opts });
/** 決まった種から作る0以上1未満の乱数。いつ開いても同じ図になる */
export function dice(seed: number): () => number { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
