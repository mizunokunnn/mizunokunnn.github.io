import { shimau } from "../../pc-adventure/src/chars.ts";
import { h, shuffle } from "../../shared/lab/lab.ts";
import { confetti, guide, icon } from "../../shared/lab/stage.ts";
import { SCALE, SCENE } from "./art.ts";
import { log, note, stars } from "./log.ts";

type Scale = keyof typeof SCALE;
const NAMES = Object.keys(SCALE) as Scale[];
const ABOUT: Record<Scale, string> = { 名義尺度: "区別するだけ", 順序尺度: "順番がある", 間隔尺度: "差に意味がある", 比例尺度: "何倍と言える" };
const THINGS: { t: string; ex: string; a: Scale; hint: string; why: string }[] = [
  { t: "通学方法", ex: "徒歩、自転車、バス", a: "名義尺度", hint: "徒歩とバスに、決まった順番はありますか。", why: "区別するための名前で、順番はありません。" },
  { t: "通学時間", ex: "15分、30分、45分", a: "比例尺度", hint: "0分は「時間がかからない」という意味です。30分は15分の2倍と言えますか。", why: "0が「ない」を表すので、30分は15分の2倍と言えます。" },
  { t: "授業の満足度", ex: "1 不満 〜 5 満足", a: "順序尺度", hint: "順番はあります。でも、1と2の差と、4と5の差は、同じ大きさでしょうか。", why: "順番はありますが、となりとの差が同じとは限りません。" },
  { t: "気温", ex: "10℃、20℃、30℃", a: "間隔尺度", hint: "0℃は「温度がない」という意味ですか。20℃は10℃の2倍あついと言えますか。", why: "10℃の差は、どこでも同じ大きさです。でも、0℃は「温度がない」ではないので、何倍とは言えません。" },
  { t: "郵便番号", ex: "100-0001、530-0001", a: "名義尺度", hint: "数字ですが、たしたり平均したりして、意味がありますか。", why: "数字で書いてあっても、場所を区別する名前です。平均しても意味はありません。" },
  { t: "50m走の順位", ex: "1位、2位、3位", a: "順序尺度", hint: "1位と2位の差と、2位と3位の差は、いつも同じですか。", why: "順番は分かりますが、何秒の差かは分かりません。" },
  { t: "50m走の記録", ex: "7.2秒、8.5秒", a: "比例尺度", hint: "0秒は「時間がない」という意味です。10秒は5秒の2倍と言えますか。", why: "差にも、何倍かにも意味があります。順位とのちがいに注目。" },
  { t: "西暦", ex: "1995年、2026年", a: "間隔尺度", hint: "差は年数として意味があります。0が「時間がない」を表しますか。", why: "31年の差という言い方はできます。でも、2000年は1000年の2倍とは言いません。" },
  { t: "服のサイズ", ex: "S、M、L", a: "順序尺度", hint: "小さい順に並べられます。SとMの差、MとLの差は、同じと決まっていますか。", why: "大きさの順番だけを表しています。" },
  { t: "血液型", ex: "A、B、O、AB", a: "名義尺度", hint: "どれが大きい、という順番はありますか。", why: "区別するだけで、順番はありません。" },
];
const FROM: { t: string; a: "一次データ" | "二次データ"; open?: true; why: string }[] = [
  { t: "自分たちのクラスで、アンケートをとって集めた睡眠時間", a: "一次データ", why: "目的に合わせて自分で集めたデータです。" },
  { t: "本にのっていた、全国の高校生の睡眠時間の調査結果", a: "二次データ", why: "ほかの人が、別の目的で集めたデータです。だれが、いつ調べたかを確かめて使います。" },
  { t: "市が、だれでも自由に使えるルールで公開している、バスの利用者数", a: "二次データ", open: true, why: "ほかの人が集めた二次データで、オープンデータでもあります。自由に使える条件と、コンピュータで扱いやすい形で公開されています。" },
  { t: "校門の前に自分で立って数えた、自転車で来た人の数", a: "一次データ", why: "数えるのも、自分で集める方法の1つです。" },
];
export const KIND_ALL = THINGS.length + FROM.length;

