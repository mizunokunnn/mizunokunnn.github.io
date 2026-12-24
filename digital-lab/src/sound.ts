import { metro } from "../../digital-adventure/src/chars.ts";
import { h } from "../../shared/lab/lab.ts";
import { guide } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { tryBox } from "./try.ts";
import { keep, log, size } from "./units.ts";

const BASE = 44100, SEC = 3;
let base: Float32Array | undefined;
/** 元の音。倍音の多い、短いふし（この教材のために作ったもの） */
function melody(): Float32Array {
  if (base) return base;
  const out = new Float32Array(BASE * SEC), notes = [0, 4, 7, 12, 9, 7, 4, 2, 7, 4, 2, 0];
  notes.forEach((n, i) => {
    const f = 392 * 2 ** (n / 12), from = Math.floor(i * BASE * SEC / notes.length), len = Math.floor(BASE * (i === notes.length - 1 ? .25 : .34));
    for (let t = 0; t < len && from + t < out.length; t++) {
      const s = t / BASE, env = Math.min(1, s * 160) * Math.exp(-s * 7);
      let v = 0;
      for (let k = 1; k <= 24 && f * k < 18000; k++) v += Math.sin(2 * Math.PI * f * k * s) / k ** .9;
      out[from + t] += v * env * .22;
    }
  });
  const top = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return (base = out.map((v) => v / top * .9));
}
/** 標本化の前に、その周波数では表せない高い音を取り除く（本物の録音機と同じ） */
function lowpass(x: Float32Array, cut: number): Float32Array {
  const n = 40, w = cut / BASE, k = Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i - n; return (t ? Math.sin(2 * Math.PI * w * t) / (Math.PI * t) : 2 * w) * (.54 + .46 * Math.cos(Math.PI * t / n)); });
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { let s = 0; for (let j = -n; j <= n; j++) s += (x[i + j] ?? 0) * k[j + n]; y[i] = s; }
  return y;
}
export interface Digital { points: Float32Array; smooth: Float32Array; rate: number }
export function digitize(rate: number, bits: number): Digital {
  const src = rate >= BASE ? melody() : lowpass(melody(), rate * .45), L = 2 ** bits - 1, points = new Float32Array(Math.floor(rate * SEC));
  for (let i = 0; i < points.length; i++) {
    const p = i * BASE / rate, a = Math.floor(p), v = (src[a] ?? 0) + ((src[a + 1] ?? 0) - (src[a] ?? 0)) * (p - a);
    points[i] = Math.round((Math.max(-1, Math.min(1, v)) + 1) / 2 * L) / L * 2 - 1;
  }
  return { points, smooth: src, rate };
}

