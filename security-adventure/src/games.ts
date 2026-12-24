/** ミニゲーム。どれもまちがえて減点はなく、ヒントを見てやり直せる */
import { INK, line } from "./chars.ts";
import { sfx } from "./sound.ts";
import { $, closePanel, lock, openPanel, renew, rich, tip } from "./ui.ts";

const lead = (card: HTMLElement, t: string): void => rich(renew($(".lead", card)), t);
/** card の中で sel に合うものが1つ選ばれるまで待つ */
const tap = <T extends Element = HTMLButtonElement>(card: HTMLElement, sel: string): Promise<T> => new Promise((r) => {
  const on = (e: Event): void => {
    const b = (e.target as Element).closest<T>(sel);
    if (!b || !card.contains(b)) return;
    if (e instanceof KeyboardEvent) {
      // ボタンはキー操作でも click が届くので、絵の中の丸だけキーを受ける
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

/** 1章：にせメールの、怪しい所を3つ見つける */
export async function mailGame(): Promise<void> {
  const P: { k: string; t: string; bad: boolean; why: string }[] = [
    { k: "差出人", t: "パチ（pachi@paachi.example）", bad: true, why: "表示の名前は「パチ」でも、アドレスは「p**aa**chi」。**名前の表示は、だれでも好きに変えられる**。" },
    { k: "時刻", t: "夜 9時41分", bad: false, why: "時刻だけでは、怪しいとは言えない。ほかを調べよう。" },
    { k: "件名", t: "【至急】10分以内に助けて！", bad: true, why: "**急がせて、考える時間をうばう**。だます人がよく使う手だ。" },
    { k: "本文", t: "オレや、パチや。消えてまう！", bad: false, why: "話し方は、だれでもまねできる。これだけでは決められない。" },
    { k: "ボタン", t: "助ける → tasukete.example", bad: true, why: "行き先は**知らないサイト**。そこで名前を入力させるのがねらいだ。" },
  ];
  const card = openPanel("怪しい所はどこ？", "本物のパチのアドレスは「pachi@pachi.example」。見くらべて、怪しい所を**3つ**見つけよう。",
    `<div class="rows mail">${P.map((q, i) => `<button class="row" data-i="${i}"><span>${q.k}</span><em>${q.t.replace(/（.*/, "<i>$&</i>").replace(/→.*/, "<i>$&</i>")}</em></button>`).join("")}</div>`);
  for (let left = 3; left;) {
    const b = await tap(card, ".row:not(.hot)"), q = P[Number(b.dataset.i)]!;
    if (!q.bad) { no(card, q.why); continue; }
    b.classList.add("hot");
    left--;
    await yes(card, q.why, left ? 3000 : 3400);
    if (left) tip(card, `あと**${left}つ**。`);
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

/** 2章：文字の種類と長さで、合言葉の強さがどう変わるか試す */
export async function passGame(): Promise<void> {
  const kinds: [string, number][] = [["数字だけ", 10], ["＋小文字", 36], ["＋大文字", 62]], lens = [4, 8, 12];
  const card = openPanel("破られにくい合言葉は？", "合言葉の情報がもれて、1秒に**1億回**試されても、**1万年以上**破れない組み合わせは？",
    `<p class="cap2">文字の種類</p><div class="seg" data-g="k">${kinds.map(([t], i) => `<button data-i="${i}">${t}</button>`).join("")}</div><p class="cap2">長さ</p><div class="seg" data-g="n">${lens.map((n, i) => `<button data-i="${i}">${n}文字</button>`).join("")}</div><p class="out sm"></p><button class="big">これに決める</button>`);
  let k = 0, n = 0;
  const secs = (): number => kinds[k]![1] ** lens[n]! / 1e8;
  const nice = (s: number): string => s < 1 ? "1秒もかからない" : s < 3600 ? `約${Math.round(s / 60)}分` : s < 86400 ? `約${Math.round(s / 3600)}時間` : s < 31536000 ? `約${Math.round(s / 86400)}日` : s < 31536e7 ? `約${Math.round(s / 31536000 / 100) * 100}年` : `約${Math.round(s / 31536e7)}万年`;
  const show = (): void => {
    card.querySelectorAll<HTMLElement>(".seg").forEach((g) => g.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === (g.dataset.g === "k" ? k : n)))));
    rich($(".out", card), `全部試すのにかかる時間：**${nice(secs())}**`);
  };
  show();
  for (;;) {
    const b = await tap(card, ".seg button, .big"), g = b.parentElement!.dataset.g;
    if (g) {
      if (g === "k") k = Number(b.dataset.i); else n = Number(b.dataset.i);
      sfx("click");
      tip(card, "");
      show();
      continue;
    }
    if (secs() > 31536e7) break;
    no(card, n < 2 ? "まだ破られそうだ。**長さ**を変えると、どうなるだろう？" : "あと一歩。文字の**種類**も増やしてみよう。");
  }
  await yes(card, "合格！ 種類を増やし、**長くする**ほど、組み合わせが一気に増える。", 2800);
  closePanel();
}

/** 2章：届いた確認番号の、正しい使い方 */
const phone = (t: string, s: string): string => `<svg viewBox="0 0 440 130" role="img" aria-label="${t} ${s}"><rect x="70" y="6" width="300" height="118" rx="18" fill="#26203a" ${line(5)}/><rect x="84" y="18" width="272" height="94" rx="8" fill="#eef3f7"/><text x="220" y="52" text-anchor="middle" font-size="20" font-weight="700" fill="#6b5b70">${t}</text><text x="220" y="94" text-anchor="middle" font-size="32" font-weight="700" fill="${INK}">${s}</text></svg>`;
export const codeGame = (): Promise<void> => picks("2つ目の確認", [
  { lead: "合言葉は合っていた。次に、自分のスマホへ**確認番号**が届いた。関所に入れる番号は？", fig: phone("確認番号（1分だけ有効）", "482 913"), opts: ["482 931", "482 913", "428 913"], a: 1, hints: ["最後の2けたが入れかわっている。", "", "最初の3けたを、もう一度見よう。"], ok: "通れた！ **スマホを持っている人**だけが、この番号を見られる。" },
  { lead: "そこへ電話が。「関所の者です。確認のため、届いた番号を読み上げてください」。どうする？", fig: phone("知らない番号から", "着信中…"), opts: ["番号を読み上げる", "教えずに切る", "最初の3けただけ教える"], a: 1, hints: ["教えた番号で、**相手があなたとして**入ってしまう。", "", "一部でも教えない。本物の係の人は、番号を**聞いてこない**。"], ok: "そのとおり。確認番号は、**だれにも教えない**。", ms: 2600 },
]);

/** 2章：確認番号まで、ニセの関所に中つぎされる */
const RELAY = `<svg viewBox="0 0 440 124" role="img" aria-label="自分がニセの関所に入力し、悪者が本物の関所へ入力する図">${[["自分", 56, "#ffe0c2"], ["ニセの関所", 220, "#ff9d8c"], ["本物の関所", 384, "#9fdcb4"]].map(([t, x, c]) => `<rect x="${Number(x) - 46}" y="14" width="92" height="66" rx="14" fill="${c}" ${line(5)}/><text x="${x}" y="110" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${t}</text>`).join("")}<path d="M42 40 v8 M70 40 v8 M46 60 q10 8 20 0" fill="none" ${line(5)}/><path d="M200 40 l14 6 M240 40 l-14 6 M206 64 q14 -10 28 0" fill="none" ${line(5)}/><path d="M366 62 V40 h36 V62 M384 40 V62" fill="none" ${line(5)}/><path d="M112 47 h50 M152 37 l11 10 l-11 10" fill="none" ${line(5)}/><path d="M276 47 h50 M316 37 l11 10 l-11 10" fill="none" ${line(5)}/></svg>`;
export const relayGame = (): Promise<void> => picks("ニセの関所にご用心", [
  { lead: "メールのリンクから、本物そっくりのニセの関所へ来てしまった。**合言葉と確認番号**を入れると、どうなる？", fig: RELAY, opts: ["番号は1分で切れるから、盗まれても平気", "悪者が、すぐ本物の関所に入れてしまう", "合言葉が合わないので、だれも入れない"], a: 1,
    hints: ["1分あれば、**すぐに使えてしまう**。機械を使えば、もっと速い。", "", "入れたのは**本物の合言葉**だ。悪者が使えば、合ってしまう。"], ok: "悪者は、受け取った番号を**その場で本物へ中つぎ**する。だから、二要素認証でも破られることがある。", ms: 3400 },
]);

/** 正しい順に押す */
async function order(title: string, text: string, steps: string[], mix: number[], hint: string[], end: string): Promise<void> {
  const card = openPanel(title, text, `<ol class="done"></ol><div class="rows">${mix.map((i) => `<button class="row" data-i="${i}">${steps[i]}</button>`).join("")}</div>`);
  for (let k = 0; k < steps.length;) {
    const b = await tap(card, ".rows .row:not(:disabled)");
    if (Number(b.dataset.i) !== k) { no(card, hint[k]!); continue; }
    sfx("click");
    tip(card, "");
    b.disabled = true;
    $(".done", card).insertAdjacentHTML("beforeend", `<li>${steps[k]}</li>`);
    k++;
  }
  await yes(card, end, 2600);
  closePanel();
}
/** 3章：感染に気づいたときの手順 */
export const careGame = (): Promise<void> => order("感染したかも！ どうする？", "正しい順に押そう。まず、**広がるのを止める**には？",
  ["ネットワークから切り離す", "先生や大人に知らせる", "対策ソフトで調べて取り除く", "更新して、弱点をふさぐ"], [2, 0, 3, 1],
  ["つながったままだと、となりの家にもうつる。**まず線を抜こう**。", "一人で直そうとしない。**早く知らせる**ほど、みんなが助かる。", "広がりは止まった。次は、**悪いものを取り除く**番。", "最後に、**また入られない**ようにしよう。"], "切り離す、知らせる、取り除く、ふさぐ。**あわてず順番に**。");

/** 3章：壁の穴（弱点）を、ネジまるの分身でふさぐ */
export async function patchGame(): Promise<void> {
  const HOLE = `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="15" fill="#26203a" ${line(4)}/></svg>`;
  const SCREW = `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="17" fill="#c5d2dd" ${line(4)}/><path d="M22 12 V32 M12 22 H32" ${line(6)}/></svg>`;
  const card = openPanel("壁の穴をふさごう", "", `<div class="wall">${Array.from({ length: 12 }, (_, i) => `<button class="brick" data-i="${i}" aria-label="壁"></button>`).join("")}</div>`);
  const bs = [...card.querySelectorAll<HTMLButtonElement>(".brick")];
  const rounds: [number[], string, string][] = [
    [[1, 4, 6, 11], "壁に**4つの穴**がある。悪いものが入る前に、全部タップしてふさごう。", "ふさがった！ この穴を**ぜい弱性**（セキュリティホール）という。"],
    [[2, 9], "**3日後**。なかった場所に、新しい穴が見つかった。もう一度ふさごう。", "穴は、あとからも見つかる。だから更新は、**1回で終わりではない**。"],
  ];
  for (const [n, [holes, text, ok]] of rounds.entries()) {
    lead(card, `${n + 1}/2　${text}`);
    holes.forEach((h) => { bs[h]!.innerHTML = HOLE; bs[h]!.setAttribute("aria-label", "穴"); });
    const left = new Set(holes);
    while (left.size) {
      const b = await tap(card, ".brick"), i = Number(b.dataset.i);
      if (!left.delete(i)) { no(card, b.innerHTML ? "そこは、もうふさいである。" : "そこに穴はない。**黒い穴**を探そう。"); continue; }
      sfx("click");
      tip(card, "");
      b.innerHTML = SCREW;
      b.setAttribute("aria-label", "ふさいだ穴");
    }
    await yes(card, ok, 2700);
  }
  closePanel();
}

/** 4章：控えの置き場所を2つ選び、氷の呪いから守れるか試す */
export async function backupGame(): Promise<void> {
  const P: [string, boolean][] = [["同じパソコンの中", false], ["つないだままの外付けディスク", false], ["ふだんは外してある外付けディスク", true], ["過去の状態に戻せるクラウド", true]];
  const card = openPanel("控えをどこに置く？", "大事な本の控えを**2つ**作る。氷の呪いが来ても残る場所を選ぼう。",
    `<div class="keep">${P.map(([t], i) => `<button class="fact" data-i="${i}" aria-pressed="false">${t}<small></small></button>`).join("")}</div><button class="big">氷の呪いを試す</button>`);
  const bs = [...card.querySelectorAll<HTMLButtonElement>(".fact")], on = (i: number): boolean => bs[i]!.getAttribute("aria-pressed") === "true";
  const clear = (): void => bs.forEach((b) => { b.classList.remove("cold", "safe"); $("small", b).textContent = ""; });
  for (;;) {
    const b = await tap(card, ".fact, .big"), picked = P.map((_, i) => i).filter(on);
    if (b.dataset.i) {
      const i = Number(b.dataset.i);
      if (!on(i) && picked.length === 2) { tip(card, "控えは2つまで。どれかを外そう。"); continue; }
      clear();
      b.setAttribute("aria-pressed", String(!on(i)));
      sfx("click");
      tip(card, "");
      continue;
    }
    if (picked.length < 2) { no(card, "控えを**2つ**選ぼう。"); continue; }
    sfx("off");
    picked.forEach((i) => { bs[i]!.classList.add(P[i]![1] ? "safe" : "cold"); $("small", bs[i]!).textContent = P[i]![1] ? "無事！" : "凍った"; });
    if (picked.every((i) => P[i]![1])) break;
    no(card, "**つながっている場所**は、いっしょに凍ってしまう。");
  }
  await yes(card, "2つとも無事！ 控えは、**切り離すか、過去の状態に戻せる**所に置く。", 3200);
  closePanel();
}
/** 4章：どの控えから戻すか */
export const restoreGame = (): Promise<void> => picks("どの昔話から戻す？", [
  { lead: "本が凍ったのは**水曜の夜**。ホコリンは毎朝、本を読んで覚えている。どの日の話から戻す？", opts: ["月曜の朝の話", "水曜の朝の話", "木曜の朝の話"], a: 1,
    hints: ["戻せるけれど、火曜と水曜の昼に書いた分が消える。**もっと新しい控え**はない？", "", "木曜の朝は、もう**凍ったあと**。覚えたのは、凍った本だ。"], ok: "**凍る直前の控え**が一番いい。こまめに控えを取るほど、失う分が少ない。", ms: 3000 },
]);

/** 5章：だれの、どちらの鍵を使うか */
const flow = (lock: string, opener: string): string => `<svg viewBox="0 0 440 116" role="img" aria-label="自分から、ネジまるへ、箱を送る図"><text x="52" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">自分</text><text x="384" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">ネジまる</text><circle cx="52" cy="50" r="30" fill="#ffe0c2" ${line(5)}/><circle cx="384" cy="50" r="30" fill="#c5d2dd" ${line(5)}/><path d="M384 36 v28 M370 50 h28" ${line(6)}/><path d="M42 46 v6 M62 46 v6" ${line(6)}/><path d="M96 50 H340 M326 38 l14 12 l-14 12" fill="none" ${line(5)}/><rect x="182" y="26" width="76" height="56" rx="8" fill="#e8b36b" ${line(5)}/><circle cx="220" cy="54" r="17" fill="${lock}" ${line(4)}/><text x="220" y="61" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${opener}</text></svg>`;
export const keyGame = (): Promise<void> => picks("どの鍵を使う？", [
  { lead: "ネジまるだけに読める手紙を送りたい。箱を**閉める**のに使う鍵は？", fig: flow("#fff", "？"), opts: ["ネジまるの公開鍵", "ネジまるの秘密鍵", "自分の公開鍵"], a: 0, hints: ["", "秘密鍵は、**ネジまるしか持っていない**。借りることもできない。", "それで閉めると、開けられるのは**自分**になってしまう。"], ok: "公開鍵は配ってあるから、**だれでも閉められる**。" },
  { lead: "箱が届いた。ネジまるが**開ける**のに使う鍵は？", fig: flow("#ffd23f", "公"), opts: ["ネジまるの公開鍵", "ネジまるの秘密鍵", "自分の秘密鍵"], a: 1, hints: ["公開鍵は**閉める専用**。同じ鍵では開かない。", "", "この箱は、**ネジまるの公開鍵**で閉めてある。組になる鍵は？"], ok: "組になる秘密鍵でしか開かない。だから、**ネジまるだけ**が読める。" },
  { lead: "途中で海賊が箱をうばった！ 海賊は、ネジまるの**公開鍵**を持っている。箱は開く？", fig: flow("#ffd23f", "公"), opts: ["開いてしまう", "開かない"], a: 1, hints: ["公開鍵でできるのは、**閉めること**だけ。", ""], ok: "公開鍵は、**見られても平気**。鍵をこっそり渡さなくていいのが強みだ。", ms: 2900 },
]);

/** 文章から作る短い番号。本物のハッシュ関数ではなく、しくみを見せるための簡単なもの */
export const digest = (t: string): number => [...t].reduce((h, c) => (h * 31 + c.codePointAt(0)!) % 8999, 7) + 1000;
/** 5章：1文字でも変わると番号が変わることを見てから、サインを確かめる */
export async function signGame(): Promise<void> {
  const T = ["また来てな。パチ", "また来るな。パチ", "また来てね。パチ"], seen = new Set([0]);
  const card = openPanel("手紙の「要約番号」", "手紙から、短い番号を計算する機械だ。文を**1文字だけ**変えて、番号をくらべよう。",
    `<div class="rows">${T.map((t, i) => `<button class="row" data-i="${i}">${t}</button>`).join("")}</div><p class="out sm"></p><button class="big">わかった</button>`);
  const show = (i: number): void => { card.querySelectorAll<HTMLElement>(".row").forEach((b, k) => { b.style.background = k === i ? "#fff3c4" : ""; }); rich($(".out", card), `「${T[i]}」 → **${digest(T[i]!)}**`); };
  show(0);
  for (;;) {
    const b = await tap(card, ".row, .big");
    if (b.dataset.i) { seen.add(Number(b.dataset.i)); sfx("click"); tip(card, ""); show(Number(b.dataset.i)); continue; }
    if (seen.size === 3) break;
    no(card, "ほかの文も押して、番号をくらべてみよう。");
  }
  await yes(card, "1文字ちがうだけで、番号が**まるで変わる**。書きかえは、すぐばれる。", 2700);
  closePanel();
  const row = (t: string, mine: number): string => `${t}<b>サインの番号 ${mine}</b>`, a = digest(T[0]!);
  await picks("本物の手紙はどれ？", [
    { lead: `パチの**公開鍵**でサインを調べると、書いたときの番号がわかる。今の文の番号（${a}・${digest(T[1]!)}）とくらべて、本物を選ぼう。`,
      opts: [row(`${T[1]}（${digest(T[1]!)}）`, a), row(`${T[0]}（${a}）`, 5290), row(`${T[0]}（${a}）`, a)], a: 2,
      hints: ["今の文とサインの番号が**ちがう**。サインのあとに、文が**書きかえられた**。", "文は同じでも、番号が合わない。**別の人の鍵**で作ったサインだ。", ""], ok: "番号がぴったり。**本人が書いて、書きかえられていない**とわかる。", ms: 3000 },
  ], "dns");
}

/** 6章：2人のうち、本物を見分ける */
export async function finalGame(): Promise<void> {
  const t = "ほんまもんはオレや", d = digest(t);
  await picks("本物を見分けるには？", [
    { lead: "思い出も、見た目も、しゃべり方も同じ。**2人に何をしてもらえば**、見分けられる？", opts: ["もっと昔の思い出を聞く", "新しい手紙にサインしてもらう", "前の手紙のサインを見せてもらう"], a: 1,
      hints: ["ニセパチは、日記を全部読んでいる。**知っていること**では見分けられない。", "", "前のサインは、**写せば見せられる**。今、鍵を持っている証拠にはならない。"], ok: "**新しい手紙**へのサインは、秘密鍵を持つ本人にしか作れない。", ms: 2800 },
    { lead: `お題は「${t}」。文の番号は**${d}**。パチの公開鍵で、2人のサインを調べた。本物は？`, opts: [`左のパチ<b>サインの番号 ${d}</b>`, `右のパチ<b>サインの番号 ${d + 2617 > 9999 ? d - 2617 : d + 2617}</b>`], a: 0, hints: ["", "番号が合わない。**パチの秘密鍵**で作ったサインではない。"], ok: "ぴったり合った。**左が本物のパチ！**", ms: 2600 },
  ], "dns");
}
