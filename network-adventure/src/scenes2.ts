/** 2〜6章の背景。どの章も、寄り道は x=820 と 1730、目標は 1240・2210・2970 のあたり */
import { INK, line } from "./chars.ts";
import { label, parcel, shade, svg, type Layer } from "./scenes.ts";

export const W2 = 3260;
const times = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x: number, body: string, rx = 0): string => `<g transform="translate(${x} 0)">${rx ? shade(rx) : ""}${body}</g>`;
const board = (x: number, y: number, w: number, t: string, size = 38): string =>
  `<rect x="${x - w / 2}" y="${y}" width="${w}" height="64" rx="14" fill="#fffaf0" ${line(7)}/>${label(x, y + 45, t, size)}`;
const legs = (xs: number[], y: number): string => xs.map((x) => `<path d="M${x} ${y} V588" ${line(22)}/><path d="M${x} ${y} V588" stroke="#8b98a8" stroke-width="10"/>`).join("");
/** 足もと。上の面、横の面、その下 */
const ground = (a: string, b: string, c: string): string =>
  `<path d="M0 540 H${W2} V650 H0Z" fill="${a}"/><path d="M0 540 H${W2}" ${line(6)}/><path d="M0 650 H${W2} V696 H0Z" fill="${b}"/><path d="M0 696 H${W2} V900 H0Z" fill="${c}"/><path d="M0 650 H${W2} M0 696 H${W2}" ${line(5)}/>`;
const layers = (far: string, mid: string, main: string): Layer[] =>
  [{ depth: 0.25, svg: svg(2200, far) }, { depth: 0.5, svg: svg(3000, mid) }, { depth: 1, svg: svg(W2, main) }];

