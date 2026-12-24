import { cheeks, face, line, type Mood } from "../../pc-adventure/src/chars.ts";

/** 案内役のペタリ。はがれかけた付せん */
export const peta = (mood: Mood = "normal"): string => `<path d="M104 262 v38 q-22 0 -24 20 h48 v-58Z M176 262 v58 h48 q-2 -20 -24 -20 v-38Z" fill="#ef6a5b" ${line()}/>
  <path d="M54 176 Q18 186 10 216 Q22 236 40 224 L62 206Z" fill="#ffc02e" ${line()}/>
  <g transform="rotate(16 276 110)"><path d="M264 48 h26 v108 l-13 26 l-13 -26Z" fill="#62a8ff" ${line()}/><path d="M264 48 v-16 q13 -12 26 0 v16Z" fill="#ff9f8f" ${line()}/><path d="M264 156 h26 l-13 26Z" fill="#ffe0c2" ${line(5)}/></g>
  <path d="M238 170 Q262 158 262 130 Q276 118 288 132 Q292 178 246 204Z" fill="#ffc02e" ${line()}/>
  <path d="M50 34 H250 V214 Q236 262 190 270 H50Z" fill="#ffd23f" ${line(8)}/><path d="M50 34 H250 V72 H50Z" fill="#ffc02e"/><path d="M50 34 H250 V214 Q236 262 190 270 H50Z" fill="none" ${line(8)}/>
  <path d="M250 214 Q214 212 200 220 Q204 244 190 270 Q236 262 250 214Z" fill="#fff0ae" ${line()}/>
  <path d="M104 12 h92 v40 h-92Z" fill="#a9e0d0" ${line()} opacity=".96"/>${cheeks(150, 176, 56, "#ff9f6a")}${face(mood, 150, 142, 36)}`;

const adult = (hair: string, extra: string, mood: Mood, c: string): string => `<path d="M60 322 Q62 214 150 208 Q238 214 240 322Z" fill="${c}" ${line(7)}/>${hair}<path d="M150 44 C210 44 236 82 234 126 C232 176 196 202 150 202 C104 202 68 176 66 126 C64 82 90 44 150 44Z" fill="#ffe0c2" ${line(7)}/>${cheeks(150, 158, 52)}${face(mood, 150, 134, 34)}${extra}`;
/** 売店の田村さん */
export const tamura = (mood: Mood = "happy"): string => adult(`<circle cx="150" cy="22" r="30" fill="#7a5038" ${line()}/>`, `<path d="M58 116 Q60 30 150 28 Q240 30 242 116 Q200 74 150 74 Q100 74 58 116Z" fill="#ef6a5b" ${line(7)}/><circle cx="112" cy="66" r="7" fill="#fff"/><circle cx="150" cy="54" r="7" fill="#fff"/><circle cx="188" cy="66" r="7" fill="#fff"/><path d="M112 226 V322 M188 226 V322 M112 262 H188" fill="none" ${line(6)}/>`, mood, "#fff3dc");
/** 5時間目の先生 */
export const teacher = (mood: Mood = "think"): string => adult("", `<path d="M62 124 Q54 26 150 24 Q246 26 238 124 Q222 84 190 72 Q140 92 92 78 Q70 92 62 124Z" fill="#5a6475" ${line(7)}/><circle cx="116" cy="134" r="27" fill="none" ${line(5)}/><circle cx="184" cy="134" r="27" fill="none" ${line(5)}/><path d="M143 134 H157" ${line(5)}/><path d="M150 214 L136 236 L150 312 L164 236Z" fill="#62a8ff" ${line(5)}/>`, mood, "#59b67f");

