/** 案内のらんと、練習の進行 */
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { disk, fit, keyed, mount, strings } from "../../shared/save.ts";
import { mouse } from "./art.ts";
import { h, rich, svg } from "./dom.ts";
import { LESSONS, ROMAJI, type Fig, type Lesson } from "./lessons.ts";
import { PC, type Ev, type Item } from "./pc.ts";

const GAME = "はじめてのPC操作";
const KEY = "pc-basics";
interface Did { hints: number; skips: number; sec: number }
const old = disk.json(KEY) as { log?: Record<string, unknown>; reflection?: unknown } | null;
const log = new Map(LESSONS.filter((l) => old?.log?.[l.id]).map((l) => [l.id, fit<Did>({ hints: 0, skips: 0, sec: 0 }, old!.log![l.id])]));
const reflection: Part = { title: "ふり返り", score: "", items: [], ask: "はじめて知った操作か、むずかしかった操作を1つ選んで、友だちに教えるつもりでやり方を書こう。", text: strings([old?.reflection])[0] ?? "" };
const sheet = fit({ pick: "", reflect: "" }, (old as { sheet?: unknown } | null)?.sheet);
const save = (): void => disk.put(KEY, { sheet, log: Object.fromEntries(log), reflection: reflection.text });
/** セーブのボタンとお知らせは、一覧の下に出す */
const saves = h("div", { class: "saves" });
const pc = new PC();
const panel = h("aside", { class: "panel" }), ring = h("div", { class: "ring", hidden: true });
document.querySelector("#app")!.append(h("main", { class: "desk" }, panel, pc.root), ring);

let cur: Lesson | null = null, at = 0, mute = false, hints = 0, skips = 0, misses = 0, began = 0, spotting = false;
let msg = h("p", { class: "msg", role: "status", "aria-live": "polite" });

const say = (text: string, cls = ""): void => { msg.className = `msg ${cls}`; msg.replaceChildren(rich(text)); };
pc.note = (t) => { if (!mute) say(t, "miss"); };
const quietly = (run: () => void): void => { mute = true; try { run(); } finally { mute = false; } };

const MOUSE: Record<string, [string, string]> = {
  click: ["左ボタンを1回", "タッチパッドは、1本指で軽く1回"], double: ["左ボタンを続けて2回", "タッチパッドは、1本指で続けて2回"], right: ["右ボタンを1回", "タッチパッドは、2本指で軽く1回"],
  drag: ["左ボタンを押したまま動かす", "タッチパッドは、2回目をはなさずに動かす"], wheel: ["ホイールを手前に回す", "タッチパッドは、2本指でなぞる"],
};
function figure(f?: Fig): HTMLElement | null {
  if (!f) return null;
  return h("div", { class: "fig" }, f.m ? h("div", { class: "mouse" }, svg(mouse(f.m)), h("p", {}, h("b", {}, MOUSE[f.m]![0]), h("small", {}, MOUSE[f.m]![1]))) : null,
    f.keys ? h("div", { class: "keys" }, ...f.keys.map((c) => h("span", { class: "combo" }, ...c.flatMap((k, i) => [i ? "+" : null, h("kbd", {}, k)])))) : null);
}

/** 一覧を出しているあいだは、練習用パソコンを自由にさわれる */
const FREE: Item[] = LESSONS.find((l) => l.id === "mouse")!.items();
function home(): void {
  cur = null; spotting = false; document.title = GAME;
  quietly(() => pc.reset(FREE));
  msg = h("p", { class: "msg", role: "status", "aria-live": "polite" });
  const list = h("ol", { class: "list8" }, ...LESSONS.map((l) => h("li", {}, h("button", { type: "button", id: `go-${l.id}`, onclick: () => begin(l) }, h("b", {}, l.name), h("small", {}, l.topic), log.has(l.id) ? h("span", { class: "did" }, "できた") : h("span", { class: "min" }, `${l.minutes}分`)))));
  panel.replaceChildren(h("div", { class: "head" }, h("h1", {}, GAME), h("p", {}, "右の練習用パソコンを、本物のマウスとキーボードで動かします。失敗しても、何もこわれません。いまは自由にさわれます。")), msg, list,
    h("div", { class: "foot" }, h("button", { type: "button", class: "sub", id: "record", onclick: record }, "記録を出す"), h("a", { href: "../index.html" }, "Think Lab")), saves);
  panel.scrollTop = 0;
}

