/** 6章 ソラのスマホ（Wi-Fi、組み立て）と、結末 */
import { INK, line } from "./chars.ts";
import { enter } from "./crew.ts";
import { layerGame, stepsGame, wifiGame } from "./games2.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { roomSvg } from "./scenes.ts";
import { SORA_SKY, soraLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, calm, fade, heroA, hush, leave, load, mood, moveTo, pachiA, say, setLook, wait, walkTo, type Extra } from "./ui.ts";

/** スマホの画面。got は届いた数 */
function screen(main: HTMLElement, got: number): void {
  const t = (y: number, s: string, size = 30, fill = INK): string => `<text x="0" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;
  $<SVGGElement>(".msg", main).innerHTML = got < 4
    ? `${t(230, "受け取り中…", 32)}${[0, 1, 2, 3].map((i) => `<rect x="${-134 + i * 69}" y="262" width="60" height="60" rx="12" fill="${i < got ? "#ffd23f" : "#dfe6ec"}" ${line(5)}/>`).join("")}${[0, 1, 2, 3].map((i) => `<text x="${-104 + i * 69}" y="303" text-anchor="middle" font-size="30" font-weight="700" fill="${INK}">${i + 1}</text>`).join("")}${t(372, `4つのうち ${got}つ`, 28, "#6b5b70")}`
    : `<rect x="-146" y="190" width="292" height="116" rx="18" fill="#c9efc4" ${line(6)}/>${t(238, "ソラが", 32)}${t(284, "きらいじゃない", 34)}`;
}

export async function chapter6(seen: Set<string>): Promise<void> {
  const { main, neji, hoko } = enter(soraLayers(), SORA_SKY);
  const mago = addActor(main, "mago", 1390, 604);
  main.classList.add("off", "wobble");
  mood(mago, "sad");
  await fade(false);
  await say("パチ", "ここがソラの家か！ スマホは、あそこやな。", "happy");
  await say("ホコリン", "スマホには線がないじゃろ。最後は**電波**に乗って飛ぶんじゃ。それが**Wi-Fi**じゃ。", "normal");
  hush();
  const extras: Extra[] = [
    { id: "range", x: 820, y: 290, stop: 720, talk: async () => {
      await say("ホコリン", "電子レンジも、Wi-Fiとよく似た電波を使う。動いとる間は、つながりにくくなることがあるぞ。", "normal");
      await say("パチ", "からあげを温めたら、動画が止まるやつや！", "surprise");
    } },
    { id: "memo", x: 1730, y: 136, stop: 1620, talk: async () => {
      await say("パチ", "Wi-Fiのパスワードや。えらい長いなあ。", "surprise");
      await say("ホコリン", "長くて、当てにくいのはいいのう。……じゃが、貼り出しておいたら意味がないぞ。", "think");
    } },
  ];

  await walkTo(main, "右へ進んで、Wi-Fiの棚へ行こう", { x: 1390, y: 370, stop: 1100 }, extras, seen);
  await say("ルーさんのまご", "うわあん、体がグラグラして、電波がちゃんと飛ばないの！", "sad");
  await say("ホコリン", "おや、背中のネジが1本ぬけとるぞ。", "surprise");
  await say("ネジまる", "……ネジ穴。……この大きさ、このらせん。", "surprise");
  await say("ネジまる", "まちがいない。**拙者の穴は、ここでござる！**", "happy");
  mood(heroA, "surprise");
  await say("パチ", "え、ほな、ネジまるとは、ここでお別れなん……？", "sad");
  await say("ネジまる", "ずっと探していた場所でござる。……パチ殿、「じゃ」の荷物を頼む。", "normal");
  load(neji, "");
  load(pachiA, "じゃ", 3, true);
  await say("ネジまる", "みなとの旅、楽しかったでござる。**いざ！**", "proud");
  hush();
  sfx("zap");
  await fade(true, "white");
  leave(neji);
  main.classList.remove("wobble");
  mood(mago, "happy");
  await fade(false, "white");
  mood(heroA, "happy");
  await tell("キュッ。ネジまるが、ぴったりはまった。");
  await say("ルーさんのまご", "すごい、もうグラグラしない！ ありがとう、ネジのおじちゃん！", "happy");
  await say("ルーさんのまご", "あとは置き場所なの。いちばん電波が届く場所、いっしょに探して！", "normal");
  mood(heroA, "normal");
  hush();
  await act(wifiGame);
  main.classList.remove("off");
  sfx("find");
  await say("ルーさんのまご", "飛んだ飛んだ！ これでスマホまで、ひとっ飛びだよ！", "happy");
  await quiz("pass");
  await quiz("cable");
  hush();

  screen(main, 0);
  await walkTo(main, "電波に乗って、ソラのスマホへ行こう", { x: 2210, y: 14, stop: 1990 }, extras, seen);
  await say("パチ", "着いたーー！ ほな、荷物を渡すで！", "happy");
  load(pachiA, "", 0, true);
  load(pachiA, "");
  load(heroA, "");
  sfx("click");
  hoko.x = heroA.x - 760;
  setLook(210);
  screen(main, 3);
  await tell("「ソラが」「きらい」「じゃ」の3つが、先に届いた。");
  await say("パチ", "あれ、じいちゃんは？ ……まさか、このまま「ソラがきらいじゃ」で出てまうん！？", "surprise");
  mood(heroA, "surprise");
  await tell("画面は「受け取り中…」のまま、動かない。");
  await say("パチ", "……そうか。**全部そろうまで、待っといてくれる**んや。番号のおかげやな。", "think");
  hush();
  await moveTo(hoko, heroA.x - 345, 1500);
  await say("ホコリン", "急がんでいいよぉ。ちゃんと、持ってきたぞぉ。", "happy");
  load(hoko, "");
  sfx("ok");
  screen(main, 4);
  mood(heroA, "happy");
  await tell("4つ目の「ない」が届いた。画面に、返事が表示された。");
  await say("パチ", "**「ソラがきらいじゃない」**！ 届いた、届いたで！！", "happy");
  mood(heroA, "normal");
  await say("ホコリン", "機械も国もちがうのに、よく届くもんじゃ。みんなが、同じ約束を守っとるおかげじゃのう。", "normal");
  await quiz("proto");
  await say("ホコリン", "約束は、1つではないぞ。仕事ごとに**4つの階**に分かれて、手分けしとるんじゃ。", "normal");
  await say("ホコリン", "インターネットで使うこの約束の集まりを、**TCP/IP**というんじゃ。旅で見た仕事は、どの階じゃったかのう。", "think");
  hush();
  await act(layerGame);
  await say("パチ", "オレらが走っとったんは、いちばん下の階やったんか！", "surprise");
  await quiz("layer");
  hush();
  await act(stepsGame);
  await retryMissed();
  sfx("find");
  await tell("ピコン。スマホが光った。ソラが、返事を書いている。");
  await say("パチ", `${game.me}、その返事に乗って帰り。家のパソコンまで、ひとっ飛びや。`, "normal");
  mood(heroA, "sad");
  await say("ホコリン", "わしは、もう少し外を見てから帰ろうかの。掃除は、ゆっくりでいいからのう。", "happy");
  await say("パチ", `オレはまた、忘れてまうかもしれん。けど、${game.me}が友だちなんは、**変わらへん**で。`, "happy");
  mood(heroA, "happy");
  await say("パチ", "ほな、いってこい！", "happy");
  hush();
  sfx("zap");
  await fade(true, "white");
  await epilogue();
}

async function epilogue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg(true);
  room.hidden = false;
  const reply = $<SVGGElement>(".reply", room);
  reply.style.opacity = "0";
  await fade(false, "white");
  await tell("気がつくと、もとの部屋だった。体も、元の大きさに戻っている。");
  hush();
  await wait(calm ? 100 : 700);
  reply.style.opacity = "1";
  sfx("ok");
  await wait(calm ? 100 : 900);
  await tell("ソラから返事が来た。**「よかった！ ごめんね、また明日」**");
  await tell("送った言葉は、本当は**1秒もかからずに**届いていた。");
  await tell("その一瞬の間に、だれかが走って、海を渡って、届けてくれている。");
  await tell("パソコンの奥で、ほこりが1つ、ふわりとゆれた。");
  hush();
  await fade(true);
  room.hidden = true;
  room.replaceChildren();
}
