/** 4章 0と1の織り場（2進数、符号化、データ量） */
import { cloth, enter } from "./crew.ts";
import { binGame, codeGame, sizeGame } from "./games.ts";
import { quiz, retryMissed, tell } from "./quiz.ts";
import { LOOM_SKY, loomLayers } from "./scenes2.ts";
import { sfx } from "./sound.ts";
import { act, addActor, fade, heroA, hush, mood, say, setLook, walkTo, type Extra } from "./ui.ts";

export async function chapter4(seen: Set<string>): Promise<void> {
  const { main, hoko } = enter(loomLayers(), LOOM_SKY);
  addActor(main, "oriyo", 1240, 604);
  const hakaru = addActor(main, "hakaru", 2210, 604);
  await fade(false);
  await say("パチ", "カッタン、コットン、音がするな。ここが「0と1の織り場」か。", "normal");
  await say("ドット", "しろと、くろの、いとばっかりだね。", "surprise");
  await say("パチ", "コンピューターは、**0と1の2種類**しか使わへんからな。電気の子のオレが言うんやから、まちがいない！", "proud");
  hush();
  const extras: Extra[] = [
    { id: "letter", x: 820, y: 145, stop: 670, talk: async () => {
      await tell("白と黒の布だ。黒いますをたどると、文字の「A」に見える。");
      await say("ドット", "わたしの、さいしょのかっこうに、にてる！", "happy");
      await say("パチ", "白を0、黒を1にしたら、絵がそのまま**0と1の列**になるんやな。", "think");
    } },
    { id: "bulbs", x: 1730, y: 150, stop: 1610, talk: async () => {
      await say("パチ", "電球3つの、つけ方の表や。全部で**8通り**ある。", "normal");
      await say("ホコリン", "4つなら16通り、5つなら32通り。1つ増えるたびに、**2倍**じゃ。", "normal");
    } },
  ];

  await walkTo(main, "右へ進んで、織り機の音のするほうへ行こう", { x: 1240, y: 330, stop: 960 }, extras, seen);
  setLook(150);
  await say("オリヨさん", "あら、お客さま。わたくし、織り姫の**オリヨ**です。何でも0と1に織りますわ。", "happy");
  await say("パチ", "数字も、2とか7とかあるで。0と1だけで、どうやって書くん？", "think");
  await say("オリヨさん", "けたごとに、**1、2、4、8……**と重みをつけますの。使うけたを1に。これが**2進数**です。", "normal");
  hush();
  await act(binGame);
  await say("オリヨさん", "まあ、お上手！ 0か1の、1けたぶんを**1ビット**と呼びますのよ。", "happy");
  await quiz("bit");
  await say("オリヨさん", "数にできたものは、何でも0と1に直せます。これを**符号化**といいますの。", "normal");
  hush();
  await act(codeGame);
  await say("ドット", "きいろが、いち、いち、いち、いち、ぜろ、ぜろ！ うたみたい！", "happy");
  await say("オリヨさん", "標本化、量子化、符号化。この3つで、**デジタル化の完成**です。さあ、織りますわよ！", "proud");
  hush();
  sfx("zap");
  await fade(true, "white");
  cloth(hoko, "？");
  main.classList.add("woven");
  await fade(false, "white");
  await tell("カッタン、コットン……。絵と歌が、**1枚の大きな布**になった。");
  await say("ホコリン", "お、おお……。軽そうに見えて、**ずいぶん重い**のう。", "surprise");
  await say("オリヨさん", "あら。この先は細い峠道ですのに。**ハカルさん**に、量ってもらってくださいな。", "think");
  hush();

  await walkTo(main, "右へ進んで、布の重さをはかろう", { x: 2210, y: 320, stop: 1930 }, extras, seen);
  setLook(170);
  await say("ハカルさん", "はい、次の方どうぞ。データの重さをはかる、**ハカル**です。単位は**バイト**です。", "normal");
  await quiz("byte");
  hush();
  await act(sizeGame);
  cloth(hoko, "83,456");
  main.classList.add("lit");
  mood(hakaru, "surprise");
  await say("ハカルさん", "絵と歌を合わせて、**83,456バイト**！ これは大物です。", "surprise");
  await quiz("twice");
  await say("ハカルさん", "残念ですが、峠の門を通れるのは**20,000バイトまで**。このままでは、つっかえます。", "sad");
  mood(heroA, "sad");
  await say("ドット", "おそとに、いけないの……？", "sad");
  await say("ハカルさん", "いいえ。峠には、データを**小さくたたむ名人**たちがいますよ。", "happy");
  mood(heroA, "normal");
  hush();

  await walkTo(main, "右へ進んで、峠の道へ向かおう", { x: 2970, y: 170, stop: 2700 }, extras, seen);
  await retryMissed();
  await say("ホコリン", "ふう、ふう……。わしは平気じゃ。この布には、**大事な友だち**が入っておるからのう。", "normal");
  await say("ドット", "……ホコリン、ありがとう。", "happy");
  hush();
  await fade(true);
}
