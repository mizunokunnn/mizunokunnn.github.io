// 表を分ける練習（正規化）。どの列をどの表に入れるかを選ぶと、分けたあとの表がその場で見える。
import type { Verdict } from "./protocol.ts";

type Cell = string | number;

export interface Design {
  /** 分ける前の表の名前 */
  source: string;
  columns: string[];
  rows: Cell[][];
  /** key は、その表の1行を決める列 */
  tables: { name: string; key: string[]; columns: string[] }[];
}

/** 表の名前ごとに、入れる列 */
export type Choice = Record<string, string[]>;

export const emptyChoice = (design: Design): Choice => Object.fromEntries(design.tables.map((table) => [table.name, []]));

const quote = (names: string[]) => names.map((name) => `「${name}」`).join("と");

/** 選んだ列だけにして、まったく同じ行は1つにまとめる */
function pick(design: Design, columns: string[]): Cell[][] {
  const at = columns.map((name) => design.columns.indexOf(name));
  const seen = new Map<string, Cell[]>();
  for (const row of design.rows) {
    const cells = at.map((i) => row[i]);
    seen.set(JSON.stringify(cells), cells);
  }
  return [...seen.values()];
}

/** 1行を決める列が同じなのに、別の行になっているもの */
function doubled(design: Design, key: string[], columns: string[]): Set<number> {
  if (!key.every((name) => columns.includes(name))) return new Set();
  const ids = pick(design, columns).map((row) => JSON.stringify(key.map((name) => row[columns.indexOf(name)])));
  return new Set(ids.flatMap((id, i) => (ids.indexOf(id) !== ids.lastIndexOf(id) ? [i] : [])));
}

/** 直すところを1つだけ伝える */
export function check(design: Design, choice: Choice): Verdict {
  const no = (reason: string): Verdict => ({ ok: false, reason });
  const lost = design.columns.find((name) => design.tables.every((table) => !choice[table.name].includes(name)));
  if (lost) return no(`「${lost}」が、どの表にも入っていません。どの列も、なくさずに分けましょう。`);
  for (const table of design.tables) {
    const mine = choice[table.name];
    const key = table.key.filter((name) => !mine.includes(name));
    if (key.length) return no(`「${table.name}」に、1行を見分けるための${quote(key)}が入っていません。`);
  }
  for (const table of design.tables) {
    const extra = choice[table.name].find((name) => !table.columns.includes(name));
    if (!extra) continue;
    if (doubled(design, table.key, [...table.key, extra]).size) {
      return no(`「${table.name}」に「${extra}」を入れると、${quote(table.key)}が同じ行が何行もできます。1つに決まる列だけを入れましょう。`);
    }
    const home = design.tables.find((other) => other !== table && other.columns.includes(extra) && !other.key.includes(extra));
    return no(`「${extra}」は${home ? `、${quote(home.key)}が決まれば1つに決まります。「${table.name}」にも入れると` : `「${table.name}」に要りません。入れると`}、同じ内容を何度も書くことになります。`);
  }
  for (const table of design.tables) {
    const missing = table.columns.find((name) => !choice[table.name].includes(name));
    if (!missing) continue;
    const other = design.tables.find((parent) => parent !== table && parent.key.includes(missing));
    return no(other
      ? `「${table.name}」から「${other.name}」へたどれません。つなぐ目印になる列を、「${table.name}」にも入れましょう。`
      : `「${missing}」は、${quote(table.key)}が決まれば1つに決まります。「${table.name}」に入れましょう。`);
  }
  return { ok: true };
}

/** 記録にのせる文字 */
export const describe = (design: Design, choice: Choice) =>
  design.tables.map((table) => `${table.name}（${design.columns.filter((name) => choice[table.name].includes(name)).join("、")}）`).join("\n");

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function grid(columns: string[], rows: Cell[][], key: string[] = [], wrong = new Set<number>()): HTMLElement {
  const head = element("tr", "", ...columns.map((name) => element("th", key.includes(name) ? "key" : "", name)));
  const body = rows.map((row, i) => element("tr", wrong.has(i) ? "wrong" : "", ...row.map((value) => element("td", typeof value === "number" ? "num" : "", String(value)))));
  return element("div", "wide", element("table", "", element("thead", "", head), element("tbody", "", ...body)));
}

/** 画面をかく。選び直すたびに changed を呼ぶ */
export function drawDesign(box: HTMLElement, design: Design, choice: Choice, changed: () => void): void {
  const made = element("div", "made");
  const preview = () => {
    made.replaceChildren(...design.tables.map((table) => {
      const columns = design.columns.filter((name) => choice[table.name].includes(name));
      const card = element("section", "", element("h4", "", table.name));
      if (!columns.length) {
        card.append(element("p", "", "列を選ぶと、ここに表が出ます。"));
        return card;
      }
      const wrong = doubled(design, table.key, columns);
      card.append(grid(columns, pick(design, columns), table.key, wrong));
      if (wrong.size) card.append(element("p", "warn", `${quote(table.key)}が同じ行が、何行もあります。`));
      return card;
    }));
  };
  const lines = design.columns.map((name) =>
    element("tr", "", element("th", "", name), ...design.tables.map((table) => {
      const input = element("input");
      input.type = "checkbox";
      input.checked = choice[table.name].includes(name);
      input.setAttribute("aria-label", `${name}を${table.name}に入れる`);
      input.onchange = () => {
        choice[table.name] = input.checked ? [...choice[table.name], name] : choice[table.name].filter((other) => other !== name);
        preview();
        changed();
      };
      return element("td", "", element("label", "", input));
    })),
  );
  const matrix = element("table", "", element("thead", "", element("tr", "", element("th", "", "列"), ...design.tables.map((table) => element("th", "", table.name)))), element("tbody", "", ...lines));
  preview();
  box.replaceChildren(
    element("div", "from", element("h3", "", `いまの表：${design.source}`), grid(design.columns, design.rows)),
    element("div", "choose", element("h3", "", "どの表に入れる？"), element("p", "", "つなぐ目印になる列は、2つ以上の表に入れます。"), matrix),
    element("div", "after", element("h3", "", "分けたあとの表"), made),
  );
}
