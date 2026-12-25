/** パチシリーズ共通：会話の読み返し、ふりがな、章の途中からの再開。
 *  再開のしくみ：章の中の区切り（会話、選択、移動、ミニゲーム）を step() で包み、結果を順に記録する。
 *  つづきから始めるときは、記録にある区切りを一瞬で通りすぎ、なくなった所からふつうに遊ぶ。
 *  保存は共通のセーブ（save.ts）にまかせる。ブラウザに残せない環境でも、「つづきを保存」のファイルで続きができる */
import { auto, disk, keyed, mount } from "./save.ts";

declare const BUILD: string;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "", cls = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

// ---- 保存 ----
type Step = [kind: string, value?: unknown];
export interface Save<S> { v: string; ch: number; start: S; steps: Step[]; draft: string }
let key = "think-lab";
export const canSave = auto;

let now: Save<unknown> | null = null, old: Step[] = [], at = 0, depth = 0, skipping = false;
let onWake: () => void = () => {};
/** つづきまで早送りしている間は true。音、待ち時間、動きを省く */
export const asleep = (): boolean => skipping;
export function wake(): void {
  if (!skipping) return;
  skipping = false;
  old = [];
  document.body.classList.remove("replay");
  onWake();
}
export function keep(): void { if (now) disk.put(key, now); }

/** タイトルから開いた記録で直した文章を、保存し直す */
export function store<S>(s: Save<S>): void { disk.put(key, s); }

/** 章を始める。saved があれば、その続きまで早送りする */
export function begin<S>(ch: number, start: S, saved?: Save<S>): void {
  now = { v: BUILD, ch, start, steps: [], draft: saved?.draft ?? "" };
  // ゲームが新しくなっていたら区切りの数が合わないので、章のはじめから
  old = saved && saved.v === BUILD ? saved.steps : [];
  at = 0;
  talk = [];
  skipping = old.length > 0;
  document.body.classList.toggle("replay", skipping);
  if (!skipping) keep();
}
export function lastSave<S>(): Save<S> | null {
  const s = disk.json(key) as Save<S> | null;
  return s && typeof s.ch === "number" && s.start && Array.isArray(s.steps) ? s : null;
}
/** 遊び終えてタイトルに戻るとき。保存したものは残す */
export function rest(): void { now = null; talk = []; }
export const getDraft = (): string => now?.draft ?? "";
export function setDraft(text: string): void { if (now) { now.draft = text; keep(); } }
export function editStart<S>(f: (s: S) => void): void { if (now) { f(now.start as S); keep(); } }

/** 章の区切り1つ。back は、早送りのときに結果だけを舞台へ反映する */
export async function step<T>(kind: string, live: () => Promise<T>, back?: (v: T) => void): Promise<T> {
  if (depth) return live();
  if (skipping) {
    const s = old[at];
    if (s && s[0] === kind) {
      at++;
      now?.steps.push(s);
      back?.(s[1] as T);
      return s[1] as T;
    }
    wake();
  }
  depth++;
  let v: T;
  try { v = await live(); } finally { depth--; }
  now?.steps.push(v === undefined ? [kind] : [kind, v]);
  keep();
  return v;
}

// ---- 会話の読み返し ----
let talk: { who: string; text: string }[] = [];
export function note(who: string, text: string): void { talk.push({ who, text: text.replace(/\*\*|\u2060/g, "") }); }

// ---- ふりがな ----
const KAN = /[\u4e00-\u9fff々]+/g, HAS = /[\u4e00-\u9fff々]/;
const YOMI = new Map<string, string>();
let longest = 1;
export let furiOn = false;
/** 読みの表は「語=読み」。漢字のかたまりが2つ以上ある語は、読みを , で区切る。! で始まる読みは、数字なども含めた全体につける */
function cut(t: string): (string | HTMLElement)[] {
  const out: (string | HTMLElement)[] = [];
  const ruby = (base: string, y: string): void => {
    if (!y) { out.push(base); return; }
    const r = el("ruby", base);
    r.append(el("rt", y));
    out.push(r);
  };
  for (let i = 0; i < t.length;) {
    let n = Math.min(longest, t.length - i);
    while (n && !YOMI.has(t.slice(i, i + n))) n--;
    if (!n) { out.push(t[i]!); i++; continue; }
    const w = t.slice(i, i + n), y = YOMI.get(w)!;
    i += n;
    if (y[0] === "!") { ruby(w, y.slice(1)); continue; }
    const ys = y.split(",");
    let p = 0, k = 0;
    for (const m of w.matchAll(KAN)) { out.push(w.slice(p, m.index)); ruby(m[0], ys[k++] ?? ""); p = m.index + m[0].length; }
    out.push(w.slice(p));
  }
  return out;
}
const SKIP = "svg,textarea,script,style,ruby,fu-ri,#rec,#line i";
/** root の中の漢字に、ふりがなをつける */
export function furi(root: Node): void {
  if (!furiOn) return;
  const texts: Text[] = [], add = (n: Node): void => { if (HAS.test(n.nodeValue ?? "") && !n.parentElement?.closest(SKIP)) texts.push(n as Text); };
  if (root.nodeType === Node.TEXT_NODE) add(root);
  else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) add(w.currentNode); }
  for (const n of texts) {
    const f = document.createElement("fu-ri");
    f.dataset.t = n.data;
    f.append(...cut(n.data));
    n.replaceWith(f);
  }
}
const eye = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.isConnected) furi(n); });
export function setFuri(on: boolean): void {
  furiOn = on;
  document.body.classList.toggle("furi", on);
  disk.write("think-lab:furigana", on ? "1" : "0");
  eye.disconnect();
  if (on) { furi(document.body); eye.observe(document.body, { childList: true, subtree: true }); }
  else document.querySelectorAll<HTMLElement>("fu-ri").forEach((f) => { const p = f.parentNode; f.replaceWith(f.dataset.t ?? ""); p?.normalize(); });
}

