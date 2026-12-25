import { withSheet, type Memo as Sheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { begin, canSave, editStart, getDraft, lastSave, rest, save, setDraft, setup, store, wake, type Save } from "../../shared/story.ts";
import { dot, dotLook, gyu, habu, hakaru, hero, hogan, hokorin, kase, metro, noboru, oriyo, pachi, para, pika, ren, type Mood } from "./chars.ts";
import { chapter1, prologue } from "./ch1.ts";
import { chapter2 } from "./ch2.ts";
import { chapter3 } from "./ch3.ts";
import { chapter4 } from "./ch4.ts";
import { chapter5 } from "./ch5.ts";
import { chapter6 } from "./ch6.ts";
import { dump, first, game, restore, wrong, type Memo } from "./quiz.ts";
import { setSound, soundOn } from "./sound.ts";
import { $, fade, rich, snapCamera } from "./ui.ts";
import { YOMI } from "./yomi.ts";

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; ask: string; /** 結果の画面に並ぶ、この章の仲間 */ who: ((m?: Mood) => string)[] }
const CH: Chapter[] = [
  { name: "ますめの原っぱ", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["digital", "same", "four", "zoom"],
    ask: "マスを細かくすると、絵はどう変わる？ データの量のことも入れて、説明しよう。",
    facts: ["なめらかに続く量が**アナログ**、区切った数で表すのが**デジタル**", "絵は、**画素**（ピクセル）という小さなますに区切って写す", "決まった間かくで値を取り出すことを、**標本化**という", "**解像度**が高いほど、細かい所まで残る。でも、画素の数も増える", "写すときに**取らなかった情報**は、あとから引きのばしても出てこない"], who: [dot, hokorin, hogan, ren] },
  { name: "色の工房", run: chapter2, quizzes: ["white", "eight", "million"], who: [dot, hokorin, pika, noboru],
    ask: "色や明るさの段階を減らすと、絵にしま模様が出るのは、なぜ？",
    facts: ["画面の色は、**赤・緑・青**の光を混ぜて作る（**光の三原色**）", "読み取った値を、近い段の数にそろえるのが**量子化**", "明るさを分ける段の数を、**階調**という", "赤・緑・青を256段ずつにすると、**約1,677万色**"] },
  { name: "波の浜", run: chapter3, quizzes: ["pitch", "cd", "double"], who: [dot, hokorin, kase, metro],
    ask: "音をきちんと残すには、波の数の2倍より多く読み取るのが必要なのは、なぜ？",
    facts: ["音は**ふるえ**（波）。波の数が高さ、波の幅が大きさになる", "1秒間にふるえる回数が**周波数**（単位はヘルツ）", "音も、**標本化**と**量子化**で数になる", "一番高い音の**2倍より多く**読み取れば、元の波に戻せる"] },
  { name: "0と1の織り場", run: chapter4, quizzes: ["bit", "byte", "twice"], who: [dot, hokorin, oriyo, hakaru],
    ask: "0と1のけたを1つ増やすと、表せる数が2倍になるのは、なぜ？",
    facts: ["数を0と1の並びに直すことを、**符号化**という", "0か1の1けたが**1ビット**、8ビットで**1バイト**", "絵のデータ量＝**画素の数×1画素の大きさ**", "音のデータ量＝**1秒の回数×1回の大きさ×秒数**"] },
  { name: "ぺちゃんこ峠", run: chapter5, quizzes: ["undo", "text", "space"], who: [dot, hokorin, gyu, habu],
    ask: "文章と写真で、縮め方を変えたほうがよいのは、なぜ？",
    facts: ["元にぴったり戻せるのが**可逆圧縮**（ZIPなど）", "気づきにくい所を省くのが**非可逆圧縮**（JPEG、MP3など）", "続きをまとめる**ランレングス圧縮**、よく出るものを短くする**ハフマン符号化**", "**圧縮率**＝縮めた後の大きさ÷元の大きさ"] },
  { name: "ぱらぱら劇場", run: chapter6, quizzes: ["movie", "paper"], who: [dot, hokorin, para],
    ask: "動画に圧縮が欠かせないのは、なぜ？ 絵の枚数を使って説明しよう。",
    facts: ["動画は、少しずつ違う絵（**フレーム**）を続けて見せたもの", "1秒に見せる枚数が**フレームレート**（fps）", "デジタルは、**何回コピーしても変わらない**", "デジタル化は、**標本化→量子化→符号化**の順に進む"] },
];
/** 遊んだ章の記録 */
let parts: Part[] = [];
const total = { ok: 0, quiz: 0, found: 0, extra: 0 };
/** 章のはじめの状態。これと、章の中で進んだ区切りを保存しておく */
/** 提出用の評価欄で選んだ理由と、ふり返り */
let sheet: Sheet = { pick: "", reflect: "" };
interface Start { memo: Memo; parts: Part[]; total: typeof total; /** 前の版の保存にはない */ sheet?: Sheet }
const graded = (list: Part[], t: typeof total, memo: Sheet): Part[] => withSheet(list, { facts: `${list.length}章まで遊んで、クイズ${t.quiz}問のうち${t.ok}問は最初の答えで正解`, memo });
const state = (): Start => structuredClone({ memo: dump(), parts, total, sheet });
const row = (h: Mood, others: string[]): string =>
  [["44 0 216 330", hero(h)], ...others.map((o) => ["0 0 300 335", o])].map(([b, s]) => `<svg viewBox="${b}" aria-hidden="true">${s}</svg>`).join("");

