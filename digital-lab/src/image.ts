import { hogan } from "../../digital-adventure/src/chars.ts";
import { h } from "../../shared/lab/lab.ts";
import { guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { tryBox } from "./try.ts";
import { keep, log, size } from "./units.ts";

const W = 512, H = 384;
type Source = "harbor" | "figure" | "own";

/** 元の絵。港の夕方（色がなめらかに変わる）と、図（同じ色が広く続く） */
function paint(kind: Source, own?: ImageBitmap): HTMLCanvasElement {
  const c = h("canvas", { width: W, height: H }), g = c.getContext("2d")!;
  if (kind === "own" && own) {
    const s = Math.max(W / own.width, H / own.height), w = own.width * s, t = own.height * s;
    g.drawImage(own, (W - w) / 2, (H - t) / 2, w, t);
    return c;
  }
  if (kind === "figure") {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#1d5fae"; g.fillRect(0, 0, W, 86);
    g.fillStyle = "#fff"; g.font = "700 44px 'BIZ UDPGothic','Hiragino Sans',Meiryo,sans-serif"; g.textBaseline = "middle"; g.fillText("文化祭 会場案内", 28, 45);
    [["#e4572e", 40, 130, 190, 90], ["#ffc93c", 260, 130, 210, 90], ["#2a9d6f", 40, 250, 290, 90], ["#7b5ea7", 360, 250, 110, 90]].forEach(([f, x, y, w, t]) => { g.fillStyle = f as string; g.fillRect(x as number, y as number, w as number, t as number); });
    g.fillStyle = "#1b2233"; g.font = "700 30px 'BIZ UDPGothic','Hiragino Sans',Meiryo,sans-serif";
    g.fillText("体育館", 90, 176); g.fillText("中庭", 334, 176); g.fillStyle = "#fff"; g.fillText("教室 1〜6", 118, 296); g.fillText("受付", 384, 296);
    return c;
  }
  const sky = g.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, "#27477f"); sky.addColorStop(.45, "#c46a8b"); sky.addColorStop(.8, "#ffab5e"); sky.addColorStop(1, "#ffe3a0");
  g.fillStyle = sky; g.fillRect(0, 0, W, 250);
  const sun = g.createRadialGradient(330, 215, 4, 330, 215, 95);
  sun.addColorStop(0, "#fffbe0"); sun.addColorStop(.3, "#fff0a8"); sun.addColorStop(1, "#ffd27000");
  g.fillStyle = sun; g.fillRect(200, 100, 260, 150);
  const sea = g.createLinearGradient(0, 250, 0, H);
  sea.addColorStop(0, "#e09a72"); sea.addColorStop(.35, "#5f6d96"); sea.addColorStop(1, "#16305a");
  g.fillStyle = sea; g.fillRect(0, 250, W, H - 250);
  for (let i = 0; i < 70; i++) { const y = 254 + (i * 37) % 126, x = 330 + Math.sin(i * 9.1) * (18 + (y - 250) * .9); g.fillStyle = `rgba(255,226,160,${.75 - (y - 250) / 210})`; g.fillRect(x - 12, y, 14 + (i % 5) * 5, 2); }
  g.fillStyle = "#3b3f63"; g.beginPath(); g.moveTo(0, 250); g.lineTo(0, 205); g.quadraticCurveTo(70, 165, 150, 215); g.lineTo(200, 250); g.fill();
  g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(78, 192); g.lineTo(84, 96); g.lineTo(110, 96); g.lineTo(116, 192); g.fill();
  g.fillStyle = "#d8362f"; g.fillRect(82, 118, 30, 16); g.fillRect(80, 154, 34, 16); g.beginPath(); g.moveTo(80, 80); g.lineTo(97, 62); g.lineTo(114, 80); g.fill();
  g.fillStyle = "#ffe98a"; g.fillRect(86, 80, 22, 16);
  g.fillStyle = "#7a2f2a"; g.beginPath(); g.moveTo(360, 300); g.lineTo(476, 300); g.lineTo(456, 330); g.lineTo(378, 330); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(414, 292); g.lineTo(414, 196); g.lineTo(468, 292); g.fill();
  g.fillStyle = "#ffd049"; g.beginPath(); g.moveTo(406, 292); g.lineTo(406, 214); g.lineTo(372, 292); g.fill();
  return c;
}

