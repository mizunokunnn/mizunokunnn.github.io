/** 2〜5章のミニゲーム。どれもまちがえて減点はなく、ヒントを見てやり直せる */
import { LETTER_A } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { $, closePanel, lock, openPanel, renew, rich, tip } from "./ui.ts";

const lead = (card: HTMLElement, t: string): void => rich(renew($(".lead", card)), t);
/** card の中で sel に合うボタンが1つ押されるまで待つ */
const tap = (card: HTMLElement, sel: string): Promise<HTMLButtonElement> => new Promise((r) => {
  const on = (e: Event): void => {
    const b = (e.target as Element).closest<HTMLButtonElement>(sel);
    if (!b || !card.contains(b)) return;
    card.removeEventListener("click", on);
    r(b);
  };
  card.addEventListener("click", on);
});
const no = (card: HTMLElement, t: string): void => { sfx("ng"); tip(card, t); };
async function yes(card: HTMLElement, t: string, ms = 1700): Promise<void> {
  sfx("ok");
  tip(card, t);
  await lock(card, ms);
}

/** 文字コード表を引く */
export async function codeGame(): Promise<void> {
  const L = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const card = openPanel("文字コード表を引こう", "", `<p class="slots"></p><div class="codes">${L.map((c, i) => `<button class="cell" data-c="${c}"><b>${c}</b><small>${65 + i}</small></button>`).join("")}</div>`);
  const rounds: [string, string][] = [["A", "1/2　「A」の文字コードは何番？ 表から「A」を探して押そう。"], ["PC", "2/2　町の門に**「80 67」**と書いてある。何と読む？ 番号の順に押そう。"]];
  for (const [word, text] of rounds) {
    lead(card, text);
    let got = "";
    const slots = (): void => { $(".slots", card).textContent = [...word].map((c, i) => `${word === "A" && !got ? "?" : c.charCodeAt(0)}＝${got[i] ?? "?"}`).join("　　"); };
    slots();
    while (got.length < word.length) {
      const b = await tap(card, ".cell"), want = word[got.length]!;
      if (b.dataset.c === want) { got += want; sfx("click"); tip(card, ""); slots(); }
      else no(card, word === "A" ? "それは「A」ではない。表の左上を見てみよう。" : `「${b.dataset.c}」は${b.dataset.c!.charCodeAt(0)}番。**${want.charCodeAt(0)}番**を探そう。`);
    }
    await yes(card, word === "A" ? "正解！ 「A」は**65番**。2進数だと01000001。" : "正解！ 80＝P、67＝Cで「**PC**」。");
  }
  closePanel();
}

/** 番地を指定して、しまう・取り出す・上書きする */
export async function houseGame(): Promise<void> {
  const mem = ["P", "", "", "K", "", "7", "C", ""];
  const card = openPanel("番地をまちがえずに運べ", "", `<div class="houses"></div>`);
  const draw = (hot = -1): void => {
    $(".houses", card).innerHTML = mem.map((m, i) => `<button class="cell${i === hot ? " hot" : ""}" data-i="${i}"><small>${i + 1}番地</small><b>${m || "空"}</b></button>`).join("");
  };
  const at = async (ok: (i: number) => boolean, hint: (i: number) => string): Promise<number> => {
    for (;;) {
      const i = Number((await tap(card, ".cell")).dataset.i);
      if (ok(i)) return i;
      no(card, hint(i));
    }
  };
  draw();
  lead(card, "1/4　**3番地**に「A」をしまおう。");
  await at((i) => i === 2, (i) => `そこは${i + 1}番地。荷物の行き先は**3番地**。`);
  mem[2] = "A"; draw(2);
  await yes(card, "3番地に「A」をしまった。これが「**書きこみ**」。");
  lead(card, "2/4　**7番地**の中身を読んで、CPUに伝えよう。");
  await at((i) => i === 6, (i) => `そこは${i + 1}番地。読みたいのは**7番地**。`);
  draw(6);
  await yes(card, "「C」を読んだ。これが「**読み出し**」。読んでも中身はなくならない。", 2300);
  lead(card, "3/4　今度は「B」が届いた。行き先は、また**3番地**。");
  await at((i) => i === 2, (i) => `そこは${i + 1}番地。行き先は**3番地**。`);
  mem[2] = "B"; draw(2);
  sfx("off");
  await yes(card, "あっ、前に入れた「A」が消えて「B」になった。これが「**上書き**」。", 2600);
  lead(card, "4/4　「A」をもう一度しまいたい。**何も消さずにすむ家**を選ぼう。");
  const k = await at((i) => !mem[i], (i) => `${i + 1}番地には「${mem[i]}」がいる。上書きすると**消えてしまう**。`);
  mem[k] = "A"; draw(k);
  await yes(card, `空いている${k + 1}番地に「A」をしまった。番地を覚えておけば、また取り出せる。`, 2300);
  closePanel();
}

