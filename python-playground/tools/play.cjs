// 全部の課題を実際の画面で動かして確かめる。使い方: node tools/play.cjs [画像の保存先]
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const path = require("node:path");
const checkRecord = require("../../shared/record-check.cjs");
const shots = process.argv[2];
let failed = 0;
const ok = (pass, name, more = "") => {
  if (!pass) failed++;
  if (!pass || process.env.ALL) console.log(pass ? "ok" : "NG", name, more);
};
(async () => {
  const { TASKS } = await import("../src/tasks.ts");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on("pageerror", (error) => ok(false, "pageerror", error.message));
  page.on("console", (message) => message.type() === "error" && ok(false, "console", message.text()));
  page.on("request", (request) => /^https?:/.test(request.url()) && ok(false, "通信", request.url()));
  await page.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async (name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
  const write = async (code) => {
    await page.click("#editor .cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.press("Delete");
    await page.evaluate((text) => document.execCommand("insertText", false, text), code);
  };
  const judge = async () => {
    await page.waitForSelector("#judge:not([disabled])", { timeout: 60000 });
    await page.click("#judge");
    await page.waitForSelector("#console .verdict", { timeout: 60000 });
    return page.evaluate(() => ({ clear: !!document.querySelector(".verdict.clear"), text: document.querySelector(".verdict").innerText.slice(0, 200) }));
  };
  // 自由に書いたコードも記録に入る
  await write('print("ためし書き")');
  for (const task of TASKS) {
    await page.evaluate((id) => (location.hash = `task=${id}`), task.id);
    await page.waitForFunction((title) => document.querySelector("#task-title").textContent.includes(title), task.title);
    ok(!(await judge()).clear, task.id + " 最初のコードはクリアにならない");
    if (task.id === "coaster") {
      await page.click("#task-hint");
      await write("print(1)");
      ok(!(await judge()).clear, "まちがい");
    }
    await write(task.answer);
    const result = await judge();
    ok(result.clear, task.id + " 答え", result.text);
    ok(await page.isVisible(".why textarea"), task.id + " 理由の欄");
    if (task.id === "coaster") {
      await page.fill(".why textarea", "ちょうど120cmの人も乗れるから。");
      await shot("python-why");
    }
  }
  await checkRecord(page, ok, {
    name: "python", out: shots, why: "動くか試した。",
    wants: [`${TASKS.length}問やって、${TASKS.length}問クリア`, "ちょうど120cmの人も乗れるから。", "2回目でクリア　ヒント 1つを見た", "ためし書き"],
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("python-phone");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390), "横にはみ出さない");
  await browser.close();
  console.log(failed ? `${failed}件の問題` : `${TASKS.length}問すべて確認しました`);
  process.exitCode = failed ? 1 : 0;
})();
