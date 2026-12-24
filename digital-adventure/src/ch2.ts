/** 2章 色の工房（光の三原色、階調、量子化） */
import { dotLook } from "./chars.ts";
import { enter } from "./crew.ts";
import { gradGame, rgbGame, stepGame } from "./games.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { WORKS_SKY, worksLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, moveTo, redraw, say, setLook, walkTo, type Extra } from "./ui.ts";

export async function chapter2(seen: Set<string>): Promise<void> {
  const { main, dot } = enter(worksLayers(), WORKS_SKY, 1);
  const pika = addActor(main, "pika", 1240, 604);
  addActor(main, "noboru", 2210, 604);
  await fade(false);
  await say("パチ", "着いたで、「色の工房」や。……って、色、あらへんやん！", "surprise");
  await say("ホコリン", "ここも色あせておるのう。絵の具のつぼまで、からっぽじゃ。", "sad");
  await say("ドット", "……。", "sad");
  await say("パチ", "心配すんな、ドット。オレらが、色を取り戻したるからな！", "proud");
  hush();
  const extras: Extra[] = [
    { id: "paint", x: 820, y: 385, stop: 670, talk: async () => {
      await say("パチ", "絵の具は、**混ぜるほど暗い色**になるねん。いろいろ混ぜたら、どろんこ色や。", "normal");
      await say("ホコリン", "光は逆じゃぞ。**混ぜるほど明るく**なる。絵の具と光では、混ざり方がちがうんじゃ。", "think");
    } },
    { id: "sunset", x: 1730, y: 160, stop: 1600, talk: async () => {
      await tell("夕焼けの絵だ。なめらかなはずの空が、**4本のしま**になっている。");
      await say("パチ", "色の数をけちると、こうなるんか。空がカステラみたいや。", "think");
    } },
  ];

  await walkTo(main, "右へ進んで、光の舞台へ行こう", { x: 1240, y: 330, stop: 960 }, extras, seen);
  setLook(150);
  await say("ピカ三兄弟", "赤！ 緑！ 青！ 三人そろって、**ピカ三兄弟**！", "proud");
  await say("ピカ三兄弟", "画面の色は、ぜーんぶ、ぼくらの光を混ぜて作るんだ。**光の三原色**っていうよ！", "happy");
  await say("パチ", "ドットに、元の色をつけたってほしいねん！", "normal");
  await say("ピカ三兄弟", "まかせて！ つぼの底に、**元の色のかけら**が残ってたんだ。同じ色を作ってみて！", "happy");
  hush();
  await act(rgbGame);
  await say("ピカ三兄弟", "ばっちり！ 3つの**光の強さを数で**残せば、同じ色をいつでも作れるよ！", "happy");
  await quiz("white");
  await quiz("eight");
  await say("ピカ三兄弟", "でも、光の強さを**何段に分けるか**が、まだ決まってないんだ。階段の**ノボルさん**に聞いてみて！", "normal");
  mood(pika, "happy");
  hush();

  await walkTo(main, "右へ進んで、明るさの階段へ行こう", { x: 2210, y: 330, stop: 1930 }, extras, seen);
  setLook(170);
  await say("ノボルさん", "やあ、わたしは**ノボル**。明るさの階段の番人です。段のことなら、まかせなさい。", "normal");
  await say("ノボルさん", "本当の明るさは、坂道のように**なめらか**。でも数で残すには、**どれかの段**に乗せなくてはいけません。", "think");
  await say("ノボルさん", "いちばん近い段の数にすること。これを**量子化**といいます。", "proud");
  hush();
  await act(stepGame);
  await say("パチ", "段と段の間は、近いほうに寄せてまうんやな。", "think");
  await say("ノボルさん", "はい。そして段の数を**階調**といいます。では、何段あれば、きれいに見えるでしょう？", "normal");
  hush();
  await act(gradGame);
  await quiz("million");
  await say("ノボルさん", "では、256段でいきましょう。ドットさん、舞台の前へどうぞ！", "happy");
  hush();
  await moveTo(dot, 2068, 1000);
  await say("ピカ三兄弟", "せーのっ、**ピカーッ！！**", "proud");
  hush();
  sfx("zap");
  await fade(true, "white");
  dotLook.level = 2;
  redraw(dot, "surprise");
  main.classList.add("lit");
  await fade(false, "white");
  mood(heroA, "surprise");
  await say("ドット", "……！！", "surprise");
  await tell("**黄色い花びら**。緑の服。ピンクのほっぺ。ドットに、色が戻った！");
  mood(heroA, "happy");
  await say("パチ", "ひまわりや！ ドット、**ひまわりの子**やったんやな！", "happy");
  await say("ドット", "……！ ……！", "happy");
  await say("ホコリン", "そうじゃ、ひまわり……。縁側で、いつも**歌**を歌ってくれた子じゃ……。", "surprise");
  await say("ホコリン", "どんな声じゃったかのう。声を聞けば、きっと……。", "think");
  mood(heroA, "normal");
  await say("ノボルさん", "歌なら「**波の浜**」です。古い音が、流れ着く場所ですよ。", "normal");
  hush();

  await walkTo(main, "右へ進んで、波の浜へ向かおう", { x: 2970, y: 170, stop: 2700 }, extras, seen);
  await retryMissed();
  await say("ドット", "……、……。", "think");
  await tell("ドットが口をぱくぱくさせている。**何か、言いたいことがある**ようだ。");
  await say("パチ", "待っとき。次は、声や！", "proud");
  hush();
  await fade(true);
}
