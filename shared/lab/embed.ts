// 論理回路メーカーは手で書いた1ファイルなので、提出用の記録と理由の欄（../record.ts、../why.ts）だけをここで埋めこむ。
// 使い方: npm run embed（record.ts か why.ts を直したら動かす）
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const file = new URL("../../logic-maker/index.html", import.meta.url).pathname;
const result = await build({
  stdin: { contents: 'export { openRecord } from "../record.ts"; export { Notes } from "../why.ts";', resolveDir: import.meta.dirname, loader: "ts" },
  bundle: true, minify: true, write: false, format: "iife", globalName: "LAB", target: "es2022", charset: "utf8", legalComments: "none",
});
const script = result.outputFiles[0].text.trim().replaceAll("</script", "<\\/script");
const html = readFileSync(file, "utf8");
const place = /(<script id="lab">)[\s\S]*?(<\/script>)/;
if (!place.test(html)) throw new Error("埋めこむ場所が見つかりません");
writeFileSync(file, html.replace(place, (_, open: string, close: string) => open + script + close));
console.log(`logic-maker に ${Math.round(script.length / 1000)} KB を埋めこみました`);
