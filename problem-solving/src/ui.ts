import { h } from "../../shared/lab/lab.ts";
import { figure, guide, icon, type Chara, type Mood } from "../../shared/lab/stage.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { peta, SCENE, tamura, teacher } from "./art.ts";
import { NAME, type Who } from "./data.ts";

export const CAST: Record<Who, Chara> = { girl, sora, tamura, teacher, peta };
export const headshot = (who: Who, mood: Mood = "normal"): HTMLElement => { const e = figure(CAST[who](mood), "head"); return e; };
export const speech = (who: Who, text: string, ...more: (Node | string | false | undefined)[]): HTMLElement => h("div", { class: "speech" }, headshot(who, "happy"), h("div", { class: "words" }, h("b", {}, NAME[who]), h("p", {}, text), ...more));

export interface Page { box: HTMLElement; say: (t: string, m?: Mood) => void; put: (...kids: (Node | false | undefined)[]) => void }
/** 1つの手順の画面。案内役の帯は残し、下だけを描き直す。押したボタンには焦点を戻す */
export function page(title: string, text: string): Page {
  const g = guide(SCENE, peta, "ペタリ", title, text, "happy"), body = h("div");
  let last = text;
  return {
    box: h("div", {}, g.el, body),
    say: (t, m = "happy") => { if (t !== last) { last = t; g.say(t, m); } },
    put: (...kids) => {
      const id = body.contains(document.activeElement) ? document.activeElement?.id : "";
      body.replaceChildren(...kids.filter((k): k is Node => !!k));
      if (id) document.getElementById(id)?.focus({ preventScroll: true });
    },
  };
}
export const panel = (title: string, ...kids: (Node | string | false | undefined)[]): HTMLElement => h("section", { class: "panel" }, h("h2", {}, title), ...kids);
export const say = (good: boolean, head: string, text: string): HTMLElement => h("div", { class: `say ${good ? "good" : "bad"}`, role: "status" }, h("p", {}, h("strong", {}, head)), text && h("p", {}, text));
export const term = (name: string, text: string): HTMLElement => h("p", { class: "term" }, h("b", {}, name), h("span", {}, text));
export const label = (pic: string, text: string): (Node | string)[] => [icon(pic), text];

/** カードを箱へ入れる。引っぱって放すか、カードを押してから箱を押す */
export interface Bin { key: string; el: HTMLElement }
let held = "";
export const holding = (): string => held;
export function card(id: string, text: string, own: boolean, drop: (id: string, bin: string) => void, redraw: () => void): HTMLElement {
  const b = h("button", { class: `note${own ? " own" : ""}`, id: `card-${id}`, "aria-pressed": String(held === id) }, text);
  let from: [number, number] | null = null, ghost: HTMLElement | null = null, moved = false;
  const over = (e: PointerEvent): HTMLElement | null => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-bin]") ?? null;
  const light = (z: HTMLElement | null): void => document.querySelectorAll("[data-bin]").forEach((x) => x.classList.toggle("over", x === z));
  const end = (): void => { ghost?.remove(); ghost = null; from = null; b.classList.remove("away"); light(null); };
  b.addEventListener("pointerdown", (e) => { if (e.button) return; moved = false; from = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); });
  b.addEventListener("pointermove", (e) => {
    if (!from) return;
    if (!ghost && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) {
      moved = true;
      ghost = b.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("id"); ghost.classList.add("ghost"); ghost.style.width = `${b.offsetWidth}px`;
      document.body.append(ghost); b.classList.add("away");
    }
    if (ghost) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; light(over(e)); }
  });
  b.addEventListener("pointerup", (e) => { const z = ghost && over(e); end(); if (z) { held = ""; drop(id, z.dataset.bin!); } });
  b.addEventListener("pointercancel", end);
  b.addEventListener("click", () => { if (moved) { moved = false; return; } held = held === id ? "" : id; redraw(); });
  return b;
}
/** 選んだカードをここへ入れるボタン */
export const putHere = (bin: string, name: string, drop: (id: string, bin: string) => void): HTMLElement | false => !!held && h("button", { class: "put", "aria-label": `${name}に入れる`, onclick: () => { const id = held; held = ""; drop(id, bin); } }, "ここに入れる");
