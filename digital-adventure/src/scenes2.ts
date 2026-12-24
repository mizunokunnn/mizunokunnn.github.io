/** 2〜6章の背景。どの章も、寄り道は x=820 と 1730、住人は 1240 と 2210、出口は 2970 のあたり */
import { bits, dot, hokorin, INK, line } from "./chars.ts";
import { at, board, label, pole, svg, times, type Layer } from "./scenes.ts";

export const W2 = 3260;
const ground = (a: string, b: string, c: string): string =>
  `<path d="M0 540 H${W2} V650 H0Z" fill="${a}"/><path d="M0 540 H${W2}" ${line(6)}/><path d="M0 650 H${W2} V696 H0Z" fill="${b}"/><path d="M0 696 H${W2} V900 H0Z" fill="${c}"/><path d="M0 650 H${W2} M0 696 H${W2}" ${line(5)}/>`;
const layers = (far: string, mid: string, main: string): Layer[] =>
  [{ depth: 0.25, svg: svg(2200, far) }, { depth: 0.5, svg: svg(3000, mid) }, { depth: 1, svg: svg(W2, main) }];
const px = (rows: string[], c: number, x: number, y: number, f: string): string => `<path fill="${f}" d="${bits(rows, c, x, y)}"/>`;
/** 次の場所への道しるべ */
const next = (t: string): string => at(2970, `${pole(-30, 420)}<path d="M-190 210 H110 L190 315 L110 420 H-190Z" fill="#fffaf0" ${line(9)}/>${label(-34, 332, t, 42)}`, 200);
const PXCLOUD = ["....###.....", "..#######...", ".##########.", "############"];

