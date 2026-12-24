export type Value = number | string | null;

export interface Table {
  columns: string[];
  rows: Value[][];
  /** 全部の行数。rowsは多すぎると途中で切る */
  total: number;
}

export interface Answer {
  /** 見本のSQL。結果を比べて判定する */
  sql: string;
  /** 見本と結果が少し変わるが、正解にする書き方 */
  also: string[];
  /** 並び順も合っていないといけないか */
  ordered: boolean;
  /** 表を書きかえる課題で、実行したあとの表を確かめるSQL */
  check?: string;
  /** 先に作っておく、課題だけの表 */
  setup?: string;
}

export type ToWorker =
  | { type: "init"; wasm: ArrayBuffer; data: ArrayBuffer }
  | { type: "run"; sql: string; answer?: Answer }
  | { type: "reset" };

export type FromWorker =
  | { type: "ready" }
  | { type: "failed"; message: string }
  | { type: "reset" }
  | { type: "done"; tables: Table[]; changed: number; edited: boolean; ms: number; verdict?: Verdict }
  | { type: "error"; message: string; tables: Table[]; edited: boolean };

export type Verdict = { ok: true } | { ok: false; reason: string };
