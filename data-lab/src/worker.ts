import { loadPyodide } from "pyodide";
import createPyodideModule from "pyodide/pyodide.asm.mjs";
import { info } from "pyodide/pyodide-lock.json";
import type { Assets, FromWorker, ToWorker } from "./protocol.ts";
import runner from "./runner.py";

/** 実際には通信しない目印のアドレス。fetchを差し替えて、同梱したデータを返す */
const BASE = "https://python.invalid/";
const HOME = "/home/pyodide/";
/** これ以上表示したら無限ループとみなす文字数 */
const LIMIT = 200_000;

const post = (message: FromWorker) => self.postMessage(message);

let run: (code: string) => string;
let writeFile: (name: string, bytes: Uint8Array) => void;

let buffer = "";
let bufferIsError = false;
let emitted = 0;
let lastFlush = 0;

function flush(): void {
  if (buffer) post({ type: "out", text: buffer, err: bufferIsError });
  buffer = "";
  lastFlush = performance.now();
}

function write(text: string, err: boolean): void {
  if (emitted > LIMIT) return;
  if (err !== bufferIsError) flush();
  bufferIsError = err;
  buffer += text;
  emitted += text.length;
  if (emitted > LIMIT) {
    flush();
    post({ type: "flood" });
  } else if (performance.now() - lastFlush > 40) flush();
}

async function init(assets: Assets, files: [string, Uint8Array][]): Promise<void> {
  self.fetch = async (target) => {
    const url = target instanceof Request ? target.url : String(target);
    if (url === BASE + "pyodide.asm.wasm") return new Response(assets.wasm, { headers: { "Content-Type": "application/wasm" } });
    if (url === BASE + "python_stdlib.zip") return new Response(assets.stdlib);
    throw new TypeError("このページは外部と通信しません");
  };
  const options = { indexURL: BASE, lockFileContents: JSON.stringify({ info, packages: {} }), createPyodideModule };
  const pyodide = await loadPyodide(options as Parameters<typeof loadPyodide>[0]);
  pyodide.registerJsModule("_playground", {
    write,
    flush,
    table: (json: string) => (flush(), post({ type: "table", table: JSON.parse(json) })),
    image: (png: string) => (flush(), post({ type: "image", png })),
  });
  pyodide.unpackArchive(new Uint8Array(assets.packages), "zip", { extractDir: pyodide.runPython("import site; site.getsitepackages()[0]") });
  writeFile = (name, bytes) => pyodide.FS.writeFile(HOME + name, bytes);
  writeFile("font.ttf", new Uint8Array(assets.font));
  writeFile("opendata.sqlite", new Uint8Array(assets.data));
  for (const [name, bytes] of files) writeFile(name, bytes);
  const scope = pyodide.globals.get("dict")();
  pyodide.runPython(runner, { globals: scope, filename: "<playground>" });
  run = scope.get("run");
  post({ type: "ready" });
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const message = event.data;
  const fail = (error: unknown) => post({ type: "failed", message: String(error) });
  if (message.type === "init") init(message.assets, message.files).catch(fail);
  else if (message.type === "file") writeFile(message.name, message.bytes);
  else {
    emitted = 0;
    try {
      const result = run(message.code);
      flush();
      post({ type: "done", error: JSON.parse(result) });
    } catch (error) {
      fail(error);
    }
  }
};
