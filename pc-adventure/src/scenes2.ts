/** 2〜5章の背景。物の位置はどの章も x = 560（寄り道）、900、1230（寄り道）、1560、2200 */
import { INK, line } from "./chars.ts";
import type { Layer } from "./scenes.ts";

export const W2 = 2560;
const svg = (w: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="900" viewBox="0 0 ${w} 900" aria-hidden="true">${body}</svg>`;
const each = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const shadow = (w: number): string => `<ellipse cx="0" cy="592" rx="${w}" ry="15" fill="#1a1420" opacity=".28"/>`;
const at = (x: number, body: string, cls = ""): string => `<g transform="translate(${x} 0)" class="${cls}">${body}</g>`;
function floor(top: string, front: string, under: string, trace: string): string {
  return `<path d="M0 540 H${W2} V640 H0Z" fill="${top}"/>${trace}<path d="M0 640 H${W2} V684 H0Z" fill="${front}"/><path d="M0 684 H${W2} V900 H0Z" fill="${under}"/><path d="M0 540 H${W2} M0 640 H${W2} M0 684 H${W2}" ${line(6)}/>`;
}

// ---- 2章 メモリの町 ----
function house(x: number, n: number, wall: string, roof: string, bits: string, h = 250): string {
  const y = 560 - h;
  return at(x, `<rect x="-88" y="${y}" width="176" height="${h + 10}" fill="${wall}" ${line(7)}/><path d="M-108 ${y + 4} L-70 ${y - 66} H70 L108 ${y + 4}Z" fill="${roof}" ${line(7)}/>
    ${[...bits].map((b, i) => `<rect x="${-70 + (i % 4) * 37}" y="${y + 24 + Math.floor(i / 4) * 52}" width="28" height="36" rx="5" fill="${b === "1" ? "#ffe27a" : "#3d4a63"}" ${line(4.5)}/>`).join("")}
    <path d="M-24 566 V${560 - 78} Q0 ${560 - 104} 24 ${560 - 78} V566Z" fill="#8a4b32" ${line(6)}/><rect x="36" y="482" width="44" height="34" rx="6" fill="#fff" ${line(4.5)}/><text x="58" y="507" text-anchor="middle" font-size="24" font-weight="700" fill="${INK}">${n}</text>`);
}
export function townLayers(): Layer[] {
  const far = `<rect width="1900" height="900" fill="#ffd3b8"/><circle cx="640" cy="190" r="84" fill="#fff1c9"/>` +
    each(11, (i) => `<path d="M${i * 180 - 30} 900 V${300 + (i * 67) % 130} h${120 + (i % 3) * 20} V900Z" fill="#f3b3a4"/>`);
  const mid = each(13, (i) => `<path d="M${i * 200 - 40} 900 V${390 + (i * 53) % 90} l70 -56 70 56 V900Z" fill="#e08f8d"/><path d="M${i * 200 + 10} ${470 + (i * 53) % 60} h16 v22 h-16Z M${i * 200 + 44} ${470 + (i * 53) % 60} h16 v22 h-16Z" fill="#ffd98f"/>`);
  const trace = `<path d="M0 610 H500 l30 -26 H1240 l30 26 H1900 l30 -26 H${W2}" fill="none" stroke="#ffd98a" stroke-width="9"/><path d="M0 566 H760 M1000 566 H1700" stroke="#ffd98a" stroke-width="5"/>`;
  let main = house(150, 0, "#fff3dd", "#e5633d", "01010000") + house(364, 1, "#cfe8f3", "#4a7fb5", "01000011", 280);
  main += at(560, house(0, 2, "#ffe0d6", "#59b67f", "01000001", 236));
  // 文字コード案内所
  main += at(900, `<path d="M-190 566 V250 H190 V566Z" fill="#fff3dd" ${line(7)}/><path d="M-214 250 L-180 176 H180 L214 250Z" fill="#7a68c4" ${line(7)}/><rect x="-150" y="196" width="300" height="40" rx="10" fill="#fff" ${line(5)}/><text x="0" y="226" text-anchor="middle" font-size="28" font-weight="700" fill="${INK}">文字コード案内所</text>
    <rect x="-156" y="276" width="312" height="150" rx="10" fill="#2f5b4b" ${line(6)}/>${each(6, (i) => `<text x="${-104 + (i % 3) * 104}" y="${332 + Math.floor(i / 3) * 58}" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">${"ABCDEF"[i]} ${65 + i}</text>`)}<path d="M-190 470 H190 V500 H-190Z" fill="#c98a58" ${line(6)}/>`);
  main += at(1230, `${shadow(100)}<path d="M-96 590 H96 M-80 588 V470 M80 588 V470" ${line(13)}/><rect x="-104" y="380" width="208" height="96" rx="12" fill="#fff" ${line(7)}/><text x="0" y="420" text-anchor="middle" font-size="26" font-weight="700" fill="${INK}">空き地</text><text x="0" y="456" text-anchor="middle" font-size="22" font-weight="700" fill="#b3370b">増設できます</text>`);
  [["#cfe8f3", "#e5633d", "00110101"], ["#fff3dd", "#4a7fb5", "00000000"], ["#ffe0d6", "#7a68c4", "01001011"]].forEach(([a, b, c], i) => { main += house(1410 + i * 214, 3 + i, a!, b!, c!, 250 + (i % 2) * 34); });
  // 町のはずれの電源塔
  main += at(2240, `${shadow(150)}<path d="M-90 590 L-50 210 H50 L90 590Z" fill="#c3ced9" ${line(7)}/><path d="M50 210 L90 590 H46 L22 210Z" fill="#94a4b4"/><path d="M-80 500 H80 M-68 400 H68 M-58 300 H58" ${line(6)}/><circle cx="0" cy="160" r="74" fill="#ffd23f" ${line(8)}/><path d="M8 112 L-30 168 H-4 L-12 212 L30 152 H4Z" fill="#fff" ${line(5)}/>`);
  main = floor("#3f9f7c", "#2f7f62", "#23614b", trace) + main;
  return [{ depth: 0.2, svg: svg(1900, far) }, { depth: 0.5, svg: svg(2500, mid) }, { depth: 1, svg: svg(W2, main) }];
}

// ---- 3章 CPU工場 ----
export function cpuLayers(): Layer[] {
  const far = `<rect width="1900" height="900" fill="#3a2d63"/>` + each(20, (i) => `<path d="M${i * 100} 0 V900" stroke="#4a3b7a" stroke-width="5"/>`) + each(10, (i) => `<path d="M0 ${i * 90} H1900" stroke="#4a3b7a" stroke-width="5"/>`) +
    each(7, (i) => `<circle cx="${130 + i * 270}" cy="${190 + (i % 2) * 130}" r="82" fill="#ff8a4c" opacity=".16"/>`);
  const mid = each(10, (i) => `<path d="M${i * 270} 900 V${330 + (i % 3) * 50} h190 V900Z" fill="#54438c"/><path d="M${i * 270 + 24} ${370 + (i % 3) * 50} h142 M${i * 270 + 24} ${400 + (i % 3) * 50} h142 M${i * 270 + 24} ${430 + (i % 3) * 50} h90" stroke="#ff9e5e" stroke-width="9" stroke-linecap="round"/>`) + `<path d="M0 90 H2500" stroke="#54438c" stroke-width="46"/>`;
  const trace = `<path d="M0 590 H${W2}" stroke="#ffb703" stroke-width="10" stroke-dasharray="60 44" class="belt"/>`;
  let main = each(9, (i) => `<path d="M${i * 300 + 40} 0 V${120 + (i % 3) * 36} q0 26 26 26 h120" fill="none" ${line(40)}/><path d="M${i * 300 + 40} 0 V${120 + (i % 3) * 36} q0 26 26 26 h120" fill="none" stroke="${i % 2 ? "#e08a4a" : "#c56b6b"}" stroke-width="26"/>`);
  main += floor("#e9a15c", "#b8693a", "#5b2f3f", trace);
  main += at(560, `${shadow(130)}<rect x="-130" y="330" width="260" height="260" rx="26" fill="#c3ced9" ${line(8)}/><circle cx="0" cy="460" r="108" fill="#2b3a55" ${line(7)}/><g class="fan">${each(5, (i) => `<path d="M0 460 Q-20 390 26 366 Q66 392 0 460Z" transform="rotate(${i * 72} 0 460)" fill="#8bd8f0" ${line(5)}/>`)}<circle cx="0" cy="460" r="19" fill="#fff" ${line(5)}/></g>`);
  main += at(900, `${shadow(200)}<path d="M-190 588 V330 H190 V588Z" fill="#7f6bc9" ${line(8)}/><path d="M150 334 H186 V584 H140Z" fill="#6250a6"/><rect x="-158" y="360" width="316" height="112" rx="12" fill="#1b2338" ${line(6)}/><text x="0" y="405" text-anchor="middle" font-size="25" font-weight="700" fill="#8dff9e">取り出す → 読みとく</text><text x="0" y="446" text-anchor="middle" font-size="25" font-weight="700" fill="#8dff9e">→ 実行する</text>
    <path d="M-90 330 V250 H90 V330" fill="#ffd23f" ${line(7)}/><text x="0" y="302" text-anchor="middle" font-size="34" font-weight="700" fill="${INK}">演算台</text>${each(5, (i) => `<circle cx="${-120 + i * 60}" cy="520" r="17" fill="${["#ff7a66", "#ffd23f", "#5fce7e", "#62a8ff", "#fff"][i]}" ${line(5)}/>`)}`);
  main += at(1230, `${shadow(110)}<path d="M-100 590 V310 H100 V590Z" fill="#a8693f" ${line(7)}/><path d="M-86 390 H86 M-86 480 H86" ${line(8)}/>${each(3, (j) => each(4, (i) => `<rect x="${-80 + i * 42}" y="${330 + j * 90}" width="30" height="52" rx="5" fill="${["#ff7a66", "#ffd23f", "#8bd8f0", "#8bd8a0"][(i + j) % 4]}" ${line(4.5)}/>`))}<rect x="-74" y="262" width="148" height="42" rx="10" fill="#fff" ${line(5)}/><text x="0" y="292" text-anchor="middle" font-size="23" font-weight="700" fill="${INK}">すぐ使う棚</text>`);
  main += at(1560, `${shadow(180)}<path d="M-180 590 V300 Q-180 220 0 220 Q180 220 180 300 V590Z" fill="#4f8fb0" ${line(8)}/><path d="M140 246 Q180 262 180 300 V586 H140Z" fill="#3a718f"/><rect x="-120" y="270" width="240" height="84" rx="14" fill="#fff" ${line(6)}/><text x="0" y="326" text-anchor="middle" font-size="38" font-weight="700" fill="${INK}">A か a か</text>
    <rect x="-126" y="390" width="104" height="104" rx="16" fill="#ffd23f" ${line(6)}/><rect x="22" y="390" width="104" height="104" rx="16" fill="#8bd8a0" ${line(6)}/><text x="-74" y="452" text-anchor="middle" font-size="27" font-weight="700" fill="${INK}">Shift</text><text x="74" y="452" text-anchor="middle" font-size="27" font-weight="700" fill="${INK}">Caps</text>`);
  main += at(2240, `${shadow(170)}<path d="M-150 590 V180 L0 90 L150 180 V590Z" fill="#fff3dd" ${line(8)}/><path d="M150 180 V586 H106 V152Z" fill="#dcc7a4"/><circle cx="0" cy="250" r="86" fill="#fff" ${line(8)}/>${each(12, (i) => `<path d="M0 178 v12" transform="rotate(${i * 30} 0 250)" ${line(6)}/>`)}<path d="M0 250 L46 216" ${line(10)}/><path d="M0 250 V192" ${line(6)} class="tick"/><path d="M-60 590 V440 Q0 380 60 440 V590Z" fill="#8a4b32" ${line(7)}/>`);
  return [{ depth: 0.2, svg: svg(1900, far) }, { depth: 0.5, svg: svg(2500, mid) }, { depth: 1, svg: svg(W2, main) }];
}

// ---- 4章 ストレージ図書館 ----
function books(x: number, y: number, w: number, seed: number): string {
  const c = ["#e5633d", "#4a7fb5", "#59b67f", "#ffd23f", "#7a68c4", "#fff3dd"];
  let s = "", p = x, i = seed;
  while (p < x + w - 24) {
    const b = 20 + (i * 7) % 14, h = 62 + (i * 13) % 26;
    s += `<rect x="${p}" y="${y - h}" width="${b}" height="${h}" rx="3" fill="${c[i % 6]}" stroke="${INK}" stroke-width="4"/>`;
    p += b;
    i += 1 + (i % 3);
  }
  return s;
}
export function libraryLayers(): Layer[] {
  const far = `<rect width="1900" height="900" fill="#5d3a35"/>` + each(9, (i) => `<path d="M${i * 220 + 30} 900 V170 Q${i * 220 + 110} 60 ${i * 220 + 190} 170 V900Z" fill="#74494099"/><path d="M${i * 220 + 62} 420 V200 Q${i * 220 + 110} 130 ${i * 220 + 158} 200 V420Z" fill="#ffd98a" opacity=".55"/>`);
  const mid = each(9, (i) => `<rect x="${i * 290}" y="130" width="262" height="800" fill="#7d4b36"/>${each(5, (j) => `<path d="M${i * 290 + 16} ${232 + j * 96} h230" stroke="#5d3527" stroke-width="12"/>${each(8, (k) => `<rect x="${i * 290 + 22 + k * 27}" y="${168 + j * 96 + (k * 5 + i) % 14}" width="21" height="${58 - (k * 5 + i) % 14}" fill="${["#a8604a", "#8f6d5a", "#a88350"][(i + j + k) % 3]}"/>`)}`)}`);
  let main = floor("#b8433f", "#8a4b32", "#5d3527", `<path d="M0 560 H${W2} M0 622 H${W2}" stroke="#ffd98a" stroke-width="7"/>`);
  const shelf = (x: number, w: number, s: number): string => at(x, `<rect x="${-w / 2}" y="190" width="${w}" height="396" rx="10" fill="#a8693f" ${line(8)}/>${each(4, (j) => `<rect x="${-w / 2 + 16}" y="${208 + j * 92}" width="${w - 32}" height="84" fill="#6b3f2a" ${line(5)}/>${books(-w / 2 + 20, 290 + j * 92, w - 40, s + j * 5)}`)}`);
  main += shelf(150, 260, 1);
  main += at(560, `${shadow(120)}<path d="M-110 588 V420 H110 V588Z" fill="#a8693f" ${line(7)}/><rect x="-92" y="316" width="184" height="104" rx="14" fill="#2e3646" ${line(7)}/><rect x="-74" y="334" width="40" height="40" fill="#8bd8f0" ${line(4.5)}/><rect x="-22" y="334" width="40" height="40" fill="#8bd8f0" ${line(4.5)}/><text x="50" y="366" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">SSD</text><path d="M-70 404 h110" stroke="#ffd23f" stroke-width="12" stroke-dasharray="9 6"/>`);
  main += shelf(790, 200, 3) + at(930, `${shadow(190)}<path d="M-170 590 V440 H170 V590Z" fill="#c98a58" ${line(8)}/><path d="M-190 414 H190 V444 H-190Z" fill="#e8b36b" ${line(7)}/><rect x="-110" y="478" width="220" height="60" rx="10" fill="#fff3dd" ${line(5)}/><text x="0" y="518" text-anchor="middle" font-size="28" font-weight="700" fill="${INK}">受付</text><path d="M110 414 V360" ${line(9)}/><path d="M74 362 Q110 306 146 362Z" fill="#59b67f" ${line(6)}/>`);
  main += at(1230, `${shadow(120)}<path d="M-110 588 V440 H110 V588Z" fill="#a8693f" ${line(7)}/><rect x="-106" y="250" width="212" height="190" rx="18" fill="#94a4b4" ${line(7)}/><g class="fan slowfan"><circle cx="-8" cy="345" r="78" fill="#e9eef2" ${line(6)}/><path d="M-8 283 a62 62 0 0 1 54 30" fill="none" stroke="#fff" stroke-width="11"/><circle cx="-8" cy="345" r="17" fill="#53657a" ${line(5)}/></g><path d="M86 266 L36 330" ${line(15)}/><path d="M86 266 L36 330" stroke="#ffd23f" stroke-width="5"/>`);
  // フォルダの木
  const folder = (x: number, y: number, c: string, t: string): string => `<g transform="translate(${x} ${y})"><path d="M-54 -32 h36 l12 12 h60 v58 h-108Z" fill="${c}" ${line(6)}/><text x="0" y="17" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">${t}</text></g>`;
  main += at(1580, `${shadow(150)}<path d="M-34 590 Q-14 480 -30 360 L-120 270 M-26 390 L0 230 M20 590 Q10 480 26 370 L120 276" fill="none" ${line(34)}/><path d="M-40 592 Q-18 480 -30 380 H26 Q14 480 34 592Z" fill="#a8693f" ${line(7)}/><path d="M-30 372 L-118 272 M0 380 V240 M26 382 L118 278" stroke="#a8693f" stroke-width="19" stroke-linecap="round"/>
    <path d="M-210 250 Q-220 150 -110 140 Q-60 60 40 96 Q150 70 176 160 Q250 210 190 280 Q120 320 0 292 Q-140 330 -210 250Z" fill="#59b67f" ${line(8)}/>${folder(-116, 220, "#ffd23f", "写真")}${folder(6, 180, "#ffd23f", "レポート")}${folder(120, 232, "#ffd23f", "ゲーム")}`);
  main += shelf(1880, 220, 6);
  main += at(2240, `${shadow(190)}<path d="M-180 588 V230 Q0 120 180 230 V588Z" fill="#6b5bb0" ${line(8)}/><path d="M140 212 L180 232 V584 H140Z" fill="#54469 0"/><rect x="-126" y="270" width="252" height="190" rx="14" fill="#fff3dd" ${line(7)}/><text x="0" y="350" text-anchor="middle" font-size="44" font-weight="700" fill="${INK}">保存</text><text x="0" y="408" text-anchor="middle" font-size="27" font-weight="700" fill="#b3370b">消えない本棚</text><path d="M-126 500 H126 V588 H-126Z" fill="#a8693f" ${line(6)}/>`).replace("#54469 0", "#544690");
  return [{ depth: 0.2, svg: svg(1900, far) }, { depth: 0.5, svg: svg(2700, mid) }, { depth: 1, svg: svg(W2, main) }];
}

// ---- 5章 光の舞台 ----
export const LETTER_A = ["01110", "10001", "10001", "11111", "10001", "10001", "10001"];
export function stageLayers(): Layer[] {
  const c = ["#ff7a66", "#5fce7e", "#62a8ff"];
  const far = `<rect width="1900" height="900" fill="#1c2350"/>` + each(42 * 13, (i) => `<rect x="${(i % 42) * 46 + 6}" y="${Math.floor(i / 42) * 46 + 6}" width="34" height="34" rx="8" fill="${c[(i * 7 + Math.floor(i / 42) * 5) % 3]}" opacity="${(0.08 + ((i * 37) % 10) / 34).toFixed(2)}"/>`);
  const mid = each(8, (i) => `<path d="M${120 + i * 330} -20 L${i * 330 - 60} 620 H${i * 330 + 230}Z" fill="${c[i % 3]}" opacity=".17"/>`);
  let main = floor("#e7ecfb", "#9aa6d8", "#39407c", each(W2 / 64, (i) => `<rect x="${i * 64 + 8}" y="556" width="48" height="70" rx="8" fill="${c[i % 3]}" opacity=".5"/>`));
  main += `<path d="M0 -10 H${W2} V54 ${each(20, (i) => `Q${W2 - i * 128 - 64} 118 ${W2 - (i + 1) * 128} 54 `)}Z" fill="#b8433f" ${line(8)}/>`;
  main += at(560, `${shadow(100)}<rect x="-90" y="280" width="180" height="310" rx="22" fill="#3d4759" ${line(8)}/><circle cx="0" cy="354" r="42" fill="#8b98a8" ${line(6)}/><circle cx="0" cy="484" r="68" fill="#8b98a8" ${line(6)}/><circle cx="0" cy="484" r="28" fill="#3d4759"/><path d="M116 330 q26 40 0 84 M142 306 q44 66 0 132" fill="none" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/>`);
  main += at(900, `${shadow(190)}<rect x="-190" y="190" width="380" height="336" rx="26" fill="#10142e" ${line(8)}/><g opacity=".95" style="mix-blend-mode:screen"><circle cx="0" cy="312" r="84" fill="#00d000" style="mix-blend-mode:screen"/><circle cx="-52" cy="398" r="84" fill="#ff2020" style="mix-blend-mode:screen"/><circle cx="52" cy="398" r="84" fill="#2040ff" style="mix-blend-mode:screen"/></g><path d="M-110 526 V590 M110 526 V590" ${line(18)}/>`);
  main += at(1230, `${shadow(140)}<path d="M-90 430 V310 H90 V430Z" fill="#fff" ${line(6)}/><path d="M-60 344 h120 M-60 372 h120 M-60 400 h70" stroke="#94a4b4" stroke-width="8" stroke-linecap="round"/><path d="M-140 588 V450 Q-140 426 -116 426 H116 Q140 426 140 450 V588Z" fill="#e9eef2" ${line(8)}/><path d="M-96 500 H96 V560 H-96Z" fill="#53657a" ${line(6)}/><circle cx="106" cy="460" r="10" fill="#5fce7e" ${line(4)}/>`);
  main += at(1580, `${shadow(180)}<rect x="-176" y="130" width="352" height="420" rx="22" fill="#10142e" ${line(8)}/>${each(35, (i) => `<rect x="${-134 + (i % 5) * 55}" y="${156 + Math.floor(i / 5) * 53}" width="47" height="45" rx="7" fill="#39407c" class="px${LETTER_A[Math.floor(i / 5)]![i % 5]}"/>`)}<path d="M-110 550 V590 M110 550 V590" ${line(18)}/>`);
  main += at(2240, `${shadow(210)}<path d="M-200 590 V150 Q-200 120 -170 120 H170 Q200 120 200 150 V590Z" fill="#fff" ${line(9)}/><path d="M-150 590 V170 H150 V590Z" fill="#ffd58a" ${line(7)}/><path d="M-150 500 L-40 380 L40 450 L150 340 V586 H-150Z" fill="#f58f6c"/><circle cx="66" cy="264" r="40" fill="#fff1c9"/><path d="M-150 590 V170 H150 V590" fill="none" ${line(7)}/>`);
  return [{ depth: 0.15, svg: svg(1960, far) }, { depth: 0.5, svg: svg(2700, mid) }, { depth: 1, svg: svg(W2, main) }];
}
