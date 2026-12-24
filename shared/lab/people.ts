/** 教材に出てくる花子とソラ。冒険ゲームの主人公と同じ描き方 */
import { cheeks, face, line, type Mood } from "../../pc-adventure/src/chars.ts";

const body = (c: string, d: string, legs: string): string => `<path d="M112 262 h32 v40 q18 2 18 18 h-50Z" fill="${legs}" ${line()}/><path d="M112 306 h34 q16 2 16 16 h-50Z" fill="#fff" ${line()}/><path d="M154 262 h32 v40 q18 2 18 18 h-50Z" fill="${legs}" ${line()}/><path d="M154 306 h34 q16 2 16 16 h-50Z" fill="#fff" ${line()}/>
  <path d="M104 206 Q74 224 76 250 Q88 264 100 252 Q104 238 118 232Z" fill="${d}" ${line()}/><path d="M100 194 Q150 180 200 194 L208 274 Q150 288 92 274Z" fill="${c}" ${line(7)}/><path d="M178 192 L200 194 L208 274 Q196 278 182 280Z" fill="${d}"/><path d="M196 206 Q226 224 224 250 Q212 264 200 252 Q196 238 182 232Z" fill="${c}" ${line()}/>`;
const head = (skin: string, mood: Mood): string => `<path d="M150 34 C214 34 242 74 240 124 C238 176 200 200 150 200 C100 200 62 176 60 124 C58 74 86 34 150 34Z" fill="${skin}" ${line(7)}/>${cheeks(152, 158, 54)}${face(mood, 152, 134, 34)}`;

/** 花子：肩までの黒髪に、赤いヘアピン */
export const girl = (mood: Mood = "normal"): string => `<path d="M150 16 C232 16 262 74 256 140 Q254 196 240 216 H60 Q46 196 44 140 C38 74 68 16 150 16Z" fill="#4a3a5e" ${line(7)}/>
  ${body("#f28b82", "#d96a63", "#4a4f7a")}<path d="M136 192 L150 212 L164 192" fill="#fff" ${line(5)}/>${head("#ffe0c2", mood)}
  <path d="M54 128 C48 62 92 18 152 18 C212 18 252 62 246 128 C238 104 224 90 206 82 C176 96 120 98 92 82 C74 92 60 106 54 128Z" fill="#4a3a5e" ${line(7)}/><path d="M86 56 Q108 38 138 36" fill="none" stroke="#7d6a96" stroke-width="8" stroke-linecap="round"/>
  <path d="M202 66 l26 12" stroke="#3a2b3c" stroke-width="17" stroke-linecap="round"/><path d="M202 66 l26 12" stroke="#ffd23f" stroke-width="8" stroke-linecap="round"/>`;
/** ソラ：青いパーカーに、はねた茶色の髪 */
export const sora = (mood: Mood = "normal"): string => `${body("#62a8ff", "#3c7fd6", "#5b4a3f")}<path d="M136 194 v24 M164 194 v24" ${line(4)}/>${head("#f3c79f", mood)}
  <path d="M58 136 C40 96 54 60 74 48 L66 30 L96 34 C112 14 142 10 160 18 L178 2 L186 24 C214 28 236 46 242 70 L262 74 L248 96 Q250 116 242 138 C236 112 224 98 210 90 L190 104 L172 86 L146 106 L124 88 L98 106 L86 94 Q66 108 58 136Z" fill="#a8683c" ${line(7)}/><path d="M92 58 Q112 40 140 38" fill="none" stroke="#cf925f" stroke-width="8" stroke-linecap="round"/>`;
