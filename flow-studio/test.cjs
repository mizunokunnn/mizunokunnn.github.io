/** フローチャート工房の確認。shared/lab/play.cjs から呼ばれる */
const fs = require("node:fs");
module.exports = (ok) => async (page, shot) => {
  const src = fs.readFileSync(`${__dirname}/src/tasks.ts`, "utf8"), { build } = require("../shared/lab/node_modules/esbuild");
  const out = await build({ stdin: { contents: 'export { TASKS, nameOf } from "./tasks.ts"; export { flat } from "./engine.ts";', resolveDir: `${__dirname}/src`, loader: "ts" }, bundle: true, write: false, format: "cjs" });
  const m = { exports: {} }; new Function("module", "exports", out.outputFiles[0].text)(m, m.exports);
  const { TASKS, nameOf, flat } = m.exports;
  ok(src.length > 0 && TASKS.length === 14, "課題の数", TASKS.length);
  // ONLY=課題 か ONLY=ほか で、半分だけ確かめる
  const only = process.env.ONLY, half = only !== "ほか", rest = only !== "課題";
  await page.evaluate(() => localStorage.setItem("flow-studio:speed", "2"));
  await page.reload(); await page.locator(".opening .go").click(); await page.locator(".opening").waitFor({ state: "detached" });
  await shot("list");
  /** 答えの例を、部品を押して＋を押す操作で組み立てる */
  const place = async (t, list, path) => {
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      await page.locator(`.shelf [data-id="${n.part}"]`).click();
      const at = await page.evaluate(([path, i, id]) => {
        // 保存された図から、入れたい場所が上から何番目の＋かを数える
        const prog = JSON.parse(localStorage.getItem(`flow-studio:task:${id}`) ?? "[]"); let l = prog; for (const [k, key] of path) l = l[k][key];
        let count = 0, found = -1;
        const walk = (list) => { for (const n of list) for (const key of ["yes", "no", "body"]) if (n[key]) walk(n[key]); for (let j = 0; j <= list.length; j++) { if (list === l && j === i) found = count; count++; } };
        walk(prog); return found;
      }, [path, i, t.id]);
      await page.locator(".paper .plus").nth(at).evaluate((e) => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      for (const key of ["yes", "no", "body"]) if (n[key]) await place(t, n[key], [...path, [i, key]]);
    }
  };
  if (half) for (const [k, t] of TASKS.entries()) {
    if (k) await page.getByRole("button", { name: "課題の一覧" }).first().click();
    await page.locator(".card", { hasText: nameOf(t) }).click();
    if (k === 0) { await page.getByRole("button", { name: "動かす", exact: true }).click(); ok(!(await page.locator(".say.good").count()), "空の図はクリアにならない"); }
    await place(t, t.answer, []);
    if (["photo"].includes(t.id)) { await page.getByRole("button", { name: "ひし形" }).click(); await shot(`${t.id}-hishi`); await page.getByRole("button", { name: "ループ端" }).click(); }
    await page.getByRole("button", { name: "動かす", exact: true }).click();
    await page.locator(".say.good, .say.bad").waitFor({ timeout: 60000 });
    ok(await page.locator(".say.good").count() === 1, `クリア ${t.id}`, (await page.locator(".show .say").textContent()).slice(0, 24));
    await page.waitForTimeout(400);
    await shot(t.id);
    ok(!(await page.locator(".shelf .label").allTextContents()).some((x) => x !== flat(x)), "部品の文");
  }
  // まちがえた図：片方の場合だけ動く
  if (half) await page.getByRole("button", { name: "課題の一覧" }).first().click();
  if (half) ok(/14 \/ 14/.test(await page.locator(".score").first().textContent()), "一覧の記録");
  if (!rest) return;
  await page.locator(".card", { hasText: "ろうかの掃除" }).click();
  if (half) await page.getByRole("button", { name: "全部はずす" }).click();
  await place(TASKS.find((t) => t.id === "hall"), [{ part: "four", body: [{ part: "go" }, { part: "suck" }] }], []);
  await page.getByRole("button", { name: "動かす", exact: true }).click();
  await page.locator(".say.bad").waitFor({ timeout: 20000 });
  ok(/6マス/.test(await page.locator(".say.bad").textContent()), "ほかの場合の失敗を教える");
  await shot("wrong");
  await page.getByText("この場合をためす").click();
  ok(await page.locator('.chip[aria-pressed="true"]').textContent().then((x) => /6マス/.test(x)), "その場合に切りかわる");
  // 途中で止まる、はずす、1つ戻す
  await page.getByRole("button", { name: "全部はずす" }).click();
  await place({ id: "hall" }, [{ part: "go" }, { part: "four", body: [] }], []);
  await page.locator('.node[aria-label^="反復"]').click({ position: { x: 20, y: 12 } });
  await page.locator(".pickbar .btn").click();
  ok(await page.locator(".node").count() === 1, "はずす");
  await page.getByRole("button", { name: "1つ戻す" }).click();
  ok(await page.locator(".node").count() === 2, "1つ戻す");
  if (page.viewportSize().width > 900) {
    await page.locator('.shelf [data-id="suck"]').scrollIntoViewIfNeeded();
    const a = await page.locator('.shelf [data-id="suck"]').boundingBox(), b = await page.locator(".plus").last().boundingBox();
    await page.mouse.move(a.x + 60, a.y + 20); await page.mouse.down(); await page.mouse.move(b.x, b.y - 30, { steps: 5 }); await page.mouse.move(b.x + 18, b.y + 18, { steps: 5 });
    await shot("drag"); await page.mouse.up();
    ok(await page.locator(".node").count() === 3, "マウスで運んで入れる");
    // キーボードだけで入れる
    await page.locator('.shelf [data-id="free"]').focus(); await page.keyboard.press("Enter"); await page.locator(".plus").first().focus(); await page.keyboard.press("Enter");
    ok(await page.locator(".node").count() === 4, "キーボードで入れる");
  }
  const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "図を画像で保存" }).click()]);
  const png = await d.path(); ok(fs.statSync(png).size > 5000, "図の画像", fs.statSync(png).size);
  if (process.env.KEEP) fs.copyFileSync(png, `${process.env.KEEP}/chart.png`);
  // トレース
  await page.getByRole("tab", { name: "トレース" }).click();
  for (const name of ["おつり計算", "1日1回ずつ増やす腹筋", "ポイント3倍の日"]) {
    await page.getByRole("button", { name }).click();
    for (let i = 0; i < 60 && !(await page.locator("#panel-trace .say.good").count()); i++) {
      const q = await page.locator(".quiz .q").textContent(), heads = await page.locator("#panel-trace th").allTextContents(), v = Object.fromEntries((await page.locator("#panel-trace tbody tr").last().locator("td").allTextContents()).map((x, j) => [heads[j], Number(x)]));
      const num = (x) => (/^\d+$/.test(x) ? Number(x) : v[x]), body = q.match(/「(.+?)」/)[1];
      if (i === 3 && name === "おつり計算") { await page.fill("#guess", "999").catch(() => {}); await page.getByText("答える").click().catch(() => {}); await shot("trace"); }
      let r;
      if (/偶数/.test(body)) r = v.日 % 2 ? "いいえ" : "はい"; else if (/≧/.test(body)) { const [a, b] = body.split(" ≧ "); r = num(a) >= num(b) ? "はい" : "いいえ"; } else if (/≦/.test(body)) { const [a, b] = body.split(" ≦ "); r = num(a) <= num(b) ? "はい" : "いいえ"; }
      else if (/表示/.test(body)) r = String(v[body.replace("を表示する", "")]);
      else { const [a, op, b] = body.split("← ")[1].split(" "); r = String(op === "＋" ? num(a) + num(b) : op === "−" ? num(a) - num(b) : num(a)); }
      if (/^(はい|いいえ)$/.test(r)) await page.locator(".quiz").getByRole("button", { name: r }).click(); else { await page.fill("#guess", r); await page.getByText("答える").click(); }
    }
    ok(await page.locator("#panel-trace .say.good").count() === 1, `トレース ${name}`, await page.locator("#panel-trace .say").textContent().catch(() => ""));
  }
  await shot("trace-end");
  // 自由に作る
  await page.getByRole("tab", { name: "自由に作る" }).click();
  const P = page.locator("#panel-free");
  for (const name of ["星をかく", "広がるうずまき", "九九の段", "6が出るまでサイコロ"]) {
    await P.getByRole("button", { name }).click();
    await P.getByRole("button", { name: "動かす", exact: true }).click();
    await P.getByRole("button", { name: "動かす", exact: true }).waitFor({ timeout: 90000 });
    ok(/最後まで動いたな/.test(await P.locator(".band").textContent()), `見本 ${name}`);
    if (name === "九九の段") ok((await P.locator(".printed span").allTextContents()).join() === "7,14,21,28,35,42,49,56,63", "九九", await P.locator(".printed").textContent());
    await shot(`free-${name}`);
  }
  await P.getByRole("button", { name: "全部はずす" }).click();
  await P.locator('[data-id="calc"]').click(); await P.locator(".plus").first().click();
  await P.getByLabel("右の値").fill("３");
  ok(/x ← x ＋ 3/.test(await P.locator(".node").first().textContent()), "中身を書きかえる", await P.locator(".node").first().textContent());
  await P.getByRole("button", { name: "動かす", exact: true }).click();
  ok(/まだ値が入っていません/.test(await P.locator(".say.bad").textContent()), "値のない変数を教える");
  await P.locator("summary", { hasText: "Python" }).click();
  await shot("free-error");
  await page.getByRole("tab", { name: "まとめと提出" }).click();
  await page.fill("#r0", "ためし書き");
  await shot("result");
  await page.getByText("記録を提出用に出す").click();
  const rec = await page.locator("#rec").textContent();
  ok((!half || /14 \/ 14 クリア/.test(rec)) && /おつり計算/.test(rec), "記録に移る");
  await shot("record");
  await page.getByText("教材にもどる").click();
  if (!half) return;
  await page.goto(page.url().split("#")[0] + "#task=gate"); await page.reload();
  ok(await page.locator(".work h2").textContent() === "駅の改札（2つに分ける分岐）" && await page.locator(".node").count() === 4, "課題への直接リンクと、作った図の保存");
};
