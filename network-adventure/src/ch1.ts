/** はじまりと、1章 荷物乗り場（パケット） */
import { orderGame, shareGame, tagGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { STATION_W, cableLayers, roomSvg, stationLayers } from "./scenes.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, askName, calm, fade, goal, heroA, hush, join, load, mood, pachiA, say, setFollow, setScene, setShot, setTalking, snapCamera, wait, walkTo, type Extra } from "./ui.ts";

// ---- はじまり ----
export async function prologue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg();
  room.hidden = false;
  await fade(false);
  await tell("夜。昼間にケンカした友だちの**ソラ**から、メッセージが来た。");
  await tell("きらいなわけ、ない。急いで返事を打った。");
  hush();
  goal("「送信」を押そう");
  const a = $<SVGGElement>(".akey", room);
  a.setAttribute("role", "button");
  a.setAttribute("tabindex", "0");
  a.setAttribute("aria-label", "送信ボタン");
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
  await tell("バチッ！ ……体が、画面に引っぱられる。");
  await tell("**またちぢんでいる！**");
  hush();
  sfx("off");
  const box = room.getBoundingClientRect(), k = a.getBoundingClientRect();
  room.style.transformOrigin = `${k.left + k.width / 2 - box.left}px ${k.top + k.height / 2 - box.top}px`;
  room.classList.add("shrink");
  await wait(calm ? 100 : 1100);
  await fade(true);
  room.hidden = true;
  room.classList.remove("shrink");
  room.replaceChildren();
}

// ---- 1章 ----
export async function chapter1(seen: Set<string>): Promise<void> {
  const main = setScene(stationLayers(), STATION_W, 330);
  const neji = addActor(main, "neji", 1150, 604);
  const hoko = addActor(main, "hoko", 2590, 604);
  pachiA.el.classList.add("away");
  setTalking(true);
  setFollow(true);
  snapCamera();
  load(heroA, "ソラが\nきらいじゃない", 0, true);
  heroA.el.classList.add("fall");
  mood(heroA, "surprise");
  await fade(false);
  await wait(calm ? 100 : 700);
  heroA.el.classList.remove("fall");
  await tell("どすん。落ちた場所は、パソコンの出口の近くだった。");
  pachiA.el.classList.remove("away");
  sfx("zap");
  await say("パチ", "お、また会うたな！ ……会うたこと、あるよな？", "happy");
  mood(heroA, "normal");
  await say("パチ", "オレはパチ、電気の子や。電気がとぎれると、覚えとること全部飛んでまうねん。", "think");
  game.me = await askName("せやから、もっぺん名前教えて！");
  await say("パチ", `${game.me}やな、よっしゃ。……頭の上のでっかい箱、何？`, "surprise");
  await tell("ソラへの返事を、うっかり持ってきてしまった。");
  await say("パチ", "ほな、オレらで直接届けたらええやん！ 届いたら、体も元に戻るやろ。たぶん。", "happy");
  await say("パチ", "ここから先は**ネットワーク**。機械どうしをつないで、情報をやりとりするしくみや。", "normal");
  await say("パチ", "……外に出るんは、オレも初めてやけどな。まあ任しとき！", "proud");
  await quiz("wifi");
  hush();

  const extras: Extra[] = [
    { id: "lamp", x: 620, y: 262, stop: 520, talk: async () => {
      await say("パチ", "チカチカしとる。壊れとるんちゃう？", "surprise");
      await tell("よく見ると、荷物が線を通るたびに光っている。");
      await say("パチ", "……つまり、**通信しとる最中のしるし**や。もちろん知っとったで。", "proud");
    } },
    { id: "lost", x: 1530, y: 470, stop: 1420, talk: async () => {
      await say("ネジまる", "荷札のない荷物でござる。だれに届けるのか、だれが送ったのかもわからぬ。", "sad");
      await say("パチ", "それやと、送ることも返すこともできへんなあ。", "sad");
    } },
  ];

  await walkTo(main, "右へ進んで、荷造り所へ行こう", { x: 1150, y: 360, stop: 880 }, extras, seen);
  await say("？？？", "待たれい！ その荷物、大きすぎるでござる！", "surprise", "neji");
  await say("ネジまる", "拙者はネジまる。はまる穴を探す旅の途中、ここで荷造りを手伝っておる。", "proud");
  await say("パチ", "ネジなのに、どこから落ちてきたん？", "think");
  await say("ネジまる", "……それがわからぬから、旅をしておるのでござる。", "sad");
  await say("ネジまる", "この先の線は、みなで使う1本道。大きいまま通ると、どうなるか。試してみるでござる。", "normal");
  hush();
  await act(shareGame);
  load(heroA, "", 0, true);
  load(heroA, "ソラが");
  load(heroA, "ない", 0, true);
  load(pachiA, "きらい");
  load(neji, "じゃ");
  mood(heroA, "happy");
  await say("ネジまる", "見事！ 小さく分けた荷物を**パケット**と呼ぶ。英語で「小包」という意味でござる。", "happy");
  await quiz("split");
  await say("パチ", "ところで、なんでオレが「きらい」の係なん？", "sad");
  await say("ネジまる", "細かいことは気にするな。拙者も手伝うでござる。旅の先に、はまる穴があるかもしれぬ。", "proud");
  await say("ネジまる", "次は荷札でござる。荷札のない荷物は、迷子になるゆえ。", "normal");
  join(neji);
  hush();

  await walkTo(main, "右へ進んで、荷札マシンへ行こう", { x: 2010, y: 140, stop: 1790 }, extras, seen);
  await say("パチ", "4つに分けたけど、届いた先でちゃんと元に戻るん？", "think");
  await say("ネジまる", "よい問いでござる。先に着いた荷物を、見てみるでござる。", "normal");
  hush();
  await act(orderGame);
  await quiz("order");
  await say("ネジまる", "では荷札を作るでござる。何を書けばよいか、もうおわかりのはず。", "proud");
  hush();
  await act(() => tagGame(game.me));
  load(heroA, "ソラが", 1);
  load(heroA, "ない", 4, true);
  load(pachiA, "きらい", 2);
  load(neji, "じゃ", 3);
  sfx("find");
  await say("パチ", "よっしゃ、荷札もついた！ ……あれ、荷物は4つやのに、オレら3人しかおらんで。", "surprise");
  await say("ネジまる", "運び手が、あと1人ほしいでござるな。", "think");
  hush();

  await walkTo(main, "右へ進んで、線の出口へ行こう", { x: 2590, y: 340, stop: 2390 }, extras, seen);
  await say("パチ", "なんか、もこもこしたもんが落ちとるで。", "surprise");
  await say("？？？", "落ちとるんじゃない。住んどるんじゃ。", "normal", "hoko");
  await say("ホコリン", "わしはホコリン。ここに10年おる。出ていく荷物は、みんな見送ってきたのう。", "normal");
  await say("ホコリン", "……はて。おぬしら、前にどこかで会うたかのう？", "think");
  await say("パチ", "オレに聞かんといて。すぐ忘れてまうねん。", "normal");
  await say("パチ", "じいちゃん、ほな外の道もくわしいん？", "happy");
  await say("ホコリン", "行ったことはないが、話はよく聞いとる。……たまには、旅もいいのう。", "happy");
  load(heroA, "", 0, true);
  load(hoko, "ない", 4);
  sfx("find");
  await tell("ホコリンが「ない」の荷物を持ってくれた。");
  await say("ネジまる", "ご老体、くれぐれもなくさぬよう。「ない」が消えると、残るのは……", "think");
  await say("パチ", "「ソラが、きらい、じゃ」。……**逆の意味になっとるやん！**", "surprise");
  await say("ホコリン", "心配いらんよぉ。わしが苦手なのは、**風**だけじゃ。", "normal");
  main.classList.add("gusted");
  sfx("jump");
  await say("ホコリン", "お、おお、ファンの風が……！", "surprise");
  main.classList.remove("gusted");
  await say("パチ", "めっちゃ不安や……。", "sad");
  join(hoko);
  hush();
  await fade(true);
  await cable();
}

