// デジタ島ぐらし ゲーム本体
// 構成: 状態とセーブ → マップ → 描画 → 入力と移動 → 会話 → パネル（図鑑・ガチャなど）→ お願い → 釣り → ループ
{
// 住民データの座標は各島の中での位置。最初の地図（島が横一列）からの移動量を章ごとに足す
const CH_SHIFT = { 1: 21, 2: 22, 3: -51, 4: 0 };
// 単元ごとのデータをまとめる（用語には何章のものかを ch で付ける）
const D = {
  terms: window.CH1.terms.map(t => Object.assign({ ch: 1 }, t)).concat(window.CH2.terms.map(t => Object.assign({ ch: 2 }, t)), window.CH3.terms.map(t => Object.assign({ ch: 3 }, t)), window.CH4.terms.map(t => Object.assign({ ch: 4 }, t))),
  residents: window.CH1.residents.map(r => Object.assign({ chapter: 1, rounds: (window.CH1_MORE || {})[r.id] || [] }, r)).concat(window.CH2.residents, window.CH3.residents, window.CH4.residents)
    .map(r => r.rounds && r.rounds.length ? r : Object.assign({}, r, { rounds: (window.MORE_ROUNDS || {})[r.id] || [] }))
    .map(r => Object.assign({}, r, { x: r.x + CH_SHIFT[r.chapter || 1] })),
  items: window.CH1.items   // カプセルマシンの家具。下で、お店の家具と住民の記念品を足す
};
const GACHA = D.items, GOODS = window.GOODS, LIFE = window.LIFE, BGM = window.BGM;
D.items = GACHA.concat(GOODS.furniture, GOODS.gifts(D.residents));
const DECO = GOODS.deco, decoById = id => DECO.find(d => d.id === id);
const TS = 32;               // 1マスの大きさ（CSSピクセル）
const MW = 72, MH = 39;      // マップの大きさ（マス）。最初の島を中心に、東にアートの丘、西にからくり島、南に第4章の島
// 島の形（だ円）。cx, cy はマスの座標、rx, ry は半径、sand は砂浜になる外側の割合
const ISLANDS = [{ cx: 36, cy: 11, rx: 13, ry: 9.2, sand: 0.84 }, { cx: 62, cy: 11, rx: 8.4, ry: 7.2, sand: 0.8 }, { cx: 10, cy: 11, rx: 8.4, ry: 7.2, sand: 0.8 }, { cx: 36, cy: 31, rx: 8.4, ry: 6.5, sand: 0.8 }];
// 島と島をつなぐ橋（島づくりで作ると、海のマスが橋になる）。章ごとに、その島へ行くための橋が必要
// h：横向きの橋（y が一定、x が a0〜a1）、v：縦向きの橋（x が一定、y が a0〜a1）
const BRIDGES = [{ pid: "bridge", dir: "h", at: 11, a0: 48, a1: 54 }, { pid: "bridge2", dir: "h", at: 11, a0: 17, a1: 23 }, { pid: "bridge3", dir: "v", at: 36, a0: 19, a1: 25 }];
const bridgeTiles = b => { const out = []; for (let k = b.a0; k <= b.a1; k++) out.push(b.dir === "h" ? [k, b.at] : [b.at, k]); return out; };
const CH_BRIDGE = { 2: "bridge", 3: "bridge2", 4: "bridge3" };
const CH_NAME = { 1: "情報社会の問題解決", 2: "コミュニケーションと情報デザイン", 3: "コンピュータとプログラミング", 4: "情報通信ネットワークとデータの活用" };
const AREA_NAME = { 2: "アートの丘", 3: "からくり島", 4: "つながりの海" };
const chOpen = ch => !CH_BRIDGE[ch] || built(CH_BRIDGE[ch]);
const BRIDGE_Y = 11;

// ---- 島づくり（コインで施設を作って島を発展させる）----
// need：作れるようになる条件（説明文と判定）。tiles：通れなくなるマス
const PROJECTS = [
  { id: "flowerbed", name: "花だん", cost: 400, desc: "おうちと博物館のそばに、花だんを作る。1日1回、水やりができる。", needText: "いつでも", need: () => true, tiles: [[27, 8], [31, 8], [44, 8]] },
  { id: "lamps", name: "街灯", cost: 600, desc: "広場に4本の街灯を立てる。2進数で「今日の数」をともせる。", needText: "島レベル Lv.2", need: () => level() >= 2, tiles: [[34, 9], [37, 9], [34, 12], [37, 13]] },
  { id: "fountain", name: "噴水", cost: 800, desc: "広場に噴水を作る。コインを投げると、運勢をうらなえる。", needText: "島レベル Lv.3", need: () => level() >= 3, tiles: [[33, 8]] },
  { id: "bridge", name: "アートの丘への橋", cost: 1000, desc: "東の「アートの丘」へ橋をかける。単元2の住民たちが待っている。", needText: "いつでも", need: () => true, tiles: [] },
  { id: "bridge2", name: "からくり島への橋", cost: 1500, desc: "島の西の「からくり島」へ橋をかける。単元3の住民たちが待っている。", needText: "いつでも", need: () => true, tiles: [] },
  { id: "bridge3", name: "つながりの海への橋", cost: 2000, desc: "島の南、切れたケーブルが残る島へ橋をかける。", needText: "いつでも", need: () => true, tiles: [] },
  { id: "lighthouse", name: "灯台", cost: 1500, desc: "島の北のはしに灯台を建て直す。船からの光の信号を読める。", needText: "島レベル Lv.5", need: () => level() >= 5, tiles: [[36, 2]] }
];
const built = id => (S.built || []).includes(id);
const projAt = (x, y) => PROJECTS.find(p => built(p.id) && p.tiles.some(t => t[0] === x && t[1] === y));
const ISLAND_RANKS = ["はじまりの島", "花のある島", "にぎやかな島", "あこがれの島", "かがやく島", "ゆめの島", "伝説の島", "つながりの島"];
const SAVE_KEY = "johoi-island-v1";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const termById = id => D.terms.find(t => t.id === id);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ================= 状態とセーブ =================
const fresh = () => ({ v: 1, started: false, name: "", coins: 0, combo: 0, best: 0,
  dex: {}, miss: {}, kyu: 0, quests: {}, items: {}, pity: 0, pulls: 0, px: 35, py: 12, dir: "down", sound: true, bgm: true, fac: {}, rec: {}, tally: {}, think: {},
  arrived: [], built: [], room: [], deco: [], decoHave: {}, look: { hat: "cap_orange", top: "tee_blue" }, clothes: ["hat_none", "cap_orange", "tee_blue"] });
const WR = window.WARDROBE, wear = id => WR.find(w => w.id === id) || WR[0];
let S = fresh();
// 読みこんだセーブの値を整える。あいことばは人から渡されることもあるので、画面に埋めこむとHTMLとして働く文字は取りのぞく
const scrub = v => typeof v === "string" ? v.replace(/[<>&"'`]/g, "") : Array.isArray(v) ? v.map(scrub)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [scrub(k), scrub(x)])) : v;
function tidy(o) {
  const base = fresh(), s = Object.assign(base, scrub(o)), d = fresh();
  s.name = String(o.name ?? "").slice(0, 8);
  for (const k in d) {
    if (typeof d[k] === "number") { const n = Number(s[k]); s[k] = Number.isFinite(n) ? n : d[k]; }
    else if (typeof d[k] === "boolean") s[k] = !!s[k];
    else if (Array.isArray(d[k]) ? !Array.isArray(s[k]) : d[k] && typeof d[k] === "object" && (!s[k] || typeof s[k] !== "object")) s[k] = d[k];
  }
  if ("wishN" in s) s.wishN = Number(s.wishN) || 0;
  return s;
}

function save() {
  if (lesson) return false;   // 授業モードでは、ふだんの島のセーブに触らない
  // 書きこめたかどうかを返す（保存できない環境でも遊べる）
  try { const t = JSON.stringify(S); localStorage.setItem(SAVE_KEY, t); return localStorage.getItem(SAVE_KEY) === t; } catch (e) { return false; }
}
// 授業モード：単元の相談や用語クイズを、島の進みぐあいに関係なく選んで解く。done は、終わったもの
let lesson = null;
function load() {
  try { const t = localStorage.getItem(SAVE_KEY); if (t) return tidy(JSON.parse(t)); } catch (e) {}
  return null;
}
// 島のあいことば：セーブデータを文字列にしたもの（端末を替えるとき用）
// DGT2：図鑑の記録を短くしてから圧縮（deflate）し、URLでも安全な文字（base64url）にする。DGT1（前の形式）も読める
const b64u = bytes => { let t = ""; bytes.forEach(b => t += String.fromCharCode(b)); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = str => { const t = atob(str.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(t, c => c.charCodeAt(0)); };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
async function makeCode() {
  const o = Object.assign({}, S, { dex: Object.fromEntries(Object.entries(S.dex).map(([k, d]) => [k, Math.round((d.last || 0) / 60000)])) });
  delete o.rec; delete o.tally; delete o.think;   // 学習の記録は長いので、あいことばには入れない
  const raw = new TextEncoder().encode(JSON.stringify(o));
  if (!window.CompressionStream) return "DGT1-" + btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({}, S, { rec: {}, tally: {}, think: {} })))));
  return "DGT2-" + b64u(await pipe(raw, new CompressionStream("deflate")));
}
async function readCode(code) {
  const c = code.trim().replace(/\s+/g, "");
  try {
    if (c.startsWith("DGT2-")) {
      const o = JSON.parse(new TextDecoder().decode(await pipe(unb64u(c.slice(5)), new DecompressionStream("deflate"))));
      if (!o || o.v !== 1) return null;
      o.dex = Object.fromEntries(Object.entries(o.dex || {}).map(([k, m]) => [k, { first: m * 60000, last: m * 60000 }]));
      return tidy(o);
    }
    if (c.startsWith("DGT1-")) { const o = JSON.parse(decodeURIComponent(escape(atob(c.slice(5))))); return o && o.v === 1 ? tidy(o) : null; }
  } catch (e) { return null; }
  return null;
}
// あいことばのQRコード（qrcodejs を必要になったときだけ読みこむ）
let qrLoading = null;
function loadQR() {
  return qrLoading || (qrLoading = loadLib("lib/qrcode.min.js"));
}
// 同じサイトに置いた部品（lib/）を、必要になったときに読みこむ
function loadLib(src) {
  return new Promise((ok, ng) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = ng; document.head.appendChild(sc); });
}
// セーブファイル（あいことばを中に書いたテキストファイル）
async function saveFile() {
  const dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
  if (!dl) return false;
  const day = new Date(), pad = n => String(n).padStart(2, "0");
  try { await dl.save({ filename: `デジタ島ぐらし_セーブ_${day.getFullYear()}${pad(day.getMonth() + 1)}${pad(day.getDate())}.txt`, data: await makeCode() }); return true; } catch (e) { return false; }
}
function readFileInput(input, onCode) {
  input.onchange = () => { const f = input.files && input.files[0]; if (!f) return; f.text().then(t => onCode(t)); input.value = ""; };
}

// ================= マップ =================
// 文字の意味: ~ 海 / . 砂浜 / , 草 / = 道 / * 花 / T 木 / # 桟橋
const map = [];
const buildings = [
  { id: "house", x: 28, y: 6, w: 3, h: 2, label: "おうち", roof: "#e57373", wall: "#fff3e0" },
  { id: "museum", x: 40, y: 5, w: 4, h: 3, label: "はくぶつかん", roof: "#5c8fbf", wall: "#f4efe6" },
  { id: "shop", x: 39, y: 13, w: 4, h: 3, label: "ざっかや", roof: "#f2a65a", wall: "#fffaf0" }
];
const objects = [
  { id: "board", x: 35, y: 8, label: "けいじばん" },
  { id: "gacha", x: 43, y: 15, label: "カプセルマシン" },
  // アートの丘の作品（調べるとひとこと）
  { id: "easel", x: 57, y: 13, label: "イーゼル", talk: "描きかけの絵。デジタルで描いた絵は、何度でも描き直せるんだって。" },
  { id: "sculpture", x: 64, y: 11, label: "オブジェ", talk: "赤・緑・青のブロックのオブジェ。光の三原色がテーマみたい。" },
  { id: "easel2", x: 60, y: 7, label: "イーゼル", talk: "島の風景画。画素がたくさんあるほど、なめらかに見える。" },
  // からくり島
  { id: "tower", x: 10, y: 6, label: "からくり塔", talk: "歯車で動く、からくり塔。中では小さなCPUが、命令の取り出し・解読・実行をくり返しているらしい。" },
  { id: "gear", x: 5, y: 12, label: "歯車のオブジェ", talk: "大きな歯車のオブジェ。1回まわるごとに「カチッ」と音がする。クロック周波数みたいだ。" },
  { id: "robot", x: 15, y: 10, label: "ロボットの像", talk: "ロボットの像。「ワタシハ プログラムドオリニ ウゴキマス」と書いてある。" },
  // 南の島（第4章）。done はエンディングのあとのひとこと
  { id: "cable", x: 36, y: 30, label: "切れたケーブル", talk: "海の底へ続く、太いケーブル。とちゅうで切れている……。", done: "海の底へ続く、太いケーブル。つながった光が、海のむこうへのびている。" }
];
let rngSeed = 7;
const rnd = () => (rngSeed = (rngSeed * 16807) % 2147483647) / 2147483647;

function genMap() {
  for (let y = 0; y < MH; y++) {
    map[y] = [];
    for (let x = 0; x < MW; x++) {
      map[y][x] = "~";
      for (const I of ISLANDS) {
        const d = Math.hypot((x + 0.5 - I.cx) / I.rx, (y + 0.5 - I.cy) / I.ry);
        if (d <= 1) map[y][x] = d > I.sand ? "." : ",";
      }
    }
  }
  // 桟橋
  for (let y = 18; y <= 22; y++) for (const x of [42, 43]) if (map[y][x] !== ",") map[y][x] = "#";
  // 道（広場から各施設へ）
  const path = (x1, y1, x2, y2) => {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) if (map[y1][x] === ",") map[y1][x] = "=";
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) if (map[y][x2] === ",") map[y][x2] = "=";
  };
  path(35, 10, 29, 8); path(35, 10, 41, 8); path(35, 10, 40, 12); path(35, 10, 35, 18); path(36, 10, 36, 19);
  path(41, 11, 47, 11); path(24, 11, 34, 11);             // 広場から東・西の橋のたもとへ
  path(55, 11, 62, 11); path(62, 7, 62, 15);              // アートの丘の道
  path(10, 11, 16, 11); path(10, 7, 10, 15);              // からくり島の道
  path(36, 25, 36, 29); path(31, 32, 41, 32); path(36, 30, 36, 35);   // 南の島の道（ケーブルの柱をかこむ）
  // 木と花（建物や広場のまわりは空けておく）
  const reserved = (x, y) => (x >= 31 && x <= 40 && y >= 8 && y <= 13) ||
    buildings.some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 1) ||
    objects.some(o => Math.abs(o.x - x) <= 1 && Math.abs(o.y - y) <= 1) ||
    D.residents.some(r => Math.abs(r.x - x) <= 1 && Math.abs(r.y - y) <= 1) ||
    PROJECTS.some(p => p.tiles.some(t => Math.abs(t[0] - x) <= 1 && Math.abs(t[1] - y) <= 1)) ||
    (x >= 57 && x <= 67 && y >= 8 && y <= 14) || (x >= 5 && x <= 15 && y >= 5 && y <= 15) || (x >= 30 && x <= 42 && y >= 25 && y <= 35) ||
    BRIDGES.some(b => bridgeTiles(b).some(([bx, by]) => Math.abs(bx - x) <= 1 && Math.abs(by - y) <= 1));
  for (let i = 0; i < 400; i++) {
    const x = Math.floor(rnd() * MW), y = Math.floor(rnd() * MH);
    if (map[y][x] !== "," || reserved(x, y)) continue;
    map[y][x] = rnd() < 0.45 ? "T" : "*";
  }
}

// 橋：完成していれば海のマスを「B（橋）」にする
function applyBuilt() {
  for (const b of BRIDGES) for (const [x, y] of bridgeTiles(b)) {
    const t = map[y][x];
    if (t === "~" || t === "B") map[y][x] = built(b.pid) ? "B" : "~";
  }
}

// ---- おうちの中（3D表示のときに使う）----
const RW = 8, RH = 6, DOOR = [4, 5];
const FIXED = [
  { id: "closet", x: 0, y: 0, w: 1, name: "クローゼット" },
  { id: "desk", x: 2, y: 0, w: 1, name: "つくえ" },
  { id: "bed", x: 6, y: 0, w: 2, name: "ベッド" }
];
let where = "island", layout = false, sel = null, hold = null;
const fixedAt = (x, y) => FIXED.find(f => y === f.y && x >= f.x && x < f.x + f.w);
// 家具をいくつ持っているか。住民の記念品は「その回の相談を解決したか」で決まる（セーブには書かない）
const haveN = it => it.gift ? (roundDone(it.res, it.round) ? 1 : 0) : (S.items[it.id] || 0);
const furnAt = (x, y) => S.room.findIndex(p => p.x === x && p.y === y);
const isDoor = (x, y) => x === DOOR[0] && y === DOOR[1];
function roomSolid(x, y) {
  if (x < 0 || y < 0 || x >= RW || y >= RH) return true;
  if (fixedAt(x, y)) return true;
  const i = furnAt(x, y); return i >= 0 && S.room[i].id !== "rug";
}
const isBuilding = (x, y) => buildings.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
const objAt = (x, y) => objects.find(o => o.x === x && o.y === y);
// 引っ越してきている住民だけが島にいる（条件のない住民は最初からいる）
const present = r => !r.level || (S.arrived || []).includes(r.id);
// 相談は「回」に分かれる（1回目＝steps、2回目以降＝rounds）。q.round が今の回、q.done がその回を解決したか
const roundsOf = r => [r.steps].concat(r.rounds || []);
const roundNo = r => (S.quests[r.id] && S.quests[r.id].round) || 1;
const firstDone = r => { const q = S.quests[r.id]; return !!q && (q.done || (q.round || 1) > 1); };
const roundDone = (r, n) => { const q = S.quests[r.id]; return !!q && ((q.round || 1) > n || ((q.round || 1) === n && q.done)); };
const doneIn = ch => D.residents.filter(r => r.chapter === ch && firstDone(r)).length;
// 最初の島の2回目は「アートの丘をすべて解決」、3回目は「最初の島の2回目をすべて解決」で届く
// どの島も同じルール：2回目は「次の島の相談をすべて解決」（つながりの海はエンディングのあと）、3回目は「その島の住民全員の2回目を解決」
function round2Open(ch) {
  if (ch >= 4) return !!S.cleared;
  const nx = D.residents.filter(r => r.chapter === ch + 1);
  return nx.length > 0 && nx.every(firstDone);
}
function unlockedRounds(ch) {
  ch = ch || 1;
  if (!round2Open(ch)) return 1;
  return D.residents.filter(r => r.chapter === ch).every(r => roundDone(r, 2)) ? 3 : 2;
}
const ROUND2_WHEN = { 1: "アートの丘の相談をすべて解決すると", 2: "からくり島の相談をすべて解決すると", 3: "つながりの海の相談をすべて解決すると", 4: "エンディングを見たあとに" };
// 頭に「！」を出すか（まだ解決していない回、または次の回が届いている）
function hasRequest(r) {
  if (!present(r)) return false;
  const q = S.quests[r.id];
  if (!q || !q.done) return true;
  const n = roundNo(r);
  return n < roundsOf(r).length && n < unlockedRounds(r.chapter);
}
const npcAt = (x, y) => D.residents.find(r => r.x === x && r.y === y && present(r));
// ---- 住民の散歩 ----
// hx, hy：いつもいるマス　x, y：いまいるマス（当たり判定）　fx, fy：描画用の位置　from：歩いてくる前のマス
D.residents.forEach(r => Object.assign(r, { hx: r.x, hy: r.y, fx: r.x, fy: r.y, from: null, mt: 0, wait: 2 + Math.random() * 6 }));
const STROLL = 2;      // いつもの場所から何マスまで歩くか
let callee = null;     // 主人公が会いに行こうとしている住民（着くまで待っていてくれる）
// 次に歩けるマスか。道や入口をふさがない、まわりの広い場所だけを歩く
function canStroll(r, x, y) {
  if (Math.abs(x - r.hx) > STROLL || Math.abs(y - r.hy) > STROLL || !inMap(x, y) || !",=*".includes(map[y][x]) || solid(x, y)) return false;
  if ((x === P.x && y === P.y) || route.some(t => t[0] === x && t[1] === y)) return false;
  if (D.residents.some(o => o !== r && o.hx === x && o.hy === y) || PROJECTS.some(p => p.tiles.some(t => t[0] === x && t[1] === y))) return false;
  if (buildings.some(b => x >= b.x && x < b.x + b.w && y === b.y + b.h) || BRIDGES.some(b => bridgeTiles(b).some(t => Math.abs(t[0] - x) + Math.abs(t[1] - y) <= 1))) return false;
  return Object.values(DIRS).filter(([dx, dy]) => !solid(x + dx, y + dy)).length >= 3;
}
function updateStroll(dt) {
  if (!S.started || where !== "island") return;
  const still = decoMode || cine || $("panel").classList.contains("on");
  D.residents.forEach(r => {
    if (r.from) {
      r.mt = Math.min(1, r.mt + dt * 1.6);
      r.fx = r.from[0] + (r.x - r.from[0]) * r.mt; r.fy = r.from[1] + (r.y - r.from[1]) * r.mt;
      if (r.mt >= 1) r.from = null;
      return;
    }
    // 主人公がすぐそばにいるときや、会いに来てくれているときは、立ち止まって待つ
    if (still || !present(r) || Math.max(Math.abs(r.x - P.x), Math.abs(r.y - P.y)) <= 1 || (r === callee && (route.length || afterRoute))) return;
    if ((r.wait -= dt) > 0) return;
    r.wait = Math.random() < 0.45 ? 0.2 : 3 + Math.random() * 6;   // 2、3歩つづけて歩くこともある
    const to = shuffle(Object.values(DIRS)).map(([dx, dy]) => [r.x + dx, r.y + dy]).find(t => canStroll(r, t[0], t[1]));
    if (to) { r.from = [r.x, r.y]; r.mt = 0; r.x = to[0]; r.y = to[1]; }
  });
}
// 全員をいつもの場所にもどす（主人公がそこに立っているときは、となりのマスへ）
function residentsHome() {
  D.residents.forEach(r => { r.x = r.hx; r.y = r.hy; r.from = null; });
  const r = where === "island" && npcAt(P.x, P.y);
  if (r) { const to = Object.values(DIRS).map(([dx, dy]) => [P.x + dx, P.y + dy]).find(t => !solid(t[0], t[1])); if (to) [r.x, r.y] = to; }
  D.residents.forEach(r => { r.fx = r.x; r.fy = r.y; });
}
function solid(x, y) {
  if (where === "room") return roomSolid(x, y);
  if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
  const t = map[y][x];
  return t === "~" || t === "T" || !!isBuilding(x, y) || !!objAt(x, y) || !!npcAt(x, y) || !!projAt(x, y) || decoAt(x, y) >= 0;
}

// ---- 島のかざり（S.deco に場所、S.decoHave に買った数）----
const decoAt = (x, y) => S.deco.findIndex(d => d.x === x && d.y === y);
const decoLeft = id => (S.decoHave[id] || 0) - S.deco.filter(d => d.id === id).length;
const DECO_KEEP = new Set();   // かざりを置けないマス（住民・施設・建物・橋のまわり。あとから来る住民や、これから作る施設の場所もふくむ）
{
  const keep = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) <= r) DECO_KEEP.add((x + dx) + "," + (y + dy)); };
  D.residents.forEach(r => keep(r.x, r.y, 1)); objects.forEach(o => keep(o.x, o.y, 1));
  PROJECTS.forEach(p => p.tiles.forEach(t => keep(t[0], t[1], 1)));
  BRIDGES.forEach(b => bridgeTiles(b).forEach(t => keep(t[0], t[1], 1)));
  buildings.forEach(b => { for (let i = 0; i < b.w; i++) keep(b.x + i, b.y + b.h - 1, 1); });
  [[29, 8], [35, 12]].forEach(t => keep(t[0], t[1], 0));   // おうちの出口と、はじめに立つ場所
}
// いまいる場所から歩いて行けるマスの数。これから建つ施設と、あとから来る住民も通れないものとして数える
function reachCount(blockX, blockY) {
  const no = (x, y) => (x === blockX && y === blockY) || solid(x, y) || PROJECTS.some(p => p.tiles.some(t => t[0] === x && t[1] === y)) || D.residents.some(r => r.hx === x && r.hy === y);
  const seen = new Set([P.x + "," + P.y]), q = [[P.x, P.y]];
  for (let i = 0; i < q.length; i++) for (const [dx, dy] of Object.values(DIRS)) {
    const x = q[i][0] + dx, y = q[i][1] + dy, k = x + "," + y;
    if (!seen.has(k) && !no(x, y)) { seen.add(k); q.push([x, y]); }
  }
  return seen;
}
// 置けない理由を返す（置けるなら ""）。道をふさいで、行けない場所ができる置き方はできない
function decoNG(x, y) {
  if (!inMap(x, y) || isSea(x, y)) return "海の上には置けないよ";
  if (solid(x, y) || (x === P.x && y === P.y)) return "そこには、もう何かがあるよ";
  if ("B#".includes(map[y][x]) || DECO_KEEP.has(x + "," + y)) return "人や建物のすぐそばと、橋の上には置けないよ";
  const all = reachCount(-1, -1);
  if (!all.has(x + "," + y)) return "そこには手が届かないよ";
  return reachCount(x, y).size < all.size - 1 ? "そこに置くと、通れない所ができてしまうよ" : "";
}

