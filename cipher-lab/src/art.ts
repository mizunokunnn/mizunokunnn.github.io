import { INK, line } from "../../security-adventure/src/chars.ts";

const lock = (x: number, y: number, s: number, c: string, r = 0): string => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-34 0 V-30 A34 34 0 0 1 34 -30 V0" fill="none" ${line(26)}/><path d="M-34 0 V-30 A34 34 0 0 1 34 -30 V0" fill="none" stroke="#d5dcee" stroke-width="13"/><rect x="-54" y="-6" width="108" height="86" rx="14" fill="${c}" ${line(7)}/><circle cy="30" r="11" fill="${INK}"/><path d="M0 32 V52" ${line(9)}/></g>`;
const key = (x: number, y: number, s: number, c: string, r: number): string => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M30 0 H130 V30 M100 0 V24" fill="none" ${line(28)}/><path d="M30 0 H130 V30 M100 0 V24" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle r="32" fill="none" ${line(32)}/><circle r="32" fill="none" stroke="${c}" stroke-width="18"/></g>`;
const shelf = (x: number, y: number): string => `<path d="M${x} ${y} h420" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M${x} ${y} h420" stroke="#d98a4a" stroke-width="14" stroke-linecap="round"/>`;
/** 錠前と鍵がならぶ、夜の工房 */
export const SCENE = `<rect width="1600" height="900" fill="#2c7a78"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${i * 92} H1600" stroke="#266c6b" stroke-width="7"/>`).join("")}${Array.from({ length: 36 }, (_, i) => `<path d="M${(i % 9) * 190 + (Math.floor(i / 9) % 2) * 95} ${Math.floor(i / 9) * 184} v92" stroke="#266c6b" stroke-width="7"/>`).join("")}
  ${shelf(40, 300)}${shelf(1140, 300)}${shelf(40, 540)}${shelf(1140, 540)}
  ${lock(110, 200, 1, "#ffd23f")}${lock(260, 208, .8, "#ef6a5b")}${lock(390, 200, .95, "#8fc7ff")}${lock(1210, 208, .8, "#8bd8a0")}${lock(1350, 200, 1, "#ffd23f")}${lock(1500, 206, .85, "#c9b6f5")}
  ${key(90, 440, .85, "#ffd23f", 0)}${key(290, 440, .85, "#d5dcee", 0)}${key(1190, 440, .85, "#f3a7b5", 0)}${key(1390, 440, .85, "#ffd23f", 0)}
  <path d="M800 0 V96" stroke="${INK}" stroke-width="10"/><path d="M720 150 Q724 92 800 92 Q876 92 880 150Z" fill="#ffd23f" ${line(8)}/><path d="M724 156 H876 L1120 700 H480Z" fill="#fff3c4" opacity=".16"/>
  <path d="M0 700 H1600 V900 H0Z" fill="#8f5a3a"/><path d="M0 690 H1600 V734 H0Z" fill="#b87a45"/>`;
export const TAB = {
  caesar: '<circle cx="24" cy="24" r="19" fill="#ffd23f"/><circle cx="24" cy="24" r="9" fill="#fff"/><path d="M24 5 V15 M24 33 V43 M5 24 H15 M33 24 H43"/>',
  common: '<path d="M15 22 V15 a9 9 0 0 1 18 0 V22"/><rect x="9" y="21" width="30" height="22" rx="5" fill="#8fc7ff"/><path d="M24 29 V35"/>',
  open: '<circle cx="15" cy="24" r="9" fill="#ffd23f"/><path d="M24 24 H43 V31 M36 24 V29"/>',
  hash: '<path d="M10 30 Q8 10 24 9 Q40 10 38 28 M16 37 Q14 17 24 16 Q34 17 32 34 M23 41 Q22 24 24 23" stroke="#a3541f" stroke-width="3.500"/>',
  sign: '<path d="M8 6 H36 V38 H8Z" fill="#fff"/><path d="M14 14 H30 M14 21 H25"/><circle cx="33" cy="34" r="9" fill="#ef6a5b"/>',
  tls: '<path d="M18 30 L13 35 a7 7 0 0 1 -9 -9 L12 19 a7 7 0 0 1 9 0 M30 18 L35 13 a7 7 0 0 1 9 9 L36 29 a7 7 0 0 1 -9 0 M18 27 L30 21" transform="translate(0 1)"/>',
};
/** 錠のかかった手紙。通り道を進む */
export const PARCEL = `<svg viewBox="0 0 120 92"><rect x="6" y="8" width="108" height="76" rx="10" fill="#fff" ${line(6)}/><path d="M9 14 L60 54 L111 14" fill="none" ${line(6)}/>${lock(60, 48, .42, "#ffd23f")}</svg>`;
export const SEAL = (c: string): string => `<path d="M24 3 L29 8 L36 6 L38 13 L45 15 L43 22 L46 28 L40 32 L39 39 L32 39 L27 45 L21 41 L14 43 L12 36 L5 33 L7 26 L3 20 L9 16 L10 9 L17 9Z" fill="${c}"/><path d="M16 25 L22 31 L33 18" stroke="#fff" stroke-width="5"/>`;
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ring = (r: number, size: number): string => [...AZ].map((c, i) => `<text transform="rotate(${i * 360 / 26}) translate(0 ${-r})" y="${size * .36}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${INK}">${c}</text>`).join("");
/** 暗号の円盤。外の文字が、内の文字に変わる */
export const DISK = `<svg viewBox="-210 -210 420 420"><circle r="202" fill="#ffd23f" ${line(8)}/>${ring(174, 32)}<g class="inner"><circle r="146" fill="#fff" ${line(8)}/>${ring(120, 27)}<circle r="92" fill="#8fc7ff" ${line(7)}/><path d="M0 -78 L18 -46 H-18Z" fill="${INK}"/><circle r="17" fill="#fff" ${line(7)}/></g></svg>`;
/** ハッシュ値を、色のついた模様にする。1けたが1ます */
export const pattern = (hex: string): string => `<svg viewBox="0 0 84 84"><rect x="2" y="2" width="80" height="80" rx="8" fill="#fff"/>${[...hex].map((c, i) => { const n = parseInt(c, 16); return `<rect x="${2 + i % 8 * 10}" y="${2 + Math.floor(i / 8) * 10}" width="10" height="10" fill="hsl(${n % 8 * 45} ${n < 8 ? 78 : 62}% ${n < 8 ? 62 : 38}%)"/>`; }).join("")}<rect x="2" y="2" width="80" height="80" rx="4" fill="none" stroke="${INK}" stroke-width="3"/></svg>`;
