/** 直す作品のデータ。items が直す前、good が直した例（同じ id の所だけ上書きする） */
export interface Item {
  id: string; /** 文字。\n で改行。絵だけのときは空 */ t: string; x: number; y: number; /** 文字の大きさ。飾りの絵では、絵の大きさ */ s: number; c: string; b?: boolean; /** ラベルの色 */ f?: string; icon?: string;
  /** 飾りの絵 */ deco?: string; button?: boolean; hide?: boolean;
  /** 仲間 */ g?: string; role?: "title" | "head" | "body" | "choice" | "main" | "cancel";
  /** ボタンの言葉の候補 */ words?: string[]; /** 伝わる言葉 */ clear?: string; /** 消してはいけない情報 */ must?: boolean;
}
export type CheckId = "near" | "line" | "same" | "contrast" | "clean" | "press" | "words" | "must" | "main";
export type Tool = "size" | "color" | "bold" | "label" | "align" | "copy" | "bg" | "text" | "hide" | "words";
export interface Task {
  id: string; title: string; w: number; h: number; bg: string; items: Item[]; good: Record<string, Partial<Item>>; goodBg?: string;
  tools: Tool[]; checks: CheckId[]; /** そろえる線は何本までか */ lines?: number;
  quiz: { q: string; choices: string[]; right: string };
}
export interface Lesson extends Task { principle: string; short: string; intro: string; done: string; why: string }

export const PALETTE: [string, string][] = [["白", "#ffffff"], ["黒", "#222222"], ["こい青", "#1b3f7a"], ["水色", "#8fd3ff"], ["赤", "#c62828"], ["ピンク", "#ffb3c7"], ["黄", "#ffd23f"], ["うすい黄", "#fff3c4"], ["緑", "#1f7a4c"], ["黄緑", "#c5e86c"], ["むらさき", "#6b3fa0"], ["灰", "#b5b5b5"]];
const [W, K, NAVY, SKY, RED, PINK, YEL, CREAM, GREEN, LIME, PURPLE, GRAY] = PALETTE.map((p) => p[1]);
export const colorName = (hex: string): string => PALETTE.find((p) => p[1] === hex)?.[0] ?? "";