export function imageLab(): HTMLElement {
  let kind: Source = "harbor", own: ImageBitmap | undefined, cols = 64, bits = 8;
  const on = [true, true, true];
  const teacher = guide(SCENE, hogan, "ホーガン先生", "絵を数字にする（標本化・量子化）", "絵をます目に区切って、1ますに1つずつ色を記録します。このますが画素です。細かさを変えてみましょう。", "happy");
  const small = h("canvas"), view = h("canvas", { width: W, height: H, class: "view", role: "img", "aria-label": "デジタル化した絵" });
  const calc = h("p", { class: "calc" }), note = h("p", { class: "sub", "aria-live": "polite" });
  const widths = [8, 16, 32, 64, 128, 256, 512];
  const vCols = h("b"), vBits = h("b"), vQ = h("b");
  const files = h("table"), jpg = h("img", { class: "view", alt: "JPEGで保存した絵" }), png = h("img", { class: "view", alt: "PNGで保存した絵" });
  let quality = 10, ticket = 0;
  const raw = (): number => cols * (cols * 3 / 4) * 3 * bits / 8;

  const draw = (): void => {
    const rows = cols * 3 / 4, src = paint(kind, own);
    small.width = cols; small.height = rows;
    const g = small.getContext("2d", { willReadFrequently: true })!;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, cols, rows);
    const d = g.getImageData(0, 0, cols, rows), max = 2 ** bits - 1;
    for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = on[i % 4] ? Math.round(Math.round(d.data[i] / 255 * max) / max * 255) : 0;
    g.putImageData(d, 0, 0);
    const v = view.getContext("2d")!; v.imageSmoothingEnabled = false; v.drawImage(small, 0, 0, W, H);
    vCols.textContent = `${cols} × ${rows}`; vBits.textContent = `${bits}ビット（${2 ** bits}段階）`; vQ.textContent = String(quality);
    calc.replaceChildren(`画素の数 ${cols}×${rows} × 色 3 × ${bits}ビット ÷ 8 ＝ `, h("b", {}, size(raw())));
    void compress();
  };
  const blob = (type: string, q?: number): Promise<Blob | null> => new Promise((r) => full.toBlob(r, type, q));
  const full = h("canvas", { width: W, height: H });
  const urls: string[] = [];
  const compress = async (): Promise<void> => {
    const my = ++ticket;
    full.getContext("2d")!.drawImage(paint(kind, own), 0, 0);
    const [a, b] = await Promise.all([blob("image/png"), blob("image/jpeg", quality / 100)]);
    if (my !== ticket || !a || !b) return;
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    urls.push(URL.createObjectURL(a), URL.createObjectURL(b));
    png.src = urls[0]; jpg.src = urls[1];
    const before = W * H * 3, row = (n: string, s: number, back: string): HTMLElement => h("tr", {}, h("th", {}, n), h("td", {}, size(s)), h("td", {}, h("div", { class: "share" }, h("i", { style: `width:${s / before * 100}%` }), `${(s / before * 100).toFixed(1)}%`)), h("td", {}, back));
    files.replaceChildren(h("thead", {}, h("tr", {}, h("th", {}, "保存のしかた"), h("th", {}, "データ量"), h("th", {}, "圧縮率（後÷前）"), h("th", {}, "元に戻るか"))),
      h("tbody", {}, row("圧縮しない", before, "そのまま"), row("PNG（可逆圧縮）", a.size, "完全に戻る"), row(`JPEG（非可逆圧縮、画質${quality}）`, b.size, "戻らない")));
  };
  const srcButtons = ([["harbor", "港の夕方"], ["figure", "会場案内の図"]] as const).map(([k, t]) => h("button", { class: "btn", "aria-pressed": String(k === kind), onclick: () => choose(k) }, t));
  const file = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async () => {
    const f = file.files?.[0]; file.value = "";
    if (!f) return;
    try { own = await createImageBitmap(f); choose("own"); note.textContent = "自分の画像を開きました。画像はどこにも送られません。"; } catch { note.textContent = "この画像は開けませんでした。PNGかJPEGを選んでください。"; }
  } });
  const choose = (k: Source): void => { kind = k; srcButtons.forEach((b, i) => b.setAttribute("aria-pressed", String((["harbor", "figure"] as Source[])[i] === k))); draw(); };
  const rCols = h("input", { type: "range", id: "cols", min: 0, max: widths.length - 1, value: widths.indexOf(cols), oninput: () => { cols = widths[Number(rCols.value)]; draw(); if (cols <= 16) teacher.say("ずいぶん大きなますですね。何の絵か、まだ分かりますか。", "think"); else if (cols >= 256) teacher.say("なめらかになりました！ でも、データ量も見てください。", "surprise"); } });
  const rBits = h("input", { type: "range", id: "bits", min: 1, max: 8, value: bits, oninput: () => { bits = Number(rBits.value); draw(); if (bits <= 3) teacher.say(`1色が${2 ** bits}段階しかありません。空のなめらかな所を、よく見てください。`, "think"); } });
  const rQ = h("input", { type: "range", id: "quality", min: 0, max: 100, step: 5, value: quality, oninput: () => { quality = Number(rQ.value); vQ.textContent = String(quality); void compress(); } });
  const colors = ["赤 R", "緑 G", "青 B"].map((t, i) => h("button", { class: `btn rgb${i}`, "aria-pressed": "true", onclick: () => { on[i] = !on[i]; colors[i].setAttribute("aria-pressed", String(on[i])); draw(); } }, t));
  draw();
  document.addEventListener("unit", draw);
  return h("div", {}, teacher.el,
    h("div", { class: "cols", style: "margin-bottom:22px" }, h("div", { class: "frame" }, view), h("div", {},
      h("div", { class: "picks" }, ...srcButtons, h("button", { class: "btn", onclick: () => file.click() }, "自分の画像"), file),
      h("label", { class: "slide", for: "cols" }, "画素の数（解像度）", vCols), rCols,
      h("label", { class: "slide", for: "bits" }, "1色あたりの細かさ（階調）", vBits), rBits,
      h("div", { class: "row", style: "margin-top:12px", role: "group", "aria-label": "光の三原色" }, h("span", {}, "光らせる色"), ...colors),
      calc,
      h("button", { class: "btn main", onclick: () => { note.textContent = keep(log.image, `${cols}×${cols * 3 / 4}画素、各色${bits}ビット：${size(raw())}`); } }, "この条件を記録する"), note)),
    tryBox("灯台だと分かる、いちばん少ない画素の数は？", "空の色に段が見え始めるのは、何ビットから？", "赤と緑だけ光らせると、白い帆は何色になる？"),
    h("div", { class: "panel" }, h("h2", {}, "保存のしかたで比べる（圧縮）"),
      h("p", {}, "同じ絵を512×384画素、各色8ビットのまま、2つの方法で圧縮します。"),
      h("label", { class: "slide half", for: "quality" }, "JPEGの画質", vQ), h("div", { class: "half", style: "margin-bottom:16px" }, rQ),
      h("div", { class: "cols" }, h("figure", {}, h("div", { class: "frame" }, png), h("figcaption", {}, "PNG（可逆圧縮）")), h("figure", {}, h("div", { class: "frame" }, jpg), h("figcaption", {}, "JPEG（非可逆圧縮）"))),
      h("div", { class: "scroll" }, files)),
    tryBox("JPEGの画質を上げ下げして、データ量と見た目がどう変わるか調べよう。", "「会場案内の図」では、文字のまわりもよく見よう。"));
}
