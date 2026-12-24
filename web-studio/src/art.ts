/** 目標の上に出す絵。HTMLは部品の役割、CSSは同じ部品の見た目が変わったところ */
const tag = (x: number, y: number, t: string): string => `<rect x="${x}" y="${y}" width="${t.length * 11 + 18}" height="26" rx="6" fill="#243050"/><text x="${x + 9}" y="${y + 18.5}" font-family="monospace" font-size="17" font-weight="700" fill="#ffd049">${t}</text>`;
const FISH = '<path d="M0 0 q24 -24 50 0 q-26 24 -50 0 M46 0 l18 -15 v30Z" fill="#ff9d47"/>';
export const ART = {
  html: `<svg viewBox="0 0 400 160"><rect width="400" height="160" rx="10" fill="#cfe6f5"/><g fill="#fff"><rect x="110" y="14" width="220" height="132" rx="8"/></g>
    <g fill="#8a94a8"><rect x="126" y="26" width="120" height="12" rx="3"/><rect x="126" y="52" width="186" height="6" rx="3"/><rect x="138" y="118" width="110" height="6" rx="3"/><rect x="138" y="132" width="80" height="6" rx="3"/><circle cx="130" cy="121" r="3"/><circle cx="130" cy="135" r="3"/></g><rect x="126" y="68" width="186" height="40" rx="4" fill="#d9dee8"/>
    ${tag(58, 16, "h1")}${tag(69, 45, "p")}${tag(47, 76, "img")}${tag(58, 113, "ul")}</svg>`,
  css: `<svg viewBox="0 0 400 160"><rect width="400" height="160" rx="10" fill="#cfe6f5"/>
    <rect x="20" y="24" width="150" height="112" rx="8" fill="#fff"/><g fill="#8a94a8"><rect x="26" y="30" width="80" height="9" rx="3"/><rect x="26" y="44" width="136" height="5" rx="2"/><rect x="26" y="92" width="80" height="5" rx="2"/><rect x="26" y="101" width="60" height="5" rx="2"/></g><rect x="26" y="54" width="100" height="32" fill="#d9dee8"/>
    <path d="M184 80h28M202 69l11 11-11 11" fill="none" stroke="#243050" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="228" y="14" width="154" height="132" rx="8" fill="#eef6fa"/><rect x="242" y="26" width="92" height="13" rx="3" fill="#14506f"/><rect x="242" y="47" width="126" height="5" rx="2" fill="#5d7688"/><rect x="242" y="60" width="126" height="42" rx="8" fill="#1f6f9f"/><g transform="translate(276 81)">${FISH}</g><rect x="242" y="113" width="70" height="8" rx="3" fill="#14506f"/><rect x="242" y="124" width="126" height="3" fill="#ff9d47"/><rect x="242" y="134" width="96" height="5" rx="2" fill="#5d7688"/></svg>`,
};
