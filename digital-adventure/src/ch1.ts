/** はじまりと、1章 ますめの原っぱ（アナログとデジタル、画素、標本化、解像度） */
import { dotLook } from "./chars.ts";
import { resGame, traceGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { FIELD_SKY, FIELD_W, fieldLayers, roomSvg } from "./scenes.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, askName, calm, fade, goal, heroA, hush, join, mood, moveTo, pachiA, redraw, say, setFollow, setLook, setScene, setTalking, snapCamera, wait, walkTo, type Extra } from "./ui.ts";

// ---- はじまり ----
export async function prologue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg();
  room.hidden = false;
  await fade(false);
  await tell("夜。本だなの裏から、ほこりだらけの**古いアルバム**が出てきた。");
  await tell("最後のページの絵が、**消えかけている**。今のうちに、写真に撮っておこう。");
  hush();
  goal("「撮る」を押そう");
  const a = $<SVGGElement>(".akey", room);
  a.setAttribute("role", "button");
  a.setAttribute("tabindex", "0");
  a.setAttribute("aria-label", "撮る");
  room.classList.add("ready");
  await act(() => new Promise<void>((r) => {
    const key = (e: KeyboardEvent): void => {
      if ((e.key === "Enter" || (e.key === " " && e.target === a)) && !(e.target as Element).closest("#sound")) go();
    };
    const go = (): void => { removeEventListener("keydown", key); a.onclick = null; r(); };
    a.onclick = go;
    addEventListener("keydown", key);
  }));
  room.classList.remove("ready");
  goal("");
  a.classList.add("down");
  sfx("zap");
  await fade(true, "white");
  await fade(false, "white");
  await tell("パシャッ！ ……体が、絵のほうへ引っぱられる。");
  await tell("**ちぢんでいる！？**");
  hush();
  sfx("off");
  const box = room.getBoundingClientRect(), k = a.getBoundingClientRect();
  room.style.transformOrigin = `${k.left + k.width / 2 - box.left}px ${k.top - k.height * 2 - box.top}px`;
  room.classList.add("shrink");
  await wait(calm ? 100 : 1100);
  await fade(true);
  room.hidden = true;
  room.classList.remove("shrink");
  room.replaceChildren();
}

