/** 2章 合言葉の関所（パスワード、二要素認証、アクセス権） */
import { enter } from "./crew.ts";
import { codeGame, passGame, relayGame, sortGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { GATE_SKY, gateLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, leave, mood, moveTo, pachiA, say, walkTo, type Extra } from "./ui.ts";

export async function chapter2(seen: Set<string>): Promise<void> {
  const main = enter(gateLayers(), GATE_SKY), jo = addActor(main, "jo", 1420, 604);
  await fade(false);
  await say("パチ", "ここが「合言葉の関所」か。オレが本物やって、証明してもらうで！", "proud");
  await say("パチ", "……で、合言葉って何やったっけ。", "think");
  hush();
  const extras: Extra[] = [
    { id: "lock", x: 765, y: 230, stop: 640, talk: async () => {
      await say("パチ", "5回まちがえたら、しめ出しか。いけずやなあ。", "sad");
      await tell("何回でも試せると、いつかは当てられてしまう。**回数を限る**のも、守りの1つだ。");
      await say("パチ", "ほな、これもオレらを守っとるんか。", "surprise");
    } },
    { id: "finger", x: 1730, y: 160, stop: 1620, talk: async () => {
      await say("パチ", "指紋なら、忘れへんし、落とさへん。最強やん！", "happy");
      await tell("でも、もし指紋の情報が盗まれても、合言葉のように**取りかえられない**。");
      await say("パチ", "ほんまや。どれも、ええ所と困る所があるんやな。", "think");
    } },
  ];

  await walkTo(main, "右へ進んで、一の関所へ行こう", { x: 1420, y: 330, stop: 1130 }, extras, seen);
  await say("ジョーさん", "よう！ おれは番人の**ジョー**。口は軽いが、守りはかたいぜ。合言葉は？", "proud");
  await say("パチ", "……ごめん、忘れてもうた。", "sad");
  await say("ジョーさん", "おかしいな。**さっき来たパチ**は、「pachi」って一発で当てたぜ？", "think");
  mood(heroA, "surprise");
  await say("パチ", "それ、オレの名前そのまんまやん！ だれでも思いつくわ！", "surprise");
  await say("ジョーさん", "合言葉を決めたのは、記憶が飛ぶ前のおまえだぜ。ニセモンは、名前から当てたんだな。", "think");
  await say("パチ", "前のオレのアホー！", "sad");
  mood(heroA, "normal");
  await say("ジョーさん", "名前、誕生日、「1234」は、真っ先に試される。強い合言葉を、いっしょに作ろうぜ。", "normal");
  hush();
  await act(passGame);
  await say("ジョーさん", "上出来！ **長く**て、当てにくいのが一番だ。関係のない単語を、いくつかつなげる手もあるぜ。", "happy");
  await quiz("reuse");
  await say("ジョーさん", "だが、どんなに強い合言葉も、フィッシングでしゃべったら終わりだ。だから、二の関所を作った。", "normal");
  await say("ジョーさん", "ニセモンが通ったあとに、だけどな……。ついてきな！", "sad");
  hush();
  await moveTo(jo, 2390, 1500);

  await walkTo(main, "右へ進んで、二の関所へ行こう", { x: 2390, y: 330, stop: 2090 }, extras, seen);
  await say("ジョーさん", "本人かどうかを確かめることを、**認証**っていう。手がかりは3種類だ。", "normal");
  await say("ジョーさん", "**知っていること**、**持っている物**、**自分の体**。どれがどれか、わかるか？", "proud");
  hush();
  await act(() => sortGame("認証の3種類", "これは、どの種類の手がかり？", ["知っていること", "持っている物", "自分の体"], [
    { t: "暗証番号", a: 0, hint: "頭の中に**覚えておく**ものだ。" },
    { t: "指紋", a: 2, hint: "いつも**体についている**ものだ。" },
    { t: "自分のスマホに届く、確認番号", a: 1, hint: "番号を覚えていなくても、**スマホを持っていれば**わかる。" },
    { t: "顔", a: 2, hint: "カメラに**自分の体の一部**を見せる。" },
    { t: "銀行のカード", a: 1, hint: "さいふに入れて、**持ち歩く**物だ。" },
  ]));
  await say("ジョーさん", "ちがう種類を2つ組み合わせるのが、**二要素認証**。1つ盗まれても、もう1つで止まる。", "proud");
  await quiz("two");
  await say("パチ", "ほな、オレの体で証明や！ この顔を見てくれ！", "proud");
  await say("ジョーさん", "どれどれ……。だめだ、**登録された顔とちがう**。いなずまの向きが逆だ。", "surprise");
  mood(heroA, "surprise");
  await say("パチ", "逆なんは向こうや！ ……さては、**先に登録を書きかえた**な！？", "surprise");
  await say("ジョーさん", "合言葉で入ったやつが、顔も登録し直したのか。こりゃ、一本取られたぜ。", "sad");
  await say("パチ", "オレ、自分やのに、自分として入られへんの……？", "sad");
  await say("ジョーさん", `落ち着け。${game.me}は自分の登録がある。おまえが先に通りな。`, "normal");
  mood(heroA, "normal");
  hush();
  await act(codeGame);
  await say("ジョーさん", `よし、${game.me}は本人だ。パチには、${game.me}の連れとして**お客さん用の札**をやるよ。`, "happy");
  await say("ジョーさん", "入れるのは、村と図書館と工房だけ。だれがどこまで入れるかを決めるのが、**アクセス権**だ。", "normal");
  await quiz("guest");
  await say("ジョーさん", "行く前に、もう1つ。番号を電話で教えなくても、**盗まれる手口**がある。ニセの関所だ。", "think");
  await say("パチ", "関所まで、ニセモンがおるんか！", "surprise");
  hush();
  await act(relayGame);
  await quiz("relay");
  await say("ジョーさん", "そこで広まってきたのが、**パスキー**だ。合言葉も番号も、打ちこまない。", "proud");
  await say("ジョーさん", "スマホの中に、**その関所専用の鍵**を作っておく。使うときは、いつもの指紋や暗証番号で、スマホのロックを外すだけだ。", "normal");
  await say("パチ", "それやと、ニセの関所でも鍵を出してまうんちゃう？", "think");
  await say("ジョーさん", "ためしてみな。おまえがスマホの役だ。", "happy");
  hush();
  await act(() => sortGame("スマホになって確かめよう", "鍵を作った関所は「**sekisho.example**」。ここで、鍵は使える？", ["使える", "使えない"], [
    { t: "sekisyo.example", a: 1, hint: "1文字ずつ見くらべよう。「s**h**o」と「s**y**o」。" },
    { t: "sekisho.example", a: 0, hint: "鍵を作った関所と、**ぴったり同じ**名前だ。" },
    { t: "sekisho-example.nise.example", a: 1, hint: "本当の行き先は、最後の「**nise.example**」。別の人の場所だ。" },
  ]));
  await say("ジョーさん", "人の目はだまされても、スマホは**名前がちがえば鍵を出さない**。だから、ニセの関所に強いんだ。", "proud");
  await quiz("passkey");
  await say("ジョーさん", "スマホをなくしたときの備えだけは、先に確かめておけよ。", "normal");
  hush();

  await walkTo(main, "右へ進んで、村へ入ろう", { x: 2970, y: 20, stop: 2700 }, extras, seen);
  const nise = addActor(main, "nise", 2990, 545);
  await say("ニセパチ", "おっ、まだ追っかけてきとったん？ しつこいなあ。", "proud");
  mood(heroA, "surprise");
  await say("パチ", "出たな、ニセモン！ オレのまねして、何がしたいねん！", "surprise");
  await say("ニセパチ", "まね？ 登録上は、**オレがパチ**やで。ほな、村で一仕事してくるわ。", "happy");
  hush();
  sfx("jump");
  await moveTo(nise, 3700, 700);
  leave(nise);
  await tell("ニセパチの走ったあとに、とげとげの丸い粒が、ぱらぱらと落ちている。");
  mood(pachiA, "think");
  mood(heroA, "normal");
  await retryMissed();
  await say("パチ", "いやな予感がする。急ご！", "surprise");
  hush();
  await fade(true);
}
