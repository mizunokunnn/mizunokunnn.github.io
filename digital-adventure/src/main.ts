import { dot, dotLook, gyu, habu, hakaru, hero, hogan, hokorin, kase, metro, noboru, oriyo, pachi, para, pika, ren, type Mood } from "./chars.ts";
import { chapter1, prologue } from "./ch1.ts";
import { chapter2 } from "./ch2.ts";
import { chapter3 } from "./ch3.ts";
import { chapter4 } from "./ch4.ts";
import { chapter5 } from "./ch5.ts";
import { chapter6 } from "./ch6.ts";
import { first, game } from "./quiz.ts";
import { setSound, soundOn } from "./sound.ts";
import { $, fade, rich } from "./ui.ts";

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; /** 結果の画面に並ぶ、この章の仲間 */ who: ((m?: Mood) => string)[] }
const CH: Chapter[] = [
  { name: "ますめの原っぱ", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["digital", "same", "four", "zoom"],
    facts: ["なめらかに続く量が**アナログ**、区切った数で表すのが**デジタル**", "絵は、**画素**（ピクセル）という小さなますに区切って写す", "決まった間かくで値を取り出すことを、**標本化**という", "**解像度**が高いほど、細かい所まで残る。でも、画素の数も増える", "写すときに**取らなかった情報**は、あとから引きのばしても出てこない"], who: [dot, hokorin, hogan, ren] },
  { name: "色の工房", run: chapter2, quizzes: ["white", "eight", "million"], who: [dot, hokorin, pika, noboru],
    facts: ["画面の色は、**赤・緑・青**の光を混ぜて作る（**光の三原色**）", "読み取った値を、近い段の数にそろえるのが**量子化**", "明るさを分ける段の数を、**階調**という", "赤・緑・青を256段ずつにすると、**約1,677万色**"] },
  { name: "波の浜", run: chapter3, quizzes: ["pitch", "cd", "double"], who: [dot, hokorin, kase, metro],
    facts: ["音は**ふるえ**（波）。波の数が高さ、波の幅が大きさになる", "1秒間にふるえる回数が**周波数**（単位はヘルツ）", "音も、**標本化**と**量子化**で数になる", "一番高い音の**2倍より多く**読み取れば、元の波に戻せる"] },
  { name: "0と1の織り場", run: chapter4, quizzes: ["bit", "byte", "twice"], who: [dot, hokorin, oriyo, hakaru],
    facts: ["数を0と1の並びに直すことを、**符号化**という", "0か1の1けたが**1ビット**、8ビットで**1バイト**", "絵のデータ量＝**画素の数×1画素の大きさ**", "音のデータ量＝**1秒の回数×1回の大きさ×秒数**"] },
  { name: "ぺちゃんこ峠", run: chapter5, quizzes: ["undo", "text", "space"], who: [dot, hokorin, gyu, habu],
    facts: ["元にぴったり戻せるのが**可逆圧縮**（ZIPなど）", "気づきにくい所を省くのが**非可逆圧縮**（JPEG、MP3など）", "続きをまとめる**ランレングス圧縮**、よく出るものを短くする**ハフマン符号化**", "**圧縮率**＝縮めた後の大きさ÷元の大きさ"] },
  { name: "ぱらぱら劇場", run: chapter6, quizzes: ["movie", "paper"], who: [dot, hokorin, para],
    facts: ["動画は、少しずつ違う絵（**フレーム**）を続けて見せたもの", "1秒に見せる枚数が**フレームレート**（fps）", "デジタルは、**何回コピーしても変わらない**", "デジタル化は、**標本化→量子化→符号化**の順に進む"] },
];
const total = { ok: 0, quiz: 0, found: 0, extra: 0 };
const row = (h: Mood, others: string[]): string =>
  [["44 0 216 330", hero(h)], ...others.map((o) => ["0 0 300 335", o])].map(([b, s]) => `<svg viewBox="${b}" aria-hidden="true">${s}</svg>`).join("");

function result(i: number, found: number): Promise<void> {
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${row("happy", [pachi, ...c.who].map((f) => f("happy")))}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<button class="big">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button></div>`;
  rich($(".score", e), `クイズ 一発正解 **${n} / ${c.quizzes.length}**　寄り道の発見 **${found} / 2**`);
  $("ul", e).replaceChildren(...c.facts.map((f) => { const li = document.createElement("li"); rich(li, f); return li; }));
  if (!next) rich($(".nextc", e), `**おしまい。** 遊んだ章の合計：クイズ一発正解 **${total.ok} / ${total.quiz}**　寄り道 **${total.found} / ${total.extra}**`);
  e.hidden = false;
  e.scrollTop = 0;
  void fade(false);
  return new Promise((r) => {
    const b = $<HTMLButtonElement>("button", e);
    b.focus({ preventScroll: true });
    b.onclick = async () => { b.onclick = null; await fade(true); e.hidden = true; r(); };
  });
}

async function play(from: number): Promise<void> {
  await fade(true);
  $("#title").hidden = true;
  for (let i = from; i < CH.length; i++) {
    const seen = new Set<string>();
    await CH[i]!.run(seen);
    await result(i, seen.size);
  }
  // 再読み込みはプレビューの枠で止められることがあるので、記録だけ消してタイトルに戻す
  first.clear();
  Object.assign(total, { ok: 0, quiz: 0, found: 0, extra: 0 });
  game.me = "ななし";
  dotLook.level = 0;
  pick.hidden = true;
  $("#menu").hidden = false;
  $("#title").hidden = false;
  await fade(false);
}

// ---- タイトル ----
$("#titleArt").innerHTML = row("happy", [pachi("happy"), dot("happy"), hokorin("normal")]);
const sBtn = $<HTMLButtonElement>("#sound");
sBtn.onclick = () => {
  setSound(!soundOn);
  sBtn.textContent = soundOn ? "音 オン" : "音 オフ";
  sBtn.setAttribute("aria-pressed", String(soundOn));
};
$<HTMLButtonElement>("#start").onclick = () => void play(0);
const pick = $("#pick");
$("#list").replaceChildren(...CH.map((c, i) => {
  const b = document.createElement("button");
  b.className = "choice";
  b.textContent = `${i + 1}章 ${c.name}`;
  b.onclick = () => {
    game.me = $<HTMLInputElement>("#nick0").value.trim() || "ななし";
    void play(i);
  };
  return b;
}));
$<HTMLButtonElement>("#choose").onclick = () => { pick.hidden = false; $("#menu").hidden = true; $<HTMLInputElement>("#nick0").focus({ preventScroll: true }); };
$<HTMLButtonElement>("#back").onclick = () => { pick.hidden = true; $("#menu").hidden = false; };
