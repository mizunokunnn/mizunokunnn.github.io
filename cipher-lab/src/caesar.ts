import { nozokin } from "../../network-adventure/src/chars.ts";
import { art, h, pick } from "../../shared/lab/lab.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { DISK, SCENE } from "./art.ts";

const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const shift = (s: string, k: number): string => [...s.toUpperCase()].map((c) => { const i = AZ.indexOf(c); return i < 0 ? c : AZ[(i + k + 26) % 26]; }).join("");
const SECRETS = ["MEET ME AT THE LIGHTHOUSE", "THE CAKE IS IN THE SCIENCE ROOM", "BRING YOUR UMBRELLA TOMORROW", "THE TEST STARTS AT NINE", "LOOK UNDER THE BLUE BENCH"];

export function caesar(): HTMLElement {
  let key = 3;
  const input = h("input", { class: "field mono wide", id: "plain", value: "MEET AT NINE", maxlength: 40, autocomplete: "off", oninput: () => draw() });
  const kv = h("b"), disk = art(DISK), g = guide(SCENE, nozokin, "ノゾキン", "文字をずらしてかくす（シーザー暗号）", "おれは海賊ノゾキン。のぞいた手紙が暗号だと、読めねえんだよな。どうやって作るんだ？", "think"), out = h("p", { class: "big mono", id: "caesar-out", "aria-live": "polite" });
  const range = h("input", { type: "range", id: "key", min: 1, max: 25, value: key, oninput: () => { key = Number(range.value); draw(); } });
  const draw = (): void => {
    kv.textContent = `${key}文字`;
    out.textContent = shift(input.value.normalize("NFKC"), key) || "（文を入れよう）";
    disk.querySelector<SVGElement>(".inner")!.style.rotate = `${-key * 360 / 26}deg`;
  };
  const box = h("div");
  const steal = (): void => {
    const plain = pick(SECRETS), k = 1 + Math.floor(Math.random() * 25), secret = shift(plain, k);
    const list = h("ol", { class: "tries mono" }), msg = h("div", { "aria-live": "polite" });
    let n = 0;
    const more = h("button", { class: "btn main", onclick: () => { for (let i = 0; i < 5 && n < 25; i++) { n++; const t = shift(secret, -n); list.append(h("li", {}, h("button", { onclick: () => {
      if (t === plain) { confetti(); g.say(`鍵は${k}か！ 25回試すだけなら、おれにだって読めるじゃねえか。`, "happy"); }
      msg.replaceChildren(t === plain ? h("div", { class: "say good" }, h("p", {}, h("strong", {}, `鍵は${k}。読めました`)), h("p", {}, "鍵は25通りしかないので、順番に試すだけで破れます。安全な暗号には、試しきれないほど多くの鍵が必要です。")) : h("div", { class: "say bad" }, h("p", {}, "意味のある英文になっているか、もう一度見よう。")));
    } }, t))); } more.disabled = n >= 25; } }, "鍵を5つずつ試す");
    box.replaceChildren(h("p", { class: "big mono" }, secret), h("div", { class: "row" }, more, h("button", { class: "btn", onclick: steal }, "別の暗号文")), h("p", { class: "sub" }, "英文として読めるものを見つけたら、押そう。"), msg, list);
  };
  draw(); steal();
  return h("div", {}, g.el,
    h("div", { class: "panel wheel" }, disk, h("div", {},
      h("p", {}, "アルファベットを、決めた数だけ後ろにずらします。ずらす数が「鍵」です。外の文字を、内の文字に置きかえます。"),
      h("label", { for: "plain" }, "元の文（平文）"), input,
      h("label", { class: "slide", for: "key", style: "margin-top:14px" }, "鍵（ずらす数）", kv), range,
      h("p", { class: "after" }, "暗号文"), out)),
    h("div", { class: "panel" }, h("h2", {}, "ぬすみ見た暗号文を破る"), h("p", {}, "今度は、鍵を知らない側になります。何番目の鍵で読めるだろう？"), box));
}
