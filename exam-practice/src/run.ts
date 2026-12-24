/** 共通テストの書き方のプログラムを、1行ずつ動かすための小さな実行器。この教材に出てくる書き方だけが分かる */
import type { Program } from "./types.ts";

type Value = number | string | boolean | Value[];
export interface Step { line: number; vars: Record<string, string>; out: string[]; note: string }
type Node = { line: number; kind: "do"; run: () => void } | { line: number; kind: "for"; name: string; from: string; to: string; by: 1 | -1; body: Node[] } | { line: number; kind: "while"; cond: string; body: Node[] } | { line: number; kind: "if"; arms: { line: number; cond: string | null; body: Node[] }[] };
const TOKEN = /\s*("[^"]*"|\d+|==|!=|<=|>=|[<>+\-*÷%=,()[\]]|[^\s\d"<>=!+\-*÷%,()[\]][^\s"<>=!+\-*÷%,()[\]]*)/gy;
const RANK: Record<string, number> = { or: 1, and: 2, "==": 3, "!=": 3, "<": 3, ">": 3, "<=": 3, ">=": 3, "+": 4, "-": 4, "*": 5, "÷": 5, "%": 5 };

export function execute(p: Program, input = p.inputs?.[0] ?? 0, limit = 500): Step[] {
  const vars = new Map<string, Value>(), out: string[] = [], steps: Step[] = [];
  const lex = (s: string): string[] => { const t: string[] = []; TOKEN.lastIndex = 0; for (let m; TOKEN.lastIndex < s.trimEnd().length && (m = TOKEN.exec(s)); ) t.push(m[1]); return t; };
  const evaluate = (t: string[]): Value => {
    const next = (): string => t.shift() ?? "";
    const list = (end: string): Value[] => { const a: Value[] = []; while (t[0] !== end) { a.push(expr(0)); if (t[0] === ",") next(); } next(); return a; };
    const atom = (): Value => {
      const k = next();
      if (k === "-") return -(atom() as number);
      if (k === "(") { const v = expr(0); next(); return v; }
      if (k === "[") return list("]");
      if (k[0] === '"') return k.slice(1, -1);
      if (/^\d/.test(k)) return Number(k);
      if (k === "【外部からの入力】") return input;
      if (k === "要素数") { next(); return (list(")")[0] as Value[]).length; }
      const v = vars.get(k);
      if (v === undefined) throw new Error(`値がない変数 ${k}`);
      if (t[0] !== "[") return v;
      next();
      const i = expr(0) as number, e = (v as Value[])[i - p.base];
      next();
      if (e === undefined) throw new Error(`配列の外 ${k}[${i}]`);
      return e;
    };
    const expr = (min: number): Value => {
      let a = atom();
      while (t.length && RANK[t[0]] > min) {
        const op = next(), b = expr(RANK[op]), x = a as number, y = b as number;
        a = op === "or" ? a || b : op === "and" ? a && b : op === "==" ? a === b : op === "!=" ? a !== b : op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : op === ">=" ? x >= y : op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : op === "÷" ? Math.floor(x / y) : x % y;
      }
      return a;
    };
    return expr(0);
  };
  const calc = (s: string): Value => evaluate(lex(s));
  const text = (v: Value): string => (Array.isArray(v) ? `[${v.join(", ")}]` : String(v));
  const step = (line: number, note = ""): void => { if (steps.length >= limit) throw new Error("終わらない"); steps.push({ line, vars: Object.fromEntries([...vars].map(([k, v]) => [k, text(v)])), out: [...out], note }); };

  const rows = p.code.map((c, line) => { const m = /^((?:[｜⎿] )*)(.*)$/.exec(c)!; return { line, depth: m[1].length / 2, s: m[2] }; });
  let at = 0;
  const block = (depth: number): Node[] => {
    const list: Node[] = [];
    while (at < rows.length && rows[at].depth === depth) {
      const { line, s } = rows[at];
      if (/^そうで/.test(s)) break;
      at++;
      let m;
      if ((m = /^(\S+) を (.+) から (.+) まで 1 ずつ(増やし|減らし)ながら繰り返す:$/.exec(s))) list.push({ line, kind: "for", name: m[1], from: m[2], to: m[3], by: m[4] === "増やし" ? 1 : -1, body: block(depth + 1) });
      else if ((m = /^(.+) の間繰り返す:$/.exec(s))) list.push({ line, kind: "while", cond: m[1], body: block(depth + 1) });
      else if ((m = /^もし (.+) ならば:$/.exec(s))) {
        const arms: { line: number; cond: string | null; body: Node[] }[] = [{ line, cond: m[1], body: block(depth + 1) }];
        while (at < rows.length && rows[at].depth === depth && /^そうで/.test(rows[at].s)) { const r = rows[at++], c = /^そうでなくもし (.+) ならば:$/.exec(r.s); arms.push({ line: r.line, cond: c ? c[1] : null, body: block(depth + 1) }); }
        list.push({ line, kind: "if", arms });
      } else if ((m = /^表示する\((.*)\)$/.exec(s))) { const inner = m[1]; list.push({ line, kind: "do", run: () => { out.push((evaluate(lex(`[${inner}]`)) as Value[]).map(text).join("")); } }); }
      else if (/^\S+(?: [-+] \d+\])? = /.test(s)) list.push({ line, kind: "do", run: () => { const t = lex(s); while (t.length) { const name = t.shift()!; let i = -1; if (t[0] === "[") { t.shift(); i = (evaluate(t) as number) - p.base; t.shift(); } t.shift(); const v = evaluate(t); if (i < 0) vars.set(name, v); else (vars.get(name) as Value[])[i] = v; if (t[0] === ",") t.shift(); } } });
      else throw new Error(`読めない行 ${s}`);
    }
    return list;
  };
  const run = (list: Node[]): void => {
    for (const n of list) {
      if (n.kind === "do") { n.run(); step(n.line); }
      else if (n.kind === "for") { const to = calc(n.to) as number; for (let i = calc(n.from) as number; n.by > 0 ? i <= to : i >= to; i += n.by) { vars.set(n.name, i); step(n.line, `${n.name} が${i}の回`); run(n.body); } }
      else if (n.kind === "while") for (;;) { const yes = calc(n.cond); step(n.line, yes ? "条件に合うので、繰り返す" : "条件に合わないので、繰り返しを終える"); if (!yes) break; run(n.body); }
      else for (const a of n.arms) { const yes = a.cond === null || calc(a.cond); step(a.line, a.cond === null ? "どれにも合わないので、ここへ来る" : yes ? "条件に合う" : "条件に合わない"); if (yes) { run(a.body); break; } }
    }
  };
  const tree = block(0);
  if (at < rows.length) throw new Error(`字下げがおかしい行 ${at + 1}`);
  run(tree);
  return steps;
}
