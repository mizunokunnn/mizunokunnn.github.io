/** 提出用の記録の一番上に出す、3観点の評価欄。
 *  道具4つ（SQL、Python、データ分析、論理回路）は why.ts の記録から taskSheet か sheetOf で、ほかの教材は withSheet で作る。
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

/** 評価欄だけのために覚えておくもの。pick は選んだ理由の題名。教材のセーブに入れる */
export interface Memo { pick: string; reflect: string }

/** やった数とできた数の文。what は、数えたものの名前 */
export const did = (done: number, good: number, unit = "問", how = "正解", what = ""): string => (done ? `${what && `${what}を`}${done}${unit}やって、${good}${unit}${how}` : what ? `${what}はまだ` : "まだ問題をといていない");

/** 道具4つのほかの教材で使う。parts の前に評価欄をつけた、新しい並びを返す（parts は変えない）。
 *  理由は、書く欄のある Part から選ぶ。reflect は、ふり返りとして使う Part で、評価欄の中に出し、下には出さない。
 *  なければ共通の問いを出し、書いた文は memo に入れて save を呼ぶ */
export function withSheet(parts: Part[], o: { facts: string; memo?: Memo; save?: () => void; reflect?: Part }): Part[] {
  const memo = o.memo ?? { pick: "", reflect: "" }, options = parts.filter((p) => p.ask && p !== o.reflect);
  const sheet: Sheet = {
    facts: () => o.facts,
    options,
    get choice() { return options.findIndex((p) => p.title === memo.pick); },
    set choice(i) {
      const next = options[i]?.title ?? "";
      if (next === memo.pick) return;
      memo.pick = next;
      o.save?.();
    },
    ask: o.reflect?.ask ?? "むずかしかったのはどこか。どうやって分かったか。次はどうするか。",
    get text() { return o.reflect?.text ?? memo.reflect; },
    set text(t) {
      if (o.reflect) o.reflect.text = t;
      else { memo.reflect = t; o.save?.(); }
    },
  };
  return [{ title: "評価欄", score: "", items: [], ask: "", text: "", sheet }, ...parts.filter((p) => p !== o.reflect)];
}
