/** 6章 ぱらぱら劇場（動画、フレームレート、デジタルの特ちょう、総まとめ）と、結末 */
import { cloth, enter } from "./crew.ts";
import { fpsGame, frameGame, sortGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { roomSvg } from "./scenes.ts";
import { savedPicture, THEATER_SKY, theaterLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, calm, fade, heroA, hush, leave, mood, moveTo, say, setLook, setShot, wait, walkTo, type Extra } from "./ui.ts";

export async function chapter6(seen: Set<string>): Promise<void> {
  const { main, dot, hoko } = enter(theaterLayers(), THEATER_SKY);
  cloth(hoko, "20,000");
  const para = addActor(main, "para", 1240, 604);
  await fade(false);
  await say("パチ", "門の先は……劇場や！ 出口は、舞台の向こうみたいやで。", "surprise");
  await say("ホコリン", "では、布を広げよう。……よいしょ。", "normal");
  cloth(hoko, "");
  sfx("find");
  await tell("たたんだ布を**展開**した。省いた分は戻らないけれど、見た目も歌も、ほとんど変わらない。");
  await say("ドット", "ぷはー！ でられた！", "happy");
  hush();
  const extras: Extra[] = [
    { id: "poster", x: 820, y: 135, stop: 670, talk: async () => {
      await say("パチ", "3枚の絵を順に見ると、ボールがはねて見えるな。", "normal");
      await say("ホコリン", "教科書のすみに描いた、**ぱらぱらまんが**と同じじゃのう。先生に怒られたもんじゃ。", "happy");
      await say("パチ", "ホコリン、学校行ってたんかい！", "surprise");
    } },
    { id: "copy", x: 1730, y: 300, stop: 1590, talk: async () => {
      await tell("コピー機から、同じ絵が何枚も出てくる。100枚目も、**1枚目とまったく同じ**だ。");
      await quiz("copy");
    } },
  ];

  await walkTo(main, "右へ進んで、座長さんに会おう", { x: 1240, y: 330, stop: 960 }, extras, seen);
  setLook(150);
  await say("パラ座長", "ようこそ、ぱらぱら劇場へ！ 座長の**パラ**でございます。", "happy");
  await say("パラ座長", "ここは、**動く絵**の劇場。舞台で踊った者だけが、出口を通れる決まりです。", "proud");
  await say("ドット", "おどり……。おどってたきがする。でも、**うごきかた、わすれちゃった**。", "sad");
  await say("パラ座長", "ご安心を。少しずつ違う絵を、順番に見せれば、動きが生まれます。1枚の絵を**フレーム**といいます。", "normal");
  hush();
  await act(frameGame);
  await say("ドット", "あっ、おもいだした！ ぴょん、って！", "happy");
  await say("パラ座長", "すばらしい。では、1秒に何枚見せるか、お決めください。", "normal");
  hush();
  await act(fpsGame);
  await quiz("movie");
  mood(para, "happy");
  await say("パラ座長", "準備は整いました。ドットさん、どうぞ**大舞台**へ！", "happy");
  hush();

  await walkTo(main, "右へ進んで、大舞台へ行こう", { x: 2300, y: 100, stop: 1950 }, extras, seen);
  setShot(0.9);
  await say("パラ座長", "開演の前に、おさらいです。ここまでの旅を、思い出してください。", "normal");
  hush();
  await act(() => sortGame("旅のおさらい", "これは、どの仕事？", ["標本化", "量子化", "符号化", "圧縮"], [
    { t: "影を、8×8のます目に区切った", a: 0, hint: "ホーガン先生の仕事。**区切って**、値を取り出した。" },
    { t: "玉の高さを、いちばん近い段の数にした", a: 1, hint: "ノボルさんの仕事。**段の数**にそろえた。" },
    { t: "黄色を「111100」に直した", a: 2, hint: "オリヨさんの仕事。**0と1の並び**にした。" },
    { t: "メトロさんの合図で、波を1秒に何回も読んだ", a: 0, hint: "音の場合は、**時間**を区切って読み取った。" },
    { t: "同じ空の色を「200個」とまとめた", a: 3, hint: "ギュウさんの仕事。**データを小さく**した。" },
  ]));
  setLook(200);
  await say("ドット", "……いってくるね。みててね、ホコリン。", "happy");
  hush();
  await moveTo(dot, 2300, 1500);
  sfx("find");
  main.classList.add("lit");
  await tell("舞台に、光がともった。");
  hush();
  main.classList.add("dance");
  sfx("song");
  await wait(calm ? 100 : 1800);
  mood(heroA, "happy");
  await say("ドット", "**らららー、るーらり！**", "happy");
  await tell("色のついたドットが、声を出して、**くるくると踊っている。**");
  mood(hoko, "surprise");
  await say("ホコリン", "……夏の縁側。せみの声。わしの横で、歌って、踊って……。", "surprise");
  await say("ホコリン", "ああ……思い出した。**ヒナタじゃ。おぬしの名前は、ヒナタじゃ！**", "happy");
  main.classList.remove("dance");
  mood(heroA, "surprise");
  await say("ヒナタ", "……！ うん！ **ヒナタだよ！** ホコリン、やっと、よんでくれた！", "happy");
  mood(heroA, "happy");
  hush();
  await moveTo(dot, 2068, 900);
  setShot();
  await say("ホコリン", "忘れておって、すまんかったのう。ずいぶん、待たせてしもうた。", "sad");
  await say("ヒナタ", "ううん。でも、わたし、**かくかく**になっちゃった。もとのえと、ちがうでしょ？", "think");
  await say("ホコリン", "なあに。カクカクでも、**ヒナタはヒナタ**じゃ。笑った顔が、あのころのままじゃよ。", "happy");
  await say("パチ", "……オレ、泣いてへんで。これは、ほこりが目に入っただけや。", "sad");
  await say("ホコリン", "それは、わしのせいかのう。", "think");
  await quiz("paper");
  hush();

  await walkTo(main, "右へ進んで、出口へ行こう", { x: 2970, y: 80, stop: 2720 }, extras, seen);
  await retryMissed();
  await say("ホコリン", "ここから先は、画面の中じゃ。もう**色あせる心配はない**。わしのすみかもパソコンの中じゃから、毎日会いに来るよ。", "happy");
  await say("ヒナタ", `${game.me}、パチ、ありがとう！ いつでも、うたをききにきてね！`, "happy");
  await say("パチ", "ほんなら、ここでお別れやな。……デジタルのこと、オレ、ちょっとはくわしなったやろ？", "proud");
  await say("パチ", `${game.me}、また会おうな！ 大事なもんは、**消える前に残す**んやで！`, "happy");
  setLook(0);
  hush();
  sfx("zap");
  await fade(true, "white");
  leave(para);
  await epilogue();
}

async function epilogue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg(savedPicture());
  room.hidden = false;
  const pic = $<SVGGElement>(".newpic", room);
  pic.style.opacity = "0";
  await fade(false, "white");
  await tell("気がつくと、もとの部屋だった。画面の中で、**ホコリンとヒナタが並んで笑っている。**");
  room.classList.add("desk");
  await tell("でも、机の上のアルバムは……最後のページが、**真っ白**になっていた。");
  await tell("引き出しの奥から、古いクレヨンを出した。黄色、緑、うすむらさき。");
  hush();
  pic.style.opacity = "1";
  sfx("song");
  await wait(calm ? 100 : 2000);
  await tell("**ヒナタを、もう一度描いた。** 線は少しゆがんだけれど、ちゃんと笑っている。");
  await tell("それから、描いたばかりの絵を、すぐ写真に撮った。……**今度は、色あせる前に。**");
  hush();
  await fade(true);
  room.hidden = true;
  room.classList.remove("desk");
  room.replaceChildren();
}
