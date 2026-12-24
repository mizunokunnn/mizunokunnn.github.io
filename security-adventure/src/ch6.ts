/** 6章 ふたりのパチ（情報セキュリティの3要素、総まとめ）と、結末 */
import { enter } from "./crew.ts";
import { finalGame, sortGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { roomSvg } from "./scenes.ts";
import { SQUARE_SKY, squareLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, calm, fade, heroA, hush, leave, mood, moveTo, pachiA, say, setLook, setShot, wait, walkTo, type Extra } from "./ui.ts";

export async function chapter6(seen: Set<string>): Promise<void> {
  const main = enter(squareLayers(), SQUARE_SKY, ["neji", "hoko"]);
  const kabe = addActor(main, "kabe", 1450, 604), fake = addActor(main, "sokkuri", 2250, 545);
  mood(kabe, "sad");
  mood(fake, "proud");
  await fade(false);
  await say("パチ", "着いたで、まん中の広場や。……なんか、柱がひび割れてへん？", "surprise");
  await say("ホコリン", "この街を支える、3本の柱じゃ。ニセモノが暴れたせいじゃのう。", "think");
  hush();
  const extras: Extra[] = [
    { id: "patrol", x: 765, y: 230, stop: 640, talk: async () => {
      await say("パチ", "「異常なし」が、21時40分で止まっとる。", "think");
      await say("ネジまる", "機械だけに任せず、**記録を人が見返す**ことも大切でござるな。", "normal");
    } },
    { id: "wanted", x: 1730, y: 160, stop: 1620, talk: async () => {
      await say("パチ", "「この顔を見たら」って、顔がかいてへんやん！", "surprise");
      await say("ホコリン", "だれも、本当の顔を見たことがないんじゃ。……ちょっと、**さみしい話**じゃのう。", "sad");
    } },
  ];

  await walkTo(main, "右へ進んで、ひび割れた柱を調べよう", { x: 1450, y: 290, stop: 1120 }, extras, seen);
  await say("カベ山さん", `おお、${game.me}さん！ 門を破られた責任を感じて、柱を押さえておりました。`, "sad");
  await say("カベ山さん", "情報を守るとは、この3つを守ること。**機密性、完全性、可用性**です。", "normal");
  await say("カベ山さん", "許された人だけが見られる**機密性**。勝手に書きかえられない**完全性**。使いたいときに使える**可用性**。", "normal");
  await say("カベ山さん", "何が起きたかを思い出せば、柱を直せます。お力を！", "happy");
  hush();
  await act(() => sortGame("3本の柱を直そう", "この事件で傷ついたのは、どの柱？", ["機密性", "完全性", "可用性"], [
    { t: "日記を、勝手に読まれた", a: 0, hint: "**見てはいけない人に、見られた**。" },
    { t: "関所の登録を、ニセパチの顔に書きかえられた", a: 1, hint: "正しかった情報が、**勝手に変えられた**。" },
    { t: "図書館の本が凍って、読めなくなった", a: 2, hint: "必要なときに、**使えなくなった**。" },
    { t: "入力した名前を、ほかの人に知られた", a: 0, hint: "**知られてはいけない相手**に、もれてしまった。" },
  ]));
  main.classList.add("fixed");
  mood(kabe, "happy");
  sfx("find");
  await tell("柱のひびが、すっと消えた。");
  await quiz("avail");
  await say("カベ山さん", "舞台の上に、パチさんを名のる者がおります。どうか、お気をつけて。", "normal");
  hush();

  await walkTo(main, "右へ進んで、ニセパチの待つ舞台へ行こう", { x: 2250, y: 250, stop: 1960 }, extras, seen);
  setShot(0.9);
  await say("ニセパチ", "みんな、聞いてや！ あいつがニセモンや！ オレが本物のパチやで！", "surprise", "sokkuri");
  mood(heroA, "surprise");
  await say("パチ", "なんやて！？ ……あれ？ **いなずまの向きが、直っとる！**", "surprise");
  await say("ニセパチ", "そら、鏡を見て直したからな。しっぽの色も、ばっちりや。", "proud", "sokkuri");
  await say("ネジまる", "むむ、見た目では、もう区別がつかぬ！", "surprise");
  await say("ホコリン", "では、昔話で勝負じゃ。海の底で、わしが落とした荷物は何じゃった？", "think");
  await say("ニセパチ", "「ない」やろ！", "happy", "sokkuri");
  await say("パチ", "「ない」や！ ……あかん、**同時に答えてもうた！**", "surprise");
  await say("ネジまる", `${game.me}殿、頼む。どうすれば、見分けられるのでござるか！`, "surprise");
  mood(heroA, "normal");
  hush();
  await act(finalGame);
  sfx("ok");
  mood(heroA, "happy");
  mood(pachiA, "happy");
  await say("パチ", `オレや！ **オレが、オレやーー！！** ${game.me}、ありがとう！`, "happy");
  await say("ニセパチ", "そんな……。思い出も、顔も、全部そろえたのに……。", "sad", "sokkuri");
  hush();
  sfx("zap");
  await fade(true, "white");
  leave(fake);
  const mane = addActor(main, "mane", 2250, 604);
  mood(mane, "sad");
  await fade(false, "white");
  mood(heroA, "surprise");
  await tell("ニセパチの姿がほどけて、小さなむらさきの影になった。");
  await say("マネル", "……ぼくは、マネル。まねをするためだけに作られた、名前も顔も借りもののプログラム。", "sad");
  await say("マネル", "日記のパチは、みんなに名前を呼ばれてた。ぼくも、**だれかになりたかった**んだ。", "sad");
  mood(heroA, "normal");
  await say("パチ", "気持ちは、ちょっとわかる。オレも、自分がだれか、わからへんかったからな。", "normal");
  await say("パチ", "けど、みんなを困らせたんは、あかん。ちゃんと、**あやまろな**。", "think");
  await quiz("law");
  await say("マネル", "ごめんなさい……。盗んだ物も、登録も、全部もとに戻します。", "sad");
  await say("カベ山さん", "ところで、あなたは穴を見つける名人ですな。**頼まれた場所だけを調べて**、弱点を教える仕事があります。", "normal");
  await say("ネジまる", "見つけた穴は、拙者がふさぐ。よい組になりそうでござる！", "proud");
  await say("マネル", "……ぼくの名前で、働いていいの？", "surprise");
  await say("パチ", "あたりまえや。**マネルは、マネルやろ**。", "happy");
  mood(mane, "happy");
  await say("マネル", "うん……！", "happy");
  hush();
  await act(() => sortGame("旅のおさらい", "この困りごとに、一番役立つのは？", ["バックアップ", "二要素認証", "更新", "デジタル署名"], [
    { t: "大事なデータが、急に開けなくなった", a: 0, hint: "ホコリンの**昔話**が、助けてくれた。" },
    { t: "合言葉を知られても、勝手に入られないようにしたい", a: 1, hint: "ジョーさんの**二の関所**を思い出そう。" },
    { t: "ソフトに、弱点の穴が見つかった", a: 2, hint: "ネジまるの**分身**が、ふさいでくれた。" },
    { t: "この手紙は、本人が書いて、書きかえられていない？", a: 3, hint: "ヒミちゃんの**印**を、公開鍵で調べた。" },
  ]));
  setShot();
  hush();

  mood(heroA, "happy");
  await walkTo(main, "光の扉へ行こう", { x: 2970, y: 40, stop: 2720 }, extras, seen);
  await retryMissed();
  await say("ホコリン", "さて、今日のことも、昔話にしておかんとのう。寝る前に、毎日控えを取るんじゃ。", "happy");
  await say("ネジまる", `${game.me}殿の家の機械も、更新を忘れぬよう。拙者の分身が、待っておるでござる。`, "proud");
  await say("パチ", "オレ、また忘れてまうかもしれん。けど、もう平気や。", "normal");
  await say("パチ", `オレがオレやって証拠は、**ここ**にあるし。……それに、${game.me}が見つけてくれるやろ？`, "happy");
  await moveTo(mane, 2440, 1000);
  await say("マネル", "帰ったら、メールを送るね。**今度は、ちゃんとしたやつ**！", "happy");
  await say("パチ", "ほな、いってこい！ あわてんと、な！", "happy");
  setLook(0);
  hush();
  sfx("zap");
  await fade(true, "white");
  await epilogue();
}

async function epilogue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg(true);
  room.hidden = false;
  const mark = $<SVGGElement>(".reply", room);
  mark.style.opacity = "0";
  await fade(false, "white");
  await tell("気がつくと、もとの部屋だった。パソコンに、1通のメールが届いている。");
  await tell("差出人は、パチ。……**あわてて押さない**。アドレスは、まねできる。だから、**署名**も確かめる。");
  hush();
  await wait(calm ? 100 : 700);
  mark.style.opacity = "1";
  sfx("ok");
  await wait(calm ? 100 : 900);
  await tell("**本物だ。**");
  await tell("「無事に着いたか？ また来てな。ほんまもんのパチより」");
  await tell("画面のすみに「更新があります」の知らせが出た。今日は、あとまわしにしなかった。");
  hush();
  await fade(true);
  room.hidden = true;
  room.replaceChildren();
}
