/** 画面の部品を作る小さな道具 */
export type Child = Node | string | null | undefined | false;
type Props = Record<string, string | number | boolean | ((e: never) => void) | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") e.addEventListener(k.slice(2), v as unknown as EventListener);
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids) if (c) e.append(c);
  return e;
}
/** **強調** だけを読みとる。生徒が入れた文字も混ざるので、必ず文字として入れる */
export function rich(text: string): DocumentFragment {
  const f = document.createDocumentFragment();
  for (const part of text.split(/(\*\*.+?\*\*)/)) if (part) f.append(part.startsWith("**") && part.length > 4 ? h("strong", {}, part.slice(2, -2)) : part);
  return f;
}
/** 自前で書いたSVGだけを入れる。入力された文字は渡さない */
export function svg(markup: string, cls = ""): HTMLElement {
  const s = h("span", { class: `svg ${cls}`, "aria-hidden": "true" });
  s.innerHTML = markup;
  return s;
}
export const norm = (s: string): string => s.normalize("NFKC").trim();
