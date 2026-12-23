/** src/ を1つの index.html にまとめる。フォントは使う文字だけにしぼって埋めこむ（要 fonttools, brotli） */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
/** BIZ UDPGothic / BIZ UDGothic / Dela Gothic One（どれも SIL OFL、google/fonts から） */
const fonts = process.env.FONT_DIR ?? join(here, "fonts");
const read = (f: string): string => readFileSync(join(here, "src", f), "utf8");
const js = await build({ entryPoints: [join(here, "src/main.ts")], bundle: true, minify: true, write: false, target: "es2022", charset: "utf8" });
const code = js.outputFiles[0]!.text.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
const kana = Array.from({ length: 0x3100 - 0x3040 }, (_, i) => String.fromCodePoint(0x3040 + i)).join("");
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i)).join("");
const tmp = mkdtempSync(join(tmpdir(), "font-"));
const face = (name: string, file: string, weight: number, text: string): string => {
  const list = join(tmp, "chars.txt"), out = join(tmp, "out.woff2");
  writeFileSync(list, text);
  execFileSync("pyftsubset", [join(fonts, file), `--text-file=${list}`, "--flavor=woff2", `--output-file=${out}`]);
  return `@font-face{font-family:"${name}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(out).toString("base64")}) format("woff2")}`;
};
const all = [...new Set(code + read("template.html") + kana + ascii)].join("");
const names = [...read("main.ts"), ...["m1", "m2", "m3", "m4", "m5", "m6"].flatMap((m) => /name: "([^"]+)", client/.exec(read(`missions/${m}.ts`))![1]!)].join("");
const css = [face("BIZP", "BIZUDPGothic-Regular.ttf", 400, all), face("BIZP", "BIZUDPGothic-Bold.ttf", 700, all), face("BIZM", "BIZUDGothic-Regular.ttf", 400, all), face("Dela", "DelaGothicOne-Regular.ttf", 400, names)].join("\n") + "\n" + read("style.css");
const html = read("template.html").replace("/*CSS*/", () => css).replace("/*JS*/", () => code);
writeFileSync(join(here, "index.html"), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB`);
