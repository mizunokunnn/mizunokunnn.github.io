/** クイズと、章をまたいで持ち歩く記録（ブラウザには保存しない） */
import { plain, type Item } from "../../shared/record.ts";
import type { Mood } from "./chars.ts";
import { sfx } from "./sound.ts";
import { choose, heroA, mood, say } from "./ui.ts";

export const game = { me: "ななし" };
interface Quiz { q: string; opts: string[]; a: number; ok: string; ng: string; mood: Mood; after?: Mood }
const YN = ["ほんま！", "うそやろ！"];
const QUIZ: Record<string, Quiz> = {
  input: { q: "キーボードはな、文字を**画面に映す**係の機械なんやで。", opts: YN, a: 1, mood: "proud",
    ok: "……ばれたか。映すのはディスプレイの仕事や。", ng: "あ、ごめん、今のうそや。映すのはディスプレイの仕事。" },
  wires: { q: "キー100個に1本ずつ線を引いたら、100本いるやろ。縦10本×横10本の碁盤の目にしたら、**線は全部で何本**や？", opts: ["10本", "20本", "100本"], a: 1, mood: "think",
    ok: "せやな、10＋10で20本。100個のキーが見分けられて、線は5分の1や。", ng: "縦が10本、横が10本やから、足して20本やな。それで100個の交差点ができる。" },
  bits: { q: "つまりこの先のケーブルには、**「A」の形をした電気**が流れとるわけやな。", opts: YN, a: 1, mood: "proud",
    ok: "うっ。流れとるのは形やなくて、オンとオフ、つまり0と1の並びやな。", ng: "ちゃうねん、オレも今気づいた。流れとるのは0と1の並びで、「A」の形はしてへん。" },
  mouse: { q: "マウスもマイクも、キーボードと同じ**入力装置**の仲間なんやで。", opts: YN, a: 0, mood: "proud",
    after: "happy", ok: "せやろ！ たまにはほんまのことも言うねん。", ng: "疑いすぎや！ これはほんま。どれも、外のことをパソコンに伝える装置やからな。" },
  // 2章
  bytes: { q: "メモリが広いほど、いっぺんに**たくさんの作業**を広げられるんやで。机が広いのと同じや。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ 机が広かったら、教科書もノートも一緒に出しとけるもんな。", ng: "これはほんまやって！ 広い机には、教科書もノートも一緒に出しとけるやろ。" },
  addr: { q: "この町で、どこに何をしまったか見分けるのに使うんは、どれや？", opts: ["屋根の色", "番地", "家の大きさ"], a: 1, mood: "think", after: "happy",
    ok: "そうそう、番地。正式には**アドレス**っていうらしいで。", ng: "番地や。正式には**アドレス**。さっきの荷物も、番地で運んだやろ。" },
  forget: { q: "ほんで、この町は**電源が切れても**、ずーっと全部覚えとるんやろ？", opts: YN, a: 1, mood: "happy", after: "sad",
    ok: "……うそ、なん？", ng: "せやんな！ ……え、バンチさん、なんで黙っとるん？" },
  // 3章
  think: { q: "CPUはな、**自分で考えて**、好きな仕事を選んどるんやで。", opts: YN, a: 1, mood: "proud",
    ok: "ばれたか。メモリから届いた命令を、順番にやっとるだけやな。", ng: "うそでした！ 届いた命令を順番にやっとるだけで、好き嫌いはないねん。" },
  clock: { q: "カチコが合わせとる時計は「3GHz」やって。**1秒に何回**の合図やと思う？", opts: ["3千回", "300万回", "30億回"], a: 2, mood: "think",
    ok: "30億！？ そら、せっかちにもなるわ。", ng: "正解は30億回やって。G（ギガ）は10億のことやねん。" },
  cpu: { q: "指示を出す**制御装置**と、計算する**演算装置**。合わせて「CPU」や。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "よっしゃ、今回はほんまのことが言えた！", ng: "ほんまやって！ 制御と演算、2つ合わせてCPUやねん。" },
  // 4章
  save: { q: "「保存する」いうんは、**メモリの町に置いとく**ことやろ？", opts: YN, a: 1, mood: "proud",
    ok: "……せやった。町に置いただけやと、電源が切れたら消えるんやった。", ng: "あかん、うそや。町に置いただけやと消える。この図書館にしまうのが保存や。" },
  name: { q: "あとで探しやすいファイル名は、どれやと思う？", opts: ["あああ", "最新の最新", "1223_情報レポート"], a: 2, mood: "think", after: "happy",
    ok: "日付と中身が入っとるから、開かんでもわかるな。", ng: "日付と中身が入った「1223_情報レポート」やな。開かんでも中身がわかる。" },
  ssd: { q: "スマホで撮った写真が、電源を切っても残っとるんは、**ストレージにしまってある**からや。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ スマホの中にも、この図書館があるっちゅうことや。", ng: "これはほんま！ スマホの中にも、こんな図書館があるねん。" },
  // 5章
  out: { q: "プリンターとスピーカーは、ディスプレイと同じ**出力装置**の仲間やで。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ 紙でも音でも、人間に伝えとるもんな。", ng: "ほんまやって。紙でも音でも、人間に伝える装置は出力や。" },
  mix: { q: "赤と緑と青の光を**全部混ぜたら、黒**になるんやで。絵の具と一緒や。", opts: YN, a: 1, mood: "proud",
    ok: "まぶしっ！ 光は混ぜるほど明るなって、白になるんやな。", ng: "うそでした。黒に近づくんは絵の具。光は混ぜるほど明るなって、白になる。" },
  pixel: { q: "画面をつくっとる、小さい光の点。なんて呼ぶ？", opts: ["バイト", "画素（ピクセル）", "アドレス"], a: 1, mood: "think", after: "happy",
    ok: "正解！ 画素の数が多いほど、絵が細かくなるで。", ng: "画素、またの名をピクセルや。数が多いほど、絵が細かくなるで。" },
};
export const first = new Map<string, boolean>();
/** まちがえた問題の、最初の答え。記録の画面で使う */
export const wrong = new Map<string, Item>();
let missed: string[] = [];

export async function quiz(id: string): Promise<void> {
  const q = QUIZ[id]!;
  document.body.classList.add("quiz");
  const pick = await choose("パチ", q.q, q.opts, q.mood);
  document.body.classList.remove("quiz");
  const good = pick === q.a;
  if (!first.has(id)) {
    first.set(id, good);
    if (!good) wrong.set(id, { q: plain(q.q), mine: q.opts[pick]!, right: q.opts[q.a]! });
  } else if (good && wrong.has(id)) wrong.get(id)!.again = true;
  missed = missed.filter((m) => m !== id);
  if (!good) missed.push(id);
  sfx(good ? "ok" : "ng");
  mood(heroA, good ? "happy" : "surprise");
  await say("パチ", good ? q.ok : q.ng, good ? (q.after ?? "surprise") : "think");
  mood(heroA, "normal");
}

export async function retryMissed(): Promise<void> {
  if (!missed.length) return;
  await say("パチ", "なあ、さっきまちがえたやつ、もう一回いこか。今度はいけるやろ。", "normal");
  for (const id of [...missed]) await quiz(id);
  missed = [];
}
