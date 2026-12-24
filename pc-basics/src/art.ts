/** 絵はすべてここで描く */
const v = (box: string, body: string): string => `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

export const ICON: Record<string, string> = {
  folder: v("0 0 48 48", `<path d="M4 12a3 3 0 0 1 3-3h11l5 5h18a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#d9951c"/><path d="M4 20h40v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#ffcb52"/><path d="M4 20h40v2H4z" fill="#ffe39a"/>`),
  text: v("0 0 48 48", `<path d="M10 4h20l9 9v31H10z" fill="#fff"/><path d="M30 4l9 9h-9z" fill="#b9cbd6"/><path d="M15 19h18M15 25h18M15 31h18M15 37h11" stroke="#5a7d92" stroke-width="2.4"/>`),
  image: v("0 0 48 48", `<rect x="4" y="8" width="40" height="32" rx="2" fill="#fff"/><path d="M7 11h34v26H7z" fill="#8fd0ee"/><circle cx="33" cy="18" r="4" fill="#ffd24a"/><path d="M7 37V30l9-9 9 10 5-5 11 9v2z" fill="#3b8f63"/>`),
  notice: v("0 0 48 48", `<path d="M9 5h30v39H9z" fill="#fff"/><path d="M9 5h30v9H9z" fill="#e2502d"/><path d="M14 20h20M14 26h20M14 32h20M14 38h12" stroke="#7d8d97" stroke-width="2.4"/>`),
  trash: v("0 0 48 48", `<path d="M10 14h28l-3 29a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#e8f0f4" fill-opacity=".92"/><path d="M8 10h32v5H8zM19 5h10v5H19z" fill="#c4d3dc"/><path d="M19 21l1 18M29 21l-1 18M24 21v18" stroke="#8ba2b0" stroke-width="2.4"/>`),
  trashfull: v("0 0 48 48", `<path d="M12 13l5-9 8 5 7-5 5 9z" fill="#fff"/><path d="M17 4l3 9M32 4l-4 9" stroke="#b7c5ce" stroke-width="2"/><path d="M10 14h28l-3 29a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#e8f0f4" fill-opacity=".95"/><path d="M8 12h32v4H8z" fill="#c4d3dc"/><path d="M19 21l1 18M29 21l-1 18M24 21v18" stroke="#8ba2b0" stroke-width="2.4"/>`),
  memo: v("0 0 48 48", `<rect x="8" y="7" width="32" height="37" rx="4" fill="#2f86c4"/><path d="M12 14h24v26H12z" fill="#fff"/><path d="M16 21h16M16 27h16M16 33h10" stroke="#2f86c4" stroke-width="2.4"/><path d="M15 3v9M24 3v9M33 3v9" stroke="#1d5680" stroke-width="3" stroke-linecap="round"/>`),
  video: v("0 0 48 48", `<rect x="4" y="9" width="40" height="30" rx="5" fill="#7b3fa0"/><path d="M19 16l14 8-14 8z" fill="#fff"/>`),
  task: v("0 0 48 48", `<rect x="5" y="7" width="38" height="34" rx="4" fill="#24505f"/><path d="M9 27h7l4-12 7 19 4-7h8" fill="none" stroke="#7fe0c0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`),
  start: v("0 0 24 24", `<g fill="#7fd0ff"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></g><rect x="13" y="13" width="8" height="8" rx="2" fill="#ffc94d"/>`),
  power: v("0 0 24 24", `<path d="M7.2 6.4a7.6 7.6 0 1 0 9.6 0M12 3v9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`),
  sun: v("0 0 24 24", `<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2 2M16.7 16.7l2 2M5.3 18.7l2-2M16.7 7.3l2-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`),
  sound: v("0 0 24 24", `<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`),
  min: v("0 0 12 12", `<path d="M2 6.5h8" stroke="currentColor" stroke-width="1.3"/>`),
  max: v("0 0 12 12", `<path d="M2 2h8v8H2z" fill="none" stroke="currentColor" stroke-width="1.3"/>`),
  unmax: v("0 0 12 12", `<path d="M4 4V1.7h6.300V8H8M1.700 4H8v6.300H1.700z" fill="none" stroke="currentColor" stroke-width="1.300"/>`),
  close: v("0 0 12 12", `<path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.4"/>`),
};