// ================= 描画 =================
const cv = $("cv"), ctx = cv.getContext("2d");
const fx = $("fx"), fctx = fx.getContext("2d");
let VW = 0, VH = 0, DPR = 1, R3 = null;   // R3 = 3D描画（使えないときは null のまま2Dで描く）
function resize() {
  const w = $("wrap").clientWidth;
  // 画面の下まで使う（ヘッダーの下から、ウィンドウの下端まで）
  const top = $("wrap").getBoundingClientRect().top + window.scrollY;
  // iPhoneでは、文字入力のキーボードが出ている間 innerHeight が小さくなる。キーボードに左右されない高さと比べて、大きいほうを使う
  const winH = Math.max(window.innerHeight, document.documentElement.clientHeight);
  const h = Math.max(320, Math.round(winH - top - 8));
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  for (const c of [cv, fx]) { c.width = w * DPR; c.height = h * DPR; c.style.height = h + "px"; }
  VW = w; VH = h;
  if (R3) R3.resize(w, h);
}
const ro = new ResizeObserver(resize);
window.addEventListener("resize", resize);
window.visualViewport?.addEventListener("resize", resize);   // iPhoneでキーボードを閉じたときは、こちらにだけ知らせが来る
ro.observe($("wrap"));
ro.observe(document.querySelector("header"));   // 「コンボ」が出て上の表示が1段ふえたときも、高さを計算し直す（会話の枠が画面の下に切れないように）

const P = { x: 14, y: 12, fx: 14, fy: 12, dir: "down", moving: false, t: 0 };   // fx,fy = 描画用の位置
let camX = 0, camY = 0, T = 0;

function drawTile(x, y, t) {
  const sx = x * TS, sy = y * TS;
  const g = (x + y) % 2 ? "#8ccf6a" : "#86c965";
  if (t === "~") {
    ctx.fillStyle = "#5fc0d3"; ctx.fillRect(sx, sy, TS, TS);
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2;
    const o = Math.sin(T * 1.5 + x * 0.7 + y) * 4;
    ctx.beginPath(); ctx.moveTo(sx + 6 + o, sy + 16); ctx.quadraticCurveTo(sx + 12 + o, sy + 12, sx + 18 + o, sy + 16); ctx.stroke();
    return;
  }
  if (t === ".") { ctx.fillStyle = "#f3e2b3"; ctx.fillRect(sx, sy, TS, TS); ctx.fillStyle = "#e5cf98"; ctx.fillRect(sx + 8, sy + 20, 2, 2); ctx.fillRect(sx + 22, sy + 9, 2, 2); return; }
  if (t === "#" || t === "B") {
    ctx.fillStyle = "#5fc0d3"; ctx.fillRect(sx, sy, TS, TS);
    ctx.fillStyle = "#c58b52"; ctx.fillRect(sx, sy + 2, TS, TS - 4);
    ctx.fillStyle = "#a9733f"; for (let i = 0; i < 4; i++) ctx.fillRect(sx, sy + 2 + i * 7, TS, 1);
    return;
  }
  ctx.fillStyle = g; ctx.fillRect(sx, sy, TS, TS);
  if (t === "=") { ctx.fillStyle = "#ead5a3"; ctx.beginPath(); ctx.roundRect(sx + 2, sy + 2, TS - 4, TS - 4, 8); ctx.fill(); }
  if (t === "*") {
    const cols = ["#ff8aa0", "#ffd84d", "#ffffff", "#b99cff"];
    ctx.fillStyle = cols[(x * 3 + y) % 4];
    for (const [a, b] of [[9, 10], [21, 14], [13, 22]]) { ctx.beginPath(); ctx.arc(sx + a, sy + b, 3.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#ffef9a"; for (const [a, b] of [[9, 10], [21, 14], [13, 22]]) ctx.fillRect(sx + a - 1, sy + b - 1, 2, 2);
  }
}
function drawTree(x, y) {
  const sx = x * TS + 16, sy = y * TS + 16;
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(sx, sy + 12, 12, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#9a6a3f"; ctx.fillRect(sx - 3, sy, 6, 12);
  ctx.fillStyle = "#4f9e53"; ctx.beginPath(); ctx.arc(sx, sy - 6, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#66b866"; ctx.beginPath(); ctx.arc(sx - 4, sy - 10, 8, 0, 7); ctx.fill();
  ctx.fillStyle = "#ff8a65"; ctx.beginPath(); ctx.arc(sx + 6, sy - 2, 2.5, 0, 7); ctx.arc(sx - 7, sy - 1, 2.5, 0, 7); ctx.fill();
}
function drawBuilding(b) {
  const sx = b.x * TS, sy = b.y * TS, w = b.w * TS, h = b.h * TS;
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(sx + 4, sy + h - 4, w, 8);
  ctx.fillStyle = b.wall; ctx.fillRect(sx + 2, sy + h * 0.38, w - 4, h * 0.62);
  ctx.fillStyle = b.roof; ctx.beginPath();
  ctx.moveTo(sx - 4, sy + h * 0.42); ctx.lineTo(sx + w / 2, sy - 6); ctx.lineTo(sx + w + 4, sy + h * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a3b"; ctx.beginPath(); ctx.roundRect(sx + w / 2 - 9, sy + h - 26, 18, 26, [9, 9, 0, 0]); ctx.fill();
  ctx.fillStyle = "#bfe3ee"; ctx.fillRect(sx + 10, sy + h * 0.55, 14, 12); ctx.fillRect(sx + w - 24, sy + h * 0.55, 14, 12);
  ctx.fillStyle = "#3b3226"; ctx.font = "800 14px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,.9)"; const tw = ctx.measureText(b.label).width + 12;
  ctx.beginPath(); ctx.roundRect(sx + w / 2 - tw / 2, sy + h * 0.4 - 1, tw, 20, 9); ctx.fill();
  ctx.fillStyle = "#3b3226"; ctx.fillText(b.label, sx + w / 2, sy + h * 0.4 + 14);
}
function drawObject(o) {
  const sx = o.x * TS + 16, sy = o.y * TS + 16;
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(sx, sy + 13, 12, 4, 0, 0, 7); ctx.fill();
  if (o.id === "board") {
    ctx.fillStyle = "#9a6a3f"; ctx.fillRect(sx - 12, sy - 2, 3, 15); ctx.fillRect(sx + 9, sy - 2, 3, 15);
    ctx.fillStyle = "#c58b52"; ctx.fillRect(sx - 15, sy - 16, 30, 18);
    ctx.fillStyle = "#fff"; ctx.fillRect(sx - 11, sy - 13, 9, 11); ctx.fillStyle = "#ffe08a"; ctx.fillRect(sx + 1, sy - 12, 10, 9);
  } else {
    ctx.fillStyle = "#e36f8f"; ctx.beginPath(); ctx.roundRect(sx - 11, sy - 2, 22, 15, 4); ctx.fill();
    ctx.fillStyle = "rgba(220,245,255,.85)"; ctx.beginPath(); ctx.arc(sx, sy - 8, 11, 0, 7); ctx.fill();
    const cs = ["#ffd84d", "#7fd0e8", "#ff8aa0", "#8ccf6a"];
    cs.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx - 5 + (i % 2) * 9, sy - 11 + Math.floor(i / 2) * 7, 3.5, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx, sy + 5, 3, 0, 7); ctx.fill();
  }
}
// 動物の住民を描く（kind: rabbit / cat / turtle / alpaca）
function drawCritter(c, cx, cy, kind, col, acc, bob) {
  cy += bob;
  c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(cx, cy + 14, 10, 4, 0, 0, 7); c.fill();
  c.fillStyle = col;
  if (kind === "rabbit") { for (const s of [-5, 5]) { c.beginPath(); c.ellipse(cx + s, cy - 24, 3.5, 9, s * 0.03, 0, 7); c.fill(); } c.fillStyle = acc; for (const s of [-5, 5]) { c.beginPath(); c.ellipse(cx + s, cy - 24, 1.6, 6, 0, 0, 7); c.fill(); } c.fillStyle = col; }
  if (kind === "cat") { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 10, cy - 12); c.lineTo(cx + s * 8, cy - 24); c.lineTo(cx + s * 2, cy - 17); c.fill(); } }
  if (kind === "alpaca") { c.beginPath(); c.arc(cx, cy - 22, 8, 0, 7); c.fill(); }
  if (kind === "bear") { for (const s of [-8, 8]) { c.beginPath(); c.arc(cx + s, cy - 19, 4.5, 0, 7); c.fill(); } }
  if (kind === "goat") { c.fillStyle = acc; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 4, cy - 18); c.lineTo(cx + s * 9, cy - 27); c.lineTo(cx + s * 7, cy - 17); c.fill(); } c.fillStyle = col; }
  if (kind === "frog") { for (const s of [-5, 5]) { c.beginPath(); c.arc(cx + s, cy - 19, 4.5, 0, 7); c.fill(); } }
  c.beginPath(); c.ellipse(cx, cy + 5, 8, 9, 0, 0, 7); c.fill();          // からだ
  if (kind === "turtle") { c.fillStyle = acc; c.beginPath(); c.ellipse(cx, cy + 6, 11, 8, 0, 0, 7); c.fill(); c.fillStyle = col; }
  c.beginPath(); c.arc(cx, cy - 9, 11, 0, 7); c.fill();                    // あたま
  c.strokeStyle = "rgba(0,0,0,.15)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = "#3b3226"; c.beginPath(); c.arc(cx - 4, cy - 10, 1.8, 0, 7); c.arc(cx + 4, cy - 10, 1.8, 0, 7); c.fill();
  c.fillStyle = "rgba(255,120,140,.45)"; c.beginPath(); c.arc(cx - 7, cy - 6, 2.4, 0, 7); c.arc(cx + 7, cy - 6, 2.4, 0, 7); c.fill();
  c.strokeStyle = "#3b3226"; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy - 6, 2, 0.2, Math.PI - 0.2); c.stroke();
}
function drawPlayer(cx, cy, dir, step) {
  const bob = Math.abs(Math.sin(step)) * -2;
  cy += bob;
  ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.beginPath(); ctx.ellipse(cx, cy + 14 - bob, 10, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = wear(S.look.top).color; ctx.beginPath(); ctx.roundRect(cx - 7, cy - 1, 14, 13, 5); ctx.fill();     // 服
  ctx.fillStyle = "#3b3226"; ctx.fillRect(cx - 6, cy + 11, 4, 4); ctx.fillRect(cx + 2, cy + 11, 4, 4);
  ctx.fillStyle = "#f6d2b0"; ctx.beginPath(); ctx.arc(cx, cy - 10, 10, 0, 7); ctx.fill();               // かお
  const hat = wear(S.look.hat); ctx.fillStyle = hat.style === "none" ? "#5a3a28" : hat.color; ctx.beginPath(); ctx.arc(cx, cy - 14, 10, Math.PI, 0); ctx.fill();          // ぼうし
  const vx = dir === "left" ? -6 : dir === "right" ? 6 : 0;
  if (dir !== "up") { ctx.fillRect(cx - 12 + vx, cy - 15, 24, 3); ctx.fillStyle = "#3b3226"; ctx.beginPath(); ctx.arc(cx - 3.5 + vx / 2, cy - 9, 1.6, 0, 7); ctx.arc(cx + 3.5 + vx / 2, cy - 9, 1.6, 0, 7); ctx.fill(); }
}
// 頭の上のしるし：相談「!」、魚を見たいお願い「魚」、まだ遊んでいない施設「遊」
const MARKS = { ask: ["!", "#ffd84d"], wish: ["魚", "#9fdcf5"], play: ["遊", "#a9e59a"] };
const markOf = r => { const w = wishFrom(r); return w && w.st !== 1 ? "wish" : hasRequest(r) ? "ask" : null; };
function drawBubble(cx, cy, k) {
  ctx.fillStyle = MARKS[k][1]; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
  ctx.fillStyle = "#3b3226"; ctx.font = `800 ${k === "ask" ? 16 : 14}px sans-serif`; ctx.textAlign = "center"; ctx.fillText(MARKS[k][0], cx, cy + (k === "ask" ? 6 : 5));
}

// 島づくりの施設（花だん・街灯・噴水・灯台）。灯台は1マスの上に高くのびる
function drawProject(id, x, y, i) {
  const px = x * TS, py = y * TS, box = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(px + a, py + b, w, h); }, dot = (c, a, b, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px + a, py + b, r, 0, 7); ctx.fill(); };
  if (id === "flowerbed") {
    box("#c49a6c", 1, 8, 30, 22); box("#6b4a2f", 4, 11, 24, 16);
    for (let k = 0; k < 6; k++) dot(bloom() < 2 ? "#6fbf5a" : ["#ff6f91", "#ffd84d", "#ffffff", "#b99cff"][(k + x) % 4], 9 + (k % 3) * 7, 15 + (k > 2 ? 8 : 0), 1.5 + bloom() * 0.6);
  } else if (id === "lamps") {
    const on = lampsOn() & [8, 4, 2, 1][i];
    box("#3e4a5a", 14, -8, 4, 38); if (on) dot("rgba(255,226,122,.45)", 16, -10, 15); dot(on ? "#ffe27a" : "#7d8590", 16, -10, 6);
  } else if (id === "fountain") {
    ctx.fillStyle = "#e6e1d6"; ctx.beginPath(); ctx.ellipse(px + 16, py + 20, 15, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7fd8f0"; ctx.beginPath(); ctx.ellipse(px + 16, py + 19, 11, 7, 0, 0, 7); ctx.fill();
    box("#e6e1d6", 14, 4, 4, 14); dot("#bff0ff", 16, 3 + Math.sin(T * 6), 4);
  } else if (id === "lighthouse") {
    const lit = cine ? !["cable", "run"].includes(cine) : S.cleared;
    for (let k = 0; k < 4; k++) box(k % 2 ? "#ffffff" : "#e53935", 6 + k, 16 - k * 14, 20 - k * 2, 14);
    if (lit) dot("rgba(255,226,122,.4)", 16, -34, 30 + Math.sin(T * 2) * 3);
    box(lit ? "#ffe27a" : "#8f98a3", 11, -38, 10, 12);
    ctx.fillStyle = "#e53935"; ctx.beginPath(); ctx.moveTo(px + 8, py - 38); ctx.lineTo(px + 16, py - 48); ctx.lineTo(px + 24, py - 38); ctx.fill();
  }
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = "#5fc0d3"; ctx.fillRect(0, 0, VW, VH);
  const fc = cine ? (cine === "cable" ? [36, 30] : cine === "wide" ? [36, 11] : [36, 4]) : [P.fx, P.fy];
  const tx = fc[0] * TS + 16 - VW / 2, ty = fc[1] * TS + 16 - VH / 2;
  camX = Math.max(0, Math.min(MW * TS - VW, tx)); camY = Math.max(0, Math.min(MH * TS - VH, ty));
  if (MW * TS < VW) camX = (MW * TS - VW) / 2;
  ctx.translate(-Math.round(camX), -Math.round(camY));
  const x0 = Math.max(0, Math.floor(camX / TS)), x1 = Math.min(MW - 1, Math.ceil((camX + VW) / TS));
  const y0 = Math.max(0, Math.floor(camY / TS)), y1 = Math.min(MH - 1, Math.ceil((camY + VH) / TS));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawTile(x, y, map[y][x]);
  // 手前のものが上に重なるよう、y順に描く
  const ents = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (map[y][x] === "T") ents.push({ y, f: () => drawTree(x, y) });
  buildings.forEach(b => ents.push({ y: b.y + b.h - 1, f: () => drawBuilding(b) }));
  objects.forEach(o => ents.push({ y: o.y, f: () => drawObject(o) }));
  D.residents.filter(present).forEach(r => ents.push({ y: r.fy, f: () => {
    drawCritter(ctx, r.fx * TS + 16, r.fy * TS + 16, r.kind, r.color, r.accent, Math.sin(T * 3 + r.x) * 1.2);
    const k = markOf(r); if (k) drawBubble(r.fx * TS + 16, r.fy * TS - 20 + Math.sin(T * 4) * 2, k);
  } }));
  PROJECTS.filter(p => built(p.id)).forEach(p => p.tiles.forEach(([x, y], i) => ents.push({ y, f: () => { drawProject(p.id, x, y, i); if (!i && !cine && facNew(p.id)) drawBubble(x * TS + 16, y * TS - 20 + Math.sin(T * 4) * 2, "play"); } })));
  S.deco.forEach((d, i) => ents.push({ y: d.y, f: () => { if (decoMode && i === decoSel) { ctx.fillStyle = "rgba(255,216,77,.6)"; ctx.fillRect(d.x * TS, d.y * TS, TS, TS); } ctx.drawImage(decoIcon2D(d.id), d.x * TS, d.y * TS - 6, TS, TS); } }));
  ents.push({ y: P.fy + 0.01, f: () => drawPlayer(P.fx * TS + 16, P.fy * TS + 16, P.dir, P.moving ? P.t * 10 : 0) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  if (fish.state !== "off") drawFishing();
  // 何かに向いているときの印
  if (!uiBusy()) {
    const [tx2, ty2] = facing();
    if (interactable(tx2, ty2)) { ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(tx2 * TS + 3, ty2 * TS + 3, TS - 6, TS - 6); ctx.setLineDash([]); }
  }
}

// ================= 演出（紙吹雪・浮かぶ文字・効果音）=================
const parts = [];
function confetti(n, gold) {
  for (let i = 0; i < n; i++) parts.push({ x: VW / 2, y: VH / 2, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 2, life: 1.4,
    c: gold ? ["#ffd84d", "#e6b422", "#fff3b0"][i % 3] : ["#ff8a65", "#ffd84d", "#7fd0e8", "#8ccf6a", "#ff8aa0"][i % 5], r: Math.random() * 6 });
}
const floats = [];
function floatText(txt, color) { if (!lesson) floats.push({ txt, color: color || "#ff8a65", life: 1.2 }); }
function drawFx(dt) {
  fctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.clearRect(0, 0, VW, VH);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vy += 18 * dt; p.x += p.vx; p.y += p.vy; p.life -= dt; p.r += dt * 8;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-4, -2, 8, 4); fctx.restore();
  }
  fctx.textAlign = "center"; fctx.font = "800 26px 'M PLUS Rounded 1c', sans-serif";
  floats.forEach((f, i) => {
    f.life -= dt; const y = VH * 0.32 - (1.2 - f.life) * 40 - i * 30;
    fctx.globalAlpha = Math.max(0, Math.min(1, f.life * 2)); fctx.lineWidth = 5; fctx.strokeStyle = "#fff"; fctx.strokeText(f.txt, VW / 2, y); fctx.fillStyle = f.color; fctx.fillText(f.txt, VW / 2, y); fctx.globalAlpha = 1;
  });
  for (let i = floats.length - 1; i >= 0; i--) if (floats[i].life <= 0) floats.splice(i, 1);
}
let AC = null;
const audio = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
// BGM（js/bgm.js）：島では day、エンディングの間は ending を流す
function playBgm() {
  try { if (S.started && S.bgm) BGM.play(audio(), cine || endingOn ? "ending" : crawl ? "memory" : "day"); else BGM.stop(); } catch (e) {}
  $("bgmb").classList.toggle("off", !S.bgm); $("bgmb").setAttribute("aria-pressed", !!S.bgm);
}
function toggleBgm() { S.bgm = !S.bgm; save(); playBgm(); }
// ブラウザは、最初にクリックするまで音を止めている。ほかのタブを見ている間は、こちらから止める
addEventListener("pointerdown", () => { if (AC && AC.state !== "running") AC.resume(); });
document.addEventListener("visibilitychange", () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
function tone(seq) {   // seq: [[周波数, 長さ秒], ...]
  if (!S.sound) return;
  try {
    audio();
    let t = AC.currentTime;
    for (const [f, d, type] of seq) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); t += d * 0.8;
    }
  } catch (e) {}
}
const SND = {
  talk: () => tone([[660, 0.04, "square"]]),
  ok: () => tone([[784, 0.1], [1047, 0.18]]),
  bad: () => tone([[220, 0.2, "sawtooth"]]),
  coin: () => tone([[988, 0.06, "square"], [1319, 0.14, "square"]]),
  rare: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]]),
  bite: () => tone([[880, 0.08, "square"], [880, 0.08, "square"]]),
  step: () => tone([[180, 0.02, "square"]])
};
let toastTimer = 0;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.remove("on"); void t.offsetWidth; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2200); }

