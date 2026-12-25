// 論理回路メーカーの、理由の欄と提出用の記録を確かめる。使い方: node logic-check.cjs [画像の保存先]
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const path = require("node:path");
const checkRecord = require("../record-check.cjs");
const shots = process.argv[2];
let failed = 0;
const ok = (pass, name, more = "") => {
  if (!pass) failed++;
  if (!pass || process.env.ALL) console.log(pass ? "ok" : "NG", name, more);
};
/** お題の回路：入力、出力、部品、線（番号は並び順、線は [前, 後, 何番目の入力]） */
const circuit = (ins, outs, gates, lines) => ({
  nodes: [
    ...[...ins].map((name, i) => ({ id: i + 1, t: "IN", x: 0, y: i * 120, name, v: 0, fix: 1 })),
    ...[...outs].map((name, i) => ({ id: ins.length + i + 1, t: "OUT", x: 560, y: i * 130, name, fix: 1 })),
    ...gates.map((t, i) => ({ id: ins.length + outs.length + i + 1, t, x: 200 + (i % 3) * 110, y: Math.floor(i / 3) * 90 + i * 30 })),
  ],
  wires: lines.map(([a, b, i]) => ({ a, b, i })),
});
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on("pageerror", (error) => ok(false, "pageerror", error.message));
  page.on("console", (message) => message.type() === "error" && ok(false, "console", message.text()));
  page.on("request", (request) => /^https?:/.test(request.url()) && ok(false, "通信", request.url()));
  await page.goto("file://" + path.resolve(__dirname, "../../logic-maker/index.html"));
  const works = {
    free: circuit("AB", "X", ["XOR"], [[1, 4, 0], [2, 4, 1], [4, 3, 0]]),
    "t:wire": circuit("A", "X", [], [[1, 2, 0]]),
    "t:and": circuit("AB", "X", ["AND"], [[1, 4, 0], [2, 4, 1], [4, 3, 0]]),
    "t:or": circuit("AB", "X", ["AND"], [[1, 4, 0], [2, 4, 1], [4, 3, 0]]),
    "t:half": circuit("AB", "CS", ["AND", "XOR"], [[1, 5, 0], [2, 5, 1], [1, 6, 0], [2, 6, 1], [5, 3, 0], [6, 4, 0]]),
    "t:ff": circuit("SR", "Q", ["NOR", "NOR"], [[2, 4, 0], [5, 4, 1], [1, 5, 0], [4, 5, 1], [4, 3, 0]]),
  };
  await page.evaluate((works) => localStorage.setItem("logic-maker-v1", JSON.stringify({ works, done: {}, mode: "task", task: null })), works);
  await page.reload();
  const open = async (id) => {
    if (await page.isVisible("#back")) await page.click("#back");
    await page.click(`[data-k="${id}"]`);
  };
  await open("not");
  await page.click("#judge");
  ok(!(await page.isVisible(".why")), "まちがいのときは理由の欄が出ない");
  for (const id of ["wire", "and", "half", "ff"]) {
    await open(id);
    if (id === "and") await page.click("#task summary");
    await page.click("#judge");
    ok(await page.isVisible(".res.good"), id + " 正解");
    ok(await page.isVisible(".why textarea"), id + " 理由の欄");
    if (id !== "and") continue;
    // 部品を選んだまま文を消しても、回路は消えない
    await page.click('#svg .node[data-id="4"] .body');
    await page.fill(".why textarea", "ドアが開いたまま動くと危ない。");
    await page.press(".why textarea", "Backspace");
    ok((await page.locator('#svg .node[data-id="4"]').count()) === 1, "文字を消しても部品は残る");
    ok((await page.inputValue(".why textarea")) === "ドアが開いたまま動くと危ない", "文を直せる");
    if (shots) await page.screenshot({ path: `${shots}/logic-why.png` });
  }
  await open("or");
  await page.click("#judge");
  await checkRecord(page, ok, {
    name: "logic", out: shots, why: "階段の照明と同じ回路。",
    wants: ["クリア 4問　とちゅう 1問", "お題3. 電子レンジ", "1回目でクリア　ヒント 1つを見た", "ドアが開いたまま動くと危ない", "どこで困っているか", "自由に作った回路"],
  });
  await page.click("#record");
  ok(!(await page.locator("#rec").innerText()).includes("暗くなったら"), "線をつながない判定は数えない");
  ok((await page.locator("#rec .rec-fig").count()) === 6, "回路の図", String(await page.locator("#rec .rec-fig").count()));
  await page.click("#rec .rec-bar button >> nth=2");
  ok((await page.locator("#task h2").first().innerText()).includes("バス"), "閉じるとお題にもどる");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#menu");
  if (shots) await page.screenshot({ path: `${shots}/logic-phone.png` });
  await page.click("#record");
  ok(await page.isVisible("#rec"), "スマホでも開く");
  await browser.close();
  console.log(failed ? `${failed}件の問題` : "論理回路メーカーを確認しました");
  process.exitCode = failed ? 1 : 0;
})();
