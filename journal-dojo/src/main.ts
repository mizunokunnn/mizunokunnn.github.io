import { ACCOUNTS, inTerm, side } from "../../shared/accounts.ts";
import { did, withSheet } from "../../shared/grade.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { answers, disk, fit, keyed, mount, strings } from "../../shared/save.ts";
import { ART, MARU, daruma } from "./art.ts";
import { ALL, TOPICS, deal, matchSet, pool, shuffle, type Task, type Term } from "./bank.ts";
import { diagnose, isRight, reason, total, write, type Answer } from "./judge.ts";
import { yen, type Line, type Q } from "./types.ts";

type Attrs = Record<string, string | number | boolean | ((e: never) => void) | undefined>;
type Kid = Node | string | null | undefined | false;
const h = <K extends keyof HTMLElementTagNameMap>(tag: K, at: Attrs = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) {
    if (typeof v === "function") e.addEventListener(k.slice(2), v as unknown as EventListener);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== undefined && v !== false) e.setAttribute(k, String(v));
  }
  e.append(...kids.filter((x): x is Node | string => !!x));
  return e;
};
const pic = (svg: string, cls: string): HTMLElement => { const e = h("span", { class: cls }); e.innerHTML = svg; return e; };
const app = document.querySelector<HTMLElement>("#app")!;
const show = (...kids: Kid[]): void => { app.replaceChildren(...kids.filter((x): x is Node | string => !!x)); scrollTo(0, 0); };
const topicName = (id: string): string => TOPICS.find((t) => t.id === id)!.name;

/* ───────── 記録 ───────── */
const KEY = "journal-dojo";
let term: Term = new Date() < new Date(2027, 3, 1) ? "old" : "new";
const done = new Set<string>(), weak = new Set<string>();
/** 提出用。単元ごとに、挑戦した数と、まちがえた問題の最初の答え */
interface Log { tried: number; right: number; items: (Item & { id: string })[] }
const logs = new Map<string, Log>(), matches: Part[] = [];
const think: Part = { title: "ふり返り", score: "", items: [], ask: "まちがえやすかったのは、どんな取引ですか。次に同じ取引が出たら、どこに気をつけますか。", text: "" };

const why: Part = { title: "仕訳の理由", score: "", items: [], ask: "いちばん迷った取引を1つ選び、なぜその仕訳になるのかを説明しよう。", text: "" };

const old = disk.json(KEY) as Record<string, unknown> | null;
strings(old?.done).forEach((x) => done.add(x));
strings(old?.weak).forEach((x) => weak.add(x));
if (old?.term === "old" || old?.term === "new") term = old.term;
think.text = strings([old?.think])[0] ?? "";
why.text = strings([old?.why])[0] ?? "";
for (const t of TOPICS) {
  const l = fit({ tried: 0, right: 0, items: [] as unknown[] }, (old?.logs as Record<string, unknown> | undefined)?.[t.id]);
  if (l.tried) logs.set(t.id, { ...l, items: answers(l.items).map((it, i) => ({ ...it, id: strings([(l.items[i] as { id?: unknown }).id])[0] ?? "" })) });
}
for (const x of Array.isArray(old?.matches) ? old.matches : []) { const m = fit({ title: "", score: "", items: [] as unknown[] }, x); matches.push({ ...m, items: answers(m.items), ask: "", text: "" }); }
/** 新しい範囲に切りかわったら、前の範囲の保存があっても新しいほうで始める */
if (new Date() >= new Date(2027, 3, 1)) term = "new";
const save = (): void => disk.put(KEY, { done: [...done], weak: [...weak], term, logs: Object.fromEntries(logs), matches, think: think.text, why: why.text });
const score = (q: Q, ok: boolean): void => {
  if (ok) { done.add(q.id); weak.delete(q.id); } else weak.add(q.id);
  save();
};
const weakPool = (): Q[] => pool(term).filter((q) => weak.has(q.id));
const count = (topic: string): [number, number] => { const p = pool(term, topic); return [p.filter((q) => done.has(q.id)).length, p.length]; };
const eyes = (n: number, all: number): 0 | 1 | 2 => (n >= all ? 2 : n * 2 >= all ? 1 : 0);

