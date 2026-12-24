/** 5章 サーバーの城（暗号化、クライアントとサーバー） */
import { enter } from "./crew.ts";
import { cipherGame, sortGame } from "./games2.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { CASTLE_SKY, castleLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, say, walkTo, type Extra } from "./ui.ts";

export async function chapter5(seen: Set<string>): Promise<void> {
  const { main } = enter(castleLayers(), CASTLE_SKY);
  addActor(main, "nozo", 1390, 604);
  addActor(main, "saba", 2400, 604);
  await fade(false);
  await say("パチ", "着いた！ あの奥の城が、サーバーやな。", "happy");
  await say("ネジまる", "む、手前に怪しい船が止まっているでござる。", "think");
  hush();
  const extras: Extra[] = [
    { id: "power", x: 820, y: 230, stop: 720, talk: async () => {
      await say("ホコリン", "サーバーは夜中も休まん。停電しても止まらんように、**予備の電気**を用意しとるんじゃ。", "normal");
      await say("パチ", "予備の電気……オレの親せきかもしれん。", "happy");
    } },
    { id: "cloud", x: 1730, y: 180, stop: 1620, talk: async () => {
      await say("パチ", "「写真の倉庫」やって。スマホの写真を、ここに預けとるんか。", "surprise");
      await say("ホコリン", "ネットワークの向こうに預けて使うことを、**クラウド**というんじゃ。雲の上ではなく、本物の建物じゃよ。", "proud");
    } },
  ];

  await walkTo(main, "右へ進んで、怪しい船を調べよう", { x: 1390, y: 330, stop: 1100 }, extras, seen);
  await say("？？？", "へっへっへ。その荷物の中身、見せてもらうぜ！", "proud", "nozo");
  await say("ノゾキン", "おれは海賊ノゾキン。通りすがりの荷物を、**のぞき見**するのが趣味なのさ！", "happy");
  mood(heroA, "surprise");
  await say("パチ", "あかん、「きらい」だけ見られたら、ややこしいことになる！", "surprise");
  await say("ノゾキン", "どれどれ……「くりう」？ なんだこりゃ、**読めねえぞ！**", "surprise");
  mood(heroA, "normal");
  await say("ネジまる", "はっはっは。荷造りのとき、拙者が**鍵をかけておいた**のでござる！", "proud");
  await say("ネジまる", "中身を別の文字に変えて、鍵がないと読めなくする。**暗号化**というのでござる。", "normal");
  await say("パチ", "かっこええ！ オレもやりたい！", "happy");
  hush();
  await act(cipherGame);
  await say("ノゾキン", "ふん、10回くらい鍵を試せば、おれだって読めるじゃねえか。", "proud");
  await say("ネジまる", "今のは練習用。本物の暗号は、鍵の種類が**けた違い**に多いのでござる。", "proud");
  await quiz("keys");
  await say("ノゾキン", "ちぇっ。じゃあ、**にせの店**でも開いて、だまして入力させるか……。", "think");
  await say("パチ", "全部聞こえとるで！！", "surprise");
  await quiz("https");
  hush();

  await walkTo(main, "右へ進んで、サーバーの城へ行こう", { x: 2400, y: 330, stop: 2110 }, extras, seen);
  await say("サバ殿", "よくぞ参った！ 余が、この城の主、**サバ殿**である。", "proud");
  await say("ネジまる", "と、殿ーーっ！！", "surprise");
  await say("パチ", "サーバーやから、サバ……。だじゃれやん。", "think");
  await say("サバ殿", "余の仕事は、世界中からの**お願いに応える**こと。お願いする側を、**クライアント**と呼ぶ。", "normal");
  await say("サバ殿", "いそがしいのじゃ。どちらの仕事か、見分けてくれぬか。", "sad");
  hush();
  await act(() => sortGame("だれの仕事？", "これは、クライアントとサーバーの、どっちの仕事？", ["クライアント（スマホなど）", "サーバー"], [
    { t: "「このページを見せて」とお願いする", a: 0, hint: "お願いする側は、**手もとの機械**。" },
    { t: "お願いされたページを探して返す", a: 1, hint: "お願いに**応える側**の仕事。" },
    { t: "届いたメッセージを預かって、相手に渡す", a: 1, hint: "相手のスマホが電源オフでも、**預かっておける**のは？" },
    { t: "届いたメッセージを画面に表示する", a: 0, hint: "人が見る画面があるのは、**手もとの機械**。" },
  ]));
  await quiz("server");
  sfx("find");
  await tell("サバ殿は荷物を受け取り、宛先を「ソラのスマホ」に書きかえた。");
  await say("サバ殿", "これでよし。ソラのスマホは、今まさにつながっておる。急ぐがよい！", "happy");
  hush();

  await walkTo(main, "右へ進んで、ソラの家へ向かおう", { x: 2970, y: 70, stop: 2740 }, extras, seen);
  await say("ホコリン", "帰りの海は、スカーフにくくってもらうかの。", "normal");
  await retryMissed();
  await say("パチ", "いよいよや。ソラ、待っとってな！", "proud");
  hush();
  await fade(true);
}
