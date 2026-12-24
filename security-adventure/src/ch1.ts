/** はじまりと、1章 お便り広場（フィッシング、ファイアウォール） */
import { mailGame, sortGame } from "./games.ts";
import { game, quiz, retryMissed, tell } from "./quiz.ts";
import { PLAZA_SKY, PLAZA_W, plazaLayers, roomSvg } from "./scenes.ts";
import { sfx } from "./sound.ts";
import { $, act, addActor, askName, calm, fade, goal, heroA, hush, leave, mood, moveTo, pachiA, say, setFollow, setLook, setScene, setTalking, snapCamera, wait, walkTo, type Extra } from "./ui.ts";

// ---- はじまり ----
export async function prologue(): Promise<void> {
  const room = $("#room");
  room.innerHTML = roomSvg();
  room.hidden = false;
  await fade(false);
  await tell("夜。パソコンに、1通のメールが届いた。");
  await tell("差出人は、前にいっしょに冒険した**パチ**。助けを求めている！");
  hush();
  goal("「助ける」を押そう");
  const a = $<SVGGElement>(".akey", room);
  a.setAttribute("role", "button");
  a.setAttribute("tabindex", "0");
  a.setAttribute("aria-label", "助ける");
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
  const main = setScene(plazaLayers(), PLAZA_W, 330, PLAZA_SKY);
  const nise = addActor(main, "nise", 590, 545);
  addActor(main, "posu", 1400, 604);
  const kabe = addActor(main, "kabe", 2370, 604);
  pachiA.el.classList.add("away");
  setTalking(true);
  setFollow(true);
  snapCamera();
  heroA.el.classList.add("fall");
  mood(heroA, "surprise");
  await fade(false);
  await wait(calm ? 100 : 700);
  heroA.el.classList.remove("fall");
  await tell("どすん。落ちた場所は、手紙が飛びかう広場だった。");
  await say("パチ", "おお、来てくれたんやな！ オレや、パチや！", "happy", "nise");
  mood(heroA, "happy");
  await say("パチ", "この前の冒険、楽しかったなあ。……って、のんびりしとる場合ちゃう。**至急**や！", "surprise", "nise");
  mood(heroA, "normal");
  game.me = await askName("本人確認がいるねん。早よ、ここに名前を入れて！", "nise");
  await say("パチ", `${game.me}、やな。……くくっ、**おおきに**。これで門を通れるわ。`, "proud", "nise");
  mood(heroA, "surprise");
  await say("パチ", "ほな、さいなら！", "happy", "nise");
  hush();
  sfx("jump");
  await moveTo(nise, 1500, 900);
  leave(nise);
  await tell("行ってしまった。……帽子のいなずまの向きが、前と**逆**だった気がする。");
  pachiA.el.classList.remove("away");
  sfx("zap");
  await say("パチ", "なんや、さわがしいなあ。……ん？ きみ、だれ？", "think");
  await tell("**パチが、もう1人いた。**");
  await say("パチ", "オレはパチ、電気の子や。電気がとぎれると、覚えとること全部飛んでまうねん。", "normal");
  await say("パチ", `${game.me}っちゅうんか。オレらが友だち？ そら、うれしいなあ！ ……で、助けてってメール？`, "happy");
  await say("パチ", "**オレ、メールなんか送ってへんで。**", "surprise");
  await say("パチ", "ほな、さっきのは**ニセモン**や！ 名前まで聞き出して、何する気や！", "surprise");
  mood(heroA, "normal");
  await quiz("hurry");
  hush();

  const extras: Extra[] = [
    { id: "prize", x: 720, y: 190, stop: 600, talk: async () => {
      await say("パチ", "**100万人目**やって！ オレ、めっちゃ運ええやん！", "happy");
      await tell("よく見ると、「昨日も100万人目が出ました」と小さく書いてある。");
      await say("パチ", "……毎日だれかを、100万人目にしとるんか。押さんとこ。", "think");
    } },
    { id: "log", x: 1765, y: 270, stop: 1620, talk: async () => {
      await say("パチ", "通った人の記録や。こういうのを**ログ**っていうねん。", "proud");
      await tell("一番下に「21:43　本人？」とある。だれかが、名前を使って通ったようだ。");
      await say("パチ", "あとから調べられるように、残しとくんやな。……って、**今さっき**やん！", "surprise");
    } },
  ];

  await walkTo(main, "右へ進んで、お便り所で話を聞こう", { x: 1400, y: 350, stop: 1130 }, extras, seen);
  await say("ポスミさん", "あらあら、いらっしゃい。お便り所の**ポスミ**よ。その顔は、何かあったわね？", "happy");
  await say("パチ", "オレのニセモンから、メールが来たらしいねん！", "surprise");
  await say("ポスミさん", "まあ、あなたも？ 同じお便りが、今夜だけで**100通**も届いているのよ。", "surprise");
  await say("ポスミさん", "にせのメールやサイトでだまして、大事な情報を盗む。**フィッシング**という手口ね。", "normal");
  await say("パチ", "釣りか！ オレらは魚やったんか！", "surprise");
  await say("ポスミさん", "落ち着いて見れば、手がかりがあるの。いっしょに調べましょ。", "happy");
  hush();
  await act(mailGame);
  await say("ポスミさん", "お見事！ でもね、最近は**怪しい所が見当たらない**、よくできたにせものもあるの。", "think");
  await say("ポスミさん", "差出人のアドレスまで、本物そっくりに見せる手口もあるのよ。", "think");
  await say("ポスミさん", "だから、見た目だけで決めないこと。残りのお便りも、手伝ってくれる？", "normal");
  hush();
  await act(() => sortGame("お便りを仕分けよう", "このお便り、どうする？", ["開いてよさそう", "開く前に確かめる"], [
    { t: "宅配便「荷物を預かっています。リンクから住所を入力してください」", a: 1, hint: "**リンクから入力**させようとしている。本当に荷物を頼んだかな？" },
    { t: "先生が授業で「今から送るよ」と言って、すぐに届いた課題の連絡", a: 0, hint: "**本人から直接**、送ると聞いている。中身も話のとおりだ。" },
    { t: "友だちから「急いでプリペイドカードを買って、番号を送って！」", a: 1, hint: "友だちのアカウントが、**乗っ取られている**かもしれない。電話や直接会って確かめよう。" },
    { t: "銀行「口座が止まります。今すぐ暗証番号を入力してください」", a: 1, hint: "**急がせる**のと、**入力させる**のと、手がかりが2つもある。" },
  ]));
  await quiz("check");
  await say("ポスミさん", "そういえば、さっき門のほうへ、あなたにそっくりな子が走っていったわよ。", "surprise");
  await say("パチ", "それや！ 追いかけるで！", "proud");
  hush();

  await walkTo(main, "右へ進んで、パソコンの門へ行こう", { x: 2370, y: 290, stop: 2080 }, extras, seen);
  setLook(170);
  await say("カベ山さん", "止まってください。門番の**カベ山**です。ここを通る通信を、すべて見張っております。", "normal");
  await say("パチ", `オレはパチ、こっちは${game.me}や。中に入れて！`, "happy");
  await say("カベ山さん", `はて。**${game.me}さんなら、先ほどお通りになりました**が。`, "think");
  mood(heroA, "sad");
  await say("パチ", "入力した名前を、使われてもうたんや……！", "sad");
  await quiz("tell");
  await say("カベ山さん", "正直に話してくださって、助かりました。すぐ、中の者に知らせます。", "normal");
  mood(kabe, "sad");
  await say("カベ山さん", "その間に通信がたまってしまいました。仕分けを、手伝っていただけますか。", "sad");
  hush();
  await act(() => sortGame("門番の仕事を手伝おう", "中のみんなが頼んだのは「**天気のページ**」と「**動画**」。この通信、通す？", ["通す", "止める"], [
    { t: "天気のページです。頼まれたので持ってきました", a: 0, hint: "中のみんなが**頼んだもの**の返事だ。" },
    { t: "こんばんは。パソコンの中を、ちょっと見せてください", a: 1, hint: "外から急に来た。**だれも頼んでいない**。" },
    { t: "お待たせしました。動画の続きです", a: 0, hint: "動画も、中のみんなが**頼んだもの**だ。" },
    { t: "無料のゲームを、勝手に入れておきますね", a: 1, hint: "ゲームは、**だれも頼んでいない**。" },
  ]));
  await say("カベ山さん", "完璧です。許可した通信だけを通し、ほかは止める。これが**ファイアウォール**の仕事です。", "happy");
  await say("パチ", "ファイアは火、ウォールは壁。火事を防ぐ壁、から来た名前やな。これはほんまやで。", "proud");
  await quiz("wall");
  await retryMissed();
  await say("カベ山さん", "では、門を開けます。……あ、お待ちを。中には「パチさん」が、すでに1人おられます。", "think");
  await say("カベ山さん", "あなたが**本物のパチさんだという証拠**は、ございますか？", "normal");
  mood(heroA, "surprise");
  await say("パチ", "証拠って……。オレ、なんも覚えてへんねんで？", "sad");
  await say("パチ", "**オレがオレやって、どうやって証明したらええんや……？**", "sad");
  mood(heroA, "normal");
  await say("カベ山さん", "この先の「**合言葉の関所**」で、調べてもらうとよいでしょう。どうぞ、お気をつけて。", "normal");
  main.classList.add("open");
  sfx("find");
  setLook(420);
  await tell("重い門が、ゆっくりと上がった。");
  setLook(170);
  await say("パチ", `${game.me}は、オレのこと信じてくれるん？ ……よっしゃ、行くで！`, "happy");
  hush();
  await fade(true);
}