/** 命令を1つずつ実行する */
export async function cpuGame(): Promise<void> {
  const mem: (number | null)[] = [12, 5, null, null];
  const card = openPanel("CPUになりきれ！", "", `<ol class="prog"></ol><p class="acc"></p><div class="houses four"></div>`);
  let acc: number | null = null;
  const draw = (): void => {
    $(".acc", card).innerHTML = `CPUの手もと：<b>${acc ?? "空"}</b>`;
    $(".houses", card).innerHTML = mem.map((m, i) => `<button class="cell" data-i="${i}"><small>${i + 1}番地</small><b>${m ?? "空"}</b></button>`).join("");
  };
  type Op = ["load" | "add" | "sub" | "store", number];
  const text = ([o, i]: Op): string => `${i + 1}番地${{ load: "の数を取り出す", add: "の数を足す", sub: "の数を引く", store: "にしまう" }[o]}`;
  const progs: Op[][] = [[["load", 0], ["add", 1], ["store", 2]], [["load", 2], ["sub", 0], ["store", 3]]];
  for (const [n, prog] of progs.entries()) {
    lead(card, `${n + 1}/2　光っている命令を読んで、**使う番地**を押そう。`);
    for (const [k, op] of prog.entries()) {
      $(".prog", card).innerHTML = prog.map((q, j) => `<li class="${j === k ? "now" : j < k ? "did" : ""}">${text(q)}</li>`).join("");
      draw();
      for (;;) {
        const i = Number((await tap(card, ".cell")).dataset.i);
        if (i === op[1]) break;
        no(card, `命令は「**${text(op)}**」。番地をもう一度見よう。`);
      }
      const v = mem[op[1]] ?? 0;
      if (op[0] === "load") acc = v;
      if (op[0] === "add") acc = (acc ?? 0) + v;
      if (op[0] === "sub") acc = (acc ?? 0) - v;
      const old: number = op[0] === "add" ? acc! - v : acc! + v;
      if (op[0] === "store") mem[op[1]] = acc;
      draw();
      await yes(card, { load: `手もとに${v}を取り出した。`, add: `${old}＋${v}＝**${acc}**。計算するのは演算装置。`, sub: `${old}－${v}＝**${acc}**。`, store: `答えの${acc}を${op[1] + 1}番地にしまった。` }[op[0]], 1500);
      tip(card, "");
    }
    acc = null;
  }
  $(".prog", card).innerHTML = "";
  draw();
  await yes(card, "全部の命令が終わった。CPUは、これを**ものすごい速さ**でくり返している。", 2300);
  closePanel();
}

/** ShiftとCaps Lockから、大文字か小文字かを判断する */
export async function capsGame(): Promise<void> {
  const card = openPanel("大文字か、小文字か", "", `<div class="lamps"><p>Shift<b></b></p><p>Caps Lock<b></b></p></div><p class="rule">決まり：<b>どちらか片方だけ</b>がオンなら大文字（Windowsの場合）</p><div class="pair"><button class="big" data-v="1">A 大文字</button><button class="big" data-v="0">a 小文字</button></div>`);
  const rounds: [boolean, boolean, string][] = [[false, false, "両方オフだから小文字。"], [true, false, "Shiftだけオンだから大文字。"], [true, true, "**両方オン**だから、小文字に戻る。"], [false, true, "Caps Lockだけオンだから大文字。この「A」も大文字だ。"]];
  for (const [n, [s, c, why]] of rounds.entries()) {
    lead(card, `${n + 1}/4　Aのキーが押された。画面に出すのは「A」と「a」のどっち？`);
    card.querySelectorAll<HTMLElement>(".lamps p").forEach((p, i) => {
      const on = i ? c : s;
      p.className = on ? "on" : "";
      $("b", p).textContent = on ? "オン" : "オフ";
    });
    const want = s !== c ? "1" : "0";
    while ((await tap(card, ".pair .big")).dataset.v !== want) no(card, s && c ? "両方オンのときは「片方だけ」に**当てはまらない**。" : "決まりをもう一度読もう。オンは**片方だけ**？");
    await yes(card, `正解！ ${why}`, 1600);
    tip(card, "");
  }
  closePanel();
}

