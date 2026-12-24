import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { h, save } from "../../shared/lab/lab.ts";
import { confetti, figure, icon, opening } from "../../shared/lab/stage.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { nejimaru } from "../../pc-adventure/src/chars.ts";
import { DONE, ICON, SCENE, YET } from "./art.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { cssProblem, htmlProblem, points, type Point } from "./check.ts";
import { PICTURES } from "./pictures.ts";
import { CSS as CSS0, CSS_PARTS, HTML as HTML0, HTML_PARTS, SAMPLE_CSS, SAMPLE_HTML } from "./template.ts";
import { darkTheme } from "./theme.ts";

const app = document.querySelector<HTMLElement>("#app")!, KEY = "web-studio";
interface Work { html: string; css: string; files: Record<string, { data: string; from: string }> }
let work: Work = { html: HTML0, css: CSS0, files: {} };
try { const old = JSON.parse(localStorage.getItem(KEY) ?? "null") as Work | null; if (old && typeof old.html === "string" && typeof old.css === "string" && old.files) work = old; } catch { /* 保存できない端末でも、そのまま使える */ }

// ---------- 組み立て
const escapeStyle = (s: string): string => s.replace(/<\/(style)/gi, "<\\/$1");
const urlOf = (name: string): string | undefined => PICTURES[name] ?? work.files[name]?.data;
/** 画像の名前を、中身のデータに置きかえる。題名などの文字には触らない */
function pageOf(w: Work): string {
  const doc = new DOMParser().parseFromString(w.html, "text/html");
  doc.querySelectorAll("script,iframe,object,embed").forEach((e) => e.remove());
  doc.querySelectorAll("img").forEach((i) => { const name = i.getAttribute("src") ?? "", url = urlOf(name); if (url) { i.setAttribute("src", url); i.dataset.file = name; } });
  doc.querySelectorAll("*").forEach((e) => [...e.attributes].filter((a) => a.name.startsWith("on")).forEach((a) => e.removeAttribute(a.name)));
  const title = (doc.querySelector("h1")?.textContent ?? "").trim() || "わたしのページ";
  const t = document.createElement("title"); t.textContent = title;
  return `<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n${t.outerHTML}\n<style>\n${escapeStyle(w.css)}</style>\n</head>\n<body>\n${doc.body.innerHTML.trim()}\n</body>\n</html>\n`;
}

const frame = h("iframe", { title: "できあがり", sandbox: "allow-same-origin" });
const problem = h("p", { class: "problem", role: "status", hidden: true });
const goals = h("div", { class: "goals" });
let timer = 0;
function render(): void {
  const bad = htmlProblem(work.html), badCss = cssProblem(work.css);
  problem.hidden = !bad && !badCss;
  problem.textContent = bad ? `HTML ${bad}` : badCss ? `CSS ${badCss}` : "";
  const y = frame.contentWindow?.scrollY ?? 0;
  frame.onload = () => {
    frame.contentWindow?.scrollTo(0, y);
    // 外のページは開けないので、押したことだけ知らせる。#で始まるページ内のリンクはそのまま動く
    frame.contentDocument?.addEventListener("click", (e) => {
      const to = (e.target as Element).closest("a")?.getAttribute("href");
      if (to && !to.startsWith("#")) { e.preventDefault(); toast(`リンク先は ${to} です。ここでは開かず、保存した作品で開けます。`); }
    });
    drawGoals();
  };
  frame.srcdoc = pageOf(work);
}
function changed(): void {
  clearTimeout(timer);
  timer = window.setTimeout(() => { render(); try { localStorage.setItem(KEY, JSON.stringify(work)); } catch { /* 画像が大きいと保存できないことがある。「保存」ボタンは使える */ } }, 350);
}
const cheered = new Set<string>();
let ready = false;
let now: { html: Point[]; css: Point[] } = { html: [], css: [] };
function drawGoals(): void {
  const doc = frame.contentDocument, view = frame.contentWindow;
  if (!doc?.body || !view) return;
  now = points(doc, view);
  const list = now[side];
  const count = list.filter((p) => p.done).length, all = count === list.length, bad = !problem.hidden;
  if (all && !bad && !cheered.has(side)) { cheered.add(side); if (ready) confetti(); }
  const talk = bad ? "むむ、どこかに抜けがござる。右の赤い文を見られよ。" : all ? "見事な腕前！ 目標は全部達成でござる。" : list.find((p) => !p.done)!.hint;
  goals.replaceChildren(h("div", { class: "master" }, figure(nejimaru(bad ? "think" : all ? "happy" : "normal")), h("p", {}, talk)),
    h("div", {}, h("b", {}, `${side === "html" ? "HTML（構造）" : "CSS（見た目）"}の目標 ${count} / ${list.length}`),
      h("ul", {}, ...list.map((p) => h("li", { class: p.done ? "done" : "" }, icon(p.done ? DONE : YET), h("span", {}, p.text))))));
}

