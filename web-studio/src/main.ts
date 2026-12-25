import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { art, h, save } from "../../shared/lab/lab.ts";
import { ART } from "./art.ts";
import { Challenge, type Code, keep, kept, starter } from "./challenge.ts";
import { type Page, type Task, TASKS } from "./tasks.ts";
import { disk, keyed, memoAt, mount, strings } from "../../shared/save.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { cssProblem, htmlProblem, points, type Point } from "./check.ts";
import { PICTURES } from "./pictures.ts";
import { CSS as CSS0, CSS_PARTS, HTML as HTML0, HTML_PARTS, SAMPLE_CSS, SAMPLE_HTML } from "./template.ts";
import { darkTheme } from "./theme.ts";

const app = document.querySelector<HTMLElement>("#app")!, KEY = "web-studio";
interface Work { html: string; css: string; files: Record<string, { data: string; from: string }> }
let work: Work = { html: HTML0, css: CSS0, files: {} };
const old = disk.json(KEY) as Work | null;
if (typeof old?.html === "string" && typeof old.css === "string" && old.files && typeof old.files === "object") work = { html: old.html, css: old.css, files: Object.fromEntries(Object.entries(old.files).filter(([, f]) => typeof f?.data === "string" && f.data.startsWith("data:image/") && typeof f.from === "string")) };

/** 開いている課題。null なら自分の作品。自分の画像（files）は両方で使う */
let task: Task | null = null;
let free: Work = work;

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
const goals = h("div", { class: "goals", id: "goals", role: "tabpanel", "aria-labelledby": "tab-goals", tabindex: 0 });
/** 課題を調べるための、画面の外のページ。見ている画面の広さに左右されない */
const probes = [800, 390].map((w) => h("iframe", { class: "probe", sandbox: "allow-same-origin", tabindex: -1, "aria-hidden": "true", title: "確認用", style: `width:${w}px` }));
let timer = 0, broken = false;
function inspect(t: Task): void {
  let left = probes.length;
  probes.forEach((f) => { f.onload = () => {
    if (--left || task !== t) return;
    const [a, b] = probes;
    if (!a.contentDocument?.body || !b.contentDocument?.body) return;
    const page: Page = { doc: a.contentDocument, view: a.contentWindow!, phone: b.contentDocument, phoneView: b.contentWindow! };
    if (!challenge.judge(page, broken)) return;
    // 横に並ぶ画面では課題の欄に出る。スマホでは欄が画面の外なので、下に知らせる
    if (innerWidth > 760) challenge.reveal(); else toast("クリア！", () => challenge.next(), challenge.last() ? "課題一覧へ" : "次の課題へ");
  }; f.srcdoc = pageOf(work); });
}
function render(): void {
  const bad = htmlProblem(work.html), badCss = cssProblem(work.css);
  broken = Boolean(bad || badCss);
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
  if (task) inspect(task);
}
function store(): void {
  if (task) keep(task, work); else free = work;
  disk.put(KEY, free); // 画像が大きくて端末に残せないときも、「つづきを保存」のファイルには入る
}
function changed(): void {
  clearTimeout(timer);
  timer = window.setTimeout(() => { store(); render(); }, 350);
}
let now: { html: Point[]; css: Point[] } = { html: [], css: [] };
function drawGoals(): void {
  const doc = frame.contentDocument, view = frame.contentWindow;
  if (!doc?.body || !view || task) return;
  now = points(doc, view);
  const list = now[side];
  const count = list.filter((p) => p.done).length, next = list.find((p) => !p.done);
  goals.replaceChildren(art(ART[side]),
    h("h3", {}, side === "html" ? "HTMLで組み立てる（構造化）" : "CSSで見やすくする（デザイン）"),
    h("p", {}, side === "html" ? "文章に、見出しや箇条書きなどの役割をつけます。" : "文字の色や大きさ、余白を決めます。"),
    h("div", { class: "ask" }, `目標 ${count} / ${list.length}`),
    h("ul", {}, ...list.map((p) => h("li", { class: p.done ? "done" : "" }, h("span", { "aria-hidden": "true" }, p.done ? "✓" : ""), h("div", {}, p.text, p.done && h("span", { class: "hide" }, "（達成）"), p === next && h("small", {}, p.hint))))),
    ...(next ? [] : [h("p", { class: "clear" }, side === "html" ? "全部できました。CSSの目標にも進もう。" : "全部できました。友だちに見てもらおう。")]));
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

// ---------- 課題
const challenge = new Challenge((t) => openTask(t), (c) => pageOf({ ...c, files: {} }));
function openTask(t: Task | null): void {
  store(); clearTimeout(timer);
  task = t; bar.hidden = true;
  work = t ? { ...kept(t), files: free.files } : free;
  if (t) challenge.show(t);
  document.body.classList.toggle("in-task", Boolean(t));
  guideTabs[0].textContent = t ? "課題" : "目標";
  reset.textContent = t ? "最初に戻す" : "ひな形に戻す";
  showGuide("goals"); choose(t?.side ?? "html"); reload(); clearTimeout(timer); render();
  app.scrollTop = 0;
  history.replaceState(null, "", t ? `#task=${t.id}` : location.pathname + location.search);
}
/** アドレスの後ろに #task=ramen のように付けると、その課題が開く */
function fromAddress(): void { const t = TASKS.find((x) => location.hash === `#task=${x.id}`); if (t && t !== task) openTask(t); }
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
const tabButtons = (["html", "css"] as const).map((k) => h("button", { role: "tab", onclick: () => choose(k) }, k === "html" ? "HTML" : "CSS"));
function choose(k: "html" | "css"): void {
  side = k;
  tabButtons.forEach((b, i) => b.setAttribute("aria-selected", String((i === 0) === (k === "html"))));
  hosts.html.hidden = k !== "html"; hosts.css.hidden = k !== "css";
  parts.replaceChildren(...(k === "html" ? HTML_PARTS : CSS_PARTS).map(([t, s]) => h("button", { onclick: () => insert(s) }, t)));
  drawGoals(); views[k].requestMeasure();
}

// ---------- 画像
const pictures = h("div", { id: "pictures", role: "tabpanel", "aria-labelledby": "tab-pictures", tabindex: 0, hidden: true });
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
    choose("html"); drawPictures(); insert(`<img src="${name}" alt="絵の説明">`); source.value = "";
  } catch { warn.textContent = "この画像は開けませんでした。PNGかJPEGを選んでください。"; }
} });
const origin = h("select", { class: "field", id: "origin" }, h("option", { value: "" }, "選んでください"), ...ORIGINS.map((o) => h("option", {}, o)));
const source = h("input", { class: "field", id: "source", maxlength: 60, placeholder: "例 ○○素材サイト、写真部のソラさん" });
const warn = h("p", { role: "status", class: "warn" }), mine = h("ul");
const place = (name: string): void => { choose("html"); insert(`<img src="${name}" alt="絵の説明">`); };
function drawPictures(): void {
  warn.textContent = "";
  mine.replaceChildren(...Object.entries(work.files).map(([n, f]) => h("li", {}, h("button", { class: "word", onclick: () => place(n) }, n), h("small", {}, f.from), h("button", { class: "plain", onclick: () => { delete work.files[n]; changed(); drawPictures(); } }, "消す"))));
}
pictures.append(h("p", { class: "sub" }, "押すと、HTMLのカーソルの所に入ります。"), h("h3", {}, "自由に使える絵"),
  h("div", { class: "pics" }, ...Object.entries(PICTURES).map(([n, u]) => h("button", { onclick: () => place(n) }, h("img", { src: u, alt: "" }), n))),
  h("h3", {}, "自分の画像"), h("p", {}, "ネットで見つけた推しの写真や公式の絵は、許可なく使えません。だれの画像かを選んでから入れます。"),
  h("label", { for: "origin" }, "この画像は"), origin, h("label", { for: "source" }, "出典・許可をくれた人"), source,
  h("button", { class: "run", onclick: () => { if (!origin.value) { warn.textContent = "だれの画像かを選んでください。"; origin.focus(); return; } picker.click(); } }, "画像を選ぶ"), picker, warn, mine);
