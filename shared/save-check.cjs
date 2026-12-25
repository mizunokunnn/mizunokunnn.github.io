// 全教材のセーブを、同じ手順で確かめる。使い方: node shared/save-check.cjs [教材の名前…]
// OLD=前の版を取り出したフォルダ を付けると、前の版で作った記録が引きつがれるかも見る。SHOTS=フォルダ で画像を残す
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const root = path.resolve(__dirname, ".."), old = process.env.OLD, shots = process.env.SHOTS;
/** 教材の名前と、記録の名前の決まり */
const APPS = {
  "mail-check": /^think-lab-mail-check(:|$)/, "ai-words": /^think-lab-ai-words(:|$)/, "digital-lab": /^think-lab-digital-lab(:|$)/, "cipher-lab": /^think-lab-cipher-lab(:|$)/, "data-cleaning": /^think-lab-data-cleaning(:|$)/,
  "web-studio": /^web-studio(:|$)/, "problem-solving": /./, "exam-practice": /^exam-practice/, "design-fix": /^design-fix(:|$)/, "flow-studio": /^flow-studio/, "rights-court": /./, "media-check": /./,
  "python-playground": /^python-playground:(?!size)/, "sql-playground": /^sql-playground:(?!size)/, "data-lab": /^data-lab:(?!size)/, "journal-dojo": /^journal-dojo$/, "bookkeeping-accounts": /^bookkeeping-accounts$/,
  "pc-basics": /^pc-basics$/, "white-hacker": /^white-hacker$/, "pc-adventure": /^think-lab:pc$/, "network-adventure": /^think-lab:network$/, "digital-adventure": /^think-lab:digital$/, "security-adventure": /^think-lab:security$/,
  "logic-maker": /^logic-maker/, "digita-island": /^johoi-island-v1$/,
};
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(APPS);
let failed = 0;

