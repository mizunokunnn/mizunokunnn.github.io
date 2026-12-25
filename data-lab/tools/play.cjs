// 全部のテーマを実際の画面で動かして確かめる。使い方: node tools/play.cjs [画像の保存先]
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const path = require("node:path");
const checkRecord = require("../../shared/record-check.cjs");
const shots = process.argv[2];
let failed = 0;
const ok = (pass, name, more = "") => {
  if (!pass) failed++;
  console.log(pass ? "ok" : "NG", name, more);
};
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on("pageerror", (error) => ok(false, "pageerror", error.message));
  page.on("console", (message) => message.type() === "error" && ok(false, "console", message.text()));
  page.on("request", (request) => /^https?:/.test(request.url()) && ok(false, "通信", request.url()));
  const began = Date.now();
  await page.goto("file://" + path.resolve(__dirname, "../index.html"));
  await page.waitForSelector("#run:not([disabled])", { timeout: 60000 });
  console.log("準備", Date.now() - began, "ミリ秒");
  const write = async (code) => {
    await page.click("#editor .cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.press("Delete");
    await page.evaluate((text) => document.execCommand("insertText", false, text), code);
  };
  const run = async (code) => {
    if (code !== undefined) await write(code);
    await page.click("#run");
    await page.waitForSelector("#run:not([hidden])", { timeout: 60000 });
    return page.evaluate(() => ({
      error: document.querySelector(".problem")?.innerText,
      text: [...document.querySelectorAll("#output > pre")].map((node) => node.textContent).join(""),
      err: !!document.querySelector("#output > pre.err"),
      images: document.querySelectorAll("#output img").length,
      rows: document.querySelectorAll("#output tbody tr").length,
    }));
  };
  const ids = await page.$$eval("#task select option", (options) => options.map((option) => option.value));
  for (const id of ids) {
    await page.selectOption("#task select", id);
    // コードに出てくる関数が、全部「解説」にあるか
    await page.click("#tab-guide-text");
    const missing = await page.evaluate((id) => {
      const code = localStorage.getItem(`data-lab:code:${id}`) ?? "";
      const names = [...document.querySelectorAll("#guide-text dt")].map((node) => node.textContent);
      const own = [...code.matchAll(/def (\w+)/g)].map((match) => match[1]);
      const calls = [...code.replace(/#.*/g, "").matchAll(/([A-Za-z_]\w*)\(/g)].map((match) => match[1]);
      return { calls: calls.length, missing: [...new Set(calls)].filter((name) => !own.includes(name) && !names.some((text) => text.includes(name + "("))) };
    }, id);
    ok(missing.calls && !missing.missing.length, id + " 解説", missing.missing.join(" "));
    if (shots) await page.screenshot({ path: `${shots}/guide-${id}.png` });
    await page.click("#tab-task");
    const time = Date.now();
    const result = await run();
    ok(!result.error && !result.err && (result.images || result.rows || result.text), id, `${Date.now() - time}ミリ秒 ${JSON.stringify(result)}`);
    if (shots) await page.screenshot({ path: `${shots}/lab-${id}.png` });
  }
  // 提出用の記録：書きかえた行、結果、グラフ、問いの答えがのる。実行しただけのテーマはのらない
  await page.selectOption("#task select", "bar");
  await run((await page.evaluate(() => localStorage.getItem("data-lab:code:bar"))).replaceAll("中華そば", "焼肉"));
  await page.selectOption("#task select", "scatter");
  await page.fill("#task .why textarea", "点がばらばらなので、いえない。");
  await page.selectOption("#task select", "free");
  await run('import pandas as pd\npd.DataFrame({"数": [1, 2]})');
  await checkRecord(page, ok, {
    name: "data", out: shots, why: "表を作れた。",
    wants: ["3テーマやって、1テーマの問いに答えた", "2. ラーメンの街を比べる", "WHERE 品目 = '焼肉'", "点がばらばらなので、いえない。", "コードは最初のまま", "相関係数", "自由研究", "pd.DataFrame"],
  });
  await page.click("#record");
  ok((await page.textContent("#rec .rec-sheet")).includes("3テーマやって、2テーマの問いに答えた"), "答えを書くと、評価欄の数もふえる");
  ok(await page.evaluate(() => { const text = document.querySelector("#rec").innerText; return !text.includes("サイコロ") && !text.includes("import matplotlib") && document.querySelectorAll("#rec .rec-fig").length === 2; }), "記録にのせるもの");
  await page.click("#rec .rec-bar button >> nth=2");
  const head = 'import sqlite3\nimport pandas as pd\ncon = sqlite3.connect("opendata.sqlite")\n';
  const bad = {
    列名: head + 'df = pd.read_sql("SELECT 県名 FROM 都道府県", con)\nprint(df["人口"])',
    SQL: head + 'df = pd.read_sql("SELECT 県名 FROM 買物", con)',
    ない部品: "import sklearn",
    文法: "print('a'",
    入力: "input()",
  };
  for (const [name, code] of Object.entries(bad)) {
    const result = await run(code);
    ok(result.error && !/undefined/.test(result.error), name, JSON.stringify(result.error));
  }
  await page.setInputFiles("#csv-file", { name: "成績.csv", mimeType: "text/csv", buffer: Buffer.from([0x96, 0xbc, 0x91, 0x4f, 0x2c, 0x93, 0x5f, 0x0a, 0x8e, 0x52, 0x2c, 0x38, 0x30, 0x0a]) });
  await page.waitForTimeout(200);
  const own = await run('import pandas as pd\npd.read_csv("成績.csv")');
  ok(own.rows === 1 && !own.error, "自分のCSV", JSON.stringify(own));
  await write("while True:\n    pass");
  await page.click("#run");
  await page.waitForTimeout(300);
  await page.click("#stop");
  await page.waitForSelector("#run:not([disabled])", { timeout: 60000 });
  ok((await run('import pandas as pd\nprint(len(pd.read_csv("成績.csv")))')).text === "1\n", "停止のあとも動く");
  await page.setViewportSize({ width: 390, height: 844 });
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390), "横にはみ出さない");
  if (shots) await page.screenshot({ path: `${shots}/lab-phone.png` });
  await browser.close();
  console.log(failed ? `${failed}件の問題` : "すべて確認しました");
  process.exitCode = failed ? 1 : 0;
})();
