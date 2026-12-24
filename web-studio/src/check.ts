/** 初心者がつまずきやすい書きまちがいを、行番号つきで見つける */
const VOID = new Set(["img", "br", "hr", "meta", "link", "input", "source", "wbr", "col"]);
const lineOf = (s: string, i: number): number => s.slice(0, i).split("\n").length;

export function htmlProblem(src: string): string | null {
  const wide = src.match(/[＜＞]|<[^>]*[”“＝][^>]*>/);
  if (wide) return `${lineOf(src, wide.index!)}行目：記号が全角になっています。< > = " は半角で書きます。`;
  const text = src.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "));
  const stack: { name: string; line: number }[] = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)(>?)/g;
  for (let m; (m = re.exec(text));) {
    const name = m[2].toLowerCase(), line = lineOf(text, m.index);
    if (!m[4]) return `${line}行目：<${m[1]}${m[2]} の終わりの > か、" の閉じ忘れがあります。`;
    if (VOID.has(name) || m[3].trim().endsWith("/")) continue;
    if (!m[1]) { stack.push({ name, line }); continue; }
    const top = stack[stack.length - 1];
    if (!top) return `${line}行目：</${name}> に合う、始まりの <${name}> がありません。`;
    if (top.name !== name) return `${top.line}行目：<${top.name}> が閉じていません。${line}行目の </${name}> より前に </${top.name}> を書きます。`;
    stack.pop();
  }
  const left = stack.pop();
  return left ? `${left.line}行目：<${left.name}> が閉じていません。</${left.name}> を書きます。` : null;
}

export function cssProblem(src: string): string | null {
  const text = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const wide = text.match(/[；：｛｝＃]/);
  if (wide) return `${lineOf(text, wide.index!)}行目：「${wide[0]}」が全角になっています。半角で書きます。`;
  let depth = 0, open = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") { if (depth && !/@[^{}]*$/.test(text.slice(0, open))) return `${lineOf(text, open)}行目：{ が } で閉じていません。`; depth++; open = i; }
    if (text[i] === "}") { if (!depth) return `${lineOf(text, i)}行目：} が1つ多いです。`; depth--; }
  }
  if (depth) return `${lineOf(text, open)}行目：{ が } で閉じていません。`;
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) {
    let at = m.index! + 1;
    for (const part of m[1].split(";")) {
      const line = lineOf(text, at + (part.length - part.trimStart().length)), p = part.trim();
      if (p && !p.includes(":")) return `${line}行目：「${p.split("\n")[0]}」に : がありません。`;
      if (/\n\s*[a-z-]+\s*:/.test(p)) return `${line}行目：行の終わりの ; が抜けています。`;
      const prop = p.split(":")[0].trim();
      if (p && !prop.startsWith("--") && !CSS.supports(prop, "inherit")) return `${line}行目：「${prop}」という指定はありません。つづりを確かめよう。`;
      const value = p.slice(p.indexOf(":") + 1).trim();
      if (p && !prop.startsWith("--") && !value.includes("var(") && !CSS.supports(prop, value.replace(/\s*!important$/, ""))) return `${line}行目：${prop} に「${value}」は使えません。`;
      at += part.length + 1;
    }
  }
  return null;
}

const lum = (c: number[]): number => c.slice(0, 3).map((v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
export function contrast(a: number[], b: number[]): number { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }
export const rgb = (s: string): number[] => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);

export interface Point { text: string; done: boolean; hint: string }
/** できあがりを見て、目標の達成を調べる */
export function points(doc: Document, view: Window): { html: Point[]; css: Point[] } {
  const all = (s: string): HTMLElement[] => [...doc.body.querySelectorAll<HTMLElement>(s)];
  const text = (e: Element): string => (e.textContent ?? "").trim();
  const imgs = all("img") as HTMLImageElement[];
  const back = (e: Element | null): number[] => { for (let x = e; x; x = x.parentElement) { const c = rgb(view.getComputedStyle(x).backgroundColor); if (c.length < 4 || c[3] > .5) return c; } return [255, 255, 255]; };
  const blocks = all("h1,h2,h3,p,li,td,th").filter(text);
  const worst = blocks.map((e) => ({ e, r: contrast(rgb(view.getComputedStyle(e).color), back(e)) })).sort((a, b) => a.r - b.r)[0];
  const body = view.getComputedStyle(doc.body), ps = all("p,li").filter(text);
  const sizes = ps.map((e) => parseFloat(view.getComputedStyle(e).fontSize)), smallest = Math.min(...sizes, 99);
  const line = ps.length ? parseFloat(view.getComputedStyle(ps[0]).lineHeight) / sizes[0] : 0;
  return {
    html: [
      { text: "ページの題名（h1）が1つある", done: all("h1").filter(text).length === 1, hint: "h1は、いちばん大事な見出し。1ページに1つだけ使う。" },
      { text: "見出し（h2）で2つ以上に分けた", done: all("h2").filter(text).length >= 2, hint: "見出しだけ読んでも内容が分かるようにする（構造化）。" },
      { text: "段落（p）が2つ以上ある", done: all("p").filter(text).length >= 2, hint: "ひとまとまりの文章を <p> と </p> ではさむ。" },
      { text: "箇条書き（li）が3つ以上ある", done: all("li").filter(text).length >= 3, hint: "並べて見せたいことは、箇条書きが読みやすい。" },
      { text: "画像に説明（alt）をつけた", done: imgs.length > 0 && imgs.every((i) => i.alt.trim().length >= 4 && !/絵の説明/.test(i.alt)), hint: "altは、目の見えない人が読み上げで聞く説明。何が写っているかを書く（アクセシビリティ）。" },
    ],
    css: [
      { text: "文字と背景の明るさの差が十分ある", done: Boolean(worst) && worst.r >= 4.5, hint: worst ? `いちばん読みにくい所は「${text(worst.e).slice(0, 10)}」で、差は ${worst.r.toFixed(1)}。4.5以上にする（コントラスト）。` : "文章を書くと調べられる。" },
      { text: "本文の文字が16px以上", done: ps.length > 0 && smallest >= 16, hint: `いちばん小さい本文は ${smallest === 99 ? "まだない" : `${smallest}px`}。` },
      { text: "行の間が1.5倍以上", done: line >= 1.5, hint: "body に line-height: 1.8; のように書く。" },
      { text: "ページの内側に余白がある", done: parseFloat(body.paddingLeft) >= 12 || parseFloat(body.marginLeft) >= 16, hint: "body に padding: 24px; と書くと、文字が端にくっつかない。" },
      { text: "見出しの上に、本文より広い余白がある", done: all("h2").length > 0 && parseFloat(view.getComputedStyle(all("h2")[0]).marginTop) >= 28, hint: "h2 の margin-top を広げると、どこからが次の話か分かる（近接）。" },
    ],
  };
}
