import { autocompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { sql as sqlLanguage, SQLite } from "@codemirror/lang-sql";
import { Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, keymap } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { draw, type Kind, numeric, show, suggest } from "./chart.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { keepSheet, sheetOf } from "../../shared/grade.ts";
import { Notes } from "../../shared/why.ts";
import { ASKS } from "./asks.ts";
import { complete } from "./complete.ts";
import { check, type Choice, describe, type Design, drawDesign, emptyChoice } from "./design.ts";
import { erDiagram } from "./er.ts";
import { explain } from "./errors.ts";
import type { FromWorker, Table, ToWorker, Verdict } from "./protocol.ts";
import { type TableInfo, TABLES, VALUES } from "./schema.ts";
import { type Task, TASKS } from "./tasks.ts";
import { darkTheme } from "./theme.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const output = $("output");
const status = $("status");

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function button(className: string, label: string, action: () => void): HTMLButtonElement {
  const node = element("button", className, label);
  node.onclick = action;
  return node;
}

// ---- 端末への保存（使えない設定の端末でも止まらないようにする） ----

function read(storage: "localStorage" | "sessionStorage", key: string): string | null {
  try {
    return window[storage].getItem(`sql-playground:${key}`);
  } catch {
    return null;
  }
}

function store(storage: "localStorage" | "sessionStorage", key: string, value: string): void {
  try {
    window[storage].setItem(`sql-playground:${key}`, value);
  } catch {
    // 保存できない端末では、保存なしで使う
  }
}

// ---- エディタ ----

const mark = StateEffect.define<{ from: number; to: number } | null>();
const marked = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) marks = Decoration.none;
    for (const effect of transaction.effects) {
      if (!effect.is(mark)) continue;
      marks = effect.value ? Decoration.set(Decoration.mark({ class: "cm-wrongLine" }).range(effect.value.from, effect.value.to)) : Decoration.none;
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

let task: Task | null = TASKS.find((item) => item.id === read("sessionStorage", "task")) ?? (read("sessionStorage", "task") === "free" ? null : TASKS[0]);
const place = () => task?.id ?? "free";

const editor = new EditorView({
  parent: $("editor"),
  doc: read("sessionStorage", `code:${place()}`) ?? task?.start ?? "",
  extensions: [
    Prec.highest(
      keymap.of([
        { key: "Mod-Enter", run: () => (start(), true) },
        { key: "Mod-s", run: () => (save(), true) },
      ]),
    ),
    basicSetup,
    keymap.of([indentWithTab]),
    sqlLanguage({ dialect: SQLite }),
    autocompletion({ override: [complete], icons: false }),
    darkTheme,
    marked,
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({ "aria-label": "SQL" }),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) store("sessionStorage", `code:${place()}`, editor.state.doc.toString());
    }),
  ],
});

const code = () => editor.state.doc.toString();
const setCode = (text: string) =>
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text }, selection: { anchor: text.length } });

