import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, keymap } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { openRecord } from "../../shared/record.ts";
import { Notes } from "../../shared/why.ts";
import { ASKS } from "./asks.ts";
import { Challenge, type Verdict } from "./challenge.ts";
import { explain } from "./errors.ts";
import type { FromWorker, JudgeTest, MeasureResult, PyError, ToWorker } from "./protocol.ts";
import { SAMPLES } from "./samples.ts";
import { Measure } from "./measure.ts";
import { Race, type RaceKind } from "./race.ts";
import { TASKS, type Task } from "./tasks.ts";
import { darkTheme } from "./theme.ts";
import { TraceTable } from "./trace.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const runButton = $<HTMLButtonElement>("run");
const judgeButton = $<HTMLButtonElement>("judge");
const stopButton = $<HTMLButtonElement>("stop");
const consoleBox = $("console");
const status = $("status");

// ---- 端末への保存（使えない設定の端末でも止まらないようにする） ----

const KEY = "python-playground:code";
const SIZE_KEY = "python-playground:size";

function read(storage: "localStorage" | "sessionStorage", key: string): string | null {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
}

function store(storage: "localStorage" | "sessionStorage", key: string, value: string): void {
  try {
    window[storage].setItem(key, value);
  } catch {
    // 保存できない端末では、保存なしで使う
  }
}

// ---- エディタ ----

const markLine = StateEffect.define<{ line: number; className: string } | null>();
const markedLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) marks = Decoration.none;
    for (const effect of transaction.effects) {
      if (!effect.is(markLine)) continue;
      const mark = effect.value;
      marks =
        mark === null || mark.line > transaction.state.doc.lines
          ? Decoration.none
          : Decoration.set(
              Decoration.line({ class: mark.className }).range(transaction.state.doc.line(mark.line).from),
            );
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const notes = new Notes("python-playground:why", ASKS);
const challenge = new Challenge(
  (task) => openTask(task),
  (kind) => openLab(kind),
  (task) => openLab("mine", task),
  notes,
);
/** 課題を開いている間、ふだんのコードをとっておく */
let freeCode = "";

const draft = read("sessionStorage", KEY);
const previous = read("localStorage", KEY);

const editor = new EditorView({
  parent: $("editor"),
  doc: draft ?? SAMPLES[0].code,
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
    markedLine,
    EditorView.contentAttributes.of({ "aria-label": "Pythonのコード" }),
    EditorView.updateListener.of((update) => {
      if (!update.docChanged) return;
      const code = editor.state.doc.toString();
      if (switching) return;
      if (challenge.current) {
        challenge.keep(code);
        return;
      }
      store("sessionStorage", KEY, code);
      store("localStorage", KEY, code);
      $("restore").hidden = true;
    }),
  ],
});

/** 課題とふだんのコードを切りかえる間は、書きかけとして保存しない */
let switching = false;
function setCode(code: string): void {
  switching = true;
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code }, selection: { anchor: 0 } });
  switching = false;
}

function replaceCode(code: string, message: string): void {
  const before = editor.state.doc.toString();
  const put = (text: string) =>
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text }, selection: { anchor: 0 } });
  put(code);
  toast(message, before === code ? undefined : () => put(before));
}

let toastTimer = 0;
function toast(message: string, undo?: () => void): void {
  const box = $("toast");
  const button = box.querySelector("button")!;
  box.querySelector("span")!.textContent = message;
  button.hidden = !undo;
  button.onclick = () => {
    undo?.();
    box.hidden = true;
  };
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (box.hidden = true), undo ? 10_000 : 4_000);
}

// ---- 実行結果 ----

function append(node: Node): void {
  const atEnd = consoleBox.scrollHeight - consoleBox.scrollTop - consoleBox.clientHeight < 60;
  consoleBox.append(node);
  if (atEnd) consoleBox.scrollTop = consoleBox.scrollHeight;
}