function begin(l: Lesson): void {
  cur = l; hints = 0; skips = 0; began = Date.now(); document.title = `${l.name} - ${GAME}`;
  goto(0);
}
/** 手順 n の始まりの状態を作りなおす。前の手順は fix でなぞる */
function goto(n: number): void {
  const l = cur!;
  at = n; delete pc.root.dataset.signed;
  quietly(() => {
    pc.reset(l.items(), l.state); l.setup?.(pc);
    for (let i = 0; i < n; i++) { l.steps[i]!.start?.(pc); l.steps[i]!.fix(pc); }
  });
  if (n >= l.steps.length && !l.goals) { finish(); return; }
  show();
}
function show(done = ""): void {
  const l = cur!;
  misses = 0; spotting = false;
  if (l.goals) { goals(l); return; }
  const s = l.steps[at]!;
  msg = h("p", { class: "msg", role: "status", "aria-live": "polite" });
  if (done) say(done, "good");
  panel.replaceChildren(top(l), h("div", { class: "steps", role: "img", "aria-label": `${l.steps.length}個のうち${at + 1}個目` }, ...l.steps.map((_, i) => h("i", { class: i < at ? "done" : i === at ? "now" : "" }))),
    h("div", { class: "task" }, msg, h("h2", {}, rich(s.say)), figure(s.fig), h("p", { class: "how" }, rich(s.how)), l.romaji ? romaji() : null),
    h("div", { class: "foot" }, h("button", { type: "button", id: "hint", onclick: () => { hints++; spotting = true; if (!spot()) say("いまは光らせる場所が見えていません。重なっているウィンドウを動かすか、下の帯を見てみましょう。", "miss"); } }, "場所を光らせる"),
      h("button", { type: "button", class: "sub", id: "again", onclick: () => goto(at) }, "この手順をやりなおす"), h("button", { type: "button", class: "sub", id: "skip", onclick: () => { skips++; goto(at + 1); } }, "とばす")));
  panel.scrollTop = 0;
  quietly(() => s.start?.(pc));
  // もう済んでいる手順は、そのまま進む
  if (s.ok({ t: "start" }, pc)) next();
}
const romaji = (): HTMLElement => h("details", { class: "romaji" }, h("summary", {}, "ローマ字表"), h("dl", {}, ...ROMAJI.map(([k, r]) => h("div", {}, h("dt", {}, k), h("dd", {}, r)))));
const top = (l: Lesson): HTMLElement => h("div", { class: "top" }, h("button", { type: "button", id: "home", onclick: home }, "一覧へ"), h("b", {}, l.name));
function next(): void {
  at++;
  if (at >= cur!.steps.length) finish(); else show("できました。");
}

let shown = "";
function goals(l: Lesson): void {
  msg = h("p", { class: "msg", role: "status", "aria-live": "polite" }); shown = "";
  panel.replaceChildren(top(l), h("div", { class: "task" }, h("h2", {}, "説明なしで、6つの仕事を終わらせよう。"), h("ol", { class: "goals" }), msg, h("p", { class: "how" }, "順番は自由です。電源を切るのは最後にします。忘れたやり方は、一覧から練習に戻って確かめられます。")),
    h("div", { class: "foot" }, h("button", { type: "button", class: "sub", id: "again", onclick: () => { began = Date.now(); goto(0); } }, "はじめからやりなおす")));
  check(l);
}
function check(l: Lesson): boolean {
  const now = l.goals!.map((g) => g.ok(pc)), key = now.join();
  if (key !== shown) { shown = key; panel.querySelector(".goals")!.replaceChildren(...l.goals!.map((g, i) => h("li", { class: now[i] ? "ok" : "" }, h("span", {}, now[i] ? "済" : ""), g.label))); }
  return now.every(Boolean);
}

