/** 案内役の絵。すべてSVGで描き、表情だけ差しかえる。 */
import { HINATA32, HINATA_BODY, HINATA_C, HINATA_PAL } from "./pixels.ts";
export type Mood = "normal" | "happy" | "surprise" | "think" | "proud" | "sad";

export const INK = "#3a2b3c";
export const line = (w = 6): string =>
  `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/** 目・まゆ・口。x,yは顔の中心、gは目の間かくの半分。 */
export function face(mood: Mood, x: number, y: number, g: number, s = 1): string {
  const L = x - g, R = x + g;
  const dot = (cx: number, r = 1): string =>
    `<g class="blink"><ellipse cx="${cx}" cy="${y}" rx="${11 * s * r}" ry="${15 * s * r}" fill="${INK}"/>
     <circle cx="${cx + 4 * s}" cy="${y - 6 * s}" r="${4.6 * s}" fill="#fff"/><circle cx="${cx - 4 * s}" cy="${y + 6 * s}" r="${2.2 * s}" fill="#fff"/></g>`;
  const arc = (cx: number, up: number): string =>
    `<path d="M${cx - 13 * s} ${y + 4 * s * up} Q${cx} ${y - 16 * s * up} ${cx + 13 * s} ${y + 4 * s * up}" fill="none" ${line(6 * s)}/>`;
  const brow = (cx: number, dy: number, tilt: number): string =>
    `<path d="M${cx - 10 * s} ${y - 27 * s + dy + tilt} L${cx + 10 * s} ${y - 27 * s + dy - tilt}" fill="none" ${line(5 * s)}/>`;
  const my = y + 21 * s;
  const open = (w: number, h: number): string =>
    `<path d="M${x - w} ${my} Q${x} ${my + 5 * s} ${x + w} ${my} Q${x + w * 0.8} ${my + h} ${x} ${my + h} Q${x - w * 0.8} ${my + h} ${x - w} ${my}Z" fill="#8c2f39" ${line(5 * s)}/>
     <path d="M${x - w * 0.55} ${my + h * 0.82} Q${x} ${my + h * 0.42} ${x + w * 0.55} ${my + h * 0.82} Q${x} ${my + h * 1.05} ${x - w * 0.55} ${my + h * 0.82}Z" fill="#ff8f8f"/>`;
  switch (mood) {
    case "normal":
      return dot(L) + dot(R) + `<path d="M${x - 15 * s} ${my} Q${x} ${my + 17 * s} ${x + 15 * s} ${my}" fill="none" ${line(5 * s)}/>`;
    case "happy":
      return arc(L, 1) + arc(R, 1) + open(20 * s, 27 * s);
    case "surprise":
      return dot(L, 1.12) + dot(R, 1.12) + brow(L, -8, -2) + brow(R, -8, 2) +
        `<ellipse cx="${x}" cy="${my + 12 * s}" rx="${9 * s}" ry="${12 * s}" fill="#8c2f39" ${line(5 * s)}/>`;
    case "think":
      return dot(L) + dot(R) + brow(L, -2, 5) + brow(R, -7, 0) +
        `<path d="M${x - 11 * s} ${my + 8 * s} Q${x - 2 * s} ${my} ${x + 13 * s} ${my + 5 * s}" fill="none" ${line(5 * s)}/>`;
    case "proud":
      return dot(L) + arc(R, 1) + brow(L, -3, -5) + brow(R, -3, 5) + open(19 * s, 20 * s) +
        `<path d="M${x + 5 * s} ${my + 3 * s} l${4 * s} ${8 * s} l${5 * s} ${-9 * s}Z" fill="#fff"/>`;
    case "sad":
      return dot(L) + dot(R) + brow(L, -2, 5) + brow(R, -2, -5) +
        `<path d="M${x - 12 * s} ${my + 11 * s} Q${x} ${my - 2 * s} ${x + 12 * s} ${my + 11 * s}" fill="none" ${line(5 * s)}/>
         <path d="M${R + 12 * s} ${y + 10 * s} q${9 * s} ${14 * s} 0 ${17 * s} q${-9 * s} ${-3 * s} 0 ${-17 * s}Z" fill="#8fd3ff" ${line(3)}/>`;
  }
}

export const cheeks = (x: number, y: number, g: number, c = "#ffab91"): string =>
  `<ellipse cx="${x - g}" cy="${y}" rx="13" ry="8.5" fill="${c}"/><ellipse cx="${x + g}" cy="${y}" rx="13" ry="8.5" fill="${c}"/>`;

/** パチ：静電気から生まれた、いたずら好きの電気の子 */
export function pachi(mood: Mood = "normal"): string {
  const up = mood === "happy" || mood === "surprise";
  return `<g class="tail"><path d="M206 262 C262 286 284 244 258 220 C236 200 226 176 254 160" fill="none" ${line(17)}/>
    <path d="M206 262 C262 286 284 244 258 220 C236 200 226 176 254 160" fill="none" stroke="#3f9c6d" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(254 160) rotate(28)"><path d="M-9 -26 v-16 M9 -26 v-16" ${line(12)}/><path d="M-9 -27 v-14 M9 -27 v-14" stroke="#e9eef2" stroke-width="5" stroke-linecap="round"/>
    <path d="M-20 -26 H20 V-8 Q20 8 0 8 Q-20 8 -20 -8Z" fill="#ffd23f" ${line()}/></g></g>
  <path d="M118 286 q-6 26 -22 26 q-14 2 -12 12 h44 q10 -2 10 -36Z" fill="#c9763a" ${line()}/>
  <path d="M176 286 q6 26 22 26 q14 2 12 12 h-44 q-10 -2 -10 -36Z" fill="#c9763a" ${line()}/>
  <g class="arm">${up
    ? `<path d="M72 222 Q36 204 32 172 Q44 158 58 172 Q66 192 90 200Z" fill="#fff3d3" ${line()}/>`
    : `<path d="M78 214 Q46 232 50 258 Q62 270 74 258 Q78 244 94 240Z" fill="#fff3d3" ${line()}/>`}</g>
  <path d="M147 82 C214 82 238 142 234 208 C231 268 200 298 147 298 C94 298 63 268 60 208 C56 142 80 82 147 82Z" fill="#fff3d3"/>
  <path d="M234 208 C231 268 200 298 147 298 C120 298 98 290 83 275 C150 290 206 262 216 134 C231 156 236 182 234 208Z" fill="#f5dcae"/>
  <path d="M62 226 C88 244 206 244 232 226 C228 262 214 282 200 288 L188 276 L176 296 L162 280 L147 300 L132 280 L118 296 L106 276 L94 288 C78 278 66 258 62 226Z" fill="#59b67f" ${line(5)}/>
  <path d="M62 226 C88 244 206 244 232 226 L230 240 C204 256 90 256 64 240Z" fill="#8bd8a0"/>
  <path d="M147 82 C214 82 238 142 234 208 C231 268 200 298 147 298 C94 298 63 268 60 208 C56 142 80 82 147 82Z" fill="none" ${line(7)}/>
  <path d="M147 236 l-9 12 h8 l-5 13 17 -17 h-9 l6 -8Z" fill="#ffd23f" ${line(3.5)}/>
  <path d="M216 214 Q250 218 250 244 Q240 258 226 248 Q222 238 206 238Z" fill="#fff3d3" ${line()}/>
  ${cheeks(147, 191, 62)}${face(mood, 147, 168, 36)}
  <g class="hat"><path d="M58 128 C64 74 112 40 190 24 C210 20 216 34 206 46 C196 60 214 82 236 122 C246 142 226 146 206 138 C160 122 118 124 82 142 C62 150 54 144 58 128Z" fill="#59b67f" ${line(7)}/>
  <path d="M206 46 C196 60 214 82 236 122 C246 142 226 146 206 138 C196 134 186 132 178 131 C196 100 184 66 206 46Z" fill="#3f9c6d"/>
  <path d="M58 128 C66 112 110 98 150 98 C190 98 226 108 236 122 C246 142 226 146 206 138 C160 122 118 124 82 142 C62 150 54 144 58 128Z" fill="#8bd8a0" ${line(6)}/>
  <path d="M96 102 L62 52 L84 54 L72 14 L122 66 L100 64 L116 96Z" fill="#ffd23f" ${line(6)}/></g>`;
}

/** ホコリン：パソコンの奥に住みついた、のんびりしたほこり */
export function hokorin(mood: Mood = "normal"): string {
  const cx = 150, cy = 192, n = 15;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = 98 + (i % n % 3 === 1 ? 9 : i % n % 3 === 2 ? -4 : 0);
    const x = cx + Math.cos(a) * r * 1.06, y = cy + Math.sin(a) * r * 0.93;
    d += i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : `A26 26 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += "Z";
  const lids = mood === "normal" || mood === "think"
    ? `<path d="M95 166 h38 v16 h-38Z M165 166 h38 v16 h-38Z" fill="#cfc6de"/><path d="M97 182 h34 M167 182 h34" ${line(6)}/>` : "";
  return `<path d="M112 280 v28 q-18 2 -18 14 h34 v-40Z M186 280 v28 q18 2 18 14 h-34 v-40Z" fill="#a597bd" ${line()}/>
  <g class="tail"><path d="M52 130 Q18 96 36 60 Q46 40 60 54" fill="none" ${line(4)}/></g>
  <path d="${d}" fill="#cfc6de" ${line(7)}/>
  <path d="M236 150 C262 210 220 276 150 278 C112 278 84 262 70 240 C110 262 210 256 236 150Z" fill="#b5a9cc"/>
  <path d="M84 134 q8 -20 28 -26 M214 226 q-6 16 -22 22" fill="none" stroke="#efe9f7" stroke-width="7" stroke-linecap="round"/>
  <g class="hat"><path d="M196 116 L236 58 L254 100Z" fill="#e8b36b" ${line()}/><circle cx="228" cy="86" r="4.5" fill="#7a4a2c"/><circle cx="240" cy="98" r="3.5" fill="#7a4a2c"/><circle cx="218" cy="102" r="3.5" fill="#7a4a2c"/></g>
  <path d="M78 236 l20 8 -4 12 -21 -8Z" fill="#fff" ${line(4)}/>
  ${cheeks(149, 210, 58, "#f2a9c0")}${face(mood, 149, 184, 35)}${lids}
  <g class="arm"><path d="M240 214 q26 -4 30 14 q-6 16 -34 12Z" fill="#cfc6de" ${line()}/>
  <path d="M268 300 V108" ${line(13)}/><path d="M268 300 V108" stroke="#f0d7a4" stroke-width="5" stroke-linecap="round"/>
  <path d="M268 112 q-22 -10 -10 -30 q18 -10 22 8 q0 14 -14 10" fill="none" ${line(6)}/></g>`;
}

