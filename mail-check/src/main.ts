import { h, pick, shuffle, tabs } from "../../shared/lab/lab.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { disk, fit } from "../../shared/save.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { confetti, guide, icon, opening } from "../../shared/lab/stage.ts";
import { nise, posumi } from "../../security-adventure/src/chars.ts";
import { girl } from "../../shared/lab/people.ts";
import { FACE, LENS, MARK, SCENE } from "./art.ts";
import { MAILS, type Kind, type Mail, type Spot } from "./mails.ts";

const KINDS: Kind[] = ["本物", "フィッシング詐欺", "ワンクリック詐欺", "ショッピング詐欺"];
interface Answer { kind: Kind; marks: Set<Spot>; }
const app = document.querySelector<HTMLElement>("#app")!;
const TITLE = "詐欺メール判定チャレンジ", KEY = "think-lab-mail-check";
const spots = (m: Mail): Spot[] => [m.from, ...m.body.filter((b): b is Spot => typeof b !== "string")];
/** 途中の答え。メールの並び、判定、印をつけた所（spots の番号）、書いた文 */
const old = fit({ order: [] as string[], kinds: {} as Record<string, string>, marks: {} as Record<string, number[]>, now: 0, opened: false, notes: [] as string[] }, disk.json(KEY));
const order = MAILS.every((m) => old.order.includes(m.id)) ? [...MAILS].sort((a, b) => old.order.indexOf(a.id) - old.order.indexOf(b.id)) : shuffle(MAILS);
const marks = new Map<Mail, Set<Spot>>(order.map((m) => { const on: unknown = old.marks[m.id]; return [m, new Set(spots(m).filter((_, i) => Array.isArray(on) && on.includes(i)))]; }));
const answers = new Map<Mail, Answer>(order.flatMap((m) => { const kind = KINDS.find((k) => k === old.kinds[m.id]); return kind ? [[m, { kind, marks: marks.get(m)! }]] : []; }));
let now = order[old.now] ? old.now : 0, opened = old.opened && answers.size === order.length, busy = false;
const keep = (): void => disk.put(KEY, { order: order.map((m) => m.id), kinds: Object.fromEntries([...answers].map(([m, a]) => [m.id, a.kind])), marks: Object.fromEntries(order.map((m) => [m.id, spots(m).flatMap((s, i) => (marks.get(m)!.has(s) ? [i] : []))])), now, opened, notes: reflect.map((p) => p.text) });
const reflect: Part[] = [
  { title: "見抜いた根拠", score: "", items: [], ask: "いちばん迷ったメールはどれか。何を根拠に決めたか。", text: "" },
  { title: "自分のルール", score: "", items: [], ask: "これから自分が守る、メールやSNSの使い方のルールを2つ書こう。", text: "" },
];

reflect.forEach((p, i) => { if (typeof old.notes[i] === "string") p.text = old.notes[i]; });

const TIPS = ["差出人のアドレスは、右から読むのがこつ。", "リンクは、押す前に行き先を確かめてね。", "急がせる文には、わけがあるかもしれないわ。", "「知っていること」と合っているかしら。"];

const isScam = (k: Kind): boolean => k !== "本物";

