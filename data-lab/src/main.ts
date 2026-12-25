import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, keymap } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { erDiagram } from "../../sql-playground/src/er.ts";
import { type TableInfo, TABLES } from "../../sql-playground/src/schema.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { disk, keyed, mount } from "../../shared/save.ts";
import { keepSheet, sheetOf } from "../../shared/grade.ts";
import { Notes } from "../../shared/why.ts";
import { ASKS } from "./asks.ts";
import { explain } from "./errors.ts";
import { lookUp } from "./guide.ts";
import type { Assets, FromWorker, Grid, PyError, ToWorker } from "./protocol.ts";
import { darkTheme } from "./theme.ts";
import { FREE, type Theme, THEMES } from "./themes.ts";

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

// ---- 端末への保存（しくみは shared/save.ts） ----

const PREFIX = "data-lab:";
const read = (key: string): string | null => disk.read(PREFIX + key);
const store = (key: string, value: string): void => disk.write(PREFIX + key, value);

// ---- エディタ ----

const mark = StateEffect.define<{ line: number; className: string } | null>();
const marked = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) marks = Decoration.none;
    for (const effect of transaction.effects) {
      if (!effect.is(mark)) continue;
      const target = effect.value;
      marks = target && target.line <= transaction.state.doc.lines
        ? Decoration.set(Decoration.line({ class: target.className }).range(transaction.state.doc.line(target.line).from))
        : Decoration.none;
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const last = read("theme");
let theme: Theme | null = last === "free" ? null : (THEMES.find((item) => item.id === last) ?? THEMES[0]);
const place = () => theme?.id ?? "free";
const original = () => theme?.code ?? FREE;

const editor = new EditorView({
  parent: $("editor"),
  doc: read(`code:${place()}`) ?? original(),
  extensions: [
    Prec.highest(
      keymap.of([
        { key: "Mod-Enter", run: () => (start(), true) },
        { key: "Mod-s", run: () => (save(), true) },
      ]),
    ),
    basicSetup,
    keymap.of([indentWithTab]),
    python(),
    indentUnit.of("    "),
    darkTheme,
    marked,
    EditorView.contentAttributes.of({ "aria-label": "Pythonのコード" }),
    EditorView.updateListener.of((update) => {
      if (!update.docChanged) return;
      store(`code:${place()}`, editor.state.doc.toString());
      if (!$("guide-text").hidden) showGuide();
    }),
  ],
});

const code = () => editor.state.doc.toString();
const setCode = (text: string) =>
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text }, selection: { anchor: 0 }, scrollIntoView: true });

