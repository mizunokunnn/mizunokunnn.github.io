import { hakaru, hogan } from "../../digital-adventure/src/chars.ts";
import { rou } from "../../network-adventure/src/chars.ts";
import { INK, kachiko, line } from "../../pc-adventure/src/chars.ts";
import type { Chara } from "../../shared/lab/stage.ts";
import { girl } from "../../shared/lab/people.ts";
import type { FieldId } from "./types.ts";

/** 山ごとの案内役と色 */
export const LOOK: Record<FieldId, { chara: Chara; name: string; peak: string; talk: string; c: string; d: string; sky: string }> = {
  data: { chara: hogan, name: "ホーガン先生", peak: "データ量の山", talk: "式を立ててから計算じゃ。単位をそろえれば、こわくないぞ。", c: "#f0a04b", d: "#d9822f", sky: "#fff0d6" },
  program: { chara: kachiko, name: "カチコ", peak: "プログラムの山", talk: "1行ずつ、カチ、カチ。変数の値を書きながら読むのよ。", c: "#ee7a6b", d: "#d65a4c", sky: "#ffe6e0" },
  network: { chara: rou, name: "ルーさん", peak: "ネットワークの山", talk: "だれから、だれへ、何を通って届くのか。図を指で追ってみましょう。", c: "#5fa3e0", d: "#3f82c2", sky: "#dff0fc" },
  stats: { chara: hakaru, name: "ハカルさん", peak: "統計の山", talk: "その図から本当に言えることは何か。よーく見て量ろう。", c: "#59b08a", d: "#3c9170", sky: "#e0f5ea" },
};
const flag = (x: number, y: number, s = 1, c = "#ef4f3f"): string => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-62" ${line(6)}/><path d="M2 -62 L46 -48 L2 -33Z" fill="${c}" ${line(5)}/></g>`;
const peak = (x: number, y: number, w: number, t: number, c: string, d: string): string => `<path d="M${x - w} ${y} L${x} ${y - t} L${x + w} ${y}Z" fill="${c}"/><path d="M${x} ${y - t} L${x + w} ${y} H${x + w * .16} L${x + w * .06} ${y - t * .5}Z" fill="${d}"/><path d="M${x} ${y - t} L${x - w * .28} ${y - t * .72} L${x - w * .12} ${y - t * .76} L${x} ${y - t * .66} L${x + w * .12} ${y - t * .77} L${x + w * .28} ${y - t * .72}Z" fill="#fff"/>`;
const puff = (x: number, y: number, s: number): string => `<path transform="translate(${x} ${y}) scale(${s})" d="M-90 30 a34 34 0 0 1 6 -66 a50 50 0 0 1 90 -18 a40 40 0 0 1 66 26 a30 30 0 0 1 8 58Z" fill="#fff"/>`;

/** 朝日の中の4つの山 */
export const SCENE = `<rect width="1600" height="900" fill="#8fd3ea"/><path d="M0 330 H1600 V900 H0Z" fill="#b9e6ee"/><circle cx="800" cy="330" r="150" fill="#ffe58a"/><circle cx="800" cy="330" r="112" fill="#fff3b8"/>
  ${puff(210, 170, .9)}${puff(1390, 140, 1.1)}${puff(1010, 90, .6)}${puff(560, 110, .55)}
  <path d="M0 640 L200 470 L420 620 L640 460 L860 640 L1080 480 L1300 620 L1480 500 L1600 600 V900 H0Z" fill="#8cc9d6"/>
  ${peak(250, 800, 330, 430, LOOK.data.c, LOOK.data.d)}${peak(1350, 800, 330, 450, LOOK.stats.c, LOOK.stats.d)}${peak(620, 800, 300, 340, LOOK.program.c, LOOK.program.d)}${peak(990, 800, 300, 370, LOOK.network.c, LOOK.network.d)}
  ${flag(250, 372, 1.2)}${flag(620, 462, 1.1, "#ffd23f")}${flag(990, 432, 1.1)}${flag(1350, 352, 1.2, "#ffd23f")}
  <path d="M0 760 Q400 700 800 760 T1600 750 V900 H0Z" fill="#7cc487"/><path d="M0 830 Q500 780 900 830 T1600 820 V900 H0Z" fill="#5fae70"/>`;

/** 画面の上の帯。低い帯でも山の形が見えるように、小さく並べる */
export const BAND = `<rect width="1600" height="900" fill="#a6ddeb"/>${puff(1240, 720, .4)}${puff(760, 706, .32)}${[[640, LOOK.data], [860, LOOK.program], [1330, LOOK.network], [1500, LOOK.stats], [130, LOOK.stats]].map(([x, m], i) => { const l = m as (typeof LOOK)["data"], t = [150, 120, 170, 130, 140][i]; return peak(x as number, 880, 150, t, l.c, l.d) + flag(x as number, 880 - t, .42, i % 2 ? "#ffd23f" : undefined); }).join("")}<path d="M0 860 Q400 830 800 858 T1600 850 V900 H0Z" fill="#5fae70"/>`;

const STOPS: [number, number][] = [[164, 206], [236, 138], [196, 62]];
/** 山のカードの絵。flags は、旗の立った数だけではなく、どの段に立ったかを表す */
export function mountain(id: FieldId, flags: boolean[]): string {
  const m = LOOK[id], top = flags.lastIndexOf(true), [cx, cy] = top < 0 ? [70, 250] : STOPS[top];
  return `<svg viewBox="0 0 520 280" preserveAspectRatio="xMidYMax slice"><rect width="520" height="280" fill="${m.sky}"/><g opacity=".8">${puff(424, 52, .5)}${puff(44, 62, .4)}</g>${peak(200, 270, 210, 232, m.c, m.d)}
    <path d="M90 262 L164 206 L236 138 L196 62" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/><path d="M0 252 Q140 236 280 254 T520 248 V280 H0Z" fill="#7cc487"/>
    ${STOPS.map(([x, y], i) => (flags[i] ? flag(x + 14, y + 4, .72) : "") + `<circle cx="${x}" cy="${y}" r="15" fill="${flags[i] ? "#ffd23f" : "#fff"}" ${line(5)}/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${i + 1}</text>`).join("")}
    <g class="climber" transform="translate(${cx - 52} ${cy - 62}) scale(.2)">${girl(top === 2 ? "happy" : "normal")}</g><g transform="translate(352 104) scale(.52)">${m.chara(top === 2 ? "happy" : "normal")}</g></svg>`;
}
export const TAB = {
  climb: `<path d="M3 41 L18 13 L27 29 L32 21 L45 41Z" fill="#8bd8a0"/><path d="M18 13 V3 L28 7 L18 10" fill="#ef6a5b"/>`,
  trend: `<rect x="7" y="4" width="34" height="40" rx="4" fill="#fff"/><path d="M14 14 H18 M14 24 H18 M14 34 H18" stroke-width="5"/><path d="M25 14 H34 M25 24 H34 M25 34 H34"/>`,
  result: `<path d="M8 42 V26 H17 V42 M20 42 V15 H29 V42 M32 42 V6 H41 V42Z" fill="#ffd23f"/><path d="M4 42 H45"/>`,
};