// ================= HUD =================
let arrivalQueue = [];
function checkArrivals() {
  const s = level();
  D.residents.forEach(r => {
    if (S.arrived.includes(r.id) || arrivalQueue.includes(r)) return;
    const ok = r.level && s >= r.level && chOpen(r.chapter);
    if (ok) arrivalQueue.push(r);
  });
}
// ---- ものがたり（手紙・記録のかけら）----
const STORY = window.STORY;
const chapterDone = ch => { const rs = D.residents.filter(r => r.chapter === ch); return rs.length > 0 && rs.every(firstDone); };
function showLetter(after) {
  openPanel(`<div class="letter"><p class="lfrom">差出人：${esc(STORY.letter.from)}</p><h2>デジタ島の相談役になってくれる方へ</h2><p>${esc(STORY.letter.body).replace(/\n/g, "<br>")}</p><p class="lgoal">目的：${esc(STORY.goal)}</p></div>
    <div class="row"><button class="btn" id="lok2">島へ向かう</button></div>`, false);
  $("lok2").onclick = () => { closePanel(); if (after) after(); };
}
// 記録のかけら：画面が暗くなり、白い文字が下から上へ流れる。流れ終わると「次の目的」が中央に出る
// 押している間は速く流れる。「とばす」を押すと、すぐ「次の目的」へ進む
let crawl = null;   // { el, body, y, last, phase: roll（流れている）/ goal（次の目的）, at, fast, still, after }
const CRAWL_SPEED = 46;   // 1秒に流れる高さ（ピクセル）
function showPiece(p, after) {
  if (crawl) return;
  const lines = t => esc(t).split(/\n+/).map(x => `<p>${x.replace(/。(?!」|$)/g, "。<br>")}</p>`).join("");
  const el = document.createElement("div");
  el.id = "crawl"; el.tabIndex = -1; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", p.title);
  el.innerHTML = `<div class="cwin"><div class="cbody"><h2>${esc(p.title)}</h2>${lines(p.text)}${p.q ? `<div class="cq"><p>――Qの声</p>${lines(p.q)}</div>` : ""}</div></div>
    ${p.next ? `<div class="cgoal"><b>次の目的</b><p>${esc(p.next)}</p><span>クリック（タップ）で、島にもどる</span></div>` : ""}
    <button class="cskip">とばす</button>`;
  document.body.appendChild(el);
  // 動きをへらす設定の端末では流さずに、自分で動かして読む形にする
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  crawl = { el, body: el.querySelector(".cbody"), y: innerHeight, last: 0, phase: "roll", at: 0, fast: false, still, after };
  if (still) { el.classList.add("still"); el.querySelector(".cskip").textContent = "次へ"; }
  else crawl.body.style.transform = `translateY(${innerHeight}px)`;
  void el.offsetWidth; el.classList.add("on"); el.focus(); playBgm();
  el.querySelector(".cskip").onclick = e => { e.stopPropagation(); crawlEnd(); };
  el.onpointerdown = e => { if (crawl && !e.target.closest(".cskip")) crawl.phase === "goal" ? crawlClose() : crawl.fast = true; };
  el.onpointerup = el.onpointercancel = el.onpointerleave = () => { if (crawl) crawl.fast = false; };
}
function updateCrawl(now) {
  const c = crawl; if (!c || c.phase !== "roll" || c.still) return;
  const dt = c.last ? Math.min(0.25, (now - c.last) / 1000) : 0; c.last = now; c.at += dt;
  if (c.at < 1) return;   // 暗くなるのを待ってから流す
  c.y -= CRAWL_SPEED * dt * (c.fast ? 6 : 1);
  c.body.style.transform = `translateY(${c.y.toFixed(1)}px)`;
  if (c.y < -c.body.offsetHeight) crawlEnd();
}
// 流れ終わったとき、またはとばしたとき
function crawlEnd() {
  const c = crawl; if (!c || c.phase === "goal") return;
  if (!c.el.querySelector(".cgoal")) return crawlClose(true);
  c.phase = "goal"; c.fast = false; c.at = performance.now(); c.el.classList.add("goal"); c.el.focus();
}
function crawlClose(now) {
  const c = crawl; if (!c || (!now && performance.now() - c.at < 500)) return;   // 押しっぱなしや連打で、目的を読む前に閉じないように
  crawl = null; lastPanelClose = Date.now(); c.el.classList.remove("on"); setTimeout(() => c.el.remove(), 800);
  if (c.after) c.after();
  playBgm();
}
// ---- エンディング ----
function playEnding() {
  if (!S.built.includes("lighthouse")) S.built.push("lighthouse");   // 灯台がまだなければ、ここで建つ
  S.cleared = true; S.clearedAt = Date.now(); save(); hud();
  showEnding();
}
// 場面（cue）に合わせてカメラを動かす。灯台に灯りがともる瞬間は、カメラが着いてから
let cine = null, endingOn = false;
function setCine(cue) {
  cine = cue || null;
  if (R3) R3.setCine(cine);
}
function onLit() { confetti(150, true); SND.rare(); }   // 灯台の灯りがついたとき（render3d.js から呼ばれる）
function showEnding() { endingOn = true; dlg.start(STORY.ending, showEndCard); playBgm(); }
// エンディングのあとの話：島ごとに、2回目・3回目の相談が全員分終わった数だけ聞ける
const roundsCleared = () => [1, 2, 3, 4].reduce((n, ch) => n + [2, 3].filter(k => D.residents.filter(r => r.chapter === ch).every(r => roundDone(r, k))).length, 0);
let kyuT = 0;   // 前の話が終わった時刻。まとめて解決してあったときに、話が続けて出ないようにする
const kyuReady = () => S.cleared && S.kyu < Math.min(STORY.after.length, roundsCleared()) && (!kyuT || Date.now() - kyuT > (sideRequests().length ? 60000 : 8000));
function playKyu(i, next) {
  const a = STORY.after[i];
  dlg.start([{ who: "", text: "灯台から、キューの声が届いた。第" + (i + 1) + "話「" + a.title + "」" }].concat(a.lines.map(text => ({ who: "キュー", text }))), next);
}
// いまの相談のまとまりが、あと何件で終わって、キューの話が聞けるか
function kyuTail(r) {
  if (!S.cleared || S.kyu >= STORY.after.length) return "";
  const n = [2, 3].find(k => !roundDone(r, k));
  return "（あと" + D.residents.filter(o => o.chapter === r.chapter && !roundDone(o, n)).length + "件でキューの話）";
}
// すべて（相談・図鑑・島づくり）を終えたら、卒業証書と、ここでしかもらえないかざりをわたす
const allDone = () => S.cleared && S.kyu >= STORY.after.length && nextGoal().go === "deco";
function giveCert() {
  S.cert = Date.now(); S.decoHave.d_beacon = 1; save();
  dlg.start(STORY.cert.map(text => ({ who: "キュー", text })), () => { confetti(200, true); SND.rare(); showCert(); });
}
function showCert(back) {
  const d = new Date(S.cert), m = repStats(), prize = decoById("d_beacon");
  const li = (k, v) => `<li>${k} <b>${v}</b></li>`;
  openPanel(`<div class="cert"><p class="lfrom">デジタ島</p><h2>島の卒業証書</h2>
    <p><b>${esc(S.name)}</b> さん</p>
    <p>あなたは島の相談役として、住民の声に耳をかたむけ、情報の知恵で島と海のむこうをつなぎました。ここに、そのあゆみをたたえます。</p>
    <ul class="endstats">${li("解決した相談", solvedAll() + "件")}${li("集めた図鑑", m.dex + " / " + D.terms.length)}${li("連続正解の最高", S.best + "回")}${li("作った施設", S.built.length + "か所")}${li("魚を見せた回数", (S.wishN || 0) + "回")}${li("島のランク", esc(ISLAND_RANKS[Math.min(S.built.length, ISLAND_RANKS.length - 1)]))}</ul>
    <p>${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日<br>灯台の案内AI　キュー</p>
    <div class="prize"><span id="cpic"></span><span>記念のかざり「<b>${esc(prize.name)}</b>」<br><small>島の好きな場所に置けるよ</small></span></div></div>
    <div class="row">${decoLeft(prize.id) > 0 ? '<button class="btn" id="cdeco">島にかざる</button>' : ""}<button class="btn sub" id="cok">とじる</button></div>`, false);
  $("cpic").appendChild(itemCanvas(prize, 72));
  if ($("cdeco")) $("cdeco").onclick = () => { closePanel(); setDecoMode(true); };
  $("cok").onclick = () => { closePanel(); if (back) back(); };
}
function endCine() { endingOn = false; setCine(null); playBgm(); }
function showEndCard() {
  confetti(150, true); SND.rare();
  const m = repStats();
  const after = S.kyu < STORY.after.length ? "住民の2回目・3回目の相談を、島ごとに全員分解決するたびに、キューの新しい話が聞けます。全部やりとげると……？" : "";
  openPanel(`<div class="endcard"><p class="lfrom">ENDING</p><h2>デジタ島は「つながりの島」になった</h2>
    <p>${esc(S.name)}さん、島の相談役、おつかれさまでした。</p>
    <ul class="endstats"><li>解決した相談 <b>${m.done}</b></li><li>集めた図鑑 <b>${m.dex}</b> / ${D.terms.length}</li><li>島レベル <b>Lv.${level()}</b></li><li>島のランク <b>${esc(ISLAND_RANKS[Math.min(S.built.length, ISLAND_RANKS.length - 1)])}</b></li></ul>
    <p class="note">このゲームで学んだこと：情報Ⅰの4つの単元（情報社会の問題解決／コミュニケーションと情報デザイン／コンピュータとプログラミング／情報通信ネットワークとデータの活用）</p>
    <p class="lgoal">島ぐらしは、これからも続きます。${after ? esc(after) : "けいじばんの「ものがたり」から、いつでも読み返せます。"}</p></div>
    <div class="row"><button class="btn" id="endok">島にもどる</button></div>`, false);
  $("endok").onclick = () => { closePanel(); endCine(); };
}
// あそびかたは、はじめに全部話さず、必要になったときに1つずつ話す（S.tips がある、新しく始めた人だけ）
const TIPS = [
  { id: "fish", when: () => solvedAll() >= 1, lines: ["相談を解決すると、コインと記念品がもらえるよ。", "海をクリックすると釣りができるよ。浮きが沈んで「！」が出たら、すぐに画面をクリック！"] },
  { id: "board", when: () => solvedAll() >= 2, lines: ["右上の「けいじばん」では、島づくりができるよ。ものがたりと目的も、ここで読み返せるよ。"] }
];
function showTip() {
  const t = S.tips && TIPS.find(t => !S.tips[t.id] && t.when());
  if (!t) return;
  S.tips[t.id] = 1; save(); dlg.start(t.lines.map(text => ({ who: "", text })));
}
function announceArrival() {
  if (uiBusy() || !S.started || where !== "island") return;
  if (!S.sawLetter) { S.sawLetter = true; save(); return showLetter(() => dlg.start([{ who: "", text: "（島にとどいていた手紙を、もう一度読みなおした。）" }, { who: "", text: "目的：" + STORY.goal }])); }
  const piece = STORY.pieces.find(p => p.ch <= 4 && chapterDone(p.ch) && !(S.pieces || []).includes(p.ch));
  if (piece) {
    S.pieces = (S.pieces || []).concat(piece.ch); save(); hud();
    confetti(120, true); SND.rare();
    return dlg.start([{ who: "", text: "単元" + piece.ch + "の住民の相談を、すべて解決した！" }, { who: "", text: "どこからか、やわらかい光が集まってくる……。「記録のかけら」が目をさました！" }], () => showPiece(piece, piece.ch === 4 && !S.cleared ? playEnding : null));
  }
  if (!S.notified) S.notified = { 1: S.notifiedRound || 1 };
  for (const ch of [1, 2, 3, 4]) {
    if (arrivalQueue.length) break;
    const ur = unlockedRounds(ch);
    if (ur > (S.notified[ch] || 1)) {
      S.notified[ch] = ur; save(); confetti(60, true); SND.rare();
      const nm = AREA_NAME[ch] || "最初の島";
      return dlg.start([{ who: "", text: ur === 2 ? nm + "の住民たちから、新しい相談が届いているよ！（2回目の相談：前より少しむずかしい）" : nm + "の住民たちから、最後の相談が届いているよ！（3回目の相談：応用問題）" }, { who: "", text: "急がなくても大丈夫。左上の「ほかに」から、好きなときに会いに行けるよ。" }]);
    }
  }
  if (!arrivalQueue.length && kyuReady()) { const i = S.kyu; S.kyu++; save(); return playKyu(i, () => { kyuT = Date.now(); }); }
  if (!arrivalQueue.length && !S.cert && allDone()) return giveCert();
  if (!arrivalQueue.length) return showTip();
  const r = arrivalQueue.shift();
  S.arrived.push(r.id); save();
  confetti(90, true); SND.rare(); toast(r.name + "が引っ越してきた！");
  dlg.start([{ who: "", text: ("島レベルが上がって、" + (AREA_NAME[r.chapter] ? AREA_NAME[r.chapter] + "に" : "")) + r.name + "が引っ越してきた！" }, { who: r.name, text: r.arrive }, { who: "", text: "頭の「！」は相談のしるし。話しかけてみよう。" }]);
}
// 島レベル：相談の解決数と、博物館（図鑑）の揃い具合の両方を満たすとレベルが上がる。Lv.1 から始まる
// （住民の引っ越し：Lv.2 ゴロー、Lv.3 ケロ、Lv.4 村長、Lv.5〜9 アートの丘の住民、Lv.10〜14 からくり島の住民［それぞれ橋が必要］）
const LEVEL_RULES = [
  // 相談を解決すると、そのクイズで用語が2つずつ図鑑に入るので、釣りは少し足すだけで次に進める
  // レア（★3）は運に左右されるので、Lv.14〜19 は少なめにして、物語が止まらないようにする（全部集めるのは Lv.20 だけ）
  { done: 2, dex: 3, rare: 0 },    // Lv.2  ゴロー
  { done: 3, dex: 6, rare: 0 },    // Lv.3  ケロ
  { done: 4, dex: 9, rare: 0 },    // Lv.4  村長
  { done: 5, dex: 12, rare: 0 },   // Lv.5  ペン（アートの丘への橋が必要）
  { done: 6, dex: 15, rare: 1 },   // Lv.6  リリ
  { done: 7, dex: 18, rare: 1 },   // Lv.7  メェ
  { done: 8, dex: 21, rare: 1 },   // Lv.8  コア
  { done: 9, dex: 24, rare: 2 },   // Lv.9  パオ
  { done: 10, dex: 27, rare: 2 },  // Lv.10 ハム（からくり島への橋が必要）
  { done: 11, dex: 30, rare: 3 },  // Lv.11 モー
  { done: 12, dex: 33, rare: 3 },  // Lv.12 パン
  { done: 13, dex: 36, rare: 4 },  // Lv.13 カバオ
  { done: 14, dex: 39, rare: 4 },  // Lv.14 ワニタ
  { done: 15, dex: 42, rare: 4 },  // Lv.15 ワン（つながりの海への橋が必要）
  { done: 16, dex: 45, rare: 5 },  // Lv.16 シカノ
  { done: 17, dex: 48, rare: 5 },  // Lv.17 コッコ
  { done: 18, dex: 51, rare: 5 },  // Lv.18 モンキ
  { done: 19, dex: 54, rare: 6 },  // Lv.19 ミンゴ
  { done: 20, dex: 59, rare: 9 }   // Lv.20（最高：すべての相談と図鑑をコンプリート）
];
const MAX_LEVEL = LEVEL_RULES.length + 1;
function repStats() {
  const done = D.residents.filter(firstDone).length;
  const ids = Object.keys(S.dex).filter(id => termById(id));
  const rare = D.terms.filter(t => t.rarity === 3 && ids.includes(t.id)).length;
  return { done, dex: ids.length, rare };
}
function level() { const m = repStats(); let lv = 1; for (const r of LEVEL_RULES) { if (m.done >= r.done && m.dex >= r.dex && m.rare >= r.rare) lv++; else break; } return lv; }
function nextLevelText() {
  const lv = level(); if (lv >= MAX_LEVEL) return "島レベルは最高！";
  const r = LEVEL_RULES[lv - 1], m = repStats(), need = [];
  if (m.done < r.done) need.push("相談をあと" + (r.done - m.done) + "つ解決");
  if (m.dex < r.dex) need.push("博物館に魚をあと" + (r.dex - m.dex) + "種類");
  if (m.rare < r.rare) need.push("レア（★3）の魚をあと" + (r.rare - m.rare) + "種類");
  return "Lv." + (lv + 1) + "まで：" + need.join("・");
}
function hud() {
  $("coins").textContent = S.coins;
  const lv = level(); $("stars").textContent = "Lv." + lv;
  $("pieces").textContent = S.cleared ? "クリア！" : (S.pieces || []).length + " / " + STORY.pieces.length;
  if (S.started && lv > (S.lastLevel || 1)) { S.lastLevel = lv; save(); setTimeout(() => { toast("島レベルが Lv." + lv + " に上がった！"); confetti(70, true); SND.rare(); }, 600); }
  $("comboN").textContent = S.combo; $("combo").classList.toggle("on", S.combo >= 2);
  document.body.classList.toggle("playing", S.started);
  document.body.classList.toggle("lessonmode", !!lesson);   // コインや島レベルは、授業モードでは出さない
  if (S.started) checkArrivals();
}

// ---- つぎにすること（画面の左上に出す）----
// nextGoal は「つぎ」：物語が先に進むこと。sideGoal は「ほかに」：しなくても物語は進む、より道
// 返り値：{ text, go } go は押したときにすること：talk（住民 r に会いに行く）/ build（島づくりを開く）/ fish（釣りに行く）/ fac（施設 p で遊ぶ）/ deco（かざりつけ、または雑貨屋へ）
const sideRequests = () => D.residents.filter(r => firstDone(r) && hasRequest(r));   // 2回目・3回目の相談
function talkGoal(list, tail) {
  const r = list[0], q = S.quests[r.id], n = q ? (q.done ? roundNo(r) + 1 : roundNo(r)) : 1;
  return { text: (r.chapter > 1 ? AREA_NAME[r.chapter] + "の" : "") + r.name + "の" + (n > 1 ? n + "回目の" : "") + "相談に乗ろう" + (tail || (firstDone(r) && kyuTail(r)) || (list.length > 1 ? "（ほか" + (list.length - 1) + "人）" : "")), go: "talk", r };
}
function nextGoal() {
  const coin = n => S.coins >= n ? "作れるよ！" : "あと " + (n - S.coins) + " コイン";
  const first = D.residents.filter(r => hasRequest(r) && !firstDone(r)), side = sideRequests();
  if (first.length) return talkGoal(first);
  const lv = level(), wait = D.residents.find(r => !present(r));
  if (wait && lv >= wait.level && !chOpen(wait.chapter)) {
    const p = PROJECTS.find(p => p.id === CH_BRIDGE[wait.chapter]);
    // 橋のコインが足りないときは、お礼がもらえる相談を先に案内する
    if (S.coins < p.cost && side.length) return talkGoal(side, "（橋まで あと " + (p.cost - S.coins) + " コイン）");
    return { text: "「" + p.name + "」を作ろう（" + coin(p.cost) + "）", go: "build" };
  }
  const fishing = () => {
    if (lv >= MAX_LEVEL) return null;
    const r = LEVEL_RULES[lv - 1], m = repStats(), need = [];
    if (m.dex < r.dex) need.push("新しい魚をあと" + (r.dex - m.dex) + "種類");
    if (m.rare < r.rare) need.push("★3の魚をあと" + (r.rare - m.rare) + "種類");
    return need.length ? { text: "海で釣ろう：" + need.join("・") + (wait && lv + 1 === wait.level ? "で、新しい住民が来る" : "で Lv." + (lv + 1)), go: "fish" } : null;
  };
  const f = fishing();
  if (wait && f) return f;
  if (side.length) return talkGoal(side);
  if (f) return f;
  const p = PROJECTS.find(p => !built(p.id));
  if (p) return { text: "「" + p.name + "」を作ろう（" + coin(p.cost) + "）", go: "build" };
  return { text: "島を自由にかざろう（雑貨屋で「かざり」が買えるよ）", go: "deco" };
}
function sideGoal(main) {
  const w = S.wish, r = w && D.residents.find(r => r.id === w.r), t = w && termById(w.f);
  if (w && w.st === 2) return { text: r.name + "に" + t.fish + "を見せよう", go: "talk", r };
  if (w && w.st === 0) return { text: r.name + "が、何かお願いしたそう", go: "talk", r };
  const p = PROJECTS.find(p => facNew(p.id));
  if (p) return { text: p.name + "で遊んでみよう", go: "fac", p };
  const side = sideRequests();
  if (side.length && !(main.go === "talk" && firstDone(main.r))) return Object.assign(talkGoal(side), { text: side[0].name + "の" + (roundNo(side[0]) + (S.quests[side[0].id].done ? 1 : 0)) + "回目の相談" + (side.length > 1 ? "（ほか" + (side.length - 1) + "人）" : "") });
  if (w) return { text: t.fish + "を釣って、" + r.name + "に見せよう", go: "fish" };
  return null;
}
let goalNow = null, sideNow = null, goalT = 0;
function updateGoal(dt) {
  goalT -= dt; if (goalT > 0) return;
  goalT = 0.4;
  // 右上のボタン：セーブと音楽はおうちの中でも出す。けいじばんとかざりつけは島にいるときだけ
  const off = !S.started || !!cine, isle = where === "island" && !decoMode;
  $("tools").hidden = off; $("boardb").hidden = !isle;
  $("decob").hidden = !isle || !Object.keys(S.decoHave).length;
  $("goal").hidden = off || !isle;
  if ($("goal").hidden) return;
  checkWish();
  goalNow = nextGoal(); sideNow = sideGoal(goalNow);
  if ($("goalt").textContent !== goalNow.text) $("goalt").textContent = goalNow.text;
  $("sideb").hidden = !sideNow;
  if (sideNow && $("sidet").textContent !== sideNow.text) $("sidet").textContent = sideNow.text;
}
// 「つぎ」「ほかに」を押したとき：その行動をしに、自動で歩いて行く
function goGoal(side) {
  if (dlg.on) return dlg.advance();   // 会話の途中で押されたら、会話を進める（押しても何も起きない、とならないように）
  if (uiBusy() || where !== "island" || decoMode) return;
  const g = side ? sideNow = sideGoal(nextGoal()) : goalNow = nextGoal();
  if (!g) return;
  if (g.go === "fac") {   // いちばん近い所から行けるマスを選ぶ（花だんと街灯は、いくつかある）
    const d = t => Math.abs(t[0] - P.x) + Math.abs(t[1] - P.y);
    toast(g.p.name + "へ行こう"); return tapTile(...g.p.tiles.slice().sort((a, b) => d(a) - d(b))[0]);
  }
  if (g.go === "talk") { toast(g.r.name + "に会いに行こう"); return tapTile(g.r.x, g.r.y); }
  if (g.go === "fish") { const s = findShore(P.x, P.y); if (s) { toast("海へ釣りに行こう"); tapTile(s.sea[0], s.sea[1]); } return; }
  if (g.go === "build") return openBoard("build");
  if (DECO.some(d => decoLeft(d.id) > 0)) return setDecoMode(true);
  const b = buildings.find(b => b.id === "shop");
  toast("雑貨屋へ行こう"); tapTile(b.x, b.y);
  if (afterRoute) afterRoute = () => openShop("deco"); else if ($("panel").classList.contains("on")) openShop("deco");
}
$("goalb").onclick = () => goGoal();
$("sideb").onclick = () => goGoal(true);
$("boardb").onclick = () => { if (dlg.on) return dlg.advance(); if (!uiBusy()) openBoard("news"); };
$("saveb").onclick = () => {
  if (!S.started) return;
  if (save()) { SND.ok(); toast("セーブしたよ！"); }
  else if (!uiBusy()) dlg.start([{ who: "", text: "この端末のブラウザには、セーブできないみたい。" }, { who: "", text: "おうちのつくえで「島のあいことば」を発行して、メモしておいてね。" }]);
};
$("lvbtn").onclick = () => { if (S.started && !uiBusy()) openBoard("news"); };
$("bgmb").onclick = () => toggleBgm();
$("decob").onclick = () => { if (!uiBusy()) setDecoMode(true); };

// ================= 正解・不正解のごほうび =================
// コインは「初めての正解」と「間をあけた復習の正解」で多くもらえる（同じ問題の連打では稼げない）
function onCorrect(termId, firstCoins) {
  const now = Date.now(), isTerm = !!termById(termId), d = isTerm ? S.dex[termId] : null;
  let coins, label;
  if (!isTerm) { coins = firstCoins; label = ""; }
  else if (!d) { coins = firstCoins; label = "図鑑に登録！"; }
  else if (now - (d.last || 0) > 20 * 3600 * 1000) { coins = 50; label = "復習ボーナス！"; }
  else { coins = 10; label = ""; }
  S.combo++; S.best = Math.max(S.best, S.combo);
  const bonus = Math.min(S.combo - 1, 10) * 10;
  coins += bonus;
  S.coins += coins;
  if (isTerm) S.dex[termId] = Object.assign(d || { first: now }, { last: now });
  floatText("+" + coins + " コイン", "#e6a100");
  if (label) setTimeout(() => floatText(label, "#ff6f61"), 250);
  if (S.combo >= 3) setTimeout(() => floatText(S.combo + " コンボ！", "#5c8fbf"), 500);
  confetti(S.combo >= 5 ? 70 : 40, S.combo >= 5);
  SND.ok(); setTimeout(SND.coin, 200);
  hud(); save();
  return { coins, label };
}
function onWrong(q, mine, right) { S.combo = 0; missed(q, mine, right); hud(); save(); }

// ================= 入力と移動 =================
const keys = new Set();
const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
addEventListener("keydown", e => {
  if (e.target.matches("input,textarea")) return;
  if (crawl) {   // 記録のかけら：決定キーは、流れている間は早送り、終わったら閉じる
    if (e.key === "Escape" || e.key === "x") crawlEnd();
    else if (e.key === " " || e.key === "Enter" || e.key === "z") { if (e.target.closest(".cskip")) return; if (crawl.phase === "goal") { if (!e.repeat) crawlClose(); } else crawl.fast = true; }
    else return;
    return e.preventDefault();
  }
  if (KEYMAP[e.key]) { keys.add(KEYMAP[e.key]); e.preventDefault(); }
  if (e.key === " " || e.key === "Enter" || e.key === "z") { if (!e.repeat) pressA(); e.preventDefault(); }
  if (e.key === "Escape" || e.key === "x") pressB();
});
addEventListener("keyup", e => { if (crawl) crawl.fast = false; if (KEYMAP[e.key]) keys.delete(KEYMAP[e.key]); });

const facing = () => [P.x + DIRS[P.dir][0], P.y + DIRS[P.dir][1]];
const uiBusy = () => dlg.on || !!crawl || $("panel").classList.contains("on") || fish.state !== "off";
const inMap = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
function interactable(x, y) { if (where === "room") return fixedAt(x, y) || furnAt(x, y) >= 0; return npcAt(x, y) || isBuilding(x, y) || objAt(x, y) || !!projAt(x, y) || decoAt(x, y) >= 0 || (inMap(x, y) && map[y][x] === "~"); }

// ---- クリック（タップ）で移動する道順を探す（幅優先探索）----
// goals: たどり着きたいマスの一覧。いちばん近いものまでの道順を返す（見つからなければ null）
function findPath(goals) {
  const key = (x, y) => x + "," + y, goal = new Set(goals.map(([x, y]) => key(x, y)));
  if (goal.has(key(P.x, P.y))) return [];
  const prev = new Map([[key(P.x, P.y), null]]), q = [[P.x, P.y]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (prev.has(k) || solid(nx, ny)) continue;
      prev.set(k, [x, y]);
      if (goal.has(k)) { const path = [[nx, ny]]; let c = [x, y]; while (c && !(c[0] === P.x && c[1] === P.y)) { path.unshift(c); c = prev.get(key(c[0], c[1])); } return path; }
      q.push([nx, ny]);
    }
  }
  return null;
}
let route = [], afterRoute = null, dest = null;
function neighborsOf(tiles) {
  const out = [];
  tiles.forEach(([x, y]) => Object.values(DIRS).forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (!solid(nx, ny) && !out.some(o => o[0] === nx && o[1] === ny)) out.push([nx, ny]); }));
  return out;
}
function faceToward(tiles) {
  const t = tiles.find(([x, y]) => Math.abs(x - P.x) + Math.abs(y - P.y) === 1);
  if (!t) return false;
  const dx = t[0] - P.x, dy = t[1] - P.y;
  P.dir = dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up"; S.dir = P.dir;
  return true;
}
// 海をクリックしたとき：歩いて行ける岸のうち、クリックした所にいちばん近い岸と、そこから釣る海のマスを探す
// 同じ近さの岸がいくつかあれば、いまいる場所から近いほうを選ぶ（見つからなければ null）
const isSea = (x, y) => inMap(x, y) && map[y][x] === "~";
function findShore(tx, ty) {
  const seen = new Set([P.x + "," + P.y]), q = [[P.x, P.y]];
  const d2 = (x, y) => (x - tx) ** 2 + (y - ty) ** 2;
  let best = null, bestD = Infinity;
  for (let i = 0; i < q.length; i++) {   // いまいる場所から近い順に調べる
    const [x, y] = q[i], sea = [];
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (isSea(nx, ny)) sea.push([nx, ny]);
      if (!seen.has(k) && !solid(nx, ny)) { seen.add(k); q.push([nx, ny]); }
    }
    if (sea.length && d2(x, y) < bestD) {
      bestD = d2(x, y);
      best = { stand: [x, y], sea: sea.sort((a, b) => d2(...a) - d2(...b))[0] };
    }
  }
  return best;
}
// マスをクリック（タップ）したときの動き
function tapTile(x, y) {
  if (!S.started) return;
  if (dlg.on) return dlg.advance();
  if (fish.state !== "off") return fishPress();
  if (where === "room") return tapRoom(x, y);
  if ($("panel").classList.contains("on")) return;
  if (decoMode && decoTap(x, y)) return;
  // 海は、沖やマップの外をクリックしても、いちばん近い岸まで歩いて釣る
  const shore = !inMap(x, y) || isSea(x, y) ? findShore(x, y) : null;
  if (shore) [x, y] = shore.sea;
  if (!inMap(x, y)) return;
  const b = isBuilding(x, y);
  const target = b ? [] : [[x, y]];
  callee = npcAt(x, y) || null;
  if (b) for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) target.push([b.x + i, b.y + j]);
  if (solid(x, y)) {
    // 住民・建物・海などをクリック → 横まで歩いて、向いて、調べる
    const path = findPath(shore ? [shore.stand] : neighborsOf(target));
    if (!path) return toast("そこには近づけないみたい");
    route = path; dest = path.length ? path[path.length - 1] : null;
    afterRoute = () => { if (faceToward(target) && interactable(...facing())) pressA(); };
  } else {
    const path = findPath([[x, y]]);
    if (!path) return toast("そこには行けないみたい");
    route = path; dest = [x, y]; afterRoute = null;
  }
  if (!moveFrom && !route.length && afterRoute) { const f = afterRoute; afterRoute = null; f(); }
}

