// 5つの教材の src/ を、それぞれの index.html 1ファイルにまとめる。
// 使い方: npm run build（全部） / npm run build -- mail-check（1つだけ）
// 丸い書体は、使う文字だけにしぼって埋めこむ（要 pip install fonttools brotli）
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";

const APPS: Record<string, { title: string; /** プレイグラウンドと同じ見た目。丸い書体と lab.css を使わない */ plain?: true; /** kit.ts の部品を使う */ kit?: true; /** 書体を埋めこまず、端末の書体で出す */ bare?: true }> = {
  "mail-check": { title: "詐欺メール判定チャレンジ" },
  "ai-words": { title: "生成AIのしくみ体験" },
  "digital-lab": { title: "デジタル化の実験室" },
  "web-studio": { title: "Webページ工房", plain: true },
  "cipher-lab": { title: "暗号の工房" },
  "data-cleaning": { title: "データの大そうじ" },
  "problem-solving": { title: "売店の行列をなくせ！" },
  "exam-practice": { title: "情報Ⅰ 問題道場", bare: true },
  "design-fix": { title: "ダメなデザイン改善チャレンジ" },
  "flow-studio": { title: "フローチャート工房" },
  "rights-court": { title: "SNSトラブル裁判所", kit: true },
  "media-check": { title: "うわさの出どころをさがせ！", kit: true },
};
const only = process.argv.slice(2);
const root = new URL("../../", import.meta.url).pathname;

const kana = Array.from({ length: 0x3100 - 0x3040 }, (_, i) => String.fromCodePoint(0x3040 + i)).join(""), ascii = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i)).join("");
function fonts(text: string): string {
  const tmp = mkdtempSync(join(tmpdir(), "font-"));
  writeFileSync(join(tmp, "chars.txt"), [...new Set(text + kana + ascii)].join(""));
  return [400, 800].flatMap((w) => ["main", "more"].map((n) => {
    const out = join(tmp, `${w}${n}.woff2`);
    execFileSync("pyftsubset", [`${root}digita-island/fonts/rounded-${w}-${n}.woff2`, `--text-file=${join(tmp, "chars.txt")}`, "--flavor=woff2", `--output-file=${out}`]);
    return `@font-face{font-family:"MPR${n === "main" ? "" : "2"}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(out).toString("base64")}) format("woff2")}`;
  })).join("\n");
}

for (const [name, app] of Object.entries(APPS)) {
  if (only.length && !only.includes(name)) continue;
  const result = await build({
    entryPoints: [`${root}${name}/src/main.ts`],
    bundle: true, minify: true, write: false, format: "iife", target: "es2022", charset: "utf8", legalComments: "none",
    nodePaths: [`${root}shared/lab/node_modules`],
  });
  const script = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
  const style = (app.plain ? "" : `${app.bare ? "" : fonts(script + app.title)}\n${readFileSync(`${root}shared/lab/lab.css`, "utf8")}`) + (app.kit ? readFileSync(`${root}shared/lab/kit.css`, "utf8") : "") + readFileSync(`${root}${name}/src/style.css`, "utf8");
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<!-- 外部との通信をブラウザ側で禁止する設定。必要なものは全部このファイルに入っていて、読み込みも送信もしない。 -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${app.title}</title>
<!-- 自動で作られるファイル。直すときは src/ を直して、shared/lab で npm run build -->
<style>${style}</style>
</head>
<body class="${name}">
<header><h1>${app.title}</h1><div class="tools" id="tools"></div></header>
<main id="app"></main>
<script>${script}</script>
</body>
</html>
`;
  writeFileSync(`${root}${name}/index.html`, html);
  console.log(name, `${Math.round(html.length / 1000)} KB`);
}