function insert(word: string): void {
  const { from, to } = editor.state.selection.main;
  const before = editor.state.sliceDoc(Math.max(0, from - 1), from);
  const text = (/[^\s(.,']/.test(before) ? " " : "") + word;
  editor.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
  editor.focus();
}

let toastTimer = 0;
function toast(message: string, undo?: () => void): void {
  const box = $("toast");
  const back = box.querySelector("button")!;
  box.querySelector("span")!.textContent = message;
  back.hidden = !undo;
  back.onclick = () => {
    undo?.();
    box.hidden = true;
  };
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (box.hidden = true), undo ? 10_000 : 4_000);
}

// ---- 課題 ----

const notes = new Notes("sql-playground:why", ASKS);
const nameOf = (item: Task) => `${TASKS.indexOf(item) + 1}. ${item.title}（${item.topic}）`;

const done = new Set((read("localStorage", "done") ?? "").split(",").filter((id) => TASKS.some((item) => item.id === id)));

function go(next: Task | null): void {
  task = next;
  store("sessionStorage", "task", place());
  setCode(read("sessionStorage", `code:${place()}`) ?? task?.start ?? "");
  clearResult();
  showTask();
  showDesign();
  $("task").scrollTop = 0;
}

function showTask(): void {
  const list = element("select");
  list.setAttribute("aria-label", "課題を選ぶ");
  for (const level of new Set(TASKS.map((item) => item.level))) {
    const group = element("optgroup");
    group.label = level;
    for (const item of TASKS.filter((other) => other.level === level)) group.append(new Option(`${done.has(item.id) ? "✓ " : ""}${TASKS.indexOf(item) + 1}. ${item.title}`, item.id));
    list.append(group);
  }
  list.append(new Option("自由に書く", "free"));
  list.value = place();
  list.onchange = () => go(TASKS.find((item) => item.id === list.value) ?? null);
  const index = task ? TASKS.indexOf(task) : TASKS.length;
  const previous = button("plain", "←", () => go(TASKS[index - 1]));
  previous.setAttribute("aria-label", "前の課題");
  previous.disabled = index === 0;
  const next = button("plain", "→", () => go(TASKS[index + 1] ?? null));
  next.setAttribute("aria-label", "次の課題");
  next.disabled = !task;
  const box = $("task");
  box.replaceChildren(element("div", "nav", previous, list, next));

  if (task) {
    const art = element("div");
    art.innerHTML = task.art;
    box.append(...art.children, element("h3", "", `${index + 1}. ${task.title}`), element("p", "", task.story), element("p", "ask", task.ask));
    if (notes.get(task.id)?.ok) box.append(notes.box(task.id, nameOf(task)));
    box.append(element("div", "learn", element("h4", "", task.topic), element("p", "", task.learn), element("pre", "", task.example)));
    const now = task;
    task.hints.forEach((hint, i) => {
      const fold = element("details", "", element("summary", "", `ヒント${now.hints.length > 1 ? i + 1 : ""}`), element("p", "", hint));
      fold.ontoggle = () => fold.open && notes.peeked(now.id, nameOf(now), i + 1);
      box.append(fold);
    });
    const model = element("details", "", element("summary", "", "答えの例"), element("pre", "", task.answer));
    model.ontoggle = () => model.open && notes.peeked(now.id, nameOf(now), 0, true);
    box.append(model);
  } else {
    box.append(
      element("h3", "", "自由に書く"),
      element("p", "", "知りたいことを決めて、データに聞いてみましょう。表と列の名前は「データ」にあります。"),
      element("pre", "", "SELECT 県名, 人口\nFROM 都道府県\nWHERE 地方 = '近畿'\nORDER BY 人口 DESC;"),
      element("p", "", "数の列がある結果は、グラフでも見られます。自分の表を CREATE TABLE で作ることもできます。"),
    );
  }
  const foot = element("div", "foot", `${done.size} / ${TASKS.length} 問クリア`);
  if (done.size) {
    foot.append(button("plain", "記録を消す", () => {
      const before = [...done];
      const put = (ids: string[]) => {
        done.clear();
        ids.forEach((id) => done.add(id));
        store("localStorage", "done", ids.join(","));
        showTask();
      };
      const back = notes.clear();
      put([]);
      toast("クリアの記録と、書いた理由を消しました", () => (back(), put(before)));
    }));
  }
  box.append(foot);
}

// ---- データ ----

/** 数の列の単位。ER図には列の名前だけを出すので、ここにまとめる */
const units = (table: TableInfo) =>
  element("p", "units", "単位：" + table.columns.filter((column) => column.unit).map((column) => `${column.name}（${column.unit}）`).join("、"));

function showData(): void {
  $("data").append(element("p", "", "4つの表が「県名」でつながっています。名前を押すと、SQLに入ります。"), ...erDiagram(insert));
  for (const table of TABLES) {
    $("data").append(
      element("article", "",
        element("div", "top", element("h4", "", table.name), button("plain", "中を見る", () => start(`SELECT * FROM ${table.name} LIMIT 100;`))),
        element("p", "", table.about),
        units(table),
      ),
    );
  }
  const source = element("article", "", element("h4", "", "データの出典"));
  source.append(element("p", "", "独立行政法人統計センター「教育用標準データセット（SSDSE）」の E-2026、B-2026、C-2026、F-2023v3 をもとに、列を選んで加工しました。実際の統計の値です。"));
  $("data").append(source);
}

function tab(name: "task" | "data"): void {
  for (const other of ["task", "data"]) {
    $(other).hidden = other !== name;
    $(`tab-${other}`).setAttribute("aria-selected", String(other === name));
    $(`tab-${other}`).tabIndex = other === name ? 0 : -1;
  }
}
$("tab-task").onclick = () => tab("task");
$("tab-data").onclick = () => tab("data");
document.querySelector<HTMLElement>(".tabs")!.onkeydown = (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const other = $("task").hidden ? "task" : "data";
  tab(other);
  $(`tab-${other}`).focus();
};

// ---- 結果 ----

const SHOWN = 500;
let latest: Table | undefined;
let tables: Table[] = [];
let note = "";
let view: "table" | "chart" = "table";

function tableNode(table: Table): HTMLElement {
  const head = element("tr", "", element("th", "no", ""));
  table.columns.forEach((name) => head.append(element("th", "", name)));
  const body = element("tbody");
  table.rows.slice(0, SHOWN).forEach((row, i) => {
    const line = element("tr", "", element("td", "no", String(i + 1)));
    row.forEach((value, c) => {
      const className = value === null ? "null" : typeof value === "number" ? "num" : "";
      line.append(element("td", className, show(value, table.columns[c])));
    });
    body.append(line);
  });
  return element("table", "", element("thead", "", head), body);
}

function render(): void {
  $("view-table").setAttribute("aria-pressed", String(view === "table"));
  $("view-chart").setAttribute("aria-pressed", String(view === "chart"));
  $("chart-tools").hidden = view === "table";
  if (view === "chart" && latest) {
    draw(output, latest, $<HTMLSelectElement>("kind").value as Kind, Number($<HTMLSelectElement>("axis-x").value), Number($<HTMLSelectElement>("axis-y").value));
    return;
  }
  output.replaceChildren(...tables.map(tableNode));
  if (tables.some((table) => table.total > SHOWN)) output.append(element("p", "", `はじめの${SHOWN}行だけ表示しています。`));
  if (note) output.append(element("p", "", note));
}

function chooseAxes(): void {
  if (!latest) return;
  const kind = $<HTMLSelectElement>("kind").value as Kind;
  const table = latest;
  const fill = (id: string, only: boolean) => {
    const select = $<HTMLSelectElement>(id);
    const before = select.value;
    select.replaceChildren();
    table.columns.forEach((name, i) => (!only || numeric(table, i)) && select.add(new Option(name, String(i))));
    if ([...select.options].some((option) => option.value === before)) select.value = before;
  };
  fill("axis-x", kind === "scatter");
  fill("axis-y", true);
}

function clearResult(): void {
  latest = undefined;
  tables = [];
  note = "";
  view = "table";
  $("verdict").hidden = true;
  document.querySelector<HTMLElement>(".views")!.hidden = true;
  $("csv").hidden = true;
  if (ready) status.textContent = "";
  editor.dispatch({ effects: mark.of(null) });
  render();
}

function showResult(message: { tables: Table[]; changed?: number; edited: boolean; verdict?: Verdict }): void {
  tables = message.tables;
  latest = tables.at(-1);
  $("reset").hidden = !message.edited;
  $("csv").hidden = !latest;
  const first = latest && suggest(latest);
  document.querySelector<HTMLElement>(".views")!.hidden = !first;
  if (first) {
    $<HTMLSelectElement>("kind").value = first.kind;
    chooseAxes();
    $<HTMLSelectElement>("axis-x").value = String(first.x);
    $<HTMLSelectElement>("axis-y").value = String(first.y);
  } else view = "table";
  status.textContent = latest ? `${latest.total.toLocaleString("ja-JP")}行` : "";
  note = message.changed ? `${message.changed.toLocaleString("ja-JP")}行を書きかえました。` : !latest && message.edited ? "実行できました。" : "";
  if (!latest && !note && message.changed !== undefined) note = "実行する文がありません。";
  render();
  output.scrollTop = 0;
}

function showVerdict(verdict: Verdict, box = $("verdict")): void {
  box.className = verdict.ok ? "verdict good" : "verdict not";
  box.replaceChildren(element("strong", "", verdict.ok ? "クリア！" : "もう少し"));
  if (verdict.ok) {
    done.add(task!.id);
    store("localStorage", "done", [...done].join(","));
    showTask();
    box.append(task!.found);
    const next = TASKS[TASKS.indexOf(task!) + 1];
    box.append(button("run", "理由を書く", writeWhy));
    box.append(button("plain", next ? "次の課題へ" : "自由に書く", () => go(next ?? null)));
  } else box.append(verdict.reason);
  box.hidden = false;
}

/** 左の課題の欄に出した、理由を書く所へ移る */
function writeWhy(): void {
  tab("task");
  const area = document.querySelector<HTMLTextAreaElement>("#task .why textarea");
  area?.scrollIntoView({ block: "center" });
  area?.focus({ preventScroll: true });
}

// ---- 表を分ける課題 ----

function choiceOf(id: string, design: Design): Choice {
  try {
    const saved = JSON.parse(read("sessionStorage", `design:${id}`) ?? "null") as Choice | null;
    if (saved && design.tables.every((table) => Array.isArray(saved[table.name]))) return saved;
  } catch {
    // こわれた記録は使わない
  }
  return emptyChoice(design);
}

function showDesign(): void {
  const design = task?.design;
  $("design").hidden = !design;
  $("edit").hidden = $("result").hidden = Boolean(design);
  $("design-verdict").hidden = true;
  if (!task || !design) return;
  const { id } = task;
  const name = nameOf(task);
  let choice = choiceOf(id, design);
  const draw = () => drawDesign($("design-body"), design, choice, () => {
    store("sessionStorage", `design:${id}`, JSON.stringify(choice));
    $("design-verdict").hidden = true;
  });
  $("design-reset").onclick = () => {
    choice = emptyChoice(design);
    store("sessionStorage", `design:${id}`, JSON.stringify(choice));
    $("design-verdict").hidden = true;
    draw();
  };
  $("design-check").onclick = () => {
    const verdict = check(design, choice);
    notes.judged(id, name, describe(design, choice), verdict.ok);
    showVerdict(verdict, $("design-verdict"));
  };
  draw();
}

function showError(message: string): void {
  const known = TABLES.map((table) => table.name);
  const columns = [...new Set(TABLES.flatMap((table) => table.columns.map((column) => column.name)))];
  // 課題だけの表は、名前をまちがえたときの候補に入れておく
  if (task?.setup) {
    known.push("貸出ノート", "生徒", "本", "貸出");
    columns.push("貸出番号", "貸出日", "生徒番号", "生徒名", "組", "本番号", "書名", "著者");
  }
  const problem = explain(message, sent, known, columns, VALUES);
  const at = problem.at && sent === code() ? problem.at : null;
  const box = element("div", "problem", element("p", "where", at ? `${editor.state.doc.lineAt(at.from).number}行目でエラー` : "エラー"));
  if (problem.text) box.append(element("p", "", problem.text));
  const details = element("details", "", element("summary", "", "英語のメッセージ"), element("pre", "", message));
  details.open = !problem.text;
  box.append(details);
  output.append(box);
  if (at) editor.dispatch({ effects: mark.of(at) });
}

// ---- SQLの実行（止められるように別スレッドで動かす） ----

let assets: { script: string; wasm: ArrayBuffer; data: ArrayBuffer } | undefined;
let worker: Worker | undefined;
let ready = false;
let running = false;
let sent = "";
/** いま判定している課題 */
let judging: Task | null = null;

async function unpack(id: string): Promise<ArrayBuffer> {
  const holder = $(id);
  const bytes = Uint8Array.from(atob(holder.textContent!), (char) => char.charCodeAt(0));
  holder.remove();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

const send = (message: ToWorker) => worker!.postMessage(message);

function update(): void {
  $<HTMLButtonElement>("run").disabled = !ready;
  $("run").hidden = running;
  $("stop").hidden = !running;
}

async function boot(): Promise<void> {
  ready = false;
  update();
  if (!assets) {
    const [script, wasm, data] = await Promise.all(["data-worker", "data-wasm", "data-db"].map(unpack));
    assets = { script: URL.createObjectURL(new Blob([script], { type: "text/javascript" })), wasm, data };
  }
  worker = new Worker(assets.script);
  worker.onmessage = (event: MessageEvent<FromWorker>) => receive(event.data);
  worker.onerror = (event) => broken(event.message);
  send({ type: "init", wasm: assets.wasm, data: assets.data });
}

function broken(message: string): void {
  running = ready = false;
  update();
  status.textContent = "SQLを動かせませんでした";
  output.replaceChildren(element("p", "", `ブラウザを新しい版に更新するか、ChromeかEdgeで開いてください。（${message}）`));
}

function receive(message: FromWorker): void {
  if (message.type === "failed") return broken(message.message);
  if (message.type === "ready") {
    ready = true;
    if (status.textContent === "準備しています…") status.textContent = "";
    return update();
  }
  if (message.type === "reset") {
    clearResult();
    $("reset").hidden = true;
    return toast("データを最初の状態に戻しました");
  }
  running = false;
  update();
  showResult(message);
  const verdict = message.type === "done" ? message.verdict : undefined;
  // 最初から書いてある文をそのまま動かしただけなら、ためした回数に入れない
  if (judging && sent.trim() && (verdict?.ok || sent !== judging.start)) notes.judged(judging.id, nameOf(judging), sent.trim(), verdict?.ok ?? false);
  if (message.type === "error") {
    status.textContent = "";
    showError(message.message);
  } else if (verdict) showVerdict(verdict);
}

function start(text?: string): void {
  if (!ready || running) return;
  $("toast").hidden = true;
  $("verdict").hidden = true;
  editor.dispatch({ effects: mark.of(null) });
  sent = text ?? code();
  running = true;
  update();
  status.textContent = "実行中";
  $("result").scrollIntoView({ block: "nearest" });
  judging = text === undefined ? task : null;
  const answer = text === undefined && task ? { sql: task.answer, also: task.also ?? [], ordered: task.ordered ?? false, check: task.check, setup: task.setup } : undefined;
  send({ type: "run", sql: sent, answer });
}

function stop(): void {
  worker?.terminate();
  running = false;
  clearResult();
  $("reset").hidden = true;
  status.textContent = "";
  output.replaceChildren(element("p", "", "停止しました。書きかえた表は、最初の状態に戻っています。"));
  boot().catch((error) => broken(String(error)));
}

// ---- ボタン ----

function download(name: string, type: string, text: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

/** 今回ためした課題と、自由に書いたSQLを、提出用の1枚にする */
function record(): void {
  const order = TASKS.map((item) => item.id);
  const parts: Part[] = notes.parts(order, "問", (id, entry) => ({ code: entry.work, codeTitle: TASKS.find((item) => item.id === id)?.design ? "自分の分け方" : "書いたSQL" }));
  const sheet = (parts[0].sheet = sheetOf(notes, order, parts, "問", (id) => TASKS.find((item) => item.id === id)!.level));
  const free = (read("sessionStorage", "code:free") ?? "").trim();
  if (free) parts.push({ title: "自由に書いたSQL", score: "", items: [], code: free, codeTitle: "書いたSQL", ask: ASKS.free, text: notes.get("free")?.why ?? "" });
  openRecord("SQLプレイグラウンド", "", parts, () => {
    notes.take(parts, order);
    keepSheet(notes, order, sheet);
    if (free) notes.write("free", "自由に書いたSQL", parts.at(-1)!.text);
    showTask();
  }, "教材にもどる");
}

function save(): void {
  download("query.sql", "application/sql", code());
}

$("run").onclick = () => start();
$("stop").onclick = stop;
$("save").onclick = save;
$("record").onclick = record;
$("reset").onclick = () => send({ type: "reset" });
$("new").onclick = () => {
  const before = code();
  clearResult();
  setCode("");
  toast("SQLと結果を消しました", before ? () => setCode(before) : undefined);
  editor.focus();
};
$("csv").onclick = () => {
  if (!latest) return;
  const cell = (value: unknown) => (value === null ? "" : /[",\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));
  // 先頭の目印は、Excelで開いたときに文字化けさせないため
  download("result.csv", "text/csv", "\ufeff" + [latest.columns, ...latest.rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n");
  if (latest.total > latest.rows.length) toast(`多すぎるので、はじめの${latest.rows.length}行だけ保存しました`);
};
$("view-table").onclick = () => ((view = "table"), render());
$("view-chart").onclick = () => ((view = "chart"), render());
$("kind").onchange = () => (chooseAxes(), render());
$("axis-x").onchange = $("axis-y").onchange = render;
let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => view === "chart" && render(), 150);
});

const fileInput = $<HTMLInputElement>("file");
$("open").onclick = () => fileInput.click();
fileInput.onchange = async () => {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  if (!file) return;
  const before = code();
  setCode(await file.text());
  toast(`${file.name} を開きました`, () => setCode(before));
};

let size = Number(read("localStorage", "size")) || 18;
function resize(change: number): void {
  size = Math.min(36, Math.max(12, size + change));
  document.documentElement.style.setProperty("--size", `${size}px`);
  editor.requestMeasure();
  if (change) store("localStorage", "size", String(size));
}
resize(0);
$("smaller").onclick = () => resize(-2);
$("larger").onclick = () => resize(2);

showTask();
showDesign();
showData();
tab("task");
boot().catch((error) => broken(String(error)));
