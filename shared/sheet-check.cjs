// 道具4つのほかの教材で、提出用の記録の一番上に出る評価欄（grade.ts の withSheet）を確かめる。使い方: node shared/sheet-check.cjs [教材の名前…]
// SHOTS=フォルダ を付けると、画面と、できた画像を残す
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, ".."), shots = process.env.SHOTS;
const LAB = ["mail-check", "ai-words", "digital-lab", "web-studio", "cipher-lab", "data-cleaning", "problem-solving", "exam-practice", "design-fix", "flow-studio", "rights-court", "media-check"];
const item = { q: "ためしの問題", mine: "ア", right: "イ" };
/** 評価欄がないときの、前の版の記録。引きつがれることも、これで見る */
const story = (name) => [`think-lab:${name}`, { v: "old", ch: 6, steps: [], draft: "", start: { memo: { me: "はな", first: [], wrong: [], missed: [] }, total: { ok: 5, quiz: 7, found: 1, extra: 4 }, parts: [1, 2].map((n) => ({ title: `${n}章 ためし`, score: "クイズ", items: [item], ask: `${n}章の問い`, text: n === 2 ? "二章の理由" : "一章の長い長い理由" })) } }];
const SEED = {
  "pc-adventure": story("pc"), "network-adventure": story("network"), "security-adventure": story("security"), "digital-adventure": story("digital"),
  "white-hacker": ["white-hacker", { name: "はな", done: [[true, true, true], [true, false, true], null, null, null, null], first: [[true, true, true], [true, false, true], null, null, null, null], logs: [0, 1, 2, 3, 4, 5].map((i) => (i < 2 ? { replay: false, hints: 0, items: [item], stars: [true, true, true], text: "" } : null)) }],
  "journal-dojo": ["journal-dojo", { done: [], weak: [], term: "old", logs: { cash: { tried: 4, right: 3, items: [{ ...item, id: "x" }] } }, matches: [], think: "前のふり返り" }],
  "bookkeeping-accounts": ["bookkeeping-accounts", { log: { kind: [["a", { ok: true, item }], ["b", { ok: false, item }]], scene: [["c", { ok: true, item }]] }, memo: { kind: "科目の見分け方", scene: "" } }],
  "pc-basics": ["pc-basics", { log: { power: { hints: 0, skips: 0, sec: 9 } }, reflection: "前の文" }],
  "digita-island": ["johoi-island-v1", { v: 1, started: true, name: "はな", tally: { 1: [3, 4], 2: [1, 2] }, rec: { a: { c: 1, q: "問い", m: "ア", r: "イ", a: "" } }, think: { 1: "単元1の理由", 2: "単元2の理由の文" } }],
};
/** 期待する数。種を入れた教材だけ */
const FACTS = { "white-hacker": "6つの依頼のうち、2つを解いた", "journal-dojo": "4問やって、3問は最初の答えで正解", "bookkeeping-accounts": "3問やって、2問は最初の答えで正解", "digita-island": "6問やって、4問は最初の答えで正解" };
for (const k of ["pc", "network", "security", "digital"]) FACTS[`${k}-adventure`] = "2章まで遊んで、クイズ7問のうち5問は最初の答えで正解";
const names = process.argv.slice(2).length ? process.argv.slice(2) : [...LAB, ...Object.keys(SEED)];
/** 記録を出すボタンがあるタブ */
const TAB = { "ai-words": "使い方のルール", "cipher-lab": "つなげて使う" };
let failed = 0;

