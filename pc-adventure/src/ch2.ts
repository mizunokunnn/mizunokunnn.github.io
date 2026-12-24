/** 2章 メモリの町（主記憶装置） */
import { banchi } from "./chars.ts";
import { codeGame, houseGame } from "./games2.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { W2, townLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addNpc, fade, heroA, hush, mood, moveNpc, say, setScene, setShot, setTalking, snapCamera, walkTo, type Extra } from "./ui.ts";

export async function chapter2(seen: Set<string>): Promise<void> {
  const main = setScene(townLayers(), W2, 330);
  addNpc(main, "バンチさん", banchi, 980);
  heroA.el.classList.add("hasA", "coded");
  setShot(58, 0.8);
  setTalking(true);
  snapCamera();
  await fade(false);
  await say("パチ", "着いたで、メモリの町！ 家がぎょうさん並んどるなあ。", "happy");
  await say("パチ", "何でも覚えとる町やって。ここで、忘れへん方法を教えてもらうねん。", "proud");
  await say("", "「A」は、まだキーの番号「00100」のまま。まずは案内所で調べてもらおう。");
  hush();
  const extras: Extra[] = [
    { id: "house", x: 560, y: 240, stop: 440, talk: async () => {
      await say("パチ", "この家、窓が8つあって、点いとるのと消えとるのがある。", "normal");
      await say("パチ", "点いとる窓が1、消えとる窓が0。窓1つが**1ビット**、8つそろって**1バイト**や。", "proud");
    } },
    { id: "lot", x: 1230, y: 350, stop: 1110, talk: async () => {
      await say("パチ", "空き地や。「増設できます」やって。", "surprise");
      await say("パチ", "ここに家を建て増ししたら、メモリが増える。パソコンによっては、あとから足せるねん。", "normal");
    } },
  ];

  await walkTo(main, "文字コード案内所へ行こう", { id: "code", x: 900, y: 160, stop: 690, label: "ここ！" }, extras, seen);
  await say("バンチさん", "はいはい、いらっしゃい！ 町の世話役のバンチです。荷物を見せてちょうだい。", "happy");
  await say("バンチさん", "00100、キーの4番ね。これを**文字の番号**に直しましょう。", "normal");
  await say("バンチさん", "どの文字を何番にするか、決めた約束があるの。それが**文字コード**よ。", "proud");
  await say("バンチさん", "約束は1つじゃないわ。ちがう約束で読むと、**文字化け**しちゃうの。", "think");
  await act(codeGame);
  heroA.el.classList.add("code8");
  await say("バンチさん", "はい、「A」は01000001になりました。8つの0と1で、ちょうど家1軒ぶんね。", "happy");
  await say("パチ", "おお、長なった！ 強そうや。", "happy");
  hush();

  moveNpc(1730);
  await walkTo(main, "右へ進んで、家の並ぶ通りへ行こう", { id: "house2", x: 1624, y: 220, stop: 1440, label: "ここ！" }, extras, seen);
  await say("バンチさん", "ちょうどよかった。荷物が多くてね、運ぶのを手伝ってくれる？", "normal");
  await say("バンチさん", "家には1軒ずつ**番地**があるの。番地をまちがえたら大変よ。", "think");
  await act(houseGame);
  mood(heroA, "happy");
  await say("バンチさん", "助かったわ！ 作業中のデータは、みんなこの町に広げておくの。", "happy");
  mood(heroA, "normal");
  await quiz("addr");
  await quiz("bytes");
  hush();

  moveNpc(2370);
  await walkTo(main, "町のはずれの電源塔へ行こう", { id: "tower", x: 2240, y: 74, stop: 2080, label: "ここ！" }, extras, seen);
  await say("パチ", "なあ、バンチさん。オレな、忘れへん方法を探しとるねん。", "normal");
  await quiz("forget");
  await say("バンチさん", "……ごめんなさいね。この町は、あの塔の電気で動いているの。", "sad");
  await say("バンチさん", "電気が止まった夜は、どの家も空っぽ。朝になったら、みんな「はじめまして」から始めるの。", "sad");
  await say("パチ", "……そっか。オレと、一緒やな。", "sad");
  mood(heroA, "sad");
  await say("バンチさん", "でもね、忘れない場所もあるのよ。**ストレージ図書館**。電気が止まっても、本は消えないの。", "normal");
  await say("パチ", "ほんまか！ どうやったら行けるん？", "surprise");
  mood(heroA, "normal");
  await say("バンチさん", "CPU工場で、許可をもらってきて。この世界は、CPUの命令で動いているから。", "happy");
  await retryMissed();
  sfx("find");
  await say("パチ", `よっしゃ、次はCPU工場や！ 行くで、${game.me}！`, "happy");
  hush();
  await fade(true);
}
