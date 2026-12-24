/** 4章 凍った図書館（ランサムウェア、バックアップ） */
import { enter } from "./crew.ts";
import { backupGame, restoreGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { ICE_SKY, iceLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, join, leave, mood, moveTo, say, walkTo, type Extra } from "./ui.ts";

export async function chapter4(seen: Set<string>): Promise<void> {
  const main = enter(iceLayers(), ICE_SKY, ["neji"]);
  const nise = addActor(main, "nise", 1420, 545), shima = addActor(main, "shima", 2400, 604);
  mood(nise, "proud");
  mood(shima, "sad");
  await fade(false);
  await say("ネジまる", "本が、すべて氷の中でござる！", "surprise");
  await say("パチ", "あの奥におるんは……ニセモンや！", "surprise");
  hush();
  const extras: Extra[] = [
    { id: "book", x: 765, y: 270, stop: 640, talk: async () => {
      await tell("氷の中に、写真やレポートの本が見える。見えるのに、**開けない**。");
      await say("ネジまる", "中身を暗号に変えられておる。鍵がなければ、本人でも読めぬのでござる。", "think");
      await say("パチ", "暗号って、守るためのもんやのに。悪いことにも使えるんやな……。", "sad");
    } },
    { id: "card", x: 1730, y: 200, stop: 1620, talk: async () => {
      await tell("貸し出しの記録に「日記　21時52分　借りた人：パチ？」とある。");
      await say("パチ", "21時52分やったら、オレらはまだ関所におった。これも**ログ**やな！", "proud");
      await say("ネジまる", "記録が、うそを見破る手がかりになるのでござる。", "normal");
    } },
  ];

  await walkTo(main, "右へ進んで、ニセパチを問いつめよう", { x: 1420, y: 280, stop: 1120 }, extras, seen);
  await say("ニセパチ", "おそかったなあ。思い出の本は、オレが全部**凍らせた**で。", "proud");
  await say("ニセパチ", "開けてほしかったら、金貨100枚や。あと1時間で、二度と開かんようになるで？", "happy");
  mood(heroA, "surprise");
  await say("パチ", "オレの思い出を、返せーー！", "surprise");
  await say("ニセパチ", "あんたの日記も読んだで。冒険のことは、オレのほうがくわしい。**もう、オレがパチでええやん**。", "proud");
  await quiz("pay");
  await say("ニセパチ", "ちっ、払わへんのか。ほな、まん中の広場で、みんなに「本物のパチ」やって認めてもらうわ！", "think");
  hush();
  sfx("jump");
  await moveTo(nise, 2300, 900);
  leave(nise);
  mood(heroA, "normal");
  await say("ネジまる", "急がせて、払わせる。お便り広場の手口と、同じでござるな。", "think");
  hush();

  await walkTo(main, "右へ進んで、受付の館長を助けよう", { x: 2400, y: 330, stop: 2100 }, extras, seen);
  await say("シマウ館長", "……館長の、シマウです。しまった本が、開かなくなって、しまいました。", "sad");
  await say("パチ", "館長、控えは取ってへんの？", "think");
  await say("シマウ館長", "……控えは、**同じ棚の、となり**に。いっしょに、凍りました。", "sad");
  await quiz("ransom");
  await say("シマウ館長", "……次は、失敗しません。控えの置き場所を、いっしょに、考えてください。", "normal");
  hush();
  await act(backupGame);
  await say("シマウ館長", "……なるほど。**バックアップ**は、離して、置く。ですが、今回の分は、もう……。", "sad");
  await say("？？？", "昔々、あるところに、パチという子がおってのう……。", "normal", "hoko");
  hush();
  await fade(true);
  const hoko = addActor(main, "hoko", heroA.x - 485, 604);
  await fade(false);
  mood(heroA, "happy");
  await say("ホコリン", "旅から戻ってみたら、ずいぶん寒いのう。……はて、みんな、どうしたんじゃ。", "surprise");
  await say("パチ", "じいちゃん、だれ？ なんでオレの名前、知っとるん？", "surprise");
  await say("ホコリン", "わしは毎朝ここの本を読んで、寝る前に**昔話**にするのが日課でのう。遠くの旅先でも、続けとったぞ。", "normal");
  await say("シマウ館長", "……全部、覚えて、いるのですか。", "surprise");
  await say("ホコリン", "10年分、一字一句じゃ。長すぎると言って、だれも最後まで聞いてくれんがのう。", "sad");
  await say("ネジまる", "ご老体の昔話こそ、**離れた場所にある控え**でござる！", "proud");
  hush();
  await act(restoreGame);
  main.classList.add("thaw");
  mood(shima, "happy");
  sfx("find");
  await tell("昔話のとおりに書き直すと、新しい本が棚にならび、氷がとけていった。");
  await quiz("backup");
  await say("シマウ館長", "……パチさん。あなたの日記も、戻りましたよ。", "happy");
  await tell("パチが日記を開く。しっぽの先が、ぱちっと光った。");
  await say("パチ", `……**${game.me}！** キーボードの中を走って、海も渡った、${game.me}や！ 思い出した！！`, "happy");
  await say("パチ", "ネジまるも、ホコリンのじいちゃんも！ みんな、おったんや……！", "happy");
  await say("ホコリン", "よかったのう。では、続きを聞くか？ あと9年分あるぞ。", "happy");
  await say("パチ", "それは、また今度な！", "surprise");
  hush();

  join(hoko);
  await walkTo(main, "右へ進んで、図書館の出口へ行こう", { x: 2970, y: 20, stop: 2720 }, extras, seen);
  mood(heroA, "normal");
  await say("パチ", "これで、オレが本物やって言えるで！ 思い出、全部あるもん！", "proud");
  await say("ネジまる", "……パチ殿。ニセモノも、同じ日記を読んだのでござる。", "think");
  await say("パチ", "あ。**知っとるだけでは、証拠にならへん**のか……。", "sad");
  await tell("日記の最後に、手紙がはさまっていた。「また来てな。パチ」。その下に、**見なれない模様**がある。");
  await say("ホコリン", "それは**サイン**じゃな。この先の鍵の工房なら、くわしい子がおるぞ。", "normal");
  await retryMissed();
  await say("パチ", "よっしゃ、行ってみよ！", "happy");
  hush();
  await fade(true);
}
