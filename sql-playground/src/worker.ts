import type { Database, SqlJsStatic } from "sql.js";
import initSqlJs from "sql.js/dist/sql-wasm-browser.js";
import { judge } from "./judge.ts";
import type { Answer, FromWorker, Table, ToWorker, Value, Verdict } from "./protocol.ts";

/** 画面に渡す行数の上限 */
const LIMIT = 5000;

const post = (message: FromWorker) => self.postMessage(message);

let SQL: SqlJsStatic;
let original: Uint8Array;
let db: Database;
let edited = false;

const open = (): Database => new SQL.Database(original);

const isWrite = (sql: string) => /^\s*(insert|update|delete|replace|create|drop|alter)\b/i.test(sql.replace(/--.*|\/\*[\s\S]*?\*\//g, ""));

/** 1文ずつ実行する。途中でエラーになっても、それまでの結果は tables に残る */
function execute(target: Database, sql: string, tables: Table[]): { changed: number; wrote: boolean } {
  let changed = 0;
  let wrote = false;
  for (const statement of target.iterateStatements(sql)) {
    const columns = statement.getColumnNames();
    const writes = isWrite(statement.getSQL());
    const rows: Value[][] = [];
    let total = 0;
    while (statement.step()) {
      if (total++ < LIMIT) rows.push(statement.get() as Value[]);
    }
    if (columns.length) tables.push({ columns, rows, total });
    if (writes) {
      wrote = true;
      if (!/^\s*(create|drop|alter)/i.test(statement.getSQL())) changed += target.getRowsModified();
    }
  }
  return { changed, wrote };
}

/** 判定は、生徒が書きかえた表に左右されないよう、最初の状態のデータで行う */
function check(sql: string, answer: Answer): Verdict {
  const first = compare(sql, answer, answer.sql);
  if (first.ok) return first;
  return answer.also.some((other) => compare(sql, answer, other).ok) ? { ok: true } : first;
}

function compare(sql: string, answer: Answer, sample: string): Verdict {
  const mine = open();
  const model = open();
  try {
    const got: Table[] = [];
    const want: Table[] = [];
    if (answer.setup) for (const target of [mine, model]) target.exec(answer.setup);
    execute(mine, sql, got);
    execute(model, sample, want);
    if (answer.check) {
      got.length = want.length = 0;
      execute(mine, answer.check, got);
      execute(model, answer.check, want);
      const verdict = judge(got.at(-1), want.at(-1)!, answer.ordered);
      return verdict.ok ? verdict : { ok: false, reason: "表の中身が、まだお題どおりになっていません。" };
    }
    return judge(got.at(-1), want.at(-1)!, answer.ordered);
  } finally {
    mine.close();
    model.close();
  }
}

function run(sql: string, answer?: Answer): void {
  const tables: Table[] = [];
  const began = performance.now();
  try {
    if (answer?.setup) db.exec(answer.setup);
    const { changed, wrote } = execute(db, sql, tables);
    edited ||= wrote;
    const ms = performance.now() - began;
    post({ type: "done", tables, changed, edited, ms, verdict: answer && check(sql, answer) });
  } catch (error) {
    edited ||= isWrite(sql);
    post({ type: "error", message: error instanceof Error ? error.message : String(error), tables, edited });
  }
}

self.onmessage = async (event: MessageEvent<ToWorker>) => {
  const message = event.data;
  if (message.type === "init") {
    try {
      SQL = await initSqlJs({ wasmBinary: message.wasm });
      original = new Uint8Array(message.data);
      db = open();
      post({ type: "ready" });
    } catch (error) {
      post({ type: "failed", message: String(error) });
    }
  } else if (message.type === "reset") {
    db.close();
    db = open();
    edited = false;
    post({ type: "reset" });
  } else {
    run(message.sql, message.answer);
  }
};
