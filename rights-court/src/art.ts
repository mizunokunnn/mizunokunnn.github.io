import { cheeks, face, line, INK, type Mood } from "../../pc-adventure/src/chars.ts";

/** 案内役のコヅチさん。裁判所の木づち */
export function koduchi(mood: Mood = "normal"): string {
  return `<path d="M112 250 v58 h-20 q-10 12 0 16 h42 v-72Z M188 250 v56 h20 q10 12 0 18 h-42 v-72Z" fill="#3f3358" ${line()}/>
    <path d="M62 190 Q22 196 12 226 Q20 246 40 236 L74 216Z" fill="#5b4a86" ${line()}/><path d="M236 188 Q268 178 276 146 Q290 134 298 150 Q300 192 244 220Z" fill="#5b4a86" ${line()}/>
    <path d="M92 170 H208 L232 268 Q150 288 68 268Z" fill="#5b4a86" ${line(8)}/><path d="M124 176 L150 214 L176 176Z" fill="#fff" ${line(5)}/><circle cx="150" cy="236" r="9" fill="#ffd23f" ${line(4)}/>
    <path d="M128 4 h44 v34 h-44Z" fill="#e2a052" ${line()}/>
    <path d="M42 34 H258 V180 H42Z" fill="#c9793a" ${line(8)}/><path d="M20 24 h42 v166 h-42 q-10 -83 0 -166Z M238 24 h42 q10 83 0 166 h-42Z" fill="#e2a052" ${line(8)}/>
    <path d="M78 54 H220 M78 164 H138" fill="none" stroke="#e2a052" stroke-width="7" stroke-linecap="round"/>${cheeks(150, 136, 58, "#ff9f8f")}${face(mood, 150, 106, 36)}`;
}
const person = (hair: string, mood: Mood, c: string, extra = "", skin = "#ffe0c2"): string => `<path d="M60 322 Q62 214 150 208 Q238 214 240 322Z" fill="${c}" ${line(7)}/><path d="M150 44 C210 44 236 82 234 126 C232 176 196 202 150 202 C104 202 68 176 66 126 C64 82 90 44 150 44Z" fill="${skin}" ${line(7)}/>${cheeks(150, 158, 52)}${face(mood, 150, 134, 34)}${hair}${extra}`;
/** 実行委員の田中さん。めがねと、委員の腕章 */
export const tanaka = (m: Mood = "normal"): string => person(`<path d="M60 128 Q50 24 150 22 Q250 24 240 128 Q226 84 196 76 L186 92 L160 72 L136 92 L112 74 Q74 90 60 128Z" fill="#5a4636" ${line(7)}/><circle cx="116" cy="134" r="27" fill="none" ${line(5)}/><circle cx="184" cy="134" r="27" fill="none" ${line(5)}/><path d="M143 134 H157" ${line(5)}/>`, m, "#59b67f", `<path d="M66 262 L104 256 L108 288 L60 294Z" fill="#ffd23f" ${line(5)}/>`);
/** 同じクラスの高橋さん。横で結んだ髪 */
export const takahashi = (m: Mood = "normal"): string => person(`<path d="M60 130 Q48 22 150 20 Q252 22 240 130 Q222 70 150 74 Q90 72 60 130Z" fill="#b5603a" ${line(7)}/><path d="M238 78 Q292 74 284 142 Q276 168 256 158 Q262 118 232 104Z" fill="#b5603a" ${line(7)}/><circle cx="240" cy="92" r="11" fill="#62a8ff" ${line(4)}/>`, m, "#f2b84b");
/** サッカー選手の早川さん */
export const hayakawa = (m: Mood = "normal"): string => person(`<path d="M62 118 Q58 50 92 34 L98 14 L122 26 L146 8 L166 26 L194 14 L204 38 Q242 54 238 118 Q222 82 150 82 Q80 82 62 118Z" fill="#3b3146" ${line(7)}/>`, m, "#2f7fd0", `<path d="M118 212 L150 240 L182 212" fill="#fff" ${line(5)}/><path d="M134 262 H166 L148 306" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>`, "#e9b98e");
/** カフェの店員の森さん */
export const mori = (m: Mood = "normal"): string => person(`<path d="M58 136 Q42 24 150 20 Q258 24 242 136 Q234 100 206 88 Q150 100 94 88 Q66 100 58 136Z" fill="#6b4a5e" ${line(7)}/><path d="M66 74 Q150 34 234 74 L238 56 Q150 4 62 56Z" fill="#8a5a3a" ${line(6)}/>`, m, "#fff3dc", `<path d="M104 226 L112 322 H188 L196 226 Q150 246 104 226Z" fill="#8a5a3a" ${line(6)}/>`);

