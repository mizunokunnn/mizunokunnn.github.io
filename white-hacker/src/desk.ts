/** 任務中の画面。左に会話、右に道具（ブラウザ、ターミナル、修理、報告書など） */
import { FACES } from "./art.ts";
import { esc, h, RAW, rich, straight, wait } from "./dom.ts";
import { COOKIE } from "./missions/m4.ts";
import { state, type Log, type Stars } from "./save.ts";
import type { Ctx, Line, Mission, Req } from "./types.ts";
import { alertText, autoScripts, render } from "./web.ts";

export function face(who: string): HTMLElement {
  const e = h("span", { class: "face" });
  e.innerHTML = FACES[who] ?? "";
  return e;
}
/** 手を止めて読んでほしいことを出す。三雲の制止と、ページが出す小さな画面に使う */
export function modal(kind: "stop" | "alert", title: string, body: string, who = ""): Promise<void> {
  return new Promise((ok) => {
    const back = document.activeElement as HTMLElement | null;
    const btn = h("button", { class: "go", onclick: () => { box.remove(); back?.focus?.(); ok(); } }, kind === "stop" ? "わかった" : "OK");
    const p = h("p");
    if (kind === "stop") p.append(rich(body)); else p.append(body);
    const box = h("div", { class: `modal ${kind}`, role: "alertdialog", "aria-modal": "true", "aria-label": title, onkeydown: (e: KeyboardEvent) => { if (e.key === "Tab") { e.preventDefault(); btn.focus(); } if (e.key === "Escape") btn.click(); } },
      h("div", { class: "box" }, who ? face(who) : null, h("h2", {}, title), p, btn));
    document.body.append(box);
    btn.focus();
  });
}

type Tab = { id: string; label: string; el: HTMLElement; lock?: () => string; show?: () => void; btn?: HTMLButtonElement };