// ---- 1章 ----
export async function chapter1(seen: Set<string>): Promise<void> {
  dotLook.level = 0;
  const main = setScene(fieldLayers(), FIELD_W, 330, FIELD_SKY);
  const hoko = addActor(main, "hoko", 960, 604);
  addActor(main, "hogan", 1775, 604);
  addActor(main, "ren", 2510, 604);
  pachiA.el.classList.add("away");
  setTalking(true);
  setFollow(true);
  snapCamera();
  heroA.el.classList.add("fall");
  mood(heroA, "surprise");
  await fade(false);
  await wait(calm ? 100 : 700);
  heroA.el.classList.remove("fall");
  await tell("ぽふっ。落ちた場所は、**紙のにおい**がする原っぱだった。");
  pachiA.el.classList.remove("away");
  sfx("zap");
  await say("パチ", "おっ、きみも来たんか！ オレは**パチ**、電気の子や。", "happy");
  game.me = await askName("ここで会うたんも、何かの縁や。きみ、名前は？");
  mood(heroA, "happy");
  await say("パチ", `${game.me}か、ええ名前やな。……で、ここ、どこや？`, "think");
  mood(heroA, "normal");
  await say("パチ", "見てみ！ 空も草も、**クレヨンで描いてある**。オレら、アルバムの絵の中におるんやで！", "surprise");
  await say("？？？", "おーい、そこの若いの。ちょいと、来てくれんかのう。", "sad", "hoko");
  hush();

  const extras: Extra[] = [
    { id: "thermo", x: 620, y: 170, stop: 500, talk: async () => {
      await say("パチ", "温度計が2つあるで。左は**赤い線の長さ**、右は**数字**や。", "normal");
      await tell("左の線は、23℃と24℃の間でも、なめらかに動いている。右の数字は「23」のままだ。");
      await say("パチ", "右は**区切りのええ数**だけで表しとるんやな。読みやすいけど、間のことはわからんわ。", "think");
    } },
    { id: "tree", x: 1440, y: 235, stop: 1310, talk: async () => {
      await say("パチ", "うわ、木が**四角います**だけでできとる！", "surprise");
      await tell("近くで見ると、ただの四角の集まり。離れて見ると、ちゃんとリンゴの木に見える。");
      await say("パチ", "スマホの写真も、ぐーっと拡大したら四角が見えるもんな。あれといっしょや。", "proud");
    } },
  ];

  await walkTo(main, "右へ進んで、声の主に会おう", { x: 960, y: 370, stop: 745 }, extras, seen);
  setLook(150);
  await say("ホコリン", "よう来てくれたのう。わしは**ホコリン**。この絵は、わしの大事な思い出なんじゃ。", "normal");
  await say("ホコリン", "じゃが、紙の絵は、年月がたつと**色あせて**しまう。ほれ、あちこち消えかけておる。", "sad");
  await say("ホコリン", "この額には、わしの友だちが描いてあった。それがもう、**影しか残っておらん**。", "sad");
  await say("パチ", "その友だちって、だれなん？", "think");
  await say("ホコリン", "それが……**思い出せん**のじゃ。絵さえ見れば、すぐにわかるんじゃがのう。", "sad");
  mood(heroA, "sad");
  await say("パチ", "ん？ 向こうの草や木、**カクカク**になっとるで！ だれかが、絵をこわしとるんちゃうか！", "surprise");
  mood(heroA, "surprise");
  await say("パチ", "犯人は、きっと「**デジタル**」や。オレ、くわしいねん。", "proud");
  await quiz("digital");
  await say("ホコリン", "わしも連れていっておくれ。友だちのことが、心配でのう。", "normal");
  join(hoko);
  hush();

  await walkTo(main, "右へ進んで、犯人をさがそう", { x: 1740, y: 340, stop: 1500 }, extras, seen);
  setLook(170);
  await say("？？？", "ふむふむ。ここは緑、ここも緑。……よし、写せました。", "normal", "hogan");
  await say("パチ", "おったで！ あんたが犯人か！ 絵をカクカクにして、どないするつもりや！", "surprise");
  await say("ホーガン先生", "とんでもない！ わたしは方眼紙の**ホーガン**。絵が**消える前に、写している**のです。", "surprise");
  await say("ホーガン先生", "絵をます目に区切って、1ますに1つずつ色を記録する。このますの1つを、**画素**（ピクセル）といいます。", "normal");
  await say("ホーガン先生", "こうして、決まった間かくで値を取り出すことが、**標本化**。数にして残せば、もう**色あせません**。", "proud");
  await say("パチ", "こわしとるんやのうて、**助けとった**んか。……すんませんでした。", "sad");
  await say("ホコリン", "なんと。それなら、わしの友だちも写せるかのう？", "surprise");
  await say("ホーガン先生", "やってみましょう。影が、すっかり消えてしまう前に！", "happy");
  hush();
  await act(traceGame);
  const dot = addActor(main, "dot", 1628, 604);
  sfx("jump");
  dot.el.classList.add("pop");
  await tell("写した絵が、**ぴょこんと起き上がった！**");
  mood(heroA, "surprise");
  await say("パチ", "動いたで！ ……なんやこれ。カニ？ ロボット？", "surprise");
  await say("？？？", "……？", "surprise", "dot");
  await tell("声は出ないらしい。四角い目で、じっとこちらを見ている。");
  await say("パチ", "点々でできとるから、名前は**ドット**でどうや！", "happy");
  mood(heroA, "happy");
  await say("ドット", "……！", "happy");
  await say("ホコリン", "はて。わしの友だちは、こんなに**角ばって**おったかのう。", "think");
  mood(heroA, "normal");
  await say("ホーガン先生", "8×8の64ますでは、粗すぎるのです。細かい形が、ますの中で**つぶれて**しまいました。", "think");
  await quiz("same");
  await say("ホーガン先生", "もっと細かいます目なら、この先の**レンさん**が持っていますよ。道しるべの所です。", "normal");
  await say("パチ", "よっしゃ。ドット、ついといで！", "happy");
  join(dot);
  mood(dot, "happy");
  hush();

  await walkTo(main, "右へ進んで、レンさんをさがそう", { x: 2510, y: 330, stop: 2230 }, extras, seen);
  setLook(170);
  await say("レンさん", "はーい、虫めがねの**レン**だよ。細かいことなら、まかせて！", "happy");
  await say("パチ", "ドットを、もっと**くっきり**させたいねん！", "normal");
  await say("レンさん", "いいよ。でも、先に手伝って！ 道しるべを写したら、**読めなくなっちゃった**の。", "sad");
  await say("レンさん", "ます目の細かさを、**解像度**っていうんだ。ちょうどいい細かさを、さがしてくれる？", "normal");
  hush();
  await act(resGame);
  main.classList.add("sharp");
  sfx("find");
  await say("レンさん", "読めた！ 次の行き先は「**色の工房**」だね。ありがとう！", "happy");
  await quiz("four");
  await say("パチ", "ほな、ドットも頼むわ。**今のドットを引きのばす**だけでええで。簡単やろ？", "proud");
  await quiz("zoom");
  await say("レンさん", "そういうこと。だから、**元の影**を、細かいます目で写し直すよ。ドット、前へどうぞ！", "normal");
  hush();
  await moveTo(dot, 2368, 1100);
  sfx("zap");
  await fade(true, "white");
  dotLook.level = 1;
  redraw(dot, "surprise");
  await fade(false, "white");
  mood(heroA, "surprise");
  await say("ドット", "……！！", "surprise");
  await tell("ぼんやりしていたドットに、**花びら**と、まるい顔が見えてきた。");
  await say("パチ", "花や！ ドット、きみ、**花の子**やったんか！", "happy");
  mood(heroA, "happy");
  await say("ドット", "……！", "happy");
  await say("ホコリン", "おお……その花びら……。もうちょっとで、思い出せそうなんじゃが……。", "think");
  await say("ホコリン", "**何色**だったかのう。色さえわかれば……。", "sad");
  mood(heroA, "normal");
  await retryMissed();
  sfx("off");
  main.classList.add("fading");
  mood(heroA, "surprise");
  await tell("そのとき、冷たい風がふいて、**原っぱの色が、すうっとうすくなった。**");
  await say("レンさん", "まただ……。どんどん消えるのが、早くなってる！", "sad");
  await say("パチ", "あかん！ 急がんと、絵がまるごと**真っ白**になってまう！", "surprise");
  mood(heroA, "normal");
  await say("パチ", `次は「色の工房」やな。${game.me}、ドット、行くで！`, "proud");
  hush();
  await fade(true);
}
