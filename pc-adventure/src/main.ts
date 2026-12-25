import { withSheet, type Memo as Sheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { begin, canSave, editStart, getDraft, lastSave, rest, save, setDraft, setup, store, wake, type Save } from "../../shared/story.ts";
import { hero, pachi } from "./chars.ts";
import { chapter1, prologue } from "./ch1.ts";
import { chapter2 } from "./ch2.ts";
import { chapter3 } from "./ch3.ts";
import { chapter4 } from "./ch4.ts";
import { chapter5 } from "./ch5.ts";
import { dump, first, game, restore, wrong, type Memo } from "./quiz.ts";
import { setSound, soundOn } from "./sound.ts";
import { $, fade, rich, snapCamera } from "./ui.ts";
import { YOMI } from "./yomi.ts";

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; ask: string }
const CH: Chapter[] = [
  { name: "キーボード", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["input", "wires", "bits", "mouse"],
    ask: "少ない線でも、たくさんのキーを見分けられるのは、なぜ？",
    facts: ["キーボードやマウスは、パソコンに伝える係の**入力装置**", "キーを押すと回路がつながり、**電気が流れて**合図になる", "縦と横の線の**組み合わせ**で、少ない線でもキーを見分けられる", "ケーブルを通るのは文字の形ではなく、**0と1の並び**"] },
  { name: "メモリの町", run: chapter2, quizzes: ["addr", "bytes", "forget"],
    ask: "文字を、決めておいた番号で表すのは、なぜ？",
    facts: ["文字には1つずつ番号があり、**文字コード**という。Aは65番", "メモリには**番地（アドレス）**があり、番地を使って読み書きする", "メモリは作業中のデータを広げる**机**。広いほどたくさん広げられる", "メモリの中身は、**電源を切ると消える**"] },
  { name: "CPU工場", run: chapter3, quizzes: ["think", "clock", "cpu", "err", "os"],
    ask: "CPUは「自分で考えている」と言える？ 理由も書こう。",
    facts: ["CPUは命令を**取り出す、読みとく、実行する**のくり返し", "**制御装置**が指示を出し、**演算装置**が計算や判断をする", "CPUは**クロック**という合図に合わせて動く。3GHzなら**1秒に30億回**", "CPUは自分で考えず、**命令のとおり**に動く", "小数は0と1でぴったり表せないことがあり、小さな**誤差**が出る", "**OS**は、アプリの頼みを聞いて、CPUやメモリ、ストレージの使い方をとりしきる"] },
  { name: "ストレージ図書館", run: chapter4, quizzes: ["save", "ssd", "name"],
    ask: "保存する前に電源が切れると、書いた文章が消えるのは、なぜ？",
    facts: ["ストレージの中身は、**電源を切っても残る**", "**保存**とは、メモリの中身をストレージに書きこむこと", "使うときは、ストレージからメモリへ**読みこむ**", "**フォルダ**で分け、中身のわかる**ファイル名**をつけると探しやすい"] },
  { name: "画面の舞台", run: chapter5, quizzes: ["mix", "pixel", "out"],
    ask: "赤・緑・青の3つの光だけで、画面にいろいろな色を出せるのは、なぜ？",
    facts: ["画面は、小さな光の点、**画素（ピクセル）**の集まり", "色は**赤・緑・青**の光を混ぜて作る。全部混ぜると白", "ディスプレイ、プリンター、スピーカーは**出力装置**", "入力、記憶、制御、演算、出力で**五大装置**"] },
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
const duo = (m: "happy" | "proud"): string => `<svg viewBox="0 0 300 335" aria-hidden="true">${pachi(m)}</svg><svg viewBox="44 0 216 330" aria-hidden="true">${hero("happy")}</svg>`;

/** 続けて次の章へ行くなら true */
function result(i: number, found: number): Promise<boolean> {
  wake();
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${duo("happy")}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<div class="think"><label for="why"></label><textarea id="why" maxlength="300"></textarea><p>${canSave ? "記録は、このブラウザに残ります。ほかの人も使うパソコンでは、提出したあと、「メニュー」の「記録を消す」で消そう。" : "記録は、この画面を閉じると消えます。その前に、「メニュー」の「つづきを保存」を押そう。"}</p><button class="big sub rec">記録を見る・提出する</button></div><button class="big next">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button>${next ? `<button class="big sub quit">今日はここまで</button>` : ""}</div>`;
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
$("#titleArt").innerHTML = duo("proud");
setup({ game: "pc", yomi: YOMI, onWake: snapCamera, sound: () => { setSound(!soundOn); return soundOn; } });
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