function element(tag: string, className: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function showError(error: PyError): void {
  const box = element("div", "problem", "");
  box.append(element("p", "where", error.line ? `${error.line}行目でエラー` : "エラー"));
  const hint = explain(error);
  if (hint) box.append(element("p", "", hint));
  const details = document.createElement("details");
  details.open = !hint;
  details.append(element("summary", "", `${error.type}（英語のメッセージ）`), element("pre", "", error.traceback.trimEnd()));
  box.append(details);
  append(box);
  consoleBox.scrollTop = consoleBox.scrollHeight;
  if (error.line) pointAt(error.line, "cm-wrongLine");
}

function pointAt(line: number, className: string): void {
  if (line > editor.state.doc.lines) return;
  editor.dispatch({
    effects: [markLine.of({ line, className }), EditorView.scrollIntoView(editor.state.doc.line(line).from)],
  });
}

const trace = new TraceTable($("trace-table"), (line) => pointAt(line, "cm-tracedLine"));

function askInput(send: (value: string) => void): void {
  const form = document.createElement("form");
  const input = document.createElement("input");
  input.setAttribute("aria-label", "入力");
  input.autocomplete = "off";
  input.autocapitalize = "off";
  input.spellcheck = false;
  form.append(input);
  form.onsubmit = (event) => {
    event.preventDefault();
    form.replaceWith(element("span", "typed", input.value + "\n"));
    consoleBox.focus({ preventScroll: true });
    send(input.value);
  };
  append(form);
  consoleBox.scrollTop = consoleBox.scrollHeight;
  input.focus();
}

// ---- Pythonの実行（止められるように別スレッドで動かす） ----

interface Program {
  code: string;
  inputs: string[];
  seed: number;
}

let assets: { script: string; wasm: ArrayBuffer; stdlib: ArrayBuffer } | undefined;
let worker: Worker | undefined;
let ready = false;
let program: Program | null = null;
let judging: { code: string; verdicts: Verdict[]; timer: number } | null = null;
/** 実行中に表示された文字。課題のイラストに出す */
let printed = "";
let clock = 0;

async function unpack(id: string): Promise<ArrayBuffer> {
  const holder = $(id);
  const bytes = Uint8Array.from(atob(holder.textContent!), (char) => char.charCodeAt(0));
  holder.remove();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

const send = (message: ToWorker) => worker!.postMessage(message);

async function boot(): Promise<void> {
  ready = false;
  update();
  if (!assets) {
    const [script, wasm, stdlib] = await Promise.all(["data-worker", "data-wasm", "data-stdlib"].map(unpack));
    assets = { script: URL.createObjectURL(new Blob([script], { type: "text/javascript" })), wasm, stdlib };
  }
  worker = new Worker(assets.script);
  worker.onmessage = (event: MessageEvent<FromWorker>) => receive(event.data);
  worker.onerror = (event) => broken(event.message);
  send({ type: "init", wasm: assets.wasm, stdlib: assets.stdlib });
}

function broken(message: string): void {
  finish();
  ready = false;
  update();
  status.textContent = "Pythonを動かせませんでした";
  append(element("p", "note", `ブラウザを新しい版に更新するか、ChromeかEdgeで開いてください。（${message}）`));
}

let version = "";
function update(): void {
  runButton.disabled = !ready;
  judgeButton.disabled = !ready || program !== null || judging !== null;
  runButton.disabled ||= judging !== null;
  runButton.hidden = program !== null;
  stopButton.hidden = program === null;
  if (judging) status.textContent = "判定中";
  else if (!program) status.textContent = ready ? `Python ${version}` : "Pythonを準備しています…";
}

function receive(message: FromWorker): void {
  switch (message.type) {
    case "ready":
      ready = true;
      version = message.version;
      update();
      waiting?.();
      waiting = undefined;
      break;
    case "failed":
      broken(message.message);
      break;
    case "out":
      if (!message.err) printed += message.text;
      append(message.err ? element("span", "err", message.text) : document.createTextNode(message.text));
      break;
    case "trace":
      trace.add(message.row);
      break;
    case "traceFull":
      trace.full();
      break;
    case "input": {
      const current = program;
      if (!current) break;
      status.textContent = "入力を待っています";
      trace.showLatest();
      askInput((value) => {
        if (program !== current) return;
        status.textContent = "実行中";
        if (message.replay) {
          current.inputs.push(value);
          trace.reset(current.code);
          send({ type: "run", ...current, skip: message.emitted });
        } else {
          send({ type: "input", value });
        }
      });
      break;
    }
    case "flood":
      halt("表示が多すぎるので止めました。繰り返しが終わらなくなっていないか確かめましょう。");
      break;
    case "done":
      finish();
      trace.finish();
      challenge.draw(printed);
      if (message.error) showError(message.error);
      break;
    case "measured":
      measured?.(message.result);
      break;
    case "judged":
      if (judging) judged(message.result);
      break;
  }
}

function start(): void {
  if (!ready || program || judging) return;
  printed = "";
  $("toast").hidden = true;
  consoleBox.replaceChildren();
  editor.dispatch({ effects: markLine.of(null) });
  program = { code: editor.state.doc.toString(), inputs: [], seed: Math.floor(Math.random() * 2 ** 31) };
  trace.reset(program.code);
  update();
  status.textContent = "実行中";
  $("result").scrollIntoView({ block: "nearest" });
  const began = Date.now();
  clock = window.setInterval(() => {
    if (status.textContent!.startsWith("実行中")) {
      status.textContent = `実行中（${Math.floor((Date.now() - began) / 1000)}秒）`;
    }
  }, 1000);
  send({ type: "run", ...program, skip: 0 });
}

function finish(): void {
  clearInterval(clock);
  program = null;
  consoleBox.querySelector("form")?.replaceWith("\n");
  update();
}

function halt(message: string): void {
  worker?.terminate();
  finish();
  trace.finish();
  append(element("p", "note", message));
  consoleBox.scrollTop = consoleBox.scrollHeight;
  boot().catch((error) => broken(String(error)));
}

// ---- 課題 ----

function openTask(task: Task | null): void {
  if (program) halt("停止しました");
  if (judging) stopJudging();
  if (!challenge.current) freeCode = editor.state.doc.toString();
  challenge.show(task);
  setCode(task ? challenge.code(task) : freeCode);
  editor.dispatch({ effects: markLine.of(null) });
  consoleBox.replaceChildren();
  trace.clear();
  $("toast").hidden = true;
  $("restore").hidden = true;
  document.querySelector("main")!.scrollTop = 0;
  history.replaceState(null, "", task ? `#task=${task.id}` : location.pathname + location.search);
}

function startJudge(): void {
  if (!ready || program || judging || !challenge.current) return;
  consoleBox.replaceChildren();
  trace.clear();
  editor.dispatch({ effects: markLine.of(null) });
  judging = { code: editor.state.doc.toString(), verdicts: [], timer: 0 };
  update();
  judgeNext();
}

function judgeNext(): void {
  const tests = challenge.current!.tests;
  const { inputs, given, call } = tests[judging!.verdicts.length];
  judging!.timer = window.setTimeout(() => {
    judging!.verdicts.push("timeout");
    worker?.terminate();
    showVerdicts();
    boot().catch((error) => broken(String(error)));
  }, 5000);
  send({ type: "judge", code: judging!.code, test: { inputs, given, call } });
}

function judged(result: Verdict): void {
  clearTimeout(judging!.timer);
  judging!.verdicts.push(result);
  // エラーは、次を調べても同じことが多いので、そこで止めて見せる
  const stop = result !== "timeout" && result.error !== null;
  if (stop || judging!.verdicts.length === challenge.current!.tests.length) showVerdicts();
  else judgeNext();
}

function showVerdicts(): void {
  const { verdicts, code } = judging!;
  stopJudging();
  append(challenge.report(verdicts, code));
  consoleBox.scrollTop = 0;
  $("result").scrollIntoView({ block: "nearest" });
  const last = verdicts.at(-1)!;
  if (last !== "timeout" && last.error?.line) pointAt(last.error.line, "cm-wrongLine");
  const first = verdicts[0];
  if (first !== "timeout") challenge.draw(first.output);
}

function stopJudging(): void {
  clearTimeout(judging?.timer);
  judging = null;
  update();
}

// ---- 計算量をくらべる ----

const lab = $<HTMLDialogElement>("lab");
const race = new Race();
let measured: ((result: MeasureResult) => void) | undefined;
/** 回数を調べる課題と、そのときのコード */
let subject: { task: Task; code: string } | null = null;

const measure = new Measure($("measure"), (code, test: JudgeTest) => {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      measured = undefined;
      restart();
      resolve("timeout");
    }, 20_000);
    measured = (result) => {
      clearTimeout(timer);
      measured = undefined;
      resolve(result);
    };
    send({ type: "measure", code, test });
  });
});

