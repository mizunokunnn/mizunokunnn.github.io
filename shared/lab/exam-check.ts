// 共通テスト演習（exam-practice）の答えを、問題文とは別に計算し直して確かめる。使い方: node exam-check.ts
import { CALC, makeCalc } from "../../exam-practice/src/bank/calc.ts";
import { FIXED } from "../../exam-practice/src/bank/index.ts";
import { ARROW } from "../../exam-practice/src/data.ts";
import { DONE, PROGRAM } from "../../exam-practice/src/program.ts";
import { execute } from "../../exam-practice/src/run.ts";
import { garden, GRID, NAMES, PORTS, REST, SHELF, WEEK } from "../../exam-practice/src/mock1.ts";
import { EVERY as SETS, full, groupsOf, PAPERS } from "../../exam-practice/src/sets.ts";
import { DRINKS, SCORES } from "../../exam-practice/src/stats.ts";
import type { Block } from "../../exam-practice/src/types.ts";

let bad = 0;
const ok = (pass: boolean, name: string, more: unknown = ""): void => { if (!pass) { bad++; console.log("NG", name, more); } };
const answer = (id: string, keys: string): string => { const g = groupsOf(SETS.find((s) => s.id === id)!).find((x) => x.keys === keys); if (!g) throw new Error(`${id} ${keys}`); return g.ans; };
const same = (id: string, keys: string, v: unknown): void => ok(answer(id, keys) === String(v), `${id} ${keys}`, `${answer(id, keys)} / 計算 ${v}`);
const digits = (n: number, d: number): string => n.toFixed(d).replace(".", "");