function play(): HTMLElement {
  const root = h("div", { class: "desk" });
  const g = guide(SCENE, posumi, "ポスミさん", "届いた10通を見抜こう", "花子さんあてに10通届いたの。本物か、詐欺か、いっしょに見分けましょ。会社もアドレスも、全部つくりものよ。", "happy");
  const list = h("ol", { class: "inbox", "aria-label": "受信箱" });
  const view = h("article", { class: "mail panel" });
  root.append(list, view);

  const drawList = (): void => list.replaceChildren(...order.map((m, i) => {
    const a = answers.get(m);
    return h("li", {}, h("button", { class: opened ? (a?.kind === m.kind ? "ok" : "ng") : undefined, "aria-current": i === now ? "true" : undefined, "aria-label": `${m.name}「${m.subject}」${opened ? (a?.kind === m.kind ? "正解" : "不正解") : a ? `判定ずみ ${a.kind}` : "まだ"}`, onclick: () => { now = i; keep(); drawAll(); } },
      icon(FACE[m.id]), h("b", {}, m.name), h("span", {}, m.subject), a && icon(MARK[a.kind], "done")));
  }));

  const spotButton = (m: Mail, s: Spot): HTMLElement => {
    const set = marks.get(m)!;
    const b = h("button", { class: `spot${s.to ? " link" : ""}`, "aria-pressed": String(set.has(s)), title: "あやしいと思ったら印をつける" }, s.text);
    if (opened) { b.classList.add(s.sign ? "sign" : "safe"); b.disabled = true; }
    b.onclick = () => { if (set.has(s)) set.delete(s); else set.add(s); b.setAttribute("aria-pressed", String(set.has(s))); keep(); };
    if (!s.to) return b;
    const dest = h("span", { class: "dest", hidden: !opened }, "本当の行き先 ", h("code", {}, s.to));
    const peek = h("button", { class: "peek", hidden: opened, onclick: () => { dest.hidden = false; peek.hidden = true; } }, "行き先を確かめる");
    return h("span", { class: "linkbox" }, b, " ", peek, dest);
  };

  const drawMail = (): void => {
    const m = order[now], a = answers.get(m);
    const body = h("div", { class: "body" }, ...m.body.map((b) => (typeof b === "string" ? b : spotButton(m, b))));
    view.replaceChildren(
      h("div", { class: "known" }, icon(`<g transform="translate(1 1) scale(.15)">${girl("think")}</g>`), h("div", {}, h("b", {}, "花子さんが知っていること"), m.known)),
      h("div", { class: "top" }, icon(FACE[m.id]), h("div", {}, h("h2", {}, m.subject),
        h("div", { class: "meta" }, h("div", {}, h("b", {}, m.name), " ", spotButton(m, m.from)), h("div", {}, `宛先 ${m.to}　${m.date}`)))),
      body,
    );
    if (!opened) {
      view.append(
        h("p", { class: "sub" }, "あやしいと思った所を押すと、赤い印がつきます。決めたら、はんこを押そう。"),
        h("div", { class: "row judge", role: "group", "aria-label": "判定" }, ...KINDS.map((k) => h("button", {
          class: "btn", "aria-pressed": String(a?.kind === k), onclick: async () => {
            if (busy) return;
            busy = true;
            view.append(h("div", { class: `stamp${k === "本物" ? " real" : ""}`, "aria-hidden": "true" }, icon(MARK[k]), k));
            await new Promise((done) => setTimeout(done, 620));
            busy = false;
            answers.set(m, { kind: k, marks: marks.get(m)! });
            const next = order.findIndex((x, i) => i > now && !answers.has(x)), any = order.findIndex((x) => !answers.has(x));
            if (next >= 0) now = next; else if (any >= 0) now = any;
            keep();
            drawAll();
            if (any < 0) { g.say("10通とも終わったわね。答え合わせをしましょうか。", "happy"); root.querySelector<HTMLElement>("#open")?.focus(); }
            else { g.say(`あと${order.length - answers.size}通よ。${pick(TIPS)}`); view.scrollIntoView({ block: "nearest" }); }
          },
        }, icon(MARK[k]), k))));
      if (answers.size === order.length) view.append(h("p", {}, "10通とも判定しました。直すなら、左の一覧から開けます。"),
        h("button", { class: "btn main", id: "open", onclick: () => { opened = true; now = 0; keep(); drawAll(); window.scrollTo(0, 0); } }, "答え合わせをする"));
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
      h("div", { class: "row" }, now + 1 < order.length ? h("button", { class: "btn main", onclick: () => { now++; keep(); drawAll(); window.scrollTo(0, 0); } }, "次のメール") : h("button", { class: "btn main", onclick: () => show("result") }, "まとめを見る")),
    );
  };
  const drawAll = (): void => {
    drawList(); drawMail();
    if (!opened) return;
    const m = order[now], good = answers.get(m)!.kind === m.kind;
    g.say(good ? "お見事！ どこを見て決めたか、思い出してみて。" : isScam(m.kind) ? "あらあら、これは詐欺だったの。赤い所を見てちょうだい。" : "これは本物だったのよ。緑の所が、安心できる手がかりね。", good ? "happy" : "surprise");
  };
  drawAll();
  again = drawAll;
  return h("div", {}, g.el, root);
}

function parts(): Part[] {
  const items: Item[] = order.filter((m) => answers.get(m)!.kind !== m.kind).map((m) => ({ q: `「${m.subject}」（${m.name}）`, mine: answers.get(m)!.kind, right: m.kind }));
  const good = order.length - items.length;
  return [{ title: "メール10通の判定", score: `正解 ${good} / ${order.length}`, items, ask: reflect[0].ask, text: reflect[0].text }, reflect[1]];
}

