// データ分析でよくあるエラーの説明。ふつうのPythonのエラーは、Pythonプレイグラウンドの説明を使う。
import { explain as explainPython } from "../../python-playground/src/errors.ts";
import type { PyError } from "./protocol.ts";

export function explain(error: PyError): string | null | undefined {
  const text = error.message;
  let match = /no such table: (.+)/.exec(text);
  if (match) return `「${match[1].trim()}」という表はありません。使える表は「データ」で確かめましょう。`;
  match = /no such column: (\S+)/.exec(text);
  if (match) return `「${match[1]}」という列はありません。文字のつもりなら '${match[1]}' のように ' で囲みます。`;
  match = /ambiguous column name: (\S+)/.exec(text);
  if (match) return `「${match[1]}」は両方の表にあります。「気候.${match[1]}」のように、表の名前を前につけましょう。`;
  match = /near "(.+?)": syntax error/.exec(text);
  if (match) return `SQLの「${match[1]}」か、その少し前の書き方が違います。カンマやつづりを確かめましょう。`;
  if (error.type === "KeyError") return `「${text.replace(/^['"]|['"]$/g, "")}」という名前の列や行は、この表にありません。print(df.columns) で名前を確かめましょう。`;
  if (error.type === "FileNotFoundError") return "ファイルが見つかりません。CSVは「データ」から追加して、名前をそのまま書きます。";
  match = /No module named '(.+?)'/.exec(text);
  if (match) return `「${match[1]}」はこのページでは使えません。使えるのは pandas、matplotlib、numpy と、Pythonに最初から入っているものです。`;
  if (/input is not available/.test(text)) return "このページでは input を使えません。値はコードに直接書きましょう。";
  if (/x and y must be the same size|shape mismatch|must have same first dimension/.test(text)) return "グラフの横と縦で、データの数が違います。同じ表の列を使っているか確かめましょう。";
  return explainPython(error);
}