function restart(): void {
  worker?.terminate();
  boot().catch((error) => broken(String(error)));
}

function openLab(kind: RaceKind | "mine", task?: Task): void {
  if (task) {
    if (!ready || program || judging) return;
    subject = { task, code: editor.state.doc.toString() };
  }
  if (measure.cancel()) {
    measured = undefined;
    restart();
  }
  race.stop();
  if (!lab.open) lab.showModal();
  for (const button of lab.querySelectorAll<HTMLButtonElement>("[data-lab]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lab === kind));
    if (button.dataset.lab === "mine") button.hidden = !subject;
  }
  $("race").hidden = kind === "mine";
  $("measure").hidden = kind !== "mine";
  if (kind === "mine") whenReady(() => measure.show(subject!.task, subject!.code));
  else race.show(kind);
}

/** Pythonを立ち上げ直している間は、待ってから始める */
let waiting: (() => void) | undefined;
function whenReady(action: () => void): void {
  waiting = undefined;
  if (ready) action();
  else waiting = action;
}

for (const button of lab.querySelectorAll<HTMLButtonElement>("[data-lab]")) {
  button.onclick = () => openLab(button.dataset.lab as RaceKind | "mine");
}
$("lab-close").onclick = () => lab.close();
lab.onclose = () => {
  race.stop();
  waiting = undefined;
  subject = null;
  if (measure.cancel()) {
    measured = undefined;
    restart();
  }
  if (location.hash.startsWith("#race=")) history.replaceState(null, "", location.pathname + location.search);
};

judgeButton.onclick = startJudge;
$("task-close").onclick = () => openTask(null);

// ---- ボタン ----

/** 今回判定した課題と、自由に書いたコードを、提出用の1枚にする */
function record(): void {
  if (program) halt("停止しました");
  const order = TASKS.map((task) => task.id);
  const parts = notes.parts(order, "問");
  const free = (challenge.current ? freeCode : editor.state.doc.toString()).trim();
  const own = free !== "" && SAMPLES.every((sample) => sample.code.trim() !== free);
  if (own) parts.push({ title: "自由に書いたコード", score: "", items: [], code: free, ask: ASKS.free, text: notes.get("free")?.why ?? "" });
  openRecord("Pythonプレイグラウンド", "", parts, () => {
    notes.take(parts, order);
    if (own) notes.write("free", "自由に書いたコード", parts.at(-1)!.text);
    // 結果の欄に出ている、理由を書く所にも、書き直した文を入れる
    for (const area of document.querySelectorAll<HTMLTextAreaElement>(".why textarea")) area.value = notes.get(area.id.slice(4))?.why ?? "";
  }, "教材にもどる");
}

function save(): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([editor.state.doc.toString()], { type: "text/x-python" }));
  link.download = "main.py";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

