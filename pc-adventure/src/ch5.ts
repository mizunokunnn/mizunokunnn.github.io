/** 5章 光の舞台（出力装置）と、エンディング */
import { INK, pachi, pika } from "./chars.ts";
import { pixelGame, rgbGame, sortGame } from "./games2.ts";
import { game, quiz, retryMissed } from "./quiz.ts";
import { roomSvg } from "./scenes.ts";
import { W2, stageLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { $, act, addNpc, calm, fade, heroA, hush, mood, moveNpc, say, setScene, setShot, setTalking, snapCamera, wait, walkTo, type Extra } from "./ui.ts";

export async function chapter5(seen: Set<string>): Promise<void> {
  const main = setScene(stageLayers(), W2, 330);
  addNpc(main, "ピカ三兄弟", pika, 980);
  heroA.el.classList.add("hasA", "coded", "code8");
  setShot(58, 0.8);
  setTalking(true);
  snapCamera();
  await fade(false);
  await say("パチ", "まぶしっ！ ここが最後の場所、画面の舞台や。", "surprise");
  await say("パチ", "オレな、さっきのこともちゃんと覚えとるで。えへへ。", "happy");
  hush();
  const extras: Extra[] = [
    { id: "speaker", x: 560, y: 264, stop: 440, talk: async () => {
      await say("パチ", "でっかいスピーカーや。0と1の並びを、音にして出すねん。", "normal");
      await say("パチ", "音が鳴るのは、中の板がぶるぶるふるえて、空気をゆらすからや。", "proud");
    } },
    { id: "printer", x: 1230, y: 294, stop: 1110, talk: async () => {
      await say("パチ", "プリンターや。紙に出したら、電源を切っても読めるなあ。", "normal");
      await say("パチ", "……紙って、すごない？", "surprise");
    } },
  ];

  await walkTo(main, "右へ進んで、光の広場へ行こう", { id: "rgb", x: 900, y: 172, stop: 690, label: "ここ！" }, extras, seen);
  await say("ピカ三兄弟", "赤！ 緑！ 青！ 三人そろって、ピカ三兄弟！", "proud");
  await say("ピカ三兄弟", "画面の色は、ぜーんぶ、ぼくらの光を混ぜて作るんだ！", "happy");
  await quiz("mix");
  await say("ピカ三兄弟", "百聞は一見にしかず！ やってみて！", "happy");
  await act(rgbGame);
  await say("ピカ三兄弟", "ばっちり！ 明るさも変えると、約1677万色も作れるよ！", "happy");
  hush();

  moveNpc(1780);
  await walkTo(main, "右へ進んで、画素の壁へ行こう", { id: "pixel", x: 1580, y: 112, stop: 1420, label: "ここ！" }, extras, seen);
  await say("ピカ三兄弟", "画面は、小さな光の点の集まり！ 近くで見ると、つぶつぶなんだ！", "normal");
  await quiz("pixel");
  await say("パチ", `いよいよやな、${game.me}。「A」を、光に変える時や。`, "normal");
  await say("ピカ三兄弟", "「A」の形の設計図は、これ！ 1の所を光らせて！", "proud");
  await act(pixelGame);
  main.classList.add("lit");
  heroA.el.classList.remove("coded", "code8");
  mood(heroA, "happy");
  sfx("ok");
  await say("パチ", "「A」や！ 01000001が、ほんまもんの「A」になったで！", "happy");
  await quiz("out");
  hush();

  moveNpc(2360);
  await walkTo(main, "外の光が見える。画面の出口へ行こう", { id: "exit", x: 2240, y: 96, stop: 2080, label: "ここ！" }, extras, seen);
  await say("パチ", "この先が、外の世界や。……その前に、最後のおさらいしよか。", "normal");
  await act(() => sortGame("旅のおさらい", "この場所の役目は、どれ？", ["入力", "記憶", "制御と演算", "出力"], [
    { t: "キーボード", a: 0, hint: "人間のしたいことを、パソコンに**伝える**所だった。" },
    { t: "メモリの町", a: 1, hint: "番地をつけて、データを**覚えておく**所だった。" },
    { t: "CPU工場", a: 2, hint: "カチコが合図を出して、**計算と判断**をしていた。" },
    { t: "ストレージ図書館", a: 1, hint: "電源を切っても**消えない**本棚があった。" },
    { t: "画面の舞台", a: 3, hint: "人間に**見せる**所。キーボードとは反対の向き。" },
  ]));
  await say("パチ", "入力、記憶、制御、演算、出力。合わせて**五大装置**や。これはほんまやで。", "proud");
  await retryMissed();
  await say("パチ", "ほな、ここでお別れやな。オレは電気の子やから、外には出られへん。", "normal");
  mood(heroA, "sad");
  await say("パチ", `電源が切れたら、また忘れるかもしれん。けど大丈夫。${game.me}が**保存**してくれたからな。`, "happy");
  await say("パチ", "キーを1つ打つたびに、オレらがあの道を走っとる。たまに思い出してな。", "happy");
  mood(heroA, "happy");
  await say("パチ", "いってこい！", "happy");
  hush();
  sfx("zap");
  await fade(true, "white");
  await epilogue();
}

async function epilogue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg();
  room.hidden = false;
  const caret = $(".caret", room), page = $("svg", room);
  const text = document.createElementNS("http://www.w3.org/2000/svg", "g");
  page.append(text);
  const put = (s: string, y: number, size: number): void => { text.innerHTML += `<text x="414" y="${y}" font-size="${size}" font-weight="700" fill="${INK}">${s}</text>`; };
  put("A", 194, 36);
  caret.setAttribute("x", "446");
  await fade(false, "white");
  await say("", "気がつくと、もとのパソコン室だった。");
  await say("", "画面には、「A」の1文字。");
  hush();
  await wait(calm ? 100 : 700);
  let typed = "";
  for (const c of "また来てな。パチ") {
    typed += c;
    text.innerHTML = "";
    put("A", 194, 36);
    put(typed, 254, 36);
    caret.setAttribute("x", String(414 + typed.length * 36));
    caret.setAttribute("y", "222");
    sfx("click");
    await wait(calm ? 20 : 190);
  }
  text.innerHTML += `<svg x="700" y="196" width="180" height="196" viewBox="0 0 300 335">${pachi("happy")}</svg>`;
  await wait(calm ? 100 : 900);
  await say("", "Ctrlキーと、Sのキーを押した。**保存。**");
  sfx("find");
  await say("", "これで、いつ電源を切っても大丈夫だ。");
  hush();
  await fade(true);
  room.hidden = true;
  room.replaceChildren();
}
