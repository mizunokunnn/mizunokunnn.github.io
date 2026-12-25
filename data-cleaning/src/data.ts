/** 架空の1年生32人のアンケート。直す所（ISSUES）は、もとの用紙や本人への確認とセットにしてある */
export type Col = "no" | "way" | "commute" | "sleep" | "phone";
export type NumCol = "commute" | "sleep" | "phone";
export type Act = "fix" | "blank" | "keep" | "drop";
export type Row = Record<Col, string>;
export interface Issue { row: number; col: Col; kind: string; act: Act; /** 直したあとの値 */ value?: string; /** もとの用紙や、本人に聞いて分かったこと */ paper: string; why: string }

export const COLS: { id: Col; name: string; unit: string; rule: string }[] = [
  { id: "no", name: "番号", unit: "", rule: "1人に1つ。1番から32番まで" },
  { id: "way", name: "通学方法", unit: "", rule: "徒歩・自転車・バス・電車・船から1つ" },
  { id: "commute", name: "通学時間", unit: "分", rule: "家から学校まで。片道を、分で" },
  { id: "sleep", name: "睡眠時間", unit: "時間", rule: "平日1日。1時間30分なら1.5" },
  { id: "phone", name: "スマホ", unit: "分", rule: "平日1日に使う時間を、分で" },
];
export const WAYS = ["徒歩", "自転車", "バス", "電車", "船"];

const RAW = `1,自転車,15,7,120
2,電車,45,6.5,180
3,徒歩,10,8,60
4,自転車,20,７,150
5,電車,50,6,200
6,バス,30,7.5,90
7,自転車,12,6.5,2時間
8,電車,1時間10分,5.5,160
9,徒歩,8,70,100
10,自転車,25,,140
11,バス,35,6,210
12,じてんしゃ,18,7.5,75
13,電車,55,6.5,130
14,船,150,5,45
15,徒歩,5,8.5,30
16,自転車,22,7時間,110
17,電車,40,6,240
18,バス,28,6.5,0
19,自転車,16,3.5,165
20,電車,60,7,
21,徒歩,12,6.5,95
22,自転車,999,7.5,125
23,バス,32,7,155
24,電車,48,6.5,-30
25,チャリ,14,8,80
26,徒歩,7,5.5,420
27,電車,42,6,170
28,自転車,24,420,105
29,バス,38,5.5,190
30,でんしゃ,52,6,115
31,自転車,19,25,135
32,徒歩,9,6.5,85分
23,バス,32,7,155`;
export const ROWS: Row[] = RAW.split("\n").map((l) => { const [no, way, commute, sleep, phone] = l.split(","); return { no, way, commute, sleep, phone }; });

