/** 4章 海の底の道（光ファイバー、再送） */
import { enter } from "./crew.ts";
import { ackGame, sortGame } from "./games2.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { SEA_SKY, seaLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, calm, fade, heroA, hush, join, leave, load, mood, moveTo, pachiA, say, wait, walkTo, type Extra } from "./ui.ts";

export async function chapter4(seen: Set<string>): Promise<void> {
  const { main, neji, hoko } = enter(seaLayers(), SEA_SKY);
  addActor(main, "tako", 2400, 604);
  await fade(false);
  await say("パチ", "ぶくぶく……あれ、しゃべれる。きれいやなあ！", "happy");
  await say("ホコリン", "足もとの黒い管が、**海底ケーブル**じゃ。中を光が走って、国と国をつないどる。", "normal");
  await quiz("sea");
  hush();
  const extras: Extra[] = [
    { id: "cut", x: 820, y: 220, stop: 720, talk: async () => {
      await say("ホコリン", "ケーブルを輪切りにした図じゃ。まん中の細い糸が**光ファイバー**。光の点滅で、0と1を送る。", "normal");
      await say("パチ", "本体は糸みたいに細いのに、まわりをがっちり守っとるんやな。", "surprise");
    } },
    { id: "amp", x: 1730, y: 320, stop: 1620, talk: async () => {
      await say("ネジまる", "光も、遠くまで走ると弱ってしまう。ここで**強め直す**のでござる。", "normal");
      await say("パチ", "給水所みたいなもんか。光もがんばっとるなあ。", "happy");
    } },
  ];

  await walkTo(main, "右へ進んで、潮の通り道へ行こう", { x: 1240, y: 60, stop: 1100 }, extras, seen);
  await say("ネジまる", "む、潮の流れが強いでござる。みな、荷物をしっかり！", "surprise");
  await say("ホコリン", "風じゃないから平気じゃ。わし、水には強……", "normal");
  sfx("jump");
  await say("ホコリン", "おお、おおお、おおおおお……！？", "surprise");
  main.classList.add("blown");
  mood(heroA, "surprise");
  mood(pachiA, "surprise");
  mood(neji, "surprise");
  hush();
  await wait(calm ? 200 : 1700);
  leave(hoko);
  main.classList.remove("blown");
  await say("パチ", "**じいちゃーーん！！**", "surprise");
  await tell("ホコリンは、「ない」の荷物ごと流されてしまった。");
  mood(heroA, "sad");
  await say("ネジまる", "残ったのは「ソラが」「きらい」「じゃ」……。このまま届けば、**最悪の返事**でござる。", "sad");
  await say("パチ", "あかん、絶対あかん！ だれか、助けてくれる人を探そ！", "sad");
  mood(heroA, "normal");
  hush();

  await walkTo(main, "右へ進んで、海の電報局へ行こう", { x: 2400, y: 330, stop: 2110 }, extras, seen);
  await say("パチ", "すんません！ 4番の荷物が、流されてもうたんです！", "sad");
  await say("タコ局長", "落ち着きたまえ。荷物がなくなるのは、**よくあること**だ。", "normal");
  await say("タコ局長", "これを**パケットロス**という。だから、届いた番号を確かめる決まりがある。", "proud");
  await say("タコ局長", "ちょうど、行き先のサーバーから確認の電報が来ている。8本の手では足りん、手伝ってくれ。", "think");
  hush();
  await act(ackGame);
  await quiz("resend");
  await say("タコ局長", "送り主のパソコンは、届いたとわかるまで**控えを取ってある**。もう一度、送ってもらおう。", "happy");
  sfx("zap");
  await tell("ケーブルの向こうから、光る荷物が近づいてくる。");
  const back = addActor(main, "hoko", heroA.x - 900, 604);
  load(back, "ない", 4);
  hush();
  await moveTo(back, heroA.x - 540, 1100);
  sfx("find");
  await say("ホコリン", "おーい。送り直しの荷物に、乗せてもらったぞ。", "happy");
  mood(heroA, "happy");
  mood(neji, "happy");
  await say("パチ", "じいちゃん！！ 心配したやんか！", "happy");
  await say("ホコリン", "はじめの「ない」は、クジラにやってしまった。すまんのう。", "sad");
  await quiz("copy");
  await say("タコ局長", "ただし、いつも送り直すとは限らん。通話のように、**待っていられない**通信もあるのだ。", "think");
  hush();
  await act(() => sortGame("送り直す？ 先へ急ぐ？", "少し抜けたとき、どっちが向いている？", ["送り直して正確に", "気にせず先へ急ぐ"], [
    { t: "友だちへのメッセージ", a: 0, hint: "「ない」が抜けたら、意味が**逆**になってしまう。" },
    { t: "ビデオ通話", a: 1, hint: "1秒前の声を待っていると、**会話が止まって**しまう。" },
    { t: "レポートのファイル", a: 0, hint: "一部が欠けると、ファイルが**開けなく**なるかもしれない。" },
    { t: "オンラインゲームの動き", a: 1, hint: "昔の位置より、**今の位置**が大事。待つとカクカクする。" },
  ]));
  await say("タコ局長", "うむ、よくわかっている。目的に合わせて、送り方を選ぶのだ。", "happy");
  hush();
  join(back);

  await walkTo(main, "右へ進んで、陸の上へ出よう", { x: 2970, y: 200, stop: 2740 }, extras, seen);
  await say("ネジまる", "ご老体、今度は拙者のスカーフにつかまるでござる。", "proud");
  await say("ホコリン", "おお、助かる。……いい旅じゃのう。", "happy");
  await retryMissed();
  await say("パチ", "4つそろった！ サーバーまで、もうちょいや！", "proud");
  hush();
  await fade(true);
}
