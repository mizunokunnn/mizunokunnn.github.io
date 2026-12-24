/** シマウ館長の記録室。棚のすきまに、ほこりがたまっている */
const INK = "#3a2b3c", COLORS = ["#ef6a5b", "#ffd23f", "#62a8ff", "#fff3dc", "#b98ae0", "#ff9f5a"];
const binders = (x: number, y: number, n: number, seed: number): string => Array.from({ length: n }, (_, i) => { const t = 104 + ((i * 7 + seed) % 4) * 9, c = COLORS[(i * 5 + seed) % 6]; return `<rect x="${x + i * 38}" y="${y - t}" width="34" height="${t}" rx="4" fill="${c}" stroke="${INK}" stroke-width="5"/><rect x="${x + i * 38 + 9}" y="${y - t + 18}" width="16" height="28" rx="3" fill="#fff" stroke="${INK}" stroke-width="3"/>`; }).join("");
const shelf = (x: number, y: number, w: number): string => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="4" fill="#b9753f" stroke="${INK}" stroke-width="5"/>`;
const puff = (x: number, y: number, s: number): string => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 14 a16 16 0 0 1 6 -28 a19 19 0 0 1 34 -8 a17 17 0 0 1 27 17 a14 14 0 0 1 -3 26 q-32 9 -64 -7Z" fill="#cfc6dd" stroke="${INK}" stroke-width="6"/><circle cx="-9" cy="-1" r="4" fill="${INK}"/><circle cx="11" cy="-1" r="4" fill="${INK}"/></g>`;
const drawer = (x: number, y: number): string => `<rect x="${x}" y="${y}" width="180" height="92" rx="8" fill="#d99455" stroke="${INK}" stroke-width="5"/><rect x="${x + 48}" y="${y + 18}" width="84" height="26" rx="4" fill="#fff3dc" stroke="${INK}" stroke-width="4"/><path d="M${x + 70} ${y + 64} h40" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
export const SCENE = `<rect width="1600" height="900" fill="#79b77c"/><path d="M0 0 H1600 V70 H0Z" fill="#5f9f68"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 200 + 100} 70 V600" stroke="#6eac73" stroke-width="10"/>`).join("")}
  ${binders(40, 300, 9, 1)}${puff(420, 276, .8)}${shelf(10, 300, 450)}${binders(120, 490, 8, 3)}${puff(66, 464, .9)}${shelf(10, 490, 450)}
  ${binders(1200, 300, 9, 2)}${puff(1170, 278, .7)}${shelf(1140, 300, 450)}${binders(1160, 490, 7, 5)}${puff(1490, 462, 1)}${shelf(1140, 490, 450)}
  <path d="M0 600 H1600 V900 H0Z" fill="#a5653a"/>${[-60, 130, 320, 510, 700, 890, 1080, 1270, 1460].map((x) => drawer(x, 632) + drawer(x, 734)).join("")}
  <path d="M0 586 H1600 V616 H0Z" fill="#c98349" stroke="${INK}" stroke-width="5"/><path d="M0 838 H1600 V900 H0Z" fill="#7d4b2c"/>${puff(560, 826, 1)}${puff(1330, 832, 1.2)}`;

export const TAB = {
  kind: '<rect x="5" y="6" width="17" height="16" rx="3" fill="#ffd23f"/><rect x="26" y="6" width="17" height="16" rx="3" fill="#8fd3ff"/><rect x="5" y="26" width="17" height="16" rx="3" fill="#ef6a5b"/><rect x="26" y="26" width="17" height="16" rx="3" fill="#8bd8a0"/>',
  ask: '<path d="M6 8 H42 V33 H24 L14 42 V33 H6Z" fill="#fff"/><path d="M19 17 a5 5 0 1 1 6 5 q-1 .5 -1 3 M24 28.500 V28.600"/>',
  clean: '<path d="M37 5 L26 22"/><path d="M19 18 L33 27 L28 42 Q14 41 7 32Z" fill="#ffd23f"/><path d="M15 34 L19 29 M22 38 L25 32"/>',
  hist: '<path d="M5 42 H43"/><rect x="7" y="29" width="9" height="13" fill="#8bd8a0"/><rect x="16" y="12" width="9" height="30" fill="#8bd8a0"/><rect x="25" y="18" width="9" height="24" fill="#8bd8a0"/><rect x="34" y="33" width="8" height="9" fill="#8bd8a0"/>',
  result: '<rect x="8" y="6" width="32" height="37" rx="5" fill="#fff"/><path d="M15 17 L18 20 L23 14 M15 31 L18 34 L23 28 M28 17 H34 M28 31 H34"/>',
};
export const DUST = '<path d="M10 33 a8 8 0 0 1 2 -14 a10 10 0 0 1 18 -5 a9 9 0 0 1 10 10 a7 7 0 0 1 -2 12 q-14 4 -28 -3Z" fill="#cfc6dd"/><path d="M19 25 V25.100 M29 25 V25.100" stroke-width="4.500"/>';
export const SHINE = '<path d="M24 5 L29 19 L43 24 L29 29 L24 43 L19 29 L5 24 L19 19Z" fill="#ffd23f"/>';
export const ACT = {
  fix: '<path d="M7 41 L10 31 L34 7 L42 15 L18 38Z" fill="#ffc78a"/><path d="M29 12 L37 20"/>',
  blank: '<rect x="7" y="11" width="34" height="26" rx="5" fill="#fff" stroke-dasharray="6 6"/>',
  keep: '<path d="M8 25 L19 36 L40 12" stroke="#1d7a4c" stroke-width="7"/>',
  drop: '<path d="M11 15 H37 L34 42 H14Z" fill="#ffb0a3"/><path d="M7 15 H41 M19 15 V8 H29 V15 M20 23 V34 M28 23 V34"/>',
};
/** 尺度の絵 */
export const SCALE = {
  名義尺度: '<path d="M5 24 L18 10 H42 V38 H18Z" fill="#ffd23f"/><circle cx="18" cy="24" r="2.500" fill="#fff"/><path d="M27 19 H36 M27 29 H36"/>',
  順序尺度: '<path d="M4 42 V28 H17 V16 H31 V33 H44 V42Z" fill="#8fd3ff"/><path d="M24 23 V34 M10.500 34 V36 M37.500 37 V38"/>',
  間隔尺度: '<path d="M19 28 V9 a5 5 0 0 1 10 0 V28 a9 9 0 1 1 -10 0Z" fill="#fff"/><circle cx="24" cy="35" r="4" fill="#ef6a5b"/><path d="M24 31 V17 M35 10 H40 M35 18 H40 M35 26 H40"/>',
  比例尺度: '<rect x="3" y="16" width="42" height="17" rx="3" fill="#8bd8a0"/><path d="M11 16 V24 M18 16 V21 M25 16 V24 M32 16 V21 M39 16 V24"/>',
};
