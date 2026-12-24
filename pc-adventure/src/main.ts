import { openRecord, type Part } from "../../shared/record.ts";
import { hero, pachi } from "./chars.ts";
import { chapter1, prologue } from "./ch1.ts";
import { chapter2 } from "./ch2.ts";
import { chapter3 } from "./ch3.ts";
import { chapter4 } from "./ch4.ts";
import { chapter5 } from "./ch5.ts";
import { first, game, wrong } from "./quiz.ts";
import { setSound, soundOn } from "./sound.ts";
import { $, fade, rich } from "./ui.ts";

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; ask: string }
const CH: Chapter[] = [
  { name: "キーボード", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["input", "wires", "bits", "mouse"],
    ask: "少ない線でも、たくさんのキーを見分けられるのは、なぜ？",
    facts: ["キーボードやマウスは、パソコンに伝える係の**入力装置**", "キーを押すと回路がつながり、**電気が流れて**合図になる", "縦と横の線の**組み合わせ**で、少ない線でもキーを見分けられる", "ケーブルを通るのは文字の形ではなく、**0と1の並び**"] },
  { name: "メモリの町", run: chapter2, quizzes: ["addr", "bytes", "forget"],
    ask: "文字を、決めておいた番号で表すのは、なぜ？",
    facts: ["文字には1つずつ番号があり、**文字コード**という。Aは65番", "メモリには**番地（アドレス）**があり、番地を使って読み書きする", "メモリは作業中のデータを広げる**机**。広いほどたくさん広げられる", "メモリの中身は、**電源を切ると消える**"] },
  { name: "CPU工場", run: chapter3, quizzes: ["think", "clock", "cpu"],
    ask: "CPUは「自分で考えている」と言える？ 理由も書こう。",
    facts: ["CPUは命令を**取り出す、読みとく、実行する**のくり返し", "**制御装置**が指示を出し、**演算装置**が計算や判断をする", "CPUは**クロック**という合図に合わせて動く。3GHzなら**1秒に30億回**", "CPUは自分で考えず、**命令のとおり**に動く"] },
  { name: "ストレージ図書館", run: chapter4, quizzes: ["save", "ssd", "name"],
    ask: "保存する前に電源が切れると、書いた文章が消えるのは、なぜ？",
    facts: ["ストレージの中身は、**電源を切っても残る**", "**保存**とは、メモリの中身をストレージに書きこむこと", "使うときは、ストレージからメモリへ**読みこむ**", "**フォルダ**で分け、中身のわかる**ファイル名**をつけると探しやすい"] },
  { name: "画面の舞台", run: chapter5, quizzes: ["mix", "pixel", "out"],
    ask: "赤・緑・青の3つの光だけで、画面にいろいろな色を出せるのは、なぜ？",
    facts: ["画面は、小さな光の点**画素（ピクセル）**の集まり", "色は**赤・緑・青**の光を混ぜて作る。全部混ぜると白", "ディスプレイ、プリンター、スピーカーは**出力装置**", "入力、記憶、制御、演算、出力で**五大装置**"] },
];
/** 遊んだ章の記録。タイトルに戻ると消える */
let parts: Part[] = [];
const total = { ok: 0, quiz: 0, found: 0, extra: 0 };
const duo = (m: "happy" | "proud"): string => `<svg viewBox="0 0 300 335" aria-hidden="true">${pachi(m)}</svg><svg viewBox="44 0 216 330" aria-hidden="true">${hero("happy")}</svg>`;

function result(i: number, found: number): Promise<void> {
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${duo("happy")}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<div class="think"><label for="why"></label><textarea id="why" maxlength="300"></textarea><p>記録は、タイトルに戻ると消えます。提出する人は、その前に保存しよう。</p><button class="big sub rec">記録を見る・提出する</button></div><button class="big next">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button></div>`;
  rich($(".score", e), `クイズ 一発正解 **${n} / ${c.quizzes.length}**　寄り道の発見 **${found} / 2**`);
  $("ul", e).replaceChildren(...c.facts.map((f) => { const li = document.createElement("li"); rich(li, f); return li; }));
  if (!next) rich($(".nextc", e), `**おしまい。** 遊んだ章の合計：クイズ一発正解 **${total.ok} / ${total.quiz}**　寄り道 **${total.found} / ${total.extra}**`);
  const part: Part = { title: `${i + 1}章 ${c.name}`, score: `クイズ 一発正解 ${n} / ${c.quizzes.length}　寄り道の発見 ${found} / 2`, items: c.quizzes.flatMap((q) => wrong.get(q) ?? []), ask: c.ask, text: "" };
  parts.push(part);
  $(".think label", e).textContent = `ふり返り：${c.ask}`;
  const why = $<HTMLTextAreaElement>("#why", e);
  why.oninput = () => { part.text = why.value; };
  $<HTMLButtonElement>(".rec", e).onclick = () => openRecord(document.title, game.me === "ななし" ? "" : game.me, parts, () => { why.value = part.text; });
  e.hidden = false;
  e.scrollTop = 0;
  void fade(false);
  return new Promise((r) => {
    const b = $<HTMLButtonElement>(".next", e);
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
  wrong.clear();
  parts = [];
  Object.assign(total, { ok: 0, quiz: 0, found: 0, extra: 0 });
  game.me = "ななし";
  pick.hidden = true;
  $("#menu").hidden = false;
  $("#title").hidden = false;
  await fade(false);
}

// ---- タイトル ----
$("#titleArt").innerHTML = duo("proud");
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
