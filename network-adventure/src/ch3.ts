/** 3章 分かれ道の街（経路と通信速度） */
import { enter } from "./crew.ts";
import { routeGame, speedGame } from "./games2.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { CITY_SKY, cityLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, join, leave, load, mood, pachiA, say, walkTo, type Extra } from "./ui.ts";

export async function chapter3(seen: Set<string>): Promise<void> {
  const { main, neji, hoko } = enter(cityLayers(), CITY_SKY);
  addActor(main, "itoko", 1390, 604);
  await fade(false);
  await say("パチ", "うわあ、道だらけや！ これが**インターネット**か！", "surprise");
  await say("ホコリン", "ネットワークとネットワークが、世界中でつながっとる。それがインターネットじゃ。", "happy");
  hush();
  const extras: Extra[] = [
    { id: "work", x: 820, y: 236, stop: 720, talk: async () => {
      await say("ネジまる", "工事で通れぬ道があるでござる。", "sad");
      await say("ホコリン", "心配いらん。インターネットには、**全体の親分がおらん**。どこか1つが止まっても、ほかで助け合うんじゃ。", "normal");
    } },
    { id: "jam", x: 1730, y: 260, stop: 1620, talk: async () => {
      await tell("橋の上が、荷物でぎゅうぎゅうだ。");
      await say("ホコリン", "みんなが使う夜は、こうなりやすい。動画がカクカクするのは、こういう時じゃのう。", "normal");
    } },
  ];

  await walkTo(main, "右へ進んで、分かれ道へ行こう", { x: 1390, y: 330, stop: 1100 }, extras, seen);
  await say("パチ", "あれ、ルーさん！？ 日焼け……いや、青なった？", "surprise");
  await say("ルーさんのいとこ", "それは家のルーですね。ぼくは、いとこ。親せき一同、世界中の分かれ道にいますよ。", "happy");
  await say("ルーさんのいとこ", "ぼくらは荷札の宛先を見て、**次に渡す相手**を決めます。それをくり返して、遠くまで運ぶんです。", "normal");
  await say("ルーさんのいとこ", "どんな道があるか、地図で試してみてください。", "proud");
  hush();
  await act(routeGame);
  await say("ルーさんのいとこ", "道は混み具合でも変わります。荷物ごとに**別々の道**を案内することも、ありますよ。", "happy");
  await quiz("road");
  await say("ルーさんのいとこ", "では、2番と3番のお二人は、あちらの道へどうぞ。", "normal");
  await say("パチ", "え、オレとネジまる、別の道なん！？ ほな、塔の所で会おな！", "surprise");
  hush();
  await fade(true);
  leave(pachiA);
  leave(neji);
  await fade(false);
  await tell("パチとネジまるは、別の道へ進んでいった。");
  await say("ホコリン", "静かになったのう。……ちょっと、さびしいのう。", "sad");
  hush();
  // 先に着いて、塔の下で待っている
  const p = addActor(main, "pachi", 2420, 545), n = addActor(main, "neji", 2600, 604);
  load(p, "きらい", 2);
  load(n, "じゃ", 3);

  await walkTo(main, "右へ進んで、速さの塔へ行こう", { x: 2210, y: 60, stop: 2080 }, extras, seen);
  mood(heroA, "surprise");
  await say("パチ", "おっそーい！ もう3分も待ったで！", "happy");
  await say("ネジまる", "1番より先に、2番と3番が着いたでござる。**順番が入れかわる**とは、このことか。", "surprise");
  mood(heroA, "happy");
  await say("ホコリン", "番号をつけておいて、よかったのう。", "happy");
  mood(heroA, "normal");
  await quiz("cut");
  await say("パチ", "ところで、この塔の「**bps**」って何？ ビーピーエス？", "think");
  await say("ホコリン", "1秒に何**ビット**送れるか、という速さの単位じゃ。計算してみようかの。", "normal");
  hush();
  await act(speedGame);
  await quiz("bps");
  hush();
  join(p);
  join(n);
  hoko.x = heroA.x - 175;

  await walkTo(main, "右へ進んで、海の入口へ行こう", { x: 2970, y: 380, stop: 2740 }, extras, seen);
  await say("パチ", "ちょっと待って、海！？ ソラの家、となり町やで！", "surprise");
  await say("ホコリン", "行き先のサーバーが、外国にあるんじゃ。近所の友だちへの返事でも、**海を渡ることがある**。", "normal");
  await say("ネジまる", "なんと。拙者、さびぬよう気をつけねば……。", "sad");
  await retryMissed();
  sfx("jump");
  await say("パチ", "よーし、もぐるで！ 息とめて！", "proud");
  hush();
  await fade(true);
}
