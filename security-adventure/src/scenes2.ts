/** 2〜6章の背景。どの章も、寄り道は x=820 と 1730、目標は 1240・2210・2970 のあたり */
import { INK, line } from "./chars.ts";
import { at, board, label, pole, svg, times, type Layer } from "./scenes.ts";

export const W2 = 3260;
/** 足もと。上の面、横の面、その下 */
const ground = (a: string, b: string, c: string): string =>
  `<path d="M0 540 H${W2} V650 H0Z" fill="${a}"/><path d="M0 540 H${W2}" ${line(6)}/><path d="M0 650 H${W2} V696 H0Z" fill="${b}"/><path d="M0 696 H${W2} V900 H0Z" fill="${c}"/><path d="M0 650 H${W2} M0 696 H${W2}" ${line(5)}/>`;
const layers = (far: string, mid: string, main: string): Layer[] =>
  [{ depth: 0.25, svg: svg(2200, far) }, { depth: 0.5, svg: svg(3000, mid) }, { depth: 1, svg: svg(W2, main) }];
const text = (x: number, y: number, t: string, size = 26, fill = INK): string => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
/** 立て札。行ごとに書く */
const notice = (x: number, y: number, w: number, title: string, rows: string[], fill = "#fffaf0"): string =>
  `${pole(x - w / 2 + 40, y)}${pole(x + w / 2 - 40, y)}<rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="${78 + rows.length * 44}" rx="16" fill="${fill}" ${line(8)}/>${label(x, y + 26, title, 32, "#b3370b")}${rows.map((t, i) => label(x, y + 72 + i * 44, t, 28)).join("")}`;
/** 次の場所への門 */
const exit = (t: string, w: number, wall: string, side: string, sky: string): string =>
  `<path d="M-200 590 V170 Q-200 70 0 70 Q200 70 200 170 V590Z" fill="${wall}" ${line(9)}/><path d="M130 88 Q200 110 200 170 V586 H146Z" fill="${side}"/><path d="M-140 590 V270 Q-140 170 0 170 Q140 170 140 270 V590Z" fill="${sky}" ${line(7)}/><path d="M-96 590 L-34 440 H34 L96 590Z" fill="#ffd98a" opacity=".85"/>${board(0, 40, w, t, 38)}`;

// ---- 2章 合言葉の関所 ----
export const GATE_SKY = "linear-gradient(#2b2350,#7a4a86 55%,#f0a08a 95%)";
export function gateLayers(): Layer[] {
  const far = times(20, (i) => `<circle cx="${(i * 277) % 2200}" cy="${40 + ((i * 83) % 230)}" r="4" fill="#fff6c9"/>`) + times(7, (i) => `<path d="M${i * 330 - 80} 560 L${i * 330 + 110} ${250 + (i % 3) * 50} L${i * 330 + 300} 560Z" fill="#4e3a78"/>`);
  const mid = times(8, (i) => { const x = i * 390; return `<path d="M${x + 40} 560 V340 h180 v220Z" fill="#6a4a8c"/><path d="M${x + 10} 346 Q${x + 60} 300 ${x + 130} 262 Q${x + 200} 300 ${x + 250} 346Z" fill="#4a3468"/><rect x="${x + 76}" y="390" width="108" height="80" rx="6" fill="#ffd98a" opacity=".7"/><path d="M${x + 130} 390 v80 M${x + 76} 430 h108" stroke="#6a4a8c" stroke-width="8"/><path d="M${x + 320} 560 L${x + 290} 420 h24 l-20 -60 h22 l14 -50 l14 50 h22 l-20 60 h24 L${x + 350} 560Z" fill="#3d5a62"/>`; });
  let main = ground("#c9a7a0", "#a27c80", "#6b4f62") + times(22, (i) => `<path d="M${i * 150 + (i % 2) * 40} ${570 + (i % 3) * 24} h70" stroke="#b28d8c" stroke-width="7" stroke-linecap="round"/>`);
  main += at(765, notice(0, 270, 330, "ご注意", ["5回まちがえると", "しばらく入れません"]), 170);
  // 1つ目の関所
  const gate = (n: string, c: string, d: string): string => `${pole(-230, 150, c)}${pole(230, 150, c)}<path d="M-300 190 Q0 130 300 190 L280 120 Q0 70 -280 120Z" fill="${d}" ${line(8)}/><path d="M-250 220 H250 V256 H-250Z" fill="${c}" ${line(7)}/><rect x="-196" y="310" width="392" height="280" fill="#8a5a3a" ${line(8)}/><path d="M0 312 V588 M-130 312 V588 M130 312 V588" ${line(5)}/><path d="M-196 400 H196 M-196 510 H196" ${line(9)}/><circle cx="0" cy="452" r="52" fill="#ffd23f" ${line(7)}/><path d="M0 440 a13 13 0 1 0 -.1 0 M-9 456 h18 l7 30 h-32Z" fill="${INK}"/><rect x="-60" y="128" width="120" height="96" rx="12" fill="#fffaf0" ${line(7)}/>${label(0, 196, n, 56)}`;
  main += at(1240, gate("一", "#e5533d", "#3d3550"), 300);
  main += at(1730, `${pole(0, 330)}<rect x="-170" y="180" width="340" height="230" rx="20" fill="#33507a" ${line(8)}/><g fill="none" stroke="#8dff9e" stroke-width="7" stroke-linecap="round"><path d="M-110 330 q-6 -90 44 -92 q50 0 48 80 M-90 340 q-4 -80 26 -82 q28 0 26 90 M-66 346 q4 -30 0 -66"/></g>${text(14, 262, "指紋は、", 29, "#fff")}${text(14, 306, "取りかえ", 29, "#fff")}${text(14, 350, "できない", 29, "#fff")}`, 120);
  main += at(2210, gate("二", "#6fa8dc", "#26385a"), 300);
  main += at(2970, exit("かぜひき村へ", 300, "#8d7aa8", "#6d5c8a", "#5d8a72"), 220);
  return layers(far, mid, main);
}

