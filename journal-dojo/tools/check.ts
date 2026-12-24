/** 全問を何度も作り、仕訳として成り立っているか、勘定科目の一覧にあるかを確かめる */
import { ALL, TOPICS, accounts, deal, matchSet, pool } from "../src/bank.ts";
import { diagnose, isRight, reason, total } from "../src/judge.ts";
import { makeRand } from "../src/types.ts";

const bad = new Set<string>();
for (const q of ALL) for (let i = 0; i < 300; i++) {
  const m = q.make(makeRand()), used = [...m.dr, ...m.cr], names = used.map((l) => l[0]), x = m.x.split(" ");
  const no = (why: string): void => { bad.add(`${q.id}: ${why}`); };
  if (used.some(([, v]) => v <= 0 || Math.abs(v - Math.round(v)) > 1e-6)) no("金額が整数でない");
  if (Math.abs(total(m.dr) - total(m.cr)) > 1e-6) no("貸借が合わない");
  for (const s of [m.dr, m.cr]) if (new Set(s.map((l) => l[0])).size !== s.length) no("同じ側に同じ科目");
  for (const n of [...names, ...x]) if (!accounts.has(n)) no(`一覧にない科目 ${n}`);
  if (x.some((n) => names.includes(n))) no("まちがいの選択肢に正解がある");
  if (/NaN|undefined|\.\d/.test(JSON.stringify([m.t, m.p, m.doc]))) no("文の数字がおかしい");
  for (const n of names) { const s = accounts.get(n)?.term; if (s && s !== "both" && s !== q.scope) no(`出題時期が合わない ${n}`); }
  if (!TOPICS.some((t) => t.id === q.topic)) no("単元がない");
  for (const term of ["old", "new"] as const) {
    if (q.scope !== "both" && q.scope !== term) continue;
    const t = deal(q, term);
    if (!isRight(t, { dr: [...t.dr].reverse(), cr: t.cr })) no("正解が正解にならない");
    if (isRight(t, { dr: t.cr, cr: t.dr })) no("逆でも正解になる");
    if (t.choices.length < 5 || t.choices.length > 9) no(`選択肢が${t.choices.length}個`);
    if (!diagnose(t, { dr: [[t.choices[0]!, 1]], cr: [] }).length) no("助言が出ない");
    t.dr.forEach((l) => reason(l[0], "借方"));
  }
}
if (new Set(ALL.map((q) => q.id)).size !== ALL.length) bad.add("idが重なっている");
for (const term of ["old", "new"] as const) for (let i = 0; i < 200; i++) if (new Set(matchSet(term).map((q) => q.id)).size !== 15) bad.add("試合の問題が重なる");
if (bad.size) { console.error([...bad].join("\n")); process.exit(1); }
console.log(`全${ALL.length}問 OK（2027年3月まで ${pool("old").length}問、4月から ${pool("new").length}問）`);
