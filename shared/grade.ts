/** 提出用の記録の一番上に出す、3観点の評価欄。why.ts の記録から作る。
 *  知識・技能だけ、数から目安を出す。ほかの2つは先生が読んで決めるので、読む文を1つずつにしぼって出す */
import type { Part, Sheet } from "./record.ts";
import type { Entry, Notes } from "./why.ts";

/** これより少ないと、目安を出さない */
const ENOUGH = 3;
export const RULE = `ためした課題のうち、答えの例を見ずにクリアしたものが8割以上で、その半分以上はヒントも見ていなければA。5割以上ならB。それより少なければC。${ENOUGH}問より少ないときは出さない。`;

export function markOf(entries: Entry[]): Sheet["mark"] {
  if (entries.length < ENOUGH) return "";
  const own = entries.filter((entry) => entry.ok && !entry.seen);
  const rate = own.length / entries.length;
  if (rate >= 0.8 && own.filter((entry) => !entry.hints).length * 2 >= own.length) return "A";
  return rate >= 0.5 ? "B" : "C";
}

const PICK = "sheet:pick";
const REFLECT = "sheet:reflect";

/** parts は notes.parts(order, …) で作ったもの。order も同じものを渡す */
export function sheetOf(notes: Notes, order: string[], parts: Part[], unit: string): Sheet {
  const ids = order.filter((id) => notes.get(id)?.tries);
  const entries = ids.map((id) => notes.get(id)!);
  const clear = entries.filter((entry) => entry.ok);
  const count = (test: (entry: Entry) => boolean): string => `${clear.filter(test).length}${unit}`;
  return {
    mark: markOf(entries),
    facts: `クリア ${clear.length}${unit}（全${order.length}${unit}のうち）　とちゅう ${entries.length - clear.length}${unit}\nクリアのうち　1回目で ${count((entry) => entry.tries === 1)}　ヒントなし ${count((entry) => !entry.hints && !entry.seen)}　答えの例を見た ${count((entry) => entry.seen)}`,
    rule: RULE,
    options: parts.slice(1, ids.length + 1),
    choice: ids.indexOf(notes.get(PICK)?.why ?? ""),
    effort: `2回以上ためしてクリアした課題 ${count((entry) => entry.tries > 1)}`,
    ask: "つまずいたのはどこか。どうやって直したか。次はどうするか。",
    text: notes.get(REFLECT)?.why ?? "",
  };
}

/** 評価欄で選んだ課題とふり返りを、記録へもどす */
export function keepSheet(notes: Notes, order: string[], sheet: Sheet): void {
  const ids = order.filter((id) => notes.get(id)?.tries);
  notes.write(PICK, "", ids[sheet.choice] ?? "");
  notes.write(REFLECT, "", sheet.text);
}