const pillar = (x: number): string => `<rect x="${x}" y="150" width="70" height="500" fill="#e8dcf2"/><path d="M${x + 20} 170 V640 M${x + 48} 170 V640" stroke="#cbb9de" stroke-width="7"/><rect x="${x - 16}" y="116" width="102" height="40" rx="8" fill="#fff"/><rect x="${x - 16}" y="640" width="102" height="34" rx="8" fill="#fff"/>`;
/** 法廷。題の字を重ねるので、真ん中はあけておく */
export const SCENE = `<rect width="1600" height="900" fill="#a78fca"/><path d="M0 0 H1600 V110 H0Z" fill="#7f66a8"/>${pillar(70)}${pillar(290)}${pillar(1240)}${pillar(1460)}
  <g transform="translate(800 250)" stroke="#ffe08a" stroke-width="16" stroke-linecap="round" fill="none"><path d="M0 -120 V120 M-180 -70 H180 M-70 124 H70"/><path d="M-180 -70 L-240 60 H-120Z M180 -70 L120 60 H240Z" stroke-width="9"/><path d="M-250 60 Q-180 130 -110 60Z M110 60 Q180 130 250 60Z" fill="#ffd23f" stroke="none"/></g>
  <path d="M0 670 H1600 V900 H0Z" fill="#a5623a"/><path d="M0 670 H1600 V700 H0Z" fill="#c9793a"/><path d="M120 740 H620 V900 H120Z M980 740 H1480 V900 H980Z" fill="#c9793a"/><path d="M100 716 H640 V748 H100Z M960 716 H1500 V748 H960Z" fill="#e2a052"/>`;

export const TAB: Record<string, string> = {
  map: '<path d="M24 5 A13 13 0 0 1 31 29 V34 H17 V29 A13 13 0 0 1 24 5Z" fill="#ffd23f"/><path d="M18 40 H30 M21 45 H27"/>',
  song: '<path d="M18 36 V11 L38 7 V32"/><ellipse cx="13" cy="36" rx="6" ry="5" fill="#ef6a5b"/><ellipse cx="33" cy="32" rx="6" ry="5" fill="#ef6a5b"/>',
  quote: '<rect x="7" y="4" width="34" height="40" rx="4" fill="#fff"/><path d="M14 13 H20 V20 Q20 24 15 25 M26 13 H32 V20 Q32 24 27 25 M14 34 H33"/>',
  use: '<rect x="6" y="6" width="36" height="36" rx="8" fill="#8bd8a0"/><path d="M14 24 L21 31 L34 16" stroke-width="5"/>',
  person: '<circle cx="24" cy="15" r="9" fill="#ffe0c2"/><path d="M7 43 Q8 27 24 27 Q40 27 41 43Z" fill="#62a8ff"/>',
  court: '<path d="M8 14 L22 4 L32 18 L18 28Z" fill="#e2a052"/><path d="M26 23 L42 40" stroke-width="6"/><path d="M5 43 H24"/>',
  end: '<path d="M9 4 H32 L40 12 V44 H9Z" fill="#fff"/><path d="M16 17 H32 M16 25 H32 M16 33 H25"/>',
};

const pin = (x: number, y: number, n: number): string => `<g class="pin" data-pin="${n - 1}"><circle cx="${x}" cy="${y}" r="21" fill="#fff" stroke="${INK}" stroke-width="5"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="23" font-weight="800" fill="${INK}">${n}</text></g>`;
/** ゲーム機「クルリコ」 */
export const DEVICE = `<svg viewBox="0 0 560 440"><path d="M174 330 L120 418 H440 L386 330Z" fill="#8f9bb0" ${line(7)}/><path d="M212 372 H348" ${line(6)}/>
  <path d="M280 28 C430 28 520 110 516 206 C512 300 410 352 280 352 C150 352 48 300 44 206 C40 110 130 28 280 28Z" fill="#ff9f8f" ${line(9)}/><path d="M280 36 V66 M150 66 L166 92 M410 66 L394 92 M74 134 L104 146 M486 134 L456 146" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <rect x="150" y="88" width="260" height="176" rx="18" fill="#bfe8f7" ${line(7)}/><path d="M153 226 Q220 190 280 222 T407 214 V246 Q407 261 392 261 H168 Q153 261 153 246Z" fill="#59b67f"/>
  <g transform="translate(228 128) scale(.36)"><path d="M150 30 C230 30 262 90 256 170 C250 250 210 280 150 280 C90 280 50 250 44 170 C38 90 70 30 150 30Z" fill="#ffd23f" ${line(14)}/>${face("happy", 150, 150, 44, 1.3)}</g>
  <path d="M340 156 V122 L372 116 V150" fill="none" ${line(5)}/><ellipse cx="333" cy="156" rx="9" ry="7" fill="${INK}"/><ellipse cx="365" cy="150" rx="9" ry="7" fill="${INK}"/>
  <path d="M100 160 V208 M76 184 H124" ${line(16)}/><circle cx="450" cy="166" r="15" fill="#ffd23f" ${line(5)}/><circle cx="470" cy="208" r="15" fill="#62a8ff" ${line(5)}/>
  <text x="280" y="318" text-anchor="middle" font-size="38" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">クルリコ</text>
  <rect x="86" y="252" width="64" height="34" rx="6" fill="#8bd8a0" ${line(5)}/><path d="M150 262 h9 v14 h-9 M108 260 L100 270 H116 L108 280" fill="none" ${line(4)}/>
  ${pin(86, 306, 1)}${pin(440, 392, 2)}${pin(472, 72, 3)}${pin(400, 306, 4)}${pin(394, 100, 5)}${pin(176, 114, 6)}</svg>`;

