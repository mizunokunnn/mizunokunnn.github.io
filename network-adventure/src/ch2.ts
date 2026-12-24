/** 2章 ルーターの家（IPアドレスとDNS） */
import { enter } from "./crew.ts";
import { addressGame, dnsGame } from "./games2.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { HOUSE_SKY, houseLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, say, walkTo, type Extra } from "./ui.ts";

export async function chapter2(seen: Set<string>): Promise<void> {
  const { main } = enter(houseLayers(), HOUSE_SKY);
  addActor(main, "rou", 1390, 604);
  addActor(main, "fuku", 2400, 604);
  await fade(false);
  await say("パチ", "ケーブルを抜けたら、えらいおしゃれな所に出たなあ。", "surprise");
  await say("ホコリン", "ここが、家の出口じゃ。家じゅうの機械が、みんなここにつながっとる。", "normal");
  hush();
  const extras: Extra[] = [
    { id: "onu", x: 820, y: 300, stop: 720, talk: async () => {
      await say("ホコリン", "これは**ONU**。家の中の電気の合図と、外を走る**光の合図**を、変えっこする箱じゃ。", "normal");
      await say("パチ", "オレ、ここから先は光になるん？ ピカピカのパチや！", "happy");
    } },
    { id: "names", x: 1730, y: 170, stop: 1620, talk: async () => {
      await say("ネジまる", "この家でつながっている機械の一覧でござる。1台ずつ、番号がちがう。", "normal");
      await say("パチ", "冷蔵庫までおる！ 何をしゃべっとるんやろ。", "surprise");
      await say("ホコリン", "身の回りの物がネットワークにつながるのを、**IoT**というんじゃ。", "proud");
    } },
  ];

  await walkTo(main, "右へ進んで、ルーターの家へ行こう", { x: 1390, y: 330, stop: 1100 }, extras, seen);
  await say("ルーさん", "おかえりなさいませ。わたくし、**ルーター**のルーと申します。", "happy");
  await say("ルーさん", "家の中のネットワークと、外のネットワーク。その境目で、荷物の行き先を見ております。", "normal");
  await say("パチ", "ソラに届けたいねん。宛先は、ばっちり「ソラ」って書いといたで！", "proud");
  await say("ルーさん", "おそれながら、それでは届きません。宛先は**IPアドレス**でお願いいたします。", "sad");
  await say("ルーさん", "ネットワークの中で機械を見分ける、住所のような番号でございます。", "normal");
  hush();
  await act(addressGame);
  mood(heroA, "happy");
  await say("ルーさん", "お見事です。家の中あてはそのまま、外あては外へ。それがルーターの仕事でございます。", "happy");
  await say("ルーさん", "今の番号は、**IPv4**という形。もっと長い**IPv6**も、広く使われております。", "normal");
  await quiz("router");
  await quiz("ip");
  await say("ルーさん", "行き先の番号は、奥の「名前の案内所」でお調べください。", "normal");
  hush();

  await walkTo(main, "右へ進んで、名前の案内所へ行こう", { x: 2400, y: 330, stop: 2110 }, extras, seen);
  await say("フクロ先生", "ホウホウ、いらっしゃい。ここは名前から番号を引く案内所、**DNS**じゃ。", "normal");
  await say("パチ", "先生、ソラのスマホの番号を教えて！", "happy");
  await say("フクロ先生", "メッセージは、まずアプリの**サーバー**へ送るんじゃ。そこから、ソラのスマホへ届く。", "think");
  await say("フクロ先生", "サーバーの名前は「chat.example.jp」。よく似た名前が多いから、気をつけるんじゃぞ。", "normal");
  hush();
  await act(dnsGame);
  sfx("find");
  await tell("4つの荷札に、宛先「203.0.113.25」を書きこんだ。");
  await say("フクロ先生", "そっくりな名前で、**にせのサイト**へ連れていく悪者もおる。1文字ずつ見るんじゃ。", "think");
  await quiz("dns");
  hush();

  await walkTo(main, "右へ進んで、外の世界へ出よう", { x: 2970, y: 350, stop: 2740 }, extras, seen);
  await say("ネジまる", "ルー殿の体にも、ネジ穴が……む、全部ふさがっておる。拙者の穴ではないでござる。", "sad");
  await say("ホコリン", "あせらんでいい。世界は広いんじゃ。", "normal");
  await retryMissed();
  await say("パチ", "よっしゃ、番号もわかった。いよいよ外の世界や！", "proud");
  hush();
  await fade(true);
}
