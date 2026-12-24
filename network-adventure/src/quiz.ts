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
  wifi: { q: "ネットワークっちゅうのはな、**Wi-Fiのこと**や。同じ意味やで。", opts: YN, a: 1, mood: "proud",
    ok: "……ばれたか。Wi-Fiは、電波でつなぐ方法の1つや。線でつないでも、ちゃんとネットワークやで。", ng: "ごめん、うそや。Wi-Fiは電波でつなぐ方法の1つ。線でつないでも、ちゃんとネットワークや。" },
  split: { q: "ほな問題。荷物を小さく分けると、**何がええん**やった？", opts: ["送る量が減る", "1本の線をみんなで使える", "中身がきれいになる"], a: 1, mood: "think", after: "happy",
    ok: "せや！ 大きい荷物が1つで線をふさいでまうのを、防げるんやな。", ng: "おしい。送る量は変わらへん。小さく分けたら、すきまに他の人の荷物が入れる。せやから、1本の線をみんなで使えるんや。" },
  order: { q: "荷物は、送った順番どおりに届くとは限らん。けど**番号があるから、元に戻せる**んやで。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ たまにはほんまのことも言うねん。", ng: "疑いすぎや！ これはほんま。順番が入れかわっても、番号を見たら並べ直せる。" },
  addr: { q: "宛先に「ソラ」って**名前を書いといたら、もう届く**わな。楽勝や！", opts: YN, a: 1, mood: "proud",
    ok: "うっ、あかんのか。世界中にソラさん、いっぱいおるもんな。", ng: "……オレもそう思っとったけど、あかんらしい。世界中にソラさん、いっぱいおるもんな。" },
  // 2章
  router: { q: "ルーさんみたいな**ルーター**は、家のネットワークと、外のネットワークを**つなぐ係**なんやで。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ さっき一緒に仕分けしたもんな。", ng: "これはほんま！ 家の中あてと外あてを、さっき一緒に仕分けたやん。" },
  ip: { q: "機械につける「住所」みたいな番号。なんて呼ぶんやっけ？", opts: ["IPアドレス", "メールアドレス", "電話番号"], a: 0, mood: "think", after: "happy",
    ok: "そうそう、**IPアドレス**。IPv4なら、0〜255の数が4つやったな。", ng: "**IPアドレス**や。IPv4なら、0〜255の数を4つ、点で区切るやつ。" },
  dns: { q: "フクロ先生の案内所、**DNS**のお仕事は、どれや？", opts: ["荷物を運ぶ", "名前から番号を調べる", "荷物に鍵をかける"], a: 1, mood: "think", after: "happy",
    ok: "せや！ 人間は名前、機械は番号。間をつないでくれるんやな。", ng: "名前から番号を調べる、が正解や。人間は番号を覚えるんが苦手やからな。" },
  // 3章
  road: { q: "分けた荷物は、かならず**全部同じ道**を通るんやで。はぐれたら困るからな。", opts: YN, a: 1, mood: "proud",
    ok: "うっ。道は荷物ごとに変わってもええんやった。", ng: "うそやねん。荷物ごとに、ちがう道を通ることもあるんや。" },
  cut: { q: "線が1本切れたら、**インターネットは全部止まる**んやろ？ 怖いわあ。", opts: YN, a: 1, mood: "sad", after: "happy",
    ok: "よかった！ あみの目みたいにつながっとるから、回り道できるんやな。", ng: "あ、大丈夫やった。あみの目みたいにつながっとるから、回り道ができるねん。" },
  bps: { q: "「100Mbps」いうんは、1秒に100M**バイト**送れるっちゅう意味やで。", opts: YN, a: 1, mood: "proud",
    ok: "……小さい「b」は**ビット**やった。バイトにするなら、8で割るんやな。", ng: "引っかかった！ bpsの「b」は**ビット**。バイトにするなら、8で割るねん。" },
  // 4章
  sea: { q: "外国との通信はな、ほとんど**人工衛星**を通っとるんやで。かっこええやろ。", opts: YN, a: 1, mood: "proud",
    ok: "……今おる場所が答えやったな。ほとんどは**海底ケーブル**や。", ng: "うそでした！ ほとんどは、今オレらがおる**海底ケーブル**を通っとる。" },
  resend: { q: "4番の荷物だけ届いてへん。どうするんが、ええと思う？", opts: ["全部捨ててあきらめる", "4番だけ送り直す", "4番ぬきで見せる"], a: 1, mood: "think", after: "happy",
    ok: "せやな！ 番号があるから、足りん分だけ頼めるんや。", ng: "4番だけ送り直す、や。番号のおかげで、足りん分だけ頼めるねん。" },
  copy: { q: "もし**同じ番号の荷物が2つ**届いても、片方だけ使えばええんやで。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ 番号が同じなら、中身も同じやからな。", ng: "ほんまやって。番号が同じなら中身も同じ。片方は捨ててええねん。" },
  // 5章
  server: { q: "**サーバー**いうんは、お願いに応えて、データやサービスを渡してくれるコンピューターのことや。", opts: YN, a: 0, mood: "proud", after: "happy",
    ok: "せやろ！ 魚のサバとは関係ない。……殿、すんません。", ng: "これはほんまや！ お願いする側は**クライアント**っていうねん。" },
  keys: { q: "暗号を破られにくくするには、どうするんがええ？", opts: ["鍵の種類をうんと増やす", "字を小さく書く", "鍵を荷物に貼っておく"], a: 0, mood: "think", after: "happy",
    ok: "せやな。種類が多すぎたら、全部試す前に日が暮れるわ。", ng: "鍵の種類を増やす、や。さっきの暗号は、10回も試せば読めてもうたやろ。" },
  https: { q: "「**https**」で始まるサイトやったら、**ぜったい本物で安全**や。何を入力しても平気やで。", opts: YN, a: 1, mood: "proud",
    ok: "あかんな。通る道は守られとっても、**相手が悪者**やったら意味ないわ。", ng: "今のは危ないうそや！ 守られるんは途中の道だけ。**相手が悪者**のこともあるから、アドレスを確かめてな。" },
  // 6章
  cable: { q: "Wi-Fiがあったら、**世界中の線はもういらん**よな。電波で全部飛ばせるし。", opts: YN, a: 1, mood: "proud",
    ok: "……オレら、だいぶ長いこと線の中を旅してきたもんな。", ng: "うそやで。電波で飛ぶんは、家のルーターまで。その先は、ほとんど線の旅や。" },
  proto: { q: "会社がちがう機械どうしでも話が通じるんは、**同じ約束ごと**を守っとるからや。この約束、なんて呼ぶ？", opts: ["パスワード", "プロトコル", "プログラム"], a: 1, mood: "think", after: "happy",
    ok: "正解！ 荷札の書き方も、送り直しの決まりも、みんな**プロトコル**や。", ng: "**プロトコル**や。荷札の書き方も、送り直しの決まりも、この約束に入っとる。" },
  pass: { q: "Wi-Fiのあいことばは、仲よしの友だちやったら、**SNSに書いて教えてもええ**よな。", opts: YN, a: 1, mood: "proud",
    ok: "せやな。SNSは、だれが見とるかわからへん。", ng: "あかんで！ SNSは、だれが見とるかわからへん。勝手に家のネットワークへ入られてまう。" },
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
