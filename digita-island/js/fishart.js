// 図鑑と釣りの画面で使う、生き物の絵（横100×縦60の枠に描く。まん中は 50, 30）
// ふつうの魚の形ではない生き物は、ここに1つずつ描く。ここにない魚は、FISH_ART.fish の形になる
{
const TAU = Math.PI * 2, DARK = "#3b3226";
function pen(g, color) {
  const p = {
    fill(c) { g.fillStyle = c || color; return p; },
    oval(x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); return p; },
    poly(...pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); return p; },
    // 曲がった線（始まり、曲げる点、終わり）
    line(w, c, ...pts) {
      g.strokeStyle = c || color; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i += 2) pts[i + 1] ? g.quadraticCurveTo(...pts[i], ...pts[i + 1]) : g.lineTo(...pts[i]);
      g.stroke(); return p;
    },
    eye(x, y, r = 2.6) { return p.fill("#fff").oval(x, y, r, r).fill("#222").oval(x, y, r * 0.55, r * 0.55).fill(); },
    shine(x, y, rx, ry, rot) { return p.fill("rgba(255,255,255,.35)").oval(x, y, rx, ry, rot).fill(); },
    shade(x, y, rx, ry, rot) { return p.fill("rgba(0,0,0,.16)").oval(x, y, rx, ry, rot).fill(); }
  };
  return p.fill();
}
const LINE = "rgba(0,0,0,.28)";
const squid = (p, arms) => {
  p.poly([10, 30], [26, 13], [30, 30], [26, 47]).oval(38, 30, 22, 9);
  for (let i = 0; i < arms; i++) { const y = 23 + i * 14 / (arms - 1); p.line(2.6, null, [58, y], [72, y + (i % 2 ? 5 : -5)], [84, y + (y - 30) * 0.5]); }
  p.line(1.8, null, [58, 28], [78, 14], [94, 20]).line(1.8, null, [58, 32], [78, 46], [94, 40]).shine(34, 26, 14, 2.5).eye(56, 26, 3).eye(56, 34, 3);
};
const lobster = (p, big) => {
  for (let i = 0; i < 4; i++) p.line(2, null, [38 + i * 7, 36], [36 + i * 7, 46], [32 + i * 7, 51]);
  p.oval(34, 30, 17, 9.5); [52, 61, 69].forEach((x, i) => p.oval(x, 31 + i * 1.5, 8 - i, 8.5 - i));
  p.poly([72, 32], [90, 24], [86, 36], [90, 47]).line(1.6, null, [20, 26], [8, 8], [44, 6]).line(1.6, null, [20, 28], [2, 18], [20, 4]);
  if (big) p.line(3.5, null, [26, 24], [18, 14], [10, 18]).line(3.5, null, [26, 36], [16, 46], [8, 42]);
  p.line(1.2, LINE, [47, 23], [50, 31], [47, 39]).line(1.2, LINE, [57, 25], [60, 32], [57, 39]).shine(32, 25, 9, 2).eye(24, 27);
};
const octopus = p => {
  [[34, 14, 48], [41, 30, 55], [47, 44, 56], [53, 56, 56], [59, 70, 55], [66, 86, 48]].forEach(([x, x2, y2], i) => p.line(6, null, [x, 38], [(x + x2) / 2 + (i < 3 ? -6 : 6), 52], [x2, y2 - 3]));
  p.oval(50, 24, 18, 17).shine(43, 14, 6, 4, -0.5).eye(43, 30, 3.2).eye(57, 30, 3.2).fill(DARK).oval(50, 37, 2.4, 2);
};
const ridged = (p, x0) => { for (let i = -3; i <= 3; i++) p.line(1.2, LINE, [50, x0], [50 + i * 7, 30], [50 + i * 9.5, 18 + Math.abs(i) * 2.5]); };
// 細長い魚（くねっとした体）
const long = (p, w, fin) => { if (fin) p.line(w + 5, fin, [14, 30], [32, 12], [50, 30], [68, 48], [86, 28]); p.line(w, null, [14, 30], [32, 12], [50, 30], [68, 48], [86, 28]).line(w * 0.25, "rgba(255,255,255,.35)", [16, 28], [32, 11], [50, 28]).eye(16, 29, w * 0.28); };

