/** 問題の原稿の点検。全部の科目に場面があるか、選択肢が正しい科目名で、その時期の試験に出るものか */
import { ACCOUNTS, inTerm } from "../../shared/accounts.ts";
import { SCENES } from "../src/scenes.ts";

const bad: string[] = [], by = new Map(ACCOUNTS.map((a) => [a.name, a]));
if (by.size !== ACCOUNTS.length) bad.push("科目名が重なっている");
for (const a of ACCOUNTS) if (SCENES.filter((s) => s.name === a.name).length !== 1) bad.push(`${a.name}：場面が1つではない`);
for (const s of SCENES) {
  const a = by.get(s.name);
  if (!a) { bad.push(`${s.name}：一覧にない`); continue; }
  if (s.wrong.length !== 3 || new Set([s.name, ...s.wrong]).size !== 4) bad.push(`${s.name}：選択肢が4つにならない`);
  if (s.text.split("**").length !== 3) bad.push(`${s.name}：太字が1か所ではない`);
  for (const w of s.wrong) {
    const b = by.get(w);
    if (!b) bad.push(`${s.name}：選択肢「${w}」が一覧にない`);
    else for (const t of ["old", "new"] as const) if (inTerm(a, t) && !inTerm(b, t)) bad.push(`${s.name}：選択肢「${w}」は${t}の範囲外`);
  }
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${ACCOUNTS.length}科目、${SCENES.length}場面、問題なし`);
