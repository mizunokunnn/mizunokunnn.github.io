import type { PyError } from "../../python-playground/src/protocol.ts";

export type { PyError };

export interface Grid {
  index: string[];
  indexName: string;
  columns: string[];
  rows: (number | string | null)[][];
  total: number;
}

export interface Assets {
  wasm: ArrayBuffer;
  stdlib: ArrayBuffer;
  packages: ArrayBuffer;
  font: ArrayBuffer;
  data: ArrayBuffer;
}

export type ToWorker =
  | { type: "init"; assets: Assets; files: [string, Uint8Array][] }
  | { type: "run"; code: string }
  | { type: "file"; name: string; bytes: Uint8Array };

export type FromWorker =
  | { type: "ready" }
  | { type: "failed"; message: string }
  | { type: "out"; text: string; err: boolean }
  | { type: "table"; table: Grid }
  | { type: "image"; png: string }
  | { type: "flood" }
  | { type: "done"; error: PyError | null };