/** 事件の絵。左が原告、右が被告に関わる場面 */
export const whale = (c: string, sign: boolean): string => `<path d="M30 96 Q40 34 118 34 Q196 36 206 96 Q222 92 226 66 Q208 58 206 38 Q226 40 234 54 Q242 38 262 38 Q260 60 242 68 Q242 124 190 134 H84 Q34 132 30 96Z" fill="${c}" ${line(5)}/><path d="M34 104 Q90 122 150 134 H84 Q42 132 34 104Z" fill="#fff"/><circle cx="78" cy="82" r="7" fill="${INK}"/><path d="M112 26 Q104 6 88 10 M112 26 Q118 4 136 10" fill="none" stroke="#62a8ff" stroke-width="7" stroke-linecap="round"/>${sign ? `<path d="M206 160 q10 -14 16 0 t16 0 t18 -6" fill="none" ${line(4)}/>` : ""}`;
const phone = (x: number, body: string): string => `<g transform="translate(${x} 14)"><rect width="190" height="252" rx="22" fill="#4a5a7a" ${line(6)}/><rect x="13" y="20" width="164" height="210" rx="8" fill="#fff"/>${body}</g>`;
export const PICT: Record<string, string> = {
  poster: `<svg viewBox="0 0 620 280"><rect width="620" height="280" rx="18" fill="#d9eef8"/>${phone(40, `<g transform="translate(20 40) scale(.55)">${whale("#62a8ff", true)}</g><path d="M26 152 H150 M26 172 H120" stroke="#ddd3dd" stroke-width="10" stroke-linecap="round"/><path d="M34 206 q-12 -14 0 -16 q6 0 6 6 q2 -6 8 -6 q10 4 -4 18Z" fill="#ef6a5b"/>`)}<path d="M262 140 H330 M308 118 L332 140 L308 162" fill="none" ${line(9)}/><g transform="translate(368 14)"><rect width="210" height="252" rx="6" fill="#ffe9a6" ${line(6)}/><text x="105" y="52" text-anchor="middle" font-size="31" font-weight="800" fill="${INK}">みなと文化祭</text><g transform="translate(14 78) scale(.68)">${whale("#ef6a5b", false)}</g><text x="105" y="226" text-anchor="middle" font-size="21" font-weight="800" fill="${INK}">11月3日 だれでも</text></g></svg>`,
  photo: `<svg viewBox="0 0 620 280"><rect width="620" height="280" rx="18" fill="#d9f0de"/><path d="M0 214 Q310 176 620 214 V262 Q620 280 602 280 H18 Q0 280 0 262Z" fill="#e2a86a"/><path d="M0 238 Q310 200 620 238" fill="none" stroke="#fff" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 92} 20 l64 0 l-32 40Z" fill="${["#ef6a5b", "#ffd23f", "#62a8ff"][i % 3]}"/>`).join("")}<path d="M0 20 H620" stroke="${INK}" stroke-width="4"/>@@`,
  cafe: `<svg viewBox="0 0 620 280"><rect width="620" height="280" rx="18" fill="#f4e2cc"/><path d="M0 206 H620 V262 Q620 280 602 280 H18 Q0 280 0 262Z" fill="#a5623a"/><path d="M60 190 h66 v-46 h-66Z M126 152 q28 0 0 30" fill="#fff" ${line(6)}/><path d="M80 130 q-10 -14 0 -26 M104 130 q-10 -14 0 -26" fill="none" stroke="#a79ba9" stroke-width="6" stroke-linecap="round"/><g transform="translate(180 26) rotate(-3)"><rect width="230" height="200" rx="8" fill="#fff" ${line(6)}/><text x="115" y="38" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">あしたの予約</text><path d="M16 54 H214" ${line(3)}/><text x="18" y="88" font-size="19" fill="${INK}">11時　山本さま</text><rect x="10" y="102" width="210" height="58" rx="8" fill="#ffd1c9"/><text x="18" y="126" font-size="19" font-weight="800" fill="${INK}">14時　早川さま</text><text x="18" y="150" font-size="19" fill="${INK}">電話 000-●●●●</text><text x="18" y="186" font-size="19" fill="${INK}">16時　小林さま</text></g><g transform="translate(446 60) rotate(8)"><rect width="104" height="176" rx="14" fill="#4a5a7a" ${line(6)}/><rect x="10" y="16" width="84" height="142" rx="5" fill="#bfe8f7"/><circle cx="52" cy="88" r="24" fill="none" stroke="#fff" stroke-width="7"/><path d="M20 30 h16 M20 30 v16 M84 30 h-16 M84 30 v16 M20 146 h16 M20 146 v-16 M84 146 h-16 M84 146 v-16" stroke="#ef6a5b" stroke-width="5"/></g></svg>`,
};