let moveFrom = null, moveT = 0, stepSound = 0;
function stepTo(nx, ny, k) {
  P.dir = k;
  if (solid(nx, ny)) { P.moving = false; route = []; afterRoute = null; dest = null; return; }
  moveFrom = [P.x, P.y]; moveT = 0; P.x = nx; P.y = ny; P.moving = true;
  if ((stepSound = (stepSound + 1) % 2) === 0) SND.step();
  if (where === "island") { S.px = nx; S.py = ny; S.dir = k; }
}
function updateMove(dt) {
  if (moveFrom) {
    moveT += dt * 5;   // 1秒で5マス
    P.t += dt;
    if (moveT >= 1) { P.fx = P.x; P.fy = P.y; moveFrom = null; }
    else { P.fx = moveFrom[0] + (P.x - moveFrom[0]) * moveT; P.fy = moveFrom[1] + (P.y - moveFrom[1]) * moveT; return; }
  }
  if (uiBusy()) { P.moving = false; return; }
  const k = ["up", "down", "left", "right"].find(k => keys.has(k));
  if (k) { route = []; afterRoute = null; dest = null; return stepTo(P.x + DIRS[k][0], P.y + DIRS[k][1], k); }
  if (route.length) {
    const [nx, ny] = route.shift(), dx = nx - P.x, dy = ny - P.y;
    return stepTo(nx, ny, dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up");
  }
  P.moving = false; dest = null;
  if (afterRoute) { const f = afterRoute; afterRoute = null; f(); }
}

// 画面のクリック（タップ）を受け取る
$("wrap").addEventListener("click", e => {
  // 画面（キャンバス）と会話の枠へのクリックだけを受け取る。
  // パネルの「次へ」などを押した直後は、その同じクリックがマップに届かないよう少しのあいだ無視する
  if (e.target.closest("#dialog")) return dlg.advance();
  if (e.target.tagName !== "CANVAS" || Date.now() - lastPanelClose < 400) return;
  if (dlg.on) return dlg.advance();
  if (fish.state !== "off") return fishPress();
  const t = R3 ? R3.pick(e.clientX, e.clientY) : pick2D(e.clientX, e.clientY);
  if (t) tapTile(t[0], t[1]);
});
function pick2D(cx, cy) {
  const r = cv.getBoundingClientRect();
  return [Math.floor((cx - r.left + camX) / TS), Math.floor((cy - r.top + camY) / TS)];
}

function pressA() {
  if (dlg.on) return dlg.advance();
  if (fish.state !== "off") return fishPress();
  if ($("panel").classList.contains("on")) return;
  if (!S.started) return;
  const [x, y] = facing();
  if (where === "room") return inspectRoom(x, y);
  if (decoMode) return;
  const r = npcAt(x, y); if (r) return talkTo(r);
  const b = isBuilding(x, y); if (b) return openBuilding(b.id);
  const o = objAt(x, y); if (o) return o.id === "board" ? openBoard() : o.id === "gacha" ? openGacha() : dlg.start([{ who: "", text: S.cleared && o.done || o.talk }]);
  const pj = projAt(x, y); if (pj) return openFacility(pj.id);
  const di = decoAt(x, y); if (di >= 0) return dlg.start([{ who: "", text: decoById(S.deco[di].id).talk }]);
  if (inMap(x, y) && map[y][x] === "~") return startFishing(x, y);
}
function pressB() {
  if (dlg.on) return dlg.advance(true);
  if (fish.state === "wait" || fish.state === "cast") { fish.state = "off"; return; }
  if ($("panel").classList.contains("on") && panelClosable) closePanel();
}

// ================= 会話 =================
const dlg = {
  on: false, lines: [], i: 0, shown: 0, done: null, timer: 0,
  start(lines, done) { this.lines = lines; this.i = 0; this.done = done || null; this.on = true; $("dialog").classList.add("on"); this.show(); },
  show() { const l = this.lines[this.i]; if (l.cue) setCine(l.cue); $("dname").textContent = l.who; this.shown = 0; this.full = l.text; $("dtext").textContent = ""; },
  tick(dt) {
    if (!this.on || this.shown >= this.full.length) return;
    this.timer += dt; while (this.timer > 0.03 && this.shown < this.full.length) { this.timer -= 0.03; this.shown++; if (this.shown % 3 === 0) SND.talk(); }
    $("dtext").textContent = this.full.slice(0, this.shown);
  },
  advance(skip) {
    if (this.shown < this.full.length) { this.shown = this.full.length; $("dtext").textContent = this.full; return; }
    this.i++;
    if (this.i < this.lines.length && !skip) return this.show();
    if (skip && this.i < this.lines.length) { if (cine) setCine(this.lines.filter(l => l.cue).pop().cue); this.i = this.lines.length; }
    this.on = false; $("dialog").classList.remove("on");
    const d = this.done; this.done = null; if (d) d();
  }
};

// ================= パネル（図鑑・ガチャなど）=================
let panelClosable = true;
function openPanel(html, closable = true) {
  panelClosable = closable;
  $("pcard").innerHTML = (closable ? '<button class="x" data-close aria-label="閉じる">×</button>' : "") + (lesson && lesson.back && !closable ? '<button class="lback" id="lback">◀ 一覧にもどる</button>' : "") + html;
  if ($("lback")) $("lback").onclick = () => openLesson(lesson.ch);
  $("panel").classList.add("on");
  $("pcard").scrollTop = 0;
  const c = $("pcard").querySelector("[data-close]"); if (c) c.onclick = closePanel;
}
let lastPanelClose = 0;
function closePanel() { $("panel").classList.remove("on"); holding = null; lastPanelClose = Date.now(); const p = $("pop"); if (p) p.remove(); }

function openBuilding(id) {
  if (id === "museum") return openDex();
  if (id === "house") return R3 ? enterRoom() : openHouse();
  if (id === "shop") return openShop("hat");
}

// ---- 用語図鑑（はくぶつかん）----
function fishCanvas(term, size) {
  const c = document.createElement("canvas"); const r = Math.min(devicePixelRatio || 1, 2);
  c.width = size * r; c.height = size * 0.6 * r; c.style.width = size + "px"; c.style.height = size * 0.6 + "px";
  const g = c.getContext("2d"); g.scale(r, r);
  g.scale(size / 100, size / 100); window.FISH_ART.draw(g, term.fish, term.color, term.rarity);
  return c;
}
function openDex() {
  const n = Object.keys(S.dex).length;
  const cards = D.terms.map((t, i) => {
    const got = S.dex[t.id];
    return `<button class="dex ${got ? "got" : ""}" data-i="${i}" ${got ? "" : "disabled"}>
      <span class="dexpic" data-p="${i}"></span><b>${got ? esc(t.name) : "？？？"}</b>
      <small>${got ? esc(t.fish) + "・" + "★".repeat(t.rarity) : "★".repeat(t.rarity)}</small></button>`;
  });
  openPanel(`<h2>はくぶつかん（用語図鑑）</h2>
    <p class="note">カメの館長「${n} / ${D.terms.length} 種類あつまったね。魚を釣って、クイズに正解すると登録されるよ。カードを押すと説明が読めるよ」</p>
    ${[1, 2, 3, 4].map(ch => `<h3>単元${ch}　${CH_NAME[ch]}${chOpen(ch) ? "" : "（" + AREA_NAME[ch] + "への橋ができると釣れるよ）"}</h3>
      <p class="note">${AREA_NAME[ch] || "最初の島"}の海で、出会いやすい魚たち</p>
      <div class="dexgrid">${D.terms.map((t, i) => t.ch === ch ? cards[i] : "").join("")}</div>`).join("")}
    <div id="dexdesc" class="desc"></div>`);
  D.terms.forEach((t, i) => {
    const slot = $("pcard").querySelector(`[data-p="${i}"]`);
    const c = fishCanvas(t, 64); if (!S.dex[t.id]) c.style.filter = "brightness(0) opacity(.25)";
    slot.appendChild(c);
  });
  $("pcard").querySelectorAll(".dex.got").forEach(b => b.onclick = () => {
    const t = D.terms[+b.dataset.i];
    const d = $("dexdesc"); d.innerHTML = `<b>${esc(t.name)}</b><p>${esc(t.desc)}</p>`; d.scrollIntoView({ block: "nearest" });
  });
}

// ---- カプセルマシン（ガチャ）----
const COST = 300, RATE = { SR: 5, R: 25, N: 70 }, PITY = 10;
// お店の家具・記念品・かざりは、3Dの模型を写したものをアイコンにする（3Dが使えない端末では、下の簡単な絵になる）
const deco2D = {};
const decoIcon2D = id => deco2D[id] || (deco2D[id] = itemCanvas(decoById(id), TS));
function itemCanvas(it, size) {
  const c = document.createElement("canvas"); const r = Math.min(devicePixelRatio || 1, 2);
  c.width = c.height = size * r; c.style.width = c.style.height = size + "px";
  const g = c.getContext("2d"); g.scale(r, r); const s = size / 64; g.scale(s, s);
  if (R3 && !GACHA.includes(it)) { g.drawImage(R3.thumb(it), 0, 0, 64, 64); return c; }
  g.fillStyle = it.color; g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2;
  const rr = (x, y, w, h, k) => { g.beginPath(); g.roundRect(x, y, w, h, k); g.fill(); g.stroke(); };
  const circ = (x, y, r2) => { g.beginPath(); g.arc(x, y, r2, 0, 7); g.fill(); g.stroke(); };
  switch (it.shape) {
    case "chair": rr(18, 10, 28, 24, 4); rr(14, 32, 36, 8, 3); g.fillRect(16, 40, 5, 16); g.fillRect(43, 40, 5, 16); break;
    case "rug": g.beginPath(); g.ellipse(32, 38, 26, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff8"; g.beginPath(); g.ellipse(32, 38, 15, 7, 0, 0, 7); g.fill(); break;
    case "plant": g.fillStyle = "#c08a5a"; rr(20, 36, 24, 20, 4); g.fillStyle = it.color; circ(32, 24, 12); circ(22, 30, 8); circ(42, 30, 8); break;
    case "shelf": rr(14, 8, 36, 50, 3); g.fillStyle = "#fff6"; for (let i = 0; i < 3; i++) g.fillRect(18, 14 + i * 15, 28, 10); g.fillStyle = "#e57373"; g.fillRect(20, 15, 4, 8); g.fillStyle = "#5c8fbf"; g.fillRect(26, 30, 4, 8); break;
    case "lamp": circ(32, 18, 12); g.fillStyle = "#8a5a3b"; g.fillRect(30, 28, 4, 22); rr(20, 50, 24, 6, 3); break;
    case "clock": circ(32, 32, 22); g.fillStyle = "#fff"; circ(32, 32, 16); g.strokeStyle = "#3b3226"; g.beginPath(); g.moveTo(32, 32); g.lineTo(32, 20); g.moveTo(32, 32); g.lineTo(41, 36); g.stroke(); break;
    case "cushion": rr(12, 24, 40, 28, 12); g.beginPath(); g.moveTo(16, 28); g.lineTo(18, 14); g.lineTo(26, 26); g.moveTo(48, 28); g.lineTo(46, 14); g.lineTo(38, 26); g.fill(); g.fillStyle = "#3b3226"; circ(26, 36, 2); circ(38, 36, 2); break;
    case "star": g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rad = i % 2 ? 11 : 24; g.lineTo(32 + Math.cos(a) * rad, 32 + Math.sin(a) * rad); } g.closePath(); g.fill(); g.stroke(); break;
    case "bowl": g.globalAlpha = 0.7; circ(32, 34, 20); g.globalAlpha = 1; g.fillStyle = "#ff8a65"; g.beginPath(); g.ellipse(30, 36, 7, 4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(36, 36); g.lineTo(42, 32); g.lineTo(42, 40); g.fill(); break;
    case "sofa": rr(8, 22, 48, 26, 8); const cs = ["#e36f8f", "#f2a65a", "#ffd84d", "#8ccf6a", "#7fb0d6"]; cs.forEach((cc, i) => { g.fillStyle = cc; g.fillRect(12 + i * 8, 26, 8, 8); }); g.fillStyle = "#8a5a3b"; g.fillRect(12, 48, 5, 8); g.fillRect(47, 48, 5, 8); break;
    case "diorama": g.fillStyle = "#c08a5a"; rr(8, 44, 48, 10, 3); g.fillStyle = it.color; g.beginPath(); g.ellipse(32, 42, 22, 7, 0, 0, 7); g.fill(); g.fillStyle = "#8ccf6a"; g.beginPath(); g.ellipse(32, 38, 14, 6, 0, 0, 7); g.fill(); g.fillStyle = "#4f9e53"; circ(28, 30, 6); g.fillStyle = "#e57373"; g.fillRect(36, 30, 7, 6); break;
    case "pc": rr(12, 12, 40, 28, 4); g.fillStyle = "#3b3226"; g.fillRect(16, 16, 32, 20); g.fillStyle = "#8ff"; g.fillRect(19, 19, 12, 3); g.fillRect(19, 25, 20, 3); g.fillStyle = it.color; rr(8, 44, 48, 8, 3); break;
    case "doll": case "photo": case "statue": {
      const k = it.shape === "statue";
      if (it.shape === "photo") { g.fillStyle = "#8a5a3b"; rr(8, 6, 48, 52, 3); g.fillStyle = "#cdeef5"; g.fillRect(13, 11, 38, 42); }
      g.save(); g.translate(32, 36); g.scale(1.3, 1.3); drawCritter(g, 0, 0, it.res.kind, k ? "#e6b422" : it.res.color, k ? "#c8961a" : it.res.accent, 0); g.restore(); break;
    }
    default: rr(12, 14, 40, 40, 8); g.fillStyle = "#fff"; g.font = "800 22px sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeText(it.name[0], 32, 42); g.fillText(it.name[0], 32, 42);
  }
  return c;
}
function rollItem() {
  let rar;
  if (S.pity >= PITY - 1) rar = "SR";
  else { const r = Math.random() * 100; rar = r < RATE.SR ? "SR" : r < RATE.SR + RATE.R ? "R" : "N"; }
  S.pity = rar === "SR" ? 0 : S.pity + 1;
  const pool = GACHA.filter(i => i.rarity === rar);
  return pool[Math.floor(Math.random() * pool.length)];
}
function openGacha() {
  const owned = GACHA.filter(haveN).length;
  openPanel(`<h2>カプセルマシン</h2>
    <div class="gacha"><div id="capsule" class="capsule"></div>
      <div><p>1回 <b>${COST}</b> コイン（いま <b id="gcoin">${S.coins}</b> コイン）</p>
      <p class="note">出る確率：SR ${RATE.SR}%・R ${RATE.R}%・N ${RATE.N}%<br>${PITY}回のうちに必ずSRが1つ出ます（あと${PITY - S.pity}回で確定）<br>カプセルの家具：${owned} / ${GACHA.length}</p>
      <div class="row"><button class="btn" id="pull" ${S.coins < COST ? "disabled" : ""}>回す</button><button class="btn sub" data-close2>やめる</button></div>
      ${S.coins < COST ? '<p class="note">コインが足りないよ。住民の相談に乗ったり、釣りをしたりして集めよう。</p>' : ""}</div></div>
    <div id="gres"></div>`);
  $("pcard").querySelector("[data-close2]").onclick = closePanel;
  $("pull").onclick = () => {
    if (S.coins < COST) return;
    S.coins -= COST; S.pulls++; hud(); $("gcoin").textContent = S.coins;
    const it = rollItem(); const isNew = !S.items[it.id];
    S.items[it.id] = (S.items[it.id] || 0) + 1; save();
    $("pull").disabled = true; panelClosable = false;
    const cap = $("capsule"); cap.className = "capsule shake " + it.rarity; tone([[440, 0.08, "square"], [494, 0.08, "square"], [523, 0.08, "square"]]);
    setTimeout(() => {
      cap.className = "capsule open " + it.rarity; panelClosable = true;
      const res = $("gres");
      res.innerHTML = `<div class="prize ${it.rarity}"><span class="ic"></span><div><span class="rar">${it.rarity}</span>${isNew ? '<span class="new">NEW!</span>' : ""}<br><b>${esc(it.name)}</b><br><span class="note">おうちの「もようがえ」で飾れるよ</span></div></div>
        <div class="row"><button class="btn" id="again" ${S.coins < COST ? "disabled" : ""}>もう1回（${COST}）</button><button class="btn sub" data-close3>おしまい</button></div>`;
      res.querySelector(".ic").appendChild(itemCanvas(it, 72));
      res.querySelector("[data-close3]").onclick = closePanel;
      $("again").onclick = openGacha;
      if (it.rarity === "SR") { confetti(90, true); SND.rare(); floatText("SR！", "#e6b422"); }
      else if (it.rarity === "R") { confetti(40); SND.ok(); } else SND.coin();
    }, 1300);
  };
}

// ---- 服と帽子のアイコン ----
function clothCanvas(w, size) {
  const c = document.createElement("canvas"); const r = Math.min(devicePixelRatio || 1, 2);
  c.width = c.height = size * r; c.style.width = c.style.height = size + "px";
  const g = c.getContext("2d"); g.scale(r * size / 64, r * size / 64);
  g.fillStyle = w.color; g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2;
  const fill = () => { g.fill(); g.stroke(); };
  if (w.slot === "hat") {
    if (w.style === "none") { g.strokeStyle = "#b9ab95"; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 18, 0, 7); g.moveTo(19, 45); g.lineTo(45, 19); g.stroke(); }
    if (w.style === "cap") { g.beginPath(); g.arc(30, 38, 18, Math.PI, 0); fill(); g.beginPath(); g.ellipse(48, 38, 12, 4, 0, 0, 7); fill(); }
    if (w.style === "knit") { g.beginPath(); g.arc(32, 40, 19, Math.PI, 0); fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(32, 18, 6, 0, 7); fill(); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(13, 36, 38, 5); }
    if (w.style === "straw") { g.beginPath(); g.ellipse(32, 42, 26, 7, 0, 0, 7); fill(); g.beginPath(); g.arc(32, 40, 14, Math.PI, 0); fill(); g.fillStyle = "#e53935"; g.fillRect(18, 35, 28, 4); }
    if (w.style === "bunny") { for (const x of [24, 40]) { g.beginPath(); g.ellipse(x, 24, 6, 16, 0, 0, 7); fill(); } g.fillStyle = "#f49ac1"; for (const x of [24, 40]) { g.beginPath(); g.ellipse(x, 24, 3, 11, 0, 0, 7); g.fill(); } g.strokeStyle = "#e36f8f"; g.lineWidth = 4; g.beginPath(); g.arc(32, 52, 18, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    if (w.style === "beret") { g.save(); g.translate(32, 32); g.rotate(-0.15); g.beginPath(); g.ellipse(0, 0, 23, 13, 0, 0, 7); fill(); g.fillRect(-2, -19, 4, 8); g.restore(); }
    if (w.style === "flower") { g.strokeStyle = w.color; g.lineWidth = 5; g.beginPath(); g.ellipse(32, 34, 22, 11, 0, 0, 7); g.stroke(); ["#ff8aa0", "#ffffff", "#ffd84d", "#b99cff", "#ff8aa0", "#ffd84d", "#ffffff", "#b99cff"].forEach((k, i) => { const a = i * Math.PI / 4; g.fillStyle = k; g.beginPath(); g.arc(32 + Math.cos(a) * 22, 34 + Math.sin(a) * 11, 6, 0, 7); g.fill(); }); }
    if (w.style === "headphone") { g.strokeStyle = w.color; g.lineWidth = 6; g.beginPath(); g.arc(32, 36, 19, Math.PI, 0); g.stroke(); for (const x of [8, 44]) { g.beginPath(); g.roundRect(x, 33, 12, 20, 5); g.fill(); } g.fillStyle = "#ff8a65"; g.fillRect(12, 38, 4, 10); g.fillRect(48, 38, 4, 10); }
    if (w.style === "crown") { g.beginPath(); g.moveTo(14, 46); g.lineTo(14, 22); g.lineTo(23, 34); g.lineTo(32, 18); g.lineTo(41, 34); g.lineTo(50, 22); g.lineTo(50, 46); g.closePath(); fill(); g.fillStyle = "#e53935"; g.beginPath(); g.arc(32, 38, 4, 0, 7); g.fill(); }
  } else {
    g.beginPath(); g.moveTo(20, 12); g.lineTo(8, 22); g.lineTo(14, 32); g.lineTo(20, 28); g.lineTo(20, w.style === "coat" ? 58 : 52); g.lineTo(44, w.style === "coat" ? 58 : 52); g.lineTo(44, 28); g.lineTo(50, 32); g.lineTo(56, 22); g.lineTo(44, 12); g.lineTo(38, 12); g.quadraticCurveTo(32, 20, 26, 12); g.closePath(); fill();
    if (w.style === "border") { g.save(); g.clip(); g.fillStyle = "#ffffff"; for (let y = 16; y < 56; y += 8) g.fillRect(0, y, 64, 4); g.restore(); }
    if (w.style === "hoodie") { g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(32, 14, 10, 5, 0, 0, 7); g.fill(); g.fillRect(24, 36, 16, 8); }
    if (w.style === "coat") { g.strokeStyle = "#9aa"; g.beginPath(); g.moveTo(32, 18); g.lineTo(32, 58); g.stroke(); g.fillStyle = "#7fb0d6"; g.fillRect(36, 30, 6, 6); }
  }
  return c;
}
function putOn(w) { S.look[w.slot] = w.id; save(); if (R3) R3.setLook(S.look); SND.ok(); }

// ---- おうちの中（3D）：歩く・調べる・もようがえ ----
const FURN_TALK = { chair: "すわり心地のいいイス。", rug: "ふかふかのラグ。上を歩けるよ。", plant: "葉っぱがつやつやしている。", shelf: "情報Ⅰの教科書が並んでいる。", lamp: "あたたかい光のスタンドライト。", clock: "チクタク…時間を大切に！", cushion: "ネコの形のクッション。かわいい。", starlight: "星の形にきらきら光っている。", bowl: "金魚がすいすい泳いでいる。", sofa: "にじ色のソファ。座ると元気が出る。", diorama: "デジタ島のミニチュア！よくできている。", goldpc: "金色にかがやくパソコン。パスワードは長くて推測されにくいものにしよう。" };
function enterRoom() {
  where = "room"; layout = false; sel = null; hold = null;
  route = []; afterRoute = null; dest = null; moveFrom = null;
  P.x = P.fx = DOOR[0]; P.y = P.fy = DOOR[1]; P.dir = "up";
  R3.setWorld("room"); R3.refreshRoom(S.room, null); roomUI(); SND.ok();
  toast("おうちに入った");
}
function exitRoom() {
  where = "island"; layout = false; sel = null; hold = null;
  route = []; afterRoute = null; dest = null; moveFrom = null;
  P.x = P.fx = 29; P.y = P.fy = 8; P.dir = "down"; S.px = 29; S.py = 8; S.dir = "down"; save();
  R3.setWorld("island"); roomUI();
}
function inspectRoom(x, y) {
  const f = fixedAt(x, y);
  if (f) return f.id === "closet" ? openHouse("closet") : f.id === "desk" ? openHouse("settings") : dlg.start([{ who: "", text: "ふかふかのベッド。今日もよくがんばったね。" }]);
  const i = furnAt(x, y);
  if (i >= 0) { const it = D.items.find(t => t.id === S.room[i].id); dlg.start([{ who: "", text: it.name + "。" + (FURN_TALK[it.id] || it.talk || "") }]); }
}
function tapRoom(x, y) {
  if ($("panel").classList.contains("on")) return;
  if (x < 0 || y < 0 || x >= RW || y >= RH) return;
  if (layout) return layoutTap(x, y);
  if (isDoor(x, y)) {
    const path = findPath([DOOR]); if (!path) return;
    route = path; dest = DOOR.slice(); afterRoute = exitRoom;
    if (!path.length) exitRoom();
    return;
  }
  if (solid(x, y)) {
    const f = fixedAt(x, y), target = f ? Array.from({ length: f.w }, (_, i) => [f.x + i, f.y]) : [[x, y]];
    const path = findPath(neighborsOf(target)); if (!path) return toast("そこには近づけないみたい");
    route = path; dest = path.length ? path[path.length - 1] : null;
    afterRoute = () => { if (faceToward(target)) inspectRoom(...facing()); };
    if (!path.length) { const f2 = afterRoute; afterRoute = null; f2(); }
    return;
  }
  const path = findPath([[x, y]]); if (!path) return toast("そこには行けないみたい");
  route = path; dest = [x, y]; afterRoute = null;
}
// もようがえ：家具を選ぶ → 床をクリックで移動。しまってある家具を選ぶ → 床をクリックで置く
function layoutTap(x, y) {
  const i = furnAt(x, y);
  const blocked = fixedAt(x, y) || isDoor(x, y) || (x === P.x && y === P.y);
  if (hold) {
    if (blocked || i >= 0) return toast(i >= 0 ? "そこには、ほかの家具があるよ" : "そこには置けないよ");
    S.room.push({ id: hold, x, y, r: 0 }); sel = S.room.length - 1; hold = null; SND.ok();
  } else if (sel !== null) {
    if (i === sel) sel = null;
    else if (i >= 0) sel = i;
    else if (blocked) return toast("そこには置けないよ");
    else { S.room[sel].x = x; S.room[sel].y = y; SND.ok(); }
  } else if (i >= 0) { sel = i; SND.talk(); }
  save(); R3.refreshRoom(S.room, sel); roomUI();
}
// ---- 島のかざりつけ：かざりを選ぶ → 島の地面をクリックで置く。置いたかざりをクリックで選び直せる ----
let decoMode = false, decoSel = null, decoHold = null;
function setDecoMode(on, hold) {
  decoMode = on; decoSel = null; decoHold = hold || null; goalT = 0; route = []; afterRoute = null; dest = null;
  if (on) residentsHome();
  refreshDeco(); roomUI();
}
function refreshDeco() { if (R3) R3.refreshDeco(S.deco, decoMode ? decoSel : null); }
// かざりつけ中のクリック。何もしないときは false を返し、ふつうに歩く
function decoTap(x, y) {
  const i = decoAt(x, y);
  if (decoHold) {
    const ng = decoNG(x, y); if (ng) { toast(ng); return true; }
    if (S.deco.length >= GOODS.DECO_MAX) { toast("島に置けるのは" + GOODS.DECO_MAX + "個までだよ"); return true; }
    S.deco.push({ id: decoHold, x, y }); SND.ok();
    if (decoLeft(decoHold) <= 0) decoHold = null;
  } else if (i >= 0) { decoSel = i === decoSel ? null : i; SND.talk(); }
  else if (decoSel !== null) {
    const ng = decoNG(x, y); if (ng) { toast(ng); return true; }
    S.deco[decoSel].x = x; S.deco[decoSel].y = y; SND.ok();
  } else return !inMap(x, y) || solid(x, y);
  save(); refreshDeco(); roomUI(); return true;
}
function decoUI(el) {
  const stock = DECO.filter(d => decoLeft(d.id) > 0), cur = decoSel !== null && S.deco[decoSel] ? decoById(S.deco[decoSel].id) : null;
  el.innerHTML = `<div class="rtop"><button class="btn rbtn" id="dend">かざりつけを終わる</button></div>
    <div class="rbar"><p class="rhint">${decoHold ? "置きたい地面をクリックしてね" : cur ? esc(cur.name) + "を選んでいます。地面をクリックで移動" : "下のかざりを選んで地面に置く／置いたかざりをクリックで選ぶ"}　<small>${S.deco.length} / ${GOODS.DECO_MAX}</small></p>
      ${cur ? '<button class="btn sub mini" id="dput">しまう</button>' : ""}
      <div class="tray">${stock.length ? stock.map(d => `<button class="titem ${decoHold === d.id ? "on" : ""}" data-h="${d.id}"><span class="ic"></span><small>${esc(d.name)} ×${decoLeft(d.id)}</small></button>`).join("") : '<span class="note">しまってあるかざりはないよ。雑貨屋で買えるよ</span>'}</div></div>`;
  el.querySelectorAll(".titem").forEach(b => { b.querySelector(".ic").appendChild(itemCanvas(decoById(b.dataset.h), 32)); b.onclick = () => { decoHold = decoHold === b.dataset.h ? null : b.dataset.h; decoSel = null; refreshDeco(); roomUI(); }; });
  $("dend").onclick = () => setDecoMode(false);
  if ($("dput")) $("dput").onclick = () => { S.deco.splice(decoSel, 1); decoSel = null; save(); refreshDeco(); roomUI(); };
}
function roomUI() {
  const el = $("roomui");
  if (where !== "room" && decoMode) { el.hidden = false; return decoUI(el); }
  if (where !== "room") { el.hidden = true; return; }
  el.hidden = false;
  const placed = id => S.room.filter(p => p.id === id).length;
  const stock = D.items.filter(i => haveN(i) - placed(i.id) > 0);
  const selItem = sel !== null && S.room[sel] ? D.items.find(i => i.id === S.room[sel].id) : null;
  el.innerHTML = `<div class="rtop"><button class="btn ${layout ? "" : "sub"} rbtn" id="rl">${layout ? "もようがえを終わる" : "もようがえ"}</button>${layout ? "" : '<button class="btn sub rbtn" id="rx">外に出る</button>'}</div>
    ${layout ? `<div class="rbar"><p class="rhint">${hold ? "置きたい床をクリックしてね" : selItem ? esc(selItem.name) + "を選んでいます。床をクリックで移動" : "置いてある家具をクリックで選ぶ／下の家具を選んで床に置く"}</p>
      ${selItem ? '<div class="row"><button class="btn sub mini" id="rrot">まわす</button><button class="btn sub mini" id="rput">しまう</button></div>' : ""}
      <div class="tray">${stock.length ? stock.map(i => `<button class="titem ${hold === i.id ? "on" : ""}" data-h="${i.id}"><span class="ic"></span><small>${esc(i.name)} ×${haveN(i) - placed(i.id)}</small></button>`).join("") : '<span class="note">しまってある家具はないよ。カプセルマシンや雑貨屋で集めよう</span>'}</div></div>` : ""}`;
  el.querySelectorAll(".titem").forEach(b => { b.querySelector(".ic").appendChild(itemCanvas(D.items.find(i => i.id === b.dataset.h), 32)); b.onclick = () => { hold = hold === b.dataset.h ? null : b.dataset.h; sel = null; R3.refreshRoom(S.room, sel); roomUI(); }; });
  $("rl").onclick = () => { layout = !layout; sel = null; hold = null; route = []; dest = null; R3.refreshRoom(S.room, null); roomUI(); };
  if ($("rx")) $("rx").onclick = () => { const path = findPath([DOOR]); if (path && path.length) { route = path; dest = DOOR.slice(); afterRoute = exitRoom; } else exitRoom(); };
  if ($("rrot")) $("rrot").onclick = () => { S.room[sel].r = ((S.room[sel].r || 0) + 1) % 4; save(); R3.refreshRoom(S.room, sel); };
  if ($("rput")) $("rput").onclick = () => { S.room.splice(sel, 1); sel = null; save(); R3.refreshRoom(S.room, null); roomUI(); };
}

// ---- 雑貨屋（服と帽子を買う・着がえる）----
const SHOP_TABS = [["hat", "帽子"], ["top", "服"], ["furn", "家具"], ["deco", "かざり"]];
function openShop(tab) {
  const wearTab = tab === "hat" || tab === "top";
  const list = wearTab ? WR.filter(w => w.slot === tab) : tab === "furn" ? GOODS.furniture : DECO.filter(d => !d.gift);
  const ware = w => {
    const buy = `<button class="btn mini" data-buy="${w.id}" ${S.coins < w.price ? "disabled" : ""}>買う</button>`;
    if (!wearTab) {
      const n = tab === "furn" ? haveN(w) : S.decoHave[w.id] || 0;
      return `<div class="ware" data-id="${w.id}"><span class="ic"></span><b>${esc(w.name)}</b><small>${w.price} コイン${n ? "・持っている " + n : ""}</small>${buy}</div>`;
    }
    const own = S.clothes.includes(w.id), worn = S.look[w.slot] === w.id;
    return `<div class="ware ${worn ? "worn" : ""}" data-id="${w.id}"><span class="ic"></span><b>${esc(w.name)}</b>
      <small>${own ? (worn ? "着ている" : "持っている") : w.price + " コイン"}</small>
      ${own ? `<button class="btn sub mini" data-wear="${w.id}" ${worn ? "disabled" : ""}>着る</button>` : buy}</div>`;
  };
  const say = { furn: "ここでしか買えない家具だよ。おうちの「もようがえ」で飾ってね", deco: "島の好きな場所に置けるよ。いくつ買ってもいいんだ" }[tab] || "いらっしゃい。買った服はここか、おうちのクローゼットで着がえられるよ";
  openPanel(`<h2>ざっかや</h2>
    <p class="note">アルパカの店主「${say}」　いま <b>${S.coins}</b> コイン</p>
    <div class="tabs">${SHOP_TABS.map(([k, n]) => `<button class="tab ${tab === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>
    ${tab === "deco" && Object.keys(S.decoHave).length ? '<div class="row" style="margin-bottom:10px"><button class="btn" id="dgo">島にかざる</button></div>' : ""}
    <div class="shelf">${list.map(ware).join("")}</div>`);
  const pc = $("pcard");
  list.forEach(w => pc.querySelector(`[data-id="${w.id}"] .ic`).appendChild(wearTab ? clothCanvas(w, 56) : itemCanvas(w, 56)));
  pc.querySelectorAll(".tab").forEach(b => b.onclick = () => openShop(b.dataset.t));
  pc.querySelectorAll("[data-wear]").forEach(b => b.onclick = () => { putOn(wear(b.dataset.wear)); openShop(tab); });
  if ($("dgo")) $("dgo").onclick = () => { closePanel(); setDecoMode(true); };
  pc.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
    const w = list.find(x => x.id === b.dataset.buy); if (S.coins < w.price) return;
    S.coins -= w.price;
    if (wearTab) S.clothes.push(w.id);
    else if (tab === "furn") S.items[w.id] = (S.items[w.id] || 0) + 1;
    else S.decoHave[w.id] = (S.decoHave[w.id] || 0) + 1;
    save(); hud(); SND.coin(); confetti(30);
    if (wearTab) putOn(w);
    const top = pc.scrollTop; openShop(tab); pc.scrollTop = top;
    toast(w.name + (wearTab ? "を買って、着てみた！" : "を買った！"));
  });
}

// ---- おうち（おへや＝家具の配置 / クローゼット / せってい）----
const ROOM_W = 8, ROOM_H = 6;
let holding = null;   // 手に持っている家具のID（配置モード）
function openHouse(tab = "room") {
  if (R3 && tab === "room") tab = "closet";
  const tabs = `<div class="tabs">${(R3 ? [["closet", "クローゼット"], ["settings", "せってい"]] : [["room", "おへや"], ["closet", "クローゼット"], ["settings", "せってい"]]).map(([k, n]) => `<button class="tab ${tab === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>`;
  let body = "";
  if (tab === "room") {
    const placed = id => S.room.filter(p => p.id === id).length;
    const stock = D.items.filter(i => haveN(i) - placed(i.id) > 0 || holding === i.id);
    body = `<p class="note" id="roommsg">${holding ? "置きたい床のマスをタップしてね。" : "下の家具を選んでから、床のマスをタップすると置けます。置いた家具をタップすると持ち上げられます。"}</p>
      <div class="room2"><div class="wallpaper"></div><div class="floor">${Array.from({ length: ROOM_W * ROOM_H }, (_, i) => `<button class="cell" data-c="${i}" aria-label="床 ${i % ROOM_W + 1}列 ${Math.floor(i / ROOM_W) + 1}行"></button>`).join("")}</div></div>
      <h3>しまってある家具</h3>
      <div class="tray">${stock.length ? stock.map(i => `<button class="titem ${holding === i.id ? "on" : ""}" data-h="${i.id}"><span class="ic"></span><small>${esc(i.name)} ×${haveN(i) - placed(i.id)}</small></button>`).join("") : '<p class="note">しまってある家具はないよ。カプセルマシンや雑貨屋で集めよう。</p>'}</div>
      ${holding ? '<div class="row"><button class="btn sub" id="putback">手に持っている家具をしまう</button></div>' : ""}`;
  } else if (tab === "closet") {
    body = `<p class="note">持っている服と帽子に着がえられます。新しい服は雑貨屋で買えます。</p>
      ${["hat", "top"].map(slot => `<h3>${slot === "hat" ? "帽子" : "服"}</h3><div class="shelf">${WR.filter(w => w.slot === slot && S.clothes.includes(w.id)).map(w => `<div class="ware ${S.look[slot] === w.id ? "worn" : ""}" data-id="${w.id}"><span class="ic"></span><b>${esc(w.name)}</b><button class="btn sub mini" data-wear="${w.id}" ${S.look[slot] === w.id ? "disabled" : ""}>${S.look[slot] === w.id ? "着ている" : "着る"}</button></div>`).join("")}</div>`).join("")}`;
  } else {
    body = `<p class="note">図鑑 ${Object.keys(S.dex).length}/${D.terms.length}・家具 ${D.items.filter(haveN).length}/${D.items.length}・最高コンボ ${S.best}</p>
    <h3>島のあいことば（ほかの端末で続きから遊ぶ）</h3>
    <p class="note">進み具合は、この端末のブラウザに自動で保存されています。ほかの端末で続きから遊ぶときは、下のどれかを使ってください。</p>
    <div class="row"><button class="btn" id="mk">あいことばを発行</button><button class="btn sub" id="cp" hidden>コピー</button><button class="btn sub" id="sf" hidden>セーブファイルを保存</button></div>
    <p class="note">「けいじばん」の学習の記録は、あいことばには入りません。端末を替える前に提出しよう。</p>
    <textarea id="code" rows="3" readonly hidden></textarea>
    <div id="qrbox" class="qrbox" hidden><div id="qr"></div><p class="note">ほかの端末のカメラでこのQRコードを読みとると、あいことばが表示されます。それをコピーして、タイトル画面の「あいことばで再開」に貼りつけてください。</p></div>
    <h3>設定</h3>
    <div class="row"><button class="btn sub" id="snd">効果音：${S.sound ? "オン" : "オフ"}</button><button class="btn sub" id="mus">音楽：${S.bgm ? "オン" : "オフ"}</button><button class="btn sub" id="rst">最初からやり直す</button></div>
    <p class="note" id="rstmsg"></p>`;
  }
  openPanel(`<h2>${esc(S.name)}のおうち</h2>${tabs}${body}`);
  const pc = $("pcard");
  pc.querySelectorAll(".tab").forEach(b => b.onclick = () => openHouse(b.dataset.t));
  if (tab === "room") {
    S.room.forEach(p => { const it = D.items.find(i => i.id === p.id); const cell = pc.querySelector(`[data-c="${p.y * ROOM_W + p.x}"]`); if (it && cell) { cell.appendChild(itemCanvas(it, 48)); cell.classList.add("has"); cell.setAttribute("aria-label", it.name); } });
    pc.querySelectorAll(".titem").forEach(b => { b.querySelector(".ic").appendChild(itemCanvas(D.items.find(i => i.id === b.dataset.h), 44)); b.onclick = () => { holding = holding === b.dataset.h ? null : b.dataset.h; openHouse("room"); }; });
    pc.querySelectorAll(".cell").forEach(b => b.onclick = () => {
      const c = +b.dataset.c, x = c % ROOM_W, y = Math.floor(c / ROOM_W);
      const here = S.room.findIndex(p => p.x === x && p.y === y);
      if (holding) {
        if (here >= 0) { const swap = S.room[here].id; S.room[here].id = holding; holding = swap; }   // 置いてある家具と入れかえる
        else { S.room.push({ id: holding, x, y }); holding = null; }
        SND.ok(); save(); openHouse("room");
      } else if (here >= 0) { holding = S.room[here].id; S.room.splice(here, 1); SND.talk(); save(); openHouse("room"); }
    });
    if ($("putback")) $("putback").onclick = () => { holding = null; openHouse("room"); };
  }
  if (tab === "closet") {
    WR.filter(w => S.clothes.includes(w.id)).forEach(w => pc.querySelector(`[data-id="${w.id}"] .ic`).appendChild(clothCanvas(w, 56)));
    pc.querySelectorAll("[data-wear]").forEach(b => b.onclick = () => { putOn(wear(b.dataset.wear)); openHouse("closet"); });
  }
  if (tab === "settings") {
    $("mk").onclick = async () => {
      const t = $("code"), code = await makeCode(); t.hidden = false; t.value = code; $("cp").hidden = false; t.select();
      const dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; if (dl) $("sf").hidden = false;
      try {
        await loadQR(); const q = $("qr"); q.textContent = ""; $("qrbox").hidden = false;
        new window.QRCode(q, { text: code, width: 220, height: 220, correctLevel: window.QRCode.CorrectLevel.L });
      } catch (e) { $("qrbox").hidden = true; }
    };
    $("sf").onclick = async () => { toast(await saveFile() ? "セーブファイルを保存しました" : "保存できませんでした。あいことばをコピーしてください"); };
    $("cp").onclick = () => { navigator.clipboard?.writeText($("code").value).then(() => toast("コピーしました"), () => toast("コピーできないので、文字を選んでコピーしてね")); };
    $("snd").onclick = () => { S.sound = !S.sound; save(); $("snd").textContent = "効果音：" + (S.sound ? "オン" : "オフ"); };
    $("mus").onclick = () => { toggleBgm(); $("mus").textContent = "音楽：" + (S.bgm ? "オン" : "オフ"); };
    let armed = false;
    $("rst").onclick = () => {
      if (!armed) { armed = true; $("rstmsg").textContent = "本当にやり直すなら、もう一度押してください（図鑑も家具も服も消えます）。"; $("rst").textContent = "本当にやり直す"; return; }
      S = fresh(); save(); closePanel(); boot();
    };
  }
}

// ---- けいじばん（お願い一覧・島レベル・引っ越し予告）----
function openBoard(tab = "news") {
  const s = level();
  const tabs = `<div class="tabs"><button class="tab ${tab === "news" ? "on" : ""}" data-t="news">おしらせ</button><button class="tab ${tab === "build" ? "on" : ""}" data-t="build">島づくり</button><button class="tab ${tab === "story" ? "on" : ""}" data-t="story">ものがたり</button><button class="tab" data-t="rec">学習の記録</button></div>`;
  let body;
  if (tab === "story") {
    const got = S.pieces || [];
    const nextP = STORY.pieces.find(p => !got.includes(p.ch));
    const nextText = got.length === 0 ? "最初の島の住民（単元1）の相談を、すべて解決しよう。" : (STORY.pieces.find(p => p.ch === got[got.length - 1]) || {}).next;
    body = `<p class="lgoal">目的：${esc(STORY.goal)}</p>
      <p>集めたかけら：<b>${got.length} / ${STORY.pieces.length}</b></p>
      ${nextP ? `<p class="note">次にやること：${esc(nextText || "")}</p>` : ""}
      ${S.cleared && S.kyu < STORY.after.length ? '<p class="note">住民の2回目・3回目の相談を、島ごとに全員分解決するたびに、キューの新しい話が聞けます。</p>' : ""}
      <div class="row">${S.cert ? '<button class="btn" id="reCert">卒業証書を見る</button>' : ""}<button class="btn sub" id="reLetter">Qからの手紙を読む</button>${S.cleared ? '<button class="btn sub" id="reEnd">エンディングをもう一度見る</button>' : ""}</div>
      <div class="pieces">${STORY.pieces.map(p => got.includes(p.ch) ? `<button class="pc got" data-p="${p.ch}"><b>${esc(p.title)}</b><span class="note">タップして読む</span></button>` : `<div class="pc"><b>記録のかけら ${p.ch}　？？？</b><span class="note">単元${p.ch}の住民の相談をすべて解決すると…</span></div>`).join("")}</div>
      ${S.cleared ? `<h3>キューの話（${S.kyu} / ${STORY.after.length}）</h3><div class="pieces">${STORY.after.map((a, i) => i < S.kyu ? `<button class="pc got" data-k="${i}"><b>第${i + 1}話「${esc(a.title)}」</b><span class="note">タップして読む</span></button>` : i === S.kyu ? `<div class="pc"><b>第${i + 1}話　？？？</b></div>` : "").join("")}</div>` : ""}`;
  } else if (tab === "build") {
    const n = (S.built || []).length;
    body = `<p>島のランク：<b>${ISLAND_RANKS[n]}</b>（施設 ${n} / ${PROJECTS.length}）　いま <b>${S.coins}</b> コイン</p>
      <div class="projs">${PROJECTS.map(p => {
        const done = built(p.id), ok = p.need();
        return `<div class="proj ${done ? "done" : ""}"><b>${esc(p.name)}</b><span class="note">${esc(p.desc)}</span>
          <span class="note">条件：${esc(p.needText)}　費用：${p.cost} コイン</span>
          ${done ? '<span class="badge">完成！</span>' : `<button class="btn mini" data-b="${p.id}" ${!ok || S.coins < p.cost ? "disabled" : ""}>${!ok ? "条件を満たすと作れる" : S.coins < p.cost ? "コインが足りない" : "作る"}</button>`}</div>`;
      }).join("")}</div>`;
  } else {
    const here = D.residents.filter(present), coming = D.residents.filter(r => !present(r));
    const qs = here.map(r => {
      const total = roundsOf(r).length, n = D.residents.length && (S.quests[r.id] ? roundNo(r) : 1), q = S.quests[r.id];
      const solved = q ? (q.done ? n : n - 1) : 0;
      const status = solved >= total ? "：すべて解決！" : hasRequest(r) ? "：相談があるよ" : "：次の相談はまだ";
      return `<li>${solved >= total ? "✔" : "・"} ${esc(r.name)}（単元${r.chapter}：${esc(r.topic)}）${total > 1 ? " " + solved + " / " + total + " 回" : ""}${status}</li>`;
    }).join("");
    const nextRound = [1, 2, 3, 4].filter(ch => D.residents.some(r => r.chapter === ch && present(r))).map(ch => {
      const nm = AREA_NAME[ch] || "最初の島", u = unlockedRounds(ch);
      return u === 1 ? nm + "：2回目の相談は、" + ROUND2_WHEN[ch] + "届きます。" : u === 2 ? nm + "：3回目（応用）は、" + nm + "の住民全員の2回目を解決すると届きます。" : nm + "：3回目（応用）まで届いています。";
    }).join("<br>");
    const up = coming.map(r => `<li>${esc(r.name)}（単元${r.chapter}：${esc(r.topic)}）：島レベル Lv.${r.level} で来る${s >= r.level ? "" : "（いま Lv." + s + "）"}${chOpen(r.chapter) ? "" : "・" + AREA_NAME[r.chapter] + "への橋も必要"}</li>`).join("") || "<li>島の住民は、これで全員そろったよ！</li>";
    body = `<p>島レベル：<b>Lv.${s}</b>（最高 Lv.${MAX_LEVEL}）<br><span class="note">相談の解決と、博物館の揃い具合（集めた魚の種類・レアの魚）の両方で上がります。</span><br><span class="note">${esc(nextLevelText())}　（いま：相談 ${repStats().done}・博物館 ${repStats().dex}種・レア ${repStats().rare}種）</span></p>
      ${S.wish && S.wish.st ? `<h3>魚を見たい住民</h3><p>${esc(D.residents.find(r => r.id === S.wish.r).name)}：「${esc(termById(S.wish.f).fish)}」を見てみたい${S.wish.st === 2 ? "（釣れたので、見せに行こう）" : ""}</p>` : ""}
      <h3>相談</h3><ul class="plain">${qs}</ul><p class="note">${nextRound}</p>
      <h3>引っ越し予告</h3><ul>${up}</ul>
      <h3>あそびかた</h3><ul><li>頭に「！」がある住民をクリックすると、相談に乗れます。</li><li>海をクリック（タップ）すると釣り。「！」が出たらすぐに画面をクリック！</li><li>コインで「島づくり」をすると、島が発展して新しい場所に行けるようになります。</li></ul>`;
  }
  openPanel(`<h2>けいじばん</h2>${tabs}${body}`);
  $("pcard").querySelectorAll(".tab").forEach(b => b.onclick = () => b.dataset.t === "rec" ? openRecord() : openBoard(b.dataset.t));
  if ($("reLetter")) $("reLetter").onclick = () => showLetter(() => openBoard("story"));
  if ($("reCert")) $("reCert").onclick = () => showCert(() => openBoard("story"));
  $("pcard").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { closePanel(); playKyu(+b.dataset.k, () => openBoard("story")); });
  if ($("reEnd")) $("reEnd").onclick = () => { closePanel(); showEnding(); };
  $("pcard").querySelectorAll("[data-p]").forEach(b => b.onclick = () => showPiece(STORY.pieces.find(p => p.ch === +b.dataset.p), () => openBoard("story")));
  $("pcard").querySelectorAll("[data-b]").forEach(b => b.onclick = () => buildProject(PROJECTS.find(p => p.id === b.dataset.b)));
}
function buildProject(p) {
  if (built(p.id) || !p.need() || S.coins < p.cost) return;
  S.coins -= p.cost; S.built.push(p.id); applyBuilt(); save(); hud(); closePanel();
  confetti(110, true); SND.rare();
  const lines = [{ who: "", text: "「" + p.name + "」が完成した！" }, { who: "", text: "島のランクが「" + ISLAND_RANKS[S.built.length] + "」になった！" }];
  if (p.id === "bridge2") lines.push({ who: "", text: "西の「からくり島」へ渡れるようになった！島レベルが上がると、単元3の住民たちが引っ越してくるよ。" }, { who: "", text: "海で、単元3の用語の魚も釣れるようになったよ。" });
  if (p.id === "bridge") lines.push({ who: "", text: "東の「アートの丘」へ渡れるようになった！単元2の住民たちが引っ越してくるよ。" }, { who: "", text: "海で、単元2の用語の魚も釣れるようになったよ。" });
  if (facNew(p.id)) lines.push({ who: "", text: p.name + "は、クリック（タップ）すると遊べるよ。「遊」のしるしを目じるしに、行ってみよう。" });
  dlg.start(lines);
}

// ================= 施設の遊び =================
// S.fac に、施設ごとの記録を入れる（まだ遊んでいない施設の記録はない）。文言は js/life.js
// water { d, n }：水やりをした日と回数　lamps { d, on }：今日の数をともした日と、いまの光り方　fort：運勢ごとの回数　sig：信号を読んだ日
const facNew = id => built(id) && ({ flowerbed: () => !S.fac.water, lamps: () => !S.fac.lamps, fountain: () => !(S.fac.fort || []).some(n => n), lighthouse: () => !S.fac.sig }[id] || (() => false))();   // 建てたあと、まだ一度も遊んでいない
const bloom = () => ((S.fac.water ? S.fac.water.n : 0) + 3) % 4;   // 0 芽、1 葉、2 つぼみ、3 満開
const lampsOn = () => S.fac.lamps ? S.fac.lamps.on : 15;
function refreshFac() { if (R3) R3.refreshFac({ bloom: bloom(), cycle: Math.floor(((S.fac.water ? S.fac.water.n : 0) + 3) / 4), lamps: lampsOn() }); }
function earn(n) { S.coins += n; floatText("+" + n + " コイン", "#e6a100"); SND.coin(); hud(); save(); }
function openFacility(id) {
  if (id === "flowerbed") return waterFlowers();
  if (id === "lamps") return openLamps();
  if (id === "fountain") return openFountain();
  if (id === "lighthouse") return openSignal();
}
// 花だん：1日1回の水やり。休んでも枯れない
function waterFlowers() {
  const w = S.fac.water || { d: 0, n: 0 }, day = dayNo();
  if (w.d === day) return dlg.start([{ who: "", text: "今日はもう水をやったよ。土がしっとりしている。" }, { who: "", text: "また明日、見に来よう。" }]);
  const full = bloom() === 3;
  S.fac.water = { d: day, n: w.n + 1 }; save(); refreshFac(); SND.ok(); confetti(24);
  const lines = full ? [{ who: "", text: "満開の花から種をとって、新しい種をまいた。" }] : [];
  lines.push({ who: "", text: "花だんに水をやった。" + LIFE.flower[bloom()] }, { who: "", text: "水やりの記録：" + (w.n + 1) + "回。" + (bloom() === 3 ? "きれいに咲いたお祝いに、100コインもらった！" : "明日も水をやると、もっと育つよ。") });
  dlg.start(lines, bloom() === 3 ? () => { earn(100); confetti(60); } : null);
}
// 街灯：4本の光る・光らないで、0〜15の数を表す。今日の数をともしたあとは、好きな数に変えられる
function openLamps() {
  const day = dayNo(), W = [8, 4, 2, 1], NAME = ["左上", "右上", "左下", "右下"], target = 1 + (day * 7 + 3) % 15;
  let v = S.fac.lamps && S.fac.lamps.d === day ? lampsOn() : 0;
  const done = () => !!S.fac.lamps && S.fac.lamps.d === day;
  openPanel(`<h2>街灯の2進数</h2><p class="note">4本の街灯は、光る（1）と光らない（0）で数を表せます。それぞれの重みは、8・4・2・1です。</p>
    <p class="count" id="ltgt"></p>
    <div class="bits four">${W.map((w, i) => `<button class="bitc" data-i="${i}"><small>${NAME[i]}・${w}</small><b></b></button>`).join("")}</div>
    <p class="bitsum">2進数 <b id="lbin"></b> ＝ 10進数 <b id="ldec"></b></p>
    <div class="row"><button class="btn" id="lset"></button></div>`);
  const upd = () => {
    $("pcard").querySelectorAll(".bitc").forEach((b, i) => { const on = !!(v & W[i]); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.querySelector("b").textContent = +on; });
    $("lbin").textContent = v.toString(2).padStart(4, "0"); $("ldec").textContent = v;
    $("ltgt").innerHTML = done() ? "今日の数はともしたよ！好きな光り方に変えてみよう。" : `今日の数は <b>${target}</b>`;
    $("lset").textContent = done() ? "この光り方にする" : "これで点灯";
  };
  $("pcard").querySelectorAll(".bitc").forEach(b => b.onclick = () => { v ^= W[+b.dataset.i]; SND.talk(); upd(); });
  $("lset").onclick = () => {
    if (done()) { S.fac.lamps.on = v; save(); refreshFac(); SND.ok(); return closePanel(); }
    if (v !== target) { SND.bad(); return popup("bad", "まだちがうみたい", `いまは ${v}。今日の数は ${target} だよ。大きい重みから順に、こえないように選ぼう。`, "もう一度"); }
    S.fac.lamps = { d: day, on: v }; refreshFac(); SND.ok(); confetti(50);
    const use = W.filter(w => v & w);
    popup("good", "街灯がともった！", `${v} ＝ ${use.join(" ＋ ")} だから、2進数では ${v.toString(2).padStart(4, "0")}。<br>4本あれば、0〜15の16通りを表せます。`, "OK", () => { closePanel(); earn(60); });
  };
  upd();
}
// 噴水：コインを投げてうらなう。確率と、自分の結果の割合をくらべられる
function openFountain() {
  const F = LIFE.fortune, COIN = 10;
  const n = S.fac.fort = S.fac.fort || F.map(() => 0);
  const draw = got => {
    const total = n.reduce((a, b) => a + b, 0);
    openPanel(`<h2>噴水のコインうらない</h2>
      ${got ? `<div class="prize ${got === F[0] ? "SR" : ""}"><div><span class="rar">${esc(got.name)}</span><br>${esc(got.text)}${got.coin ? `<br><b class="gain">${got.coin} コインが、流れてもどってきた！</b>` : ""}</div></div>` : '<p class="note">コインを1枚投げ入れて、今日の運勢をうらなおう。</p>'}
      <table class="dtable"><thead><tr><th>運勢</th><th>出る確率</th><th>あなたの結果</th></tr></thead><tbody>
      ${F.map((f, i) => `<tr><td>${esc(f.name)}</td><td>${f.p}%</td><td>${n[i]}回${total ? "（" + (n[i] / total * 100).toFixed(0) + "%）" : ""}</td></tr>`).join("")}</tbody></table>
      <p class="note">これまでに投げた回数：${total}回。回数が少ないうちは、結果の割合は確率とずれやすいよ。</p>
      <div class="row"><button class="btn" id="ftoss" ${S.coins < COIN ? "disabled" : ""}>${COIN}コインを投げる</button><button class="btn sub" id="fend">おしまい</button></div>`);
    $("fend").onclick = closePanel;
    $("ftoss").onclick = () => {
      if (S.coins < COIN) return;
      let r = Math.random() * 100, k = 0; while (k < F.length - 1 && (r -= F[k].p) >= 0) k++;
      S.coins -= COIN; n[k]++; tone([[900, 0.05], [600, 0.08], [1200, 0.12]]);
      if (F[k].coin) earn(F[k].coin); else { hud(); save(); }
      if (k === 0) { confetti(70, true); SND.rare(); }
      draw(F[k]);
    };
  };
  draw(null);
}
// 灯台：船からの光の信号（光る・光らないを3回）を読みとる。コインがもらえるのは1日1回
function openSignal() {
  const keys = shuffle(Object.keys(LIFE.signals)), code = keys[0], day = dayNo();
  let run = 0;
  openPanel(`<h2>船からの光の信号</h2><p class="note">沖の船が、光で合図を送っています。1回ごとに、光れば1、光らなければ0。3回の並びを、表と見くらべよう。</p>
    <div class="sig" id="sig" role="img" aria-label="船の灯り"></div>
    <div class="beats" aria-hidden="true"><span>1</span><span>2</span><span>3</span></div>
    <p class="count">船は、何と言っている？</p>
    <div class="choices" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${Object.keys(LIFE.signals).sort().map(k => `<button class="choice" data-k="${k}"><b>${k}</b>　${esc(LIFE.signals[k])}</button>`).join("")}</div>
    <div class="row"><button class="btn sub" id="sagain">信号をもう一度見る</button></div>`);
  const beats = [...$("pcard").querySelectorAll(".beats span")];
  const play = () => {
    const me = ++run, el = $("sig"), live = () => me === run && $("sig") === el && $("panel").classList.contains("on");
    const step = i => {
      if (!live()) return;
      beats.forEach((b, k) => b.classList.toggle("now", k === i)); el.classList.toggle("on", code[i] === "1");
      if (i < 3) setTimeout(() => { if (live()) { el.classList.remove("on"); beats.forEach(b => b.classList.remove("now")); setTimeout(() => step(i + 1), 250); } }, 750);
    };
    beats.forEach(b => b.classList.remove("now")); el.classList.remove("on");
    setTimeout(() => step(0), 700);
  };
  $("sagain").onclick = play; play();
  $("pcard").querySelectorAll(".choice").forEach(b => b.onclick = () => {
    if (b.dataset.k !== code) { b.classList.add("wrong"); b.disabled = true; SND.bad(); return popup("bad", "ちがうみたい…", "光ったのは何番目だったかな？もう一度見てみよう。", "もう一度見る", play); }
    run++; b.classList.add("right"); SND.ok(); confetti(40);
    const first = S.fac.sig !== day; S.fac.sig = day; save();
    popup("good", "信号が読めた！", `「${esc(LIFE.signals[code])}」という合図でした。<br>光る・光らないの2通りを3回使うと、2×2×2＝8通りの合図を作れます。${first ? "" : "<br>（コインがもらえるのは、1日1回だよ）"}`, "OK", () => { closePanel(); if (first) earn(60); });
  });
}

// ================= 住民の「この魚を見たい」=================
// S.wish：{ r 住民, f 用語（魚）, st } st は 0 まだ聞いていない → 1 釣るのを待っている → 2 釣れたので見せに行く
// S.wishAt：前のお願いが終わったときの { n 解決した相談の数, d 日 }。次のお願いは、相談を1つ解決するか、日が変わると届く
const solvedAll = () => D.residents.reduce((a, r) => { const q = S.quests[r.id]; return a + (q ? (q.round || 1) - (q.done ? 0 : 1) : 0); }, 0);
const wishFrom = r => S.wish && S.wish.r === r.id ? S.wish : null;
function checkWish() {
  if (S.wish || level() < 3 || (S.wishAt && S.wishAt.n === solvedAll() && S.wishAt.d === dayNo())) return;
  const who = D.residents.filter(r => present(r) && firstDone(r) && !hasRequest(r));
  const pool = D.terms.filter(t => t.rarity < 3 && chOpen(t.ch)), yet = pool.filter(t => !S.dex[t.id]);
  if (!who.length || !pool.length) return;
  const any = a => a[Math.floor(Math.random() * a.length)];
  S.wish = { r: any(who).id, f: any(yet.length ? yet : pool).id, st: 0 }; save();   // まだ図鑑にない魚を頼む（物語を進める釣りといっしょにできる）
}
function talkWish(r, w) {
  const t = termById(w.f);
  if (w.st < 2) {
    w.st = 1; save();
    return dlg.start([{ who: "", text: r.name + "は、海の魚を見るのが好きみたい。「" + t.fish + "」を見てみたいと言っている。" }, { who: "", text: "「" + t.fish + "」を釣ってクイズに正解したら、見せに来よう。いつでも大丈夫だよ。" }]);
  }
  S.wish = null; S.wishAt = { n: solvedAll(), d: dayNo() }; S.wishN = (S.wishN || 0) + 1; save();
  SND.rare(); confetti(60);
  dlg.start([{ who: "", text: r.name + "に「" + t.fish + "」を見せてあげた。目をかがやかせて、よろこんでいる！" }, { who: "", text: "この魚の用語は「" + t.name + "」。" + t.desc }, { who: "", text: "魚を見せてあげたのは、これで" + S.wishN + "回目。お礼に100コインもらった！" }], () => earn(100));
}

// ================= お願い（住民の相談）=================
function talkTo(r) {
  const w = wishFrom(r);
  if (w && (w.st !== 1 || !hasRequest(r))) return talkWish(r, w);
  const q = S.quests[r.id] || (S.quests[r.id] = { round: 1, step: 0, done: false });
  if (q.done) {
    const n = roundNo(r);
    if (n < roundsOf(r).length && n < unlockedRounds(r.chapter)) {
      q.round = n + 1; q.step = 0; q.done = false; q.ok = q.n = 0; save();
      toast(r.name + "の" + q.round + "回目の相談" + (q.round === 3 ? "（応用）" : "（むずかしい）"));
    } else return dlg.start([{ who: r.name, text: smallTalk(r) }]);
  }
  runSteps(r, q);
}
// 相談の「1回でできた数」。q.ok / q.n に、いまの回の分をためる。お礼が増えるだけで、まちがえても減らない
let stepMiss = 0;
const missed = (q, mine, right, sub) => { stepMiss++; SND.bad(); if (q) keepMiss(q, mine, right, sub); };

// ---- 学習の記録（shared/record.ts）：まちがえた問題の最初の答えと、単元ごとの一発正解の数 ----
// S.rec：{ 鍵: { c 単元, q 問題, m 最初の答え, r 正しい答え, a もう一度といて正解したか } }、S.tally：{ 単元: [一発正解, 全部] }、S.think：{ 単元: ふり返りの文 }
let recNow = null;   // いま解いている問題 { ch, who, key }
function keepMiss(q, mine, right, sub) {
  if (!recNow) return;
  const key = recNow.key + (sub == null ? "" : "_" + sub);
  if (!S.rec[key]) S.rec[key] = { c: recNow.ch, q: recNow.who + "：" + q, m: String(mine), r: right == null ? "" : String(right), a: false };
}
function keepDone(ok, n, solved = true) {
  if (!recNow) return;
  if (solved) for (const k in S.rec) if (k === recNow.key || k.startsWith(recNow.key + "_")) S.rec[k].a = true;
  const t = S.tally[recNow.ch] || (S.tally[recNow.ch] = [0, 0]); t[0] += ok; t[1] += n;
  recNow = null;
}
const THINK = {
  1: "問題を解決したあとに、結果をふり返る（評価する）のは、なぜ？",
  2: "音や絵を細かく記録するほど、データの量が大きくなるのは、なぜ？",
  3: "二分探索だと、はじから順に調べるより早く見つかるのは、なぜ？",
  4: "通信の途中で線が1本切れても、データが届くのは、なぜ？"
};
const REC_MAX = 20;   // 1つの単元で、記録にのせる問題の数（新しいものから）
function openRecord() {
  const chs = [1, 2, 3, 4].filter(ch => S.tally[ch] || Object.values(S.rec).some(e => e.c === ch));
  if (!chs.length) return toast("まだ記録がないよ。相談か釣りのクイズに答えると、ここにたまります");
  const parts = chs.map(ch => {
    const all = Object.values(S.rec).filter(e => e.c === ch), t = S.tally[ch] || [0, 0];
    return { title: `単元${ch} ${CH_NAME[ch]}`, score: `一発正解 ${t[0]} / ${t[1]}` + (all.length > REC_MAX ? `　（まちがえた問題は、新しい${REC_MAX}問だけのせています）` : ""),
      items: all.slice(-REC_MAX).map(e => ({ q: e.q, mine: e.m, right: e.r, again: e.a })), ask: THINK[ch], text: S.think[ch] || "" };
  });
  window.RECORD.openRecord(lesson ? "デジタ島ぐらし（授業モード）" : "デジタ島ぐらし", lesson ? "" : S.name, parts, () => { chs.forEach((ch, i) => { S.think[ch] = parts[i].text; }); save(); });
}
const starOf = q => { const k = q.n ? q.ok / q.n : 0; return k >= 0.9 ? 3 : k >= 0.6 ? 2 : 1; };
const STAR_BONUS = { 1: 0, 2: 0.15, 3: 0.3 };
// 相談のないときの会話：1回目は「今日のひとこと」。続けて話しかけると、相談のあとの話と順番に出る
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const talked = {};
function smallTalk(r) {
  const day = dayNo(), L = LIFE.daily[r.id] || [], t = talked[r.id] && talked[r.id].day === day ? talked[r.id] : (talked[r.id] = { day, n: 0 });
  const all = (L.length ? [L[(day + D.residents.indexOf(r) * 2) % L.length]] : []).concat(r.after);
  return all[t.n++ % all.length];
}

function runSteps(r, q) {
  const steps = roundsOf(r)[roundNo(r) - 1];
  const st = steps[q.step];
  if (!st) return;
  stepMiss = 0; recNow = { ch: r.chapter, who: r.name, key: `${r.id}_${roundNo(r)}_${q.step}` };
  // ok / n：この問題で、1回でできた数と全体の数。わたされなければ、1問として数える
  const nxt = (ok, n) => {
    if (st.t !== "sim") { const all = n || 1, good = n ? ok : stepMiss ? 0 : 1; q.n = (q.n || 0) + all; q.ok = (q.ok || 0) + good; keepDone(good, all, !(recNow && recNow.gave)); }
    q.step++; save(); runSteps(r, q);
  };
  if (st.t === "say") {
    const lines = []; let i = q.step;
    while (steps[i] && steps[i].t === "say") { lines.push({ who: r.name, text: steps[i].text }); i++; }
    return dlg.start(lines, () => { q.step = i; save(); runSteps(r, q); });
  }
  if (st.t === "spot") return openSpot(r, st, nxt);
  if (st.t === "judge") return openJudge(r, st, nxt);
  if (st.t === "order") return openOrder(r, st, nxt);
  if (st.t === "bits") return openBits(r, st, nxt);
  if (st.t === "rgb") return openRGB(r, st, nxt);
  if (st.t === "calc") return openCalc(r, st, nxt);
  if (st.t === "logic") return openLogic(r, st, nxt);
  if (st.t === "guess") return openGuess(r, st, nxt);
  if (st.t === "sim") return openSim(r, st, nxt);
  if (st.t === "route") return openRoute(r, st, nxt);
  if (st.t === "cipher") return openCipher(r, st, nxt);
  if (st.t === "quiz") {
    // 用語の問題（term）か、その場の問題（q）か
    const term = st.q ? { id: r.id + "_r" + roundNo(r) + "_" + q.step, q: st.q } : termById(st.term);
    return openQuiz(term, { who: r.name, hint: st.hint, retry: true, first: st.q ? 80 : 50 }, nxt);
  }
  if (st.t === "end" && lesson) return dlg.start([{ who: r.name, text: st.text }], () => lessonEnd(`${r.id}_${roundNo(r)}`, `${r.name}の${roundNo(r)}回目の相談`, q.ok || 0, q.n || 0));
  if (st.t === "end") {
    return dlg.start([{ who: r.name, text: st.text }], () => {
      const star = starOf(q), bonus = Math.round(st.coins * STAR_BONUS[star] / 10) * 10;
      q.done = true; S.coins += st.coins + bonus;
      const gift = D.items.find(i => i.gift === r.id && i.round === roundNo(r));
      save(); hud();
      floatText("+" + (st.coins + bonus) + " コイン", "#e6a100"); confetti(80, true); SND.rare();
      toast(r.name + "の" + (roundNo(r) > 1 ? roundNo(r) + "回目の" : "") + "相談を解決！");
      showGift(r, gift, { star, bonus, coins: st.coins, ok: q.ok || 0, n: q.n || 0 });
    });
  }
}

// ---- 相談のお礼：コインと、その住民だけの記念品（js/goods.js の gifts）----
function showGift(r, it, res) {
  openPanel(`<h2>${esc(r.name)}からのお礼</h2>
    <p class="stars" aria-label="星 ${res.star} つ">${"★".repeat(res.star)}${"☆".repeat(3 - res.star)}</p>
    <p>${res.n ? `1回でできた数 <b>${res.ok} / ${res.n}</b><br>` : ""}お礼 <b>${res.coins}</b> コイン${res.bonus ? `　＋　ひらめきボーナス <b class="gain">${res.bonus}</b> コイン` : ""}</p>
    <div class="prize ${it.rarity}"><span class="ic" id="gic"></span><div><span class="rar">${esc(r.name)}の記念品</span><br><b>${esc(it.name)}</b><br>
    <span class="note">お店では手に入らないよ。おうちの「もようがえ」で飾れるよ。</span></div></div>
    <div class="row"><button class="btn" id="gclose">ありがとう！</button></div>`, false);
  $("gic").appendChild(itemCanvas(it, 72));
  if (it.rarity === "SR") { confetti(90, true); SND.rare(); }
  $("gclose").onclick = closePanel;
}

// ---- 解説カード（画面の中央に出して、OKを押すまで閉じない）----
// kind: good（見つけた・正解）/ safe（大丈夫）/ bad（ちがう）
function popup(kind, title, body, okLabel, onOk) {
  const old = $("pop"); if (old) old.remove();
  const el = document.createElement("div"); el.id = "pop"; el.className = "popwrap";
  const mark = { good: "○", safe: "△", bad: "×" }[kind];
  el.innerHTML = `<div class="pop ${kind}" role="alertdialog" aria-labelledby="poptitle"><div class="popmark" aria-hidden="true">${mark}</div><h3 id="poptitle">${esc(title)}</h3><p>${body}</p><button class="btn" id="popok">${esc(okLabel || "OK")}</button></div>`;
  $("panel").appendChild(el);
  $("popok").focus();
  $("popok").onclick = () => { el.remove(); if (onOk) onOk(); };
}

// ---- イラストの場面（js/art.js）に、タップできるボタンを置く ----
function sceneArt(name, parts) {
  const B = (key, pos, inner) => {
    const i = parts.findIndex(p => p.key === key); if (i < 0) return "";
    const label = esc(parts[i].text);
    if (!pos) return `<button class="spot" data-i="${i}" aria-label="${label}">${inner || label}</button>`;
    return `<button class="spot hz" data-i="${i}" aria-label="${label}" style="left:${pos.l}%;top:${pos.t}%;width:${pos.w}%;height:${pos.h}%"></button>`;
  };
  return `<div class="artwrap">${window.ART[name](B)}</div>`;
}

// ---- ポスターのイラスト（パオの相談）：各部分がタップできる ----
function posterArt(parts) {
  const idx = k => parts.findIndex(p => p.key === k);
  const btn = (k, cls, inner) => `<button class="spot pz ${cls}" data-i="${idx(k)}" aria-label="${esc(parts[idx(k)].text)}">${inner}</button>`;
  const dense = Array.from({ length: 20 }, (_, i) => "まつりでは、絵のワークショップや音楽のステージ、屋台など、いろいろな楽しいイベントを予定しています。" .slice(0, 22 + (i % 4) * 3)).join("<br>");
  return `<div class="poster" role="group" aria-label="アートの丘まつりのポスター">
    <span class="splash s1"></span><span class="splash s2"></span><span class="splash s3"></span>
    ${btn("title", "pz-title", "アートの丘まつり")}
    ${btn("scatter", "pz-place", "場所：アートの丘 ひろば")}
    ${btn("dense", "pz-dense", `<b>内容</b><br>${dense}`)}
    ${btn("map", "pz-map", `<span class="m-sea"></span><span class="m-red"></span><span class="m-green"></span><span class="m-road"></span><span class="m-legend">赤い所が会場、緑の所が駐車場</span>`)}
    ${btn("pict", "pz-pict", `<svg viewBox="0 0 48 32" width="56" height="38" aria-hidden="true"><rect x="0" y="0" width="48" height="32" rx="4" fill="#2f5fd0"/><circle cx="15" cy="7" r="3.2" fill="#fff"/><path d="M11 12h8l-1 9h-6z" fill="#fff"/><rect x="12" y="21" width="2.4" height="8" fill="#fff"/><rect x="15.6" y="21" width="2.4" height="8" fill="#fff"/><circle cx="33" cy="7" r="3.2" fill="#fff"/><path d="M28 23l5-11 5 11z" fill="#fff"/><rect x="30.6" y="23" width="2.4" height="6" fill="#fff"/><rect x="33.2" y="23" width="2.4" height="6" fill="#fff"/><rect x="23.5" y="3" width="1" height="26" fill="#fff"/></svg><small>トイレ</small>`)}
    ${btn("date", "pz-date", "12月24日（土）10:00〜16:00")}
  </div>`;
}

// ---- あやしい所さがし ----
function openSpot(r, st, next) {
  let found = 0, first = 0, clean = true;   // first：ヒントも押しまちがいもなしで見つけた数
  // イラスト付きの場面：st.art の名前の絵（js/art.js）か、パオのポスター
  const art = st.art || st.parts.some(p => p.key);
  const html = st.art ? sceneArt(st.art, st.parts) : art ? posterArt(st.parts) : st.parts.map((p, i) => typeof p === "string"
    ? p.split(/(\n+|(?<=。))/).map(t => /[^\s、。]/.test(t) ? `<span class="spot" role="button" tabindex="0">${esc(t)}</span>` : esc(t)).join("")
    : `<span class="spot" role="button" tabindex="0" data-i="${i}">${esc(p.text)}</span>`).join("");
  const head = st.style === "sns"
    ? `<div class="snshead"><span class="ava"></span><b>${esc(st.head)}</b><span class="note">・1時間前</span></div>`
    : st.style === "poster" ? `<div class="mailhead">ポスターの中身（文章で説明しています）</div>` : `<div class="mailhead">受信トレイ</div>`;
  openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
    <p id="spotmsg" class="count">見つけた数 <b>0</b> / ${st.need}</p>
    ${art ? html : `<div class="doc ${st.style}">${head}<div class="body">${html}</div></div>`}
    <div class="foot"><p id="why" class="why" aria-live="polite" hidden></p><div class="row"><button class="btn sub" id="shint">ヒント</button><button class="btn" id="snext" disabled>次へ</button></div></div>`, false);
  // 解説は、下に固定した枠に出す（1か所ごとにOKを押さなくてよい）。押した所が枠にかくれたら、見える所まで動かす
  const why = (b, kind, title, text) => {
    const w = $("why"); w.hidden = false; w.className = "why " + kind; w.innerHTML = `<b>${esc(title)}</b>　${esc(text)}`;
    if (b.getBoundingClientRect().bottom > w.parentElement.getBoundingClientRect().top) b.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const msg = $("spotmsg"), finish = () => { closePanel(); next(first, st.need); };
  $("pcard").querySelectorAll(".spot").forEach(b => b.onclick = () => {
    const p = st.parts[+b.dataset.i];
    if (!p) { b.classList.add("safe"); clean = false; SND.talk(); return toast("ここは、あやしくないみたい"); }
    if (b.classList.contains("found")) return why(b, "good", "見つけた所", p.why);
    if (b.classList.contains("safe")) return why(b, "safe", "ここは大丈夫", p.why);
    if (!p.bad) keepMiss(st.title + "で、あやしい所や直したい所を探す", p.text, null);
    if (p.bad) {
      b.classList.add("found"); found++; if (clean) first++; clean = true; SND.ok(); confetti(16);
      msg.innerHTML = `見つけた数 <b>${found}</b> / ${st.need}`;
      const done = found >= st.need;
      if (done) $("snext").disabled = false;
      if (done) confetti(40);
      why(b, "good", done ? "全部見つけた！" : "見つけた！", p.why);
    } else { b.classList.add("safe"); clean = false; SND.talk(); why(b, "safe", "ここは大丈夫そう", p.why); }
  });
  $("pcard").querySelectorAll("span.spot").forEach(b => b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); b.click(); } });
  const scene = $("pcard").querySelector(".artwrap,.poster");
  if (scene) scene.addEventListener("click", e => { if (!e.target.closest(".spot")) toast("そこは、あやしくないみたい"); });
  $("shint").onclick = () => {
    clean = false;
    const left = [...$("pcard").querySelectorAll(".spot")].filter(b => b.dataset.i && st.parts[+b.dataset.i].bad && !b.classList.contains("found"));
    if (left[0]) { left[0].classList.remove("hint"); void left[0].offsetWidth; left[0].classList.add("hint"); left[0].scrollIntoView({ block: "center", behavior: "smooth" }); toast(r.name + "「光っている所、あやしくない？」"); }
  };
  $("snext").onclick = finish;
}

// ---- OK・NG 判定（1枚ずつ判定する）----
function openJudge(r, st, next) {
  // labels が2つなら card.ok（true＝1つ目）、3つ以上なら card.ans（何番目か）で答えを持つ
  // まちがえたカードは最後にもう一度出る。right は1回目で正解した数
  let i = 0, right = 0;
  const L = st.labels || ["OK", "NG"], N = st.cards.length, queue = st.cards.slice();
  const answerOf = c => c.ans != null ? c.ans : (c.ok ? 0 : 1);
  const show = () => {
    const c = queue[i], again = i >= N;
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
      <p class="count">${again ? "もう一度（のこり " + (queue.length - i) + " 枚）" : `${i + 1} 枚目 / ${N}`}　1回で正解 <b>${right}</b></p>
      <div class="jcard">${c.plot ? scatterSVG(c.plot, c.text) : ""}${esc(c.text)}</div>
      <div class="jbtns ${L.length > 2 ? "many" : L.some(l => l.length > 6) ? "long" : ""}">${L.map((l, k) => `<button class="jb ${L.length > 2 ? "jm" : k ? "ng" : "ok"}" data-k="${k}">${esc(l)}</button>`).join("")}</div>`, false);
    $("pcard").querySelectorAll(".jb").forEach(b => b.onclick = () => {
      const good = +b.dataset.k === answerOf(c);
      if (good) { if (!again) right++; SND.ok(); confetti(14); } else { queue.push(c); missed(st.title + "「" + c.text + "」", L[+b.dataset.k], L[answerOf(c)], st.cards.indexOf(c)); }
      const last = i === queue.length - 1;
      popup(good ? "good" : "bad", (good ? "正解！" : "ざんねん…") + "　答えは「" + L[answerOf(c)] + "」", esc(c.why) + (good ? "" : "<br><b>このカードは、あとでもう一度出るよ。</b>") + (last ? `<br><br><b>${N}問中 ${right}問、1回で正解！</b>` : ""), last ? "次へ" : "次のカード", () => { i++; if (last) { closePanel(); next(right, N); } else show(); });
    });
  };
  show();
}

// ---- 並べかえ（正しい順番にタップする）----
function openOrder(r, st, next) {
  const shuffled = shuffle(st.items.map((t, i) => i));
  let n = 0;
  openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
    <ol class="olist" id="olist"></ol>
    <div class="choices">${shuffled.map(i => `<button class="choice ${st.pics ? "withpic" : ""}" data-i="${i}">${st.pics ? `<span class="opic">${window.ART.pics[st.pics[i]]}</span>` : ""}<span>${esc(st.items[i])}</span></button>`).join("")}</div>`, false);
  $("pcard").querySelectorAll(".choice").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === n) {
      n++; b.remove(); SND.ok();
      const li = document.createElement("li"); li.textContent = st.items[i]; $("olist").appendChild(li);
      if (n === st.items.length) { confetti(60); popup("good", "正しい順番になった！", esc(st.done || "ふり返り（評価）で見つかった課題が、次の問題発見につながります。手順はくり返し回していくものです。"), "次へ", () => { closePanel(); next(); }); }
    } else { missed(st.title, `${n + 1}番目に「${st.items[i]}」を選んだ`, `${n + 1}番目は「${st.items[n]}」`); popup("bad", "その前に来るものがあるよ", n === 0 ? esc(st.first || "いちばん最初に来るのはどれかな？") : "「" + esc(st.items[n - 1]) + "」の次に来るのはどれかな？"); }
  });
}

// ---- 2進数カード（目標の数を作る）----
function openBits(r, st, next) {
  let ti = 0;
  const W = [128, 64, 32, 16, 8, 4, 2, 1];
  const show = () => {
    const target = st.targets[ti]; let on = W.map(() => 0);
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
      <p class="count">${ti + 1}問目 / ${st.targets.length}　目標 <b>${target}</b></p>
      <div class="bits">${W.map((w, i) => `<button class="bitc" data-i="${i}" aria-pressed="false"><small>${w}</small><b>0</b></button>`).join("")}</div>
      <p class="bitsum">2進数 <b id="bbin">00000000</b> ＝ 10進数 <b id="bdec">0</b></p>
      <div class="row"><button class="btn sub" id="bhint">ヒント</button><button class="btn" id="bok">これで決定</button></div>`, false);
    const upd = () => {
      $("pcard").querySelectorAll(".bitc").forEach((b, i) => { b.classList.toggle("on", !!on[i]); b.querySelector("b").textContent = on[i]; b.setAttribute("aria-pressed", !!on[i]); });
      $("bbin").textContent = on.join(""); $("bdec").textContent = W.reduce((a, w, i) => a + w * on[i], 0);
    };
    $("pcard").querySelectorAll(".bitc").forEach(b => b.onclick = () => { const i = +b.dataset.i; on[i] = 1 - on[i]; SND.talk(); upd(); });
    $("bhint").onclick = () => { let rest = target; const use = W.filter(w => rest >= w && (rest -= w, true)); popup("safe", "ヒント", `大きいカードから順に、目標をこえないように選ぼう。<br>${target} ＝ ${use.join(" ＋ ")}`); };
    $("bok").onclick = () => {
      const v = W.reduce((a, w, i) => a + w * on[i], 0);
      if (v !== target) { missed(`${target} を2進数で表す`, on.join(""), target.toString(2).padStart(8, "0"), ti); return popup("bad", "まだちがうみたい", `いまは ${v}。目標は ${target} だよ。${v > target ? "大きすぎるね。" : "まだ足りないね。"}`); }
      SND.ok(); confetti(30);
      const last = ti === st.targets.length - 1;
      popup("good", "正解！", `${target} を2進数で表すと <b>${on.join("").replace(/^0+(?=.)/, "")}</b>（8ビットでは ${on.join("")}）`, last ? "次へ" : "次の数", () => { ti++; if (last) { closePanel(); next(); } else show(); });
    };
  };
  show();
}

// ---- 光の三原色（赤・緑・青の光を重ねて色を作る）----
function openRGB(r, st, next) {
  let ti = 0;
  const NAME = { "110": "黄色", "011": "水色（シアン）", "101": "赤むらさき（マゼンタ）", "111": "白", "100": "赤", "010": "緑", "001": "青", "000": "黒（光なし）" };
  const show = () => {
    const tg = st.targets[ti], on = { r: 0, g: 0, b: 0 };
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
      <p class="count">${ti + 1}問目 / ${st.targets.length}　目標 <b>${esc(tg.name)}</b></p>
      <div class="rgbstage" aria-hidden="true"><span class="lamp lr"></span><span class="lamp lg"></span><span class="lamp lb"></span></div>
      <p class="bitsum">いまの色：<b id="cname">黒（光なし）</b></p>
      <div class="row rgbbtns"><button class="btn sub" data-c="r">赤の光</button><button class="btn sub" data-c="g">緑の光</button><button class="btn sub" data-c="b">青の光</button></div>
      <div class="row"><button class="btn" id="cok">これで決定</button></div>`, false);
    const upd = () => {
      ["r", "g", "b"].forEach(c => { $("pcard").querySelector(".l" + c).classList.toggle("on", !!on[c]); $("pcard").querySelector(`[data-c="${c}"]`).classList.toggle("lit", !!on[c]); });
      $("cname").textContent = NAME["" + on.r + on.g + on.b];
    };
    $("pcard").querySelectorAll("[data-c]").forEach(b => b.onclick = () => { on[b.dataset.c] = 1 - on[b.dataset.c]; SND.talk(); upd(); });
    $("cok").onclick = () => {
      if (on.r !== tg.r || on.g !== tg.g || on.b !== tg.b) { missed(`光を重ねて「${tg.name}」を作る`, NAME["" + on.r + on.g + on.b], [tg.r && "赤", tg.g && "緑", tg.b && "青"].filter(Boolean).join("＋") + "の光", ti); return popup("bad", "ちがう色になったみたい", `いまは「${NAME["" + on.r + on.g + on.b]}」。光を重ねると明るい色になるよ（加法混色）。`); }
      SND.ok(); confetti(30);
      const last = ti === st.targets.length - 1;
      const used = [tg.r && "赤", tg.g && "緑", tg.b && "青"].filter(Boolean).join("＋");
      popup("good", "できた！", `${used} の光で「${esc(tg.name)}」。光は重ねるほど明るくなり、3色すべてで白になります。`, last ? "次へ" : "次の色", () => { ti++; if (last) { closePanel(); next(); } else show(); });
    };
  };
  show();
}

// ---- 計算・記述（答えを入力する）----
function openCalc(r, st, next) {
  openPanel(`<h2>${esc(st.title)}</h2><p class="qtext">${esc(st.text)}</p>
    ${st.code ? `<pre class="code">${esc(st.code)}</pre>` : ""}
    ${st.table ? `<div class="scroll"><table class="dtable"><thead><tr>${st.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${st.table.rows.map(rw => `<tr>${rw.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    <div class="row calcrow"><input id="cin" inputmode="${/^\d+$/.test(st.answer) ? "numeric" : "text"}" autocomplete="off" aria-label="答え" placeholder="答えを入力"><span>${esc(st.unit || "")}</span></div>
    <p class="note" id="cmsg"></p>
    <div class="row"><button class="btn sub" id="chint">ヒント</button><button class="btn" id="cgo">答える</button></div>`, false);
  let miss = 0;
  const norm = v => v.normalize("NFKC").replace(/[\s,，]/g, "").toUpperCase();
  $("chint").onclick = () => popup("safe", "ヒント", esc(st.hint));
  $("cin").addEventListener("keydown", e => { if (e.key === "Enter") $("cgo").click(); });
  $("cin").addEventListener("input", () => { $("cmsg").textContent = ""; });
  $("cgo").onclick = () => {
    const v = norm($("cin").value);
    if (!v) { $("cmsg").textContent = "答えを入力してね。"; return; }
    if (v === norm(st.answer)) { SND.ok(); confetti(40); return popup("good", "正解！", esc(st.exp), "次へ", () => { closePanel(); next(); }); }
    miss++; missed(st.text + (st.code ? "\n" + st.code : ""), $("cin").value.trim() + (st.unit || ""), st.answer + (st.unit || ""));
    if (miss >= 3) recNow.gave = true;
    if (miss >= 3) return popup("bad", "答えを見てみよう", `正解は「${esc(st.answer)}${esc(st.unit || "")}」。<br>${esc(st.exp)}`, "次へ", () => { closePanel(); next(); });
    popup("bad", "ちがうみたい…", "ヒント：" + esc(st.hint) + `<br>（あと${3 - miss}回まちがえると、答えが表示されます）`, "もう一度");
  };
}

// ---- 論理回路（真理値表の出力をうめる）----
const GATES = {
  and: { f: (a, b) => a & b, two: true }, or: { f: (a, b) => a | b, two: true },
  not: { f: a => 1 - a, two: false }, nand: { f: (a, b) => 1 - (a & b), two: true },
  xor: { f: (a, b) => a ^ b, two: true }, nor: { f: (a, b) => 1 - (a | b), two: true }
};
function gateSVG(g) {
  // 回路記号（MIL記号）を簡単に描く。左が入力、右が出力
  const body = {
    and: '<path d="M60 20h30a30 30 0 0 1 0 60h-30z"/>',
    nand: '<path d="M60 20h30a30 30 0 0 1 0 60h-30z"/><circle cx="127" cy="50" r="7"/>',
    or: '<path d="M55 20q50 0 70 30q-20 30 -70 30q15 -30 0 -60z"/>',
    not: '<path d="M60 22l50 28l-50 28z"/><circle cx="117" cy="50" r="7"/>',
    xor: '<path d="M55 20q50 0 70 30q-20 30 -70 30q15 -30 0 -60z"/><path d="M45 20q15 30 0 60" fill="none"/>',
    nor: '<path d="M55 20q50 0 70 30q-20 30 -70 30q15 -30 0 -60z"/><circle cx="132" cy="50" r="7"/>'
  }[g];
  const out = { and: 120, nand: 134, or: 125, not: 124, xor: 125, nor: 139 }[g];
  const ins = GATES[g].two ? '<line x1="10" y1="35" x2="62" y2="35"/><line x1="10" y1="65" x2="62" y2="65"/><text x="2" y="30">A</text><text x="2" y="78">B</text>' : '<line x1="10" y1="50" x2="60" y2="50"/><text x="2" y="45">A</text>';
  return `<svg class="gate" viewBox="0 0 200 100" role="img" aria-label="${g.toUpperCase()}回路の記号"><g fill="#fff8e1" stroke="#3b3226" stroke-width="3">${body}</g><g stroke="#3b3226" stroke-width="3">${ins}<line x1="${out}" y1="50" x2="185" y2="50"/></g><g fill="#3b3226" font-size="16" font-weight="800" stroke="none">${GATES[g].two ? "" : ""}<text x="170" y="42">出力</text></g></svg>`;
}
function openLogic(r, st, next) {
  let ci = 0;
  const show = () => {
    const c = st.circuits[ci], G = GATES[c.gate];
    const rows = G.two ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]];
    const val = rows.map(() => null);
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
      <p class="count">${ci + 1}つ目 / ${st.circuits.length}　<b>${esc(c.name)}</b></p>
      ${gateSVG(c.gate)}
      <table class="tt"><thead><tr><th>A</th>${G.two ? "<th>B</th>" : ""}<th>出力</th></tr></thead><tbody>
      ${rows.map((rw, k) => `<tr><td>${rw[0]}</td>${G.two ? `<td>${rw[1]}</td>` : ""}<td><button class="ttb" data-k="${k}" aria-label="出力を選ぶ">？</button></td></tr>`).join("")}</tbody></table>
      <div class="row"><button class="btn sub" id="lhint">ヒント</button><button class="btn" id="lok">これで決定</button></div>`, false);
    $("pcard").querySelectorAll(".ttb").forEach(b => b.onclick = () => { const k = +b.dataset.k; val[k] = val[k] === 1 ? 0 : 1; b.textContent = val[k]; b.classList.toggle("on", val[k] === 1); SND.talk(); });
    $("lhint").onclick = () => popup("safe", "ヒント", esc(c.hint));
    $("lok").onclick = () => {
      if (val.some(v => v === null)) return popup("bad", "まだ空いている所があるよ", "出力の「？」を全部タップして、0か1を選ぼう。", "OK");
      const wrong = rows.filter((rw, k) => G.f(...rw) !== val[k]).length;
      if (wrong) { missed(c.name + "の真理値表をうめる", `出力の列を上から ${val.join("、")} にした`, `上から ${rows.map(rw => G.f(...rw)).join("、")}`, ci); return popup("bad", "ちがう所が " + wrong + " か所あるよ", "ヒント：" + esc(c.hint), "もう一度"); }
      SND.ok(); confetti(30);
      const last = ci === st.circuits.length - 1;
      popup("good", "正解！", esc(c.name) + "の真理値表が完成しました。" + (c.gate === "nand" ? "<br>NAND回路を組み合わせると、ほかのどんな論理回路も作れます。" : ""), last ? "次へ" : "次の回路", () => { ci++; if (last) { closePanel(); next(); } else show(); });
    };
  };
  show();
}

// ---- 番号当て（二分探索を体験する）----
function openGuess(r, st, next) {
  const start = () => {
    const target = 1 + Math.floor(Math.random() * st.max);
    let lo = 1, hi = st.max, used = 0;
    const log = [];
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
      <p class="count">のこり <b id="gleft">${st.tries}</b> 回　いまの範囲 <b id="grange">${lo}〜${hi}</b></p>
      <div class="gbar"><span id="gfill"></span></div>
      <div class="row calcrow"><input id="gin" inputmode="numeric" autocomplete="off" aria-label="番号" placeholder="番号を入力"><button class="btn" id="ggo">調べる</button></div>
      <p class="note" id="gmsg">まん中の番号から調べると、半分にしぼれるよ。</p>
      <ol class="glog" id="glog"></ol>`, false);
    const upd = () => { $("gleft").textContent = st.tries - used; $("grange").textContent = lo + "〜" + hi; const f = $("gfill"); f.style.left = ((lo - 1) / st.max * 100) + "%"; f.style.width = ((hi - lo + 1) / st.max * 100) + "%"; };
    upd();
    $("gin").addEventListener("keydown", e => { if (e.key === "Enter") $("ggo").click(); });
    $("ggo").onclick = () => {
      const v = parseInt($("gin").value.normalize("NFKC"), 10);
      if (!(v >= 1 && v <= st.max)) { $("gmsg").textContent = "1〜" + st.max + "の番号を入力してね。"; return; }
      used++; $("gin").value = "";
      const li = document.createElement("li");
      if (v === target) {
        li.textContent = v + " → 見つけた！"; $("glog").appendChild(li); SND.ok(); confetti(50);
        return popup("good", used + "回で見つけた！", `答えは ${target} でした。まん中と比べて範囲を半分ずつにしぼる方法を<b>二分探索</b>といいます。${st.max}冊なら、最大${st.tries}回で必ず見つかります。`, "次へ", () => { closePanel(); next(); });
      }
      if (v < target) lo = Math.max(lo, v + 1); else hi = Math.min(hi, v - 1);
      li.textContent = v + " → もっと" + (v < target ? "大きい" : "小さい"); $("glog").appendChild(li); SND.talk(); upd();
      $("gmsg").textContent = "次は、" + lo + "〜" + hi + " のまん中あたり（" + Math.floor((lo + hi) / 2) + "）を調べてみよう。";
      if (used >= st.tries) { missed(st.title, `${st.tries}回以内に見つけられなかった`, "いつも範囲のまん中を調べる"); popup("bad", st.tries + "回では見つからなかった…", `答えは ${target} でした。いつも範囲の「まん中」を調べると、${st.tries}回以内で必ず見つかります。もう一度やってみよう。`, "もう一度", start); }
    };
  };
  start();
}

// ---- サイコロのシミュレーション ----
function openSim(r, st, next) {
  const F = st.faces || 6, labels = st.labels || Array.from({ length: F }, (_, i) => String(i + 1));
  const cnt = Array(F).fill(0), verb = F === 2 ? "投げ" : "ふ", done = F === 2 ? "投げた" : "ふった", frac = F === 2 ? "2分の1（50%）" : "6分の1（約16.7%）";
  let total = 0;
  openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
    <p class="count">${done}回数 <b id="stotal">0</b> 回</p>
    <div class="dice${F === 2 ? " coin" : ""}">${cnt.map((c, i) => `<div class="drow"><span>${esc(labels[i])}</span><div class="dtrack"><i id="db${i}"></i><em style="left:${100 / F * (F === 2 ? 1 : 3)}%"></em></div><b id="dp${i}">0%</b></div>`).join("")}</div>
    <p class="note">点線は ${frac} の位置です。</p>
    <div class="row"><button class="btn sub" data-n="10">10回${verb}る</button><button class="btn sub" data-n="100">100回${verb}る</button><button class="btn sub" data-n="1000">1000回${verb}る</button></div>
    <div class="row"><button class="btn" id="snext2" disabled>次へ</button></div>`, false);
  const draw = () => {
    $("stotal").textContent = total;
    cnt.forEach((c, i) => { const p = total ? c / total * 100 : 0; $("db" + i).style.width = Math.min(100, p * (F === 2 ? 1 : 3)) + "%"; $("dp" + i).textContent = p.toFixed(1) + "%"; });
  };
  $("pcard").querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    for (let k = 0; k < +b.dataset.n; k++) cnt[Math.floor(Math.random() * F)]++;
    total += +b.dataset.n; SND.talk(); draw();
    if (total >= st.need && $("snext2").disabled) { $("snext2").disabled = false; SND.ok(); popup("good", total + "回" + done + "！", "回数が少ないうちは出かたがバラバラですが、回数を増やすほど、どれも" + frac + "に近づきます。これを<b>大数の法則</b>といいます。", "OK"); }
  });
  $("snext2").onclick = () => { closePanel(); next(); };
}

