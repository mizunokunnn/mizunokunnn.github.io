/** 会話、選択、カメラ、歩く動きなど、どの章でも使う部品 */
import { dot, gyu, habu, hakaru, hero, hogan, hokorin, kase, metro, noboru, oriyo, pachi, para, pika, ren, type Mood } from "./chars.ts";
import { asleep, furi, note, step } from "../../shared/story.ts";
import type { Layer } from "./scenes.ts";
import { sfx, type Sfx } from "./sound.ts";

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T => {
  const e = root.querySelector<T>(sel);
  if (!e) throw new Error(`見つからない: ${sel}`);
  return e;
};
export const wait = (ms: number): Promise<void> => (asleep() ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** **太字** だけ使える、安全な文字の流しこみ */
export function rich(target: Element, text: string): void {
  // 「Wi-Fi」が行の終わりで2つに分かれないようにする
  target.replaceChildren(...text.replaceAll("Wi-Fi", "Wi\u2060-\u2060Fi").split("**").map((part, i) => {
    if (i % 2 === 0) return document.createTextNode(part);
    const b = document.createElement("b");
    b.textContent = part;
    return b;
  }));
}

// ---- 舞台 ----
export type CastId = "hero" | "pachi" | "hoko" | "hogan" | "ren" | "dot" | "pika" | "noboru" | "kase" | "metro" | "oriyo" | "hakaru" | "gyu" | "habu" | "para";
export interface Actor { id: CastId; el: HTMLElement; x: number; y: number; mood: Mood | null; /** ケーブルの中での立ち位置。横長の画面用と、たて長の画面用 */ ride: [wide: [number, number], tall: [number, number]] }
export interface Spot { id: string; x: number; y: number; stop: number; label: string; optional?: boolean }

const stage = $("#stage"), world = $("#world");
let layers: { el: HTMLElement; depth: number }[] = [];
let sceneW = 1280, camX = 0, zoom = 1, camY = 0;
let talking = false;
export let heroA: Actor, pachiA: Actor;
/** 舞台にいる全員と、主人公のうしろについて歩く仲間（近い順） */
let onStage: Actor[] = [], party: Actor[] = [];
let speaker: Actor | null = null;
let targetX: number | null = null, limitX = 0, follow = true;
let onArrive: (() => void) | null = null;
let atLimit: (() => void) | null = null;
const held = new Set<string>();

const BOX = "0 0 300 335";
const ART: Record<CastId, { draw: (m: Mood) => string; box: string }> = {
  hero: { draw: hero, box: "44 0 216 330" }, pachi: { draw: pachi, box: BOX }, hoko: { draw: hokorin, box: BOX },
  hogan: { draw: hogan, box: BOX }, ren: { draw: ren, box: BOX }, dot: { draw: dot, box: BOX },
  pika: { draw: pika, box: BOX }, noboru: { draw: noboru, box: BOX }, kase: { draw: kase, box: BOX }, metro: { draw: metro, box: BOX }, oriyo: { draw: oriyo, box: BOX },
  hakaru: { draw: hakaru, box: BOX }, gyu: { draw: gyu, box: BOX }, habu: { draw: habu, box: BOX }, para: { draw: para, box: BOX },
};
/** 同じ表情でも描き直す（ドットの細かさが変わったとき） */
export function redraw(a: Actor, m: Mood): void { a.mood = null; mood(a, m); }
export function mood(a: Actor, m: Mood): void {
  if (a.mood === m) return;
  a.mood = m;
  $(".art", a.el).innerHTML = `<svg viewBox="${ART[a.id].box}" aria-hidden="true">${ART[a.id].draw(m)}</svg>`;
}
export function addActor(main: HTMLElement, id: CastId, x: number, y: number): Actor {
  const el = document.createElement("div");
  el.className = `actor ${id}`;
  el.innerHTML = `<div class="art"></div>`;
  const a: Actor = { id, el, x, y, mood: null, ride: [[0, y], [0, y]] };
  mood(a, "normal");
  // 手前から、主人公、仲間、その場所の住人
  const crew = id === "pachi" || id === "hoko" || id === "dot", first = main.querySelector(".actor");
  if (crew && heroA?.el.parentElement === main) heroA.el.before(el); else if (first && id !== "hero") first.before(el); else main.append(el);
  onStage.push(a);
  return a;
}
/** 主人公のうしろについて歩く */
export const join = (a: Actor): void => { if (!party.includes(a)) party.push(a); };
/** 会話中に、ほかの登場人物を歩かせる */
export async function moveTo(a: Actor, x: number, ms = 900): Promise<void> {
  const from = a.x, t0 = performance.now();
  for (let p = calm || asleep() ? 1 : 0; ; p = Math.min(1, (performance.now() - t0) / ms)) {
    a.x = from + (x - from) * p;
    if (p >= 1) return;
    await wait(16);
  }
}
/** 会話中のカメラを、主人公より右へ寄せる（大きな物を写すとき） */
let look = 0;
export const setLook = (dx: number): void => { look = dx; };
/** 別の道へ行くなどして、舞台からいなくなる */
export function leave(a: Actor): void {
  party = party.filter((p) => p !== a);
  onStage = onStage.filter((p) => p !== a);
  a.el.remove();
}
const slot = (i: number): number => -175 - 155 * i;

/** 荷物を持たせる。big は頭の上にのせる大きな箱 */
export function load(a: Actor, text: string, no = 0, big = false): void {
  a.el.querySelector(big ? ".load.big-load" : ".load:not(.big-load)")?.remove();
  if (!text) return;
  const d = document.createElement("div");
  d.className = `load${big ? " big-load" : ""}`;
  d.textContent = text;
  if (no) {
    const n = document.createElement("i");
    n.textContent = String(no);
    d.prepend(n);
  }
  a.el.append(d);
}

export function setScene(ls: Layer[], w: number, startX: number, sky = ""): HTMLElement {
  stage.style.background = sky;
  world.replaceChildren();
  layers = ls.map((l) => {
    const el = document.createElement("div");
    el.className = "layer";
    el.innerHTML = l.svg;
    world.append(el);
    return { el, depth: l.depth };
  });
  sceneW = w;
  const main = layers.find((l) => l.depth === 1) ?? layers[layers.length - 1]!;
  onStage = [];
  speaker = null;
  look = 0;
  heroA = addActor(main.el, "hero", startX, 600);
  pachiA = addActor(main.el, "pachi", startX - 175, 545);
  party = [pachiA];
  targetX = null;
  camX = 0;
  return main.el;
}

export const setFollow = (on: boolean): void => { follow = on; };
export const setTalking = (on: boolean): void => { talking = on; document.body.classList.toggle("talking", on); };

/** たて長の画面での会話中の写し方。3人以上を入れるときに引く */
let shotZoom = 1.05;
export const setShot = (z = 1.05): void => { shotZoom = z; };

let last = 0;
function frame(t: number): void {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (heroA && world.childElementCount) {
    let walking = false;
    if (!talking && follow) {
      const key = (held.has("ArrowRight") ? 1 : 0) - (held.has("ArrowLeft") ? 1 : 0);
      if (key) { targetX = null; onArrive = null; }
      const dir = key || (targetX === null ? 0 : Math.sign(targetX - heroA.x));
      // もう着いている場所を選んだとき（dir が 0）も、到着として扱う
      if (dir || targetX !== null) {
        const step = 360 * dt;
        const goal = targetX;
        let nx = heroA.x + dir * step;
        if (goal !== null && Math.abs(goal - heroA.x) <= step) nx = goal;
        nx = Math.max(230, Math.min(limitX, nx));
        walking = nx !== heroA.x;
        heroA.x = nx;
        heroA.el.classList.toggle("left", dir < 0);
        if (goal !== null && (nx === goal || !walking)) {
          targetX = null;
          const cb = onArrive;
          onArrive = null;
          cb?.();
        }
      }
      // 目標の場所まで歩いたら、ボタンを押さなくても話が始まる
      if (heroA.x >= limitX - 1) atLimit?.();
      party.forEach((p, i) => { p.x += (heroA.x + slot(i) - p.x) * Math.min(1, dt * (5 - i)); });
    }
    heroA.el.classList.toggle("walk", walking);
    place();
  }
  requestAnimationFrame(frame);
}

/** 会話中は、主人公と話し手の間を写す。遠いときは話し手に寄る */
function talkFocus(wide: boolean): number {
  if (!speaker || speaker === heroA) return heroA.x - 60 + look;
  const d = speaker.x - heroA.x;
  return Math.abs(d) > (wide ? 700 : 260) ? speaker.x - Math.sign(d) * (wide ? 300 : 110) : heroA.x + d / 2 + (wide ? look : 0);
}

function place(snap = false): void {
  const w = stage.clientWidth, h = stage.clientHeight;
  const wide = w > h * 1.1;
  const base = h / 720;
  const k = snap ? 1 : 0.09;
  zoom += ((talking ? (wide ? 1.12 : shotZoom) : 1) - zoom) * k;
  camY += ((talking ? (wide ? 185 : 40) : 0) - camY) * k;
  const s = base * zoom, vw = w / s;
  if (!follow) for (const a of onStage) { const [dx, y] = a.ride[wide ? 0 : 1]; a.x = vw / 2 + dx; a.y = y; }
  const focus = !follow ? vw / 2 : talking ? talkFocus(wide) : heroA.x + (wide ? 120 : 20);
  const want = Math.max(0, Math.min(sceneW - vw, focus - vw / 2));
  camX += (want - camX) * (snap ? 1 : 0.12);
  world.style.transform = `scale(${s.toFixed(4)})`;
  for (const l of layers) l.el.style.transform = `translate3d(${(-camX * l.depth).toFixed(2)}px,${-camY.toFixed(2)}px,0)`;
  // 仲間の顔に「調べる」が重なるときは、札を頭の上へよける
  world.querySelectorAll<HTMLElement>(".spot.opt").forEach((b) => b.classList.toggle("dodge", Number(b.dataset.y) > 300 && party.some((p) => Math.abs(Number(b.dataset.x) - p.x) < 130)));
  for (const a of onStage) a.el.style.transform = `translate(${a.x.toFixed(1)}px,${a.y}px)`;
}
export const snapCamera = (): void => { if (world.childElementCount) place(true); };
requestAnimationFrame(frame);

const toWorldX = (clientX: number): number => (clientX - stage.getBoundingClientRect().left) / ((stage.clientHeight / 720) * zoom) + camX;
stage.addEventListener("pointerdown", (e) => {
  if (talking || !follow || (e.target as Element).closest("button")) return;
  onArrive = null;
  if (heroA) targetX = toWorldX(e.clientX);
});
addEventListener("keydown", (e) => {
  if ((e.target as Element).tagName === "INPUT") return;
  if (e.key.startsWith("Arrow") && !talking) held.add(e.key);
});
addEventListener("keyup", (e) => held.delete(e.key));
addEventListener("blur", () => held.clear());

/** 歩き回って、調べる場所を1つ選ぶまで待つ */
export function explore(main: HTMLElement, spots: Spot[], limit: number): Promise<string> {
  limitX = limit;
  setTalking(false);
  return step("go", () => new Promise<string>((done) => {
    const finish = (id: string): void => {
      atLimit = null;
      onArrive = null;
      targetX = null;
      btns.forEach((q) => q.remove());
      held.clear();
      heroA.el.classList.remove("left");
      done(id);
    };
    const goalSpot = spots.find((s) => !s.optional);
    atLimit = goalSpot ? () => finish(goalSpot.id) : null;
    const btns = spots.map((s) => {
      const b = document.createElement("button");
      b.className = `spot${s.optional ? " opt" : ""}`;
      b.innerHTML = `<span></span>`;
      b.firstElementChild!.textContent = s.label;
      b.style.transform = `translate(${s.x}px,${s.y}px)`;
      b.dataset.x = String(s.x);
      b.dataset.y = String(s.y);
      b.onclick = () => {
        targetX = s.stop;
        onArrive = () => finish(s.id);
      };
      main.append(b);
      return b;
    });
  }), (id) => {
    // 早送りでは、着いた所に立たせるだけ
    heroA.x = spots.find((s) => s.id === id)?.stop ?? heroA.x;
    // 仲間は、歩いて着いたときの、少しおくれた位置
    party.forEach((p, i) => { p.x = heroA.x + slot(i) - 360 / (5 - i); });
  });
}

export interface Extra { id: string; x: number; y: number; stop: number; talk: () => Promise<void> }
/** 目標の場所へ着くまで歩く。途中の寄り道は1回ずつ調べられる */
export async function walkTo(main: HTMLElement, text: string, spot: { x: number; y: number; stop: number }, extras: Extra[], seen: Set<string>): Promise<void> {
  goal(text);
  for (;;) {
    const near = extras.filter((e) => e.stop < spot.stop && e.stop > heroA.x - 300 && !seen.has(e.id));
    const id = await explore(main, [{ ...spot, id: "goal", label: "ここ！" }, ...near.map((e) => ({ ...e, label: "調べる", optional: true }))], spot.stop);
    if (id === "goal") { goal(""); return; }
    seen.add(id);
    sfx("find");
    await near.find((e) => e.id === id)!.talk();
    hush();
  }
}

// ---- 会話 ----
const dlg = $("#dialog"), nameEl = $("#who"), textEl = $("#line"), choices = $("#choices"), next = $("#next");
let advance: (() => void) | null = null;
dlg.addEventListener("click", (e) => { if (!(e.target as Element).closest("button.choice, .ask")) advance?.(); });
stage.addEventListener("click", () => { if (talking) advance?.(); });
addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && advance && !(e.target as Element).closest("input, button.choice, #more, #talk")) {
    e.preventDefault();
    if (!e.repeat) advance();
  }
});

