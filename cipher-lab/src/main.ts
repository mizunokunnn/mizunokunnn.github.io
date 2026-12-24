import { h, shuffle, tabs } from "../../shared/lab/lab.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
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
const items: Item[] = [];
let tries = 0, solved = false;
const reflect: Part[] = [
  { title: "暗号のしくみ", score: "", items: [], ask: "公開鍵暗号だけでなく、共通鍵暗号も組み合わせて使うのはなぜか。それぞれのよさを入れて説明しよう。", text: "" },
  { title: "署名と証明書", score: "", items: [], ask: "鍵マークのついたサイトなら、必ず信用してよいだろうか。理由も書こう。", text: "" },
];
function finish(): HTMLElement {
  let order = shuffle(FLOW.map((_, i) => i));
  if (order.every((x, i) => x === i)) order = [1, 0, 2, 4, 3];
  const list = h("ol", { class: "flow" }), out = h("div", { "aria-live": "polite" });
  const draw = (focus?: [number, number]): void => {
    list.replaceChildren(...order.map((x, i) => h("li", {}, h("span", {}, FLOW[x][0], solved && h("small", {}, FLOW[x][1])), !solved && h("span", { class: "move" }, ...([[-1, "上へ"], [1, "下へ"]] as const).map(([d, t]) => h("button", { class: "btn", disabled: i + d < 0 || i + d >= order.length, "aria-label": `${FLOW[x][0]} を${t}`, onclick: () => { [order[i], order[i + d]] = [order[i + d], order[i]]; draw([i + d, d]); } }, t))))));
    if (focus) { const b = list.children[focus[0]].querySelectorAll<HTMLButtonElement>("button"), want = b[focus[1] < 0 ? 0 : 1]; (want.disabled ? b[focus[1] < 0 ? 1 : 0] : want).focus(); }
  };
  const check = h("button", { class: "btn main", onclick: () => {
    const bad = order.findIndex((x, i) => x !== i);
    if (!tries++ && bad >= 0) items.push({ q: "SSL/TLSで安全につながるまでの順番", mine: order.map((x) => FLOW[x][0]).join(" → "), right: FLOW.map((f) => f[0]).join(" → ") });
    if (bad < 0) { solved = true; if (items[0]) items[0].again = true; check.remove(); draw(); out.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "正しい順番です")), h("p", {}, "これがSSL/TLSの、おおまかな流れです。新しい方式では、鍵を持つ順番や作り方が少し違います。アドレスが https で始まるページで使われています。"))); }
    else out.replaceChildren(h("div", { class: "say bad" }, h("p", {}, h("strong", {}, `${bad + 1}番目から違います`)), h("p", {}, "共通鍵で送るには、先に何が必要だろう。公開鍵を使う前に、何を確かめるだろう。")));
  } }, "順番を確かめる");
  draw();
  const areas = reflect.map((p, i) => h("textarea", { class: "field", id: `r${i}`, rows: 4, maxlength: 300, oninput: () => { p.text = areas[i].value; } }));
  return h("div", {}, h("h2", {}, "Webサイトに安全につながるまで（SSL/TLS）"), h("p", {}, "ここまでの技術は、組み合わせて使われています。正しい順番に並べよう。"), list, check, out,
    ...reflect.map((p, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)), areas[i])),
    h("button", { class: "btn main", style: "margin-top:18px", onclick: () => openRecord("暗号の工房", "", [{ title: "安全につながるまでの順番", score: solved ? `${tries}回目で正解` : tries ? `${tries}回ちょうせん中` : "まだやっていない", items, ask: "", text: "" }, ...reflect], () => areas.forEach((a, i) => { a.value = reflect[i].text; }), "教材にもどる") }, "記録を提出用に出す"));
}
tabs(document.querySelector<HTMLElement>("#app")!, [
  { id: "caesar", title: "1 シーザー暗号", draw: caesar }, { id: "common", title: "2 共通鍵", draw: common }, { id: "public", title: "3 公開鍵", draw: publicKey },
  { id: "hash", title: "4 ハッシュ", draw: hash }, { id: "sign", title: "5 デジタル署名", draw: sign }, { id: "tls", title: "6 つなげて使う", draw: finish },
]);
