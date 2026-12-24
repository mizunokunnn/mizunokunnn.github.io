import type { Table, Value, Verdict } from "./protocol.ts";

const same = (a: Value, b: Value): boolean => {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  return a === b;
};
const sameRow = (a: Value[], b: Value[]) => a.length === b.length && a.every((value, i) => same(value, b[i]));

/** 並び順を無視して、同じ行がそろっているか */
function sameRows(a: Value[][], b: Value[][]): boolean {
  const rest = [...b];
  return a.every((row) => {
    const at = rest.findIndex((other) => sameRow(row, other));
    if (at < 0) return false;
    rest.splice(at, 1);
    return true;
  });
}

/** 生徒の結果と見本の結果を比べて、違うところを1つだけ伝える */
export function judge(got: Table | undefined, want: Table, ordered: boolean): Verdict {
  const no = (reason: string): Verdict => ({ ok: false, reason });
  if (!got) return no("結果の表が出ていません。SELECT で表を出しましょう。");
  if (got.columns.length !== want.columns.length) {
    const more = got.columns.length > want.columns.length ? "多い" : "少ない";
    return no(`列が${more}です。出すのは ${want.columns.length} 列、いまは ${got.columns.length} 列です。`);
  }
  if (got.total !== want.total) {
    const more = got.total > want.total ? "多い" : "少ない";
    return no(`行が${more}です。いまは ${got.total} 行出ています。条件を見直しましょう。`);
  }
  const inOrder = got.rows.every((row, i) => sameRow(row, want.rows[i]));
  if (inOrder) return { ok: true };
  if (sameRows(got.rows, want.rows)) return ordered ? no("中身は合っています。並び順を見直しましょう。") : { ok: true };
  const wrong = want.columns.findIndex((_, c) => !sameRows(got.rows.map((r) => [r[c]]), want.rows.map((r) => [r[c]])));
  return no(wrong < 0 ? "行の組み合わせが違います。表のつなぎ方を見直しましょう。" : `${wrong + 1}列目（${got.columns[wrong]}）の値が違います。`);
}
