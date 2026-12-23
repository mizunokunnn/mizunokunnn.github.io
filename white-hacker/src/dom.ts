/** 画面の部品を作る小さな道具 */
export type Child = Node | string | null | undefined | false;
type Props = Record<string, string | number | boolean | ((e: never) => void) | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") e.addEventListener(k.slice(2), v as unknown as EventListener);
    else if (v === true) e.setAttribute(k, "");
    else e.setAttribute(k, String(v));
  }
  for (const c of kids) if (c || c === "") e.append(c);
  return e;
}
/** **強調** と `コード` だけを読みとって要素にする。原稿はすべて自前だが、名前など入力も混ざるので文字として入れる */
export function rich(text: string): DocumentFragment {
  const f = document.createDocumentFragment();
  for (const part of text.split(/(\*\*.+?\*\*|`[^`]+`|\n)/)) {
    if (part === "\n") f.append(document.createElement("br"));
    else if (part.startsWith("**") && part.length > 4) f.append(h("strong", {}, part.slice(2, -2)));
    else if (part.startsWith("`") && part.length > 2) f.append(h("code", {}, part.slice(1, -1)));
    else if (part) f.append(part);
  }
  return f;
}
export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** スマホの自動変換で曲がった引用符や長い横線になったものを、半角にもどす */
export const straight = (s: string): string => s.replace(/[‘’＇]/g, "'").replace(/[“”＂]/g, '"').replace(/[—–]/g, "--").replace(/　/g, " ");
export const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** 入力の自動補正を切る属性 */
export const RAW: Props = { autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false" };
