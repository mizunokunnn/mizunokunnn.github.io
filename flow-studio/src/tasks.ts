/** 課題。id は記録に使うので変えない。ok は、最後のようすを見て、だめな所を文で返す（よければ null） */
import { girl, sora } from "../../shared/lab/people.ts";
import { bot, dot, edge, INK, move, path, put, rect, say, text } from "./art.ts";
import { type Node, type Part, type State, Stop, type Vars, vars } from "./engine.ts";

export interface Case<C> { name: string; data: C }
export interface Task<W = any, C = any> {
  id: string; title: string; learn: string; text: string; after: string;
  cases: Case<C>[]; start: (c: C) => { v?: Vars; w: W };
  draw: (s: State<W>, c: C) => string; ok: (s: State<W>, c: C) => string | null;
  parts: Part<W>[]; hints: string[]; answer: Node[];
}
const task = <W, C>(t: Task<W, C>): Task => t as Task;
export const begin = (t: Task, c: unknown): State => { const s = t.start(c); return { v: vars(s.v), w: s.w, out: [] }; };
const n = (part: string, more: Omit<Node, "part"> = {}): Node => ({ part, ...more });
const list = (...ids: string[]): Node[] => ids.map((i) => n(i));
const sky = (c: string): string => rect(0, 0, 400, 240, c, 0);
/** 変数の今の値。まだ無ければ other（絵を描くときに使う） */
const now = (s: State, k: string, other = 0): number => (k in s.v ? s.v[k] : other);
const last = (s: State): string | undefined => s.out.at(-1);
const board = (t: string | undefined, x: number, y: number, w: number): string => rect(x, y, w, 40, "#23303f", 8, edge()) + text(t ?? "", x + w / 2, y + 27, 17, "#ffd23f");