const GUIDE = [["goals", "目標", goals], ["pictures", "画像", pictures]] as const;
const guideTabs = GUIDE.map(([id, t]) => h("button", { role: "tab", id: `tab-${id}`, "aria-controls": id, onclick: () => showGuide(id) }, t));
function showGuide(id: string): void { GUIDE.forEach(([k, , el], i) => { guideTabs[i].setAttribute("aria-selected", String(k === id)); el.hidden = k !== id; });
  if (id === "goals") goals.hidden = Boolean(task);
  challenge.panel.hidden = id !== "goals" || !task; }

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
  reload(); drawPictures(); toast("作品を開きました。", () => { work = before; reload(); });
} });
function exportPage(): void {
  const m = document.createElement("meta");
  m.name = "web-studio"; m.content = JSON.stringify({ html: work.html, from: Object.fromEntries(Object.entries(work.files).map(([n, f]) => [n, f.from])) });
  save(`${title().replace(/[\\/:*?"<>|]/g, "")}.html`, new Blob([pageOf(work).replace("<title>", () => `${m.outerHTML}\n<title>`)], { type: "text/html" }));
  toast("「ダウンロード」に保存しました。このファイルは、そのままブラウザで開けます。");
}
const bar = h("div", { id: "toast", role: "status", hidden: true });
let gone = 0;
function toast(text: string, undo?: () => void, label = "元に戻す"): void {
  bar.replaceChildren(h("span", {}, text), ...(undo ? [h("button", { onclick: () => { bar.hidden = true; undo(); } }, label)] : []));
  bar.hidden = false; clearTimeout(gone); gone = window.setTimeout(() => { bar.hidden = true; }, 9000);
}
const swap = (a: string, b: string, text: string): void => { const before = work; work = { html: a, css: b, files: before.files }; reload(); toast(text, () => { work = before; reload(); }); };