// ---------- 書く所
let side: "html" | "css" = "html";
const hosts = { html: h("div", { class: "host" }), css: h("div", { class: "host" }) };
const make = (k: "html" | "css"): EditorView => new EditorView({ parent: hosts[k], state: stateOf(k) });
function stateOf(k: "html" | "css"): EditorState {
  return EditorState.create({ doc: work[k], extensions: [basicSetup, k === "html" ? html() : css(), darkTheme, EditorView.lineWrapping, EditorView.contentAttributes.of({ "aria-label": k === "html" ? "HTML" : "CSS" }),
    EditorView.updateListener.of((u) => { if (u.docChanged) { work[k] = u.state.doc.toString(); changed(); } })] });
}
const views = { html: make("html"), css: make("css") };
const reload = (): void => { (["html", "css"] as const).forEach((k) => views[k].setState(stateOf(k))); changed(); };
const insert = (text: string): void => {
  const v = views[side], at = v.state.selection.main, line = v.state.doc.lineAt(at.from);
  // 行の途中なら改行してから入れ、書きかけの行をこわさない
  const own = text.trim(), rest = line.text.trim() !== "", indent = side === "css" && !text.startsWith("\n") ? "  " : (line.text.match(/^\s*/)?.[0] ?? "");
  const body = own.split("\n").map((l) => (side === "css" && text.startsWith("\n") ? l : indent + l)).join("\n");
  const from = rest ? line.to : line.from, to = line.to, put = (rest ? "\n" : "") + body;
  v.dispatch({ changes: { from, to, insert: put }, selection: { anchor: from + put.length }, scrollIntoView: true });
  v.focus();
};
const parts = h("div", { class: "parts", role: "group", "aria-label": "部品を入れる" });
const tabButtons = (["html", "css"] as const).map((k) => h("button", { role: "tab", onclick: () => choose(k) }, k === "html" ? "HTML（構造）" : "CSS（見た目）"));
function choose(k: "html" | "css"): void {
  side = k;
  tabButtons.forEach((b, i) => b.setAttribute("aria-selected", String((i === 0) === (k === "html"))));
  hosts.html.hidden = k !== "html"; hosts.css.hidden = k !== "css";
  parts.replaceChildren(...(k === "html" ? HTML_PARTS : CSS_PARTS).map(([t, s]) => h("button", { onclick: () => insert(s) }, t)));
  drawGoals(); views[k].requestMeasure();
}

