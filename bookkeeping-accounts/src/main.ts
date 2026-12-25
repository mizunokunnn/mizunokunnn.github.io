import { ACCOUNTS, UNITS, inTerm, side, type Account, type Kind, type Unit } from "../../shared/accounts.ts";
import { did, withSheet } from "../../shared/grade.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { answers, disk, fit, keyed, mount, strings } from "../../shared/save.ts";
import { picture } from "./icons.ts";
import { SCENES } from "./scenes.ts";

type Mode = "kind" | "scene" | "side";
type Child = Node | string | false | undefined;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string | boolean | (() => void)> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === "function") e.addEventListener(k, v);
    else if (v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.filter((x): x is Node | string => x !== false && x !== undefined));
  return e;
}
const rich = (t: string): Node[] => t.split("**").map((x, i) => i % 2 ? h("strong", {}, x) : document.createTextNode(x));
const shuffle = <T>(list: readonly T[]): T[] => {
  const x = [...list];
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j]!, x[i]!]; }
  return x;
};

const KINDS: Kind[] = ["資産", "負債", "純資産", "費用", "収益"];
const CODE: Record<Kind, string> = { 資産: "asset", 負債: "debt", 純資産: "equity", 費用: "cost", 収益: "gain", 評価勘定: "minus", その他: "other" };
const ABOUT: Record<Kind, string> = {
  資産: "会社が持っているお金やもの、あとでお金などをもらえる権利",
  負債: "あとで払ったり返したりする義務",
  純資産: "株主が出したお金と、会社がためたもうけ",
  費用: "もうけるために使ったお金や、損",
  収益: "もうけのもとになる、かせいだお金",
  評価勘定: "資産の金額から差し引くための科目。5つの分類の外に置いて考える",
  その他: "一時的に使ったり、決算でだけ使ったりする科目",
};
const MODES: Record<Mode, { title: string; lead: string }> = {
  kind: { title: "5つに分ける", lead: "科目を、資産・負債・純資産・収益・費用に分ける" },
  scene: { title: "場面で選ぶ", lead: "雑貨店の出来事に合う科目を、4つから選ぶ" },
  side: { title: "借方か貸方か", lead: "増えたり減ったりしたとき、左右どちらに書くかを選ぶ" },
};

interface Q { a: Account; up: boolean }
const set = {
  term: (new Date() < new Date(2027, 3, 1) ? "old" : "new") as "old" | "new",
  units: new Set(Object.keys(UNITS) as Unit[]),
  count: 10,
};
/** 学習の記録。同じ問題は、最初の答えを残す */
const log: Record<Mode, Map<string, { ok: boolean; item: Item }>> = { kind: new Map(), scene: new Map(), side: new Map() };
const memo: Record<Mode, string> = { kind: "", scene: "", side: "" };
let parts: Partial<Record<Mode, Part>> = {};

const KEY = "bookkeeping-accounts";
const old = disk.json(KEY) as { log?: Record<string, unknown>; memo?: unknown; set?: Record<string, unknown> } | null;
Object.assign(memo, fit(memo, old?.memo));
for (const m of Object.keys(log) as Mode[]) for (const row of Array.isArray(old?.log?.[m]) ? old.log[m] : []) {
  const [key, v] = Array.isArray(row) ? row : [], item = answers([(v as { item?: unknown } | null)?.item])[0];
  if (typeof key === "string" && item) log[m].set(key, { ok: v.ok === true, item });
}
if (Array.isArray(old?.set?.units)) set.units = new Set((Object.keys(UNITS) as Unit[]).filter((u) => strings(old.set!.units).includes(u)));
if ([10, 20, 999].includes(Number(old?.set?.count))) set.count = Number(old!.set!.count);
if (old?.set?.term === "old" || old?.set?.term === "new") set.term = old.set.term;
if (new Date() >= new Date(2027, 3, 1)) set.term = "new";
const sheet = fit({ pick: "", reflect: "" }, (old as { sheet?: unknown } | null)?.sheet);
const save = (): void => disk.put(KEY, { sheet, log: Object.fromEntries(Object.entries(log).map(([m, l]) => [m, [...l]])), memo, set: { ...set, units: [...set.units] } });

