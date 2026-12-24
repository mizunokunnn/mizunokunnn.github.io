/** データ量の表し方。1KBを1024Bとする教科書と1000Bとする教科書があるので、画面の上で切りかえる */
export const unit = { k: 1024 };
export function size(bytes: number): string {
  const b = `${Math.round(bytes).toLocaleString("ja-JP")} B`;
  if (bytes < unit.k) return b;
  const [n, name] = bytes < unit.k ** 2 ? [bytes / unit.k, "KB"] : [bytes / unit.k ** 2, "MB"];
  return `${b}（約 ${n >= 100 ? Math.round(n) : n.toFixed(1)} ${name}）`;
}
/** 実験の記録。提出用の紙に載せる */
export const log: { image: string[]; sound: string[] } = { image: [], sound: [] };
export function keep(list: string[], text: string): string {
  if (list[list.length - 1] !== text) list.push(text);
  if (list.length > 8) list.shift();
  return `記録しました（${list.length}件）。「まとめと提出」に出ます。`;
}
