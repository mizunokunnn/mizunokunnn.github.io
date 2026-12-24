/** 問題の図。スマホでも読めるように、横幅420を基準に大きめの字で描く */
const INK = "#3a2b3c";
const T = (x: number, y: number, t: string | number, more = ""): string => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" fill="${INK}" ${more}>${t}</text>`;
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const wrap = (w: number, t: number, body: string): string => `<svg viewBox="0 0 ${w} ${t}" style="max-width:${Math.round(w * 1.35)}px">${body}</svg>`;

export const mapFig = wrap(420, 236, `<rect x="50" y="34" width="290" height="180" rx="4" fill="#dff0c8" ${S}/>
  <path d="M50 150 Q130 120 190 160 T340 140 V196 Q340 214 322 214 H52Z" fill="#a9d6f5"/><path d="M96 36 V212 M50 88 H340 M236 36 V212" fill="none" stroke="#fff" stroke-width="13"/><path d="M236 40 L300 212" stroke="#ffd23f" stroke-width="10"/>
  <rect x="116" y="100" width="54" height="34" fill="#f3a7a0" ${S}/><path d="M110 100 L143 76 L176 100Z" fill="#ef6a5b" ${S}/><circle cx="286" cy="62" r="15" fill="#8bc98f" ${S}/><circle cx="312" cy="68" r="11" fill="#8bc98f" ${S}/>
  <path d="M236 64 c-16 0 -20 18 0 40 c20 -22 16 -40 0 -40Z" fill="#ef6a5b" ${S}/><rect x="50" y="34" width="290" height="180" rx="4" fill="none" ${S}/>
  <path d="M50 18 H340 M50 11 V25 M340 11 V25 M358 34 V214 M351 34 H365 M351 214 H365" fill="none" ${S}/><rect x="146" y="6" width="98" height="24" fill="#fff"/>${T(195, 24, "1200画素")}<rect x="348" y="106" width="68" height="34" fill="#fff"/>${T(384, 129, "800画素")}`);

const amp = (i: number): number => Math.round((Math.sin(i * .62) * 2.6 + Math.sin(i * 1.35 + 1) * 1.1));
export const wave = wrap(420, 196, `${[-3, -2, -1, 0, 1, 2, 3].map((v) => `<path d="M44 ${88 - v * 22} H410" stroke="#e3dbe4" stroke-width="2"/>`).join("")}
  ${Array.from({ length: 17 }, (_, i) => `<rect x="${50 + i * 21}" y="${Math.min(88, 88 - amp(i) * 22)}" width="15" height="${Math.max(2, Math.abs(amp(i)) * 22)}" fill="#bfe3d2"/><circle cx="${57.5 + i * 21}" cy="${88 - amp(i) * 22}" r="4.500" fill="#1d7a4c"/>`).join("")}
  <path d="${Array.from({ length: 169 }, (_, k) => { const i = k / 10 - .3; return `${k ? "L" : "M"}${(57.5 + i * 21).toFixed(1)} ${(88 - (Math.sin(i * .62) * 2.6 + Math.sin(i * 1.35 + 1) * 1.1) * 22).toFixed(1)}`; }).join("")}" fill="none" stroke="#ef6a5b" stroke-width="3.500"/>
  <path d="M44 6 V172 H412" fill="none" ${S}/>${T(232, 192, "時間（同じ間隔で読み取る＝標本化）")}<text transform="translate(26 92) rotate(-90)" text-anchor="middle" font-size="15" fill="${INK}">段階（量子化）</text>`);