/** ネジまる：どこかの穴から落ちた、まじめで熱い迷子のネジ */
export function nejimaru(mood: Mood = "normal"): string {
  return `<path d="M98 214 H202 L190 236 L196 246 L182 264 L186 274 L168 292 L150 326 L132 292 L114 274 L118 264 L104 246 L110 236Z" fill="#9fb0c0" ${line()}/>
  <path d="M106 238 L196 226 M112 266 L188 252 M126 290 L176 278" ${line(6)}/>
  <g class="tail"><path d="M206 214 Q252 206 276 232 Q262 238 266 256 Q236 236 204 234Z" fill="#e5533d" ${line()}/></g>
  <g class="arm">${mood === "happy" || mood === "proud"
    ? `<path d="M84 212 Q46 200 44 166 Q58 152 70 168 Q76 186 96 192Z" fill="#dfe7ee" ${line()}/>`
    : `<path d="M84 206 Q50 220 54 248 Q66 260 78 248 Q82 236 96 232Z" fill="#dfe7ee" ${line()}/>`}</g>
  <path d="M214 206 Q248 222 242 250 Q230 260 220 248 Q216 236 204 232Z" fill="#dfe7ee" ${line()}/>
  <rect x="74" y="98" width="152" height="118" rx="44" fill="#dfe7ee" ${line(7)}/>
  <path d="M222 140 V172 Q222 212 182 212 H118 Q98 212 86 198 Q190 208 200 116 Q222 118 222 140Z" fill="#bccad6"/>
  <path d="M82 200 Q150 232 218 200 L222 220 Q150 250 78 220Z" fill="#e5533d" ${line()}/>
  ${cheeks(150, 186, 56, "#ffb0a0")}${face(mood, 150, 164, 33, 0.95)}
  ${mood === "happy" ? "" : `<path d="M100 133 L136 140 M200 133 L164 140" ${line(9)}/>`}
  <g class="hat"><path d="M46 112 C48 54 96 28 150 28 C204 28 252 54 254 112 Q254 124 242 124 H58 Q46 124 46 112Z" fill="#c5d2dd" ${line(7)}/>
  <path d="M254 112 Q254 124 242 124 H100 C190 120 214 84 204 42 C236 56 253 80 254 112Z" fill="#9fb0c0"/>
  <path d="M70 92 Q80 58 112 48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <path d="M138 46 h24 v20 h22 v22 h-22 v20 h-24 v-20 h-22 v-22 h22Z" fill="#53657a" ${line(5)}/>
  <path d="M46 112 C48 54 96 28 150 28 C204 28 252 54 254 112 Q254 124 242 124 H58 Q46 124 46 112Z" fill="none" ${line(7)}/></g>`;
}