export type Who = "パチ" | "ホコリン" | "ホーガン先生" | "レンさん" | "ドット" | "ヒナタ" | "ピカ三兄弟" | "ノボルさん" | "カセばあ" | "メトロさん" | "オリヨさん" | "ハカルさん" | "ギュウさん" | "ハブキチ" | "パラ座長" | "？？？" | "";
const WHO: Record<string, CastId> = { "パチ": "pachi", "ホコリン": "hoko", "ホーガン先生": "hogan", "レンさん": "ren", "ドット": "dot", "ヒナタ": "dot", "ピカ三兄弟": "pika", "ノボルさん": "noboru", "カセばあ": "kase", "メトロさん": "metro", "オリヨさん": "oriyo", "ハカルさん": "hakaru", "ギュウさん": "gyu", "ハブキチ": "habu", "パラ座長": "para" };
const VOICE: Partial<Record<CastId, Sfx>> = { hoko: "talkHoko", hogan: "talkHogan", dot: "talkDot", noboru: "talkHogan", metro: "talkHogan", hakaru: "talkHogan", gyu: "talkHoko", kase: "talkHoko", para: "talkHogan" };
async function type(who: Who, text: string): Promise<void> {
  dlg.hidden = false;
  dlg.dataset.who = who;
  nameEl.textContent = who;
  nameEl.hidden = !who;
  choices.replaceChildren();
  next.hidden = true;
  rich(textEl, text);
  furi(textEl);
  if (calm) return;
  // 文字は最初から置き、見えない部分を順に出す（行の折り返しが途中で動かない）
  const spans: HTMLElement[] = [];
  const split = (n: Node): void => {
    if (n.nodeType === Node.TEXT_NODE) {
      const f = document.createDocumentFragment();
      for (const c of n.textContent ?? "") {
        const s = document.createElement("i");
        s.textContent = c;
        spans.push(s);
        f.append(s);
      }
      (n as ChildNode).replaceWith(f);
    } else if ((n as Element).tagName === "RUBY") {
      // ふりがなのついた語は、まとめて1つとして出す
      const s = document.createElement("i");
      (n as Element).replaceWith(s);
      s.append(n);
      spans.push(s);
    } else [...n.childNodes].forEach(split);
  };
  [...textEl.childNodes].forEach(split);
  let skip = false;
  advance = () => { skip = true; };
  for (let i = 0; i < spans.length && !skip; i++) {
    spans[i]!.className = "on";
    if (i % 3 === 0 && who) sfx((speaker && VOICE[speaker.id]) ?? "talk");
    await wait(26);
  }
  advance = null;
  rich(textEl, text);
  furi(textEl);
}

