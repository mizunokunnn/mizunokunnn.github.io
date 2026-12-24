/** 昼休みの売店の列。12時40分から、90人が1つのレジに並ぶ。計算だけで、くじは使わないので毎回同じ結果になる */
export type PlanId = "menu" | "money" | "reserve" | "stagger" | "call" | "window";
export const PEOPLE = 90, GOAL = 20 * 60;
/** 1人にかかる時間（秒） */
export const TIME = { choose: 6, take: 5, pay: 13 };

export interface Person { grade: number; come: number; done: number }
export interface Result { people: Person[]; last: number; longest: number; late: number; each: number }

function comeAt(i: number, on: ReadonlySet<PlanId>): number {
  if (on.has("stagger")) return Math.floor(i / 30) * 360 + (i % 30) * 2;
  if (on.has("call")) return i * 2;
  return i < 72 ? (i * 240) / 72 : 240 + ((i - 72) * 480) / 18;
}
export function run(plans: readonly PlanId[]): Result {
  const on = new Set(plans), free = Array.from({ length: on.has("window") ? 2 : 1 }, () => 0);
  let busy = 0;
  const people = Array.from({ length: PEOPLE }, (_, i): Person => {
    const come = comeAt(i, on);
    const time = on.has("reserve") && i % 2 ? 6 : (on.has("menu") ? 2 : TIME.choose) + TIME.take + (on.has("money") ? 6 : TIME.pay);
    busy += time;
    const w = free.indexOf(Math.min(...free)), done = Math.max(free[w], come) + time;
    free[w] = done;
    return { grade: on.has("stagger") ? Math.floor(i / 30) : (i * 7) % 3, come, done };
  });
  const last = Math.max(...people.map((p) => p.done));
  const longest = Math.max(...people.map((p) => people.filter((q) => q.come <= p.come && q.done > p.come).length));
  return { people, last, longest, late: people.filter((p) => p.done > GOAL).length, each: busy / PEOPLE };
}
/** 12時40分からの秒を、時刻の文字にする（秒は切り上げ） */
export function clock(sec: number): string {
  const m = 12 * 60 + 40 + Math.ceil(sec / 60 - 1e-9);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}
