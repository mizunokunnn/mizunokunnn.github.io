const page = (x: number, y: number, w: number, t: number, r: number, head: string, body: string): string => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M${w / 2} -70 L30 0 M${w / 2} -70 L${w - 30} 0" stroke="#3a2b3c" stroke-width="6"/><circle cx="${w / 2}" cy="-70" r="11" fill="#c3ced9" stroke="#3a2b3c" stroke-width="6"/><rect width="${w}" height="${t}" rx="18" fill="#fff" stroke="#3a2b3c" stroke-width="8"/><path d="M4 46 V20 Q4 4 20 4 H${w - 20} Q${w - 4} 4 ${w - 4} 20 V46Z" fill="${head}"/><path d="M4 48 H${w - 4}" stroke="#3a2b3c" stroke-width="7"/><circle cx="28" cy="26" r="7" fill="#fff"/><circle cx="52" cy="26" r="7" fill="#fff"/>${body}</g>`;
const text = (x: number, y: number, w: number[], c = "#d8c9b8"): string => w.map((v, i) => `<path d="M${x} ${y + i * 30} h${v}" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`).join("");
/** 木の工房。できあがったページを、壁にかざっている */
export const SCENE = `<rect width="1600" height="900" fill="#e9b777"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M0 ${i * 100 + 96} H1600" stroke="#d49c58" stroke-width="8"/>`).join("")}
  ${page(70, 170, 260, 310, -4, "#8fc7ff", `<rect x="24" y="70" width="212" height="110" rx="10" fill="#2c8fb0"/><path d="M80 125 q34 -34 70 0 q-36 34 -70 0 M150 125 l28 -22 v44Z" fill="#ff9f4a"/>${text(32, 214, [150, 190, 110])}`)}
  ${page(400, 120, 200, 230, 3, "#ffb0a3", `<circle cx="100" cy="112" r="42" fill="#ffd23f"/>${text(34, 180, [130, 90])}`)}${page(1010, 120, 200, 230, -3, "#8bd8a0", `<path d="M30 154 L80 84 L118 128 L140 104 L172 154Z" fill="#59b67f"/>${text(34, 184, [120, 80])}`)}
  ${page(1270, 170, 260, 310, 4, "#c9b6f5", `<rect x="24" y="70" width="98" height="98" rx="10" fill="#ef6a5b"/><rect x="138" y="70" width="98" height="98" rx="10" fill="#62a8ff"/>${text(32, 206, [180, 140, 160])}`)}
  <path d="M0 640 H1600 V900 H0Z" fill="#a8683c"/><path d="M0 640 H1600 V680 H0Z" fill="#c98448"/>
  <g stroke="#3a2b3c" stroke-width="8" stroke-linejoin="round"><path d="M130 640 V560 H230 V640Z" fill="#62a8ff"/><path d="M150 560 L140 470 M182 560 V450 M212 560 L224 480" stroke-width="16" stroke-linecap="round"/><path d="M1340 640 L1350 580 H1500 L1510 640Z" fill="#ef6a5b"/><path d="M1390 580 V556 H1460 V580" fill="none"/></g>`;
export const ICON = {
  picture: '<rect x="5" y="8" width="38" height="32" rx="5" fill="#8fd3ff"/><path d="M6 36 L18 22 L27 31 L33 25 L42 34" fill="#59b67f"/>',
  blank: '<path d="M11 5 H28 L38 15 V43 H11Z" fill="#fff"/><path d="M28 5 V15 H38"/>',
  sample: '<path d="M24 4 L30 17 L44 19 L34 29 L36 43 L24 36 L12 43 L14 29 L4 19 L18 17Z" fill="#ffd23f"/>',
  open: '<path d="M5 39 V10 H18 L22 15 H40 V21 M5 39 L13 21 H45 L38 39Z" fill="#ffc78a"/>',
  save: '<path d="M24 6 V28 M14 19 L24 29 L34 19 M8 32 V41 H40 V32" stroke-width="5"/>',
  send: '<rect x="9" y="7" width="30" height="37" rx="5" fill="#8bd8a0"/><path d="M18 4 H30 V11 H18Z" fill="#fff"/><path d="M16 21 L20 25 L27 17 M17 35 H31"/>',
};
export const DONE = '<path d="M24 4 L30 17 L44 19 L34 29 L36 43 L24 36 L12 43 L14 29 L4 19 L18 17Z" fill="#ffd23f"/>', YET = '<circle cx="24" cy="24" r="17" stroke="#a4aaba" stroke-dasharray="6 7"/>';
