export interface PyError {
  type: string;
  message: string;
  /** main.py の行番号。分からないときは null */
  line: number | null;
  /** エラーになった行の文字列 */
  source: string;
  traceback: string;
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

export type ToWorker =
  | { type: "init"; wasm: ArrayBuffer; stdlib: ArrayBuffer }
  | RunRequest
  | { type: "input"; value: string };

export type FromWorker =
  | { type: "ready"; version: string }
  | { type: "failed"; message: string }
  | { type: "out"; text: string; err: boolean }
  | { type: "input"; replay: boolean; emitted: number }
  | { type: "flood" }
  | { type: "done"; error: PyError | null };
