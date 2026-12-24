/** ミニゲーム。どれもまちがえて減点はなく、ヒントを見てやり直せる */
import { bits, DOT8, dot, INK, line, shadow } from "./chars.ts";
import { SIGN } from "./pixels.ts";
import { beep, sfx } from "./sound.ts";
import { $, calm, closePanel, lock, openPanel, renew, rich, tip } from "./ui.ts";

const lead = (card: HTMLElement, t: string): void => rich(renew($(".lead", card)), t);
/** card の中で sel に合うものが1つ選ばれるまで待つ */
const tap = <T extends Element = HTMLButtonElement>(card: HTMLElement, sel: string): Promise<T> => new Promise((r) => {
  const on = (e: Event): void => {
    const b = (e.target as Element).closest<T>(sel);
    if (!b || !card.contains(b)) return;
    if (e instanceof KeyboardEvent) {
      // ボタンはキー操作でも click が届くので、絵の中のますだけキーを受ける
      if ((e.key !== "Enter" && e.key !== " ") || b instanceof HTMLButtonElement) return;
      e.preventDefault();
    }
    card.removeEventListener("click", on);
    card.removeEventListener("keydown", on);
    r(b);
  };
  card.addEventListener("click", on);
  card.addEventListener("keydown", on);
});
const no = (card: HTMLElement, t: string): void => { sfx("ng"); tip(card, t); };
async function yes(card: HTMLElement, t: string, ms = 1900): Promise<void> {
  sfx("ok");
  tip(card, t);
  await lock(card, ms);
  tip(card, "");
}

/** カードを、当てはまる方へ分ける */
export interface Card { t: string; a: number; hint: string }
export async function sortGame(title: string, text: string, bins: string[], cards: Card[]): Promise<void> {
  const card = openPanel(title, "", `<p class="big-card"></p><div class="pair wrap${bins.length === 3 ? " three" : ""}">${bins.map((b, i) => `<button class="big" data-v="${i}">${b}</button>`).join("")}</div>`);
  for (const [n, c] of cards.entries()) {
    lead(card, `${n + 1}/${cards.length}　${text}`);
    renew($(".big-card", card)).textContent = c.t;
    while (Number((await tap(card, ".pair .big")).dataset.v) !== c.a) no(card, c.hint);
    await yes(card, `正解！ 「**${bins[c.a]}**」。`, 1200);
  }
  closePanel();
}

/** 答えの列から1つ選ぶ問題を、続けて出す */
interface Pick { lead: string; opts: string[]; a: number; hints: string[]; ok: string; ms?: number; fig?: string }
async function picks(title: string, rounds: Pick[], cls = ""): Promise<void> {
  const card = openPanel(title, "", `<div class="fig"></div><div class="rows ${cls}"></div>`);
  for (const [n, q] of rounds.entries()) {
    lead(card, rounds.length > 1 ? `${n + 1}/${rounds.length}　${q.lead}` : q.lead);
    $(".fig", card).innerHTML = q.fig ?? "";
    $(".rows", card).innerHTML = q.opts.map((o, i) => `<button class="row" data-i="${i}">${o}</button>`).join("");
    for (;;) {
      const i = Number((await tap(card, ".row")).dataset.i);
      if (i === q.a) break;
      no(card, q.hints[i] ?? "");
    }
    await yes(card, q.ok, q.ms ?? 2200);
  }
  closePanel();
}

