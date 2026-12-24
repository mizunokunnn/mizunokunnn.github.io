import { ACCOUNTS, inTerm, type Account } from "../../shared/accounts.ts";
import { list1 } from "./questions1.ts";
import { list2 } from "./questions2.ts";
import { list3 } from "./questions3.ts";
import { makeRand, type Doc, type Line, type Q } from "./types.ts";

export type Term = "old" | "new";
export const TOPICS = [
  { id: "cash", name: "現金と預金", sub: "過不足、小口現金、預金" },
  { id: "goods", name: "商品売買", sub: "仕入、売上、返品、内金" },
  { id: "credit", name: "掛けと貸倒れ", sub: "売掛金、電子記録債権" },
  { id: "bills", name: "約束手形", sub: "受取手形、支払手形" },
  { id: "cogs", name: "売上原価", sub: "売るたびに振り替える方法" },
  { id: "fixed", name: "固定資産", sub: "買う、直す、売る、借りる" },
  { id: "loans", name: "貸し借りと仮の勘定", sub: "貸付金、仮払金、未払金" },
  { id: "costs", name: "給料と経費", sub: "預り金、税、日々の費用" },
  { id: "tax", name: "消費税と法人税", sub: "仮払い、仮受け、納付" },
  { id: "equity", name: "株式会社の純資産", sub: "株式、配当、損益の振替" },
  { id: "closing", name: "決算の仕訳", sub: "決算整理と再振替" },
  { id: "docs", name: "書類を読む", sub: "請求書や明細から仕訳" },
  { id: "fix", name: "まちがいを直す", sub: "訂正仕訳" },
] as const;
export const ALL: Q[] = [...list1, ...list2, ...list3];
export const pool = (term: Term, topic?: string): Q[] => ALL.filter((q) => (q.scope === "both" || q.scope === term) && (!topic || q.topic === topic));
export const accounts: Map<string, Account> = new Map(ACCOUNTS.map((a) => [a.name, a]));

export interface Task { q: Q; t: string; doc?: Doc; dr: Line[]; cr: Line[]; choices: string[]; p: string }
export const shuffle = <T>(a: readonly T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; }
  return b;
};
/** 毎回ちがう数字で1問つくる */
export const deal = (q: Q, term: Term): Task => {
  const m = q.make(makeRand()), whole = (l: Line[]): Line[] => l.map(([n, v]) => [n, Math.round(v)]);
  const wrong = m.x.split(" ").filter((n) => inTerm(accounts.get(n)!, term));
  return { q, t: m.t, ...(m.doc ? { doc: m.doc } : {}), dr: whole(m.dr), cr: whole(m.cr), p: m.p, choices: shuffle([...new Set([...m.dr, ...m.cr].map((l) => l[0]).concat(wrong))]) };
};
/** 本番の第1問と同じ15問。単元がかたよらないように選ぶ */
export const matchSet = (term: Term): Q[] => {
  const plan: string[] = ["cash", "goods", "goods", "credit", "credit", term === "old" ? "bills" : "cogs", "fixed", "fixed", "loans", "loans", "costs", "tax", Math.random() < 0.5 ? "equity" : "fix", "closing", "docs"];
  const used = new Set<string>();
  return plan.map((t) => { const q = shuffle(pool(term, t)).find((c) => !used.has(c.id))!; used.add(q.id); return q; });
};
