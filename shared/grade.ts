/** 提出用の記録の一番上に出す、3観点の評価欄。why.ts の記録から作る。
 *  知識・技能だけ、数から目安を出す。ほかの2つは先生が読んで決めるので、読む文を1つずつにしぼって出す */
import type { Part, Sheet } from "./record.ts";
import type { Entry, Notes } from "./why.ts";

export const RULE = "選んだ単元の全課題のうち、答えの例を見ずにクリアしたものが8割以上で、その半分以上はヒントも見ていなければA。5割以上ならB。それより少なければC。手をつけていない課題も数に入る。";

/** entries は範囲の全課題。手をつけていない課題は undefined */
export function markOf(entries: (Entry | undefined)[]): "A" | "B" | "C" | "" {
  if (!entries.length) return "";
  const own = entries.filter((entry) => entry?.ok && !entry.seen);
  const rate = own.length / entries.length;
  if (rate >= 0.8 && own.filter((entry) => !entry!.hints).length * 2 >= own.length) return "A";
  return rate >= 0.5 ? "B" : "C";
}

const PICK = "sheet:pick";
const RANGE = "sheet:range";
const REFLECT = "sheet:reflect";

/** parts は notes.parts(order, …) で作ったもの。order も同じものを渡す。unitOf は課題の単元の名前。
 *  範囲は、選ばれるまでは、手をつけた単元の全課題にする */
export function sheetOf(notes: Notes, order: string[], parts: Part[], unit: string, unitOf: (id: string) => string): Sheet {
  const ids = order.filter((id) => notes.get(id)?.tries);
  const saved = notes.get(RANGE)?.why;
  const range = saved ? saved.split("\n") : ids.map(unitOf);
  const units = [...new Set(order.map(unitOf))].map((name) => ({ name, size: order.filter((id) => unitOf(id) === name).length, on: range.includes(name) }));
  const judge: Sheet["judge"] = () => {
    const on = units.filter((item) => item.on).map((item) => item.name);
    if (!on.length) return { mark: "", facts: "範囲：まだ選んでいない" };
    const entries = order.filter((id) => on.includes(unitOf(id))).map((id) => notes.get(id));
    const clear = entries.filter((entry) => entry?.ok) as Entry[];
    const count = (test: (entry: Entry) => boolean): string => `${clear.filter(test).length}${unit}`;
    return {
      mark: markOf(entries),
      facts: `範囲：${on.join("、")}\n${entries.length}${unit}のうち ${clear.length}${unit}クリア\nクリアのうち　1回目で ${count((entry) => entry.tries === 1)}　ヒントなし ${count((entry) => !entry.hints && !entry.seen)}　答えの例を見た ${count((entry) => entry.seen)}`,
    };
  };
  return {
    judge,
    units,
    chosen: Boolean(saved),
    rule: RULE,
    options: parts.slice(1, ids.length + 1),
    choice: ids.indexOf(notes.get(PICK)?.why ?? ""),
    effort: `2回以上ためしてクリアした課題 ${ids.filter((id) => notes.get(id)!.ok && notes.get(id)!.tries > 1).length}${unit}`,
    ask: "つまずいたのはどこか。どうやって直したか。次はどうするか。",
    text: notes.get(REFLECT)?.why ?? "",
  };
}

/** 評価欄で選んだ課題とふり返りを、記録へもどす */
export function keepSheet(notes: Notes, order: string[], sheet: Sheet): void {
  const ids = order.filter((id) => notes.get(id)?.tries);
  notes.write(PICK, "", ids[sheet.choice] ?? "");
  if (sheet.chosen) notes.write(RANGE, "", sheet.units.filter((item) => item.on).map((item) => item.name).join("\n"));
  notes.write(REFLECT, "", sheet.text);
}