/** 細かさや回数を選び、絵の変わり方を見くらべて決める */
interface Choice { title: string; text: string; opts: string[]; draw: (i: number) => string; out: (i: number) => string; a: number; hints: string[]; ok: string; ms?: number }
async function choiceGame(q: Choice, onShow?: (i: number, card: HTMLElement) => void): Promise<void> {
  const card = openPanel(q.title, q.text, `<div class="px sign"></div><div class="seg">${q.opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join("")}</div><p class="out sm"></p><button class="big">これに決める</button>`);
  let k = 0;
  const show = (): void => {
    $(".sign", card).innerHTML = q.draw(k);
    card.querySelectorAll(".seg button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
    rich($(".out", card), q.out(k));
    onShow?.(k, card);
  };
  show();
  for (;;) {
    const b = await tap(card, ".seg button, .big");
    if (b.dataset.i) { k = Number(b.dataset.i); sfx("click"); tip(card, ""); show(); continue; }
    if (k === q.a) break;
    no(card, q.hints[k] ?? "");
  }
  await yes(card, q.ok, q.ms ?? 3000);
  closePanel();
}

/** 1章：影を8×8のますに写す。左半分と上の2段は、先生がぬってある */
export async function traceGame(): Promise<void> {
  const C = 40, mine = (x: number, y: number): boolean => x > 3 && y > 1, black = (x: number, y: number): boolean => DOT8[y]![x] === "#";
  let cells = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const box = `x="${x * C}" y="${y * C}" width="${C}" height="${C}"`;
    cells += mine(x, y) ? `<rect ${box} class="cell" data-x="${x}" data-y="${y}" tabindex="0" role="button" aria-label="${y + 1}段目の${x + 1}列"/>` : `<rect ${box} class="${black(x, y) ? "ink" : "blank"}"/>`;
  }
  const card = openPanel("影をます目に写そう", "影が**半分より多く**かかっているますを、タップして黒くぬろう。左側と上の2段は、先生がぬってある。",
    `<div class="px"><svg viewBox="-4 -4 328 328" role="group" aria-label="8×8のます目"><rect width="320" height="320" fill="#fff"/><g stroke="#b7a6cf">${shadow(C)}</g>${cells}<path d="M160 80 H320 V320 H160Z" fill="none" stroke="#e5533d" stroke-width="5" pointer-events="none"/></svg></div>`);
  let left = [...card.querySelectorAll<SVGElement>(".cell")].filter((c) => black(Number(c.dataset.x), Number(c.dataset.y))).length;
  while (left) {
    const c = await tap<SVGElement>(card, ".cell:not(.ink)");
    if (!black(Number(c.dataset.x), Number(c.dataset.y))) { no(card, "そのますは、影が**半分より少ない**。白のままにしよう。"); continue; }
    c.classList.add("ink");
    left--;
    sfx("click");
    tip(card, left ? `あと**${left}ます**。` : "");
  }
  card.classList.add("done8");
  await yes(card, "写せた！ なめらかな影が、**64個の画素**になった。", 2800);
  closePanel();
}

/** 1章：道しるべが読める細かさを、箱に入る数の中で見つける */
const N1 = [8, 16, 32, 64];
export const resGame = (): Promise<void> => choiceGame({
  title: "道しるべを読みとろう", text: "ます目の細かさを変えて、写し直そう。ただし、画素を入れる箱には**2,000個**までしか入らない。",
  opts: N1.map((n) => `${n}×${n}`), a: 2,
  draw: (i) => { const n = N1[i]!; return `<svg viewBox="-2 -2 324 324" role="img" aria-label="${n}×${n}で写した道しるべ" shape-rendering="crispEdges"><rect width="320" height="320" fill="#fff"/><path d="${bits(SIGN[n]!, 320 / n)}" fill="${INK}"/><rect width="320" height="320" fill="none" stroke="${INK}" stroke-width="4"/></svg>`; },
  out: (i) => `画素の数：${N1[i]}×${N1[i]}＝**${(N1[i]! ** 2).toLocaleString("ja-JP")}個**`,
  hints: ["粗すぎて、何の字かわからない。もっと**細かく**してみよう。", "なんとなく見えるけれど、**右下の字**がつぶれている。もう少し**細かく**しよう。", "", "くっきり読めるけれど、**箱に入りきらない**。少しだけ減らそう。"],
  ok: "読めた！ 「**色の工房**」だ。細かさと、画素の数の**つり合い**が大事。",
});

/** 2章：赤・緑・青の光の強さを合わせて、色のかけらと同じ色を作る */
export async function rgbGame(): Promise<void> {
  const V = [0, 90, 170, 255], KEY = ["赤", "緑", "青"], css = (c: number[]): string => `rgb(${c.map((v) => V[v]).join(",")})`;
  const T: [string, number[]][] = [["花びら", [3, 3, 0]], ["服", [1, 2, 1]], ["ほっぺ", [3, 2, 2]]];
  const card = openPanel("色のかけらを再現しよう", "", `<div class="swatch"><div><i></i>元のかけら</div><div><i></i>作った色</div></div>${KEY.map((k, g) => `<div class="rgb"><b>${k}</b><div class="seg" data-g="${g}">${V.map((_, i) => `<button data-i="${i}" aria-label="${k}の強さ${i}">${i}</button>`).join("")}</div></div>`).join("")}<button class="big">この色にする</button>`);
  const [want, mine] = [...card.querySelectorAll<HTMLElement>(".swatch i")];
  for (const [n, [name, t]] of T.entries()) {
    lead(card, `${n + 1}/3　光の強さは、0から3の4段階。**${name}**の色と同じになるように、3つの光を調節しよう。`);
    const c = [0, 0, 0];
    want!.style.background = css(t);
    const show = (): void => {
      mine!.style.background = css(c);
      card.querySelectorAll<HTMLElement>(".seg").forEach((s, g) => s.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === c[g]))));
    };
    show();
    for (;;) {
      const b = await tap(card, ".seg button, .big"), g = b.parentElement!.dataset.g;
      if (g) { c[Number(g)] = Number(b.dataset.i); sfx("click"); tip(card, ""); show(); continue; }
      const bad = c.findIndex((v, i) => v !== t[i]);
      if (bad < 0) break;
      no(card, `**${KEY[bad]}**の光が、少し${c[bad]! < t[bad]! ? "**弱い**" : "**強い**"}ようだ。`);
    }
    await yes(card, ["赤と緑の光を混ぜると、**黄色**になる！", "緑を強めに。落ち着いた**葉っぱの緑**だ。", "赤をいちばん強くして、**やさしいピンク**のできあがり。"][n]!, 2400);
  }
  closePanel();
}

