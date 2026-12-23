/** ターミナルの中身。ファイルの木と、よく使う命令、| によるつなぎを動かす */
export type Dir = { [name: string]: string | Dir };
export type Cmd = (args: string[], input: string[] | null, sh: Shell) => string[];
export class ShellError extends Error {}

const need = (v: string | undefined, how: string): string => { if (!v) throw new ShellError(`使い方: ${how}`); return v; };

export class Shell {
  cwd: string[] = [];
  history: string[] = [];
  constructor(public root: Dir, public extra: Record<string, Cmd> = {}, public extraHelp: [string, string][] = []) {}

  private resolve(path: string): string[] {
    const at = path.startsWith("/") || path.startsWith("~") ? [] : [...this.cwd];
    for (const s of path.replace(/^~/, "").split("/")) {
      if (!s || s === ".") continue;
      if (s === "..") at.pop(); else at.push(s);
    }
    return at;
  }
  private node(at: string[]): string | Dir | undefined {
    let n: string | Dir | undefined = this.root;
    for (const s of at) { if (typeof n !== "object" || !Object.hasOwn(n, s)) return undefined; n = n[s]; }
    return n;
  }
  read(path: string): string[] {
    const n = this.node(this.resolve(path));
    if (n === undefined) throw new ShellError(`${path}: そのようなファイルはありません（ls で名前を確かめよう）`);
    if (typeof n === "object") throw new ShellError(`${path}: これはフォルダです（cd ${path} で中に入れます）`);
    return n.replace(/\n$/, "").split("\n");
  }
  private input(path: string | undefined, input: string[] | null, how: string): string[] {
    if (path) return this.read(path);
    if (input) return input;
    throw new ShellError(`使い方: ${how}`);
  }
  get prompt(): string { return "~" + this.cwd.map((s) => "/" + s).join(""); }

  private cmds: Record<string, Cmd> = {
    help: () => [...HELP, ...this.extraHelp].map(([a, b]) => a + " ".repeat(Math.max(1, 26 - [...a].reduce((n, c) => n + (c > "~" ? 2 : 1), 0))) + b),
    pwd: () => ["/" + this.cwd.join("/")],
    whoami: () => ["whitehat"],
    echo: (a) => [a.join(" ")],
    ls: (a) => {
      const path = a.find((x) => !x.startsWith("-"));
      const n = this.node(path ? this.resolve(path) : this.cwd);
      if (n === undefined) throw new ShellError(`${path}: 見つかりません`);
      return typeof n === "string" ? [path!] : [Object.entries(n).map(([k, v]) => (typeof v === "object" ? k + "/" : k)).join("   ")];
    },
    cd: (a) => {
      const at = this.resolve(a[0] ?? "~"), n = this.node(at);
      if (n === undefined) throw new ShellError(`${a[0]}: そのようなフォルダはありません`);
      if (typeof n === "string") throw new ShellError(`${a[0]}: フォルダではありません（cat ${a[0]} で中身を読めます）`);
      this.cwd = at;
      return [];
    },
    cat: (a, i) => (a.length ? a.flatMap((f) => this.read(f)) : this.input(undefined, i, "cat ファイル名")),
    head: (a, i) => slice(a, i, (n, f) => this.input(f, i, "head -n 5 ファイル名").slice(0, n)),
    tail: (a, i) => slice(a, i, (n, f) => this.input(f, i, "tail -n 5 ファイル名").slice(-n)),
    grep: (a, i) => {
      const flags = a.filter((x) => /^-[a-z]+$/.test(x)).join(""), rest = a.filter((x) => !/^-[a-z]+$/.test(x));
      const word = need(rest[0], "grep さがす文字 ファイル名"), ic = flags.includes("i"), low = (s: string): string => (ic ? s.toLowerCase() : s);
      const hit = this.input(rest[1], i, "grep さがす文字 ファイル名").filter((l) => low(l).includes(low(word)) !== flags.includes("v"));
      return flags.includes("c") ? [String(hit.length)] : hit;
    },
    sort: (a, i) => {
      const flags = a.filter((x) => x.startsWith("-")).join(""), l = [...this.input(a.find((x) => !x.startsWith("-")), i, "sort ファイル名")];
      l.sort(flags.includes("n") ? (x, y) => (parseFloat(x) || 0) - (parseFloat(y) || 0) : undefined);
      return flags.includes("r") ? l.reverse() : l;
    },
    uniq: (a, i) => {
      const out: [number, string][] = [];
      for (const l of this.input(a.find((x) => !x.startsWith("-")), i, "uniq -c")) { const t = out.at(-1); if (t && t[1] === l) t[0]++; else out.push([1, l]); }
      return out.map(([n, l]) => (a.includes("-c") ? `${String(n).padStart(4)} ${l}` : l));
    },
    wc: (a, i) => [`${this.input(a.find((x) => !x.startsWith("-")), i, "wc -l ファイル名").length} 行`],
    cut: (a, i) => {
      const how = "cut -d ' ' -f 2 ファイル名";
      let d = "\t", f = 0, file: string | undefined;
      for (let k = 0; k < a.length; k++) {
        const x = a[k]!;
        if (x.startsWith("-d")) d = x.slice(2) || (a[++k] ?? "\t");
        else if (x.startsWith("-f")) f = parseInt(x.slice(2) || (a[++k] ?? ""), 10);
        else file = x;
      }
      if (!f) throw new ShellError(`使い方: ${how}`);
      return this.input(file, i, how).map((l) => l.split(d)[f - 1] ?? "");
    },
  };

