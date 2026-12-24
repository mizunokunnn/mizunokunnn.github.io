import type { PlanId } from "./sim.ts";

// ---- 1 問題を見つける
export type Who = "girl" | "sora" | "tamura" | "teacher" | "peta";
export const NAME: Record<Who, string> = { girl: "花子", sora: "ソラ", tamura: "売店の田村さん", teacher: "5時間目の先生", peta: "ペタリ" };
export interface Voice { id: string; who: Who; text: string; fact: boolean; why: string }
export const VOICES: Voice[] = [
  { id: "v1", who: "girl", text: "時計で測ったら、最後の人が買い終わったのは13時16分だった。", fact: true, why: "時計で測った結果で、だれが見ても同じ。" },
  { id: "v2", who: "sora", text: "みんな、並び方がへたなんだと思うな。", fact: false, why: "「へた」かどうかは、人によって変わる。" },
  { id: "v3", who: "tamura", text: "レジは1つ。働いているのは、私1人です。", fact: true, why: "見に行けば確かめられる。" },
  { id: "v4", who: "teacher", text: "最近の生徒は、のんびりしすぎだね。", fact: false, why: "先生の感じ方で、確かめた数字がない。" },
  { id: "v5", who: "girl", text: "90人のうち40人が、13時までに買えなかったよ。", fact: true, why: "人数を数えた結果。" },
];
export interface Goal { id: string; text: string; ok: boolean; why: string }
export const GOALS: Goal[] = [
  { id: "vague", text: "売店を、もっとよくする", ok: false, why: "何がどうなれば「よくなった」のか分からない。あとで、できたかどうかを確かめられないよ。" },
  { id: "tool", text: "売店のレジを2つにする", ok: false, why: "これは解決策の1つ。原因を調べる前に決めると、ほかのよい方法を見落とすよ。" },
  { id: "good", text: "13時までに、90人全員が買い終わる", ok: true, why: "いつまでに、だれが、どうなるかが決まっている。あとで測って確かめられるね。" },
  { id: "feel", text: "並ぶ人の、いらいらを減らす", ok: false, why: "大事なことだけれど、「いらいら」は測りにくい。数字で確かめられる形にしよう。" },
];

// ---- 2 ブレインストーミング
export const RULES = ["人の意見を批判しない", "自由に発言する", "質より量。たくさん出す", "人の意見に、自分の意見を足す"] as const;
export interface Talk { id: string; who: Who; text: string; /** 付せんに書く短い文 */ note?: string; /** 破っているルールの番号 */ breaks?: number; why: string }
export const TALKS: Talk[] = [
  { id: "n1", who: "sora", text: "値段が見えないから、レジの前に来てから選んでる。", note: "前に来てから選ぶ", why: "" },
  { id: "n2", who: "girl", text: "1万円札で払う人が多くて、おつりに時間がかかるよ。", note: "おつりに時間がかかる", why: "" },
  { id: "x1", who: "sora", text: "えー、それはちがうでしょ。おつりなんて関係ないよ。", breaks: 0, why: "出たばかりの意見を否定すると、次の意見が出にくくなる。正しいかどうかは、あとで確かめればいいんだ。" },
  { id: "n3", who: "tamura", text: "品物を取りに、奥まで行くことがあるねえ。", note: "奥まで品物を取りに行く", why: "" },
  { id: "n4", who: "girl", text: "レジが1つしかない。", note: "レジが1つしかない", why: "" },
  { id: "n5", who: "sora", text: "それに足すと、売店の人も1人だけだよね。", note: "売店の人が1人だけ", why: "" },
  { id: "x2", who: "teacher", text: "もう5つも出たね。いい意見だけ残して、終わりにしよう。", breaks: 2, why: "この場では、よい意見をしぼるより、数を出すことが先。しぼるのは、このあとの手順でやるよ。" },
  { id: "n6", who: "teacher", text: "チャイムと同時に、みんなが走ってくるね。", note: "チャイムと同時に全員来る", why: "" },
  { id: "n8", who: "sora", text: "パンのにおいに、全校がすい寄せられてるんだ！", note: "パンのにおいがすごい", why: "" },
  { id: "n7", who: "girl", text: "雨の日は外に行けないから、もっと混むよ。", note: "雨の日はもっと混む", why: "" },
];

