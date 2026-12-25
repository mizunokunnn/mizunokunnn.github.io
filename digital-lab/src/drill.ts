import { hakaru } from "../../digital-adventure/src/chars.ts";
import { h, pick } from "../../shared/lab/lab.ts";
import { guide, icon } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import type { Item } from "../../shared/record.ts";
import { old, saved, unit } from "./units.ts";

interface Q { q: string; a: string; steps: string[] }
const int = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
const c = (n: number): string => n.toLocaleString("ja-JP");
const runs = (s: string): string => s.replace(/(.)\1*/g, (m, x: string) => x + m.length);

const MAKERS: Record<string, () => Q> = {
  "2進数から10進数": () => { const n = int(9, 127), b = n.toString(2), w = [...b].map((d, i) => (d === "1" ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean); return { q: `2進数 ${b} を10進数にすると？`, a: String(n), steps: [`1が立っている位は ${w.join("、")}`, `${w.join("＋")} ＝ ${n}`] }; },
  "10進数から2進数": () => { const n = int(9, 127), w = n.toString(2); return { q: `10進数 ${n} を2進数にすると？`, a: w, steps: ["2で割ったあまりを、下から順に並べる", `${n} ＝ ${[...w].map((d, i) => (d === "1" ? 2 ** (w.length - 1 - i) : 0)).filter(Boolean).join("＋")} なので ${w}`] }; },
  "2進数と16進数": () => { const n = int(17, 255), b = n.toString(2).padStart(8, "0"), x = n.toString(16).toUpperCase(); return Math.random() < .5 ? { q: `2進数 ${b} を16進数にすると？`, a: x.padStart(2, "0"), steps: ["4けたずつに区切る", `${b.slice(0, 4)} は ${x[0]}、${b.slice(4)} は ${x[1]}`] } : { q: `16進数 ${x} を2進数（8けた）にすると？`, a: b, steps: ["1けたを4けたの2進数にする", `${x[0]} は ${b.slice(0, 4)}、${x[1]} は ${b.slice(4)}`] }; },
  "単位の換算": () => { const k = unit.k, n = int(2, 9); return pick([() => ({ q: `${n} KB は何Bか。1KB＝${k}B とする。`, a: String(n * k), steps: ["大きい単位を小さい単位に直すので、かけ算", `${n} × ${c(k)} ＝ ${c(n * k)}`] }), () => ({ q: `${n * 8} ビットは何Bか。`, a: String(n), steps: ["8ビットで1B", `${n * 8} ÷ 8 ＝ ${n}`] }), () => ({ q: `${n} MB は何KBか。1MB＝${k}KB とする。`, a: String(n * k), steps: ["大きい単位を小さい単位に直すので、かけ算", `${n} × ${c(k)} ＝ ${c(n * k)}`] })])(); },
  "画像のデータ量": () => { const [w, t] = pick([[100, 80], [200, 100], [320, 240], [400, 300], [640, 480]]), b = pick([1, 8, 24]); return { q: `横${w}×縦${t}画素の画像。1画素を${b}ビットで表すと、データ量は何Bか。`, a: String(w * t * b / 8), steps: [`画素の数は ${w}×${t} ＝ ${c(w * t)}`, `${c(w * t)} × ${b} ＝ ${c(w * t * b)}ビット`, `÷8 で ${c(w * t * b / 8)}B`] }; },
  "音のデータ量": () => { const r = pick([8000, 22050, 44100]), b = pick([8, 16]), ch = pick([1, 2]), s = pick([2, 5, 10]); return { q: `標本化周波数 ${c(r)}Hz、量子化ビット数 ${b}ビット、${ch === 1 ? "モノラル" : "ステレオ（2チャンネル）"}で${s}秒録音した。データ量は何Bか。`, a: String(r * b * ch * s / 8), steps: [`1秒・1チャンネルで ${c(r)}×${b} ＝ ${c(r * b)}ビット`, `×${ch}チャンネル×${s}秒 ＝ ${c(r * b * ch * s)}ビット`, `÷8 で ${c(r * b * ch * s / 8)}B`] }; },
  "動画のデータ量": () => { const [w, t] = pick([[100, 50], [200, 100], [320, 200]]), f = pick([10, 24, 30]), s = pick([2, 5, 10]), one = w * t * 3; return { q: `横${w}×縦${t}画素、1画素24ビットのフレームを、1秒に${f}枚（${f}fps）で${s}秒。圧縮しないと何Bか。`, a: String(one * f * s), steps: [`1枚は ${w}×${t}×24÷8 ＝ ${c(one)}B`, `枚数は ${f}×${s} ＝ ${f * s}枚`, `${c(one)} × ${f * s} ＝ ${c(one * f * s)}B`] }; },
  "圧縮": () => { if (Math.random() < .5) { const p = pick([10, 20, 25, 40, 60, 75]), before = pick([200, 400, 800, 1200]); return { q: `${before}KBのファイルを圧縮したら${before * p / 100}KBになった。圧縮率は何％か。圧縮率＝圧縮後÷圧縮前×100 とする。`, a: String(p), steps: ["圧縮後を圧縮前で割って、100をかける", `${before * p / 100} ÷ ${before} × 100 ＝ ${p}`] }; } const s = ["A", "B", "A", "B"].slice(0, int(3, 4)).map((x) => x.repeat(int(2, 7))).join(""); return { q: `${s} を「文字と続く個数」で表すと？　例 AAABB は A3B2`, a: runs(s), steps: ["同じ文字が続く所で区切る", `${s.length}文字が ${runs(s).length}文字になる`] }; },
};

const clean = (s: string): string => s.normalize("NFKC").toUpperCase().replace(/[\s,、，]|^0X|^#|B$(?<=\d\s*B)|[%％]$/g, "");
const same = (x: string, a: string): boolean => { const s = clean(x); return s === a || (/^[01]+$/.test(a) && s.replace(/^0+/, "") === a.replace(/^0+/, "")) || (/^0/.test(a) && s === a.replace(/^0+/, "")); };

const count = (v: unknown): number => (typeof v === "number" && v >= 0 && v < 1e5 ? Math.floor(v) : 0);
export const score = {
  right: count(old.score.right), all: count(old.score.all), marks: (Array.isArray(old.score.marks) ? old.score.marks : []).map(Boolean).slice(-12),
  items: (Array.isArray(old.score.items) ? old.score.items : []).filter((x): x is Item => typeof x?.q === "string" && typeof x.mine === "string" && typeof x.right === "string").slice(-10),
};
export function drill(): HTMLElement {
  let kind = "まぜて出す", q: Q, first = true;
  const ask = h("p", { class: "ask" }), out = h("div", { "aria-live": "polite" }), tally = h("div", { class: "tally" });
  const teacher = guide(SCENE, hakaru, "ハカルさん", "計算の練習", "はい、次の方どうぞ。データの重さは、計算ではかれますよ。まちがえたら、ヒントを出します。");
  const { marks } = score;
  const input = h("input", { class: "field mono", id: "ans", autocomplete: "off", "aria-label": "答え" });
  const kinds = h("select", { class: "field", id: "kind", onchange: () => { kind = kinds.value; next(); } }, ...["まぜて出す", ...Object.keys(MAKERS)].map((k) => h("option", {}, k)));
  const check = h("button", { class: "btn main", onclick: () => judge() }, "答え合わせ"), skip = h("button", { class: "btn", onclick: () => next() }, "次の問題");
  const next = (): void => {
    q = MAKERS[kind === "まぜて出す" ? pick(Object.keys(MAKERS)) : kind](); first = true;
    ask.textContent = q.q; input.value = ""; check.disabled = false; out.replaceChildren(); show();
  };
  const show = (): void => { tally.replaceChildren(...marks.map((x) => icon(x ? '<path d="M24 4 L30 17 L44 19 L34 29 L36 43 L24 36 L12 43 L14 29 L4 19 L18 17Z" fill="#ffd23f"/>' : '<path d="M24 4 L30 17 L44 19 L34 29 L36 43 L24 36 L12 43 L14 29 L4 19 L18 17Z" fill="#ece6ec"/>')), h("span", {}, score.all ? `1回目で正解 ${score.right} / ${score.all}問` : "")); };
  const judge = (): void => {
    if (!input.value.trim()) { out.replaceChildren(h("p", { class: "sub" }, "答えを書いてから押してください。")); return; }
    const good = same(input.value, q.a);
    teacher.say(good ? pick(["ぴったりです！", "お見事。1バイトも狂いません。", "正解です。次もどうぞ。"]) : "おや、数字が合いませんね。ヒントを見て、もう一度どうぞ。", good ? "happy" : "think");
    if (first) { marks.push(good); marks.splice(0, marks.length - 12); score.all++; if (good) score.right++; else score.items.push({ q: q.q, mine: input.value.trim(), right: q.a }); }
    else if (good) { const it = score.items[score.items.length - 1]; if (it?.q === q.q) it.again = true; }
    first = false; saved.put(); show();
    if (good) { check.disabled = true; out.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "正解")), ...q.steps.map((s) => h("p", {}, s)))); skip.focus(); return; }
    const hint = h("div", { class: "say bad" }, h("p", {}, h("strong", {}, "ちがいます")), h("p", {}, `ヒント：${q.steps[0]}`));
    hint.append(h("button", { class: "btn", onclick: (e: Event) => { (e.target as HTMLElement).replaceWith(...q.steps.slice(1).map((s) => h("p", {}, s)), h("p", {}, `答えは ${q.a}`)); check.disabled = true; } }, "解き方と答えを見る"));
    out.replaceChildren(hint); input.select();
  };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && !check.disabled) judge(); });
  document.addEventListener("unit", () => next());
  next();
  return h("div", { class: "drill" }, teacher.el, h("div", { class: "panel" }, h("div", { class: "row" }, h("label", { for: "kind" }, "問題の種類"), kinds), h("div", { class: "board" }, ask), h("div", { class: "row" }, input, check, skip), out, tally));
}