pc.on = (e: Ev): void => {
  if (mute || !cur) return;
  const l = cur;
  if (l.goals) {
    if (e.t === "signin") pc.root.dataset.signed = "yes";
    if (check(l)) { finish(); return; }
    if (e.t === "off") say("まだ終わっていない仕事があります。もう一度電源を入れて、続きをしましょう。", "miss");
    else if (e.t === "pinwrong") say("PINがちがいます。", "miss");
    else if (e.t === "unsaved") say("保存していない文があります。", "miss");
    else if (e.t === "boot") say("");
    return;
  }
  const s = l.steps[at];
  if (!s) return;
  if (s.ok(e, pc)) { next(); return; }
  const m = s.miss?.(e, pc);
  if (m) { if (e.t !== "tick" && e.t !== "composing") misses++; say(misses >= 3 ? `${m} 「場所を光らせる」も使えます。` : m, e.t === "tick" ? "" : "miss"); }
  else if (["sleep", "shutdown", "restart"].includes(e.t) && l.id !== "power") say("電源のほうへ進んでしまいました。「この手順をやりなおす」で戻れます。", "miss");
};

function finish(): void {
  const l = cur!, sec = Math.round((Date.now() - began) / 1000), old = log.get(l.id), i = LESSONS.indexOf(l), nx = LESSONS[i + 1];
  if (!old || skips <= old.skips) log.set(l.id, { hints, skips, sec });
  save();
  spotting = false; pc.stopQuiet();
  panel.replaceChildren(top(l), h("div", { class: "task end" }, h("h2", {}, skips ? "最後まで進みました。" : "できました！"), h("p", {}, `${time(sec)}${skips ? `、とばした手順 ${skips}` : ""}${l.goals ? "" : `、光らせた回数 ${hints}`}`),
    h("h3", {}, "できるようになったこと"), h("ul", {}, ...l.can.map((c) => h("li", {}, c))), h("h3", {}, "本物のパソコンでは"), h("p", {}, l.real)),
    h("div", { class: "foot" }, nx ? h("button", { type: "button", id: "next", onclick: () => begin(nx) }, `次へ：${nx.name}`) : h("button", { type: "button", id: "record", onclick: record }, "記録を出す"), h("button", { type: "button", class: "sub", id: "again", onclick: () => begin(l) }, "もう一度")));
  panel.scrollTop = 0;
}
const time = (s: number): string => s < 60 ? `${s}秒` : `${Math.floor(s / 60)}分${s % 60}秒`;

function record(): void {
  const parts: Part[] = LESSONS.filter((l) => log.has(l.id)).map((l) => {
    const r = log.get(l.id)!;
    return { title: l.name, score: `最後まで進んだ（${time(r.sec)}${l.goals ? "" : `、光らせた回数 ${r.hints}`}${r.skips ? `、とばした手順 ${r.skips}` : ""}）`, items: [], ask: "", text: "" };
  });
  if (!parts.length) { let p = panel.querySelector(".norec"); if (!p) { p = h("p", { class: "norec", role: "status" }, "まだ記録がありません。練習を1つ終えると出せます。"); panel.querySelector(".foot")!.before(p); } return; }
  parts.push(reflection);
  openRecord(GAME, "", withSheet(parts, { facts: `${LESSONS.length}つの練習のうち、${log.size}つを最後までできた`, memo: sheet, save }), save);
  // 共通の部品はゲーム向けの言葉なので、この教材に合わせる
  for (const b of document.querySelectorAll("#rec .rec-bar button")) if (b.textContent === "ゲームにもどる") b.textContent = "練習にもどる";
}

/** 光る輪を、今の手順で押す場所に合わせつづける */
function spot(): boolean {
  const s = cur?.steps[at], el = spotting && s ? s.spot.map((k) => pc.q(k)).find((x) => !!x) : null;
  ring.hidden = !el;
  if (!el) return false;
  const r = el.getBoundingClientRect(), p = el.dataset.k?.startsWith("grip") ? 16 : 6;
  Object.assign(ring.style, { left: `${r.left - p}px`, top: `${r.top - p}px`, width: `${r.width + p * 2}px`, height: `${r.height + p * 2}px` });
  return true;
}
const loop = (): void => { if (spotting || !ring.hidden) spot(); requestAnimationFrame(loop); };
loop();
home();
const bar = h("div", { class: "sv-bar" });
saves.append(bar);
mount(keyed({ app: KEY, title: GAME, keys: (k) => k === KEY }), bar, (note) => panel.querySelector(".head")!.after(note));
