// 生徒のコードが比べた回数を、データの数を変えて調べ、グラフと表にする。
import type { JudgeTest, MeasureResult } from "./protocol.ts";
import type { RaceKind } from "./race.ts";
import type { Task } from "./tasks.ts";

export const SIZES = [10, 100, 250, 500, 750, 1000];

/** 比べる相手の線。計算で求めた回数 */
const REFERENCES: Record<RaceKind, { id: string; name: string; count: (n: number) => number }[]> = {
  search: [
    { id: "locker", name: "線形探索", count: (n) => n },
    { id: "library", name: "二分探索", count: (n) => Math.floor(Math.log2(n)) + 1 },
  ],
  sort: [
    { id: "bubble", name: "バブルソート", count: (n) => (n - 1) ** 2 },
    { id: "select", name: "選択ソート", count: (n) => (n * (n - 1)) / 2 },
    { id: "", name: "マージソート（およそ）", count: (n) => Math.round(n * Math.log2(n)) },
  ],
};

/** いちばん回数がかかる場合のデータを作る。探索では、見つからない値をさがす */
export function testFor(task: Task, size: number): JudgeTest {
  const example = task.tests[0];
  const name = Object.keys(example.given!)[0];
  if (task.compare === "search") {
    return { given: { [name]: Array.from({ length: size }, (_, i) => i * 3 + 2) }, inputs: [String(size * 3 + 5)] };
  }
  const data = Array.from({ length: size }, (_, i) => i + 1);
  let seed = 7;
  for (let i = size - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [data[i], data[j]] = [data[j], data[i]];
  }
  return { given: { [name]: data } };
}

const SVG = "http://www.w3.org/2000/svg";
function draw(tag: string, attributes: Record<string, string | number>, text = ""): SVGElement {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  node.textContent = text;
  return node;
}

const full = (count: number) => `${Math.round(count).toLocaleString("ja-JP")}回`;
const short = (count: number) => (count >= 10_000 ? `${count / 10_000}万` : count.toLocaleString("ja-JP"));

function niceTop(max: number): number {
  const unit = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 10].map((step) => step * unit).find((top) => top >= max * 0.995)!;
}

export class Measure {
  private run = 0;

  constructor(
    private readonly box: HTMLElement,
    private readonly ask: (code: string, test: JudgeTest) => Promise<MeasureResult | "timeout">,
  ) {}

  /** 調べている途中なら true を返して、途中でやめる */
  cancel(): boolean {
    const busy = this.run !== 0 && this.box.dataset.busy === "true";
    this.run++;
    this.box.dataset.busy = "false";
    return busy;
  }

  async show(task: Task, code: string): Promise<void> {
    const run = ++this.run;
    this.box.dataset.busy = "true";
    const counts: number[] = [];
    let problem = "";
    this.render(task, counts, `${SIZES[0]}個のデータで調べています…`);
    for (const size of SIZES) {
      const result = await this.ask(code, testFor(task, size));
      if (run !== this.run) return;
      if (result === "timeout") problem = `${size}個のデータでは、時間がかかりすぎたので止めました。`;
      else if (result.count === null) problem = `${size}個のデータでは、うまく動きませんでした。`;
      else counts.push(result.count);
      if (problem) break;
      const next = SIZES[counts.length];
      this.render(task, counts, next ? `${next}個のデータで調べています…` : "");
    }
    this.box.dataset.busy = "false";
    this.render(task, counts, problem || this.conclusion(counts));
  }

  private conclusion(counts: number[]): string {
    const ten = counts[0];
    const thousand = counts.at(-1)!;
    if (!ten) return "データどうしを比べた回数が0回でした。並べかえの機能を使うと、数えられないことがあります。";
    const ratio = thousand / ten;
    const shown = ratio >= 10 ? Math.round(ratio).toLocaleString("ja-JP") : ratio.toFixed(1);
    return `データの数が100倍（10個から1000個）になると、比べる回数は約${shown}倍になりました。`;
  }

  private render(task: Task, counts: number[], message: string): void {
    const title = document.createElement("h3");
    title.textContent = `${task.title}（${task.topic}）で比べた回数`;
    const status = document.createElement("p");
    status.className = "message";
    status.setAttribute("role", "status");
    status.textContent = message;
    this.box.replaceChildren(title, status);
    if (!counts.length) return;
    const references = REFERENCES[task.compare!].filter((line) => line.id !== task.id);
    this.box.append(this.chart(counts, references), this.table(counts));
    const note = document.createElement("p");
    note.className = "sub";
    note.textContent =
      (task.compare === "search" ? "いちばん回数がかかる場合として、見つからない番号をさがしています。" : "ばらばらに並んだデータを使っています。") +
      "灰色の線は、ほかの方法で必要な回数の計算上の目安です。";
    this.box.append(note);
  }

