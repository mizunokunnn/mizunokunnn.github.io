/** 全部の科目を3つの遊び方で通し、正誤の判定・記録・はみ出し・外部通信を確かめる。画像は第1引数のフォルダへ */
const { chromium } = require(process.env.PLAYWRIGHT || "/opt/node-tools/node_modules/playwright");
const out = process.argv[2] || "/tmp", url = "file://" + require("path").resolve(__dirname, "../index.html");
(async () => {
  const { ACCOUNTS, inTerm } = await import("../../shared/accounts.ts");
  const by = new Map(ACCOUNTS.map((a) => [a.name, a])), { SCENES } = await import("../src/scenes.ts");
  const b = await chromium.launch(), errs = [];
  await Promise.all([[1100, 800, "pc"], [375, 720, "sp"]].flatMap((x) => ["old", "new"].map((t) => [...x, t])).map(async ([w, h, tag, term]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    p.on("request", (r) => /^(file|data|blob):/.test(r.url()) || errs.push("通信 " + r.url()));
    await p.goto(url);
    const wide = async (at) => { const n = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (n > 0) errs.push(`${tag} ${at} 横に${n}pxはみ出し`); };
    const shot = (n) => p.screenshot({ path: `${out}/${tag}-${n}.png` });
    await p.click(term === "old" ? "label:has-text('2027年3月まで')" : "label:has-text('2027年4月から')"); await p.click("label:has-text('全部')");
    if (term === "old") await shot("home"); await wide("最初");
    for (const m of ["kind", "scene", "side"]) {
      const want = ACCOUNTS.filter((a) => inTerm(a, term) && (m === "scene" || (m === "kind" ? !["評価勘定", "その他"].includes(a.kind) : a.kind !== "その他")));
      await p.click(`.mode.${m}`);
      const seen = new Set(); let miss = 0;
      for (let i = 0; i < want.length; i++) {
        let name, ans;
        if (m === "scene") { const t = (await p.textContent(".text")); const s = SCENES.find((x) => x.text.replaceAll("**", "") === t); name = ans = s.name; }
        else { name = await p.textContent(".word strong"); const a = by.get(name); if (m === "kind") ans = a.kind; else { const up = !(await p.textContent(".word h2 span")).includes("減った"); ans = (["資産", "費用"].includes(a.kind)) === up ? "借方" : "貸方"; } }
        seen.add(name);
        const bad = i % 9 === 4;
        if (term === "old" && i === 7) await shot(m);
        await p.click(bad ? `.pick:not([data-c="${ans}"])` : `.pick[data-c="${ans}"]`);
        const head = await p.textContent(".talk h3");
        if (bad) { miss++; if (head !== `正解は「${ans}」`) errs.push(`${m} ${name} ${head}`); } else if (head !== "正解") errs.push(`${m} ${name} ${head}`);
        await wide(`${m} ${name}`);
        if (term === "old" && i === 13) await shot(m + "-ng"); if (term === "old" && i === 14) await shot(m + "-ok");
        await p.keyboard.press("Enter");
      }
      if (seen.size !== want.length) errs.push(`${m} ${seen.size}/${want.length}`);
      const r = await p.textContent(".result h1"); if (r !== `${want.length}問中 ${want.length - miss}問 正解`) errs.push(r);
      if (term === "old" && m === "scene") await shot("result"); await wide("結果");
      await p.click("text=最初の画面へ");
    }
    await p.click("text=科目の一覧を見る"); await wide("一覧"); if (term === "old") await shot("list"); await p.click("text=最初の画面へ");
    await p.click("text=学習の記録を出す"); await wide("記録"); if (term === "old") await shot("record");
    const [d] = await Promise.all([p.waitForEvent("download"), p.click("text=画像で保存")]); if (term === "old") await d.saveAs(`${out}/${tag}-save.png`);
    await p.close();
  }));
  // 制限つきの枠（アプリ内プレビュー）でも動くか
  const p = await b.newPage(); p.on("pageerror", (e) => errs.push("枠 " + e.message));
  await p.setContent('<iframe sandbox="allow-scripts" style="width:900px;height:700px"></iframe>');
  await p.evaluate((h) => { document.querySelector("iframe").srcdoc = h; }, require("fs").readFileSync(url.slice(7), "utf8")); await p.waitForTimeout(400);
  await p.frames()[1].click(".mode.side"); await p.frames()[1].click(".pick"); await p.frames()[1].waitForSelector(".talk h3");
  await b.close(); console.log(errs.length ? [...new Set(errs)].slice(0, 30).join("\n") : "すべて通過"); process.exit(errs.length ? 1 : 0);
})();
