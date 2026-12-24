/** src/ を1つの index.html にまとめる */
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname;
const read = (f: string): string => readFileSync(join(here, "src", f), "utf8");
const js = await build({ entryPoints: [join(here, "src/main.ts")], bundle: true, minify: true, write: false, format: "iife", target: "es2022", charset: "utf8" });
const code = js.outputFiles[0]!.text.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
const html = read("template.html").replace("/*CSS*/", () => read("style.css")).replace("/*JS*/", () => code);
writeFileSync(join(here, "index.html"), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB`);