// ---- 散布図（判定カード用）：正の相関・負の相関・相関なし ----
function scatterSVG(kind, label) {
  let sd = kind.length * 97 + 13; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pts = Array.from({ length: 24 }, () => { const x = rr(); const n = (rr() - 0.5) * 0.35; const y = kind === "pos" ? x + n : kind === "neg" ? 1 - x + n : rr(); return [x, Math.min(1, Math.max(0, y))]; });
  return `<svg class="scatter" viewBox="0 0 220 160" role="img" aria-label="${esc(label)}の散布図"><line x1="24" y1="140" x2="210" y2="140" stroke="#3b3226" stroke-width="2"/><line x1="24" y1="140" x2="24" y2="8" stroke="#3b3226" stroke-width="2"/>${pts.map(([x, y]) => `<circle cx="${30 + x * 172}" cy="${134 - y * 120}" r="4.5" fill="#5c8fbf"/>`).join("")}</svg>`;
}

// ---- パケットの経路をつくる（中継所を順にタップ）----
const NET = {
  nodes: { S: [20, 100, "島"], A: [80, 40, "A"], B: [80, 160, "B"], C: [160, 100, "C"], D: [240, 40, "D"], E: [240, 160, "E"], F: [320, 100, "海のむこう"] },
  links: [["S", "A"], ["S", "B"], ["A", "C"], ["B", "C"], ["A", "D"], ["C", "D"], ["C", "E"], ["B", "E"], ["D", "F"], ["E", "F"]]
};
function openRoute(r, st, next) {
  let ti = 0;
  const show = () => {
    const task = st.tasks[ti], broken = task.broken || [];
    const isBroken = (a, b) => broken.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const linked = (a, b) => NET.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) && !isBroken(a, b);
    let path = ["S"];
    openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(task.note || st.intro)}</p>
      <p class="count">${ti + 1}回目 / ${st.tasks.length}</p>
      <svg class="net" viewBox="0 0 340 200" role="group" aria-label="ネットワークの図"><g id="nlinks"></g><g id="nnodes"></g></svg>
      <p class="note" id="rmsg">いまの道：島</p>
      <div class="row"><button class="btn sub" id="rreset">やり直す</button></div>`, false);
    const draw = () => {
      $("nlinks").innerHTML = NET.links.map(([a, b]) => { const [x1, y1] = NET.nodes[a], [x2, y2] = NET.nodes[b]; const on = path.some((p, k) => k > 0 && ((path[k - 1] === a && p === b) || (path[k - 1] === b && p === a))); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${isBroken(a, b) ? "lk broken" : on ? "lk on" : "lk"}"/>`; }).join("") +
        broken.map(([a, b]) => { const [x1, y1] = NET.nodes[a], [x2, y2] = NET.nodes[b]; return `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 6}" class="cut">×</text>`; }).join("");
      $("nnodes").innerHTML = Object.entries(NET.nodes).map(([k, [x, y, nm]]) => `<g class="nd ${path.includes(k) ? "on" : ""} ${k === "S" || k === "F" ? "end" : ""}" data-k="${k}" tabindex="0" role="button" aria-label="${nm}"><circle cx="${x}" cy="${y}" r="${k === "S" || k === "F" ? 20 : 16}"/><text x="${x}" y="${y + 5}">${k === "S" ? "島" : k === "F" ? "宛先" : k}</text></g>`).join("");
      $("rmsg").textContent = "いまの道：" + path.map(k => NET.nodes[k][2]).join(" → ");
      $("nnodes").querySelectorAll(".nd").forEach(g => g.onclick = () => tap(g.dataset.k));
    };
    const tap = k => {
      const last = path[path.length - 1];
      if (path.includes(k)) return;
      if (!linked(last, k)) { missed(st.title, `「${NET.nodes[last][2]}」から「${NET.nodes[k][2]}」へ進もうとした`, "線でつながっている、切れていない所へ進む", ti); return popup("bad", "そこには直接つながっていないよ", isBroken(last, k) ? "その線は切れています。別の中継所を通ろう。" : "いまいる「" + NET.nodes[last][2] + "」と線でつながっている所を選ぼう。"); }
      path.push(k); SND.talk(); draw();
      if (k === "F") {
        SND.ok(); confetti(40);
        const lastTask = ti === st.tasks.length - 1;
        popup("good", "届いた！", (broken.length ? "線が切れていても、別の道を通って届けられました。データを小さなパケットに分け、ルータが道を選んで中継するので、ネットワークの一部がこわれても通信を続けられます。" : "ルータ（中継所）が、宛先に向かう次の行き先を選んで、パケットを中継していきます。") + `<br>（通った道：${path.map(x => NET.nodes[x][2]).join(" → ")}）`, lastTask ? "次へ" : "次へすすむ", () => { ti++; if (lastTask) { closePanel(); next(); } else show(); });
      }
    };
    $("rreset").onclick = () => { path = ["S"]; draw(); };
    draw();
  };
  show();
}

