import { oriyo } from "../../digital-adventure/src/chars.ts";
import { art, h } from "../../shared/lab/lab.ts";
import { guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";

const LAMP = `<svg viewBox="0 0 80 92"><g class="ray" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"><path d="M40 3 V9 M10 14 L15 19 M70 14 L65 19 M2 42 H8 M78 42 H72"/></g><path class="glass" d="M40 15 A26 26 0 0 1 55 62 V70 H25 V62 A26 26 0 0 1 40 15Z" stroke="#0c1f29" stroke-width="4"/><path d="M27 70 H53 V80 Q53 87 40 87 Q27 87 27 80Z" fill="#c3ced9" stroke="#0c1f29" stroke-width="4"/><path d="M32 44 L40 50 L48 44 M40 50 V68" fill="none" stroke="#0c1f29" stroke-width="3" stroke-linecap="round"/></svg>`;
const lamp = (): HTMLElement => { const e = art(LAMP); e.className = "lamp"; return e; };

const hex = (n: number): string => n.toString(16).toUpperCase().padStart(2, "0");
const bin = (n: number): string => n.toString(2).padStart(8, "0");

export function numberLab(): HTMLElement {
  let n = 77;
  const bulbs = Array.from({ length: 8 }, (_, i) => {
    const w = 2 ** (7 - i);
    return h("button", { class: "bulb", onclick: () => { n ^= w; draw(); } }, h("small", {}, String(w)), lamp(), h("b", {}));
  });
  const sum = h("p", { class: "calc", "aria-live": "polite" }), table = h("table"), flip = h("div");
  const draw = (): void => {
    bulbs.forEach((b, i) => { const on = Boolean(n & 2 ** (7 - i)); b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", `${2 ** (7 - i)}の位 ${on ? "1" : "0"}`); b.lastElementChild!.textContent = on ? "1" : "0"; });
    const terms = bulbs.map((_, i) => 2 ** (7 - i)).filter((w) => n & w);
    sum.textContent = `${terms.length ? terms.join(" ＋ ") : "0"} ＝ ${n}`;
    table.replaceChildren(h("tbody", {}, ...([["2進数", bin(n)], ["10進数", String(n)], ["16進数", `${hex(n)}（${bin(n).slice(0, 4)} が ${hex(n)[0]}、${bin(n).slice(4)} が ${hex(n)[1]}）`]]).map(([a, b]) => h("tr", {}, h("th", {}, a), h("td", { class: "mono" }, b)))));
    const inv = 255 - n, two = (inv + 1) & 255;
    flip.replaceChildren(h("ol", { class: "flip" }, h("li", {}, "元の数 ", h("code", {}, bin(n))), h("li", {}, "0と1を全部入れかえる ", h("code", {}, bin(inv))), h("li", {}, "1を足す ", h("code", {}, bin(two)), "　これが補数")),
      h("p", {}, `元の数と補数を足すと 1${"0".repeat(8)}。8ビットからあふれた1を捨てると0なので、補数は「−${n}」の代わりに使えます。引き算を足し算だけでできるのは、このためです。`));
  };
  const step = (d: number): void => { n = (n + d + 256) & 255; draw(); };
  const rgb = [255, 154, 60], chip = h("div", { class: "chip" }), code = h("b", { class: "mono" });
  const drawColor = (): void => { const c = `#${rgb.map(hex).join("")}`; chip.style.background = c; code.textContent = c; vals.forEach((v, i) => { v.textContent = `${rgb[i]}（${hex(rgb[i])}）`; }); };
  const vals = rgb.map(() => h("b"));
  const sliders = ["赤 R", "緑 G", "青 B"].map((t, i) => { const r = h("input", { type: "range", id: `rgb${i}`, min: 0, max: 255, value: rgb[i], oninput: () => { rgb[i] = Number(r.value); drawColor(); } }); return h("div", {}, h("label", { class: "slide", for: `rgb${i}` }, t, vals[i]), r); });
  draw(); drawColor();
  return h("div", {}, guide(SCENE, oriyo, "オリヨさん", "電球で数を表す（2進数・16進数）", "電球を押すと、ついたり消えたりしますの。1つの電球が1ビット、8つで1バイトです。", "happy").el,
    h("div", { class: "bulbs" }, ...bulbs),
    h("div", { class: "panel" }, sum,
      h("div", { class: "row" }, h("button", { class: "btn", onclick: () => step(-1) }, "1へらす"), h("button", { class: "btn", onclick: () => step(1) }, "1ふやす"), h("button", { class: "btn", onclick: () => { n = 0; draw(); } }, "全部消す")), table),
    h("div", { class: "cols" },
      h("div", { class: "panel" }, h("h2", {}, "マイナスの数をつくる（補数）"), flip),
      h("div", { class: "panel" }, h("h2", {}, "色を数で表す（カラーコード）"), chip, h("p", {}, "カラーコード ", code, "　2けたずつ、赤・緑・青の16進数です。"), ...sliders)));
}
