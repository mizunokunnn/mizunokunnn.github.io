// src/ とPython本体、pandasなど、データを、index.html 1ファイルにまとめる。
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build, type BuildOptions } from "esbuild";

const pyodide = "node_modules/pyodide/";
const common: BuildOptions = {
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  legalComments: "none",
  loader: { ".py": "text" },
};

async function bundle(options: BuildOptions): Promise<string> {
  const result = await build({ ...common, ...options });
  return result.outputFiles![0].text;
}

const worker = await bundle({
  entryPoints: ["src/worker.ts"],
  define: { "import.meta.url": '"https://python.invalid/pyodide.asm.mjs"' },
  external: ["node:*"],
});
const main = await bundle({ entryPoints: ["src/main.ts"], define: { __VALUES__: "[]" } });

const pack = (data: string | Buffer) => gzipSync(data, { level: 9 }).toString("base64");
const parts: Record<string, string> = {
  STYLE: readFileSync("src/style.css", "utf8") + readFileSync("../sql-playground/src/er.css", "utf8") + readFileSync("../shared/why.css", "utf8"),
  WORKER: pack(worker),
  WASM: pack(readFileSync(pyodide + "pyodide.asm.wasm")),
  STDLIB: pack(readFileSync(pyodide + "python_stdlib.zip")),
  PACKAGES: pack(readFileSync("vendor/packages.zip")),
  FONT: pack(readFileSync("vendor/BIZUDPGothic-subset.ttf")),
  DATA: pack(readFileSync("../sql-playground/data/opendata.sqlite")),
  MAIN: main.replaceAll("</script", "<\\/script"),
};

const html = readFileSync("src/template.html", "utf8").replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
  if (!(key in parts)) throw new Error(`テンプレートの ${key} が分かりません`);
  return parts[key];
});
writeFileSync("index.html", html);
console.log(`index.html ${(html.length / 1e6).toFixed(1)} MB`);
