/** 5つの教材で共通の、画面を組み立てる小さな部品 */
type Child = Node | string | null | undefined | false;
type Props = Record<string, unknown>;

/** 要素を作る。on〜 は操作、class や aria-* などはそのまま属性になる。文字は必ず文字として入る */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v as EventListener);
    else if (k === "value") (e as unknown as HTMLInputElement).value = String(v);
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids) if (c) e.append(c);
  return e;
}

/** 文字だけでできたSVGの絵を置く（教材の中で書いたものだけに使う） */
export function art(svg: string, label = ""): HTMLElement {
  const box = h("div", { class: "art" });
  box.innerHTML = svg;
  const s = box.firstElementChild;
  if (label) { s?.setAttribute("role", "img"); s?.setAttribute("aria-label", label); } else s?.setAttribute("aria-hidden", "true");
  return box;
}

export interface Tab { id: string; title: string; draw: () => Node; /** タブの小さな絵 */ icon?: Node }

/** タブ。中身は初めて開いたときに作り、あとは残す。#id を付けて開くと、そのタブから始まる */
export function tabs(app: HTMLElement, list: Tab[], onShow?: (id: string) => void): (id: string) => void {
  const bar = h("div", { class: "tabs", role: "tablist" });
  const panels = new Map<string, HTMLElement>();
  const buttons = list.map((t) => h("button", { role: "tab", id: `tab-${t.id}`, "aria-controls": t.id, onclick: () => show(t.id) }, t.icon, t.title));
  bar.append(...buttons);
  app.append(bar);
  for (const t of list) {
    const p = h("section", { role: "tabpanel", id: `panel-${t.id}`, "aria-labelledby": `tab-${t.id}`, hidden: true });
    buttons[list.indexOf(t)].setAttribute("aria-controls", p.id);
    panels.set(t.id, p);
    app.append(p);
  }
  function show(id: string): void {
    list.forEach((t, i) => {
      const on = t.id === id, p = panels.get(t.id)!;
      buttons[i].setAttribute("aria-selected", String(on));
      buttons[i].tabIndex = on ? 0 : -1;
      if (on && !p.childNodes.length) p.append(t.draw());
      p.hidden = !on;
    });
    onShow?.(id);
  }
  bar.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (buttons.indexOf(document.activeElement as HTMLButtonElement) + step + list.length) % list.length;
    show(list[next].id);
    buttons[next].focus();
  });
  const first = location.hash.slice(1);
  show(list.some((t) => t.id === first) ? first : list[0].id);
  return show;
}

export const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function save(name: string, data: Blob): void {
  const url = URL.createObjectURL(data);
  h("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
