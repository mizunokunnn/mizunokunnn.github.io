import { cheeks, face, line, INK, type Mood } from "../../pc-adventure/src/chars.ts";

/** 案内役のラジまる。古いラジオ */
export function rajimaru(mood: Mood = "normal"): string {
  return `<path d="M104 268 v38 h-18 q-10 12 0 16 h42 v-54Z M196 268 v38 h18 q10 12 0 16 h-42 v-54Z" fill="#7a4a30" ${line()}/>
    <path d="M40 190 Q4 200 0 230 Q10 248 28 236 L52 220Z M258 186 Q292 172 296 140 Q286 126 272 138 L250 170Z" fill="#e5533d" ${line()}/>
    <path d="M214 62 L268 -8" ${line(9)}/><circle cx="270" cy="-10" r="12" fill="#ffd23f" ${line()}/><path d="M96 62 Q96 26 150 26 Q204 26 204 62" fill="none" ${line(12)}/>
    <rect x="34" y="58" width="232" height="216" rx="42" fill="#ef6a5b" ${line(8)}/><rect x="54" y="78" width="192" height="122" rx="28" fill="#fff3dc" ${line()}/>
    <path d="M66 224 H164 M66 240 H164 M66 256 H164" ${line(6)}/><circle cx="198" cy="238" r="20" fill="#ffd23f" ${line()}/><path d="M198 238 L208 226" ${line(5)}/><circle cx="238" cy="230" r="8" fill="#fff" ${line(4)}/>
    ${cheeks(150, 164, 60)}${face(mood, 150, 134, 36)}`;
}
export const penguin = (mood: Mood = "normal"): string => `<path d="M104 292 q-26 8 -30 26 h62 v-24Z M196 292 q26 8 30 26 h-62 v-24Z" fill="#ffb340" ${line()}/><path d="M62 176 Q18 214 26 256 Q42 260 72 226Z M238 176 Q282 214 274 256 Q258 260 228 226Z" fill="#34406b" ${line()}/>
  <path d="M150 26 C214 26 244 84 244 178 C244 262 208 304 150 304 C92 304 56 262 56 178 C56 84 86 26 150 26Z" fill="#34406b" ${line(8)}/><path d="M150 96 Q196 66 214 122 Q224 190 206 246 Q188 290 150 290 Q112 290 94 246 Q76 190 86 122 Q104 66 150 96Z" fill="#fff"/>
  ${cheeks(150, 158, 46)}${face(mood, 150, 132, 32)}<path d="M136 146 Q150 138 164 146 L150 162Z" fill="#ffb340" ${line(5)}/>`;

const cloud = (x: number, y: number, s: number): string => `<path d="M0 60 Q0 26 36 28 Q50 -8 92 6 Q126 -6 138 28 Q172 28 170 60Z" transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"/>`;
const talk = (x: number, y: number, w: number, c: string, r: number): string => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M20 0 H${w - 20} Q${w} 0 ${w} 20 V80 Q${w} 100 ${w - 20} 100 H70 L40 128 V100 H20 Q0 100 0 80 V20 Q0 0 20 0Z" fill="${c}"/><path d="M28 36 H${w - 28} M28 64 H${w - 70}" stroke="#ffffffb0" stroke-width="13" stroke-linecap="round"/></g>`;
/** 海辺の町と、とびかううわさ */
export const SCENE = `<rect width="1600" height="900" fill="#7fcdea"/>${cloud(120, 330, 1.2)}${cloud(1240, 360, 1.3)}${talk(60, 120, 250, "#ef6a5b", -6)}${talk(330, 60, 170, "#ffb340", 5)}${talk(1290, 130, 260, "#59b67f", 6)}${talk(1090, 50, 180, "#8f7fc4", -5)}
  <path d="M0 610 H1600 V760 H0Z" fill="#3f9fd0"/><path d="M0 650 q50 -22 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" fill="none" stroke="#ffffff80" stroke-width="8"/>
  <path d="M60 720 V520 H230 V460 L300 420 L370 460 V720Z" fill="#fff3dc"/><path d="M50 520 H230 V552 H50Z" fill="#2f7fd0"/><circle cx="300" cy="490" r="24" fill="#7fcdea"/><path d="M90 590 h40 v50 h-40Z M160 590 h40 v50 h-40Z M280 590 h40 v50 h-40Z" fill="#7fcdea"/>
  <path d="M1300 720 L1326 470 H1394 L1420 720Z" fill="#fff"/><path d="M1318 548 H1402 L1408 604 H1312Z M1306 662 H1414 L1420 720 H1300Z" fill="#ef6a5b"/><path d="M1318 470 V424 H1402 V470Z" fill="#ffd23f"/><path d="M1306 426 L1360 380 L1414 426Z" fill="#e5533d"/>
  <path d="M0 716 H1600 V900 H0Z" fill="#f3d79c"/><path d="M0 716 H1600 V744 H0Z" fill="#d9b673"/>`;

export const TAB: Record<string, string> = {
  compare: '<rect x="4" y="14" width="24" height="20" rx="3" fill="#a9d1f5"/><path d="M10 40 H22 M16 34 V40"/><rect x="31" y="8" width="14" height="28" rx="3" fill="#ffd23f"/>',
  sort: '<path d="M5 18 H20 V40 H5Z" fill="#8bd8a0"/><path d="M28 18 H43 V40 H28Z" fill="#ffb37a"/><path d="M24 4 V12 M12 12 H36"/>',
  frame: '<path d="M12 3 V36 H45 M3 12 H36 V45"/><path d="M16 32 L23 22 L28 27 L32 20" />',
  check: '<circle cx="20" cy="20" r="13" fill="#ffd23f"/><path d="M30 30 L42 42" stroke-width="6"/>',
  feed: '<rect x="11" y="3" width="26" height="42" rx="5" fill="#fff"/><path d="M17 12 H31 M17 32 H31"/><path d="M24 28 q-9 -7 -3 -10 q3 0 3 3 q0 -3 3 -3 q6 3 -3 10Z" fill="#ef6a5b"/>',
  end: '<path d="M9 4 H32 L40 12 V44 H9Z" fill="#fff"/><path d="M16 17 H32 M16 25 H32 M16 33 H25"/>',
};