async function check(browser, app) {
  const out = [], ok = (pass, name, more = "") => { if (!pass) { failed++; out.push(`  NG ${name} ${String(more).slice(0, 300)}`); } };
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", acceptDownloads: true }), page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => ok(false, "エラー", e.message));
  page.on("request", (r) => /^https?:/.test(r.url()) && ok(false, "通信", r.url()));
  if (app === "digita-island") {
    await page.route(/three\.min\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
    await page.route(/js\/game\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(`${root}/digita-island/js/game.js`, "utf8").replace("function openRecord() {", "window.checkRecord = () => { S = load(); openRecord(); };\nfunction openRecord() {") }));
  }
  const url = `file://${root}/${app}/index.html`, wait = (ms) => page.waitForTimeout(ms);
  const button = (pattern) => page.evaluate((p) => { const b = [...document.querySelectorAll("button,[role=tab]")].filter((e) => !e.disabled && e.checkVisibility()).find((e) => new RegExp(p).test(e.textContent)); b?.click(); return !!b; }, pattern);
  /** 記録の画面を開く */
  const record = async () => {
    await page.evaluate(() => document.querySelector(".opening .go")?.click());
    if (app === "digita-island") await page.evaluate(() => window.checkRecord());
    else if (app === "web-studio") await button("提出|記録");
    else if (LAB.includes(app)) { await button(TAB[app] ?? "まとめと提出|まとめ$|成績と提出"); await wait(200); await button("見本で埋めて"); await wait(200); await button("記録を提出用に出す"); }
    else { if (app === "white-hacker") await button("つづきから始める"); await wait(100); (await button("記録を見る・提出する|記録を出す")) || (await button("記録(?!を消)")); }
    await page.waitForSelector("#rec .rec-sheet");
  };
  try {
    await page.goto(url);
    if (SEED[app]) { await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), SEED[app]); await page.goto("about:blank"); await page.goto(url); }
    await wait(500);
    if (app === "mail-check") { await page.evaluate(() => document.querySelector(".opening .go")?.click()); for (let i = 0; i < 10; i++) { await page.getByRole("group", { name: "判定" }).getByText("本物", { exact: true }).click(); await page.locator(".stamp").waitFor({ state: "detached" }); } await page.click("#open"); for (let i = 0; i < 10; i++) { if (i < 9) await button("^次のメール"); await wait(30); } }
    await record();
    const sheet = () => page.locator("#rec .rec-sheet").innerText();
    const facts = (await page.locator("#rec .rec-sheet h3 + p").first().innerText());
    out.push(`  ${facts}`);
    ok(facts && !/undefined|NaN/.test(await page.locator("#rec").innerText()), "数が出る", facts);
    if (FACTS[app]) ok(facts === FACTS[app], "数が合う", facts);
    ok(await page.evaluate(() => document.querySelector("#rec .rec-doc h3")?.closest(".rec-sheet")), "一番上に出る");
    const asks = await page.locator("#rec .rec-ask").allInnerTexts();
    ok(asks.filter((t) => t === asks[1]).length === 1, "ふり返りの問いが、下にもう一度出ない", asks);
    // 下の理由を全部書く。選ぶ、ふり返りを書く、画像にする
    const areas = page.locator("#rec textarea:not(#rec-reflect)"), n = await areas.count(), picks = await page.locator("#rec-pick option").count() - 1;
    ok(n > 0 && n === picks, "書く欄と、選べる理由の数", `${n} ${picks}`);
    for (let i = 0; i < n; i++) await areas.nth(i).fill(`理由その${i + 1}`);
    if (n > 1) await page.selectOption("#rec-pick", String(n - 1));
    ok((await sheet()).includes(`理由その${n}`), "選んだ理由が出る");
    await page.fill("#rec-reflect", "ふり返りのためし");
    await page.fill("#rec-who", "1年2組3番 情報花子");
    const [file] = await Promise.all([page.waitForEvent("download"), page.click("#rec .rec-bar button >> nth=0")]);
    ok(fs.statSync(await file.path()).size > 10000, "画像ができる");
    if (shots) { await file.saveAs(`${shots}/${app}.png`); await page.screenshot({ path: `${shots}/${app}-screen.png` }); }
    await page.setViewportSize({ width: 390, height: 800 });
    ok(await page.evaluate(() => document.querySelector("#rec").scrollWidth <= innerWidth), "スマホの幅ではみ出さない");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.click("#rec .rec-bar button >> nth=2");
    /** 開き直しても残っているか */
    const kept = async (when) => {
      await record();
      ok((await page.inputValue("#rec-reflect")) === "ふり返りのためし", `${when}、ふり返りが残る`, await page.inputValue("#rec-reflect"));
      for (let i = 0; i < n; i++) ok((await areas.nth(i).inputValue()) === `理由その${i + 1}`, `${when}、理由${i + 1}が残る`, await areas.nth(i).inputValue());
      ok((await sheet()).includes(`理由その${n}`), `${when}、選んだ理由が残る`);
      await page.click("#rec .rec-bar button >> nth=2");
    };
    await kept("閉じて開くと");
    await page.goto("about:blank"); await page.goto(url); await wait(500);
    await kept("開き直すと");
  } catch (e) { ok(false, "止まった", e.message); if (shots) await page.screenshot({ path: `${shots}/${app}-stop.png` }); }
  await context.close();
  console.log([`${out.some((t) => t.startsWith("  NG")) ? "NG" : "ok"} ${app}`, ...out].join("\n"));
}
(async () => {
  const browser = await chromium.launch(), rest = [...names];
  await Promise.all(Array.from({ length: 4 }, async () => { while (rest.length) await check(browser, rest.shift()); }));
  await browser.close();
  console.log(failed ? `${failed}件の問題` : "すべてok");
  process.exitCode = failed ? 1 : 0;
})();
