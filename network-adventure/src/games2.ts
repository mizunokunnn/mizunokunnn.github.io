/** 2〜6章のミニゲーム。どれもまちがえて減点はなく、ヒントを見てやり直せる */
import { INK, line } from "./chars.ts";
import { sfx } from "./sound.ts";
import { $, closePanel, lock, openPanel, renew, rich, tip, wait } from "./ui.ts";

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
  const card = openPanel(title, "", `<p class="big-card"></p><div class="pair wrap">${bins.map((b, i) => `<button class="big" data-v="${i}">${b}</button>`).join("")}</div>`);
  for (const [n, c] of cards.entries()) {
    lead(card, `${n + 1}/${cards.length}　${text}`);
    renew($(".big-card", card)).textContent = c.t;
    while (Number((await tap(card, ".pair .big")).dataset.v) !== c.a) no(card, c.hint);
    await yes(card, `正解！ 「**${bins[c.a]}**」。`, 1200);
  }
  closePanel();
}

/** 答えの列から1つ選ぶ問題を、続けて出す */
interface Pick { lead: string; opts: string[]; a: number; hints: string[]; ok: string; ms?: number }
async function picks(title: string, rounds: Pick[], cls = ""): Promise<void> {
  const card = openPanel(title, "", `<div class="rows ${cls}"></div>`);
  for (const [n, q] of rounds.entries()) {
    lead(card, rounds.length > 1 ? `${n + 1}/${rounds.length}　${q.lead}` : q.lead);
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

/** 2章：正しいIPアドレスを見分けてから、家の中あてか外あてかを分ける */
export async function addressGame(): Promise<void> {
  await picks("本物の番号はどれ？", [
    { lead: "**IPv4**のIPアドレスは、**0〜255の数を4つ**、点で区切って書く。正しいのはどれ？", opts: ["203.0.113", "203.0.113.25", "203.0.113.900"], a: 1,
      hints: ["数が**3つ**しかない。4つ必要。", "", "**900**は大きすぎる。255までの数を使う。"], ok: "正解！ 0〜255の数が、4つそろっている。" },
  ], "mono");
  const home = "同じ家の番号は「192.168.1.」で始まる。**最初の3つの数**を見比べよう。";
  await sortGame("ルーターの仕事を手伝おう", "この宛先は、家の中？ 外？（この家は 192.168.1.〇）", ["家の中へ", "外の世界へ"], [
    { t: "192.168.1.11", a: 0, hint: home }, { t: "203.0.113.25", a: 1, hint: home }, { t: "192.168.1.13", a: 0, hint: home }, { t: "198.51.100.7", a: 1, hint: home },
  ]);
}

/** 2章：名前から番号を調べる */
export const dnsGame = (): Promise<void> => picks("名前から番号を調べよう", [
  { lead: "行き先は「**chat.example.jp**」。同じ名前の行を探そう。",
    opts: ["chat.exanple.jp<b>203.0.113.99</b>", "cat.example.jp<b>198.51.100.4</b>", "chat.example.jp<b>203.0.113.25</b>", "chat.example.jp.net<b>192.0.2.66</b>"], a: 2,
    hints: ["exa**n**pleになっている。1文字ちがうと、別の場所。", "**cat**だと、ネコのページかもしれない。", "", "後ろに「.net」がついている。**別の場所**だ。"], ok: "見つけた！ 番号は「**203.0.113.25**」。これで宛先が書ける。", ms: 2400 },
], "dns");

/** 3章：ルーターからルーターへ、道を選んで進む */
export async function routeGame(): Promise<void> {
  const P: Record<string, [number, number]> = { S: [44, 120], A: [130, 48], B: [130, 190], C: [222, 48], D: [252, 190], E: [320, 70], G: [396, 130] };
  const E = ["SA", "SB", "AB", "AC", "CD", "CE", "BD", "EG", "DG"];
  const card = openPanel("ゴールまでの道を選ぼう", "", `<svg class="map" viewBox="0 0 440 238"></svg>`);
  const svg = $<SVGSVGElement>("svg", card);
  const rounds: { lead: string; cut?: string; jam?: string; best: number; ok: string }[] = [
    { lead: "となりの丸を順にタップして進もう。**通るルーターが一番少ない道**は？", best: 3, ok: "3歩で着いた！ これが一番の近道。" },
    { lead: "大変、**線が1本切れた**！ 別の道でゴールまで行こう。", cut: "BD", best: 9, ok: "着いた！ 1本切れても、**回り道**ができる。" },
    { lead: "今度は「D」が**大混雑**。Dを通らずに行こう。", jam: "D", best: 9, ok: "遠回りでも、空いている道のほうが**早い**こともある。" },
  ];
  for (const [n, q] of rounds.entries()) {
    lead(card, `${n + 1}/3　${q.lead}`);
    let path = "S";
    const paint = (): void => {
      let s = "";
      for (const e of E) {
        const [a, b] = [P[e[0]!]!, P[e[1]!]!], cut = e === q.cut, on = path.includes(e) || path.includes(e[1]! + e[0]!);
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        s += cut ? `<path d="M${a} L${b}" stroke="#c9bfae" stroke-width="7" stroke-dasharray="10 12"/><path d="M${mx - 12} ${my - 12} l24 24 M${mx + 12} ${my - 12} l-24 24" stroke="#d3361a" stroke-width="8" stroke-linecap="round"/>`
          : `<path d="M${a} L${b}" ${line(13)}/><path d="M${a} L${b}" stroke="${on ? "#ffd23f" : "#c3ced9"}" stroke-width="6"/>`;
      }
      for (const [k, [x, y]] of Object.entries(P)) {
        const here = k === path.at(-1), jam = k === q.jam;
        s += `<g class="node" role="button" tabindex="0" data-k="${k}" aria-label="${k === "S" ? "出発" : k === "G" ? "ゴール" : `ルーター${k}`}"><circle cx="${x}" cy="${y}" r="30" fill="transparent"/><circle class="cap" cx="${x}" cy="${y}" r="23" fill="${here ? "#ffd23f" : jam ? "#ff9d8c" : k === "G" ? "#8bd8a0" : "#fff"}" ${line(5)}/>${
          k === "S" || k === "G" ? `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="${k === "S" ? 17 : 14}" font-weight="700" fill="${INK}">${k === "S" ? "出発" : "ゴール"}</text>` : `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="24" font-weight="700" fill="${INK}">${k}</text>`}</g>`;
      }
      svg.innerHTML = s;
    };
    paint();
    for (;;) {
      const k = (await tap<SVGGElement>(card, ".node")).dataset.k!, now = path.at(-1)!;
      if (k === now) continue;
      const e = E.find((x) => x === now + k || x === k + now);
      if (!e) { no(card, "そこへは直接つながっていない。**線のつながった**丸を選ぼう。"); continue; }
      if (e === q.cut) { no(card, "その線は**切れている**。別の線を選ぼう。"); continue; }
      if (k === q.jam) { no(card, "Dは**大混雑**で、ずっと待たされる。別の道にしよう。"); continue; }
      path += k;
      sfx("click");
      tip(card, "");
      paint();
      if (k !== "G") continue;
      if (path.length - 1 <= q.best) break;
      no(card, `着いたけれど、${path.length - 1}歩かかった。**もっと少ない道**があるはず。`);
      path = "S";
      await wait(900);
      paint();
    }
    await yes(card, q.ok, 2300);
  }
  closePanel();
}

/** 3章：データの量と通信速度から、かかる時間を計算する */
export const speedGame = (): Promise<void> => picks("何秒で届く？", [
  { lead: "**1バイトは8ビット**。5MB（メガバイト）の写真は、何Mb（メガビット）？", opts: ["5Mb", "13Mb", "40Mb"], a: 2, hints: ["同じ「5」のままだと、単位がそろっていない。5を**8倍**しよう。", "足し算ではなく、5**×**8を計算しよう。", ""], ok: "5×8＝**40Mb**。通信の速さは、ビットで数える。" },
  { lead: "その40Mbを、**10Mbps**（1秒に10Mb）の線で送る。何秒かかる？", opts: ["0.5秒", "4秒", "400秒"], a: 1, hints: ["5÷10ではない。**ビットに直した40**を使おう。", "", "かけ算ではなく、40**÷**10を計算しよう。"], ok: "40÷10＝**4秒**。量を速さで割ると、時間がわかる。" },
  { lead: "**100Mbps**の速い線なら、同じ写真は何秒？", opts: ["0.4秒", "4秒", "40秒"], a: 0, hints: ["", "それは10Mbpsのとき。速さは**10倍**になった。", "速い線なのに、遅くなってしまう。40**÷**100を計算しよう。"], ok: "40÷100＝**0.4秒**。実際には、混み具合などでもっとかかる。" },
]);

/** 4章：届いていない番号を見つけて、送り直しを頼む */
export async function ackGame(): Promise<void> {
  const card = openPanel("足りない番号はどれ？", "", `<div class="tiles"></div><div class="nums"></div>`);
  const rounds: { n: number; got: number[]; lead: string; ok: string }[] = [
    { n: 4, got: [2, 1, 3], lead: "1〜4番のうち、届いたのはこれだけ。**届いていない番号**を押そう。", ok: "4番を「もう一度送って」と頼んだ。" },
    { n: 8, got: [5, 1, 8, 2, 7, 4], lead: "別の荷物も手伝おう。1〜8番のうち、足りないのは**2つ**。", ok: "3番と6番だけを頼んだ。**全部送り直さなくていい**。" },
  ];
  for (const [i, q] of rounds.entries()) {
    lead(card, `${i + 1}/2　${q.lead}`);
    $(".tiles", card).innerHTML = q.got.map((g) => `<span class="tile"><i>${g}</i>着いた</span>`).join("");
    $(".nums", card).innerHTML = Array.from({ length: q.n }, (_, k) => `<button class="row" data-n="${k + 1}">${k + 1}</button>`).join("");
    let left = q.n - q.got.length;
    while (left) {
      const b = await tap(card, ".nums .row"), v = Number(b.dataset.n);
      if (q.got.includes(v)) { no(card, `${v}番は、**もう届いている**。`); continue; }
      sfx("click");
      b.disabled = true;
      b.classList.add("hot");
      left--;
      tip(card, left ? "見つけた。あと1つ！" : "");
    }
    await yes(card, q.ok, 2300);
  }
  closePanel();
}

/** 5章：文字をずらす暗号。鍵を合わせると読める */
export async function cipherGame(): Promise<void> {
  const K = [..."あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"];
  const shift = (t: string, n: number): string => [...t].map((c) => K[(K.indexOf(c) + n + K.length * 2) % K.length]).join("");
  const card = openPanel("鍵をかけて送ろう", "", `<p class="out"></p><div class="rows three"></div><div class="dial" hidden><button class="row" data-d="-1" aria-label="鍵を1つ減らす">−</button><p>鍵：<b></b></p><button class="row" data-d="1" aria-label="鍵を1つ増やす">＋</button></div><button class="big" hidden>これで読めた</button>`);
  const out = $(".out", card), rows = $(".rows", card);
  lead(card, "1/2　五十音で**1つ後ろの文字**に変える。「きらい」は、どうなる？（き→く）");
  out.textContent = "きらい　→　？？？";
  rows.innerHTML = ["くりう", "かよあ", "きらい"].map((t, i) => `<button class="row" data-i="${i}">${t}</button>`).join("");
  for (;;) {
    const i = Number((await tap(card, ".rows .row")).dataset.i);
    if (i === 0) break;
    no(card, i === 1 ? "それは1つ**前**の文字。後ろの文字に変えよう。" : "それでは**丸見え**のまま。1文字ずつ、後ろへずらそう。");
  }
  await yes(card, "「くりう」なら、のぞかれても意味がわからない。これが**暗号化**。", 2500);
  // 鍵は 3。元の言葉は「さしみ」
  const secret = shift("さしみ", 3), dial = $(".dial", card), big = $<HTMLButtonElement>(".big", card);
  let key = 0;
  rows.hidden = true;
  dial.hidden = big.hidden = false;
  lead(card, "2/2　サバ殿から暗号が届いた。**鍵の数だけ前に戻す**と読める。意味のわかる言葉になるまで、鍵を変えよう。");
  const show = (): void => { out.textContent = `${secret}　→　${shift(secret, -key)}`; $("b", dial).textContent = String(key); };
  show();
  for (;;) {
    const b = await tap(card, ".dial .row, .big");
    if (b.dataset.d) { key = Math.max(0, Math.min(9, key + Number(b.dataset.d))); sfx("click"); tip(card, ""); show(); continue; }
    if (key === 3) break;
    no(card, `「${shift(secret, -key)}」では、意味がわからない。鍵を変えてみよう。`);
  }
  await yes(card, "「さしみ」！ 鍵は**3**だった。鍵がわかれば、元に戻せる。これが**復号**。", 2600);
  closePanel();
}

/** 6章：Wi-Fiの置き場所を選ぶ */
export async function wifiGame(): Promise<void> {
  const card = openPanel("電波が届く場所はどこ？", "ルーターを置く場所を選んで、部屋のはしのスマホまで電波を届けよう。",
    `<svg viewBox="0 0 440 230"></svg>`);
  const S = [{ x: 62, y: 184, n: 1, why: "床のすみだと、家具や壁に**さえぎられる**。" }, { x: 172, y: 176, n: 0, why: "金属の箱の中。電波は**金属を通れない**。" }, { x: 246, y: 74, n: 3, why: "" }];
  const svg = $<SVGSVGElement>("svg", card);
  const paint = (on = -1): void => {
    const bars = on < 0 ? 0 : S[on]!.n;
    svg.innerHTML = `<rect x="6" y="6" width="428" height="218" rx="12" fill="#efe3f3" ${line(6)}/><path d="M8 204 H432" ${line(5)}/>
      <path d="M94 204 V150 h36 v54Z" fill="#a68cb0" ${line(5)}/><rect x="140" y="138" width="64" height="66" rx="6" fill="#b9c5d2" ${line(5)}/><path d="M214 104 h64 v14 h-64Z M222 118 v86 M270 118 v86" fill="#c98d45" ${line(6)}/>
      ${on === 2 ? [40, 74, 108].map((r) => `<path d="M${246 + r} ${74 - r * 0.5} q${r * 0.4} ${r * 0.5} 0 ${r}" fill="none" stroke="#3f9c6d" stroke-width="7" stroke-linecap="round"/>`).join("") : ""}
      <rect x="376" y="112" width="42" height="80" rx="8" fill="#26203a" ${line(5)}/><rect x="383" y="122" width="28" height="56" fill="#eef3f7"/>${[0, 1, 2].map((i) => `<rect x="${386 + i * 8}" y="${158 - i * 9}" width="6" height="${10 + i * 9}" fill="${i < bars ? "#3f9c6d" : "#c9d0d8"}"/>`).join("")}
      ${S.map((s, i) => `<g class="node" role="button" tabindex="0" data-i="${i}" aria-label="${["床のすみ", "金属の箱の中", "高い棚の上"][i]}"><circle cx="${s.x}" cy="${s.y - 8}" r="32" fill="transparent"/><circle class="cap" cx="${s.x}" cy="${s.y - 8}" r="22" fill="${i === on ? "#ffd23f" : "#fff"}" ${line(5)}/><text x="${s.x}" y="${s.y + 1}" text-anchor="middle" font-size="24" font-weight="700" fill="${INK}">${"アイウ"[i]}</text></g>`).join("")}`;
  };
  paint();
  for (;;) {
    const i = Number((await tap<SVGGElement>(card, ".node")).dataset.i);
    paint(i);
    if (i === 2) break;
    no(card, S[i]!.why);
  }
  await yes(card, "届いた！ **部屋の真ん中の、高い所**がおすすめ。", 2300);
  closePanel();
}

/** 6章：旅で見た仕事を、TCP/IPの4つの階層に分ける */
export async function layerGame(): Promise<void> {
  const L: [string, string][] = [["アプリケーション層", "アプリどうしのやりとり"], ["トランスポート層", "荷物をきちんとそろえる"], ["インターネット層", "宛先まで道を選ぶ"], ["ネットワークインタフェース層", "となりの機械まで運ぶ"]];
  const Q: { t: string; a: number; name: string; hint: string }[] = [
    { t: "Wi-Fiの電波で、ルーターからスマホへ飛ぶ", a: 3, name: "Wi-Fi", hint: "電波や線で、**すぐとなりの機械**へ運ぶ仕事だ。" },
    { t: "番号を見て、足りない荷物を送り直してもらう", a: 1, name: "TCP", hint: "荷物が**全部そろったか**を確かめる仕事だ。" },
    { t: "IPアドレスを見て、次のルーターを選ぶ", a: 2, name: "IP", hint: "遠くの**宛先まで、どの道で行くか**を決める仕事だ。" },
    { t: "「このページを見せて」と、サーバーにお願いする", a: 0, name: "HTTP", hint: "スマホの**アプリとサーバー**のやりとりだ。" },
  ];
  const card = openPanel("どの階の仕事？", "", `<p class="big-card"></p><div class="rows layers">${L.map(([t, s], i) => `<button class="row" data-i="${i}"><span>${t}<small>${s}</small></span><b></b></button>`).join("")}</div>`);
  for (const [n, q] of Q.entries()) {
    lead(card, `${n + 1}/${Q.length}　これは、4つの階のうち、**どの階**の仕事？`);
    renew($(".big-card", card)).textContent = q.t;
    let b: HTMLButtonElement;
    while (Number((b = await tap(card, ".row")).dataset.i) !== q.a) no(card, q.hint);
    $("b", b).textContent = q.name;
    await yes(card, `正解！ この階の約束の1つが、**${q.name}**だ。`, 1900);
  }
  closePanel();
}

/** 6章：旅の順番に並べる */
export async function stepsGame(): Promise<void> {
  const steps = ["番号を調べる", "小さく分ける", "道を選んで運ぶ", "足りない分を送り直す", "番号順に並べる"], mix = [2, 4, 0, 3, 1];
  const hint = ["この旅では、先に荷物を分けた。でも本物の機械は、まず**宛先の番号**をたずねるよ。", "宛先がわかったら、大きすぎる荷物をどうする？", "分けて荷札をつけたら、いよいよ外の街へ。", "海の底で、なくした荷物があった。", "全部そろったら、最後に元の言葉へ戻す。"];
  const card = openPanel("旅をふり返ろう", "本物の機械が言葉を届ける流れを、**最初から順に**押そう。", `<ol class="done"></ol><div class="rows">${mix.map((i) => `<button class="row" data-i="${i}">${steps[i]}</button>`).join("")}</div>`);
  for (let k = 0; k < steps.length;) {
    const b = await tap(card, ".rows .row:not(:disabled)");
    if (Number(b.dataset.i) !== k) { no(card, hint[k]!); continue; }
    sfx("click");
    tip(card, "");
    b.disabled = true;
    $(".done", card).insertAdjacentHTML("beforeend", `<li>${steps[k]}</li>`);
    k++;
  }
  await yes(card, "これが、ひとことの返事が届くまでの**旅**だった。", 2300);
  closePanel();
}