export const LESSONS: Lesson[] = [
  {
    id: "near", principle: "近接", short: "仲間を近づける", title: "部活動の見学会（近接）", w: 640, h: 460, bg: "#fffdf4", tools: [], checks: ["near", "clean"],
    intro: "部活動、場所、日時がばらばら。同じ部活動の3つを近づけて、ほかの部活動とは離してみて。",
    done: "まとまりが見えた！ 線で囲まなくても、近いだけで仲間に見えるんだ。",
    why: "近くにあるものは、仲間に見える。関係のあるものを近づけ、関係のないものは離す。",
    quiz: { q: "バスケットボール部の見学は、何曜日？", choices: ["月曜", "火曜", "木曜"], right: "火曜" },
    items: [
      { id: "title", t: "部活動の見学会", x: 194, y: 20, s: 36, c: NAVY, b: true, role: "title" },
      { id: "brass", t: "吹奏楽部", icon: "note", x: 40, y: 112, s: 24, c: K, b: true, g: "吹奏楽部" }, { id: "gym", t: "体育館", x: 285, y: 128, s: 20, c: K, g: "バスケ部" }, { id: "sci", t: "科学部", icon: "flask", x: 450, y: 106, s: 24, c: K, b: true, g: "科学部" },
      { id: "thu", t: "木曜 15時", x: 62, y: 222, s: 20, c: K, g: "科学部" }, { id: "music", t: "音楽室", x: 292, y: 212, s: 20, c: K, g: "吹奏楽部" }, { id: "tue", t: "火曜 16時", x: 478, y: 226, s: 20, c: K, g: "バスケ部" },
      { id: "room", t: "理科室", x: 92, y: 326, s: 20, c: K, g: "科学部" }, { id: "basket", t: "バスケ部", icon: "ball", x: 246, y: 312, s: 24, c: K, b: true, g: "バスケ部" }, { id: "mon", t: "月曜 16時", x: 472, y: 330, s: 20, c: K, g: "吹奏楽部" },
    ],
    good: { brass: { x: 40, y: 150 }, music: { x: 40, y: 192 }, mon: { x: 40, y: 224 }, basket: { x: 250, y: 150 }, gym: { x: 250, y: 192 }, tue: { x: 250, y: 224 }, sci: { x: 460, y: 150 }, room: { x: 460, y: 192 }, thu: { x: 460, y: 224 } },
  },
  {
    id: "line", principle: "整列", short: "見えない線にそろえる", title: "図書室のお知らせ（整列）", w: 640, h: 460, bg: "#eef6ff", tools: ["align"], checks: ["line", "clean"], lines: 2,
    intro: "文の始まりがガタガタで、目があちこちへ動いてしまう。見えない線を決めて、そこにそろえよう。",
    done: "すっきり！ 目がまっすぐ下へ動くようになったね。",
    why: "左、中央、右のどれかの線にそろえると、読む順番が分かりやすくなる。線は少ないほどすっきりする。",
    quiz: { q: "8月に図書室が開くのは、何日から？", choices: ["8日", "18日", "22日"], right: "18日" },
    items: [
      { id: "title", t: "図書室 夏休みの開館日", x: 190, y: 28, s: 32, c: NAVY, b: true, role: "title" }, { id: "jul", t: "7月 22日〜31日", x: 262, y: 116, s: 24, c: K }, { id: "aug", t: "8月 18日〜29日", x: 82, y: 172, s: 24, c: K },
      { id: "time", t: "朝9時から 午後3時まで", x: 306, y: 230, s: 24, c: K }, { id: "books", t: "1人5冊まで 借りられます", x: 132, y: 290, s: 24, c: K }, { id: "back", t: "返却は 9月1日まで", x: 350, y: 352, s: 24, c: K },
    ],
    good: { title: { x: 70 }, jul: { x: 70 }, aug: { x: 70 }, time: { x: 70 }, books: { x: 70 }, back: { x: 70 } },
  },
  {
    id: "same", principle: "反復", short: "同じ役割は同じ形にする", title: "今週の献立（反復）", w: 640, h: 460, bg: "#fffdf4", tools: ["copy", "size", "color", "bold", "label"], checks: ["same", "contrast", "clean"],
    intro: "曜日も料理も、1つずつ形がちがう。曜日は曜日どうし、料理は料理どうしで、同じ見た目をくり返そう。「見た目をうつす」が便利。",
    done: "見た目がそろった！ 曜日を1つ見つければ、残りもすぐ見つかるね。",
    why: "見出しは見出しどうし、本文は本文どうしで、大きさ、色、太さをそろえてくり返す。どこを見ればよいかが、すぐ分かる。",
    quiz: { q: "水曜日の料理は、どれ？", choices: ["ビビンバ", "肉じゃが", "カレーライス"], right: "ビビンバ" },
    items: [
      { id: "title", t: "今週の献立", x: 60, y: 24, s: 36, c: NAVY, b: true, role: "title" },
      { id: "h1", t: "月曜", x: 60, y: 118, s: 28, c: RED, b: true, role: "head" }, { id: "b1", t: "カレーライス", x: 200, y: 122, s: 20, c: K, role: "body" },
      { id: "h2", t: "火曜", x: 60, y: 200, s: 18, c: GREEN, role: "head" }, { id: "b2", t: "さばのみそ煮", x: 200, y: 192, s: 32, c: NAVY, b: true, role: "body" },
      { id: "h3", t: "水曜", x: 60, y: 268, s: 24, c: PURPLE, b: true, f: YEL, role: "head" }, { id: "b3", t: "ビビンバ", x: 200, y: 280, s: 14, c: RED, role: "body" },
      { id: "h4", t: "木曜", x: 60, y: 360, s: 20, c: K, role: "head" }, { id: "b4", t: "肉じゃが", x: 200, y: 352, s: 28, c: W, f: GREEN, role: "body" },
    ],
    good: { ...Object.fromEntries([1, 2, 3, 4].flatMap((n) => [[`h${n}`, { s: 24, c: W, b: true, f: NAVY, y: 30 + n * 80 }], [`b${n}`, { s: 24, c: K, b: false, f: undefined, y: 36 + n * 80 }]])) },
  },
  {
    id: "contrast", principle: "コントラスト", short: "ちがいをはっきりつける", title: "落とし物のお知らせ（コントラスト）", w: 640, h: 460, bg: CREAM, tools: ["size", "color", "bold", "bg"], checks: ["contrast", "main", "clean"],
    intro: "全部同じ大きさで、色もうすい。背景と文字の明るさに差をつけて、いちばん伝えたい題を大きくしよう。",
    done: "題が目に飛びこんできた！ 大事な所から順に読めるね。",
    why: "大事なものは、大きさ、太さ、色ではっきり差をつける。文字と背景は、明るさの差を大きくする。",
    quiz: { q: "落とし物は、どこにある？", choices: ["保健室", "職員室の前", "生徒会室"], right: "職員室の前" },
    items: [
      { id: "title", t: "落とし物があります", x: 50, y: 40, s: 20, c: YEL, role: "title" }, { id: "a", t: "水色のかさ", x: 50, y: 150, s: 20, c: SKY, role: "body" }, { id: "b", t: "数学のノート", x: 50, y: 200, s: 20, c: PINK, role: "body" }, { id: "c", t: "赤いひものかぎ", x: 50, y: 250, s: 20, c: LIME, role: "body" },
      { id: "place", t: "職員室の前の棚に あります", x: 50, y: 330, s: 20, c: GRAY, role: "body" }, { id: "until", t: "7月10日までに 取りに来てください", x: 50, y: 380, s: 20, c: YEL, role: "body" },
    ],
    good: { title: { s: 48, b: true, c: NAVY }, a: { c: K }, b: { c: K }, c: { c: K }, place: { c: RED, b: true, s: 24 }, until: { c: K } },
  },
];

