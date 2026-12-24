import { nozokin } from "../../network-adventure/src/chars.ts";
import { himi, shimau } from "../../security-adventure/src/chars.ts";
import { art, h } from "../../shared/lab/lab.ts";
import { girl, sora as soraFace } from "../../shared/lab/people.ts";
import { guide, icon } from "../../shared/lab/stage.ts";
import { pattern, SCENE, SEAL } from "./art.ts";
import { sha256 } from "../../white-hacker/src/sha256.ts";
import { road } from "./common.ts";
import { makeKeys, pow } from "./rsa.ts";

export function hash(): HTMLElement {
  const make = (id: string, v: string): { box: HTMLElement; input: HTMLTextAreaElement; out: HTMLElement; print: HTMLElement } => { const input = h("textarea", { class: "field", id, rows: 3, maxlength: 400, oninput: () => draw(), value: v }), out = h("p", { class: "hash mono" }), print = h("div", { class: "print" }); return { box: h("div", {}, h("label", { for: id }, id === "ha" ? "文A" : "文B"), input, h("div", { class: "result" }, print, out)), input, out, print }; };
  const a = make("ha", "土曜の9時に、港の時計台に集合。"), b = make("hb", "土曜の8時に、港の時計台に集合。"), note = h("p", { class: "calc", "aria-live": "polite" });
  const draw = (): void => {
    const x = sha256(a.input.value), y = sha256(b.input.value), diff = [...x].filter((c, i) => c !== y[i]).length;
    a.out.textContent = x; a.print.replaceChildren(art(pattern(x))); b.print.replaceChildren(art(pattern(y)));
    b.out.replaceChildren(...[...y].map((c, i) => h("span", { class: c === x[i] ? "" : "diff" }, c)));
    note.textContent = diff ? `64けたのうち ${diff}けたが違います。` : "2つの文がまったく同じなので、ハッシュ値も同じです。";
  };
  draw();
  return h("div", {}, guide(SCENE, shimau, "シマウ館長", "文の「指紋」をとる（ハッシュ関数）", "……どんな長さの文からも、決まった長さの値が、できます。ここでは、本物のSHA-256を使って、います。", "normal").el,
    h("div", { class: "panel" }, h("div", { class: "cols" }, a.box, b.box), h("p", { class: "sub", style: "margin-top:10px" }, "模様は、ハッシュ値の1けたを1ますの色にしたものです。"), note),
    h("div", { class: "panel" }, h("h2", {}, "試してみよう"), h("ul", {}, h("li", {}, "1文字だけ変えると、ハッシュ値はどれくらい変わる？"), h("li", {}, "とても長い文にすると、ハッシュ値の長さは変わる？"), h("li", {}, "ハッシュ値だけを見て、元の文を当てられる？")),
    h("p", {}, "元の文に戻せないので、暗号化とは別のものです。書きかえられていないかを確かめるときや、パスワードの保存に使います。")));
}

export function sign(): HTMLElement {
  const sora = makeKeys(10007n, 10037n)!, fake = makeKeys(10009n, 10039n)!, ORIGINAL = "土曜の撮影は、9時に港へ集合。";
  // しくみが見える大きさにするため、ハッシュ値の先頭6けただけを使う
  const digest = (s: string): bigint => BigInt(`0x${sha256(s).slice(0, 6)}`);
  let signed = ORIGINAL, who = sora, seal: bigint | null = null;
  const letter = h("textarea", { class: "field", id: "letter", rows: 2, maxlength: 120, value: ORIGINAL, oninput: () => drawSender() });
  const calc = h("p", { class: "calc mono" }), sealOut = h("p", { class: "big mono seal" }), received = h("textarea", { class: "field", id: "received", rows: 2, maxlength: 120, oninput: () => clear() }), result = h("div", { "aria-live": "polite" });
  const signer = h("p", {}, "");
  const clear = (): void => { result.replaceChildren(); };
  const drawSender = (): void => { calc.textContent = `ハッシュ値 ${digest(letter.value)}`; };
  const put = (keys: typeof sora, name: string): void => { who = keys; signed = letter.value; seal = pow(digest(signed), who.d, who.n); sealOut.replaceChildren(icon(SEAL(who === sora ? "#ef6a5b" : "#8a7a9c")), String(seal)); signer.textContent = name; received.value = signed; clear(); };
  const verify = (): void => {
    if (seal === null) { result.replaceChildren(h("p", {}, "まだ署名が届いていません。左で署名しよう。")); return; }
    const now = digest(received.value), opened = pow(seal, sora.e, sora.n), good = now === opened;
    g.say(good ? "……合いました。これは、本物です。" : "……合いません。この手紙は、信じないで。", good ? "happy" : "surprise");
    result.replaceChildren(h("table", { class: "mono" }, h("tbody", {}, h("tr", {}, h("th", {}, "届いた文のハッシュ値"), h("td", {}, String(now))), h("tr", {}, h("th", {}, "署名をソラの公開鍵で計算"), h("td", {}, String(opened))))),
      h("div", { class: `say ${good ? "good" : "bad"}` }, h("p", {}, h("strong", {}, good ? "一致。ソラが書いた文で、書きかえもありません" : "一致しません。信じてはいけない文です")),
        h("p", {}, good ? "この署名を作れるのは、ソラの秘密鍵を持つ人だけです。" : who === fake ? "別の人の秘密鍵で作った署名は、ソラの公開鍵では合いません。" : "文を1文字でも変えると、ハッシュ値が変わるので分かります。")));
  };
  const g = guide(SCENE, himi, "ヒミちゃん", "本人が書いたことを確かめる（デジタル署名）", "……秘密鍵のヒミです。わたしが手紙に印をつけると、持ち主本人が書いた証拠になるの。みんなは、公開鍵で確かめられます。", "happy");
  drawSender(); put(sora, "ソラの署名つき");
  return h("div", {}, g.el,
    road([["me", "ソラ（書く人）", soraFace("happy"), [letter, calc, h("div", { class: "row" }, h("button", { class: "btn main", onclick: () => put(sora, "ソラの署名つき") }, "ソラの秘密鍵で署名する"), h("button", { class: "btn", onclick: () => put(fake, "なりすました人の署名つき") }, "なりすまして署名する"))]],
      ["net", "通り道", nozokin("proud"), ["文と署名が通ります。届くまでに、文を書きかえてみよう。", received, signer, sealOut]],
      ["you", "花子（確かめる人）", girl("think"), [h("p", {}, "ソラの公開鍵"), h("p", { class: "mono" }, `${sora.e}, ${sora.n}`), h("button", { class: "btn main", onclick: verify }, "署名を確かめる"), result]]]),
    h("div", { class: "panel" }, h("p", {}, h("strong", {}, "その公開鍵は、本当にソラのもの？")), h("p", {}, "偽物の公開鍵を「ソラのです」と渡されたら、だまされます。そこで、信頼できる認証局が「この公開鍵はこの人のもの」と署名した電子証明書を使います。")));
}
