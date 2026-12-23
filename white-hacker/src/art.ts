/** 絵はすべてコードで描く */
type Hair = "short" | "bob" | "bun" | "bald" | "messy" | "long";
interface Look { skin: string; hair: Hair; hc: string; top: string; bg: string; extra?: string; front?: string; mouth?: string }
const INK = "#1c2b36";

function face(l: Look): string {
  const back: Record<Hair, string> = {
    short: "", bald: "", messy: "",
    bob: `<path d="M24 46C22 20 78 20 76 46l2 22q-28 8-56 0z" fill="${l.hc}"/>`,
    long: `<path d="M23 46C20 18 80 18 77 46l5 38H18z" fill="${l.hc}"/>`,
    bun: `<circle cx="50" cy="15" r="10" fill="${l.hc}"/>`,
  };
  const fringe: Record<Hair, string> = {
    short: `<path d="M27 46c-3-26 12-29 23-29s27 4 23 29c-3-8-5-11-8-14-9 3-24 3-31-1-3 4-5 8-7 15z" fill="${l.hc}"/>`,
    bob: `<path d="M26 48c-2-26 10-31 24-31s26 5 24 31c-3-7-5-10-6-15-14 2-22-1-27-6-3 9-9 13-15 21z" fill="${l.hc}"/>`,
    long: `<path d="M26 50c-3-28 11-33 24-33s27 5 24 33c-5-6-12-11-24-20-10 8-19 12-24 20z" fill="${l.hc}"/>`,
    bun: `<path d="M27 45c-2-22 10-27 23-27s25 5 23 27c-7-8-14-13-23-13s-17 5-23 13z" fill="${l.hc}"/>`,
    messy: `<path d="M25 47l-3-13 6 2-1-11 8 4 3-10 8 6 7-8 4 9 9-4-1 10 9-1-5 8 4 8c-6-4-9-8-11-13-12 4-23 3-29-1-3 5-5 9-8 14z" fill="${l.hc}"/>`,
    bald: `<path d="M27 47q-3-7 0-13 2 5 2 11zM73 47q3-7 0-13-2 5-2 11z" fill="${l.hc}"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${l.bg}"/>${back[l.hair]}
<path d="M14 100c0-20 14-26 36-26s36 6 36 26z" fill="${l.top}"/><path d="M41 64h18v12q-9 8-18 0z" fill="${l.skin}"/><path d="M41 69q9 7 18 0v4q-9 6-18 0z" fill="${INK}" opacity=".16"/>
<circle cx="27" cy="50" r="5" fill="${l.skin}"/><circle cx="73" cy="50" r="5" fill="${l.skin}"/><path d="M28 42c0-30 44-30 44 0 0 18-8 28-22 28S28 60 28 42z" fill="${l.skin}"/>
${fringe[l.hair]}<ellipse cx="41" cy="49" rx="2.6" ry="3.4" fill="${INK}"/><ellipse cx="59" cy="49" rx="2.6" ry="3.4" fill="${INK}"/>
<path d="M36 41q5-3 9-1M55 40q5-2 9 1" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>${l.mouth ?? `<path d="M44 59q6 5 12 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`}${l.front ?? ""}${l.extra ?? ""}</svg>`;
}
const glasses = `<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="41" cy="49" r="8"/><circle cx="59" cy="49" r="8"/><path d="M49 49h2"/></g>`;

export const FACES: Record<string, string> = {
  三雲: face({ skin: "#e8bd98", hair: "short", hc: "#8d99a3", top: "#2e4a5c", bg: "#ffc845",
    extra: `<path d="M24 32q-4-1-6 4 14 4 32 4t32-4q-2-5-6-4-2-20-26-20T24 32z" fill="#fff"/><path d="M24 32q26 7 52 0l.6-4Q50 34 23.500 28z" fill="${INK}"/>`, mouth: `<path d="M44 60h12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` }),
  ナギ: face({ skin: "#f2cdaa", hair: "bob", hc: "#1f5f66", top: "#e8eef0", bg: "#7fd3c4",
    extra: `<path d="M23 48C20 8 80 8 77 48" fill="none" stroke="#ff6b57" stroke-width="5"/><rect x="17" y="42" width="10" height="17" rx="5" fill="#ff6b57"/><rect x="73" y="42" width="10" height="17" rx="5" fill="#ff6b57"/>` }),
  ムギタ: face({ skin: "#f0c39c", hair: "short", hc: "#6b4226", top: "#fff", bg: "#f6b26b",
    extra: `<path d="M28 30q-14-2-10-14 6-9 15-4 6-10 17-10t17 10q9-5 15 4 4 12-10 14z" fill="#fff"/><path d="M28 27h44v8H28z" fill="#dfe6ea"/><circle cx="35" cy="57" r="4" fill="#ff6b57" opacity=".35"/><circle cx="65" cy="57" r="4" fill="#ff6b57" opacity=".35"/>` }),
  シオリ: face({ skin: "#d9a57e", hair: "long", hc: "#2b2340", top: "#2f86c9", bg: "#a9dcf2",
    extra: `<path d="M60 27q8-7 14 0 5-5 7-5-2 6 0 11-3 0-7-4-7 6-14-2z" fill="#ffc845"/><circle cx="64" cy="27" r="1.200" fill="${INK}"/>` }),
  フミ: face({ skin: "#f4d3b5", hair: "bun", hc: "#4a3a34", top: "#8a4b5c", bg: "#d8c7ec", extra: glasses }),
  アオイ: face({ skin: "#eec19a", hair: "messy", hc: "#1f2430", top: "#24405e", bg: "#ffd9d2",
    extra: `<path d="M27 32q23-8 46 0v-6q-23-8-46 0z" fill="#ff6b57"/><path d="M42 75l8 9 8-9" fill="none" stroke="#fff" stroke-width="3"/>` }),
  トク: face({ skin: "#dba982", hair: "bald", hc: "#c9d2d8", top: "#c8402f", bg: "#cfe3a8",
    extra: `<path d="M36 57q14-8 28 0-7 5-14 1-7 4-14-1z" fill="#c9d2d8"/><path d="M44 74l6 20 6-20" fill="#fff"/>`, mouth: `<path d="M46 62q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none"/>` }),
  ハヤセ: face({ skin: "#f0c8a4", hair: "messy", hc: "#33353d", top: "#4c5d6b", bg: "#b9c7d1",
    extra: `<path d="M36 55q5 3 9 0M55 55q5 3 9 0" stroke="#7a5b52" stroke-width="1.500" fill="none"/><path d="M42 75h16l-8 8z" fill="#fff"/><path d="M47 82h6l3 18H44z" fill="#ff6b57"/>`, mouth: `<path d="M44 61q6-4 12 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` }),
};

const bread = (x: number, y: number): string => `<g transform="translate(${x} ${y})"><path d="M0 22q-8-22 22-22t22 22z" fill="#d98b3f"/><path d="M10 7l6 9M20 4l5 10M31 6l3 9" stroke="#f7cf8f" stroke-width="3" stroke-linecap="round"/></g>`;
const fish = (x: number, y: number, c: string, k = 1): string => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M0 0q16-16 36 0l12-9q-3 9 0 18L36 0Q16 16 0 0z" fill="${c}"/><circle cx="9" cy="-2" r="2" fill="${INK}"/></g>`;
const books = (x: number, y: number): string => ["#c8402f", "#2f86c9", "#ffc845", "#3a8f6b", "#8a4b5c", "#e8eef0", "#e07b39"].map((c, i) => `<rect x="${x + i * 15}" y="${y - 44 - ((i * 7) % 12)}" width="13" height="${44 + ((i * 7) % 12)}" fill="${c}"/><rect x="${x + i * 15 + 3}" y="${y - 36}" width="7" height="3" fill="#fff" opacity=".7"/>`).join("");

/** ページの中の <img> で使う絵 */
export const ART: Record<string, string> = {
  bakery: `<svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"><rect width="600" height="200" fill="#fbe3bd"/><path d="M0 0h600v34H0z" fill="#c8402f"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 60} 34h60v12a30 16 0 0 1-60 0z" fill="${i % 2 ? "#fff" : "#c8402f"}"/>`).join("")}<rect x="30" y="112" width="540" height="10" fill="#8a5a33"/><rect x="30" y="172" width="540" height="10" fill="#8a5a33"/>${[60, 130, 200, 330, 400, 480].map((x) => bread(x, 90)).join("")}${[90, 180, 280, 370, 460].map((x) => bread(x, 150)).join("")}</svg>`,
  aquarium: `<svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"><rect width="600" height="200" fill="#1773ad"/><path d="M0 60q150-40 300 0t300 0V0H0z" fill="#3aa0d6"/><path d="M0 200q60-50 130-20t150-10 170 10 150-14v34z" fill="#0d4f7c"/>${fish(80, 90, "#ffc845")}${fish(200, 60, "#ff8f7d", 0.8)}${fish(520, 70, "#ffc845", -0.9)}${fish(420, 130, "#7fd3c4", 0.8)}<path d="M270 118q-10-50 70-46 60 2 70 34 14-14 26-12-6 16-20 20-14 24-70 24-60 0-76-20z" fill="#d7e6ee"/><path d="M280 124q50 12 100 10-20 6-44 4-40 0-56-14z" fill="#fff"/><circle cx="300" cy="100" r="4" fill="${INK}"/><path d="M60 200q-6-30 4-50 10 22 2 50zM540 200q-8-34 2-60 12 26 4 60z" fill="#2fae8f"/></svg>`,
  library: `<svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"><rect width="600" height="200" fill="#5a4038"/>${[30, 220, 410].map((x) => `<rect x="${x}" y="14" width="160" height="176" fill="#3b2822"/>${books(x + 10, 92)}${books(x + 40, 180)}<path d="M${x} 92h160v8H${x}zM${x} 180h160v10H${x}z" fill="#8a6350"/>`).join("")}<circle cx="300" cy="30" r="46" fill="#ffc845" opacity=".18"/></svg>`,
  festival: `<svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"><rect width="600" height="200" fill="#8fd0ec"/><rect x="60" y="70" width="480" height="130" fill="#f3efe6"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${80 + i * 45}" y="88" width="30" height="26" fill="#5b93b8"/><rect x="${80 + i * 45}" y="128" width="30" height="26" fill="#5b93b8"/>`).join("")}<rect x="250" y="30" width="100" height="170" fill="#e4dccd"/><circle cx="300" cy="62" r="18" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M300 50v12l8 5" stroke="${INK}" stroke-width="3" fill="none"/><path d="M0 14q150 44 300 8t300-8" stroke="${INK}" stroke-width="2" fill="none"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${10 + i * 46} ${i < 7 ? 20 + Math.sin(i / 2) * 14 : 24 - Math.sin(i / 2) * 6}h26l-13 24z" fill="${["#ff6b57", "#ffc845", "#2fae8f"][i % 3]}"/>`).join("")}</svg>`,
};