/** 2章：なめらかな明るさを、4つの段のどれかに乗せる */
export async function stepGame(): Promise<void> {
  const L = [1.8, 0.3, 2.7, 1.2];
  const card = openPanel("明るさを段に乗せよう", "", `<div class="px sign"></div><div class="nums four">${[0, 1, 2, 3].map((i) => `<button class="row" data-i="${i}">${i}</button>`).join("")}</div>`);
  for (const [n, v] of L.entries()) {
    lead(card, `${n + 1}/${L.length}　玉の高さは、元の明るさ。**いちばん近い段**の数を選ぼう。`);
    const y = (k: number): number => 200 - k * 56, a = Math.round(v);
    const draw = (done: boolean): void => { $(".sign", card).innerHTML = `<svg viewBox="0 0 420 240" role="img" aria-label="段0から3と、明るさの玉"><g>${[0, 1, 2, 3].map((k) => `<path d="M${130 + k * 62} 226 V${y(k)} h62 V226Z" fill="${["#4a4358", "#837b94", "#bdb6ca", "#f4f0fa"][k]}" ${line(5)}/><path d="M96 ${y(k)} H${130 + k * 62}" stroke="#b9ad98" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><text x="74" y="${y(k) + 10}" font-size="28" font-weight="700" text-anchor="middle" fill="${INK}">${k}</text>`).join("")}</g><circle cx="106" cy="${y(done ? a : v)}" r="13" fill="#ffd23f" ${line(5)}/></svg>`; };
    draw(false);
    while (Number((await tap(card, ".nums .row")).dataset.i) !== a) no(card, "玉から、**上の線と下の線**、どちらが近い？");
    draw(true);
    await yes(card, `**${a}**の段に乗せた。元の明るさとの**小さなずれ**は、消えてしまう。`, 1700);
  }
  closePanel();
}

/** 2章：夕焼けのしま模様が消える階調を選ぶ */
const G2 = [2, 4, 8, 256];
export const gradGame = (): Promise<void> => choiceGame({
  title: "夕焼けをなめらかにしよう", text: "段の数を増やすと、夕焼けはどう変わるだろう。**しま模様が見えなくなる**段数を選ぼう。",
  opts: G2.map((n) => `${n}段`), a: 3,
  draw: (i) => { const n = G2[i]!; let s = ""; for (let k = 0; k < 64; k++) { const v = Math.round((k / 63) * (n - 1)) / (n - 1); s += `<rect y="${k * 3.75}" width="420" height="4.4" fill="rgb(${Math.round(60 + 195 * v)},${Math.round(50 + 150 * v)},${Math.round(120 + 20 * v)})"/>`; } return `<svg viewBox="0 0 420 240" role="img" aria-label="${n}段の夕焼け">${s}<circle cx="210" cy="196" r="34" fill="#ffd23f" ${line(5)}/><path d="M0 240 V206 Q100 180 200 214 T420 200 V240Z" fill="${INK}"/></svg>`; },
  out: (i) => `1色を**${G2[i]}段**で記録 → 必要なのは**${[1, 2, 3, 8][i]}ビット**`,
  hints: ["昼と夜しかない空になってしまった。", "まだ、**太いしま**が見えている。", "だいぶ近い。でも、よく見ると**しま**がある。"],
  ok: "なめらか！ **256段**あれば、人の目には、境目がほとんどわからない。",
});

// ---- 3章 ----
const wavePath = (cycles: number, amp: number, w = 300, h = 70): string => { let d = ""; for (let i = 0; i <= 150; i++) d += `${i ? "L" : "M"}${((i / 150) * w).toFixed(1)} ${(h / 2 - Math.sin((i / 150) * cycles * 2 * Math.PI) * amp).toFixed(1)}`; return d; };
const waveFig = (c: number, a: number): string => `<svg class="wv" viewBox="0 0 300 70" role="img" aria-label="山が${c}つ、高さは${a > 20 ? "大きい" : "小さい"}波"><path d="${wavePath(c, a)}" fill="none" stroke="#1f6f8b" stroke-width="5" stroke-linecap="round"/></svg>`;
export async function waveGame(): Promise<void> {
  const R = [
    { lead: "**いちばん高い音**の波は、どれ？", w: [[3, 28], [9, 14], [5, 14]], a: 1, no: "波の**背の高さ**は、音の大きさ。音の高さは、**波の数**で決まる。", ok: "同じ時間に**たくさんふるえる**ほど、高い音になる。" },
    { lead: "では、**いちばん大きい音**の波は？", w: [[8, 10], [6, 16], [4, 30]], a: 2, no: "ふるえる**幅**が大きいほど、大きい音になる。", ok: "そのとおり。波の**背が高い**ほど、大きい音だ。" },
  ];
  const card = openPanel("波を見て、音を当てよう", "", `<div class="rows"></div>`);
  for (const [n, q] of R.entries()) {
    lead(card, `${n + 1}/2　${q.lead}`);
    $(".rows", card).innerHTML = q.w.map(([c, a], i) => `<button class="row" data-i="${i}">${waveFig(c!, a!)}</button>`).join("");
    for (;;) {
      const i = Number((await tap(card, ".row")).dataset.i);
      beep(q.w[i]![0]! * 110, q.w[i]![1]! / 90);
      if (i === q.a) break;
      tip(card, q.no);
    }
    await yes(card, q.ok, 2400);
  }
  closePanel();
}

/** 3章：決まった間かくで波の高さを読み、近い段の数にする。はじめの3つは見本 */
export async function sampleGame(): Promise<void> {
  const V = [3.2, 5.1, 6.8, 6.1, 3.9, 1.2, 0.2, 1.8], X = (i: number): number => 50 + i * 46, Y = (v: number): number => 270 - v * 34;
  let d = `M${X(0)} ${Y(V[0]!)}`;
  V.slice(0, -1).forEach((v, i) => { const p = V[Math.max(0, i - 1)]!, q = V[i + 1]!, r = V[Math.min(7, i + 2)]!; d += `C${(X(i) + 46 / 3).toFixed(1)} ${Y(v + (q - p) / 6).toFixed(1)} ${(X(i + 1) - 46 / 3).toFixed(1)} ${Y(q - (r - v) / 6).toFixed(1)} ${X(i + 1)} ${Y(q).toFixed(1)}`; });
  const pin = (i: number, k: number): string => `<path d="M${X(i)} ${Y(0)} V${Y(k)}" stroke="#e5533d" stroke-width="6"/><circle cx="${X(i)}" cy="${Y(k)}" r="10" fill="#e5533d" ${line(4)}/>`;
  const card = openPanel("波を数にしよう", "縦の線は、メトロさんの合図。青い波に**いちばん近い点**を、左から順にタップしよう。はじめの3つは見本。",
    `<div class="px"><svg viewBox="0 10 400 286" role="group" aria-label="波と、8本の縦の線">${V.map((_, k) => `<path d="M36 ${Y(k)} H384" stroke="#e2d8c6" stroke-width="2"/><text x="18" y="${Y(k) + 7}" font-size="20" font-weight="700" text-anchor="middle" fill="${INK}">${k}</text><path d="M${X(k)} ${Y(7)} V${Y(0)}" stroke="#cbbfae" stroke-width="3"/>`).join("")}<path d="${d}" fill="none" stroke="#2f8fb0" stroke-width="7" stroke-linecap="round"/><g class="pins">${[0, 1, 2].map((i) => pin(i, Math.round(V[i]!))).join("")}</g><g class="pts"></g></svg></div><p class="out sm codes"></p>`);
  const got = [3, 5, 7], show = (): void => { $(".codes", card).textContent = got.join("　") + "　？".repeat(8 - got.length); };
  show();
  for (let i = 3; i < 8; i++) {
    $(".pts", card).innerHTML = V.map((_, k) => `<g class="pt" data-k="${k}" role="button" tabindex="0" aria-label="${i + 1}本目の線、高さ${k}"><rect x="${X(i) - 23}" y="${Y(k) - 17}" width="46" height="34" fill="transparent"/><circle cx="${X(i)}" cy="${Y(k)}" r="8"/></g>`).join("");
    const a = Math.round(V[i]!);
    while (Number((await tap<SVGElement>(card, ".pt")).dataset.k) !== a) no(card, "光っている縦の線と、青い波が**交わる所**を見よう。いちばん近い点は？");
    sfx("click");
    tip(card, "");
    $(".pins", card).insertAdjacentHTML("beforeend", pin(i, a));
    got.push(a);
    show();
  }
  $(".pts", card).innerHTML = "";
  await yes(card, "波が、**8個の数**になった！ これで、色あせない。", 3000);
  closePanel();
}

/** 3章：1秒に何回読み取れば、波の形が残るか */
const R3 = [4, 6, 12, 24];
export const rateGame = (): Promise<void> => choiceGame({
  title: "読み取る回数を決めよう", text: "うすい青が、元の波（**山が4つ**）。赤い線は、読み取った点を結んだもの。**山の数が変わらない**、いちばん少ない回数は？",
  opts: R3.map((n) => `${n}回`), a: 2,
  draw: (i) => { const n = R3[i]!, y = (t: number): number => 100 - Math.sin(t * 8 * Math.PI + 0.55) * 74; let o = "", r = "", c = ""; for (let k = 0; k <= 200; k++) o += `${k ? "L" : "M"}${20 + k * 1.9} ${y(k / 200).toFixed(1)}`; for (let k = 0; k <= n; k++) { const x = (20 + (k / n) * 380).toFixed(1), q = y(k / n).toFixed(1); r += `${k ? "L" : "M"}${x} ${q}`; c += `<circle cx="${x}" cy="${q}" r="7" fill="#e5533d" ${line(3)}/>`; } return `<svg viewBox="0 0 420 200" role="img" aria-label="${n}回読み取って戻した波"><path d="M20 100 H400" stroke="#e2d8c6" stroke-width="3"/><path d="${o}" fill="none" stroke="#9fd3e6" stroke-width="10"/><path d="${r}" fill="none" stroke="#e5533d" stroke-width="5" stroke-linejoin="round"/>${c}</svg>`; },
  out: (i) => `読み取る回数：**${R3[i]}回**`,
  hints: ["いつも同じ高さばかり読んで、**まっすぐな線**になった。", "山の数が**4つではない**。別の音に聞こえてしまう。", "", "波の形がよくわかる。でも、**もっと少ない回数**でも山は4つ残せるよ。"],
  ok: "山が4つ残った！ 波の数の**2倍より多く**読み取るのがこつ。", ms: 3200,
});

// ---- 4章 ----
/** 4章：1・2・4・8の重りを0と1で選び、数を作る */
export async function binGame(): Promise<void> {
  const T: [number, number, string][] = [[5, 3, "4と1で5。だから**101**。"], [6, 3, "4と2で6。だから**110**。"], [13, 4, "8と4と1で13。だから**1101**。"]];
  const card = openPanel("数を0と1で織ろう", "", `<div class="bin"></div><p class="out sm"></p><button class="big">これで織る</button>`);
  for (const [n, [t, len, ok]] of T.entries()) {
    lead(card, `${n + 1}/3　黒い糸は**1**、白い糸は**0**。1にしたけたの数を足して、**${t}**を作ろう。`);
    const v = Array<number>(len).fill(0), sum = (): number => v.reduce((s, b, i) => s + b * 2 ** (len - 1 - i), 0);
    const show = (): void => {
      $(".bin", card).innerHTML = v.map((b, i) => `<button class="bit" data-i="${i}" aria-pressed="${b === 1}"><small>${2 ** (len - 1 - i)}</small>${b}</button>`).join("");
      rich($(".out", card), `${v.join("")} → **${sum()}**`);
    };
    show();
    for (;;) {
      const b = await tap(card, ".bit, .big");
      if (b.dataset.i) { const i = Number(b.dataset.i); v[i] = 1 - v[i]!; sfx("click"); tip(card, ""); show(); $<HTMLElement>(`.bit[data-i="${i}"]`, card).focus({ preventScroll: true }); continue; }
      if (sum() === t) break;
      no(card, sum() < t ? `まだ**${t - sum()}足りない**。` : `**${sum() - t}多い**。どれかを0に戻そう。`);
    }
    await yes(card, ok, 1800);
  }
  closePanel();
}
/** 4章：色を0と1の並びに直す */
export const codeGame = (): Promise<void> => picks("色を0と1で織ろう", [
  { lead: "赤・緑・青の強さを、2けたずつ順に並べる。0は00、1は01、2は10、3は**11**。花びらの**黄色（赤3・緑3・青0）**は？", opts: ["110011", "111100", "001111"], a: 1, hints: ["それだと、緑が0で青が3。**むらさき**になってしまう。", "", "それだと、赤が0。**水色**の花びらになってしまう。"], ok: "11・11・00で、**111100**。色が、0と1の並びになった！" },
  { lead: "では、「**110000**」は何色？", opts: ["赤", "緑", "青"], a: 0, hints: ["", "はじめの2けたは、**赤**の強さだ。", "はじめの2けたは、**赤**の強さだ。"], ok: "赤が3で、緑と青は0。だから**赤**。元の色にも、ちゃんと戻せる。" },
], "mono");
/** 4章：絵と音のデータ量を計算する */
export const sizeGame = (): Promise<void> => picks("布の重さを量ろう", [
  { lead: "ドットの絵は、**32×36＝1,152画素**。1画素の色に、赤・緑・青で1バイトずつ、合わせて**3バイト**使う。絵は何バイト？", opts: ["1,155バイト", "3,456バイト", "11,520バイト"], a: 1, hints: ["足し算になっている。1画素**ごとに**3バイトだ。", "", "1画素は3バイト。1,152×3は？"], ok: "1,152×3＝**3,456バイト**。画素の数×1画素の大きさ、だ。", ms: 2800 },
  { lead: "歌は、1秒に**8,000回**読み取り、1回に**1バイト**使った。**10秒**の歌は何バイト？", opts: ["800バイト", "8,000バイト", "80,000バイト"], a: 2, hints: ["1秒だけでも、8,000バイトある。", "それは1秒ぶん。歌は**10秒**ある。", ""], ok: "8,000×1×10＝**80,000バイト**。歌のほうが、ずっと重い！", ms: 2800 },
]);

// ---- 5章 ----
const strip = (s: string): string => `<svg viewBox="-3 -3 ${s.length * 40 + 6} 46" class="strip" role="img" aria-label="${[...s].map((c) => (c === "#" ? "黒" : "白")).join("")}">${[...s].map((c, i) => `<rect x="${i * 40}" width="40" height="40" fill="${c === "#" ? INK : "#fff"}" stroke="${INK}" stroke-width="4"/>`).join("")}</svg>`;
export const rleGame = (): Promise<void> => picks("続きをまとめよう", [
  { lead: "同じ色が続いたら、「色と個数」で書く。この並びは、どう書ける？", fig: strip("####..####"), opts: ["黒4 白2 黒4", "黒8 白2", "白4 黒2 白4"], a: 0, hints: ["", "それだと、**並ぶ順番**がわからなくなる。", "黒と白が、逆になっている。"], ok: "10個の色が、**3組**になった！ これなら、ぴったり元に戻せる。" },
  { lead: "「**白3 黒5 白2**」を、元の並びに戻すと？", opts: [strip("...#####.."), strip("...###..##"), strip("..#####...")], a: 0, hints: ["", "黒は、**5個続く**はずだ。", "はじめの白は、いくつ？"], ok: "1つも変わらず、元どおり。この縮め方を**可逆圧縮**という。" },
  { lead: "このやり方で、**いちばん短くなる**のは？", opts: [strip("#.#.#.#.#."), strip("########.."), strip("##..##..##")], a: 1, hints: ["1個ずつしか続かない。書くと、かえって**長くなる**！", "", "5組になる。もっと少ないものは？"], ok: "たった**2組**。同じものが長く続くほど、よく縮む。" },
]);
/** 計算して、数字を打ちこんで答える。スマホでは、板の数字ボタンだけで答えられる */
interface Num { title: string; text: string; unit: string; a: number; hints: Record<number, string>; hint: string; ok: string; ms?: number }
async function numGame(o: Num): Promise<void> {
  const card = openPanel(o.title, o.text, `<p class="out"></p><div class="nums keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button class="row" data-n="${n}">${n}</button>`).join("")}<button class="row wide" data-n="-1">1つ消す</button></div><button class="big">これで答える</button>`);
  let v = "";
  const show = (): void => { $(".out", card).textContent = `${v || "？"} ${o.unit}`; };
  const put = (n: number): void => { v = n < 0 ? v.slice(0, -1) : (v + n).replace(/^0+(?=\d)/, "").slice(0, 6); sfx("click"); tip(card, ""); show(); };
  const key = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey || card.dataset.busy || document.querySelector("dialog[open]")) return;
    const k = e.key.normalize("NFKC");
    if (/^\d$/.test(k)) put(Number(k)); else if (k === "Backspace") put(-1); else return;
    e.preventDefault();
  };
  show();
  document.addEventListener("keydown", key);
  for (;;) {
    const b = await tap(card, ".keys .row, .big");
    if (b.dataset.n) { put(Number(b.dataset.n)); continue; }
    if (!v) { no(card, "数字のボタンを押して、答えを入れよう。"); continue; }
    if (Number(v) === o.a) break;
    no(card, o.hints[Number(v)] ?? o.hint);
    v = "";
  }
  document.removeEventListener("keydown", key);
  await yes(card, o.ok, o.ms);
  closePanel();
}
/** 5章：よく出る文字に、短い符号をあげる */
export async function huffGame(): Promise<void> {
  await picks("短い符号はだれのもの？", [
    { lead: "歌詞は「**らららるらり**」。0か1だけの、いちばん短い符号を1文字にだけあげられる。だれにあげる？", opts: ["ら（4回）", "る（1回）", "り（1回）"], a: 0, hints: ["", "**1回**しか出てこない。短くしても、少ししか得をしない。", "**1回**しか出てこない。短くしても、少ししか得をしない。"], ok: "**よく出るもの**ほど短くする。これが**ハフマン符号化**の考え方だ。", ms: 2600 },
  ]);
  await numGame({
    title: "全部で何ビット？", text: "ら＝**0**、る＝**10**、り＝**11** にした。「**らららるらり**」は、全部で何ビット？ 計算して、数字で答えよう。（全部2ビットなら、12ビット）", unit: "ビット", a: 8,
    hints: { 12: "それは、全部2ビットのとき。「ら」は**1ビット**で済む。", 6: "それは文字の数。「る」と「り」は、**2ビット**ずつ使う。", 4: "それは「ら」の分だけ。「る」と「り」の分も足そう。", 5: "3種類の符号を足しただけ。「ら」は**4回**出てくる。" },
    hint: "「ら」は1ビットが4回。「る」と「り」は、2ビットが1回ずつ。**全部足す**と？",
    ok: "1×4＋2＋2＝**8ビット**。元に戻せるまま、12が8になった！", ms: 2800,
  });
}
/** 5章：捨てても気づかれにくいものを2つ選ぶ */
export async function lossyGame(): Promise<void> {
  const P: [string, boolean, string][] = [["人の耳に聞こえない、高すぎる音", true, ""], ["ドットの目と口の形", false, "顔がなくなったら、**だれだかわからない**。"], ["見分けられないほど小さな色の差", true, ""], ["歌の出だしの10音", false, "出だしがないと、**歌がわからない**。"]];
  const card = openPanel("何を省く？", "省いても**人が気づきにくい**ものを、**2つ**選ぼう。", `<div class="keep">${P.map(([t], i) => `<button class="fact" data-i="${i}" aria-pressed="false">${t}</button>`).join("")}</div><button class="big">省く</button>`);
  const bs = [...card.querySelectorAll<HTMLButtonElement>(".fact")], on = (i: number): boolean => bs[i]!.getAttribute("aria-pressed") === "true";
  for (;;) {
    const b = await tap(card, ".fact, .big"), got = P.map((_, i) => i).filter(on);
    if (b.dataset.i) {
      const i = Number(b.dataset.i);
      if (!on(i) && got.length === 2) { tip(card, "省くのは2つまで。どれかを外そう。"); continue; }
      b.setAttribute("aria-pressed", String(!on(i)));
      sfx("click");
      tip(card, "");
      continue;
    }
    if (got.length < 2) { no(card, "**2つ**選ぼう。"); continue; }
    const bad = got.find((i) => !P[i]![1]);
    if (bad === undefined) break;
    no(card, P[bad]![2]);
  }
  await yes(card, "ぐっと軽くなった！ 省いた分は**元に戻らない**。だから**非可逆圧縮**という。", 3200);
  closePanel();
}
/** 5章：背景の空をまとめて、門を通る */
export const gateGame = (): Promise<void> => picks("あと少し縮めよう", [
  { lead: "絵の背景には、**同じ空の色が200画素**続いている。笑顔も空も失わずに縮めるには？", opts: ["空を真っ白に消す", "「空の色が200個」と書く", "絵の大きさを半分にする"], a: 1, hints: ["空がなくなってしまう。**元に戻せる**方法は？", "", "細かい所が、つぶれてしまう。1章を思い出そう。"], ok: "続きをまとめる**可逆圧縮**だ。これなら、何も失わない！", ms: 2600 },
  { lead: "83,456バイトの布が、**20,000バイト**になった。圧縮率（縮めた後÷元の大きさ）は、およそ？", opts: ["約24%", "約42%", "約76%"], a: 0, hints: ["", "20,000÷83,456を、だいたいで。80,000のうちの20,000は、4分の1だ。", "それは**減った分**の割合。残ったほうを元の大きさで割ろう。"], ok: "およそ4分の1、**約24%**。数が小さいほど、よく縮んでいる。", ms: 2800 },
]);

// ---- 6章 ----
/** ドットの絵を、決まった高さと形で置いた1コマ。ふつうの sf は歩くときと同じ絵 */
const DANCE: [number, number, number, number][] = [[0, 0, 1.12, 0.86], [-26, 10, 0.96, 1.05], [-44, 0, 1, 1], [-20, -10, 1, 1]];
const pose = (dx: number, dy: number, sx: number, sy: number, r = 0): string => `<g transform="translate(${60 + dx} ${132 + dy}) rotate(${r}) scale(${(0.31 * sx).toFixed(3)} ${(0.31 * sy).toFixed(3)}) translate(-150 -335)">${dot("happy")}</g>`;
const cel = (k: number): string => { const [y, r, sx, sy] = DANCE[k]!; return `<svg viewBox="0 0 120 140" class="cel" role="img" aria-label="${["しゃがむ", "とび上がる", "いちばん高い", "おりてくる"][k]}"><path d="M0 134 H120" ${line(4)}/>${pose(0, y, sx, sy, r)}</svg>`; };
/** 6章：こまを、動く順にならべる */
export async function frameGame(): Promise<void> {
  const mix = [2, 0, 3, 1], hint = ["とぶ前には、まず**ひざを曲げる**。", "しゃがんだら、次は**とび上がる**。", "いちばん**高い所**は、とび上がったあと。", "最後は、**おりてくる**こま。"];
  const card = openPanel("こまを順番にならべよう", "ドットが**ぴょんととぶ**ように、動く順にタップしよう。", `<div class="cels done4"></div><div class="cels rows">${mix.map((i) => `<button class="row" data-i="${i}">${cel(i)}</button>`).join("")}</div>`);
  for (let k = 0; k < 4;) {
    const b = await tap(card, ".rows .row:not(:disabled)");
    if (Number(b.dataset.i) !== k) { no(card, hint[k]!); continue; }
    sfx("click");
    tip(card, "");
    b.disabled = true;
    $(".done4", card).insertAdjacentHTML("beforeend", `<div>${cel(k)}</div>`);
    k++;
  }
  await yes(card, "1枚1枚は**止まった絵**。続けて見せると、動いて見える！", 2600);
  closePanel();
}
/** 6章：1秒に何枚見せるか */
export async function fpsGame(): Promise<void> {
  const F = [2, 6, 24];
  let fps = 2, live = true, shown = -1;
  const t0 = performance.now();
  const step = (): void => {
    if (!live) return;
    const n = Math.floor(((performance.now() - t0) / 1000) * fps);
    if (n !== shown) {
      shown = n;
      const p = ((n / fps) % 1.2) / 1.2, h = Math.max(0, Math.sin(p * Math.PI * 2 - 0.5)), x = Math.sin((n / fps) * 2.4) * 72;
      const g = document.querySelector("#panel .stage-dot");
      if (g) g.innerHTML = pose(x + 90, 60 - h * 42, 1.5, 1.5, x / 12);
    }
    requestAnimationFrame(step);
  };
  // 動きをへらす設定の人には、枚数だけで見せる
  if (!calm) requestAnimationFrame(step);
  await choiceGame({
    title: "1秒に何枚見せる？", text: "見せる枚数を変えて、踊りをくらべよう。**なめらかに見える**枚数はどれ？",
    opts: F.map((n) => `${n}枚`), a: 2,
    draw: () => `<svg viewBox="0 0 300 200" role="img" aria-label="踊るドット"><rect width="300" height="200" rx="10" fill="#26203a"/><ellipse cx="150" cy="196" rx="136" ry="18" fill="#ffe9a0"/><g class="stage-dot">${pose(90, 60, 1.5, 1.5)}</g></svg>`,
    out: (i) => `フレームレート：**${F[i]}fps**（1秒に${F[i]}枚）`,
    hints: ["カクッ、カクッと**とびとび**に見える。", "動いてはいるけれど、まだ**ぎこちない**。"],
    ok: "なめらか！ 1秒に見せる枚数を、**フレームレート**という。",
  }, (i) => { fps = F[i]!; shown = -1; });
  live = false;
}