const record = (): void => {
  const parts: Part[] = [...matches];
  for (const t of TOPICS) { const l = logs.get(t.id); if (l) parts.push({ title: `稽古　${t.name}`, score: `${l.tried}問に挑戦し、最初の答えで${l.right}問正解`, items: l.items, ask: "", text: "" }); }
  const sum = (k: "tried" | "right"): number => [...logs.values()].reduce((a, l) => a + l[k], 0);
  const facts = `${did(sum("tried"), sum("right"), "問", "は最初の答えで正解")}${matches.length ? `。試合を${matches.length}回` : ""}`;
  openRecord("仕訳道場", "", withSheet([...parts, why, think], { facts, reflect: think }), save, "道場にもどる");
};

/* ───────── 仕訳票 ───────── */
interface Slip { root: HTMLElement; get: () => Answer; lock: (a: Answer, t: Task) => void; touched: () => boolean }
const digits = (s: string): number => Number(s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\D/g, "").slice(0, 10) || 0);

function slip(t: Task, sums: boolean, onChange: () => void): Slip {
  interface Cell { side: "dr" | "cr"; name: string; btn: HTMLButtonElement; amt: HTMLInputElement; row: HTMLElement }
  const cells: Cell[] = [], word = { dr: "借方", cr: "貸方" } as const;
  let active: Cell, locked = false, typing = false;
  const note = h("p", { class: "note", "aria-live": "polite" });
  const setActive = (c: Cell): void => { active = c; for (const x of cells) x.btn.classList.toggle("on", x === c && !locked); };
  const label = (c: Cell): void => {
    const i = cells.filter((x) => x.side === c.side).indexOf(c) + 1;
    c.btn.textContent = c.name || "科目";
    c.btn.classList.toggle("empty", !c.name);
    c.btn.setAttribute("aria-label", `${word[c.side]}${i}行目の科目 ${c.name || "未入力"}`);
    c.amt.setAttribute("aria-label", `${word[c.side]}${i}行目の金額`);
  };
  const read = (s: "dr" | "cr"): Line[] => cells.filter((c) => c.side === s && (c.name || digits(c.amt.value))).map((c) => [c.name, digits(c.amt.value)]);
  const foot = { dr: h("output"), cr: h("output") }, gap = h("p", { class: "gap" });
  const update = (): void => {
    if (sums) {
      const d = total(read("dr")), c = total(read("cr"));
      foot.dr.textContent = d ? yen(d) : ""; foot.cr.textContent = c ? yen(c) : "";
      gap.textContent = !d && !c ? "" : d === c ? "貸借の合計が合っています" : `貸借の差は${yen(Math.abs(d - c))}`;
    }
    onChange();
  };
  const free = (s: "dr" | "cr"): Cell | undefined => cells.find((c) => c.side === s && !c.name && !digits(c.amt.value));
  const choose = (name: string): void => {
    if (locked) return;
    // 金額まで書いた行のあとに科目をえらんだら、同じ側の次の行に書く（科目の欄をえらび直したときは書きかえる）
    if (typing && active.name && digits(active.amt.value)) { const f = free(active.side); if (f) setActive(f); }
    if (cells.some((c) => c !== active && c.side === active.side && c.name === name)) { note.textContent = `${name}は、もう${word[active.side]}にあります。同じ科目は、借方と貸方でそれぞれ1回だけ使えます。`; return; }
    note.textContent = "";
    typing = true;
    active.name = name; label(active); update();
    active.amt.focus({ preventScroll: true });
  };
  const box = { dr: h("div", { class: "rows" }), cr: h("div", { class: "rows" }) };
  const addRow = (s: "dr" | "cr"): Cell => {
    const btn = h("button", { type: "button", class: "acc" }), amt = h("input", { class: "amt", inputmode: "numeric", autocomplete: "off", maxlength: 14, placeholder: "金額" });
    const clear = h("button", { type: "button", class: "del", "aria-label": "この行を消す" }, "×");
    const row = h("div", { class: "row" }, btn, amt, clear), c: Cell = { side: s, name: "", btn, amt, row };
    cells.push(c); box[s].append(row);
    btn.onclick = btn.onfocus = () => { if (!locked) { typing = false; setActive(c); } };
    amt.onfocus = () => { if (!locked) { typing = true; setActive(c); } };
    amt.oninput = (e) => {
      if ((e as InputEvent).isComposing) return;
      const fromEnd = amt.value.length - (amt.selectionStart ?? amt.value.length), n = digits(amt.value);
      amt.value = n ? n.toLocaleString("ja-JP") : "";
      const at = Math.max(0, amt.value.length - fromEnd);
      amt.setSelectionRange(at, at);
      update();
    };
    amt.addEventListener("compositionend", () => amt.dispatchEvent(new InputEvent("input")));
    clear.onclick = () => { if (locked) return; c.name = ""; amt.value = ""; label(c); setActive(c); update(); btn.focus(); };
    amt.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); free(s)?.btn.focus(); } };
    label(c);
    return c;
  };
  for (const s of ["dr", "cr"] as const) for (let i = 0; i < 3; i++) addRow(s);
  active = cells[0]!; setActive(active);
  const chips = h("div", { class: "chips", role: "group", "aria-label": "勘定科目をえらぶ" }, ...t.choices.map((n, i) => h("button", { type: "button", onclick: () => choose(n) }, h("kbd", {}, String(i + 1)), n)));
  const col = (s: "dr" | "cr"): HTMLElement => {
    const more = h("button", { type: "button", class: "more", onclick: () => { const c = addRow(s); setActive(c); c.btn.focus(); if (cells.filter((x) => x.side === s).length >= 5) more.remove(); } }, "行を足す");
    return h("fieldset", {}, h("legend", {}, word[s]), box[s], h("div", { class: "foot" }, more, sums ? h("span", {}, "合計 ", foot[s]) : null));
  };
  const keys = h("p", { class: "keys" }, "キーボードなら、科目の欄で番号をおすと科目が入り、金額のあとのEnterで次の行へ、←→で借方と貸方を移れます。");
  const root = h("div", { class: "slip" }, chips, note, h("div", { class: "ledger" }, col("dr"), col("cr")), gap, keys);
  root.addEventListener("keydown", (e) => {
    if ((e.target as HTMLElement).tagName === "INPUT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); free(e.key === "ArrowLeft" ? "dr" : "cr")?.btn.focus(); return; }
    const n = t.choices[Number(e.key) - 1];
    if (/^[1-9]$/.test(e.key) && n) { e.preventDefault(); choose(n); }
  });
  return {
    root, touched: () => read("dr").length + read("cr").length > 0,
    get: () => ({ dr: read("dr"), cr: read("cr") }),
    lock: (_, task) => {
      locked = true; setActive(active);
      chips.remove(); note.remove(); gap.remove(); keys.remove();
      root.querySelectorAll(".foot,.del").forEach((x) => x.remove());
      for (const c of cells) {
        const v = digits(c.amt.value), hit = task[c.side].find((l) => l[0] === c.name);
        c.btn.disabled = true; c.amt.readOnly = true; c.amt.tabIndex = -1;
        if (!c.name && !v) { c.row.remove(); continue; }
        c.btn.classList.toggle("ng", !hit); c.amt.classList.toggle("ng", !hit || hit[1] !== v);
      }
      for (const s of ["dr", "cr"] as const) if (!box[s].children.length) box[s].append(h("p", { class: "none" }, "記入なし"));
    },
  };
}

