/** 提出用の記録の一番上に出す、3観点の評価欄。why.ts の記録から作る。
 *  点や目安は出さない。先生が決めやすいように、知識・技能はやった数とクリアした数、ほかの2つは読む文を1つずつにしぼって出す */
import type { Part, Sheet } from "./record.ts";
import type { Notes } from "./why.ts";

const PICK = "sheet:pick";
const REFLECT = "sheet:reflect";

/** 課題に正解がある道具（SQL、Python、論理回路）の評価欄。parts は notes.parts(order, …) で作ったもの。order も同じものを渡す */
export function taskSheet(notes: Notes, order: string[], parts: Part[], unit: string): Sheet {
  const ids = tried(notes, order);
  const clear = ids.filter((id) => notes.get(id)!.ok).length;
  return sheetOf(notes, ids, parts.slice(1, ids.length + 1), () => (ids.length ? `${ids.length}${unit}やって、${clear}${unit}クリア` : "まだ課題を判定していない"));
}

/** ids と options は同じ順に並べる */
export function sheetOf(notes: Notes, ids: string[], options: Part[], facts: () => string): Sheet {
  return {
    facts,
    options,
    choice: ids.indexOf(notes.get(PICK)?.why ?? ""),
    ask: "つまずいたのはどこか。どうやって直したか。次はどうするか。",
    text: notes.get(REFLECT)?.why ?? "",
  };
}

/** 評価欄で選んだ課題とふり返りを、記録へもどす。ids は sheetOf に渡したもの */
export function keepSheet(notes: Notes, ids: string[], sheet: Sheet): void {
  notes.write(PICK, "", ids[sheet.choice] ?? "");
  notes.write(REFLECT, "", sheet.text);
}

/** 1回でも判定した課題。notes.parts がのせるものと同じ */
export const tried = (notes: Notes, order: string[]): string[] => order.filter((id) => notes.get(id)?.tries);
