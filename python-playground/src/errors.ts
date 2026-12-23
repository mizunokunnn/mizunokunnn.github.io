import type { PyError } from "./protocol.ts";

type Hint = string | ((match: RegExpMatchArray) => string);

const TYPE_NAMES: Record<string, string> = {
  str: "文字列",
  int: "整数",
  float: "小数",
  list: "リスト",
  tuple: "タプル",
  dict: "辞書",
  bool: "真偽値",
  NoneType: "None（値なし）",
  function: "関数",
  builtin_function_or_method: "関数",
};
const typeName = (name: string) => TYPE_NAMES[name] ?? name;

const RULES: Record<string, [RegExp, Hint][]> = {
  SyntaxError: [
    [/U\+3000/, "全角スペースが入っています。半角スペースに直しましょう。"],
    [/invalid character '(.)'/, (m) => `「${m[1]}」が全角になっています。半角で打ち直しましょう。`],
    [/expected ':'/, "行の最後に「:」が必要です。if、for、while、def などの行を確かめましょう。"],
    [/'(.)' was never closed/, (m) => `「${m[1]}」に対応する閉じかっこがありません。`],
    [/unmatched '(.)'/, (m) => `「${m[1]}」が余分です。かっこの数を確かめましょう。`],
    [/does not match opening parenthesis/, "開きかっこと閉じかっこの種類が合っていません。"],
    [/unterminated .*string/, "文字列が閉じられていません。最後の「\"」や「'」を確かめましょう。"],
    [/Missing parentheses in call to 'print'/, "print のあとに ( ) が必要です。例：print(\"こんにちは\")"],
    [/Maybe you meant '=='/, "「=」は代入です。等しいかどうかを比べるときは「==」を使います。"],
    [/forgot a comma/, "「,」が抜けているか、文字列と変数のつなぎ方が違うかもしれません。"],
    [/invalid decimal literal/, "数字のすぐ後ろに文字があります。変数名は数字から始められません。"],
    [/cannot assign to/, "「=」の左側には変数名を書きます。左右が逆になっていないか確かめましょう。"],
    [/'(return|break|continue)'.* outside|(return|break|continue).* outside/, "return は関数の中、break と continue は繰り返しの中でだけ使えます。字下げも確かめましょう。"],
    [/^expected '(except|finally)/, "try には except が必要です。"],
    [/./, "書き方に間違いがあります。この行か、1つ前の行の記号やつづりを確かめましょう。"],
  ],
  IndentationError: [
    [/expected an indented block/, "字下げが必要です。「:」で終わる行の次は、Tabキーで右にずらして書きます。"],
    [/unexpected indent/, "余分な字下げがあります。行の先頭の空白を確かめましょう。"],
    [/unindent does not match/, "字下げの幅がそろっていません。上の行と空白の数を合わせましょう。"],
  ],
  TabError: [[/./, "字下げにタブと空白が混ざっています。どちらかにそろえましょう。"]],
  NameError: [
    [/name '(.+?)' is not defined.*Did you mean: '(.+?)'/, (m) => `「${m[1]}」という名前はありません。「${m[2]}」の打ち間違いではありませんか？`],
    [/name '(.+?)' is not defined/, (m) => `「${m[1]}」という名前はまだありません。つづりを確かめるか、先に値を入れましょう。文字として使うなら「"」で囲みます。`],
  ],
  UnboundLocalError: [[/variable '(.+?)'/, (m) => `関数の中で、「${m[1]}」に値を入れる前に使っています。`]],
  TypeError: [
    [/can only concatenate str \(not "(.+?)"\)/, (m) => `文字列と${typeName(m[1])}は「+」でつなげません。str( ) で文字列に変えるか、print の中なら「,」で区切りましょう。`],
    [/unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/, (m) => `${typeName(m[2])}と${typeName(m[3])}では「${m[1]}」の計算ができません。input( ) の値を計算に使うときは int( ) で整数にします。`],
    [/'(.+?)' not supported between instances of '(.+?)' and '(.+?)'/, (m) => `${typeName(m[2])}と${typeName(m[3])}は「${m[1]}」で比べられません。input( ) の値は int( ) で整数にしてから比べます。`],
    [/'(.+?)' object cannot be interpreted as an integer/, (m) => `整数が必要なところに${typeName(m[1])}が入っています。int( ) で整数にしましょう。`],
    [/missing \d+ required positional argument/, "関数に渡す値が足りません。"],
    [/takes .* positional arguments? but/, "関数に渡す値の数が合っていません。"],
    [/'(.+?)' object is not callable/, (m) => `${typeName(m[1])}は、関数のように ( ) を付けて使えません。関数と同じ名前の変数を作っていないかも確かめましょう。`],
    [/'(.+?)' object is not subscriptable/, (m) => `${typeName(m[1])}には [ ] を使えません。`],
    [/'(.+?)' object is not iterable/, (m) => `${typeName(m[1])}は for で1つずつ取り出せません。回数を決めて繰り返すなら range( ) を使います。`],
    [/indices must be integers/, "[ ] の中の番号は整数で書きます。"],
  ],
  ValueError: [
    [/invalid literal for int\(\).*: (.+)/, (m) => `${m[1]} は整数に変えられません。数字だけを入力しましょう。`],
    [/could not convert string to float: (.+)/, (m) => `${m[1]} は数値に変えられません。数字だけを入力しましょう。`],
    [/empty range/, "数の範囲が正しくありません。小さい数、大きい数の順に書きます。"],
    [/unpack/, "変数の数と、取り出す値の数が合っていません。"],
  ],
  ZeroDivisionError: [[/./, "0で割ることはできません。"]],
  IndexError: [[/./, "その番号の要素はありません。番号は0から始まるので、最後の番号は「個数 − 1」です。"]],
  KeyError: [[/(.*)/s, (m) => `辞書に ${m[1]} というキーはありません。`]],
  AttributeError: [
    [/Did you mean.*'(.+?)'\??$/, (m) => `その名前の機能はありません。「${m[1]}」の打ち間違いではありませんか？`],
    [/./, "その名前の機能はありません。「.」の後ろのつづりを確かめましょう。"],
  ],
  ModuleNotFoundError: [
    [/named '(pygame|turtle|tkinter|numpy|pandas|matplotlib).*'/, (m) => `このページでは ${m[1]} は使えません。パソコンに入れたPythonで動かしましょう。`],
    [/named '(.+?)'/, (m) => `「${m[1]}」は見つかりません。つづりを確かめましょう。`],
  ],
  ImportError: [[/./, "読み込もうとした名前が見つかりません。つづりを確かめましょう。"]],
  RecursionError: [[/./, "関数が自分自身を呼び続けています。終わる条件を確かめましょう。"]],
  FileNotFoundError: [[/./, "その名前のファイルはありません。このページからパソコンの中のファイルは読めません。"]],
};

/** エラーの日本語の説明。用意がないときは空文字 */
export function explain(error: PyError): string {
  for (const [pattern, hint] of RULES[error.type] ?? []) {
    const match = error.message.match(pattern);
    if (match) return typeof hint === "string" ? hint : hint(match);
  }
  return "";
}