// ---- 3章 かぜひき村 ----
export const VILLAGE_SKY = "linear-gradient(#8fb79a,#cfd9a0 65%,#e8d9a8 95%)";
const germ = (x: number, y: number, r: number, c = "#9a5fc0"): string => `<g transform="translate(${x} ${y})" class="glow">${times(8, (i) => `<path d="M0 ${-r} V${-r - 14}" transform="rotate(${i * 45})" ${line(6)}/><circle cy="${-r - 16}" r="6" fill="${c}" ${line(3)} transform="rotate(${i * 45})"/>`)}<circle r="${r}" fill="${c}" ${line(5)}/><circle cx="${-r * 0.35}" cy="-3" r="4" fill="${INK}"/><circle cx="${r * 0.35}" cy="-3" r="4" fill="${INK}"/><path d="M${-r * 0.35} ${r * 0.4} q${r * 0.35} -8 ${r * 0.7} 0" fill="none" ${line(3)}/></g>`;
export function villageLayers(): Layer[] {
  const hut = (x: number, w: number, h: number, c: string, d: string): string => `<path d="M${x} 560 V${560 - h} h${w} v${h}Z" fill="${c}"/><path d="M${x - 26} ${566 - h} Q${x + w / 2} ${460 - h} ${x + w + 26} ${566 - h}Z" fill="${d}"/><path d="M${x + w * 0.36} 560 v-70 q${w * 0.14} -30 ${w * 0.28} 0 v70Z" fill="${d}"/>`;
  const far = times(6, (i) => `<path d="M${i * 420 - 100} 560 Q${i * 420 + 120} ${300 + (i % 2) * 60} ${i * 420 + 380} 560Z" fill="#a9c48c"/>`) + times(5, (i) => `<ellipse cx="${180 + i * 470}" cy="${120 + (i % 2) * 70}" rx="110" ry="26" fill="#e4ecc4" opacity=".7"/>`);
  const mid = times(8, (i) => hut(i * 380 + 40, 190, 130 + (i % 3) * 30, "#c9b98a", "#9a8a5e") + `<circle cx="${i * 380 + 310}" cy="450" r="54" fill="#86a56c"/><path d="M${i * 380 + 310} 560 v-80" stroke="#7a6a4a" stroke-width="16"/>`);
  let main = ground("#a9c07a", "#84995c", "#5d6e48") + times(20, (i) => `<path d="M${60 + i * 164} ${580 + (i % 3) * 22} q8 -22 14 0 q8 -26 14 0" fill="none" stroke="#84995c" stroke-width="6" stroke-linecap="round"/>`);
  main += germ(560, 210, 22) + germ(1010, 130, 18, "#e5533d") + germ(1500, 180, 24) + germ(2480, 150, 20, "#e5533d") + germ(2700, 260, 24);
  main += at(765, `<path d="M-120 588 V470 H120 V588Z" fill="#b9a58c" ${line(8)}/><path d="M-120 510 H120 M-60 470 V510 M40 470 V510 M-10 510 V588" ${line(5)}/><g transform="rotate(-8 0 430)"><rect x="-70" y="396" width="104" height="54" rx="10" fill="#e5533d" ${line(7)}/><rect x="34" y="406" width="42" height="34" fill="#e9eef2" ${line(6)}/><path d="M46 416 h12 M46 430 h12" ${line(4)}/></g>${label(0, 562, "落とし物", 30)}`, 140);
  const house = (c: string, d: string, wall: string): string => `<path d="M-230 588 V310 H230 V588Z" fill="${wall}" ${line(8)}/><path d="M-290 324 Q0 60 290 324Z" fill="${c}" ${line(8)}/><path d="M110 176 Q220 230 290 324 H190 Q170 240 110 176Z" fill="${d}"/><path d="M-60 588 V430 Q-60 380 0 380 Q60 380 60 430 V588Z" fill="#8a5a3a" ${line(7)}/><rect x="-190" y="380" width="90" height="84" rx="10" fill="#ffe9b0" ${line(6)}/><rect x="104" y="380" width="90" height="84" rx="10" fill="#ffe9b0" ${line(6)}/>`;
  main += at(1240, house("#e08b68", "#bd6448", "#fff3d3") + `<path d="M-190 422 h90 M-145 380 v84 M104 422 h90 M149 380 v84" ${line(4)}/>` + board(0, 214, 230, "フォルの家", 36), 280);
  main += at(1730, notice(0, 270, 340, "村の人気アプリ", ["「充電が2倍もつ！」", "利用者 0人"], "#e4f5e6"), 170);
  main += at(2210, house("#7fd0c0", "#4ea899", "#fffaf0") + `<circle cx="0" cy="236" r="52" fill="#fff" ${line(7)}/><path d="M-28 236 h56 M0 208 v56" stroke="#e5533d" stroke-width="18" stroke-linecap="round"/>` + board(0, 306, 220, "ワク医院", 38), 280);
  // 村を囲む壁の穴
  main += `<path d="M2560 590 V250 h70 v-36 h70 v36 h70 v340Z" fill="#b9a58c" ${line(8)}/>${times(6, (r) => times(2, (i) => `<path d="M${2584 + i * 94 + (r % 2) * 30} ${296 + r * 48} h50" stroke="#93806a" stroke-width="6" stroke-linecap="round"/>`))}<g class="holes">${[[2612, 330], [2706, 404], [2630, 486]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#26203a" ${line(6)}/>`).join("")}</g>`;
  main += at(2970, exit("図書館へ", 230, "#b9a58c", "#93806a", "#5a7fa8"), 220);
  return layers(far, mid, main);
}

// ---- 4章 凍った図書館 ----
export const ICE_SKY = "linear-gradient(#5a86b8,#a9d2e8 70%)";
export function iceLayers(): Layer[] {
  const C = ["#e5533d", "#59b67f", "#ffd23f", "#6fa8dc", "#b79ae0"];
  const shelf = (x: number, w: number, rows: number, c: string): string => `<rect x="${x}" y="${560 - rows * 92}" width="${w}" height="${rows * 92}" fill="${c}"/>` + times(rows, (r) => times(Math.floor((w - 20) / 30), (k) => `<rect x="${x + 12 + k * 30}" y="${490 - r * 92 + (k % 3) * 7}" width="22" height="${62 - (k % 3) * 7}" rx="3" fill="${["#8fb4d4", "#a9c8e2", "#7da4c8"][(k + r) % 3]}"/>`));
  const ice = (x: number, w: number): string => `<path d="M${x} 0 ${times(Math.floor(w / 40), (i) => `l20 ${46 + ((i * 37) % 60)} l20 ${-46 - ((i * 37) % 60)} `)}Z" fill="#e6f6fd" opacity=".9"/>`;
  const far = times(6, (i) => shelf(i * 380, 300, 5, "#6f97c0"));
  const mid = times(7, (i) => shelf(i * 450 + 60, 260, 4, "#5f88b4")) + ice(0, 3000);
  let main = ground("#d8edf6", "#a9cfe2", "#6f9cbc") + times(16, (i) => `<path d="M${40 + i * 205} 600 l50 -16 M${90 + i * 205} 624 l70 -20" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`);
  const frozen = (body: string, w: number, y: number): string => `${body}<g class="ice"><path d="M${-w} 590 L${-w - 14} ${y + 60} L${-w + 40} ${y - 10} L0 ${y - 34} L${w - 30} ${y - 6} L${w + 14} ${y + 70} L${w} 590Z" fill="#bfe6f7" opacity=".62" ${line(7)}/><path d="M${-w + 34} ${y + 50} L${-w + 90} ${y + 10} M${-w + 34} ${y + 96} L${-w + 60} ${y + 76} M${w - 60} 540 L${w - 24} 500" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
  main += at(765, frozen(`<rect x="-120" y="330" width="240" height="258" rx="10" fill="#c98d45" ${line(8)}/><path d="M-100 350 H100 V450 H-100Z M-100 470 H100 V570 H-100Z" fill="#8a5a3a" ${line(5)}/>${times(5, (i) => `<rect x="${-90 + i * 36}" y="366" width="28" height="82" rx="4" fill="${C[i]}" ${line(4)}/><rect x="${-90 + i * 36}" y="486" width="28" height="82" rx="4" fill="${C[(i + 2) % 5]}" ${line(4)}/>`)}`, 150, 320), 170);
  // 大きな本だな
  main += at(1240, frozen(`<rect x="-240" y="190" width="480" height="398" rx="12" fill="#c98d45" ${line(8)}/>${times(3, (r) => `<rect x="-216" y="${212 + r * 124}" width="432" height="108" fill="#8a5a3a" ${line(5)}/>${times(11, (i) => `<rect x="${-208 + i * 38}" y="${228 + r * 124 + ((i + r) % 3) * 8}" width="30" height="${90 - ((i + r) % 3) * 8}" rx="4" fill="${C[(i * 2 + r) % 5]}" ${line(4)}/>`)}`)}`, 270, 180) + board(0, 88, 270, "思い出の棚", 40), 290);
  main += at(1730, notice(0, 270, 330, "貸し出しの記録", ["日記 21:52", "借りた人 パチ？"]), 170);
  // 受付
  main += at(2210, `${pole(-80, 254)}${pole(80, 254)}<path d="M-250 588 V460 H250 V588Z" fill="#c98d45" ${line(8)}/><path d="M-274 440 H274 V476 H-274Z" fill="#e8b36b" ${line(7)}/><path d="M-200 440 V300 H-60 V440Z" fill="#8fc7e8" ${line(7)}/><path d="M-180 320 H-80 V420 H-180Z" fill="#eef3f7"/>${[0, 1, 2].map((i) => `<rect x="60" y="${412 - i * 28}" width="${130 - i * 12}" height="28" rx="5" fill="${C[i]}" ${line(5)}/>`).join("")}${board(0, 190, 240, "受付", 42)}`, 280);
  main += at(2970, exit("鍵の工房へ", 270, "#c98d45", "#a87032", "#7a3b2e"), 220);
  return layers(far, mid, main);
}

// ---- 5章 2つの鍵の工房 ----
export const FORGE_SKY = "linear-gradient(#4a2a3e,#8a4a44 60%,#d98a52 95%)";
const key = (c: string, s = 1, r = 0): string => `<g transform="rotate(${r}) scale(${s})"><circle r="26" fill="none" ${line(22)}/><path d="M24 0 H96 M70 0 v22 M92 0 v22" fill="none" ${line(22)}/><circle r="26" fill="none" stroke="${c}" stroke-width="12"/><path d="M24 0 H96 M70 0 v22 M92 0 v22" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/></g>`;
export function forgeLayers(): Layer[] {
  const gear = (x: number, y: number, r: number, c: string): string => `<g transform="translate(${x} ${y})"><g class="fan" style="animation-duration:14s">${times(10, (i) => `<rect x="-14" y="${-r - 22}" width="28" height="40" rx="5" fill="${c}" transform="rotate(${i * 36})"/>`)}<circle r="${r}" fill="${c}"/></g><circle r="${r * 0.4}" fill="#5a3040"/></g>`;
  const far = times(6, (i) => gear(120 + i * 400, 170 + (i % 2) * 150, 90 + (i % 3) * 20, "#6e3d48"));
  const mid = times(8, (i) => `<path d="M${i * 390} 0 V${70 + (i % 3) * 40}" stroke="#5a3040" stroke-width="9"/><g transform="translate(${i * 390} ${110 + (i % 3) * 40})">${key("#b56a48", 0.9, 90)}</g><path d="M${i * 390 + 120} 560 V360 h170 v200Z" fill="#6e3d48"/><path d="M${i * 390 + 150} 560 v-90 q55 -60 110 0 v90Z" fill="#ff9d5c" class="glow"/>`);
  let main = ground("#c78f6a", "#9c6549", "#663f3a") + times(20, (i) => `<path d="M${i * 168} 543 l-34 105" ${line(3)} opacity=".3"/>`);
  main += at(765, `${pole(-120, 360)}${pole(120, 360)}<path d="M-160 588 V470 H160 V588Z" fill="#c98d45" ${line(8)}/><path d="M-184 450 H184 V484 H-184Z" fill="#ffd23f" ${line(7)}/>${times(4, (i) => `<g transform="translate(${-128 + i * 78} 414)">${key("#ffd23f", 0.55, 0)}</g>`)}${board(0, 296, 330, "ご自由にどうぞ", 38)}`, 190);
  main += at(1240, `<path d="M-250 588 V230 H250 V588Z" fill="#d9a06a" ${line(8)}/><path d="M194 234 H246 V584 H194Z" fill="#b87c48"/><path d="M-290 240 L-230 130 H230 L290 240Z" fill="#e5533d" ${line(8)}/><path d="M-190 300 H190 V452 H-190Z" fill="#5a3040" ${line(7)}/>${times(4, (i) => `<g transform="translate(${-140 + i * 92} 340)">${key(i % 2 ? "#d5dcee" : "#ffd23f", 0.6, 60)}</g>`)}<path d="M-270 470 H270 V506 H-270Z" fill="#e8b36b" ${line(7)}/><path d="M-250 506 H250 V588 H-250Z" fill="#c98d45" ${line(7)}/>${board(0, 74, 330, "2つの鍵の工房", 40)}`, 300);
  main += at(1730, `<path d="M-130 588 V250 Q-130 180 0 180 Q130 180 130 250 V588Z" fill="#7a6bb5" ${line(8)}/><path d="M-90 588 V280 Q-90 224 0 224 Q90 224 90 280 V588Z" fill="#5a4d92" ${line(6)}/><circle cx="62" cy="420" r="10" fill="#ffd23f" ${line(4)}/><rect x="-104" y="300" width="208" height="104" rx="10" fill="#fffaf0" ${line(6)}/>${label(0, 342, "秘密鍵の部屋", 29)}${label(0, 384, "立入禁止", 32, "#b3370b")}`, 150);
  main += at(2210, `${pole(-90, 194)}${pole(90, 194)}<path d="M-230 588 V480 H230 V588Z" fill="#8b98a8" ${line(8)}/><path d="M-250 456 H250 V492 H-250Z" fill="#c3ced9" ${line(7)}/><g transform="rotate(-4 0 400)"><rect x="-150" y="250" width="240" height="196" rx="8" fill="#fffaf0" ${line(7)}/>${text(-126, 300, "また来てな。", 30)}${text(-126, 344, "パチ", 30)}<path d="M-120 410 q20 -40 34 0 t34 -6 t30 4 t34 -10" fill="none" stroke="#9a5fc0" stroke-width="8" stroke-linecap="round"/></g><path d="M150 456 V360 Q150 330 176 330 Q202 330 202 360 V456" fill="#e5533d" ${line(7)}/><path d="M130 440 H222 V458 H130Z" fill="#bd3c2c" ${line(6)}/>${board(0, 130, 230, "サインの机", 38)}`, 260);
  main += at(2970, exit("まん中の広場へ", 330, "#b56a48", "#8c4a34", "#26305e"), 220);
  return layers(far, mid, main);
}

// ---- 6章 ふたりのパチ ----
export const SQUARE_SKY = "linear-gradient(#171c45,#3a3f86 55%,#d97a8a 95%)";
export function squareLayers(): Layer[] {
  const far = times(34, (i) => `<circle cx="${(i * 197) % 2200}" cy="${20 + ((i * 71) % 330)}" r="${3 + (i % 3)}" fill="#fff6c9"/>`) + times(9, (i) => `<path d="M${i * 250} 560 v${-140 - ((i * 83) % 130)} h90 v-40 h50 v40 h60 v${140 + ((i * 83) % 130)}Z" fill="#2c3170"/>`);
  const mid = times(9, (i) => { const x = i * 345, h = 170 + ((i * 61) % 110); return `<path d="M${x} 560 v${-h} h190 v${h}Z" fill="#474b98"/>${times(6, (k) => `<rect x="${x + 26 + (k % 3) * 50}" y="${590 - h + (k > 2 ? 62 : 0)}" width="32" height="40" rx="5" fill="${(i + k) % 3 ? "#ffd98a" : "#33377c"}"/>`)}`; });
  let main = ground("#c9c4dc", "#9d96bb", "#5f5a86") + times(22, (i) => `<path d="M${i * 150} 543 l-26 105" ${line(3)} opacity=".25"/>`);
  const pillar = (x: number, c: string, d: string, t: string): string => `<g transform="translate(${x} 0)"><path d="M-62 588 V250 H62 V588Z" fill="${c}" ${line(8)}/><path d="M26 254 H58 V584 H26Z" fill="${d}"/><path d="M-84 250 V214 H84 V250Z M-84 588 V556 H84 V588Z" fill="${c}" ${line(7)}/>${[...t].map((ch, i) => label(-4, 330 + i * 56, ch, 46, "#fff")).join("")}<g class="crack"><path d="M-60 300 l34 24 l-18 30 l44 26 M60 440 l-30 20 l14 28 l-40 22" fill="none" ${line(5)}/></g></g>`;
  main += at(765, notice(0, 280, 330, "本日の見回り", ["異常なし 21:30", "異常なし 21:40"]), 170);
  main += at(1240, `${pillar(-200, "#6fa8dc", "#4c7fb0", "機密性")}${pillar(0, "#59b67f", "#3f8f62", "完全性")}${pillar(200, "#e5a13a", "#bd7a1c", "可用性")}<path d="M-310 214 L0 70 L310 214Z" fill="#fffaf0" ${line(8)}/>${label(0, 176, "情報を守る3本の柱", 32)}`, 310);
  main += at(1730, `${pole(-90, 330)}${pole(90, 330)}<rect x="-160" y="200" width="320" height="236" rx="14" fill="#fff3c4" ${line(8)}/>${label(0, 246, "この顔を見たら", 28)}<circle cx="0" cy="326" r="60" fill="#c9aeea" ${line(6)}/>${label(0, 350, "？", 70)}${label(0, 422, "ニセモノ注意", 28, "#b3370b")}`, 170);
  main += at(2210, `<path d="M-300 588 V500 H300 V588Z" fill="#7a6bb5" ${line(8)}/><path d="M-330 480 H330 V512 H-330Z" fill="#9a8bd0" ${line(7)}/><path d="M-300 480 V130 M300 480 V130" ${line(24)}/><path d="M-300 480 V130 M300 480 V130" stroke="#ffd23f" stroke-width="12"/><path d="M-320 130 Q0 60 320 130 V210 Q240 260 160 200 Q80 260 0 200 Q-80 260 -160 200 Q-240 260 -320 210Z" fill="#e5533d" ${line(8)}/>${label(0, 176, "本物はどっち？", 44, "#fff")}`, 340);
  main += at(2970, `<circle cx="0" cy="330" r="210" fill="#fff6c9" opacity=".3" class="glow"/><path d="M-150 590 V280 Q-150 140 0 140 Q150 140 150 280 V590Z" fill="#fff6c9" ${line(9)}/><path d="M-96 590 V300 Q-96 200 0 200 Q96 200 96 300 V590Z" fill="#fff" ${line(6)}/>${board(0, 60, 250, "外の世界", 42)}`, 200);
  return layers(far, mid, main);
}
