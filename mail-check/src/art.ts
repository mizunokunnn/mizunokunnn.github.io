import { hero, line, INK } from "../../security-adventure/src/chars.ts";
import type { Kind } from "./mails.ts";

const mail = (x: number, y: number, s: number, r: number, c = "#fff"): string => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-60" y="-40" width="120" height="80" rx="10" fill="${c}" ${line(6)}/><path d="M-57 -33 L0 14 L57 -33" fill="none" ${line(6)}/></g>`;
const house = (x: number, y: number, w: number, t: number, c: string, roof: string, lit: number[]): string => `<rect x="${x}" y="${y}" width="${w}" height="${t}" fill="${c}"/><path d="M${x - 18} ${y} L${x + w / 2} ${y - 90} L${x + w + 18} ${y}Z" fill="${roof}"/>${[0, 1, 2, 3].map((i) => `<rect x="${x + w * (i % 2 ? .58 : .16)}" y="${y + 34 + (i > 1 ? 96 : 0)}" width="${w * .26}" height="58" rx="6" fill="${lit.includes(i) ? "#ffd97a" : "#3b4a80"}"/>`).join("")}`;
/** 夜の港町を、メールが飛びかう */
export const SCENE = `<rect width="1600" height="900" fill="#3f55a5"/><circle cx="1430" cy="150" r="86" fill="#ffe9a6"/><circle cx="1398" cy="132" r="76" fill="#3f55a5"/>
  ${[[120, 120], [330, 220], [520, 90], [760, 170], [980, 80], [1390, 130], [1500, 300], [220, 360], [1080, 330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffe9a6"/>`).join("")}
  <path d="M0 640 Q300 520 620 620 T1200 600 T1600 610 V900 H0Z" fill="#30417f"/>
  ${house(60, 560, 190, 260, "#5b6fc2", "#e2705f", [0, 3])}${house(290, 610, 160, 210, "#7a63b0", "#ffc04d", [1])}${house(1130, 590, 180, 230, "#4f8fb4", "#e2705f", [1, 2])}${house(1350, 540, 200, 280, "#7a63b0", "#59b67f", [0, 1])}
  <path d="M0 780 Q400 740 800 780 T1600 770 V900 H0Z" fill="#59a06f"/>
  <g fill="none" stroke="#ffffff70" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 22"><path d="M180 420 Q380 260 560 400"/><path d="M1420 430 Q1240 270 1040 420"/></g>
  ${mail(180, 420, .9, -14)}${mail(590, 420, .7, 10, "#ffe9a6")}${mail(1420, 440, .9, 12)}${mail(1010, 430, .65, -12, "#ffd1c9")}`;

const DISC = (c: string, body: string): string => `<circle cx="24" cy="24" r="21" fill="${c}"/>${body}`;
/** 差出人のしるし */
export const FACE: Record<string, string> = {
  library: DISC("#8bd8a0", '<path d="M24 16 Q17 11 11 14 V33 Q17 30 24 35 Q31 30 37 33 V14 Q31 11 24 16Z M24 16 V35" fill="#fff"/>'),
  bank: DISC("#a9d1f5", '<path d="M11 20 L24 11 L37 20Z" fill="#fff"/><path d="M15 23 V32 M24 23 V32 M33 23 V32 M11 35 H37"/>'),
  code: DISC("#b9a6ea", '<path d="M10 26 Q15 17 20 26 T30 26 T39 24"/><circle cx="24" cy="15" r="3" fill="#fff"/>'),
  parcel: DISC("#ffc78a", '<path d="M9 17 H28 V32 H9Z" fill="#fff"/><path d="M28 22 H35 L39 27 V32 H28Z" fill="#fff"/><circle cx="16" cy="33" r="3.5" fill="#fff"/><circle cx="33" cy="33" r="3.5" fill="#fff"/>'),
  "shop-ok": DISC("#ffe08a", '<path d="M14 34 L17 25 L31 11 L37 17 L23 31Z" fill="#fff"/><path d="M27 15 L33 21"/>'),
  click: DISC("#f3a7b5", '<rect x="11" y="15" width="26" height="19" rx="4" fill="#fff"/><path d="M21 20 L29 24.500 L21 29Z" fill="#ef6a5b"/>'),
  school: DISC("#9fe0d6", '<path d="M10 34 V22 L24 13 L38 22 V34Z" fill="#fff"/><circle cx="24" cy="22" r="3"/><path d="M20 34 V29 H28 V34"/>'),
  sale: DISC("#ffb0a3", '<path d="M10 20 Q16 23 20 17 L31 26 Q38 27 38 33 H10Z" fill="#fff"/><path d="M22 25 L25 21 M26 28 L29 24"/>'),
  friend: `<circle cx="24" cy="24" r="21" fill="#c9ecff"/><g transform="translate(3 4) scale(.14)" stroke-width="6">${hero("happy").replace(/<g class="leg[\s\S]*?<\/g>/g, "")}</g>`,
  game: DISC("#b9a6ea", '<path d="M10 26 Q15 17 20 26 T30 26 T39 24"/><circle cx="24" cy="15" r="3" fill="#fff"/>'),
};
/** 判定のはんこ */
export const MARK: Record<Kind, string> = {
  本物: '<path d="M24 5 L40 11 V24 Q40 37 24 44 Q8 37 8 24 V11Z" fill="#7fd6a0"/><path d="M16 24 L22 30 L33 18" stroke="#fff" stroke-width="5"/>',
  フィッシング詐欺: '<path d="M27 4 V28 A9 9 0 0 1 9 28 V24 M9 24 L14 28" stroke-width="4.500"/><path d="M24 33 Q34 22 43 33 Q34 44 24 33Z" fill="#8fc7ff"/><circle cx="37" cy="31" r="1.500" fill="#3a2b3c"/>',
  ワンクリック詐欺: '<path d="M18 22 V9 a4 4 0 0 1 8 0 V20 L36 23 Q40 25 39 30 L37 38 Q35 44 28 44 H24 Q19 44 16 39 L10 30 Q9 25 14 26 L18 29Z" fill="#ffe0c2"/><path d="M10 12 L5 9 M13 6 L11 1 M33 9 L38 6"/>',
  ショッピング詐欺: '<path d="M9 16 H39 L42 43 H6Z" fill="#ffb0a3"/><path d="M16 20 V13 a8 8 0 0 1 16 0 V20"/><path d="M19 27 L29 37 M29 27 L19 37" stroke-width="4"/>',
};
export const LENS = `<circle cx="20" cy="20" r="13" fill="#ffd23f" stroke="${INK}"/><path d="M30 30 L42 42" stroke-width="6"/>`;
