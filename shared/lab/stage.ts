/** 教材の「舞台」。はじめの画面、案内役のふきだし、はんこ、紙ふぶき */
import type { Mood } from "../../pc-adventure/src/chars.ts";
import { arrived } from "../save.ts";
import { art, h } from "./lab.ts";

export type { Mood };
export type Chara = (mood?: Mood) => string;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** キャラ1人の絵 */
export const figure = (svg: string, cls = ""): HTMLElement => { const e = art(`<svg viewBox="-24 -24 348 356">${svg}</svg>`); e.classList.add("chara", ...cls.split(" ").filter(Boolean)); return e; };
/** 横長の背景。はみ出す所は切れるので、大事なものは真ん中に描く */
const backdrop = (scene: string): HTMLElement => { const e = art(`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${scene}</svg>`); e.classList.add("backdrop"); return e; };

/** はじめの画面。題の | は、折り返してよい所。タブを #名前 で直接開いたときと、セーブファイルを読みこんだあとは出さない */
export function opening(w: { title: string; copy: string; scene: string; cast: string[]; button?: string; /** ボタンの下に足すもの */ extra?: Node }): void {
  if (location.hash || arrived) return;
  const go = h("button", { class: "btn main go" }, w.button ?? "はじめる");
  const page = h("div", { class: "opening", role: "dialog", "aria-modal": "true", "aria-label": w.title.replaceAll("|", "") }, backdrop(w.scene),
    h("div", { class: "title" }, h("p", { class: "logo" }, ...w.title.split("|").flatMap((t, i) => (i ? [h("wbr"), t] : [t]))), h("p", { class: "copy" }, w.copy), go, w.extra ?? ""),
    h("div", { class: "cast" }, ...w.cast.map((c) => figure(c))));
  const rest = [...document.body.children].filter((e) => e.tagName !== "SCRIPT") as HTMLElement[];
  rest.forEach((e) => { e.inert = true; });
  document.body.append(page);
  document.documentElement.classList.add("closed");
  go.onclick = () => {
    rest.forEach((e) => { e.inert = false; });
    document.documentElement.classList.remove("closed");
    page.classList.add("gone");
    setTimeout(() => page.remove(), still ? 0 : 450);
    document.querySelector<HTMLElement>("[role=tab][aria-selected=true]")?.focus({ preventScroll: true });
  };
  go.focus();
}

export interface Guide { el: HTMLElement; say: (text: string, mood?: Mood) => void }
/** 画面の上の帯。背景の中で、案内役が題と説明を話す */
export function guide(scene: string, chara: Chara, name: string, title: string, text: string, mood: Mood = "normal"): Guide {
  const who = h("div", { class: "who" }, figure(chara(mood))), words = h("p", { "aria-live": "polite" }, text);
  const el = h("div", { class: "band" }, backdrop(scene), h("h2", {}, title), who, h("div", { class: "bubble" }, h("b", {}, name), words));
  return { el, say: (t, m = "normal") => { words.textContent = t; const f = figure(chara(m)); f.classList.add("hop"); who.replaceChildren(f); } };
}

/** 紙ふぶき。うまくいったときだけ使う */
export function confetti(): void {
  if (still) return;
  const box = h("div", { class: "confetti", "aria-hidden": "true" }, ...Array.from({ length: 42 }, (_, i) => h("i", { style: `left:${Math.random() * 100}%;background:${["#ffd23f", "#ef6a5b", "#59b67f", "#62a8ff", "#b98ae0"][i % 5]};animation-delay:${Math.random() * .5}s;--r:${Math.round(Math.random() * 900 - 450)}deg` })));
  document.body.append(box);
  setTimeout(() => box.remove(), 3200);
}
/** 小さな絵（48×48）。線の太さと色をそろえる */
export const icon = (body: string, cls = "icon"): HTMLElement => { const e = art(`<svg viewBox="0 0 48 48" fill="none" stroke="#3a2b3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`); e.className = cls; return e; };
