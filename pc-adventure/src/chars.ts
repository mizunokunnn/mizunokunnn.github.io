/** 案内役の絵。すべてSVGで描き、表情だけ差しかえる。 */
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

/** モンバン：キーボードの中で番号をチェックする、かたい性格のチップ */
export function monban(): string {
  const leg = (x: number, s: number): string => `<path d="M${x} 0 h${22 * s} v16" transform="translate(0 0)" fill="none" ${line(10)}/>`;
  const legs = [118, 158, 198].map((y) => `<g transform="translate(0 ${y})">${leg(66, -1)}${leg(234, 1)}</g>`).join("");
  return `${legs}<path d="M108 262 v46 h-16 v14 h42 v-60Z M192 262 v46 h16 v14 h-42 v-60Z" fill="#53657a" ${line()}/>
  <rect x="62" y="70" width="176" height="196" rx="20" fill="#3d4759" ${line(7)}/><path d="M206 74 h14 q14 2 14 18 v152 q0 18 -18 18 h-40 q34 -60 30 -188Z" fill="#2e3646"/>
  <path d="M130 72 a20 20 0 0 0 40 0Z" fill="#8494a8" ${line(5)}/>
  <rect x="84" y="112" width="132" height="62" rx="16" fill="#101820" ${line(5)}/>
  <g class="blink"><rect x="106" y="130" width="26" height="26" rx="5" fill="#7dffb2"/><rect x="168" y="130" width="26" height="26" rx="5" fill="#7dffb2"/></g>
  <path d="M100 118 L136 126 M200 118 L164 126" stroke="#3d4759" stroke-width="12"/>
  <path d="M126 200 h48" stroke="#aeb9c7" stroke-width="7" stroke-linecap="round"/>`;
}

const shoes = (c: string): string => `<path d="M112 280 v30 q-18 2 -18 14 h38 v-44Z M188 280 v30 q18 2 18 14 h-38 v-44Z" fill="${c}" ${line()}/>`;

/** バンチさん：メモリの町の世話役。てきぱきした、メモリの板のおばちゃん */
export function banchi(mood: Mood = "normal"): string {
  return `${shoes("#a3552e")}<path d="M42 238 h216 v34 q-108 22 -216 0Z" fill="#ffd23f" ${line()}/><path d="M72 244 v32 M102 246 v34 M132 248 v34 M168 248 v34 M198 246 v34 M228 244 v32" ${line(5)}/>
  <circle cx="150" cy="44" r="30" fill="#d8dfe6" ${line(7)}/><path d="M66 96 Q80 40 150 44 Q220 40 234 96Z" fill="#d8dfe6" ${line(7)}/>
  <rect x="38" y="80" width="224" height="164" rx="26" fill="#4fae86" ${line(7)}/><path d="M228 84 h8 q22 2 22 24 v110 q0 22 -22 22 h-52 q48 -50 44 -156Z" fill="#378a67"/>
  <path d="M54 96 h36 v26 h-36Z M210 96 h36 v26 h-36Z" fill="#2e3646" ${line(5)}/>
  ${cheeks(150, 190, 62)}${face(mood, 150, 162, 38)}
  <circle cx="112" cy="162" r="29" fill="none" ${line(5)}/><circle cx="188" cy="162" r="29" fill="none" ${line(5)}/><path d="M141 160 h18" ${line(5)}/>
  <g class="arm"><path d="M46 196 Q14 208 18 236 Q30 248 42 236 Q46 224 60 220Z" fill="#4fae86" ${line()}/></g><path d="M254 196 Q286 208 282 236 Q270 248 258 236 Q254 224 240 220Z" fill="#4fae86" ${line()}/>`;
}

/** カチコ：CPU工場の指揮者。せっかちなメトロノーム */
export function kachiko(mood: Mood = "normal"): string {
  return `${shoes("#3d4759")}<path d="M106 60 H194 L238 288 H62Z" fill="#e5633d" ${line(7)}/><path d="M176 63 H194 L235 285 H188Z" fill="#bd4526"/>
  <path d="M112 84 H188 L202 176 H98Z" fill="#fff3d3" ${line(6)}/><path d="M84 262 H216" ${line(6)}/>
  <g class="pendulum"><path d="M150 172 V24" ${line(11)}/><path d="M150 172 V24" stroke="#ffd23f" stroke-width="4"/><path d="M130 34 h40 l-7 30 h-26Z" fill="#ffd23f" ${line()}/></g>
  ${cheeks(150, 232, 48)}${face(mood, 150, 204, 32, 0.92)}
  <g class="arm"><path d="M84 214 Q48 214 40 184 Q50 168 64 180 Q72 194 92 192Z" fill="#fff" ${line()}/></g><path d="M216 214 Q252 226 252 250 Q240 262 228 250 Q222 238 208 238Z" fill="#fff" ${line()}/>`;
}

