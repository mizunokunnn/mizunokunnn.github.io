import { h, tabs, shuffle } from "../../shared/lab/lab.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { MAILS, type Kind, type Mail, type Spot } from "./mails.ts";

const KINDS: Kind[] = ["本物", "フィッシング詐欺", "ワンクリック詐欺", "ショッピング詐欺"];
interface Answer { kind: Kind; marks: Set<Spot>; }
const app = document.querySelector<HTMLElement>("#app")!;
const order = shuffle(MAILS);
const answers = new Map<Mail, Answer>();
const marks = new Map<Mail, Set<Spot>>(order.map((m) => [m, new Set()]));
let now = 0, opened = false;
const reflect: Part[] = [
  { title: "見抜いた根拠", score: "", items: [], ask: "いちばん迷ったメールはどれか。何を根拠に決めたか。", text: "" },
  { title: "自分のルール", score: "", items: [], ask: "これから自分が守る、メールやSNSの使い方のルールを2つ書こう。", text: "" },
];

const spots = (m: Mail): Spot[] => [m.from, ...m.body.filter((b): b is Spot => typeof b !== "string")];
const isScam = (k: Kind): boolean => k !== "本物";

function play(): HTMLElement {
  const root = h("div", { class: "desk" });
  const list = h("ol", { class: "inbox", "aria-label": "受信箱" });
  const view = h("article", { class: "mail" });
  root.append(list, view);

  const drawList = (): void => list.replaceChildren(...order.map((m, i) => {
    const a = answers.get(m);
    return h("li", {}, h("button", { "aria-current": i === now ? "true" : undefined, onclick: () => { now = i; drawAll(); } },
      h("b", {}, m.name), h("span", {}, m.subject), h("small", {}, opened ? (a?.kind === m.kind ? "正解" : "不正解") : a ? `判定ずみ：${a.kind}` : "まだ")));
  }));

  const spotButton = (m: Mail, s: Spot): HTMLElement => {
    const set = marks.get(m)!;
    const b = h("button", { class: `spot${s.to ? " link" : ""}`, "aria-pressed": String(set.has(s)), title: "あやしいと思ったら印をつける" }, s.text);
    if (opened) { b.classList.add(s.sign ? "sign" : "safe"); b.disabled = true; }
    b.onclick = () => { if (set.has(s)) set.delete(s); else set.add(s); b.setAttribute("aria-pressed", String(set.has(s))); };
    if (!s.to) return b;
    const dest = h("span", { class: "dest", hidden: !opened }, "本当の行き先 ", h("code", {}, s.to));
    const peek = h("button", { class: "peek", hidden: opened, onclick: () => { dest.hidden = false; peek.hidden = true; } }, "行き先を確かめる");
    return h("span", { class: "linkbox" }, b, " ", peek, dest);
  };

  const drawMail = (): void => {
    const m = order[now], a = answers.get(m);
    const body = h("div", { class: "body" }, ...m.body.map((b) => (typeof b === "string" ? b : spotButton(m, b))));
    view.replaceChildren(
      h("p", { class: "known" }, h("b", {}, "あなたが知っていること"), m.known),
      h("h2", {}, m.subject),
      h("div", { class: "meta" }, h("div", {}, h("b", {}, m.name), " ", spotButton(m, m.from)), h("div", {}, `宛先 ${m.to}　${m.date}`)),
      body,
    );
    if (!opened) {
      view.append(
        h("p", { class: "sub" }, "あやしいと思った所を押すと、印がつきます。"),
        h("div", { class: "row judge", role: "group", "aria-label": "判定" }, ...KINDS.map((k) => h("button", {
          class: "btn", "aria-pressed": String(a?.kind === k), onclick: () => {
            answers.set(m, { kind: k, marks: marks.get(m)! });
            const next = order.findIndex((x, i) => i > now && !answers.has(x)), any = order.findIndex((x) => !answers.has(x));
            if (next >= 0) now = next; else if (any >= 0) now = any;
            drawAll();
            if (any < 0) root.querySelector<HTMLElement>("#open")?.focus(); else view.scrollIntoView({ block: "nearest" });
          },
        }, k))));
      if (answers.size === order.length) view.append(h("p", {}, "10通とも判定しました。直すなら、左の一覧から開けます。"),
        h("button", { class: "btn main", id: "open", onclick: () => { opened = true; now = 0; drawAll(); window.scrollTo(0, 0); } }, "答え合わせをする"));
      return;
    }
    const right = a!.kind === m.kind;
    const found = spots(m).filter((s) => s.sign && a!.marks.has(s)).length, all = spots(m).filter((s) => s.sign).length;
    const wrongMark = spots(m).filter((s) => !s.sign && a!.marks.has(s)).length;
    view.append(
      h("div", { class: `say ${right ? "good" : "bad"}` }, h("p", {}, h("strong", {}, right ? `正解：${m.kind}` : `正しくは「${m.kind}」`), right ? "" : `（あなたの答え：${a!.kind}）`), h("p", {}, m.point)),
      h("h3", {}, "見る所"),
      h("ul", { class: "why" }, ...spots(m).map((s) => h("li", { class: s.sign ? "sign" : "safe" }, h("b", {}, s.head ?? (s.sign ? "あやしい" : "問題なし")), h("span", {}, h("q", {}, s.text), s.why)))),
      h("p", { class: "sub" }, all ? `あやしい所 ${all}つのうち、${found}つに印をつけました。` : "あやしい所はありません。", wrongMark ? `問題のない所にも ${wrongMark}つ印がありました。` : ""),
      h("div", { class: "row" }, now + 1 < order.length ? h("button", { class: "btn main", onclick: () => { now++; drawAll(); window.scrollTo(0, 0); } }, "次のメール") : h("button", { class: "btn main", onclick: () => show("result") }, "まとめを見る")),
    );
  };
  const drawAll = (): void => { drawList(); drawMail(); };
  drawAll();
  return root;
}

