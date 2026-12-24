/** 作品を、画面用のSVGと、保存用の画像にする。どちらも同じデータから描く */
import { art } from "../../shared/lab/lab.ts";
import { PIC } from "./art.ts";
import { fontOf, LINE, pad, picSize, sizeOf } from "./check.ts";
import type { Item, Task } from "./data.ts";

const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const n = (v: number): string => String(Math.round(v * 10) / 10);
/** 文字を書き始める所 */
function origin(it: Item): { x: number; y: number } {
  const b = sizeOf(it), [px, py] = pad(it), rows = it.t.split("\n").length, inner = b.h - py * 2;
  return { x: it.button ? it.x + b.w / 2 : it.x + px + (it.icon ? picSize(it) + it.s * .3 : 0), y: it.y + py + (inner - rows * it.s * LINE) / 2 + it.s * 1.04 };
}
export function itemSvg(it: Item, extra = ""): string {
  const b = sizeOf(it), [, py] = pad(it), o = origin(it);
  const pic = (key: string, x: number, y: number, s: number): string => `<g transform="translate(${n(x)} ${n(y)}) scale(${s / 100})">${PIC[key]}</g>`;
  const body = it.deco ? pic(it.deco, it.x, it.y, it.s) : `${it.f ? `<rect x="${n(b.x)}" y="${n(b.y)}" width="${n(b.w)}" height="${n(b.h)}" rx="${n(it.s * .35)}" fill="${it.f}"/>` : ""}${it.icon ? pic(it.icon, it.x, it.y + py, picSize(it)) : ""}
    <text font-size="${it.s}" font-weight="${it.b ? 800 : 400}" fill="${it.c}"${it.button ? ' text-anchor="middle"' : ""}>${it.t.split("\n").map((r, i) => `<tspan x="${n(o.x)}" y="${n(o.y + i * it.s * LINE)}">${esc(r)}</tspan>`).join("")}</text>`;
  return `<g data-id="${it.id}"${extra}><rect x="${n(b.x)}" y="${n(b.y)}" width="${n(b.w)}" height="${n(b.h)}" fill="transparent"/>${body}</g>`;
}
export const boardSvg = (t: Task, items: Item[], bg: string, over = "", extra: (i: Item) => string = () => ""): string =>
  `<svg viewBox="0 0 ${t.w} ${t.h}" class="sheet"><rect width="${t.w}" height="${t.h}" fill="${bg}"/>${items.filter((i) => !i.hide).map((i) => itemSvg(i, extra(i))).join("")}${over}</svg>`;
/** 動かせない作品 */
export const still = (t: Task, items: Item[], bg: string, label: string): HTMLElement => { const e = art(boardSvg(t, items, bg), label); e.classList.add("paper"); return e; };

const load = (key: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(200, 200); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">${PIC[key]}</svg>`)}`; });
/** 直す前と直した後を、1枚の画像に並べる */
export async function picture(t: Task, before: { items: Item[]; bg: string }, after: { items: Item[]; bg: string }): Promise<Blob> {
  const M = 40, top = 70, c = document.createElement("canvas"), g = c.getContext("2d")!, family = getComputedStyle(document.body).fontFamily;
  c.width = (t.w * 2 + M * 3) * 1.5; c.height = (t.h + top + M) * 1.5;
  g.scale(1.5, 1.5);
  g.fillStyle = "#e9edf1"; g.fillRect(0, 0, c.width, c.height);
  for (const [k, side] of [before, after].entries()) {
    const dx = M + k * (t.w + M);
    g.save();
    g.fillStyle = "#222"; g.font = `800 28px ${family}`; g.textAlign = "left"; g.fillText(k ? "直した後" : "直す前", dx, 46);
    g.translate(dx, top); g.beginPath(); g.rect(0, 0, t.w, t.h); g.clip();
    g.fillStyle = side.bg; g.fillRect(0, 0, t.w, t.h);
    for (const it of side.items) {
      if (it.hide) continue;
      if (it.deco) { g.drawImage(await load(it.deco), it.x, it.y, it.s, it.s); continue; }
      const b = sizeOf(it), o = origin(it);
      if (it.f) { g.fillStyle = it.f; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, it.s * .35); g.fill(); }
      if (it.icon) g.drawImage(await load(it.icon), it.x, it.y + pad(it)[1], picSize(it), picSize(it));
      g.font = fontOf(it); g.fillStyle = it.c; g.textAlign = it.button ? "center" : "left";
      it.t.split("\n").forEach((r, i) => g.fillText(r, o.x, o.y + i * it.s * LINE));
    }
    g.restore();
  }
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("画像にできませんでした"))), "image/png"));
}
