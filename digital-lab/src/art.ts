/** 港の夕方。左はなめらかな元の景色、右へ行くほど画素に変わる */
const px = (x: number, y: number, c: string, s = 50): string => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}"/>`;
function pixels(): string {
  const sky = ["#ff9a6c", "#ffab72", "#ffbb79", "#ffca82"], out: string[] = [];
  for (let y = 0; y < 600; y += 50) for (let x = 900; x < 1600; x += 50) if ((x * 7 + y * 13) % 1100 < (x - 850) * 1.5) out.push(px(x, y, sky[(x / 50 * 3 + y / 50 * 5) % 4]));
  for (let y = 600; y < 900; y += 50) for (let x = 900; x < 1600; x += 50) if ((x * 7 + y * 13) % 1100 < (x - 850) * 1.5) out.push(px(x, y, ["#2c8fb0", "#3aa0bd", "#2580a4"][(x / 50 + y / 50 * 2) % 3]));
  for (let y = -4; y < 4; y++) for (let x = 0; x < 4; x++) if (Math.hypot(x + .5, y + .5) < 4) out.push(px(800 + x * 50, 500 + y * 50 - 50, "#ffe98f"));
  return out.join("");
}
export const SCENE = `<rect width="1600" height="900" fill="#ffb277"/><path d="M0 0 H1600 V240 H0Z" fill="#ff9a6c"/><circle cx="800" cy="450" r="200" fill="#ffe98f"/>
  <path d="M0 600 H1600 V900 H0Z" fill="#2c8fb0"/><path d="M610 650 H990 M680 710 H920 M740 770 H860" stroke="#ffe98f" stroke-width="16" stroke-linecap="round"/>
  <path d="M0 600 Q160 440 420 600Z" fill="#3d6a5d"/><path d="M130 520 L150 260 H210 L230 520Z" fill="#fff"/><path d="M143 340 H217 L223 400 H138Z M133 460 H227 L230 520 H130Z M140 260 L180 206 L220 260Z" fill="#e2584a"/><rect x="158" y="272" width="44" height="40" fill="#ffd23f"/>
  <path d="M0 230 Q60 190 120 230 T260 224" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".5"/>${pixels()}
  ${[[1200, 200], [1250, 200], [1250, 150], [1300, 150], [1300, 200], [1350, 200]].map(([x, y]) => px(x, y, "#fff")).join("")}
  ${[[1250, 550], [1300, 550], [1350, 550], [1400, 550], [1300, 600], [1350, 600]].map(([x, y]) => px(x, y, "#8f3f3a")).join("")}${[[1300, 500], [1300, 450], [1300, 400], [1350, 500], [1350, 450], [1400, 500]].map(([x, y]) => px(x, y, "#fff")).join("")}`;
export const TAB = {
  image: '<rect x="5" y="8" width="38" height="32" rx="5" fill="#8fd3ff"/><path d="M6 36 L18 22 L27 31 L33 25 L42 34" fill="#59b67f"/><circle cx="33" cy="17" r="4" fill="#ffd23f"/>',
  sound: '<path d="M16 35 V9 L38 5 V31" /><circle cx="11" cy="36" r="6" fill="#ef6a5b"/><circle cx="33" cy="32" r="6" fill="#ef6a5b"/>',
  number: '<path d="M24 4 A15 15 0 0 1 33 31 V36 H15 V31 A15 15 0 0 1 24 4Z" fill="#ffd23f"/><path d="M17 41 H31 M20 22 L24 26 L28 22 M24 26 V35"/>',
  drill: '<path d="M7 41 L10 31 L34 7 L42 15 L18 38Z" fill="#ffc78a"/><path d="M29 12 L37 20"/>',
  result: '<rect x="8" y="6" width="32" height="37" rx="5" fill="#fff"/><path d="M15 17 L18 20 L23 14 M15 31 L18 34 L23 28 M28 17 H34 M28 31 H34"/>',
};
export const HINT = '<path d="M9 5 H39 V31 H26 L16 42 V31 H9Z" fill="#fff"/><path d="M24 11 V20 M24 25.500 V25.600" stroke-width="5"/>';