// 形：分野別の大問は20点、模試は合わせて100点、記号が順番どおりで、本文にも解答欄にも1回ずつ、選択肢の数が合う
for (const s of SETS) {
  const gs = groupsOf(s), keys = gs.map((g) => g.keys).join("");
  ok(s.level === "模試" || full(s) === 20, `${s.id} 配点`);
  ok(keys === "アイウエオカキクケコサシスセソタチツテト".slice(0, keys.length), `${s.id} 記号の順`, keys);
  const texts: string[] = [], opts: { for: string; n: number }[] = [];
  const walk = (b: Block): void => { if (typeof b === "string") texts.push(b); else if ("code" in b) texts.push(...b.code); else if ("opts" in b) { opts.push({ for: b.for, n: b.opts.length }); ok(new Set(b.opts).size === b.opts.length, `${s.id} 同じ選択肢`); } else if ("say" in b) b.say.forEach((x) => texts.push(x[1])); };
  s.lead.forEach(walk); s.qs.forEach((q) => q.body.forEach(walk));
  const used = [...texts.join("").matchAll(/\{([ア-ン]+)\}/g)].map((m) => m[1]).join("");
  ok([...keys].every((k) => used.includes(k)), `${s.id} 本文にない記号`, used);
  for (const g of gs) {
    ok(g.ans.length === g.keys.length, `${s.id} ${g.keys} 桁数`);
    const list = opts.find((o) => o.for.replace("ア〜ウ", "アイウ").replace("サ〜ス", "サシス").split("・").join("").includes(g.keys[0]));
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
// 模試 第1回
for (const p of PAPERS) { ok(p.sets.map(full).join() === "20,15,15,25,25", `${p.id} 配点`, p.sets.map(full)); ok(p.sets.reduce((n, s) => n + s.min, 0) === 60, `${p.id} 時間`); }
const black = (x: string): number => [...x].filter((c) => c === "1").length, cols = GRID.map((_, x) => GRID.map((r) => r[x]).join(""));
const oddRows = GRID.flatMap((r, i) => (black(r) % 2 ? [i + 1] : [])), oddCols = cols.flatMap((r, i) => (black(r) % 2 ? [i + 1] : []));
ok(oddRows.length === 1 && oddCols.length === 1, "ラベルの誤りは1か所"); same("m1-1", "カキ", `${oddRows[0]}${oddCols[0]}`);
const LINKS = ["AB", "BC", "AD", "DE", "EC", "BE"], routes = (at: string, dead: string[], seen = at): number => (at === "C" ? 1 : LINKS.filter((l) => !dead.includes(l) && l.includes(at)).map((l) => l.replace(at, "")).filter((n) => !seen.includes(n) && !dead.includes(n)).reduce((n, x) => n + routes(x, dead, seen + x), 0));
same("m1-1", "ス", routes("A", []));
const cut = [["D", "E"], ["D", "BC"], ["E", "BC"], ["D", "BE"]].map((d) => routes("A", d) === 0); ok(cut.filter(Boolean).length === 1, "セは1つだけ"); same("m1-1", "セ", cut.indexOf(true));
const g20 = garden(20, 60), g28 = garden(28, 60), cycle = (v: number[]): number => { const a = v.flatMap((x, i) => (x === 50 ? [i] : [])); return a[1] - a[0]; }, wet = (v: number[]): number => { const a = v.indexOf(50), n = cycle(v); return v.slice(a, a + n).filter((x, i) => v[a + i + 1] > x).length / n; };
same("m1-2b", "アイ", g20[3]); same("m1-2b", "ウエ", g20[7]); same("m1-2b", "オカ", cycle(g20));
ok(Math.min(...g28.slice(9)) > Math.min(...g20) && Math.abs(wet(g20) - wet(g28)) < 1e-9 && cycle(g28) === 9 && Math.max(...g28) === 50, "m1-2b キ", [wet(g20), wet(g28)]);
const WIDE = [25, 30, 20, 10, 35, 5, 15, 25], byNext: number[][] = [[]], byFirst: number[][] = [], add = (a: number[]): number => a.reduce((x, y) => x + y, 0); let steps7 = 0, at35 = 0;
for (const w of WIDE) { if (add(byNext.at(-1)!) + w > 60) byNext.push([]); byNext.at(-1)!.push(w); if (w === 35) at35 = byNext.length; let k = byFirst.findIndex((d) => add(d) + w <= 60); if (k < 0) k = byFirst.push([]) - 1; byFirst[k].push(w); steps7 += k; }
same("m1-3", "ア", at35); same("m1-3", "イ", byNext.length); same("m1-3", "ウ", 60 - add(byNext[2]));
const rn = execute({ code: SHELF.next, base: 1 }), rf = execute({ code: SHELF.first, base: 1 });
ok(rn.at(-1)!.out[0] === String(byNext.length) && rf.at(-1)!.out[0] === String(byFirst.length) && byFirst.length === 3, "本棚の表示"); same("m1-3", "キ", rn.filter((x) => x.line === 4).length); same("m1-3", "サ", rf.filter((x) => x.line === 6).length); ok(steps7 === 7, "本棚の(07)");
{ const s = SETS.find((x) => x.id === "m1-3")!, body = s.qs.flatMap((q) => q.body);
  for (const [cap, want] of [["図2", SHELF.next], ["図3", SHELF.first]] as const) { const b = body.find((x) => typeof x !== "string" && "code" in x && x.cap?.startsWith(cap)) as { code: string[] };
    ok(b.code.join("\n").replace(/\{([ア-ン])\}/g, (_, k: string) => { const g = groupsOf(s).find((x) => x.keys.includes(k))!, o = body.find((x) => typeof x !== "string" && "opts" in x && x.for.includes(k)) as { opts: string[] }; return o.opts[Number(g.ans[g.keys.indexOf(k)])].replaceAll("`", ""); }) === want.join("\n"), `m1-3 ${cap} 空欄をうめた形`); } }
const px = PORTS.map((p) => p[0]), py = PORTS.map((p) => p[1]), avg = (v: number[]): number => add(v) / v.length, cov = (a: number[], b: number[]): number => a.reduce((n, v, i) => n + (v - avg(a)) * (b[i] - avg(b)), 0);
const slope = cov(px, py) / cov(px, px), icpt = avg(py) - slope * avg(px), rr = cov(px, py) / Math.sqrt(cov(px, px) * cov(py, py));
ok(PORTS.length === 20 && Math.abs(slope + 3) < 1e-9 && Math.abs(icpt - 90) < 1e-9 && rr.toFixed(2) === "-0.93", "図1の回帰直線と相関係数", [slope, icpt, rr]);
ok(PORTS.filter((p) => p[0] <= 10).every((p) => p[1] >= 50), "1km以内は50回以上");
const off = PORTS.map(([x, y]) => y - (90 - 3 * x)), top = off.indexOf(Math.max(...off)); same("m1-4", "オ", Object.values(NAMES).indexOf(NAMES[top])); ok(NAMES[top] === "R" && PORTS[top].join() === "12,72" && PORTS[0][1] === Math.max(...py), "R と P", PORTS[top]);
const so = [...py].sort((a, b) => a - b), half = (a: number, b: number): number => (so[a] + so[b]) / 2; ok([so[0], half(4, 5), half(9, 10), half(14, 15), so[19]].join() === WEEK.join(), "図2の平日", so);
ok(so.filter((v) => v >= 40).length >= 15 && REST[4] - REST[0] > WEEK[4] - WEEK[0], "m1-4 カ"); same("m1-4", "キク", REST[3] + 1.5 * (REST[3] - REST[1])); same("m1-4", "ケコ", 90 - 3 * 12);
// 4択問題：形、数の答え、プログラムの結果
const places = new Map<string, string>();
for (const q of FIXED.values()) {
  ok(q.opts.length === 4 && new Set(q.opts).size === 4 && q.why.length === 3 && q.why.every((w) => w.length > 5) && q.ex.length > 30, `${q.id} 選択肢と解説`);
  ok(!places.has(q.text + q.code), `${q.id} 同じ問題文`, places.get(q.text + q.code)); places.set(q.text + q.code, q.id);
  if (q.n !== undefined) ok(Number(q.opts[0].replace(/,/g, "").match(/-?[\d.]+/)?.[0]) === Math.round(q.n * 1e6) / 1e6, `${q.id} 数`, [q.opts[0], q.n]);
  if (q.run || q.count || q.last || q.line) {
    const steps = execute({ code: q.code!, base: 0 }), out = steps.at(-1)!.out, want = q.opts[0];
    const got = q.count ? `${out.length}回` : q.last ? out.at(-1) : q.line ? `${steps.filter((x) => x.line === q.line! - 1).length}回` : out.join("、");
    ok(got === want, `${q.id} 実行`, [want, got]);
  } else if (q.code) { const c = q.code.map((l) => l.replace("【ア】", q.opts[0].replaceAll("`", ""))); try { execute({ code: c, base: 0 }); } catch (e) { ok(false, `${q.id} 動かない`, (e as Error).message); } }
}
// ここだけ、上と別に確かめる
const outOf = (id: string): string[] => { const q = FIXED.get(id)!; return execute({ code: q.code!.map((l) => l.replace("【ア】", q.opts[0].replaceAll("`", ""))), base: 0 }).at(-1)!.out; };
ok(outOf("prog-10")[0] === "6", "1から20の3の倍数"); ok(outOf("algo-15")[0] === "2", "7の場所"); ok(FIXED.get("comp-13")!.text.includes("2人以上"), "問題の番号");
// 計算ドリル：くり返し作って、形がくずれないことを確かめる。数は問題文から読み取って別に計算する
const nums = (t: string): number[] => [...t.replace(/,(?=\d{3})/g, "").matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const SOLVE: Record<string, (n: number[], t: string) => string | number> = {
  "calc-1": (n) => parseInt(String(n[1]), 2), "calc-2": (n) => n[1].toString(2), "calc-3": (_, t) => parseInt(t.match(/[01]{4} [01]{4}/)![0].replace(" ", ""), 2).toString(16),
  "calc-4": (_, t) => { const [a, b] = t.match(/[01]{4}/g)!; return (parseInt(a, 2) + parseInt(b, 2)).toString(2); }, "calc-5": (n) => { let b = 0; while (2 ** b < n[0]) b++; return b; },
  "calc-6": (n) => n[0] * n[1] * n[3] / 8000, "calc-7": (n, t) => n[0] * n[1] * (t.includes("ステレオ") ? 2 : 1) * n[3] / 8000, "calc-8": (n) => n[1] * n[3] * n[4], "calc-9": (n) => 2 ** (3 * n[0]),
  "calc-10": (n) => n[1] / n[0] * 100, "calc-11": (n) => n[0] * 8 / (n[1] * n[2] / 100), "calc-12": (n) => 2 ** (32 - n[1]) - 2, "calc-13": (n) => { let c = 0; for (let k = n[0]; k; k = Math.floor(k / 2)) c++; return c; },
  "calc-14": (n) => { let x = n[0], g = 0; for (let i = 0; i < n[3]; i++) { g += x; x += n[2]; } return g; }, "calc-15": (n) => Math.ceil(n[0] / n[2]), "calc-16": (n) => mean(n.slice(1)), "calc-17": (n) => med(n.slice(1)),
  "calc-18": (n) => { const s = n[6]; let end = 0, wait = 0; for (const a of n.slice(1, 4)) { const b = Math.max(end, a); wait = b - a; end = b + s; } return wait; }, "calc-19": (n) => n[1] / n[0] * 100,
};
for (const { id } of CALC) for (let k = 0; k < 300; k++) {
  const q = makeCalc(id), want = SOLVE[id](nums(q.text), q.text), got = q.opts[0].replace(/,/g, "").replace(/[^\d.a-f]+$/, "");
  const fine = (typeof want === "string" ? got === want : Math.abs(Number(got) - want) < .051 && Math.abs(q.num! - want) < 1e-6) && new Set(q.opts).size === 4 && !/NaN|undefined|Infinity/.test(JSON.stringify(q));
  if (!fine) { ok(false, id, [q.text, q.opts, want]); break; }
}
console.log(`4択 ${FIXED.size}問、計算ドリル ${CALC.length}種`);
console.log(bad ? `${bad}件の不一致` : `全部一致（${SETS.length}題、解答欄 ${SETS.flatMap(groupsOf).reduce((n, g) => n + g.keys.length, 0)}こ）`);
process.exit(bad ? 1 : 0);
