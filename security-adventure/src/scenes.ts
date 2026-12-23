/** 背景の絵。世界の高さは900、足もとは y=560。 */
import { INK, line } from "./chars.ts";

export interface Layer { depth: number; svg: string }

export const svg = (w: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="900" viewBox="0 0 ${w} 900" aria-hidden="true">${body}</svg>`;
export const shade = (rx: number): string => `<ellipse cx="0" cy="592" rx="${rx}" ry="16" fill="#1d1836" opacity=".35"/>`;
export const label = (x: number, y: number, t: string, size = 34, fill = INK): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;

export const parcel = (x: number, y: number, w: number, h: number, c = "#e8b36b", d = "#c98d45"): string =>
  `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="8" fill="${c}"/><path d="M${w * 0.74} 0 H${w - 8} Q${w} 0 ${w} 8 V${h - 8} Q${w} ${h} ${w - 8} ${h} H${w * 0.74}Z" fill="${d}"/>
   <path d="M${w * 0.4} 0 h${w * 0.18} v${h} h${-w * 0.18}Z" fill="#fff3d3"/><rect width="${w}" height="${h}" rx="8" fill="none" ${line(6)}/></g>`;

export const times = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
export const at = (x: number, body: string, rx = 0): string => `<g transform="translate(${x} 0)">${rx ? shade(rx) : ""}${body}</g>`;
export const board = (x: number, y: number, w: number, t: string, size = 38): string =>
  `<rect x="${x - w / 2}" y="${y}" width="${w}" height="64" rx="14" fill="#fffaf0" ${line(7)}/>${label(x, y + 45, t, size)}`;
export const pole = (x: number, y: number, c = "#c98d45"): string => `<path d="M${x} ${y} V588" ${line(22)}/><path d="M${x} ${y} V588" stroke="${c}" stroke-width="10"/>`;
const letter = (x: number, y: number, r: number, s = 1): string => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-40" y="-26" width="80" height="52" rx="6" fill="#fffaf0" ${line(5)}/><path d="M-38 -23 L0 6 L38 -23" fill="none" ${line(4)}/><circle cx="0" cy="6" r="8" fill="#e5533d"/></g>`;

// ---- 1章 お便り広場 ----
export const PLAZA_W = 2960;
export const PLAZA_SKY = "linear-gradient(#1f3a5f,#3c7c8c 55%,#f0b27a 95%)";
export function plazaLayers(): Layer[] {
  const W = PLAZA_W;
  const far = `<circle cx="760" cy="150" r="62" fill="#ffeaa0"/><circle cx="734" cy="138" r="54" fill="#274a6c"/>` + times(22, (i) => `<circle cx="${(i * 293) % 2100}" cy="${30 + ((i * 89) % 250)}" r="${3 + (i % 2)}" fill="#fff6c9"/>`)
    + times(10, (i) => `<path d="M${i * 220} 560 V${400 - (i % 3) * 40} l75 -70 75 70 V560Z" fill="#2f5f78"/><rect x="${i * 220 + 58}" y="${430 - (i % 3) * 40}" width="34" height="40" rx="6" fill="#ffd98a" opacity=".55"/>`);
  const mid = times(9, (i) => { const x = i * 340, h = 210 + (i % 3) * 46; return `<path d="M${x + 20} 560 V${560 - h} H${x + 220} V560Z" fill="#3f7a86"/><path d="M${x} ${566 - h} L${x + 120} ${484 - h} L${x + 240} ${566 - h}Z" fill="#2c5f70"/>${times(4, (k) => `<rect x="${x + 48 + (k % 2) * 84}" y="${590 - h + (k >> 1) * 74}" width="52" height="48" rx="6" fill="${(i + k) % 3 ? "#ffd98a" : "#2c5f70"}" opacity=".85"/>`)}<path d="M${x + 280} 560 V470" stroke="#2c5f70" stroke-width="12"/><circle cx="${x + 280}" cy="440" r="46" fill="#4f9484"/>`; });
  let main = `<path d="M0 540 H${W} V650 H0Z" fill="#d9c7a4"/><path d="M0 540 H${W}" ${line(6)}/><path d="M0 650 H${W} V696 H0Z" fill="#b39a72"/><path d="M0 696 H${W} V900 H0Z" fill="#7c6a56"/><path d="M0 650 H${W} M0 696 H${W}" ${line(5)}/>`
    + times(26, (i) => `<path d="M${i * 118 + (i % 2) * 30} ${566 + (i % 3) * 24} h62" stroke="#bfa980" stroke-width="7" stroke-linecap="round"/>`);
  // ちょうちんの列
  main += `<path d="${times(8, (i) => `M${i * 400} 40 q200 90 400 0 `)}" fill="none" ${line(5)}/>` + times(15, (i) => { const y = i % 2 ? 40 : 85; return `<g transform="translate(${100 + i * 200 - (i % 2 ? 100 : 100) + 100} ${y})"><circle cy="48" r="62" fill="#ffe08a" opacity=".16" class="glow"/><ellipse cy="48" rx="28" ry="34" fill="${i % 3 ? "#ffd98a" : "#ff9d8c"}" ${line(5)}/><path d="M-14 14 h28 M-14 82 h28" ${line(8)}/></g>`; });
  // 当たりの看板
  main += at(720, `${pole(-120, 470)}${pole(120, 470)}<rect x="-196" y="220" width="392" height="262" rx="22" fill="#e5533d" ${line(8)}/>${times(9, (i) => `<circle cx="${-172 + i * 43}" cy="240" r="8" fill="#ffe97a" class="glow"/><circle cx="${-172 + i * 43}" cy="462" r="8" fill="#ffe97a"/>`)}<rect x="-172" y="260" width="344" height="184" rx="12" fill="#fff3c4" ${line(6)}/>${label(0, 306, "おめでとう！", 38, "#b3370b")}${label(0, 350, "あなたは100万人目", 32)}<rect x="-126" y="374" width="252" height="54" rx="14" fill="#ffd23f" ${line(6)}/>${label(0, 412, "賞品をもらう", 32)}`, 200);
  // お便り所
  main += at(1240, `<path d="M-230 588 V270 H230 V588Z" fill="#8fc7e8" ${line(8)}/><path d="M178 274 H226 V584 H178Z" fill="#6ba6cc"/><path d="M-270 280 L-220 170 H220 L270 280Z" fill="#e5533d" ${line(8)}/>${times(4, (i) => `<path d="M${-190 + i * 110} 174 l-14 102 h50 l6 -102Z" fill="#fff3d3"/>`)}
    ${times(3, (r) => times(6, (i) => `<rect x="${-196 + i * 62}" y="${306 + r * 48}" width="52" height="38" rx="4" fill="#33507a" ${line(4)}/>${(i + r) % 3 ? `<rect x="${-188 + i * 62}" y="${316 + r * 48}" width="36" height="22" rx="2" fill="#fffaf0"/>` : ""}`))}
    <path d="M-256 474 H256 V508 H-256Z" fill="#e8b36b" ${line(7)}/><path d="M-236 508 H236 V588 H-236Z" fill="#c98d45" ${line(7)}/>${letter(-150, 456, -8)}${letter(-84, 450, 10)}${letter(-190, 548, 4, 0.8)}${board(0, 90, 230, "お便り所", 42)}`, 280);
  // 記録カメラと、足あとの帳面
  main += at(1700, `${pole(-90, 130, "#c9d3de")}<path d="M-90 150 H-20" ${line(16)}/><g transform="translate(20 150) rotate(12)"><rect x="-60" y="-36" width="130" height="72" rx="16" fill="#e9eef2" ${line(7)}/><circle cx="72" cy="0" r="28" fill="#26203a" ${line(6)}/><circle cx="78" cy="-8" r="8" fill="#8fc7e8"/><circle cx="-36" cy="-14" r="7" fill="#e5533d" class="glow"/></g>
    <rect x="-60" y="300" width="250" height="210" rx="12" fill="#fffaf0" ${line(7)}/>${label(65, 342, "通った人の記録", 28)}<path d="M-40 356 H170" ${line(4)}/>${[["21:35", "天気の返事"], ["21:38", "動画の返事"], ["21:43", "本人？"]].map(([t, n], i) => `<text x="-40" y="${392 + i * 40}" font-size="23" font-weight="700" fill="${i === 2 ? "#b3370b" : INK}">${t}　${n}</text>`).join("")}${pole(65, 516)}`, 170);
  // 門
  main += at(2600, `<path d="M-330 590 V230 h60 v-44 h60 v44 h60 v-44 h60 v44 h180 v-44 h60 v44 h60 v-44 h60 v44 H400 V590Z" fill="#cf6b50" ${line(9)}/>${times(8, (r) => times(8, (i) => `<path d="M${-320 + i * 92 + (r % 2) * 40} ${256 + r * 42} h56" stroke="#a84e3b" stroke-width="6" stroke-linecap="round"/>`))}
    <path d="M-150 590 V370 Q-150 230 0 230 Q150 230 150 370 V590Z" fill="#26203a" ${line(9)}/><path d="M-110 590 L-44 430 H44 L110 590Z" fill="#ffd98a" opacity=".8"/>
    <clipPath id="gate"><path d="M-146 590 V370 Q-146 234 0 234 Q146 234 146 370 V590Z"/></clipPath><g clip-path="url(#gate)"><g class="door"><path d="M-150 226 H150 V590 H-150Z" fill="#8b98a8"/>${times(5, (i) => `<path d="M${-120 + i * 60} 220 V592" ${line(12)}/>`)}${times(4, (i) => `<path d="M-150 ${290 + i * 80} H150" ${line(10)}/>`)}<circle cx="0" cy="410" r="44" fill="#ffd23f" ${line(7)}/><path d="M0 398 a11 11 0 1 0 -.1 0 M-8 414 h16 l5 26 h-26Z" fill="${INK}"/></g></g>${board(0, 118, 300, "パソコンの門", 42)}`, 360);
  return [{ depth: 0.25, svg: svg(2200, far) }, { depth: 0.5, svg: svg(3060, mid) }, { depth: 1, svg: svg(W, main) }];
}

/** パソコンに届いた、にせのメール */
const MAIL = `<path d="M358 78 h564 v54 h-564Z" fill="#e5533d"/><text x="382" y="115" font-size="28" font-weight="700" fill="#fff">メール　新着 1</text>
  <circle cx="404" cy="172" r="24" fill="#8bd8a0" ${line(4)}/><path d="M408 154 l-14 22 h10 l-4 16 16 -22 h-10Z" fill="#ffd23f" ${line(3)}/><text x="442" y="167" font-size="25" font-weight="700" fill="${INK}">パチ</text><text x="442" y="192" font-size="17" font-weight="700" fill="#6b5b70">pachi@paachi.example</text>
  <path d="M380 208 H900" stroke="#c9bfae" stroke-width="4"/><text x="384" y="248" font-size="29" font-weight="700" fill="#b3370b">【至急】10分以内に助けて！</text>
  <text x="384" y="292" font-size="26" font-weight="700" fill="${INK}">オレや、パチや。消えてまう！</text><text x="384" y="328" font-size="26" font-weight="700" fill="${INK}">下のボタンを押してくれ！</text>
  <g class="akey"><rect x="520" y="360" width="240" height="66" rx="14" fill="${INK}"/><rect x="520" y="352" width="240" height="66" rx="14" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><text x="640" y="397" text-anchor="middle" font-size="32" font-weight="700" fill="${INK}">助ける</text></g>`;

/** 帰ってきたあとに届く、署名つきの本物のメール */
const REAL = `<path d="M358 78 h564 v54 h-564Z" fill="#59b67f"/><text x="382" y="115" font-size="28" font-weight="700" fill="#fff">メール　新着 1</text>
  <circle cx="404" cy="172" r="24" fill="#8bd8a0" ${line(4)}/><path d="M400 154 l14 22 h-10 l4 16 -16 -22 h10Z" fill="#ffd23f" ${line(3)}/><text x="442" y="167" font-size="25" font-weight="700" fill="${INK}">パチ</text><text x="442" y="192" font-size="17" font-weight="700" fill="#6b5b70">pachi@pachi.example</text>
  <path d="M380 208 H900" stroke="#c9bfae" stroke-width="4"/><text x="384" y="248" font-size="29" font-weight="700" fill="${INK}">急がんでええで</text>
  <text x="384" y="292" font-size="26" font-weight="700" fill="${INK}">無事に着いたか？ また来てな。</text><text x="384" y="328" font-size="26" font-weight="700" fill="${INK}">ほんまもんのパチより</text>
  <g class="reply"><rect x="384" y="352" width="430" height="60" rx="14" fill="#dcf2df" ${line(5)}/><path d="M406 382 l12 12 22 -26" fill="none" stroke="#23713f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><text x="458" y="392" font-size="26" font-weight="700" fill="#23713f">署名：パチ本人と確認</text></g>`;

/** 夜の自分の部屋。「助ける」ボタンだけ押せる */
export function roomSvg(real = false): string {
  let stars = "", keys = "";
  for (let i = 0; i < 26; i++) stars += `<circle cx="${-840 + ((i * 487) % 2960)}" cy="${70 + ((i * 131) % 210)}" r="${2 + (i % 3)}" fill="#fff6c9"/>`;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11 - j; i++) keys += `<rect x="${404 + j * 20 + i * 44}" y="${604 + j * 40}" width="36" height="30" rx="7" fill="#fbf4e6" stroke="${INK}" stroke-width="4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect x="-900" width="3100" height="900" fill="#5b5390"/>
  ${[-560, 20, 1010, 1590].map((x) => `<rect x="${x}" y="60" width="250" height="300" rx="10" fill="#1f2350" ${line(8)}/>`).join("")}
  <g clip-path="url(#win)">${stars}<path d="M20 330 l50 -40 40 26 60 -56 100 70 v30 H20Z" fill="#343a72"/><circle cx="1180" cy="130" r="36" fill="#ffeaa0"/><circle cx="1164" cy="122" r="32" fill="#1f2350"/></g>
  <clipPath id="win">${[-560, 20, 1010, 1590].map((x) => `<rect x="${x + 4}" y="64" width="242" height="292" rx="8"/>`).join("")}</clipPath>
  ${[-560, 20, 1010, 1590].map((x) => `<path d="M${x + 125} 62 v296 M${x} 210 h250" ${line(7)}/>`).join("")}
  <path d="M-900 520 H2200 V900 H-900Z" fill="#a8693f"/><path d="M-900 520 H2200" ${line(8)}/><path d="M-900 544 H2200" stroke="#c98a58" stroke-width="16"/>
  <ellipse cx="640" cy="560" rx="470" ry="60" fill="#ffe2a0" opacity=".25"/>
  <path d="M588 470 h104 l14 56 h-132Z" fill="#8b98a8" ${line(7)}/><path d="M520 524 h240 v20 h-240Z" fill="#c3ced9" ${line(7)}/>
  <rect x="330" y="50" width="620" height="430" rx="26" fill="#46505f" ${line(8)}/><rect x="358" y="78" width="564" height="366" rx="10" fill="#eef3f7"/>
  ${real ? REAL : MAIL}
  <path d="M396 580 H884 Q906 580 906 602 V726 Q906 748 884 748 H396 Q374 748 374 726 V602 Q374 580 396 580Z" fill="#d8cbb6" ${line(8)}/>${keys}
  <path d="M950 420 q120 20 110 120 t150 130 H2200" fill="none" stroke="${INK}" stroke-width="22"/><path d="M950 420 q120 20 110 120 t150 130 H2200" fill="none" stroke="#8fc7e8" stroke-width="11"/></svg>`;
}