/** 主人公。前を向いて右へ歩く。左へ歩くときはCSSで反転する */
export function hero(mood: Mood = "normal"): string {
  return `<g class="leg legA"><path d="M112 262 h32 v40 q18 2 18 18 h-50Z" fill="#33507a" ${line()}/><path d="M112 306 h34 q16 2 16 16 h-50Z" fill="#fff" ${line()}/></g>
  <g class="leg legB"><path d="M154 262 h32 v40 q18 2 18 18 h-50Z" fill="#33507a" ${line()}/><path d="M154 306 h34 q16 2 16 16 h-50Z" fill="#fff" ${line()}/></g>
  <g class="arm"><path d="M104 206 Q74 224 76 250 Q88 264 100 252 Q104 238 118 232Z" fill="#e0a52e" ${line()}/></g>
  <path d="M100 194 Q150 180 200 194 L208 274 Q150 288 92 274Z" fill="#f7c548" ${line(7)}/>
  <path d="M178 192 L200 194 L208 274 Q196 278 182 280Z" fill="#e0a52e"/>
  <path d="M120 244 h60 l6 24 h-72Z" fill="#e0a52e" ${line(5)}/>
  <path d="M136 194 v26 M164 194 v26" ${line(4)}/>
  <path d="M196 206 Q226 224 224 250 Q212 264 200 252 Q196 238 182 232Z" fill="#f7c548" ${line()}/>
  <path d="M150 34 C214 34 242 74 240 124 C238 176 200 200 150 200 C100 200 62 176 60 124 C58 74 86 34 150 34Z" fill="#ffe0c2" ${line(7)}/>
  ${cheeks(152, 158, 54, "#ffab91")}${face(mood, 152, 134, 34)}
  <path d="M60 138 C44 66 92 18 154 20 C220 22 258 70 240 138 C236 116 226 100 214 90 C204 100 190 104 176 104 C182 98 184 92 184 86 C160 108 118 112 88 98 C74 108 66 120 60 138Z" fill="#5b4038" ${line(7)}/>
  <path d="M150 22 Q146 2 168 0 Q162 12 172 24" fill="#5b4038" ${line()}/>
  <path d="M92 60 Q112 40 142 38" fill="none" stroke="#8a675a" stroke-width="8" stroke-linecap="round"/>`;
}

