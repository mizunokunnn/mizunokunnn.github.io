/** 5章 2つの鍵の工房（公開鍵暗号、デジタル署名、電子証明書） */
import { enter } from "./crew.ts";
import { keyGame, signGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { FORGE_SKY, forgeLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, say, walkTo, type Extra } from "./ui.ts";

export async function chapter5(seen: Set<string>): Promise<void> {
  const main = enter(forgeLayers(), FORGE_SKY, ["neji", "hoko"]);
  addActor(main, "kou", 1420, 604);
  addActor(main, "himi", 2390, 604);
  await fade(false);
  await say("ホコリン", "ここが鍵の工房じゃ。ふたごの鍵が、住んどるんじゃよ。", "normal");
  await say("ネジまる", "鍵が2つ……。1つの鍵で閉め、同じ鍵で開けるものではないのでござるか？", "think");
  hush();
  const extras: Extra[] = [
    { id: "free", x: 765, y: 280, stop: 640, talk: async () => {
      await say("パチ", "鍵を「ご自由にどうぞ」やって！？ 不用心すぎるやろ！", "surprise");
      await tell("札の裏に「これは**公開鍵**です。配るための鍵です」と書いてある。");
      await say("パチ", "配ってええ鍵……？ そんなん、あるんかいな。", "think");
    } },
    { id: "room", x: 1730, y: 160, stop: 1620, talk: async () => {
      await tell("「秘密鍵の部屋　立入禁止」。中から、小さな声がする。「もれたら、作り直しだからね……」");
      await say("ネジまる", "秘密鍵がもれたら、その鍵は**使うのをやめて**、組ごと作り直すのでござる。", "normal");
      await say("パチ", "使い続けたら、悪者がなりすまし放題やもんな。", "think");
    } },
  ];

  await walkTo(main, "右へ進んで、工房をたずねよう", { x: 1420, y: 330, stop: 1130 }, extras, seen);
  await say("コウちゃん", "いらっしゃーい！ わたしは**公開鍵**のコウ！ はい、合鍵どうぞ！ あなたも！ あなたも！", "happy");
  await say("パチ", "配りすぎや！ 鍵って、ふつう隠すもんやろ！", "surprise");
  await say("コウちゃん", "だいじょうぶ！ わたしで閉めた箱は、**わたしでは開かない**の。開けられるのは、ふたごのヒミちゃんだけ。", "proud");
  await say("コウちゃん", "ヒミちゃんは**秘密鍵**。持ち主の所から、ぜったいに出ないんだ。", "normal");
  await say("ネジまる", "以前の旅では、閉めるのも開けるのも、**同じ鍵**でござった。", "think");
  await say("コウちゃん", "それは**共通鍵暗号**。速いけど、鍵をこっそり渡すのが大変でしょ？ わたしたちは**公開鍵暗号**！", "happy");
  hush();
  await act(keyGame);
  await say("コウちゃん", "すごーい、ばっちり！ 本物のインターネットでは、2つのやり方を組み合わせて使ってるよ。", "happy");
  await quiz("pub");
  await say("パチ", "ほんで、このサインの模様は、何なん？", "think");
  await say("コウちゃん", "それなら、ヒミちゃんの得意技だよ。奥の「サインの机」へどうぞ！", "normal");
  hush();

  await walkTo(main, "右へ進んで、サインの机へ行こう", { x: 2390, y: 330, stop: 2090 }, extras, seen);
  await say("ヒミちゃん", "……ヒミです。わたしは、だれにも貸せません。だから、できることがあるの。", "normal");
  await say("ヒミちゃん", "わたしが手紙に印をつけると、**持ち主本人が書いた証拠**になる。**デジタル署名**っていいます。", "proud");
  await say("ネジまる", "その印が本物かどうかは、どう調べるのでござるか？", "think");
  await say("ヒミちゃん", "みんなに配った**公開鍵**で、調べられるの。箱を閉めるのとは別の、もう1つの役目です。", "normal");
  await say("ヒミちゃん", "まずは、印のもとになる番号から見てみましょう。", "normal");
  hush();
  await act(signGame);
  await quiz("sign");
  await say("ホコリン", "じゃが、その公開鍵が、ニセモノの配ったものじゃったら、どうするんじゃ？", "think");
  await say("ヒミちゃん", "いい質問です。だから、信頼できる**認証局**が「この鍵は本人のもの」と**電子証明書**を出すの。", "happy");
  await quiz("cert");
  await say("ヒミちゃん", "この手紙の公開鍵にも、パチさんの証明書がついています。サインも、**本物**です。", "normal");
  mood(heroA, "happy");
  await say("パチ", "ほな、オレの秘密鍵があったら、証明できるんや！ ……で、**それ、どこにあるん？**", "surprise");
  await say("ヒミちゃん", "……さっきから、しっぽの先で、わたしの仲間の声がします。", "surprise");
  await tell("パチが、しっぽのプラグをひねる。中で、小さな銀色の鍵が光っていた。");
  sfx("find");
  await say("パチ", "**ずっと、持っとったんか……！** 忘れとっても、消えてへんかったんや！", "happy");
  await say("ネジまる", "日記は読まれても、その鍵は、一度もパチ殿から離れておらぬ！", "proud");
  hush();

  await walkTo(main, "右へ進んで、まん中の広場へ急ごう", { x: 2970, y: 20, stop: 2720 }, extras, seen);
  mood(heroA, "normal");
  await retryMissed();
  await say("パチ", `${game.me}、オレ、もう怖ないで。ニセモンと、**正面から勝負**や！`, "proud");
  hush();
  await fade(true);
}
