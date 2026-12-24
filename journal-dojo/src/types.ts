export type Line = [account: string, amount: number];
/** old＝2027年3月までの範囲だけ、new＝2027年4月からの範囲だけ、both＝どちらでも出る */
export type Scope = "old" | "new" | "both";
export interface Doc { title: string; from: string; rows: [string, string][]; total?: [string, string]; note?: string }
export interface Made { t: string; dr: Line[]; cr: Line[]; /** まちがいの選択肢 */ x: string; /** 考え方のポイント */ p: string; doc?: Doc }
export interface Q { id: string; topic: string; scope: Scope; make: (r: Rand) => Made }
export interface Rand {
  /** lo以上hi以下で、step刻みの数 */
  n: (lo: number, hi: number, step: number) => number;
  pick: <T>(a: readonly T[]) => T;
  shop: () => string;
}
export const yen = (n: number): string => `¥${n.toLocaleString("ja-JP")}`;
export const makeRand = (f: () => number = Math.random): Rand => {
  const pick = <T>(a: readonly T[]): T => a[Math.floor(f() * a.length)]!;
  return {
    pick,
    n: (lo, hi, step) => lo + step * Math.floor(f() * (Math.floor((hi - lo) / step) + 1)),
    shop: () => pick(["青葉商店", "港屋商店", "みどり商事", "星野商店", "北川商店", "若竹商事", "つばめ堂"]),
  };
};