  private chart(counts: number[], references: { name: string; count: (n: number) => number }[]): HTMLElement {
    const holder = document.createElement("div");
    holder.className = "chart";
    const width = Math.max(300, this.box.clientWidth);
    const narrow = width < 560;
    const height = narrow ? 260 : 320;
    const left = 58;
    const right = width - (narrow ? 104 : 190);
    const top = 16;
    const bottom = height - 44;
    const max = niceTop(Math.max(counts.at(-1)!, ...references.map((line) => line.count(1000))));
    const x = (n: number) => left + (n / 1000) * (right - left);
    const y = (count: number) => bottom - (count / max) * (bottom - top);

    const svg = draw("svg", { viewBox: `0 0 ${width} ${height}`, width, height, role: "img", "aria-label": "データの数と比べた回数のグラフ。同じ値が下の表にあります" });
    for (let i = 0; i <= 4; i++) {
      const value = (max / 4) * i;
      svg.append(
        draw("path", { d: `M${left} ${y(value)}H${right}`, class: i ? "grid" : "axis" }),
        draw("text", { x: left - 8, y: y(value) + 4, class: "tick", "text-anchor": "end" }, short(value)),
      );
    }
    for (const n of narrow ? [0, 500, 1000] : [0, 250, 500, 750, 1000]) {
      svg.append(draw("text", { x: x(n), y: bottom + 20, class: "tick", "text-anchor": "middle" }, String(n)));
    }
    svg.append(draw("text", { x: (left + right) / 2, y: height - 6, class: "tick", "text-anchor": "middle" }, "データの数（個）"));

    const labels: { y: number; name: string; value: string; mine: boolean }[] = [];
    for (const line of references) {
      const points = Array.from({ length: 51 }, (_, i) => Math.max(1, i * 20)).map((n) => `${x(n).toFixed(1)} ${y(line.count(n)).toFixed(1)}`);
      svg.append(draw("path", { d: `M${points.join("L")}`, class: "reference" }));
      labels.push({ y: y(line.count(1000)), name: line.name, value: full(line.count(1000)), mine: false });
    }
    const mine = counts.map((count, i) => [x(SIZES[i]), y(count)]);
    svg.append(draw("path", { d: `M${mine.map((point) => point.map((v) => v.toFixed(1)).join(" ")).join("L")}`, class: "mine" }));
    for (const [cx, cy] of mine) svg.append(draw("circle", { cx, cy, r: 5, class: "dot" }));
    if (counts.length === SIZES.length) {
      labels.push({ y: mine.at(-1)![1], name: "あなたのコード", value: full(counts.at(-1)!), mine: true });
    }
    // 線の右端の名前が重ならないよう、上から順に間をあける
    labels.sort((a, b) => a.y - b.y);
    labels.forEach((label, i) => (label.y = Math.max(label.y, i ? labels[i - 1].y + 34 : top)));
    for (let i = labels.length - 1; i >= 0; i--) {
      labels[i].y = Math.min(labels[i].y, i === labels.length - 1 ? bottom - 12 : labels[i + 1].y - 34);
    }
    for (const label of labels) {
      const name = narrow ? label.name.replace("（およそ）", "") : label.name;
      svg.append(
        draw("text", { x: right + 12, y: label.y, class: label.mine ? "name strong" : "name" }, name),
        draw("text", { x: right + 12, y: label.y + 16, class: label.mine ? "name strong" : "name" }, label.value),
      );
    }

    const guide = draw("path", { class: "guide", visibility: "hidden" });
    svg.append(guide);
    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    const hide = () => {
      tip.hidden = true;
      guide.setAttribute("visibility", "hidden");
    };
    svg.addEventListener("pointermove", (event) => {
      const at = event.offsetX;
      if (at < left - 10 || at > right + 10) return hide();
      const measured = SIZES.slice(0, counts.length);
      const i = measured.reduce((best, n, k) => (Math.abs(x(n) - at) < Math.abs(x(measured[best]) - at) ? k : best), 0);
      const n = measured[i];
      guide.setAttribute("d", `M${x(n)} ${top}V${bottom}`);
      guide.setAttribute("visibility", "visible");
      tip.replaceChildren(
        ...[`データ ${n}個`, `あなたのコード ${full(counts[i])}`, ...references.map((line) => `${line.name} ${full(line.count(n))}`)].map((text) => {
          const row = document.createElement("div");
          row.textContent = text;
          return row;
        }),
      );
      tip.hidden = false;
      tip.style.left = `${Math.max(0, Math.min(x(n) + 12, width - tip.offsetWidth))}px`;
      tip.style.top = `${top}px`;
    });
    svg.addEventListener("pointerleave", hide);
    holder.append(svg, tip);
    return holder;
  }

  private table(counts: number[]): HTMLTableElement {
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const text of ["データの数", "比べた回数"]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = text;
      head.append(cell);
    }
    const body = table.createTBody();
    counts.forEach((count, i) => {
      const row = body.insertRow();
      row.insertCell().textContent = `${SIZES[i]}個`;
      row.insertCell().textContent = full(count);
    });
    return table;
  }
}
