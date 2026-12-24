// 結果の表をグラフにする。系列は1つだけなので、色も1色。
import type { Table, Value } from "./protocol.ts";

export type Kind = "bar" | "line" | "scatter";

const NS = "http://www.w3.org/2000/svg";
const MAX = 200;

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** 年は 2,023 と区切らない */
export const show = (value: Value, column = ""): string =>
  column === "年" && value !== null ? String(value) : value === null ? "NULL" : typeof value === "number" ? value.toLocaleString("ja-JP", { maximumFractionDigits: 2 }) : value;

export const numeric = (table: Table, column: number): boolean =>
  table.rows.some((row) => row[column] !== null) && table.rows.every((row) => row[column] === null || typeof row[column] === "number");

/** 結果の形から、最初に見せるグラフを決める */
export function suggest(table: Table): { kind: Kind; x: number; y: number } | null {
  const numbers = table.columns.map((_, i) => i).filter((i) => numeric(table, i));
  if (!numbers.length || table.rows.length < 2) return null;
  const time = table.columns.findIndex((name) => /^(年|月)$/.test(name));
  const values = numbers.filter((i) => i !== time);
  if (!values.length) return null;
  if (time >= 0) {
    const times = table.rows.map((row) => row[time]);
    return { kind: new Set(times).size === times.length ? "line" : "bar", x: time, y: values[0] };
  }
  const label = table.columns.findIndex((_, i) => !numbers.includes(i));
  if (values.length >= 2 && table.rows.length > 15) return { kind: "scatter", x: values[0], y: values[1] };
  return { kind: "bar", x: label >= 0 ? label : values[0], y: values.at(label >= 0 ? 0 : -1)! };
}

function ticks(min: number, max: number, count: number): number[] {
  const span = max - min || Math.abs(max) || 1;
  const rough = span / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough)!;
  const list: number[] = [];
  for (let i = Math.floor(min / step + 1e-9); ; i++) {
    list.push(Number((i * step).toPrecision(12)));
    if (i * step >= max - step * 1e-9) return list;
  }
}

const short = (value: number): string => {
  const size = Math.abs(value);
  if (size >= 1e8) return `${Number((value / 1e8).toPrecision(4))}億`;
  if (size >= 1e4) return `${Number((value / 1e4).toPrecision(4))}万`;
  return value.toLocaleString("ja-JP", { maximumFractionDigits: 6 });
};

export function draw(box: HTMLElement, table: Table, kind: Kind, x: number, y: number): void {
  const rows = table.rows.filter((row) => typeof row[y] === "number" && row[x] !== null && (kind !== "scatter" || typeof row[x] === "number"));
  const label = table.columns.findIndex((_, i) => !numeric(table, i));
  const wrap = document.createElement("div");
  wrap.className = "chart";
  box.replaceChildren(wrap);
  if (!rows.length) {
    wrap.textContent = "グラフにできる数の列がありません。";
    return;
  }
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  const hover = (node: SVGElement, row: Value[], at: () => [number, number]) => {
    const lines = [...new Set([label, x, y])].filter((i) => i >= 0).map((i) => `${table.columns[i]}  ${show(row[i], table.columns[i])}`);
    node.append(svg("title", {}, lines.join("\n")));
    const open = () => {
      tip.textContent = lines.join("\n");
      tip.hidden = false;
      const [left, top] = at();
      tip.style.left = `${Math.min(left + 12, wrap.clientWidth - tip.offsetWidth - 8)}px`;
      tip.style.top = `${Math.max(4, top - tip.offsetHeight - 8)}px`;
    };
    node.addEventListener("pointerenter", open);
    node.addEventListener("pointerdown", open);
    node.addEventListener("pointerleave", () => (tip.hidden = true));
  };
  const width = Math.max(320, wrap.clientWidth - 32);
  const title = document.createElement("p");
  title.className = "chart-title";
  title.textContent = kind === "scatter" ? `${table.columns[x]} と ${table.columns[y]}` : `${table.columns[x]}ごとの ${table.columns[y]}`;
  wrap.append(title);
  if (kind === "bar") bars(wrap, rows, x, y, width, hover);
  else plane(wrap, table, rows, kind, x, y, label, width, Math.max(260, box.clientHeight - 70), hover);
  wrap.append(tip);
}

/** 図の上にある見出しの高さ */
const titleHeight = (wrap: HTMLElement) => (wrap.firstElementChild as HTMLElement).offsetTop + (wrap.firstElementChild as HTMLElement).offsetHeight;

type Hover = (node: SVGElement, row: Value[], at: () => [number, number]) => void;

