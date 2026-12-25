// 教材を実際の画面で動かして確かめる。使い方: PLAYWRIGHT=<場所> LC_ALL=C.UTF-8 node play.cjs <教材名|all> [画像の保存先]
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const path = require("node:path");
const [, , which = "all", shots] = process.argv;
let failed = 0;
const ok = (pass, name, more = "") => { if (!pass) failed++; console.log(pass ? "ok" : "NG", name, more); };
const SCRIPTS = {
  "mail-check": async (page, shot) => {
    await page.locator(".spot").first().click();
    await shot("1");
    for (let i = 0; i < 10; i++) {
      const title = await page.locator(".mail h2").textContent();
      const kind = /停止しました|別の端末|お荷物/.test(title) ? "フィッシング詐欺" : /ご請求/.test(title) ? "ワンクリック詐欺" : /90％/.test(title) ? "ショッピング詐欺" : /あした/.test(title) ? "フィッシング詐欺" : "本物";
      await page.getByRole("group", { name: "判定" }).getByText(kind, { exact: true }).click();
      await page.locator(".stamp").waitFor({ state: "detached" });
    }
    await page.click("#open");
    await shot("2");
    await page.getByRole("tab", { name: "まとめと提出" }).click();
    ok((await page.locator("#panel-result .count").getAttribute("aria-label")) === "10通のうち 9通が正解", "採点");
    await page.fill("#r0", "ためし書き");
    await shot("3");
    await page.getByText("記録を提出用に出す").click();
    ok((await page.locator("#rec textarea").first().inputValue()) === "ためし書き", "記録に移る");
    await shot("4");
  },
  "design-fix": async (page, shot) => {
    // 直した例のデータを使い、実際の操作で直していく
    const code = require("esbuild").buildSync({ entryPoints: [path.resolve(__dirname, "../../design-fix/src/data.ts")], bundle: true, write: false, format: "cjs" }).outputFiles[0].text;
    const mod = { exports: {} }; new Function("module", "exports", code)(mod, mod.exports);
    const { LESSONS, WORKS, SCREEN, PALETTE } = mod.exports;
    const color = (hex) => PALETTE.find((p) => p[1] === hex)[0];
    const solve = async (panel, task) => {
      const root = page.locator(panel), box = (id) => root.locator(`.edit [data-id="${id}"]`);
      ok((await root.locator(".checks .ng").count()) > 0, `${task.id} 最初は未完成`);
      for (const it of task.items) {
        const to = task.good[it.id];
        if (!to) continue;
        await box(it.id).focus(); await page.keyboard.press("Enter");
        if (to.hide) { await root.getByRole("button", { name: "しまう", exact: true }).click(); continue; }
        if (to.t) await root.getByRole("button", { name: to.t, exact: true }).click();
        if (to.s && !it.deco) while (true) { const s = Number(await root.locator(".num").textContent()); if (s === to.s) break; await root.getByRole("button", { name: s < to.s ? "大きくする" : "小さくする" }).click(); }
        if (to.s && it.deco) for (let s = it.s; s < to.s; s += 20) await root.getByRole("button", { name: "大きくする" }).click();
        if (to.b !== undefined && !!it.b !== to.b) await root.getByRole("button", { name: "太字" }).click();
        if (to.c && to.c !== it.c) await root.getByRole("button", { name: `文字の色 ${color(to.c)}`, exact: true }).click();
        if ("f" in to && to.f !== it.f) await root.getByRole("button", { name: `ラベルの色 ${to.f ? color(to.f) : "なし"}`, exact: true }).click();
      }
      if (task.goodBg) await root.getByRole("button", { name: `背景の色 ${color(task.goodBg)}`, exact: true }).click();
      for (const it of task.items) {
        const to = task.good[it.id];
        if (!to || to.hide || (to.x === undefined && to.y === undefined)) continue;
        await box(it.id).focus(); await page.keyboard.press("Enter");
        // 4きざみの矢印キーで近づける
        for (const [k, a, b] of [["x", "ArrowRight", "ArrowLeft"], ["y", "ArrowDown", "ArrowUp"]]) { let d = Math.round(((to[k] ?? it[k]) - it[k]) / 4); for (; Math.abs(d) >= 5; d -= Math.sign(d) * 5) await page.keyboard.press(`Shift+${d > 0 ? a : b}`); for (; d; d -= Math.sign(d)) await page.keyboard.press(d > 0 ? a : b); }
      }
    };
    const clear = async (panel, name) => { const ng = await page.locator(`${panel} .checks .ng`).allTextContents(); ok(!ng.length, `${name} 点検が全部できる`, ng.join(" / ")); };
    await shot("1");
    await page.getByText("3秒だけ見る").click();
    await shot("2");
    await page.locator("#panel-learn .quiz").getByText("月曜").click();
    await shot("3");
    // 1枚目はマウスで動かす
    const { mon, ...others } = LESSONS[0].good;
    for (const [id, to] of [["mon", { x: 40, y: 400 }], ...Object.entries(others), ["mon", mon]]) { // 月曜は、ほかと重ならないように先によけておく
      const p = page.locator(`#panel-learn .edit [data-id="${id}"]`); await p.scrollIntoViewIfNeeded();
      const b = await p.boundingBox(), s = await page.locator("#panel-learn .edit svg").boundingBox(), k = s.width / 640;
      await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.mouse.move(b.x + 40, b.y + 30); await page.mouse.move(s.x + to.x * k + 5, s.y + to.y * k + 5, { steps: 4 }); await page.mouse.up();
    }
    await clear("#panel-learn", "近接");
    await page.locator("#panel-learn").getByText("直した例を見る").click();
    await shot("4");
    for (const l of LESSONS.slice(1)) {
      await page.locator("#panel-learn").getByText("次のお知らせへ").click();
      await page.getByText("テストをとばして直す").click();
      await shot(`5${l.id}`);
      await solve("#panel-learn", l);
      await clear("#panel-learn", l.principle);
    }
    await shot("6");
    await page.getByText("注文画面を直しに行く").click();
    const order = async (ids) => { await page.getByRole("button", { name: "使い始める" }).click(); for (const id of ids) await page.locator(`.use [data-id="${id}"]`).click(); };
    await order(["title", "curry", "large", "takeout", "order"]);
    ok(/1回/.test(await page.locator("#panel-screen tbody").textContent()), "押しまちがいを数える");
    await shot("7");
    await solve("#panel-screen", SCREEN);
    await clear("#panel-screen", "注文画面");
    await page.getByText("この画面を使ってみる").click();
    await order(["ramen", "normal", "here"]);
    await shot("8");
    await page.locator('.use [data-id="order"]').click();
    ok((await page.locator("#panel-screen tbody tr").count()) === 2, "2回目の記録");
    await shot("9");
    await page.getByText("ポスターを直しに行く").click();
    for (const w of [...WORKS].reverse()) {
      await shot("a");
      await page.locator(".pickwork", { hasText: w.title }).click();
      await shot(`b${w.id}`);
      await solve("#panel-poster", w);
      await clear("#panel-poster", w.title);
      await page.locator("#panel-poster").getByText("直した例を見る").click();
      await shot(`c${w.id}`);
      if (w !== WORKS[0]) await page.getByText("別のポスターを選ぶ").click();
    }
    await page.getByText("となりの人に見せる").click();
    await page.getByText("3秒だけ見る").click();
    await page.locator("#panel-poster .quiz").getByText("10時").click();
    await page.fill("#eye", "題"); await page.fill("#comment", "日にちが見やすい");
    await page.getByText("意見を残す").click();
    const [file] = await Promise.all([page.waitForEvent("download"), page.locator("#panel-poster").getByText("作品を画像で保存").click()]);
    ok(/文化祭/.test(file.suggestedFilename()), "画像の保存", file.suggestedFilename());
    if (shots) await file.saveAs(`${shots}/design-fix-saved-${page.viewportSize().width}.png`);
    await page.getByRole("tab", { name: "3つの手法" }).click();
    for (const n of ["れんがの壁", "木", "鳥", "流し台の模様", "光と影"]) await page.locator("#panel-method").getByRole("button", { name: n, exact: true }).click();
    const facts = page.locator(".fact");
    await facts.nth(0).getByText("表", { exact: true }).click();
    for (const [i, n] of ["地図", "折れ線グラフ", "帯グラフ", "表"].entries()) await facts.nth(i).getByRole("button", { name: n, exact: true }).click();
    for (const [t, k] of [["8時", "日程"], ["10時", "日程"], ["15時", "日程"], ["水筒", "持ち物"], ["べんとう", "持ち物"], ["雨具", "持ち物"], ["列を", "約束"], ["館内", "約束"], ["困ったら", "約束"]]) { await page.locator(".pool .card", { hasText: t }).click(); await page.getByText(`「${k}」に入れる`).click(); }
    ok((await page.locator("#panel-method .say.good").count()) === 2 && (await page.locator(".fact .good").count()) === 4, "3つの手法");
    await shot("d");
    await page.getByRole("tab", { name: "まとめと提出" }).click();
    await page.fill("#r0", "ためし");
    await shot("e");
    await page.getByText("記録を提出用に出す").click();
    ok(await page.evaluate(() => { const a = document.querySelector("#rec .rec-who").getBoundingClientRect(), b = document.querySelector("#rec .rec-doc").getBoundingClientRect(); return a.left >= b.left && a.bottom <= b.bottom; }), "名前の欄が記録の中にある");
    ok(/抽象化：できた/.test(await page.locator("#rec").textContent()) && /日にちが見やすい/.test(await page.locator("#rec").textContent()), "記録に移る");
    await page.locator("#rec textarea").first().fill("直した");
    await shot("f");
    await page.getByText("教材にもどる").click();
    ok((await page.locator("#r0").inputValue()) === "直した", "記録で直した文がもどる");
    await page.reload();
    await page.locator(".go").click();
    await page.getByRole("tab", { name: "まとめと提出" }).click();
    ok((await page.locator("#r0").inputValue()) === "直した", "再読みこみしても残る");
  },
  "ai-words": async (page, shot) => {
    for (let i = 0; i < 12 && !(await page.locator(".made li").count()); i++) await page.getByText("確率にまかせて選ぶ").click();
    ok((await page.locator(".made li").count()) === 1, "文ができる", await page.locator(".made li").textContent());
    await page.getByText("もう1文つくる").click();
    await page.fill("#mine", "朝は納豆を食べる");
    await page.getByLabel("入れる回数").selectOption("20");
    await page.getByText("学習させる", { exact: true }).click();
    const first = await page.locator(".bar").first().textContent();
    ok(/^朝\d+%/.test(first), "学習で確率が変わる", first);
    await page.locator(".bar").first().click();
    await shot("1");
    await page.getByRole("tab", { name: "もっともらしい誤り" }).click();
    for (const [ken, look, zero] of [["0", "4", true], ["9", "4", false], ["0", "1", false]]) {
      await page.selectOption("#ken", ken);
      await page.locator("#look").fill(look);
      await page.getByText("10回答えさせる").click();
      await page.getByRole("button", { name: "資料で確かめる" }).click();
      const say = await page.locator("#panel-mistake .say strong").textContent();
      ok(/ 0回/.test(say) === zero, `誤りの数 ken${ken} look${look}`, say);
    }
    await shot("2");
    await page.getByRole("tab", { name: "使い方のルール" }).click();
    for (const li of await page.locator(".cases>li").all()) await li.getByText("使ってよい", { exact: true }).click();
    await page.fill("#r0", "ためし");
    await shot("3");
    await page.getByText("記録を提出用に出す").click();
    ok((await page.locator("#rec textarea").first().inputValue()) === "ためし", "記録に移る");
    await page.locator("#rec textarea").first().fill("直した");
    await page.getByText("教材にもどる").click();
    ok((await page.locator("#r0").inputValue()) === "直した", "記録で直した文がもどる");
  },
  "digital-lab": async (page, shot) => {
    await page.waitForFunction(() => document.querySelectorAll("#panel-image tbody tr").length === 3);
    await page.getByText("この条件を記録する").click();
    await shot("1");
    await page.locator("#cols").fill("2"); await page.locator("#bits").fill("2");
    ok(/576 B/.test(await page.locator("#panel-image .calc").textContent()), "画像の計算 32×24×3×2÷8", await page.locator("#panel-image .calc").textContent());
    await page.getByRole("button", { name: "会場案内の図" }).click();
    await page.waitForTimeout(400);
    ok(true, "図の圧縮", await page.locator("#panel-image tbody").textContent());
    await shot("2");
    await page.getByRole("tab", { name: "音" }).click();
    ok(/12,000 B/.test(await page.locator("#panel-sound .calc").textContent()), "音の計算");
    await page.getByText("この条件で鳴らす").click();
    ok(/鳴らして/.test(await page.locator("#panel-sound .sub").last().textContent()), "音が鳴る");
    await shot("3");
    await page.getByRole("tab", { name: "2進数" }).click();
    await page.locator(".bulb").first().click();
    ok(/＝ 205$/.test(await page.locator("#panel-number .calc").textContent()), "2進数");
    await shot("4");
    await page.getByRole("tab", { name: "計算の練習" }).click();
    for (const kind of (await page.locator("#kind option").allTextContents()).slice(1)) for (let i = 0; i < 6; i++) {
      await page.selectOption("#kind", { label: "まぜて出す" }); await page.selectOption("#kind", { label: kind });
      const q = await page.locator(".ask").textContent();
      await page.fill("#ans", "9z"); await page.getByRole("button", { name: "答え合わせ" }).click();
      await page.getByText("解き方と答えを見る").click();
      const a = (await page.locator("#panel-drill .say p").last().textContent()).replace("答えは ", "");
      const n = (q.match(/[\d,.]+/g) || []).map((x) => Number(x.replace(/,/g, "")));
      const want = kind === "2進数から10進数" ? String(parseInt(String(n[1]), 2)) : kind === "10進数から2進数" ? n[1].toString(2) : kind === "画像のデータ量" ? String(n[0] * n[1] * n[3] / 8) : kind === "動画のデータ量" ? String(n[0] * n[1] * 3 * n[5] * n[7]) : a;
      ok(a === want && !/NaN|undefined/.test(q + a) && (!/^\d+$/.test(a) || Number.isInteger(Number(a))), `${kind}`, `${q} → ${a}`);
    }
    await shot("5");
    await page.getByRole("tab", { name: "まとめと提出" }).click();
    await page.getByText("記録を提出用に出す").click();
    ok(/64×48画素/.test(await page.locator("#rec").textContent()), "記録に移る");
  },
  "web-studio": async (page, shot) => {
    const frame = page.frameLocator('iframe[title="できあがり"]');
    const goals = async () => { await page.waitForTimeout(700); return page.locator(".goals .ask").textContent(); };
    const write = async (k, text) => {
      await page.getByRole("tab", { name: k }).click();
      await page.locator(".host:not([hidden]) .cm-content").click();
      await page.keyboard.press("Control+a"); await page.keyboard.press("Delete");
      await page.evaluate((t) => document.execCommand("insertText", false, t), text);
      await page.waitForTimeout(700);
    };
    ok((await frame.locator("h1").textContent()) === "推しの名前", "ひな形が出る");
    ok(/2 \/ 5|1 \/ 5/.test(await goals()), "目標", await goals());
    await page.getByRole("button", { name: "見本を開く" }).click();
    ok(/5 \/ 5/.test(await goals()), "見本はHTMLの目標を満たす", await goals());
    await page.getByRole("tab", { name: "CSS" }).click();
    ok(/5 \/ 5/.test(await goals()), "見本はCSSの目標を満たす", await goals());
    await shot("1");
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "保存", exact: true }).click()]);
    const file = `/tmp/web-studio-test-${page.viewportSize().width}.html`; await d.saveAs(file);
    ok(d.suggestedFilename() === "夜の水族館.html", "作品の名前", d.suggestedFilename());
    for (const [k, t, want] of [["HTML", "<h1>あ</h1>\n<p>い", "2行目"], ["HTML", "<h1>あ</p>", "<h1> が閉じて"], ["HTML", "＜h1＞", "全角"], ["HTML", '<img src="a>', "閉じ忘れ"], ["CSS", "h1 {\n  color: red\n  margin: 1px;\n}", "; が抜けて"], ["CSS", "h1 {\n  colr: red;\n}", "colr"], ["CSS", "h1 {\n  color: rad;\n}", "rad"], ["CSS", "h1 {\n  color: red;\nh2 {\n color: red;\n}", "閉じて"]]) {
      if (k === "CSS") await write("HTML", "<h1>あ</h1>");
      await write(k, t);
      const got = await page.locator(".problem").textContent();
      ok(got.includes(want), `まちがい ${JSON.stringify(t)}`, got);
    }
    await write("HTML", '<h1>x</h1><script>parent.document.title="NG"</script><img src="https://example.com/a.png" onerror="parent.document.title=1"><a href="https://example.com/">y</a>');
    await frame.locator("a").click().catch(() => {});
    ok((await page.title()) === "Webページ工房" && /リンク先は/.test(await page.locator("#toast").textContent()), "スクリプトは動かず、外のページも開かない");
    await page.locator('input[accept=".html,.htm"]').setInputFiles(file);
    await write("CSS", "h1 {\n  color: red;\n}\n");
    ok((await frame.locator("h1").textContent()) === "夜の水族館", "保存した作品を開ける");
    await page.getByRole("tab", { name: "画像" }).click();
    await page.locator("#toast").waitFor({ state: "hidden", timeout: 12000 });
    await page.getByRole("button", { name: "画像を選ぶ" }).click();
    ok(/だれの画像かを選んで/.test(await page.locator(".warn").textContent()), "だれの画像かを選ばないと入れられない");
    await shot("2");
    await page.locator("#pictures").getByText("guitar.svg").click();
    await page.waitForTimeout(600);
    ok((await frame.locator('img[data-file="guitar.svg"]').count()) === 1, "画像が入る");
    await page.selectOption("#origin", { index: 1 });
    await page.locator('input[accept="image/*"]').setInputFiles({ name: "my photo.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64") });
    await page.waitForTimeout(600);
    ok((await frame.locator('img[data-file="myphoto.png"]').count()) === 1 && /自分で描いた/.test(await page.locator("#pictures li").textContent()), "自分の画像が入る");
    const before = await page.locator(".cm-editor").first().evaluate((e) => getComputedStyle(e).fontSize);
    await page.getByRole("button", { name: "文字を大きく" }).click();
    ok(before === "18px" && (await page.locator(".cm-editor").first().evaluate((e) => getComputedStyle(e).fontSize)) === "20px", "文字の大きさ");
    await page.getByRole("button", { name: "ひな形に戻す" }).click(); await page.waitForTimeout(600);
    ok((await frame.locator("h1").textContent()) === "推しの名前", "ひな形に戻る");
    await page.locator("#toast button").click(); await page.waitForTimeout(600);
    await shot("3");
    // 課題：最初は未クリア、答えの例でクリア、次へ進む
    const { TASKS } = await import("../../web-studio/src/tasks.ts");
    const own = await frame.locator("body").innerText();
    await page.getByRole("button", { name: "課題", exact: true }).click();
    const total = await page.locator("#list li").count(), seen = new Set();
    await shot("4");
    await page.locator("#list li button").first().click();
    for (let n = 1; n <= total; n++) {
      await page.waitForTimeout(500);
      const name = await page.locator(".task h3").textContent(), sum = page.locator(".task > ul li"), done = page.locator(".task > ul li.done");
      seen.add(name);
      ok((await done.count()) < (await sum.count()) && !(await page.locator(".end .headline").count()), "はじめは未クリア", `${name} ${await done.count()}/${await sum.count()}`);
      const a = { html: TASKS[n - 1].html, css: TASKS[n - 1].css, ...TASKS[n - 1].answer };
      await write("HTML", a.html); await write("CSS", a.css);
      ok((await page.locator(".end .headline").count()) === 1, "答えの例でクリア", name);
      if ([4, 11, 15].includes(n)) await shot(`5-${n}`);
      if (n < total) await page.locator(".end .run").click();
    }
    ok(seen.size === total, "課題を順に進める", total);
    await page.reload(); await page.waitForTimeout(700);
    ok((await page.locator(".end .headline").count()) === 1 && /#task=check/.test(page.url()), "読みこみ直しても課題が残る");
    await page.getByRole("button", { name: "課題一覧", exact: true }).click();
    ok((await page.locator("#list-count").textContent()) === `${total} / ${total} クリア`, "クリアの記録");
    await page.getByRole("button", { name: "閉じる" }).click();
    await page.getByRole("button", { name: "自分の作品にもどる" }).click(); await page.waitForTimeout(700);
    ok((await frame.locator("body").innerText()) === own, "自分の作品はそのまま");
    await page.getByRole("button", { name: "ふり返りを提出" }).click();
    ok(/課題のクリア (\d+) \/ \1/.test(await page.locator("#rec").textContent()), "記録に課題の数が入る");
    ok(/夜の水族館/.test(await page.locator("#rec").textContent()), "記録に移る");
  },
  "cipher-lab": async (page, shot) => {
    const tab = (name) => page.getByRole("tab", { name }).click();
    ok((await page.locator("#caesar-out").textContent()) === "PHHW DW QLQH", "シーザー暗号");
    while (await page.getByText("鍵を5つずつ試す").isEnabled()) await page.getByText("鍵を5つずつ試す").click();
    for (const b of await page.locator(".tries button").all()) { await b.click(); if (await page.locator("#panel-caesar .say.good").count()) break; }
    ok((await page.locator("#panel-caesar .say.good").count()) === 1, "総当たりで破れる");
    await shot("1");
    await tab("共通鍵");
    ok((await page.locator("#got").textContent()) === "9JI", "同じ鍵で戻る");
    await page.fill("#kb", "91");
    ok((await page.locator("#got").textContent()) !== "9JI", "違う鍵では戻らない");
    await page.locator("details summary").click();
    await shot("2");
    await tab("公開鍵");
    for (let i = 0; i < 60; i++) {
      const v = await page.evaluate(() => { const t = (l) => [...document.querySelectorAll("#panel-public button")].find((b) => b.textContent === l); t("ソラが新しい鍵を作る").click(); const h = document.querySelector("#hour"); h.value = String(8 + Math.floor(Math.random() * 13)); h.dispatchEvent(new Event("change")); t("秘密鍵で開ける").click(); t("公開鍵で開けてみる").click(); return [document.querySelector("#hour").value + "時", document.querySelector("#opened").textContent, document.querySelector("#panel-public .net p:last-child").textContent]; });
      if (v[0] !== v[1] || v[2].includes(` ${parseInt(v[0])}。`)) ok(false, "RSA", v.join(" "));
    }
    ok(true, "RSA 60組");
    await shot("3");
    await tab("ハッシュ");
    ok(/けたが違います/.test(await page.locator("#panel-hash .calc").textContent()), "ハッシュ");
    await shot("4");
    await tab("デジタル署名");
    const verify = async () => { await page.getByRole("button", { name: "署名を確かめる" }).click(); return page.locator("#panel-sign .you .say strong").textContent(); };
    ok(/^一致。/.test(await verify()), "正しい署名");
    await page.fill("#received", "土曜の撮影は、8時に港へ集合。");
    ok(/一致しません/.test(await verify()), "書きかえが分かる");
    await page.getByText("なりすまして署名する").click();
    ok(/一致しません/.test(await verify()), "なりすましが分かる");
    await shot("5");
    await tab("つなげて使う");
    const want = ["ブラウザが、サ", "サーバーが、", "ブラウザが、認", "公開鍵のしくみ", "共通鍵で暗号化"];
    await page.getByText("順番を確かめる").click();
    for (let i = 0; i < 5; i++) for (;;) { const t = await page.locator(".flow li>span:not(.move)").allTextContents(); const at = t.findIndex((x) => x.startsWith(want[i])); if (at === i || at < 0) break; await page.locator(".flow li").nth(at).getByText("上へ").click(); }
    await page.getByText("順番を確かめる").click();
    ok((await page.locator("#panel-tls .say.good").count()) === 1, "順番の正解");
    await shot("6");
    await page.getByText("記録を提出用に出す").click();
    ok(/2回目で正解/.test(await page.locator("#rec").textContent()), "記録に移る");
  },
  "data-cleaning": async (page, shot) => {
    const { ISSUES } = await import("../../data-cleaning/src/data.ts");
    const tab = (name) => page.getByRole("tab", { name, exact: true }).click();
    // データの種類：全部のカードを、正解するまで順に押す
    for (let i = 0; i < 10; i++) {
      for (const b of await page.locator(".shelfbtn").all()) { await b.click(); if (await page.locator(".sort .say.good").count()) break; }
      if (i === 4) await shot("1");
      if (i < 9) await page.getByRole("button", { name: "次のカード" }).click();
    }
    ok((await page.locator(".shelf li").allTextContents()).length === 10, "カードが棚に入る");
    for (const li of await page.locator(".from li").all()) for (const b of await li.locator(".btn").all()) if (await b.isEnabled()) await b.click();
    ok((await page.locator(".from .yes").count()) === 4, "一次と二次");
    await shot("2");
    await tab("聞き方");
    for (let i = 0; i < 5; i++) {
      for (const b of await page.locator(".choice").all()) { await b.click(); if (await page.locator("#panel-ask .say.good").count()) break; }
      if (i === 3) await shot("3");
      if (i < 4) await page.getByRole("button", { name: "次の質問" }).click();
    }
    ok(/5つとも/.test(await page.locator("#panel-ask").textContent()), "聞き方5問");
    await tab("大そうじ");
    const stats = () => page.locator(".stats").innerText();
    ok(/平均 23 23 中央値 6.5 6.5/.test((await stats()).replace(/\s+/g, " ")), "はじめの計算");
    await page.getByRole("button", { name: "ヒント" }).click();
    await page.locator(".sheet th button").nth(3).click();
    await shot("4");
    const names = { fix: "正しい値に直す", blank: "欠損値として空ける", keep: "このまま残す", drop: "この行を消す" };
    for (const [n, i] of ISSUES.entries()) {
      await page.locator(`[data-cell="${i.row}-${i.col}"]`).click();
      if (n === 3) await shot("5");
      for (const [act, name] of Object.entries(names)) {
        const b = page.locator(".acts").getByText(name);
        if (act === i.act || !(await b.count())) continue;
        await b.click();
        if (act === "fix" && i.act === "fix") continue;
        ok((await page.locator(".exam .say.bad").count()) === 1, `ちがう直し方を止める ${i.kind} ${name}`);
      }
      await page.locator(".acts").getByText(names[i.act]).click();
      if (i.act === "fix") {
        if (i.col === "way") await page.selectOption("#value", i.value); else {
          await page.fill("#value", "12345"); await page.getByRole("button", { name: "直す", exact: true }).click();
          ok((await page.locator(".exam .say.bad").count()) === 1, "ちがう数を止める");
          await page.fill("#value", i.value);
        }
        await page.getByRole("button", { name: "直す", exact: true }).click();
      }
    }
    ok(/完了/.test(await page.locator(".side").textContent()) && (await page.locator(".sheet tbody tr").count()) === 32, "20か所の大そうじ", await page.locator(".side").textContent());
    ok(/平均 130.7 133.7 中央値 127.5 125/.test((await stats()).replace(/\s+/g, " ")), "整理後の計算");
    await shot("6");
    await page.getByRole("button", { name: "ヒストグラムにする" }).click();
    for (const v of [6.5, 7, 5.5, 8, 6, 7.5, 3.5, 8.5]) await page.locator(".tower").nth(Math.floor(v) - 3).click();
    await page.getByRole("button", { name: /残り/ }).click();
    await page.locator(".reads").waitFor();
    ok((await page.locator(".build tbody td:last-child").allTextContents()).join() === "1,0,4,12,10,3,30", "度数", (await page.locator(".build tbody td:last-child").allTextContents()).join());
    for (const li of await page.locator(".reads li").all()) for (const b of await li.locator(".btn").all()) if (await b.isEnabled()) await b.click();
    ok((await page.locator(".reads .yes").count()) === 4, "読み取り4問");
    await shot("7");
    const total = async () => (await page.locator(".draw .freq td:last-child").allTextContents()).reduce((a, x) => a + Number(x), 0);
    for (const [name, want, raw] of [["通学時間", 31, 32], ["睡眠時間", 30, 30], ["スマホ", 31, 30], ["通学方法", 32, 33]]) {
      for (const [t, n] of [["いまの表", want], ["整理する前", raw]]) {
        await page.getByRole("button", { name: t, exact: true }).click(); await page.locator("#panel-hist").getByRole("button", { name, exact: true }).click();
        const k = await page.locator('[aria-label="階級の幅"] .btn').count();
        for (let i = 0; i < Math.max(k, 1); i++) { if (k) await page.locator('[aria-label="階級の幅"] .btn').nth(i).click(); ok((await total()) === n, `${t} ${name} 度数の合計`, await total()); }
        if (name === "睡眠時間" || name === "通学方法") await shot(`8-${name}-${t}`);
      }
    }
    await page.getByRole("button", { name: "この図を記録する" }).click();
    await tab("まとめと提出");
    await page.fill("#r0", "ためし");
    await shot("9");
    await page.getByText("記録を提出用に出す").click();
    ok(/20 \/ 20か所/.test(await page.locator("#rec").textContent()) && (await page.locator("#rec textarea").first().inputValue()) === "ためし", "記録に移る");
  },
  "problem-solving": async (page, shot) => {
    const press = (sel) => page.locator(sel).click(), next = () => press("#next"), said = () => page.locator("[role=tabpanel]:not([hidden]) .bubble p").textContent();
    const lunch = async (sel) => { await press(sel); await page.getByRole("button", { name: "結果まで進める" }).click(); };
    // 1 問題を見つける
    await press("#watch"); await page.waitForTimeout(1500); await shot("1a");
    await page.getByRole("button", { name: "結果まで進める" }).click();
    await press("#v2-true");
    for (const id of ["v1-true", "v2-false", "v3-true", "v4-false", "v5-true"]) await press(`#${id}`);
    await press("#goal-tool"); ok(!(await page.locator("#next").count()), "解決策は目標にできない");
    await press("#goal-good"); await shot("1b"); await next();
    // 2 ブレインストーミング
    for (let i = 0; i < 10; i++) {
      const t = await page.locator(".meeting .speech .words > p").first().textContent();
      if (!/それはちがう|終わりにしよう/.test(t)) { await press("#write"); continue; }
      await press("#write"); await press("#halt"); await press("#rule-1"); if (i < 5) await shot("2a");
      await press(/それはちがう/.test(t) ? "#rule-0" : "#rule-2");
    }
    for (const t of ["小銭をさがす人が多い", "友だちの分も買う人がいる"]) { await page.fill("#own", t); await page.keyboard.press("Enter"); }
    ok((await page.locator(".board .note").count()) === 10, "付せん8まいと自分の2まい"); await shot("2b"); await next();
    // 3 KJ法：1まい目は引っぱる。残りは押して入れる
    const put = async (id, k) => { await press(`#card-${id}`); await page.locator(`[data-bin='${k}'] .put`).click(); };
    if (page.viewportSize().width > 600) {
      const c = await page.locator("#card-n1").boundingBox(), b = await page.locator("[data-bin='0']").boundingBox();
      await page.mouse.move(c.x + 30, c.y + 30); await page.mouse.down(); await page.mouse.move(c.x + 60, c.y + 60, { steps: 3 }); await page.mouse.move(b.x + b.width / 2, Math.min(790, b.y + b.height / 2), { steps: 5 });
      await page.mouse.up();
      ok((await page.locator("[data-bin='0'] #card-n1").count()) === 1, "引っぱって入れる");
    } else await put("n1", 0);
    for (const [id, k] of [["n2", 0], ["n3", 0], ["own0", 0], ["own1", 0], ["n4", 1], ["n5", 1], ["n6", 2], ["n7", 2]]) await put(id, k);
    await press("#check"); ok(/まだ1まい/.test(await said()), "残りを知らせる");
    await put("n8", 2); await press("#check"); ok(/名前のない箱/.test(await said()), "名前を求める"); await shot("3a");
    for (const [i, t] of ["時間がかかる", "たりない", "集まる"].entries()) await page.fill(`#name-${i}`, t);
    await press("#check"); await shot("3b"); await next();
    // 4 ロジックツリー
    await press("#branch-two"); ok(/解決策/.test(await said()), "解決策は原因ではない");
    for (const id of ["time", "desk", "rush"]) await press(`#branch-${id}`);
    for (const id of ["time", "desk", "rush"]) await press(`#look-${id}`);
    await press("#cause-take"); await press("#cause-pay"); await shot("4"); await next();
    // 5 評価表
    for (const id of ["menu", "stagger", "window"]) await press(`#plan-${id}`);
    ok(await page.locator("#plan-money").isDisabled(), "選べるのは3つまで");
    const score = async (id, l) => { for (let i = 0; i < 3; i++) await press(`#s-${id}-${i}-${l[i]}`); };
    await score("menu", [2, 3, 3]); await score("stagger", [1, 2, 3]); await score("window", [3, 1, 3]);
    ok((await page.locator(".mark.bad").count()) === 1, "資料と合わない点数を知らせる");
    await press("#s-window-2-1"); await press("#w0"); ok((await page.locator(".sum").allTextContents()).join() === "10,7,8", "2倍の合計");
    await press("#take-window"); ok(!(await page.locator("#next").count()), "条件に合わない案は選べない"); await shot("5a");
    await press("#plan-window"); await press("#plan-stagger"); await press("#plan-call"); await press("#plan-money");
    await score("call", [1, 3, 3]); await score("money", [3, 3, 3]);
    await press("#take-call"); await page.fill("#why", "すぐできるから"); await shot("5b"); await next();
    // 6 ガントチャート
    await press("#check"); ok(/終わった次の日/.test(await said()), "順番のまちがいを知らせる");
    const lane = await page.locator(".gantt .lane").nth(2).boundingBox(), bar = await page.locator("#bar-b").boundingBox();
    await page.mouse.move(bar.x + 15, bar.y + 10); await page.mouse.down(); await page.mouse.move(bar.x + 15 + lane.width * .2, bar.y + 10, { steps: 4 }); await page.mouse.up();
    ok(/3日目から/.test(await page.locator("#bar-b").getAttribute("aria-label")), "棒を引っぱる");
    for (const [id, n] of [["c", 4], ["d", 5], ["e", 7], ["f", 8]]) { await page.locator(`#bar-${id}`).focus(); for (let i = 0; i < n; i++) await page.keyboard.press("ArrowRight"); }
    await press("#check"); await press("#late-d"); await press("#late-c"); await shot("6"); await next();
    // 7 PDCA：効かない対策から始めて、2つ足して目標にとどく
    const again = async () => { await lunch("#start"); };
    await again(); await press("#yes"); ok(/くらべて/.test(await said()), "読みまちがいを直す"); await press("#no");
    ok(/変わらない/.test(await page.locator(".say.bad").textContent()), "放送だけでは変わらない", await page.locator(".say.bad").textContent()); await shot("7a");
    await press("#change-money"); await again(); await press("#no"); await press("#change-menu"); await again(); await press("#yes");
    ok(/目標達成/.test(await page.locator(".say.good").textContent()), "目標達成"); await shot("7b");
    // 読みこみ直しても続きから
    await page.reload(); await page.locator(".opening .go").click(); await page.locator(".opening").waitFor({ state: "detached" });
    ok((await page.locator("[role=tab][aria-selected=true]").getAttribute("id")) === "tab-end", "続きから開く");
    for (let i = 0; i < 6; i++) await page.locator(".quiz > li").nth(i).getByRole("button").first().click();
    await page.fill("#r1", "ためし書き"); await shot("8a");
    await press("#record"); const rec = await page.locator("#rec").textContent();
    ok(/放送/.test(rec) && /3回目/.test(rec) && /すぐできる/.test(rec), "記録に移る"); await shot("8b");
    await page.locator("#rec textarea").first().fill("直した"); await page.getByText("教材にもどる").click();
    ok((await page.inputValue("#r0")) === "直した" && (await page.inputValue("#r1")) === "ためし書き", "記録で直した文がもどる");
    // はじめから。途中の手順は、見本で埋めて始められる
    await page.getByRole("button", { name: "はじめから" }).click(); await page.getByRole("button", { name: "本当に消して" }).click();
    await page.locator(".opening .go").click(); await page.locator(".opening").waitFor({ state: "detached" });
    ok((await page.locator("#watch").textContent()) === "昼休みを始める", "はじめにもどる");
    for (const [id, want] of [["group", "#check"], ["pick", "#plan-menu"], ["act", "#start"], ["end", "#record"]]) { await press(`#tab-${id}`); await press("#fill"); ok((await page.locator(want).count()) === 1, `見本で埋めて始める ${id}`); if (id === "act") await shot("9"); }
  },
  // 12題を全部解くので、1つの画面幅で1分ほどかかる
  "exam-practice": async (page, shot) => {
    const { SETS, PAPERS, groupsOf } = await import("../../exam-practice/src/sets.ts");
    const { FIXED, ALL } = await import("../../exam-practice/src/bank/index.ts");
    const plain = (t) => t.replace(/`|\*\*/g, ""), byText = new Map([...FIXED.values()].map((q) => [plain(q.text) + "|" + (q.code ?? []).join("").replace(/[｜⎿ ]/g, ""), q]));
    const wide = page.viewportSize().width > 900, tab = (name) => page.getByRole("tab", { name }).click();
    // 画面の問題から、もとの問題と正解の場所を見つける
    const now = () => page.evaluate(() => { const a = [...document.querySelectorAll(".ask")].find((x) => x.offsetParent); return { text: a.querySelector(".text p").textContent, code: [...a.querySelectorAll(".text .line .src")].map((x) => x.textContent).join("").replace(/ /g, ""), opts: [...a.querySelectorAll(".opt > span")].map((x) => x.textContent) }; });
    const find = async () => { const n = await now(), q = byText.get(`${n.text}|${n.code}`); return { q, right: q ? n.opts.indexOf(plain(q.opts[0])) : -1, n }; };
    const opt = (i) => page.locator(".ask:visible .opt").nth(i).click();
    const part = process.env.ONLY; // ONLY=問題、ONLY=大問、ONLY=模試 で分けて動く
    if (!part || part === "問題") {
    await shot("1");
    ok((await page.locator(".total").textContent()) === `${ALL.length}問`, "問題の数", ALL.length);
    // 全部の問題を番号順に解く。幅の広いほうは正解、せまいほうは1つおきにまちがえる
    await page.getByText("番号順").click(); await page.getByText("問題を解く", { exact: true }).click();
    let bad = "", good = 0;
    for (let i = 0; i < ALL.length; i++) {
      const { q, right, n } = await find(), calc = ALL[i].startsWith("calc");
      if (!calc && (q?.id !== ALL[i] || right < 0)) { bad ||= `${ALL[i]} ${JSON.stringify(n)}`; break; }
      if (await page.locator(".ask:visible .ex").isVisible()) bad ||= `${ALL[i]} 答える前に解説が見える`;
      const at = calc ? 0 : wide || i % 2 ? right : (right + 1) % 4;
      if (i % 7 === 3) await page.keyboard.press(String(at)); else await opt(at);
      const r = await page.evaluate(() => { const a = document.querySelector(".ask"); return { judge: a.querySelector(".judge strong").textContent, why: a.querySelectorAll(".why li").length, empty: [...a.querySelectorAll(".why li > span, .ex > p")].some((x) => !x.textContent.trim() || /undefined/.test(x.textContent)), ok: a.querySelectorAll(".opt.ok").length, over: document.documentElement.scrollWidth - innerWidth }; });
      if (r.judge.includes("○")) good++;
      if (r.why !== 3 || r.empty || r.ok !== 1 || r.over > 0 || (!calc && r.judge.includes("○") !== (at === right))) bad ||= `${ALL[i]} ${JSON.stringify(r)}`;
      if (["info-1", "media-11", "prog-12", "stat-9", "calc-6"].includes(ALL[i])) await shot(`2-${ALL[i]}`);
      if (i % 7 === 3) await page.keyboard.press("Enter"); else await page.locator(".next").click();
    }
    ok(!bad, "全問を解いて、答え合わせと解説が正しい", bad);
    ok((await page.locator(".solve h2").textContent()) === `${ALL.length}問のうち ${good}問 正解`, "範囲の終わり", good);
    // まちがえた問題だけ、わからない、見直しの印
    await page.getByText("問題を選び直す").last().click();
    await page.getByText("まちがえた", { exact: true }).click();
    ok((await page.locator(".total").textContent()).startsWith(good === ALL.length ? "この条件" : `${ALL.length - good}問`), "まちがえた問題だけにしぼる");
    await page.getByText("すべて", { exact: true }).click(); await page.getByText("全部はずす").click();
    ok(await page.locator(".start").isDisabled(), "分野なしでは始められない");
    await page.getByLabel(/プログラムを読む/).check(); await page.locator(".start").click();
    await page.getByText("わからない（解説を見る）").click(); await page.locator(".flagb").click();
    const d = page.locator(".ask .runner"); await d.locator("summary").click(); await d.getByText("1行進める").click();
    const bar = d.locator("input[type=range]"); await bar.fill(await bar.getAttribute("max")); ok(await d.getByText("1行進める").isDisabled(), "プログラムが1行ずつ動く");
    await shot("3");
    // 一覧
    await tab("問題の一覧"); await page.locator(".listing summary").nth(7).click(); ok((await page.locator(".listing em").count()) === 1, "見直しの印が一覧に出る"); await shot("4");
    await page.locator('[data-id="prog-5"]').click(); ok((await find()).q?.id === "prog-5", "一覧から開く");
    // 模擬テスト
    await tab("模擬テスト"); await page.getByText("テストを始める").click();
    let known = 0, want = 0;
    for (let i = 0; i < 19; i++) { const { right } = await find(); if (right >= 0) known++; await opt(Math.max(0, right)); if (i === 2) await shot("5"); await page.getByText("次の問題", { exact: true }).click(); }
    ok(await page.locator(".ask:visible .ex").isHidden(), "テスト中は解説が出ない");
    await page.getByText("採点する", { exact: true }).click(); ok(/1問ある/.test(await page.locator("#panel-test").textContent()), "空きの知らせ");
    await page.getByText("採点する", { exact: true }).click();
    want = await page.locator(".res.ok").count();
    ok(want >= known && want < 20 && (await page.locator(".res").count()) === 20 && (await page.locator("#panel-test h2").textContent()) === `20問のうち ${want}問 正解`, "模擬テストの採点", want);
    await page.locator(".res:not(.ok) summary").first().click(); ok(await page.locator(".res[open] .ex").isVisible(), "解説が開く"); await shot("6");
    }
    const mark = async (g, ans) => { for (let i = 0; i < g.keys.length; i++) await page.getByRole("group", { name: `解答欄${g.keys[i]}`, exact: true }).locator(`[data-v="${ans[i]}"]`).click(); };
    if (!part || part === "大問") {
    await tab("共通テスト型"); await shot("7");
    for (const [n, s] of SETS.entries()) {
      const gs = groupsOf(s), last = gs.at(-1);
      await page.locator(`.set[data-id="${s.id}"]`).click();
      for (const g of gs) await mark(g, g === last ? [...g.ans].map((a) => (a === "0" ? "1" : "0")) : g.ans);
      await page.locator(".foot .btn.main").click();
      ok((await page.locator(".score b").textContent()) === String(20 - last.pts) && (await page.locator(".group.ng").count()) === 1, "大問の採点", s.id);
      await mark(last, last.ans); await page.locator(".foot .btn.main").click();
      ok((await page.locator(".score b").textContent()) === "20" && await page.locator(".q .ex").first().isVisible(), "直すと満点", s.id);
      if (n % 5 === 0) await shot(`8-${s.id}`);
      await page.locator(".head .btn").click();
    }
    }
    if (!part || part === "模試") {
    await tab("共通テスト型");
    // 模試を通して解く：1問だけまちがえ、順不同は逆の順でマークする
    for (const [m, p] of PAPERS.entries()) {
    const sheets = p.sets, slip = groupsOf(sheets.at(-1)).at(-1);
    await page.locator(`.mock[data-id="${p.id}"]`).getByText("60分で通して解く").click();
    for (const [n, s] of sheets.entries()) {
      await page.locator(".papernav").getByText(s.title, { exact: true }).click();
      if (!n) await mark(groupsOf(s)[0], groupsOf(s)[0].ans); else for (const g of groupsOf(s)) await mark(g, g === slip ? [...g.ans].map((a) => (a === "0" ? "1" : "0")) : g.any ? [...g.ans].reverse() : g.ans);
      ok(!(await page.locator(".verdict:not(:empty)").count()) && !(await page.locator(".q .ex:visible").count()), "模試の間は答えが出ない", s.id);
      await shot(`10-${s.id}`);
      if (shots && n) { await page.evaluate(() => scrollTo(0, 260)); await page.screenshot({ path: `${shots}/view-${wide}-${s.id}.png` }); }
    }
    await page.locator(".papernav .end").click(); ok(/第1問 \d+か所/.test(await page.locator("#panel-big").textContent()), "模試の空きの知らせ");
    await page.locator(".papernav").getByText("第1問", { exact: true }).click();
    for (const g of groupsOf(sheets[0]).slice(1)) await mark(g, g.ans);
    await page.locator(".papernav .end").click();
    ok((await page.locator("#panel-big h2").textContent()) === `${p.name}　${100 - slip.pts} ／ 100点`, "模試の採点", await page.locator("#panel-big h2").textContent()); if (!m) await shot("11");
    for (const [n, s] of sheets.entries()) { if (n && (await page.locator(`.mock[data-id="${p.id}"] details:not([open])`).count())) await page.locator(`.mock[data-id="${p.id}"] summary`).click(); await page.locator(`.set[data-id="${s.id}"]`).click(); ok((await page.locator(".q .ex:visible").count()) === s.qs.length, "模試の解説", s.id); await shot(`12-${s.id}`); await page.locator(".head .btn").click(); }
    if (await page.locator(".foot").count()) await page.locator(".head .btn").click();
    }
    }
    if (part && part !== "問題") return;
    // 成績、提出、記録を残す
    await tab("成績と提出"); await page.fill("#r0", "ためし"); await shot("9");
    await page.reload(); await tab("成績と提出"); ok((await page.locator("#r0").inputValue()) === "ためし" && !/まだ解いていない/.test(await page.locator("#panel-result h2").first().textContent()), "読みこみ直しても残る");
    ok(await page.evaluate(() => localStorage.length === 0), "選ばないと端末に残さない");
    await page.getByLabel(/この端末に記録を残す/).check(); await page.evaluate(() => sessionStorage.clear()); await page.reload(); await tab("成績と提出");
    ok((await page.locator("#r0").inputValue()) === "ためし", "選ぶと端末に残る");
    await page.getByText("記録を提出用に出す").click(); const rec = await page.locator("#rec").textContent();
    ok(await page.evaluate(() => { const b = document.querySelector("#rec .rec-bar").getBoundingClientRect(); return b.width > Math.min(700, innerWidth - 60) && b.height < 260; }), "提出画面のボタンと説明がつぶれない");
    ok(/4択問題/.test(rec) && /模擬テスト/.test(rec) && (part || /1回目 \d+ \/ 20点/.test(rec)), "記録に移る"); await page.getByText("教材にもどる").click();
    await page.getByLabel(/この端末に記録を残す/).uncheck(); ok(await page.evaluate(() => localStorage.length === 0), "外すと端末から消える");
    await page.getByText("記録を全部消す").click(); await page.getByText("本当に消す").click(); ok(/まだ解いていない/.test(await page.locator("#panel-result h2").first().textContent()), "記録を消せる");
    await page.goto(`${page.url().split("#")[0]}#net`); await page.reload(); ok((await page.locator(".cat input:checked").count()) === 1 && await page.getByLabel(/^ネットワーク/).isChecked(), "分野を付けたURL");
  },
  "flow-studio": require("../../flow-studio/test.cjs")(ok),
  "rights-court": require("../../rights-court/test.cjs")(ok),
  "media-check": require("../../media-check/test.cjs")(ok),
};
(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  for (const name of which === "all" ? Object.keys(SCRIPTS) : [which]) {
    await Promise.all([1280, 390].map(async (width) => {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(8000);
      page.on("pageerror", (e) => ok(false, name, e.message));
      page.on("console", (m) => m.type() === "error" && !/^Blocked script|example\.com\/a\.png/.test(m.text()) && ok(false, name, m.text()));
      page.on("request", (r) => /^https?:/.test(r.url()) && !r.url().endsWith("example.com/a.png") && ok(false, "通信", r.url()));
      await page.goto("file://" + path.resolve(__dirname, "../..", name, "index.html"));
      const shot = async (n) => {
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        ok(wide <= 0, `${name} ${width} ${n} 横はみ出しなし`, wide > 0 ? wide : "");
        if (shots) { await page.waitForTimeout(name === "problem-solving" ? 800 : 0); await page.screenshot({ path: `${shots}/${name}-${width}-${n}.png`, fullPage: true }); }
      };
      if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: `${shots}/${name}-${width}-0.png` }); }
      const go = page.locator(".opening .go");
      ok((await go.count()) === (["web-studio", "exam-practice"].includes(name) ? 0 : 1), "はじめの画面");
      if (await go.count()) { await go.click(); await page.locator(".opening").waitFor({ state: "detached" }); }
      try { await SCRIPTS[name](page, shot); } catch (e) { ok(false, name, e.message); if (shots) await page.screenshot({ path: `${shots}/${name}-${width}-error.png` }); }
      await page.close();
    }));
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