/** オエスさん：OS。アプリの頼みを聞いて、仕事と場所を割りふる案内係 */
export function oesu(mood: Mood = "normal"): string {
  return `${shoes("#3d4759")}<path d="M96 196 Q150 178 204 196 L222 290 H78Z" fill="#2f7f8f" ${line(7)}/><path d="M188 190 L204 196 L222 290 H196Z" fill="#22626f"/>
  <path d="M132 190 L150 214 L168 190Z" fill="#fff" ${line(5)}/><path d="M150 214 V290" ${line(5)}/>
  <rect x="68" y="46" width="164" height="142" rx="34" fill="#dff3f1" ${line(7)}/><path d="M206 50 Q228 58 228 84 V152 Q228 180 204 184 Q216 160 214 112 Q214 72 206 50Z" fill="#b5dcd9"/>
  <path d="M66 104 Q64 20 150 20 Q236 20 234 104" fill="none" ${line(15)}/><path d="M66 104 Q64 20 150 20 Q236 20 234 104" fill="none" stroke="#ffd23f" stroke-width="6"/>
  <rect x="46" y="92" width="34" height="56" rx="15" fill="#ffd23f" ${line()}/><rect x="220" y="92" width="34" height="56" rx="15" fill="#ffd23f" ${line()}/>
  <path d="M64 148 Q66 196 112 186" fill="none" ${line(6)}/><circle cx="116" cy="184" r="8" fill="${INK}"/>
  ${cheeks(150, 142, 46)}${face(mood, 150, 112, 32, 0.92)}
  <g class="arm"><path d="M88 214 Q50 210 42 180 Q52 164 66 176 Q74 190 96 194Z" fill="#dff3f1" ${line()}/></g>
  <path d="M206 210 Q232 214 236 232 L214 248 Q206 236 198 236Z" fill="#dff3f1" ${line()}/><rect x="178" y="224" width="70" height="52" rx="6" fill="#fff" ${line()}/><path d="M190 240 h46 M190 252 h46 M190 264 h28" ${line(4)}/>`;
}

/** シマウ館長：ストレージ図書館の主。ゆっくりだが絶対に忘れないシマウマ */
export function shimau(mood: Mood = "normal"): string {
  return `${shoes("#5b4038")}<path d="M88 208 Q150 190 212 208 L222 288 H78Z" fill="#6b5bb0" ${line(7)}/><path d="M150 206 V288" ${line(5)}/>
  <path d="M84 70 Q60 22 80 14 Q108 20 118 56Z M216 70 Q240 22 220 14 Q192 20 182 56Z" fill="#fff" ${line(7)}/>
  <path d="M150 44 C214 44 232 88 228 134 C226 184 196 218 150 218 C104 218 74 184 72 134 C68 88 86 44 150 44Z" fill="#fff" ${line(7)}/>
  <path d="M76 104 L112 114 L74 128Z M224 104 L188 114 L226 128Z M80 156 L104 158 L88 176Z M220 156 L196 158 L212 176Z M116 52 L132 84 L138 46Z M184 52 L168 84 L162 46Z" fill="${INK}"/>
  <path d="M134 50 Q128 14 150 6 Q172 14 166 50 Q150 62 134 50Z" fill="${INK}"/>
  ${face(mood, 150, 124, 34, 0.95)}
  <ellipse cx="150" cy="182" rx="52" ry="42" fill="#d9ccd8" ${line(6)}/><circle cx="130" cy="172" r="4" fill="${INK}"/><circle cx="170" cy="172" r="4" fill="${INK}"/>
  <g transform="translate(0 30)">${mood === "sad" ? `<path d="M138 166 Q150 156 162 166" fill="none" ${line(5)}/>` : `<path d="M134 158 Q150 172 166 158" fill="none" ${line(5)}/>`}</g>
  <path d="M100 236 L150 246 L200 236 V286 L150 296 L100 286Z" fill="#e5a13a" ${line()}/><path d="M150 246 V296" ${line(5)}/>
  <path d="M84 232 q20 -4 26 14 q-2 16 -24 14Z M216 232 q-20 -4 -26 14 q2 16 24 14Z" fill="#fff" ${line()}/>`;
}

/** ピカ三兄弟：画面の光。赤・緑・青でいつもそろってしゃべる */
export function pika(mood: Mood = "normal"): string {
  const one = (x: number, y: number, c: string, d: string): string => `<g transform="translate(${x} ${y})">
    <path d="M-22 92 v28 M22 92 v28" ${line(13)}/><circle r="68" cy="40" fill="${c}" opacity=".28" class="glow"/><path d="M-50 40 A50 50 0 1 1 50 40 Q46 72 30 92 H-30 Q-46 72 -50 40Z" fill="${c}" ${line(7)}/>
    <path d="M26 4 Q56 40 24 88 L30 90 Q46 72 48 40 Q46 18 26 4Z" fill="${d}"/><path d="M-30 88 h60 v16 h-60Z" fill="#c3ced9" ${line(5)}/>${face(mood, 0, 34, 20, 0.62)}</g>`;
  return one(150, 74, "#5fce7e", "#3fa65c") + one(76, 200, "#ff7a66", "#d94f3b") + one(224, 200, "#62a8ff", "#3c7fd6");
}