const paper = (t: Task): HTMLElement | null => t.doc ? h("div", { class: "doc" },
  h("div", { class: "dochead" }, h("strong", {}, t.doc.title), h("span", {}, t.doc.from)),
  h("table", {}, h("tbody", {}, ...t.doc.rows.map(([a, b]) => h("tr", {}, h("td", {}, a), h("td", {}, b)))), t.doc.total ? h("tfoot", {}, h("tr", {}, h("td", {}, t.doc.total[0]), h("td", {}, t.doc.total[1]))) : null)) : null;

/** 朱書きの答えと、そう書く理由 */
const model = (t: Task, title = "正しい仕訳"): HTMLElement => h("div", { class: "model" }, h("h3", {}, title),
  h("div", { class: "ledger" }, ...(["dr", "cr"] as const).map((s) => { const w = s === "dr" ? "借方" : "貸方"; return h("div", { class: "side" }, h("h4", {}, w), ...t[s].map(([n, v]) => h("div", { class: "ans" }, h("b", {}, n), h("b", { class: "num" }, v.toLocaleString("ja-JP")), h("small", {}, reason(n, w))))); })),
  h("p", { class: "point" }, t.p));

const top = (title: string, right?: Kid): HTMLElement => h("header", { class: "head" }, h("button", { type: "button", class: "back", onclick: home }, "道場の入口へ"), h("h1", {}, title), right);

