/** 情報デザインの3つの手法：抽象化、可視化、構造化 */
import { art, h } from "../../shared/lab/lab.ts";
import { confetti, guide, icon } from "../../shared/lab/stage.ts";
import { BAND, haru } from "./art.ts";
import { keep, state } from "./state.ts";

const S = 'stroke="#3a2b3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
/** 水飲み場の絵の部品。need は、しるしに残したいもの */
const PARTS: { id: string; name: string; svg: string; need?: true }[] = [
  { id: "wall", name: "れんがの壁", svg: `<rect width="300" height="200" fill="#e0a184"/><path d="M0 50 H300 M0 100 H300 M0 150 H300 M50 0 V50 M150 0 V50 M250 0 V50 M100 50 V100 M200 50 V100 M50 100 V150 M150 100 V150 M250 100 V150 M100 150 V200 M200 150 V200" stroke="#fff" stroke-width="5"/>` },
  { id: "tree", name: "木", svg: `<path d="M34 200 V130" stroke="#8a5a3a" stroke-width="14"/><circle cx="34" cy="96" r="42" fill="#59b67f" ${S}/>` },
  { id: "bird", name: "鳥", svg: `<path d="M236 46 Q250 24 268 40 L286 44 L270 54 Q256 72 236 46Z" fill="#62a8ff" ${S}/>` },
  { id: "sink", name: "流し台の模様", svg: `<path d="M84 160 H226 V196 H84Z" fill="#dcd3ea" ${S}/><path d="M104 170 V188 M126 170 V188 M148 170 V188 M170 170 V188 M192 170 V188 M210 170 V188" stroke="#b98ae0" stroke-width="7"/>` },
  { id: "tap", name: "じゃ口", need: true, svg: `<path d="M92 66 H164 Q196 66 196 98 V108 H172 V100 Q172 90 160 90 H92Z" fill="#3a2b3c" ${S}/><path d="M118 62 V44 M100 42 H138" stroke="#3a2b3c" stroke-width="13" stroke-linecap="round"/>` },
  { id: "drop", name: "水のしずく", need: true, svg: `<path d="M184 120 Q206 148 184 158 Q162 148 184 120Z" fill="#2170ae" stroke="#2170ae" stroke-width="5" stroke-linejoin="round"/>` },
  { id: "shine", name: "光と影", svg: `<path d="M104 72 H150" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M70 198 Q150 176 240 198Z" fill="#00000040"/>` },
];
const G = 'fill="none" stroke="#3a2b3c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const label = (x: number, y: number, t: string, a = "middle"): string => `<text x="${x}" y="${y}" font-size="15" text-anchor="${a}" fill="#3a2b3c">${t}</text>`;
const FORMS = ["地図", "折れ線グラフ", "帯グラフ", "表"];
const FACTS: { id: string; q: string; right: string; why: string; svg: string }[] = [
  { id: "way", q: "駅から学校までの行き方", right: "地図", why: "どこで曲がるかは、場所の関係を絵にすると分かる。", svg: `<path d="M30 130 H140 V50 H270" ${G} stroke-width="16" style="stroke:#ffd23f"/><path d="M90 130 V160 M140 50 V20 M210 50 V120" ${G}/><circle cx="30" cy="130" r="11" fill="#ef6a5b"/><circle cx="270" cy="50" r="11" fill="#2170ae"/>${label(34, 108, "駅")}${label(264, 30, "学校")}${label(172, 88, "郵便局")}` },
  { id: "temp", q: "1週間の最高気温の変わり方", right: "折れ線グラフ", why: "上がった、下がったという変化は、線のかたむきで見える。", svg: `<path d="M36 14 V136 H290" ${G}/><path d="M56 104 L92 92 L128 100 L164 62 L200 40 L236 54 L272 84" ${G} style="stroke:#ef6a5b" stroke-width="6"/>${["月", "火", "水", "木", "金", "土", "日"].map((d, i) => label(56 + i * 36, 158, d)).join("")}${label(30, 46, "30", "end")}${label(30, 110, "20", "end")}` },
  { id: "ride", q: "40人の通学方法の割合", right: "帯グラフ", why: "全体を1本の帯にすると、どれがどれだけをしめるか見える。", svg: `<rect x="20" y="56" width="117" height="54" fill="#8fd3ff" ${S}/><rect x="137" y="56" width="78" height="54" fill="#ffd23f" ${S}/><rect x="215" y="56" width="65" height="54" fill="#8bd8a0" ${S}/>${label(78, 79, "自転車")}${label(78, 99, "45%")}${label(176, 79, "電車")}${label(176, 99, "30%")}${label(248, 79, "徒歩")}${label(248, 99, "25%")}` },
  { id: "bus", q: "乗るバスの時刻をさがす", right: "表", why: "決まった値を1つさがすときは、行と列でたどれる形がよい。", svg: `<path d="M40 24 H260 V144 H40Z M40 54 H260 M40 84 H260 M40 114 H260 M110 24 V144" ${G}/>${["時", "7", "8", "9"].map((t, i) => label(75, 45 + i * 30, t)).join("")}${["分", "05　20　45", "10　35", "15"].map((t, i) => label(185, 45 + i * 30, t)).join("")}` },
];
const HEADS = ["日程", "持ち物", "約束"];
const CARDS: [string, string][] = [["8時 校門に集合", "日程"], ["水筒", "持ち物"], ["列をはなれない", "約束"], ["10時 水族館に着く", "日程"], ["べんとう", "持ち物"], ["館内では走らない", "約束"], ["15時 学校で解散", "日程"], ["雨具", "持ち物"], ["困ったら先生に言う", "約束"]];
const m = state.methods;
export const METHOD_NAMES: [string, string][] = [["abstract", "抽象化"], ["visual", "可視化"], ["structure", "構造化"]];

