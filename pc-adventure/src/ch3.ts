/** 3章 CPU工場（制御装置と演算装置） */
import { kachiko } from "./chars.ts";
import { capsGame, cpuGame } from "./games2.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { W2, cpuLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { addNpc, fade, heroA, hush, mood, moveNpc, say, setScene, setShot, setTalking, snapCamera, walkTo, type Extra } from "./ui.ts";

export async function chapter3(seen: Set<string>): Promise<void> {
  const main = setScene(cpuLayers(), W2, 330);
  addNpc(main, "カチコ", kachiko, 980);
  heroA.el.classList.add("hasA", "coded", "code8");
  setShot(58, 0.8);
  setTalking(true);
  snapCamera();
  await fade(false);
  await say("パチ", "あっつ！ ここがCPU工場か。みんな、えらい急いどるなあ。", "surprise");
  await say("パチ", "CPUは、パソコンの中でいちばん忙しい所やねん。", "normal");
  await quiz("think");
  hush();
  const extras: Extra[] = [
    { id: "fan", x: 560, y: 320, stop: 440, talk: async () => {
      await say("パチ", "扇風機や、すずし〜。これがないと、CPUは熱くなりすぎるねん。", "happy");
      await say("パチ", "パソコンから「ブーン」て聞こえるやろ。あれはこの**ファン**の音や。", "normal");
    } },
    { id: "cache", x: 1230, y: 250, stop: 1110, talk: async () => {
      await say("パチ", "「すぐ使う棚」やって。何回も使うもんを、手もとに置いとるんやな。", "normal");
      await say("パチ", "いちいちメモリの町まで行かんでええから、仕事が速い。**キャッシュ**っていうねん。", "proud");
    } },
  ];

  await walkTo(main, "右へ進んで、演算台へ行こう", { id: "desk", x: 900, y: 230, stop: 690, label: "ここ！" }, extras, seen);
  await say("カチコ", "はい次！ はい次！ ……ん、見ない顔ね。新入り？", "surprise");
  await say("パチ", "ちゃうねん、図書館へ行く許可が──", "normal");
  await say("カチコ", "話はあと！ 手が足りないの、手伝って。命令は**1つずつ、順番に**よ！", "proud");
  await cpuGame();
  mood(heroA, "happy");
  await say("カチコ", "やるじゃない。取り出す、読みとく、実行する。うちの仕事は、ずっとこのくり返しよ。", "happy");
  mood(heroA, "normal");
  await say("カチコ", "時計の合図**クロック**に合わせて、私が各係に指示を出すの。カチ、カチ、カチ。", "normal");
  await quiz("clock");
  hush();

  moveNpc(1730);
  await walkTo(main, "右へ進んで、判定の門へ行こう", { id: "judge", x: 1560, y: 200, stop: 1440, label: "ここ！" }, extras, seen);
  await say("カチコ", "その「A」、大文字でいいの？ キーは同じでも、「A」と「a」は**ちがう文字**よ。", "think");
  await say("パチ", "え、そんなん、誰が決めるん？", "surprise");
  await say("カチコ", "ここよ。計算だけじゃなく、**判断**もCPUの仕事。さあ、見分けて！", "proud");
  await capsGame();
  await say("カチコ", "合格。Caps Lockだけオンだから、大文字の「A」で決まりね。", "happy");
  await quiz("cpu");
  hush();

  moveNpc(2370);
  await walkTo(main, "右へ進んで、時計塔へ行こう", { id: "clock", x: 2240, y: 74, stop: 2080, label: "ここ！" }, extras, seen);
  await say("カチコ", "で、図書館だっけ。保存の命令を出すのは、私じゃないわ。", "normal");
  await say("カチコ", "「保存して」と伝えるのは**人間**。つまり、あなたよ。", "proud");
  mood(heroA, "surprise");
  await say("", "「保存の命令書」を受け取った。");
  sfx("find");
  mood(heroA, "normal");
  await retryMissed();
  sfx("off");
  await say("", "──キーンコーン。外の世界から、下校のチャイムが聞こえる。");
  await say("カチコ", "大変、先生がパソコンの電源を切りに来る！", "surprise");
  await say("パチ", "電源が切れたら、オレ、また全部……。", "sad");
  await say("カチコ", "だから急ぎなさい！ 図書館はあっち！", "proud");
  await say("パチ", `走るで、${game.me}！`, "surprise");
  hush();
  await fade(true);
}