  run(line: string): { out: string[]; error?: string; clear?: boolean } {
    this.history.push(line);
    try {
      let input: string[] | null = null;
      for (const words of split(line)) {
        const [name, ...args] = words;
        if (!name) throw new ShellError("| の前か後ろに、命令がありません");
        if (name === "clear") return { out: [], clear: true };
        const table = { ...this.cmds, ...this.extra };
        if (!Object.hasOwn(table, name)) throw new ShellError(`${name}: その命令はありません（help で一覧が出ます）`);
        input = table[name]!(args, input, this);
      }
      const out = input ?? [];
      return { out: out.length > 400 ? [...out.slice(0, 400), `……（あと ${out.length - 400} 行。grep や head でしぼれます）`] : out };
    } catch (e) {
      if (e instanceof ShellError) return { out: [], error: e.message };
      throw e;
    }
  }

  /** Tabキーの補完 */
  complete(line: string): string {
    const m = /(\S*)$/.exec(line)!, word = m[1]!, first = !/\S\s/.test(line.replace(/.*\|/, "").trimStart() + "");
    const cut = word.lastIndexOf("/") + 1, n = this.node(this.resolve(word.slice(0, cut) || "."));
    const files = typeof n === "object" ? Object.entries(n).map(([k, v]) => (typeof v === "object" ? k + "/" : k)) : [];
    const pool = first ? Object.keys({ ...this.cmds, ...this.extra, clear: 0 }) : files;
    const hit = pool.filter((k) => k.startsWith(first ? word : word.slice(cut)));
    if (!hit.length) return line;
    let pre = hit[0]!;
    for (const k of hit) while (!k.startsWith(pre)) pre = pre.slice(0, -1);
    return line.slice(0, line.length - word.length) + (first ? "" : word.slice(0, cut)) + pre + (hit.length === 1 && !pre.endsWith("/") ? " " : "");
  }
}

function slice(a: string[], _i: string[] | null, go: (n: number, f?: string) => string[]): string[] {
  let n = 10, f: string | undefined;
  for (let k = 0; k < a.length; k++) {
    if (a[k] === "-n") n = parseInt(a[++k] ?? "", 10) || 10;
    else if (/^-n?\d+$/.test(a[k]!)) n = parseInt(a[k]!.replace(/\D/g, ""), 10);
    else f = a[k];
  }
  return go(n, f);
}
function split(line: string): string[][] {
  const out: string[][] = [[]];
  let cur = "", q = "", has = false;
  const push = (): void => { if (has) out.at(-1)!.push(cur); cur = ""; has = false; };
  for (const c of line) {
    if (q) { if (c === q) q = ""; else cur += c; }
    else if (c === "'" || c === '"') { q = c; has = true; }
    else if (c === "|") { push(); out.push([]); }
    else if (/\s/.test(c)) push();
    else { cur += c; has = true; }
  }
  if (q) throw new ShellError(`引用符 ${q} が閉じられていません`);
  push();
  return out;
}
const HELP: [string, string][] = [
  ["ls", "ファイルの一覧を見る"],
  ["cd フォルダ名", "フォルダに入る（cd .. で戻る）"],
  ["cat ファイル名", "中身を全部見る"],
  ["head -n 5 ファイル名", "はじめの5行だけ見る"],
  ["grep 文字 ファイル名", "その文字がある行だけ取り出す"],
  ["cut -d ' ' -f 2", "空白で区切って2番目だけ取り出す"],
  ["sort / sort -nr", "並べかえる / 数の大きい順"],
  ["uniq -c", "続く同じ行をまとめて数える"],
  ["wc -l", "行数を数える"],
  ["命令 | 命令", "前の結果を、次の命令にわたす"],
  ["clear", "画面を消す"],
];
