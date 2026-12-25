import { disk, fit, strings } from "../../shared/save.ts";
export const KEY = "think-lab-digital-lab";
/** 途中の記録。1KBの決め方、実験の記録、計算の練習、書いた文 */
export const old = fit({ k: 1024, image: [] as unknown[], sound: [] as unknown[], score: {} as Record<string, unknown>, notes: [] as unknown[] }, disk.json(KEY));
/** 答えが変わったら呼ぶ。中身は main.ts が集める */
export const saved = { put: (): void => {} };

/** データ量の表し方。1KBを1024Bとする教科書と1000Bとする教科書があるので、画面の上で切りかえる */
export const unit = { k: old.k === 1000 ? 1000 : 1024 };
export function size(bytes: number): string {
  const b = `${Math.round(bytes).toLocaleString("ja-JP")} B`;
  if (bytes < unit.k) return b;
  const [n, name] = bytes < unit.k ** 2 ? [bytes / unit.k, "KB"] : [bytes / unit.k ** 2, "MB"];
  return `${b}（約 ${n >= 100 ? Math.round(n) : n.toFixed(1)} ${name}）`;
}
/** 実験の記録。提出用の紙に載せる */
export const log: { image: string[]; sound: string[] } = { image: strings(old.image).slice(-8), sound: strings(old.sound).slice(-8) };
export function keep(list: string[], text: string): string {
  if (list[list.length - 1] !== text) list.push(text);
  if (list.length > 8) list.shift();
  saved.put();
  return `記録しました（${list.length}件）。「まとめと提出」に出ます。`;
}
