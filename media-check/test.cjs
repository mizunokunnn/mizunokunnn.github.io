/** 教材の答えのデータを使って、最後まで操作して確かめる。shared/lab/play.cjs から呼ばれる */
const path = require("node:path");
const load = (file) => { const m = { exports: {} }; new Function("module", "exports", require("../shared/lab/node_modules/esbuild").buildSync({ entryPoints: [path.resolve(__dirname, file)], bundle: true, write: false, format: "cjs" }).outputFiles[0].text)(m, m.exports); return m.exports; };
module.exports = (ok) => async (page, shot) => {
  const D = load("src/data.ts"), tab = (id) => page.click(`#tab-${id}`);
  const answer = async (key, q) => { for (const b of await page.locator(`button[id^="${key}-"]`).all()) if ((await b.textContent()) === q.a[0]) return b.click(); ok(false, "正解の選択肢がない", key); };
  const sort = async (d) => { for (const x of d.items) { ok(d.bins.includes(x.a), `${d.key} の箱`); await page.click(`#${d.key}-b${d.bins.indexOf(x.a)}`); } };
  for (let i = 0; i < D.NEWS.length; i++) { await page.click("#next"); if (i === 1) await shot("1a"); }
  for (const [i, q] of D.FACTS.entries()) await answer(`fact${i}`, q);
  for (let m = 0; m < 3; m++) for (let t = 0; t < 3; t++) await page.click(`#rate-${m}-${t}-${(m + t) % 3}`);
  await page.fill("#trust", "新聞"); await shot("1");
  await tab("sort"); await sort(D.KIND); await sort(D.MASS); await shot("2");
  await tab("frame"); await shot("3a"); await page.click("#shot-0"); ok(await page.getByText("まだすき間が見える").isVisible(), "条件に合わない写真");
  await page.fill("#width", "300"); await page.fill("#left", "70"); await page.click("#shot-0"); await shot("3b"); await page.fill("#left", "440"); await page.click("#shot-1");
  ok(await page.getByText("どちらも、うそではない").isVisible(), "2まい撮れる");
  await page.fill("#axis", "980"); ok(/約3\.5倍/.test(await page.locator("#panel-frame").textContent()), "目盛りの計算"); await answer("head", D.HEAD); await shot("3");
  await tab("check"); ok(await page.locator("#j0").isDisabled(), "調べる前は決められない");
  for (const [i, r] of D.RUMORS.entries()) { ok(r.clues.length === 4 && D.JUDGE.includes(r.a), r.id); for (let t = 0; t < 4; t++) { await page.click(`#tool${t}`); if (!i && t === 1) await shot("4a"); } await page.click(`#j${(D.JUDGE.indexOf(r.a) + (i ? 0 : 1)) % 3}`); if (i < 5) await page.click("#nextru"); }
  ok((await page.locator(".dots .ok").count()) === 5, "1つだけ不正解"); await shot("4");
  await tab("feed"); await shot("5a"); for (let i = 0; i < 6; i++) await page.click("#f0");
  ok(await page.getByText("出なくなった話題：4つ").isVisible(), "同じ話題ばかりになる"); for (const [i, q] of D.FEED.entries()) await answer(`feed${i}`, q); await shot("5");
  await tab("end"); for (const [i, q] of D.QUIZ.entries()) await answer(`quiz${i}`, q); await page.fill("#r0", "ためし"); await shot("6");
  ok((await page.locator(".tabs .done").count()) === 6, "全部にしるし");
  await page.reload(); await page.click(".go"); ok((await page.locator(".tabs .done").count()) === 6, "読みこみ直しても残る");
  await tab("end"); await page.click("#record"); const text = await page.locator("#rec").textContent();
  ok(/正解 5 \/ 6　調べた手がかり 24 \/ 24/.test(text) && (await page.locator("#rec textarea").first().inputValue()) === "新聞", "記録に移る"); await shot("7");
  await page.getByText("教材にもどる").click(); await page.getByText("はじめから", { exact: true }).click(); await page.getByText("本当に消して").click(); await page.click(".go"); ok(!(await page.locator(".tabs .done").count()), "はじめからにできる");
};
