import { INK, line } from "../../pc-adventure/src/chars.ts";

const row = (y: number, on: boolean): string => `<circle cx="640" cy="${y}" r="26" fill="${on ? "#1d7a4c" : "#fff"}" ${line(6)}/><path d="M700 ${y} H${on ? 930 : 980}" fill="none" stroke="${on ? "#1d7a4c" : "#c9d3da"}" stroke-width="16" stroke-linecap="round"/>`;
/** トップページのカードの背景：4択の問題用紙 */
export const SCENE = `<rect width="1600" height="900" fill="#cfe3ee"/><path d="M0 640 H1600 V900 H0Z" fill="#d9a86c"/><path d="M0 640 H1600" ${line(7)}/>
  <rect x="540" y="40" width="520" height="560" rx="22" fill="#fff" ${line(9)}/><text x="600" y="124" font-size="54" font-weight="800" fill="${INK}" font-family="sans-serif">問1</text><path d="M720 106 H1000 M600 168 H960" fill="none" stroke="#8b9aa5" stroke-width="16" stroke-linecap="round"/>
  ${row(236, false)}${row(302, true)}${row(368, false)}`;
