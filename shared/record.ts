/** 学習の記録：まちがえた問題と、自分の言葉で書いたふり返りを1枚にまとめ、画像にしてTeamsの課題に添付できるようにする（印刷もできる）。
 *  どのゲームからも使う共通の部品。デジタ島ぐらしだけはビルドがないので、直したら次の命令で js/record.js を作り直す
 *  （white-hacker で）npx esbuild ../shared/record.ts --bundle --format=iife --global-name=RECORD --target=es2022 --charset=utf8 --outfile=../digita-island/js/record.js
 *  外部には何も送らない。この部品は保存もしない（残すかどうかは、使うゲームが決める） */
export interface Item { q: string; mine: string; right?: string; /** もう一度といて正解した。別の問題だったときは、その説明の文 */ again?: boolean | string }
export interface Part {
  title: string; score: string; items: Item[]; ask: string; text: string;
  /** 自分で書いたコード。幅のそろった文字で、そのまま載せる */
  code?: string;
  /** コードの前に出す見出し */
  codeTitle?: string;
  /** 自分で作った図。読みこみが終わったもの */
  image?: HTMLImageElement;
  /** 3観点の評価欄。最初の Part につけると、記録の一番上に出る（shared/grade.ts で作る） */
  sheet?: Sheet;
}
export interface Sheet {
  /** 知識・技能の目安。課題が少なくて出せないときは空 */
  rule: string; judge: () => { mark: "A" | "B" | "C" | ""; facts: string };
  /** 目安の分母になる単元。授業の範囲に合わせて生徒が選ぶ。選んだものは記録にのる */
  units: { name: string; size: number; on: boolean }[]; /** 生徒が自分で範囲を選んだ */ chosen: boolean;
  /** 思考・判断・表現で読んでもらう理由を、この中から生徒が1つ選ぶ。choice が -1 なら、いちばん長い文を出す */
  options: Part[]; choice: number;
  /** 主体的に取り組む態度のふり返り */
  effort: string; ask: string; text: string;
}