// ---- メニュー ----
/** セーブのボタンとお知らせ。タイトルに置き、「メニュー」を開いている間はその中に移す */
const saves = el("div"), $title = (): HTMLElement => document.querySelector<HTMLElement>("#title")!;
/** タイトルの用意が終わったら、1回だけ呼ぶ */
export function save(): void {
  const bar = el("div", "", "sv-bar");
  saves.id = "saves";
  saves.append(bar);
  $title().append(saves);
  mount(keyed({ app: key, title: document.title, keys: (k) => k === key }), bar, (n) => saves.prepend(n));
}

const CSS = `#more{position:fixed;right:16px;top:14px;z-index:40;background:var(--paper);border:4px solid var(--ink);border-radius:14px;padding:4px 14px;min-height:44px}
#talk{margin:auto;width:min(640px,calc(100% - 24px));height:min(760px,calc(100% - 24px));color:var(--ink);background:var(--paper);border:6px solid var(--ink);border-radius:26px;padding:16px 18px;overflow:hidden}
#talk[open]{display:flex;flex-direction:column;gap:12px}
#talk::backdrop{background:#142834aa}
#talk .sw2{display:flex;flex-wrap:wrap;gap:10px}
#talk .sw2 button{flex:1 1 130px;background:#fff;border:4px solid var(--ink);border-radius:14px;padding:4px 10px;min-height:48px}
#talk .sw2 button[aria-pressed=true]{background:var(--sun)}
#talk #saves{border:4px solid #c9bfae;border-radius:14px;padding:4px 8px}
#saves .sv-bar{justify-content:center;font-size:16px}#saves .sv-bar button{background:#fff;color:var(--ink);border-width:3px}
#title #saves{order:2;width:min(620px,100%);margin-top:14px;background:#fffaf0dd;border-radius:14px;padding:4px 10px}#saves .sv-note{margin:4px 0}
#title:has(#resume:not([hidden])) #titleArt svg{height:min(24vh,220px,22vw)}
#talk h2{font-size:20px;line-height:1.4}
#talk .log{flex:1;min-height:0;overflow:auto;border:4px solid #c9bfae;border-radius:14px;background:#fff;padding:8px 14px;user-select:text;-webkit-user-select:text}
#talk .log p{padding:6px 0;border-bottom:2px dashed #e2d9c8}#talk .log p:last-child{border:0}
#talk .log b{display:block;font-size:15px;color:#23713f}
fu-ri{display:inline}rt{font-size:.5em;line-height:1.1;user-select:none;-webkit-user-select:none}
body.replay::after{content:"";position:fixed;inset:0;z-index:50;background:#1a1420}`;

/** 右上の「メニュー」ボタンと、その中身を用意する */
export function setup(opts: { game: string; yomi: string; onWake: () => void; sound: () => boolean }): void {
  key = `think-lab:${opts.game}`;
  onWake = opts.onWake;
  for (const line of opts.yomi.split("|")) {
    const i = line.indexOf("=");
    if (i > 0) { YOMI.set(line.slice(0, i), line.slice(i + 1)); longest = Math.max(longest, i); }
  }
  document.head.append(el("style", CSS));
  const more = el("button", "メニュー"), box = el("dialog"), sw = el("div", "", "sw2"), snd = el("button", "音 オフ"), fu = el("button", "ふりがな オフ"), log = el("div", "", "log"), shut = el("button", "ゲームにもどる", "big");
  more.id = "more"; box.id = "talk"; snd.id = "sound"; fu.id = "furi";
  box.setAttribute("aria-label", "メニュー");
  log.tabIndex = 0;
  const label = (b: HTMLButtonElement, name: string, on: boolean): void => { b.textContent = `${name} ${on ? "オン" : "オフ"}`; b.setAttribute("aria-pressed", String(on)); };
  snd.onclick = () => label(snd, "音", opts.sound());
  fu.onclick = () => { setFuri(!furiOn); label(fu, "ふりがな", furiOn); };
  more.onclick = () => {
    sw.after(saves);
    log.replaceChildren(...talk.map((t) => { const p = el("p"); if (t.who) p.append(el("b", t.who)); p.append(t.text); return p; }));
    if (!talk.length) log.append(el("p", "冒険を始めると、ここで会話を読み返せます。"));
    box.showModal();
    log.scrollTop = log.scrollHeight;
  };
  shut.onclick = () => box.close();
  box.onclick = (e) => { if (e.target === box) box.close(); };
  box.onclose = () => $title().append(saves);
  // この画面でのキー操作を、ゲームに伝えない
  for (const k of ["keydown", "keyup"]) box.addEventListener(k, (e) => e.stopPropagation());
  sw.append(snd, fu);
  box.append(sw, el("h2", "この章の会話"), log, shut);
  document.body.append(more, box);
  label(snd, "音", false);
  setFuri(disk.read("think-lab:furigana") === "1");
  label(fu, "ふりがな", furiOn);
}
