/** 組み立てた図、クリアの記録、ふり返り。保存できない端末では、開いている間だけ覚える */
import { disk } from "../../shared/save.ts";
export const KEY = "flow-studio";
export const read = <T>(key: string, other: T): T => (disk.json(`${KEY}:${key}`) as T | null) ?? other;
export const write = (key: string, value: unknown): void => disk.put(`${KEY}:${key}`, value);
