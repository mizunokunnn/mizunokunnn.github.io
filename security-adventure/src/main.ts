import { openRecord, type Part } from "../../shared/record.ts";
import { foru, hero, himi, hokorin, jo, kabe, kou, maneru, nejimaru, nise, pachi, posumi, shimau, waku, type Mood } from "./chars.ts";
import { chapter1, prologue } from "./ch1.ts";
import { chapter2 } from "./ch2.ts";
import { chapter3 } from "./ch3.ts";
import { chapter4 } from "./ch4.ts";
import { chapter5 } from "./ch5.ts";
import { chapter6 } from "./ch6.ts";
import { first, game, wrong } from "./quiz.ts";
import { setSound, soundOn } from "./sound.ts";
import { $, fade, rich } from "./ui.ts";

interface Chapter { name: string; run: (seen: Set<string>) => Promise<void>; quizzes: string[]; facts: string[]; ask: string; /** 結果の画面に並ぶ、この章の仲間 */ who: ((m?: Mood) => string)[] }
const CH: Chapter[] = [
  { name: "お便り広場", run: async (s) => { await prologue(); await chapter1(s); }, quizzes: ["hurry", "check", "tell", "wall"],
    ask: "にせのメールは、見た目だけでは見分けきれない。なぜ？",
    facts: ["にせのメールやサイトで情報を盗むことを、**フィッシング**という", "**急がせる・入力させる**お便りは、いったん止まって考える", "確かめるときは、届いたリンクではなく**自分の知っている道**から", "**ファイアウォール**は、外から来る通信を見張って、許可していないものを止める", "だまされたと思ったら、**すぐ大人に相談**する"], who: [posumi, kabe] },
  { name: "合言葉の関所", run: chapter2, quizzes: ["reuse", "two", "guest"], who: [jo],
    ask: "合言葉（パスワード）の使い回しが危ないのは、なぜ？",
    facts: ["合言葉は**長く、当てにくく、使い回さない**", "本人かどうか確かめることを、**認証**という", "**知っていること・持っている物・自分の体**のうち、ちがう2つを使うのが**二要素認証**", "だれがどこまで使えるかを決めるのが、**アクセス権**"] },
  { name: "かぜひき村", run: chapter3, quizzes: ["trojan", "silent", "update"], who: [nejimaru, foru, waku],
    ask: "困っていなくても、更新を早くしたほうがよいのは、なぜ？",
    facts: ["悪さをするプログラムを、まとめて**マルウェア**という", "感染したら、まず**ネットワークから切り離し**、大人に知らせる", "ソフトの弱点を、**ぜい弱性**（セキュリティホール）という", "**更新**は、弱点の穴をふさぐ。早めに、何度でも"] },
  { name: "凍った図書館", run: chapter4, quizzes: ["pay", "ransom", "backup"], who: [nejimaru, hokorin, shimau],
    ask: "バックアップを、元のデータと離して置くのは、なぜ？",
    facts: ["データを使えなくして、お金を要求するのが**ランサムウェア**", "お金を払っても、**元に戻るとは限らない**", "**バックアップ**は、元と離した場所に、こまめに取る", "**知っているだけ**では、本人の証拠にならない"] },
  { name: "2つの鍵の工房", run: chapter5, quizzes: ["pub", "sign", "cert"], who: [nejimaru, hokorin, kou, himi],
    ask: "公開鍵を、みんなに配っても平気なのは、なぜ？",
    facts: ["**公開鍵暗号**は、閉める鍵と開ける鍵が別々", "公開鍵は配ってよい。**秘密鍵は、だれにも渡さない**", "**デジタル署名**は秘密鍵で作り、公開鍵で確かめる", "署名で、**本人が書いたこと**と**書きかえがないこと**がわかる", "公開鍵の持ち主を保証するのが、**電子証明書**"] },
  { name: "ふたりのパチ", run: chapter6, quizzes: ["avail", "law"], who: [nejimaru, hokorin, kabe, maneru],
    ask: "前の手紙の署名を見せられても、本物のパチだと決められなかったのは、なぜ？",
    facts: ["**機密性**：許された人だけが見られる", "**完全性**：勝手に書きかえられていない", "**可用性**：使いたいときに使える", "人の合言葉で勝手に入ることは、**法律で禁止**されている", "1つの守りに頼らず、**いくつも重ねる**"] },
];
/** 遊んだ章の記録。タイトルに戻ると消える */
let parts: Part[] = [];
const total = { ok: 0, quiz: 0, found: 0, extra: 0 };
const row = (h: Mood, others: string[]): string =>
  [["44 0 216 330", hero(h)], ...others.map((o) => ["0 0 300 335", o])].map(([b, s]) => `<svg viewBox="${b}" aria-hidden="true">${s}</svg>`).join("");

function result(i: number, found: number): Promise<void> {
  const c = CH[i]!, n = c.quizzes.filter((q) => first.get(q)).length, next = CH[i + 1], e = $("#end");
  total.ok += n; total.quiz += c.quizzes.length; total.found += found; total.extra += 2;
  e.innerHTML = `<div class="sheet"><p class="chap">${i + 1}章 ${c.name}</p><h1>クリア！</h1><div class="duo">${row("happy", [pachi, ...c.who].map((f) => f("happy")))}</div><p class="score"></p><h2>この章でわかったこと</h2><ul></ul>${next ? "" : `<p class="nextc"></p>`}<div class="think"><label for="why"></label><textarea id="why" maxlength="300"></textarea><p>記録は、タイトルに戻ると消えます。提出する人は、その前に保存しよう。</p><button class="big sub rec">記録を見る・提出する</button></div><button class="big next">${next ? `${i + 2}章 ${next.name}へ` : "タイトルに戻る"}</button></div>`;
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
$("#titleArt").innerHTML = row("surprise", [pachi("surprise"), nise("proud")]);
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