// ---- 3 KJ法
export const GROUP_HINTS = ["1人に時間がかかる", "レジや人が足りない", "一度に集まる", "そのほか"];
export const SAMPLE_GROUPS: [string, string[]][] = [["1人に時間がかかる", ["n1", "n2", "n3"]], ["レジや人が足りない", ["n4", "n5"]], ["一度に集まる", ["n6", "n7", "n8"]]];

// ---- 4 ロジックツリー
export interface Branch { id: string; text: string; ok: boolean; why: string; leaves: string[]; look?: string; found?: string }
export const BRANCHES: Branch[] = [
  { id: "time", text: "1人にかかる時間が長い", ok: true, why: "", leaves: ["選ぶのに迷う", "品物を取りに行く", "お金とおつりに時間がかかる"], look: "ストップウォッチで測る", found: "1人あたり、平均24秒。90人だと36分かかる。" },
  { id: "two", text: "レジを2つにする", ok: false, why: "それは「なぜ？」の答えではなく、解決策だね。解決策は、原因が分かってから考えよう。", leaves: [] },
  { id: "desk", text: "レジや人の数が足りない", ok: true, why: "", leaves: ["レジが1つしかない", "売店の人が1人だけ"], look: "田村さんに聞く", found: "人をふやせるのは、早くて来年の4月。給料も必要になる。" },
  { id: "kind", text: "田村さんは、やさしい", ok: false, why: "田村さんがやさしいのは本当だけど、おそくなる原因とはつながらないね。", leaves: [] },
  { id: "rush", text: "一度に人が集まる", ok: true, why: "", leaves: ["チャイムと同時に全員来る", "雨の日はもっと混む"], look: "来た時刻を数える", found: "90人のうち72人が、最初の4分に来る。ただし、来る時刻を分けても、1人24秒は変わらない。" },
];
export const PARTS = [{ id: "choose", name: "品物を選ぶ", sec: 6, color: "#62a8ff" }, { id: "take", name: "品物を取る", sec: 5, color: "#59b67f" }, { id: "pay", name: "お金を払う、おつりをもらう", sec: 13, color: "#ef6a5b" }];

// ---- 5 解決策
export interface Plan { id: PlanId; name: string; what: string; effect: string; cost: string; ready: string; /** 資料から考えたときの点（効果、実現しやすさ、費用） */ fair: [number, number, number]; /** ガントチャートの「作る物」 */ make: string; again: string }
export const PLANS: Plan[] = [
  { id: "menu", name: "入口にメニュー表", what: "並びながら、値段を見て選べるようにする。", effect: "選ぶ時間 6秒 → 2秒", cost: "500円（画用紙）", ready: "生徒会だけで作れる", fair: [2, 3, 3], make: "メニュー表を作る", again: "並ぶ間に選べるようになった" },
  { id: "money", name: "お金を先に用意", what: "列の途中に「お金を手に持とう」の看板と、両替の箱を置く。", effect: "お金の時間 13秒 → 6秒", cost: "1,000円（看板と箱）", ready: "田村さんの協力がいる", fair: [3, 3, 3], make: "看板と両替の箱を作る", again: "お金を持って待つ人がふえた" },
  { id: "reserve", name: "朝のうちに予約", what: "朝に注文とお金を集め、昼は受け取るだけにする。", effect: "予約した人は 24秒 → 6秒（半分の人が使う見こみ）", cost: "3,000円（用紙と箱）", ready: "毎朝、係の仕事がある", fair: [3, 2, 2], make: "注文用紙と集める箱を作る", again: "半分の人が、受け取るだけになった" },
  { id: "stagger", name: "学年で時間を分ける", what: "1年、2年、3年の順に、6分ずつずらして買いに来る。", effect: "1人24秒のまま。来る時刻が変わる", cost: "0円", ready: "先生たちの許可がいる", fair: [1, 2, 3], make: "学年ごとの時間の表を作る", again: "学年ごとに分かれて来た" },
  { id: "call", name: "早く並ぶように放送", what: "昼休みになったら、放送でよびかける。", effect: "1人24秒のまま。来るのが早くなる", cost: "0円", ready: "放送委員にたのめる", fair: [1, 3, 3], make: "放送の原稿を作る", again: "みんなが、もっと早く来た" },
  { id: "window", name: "レジを2つにする", what: "レジを買い、売店の人をもう1人やとう。", effect: "2人ずつ買える", cost: "毎月60,000円", ready: "早くて来年の4月", fair: [3, 1, 1], make: "", again: "" },
];
export const plan = (id: string): Plan => PLANS.find((p) => p.id === id)!;
export const CRITERIA = ["効果", "実現しやすさ", "費用の安さ"] as const;

