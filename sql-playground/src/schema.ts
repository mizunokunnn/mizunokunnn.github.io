// 表の説明。yomi はローマ字の読みで、入力の候補を出すのに使う。
export interface Column {
  name: string;
  yomi: string;
  unit?: string;
}
export interface TableInfo {
  name: string;
  yomi: string;
  about: string;
  /** 主キー。1行を決める列 */
  key: string[];
  columns: Column[];
}

const column = (name: string, yomi: string, unit?: string): Column => ({ name, yomi, unit });
const prefecture = column("県名", "kenmei kennmei");
const city = column("市", "shi si");
const guests = [column("宿泊者数", "shukuhaku syukuhaku", "人"), column("外国人宿泊者数", "gaikokujin gaikokujinn", "人")];

export const TABLES: TableInfo[] = [
  {
    name: "都道府県",
    yomi: "todouhuken todofuken todouhukenn",
    about: "47都道府県のいま。1行に1つの県。人口と学校は2024年、ほかは2021〜2024年の値",
    key: ["県名"],
    columns: [
      column("番号", "bangou banngou"), prefecture, column("地方", "chihou tihou"), column("人口", "jinkou jinnkou zinkou", "人"),
      column("子ども", "kodomo", "人、15歳未満"), column("高齢者", "koureisha koureisya", "人、65歳以上"), column("面積", "menseki mennseki", "km²"),
      column("高校数", "koukousuu", "校"), column("高校生数", "koukousei", "人"), column("大学数", "daigaku", "校"), column("図書館数", "toshokan tosyokan", "館"),
      column("映画館数", "eigakan", "館"), column("飲食店数", "inshokuten insyokuten innsyokuten", "店"), ...guests,
    ],
  },
  {
    name: "買い物",
    yomi: "kaimono",
    about: "2人以上の家庭が、1年間に何をいくら買ったか。県庁のある市（東京は23区）の家庭の、2023〜2025年の平均。178品目",
    key: ["県名", "品目"],
    columns: [prefecture, city, column("分類", "bunrui bunnrui"), column("品目", "hinmoku hinnmoku"), column("金額", "kingaku kinngaku", "円")],
  },
  {
    name: "気候",
    yomi: "kikou",
    about: "月ごとの気候。1991〜2020年の平均。県庁のある市の値（埼玉は熊谷市、滋賀は彦根市）",
    key: ["県名", "月"],
    columns: [
      prefecture, city, column("月", "tsuki tuki"), column("平均気温", "heikin heikinn", "℃"), column("最高気温", "saikou", "℃"), column("最低気温", "saitei", "℃"),
      column("降水量", "kousui", "mm"), column("日照時間", "nisshou nissyou", "時間"), column("降雪量", "kousetsu kousetu", "cm"), column("猛暑日", "mousho mousyo", "日、35℃以上"),
    ],
  },
  {
    name: "推移",
    yomi: "suii",
    about: "2012年度から2023年度までの、県ごとの変化。1行に1つの県の1年分",
    key: ["県名", "年"],
    columns: [
      prefecture, column("年", "nen nenn toshi tosi"), column("人口", "jinkou jinnkou zinkou", "人"), column("出生数", "shusshou syussyou shussei", "人"),
      column("高校生数", "koukousei", "人"), ...guests, column("平均気温", "heikin heikinn", "℃"),
    ],
  },
];

declare const __VALUES__: string[];
/** データに出てくる文字（県名、品目など）。' の付け忘れに気づくために使う */
export const VALUES: string[] = __VALUES__;