const app = document.querySelector<HTMLElement>("#app")!;
let keys: (k: string) => void = () => {};
addEventListener("keydown", (e) => { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !document.querySelector("#rec")) keys(e.key); });
function show(...kids: Child[]): void {
  keys = () => {};
  app.replaceChildren(...kids.filter((x): x is Node | string => !!x));
  scrollTo(0, 0);
  app.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
}

const pool = (m: Mode): Account[] => ACCOUNTS.filter((a) => inTerm(a, set.term) && set.units.has(a.unit)
  && (m === "scene" || (m === "kind" ? KINDS.includes(a.kind) : side(a.kind) !== null)));

/* ---------- 最初の画面 ---------- */
function home(): void {
  const cards = h("div", { class: "modes" });
  const draw = (): void => {
    save();
    cards.replaceChildren(...(Object.keys(MODES) as Mode[]).map((m) => {
      const all = pool(m).length, n = Math.min(all, set.count);
      return h("button", { class: `mode ${m}`, disabled: !n, click: () => start(m) },
        sketch(m), h("b", {}, MODES[m].title), h("span", {}, MODES[m].lead), h("em", {}, n ? `${n}問はじめる` : "範囲を1つ以上選んでください"));
    }));
  };
  const radio = <T extends string | number>(name: string, now: T, list: [T, string][], put: (v: T) => void): HTMLElement =>
    h("div", { class: "seg" }, ...list.map(([v, t]) => {
      const i = h("input", { type: "radio", name, checked: v === now, change: () => { put(v); draw(); } });
      return h("label", {}, i, h("span", {}, t));
    }));
  const units = h("div", { class: "chips" }, ...(Object.entries(UNITS) as [Unit, string][]).map(([u, t]) => {
    const i = h("input", { type: "checkbox", checked: set.units.has(u), change: () => { if (i.checked) set.units.add(u); else set.units.delete(u); draw(); } });
    return h("label", {}, i, h("span", {}, t));
  }));
  draw();
  show(
    h("header", { class: "top" }, h("h1", { tabindex: "-1", "data-focus": true }, "勘定科目クイズ"), h("p", {}, "日商簿記3級に出る科目を、意味と分類から身につける")),
    cards,
    h("div", { class: "opts" },
      h("fieldset", {}, h("legend", {}, "範囲"), units),
      h("fieldset", {}, h("legend", {}, "問題数"), radio("count", set.count, [[10, "10問"], [20, "20問"], [999, "全部"]], (v) => { set.count = v; })),
      h("fieldset", {}, h("legend", {}, "試験を受ける日"), radio("term", set.term, [["old", "2027年3月まで"], ["new", "2027年4月から"]], (v) => { set.term = v; }),
        h("p", { class: "note" }, "2027年4月の試験から出題範囲が変わり、手形の科目がなくなって、売上原価などが加わります。"))),
    h("div", { class: "row" }, h("button", { class: "sub", click: list }, "科目の一覧を見る"), h("button", { class: "sub", click: record }, "学習の記録を出す")),
  );
}
/** 遊び方ごとの小さな図 */
function sketch(m: Mode): Node {
  if (m === "scene") return picture("shop");
  if (m === "side") return h("div", { class: "mini tee" }, h("i", {}, "借方"), h("i", {}, "貸方"));
  return h("div", { class: "mini five" }, ...KINDS.map((k) => h("i", { class: CODE[k] }, k)));
}

/* ---------- クイズ ---------- */
const start = (m: Mode): void => run(m, shuffle(pool(m)).slice(0, set.count).map((a) => ({ a, up: a.kind === "収益" || a.kind === "費用" || Math.random() < 0.5 })), false);