/** クラス名はどれも rec- で始める。教材の側の .bar や .sheet などの見た目が、この画面に混ざらないようにするため */
const CSS = `#rec{position:fixed;inset:0;z-index:60;overflow:auto;background:#e9edf1;color:#222;padding:16px 12px 40px;font-size:16px;line-height:1.6;text-align:left;font-weight:400;user-select:text;-webkit-user-select:text}
#rec *{box-sizing:border-box;margin:0}
#rec .rec-bar{max-width:760px;margin:0 auto 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#rec .rec-bar{border:0;padding:0;min-height:0}#rec .rec-bar button{font:inherit;font-weight:700;color:#fff;background:#1d5fae;border:2px solid #1d5fae;border-radius:10px;padding:8px 16px;min-height:44px;cursor:pointer;box-shadow:none}
#rec .rec-bar button.rec-sub{background:#fff;color:#1d5fae}
#rec .rec-bar p{flex-basis:100%;font-size:15px}
#rec .rec-doc{max-width:760px;margin:0 auto;background:#fff;border:1px solid #b9c2cb;padding:24px 26px}
#rec h2{font-size:22px;font-weight:700;white-space:normal}#rec h3{font-size:18px;font-weight:700;margin-top:20px;padding-bottom:3px;border-bottom:2px solid #1d5fae}
#rec .rec-who{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:10px}
#rec .rec-who input{font:inherit;flex:1 1 220px;min-width:0;padding:6px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222}
#rec ol{padding-left:1.5em;margin-top:6px}#rec li{margin-top:6px;white-space:pre-wrap}#rec li span{display:block}
#rec h4{margin-top:10px;font-size:15px;font-weight:700}#rec p{white-space:pre-wrap}
#rec pre{margin-top:4px;padding:8px 12px;border:1px solid #b9c2cb;background:#f5f7f9;color:#222;font:15px/1.6 var(--mono,Consolas,Menlo,"MS Gothic",monospace);white-space:pre-wrap;overflow-wrap:anywhere}
#rec .rec-fig{display:block;max-width:100%;max-height:420px;margin-top:8px}
#rec .rec-sheet{margin-top:14px;padding:4px 16px 14px;border:3px solid #1d5fae}#rec .rec-sheet h3{border:0;padding:0;margin-top:12px}#rec .rec-sheet .rec-mark{float:right;margin:10px 0 0 14px;padding:2px 14px;border:2px solid #1d5fae;font-weight:700}#rec .rec-sheet .rec-mark b{font-size:26px}
#rec .rec-range{clear:both;border:0;padding:6px 0;min-width:0}#rec .rec-range label{display:inline-flex;gap:6px;align-items:center;min-height:36px;margin-right:16px}#rec .rec-range input{width:20px;height:20px;accent-color:#1d5fae}
#rec .rec-sheet .rec-small{font-size:14px;color:#555}#rec select{font:inherit;display:block;width:100%;min-height:44px;margin:4px 0 6px;padding:6px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222}#rec .rec-sheet .rec-read{margin-top:4px;padding-left:12px;border-left:5px solid #8fa3b5}
#rec .rec-ask{margin-top:10px;font-weight:700}#rec textarea{display:block;width:100%;margin-top:4px;font:inherit;font-weight:400;padding:8px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222;min-height:84px;resize:vertical}
#rec .rec-copy{display:none;white-space:pre-wrap;border:1px solid #7c8894;min-height:84px;padding:8px 10px;margin-top:4px}
@media print{body>*:not(#rec){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}#rec{position:static;overflow:visible;padding:0;background:#fff}#rec .rec-bar,#rec .rec-range,#rec select,#rec .rec-pick{display:none!important}#rec .rec-sheet{break-inside:avoid}#rec .rec-doc{border:0;max-width:none;padding:0}#rec textarea{display:none}#rec .rec-copy{display:block}#rec li,#rec .rec-ask,#rec .rec-fig{break-inside:avoid}#rec h3,#rec h4{break-after:avoid}}`;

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
/** 評価欄にのせる理由。まだ1つも書いていなければ undefined */
const best = (s: Sheet): Part | undefined => {
  const chosen = s.options[s.choice];
  if (chosen?.text.trim()) return chosen;
  return s.options.filter((p) => p.text.trim()).sort((a, b) => b.text.trim().length - a.text.trim().length)[0];
};
const NAMES = ["知識・技能", "思考・判断・表現", "主体的に取り組む態度"];
const markText = (s: Sheet): string => { const { mark } = s.judge(); return mark ? `目安 ${mark}` : "目安なし"; };
const NOTHING = "（理由がまだ書かれていない）";
/** 組・番号・名前は、記録を開きなおしても入れ直さずにすむように、画面を閉じるまで覚えておく */
let owner = "";