export const board = (rows: string[]): string => wrap(420, 222, `<rect x="4" y="4" width="412" height="214" rx="16" fill="#3b3350" ${S}/>${rows.map((r, y) => [...r].map((c, x) => `<circle cx="${22 + x * 25}" cy="${23 + y * 25}" r="9.500" fill="${c === "1" ? "#ffd23f" : "#5a5074"}"/>`).join("")).join("")}`);

const pc = (x: number, y: number, c = "#a9d1f5"): string => `<rect x="${x - 21}" y="${y - 17}" width="42" height="28" rx="4" fill="${c}" ${S}/><path d="M${x - 12} ${y + 19} H${x + 12} M${x} ${y + 12} V${y + 18}" ${S}/>`;
const server = (x: number, y: number, c: string): string => [0, 1, 2].map((i) => `<rect x="${x - 24}" y="${y - 27 + i * 18}" width="48" height="18" rx="3" fill="${c}" ${S}/><circle cx="${x + 14}" cy="${y - 18 + i * 18}" r="2.500" fill="${INK}"/>`).join("");
const router = (x: number, y: number): string => `<rect x="${x - 34}" y="${y - 14}" width="68" height="30" rx="8" fill="#ffd23f" ${S}/><circle cx="${x - 18}" cy="${y + 1}" r="3" fill="${INK}"/><circle cx="${x - 6}" cy="${y + 1}" r="3" fill="${INK}"/><path d="M${x + 6} ${y + 1} H${x + 22}" ${S}/>`;
const cloud = (x: number, y: number): string => `<path transform="translate(${x} ${y})" d="M-46 24 a20 20 0 0 1 -2 -40 a28 28 0 0 1 50 -14 a22 22 0 0 1 40 14 a20 20 0 0 1 4 40Z" fill="#e4f2fb" ${S}/>`;

export const home = wrap(420, 262, `<rect x="4" y="4" width="250" height="254" rx="16" fill="#fff6dc" stroke="#d9c9a0" stroke-width="3" stroke-dasharray="3 8"/><text x="18" y="28" font-size="15" fill="${INK}">家の中（LAN）</text>
  <path d="M70 92 L122 130 M66 196 L122 152" fill="none" stroke="#2170ae" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M160 142 H196 M224 142 H290 M336 118 L362 82 M336 158 L362 190" fill="none" ${S}/>
  <rect x="34" y="60" width="30" height="50" rx="6" fill="#a9d1f5" ${S}/><path d="M45 102 H53" ${S}/>${T(66, 52, "スマートフォン")}
  <path d="M32 186 V170 H66 V186" fill="#fff" ${S}/><rect x="24" y="186" width="50" height="26" rx="5" fill="#d8cdea" ${S}/>${T(50, 234, "プリンタ")}
  <path d="M130 128 V110 M154 128 V110" ${S}/><rect x="122" y="128" width="40" height="26" rx="7" fill="#8bd8a0" ${S}/>${T(142, 176, "アクセス")}${T(142, 194, "ポイント")}
  <g transform="translate(212 142) scale(.72)">${router(0, 0)}</g>${T(212, 126, "ルータ")}
  ${cloud(314, 142)}${T(312, 138, "インター")}${T(312, 156, "ネット")}
  ${server(386, 60, "#ffe08a")}${T(376, 24, "DNSサーバ")}${server(386, 206, "#f3b6ae")}${T(376, 255, "Webサーバ")}`);

const room = (x: number, name: string, ip: string, c: string): string => `<rect x="${x - 64}" y="112" width="128" height="142" rx="12" fill="${c}"/>${pc(x - 28, 142)}${pc(x + 28, 142)}${T(x, 190, name, 'font-weight="800"')}${T(x, 214, ip)}${T(x, 234, "/26")}`;
export const school = wrap(420, 262, `<path d="M210 44 V80 M70 112 V80 H350 V112 M210 80 V112" fill="none" ${S}/>${router(210, 34)}${T(284, 40, "ルータ")}${room(70, "PC教室", "192.168.10.0", "#dff0fb")}${room(210, "図書室", "192.168.10.64", "#e3f6e0")}${room(350, "職員室", "（問2で考える）", "#fde9dc")}`);

const pk = (x: number, n: number, lost = false): string => `<g ${lost ? 'opacity=".55"' : ""}><rect x="${x - 26}" y="66" width="52" height="38" rx="6" fill="${lost ? "#fff" : "#fff3c4"}" ${S} ${lost ? 'stroke-dasharray="5 7"' : ""}/><path d="M${x - 10} 66 V104" ${S} ${lost ? 'stroke-dasharray="5 7"' : ""}/>${T(x + 8, 91, n, 'font-weight="800"')}</g>`;
export const packets = wrap(420, 168, `<path d="M58 126 H354 M342 117 L356 126 L342 135" fill="none" ${S}/>${pc(28, 122, "#ffd23f")}${pc(390, 122, "#8bd8a0")}${T(36, 160, "ソラの学校")}${T(384, 160, "姉妹校")}
  ${pk(92, 5)}${pk(150, 4)}${pk(208, 3, true)}${pk(266, 2)}${pk(324, 1)}<path d="M194 72 L222 98 M222 72 L194 98" stroke="#d8483b" stroke-width="6" stroke-linecap="round"/><text x="208" y="40" text-anchor="middle" font-size="15" fill="#b9352b" font-weight="800">とちゅうで失われた</text><path d="M208 46 V58" stroke="#b9352b" stroke-width="3"/>`);

const whisk = (v: number[], X: (n: number) => number, y: number, c: string): string => { const [a, q1, m, q3, z] = v.map(X); return `<path d="M${a} ${y} H${q1} M${q3} ${y} H${z} M${a} ${y - 10} V${y + 10} M${z} ${y - 10} V${y + 10}" ${S}/><rect x="${q1}" y="${y - 17}" width="${q3 - q1}" height="34" fill="${c}" ${S}/><path d="M${m} ${y - 17} V${y + 17}" stroke="${INK}" stroke-width="5"/>`; };
export const box1 = (v: number[]): string => { const X = (n: number): number => 20 + n * 38; return wrap(420, 88, `${Array.from({ length: 11 }, (_, i) => `<path d="M${X(i)} 6 V62" stroke="#e3dbe4" stroke-width="2"/>${T(X(i), 82, i)}`).join("")}${whisk(v, X, 34, "#cdb8ee")}`); };
export const box2 = ((): string => { const X = (n: number): number => 30 + n * 1.2; return wrap(420, 216, `${[0, 50, 100, 150, 200, 250, 300].map((n) => `<path d="M${X(n)} 14 V180" stroke="#e3dbe4" stroke-width="2"/>${T(X(n), 200, n)}`).join("")}<g text-anchor="start"><text x="34" y="26" font-size="15" fill="${INK}">睡眠7時間以上</text><text x="34" y="108" font-size="15" fill="${INK}">睡眠7時間未満</text></g>${whisk([20, 60, 90, 120, 200], X, 56, "#bfe3d2")}${whisk([40, 100, 150, 180, 300], X, 138, "#f6c3bb")}`); })();

export const plot = (pts: [number, number][]): string => { const X = (n: number): number => 52 + (n - 18) * 19.5, Y = (n: number): number => 216 - n * 2; return wrap(420, 266, `${[0, 20, 40, 60, 80, 100].map((n) => `<path d="M${X(18)} ${Y(n)} H406" stroke="#e3dbe4" stroke-width="2"/><text x="44" y="${Y(n) + 5}" text-anchor="end" font-size="15" fill="${INK}">${n}</text>`).join("")}${[20, 25, 30, 35].map((n) => `<path d="M${X(n)} ${Y(0)} v6" ${S}/>${T(X(n), 238, n)}`).join("")}<path d="M52 12 V216 H408" fill="none" ${S}/><path d="M${X(19)} ${Y(26)} L${X(36)} ${Y(94)}" stroke="#2170ae" stroke-width="3.500"/>${pts.map(([x, y], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="6.500" fill="${i === 12 ? "#d8483b" : "#ffb03a"}" stroke="${INK}" stroke-width="2.500"/>`).join("")}${T(230, 260, "最高気温（℃）")}<text x="60" y="22" font-size="15" fill="${INK}">本数（本）</text>`); };