async function cable(): Promise<void> {
  const main = setScene(cableLayers(), 2600, 700);
  const neji = addActor(main, "neji", 0, 0), hoko = addActor(main, "hoko", 0, 0);
  heroA.ride = [[140, 650], [118, 640]];
  pachiA.ride = [[-130, 635], [-112, 625]];
  neji.ride = [[400, 490], [128, 400]];
  hoko.ride = [[-390, 485], [-118, 390]];
  setFollow(false);
  setShot(1);
  load(heroA, "ソラが", 1);
  load(pachiA, "きらい", 2);
  load(neji, "じゃ", 3);
  load(hoko, "ない", 4);
  setTalking(true);
  snapCamera();
  mood(heroA, "happy");
  await fade(false);
  await say("パチ", "ひゃっほう！ 4人そろって出発や！", "happy");
  await say("ホコリン", "ここは**LANケーブル**の中じゃ。8本の線が、2本ずつねじってある。雑音に強くする工夫じゃのう。", "happy");
  await say("ネジまる", "LANとは、家や学校など、**限られた範囲のネットワーク**のことでござる。", "normal");
  await quiz("addr");
  await say("ネジまる", "機械が荷物を運ぶには、名前ではなく**番号**が要るのでござる。", "think");
  await retryMissed();
  await say("パチ", "ほな、ソラの番号はどこでわかるん？", "think");
  await say("ホコリン", "この先に「ルーターの家」がある。外への出口じゃ。そこで聞いてみようかの。", "normal");
  mood(heroA, "normal");
  await say("パチ", `よっしゃ、行くで、${game.me}！ じいちゃん、荷物しっかり持っといてな！`, "proud");
  hush();
  await fade(true);
}