const shoes = (c: string): string => `<path d="M112 282 v28 q-18 2 -18 14 h36 v-42Z M188 282 v28 q18 2 18 14 h-36 v-42Z" fill="${c}" ${line()}/>`;

/** ヒナタ：ドットの本当の姿。クレヨンで描かれた、ひまわりの子。1章では色がなく、2章で色がつく */
export function hinata(mood: Mood = "normal"): string {
  const petals = Array.from({ length: 10 }, (_, i) => `<ellipse cx="150" cy="38" rx="31" ry="38" transform="rotate(${i * 36} 150 126)" fill="#ffd23f" ${line(7)}/>`).join("");
  return `<path d="M112 286 v26 q-20 2 -20 14 h42 v-40Z M188 286 v26 q20 2 20 14 h-42 v-40Z" fill="#c9763a" ${line(7)}/>
  <path d="M116 196 Q150 184 184 196 L204 292 Q150 306 96 292Z" fill="#59b67f" ${line(8)}/>
  <g class="arm"><path d="M112 214 Q70 206 46 238 Q74 266 110 244Z" fill="#8bd8a0" ${line(7)}/></g><path d="M188 214 Q230 206 254 238 Q226 266 190 244Z" fill="#8bd8a0" ${line(7)}/>
  ${petals}<circle cx="150" cy="126" r="72" fill="#fff3d3" ${line(8)}/>${cheeks(150, 146, 46)}${face(mood, 150, 120, 30, 1.05)}`;
}

