/** 4章 ストレージ図書館（補助記憶装置）。物語の山場 */
import { shimau } from "./chars.ts";
import { folderGame, loadGame, sortGame } from "./games2.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { W2, libraryLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addNpc, fade, heroA, hush, mood, moveNpc, pachiA, say, setScene, setShot, setTalking, snapCamera, wait, walkTo, type Extra } from "./ui.ts";

export async function chapter4(seen: Set<string>): Promise<void> {
  const main = setScene(libraryLayers(), W2, 330);
  addNpc(main, "シマウ館長", shimau, 980);
  heroA.el.classList.add("hasA", "coded", "code8");
  setShot(58, 0.8);
  setTalking(true);
  snapCamera();
  await fade(false);
  await say("パチ", "はあ、はあ……。着いた、ストレージ図書館や！", "surprise");
  await say("パチ", "めっちゃ広いのに、しーんとしとる。工場と全然ちゃうな。", "normal");
  hush();
  const extras: Extra[] = [
    { id: "ssd", x: 560, y: 300, stop: 440, talk: async () => {
      await say("パチ", "**SSD**や。電気の力で書きこむ本棚で、中に動く部品がないねん。", "normal");
      await say("パチ", "せやから速いし、揺れにも強い。オレ、電気の子やから親近感わくわ。", "happy");
    } },
    { id: "hdd", x: 1230, y: 234, stop: 1110, talk: async () => {
      await say("パチ", "**ハードディスク**や。円盤がぐるぐる回っとる！", "surprise");
      await say("パチ", "磁石の力で書きこむねん。たくさんしまえるけど、動いとるときに落としたらあかんで。", "think");
    } },
  ];

  await walkTo(main, "受付で、シマウ館長に会おう", { id: "desk", x: 930, y: 280, stop: 690, label: "ここ！" }, extras, seen);
  await say("シマウ館長", "……ようこそ。館長の、シマウです。何でも、しまう、シマウです。", "normal");
  await say("パチ", "館長、急いどるねん！ 先生が電源を切りに来るんや！", "surprise");
  await say("シマウ館長", "……私は、ゆっくりです。ですが、しまったものは、忘れません。", "happy");
  await say("シマウ館長", "まず、町と図書館の、ちがいを、確かめましょう。", "normal");
  await act(() => sortGame("メモリ？ ストレージ？", "この説明は、どっちのこと？", ["メモリの町", "ストレージ図書館"], [
    { t: "電源を切ると、中身が消える", a: 0, hint: "バンチさんが「電気が止まった夜は**空っぽ**」と言っていた。" },
    { t: "写真を何年もとっておく", a: 1, hint: "電源を切っても**残る**のはどっち？" },
    { t: "作業中のデータを広げておく", a: 0, hint: "**机**の役目をするのはどっち？" },
    { t: "読み書きがとても速い", a: 0, hint: "館長は「私は**ゆっくり**」と言っている。" },
    { t: "ふつう、入る量がずっと多い", a: 1, hint: "**本棚**の役目をするのはどっち？" },
  ]));
  await quiz("save");
  await quiz("ssd");
  hush();

  moveNpc(1725);
  await walkTo(main, "右へ進んで、フォルダの木へ行こう", { id: "tree", x: 1580, y: 66, stop: 1430, label: "ここ！" }, extras, seen);
  await say("シマウ館長", "……ここが、フォルダの木です。枝をたどれば、必ず、見つかります。", "normal");
  await say("シマウ館長", "まず、あなたの**レポート**を。「A」の1文字だけでも、りっぱなレポートです。", "happy");
  await act(folderGame);
  await quiz("name");
  hush();

  moveNpc(2370);
  await walkTo(main, "急いで、消えない本棚へ行こう", { id: "save", x: 2240, y: 74, stop: 2080, label: "ここ！" }, extras, seen);
  await say("", "コツ、コツ、コツ……。先生の足音が近づいてくる。");
  await say("パチ", "もう来てもうた！ オレ、また忘れるんか。", "sad");
  mood(heroA, "surprise");
  await say("シマウ館長", "……思い出も、しまえます。命令書は、お持ちですか。", "normal");
  await say("", "あわてて「保存の命令書」に書いた。ファイル名は**「パチの思い出」**。");
  await say("パチ", `${game.me}……。オレのことまで、保存してくれるん？`, "surprise");
  sfx("find");
  await say("シマウ館長", "……たしかに、おあずかりしました。", "happy");
  hush();
  sfx("off");
  mood(pachiA, "sad");
  await fade(true, "cut");
  await wait(1200);
  await say("", "──プツン。電源が切れた。");
  await say("", "真っ暗な中、メモリの町の明かりも、工場の音も消えた。");
  await say("", "……けれど、図書館の本だけは、1冊も消えていない。");
  await say("", "「あれ、まだ誰か使ってたのか」。先生の声がして、もう一度、電源が入った。");
  hush();
  mood(pachiA, "happy");
  mood(heroA, "sad");
  await fade(false, "cut");
  await wait(600);
  await say("パチ", "はじめまして！ オレはパチ。電気の子や。", "happy");
  await say("パチ", "で、自分、名前は？ ……どないしたん、そんな顔して。", "think");
  await say("シマウ館長", "……大丈夫。本は、ここに、ありますよ。", "happy");
  mood(heroA, "normal");
  await act(() => loadGame(game.me));
  await say("パチ", "…………あ。", "surprise");
  await say("パチ", `クッキーの岩。せっかちなカチコ。それから……**${game.me}！**`, "surprise");
  mood(heroA, "happy");
  sfx("ok");
  await say("パチ", `${game.me}や！ 覚えとる、全部覚えとるで！`, "happy");
  await say("パチ", "忘れへんのやない。忘れても、**また読みこんだらええ**んやな。", "happy");
  await retryMissed();
  await say("シマウ館長", "……「A」も、無事です。さあ、画面へ。", "normal");
  hush();
  await fade(true);
}