function run(mode: Mode, qs: Q[], retry: boolean): void {
  const wrong: { q: Q; mine: string }[] = [], placed: { a: Account; ok: boolean }[] = [];
  let at = 0;
  const ask = (): void => {
    const q = qs[at]!, { a } = q, scene = SCENES.find((s) => s.name === a.name)!;
    const pl = a.kind === "収益" || a.kind === "費用", event = pl ? "発生した" : q.up ? "増えた" : "減った";
    const right = mode === "kind" ? a.kind : mode === "scene" ? a.name : q.up === (side(a.kind) === "借方") ? "借方" : "貸方";
    const choices = mode === "kind" ? KINDS : mode === "scene" ? shuffle([a.name, ...scene.wrong]) : ["借方", "貸方"];
    const talk = h("div", { class: "talk", "aria-live": "polite" });
    let done = false;

    const buttons = choices.map((c, i) => {
      const b = h("button", { class: `pick ${mode === "kind" ? CODE[c as Kind] : ""}`, "data-c": c, click: () => answer(c) },
        h("span", { class: "key", "aria-hidden": "true" }, String(i + 1)), h("b", {}, mode === "side" ? `${c}（${c === "借方" ? "左" : "右"}）` : c));
      if (mode === "kind") {
        const mine = placed.filter((x) => x.a.kind === c), tags = h("span", { class: "tags" });
        if (mine.length > 3) tags.append(h("i", { class: "more" }, `ほか${mine.length - 3}`));
        tags.append(...mine.slice(-3).map((x) => h("i", { class: x.ok ? "" : "miss" }, x.a.name)));
        b.append(tags);
      }
      return b;
    });
    const answer = (c: string): void => {
      if (done) return;
      done = true;
      const ok = c === right, key = mode === "side" ? `${a.name}が${event}` : a.name;
      if (!ok) wrong.push({ q, mine: c });
      placed.push({ a, ok });
      const old = log[mode].get(key);
      if (!old) log[mode].set(key, { ok, item: { q: mode === "scene" ? scene.text.replaceAll("**", "") : mode === "kind" ? `${a.name}の分類` : `${a.name}が${event}とき`, mine: c, right } });
      else if (ok && !old.ok) old.item.again = true;
      save();
      buttons.forEach((b) => {
        const v = b.dataset["c"]!;
        b.setAttribute("aria-disabled", "true");
        if (v === right) { b.classList.add("right"); b.append(h("span", { class: "mark" }, "正解")); }
        else if (v === c) { b.classList.add("wrong"); b.append(h("span", { class: "mark" }, "あなたの答え")); }
        else b.classList.add("dim");
        if (mode === "side" && !pl) b.append(h("span", { class: "sign" }, (v === side(a.kind)) ? "増えたらこちら" : "減ったらこちら"));
      });
      const next = h("button", { class: "go", click: () => { at++; if (at < qs.length) ask(); else finish(); } }, at + 1 < qs.length ? "つぎへ" : "結果を見る");
      const why = mode === "kind" ? [h("p", {}, h("strong", {}, a.name), `：${a.mean}。`), h("p", {}, h("strong", {}, a.kind), `は、${ABOUT[a.kind]}。`)]
        : mode === "scene" ? [h("p", {}, h("strong", {}, a.name), `（${a.kind}）：${a.mean}。`), h("p", {}, scene.tip)]
        : [h("p", {}, `${a.name}は${a.kind === "評価勘定" ? "、資産から差し引く評価勘定" : a.kind}。`, pl ? `${a.kind}は、発生したら${side(a.kind)}に書く。` : `${a.kind}は、増えたら${side(a.kind)}、減ったら${side(a.kind) === "借方" ? "貸方" : "借方"}に書く。`), h("p", {}, `${a.name}：${a.mean}。`)];
      talk.className = `talk ${ok ? "ok" : "ng"}`;
      talk.append(h("div", {}, h("h3", {}, ok ? "正解" : `正解は「${right}」`), ...why), next);
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "nearest" });
    };

    const head = mode === "scene"
      ? h("div", { class: "story" }, picture(scene.icon), h("div", {}, h("p", { class: "text" }, ...rich(scene.text)), h("h2", { tabindex: "-1", "data-focus": true }, scene.text.endsWith("は？") ? "この科目は？" : "太字の部分を表す科目は？")))
      : h("div", { class: "word" }, h("h2", { tabindex: "-1", "data-focus": true }, h("strong", {}, a.name), mode === "kind" ? h("span", {}, "は、どれ？") : h("span", {}, `が${event}。どちらに書く？`)));
    show(
      h("div", { class: "bar" }, h("button", { class: "quit", click: () => { if (at || done) finish(); else home(); } }, "やめる"),
        h("progress", { max: String(qs.length), value: String(at + 1), "aria-label": "進みぐあい" }), h("span", {}, `${at + 1} / ${qs.length}`)),
      head, h("div", { class: `picks ${mode}` }, ...buttons), talk);
    keys = (k) => { const b = buttons[Number(k) - 1]; if (b) b.click(); else if (mode === "side" && k === "ArrowLeft") answer("借方"); else if (mode === "side" && k === "ArrowRight") answer("貸方"); };
  };
  const finish = (): void => {
    const n = placed.length, good = n - wrong.length;
    show(
      h("div", { class: "result" }, h("p", {}, `${MODES[mode].title}${retry ? "（もう一度）" : ""}`), h("h1", { tabindex: "-1", "data-focus": true }, `${n}問中 ${good}問 正解`),
        h("p", {}, wrong.length ? "まちがえた科目を見直して、もう一度といてみよう。" : "全部正解。範囲や問題数を変えて、ためしてみよう。")),
      h("div", { class: "row" },
        !!wrong.length && h("button", { class: "go", click: () => run(mode, shuffle(wrong.map((w) => w.q)), true) }, `まちがえた${wrong.length}問をもう一度`),
        h("button", { class: wrong.length ? "sub" : "go", click: () => start(mode) }, "新しい問題をとく"),
        h("button", { class: "sub", click: home }, "最初の画面へ"), h("button", { class: "sub", click: record }, "学習の記録を出す")),
      !!wrong.length && h("section", { class: "review" }, h("h2", {}, "まちがえた科目"),
        ...wrong.map(({ q: { a }, mine }) => h("div", { class: "line" }, h("span", { class: `tag ${CODE[a.kind]}` }, a.kind), h("div", {}, h("b", {}, a.name), h("p", {}, a.mean), h("p", { class: "mine" }, `あなたの答え：${mine}`))))),
    );
  };
  ask();
}

