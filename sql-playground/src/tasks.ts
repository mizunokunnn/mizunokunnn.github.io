import { ART } from "./art.ts";
import type { Design } from "./design.ts";

export interface Task {
  /** 記録に使うので、公開したあとは変えない */
  id: string;
  level: string;
  title: string;
  topic: string;
  art: string;
  story: string;
  ask: string;
  learn: string;
  example: string;
  hints: string[];
  answer: string;
  /** 見本と結果が少し変わるが、正解にする書き方 */
  also?: string[];
  ordered?: boolean;
  check?: string;
  /** SQLの前に作っておく、この課題だけの表。実行のたびに作り直す */
  setup?: string;
  /** SQLの代わりに、どの列をどの表に入れるかを選ぶ課題 */
  design?: Design;
  /** 最初から書いてあるSQL */
  start?: string;
  /** クリアしたときに見せる、データから分かること */
  found: string;
}

const FESTIVAL = `DROP TABLE IF EXISTS 文化祭;
CREATE TABLE 文化祭 (店名 TEXT, 値段 INTEGER);
`;

const quoted = (value: string | number) => (typeof value === "number" ? String(value) : `'${value}'`);
const rowsOf = (rows: (string | number)[][]) => rows.map((row) => `(${row.map(quoted).join(", ")})`).join(", ");
const LIBRARY_COLUMNS = ["貸出番号", "貸出日", "生徒番号", "生徒名", "組", "本番号", "書名", "著者"];
const LIBRARY_ROWS = [
  [1, "10/2", 201, "石田", "2年1組", 11, "宇宙のひみつ", "星野"],
  [2, "10/2", 202, "川口", "2年1組", 12, "はじめての料理", "台場"],
  [3, "10/5", 201, "石田", "2年1組", 13, "名探偵の休日", "黒木"],
  [4, "10/6", 203, "野中", "2年3組", 11, "宇宙のひみつ", "星野"],
  [5, "10/9", 201, "石田", "2年1組", 12, "はじめての料理", "台場"],
  [6, "10/9", 204, "原", "2年3組", 14, "海の写真集", "星野"],
];
const NOTEBOOK = "貸出番号 INTEGER, 貸出日 TEXT, 生徒番号 INTEGER, 生徒名 TEXT, 組 TEXT, 本番号 INTEGER, 書名 TEXT, 著者 TEXT";
const CLEAN = "DROP TABLE IF EXISTS 貸出ノート; DROP TABLE IF EXISTS 生徒; DROP TABLE IF EXISTS 本; DROP TABLE IF EXISTS 貸出;";
const notebook = (rows: (string | number)[][]) => `${CLEAN} CREATE TABLE 貸出ノート (${NOTEBOOK}); INSERT INTO 貸出ノート VALUES ${rowsOf(rows)};`;
/** 書きまちがいのあるノート。201番と203番の組が、2通りになっている */
const MESSY = LIBRARY_ROWS.map((row) => (row[0] === 5 ? row.map((value, i) => (i === 4 ? "2年2組" : value)) : row)).concat([[7, "10/12", 203, "野中", "2年2組", 13, "名探偵の休日", "黒木"]]);
const SPLIT = `CREATE TABLE 生徒 AS
SELECT DISTINCT 生徒番号, 生徒名, 組 FROM 貸出ノート;
`;
const SPLIT_REST = `CREATE TABLE 本 AS
SELECT DISTINCT 本番号, 書名, 著者 FROM 貸出ノート;

CREATE TABLE 貸出 AS
SELECT 貸出番号, 貸出日, 生徒番号, 本番号 FROM 貸出ノート;
`;

