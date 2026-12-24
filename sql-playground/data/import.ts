// 統計センターのSSDSE（CSV）から、使う列だけを取り出して data/*.csv を作る。
// 使い方: node data/import.ts <ダウンロードしたCSVのフォルダ>
import { readFileSync, writeFileSync } from "node:fs";

const folder = process.argv[2];

/** 列の名前の行（headerRow）を探しながら、行ごとの読み取り関数にする */
function load(file: string, headerRow: number): ((name: string) => string)[] {
  const text = new TextDecoder("shift_jis").decode(readFileSync(`${folder}/SSDSE-${file}.csv`));
  const rows = text.trim().split(/\r?\n/).map((line) => line.split(","));
  const header = rows[headerRow];
  return rows.slice(headerRow + 1).map((row) => {
    if (row.length !== header.length) throw new Error(`${file}: 列の数が合いません`);
    return (name) => {
      const at = header.indexOf(name);
      if (at < 0) throw new Error(`${file}: ${name} の列がありません`);
      return row[at];
    };
  });
}

function number(value: string): number {
  if (value === "" || Number.isNaN(Number(value))) throw new Error(`数ではない値: ${value}`);
  return Number(value);
}

function save(name: string, rows: Record<string, string | number>[]): void {
  const columns = Object.keys(rows[0]);
  writeFileSync(`data/${name}.csv`, [columns, ...rows.map((row) => columns.map((column) => row[column]))].map((row) => row.join(",")).join("\n") + "\n");
  console.log(name, rows.length, "行");
}

const REGIONS: [string, number][] = [["北海道", 1], ["東北", 7], ["関東", 14], ["中部", 23], ["近畿", 30], ["中国", 35], ["四国", 39], ["九州・沖縄", 47]];
const isPrefecture = (get: (name: string) => string) => get("都道府県") !== "全国";

save("都道府県", load("E-2026", 2).filter(isPrefecture).map((get, i) => ({
  番号: i + 1,
  県名: get("都道府県"),
  地方: REGIONS.find(([, last]) => i + 1 <= last)![0],
  人口: number(get("総人口")),
  子ども: number(get("15歳未満人口")),
  高齢者: number(get("65歳以上人口")),
  面積: Math.round(number(get("総面積（北方地域及び竹島を除く）")) / 100),
  高校数: number(get("高等学校数")),
  高校生数: number(get("高等学校生徒数")),
  大学数: number(get("大学数")),
  図書館数: number(get("図書館数")),
  映画館数: number(get("映画館数")),
  飲食店数: number(get("飲食店数")),
  宿泊者数: number(get("延べ宿泊者数")),
  外国人宿泊者数: number(get("外国人延べ宿泊者数")),
})));

const codeOf = (get: (name: string) => string) => get("地域コード");
save("推移", load("B-2026", 1).sort((a, b) => Number(a("年度")) - Number(b("年度")) || codeOf(a).localeCompare(codeOf(b))).map((get) => ({
  県名: get("都道府県"),
  年: number(get("年度")),
  人口: number(get("総人口")),
  出生数: number(get("出生数")),
  高校生数: number(get("高等学校生徒数")),
  宿泊者数: number(get("延べ宿泊者数")),
  外国人宿泊者数: number(get("外国人延べ宿泊者数")),
  平均気温: number(get("年平均気温")),
})));

const months = load("F-2023v3", 1).filter((get) => get("月・年") !== "年");
save("気候", months.map((get) => ({
  県名: get("都道府県"),
  市: get("市"),
  月: number(get("月・年").replace("月", "")),
  平均気温: number(get("平均気温")),
  最高気温: number(get("日最高気温の平均")),
  最低気温: number(get("日最低気温の平均")),
  降水量: number(get("降水量の合計")),
  日照時間: number(get("日照時間の合計")),
  降雪量: number(get("降雪量の合計")),
  猛暑日: number(get("日最高気温35℃以上の日数")),
})));

// 買い物は、品目が横に並んだ表を「1行に1品目」の形に直す
const text = new TextDecoder("shift_jis").decode(readFileSync(`${folder}/SSDSE-C-2026.csv`));
const [codes, names, ...cities] = text.trim().split(/\r?\n/).map((line) => line.split(","));
const shopping: Record<string, string | number>[] = [];
for (const city of cities) {
  if (city[1] === "全国") continue;
  let group = "";
  codes.forEach((code, i) => {
    if (/^LB(0[1-9]|1[0-2])$/.test(code)) group = names[i].replace(/^\d+\s*/, "");
    else if (/^LB\d{6}$/.test(code) && !/^他の|その他/.test(names[i])) {
      shopping.push({ 県名: city[1], 市: city[2], 分類: group, 品目: names[i], 金額: number(city[i]) });
    }
  });
}
save("買い物", shopping);
