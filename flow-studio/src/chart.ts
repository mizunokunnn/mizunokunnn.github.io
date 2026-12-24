/** フローチャートを描く。形はJIS X 0121の記号に合わせる（端子・処理・データ・判断・ループ端） */
import { flat, KIND, type Node, type Resolve } from "./engine.ts";

const INK = "#3a2b3c", LINE = 3, FONT = "MPR,MPR2,'Hiragino Maru Gothic ProN','BIZ UDPGothic',Meiryo,'Noto Sans JP',sans-serif";
export const FILL = { act: "#bfe0ff", io: "#c4efcf", if: "#ffe58a", loop: "#ffd0d8", end: "#fff" };
type Attrs = Record<string, string | number | undefined>;
function el(tag: string, attrs: Attrs = {}, ...children: (Element | string)[]): SVGElement {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, String(v));
  e.append(...children);
  return e;
}
const pen = document.createElement("canvas").getContext("2d")!;
const SIZE = 16, ROW = 21;
const width = (t: string): number => { pen.font = `800 ${SIZE}px ${FONT}`; return Math.max(...t.split("|").map((l) => pen.measureText(l.trim()).width)); };
const words = (t: string, x: number, y: number): SVGElement => {
  const ls = t.split("|");
  return el("text", { "text-anchor": "middle", "font-size": SIZE, "font-weight": 800, "font-family": FONT, fill: INK }, ...ls.map((l, i) => el("tspan", { x, y: y + 6 + (i - (ls.length - 1) / 2) * ROW }, l.trim())));
};
const path = (d: string): SVGElement => el("path", { d, fill: "none", stroke: INK, "stroke-width": LINE, "stroke-linejoin": "round" });
const tip = (x: number, y: number, r = 0): SVGElement => el("path", { d: "M0 0L-6 -10H6Z", fill: INK, transform: `translate(${x} ${y}) rotate(${r})` });
const small = (t: string, x: number, y: number, anchor = "start"): SVGElement => el("text", { x, y, "font-size": 14, "font-weight": 800, "font-family": FONT, fill: "#1f5fa8", "text-anchor": anchor }, t);
const shape = (points: number[][], fill: string): SVGElement => el("path", { class: "shape", d: `M${points.map((p) => p.join(" ")).join("L")}Z`, fill, stroke: INK, "stroke-width": LINE, "stroke-linejoin": "round" });

export interface Look {
  find: Resolve;
  /** 反復をひし形（判断）で書く */
  diamond?: boolean;
  active?: Node | null; answer?: boolean; wrong?: Node | null; selected?: Node | null;
  /** ＋を出すかどうか。live は、押すと部品が入る状態 */
  points?: boolean; live?: (list: Node[], at: number) => boolean; cursor?: { list: Node[]; at: number } | null;
  onPoint?: (list: Node[], at: number) => void; onNode?: (n: Node) => void;
}
/** 中心の線から左右への広がりと高さ。draw は、中心の線の上端の場所を受け取る */
interface Box { l: number; r: number; h: number; draw: (x: number, y: number) => SVGElement[] }

const press = (e: SVGElement, name: string, key: string, f: () => void): SVGElement => {
  for (const [k, v] of Object.entries({ role: "button", tabindex: "0", "aria-label": name, "data-key": key })) e.setAttribute(k, v);
  e.addEventListener("click", (ev) => { ev.stopPropagation(); f(); });
  e.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); f(); } });
  return e;
};