export const TASKS: Task[] = [
  {
    id: "all", level: "取り出す", title: "日本を一覧にする", topic: "SELECT と FROM", art: ART.list,
    story: "日本の47都道府県のデータが「都道府県」という表に入っています。まずは丸ごと見てみましょう。",
    ask: "「都道府県」の表を、全部の列で出そう。",
    learn: "SELECT のあとに見たい列、FROM のあとに表の名前を書きます。* は「全部の列」、最後の ; は「ここで終わり」の印です。",
    example: "SELECT * FROM 気候;",
    hints: ["もう書いてあります。「実行」を押しましょう。"],
    answer: "SELECT * FROM 都道府県;",
    start: "SELECT * FROM 都道府県;",
    found: "47行、15列の表が出ました。",
  },
  {
    id: "columns", level: "取り出す", title: "見たい列だけにする", topic: "列をえらぶ", art: ART.columns,
    story: "列が多すぎて、横に長くなりました。いま知りたいのは、県の名前と人口だけです。",
    ask: "「都道府県」から、県名、人口 の順に2列だけ出そう。",
    learn: "列の名前を , で区切って並べると、その列だけが、その順番で出ます。",
    example: "SELECT 県名, 面積 FROM 都道府県;",
    hints: ["* の代わりに、列の名前を2つ書きます。"],
    answer: "SELECT 県名, 人口 FROM 都道府県;",
    found: "「グラフ」を押すと、人口の差が棒の長さで見えます。",
  },
  {
    id: "cinema", level: "取り出す", title: "映画館が少ない県", topic: "WHERE", art: ART.cinema,
    story: "見たい映画があるのに、近くに映画館がない。映画館がとても少ない県はどこでしょう。",
    ask: "映画館数が3以下の県の、県名、映画館数 を出そう。",
    learn: "WHERE のあとに条件を書くと、合う行だけが残ります。以上は >=、以下は <=、等しいは = です。",
    example: "SELECT 県名, 大学数 FROM 都道府県 WHERE 大学数 >= 50;",
    hints: ["条件は 映画館数 <= 3 です。"],
    answer: "SELECT 県名, 映画館数 FROM 都道府県 WHERE 映画館数 <= 3;",
    found: "1館だけの県もあります。",
  },
  {
    id: "school", level: "取り出す", title: "近畿の高校生", topic: "文字の条件", art: ART.school,
    story: "近畿地方の高校生を集めたイベントを開きます。県ごとに何人いるか調べましょう。",
    ask: "地方が「近畿」の県の、県名、高校生数 を出そう。",
    learn: "文字と比べるときは ' で囲みます。列の名前は囲みません。",
    example: "SELECT 県名, 人口 FROM 都道府県 WHERE 地方 = '四国';",
    hints: ["WHERE 地方 = '近畿' と書きます。' は半角です。"],
    answer: "SELECT 県名, 高校生数 FROM 都道府県 WHERE 地方 = '近畿';",
    found: "近畿は、7つの府県に分かれています。",
  },
  {
    id: "bread", level: "取り出す", title: "食パン好きの街", topic: "ORDER BY", art: ART.bread,
    story: "「買い物」の表には、県庁のある市の家庭が、1年間に何をいくら買ったかが入っています。食パンにいちばんお金を使うのは、どこの家庭でしょう。",
    ask: "品目が「食パン」の行の、県名、金額 を、金額の大きい順に並べよう。",
    learn: "ORDER BY 列 で、小さい順に並びます。DESC をつけると大きい順です。WHERE より後ろに書きます。",
    example: "SELECT 県名, 面積 FROM 都道府県 ORDER BY 面積 DESC;",
    hints: ["まず WHERE 品目 = '食パン' でしぼります。", "最後に ORDER BY 金額 DESC をつけます。"],
    answer: "SELECT 県名, 金額 FROM 買い物 WHERE 品目 = '食パン' ORDER BY 金額 DESC;",
    ordered: true,
    found: "1位は兵庫県（神戸市）。上位に近畿が並びます。",
  },
  {
    id: "gyoza", level: "取り出す", title: "ぎょうざの王者", topic: "LIMIT", art: ART.gyoza,
    story: "ぎょうざで有名な街が、買う金額で1位を争っています。ランキングの上位だけを発表しましょう。",
    ask: "品目が「ぎょうざ」の、県名、金額 を、金額の大きい順に5行だけ出そう。",
    learn: "LIMIT 数 をいちばん最後に書くと、上からその行数だけ出ます。",
    example: "SELECT 県名, 図書館数 FROM 都道府県\nORDER BY 図書館数 DESC LIMIT 3;",
    hints: ["食パンのSQLの品目を変えて、最後に LIMIT 5 をつけます。"],
    answer: "SELECT 県名, 金額 FROM 買い物 WHERE 品目 = 'ぎょうざ' ORDER BY 金額 DESC LIMIT 5;",
    ordered: true,
    found: "1位は宮崎県（宮崎市）、2位は栃木県（宇都宮市）です。このデータは、お店で食べた分を含みません。",
  },
  {
    id: "heat", level: "取り出す", title: "8月の猛暑日", topic: "AND と OR", art: ART.heat,
    story: "最高気温が35℃以上の日を、猛暑日といいます。8月に猛暑日が多い街を探しましょう。",
    ask: "「気候」から、月が8で、猛暑日が9以上の、県名、猛暑日 を出そう。",
    learn: "条件を AND でつなぐと「両方に合う」、OR でつなぐと「どちらかに合う」になります。",
    example: "SELECT 県名, 降雪量 FROM 気候\nWHERE 月 = 1 AND 降雪量 >= 100;",
    hints: ["条件は2つです。月 = 8 と 猛暑日 >= 9 を AND でつなぎます。"],
    answer: "SELECT 県名, 猛暑日 FROM 気候 WHERE 月 = 8 AND 猛暑日 >= 9;",
    found: "1位は京都市。8月は、3日に1日より多く猛暑日になります。",
  },
  {
    id: "yama", level: "取り出す", title: "「山」のつく県", topic: "LIKE", art: ART.mountain,
    story: "クイズです。名前に「山」が入る県は、いくつあるでしょう。",
    ask: "県名に「山」が入る県の、県名 だけを出そう。",
    learn: "LIKE は文字の一部で探します。% は「何文字でも、なくてもよい」という印です。",
    example: "SELECT 県名 FROM 都道府県 WHERE 県名 LIKE '福%';",
    hints: ["前にも後ろにも文字があってよいので、'%山%' です。"],
    answer: "SELECT 県名 FROM 都道府県 WHERE 県名 LIKE '%山%';",
    found: "答えは6県でした。",
  },
  {
    id: "crowd", level: "計算する", title: "ぎゅうぎゅうな県", topic: "計算と AS", art: ART.crowd,
    story: "人口が多くても、面積が広ければゆったり暮らせます。1km²に何人いるか（人口密度）で比べましょう。",
    ask: "県名と、人口 ÷ 面積 を、混んでいる順に5行出そう。",
    learn: "SELECT の中で計算できます。割り算は / です。AS で、結果の列に名前をつけられます。",
    example: "SELECT 県名, 人口 / 図書館数 AS 一館あたり\nFROM 都道府県;",
    hints: ["人口 / 面積 AS 人口密度 と書きます。", "AS でつけた名前は、ORDER BY でも使えます。ORDER BY 人口密度 DESC LIMIT 5"],
    answer: "SELECT 県名, 人口 / 面積 AS 人口密度 FROM 都道府県 ORDER BY 人口密度 DESC LIMIT 5;",
    also: [
      "SELECT 県名, 1.0 * 人口 / 面積 AS d FROM 都道府県 ORDER BY d DESC LIMIT 5;",
      "SELECT 県名, ROUND(1.0 * 人口 / 面積) AS d FROM 都道府県 ORDER BY d DESC LIMIT 5;",
      "SELECT 県名, ROUND(1.0 * 人口 / 面積, 1) AS d FROM 都道府県 ORDER BY d DESC LIMIT 5;",
    ],
    ordered: true,
    found: "東京都は、1km²に6,000人以上です。",
  },
  {
    id: "ice", level: "計算する", title: "アイスの平均", topic: "AVG", art: ART.ice,
    story: "家庭が1年間にアイスを買う金額は、平均でいくらでしょう。47行をまとめて、1つの数にします。",
    ask: "品目が「アイスクリーム・シャーベット」の、金額の平均 を出そう。",
    learn: "AVG は平均、SUM は合計、MAX は最大、MIN は最小、COUNT(*) は行の数です。たくさんの行が1行にまとまります。",
    example: "SELECT SUM(人口) FROM 都道府県;",
    hints: ["SELECT AVG(金額) から始めて、WHERE で品目をしぼります。"],
    answer: "SELECT AVG(金額) FROM 買い物 WHERE 品目 = 'アイスクリーム・シャーベット';",
    also: [0, 1, 2].map((digits) => `SELECT ROUND(AVG(金額), ${digits}) FROM 買い物 WHERE 品目 = 'アイスクリーム・シャーベット';`),
    found: "AVG を MAX や MIN に変えると、いちばん多い街と少ない街の金額も分かります。",
  },
  {
    id: "region", level: "まとめる", title: "地方ごとの人口", topic: "GROUP BY", art: ART.region,
    story: "47行では多すぎます。8つの地方にまとめて、人口を比べましょう。",
    ask: "地方ごとに、地方、人口の合計 を、合計の大きい順に出そう。",
    learn: "GROUP BY 列 は、その列が同じ行を1つのグループにします。SUM や AVG は、グループごとに計算されます。",
    example: "SELECT 地方, COUNT(*) FROM 都道府県\nGROUP BY 地方;",
    hints: ["GROUP BY 地方 と SUM(人口) を使います。", "並べかえは最後です。ORDER BY SUM(人口) DESC"],
    answer: "SELECT 地方, SUM(人口) AS 合計 FROM 都道府県 GROUP BY 地方 ORDER BY 合計 DESC;",
    ordered: true,
    found: "関東の7都県に、日本の人口の3分の1以上が集まっています。",
  },
  {
    id: "baby", level: "まとめる", title: "生まれる赤ちゃんの数", topic: "GROUP BY とグラフ", art: ART.baby,
    story: "「推移」の表には、2012年度からの変化が県ごとに入っています。日本全体で、生まれる赤ちゃんの数はどう変わったでしょう。",
    ask: "年ごとに、年、出生数の合計 を、年の順に出そう。",
    learn: "同じ年の47行をまとめると、日本全体の数になります。時間の順に並んだ結果は、折れ線グラフにすると変化が見えます。",
    example: "SELECT 年, SUM(高校生数) FROM 推移\nGROUP BY 年 ORDER BY 年;",
    hints: ["例の 高校生数 を 出生数 に変えます。", "出たら「グラフ」を押してみましょう。"],
    answer: "SELECT 年, SUM(出生数) FROM 推移 GROUP BY 年 ORDER BY 年;",
    ordered: true,
    found: "12年間で、約104万人から約73万人に減りました。外国人宿泊者数でも試してみましょう。",
  },
  {
    id: "snow", level: "まとめる", title: "雪かきが大変な街", topic: "HAVING", art: ART.snow,
    story: "1年間に降る雪を全部足すと、何センチになるでしょう。特に多い街だけを選びます。",
    ask: "「気候」から、県名、降雪量の合計 を県名ごとに出し、合計が200以上の県だけにしよう。",
    learn: "まとめたあとの数でしぼるときは、WHERE ではなく HAVING を使います。GROUP BY の後ろに書きます。",
    example: "SELECT 県名, SUM(猛暑日) FROM 気候\nGROUP BY 県名 HAVING SUM(猛暑日) >= 15;",
    hints: ["GROUP BY 県名 でまとめて、HAVING SUM(降雪量) >= 200 でしぼります。"],
    answer: "SELECT 県名, SUM(降雪量) FROM 気候 GROUP BY 県名 HAVING SUM(降雪量) >= 200;",
    found: "1位は青森市で、合わせて5m以上になります。",
  },
  {
    id: "fruit", level: "まとめる", title: "街で差がつく果物", topic: "MAX と MIN", art: ART.fruit,
    story: "どこの家庭でも同じくらい買う果物と、街によって大きく違う果物があります。",
    ask: "分類が「果物」の品目ごとに、品目、金額の最大 − 最小 を、差の大きい順に出そう。",
    learn: "集計した結果どうしも計算できます。WHERE は、まとめる前にしぼるときに使います。",
    example: "SELECT 分類, MAX(金額) - MIN(金額) AS 差\nFROM 買い物 WHERE 県名 = '沖縄県' GROUP BY 分類;",
    hints: ["まず WHERE 分類 = '果物' でしぼり、GROUP BY 品目 でまとめます。", "MAX(金額) - MIN(金額) AS 差 として、ORDER BY 差 DESC で並べます。"],
    answer: "SELECT 品目, MAX(金額) - MIN(金額) AS 差 FROM 買い物 WHERE 分類 = '果物' GROUP BY 品目 ORDER BY 差 DESC;",
    ordered: true,
    found: "1位の梨は鳥取市、2位の桃は福島市がいちばん買っています。どちらも名産地です。",
  },
  {
    id: "join", level: "つなぐ", title: "暑い街はアイスを買う？", topic: "JOIN", art: ART.join,
    story: "気温は「気候」、アイスの金額は「買い物」と、別々の表に入っています。県名を目印につなげば、関係が見えてきます。",
    ask: "8月の気候とアイスクリーム・シャーベットの買い物をつないで、県名、平均気温、金額 を出そう。",
    learn: "JOIN 表 ON 条件 で、2つの表を横につなぎます。両方の表にある列は「表.列」と書いて、どちらのものか示します。",
    example: "SELECT 都道府県.県名, 人口, 降水量\nFROM 都道府県\nJOIN 気候 ON 都道府県.県名 = 気候.県名\nWHERE 月 = 6;",
    hints: ["FROM 気候 JOIN 買い物 ON 気候.県名 = 買い物.県名 でつなぎます。", "そのあと WHERE 月 = 8 AND 品目 = 'アイスクリーム・シャーベット' でしぼります。"],
    answer: "SELECT 気候.県名, 平均気温, 金額\nFROM 気候\nJOIN 買い物 ON 気候.県名 = 買い物.県名\nWHERE 月 = 8 AND 品目 = 'アイスクリーム・シャーベット';",
    found: "「グラフ」の散布図では、暑い街ほど多く買うとはいえません。8月の気温だけでは決まらないようです。",
  },
  {
    id: "natto", level: "つなぐ", title: "納豆は東高西低？", topic: "JOIN と GROUP BY", art: ART.natto,
    story: "納豆は東日本でよく食べられるといわれます。本当かどうか、データで確かめましょう。地方の名前は「都道府県」にしかありません。",
    ask: "地方ごとに、地方、納豆の金額の平均 を、平均の大きい順に出そう。",
    learn: "つないだ表は、1つの大きな表として使えます。つなぐ、しぼる、まとめる、並べる、の順に書きます。",
    example: "SELECT 地方, SUM(降雪量) FROM 都道府県\nJOIN 気候 ON 都道府県.県名 = 気候.県名\nWHERE 月 = 1 GROUP BY 地方;",
    hints: ["都道府県 と 買い物 を、県名でつなぎます。", "WHERE 品目 = '納豆' GROUP BY 地方 ORDER BY AVG(金額) DESC と続けます。"],
    answer: "SELECT 地方, AVG(金額) AS 平均\nFROM 都道府県\nJOIN 買い物 ON 都道府県.県名 = 買い物.県名\nWHERE 品目 = '納豆'\nGROUP BY 地方\nORDER BY 平均 DESC;",
    also: [0, 1, 2].map((digits) => `SELECT 地方, ROUND(AVG(金額), ${digits}) FROM 都道府県 JOIN 買い物 ON 都道府県.県名 = 買い物.県名 WHERE 品目 = '納豆' GROUP BY 地方 ORDER BY AVG(金額) DESC;`),
    ordered: true,
    found: "いちばん多いのは東北、少ないのは四国と近畿。家庭で買う金額では、たしかに東高西低です。",
  },
  {
    id: "beef", level: "つなぐ", title: "平均より牛肉を買う街", topic: "サブクエリ", art: ART.beef,
    story: "肉じゃがに入れるのは、牛肉か豚肉か。牛肉をよく買う街を、47都市の平均と比べて見つけます。",
    ask: "牛肉の金額が、牛肉の平均より大きい県の、県名、金額 を、大きい順に出そう。",
    learn: "( ) の中に、もう1つの SELECT を書けます。中が先に計算されて、その答えが条件に使われます。",
    example: "SELECT 県名, 人口 FROM 都道府県\nWHERE 人口 > (SELECT AVG(人口) FROM 都道府県);",
    hints: ["( ) の中は SELECT AVG(金額) FROM 買い物 WHERE 品目 = '牛肉' です。", "外側にも 品目 = '牛肉' の条件がいります。AND でつなぎましょう。"],
    answer: "SELECT 県名, 金額\nFROM 買い物\nWHERE 品目 = '牛肉'\n  AND 金額 > (SELECT AVG(金額) FROM 買い物 WHERE 品目 = '牛肉')\nORDER BY 金額 DESC;",
    ordered: true,
    found: "上位6つは、すべて近畿です。豚肉でも試して、比べてみましょう。",
  },
  {
    id: "grow", level: "つなぐ", title: "人口が増えた県", topic: "同じ表をつなぐ", art: ART.grow,
    story: "日本全体の人口は減っています。それでも、2012年から2023年までに増えた県があります。",
    ask: "2023年の人口 − 2012年の人口 が0より大きい県の、県名、増えた人数 を、多い順に出そう。",
    learn: "同じ表に別の名前をつけると、2つの表のようにつなげます。年の違う行が横に並ぶので、引き算ができます。",
    example: "SELECT 夏.県名, 夏.平均気温 - 冬.平均気温 AS 差\nFROM 気候 AS 夏\nJOIN 気候 AS 冬 ON 夏.県名 = 冬.県名\nWHERE 夏.月 = 8 AND 冬.月 = 1;",
    hints: ["FROM 推移 AS 今 JOIN 推移 AS 昔 ON 今.県名 = 昔.県名 とします。", "WHERE 今.年 = 2023 AND 昔.年 = 2012 AND 今.人口 - 昔.人口 > 0 でしぼります。"],
    answer: "SELECT 今.県名, 今.人口 - 昔.人口 AS 増えた人数\nFROM 推移 AS 今\nJOIN 推移 AS 昔 ON 今.県名 = 昔.県名\nWHERE 今.年 = 2023 AND 昔.年 = 2012 AND 今.人口 > 昔.人口\nORDER BY 増えた人数 DESC;",
    ordered: true,
    found: "増えたのは7都県だけでした。",
  },
  {
    id: "create", level: "書きかえる", title: "文化祭のお店を登録する", topic: "CREATE と INSERT", art: ART.festival,
    story: "ここからは、自分の表を作ります。文化祭の受付係になって、お店を登録しましょう。",
    ask: "「文化祭」の表に、やきそば 400円、わたあめ 300円、クレープ 500円 の3行を入れよう。",
    learn: "CREATE TABLE で表を作り、INSERT INTO で行を足します。最初の DROP TABLE は、やり直せるように古い表を消す文です。",
    example: "INSERT INTO 文化祭 VALUES ('たこやき', 350);",
    hints: ["例の INSERT の文を、お店の数だけ書きます。文の終わりには ; をつけます。"],
    start: `${FESTIVAL}INSERT INTO 文化祭 VALUES ('やきそば', 400);

SELECT * FROM 文化祭;`,
    answer: `${FESTIVAL}INSERT INTO 文化祭 VALUES ('やきそば', 400);
INSERT INTO 文化祭 VALUES ('わたあめ', 300);
INSERT INTO 文化祭 VALUES ('クレープ', 500);
SELECT * FROM 文化祭;`,
    check: "SELECT 店名, 値段 FROM 文化祭;",
    found: "データベースに、お店が3つ登録されました。",
  },
  {
    id: "update", level: "書きかえる", title: "売り切れと値下げ", topic: "UPDATE と DELETE", art: ART.price,
    story: "閉会まであと30分。クレープは売り切れ、わたあめは半額にします。",
    ask: "わたあめの値段を150円に変え、クレープの行を消そう。",
    learn: "UPDATE は値を変え、DELETE は行を消します。WHERE を忘れると全部の行が変わるので、気をつけましょう。",
    example: "UPDATE 文化祭 SET 値段 = 380 WHERE 店名 = 'やきそば';\nDELETE FROM 文化祭 WHERE 店名 = 'たこやき';",
    hints: ["UPDATE は SET で新しい値、WHERE で店名を書きます。", "消すときは DELETE FROM 文化祭 WHERE 店名 = 'クレープ'; です。"],
    start: `${FESTIVAL}INSERT INTO 文化祭 VALUES ('やきそば', 400), ('わたあめ', 300), ('クレープ', 500);

-- ここに UPDATE と DELETE を書く


SELECT * FROM 文化祭;`,
    answer: `${FESTIVAL}INSERT INTO 文化祭 VALUES ('やきそば', 400), ('わたあめ', 300), ('クレープ', 500);
UPDATE 文化祭 SET 値段 = 150 WHERE 店名 = 'わたあめ';
DELETE FROM 文化祭 WHERE 店名 = 'クレープ';
SELECT * FROM 文化祭;`,
    check: "SELECT 店名, 値段 FROM 文化祭;",
    found: "お店のアプリや予約サイトの裏側でも、同じ文が動いています。",
  },
  {
    id: "mismatch", level: "表を分ける", title: "図書室ノートの食いちがい", topic: "1つの表の困る所", art: ART.notebook,
    story: "図書室の貸し出しを、1つの表「貸出ノート」に全部書いてきました。借りるたびに、生徒の名前と組も手で書いています。すると、同じ生徒なのに、組が2通りに書かれた所が出てきました。",
    ask: "「貸出ノート」で、組が2通り以上書かれている生徒の、生徒番号 を出そう。",
    learn: "COUNT(DISTINCT 列) は、同じものを1回だけ数えます。同じことを何か所にも書くと、書きまちがいや直し忘れで、食いちがいが起きます。",
    example: "SELECT 分類, COUNT(DISTINCT 品目)\nFROM 買い物 GROUP BY 分類;",
    hints: ["まず、そのまま実行して「貸出ノート」の中を見ましょう。", "GROUP BY 生徒番号 で、生徒ごとにまとめます。", "まとめたあとでしぼるので、HAVING COUNT(DISTINCT 組) >= 2 です。"],
    start: "SELECT * FROM 貸出ノート;",
    setup: notebook(MESSY),
    answer: "SELECT 生徒番号\nFROM 貸出ノート\nGROUP BY 生徒番号\nHAVING COUNT(DISTINCT 組) >= 2;",
    also: ["SELECT 生徒番号, COUNT(DISTINCT 組) FROM 貸出ノート GROUP BY 生徒番号 HAVING COUNT(DISTINCT 組) >= 2;"],
    found: "2人見つかりました。どちらの組が正しいかは、ノートを見ても分かりません。次から、食いちがいが起きない表に作りかえます。",
  },
  {
    id: "club", level: "表を分ける", title: "部活の名簿を2つに分ける", topic: "正規化", art: ART.club,
    story: "部活の名簿です。活動場所が変わると、その部の全員の行を直すことになります。1人でも直し忘れると、食いちがいます。",
    ask: "列を選んで、「生徒」と「部活」の2つの表に分けよう。生徒は、どれか1つの部活に入っています。",
    learn: "同じことを1か所だけに書くように表を分けることを、正規化といいます。「何が決まれば、この列は1つに決まるか」を考えます。生徒番号が決まれば、名前は1つに決まります。",
    example: "都道府県（県名、人口、面積 など）\n気候（県名、月、平均気温 など）\n→ 人口は県名で決まるので「都道府県」だけに書く",
    hints: ["部活番号が決まれば、部活名と活動場所は1つに決まります。", "生徒がどの部活かをたどれるように、部活番号は「生徒」にも入れます。"],
    design: {
      source: "部活の名簿",
      columns: ["生徒番号", "名前", "部活番号", "部活名", "活動場所"],
      rows: [[101, "赤井", 1, "吹奏楽部", "音楽室"], [102, "大野", 2, "卓球部", "体育館"], [103, "北村", 1, "吹奏楽部", "音楽室"], [104, "佐田", 1, "吹奏楽部", "音楽室"], [105, "土屋", 2, "卓球部", "体育館"]],
      tables: [
        { name: "生徒", key: ["生徒番号"], columns: ["生徒番号", "名前", "部活番号"] },
        { name: "部活", key: ["部活番号"], columns: ["部活番号", "部活名", "活動場所"] },
      ],
    },
    answer: "生徒（生徒番号、名前、部活番号）\n部活（部活番号、部活名、活動場所）",
    found: "活動場所は「部活」に1回だけ書くので、変わっても1行直せばすみます。",
  },
  {
    id: "library", level: "表を分ける", title: "図書室ノートを3つに分ける", topic: "正規化と外部キー", art: ART.library,
    story: "食いちがいが起きた、図書室の「貸出ノート」を作り直します。このノートには、生徒のこと、本のこと、貸し出しのことがまざっています。",
    ask: "列を選んで、「生徒」「本」「貸出」の3つの表に分けよう。",
    learn: "1行を決める列を主キー、別の表の主キーを指す列を外部キーといいます。外部キーがあれば、分けた表を JOIN で元どおりにつなげます。",
    example: "気候 の主キーは「県名」と「月」の組み合わせ\n気候 の「県名」は、都道府県 を指す外部キー",
    hints: ["生徒番号、本番号、貸出番号のどれが決まれば1つに決まるかで、列を分けます。", "「貸出」には、だれが、どの本を借りたかをたどる番号を入れます。"],
    design: {
      source: "貸出ノート", columns: LIBRARY_COLUMNS, rows: LIBRARY_ROWS,
      tables: [
        { name: "生徒", key: ["生徒番号"], columns: ["生徒番号", "生徒名", "組"] },
        { name: "本", key: ["本番号"], columns: ["本番号", "書名", "著者"] },
        { name: "貸出", key: ["貸出番号"], columns: ["貸出番号", "貸出日", "生徒番号", "本番号"] },
      ],
    },
    answer: "生徒（生徒番号、生徒名、組）\n本（本番号、書名、著者）\n貸出（貸出番号、貸出日、生徒番号、本番号）",
    found: "名前も組も書名も、1回ずつしか出てきません。まだだれも借りていない本も、「本」の表に登録できます。",
  },
  {
    id: "split", level: "表を分ける", title: "SQLで表を分ける", topic: "DISTINCT", art: ART.split,
    story: "考えた分け方を、SQLで実際の表にします。「生徒」の表を作る文は、もう書いてあります。",
    ask: "「貸出ノート」から、「本」（本番号、書名、著者）と「貸出」（貸出番号、貸出日、生徒番号、本番号）の表も作ろう。",
    learn: "SELECT DISTINCT は、まったく同じ行を1つにまとめます。CREATE TABLE 表 AS SELECT … で、SELECT の結果がそのまま新しい表になります。",
    example: "CREATE TABLE 街 AS\nSELECT DISTINCT 県名, 市 FROM 買い物;\nSELECT * FROM 街;",
    hints: ["「生徒」の文を写して、表の名前と列を変えます。", "「貸出」は、1回の貸し出しが1行なので、DISTINCT がなくても同じ結果です。"],
    setup: notebook(LIBRARY_ROWS),
    start: `${SPLIT}
-- ここに「本」と「貸出」を作る文を書く


SELECT * FROM 生徒;`,
    answer: `${SPLIT}
${SPLIT_REST}
SELECT * FROM 貸出;`,
    check: `SELECT '本' AS 表, 本番号 AS a, 書名 AS b, 著者 AS c, '' AS d FROM 本
UNION ALL SELECT '貸出', 貸出番号, 貸出日, 生徒番号, 本番号 FROM 貸出
UNION ALL SELECT '生徒', 生徒番号, 生徒名, 組, '' FROM 生徒
UNION ALL SELECT '本の列', name, '', '', '' FROM pragma_table_info('本')
UNION ALL SELECT '貸出の列', name, '', '', '' FROM pragma_table_info('貸出')
UNION ALL SELECT '生徒の列', name, '', '', '' FROM pragma_table_info('生徒');`,
    found: "6行のノートから、生徒4人、本4冊、貸し出し6回の表ができました。",
  },
  {
    id: "rejoin", level: "表を分ける", title: "1か所だけ直して、つなぎ直す", topic: "UPDATE と JOIN", art: ART.rejoin,
    story: "201番の石田さんの組が、2年4組に変わりました。3つに分けた表なら、直すのは1行だけです。直したあと、元のノートのように見える一覧も作ります。",
    ask: "「生徒」の表の石田さんの組を 2年4組 に直し、3つの表をつないで、貸出番号、生徒名、組、書名 を出そう。",
    learn: "JOIN を続けて書くと、3つ以上の表もつなげます。分けた表は、見るときにつなげばよいので、同じことを何度も書かずにすみます。",
    example: "SELECT 気候.県名, 地方, 平均気温, 金額\nFROM 気候\nJOIN 都道府県 ON 気候.県名 = 都道府県.県名\nJOIN 買い物 ON 気候.県名 = 買い物.県名\nWHERE 月 = 8 AND 品目 = '緑茶';",
    hints: ["UPDATE 生徒 SET 組 = '2年4組' WHERE 生徒番号 = 201; で直します。", "FROM 貸出 から始めて、JOIN 生徒 ON 貸出.生徒番号 = 生徒.生徒番号 とつなぎます。", "続けて JOIN 本 ON 貸出.本番号 = 本.本番号 と書きます。"],
    setup: `${notebook(LIBRARY_ROWS)} ${SPLIT} ${SPLIT_REST}`,
    start: `-- ここに UPDATE を書く


SELECT * FROM 生徒;`,
    answer: `UPDATE 生徒 SET 組 = '2年4組' WHERE 生徒番号 = 201;

SELECT 貸出番号, 生徒名, 組, 書名
FROM 貸出
JOIN 生徒 ON 貸出.生徒番号 = 生徒.生徒番号
JOIN 本 ON 貸出.本番号 = 本.本番号;`,
    found: "直したのは1行ですが、石田さんの3回の貸し出しが、全部 2年4組 になりました。もう食いちがいは起きません。",
  },
  {
    id: "ticket", level: "表を分ける", title: "文化祭の注文を分ける", topic: "多対多", art: ART.ticket,
    story: "文化祭の模擬店の注文です。1回の注文で何種類も買え、同じ品物は何回も注文されます。品番が同じなら、値段も同じです。",
    ask: "列を選んで、「品物」「注文」「明細」の3つの表に分けよう。「明細」の1行は、「どの注文で、どの品物を、何個買ったか」です。",
    learn: "1回の注文に品物がいくつもあり、1つの品物にも注文がいくつもある関係を、多対多といいます。間に「明細」のような表を1つ置いて、両方の番号を組み合わせます。",
    example: "買い物（県名、品目、金額 など）\n→ 「県名」と「品目」の組み合わせで、1行が決まる",
    hints: ["受付時刻は注文番号で決まり、品名と値段は品番で決まります。", "個数は、注文番号だけでも品番だけでも決まりません。両方の組み合わせで決まります。"],
    design: {
      source: "注文の記録",
      columns: ["注文番号", "受付時刻", "品番", "品名", "値段", "個数"],
      rows: [[1, "10:05", 1, "やきそば", 400, 2], [1, "10:05", 3, "お茶", 100, 2], [2, "10:12", 2, "わたあめ", 300, 1], [3, "10:20", 1, "やきそば", 400, 1], [3, "10:20", 2, "わたあめ", 300, 3], [3, "10:20", 3, "お茶", 100, 1]],
      tables: [
        { name: "品物", key: ["品番"], columns: ["品番", "品名", "値段"] },
        { name: "注文", key: ["注文番号"], columns: ["注文番号", "受付時刻"] },
        { name: "明細", key: ["注文番号", "品番"], columns: ["注文番号", "品番", "個数"] },
      ],
    },
    answer: "品物（品番、品名、値段）\n注文（注文番号、受付時刻）\n明細（注文番号、品番、個数）",
    found: "お店のレジやネット通販のデータベースも、この形が基本です。",
  },
];