export function kindLab(): HTMLElement {
  const ask = (x: (typeof THINGS)[number]): string => `「${x.t}」の尺度`, mixed = shuffle(THINGS), put = mixed.filter((x) => log.kind.solved(ask(x)));
  const order = [...put, ...mixed.filter((x) => !put.includes(x))], g = guide(SCENE, shimau, "シマウ館長", "データの種類を分けよう", "……館長の、シマウです。データは、種類によって、できる計算がちがいます。まず、棚に分けましょう。");
  const shelf = new Map(NAMES.map((n) => [n, h("ul", { "aria-label": `${n}の棚` })]));
  const card = h("div", { class: "slip" }), out = h("div", { "aria-live": "polite" }), top = h("div");
  let at = Math.min(put.length, order.length - 1);
  const buttons = NAMES.map((n) => h("button", { class: "shelfbtn", onclick: () => judge(n) }, icon(SCALE[n]), h("b", {}, n), h("span", {}, ABOUT[n])));
  const next = h("button", { class: "btn main", hidden: true, onclick: () => { at++; draw(); } }, "次のカード");
  function judge(n: Scale): void {
    const x = order[at], good = n === x.a;
    log.kind.add(ask(x), n, x.a, good);
    out.replaceChildren(note(good, good ? `正解：${x.a}` : "もう一度考えよう", good ? x.why : x.hint));
    g.say(good ? "……ぴったりです。棚に、しまいました。" : "……おや。もう一度、いっしょに、考えましょう。", good ? "happy" : "think");
    if (!good) return;
    shelf.get(n)!.append(h("li", { class: "hop" }, x.t));
    buttons.forEach((b) => { b.disabled = true; });
    top.replaceChildren(stars(at + 1, order.length));
    if (at + 1 < order.length) { next.hidden = false; next.focus({ preventScroll: true }); }
    else { all(); g.say("……みごとです。次は、集め方のちがいも、見てみましょう。", "proud"); confetti(); }
  }
  const all = (): void => { out.append(note(true, "10枚とも片づきました", "上の2つ（名義、順序）は質的データ、下の2つ（間隔、比例）は量的データです。平均を計算できるのは、量的データだけ。順序尺度は、数字で書いてあっても、ふつうは順番として扱います。")); };
  function draw(): void {
    const x = order[at];
    card.replaceChildren(h("span", { class: "sub" }, `${at + 1}枚目`), h("b", {}, x.t), h("span", {}, `例：${x.ex}`));
    out.replaceChildren(); next.hidden = true; buttons.forEach((b) => { b.disabled = false; });
  }
  put.forEach((x) => shelf.get(x.a)!.append(h("li", {}, x.t)));
  top.append(stars(put.length, order.length)); draw();
  if (put.length === order.length) { buttons.forEach((b) => { b.disabled = true; }); all(); }
  const group = (title: string, text: string, a: number): HTMLElement => h("div", { class: "case" }, h("h3", {}, title, h("small", {}, text)), h("div", { class: "pair" }, ...[a, a + 1].map((i) => h("div", { class: "shelf" }, buttons[i], shelf.get(NAMES[i])))));
  return h("div", {}, g.el,
    h("div", { class: "panel sort" },
      h("div", { class: "cols" }, h("div", {}, h("h2", {}, "このカードは、どの棚？"), top, card, out, next),
        h("div", { class: "flowq" }, h("h3", { class: "first" }, "迷ったときの3つの質問"), h("ol", {}, h("li", {}, "順番がある？", h("span", {}, "ないなら 名義尺度")), h("li", {}, "となりとの差は、いつも同じ大きさ？", h("span", {}, "ちがうなら 順序尺度")), h("li", {}, "0は「何もない」という意味？", h("span", {}, "ちがうなら 間隔尺度、そうなら 比例尺度"))))),
      h("div", { class: "cols cases" }, group("質的データ", "種類や順番を表す", 0), group("量的データ", "量を数で表す", 2))),
    h("div", { class: "panel" }, h("h2", {}, "自分で集めた？ ほかの人が集めた？"), h("p", {}, "自分で集めたデータは一次データ、ほかの人が集めたデータは二次データです。"),
      h("ul", { class: "from" }, ...FROM.map((f) => {
        const say = h("div", { "aria-live": "polite" });
        const bs = (["一次データ", "二次データ"] as const).map((k) => h("button", { class: "btn", "aria-pressed": "false", onclick: () => {
          log.kind.add(f.t, k, f.a, k === f.a);
          mark(k);
        } }, k));
        const mark = (k: string): void => {
          const good = k === f.a;
          bs.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === k)));
          if (good) bs.forEach((b) => { b.disabled = true; });
          say.replaceChildren(h("p", { class: good ? "yes" : "no" }, h("b", {}, good ? (f.open ? "正解。オープンデータ：" : "正解。") : "ちがいます。"), good ? f.why : "そのデータを集めたのは、だれでしょう。"));
        };
        if (log.kind.solved(f.t)) mark(f.a);
        return h("li", {}, h("p", {}, f.t), h("div", { class: "row" }, ...bs), say);
      }))));
}
