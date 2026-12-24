// 入力の候補。表や列の名前は、日本語入力に切りかえなくても、ローマ字の読みで探せる。
import type { Completion, CompletionContext, CompletionResult } from "@codemirror/autocomplete";
import { TABLES } from "./schema.ts";

const KEYWORDS =
  "SELECT FROM WHERE ORDER BY GROUP HAVING LIMIT JOIN LEFT ON AS AND OR NOT IN LIKE BETWEEN IS NULL DESC ASC DISTINCT COUNT SUM AVG MAX MIN ROUND CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP UNION WITH INTEGER REAL TEXT";

interface Entry extends Completion {
  keys: string[];
}

const entries: Entry[] = [
  ...TABLES.map((table) => ({ label: table.name, detail: "表", type: "class", boost: 2, keys: [table.name, ...table.yomi.split(" ")] })),
  ...[...new Map(TABLES.flatMap((table) => table.columns.map((column) => [column.name, column.yomi])))].map(([name, yomi]) => {
    const owners = TABLES.filter((table) => table.columns.some((column) => column.name === name));
    return {
      label: name,
      detail: owners.length > 2 ? "列" : `列（${owners.map((table) => table.name).join("、")}）`,
      type: "property",
      boost: 1,
      keys: [name, ...yomi.split(" ")],
    };
  }),
  ...KEYWORDS.split(" ").map((word) => ({ label: word, type: "keyword", keys: [word.toLowerCase()] })),
];

export function complete(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(/[\w\u3005-\u30ff\u4e00-\u9fff]+/);
  if (!word || (word.from === word.to && !context.explicit)) return null;
  const before = context.state.sliceDoc(0, word.from);
  // ' の中や、コメントの中では出さない
  if ((before.match(/'/g) ?? []).length % 2 || /--[^\n]*$/.test(before)) return null;
  const typed = word.text.toLowerCase();
  const options = entries.filter((entry) => entry.label !== word.text && entry.keys.some((key) => key.startsWith(typed)));
  return options.length ? { from: word.from, options, filter: false } : null;
}