/** 続けて次の章へ行くなら true */
function result(i: number, found: number): Promise<boolean> {
  wake();
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${row("happy", [pachi, ...c.who].map((f) => f("happy")))}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<div class="think"><label for="why"></label><textarea id="why" maxlength="300"></textarea><p>${canSave ? "記録は、このブラウザに残ります。ほかの人も使うパソコンでは、提出したあと、「メニュー」の「記録を消す」で消そう。" : "記録は、この画面を閉じると消えます。その前に、「メニュー」の「つづきを保存」を押そう。"}</p><button class="big sub rec">記録を見る・提出する</button></div><button class="big next">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button>${next ? `<button class="big sub quit">今日はここまで</button>` : ""}</div>`;
  rich($(".score", e), `クイズ 一発正解 **${n} / ${c.quizzes.length}**　寄り道の発見 **${found} / 2**`);
  $("ul", e).replaceChildren(...c.facts.map((f) => { const li = document.createElement("li"); rich(li, f); return li; }));
  if (!next) rich($(".nextc", e), `**おしまい。** 遊んだ章の合計：クイズ一発正解 **${total.ok} / ${total.quiz}**　寄り道 **${total.found} / ${total.extra}**`);
  const part: Part = { title: `${i + 1}章 ${c.name}`, score: `クイズ 一発正解 ${n} / ${c.quizzes.length}　寄り道の発見 ${found} / 2`, items: c.quizzes.flatMap((q) => wrong.get(q) ?? []), ask: c.ask, text: getDraft() };
  parts.push(part);
  $(".think label", e).textContent = `ふり返り：${c.ask}`;
  const why = $<HTMLTextAreaElement>("#why", e);
  why.value = part.text;
  // 書いたものは、書くたびに保存する。記録の画面では、前の章の分も直せる
  const keepText = (): void => {
    setDraft(part.text);
    editStart<Start>((s) => { s.sheet = { ...sheet }; s.parts.forEach((p, k) => { p.text = parts[k]!.text; }); });
  };
  why.oninput = () => { part.text = why.value; keepText(); };
  $<HTMLButtonElement>(".rec", e).onclick = () => openRecord(document.title, game.me === "ななし" ? "" : game.me, graded(parts, total, sheet), () => { why.value = part.text; keepText(); });
  e.hidden = false;
  e.scrollTop = 0;
  void fade(false);
  return new Promise((r) => {
    const b = $<HTMLButtonElement>(".next", e), quit = e.querySelector<HTMLButtonElement>(".quit");
    const go = async (on: boolean): Promise<void> => {
      b.onclick = null;
      if (quit) quit.onclick = null;
      await fade(true);
      e.hidden = true;
      r(on);
    };
    b.focus({ preventScroll: true });
    b.onclick = () => void go(true);
    if (quit) quit.onclick = () => void go(false);
  });
}

/** saved があれば、その続きから */
async function play(from: number, saved?: Save<Start>): Promise<void> {
  await fade(true);
  $("#title").hidden = true;
  if (saved) {
    const s = structuredClone(saved.start);
    restore(s.memo);
    parts = s.parts;
    Object.assign(total, s.total);
    sheet = { pick: "", reflect: "", ...s.sheet };
  }
  for (let i = from; i < CH.length; i++) {
    begin(i, state(), i === from ? saved : undefined);
    const seen = new Set<string>();
    await CH[i]!.run(seen);
    const more = await result(i, seen.size);
    // 次の章のはじめ（最後の章なら、終わった記録）を保存しておく
    if (!more || i === CH.length - 1) { begin(i + 1, state()); break; }
  }
  // 再読み込みはプレビューの枠で止められることがあるので、記録だけ消してタイトルに戻す
  rest();
  reset();
  dotLook.level = 0;
  pick.hidden = true;
  door();
  $("#title").hidden = false;
  await fade(false);
}
function reset(): void {
  restore({ me: "ななし", first: [], wrong: [], missed: [] });
  parts = [];
  sheet = { pick: "", reflect: "" };
  Object.assign(total, { ok: 0, quiz: 0, found: 0, extra: 0 });
}

// ---- タイトル ----
$("#titleArt").innerHTML = row("happy", [pachi("happy"), dot("happy"), hokorin("normal")]);
setup({ game: "digital", yomi: YOMI, onWake: snapCamera, sound: () => { setSound(!soundOn); return soundOn; } });
/** タイトルのボタン。保存したつづきや記録があるときだけ、専用のボタンを出す */
function door(): void {
  const s = lastSave<Start>(), done = !!s && s.ch >= CH.length, again = $<HTMLButtonElement>("#resume");
  $("#menu").hidden = false;
  $("#saved").hidden = again.hidden = !s;
  $("#start").classList.toggle("sub", !!s);
  if (!s) return;
  const me = s.start.memo.me === "ななし" ? "" : `・${s.start.memo.me}`;
  again.textContent = done ? "記録を見る" : `つづきから（${s.ch + 1}章${me}）`;
  again.onclick = () => (done ? openRecord(document.title, s.start.memo.me === "ななし" ? "" : s.start.memo.me, graded(s.start.parts, s.start.total, (s.start.sheet ??= { pick: "", reflect: "" })), () => store(s)) : void play(s.ch, s));
}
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
door();
save();
