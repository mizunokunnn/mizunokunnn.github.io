/** 練習用の小さなデータベース。SELECT * FROM 表 WHERE 条件 を本当に読みとって実行する */
export type Row = Record<string, string>;
export type SqlResult = { rows: Row[] } | { error: string };
type Tok = { t: "str" | "num" | "word" | "op"; v: string };

class SqlError extends Error {}

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!, rest = src.slice(i);
    if (/\s/.test(c)) { i++; continue; }
    if (rest.startsWith("--") || c === "#") { const n = src.indexOf("\n", i); if (n < 0) break; i = n; continue; }
    if (rest.startsWith("/*")) { const n = src.indexOf("*/", i + 2); if (n < 0) throw new SqlError("コメント /* が閉じられていません"); i = n + 2; continue; }
    if (c === "'" || c === '"') {
      let v = "", j = i + 1;
      for (;;) {
        if (j >= src.length) throw new SqlError(`文の区切り ${c} が閉じられていません`);
        if (src[j] === c) { if (src[j + 1] === c) { v += c; j += 2; continue; } break; }
        v += src[j++];
      }
      out.push({ t: "str", v }); i = j + 1; continue;
    }
    const m = /^(?:\d+(?:\.\d+)?)/.exec(rest);
    if (m) { out.push({ t: "num", v: m[0] }); i += m[0].length; continue; }
    const w = /^[A-Za-z_][\w.]*/.exec(rest);
    if (w) { out.push({ t: "word", v: w[0] }); i += w[0].length; continue; }
    const o = /^(<>|!=|<=|>=|\|\||&&|[=<>()*;,])/.exec(rest);
    if (o) { out.push({ t: "op", v: o[0] }); i += o[0].length; continue; }
    throw new SqlError(`「${rest.slice(0, 12)}」の近くが読めません`);
  }
  return out;
}

type Val = string | number | boolean;
type Expr = (r: Row) => Val;
const truthy = (v: Val): boolean => (typeof v === "string" ? parseFloat(v) > 0 : !!v);
function same(a: Val, b: Val): boolean {
  if (typeof a === "string" && typeof b === "string") return a === b;
  return (typeof a === "string" ? parseFloat(a) || 0 : Number(a)) === (typeof b === "string" ? parseFloat(b) || 0 : Number(b));
}

export function runSql(src: string, table: string, data: Row[]): SqlResult {
  try {
    const ts = lex(src);
    let p = 0;
    const peek = (): Tok | undefined => ts[p];
    const kw = (k: string): boolean => peek()?.t === "word" && peek()!.v.toUpperCase() === k;
    const op = (...k: string[]): boolean => peek()?.t === "op" && k.includes(peek()!.v);
    const near = (): SqlError => new SqlError(peek() ? `「${peek()!.v}」の近くで、文の形がくずれています` : "文がとちゅうで終わっています");
    const need = (ok: boolean): void => { if (!ok) throw near(); p++; };
    const prim = (): Expr => {
      const t = peek();
      if (!t) throw near();
      if (op("(")) { p++; const e = or(); need(op(")")); return e; }
      if (t.t === "str") { p++; return () => t.v; }
      if (t.t === "num") { p++; return () => Number(t.v); }
      if (t.t === "word") {
        const u = t.v.toUpperCase();
        if (u === "TRUE" || u === "FALSE") { p++; return () => u === "TRUE"; }
        if (["AND", "OR", "WHERE", "FROM", "LIKE", "UNION", "ORDER", "LIMIT"].includes(u)) throw near();
        if (!(t.v in data[0]!)) throw new SqlError(`「${t.v}」という列はありません`);
        p++;
        return (r) => r[t.v]!;
      }
      throw near();
    };
    const cmp = (): Expr => {
      let a = prim();
      for (;;) {
        const l = a;
        if (op("=")) { p++; const b = prim(); a = (r) => same(l(r), b(r)); }
        else if (op("<>", "!=")) { p++; const b = prim(); a = (r) => !same(l(r), b(r)); }
        else if (op("<", ">", "<=", ">=")) {
          const o = peek()!.v; p++; const b = prim();
          a = (r) => { const x = l(r), y = b(r); const c = typeof x === "string" && typeof y === "string" ? (x < y ? -1 : x > y ? 1 : 0) : Math.sign(Number(x) - Number(y)); return o === "<" ? c < 0 : o === ">" ? c > 0 : o === "<=" ? c <= 0 : c >= 0; };
        } else if (kw("LIKE")) {
          p++; const b = prim();
          a = (r) => new RegExp("^" + String(b(r)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i").test(String(l(r)));
        } else return a;
      }
    };
    const not = (): Expr => { if (kw("NOT")) { p++; const e = not(); return (r) => !truthy(e(r)); } return cmp(); };
    const and = (): Expr => { let a = not(); while (kw("AND") || op("&&")) { p++; const l = a, b = not(); a = (r) => truthy(l(r)) && truthy(b(r)); } return a; };
    const or = (): Expr => { let a = and(); while (kw("OR") || op("||")) { p++; const l = a, b = and(); a = (r) => truthy(l(r)) || truthy(b(r)); } return a; };

    need(kw("SELECT")); need(op("*")); need(kw("FROM")); need(kw(table.toUpperCase())); need(kw("WHERE"));
    const cond = or();
    let limit = Infinity;
    if (kw("UNION")) throw new SqlError("この練習用データベースでは UNION は使えません");
    if (kw("ORDER")) { p++; need(kw("BY")); prim(); if (kw("ASC") || kw("DESC")) p++; }
    if (kw("LIMIT")) { p++; const n = peek(); need(n?.t === "num"); limit = Number(n!.v); }
    if (op(";")) { p++; if (peek()) throw new SqlError("一度に実行できる命令は1つだけです"); }
    if (peek()) throw near();
    return { rows: data.filter((r) => truthy(cond(r))).slice(0, limit) };
  } catch (e) {
    if (e instanceof SqlError) return { error: e.message };
    throw e;
  }
}
