/** はじまりと、1章 キーボード */
import { monban } from "./chars.ts";
import { matrixGame, pressGame, switchGame } from "./games.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { KEY_W, cableLayers, keyboardLayers, roomSvg } from "./scenes.ts";
import { sfx } from "./sound.ts";
import { $, act, addNpc, askName, calm, choose, fade, goal, heroA, hush, mood, pachiA, say, setFollow, setScene, setShot, setTalking, snapCamera, wait, walkTo, type Extra, type Spot } from "./ui.ts";

// ---- はじまり ----
export async function prologue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg();
  room.hidden = false;
  await fade(false);
  await type0("放課後のパソコン室。レポートの最初の1文字を打とうとしている。");
  hush();
  goal("「A」のキーを押そう");
  const a = $<SVGGElement>(".akey", room);
  a.setAttribute("role", "button");
  a.setAttribute("tabindex", "0");
  a.setAttribute("aria-label", "Aのキー");
  room.classList.add("ready");
  await act(() => new Promise<void>((r) => {
    const key = (e: KeyboardEvent): void => {
      if (e.key.toLowerCase() === "a" || (e.target === a && (e.key === "Enter" || e.key === " "))) go();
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
  await type0("バチッ！ ……「A」が画面に出ない。");
  await type0("あれ、机がどんどん大きくなっていく。");
  await type0("ちがう。**自分がちぢんでいる！**");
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
const type0 = (t: string): Promise<void> => say("", t);

// ---- 1章 ----
export async function chapter1(seen: Set<string>): Promise<void> {
  const main = setScene(keyboardLayers(), KEY_W, 330);
  addNpc(main, "モンバン", () => monban(), 2130);
  pachiA.el.classList.add("away");
  setTalking(true);
  setFollow(true);
  snapCamera();
  heroA.el.classList.add("fall");
  mood(heroA, "surprise");
  await fade(false);
  await wait(calm ? 100 : 700);
  heroA.el.classList.remove("fall");
  await type0("どすん。落ちたのは、キーとキーのすきまの下だった。");
  pachiA.el.classList.remove("away");
  sfx("zap");
  await say("？？？", "うわっ、人間が降ってきた！", "surprise");
  mood(heroA, "normal");
  await say("パチ", "はじめまして！ オレはパチ。電気の子や。", "happy");
  await type0("……はじめまして？ どこかで会ったような気がする。");
  await say("パチ", "ここはキーボードの中。この世界のことやったら、何でも聞いて。", "proud");
  game.me = await askName("で、自分、名前は？");
  await say("パチ", `${game.me}か、ええ名前やん。オレ、いっぺん聞いた名前は**絶対忘れへん**で。`, "happy");
  heroA.el.classList.add("hasA");
  sfx("find");
  await say("パチ", `ん？ ${game.me}が持っとるそれ、さっき押した「A」やな。迷子になっとるわ。`, "surprise");
  await say("パチ", "そいつを画面まで届けたら、元の大きさに戻れるで。……たぶん。", "think");
  await quiz("input");
  await say("パチ", "キーボードは、人間がしたいことをパソコンに伝える係。こういうのを**入力装置**っていうねん。", "normal");
  await say("パチ", "ほな行こか！ オレの言うこと、たまに怪しいから、おかしいと思ったらつっこんでな。", "happy");
  hush();

  const extras: Extra[] = [
    { id: "cookie", x: 560, y: 420, stop: 440, talk: async () => {
      await say("パチ", "でっかい岩やなあ。……いや、クッキーのかけらや！", "surprise");
      await say("パチ", "こういうのが挟まると、キーが沈まんようになる。パソコンの前で食べたらあかんで。", "think");
    } },
    { id: "lamp", x: 1210, y: 262, stop: 1120, talk: async () => {
      await say("パチ", "Caps Lockのランプや。これが点くと、人間に「大文字になるで」って伝わる。", "normal");
      await say("パチ", "人間に伝えるほうやから、これは**出力**やな。キーボードの中にも、ちょっとだけ出力がおるねん。", "proud");
    } },
  ];
  const go = (text: string, spot: Spot): Promise<void> => walkTo(main, text, spot, extras, seen);

  await go("右へ進んで、ゴムのバネを調べよう", { id: "dome", x: 900, y: 350, stop: 740, label: "ここ！" });
  await say("パチ", "見てみ、でっかいプリンみたいやろ。キーの下にある**ゴムのバネ**や。", "happy");
  await say("パチ", "人間がキーを押すとこれがつぶれて、下にある2枚の回路がくっつく。", "normal");
  await say("パチ", `${game.me}、上に乗って思いっきりつぶしてみて！`, "proud");
  await act(pressGame);
  main.querySelector(".spark")?.classList.add("on");
  mood(heroA, "happy");
  await say("パチ", "いけた！ 回路がつながって電気が流れた。これが「押されたで」の合図や。", "happy");
  await say("パチ", "けど、キーは100個くらいあるやろ。どのキーの合図か、どうやって見分けるんやろな。光を追いかけよか。", "think");
  mood(heroA, "normal");
  hush();

  await go("光を追って、配線の交差点へ行こう", { id: "matrix", x: 1660, y: 200, stop: 1470, label: "ここ！" });
  await say("パチ", "ここが配線の交差点。縦の線と横の線が、碁盤の目に並んどる。", "normal");
  await say("パチ", "キーを押すと、その場所で縦線と横線がつながる。光った線をたどったら、場所がわかるっちゅうわけや。", "proud");
  await act(matrixGame);
  await quiz("wires");
  await say("パチ", "次は、パソコン本体へつながるケーブルや。もうすぐ門が見えてくるで。", "happy");
  hush();

  await go("右へ進んで、ケーブルの門へ行こう", { id: "gate", x: 2130, y: 330, stop: 1880, label: "ここ！" });
  setShot(40, 0.82);
  await say("モンバン", "止まれ。文字は通せない。番号で示せ。", "surprise");
  await say("パチ", "え、「A」のままやとあかんの？", "surprise");
  await say("モンバン", "ここを通れるのは**0と1**だけだ。キーにはすべて番号がある。");
  await say("モンバン", "Aのキーは4番。スイッチのオンとオフで、4を作れ。");
  await act(() => switchGame(4, "A", true));
  await say("モンバン", "まぐれかもしれん。もう1問だ。Kのキーは14番。");
  await act(() => switchGame(14, "K", false));
  main.querySelectorAll(".gl").forEach((g, i) => g.classList.toggle("on", i === 2));
  heroA.el.classList.add("coded");
  main.classList.add("open");
  sfx("find");
  await say("モンバン", "合格だ。「A」は00100になった。通れ。", "happy");
  await say("モンバン", "ひとつ補足する。4は**キーの番号**だ。画面に出す文字の番号は別にあり、パソコン本体が調べる。");
  await say("パチ", "オンが1、オフが0。その並びで番号を表すんやな。……もちろん知っとったけど！", "proud");
  await quiz("bits");
  hush();
  await fade(true);
  await cable();
}

async function cable(): Promise<void> {
  const main = setScene(cableLayers(), 2600, 760);
  main.classList.add("cable");
  setFollow(false);
  setShot();
  heroA.y = 590;
  heroA.el.classList.add("hasA", "coded", "ride");
  setTalking(true);
  snapCamera();
  mood(heroA, "happy");
  await fade(false);
  await say("パチ", "ひゃっほう！ このケーブルの先が、パソコンの本体や！", "happy");
  await say("パチ", "オレらが乗っとる緑と、上の白が、0と1を運ぶ線。いちばん上の赤は、電気を届ける線や。", "normal");
  await quiz("mouse");
  await retryMissed();
  document.body.classList.add("flicker");
  sfx("off");
  mood(heroA, "surprise");
  await say("パチ", "ん？ 赤い線、なんかチカチカして──", "surprise");
  hush();
  await fade(true, "cut");
  await wait(900);
  await type0("……一瞬、電気がとぎれた。");
  document.body.classList.remove("flicker");
  hush();
  mood(pachiA, "normal");
  await fade(false, "cut");
  await wait(500);
  await say("パチ", "はじめまして！ オレはパチ。電気の子や。", "happy");
  mood(heroA, "sad");
  const c = await choose("パチ", "で、自分、名前は？", ["さっき教えたやん", `……${game.me}やで`], "normal");
  await say("パチ", c === 0 ? "え、会うたことある？ ……そっか。またやってもうたんか。" : `${game.me}か、ええ名前やん。……なんで泣きそうな顔してるん？`, c === 0 ? "surprise" : "think");
  await type0("ここまでの冒険を、ぜんぶ話した。");
  await say("パチ", "……オレな、電気がとぎれると、覚えとること全部消えてまうねん。", "sad");
  await say("パチ", "この先に「メモリの町」があるらしい。何でも覚えとる町やって。忘れへん方法も、あるかもしれん。", "think");
  mood(heroA, "normal");
  await say("パチ", `行こか、${game.me}。「A」も届けなあかんしな！`, "happy");
  hush();
  await fade(true);
}