const DRAW = {
  クラゲ: p => { for (let i = -2; i <= 2; i++) p.line(2.6, null, [50 + i * 8, 28], [55 + i * 8, 40], [50 + i * 8, 54]); p.oval(50, 22, 24, 16).shine(42, 14, 8, 4, -0.3).eye(43, 25).eye(57, 25); },
  イカ: p => squid(p, 5),
  ダイオウイカ: p => { squid(p, 8); p.shade(38, 34, 18, 3); },
  エビ: p => lobster(p),
  イセエビ: p => lobster(p, true),
  カニ: p => {
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) p.line(3, null, [50 + s * 16, 36 + i * 2], [50 + s * (30 + i), 34 + i * 6], [50 + s * (36 - i * 3), 46 + i * 4]); p.line(4, null, [50 + s * 18, 28], [50 + s * 34, 28], [50 + s * 34, 18]).oval(50 + s * 34, 13, 8, 7).fill("#fff").poly([50 + s * 34, 13], [50 + s * 31, 3], [50 + s * 38, 3]).fill(); }
    p.oval(50, 34, 23, 14).line(2, null, [44, 24], [44, 16]).line(2, null, [56, 24], [56, 16]).shine(42, 28, 9, 3).eye(44, 15).eye(56, 15).line(1.6, DARK, [45, 39], [50, 43], [55, 39]);
  },
  タコ: octopus,
  メンダコ: p => { p.oval(50, 36, 30, 13); for (let i = -3; i <= 3; i++) p.oval(50 + i * 8.5, 46, 5, 5); p.oval(50, 28, 19, 15).oval(29, 18, 5, 8, -0.7).oval(71, 18, 5, 8, 0.7).shine(43, 19, 6, 3, -0.4).eye(41, 32, 3.6).eye(59, 32, 3.6); },
  ヒトデ: (p, g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 12 : 27; g.lineTo(50 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = g.fillStyle; g.stroke(); g.fill(); p.fill("rgba(255,255,255,.5)"); for (let i = 0; i < 5; i++) for (const r of [9, 17]) { const a = i * TAU / 5 - Math.PI / 2; p.oval(50 + Math.cos(a) * r, 32 + Math.sin(a) * r, 1.6, 1.6); } p.fill().eye(46, 30, 2.4).eye(54, 30, 2.4); },
  エイ: p => p.line(2.6, null, [66, 30], [84, 24], [96, 34]).poly([18, 30], [46, 5], [70, 30], [46, 55]).shine(40, 24, 10, 6, -0.6).eye(29, 26).eye(29, 34),
  ホタテ: p => { p.poly([40, 50], [60, 50], [58, 56], [42, 56]); for (let i = -3; i <= 3; i++) p.oval(50 + i * 8.5, 19 + Math.abs(i) * 3, 6.5, 8); p.poly([20, 28], [80, 28], [56, 52], [44, 52]); ridged(p, 52); },
  ハマグリ: p => { p.oval(50, 34, 31, 19); for (const r of [24, 17, 10]) p.line(1.4, LINE, [50 - r, 36 + (24 - r) * 0.3], [50, 58 - (24 - r) * 1.2], [50 + r, 36 + (24 - r) * 0.3]); p.oval(50, 16, 7, 4).shine(38, 25, 9, 3, -0.4); },
  アワビ: p => { p.oval(50, 32, 32, 18, -0.12).shade(54, 34, 22, 11, -0.12); p.fill(DARK); for (let i = 0; i < 5; i++) p.oval(28 + i * 9, 24 - Math.sin(i * 0.8) * 5, 2, 1.6); p.shine(40, 28, 11, 3.5, -0.3); },
  サザエ: p => { p.poly([22, 44], [50, 4], [78, 44]).oval(50, 42, 28, 12); for (const [x, y] of [[20, 34], [80, 34], [32, 20], [68, 20]]) p.oval(x, y, 5, 4); p.line(1.6, LINE, [28, 34], [50, 44], [73, 34]).line(1.6, LINE, [36, 23], [50, 30], [64, 23]).fill(DARK).oval(58, 45, 11, 7).fill("#e8dcc0").oval(58, 45, 8, 5); },
  ウニ: p => { for (let i = 0; i < 26; i++) { const a = i * TAU / 26, r = i % 2 ? 28 : 24; p.line(1.8, null, [50 + Math.cos(a) * 12, 31 + Math.sin(a) * 12], [50 + Math.cos(a) * r, 31 + Math.sin(a) * r]); } p.oval(50, 31, 17, 16).shine(44, 24, 5, 3, -0.5).eye(45, 33).eye(55, 33); },
  ナマコ: p => { p.oval(50, 34, 34, 13); for (let i = 0; i < 7; i++) p.oval(24 + i * 8.5, 23 + Math.abs(i - 3) * 1.2, 3, 4); p.fill("rgba(255,255,255,.3)"); for (let i = 0; i < 6; i++) p.oval(28 + i * 9, 32 + (i % 2) * 6, 2, 2); for (const y of [28, 34, 40]) p.line(2.4, null, [18, 34], [12, y], [8, y - 2]); },
  チンアナゴ: p => { [[34, 12], [58, 5], [78, 20]].forEach(([x, y]) => { p.line(8, null, [x, 58], [x + 5, 34], [x, y + 5]).oval(x - 2, y + 4, 7, 5.5).fill("rgba(90,60,40,.75)"); for (let k = 0; k < 4; k++) p.oval(x + 1.5, y + 14 + k * 8, 1.6, 1.6); p.fill().eye(x - 4, y + 3, 2.2); }); p.fill("#e6cf9a").oval(56, 59, 42, 5); },
  タツノオトシゴ: p => { p.line(9, null, [52, 14], [66, 26], [54, 38]).line(6, null, [54, 36], [44, 50], [56, 54]).line(4, null, [56, 54], [66, 54], [62, 46]).oval(48, 13, 9, 7).line(4.5, null, [42, 14], [30, 18]).poly([48, 8], [52, 0], [56, 9]).fill("rgba(255,255,255,.45)").poly([62, 22], [74, 26], [62, 33]).fill(); for (let i = 0; i < 4; i++) p.line(1.3, LINE, [55, 21 + i * 5], [62, 22 + i * 5]); p.eye(46, 12); },
  ウミガメ: p => { p.oval(28, 14, 6, 14, 0.9).oval(28, 46, 6, 14, -0.9).oval(72, 16, 4.5, 9, -0.9).oval(72, 44, 4.5, 9, 0.9).oval(17, 30, 9, 7).fill("#8a6a42").oval(50, 30, 25, 18); [[50, 30], [35, 30], [65, 30], [43, 19], [58, 19], [43, 41], [58, 41]].forEach(([x, y]) => p.fill("rgba(255,235,180,.32)").oval(x, y, 6, 4.8)); p.fill().eye(14, 27, 2.4); },
  // 魚でも、形に特ちょうのあるもの
  ウツボ: p => long(p, 11), アナゴ: p => long(p, 7), タチウオ: p => long(p, 5.5, "rgba(120,140,160,.35)"),
  リュウグウノツカイ: p => { long(p, 7, "#e8506a"); p.line(2, "#e8506a", [16, 26], [14, 12], [26, 4]).line(2, "#e8506a", [14, 26], [6, 14], [14, 3]); },
  マンボウ: p => p.poly([52, 14], [62, 0], [68, 18]).poly([52, 46], [62, 60], [68, 42]).oval(46, 30, 25, 20).oval(69, 30, 5, 15).shade(48, 38, 16, 7).shine(40, 20, 9, 4, -0.3).eye(30, 27, 3),
  ジンベエザメ: p => { p.poly([80, 30], [98, 12], [92, 30], [98, 46]).poly([48, 20], [58, 6], [62, 22]).poly([40, 38], [46, 54], [54, 38]).oval(46, 30, 40, 13).fill("rgba(255,255,255,.75)"); for (let i = 0; i < 6; i++) for (const y of [22, 28]) p.oval(26 + i * 10 + (y > 25 ? 5 : 0), y + Math.abs(i - 2) * 0.6, 1.7, 1.7); p.oval(42, 39, 30, 3.5).fill().eye(14, 28, 2.4); },
  フグ: p => { p.poly([72, 30], [90, 20], [90, 42]); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; p.line(2, null, [48 + Math.cos(a) * 20, 31 + Math.sin(a) * 17], [48 + Math.cos(a) * 28, 31 + Math.sin(a) * 24]); } p.oval(48, 31, 25, 21).fill("rgba(255,255,255,.6)").oval(46, 41, 18, 9).fill().eye(34, 26, 3.4); }
};
DRAW.ハリセンボン = DRAW.フグ;
// 魚の形で、体の高さやもようを変えるもの（h：体の高さ、len：体の長さ、deco：もようやひれ）
const bars = (xs, c, h, w = 5) => p => xs.forEach(x => p.line(w, c, [x, 30 - h + Math.abs(x - 47) * 0.12 + 3], [x, 30 + h - Math.abs(x - 47) * 0.12 - 3]));
const spines = c => p => { for (let i = 0; i < 6; i++) p.line(2, c, [34 + i * 5, 20], [32 + i * 7, 6 + (i % 2) * 3]); };
const flat = p => { p.fill("rgba(0,0,0,.16)"); for (const [x, y] of [[44, 22], [56, 36], [38, 37], [62, 25], [50, 30]]) p.oval(x, y, 3, 2.4); p.fill().eye(27, 21, 3); };
const LOOK = {
  カレイ: { h: 18, fin: 1, deco: flat }, ヒラメ: { h: 19, fin: 1, deco: flat },
  タイ: { h: 19, len: 62, deco: p => { spines()(p); p.fill("#8fe0f0"); for (let i = 0; i < 7; i++) p.oval(38 + i * 6, 20 + (i % 2) * 5, 1.4, 1.4); p.fill().line(2.4, "#b8433c", [32, 18], [38, 30], [32, 42]); } },
  マグロ: { h: 16, len: 74, deco: p => { p.fill("rgba(255,255,255,.55)").oval(44, 39, 26, 5); p.fill("#ffd84d"); for (let i = 0; i < 4; i++) { p.poly([58 + i * 6, 18 + i * 2], [62 + i * 6, 13 + i * 2.4], [64 + i * 6, 20 + i * 2]); p.poly([58 + i * 6, 42 - i * 2], [62 + i * 6, 47 - i * 2.4], [64 + i * 6, 40 - i * 2]); } p.fill(); } },
  シーラカンス: { h: 16, len: 70, deco: p => { p.oval(38, 48, 5, 9, 0.5).oval(58, 48, 5, 9, -0.4).oval(64, 14, 4, 8, 0.6).oval(88, 30, 9, 7); p.fill("rgba(255,255,255,.4)"); for (let i = 0; i < 9; i++) p.oval(34 + i * 5.5, 23 + (i * 5 % 14), 2, 1.6); p.fill(); } },
  クマノミ: { h: 15, deco: bars([33, 49, 66], "#fff", 14) }, イシダイ: { h: 17, deco: bars([32, 41, 50, 59, 68], "#4a4a52", 15, 4) }, スズメダイ: { h: 16 }, カワハギ: { h: 18, deco: p => p.line(3, null, [36, 16], [40, 3]) },
  トビウオ: { deco: p => p.fill("rgba(150,200,240,.9)").poly([38, 28], [56, 2], [66, 10], [50, 28]).poly([40, 34], [58, 56], [66, 48], [52, 32]).fill() },
  ホウボウ: { deco: p => p.fill("#4fb0a8").poly([36, 34], [48, 57], [66, 50], [50, 33]).fill() },
  ミノカサゴ: { h: 14, deco: p => { spines("#d0604a")(p); for (let i = 0; i < 5; i++) p.line(2, null, [42, 38], [38 + i * 8, 56]); bars([36, 45, 54, 63], "#fff3e6", 12, 2.4)(p); } },
  オニカサゴ: { h: 14, deco: spines() }, カサゴ: { h: 14, deco: spines() }, メバル: { h: 15 },
  アンコウ: { h: 19, len: 58, deco: p => p.line(2, null, [34, 16], [28, 2], [16, 8]).fill("#ffe28a").oval(16, 9, 3.4, 3.4).line(2, "#fff", [20, 38], [30, 44], [40, 38]).fill() },
  サンマ: { h: 7 }, カマス: { h: 8 }, サワラ: { h: 9 }, キス: { h: 8 }, イワシ: { h: 9 }, ニシン: { h: 10 }, ハゼ: { h: 9 }, ブリ: { h: 13, deco: p => p.line(2.4, "#f0d060", [28, 28], [70, 29]) },
  サバ: { deco: p => { for (let i = 0; i < 6; i++) p.line(1.6, "rgba(20,50,50,.5)", [34 + i * 6, 20], [37 + i * 6, 23], [34 + i * 6, 27]); } }, カツオ: { h: 14, deco: p => { for (let i = 0; i < 3; i++) p.line(1.6, "rgba(255,255,255,.6)", [32, 34 + i * 2.6], [50, 37 + i * 2.6], [66, 33 + i * 2]); } }
};

