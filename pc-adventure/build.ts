/** src/ を1つの index.html にまとめる。フォントは使う文字だけにしぼって埋めこむ（要 fonttools） */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
const fonts = process.env.FONT_DIR ?? join(here, "../digita-island/fonts");
const read = (f: string): string => readFileSync(join(here, "src", f), "utf8");
// せりふや区切りが変わったら、古い「つづき」は章のはじめからになるように、中身から版の番号を作る
const hash = createHash("sha256");
for (const f of readdirSync(join(here, "src")).sort()) if (/^(ch|games|quiz|ui)/.test(f)) hash.update(read(f));
const define = { BUILD: JSON.stringify(hash.digest("hex").slice(0, 12)) };
const js = await build({ define, entryPoints: [join(here, "src/main.ts")], bundle: true, minify: true, write: false, target: "es2022", charset: "utf8" });
const code = js.outputFiles[0]!.text.replaceAll("</script", "<\\/script");
const kana = Array.from({ length: 0x3100 - 0x3040 }, (_, i) => String.fromCodePoint(0x3040 + i)).join("");
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i)).join("");
const chars = [...new Set(code + read("template.html") + kana + ascii)].join("");
const tmp = mkdtempSync(join(tmpdir(), "font-"));
writeFileSync(join(tmp, "chars.txt"), chars);
const faces = ["main", "more"].map((n) => {
  const out = join(tmp, `${n}.woff2`);
  execFileSync("pyftsubset", [join(fonts, `rounded-700-${n}.woff2`), `--text-file=${join(tmp, "chars.txt")}`, "--flavor=woff2", `--output-file=${out}`]);
  return `@font-face{font-family:"MPR${n === "main" ? "" : "2"}";font-weight:700;src:url(data:font/woff2;base64,${readFileSync(out).toString("base64")}) format("woff2")}`;
}).join("\n");
const css = faces + "\n" + read("style.css").replace('"MPR",', '"MPR","MPR2",');
const html = read("template.html").replace("/*CSS*/", () => css).replace("/*JS*/", () => code);
writeFileSync(join(here, "index.html"), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB`);
