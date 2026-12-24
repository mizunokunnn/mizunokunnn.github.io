// トップページのカードの絵を、Webページ工房を除く各教材の舞台とキャラから作る。使い方: node card.ts
import { writeFileSync } from "node:fs";
import { build } from "esbuild";

const root = new URL("../../", import.meta.url).pathname;
const A = (n: string): string => `${root}${n}-adventure/src/chars.ts`;
const src = `
import { SCENE as mail } from "${root}mail-check/src/art.ts"; import { SCENE as ai, mokei } from "${root}ai-words/src/art.ts"; import { SCENE as dig } from "${root}digital-lab/src/art.ts";
import { SCENE as cip } from "${root}cipher-lab/src/art.ts"; import { SCENE as cle } from "${root}data-cleaning/src/art.ts"; import { SCENE as sol, peta, tamura } from "${root}problem-solving/src/art.ts"; import { shimau } from "${A("pc")}"; import { SCENE as fix, haru } from "${root}design-fix/src/art.ts"; import { girl, sora } from "${root}shared/lab/people.ts";
import { SCENE as exam } from "${root}exam-practice/src/art.ts";
import { SCENE as flow } from "${root}flow-studio/src/art.ts"; import { kachiko, nejimaru, pachi } from "${A("pc")}";
import { SCENE as rig, koduchi } from "${root}rights-court/src/art.ts"; import { SCENE as med, rajimaru, penguin } from "${root}media-check/src/art.ts";
import { posumi, nise, kou, jo } from "${A("security")}"; import { hogan, metro, oriyo, hokorin, hakaru } from "${A("digital")}"; import { nozokin } from "${A("network")}";
const put = (svg, x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + svg + "</g>";
const card = (scene, [a, b, c]) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="200 0 1200 900">' + scene + put(a, 230, 420, 1.3) + put(c, 980, 420, 1.3) + put(b, 545, 300, 1.7) + "</svg>";
export default { "mail-check": card(mail, [girl("think"), posumi("happy"), nise("proud")]), "ai-words": card(ai, [girl("happy"), mokei("happy"), sora("surprise")]), "digital-lab": card(dig, [metro("happy"), hogan("happy"), oriyo("happy")]), "cipher-lab": card(cip, [kou("happy"), jo("proud"), nozokin("think")]), "data-cleaning": card(cle, [hokorin("proud"), shimau("happy"), hakaru("happy")]), "problem-solving": card(sol, [girl("think"), peta("happy"), tamura("surprise")]), "exam-practice": card(exam, [sora("think"), hogan("happy"), girl("proud")]), "design-fix": card(fix, [girl("surprise"), haru("happy"), sora("think")]),
  "rights-court": card(rig, [sora("think"), koduchi("happy"), girl("surprise")]), "media-check": card(med, [girl("surprise"), rajimaru("happy"), penguin("normal")]),
  "flow-studio": card(flow, [nejimaru("happy"), kachiko("happy"), pachi("proud")]) };`;
const out = await build({ stdin: { contents: src, loader: "ts", resolveDir: root }, bundle: true, write: false, format: "esm" });
const cards = (await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`)).default as Record<string, string>;
for (const [name, svg] of Object.entries(cards)) writeFileSync(`${root}photo/${name}.svg`, `${svg.replace(/\s*\n\s*/g, "")}\n`);