/** 広場のようす（1200×400）。人は左の舞台のまわりに集まっている */
export const PEOPLE: [number, number][] = [[70, 330], [112, 292], [128, 352], [164, 316], [196, 282], [204, 348], [240, 310], [266, 354], [286, 286], [312, 326], [344, 296], [350, 356], [392, 322], [700, 330], [1010, 300]];
const human = ([x, y]: [number, number], i: number): string => `<g transform="translate(${x} ${y}) scale(1.35)"><path d="M-13 0 V-17 Q-13 -29 0 -29 Q13 -29 13 -17 V0Z" fill="${["#62a8ff", "#59b67f", "#f28b82", "#b98ae0"][i % 4]}" ${line(3)}/><circle cy="-38" r="12" fill="#ffe0c2" ${line(3)}/><path d="M-12 -39 Q-12 -52 0 -52 Q12 -52 12 -39 Q0 -46 -12 -39Z" fill="${["#4a3a5e", "#a8683c", "#5a4636"][i % 3]}"/></g>`;
export const PLAZA = `<rect width="1200" height="400" fill="#bfe8f7"/><path d="M0 220 H1200 V400 H0Z" fill="#e8cf9a"/><path d="M860 220 v-90 q50 -60 100 0 v90Z" fill="#8bd8a0"/><path d="M560 220 v-60 h180 v60Z" fill="#d8ccf5"/><path d="M100 230 V96 H330 V230Z" fill="#8f7fc4" ${line(5)}/><path d="M84 96 H346 L322 56 H108Z" fill="#ef6a5b" ${line(5)}/><text x="215" y="166" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">文化祭</text>
  <path d="M560 300 h90 M900 350 h120 M620 372 h60" stroke="#d3b67c" stroke-width="8" stroke-linecap="round"/>${[...PEOPLE].sort((a, b) => a[1] - b[1]).map(human).join("")}`;
/** うわさの写真 */
export const PHOTO: Record<string, string> = {
  river: `<rect width="360" height="170" fill="#8fa3b8"/><path d="M20 120 V50 H100 V120Z M250 120 V30 H330 V120Z" fill="#d9c7b0" ${line(4)}/><path d="M36 64 h18 v18 h-18Z M66 64 h18 v18 h-18Z M268 48 h18 v18 h-18Z M296 48 h18 v18 h-18Z" fill="#fff"/><path d="M130 112 q6 -34 34 -34 h26 q24 0 30 34Z" fill="#ef6a5b" ${line(4)}/><path d="M0 104 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V170 H0Z" fill="#9a7b52"/>`,
  train: `<rect width="360" height="170" fill="#dfe8f2"/><rect x="50" y="34" width="260" height="92" rx="20" fill="#59b67f" ${line(5)}/><path d="M74 54 h50 v32 h-50Z M140 54 h50 v32 h-50Z M206 54 h50 v32 h-50Z" fill="#fff"/><circle cx="104" cy="132" r="12" fill="${INK}"/><circle cx="256" cy="132" r="12" fill="${INK}"/><path d="M0 148 H360" ${line(6)}/>`,
  library: `<rect width="360" height="170" fill="#fff3c4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${44 + i * 34}" y="${40 + (i % 3) * 8}" width="28" height="${100 - (i % 3) * 8}" rx="3" fill="${["#ef6a5b", "#62a8ff", "#59b67f", "#b98ae0"][i % 4]}" ${line(4)}/>`).join("")}<path d="M24 142 H336" ${line(8)}/>`,
  shop: `<rect width="360" height="170" fill="#ffe3c7"/><rect x="90" y="60" width="180" height="92" fill="#fff" ${line(5)}/><path d="M76 34 H284 L296 72 H64Z" fill="#e2a052" ${line(5)}/><path d="M120 128 q0 -30 34 -30 t34 30Z" fill="#d98a3d" ${line(4)}/><rect x="212" y="92" width="40" height="58" fill="#a9d1f5" ${line(4)}/>`,
  castle: `<rect width="360" height="170" fill="#22305e"/><path d="M0 60 Q90 0 180 50 T360 30 V84 Q270 60 180 100 T0 104Z" fill="#59e0a0" opacity=".75"/><path d="M0 40 Q110 90 200 40 T360 70" fill="none" stroke="#c88af0" stroke-width="16" opacity=".6"/><path d="M120 150 V104 H240 V150Z M138 104 V76 H222 V104Z M160 76 V56 H200 V76Z" fill="#fff"/><path d="M108 106 H252 L236 90 H124Z M128 78 H232 L216 62 H144Z M150 58 L180 34 L210 58Z" fill="#8f9bb0"/><path d="M0 148 H360 V170 H0Z" fill="#35508a"/>`,
  tomato: `<rect width="360" height="170" fill="#ffe0d8"/><path d="M80 44 h64 l-8 100 h-48Z" fill="#ef4f3f" ${line(5)}/><path d="M112 44 L128 14" ${line(6)}/><text x="250" y="92" text-anchor="middle" font-size="52" font-weight="800" fill="#d8372a">+20点</text><text x="250" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="${INK}">※個人の感想です</text>`,
};
export const photo = (id: string): string => `<svg viewBox="0 0 360 170">${PHOTO[id]}</svg>`;
