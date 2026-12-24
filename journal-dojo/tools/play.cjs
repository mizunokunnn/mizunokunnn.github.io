/** 画面を自動で操作して確かめる。PLAYWRIGHT=<場所> node tools/play.cjs index.html 幅x高さ 出力先
 *  全単元を通しで解き（わざとまちがえる問題もまぜる）、試合、記録、保存、はみ出し、外部通信を見る */
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
(async () => {
  const [, , file, size, out] = process.argv, [w, h] = size.split("x").map(Number);
  require("fs").mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), url = "file://" + require("path").resolve(file);
  p.setDefaultTimeout(4000);
  const bad = []; let n = 0;
  p.on("pageerror", (e) => bad.push("ERR " + e.message)); p.on("console", (m) => m.type() === "error" && bad.push("console " + m.text()));
  p.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) bad.push("通信 " + r.url()); });
  const over = async (t) => { const o = await p.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth + 1) r.push("横スクロール"); for (const e of document.querySelectorAll("button,p,h1,h2,h3,b,td,input,strong")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== "inline")) r.push(e.className + ":" + (e.textContent || e.value).slice(0, 20)); } return r; }); if (o.length) bad.push(`はみ出し ${t} ${o.slice(0, 4)}`); };
  const shot = async (t, full) => { await p.waitForTimeout(600); await over(t); await p.screenshot({ path: `${out}/${String(++n).padStart(2, "0")}_${t}.png`, fullPage: !!full }); };
  const btn = (t) => p.getByRole("button", { name: t, exact: true });
  await p.goto(url); await shot("home", true);
  /** 答えはわざと1回まちがえて、朱書きから読む。次の「もう一度」は数字が変わるので、答えの形だけ使う */
  const topics = await p.locator(".tag strong").allTextContents();
  const fill = async (dr, cr) => {
    for (const [s, l] of [["借方", dr], ["貸方", cr]]) for (let i = 0; i < l.length; i++) {
      const cell = p.locator("fieldset", { hasText: s }).first().locator(".row").nth(i);
      if (!(await cell.count())) await p.locator("fieldset", { hasText: s }).first().locator(".more").click();
      await cell.locator(".acc").click();
      await p.locator(".chips button").filter({ hasText: new RegExp(`^\\d${l[i][0]}$`) }).click();
      await p.keyboard.type(String(l[i][1]));
    }
  };
  const answer = () => p.evaluate(() => [...document.querySelectorAll(".after .model .side, details[open] .model .side")].map((s) => [...s.querySelectorAll(".ans")].map((a) => [a.querySelector("b").textContent, Number(a.querySelector(".num").textContent.replace(/,/g, ""))])));
  let q = 0;
  for (const t of topics) {
    await p.locator(".tag", { hasText: t }).first().click();
    for (;;) {
      q++;
      const first = (await p.locator(".chips button").first().textContent()).slice(1);
      await fill([[first, 1000]], []);
      if (q === 3) await shot("稽古_入力");
      await over("入力 " + q);
      await btn("答え合わせ").click(); await over("答え " + q);
      if ([3, 20, 60].includes(q)) await shot("稽古_まちがい", true);
      if (!(await p.locator(".model .ans").count())) bad.push("答えが出ない " + t);
      const next = btn("次の問題へ");
      if (await next.count()) await next.click(); else { await btn("稽古を終える").click(); break; }
    }
    if (t === topics[0]) await shot("稽古_終わり");
    await btn("入口へもどる").click();
  }
  // 正解の流れ：数字が変わらない形で確かめるため、乱数を固定する
  await p.addInitScript(() => { Math.random = () => 0.37; });
  await p.goto(url + "?x=1#fixed"); await btn("ヒント").click(); await shot("ヒント");
  await btn("答え合わせ").click(); if (!(await p.locator(".note", { hasText: "科目を" }).count())) bad.push("空の答えに注意が出ない");
  for (let i = 0; i < 9; i++) {
    const first = (await p.locator(".chips button").first().textContent()).slice(1);
    await fill([[first, 1]], []); await btn("答え合わせ").click();
    const [dr, cr] = await answer();
    await btn("数字を変えてもう一度").click(); await fill(dr, cr);
    if (i === 7) await shot("4行の入力", true);
    await btn("答え合わせ").click();
    if (!(await p.locator(".verdict.ok").count())) bad.push("正しい答えが正解にならない " + JSON.stringify([dr, cr]));
    if (i === 7) await shot("正解", true);
    await btn("次の問題へ").click();
  }
  // キーボードだけで入れる：番号、金額、Enter、番号、金額、→、番号
  await p.locator(".acc").first().focus(); await p.keyboard.press("1"); await p.keyboard.type("5"); await p.keyboard.press("Enter"); await p.keyboard.press("2"); await p.keyboard.type("6"); await p.keyboard.press("Enter"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("1"); await p.keyboard.type("11");
  const got = await p.locator(".amt").evaluateAll((l) => l.map((x) => x.value).join()); if (got !== "5,6,,11,,") bad.push("キー操作 " + got);
  // 金額のあとに科目をおすと、次の行に入る
  await p.locator(".chips button").nth(2).click(); if ((await p.locator(".acc.empty").count()) !== 2) bad.push("次の行に入らない");
  await btn("道場の入口へ").click(); await shot("だるま", true);
  await p.locator("#keep").check(); if (!(await p.evaluate(() => localStorage.length))) bad.push("保存されない");
  await p.goto(url + "?x=2"); if ((await p.locator(".master strong").textContent()) !== "9") bad.push("進みがもどらない");
  await p.locator("#keep").uncheck(); if (await p.evaluate(() => localStorage.length)) bad.push("消えない");
  await btn("15問の試合").click(); await fill([[(await p.locator(".chips button").first().textContent()).slice(1), 5000]], []); await shot("試合", true);
  await btn("次へ").click(); await p.locator("nav button").nth(14).click(); await btn("採点する").click(); await btn("採点する").click(); await shot("結果");
  await p.locator("details").nth(0).locator("summary").click(); await shot("結果_くわしく", true);
  await btn("記録を見る・提出する").click(); await shot("記録");
  await btn("道場にもどる").click();
  await btn("道場の入口へ").click(); await p.locator("#term-new").check(); await shot("4月から", true);
  if (await p.locator(".tag", { hasText: "約束手形" }).count()) bad.push("4月からの範囲に手形が残る");
  await btn("勘定科目の一覧").click(); await shot("一覧", true);
  console.log(`${size} 全${q}問を通した`, bad.length ? bad.slice(0, 40).join("\n") : "問題なし");
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
