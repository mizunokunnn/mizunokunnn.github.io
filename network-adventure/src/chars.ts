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

/** ルーさん：家と外の境目に立つルーター。礼儀正しい執事。色ちがいの親せきが各地にいる */
export function rou(mood: Mood = "normal", c = "#f4f7fa", d = "#c6d2de"): string {
  return `${shoes("#3d4759")}<path d="M96 116 L66 34 M204 116 L234 34" ${line(17)}/><path d="M96 116 L66 34 M204 116 L234 34" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
  <circle cx="64" cy="28" r="13" fill="#ff7a66" ${line()}/><circle cx="236" cy="28" r="13" fill="#ff7a66" ${line()}/>
  <rect x="46" y="104" width="208" height="184" rx="38" fill="${c}" ${line(7)}/><path d="M218 108 Q250 112 250 146 V248 Q250 284 214 284 H168 Q226 214 218 108Z" fill="${d}"/>
  ${cheeks(150, 194, 62)}${face(mood, 150, 166, 36)}
  <path d="M150 188 q-20 -14 -36 6 q18 8 36 -2 q18 10 36 2 q-16 -20 -36 -6Z" fill="${INK}"/>
  <path d="M150 252 l-32 -14 v32Z M150 252 l32 -14 v32Z" fill="#e5533d" ${line(5)}/><circle cx="150" cy="253" r="8" fill="#ffd23f" ${line(4)}/>
  <g class="link"><circle cx="84" cy="262" r="8" fill="#5fce7e" ${line(4)}/><circle cx="216" cy="262" r="8" fill="#5fce7e" ${line(4)}/></g>
  <g class="arm"><path d="M50 210 Q18 224 22 250 Q34 262 46 250 Q50 238 64 234Z" fill="${c}" ${line()}/></g><path d="M250 210 Q282 224 278 250 Q266 262 254 250 Q250 238 236 234Z" fill="${d}" ${line()}/>`;
}

/** フクロ先生：名前と番号を全部知っている、案内所（DNS）のフクロウ */
export function fukuro(mood: Mood = "normal"): string {
  return `<path d="M120 300 v20 M180 300 v20" ${line(13)}/><path d="M80 84 L68 34 L122 62 Q150 54 178 62 L232 34 L220 84 Q246 126 240 196 Q232 304 150 304 Q68 304 60 196 Q54 126 80 84Z" fill="#a9764a" ${line(7)}/>
  <path d="M220 84 Q246 126 240 196 Q232 300 162 303 Q220 236 204 78 L232 34Z" fill="#875a36"/><path d="M150 216 Q200 216 196 254 Q186 292 150 294 Q114 292 104 254 Q100 216 150 216Z" fill="#f1d9ae"/>
  <path d="M122 240 l10 10 10 -10 M158 240 l10 10 10 -10 M140 264 l10 10 10 -10" fill="none" ${line(4)}/>
  <circle cx="110" cy="142" r="46" fill="#fff3d3" ${line(6)}/><circle cx="190" cy="142" r="46" fill="#fff3d3" ${line(6)}/>
  <g transform="translate(0 0)">${face(mood, 150, 138, 38).split('<path d="M135')[0]}</g><path d="M136 168 h28 l-14 24Z" fill="#ffb703" ${line(5)}/>
  <path d="M66 206 Q34 240 60 276 Q84 272 84 230Z M234 206 Q266 240 240 276 Q216 272 216 230Z" fill="#875a36" ${line()}/>
  <path d="M92 264 L150 274 L208 264 V308 L150 318 L92 308Z" fill="#5b7fd0" ${line()}/><path d="M150 274 V318" ${line(5)}/>`;
}

/** タコ局長：海の底の電報局長。8本の手で、荷物の番号を数える */
export function tako(mood: Mood = "normal"): string {
  const leg = (x: number, b: number): string => `<path d="M${x} 226 Q${x + b * 0.4} 268 ${x + b} 286 Q${x + b * 1.4} 300 ${x + b * 1.2} 318" fill="none" ${line(35)}/><path d="M${x} 222 Q${x + b * 0.4} 268 ${x + b} 286 Q${x + b * 1.4} 300 ${x + b * 1.2} 318" fill="none" stroke="#f0705c" stroke-width="22" stroke-linecap="round"/>`;
  return `${leg(96, -46)}${leg(204, 46)}${leg(120, -24)}${leg(180, 24)}${leg(150, 0)}
  <path d="M150 62 C222 62 252 112 244 164 C240 196 220 214 224 240 H76 C80 214 60 196 56 164 C48 112 78 62 150 62Z" fill="#f0705c" ${line(7)}/><path d="M206 78 C240 98 250 132 244 164 C240 196 220 214 224 236 H176 C214 180 222 128 206 78Z" fill="#cf4f41"/>
  <path d="M78 236 h144" stroke="#f0705c" stroke-width="12"/>
  <path d="M84 82 Q86 58 108 52 L104 26 Q150 8 196 26 L192 52 Q214 58 216 82 Q150 64 84 82Z" fill="#33507a" ${line(6)}/><path d="M106 50 Q150 38 194 50" fill="none" stroke="#ffd23f" stroke-width="8"/><circle cx="150" cy="32" r="8" fill="#ffd23f" ${line(4)}/>
  ${cheeks(150, 180, 60, "#ffb09c")}${face(mood, 150, 152, 36)}
  <circle cx="98" cy="262" r="6" fill="#ffd0c4"/><circle cx="202" cy="262" r="6" fill="#ffd0c4"/><circle cx="150" cy="276" r="6" fill="#ffd0c4"/>`;
}

