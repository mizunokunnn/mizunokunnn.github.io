/** 背景の絵。世界の高さは900、足もとは y=560。左はクレヨンのなめらかな絵、右へ行くほど四角い画素になる */
import { bits, hinata, hokorin, INK, line, shadow } from "./chars.ts";

export interface Layer { depth: number; svg: string }

export const svg = (w: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="900" viewBox="0 0 ${w} 900" aria-hidden="true">${body}</svg>`;
export const shade = (rx: number): string => `<ellipse cx="0" cy="592" rx="${rx}" ry="16" fill="#1d1836" opacity=".28"/>`;
export const label = (x: number, y: number, t: string, size = 34, fill = INK): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
export const times = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
export const at = (x: number, body: string, rx = 0): string => `<g transform="translate(${x} 0)">${rx ? shade(rx) : ""}${body}</g>`;
export const board = (x: number, y: number, w: number, t: string, size = 38): string =>
  `<rect x="${x - w / 2}" y="${y}" width="${w}" height="64" rx="14" fill="#fffaf0" ${line(7)}/>${label(x, y + 45, t, size)}`;
export const pole = (x: number, y: number, c = "#c98d45"): string => `<path d="M${x} ${y} V588" ${line(22)}/><path d="M${x} ${y} V588" stroke="${c}" stroke-width="10"/>`;

/** 文字の絵を、四角い画素の絵にする */
const sprite = (rows: string[], pal: Record<string, string>, c: number, x: number, y: number): string =>
  Object.entries(pal).map(([k, f]) => `<path fill="${f}" d="${bits(rows.map((r) => [...r].map((q) => (q === k ? "#" : ".")).join("")), c, x, y)}"/>`).join("");
const TREE = ["...kkkk...", "..kggggk..", ".kglggggk.", "kgllggrggk", "kglggggggk", "kgggrggggk", "kggggggdgk", ".kggggddk.", "..kkttkk..", "...kttk...", "...kttk...", "...kttk...", "..kttttk.."];
const TREEP = { k: INK, g: "#6fbf6a", l: "#a9df8f", r: "#e5533d", d: "#4d9a55", t: "#b97a45" };
const CLOUD = ["....www.....", "..wwwwwww...", ".wwwwwwwwww.", "wwwwwwwwwwww", ".ssssssssss."];
const FLOWER = [".r.r.", "rryrr", ".r.r.", "..g..", ".gg..", "..g.."];
/** クレヨンのぬり跡 */
const scribble = (x: number, y: number, w: number, h: number, c: string, n = 9): string =>
  `<path d="M${x} ${y + h} ${times(n, (i) => `L${(x + ((i + 0.5) * w) / n).toFixed(0)} ${y + (i % 2 ? h : 0)} `)}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>`;
const smoothTree = (x: number, faded = false): string => faded
  ? `<g transform="translate(${x} 0)" fill="none" stroke="#b9ad98" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"><path d="M-20 580 V430 M20 580 V430"/><path d="M-90 400 Q-130 320 -60 280 Q-30 200 50 240 Q130 250 110 340 Q130 430 30 430 Q-50 450 -90 400Z"/></g>`
  : `<g transform="translate(${x} 0)"><path d="M-22 582 Q-14 500 -22 420 H22 Q14 500 24 582Z" fill="#b97a45" ${line(7)}/><path d="M-90 400 Q-130 320 -60 280 Q-30 200 50 240 Q130 250 110 340 Q130 430 30 430 Q-50 450 -90 400Z" fill="#7cc576" ${line(8)}/>${scribble(-70, 290, 150, 100, "#4d9a55", 8)}<circle cx="-30" cy="330" r="13" fill="#e5533d" ${line(4)}/><circle cx="50" cy="300" r="13" fill="#e5533d" ${line(4)}/><circle cx="30" cy="380" r="13" fill="#e5533d" ${line(4)}/></g>`;
const smoothFlower = (x: number, y: number, c: string): string => `<g transform="translate(${x} ${y})"><path d="M0 0 Q-6 26 2 52 M0 34 q-20 -4 -22 -18 q20 0 22 18" fill="#7cc576" ${line(5)}/>${times(5, (i) => `<circle cx="0" cy="-15" r="11" transform="rotate(${i * 72})" fill="${c}" ${line(4)}/>`)}<circle r="8" fill="#ffd23f" ${line(4)}/></g>`;

// ---- 1章 ますめの原っぱ ----
export const FIELD_W = 2960;
export const FIELD_SKY = "linear-gradient(#a9dcef,#dff1e6 50%,#fff3d3 82%)";
export function fieldLayers(): Layer[] {
  const W = FIELD_W;
  const far = `<circle cx="420" cy="130" r="58" fill="#ffd23f" ${line(6)}/>${times(10, (i) => `<path d="M420 48 V22" transform="rotate(${i * 36} 420 130)" ${line(9)} style="stroke:#f0a63a"/>`)}`
    + `<path d="M-20 560 Q120 330 320 430 Q520 290 700 420 Q800 380 900 440 V560Z" fill="#b5dfc0"/>${scribble(20, 410, 780, 90, "#8fcaa3", 26)}`
    + `<path d="M900 560 V440 H960 V400 H1040 V360 H1160 V400 H1240 V440 H1320 V400 H1400 V360 H1480 V320 H1600 V360 H1680 V400 H1760 V440 H1840 V400 H2200 V560Z" fill="#b5dfc0"/><path d="M1040 400 h40 v40 h-40Z M1480 360 h40 v40 h-40Z M1600 400 h40 v40 h-40Z M1200 480 h40 v40 h-40Z M1760 480 h40 v40 h-40Z" fill="#8fcaa3"/>`;
  const cloud = (x: number, y: number, s: number): string => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 60 Q-40 58 -36 26 Q-28 0 6 6 Q22 -34 66 -22 Q106 -30 116 6 Q156 4 156 36 Q150 62 116 60Z" fill="#fff" stroke="#8fb9c8" stroke-width="5"/>`;
  const mid = cloud(180, 130, 1.1) + cloud(640, 210, 0.8) + `<g opacity=".7">${`<path transform="translate(980 110)" d="M0 60 Q-40 58 -36 26 Q-28 0 6 6 Q22 -34 66 -22 Q106 -30 116 6 Q156 4 156 36 Q150 62 116 60Z" fill="none" stroke="#9db7bd" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>`}</g>`
    + times(4, (i) => sprite(CLOUD, { w: "#fff", s: "#c5dfe8" }, 18, 1330 + i * 390, 90 + (i % 2) * 90))
    + `<path d="M0 560 V500 Q180 440 380 490 T800 480 T1140 500 V560Z" fill="#93cf9b"/><path d="M1140 560 V480 H1230 V450 H1350 V480 H1470 V510 H1620 V480 H1770 V450 H1890 V480 H2040 V510 H2160 V480 H2310 V450 H2460 V480 H3060 V560Z" fill="#93cf9b"/>`;
  // 地面：左は波線、右は40きざみの段
  let main = `<path d="M0 548 Q180 530 360 546 T720 544 T1080 546 T1400 544 V900 H0Z" fill="#a6d977"/><path d="M1400 540 H1560 V530 H1760 V540 H2000 V550 H2200 V540 H2440 V530 H2640 V540 H${W} V900 H1400Z" fill="#a6d977"/>`
    + `<path d="M0 548 Q180 530 360 546 T720 544 T1080 546 T1400 544 V540 H1560 V530 H1760 V540 H2000 V550 H2200 V540 H2440 V530 H2640 V540 H${W}" fill="none" ${line(7)}/>`
    + `<path d="M0 668 Q300 650 640 670 T1400 660 H1600 V680 H1900 V660 H2300 V680 H2600 V660 H${W} V900 H0Z" fill="#7dbb5e"/>`
    + times(16, (i) => `<path d="M${30 + i * 88} ${600 + (i % 3) * 22} l10 -20 l8 20 l10 -16" fill="none" stroke="#6aa84f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)
    + times(20, (i) => `<path d="M${1440 + i * 78} ${590 + (i % 3) * 24} h12 v-12 h12 v12 h12 v12 h-36Z" fill="#6aa84f"/>`);
  main += smoothTree(120) + smoothTree(900, true) + times(5, (i) => smoothFlower([250, 420, 800, 1000, 1290][i]!, 520 + (i % 2) * 12, ["#ff9d8c", "#c9aeea", "#fff", "#ff9d8c", "#c9aeea"][i]!));
  // 2つの温度計
  main += at(620, `${pole(0, 480)}<rect x="-150" y="190" width="300" height="300" rx="20" fill="#fffaf0" ${line(8)}/>${label(0, 234, "きょうの気温", 30)}
    <path d="M-86 262 a16 16 0 0 1 32 0 V400 a30 30 0 1 1 -32 0Z" fill="#fff" ${line(6)}/><circle cx="-70" cy="424" r="19" fill="#e5533d"/><path d="M-70 424 V326" stroke="#e5533d" stroke-width="13" stroke-linecap="round"/><path d="${times(8, (i) => `M-44 ${274 + i * 17}h${i % 2 ? 12 : 20}`)}" ${line(4)}/>
    <rect x="0" y="300" width="124" height="86" rx="12" fill="#26203a" ${line(6)}/>${label(62, 361, "23℃", 46, "#8dff9e")}`, 170);
  // 思い出の絵の額。まん中の友だちが、影だけになっている
  main += at(1180, `<path d="M-120 588 L-60 470 M120 588 L60 470" ${line(18)}/><rect x="-200" y="140" width="400" height="350" rx="12" fill="#c98d45" ${line(9)}/><rect x="-170" y="170" width="340" height="290" fill="#fffaf0" ${line(6)}/>
    <path d="M-166 400 Q-60 370 40 396 T166 390 V456 H-166Z" fill="#d9ecc4"/><g opacity=".4"><g transform="translate(-168 290) scale(.44)">${hokorin("happy")}</g></g>
    <g transform="translate(-30 252)" stroke="#cdbfae" class="glow">${shadow(20)}</g><path d="M-140 200 q20 -14 40 0 M90 210 q24 -16 50 0" fill="none" stroke="#c9d9dd" stroke-width="7" stroke-linecap="round"/>`, 230);
  // 四角い木
  main += at(1440, sprite(TREE, TREEP, 26, -130, 252), 130);
  // 写し台
  main += at(1960, `<path d="M-110 588 L-70 470 M110 588 L70 470" ${line(18)}/><rect x="-160" y="196" width="320" height="300" rx="14" fill="#fffaf0" ${line(9)}/><path d="${times(8, (i) => `M${-126 + i * 36} 226 V466 M-140 ${238 + i * 32} H140`)}" stroke="#8fcfc0" stroke-width="4"/>${sprite(["...bb...", "..bbbb..", ".bbbbbb.", "bbwwwwbb", ".bbbbbb.", "..bbbb..", "...bb..."], { b: "#e88f3f", w: "#fff" }, 32, -128, 236)}${board(0, 104, 300, "写しの台", 40)}`, 190);
  main += sprite(FLOWER, { r: "#e5533d", y: "#ffd23f", g: "#4d9a55" }, 12, 2160, 512) + sprite(FLOWER, { r: "#7a6bb5", y: "#ffd23f", g: "#4d9a55" }, 12, 1640, 520) + sprite(FLOWER, { r: "#fff", y: "#ffd23f", g: "#4d9a55" }, 12, 2380, 516);
  // 読めない道しるべ
  main += at(2680, `${pole(0, 420)}<path d="M-170 180 H130 L200 300 L130 420 H-170Z" fill="#fffaf0" ${line(9)}/><g class="unread">${sprite(["#.##.#.#", ".##.###.", "##.#..##", ".#.##.#.", "#.#.##.#", ".###.#.."], { "#": INK, ".": "#d8cbb6" }, 32, -128, 204)}</g><g class="read">${label(0, 292, "色の", 70)}${label(0, 372, "工房", 70)}</g>`, 210);
  main += at(2860, sprite(TREE, TREEP, 26, -60, 252), 130);
  return [{ depth: 0.25, svg: svg(2200, far) }, { depth: 0.5, svg: svg(3060, mid) }, { depth: 1, svg: svg(W, main) }];
}

/** 消えかけた思い出の絵。カメラの画面と、机の上のアルバムの両方に使う */
const PICTURE = `<rect width="400" height="250" fill="#fffaf0"/><path d="M0 180 Q100 140 210 170 T400 160 V250 H0Z" fill="#cfe6bd"/><circle cx="340" cy="50" r="28" fill="#ffe9a0"/><g opacity=".45"><g transform="translate(20 74) scale(.5)">${hokorin("happy")}</g></g><g transform="translate(206 92)" stroke="#d5c8b8">${shadow(17)}</g>`;

/** 主人公がクレヨンで描き直した絵 */
const REDRAWN = `<path d="M0 180 Q100 140 210 170 T400 160 V250 H0Z" fill="#a6d977"/><circle cx="350" cy="44" r="26" fill="#ffd23f"/><g transform="translate(20 66) scale(.54)">${hokorin("happy")}</g><g transform="translate(190 66) scale(.54)">${hinata("happy")}</g>`;

/** 夜の自分の部屋。saved をわたすと結末の部屋になり、画面に写した絵、アルバムに描き直した絵が入る */
export function roomSvg(saved = ""): string {
  let stars = "";
  for (let i = 0; i < 26; i++) stars += `<circle cx="${-840 + ((i * 487) % 2960)}" cy="${70 + ((i * 131) % 210)}" r="${2 + (i % 3)}" fill="#fff6c9"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect x="-900" width="3100" height="900" fill="#5b5390"/>
  ${[-560, 20, 1010, 1590].map((x) => `<rect x="${x}" y="60" width="250" height="300" rx="10" fill="#1f2350" ${line(8)}/>`).join("")}
  <g clip-path="url(#win)">${stars}<path d="M20 330 l50 -40 40 26 60 -56 100 70 v30 H20Z" fill="#343a72"/><circle cx="1180" cy="130" r="36" fill="#ffeaa0"/><circle cx="1164" cy="122" r="32" fill="#1f2350"/></g>
  <clipPath id="win">${[-560, 20, 1010, 1590].map((x) => `<rect x="${x + 4}" y="64" width="242" height="292" rx="8"/>`).join("")}</clipPath>
  ${[-560, 20, 1010, 1590].map((x) => `<path d="M${x + 125} 62 v296 M${x} 210 h250" ${line(7)}/>`).join("")}
  <path d="M-900 520 H2200 V900 H-900Z" fill="#a8693f"/><path d="M-900 520 H2200" ${line(8)}/><path d="M-900 544 H2200" stroke="#c98a58" stroke-width="16"/>
  <ellipse cx="640" cy="560" rx="470" ry="60" fill="#ffe2a0" opacity=".25"/>
  <path d="M588 470 h104 l14 56 h-132Z" fill="#8b98a8" ${line(7)}/><path d="M520 524 h240 v20 h-240Z" fill="#c3ced9" ${line(7)}/>
  <rect x="330" y="50" width="620" height="430" rx="26" fill="#46505f" ${line(8)}/><rect x="358" y="78" width="564" height="366" rx="10" fill="#26203a"/>
  <clipPath id="pic"><rect width="400" height="250"/></clipPath><g transform="translate(440 90)"><g clip-path="url(#pic)">${saved || PICTURE}</g><path d="M14 50 V14 H50 M350 14 H386 V50 M386 200 V236 H350 M50 236 H14 V200" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/></g>
  ${saved ? `<text x="640" y="400" text-anchor="middle" font-size="30" font-weight="700" fill="#8dff9e">保存しました</text>` : `<g class="akey"><rect x="520" y="362" width="240" height="66" rx="14" fill="${INK}"/><rect x="520" y="354" width="240" height="66" rx="14" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><text x="640" y="399" text-anchor="middle" font-size="32" font-weight="700" fill="${INK}">撮る</text></g>`}
  <path d="M360 590 L640 604 L920 590 L960 760 L640 776 L320 760Z" fill="#7a4a6e" ${line(8)}/><path d="M376 580 Q520 568 640 594 Q760 568 904 580 L934 742 Q770 728 640 758 Q510 728 346 742Z" fill="#fffaf0" ${line(7)}/><path d="M640 594 V758" ${line(5)}/>
  <g transform="translate(676 600) skewX(6) scale(.55 .5)">${saved ? `<rect width="400" height="250" fill="#fffaf0"/><g class="newpic">${REDRAWN}</g>` : PICTURE}<rect width="400" height="250" fill="none" ${line(8)}/></g><text x="500" y="652" text-anchor="middle" font-size="30" font-weight="700" fill="${INK}">思い出の絵</text><path d="M410 684 H590 M404 712 H560" stroke="#cbbfae" stroke-width="6" stroke-linecap="round"/></svg>`;
}
