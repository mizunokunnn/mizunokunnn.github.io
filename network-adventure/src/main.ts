import { withSheet, type Memo as Sheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { begin, canSave, editStart, getDraft, lastSave, rest, save, setDraft, setup, store, wake, type Save } from "../../shared/story.ts";
import { hero, hokorin, nejimaru, pachi, type Mood } from "./chars.ts";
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

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; ask: string }
const CH: Chapter[] = [
  { name: "荷物乗り場", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["wifi", "split", "order", "addr"],
    ask: "大きなデータを、小さく分けて送るのは、なぜ？",
    facts: ["データは**パケット**という小さなまとまりに分けて送る", "小さく分けると、1本の線を**みんなで使える**", "パケットには**宛先・差出人・番号**などの荷札がつく", "届く順番が入れかわっても、**番号で元に戻せる**"] },
  { name: "ルーターの家", run: chapter2, quizzes: ["router", "ip", "dns"],
    ask: "IPアドレスがあるのに、「chat.example.jp」のような名前も使うのは、なぜ？",
    facts: ["**ルーター**は、家の中（LAN）と外のネットワークをつなぐ", "**IPアドレス**は、ネットワークの中で機械を見分ける番号", "**DNS**は、名前からIPアドレスを調べるしくみ", "1文字ちがいの名前は、**別の場所**。よく確かめる"] },
  { name: "分かれ道の街", run: chapter3, quizzes: ["road", "cut", "bps"],
    ask: "5MBのデータを10Mbpsで送る時間は、5÷10では求められない。なぜ？",
    facts: ["たくさんのルーターが、**次の行き先**を選んでパケットを運ぶ", "パケットごとに、**ちがう道**を通ることもある", "道が切れても、**回り道**ができる", "**1バイトは8ビット**。時間は、データ量÷通信速度"] },
  { name: "海の底の道", run: chapter4, quizzes: ["sea", "resend", "copy"],
    ask: "パケットに番号をつけておくと、どんなときに役立つ？",
    facts: ["外国との通信のほとんどは、**海底ケーブル**を通る", "**光ファイバー**の中を、光の点滅でデータが進む", "届かないパケットは、**番号を伝えて送り直してもらう**", "通話のように、送り直しより**速さ**を大切にする通信もある"] },
  { name: "サーバーの城", run: chapter5, quizzes: ["server", "keys", "https"],
    ask: "「https」で始まるサイトでも、安全とは言い切れないのは、なぜ？",
    facts: ["お願いするのが**クライアント**、応えるのが**サーバー**", "**暗号化**すると、途中でのぞかれても読めない", "鍵を使って元に戻すことを、**復号**という", "**https**でも、相手が本物かどうかは自分で確かめる"] },
  { name: "ソラのスマホ", run: chapter6, quizzes: ["pass", "cable", "proto", "layer"],
    ask: "会社のちがう機械どうしでも通信できるのは、なぜ？",
    facts: ["**Wi-Fi**は、ルーターと機械を電波でつなぐ", "電波は、**部屋の真ん中の高い所**から届きやすい", "Wi-Fiのパスワードは、**人に見せない**", "機械どうしの約束ごとを、**プロトコル**という", "**TCP/IP**は、約束を**4つの階層**に分けて、仕事を手分けしている"] },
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
const quartet = (h: Mood, p: Mood, n: Mood, k: Mood): string =>
  [["44 0 216 330", hero(h)], ["0 0 300 335", pachi(p)], ["0 0 300 335", nejimaru(n)], ["0 0 300 335", hokorin(k)]].map(([b, s]) => `<svg viewBox="${b}" aria-hidden="true">${s}</svg>`).join("");

/** 続けて次の章へ行くなら true */
function result(i: number, found: number): Promise<boolean> {
  wake();
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${quartet("happy", "happy", "happy", "happy")}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<div class="think"><label for="why"></label><textarea id="why" maxlength="300"></textarea><p>${canSave ? "記録は、このブラウザに残ります。ほかの人も使うパソコンでは、提出したあと、「メニュー」の「記録を消す」で消そう。" : "記録は、この画面を閉じると消えます。その前に、「メニュー」の「つづきを保存」を押そう。"}</p><button class="big sub rec">記録を見る・提出する</button></div><button class="big next">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button>${next ? `<button class="big sub quit">今日はここまで</button>` : ""}</div>`;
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
$("#titleArt").innerHTML = quartet("happy", "proud", "normal", "normal");
setup({ game: "network", yomi: YOMI, onWake: snapCamera, sound: () => { setSound(!soundOn); return soundOn; } });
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
