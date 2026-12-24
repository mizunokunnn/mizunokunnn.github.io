/** 5章 ぺちゃんこ峠（可逆圧縮、非可逆圧縮、圧縮率） */
import { cloth, enter } from "./crew.ts";
import { gateGame, huffGame, lossyGame, rleGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { PASS_SKY, passLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, choose, fade, heroA, hush, join, mood, say, setLook, setShot, walkTo, type Extra } from "./ui.ts";

export async function chapter5(seen: Set<string>): Promise<void> {
  const { main, dot, hoko } = enter(passLayers(), PASS_SKY);
  cloth(hoko, "83,456");
  addActor(main, "gyu", 1240, 604);
  const habu = addActor(main, "habu", 2210, 604);
  await fade(false);
  await say("パチ", "ひゃあ、えらい坂や。……後ろを見てみ。**来た道が、真っ白**や。", "surprise");
  await say("ホコリン", "もう、もどれんのう。進むしかなさそうじゃ。", "think");
  hush();
  const extras: Extra[] = [
    { id: "futon", x: 820, y: 330, stop: 670, talk: async () => {
      await say("パチ", "ふとんの圧縮袋や！ 空気を抜いたら、ぺちゃんこになるやつやな。", "happy");
      await say("ホコリン", "袋を開ければ、ふっくら元どおり。これから会う名人の技と、**よく似ておる**のう。", "normal");
    } },
    { id: "apple", x: 1730, y: 175, stop: 1590, talk: async () => {
      await tell("リンゴの写真が3枚。保存した回数が多いほど、**ぼろぼろ**になっている。");
      await say("パチ", "省く縮め方で、開いては保存、をくり返すと、**どんどん悪くなる**んか。元の写真は、とっとかなあかんな。", "surprise");
    } },
  ];

  await walkTo(main, "右へ進んで、たたむ名人をさがそう", { x: 1240, y: 320, stop: 960 }, extras, seen);
  setLook(150);
  await say("ギュウさん", "おう、よく来たな！ おれは**ギュウ**。力いっぱい、ぎゅうっと縮めるぞ！", "happy");
  await say("パチ", "ちょ、待って！ つぶしたら、ドットまでぺちゃんこや！", "surprise");
  await say("ギュウさん", "はっはっは。力まかせじゃない。**同じものの続きを、まとめる**だけさ。", "normal");
  hush();
  await act(rleGame);
  await say("ギュウさん", "この書き方を、**ランレングス圧縮**という。お次は、歌詞だ！", "normal");
  hush();
  await act(huffGame);
  await quiz("undo");
  cloth(hoko, "70,000");
  sfx("ok");
  await say("ギュウさん", "よし、ぎゅうっ！ **70,000バイト**だ。中身は、何ひとつ失ってないぞ。", "happy");
  await say("ホコリン", "少し軽くなったが、門は20,000じゃ。**まだまだ**じゃのう。", "sad");
  await say("ギュウさん", "おれの技はここまでだ。あとは、省く屋の**ハブキチ**に相談してみな。", "normal");
  hush();

  await walkTo(main, "右へ進んで、省く屋へ行こう", { x: 2210, y: 330, stop: 1930 }, extras, seen);
  setLook(170);
  await say("ハブキチ", "いらっしゃい！ 省く屋の**ハブキチ**でござい。いらないものは、ぽいっと省いて身軽になろう！", "happy");
  await say("ドット", "いらないもの……？", "sad");
  await say("ハブキチ", "人の目や耳って、案外おおざっぱでね。**なくても気づかない**ものが、けっこうあるんだ。", "proud");
  hush();
  await act(lossyGame);
  cloth(hoko, "20,400");
  await say("ハブキチ", "ほら、**20,400バイト**！ 写真のJPEG、音楽のMP3も、この仲間だよ。", "happy");
  await quiz("text");
  sfx("ng");
  await tell("そのとき、門のほうから声がした。「ブーッ。**400バイト、重すぎます**」");
  mood(heroA, "surprise");
  await say("パチ", "なんやて！ あとちょっとやのに！", "surprise");
  await say("ハブキチ", "うーん……。あと省けそうなのは、その子の「**笑った顔**」くらいかなあ。", "think");
  await say("ドット", "……いいよ。わらわなくても、うたは、うたえるもん。", "sad");
  const cut = await choose("パチ", `${game.me}、どないする？`, ["笑った顔を省く", "笑った顔は残す"], "sad");
  if (cut === 0) {
    mood(dot, "sad");
    await tell("省こうとした、そのとき。ホコリンが、**どん、とつえをついた。**");
    await say("ホコリン", "ならん！ この子の**笑った顔**が見たくて、ここまで来たんじゃ！", "surprise");
  } else {
    mood(heroA, "happy");
    await say("ホコリン", "そうじゃとも。わしは、この子の**笑った顔**が見たくて、ここまで来たんじゃ。", "happy");
  }
  mood(dot, "happy");
  await say("ドット", "……ホコリン。", "happy");
  await say("ハブキチ", "ごめんよ、省きすぎるところだった。……**何を残すか**は、使う人が決めるんだよね。", "sad");
  await say("パチ", "失わんと縮める方法が、まだどっかにあるはずや。門の前で考えよ！", "proud");
  mood(heroA, "normal");
  hush();
  join(habu);
  mood(habu, "normal");

  setShot(0.95);
  await walkTo(main, "右へ進んで、細い門の前へ行こう", { x: 3010, y: 130, stop: 2700 }, extras, seen);
  setLook(150);
  await say("ドット", "ねえ。おそらって、**ずーっとおなじいろ**だね。", "happy");
  await say("パチ", "空……？ それや！ ギュウさんの技が、まだ使えるで！", "surprise");
  hush();
  await act(gateGame);
  cloth(hoko, "20,000");
  sfx("find");
  await say("パチ", "20,000バイト、**ぴったり**や！ 通れるで！", "happy");
  mood(heroA, "happy");
  await quiz("space");
  await retryMissed();
  await say("ハブキチ", "いってらっしゃい！ その子の歌、大事にね！", "happy");
  hush();
  await fade(true);
}