function insert(word: string): void {
  editor.dispatch(editor.state.replaceSelection(word));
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

// ---- テーマ ----

const notes = new Notes("data-lab:why", ASKS);
const titleOf = (item: Theme | null) => (item ? `${THEMES.indexOf(item) + 1}. ${item.title}` : "自由研究");

function go(next: Theme | null): void {
  if (running) stop();
  theme = next;
  store("theme", place());
  setCode(read(`code:${place()}`) ?? original());
  output.replaceChildren();
  showTheme();
  $("task").scrollTop = 0;
  $("guide-text").scrollTop = 0;
}

function showTheme(): void {
  const list = element("select");
  list.setAttribute("aria-label", "テーマを選ぶ");
  THEMES.forEach((item, i) => list.append(new Option(`${i + 1}. ${item.title}`, item.id)));
  list.append(new Option("自由研究", "free"));
  list.value = place();
  list.onchange = () => go(THEMES.find((item) => item.id === list.value) ?? null);
  const index = theme ? THEMES.indexOf(theme) : THEMES.length;
  const previous = button("plain", "←", () => go(THEMES[index - 1]));
  previous.setAttribute("aria-label", "前のテーマ");
  previous.disabled = index === 0;
  const next = button("plain", "→", () => go(THEMES[index + 1] ?? null));
  next.setAttribute("aria-label", "次のテーマ");
  next.disabled = !theme;
  const box = $("task");
  box.replaceChildren(element("div", "nav", previous, list, next));
  if (theme) {
    const tries = element("ul");
    theme.tries.forEach((text) => tries.append(element("li", "", text)));
    box.append(
      element("span", "kind", theme.kind),
      element("p", "ask", theme.question),
      element("p", "", theme.explain),
      element("h4", "", "書きかえて試す"),
      tries,
    );
  } else {
    box.append(
      element("p", "ask", "自分の問いを立てて、データで確かめよう。"),
      element("p", "", "まず問いの型を決めます。比べるなら棒グラフ、変化なら折れ線グラフ、内訳なら円グラフ、関係なら散布図です。"),
      element("p", "", "コードは、近いテーマから写して書きかえるのが近道です。自分で集めたCSVも「データ」から追加できます。"),
    );
  }
  box.append(notes.box(place(), titleOf(theme)));
  box.append(button("plain", "コードの解説を見る", () => tab("guide-text")), button("plain", "コードを最初に戻す", () => {
    const before = code();
    setCode(original());
    toast("コードを最初に戻しました", before === original() ? undefined : () => setCode(before));
  }));
}

// ---- 解説（いま書いてあるコードに出てくるものだけを出す） ----

function pointAt(line: number): void {
  editor.dispatch({
    effects: [mark.of({ line, className: "cm-tracedLine" }), EditorView.scrollIntoView(editor.state.doc.line(line).from, { y: "center" })],
  });
  $("edit").scrollIntoView({ block: "nearest" });
}

function showGuide(): void {
  const box = $("guide-text");
  const groups = lookUp(code());
  box.replaceChildren(element("p", "", "いまのコードに出てくるものの説明です。行の番号を押すと、コードのその行が光ります。"));
  for (const { title, items } of groups) {
    const list = element("dl");
    for (const { entry, lines } of items) {
      const where = element("span", "lines", ...lines.map((line) => button("line", `${line}行目`, () => pointAt(line))));
      list.append(element("dt", "", element("code", "", entry.name)), element("dd", "", entry.about, where));
    }
    box.append(element("h4", "", title), list);
  }
  if (!groups.length) box.append(element("p", "", "コードを書くと、ここに説明が出ます。"));
}

// ---- データ ----

const added = new Map<string, Uint8Array>();

/** 数の列の単位。ER図には列の名前だけを出すので、ここにまとめる */
const units = (table: TableInfo) =>
  element("p", "units", "単位：" + table.columns.filter((column) => column.unit).map((column) => `${column.name}（${column.unit}）`).join("、"));

function showData(): void {
  const box = $("data");
  box.replaceChildren(element("p", "", "opendata.sqlite の4つの表が「県名」でつながっています。名前を押すと、コードに入ります。"), ...erDiagram(insert));
  for (const table of TABLES) {
    box.append(element("article", "", element("h4", "", table.name), element("p", "", table.about), units(table)));
  }
  const files = element("ul");
  for (const name of added.keys()) files.append(element("li", "", button("word", name, () => insert(`pd.read_csv("${name}")`))));
  box.append(
    element("article", "",
      element("div", "top", element("h4", "", "自分のCSV"), button("plain", "追加", () => $("csv-file").click())),
      element("p", "", "ExcelやSQLプレイグラウンドで保存したCSVを使えます。この端末の中で読むだけで、どこにも送りません。"),
      files,
    ),
    element("article", "",
      element("h4", "", "データの出典"),
      element("p", "", "独立行政法人統計センター「教育用標準データセット（SSDSE）」の E-2026、B-2026、C-2026、F-2023v3 をもとに、列を選んで加工しました。実際の統計の値です。"),
    ),
  );
}

$<HTMLInputElement>("csv-file").onchange = async (event) => {
  const input = event.target as HTMLInputElement;
  const files = [...input.files!];
  input.value = "";
  for (const file of files) {
    let bytes = new Uint8Array(await file.arrayBuffer());
    // ExcelのCSVはShift_JISのことがあるので、UTF-8にそろえる
    try {
      new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      bytes = new TextEncoder().encode(new TextDecoder("shift_jis").decode(bytes));
    }
    added.set(file.name, bytes);
    if (ready) send({ type: "file", name: file.name, bytes });
  }
  showData();
  if (files.length) toast(`${files.map((file) => file.name).join("、")} を追加しました`);
};

const TABS = ["task", "guide-text", "data"] as const;
function tab(name: (typeof TABS)[number]): void {
  if (name === "guide-text") showGuide();
  for (const other of TABS) {
    $(other).hidden = other !== name;
    $(`tab-${other}`).setAttribute("aria-selected", String(other === name));
    $(`tab-${other}`).tabIndex = other === name ? 0 : -1;
  }
}
$("tab-task").onclick = () => tab("task");
$("tab-guide-text").onclick = () => tab("guide-text");
$("tab-data").onclick = () => tab("data");
document.querySelector<HTMLElement>(".tabs")!.onkeydown = (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const now = TABS.findIndex((name) => !$(name).hidden);
  const other = TABS[(now + (event.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
  tab(other);
  $(`tab-${other}`).focus();
};

// ---- 結果 ----

const append = (node: Node) => output.append(node);

function showText(text: string, err: boolean): void {
  const before = output.lastElementChild;
  if (before instanceof HTMLPreElement && before.classList.contains("err") === err) before.append(text);
  else append(element("pre", err ? "err" : "", text));
}

function showTable(table: Grid): void {
  const head = element("tr", "", element("th", "no", table.indexName));
  table.columns.forEach((name) => head.append(element("th", "", name)));
  const body = element("tbody");
  table.rows.forEach((row, r) => {
    const line = element("tr", "", element("td", "no", table.index[r]));
    row.forEach((value, c) => {
      const text = value === null ? "NaN" : typeof value === "number" && table.columns[c] !== "年" ? value.toLocaleString("ja-JP", { maximumFractionDigits: 3 }) : String(value);
      line.append(element("td", value === null ? "null" : typeof value === "number" ? "num" : "", text));
    });
    body.append(line);
  });
  append(element("table", "", element("thead", "", head), body));
  append(element("p", "", table.total > table.rows.length ? `全部で${table.total.toLocaleString("ja-JP")}行。はじめの${table.rows.length}行だけ表示しています。` : `${table.total}行`));
}

function showImage(png: string): void {
  const image = element("img");
  image.src = `data:image/png;base64,${png}`;
  image.alt = "グラフ";
  append(element("figure", "", image, button("plain", "画像を保存", () => {
    const link = element("a");
    link.href = image.src;
    link.download = "graph.png";
    link.click();
  })));
}

function showError(error: PyError): void {
  const box = element("div", "problem", element("p", "where", error.line ? `${error.line}行目でエラー` : "エラー"));
  const hint = explain(error);
  if (hint) box.append(element("p", "", hint));
  const details = element("details", "", element("summary", "", `${error.type}（英語のメッセージ）`), element("pre", "", error.traceback.trimEnd()));
  details.open = !hint;
  box.append(details);
  append(box);
  box.scrollIntoView({ block: "nearest" });
  if (error.line) editor.dispatch({ effects: mark.of({ line: error.line, className: "cm-wrongLine" }) });
}

// ---- Pythonの実行（止められるように別スレッドで動かす） ----

let loaded: { script: string; assets: Assets } | undefined;
let worker: Worker | undefined;
let ready = false;
let running = false;
/** 実行したときのコード */
let sent = "";
let clock = 0;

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
  if (!running) status.textContent = ready ? "" : "Pythonを準備しています（10秒ほど）…";
}

async function boot(): Promise<void> {
  ready = false;
  update();
  if (!loaded) {
    const [script, wasm, stdlib, packages, font, data] = await Promise.all(["worker", "wasm", "stdlib", "packages", "font", "db"].map((name) => unpack(`data-${name}`)));
    loaded = { script: URL.createObjectURL(new Blob([script], { type: "text/javascript" })), assets: { wasm, stdlib, packages, font, data } };
  }
  worker = new Worker(loaded.script);
  worker.onmessage = (event: MessageEvent<FromWorker>) => receive(event.data);
  worker.onerror = (event) => broken(event.message);
  send({ type: "init", assets: loaded.assets, files: [...added] });
}

function broken(message: string): void {
  finish();
  ready = false;
  update();
  status.textContent = "Pythonを動かせませんでした";
  append(element("p", "", `ブラウザを新しい版に更新するか、ChromeかEdgeで開いてください。（${message}）`));
}

function receive(message: FromWorker): void {
  switch (message.type) {
    case "ready":
      ready = true;
      // 準備の途中で追加されたCSVも、ここで届ける
      for (const [name, bytes] of added) send({ type: "file", name, bytes });
      return update();
    case "failed":
      return broken(message.message);
    case "out":
      return showText(message.text, message.err);
    case "table":
      return showTable(message.table);
    case "image":
      return showImage(message.png);
    case "flood":
      return halt("表示が多すぎるので止めました。繰り返しが終わらなくなっていないか確かめましょう。");
    case "done":
      finish();
      if (message.error) showError(message.error);
      else remember();
  }
}

function start(): void {
  if (!ready || running) return;
  $("toast").hidden = true;
  output.replaceChildren();
  editor.dispatch({ effects: mark.of(null) });
  running = true;
  update();
  status.textContent = "実行中";
  $("result").scrollIntoView({ block: "nearest" });
  const began = Date.now();
  clock = window.setInterval(() => (status.textContent = `実行中（${Math.floor((Date.now() - began) / 1000)}秒）`), 1000);
  sent = code();
  send({ type: "run", code: sent });
}

function finish(): void {
  clearInterval(clock);
  running = false;
  update();
}

function halt(message: string): void {
  worker?.terminate();
  finish();
  append(element("p", "", message));
  boot().catch((error) => broken(String(error)));
}

const stop = () => halt("停止しました");

// ---- 提出用の記録 ----

/** テーマごとの、最後にうまく動いたときのグラフ。大きいので、画面を開いている間だけ覚えておく */
const graphs = new Map<string, string>();
/** 記録にのせる結果の行数 */
const LINES = 12;

/** 実行した結果を、テーマごとに覚えておく */
function remember(): void {
  const texts = [...output.children].flatMap((node) => {
    if (node instanceof HTMLPreElement) return node.textContent!.trimEnd().split("\n");
    if (node instanceof HTMLTableElement) return [...node.rows].map((row) => [...row.cells].map((cell) => cell.textContent).join("　").trim());
    return [];
  });
  const text = texts.slice(0, LINES).join("\n") + (texts.length > LINES ? "\n（続きは省略）" : "");
  notes.judged(place(), titleOf(theme), JSON.stringify({ code: sent, text }), false);
  const image = [...output.querySelectorAll("img")].at(-1);
  if (image) graphs.set(place(), image.src);
  else graphs.delete(place());
}

/** 最初のコードにはない行だけを抜き出す */
function changed(text: string, first: string): string {
  const rest = first.split("\n").map((line) => line.trim());
  return text.split("\n").filter((line) => {
    const at = rest.indexOf(line.trim());
    if (at >= 0) rest.splice(at, 1);
    return at < 0 && line.trim();
  }).join("\n");
}

async function record(): Promise<void> {
  const ids: string[] = [];
  const parts: Part[] = [];
  for (const item of [...THEMES, null]) {
    const id = item?.id ?? "free";
    const entry = notes.get(id);
    if (!entry) continue;
    const { code: ran, text } = JSON.parse(entry.work || '{"code":"","text":""}') as { code: string; text: string };
    const own = changed(ran, item?.code ?? FREE);
    // 開いて実行しただけのテーマはのせない
    if (!own && !entry.why.trim()) continue;
    let image: HTMLImageElement | undefined;
    if (graphs.has(id)) {
      image = element("img");
      image.src = graphs.get(id)!;
      image.alt = "グラフ";
      await image.decode();
    }
    ids.push(id);
    parts.push({
      title: entry.title,
      score: [item?.question ? `問い：${item.question}` : "", entry.tries ? `${entry.tries}回実行した${own ? "" : "（コードは最初のまま）"}` : "まだ実行していない", text && `結果\n${text}`].filter(Boolean).join("\n"),
      items: [], ask: ASKS[id], text: entry.why, image,
      code: own ? (item ? own : ran.trim()) : undefined,
      codeTitle: item ? "自分で書きかえた行" : "書いたコード",
    });
  }
  const themes = [...parts];
  const sheet = sheetOf(notes, ids, themes, () => (themes.length ? `${themes.length}テーマやって、${themes.filter((part) => part.text.trim()).length}テーマの問いに答えた` : "まだ記録がない。コードを書きかえて実行するか、テーマの問いに答えると、ここに出る。"));
  parts.unshift({ title: "今回の結果", score: "", items: [], ask: "", text: "", sheet });
  openRecord("Pythonでデータ分析", "", parts, () => {
    ids.forEach((id, i) => notes.write(id, parts[i + 1].title, parts[i + 1].text));
    keepSheet(notes, ids, sheet);
    showTheme();
  }, "教材にもどる");
}

// ---- ボタン ----

function save(): void {
  const link = element("a");
  link.href = URL.createObjectURL(new Blob([code()], { type: "text/x-python" }));
  link.download = "main.py";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

$("run").onclick = start;
$("stop").onclick = stop;
$("save").onclick = save;
$("record").onclick = record;
$("clear").onclick = () => running || output.replaceChildren();
$("new").onclick = () => {
  const before = code();
  if (!running) output.replaceChildren();
  setCode("");
  toast("コードと結果を消しました", before ? () => setCode(before) : undefined);
  editor.focus();
};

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

let size = Number(read("size")) || 16;
function resize(change: number): void {
  size = Math.min(36, Math.max(12, size + change));
  document.documentElement.style.setProperty("--size", `${size}px`);
  editor.requestMeasure();
  if (change) store("size", String(size));
}
resize(0);
$("smaller").onclick = () => resize(-2);
$("larger").onclick = () => resize(2);

showTheme();
showData();
tab("task");
mount(keyed({ app: "data-lab", title: "Pythonでデータ分析", keys: (key) => key.startsWith(PREFIX) && key !== `${PREFIX}size` }), document.querySelector<HTMLElement>(".tools")!, (note) => document.querySelector("main")!.before(note));
boot().catch((error) => broken(String(error)));
