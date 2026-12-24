export interface PyError {
  type: string;
  message: string;
  /** main.py の行番号。分からないときは null */
  line: number | null;
  /** エラーになった行の文字列 */
  source: string;
  traceback: string;
}

/** トレース表の1行。変数名は、関数の中のものだけ「関数名:変数名」 */
export interface TraceRow {
  line: number;
  changed: string[];
  values: Record<string, string>;
  /** その行が表示した文字 */
  output: string;
  note: "" | "call" | "loopEnd" | "error";
}

export interface RunRequest {
  type: "run";
  code: string;
  /** 途中で入力を待てないブラウザ用。これまでに入力された値を渡して最初から実行し直す */
  inputs: string[];
  /** やり直しのとき、すでに表示した文字数 */
  skip: number;
  seed: number;
}

/** 課題の判定1回分 */
export interface JudgeTest {
  /** input( ) に順に渡す値 */
  inputs?: string[];
  /** 生徒のコードの中のリストを、この中身に入れかえる */
  given?: Record<string, (number | string)[]>;
  /** 生徒の関数の呼び出し。これがあるときは、表示ではなく返ってきた値を調べる */
  call?: string;
}

export interface JudgeResult {
  output: string;
  error: PyError | null;
  /** 入力が足りない、表示が多すぎる、関数がない */
  problem: "" | "input" | "flood" | "missing";
}

/** 比べた回数。動かなかったときは null */
export interface MeasureResult {
  count: number | null;
}

export type ToWorker =
  | { type: "init"; wasm: ArrayBuffer; stdlib: ArrayBuffer }
  | RunRequest
  | { type: "input"; value: string }
  | { type: "judge"; code: string; test: JudgeTest }
  | { type: "measure"; code: string; test: JudgeTest };

export type FromWorker =
  | { type: "ready"; version: string }
  | { type: "failed"; message: string }
  | { type: "out"; text: string; err: boolean }
  | { type: "input"; replay: boolean; emitted: number }
  | { type: "trace"; row: TraceRow }
  | { type: "traceFull" }
  | { type: "flood" }
  | { type: "done"; error: PyError | null }
  | { type: "judged"; result: JudgeResult }
  | { type: "measured"; result: MeasureResult };
