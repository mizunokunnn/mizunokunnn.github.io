/** 3章 かぜひき村（マルウェア、ぜい弱性と更新） */
import { enter } from "./crew.ts";
import { careGame, patchGame, sortGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { VILLAGE_SKY, villageLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, join, mood, moveTo, say, setLook, walkTo, type Extra } from "./ui.ts";

export async function chapter3(seen: Set<string>): Promise<void> {
  const main = enter(villageLayers(), VILLAGE_SKY);
  const foru = addActor(main, "foru", 1420, 604), waku = addActor(main, "waku", 2400, 604);
  mood(foru, "sad");
  await fade(false);
  await tell("村のあちこちから、くしゃみが聞こえてくる。");
  await say("パチ", "みんな、かぜひいとるやん。さっきの、とげとげの粒のせいか？", "surprise");
  hush();
  const extras: Extra[] = [
    { id: "usb", x: 765, y: 360, stop: 640, talk: async () => {
      await say("パチ", "USBメモリが落ちとる。中を見たら、持ち主がわかるんちゃう？", "happy");
      await tell("待った。**わざと落とした**ものかもしれない。つないだだけで、感染することもある。");
      await say("パチ", "拾い食いはあかん、いうことやな。先生に届けとこ。", "think");
    } },
    { id: "app", x: 1730, y: 200, stop: 1620, talk: async () => {
      await say("パチ", "「人気アプリ」やのに、利用者0人やん。", "think");
      await tell("アプリを入れる前に、**作った人、評判、求められる許可**を確かめよう。");
      await say("パチ", "充電のアプリが、連絡先を全部見せろって言うとる。……なんでや！", "surprise");
    } },
  ];

  await walkTo(main, "右へ進んで、フォルさんの家へ行こう", { x: 1420, y: 330, stop: 1130 }, extras, seen);
  await say("フォルさん", "はっくしょん！ うう、フォルダの**フォル**です。中の書類が、ぐちゃぐちゃで……。", "sad");
  await say("パチ", "何があったん？", "surprise");
  await say("フォルさん", "パチさんが「無料のゲームやで」ってくれたんです。開いたら、急に寒気がして。", "sad");
  await say("パチ", "それはニセモンや！ オレは、なんもあげてへん！", "surprise");
  await quiz("trojan");
  await say("フォルさん", "このままだと、お隣にもうつっちゃう。ワク先生を、呼んできてください……。", "sad");
  hush();

  await walkTo(main, "右へ進んで、ワク先生を呼ぼう", { x: 2400, y: 330, stop: 2100 }, extras, seen);
  await say("ワク先生", "話は聞きました。医者のワクです。人は私を、**ウイルス対策ソフト**とも呼びます。", "normal");
  await say("ワク先生", "悪さをするプログラムを、まとめて**マルウェア**といいます。種類を見分けてみましょう。", "normal");
  await say("ワク先生", "**ウイルス**は、ほかのファイルにくっついて増えます。**ワーム**は、自分だけで広がります。", "think");
  await say("ワク先生", "そして**トロイの木馬**は、便利なふりをして入りこみます。", "normal");
  hush();
  await act(() => sortGame("診察を手伝おう", "この症状は、どの種類？", ["ウイルス", "ワーム", "トロイの木馬"], [
    { t: "無料ゲームのふりをして、中で書類を盗んでいた", a: 2, hint: "**便利なふり、楽しいふり**をして入りこんだ。" },
    { t: "文書ファイルにくっつき、開くたびにほかの文書にもくっついた", a: 0, hint: "**ほかのファイルにくっついて**増えている。" },
    { t: "だれも何も開いていないのに、ネットワークを通って村中に広がった", a: 1, hint: "くっつく相手も要らない。**自分だけで**広がった。" },
  ]));
  await say("ワク先生", "お見事。フォルさんは、トロイの木馬ですね。すぐ手当てをしましょう。", "happy");
  hush();
  await act(careGame);
  mood(foru, "happy");
  main.classList.add("clean");
  sfx("find");
  await tell("村をただよっていた粒が、すっと消えた。");
  await quiz("silent");
  await say("ワク先生", "ですが、困りました。村の壁に**穴**が開いていて、また入ってきます。", "sad");
  await say("ワク先生", "私の薬は、知らない病気には効かないこともある。穴を、ふさがなければ。", "think");
  await say("？？？", "穴と聞いては、だまっておれぬ！", "proud", "neji");
  hush();
  sfx("zap");
  await fade(true, "white");
  const neji = addActor(main, "neji", heroA.x - 330, 604);
  await fade(false, "white");
  mood(heroA, "surprise");
  await say("ネジまる", "ソラ殿の家から、更新の荷物に乗って参った。拙者は、**ネジまるの分身・第2号**でござる！", "proud");
  await say("パチ", "ネジの……だれ？ なんや知らんけど、**なつかしい**気がするわ。", "think");
  await say("ネジまる", "本物の拙者は、はまる穴を見つけて元気にしておる。その技を、みなに配っているのでござる。", "happy");
  mood(heroA, "happy");
  join(neji);
  hush();
  await moveTo(waku, 2850, 1000);

  await walkTo(main, "右へ進んで、壁の穴をふさごう", { x: 2660, y: 160, stop: 2560 }, extras, seen);
  mood(heroA, "normal");
  setLook(120);
  await say("ネジまる", "これは、作った者も気づかなかった弱点。悪者は、こういう穴をねらうのでござる。", "think");
  hush();
  await act(patchGame);
  main.classList.add("plugged");
  await say("ネジまる", "弱点をふさぐ部品を配って当てる。これが**更新（アップデート）**でござる！", "proud");
  await quiz("update");
  await retryMissed();
  await say("ワク先生", "薬と、壁の修理。両方そろって、やっと安心できます。ありがとう。", "happy");
  await tell("そのとき、門の向こうから、**凍るような風**が吹いてきた。");
  await say("パチ", "さむっ！ この先は図書館やんな？ なんで氷が……。", "surprise");
  await say("ネジまる", `拙者も同行いたす。${game.me}殿、参ろう！`, "proud");
  setLook(0);
  hush();
  await fade(true);
}
