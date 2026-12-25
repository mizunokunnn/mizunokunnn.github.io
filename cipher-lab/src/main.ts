import { nozokin, saba } from "../../network-adventure/src/chars.ts";
import { jo, kou } from "../../security-adventure/src/chars.ts";
import { h, shuffle, tabs } from "../../shared/lab/lab.ts";
import { confetti, guide, icon, opening } from "../../shared/lab/stage.ts";
import { SCENE, TAB } from "./art.ts";
import { savesOf } from "../../shared/lab/saves.ts";
import { answers, disk, fit, memoAt, strings } from "../../shared/save.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { caesar } from "./caesar.ts";
import { common } from "./common.ts";
import { publicKey } from "./public.ts";
import { hash, sign } from "./sign.ts";

const FLOW = [
  ["ブラウザが、サーバーに「安全につなぎたい」と伝える", "まだ暗号化されていない。"],
  ["サーバーが、公開鍵の入った電子証明書を送る", "公開鍵なので、見られてもかまわない。"],
  ["ブラウザが、認証局の署名で証明書を確かめる", "偽のサイトではないことを、ここで確かめる。"],
  ["公開鍵のしくみを使って、2人だけの共通鍵を持つ", "鍵配送問題が、ここで解決する。"],
  ["共通鍵で暗号化して、ページやパスワードを送る", "共通鍵暗号は計算が速いので、たくさんのデータに向く。"],
];
const STEP = [
  '<rect x="4" y="8" width="40" height="32" rx="5" fill="#8fc7ff"/><path d="M4 17 H44 M14 28 H30 M25 23 L31 28 L25 33"/>',
  '<rect x="6" y="7" width="36" height="28" rx="4" fill="#fff"/><path d="M13 15 H30 M13 22 H24"/><path d="M29 28 L27 43 L33 38 L39 43 L37 28" fill="#ef6a5b"/><circle cx="33" cy="26" r="7" fill="#ffd23f"/>',
  '<circle cx="20" cy="20" r="13" fill="#fff"/><path d="M30 30 L42 42" stroke-width="6"/><path d="M14 20 L19 25 L27 15" stroke="#2d9a63" stroke-width="4"/>',
  '<circle cx="14" cy="15" r="8" fill="#ffd23f"/><path d="M22 15 H42 V22 M35 15 V20"/><circle cx="34" cy="35" r="8" fill="#ffd23f"/><path d="M26 35 H6 V42 M13 35 V40"/>',
  '<path d="M15 22 V15 a9 9 0 0 1 18 0 V22"/><rect x="9" y="21" width="30" height="22" rx="5" fill="#8bd8a0"/><path d="M17 32 L22 37 L31 27"/>',
];
const TITLE = "暗号の工房", KEY = "think-lab-cipher-lab";
const START = FLOW.map((_, i) => i);
/** 途中の記録。並べた順番、確かめた回数、最初のまちがい、書いた文 */
const old = fit({ order: [] as number[], tries: 0, solved: false, items: [] as unknown[], notes: [] as unknown[] }, disk.json(KEY));
const items = answers(old.items).slice(0, 5);
let tries = old.tries, solved = old.solved, order = old.solved ? START : old.order.length === START.length && START.every((x) => old.order.includes(x)) ? old.order : shuffle(START);
if (!solved && order.every((x, i) => x === i)) order = [1, 0, 2, 4, 3];
const keep = (): void => disk.put(KEY, { order, tries, solved, items, notes: reflect.map((p) => p.text) });
const reflect: Part[] = [
  { title: "暗号のしくみ", score: "", items: [], ask: "公開鍵暗号だけでなく、共通鍵暗号も組み合わせて使うのはなぜか。それぞれのよさを入れて説明しよう。", text: "" },
  { title: "署名と証明書", score: "", items: [], ask: "鍵マークのついたサイトなら、必ず信用してよいだろうか。理由も書こう。", text: "" },
];
reflect.forEach((p, i) => { p.text = strings([old.notes[i]])[0] ?? ""; });
const kept = memoAt(`${KEY}:sheet`);
function finish(): HTMLElement {
  const g = guide(SCENE, saba, "サバ殿", "Webサイトに安全につながるまで（SSL/TLS）", "余が、城の主サバ殿である。ここまでの技を組み合わせて、客人と安全に話すのじゃ。正しい順に並べてくれぬか。", "happy");
  const list = h("ol", { class: "flow" }), out = h("div", { "aria-live": "polite" });
  const draw = (focus?: [number, number]): void => {
    list.replaceChildren(...order.map((x, i) => h("li", {}, icon(STEP[x]), h("span", {}, FLOW[x][0], solved && h("small", {}, FLOW[x][1])), !solved && h("span", { class: "move" }, ...([[-1, "上へ"], [1, "下へ"]] as const).map(([d, t]) => h("button", { class: "btn", disabled: i + d < 0 || i + d >= order.length, "aria-label": `${FLOW[x][0]} を${t}`, onclick: () => { [order[i], order[i + d]] = [order[i + d], order[i]]; keep(); draw([i + d, d]); } }, t))))));
    if (focus) { const b = list.children[focus[0]].querySelectorAll<HTMLButtonElement>("button"), want = b[focus[1] < 0 ? 0 : 1]; (want.disabled ? b[focus[1] < 0 ? 1 : 0] : want).focus(); }
  };
  const check = h("button", { class: "btn main", onclick: () => {
    const bad = order.findIndex((x, i) => x !== i);
    if (!tries++ && bad >= 0) items.push({ q: "SSL/TLSで安全につながるまでの順番", mine: order.map((x) => FLOW[x][0]).join(" → "), right: FLOW.map((f) => f[0]).join(" → ") });
    solved = bad < 0;
    if (solved && items[0]) items[0].again = true;
    keep();
    if (solved) { check.remove(); draw(); confetti(); g.say("あっぱれ！ これで、のぞき見も、なりすましも防げるのじゃ。", "happy"); out.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "正しい順番です")), h("p", {}, "これがSSL/TLSの、おおまかな流れです。新しい方式では、鍵を持つ順番や作り方が少し違います。アドレスが https で始まるページで使われています。"))); }
    else { g.say("ふむ、その順では、だれかに鍵を見られてしまうぞ。", "think"); out.replaceChildren(h("div", { class: "say bad" }, h("p", {}, h("strong", {}, `${bad + 1}番目から違います`)), h("p", {}, "共通鍵で送るには、先に何が必要だろう。公開鍵を使う前に、何を確かめるだろう。"))); }
  } }, "順番を確かめる");
  draw();
  const areas = reflect.map((p, i) => h("textarea", { class: "field", id: `r${i}`, rows: 4, maxlength: 300, value: p.text, oninput: () => { p.text = areas[i].value; keep(); } }));
  return h("div", {}, g.el, h("div", { class: "panel" }, list, check, out), h("div", { class: "panel" },
    ...reflect.map((p, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)), areas[i])),
    h("button", { class: "btn main", style: "margin-top:18px", onclick: () => openRecord(TITLE, "", withSheet([{ title: "安全につながるまでの順番", score: solved ? `${tries}回目で正解` : tries ? `${tries}回ちょうせん中` : "まだやっていない", items, ask: "", text: "" }, ...reflect], { facts: `順番を並べる問題：${solved ? `${tries}回目で正解` : tries ? `${tries}回ためして、まだとちゅう` : "まだやっていない"}`, ...kept }), () => { areas.forEach((a, i) => { a.value = reflect[i].text; }); keep(); }, "教材にもどる") }, "記録を提出用に出す")));
}
tabs(document.querySelector<HTMLElement>("#app")!, [
  { id: "caesar", title: "1 シーザー暗号", icon: icon(TAB.caesar), draw: caesar }, { id: "common", title: "2 共通鍵", icon: icon(TAB.common), draw: common }, { id: "public", title: "3 公開鍵", icon: icon(TAB.open), draw: publicKey },
  { id: "hash", title: "4 ハッシュ", icon: icon(TAB.hash), draw: hash }, { id: "sign", title: "5 デジタル署名", icon: icon(TAB.sign), draw: sign }, { id: "tls", title: "6 つなげて使う", icon: icon(TAB.tls), draw: finish },
]);
opening({ extra: savesOf(KEY, TITLE), title: "暗号の|工房", copy: "かくす、破る、署名する。手紙を守りぬけ。", scene: SCENE, cast: [kou("happy"), jo("proud"), nozokin("think")] });