// ---------- 画像
const dialog = h("dialog");
const ORIGINS = ["自分で描いた・撮った", "自由に使ってよい素材（利用の決まりを読んだ）", "作った人や写っている人に許可をもらった"];
const picker = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async () => {
  const f = picker.files?.[0]; picker.value = "";
  if (!f) return;
  try {
    const bmp = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(bmp.width, bmp.height)), c = h("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const jpeg = f.type === "image/jpeg", stem = f.name.replace(/\.[^.]*$/, "").replace(/[^\w\-ぁ-んァ-ヶ一-龠]/g, "") || "image";
    let name = `${stem}.${jpeg ? "jpg" : "png"}`;
    for (let i = 2; urlOf(name); i++) name = `${stem}${i}.${jpeg ? "jpg" : "png"}`;
    work.files[name] = { data: c.toDataURL(jpeg ? "image/jpeg" : "image/png", .85), from: origin.value + (source.value.trim() ? `（${source.value.trim()}）` : "") };
    dialog.close(); choose("html"); insert(`<img src="${name}" alt="絵の説明">`); source.value = "";
  } catch { warn.textContent = "この画像は開けませんでした。PNGかJPEGを選んでください。"; }
} });
const origin = h("select", { class: "field", id: "origin" }, h("option", { value: "" }, "選んでください"), ...ORIGINS.map((o) => h("option", {}, o)));
const source = h("input", { class: "field", id: "source", maxlength: 60, placeholder: "例 ○○素材サイト、写真部のソラさん" });
const warn = h("p", { role: "status", class: "warn" }), mine = h("ul");
function openPictures(): void {
  warn.textContent = "";
  mine.replaceChildren(...Object.entries(work.files).map(([n, f]) => h("li", {}, h("button", { class: "btn", onclick: () => { dialog.close(); choose("html"); insert(`<img src="${n}" alt="絵の説明">`); } }, n), ` ${f.from} `, h("button", { class: "del", onclick: () => { delete work.files[n]; changed(); openPictures(); } }, "消す"))));
  if (!dialog.open) dialog.showModal();
}
dialog.append(h("h2", {}, "画像を入れる"), h("h3", {}, "自由に使える絵"),
  h("div", { class: "pics" }, ...Object.entries(PICTURES).map(([n, u]) => h("button", { onclick: () => { dialog.close(); choose("html"); insert(`<img src="${n}" alt="絵の説明">`); } }, h("img", { src: u, alt: "" }), n))),
  h("h3", {}, "自分の画像"), h("p", { class: "sub" }, "ネットで見つけた推しの写真や公式の絵は、許可なく使えません。だれの画像かを選んでから入れます。"),
  h("p", {}, h("label", { for: "origin" }, "この画像は "), origin), h("p", {}, h("label", { for: "source" }, "出典・許可をくれた人 "), source),
  h("div", { class: "row" }, h("button", { class: "btn main", onclick: () => { if (!origin.value) { warn.textContent = "だれの画像かを選んでください。"; origin.focus(); return; } picker.click(); } }, "画像を選ぶ"), h("button", { class: "btn", onclick: () => dialog.close() }, "とじる")), picker, warn, mine);

// ---------- 保存と提出
const title = (): string => (frame.contentDocument?.querySelector("h1")?.textContent ?? "").trim() || "わたしのページ";
const opener = h("input", { type: "file", accept: ".html,.htm", hidden: true, onchange: async () => {
  const f = opener.files?.[0]; opener.value = "";
  if (!f) return;
  const doc = new DOMParser().parseFromString(await f.text(), "text/html"), files: Work["files"] = {};
  const memo = JSON.parse(doc.querySelector("meta[name=web-studio]")?.getAttribute("content") ?? "null") as { html: string; from: Record<string, string> } | null;
  doc.querySelectorAll<HTMLImageElement>("img[data-file]").forEach((i) => { const n = i.dataset.file!; if (!PICTURES[n]) files[n] = { data: i.getAttribute("src")!, from: memo?.from[n] ?? "" }; });
  const before = work;
  work = { html: memo?.html ?? `${doc.body.innerHTML.trim()}\n`, css: (doc.querySelector("style")?.textContent ?? "").replace(/^\n/, ""), files };
  reload(); toast("作品を開きました。", () => { work = before; reload(); });
} });
function exportPage(): void {
  const m = document.createElement("meta");
  m.name = "web-studio"; m.content = JSON.stringify({ html: work.html, from: Object.fromEntries(Object.entries(work.files).map(([n, f]) => [n, f.from])) });
  save(`${title().replace(/[\\/:*?"<>|]/g, "")}.html`, new Blob([pageOf(work).replace("<title>", () => `${m.outerHTML}\n<title>`)], { type: "text/html" }));
  toast("「ダウンロード」に保存しました。このファイルは、そのままブラウザで開けます。");
}
const bar = h("div", { id: "toast", role: "status", hidden: true });
let gone = 0;
function toast(text: string, undo?: () => void): void {
  bar.replaceChildren(h("span", {}, text), ...(undo ? [h("button", { onclick: () => { undo(); bar.hidden = true; } }, "元に戻す")] : []));
  bar.hidden = false; clearTimeout(gone); gone = window.setTimeout(() => { bar.hidden = true; }, 9000);
}
const swap = (a: string, b: string, text: string): void => { const before = work; work = { html: a, css: b, files: before.files }; reload(); toast(text, () => { work = before; reload(); }); };