// ---- 暗号の解読（シーザー暗号：アルファベットをずらす）----
function openCipher(r, st, next) {
  let k = 0;
  const dec = n => st.cipher.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 - n + 26) % 26 + 65));
  openPanel(`<h2>${esc(st.title)}</h2><p class="note">${esc(st.intro)}</p>
    <p class="cipher">暗号文：<b>${esc(st.cipher)}</b></p>
    <div class="row ciph"><button class="btn sub" id="ckm" aria-label="ずらす数を1へらす">◀</button><span>ずらす数（鍵）<b id="ckey">0</b></span><button class="btn sub" id="ckp" aria-label="ずらす数を1ふやす">▶</button></div>
    <p class="cipher">読みかえた文：<b id="cplain">${esc(dec(0))}</b></p>
    <p class="note">ヒント：アルファベットを前に何文字かもどすと、ローマ字の日本語になるよ。</p>
    <div class="row"><button class="btn" id="cdo">これで読めた！</button></div>`, false);
  const upd = () => { $("ckey").textContent = k; $("cplain").textContent = dec(k); SND.talk(); };
  $("ckm").onclick = () => { k = (k + 25) % 26; upd(); };
  $("ckp").onclick = () => { k = (k + 1) % 26; upd(); };
  $("cdo").onclick = () => {
    if (dec(k) !== st.plain) { missed("暗号文 " + st.cipher + " を読む", `鍵を ${k} にした（${dec(k)}）`, st.plain); return popup("bad", "まだ読めないみたい", "ローマ字で読める言葉になるまで、ずらす数を変えてみよう。"); }
    SND.ok(); confetti(40);
    popup("good", "解読できた！", `鍵は <b>${k}</b>。「${esc(st.plain)}」＝「${esc(st.meaning)}」でした。<br>このような暗号は鍵が26通りしかないので、全部ためせばすぐ解けてしまいます。今の暗号は、鍵の種類がとても多く、総当たりでは解けないようになっています。`, "次へ", () => { closePanel(); next(); });
  };
}

