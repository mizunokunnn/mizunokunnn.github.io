/** 3章 CPU工場（制御装置と演算装置、小数の誤差、OS） */
import { kachiko, oesu } from "./chars.ts";
import { capsGame, cpuGame, sortGame, tenthGame } from "./games2.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { W2, cpuLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addNpc, fade, heroA, hush, mood, moveNpc, say, setScene, setShot, setTalking, snapCamera, walkTo, type Extra } from "./ui.ts";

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
  await act(cpuGame);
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
  await act(capsGame);
  await say("カチコ", "合格。Caps Lockだけオンだから、大文字の「A」で決まりね。", "happy");
  await quiz("cpu");
  await say("パチ", "計算も判断も、絶対まちがえへんのやろ。CPUって無敵やな！", "happy");
  await say("カチコ", "……命令どおりには動くわ。でも、**小数**だけは、ちょっとね。", "sad");
  await say("カチコ", "0.1を0と1だけで表すと、どうなると思う？ やってみて。", "think");
  await act(tenthGame);
  await say("カチコ", "きりがないから、決まったけたで切るの。だから、ほんの少しずれる。これが**丸め誤差**よ。", "normal");
  await quiz("err");
  await say("カチコ", "図書館へ行くなら、時計塔の**オエスさん**に頼みなさい。私の仕事も、あの人が割りふってるの。", "normal");
  hush();

  addNpc(main, "オエスさん", oesu, 2370);
  await walkTo(main, "右へ進んで、時計塔へ行こう", { id: "clock", x: 2240, y: 74, stop: 2080, label: "ここ！" }, extras, seen);
  await say("オエスさん", "ようこそ。私はこのパソコンの**OS**、オエスです。みなさんの仕事の割りふりをしています。", "happy");
  await say("オエスさん", "ワープロやゲームなどの**アプリ**は、CPUやメモリを勝手には使えません。私が頼みを聞いて、順番と場所を決めます。", "normal");
  await say("パチ", "カチコがえらい急いどったんは、オエスさんが次々に仕事を回すからか！", "surprise");
  await say("オエスさん", "いつもお世話になっています。……おや、また頼みごとが届きました。仕分けを手伝ってください。", "proud");
  await act(() => sortGame("OS？ アプリ？", "これは、だれの仕事？", ["OS", "アプリ"], [
    { t: "文章を打って、文字の大きさを変える", a: 1, hint: "文章を作るのは、**ワープロ**のような、目的ごとのソフトの仕事。" },
    { t: "どのアプリに、CPUをいつ使わせるか決める", a: 0, hint: "アプリどうしで取り合いになる。**全体を見ている係**はどっち？" },
    { t: "アプリごとに、メモリの場所を割り当てる", a: 0, hint: "アプリが勝手に使うと、ほかのアプリの場所とぶつかってしまう。" },
    { t: "撮った写真を、明るくする", a: 1, hint: "写真を直すのは、目的が決まった**1つのソフト**の仕事。" },
    { t: "頼まれたデータを、ストレージに書きこむ", a: 0, hint: "どのアプリも、装置を使うときは**共通の係**に頼む。" },
  ]));
  await quiz("os");
  await say("オエスさん", "さて、「保存して」と伝えるのは**人間**、つまりあなたです。私はそれを受けて、図書館に頼みます。", "normal");
  mood(heroA, "surprise");
  await say("", "「保存の命令書」を受け取った。");
  sfx("find");
  mood(heroA, "normal");
  await retryMissed();
  sfx("off");
  await say("", "──キーンコーン。外の世界から、下校のチャイムが聞こえる。");
  await say("オエスさん", "大変です。先生が、パソコンの電源を切りに来ます！", "surprise");
  await say("パチ", "電源が切れたら、オレ、また全部……。", "sad");
  await say("オエスさん", "図書館には、話を通しておきます。さあ、急いで！", "proud");
  await say("パチ", `走るで、${game.me}！`, "surprise");
  hush();
  await fade(true);
}