// ---- 2章 色の工房 ----
export const WORKS_SKY = "linear-gradient(#4a4470,#7d6ea0 55%,#d9b3b8 95%)";
export function worksLayers(): Layer[] {
  const far = times(9, (i) => `<path d="M${i * 250 - 40} 560 V${330 + (i % 3) * 40} h70 v-50 h60 v50 h80 V560Z" fill="#5f5686"/><rect x="${i * 250 + 10}" y="${400 + (i % 3) * 20}" width="36" height="44" rx="6" fill="#ffe9a0" opacity=".5"/>`);
  const mid = times(7, (i) => { const x = i * 430 + 40; return `<path d="M${x} 560 V300 h300 v260Z" fill="#8b7fae"/><path d="M${x + 20} 340 h260 M${x + 20} 430 h260" stroke="#5f5686" stroke-width="12"/>${times(4, (k) => `<path d="M${x + 38 + k * 62} ${k % 2 ? 424 : 334} v-46 h40 v46Z" fill="${["#c9c1dc", "#ddd6ea", "#b7accf", "#eee9f6"][k]}"/>`)}`; });
  let main = ground("#cbbfae", "#a3968a", "#6d6272") + times(20, (i) => `<circle cx="${60 + i * 167}" cy="${585 + (i % 3) * 22}" r="${8 + (i % 3) * 4}" fill="${["#b5a998", "#d9cfc0"][i % 2]}"/>`);
  // からの絵の具つぼ
  main += at(820, times(3, (i) => `<g transform="translate(${-130 + i * 130} 0)"><path d="M-50 588 Q-66 500 -40 460 H40 Q66 500 50 588Z" fill="#e9e2f2" ${line(7)}/><path d="M-46 456 h92 v18 h-92Z" fill="#c9bedb" ${line(6)}/><g class="lit-only"><path d="M-40 460 Q0 430 40 460Z" fill="${["#e5533d", "#ffd23f", "#3c7fd6"][i]}" ${line(6)}/><path d="M-20 474 q6 50 -2 60 q-14 4 -12 -60Z" fill="${["#e5533d", "#ffd23f", "#3c7fd6"][i]}"/></g></g>`), 210);
  // 光の舞台
  main += at(1330, `<path d="M-230 588 V250 Q0 120 230 250 V588Z" fill="#3d3560" ${line(9)}/><path d="M-200 584 V268 Q0 150 200 268 V584Z" fill="#26203a"/><circle cx="0" cy="330" r="66" fill="#5fce7e" opacity=".75"/><circle cx="-44" cy="404" r="66" fill="#ff7a66" opacity=".75"/><circle cx="44" cy="404" r="66" fill="#62a8ff" opacity=".75"/><path d="M0 340 L-28 392 Q0 412 28 392Z" fill="#fff"/>${board(0, 120, 270, "光の舞台", 40)}`, 270);
  // しま模様の夕焼けの絵
  main += at(1730, `${pole(-110, 420)}${pole(110, 420)}<rect x="-170" y="180" width="340" height="250" rx="10" fill="#c98d45" ${line(9)}/>${times(4, (i) => `<rect x="-146" y="${204 + i * 50}" width="292" height="51" fill="${["#4b3f78", "#8a5a86", "#d9826f", "#ffc07a"][i]}"/>`)}<circle cx="0" cy="366" r="30" fill="#ffd23f" ${line(5)}/><path d="M-146 404 V380 Q-60 360 20 382 T146 374 V404Z" fill="${INK}"/>`, 190);
  // 明るさの階段
  main += at(2380, times(4, (i) => `<rect x="${-170 + i * 90}" y="${520 - i * 84}" width="90" height="${68 + i * 84}" fill="${["#4a4358", "#837b94", "#bdb6ca", "#f4f0fa"][i]}" ${line(7)}/>${label(-125 + i * 90, 574, String(i), 34, i < 2 ? "#fff" : INK)}`) + board(10, 140, 300, "明るさの階段", 38), 220);
  main += next("波の浜へ");
  return layers(far, mid, main);
}

// ---- 3章 波の浜 ----
export const BEACH_SKY = "linear-gradient(#8fd3e8,#d3eef0 45%,#ffe9c4 62%)";
export function beachLayers(): Layer[] {
  const far = `<circle cx="560" cy="150" r="60" fill="#fff3b0"/>` + px(PXCLOUD, 18, 180, 100, "#fff") + px(PXCLOUD, 14, 900, 170, "#fff") + px(PXCLOUD, 18, 1500, 90, "#fff") + `<path d="M0 400 H2200 V560 H0Z" fill="#5fb3cc"/>${times(18, (i) => `<path d="M${i * 124} ${430 + (i % 3) * 34} q20 -12 40 0 t40 0" fill="none" stroke="#a9dcea" stroke-width="6" stroke-linecap="round"/>`)}`;
  let w = "M0 480 ";
  for (let i = 0; i < 15; i++) w += "q50 -56 100 0 t100 0 ";
  const mid = `<path d="${w}V570 H0Z" fill="#3f9bb8"/><path d="${w}" fill="none" stroke="#e6f6fa" stroke-width="10" stroke-linecap="round"/>`;
  let main = ground("#f3dca6", "#d9bb7c", "#a98a58") + times(26, (i) => `<path d="M${50 + i * 126} ${584 + (i % 3) * 22} q14 -10 28 0" fill="none" stroke="#dcc084" stroke-width="6" stroke-linecap="round"/>`);
  // 糸電話
  main += at(820, `${pole(-150, 400)}${pole(150, 400)}<path d="M-120 380 H120" stroke="#e5533d" stroke-width="5" class="glow"/><path d="M-190 340 h62 l-8 80 h-46Z" fill="#fff" ${line(7)}/><path d="M190 340 h-62 l8 80 h46Z" fill="#fff" ${line(7)}/><path d="M-60 366 q8 14 0 28 M0 360 q10 20 0 40 M60 366 q8 14 0 28" fill="none" stroke="#2f8fb0" stroke-width="5" stroke-linecap="round" class="glow"/>`, 200);
  // 打ち上げられたスピーカー
  main += at(1390, `<g transform="rotate(-6 0 560)"><rect x="-90" y="250" width="180" height="340" rx="18" fill="#7a4a2c" ${line(8)}/><circle cx="0" cy="330" r="46" fill="#26203a" ${line(6)}/><circle cx="0" cy="330" r="14" fill="#8b98a8"/><circle cx="0" cy="478" r="70" fill="#26203a" ${line(6)}/><circle cx="0" cy="478" r="22" fill="#8b98a8"/></g><g fill="none" stroke="#2f8fb0" stroke-width="8" stroke-linecap="round" class="glow"><path d="M120 280 q34 50 0 100 M152 256 q54 74 0 148"/></g>`, 170);
  main += at(1730, `${pole(-120, 440)}${pole(120, 440)}<rect x="-190" y="190" width="380" height="260" rx="16" fill="#fffaf0" ${line(8)}/>${label(0, 240, "聞こえる高さ", 34, "#b3370b")}<path d="M-160 330 H160" ${line(6)}/>${([["人", 40, "#ff9d8c"], ["犬", 95, "#ffd23f"], ["イルカ", 150, "#8fc7e8"]] as const).map(([n, x, c], i) => `<path d="M-160 ${290 + i * 48} H${x - 10}" stroke="${c}" stroke-width="24"/><text x="-154" y="${299 + i * 48}" font-size="25" font-weight="700" fill="${INK}">${n}</text>`).join("")}`, 190);
  // 合図の旗
  main += at(2390, times(5, (i) => `<path d="M${-160 + i * 80} 590 V270" ${line(9)}/><path d="M${-160 + i * 80} 272 l46 20 -46 20Z" fill="#e5533d" ${line(5)}/>`) + `<path d="M-180 440 Q-130 300 -80 380 T20 440 T120 360 T190 420" fill="none" stroke="#2f8fb0" stroke-width="12" stroke-linecap="round"/>${board(0, 160, 300, "合図の旗", 40)}`, 210);
  main += next("織り場へ");
  return layers(far, mid, main);
}

// ---- 4章 0と1の織り場 ----
export const LOOM_SKY = "linear-gradient(#1f2350,#3f3f86 60%,#8a7bc4)";
export function loomLayers(): Layer[] {
  const far = times(24, (i) => `<rect x="${(i * 283) % 2180}" y="${40 + ((i * 97) % 300)}" width="10" height="10" fill="#fff6c9"/>`) + `<path d="M420 90 h80 v20 h20 v20 h20 v60 h-20 v20 h-20 v20 h-80 v-20 h40 v-20 h20 v-60 h-20 v-20 h-40Z" fill="#ffeaa0"/>` + times(8, (i) => `<path d="M${i * 290 - 40} 560 V${420 - (i % 2) * 60} h60 v-40 h100 v40 h60 V560Z" fill="#34367a"/>`);
  const mid = times(9, (i) => `<path d="M${i * 350 + 20} 60 V560 M${i * 350 + 270} 60 V560" stroke="#5a5aa6" stroke-width="16"/>${times(7, (k) => `<path d="M${i * 350 + 50 + k * 32} 90 V470" stroke="${(k * 5 + i * 3) % 7 < 3 ? "#26203a" : "#e8e4f6"}" stroke-width="12"/>`)}<path d="M${i * 350} 90 h290 M${i * 350} 470 h290" stroke="#5a5aa6" stroke-width="18"/>`);
  let main = ground("#b9a9d8", "#8a7bb5", "#544a80") + times(20, (i) => label(80 + i * 164, 606 + (i % 3) * 18, i % 3 ? "0" : "1", 30, "#9585bf"));
  const A = [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"];
  main += at(820, `${pole(-140, 180)}${pole(140, 180)}<path d="M-170 180 H170" ${line(16)}/><rect x="-116" y="190" width="232" height="270" fill="#fff" ${line(8)}/>${px(A, 32, -96, 214, INK)}`, 200);
  // 織り機
  main += at(1420, `<path d="M-190 588 V210 M190 588 V210" ${line(28)}/><path d="M-190 588 V210 M190 588 V210" stroke="#c98d45" stroke-width="15"/><path d="M-226 210 H226" ${line(32)}/><path d="M-226 210 H226" stroke="#e8b36b" stroke-width="19"/>${times(16, (k) => `<path d="M${-150 + k * 20} 228 V400" stroke="${(k * 7) % 5 < 2 ? INK : "#fff"}" stroke-width="9"/>`)}<rect x="-160" y="400" width="320" height="120" fill="#fff" ${line(8)}/>${px(["##..##.#.##.#..#", "#.##..##.#..##.#", ".##.#.#..##.#.##", "#..##.##.#.#..#.", "##.#..#.##..##.#"], 19, -152, 412, INK)}<path d="M-216 392 H216" ${line(18)}/><path d="M-216 392 H216" stroke="#e8b36b" stroke-width="7"/>${board(0, 110, 280, "織り機", 42)}`, 240);
  // 8通りの電球
  main += at(1730, `${pole(-90, 430)}${pole(90, 430)}<rect x="-140" y="180" width="280" height="260" rx="16" fill="#26203a" ${line(8)}/>${times(8, (r) => { const x = r < 4 ? -66 : 66, y = 220 + (r % 4) * 56; return times(3, (k) => `<circle cx="${x - 36 + k * 36}" cy="${y}" r="13" fill="${(r >> (2 - k)) & 1 ? "#ffd23f" : "#5a5273"}" stroke="#8a7bb5" stroke-width="3"/>`); })}`, 170);
  // 大きな台ばかり
  main += at(2400, `<path d="M-180 588 V540 H180 V588Z" fill="#5fae9d" ${line(8)}/><path d="M-26 540 V470 h52 v70Z" fill="#9fb0c0" ${line(7)}/><path d="M-210 440 H210 L180 474 H-180Z" fill="#dfe7ee" ${line(8)}/><g class="lit-only"><rect x="-140" y="250" width="280" height="190" rx="20" fill="#fff" ${line(8)}/>${px(["#.##.#.##..#", "##..#.##.#.#", ".#.##..#.##.", "#..#.##.#.##", ".##.#.#..##.", "##.#.##.#..#"], 21, -126, 282, INK)}</g>${board(0, 140, 320, "重さをはかる所", 36)}`, 240);
  main += next("峠の道へ");
  return layers(far, mid, main);
}

// ---- 5章 ぺちゃんこ峠 ----
export const PASS_SKY = "linear-gradient(#f3a98f,#ffd9ae 50%,#fff0cf)";
export function passLayers(): Layer[] {
  const peak = (x: number, h: number, c: string, s: number): string => { let d = `M${x} 560 `; for (let i = 0; i < 6; i++) d += `h${s} v${-h / 6} `; d += `h${s} `; for (let i = 0; i < 6; i++) d += `v${h / 6} h${s} `; return `<path d="${d}Z" fill="${c}"/><path d="M${x + s * 5} ${560 - (h * 5) / 6} h${s} v${-h / 6} h${s} v${h / 6} h${s} v${h / 14} h${-s * 3}Z" fill="#fffaf0"/>`; };
  const far = peak(-60, 330, "#d98f86", 40) + peak(460, 400, "#d08279", 46) + peak(1050, 340, "#d98f86", 42) + peak(1560, 410, "#d08279", 46);
  const mid = times(7, (i) => peak(i * 440 - 80, 170 + (i % 3) * 40, "#b9826f", 34)) + px(PXCLOUD, 14, 300, 120, "#fff6e6") + px(PXCLOUD, 14, 1300, 90, "#fff6e6") + px(PXCLOUD, 14, 2200, 140, "#fff6e6");
  let main = ground("#d9b48c", "#b58a66", "#7d5c4c") + times(24, (i) => `<path d="M${40 + i * 138} ${590 + (i % 3) * 22} h24 v-12 h22 v12 h24" fill="none" stroke="#b98f69" stroke-width="7"/>`);
  // ふとんと圧縮袋
  main += at(820, `<path d="M-200 588 V450 Q-200 410 -160 410 H-40 Q0 410 0 450 V588Z" fill="#ff9d8c" ${line(8)}/><path d="M-196 500 H-4 M-196 546 H-4" ${line(6)}/><path d="M-160 414 v80" ${line(5)}/><path d="M40 588 V540 H210 V588Z" fill="#cfe9f5" ${line(8)}/><path d="M50 554 H200 M50 570 H200" stroke="#ff9d8c" stroke-width="10"/><circle cx="184" cy="532" r="12" fill="#3c7fd6" ${line(5)}/><path d="M-10 380 q60 -60 120 40 m-26 -14 l28 18 8 -32" fill="none" ${line(8)}/>`, 220);
  // 圧縮機
  main += at(1420, `<path d="M-170 588 V230 H170 V588" fill="none" ${line(30)}/><path d="M-170 588 V230 H170 V588" fill="none" stroke="#8b98a8" stroke-width="16"/><path d="M-24 230 h48 v110 h-48Z" fill="#c3ced9" ${line(7)}/><path d="M-130 340 H130 V396 H-130Z" fill="#e5533d" ${line(8)}/><rect x="-100" y="500" width="200" height="40" rx="8" fill="#fff" ${line(6)}/>${px(["#.##.##.#.", ".#..#.##.#"], 18, -90, 503, INK)}<path d="M-150 540 H150 V588 H-150Z" fill="#53657a" ${line(8)}/>${board(0, 130, 300, "ぎゅうっと機", 38)}`, 230);
  // 何度も保存した写真
  main += at(1730, `${pole(0, 440)}${[0, 1, 2].map((i) => `<g transform="translate(${-180 + i * 122} 210)"><rect width="116" height="150" rx="8" fill="#fffaf0" ${line(6)}/>${i === 0 ? `<circle cx="58" cy="66" r="34" fill="#e5533d" ${line(5)}/><path d="M58 34 q4 -18 18 -16" fill="none" ${line(5)}/>` : px(i === 1 ? ["..##..", ".####.", "######", "######", ".####.", "..##.."] : [".#.", "###", ".#."], i === 1 ? 12 : 24, 22, 30, i === 1 ? "#dd6a55" : "#c98a78")}${label(58, 138, ["1回", "10回", "50回"][i]!, 24)}</g>`).join("")}<path d="M-190 400 H190 V446 H-190Z" fill="#fffaf0" ${line(7)}/>${label(0, 434, "省きながら保存した回数", 27)}`, 190);
  // ハブキチの店
  main += at(2370, `<path d="M-180 588 V300 H180 V588Z" fill="#f3d9a8" ${line(8)}/><path d="M-220 310 L-180 200 H180 L220 310Z" fill="#7cc576" ${line(8)}/>${times(4, (i) => `<path d="M${-150 + i * 90} 204 l-12 102 h40 l6 -102Z" fill="#fffaf0"/>`)}<path d="M-110 360 H110 V480 H-110Z" fill="#7a4a2c" ${line(7)}/><path d="M-200 480 H200 V516 H-200Z" fill="#e8b36b" ${line(7)}/>${board(0, 110, 300, "省く屋", 42)}`, 230);
  // 細い門
  main += at(3010, `<path d="M-230 590 V170 h60 v-40 h90 v-40 h160 v40 h90 v40 h60 V590Z" fill="#a9705c" ${line(9)}/><path d="M-60 590 V360 Q-60 300 0 300 Q60 300 60 360 V590Z" fill="#fff0cf" ${line(8)}/>${board(0, 180, 360, "20,000バイトまで", 36)}`, 260);
  return layers(far, mid, main);
}

// ---- 6章 ぱらぱら劇場 ----
export const THEATER_SKY = "linear-gradient(#3a1f3d,#7a3348 60%,#b3564f)";
export function theaterLayers(): Layer[] {
  const far = times(15, (i) => `<path d="M${i * 150} 0 Q${i * 150 + 34} 300 ${i * 150} 560 H${i * 150 + 80} Q${i * 150 + 110} 300 ${i * 150 + 80} 0Z" fill="#8f3a4a"/>`);
  const mid = times(13, (i) => `<g transform="translate(${i * 240 + 60} 0)"><path d="M0 0 V120" stroke="#3a2b3c" stroke-width="6"/><circle cy="146" r="60" fill="#ffe08a" opacity=".16" class="glow"/><circle cy="146" r="26" fill="#ffd98a" stroke="#3a2b3c" stroke-width="5"/></g>`) + times(16, (i) => `<path d="M${i * 190} 560 v-70 q0 -40 40 -40 h70 q40 0 40 40 v70Z" fill="#5a2740"/>`);
  let main = ground("#a85a4a", "#7d3f3a", "#4d2833") + times(22, (i) => `<path d="M${i * 150} 540 l-30 110" stroke="#94493d" stroke-width="5"/>`);
  main += at(820, `${pole(-90, 430)}${pole(90, 430)}<rect x="-150" y="170" width="300" height="280" rx="12" fill="#fffaf0" ${line(8)}/>${label(0, 216, "今夜の動画", 34, "#b3370b")}${times(3, (i) => `<rect x="${-126 + i * 86}" y="240" width="78" height="92" rx="4" fill="#fff" ${line(5)}/><circle cx="${-87 + i * 86}" cy="${304 - [0, 28, 6][i]!}" r="15" fill="#ffd23f" ${line(4)}/>`)}${label(0, 380, "絵を続けて", 30)}${label(0, 422, "見せるだけ！", 30)}`, 180);
  main += at(1400, `<path d="M-90 588 L-40 450 M90 588 L40 450" ${line(18)}/><rect x="-110" y="300" width="220" height="150" rx="16" fill="#53657a" ${line(8)}/><g class="fan"><circle cx="-60" cy="240" r="60" fill="#8b98a8" ${line(7)}/><path d="M-60 184 V296 M-116 240 H-4" ${line(6)}/></g><g class="fan"><circle cx="74" cy="250" r="48" fill="#8b98a8" ${line(7)}/><path d="M74 206 V294 M30 250 H118" ${line(6)}/></g><path d="M110 340 h50 v60 h-50Z" fill="#c3ced9" ${line(7)}/><path d="M164 330 L420 200 V540 L164 410Z" fill="#fff3b0" opacity=".3" class="glow"/>`, 170);
  main += at(1730, `<rect x="-170" y="330" width="340" height="250" rx="16" fill="#e9eef2" ${line(8)}/><rect x="-140" y="360" width="280" height="60" rx="8" fill="#26203a" ${line(5)}/>${label(0, 402, "何枚でもコピー", 32, "#8dff9e")}${times(4, (i) => `<g transform="translate(${-132 + i * 70} 440)"><rect width="58" height="76" fill="#fff" ${line(5)}/>${px([".#.#.", "#####", "#.#.#", "#####", ".#.#."], 9, 7, 14, INK)}</g>`)}<path d="M-150 536 H150" ${line(12)}/>`, 200);
  // 大舞台
  main += at(2300, `<rect x="-300" y="110" width="600" height="380" rx="8" fill="#26203a" ${line(9)}/><rect x="-270" y="138" width="540" height="330" fill="#fffaf0"/><g class="lit-only"><path d="M-270 400 Q-120 350 40 390 T270 380 V468 H-270Z" fill="#a6d977"/><circle cx="190" cy="200" r="34" fill="#ffd23f" ${line(5)}/><path d="M-270 138 H270 V200 H-270Z" fill="#a9dcef" opacity=".5"/></g><path d="M-330 80 H330 V130 Q275 170 220 130 Q165 170 110 130 Q55 170 0 130 Q-55 170 -110 130 Q-165 170 -220 130 Q-275 170 -330 130Z" fill="#e5533d" ${line(8)}/><path d="M-330 120 Q-250 330 -330 588 H-270 Q-230 330 -266 130Z M330 120 Q250 330 330 588 H270 Q230 330 266 130Z" fill="#e5533d" ${line(8)}/>`, 330);
  main += at(2970, `<circle cx="0" cy="370" r="230" fill="#fff6c9" opacity=".25" class="glow"/><path d="M-130 590 V290 Q-130 170 0 170 Q130 170 130 290 V590Z" fill="#fff6c9" ${line(9)}/><path d="M-100 588 V296 Q-100 200 0 200 Q100 200 100 296 V588Z" fill="#fff"/>${board(0, 92, 240, "出口", 44)}`, 200);
  return layers(far, mid, main);
}
/** 結末：画面の中の、写し終えた絵 */
export const savedPicture = (): string => `<rect width="400" height="250" fill="#fffaf0"/><path d="M0 180 H100 V170 H220 V180 H320 V170 H400 V250 H0Z" fill="#a6d977"/><path d="M0 0 H400 V90 H0Z" fill="#a9dcef" opacity=".5"/><rect x="312" y="24" width="50" height="50" fill="#ffd23f"/><g transform="translate(24 78) scale(.5)">${hokorin("happy")}</g><g transform="translate(216 76) scale(.5)">${dot("happy")}</g>`;
