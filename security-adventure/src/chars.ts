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

const shoes = (c: string): string => `<path d="M112 282 v28 q-18 2 -18 14 h36 v-42Z M188 282 v28 q18 2 18 14 h-36 v-42Z" fill="${c}" ${line()}/>`;

/** ニセパチ：パチそっくり。帽子とおなかのいなずまが左右逆で、しっぽの線がむらさき */
export function nise(mood: Mood = "normal"): string {
  const flip = (x: number, s: string): string => `<g transform="translate(${2 * x} 0) scale(-1 1)">${s}</g>`;
  return pachi(mood)
    .replace(/<path d="M96 102 L62 52[^>]*>/, (s) => flip(96, s))
    .replace(/<path d="M147 236 l-9 12[^>]*>/, (s) => flip(147, s))
    .replace('stroke="#3f9c6d" stroke-width="7"', 'stroke="#9a5fc0" stroke-width="7"');
}

/** ポスミさん：お便り広場のポスト。うわさ好きで世話焼き */
export function posumi(mood: Mood = "normal"): string {
  return `${shoes("#5b4038")}<path d="M62 118 Q62 44 150 44 Q238 44 238 118 V270 Q238 290 218 290 H82 Q62 290 62 270Z" fill="#e5533d" ${line(7)}/>
  <path d="M200 58 Q234 74 234 118 V270 Q234 286 218 286 H172 Q216 190 200 58Z" fill="#bd3c2c"/>
  <path d="M46 116 Q46 98 64 98 H236 Q254 98 254 116 Q254 130 238 130 H62 Q46 130 46 116Z" fill="#f0705c" ${line(6)}/>
  <rect x="92" y="66" width="116" height="20" rx="10" fill="${INK}"/><path d="M112 40 L166 26 L184 72 H120Z" fill="#fffaf0" ${line(5)}/><path d="M118 44 L152 58 L166 32" fill="none" ${line(4)}/>
  ${cheeks(150, 194, 58, "#ffb8a6")}${face(mood, 150, 170, 35)}
  <g fill="none" ${line(4)}><circle cx="115" cy="170" r="25"/><circle cx="185" cy="170" r="25"/><path d="M140 168 q10 -7 20 0"/></g>
  <path d="M78 232 H222 V286 H78Z" fill="#fff3d3" ${line(6)}/><path d="M112 246 h76 v28 h-76Z M112 246 l38 18 38 -18" fill="#fff" ${line(4)}/>
  <g class="arm"><path d="M66 206 Q32 214 32 244 Q44 256 56 244 Q60 232 76 230Z" fill="#f0705c" ${line()}/></g><path d="M234 206 Q268 214 268 244 Q256 256 244 244 Q240 232 224 230Z" fill="#bd3c2c" ${line()}/>`;
}

/** カベ山さん：門を守るファイアウォール（防火壁）。まじめで、ルールどおりにしか動けない */
export function kabe(mood: Mood = "normal"): string {
  let bricks = "";
  for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) {
    const x = 44 + i * 60 - (r % 2) * 30, l = Math.max(44, x), w = Math.min(256, x + 60) - l;
    if (w > 0) bricks += `<rect x="${l}" y="${76 + r * 36}" width="${w}" height="36" fill="${["#d9785a", "#e08b68", "#cf6b50"][(r * 2 + i) % 3]}" stroke="#8c4436" stroke-width="4"/>`;
  }
  return `${shoes("#3d4759")}${bricks}<path d="M228 78 H256 V290 H196 Q240 200 228 78Z" fill="#7a2f2a" opacity=".28"/><rect x="44" y="76" width="212" height="216" rx="8" fill="none" ${line(8)}/>
  <ellipse cx="150" cy="174" rx="84" ry="50" fill="#f3b79a"/>${cheeks(150, 190, 60, "#e88a70")}${face(mood, 150, 164, 36)}
  <path d="M98 134 h34 M168 134 h34" ${line(12)}/>
  <g class="hat"><path d="M66 74 Q70 24 150 20 Q230 24 234 74Z" fill="#33507a" ${line(7)}/><path d="M50 76 Q150 46 250 76 Q250 92 234 90 Q150 66 66 90 Q50 92 50 76Z" fill="#26385a" ${line(6)}/><path d="M150 28 l7 14 15 2 -11 11 3 15 -14 -7 -14 7 3 -15 -11 -11 15 -2Z" fill="#ffd23f" ${line(4)}/></g>
  <g class="arm"><path d="M48 208 Q14 218 16 250 Q28 262 42 250 Q46 238 62 234Z" fill="#e08b68" ${line()}/></g><path d="M252 208 Q286 218 284 250 Q272 262 258 250 Q254 238 238 234Z" fill="#cf6b50" ${line()}/>`;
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

/** ジョーさん：合言葉の関所の番人。口は軽いが、守りはかたい南京錠 */
export function jo(mood: Mood = "normal"): string {
  return `${shoes("#3d4759")}<path d="M92 134 V92 Q92 24 150 24 Q208 24 208 92 V134" fill="none" ${line(38)}/><path d="M92 134 V92 Q92 24 150 24 Q208 24 208 92 V134" fill="none" stroke="#c9d3de" stroke-width="24"/>
  <rect x="52" y="116" width="196" height="176" rx="34" fill="#f2b632" ${line(7)}/><path d="M212 120 Q244 124 244 152 V256 Q244 288 212 288 H168 Q222 222 212 120Z" fill="#cf8f1c"/>
  ${cheeks(150, 184, 66, "#ff9d6e")}${face(mood, 150, 162, 36, 0.92)}
  <path d="M150 254 a11 11 0 1 0 -.1 0 M144 252 h12 l5 26 h-22Z" fill="${INK}"/>
  <g class="arm"><path d="M56 214 Q22 222 22 252 Q34 264 46 252 Q50 240 68 238Z" fill="#f2b632" ${line()}/></g><path d="M244 214 Q278 222 278 252 Q266 264 254 252 Q250 240 232 238Z" fill="#cf8f1c" ${line()}/>`;
}

/** フォルさん：かぜひき村の住人。フォルダに手足が生えている */
export function foru(mood: Mood = "normal"): string {
  const ill = mood === "sad" ? `<circle cx="150" cy="196" r="10" fill="#ff7a66"/><path d="M196 60 q18 -20 0 -36 M222 70 q18 -20 0 -36" fill="none" ${line(5)}/>` : "";
  return `${shoes("#7a5a86")}<path d="M50 96 Q50 78 68 78 H128 L148 102 H232 Q250 102 250 120 V272 Q250 290 232 290 H68 Q50 290 50 272Z" fill="#e0a52e" ${line(7)}/>
  <path d="M74 92 H214 V150 H74Z" fill="#fff" ${line(5)}/><path d="M42 136 Q42 124 56 124 H244 Q258 124 257 136 L248 274 Q247 290 232 290 H68 Q53 290 52 274Z" fill="#ffd166" ${line(7)}/><path d="M218 128 H242 Q254 128 253 140 L244 272 Q243 286 230 286 H186 Q226 220 218 128Z" fill="#e8b33f"/>
  ${cheeks(150, 214, 60, mood === "sad" ? "#ff7a66" : "#ffab7a")}${face(mood, 150, 188, 36)}${ill}
  <g class="arm"><path d="M56 218 Q22 226 22 254 Q34 266 46 254 Q50 242 66 240Z" fill="#ffd166" ${line()}/></g><path d="M246 218 Q280 226 278 254 Q266 266 254 254 Q250 242 236 240Z" fill="#e8b33f" ${line()}/>`;
}

/** ワク先生：かぜひき村の医者。ウイルス対策ソフト。薬のカプセルの体で、白衣を着ている */
export function waku(mood: Mood = "normal"): string {
  return `${shoes("#3d4759")}<path d="M76 118 Q76 34 150 34 Q224 34 224 118 V218 Q224 294 150 294 Q76 294 76 218Z" fill="#7fd0c0" ${line(7)}/><path d="M80 196 H220 V218 Q220 290 150 290 Q80 290 80 218Z" fill="#fff"/><path d="M190 52 Q220 74 220 118 V218 Q220 288 156 290 Q206 240 190 52Z" fill="#4ea899" opacity=".45"/>
  <path d="M80 206 Q110 226 150 226 Q190 226 220 206 L230 288 Q190 300 158 294 L150 244 L142 294 Q110 300 70 288Z" fill="#fff" ${line(6)}/><path d="M118 222 L150 250 L182 222" fill="none" ${line(5)}/>
  <path d="M76 118 Q76 34 150 34 Q224 34 224 118 V206" fill="none" ${line(7)}/>
  ${cheeks(150, 172, 54)}${face(mood, 150, 146, 34)}
  <path d="M78 92 Q150 70 222 92" fill="none" ${line(8)}/><circle cx="150" cy="78" r="22" fill="#e9eef2" ${line(6)}/><circle cx="150" cy="78" r="7" fill="${INK}"/>
  <path d="M184 252 h26 M197 239 v26" stroke="#e5533d" stroke-width="9" stroke-linecap="round"/>
  <g class="arm"><path d="M78 216 Q42 222 42 252 Q54 264 66 252 Q70 240 82 240Z" fill="#fff" ${line()}/></g><path d="M222 216 Q258 222 258 252 Q246 264 234 252 Q230 240 218 240Z" fill="#fff" ${line()}/>`;
}

const kagi = (mood: Mood, c: string, d: string, bow: string, teeth: string): string => `<path d="M132 196 H168 V312 Q150 330 132 312Z" fill="${c}" ${line(7)}/><path d="${teeth}" fill="${c}" ${line(6)}/><path d="M156 200 H165 V310 Q160 318 154 320Z" fill="${d}"/>
  <path d="M150 26 C206 26 238 66 238 116 C238 170 204 208 150 208 C96 208 62 170 62 116 C62 66 94 26 150 26Z" fill="${c}" ${line(7)}/><path d="M198 44 C254 92 240 206 156 204 C212 172 222 96 198 44Z" fill="${d}"/>
  ${cheeks(150, 146, 56)}${face(mood, 150, 120, 35)}<path d="M150 34 l-36 -20 v38Z M150 34 l36 -20 v38Z" fill="${bow}" ${line(5)}/><circle cx="150" cy="34" r="9" fill="${bow}" ${line(4)}/>
  <g class="arm"><path d="M134 222 Q92 216 84 244 Q92 260 106 250 Q114 240 134 244Z" fill="${c}" ${line()}/></g><path d="M166 222 Q208 216 216 244 Q208 260 194 250 Q186 240 166 244Z" fill="${d}" ${line()}/>`;
/** コウちゃん：公開鍵。人なつっこく、だれにでも合鍵を配る */
export const kou = (mood: Mood = "normal"): string => kagi(mood, "#ffd23f", "#e0a52e", "#e5533d", "M168 262 h30 v18 h-14 v12 h14 v18 h-30Z");
/** ヒミちゃん：秘密鍵。工房の奥から、ぜったいに外へ出ない */
export const himi = (mood: Mood = "normal"): string => kagi(mood, "#d5dcee", "#a9b5d3", "#7a6bb5", "M132 262 h-30 v18 h14 v12 h-14 v18 h30Z");

/** マネル：ニセパチの正体。自分の顔を持たない、まねっこのプログラム */
export function maneru(mood: Mood = "normal"): string {
  return `<path d="M150 74 C214 74 240 124 236 190 C234 232 246 268 266 294 Q242 306 222 292 Q206 318 184 298 Q166 322 146 300 Q124 320 106 298 Q82 312 64 292 Q48 302 34 290 C56 266 66 232 64 190 C60 124 86 74 150 74Z" fill="#b79ae0" ${line(7)}/>
  <path d="M206 96 C242 130 232 230 262 292 Q242 302 224 288 Q208 312 186 294 C222 230 226 150 206 96Z" fill="#9274c4"/>
  <ellipse cx="150" cy="168" rx="70" ry="58" fill="#f1e9fb"/>${cheeks(150, 188, 52, "#e3b6ea")}${face(mood, 150, 162, 32)}
  <g transform="translate(206 66) rotate(22) scale(.42)"><path d="M0 0 C60 0 74 52 70 100 C66 146 40 166 0 166 C-40 166 -66 146 -70 100 C-74 52 -60 0 0 0Z" fill="#fff3d3" ${line(14)}/><circle cx="-26" cy="78" r="12" fill="${INK}"/><circle cx="26" cy="78" r="12" fill="${INK}"/><path d="M-26 112 Q0 140 26 112" fill="none" ${line(12)}/><path d="M-78 46 Q-60 -40 60 -56 Q48 -14 78 46 Q0 16 -78 46Z" fill="#59b67f" ${line(14)}/></g>`;
}
