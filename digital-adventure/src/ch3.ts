/** 3章 波の浜（音の波、標本化周波数、音の量子化） */
import { enter } from "./crew.ts";
import { rateGame, sampleGame, waveGame } from "./games.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { BEACH_SKY, beachLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, moveTo, say, setLook, walkTo, type Extra } from "./ui.ts";

export async function chapter3(seen: Set<string>): Promise<void> {
  const { main, dot } = enter(beachLayers(), BEACH_SKY);
  const kase = addActor(main, "kase", 1240, 604);
  addActor(main, "metro", 2210, 604);
  await fade(false);
  await say("パチ", "海やーーっ！ ……あれ？ この波、**音がする**で。", "happy");
  await say("ホコリン", "むかしの音が、波になって流れ着く浜じゃよ。耳をすませてごらん。", "normal");
  hush();
  const extras: Extra[] = [
    { id: "string", x: 820, y: 325, stop: 670, talk: async () => {
      await say("パチ", "糸電話や！ もしもーし！", "happy");
      await tell("しゃべると、糸が細かく**ふるえる**。指でつまむと、声は聞こえなくなった。");
      await say("パチ", "音の正体は、**ふるえ**なんやな。糸も空気も、ぶるぶるして伝えるんや。", "surprise");
    } },
    { id: "ears", x: 1730, y: 170, stop: 1590, talk: async () => {
      await say("パチ", "人に聞こえるのは、だいたい**20,000Hz**までなんやて。犬やイルカは、もっと上や。", "normal");
      await say("パチ", "犬笛っちゅうのは、人には聞こえへん高い音で鳴るんやで。これは、ほんまの話。", "proud");
    } },
  ];

  await walkTo(main, "右へ進んで、歌の聞こえるほうへ行こう", { x: 1240, y: 320, stop: 960 }, extras, seen);
  setLook(150);
  await say("カセばあ", "おやまあ、お客さんかい。わたしは**カセばあ**。むかしの歌を巻いた、カセットテープだよ。", "happy");
  await say("ホコリン", "その歌……。もしや、ひまわりの子の歌ではないかのう？", "surprise");
  await say("カセばあ", "よく覚えているねえ。でも、テープが**のびて**しまってね。鳴らすたびに、音がくずれるんだよ。", "sad");
  await say("カセばあ", "すり切れる前に、数にして残しておくれ。まずは、**波の読み方**を教えようかね。", "normal");
  hush();
  await act(waveGame);
  await say("カセばあ", "1秒間にふるえる回数が**周波数**。単位は**ヘルツ**（Hz）だよ。", "normal");
  await quiz("pitch");
  await say("カセばあ", "この先の**メトロさん**が、波を数にしてくれる。最後の1回、心をこめて鳴らすからね。", "happy");
  mood(kase, "happy");
  hush();

  await walkTo(main, "右へ進んで、メトロさんに会おう", { x: 2210, y: 330, stop: 1930 }, extras, seen);
  setLook(170);
  await say("メトロさん", "カチ、コチ、カチ、コチ。メトロノームの**メトロ**です。時間には、うるさいですよ。", "normal");
  await say("メトロさん", "決まった間かくで、波の高さを読む。これが音の**標本化**。", "normal");
  await say("メトロさん", "そして、読んだ高さを近い段の数にする。これが音の**量子化**です。", "normal");
  await say("パチ", "絵のときと、**おんなじ**やん！", "surprise");
  await say("メトロさん", "ええ。絵は「場所」、音は「時間」で区切るだけの違いです。では、カセばあ、お願いします！", "happy");
  hush();
  sfx("song");
  await act(sampleGame);
  await say("メトロさん", "お見事。では、1秒に**何回**読み取りましょう。少なすぎると、大変なことになりますよ。", "think");
  hush();
  await act(rateGame);
  await say("メトロさん", "1秒間に読み取る回数を、**標本化周波数**といいます。", "normal");
  await quiz("cd");
  await quiz("double");
  await say("メトロさん", "数になった歌を、ドットさんに渡しましょう。さあ、前へ。", "happy");
  hush();
  await moveTo(dot, 2068, 1000);
  sfx("song");
  await tell("数の列が、ドットの中へ、すうっと吸いこまれていく。");
  await say("ドット", "……ら。", "surprise");
  mood(heroA, "surprise");
  await say("ドット", "ら……らら……。**こえ、でた！**", "happy");
  mood(heroA, "happy");
  await say("パチ", "しゃべったーーっ！！", "happy");
  await say("ドット", "らららー、るーらり。ずっと、うたいたかったの！", "happy");
  await say("ホコリン", "ああ、この歌じゃ……。縁側の、夏の日の……。おぬし、**名前は何というんじゃ？**", "surprise");
  await say("ドット", "……わからない。なまえのところ、**きえちゃったの**。", "sad");
  await say("ホコリン", "わしも、のどまで出かかっておるのに……。すまんのう。", "sad");
  mood(heroA, "normal");
  hush();

  await walkTo(main, "右へ進んで、道しるべまで行こう", { x: 2970, y: 170, stop: 2700 }, extras, seen);
  await retryMissed();
  sfx("off");
  main.classList.add("fading");
  mood(heroA, "surprise");
  await tell("また、冷たい風がふいた。海の青が、**みるみるうすくなっていく。**");
  await say("ドット", "ここも、きえちゃうの……？", "sad");
  await say("パチ", "絵も歌も、数にはなった。あとは、この絵の外へ**持ち出す**だけや！", "think");
  await say("ホコリン", "それなら「**0と1の織り場**」じゃ。なんでも1枚の布に織ってくれる。", "normal");
  mood(heroA, "normal");
  hush();
  await fade(true);
}