const btn = (id: string, t: string, x: number, y: number, s: number, c: string, f: string | undefined, g: string): Item => ({ id, t, x, y, s, c, f, g, button: true, role: "choice", must: true });
export const SCREEN: Task = {
  id: "screen", title: "食堂の注文画面", w: 480, h: 600, bg: W, tools: ["copy", "size", "color", "bold", "label", "align", "words"], checks: ["press", "words", "near", "same", "contrast", "clean"],
  quiz: { q: "", choices: [], right: "" },
  items: [
    { id: "title", t: "食堂の注文", x: 170, y: 8, s: 20, c: GRAY, role: "title" },
    { id: "g1", t: "メニュー", x: 300, y: 48, s: 16, c: PURPLE, role: "head", g: "メニュー" }, btn("curry", "カレー", 30, 74, 14, K, YEL, "メニュー"), btn("ramen", "ラーメン", 190, 118, 20, SKY, undefined, "メニュー"), btn("set", "定食", 350, 82, 12, W, PINK, "メニュー"),
    { id: "g2", t: "量", x: 60, y: 182, s: 24, c: LIME, role: "head", g: "量" }, btn("normal", "ふつう", 24, 336, 16, GRAY, undefined, "量"), btn("large", "大盛り", 340, 226, 11, K, LIME, "量"),
    { id: "g3", t: "受け取り", x: 170, y: 190, s: 14, c: K, role: "head", g: "受け取り" }, btn("here", "店内", 180, 262, 22, W, SKY, "受け取り"), btn("takeout", "持ち帰り", 318, 330, 13, RED, undefined, "受け取り"),
    { id: "cancel", t: "ESC", x: 130, y: 430, s: 32, c: W, f: RED, button: true, role: "cancel", must: true, words: ["ESC", "×", "やめる"], clear: "やめる" },
    { id: "order", t: "F8 実行", x: 386, y: 560, s: 10, c: GRAY, f: W, button: true, role: "main", must: true, words: ["F8 実行", "送信処理", "注文する"], clear: "注文する" },
  ],
  good: {
    title: { x: 30, y: 16, s: 32, b: true, c: NAVY }, g1: { x: 30, y: 88, s: 20, b: true, c: K }, g2: { x: 30, y: 218, s: 20, b: true, c: K }, g3: { x: 30, y: 348, s: 20, b: true, c: K },
    ...Object.fromEntries(([["curry", 30, 122], ["ramen", 176, 122], ["set", 322, 122], ["normal", 30, 252], ["large", 176, 252], ["here", 30, 382], ["takeout", 176, 382]] as [string, number, number][]).map(([id, x, y]) => [id, { x, y, s: 20, c: NAVY, f: SKY, b: false }])),
    cancel: { t: "やめる", x: 30, y: 510, s: 20, c: K, f: GRAY }, order: { t: "注文する", x: 264, y: 498, s: 28, c: W, f: GREEN, b: true },
  },
};
/** 使ってみるテスト。need を全部選んでから「注文」を押す */
export const MISSIONS = [
  { text: "カレーの大盛りを、持ち帰りで注文する", need: ["curry", "large", "takeout"] },
  { text: "ラーメンのふつうを、店内で食べる注文をする", need: ["ramen", "normal", "here"] },
];