/** 県名が読めるよう、棒は横向きに並べる */
function bars(wrap: HTMLElement, all: Value[][], x: number, y: number, width: number, hover: Hover): void {
  const rows = all.slice(0, MAX);
  const band = 28;
  const values = rows.map((row) => row[y] as number);
  const letters = Math.max(...rows.map((row) => [...show(row[x])].length));
  const left = Math.min(width * 0.35, letters * 14 + 16);
  const right = 84;
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const scale = (value: number) => left + (low < 0 ? 60 : 0) + ((value - low) / (high - low || 1)) * (width - left - right - (low < 0 ? 60 : 0));
  const picture = svg("svg", { width, height: rows.length * band + 8, role: "img", "aria-label": wrap.textContent! });
  rows.forEach((row, i) => {
    const value = row[y] as number;
    const top = i * band + 4;
    const [from, to] = [scale(Math.min(0, value)), scale(Math.max(0, value))];
    const group = svg("g", {});
    const name = show(row[x]);
    const limit = Math.floor((left - 12) / 14);
    group.append(
      svg("rect", { x: 0, y: top, width, height: band, class: "hit" }),
      svg("text", { x: left - 8, y: top + band / 2, class: "name", "text-anchor": "end" }, name.length > limit ? name.slice(0, limit - 1) + "…" : name),
      svg("rect", { x: from, y: top + 5, width: Math.max(1, to - from), height: band - 10, rx: 3, class: "mark" }),
      svg("text", { x: value < 0 ? from - 6 : to + 6, y: top + band / 2, class: "value", "text-anchor": value < 0 ? "end" : "start" }, show(value)),
    );
    hover(group, row, () => [Math.min(to, width - 200), titleHeight(wrap) + top]);
    picture.append(group);
  });
  picture.append(svg("line", { x1: scale(0), x2: scale(0), y1: 4, y2: rows.length * band + 4, class: "axis" }));
  wrap.append(picture);
  if (all.length > MAX) wrap.append(Object.assign(document.createElement("p"), { textContent: `はじめの${MAX}本だけ表示しています。` }));
}

function plane(
  wrap: HTMLElement, table: Table, rows: Value[][], kind: Kind, x: number, y: number, label: number, width: number, height: number, hover: Hover,
): void {
  const continuous = rows.every((row) => typeof row[x] === "number");
  const values = rows.map((row) => row[y] as number);
  const places = rows.map((row, i) => (continuous ? (row[x] as number) : i));
  const yTicks = ticks(kind === "line" && Math.min(...values) > 0 && Math.min(...values) < Math.max(...values) * 0.5 ? 0 : Math.min(...values), Math.max(...values), 5);
  const whole = kind === "line" && continuous;
  const xTicks = whole ? [...new Set(places)].sort((a, b) => a - b) : continuous ? ticks(Math.min(...places), Math.max(...places), 6) : places;
  const [left, right, top, bottom] = [64, 28, 28, 52];
  const spread = (list: number[], from: number, to: number) => (value: number) =>
    list.length < 2 ? (from + to) / 2 : from + ((value - list[0]) / (list.at(-1)! - list[0])) * (to - from);
  const px = spread(xTicks, left + 8, width - right);
  const py = spread(yTicks, height - bottom, top);
  const picture = svg("svg", { width, height, role: "img", "aria-label": wrap.textContent! });
  for (const tick of yTicks) {
    picture.append(
      svg("line", { x1: left, x2: width - right, y1: py(tick), y2: py(tick), class: "grid" }),
      svg("text", { x: left - 8, y: py(tick), class: "tick", "text-anchor": "end" }, short(tick)),
    );
  }
  const every = Math.ceil(xTicks.length / Math.max(2, Math.floor((width - left) / 64)));
  xTicks.forEach((tick, i) => {
    if (i % every) return;
    const text = continuous ? (whole ? String(tick) : short(tick)) : show(rows[i][x]);
    picture.append(svg("text", { x: px(tick), y: height - bottom + 18, class: "tick", "text-anchor": "middle" }, text));
  });
  picture.append(
    svg("text", { x: (left + width - right) / 2, y: height - 8, class: "title", "text-anchor": "middle" }, table.columns[x]),
    svg("text", { x: 4, y: 12, class: "title" }, table.columns[y]),
  );
  if (kind === "line") {
    picture.append(svg("path", { d: rows.map((_, i) => `${i ? "L" : "M"}${px(places[i])} ${py(values[i])}`).join(""), class: "line" }));
  }
  // 散布図は、両端の点だけ名前を出す（ほかは指すと出る）
  const named = new Set<number>();
  if (kind === "scatter" && label >= 0) {
    const order = rows.map((_, i) => i);
    for (const list of [places, values]) {
      const sorted = [...order].sort((a, b) => list[a] - list[b]);
      named.add(sorted[0]).add(sorted.at(-1)!);
    }
  }
  const taken: [number, number][] = [];
  rows.forEach((row, i) => {
    const [cx, cy] = [px(places[i]), py(values[i])];
    const group = svg("g", {});
    group.append(svg("circle", { cx, cy, r: 13, class: "hit" }), svg("circle", { cx, cy, r: rows.length > 100 ? 3 : 5, class: "dot" }));
    if (named.has(i) && taken.every(([tx, ty]) => Math.abs(tx - cx) > 70 || Math.abs(ty - cy) > 16)) {
      const end = cx > width - 100;
      group.append(svg("text", { x: cx + (end ? -10 : 10), y: cy - 2, class: "name", "text-anchor": end ? "end" : "start" }, show(row[label])));
      taken.push([cx, cy]);
    }
    hover(group, row, () => [cx, titleHeight(wrap) + cy]);
    picture.append(group);
  });
  wrap.append(picture);
}