const PEERS = ["デザイン原則の活用", "情報の構造化", "伝わりやすさ"];
const review: Part[] = [
  { title: "自分の作品", score: "", items: [], ask: "だれに向けて作ったか。そのために工夫した所を書こう。", text: "" },
  { title: "友だちの作品を見て", score: `見る所：${PEERS.join("、")}`, items: [], ask: "だれの作品の、どこがよかったか。もっとよくする案を1つ書こう。", text: "" },
  { title: "もらった意見から", score: "", items: [], ask: "友だちの意見を受けて、どこをどう直したか。", text: "" },
];
const notes = strings(disk.json(`${KEY}:notes`)), keepNotes = (): void => disk.put(`${KEY}:notes`, review.map((p) => p.text));
review.forEach((p, i) => { p.text = notes[i] ?? ""; });
const picked = memoAt(`${KEY}:sheet`);
function submit(): void {
  const done = (l: Point[]): string => `${l.filter((p) => p.done).length} / ${l.length}`;
  const used = Object.entries(work.files).filter(([n]) => work.html.includes(n)).map(([n, f]) => `${n}：${f.from}`);
  if (task) openTask(null);
  review[0].score = `題名：${title()}\n目標の達成 HTML ${done(now.html)}　CSS ${done(now.css)}\n課題のクリア ${challenge.score()}\n使った自分の画像 ${used.length ? `\n${used.join("\n")}` : "なし"}`;
  openRecord("Webページ工房", "", withSheet(review, { facts: `課題のクリア ${challenge.score()}　目標の達成 HTML ${done(now.html)}、CSS ${done(now.css)}`, reflect: review[2], ...picked }), keepNotes, "教材にもどる");
}

// 文字の大きさ。プレイグラウンドと同じ設定を使う
let size = 18;
size = Number(disk.read("size")) || 18;
function resize(change: number): void {
  size = Math.min(36, Math.max(12, size + change));
  document.documentElement.style.setProperty("--size", `${size}px`);
  views.html.requestMeasure(); views.css.requestMeasure();
  if (change) disk.write("size", String(size));
}
document.querySelector("#tools")!.append(
  h("button", { class: "go", onclick: () => challenge.open() }, "課題"),
  h("button", { class: "own", onclick: () => swap(SAMPLE_HTML, SAMPLE_CSS, "見本を開きました。") }, "見本を開く"),
  h("button", { class: "own", onclick: submit }, "ふり返りを提出"),
  h("button", { class: "own", onclick: () => opener.click() }, "作品を開く"), opener,
  h("button", { onclick: exportPage }, "作品を保存"),
  h("span", { class: "size", role: "group", "aria-label": "文字の大きさ" }, h("button", { "aria-label": "文字を小さく", onclick: () => resize(-2) }, "A−"), h("button", { "aria-label": "文字を大きく", onclick: () => resize(2) }, "A＋")));
const reset = h("button", { class: "plain", onclick: () => { const c: Code = task ? starter(task) : { html: HTML0, css: CSS0 }; swap(c.html, c.css, task ? "最初の状態に戻しました。" : "ひな形に戻しました。"); } }, "ひな形に戻す");
const pane = h("section", { id: "result", "aria-label": "できあがり" });
const phone = h("button", { class: "plain", "aria-pressed": "false", onclick: () => { const on = pane.classList.toggle("phone"); phone.setAttribute("aria-pressed", String(on)); } }, "スマホの幅で見る");
pane.append(h("div", { class: "bar" }, h("h2", {}, "できあがり"), phone), problem, h("div", { class: "stage" }, frame));
app.append(
  h("section", { id: "guide", "aria-label": "目標と画像" }, h("div", { class: "tabs", role: "tablist" }, ...guideTabs), goals, challenge.panel, pictures),
  h("section", { id: "edit", "aria-label": "書く所" }, h("div", { class: "bar" }, h("div", { class: "views", role: "tablist" }, ...tabButtons), reset), parts, hosts.html, hosts.css), pane);
document.body.append(bar, challenge.list, ...probes);
window.addEventListener("hashchange", fromAddress);
showGuide("goals"); drawPictures(); choose("html"); resize(0); render();
fromAddress();
mount(keyed({ app: KEY, title: "Webページ工房", keys: (k) => k === KEY || k.startsWith(`${KEY}:`), flush: store }), document.querySelector<HTMLElement>("#tools")!, (note) => app.before(note));
