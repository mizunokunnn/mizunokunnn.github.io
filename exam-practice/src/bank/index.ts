import type { Item, Raw } from "../types.ts";
import { CALC, makeCalc } from "./calc.ts";
import { MORE } from "./more.ts";
import { info, law, sec } from "./unit1.ts";
import { design, digit, media } from "./unit2.ts";
import { algo, comp, prog, sim } from "./unit3.ts";
import { crypt, db, net, stat } from "./unit4.ts";

interface Cat { id: string; name: string; raw: Raw[] }
const BASE: { name: string; cats: Cat[] }[] = [
  { name: "情報社会の問題解決", cats: [{ id: "info", name: "情報と問題解決", raw: info }, { id: "law", name: "法律と権利", raw: law }, { id: "sec", name: "情報セキュリティ", raw: sec }] },
  { name: "コミュニケーションと情報デザイン", cats: [{ id: "design", name: "情報デザイン", raw: design }, { id: "digit", name: "2進数と文字", raw: digit }, { id: "media", name: "音・画像・圧縮", raw: media }] },
  { name: "コンピュータとプログラミング", cats: [{ id: "comp", name: "コンピュータと論理回路", raw: comp }, { id: "prog", name: "プログラムを読む", raw: prog }, { id: "algo", name: "配列とアルゴリズム", raw: algo }, { id: "sim", name: "シミュレーション", raw: sim }] },
  { name: "ネットワークとデータの活用", cats: [{ id: "net", name: "ネットワーク", raw: net }, { id: "crypt", name: "暗号と安全な通信", raw: crypt }, { id: "db", name: "データベース", raw: db }, { id: "stat", name: "統計とデータ分析", raw: stat }] },
];
export const UNITS = BASE.map((u) => ({ ...u, cats: u.cats.map((c) => ({ ...c, raw: [...c.raw, ...MORE[c.id]] })) }));
/** 計算ドリルは単元をまたぐので、別の分野にする */
export const CATS: { id: string; name: string; ids: string[] }[] = [...UNITS.flatMap((u) => u.cats.map((c) => ({ id: c.id, name: c.name, ids: c.raw.map((_, i) => `${c.id}-${i + 1}`) }))), { id: "calc", name: "計算ドリル", ids: CALC.map((c) => c.id) }];
export const FIXED = new Map<string, Item>(UNITS.flatMap((u) => u.cats.flatMap((c) => c.raw.map(([text, right, wrong, ex, why, extra], i): [string, Item] => [`${c.id}-${i + 1}`, { ...extra, id: `${c.id}-${i + 1}`, cat: c.id, text, opts: [right, ...wrong], ex, why }]))));
export const ALL = CATS.flatMap((c) => c.ids);
/** 計算ドリルは、よぶたびに数が変わる */
export const item = (id: string): Item => FIXED.get(id) ?? makeCalc(id);
export const catOf = (id: string): (typeof CATS)[number] => CATS.find((c) => c.id === id.split("-")[0])!;
export const label = (id: string): string => (id.startsWith("calc") ? `${CALC.find((c) => c.id === id)!.name}（数が毎回変わる）` : FIXED.get(id)!.text);
