import { loadPyodide } from "pyodide";
import createPyodideModule from "pyodide/pyodide.asm.mjs";
import { info } from "pyodide/pyodide-lock.json";
import runner from "./runner.py";
import tracer from "./tracer.py";
import type { FromWorker, JudgeTest, RunRequest, ToWorker } from "./protocol.ts";

/** 実際には通信しない目印のアドレス。fetchを差し替えて、同梱したデータを返す */
const BASE = "https://python.invalid/";
/** これ以上表示したら無限ループとみなす文字数 */
const LIMIT = 200_000;

type Run = (code: string, inputs: string, seed: number) => Promise<string>;

const post = (message: FromWorker) => self.postMessage(message);

let run: Run | undefined;
let measure: ((code: string, test: string) => string) | undefined;
let judge: ((code: string, test: string) => string) | undefined;
let answer: ((value: string) => void) | undefined;

let buffer = "";
let bufferIsError = false;
let emitted = 0;
let skip = 0;
let lastFlush = 0;
let flooded = false;

function flush(): void {
  if (buffer) post({ type: "out", text: buffer, err: bufferIsError });
  buffer = "";
  lastFlush = performance.now();
}

function write(text: string, err: boolean): void {
  if (flooded) return;
  const hidden = Math.min(text.length, Math.max(0, skip - emitted));
  emitted += text.length;
  text = text.slice(hidden);
  if (err !== bufferIsError) flush();
  bufferIsError = err;
  buffer += text;
  if (emitted > LIMIT) {
    flush();
    flooded = true;
    post({ type: "flood" });
  } else if (emitted < 2000 || performance.now() - lastFlush > 40) {
    flush();
  }
}

function ask(): Promise<string> {
  return new Promise((resolve) => {
    answer = resolve;
    post({ type: "input", replay: false, emitted });
  });
}

async function init(wasm: ArrayBuffer, stdlib: ArrayBuffer): Promise<void> {
  self.fetch = async (target) => {
    const url = target instanceof Request ? target.url : String(target);
    if (url === BASE + "pyodide.asm.wasm") {
      return new Response(wasm, { headers: { "Content-Type": "application/wasm" } });
    }
    if (url === BASE + "python_stdlib.zip") return new Response(stdlib);
    throw new TypeError("このページは外部と通信しません");
  };
  const options = {
    indexURL: BASE,
    lockFileContents: JSON.stringify({ info, packages: {} }),
    createPyodideModule,
  };
  const pyodide = await loadPyodide(options as Parameters<typeof loadPyodide>[0]);
  pyodide.registerJsModule("_playground", {
    write,
    flush,
    ask,
    trace: (row: string) => post({ type: "trace", row: JSON.parse(row) }),
    traceFull: () => post({ type: "traceFull" }),
  });
  pyodide.FS.writeFile("/home/pyodide/_tracer.py", tracer);
  const scope = pyodide.globals.get("dict")();
  pyodide.runPython(runner, { globals: scope, filename: "<playground>" });
  const pyRun = scope.get("run");
  judge = scope.get("judge");
  measure = scope.get("measure");
  // 途中で入力を待つ機能がないブラウザでは、ふつうに呼び出す（入力のたびに最初からやり直す）
  const canWait = await pyRun.callPromising("", "[]", 0).then(() => true, () => false);
  run = async (code, inputs, seed) =>
    canWait ? pyRun.callPromising(code, inputs, seed) : pyRun(code, inputs, seed);
  post({ type: "ready", version: pyodide.runPython("import sys; sys.version.split()[0]") });
}

async function start(request: RunRequest): Promise<void> {
  emitted = 0;
  skip = request.skip;
  flooded = false;
  const result = await run!(request.code, JSON.stringify(request.inputs), request.seed);
  flush();
  if (result === "input") post({ type: "input", replay: true, emitted });
  else post({ type: "done", error: JSON.parse(result) });
}

function judgeOne(code: string, test: JudgeTest): void {
  post({ type: "judged", result: JSON.parse(judge!(code, JSON.stringify(test))) });
}

function measureOne(code: string, test: JudgeTest): void {
  post({ type: "measured", result: JSON.parse(measure!(code, JSON.stringify(test))) });
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const message = event.data;
  const fail = (error: unknown) => post({ type: "failed", message: String(error) });
  if (message.type === "init") init(message.wasm, message.stdlib).catch(fail);
  else if (message.type === "run") start(message).catch(fail);
  else if (message.type === "judge") judgeOne(message.code, message.test);
  else if (message.type === "measure") measureOne(message.code, message.test);
  else answer?.(message.value);
};
