/** クイズと、章をまたいで持ち歩く記録（ブラウザには保存しない） */
import { plain, type Item } from "../../shared/record.ts";
import type { Mood } from "./chars.ts";
import { sfx } from "./sound.ts";
import { choose, heroA, mood, say } from "./ui.ts";

export const game = { me: "ななし" };
/** だれのせりふでもない、語りの文 */
export const tell = (t: string): Promise<void> => say("", t);
interface Quiz { q: string; opts: string[]; a: number; ok: string; ng: string; mood: Mood; after?: Mood }
const YN = ["ほんま！", "うそやろ！"];
const QUIZ: Record<string, Quiz> = {
  hurry: { q: "「至急！」って書いてあったら、ほんまに急ぎなんやから、**すぐ押すんが正解**やろ？", opts: YN, a: 1, mood: "proud",
    ok: "……せやな。急がせるやつほど、**いったん止まって**考えるんがええな。", ng: "うそやで。急がせるんは、考える時間をうばうため。そんなときほど、**いったん止まる**んや。" },
  check: { q: "ほな、本物かどうか確かめたいとき、**どうするんがええ**？", opts: ["届いたメールに返信して聞く", "メールのボタンを押して見てみる", "いつものアプリや、公式サイトを自分で開く"], a: 2, mood: "think", after: "happy",
    ok: "せや！ 届いたもんは使わんと、**自分の知っとる道**から確かめるんやな。", ng: "それやと、相手が悪者やったら、悪者に聞くことになる。**いつものアプリや公式サイト**を、自分で開くんや。" },
  tell: { q: "もしだまされて入力してもうたら、はずかしいし、**だまっとくんが一番**や。", opts: YN, a: 1, mood: "sad", after: "happy",
    ok: "せやな！ **すぐ言うたら**、パスワードを変えたり、被害を止めたりできる。", ng: "あかんで！ **すぐ大人に相談**や。早いほど、パスワードを変えたりして被害を止められる。" },
  wall: { q: "**ファイアウォール**があったら、悪いもんは**ぜったい入ってこられへん**。安心して昼寝できるわ。", opts: YN, a: 1, mood: "proud",
    ok: "……現に1人、入られとるもんな。中の人がだまされて通してまうと、壁だけでは防げへん。", ng: "うそやねん。中の人がだまされて通してまうと、壁だけでは防げへん。**いくつもの守りを重ねる**んが大事や。" },
  // 2章
  reuse: { q: "ええ合言葉ができたら、**どこのサイトでも同じのを使う**んがええで。覚えやすいしな。", opts: YN, a: 1, mood: "proud",
    ok: "……1か所でもれたら、全部のカギが開いてまうもんな。", ng: "うそやで。1か所でもれたら、**全部開けられてまう**。サイトごとに変えるんや。" },
  two: { q: "「合言葉」と「好きな食べ物」、2つ聞いとるから、これで**二要素認証**やな！", opts: YN, a: 1, mood: "proud",
    ok: "うっ。どっちも「知っとること」やから、**種類は1つ**だけやな。", ng: "引っかかった！ どっちも「知っとること」や。**ちがう種類**を2つ組み合わせんとあかん。" },
  guest: { q: "お客さんに渡すんは、**どの部屋でも入れる札**がええよな。親切やし。", opts: YN, a: 1, mood: "happy",
    ok: "せやな。**必要な所だけ**入れるようにするんが、ほんまの親切や。", ng: "うそやねん。もし札を盗まれたら、全部見られてまう。**必要な所だけ**にしとくんや。" },
  // 3章
  trojan: { q: "便利で無料のアプリなら、**中身も安全**や。なんぼ入れてもタダやで！", opts: YN, a: 1, mood: "happy",
    ok: "……便利なふりして、中に悪いもんが隠れとることもあるんやな。", ng: "うそやで。便利なふりをした、**トロイの木馬**かもしれん。公式の店で、作った人や評判を確かめてな。" },
  silent: { q: "感染したら、画面が真っ赤になって、**すぐ気づく**もんなんやろ？", opts: YN, a: 1, mood: "think",
    ok: "静かに隠れて、情報を盗むやつもおるんやな。怖いわあ。", ng: "うそやねん。**気づかれんように、静かに**情報を盗むやつもおる。せやから、普段から調べとくんや。" },
  update: { q: "「更新してください」が出たけど、ちゃんと動いとるし、**ずっとあとまわし**でええよな。", opts: YN, a: 1, mood: "proud",
    ok: "あかんな。動いとっても、**穴は開いたまま**やもんな。", ng: "あかんで！ 見た目は動いとっても、**弱点の穴は開いたまま**や。更新は早めにな。" },
  // 4章
  pay: { q: "お金を払ったら、**ぜったい元に戻してくれる**んやろ？ ほな、払ってまおか。", opts: YN, a: 1, mood: "sad",
    ok: "……相手は悪者や。約束を守るとは限らんわな。", ng: "うそやで。払っても**戻るとは限らん**し、悪者をもうけさせるだけや。まず大人や警察に相談や。" },
  ransom: { q: "大事なデータを使えんようにして、お金を要求する悪いプログラム。なんて呼ぶ？", opts: ["ランサムウェア", "ファイアウォール", "バックアップ"], a: 0, mood: "think", after: "happy",
    ok: "正解！ **ランサム**は「身代金」って意味や。", ng: "**ランサムウェア**や。ランサムは「身代金」って意味。バックアップは、控えのことやで。" },
  backup: { q: "ほな、控えを取っとくとき、**一番大事なん**はどれや？", opts: ["かっこいい名前をつける", "元と離して置いておく", "一度だけ取って安心する"], a: 1, mood: "think", after: "happy",
    ok: "せや！ 元がやられても、**いっしょにやられへん所**に置いとくんやな。", ng: "**元と離して置く**、や。いっしょに置いたら、いっしょに凍ってまう。取るんも、1回きりやのうて、こまめにな。" },
  // 5章
  pub: { q: "**公開鍵**は大事な鍵やから、**だれにも見せたらあかん**のやで。", opts: YN, a: 1, mood: "proud",
    ok: "名前のとおり、公開してええ鍵やったな。隠すんは**秘密鍵**のほうや。", ng: "うそやで。公開鍵は**配ってええ鍵**。隠しとくんは、**秘密鍵**のほうや。" },
  sign: { q: "デジタル署名を**作る**ときに使うんは、どの鍵や？", opts: ["自分の秘密鍵", "自分の公開鍵", "相手の公開鍵"], a: 0, mood: "think", after: "happy",
    ok: "せや！ **本人しか持ってへん鍵**やから、本人の証拠になるんやな。", ng: "**自分の秘密鍵**や。本人しか持ってへんから、証拠になる。確かめるときに使うんが、公開鍵やな。" },
  cert: { q: "公開鍵が、ほんまに**その人のもん**やって保証するんが、**電子証明書**なんやで。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ 信頼できる**認証局**が、確かめて出してくれるんや。", ng: "これはほんま！ 信頼できる**認証局**が「この鍵は本人のです」って保証してくれるんや。" },
  // 6章
  avail: { q: "ほかの人に見られへんように、パソコンを海に沈めといたら、**情報は完ぺきに守れとる**よな！", opts: YN, a: 1, mood: "proud",
    ok: "……自分も使われへんもんな。**使いたいときに使える**のも、守るうちや。", ng: "うそやで。自分も使われへんかったら困るやろ。**使いたいときに使える**、可用性も大事なんや。" },
  law: { q: "友だちの合言葉を、いたずらで使って入るだけなら、**悪いことにはならへん**よな。", opts: YN, a: 1, mood: "think",
    ok: "せやな。**不正アクセス禁止法**っちゅう法律で、禁止されとる。", ng: "あかんで！ いたずらでも、人の合言葉で勝手に入るんは、**不正アクセス禁止法**で禁止されとる。" },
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
