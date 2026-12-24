import { sha256 } from "../sha256.ts";
import { Shell, ShellError } from "../shell.ts";
import type { Mission, Test } from "../types.ts";

const cut = (s: string): string => sha256(s).slice(0, 16);
const USERS: [string, string][] = [
  ["toku", "minato1950"], ["haru", "123456"], ["yaoya", "sakura"], ["hanaya", "Tw1light-Lemon-Gate-52"], ["ken", "123456"],
  ["sushi_gen", "password"], ["tsubame", "tsubame2024"], ["mizue", "kaeru ga nobotta ohashi"], ["taiyaki", "qwerty"], ["books_n", "v9#Kd2!mXq7z"],
];
/** 「これまでに漏れたパスワードの一覧」という設定の、短い見本 */
const WORDS = `123456 password 12345678 qwerty 123456789 12345 111111 abc123 iloveyou 000000 sakura doraemon pokemon naruto takoyaki ramen sushi
password1 Password1! admin welcome letmein dragon monkey football baseball soccer tennis hello123 1qaz2wsx asdfgh zxcvbn 1q2w3e4r 654321 666666 7777777 888888
minato minato123 minato1950 minato2024 tsubame tsubame1 tsubame2024 komugi umihoshi haru2024 haru2025 natsu2024 aki2024 fuyu2024 ichigo mikan ringo neko inu
sunshine princess starwars master shadow superman batman trustno1 freedom whatever ginger summer winter spring autumn secret love lovely flower orange banana
apple chocolate cookie coffee pepper jordan michael charlie thomas robert daniel andrew hunter killer george computer internet samsung google passw0rd p@ssw0rd`.split(/\s+/);

const POLICY_WEAK = [0.7, 0.6, 0]; // それぞれの決まりで、一覧に載るパスワードを選んでしまう人の割合（この任務の中での設定）
function test(c: number[]): Test[] {
  const [s, p] = c as [number, number];
  const slow = s === 2, sameLook = s !== 2;
  const secs = slow ? 100 * 0.1 : 0;
  const weak = Math.round(POLICY_WEAK[p]! * 10);
  const big = slow ? "1億語 × 0.1秒 ＝ 1人につき約116日。10人いれば、その10倍" : s === 3 ? "かぎも一緒に盗まれ、計算もせず全員分がもどった" : `1億語を試しても、1秒もかからない${s === 1 ? "。足した文字が全員同じなので、1回の計算で全員分を調べられた" : ""}`;
  return [
    { attack: true, name: "同じパスワードの人を、名簿から見つける", ok: !sameLook, note: sameLook ? "haru と ken が、まだ同じ値になっている" : "同じパスワードでも、ちがう値になった" },
    { attack: true, name: "1億語の一覧で、かたっぱしから試す", ok: slow, note: big },
    { attack: true, name: "よくある100語だけを試す", ok: weak === 0 && s !== 3, note: weak ? `この町のためし計算では、10人中 約${weak}人が一覧にあるパスワードを選ぶ${slow ? `。1人${secs}秒で破れる` : ""}` : s === 3 ? "かぎがあるので、試す必要もなかった" : "一覧にあるパスワードは、もう登録できない" },
    { attack: false, name: "お客さんが、ふつうにログインする", ok: true, note: slow ? "0.1秒待つだけ。気づかれない" : "すぐ入れる" },
  ];
}