const stripes = (x: number, y: number, n: number, w: number, t: number): string => Array.from({ length: n }, (_, i) => `<path d="M${x + i * w} ${y} h${w} v${t} q${-w / 2} ${w * .45} ${-w} 0Z" fill="${i % 2 ? "#fff" : "#ef6a5b"}" stroke="#3a2b3c" stroke-width="6"/>`).join("");
const bread = (x: number, y: number, c = "#e2a052"): string => `<path d="M${x} ${y} q0 -34 38 -34 t38 34Z" fill="${c}" stroke="#3a2b3c" stroke-width="5"/><path d="M${x + 24} ${y - 26} l7 13 M${x + 42} ${y - 27} l7 13" stroke="#3a2b3c" stroke-width="4" stroke-linecap="round"/>`;
const COLORS = ["#62a8ff", "#59b67f", "#f28b82"];
/** 列に並ぶ人。足もとが 0,0 */
export const body = (grade: number): string => `<path d="M-13 0 V-17 Q-13 -29 0 -29 Q13 -29 13 -17 V0Z" fill="${COLORS[grade]}" stroke="#3a2b3c" stroke-width="3"/><circle cy="-36" r="11" fill="#ffe0c2" stroke="#3a2b3c" stroke-width="3"/><path d="M-11 -37 Q-11 -49 0 -49 Q11 -49 11 -37 Q0 -44 -11 -37Z" fill="#4a3a5e"/>`;
const crowd = (x: number, y: number, n: number, s: number, step: number): string => Array.from({ length: n }, (_, i) => `<g transform="translate(${x + i * step} ${y}) scale(${s})">${body((i * 2 + (y % 3)) % 3)}</g>`).join("");
const shelf = (x: number): string => `<rect x="${x}" y="190" width="290" height="330" rx="14" fill="#fff3dc" stroke="#3a2b3c" stroke-width="8"/>${[290, 390, 490].map((y, k) => `${[24, 106, 188].map((d, i) => bread(x + d, y - 6, (i + k) % 2 ? "#d98a3d" : "#efb968")).join("")}<path d="M${x + 10} ${y} H${x + 280}" stroke="#c98a4b" stroke-width="13"/>`).join("")}`;
/** パンの並ぶ売店と、その前の人だかり。題の字を重ねるので、真ん中はあけておく */
export const SCENE = `<rect width="1600" height="900" fill="#ffcf8a"/><path d="M0 560 H1600 V900 H0Z" fill="#e59a58"/><path d="M0 552 H1600 V580 H0Z" fill="#c9793a"/>${shelf(40)}${shelf(1270)}${stripes(-10, -10, 18, 90, 96)}${crowd(20, 884, 21, 2.3, 78)}`;

/** 列のようすを見せる場所（1000×400）。左が売店 */
export const HALL = `<rect width="1000" height="400" rx="14" fill="#ffe4b8"/><path d="M0 92 H1000 V386 Q1000 400 986 400 H14 Q0 400 0 386Z" fill="#f6cd94"/>${[260, 420, 580, 740].map((x) => `<rect x="${x}" y="14" width="96" height="62" rx="6" fill="#bfe6f5" stroke="#fff" stroke-width="6"/>`).join("")}
  <rect x="16" y="70" width="180" height="150" fill="#fff3dc" stroke="#3a2b3c" stroke-width="5"/><g transform="translate(68 92) scale(.27)">${tamura()}</g>${stripes(28, 46, 7, 26, 28)}<rect x="8" y="172" width="196" height="62" fill="#c9793a" stroke="#3a2b3c" stroke-width="5"/>${bread(20, 170)}<rect x="146" y="134" width="46" height="36" rx="5" fill="#5a6475" stroke="#3a2b3c" stroke-width="4"/><rect x="153" y="140" width="32" height="13" fill="#bdf0c8"/>`;

