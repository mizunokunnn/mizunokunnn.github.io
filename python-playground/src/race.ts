// 計算量の競争アニメーション。同じデータで、1回比べるごとに同時に進める。
import { binarySearch, bubbleSort, linearSearch, type Look, mergeSort, selectionSort, type Steps } from "./algorithms.ts";

export type RaceKind = "search" | "sort";

interface Method {
  name: string;
  order: string;
  color: string;
  run: (data: number[], target: number) => Steps;
}

const METHODS: Record<RaceKind, Method[]> = {
  search: [
    { name: "線形探索", order: "O(n)", color: "#3987e5", run: linearSearch },
    { name: "二分探索", order: "O(log n)", color: "#d95926", run: binarySearch },
  ],
  sort: [
    { name: "バブルソート", order: "O(n²)", color: "#3987e5", run: bubbleSort },
    { name: "選択ソート", order: "O(n²)", color: "#d95926", run: selectionSort },
    { name: "マージソート", order: "O(n log n)", color: "#199e70", run: mergeSort },
  ],
};

/** データの数と、ふつうの速さ（1秒に比べる回数） */
const SIZES: Record<RaceKind, [number, number][]> = {
  search: [[16, 3], [100, 14], [1000, 110]],
  sort: [[10, 9], [30, 90], [100, 1000]],
};

const NOTES: Record<RaceKind, string> = {
  search: "二分探索は、小さい順に並んだデータでだけ使えます。",
  sort: "バブルソートは、課題と同じ、毎回最後まで比べるやり方です。マージソートは、半分に分けて並べてから合わせるやり方です。",
};

const NOW = "#ffd049";
const FOUND = "#5fd39a";

interface Lane {
  method: Method;
  data: number[];
  steps: Steps;
  look: Look | null;
  count: number;
  done: boolean;
  found: number;
  canvas: HTMLCanvasElement;
  counter: HTMLElement;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const times = (count: number) => `${count.toLocaleString("ja-JP")}回`;

function shuffled(size: number): number[] {
  const data = Array.from({ length: size }, (_, i) => i + 1);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [data[i], data[j]] = [data[j], data[i]];
  }
  return data;
}

export class Race {
  private kind: RaceKind = "search";
  private lanes: Lane[] = [];
  private target = 0;
  private frame = 0;
  private last = 0;
  private owed = 0;
  /** データの数ごとの、これまでの回数 */
  private history = new Map<number, number[]>();

  constructor() {
    $("race-start").onclick = () => this.start();
    $("race-size").onchange = () => this.prepare();
    $("race-target").onchange = () => {
      this.history.clear();
      this.prepare();
    };
    new ResizeObserver(() => this.lanes.forEach((lane) => this.draw(lane))).observe($("race-lanes"));
  }