/** ドラッグで落とす場所をさがすために、＋の場所を覚えておく */
export interface Point { list: Node[]; at: number; el: SVGElement }
export function drawChart(program: Node[], look: Look): { svg: SVGElement; points: Point[]; nodes: Map<Element, Node> } {
  const GAP = look.points ? 46 : 32, points: Point[] = [], nodes = new Map<Element, Node>();
  let loops = 0;

  const block = (n: Node, kids: (SVGElement | string)[], more = ""): SVGElement => {
    const p = look.find(n), on = look.active === n;
    const g = el("g", { class: `node${on ? " on" : ""}${look.wrong === n ? " wrong" : ""}${look.selected === n ? " picked" : ""}` }, ...kids);
    nodes.set(g, n);
    if (look.onNode) press(g, `${KIND[p.kind]}：${flat(p.label)}${more}`, `n${nodes.size}${more}`, () => look.onNode!(n));
    return g;
  };
  const plus = (list: Node[], at: number, x: number, y: number): SVGElement[] => {
    if (!look.points) return [];
    const live = look.live?.(list, at) ?? true, here = look.cursor?.list === list && look.cursor.at === at;
    if (!live) return [];
    const g = el("g", { class: `plus${here ? " here" : ""}`, transform: `translate(${x} ${y})` }, el("circle", { r: 19, fill: "transparent" }), el("circle", { class: "dot", r: 11 }), el("path", { d: "M-5 0H5M0 -5V5", class: "cross" }));
    points.push({ list, at, el: g });
    return [press(g, `ここに入れる（${points.length}つ目の場所）`, `p${points.length}`, () => look.onPoint?.(list, at))];
  };

  const seq = (list: Node[]): Box => {
    const boxes = list.map(one);
    return {
      l: Math.max(26, ...boxes.map((b) => b.l)), r: Math.max(26, ...boxes.map((b) => b.r)), h: GAP + boxes.reduce((a, b) => a + b.h + GAP, 0),
      draw: (x, y) => {
        const out: SVGElement[] = [], late: SVGElement[] = [];
        boxes.forEach((b, i) => {
          out.push(path(`M${x} ${y}V${y + GAP}`), tip(x, y + GAP), ...b.draw(x, y + GAP));
          late.push(...plus(list, i, x, y + GAP / 2 - 3));
          y += GAP + b.h;
        });
        out.push(path(`M${x} ${y}V${y + GAP}`));
        late.push(...plus(list, list.length, x, y + GAP / 2 - 3));
        return [...out, ...late];
      },
    };
  };
  const rhomb = (label: string): { a: number; b: number } => { const rows = label.split("|").length; return { a: width(label) / 2 + (rows > 1 ? 58 : 46), b: rows > 1 ? 44 : 34 }; };
  const one = (n: Node): Box => {
    const p = look.find(n), rows = p.label.split("|").length, on = look.active === n;
    if (p.kind === "if" || (p.kind === "loop" && look.diamond)) {
      const label = p.times ? `くり返しは|${p.times}回より少ない` : p.label, { a, b } = rhomb(label);
      const face = (x: number, y: number): SVGElement => block(n, [shape([[x, y], [x + a, y + b], [x, y + b * 2], [x - a, y + b]], FILL[p.kind]), words(label, x, y + b)]);
      const mark = (yes: boolean, x: number, y: number): SVGElement[] => [small(yes ? "はい" : "いいえ", x, y), ...(on && look.answer === yes ? [el("circle", { class: "went", cx: x + (yes ? 15 : 22), cy: y - 5, r: yes ? 20 : 25 })] : [])];
      if (p.kind === "if") {
        const yes = seq(n.yes!), no = seq(n.no!), dx = Math.max(a, yes.r) + 22 + Math.max(no.l, 48), h = b * 2 + Math.max(yes.h, no.h);
        return {
          l: Math.max(a, yes.l), r: dx + no.r, h,
          draw: (x, y) => [
            path(`M${x + a} ${y + b}H${x + dx}V${y + b * 2}`), path(`M${x} ${y + b * 2 + yes.h}V${y + h}`), path(`M${x + dx} ${y + b * 2 + no.h}V${y + h}H${x}`), tip(x + 2, y + h, 90),
            ...yes.draw(x, y + b * 2), ...no.draw(x + dx, y + b * 2), face(x, y), ...mark(true, x + 26, y + b * 2 + 14), ...mark(false, x + a + 6, y + b - 9)],
        };
      }
      const body = seq(n.body!), L = Math.max(a, body.l) + 26, R = Math.max(a, body.r) + 58, top = 20, base = top + b * 2 + body.h, h = base + 26;
      return {
        l: L, r: R, h,
        draw: (x, y) => [
          path(`M${x} ${y}V${y + top}`), tip(x, y + top), path(`M${x} ${y + base}H${x - L + 2}V${y + 5}H${x}`), tip(x - 2, y + 5, -90),
          path(`M${x + a} ${y + top + b}H${x + R - 2}V${y + h}H${x}`), ...body.draw(x, y + top + b * 2), face(x, y + top), ...mark(true, x + 26, y + top + b * 2 + 14), ...mark(false, x + a + 6, y + top + b - 9)],
      };
    }
    const half = width(p.label) / 2;
    if (p.kind === "loop") {
      const id = `ループ${++loops}`, body = seq(n.body!), label = `${id}|${p.times ? `${p.times}回くり返す` : `${p.label}${/[るい]$/.test(p.label) ? "間" : " の間"}`}`, w = Math.max(width(label) / 2 + 26, 80), th = (rows + 1) * ROW + 16, bh = 38;
      return {
        l: Math.max(w, body.l), r: Math.max(w, body.r), h: th + body.h + bh,
        draw: (x, y) => {
          const y2 = y + th + body.h;
          return [...body.draw(x, y + th), tip(x, y2),
            block(n, [shape([[x - w + 18, y], [x + w - 18, y], [x + w, y + 18], [x + w, y + th], [x - w, y + th], [x - w, y + 18]], FILL.loop), words(label, x, y + th / 2),
              shape([[x - w, y2], [x + w, y2], [x + w, y2 + bh - 16], [x + w - 18, y2 + bh], [x - w + 18, y2 + bh], [x - w, y2 + bh - 16]], FILL.loop), words(id, x, y2 + bh / 2)]),
            ...(on ? [small(look.answer ? "はい、もう一度" : "いいえ、ぬける", x + w + 8, y + th / 2 + 5)] : [])];
        },
      };
    }
    const w = Math.max(half + (p.kind === "io" ? 34 : 22), 74), h = rows * ROW + 23, k = p.kind === "io" ? 14 : 0;
    return { l: w, r: w, h, draw: (x, y) => [block(n, [shape([[x - w + k, y], [x + w + k * .3, y], [x + w - k, y + h], [x - w - k * .3, y + h]], FILL[p.kind]), words(p.label, x, y + h / 2)])] };
  };

  const body = seq(program), main = { ...body, l: Math.max(58, body.l), r: Math.max(58, body.r) }, pad = 16, room = look.active ? 130 : 0, W = main.l + main.r + pad * 2, H = main.h + 80 + pad * 2, x = main.l + pad;
  const end = (t: string, y: number): SVGElement => el("g", {}, el("rect", { x: x - 56, y, width: 112, height: 40, rx: 20, fill: FILL.end, stroke: INK, "stroke-width": LINE }), words(t, x, y + 20));
  const all = [end("はじめ", pad), ...main.draw(x, pad + 40), tip(x, pad + 40 + main.h), end("おわり", pad + 40 + main.h)];
  const svg = el("svg", { viewBox: `0 0 ${W + room} ${H}`, width: W + room, height: H, class: "chart" }, ...all);
  if (room) svg.style.marginRight = `${-room}px`;
  // どの大きさでも、中心の線がまん中に来るようにそろえる
  svg.dataset.center = String(x);
  return { svg, points, nodes };
}

/** 図を画像（PNG）にする */
export function picture(program: Node[], find: Resolve, diamond: boolean): Promise<Blob | null> {
  const { svg } = drawChart(program, { find, diamond }), w = Number(svg.getAttribute("width")), h = Number(svg.getAttribute("height")), k = Math.min(2, 4000 / Math.max(w, h));
  const img = new Image(), url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  return new Promise((done) => {
    img.onload = () => {
      const c = document.createElement("canvas"), g = c.getContext("2d")!;
      c.width = w * k; c.height = h * k;
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(done);
    };
    img.onerror = () => { URL.revokeObjectURL(url); done(null); };
    img.src = url;
  });
}
