// 全部の課題の例と答えを実際の画面で動かして確かめる。使い方: node tools/play.cjs [画像の保存先]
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
      good: !document.querySelector("#verdict").hidden && document.querySelector("#verdict").classList.contains("good"),
      rows: document.querySelectorAll("#output tbody tr").length,
      status: document.querySelector("#status").textContent,
    }));
  };
  // 表を分ける課題：答えのとおりに選ぶとクリアになり、よくあるまちがいには説明が出る
  const design = async (id) => {
    const answer = await page.evaluate(() => [...document.querySelectorAll("#task details")].at(-1).querySelector("pre").textContent);
    const tables = answer.split("\n").map((line) => ({ name: line.split("（")[0], columns: line.match(/（(.+)）/)[1].split("、") }));
    const verdict = async () => {
      await page.click("#design-check");
      return page.evaluate(() => ({ good: document.querySelector("#design-verdict").classList.contains("good"), text: document.querySelector("#design-verdict").textContent }));
    };
    const box = (column, table) => page.locator(`.choose input[aria-label="${column}を${table}に入れる"]`);
    const says = async (name) => {
      const result = await verdict();
      ok(!result.good, `${id} ${name}`);
      console.log(id, name, "→", result.text);
    };
    await page.click("#design-reset");
    await says("何も選ばない");
    for (const table of tables) for (const column of table.columns) await box(column, table.name).check();
    if (shots) await page.screenshot({ path: `${shots}/design-${id}.png` });
    for (const table of tables) {
      for (const column of await page.$$eval(".choose tbody th", (cells) => cells.map((cell) => cell.textContent))) {
        await box(column, table.name).click();
        await says(`${table.name}の${column}を${table.columns.includes(column) ? "外す" : "足す"}`);
        await box(column, table.name).click();
      }
    }
    ok((await verdict()).good, id + " 答え");
    ok(await page.isVisible("#task .why textarea"), id + " 理由の欄");
    if (shots) await page.screenshot({ path: `${shots}/design-clear-${id}.png` });
  };
  const ids = await page.$$eval("#task select option", (options) => options.map((option) => option.value).filter((value) => value !== "free"));
  for (const id of ids) {
    await page.selectOption("#task select", id);
    if (await page.isVisible("#design")) {
      await design(id);
      continue;
    }
    const text = await page.evaluate(() => ({
      example: document.querySelector("#task .learn pre").textContent,
      answer: [...document.querySelectorAll("#task details")].at(-1).querySelector("pre").textContent,
    }));
    if (id === "bread") await shot("first");
    const example = await run((["create", "update"].includes(id) ? "CREATE TABLE IF NOT EXISTS 文化祭 (店名 TEXT, 値段 INTEGER);" : "") + text.example);
    ok((id === "split" ? example.error?.includes("まだ作られていません") : !example.error) && (example.rows > 0 || ["create", "update"].includes(id)) && !example.good, id + " 例", JSON.stringify(example));
    const first = await page.evaluate((id) => sessionStorage.getItem(`sql-playground:code:${id}`), id);
    ok(first !== null, id + " 書きかけを残す");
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
  // 提出用の記録
  await page.selectOption("#task select", "cinema");
  await page.fill("#task .why textarea", "3館の県も入れたいから。");
  await page.selectOption("#task select", "free");
  await run("SELECT 県名, 大学数 FROM 都道府県 WHERE 大学数 > 30;");
  await checkRecord(page, ok, {
    name: "sql", out: shots, why: "大学は大都市に多い。",
    wants: [`${ids.length}問クリア`, "3. 映画館が少ない県", "WHERE 映画館数 <= 3", "3館の県も入れたいから。", "大学数 > 30", "明細（注文番号、品番、個数）"],
  });
  // 3観点の評価欄
  await page.click("#record");
  const sheet = () => page.textContent("#rec .rec-sheet .rec-read");
  ok((await page.locator("#rec .rec-doc > *").nth(3).getAttribute("class")) === "rec-sheet", "評価欄が一番上にある");
  ok((await sheet()).includes("3館の県も入れたいから。"), "選ばなければ、書いてある文が入る", await sheet());
  await page.locator("#rec textarea").nth(1).fill("全部の列を見たいから、星印にした。長い文。");
  ok((await sheet()).includes("星印"), "下で書き直すと、評価欄も変わる");
  const range = page.locator("#rec .rec-range input");
  ok((await range.count()) === 6 && (await page.locator("#rec .rec-range input:checked").count()) === 6, "手をつけた単元が、はじめの範囲になる");
  await range.nth(5).uncheck();
  ok((await page.textContent("#rec .rec-sheet")).includes("20問のうち 20問クリア"), "範囲を変えると、問題の数が変わる");
  await page.selectOption("#rec-pick", String(ids.indexOf("cinema")));
  ok((await sheet()).includes("3館の県も入れたいから。"), "選んだ文に変わる");
  await page.fill("#rec-reflect", "文字を囲み忘れた。エラーの行を見て直した。");
  await page.fill("#rec-who", "1年2組3番 情報花子");
  const [paper] = await Promise.all([page.waitForEvent("download"), page.click("#rec .rec-bar button >> nth=0")]);
  if (shots) { await paper.saveAs(`${shots}/sheet.png`); await page.screenshot({ path: `${shots}/sheet-screen.png` }); await page.pdf({ path: `${shots}/sheet.pdf`, format: "A4" }).catch(() => {}); }
  await page.click("#rec .rec-bar button >> nth=2");
  await page.click("#record");
  ok((await page.inputValue("#rec-reflect")).startsWith("文字を囲み忘れた") && (await sheet()).includes("3館の県"), "選んだ文とふり返りが残る");
  ok(!(await range.nth(5).isChecked()), "選んだ範囲が残る");
  await page.click("#rec .rec-bar button >> nth=2");
  await page.reload();
  await page.selectOption("#task select", "cinema");
  ok((await page.inputValue("#task .why textarea")) === "3館の県も入れたいから。", "読みこみ直しても理由が残る");
  await page.selectOption("#task select", "split");
  const whole = `CREATE TABLE 生徒 AS SELECT DISTINCT 生徒番号, 生徒名, 組 FROM 貸出ノート; CREATE TABLE 本 AS SELECT DISTINCT 本番号, 書名, 著者 FROM 貸出ノート;`;
  ok(!(await run(`${whole} CREATE TABLE 貸出 AS SELECT * FROM 貸出ノート;`)).good, "分けずに写した貸出は不正解");
  ok(!(await run(`${whole.replaceAll("DISTINCT ", "")} CREATE TABLE 貸出 AS SELECT 貸出番号, 貸出日, 生徒番号, 本番号 FROM 貸出ノート;`)).good, "DISTINCTなしは不正解");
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