/** 影をいちばん粗く写したときのドット（8×8）。1章のミニゲームの答えでもある */
export const DOT8 = [".#.##.#.", "########", "##.##.##", "########", "##....##", ".######.", "..####..", ".##..##."];
/** 0と1（白と黒）の行を、横につながった四角のパスにする */
export function bits(rows: string[], cell: number, x0 = 0, y0 = 0): string {
  let d = "";
  rows.forEach((r, y) => { for (const m of r.matchAll(/#+/g)) d += `M${+(x0 + m.index * cell).toFixed(2)} ${+(y0 + y * cell).toFixed(2)}h${+(m[0].length * cell).toFixed(2)}v${+cell.toFixed(2)}h${-(m[0].length * cell).toFixed(2)}Z`; });
  return d;
}
/** ドットの写り方。0は8×8、1は32ますに細かくしたもの、2は色つき */
export const dotLook = { level: 0 };
/** ドット：写した絵から起き上がった、四角い子。はじめは声も色もない */
export function dot(mood: Mood = "normal"): string {
  if (dotLook.level === 2) return HINATA_PAL.map((c, i) => `<path fill="${c}" d="${bits(HINATA_C[mood].map((r) => [...r].map((q) => (q === "abcdefghijklmnop"[i] ? "#" : ".")).join("")), 300 / 32)}"/>`).join("");
  if (dotLook.level) return `<path d="${HINATA_BODY}" fill="#fff"/><path d="${bits(HINATA32[mood], 300 / 32)}" fill="${INK}"/>`;
  const rows = [...DOT8];
  if (mood === "surprise") rows[4] = "###..###";
  if (mood === "sad") { rows[4] = "###..###"; rows[5] = ".#.##.#."; }
  if (mood === "think") rows[4] = "####..##";
  return `<path d="M60 117h180v150h-180Z" fill="#fff"/><path d="${bits(rows, 30, 30, 87)}" fill="${INK}"/>`;
}
/** 紙に残った影。DOT8 の黒いますを、丸い線でなめらかにつないだ形 */
export function shadow(cell: number): string {
  let d = "";
  const on = (x: number, y: number): boolean => DOT8[y]?.[x] === "#", p = (n: number): string => ((n + 0.5) * cell).toFixed(1);
  DOT8.forEach((_, y) => { for (let x = 0; x < 8; x++) if (on(x, y)) {
    d += `M${p(x)} ${p(y)}h.1`;
    if (on(x + 1, y)) d += `M${p(x)} ${p(y)}H${p(x + 1)}`;
    if (on(x, y + 1)) d += `M${p(x)} ${p(y)}V${p(y + 1)}`;
  } });
  return `<path d="${d}" fill="none" stroke-width="${(cell * 1.16).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** ホーガン先生：方眼紙の先生。消えかけた絵を、ます目に区切って写している */
export function hogan(mood: Mood = "normal"): string {
  const grid = Array.from({ length: 7 }, (_, i) => `M${70 + i * 27} 72 V288`).join("") + Array.from({ length: 8 }, (_, i) => `M52 ${88 + i * 27} H248`).join("");
  return `${shoes("#33507a")}<path d="M52 72 H248 V262 L216 292 H52Z" fill="#eef8f4" ${line(8)}/><path d="${grid}" stroke="#8fcfc0" stroke-width="3.5" fill="none"/><path d="M226 76 H244 V260 L216 288 H190 Q236 200 226 76Z" fill="#5fae9d" opacity=".28"/><path d="M248 262 H216 V292Z" fill="#b9ddd3" ${line(6)}/><path d="M52 72 H248 V262 L216 292 H52Z" fill="none" ${line(8)}/>
  <ellipse cx="150" cy="172" rx="80" ry="54" fill="#eef8f4"/>${cheeks(150, 192, 60)}${face(mood, 150, 166, 35)}
  <g fill="none" ${line(5)}><rect x="90" y="142" width="50" height="46" rx="8"/><rect x="160" y="142" width="50" height="46" rx="8"/><path d="M140 160 h20"/></g>
  <g class="hat"><path d="M96 48 V76 Q150 92 204 76 V48Z" fill="#33507a" ${line(6)}/><path d="M150 10 L250 42 L150 74 L50 42Z" fill="#46699c" ${line(7)}/><path d="M150 42 L226 52 V84" fill="none" ${line(5)}/><circle cx="226" cy="90" r="9" fill="#ffd23f" ${line(4)}/></g>
  <g class="arm"><path d="M56 206 Q22 214 22 244 Q34 256 46 244 Q50 232 66 230Z" fill="#eef8f4" ${line()}/></g><path d="M246 206 Q276 214 276 240 Q264 254 252 242 Q250 232 236 230Z" fill="#b9ddd3" ${line()}/><path d="M258 252 L284 176 L298 182 L272 258Z" fill="#ffd23f" ${line(5)}/>`;
}

/** レンさん：虫めがね。細かい所を見るのが好きな、道しるべの係 */
export function ren(mood: Mood = "normal"): string {
  return `${shoes("#7a4a2c")}<path d="M126 208 H174 L186 294 Q150 306 114 294Z" fill="#e88f3f" ${line(7)}/><path d="M160 210 H172 L183 292 Q170 298 158 299Z" fill="#c26d25"/><path d="M118 222 H182 L184 240 H116Z" fill="#ffd23f" ${line(5)}/>
  <circle cx="150" cy="118" r="100" fill="#e88f3f" ${line(8)}/><path d="M214 46 A98 98 0 0 1 176 212 A120 120 0 0 0 214 46Z" fill="#c26d25"/><circle cx="150" cy="118" r="78" fill="#dff3fb" ${line(7)}/><path d="M92 96 Q104 62 138 54" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  ${cheeks(150, 142, 54)}${face(mood, 150, 118, 34)}
  <path d="M214 34 q28 -30 42 -8 q-4 26 -36 20Z M212 36 q-14 -34 10 -36 q22 8 2 40Z" fill="#e5533d" ${line(5)}/>
  <g class="arm"><path d="M122 232 Q84 226 76 254 Q84 270 98 260 Q104 250 122 254Z" fill="#e88f3f" ${line()}/></g><path d="M178 232 Q216 226 224 254 Q216 270 202 260 Q196 250 178 254Z" fill="#c26d25" ${line()}/>`;
}
/** ピカ三兄弟：画面の光。赤・緑・青でいつもそろってしゃべる */
export function pika(mood: Mood = "normal"): string {
  const one = (x: number, y: number, c: string, d: string): string => `<g transform="translate(${x} ${y})">
    <path d="M-22 92 v28 M22 92 v28" ${line(13)}/><circle r="68" cy="40" fill="${c}" opacity=".28" class="glow"/><path d="M-50 40 A50 50 0 1 1 50 40 Q46 72 30 92 H-30 Q-46 72 -50 40Z" fill="${c}" ${line(7)}/>
    <path d="M26 4 Q56 40 24 88 L30 90 Q46 72 48 40 Q46 18 26 4Z" fill="${d}"/><path d="M-30 88 h60 v16 h-60Z" fill="#c3ced9" ${line(5)}/>${face(mood, 0, 34, 20, 0.62)}</g>`;
  return one(150, 74, "#5fce7e", "#3fa65c") + one(76, 200, "#ff7a66", "#d94f3b") + one(224, 200, "#62a8ff", "#3c7fd6");
}

/** ノボルさん：明るさの階段の番人。どんな明るさも、どれかの段に乗せる */
export function noboru(mood: Mood = "normal"): string {
  const c = ["#4a4358", "#837b94", "#bdb6ca", "#f4f0fa"];
  return `${shoes("#33507a")}<path d="M34 292 V236 H92 V180 H150 V124 H208 V68 H266 V292Z" fill="#bdb6ca" ${line(8)}/>${c.map((k, i) => `<path d="M${38 + i * 58} 288 V${240 - i * 56} H${i === 3 ? 262 : 92 + i * 58} V288Z" fill="${k}"/>`).join("")}<path d="M34 292 V236 H92 V180 H150 V124 H208 V68 H266 V292Z" fill="none" ${line(8)}/>
  <ellipse cx="186" cy="214" rx="66" ry="50" fill="#fbf8ff"/>${cheeks(186, 232, 48)}${face(mood, 186, 206, 30, 0.92)}
  <g class="hat"><path d="M204 66 Q206 24 238 24 Q270 24 272 66Z" fill="#e5533d" ${line(6)}/><path d="M196 66 H280" ${line(9)}/><circle cx="238" cy="20" r="9" fill="#ffd23f" ${line(4)}/></g>
  <g class="arm"><path d="M40 240 Q8 244 10 272 Q22 284 34 272 Q38 262 52 262Z" fill="#837b94" ${line()}/></g><path d="M262 206 Q290 212 290 240 Q278 252 266 240Z" fill="#f4f0fa" ${line()}/>`;
}
/** カセばあ：カセットテープ。むかしの歌を、大事に巻いて持っている */
export function kase(mood: Mood = "normal"): string {
  const reel = (x: number): string => `<g class="fan"><circle cx="${x}" cy="130" r="27" fill="#fff" ${line(6)}/><path d="${[0, 1, 2].map((i) => { const a = (i * Math.PI) / 3, c = Math.cos(a) * 24, n = Math.sin(a) * 24; return `M${(x - c).toFixed(1)} ${(130 - n).toFixed(1)}L${(x + c).toFixed(1)} ${(130 + n).toFixed(1)}`; }).join("")}" ${line(5)}/></g>`;
  return `${shoes("#7a4a6e")}<rect x="30" y="66" width="240" height="226" rx="22" fill="#ef9a8a" ${line(8)}/><path d="M238 70 Q266 70 266 90 V268 Q266 288 246 288 H200 Q246 200 238 70Z" fill="#d57a6c"/><rect x="50" y="84" width="200" height="92" rx="12" fill="#fff3d3" ${line(6)}/><path d="M116 130 H184" stroke="#7a4a2c" stroke-width="22"/>${reel(98)}${reel(202)}
  <path d="M60 182 H240 V262 H60Z" fill="#ffd9cc" ${line(5)}/>${cheeks(150, 236, 60)}${face(mood, 150, 214, 35, 0.92)}
  <g fill="none" ${line(4)}><circle cx="115" cy="214" r="23"/><circle cx="185" cy="214" r="23"/><path d="M138 212 q12 -7 24 0"/></g>
  <g class="hat"><circle cx="150" cy="38" r="26" fill="#d9ccd8" ${line(6)}/><path d="M88 68 Q100 40 150 44 Q200 40 212 68Z" fill="#d9ccd8" ${line(6)}/><path d="M118 28 L184 46" ${line(5)}/><circle cx="116" cy="28" r="7" fill="#e5533d" ${line(3)}/></g>
  <g class="arm"><path d="M34 214 Q2 220 4 248 Q16 260 28 248 Q32 238 44 236Z" fill="#ef9a8a" ${line()}/></g><path d="M266 214 Q298 220 296 248 Q284 260 272 248 Q268 238 256 236Z" fill="#d57a6c" ${line()}/>`;
}
/** メトロさん：メトロノーム。同じ間かくで、きっちり時をきざむ */
export function metro(mood: Mood = "normal"): string {
  return `${shoes("#3d4759")}<path d="M112 34 H188 L238 270 Q240 292 218 292 H82 Q60 292 62 270Z" fill="#a8693f" ${line(8)}/><path d="M172 38 H186 L234 270 Q236 288 218 288 H178 Q214 220 172 38Z" fill="#7a4a2c"/><path d="M122 56 H178 L196 146 H104Z" fill="#fff3d3" ${line(5)}/><path d="M134 76 h32 M131 96 h38 M128 116 h44" ${line(4)}/>
  <g class="tick"><path d="M150 150 L150 6" ${line(9)}/><path d="M134 40 h32 l-5 28 h-22Z" fill="#ffd23f" ${line(5)}/></g><path d="M74 214 L92 146 H208 L226 214 Q226 262 150 262 Q74 262 74 214Z" fill="#d9a066"/>${cheeks(150, 222, 54)}${face(mood, 150, 196, 34)}
  <g class="arm"><path d="M74 220 Q36 224 34 252 Q46 264 58 252 Q62 242 78 242Z" fill="#a8693f" ${line()}/></g><path d="M226 220 Q264 224 266 252 Q254 264 242 252 Q238 242 222 242Z" fill="#7a4a2c" ${line()}/>`;
}
/** オリヨさん：クモの織り姫。白い糸を0、黒い糸を1にして、なんでも布に織る */
export function oriyo(mood: Mood = "normal"): string {
  const leg = (y: number, k: number): string => `<path d="M94 ${y} Q40 ${y - 40 + k} 22 ${y + 26 + k}" fill="none" ${line(17)}/><path d="M94 ${y} Q40 ${y - 40 + k} 22 ${y + 26 + k}" fill="none" stroke="#8a7bc4" stroke-width="7" stroke-linecap="round"/>`;
  const legs = leg(170, 0) + leg(206, 10) + leg(240, 26);
  return `<path d="M150 0 V60" ${line(5)}/>${legs}<g transform="translate(300 0) scale(-1 1)">${legs}</g><path d="M150 54 C222 54 250 110 246 176 C244 250 206 298 150 298 C94 298 56 250 54 176 C50 110 78 54 150 54Z" fill="#8a7bc4" ${line(8)}/><path d="M222 100 C262 180 232 290 158 294 C214 250 236 180 222 100Z" fill="#6a5aa6"/><ellipse cx="150" cy="172" rx="72" ry="58" fill="#f6efff"/>${cheeks(150, 194, 52)}${face(mood, 150, 166, 34)}
  <path d="M92 252 H208 V280 Q150 300 92 280Z" fill="#fff" ${line(5)}/><path d="M108 253 h16 v32 h-16Z M140 253 h16 v36 h-16Z M184 253 h14 v30 h-14Z" fill="${INK}"/>
  <g class="hat"><circle cx="96" cy="74" r="28" fill="#fff" ${line(6)}/><path d="M78 60 Q100 70 118 90 M72 76 Q92 82 106 100" fill="none" ${line(4)}/><path d="M112 54 L140 24" ${line(6)}/><circle cx="142" cy="22" r="8" fill="#e5533d" ${line(4)}/></g>`;
}
/** ハカルさん：台ばかり。データの重さ、バイト数をきっちり量る */
export function hakaru(mood: Mood = "normal"): string {
  return `${shoes("#33507a")}<path d="M50 40 Q50 72 150 72 Q250 72 250 40Z" fill="#dfe7ee" ${line(7)}/><path d="M134 68 h32 v36 h-32Z" fill="#9fb0c0" ${line(6)}/><path d="M72 102 H228 L246 278 Q246 294 230 294 H70 Q54 294 54 278Z" fill="#5fae9d" ${line(8)}/><path d="M206 106 H226 L242 278 Q242 290 230 290 H190 Q226 220 206 106Z" fill="#3f8b7c"/>
  <circle cx="150" cy="190" r="76" fill="#fffaf0" ${line(7)}/><path d="${Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 8, c = Math.cos(a), n = Math.sin(a); return `M${(150 + c * 66).toFixed(0)} ${(190 + n * 66).toFixed(0)}L${(150 + c * 57).toFixed(0)} ${(190 + n * 57).toFixed(0)}`; }).join("")}" ${line(4)}/>${cheeks(150, 214, 48)}${face(mood, 150, 188, 32, 0.92)}
  <g class="arm"><path d="M60 214 Q24 220 24 248 Q36 260 48 248 Q52 238 66 236Z" fill="#5fae9d" ${line()}/></g><path d="M240 214 Q276 220 276 248 Q264 260 252 248 Q248 238 236 236Z" fill="#3f8b7c" ${line()}/>`;
}
/** ギュウさん：力持ちの牛。同じものの続きを見つけて、ぎゅうっとまとめる */
export function gyu(mood: Mood = "normal"): string {
  return `${shoes("#5b4038")}<path d="M80 212 Q150 190 220 212 L236 284 Q150 304 64 284Z" fill="#4f86c6" ${line(8)}/><path d="M112 208 V290 M188 208 V290" ${line(5)}/>
  <path d="M78 74 Q34 62 40 18 Q66 24 104 50Z M222 74 Q266 62 260 18 Q234 24 196 50Z" fill="#ffe9b8" ${line(7)}/><path d="M66 104 Q14 88 14 120 Q24 146 70 134Z M234 104 Q286 88 286 120 Q276 146 230 134Z" fill="#ffb8b0" ${line(6)}/>
  <path d="M150 40 C216 40 236 88 230 142 C226 196 196 222 150 222 C104 222 74 196 70 142 C64 88 84 40 150 40Z" fill="#fff" ${line(8)}/><path d="M98 54 Q126 66 118 104 Q104 130 72 122 Q68 78 98 54Z M212 72 Q196 84 208 108 Q220 118 230 112 Q228 88 212 72Z" fill="${INK}"/><circle cx="112" cy="118" r="21" fill="#fff"/>
  ${face(mood === "surprise" ? "normal" : mood, 150, 120, 36, 0.95)}<ellipse cx="150" cy="184" rx="58" ry="34" fill="#ffb8b0" ${line(6)}/><circle cx="130" cy="176" r="6" fill="${INK}"/><circle cx="170" cy="176" r="6" fill="${INK}"/><path d="M134 198 Q150 ${mood === "sad" ? 188 : 210} 166 198" fill="none" ${line(5)}/>
  <g class="arm"><path d="M72 224 Q30 220 24 254 Q36 270 52 258 Q58 248 76 250Z" fill="#fff" ${line()}/></g><path d="M228 224 Q270 220 276 254 Q264 270 248 258 Q242 248 224 250Z" fill="#fff" ${line()}/>`;
}
/** ハブキチ：身軽なきつね。気づかれない所を省くのが得意。たまに省きすぎる */
export function habu(mood: Mood = "normal"): string {
  return `${shoes("#5b4038")}<g class="tail"><path d="M206 270 Q292 276 280 190 Q264 142 236 168 Q256 214 200 238Z" fill="#f09a4a" ${line(7)}/><path d="M280 190 Q264 142 236 168 Q246 186 240 204 Q262 206 281 196Z" fill="#fff" ${line(5)}/></g>
  <path d="M100 210 Q150 194 200 210 L212 288 Q150 302 88 288Z" fill="#7cc576" ${line(7)}/><path d="M92 256 H208" ${line(8)}/><path d="M70 104 L62 18 L124 58Z M230 104 L238 18 L176 58Z" fill="#f09a4a" ${line(7)}/><path d="M80 78 L78 42 L104 60Z M220 78 L222 42 L196 60Z" fill="#5b4038"/>
  <path d="M150 50 C214 50 242 96 238 138 C226 190 178 218 150 220 C122 218 74 190 62 138 C58 96 86 50 150 50Z" fill="#f09a4a" ${line(8)}/><path d="M66 146 Q110 140 150 186 Q190 140 234 146 Q216 196 150 216 Q84 196 66 146Z" fill="#fff"/>${cheeks(150, 164, 60)}${face(mood, 150, 132, 37)}<ellipse cx="150" cy="149" rx="10" ry="7" fill="${INK}"/>
  <g class="arm"><path d="M96 222 Q54 222 50 250 Q62 264 76 252 Q80 242 98 244Z" fill="#f09a4a" ${line()}/></g><path d="M204 222 Q244 222 248 250 Q236 264 222 252 Q218 242 202 244Z" fill="#f09a4a" ${line()}/>`;
}
/** パラ座長：ぱらぱらまんが。1枚ずつめくって、絵を動かす */
export function para(mood: Mood = "normal"): string {
  return `${shoes("#26203a")}${[3, 2, 1].map((i) => `<rect x="${58 + i * 9}" y="${84 - i * 9}" width="176" height="208" rx="8" fill="${i % 2 ? "#f0e4cc" : "#fffaf0"}" ${line(5)}/>`).join("")}<rect x="54" y="84" width="182" height="208" rx="10" fill="#fffaf0" ${line(8)}/><path d="M54 98 Q54 84 68 84 H82 V292 H68 Q54 292 54 278Z" fill="#e5533d" ${line(6)}/>
  ${cheeks(158, 200, 54)}${face(mood, 158, 172, 34)}<path d="M158 206 q-22 -14 -34 4 q18 10 34 2 q16 8 34 -2 q-12 -18 -34 -4Z" fill="${INK}"/><path d="M128 262 l30 14 30 -14 v32 l-30 -14 -30 14Z" fill="#e5533d" ${line(5)}/>
  <g class="hat"><path d="M106 78 V14 Q152 2 200 14 V78Z" fill="#26203a" ${line(6)}/><path d="M106 58 Q152 68 200 58 V76 H106Z" fill="#e5533d"/><path d="M74 80 Q152 58 232 80 Q152 100 74 80Z" fill="#26203a" ${line(6)}/></g>
  <g class="arm"><path d="M58 216 Q22 222 22 250 Q34 262 46 250 Q50 240 64 238Z" fill="#fffaf0" ${line()}/></g><path d="M236 216 Q272 220 272 248 Q260 260 248 248 Q246 238 234 238Z" fill="#fffaf0" ${line()}/><path d="M262 244 L288 176" ${line(9)}/>`;
}