export function openMission(m: Mission, root: HTMLElement, leave: () => void, finish: (s: Stars, log: Pick<Log, "hints" | "items">) => void): void {
  const stars: Stars = [true, true, true], items: Log["items"] = [];
  refresh = null;
  let cur = 0, hintNo = 0, hintsUsed = 0, alive = true;

  /* ---- 会話 ---- */
  const log = h("div", { class: "log", role: "log", "aria-live": "polite" });
  const peek = h("button", { class: "peek", onclick: () => show("chat") });
  const queue: Line[] = [];
  let busy = false;
  const say = (...l: Line[]): void => { queue.push(...l); if (!busy) void pump(); };
  async function pump(): Promise<void> {
    busy = true;
    while (queue.length && alive) {
      const [who, text] = queue.shift()!;
      const p = h("p");
      p.append(rich(text));
      log.append(h("div", { class: "msg" + (who === "三雲" || who === "ナギ" ? "" : " guest") }, face(who), h("div", {}, h("b", {}, who), p)));
      log.scrollTop = log.scrollHeight;
      peek.replaceChildren(face(who), h("span", {}, text.replace(/\*\*|`/g, "")));
      if (now !== "chat") chat.btn?.classList.add("new");
      await wait(Math.min(1400, 350 + text.length * 14));
    }
    busy = false;
  }

  /* ---- 目標 ---- */
  const goalText = h("p", { class: "goal", "aria-live": "polite" });
  const dots = h("span", { class: "dots", "aria-hidden": "true" });
  const hintBtn = h("button", { class: "hint", onclick: () => {
    const g = live.goals[cur];
    if (!g) return;
    const t = g.hints[Math.min(hintNo, g.hints.length - 1)]!;
    if (hintNo < g.hints.length) { hintNo++; hintsUsed++; if (hintsUsed > 2) stars[0] = false; }
    say(["ナギ", `**ヒント${Math.min(hintNo, g.hints.length)}**　${t}`]);
    drawGoal();
  } });
  function drawGoal(): void {
    const g = live.goals[cur];
    goalText.replaceChildren(h("small", {}, `目標 ${Math.min(cur + 1, live.goals.length)}/${live.goals.length}`), g?.text ?? "完了");
    dots.replaceChildren(...live.goals.map((_, i) => h("i", { class: i < cur ? "on" : i === cur ? "now" : "" })));
    hintBtn.textContent = g && hintNo ? (hintNo < g.hints.length ? `次のヒント（${hintNo}/${g.hints.length}）` : "ヒントをもう一度") : "ヒント";
    for (const t of tabs) t.btn?.classList.toggle("locked", !!t.lock?.());
  }
  const at = (id: string): number => live.goals.findIndex((g) => g.id === id);
  const ctx: Ctx = {
    fix: null, say,
    done(id) {
      const i = at(id);
      if (i < cur) return;
      say(...(live.goals[i]!.after ?? []));
      cur = i + 1; hintNo = 0;
      drawGoal();
      const next = live.goals[cur];
      const t = next && tabs.find((x) => x.id === next.id);
      if (t) t.btn!.classList.add("new");
    },
  };
  const live = m.open(ctx);

  /* ---- 道具 ---- */
  const tabs: Tab[] = [];
  let now = "";
  const stage = h("div", { class: "stage" });
  const bar = h("div", { class: "tabs", role: "tablist" });
  function show(id: string): void {
    now = id;
    for (const t of tabs) {
      const on = t.id === id, why = on ? t.lock?.() : "";
      t.btn!.setAttribute("aria-selected", String(on));
      if (on) t.btn!.classList.remove("new");
      t.el.hidden = !on;
      if (on) { t.el.classList.toggle("shut", !!why); if (why) t.el.dataset.why = why; if (!why) t.show?.(); }
    }
    desk.classList.toggle("chatting", id === "chat");
    if (id === "chat") log.scrollTop = log.scrollHeight;
  }
  const chat: Tab = { id: "chat", label: "会話", el: h("div") };
  tabs.push(chat);
  if (live.sites) tabs.push({ id: "web", label: "ブラウザ", el: browser() });
  if (live.shell) tabs.push({ id: "term", label: "ターミナル", el: terminal() });
  if (live.sheet) tabs.push({ id: "sheet", label: "調査メモ", el: sheet() });
  if (live.repair) tabs.push({ id: "fix", label: "修理", el: repair(), lock: () => (cur < at("fix") ? "弱点を見つけると、ここで直せるようになります。" : "") });
  if (live.act) tabs.push({ id: "act", label: "初動", el: act(), lock: () => (cur < at("act") ? "何が起きたか分かると、ここで動けるようになります。" : "") });
  tabs.push({ id: "report", label: "報告書", el: report(), lock: () => (cur < at("report") ? "仕事が終わると、ここで報告書を書けます。" : "") });
  for (const t of tabs) {
    t.btn = h("button", { class: `tab t-${t.id}`, role: "tab", "aria-selected": "false", onclick: () => show(t.id) }, t.label);
    t.el.classList.add("pane"); t.el.setAttribute("role", "tabpanel"); t.el.setAttribute("aria-label", t.label);
    bar.append(t.btn);
    stage.append(t.el);
  }

  const desk = h("div", { class: "desk" },
    h("header", { class: "top" }, h("button", { class: "back", onclick: () => { alive = false; leave(); } }, "街へもどる"), h("h1", {}, h("small", {}, `依頼${m.no}　${m.client}`), m.name), dots),
    h("div", { class: "aim" }, goalText, hintBtn),
    h("section", { class: "talk", "aria-label": "会話" }, log),
    peek,
    h("section", { class: "work" }, bar, stage));
  root.replaceChildren(desk);
  drawGoal();
  show(live.sites ? "web" : "term");
  say(...live.talk);

  /* ---- ブラウザ ---- */
  function browser(): HTMLElement {
    const past: string[] = [];
    let url = live.home!, src = false, html = "", viewer = live.viewers?.[0] ?? "";
    const addr = h("input", { class: "addr", "aria-label": "アドレス", ...RAW, inputmode: "url", onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) go(addr.value); } });
    const view = h("div", { class: "view", tabindex: "-1" });
    const dev = h("div", { class: "dev", hidden: true });
    const srcBtn = h("button", { "aria-pressed": "false", onclick: () => { src = !src; draw(); if (src) live.onPage?.({ ...last, path: last.path + "?source", form: null }, { title: "", html }); } }, "ソース");
    let last: Req = { host: "", path: "", q: {}, form: null, viewer };
    let plain = false;
    function draw(): void {
      srcBtn.setAttribute("aria-pressed", String(src));
      if (src || plain) {
        const code = h("pre", { class: src ? "source" : "plain" });
        if (src && !plain) code.innerHTML = html.split("\n").map((l) => `<span>${esc(l).replace(/(&lt;!--.*?--&gt;)/g, "<mark>$1</mark>") || " "}</span>`).join("");
        else code.textContent = html;
        view.replaceChildren(code);
      } else view.replaceChildren(render(html, { go, submit, script: (c) => void ran([c]) }));
      view.scrollTop = 0;
    }
    async function ran(codes: string[]): Promise<void> {
      const by = viewer;
      for (const c of codes.slice(0, 3)) {
        const t = alertText(c, COOKIE[by] ?? "");
        await modal("alert", `${last.host} の内容`, t || `スクリプトが動きました：${c.slice(0, 80)}`);
        live.onScript?.(c, by);
      }
    }
    function load(u: URL, form: Record<string, string> | null): void {
      const r: Req = { host: u.host, path: decodeURI(u.pathname), q: Object.fromEntries(u.searchParams), form, viewer };
      const stop = live.guard?.(r);
      if (stop) { addr.value = url.replace(/^http:\/\//, ""); void modal("stop", "依頼書の範囲の外です", stop, "三雲"); return; }
      const site = live.sites!.find((s) => s.host === r.host);
      if (!site) return;
      const p = site.handle(r);
      last = r; html = p.html; plain = !!p.plain; url = u.href; src = false;
      addr.value = url.replace(/^http:\/\//, "");
      dev.hidden = !p.dev;
      if (p.dev) dev.replaceChildren(h("b", {}, "調査用の表示：サーバーが実行したSQL"), h("pre", {}, p.dev));
      draw();
      if (!plain) { const c = autoScripts(html); if (c.length) void ran(c); }
      if (form) view.querySelector(".post")?.scrollIntoView({ block: "start" });
      live.onPage?.(r, p);
    }
    function parse(to: string): URL | null {
      const t = straight(to).normalize("NFKC").trim();
      try { return new URL(/^[\w-]+(\.[\w-]+)+(\/|\?|$)/.test(t) ? "http://" + t : t, url); } catch { return null; }
    }
    function go(to: string): void {
      const u = parse(to);
      if (!u || !/^https?:$/.test(u.protocol)) return;
      u.protocol = "http:";
      if (u.href !== url) past.push(url);
      load(u, null);
    }
    function submit(action: string, method: string, data: Record<string, string>): void {
      const u = parse(action || url);
      if (!u) return;
      if (method === "post") { past.push(url); load(u, data); return; }
      for (const [k, v] of Object.entries(data)) u.searchParams.set(k, v);
      go(u.href);
    }
    const again = (): void => load(new URL(url), null);
    refresh = () => { url = live.home!; again(); };
    const who = live.viewers && h("label", { class: "viewer" }, "見ている人", (() => {
      const s = h("select", { onchange: () => { viewer = s.value; again(); } }, ...live.viewers.map((v) => h("option", { value: v }, v)));
      return s;
    })());
    queueMicrotask(again);
    return h("div", { class: "browser" },
      h("div", { class: "nav" }, h("button", { "aria-label": "前のページへ", onclick: () => { const b = past.pop(); if (b) load(new URL(b), null); } }, "←"), h("button", { "aria-label": "読みこみ直す", onclick: again }, "↻"), addr, h("button", { onclick: () => go(addr.value) }, "開く"), srcBtn, who || null),
      view, dev);
  }

  /* ---- ターミナル ---- */
  function terminal(): HTMLElement {
    const sh = live.shell!;
    const out = h("div", { class: "out", role: "log" });
    const ps = h("span", { class: "ps" });
    let back = 0;
    const input = h("input", { "aria-label": "命令", ...RAW, onkeydown: (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === "Enter") run();
      else if (e.key === "Tab" && input.value) { e.preventDefault(); input.value = sh.complete(input.value); }
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        back = Math.max(0, Math.min(sh.history.length, back + (e.key === "ArrowUp" ? 1 : -1)));
        input.value = back ? sh.history[sh.history.length - back]! : "";
      }
    } });
    const prompt = (): void => { ps.textContent = sh.prompt + " $"; };
    function run(): void {
      const line = straight(input.value).replace(/[！-～]/g, (c) => c.normalize("NFKC")).trim();
      input.value = ""; back = 0;
      if (!line) return;
      const r0 = h("p", { class: "in" }, h("span", { class: "ps" }, sh.prompt + " $"), " " + line);
      const r = sh.run(line);
      if (r.clear) out.replaceChildren();
      else {
        out.append(r0);
        if (r.out.length) out.append(h("pre", {}, r.out.join("\n")));
        if (r.error) out.append(h("pre", { class: "bad" }, r.error));
      }
      prompt();
      box.scrollTop = box.scrollHeight;
      if (!r.error && !r.clear) live.onCmd?.(line, r.out);
    }
    const chips = h("div", { class: "chips" }, ...(live.chips ?? []).map((c) => h("button", { onclick: () => { input.value += c; input.focus(); } }, c.trim())), h("button", { class: "del", onclick: () => { input.value = ""; input.focus(); } }, "消す"));
    out.append(h("pre", { class: "dim" }, "しろぼうし 調査用ターミナル\nhelp で命令の一覧。Tabキーで名前の補完、↑キーで前の命令が出ます。"));
    prompt();
    const box = h("div", { class: "scroll", onclick: () => { if (!getSelection()?.toString()) input.focus({ preventScroll: true }); } }, out, h("div", { class: "line" }, ps, input, h("button", { onclick: () => run() }, "実行")));
    return h("div", { class: "terminal" }, box, chips);
  }

  /* ---- 修理 ---- */
  function repair(): HTMLElement {
    const r = live.repair!, pick = r.slots.map(() => -1), fixAsk = `修理：${r.lead}`;
    const choice = (): string => r.slots.map((s, i) => s.options[pick[i]!]!.label).join(" ／ ");
    const code = h("pre", { class: "code" }), list = h("ol", { class: "tests" });
    const drawCode = (): void => {
      code.replaceChildren(r.before, ...r.slots.map((s, i) => (pick[i]! < 0 ? h("span", { class: "slot" }, `  ${r.slots.length > 1 ? s.title : "ここに直し方が入る"}`) : h("span", { class: "slot in" }, s.options[pick[i]!]!.code))), r.after);
    };
    const btn = h("button", { class: "go", disabled: true, onclick: async () => {
      btn.disabled = true;
      list.replaceChildren();
      const res = r.test([...pick]), all = res.every((t) => t.ok);
      for (const t of res) {
        list.append(h("li", { class: t.ok ? "ok" : "ng" }, h("b", {}, t.ok ? "合格" : "失敗"), h("span", {}, h("small", {}, t.attack ? "攻撃してみる" : "ふつうに使う"), t.name), h("em", {}, t.note)));
        list.lastElementChild!.scrollIntoView({ block: "nearest" });
        await wait(420);
      }
      if (!alive) return;
      if (all) {
        ctx.fix = [...pick];
        for (const it of items) if (it.q === fixAsk) it.right = choice();
        el.querySelectorAll("input").forEach((i) => (i.disabled = true));
        list.append(h("li", { class: "all" }, r.done));
        list.lastElementChild!.scrollIntoView({ block: "nearest" });
        refresh?.();
        ctx.done("fix");
      } else {
        stars[1] = false;
        items.push({ q: fixAsk, mine: choice() });
        const bad = res.find((t) => !t.ok)!;
        list.append(h("li", { class: "again" }, bad.attack ? "まだ攻撃が通ります。別の直し方をためそう。" : "攻撃は止まっても、ふつうの人が困っています。別の直し方をためそう。"));
        list.lastElementChild!.scrollIntoView({ block: "nearest" });
        btn.disabled = false;
      }
    } }, "この直し方でためす");
    const el = h("div", { class: "repair" }, h("h2", {}, r.lead),
      h("div", { class: "two" },
        h("div", {}, ...r.slots.map((s, i) => h("fieldset", {}, h("legend", {}, s.title), ...s.options.map((o, k) => h("label", {}, h("input", { type: "radio", name: `s${i}`, onchange: () => { pick[i] = k; drawCode(); list.replaceChildren(); btn.disabled = pick.includes(-1); } }), h("span", {}, o.label)))))),
        h("div", {}, h("p", { class: "file" }, r.file), code, btn, list)));
    drawCode();
    return el;
  }

  /* ---- 調査メモ ---- */
  function sheet(): HTMLElement {
    const items = live.sheet!, good = items.map(() => false);
    const rows = items.map((s, i) => {
      const note = h("p", { class: "note", "aria-live": "polite" });
      const check = (): void => {
        const v = straight(input.value).normalize("NFKC").trim();
        if (!v || good[i]) return;
        good[i] = s.ok(v);
        note.textContent = good[i] ? "記録と合っています。" : s.ng;
        note.className = "note " + (good[i] ? "ok" : "ng");
        if (good[i]) { input.value = v; input.disabled = btn.disabled = true; }
        for (;;) { const g = live.goals[cur]; if (!g || !items.some((x) => x.goal === g.id) || items.some((x, k) => x.goal === g.id && !good[k])) break; ctx.done(g.id); }
      };
      const input = h("input", { placeholder: s.hold, id: `sh${i}`, ...RAW, onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) check(); } });
      const btn = h("button", { onclick: check }, "確かめる");
      return h("div", { class: "row" }, h("label", { for: `sh${i}` }, s.label), h("div", {}, input, btn), note);
    });
    return h("div", { class: "sheet" }, h("h2", {}, "分かったことを書きとめる"), h("p", {}, "ターミナルで記録を調べて、見つけたものを書こう。"), ...rows);
  }

  /* ---- 初動 ---- */
  function act(): HTMLElement {
    const a = live.act!;
    let t = a.start, did: string[] = [], over = false;
    const clock = h("p", { class: "clock", "aria-live": "polite" }), acts = h("div", { class: "acts" }), notes = h("ol", { class: "notes" });
    const hm = (n: number): string => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
    const draw = (): void => {
      clock.replaceChildren(hm(t), h("small", {}, did.includes("cancel") || did.includes("cut") ? "偽メールは止まっている" : `偽メールまで あと${Math.max(0, a.end - t)}分`));
      clock.classList.toggle("calm", did.includes("cancel") || did.includes("cut"));
      acts.replaceChildren(...a.actions.filter((x) => !did.includes(x.id)).map((x) => h("button", { disabled: over, onclick: () => take(x.id) }, h("span", {}, x.label), h("small", {}, `${x.min}分`))));
    };
    const take = (id: string): void => {
      const x = a.actions.find((k) => k.id === id)!, r = a.run(id, did);
      // 切りはなす前にしてよいのは、報告だけ（先に知らせるのは正しい動き方なので、星を減らさない）
      if (r.ok && id !== "cut" && id !== "tell" && !did.includes("cut")) stars[1] = false;
      t += r.min ?? x.min;
      if (r.ok) did.push(id); else { stars[1] = false; items.push({ q: `初動：${a.lead}`, mine: `${x.label}（うまくいかなかった）` }); }
      const n = h("p"); n.append(rich(r.note));
      notes.prepend(h("li", { class: r.ok ? "ok" : "ng" }, h("b", {}, hm(t)), h("span", {}, x.label), n));
      if (t >= a.end && !did.includes("cut") && !did.includes("cancel")) {
        over = true; stars[1] = false;
        notes.prepend(h("li", { class: "ng fail" }, h("b", {}, "6:00"), h("span", {}, "偽メールが送られてしまった"), h("p", {}, "4万8千人のスマホが、いっせいに鳴った。……もう一度、5:20 から考え直そう。"), h("button", { class: "go", onclick: () => { t = a.start; did = []; over = false; notes.replaceChildren(); draw(); } }, "5:20 からやり直す")));
      } else if (a.need.every((k) => did.includes(k))) { over = true; ctx.done("act"); }
      draw();
      el.scrollTop = 0;
    };
    const el = h("div", { class: "act" }, h("h2", {}, a.lead), clock, h("div", { class: "two" }, acts, notes));
    draw();
    return el;
  }

  /* ---- 報告書 ---- */
  function report(): HTMLElement {
    const good = live.report.map(() => false);
    const send = h("button", { class: "go", disabled: true, onclick: () => { ctx.done("report"); alive = false; finish(stars, { hints: hintsUsed, items }); } }, "報告書をわたす");
    return h("div", { class: "report" }, h("div", { class: "paper" }, h("h2", {}, "調査報告書"), h("p", { class: "to" }, `${m.client} 御中　　担当：しろぼうし ${state.name}`),
      ...live.report.map((q, i) => {
        let miss = false;
        const why = h("p", { class: "note", "aria-live": "polite" });
        const opts = q.opts.map((o, k) => h("button", { onclick: () => {
          if (good[i]) return;
          const ok = k === q.a;
          if (!ok) { if (!miss) items.push({ q: `報告書：${q.q}`, mine: o, right: q.opts[q.a]! }); miss = true; stars[2] = false; opts[k]!.classList.add("ng"); opts[k]!.disabled = true; why.textContent = "ここは書き直そう。" + (live.goals[at("report")]!.hints[0] ?? ""); why.className = "note ng"; return; }
          good[i] = true;
          opts.forEach((b, j) => { b.disabled = true; b.classList.toggle("ok", j === k); });
          why.textContent = q.why; why.className = "note ok";
          send.disabled = !good.every(Boolean);
        } }, o));
        return h("section", {}, h("h3", {}, `${i + 1}. ${q.q}`), h("div", { class: "opts" }, ...opts), why);
      }), send));
  }
}
let refresh: (() => void) | null = null;