export function methods(): HTMLElement {
  const g = guide(BAND, haru, "ハルさん", "情報デザインの3つの手法", "原則は、並べ方や見せ方のこつ。その前に、情報の形そのものを変える3つの手法があるんだ。", "normal");
  const clear = (id: string, talk: string): void => { if (m[id] === "できた") return; m[id] = "できた"; keep(); g.say(talk, "happy"); if (METHOD_NAMES.every(([k]) => m[k] === "できた")) confetti(); };

  // 抽象化
  const on = new Set(PARTS.map((p) => p.id)), big = h("div", { class: "sign big" }), mid = h("div", { class: "sign mid" }), tiny = h("div", { class: "sign tiny" }), says = h("div", { class: "say", "aria-live": "polite" });
  const toggles = h("div", { class: "row2" }, ...PARTS.map((p) => h("button", { class: "mini", "aria-pressed": "true", onclick: (e: Event) => { if (on.has(p.id)) on.delete(p.id); else on.add(p.id); (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(on.has(p.id))); sign(); } }, p.name)));
  function sign(): void {
    const svg = `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#fff"/>${PARTS.filter((p) => on.has(p.id)).map((p) => p.svg).join("")}</svg>`;
    [big, mid, tiny].forEach((b, i) => b.replaceChildren(art(svg, i ? "" : "水飲み場のしるし")));
    const lost = PARTS.filter((p) => p.need && !on.has(p.id)), extra = PARTS.filter((p) => !p.need && on.has(p.id)), ok = !lost.length && !extra.length;
    says.className = `say${ok ? " good" : ""}`;
    says.replaceChildren(h("p", {}, ok && h("strong", {}, "伝わるしるしになった "), ok ? "必要な所だけを残して、ほかをけずることを抽象化という。こうしてできた、文字がなくても伝わる絵の記号がピクトグラム。" : lost.length ? `「${lost[0].name}」を消すと、水を飲む所だと伝わりにくい。` : `あと${extra.length}つ、なくても伝わるものがある。いちばん小さい絵で見くらべよう。`));
    if (ok) clear("abstract", "小さくしても、水飲み場だと分かるね！");
  }
  sign();

  // 可視化
  const facts = h("div", { class: "facts" }, ...FACTS.map((f) => {
    const out = h("div", { "aria-live": "polite" }), row = h("div", { class: "row2" }, ...FORMS.map((x) => h("button", { class: "mini", onclick: () => pickForm(x) }, x)));
    const pickForm = (x: string): void => {
      const ok = x === f.right;
      m[`v-${f.id}`] ||= x; keep();
      row.querySelectorAll("button").forEach((b) => { b.setAttribute("aria-pressed", String(b.textContent === x)); if (ok) b.disabled = true; });
      out.replaceChildren(...(ok ? [art(`<svg viewBox="0 0 300 170">${f.svg}</svg>`, `${f.q}を${f.right}にした例`), h("p", { class: "good" }, h("b", {}, `${f.right}：`), f.why)] : [h("p", { class: "bad" }, `${x}だと、「${f.q}」は読み取りにくい。何を知りたいのかを考えよう。`)]));
      if (ok) { done.add(f.id); if (done.size === FACTS.length) clear("visual", "知りたいことに合わせて、見せ方を選べたね。"); }
    };
    return h("div", { class: "fact" }, h("h4", {}, f.q), row, out);
  }));
  const done = new Set<string>();

  // 構造化
  const put = new Map<string, string>();
  let hold = "";
  const pool = h("div", { class: "pool" }), shelves = h("div", { class: "shelves" }), told = h("div", { "aria-live": "polite" });
  const card = (t: string): HTMLElement => h("button", { class: "card", "aria-pressed": String(hold === t), onclick: (e: Event) => { e.stopPropagation(); if (put.has(t)) put.delete(t); hold = hold === t ? "" : t; sort(); } }, t);
  function sort(): void {
    const rest = CARDS.map((c) => c[0]).filter((t) => !put.has(t));
    pool.replaceChildren(...rest.map(card));
    if (!rest.length) pool.append(h("p", { class: "sub" }, "カードを押すと、置き場所を選び直せます。"));
    shelves.replaceChildren(...HEADS.map((name) => h("div", { class: "shelf" }, h("button", { class: "mini", disabled: !hold, onclick: () => { put.set(hold, name); hold = ""; sort(); } }, hold ? `「${name}」に入れる` : name), ...CARDS.map((c) => c[0]).filter((t) => put.get(t) === name).map(card))));
    if (rest.length) { told.replaceChildren(h("p", { class: "sub" }, hold ? "入れる見出しを選ぼう。" : "カードを1枚押そう。")); return; }
    const wrong = CARDS.filter(([t, k]) => put.get(t) !== k);
    told.replaceChildren(h("div", { class: `say ${wrong.length ? "bad" : "good"}` }, h("p", {}, wrong.length ? `「${wrong[0][0]}」の場所を見直そう。` : h("strong", {}, "さがしやすい形になった "), !wrong.length && "情報を整理して、まとまりや順番、上下の関係をはっきりさせることを構造化という。本の目次やWebサイトのメニューも同じ。")));
    if (!wrong.length) clear("structure", "見出しがつくと、知りたい所へすぐ行けるね。");
  }
  sort();
  const head = (n: string, t: string, p: string): HTMLElement[] => [h("h2", {}, icon(p), `${n}：${t}`)];
  return h("div", {}, g.el,
    h("div", { class: "panel" }, ...head("抽象化", "けずって、しるしにする", '<circle cx="24" cy="24" r="19" fill="#ffd23f"/><path d="M24 14 V34 M16 26 L24 34 L32 26"/>'), h("p", {}, "学校の水飲み場を示すしるしを作ろう。部品を押すと、消したり出したりできる。小さくしても伝わる形にするには、何を残す？"),
      h("div", { class: "signs" }, big, h("div", { class: "far" }, h("div", {}, mid, "はなれて見ると"), h("div", {}, tiny, "もっと遠くから"))), toggles, says),
    h("div", { class: "panel" }, ...head("可視化", "目に見える形にする", '<path d="M7 41 H42 M12 41 V28 M22 41 V17 M32 41 V8" stroke-width="6"/>'), h("p", {}, "数字や文章のままでは分かりにくい情報を、図やグラフにする。知りたいことに合う形を選ぼう。絵とデータを組み合わせて伝える図は、インフォグラフィックスという。"), facts),
    h("div", { class: "panel" }, ...head("構造化", "まとまりと順番をつける", '<path d="M7 10 H20 M14 10 V38 H22 M14 24 H22 M27 24 H42 M27 38 H42" stroke-width="5"/>'), h("p", {}, "遠足のお知らせが、ばらばらのメモのまま。カードを押してから、合う見出しに入れよう。"), pool, shelves, told));
}
