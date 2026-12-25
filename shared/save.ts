/** 全教材で共通のセーブ。自動セーブ、「つづきを保存」（1つのファイルに書き出す）、「読みこむ」、「記録を消す」。
 *  置き場所はこの端末のブラウザ（localStorage）と、使う人が保存したファイルだけ。外へは何も送らない。
 *
 *  使い方
 *  1. 教材の答えは disk.read と disk.write で出し入れする。答えが変わるたびに書く
 *  2. 画面の用意が全部終わったあとに、mount(keyed({ ... })) を1回だけ呼ぶ
 *  ファイルを読みこむと、中身を端末に書いてからページを開き直す。だから、教材の側は「開いたときに続きから始まる」だけでよい */

import type { Item } from "./record.ts";

type Data = Record<string, string>;
/** 開き直すあいだ、次の画面へ渡すもの。保存できない端末でも動くように、window.name で渡す */
interface Carry { app: string; when: string; data: Data; before: Data; kind: "loaded" | "back" | "broken" }
const MARK = "think-lab-carry:";

const local = <T>(run: (s: Storage) => T, other: T): T => { try { return run(localStorage); } catch { return other; } };
/** 自動で残せる端末か */
export const auto = local((s) => { s.setItem("think-lab-test", "1"); s.removeItem("think-lab-test"); return true; }, false);
/** 端末に残せなかった分。このページを開いている間だけ覚える */
const memory = new Map<string, string>();
/** 開いたときに、端末にあった記録の名前 */
const first = local((s) => Object.keys(s), [] as string[]);

let carry: Carry | null = null;
if (window.name.startsWith(MARK)) {
  try { carry = JSON.parse(window.name.slice(MARK.length)) as Carry; } catch { /* こわれていたら使わない */ }
  window.name = "";
  for (const [k, v] of Object.entries(carry?.data ?? {})) if (local((s) => s.getItem(k), null) !== v) memory.set(k, v);
}
/** ファイルを読みこんで開き直したところか。はじめの画面をとばすのに使う */
export const arrived = carry !== null;

/** 消したあとや、開き直す直前に、古い答えをもう一度書かないための印 */
let closed = false;
export const disk = {
  read: (key: string): string | null => memory.get(key) ?? local((s) => s.getItem(key), null),
  write(key: string, value: string): void {
    if (closed) return;
    if (local((s) => { s.setItem(key, value); return true; }, false)) memory.delete(key); else memory.set(key, value);
  },
  drop(key: string): void { if (closed) return; memory.delete(key); local((s) => s.removeItem(key), undefined); },
  /** 読めないとき、こわれているときは null */
  json(key: string): unknown { try { return JSON.parse(disk.read(key) ?? "null"); } catch { return null; } },
  put(key: string, value: unknown): void { disk.write(key, JSON.stringify(value)); },
  names: (mine: (key: string) => boolean): string[] => [...new Set([...memory.keys(), ...local((s) => Object.keys(s), [] as string[])])].filter(mine),
};

/** 提出用の評価欄（grade.ts の Memo）を、1つの名前で残す。key は keyed の keys に入るものにする */
export function memoAt(key: string): { memo: { pick: string; reflect: string }; save: () => void } {
  const memo = fit({ pick: "", reflect: "" }, disk.json(key));
  return { memo, save: () => disk.put(key, memo) };
}