export function soundLab(): HTMLElement {
  const rates = [2000, 4000, 8000, 11025, 22050, 44100], depth = [1, 2, 3, 4, 8, 16];
  let rate = 8000, bits = 4, ctx: AudioContext | undefined, playing: AudioBufferSourceNode | undefined;
  const teacher = guide(SCENE, metro, "メトロさん", "音を数字にする（標本化・量子化）", "カチ、コチ。決まった間かくで波の高さを読み、近い段の数にします。鳴らして、耳で比べてください。", "happy");
  const cv = h("canvas", { width: 1080, height: 300, class: "wave", role: "img", "aria-label": "波形。なめらかな線が元の音、点が記録した値" });
  const vR = h("b"), vB = h("b"), calc = h("p", { class: "calc" }), note = h("p", { class: "sub", "aria-live": "polite" });
  const bytes = (): number => rate * bits * SEC / 8;
  let now: Digital;
  const draw = (): void => {
    now = digitize(rate, bits);
    const g = cv.getContext("2d")!, w = cv.width, t = cv.height, from = .3, span = .008, y = (v: number): number => t / 2 - v * t * .47;
    g.clearRect(0, 0, w, t);
    if (bits <= 4) { g.strokeStyle = "#ffffff38"; g.lineWidth = 1.5; for (let i = 0; i < 2 ** bits; i++) { const v = i / (2 ** bits - 1) * 2 - 1; g.beginPath(); g.moveTo(0, y(v)); g.lineTo(w, y(v)); g.stroke(); } }
    const src = melody();
    g.strokeStyle = "#ffffff9c"; g.lineWidth = 4; g.beginPath();
    for (let x = 0; x <= w; x++) g.lineTo(x, y(src[Math.round((from + x / w * span) * BASE)]));
    g.stroke();
    g.strokeStyle = "#ffd23f"; g.lineWidth = 4; g.beginPath();
    const a = Math.ceil(from * rate), b = Math.floor((from + span) * rate), px = (i: number): number => (i / rate - from) / span * w;
    for (let i = a; i <= b; i++) g.lineTo(px(i), y(now.points[i]));
    g.stroke(); g.fillStyle = "#ffd23f";
    if (b - a < 200) for (let i = a; i <= b; i++) { g.beginPath(); g.arc(px(i), y(now.points[i]), 8, 0, 7); g.fill(); }
    vR.textContent = `1秒に ${rate.toLocaleString("ja-JP")}回（${rate / 1000} kHz）`; vB.textContent = `${bits}ビット（${(2 ** bits).toLocaleString("ja-JP")}段階）`;
    calc.replaceChildren(`${rate.toLocaleString("ja-JP")}回 × ${bits}ビット × ${SEC}秒 ÷ 8 ＝ `, h("b", {}, size(bytes())), "（モノラル）");
  };
  const play = (d: Digital): void => {
    try {
      ctx ??= new AudioContext(); void ctx.resume(); playing?.stop();
      const buf = ctx.createBuffer(1, BASE * SEC, BASE), out = buf.getChannelData(0);
      for (let i = 0; i < out.length; i++) { const p = i * d.rate / BASE, k = Math.floor(p), u = d.points[k] ?? 0; out[i] = (u + ((d.points[k + 1] ?? u) - u) * (p - k)) * .6; }
      playing = ctx.createBufferSource(); playing.buffer = buf; playing.connect(ctx.destination); playing.start();
      note.textContent = "鳴らしています。聞こえないときは、端末の音量を確かめてください。";
    } catch { note.textContent = "この端末では音を鳴らせません。波の形で比べてください。"; }
  };
  const rR = h("input", { type: "range", id: "rate", min: 0, max: rates.length - 1, value: rates.indexOf(rate), oninput: () => { rate = rates[Number(rR.value)]; draw(); if (rate <= 4000) teacher.say("点と点の間が広いですね。細かい波が、読めていませんよ。", "think"); else if (rate === 44100) teacher.say("CDと同じ細かさです。点がすきまなく並びました。", "happy"); } });
  const rB = h("input", { type: "range", id: "depth", min: 0, max: depth.length - 1, value: depth.indexOf(bits), oninput: () => { bits = depth[Number(rB.value)]; draw(); if (bits <= 3) teacher.say(`高さが${2 ** bits}段しかありません。ざらざらした音になりますよ。`, "surprise"); } });
  draw();
  document.addEventListener("unit", draw);
  return h("div", {}, teacher.el,
    cv, h("p", { class: "sub" }, "白い線が元の音、黄色い点が記録した値です。0.008秒ぶんを拡大しています。"),
    h("div", { class: "panel cols" }, h("div", {},
      h("label", { class: "slide", for: "rate" }, "標本化周波数", vR), rR,
      h("label", { class: "slide", for: "depth" }, "量子化ビット数", vB), rB),
    h("div", {}, h("div", { class: "row" }, h("button", { class: "btn main", onclick: () => play(now) }, "この条件で鳴らす"), h("button", { class: "btn", onclick: () => play(digitize(BASE, 16)) }, "元の音を鳴らす")), calc,
      h("button", { class: "btn", onclick: () => { note.textContent = keep(log.sound, `${rate.toLocaleString("ja-JP")}Hz、${bits}ビット、3秒：${size(bytes())}`); } }, "この条件を記録する"), note)),
    tryBox("周波数だけを下げたときと、ビット数だけを下げたときで、音の変わり方はどう違う？", "元の音と区別がつかない、いちばん小さいデータ量は？"));
}
