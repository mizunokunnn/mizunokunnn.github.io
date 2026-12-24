// SQLiteの英語のエラーを、直し方が分かる日本語にする。

export interface Problem {
  /** 何が起きたか */
  text: string;
  /** エディタで光らせる場所。分からないときは null */
  at: { from: number; to: number } | null;
}

const WIDE: Record<string, string> = {
  "　": "スペース", "（": "(", "）": ")", "＊": "*", "，": ",", "、": ",", "；": ";", "＝": "=", "＞": ">", "＜": "<",
  "’": "'", "‘": "'", "＇": "'", "”": '"', "“": '"', "％": "%", "．": ".", "＋": "+", "－": "-", "／": "/",
};

/** 文字列とコメントを同じ長さの空白に置きかえる */
const blank = (sql: string) => sql.replace(/'(?:[^']|'')*'|"[^"]*"|--.*|\/\*[\s\S]*?\*\//g, (part) => " ".repeat(part.length));

function findWide(sql: string): Problem | null {
  const code = blank(sql);
  for (let i = 0; i < code.length; i++) {
    const char = code[i];
    const half = WIDE[char] ?? (/[Ａ-Ｚａ-ｚ０-９]/.test(char) ? String.fromCharCode(char.charCodeAt(0) - 0xfee0) : undefined);
    if (!half) continue;
    const text = char === "　"
      ? "全角のスペースが入っています。半角のスペースに直しましょう。"
      : `全角の「${char}」が入っています。半角の ${half} に直しましょう。`;
    return { text, at: { from: i, to: i + 1 } };
  }
  return null;
}

function locate(sql: string, word: string): Problem["at"] {
  const code = blank(sql).toLowerCase();
  const target = word.toLowerCase();
  const first = code.indexOf(target);
  if (first < 0 || code.indexOf(target, first + 1) >= 0) return null;
  return { from: first, to: first + word.length };
}

function nearest(word: string, names: string[]): string | undefined {
  const score = (name: string) => [...new Set(word)].filter((char) => name.includes(char)).length / Math.max(word.length, name.length);
  const best = [...names].sort((a, b) => score(b) - score(a))[0];
  return best && score(best) >= 0.5 ? best : undefined;
}

export function explain(message: string, sql: string, tables: string[], columns: string[], values: string[]): Problem {
  const wide = findWide(sql);
  if (wide) return wide;
  if ((blank(sql).match(/'/g) ?? []).length % 2) {
    return { text: "' が閉じていません。文字は '北海道' のように、前と後ろの両方を ' で囲みます。", at: null };
  }
  let match = /no such table: (.+)/.exec(message);
  if (match) {
    if (tables.includes(match[1])) return { text: `「${match[1]}」の表が、まだ作られていません。CREATE TABLE で作りましょう。`, at: locate(sql, match[1]) };
    const guess = nearest(match[1], tables);
    return { text: `「${match[1]}」という表はありません。${guess ? `「${guess}」のことかもしれません。` : `使える表は ${tables.join("、")} です。`}`, at: locate(sql, match[1]) };
  }
  match = /no such column: (.+?)(?: - should.*)?$/.exec(message);
  if (match) {
    const name = match[1].split(".").at(-1)!;
    const at = locate(sql, name);
    if (values.includes(name)) return { text: `「${name}」は列の名前ではなく、中に入っている文字です。'${name}' のように ' で囲みましょう。`, at };
    if (columns.includes(name)) return { text: `「${name}」の列は、いま FROM に書いた表にはありません。どの表の列か「データ」で確かめましょう。`, at };
    const guess = nearest(name, columns);
    return { text: `「${name}」という列はありません。${guess ? `「${guess}」のことかもしれません。` : `文字のつもりなら '${name}' のように ' で囲みます。`}`, at };
  }
  match = /ambiguous column name: (.+)/.exec(message);
  if (match) return { text: `「${match[1]}」は、つないだ両方の表にあります。「都道府県.${match[1]}」のように、表の名前を前につけましょう。`, at: null };
  match = /no such function: (.+)/.exec(message);
  if (match) return { text: `「${match[1]}」という関数はありません。つづりを確かめましょう。`, at: locate(sql, match[1]) };
  if (/misuse of aggregate/.test(message)) return { text: "AVG や COUNT などの集計は WHERE の中では使えません。集計した結果をしぼるときは HAVING を使います。", at: null };
  if (/incomplete input/.test(message)) return { text: "文が途中で終わっています。( の閉じ忘れや、書きかけのところがないか確かめましょう。", at: null };
  match = /near "(.+?)": syntax error/.exec(message);
  if (match) return { text: `「${match[1]}」か、その少し前の書き方が違います。つづり、カンマの抜けや余り、語の順番を確かめましょう。`, at: locate(sql, match[1]) };
  if (/a GROUP BY clause is required/.test(message)) return { text: "HAVING の前に GROUP BY が必要です。", at: null };
  match = /table (.+) already exists/.exec(message);
  if (match) return { text: `「${match[1]}」という表はもうあります。「データを元に戻す」を押すか、先に DROP TABLE ${match[1]}; で消しましょう。`, at: null };
  match = /table (.+) has (\d+) columns? but (\d+) values? were supplied/.exec(message);
  if (match) return { text: `「${match[1]}」の列は ${match[2]} つですが、値が ${match[3]} つあります。数をそろえましょう。`, at: null };
  if (/UNIQUE constraint failed/.test(message)) return { text: "同じ行がもう入っています。", at: null };
  if (/selects? to the left and right|same number of result columns/i.test(message)) return { text: "UNION でつなぐ2つの SELECT は、列の数をそろえます。", at: null };
  return { text: "", at: null };
}
