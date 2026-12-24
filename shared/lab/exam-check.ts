// 共通テスト演習（exam-practice）の答えを、問題文とは別に計算し直して確かめる。使い方: node exam-check.ts
import { ARROW } from "../../exam-practice/src/data.ts";
import { DONE, PROGRAM } from "../../exam-practice/src/program.ts";
import { execute } from "../../exam-practice/src/run.ts";
import { groupsOf, SETS } from "../../exam-practice/src/sets.ts";
import { DRINKS, SCORES } from "../../exam-practice/src/stats.ts";
import type { Block } from "../../exam-practice/src/types.ts";

let bad = 0;
const ok = (pass: boolean, name: string, more: unknown = ""): void => { if (!pass) { bad++; console.log("NG", name, more); } };
const answer = (id: string, keys: string): string => { const g = groupsOf(SETS.find((s) => s.id === id)!).find((x) => x.keys === keys); if (!g) throw new Error(`${id} ${keys}`); return g.ans; };
const same = (id: string, keys: string, v: unknown): void => ok(answer(id, keys) === String(v), `${id} ${keys}`, `${answer(id, keys)} / 計算 ${v}`);
const digits = (n: number, d: number): string => n.toFixed(d).replace(".", "");

// 形：20点満点、記号が順番どおりで、本文にも解答欄にも1回ずつ、選択肢の数が合う
for (const s of SETS) {
  const gs = groupsOf(s), keys = gs.map((g) => g.keys).join("");
  ok(gs.reduce((n, g) => n + g.pts, 0) === 20, `${s.id} 配点`);
  ok(keys === "アイウエオカキクケコサシスセソ".slice(0, keys.length), `${s.id} 記号の順`, keys);
  const texts: string[] = [], opts: { for: string; n: number }[] = [];
  const walk = (b: Block): void => { if (typeof b === "string") texts.push(b); else if ("code" in b) texts.push(...b.code); else if ("opts" in b) { opts.push({ for: b.for, n: b.opts.length }); ok(new Set(b.opts).size === b.opts.length, `${s.id} 同じ選択肢`); } else if ("say" in b) b.say.forEach((x) => texts.push(x[1])); };
  s.lead.forEach(walk); s.qs.forEach((q) => q.body.forEach(walk));
  const used = [...texts.join("").matchAll(/\{([ア-ン]+)\}/g)].map((m) => m[1]).join("");
  ok([...keys].every((k) => used.includes(k)), `${s.id} 本文にない記号`, used);
  for (const g of gs) {
    ok(g.ans.length === g.keys.length, `${s.id} ${g.keys} 桁数`);
    const list = opts.find((o) => o.for.replace("ア〜ウ", "アイウ").replace("サ〜ス", "サシス").includes(g.keys[0]));
    ok(g.opts ? list?.n === g.opts && [...g.ans].every((a) => Number(a) < g.opts!) : !list, `${s.id} ${g.keys} 選択肢`, JSON.stringify(list));
  }
}
// データ量
same("data-1", "ア", 24 / 8); same("data-1", "イウエ", digits((1200 * 800 * 3) / 1e6, 2)); same("data-1", "キ", Math.log2(256));
same("data-2", "ウエオ", digits((48000 * 2 * 2 * 300) / 1e6, 1)); same("data-2", "キクケ", digits((1.8 / 14.4) * 100, 1));
const fits = [[48000, 16, 1], [24000, 16, 1], [24000, 8, 2], [12000, 16, 2]].map(([f, b, c]) => f > 16000 && 2 ** b === 65536 && (f * b * c * 300) / 8 <= 20e6);
ok(fits.filter(Boolean).length === 1, "data-2 カは1つだけ"); same("data-2", "カ", fits.indexOf(true));
const hex = ARROW.map((r) => parseInt(r, 2).toString(16).padStart(4, "0")), rle = (r: string): number => 1 + 4 * r.match(/0+|1+/g)!.length;
ok(ARROW.length === 8 && ARROW.every((r) => r.length === 16) && hex[0] === "0030" && hex[1].startsWith("00") && hex[2].startsWith("fff"), "data-3 図", hex);
same("data-3", "アイ", hex[1].slice(2)); same("data-3", "ウ", hex[2][3]); same("data-3", "エオ", (16 * 8) / 8); same("data-3", "カキ", digits((16 * 600) / 1000, 1));
const all = ARROW.reduce((n, r) => n + rle(r), 0);
same("data-3", "ク", rle(ARROW[2])); same("data-3", "ケコ", all); same("data-3", "サシス", digits((all / 128) * 100, 1));
const one = "1".repeat(16), zero = "0".repeat(16), mix = "10".repeat(8), looks = [Array(8).fill(one), Array(8).fill("1".repeat(8) + "0".repeat(8)), [one, one, ...Array(6).fill(zero)], Array(8).fill(mix)].map((b: string[]) => b.reduce((n, r) => n + rle(r), 0) > 128);
ok(looks.filter(Boolean).length === 1, "data-3 セは1つだけ"); same("data-3", "セ", looks.indexOf(true));
// プログラム：実際に動かす
const bread = execute({ code: DONE.bread, base: 0 });
ok(bread.at(-1)!.out[0] === `残り${answer("program-1", "エオ")}個、売り切れ${answer("program-1", "カ")}種類`, "program-1 表示", bread.at(-1)!.out);
const moved = [...DONE.bread.slice(0, 6), "｜ ⎿ urikire = urikire + 1", '⎿ 表示する("残り", kei)'], m = execute({ code: moved, base: 0 }).at(-1)!;
same("program-1", "キ", m.out.length); ok(m.out[2] === `残り${answer("program-1", "ク")}`, "program-1 ク", m.out);
const walked = execute({ code: DONE.walk, base: 1 });
same("program-2", "エ", walked.at(-1)!.out[0]); same("program-2", "オ", walked.filter((x) => x.vars.i === "7").at(-1)!.vars.renzoku); same("program-2", "カ", walked.filter((x) => x.line === 8).length);
same("program-2", "ク", execute({ code: DONE.walk.map((l) => l.replace(">= 8000", "> 8000")), base: 1 }).at(-1)!.out[0]);
const starts = ["i", "i - 1", "i - renzoku", "i - renzoku + 1"].map((e) => execute({ code: [...DONE.walk.slice(0, 9).map((l, i) => (i === 8 ? "｜ ｜ ｜ saichou = renzoku" : l)), `｜ ｜ ⎿ hajime = ${e}`, ...DONE.walk.slice(9)], base: 1 }).at(-1)!.vars.hajime);
ok(starts.filter((x) => x === "4").length === 1, "program-2 キは1つだけ", starts); same("program-2", "キ", starts.indexOf("4"));
const find = (n: number) => execute({ code: DONE.search, base: 0 }, n), f163 = find(163), f150 = find(150);
const nakas = f163.filter((x) => x.line === 5).map((x) => x.vars.naka);
same("program-3", "エオ", nakas[1]); same("program-3", "カ", f163.at(-1)!.vars.kaisuu); ok(f163.at(-1)!.vars.basho === "10", "163の場所"); same("program-3", "キ", f150.at(-1)!.vars.hidari); ok(f150.at(-1)!.vars.basho === "-1", "150はない");
ok(f150.filter((x) => x.line === 5).map((x) => x.vars.naka).join() === "7,11,9,8", "150の動き");
let endless = false; try { execute({ code: DONE.search.map((l) => l.replace("naka + 1", "naka")), base: 0 }, 191); } catch (e) { endless = (e as Error).message === "終わらない"; }
ok(endless, "program-3 クは終わらない");
let most = 0; for (let q = 0; q < 1000; q++) { let l = 0, r = 999, c = 0; while (l <= r) { const n = (l + r) >> 1; c++; if (n === q) break; if (n < q) l = n + 1; else r = n - 1; } most = Math.max(most, c); } same("program-3", "ケコ", most);
// 空欄を正しい答えでうめると、解説で動かすプログラムと同じになる
for (const s of PROGRAM) {
  const code = (s.lead.find((b) => typeof b !== "string" && "code" in b) as { code: string[] }).code.join("\n");
  const filled = code.replace(/\{([ア-ン])\}/g, (_, k: string) => { const g = groupsOf(s).find((x) => x.keys.includes(k))!, a = g.ans[g.keys.indexOf(k)]; if (!g.opts) return a; const o = s.qs.flatMap((q) => q.body).find((b) => typeof b !== "string" && "opts" in b && b.for.includes(k)) as { opts: string[] }; return o.opts[Number(a)].replaceAll("`", ""); });
  ok(Object.values(DONE).some((d) => d.join("\n") === filled), `${s.id} 空欄をうめた形`, filled);
}
// ネットワーク
same("network-1", "カキク", 2 ** 8 - 1); same("network-2", "ア", 32 - 26); same("network-2", "イウ", 2 ** 6 - 2); same("network-2", "オカキ", 130 & ~63);
same("network-2", "エ", ["10.70", "10.50", "11.20", "10.130"].findIndex((x) => { const [a, b] = x.split(".").map(Number); return a === 10 && (b & ~63) === (20 & ~63); }));
same("network-2", "クケ", (40 * 30 * 8) / (1000 * .6));
same("network-3", "アイ", Math.ceil(12500 / 1000)); same("network-3", "ウエオ", Math.ceil(12500 / 1000) * 40);
const ones = (x: string): number => [...x].filter((c) => c === "1").length, odd = ["11001100", "10110100", "01110110", "11111111"].map((x) => ones(x) % 2 === 1);
same("network-3", "ク", ones("1011001") % 2); ok(odd.filter(Boolean).length === 1, "network-3 ケは1つだけ"); same("network-3", "ケ", odd.indexOf(true));
// 統計
const sort = (a: number[]): number[] => [...a].sort((x, y) => x - y), mean = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length, med = (a: number[]): number => { const b = sort(a), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const sorted = sort(SCORES), five = [sorted[0], med(sorted.slice(0, 5)), med(sorted), med(sorted.slice(6)), sorted[10]];
same("stats-1", "ア", mean(SCORES)); same("stats-1", "イ", med(SCORES)); same("stats-1", "オ", five[3] - five[1]); ok(five.join() === "1,4,7,8,9", "箱ひげ図", five);
ok(SCORES.filter((x) => x === 7).length === 3 && [...new Set(SCORES)].every((v) => v === 7 || SCORES.filter((x) => x === v).length < 3), "最頻値");
ok(mean([...SCORES, 10]) > 6 && med([...SCORES, 10]) === 7, "1人増えたとき");
const fit = (p: number[][]): number[] => { const mx = mean(p.map((q) => q[0])), my = mean(p.map((q) => q[1])), sum = (f: (q: number[]) => number): number => p.reduce((n, q) => n + f(q), 0), xy = sum(([x, y]) => (x - mx) * (y - my)), xx = sum(([x]) => (x - mx) ** 2), yy = sum(([, y]) => (y - my) ** 2); return [xy / Math.sqrt(xx * yy), xy / xx, my - (xy / xx) * mx]; };
const [r, a, b] = fit(DRINKS.slice(0, 12)), [r13] = fit(DRINKS);
ok(r.toFixed(2) === "0.97" && Math.abs(a - 4) < 1e-9 && Math.abs(b + 50) < 1e-9 && r13.toFixed(2) === "0.74", "回帰直線と相関係数", [r, a, b, r13]); same("stats-2", "イウ", 4 * 30 - 50);
same("stats-3", "アイ", (54 / 90) * 100); same("stats-3", "ウエ", (24 / 60) * 100); same("stats-3", "オカ", (78 / 150) * 100);
console.log(bad ? `${bad}件の不一致` : `全部一致（${SETS.length}題、解答欄 ${SETS.flatMap(groupsOf).reduce((n, g) => n + g.keys.length, 0)}こ）`);
process.exit(bad ? 1 : 0);