/* ---------- 一覧と記録 ---------- */
function list(): void {
  const order: Kind[] = [...KINDS, "評価勘定", "その他"];
  const all = ACCOUNTS.filter((a) => inTerm(a, set.term));
  show(
    h("div", { class: "row head" }, h("h1", { tabindex: "-1", "data-focus": true }, "科目の一覧"), h("button", { class: "sub", click: home }, "最初の画面へ"), h("button", { class: "sub", click: () => print() }, "印刷する")),
    h("p", { class: "note" }, `${set.term === "old" ? "2027年3月まで" : "2027年4月から"}の試験に合わせた${all.length}科目です。科目名は、商工会議所の勘定科目表をもとにしています。`),
    ...order.map((k) => h("section", { class: `book ${CODE[k]}` }, h("h2", {}, k), h("p", {}, `${ABOUT[k]}。${side(k) ? `${k === "収益" || k === "費用" ? "発生したら" : "増えたら"}${side(k)}に書く。` : ""}`),
      h("dl", {}, ...all.filter((a) => a.kind === k).map((a) => h("div", {}, h("dt", {}, a.name), h("dd", {}, a.mean)))))),
  );
}
function record(): void {
  parts = {};
  for (const m of Object.keys(MODES) as Mode[]) {
    const all = [...log[m].values()];
    if (!all.length) continue;
    parts[m] = { title: MODES[m].title, score: `${all.length}問といて、最初の答えで${all.filter((x) => x.ok).length}問正解`, items: all.filter((x) => !x.ok).map((x) => x.item), ask: "まちがえやすかった科目と、その見分け方を書こう", text: memo[m] };
  }
  const got = Object.values(parts), sum = (test: (x: { ok: boolean }) => boolean): number => Object.values(log).reduce((a, l) => a + [...l.values()].filter(test).length, 0);
  openRecord("勘定科目クイズ", "", got.length ? withSheet(got, { facts: did(sum(() => true), sum((x) => x.ok), "問", "は最初の答えで正解"), memo: sheet, save }) : [{ title: "まだ記録がありません", score: "クイズをとくと、ここに結果が出ます。", items: [], ask: "", text: "" }], () => { for (const m of Object.keys(parts) as Mode[]) memo[m] = parts[m]!.text; save(); });
}
home();
const bar = h("div", { class: "sv-bar" });
app.before(bar);
mount(keyed({ app: KEY, title: "勘定科目クイズ", keys: (k) => k === KEY }), bar, (note) => app.before(note));
