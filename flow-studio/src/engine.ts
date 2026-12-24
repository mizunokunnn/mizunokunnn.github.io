/** フローチャートの中身（箱の木）と、それを1つずつ動かすしくみ */
export type Vars = Record<string, number>;
/** v は変数、w は舞台のようす、out は表示したもの */
export interface State<W = unknown> { v: Vars; w: W; out: string[] }
export type Kind = "act" | "io" | "if" | "loop";
export interface Part<W = unknown> {
  id: string; kind: Kind;
  /** 箱に書く文。| は折り返す所 */
  label: string;
  do?: (s: State<W>) => void; test?: (s: State<W>) => boolean;
  /** 回数を決めた反復 */
  times?: number;
  /** 使える枚数。書かなければ1枚 */
  max?: number;
  /** 値が変わる変数 */
  sets?: string;
  py?: string;
}
export interface Node { part: string; args?: string[]; yes?: Node[]; no?: Node[]; body?: Node[] }
export type Resolve = (n: Node) => Part;
export interface Step { node: Node; part: Part; /** 判断と反復の答え */ result?: boolean; vars: Vars; out?: string }

/** 途中で続けられなくなったとき。文はそのまま画面に出す */
export class Stop extends Error { /** 止まった箱 */ node?: Node }
export const KIND: Record<Kind, string> = { act: "処理", io: "入出力", if: "判断", loop: "反復" };
export const LIMIT = 500;
export const flat = (t: string): string => t.replaceAll("|", "");
export const kids = (n: Node): Node[][] => [n.yes, n.no, n.body].filter((x) => x !== undefined);
export function* walk(list: Node[]): Generator<Node> { for (const n of list) { yield n; for (const k of kids(n)) yield* walk(k); } }
/** 値を入れる前の変数を使おうとしたら止める */
export const vars = (first: Vars = {}): Vars => new Proxy({ ...first }, {
  get: (t, k) => { if (typeof k === "string" && !(k in t)) throw new Stop(`「${k}」に、まだ値が入っていません。先に最初の値を決めよう。`); return t[k as string]; },
});

export function* run(list: Node[], find: Resolve, s: State): Generator<Step, void> {
  let count = 0;
  const step = (node: Node, part: Part, result?: boolean, out?: string): Step => {
    if (++count > LIMIT) throw new Stop(`${LIMIT}回動かしても終わりません。くり返しから出られるか、条件と、くり返しの中を見直そう。`);
    return { node, part, result, vars: { ...s.v }, out };
  };
  const at = <T>(n: Node, f: () => T): T => { try { return f(); } catch (e) { if (e instanceof Stop) e.node ??= n; throw e; } };
  function* seq(nodes: Node[]): Generator<Step, void> {
    for (const n of nodes) {
      const p = find(n);
      if (p.kind === "if") { const r = at(n, () => p.test!(s)); yield step(n, p, r); yield* seq((r ? n.yes : n.no) ?? []); }
      else if (p.kind === "loop") for (let i = 0; ; i++) {
        const r = p.times === undefined ? at(n, () => p.test!(s)) : i < p.times;
        yield step(n, p, r);
        if (!r) break;
        yield* seq(n.body ?? []);
      }
      else { const had = s.out.length; at(n, () => p.do!(s)); yield step(n, p, undefined, s.out.slice(had).join("\n") || undefined); }
    }
  }
  yield* seq(list);
}
/** 動きを見せずに最後まで動かす */
export function finish(list: Node[], find: Resolve, s: State): string | null {
  try { for (const _ of run(list, find, s)) void _; return null; } catch (e) { if (e instanceof Stop) return e.message; throw e; }
}

/** 同じ流れをPythonで書いたもの */
export function python(list: Node[], find: Resolve, pad = ""): string {
  const block = (l: Node[] = []): string => python(l, find, `${pad}    `) || `${pad}    pass\n`;
  return list.map((n) => {
    const p = find(n);
    if (p.kind === "if") return n.yes?.length || !n.no?.length ? `${pad}if ${p.py}:\n${block(n.yes)}${n.no?.length ? `${pad}else:\n${block(n.no)}` : ""}` : `${pad}if not (${p.py}):\n${block(n.no)}`;
    if (p.kind === "loop") return `${pad}${p.times === undefined ? `while ${p.py}` : `for _ in range(${p.times})`}:\n${block(n.body)}`;
    return `${p.py!.split("\n").map((l) => pad + l).join("\n")}\n`;
  }).join("");
}
