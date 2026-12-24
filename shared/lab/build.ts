// 5つの教材の src/ を、それぞれの index.html 1ファイルにまとめる。
// 使い方: npm run build（全部） / npm run build -- mail-check（1つだけ）
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const APPS: Record<string, { title: string; csp?: string }> = {
  "mail-check": { title: "詐欺メール判定チャレンジ" },
  "ai-words": { title: "生成AIのしくみ体験" },
  "digital-lab": { title: "デジタル化の実験室" },
  "web-studio": { title: "Webページ工房" },
  "cipher-lab": { title: "暗号の工房" },
};
const only = process.argv.slice(2);
const root = new URL("../../", import.meta.url).pathname;

for (const [name, app] of Object.entries(APPS)) {
  if (only.length && !only.includes(name)) continue;
  const result = await build({
    entryPoints: [`${root}${name}/src/main.ts`],
    bundle: true, minify: true, write: false, format: "iife", target: "es2022", charset: "utf8", legalComments: "none",
    nodePaths: [`${root}shared/lab/node_modules`],
  });
  const script = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
  const style = readFileSync(`${root}shared/lab/lab.css`, "utf8") + readFileSync(`${root}${name}/src/style.css`, "utf8");
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<!-- 外部との通信をブラウザ側で禁止する設定。必要なものは全部このファイルに入っていて、読み込みも送信もしない。 -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${app.title}</title>
<!-- 自動で作られるファイル。直すときは src/ を直して、shared/lab で npm run build -->
<style>${style}</style>
</head>
<body>
<header><h1>${app.title}</h1><div class="tools" id="tools"></div></header>
<main id="app"></main>
<script>${script}</script>
</body>
</html>
`;
  writeFileSync(`${root}${name}/index.html`, html);
  console.log(name, `${Math.round(html.length / 1000)} KB`);
}
