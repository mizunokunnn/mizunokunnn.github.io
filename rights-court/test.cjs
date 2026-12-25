/** 教材の答えのデータを使って、最後まで操作して確かめる。shared/lab/play.cjs から呼ばれる */
const path = require("node:path");
const load = (file) => { const m = { exports: {} }; new Function("module", "exports", require("../shared/lab/node_modules/esbuild").buildSync({ entryPoints: [path.resolve(__dirname, file)], bundle: true, write: false, format: "cjs" }).outputFiles[0].text)(m, m.exports); return m.exports; };
module.exports = (ok) => async (page, shot) => {
  const D = load("src/data.ts");
  const tab = (id) => page.click(`#tab-${id}`);
  // wrong 番目だけ、わざとまちがえる
  const sort = async (key, bins, items, wrong = -1) => { for (const [i, x] of items.entries()) { const at = bins.indexOf(x.a); ok(at >= 0, `${key} の箱`, x.a); await page.click(`#${key}-b${i === wrong ? (at + 1) % bins.length : at}`); } };
  const answer = async (key, q) => { await page.locator(`button[id^="${key}-"]`, { hasText: new RegExp(`^${q.a[0].replace(/[()]/g, "\\$&")}$`) }).click(); };
  await sort("part", D.RIGHTS, D.PARTS.slice(0, 2), 1); await shot("1a");
  for (const x of D.PARTS.slice(2)) await page.click(`#part-b${D.RIGHTS.indexOf(x.a)}`);
  ok((await page.locator("#sort-part li.ng").count()) === 1 && (await page.locator(".map").count()) === 1, "知財マップが出る"); await shot("1");
  await tab("song"); await sort("work", D.WORK.bins, D.WORK.items); await sort("song", D.SONG.bins, D.SONG.items);
  for (const [y, t, free] of [[1967, "2017年12月31日まで", 1], [1968, "2038年12月31日まで", 0], [1989, "2059年12月31日まで", 0]]) { await page.fill("#death", String(y)); ok((await page.locator(".term b").textContent()) === t && (await page.locator(".term.free").count()) === free, `${y}年没`, t); }
  await answer("term", D.TERM); await shot("2");
  await tab("quote"); await shot("3a"); await page.click("#s-own"); ok(await page.getByText("ここは問題なし").isVisible(), "問題のない所");
  for (const f of D.FIXES) { await page.click(`#s-${f.id}`); if (f.id === "main") { await page.click(`#o-main-1`); ok(await page.getByText("まだ直っていない").isVisible(), "まちがえると、わけが出る"); await shot("3b"); } await page.click(`#o-${f.id}-${f.options.findIndex((o) => o.ok)}`); }
  ok((await page.locator(".lamps .on").count()) === 5, "引用が直る"); await shot("3");
  await tab("use"); await sort("use", D.USE.bins, D.USE.items.slice(0, 1)); await shot("4a"); for (const x of D.USE.items.slice(1)) await page.click(`#use-b${D.USE.bins.indexOf(x.a)}`); await shot("4");
  await tab("person"); await shot("5a"); for (const c of D.CLUES) if (!c.keep) await page.click(`#c-${c.id}`);
  ok(await page.getByText("知らない人には、だれか分からない").isVisible(), "かくせる");
  for (const i of [0, 1, 2, 4]) await page.click(`#k${i}`); await page.click("#chips"); ok(await page.getByText("3つ合っている").isVisible(), "基本4情報のまちがい");
  await page.click("#k1"); await page.click("#k6"); await page.click("#chips");
  await sort("person", D.PERSON.bins, D.PERSON.items); await shot("5");
  await tab("court"); await shot("6a");
  for (const [n, c] of D.CASES.entries()) {
    await page.click(`#case-${c.id}`); const role = ["原告", "被告", "裁判官"][n]; await page.click(`#role-${role}`);
    if (role === "裁判官") await sort(`${c.id}-j`, ["原告", "被告", "関係なし"], c.facts.map((f) => ({ a: f.side })));
    else {
      const mine = c.facts.flatMap((f, i) => f.side === role ? [i] : []); ok(mine.length === 3, `${c.id} ${role}の事実は3まい`);
      if (!n) { for (const i of [mine[0], mine[1], 6]) await page.click(`#${c.id}-f${i}`); await page.click(`#${c.id}-check`); ok(await page.getByText("弱いカードがある").isVisible(), "弱いカード"); await shot("6b"); await page.click(`#${c.id}-f6`); await page.click(`#${c.id}-f${mine[2]}`); }
      else for (const i of mine) await page.click(`#${c.id}-f${i}`);
      await page.click(`#${c.id}-check`);
    }
    await answer(`${c.id}-g`, c.ground); await page.fill(`#${c.id}-say`, "ためしの言い分");
    for (const [i, p] of c.points.entries()) { ok(p.options.includes(p.example), "例が選択肢にある"); await page.click(`#${c.id}-p${i}-0`); }
    await page.fill(`#${c.id}-why`, `判決${n}`); await shot(`6-${c.id}`);
  }
  await tab("end"); for (const [i, q] of D.QUIZ.entries()) await answer(`quiz${i}`, q);
  await page.fill("#r0", "ためし"); await shot("7");
  await page.reload(); await page.click(".go"); ok((await page.locator(".tabs .done").count()) === 7, "読みこみ直しても残る");
  await tab("end"); await page.click("#record"); const text = await page.locator("#rec").textContent();
  ok(/判決文：カフェの予約表事件/.test(text) && /正解 5 \/ 6/.test(text) && (await page.locator("#rec textarea:not(#rec-reflect)").first().inputValue()) === "判決0", "記録に移る"); await shot("8");
  await page.locator("#rec textarea:not(#rec-reflect)").first().fill("直した"); await page.getByText("教材にもどる").click(); await tab("court"); await page.click("#case-poster"); ok((await page.inputValue("#poster-why")) === "直した", "記録で直した文がもどる");
  await page.click("#wipe"); await page.click("#wipe"); await page.waitForLoadState(); await page.click(".go"); ok(!(await page.locator(".tabs .done").count()), "はじめからにできる");
};
