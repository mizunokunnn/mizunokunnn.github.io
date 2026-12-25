import { hakaru } from "../../digital-adventure/src/chars.ts";
import { h } from "../../shared/lab/lab.ts";
import { guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { CLEAN, type Col, COLS, ISSUES, live, mean, median, type NumCol, nums, ROWS, show, table, WAYS } from "./data.ts";
import { keep as store, log, note, stars } from "./log.ts";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const SLEEP = nums(CLEAN, "sleep");
const FIRST = 3, N = 6, cls = (i: number): string => `${FIRST + i}以上${FIRST + i + 1}未満`;
const count = Array.from({ length: N }, (_, i) => SLEEP.filter((v) => Math.floor(v) === FIRST + i).length);
/** 最初に手で積む8個。ちょうど境目の値をまぜてある */
const HAND = [6.5, 7, 5.5, 8, 6, 7.5, 3.5, 8.5];
const REST = (() => { const l = [...SLEEP]; for (const v of HAND) l.splice(l.indexOf(v), 1); return l; })();
const READ: { q: string; list: string[]; a: number; hint: string; why: string }[] = [
  { q: "階級「6以上7未満」の度数は？", list: [`${count[3]}人`, `${count[4]}人`, `${SLEEP.length}人`], a: 0, hint: "度数は、その階級に入っているデータの数。箱の数を数えます。", why: `箱が${count[3]}個。度数は${count[3]}です。` },
  { q: "睡眠が7時間以上の人は、何人？", list: [`${count[4]}人`, `${count[4] + count[5]}人`, `${count[3] + count[4] + count[5]}人`], a: 1, hint: "7以上は、1本の棒だけではありません。", why: `「7以上8未満」の${count[4]}人と「8以上9未満」の${count[5]}人をたして、${count[4] + count[5]}人です。` },
  { q: "中央値が入る階級は？", list: [cls(2), cls(3), cls(4)], a: 1, hint: `${SLEEP.length}人の真ん中は、小さい方から15番目と16番目。左の棒から順にたしていきます。`, why: `左から順にたすと、6未満までで${count[0] + count[1] + count[2]}人、7未満までで${count[0] + count[1] + count[2] + count[3]}人。15番目と16番目は「6以上7未満」です。` },
  { q: "この図だけを見て、分かることは？", list: ["いちばん眠っている人の、正確な睡眠時間", "6時間以上8時間未満に、多くの人が集まっていること", "よく眠る人ほど、通学時間が短いこと"], a: 1, hint: "ヒストグラムでは、1人ずつの正確な値や、ほかの列との関係は分かりません。", why: "散らばり方と、どこに集まっているかが分かるのが、ヒストグラムのよい所です。" },
];
export const READ_ALL = READ.length + HAND.length;

function stack(): HTMLElement {
  const g = guide(SCENE, hakaru, "ハカルさん", "ヒストグラムを積もう", "はい、次の方どうぞ。睡眠時間のカードを、合う階級に積んでください。境目の値に、ご注意を。");
  const piles = Array.from({ length: N }, () => [] as number[]), out = h("div", { "aria-live": "polite" }), card = h("div", { class: "slip" }), quiz = h("div");
  const ask = (v: number): string => `睡眠${v}時間が入る階級`, yet = HAND.findIndex((v) => !log.read.solved(ask(v)));
  let at = yet < 0 ? HAND.length : yet;
  HAND.slice(0, at).forEach((v) => piles[Math.floor(v) - FIRST].push(v));
  const cols = piles.map((_, i) => h("button", { class: "tower", onclick: () => put(i) }));
  const table1 = h("tbody");
  const draw = (last = -1): void => {
    cols.forEach((b, i) => { b.setAttribute("aria-label", `${cls(i)}の階級。いま${piles[i].length}個`); b.replaceChildren(h("span", { class: "blocks" }, ...piles[i].map((v, k) => h("i", { class: i === last && k === piles[i].length - 1 ? "new" : "" }, String(v)))), h("span", { class: "axis" }, h("b", {}, String(FIRST + i)), i === N - 1 && h("b", {}, String(FIRST + N)))); });
    table1.replaceChildren(...piles.map((p, i) => h("tr", {}, h("td", {}, cls(i)), h("td", {}, String(p.length)))), h("tr", {}, h("th", {}, "合計"), h("td", {}, h("b", {}, String(piles.reduce((a, p) => a + p.length, 0))))));
  };
  const showCard = (): void => card.replaceChildren(h("span", { class: "sub" }, `${at + 1}枚目 / ${HAND.length}枚`), h("b", {}, `${HAND[at]}時間`), h("span", {}, "合う階級の柱を押す"));
  function put(i: number): void {
    if (at >= HAND.length) return;
    const v = HAND[at], ok = Math.floor(v) - FIRST === i;
    log.read.add(ask(v), cls(i), cls(Math.floor(v) - FIRST), ok);
    if (!ok) { out.replaceChildren(note(false, "その階級ではありません", v === Math.floor(v) ? `ちょうど${v}は、「${v}以上」に入ります。「${v}未満」には、${v}は入りません。` : `${v}は、${Math.floor(v)}と${Math.floor(v) + 1}の間です。`)); g.say("おや、はかりが、かたむきました。", "think"); return; }
    piles[i].push(v); at++; draw(i);
    out.replaceChildren(h("p", { class: "yes" }, h("b", {}, "正解。"), `${v}は「${cls(i)}」。`));
    if (at < HAND.length) { showCard(); g.say("ぴったりです。次をどうぞ。", "happy"); return; }
    offer();
    g.say("お見事。以上と未満は、もう大丈夫ですね。", "happy");
  }
  const offer = (): void => card.replaceChildren(h("b", {}, "ここからは自動"), h("button", { class: "btn main", onclick: () => void auto(still) }, `残り${REST.length}人分を積む`));
  async function auto(fast: boolean): Promise<void> {
    card.replaceChildren(h("b", {}, "積んでいます"));
    for (const v of REST) { const i = Math.floor(v) - FIRST; piles[i].push(v); draw(i); if (!fast) await new Promise((r) => setTimeout(r, 90)); }
    log.stacked = true; store();
    piles.forEach((p) => p.sort((a, b) => a - b)); draw();
    card.replaceChildren(h("span", { class: "sub" }, `欠損値の2人をのぞく${SLEEP.length}人分`), h("b", {}, "ヒストグラム完成"));
    out.replaceChildren();
    g.say("できました。棒の高さが、度数です。4つの問いに、答えてみましょう。", "proud");
    read();
  }
  function read(): void {
    let done = 0;
    const top = h("div", {}, stars(0, READ.length));
    quiz.replaceChildren(h("h3", {}, "読み取ろう"), top, h("ol", { class: "reads" }, ...READ.map((r) => {
      const say = h("div", { "aria-live": "polite" });
      const bs = r.list.map((t, k) => h("button", { class: "btn", "aria-pressed": "false", onclick: () => { log.read.add(r.q, t, r.list[r.a], k === r.a); mark(k); } }, t));
      const mark = (k: number): void => {
        const ok = k === r.a;
        bs.forEach((b, j) => b.setAttribute("aria-pressed", String(j === k)));
        if (ok) { bs.forEach((b) => { b.disabled = true; }); done++; top.replaceChildren(stars(done, READ.length)); }
        say.replaceChildren(h("p", { class: ok ? "yes" : "no" }, h("b", {}, ok ? "正解。" : "もう一度。"), ok ? r.why : r.hint));
      };
      if (log.read.solved(r.q)) mark(r.a);
      return h("li", {}, h("p", {}, h("b", {}, r.q)), h("div", { class: "row" }, ...bs), say);
    })));
  }
  draw(); if (at < HAND.length) showCard(); else if (log.stacked) void auto(true); else offer();
  return h("div", {}, g.el, h("div", { class: "panel" }, h("div", { class: "build" }, h("div", {}, h("div", { class: "towers" }, ...cols), h("p", { class: "sub center" }, "睡眠時間（時間）")),
    h("div", {}, card, out, h("table", { class: "freq" }, h("thead", {}, h("tr", {}, h("th", {}, "階級（時間）"), h("th", {}, "度数（人）"))), table1))), quiz));
}

const WIDTH: Record<NumCol, { list: number[]; raw: number[] }> = { sleep: { list: [0.5, 1, 2, 3], raw: [20, 50, 100] }, commute: { list: [5, 10, 20, 50], raw: [50, 100, 200] }, phone: { list: [15, 30, 60, 120], raw: [15, 30, 60, 120] } };
function free(): HTMLElement {
  let c: Col = "commute", before = false, w = 10;
  const pick = h("div", { class: "row small" }), plot = h("div", { class: "plot" }), words = h("p"), freq = h("div", { class: "grid short", tabindex: "0", role: "region", "aria-label": "度数分布表" }), msg = h("p", { class: "sub", "aria-live": "polite" });
  const f = (n: number): string => String(Math.round(n * 100) / 100);
  const seg = (label: string, on: boolean, go: () => void): HTMLElement => h("button", { class: "btn", "aria-pressed": String(on), onclick: () => { go(); draw(); } }, label);
  function draw(): void {
    const info = COLS.find((x) => x.id === c)!, rows = before ? ROWS : live(), narrow = innerWidth < 700, W = narrow ? 420 : 760, H = 350;
    msg.textContent = "";
    const widths = c === "way" || c === "no" ? [] : WIDTH[c][before ? "raw" : "list"];
    if (widths.length && !widths.includes(w)) w = widths[1];
    pick.replaceChildren(
      h("div", { class: "row small", role: "group", "aria-label": "表" }, seg("整理する前", before, () => { before = true; }), seg("いまの表", !before, () => { before = false; })),
      h("div", { class: "row small", role: "group", "aria-label": "列" }, ...COLS.slice(1).map((x) => seg(x.name, c === x.id, () => { c = x.id; if (c !== "way") w = WIDTH[c as NumCol][before ? "raw" : "list"][1]; }))),
      h("div", { class: "row small", role: "group", "aria-label": "階級の幅", hidden: !widths.length }, h("b", {}, "階級の幅"), ...widths.map((x) => seg(`${x}${info.unit}`, x === w, () => { w = x; }))));
    let bars: { name: string; n: number }[], lines = "", ticks: string[] = [];
    const L = 44, B = 46, T = 54, R = 16, iw = W - L - R, ih = H - B - T;
    if (c === "way") {
      const names = [...WAYS, ...new Set(rows.map((r) => r.way).filter((x) => !WAYS.includes(x)))];
      bars = names.map((name) => ({ name, n: rows.filter((r) => r.way === name).length })).filter((b) => b.n);
      words.textContent = before ? "書き方がちがうだけで、別の棒になってしまいました。" : "通学方法は質的データなので、ヒストグラムではなく棒グラフにします。棒と棒の間をあけ、順番は自由です。";
    } else {
      const v = nums(rows, c), a = Math.floor(Math.min(...v) / w) * w, n = Math.floor((Math.max(...v) - a) / w + 1e-9) + 1;
      bars = Array.from({ length: n }, (_, i) => ({ name: `${f(a + i * w)}以上${f(a + (i + 1) * w)}未満`, n: 0 }));
      for (const x of v) bars[Math.floor((x - a) / w + 1e-9)].n++;
      const X = (x: number): number => L + (x - a) / (n * w) * iw, step = Math.ceil(n / (narrow ? 7 : 15));
      ticks = Array.from({ length: n + 1 }, (_, i) => (i % step ? "" : `<text x="${X(a + i * w)}" y="${H - B + 20}" text-anchor="middle">${f(a + i * w)}</text>`));
      const m = mean(v), d = median(v), left = m < d;
      const mark = (x: number, name: string, col: string, dash: string, end: boolean): string => { const at = end ? (X(x) < 130 ? "start" : "end") : (X(x) > W - 130 ? "end" : "start"); return `<path d="M${X(x)} ${end ? 24 : 4} V${H - B}" stroke="${col}" stroke-width="3" stroke-dasharray="${dash}"/><text x="${X(x) + (at === "end" ? -6 : 6)}" y="${end ? 38 : 18}" stroke="#fff" stroke-width="5" paint-order="stroke" text-anchor="${at}" fill="${col}" font-weight="800">${name} ${show(x)}</text>`; };
      lines = mark(m, "平均", "#b9352b", "", false) + mark(d, "中央値", "#2456b8", "7 5", true);
      const out = rows.length - v.length;
      words.textContent = before ? (c === "sleep" ? "けたちがいの値のせいで、ほとんどの人が1本の棒に入ってしまいました。" : `おかしな値や文字がまざったままです。${out}行は計算にも入っていません。`)
        : `${v.length}人分です。${Math.abs(m - d) < .3 * w ? "平均と中央値は、近い所にあります。" : left ? "平均が、中央値より小さくなっています。小さい側に離れた値がないか見ましょう。" : "平均が、中央値より大きくなっています。大きい側に離れた値がないか見ましょう。"}幅を変えると、形の見え方も変わります。`;
    }
    const top = Math.max(...bars.map((b) => b.n)), step = top <= 6 ? 1 : top <= 14 ? 2 : 5, max = Math.ceil(top / step) * step, bw = iw / bars.length, gap = c === "way" ? bw * .18 : 0;
    const grid = Array.from({ length: max / step + 1 }, (_, i) => { const y = T + ih - i * step / max * ih; return `<path d="M${L} ${y} H${W - R}" stroke="#ddd3dd"/><text x="${L - 8}" y="${y + 5}" text-anchor="end">${i * step}</text>`; }).join("");
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${info.name}の${c === "way" ? "棒グラフ" : "ヒストグラム"}">${grid}${bars.map((b, i) => `<rect x="${L + i * bw + gap}" y="${T + ih - b.n / max * ih}" width="${bw - gap * 2}" height="${b.n / max * ih}" fill="#5bb583" stroke="#3a2b3c" stroke-width="2"><title>${b.name} ${b.n}人</title></rect>${c === "way" ? `<text x="${L + (i + .5) * bw}" y="${H - B + 20}" text-anchor="middle"${narrow && bars.length > 5 ? ' font-size="11"' : ""}>${b.name}</text>` : ""}`).join("")}${ticks.join("")}<path d="M${L} ${T + ih} H${W - R}" stroke="#3a2b3c" stroke-width="3"/>${lines}<text x="${L - 34}" y="${T - 12}">人数</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${info.name}${info.unit && `（${info.unit}）`}</text></svg>`;
    freq.replaceChildren(h("table", { class: "freq" }, h("thead", {}, h("tr", {}, h("th", {}, c === "way" ? "通学方法" : `階級（${info.unit}）`), h("th", {}, "度数（人）"))), h("tbody", {}, ...bars.map((b) => h("tr", {}, h("td", {}, b.name), h("td", {}, String(b.n)))))));
  }
  const keep = h("button", { class: "btn main", onclick: () => {
    const info = COLS.find((x) => x.id === c)!, rows = before ? ROWS : live(), v = nums(rows, c);
    const text = `${info.name}（${before ? "整理する前" : `整理${table.done.size}/${ISSUES.length}か所`}）${c === "way" ? "の棒グラフ" : `、階級の幅${w}${info.unit}、平均${show(mean(v))}、中央値${show(median(v))}`}`;
    if (!log.graphs.includes(text)) log.graphs.push(text);
    if (log.graphs.length > 8) log.graphs.shift();
    store();
    msg.textContent = "記録しました。「まとめと提出」に出ます。";
  } }, "この図を記録する");
  document.addEventListener("table", draw);
  let wide = innerWidth < 700;
  addEventListener("resize", () => { if (wide !== innerWidth < 700) { wide = !wide; draw(); } });
  draw();
  return h("div", { class: "panel" }, h("h2", {}, "階級の幅を変えてみよう"), pick, h("div", { class: "draw" }, h("div", {}, plot, words, h("div", { class: "row" }, keep), msg), freq));
}
export const histLab = (): HTMLElement => h("div", {}, stack(), free());