const PEERS = ["デザイン原則の活用", "情報の構造化", "伝わりやすさ"];
const review: Part[] = [
  { title: "自分の作品", score: "", items: [], ask: "だれに向けて作ったか。そのために工夫した所を書こう。", text: "" },
  { title: "友だちの作品を見て", score: `見る所：${PEERS.join("、")}`, items: [], ask: "だれの作品の、どこがよかったか。もっとよくする案を1つ書こう。", text: "" },
  { title: "もらった意見から", score: "", items: [], ask: "友だちの意見を受けて、どこをどう直したか。", text: "" },
];
function submit(): void {
  const done = (l: Point[]): string => `${l.filter((p) => p.done).length} / ${l.length}`;
  const used = Object.entries(work.files).filter(([n]) => work.html.includes(n)).map(([n, f]) => `${n}：${f.from}`);
  review[0].score = `題名：${title()}\n目標の達成 HTML ${done(now.html)}　CSS ${done(now.css)}\n使った自分の画像 ${used.length ? `\n${used.join("\n")}` : "なし"}`;
  openRecord("Webページ工房", "", review, undefined, "教材にもどる");
}

document.querySelector("#tools")!.append(
  h("button", { onclick: openPictures }, icon(ICON.picture), "画像"),
  h("button", { onclick: () => swap(HTML0, CSS0, "ひな形に戻しました。") }, icon(ICON.blank), "ひな形"),
  h("button", { onclick: () => swap(SAMPLE_HTML, SAMPLE_CSS, "見本を開きました。") }, icon(ICON.sample), "見本"),
  h("button", { onclick: () => opener.click() }, icon(ICON.open), "開く"), opener,
  h("button", { onclick: exportPage }, icon(ICON.save), "作品を保存"),
  h("button", { onclick: submit }, icon(ICON.send), "ふり返りを提出"));
const pane = h("section", { class: "out", "aria-label": "できあがり" });
const phone = h("button", { "aria-pressed": "false", onclick: () => { const on = pane.classList.toggle("phone"); phone.setAttribute("aria-pressed", String(on)); } }, "スマホの幅で見る");
pane.append(h("div", { class: "bar" }, h("span", { class: "dots", "aria-hidden": "true" }, h("i"), h("i"), h("i")), h("h2", {}, "できあがり"), phone), problem, h("div", { class: "stage" }, frame));
app.append(h("section", { class: "write", "aria-label": "書く所" }, h("div", { class: "bar", role: "tablist" }, ...tabButtons), parts, hosts.html, hosts.css, goals), pane);
document.body.append(dialog, bar);
choose("html"); render();
setTimeout(() => { ready = true; }, 1200);
opening({ title: "Webページ|工房", copy: "HTMLで組み立て、CSSでかざる。自分のページを1枚つくろう。", scene: SCENE, cast: [girl("happy"), nejimaru("proud"), sora("happy")] });