/** 2進数の小数で、0.1にいちばん近い数を作る（ぴったりにはならない） */
export async function tenthGame(): Promise<void> {
  const W = [0.5, 0.25, 0.125, 0.0625, 0.03125, 0.015625], best = 0.09375;
  const card = openPanel("0と1で「0.1」を作れ", "CPUは、小数も0と1で表す。スイッチを入れた数だけを足して、**0.1にいちばん近い数**を作ろう。",
    `<div class="sws six">${W.map((w) => `<button class="sw" aria-pressed="false"><b>${w}</b><i></i><em>0</em></button>`).join("")}</div><p class="sum"></p><button class="big">これが一番近い！</button>`);
  const btns = [...card.querySelectorAll<HTMLButtonElement>(".sw")];
  const on = (b: HTMLButtonElement): boolean => b.getAttribute("aria-pressed") === "true";
  const total = (): number => btns.reduce((s, b, i) => s + (on(b) ? W[i]! : 0), 0);
  const show = (): void => { rich($(".sum", card), `合計 **${total()}**　（目標 0.1）`); };
  btns.forEach((b) => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(!on(b)));
    $("em", b).textContent = on(b) ? "1" : "0";
    sfx("click");
    tip(card, "");
    show();
  }));
  show();
  for (;;) {
    await tap(card, ".big");
    const t = total();
    if (t === best) break;
    no(card, t === 0 ? "まず、0.1より**小さい数**のスイッチを入れてみよう。" : t > 0.2 ? "0.1より**ずっと大きい**。大きい数のスイッチを切ろう。" : t > 0.1 ? "おしい、少し**はみ出した**。もっと近い組み合わせがある。" : "まだ**足りない**。あと1つ入れると、もっと近づく。");
  }
  await yes(card, "0.0625＋0.03125＝**0.09375**。この6けたでは、これが一番近い。", 2600);
  sfx("off");
  await yes(card, "けたを増やすと0.1に近づく。でも、どこまで増やしても**ぴったりにはならない**。", 3200);
  closePanel();
}

export interface Card { t: string; a: number; hint: string }
export async function sortGame(title: string, text: string, bins: string[], cards: Card[]): Promise<void> {
  const card = openPanel(title, "", `<p class="big-card"></p><div class="pair wrap">${bins.map((b, i) => `<button class="big" data-v="${i}">${b}</button>`).join("")}</div>`);
  for (const [n, c] of cards.entries()) {
    lead(card, `${n + 1}/${cards.length}　${text}`);
    renew($(".big-card", card)).textContent = c.t;
    while (Number((await tap(card, ".pair .big")).dataset.v) !== c.a) no(card, c.hint);
    await yes(card, `正解！ これは「**${bins[c.a]}**」。`, 1100);
    tip(card, "");
  }
  closePanel();
}

/** フォルダをたどって保存先を選ぶ */
export async function folderGame(): Promise<void> {
  const tree: Record<string, string[]> = { ドキュメント: ["ゲーム", "写真", "レポート"], レポート: ["国語", "情報", "数学"], ゲーム: ["セーブ"], 写真: ["体育祭", "文化祭"] };
  const card = openPanel("レポートを保存しよう", "保存する場所：**ドキュメント ＞ レポート ＞ 情報**", `<p class="path"></p><div class="folders"></div><div class="pair"><button class="big back">1つ戻る</button><button class="big save">ここに保存</button></div>`);
  const path = ["ドキュメント"];
  for (;;) {
    const here = path[path.length - 1]!;
    $(".path", card).textContent = path.join(" ＞ ");
    $(".folders", card).innerHTML = (tree[here] ?? []).map((f) => `<button class="folder" data-f="${f}">${f}</button>`).join("") || "<p>（空のフォルダ）</p>";
    $<HTMLButtonElement>(".back", card).disabled = path.length === 1;
    const b = await tap(card, "button");
    if (b.dataset.f) { path.push(b.dataset.f); sfx("click"); tip(card, ""); }
    else if (b.classList.contains("back")) { path.pop(); sfx("click"); tip(card, ""); }
    else if (here === "情報") break;
    else no(card, `今いるのは「${here}」。**レポート**の中の**情報**まで進もう。`);
  }
  await yes(card, "保存した！ 住所のように、**フォルダの道すじ**でファイルの場所がわかる。", 2300);
  closePanel();
}

