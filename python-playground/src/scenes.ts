// 課題のイラスト。プログラムが表示した文字が、絵の中の画面や看板に出る。

interface Slot {
  x: number;
  y: number;
  width: number;
  /** 表示できる行数 */
  lines: number;
  size: number;
  color: string;
}

interface Scene {
  back: string;
  art: string;
  slot: Slot;
}

const INK = "#1b2233";
const person = (x: number, y: number, shirt: string, hair = "#3b2a22") =>
  `<path d="M${x - 22} ${y + 62}v-16a22 22 0 0 1 44 0v16z" fill="${shirt}"/><circle cx="${x}" cy="${y}" r="17" fill="#f6cfae"/><path d="M${x - 18} ${y}a18 18 0 0 1 36 0q-9-10-18-10t-18 10z" fill="${hair}"/>`;
const panel = (x: number, y: number, w: number, h: number, fill: string, stroke = INK) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const slot = (x: number, y: number, width: number, lines: number, size: number, color = INK): Slot => ({ x, y, width, lines, size, color });
const phone = (body: string) =>
  `<rect x="100" y="10" width="120" height="180" rx="16" fill="${INK}"/><rect x="108" y="22" width="104" height="156" rx="6" fill="#fff"/>${body}`;

const SCENES: Record<string, Scene> = {
  menu: {
    back: "#f4d9a8",
    art: `<path d="M0 160h320v40H0z" fill="#c98f52"/><path d="M95 60 75 190M225 60l20 130" stroke="#7a4e2a" stroke-width="10"/>${panel(60, 24, 200, 116, "#2f5a45", "#7a4e2a")}`,
    slot: slot(160, 82, 180, 3, 22, "#fff"),
  },
  giga: {
    back: "#cfe3ff",
    art: phone(`<path d="M132 82a40 40 0 0 1 56 0M143 95a24 24 0 0 1 34 0" fill="none" stroke="#2f6fde" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="110" r="6" fill="#2f6fde"/>`),
    slot: slot(160, 146, 98, 2, 16),
  },
  movie: {
    back: "#3a2440",
    art: `${panel(50, 20, 220, 100, "#fff", "#8d6b96")}<g fill="#b3374a">${[40, 100, 160, 220, 280].map((x) => `<rect x="${x - 24}" y="146" width="48" height="60" rx="10"/>`).join("")}</g><circle cx="100" cy="142" r="15" fill="#241629"/><circle cx="220" cy="142" r="15" fill="#241629"/>`,
    slot: slot(160, 70, 200, 2, 30),
  },
  coaster: {
    back: "#bfe6f7",
    art: `<path d="M0 150Q60 150 90 80T170 60T250 130T320 120" fill="none" stroke="#e0533d" stroke-width="8"/><path d="M60 140v60M100 65v135M170 62v138M240 122v78" stroke="#8a97a8" stroke-width="5"/><path d="M0 185h320v15H0z" fill="#7cb86a"/><rect x="112" y="32" width="62" height="24" rx="8" fill="#ffd049" stroke="${INK}" stroke-width="3" transform="rotate(-8 143 44)"/>${panel(180, 134, 132, 48, "#fff")}${person(36, 122, "#2f6fde")}`,
    slot: slot(246, 158, 120, 1, 22),
  },
  aquarium: {
    back: "#1c5f8f",
    art: `<g fill="#ffb347"><ellipse cx="70" cy="50" rx="28" ry="16"/><path d="m44 50-20-14v28z"/></g><g fill="#ff8fa0"><ellipse cx="250" cy="42" rx="22" ry="13"/><path d="m270 42 18-12v24z"/></g><circle cx="78" cy="46" r="3" fill="${INK}"/><circle cx="238" cy="39" r="3" fill="${INK}"/><path d="M20 200q14-40 0-70M44 200q-12-30 2-54M292 200q12-40-2-66" stroke="#4fb286" stroke-width="9" fill="none" stroke-linecap="round"/>${panel(84, 84, 152, 80, "#fff")}<path d="M206 88v72" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`,
    slot: slot(146, 124, 112, 2, 26),
  },
  coupon: {
    back: "#d9f2df",
    art: `<path d="M0 0h320v26H0z" fill="#1d9a5b"/><path d="M0 26h320v10H0z" fill="#ff8b3d"/><path d="M0 150h320v50H0z" fill="#e6e9ef"/>${panel(110, 58, 170, 86, "#263041")}<path d="M180 144h30v14h-30z" fill="${INK}"/>${person(52, 98, "#1d9a5b")}`,
    slot: slot(195, 101, 150, 2, 32, "#9ff0b8"),
  },
  saving: {
    back: "#ffe3ec",
    art: `<ellipse cx="74" cy="118" rx="56" ry="44" fill="#ff9fb8"/><path d="M40 82l-4-24 24 12z" fill="#ff9fb8"/><circle cx="46" cy="106" r="4" fill="${INK}"/><ellipse cx="24" cy="122" rx="11" ry="9" fill="#f27a99"/><path d="M50 158v18M98 158v18" stroke="#f27a99" stroke-width="12"/><path d="M62 78h26" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="75" cy="50" r="15" fill="#ffd049" stroke="#c98f00" stroke-width="4"/>${panel(148, 18, 160, 164, "#fff", "#f27a99")}`,
    slot: slot(228, 100, 148, 6, 17),
  },
  duty: {
    back: "#e8ecd8",
    art: `${panel(14, 14, 180, 128, "#2f5a45", "#a9743f")}<path d="M0 170h320v30H0z" fill="#d1a56d"/>${person(252, 78, "#6a7fd1")}<path d="m290 60-26 110" stroke="#a9743f" stroke-width="6"/><path d="M250 166h32l6 24h-46z" fill="#e8c04d"/>`,
    slot: slot(104, 78, 164, 6, 17, "#fff"),
  },
  stamp: {
    back: "#f3e3cf",
    art: `${panel(20, 50, 280, 100, "#fff", "#8a5a35")}<path d="M40 74h90M40 126h60" stroke="#e0c9ae" stroke-width="8" stroke-linecap="round"/><path d="M250 20h34v18l8 14h-50l8-14z" fill="#b3374a"/>`,
    slot: slot(160, 100, 262, 1, 24, "#c0392b"),
  },
  goal: {
    back: "#dfe4ff",
    art: `<path d="M0 156h320v44H0z" fill="#a8b2e6"/>${panel(22, 66, 116, 76, INK)}<circle cx="50" cy="104" r="13" fill="#e0533d"/><circle cx="110" cy="104" r="13" fill="#2f9fde"/><rect x="66" y="80" width="28" height="48" fill="#cfe3ff"/>${panel(164, 34, 140, 84, "#fff")}<path d="m172 104-22 16 30-6z" fill="#fff" stroke="${INK}" stroke-width="4"/>`,
    slot: slot(234, 76, 124, 2, 28),
  },
  viral: {
    back: "#2a2140",
    art: phone(`<rect x="108" y="22" width="104" height="92" fill="#ffb3a1"/><path d="M148 50v36l30-18z" fill="#fff"/>`) + `<g fill="#ff5d7a"><path d="M52 70c-16-20-38 2 0 30 38-28 16-50 0-30z"/><path d="M266 120c-13-16-30 2 0 24 30-22 13-40 0-24z"/><path d="M262 40c-9-11-20 1 0 16 20-15 9-27 0-16z"/></g>`,
    slot: slot(160, 146, 98, 2, 24),
  },
  register: {
    back: "#fbe7c6",
    art: `<path d="M0 158h320v42H0z" fill="#b98a55"/>${panel(24, 86, 130, 72, "#4a5568")}<rect x="38" y="98" width="102" height="22" fill="#9ff0b8"/><g fill="#cfd6e2"><rect x="40" y="128" width="20" height="10"/><rect x="68" y="128" width="20" height="10"/><rect x="96" y="128" width="20" height="10"/></g><path d="M178 20h122v140l-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8-10-8-12 8-10-8-10 8z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M196 44h86M196 60h60" stroke="#cfd6e2" stroke-width="6"/>`,
    slot: slot(239, 102, 110, 3, 20),
  },
  score: {
    back: "#f0b26b",
    art: `<path d="M0 100h320M160 100v100" stroke="#fff" stroke-width="4"/><circle cx="160" cy="160" r="32" fill="none" stroke="#fff" stroke-width="4"/>${panel(66, 16, 188, 76, INK, "#fff")}<circle cx="60" cy="150" r="28" fill="#d9692b" stroke="${INK}" stroke-width="4"/><path d="M32 150h56M60 122v56M42 129q16 21 0 42M78 129q-16 21 0 42" fill="none" stroke="${INK}" stroke-width="3"/>`,
    slot: slot(160, 55, 170, 2, 30, "#ffd049"),
  },
  hot: {
    back: "#ffe08a",
    art: `<g stroke="#ff8b3d" stroke-width="8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M72 26v-14" transform="rotate(${a} 72 72)"/>`).join("")}</g><circle cx="72" cy="72" r="32" fill="#ff8b3d"/><path d="M0 162q80-26 160 0t160 0v38H0z" fill="#4db3d9"/><rect x="270" y="26" width="18" height="100" rx="9" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="279" cy="132" r="16" fill="#e0533d" stroke="${INK}" stroke-width="4"/><path d="M279 60v66" stroke="#e0533d" stroke-width="7"/>${panel(118, 58, 138, 64, "#fff")}`,
    slot: slot(187, 90, 124, 2, 21),
  },
  cheapest: {
    back: "#d3ecf0",
    art: `<path d="M0 166h320v34H0z" fill="#b8c2cc"/>${[16, 118, 220].map((x, i) => `<rect x="${x}" y="98" width="84" height="70" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M${x - 6} 76h96l-6 26H${x}z" fill="${["#e0533d", "#1d9a5b", "#2f6fde"][i]}"/><rect x="${x + 30}" y="120" width="24" height="48" fill="#c98f52"/>`).join("")}${panel(56, 10, 208, 50, "#fffbe0")}`,
    slot: slot(160, 35, 196, 1, 22),
  },
  parcel: {
    back: "#e5efd9",
    art: `<path d="M0 168h320v32H0z" fill="#98a3ad"/><rect x="24" y="66" width="150" height="90" rx="6" fill="#2f7d4f"/><path d="M174 92h44l28 32v32h-72z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M186 102h28l18 22h-46z" fill="#bfe6f7"/><g fill="${INK}"><circle cx="66" cy="160" r="17"/><circle cx="208" cy="160" r="17"/></g><g fill="#cfd6e2"><circle cx="66" cy="160" r="7"/><circle cx="208" cy="160" r="7"/></g>${panel(38, 82, 122, 52, "#fff", "#2f7d4f")}<rect x="256" y="124" width="48" height="44" fill="#d1a56d" stroke="#8a5a35" stroke-width="3"/><path d="M280 124v44" stroke="#8a5a35" stroke-width="5"/>`,
    slot: slot(99, 108, 112, 2, 28),
  },
  password: {
    back: "#dcd6f5",
    art: `<path d="M44 92V64a32 32 0 0 1 64 0v28" fill="none" stroke="#6b7488" stroke-width="13"/><rect x="26" y="88" width="100" height="82" rx="12" fill="#ffd049" stroke="${INK}" stroke-width="4"/><circle cx="76" cy="122" r="10" fill="${INK}"/><path d="M76 122v26" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${panel(150, 60, 154, 80, "#fff")}`,
    slot: slot(227, 100, 138, 2, 30),
  },
  locker: {
    back: "#e3e8f2",
    art: `<path d="M0 176h320v24H0z" fill="#b8c2cc"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${20 + i * 57}" y="78" width="52" height="98" fill="${i === 2 ? "#ffd049" : "#7d93c4"}" stroke="${INK}" stroke-width="3"/><path d="M${32 + i * 57} 92h28M${32 + i * 57} 100h28" stroke="${INK}" stroke-width="3"/><circle cx="${62 + i * 57}" cy="130" r="4" fill="${INK}"/>`).join("")}${panel(70, 12, 180, 50, "#fff")}`,
    slot: slot(160, 37, 164, 1, 24),
  },
  library: {
    back: "#f3e3cf",
    art: `<path d="M8 20h150v164H8z" fill="#a9743f"/><path d="M18 30h130v64H18zM18 104h130v70H18z" fill="#6d4524"/>${["#e0533d", "#2f6fde", "#1d9a5b", "#ffd049", "#8d6b96", "#4db3d9", "#ff8b3d"].map((color, i) => `<rect x="${22 + i * 18}" y="${40 + (i % 3) * 5}" width="15" height="${54 - (i % 3) * 5}" fill="${color}"/><rect x="${22 + i * 18}" y="${116 + ((i + 1) % 3) * 6}" width="15" height="${58 - ((i + 1) % 3) * 6}" fill="${color}"/>`).join("")}${panel(176, 34, 130, 116, "#fff")}<circle cx="172" cy="160" r="18" fill="#cfe3ff" stroke="${INK}" stroke-width="5"/><path d="m185 173 18 18" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`,
    slot: slot(241, 92, 114, 4, 20),
  },
  swap: {
    back: "#d9f2df",
    art: `<path d="M0 176h320v24H0z" fill="#7cb86a"/>${person(110, 98, "#2f6fde")}<path d="M88 159h44v19H88z" fill="#2f6fde"/>${person(210, 118, "#e0533d", "#5a3a1e")}<path d="M188 176h44v2h-44z" fill="#e0533d"/><path d="M130 82q30-26 58 12m0 0-3-14m3 14-14-3M190 132q-28 22-50 0m0 0 13-2m-13 2 3 13" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${panel(24, 12, 272, 44, "#fff")}`,
    slot: slot(160, 34, 256, 1, 20),
  },
  bubble: {
    back: "#fde3d2",
    art: `<path d="M0 186h320v14H0z" fill="#d1a56d"/>${[0, 1, 2, 3, 4].map((i) => person(40 + i * 60, 162 - i * 6, ["#2f6fde", "#e0533d", "#1d9a5b", "#8d6b96", "#ff8b3d"][i], i % 2 ? "#5a3a1e" : "#2b2320")).join("")}${panel(40, 10, 240, 104, "#2f5a45", "#a9743f")}`,
    slot: slot(160, 62, 222, 4, 17, "#fff"),
  },
  select: {
    back: "#e58a62",
    art: `<path d="M0 134h320M0 164h320M0 194h320" stroke="#fff" stroke-width="4"/>${person(60, 118, "#2f6fde")}<path d="M46 178l-16 14M74 178l18 10" stroke="#f6cfae" stroke-width="9" stroke-linecap="round"/><path d="M20 118h14M12 138h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="50" r="28" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M58 22v-10M58 50V32M58 50l12 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${panel(110, 14, 200, 108, INK, "#fff")}`,
    slot: slot(210, 68, 184, 4, 18, "#ffd049"),
  },
  ranking: {
    back: "#2a2140",
    art: `<path d="M18 132h40v48H18zM58 104h40v76H58zM98 148h40v32H98z" fill="#8d6b96"/><g font-size="22" font-weight="700" fill="#fff" text-anchor="middle"><text x="38" y="164">2</text><text x="78" y="138">1</text><text x="118" y="174">3</text></g><path d="M56 40h44v20a22 22 0 0 1-44 0zM72 80h12v12H72zM62 92h32v8H62z" fill="#ffd049"/><path d="M56 46H44q0 18 16 20M100 46h12q0 18-16 20" fill="none" stroke="#ffd049" stroke-width="5"/>${panel(156, 34, 150, 124, "#fff", "#ff5d7a")}`,
    slot: slot(231, 96, 134, 3, 22),
  },
  vote: {
    back: "#ffd9c2",
    art: `<path d="M0 0h320v22H0z" fill="#e0533d"/><path d="M0 22h320l-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16z" fill="#fff"/><rect x="20" y="110" width="92" height="76" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M44 126h44" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="m52 62 34 6-7 46-32-5z" fill="#fffbe0" stroke="${INK}" stroke-width="3"/>${panel(136, 54, 170, 132, "#2f5a45", "#a9743f")}`,
    slot: slot(221, 120, 156, 4, 19, "#fff"),
  },
  change: {
    back: "#d6e4ea",
    art: `<g stroke="${INK}" stroke-width="3"><circle cx="62" cy="62" r="34" fill="#e3c86a"/><circle cx="112" cy="106" r="26" fill="#cfd6e2"/><circle cx="52" cy="130" r="24" fill="#c98f52"/><circle cx="96" cy="160" r="19" fill="#e8ebf0"/></g><circle cx="52" cy="130" r="0"/><g font-size="17" font-weight="700" text-anchor="middle" fill="${INK}"><text x="62" y="68">500</text><text x="112" y="112">100</text><text x="52" y="136">10</text><text x="96" y="166">1</text></g>${panel(158, 18, 146, 164, "#fff")}`,
    slot: slot(231, 100, 132, 6, 18),
  },
  barcode: {
    back: "#f2efe6",
    art: `${panel(30, 22, 260, 100, "#fff")}<g fill="${INK}">${[5, 2, 2, 6, 3, 2, 5, 2, 3, 6, 2, 4, 2, 5, 3, 2, 6, 2, 3, 5, 2, 4].map((w, i) => `<rect x="${48 + i * 10.4}" y="36" width="${w}" height="72"/>`).join("")}</g><path d="M30 72h260" stroke="#e0533d" stroke-width="4"/>${panel(70, 138, 180, 48, "#263041")}`,
    slot: slot(160, 162, 166, 1, 24, "#9ff0b8"),
  },
};

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
/** 全角を1、半角を0.55とした、だいたいの幅 */
const widthOf = (text: string) => [...text].reduce((sum, char) => sum + (char.charCodeAt(0) < 0x7f ? 0.55 : 1), 0);

/** output が空なら「？」を出す */
export function drawScene(id: string, output: string): string {
  const { back, art, slot: box } = SCENES[id];
  let lines = output.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!lines.length) lines = ["？"];
  if (lines.length > box.lines) lines = lines.slice(-box.lines);
  const size = Math.min(box.size, ...lines.map((line) => box.width / widthOf(line)));
  const top = box.y - ((lines.length - 1) * size * 1.35) / 2;
  const texts = lines.map(
    (line, i) => `<text x="${box.x}" y="${(top + i * size * 1.35).toFixed(1)}" font-size="${size.toFixed(1)}">${escape(line)}</text>`,
  );
  return `<svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="${back}"/>${art}<g fill="${box.color}" font-weight="700" text-anchor="middle" dominant-baseline="central">${texts.join("")}</g></svg>`;
}