// ---- 問題 ----
// opt: { who, hint, retry(間違えても解き直せるか), first(初正解のコイン), fishName }
function openQuiz(term, opt, next) {
  // 用語に2問目があれば、どちらかをランダムで出す
  const q2 = termById(term.id) && (window.QUIZ2 || {})[term.id];
  const q = opt.easy ? (opt.easy === 2 && q2 ? q2 : term.q) : q2 && Math.random() < 0.5 ? q2 : term.q;
  // 相談のヒントは1問目用。2問目が出たときは、2問目用のヒントを使う（釣りはヒントなし）
  const hint = opt.hint && (q === q2 ? q2.hint : opt.hint);
  let order = shuffle(q.choices.map((c, i) => i));
  if (opt.easy) { const no = order.find(i => i !== q.ans); order = order.filter(i => i === q.ans || i === no); }   // 前にまちがえた魚は、2つから選ぶ
  openPanel(`<h2>${opt.title ? esc(opt.title) : opt.fishName ? esc(opt.fishName) + "のクイズ" : esc(opt.who) + "からの質問"}</h2>
    <p class="qtext">${esc(q.text)}</p>
    <div class="choices">${order.map(i => `<button class="choice" data-i="${i}">${esc(q.choices[i])}</button>`).join("")}</div>
    <div class="row">${hint ? '<button class="btn sub" id="qhint">ヒント</button>' : ""}</div>`, false);
  let wrongOnce = false;
  const finish = () => { closePanel(); next(); };
  if (hint) $("qhint").onclick = () => popup("safe", "ヒント", esc(hint));
  $("pcard").querySelectorAll(".choice").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === q.ans) {
      b.classList.add("right");
      if (opt.onRight) opt.onRight();
      $("pcard").querySelectorAll(".choice").forEach(x => x.disabled = true);
      const res = wrongOnce ? (S.combo = 0, hud(), { coins: 0 }) : onCorrect(term.id, opt.first);
      if (wrongOnce) { if (termById(term.id)) S.dex[term.id] = S.dex[term.id] || { first: Date.now(), last: 0 }; save(); SND.ok(); }
      const sub = lesson ? "" : res.coins ? `<b class="gain">+${res.coins} コイン</b>${res.label ? "　" + esc(res.label) : ""}<br>` : (termById(term.id) ? "（2回目で正解：コインはなし。図鑑には登録されたよ）<br>" : "（2回目で正解：コインはなし）<br>");
      popup("good", "正解！", sub + esc(q.exp), "次へ", finish);
    } else {
      b.classList.add("wrong"); b.disabled = true; wrongOnce = true; onWrong(q.text, q.choices[i], q.choices[q.ans]); if (opt.onMiss) opt.onMiss(q === q2 ? 2 : 1);
      if (opt.retry) popup("bad", "ちがうみたい…", (hint ? "ヒント：" + esc(hint) : "") + "<br>もう一度えらんでみよう。", "もう一度");
      else {
        $("pcard").querySelectorAll(".choice").forEach(x => { x.disabled = true; if (+x.dataset.i === q.ans) x.classList.add("right"); });
        popup("bad", "ざんねん…魚ににげられた", `正解は「<b>${esc(q.choices[q.ans])}</b>」<br>${esc(q.exp)}${opt.again ? "<br>次に会ったときは、同じ問題を2つの選択肢から選べるよ。" : ""}`, "次へ", finish);
      }
    }
  });
}