async function check(browser, app) {
  const out = [], ok = (pass, name, more = "") => { if (!pass) { failed++; out.push(`  NG ${name} ${String(more).slice(0, 400)}`); } };
  /** 3Dの描画を待つ分、デジタ島は長めに待つ */
  const wait = (ms) => new Promise((r) => setTimeout(r, app === "digita-island" ? ms * 2 : ms));
  const mine = (all) => Object.fromEntries(Object.entries(all).filter(([k]) => APPS[app].test(k)));
  const open = async ({ data = {}, blocked = false, from = root, tag = "" } = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", acceptDownloads: true });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(30000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("request", (r) => /^https?:/.test(r.url()) && errors.push(`通信 ${r.url()}`));
    if (app === "digita-island") await page.route(/three\.min\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: "" })); // 3Dは重いので、2Dの表示で確かめる
    if (blocked) await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("保存できません"); } }));
    const url = `file://${from}/${app}/index.html`;
    if (Object.keys(data).length) {
      const blank = path.join(os.tmpdir(), "blank.html"); fs.writeFileSync(blank, "<!DOCTYPE html>");
      await page.goto(`file://${blank}`);
      await page.evaluate((d) => Object.entries(d).forEach(([k, v]) => localStorage.setItem(k, v)), data);
    }
    await page.goto(url);
    await wait(500);
    return { page, context, errors, tag };
  };
  const storage = (page) => page.evaluate(() => ({ ...localStorage })).then(mine);
  /** 画面の、セーブの部品をのぞいた文字 */
  const text = (page) => page.evaluate(() => { const n = document.querySelector(".sv-note"), was = n?.style.display; if (n) n.style.display = "none"; const t = document.body.innerText.replace(/\s+/g, " "); if (n) n.style.display = was; return t; });
  const note = async (page) => { await page.waitForSelector("#keepfile", { state: "attached" }); await wait(300); return page.evaluate(() => { const n = document.querySelector(".sv-note"); return n && !n.hidden ? n.innerText.replace(/\s+/g, " ") : ""; }); };
  /** 見えているボタンを、決まった順にでたらめに押し、欄に文を書く */
  const play = (page, steps = 70) => page.evaluate(async (steps) => {
    let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
    window.alert = window.print = () => {};
    const skip = /保存|読みこむ|読み込む|ファイル|記録を消す|消す|提出|印刷|開く|もどる|戻す|メニュー|Think Lab|やめる|はじめから|リセット|新規/;
    document.querySelector(".opening .go")?.click();
    for (let i = 0; i < steps; i++) {
      const root = document.querySelector("dialog[open]") ?? document.body;
      const seen = (e) => !e.disabled && e.checkVisibility() && !e.closest("#rec,.sv-note,.sv-bar,#tools") && getComputedStyle(e).visibility !== "hidden";
      for (const a of [...root.querySelectorAll("textarea,input:not([type]),input[type=text]")].filter(seen).slice(0, 4)) if (!a.value && !a.readOnly) { a.value = a.inputMode === "numeric" ? "1000" : "ためし書き"; a.dispatchEvent(new Event("input", { bubbles: true })); a.dispatchEvent(new Event("change", { bubbles: true })); }
      const list = [...root.querySelectorAll("button,input[type=radio],input[type=checkbox]")].filter((b) => seen(b) && !skip.test(b.textContent + (b.getAttribute("aria-label") ?? "")));
      const main = list.filter((b) => /次|つぎ|答え|確かめ|判定|進|実行|始め|引き受け/.test(b.textContent));
      const pick = main.length && rnd(3) === 0 ? main[rnd(main.length)] : list[rnd(list.length)];
      if (pick) pick.click(); else document.querySelector("#dialog,#line")?.click();
      await new Promise((r) => setTimeout(r, 25));
    }
  }, steps);
  const load = async (page, body) => {
    const file = path.join(os.tmpdir(), `save-${app}-${Math.floor(performance.now() * 1000)}.json`);
    fs.writeFileSync(file, typeof body === "string" ? body : JSON.stringify(body));
    const box = await page.waitForSelector("#savefile", { state: "attached" });
    await box.setInputFiles(file);
    await wait(900); await page.waitForLoadState();
    fs.unlinkSync(file);
  };
  const press = (page, id) => page.evaluate((id) => document.getElementById(id).click(), id);
  /** でたらめに押すだけでは記録ができない教材は、決まった手順で */
  const act = async (page) => {
    if (app === "pc-basics") for (let i = 0; i < 2; i++) { await page.evaluate((i) => document.querySelectorAll(".list8 button")[i].click(), i); for (let k = 0; k < 30 && await page.locator("#skip").count(); k++) await page.evaluate(() => document.querySelector("#skip").click()); await page.evaluate(() => document.querySelector("#home").click()); }
    else if (app === "digital-lab") { await page.evaluate(() => { document.querySelector(".opening .go")?.click(); [...document.querySelectorAll("#tabs button,[role=tab]")].at(-1).click(); }); await play(page, 30); }
    else if (app === "digita-island") { await page.fill("#nm", "ためし書き"); await page.click("#go"); await wait(500); }
    else await play(page);
  };
  const canon = (v) => { let x = v; if (typeof v === "string") { try { x = JSON.parse(v); } catch { return v; } } return Array.isArray(x) ? (x.every((y) => typeof y === "string") ? [...x].sort() : x.map(canon)) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).filter((k) => k !== "lastLevel").sort().map((k) => [k, canon(x[k])])) : x; };
  try {
    // 1. 遊ぶ。閉じて開いても、そのまま残っている
    const a = await open();
    ok(!(await note(a.page)), "はじめて開いたときは、お知らせを出さない", await note(a.page));
    ok((await a.page.locator(".sv-auto").textContent()) === "自動セーブ中", "自動セーブの表示");
    await act(a.page);
    await wait(400);
    const made = await storage(a.page);
    ok(Object.keys(made).length > 0, "遊ぶと自動で残る");
    const visible = ["#keepfile", "#load", "#wipe"];
    await a.page.goto(a.page.url().split("#")[0]); await wait(600);
    ok(/前の続きを開きました/.test(await note(a.page)), "開き直すと、前の続き", await note(a.page));
    if (await a.page.locator(".opening .go").count()) await a.page.evaluate(() => document.querySelector(".opening .go").click());
    for (const v of visible) ok(await a.page.locator(v).isVisible(), `${v} が見える`);
    ok(await a.page.evaluate(() => ["keepfile", "load", "wipe"].every((id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })), "ボタンが画面からはみ出さない");
    if (shots) await a.page.screenshot({ path: `${shots}/${app}.png` });
    // 2. ファイルに保存する
    const [down] = await Promise.all([a.page.waitForEvent("download"), press(a.page, "keepfile")]);
    ok(/_つづき_\d{4}-\d{4}\.json$/.test(down.suggestedFilename()), "ファイルの名前", down.suggestedFilename());
    const saved = JSON.parse(fs.readFileSync(await down.path(), "utf8")), kept = await storage(a.page);
    ok(saved.version === 1 && saved.data && typeof saved.app === "string", "ファイルの形");
    // 3. 別の端末で読みこむ
    const b = await open();
    await load(b.page, saved);
    ok(/つづきを開きました/.test(await note(b.page)), "別の端末で読みこめる", await note(b.page));
    const got = await storage(b.page), lost = Object.keys(kept).filter((k) => !(k in got));
    ok(!lost.length, "記録がすべて移る", lost);
    const cut = (o) => JSON.stringify(Object.entries(o).filter(([k]) => k in kept).sort().map(([k, v]) => [k, canon(v)]));
    ok(cut(got) === cut(kept), "中身が同じ", cut(got) === cut(kept) ? "" : Object.keys(kept).filter((k) => got[k] !== kept[k]).map((k) => { const x = JSON.stringify(canon(kept[k])), y = JSON.stringify(canon(got[k])), i = [...x].findIndex((c, i) => c !== y?.[i]); return `${k}: ${x.slice(Math.max(0, i - 40), i + 80)} / ${y?.slice(Math.max(0, i - 40), i + 80)}`; }));
    if (shots) await b.page.screenshot({ path: `${shots}/${app}-loaded.png` });
    // 4. 読みこむ前にもどす
    await press(b.page, "sv-undo"); await wait(900);
    ok(/もどしました/.test(await note(b.page)), "読みこむ前にもどせる", await note(b.page));
    const back = Object.values(await storage(b.page)).join("");
    ok(!/ためし書き/.test(back), "もどすと、読みこんだ文は残らない", back);
    // 5. ちがうファイルは開かない
    const before = JSON.stringify(await storage(a.page));
    for (const [name, body] of [["ほかの教材", { ...saved, app: "ほかの教材" }], ["JSONでない", "abc"], ["空", ""], ["配列", []], ["別の名前の記録", { ...saved, data: { "x-other": "1" } }], ["中身なし", { app: saved.app }]]) {
      await load(a.page, body);
      const same = JSON.stringify(await storage(a.page)) === before;
      ok(/開けませんでした/.test(await note(a.page)) && same, `${name}のファイルは断る`, await note(a.page));
    }
    // 6. 中身がこわれていても、画面が止まらない
    const bend = [(v) => (Array.isArray(v) ? {} : typeof v === "object" && v ? [] : null), (v) => (v && typeof v === "object" ? (Array.isArray(v) ? v.map(() => null) : Object.fromEntries(Object.keys(v).map((k) => [k, null]))) : 0), (v) => (v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === "string" ? 5 : typeof x === "object" ? "x" : {}])) : "x")];
    const json = (t) => { try { return JSON.parse(t); } catch { return t; } };
    for (const [i, f] of bend.entries()) {
      const c = await open(), d = saved.data;
      const raw = Object.values(d).every((v) => typeof v === "string");
      await load(c.page, { ...saved, data: raw ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, JSON.stringify(f(json(v)))])) : f(d) });
      await wait(300);
      const n = await note(c.page), size = (await text(c.page)).length;
      ok(n && size > 40, `こわれた記録${i + 1}でも動く`, n || size);
      if (!/こわれて/.test(n)) ok(!c.errors.length, `こわれた記録${i + 1}で、エラーが出ない`, c.errors.join(" / "));
      await c.context.close();
    }
    // 7. 記録を消す
    await press(a.page, "wipe"); await wait(100);
    ok(/本当に消す/.test(await a.page.locator("#wipe").textContent()), "消す前に確かめる");
    ok(JSON.stringify(await storage(a.page)) === before, "1回押しただけでは消えない");
    await press(a.page, "wipe"); await wait(900);
    const rest = Object.values(await storage(a.page)).join("");
    ok(!/ためし書き/.test(rest) && !/前の続き/.test(await note(a.page)), "消える", rest);
    // 8. 端末に残せないときも、ファイルで続きができる
    const s = await open({ blocked: true });
    ok((await s.page.locator(".sv-auto").textContent()) === "自動セーブできません", "残せない端末の表示");
    await load(s.page, saved);
    ok(/つづきを開きました/.test(await note(s.page)), "残せない端末でも読みこめる", await note(s.page));
    const [again] = await Promise.all([s.page.waitForEvent("download"), press(s.page, "keepfile")]);
    ok(JSON.stringify(JSON.parse(fs.readFileSync(await again.path(), "utf8")).data).length >= JSON.stringify(saved.data).length * 0.9, "残せない端末でも保存できる");
    // 9. 前の版の記録
    let carried = "";
    if (old && fs.existsSync(`${old}/${app}/index.html`)) {
      const o = await open({ from: old });
      await act(o.page); await wait(400);
      const data = await storage(o.page);
      if (Object.keys(data).length) {
        const n = await open({ data });
        ok(/前の続きを開きました/.test(await note(n.page)), "前の版の記録を引きつぐ", await note(n.page));
        ok(!n.errors.length, "前の版の記録でエラーが出ない", n.errors.join(" / "));
        const now = await storage(n.page), gone = Object.keys(data).filter((k) => !now[k]);
        ok(!gone.length, "前の版の記録が消えない", gone);
        carried = `前の版の記録 ${Object.keys(data).length}件`;
        await n.context.close();
      } else carried = "前の版は端末に残さない";
      await o.context.close();
    }
    for (const x of [a, b, s]) { ok(!x.errors.length, "エラーなし", x.errors.join(" / ")); await x.context.close(); }
    console.log(`${out.length ? "NG" : "ok"} ${app}　${carried}${out.length ? `\n${out.join("\n")}` : ""}`);
  } catch (e) { failed++; console.log(`NG ${app} とちゅうで止まった ${String(e.message).split("\n")[0]}\n${e.stack.split("\n").find((l) => l.includes("save-check"))}\n${out.join("\n")}`); }
}
(async () => {
  const browser = await chromium.launch(), queue = [...names];
  await Promise.all(Array.from({ length: 7 }, async () => { while (queue.length) await check(browser, queue.shift()); }));
  await browser.close();
  console.log(failed ? `NG ${failed}件` : "すべてok");
  process.exit(failed ? 1 : 0);
})();