/* ───────── 入口 ───────── */
function home(): void {
  stopClock();
  const my = pool(term), n = my.filter((q) => done.has(q.id)).length, w = weakPool().length;
  const setTerm = (x: Term): void => { term = x; save(); home(); document.querySelector<HTMLElement>(`#term-${x}`)?.focus(); };
  const radio = (x: Term, text: string): HTMLElement => h("label", {}, h("input", { type: "radio", name: "term", id: `term-${x}`, checked: term === x, onchange: () => setTerm(x) }), h("span", {}, text));
  show(
    h("div", { class: "gate" },
      h("div", { class: "sign" }, h("h1", {}, "仕訳道場"), h("p", {}, "日商簿記3級の第1問を、くり返しで身につける"),
        h("div", { class: "go" },
          h("button", { type: "button", class: "main", onclick: match }, "15問の試合"),
          h("button", { type: "button", onclick: () => train("まぜて稽古", shuffle(my).slice(0, 10)) }, "まぜて10問"),
          h("button", { type: "button", disabled: !w, onclick: () => train("苦手の稽古", shuffle(weakPool())) }, `苦手だけ（${w}問）`)),
        h("fieldset", { class: "term" }, h("legend", {}, "受験する時期"), radio("old", "2027年3月まで"), radio("new", "2027年4月から"))),
      h("div", { class: "master" }, pic(daruma(eyes(n, my.length)), "dar"), h("p", {}, h("strong", {}, `${n}`), ` ／ ${my.length}問 正解`))),
    h("main", { class: "wall" },
      h("h2", {}, "稽古する単元をえらぶ"),
      h("div", { class: "tags" }, ...TOPICS.filter((t) => pool(term, t.id).length).map((t) => {
        const [a, b] = count(t.id);
        return h("button", { type: "button", class: "tag", onclick: () => topic(t.id) }, pic(ART[t.id]!, "art"), h("span", { class: "tx" }, h("strong", {}, t.name), h("small", {}, t.sub)), h("span", { class: "pr" }, pic(daruma(eyes(a, b)), "mini"), `${a}／${b}`));
      })),
      h("p", { class: "rule" }, "正解した問題が半分をこえると、だるまに片目が入ります。全問正解で両目がそろいます。")),
    h("footer", {},
      h("div", { class: "links" }, h("button", { type: "button", onclick: book }, "勘定科目の一覧"), h("button", { type: "button", onclick: record }, "記録を見る・提出する")),
      h("p", {}, term === "old" ? "2027年3月31日までの出題範囲です。小切手と約束手形の問題をふくみます。" : "2027年4月1日からの出題範囲です。小切手と約束手形がなくなり、売上原価に振り替える方法、固定資産の除却、定率法が入ります。"),
      h("p", {}, "問題の会社名や金額は架空のものです。このページは外部と通信しません。日本商工会議所とは関係のない、個人が作った教材です。")));
}
/** まだ正解していない問題から始める */
const topic = (id: string): void => { const p = pool(term, id), yet = p.filter((q) => !done.has(q.id)); train(topicName(id), yet.length ? yet : shuffle(p)); };

function book(): void {
  const kinds = ["資産", "負債", "純資産", "収益", "費用", "評価勘定", "その他"] as const;
  show(top("勘定科目の一覧"), h("main", { class: "mat book" }, h("p", {}, "増えたとき（費用と収益は発生したとき）に書く側で、まとめています。"),
    ...kinds.map((k) => h("section", {}, h("h2", {}, k === "評価勘定" ? "資産から差し引く勘定" : k === "その他" ? "そのほか" : k, h("small", {}, side(k) ? `増えたら${side(k)}` : "場面によって変わる")),
      h("dl", {}, ...ACCOUNTS.filter((a) => a.kind === k && inTerm(a, term)).map((a) => h("div", {}, h("dt", {}, a.name), h("dd", {}, a.mean))))))));
}