function setSpeaker(who: Who, m?: Mood, as?: CastId): void {
  setTalking(true);
  const id = as ?? WHO[who];
  if (id || !who) speaker = onStage.find((a) => a.id === id) ?? null;
  if (m && speaker) mood(speaker, m);
}
/** as は、まだ名のっていない「？？？」が話すとき、だれなのかを指定する */
export async function say(who: Who, text: string, m?: Mood, as?: CastId): Promise<void> {
  setSpeaker(who, m, as);
  note(who, text);
  await step("say", async () => {
    await type(who, text);
    next.hidden = false;
    await new Promise<void>((r) => { advance = () => { advance = null; r(); }; });
    next.hidden = true;
  });
}
export function hush(): void {
  dlg.hidden = true;
  advance = null;
}

export async function choose(who: Who, text: string, opts: string[], m?: Mood): Promise<number> {
  setSpeaker(who, m);
  note(who, text);
  const pick = await step("choose", async () => {
    await type(who, text);
    return new Promise<number>((r) => {
      choices.replaceChildren(...opts.map((o, i) => {
        const b = document.createElement("button");
        b.className = "choice";
        b.textContent = o;
        b.onclick = () => { sfx("click"); choices.replaceChildren(); r(i); };
        return b;
      }));
    });
  });
  note("自分の答え", opts[pick] ?? "");
  return pick;
}

