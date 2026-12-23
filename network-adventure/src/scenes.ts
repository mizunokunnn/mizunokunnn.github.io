/** 背景の絵。世界の高さは900、足もとは y=560。 */
import { INK, line } from "./chars.ts";

export interface Layer { depth: number; svg: string }

export const svg = (w: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="900" viewBox="0 0 ${w} 900" aria-hidden="true">${body}</svg>`;
export const shade = (rx: number): string => `<ellipse cx="0" cy="592" rx="${rx}" ry="16" fill="#1d1836" opacity=".35"/>`;
export const label = (x: number, y: number, t: string, size = 34, fill = INK): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;

/** 大きなコンデンサー（電気をためる部品）を塔に見立てる */
const tower = (x: number, w: number, h: number, c: string): string =>
  `<path d="M${x} 560 V${560 - h} Q${x} ${536 - h} ${x + 24} ${536 - h} H${x + w - 24} Q${x + w} ${536 - h} ${x + w} ${560 - h} V560Z" fill="${c}"/>`;

export const parcel = (x: number, y: number, w: number, h: number, c = "#e8b36b", d = "#c98d45"): string =>
  `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="8" fill="${c}"/><path d="M${w * 0.74} 0 H${w - 8} Q${w} 0 ${w} 8 V${h - 8} Q${w} ${h} ${w - 8} ${h} H${w * 0.74}Z" fill="${d}"/>
   <path d="M${w * 0.4} 0 h${w * 0.18} v${h} h${-w * 0.18}Z" fill="#fff3d3"/><rect width="${w}" height="${h}" rx="8" fill="none" ${line(6)}/></g>`;

export const STATION_W = 2960;
export function stationLayers(): Layer[] {
  let far = "", mid = "", main = "";
  for (let i = 0; i < 9; i++) {
    const x = i * 230;
    far += tower(x + 20, 110, 170 + (i % 3) * 70, "#54498a") + `<path d="M${x + 150} 560 V430 h64 v130Z" fill="#54498a"/><path d="M${x + 60} 0 v${90 + (i % 2) * 60} h40 v${-90 - (i % 2) * 60}Z" fill="#54498a"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 330;
    mid += tower(x + 30, 130, 120 + ((i * 2) % 3) * 60, "#6a5ea6") + `<rect x="${x + 190}" y="452" width="120" height="110" rx="10" fill="#6a5ea6"/>`;
    for (let k = 0; k < 4; k++) mid += `<path d="M${x + 204 + k * 26} 440 v14" stroke="#6a5ea6" stroke-width="9"/>`;
    for (let k = 0; k < 3; k++) mid += `<rect x="${x + 208 + k * 32}" y="478" width="18" height="18" rx="4" fill="#ffd98a" opacity=".6"/>`;
  }
  // 緑の基板と、金色の配線
  const W = STATION_W;
  main += `<path d="M0 540 H${W} V650 H0Z" fill="#5fb592"/><path d="M0 540 H${W}" ${line(6)}/><path d="M0 650 H${W} V690 H0Z" fill="#3f8f73"/><path d="M0 690 H${W} V712 H0Z" fill="#e6c25a"/><path d="M0 712 H${W} V900 H0Z" fill="#2f5f58"/>
    <path d="M0 650 H${W} M0 690 H${W} M0 712 H${W}" ${line(5)}/>
    <path d="M0 622 H560 l30 -30 H1180 l30 30 H2100 l30 -30 H${W} M240 594 H420 l28 28 M1500 594 H1960" fill="none" stroke="#f0d060" stroke-width="8" stroke-linejoin="round"/>`;
  for (let x = 90; x < W; x += 370) main += `<circle cx="${x}" cy="622" r="13" fill="#2f5f58" stroke="#f0d060" stroke-width="8"/><circle cx="${x + 120}" cy="800" r="24" fill="#3f8f73"/><rect x="${x + 210}" y="770" width="90" height="54" rx="8" fill="#3f8f73"/>`;
  // つり下がった電球の列
  for (let x = 180; x < W; x += 420) main += `<path d="M${x} -10 V96" ${line(6)}/><circle cx="${x}" cy="150" r="92" fill="#ffe08a" opacity=".16" class="glow"/><path d="M${x - 44} 132 Q${x - 40} 92 ${x} 92 Q${x + 40} 92 ${x + 44} 132Z" fill="#e5533d" ${line(6)}/><path d="M${x - 18} 134 a18 18 0 0 0 36 0Z" fill="#fff3c4" ${line(5)}/>`;

  // 通信ランプ
  main += `<g transform="translate(620 0)">${shade(62)}<path d="M-22 588 V430 M22 588 V430" ${line(16)}/><path d="M-22 588 V430 M22 588 V430" stroke="#d8dfe6" stroke-width="6" stroke-linecap="round"/>
    <g class="link"><circle cx="0" cy="362" r="96" fill="#ffd98a" opacity=".3"/></g><path d="M-52 436 V360 C-52 288 52 288 52 360 V436Z" fill="#ffa63d" ${line(7)}/><path d="M-62 420 h124 v26 h-124Z" fill="#d07a1c" ${line(7)}/><path d="M-30 392 V360 Q-28 328 -4 322" fill="none" stroke="#fff0cf" stroke-width="10" stroke-linecap="round"/></g>`;

  // 荷造り所
  let awn = "";
  for (let i = 0; i < 6; i++) {
    const x = -198 + i * 66;
    awn += `<path d="M${x} 236 h66 v66 a33 30 0 0 1 -66 0Z" fill="${i % 2 ? "#fff3d3" : "#e5533d"}" ${line(6)}/>`;
  }
  main += `<g transform="translate(1040 0)">${shade(220)}<path d="M-176 580 V260 M176 580 V260" ${line(24)}/><path d="M-176 580 V260 M176 580 V260" stroke="#c98d45" stroke-width="12"/>
    <path d="M-160 300 H160 V470 H-160Z" fill="#7a5a86"/><path d="M-140 372 H140" ${line(12)}/>${parcel(-126, 312, 62, 54)}${parcel(-52, 326, 48, 40, "#8bd8a0", "#59b67f")}${parcel(14, 306, 74, 60)}
    <path d="M-206 456 H206 V492 H-206Z" fill="#e8b36b" ${line(7)}/><path d="M-190 492 H190 V584 H-190Z" fill="#c98d45" ${line(7)}/><path d="M-96 496 V580 M0 496 V580 M96 496 V580" ${line(4)}/>
    <g transform="translate(-128 440)"><circle r="27" fill="#fff3d3" ${line(6)}/><circle r="10" fill="#7a5a86" ${line(5)}/></g>
    ${awn}<rect x="-120" y="166" width="240" height="64" rx="14" fill="#fffaf0" ${line(7)}/>${label(0, 211, "荷造り所", 40)}</g>`;

  // ベルトコンベヤー
  let boxes = "";
  for (let i = 0; i < 5; i++) boxes += parcel(1080 + i * 200, 404, 92, 74, ["#e8b36b", "#8bd8a0", "#8fc7e8"][0], "#c98d45");
  main += `<clipPath id="bc"><rect x="1300" y="380" width="460" height="110"/></clipPath><g transform="translate(1530 0)"><ellipse cx="0" cy="592" rx="260" ry="14" fill="#1d1836" opacity=".3"/><path d="M-180 500 V586 M0 500 V586 M180 500 V586" ${line(20)}/><path d="M-180 500 V586 M0 500 V586 M180 500 V586" stroke="#8b98a8" stroke-width="9"/></g>
    <g clip-path="url(#bc)"><g class="belt">${boxes}</g></g><rect x="1280" y="478" width="500" height="50" rx="25" fill="#53657a" ${line(7)}/>`;
  for (let x = 1306; x <= 1760; x += 56) main += `<circle cx="${x}" cy="503" r="13" fill="#b9c5d2" ${line(4)}/>`;
  main += `<path d="M1262 380 h60 v112 h-60Z M1738 380 h60 v112 h-60Z" fill="#7a6bb5" ${line(7)}/>`;
  // 荷札のない、忘れられた荷物
  main += `<g transform="translate(1530 0)">${shade(74)}${parcel(-58, 498, 116, 92, "#b9a58c", "#93806a")}<g transform="rotate(-7 0 545)"><rect x="-30" y="520" width="60" height="48" rx="8" fill="#fff" ${line(5)}/>${label(0, 558, "？", 36)}</g></g>`;

  // 荷札マシン
  main += `<g transform="translate(2010 0)">${shade(180)}<path d="M-120 520 v66 M120 520 v66" ${line(34)}/><rect x="-164" y="262" width="328" height="272" rx="34" fill="#6fa8dc" ${line(8)}/><path d="M100 266 H130 Q160 266 160 296 V500 Q160 530 130 530 H60 Q128 420 100 266Z" fill="#4f86ba"/>
    <rect x="-126" y="300" width="190" height="104" rx="16" fill="#1d2a3a" ${line(6)}/><path d="M-100 330 h70 M-100 354 h132 M-100 378 h96" stroke="#8dff9e" stroke-width="9" stroke-linecap="round"/>
    <circle cx="110" cy="326" r="20" fill="#e5533d" ${line(6)}/><circle cx="110" cy="382" r="20" fill="#ffd23f" ${line(6)}/>
    <rect x="-126" y="432" width="200" height="22" rx="11" fill="#1d2a3a" ${line(5)}/><path d="M-96 444 h134 v96 l-22 18 h-90 l-22 -18Z" fill="#fffaf0" ${line(6)}/><circle cx="-29" cy="536" r="8" fill="${INK}"/><path d="M-72 474 h88 M-72 498 h60" ${line(6)}/>
    <path d="M-90 262 V214 M90 262 V214" ${line(12)}/><rect x="-110" y="150" width="220" height="70" rx="14" fill="#fffaf0" ${line(7)}/>${label(0, 200, "荷札", 44)}</g>`;

  // 冷やすファン
  let blades = "";
  for (let i = 0; i < 6; i++) blades += `<path d="M0 -18 C34 -40 46 -84 20 -112 C-14 -116 -30 -70 0 -18Z" transform="rotate(${i * 60})" fill="#8fa3b8" ${line(5)}/>`;
  main += `<g transform="translate(2370 250)"><rect x="-150" y="-150" width="300" height="300" rx="34" fill="#53657a" ${line(8)}/><circle r="126" fill="#1d2436" ${line(7)}/><g class="fan"><circle r="118" fill="none"/>${blades}</g><circle r="28" fill="#c3ced9" ${line(6)}/>${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a! * 126}" cy="${b! * 126}" r="10" fill="#c3ced9" ${line(4)}/>`).join("")}</g>`;

  // LANの差しこみ口
  let pins = "";
  for (let i = 0; i < 8; i++) pins += `<path d="M${-87 + i * 24} 236 h14 v84 q-7 12 -14 0Z" fill="#ffd23f" ${line(4)}/>`;
  main += `<g transform="translate(2770 0)"><path d="M-200 592 V190 Q-200 150 -160 150 H190 V592Z" fill="#c3ced9" ${line(8)}/><path d="M120 154 H190 V592 H120Z" fill="#94a4b4"/>
    <path d="M-130 590 V232 H-62 V204 H70 V232 H130 V590Z" fill="#17122c" ${line(8)}/><path d="M-60 590 L-20 420 H30 L70 590Z" fill="#3a3263"/><path d="M-30 470 H40 M-44 530 H54" stroke="#ffd23f" stroke-width="6"/>${pins}
    <circle cx="-164" cy="186" r="13" fill="#8dff9e" ${line(5)}/><circle cx="160" cy="186" r="13" fill="#ffa63d" ${line(5)}/></g>`;
  return [{ depth: 0.25, svg: svg(2100, far) }, { depth: 0.5, svg: svg(2900, mid) }, { depth: 1, svg: svg(W, main) }];
}

const SEND = `<path d="M376 354 h404 v68 h-404Z" fill="#fff" ${line(4)}/><text x="392" y="398" font-size="28" font-weight="700" fill="${INK}">ソラがきらいじゃない</text><rect class="caret" x="684" y="370" width="4" height="36" fill="${INK}"/>
  <g class="akey"><rect x="794" y="360" width="112" height="66" rx="14" fill="${INK}"/><rect x="794" y="352" width="112" height="66" rx="14" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><text x="850" y="396" text-anchor="middle" font-size="30" font-weight="700" fill="${INK}">送信</text></g>`;
const REPLY = `<path d="M560 262 h326 q14 0 14 14 v40 q0 14 -14 14 h-326 q-14 0 -14 -14 v-40 q0 -14 14 -14Z" fill="#c9efc4" ${line(4)}/><text x="562" y="306" font-size="28" font-weight="700" fill="${INK}">ソラがきらいじゃない</text>
  <g class="reply"><circle cx="394" cy="384" r="20" fill="#6fa8dc" ${line(4)}/><path d="M430 350 h404 q14 0 14 14 v40 q0 14 -14 14 h-404 q-10 0 -10 -10 v-48 q0 -10 10 -10Z" fill="#fff" ${line(4)}/><text x="442" y="394" font-size="27" font-weight="700" fill="${INK}">よかった！ ごめんね、また明日</text></g>`;

/** 夜の自分の部屋。送信ボタンだけ押せる */
export function roomSvg(reply = false): string {
  let stars = "", keys = "";
  for (let i = 0; i < 26; i++) stars += `<circle cx="${-840 + ((i * 487) % 2960)}" cy="${70 + ((i * 131) % 210)}" r="${2 + (i % 3)}" fill="#fff6c9"/>`;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11 - j; i++) keys += `<rect x="${404 + j * 20 + i * 44}" y="${604 + j * 40}" width="36" height="30" rx="7" fill="#fbf4e6" stroke="${INK}" stroke-width="4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect x="-900" width="3100" height="900" fill="#5b5390"/>
  ${[-560, 20, 1010, 1590].map((x) => `<rect x="${x}" y="60" width="250" height="300" rx="10" fill="#1f2350" ${line(8)}/>`).join("")}
  <g clip-path="url(#win)">${stars}<path d="M20 330 l50 -40 40 26 60 -56 100 70 v30 H20Z" fill="#343a72"/><circle cx="1180" cy="130" r="36" fill="#ffeaa0"/><circle cx="1164" cy="122" r="32" fill="#1f2350"/></g>
  <clipPath id="win">${[-560, 20, 1010, 1590].map((x) => `<rect x="${x + 4}" y="64" width="242" height="292" rx="8"/>`).join("")}</clipPath>
  ${[-560, 20, 1010, 1590].map((x) => `<path d="M${x + 125} 62 v296 M${x} 210 h250" ${line(7)}/>`).join("")}
  <path d="M-900 520 H2200 V900 H-900Z" fill="#a8693f"/><path d="M-900 520 H2200" ${line(8)}/><path d="M-900 544 H2200" stroke="#c98a58" stroke-width="16"/>
  <ellipse cx="640" cy="560" rx="470" ry="60" fill="#ffe2a0" opacity=".25"/>
  <path d="M588 470 h104 l14 56 h-132Z" fill="#8b98a8" ${line(7)}/><path d="M520 524 h240 v20 h-240Z" fill="#c3ced9" ${line(7)}/>
  <rect x="330" y="50" width="620" height="430" rx="26" fill="#46505f" ${line(8)}/><rect x="358" y="78" width="564" height="366" rx="10" fill="#eef3f7"/>
  <path d="M358 78 h564 v54 h-564Z" fill="#6fa8dc"/><circle cx="394" cy="105" r="17" fill="#fff"/><text x="424" y="115" font-size="28" font-weight="700" fill="#fff">ソラ</text>
  <circle cx="394" cy="196" r="20" fill="#6fa8dc" ${line(4)}/><path d="M430 160 h316 q16 0 16 16 v44 q0 16 -16 16 h-316 q-10 0 -10 -10 v-56 q0 -10 10 -10Z" fill="#fff" ${line(4)}/><text x="444" y="208" font-size="27" font-weight="700" fill="${INK}">ねえ、きらわれてる？</text>
  ${reply ? REPLY : SEND}
  <path d="M396 580 H884 Q906 580 906 602 V726 Q906 748 884 748 H396 Q374 748 374 726 V602 Q374 580 396 580Z" fill="#d8cbb6" ${line(8)}/>${keys}
  <path d="M950 420 q120 20 110 120 t150 130 H2200" fill="none" stroke="${INK}" stroke-width="22"/><path d="M950 420 q120 20 110 120 t150 130 H2200" fill="none" stroke="#8fc7e8" stroke-width="11"/></svg>`;
}

/** LANケーブルの中。2本ずつねじった線が4組（実物と同じ） */
export function cableLayers(): Layer[] {
  const W = 2600;
  let rings = "", wires = "";
  for (let x = 0; x < W; x += 200) rings += `<path d="M${x} -10 q70 300 0 920 h60 q70 -620 0 -920Z" fill="#4a4183"/>`;
  const wave = (y: number, h: number): string => `M0 ${y} q50 ${h} 100 0 ${"t100 0 ".repeat(W / 100 - 1)}`;
  const pair = (y: number, c: string): string =>
    [["#f7f3ea", -58], [c, 58]].map(([col, h]) => `<path d="${wave(y, h as number)}" fill="none" stroke="${INK}" stroke-width="42"/><path d="${wave(y, h as number)}" fill="none" stroke="${col}" stroke-width="29"/>`).join("");
  wires += pair(150, "#f0953a") + pair(330, "#5b9bd8") + pair(600, "#59b67f") + pair(760, "#9a6b48");
  let dash = "";
  for (let x = 40; x < W; x += 200) dash += `<path d="M${x} 440 h80 M${x + 70} 236 h60 M${x + 20} 690 h70" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>`;
  return [{ depth: 0, svg: svg(W, `<rect width="${W}" height="900" fill="#3a3263"/><g class="flow slow">${rings}</g>`) }, { depth: 0, svg: svg(W, `<g class="flow">${wires}${dash}</g>`) }];
}