// ── 順次 ──
interface Cup { open: boolean; water: boolean; soft: boolean; sauce: boolean; lost: boolean; time: boolean }
const cup = task<Cup, null>({
  id: "cup", title: "カップ焼きそば", learn: "順次", text: "部品を正しい順にならべて、おいしい焼きそばを作ろう。",
  after: "上から順に1つずつ動かすつくりを「順次構造」という。同じ部品でも、順番が違うと結果が変わる。",
  cases: [{ name: "1人前", data: null }], start: () => ({ w: { open: false, water: false, soft: false, sauce: false, lost: false, time: false } }),
  parts: [
    { id: "sauce", kind: "act", label: "ソースを混ぜる", do: ({ w }) => { if (!w.open) throw new Stop("ふたが閉まっていて、ソースを入れられません。"); w.sauce = true; } },
    { id: "wait", kind: "act", label: "3分待つ", do: ({ w }) => { w.time = true; if (w.water) w.soft = true; } },
    { id: "open", kind: "act", label: "ふたを開ける", do: ({ w }) => { w.open = true; } },
    { id: "drain", kind: "act", label: "お湯を捨てる", do: ({ w }) => { if (!w.water) throw new Stop("お湯が入っていないので、捨てるものがありません。"); w.water = false; if (w.sauce) { w.sauce = false; w.lost = true; } } },
    { id: "pour", kind: "act", label: "お湯を入れる", do: ({ w }) => { if (!w.open) throw new Stop("ふたが閉まっていて、お湯が入りません。"); w.water = true; } },
  ],
  ok: ({ w }) => (w.lost ? "ソースが、お湯といっしょに流れてしまいました。" : !w.soft ? "めんが、かたいままです。" : w.water ? "お湯が残っていて、水っぽい焼きそばです。" : !w.sauce ? "ソースの味がしません。" : null),
  draw: ({ w }) => `${sky("#cfe6f5")}${[60, 120].map((y) => `<path d="M0 ${y}H400" stroke="#b7d6ea" stroke-width="3"/>`).join("")}${[50, 130, 210, 290, 370].map((x) => `<path d="M${x} 0V180" stroke="#b7d6ea" stroke-width="3"/>`).join("")}${rect(0, 176, 400, 64, "#c08c58", 0)}${rect(0, 172, 400, 10, "#e0ad74", 0, edge(2))}
    ${put(`${path("M-34 40Q-40 -20 0 -24Q40 -20 34 40Z", "#ef6a5b", 4)}${path("M32 -4Q58 -12 60 -30", "none", 9)}${path("M-22 -18Q0 -62 24 -18", "none", 6)}`, 62, 136, 1)}
    ${rect(306, 84, 76, 92, "#fff", 12, edge(4))}${rect(316, 96, 56, 32, "#23303f", 5)}${text(w.time ? "0:00" : "3:00", 344, 119, 19, w.time ? "#8bd8a0" : "#ffd23f")}${dot(330, 152, 8, "#ef6a5b", edge(2))}${dot(358, 152, 8, "#8bd8a0", edge(2))}
    ${path("M128 112L142 192H258L272 112Z", "#fff", 4)}${path("M132 134L138 168H262L268 134Z", "#ef6a5b", 3)}${text("焼きそば", 200, 158, 18, "#fff")}
    ${w.open ? `<ellipse cx="200" cy="112" rx="72" ry="21" fill="${w.sauce ? "#a8642e" : "#ffe6a0"}" ${edge(4)}/>${[0, 1, 2, 3].map((i) => `<path d="M${152 + i * 20} ${110 + (i % 2) * 6}q12 -10 22 0t22 0" fill="none" stroke="${w.sauce ? "#6e3b16" : "#dcb14e"}" stroke-width="4" stroke-linecap="round"/>`).join("")}${w.water ? `<ellipse cx="200" cy="112" rx="68" ry="18" fill="#7cc4f2" opacity=".72"/>` : ""}` : `<ellipse cx="200" cy="110" rx="78" ry="22" fill="#ffd23f" ${edge(4)}/><ellipse cx="200" cy="108" rx="46" ry="11" fill="#fff"/>`}
    ${w.open ? move("lid", 292, 196, `<ellipse rx="46" ry="12" fill="#ffd23f" ${edge(4)}/>`) : ""}
    ${w.water || w.soft ? `<path d="M176 82q-10 -14 0 -28t0 -28M204 78q-10 -14 0 -28t0 -28M232 82q-10 -14 0 -28t0 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` : ""}`,
  hints: ["ふたが閉まっていると、お湯もソースも入らない。", "ソースを入れたあとで、お湯を捨てると、どうなるだろう。"],
  answer: list("open", "pour", "wait", "drain", "sauce"),
});

interface Grid { x: number; y: number; dir: number }
const MAP = [".....", ".##..", "S..#."], GOAL = [4, 0];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
const robot = task<Grid, null>({
  id: "robot", title: "お弁当の配達", learn: "順次", text: "ネジまるロボットに命令して、お弁当を家まで運ぼう。ロボットは、赤い三角の向きに進む。",
  after: "コンピュータは、書かれた命令だけを、書かれた順に動かす。「だいたいあっちへ」では動けない。",
  cases: [{ name: "いつもの家", data: null }], start: () => ({ w: { x: 0, y: 2, dir: 0 } }),
  parts: [
    { id: "go", kind: "act", label: "前へ1つ進む", max: 8, do: ({ w }) => { const x = w.x + DX[w.dir % 4], y = w.y + DY[w.dir % 4]; if (MAP[y]?.[x] === undefined || MAP[y][x] === "#") throw new Stop("ぶつかって、進めません。向きと、進む数を見直そう。"); w.x = x; w.y = y; } },
    { id: "right", kind: "act", label: "右を向く", max: 3, do: ({ w }) => { w.dir = (w.dir + 1) % 4; } },
    { id: "left", kind: "act", label: "左を向く", max: 3, do: ({ w }) => { w.dir = (w.dir + 3) % 4; } },
  ],
  ok: ({ w }) => (w.x === GOAL[0] && w.y === GOAL[1] ? null : "まだ家に着いていません。"),
  draw: ({ w }) => `${sky("#dfeccb")}${MAP.map((row, y) => [...row].map((c, x) => `${rect(34 + x * 67, 20 + y * 67, 64, 64, "#fffdf4", 8, `stroke="#b9cba0" stroke-width="2"`)}${c === "#" ? `${path(`M${44 + x * 67} ${76 + y * 67}V${44 + y * 67}L${66 + x * 67} ${26 + y * 67}L${88 + x * 67} ${44 + y * 67}V${76 + y * 67}Z`, "#b7c0cc")}${rect(57 + x * 67, 52 + y * 67, 18, 24, "#7d8896", 2)}` : ""}`).join("")).join("")}
    ${path("M312 76V44L334 24L356 44V76Z", "#ef6a5b", 4)}${rect(325, 50, 18, 26, "#ffd23f", 2, edge(3))}
    ${bot(66 + w.x * 67, 52 + w.y * 67, w.dir * 90, w.x === GOAL[0] && w.y === GOAL[1] ? "happy" : "normal")}`,
  hints: ["ロボットになったつもりで、通る道を指でたどってみよう。", "「右を向く」「左を向く」は、その場で向きが変わるだけ。進むには「前へ1つ進む」がいる。"],
  answer: list("left", "go", "go", "right", "go", "go", "go", "go"),
});

// ── 分岐 ──
const bag = task<object, { bag: boolean; sum: number }>({
  id: "bag", title: "コンビニのレジ袋", learn: "片方だけの分岐", text: "袋がいる人だけ、合計に5円をたす。最後に、合計をだれにでも表示しよう。",
  after: "条件で道が分かれるつくりを「分岐構造」という。することがない側は、空のままでよい。",
  cases: [{ name: "袋がいる人", data: { bag: true, sum: 300 } }, { name: "袋がいらない人", data: { bag: false, sum: 420 } }],
  start: (c) => ({ v: { 合計: c.sum }, w: c }),
  parts: [
    { id: "show", kind: "io", label: "合計を表示する", do: (s) => { s.out.push(`${s.v.合計}円`); }, py: "print(合計)" },
    { id: "need", kind: "if", label: "袋がいる？", test: (s) => (s.w as { bag: boolean }).bag, py: '袋 == "いる"' },
    { id: "minus", kind: "act", label: "合計 ← 合計 − 5", sets: "合計", do: ({ v }) => { v.合計 -= 5; }, py: "合計 = 合計 - 5" },
    { id: "plus", kind: "act", label: "合計 ← 合計 ＋ 5", sets: "合計", do: ({ v }) => { v.合計 += 5; }, py: "合計 = 合計 + 5" },
  ],
  ok: (s, c) => (s.out.length !== 1 ? (s.out.length ? "合計が2回以上、表示されました。" : "合計が、まだ表示されていません。") : last(s) === `${c.sum + (c.bag ? 5 : 0)}円` ? null : c.bag ? "袋の代金5円が、正しくたされていません。" : "袋がいらないのに、合計が変わりました。"),
  draw: (s, c) => `${sky("#ffe9c4")}${[0, 1, 2].map((i) => `${rect(20 + i * 62, 26, 54, 70, "#fff", 4, edge(2))}${rect(26 + i * 62, 60, 18, 30, ["#ef6a5b", "#8bd8a0", "#62a8ff"][i], 4)}${rect(48 + i * 62, 60, 18, 30, ["#ffd23f", "#b98ae0", "#f2a65a"][i], 4)}`).join("")}
    ${put(girl(c.bag ? "happy" : "normal"), 236, 56, .54)}${say(c.bag ? "袋もください" : "袋はいりません", 226, 14, 150)}${rect(0, 184, 400, 56, "#59b67f", 0)}${rect(0, 180, 400, 12, "#8bd8a0", 0, edge(2))}
    ${path("M34 184V132H154V184Z", "#e8edf4", 4)}${board(s.out.length ? last(s) : `${now(s, "合計")}円`, 26, 100, 136)}
    ${path("M178 184L198 148L218 184Z", "#fff", 3)}${rect(190, 168, 16, 16, "#2f4a3c", 2)}${rect(228, 146, 22, 38, "#8bd8a0", 5, edge(3))}${rect(233, 138, 12, 9, "#fff", 2, edge(2))}
    ${c.bag && now(s, "合計") > c.sum ? path("M166 192V136H262V192Z M188 136q0 -22 12 -22t12 22M216 136q0 -22 12 -22t12 22", "#ffffffb8", 3) : ""}`,
  hints: ["5円をたすのは、「はい」の道だけ。", "合計の表示は、2つの道が合流したあとに置くと1枚ですむ。"],
  answer: [n("need", { yes: list("plus"), no: [] }), n("show")],
});

const gate = task<{ open: boolean }, number>({
  id: "gate", title: "駅の改札", learn: "2つに分ける分岐", text: "運賃は180円。残高が足りる人からは運賃を引いてとびらを開け、足りない人にはチャージをお願いしよう。",
  after: "「180円ちょうど」のような境目は、≧ と ＞ で結果が変わる。境目の値で必ず確かめよう。",
  cases: [{ name: "残高500円", data: 500 }, { name: "残高100円", data: 100 }, { name: "残高180円", data: 180 }],
  start: (c) => ({ v: { 残高: c }, w: { open: false } }),
  parts: [
    { id: "over", kind: "if", label: "残高 ＞ 180", test: ({ v }) => v.残高 > 180, py: "残高 > 180" },
    { id: "open", kind: "io", label: "とびらを開ける", do: (s) => { s.w.open = true; }, py: 'print("とびらを開ける")' },
    { id: "charge", kind: "io", label: "「チャージしてください」|と表示する", do: (s) => { s.out.push("チャージしてください"); }, py: 'print("チャージしてください")' },
    { id: "pay", kind: "act", label: "残高 ← 残高 − 180", sets: "残高", do: ({ v }) => { v.残高 -= 180; }, py: "残高 = 残高 - 180" },
    { id: "enough", kind: "if", label: "残高 ≧ 180", test: ({ v }) => v.残高 >= 180, py: "残高 >= 180" },
  ],
  ok: (s, c) => { const can = c >= 180;
    if (can && !s.w.open) return "残高は足りるのに、とびらが開きません。";
    if (!can && s.w.open) return "残高が足りないのに、とびらが開きました。";
    if (can && s.v.残高 !== c - 180) return "運賃の180円が、正しく引かれていません。";
    if (!can && s.v.残高 !== c) return "通れないのに、残高がへりました。";
    if (can && s.out.length) return "通れる人にまで、チャージをお願いしています。";
    return !can && !s.out.length ? "通れない理由が、表示されていません。" : null; },
  draw: (s, c) => `${sky("#dbe6f2")}${rect(0, 30, 400, 34, "#2170ae", 0)}${text("改札口", 200, 54, 20, "#fff")}${rect(0, 200, 400, 40, "#aebccb", 0)}
    ${move("who", s.w.open ? 270 : 40, 102, put(sora(s.w.open ? "happy" : s.out.length ? "surprise" : "normal"), 0, 0, .36))}
    ${rect(176, 130, 62, 84, "#f4f7fa", 8, edge(4))}${rect(184, 140, 46, 22, "#23303f", 4)}${text(now(s, "残高"), 207, 157, 16, "#ffd23f")}${dot(207, 184, 11, s.w.open ? "#59b67f" : s.out.length ? "#ef6a5b" : "#b7c0cc", edge(3))}
    ${move("door", 236, s.w.open ? 212 : 150, rect(0, 0, 34, s.w.open ? 2 : 48, "#ef6a5b", 6, edge(3)))}
    ${board(last(s) ?? (s.w.open ? "どうぞ" : `ICカード ${c}円`), 92, 64, 216)}`,
  hints: ["足りる人だけの仕事と、足りない人だけの仕事に、部品を分けてみよう。", "残高がちょうど180円の人は、通れるだろうか。"],
  answer: [n("enough", { yes: list("pay", "open"), no: list("charge") })],
});

const cinema = task<object, number>({
  id: "cinema", title: "映画館の料金", learn: "分岐の中の分岐", text: "12歳以下は800円、13歳から18歳は1000円、19歳からは1800円。年齢を見て、料金を1回だけ表示しよう。",
  after: "3つ以上に分けたいときは、分岐の道の中に、もう1つ分岐を入れる。先に調べた条件は、次の分岐でも生きている。",
  cases: [{ name: "8歳", data: 8 }, { name: "12歳", data: 12 }, { name: "15歳", data: 15 }, { name: "18歳", data: 18 }, { name: "40歳", data: 40 }],
  start: (c) => ({ v: { 年齢: c }, w: {} }),
  parts: [
    { id: "p18", kind: "io", label: "「1800円」と表示する", do: (s) => { s.out.push("1800円"); }, py: 'print("1800円")' },
    { id: "a18", kind: "if", label: "年齢 ≦ 18", test: ({ v }) => v.年齢 <= 18, py: "年齢 <= 18" },
    { id: "p8", kind: "io", label: "「800円」と表示する", do: (s) => { s.out.push("800円"); }, py: 'print("800円")' },
    { id: "a12", kind: "if", label: "年齢 ≦ 12", test: ({ v }) => v.年齢 <= 12, py: "年齢 <= 12" },
    { id: "p10", kind: "io", label: "「1000円」と表示する", do: (s) => { s.out.push("1000円"); }, py: 'print("1000円")' },
  ],
  ok: (s, c) => { const right = c <= 12 ? "800円" : c <= 18 ? "1000円" : "1800円"; return !s.out.length ? "料金が表示されていません。" : s.out.length > 1 ? `${s.out.join("と")}の、${s.out.length}つが表示されました。` : s.out[0] === right ? null : `${c}歳の人に、${s.out[0]}と表示しています。`; },
  draw: (s, c) => `${sky("#4a3a5e")}${rect(60, 16, 280, 132, "#fff8e2", 6, edge(4))}${path("M0 0H70Q66 90 34 176H0Z", "#c8372d", 4)}${path("M400 0H330Q334 90 366 176H400Z", "#c8372d", 4)}${text("ひるの回　上映中", 200, 46, 17)}
    <text x="200" y="112" font-size="50" font-weight="800" text-anchor="middle" fill="${s.out.length ? "#c8372d" : "#cfc4b0"}">${last(s) ?? "？円"}</text>
    ${rect(0, 190, 400, 50, "#8f5a3a", 0)}${rect(0, 184, 400, 12, "#c08c58", 0, edge(2))}
    ${put(c <= 18 ? sora("happy") : girl("normal"), c <= 12 ? 104 : 92, c <= 12 ? 134 : 112, c <= 12 ? .28 : .36)}${rect(176, 156, 92, 36, "#fff", 8, edge(3))}${text(`${c}歳`, 222, 181, 20)}
    ${path("M292 200L286 158H330L324 200Z", "#ef6a5b", 3)}${[290, 302, 314, 326].map((x, i) => dot(x, 154 - (i % 2) * 6, 8, "#ffe6a0", edge(2))).join("")}`,
  hints: ["1つ目の分岐で「いいえ」になった人だけを、もう1つの分岐で分けてみよう。", "分岐の部品は、別の分岐の「はい」や「いいえ」の道にも入る。"],
  answer: [n("a12", { yes: list("p8"), no: [n("a18", { yes: list("p10"), no: list("p18") })] })],
});

// ── 反復 ──
interface Pen { x: number; y: number; dir: number; trail: number[][] }
const court = task<Pen, null>({
  id: "court", title: "コートの線引き", learn: "回数を決めた反復", text: "1辺5mの正方形のコートをかこう。ロボットは、進んだあとに線を残す。使える部品は、少ししかない。",
  after: "同じ仕事をくり返すつくりを「反復構造」という。4辺でも100辺でも、部品の数は変わらない。",
  cases: [{ name: "校庭", data: null }], start: () => ({ w: { x: 140, y: 56, dir: 0, trail: [[140, 56]] } }),
  parts: [
    { id: "t120", kind: "act", label: "右に120度回る", do: ({ w }) => { w.dir += 120; }, py: "右に回る(120)" },
    { id: "three", kind: "loop", label: "3回くり返す", times: 3 },
    { id: "go", kind: "act", label: "5m進む", do: ({ w }) => { w.x += Math.cos(w.dir * Math.PI / 180) * 120; w.y += Math.sin(w.dir * Math.PI / 180) * 120; w.trail.push([w.x, w.y]); }, py: "進む(5)" },
    { id: "four", kind: "loop", label: "4回くり返す", times: 4 },
    { id: "t90", kind: "act", label: "右に90度回る", do: ({ w }) => { w.dir += 90; }, py: "右に回る(90)" },
  ],
  ok: ({ w }) => { const t = w.trail, corners = new Set(t.map((p) => p.map(Math.round).join())), home = Math.hypot(w.x - 140, w.y - 56) < 1;
    return t.length === 1 ? "まだ線がかかれていません。" : home && corners.size === 3 ? "三角形ができました。コートは四角形です。" : home && corners.size === 4 && t.length === 5 ? null : t.length < 5 ? `線が${t.length - 1}本だけです。コートの辺は4本です。` : "正方形になっていません。"; },
  draw: ({ w }) => `${sky("#e2bd8a")}${[[30, 40], [90, 200], [340, 60], [370, 180], [60, 120], [320, 220]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="5" fill="#d3a970"/>`).join("")}${rect(0, 0, 400, 22, "#7fb069", 0)}
    <path d="M140 56H260V176H140Z" fill="none" stroke="#c39a62" stroke-width="4" stroke-dasharray="4 10"/><path d="M${w.trail.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${bot(w.x, w.y, w.dir)}`,
  hints: ["正方形をかくとき、くり返している仕事は何だろう。", "くり返しの中に、「進む」と「回る」を1枚ずつ入れてみよう。"],
  answer: [n("four", { body: list("go", "t90") })],
});

const hall = task<{ x: number; dust: boolean[] }, number>({
  id: "hall", title: "ろうかの掃除", learn: "条件で続ける反復", text: "ろうかの長さは、日によって違う。どんな長さでも、おくまで進んでごみを全部吸おう。",
  after: "「前に進める間」のように条件で続ける反復は、回数がわからないときに役立つ。",
  cases: [{ name: "5マスのろうか", data: 5 }, { name: "6マスのろうか", data: 6 }, { name: "3マスのろうか", data: 3 }], start: (c) => ({ w: { x: 0, dust: Array.from({ length: c }, (_, i) => i > 0) } }),
  parts: [
    { id: "suck", kind: "act", label: "その場のごみを吸う", do: ({ w }) => { w.dust[w.x] = false; }, py: "ごみを吸う()" },
    { id: "four", kind: "loop", label: "4回くり返す", times: 4 },
    { id: "go", kind: "act", label: "前へ1つ進む", do: ({ w }) => { if (w.x + 1 >= w.dust.length) throw new Stop("かべにぶつかりました。"); w.x++; }, py: "前へ進む()" },
    { id: "free", kind: "loop", label: "前に進める", test: ({ w }) => w.x + 1 < w.dust.length, py: "前に進める()" },
  ],
  ok: ({ w }) => { const left = w.dust.filter(Boolean).length; return !left ? null : w.dust.at(-1) && left === 1 ? "いちばん奥のごみが、1つ残りました。" : `ごみが${left}つ残っています。`; },
  draw: ({ w }) => `${sky("#f7ecd4")}${rect(0, 0, 400, 104, "#d9ead8", 0)}${[24, 118, 212, 306].map((x) => `${rect(x, 18, 70, 58, "#a9d8f2", 4, edge(3))}<path d="M${x + 35} 18V76" stroke="${INK}" stroke-width="3"/>`).join("")}
    ${w.dust.map((d, i) => `${rect(16 + i * 61, 128, 59, 62, i % 2 ? "#ecd3a4" : "#f3e0b8", 4, `stroke="#b98f52" stroke-width="2"`)}${d ? `${[[-10, 4], [8, -6], [4, 10], [-4, -10]].map(([x, y]) => dot(45 + i * 61 + x, 162 + y, 7, "#8d8794")).join("")}${dot(45 + i * 61, 162, 8, "#a9a3b0")}` : ""}`).join("")}
    ${w.dust.length < 6 ? rect(16 + w.dust.length * 61, 110, 14, 96, "#b7c0cc", 3, edge(3)) : ""}${bot(45 + w.x * 61, 158, 0)}`,
  hints: ["最初のマスには、ごみがない。「進む」と「吸う」は、どちらが先だろう。", "「4回くり返す」は、6マスのろうかでも最後まで行けるだろうか。"],
  answer: [n("free", { body: list("go", "suck") })],
});

const saving = task<object, number>({
  id: "saving", title: "ヘッドホン貯金", learn: "変数と反復", text: "毎週500円ずつためる。目標の金額に届くのは、何週目だろう。届いた週の数を表示しよう。",
  after: "くり返しの前に最初の値を入れ、中で値を変える。この形は、数えるときや、合計を出すときにいつも使う。",
  cases: [{ name: "目標2000円", data: 2000 }, { name: "目標3200円", data: 3200 }], start: (c) => ({ v: { 目標: c }, w: {} }),
  parts: [
    { id: "w1", kind: "act", label: "週 ← 週 ＋ 1", sets: "週", do: ({ v }) => { v.週 += 1; }, py: "週 = 週 + 1" },
    { id: "le", kind: "loop", label: "貯金 ≦ 目標", test: ({ v }) => v.貯金 <= v.目標, py: "貯金 <= 目標" },
    { id: "m0", kind: "act", label: "貯金 ← 0", sets: "貯金", do: ({ v }) => { v.貯金 = 0; }, py: "貯金 = 0" },
    { id: "show", kind: "io", label: "週を表示する", do: (s) => { s.out.push(`${s.v.週}週`); }, py: "print(週)" },
    { id: "lt", kind: "loop", label: "貯金 ＜ 目標", test: ({ v }) => v.貯金 < v.目標, py: "貯金 < 目標" },
    { id: "w0", kind: "act", label: "週 ← 0", sets: "週", do: ({ v }) => { v.週 = 0; }, py: "週 = 0" },
    { id: "m5", kind: "act", label: "貯金 ← 貯金 ＋ 500", sets: "貯金", do: ({ v }) => { v.貯金 += 500; }, py: "貯金 = 貯金 + 500" },
  ],
  ok: (s, c) => (s.out.length !== 1 ? (s.out.length ? "週の数が何回も表示されました。表示は最後に1回だけです。" : "週の数が、まだ表示されていません。") : s.out[0] === `${Math.ceil(c / 500)}週` ? null : `${s.out[0]}と表示しました。目標に届いた週と、合っていません。`),
  draw: (s, c) => { const money = now(s, "貯金"), k = Math.max(0, Math.round(money / 500)), h = Math.min(1, money / c) * 118;
    return `${sky("#e6dcf5")}${rect(0, 200, 400, 40, "#b98f6a", 0)}${rect(0, 194, 400, 10, "#d9b088", 0, edge(2))}
    ${rect(150, 62, 108, 134, "#ffffffb0", 16, edge(4))}${rect(154, 192 - h, 100, h, "#ffe58a", 8)}${Array.from({ length: Math.min(k, 14) }, (_, i) => `<ellipse cx="${172 + (i % 4) * 21}" cy="${184 - Math.floor(i / 4) * 16 - (i % 2) * 3}" rx="12" ry="7" fill="#ffc21f" ${edge(2)}/>`).join("")}${rect(144, 50, 120, 16, "#8fc7ff", 6, edge(4))}${text(`${money}円`, 204, 36, 19)}
    ${rect(24, 74, 98, 96, "#fff", 8, edge(4))}${rect(24, 74, 98, 24, "#ef6a5b", 6, edge(3))}<text x="73" y="152" font-size="42" font-weight="800" text-anchor="middle" fill="${INK}">${now(s, "週")}</text>${text("週目", 73, 92, 15, "#fff")}
    ${path("M292 136Q292 78 332 78Q372 78 372 136", "none", 9)}${rect(280, 126, 26, 48, "#ef6a5b", 10, edge(4))}${rect(358, 126, 26, 48, "#ef6a5b", 10, edge(4))}${rect(296, 182, 74, 28, "#fff", 6, edge(3))}${text(`${c}円`, 333, 202, 16)}
    ${s.out.length ? board(`${last(s)}で届く`, 20, 14, 116) : ""}`; },
  hints: ["「貯金」と「週」は、最初に0を入れてから使う。", "くり返しの中では、500円ためることと、週を1つ進めることの両方をする。", "貯金が目標とちょうど同じになったら、もうためなくてよい。"],
  answer: [...list("m0", "w0"), n("lt", { body: list("m5", "w1") }), n("show")],
});

// ── 組み合わせ ──
interface Garden { x: number; dry: boolean[]; wet: boolean[]; bad: boolean }
const garden = task<Garden, string>({
  id: "garden", title: "花だんの水やり", learn: "反復の中の分岐", text: "はちを順に見て、土がかわいているはちにだけ水をやろう。しめった土に水をやると、根がいたむ。",
  after: "反復の中に分岐を入れると、1つずつ調べて、必要なものにだけ仕事ができる。",
  cases: [{ name: "月曜日", data: "10110" }, { name: "雨のあと", data: "00100" }, { name: "暑い日", data: "11111" }], start: (c) => ({ w: { x: 0, dry: [...c].map((k) => k === "1"), wet: [...c].map(() => false), bad: false } }),
  parts: [
    { id: "next", kind: "act", label: "次のはちへ進む", do: ({ w }) => { if (w.x >= w.dry.length) throw new Stop("もう、はちがありません。"); w.x++; }, py: "次のはちへ進む()" },
    { id: "dry", kind: "if", label: "土がかわいている？", test: ({ w }) => { if (w.x >= w.dry.length) throw new Stop("はちがない所で、土を調べようとしました。"); return w.dry[w.x]; }, py: "土がかわいている()" },
    { id: "water", kind: "act", label: "水をやる", do: ({ w }) => { if (w.x >= w.dry.length) throw new Stop("はちがない所に、水をまきました。"); if (w.dry[w.x]) { w.dry[w.x] = false; w.wet[w.x] = true; } else w.bad = true; }, py: "水をやる()" },
    { id: "rest", kind: "loop", label: "はちが残っている", test: ({ w }) => w.x < w.dry.length, py: "はちが残っている()" },
  ],
  ok: ({ w }) => (w.bad ? "しめっている土に水をやって、根がいたみました。" : w.dry.some(Boolean) ? `かわいたままのはちが、${w.dry.filter(Boolean).length}つあります。` : null),
  draw: ({ w }) => `${sky("#bfe3f5")}${dot(352, 44, 24, "#ffd23f")}${rect(0, 150, 400, 90, "#9ccb7d", 0)}${w.dry.map((d, i) => { const x = 48 + i * 68; return `${d ? path(`M${x} 156Q${x + 2} 128 ${x + 18} 122`, "none", 5) + dot(x + 22, 128, 9, "#d9a08a", edge(3)) : path(`M${x} 156V112`, "none", 5) + [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="90" r="8" fill="${w.wet[i] ? "#ff8fa3" : "#ffd9e0"}" ${edge(2)} transform="rotate(${a} ${x} 101)"/>`).join("") + dot(x, 101, 7, "#ffd23f", edge(2))}
      ${rect(x - 22, 150, 44, 10, d ? "#d9b088" : "#6b4a30", 3, edge(3))}${path(`M${x - 18} 160L${x - 13} 192H${x + 13}L${x + 18} 160Z`, "#d9774a")}`; }).join("")}
    ${bot(Math.min(48 + w.x * 68, 380), 212, 0, w.bad ? "sad" : "normal")}`,
  hints: ["1つのはちの前ですることを、先に考えよう。調べて、必要なら水をやって、それから？", "「次のはちへ進む」は、水をやった時も、やらなかった時も必要になる。"],
  answer: [n("rest", { body: [n("dry", { yes: list("water"), no: [] }), n("next")] })],
});

const COINS: [number, string][] = [[100, "#dfe6ee"], [50, "#dfe6ee"], [10, "#d9924f"]];
const change = task<{ coins: number[] }, number>({
  id: "change", title: "おつりの硬貨", learn: "反復をつなぐ", text: "おつりを、100円玉、50円玉、10円玉で返す。硬貨の枚数が、いちばん少なくなるようにしよう。",
  after: "大きい硬貨から順に使うと、枚数が少なくなる。反復を3つ、順につないだ形になっている。",
  cases: [{ name: "おつり380円", data: 380 }, { name: "おつり90円", data: 90 }, { name: "おつり200円", data: 200 }], start: (c) => ({ v: { 残り: c }, w: { coins: [] } }),
  parts: [...[50, 10, 100].map((k): Part<{ coins: number[] }> => ({ id: `l${k}`, kind: "loop", label: `残り ≧ ${k}`, test: ({ v }) => v.残り >= k, py: `残り >= ${k}` })),
    ...[10, 100, 50].map((k): Part<{ coins: number[] }> => ({ id: `c${k}`, kind: "act", label: `${k}円玉を出して、|残り ← 残り − ${k}`, sets: "残り", do: ({ v, w }) => { if (v.残り < k) throw new Stop(`残りは${v.残り}円なので、${k}円玉は出せません。`); v.残り -= k; w.coins.push(k); }, py: `print("${k}円玉")\n残り = 残り - ${k}` }))],
  ok: ({ v, w }, c) => { const best = Math.floor(c / 100) + Math.floor(c % 100 / 50) + c % 50 / 10; return v.残り > 0 ? `おつりが、まだ${v.残り}円残っています。` : w.coins.length > best ? `硬貨が${w.coins.length}枚になりました。もっと少ない枚数で返せます。` : null; },
  draw: ({ v, w }, c) => `${sky("#cfeadd")}${rect(18, 14, 170, 46, "#23303f", 8, edge(4))}${text(`残り ${v.残り}円`, 103, 45, 21, "#ffd23f")}${text(`おつり ${c}円`, 380, 34, 17, INK, "end")}${text(`硬貨 ${w.coins.length}枚`, 380, 58, 17, INK, "end")}
    ${rect(14, 74, 372, 152, "#8f5a3a", 16, edge(4))}${rect(24, 84, 352, 132, "#b87a45", 10)}${COINS.map(([k, col], row) => { const m = w.coins.filter((x) => x === k).length, gap = Math.min(34, 280 / Math.max(1, m)); return text(`${k}円`, 32, 112 + row * 43, 15, "#fff", "start") + Array.from({ length: m }, (_, i) => dot(100 + i * gap, 106 + row * 43, 17, col, edge(3)) + (k === 50 ? dot(100 + i * gap, 106 + row * 43, 4, "#b87a45", edge(2)) : text(k, 100 + i * gap, 111 + row * 43, 12))).join(""); }).join("")}`,
  hints: ["どの硬貨から使うと、枚数が少なくなるだろう。", "「残り ≧ 100 の間」のくり返しの中には、100円玉を出す部品を入れる。"],
  answer: [n("l100", { body: list("c100") }), n("l50", { body: list("c50") }), n("l10", { body: list("c10") })],
});

interface Jump { r: number[] }
const NAMES = ["アオイ", "ソラ", "ハルカ", "ケン", "ミナ"];
const jump = task<Jump, number[]>({
  id: "jump", title: "いちばん遠くへ跳んだ記録", learn: "最大値", text: "5人の走り幅とびの記録を順に見て、いちばん大きい記録を表示しよう。記録[i] は、i番目の人の記録のこと。",
  after: "「今までの最高」を覚えておき、もっと大きい値が出たら入れかえる。何百人いても、同じ図で見つかる。",
  cases: [{ name: "1組", data: [412, 455, 398, 471, 430] }, { name: "2組", data: [488, 420, 465, 401, 443] }, { name: "3組", data: [390, 405, 377, 418, 460] }], start: (c) => ({ w: { r: c } }),
  parts: [
    { id: "show", kind: "io", label: "最高を表示する", do: (s) => { s.out.push(`${s.v.最高}cm`); }, py: "print(最高)" },
    { id: "lt5", kind: "loop", label: "i ＜ 5", test: ({ v }) => v.i < 5, py: "i < 5" },
    { id: "next", kind: "act", label: "i ← i ＋ 1", sets: "i", do: ({ v }) => { v.i += 1; }, py: "i = i + 1" },
    { id: "less", kind: "if", label: "記録[i] ＜ 最高", test: (s) => at(s) < s.v.最高, py: "記録[i] < 最高" },
    { id: "m0", kind: "act", label: "最高 ← 0", sets: "最高", do: ({ v }) => { v.最高 = 0; }, py: "最高 = 0" },
    { id: "le5", kind: "loop", label: "i ≦ 5", test: ({ v }) => v.i <= 5, py: "i <= 5" },
    { id: "keep", kind: "act", label: "最高 ← 記録[i]", sets: "最高", do: (s) => { s.v.最高 = at(s); }, py: "最高 = 記録[i]" },
    { id: "i1", kind: "act", label: "i ← 1", sets: "i", do: ({ v }) => { v.i = 1; }, py: "i = 1" },
    { id: "more", kind: "if", label: "記録[i] ＞ 最高", test: (s) => at(s) > s.v.最高, py: "記録[i] > 最高" },
  ],
  ok: (s, c) => (s.out.length !== 1 ? (s.out.length ? "何回も表示されました。表示は最後に1回だけです。" : "記録が、まだ表示されていません。") : s.out[0] === `${Math.max(...c)}cm` ? null : `${s.out[0]}と表示しました。もっと遠くへ跳んだ人がいます。`),
  draw: (s, c) => { const i = now(s, "i"), top = now(s, "最高", -1); return `${sky("#cfe6f5")}${rect(0, 40, 400, 200, "#f0d59c", 0)}${rect(0, 40, 92, 200, "#d9774a", 0)}${text(top < 0 ? "最高　まだない" : `最高　${top}cm`, 14, 28, 19, INK, "start")}${s.out.length ? board(last(s), 270, 2, 120) : ""}
    ${c.map((r, k) => { const y = 50 + k * 37, w = (r - 330) * 1.7, on = i === k + 1; return `${rect(92, y, w, 27, on ? "#ffd23f" : r === top ? "#8bd8a0" : "#fff6dd", 5, edge(on ? 4 : 2))}${text(`${k + 1} ${NAMES[k]}`, 8, y + 20, 15, "#fff", "start")}${text(`${r}cm`, 100, y + 20, 15, INK, "start")}`; }).join("")}
    ${i >= 1 && i <= 5 ? move("ptr", 378, 63 + (i - 1) * 37, path("M-18 0L0 -11V11Z", "#ef6a5b")) : ""}`; },
  hints: ["くり返しの前に「最高」と「i」に最初の値を入れる。", "もっと大きい記録が出た時だけ、「最高」を入れかえる。", "3組は、いちばん最後の人が最高記録。5番目の人まで見ているだろうか。"],
  answer: [...list("m0", "i1"), n("le5", { body: [n("more", { yes: list("keep"), no: [] }), n("next")] }), n("show")],
});
function at(s: State<Jump>): number { const r = s.w.r[s.v.i - 1]; if (r === undefined) throw new Stop(`${s.v.i}番目の人は、いません。`); return r; }

// ── 挑戦 ──
const BOOKS = ["星空", "料理", "鉄道", "恐竜", "将棋", "写真"], SPINE = ["#ef6a5b", "#62a8ff", "#ffd23f", "#8bd8a0", "#b98ae0", "#f2a65a"];
const book = task<{ want: string }, string>({
  id: "book", title: "ばらばらの本棚", learn: "線形探索", text: "6冊の本が、ばらばらにならんでいる。左から順に見て、探す本が何番目にあるかを表示しよう。ない本もある。",
  after: "はしから1つずつ調べる方法を「線形探索」という。「まだ棚の中」と「まだ見つからない」の両方がそろう間だけ続ける。",
  cases: [{ name: "「恐竜」を探す", data: "恐竜" }, { name: "「星空」を探す", data: "星空" }, { name: "「音楽」を探す", data: "音楽" }], start: (c) => ({ w: { want: c } }),
  parts: [
    { id: "none", kind: "io", label: "「見つからない」|と表示する", do: (s) => { s.out.push("見つからない"); }, py: 'print("見つからない")' },
    { id: "next", kind: "act", label: "i ← i ＋ 1", sets: "i", do: ({ v }) => { v.i += 1; }, py: "i = i + 1" },
    { id: "only", kind: "loop", label: "本[i] ≠ 探す本", test: (s) => title(s) !== s.w.want, py: "本[i] != 探す本" },
    { id: "found", kind: "io", label: "「i番目にある」|と表示する", do: (s) => { s.out.push(`${s.v.i}番目にある`); }, py: 'print(i, "番目にある")' },
    { id: "in", kind: "if", label: "i ≦ 6", test: ({ v }) => v.i <= 6, py: "i <= 6" },
    { id: "both", kind: "loop", label: "i ≦ 6 かつ |本[i] ≠ 探す本", test: (s) => s.v.i <= 6 && title(s) !== s.w.want, py: "i <= 6 and 本[i] != 探す本" },
    { id: "i1", kind: "act", label: "i ← 1", sets: "i", do: ({ v }) => { v.i = 1; }, py: "i = 1" },
  ],
  ok: (s, c) => { const k = BOOKS.indexOf(c) + 1, right = k ? `${k}番目にある` : "見つからない"; return !s.out.length ? "結果が表示されていません。" : s.out.length > 1 ? "結果が2回以上、表示されました。" : s.out[0] === right ? null : `「${s.out[0]}」と表示しました。棚と見くらべてみよう。`; },
  draw: (s, c) => { const i = now(s, "i"); return `${sky("#ddd3ee")}${rect(22, 64, 356, 152, "#8a5a36", 6, edge(4))}${rect(32, 74, 336, 126, "#6b4426", 2)}${BOOKS.map((b, k) => { const x = 40 + k * 54, on = i === k + 1; return `${rect(x, on ? 74 : 86, 46, 114, SPINE[k], 4, edge(on ? 5 : 3))}<text font-size="19" font-weight="800" text-anchor="middle" fill="${INK}"><tspan x="${x + 23}" y="${on ? 112 : 124}">${b[0]}</tspan><tspan x="${x + 23}" y="${on ? 137 : 149}">${b[1]}</tspan></text>${text(k + 1, x + 23, 233, 15)}`; }).join("")}
    ${say(`「${c}」はどこ？`, 24, 12, 160)}${s.out.length ? board(last(s), 226, 12, 152) : ""}${i > 6 ? text("棚の外", 372, 56, 14, "#c8372d", "end") : ""}`; },
  hints: ["くり返しの中ですることは、次の本へ進むことだけ。", "くり返しをぬけた時、iが6以下なら見つかっている。7なら、最後まで見てもなかった。", "条件が「本[i] ≠ 探す本」だけだと、ない本を探した時にどうなるだろう。"],
  answer: [n("i1"), n("both", { body: list("next") }), n("in", { yes: list("found"), no: list("none") })],
});
function title(s: State<{ want: string }>): string { const b = BOOKS[s.v.i - 1]; if (!b) throw new Stop(`本は6冊なのに、${s.v.i}番目の本を見ようとしました。`); return b; }

interface Line { h: number[]; id: number[] }
const tall = (s: State<Line>, d: number): number => { const h = s.w.h[s.v.i - 1 + d]; if (h === undefined) throw new Stop(`${s.v.i + d}番目の人は、いません。`); return h; };
const WEAR = ["#ef6a5b", "#62a8ff", "#ffd23f", "#8bd8a0", "#b98ae0"];
const photo = task<Line, number[]>({
  id: "photo", title: "写真は背の順で", learn: "バブルソート", text: "となりの人と背をくらべて、低い人が左に来るように入れかえていく。最後に、5人を背の順にしよう。",
  after: "となりどうしを入れかえて並べる方法を「バブルソート（基本交換法）」という。1周すると、いちばん高い人が右はしに決まる。",
  cases: [{ name: "Aグループ", data: [165, 152, 178, 149, 170] }, { name: "Bグループ", data: [180, 171, 163, 155, 148] }], start: (c) => ({ w: { h: [...c], id: c.map((_, i) => i) } }),
  parts: [
    { id: "less", kind: "if", label: "背[i] ＜ 背[i＋1]", test: (s) => tall(s, 0) < tall(s, 1), py: "背[i] < 背[i+1]" },
    { id: "next", kind: "act", label: "i ← i ＋ 1", sets: "i", do: ({ v }) => { v.i += 1; }, py: "i = i + 1" },
    { id: "outer", kind: "loop", label: "右はし ＞ 1", test: ({ v }) => v.右はし > 1, py: "右はし > 1" },
    { id: "swap", kind: "act", label: "背[i] と 背[i＋1]|を入れかえる", do: (s) => { tall(s, 1); const i = s.v.i - 1; for (const a of [s.w.h, s.w.id]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }, py: "背[i], 背[i+1] = 背[i+1], 背[i]" },
    { id: "r5", kind: "act", label: "右はし ← 5", sets: "右はし", do: ({ v }) => { v.右はし = 5; }, py: "右はし = 5" },
    { id: "inner", kind: "loop", label: "i ＜ 右はし", test: ({ v }) => v.i < v.右はし, py: "i < 右はし" },
    { id: "back", kind: "act", label: "右はし ← 右はし − 1", sets: "右はし", do: ({ v }) => { v.右はし -= 1; }, py: "右はし = 右はし - 1" },
    { id: "more", kind: "if", label: "背[i] ＞ 背[i＋1]", test: (s) => tall(s, 0) > tall(s, 1), py: "背[i] > 背[i+1]" },
    { id: "i1", kind: "act", label: "i ← 1", sets: "i", do: ({ v }) => { v.i = 1; }, py: "i = 1" },
  ],
  ok: ({ w }) => { const k = w.h.findIndex((x, i) => i > 0 && x < w.h[i - 1]); return k < 0 ? null : `${k}番目の人が、右どなりの人より高いままです。`; },
  draw: (s) => { const i = now(s, "i"), end = now(s, "右はし", 5); return `${sky("#bfe3f5")}${rect(0, 196, 400, 44, "#9ccb7d", 0)}${path("M30 34H370V58H30Z", "#fff")}${text("クラス写真　左から背の低い順", 200, 52, 16)}
    ${i >= 1 && i < 5 ? rect(34 + (i - 1) * 68, 76, 128, 134, "#ffd23f88", 12, `stroke="#e0932e" stroke-width="4" stroke-dasharray="8 6"`) : ""}
    ${s.w.id.map((id, k) => { const h = (s.w.h[k] - 120) * 1.75; return move(`p${id}`, 66 + k * 68, 206, `${path(`M-20 0V${-h + 30}Q-20 ${-h + 14} 0 ${-h + 14}Q20 ${-h + 14} 20 ${-h + 30}V0Z`, WEAR[id])}${dot(0, -h, 17, "#ffe0c2", edge(3))}${path(`M-17 ${-h - 1}Q-16 ${-h - 19} 0 ${-h - 19}Q16 ${-h - 19} 17 ${-h - 1}Q0 ${-h - 13} -17 ${-h - 1}Z`, "#4a3a5e", 2)}${dot(-6, -h + 3, 2, INK)}${dot(6, -h + 3, 2, INK)}${text(s.w.h[k], 0, -8, 15)}`); }).join("")}
    ${[1, 2, 3, 4, 5].map((k) => text(k > end || end === 1 ? "決定" : k, 66 + (k - 1) * 68, 229, 15, k > end || end === 1 ? "#1d7a4c" : INK)).join("")}`; },
  hints: ["内側のくり返しは、iを1から順に進めて、となりどうしをくらべる。", "右どなりの人より高い時だけ入れかえる。iを進めるのは、どちらの時も必要。", "1周終わったら、右はしの人は決まり。「右はし」を1つへらして、iを1にもどす。"],
  answer: [n("r5"), n("outer", { body: [n("i1"), n("inner", { body: [n("more", { yes: list("swap"), no: [] }), n("next")] }), n("back")] })],
});

const WORDS = ["あき", "いぬ", "うみ", "えき", "かさ", "くも", "さくら", "しお", "すな", "そら", "とり", "なみ", "はな", "ほし", "ゆき"];
const open = (s: State<{ want: string }>): string => { const w = WORDS[s.v.中 - 1]; if (!w) throw new Stop(`${s.v.中}ページは、ありません。`); return w; };
const dict = task<{ want: string }, string>({
  id: "dict", title: "辞書で言葉を引く", learn: "二分探索", text: "15ページの辞書は、1ページに1語ずつ、五十音順。まん中を開いて、残りを半分にしながら、言葉のページを探そう。なければ0を表示する。",
  after: "まん中と比べて半分ずつへらす方法を「二分探索」という。先に順番にならんでいないと使えない。15語でも4回以内で見つかる。",
  cases: [{ name: "「くも」を引く", data: "くも" }, { name: "「ゆき」を引く", data: "ゆき" }, { name: "「ねこ」を引く", data: "ねこ" }], start: (c) => ({ w: { want: c } }),
  parts: [
    { id: "after", kind: "if", label: "探す言葉は|辞書[中] より後ろ", test: (s) => s.w.want > open(s), py: "探す言葉 > 辞書[中]" },
    { id: "r15", kind: "act", label: "右 ← 15", sets: "右", do: ({ v }) => { v.右 = 15; }, py: "右 = 15" },
    { id: "tol", kind: "act", label: "左 ← 中 ＋ 1", sets: "左", do: ({ v }) => { v.左 = v.中 + 1; }, py: "左 = 中 + 1" },
    { id: "show", kind: "io", label: "場所を表示する", do: (s) => { s.out.push(`${s.v.場所}`); }, py: "print(場所)" },
    { id: "loop", kind: "loop", label: "左 ≦ 右 かつ |場所 ＝ 0", test: ({ v }) => v.左 <= v.右 && v.場所 === 0, py: "左 <= 右 and 場所 == 0" },
    { id: "l1", kind: "act", label: "左 ← 1", sets: "左", do: ({ v }) => { v.左 = 1; }, py: "左 = 1" },
    { id: "same", kind: "if", label: "辞書[中] ＝ |探す言葉", test: (s) => open(s) === s.w.want, py: "辞書[中] == 探す言葉" },
    { id: "mid", kind: "act", label: "中 ← (左 ＋ 右) ÷ 2|（小数は切り捨て）", sets: "中", do: ({ v }) => { v.中 = Math.floor((v.左 + v.右) / 2); }, py: "中 = (左 + 右) // 2" },
    { id: "tor", kind: "act", label: "右 ← 中 − 1", sets: "右", do: ({ v }) => { v.右 = v.中 - 1; }, py: "右 = 中 - 1" },
    { id: "hit", kind: "act", label: "場所 ← 中", sets: "場所", do: ({ v }) => { v.場所 = v.中; }, py: "場所 = 中" },
    { id: "p0", kind: "act", label: "場所 ← 0", sets: "場所", do: ({ v }) => { v.場所 = 0; }, py: "場所 = 0" },
  ],
  ok: (s, c) => (!s.out.length ? "場所が、まだ表示されていません。" : s.out.length > 1 ? "何回も表示されました。表示は最後に1回だけです。" : s.out[0] === String(WORDS.indexOf(c) + 1) ? null : `「${s.out[0]}」と表示しました。${WORDS.includes(c) ? "正しいページと違います。" : "この言葉は、辞書にありません。"}`),
  draw: (s, c) => { const l = now(s, "左", 1), r = now(s, "右", 15), m = now(s, "中"), word = WORDS[m - 1]; return `${sky("#f5d7c4")}${say(`「${c}」は何ページ？`, 18, 10, 176)}${s.out.length ? board(s.out.at(-1) === "0" ? "0（ない）" : `${last(s)}ページ`, 236, 10, 146) : ""}
    ${path("M200 82Q150 62 84 74V160Q150 148 200 168Q250 148 316 160V74Q250 62 200 82Z", "#fff", 4)}${path("M200 82V168", "none", 3)}${word ? `<text x="142" y="126" font-size="28" font-weight="800" text-anchor="middle" fill="${INK}">${word}</text>${text(`${m}ページ`, 258, 122, 19)}` : text("まだ開いていない", 200, 126, 16, "#8d7f90")}
    ${WORDS.map((_, k) => { const p = k + 1, inside = p >= l && p <= r; return `${rect(13 + k * 25, 184, 23, 30, p === m ? "#ffd23f" : inside ? "#8fc7ff" : "#d8cfc9", 4, edge(p === m ? 3 : 1.5))}${text(p, 24.5 + k * 25, 204, 13, inside || p === m ? INK : "#7d7270")}`; }).join("")}${text("青は、まだ残っているページ", 200, 233, 14)}`; },
  hints: ["最初に、左、右、場所の3つへ値を入れる。", "くり返しの中では、まずまん中を開く。同じ言葉なら「場所」を決める。", "違う言葉なら、探す言葉が後ろか前かで分ける。後ろなら左を、前なら右を動かす。"],
  answer: [...list("l1", "r15", "p0"), n("loop", { body: [n("mid"), n("same", { yes: list("hit"), no: [n("after", { yes: list("tol"), no: list("tor") })] })] }), n("show")],
});

export const GROUPS: { title: string; about: string; tasks: Task[] }[] = [
  { title: "順次", about: "上から順に動かす", tasks: [cup, robot] },
  { title: "分岐", about: "条件で道を分ける", tasks: [bag, gate, cinema] },
  { title: "反復", about: "同じことをくり返す", tasks: [court, hall, saving] },
  { title: "組み合わせ", about: "3つのつくりをまぜて使う", tasks: [garden, change, jump] },
  { title: "挑戦", about: "探す、ならべかえる", tasks: [book, photo, dict] },
];
export const TASKS = GROUPS.flatMap((g) => g.tasks);
export const nameOf = (t: Task): string => `${t.title}（${t.learn}）`;