/* ───────── 稽古 ───────── */
function train(title: string, list: Q[]): void {
  stopClock();
  let i = 0, right = 0;
  const missed: Q[] = [];
  const ask = (q: Q, again: boolean): void => {
    const t = deal(q, term);
    let hinted = false;
    const after = h("div", { class: "after" });
    const grade = (): void => {
      const a = s.get();
      if (!s.touched()) { warn.textContent = "科目をえらんで、金額を入れよう。"; return; }
      const ok = isRight(t, a);
      if (!again) {
        const l = logs.get(q.topic) ?? { tried: 0, right: 0, items: [] };
        l.tried++; if (ok) { l.right++; right++; } else { l.items.push({ id: q.id, q: t.t, mine: write(a), right: write(t) }); missed.push(q); }
        logs.set(q.topic, l);
        score(q, ok);
      } else if (ok) { score(q, true); const it = logs.get(q.topic)?.items.filter((x) => x.id === q.id).at(-1); if (it) it.again = "数字を変えてもう一度といて、正解した"; save(); }
      s.lock(a, t); act.remove(); warn.remove(); help.remove();
      const next = h("button", { type: "button", class: "main", onclick: () => { i++; if (i < list.length) ask(list[i]!, false); else end(); } }, i + 1 < list.length ? "次の問題へ" : "稽古を終える");
      const retry = ok ? null : h("button", { type: "button", onclick: () => ask(q, true) }, "数字を変えてもう一度");
      after.append(h("div", { class: `verdict ${ok ? "ok" : "ng"}` }, ok ? pic(MARU, "stamp") : null, h("div", {}, h("h2", { tabindex: -1 }, ok ? "正解" : "ここを直そう"), ...(ok ? [] : diagnose(t, a).map((x) => h("p", {}, x))))), model(t, ok ? "こう考える" : undefined), h("div", { class: "acts" }, retry, next));
      after.querySelector("h2")!.focus({ preventScroll: true });
      after.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    const warn = h("p", { class: "note", "aria-live": "polite" });
    const s = slip(t, true, () => { warn.textContent = ""; });
    const help = h("div", { class: "hint", "aria-live": "polite" });
    const hint = h("button", { type: "button", onclick: () => {
      if (hinted) return; hinted = true; hint.disabled = true;
      help.append(h("strong", {}, "ヒント"), ...(["dr", "cr"] as const).map((k) => { const w = k === "dr" ? "借方" : "貸方"; return h("p", {}, `${w}は${t[k].length}行。${t[k].map((l) => reason(l[0], w)).join("、")}。`); }));
    } }, "ヒント");
    const act = h("div", { class: "acts" }, hint, h("button", { type: "button", class: "main", onclick: grade }, "答え合わせ"));
    show(top(title, h("p", { class: "pos" }, again ? "もう一度" : `${i + 1}／${list.length}問`)),
      h("main", { class: "mat" }, h("article", { class: "sheet" },
        h("div", { class: "q" }, pic(ART[q.topic]!, "art"), h("div", {}, h("p", { class: "topic" }, topicName(q.topic)), h("p", { class: "t" }, t.t))), paper(t), s.root, help, warn, act, after)));
  };
  const end = (): void => show(top(title), h("main", { class: "mat" }, h("article", { class: "sheet done" },
    pic(daruma(right === list.length ? 2 : right * 2 >= list.length ? 1 : 0), "dar"),
    h("h2", {}, `${list.length}問のうち、最初の答えで${right}問正解`),
    h("p", {}, missed.length ? "まちがえた問題は、数字を変えてもう一度といておこう。" : "全問正解。ほかの単元や、15問の試合にも挑戦しよう。"),
    h("div", { class: "acts" }, h("button", { type: "button", onclick: record }, "記録を見る・提出する"), h("button", { type: "button", onclick: home }, "入口へもどる"), missed.length ? h("button", { type: "button", class: "main", onclick: () => train("まちがい直し", [...missed]) }, `まちがえた${missed.length}問をもう一度`) : null))));
  ask(list[0]!, false);
}

/* ───────── 試合 ───────── */
let clock = 0;
function stopClock(): void { clearInterval(clock); }
function match(): void {
  stopClock();
  const tasks = matchSet(term).map((q) => deal(q, term)), start = Date.now();
  let at = 0, sure = false;
  const mmss = (): string => { const s = Math.floor((Date.now() - start) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const time = h("span", { class: "time" }, "0:00");
  clock = window.setInterval(() => { time.textContent = mmss(); }, 1000);
  const go = (n: number): void => { at = n; draw(); };
  const step = (): void => { if (at < 14) go(at + 1); };
  const slips = tasks.map((t) => slip(t, false, () => mark()));
  const nav = h("nav", { "aria-label": "問題をえらぶ" }, ...tasks.map((_, i) => h("button", { type: "button", onclick: () => go(i) }, String(i + 1))));
  const mark = (): void => { [...nav.children].forEach((b, i) => { b.classList.toggle("did", slips[i]!.touched()); b.setAttribute("aria-label", `${i + 1}問目 ${slips[i]!.touched() ? "記入ずみ" : "未記入"}`); if (i === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); };
  const body = h("main", { class: "mat" }), warn = h("p", { class: "note", "aria-live": "polite" });
  const submit = h("button", { type: "button", onclick: () => {
    const left = slips.filter((s) => !s.touched()).length;
    if (left && !sure) { sure = true; warn.textContent = `まだ書いていない問題が${left}問あります。このまま採点するときは、もう一度おしてください。`; return; }
    finish();
  } }, "採点する");
  const draw = (): void => {
    const t = tasks[at]!;
    sure = false; warn.textContent = "";
    body.replaceChildren(h("article", { class: "sheet" }, h("div", { class: "q" }, h("span", { class: "no" }, String(at + 1)), h("p", { class: "t" }, t.t)), ...[paper(t)].filter((x) => x !== null), slips[at]!.root, warn,
      h("div", { class: "acts" }, h("button", { type: "button", disabled: at === 0, onclick: () => go(at - 1) }, "前へ"), at < 14 ? submit : null, at < 14 ? h("button", { type: "button", class: "main", onclick: step }, "次へ") : submit)));
    submit.classList.toggle("main", at === 14);
    mark();
    scrollTo(0, 0);
  };
  const finish = (): void => {
    stopClock();
    const used = mmss(), ans = slips.map((s) => s.get()), oks = tasks.map((t, i) => isRight(t, ans[i]!)), n = oks.filter(Boolean).length;
    tasks.forEach((t, i) => score(t.q, oks[i]!));
    matches.push({ title: `試合 ${matches.length + 1}回目`, score: `45点中${n * 3}点（15問中${n}問正解、時間 ${used}）`, items: tasks.flatMap((t, i) => oks[i] ? [] : [{ q: t.t, mine: write(ans[i]!), right: write(t) }]), ask: "", text: "" });
    save();
    const miss = tasks.filter((_, i) => !oks[i]).map((t) => t.q);
    show(top("試合の結果"), h("main", { class: "mat" }, h("article", { class: "sheet" },
      h("div", { class: "result" }, pic(daruma(n === 15 ? 2 : n >= 12 ? 1 : 0), "dar"), h("div", {}, h("p", { class: "pt" }, h("strong", {}, String(n * 3)), "／45点"), h("p", {}, `15問中${n}問正解。かかった時間は${used}。`), h("p", {}, n === 15 ? "全問正解。本番でも、この調子で。" : n >= 12 ? "道場のめあての36点に届きました。まちがえた問題をかたづけよう。" : "道場のめあては36点（12問正解）。まちがえた問題から直していこう。"))),
      h("div", { class: "acts" }, h("button", { type: "button", onclick: record }, "記録を見る・提出する"), h("button", { type: "button", onclick: match }, "もう一試合"), miss.length ? h("button", { type: "button", class: "main", onclick: () => train("まちがい直し", miss) }, `まちがえた${miss.length}問を稽古する`) : null),
      h("div", { class: "review" }, ...tasks.map((t, i) => h("details", {}, h("summary", {}, h("span", { class: oks[i] ? "m ok" : "m ng" }, oks[i] ? "○" : "×"), h("span", {}, `${i + 1}. ${t.t}`)),
        paper(t), h("p", { class: "mine" }, `あなたの答え：${write(ans[i]!)}`), ...(oks[i] ? [] : diagnose(t, ans[i]!).map((x) => h("p", { class: "why" }, x))), model(t)))))));
  };
  show(top("試合", h("p", { class: "pos" }, time, h("small", {}, "めやす 20分"))), nav, body);
  draw();
}

/* ───────── はじめ ───────── */
/** 授業用に、index.html#goods のように単元を直接開ける。#match で試合 */
const open = (): void => { const k = location.hash.slice(1); if (k === "match") match(); else if (TOPICS.some((t) => t.id === k) && ALL.some((q) => q.topic === k) && pool(term, k).length) topic(k); else home(); };
addEventListener("hashchange", open);
open();
const bar = h("div", { class: "sv-bar" });
app.before(bar);
mount(keyed({ app: KEY, title: "仕訳道場", keys: (k) => k === KEY }), bar, (note) => app.before(note));
