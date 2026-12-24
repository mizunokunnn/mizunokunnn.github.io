import { nozokin } from "../../network-adventure/src/chars.ts";
import { kou } from "../../security-adventure/src/chars.ts";
import { h, pick } from "../../shared/lab/lab.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { road } from "./common.ts";
import { makeKeys, pow, type Keys } from "./rsa.ts";

const PRIMES = [11n, 13n, 17n, 19n, 23n, 29n];
const ALL = PRIMES.flatMap((p) => PRIMES.filter((q) => q > p).map((q) => makeKeys(p, q))).filter((k) => k !== null);
export function publicKey(): HTMLElement {
  let k: Keys = ALL[0], m = 15n;
  const root = h("div"), g = guide(SCENE, kou, "コウちゃん", "閉める鍵と、開ける鍵を分ける（公開鍵暗号）", "わたしは公開鍵のコウ！ わたしで閉めた箱は、わたしでは開かないの。開けられるのは、ソラさんが持つ秘密鍵だけ。だから、鍵を渡さなくていいんだよ。", "happy");
  const fresh = (): void => { k = pick(ALL.filter((x) => x !== k)); draw(); };
  const draw = (): void => {
    const c = pow(m, k.e, k.n), step = h("div", { class: "steps" });
    const hour = h("select", { class: "field", id: "hour", "aria-label": "集合の時刻", onchange: () => { m = BigInt(hour.value); draw(); root.querySelector<HTMLElement>("#hour")?.focus(); } }, ...Array.from({ length: 13 }, (_, i) => h("option", { value: i + 8, selected: BigInt(i + 8) === m }, `${i + 8}時`)));
    const opened = h("p", { class: "big mono", id: "opened", "aria-live": "polite" }, "？"), peek = h("p", { "aria-live": "polite" });
    const guess = h("input", { class: "field mono num", type: "number", "aria-label": "1つ目の素数", id: "p" }), guess2 = h("input", { class: "field mono num", type: "number", "aria-label": "2つ目の素数", id: "q" }), broken = h("div", { "aria-live": "polite" });
    step.append(road([
      ["me", "花子（送る人）", girl("happy"), ["集合の時刻を、ソラだけに伝えたい。", hour, h("p", {}, "ソラの公開鍵で暗号化"), h("p", { class: "calc mono" }, `${m}`, h("sup", {}, String(k.e)), ` ÷ ${k.n} のあまり ＝ `, h("b", {}, String(c)))]],
      ["net", "通り道（だれでも見られる）", nozokin("think"), [h("p", {}, "ソラの公開鍵"), h("p", { class: "big mono" }, `${k.e}, ${k.n}`), h("p", {}, "暗号文"), h("p", { class: "big mono" }, String(c)),
        h("button", { class: "btn", onclick: () => { peek.textContent = `公開鍵でもう一度計算すると ${pow(c, k.e, k.n)}。元の時刻には戻りません。`; } }, "公開鍵で開けてみる"), peek]],
      ["you", "ソラ（受け取る人）", sora("happy"), [h("p", {}, "秘密鍵（だれにも見せない）"), h("p", { class: "big mono" }, `${k.d}, ${k.n}`), h("button", { class: "btn main", onclick: () => { opened.textContent = `${pow(c, k.d, k.n)}時`; } }, "秘密鍵で開ける"), opened, h("p", { class: "calc mono" }, `${c}`, h("sup", {}, String(k.d)), ` ÷ ${k.n} のあまり`)]],
    ]));
    root.replaceChildren(
      g.el,
      step, h("button", { class: "btn", onclick: fresh }, "ソラが新しい鍵を作る"),
      h("div", { class: "panel", style: "margin-top:22px" }, h("h2", {}, "この暗号を破ってみる"),
      h("p", {}, `公開鍵の ${k.n} は、2つの素数をかけた数です。その2つが分かると、秘密鍵を計算できます。11から29までの素数で探そう。`),
      h("div", { class: "row" }, guess, "×", guess2, `＝ ${k.n}`, h("button", { class: "btn main", onclick: () => {
        const p = Number(guess.value), q = Number(guess2.value), good = p > 1 && q > 1 && BigInt(Math.floor(p)) * BigInt(Math.floor(q)) === k.n;
        if (good) { confetti(); g.say("えーっ、破られちゃった！ 本物のわたしは、もっともっと大きな数でできてるんだからね。", "surprise"); }
        broken.replaceChildren(h("div", { class: `say ${good ? "good" : "bad"}` }, good ? h("div", {}, h("p", {}, h("strong", {}, `破れました。秘密鍵は ${k.d}`)), h("p", {}, "本物では、かけた数が600けた以上あります。今のコンピュータでは、2つの素数を現実的な時間で見つけられません。")) : h("p", {}, `かけると ${Number.isFinite(p * q) ? p * q : "？"}。${k.n} になる2つを探そう。`)));
      } }, "確かめる")), broken));
  };
  fresh();
  return root;
}