// ================= 釣り =================
// 状態: off → cast（投げる）→ wait（待つ）→ bite（食いついた！）→ off
// ★3の大物だけ、bite のあとに pull（引っぱられる）→ bite2（もう一度「！」）がある
// term は、かかる魚（投げたときに決まる）。その大きさの影が、待っている間に見える
const fish = { state: "off", t: 0, wait: 0, x: 0, y: 0, term: null, nib: 0 };
const biting = () => fish.state === "bite" || fish.state === "bite2";
// x, y は目の前の海のマス。その先も海なら2マス先に投げる（北の岸で、浮きが主人公の頭にかくれないように）
function startFishing(x, y) {
  const fx = x + DIRS[P.dir][0], fy = y + DIRS[P.dir][1];
  const far = !inMap(fx, fy) || isSea(fx, fy);
  fish.x = far ? fx : x; fish.y = far ? fy : y;
  fish.term = pickFish();
  fish.state = "cast"; fish.t = 0; fish.wait = 1.5 + Math.random() * 3;
  fish.nib = fish.term.rarity > 1 && fish.wait > 2 ? fish.wait * 0.55 : 0;   // ★2からは、食いつく前に一度だけ「ちょん」とつつく
  tone([[300, 0.08], [500, 0.08]]);
}
const nibbling = () => fish.state === "wait" && fish.nib > 0 && fish.t > fish.nib && fish.t < fish.nib + 0.35;
function updateFishing(dt) {
  if (fish.state === "off") return;
  fish.t += dt;
  if (fish.state === "cast" && fish.t > 0.5) { fish.state = "wait"; fish.t = 0; }
  else if (fish.state === "wait" && fish.t > fish.wait) { fish.state = "bite"; fish.t = 0; SND.bite(); }
  else if (fish.state === "pull" && fish.t > fish.wait) { fish.state = "bite2"; fish.t = 0; SND.bite(); }
  else if (biting() && fish.t > (fish.state === "bite" ? 0.9 : 1.3)) { const big = fish.state === "bite2"; fish.state = "off"; dlg.start([{ who: "", text: big ? "大物ににげられた…。もう一度「！」が出たら、すぐに画面をクリック（タップ）！" : "あっ、にげられた…。「！」が出たら、すぐに画面をクリック（タップ）！" }]); }
}
function drawFishing() {
  const bx = fish.x * TS + 16, by = fish.y * TS + 16;
  const px = P.fx * TS + 16 + DIRS[P.dir][0] * 10, py = P.fy * TS + 6;
  const k = fish.state === "cast" ? Math.min(1, fish.t / 0.5) : 1;
  const ex = px + (bx - px) * k, ey = py + (by - py) * k - Math.sin(k * Math.PI) * 20;
  if (fish.state !== "cast") {   // 魚の影
    const near = fish.state === "wait" ? 1 - Math.min(1, fish.t / fish.wait) : 0, z = 5 + fish.term.rarity * 3;
    ctx.fillStyle = "rgba(20,60,80,.45)"; ctx.beginPath(); ctx.ellipse(ex + near * 22 + Math.sin(T * 2) * 2, ey + 10 + near * 6, z, z * 0.4, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
  const dip = biting() ? 5 : fish.state === "pull" ? 4 + Math.sin(T * 25) * 2 : nibbling() ? 3 : Math.sin(T * 3) * 1.5;
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey + dip, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = "#e53935"; ctx.beginPath(); ctx.arc(ex, ey + dip, 4.5, Math.PI, 0); ctx.fill();
  if (fish.state === "wait") { ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(ex, ey + 4, 8 + Math.sin(T * 2) * 2, 3, 0, 0, 7); ctx.stroke(); }
  if (biting()) { ctx.fillStyle = "#ffd84d"; ctx.font = "800 22px sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "#3b3226"; ctx.strokeText("！", ex, ey - 12); ctx.fillText("！", ex, ey - 12); }
}
function fishPress() {
  if (fish.state === "bite" && fish.term.rarity === 3) { fish.state = "pull"; fish.t = 0; fish.wait = 0.8 + Math.random() * 0.7; SND.ok(); toast("大物だ！もう一度「！」で引っぱろう"); }
  else if (biting()) { fish.state = "off"; catchFish(fish.term); }
  else if (fish.state === "wait") { fish.state = "off"; dlg.start([{ who: "", text: "早すぎた！「！」が出るまで待とう。" }]); }
}
// いまいる場所から、いちばん近い島の単元
function chapterHere() {
  const d = a => ((P.x - a.cx) / a.rx) ** 2 + ((P.y - a.cy) / a.ry) ** 2;
  return ISLANDS.map((a, i) => [d(a), i + 1]).sort((a, b) => a[0] - b[0])[0][1];
}
// S.miss：釣りのクイズでまちがえて、まだ図鑑にない用語（値は問題の番号 1か2）。次に釣ったときは、同じ問題を2択で出す
function pickFish() {
  const any = a => a[Math.floor(Math.random() * a.length)];
  if (S.wish && S.wish.st === 1 && Math.random() < 0.35) return termById(S.wish.f);   // 頼まれた魚は、かかりやすい
  const again = D.terms.filter(t => S.miss[t.id] && !S.dex[t.id] && chOpen(t.ch));
  if (again.length && Math.random() < 0.4) return any(again);   // まちがえた魚は、覚えているうちにまた出会えるようにする
  // 次のレベルまで、あと★3の魚だけのときは、★3がかかりやすい（運だけで何十回も釣ることにならないように）
  const next = LEVEL_RULES[level() - 1], m = repStats(), onlyRare = next && m.dex >= next.dex && m.rare < next.rare;
  const w = onlyRare ? { 1: 45, 2: 25, 3: 30 } : { 1: 60, 2: 31, 3: 9 };
  const r = Math.random() * 100; const rar = r < w[3] ? 3 : r < w[3] + w[2] ? 2 : 1;
  const pool = D.terms.filter(t => t.rarity === rar && chOpen(t.ch));
  // まだ図鑑にない魚がいれば、7割の確率でその中から選ぶ（新しい魚が出ずに止まってしまうのを防ぐ）
  const fresh = pool.filter(t => !S.dex[t.id]);
  const from = fresh.length && Math.random() < 0.7 ? fresh : pool;
  // 半分は、いまいる島の単元の魚から選ぶ
  const ch = chapterHere(), local = from.filter(t => t.ch === ch);
  return any(local.length && Math.random() < 0.5 ? local : from);
}
function catchFish(t) {
  const w = S.wish && S.wish.st === 1 && S.wish.f === t.id ? S.wish : null, fan = w && D.residents.find(r => r.id === w.r);
  const easy = S.dex[t.id] ? 0 : S.miss[t.id];   // まちがえた問題の番号（1か2）
  let right = false;
  if (t.rarity === 3) { SND.rare(); confetti(50, true); } else SND.ok();
  openPanel(`<h2>${esc(t.fish)}を釣り上げた！</h2>
    <div class="catch"><span id="fpic"></span><div><b>${"★".repeat(t.rarity)}${t.rarity === 3 ? " レア！" : ""}</b><p>${S.dex[t.id] ? "図鑑に登録ずみの魚。正解すると復習になるよ。" : easy ? "前に会った魚だ！今度は、選択肢が2つだけ。" : "まだ図鑑にない魚！クイズに正解すると登録できるよ。"}</p>${w ? `<p class="gain">${esc(fan.name)}が見たがっていた魚だ！</p>` : ""}</div></div>
    <div class="row"><button class="btn" id="fq">クイズに挑戦</button></div>`, false);
  $("fpic").appendChild(fishCanvas(t, 120));
  $("fq").onclick = () => { recNow = { ch: t.ch, who: "釣り", key: "fish_" + t.id }; openQuiz(t, { fishName: t.fish, retry: false, first: 100, easy, again: !S.dex[t.id], onRight: () => { right = true; delete S.miss[t.id]; }, onMiss: n => { if (!S.dex[t.id]) { S.miss[t.id] = n; save(); } } }, () => {
    keepDone(right ? 1 : 0, 1, right); save();
    if (w && right) { w.st = 2; save(); goalT = 0; toast(fan.name + "に見せに行こう！"); }   // 会話の枠は出さず、すぐ「ほかに」を押せるようにする
  }); };
}

// ================= 休けいの声かけ（30分）=================
let playSec = 0, breakShown = false;
function checkBreak(dt) {
  if (!S.started) return;
  playSec += dt;
  if (!breakShown && playSec > 30 * 60 && !uiBusy()) {
    breakShown = true;
    dlg.start([{ who: "島内放送", text: "30分たったよ。今日はこのへんで休むのもいいね。続きはいつでもできるよ。" },
      { who: "島内放送", text: "今日の成果：図鑑 " + Object.keys(S.dex).length + " 種類、コイン " + S.coins + " 枚。おつかれさま！" }]);
  }
}

// ================= 授業モード =================
// 授業でその単元だけを使うための入り口。島のセーブとは別の、その場かぎりの S で動かす（save() は何もしない）
const LESSON_TERMS = 10;
function openLesson(ch = 1) {
  if (!lesson) { S = fresh(); lesson = { ch, done: {}, back: false }; hud(); }
  lesson.ch = ch; lesson.back = false; recNow = null;
  dlg.on = false; dlg.done = null; $("dialog").classList.remove("on");
  const pop = $("pop"); if (pop) pop.remove();
  const mark = id => lesson.done[id] ? `<small>${lesson.done[id]}</small>` : "";
  openPanel(`<h2>授業モード</h2>
    <div class="tabs">${[1, 2, 3, 4].map(c => `<button class="tab ${c === ch ? "on" : ""}" data-c="${c}">単元${c}</button>`).join("")}</div>
    <h3>${esc(CH_NAME[ch])}</h3>
    <ul class="lesson">${D.residents.filter(r => r.chapter === ch).map(r => `<li><b>${esc(r.topic)}</b><span class="note">${esc(r.name)}の相談</span><div class="row">${roundsOf(r).map((x, i) => `<button class="btn sub" data-r="${r.id}" data-n="${i + 1}">${["基本", "むずかしい", "応用"][i] || i + 1 + "回目"}${mark(r.id + "_" + (i + 1))}</button>`).join("")}</div></li>`).join("")}
      <li><b>用語クイズ</b><span class="note">この単元の用語から${LESSON_TERMS}問</span><div class="row"><button class="btn sub" id="lterm">はじめる${mark("term" + ch)}</button></div></li></ul>
    <p class="note">この端末にある島のセーブは変わりません。記録は、このページを閉じるかタイトルにもどると消えます。提出する人は、その前に保存しよう。</p>
    <div class="row"><button class="btn" id="lrec">記録を見る・提出する</button><button class="btn sub" id="lend">タイトルにもどる</button></div>`, false);
  const pc = $("pcard");
  pc.querySelectorAll("[data-c]").forEach(b => b.onclick = () => openLesson(+b.dataset.c));
  pc.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
    const r = D.residents.find(x => x.id === b.dataset.r), q = S.quests[r.id] = { round: +b.dataset.n, step: 0, done: false };
    lesson.back = true; closePanel(); runSteps(r, q);
  });
  $("lterm").onclick = () => { lesson.back = true; lessonTerms(ch); };
  $("lrec").onclick = openRecord;
  let armed = false;
  $("lend").onclick = () => {
    if (!armed && Object.keys(S.tally).length) { armed = true; $("lend").textContent = "記録が消えます。もどる"; return; }
    lesson = null; S = fresh(); closePanel(); boot();
  };
}
function lessonTerms(ch) {
  const list = shuffle(D.terms.filter(t => t.ch === ch)).slice(0, LESSON_TERMS); let i = 0, ok = 0;
  const show = () => {
    const t = list[i];
    if (!t) return lessonEnd("term" + ch, `単元${ch}の用語クイズ`, ok, list.length);
    stepMiss = 0; recNow = { ch, who: "用語", key: "term_" + t.id };
    openQuiz(t, { title: `用語クイズ ${i + 1} / ${list.length}`, retry: true, first: 0 }, () => { const good = stepMiss ? 0 : 1; ok += good; keepDone(good, 1); i++; show(); });
  };
  show();
}
function lessonEnd(id, title, ok, n) {
  const ch = lesson.ch;
  lesson.done[id] = `${ok}/${n}`; lesson.back = false; SND.rare();
  openPanel(`<h2>${esc(title)}、おわり！</h2><p>1回でできた数 <b>${ok} / ${n}</b></p><p>まちがえた問題と最初の答えは、「記録を見る・提出する」に残っています。</p>
    <div class="row"><button class="btn" id="lnext">一覧にもどる</button></div>`, false);
  $("lnext").onclick = () => openLesson(ch);
}

// ================= タイトル画面 =================
function boot() {
  applyBuilt();
  // 前の地図（島が横一列）のセーブデータは、主人公の位置を新しい地図の同じ場所に移す
  if (S.started && !S.mapV) { S.px += S.px < 30 ? 21 : S.px < 51 ? 22 : -51; S.mapV = 2; if (solid(S.px, S.py)) { S.px = 35; S.py = 12; } save(); }
  if (S.started && !S.lastLevel) S.lastLevel = level();   // 前の版のセーブデータでは、今のレベルを基準にする
  hud();
  P.x = P.fx = S.px; P.y = P.fy = S.py; P.dir = S.dir; route = []; afterRoute = null;
  if (R3) { R3.setLook(S.look); if (where === "room") { where = "island"; R3.setWorld("island"); } }
  setCine(null); residentsHome(); refreshFac(); playBgm();
  decoMode = false; S.deco = S.deco.filter(d => decoById(d.id)); refreshDeco();
  roomUI();
  if (S.started) return;
  const saved = load();
  openPanel(`<div class="title"><h2>デジタ島ぐらし</h2>
    <p>インターネットがつながったばかりの小さな島。住民たちの「情報の困りごと」を、相談役のあなたが解決しよう。</p>
    ${saved && saved.started ? `<div class="row"><button class="btn" id="cont">つづきから（${esc(saved.name)}）</button></div><hr>` : ""}
    <label for="nm">名前</label><div class="row"><input id="nm" maxlength="8" placeholder="8文字まで" autocomplete="off"><button class="btn ${saved && saved.started ? "sub" : ""}" id="go">はじめから</button></div>
    <details><summary>島のあいことば・セーブファイルで再開</summary><textarea id="incode" rows="3" placeholder="DGT2- または DGT1- から始まる文字を貼りつけ"></textarea><div class="row"><button class="btn sub" id="usecode">このあいことばで再開</button><label class="btn sub filebtn">セーブファイルを読みこむ<input type="file" id="infile" accept=".txt,text/plain" hidden></label></div><p class="note" id="codemsg"></p></details>
    <p class="note">情報Ⅰの全4単元を、島でくらしながら自習できます。</p>
    <hr><div class="row"><button class="btn sub" id="lesson">授業モード</button><span class="note">単元の問題を、直接選んで解く</span></div></div>`, false);
  $("lesson").onclick = () => openLesson();
  if ($("cont")) $("cont").onclick = () => { S = saved; closePanel(); boot(); toast("おかえりなさい、" + S.name + "さん"); };
  $("go").onclick = () => {
    const nm = $("nm").value.trim() || "あなた";
    S = fresh(); S.name = nm; S.started = true; S.sawLetter = true; S.mapV = 2; S.tips = {}; save(); closePanel(); boot();
    showLetter(() => dlg.start([
      { who: "", text: STORY.prologue[0] },
      { who: "", text: STORY.prologue[1] },
      { who: "", text: nm + "さん、まずは頭に「！」がある住民をクリック（タップ）しよう。左上の「つぎ」を押しても、そこまで歩いていくよ。" }
    ]));
  };
  const resume = async code => {
    const o = await readCode(code);
    if (!o) { $("codemsg").textContent = "あいことばが正しくないみたい。DGT2-（またはDGT1-）から最後まで、全部貼りつけてね。"; return; }
    S = o; S.started = true; save(); closePanel(); boot(); toast("あいことばで再開しました");
  };
  $("usecode").onclick = () => resume($("incode").value);
  readFileInput($("infile"), resume);
}

// ================= メインループ =================
let last = performance.now(), loopErr = false;
// 1つの処理でエラーが起きても、画面全体が止まらないように、分けて動かす
function safely(f) { try { f(); } catch (e) { if (!loopErr) { loopErr = true; console.error("ゲームの処理でエラーが起きました", e); } } }
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  [() => updateMove(dt), () => updateStroll(dt), () => updateCrawl(now), () => updateFishing(dt), () => dlg.tick(dt), () => checkBreak(dt), announceArrival, () => updateGoal(dt),
    // 記録のかけらで画面が真っ黒な間は、島を描かない（文字をなめらかに流すため）
    () => { if (!crawl || (!crawl.still && crawl.phase === "roll" && crawl.at < 1)) { if (R3) R3.frame(dt); else render(); } },
    () => drawFx(dt)].forEach(safely);
  requestAnimationFrame(loop);
}

function start(hot) {
  genMap(); resize();
  if (hot && hot.S) S = Object.assign(fresh(), hot.S);
  boot();
  const unit = location.hash.match(/^#lesson([1-4])?$/);   // digita-island/#lesson2 のように開くと、単元2の授業モードから始まる
  if (unit) openLesson(+(unit[1] || 1));
  requestAnimationFrame(loop);
  load3D();
}
// three.js を読み込めたら3D表示に切り替える。失敗したら2Dのまま遊べる。
function load3D() {
  loadLib("lib/three.min.js").then(() => {
    const THREE = window.THREE;
    R3 = window.createRenderer3D(THREE, {
      map, MW, MH, buildings, objects, residents: D.residents, P, fish, DIRS,
      facing, interactable, uiBusy, MARKS, markOf: id => markOf(D.residents.find(r => r.id === id)), facNew,
      wardrobe: WR, getDest: () => dest, biting, nibbling, built, ISLANDS, BRIDGE_Y, BRIDGES, bridgeTiles, PROJECTS, items: D.items, deco: DECO, RW, RH, DOOR, FIXED, isLayout: () => layout, cleared: () => !!S.cleared, onLit, present: id => present(D.residents.find(r => r.id === id))
    });
    cv.style.display = "none"; resize(); R3.setLook(S.look); refreshDeco(); refreshFac(); R3.setCine(cine);
  }).catch(e => { R3 = null; cv.style.display = "block"; console.warn("3D表示が使えないため2Dで表示します", e); });
}
window.claude?.hot?.snapshot?.(() => ({ S }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
