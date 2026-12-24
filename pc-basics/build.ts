/** src/ を1つの index.html にまとめる。フォントは使う文字だけにしぼって埋めこむ（要 fonttools, brotli） */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
/** BIZ UDPGothic（SIL OFL、google/fonts から） */
const fonts = process.env.FONT_DIR ?? join(here, "fonts");
const read = (f: string): string => readFileSync(join(here, "src", f), "utf8");
const js = await build({ entryPoints: [join(here, "src/main.ts")], bundle: true, minify: true, write: false, target: "es2022", charset: "utf8" });
const code = js.outputFiles[0]!.text.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
const kana = Array.from({ length: 0x3100 - 0x3040 }, (_, i) => String.fromCodePoint(0x3040 + i)).join("");
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i)).join("");
const tmp = mkdtempSync(join(tmpdir(), "font-"));
const all = [...new Set(code + read("template.html") + kana + ascii)].join("");
const face = (file: string, weight: number): string => {
  const list = join(tmp, "chars.txt"), out = join(tmp, "out.woff2");
  writeFileSync(list, all);
  execFileSync("pyftsubset", [join(fonts, file), `--text-file=${list}`, "--flavor=woff2", `--output-file=${out}`]);
  return `@font-face{font-family:"BIZP";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(out).toString("base64")}) format("woff2")}`;
};
const css = [face("BIZUDPGothic-Regular.ttf", 400), face("BIZUDPGothic-Bold.ttf", 700), read("style.css")].join("\n");
const html = read("template.html").replace("/*CSS*/", () => css).replace("/*JS*/", () => code);
writeFileSync(join(here, "index.html"), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB`);
