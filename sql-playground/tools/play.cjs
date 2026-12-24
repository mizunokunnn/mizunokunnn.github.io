// 全部の課題の例と答えを実際の画面で動かして確かめる。使い方: node tools/play.cjs [画像の保存先]
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const path = require("node:path");
const shots = process.argv[2];
let failed = 0;
const ok = (pass, name, more = "") => {
  if (!pass) failed++;
  if (!pass || process.env.ALL) console.log(pass ? "ok" : "NG", name, more);
};
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on("pageerror", (error) => ok(false, "pageerror", error.message));
  page.on("console", (message) => message.type() === "error" && ok(false, "console", message.text()));
  page.on("request", (request) => /^https?:/.test(request.url()) && ok(false, "通信", request.url()));
  await page.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async (name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
  const write = async (sql) => {
    await page.click("#editor .cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.press("Delete");
    await page.evaluate((text) => document.execCommand("insertText", false, text), sql);
    await page.keyboard.press("Escape");
  };
  const run = async (sql) => {
    if (sql !== undefined) await write(sql);
    await page.waitForSelector("#run:not([disabled])");
    await page.click("#run");
    await page.waitForSelector("#run:not([hidden])");
    return page.evaluate(() => ({
      error: document.querySelector(".problem p:nth-child(2)")?.textContent,
      where: document.querySelector(".problem .where")?.textContent,
      verdict: document.querySelector("#verdict").hidden ? null : document.querySelector("#verdict").textContent,
      good: document.querySelector("#verdict").className === "good",
      rows: document.querySelectorAll("#output tbody tr").length,
      status: document.querySelector("#status").textContent,
    }));
  };
  const ids = await page.$$eval("#task select option", (options) => options.map((option) => option.value).filter((value) => value !== "free"));
  for (const id of ids) {
    await page.selectOption("#task select", id);
    const text = await page.evaluate(() => ({
      example: document.querySelector("#task .learn pre").textContent,
      answer: [...document.querySelectorAll("#task details")].at(-1).querySelector("pre").textContent,
    }));
    if (id === "bread") await shot("first");
    const example = await run((["create", "update"].includes(id) ? "CREATE TABLE IF NOT EXISTS 文化祭 (店名 TEXT, 値段 INTEGER);" : "") + text.example);
    ok(!example.error && (example.rows > 0 || ["create", "update"].includes(id)) && !example.good, id + " 例", JSON.stringify(example));
    const answer = await run(text.answer);
    ok(answer.good, id + " 答え", JSON.stringify(answer));
    if (id === "bread") await shot("clear");
    if (["baby", "join", "gyoza"].includes(id)) {
      await page.click("#view-chart");
      await page.hover("#output circle.dot, #output rect.mark");
      await shot("chart-" + id);
    }
  }
  ok((await page.textContent("#task .foot")).startsWith(`${ids.length} / ${ids.length}`), "全問クリア");
  await page.selectOption("#task select", "bread");
  const bad = {
    順番: "SELECT 県名, 金額 FROM 買い物 WHERE 品目 = '食パン' ORDER BY 金額",
    列: "SELECT 県名 FROM 買い物 WHERE 品目 = '食パン'",
    行: "SELECT 県名, 金額 FROM 買い物",
    全角空白: "SELECT 県名,　金額 FROM 買い物",
    囲み忘れ: "SELECT 県名\nFROM 買い物\nWHERE 品目 = 食パン",
    表名: "SELECT * FROM 買物",
    つづり: "SELCT * FROM 買い物",
    列名: "SELECT 人工 FROM 都道府県",
    閉じ忘れ: "SELECT * FROM 買い物 WHERE 品目 = '食パン",
    別の表: "SELECT 気温 FROM 買い物",
    あいまい: "SELECT 県名 FROM 都道府県 JOIN 気候 ON 都道府県.県名 = 気候.県名",
    集計: "SELECT 県名 FROM 買い物 WHERE AVG(金額) > 3",
    空: "",
    なし: "SELECT * FROM 買い物 WHERE 金額 < 0",
  };
  for (const [name, sql] of Object.entries(bad)) {
    const result = await run(sql);
    ok(!result.good, name);
    console.log(name, "→", result.where ?? "", result.error ?? result.verdict, result.status);
    if (name === "囲み忘れ") await shot("error");
  }
  await write("");
  await page.click("#editor .cm-content");
  await page.keyboard.type("SELECT kenm", { delay: 60 });
  await page.waitForSelector(".cm-tooltip-autocomplete");
  await page.waitForTimeout(150);
  await shot("complete");
  await page.keyboard.press("Enter");
  ok((await page.textContent("#editor .cm-content")) === "SELECT 県名", "候補", await page.textContent("#editor .cm-content"));
  await write("WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT COUNT(*) FROM n");
  await page.click("#run");
  await page.waitForTimeout(400);
  await page.click("#stop");
  ok((await run("SELECT 1")).rows === 1, "停止のあとも動く");
  await run("DELETE FROM 気候");
  await page.click("#reset");
  await page.waitForTimeout(200);
  ok((await run("SELECT * FROM 気候 WHERE 月 = 1")).rows === 47, "元に戻す");
  await page.click("#tab-data");
  await shot("data");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#tab-task");
  await page.selectOption("#task select", "gyoza");
  await page.evaluate(() => (document.querySelector("main").scrollTop = 0));
  await shot("phone");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390), "横にはみ出さない");
  await browser.close();
  console.log(failed ? `${failed}件の問題` : `${ids.length}問すべて確認しました`);
  process.exitCode = failed ? 1 : 0;
})();