const at = (no: number, col: Col, kind: string, act: Act, value: string | undefined, paper: string, why: string): Issue => ({ row: no - 1, col, kind, act, value, paper, why });
export const ISSUES: Issue[] = [
  at(4, "sleep", "全角の数字", "fix", "7", "もとの用紙には「7」と書いてある。", "全角の「７」は、表計算ソフトで文字として扱われることがあります。半角の7にそろえると、確実に計算できます。"),
  at(7, "phone", "単位つきの値", "fix", "120", "もとの用紙には「2時間」と書いてある。", "きまりは「分」なので、2×60で120。単位の文字が入っていると、計算に使えません。"),
  at(8, "commute", "単位つきの値", "fix", "70", "もとの用紙には「1時間10分」と書いてある。", "きまりは「分」なので、60＋10で70。"),
  at(9, "sleep", "異常値", "fix", "7", "もとの用紙には「7.0」と書いてある。", "小数点が抜けて70になった、入力ミスでした。1日は24時間なので、70時間はありえません。原因が分かる外れ値を、異常値と呼びます。"),
  at(10, "sleep", "欠損値", "blank", undefined, "もとの用紙も空らん。本人は「おぼえていない」と言っている。", "分からない値は、欠損値として空けておきます。0を入れると「眠らなかった」という意味になり、平均も下がってしまいます。"),
  at(12, "way", "表記ゆれ", "fix", "自転車", "もとの用紙には「じてんしゃ」と書いてある。", "同じ意味でも、書き方がちがうと別のものとして数えられます。"),
  at(14, "commute", "外れ値", "keep", undefined, "本人に聞くと「島から船とバスで通っている。150分で合っている」とのこと。", "ほかから大きく離れた外れ値ですが、本当の値です。めずらしいという理由だけで消してはいけません。"),
  at(16, "sleep", "単位つきの値", "fix", "7", "もとの用紙には「7時間」と書いてある。", "数字だけにすると、計算に使えます。"),
  at(18, "phone", "本当の0", "keep", undefined, "本人に聞くと「スマホを持っていないので0分」とのこと。", "この0は「使っていない」という正しい回答です。空らん（分からない）とは意味がちがいます。"),
  at(19, "sleep", "外れ値", "keep", undefined, "本人に聞くと「3時半に起きて、市場を手伝っている。3.5時間で合っている」とのこと。", "短くてびっくりしますが、本当の値です。残しておきます。"),
  at(20, "phone", "欠損値", "fix", "145", "もとの用紙には「145」と書いてある。入力もれだった。", "空らんを見つけたら、まずもとの記録を確かめます。分かれば、欠損値にしなくてすみます。"),
  at(22, "commute", "異常値", "blank", undefined, "用紙のすみに「答えたくない人は999と書く」とある。", "999分ではなく「無回答」の記号でした。そのまま計算すると平均が大きくずれるので、欠損値にします。"),
  { row: 32, col: "no", kind: "重複", act: "drop", paper: "用紙は1枚だけ。入力した人が、同じ用紙を2回入力していた。", why: "同じ人を2回数えてしまうので、片方の行を消します。" },
  at(24, "phone", "異常値", "blank", undefined, "用紙でも「-30」と読める。本人は「おぼえていない」と言っている。", "使った時間がマイナスになることはありません。30の書きまちがいに見えますが、確かめられないので、欠損値にします。"),
  at(25, "way", "表記ゆれ", "fix", "自転車", "もとの用紙には「チャリ」と書いてある。", "「チャリ」も「自転車」にそろえると、まとめて数えられます。"),
  at(26, "phone", "外れ値", "keep", undefined, "本人に聞くと「毎日スマホで動画を編集している。420分くらいで合っている」とのこと。", "7時間は長いですが、本当の値です。残しておきます。"),
  at(28, "sleep", "異常値", "fix", "7", "もとの用紙には「420分」と書いてある。", "きまりは「時間」なので、420÷60で7。単位を取りちがえていました。"),
  at(30, "way", "表記ゆれ", "fix", "電車", "もとの用紙には「でんしゃ」と書いてある。", "「でんしゃ」と「電車」は、コンピュータには別の文字です。"),
  at(31, "sleep", "異常値", "blank", undefined, "用紙でも「25」と読める。本人は「おぼえていない」と言っている。", "1日は24時間なので、25時間はありえません。2.5か5か、確かめる方法がないので、欠損値にします。"),
  at(32, "phone", "単位つきの値", "fix", "85", "もとの用紙には「85分」と書いてある。", "数字だけにすると、計算に使えます。"),
];

/** 表計算ソフトと同じように、半角の数字だけを数として読む */
export const num = (s: string): number | null => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null);
export const nums = (rows: Row[], c: Col): number[] => rows.map((r) => num(r[c])).filter((n): n is number => n !== null);
export const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;
export const median = (v: number[]): number => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const show = (n: number): string => (Math.round(n * 10) / 10).toLocaleString("ja-JP");

/** そうじが全部終わったときの表 */
export const CLEAN: Row[] = ROWS.slice(0, 32).map((r) => ({ ...r }));
for (const i of ISSUES) if (i.act === "fix") CLEAN[i.row][i.col] = i.value!; else if (i.act === "blank") CLEAN[i.row][i.col] = "";

/** いまの表。そうじをすると、ここが変わる */
export const table = { rows: ROWS.map((r) => ({ ...r })), gone: new Set<number>(), done: new Set<Issue>() };
/** 正しい直し方を、表に入れる */
export function apply(i: Issue, row = i.row): void {
  table.done.add(i);
  if (i.act === "fix") table.rows[row][i.col] = i.value!; else if (i.act === "blank") table.rows[row][i.col] = ""; else if (i.act === "drop") table.gone.add(row);
}
export const live = (): Row[] => table.rows.filter((_, i) => !table.gone.has(i));