runButton.onclick = start;
stopButton.onclick = () => halt("停止しました");
$("clear").onclick = () => {
  if (!program) consoleBox.replaceChildren();
};
$("new").onclick = () => {
  if (program) halt("停止しました");
  if (judging) return;
  consoleBox.replaceChildren();
  trace.clear();
  const task = challenge.current;
  if (task) replaceCode(task.starter, "コードを最初の状態に戻しました");
  else replaceCode("", "コードと実行結果を消しました");
  challenge.draw("");
  editor.focus();
};
$("save").onclick = save;
$("record").onclick = record;

const fileInput = $<HTMLInputElement>("file");
$("open").onclick = () => fileInput.click();
fileInput.onchange = async () => {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  if (file && challenge.current) openTask(null);
  if (file) replaceCode(await file.text(), `${file.name} を開きました`);
};

const samples = $<HTMLSelectElement>("samples");
SAMPLES.forEach((sample, index) => samples.add(new Option(`${sample.title}（${sample.topic}）`, String(index))));
samples.onchange = () => {
  const sample = SAMPLES[Number(samples.value)];
  samples.value = "";
  if (challenge.current) openTask(null);
  replaceCode(sample.code, `見本「${sample.title}」を開きました`);
};

let size = Number(read("localStorage", SIZE_KEY)) || 18;
function resize(change: number): void {
  size = Math.min(36, Math.max(12, size + change));
  document.documentElement.style.setProperty("--size", `${size}px`);
  editor.requestMeasure();
  if (change) store("localStorage", SIZE_KEY, String(size));
}
resize(0);
$("smaller").onclick = () => resize(-2);
$("larger").onclick = () => resize(2);

// 共用の端末で前の人のコードがいきなり出ないよう、開くかどうかを選べるようにする
if (draft === null && previous && previous !== SAMPLES[0].code) {
  $("restore").hidden = false;
  $("restore-open").onclick = () => replaceCode(previous, "前のコードを開きました");
  $("restore-delete").onclick = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // 消すものがない
    }
    $("restore").hidden = true;
  };
}

// アドレスの後ろに #task=menu のように付けると、その課題が開く。#race=search と #race=sort は競争アニメーション
function openFromAddress(): void {
  const kind = location.hash.match(/^#race=(search|sort)$/)?.[1];
  if (kind) return openLab(kind as RaceKind);
  const id = location.hash.match(/^#task=(\w+)$/)?.[1];
  const task = TASKS.find((candidate) => candidate.id === id);
  if (task && task !== challenge.current) openTask(task);
}
window.addEventListener("hashchange", openFromAddress);
openFromAddress();

boot().catch((error) => broken(String(error)));