/** 投稿の写真。data-clue の所は、押してかくせる */
export const POST = (off: Set<string>, girl: string): string => {
  const g = (id: string, body: string, cover: string): string => `<g data-clue="${id}" class="clue${off.has(id) ? " off" : ""}">${off.has(id) ? cover : body}</g>`;
  const blur = (x: number, y: number, w: number, t: number): string => `<rect x="${x}" y="${y}" width="${w}" height="${t}" rx="8" fill="#b9b0c2"/><path d="M${x + 6} ${y + t / 3} H${x + w - 6} M${x + 6} ${y + t * 2 / 3} H${x + w - 6}" stroke="#d5cedb" stroke-width="${t / 7}" stroke-dasharray="10 7"/>`;
  return `<svg viewBox="0 0 640 420"><g data-clue="sky" class="clue"><rect width="640" height="420" fill="#ffb27a"/><path d="M0 0 H640 V110 Q320 160 0 100Z" fill="#8f7fc4"/><path d="M0 96 Q320 160 640 106 V170 Q320 210 0 160Z" fill="#e88fa0"/><circle cx="470" cy="236" r="54" fill="#ffe08a"/></g>
    <path d="M0 300 L60 260 H130 V300 M150 300 V230 H230 V300 M520 300 V250 H620 V300" fill="#6b5a8a"/><path d="M0 296 H640 V420 H0Z" fill="#8f8299"/><path d="M0 330 H640" stroke="#ffd23f" stroke-width="10" stroke-dasharray="28 10"/>
    <path d="M56 172 V330 M236 172 V330" ${line(8)}/>${g("station", `<rect x="34" y="92" width="224" height="82" rx="8" fill="#fff" ${line(6)}/><path d="M37 148 H255" stroke="#59b67f" stroke-width="14"/><text x="146" y="134" text-anchor="middle" font-size="34" font-weight="800" fill="${INK}">みなと南</text>`, blur(34, 92, 224, 82))}
    ${g("face", `<g transform="translate(500 190) scale(.42)">${person(`<path d="M62 118 Q60 26 150 26 Q240 26 238 118 Q200 76 150 78 Q96 76 62 118Z" fill="#7a5038" ${line(9)}/>`, "normal", "#a9b5d3")}</g>`, `<g transform="translate(500 190) scale(.42)">${person("", "normal", "#a9b5d3")}</g>${blur(520, 200, 88, 82)}`)}
    <g transform="translate(270 96) scale(.98)">${girl}</g>
    ${g("school", `<path d="M446 296 l20 7 v14 q0 14 -20 22 q-20 -8 -20 -22 v-14Z" fill="#ffd23f" ${line(4)}/><text x="446" y="325" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}">南</text>`, blur(424, 294, 44, 44))}
    <path d="M300 330 h74 v66 h-74Z M316 330 q0 -26 21 -26 t21 26" fill="#c9793a" ${line(6)}/>${g("name", `<rect x="266" y="350" width="112" height="34" rx="6" fill="#fff" ${line(4)}/><text x="322" y="374" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}">情報 花子</text>`, blur(266, 350, 112, 34))}</svg>`;
};