window.FISH_ART = {
  names: Object.keys(DRAW),
  // ふつうの魚の形。len は体の長さ（めずらしい魚ほど大きい）、h は体の高さ
  fish(p, len, o = {}) {
    const l = (o.len || len) / 2, h = o.h || 12, x = 47;
    if (o.fin) p.shade(x, 30, l * 0.95, h + 4);
    p.poly([x + l - 5, 30], [x + l + 11, 20], [x + l + 11, 40]).poly([x - 4, 32 - h], [x + 8, 24 - h], [x + 14, 33 - h]).oval(x, 30, l, h);
    if (o.deco) o.deco(p); else p.shine(x - 2, 33, l * 0.7, h / 3);
    p.fill().eye(x - l + 9, 28, 3);
  },
  draw(g, name, color, rarity) {
    if (rarity === 3) {   // ★3は、うしろが金色に光る
      const gr = g.createRadialGradient(0, 0, 4, 0, 0, 50); gr.addColorStop(0, "rgba(255,226,110,.95)"); gr.addColorStop(1, "rgba(255,216,77,0)"); g.save(); g.translate(50, 30); g.scale(1, 0.6); g.fillStyle = gr; g.fillRect(-50, -50, 100, 100); g.restore();
    }
    g.save(); const p = pen(g, color); DRAW[name] ? DRAW[name](p, g) : this.fish(p, 52 + rarity * 7, LOOK[name]); g.restore();
    if (rarity === 3) { g.fillStyle = "#e0a200"; for (const [x, y, s] of [[10, 10, 6], [91, 51, 5], [90, 9, 4]]) { g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); } }
  }
};
}