/** 1枚の画像にする。先に高さをはかり、そのあと同じ手順で描く */
function paint(game: string, when: string, nick: string, parts: Part[]): HTMLCanvasElement {
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace";
  const W = 1000, M = 56, c = document.createElement("canvas"), g = c.getContext("2d")!, family = getComputedStyle(document.body).fontFamily;
  const run = (draw: boolean): number => {
    let y = M;
    const put = (t: string, size: number, bold: boolean, x = M, gap = 0, color = "#222", face = family): void => {
      y += gap;
      g.font = `${bold ? 700 : 400} ${size}px ${face}`;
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
    const sheet = parts[0]?.sheet;
    if (sheet) {
      const top = (y += 18), x = M + 20, good = best(sheet);
      const name = (t: string): void => put(t, 23, true, x, 14, "#1d5fae");
      name(`${NAMES[0]}　　${markText(sheet)}`);
      put(sheet.judge().facts, 21, false, x);
      put(`目安の決め方：${sheet.rule}`, 16, false, x, 2, "#555");
      name(NAMES[1]!);
      if (good) { put(`${good.title}　${good.score}`, 19, false, x, 0, "#555"); put(good.ask, 20, true, x); }
      put(good?.text ?? NOTHING, 22, false, x + 16, 2, good ? "#222" : "#777");
      name(NAMES[2]!);
      put(sheet.effort, 19, false, x, 0, "#555");
      put(sheet.ask, 20, true, x);
      put(sheet.text || "（まだ書いていない）", 22, false, x + 16, 2, sheet.text ? "#222" : "#777");
      y += 14;
      if (draw) { g.strokeStyle = "#1d5fae"; g.lineWidth = 4; g.strokeRect(M, top, W - M * 2, y - top); }
    }
    for (const p of parts) {
      if (p.sheet) continue;
      put(p.title, 27, true, M, 26, "#1d5fae");
      if (draw) { g.fillStyle = "#1d5fae"; g.fillRect(M, y - 2, W - M * 2, 3); }
      put(p.score, 21, false, M, 8);
      if (p.items.length) put("まちがえた問題と、最初の答え", 21, true, M, 8);
      p.items.forEach((it, i) => { put(`${i + 1}. ${it.q}`, 21, false, M + 8, 6); lines(it).forEach((t) => put(t, 20, false, M + 40, 0, "#444")); });
      if (p.image) {
        const s = Math.min(1, (W - M * 2) / p.image.naturalWidth, 460 / p.image.naturalHeight);
        if (draw) g.drawImage(p.image, M, y + 10, p.image.naturalWidth * s, p.image.naturalHeight * s);
        y += p.image.naturalHeight * s + 14;
      }
      if (p.code) {
        put(p.codeTitle ?? "書いたコード", 21, true, M, 8);
        y += 6;
        const top = y;
        put(p.code, 20, false, M + 18, 0, "#222", mono);
        if (draw) { g.fillStyle = "#8fa3b5"; g.fillRect(M, top, 5, y - top); }
      }
      if (p.ask) { put(p.ask, 21, true, M, 14); put(p.text || "（まだ書いていない）", 22, false, M + 16, 4, p.text ? "#222" : "#777"); }
    }
    return y + M;
  };
  c.width = W; c.height = 10;
  const H = Math.ceil(run(false));
  // 縦に長すぎる画像はブラウザが作れないので、全体を縮める
  const fit = Math.min(1, 16000 / H);
  c.width = Math.round(W * fit); c.height = Math.round(H * fit);
  g.scale(fit, fit);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  run(true);
  return c;
}

/** 画面に出す評価欄。refresh は、下の理由を書き直したときに呼ぶ */
function sheetBox(s: Sheet): { box: HTMLElement; refresh: () => void } {
  const box = el("div", "", "rec-sheet"), mark = el("p", "", "rec-mark"), pick = el("select"), read = el("div", "", "rec-read");
  const small = (t: string): HTMLElement => el("p", t, "rec-small");
  const facts = el("p"), range = el("fieldset", "", "rec-range");
  const judge = (): void => {
    const now = s.judge();
    mark.replaceChildren(...(now.mark ? ["目安 ", el("b", now.mark)] : [markText(s)]));
    facts.textContent = now.facts;
  };
  range.append(el("legend", "授業でやった範囲を選ぼう"), ...s.units.map((u) => {
    const l = el("label"), c = el("input");
    c.type = "checkbox"; c.checked = u.on;
    c.onchange = () => { u.on = c.checked; s.chosen = true; judge(); };
    l.append(c, `${u.name}（${u.size}）`);
    return l;
  }));
  judge();
  const label = el("label", "先生に読んでもらう理由を1つ選ぼう", "rec-pick"), area = el("textarea"), copy = el("div", s.text, "rec-copy"), ask = el("label", s.ask, "rec-ask");
  pick.id = "rec-pick"; label.htmlFor = pick.id; label.style.display = "block";
  pick.append(new Option("選ばない（いちばん長い文が入る）", "-1"), ...s.options.map((p, i) => new Option(p.title, String(i))));
  const refresh = (): void => {
    s.options.forEach((p, i) => { const o = pick.options[i + 1]!; o.disabled = !p.text.trim(); o.textContent = p.title + (o.disabled ? "（まだ書いていない）" : ""); });
    if (!s.options[s.choice]?.text.trim()) s.choice = -1;
    pick.value = String(s.choice);
    const good = best(s);
    read.replaceChildren(...(good ? [small(`${good.title}　${good.score}`), el("p", good.ask, "rec-ask"), el("p", good.text)] : [el("p", NOTHING)]));
  };
  pick.onchange = () => { s.choice = Number(pick.value); refresh(); };
  area.id = "rec-reflect"; ask.htmlFor = area.id; ask.style.display = "block"; area.maxLength = 300; area.value = s.text;
  area.oninput = () => { s.text = copy.textContent = area.value; };
  box.append(mark, el("h3", NAMES[0]), range, facts, small(`目安の決め方：${s.rule}`), el("h3", NAMES[1]), label, pick, read, el("h3", NAMES[2]), small(s.effort), ask, area, copy);
  refresh();
  return { box, refresh };
}

export function openRecord(game: string, nick: string, parts: Part[], onClose?: () => void, quitText = "ゲームにもどる"): void {
  document.querySelector("#rec")?.remove();
  if (!document.querySelector("#rec-css")) { const s = el("style", CSS); s.id = "rec-css"; document.head.append(s); }
  const back = document.activeElement as HTMLElement | null, when = stamp(new Date());
  const root = el("div"); root.id = "rec"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "学習の記録");
  // ゲーム側のキー操作に、この画面での入力が伝わらないようにする
  for (const k of ["keydown", "keyup", "pointerdown"]) root.addEventListener(k, (e) => { e.stopPropagation(); if ((e as KeyboardEvent).key === "Escape") close(); });
  const close = (): void => { root.remove(); onClose?.(); back?.focus({ preventScroll: true }); };
  const bar = el("div", "", "rec-bar"), note = el("p"); note.setAttribute("aria-live", "polite");
  const shot = el("button", "画像で保存"), print = el("button", "印刷する", "rec-sub"), quit = el("button", quitText, "rec-sub");
  note.textContent = "組・番号・名前を入れて「画像で保存」を押し、できた画像をTeamsの課題に添付して提出しよう。この画面からは、どこにも送られません。";
  shot.onclick = () => paint(game, when, nick, parts).toBlob((b) => {
    if (!b) { note.textContent = "画像を作れませんでした。「印刷する」を使ってください。"; return; }
    const a = el("a"), url = URL.createObjectURL(b);
    a.href = url; a.download = `学習の記録_${game}_${when.replace(/\D/g, "")}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    note.textContent = "画像を作りました。「ダウンロード」のフォルダを見てください。Teamsの課題に添付して提出しよう。見つからないときは「印刷する」か、画面の写真で提出できます。";
  });
  print.onclick = () => window.print();
  quit.onclick = close;
  bar.append(shot, print, quit, note);
  const doc = el("div", "", "rec-doc"), who = el("div", "", "rec-who"), lab = el("label", "組・番号・名前"), inp = el("input");
  inp.id = "rec-who"; inp.maxLength = 30; inp.autocomplete = "off"; inp.placeholder = "例 1年2組3番 情報花子"; inp.value = owner; lab.htmlFor = inp.id;
  inp.oninput = () => { owner = inp.value; };
  who.append(lab, inp);
  doc.append(el("h2", `学習の記録　${game}`), who, el("p", `${nick ? `ゲームでの名前：${nick}　　` : ""}${when}`));
  const top = parts[0]?.sheet && sheetBox(parts[0].sheet);
  if (top) doc.append(top.box);
  parts.forEach((p, i) => {
    if (p.sheet) return;
    doc.append(el("h3", p.title), el("p", p.score));
    if (p.items.length) {
      const ol = el("ol");
      for (const it of p.items) { const li = el("li", it.q); li.append(...lines(it).map((t) => el("span", t))); ol.append(li); }
      doc.append(el("p", "まちがえた問題と、最初の答え"), ol);
    }
    if (p.image) { p.image.className = "rec-fig"; doc.append(p.image); }
    if (p.code) doc.append(el("h4", p.codeTitle ?? "書いたコード"), el("pre", p.code));
    if (!p.ask) return;
    const l = el("label", p.ask, "rec-ask"), t = el("textarea"), copy = el("div", p.text, "rec-copy");
    l.style.display = "block"; t.id = `rec-t${i}`; l.htmlFor = t.id; t.maxLength = 300; t.value = p.text;
    t.oninput = () => { p.text = t.value; copy.textContent = t.value; top?.refresh(); };
    doc.append(l, t, copy);
  });
  root.append(bar, doc);
  document.body.append(root);
  inp.focus({ preventScroll: true });
}