function parts(): Part[] {
  const items: Item[] = order.filter((m) => answers.get(m)!.kind !== m.kind).map((m) => ({ q: `「${m.subject}」（${m.name}）`, mine: answers.get(m)!.kind, right: m.kind }));
  const good = order.length - items.length;
  return [{ title: "メール10通の判定", score: `正解 ${good} / ${order.length}`, items, ask: reflect[0].ask, text: reflect[0].text }, reflect[1]];
}

const box = h("div");
function result(): void {
  if (!opened) {
    box.replaceChildren(h("h2", {}, "まとめ"), h("p", {}, "10通の判定と答え合わせが終わると、ここに結果が出ます。"));
    return;
  }
  const miss = order.filter((m) => isScam(m.kind) && !isScam(answers.get(m)!.kind)), over = order.filter((m) => !isScam(m.kind) && isScam(answers.get(m)!.kind));
  const good = order.filter((m) => answers.get(m)!.kind === m.kind).length;
  const field = (p: Part, i: number): HTMLElement => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)),
    h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: p.text, oninput: (e: Event) => { p.text = (e.target as HTMLTextAreaElement).value; } }));
  box.replaceChildren(
    h("h2", {}, `10通のうち ${good}通が正解`),
    h("p", {}, miss.length ? `詐欺を本物と判定したのは ${miss.length}通です。だまされる危険があります。` : "詐欺を本物と判定したメールはありません。"),
    h("p", {}, over.length ? `本物を詐欺と判定したのは ${over.length}通です。大事な連絡を見落とす危険があります。` : "本物を詐欺と判定したメールもありません。"),
    h("h3", {}, "迷ったときの確かめ方"),
    h("ol", {}, h("li", {}, "メールのリンクや電話番号は使わず、いつものアプリや公式サイトを自分で開く。"), h("li", {}, "差出人の名前は変えられる。アドレスは右から読む。ただし、アドレスも偽れる。"), h("li", {}, "お金、パスワード、確認コードを求められたら止まる。"), h("li", {}, "1人で決めずに、家の人や先生に相談する。困ったら消費者ホットライン 188 もある。")),
    ...reflect.map(field),
    h("div", { class: "row", style: "margin-top:18px" },
      h("button", { class: "btn main", onclick: () => openRecord("詐欺メール判定チャレンジ", "", parts(), result, "教材にもどる") }, "記録を提出用に出す"),
      h("button", { class: "btn", onclick: () => location.reload() }, "はじめからやる")),
  );
}

app.append(h("p", { class: "lead" }, "花子さんに届いた10通のメール。本物か、詐欺かを判定しよう。会社もアドレスも、全部つくりものです。"));
const show = tabs(app, [{ id: "play", title: "メールを判定する", draw: play }, { id: "result", title: "まとめと提出", draw: () => box }], (id) => id === "result" && result());
