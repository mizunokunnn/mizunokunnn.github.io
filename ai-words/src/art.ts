import { cheeks, face, line, type Mood } from "../../pc-adventure/src/chars.ts";

/** 言葉ごとの色。確率の高い順に使う */
export const COLORS = ["#ffd23f", "#62a8ff", "#ef6a5b", "#59b67f", "#b98ae0", "#ff9f4a", "#6fd0c8", "#f3a7b5"];
const capsule = (x: number, y: number, c: string, r = 17): string => `<g transform="translate(${x} ${y}) rotate(${(x * 7 + y * 3) % 90 - 45})"><circle r="${r}" fill="#fff" ${line(4)}/><path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0Z" fill="${c}" ${line(4)}/></g>`;
const SPOTS = [[96, 168], [132, 172], [168, 172], [204, 168], [78, 136], [114, 138], [150, 140], [186, 138], [222, 136], [96, 104], [132, 106], [168, 106], [204, 104], [78, 74], [114, 74], [150, 74], [186, 74], [222, 74], [132, 44], [168, 44]];
/** 案内役のモケイくん。頭のガラスに、次に出る言葉のカプセルが入っている。share は言葉ごとの割合 */
export function mokei(mood: Mood = "normal", share: number[] = [.3, .25, .2, .15, .1]): string {
  const total = share.reduce((a, b) => a + b, 0) || 1;
  let k = 0, acc = share[0] / total;
  const caps = SPOTS.map(([x, y], i) => { while ((i + .5) / SPOTS.length > acc && k < share.length - 1) acc += share[++k] / total; return capsule(x, y, COLORS[k % COLORS.length]); }).join("");
  return `<path d="M108 300 v22 h-20 q-10 10 0 14 h40 v-36Z M192 300 v22 h20 q10 10 0 14 h-40 v-36Z" fill="#4a5a7a" ${line()}/>
    <path d="M66 236 Q30 232 28 262 Q40 276 54 264 L72 256Z M234 236 Q270 232 272 262 Q260 276 246 264 L228 256Z" fill="#ff9f8f" ${line()}/>
    <circle cx="150" cy="102" r="100" fill="#dff3ff"/><g class="caps">${caps}</g><circle cx="150" cy="102" r="100" fill="none" ${line(8)}/>
    <path d="M78 66 Q92 34 122 22" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    <path d="M58 186 H242 L250 288 Q250 308 230 308 H70 Q50 308 50 288Z" fill="#ef6a5b" ${line(7)}/><path d="M218 190 H240 L247 286 Q248 304 230 304 H214Z" fill="#cf4a3f"/>
    <path d="M52 180 H248 V200 H52Z" fill="#ffd23f" ${line()}/>${cheeks(150, 254, 58, "#ffb3a3")}${face(mood, 150, 234, 34, .82)}
    <path d="M124 284 h52 v24 h-52Z" fill="#3a2b3c"/>`;
}
const block = (x: number, y: number, w: number, c: string): string => `<rect x="${x}" y="${y}" width="${w}" height="74" rx="14" fill="${c}" stroke="#3a2b3c" stroke-width="7"/><path d="M${x + 24} ${y + 37} H${x + w - 24}" stroke="#3a2b3c" stroke-width="12" stroke-linecap="round"/>`;
/** 言葉のカプセルをつくる工場 */
export const SCENE = `<rect width="1600" height="900" fill="#7461c8"/><path d="M0 0 H1600 V120 H0Z" fill="#5f4db3"/>
  ${[90, 420, 1060, 1390].map((x) => `<rect x="${x}" y="190" width="130" height="180" rx="65" fill="#a898ec"/><path d="M${x + 65} 190 V370 M${x} 290 H${x + 130}" stroke="#7461c8" stroke-width="10"/>`).join("")}
  <path d="M0 470 H260 V330 H340 M1600 470 H1330 V330 H1260" fill="none" stroke="#ffd23f" stroke-width="34"/><path d="M0 470 H260 V330 H340 M1600 470 H1330 V330 H1260" fill="none" stroke="#e0a52e" stroke-width="8"/>
  <path d="M0 700 H1600 V900 H0Z" fill="#46388c"/><path d="M0 690 H1600 V740 H0Z" fill="#2f2562"/>${Array.from({ length: 17 }, (_, i) => `<circle cx="${i * 100}" cy="715" r="15" fill="#a898ec"/>`).join("")}
  ${block(40, 612, 150, "#ffd23f")}${block(1180, 612, 130, "#ffd23f")}${block(1360, 612, 200, "#ffb0a3")}`;
export const TAB = {
  gacha: '<circle cx="24" cy="17" r="13" fill="#dff3ff"/><circle cx="19" cy="19" r="4" fill="#ffd23f" stroke-width="2"/><circle cx="28" cy="20" r="4" fill="#62a8ff" stroke-width="2"/><path d="M11 28 H37 L40 44 H8Z" fill="#ef6a5b"/><circle cx="24" cy="36" r="3" fill="#fff"/>',
  miss: '<path d="M5 7 H43 V33 H25 L15 43 V33 H5Z" fill="#fff"/><path d="M19 17 Q19 11 25 12 Q31 14 28 19 L24 22 M24 28 V28.100" stroke="#d8483b" stroke-width="4.500"/>',
  rule: '<rect x="9" y="7" width="30" height="37" rx="5" fill="#8bd8a0"/><path d="M18 4 H30 V11 H18Z" fill="#fff"/><path d="M16 21 L20 25 L27 17 M17 35 H31"/>',
};
export const YES = '<circle cx="24" cy="24" r="16" stroke="#2d9a63" stroke-width="7"/>', NO = '<path d="M10 10 L38 38 M38 10 L10 38" stroke="#d8483b" stroke-width="7"/>';