export interface Work extends Task { icon: string; who: string }
const FREE: Tool[] = ["copy", "size", "color", "bold", "label", "align", "text", "hide", "bg"];
const ALL: CheckId[] = ["near", "line", "same", "contrast", "main", "clean", "must"];
export const WORKS: Work[] = [
  {
    id: "fes", icon: "lantern", title: "文化祭のポスター", who: "見る人：町の小学生と、その家族", w: 600, h: 800, bg: LIME, goodBg: CREAM, tools: FREE, checks: ALL, lines: 3,
    quiz: { q: "文化祭は、何時に始まる？", choices: ["9時", "10時", "11時"], right: "10時" },
    items: [
      { id: "burst", t: "", deco: "burst", x: 20, y: 290, s: 190, c: K }, { id: "star", t: "", deco: "star", x: 420, y: 30, s: 130, c: K }, { id: "lantern", t: "", deco: "lantern", x: 250, y: 360, s: 110, c: K },
      { id: "title", t: "みなと高校 文化祭", x: 200, y: 392, s: 24, c: YEL, role: "title", must: true }, { id: "catch", t: "見て、食べて、楽しもう", x: 30, y: 30, s: 48, c: PINK, b: true },
      { id: "date", t: "10月24日（土）", x: 390, y: 700, s: 18, c: W, g: "日時と場所", must: true }, { id: "time", t: "10時〜15時", x: 40, y: 470, s: 20, c: YEL, g: "日時と場所", must: true }, { id: "place", t: "みなと高校 体育館と中庭", x: 300, y: 250, s: 16, c: RED, g: "日時と場所", must: true },
      { id: "h1", t: "ステージ", x: 60, y: 140, s: 36, c: PURPLE, b: true, role: "head", g: "ステージ", must: true }, { id: "s1", t: "吹奏楽 11時", x: 330, y: 560, s: 24, c: SKY, role: "body", g: "ステージ", must: true }, { id: "s2", t: "ダンス 13時", x: 90, y: 620, s: 18, c: K, b: true, role: "body", g: "ステージ", must: true },
      { id: "h2", t: "食べもの", x: 370, y: 480, s: 20, c: W, f: PINK, role: "head", g: "食べもの", must: true }, { id: "f1", t: "焼きそば", x: 70, y: 210, s: 28, c: YEL, f: W, role: "body", g: "食べもの", must: true }, { id: "f2", t: "クレープ", x: 420, y: 640, s: 14, c: GREEN, role: "body", g: "食べもの", must: true },
      { id: "note", t: "上ばきを 持ってきてください", x: 60, y: 750, s: 14, c: GRAY, must: true },
    ],
    good: {
      burst: { hide: true }, star: { hide: true }, lantern: { x: 415, y: 205, s: 160 }, title: { x: 40, y: 40, s: 56, c: NAVY, b: true }, catch: { x: 40, y: 124, s: 24, c: K, b: false },
      date: { x: 40, y: 206, s: 44, c: RED, b: true }, time: { x: 40, y: 270, s: 36, c: RED, b: true }, place: { x: 40, y: 324, s: 24, c: K, b: true },
      h1: { x: 40, y: 430, s: 28, c: W, f: NAVY, b: true }, s1: { x: 40, y: 496, s: 28, c: K }, s2: { x: 40, y: 542, s: 28, c: K, b: false }, h2: { x: 320, y: 430, s: 28, c: W, f: NAVY, b: true }, f1: { x: 320, y: 496, s: 28, c: K, f: undefined }, f2: { x: 320, y: 542, s: 28, c: K },
      note: { x: 40, y: 700, s: 24, c: K },
    },
  },
  {
    id: "beach", icon: "fish", title: "海岸そうじの募集ポスター", who: "見る人：廊下を歩いている生徒", w: 600, h: 800, bg: PINK, goodBg: W, tools: FREE, checks: ALL, lines: 3,
    quiz: { q: "どこに集まる？", choices: ["校門の前", "海岸の東の入り口", "海岸の駐車場"], right: "海岸の東の入り口" },
    items: [
      { id: "star", t: "", deco: "star", x: 30, y: 560, s: 160, c: K }, { id: "burst", t: "", deco: "burst", x: 360, y: 60, s: 200, c: K }, { id: "fish", t: "", deco: "fish", x: 240, y: 300, s: 120, c: K },
      { id: "note", t: "雨の日は中止です", x: 60, y: 30, s: 44, c: YEL, b: true, must: true }, { id: "title", t: "海岸そうじの 仲間募集", x: 330, y: 140, s: 18, c: W, role: "title", must: true },
      { id: "date", t: "6月14日（日）", x: 50, y: 690, s: 20, c: W, g: "日時と場所", must: true }, { id: "time", t: "朝8時〜10時", x: 400, y: 330, s: 16, c: YEL, g: "日時と場所", must: true }, { id: "place", t: "みなと海岸 東の入り口", x: 70, y: 250, s: 18, c: SKY, g: "日時と場所", must: true },
      { id: "h1", t: "持ち物", x: 420, y: 740, s: 32, c: GREEN, b: true, role: "head", g: "持ち物", must: true }, { id: "a1", t: "軍手", x: 80, y: 130, s: 28, c: RED, role: "body", g: "持ち物", must: true }, { id: "a2", t: "飲み物", x: 340, y: 440, s: 14, c: K, role: "body", g: "持ち物", must: true }, { id: "a3", t: "帽子", x: 200, y: 520, s: 20, c: LIME, b: true, role: "body", g: "持ち物", must: true },
      { id: "h2", t: "申しこみ", x: 60, y: 400, s: 18, c: YEL, f: W, role: "head", g: "申しこみ", must: true }, { id: "e1", t: "生徒会室へ", x: 380, y: 610, s: 24, c: SKY, b: true, role: "body", g: "申しこみ", must: true }, { id: "e2", t: "6月5日まで", x: 250, y: 200, s: 16, c: PURPLE, role: "body", g: "申しこみ", must: true },
    ],
    good: {
      star: { hide: true }, burst: { hide: true }, fish: { x: 400, y: 190, s: 170 }, title: { x: 34, y: 44, s: 48, c: NAVY, b: true },
      date: { x: 34, y: 160, s: 44, c: RED, b: true }, time: { x: 34, y: 226, s: 36, c: RED, b: true }, place: { x: 34, y: 284, s: 24, c: K, b: true },
      h1: { x: 34, y: 410, s: 24, c: W, f: GREEN, b: true }, a1: { x: 34, y: 470, s: 24, c: K }, a2: { x: 34, y: 510, s: 24, c: K }, a3: { x: 34, y: 550, s: 24, c: K, b: false }, h2: { x: 320, y: 410, s: 24, c: W, f: GREEN, b: true }, e1: { x: 320, y: 470, s: 24, c: K, b: false }, e2: { x: 320, y: 510, s: 24, c: K },
      note: { x: 34, y: 690, s: 24, c: K, b: false },
    },
  },
];