export const m5: Mission = {
  id: "arcade", no: 5, name: "もれた名簿", client: "港通り商店街", who: "トク", minutes: 15,
  ask: "「ハッシュ値になっているから平気」と言えないのは、なぜ？",
  request: "ポイントアプリの会員名簿が、外に出てしまった。パスワードは暗号みたいになっているから平気だと聞いたが、本当か？",
  may: ["あずかった名簿の写しを、このパソコンの中だけで調べる", "どれくらい破られやすいかを確かめる"],
  mayNot: ["分かったパスワードで、だれかのアカウントに入る", "名簿を外に持ち出す"],
  words: [
    ["ハッシュ値", "文字を、決まった計算ででたらめに見える値に変えたもの。元にはもどせないが、同じ文字からは必ず同じ値が出る。"],
    ["辞書攻撃", "よくあるパスワードの一覧を順にハッシュ値に変えて、名簿と見くらべる攻撃。"],
    ["ソルト", "1人ずつちがう文字を足してから計算すること。同じパスワードでも、ちがう値になる。"],
    ["ストレッチング", "わざと時間のかかる計算にして、大量に試すのを難しくすること。"],
  ],
  real: "本物のサービスでは、bcrypt や Argon2 といった、ソルトと遅い計算がセットになった方法が使われます。使う側にできるいちばんの対策は、サービスごとにちがう長いパスワードにすることと、二要素認証です。",
  open(ctx) {
    let guessed = false;
    const list = USERS.map(([u, p]) => `${u},${cut(p)}`);
    const sh = new Shell({
      "README.txt": "■ 商店街からあずかったもの\nmembers.csv … もれた会員名簿の写し（名前,パスワードのハッシュ値）\nwords.txt   … これまでに、よそで漏れたパスワードの一覧（100語ほど）\n\n■ 使える道具\nhash 文字                      … 文字のハッシュ値を計算する\ncrack members.csv words.txt    … 一覧の言葉を順にハッシュ値にして、名簿と見くらべる\n\n※ ハッシュ値は SHA-256。長いので、先頭の16文字だけ使っています。",
      "members.csv": ["name,hash", ...list].join("\n"),
      "words.txt": WORDS.join("\n"),
    }, {
      hash: (a) => { if (!a.length) throw new ShellError("使い方: hash 文字"); return [cut(a.join(" "))]; },
      crack: (a, _i, s) => {
        if (a.length < 2) throw new ShellError("使い方: crack members.csv words.txt");
        const rows = s.read(a[0]!).map((l) => l.split(",")).filter((r) => r.length === 2 && r[0] !== "name"), words = s.read(a[1]!);
        if (!rows.length) throw new ShellError(`${a[0]}: 名簿として読めません（1つ目が名簿、2つ目が言葉の一覧です）`);
        const t = performance.now(), dict = new Map(words.map((w) => [cut(w), w])), ms = Math.max(1, Math.round(performance.now() - t));
        const hit = rows.filter((r) => dict.has(r[1]!)).length;
        return [`${words.length}語を調べました（${(ms / 1000).toFixed(3)}秒）`, "", ...rows.map(([u, x]) => `${u!.padEnd(11)}${x}  →  ${dict.get(x!) ?? "見つからない"}`), "", `${rows.length}人中 ${hit}人のパスワードが分かりました`];
      },
    }, [["hash 文字", "文字のハッシュ値を計算する"], ["crack 名簿 一覧", "一覧の言葉で名簿を調べる"]]);
    return {
      talk: [["トク", "会長のトクだ。アプリを作った業者は「暗号になってるから平気」と言うんだが、どうも心配でな。"], ["ナギ", "今日は「ターミナル」を使うよ。文字の命令でパソコンを動かす画面。`ls` でファイルの一覧、`cat README.txt` で説明が読める。"]],
      goals: [
        { id: "read", text: "ターミナルで、名簿 members.csv の中身を見る", hints: ["`ls` と打って Enter。ファイルの名前が並ぶよ。", "`cat members.csv` と打とう。"], after: [["ナギ", "右側の文字の列が **ハッシュ値**。元のパスワードを計算して、でたらめに見える値にしたものだよ。元にはもどせない。"], ["三雲", "だが、よく見るんだ。**まったく同じ値の人が2人** いる。だれとだれかな。"], ["ナギ", "同じ文字からは、必ず同じ値が出る。だから `hash 文字` で、自分で当てることもできるんだ。よくあるパスワードって、何だろう？"]] },
        { id: "guess", text: "hash でよくあるパスワードを計算し、名簿の値と一致させる", hints: ["`hash password` のように打って、出てきた値を名簿と見くらべよう。数字だけのものも多いよ。", "`hash 123456` と打って、haru と ken の値とくらべよう。"], after: [["ナギ", "一致！ 元にもどさなくても、**同じ計算をして見くらべれば** 分かっちゃうんだ。"], ["ナギ", "これを機械にやらせるのが `crack`。漏れたパスワードの一覧 `words.txt` を、順に全部試してくれる。"]] },
        { id: "crack", text: "crack で、何人分のパスワードが分かるか調べる", hints: ["`cat README.txt` に、使い方が書いてあるよ。", "`crack members.csv words.txt` と打とう。"],
          after: [["トク", "10人のうち7人も！？ わしのまで出とる……。商店街ができた年にしたんだが。"], ["三雲", "破られなかった3人を見てごらん。`cat members.csv` には載っているが、長くて、一覧にない言葉だ。"], ["ナギ", "ん、`tsubame`……ツバメ制作所のパスワードだ。これ、どこかで見なかった？"], ["ナギ", "ともかく、保存のしかたと、パスワードの決まりの **両方** を直そう。"]] },
        { id: "fix", text: "「修理」で、保存のしかたと、パスワードの決まりを直す", hints: ["同じパスワードでも値が変わり、しかも大量に試せないようにするには？", "保存は「1人ずつちがうソルトと、遅い計算」。それでも、よくある言葉はすぐ試されてしまう。", "決まりは「よくあるパスワードを断り、長い合言葉をすすめる」を選ぼう。"], after: [["ナギ", "保存を強くしても、`123456` のままなら破られる。**作る側と使う側、両方** の工夫がいるんだね。"]] },
        { id: "report", text: "「報告書」を書いて、依頼人にわたす", hints: ["会長が聞きたいのは「平気なのか」と「何をすればいいか」だよ。"] },
      ],
      shell: sh,
      chips: ["ls", "cat README.txt", "cat members.csv", "hash ", "crack "],
      onCmd(line, out) {
        const text = out.join("\n");
        if (/^cat\b.*members/.test(line)) ctx.done("read");
        if (/^hash\s/.test(line)) {
          if (list.some((l) => l.endsWith("," + out[0]))) { guessed = true; ctx.done("guess"); }
          else if (!guessed) ctx.say(["ナギ", "その値は名簿にないみたい。別の言葉でもう一度！"]);
        }
        if (/人中 7人/.test(text)) ctx.done("crack");
      },
      repair: {
        lead: "名簿がもれても、パスワードを守れるようにするには？", file: "password.ts",
        before: `function 登録(名前, パスワード) {\n`, after: `}`,
        slots: [
          { title: "① 保存のしかた", options: [
            { label: "ハッシュの計算を2回くり返す", code: `  保存(名前, hash(hash(パスワード)));` },
            { label: "全員に、同じ文字を足してから計算する", code: `  保存(名前, hash("minato" + パスワード));` },
            { label: "1人ずつちがう文字を足し、わざと0.1秒かかる計算をする", code: `  const ソルト = でたらめな文字(16);\n  保存(名前, ソルト, おそいhash(ソルト + パスワード));` },
            { label: "暗号化して、かぎを同じサーバーに置く", code: `  保存(名前, 暗号化(パスワード, サーバーにあるかぎ));` },
          ] },
          { title: "② パスワードの決まり", options: [
            { label: "毎月かならず変えてもらう", code: `  if (前の変更から(30, "日")) 変えてもらう();` },
            { label: "大文字と記号を、かならず入れてもらう", code: `  if (!大文字と記号がある(パスワード)) return "使えません";` },
            { label: "よくあるパスワードは断り、長い合言葉をすすめる", code: `  if (漏れた一覧.ふくむ(パスワード) || パスワード.length < 15) return "別の合言葉にしてください";` },
          ] },
        ],
        test, done: "名簿がもれても、かんたんには破れなくなった。",
      },
      report: [
        { q: "「暗号みたいだから平気」は正しい？", opts: ["正しい。ハッシュ値は元にもどせないから", "正しくない。よくある言葉を計算して、見くらべれば分かる", "正しい。同じパスワードの人がいても、値はちがうから"], a: 1, no: ["元にもどせないのは本当です。でも、もどさなくても当てられました。", "", "haru と ken は、同じ値になっていました。"], why: "元にもどせなくても、同じ計算をして見くらべれば分かります。" },
        { q: "会員の人に、いちばん急いで伝えることは？", opts: ["同じパスワードを使っているほかのサービスも、すぐ変えること", "名簿はハッシュ値なので、あわてなくてよいこと", "アプリを消せば、もれた情報も消えること"], a: 0, no: ["", "よくあるパスワードは、もう分かってしまいました。急ぐ必要があります。", "アプリを消しても、もれた名簿はもどってきません。"], why: "使い回していると、別のサービスにも入られます。これをパスワードリスト攻撃といいます。" },
        { q: "強いパスワードの例は？", opts: ["Password1!", "haru-07（7月だから）", "関係のない言葉をいくつもつないだ、長い合言葉"], a: 2, no: ["大文字と記号があっても、よくある形です。一覧に載っています。", "名前や日付は、まっ先に試されます。", ""], why: "記号を入れても、よくある形は一覧に載っています。長くて、予想できないことが大切です。" },
      ],
      end: [["トク", "会員には、わしから頭を下げて回るよ。ありがとうな、若いの。"], ["三雲", "`tsubame2024`。パン屋のメモと、同じパスワードだ。……いやな予感がする。ナギ、市役所にも連絡を。"]],
    };
  },
};
