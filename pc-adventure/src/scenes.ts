/** 背景の絵。世界の高さは900、足もとは y=560。 */
import { INK, line } from "./chars.ts";

export interface Layer { depth: number; svg: string }
export const GROUND = 560;

const svg = (w: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="900" viewBox="0 0 ${w} 900" aria-hidden="true">${body}</svg>`;

/** くり返しても毎回同じ形になる、かんたんな乱数 */
function rng(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function dome(x: number, w: number, h: number, cls = ""): string {
  const y = GROUND + 26, a = w / 2;
  return `<g class="${cls}"><ellipse cx="${x}" cy="${y + 4}" rx="${a + 18}" ry="24" fill="#15303d" opacity=".35"/>
  <path d="M${x - a} ${y} C${x - a * 0.86} ${y - h * 0.5} ${x - a * 0.6} ${y - h} ${x - a * 0.42} ${y - h} H${x + a * 0.42} C${x + a * 0.6} ${y - h} ${x + a * 0.86} ${y - h * 0.5} ${x + a} ${y} Q${x} ${y + 34} ${x - a} ${y}Z" fill="#f4a35f" ${line(7)}/>
  <path d="M${x + a * 0.2} ${y - h} H${x + a * 0.42} C${x + a * 0.6} ${y - h} ${x + a * 0.86} ${y - h * 0.5} ${x + a} ${y - 2} Q${x + a * 0.8} ${y + 10} ${x + a * 0.45} ${y + 13} C${x + a * 0.62} ${y - h * 0.4} ${x + a * 0.4} ${y - h * 0.8} ${x + a * 0.2} ${y - h}Z" fill="#d9813f"/>
  <ellipse cx="${x}" cy="${y - h}" rx="${a * 0.43}" ry="${h * 0.1}" fill="#a8572d" ${line(6)}/>
  <path d="M${x - a * 0.66} ${y - h * 0.3} Q${x - a * 0.58} ${y - h * 0.62} ${x - a * 0.46} ${y - h * 0.78}" fill="none" stroke="#ffd2a1" stroke-width="10" stroke-linecap="round"/></g>`;
}

/** 下から見上げたキー */
function keyUnder(x: number, w: number): string {
  return `<g><path d="M${x} -10 H${x + w} V96 Q${x + w} 128 ${x + w - 32} 128 H${x + 32} Q${x} 128 ${x} 96Z" fill="#efe6d6" ${line(7)}/>
  <path d="M${x + 26} -10 H${x + w - 26} V78 Q${x + w - 26} 98 ${x + w - 46} 98 H${x + 46} Q${x + 26} 98 ${x + 26} 78Z" fill="#c9bba6"/>
  <path d="M${x + w / 2 - 34} 60 h68 v150 h-68Z" fill="#efe6d6" ${line(7)}/><path d="M${x + w / 2 + 8} 64 h22 v142 h-22Z" fill="#c9bba6"/></g>`;
}

export const KEY_W = 2720;
export function keyboardLayers(): Layer[] {
  const r = rng(7);
  let far = "", mid = "", main = "", front = "";
  for (let x = 40; x < 1700; x += 210) {
    far += `<path d="M${x} 0 h170 v120 q0 24 -24 24 h-46 v96 h-34 v-96 h-42 q-24 0 -24 -24Z" fill="#2d6070"/>
      <path d="M${x + 5} 520 C${x + 20} 460 ${x + 40} 420 ${x + 55} 420 h54 C${x + 126} 420 ${x + 146} 460 ${x + 160} 520Z" fill="#2d6070"/>`;
  }
  for (let x = 0; x < 2300; x += 290) {
    mid += `<path d="M${x} 0 h240 v110 q0 26 -26 26 h-62 v92 h-60 v-92 h-66 q-26 0 -26 -26Z" fill="#3b7a86"/>
      <path d="M${x + 20} 556 C${x + 40} 480 ${x + 60} 424 ${x + 84} 424 h72 C${x + 180} 424 ${x + 200} 480 ${x + 222} 556Z" fill="#3b7a86"/>`;
  }
  // すきまから差しこむ光
  for (let x = 305; x < KEY_W; x += 330) {
    main += `<path d="M${x} -10 h26 L${x + 150} 620 H${x - 70}Z" fill="url(#ray)"/>`;
  }
  // 3枚重ねの回路シート
  main += `<path d="M0 540 H${KEY_W} V640 H0Z" fill="#a9ddd2"/><path d="M0 540 H${KEY_W}" ${line(6)}/>
    <path d="M0 640 H${KEY_W} V672 H0Z" fill="#7dbdb4"/><path d="M0 672 H${KEY_W} V702 H0Z" fill="#dff3ec"/><path d="M0 702 H${KEY_W} V734 H0Z" fill="#7dbdb4"/>
    <path d="M0 640 H${KEY_W} M0 672 H${KEY_W} M0 702 H${KEY_W} M0 734 H${KEY_W}" ${line(5)}/>
    <path d="M0 737 H${KEY_W} V900 H0Z" fill="#46505f"/>`;
  for (let x = 60; x < KEY_W; x += 340) {
    main += `<circle cx="${x}" cy="806" r="30" fill="#8b98a8" ${line(6)}/><path d="M${x - 14} 806 h28 M${x} 792 v28" ${line(6)}/>`;
  }
  main += `<path d="M0 612 H880 l40 -28 H1440 l40 28 H2060 l40 -28 H${KEY_W}" fill="none" stroke="#fff" stroke-width="8"/>
    <path id="spark" d="M880 612 l40 -28 H1440 l40 28 H1560" fill="none" stroke="#ffb703" stroke-width="10" stroke-linecap="round" pathLength="1" class="spark"/>
    <path d="M0 594 H700 l24 -22 H1180" fill="none" stroke="#fff" stroke-width="6"/>`;
  for (let i = 0; i < 9; i++) {
    const x = -30 + i * 330;
    main += keyUnder(x, 290);
    if (![2, 3, 5, 6, 7].includes(i)) main += dome(x + 145, 170, 150);
  }
  // クッキーのかけら
  main += `<g transform="translate(560 0)"><ellipse cx="0" cy="592" rx="110" ry="18" fill="#15303d" opacity=".35"/>
    <path d="M-98 590 L-104 520 L-66 456 L-14 470 L22 432 L84 474 L104 560 L88 594 Q0 612 -98 590Z" fill="#d99a55" ${line(7)}/>
    <path d="M52 452 L84 474 L104 560 L88 594 Q70 600 46 601 Q80 520 52 452Z" fill="#b97737"/>
    <path d="M-58 508 l26 -8 8 24 -24 12Z M4 540 l30 -4 2 26 -28 6Z M10 480 l20 -8 10 18 -22 10Z M-40 562 l18 -4 4 18 -22 2Z" fill="#6b3f2a"/></g>`;
  main += dome(900, 230, 190, "bigdome");
  // Caps Lock のランプ
  main += `<g transform="translate(1210 0)"><ellipse cx="0" cy="590" rx="62" ry="13" fill="#15303d" opacity=".35"/><path d="M-22 588 V430 M22 588 V430" ${line(16)}/><path d="M-22 588 V430 M22 588 V430" stroke="#d8dfe6" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="362" r="96" fill="#8dff9e" opacity=".22" class="glow"/><path d="M-52 436 V360 C-52 288 52 288 52 360 V436Z" fill="#62dc7d" ${line(7)}/><path d="M-62 420 h124 v26 h-124Z" fill="#3fae5b" ${line(7)}/><path d="M-30 392 V360 Q-28 328 -4 322" fill="none" stroke="#e2ffe4" stroke-width="10" stroke-linecap="round"/></g>`;
  // 配線の交差点
  let grid = "";
  for (let i = 0; i < 5; i++) grid += `<path d="M${-104 + i * 52} -128 V128" stroke="#8bd8f0" stroke-width="7"/>`;
  for (let i = 0; i < 3; i++) grid += `<path d="M-140 ${-72 + i * 72} H140" stroke="#ffd23f" stroke-width="7"/>`;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) grid += `<circle cx="${-104 + i * 52}" cy="${-72 + j * 72}" r="11" fill="#fff" ${line(5)}/>`;
  main += `<g transform="translate(1660 400)"><ellipse cx="0" cy="192" rx="170" ry="18" fill="#15303d" opacity=".35"/><path d="M-110 120 V190 M110 120 V190" ${line(24)}/><path d="M-110 120 V190 M110 120 V190" stroke="#8b98a8" stroke-width="12"/>
    <rect x="-166" y="-150" width="332" height="300" rx="26" fill="#1f5a52" ${line(8)}/>${grid}</g>`;
  // ケーブルへの門
  main += `<g transform="translate(2360 0)"><path d="M-190 592 V270 Q-190 210 -130 210 H170 Q230 210 230 270 V592Z" fill="#c3ced9" ${line(8)}/><path d="M170 214 Q226 214 226 270 V588 H176Z" fill="#94a4b4"/>
    <path d="M-130 592 V300 Q-130 270 -100 270 H120 Q150 270 150 300 V592Z" fill="#101c28" ${line(8)}/>
    <g class="door"><path d="M-126 588 V300 Q-126 274 -100 274 H10 V588Z" fill="#e5a13a" ${line(6)}/><path d="M10 588 V274 H120 Q146 274 146 300 V588Z" fill="#d08a24" ${line(6)}/><circle cx="-16" cy="440" r="11" fill="${INK}"/><circle cx="36" cy="440" r="11" fill="${INK}"/></g>
    <g>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${-72 + i * 46}" cy="241" r="13" fill="#53657a" ${line(5)} class="gl"/>`).join("")}</g></g>`;
  for (let i = 0; i < 24; i++) {
    const x = r() * KEY_W, y = 560 + r() * 60, s = 5 + r() * 8;
    main += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${s.toFixed(1)}" ry="${(s * 0.7).toFixed(1)}" fill="${r() > 0.5 ? "#d99a55" : "#8a8fa3"}" stroke="${INK}" stroke-width="3"/>`;
  }
  for (let i = 0; i < 26; i++) front += `<circle cx="${(r() * 3500).toFixed(0)}" cy="${(120 + r() * 420).toFixed(0)}" r="${(3 + r() * 5).toFixed(1)}" fill="#ffe7b0" opacity="${(0.25 + r() * 0.4).toFixed(2)}"/>`;
  const defs = `<defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf94" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf94" stop-opacity="0"/></linearGradient></defs>`;
  return [
    { depth: 0.25, svg: svg(1900, far) }, { depth: 0.5, svg: svg(2500, mid) },
    { depth: 1, svg: svg(KEY_W, defs + main) }, { depth: 1.3, svg: svg(3600, front) },
  ];
}