const wall = (body: string): string => `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
export const WALLS: string[] = [
  // 海の見える校舎の朝
  wall(`<defs><linearGradient id="wa" x2="0" y2="1"><stop stop-color="#2b86bd"/><stop offset="1" stop-color="#a9dbe8"/></linearGradient><linearGradient id="wb" x2="0" y2="1"><stop stop-color="#2a8fae"/><stop offset="1" stop-color="#12617f"/></linearGradient></defs><path fill="url(#wa)" d="M0 0h1000v380H0z"/><circle cx="700" cy="250" r="52" fill="#fff3c4"/><path d="M0 352c120-46 230-40 330-10s200 10 300-14 250-30 370 14v60H0z" fill="#6fb3c4"/><path d="M0 375h1000v225H0z" fill="url(#wb)"/><path d="M620 398h160M650 420h100M600 446h220M670 474h80" stroke="#e9f7ee" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M0 470c150-50 330-40 470 20s260 80 530 60v50H0z" fill="#1f6b4f"/><path d="M0 520c200-40 360-10 520 30s300 40 480 20v30H0z" fill="#12503c"/>`),
  // 夜の星空
  wall(`<defs><linearGradient id="wc" x2="0" y2="1"><stop stop-color="#14204d"/><stop offset="1" stop-color="#5a4a8c"/></linearGradient></defs><path fill="url(#wc)" d="M0 0h1000v600H0z"/><g fill="#fff">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 377) % 1000}" cy="${(i * 211) % 400}" r="${1 + (i % 3) * 0.8}"/>`).join("")}</g><circle cx="720" cy="140" r="46" fill="#ffe9ae"/><circle cx="700" cy="128" r="42" fill="#26306a"/><path d="M0 470l170-120 130 90 190-170 210 180 110-70 190 110v110H0z" fill="#1b1f45"/><path d="M0 540c250-50 600-40 1000 0v60H0z" fill="#0e1230"/>`),
  // 文化祭の旗
  wall(`<path d="M0 0h1000v600H0z" fill="#f2b634"/><path d="M0 420h1000v180H0z" fill="#d98a1f"/><path d="M-20 60q260 130 520 40t520 20" fill="none" stroke="#7a3b12" stroke-width="5"/><g>${Array.from({ length: 11 }, (_, i) => { const x = 20 + i * 92, y = 92 + [0, 20, 26, 22, 14, 2, -4, -4, 2, 10, 16][i]!; return `<path d="M${x} ${y}h58l-29 66z" fill="${["#d9412b", "#fff", "#1f7f8c"][i % 3]}"/>`; }).join("")}</g><path d="M560 420V270h300v150z" fill="#fff6df"/><path d="M530 280l180-90 180 90z" fill="#d9412b"/><path d="M600 420v-90h90v90zM740 320h80v50h-80z" fill="#7a3b12"/>`),
];

export const PICT: Record<string, string> = {
  poster: v("0 0 420 300", `<path d="M0 0h420v300H0z" fill="#123f63"/><g fill="#ffd24a"><circle cx="70" cy="60" r="6"/><circle cx="340" cy="46" r="8"/><circle cx="380" cy="120" r="5"/><circle cx="38" cy="140" r="4"/></g><path d="M0 235q210-70 420 0v65H0z" fill="#e2502d"/><path d="M120 235V150h180v85z" fill="#fff6df"/><path d="M104 156l106-52 106 52z" fill="#f2b634"/><path d="M190 235v-46h40v46z" fill="#123f63"/><text x="210" y="70" text-anchor="middle" font-size="42" font-weight="700" fill="#fff">文化祭</text><text x="210" y="278" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">11月3日　9時開場</text>`),
  photo: v("0 0 420 300", `<path d="M0 0h420v300H0z" fill="#8c8f94"/><ellipse cx="180" cy="150" rx="190" ry="110" fill="#a9a39a"/><ellipse cx="260" cy="180" rx="140" ry="90" fill="#c2aa93"/><ellipse cx="320" cy="80" rx="90" ry="60" fill="#777c85"/>`),
};

/** 手元の図：どのボタンを押すか */
export function mouse(kind: string): string {
  const left = ["click", "double", "drag"].includes(kind), hot = "#e2502d", off = "#fff";
  return v("0 0 120 132", `<g class="m-${kind}"><path d="M60 6V-4" stroke="#33444d" stroke-width="4"/><rect x="24" y="8" width="72" height="112" rx="36" fill="#fff" stroke="#33444d" stroke-width="4"/><path d="M58 10v46H26V44a34 34 0 0 1 32-34z" fill="${left ? hot : off}" class="${left ? "press" : ""}"/><path d="M62 10v46h32V44a34 34 0 0 0-32-34z" fill="${kind === "right" ? hot : off}" class="${kind === "right" ? "press" : ""}"/><path d="M25 57h70M60 10v47" stroke="#33444d" stroke-width="4"/><rect x="52" y="22" width="16" height="26" rx="8" fill="${kind === "wheel" ? hot : "#cfd9de"}" stroke="#33444d" stroke-width="4" class="${kind === "wheel" ? "press" : ""}"/>${kind === "drag" ? `<path d="M36 88h46M70 76l13 12-13 12" fill="none" stroke="${hot}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}${kind === "wheel" ? `<path d="M60 70v34M48 92l12 13 12-13" fill="none" stroke="${hot}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}${kind === "double" ? `<text x="60" y="98" text-anchor="middle" font-size="30" font-weight="700" fill="${hot}">×2</text>` : ""}</g>`);
}