  show(kind: RaceKind): void {
    this.kind = kind;
    this.history.clear();
    $("race-size").replaceChildren(...SIZES[kind].map(([size]) => new Option(`${size}個`, String(size))));
    $("race-target-box").hidden = kind !== "search";
    $("race-note").textContent = NOTES[kind];
    this.prepare();
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private get size(): number {
    return Number($<HTMLSelectElement>("race-size").value);
  }

  private prepare(): void {
    this.stop();
    const { size, kind } = this;
    let source: number[];
    if (kind === "search") {
      let value = 0;
      source = Array.from({ length: size }, () => (value += 1 + Math.floor(Math.random() * 5)));
      const where = $<HTMLSelectElement>("race-target").value;
      this.target = where === "none" ? value + 1 : where === "last" ? value : source[Math.floor(Math.random() * size)];
    } else {
      source = shuffled(size);
    }
    $("race-lanes").className = kind;
    $("race-lanes").replaceChildren();
    this.lanes = METHODS[kind].map((method) => {
      const data = [...source];
      const box = document.createElement("section");
      const title = document.createElement("h3");
      title.textContent = method.name;
      const order = document.createElement("small");
      order.textContent = method.order;
      title.append(order);
      title.style.borderColor = method.color;
      const counter = document.createElement("p");
      const canvas = document.createElement("canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${method.name}の動き`);
      box.append(title, counter, canvas);
      $("race-lanes").append(box);
      return { method, data, steps: method.run(data, this.target), look: null, count: 0, done: false, found: -1, canvas, counter };
    });
    this.lanes.forEach((lane) => this.draw(lane));
    $("race-start").textContent = "スタート";
    $("race-summary").textContent =
      kind === "search" ? `${this.target} をさがします。どちらが早く終わるでしょう。` : "小さい順に並べます。どれが早く終わるでしょう。";
    this.drawHistory();
  }

  private start(): void {
    // 終わったあとや途中で押したら、新しいデータでやり直す
    if (this.frame || this.lanes.some((lane) => lane.count)) this.prepare();
    $("race-start").textContent = "もう一度";
    this.last = performance.now();
    this.owed = 1;
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  private tick(now: number): void {
    const rate = SIZES[this.kind].find(([size]) => size === this.size)![1] * Number($<HTMLSelectElement>("race-speed").value);
    // タブを離れていた間の分まで一気に進めない
    this.owed += (Math.min(now - this.last, 100) / 1000) * rate;
    this.last = now;
    const steps = Math.floor(this.owed);
    this.owed -= steps;
    if (steps) {
      for (const lane of this.lanes) {
        if (lane.done) continue;
        for (let i = 0; i < steps && !lane.done; i++) this.advance(lane);
        this.draw(lane);
      }
    }
    if (this.lanes.every((lane) => lane.done)) this.finish();
    else this.frame = requestAnimationFrame((next) => this.tick(next));
  }

  private advance(lane: Lane): void {
    const step = lane.steps.next();
    if (step.done) {
      lane.done = true;
      lane.found = typeof step.value === "number" ? step.value : -1;
    } else {
      lane.look = step.value;
      lane.count += 1;
    }
  }

  private finish(): void {
    this.frame = 0;
    const counts = this.lanes.map((lane) => lane.count);
    this.history.set(this.size, counts);
    const parts = this.lanes.map((lane) => `${lane.method.name}は${times(lane.count)}`).join("、");
    $("race-summary").textContent =
      this.kind === "search" ? `${this.size}個からさがすのに、${parts}比べました。` : `${this.size}個を並べるのに、${parts}比べました。`;
    this.drawHistory();
  }

  private drawHistory(): void {
    const box = $("race-history");
    box.replaceChildren();
    if (!this.history.size) return;
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const text of ["データの数", ...METHODS[this.kind].map((method) => method.name)]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = text;
      head.append(cell);
    }
    const body = table.createTBody();
    for (const [size] of SIZES[this.kind]) {
      const row = body.insertRow();
      row.insertCell().textContent = `${size}個`;
      const counts = this.history.get(size);
      METHODS[this.kind].forEach((_, i) => (row.insertCell().textContent = counts ? times(counts[i]) : "？"));
    }
    box.append(table);
  }

  private draw(lane: Lane): void {
    lane.counter.textContent = times(lane.count);
    lane.counter.classList.toggle("done", lane.done);
    const { canvas } = lane;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const pen = canvas.getContext("2d")!;
    pen.scale(scale, scale);
    if (this.kind === "search") this.drawCells(pen, lane, width, height);
    else this.drawBars(pen, lane, width, height);
  }

  private drawCells(pen: CanvasRenderingContext2D, lane: Lane, width: number, height: number): void {
    const { data, look, done } = lane;
    const shape = data.length > 200 ? 1 : 1.5;
    let columns = Math.ceil(Math.sqrt((data.length * width) / height / shape));
    while (Math.ceil(data.length / columns) * (width / columns / shape) > height) columns++;
    const w = width / columns;
    const h = w / shape;
    const gap = w > 12 ? 3 : 1;
    pen.font = `700 ${Math.min(h * 0.5, w * 0.34)}px sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    data.forEach((value, i) => {
      const left = (i % columns) * w;
      const top = Math.floor(i / columns) * h;
      const alive = !look || (i >= (look.lo ?? 0) && i <= (look.hi ?? data.length - 1));
      const now = !!look?.at.includes(i);
      let fill = alive ? lane.method.color : "#2a2d36";
      if (done) fill = i === lane.found ? FOUND : "#2a2d36";
      else if (now) fill = NOW;
      pen.fillStyle = fill;
      pen.fillRect(left, top, w - gap, h - gap);
      if (w >= 26) {
        pen.fillStyle = fill === "#2a2d36" ? "#a4aaba" : fill === lane.method.color ? "#fff" : "#1b2233";
        pen.fillText(String(value), left + (w - gap) / 2, top + (h - gap) / 2);
      }
    });
  }

  private drawBars(pen: CanvasRenderingContext2D, lane: Lane, width: number, height: number): void {
    const { data, look, done } = lane;
    const w = width / data.length;
    const gap = w > 8 ? 2 : w > 4 ? 1 : 0;
    data.forEach((value, i) => {
      const tall = (value / data.length) * (height - 4) + 4;
      pen.fillStyle = done ? FOUND : look?.at.includes(i) ? NOW : lane.method.color;
      pen.fillRect(i * w, height - tall, w - gap, tall);
    });
  }
}
