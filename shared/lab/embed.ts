// 論理回路メーカーは手で書いた1ファイルなので、提出用の記録、理由の欄、セーブ（../record.ts、../why.ts、../grade.ts、../save.ts）だけをここで埋めこむ。
// デジタ島ぐらしもビルドがないので、セーブの部品を digita-island/js/save.js に、提出用の記録と評価欄を js/record.js に書き出す。
// 使い方: npm run embed（record.ts、why.ts、grade.ts、save.ts のどれかを直したら動かす）
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const file = new URL("../../logic-maker/index.html", import.meta.url).pathname;
async function pack(contents: string, globalName: string): Promise<string> {
  const result = await build({
    stdin: { contents, resolveDir: import.meta.dirname, loader: "ts" },
    bundle: true, minify: true, write: false, format: "iife", globalName, target: "es2022", charset: "utf8", legalComments: "none",
  });
  return result.outputFiles[0].text.trim();
}
const script = (await pack('export { openRecord } from "../record.ts"; export { Notes } from "../why.ts"; export { keepSheet, taskSheet, tried } from "../grade.ts"; export { disk, keyed, mount } from "../save.ts";', "LAB")).replaceAll("</script", "<\\/script");
const html = readFileSync(file, "utf8");
const place = /(<script id="lab">)[\s\S]*?(<\/script>)/;
if (!place.test(html)) throw new Error("埋めこむ場所が見つかりません");
writeFileSync(file, html.replace(place, (_, open: string, close: string) => open + script + close));
console.log(`logic-maker に ${Math.round(script.length / 1000)} KB を埋めこみました`);
writeFileSync(new URL("../../digita-island/js/save.js", import.meta.url).pathname, `// shared/save.ts から作ったファイル。直すときは shared/lab で npm run embed\n${await pack('export { arrived, auto, disk, keyed, mount } from "../save.ts";', "SAVE")}\n`);
writeFileSync(new URL("../../digita-island/js/record.js", import.meta.url).pathname, `// shared/record.ts と shared/grade.ts から作ったファイル。直すときは shared/lab で npm run embed\n${await pack('export { openRecord } from "../record.ts"; export { did, withSheet } from "../grade.ts";', "RECORD")}\n`);