export const TAB = {
  find: '<circle cx="20" cy="20" r="13" fill="#bfe6f5"/><path d="M30 30 L42 42" stroke-width="6"/><path d="M20 13 V21 M20 26.500 V27" stroke="#d8483b" stroke-width="4"/>',
  storm: '<path d="M4 6 H34 V26 H20 L12 33 V26 H4Z" fill="#ffd23f"/><path d="M22 31 H36 L42 37 V31 H45 V15 H39" fill="#a9d1f5"/><path d="M12 13 H26 M12 19 H21"/>',
  group: '<rect x="3" y="5" width="42" height="38" rx="7" fill="#dcf5e3"/><path d="M9 12 H21 V23 H9Z M26 12 H38 V23 H26Z" fill="#ffd23f"/><path d="M9 28 H21 V38 H9Z" fill="#ffb0a3"/>',
  tree: '<path d="M16 24 H25 M25 9 V39 M25 9 H31 M25 24 H31 M25 39 H31"/><rect x="3" y="16" width="14" height="16" rx="3" fill="#ef6a5b"/><rect x="31" y="3" width="14" height="11" rx="3" fill="#a9d1f5"/><rect x="31" y="18.500" width="14" height="11" rx="3" fill="#a9d1f5"/><rect x="31" y="34" width="14" height="11" rx="3" fill="#a9d1f5"/>',
  pick: '<rect x="5" y="6" width="38" height="36" rx="5" fill="#fff"/><path d="M5 17 H43 M18 6 V42 M31 17 V42 M18 29 H43"/><path d="M22 23 L24 25 L28 20" stroke="#2d9a63" stroke-width="3.500"/>',
  plan: '<rect x="4" y="6" width="40" height="37" rx="5" fill="#fff"/><path d="M10 15 H22" stroke="#ef6a5b" stroke-width="6"/><path d="M19 25 H31" stroke="#62a8ff" stroke-width="6"/><path d="M28 35 H38" stroke="#59b67f" stroke-width="6"/>',
  act: '<path d="M24 6 A18 18 0 0 1 42 24" stroke="#ef6a5b" stroke-width="7"/><path d="M42 24 A18 18 0 0 1 24 42" stroke="#59b67f" stroke-width="7"/><path d="M24 42 A18 18 0 0 1 6 24" stroke="#62a8ff" stroke-width="7"/><path d="M6 24 A18 18 0 0 1 24 6" stroke="#ffc02e" stroke-width="7"/><path d="M19 1 L26 6 L19 12"/>',
  end: '<rect x="9" y="7" width="30" height="37" rx="5" fill="#8bd8a0"/><path d="M18 4 H30 V11 H18Z" fill="#fff"/><path d="M16 21 L20 25 L27 17 M17 35 H31"/>',
};
/** 解決策の小さな絵 */
export const PLAN_ART = {
  menu: '<rect x="7" y="4" width="34" height="40" rx="4" fill="#fff"/><path d="M13 13 H25 M13 22 H25 M13 31 H25"/><path d="M31 13 H35 M31 22 H35 M31 31 H35" stroke="#d8483b"/>',
  money: '<circle cx="17" cy="19" r="12" fill="#ffd23f"/><path d="M12 14 L17 20 L22 14 M17 20 V27 M12 22 H22" stroke-width="2.500"/><circle cx="33" cy="32" r="11" fill="#dfe5ec"/><circle cx="33" cy="32" r="3.500" fill="#fff" stroke-width="2.500"/>',
  reserve: '<path d="M6 20 H42 V43 H6Z" fill="#a9d1f5"/><path d="M16 20 H32" stroke-width="5"/><path d="M15 4 H33 V20 H15Z" fill="#fff"/><path d="M20 10 L23 13 L28 8"/>',
  stagger: '<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M24 24 L24 5 A19 19 0 0 1 40 34Z" fill="#62a8ff"/><path d="M24 24 L40 34 A19 19 0 0 1 8 34Z" fill="#59b67f"/><path d="M24 24 L8 34 A19 19 0 0 1 24 5Z" fill="#f28b82"/>',
  call: '<path d="M6 19 L30 7 V39 L6 28Z" fill="#ffd23f"/><path d="M11 30 L14 42 H20 L18 33"/><path d="M36 15 L43 11 M37 23 H45 M36 31 L43 35"/>',
  window: '<rect x="3" y="18" width="19" height="24" rx="3" fill="#ffb0a3"/><rect x="26" y="18" width="19" height="24" rx="3" fill="#ffb0a3"/><circle cx="12.500" cy="10" r="6" fill="#ffe0c2"/><circle cx="35.500" cy="10" r="6" fill="#ffe0c2"/><path d="M8 28 H17 M31 28 H40"/>',
};