// ---- 2章 ルーターの家 ----
export const HOUSE_SKY = "linear-gradient(#f0d9b8,#d9b48a 70%)";
export function houseLayers(): Layer[] {
  const far = times(12, (i) => `<path d="M${i * 190} 0 h95 v560 h-95Z" fill="#e6caa2"/>`) + times(6, (i) => `<g transform="translate(${120 + i * 370} 210)"><rect width="130" height="104" rx="8" fill="#c79d6c"/><rect x="14" y="14" width="102" height="76" fill="#f7e8cc"/><path d="M14 90 l36 -40 26 24 18 -16 22 32Z" fill="#a8c79a"/></g>`);
  const mid = times(7, (i) => `<g transform="translate(${i * 430} 0)"><path d="M40 560 V330 h210 v230Z" fill="#c99c6a"/><path d="M58 350 h174 v84 h-174Z M58 452 h174 v90 h-174Z" fill="#b78655"/>${times(6, (k) => `<rect x="${66 + k * 27}" y="${372 + (k % 3) * 8}" width="20" height="${60 - (k % 3) * 8}" fill="${["#d9806a", "#86b39a", "#7fa3c7"][k % 3]}"/>`)}<path d="M300 560 q-10 -90 30 -120 q40 30 30 120Z" fill="#8fb38a"/></g>`);
  let main = ground("#c98a58", "#a8693f", "#7d4a2c") + times(18, (i) => `<path d="M${i * 184} 543 l-40 105" ${line(3)} opacity=".35"/>`);
  // 光を出す箱（ONU）
  main += at(820, `${legs([-60, 60], 470)}<rect x="-104" y="330" width="208" height="150" rx="22" fill="#fffaf0" ${line(7)}/><path d="M70 334 H82 Q100 334 100 354 V458 Q100 476 82 476 H40 Q84 420 70 334Z" fill="#dccfb8"/>${label(-12, 420, "ONU", 44)}<circle cx="-70" cy="454" r="8" fill="#5fce7e" ${line(4)}/><circle cx="-42" cy="454" r="8" fill="#5fce7e" ${line(4)} class="glow"/><path d="M104 440 q70 0 60 -130 T230 90 V-10" fill="none" ${line(18)}/><path d="M104 440 q70 0 60 -130 T230 90 V-10" fill="none" stroke="#ffe97a" stroke-width="8"/>`, 130);
  // 玄関
  main += at(1240, `<path d="M-230 588 V286 H230 V588Z" fill="#fff3d3" ${line(8)}/><path d="M-276 296 L0 104 L276 296Z" fill="#e5533d" ${line(8)}/><path d="M60 146 L276 296 H150Z" fill="#bd4030"/><path d="M-90 588 V390 Q-90 340 -30 340 Q30 340 30 390 V588Z" fill="#8a5a3a" ${line(7)}/><circle cx="6" cy="474" r="8" fill="#ffd23f" ${line(4)}/><rect x="-196" y="380" width="76" height="80" rx="8" fill="#9fd4ea" ${line(6)}/><path d="M-158 380 v80 M-196 420 h76" ${line(4)}/>${board(0, 212, 260, "ルーターの家", 36)}`, 270);
  // 表札
  main += at(1730, `${legs([-120, 120], 440)}<rect x="-176" y="196" width="352" height="262" rx="18" fill="#fffaf0" ${line(8)}/>${label(0, 240, "この家の機械", 29)}${[["パソコン", 10], ["ゲーム機", 11], ["テレビ", 12], ["冷蔵庫", 13]].map(([t, n], i) => `<text x="-154" y="${290 + i * 45}" font-size="25" font-weight="700" fill="${INK}">${t}</text><text x="156" y="${290 + i * 45}" text-anchor="end" font-size="23" font-weight="700" fill="#b3370b">192.168.1.${n}</text>`).join("")}`, 180);
  // 名前の案内所（DNS）
  main += at(2210, `<path d="M-210 588 V250 H210 V588Z" fill="#7fa3c7" ${line(8)}/>${times(3, (j) => times(7, (i) => `<rect x="${-186 + i * 54}" y="${274 + j * 62}" width="42" height="46" rx="5" fill="${["#fff3d3", "#f4a35f", "#8bd8a0", "#ff9d8c"][(i + j) % 4]}" ${line(4)}/><path d="M${-177 + i * 54} ${290 + j * 62} h24" ${line(3)}/>`))}<path d="M-240 464 H240 V500 H-240Z" fill="#e8b36b" ${line(7)}/><path d="M-222 500 H222 V588 H-222Z" fill="#c98d45" ${line(7)}/>${board(0, 176, 290, "名前の案内所", 38)}`, 260);
  // 外への扉
  main += at(2970, `<path d="M-190 590 V210 Q-190 60 0 60 Q190 60 190 210 V590Z" fill="#8a5a3a" ${line(9)}/><path d="M-146 590 V218 Q-146 104 0 104 Q146 104 146 218 V590Z" fill="#26305e" ${line(7)}/><circle cx="0" cy="290" r="92" fill="#5b9bd8" ${line(6)}/><path d="M-92 290 H92 M0 198 V382 M-72 240 H72 M-72 340 H72 M0 198 Q-70 290 0 382 M0 198 Q70 290 0 382" fill="none" stroke="#fff" stroke-width="5"/><path d="M-120 590 L-50 440 H50 L120 590Z" fill="#ffd98a"/>${board(0, 14, 220, "外の世界", 38)}`, 220);
  return layers(far, mid, main);
}

// ---- 3章 分かれ道の街 ----
export const CITY_SKY = "linear-gradient(#ffb27a,#f4788a 45%,#8a5a9e 80%)";
export function cityLayers(): Layer[] {
  const win = (x: number, y: number, c: string): string => `<rect x="${x}" y="${y}" width="18" height="24" rx="3" fill="${c}"/>`;
  const far = `<circle cx="640" cy="250" r="86" fill="#ffe9b0"/>` + times(13, (i) => { const h = 150 + ((i * 97) % 190); return `<path d="M${i * 172} 560 v${-h} h130 v${h}Z" fill="#c76a8e"/>`; });
  const mid = times(11, (i) => { const h = 190 + ((i * 131) % 170), x = i * 276; return `<path d="M${x} 560 v${-h} h176 v${h}Z" fill="#8d5191"/><path d="M${x + 70} ${560 - h} v-40 h12 v40Z" fill="#8d5191"/>${times(4, (a) => times(Math.floor(h / 56), (b) => win(x + 24 + a * 36, 584 - h + b * 48, (a * 3 + b * 5 + i) % 4 ? "#a86aa5" : "#ffe08a")))}`; })
    + `<path d="M0 408 H3000 V440 H0Z" fill="#6d3f7e"/>${times(15, (i) => `<path d="M${60 + i * 210} 440 h26 v120 h-26Z" fill="#6d3f7e"/>`)}`;
  let main = ground("#6a6f86", "#4c5068", "#383b52") + `<path d="M0 604 H${W2}" stroke="#fff" stroke-width="9" stroke-dasharray="70 50"/>`;
  main += at(820, `${legs([-96, 96], 500)}<path d="M-150 380 H150 V452 H-150Z M-150 484 H150 V536 H-150Z" fill="#ffd23f" ${line(7)}/>${times(5, (i) => `<path d="M${-142 + i * 62} 380 h30 l-30 72 h-8 v-60Z M${-142 + i * 62} 484 h30 l-24 52 h-14 v-40Z" fill="${INK}"/>`)}<circle cx="-96" cy="356" r="20" fill="#ff7a66" ${line(6)} class="glow"/><circle cx="96" cy="356" r="20" fill="#ff7a66" ${line(6)}/>${board(0, 262, 220, "工事中", 40)}`, 160);
  const arrow = (y: number, t: string, dir: number, c: string): string => `<path d="M${-150 * dir} ${y} H${120 * dir} L${176 * dir} ${y + 34} L${120 * dir} ${y + 68} H${-150 * dir}Z" fill="${c}" ${line(7)}/>${label(-8 * dir, y + 46, t, 33)}`;
  main += at(1240, `<path d="M0 590 V90" ${line(34)}/><path d="M0 590 V90" stroke="#c9d3de" stroke-width="18"/>${arrow(116, "東の道", 1, "#8bd8a0")}${arrow(204, "西の道", -1, "#8fc7e8")}${arrow(292, "海の道", 1, "#ffd23f")}<circle cx="0" cy="84" r="17" fill="#e5533d" ${line(6)}/>`, 90);
  main += at(1730, `<path d="M-230 560 Q0 330 230 560" fill="none" ${line(52)}/><path d="M-230 560 Q0 330 230 560" fill="none" stroke="#b9c5d2" stroke-width="38"/><path d="M-150 512 V588 M0 456 V588 M150 512 V588" ${line(16)}/>${parcel(-170, 432, 74, 60)}${parcel(-84, 384, 74, 60, "#8bd8a0", "#59b67f")}${parcel(4, 382, 74, 60, "#8fc7e8", "#6ba6cc")}${parcel(94, 424, 74, 60)}${board(0, 286, 190, "混雑中", 36)}`, 240);
  main += at(2210, `<path d="M-120 588 L-84 220 H84 L120 588Z" fill="#fffaf0" ${line(8)}/><path d="M40 224 H84 L118 586 H70Z" fill="#dccfb8"/><circle cx="0" cy="196" r="112" fill="#33507a" ${line(8)}/><path d="M-78 236 A88 88 0 1 1 78 236" fill="none" stroke="#fff" stroke-width="12"/><path d="M34 118 A88 88 0 0 1 78 236" fill="none" stroke="#ff7a66" stroke-width="14"/><path d="M0 200 L50 142" ${line(20)}/><path d="M0 200 L50 142" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/><circle cx="0" cy="200" r="13" fill="#ffd23f" ${line(5)}/>${label(0, 264, "bps", 34, "#fff")}${board(0, 330, 200, "速さの塔", 38)}<path d="M-34 588 V500 Q-34 470 0 470 Q34 470 34 500 V588Z" fill="#8a5a3a" ${line(6)}/>`, 170);
  main += at(2970, `<path d="M-220 590 V300 Q-220 110 0 110 Q220 110 220 300 V590Z" fill="#8b98a8" ${line(9)}/><path d="M130 170 Q220 220 216 310 V586 H160Z" fill="#6c7889"/><path d="M-150 590 V310 Q-150 176 0 176 Q150 176 150 310 V590Z" fill="#123a5a" ${line(7)}/><path d="M-146 470 q36 -26 73 0 t73 0 t73 0 t73 0 V590 H-146Z" fill="#3f97c4"/><path d="M-146 520 q36 -26 73 0 t73 0 t73 0 t73 0" fill="none" stroke="#bfe8f5" stroke-width="7"/>${board(0, 54, 300, "海底ケーブル", 40)}`, 240);
  return layers(far, mid, main);
}

// ---- 4章 海の底の道 ----
export const SEA_SKY = "linear-gradient(#4fb3d0,#1f6f9c 45%,#123f6b 80%)";
export function seaLayers(): Layer[] {
  const weed = (x: number, h: number, c: string): string => `<path d="M${x} 560 q-26 ${-h * 0.25} 0 ${-h * 0.5} t0 ${-h * 0.5} q30 ${h * 0.25} 14 ${h * 0.5} t14 ${h * 0.5}Z" fill="${c}"/>`;
  const fish = (x: number, y: number, c: string, d: string): string => `<g transform="translate(${x} ${y})"><path d="M44 0 L78 -24 V24Z" fill="${d}"/><ellipse rx="52" ry="30" fill="${c}"/><circle cx="-26" cy="-6" r="5" fill="#123f6b"/></g>`;
  const far = times(7, (i) => `<path d="M${i * 330} 0 h70 L${i * 330 - 60} 560 h-120Z" fill="#fff" opacity=".07"/><path d="M${i * 320 - 60} 560 q70 ${-140 - (i % 3) * 50} 190 -120 q80 20 110 120Z" fill="#2a6f98"/>`) + fish(500, 200, "#3a86ae", "#3a86ae") + fish(1100, 290, "#3a86ae", "#3a86ae") + fish(1160, 340, "#3a86ae", "#3a86ae");
  const mid = times(9, (i) => weed(80 + i * 340, 170 + (i % 3) * 50, "#1d7d86") + weed(120 + i * 340, 120, "#259098") + `<path d="M${200 + i * 340} 560 q40 -76 110 -50 q50 0 60 50Z" fill="#1c5880"/>`) + fish(700, 260, "#f4a35f", "#d9813f") + fish(1720, 200, "#ffd23f", "#e0a52e") + fish(1800, 250, "#ffd23f", "#e0a52e");
  let main = ground("#e2cf9a", "#c5ab70", "#94804f");
  main += `<path d="M0 596 H${W2}" stroke="${INK}" stroke-width="44"/><path d="M0 596 H${W2}" stroke="#39465c" stroke-width="32"/><path d="M0 590 H${W2}" stroke="#ffe97a" stroke-width="7" stroke-dasharray="36 164" class="light"/>` + times(16, (i) => `<path d="M${60 + i * 205} 574 v44" ${line(8)}/><ellipse cx="${150 + i * 211}" cy="638" rx="14" ry="6" fill="#b99b5d"/>`);
  main += times(14, (i) => `<circle cx="${120 + i * 236}" cy="${120 + ((i * 83) % 330)}" r="${8 + (i % 3) * 6}" fill="none" stroke="#d8f3fb" stroke-width="5" opacity=".7" class="bub"/>`);
  // ケーブルの断面
  main += at(820, `${legs([-60, 60], 470)}<circle cx="0" cy="370" r="122" fill="#39465c" ${line(8)}/><circle cx="0" cy="370" r="92" fill="#c98d45" ${line(6)}/>${times(12, (i) => `<circle cx="${(Math.cos(i * 0.5236) * 72).toFixed(1)}" cy="${(370 + Math.sin(i * 0.5236) * 72).toFixed(1)}" r="16" fill="#b9c5d2" ${line(4)}/>`)}<circle cx="0" cy="370" r="46" fill="#fffaf0" ${line(6)}/>${[[-16, 356], [16, 356], [-16, 386], [16, 386]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffe97a" ${line(4)} class="glow"/>`).join("")}`, 130);
  // 潮の通り道
  main += at(1240, `<path d="M-250 590 Q-290 300 -150 180 Q0 70 160 190 Q290 300 240 590 H150 Q190 360 90 280 Q0 210 -90 280 Q-180 360 -150 590Z" fill="#f0828c" ${line(8)}/><path d="M160 190 Q290 300 240 590 H196 Q236 340 160 190Z" fill="#c95b69"/><circle cx="-190" cy="330" r="16" fill="#ffc4cf"/><circle cx="-110" cy="212" r="13" fill="#ffc4cf"/><circle cx="60" cy="190" r="16" fill="#ffc4cf"/><circle cx="-198" cy="450" r="12" fill="#ffc4cf"/>
    <g class="gust"><path d="M-110 350 q60 -34 120 0 t110 -10 M-120 420 q70 -30 130 4 t100 -14 M-90 486 q60 -26 110 4 t90 -10" fill="none" stroke="#d8f3fb" stroke-width="10" stroke-linecap="round"/></g>${board(0, 92, 270, "潮の通り道", 40)}`, 260);
  // 中継器
  main += at(1730, `<path d="M-200 540 Q-200 470 -120 470 H120 Q200 470 200 540 V552 Q200 592 120 592 H-120 Q-200 592 -200 552Z" fill="#e5a13a" ${line(8)}/><path d="M-120 470 V592 M120 470 V592" ${line(7)}/><path d="M-70 530 h140" stroke="#ffe97a" stroke-width="18" stroke-linecap="round" class="glow"/><path d="M-70 530 h140" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${legs([-70, 70], 396).replaceAll("588", "470")}${board(0, 344, 230, "光の中継器", 38)}`, 210);
  // 電報局
  main += at(2210, `<path d="M-220 588 V330 Q-220 160 0 160 Q220 160 220 330 V588Z" fill="#7a6bb5" ${line(8)}/><path d="M130 200 Q220 240 216 336 V584 H160Z" fill="#5a4d92"/><circle cx="-110" cy="352" r="42" fill="#9fd4ea" ${line(7)}/><path d="M-110 312 v80 M-150 352 h80" ${line(5)}/><path d="M-10 588 V430 Q-10 380 45 380 Q100 380 100 430 V588Z" fill="#3a2f66" ${line(7)}/><path d="M0 160 V84 M-46 110 q46 -46 92 0 M-72 84 q72 -72 144 0" fill="none" ${line(8)}/>${board(0, 236, 270, "海の電報局", 40)}`, 250);
  // 陸へ上がる
  main += at(2970, `<path d="M-240 590 L-120 420 L20 260 L230 180 V590Z" fill="#c5ab70" ${line(8)}/><path d="M-120 590 L-20 440 L90 330 L226 270 V590Z" fill="#a68c56"/>${times(5, (i) => `<path d="M${-190 + i * 72} ${540 - i * 66} h92 v26 h-92Z" fill="#fffaf0" ${line(5)}/>`)}<path d="M120 -10 L60 260 M200 -10 L230 180" stroke="#fff6c9" stroke-width="30" opacity=".45"/>${board(10, 92, 260, "陸の上へ", 42)}`, 240);
  return layers(far, mid, main);
}

// ---- 5章 サーバーの城 ----
export const CASTLE_SKY = "linear-gradient(#3c4f86,#5a6fb0 50%,#e79dac 90%)";
export function castleLayers(): Layer[] {
  const rack = (x: number, y: number, w: number, n: number, c: string, d: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${n * 40 + 16}" rx="8" fill="${c}"/>${times(n, (k) => `<rect x="${x + 10}" y="${y + 12 + k * 40}" width="${w - 20}" height="28" rx="5" fill="${d}"/><circle cx="${x + 26}" cy="${y + 26 + k * 40}" r="5" fill="#8dff9e"/><circle cx="${x + 42}" cy="${y + 26 + k * 40}" r="5" fill="#ffd23f"/>`)}`;
  const far = times(16, (i) => `<circle cx="${(i * 271) % 2200}" cy="${50 + ((i * 97) % 250)}" r="4" fill="#fff6c9"/>`) + times(6, (i) => `<path d="M${i * 380} 560 V360 h30 v-30 h30 v30 h30 v-30 h30 v30 h30 v-30 h30 v30 h30 v200Z M${i * 380 + 230} 560 V290 L${i * 380 + 275} 220 L${i * 380 + 320} 290 V560Z" fill="#4a5c98"/>`);
  const mid = times(12, (i) => rack(i * 250 + 20, 560 - ((i % 3) * 40 + 216), 160, 5 + (i % 3), "#36437a", "#4a5a9c"));
  let main = ground("#b9c0d4", "#8f98b3", "#5d6684") + times(17, (i) => `<path d="M${i * 200} 543 l-30 105" ${line(3)} opacity=".3"/>`);
  main += at(820, `<rect x="-130" y="380" width="260" height="200" rx="20" fill="#59b67f" ${line(8)}/><path d="M84 384 H112 Q126 384 126 402 V560 Q126 576 110 576 H60 Q110 480 84 384Z" fill="#3f8f62"/>${times(4, (i) => `<path d="M-100 ${420 + i * 26} h90" ${line(8)}/>`)}<path d="M52 410 L18 476 H46 L34 540 L88 462 H58 L74 410Z" fill="#ffd23f" ${line(6)}/><path d="M-84 380 V330 h36 v50" fill="#8b98a8" ${line(6)}/>${board(0, 256, 250, "予備の電気", 38)}<path d="M-60 320 V350 M60 320 V380" ${line(8)}/>`, 150);
  // 海賊の船
  main += at(1240, `<path d="M-60 460 V120" ${line(22)}/><path d="M-60 460 V120" stroke="#c98d45" stroke-width="10"/><path d="M-50 150 Q90 180 110 330 Q30 350 -50 340Z" fill="#fffaf0" ${line(7)}/><circle cx="6" cy="250" r="22" fill="${INK}"/><path d="M-22 288 l56 -16 M-22 272 l56 16" ${line(8)}/><path d="M-74 160 Q-160 210 -170 330 Q-120 344 -74 338Z" fill="#dccfb8" ${line(7)}/><path d="M-60 120 h84 l-20 22 20 22 h-84Z" fill="#e5533d" ${line(6)}/>
    <path d="M-250 440 H250 Q236 590 140 592 H-140 Q-230 590 -250 440Z" fill="#8a5a3a" ${line(8)}/><path d="M160 446 H244 Q228 586 140 588 H70 Q150 540 160 446Z" fill="#6b4129"/><path d="M-240 486 H238 M-222 532 H216" ${line(4)}/>${[-140, -20, 100].map((x) => `<circle cx="${x}" cy="510" r="19" fill="#26203a" ${line(6)}/>`).join("")}`, 250);
  main += at(1730, `${rack(-190, 292, 120, 7, "#36437a", "#5b6cb0")}${rack(-60, 292, 120, 7, "#36437a", "#5b6cb0")}${rack(70, 292, 120, 7, "#36437a", "#5b6cb0")}${[-190, -60, 70].map((x) => `<rect x="${x}" y="292" width="120" height="296" rx="8" fill="none" ${line(7)}/>`).join("")}${board(0, 206, 260, "写真の倉庫", 38)}`, 210);
  // 城
  main += at(2210, `<path d="M-250 588 V250 h44 v-40 h44 v40 h44 v-40 h44 v40 h148 v-40 h44 v40 h44 v-40 h44 v40 h44 V588Z" fill="#d7dcea" ${line(8)}/><path d="M176 254 H246 V584 H200Z" fill="#aab3cc"/><path d="M-120 250 V130 L0 30 L120 130 V250Z" fill="#6fa8dc" ${line(8)}/><path d="M40 66 L120 130 V246 H80Z" fill="#4c7fb0"/><path d="M-100 588 V430 Q-100 340 0 340 Q100 340 100 430 V588Z" fill="#26305e" ${line(7)}/>${times(4, (k) => `<rect x="-72" y="${404 + k * 42}" width="144" height="30" rx="6" fill="#4a5a9c" ${line(4)}/><circle cx="-52" cy="${419 + k * 42}" r="6" fill="#8dff9e"/><circle cx="-32" cy="${419 + k * 42}" r="6" fill="#ffd23f"/>`)}${board(0, 158, 280, "サーバーの城", 38)}<circle cx="-180" cy="380" r="28" fill="#ffe08a" ${line(6)}/><circle cx="180" cy="380" r="28" fill="#ffe08a" ${line(6)}/>`, 280);
  main += at(2970, `<path d="M-190 590 V150 H190 V590Z" fill="#aab3cc" ${line(9)}/><path d="M-130 590 V290 Q-130 210 0 210 Q130 210 130 290 V590Z" fill="#26305e" ${line(7)}/><path d="M-90 590 L-34 430 H34 L90 590Z" fill="#ffd98a"/><path d="M-60 330 q60 -56 120 0 M-34 360 q34 -32 68 0" fill="none" stroke="#8dff9e" stroke-width="12" stroke-linecap="round"/><circle cx="0" cy="392" r="11" fill="#8dff9e"/>${board(0, 90, 290, "ソラの家へ", 42)}`, 220);
  return layers(far, mid, main);
}

// ---- 6章 ソラのスマホ ----
export const SORA_SKY = "linear-gradient(#54518f,#8d6fa8 70%)";
export function soraLayers(): Layer[] {
  const far = times(5, (i) => `<g transform="translate(${140 + i * 440} 110)"><rect width="220" height="230" rx="10" fill="#26305e"/>${times(7, (k) => `<circle cx="${24 + ((k * 67) % 180)}" cy="${24 + ((k * 41) % 170)}" r="4" fill="#fff6c9"/>`)}<path d="M110 0 v230 M0 115 h220" stroke="#6f659c" stroke-width="12"/><rect width="220" height="230" rx="10" fill="none" stroke="#6f659c" stroke-width="14"/></g>`);
  const mid = times(6, (i) => `<g transform="translate(${i * 520} 0)"><path d="M20 560 V440 Q20 410 50 410 H330 Q360 410 360 440 V560Z" fill="#74608f"/><path d="M50 410 Q50 350 110 350 H270 Q330 350 330 410Z" fill="#86719f"/><path d="M420 560 V250 h12 V560Z M376 260 L400 180 H452 L476 260Z" fill="#a68cb0"/></g>`);
  let main = ground("#d9a06a", "#b07845", "#7d5230") + times(18, (i) => `<path d="M${i * 184} 543 l-40 105" ${line(3)} opacity=".3"/>`);
  main += at(820, `<path d="M-170 500 H170 V588 H-170Z" fill="#fff3d3" ${line(7)}/><rect x="-160" y="320" width="320" height="184" rx="18" fill="#e9eef2" ${line(8)}/><rect x="-136" y="346" width="206" height="130" rx="12" fill="#3d3550" ${line(6)}/><ellipse cx="-34" cy="440" rx="66" ry="12" fill="#ffe08a" class="glow"/><path d="M-60 432 q0 -40 26 -40 q26 0 26 40Z" fill="#f4a35f" ${line(5)}/><circle cx="116" cy="374" r="20" fill="#fff" ${line(6)}/><path d="M116 374 v-13" ${line(5)}/><rect x="96" y="414" width="42" height="24" rx="6" fill="#5fce7e" ${line(5)}/>`, 190);
  // Wi-Fiの棚
  main += at(1240, `<path d="M-200 588 V130 H200 V588Z" fill="#c98d45" ${line(8)}/><path d="M-172 158 H172 V300 H-172Z M-172 326 H172 V444 H-172Z M-172 470 H172 V588 H-172Z" fill="#8a5a3a" ${line(5)}/>${times(5, (i) => `<rect x="${-156 + i * 36}" y="${200 - (i % 2) * 14}" width="28" height="${98 + (i % 2) * 14}" rx="4" fill="${["#ff9d8c", "#8bd8a0", "#8fc7e8", "#ffd23f", "#cfc6de"][i]}" ${line(4)}/>`)}${parcel(60, 230, 84, 66)}${parcel(-140, 380, 72, 60, "#8bd8a0", "#59b67f")}<path d="M-20 440 q-10 -60 36 -72 q46 12 36 72Z" fill="#8fc7e8" ${line(6)}/><g class="waves"><path d="M150 96 q30 -40 60 0 M126 72 q54 -70 108 0 M102 48 q78 -100 156 0" fill="none" stroke="#8dff9e" stroke-width="10" stroke-linecap="round"/></g>`, 210);
  main += at(1730, `<rect x="-150" y="170" width="300" height="230" rx="10" fill="#ffe97a" ${line(7)}/><path d="M96 396 L146 346 V396Z" fill="#e0c54a" ${line(5)}/><path d="M-36 154 h72 v34 h-72Z" fill="#8fc7e8" opacity=".9"/>${label(0, 240, "Wi-Fiのあいことば", 29)}${label(0, 304, "k7#Ramen-39z!", 34, "#b3370b")}${label(0, 362, "人に見せない！", 30)}<path d="M-120 500 H120 V588 H-120Z" fill="#a68cb0" ${line(7)}/><path d="M-120 540 H120 M-16 520 h32 M-16 564 h32" ${line(5)}/>`, 150);
  // スマホ
  main += at(2210, `<path d="M-150 588 L-120 520 H120 L150 588Z" fill="#8b98a8" ${line(7)}/><rect x="-186" y="20" width="372" height="520" rx="44" fill="#26203a" ${line(8)}/><rect x="-160" y="56" width="320" height="448" rx="20" fill="#eef3f7"/><path d="M-160 76 Q-160 56 -140 56 H140 Q160 56 160 76 V124 H-160Z" fill="#59b67f"/>${label(0, 101, "ともだち", 30, "#fff")}<g class="msg" transform="translate(0 66)"></g><rect x="-50" y="34" width="100" height="10" rx="5" fill="#5a5070"/>`, 220);
  return layers(far, mid, main);
}
