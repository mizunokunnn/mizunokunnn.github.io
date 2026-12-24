/** 舞台の絵と、小さな絵 */
import { INK, line, nejimaru } from "../../pc-adventure/src/chars.ts";

export { INK, line };
export const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4, more = ""): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const dot = (x: number, y: number, r: number, fill: string, more = ""): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const edge = (w = 3): string => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const path = (d: string, fill = "none", w = 3): string => `<path d="${d}" fill="${fill}" ${edge(w)}/>`;
export const text = (t: string | number, x: number, y: number, size = 16, fill = INK, anchor = "middle"): string => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}">${t}</text>`;
/** 動く部品。key が同じものは、前の場所からすべって動く */
export const move = (key: string, x: number, y: number, body: string, turn = 0): string => `<g data-k="${key}" style="transform:translate(${x}px,${y}px) rotate(${turn}deg)">${body}</g>`;
export const put = (svg: string, x: number, y: number, s: number): string => `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
export const say = (t: string, x: number, y: number, w: number, c = "#fff"): string => `${path(`M${x + 14} ${y + 32}l4 16 14 -16`, c)}${rect(x, y, w, 34, c, 14, edge())}<path d="M${x + 17} ${y + 31}h13" stroke="${c}" stroke-width="6"/>${text(t, x + w / 2, y + 23, 15)}`;
/** ネジまるロボット。turn の向きに三角がつく */
export const bot = (x: number, y: number, turn: number, mood: Parameters<typeof nejimaru>[0] = "normal"): string => move("bot", x, y, `<g transform="rotate(${turn})">${path("M22 -9L34 0L22 9Z", "#ef6a5b", 2.5)}</g>${put(nejimaru(mood), -22, -26, .15)}`);

/** 図面のならぶ、朝の工房 */
const card = (x: number, y: number, r: number, body: string): string => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-90" y="-110" width="180" height="220" rx="10" fill="#fffdf4" ${line(7)}/>${body}</g>`;
const mini = (loop: boolean): string => `<rect x="-34" y="-94" width="68" height="28" rx="14" fill="#fff" ${line(5)}/><path d="M0 -66V96" ${line(5)}/>${loop ? `<path d="M0 60H-66V-54H0" fill="none" ${line(5)}/>` : `<path d="M48 -16H70V64H0" fill="none" ${line(5)}/>`}<path d="M0 -46L52 -16L0 14L-52 -16Z" fill="#ffd23f" ${line(5)}/><rect x="-44" y="30" width="88" height="30" fill="${loop ? "#ffb9c5" : "#8fc7ff"}" ${line(5)}/>`;
const gear = (x: number, y: number, r: number, c: string): string => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<rect x="${-r * .2}" y="${-r * 1.24}" width="${r * .4}" height="${r * .5}" rx="6" fill="${c}" ${line(6)} transform="rotate(${i * 45})"/>`).join("")}<circle r="${r}" fill="${c}" ${line(7)}/><circle r="${r * .36}" fill="#e9f3ff" ${line(7)}/></g>`;
export const SCENE = `<rect width="1600" height="900" fill="#5b8fd0"/>${Array.from({ length: 17 }, (_, i) => `<path d="M${i * 100} 0V700" stroke="#6b9cd9" stroke-width="4"/>`).join("")}${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${i * 100 + 40}H1600" stroke="#6b9cd9" stroke-width="4"/>`).join("")}
  ${card(150, 330, -4, mini(false))}${card(1440, 330, 4, mini(true))}${gear(340, 180, 58, "#ffd23f")}${gear(430, 276, 40, "#ef6a5b")}${gear(1238, 190, 62, "#8bd8a0")}${gear(1140, 270, 36, "#ffd23f")}
  <path d="M0 560H260V620H1340V560H1600" fill="none" ${line(34)}/><path d="M0 560H260V620H1340V560H1600" fill="none" stroke="#d5dcee" stroke-width="20" stroke-linejoin="round"/>
  <path d="M0 800H1600V900H0Z" fill="#8f6a4a"/><path d="M0 790H1600V826H0Z" fill="#c08c58"/>
  <g ${line(6)}><path d="M1376 700l-26 -48 22 -12 36 56M1420 700l6 -62h26l-2 62M1470 700l34 -50 22 14 -30 40" fill="#fffdf4"/><path d="M1350 700H1510L1498 846H1362Z" fill="#d9a05c"/><path d="M1356 746H1505M1360 796H1502" fill="none"/><path d="M1226 770L1284 736L1342 770L1284 804Z" fill="#ffd23f"/><rect x="1232" y="804" width="104" height="42" fill="#8fc7ff"/></g>`;
export const TAB = {
  make: '<path d="M24 4 V44"/><rect x="10" y="5" width="28" height="11" fill="#8fc7ff"/><path d="M24 19 L40 28 L24 37 L8 28Z" fill="#ffd23f"/>',
  trace: '<rect x="6" y="8" width="26" height="32" rx="3" fill="#fff"/><path d="M12 17 H26 M12 25 H22"/><path d="M24 38 L40 20 L45 25 L29 42 L22 44Z" fill="#ffd23f"/>',
  free: '<circle cx="24" cy="24" r="18" fill="#8bd8a0"/><path d="M24 14 V34 M14 24 H34" stroke-width="5"/>',
  result: '<rect x="8" y="6" width="32" height="37" rx="4" fill="#fff"/><path d="M15 24 L21 30 L33 17" stroke="#2d9a63" stroke-width="5"/>',
};