// ---- 6 計画
export const DAYS = 10;
export interface Task { id: string; name: string; days: number; after: string[]; color: string }
export const tasks = (make: string): Task[] => [
  { id: "a", name: "田村さんに相談する", days: 2, after: [], color: "#ef6a5b" },
  { id: "b", name: "やり方を決める", days: 2, after: ["a"], color: "#ffb52e" },
  { id: "c", name: make, days: 3, after: ["b"], color: "#62a8ff" },
  { id: "d", name: "全校にお知らせする", days: 2, after: ["b"], color: "#b98ae0" },
  { id: "e", name: "ためして、直す", days: 1, after: ["c", "d"], color: "#59b67f" },
  { id: "f", name: "全校で始める", days: 1, after: ["e"], color: "#3a2b3c" },
];
export const GOOD_DAYS: Record<string, number> = { a: 1, b: 3, c: 5, d: 5, e: 8, f: 9 };

// ---- 8 確認問題。答えは先頭（出すときに並べかえる）
export interface Quiz { q: string; a: string[]; why: string }
export const QUIZ: Quiz[] = [
  { q: "「問題」とは、何と何の差のことか。", a: ["理想と現実", "事実と意見", "原因と結果", "費用と効果"], why: "こうなってほしい姿（理想）と、今の姿（現実）の差が「問題」。" },
  { q: "ブレインストーミング中に、してはいけないことはどれか。", a: ["出た意見を、その場で批判する", "思いつきを、そのまま話す", "人の意見に、自分の意見を足す", "できるだけ多くの意見を出す"], why: "批判すると意見が出にくくなる。よしあしは、あとの手順で決める。" },
  { q: "カードに書いた意見を、似たものどうしで集めて名前をつけ、整理する方法はどれか。", a: ["KJ法", "PERT図", "PDCAサイクル", "評価表"], why: "考え出した文化人類学者、川喜田二郎の頭文字からついた名前。" },
  { q: "「なぜ？」をくり返して、原因を枝分かれの図に表すものはどれか。", a: ["ロジックツリー", "ガントチャート", "PERT図", "棒グラフ"], why: "問題から枝を広げると、どこに大きな原因があるかを見つけやすい。" },
  { q: "作業ごとの始まりと終わりを、横の棒で表す図はどれか。", a: ["ガントチャート", "ロジックツリー", "PERT図", "KJ法"], why: "PERT図は、作業の順番のつながりを矢印で表す図。" },
  { q: "PDCAサイクルの「C」では、何をするか。", a: ["実行した結果を、目標と比べて確かめる", "計画を立てる", "計画を実行する", "やり方を直して、次につなげる"], why: "CはCheck（評価）。Plan、Do、Check、Actの順にくり返す。" },
];
