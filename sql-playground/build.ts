// src/ のTypeScriptと data/ のデータを、index.html 1ファイルにまとめる。
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build, type BuildOptions } from "esbuild";
import initSqlJs from "sql.js";

const TABLES = ["都道府県", "買い物", "気候", "推移"];

const SQL = await initSqlJs();
const db = new SQL.Database();
const words = new Set<string>();
for (const table of TABLES) {
  const [header, ...rows] = readFileSync(`data/${table}.csv`, "utf8").trim().split("\n").map((line) => line.split(","));
  const isNumber = header.map((_, i) => rows.every((row) => row[i] !== "" && !Number.isNaN(Number(row[i]))));
  const types = header.map((_, i) => (!isNumber[i] ? "TEXT" : rows.some((row) => row[i].includes(".")) ? "REAL" : "INTEGER"));
  db.run(`CREATE TABLE ${table} (${header.map((name, i) => `${name} ${types[i]}`).join(", ")})`);
  const insert = db.prepare(`INSERT INTO ${table} VALUES (${header.map(() => "?").join(", ")})`);
  for (const row of rows) {
    insert.run(row.map((value, i) => (isNumber[i] ? Number(value) : value)));
    row.forEach((value, i) => isNumber[i] || words.add(value));
  }
  insert.free();
}
db.run("VACUUM");
const data = db.export();
writeFileSync("data/opendata.sqlite", data);

const common: BuildOptions = {
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  legalComments: "none",
  external: ["node:*"],
};

async function bundle(options: BuildOptions): Promise<string> {
  const result = await build({ ...common, ...options });
  return result.outputFiles![0].text;
}

const pack = (content: string | Uint8Array) => gzipSync(content, { level: 9 }).toString("base64");
const main = await bundle({ entryPoints: ["src/main.ts"], define: { __VALUES__: JSON.stringify([...words]) } });
const parts: Record<string, string> = {
  STYLE: readFileSync("src/style.css", "utf8"),
  WORKER: pack(await bundle({ entryPoints: ["src/worker.ts"] })),
  WASM: pack(readFileSync("node_modules/sql.js/dist/sql-wasm-browser.wasm")),
  DATA: pack(data),
  MAIN: main.replaceAll("</script", "<\\/script"),
};

const html = readFileSync("src/template.html", "utf8").replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
  if (!(key in parts)) throw new Error(`テンプレートの ${key} が分かりません`);
  return parts[key];
});
writeFileSync("index.html", html);
console.log(`index.html ${(html.length / 1e6).toFixed(1)} MB、データ ${(data.length / 1e3).toFixed(0)} KB`);