/** 放課後のパソコン室。Aのキーだけ、あとからボタンを重ねる */
export const A_KEY = { x: 372, y: 610, w: 74, h: 58 };
export function roomSvg(): string {
  const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  let keys = "";
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    const x = 350 + j * 22 + i * 82, y = 542 + j * 68;
    const a = c === "A";
    keys += `<g class="${a ? "akey" : ""}"><rect x="${x}" y="${y + 9}" width="74" height="58" rx="12" fill="#a99d8c" stroke="${INK}" stroke-width="5"/><rect x="${x}" y="${y}" width="74" height="54" rx="12" fill="${a ? "#ffd23f" : "#fbf4e6"}" stroke="${INK}" stroke-width="5"/><text x="${x + 37}" y="${y + 38}" text-anchor="middle" font-size="30" font-weight="700" fill="${INK}">${c}</text></g>`;
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f58f6c"/><stop offset="1" stop-color="#ffd58a"/></linearGradient></defs>
  <rect x="-900" width="3100" height="900" fill="#e8c9a4"/><path d="M-900 0 H2200 V56 H-900Z" fill="#c99e78"/>
  ${[-620, -240, 140, 780, 1160, 1540].map((x) => `<rect x="${x}" y="88" width="340" height="290" rx="8" fill="url(#dusk)" ${line(8)}/><path d="M${x + 4} 340 l60 -44 50 24 70 -56 80 60 72 -30 v80 h-332Z" fill="#b4617a"/><path d="M${x + 170} 90 v286" ${line(8)}/>`).join("")}
  <circle cx="1010" cy="196" r="38" fill="#fff0b8"/>
  <path d="M-900 470 H2200 V900 H-900Z" fill="#a8693f"/><path d="M-900 470 H2200" ${line(8)}/><path d="M-900 494 H2200" stroke="#c98a58" stroke-width="16"/>
  <path d="M590 420 h120 l14 60 h-148Z" fill="#8b98a8" ${line(7)}/><path d="M520 478 h260 v20 h-260Z" fill="#c3ced9" ${line(7)}/>
  <rect x="350" y="70" width="600" height="360" rx="26" fill="#46505f" ${line(8)}/><rect x="380" y="98" width="540" height="296" rx="10" fill="#fff"/>
  <path d="M380 98 h540 v34 h-540Z" fill="#59b67f"/><text x="396" y="122" font-size="20" font-weight="700" fill="#fff">レポート</text><rect class="caret" x="414" y="160" width="5" height="40" fill="${INK}"/>
  <path d="M322 520 H1194 Q1216 520 1216 542 V746 Q1216 768 1194 768 H322 Q300 768 300 746 V542 Q300 520 322 520Z" fill="#d8cbb6" ${line(8)}/>${keys}
  <g transform="translate(182 560)"><path d="M-60 -20 h110 v96 q0 26 -26 26 h-58 q-26 0 -26 -26Z" fill="#e5533d" ${line(7)}/><path d="M50 4 q40 0 40 30 t-40 30" fill="none" ${line(14)}/></g></svg>`;
}

/** USBケーブルの中。4色の線は実物と同じ（赤・白・緑・黒） */
export function cableLayers(): Layer[] {
  const W = 2600;
  let rings = "", stripes = "";
  for (let x = 0; x < W; x += 200) rings += `<path d="M${x} -10 q70 300 0 920 h60 q70 -620 0 -920Z" fill="#355f86"/>`;
  const wire = (y: number, h: number, c: string, d: string, cls = ""): string =>
    `<g class="${cls}"><path d="M0 ${y} H${W} V${y + h} H0Z" fill="${c}"/><path d="M0 ${y + h * 0.62} H${W} V${y + h} H0Z" fill="${d}"/><path d="M0 ${y} H${W} M0 ${y + h} H${W}" ${line(6)}/></g>`;
  stripes += wire(200, 58, "#e5533d", "#b93a29", "red") + wire(282, 46, "#f7f3ea", "#cfc8b9") + wire(566, 110, "#59b67f", "#3f8f62") + wire(720, 90, "#3d4759", "#2a3140");
  let dash = "";
  for (let x = 40; x < W; x += 200) dash += `<path d="M${x} 592 h70 M${x + 60} 303 h50 M${x + 20} 222 h60" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>`;
  return [{ depth: 0, svg: svg(W, `<rect width="${W}" height="900" fill="#274a6d"/><g class="flow slow">${rings}</g>`) }, { depth: 0, svg: svg(W, stripes + `<g class="flow">${dash}</g>`) }];
}
