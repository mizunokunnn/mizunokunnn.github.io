// 表のつながりをER図で見せる。SQLプレイグラウンドとデータ分析のページの両方で使う。
import { type TableInfo, TABLES } from "./schema.ts";

/** すべての表の親になる表と、つなぐのに使う列 */
const PARENT = "都道府県";
const LINK = "県名";

interface Size {
  /** 左から順に、縦に積む表の名前 */
  columns: string[][];
  head: number;
  row: number;
  /** 表と表の、縦と横の間 */
  space: number;
  gap: number;
  units: boolean;
}

const SMALL: Size = { columns: [["都道府県"], ["買い物", "気候", "推移"]], head: 34, row: 28, space: 20, gap: 40, units: false };
const LARGE: Size = { columns: [["買い物", "推移"], ["都道府県"], ["気候"]], head: 42, row: 33, space: 26, gap: 96, units: true };

const tableOf = (name: string): TableInfo => TABLES.find((table) => table.name === name)!;
const BORDER = 1;
const heightOf = (table: TableInfo, size: Size) => size.head + table.columns.length * size.row + BORDER * 2;

/** 県名の行の、上からの高さ */
function linkAt(names: string[], name: string, size: Size): number {
  let top = 0;
  for (const other of names) {
    const table = tableOf(other);
    if (other === name) return top + BORDER + size.head + (table.columns.findIndex((column) => column.name === LINK) + 0.5) * size.row;
    top += heightOf(table, size) + size.space;
  }
  throw new Error(name);
}

function box(table: TableInfo, size: Size, pick: (word: string) => void): HTMLElement {
  const node = document.createElement("div");
  node.className = "er-table";
  const add = (className: string, name: string, height: number) => {
    const button = document.createElement("button");
    button.className = className;
    button.style.height = `${height}px`;
    button.onclick = () => pick(name);
    const label = document.createElement("span");
    label.textContent = name;
    button.append(label);
    node.append(button);
    return button;
  };
  add("er-head", table.name, size.head);
  for (const column of table.columns) {
    const button = add("er-row", column.name, size.row);
    if (column.unit) {
      button.title = `${column.name}（${column.unit}）`;
      if (size.units) button.append(Object.assign(document.createElement("small"), { textContent: column.unit }));
    }
    const main = table.key.includes(column.name);
    const foreign = column.name === LINK && table.name !== PARENT;
    if (main) button.classList.add("er-key");
    const marks = document.createElement("i");
    if (main) marks.append(Object.assign(document.createElement("b"), { textContent: "主" }));
    if (foreign) marks.append(Object.assign(document.createElement("b"), { textContent: "外", className: "er-foreign" }));
    if (marks.childNodes.length) button.append(marks);
  }
  return node;
}

/** 線。親の側は「1」の縦棒、相手の側は「多」の三つまた */
function lines(size: Size, left: number, center: number): SVGSVGElement {
  const names = size.columns[left === center ? left + 1 : left];
  const parentY = linkAt(size.columns[center], PARENT, size);
  const height = Math.max(...size.columns.map((column) => column.reduce((sum, name) => sum + heightOf(tableOf(name), size) + size.space, -size.space)));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", String(size.gap));
  svg.setAttribute("height", String(height));
  svg.setAttribute("aria-hidden", "true");
  // 親が左にあるものとしてかき、右にあるときは左右を逆にする
  const x = (value: number) => (left === center ? value : size.gap - value);
  const middle = size.gap * 0.4;
  const foot = size.gap - 11;
  const path = names.map((name) => {
    const y = linkAt(names, name, size);
    return `M${x(0)} ${parentY}H${x(middle)}V${y}H${x(size.gap)}M${x(foot)} ${y}L${x(size.gap)} ${y - 7}M${x(foot)} ${y}L${x(size.gap)} ${y + 7}`;
  });
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", path.join("") + `M${x(7)} ${parentY - 7}V${parentY + 7}`);
  svg.append(line);
  return svg;
}

function diagram(size: Size, pick: (word: string) => void): HTMLElement {
  const node = document.createElement("div");
  node.className = size.units ? "er er-large" : "er";
  node.style.gridTemplateColumns = size.columns.map(() => "minmax(0,1fr)").join(` ${size.gap}px `);
  const center = size.columns.findIndex((names) => names.includes(PARENT));
  size.columns.forEach((names, i) => {
    if (i) node.append(lines(size, i - 1, center));
    const stack = document.createElement("div");
    stack.style.cssText = `display:grid;gap:${size.space}px;align-content:start`;
    stack.append(...names.map((name) => box(tableOf(name), size, pick)));
    node.append(stack);
  });
  return node;
}

function legend(): HTMLElement {
  const node = document.createElement("ul");
  node.className = "er-legend";
  node.innerHTML =
    '<li><b>主</b><span>主キー。その表の1行を決める列。2つあるときは、組み合わせで決まる</span></li>' +
    '<li><b class="er-foreign">外</b><span>外部キー。別の表の主キーを指す列。JOIN でつなぐときに使う</span></li>' +
    '<li><svg width="34" height="16" aria-hidden="true"><path d="M0 8H34M7 1V15M23 8L34 1M23 8L34 15"/></svg><span>1対多。1つの県に、相手の表の行がいくつもつながる</span></li>';
  return node;
}

/** 横に置く小さい図と、大きく見る画面を開くボタン。pick には、押した名前が渡る */
export function erDiagram(pick: (word: string) => void): HTMLElement[] {
  const dialog = document.createElement("dialog");
  dialog.className = "er-dialog";
  dialog.setAttribute("aria-label", "ER図");
  const close = document.createElement("button");
  close.className = "plain";
  close.textContent = "閉じる";
  close.onclick = () => dialog.close();
  const top = document.createElement("div");
  top.className = "er-top";
  top.append(Object.assign(document.createElement("h2"), { textContent: "ER図" }), close);
  dialog.append(top, diagram(LARGE, (word) => (dialog.close(), pick(word))), legend());
  dialog.onclick = (event) => event.target === dialog && dialog.close();
  const open = document.createElement("button");
  open.className = "plain er-open";
  open.textContent = "ER図を大きく見る";
  open.onclick = () => dialog.showModal();
  return [open, diagram(SMALL, pick), legend(), dialog];
}