/** 電源が入ったあと、ストレージからメモリへ読みこむ */
export async function loadGame(me: string): Promise<void> {
  const files = ["1223_情報レポート", "パチの思い出", "体育祭の写真"];
  const card = openPanel("パチの記憶を取り戻せ", `メモリの町は、電源が切れてまっさらになった。でも、図書館の本は残っている。**パチに${me}のことを思い出させるファイル**はどれ？`,
    `<div class="folders files">${files.map((f) => `<button class="folder file" data-f="${f}">${f}</button>`).join("")}</div><div class="flowbar" hidden><span>ストレージ</span><i></i><span>メモリ</span></div>`);
  while ((await tap(card, ".file")).dataset.f !== "パチの思い出") no(card, "それも残っていた。でも、今いるのは**パチの記憶**。");
  $(".folders", card).hidden = true;
  $(".flowbar", card).hidden = false;
  await yes(card, "ストレージからメモリへ**読みこみ中**……", 2600);
  closePanel();
}

/** 赤・緑・青の光を混ぜる */
export async function rgbGame(): Promise<void> {
  const N = ["赤", "緑", "青"];
  const card = openPanel("光を混ぜて色を作れ", "", `<div class="mix"><p>お手本<i class="want"></i></p><p>今の色<i class="now"></i></p></div><div class="trio">${N.map((n, i) => `<button class="lampbtn l${i}" aria-pressed="false">${n}</button>`).join("")}</div><button class="big">この色！</button>`);
  const btns = [...card.querySelectorAll<HTMLButtonElement>(".lampbtn")];
  const on = (i: number): boolean => btns[i]!.getAttribute("aria-pressed") === "true";
  const color = (v: boolean[]): string => `rgb(${v.map((x) => (x ? 255 : 20)).join(",")})`;
  const show = (): void => { $(".now", card).style.background = color([0, 1, 2].map(on)); };
  btns.forEach((b, i) => b.addEventListener("click", () => { b.setAttribute("aria-pressed", String(!on(i))); sfx("click"); show(); }));
  show();
  const rounds: [string, boolean[], string][] = [["黄色", [true, true, false], "赤＋緑で**黄色**。絵の具とはちがう！"], ["水色", [false, true, true], "緑＋青で**水色**（シアン）。"], ["白", [true, true, true], "全部混ぜると**白**。光は混ぜるほど明るくなる。"]];
  for (const [n, [name, want, why]] of rounds.entries()) {
    lead(card, `${n + 1}/3　光のスイッチを入れて、**${name}**を作ろう。`);
    $(".want", card).style.background = color(want);
    for (;;) {
      await tap(card, ".big");
      if (want.every((w, i) => w === on(i))) break;
      const lack = want.findIndex((w, i) => w && !on(i));
      no(card, lack >= 0 ? `「${N[lack]}」の光が**足りない**みたい。` : "光が1つ**多い**みたい。");
    }
    await yes(card, `正解！ ${why}`, 1900);
    tip(card, "");
  }
  closePanel();
}

/** 0と1のとおりに画素を光らせて「A」を描く */
export async function pixelGame(): Promise<void> {
  const mine = [0, 3, 6];
  const card = openPanel("画素を光らせて「A」を描け", "**1は光る、0は消える**。左の番号のとおりに、黄色い枠の3行を完成させよう。",
    `<div class="pixels">${LETTER_A.map((row, r) => `<span class="${mine.includes(r) ? "me" : ""}">${row}</span>${[...row].map((b, c) => `<button class="px" data-r="${r}" aria-label="${r + 1}行${c + 1}列" aria-pressed="${!mine.includes(r) && b === "1"}" ${mine.includes(r) ? "" : "disabled"}></button>`).join("")}`).join("")}</div><button class="big">できた！</button>`);
  card.querySelectorAll<HTMLButtonElement>(".px").forEach((b) => b.addEventListener("click", () => { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); sfx("click"); }));
  for (;;) {
    await tap(card, ".big");
    const bad = mine.find((r) => [...card.querySelectorAll(`.px[data-r="${r}"]`)].map((b) => (b.getAttribute("aria-pressed") === "true" ? "1" : "0")).join("") !== LETTER_A[r]);
    if (bad === undefined) break;
    no(card, `**${bad + 1}行目**がちがうみたい。${LETTER_A[bad]}と見くらべよう。`);
  }
  await yes(card, "できた！ 0と1の並びが、「**A**」の形になった。", 2400);
  closePanel();
}