/** 読みこんだ値のうち、はじめの値と同じ種類のものだけを使う。こわれた記録で画面が止まらないようにする */
export function fit<T extends object>(blank: T, from: unknown): T {
  const got = (from && typeof from === "object" ? from : {}) as Record<string, unknown>, out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(blank)) {
    const x = got[k];
    out[k] = structuredClone(typeof x === typeof v && x !== null && Array.isArray(x) === Array.isArray(v) ? x : v);
  }
  return out as T;
}
/** まちがえた問題の記録。形がちがうものは捨てる */
export const answers = (v: unknown): Item[] => (Array.isArray(v) ? v : []).flatMap((x): Item[] => {
  const { q, mine, right, again } = (x ?? {}) as Record<string, unknown>;
  return typeof q === "string" && typeof mine === "string" ? [{ q, mine, ...(typeof right === "string" ? { right } : {}), ...(again === true || typeof again === "string" ? { again } : {}) }] : [];
});
export const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export interface Source {
  /** ファイルに書く教材の名前。ほかの教材のファイルを開かないために使う */
  app: string;
  title: string;
  /** 開いたとき、前の続きがあったか */
  restored: boolean;
  pack(): unknown;
  /** 中身を入れる。この教材のものでなければ false */
  unpack(data: unknown): boolean;
  wipe(): void;
  /** 読みこんだあとに画面を描き直す。なければページを開き直す */
  redraw?: () => void;
}
/** disk に置いた記録を、そのままファイルにする。keys は、この教材の記録の名前か */
export function keyed(o: { app: string; title: string; keys: (key: string) => boolean; /** 書きかけを disk に書く */ flush?: () => void }): Source {
  return {
    app: o.app, title: o.title, restored: first.some(o.keys),
    pack: () => { o.flush?.(); return Object.fromEntries(disk.names(o.keys).map((k) => [k, disk.read(k) ?? ""])); },
    unpack(data) {
      if (!data || typeof data !== "object" || Array.isArray(data)) return false;
      const list = Object.entries(data as object);
      if (!list.every(([k, v]) => o.keys(k) && typeof v === "string")) return false;
      disk.names(o.keys).forEach(disk.drop);
      list.forEach(([k, v]) => disk.write(k, v as string));
      return true;
    },
    wipe: () => disk.names(o.keys).forEach(disk.drop),
  };
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "", cls = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const button = (text: string, go: () => void, id = ""): HTMLButtonElement => { const b = el("button", text); b.type = "button"; b.onclick = go; if (id) b.id = id; return b; };
const two = (n: number): string => String(n).padStart(2, "0");

// どの教材でも同じ見た目にする。ボタンの形は、置いた場所のものを使う
const CSS = `.sv-note{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;background:#fff3c4;color:#2b2430;border-radius:12px;padding:8px 16px;margin:0 0 14px;font-size:16px;line-height:1.6;text-align:left}.sv-note[hidden]{display:none}
.sv-note span{flex:1 1 300px}.sv-note button{border:2px solid #2b2430;background:#fff;color:#2b2430;border-radius:16px;padding:2px 14px;min-height:36px;font:inherit;cursor:pointer}
.sv-auto{align-self:center;font-size:14px;white-space:nowrap}
.sv-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;padding:6px 14px;font-size:15px}
.sv-bar button{border:2px solid currentColor;background:none;color:inherit;border-radius:18px;padding:2px 14px;min-height:36px;font:inherit;cursor:pointer}.sv-bar button:hover{background:#0000000f}`;

/** 保存できないブラウザや、こわれたファイルで始められなかったときに、読みこむ前へもどす */
let ready = false;
const rescue = (): void => { if (!ready && !closed && carry?.kind === "loaded") reopen({ ...carry, data: carry.before, before: {}, kind: "broken" }); };
addEventListener("error", rescue);
addEventListener("unhandledrejection", rescue);
function reopen(c: Carry): void {
  for (const k of new Set([...Object.keys(c.before), ...Object.keys(carry?.data ?? {})])) if (!(k in c.data)) { closed = false; disk.drop(k); }
  for (const [k, v] of Object.entries(c.data)) disk.write(k, v);
  closed = true;
  window.name = MARK + JSON.stringify(c);
  location.reload();
}

/** 部品を置く。host はボタンを置く所、note はお知らせを置く処理。返り値は「セーブファイルから再開」を開く処理 */
export function mount(src: Source, host: HTMLElement, place: (note: HTMLElement) => void): () => void {
  document.head.append(el("style", CSS));
  const note = el("div", "", "sv-note"), file = el("input");
  note.setAttribute("role", "status"); note.hidden = true;
  file.type = "file"; file.accept = ".json,application/json"; file.hidden = true; file.id = "savefile";
  const tell = (text: string, ...more: Node[]): void => { note.replaceChildren(el("span", text), ...more, button("閉じる", () => { note.hidden = true; })); note.hidden = false; };
  const show = (): void => { window.scrollTo(0, 0); note.scrollIntoView({ block: "nearest" }); };
  const open = (): void => { file.value = ""; file.click(); };
  const undo = (go: () => void): HTMLButtonElement => button("読みこむ前にもどす", go, "sv-undo");
  const opened = (when: string): string => { const d = new Date(when); return `${isNaN(d.getTime()) ? "" : `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}時${two(d.getMinutes())}分に保存した、`}つづきを開きました。`; };

  file.onchange = async () => {
    const f = file.files?.[0];
    if (!f) return;
    const before = src.pack();
    let good = false, when = "", data: Data = {};
    try {
      const got = JSON.parse(f.size < 3e7 ? await f.text() : "") as { app?: unknown; data?: unknown; savedAt?: unknown };
      when = String(got.savedAt);
      good = got.app === src.app && src.unpack(got.data);
      data = got.data as Data;
    } catch { /* 開けないファイル */ }
    if (good && !src.redraw) { reopen({ app: src.app, when, data, before: before as Data, kind: "loaded" }); return; }
    document.querySelector<HTMLElement>(".opening .go")?.click();
    if (good) { src.redraw!(); tell(opened(when), undo(() => { src.unpack(before); src.redraw!(); tell("読みこむ前にもどしました。"); })); }
    else tell(`このファイルは開けませんでした。「${src.title}」の「つづきを保存」で作ったファイルを選んでください。今の記録は、そのままです。`);
    show();
  };
  const put = (): void => {
    const d = new Date(), name = `${src.title.replace(/[！？]/g, "")}_つづき_${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.json`;
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: src.app, version: 1, savedAt: d.toISOString(), data: src.pack() })], { type: "application/json" }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    tell(`「${name}」を、ダウンロードのフォルダに保存しました。OneDriveなどに入れておくと、別の端末でも「読みこむ」で続きができます。`);
    show();
  };
  let sure = 0;
  const wipe = button("記録を消す", () => {
    if (sure) { src.wipe(); closed = true; location.replace(location.pathname + location.search); return; }
    wipe.textContent = "本当に消す";
    tell("この端末に残っている答えを、全部消します。消してよければ、もう一度「本当に消す」を押してください。");
    sure = window.setTimeout(() => { sure = 0; wipe.textContent = "記録を消す"; }, 6000);
  }, "wipe");
  const label = el("span", auto ? "自動セーブ中" : "自動セーブできません", "sv-auto");
  host.append(label, button("つづきを保存", put, "keepfile"), button("読みこむ", open, "load"), wipe, file);
  place(note);

  if (carry && carry.app === src.app) {
    const { before, when, data } = carry;
    if (carry.kind === "loaded") tell(opened(when), undo(() => reopen({ app: src.app, when, data: before, before: data, kind: "back" })));
    else tell(carry.kind === "back" ? "読みこむ前にもどしました。" : "このファイルの中身がこわれていて、開けませんでした。読みこむ前にもどしました。");
  } else if (!auto) tell("この端末では、閉じると答えが消えます。終わる前に「つづきを保存」を押してください。");
  else if (src.restored) tell("前の続きを開きました。ほかの人の続きなら、「記録を消す」を押してください。");
  setTimeout(() => { ready = true; });
  return open;
}
/** はじめの画面に置くボタン */
export const fromFile = (open: () => void): HTMLButtonElement => { const b = button("セーブファイルから再開", open); b.className = "fromfile"; return b; };