/** ノゾキン：人の荷物をのぞきたがる海賊。根は小心者 */
export function nozokin(mood: Mood = "normal"): string {
  return `${shoes("#5b4038")}<path d="M74 170 Q56 252 66 292 L92 278 L120 294 L150 278 L180 294 L208 278 L234 292 Q244 252 226 170Z" fill="#7a3b56" ${line(7)}/><path d="M206 176 L226 170 Q244 252 234 292 L208 278 L186 290 Q214 230 206 176Z" fill="#5c2941"/>
  <ellipse cx="150" cy="142" rx="86" ry="74" fill="#c8e6a0" ${line(7)}/><path d="M214 92 Q250 142 214 190 Q190 214 160 215 Q214 168 214 92Z" fill="#a4c97a"/>
  ${cheeks(150, 172, 56)}${face(mood, 150, 148, 34, 0.95)}
  <path d="M94 128 h44 q2 34 -22 36 q-24 -2 -22 -36Z" fill="${INK}"/><path d="M68 118 L230 124" ${line(5)}/>
  <path d="M40 108 Q66 98 78 62 Q108 16 150 40 Q192 16 222 62 Q234 98 260 108 Q150 76 40 108Z" fill="#3d3550" ${line(7)}/><circle cx="150" cy="66" r="13" fill="#fff"/><path d="M134 84 l32 -8 M134 76 l32 8" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <path d="M212 216 L268 182 L282 206 L226 238Z" fill="#e5a13a" ${line()}/><path d="M262 178 L282 166 L298 196 L278 208Z" fill="#c9763a" ${line()}/><circle cx="216" cy="230" r="15" fill="#c8e6a0" ${line()}/>`;
}

/** サバ殿：サーバーの城の主。何千人ものお願いに、いっぺんに答える */
export function saba(mood: Mood = "normal"): string {
  return `<path d="M128 278 L92 326 Q124 328 150 306 Q176 328 208 326 L172 278Z" fill="#4c7fb0" ${line(7)}/>
  <path d="M150 40 C222 40 246 116 236 184 C228 246 190 290 150 296 C110 290 72 246 64 184 C54 116 78 40 150 40Z" fill="#6fa8dc" ${line(7)}/>
  <path d="M150 122 C204 122 218 150 214 192 C204 246 180 278 150 284 C120 278 96 246 86 192 C82 150 96 122 150 122Z" fill="#f3f6f8"/>
  <path d="M84 84 q12 10 8 26 M108 64 q12 10 8 28 M216 84 q-12 10 -8 26 M192 64 q12 10 8 28" fill="none" stroke="#2f5b86" stroke-width="9" stroke-linecap="round"/>
  <path d="M126 46 Q120 12 142 8 Q178 0 182 20 Q168 22 170 46 Q150 56 126 46Z" fill="${INK}" ${line(4)}/><path d="M124 44 h46" stroke="#e5533d" stroke-width="9" stroke-linecap="round"/>
  ${cheeks(150, 184, 48)}${face(mood, 150, 156, 34, 0.98)}
  <path d="M96 232 Q150 256 204 232 L188 268 Q150 286 112 268Z" fill="#e5a13a" ${line()}/><path d="M150 246 v32" ${line(5)}/>
  <path d="M66 190 Q28 196 26 226 Q48 240 78 220Z" fill="#4c7fb0" ${line()}/><path d="M234 190 Q264 196 266 214 Q252 236 222 220Z" fill="#4c7fb0" ${line()}/>
  <g class="arm"><path d="M262 216 L238 150 Q270 128 298 160Z" fill="#ffd23f" ${line()}/><path d="M262 216 L254 144 M262 216 L278 146" ${line(4)}/></g>`;
}
