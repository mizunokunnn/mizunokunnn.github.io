// 黒背景の配色。授業で使うVS Codeの標準の暗い配色に色の役割を合わせている
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

const colors = EditorView.theme(
  {
    "&": { backgroundColor: "#121316", color: "#e3e5ea" },
    ".cm-content": { caretColor: "#ffffff" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#ffffff", borderLeftWidth: "2px" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      { backgroundColor: "#2b4f7d" },
    ".cm-gutters": { backgroundColor: "#121316", color: "#8a90a0", border: "none" },
    ".cm-activeLine": { backgroundColor: "#ffffff0d" },
    ".cm-activeLineGutter": { backgroundColor: "#ffffff0d", color: "#ffffff" },
    ".cm-tracedLine": { backgroundColor: "#5a4a12" },
    ".cm-wrongLine": { backgroundColor: "#6b1f24" },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "#ffffff2e", outline: "1px solid #9aa1b2" },
    "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "#8f2a30" },
    ".cm-selectionMatch": { backgroundColor: "#ffffff24" },
    ".cm-foldPlaceholder": { backgroundColor: "#2a2d35", color: "#e3e5ea", border: "none" },
    ".cm-tooltip, .cm-panels": { backgroundColor: "#22252c", color: "#e3e5ea", border: "1px solid #444955" },
    ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "#2b4f7d", color: "#ffffff" },
    ".cm-textfield": { backgroundColor: "#121316", border: "1px solid #5d6372" },
    ".cm-button": { backgroundImage: "none", backgroundColor: "#363b46", border: "1px solid #5d6372" },
  },
  { dark: true },
);

const syntax = HighlightStyle.define([
  { tag: [t.controlKeyword, t.moduleKeyword, t.operatorKeyword], color: "#d79bd2" },
  { tag: [t.keyword, t.definitionKeyword, t.bool, t.null, t.self], color: "#6cb2ec" },
  { tag: [t.string, t.special(t.string)], color: "#e0a183" },
  { tag: t.escape, color: "#e2c786" },
  { tag: t.number, color: "#b9d8a8" },
  { tag: [t.comment, t.lineComment], color: "#7fb069" },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName)], color: "#e2e0a6" },
  { tag: [t.className, t.definition(t.className)], color: "#58ccb4" },
  { tag: [t.variableName, t.propertyName], color: "#a6dcfb" },
  { tag: [t.tagName, t.angleBracket], color: "#6cb2ec" },
  { tag: [t.attributeName, t.unit], color: "#a6dcfb" },
  { tag: [t.attributeValue, t.color], color: "#e0a183" },
  { tag: t.invalid, color: "#ff9a94" },
]);

export const darkTheme: Extension = [colors, syntaxHighlighting(syntax)];
