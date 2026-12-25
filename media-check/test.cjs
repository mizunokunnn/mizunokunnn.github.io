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
  ok(/正解 5 \/ 6　調べた手がかり 24 \/ 24/.test(text) && (await page.locator("#rec textarea:not(#rec-reflect)").first().inputValue()) === "新聞", "記録に移る"); await shot("7");
  await page.getByText("教材にもどる").click(); 
  // 書き出したファイルを、何も残っていない別のブラウザで開く
  const [down] = await Promise.all([page.waitForEvent("download"), page.click("#keepfile")]), file = await down.path(); ok(/_つづき_\d{4}-\d{4}\.json$/.test(down.suggestedFilename()), "セーブファイルの名前", down.suggestedFilename()); await shot("8");
  const fs = require("node:fs"), given = (name, text) => ({ name, mimeType: "application/json", buffer: Buffer.from(text) }), done = (p) => p.locator(".tabs .done").count();
  const other = await page.context().browser().newContext({ viewport: page.viewportSize() }), p2 = await other.newPage(); p2.on("pageerror", (e) => ok(false, "別の端末", e.message));
  await p2.goto(page.url()); const [pick] = await Promise.all([p2.waitForEvent("filechooser"), p2.click(".fromfile")]); await pick.setFiles(given("a.json", fs.readFileSync(file, "utf8")));
  await p2.locator("#sv-undo").waitFor(); ok((await done(p2)) === 6 && (await p2.inputValue("#r0")) === "ためし", "別の端末で続きができる"); await p2.click("#tab-compare"); ok((await p2.inputValue("#trust")) === "新聞", "書いた文も移る");
  await p2.reload(); await p2.click(".go"); ok((await done(p2)) === 6, "読みこんだ続きも自動で残る");
  for (const [n, t] of [["空", ""], ["別の教材", '{"app":"x","data":{}}'], ["文字だけ", "こんにちは"]]) { await p2.setInputFiles("#savefile", given("b.json", t)); await p2.getByText("このファイルは開けませんでした").waitFor(); ok((await done(p2)) === 6, `${n}のファイルでは変わらない`); await p2.getByText("閉じる").click(); }
  await p2.setInputFiles("#savefile", given("c.json", '{"app":"think-lab-media-check","data":{"ans":{"kind0":5},"text":null,"step":99,"at":-3,"taps":[9,"a",1],"shots":"x","tools":{"river":7}}}')); await p2.locator("#sv-undo").waitFor(); ok(!(await done(p2)), "おかしな値でも止まらない"); for (const id of ["sort", "frame", "check", "feed", "end", "compare"]) await p2.click(`#tab-${id}`);
  await p2.click("#sv-undo"); ok((await done(p2)) === 6, "読みこむ前にもどせる"); await other.close();
  await page.getByText("記録を消す", { exact: true }).click(); await page.getByText("本当に消す", { exact: true }).click(); await page.locator(".opening").waitFor(); await shot("9"); await page.click(".go"); ok(!(await done(page)), "記録を消せる");
};
