import { cheeks, face, line, type Mood } from "../../pc-adventure/src/chars.ts";

/** 案内役のハルさん。ポスターをはるマスキングテープ */
export function haru(mood: Mood = "normal"): string {
  const stripes = Array.from({ length: 20 }, (_, i) => `<path d="M150 58 V34" transform="rotate(${i * 18} 150 154)" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`).join("");
  return `<path d="M112 252 v56 h-20 q-10 12 0 16 h42 v-72Z M188 252 v56 h20 q10 12 0 16 h-42 v-72Z" fill="#4a5a7a" ${line()}/>
    <path d="M40 176 Q6 168 4 200 Q14 216 30 204 L52 200Z M250 160 Q288 136 292 106 Q282 92 268 102 L240 136Z" fill="#8fe0d3" ${line()}/>
    <circle cx="150" cy="154" r="124" fill="#38b2a3" ${line(8)}/>${stripes}<circle cx="150" cy="154" r="88" fill="#fff6e0" ${line(7)}/>
    <path d="M206 262 Q250 262 292 250 L300 262 L288 270 L300 282 L290 292 Q236 302 176 276Z" fill="#8fe0d3" ${line()}/><path d="M232 268 l4 18 M258 266 l4 20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    ${cheeks(150, 178, 56)}${face(mood, 150, 150, 34)}`;
}
const poster = (x: number, y: number, w: number, t: number, r: number, bg: string, body: string): string => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="${w}" height="${t}" rx="6" fill="${bg}"/>${body}<circle cx="${w / 2}" cy="14" r="11" fill="#ef6a5b"/></g>`;
const bar = (x: number, y: number, w: number, c: string, t = 16): string => `<rect x="${x}" y="${y}" width="${w}" height="${t}" rx="${t / 2}" fill="${c}"/>`;
/** 廊下の掲示板。左はごちゃごちゃ、右はすっきり */
export const SCENE = `<rect width="1600" height="900" fill="#ffe3bd"/><path d="M0 0 H1600 V70 H0Z" fill="#f2c68f"/><path d="M0 700 H1600 V900 H0Z" fill="#c98d5e"/><path d="M0 700 H1600 V730 H0Z" fill="#a56d44"/>
  <path d="M0 800 H1600 M260 730 L120 900 M640 730 L590 900 M960 730 L1010 900 M1340 730 L1480 900" stroke="#b57b4e" stroke-width="8"/>
  <rect x="60" y="110" width="1480" height="520" rx="22" fill="#8a5a3a"/><rect x="88" y="138" width="1424" height="464" rx="10" fill="#4f9a86"/>
  ${poster(130, 170, 190, 250, -9, "#ffb3c7", bar(20, 50, 90, "#ffd23f", 26) + bar(70, 100, 100, "#fff") + bar(12, 140, 60, "#c5e86c", 30) + bar(100, 190, 70, "#8fd3ff"))}
  ${poster(290, 300, 210, 250, 7, "#c5e86c", bar(80, 40, 110, "#ffd23f") + bar(14, 80, 150, "#fff", 34) + bar(60, 150, 60, "#ffb3c7") + bar(110, 190, 86, "#ef6a5b", 24))}
  ${poster(150, 420, 170, 150, 5, "#ffd23f", bar(20, 40, 60, "#fff") + bar(70, 72, 84, "#ffb3c7", 26) + bar(24, 114, 50, "#c5e86c"))}
  ${poster(1080, 180, 180, 250, 0, "#fff", bar(22, 44, 136, "#25557a", 30) + bar(22, 100, 110, "#c8d3dc") + bar(22, 126, 110, "#c8d3dc") + bar(22, 176, 70, "#ef6a5b", 22) + bar(22, 212, 110, "#c8d3dc"))}
  ${poster(1296, 180, 180, 250, 0, "#fff", bar(22, 44, 136, "#25557a", 30) + '<circle cx="90" cy="136" r="38" fill="#ffd23f"/>' + bar(22, 196, 136, "#c8d3dc") + bar(22, 222, 100, "#c8d3dc"))}
  ${poster(1080, 456, 396, 110, 0, "#fff", bar(22, 38, 210, "#25557a", 28) + bar(22, 80, 300, "#c8d3dc"))}`;
export const TAB = {
  learn: '<rect x="6" y="7" width="14" height="14" rx="3" fill="#ef6a5b"/><rect x="24" y="7" width="18" height="14" rx="3" fill="#fff"/><rect x="6" y="27" width="14" height="14" rx="3" fill="#ef6a5b"/><rect x="24" y="27" width="18" height="14" rx="3" fill="#fff"/>',
  screen: '<rect x="11" y="4" width="26" height="40" rx="5" fill="#a9d1f5"/><rect x="16" y="11" width="16" height="7" rx="2" fill="#fff"/><rect x="16" y="28" width="16" height="9" rx="3" fill="#59b67f"/>',
  poster: '<path d="M9 6 H39 V43 H9Z" fill="#fff"/><path d="M15 15 H33" stroke="#ef6a5b" stroke-width="6"/><path d="M15 25 H28 M15 33 H31"/>',
  method: '<circle cx="24" cy="10" r="6" fill="#ffd23f"/><circle cx="11" cy="37" r="6" fill="#62a8ff"/><circle cx="37" cy="37" r="6" fill="#59b67f"/><path d="M24 16 V24 M11 31 V24 H37 V31"/>',
  result: '<rect x="8" y="6" width="32" height="37" rx="5" fill="#fff"/><path d="M15 17 L18 20 L23 14 M15 31 L18 34 L23 28 M28 17 H34 M28 31 H34"/>',
};
/** 作品の中で使う絵（100×100） */
const S = 'stroke="#3a2b3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
export const PIC: Record<string, string> = {
  note: `<path d="M34 74 V22 L80 12 V62" fill="none" ${S}/><ellipse cx="23" cy="76" rx="14" ry="11" fill="#ef6a5b" ${S}/><ellipse cx="69" cy="65" rx="14" ry="11" fill="#ef6a5b" ${S}/>`,
  ball: `<circle cx="50" cy="50" r="40" fill="#ff9f4a" ${S}/><path d="M50 10 V90 M10 50 H90 M22 22 Q46 50 22 78 M78 22 Q54 50 78 78" fill="none" ${S}/>`,
  flask: `<path d="M38 10 H62 M42 10 V40 L16 84 Q18 92 26 92 H74 Q82 92 84 84 L58 40 V10" fill="#fff" ${S}/><path d="M30 64 H70 L82 86 Q80 90 74 90 H26 Q20 90 18 86Z" fill="#59b67f"/><circle cx="44" cy="76" r="5" fill="#fff"/>`,
  star: `<path d="M50 6 L63 36 L95 39 L71 61 L78 93 L50 76 L22 93 L29 61 L5 39 L37 36Z" fill="#ef6a5b" stroke="#6b3fa0" stroke-width="6"/>`,
  burst: `<path d="M50 2 L60 22 L80 10 L78 33 L99 38 L82 53 L95 72 L72 73 L68 96 L50 80 L32 96 L28 73 L5 72 L18 53 L1 38 L22 33 L20 10 L40 22Z" fill="#ff7ad1" stroke="#ffd23f" stroke-width="5"/><path d="M42 30 L46 58 M60 30 L56 58" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="46" cy="70" r="5" fill="#fff"/><circle cx="56" cy="70" r="5" fill="#fff"/>`,
  lantern: `<path d="M50 4 V16" ${S}/><path d="M32 16 H68 V26 H32Z M34 80 H66 V90 H34Z" fill="#3a2b3c" ${S}/><path d="M32 26 Q8 53 34 80 H66 Q92 53 68 26Z" fill="#ef6a5b" ${S}/><path d="M23 42 H77 M20 54 H80 M24 67 H76" stroke="#b9352b" stroke-width="3"/><path d="M50 38 V68 M38 47 H62 M40 60 L60 60" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  fish: `<path d="M66 50 L94 28 V74Z" fill="#62a8ff" ${S}/><path d="M6 52 Q34 14 72 50 Q36 88 6 52Z" fill="#8fd3ff" ${S}/><circle cx="26" cy="46" r="4" fill="#3a2b3c"/><path d="M44 36 Q54 50 44 66" fill="none" ${S}/>`,
};
/** 案内役の帯の背景。帯には絵の下の方だけが見えるので、掲示板が見える所まで下げる */
export const BAND = `<g transform="translate(0 235)">${SCENE}</g>`;