/** 夜の港町の地図。光っている建物が依頼人 */
export function townMap(done: boolean[]): string {
  const win = (x: number, y: number, n: number, m: number, on: boolean, w = 12, g = 22): string => Array.from({ length: n * m }, (_, i) => `<rect x="${x + (i % n) * g}" y="${y + Math.floor(i / n) * g}" width="${w}" height="${w}" fill="${on || i % 3 === 0 ? "#ffd774" : "#29485a"}"/>`).join("");
  const spot = (i: number, x: number, y: number, body: string): string => `<g class="bld${done[i] ? " safe" : ""}" data-i="${i}" transform="translate(${x} ${y})">${body}</g>`;
  const far = Array.from({ length: 26 }, (_, i) => { const hh = 40 + ((i * 53) % 90); return `<rect x="${i * 48 - 10}" y="${330 - hh}" width="44" height="${hh}" fill="#1b3a49"/>${i % 2 ? `<rect x="${i * 48 + 4}" y="${345 - hh}" width="7" height="7" fill="#e9b44c" opacity=".7"/>` : ""}`; }).join("");
  return `<svg viewBox="0 40 1200 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="夜のミナト市の地図"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1c27"/><stop offset="1" stop-color="#2b5a68"/></linearGradient></defs>
<rect width="1200" height="560" fill="url(#sky)"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 71) % 190}" r="${1 + (i % 3) * 0.5}" fill="#fff" opacity="${0.3 + (i % 4) * 0.15}"/>`).join("")}
<path d="M993 82a36 36 0 1 0 38 52 40 40 0 0 1-38-52z" fill="#f4eccb"/><path d="M0 300q180-110 380-40t420-10 400 30v80H0z" fill="#17323f"/>${far}
<path d="M0 325h1200v130q-300 30-620 14T0 470z" fill="#24434f"/><path d="M0 392q300-24 600-4t600-12" stroke="#4d6d78" stroke-width="22" fill="none"/><path d="M0 392q300-24 600-4t600-12" stroke="#e8eef0" stroke-width="2" stroke-dasharray="16 16" fill="none" opacity=".6"/>
<path d="M0 470q280-14 580 0t620-14v104H0z" fill="#0f3446"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${(i * 131) % 1180} ${492 + ((i * 29) % 60)}h${24 + (i % 4) * 12}" stroke="#ffd774" stroke-width="2" opacity="${0.15 + (i % 3) * 0.12}"/>`).join("")}
${spot(0, 70, 268, `<rect y="40" width="130" height="84" fill="#e7b98a"/><path d="M-10 40h150l-14-30H4z" fill="#a8412f"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${i * 26} 58h26v8a13 8 0 0 1-26 0z" fill="${i % 2 ? "#fff" : "#c8402f"}"/>`).join("")}<rect x="12" y="80" width="66" height="32" fill="#ffd774"/>${bread(20, 88)}<rect x="90" y="78" width="28" height="46" fill="#6b4226"/><rect x="92" y="-22" width="18" height="32" fill="#7d5644"/>`)}
${spot(1, 255, 400, `<path d="M0 76V34q0-34 80-34t80 34v42z" fill="#2f86c9"/><path d="M12 64V36q0-22 68-22t68 22v28z" fill="#8fdcf5"/>${fish(30, 44, "#ff8f7d", 0.7)}${fish(130, 36, "#ffc845", -0.7)}<path d="M66 76V50h28v26z" fill="#134a73"/>`)}
${spot(2, 285, 232, `<path d="M0 50L95 0l95 50z" fill="#cbb79c"/><rect x="6" y="50" width="178" height="92" fill="#a5917a"/>${[16, 50, 84, 118, 152].map((x) => `<rect x="${x}" y="54" width="18" height="84" fill="#e9dcc6"/>`).join("")}${[36, 70, 104, 138].map((x) => `<rect x="${x}" y="68" width="12" height="56" fill="#ffd774"/>`).join("")}<rect x="-4" y="136" width="198" height="10" fill="#d8c7ac"/>`)}
${spot(3, 545, 226, `<rect y="40" width="210" height="112" fill="#d5dcd8"/><rect x="82" width="46" height="152" fill="#c0cbc8"/><circle cx="105" cy="24" r="14" fill="#fff"/><path d="M105 15v9l6 4" stroke="${INK}" stroke-width="2.500" fill="none"/>${win(10, 54, 3, 3, true, 14, 24)}${win(138, 54, 3, 3, true, 14, 24)}<rect x="94" y="116" width="22" height="36" fill="#29485a"/><path d="M0 40q50 26 105 8 60 18 105-8" stroke="#ff6b57" stroke-width="3" fill="none"/>`)}
${spot(4, 800, 268, `${["#7c5ba6", "#c8702f", "#3a8f6b"].map((c, i) => `<rect x="${i * 58}" y="${22 + (i % 2) * 12}" width="56" height="${98 - (i % 2) * 12}" fill="${c}"/><rect x="${i * 58 + 8}" y="78" width="40" height="42" fill="#ffd774"/><path d="M${i * 58} 62h56v8H${i * 58}z" fill="#fff"/>`).join("")}<path d="M-8 20Q86-22 182 20" stroke="#e8eef0" stroke-width="7" fill="none"/>${[14, 50, 86, 122, 158].map((x) => `<circle cx="${x}" cy="${26 - Math.sin((x / 172) * 3.14) * 14}" r="7" fill="#ff8f5c"/>`).join("")}`)}
${spot(5, 1020, 196, `<rect y="30" width="120" height="176" fill="#5e7886"/><rect x="26" width="68" height="34" fill="#4c6572"/><path d="M60-36v36M44-26h32M50-14h20" stroke="#e8eef0" stroke-width="4"/><circle class="blink" cx="60" cy="-38" r="6" fill="#ff6b57"/>${win(14, 46, 5, 6, true, 13, 21)}<rect x="44" y="176" width="32" height="30" fill="#ffd774"/>`)}
<g transform="translate(545 420)"><path d="M0 60h170l-24 34H22z" fill="#c8402f"/><path d="M40 60V32h70v28z" fill="#e8eef0"/><rect x="48" y="40" width="12" height="10" fill="#ffd774"/><rect x="68" y="40" width="12" height="10" fill="#ffd774"/><rect x="88" y="40" width="12" height="10" fill="#ffd774"/></g></svg>`;
}
export const HAT = `<svg viewBox="0 0 200 120" aria-hidden="true"><ellipse cx="100" cy="92" rx="96" ry="20" fill="#fff"/><path d="M42 90q2-76 34-78 14 0 24 8 10-8 24-8 32 2 34 78-58 18-116 0z" fill="#fff"/><path d="M41 74q59 18 118 0l1 17q-60 18-120 0z" fill="#ffc845"/></svg>`;