export async function askName(text: string, as?: CastId): Promise<string> {
  setSpeaker("パチ", undefined, as);
  note("パチ", text);
  return step("name", async () => {
    await type("パチ", text);
    return new Promise<string>((r) => {
      // <form> の送信は、アプリ内のプレビューなどで止められることがあるので使わない
      const f = document.createElement("div");
      f.className = "ask";
      f.innerHTML = `<label for="nick">ニックネーム（6文字まで）</label><input id="nick" maxlength="6" autocomplete="off"><button type="button" class="choice">決定</button>`;
      const input = $<HTMLInputElement>("input", f);
      const done = (): void => {
        choices.replaceChildren();
        r(input.value.trim() || "ななし");
      };
      $<HTMLButtonElement>("button", f).onclick = done;
      // 変換を確定するEnterでは進めない
      input.onkeydown = (e) => {
        if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        e.stopPropagation();
        done();
      };
      choices.replaceChildren(f);
      $<HTMLInputElement>("input", f).focus({ preventScroll: true });
    });
  });
}

// ---- 目標と、ミニゲームの板 ----
export function goal(text: string): void {
  const g = $("#goal");
  g.hidden = !text;
  g.textContent = text;
}
export function openPanel(title: string, lead: string, body: string): HTMLElement {
  const p = $("#panel");
  p.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="pt"><h2 id="pt"></h2><p class="lead"></p>${body}<p class="tip" aria-live="polite"></p></div>`;
  $("h2", p).textContent = title;
  rich($(".lead", p), lead);
  p.hidden = false;
  hush();
  return $(".card", p);
}
export const tip = (card: HTMLElement, text: string): void => rich($(".tip", card), text);
/** 問題が変わったとき、文の入れ物ごと新しくする。書きかえだけだと、変わったことに気づきにくく、画面に残ることもある */
export function renew(el: HTMLElement): HTMLElement {
  const n = el.cloneNode(false) as HTMLElement;
  n.classList.add("fresh");
  el.replaceWith(n);
  return n;
}
/** 正解を見せているあいだ、板のボタンを効かなくする */
export async function lock(card: HTMLElement, ms: number): Promise<void> {
  const stop = (e: Event): void => {
    if (e instanceof KeyboardEvent && e.key === "Tab") return;
    e.stopPropagation();
    e.preventDefault();
  };
  const kinds = ["click", "keydown", "pointerdown", "input"];
  kinds.forEach((k) => card.addEventListener(k, stop, true));
  card.dataset.busy = "1";
  await wait(ms);
  delete card.dataset.busy;
  kinds.forEach((k) => card.removeEventListener(k, stop, true));
}
export function closePanel(): void { $("#panel").hidden = true; }

export async function fade(on: boolean, cls = ""): Promise<void> {
  const f = $("#fade");
  f.className = `${cls} ${on ? "on" : ""}`;
  if (!asleep()) await wait(calm ? 60 : 480);
}

/** ミニゲームなど、とちゅうの様子は保存せず、終わったかどうかだけを記録する場面 */
export const act = (play: () => Promise<void>): Promise<void> => step("game", play);
