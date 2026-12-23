/** ゲームの中のブラウザ。ページのHTMLを読みとり、許した部品だけを本物の画面に作り直す。
 *  生徒が書きこんだスクリプトは実行せず、「動いた」ことだけを知らせる */
import { ART } from "./art.ts";
import { h, RAW, straight } from "./dom.ts";

const TAGS = new Set("a,b,i,u,s,em,strong,small,big,font,center,marquee,h1,h2,h3,h4,p,div,span,br,hr,ul,ol,li,table,thead,tbody,tr,th,td,img,form,input,textarea,button,label,pre,code,header,nav,main,footer,section,article,dl,dt,dd,blockquote,mark,del,ins,sub,sup".split(","));
const KEEP = ["class", "alt", "name", "value", "placeholder", "rows", "maxlength", "colspan"];

export interface Hooks { go(href: string): void; submit(action: string, method: string, data: Record<string, string>): void; script(code: string): void }

/** ページの中で、開いただけで動くスクリプトを集める */
export function autoScripts(html: string): string[] {
  const doc = new DOMParser().parseFromString(html, "text/html"), out: string[] = [];
  for (const e of doc.querySelectorAll("*")) {
    if (e.localName === "script" && e.textContent?.trim()) out.push(e.textContent.trim());
    if (e.localName === "img" && e.hasAttribute("onerror") && !known(e.getAttribute("src"))) out.push(e.getAttribute("onerror")!);
    if (e.hasAttribute("onload") && ["body", "svg", "iframe"].includes(e.localName)) out.push(e.getAttribute("onload")!);
    if (e.hasAttribute("onfocus") && e.hasAttribute("autofocus")) out.push(e.getAttribute("onfocus")!);
  }
  return out;
}
export const textOf = (html: string): string => new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
const artName = (src: string | null): string => /^\/img\/([\w-]+)\.svg$/.exec(src ?? "")?.[1] ?? "";
const known = (src: string | null): boolean => Object.hasOwn(ART, artName(src));

export function render(html: string, hooks: Hooks): HTMLElement {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const copy = (from: Node, to: Node, form: HTMLElement | null): void => {
    for (const n of from.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) { to.appendChild(document.createTextNode(n.textContent ?? "")); continue; }
      if (!(n instanceof Element) || ["script", "style", "title", "link", "meta"].includes(n.localName)) continue;
      if (!TAGS.has(n.localName)) { copy(n, to, form); continue; }
      const tag = n.localName === "form" ? "div" : n.localName;
      const e = document.createElement(tag);
      for (const a of KEEP) if (n.hasAttribute(a)) e.setAttribute(a, n.getAttribute(a)!);
      if (tag === "img") {
        if (known(n.getAttribute("src"))) {
          const box = h("span", { class: `pic ${n.getAttribute("class") ?? ""}`, role: "img", "aria-label": n.getAttribute("alt") ?? "" });
          box.innerHTML = ART[artName(n.getAttribute("src"))]!;
          to.appendChild(box);
        } else to.appendChild(h("span", { class: "broken" }, "画像が見つかりません"));
        continue;
      }
      if (n.localName === "font" && n.getAttribute("color")) (e as HTMLElement).style.color = n.getAttribute("color")!;
      if (n.localName === "form") { e.setAttribute("role", "form"); e.classList.add("form"); }
      const inForm = n.localName === "form" ? e : form;
      const send = (): void => {
        if (!inForm) return;
        const src = formOf(n), data: Record<string, string> = {};
        for (const i of inForm.querySelectorAll<HTMLInputElement>("input,textarea")) if (i.name) data[i.name] = straight(i.value);
        hooks.submit(src?.getAttribute("action") ?? "", (src?.getAttribute("method") ?? "get").toLowerCase(), data);
      };
      if (tag === "input" || tag === "textarea") {
        for (const [k, v] of Object.entries(RAW)) e.setAttribute(k, String(v));
        if (tag === "textarea") (e as HTMLTextAreaElement).value = n.textContent ?? "";
        else e.addEventListener("keydown", (ev) => { const k = ev as KeyboardEvent; if (k.key === "Enter" && !k.isComposing) send(); });
      }
      if (tag === "button") { e.setAttribute("type", "button"); e.addEventListener("click", send); }
      if (tag === "a" && n.hasAttribute("href")) {
        const to2 = n.getAttribute("href")!;
        e.setAttribute("role", "link"); e.setAttribute("tabindex", "0");
        const go = (): void => (/^\s*javascript:/i.test(to2) ? hooks.script(to2.replace(/^\s*javascript:/i, "")) : hooks.go(to2));
        e.addEventListener("click", go);
        e.addEventListener("keydown", (ev) => { if ((ev as KeyboardEvent).key === "Enter") go(); });
      }
      for (const [at, ev] of [["onclick", "click"], ["onmouseover", "mouseenter"]] as const)
        if (n.hasAttribute(at)) e.addEventListener(ev, () => hooks.script(n.getAttribute(at)!));
      if (tag !== "textarea" && tag !== "input") copy(n, e, inForm);
      to.appendChild(e);
    }
  };
  const root = h("div", { class: `page ${doc.body.className}` });
  copy(doc.body, root, null);
  return root;
}
const formOf = (n: Element): Element | null => n.closest("form");

/** alert(...) の中に書かれたものを、画面に出す文字にする */
export function alertText(code: string, cookie: string): string {
  const m = /alert\s*\(([\s\S]*?)\)\s*;?\s*$/.exec(code) ?? /alert\s*[`(]([\s\S]*?)[`)]/.exec(code);
  if (!m) return "";
  return m[1]!.split("+").map((p) => { const t = p.trim(); return t === "document.cookie" ? cookie : t.replace(/^(['"`])([\s\S]*)\1$/, "$2"); }).join("");
}
