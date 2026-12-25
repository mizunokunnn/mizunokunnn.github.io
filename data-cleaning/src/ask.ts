import { h, shuffle } from "../../shared/lab/lab.ts";
import { girl } from "../../shared/lab/people.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { log, note, stars } from "./log.ts";

interface Q { name: string; bad: string; came: string[]; ask: string; good: string; after: string[]; others: [string, string][]; why: string }
const QS: Q[] = [
  { name: "答え方がばらばら", bad: "スマホは、どれくらい使いますか。（自由に書く）", came: ["2時間", "けっこう使う", "90", "休みの日は5時間"], ask: "集まった答えが、計算に使えません。どう直す？",
    good: "平日1日にスマホを使う時間は、およそ何分ですか。（数字だけ）", after: ["120", "180", "90", "60"],
    others: [["スマホを、たくさん使いますか。（はい・いいえ）", "「たくさん」の感じ方は人によってちがいます。何分使うかも分かりません。"], ["スマホの使い方を、できるだけくわしく書いてください。", "長い文が集まって、数字として比べるのが難しくなります。"]], why: "「いつの」「何を」「どの単位で」を決めると、同じ形の答えが集まります。" },
  { name: "1つの質問に2つの内容", bad: "朝ごはんと睡眠は、しっかりとれていますか。（はい・いいえ）", came: ["はい", "いいえ", "朝ごはんだけ", "？"], ask: "片方だけとれている人は、答えられません。どう直す？",
    good: "「平日に朝ごはんを食べる日は、週に何日ですか」と「平日の睡眠は、およそ何時間ですか」に分ける。", after: ["5日 / 7時間", "0日 / 6.5時間", "3日 / 8時間"],
    others: [["朝ごはんや睡眠などの生活習慣は、しっかりしていますか。（はい・いいえ）", "聞く内容が、もっと広がってしまいました。"], ["朝ごはんも睡眠も、毎日しっかりとれていますか。（はい・いいえ）", "まだ2つのことを同時に聞いています。"]], why: "1つの質問で聞くのは、1つのこと。分けると、2つの関係も調べられます。" },
  { name: "答えを誘っている", bad: "体に悪いスマホの使いすぎを、やめたいと思いますか。（はい・いいえ）", came: ["はい", "はい", "はい", "はい……？"], ask: "「はい」と言わせる聞き方になっています。どう直す？",
    good: "スマホを使う時間を、今後どうしたいですか。（減らしたい・今のまま・増やしたい）", after: ["今のまま", "減らしたい", "今のまま", "増やしたい"],
    others: [["みんなが減らしているスマホの時間を、あなたも減らしたいですか。（はい・いいえ）", "「みんなが」と書くと、合わせて答えたくなります。"], ["スマホの使いすぎは、なぜ体に悪いと思いますか。", "体に悪いと決めつけたままです。"]], why: "「体に悪い」「みんなが」などの言葉を外し、どの答えも同じくらい選びやすくします。" },
  { name: "選択肢に重なりと抜け", bad: "通学時間は？（0〜10分・10〜20分・20〜30分）", came: ["10分だから、どっち？", "20〜30分", "45分は、どこ？"], ask: "ちょうど10分の人と、30分をこえる人が困ります。どう直す？",
    good: "通学時間は？（10分未満・10分以上20分未満・20分以上30分未満・30分以上）", after: ["10分以上20分未満", "20分以上30分未満", "30分以上"],
    others: [["通学時間は？（0〜10分・11〜20分・21〜25分）", "25分をこえる人の行き場がありません。"], ["通学時間は？（10分以下・10分以上・30分以上）", "10分の人も、30分以上の人も、2つに当てはまります。"]], why: "「以上」と「未満」を使うと、だれもが1つだけ選べます。ヒストグラムの階級も、同じ考え方です。" },
  { name: "必要のない個人情報", bad: "睡眠の調査です。はじめに、名前、住所、電話番号を書いてください。", came: ["（空らん）", "書きたくありません", "（空らん）"], ask: "答えるのが、こわくなる質問です。どう直す？",
    good: "学年だけを聞き、「答えは睡眠の調査だけに使います」と書いておく。", after: ["1年", "1年", "2年"],
    others: [["名前と住所だけにして、電話番号は聞かない。", "名前も住所も、睡眠の調査には使いません。"], ["「必ず全部書いてください」と太字で書く。", "必要のない情報を無理に集めることになります。"]], why: "目的に必要なことだけを聞き、使い道を伝えます。安心できると、正直な答えも増えます。" },
];
export const ASK_ALL = QS.length;

export function askLab(): HTMLElement {
  const g = guide(SCENE, girl, "花子", "聞き方を直そう", "睡眠のアンケートを作ってみたんだけど、変な答えばかり集まるの。どこがいけないんだろう？", "think");
  const box = h("div", { class: "panel" });
  const yet = QS.findIndex((q) => !log.ask.solved(q.bad));
  let at = yet < 0 ? QS.length - 1 : yet;
  const bubbles = (list: string[], ok = false): HTMLElement => h("ul", { class: `came${ok ? " ok" : ""}` }, ...list.map((t) => h("li", {}, t)));
  function draw(): void {
    const q = QS[at], out = h("div", { "aria-live": "polite" });
    const all: [string, string | null][] = shuffle([[q.good, null], ...q.others]);
    const came = h("div", {}, h("h3", {}, "集まった答え"), bubbles(q.came));
    const buttons = all.map(([t, no]) => h("button", { class: "choice", onclick: (e: Event) => { log.ask.add(q.bad, t, q.good, !no); judge(e.currentTarget as HTMLButtonElement, no); } }, t));
    /** again は、前に全部終わっていて、最後の画面を出し直すとき */
    const judge = (me: HTMLButtonElement, no: string | null, again = false): void => {
      if (no) { me.classList.add("ng"); me.disabled = true; out.replaceChildren(note(false, "まだ困る人がいます", no)); g.say("うーん、これだと、まだ困る人がいそう。", "think"); return; }
      me.classList.add("ok"); buttons.forEach((b) => { b.disabled = true; });
      const last = at + 1 === QS.length;
      const next = h("button", { class: "btn main", onclick: () => { at++; draw(); box.scrollIntoView({ block: "nearest" }); } }, "次の質問");
      came.replaceChildren(h("h3", {}, "直したあとに集まった答え"), bubbles(q.after, true));
      out.replaceChildren(note(true, q.name === "必要のない個人情報" ? "正解：安心して答えられます" : "正解：答えがそろいました", q.why), last ? note(true, "5つとも直りました", "聞き方がよいと、あとの整理がぐっと楽になります。自分たちのアンケートも、友だちに一度ためしてもらって直しましょう。") : next);
      g.say(last ? "ありがとう！ これなら、みんな答えやすいね。" : "なるほど！ これなら迷わないね。", "happy");
      top.replaceChildren(stars(at + 1, QS.length));
      if (!last) next.focus({ preventScroll: true }); else if (!again) confetti();
    };
    const top = h("div", {}, stars(at, QS.length));
    box.replaceChildren(top, h("h2", {}, q.name), h("div", { class: "paper" }, h("small", {}, "花子が作った質問"), q.bad), came, h("h3", {}, q.ask), h("div", { class: "choices" }, ...buttons), out);
    if (yet < 0) judge(buttons[all.findIndex(([, no]) => !no)], null, true);
  }
  draw();
  return h("div", {}, g.el, box);
}
