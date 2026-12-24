/** 場面の絵。どれも 120×90 の中に、少ない色で描く */
const N = "#24413d", W = "#ffffff", Y = "#f4b93e", T = "#2b8a7e", R = "#e2694f", B = "#5b8fd6", G = "#dfe9e6";
const r = (x: number, y: number, w: number, h: number, f: string, q = 3): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const c = (x: number, y: number, q: number, f: string): string => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d: string, f: string): string => `<path d="${d}" fill="${f}"/>`;
const l = (d: string, s: string, w = 4): string => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ground = r(8, 78, 104, 4, G, 2);

export const ICONS = {
  cash: r(18, 24, 74, 42, T, 5) + r(24, 30, 62, 30, "#8fd0c4", 3) + c(55, 45, 10, T) + c(88, 62, 14, Y) + c(88, 62, 9, "#ffd67a") + l("M88 57v10", N, 3),
  bank: ground + p("M60 12 104 34H16z", T) + r(20, 36, 80, 6, N, 1) + r(26, 44, 10, 26, B, 1) + r(46, 44, 10, 26, B, 1) + r(66, 44, 10, 26, B, 1) + r(86, 44, 10, 26, B, 1) + r(18, 71, 84, 7, N, 1) + c(60, 27, 5, Y),
  card: r(16, 20, 80, 50, B, 6) + r(16, 30, 80, 10, N, 0) + r(24, 50, 16, 11, Y, 2) + l("M50 58h34", W, 4) + c(92, 66, 13, T) + l("M86 66l4 5 8-9", W, 4),
  box: ground + r(22, 36, 44, 42, "#d99a55") + r(22, 36, 44, 10, "#b97c3b") + r(38, 36, 12, 18, Y, 1) + r(70, 50, 30, 28, "#d99a55") + r(70, 50, 30, 7, "#b97c3b") + r(81, 50, 8, 13, Y, 1),
  truck: ground + r(12, 28, 58, 40, T) + p("M72 40h18l14 15v13H72z", B) + p("M78 45h10l9 10H78z", W) + c(32, 70, 9, N) + c(88, 70, 9, N) + c(32, 70, 4, G) + c(88, 70, 4, G) + r(24, 40, 32, 5, W, 2),
  building: ground + r(20, 30, 80, 48, "#f3d9a6", 2) + p("M14 34l8-18h76l8 18z", R) + r(28, 42, 34, 22, B, 2) + l("M45 42v22M28 53h34", W, 3) + r(72, 44, 18, 34, N, 2) + c(86, 62, 2, Y),
  laptop: ground + r(28, 20, 64, 44, N, 5) + r(33, 25, 54, 34, "#9ec5ef", 2) + p("M18 66h84l5 10H13z", B) + l("M41 36h24M41 46h36", W, 4),
  car: ground + p("M28 48l12-20h34l16 20z", B) + p("M43 33h14v14H34zM62 33h10l11 14H62z", W) + r(14, 46, 92, 22, B, 8) + c(34, 70, 10, N) + c(86, 70, 10, N) + c(34, 70, 4, G) + c(86, 70, 4, G) + r(98, 52, 8, 6, Y, 2),
  land: p("M8 60 60 36l52 24-52 24z", "#8cc27a") + p("M34 60l26-12 26 12-26 12z", "#b9df9f") + r(56, 14, 5, 46, N, 1) + r(38, 12, 42, 22, Y, 3) + l("M46 23h26", N, 4),
  bulb: p("M60 10a24 24 0 0 0-13 44v9h26v-9a24 24 0 0 0-13-44z", Y) + r(48, 65, 24, 6, N, 2) + r(51, 73, 18, 6, N, 2) + l("M20 32h8M92 32h8M30 10l5 5M90 10l-5 5", R, 4),
  people: c(38, 30, 12, "#f2c49b") + p("M18 76c0-20 8-30 20-30s20 10 20 30z", T) + p("M26 28a12 12 0 0 1 24 0c-8 0-10-5-12-6-2 3-6 6-12 6z", N) + c(82, 30, 12, "#f2c49b") + p("M62 76c0-20 8-30 20-30s20 10 20 30z", R) + p("M69 34c-3-16 5-18 13-18s16 2 13 18c-2-6-6-10-13-10s-11 4-13 10z", "#7a4a2b") + c(60, 62, 10, Y) + l("M60 58v8", N, 3),
  percent: r(22, 12, 58, 68, W, 4) + `<rect x="22" y="12" width="58" height="68" rx="4" fill="none" stroke="${N}" stroke-width="3"/>` + l("M32 26h38M32 38h24", G, 5) + c(80, 56, 22, Y) + l("M89 46 71 66", N, 4) + c(72, 48, 4, N) + c(88, 64, 4, N),
  phone: r(20, 12, 36, 66, N, 7) + r(25, 20, 26, 46, "#9ec5ef", 2) + c(38, 72, 2.5, W) + r(64, 38, 40, 28, W, 3) + `<rect x="64" y="38" width="40" height="28" rx="3" fill="none" stroke="${R}" stroke-width="4"/>` + l("M66 41l18 14 18-14", R, 4),
  calendar: r(18, 16, 72, 62, W, 5) + p("M18 21a5 5 0 0 1 5-5h62a5 5 0 0 1 5 5v13H18z", R) + `<rect x="18" y="16" width="72" height="62" rx="5" fill="none" stroke="${N}" stroke-width="3"/>` + l("M34 11v10M74 11v10", N, 5) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => r(27 + (i % 4) * 15, 42 + Math.floor(i / 4) * 16, 9, 9, i < 5 ? T : G, 2)).join("") + c(94, 66, 16, Y) + l("M94 57v9l7 4", N, 3),
  doc: r(26, 8, 54, 72, W, 4) + `<rect x="26" y="8" width="54" height="72" rx="4" fill="none" stroke="${N}" stroke-width="3"/>` + l("M36 22h20", T, 5) + l("M36 36h34M36 47h34M36 58h18", "#b9c8c4", 4) + p("M74 62 98 34l8 7-24 28-10 3z", Y) + p("M74 62l8 7-10 3z", N),
  shop: ground + r(20, 34, 80, 44, "#f3d9a6", 2) + p("M16 16h88l6 20H10z", W) + p("M16 16h18l-4 20H10zM51 16h18l1 20H50zM86 16h18l6 20H90z", R) + r(28, 48, 40, 20, B, 2) + r(76, 46, 16, 32, N, 2) + r(34, 57, 10, 11, Y, 2) + p("M50 58h12l-2 10h-8z", T),
  shelf: r(16, 10, 88, 70, "#b97c3b") + r(22, 16, 76, 26, "#f6ead6", 1) + r(22, 48, 76, 26, "#f6ead6", 1) + p("M30 24h16v18H30z", R) + l("M47 28q8 5 0 9", R, 3) + p("M62 42c-6-8-2-12 0-18h10c2 6 6 10 0 18z", B) + r(82, 26, 11, 16, T, 1) + r(30, 56, 8, 18, T, 1) + r(39, 54, 7, 20, Y, 1) + r(47, 58, 7, 16, R, 1) + p("M64 62h26l-4 12H68z", B),
  ticket: p("M14 24h92v14a8 8 0 0 0 0 16v14H14V54a8 8 0 0 0 0-16z", Y) + l("M78 28v36", W, 3).replace("/>", ' stroke-dasharray="2 8"/>') + l("M30 38h34M30 52h22", N, 5) + c(92, 46, 6, R),
  broken: ground + p("M26 78V34l12-12 10 14 8-12 6 22-8 8 8 10-6 14z", B) + p("M68 78l5-14-7-10 8-9-5-17 14 8 12-4v46z", "#7ca9e4") + l("M62 10l-3 9M80 12l-6 8M44 10l3 8", R, 4),
  train: ground + r(20, 12, 80, 58, T, 10) + r(28, 22, 28, 22, "#cfe6f7", 3) + r(64, 22, 28, 22, "#cfe6f7", 3) + r(20, 50, 80, 6, Y, 0) + c(34, 63, 4, W) + c(86, 63, 4, W) + l("M36 72l-6 8M84 72l6 8", N, 5),
  megaphone: p("M24 36h22l40-22v58L46 52H24a6 6 0 0 1-6-6v-4a6 6 0 0 1 6-6z", R) + r(30, 52, 13, 24, N, 3) + r(84, 10, 8, 66, N, 3) + l("M100 28l8-5M101 43h10M100 58l8 5", Y, 5),
  shield: p("M60 8 96 20v24c0 20-16 32-36 40-20-8-36-20-36-40V20z", T) + p("M60 16 88 25v19c0 15-12 24-28 31z", "#4fae9f") + l("M44 44l12 12 22-24", W, 7),
  tax: r(20, 8, 58, 72, W, 4) + `<rect x="20" y="8" width="58" height="72" rx="4" fill="none" stroke="${N}" stroke-width="3"/>` + l("M30 24h38M30 36h38M30 48h20", "#b9c8c4", 4) + c(82, 58, 21, R) + `<text x="82" y="66" font-size="22" font-weight="700" text-anchor="middle" fill="#fff">税</text>`,
  calc: r(28, 8, 64, 74, N, 6) + r(35, 15, 50, 16, "#cfe9d8", 2) + l("M66 23h12", N, 4) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => r(35 + (i % 3) * 18, 38 + Math.floor(i / 3) * 14, 14, 9, i === 8 ? R : i % 3 === 2 ? Y : G, 2)).join(""),
};
export type Icon = keyof typeof ICONS;
export const picture = (i: Icon): SVGSVGElement => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  e.setAttribute("viewBox", "0 0 120 90"); e.setAttribute("aria-hidden", "true"); e.classList.add("pic");
  e.innerHTML = ICONS[i];
  return e;
};