const HOW: [string, string][] = [
  ['<rect x="13" y="4" width="22" height="40" rx="5" fill="#a9d1f5"/><rect x="18" y="12" width="12" height="12" rx="3" fill="#ffd23f"/><path d="M22 38 H26"/>', "メールのリンクや電話番号は使わず、いつものアプリや公式サイトを自分で開く。"],
  [LENS, "差出人の名前は変えられる。アドレスは右から読む。ただし、アドレスも偽れる。"],
  ['<path d="M16 4 H32 L44 16 V32 L32 44 H16 L4 32 V16Z" fill="#ef6a5b"/><path d="M14 24 H34" stroke="#fff" stroke-width="6"/>', "お金、パスワード、確認コードを求められたら止まる。"],
  ['<path d="M5 8 H31 V25 H18 L11 31 V25 H5Z" fill="#8bd8a0"/><path d="M20 30 H34 L40 36 V30 H43 V16 H36" fill="#fff3c4"/>', "1人で決めずに、家の人や先生に相談する。消費者ホットライン 188 もある。"],
];
const box = h("div");
let praised = false, again = (): void => {};
function result(): void {
  if (!opened) {
    box.replaceChildren(guide(SCENE, posumi, "ポスミさん", "まとめ", "10通の判定と答え合わせが終わったら、ここに結果を出すわね。").el);
    return;
  }
  const miss = order.filter((m) => isScam(m.kind) && !isScam(answers.get(m)!.kind)), over = order.filter((m) => !isScam(m.kind) && isScam(answers.get(m)!.kind));
  const good = order.filter((m) => answers.get(m)!.kind === m.kind).length;
  const field = (p: Part, i: number): HTMLElement => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)),
    h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: p.text, oninput: (e: Event) => { p.text = (e.target as HTMLTextAreaElement).value; keep(); } }));
  const talk = good === order.length ? "まあ、全部正解！ 町のみんなにも教えてあげて。" : miss.length ? "詐欺を本物と思うと、だまされる危険があるの。見る所をもう一度確かめてね。" : over.length ? "だまされなかったわね。でも、本物を捨てると大事な連絡を見落とすわ。" : "本物と詐欺は見分けられたわ。手口の種類も確かめておきましょ。";
  box.replaceChildren(
    guide(SCENE, posumi, "ポスミさん", "まとめ", talk, good >= 8 ? "happy" : "think").el,
    h("div", { class: "panel" }, h("h2", { class: "count", "aria-label": `10通のうち ${good}通が正解` }, h("b", {}, String(good)), "／10通 正解"),
      h("ul", { class: "wall" }, ...order.map((m, i) => { const ok = answers.get(m)!.kind === m.kind; return h("li", { class: ok ? "" : "ng" }, h("button", { onclick: () => { now = i; show("play"); again(); } }, icon(MARK[m.kind]), h("b", {}, ok ? "正解" : "不正解"), h("span", {}, m.name))); })),
      h("p", {}, `詐欺を本物と判定 ${miss.length}通　本物を詐欺と判定 ${over.length}通`)),
    h("div", { class: "panel" }, h("h2", {}, "迷ったときの確かめ方"),
      h("ol", { class: "steps" }, ...HOW.map(([p, t]) => h("li", {}, icon(p), t)))),
    h("div", { class: "panel" },
    ...reflect.map(field),
    h("div", { class: "row", style: "margin-top:18px" },
      h("button", { class: "btn main", onclick: () => { const p = parts(), good = order.filter((m) => answers.get(m)?.kind === m.kind).length; openRecord(TITLE, "", withSheet(p, { facts: `メール${answers.size}通を見分けて、${good}通正解`, reflect: p[1] }), () => { reflect[0].text = p[0].text; keep(); result(); }, "教材にもどる"); } }, "記録を提出用に出す"))),
  );
  if (good >= 9 && !praised) { praised = true; confetti(); }
}

const show = tabs(app, [{ id: "play", title: "メールを判定する", icon: icon(LENS), draw: play }, { id: "result", title: "まとめと提出", icon: icon(MARK.本物), draw: () => box }], (id) => id === "result" && result());
opening({ extra: savesOf(KEY, TITLE), button: answers.size ? "つづきから" : undefined, title: "詐欺メール|判定チャレンジ", copy: "届いたメールは10通。だまされずに見抜けるか？", scene: SCENE, cast: [girl("think"), posumi("happy"), nise("proud")] });
