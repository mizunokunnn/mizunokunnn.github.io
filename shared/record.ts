/** 学習の記録：まちがえた問題と、自分の言葉で書いたふり返りを1枚にまとめ、画像か印刷で提出できるようにする。
 *  どのゲームからも使う共通の部品。デジタ島ぐらしだけはビルドがないので、直したら次の命令で js/record.js を作り直す
 *  （white-hacker で）npx esbuild ../shared/record.ts --bundle --format=iife --global-name=RECORD --target=es2022 --charset=utf8 --outfile=../digita-island/js/record.js
 *  外部には何も送らない。この部品は保存もしない（残すかどうかは、使うゲームが決める） */
export interface Item { q: string; mine: string; right?: string; /** もう一度といて正解した。別の問題だったときは、その説明の文 */ again?: boolean | string }
export interface Part { title: string; score: string; items: Item[]; ask: string; text: string }

const CSS = `#rec{position:fixed;inset:0;z-index:60;overflow:auto;background:#e9edf1;color:#222;padding:16px 12px 40px;font-size:16px;line-height:1.6;text-align:left;font-weight:400;user-select:text;-webkit-user-select:text}
#rec *{box-sizing:border-box;margin:0}
#rec .bar{max-width:760px;margin:0 auto 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#rec .bar button{font:inherit;font-weight:700;color:#fff;background:#1d5fae;border:2px solid #1d5fae;border-radius:10px;padding:8px 16px;min-height:44px;cursor:pointer;box-shadow:none}
#rec .bar button.sub{background:#fff;color:#1d5fae}
#rec .bar p{flex-basis:100%;font-size:15px}
#rec .doc{max-width:760px;margin:0 auto;background:#fff;border:1px solid #b9c2cb;padding:24px 26px}
#rec h2{font-size:22px;font-weight:700}#rec h3{font-size:18px;font-weight:700;margin-top:20px;padding-bottom:3px;border-bottom:2px solid #1d5fae}
#rec .who{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:10px}
#rec .who input{font:inherit;flex:1 1 220px;min-width:0;padding:6px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222}
#rec ol{padding-left:1.5em;margin-top:6px}#rec li{margin-top:6px;white-space:pre-wrap}#rec li span{display:block}
#rec .ask{margin-top:10px;font-weight:700}#rec textarea{display:block;width:100%;margin-top:4px;font:inherit;font-weight:400;padding:8px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222;min-height:84px;resize:vertical}
#rec .copy{display:none;white-space:pre-wrap;border:1px solid #7c8894;min-height:84px;padding:8px 10px;margin-top:4px}
@media print{body>*:not(#rec){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}#rec{position:static;overflow:visible;padding:0;background:#fff}#rec .bar{display:none}#rec .doc{border:0;max-width:none;padding:0}#rec textarea{display:none}#rec .copy{display:block}#rec li,#rec .ask{break-inside:avoid}}`;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "", cls = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
export const plain = (t: string): string => t.replace(/\*\*|\u2060/g, "");
const two = (n: number): string => String(n).padStart(2, "0");
const stamp = (d: Date): string => `${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
const lines = (it: Item): string[] => [`自分の答え：${it.mine}`, ...(it.right ? [`正しい答え：${it.right}`] : []), ...(it.again ? [it.again === true ? "もう一度といて、正解した" : it.again] : [])];
/** 組・番号・名前は、記録を開きなおしても入れ直さずにすむように、画面を閉じるまで覚えておく */
let owner = "";

/** 1枚の画像にする。先に高さをはかり、そのあと同じ手順で描く */
function paint(game: string, when: string, nick: string, parts: Part[]): HTMLCanvasElement {
  const W = 1000, M = 56, c = document.createElement("canvas"), g = c.getContext("2d")!, family = getComputedStyle(document.body).fontFamily;
  const run = (draw: boolean): number => {
    let y = M;
    const put = (t: string, size: number, bold: boolean, x = M, gap = 0, color = "#222"): void => {
      y += gap;
      g.font = `${bold ? 700 : 400} ${size}px ${family}`;
      g.fillStyle = color;
      for (const raw of t.split("\n")) {
        let line = "";
        const flush = (): void => { if (draw) g.fillText(line, x, y + size); y += size * 1.55; line = ""; };
        for (const ch of raw) { if (g.measureText(line + ch).width > W - M - x) flush(); line += ch; }
        flush();
      }
    };
    put(`学習の記録　${game}`, 34, true);
    put(`組・番号・名前：${owner || "（未記入）"}`, 24, false, M, 6);
    put(`${nick ? `ゲームでの名前：${nick}　　` : ""}${when}`, 20, false, M, 0, "#555");
    for (const p of parts) {
      put(p.title, 27, true, M, 26, "#1d5fae");
      if (draw) { g.fillStyle = "#1d5fae"; g.fillRect(M, y - 2, W - M * 2, 3); }
      put(p.score, 21, false, M, 8);
      if (p.items.length) put("まちがえた問題と、最初の答え", 21, true, M, 8);
      p.items.forEach((it, i) => { put(`${i + 1}. ${it.q}`, 21, false, M + 8, 6); lines(it).forEach((t) => put(t, 20, false, M + 40, 0, "#444")); });
      if (p.ask) { put(p.ask, 21, true, M, 14); put(p.text || "（まだ書いていない）", 22, false, M + 16, 4, p.text ? "#222" : "#777"); }
    }
    return y + M;
  };
  c.width = W; c.height = 10;
  const H = Math.ceil(run(false));
  c.height = H;
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  run(true);
  return c;
}

export function openRecord(game: string, nick: string, parts: Part[], onClose?: () => void, quitText = "ゲームにもどる"): void {
  document.querySelector("#rec")?.remove();
  if (!document.querySelector("#rec-css")) { const s = el("style", CSS); s.id = "rec-css"; document.head.append(s); }
  const back = document.activeElement as HTMLElement | null, when = stamp(new Date());
  const root = el("div"); root.id = "rec"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "学習の記録");
  // ゲーム側のキー操作に、この画面での入力が伝わらないようにする
  for (const k of ["keydown", "keyup", "pointerdown"]) root.addEventListener(k, (e) => { e.stopPropagation(); if ((e as KeyboardEvent).key === "Escape") close(); });
  const close = (): void => { root.remove(); onClose?.(); back?.focus({ preventScroll: true }); };
  const bar = el("div", "", "bar"), note = el("p"); note.setAttribute("aria-live", "polite");
  const shot = el("button", "画像で保存"), print = el("button", "印刷する", "sub"), quit = el("button", quitText, "sub");
  note.textContent = "組・番号・名前を入れて、画像か印刷で提出しよう。この記録は、どこにも送られません。";
  shot.onclick = () => paint(game, when, nick, parts).toBlob((b) => {
    if (!b) { note.textContent = "画像を作れませんでした。「印刷する」を使ってください。"; return; }
    const a = el("a"), url = URL.createObjectURL(b);
    a.href = url; a.download = `学習の記録_${game}_${when.replace(/\D/g, "")}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    note.textContent = "画像を作りました。「ダウンロード」のフォルダを見てください。見つからないときは「印刷する」か、画面の写真で提出できます。";
  });
  print.onclick = () => window.print();
  quit.onclick = close;
  bar.append(shot, print, quit, note);
  const doc = el("div", "", "doc"), who = el("div", "", "who"), lab = el("label", "組・番号・名前"), inp = el("input");
  inp.id = "rec-who"; inp.maxLength = 30; inp.autocomplete = "off"; inp.placeholder = "例 1年2組3番 情報花子"; inp.value = owner; lab.htmlFor = inp.id;
  inp.oninput = () => { owner = inp.value; };
  who.append(lab, inp);
  doc.append(el("h2", `学習の記録　${game}`), who, el("p", `${nick ? `ゲームでの名前：${nick}　　` : ""}${when}`));
  parts.forEach((p, i) => {
    doc.append(el("h3", p.title), el("p", p.score));
    if (p.items.length) {
      const ol = el("ol");
      for (const it of p.items) { const li = el("li", it.q); li.append(...lines(it).map((t) => el("span", t))); ol.append(li); }
      doc.append(el("p", "まちがえた問題と、最初の答え"), ol);
    }
    if (!p.ask) return;
    const l = el("label", p.ask, "ask"), t = el("textarea"), copy = el("div", p.text, "copy");
    l.style.display = "block"; t.id = `rec-t${i}`; l.htmlFor = t.id; t.maxLength = 300; t.value = p.text;
    t.oninput = () => { p.text = t.value; copy.textContent = t.value; };
    doc.append(l, t, copy);
  });
  root.append(bar, doc);
  document.body.append(root);
  inp.focus({ preventScroll: true });
}
