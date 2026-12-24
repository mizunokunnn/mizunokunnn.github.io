/** 会話、選択、カメラ、歩く動きなど、どの章でも使う部品 */
import { hero, pachi, type Mood } from "./chars.ts";
import { asleep, furi, note, step } from "../../shared/story.ts";
import type { Layer } from "./scenes.ts";
import { sfx } from "./sound.ts";

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T => {
  const e = root.querySelector<T>(sel);
  if (!e) throw new Error(`見つからない: ${sel}`);
  return e;
};
export const wait = (ms: number): Promise<void> => (asleep() ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** **太字** だけ使える、安全な文字の流しこみ */
export function rich(target: Element, text: string): void {
  target.replaceChildren(...text.split("**").map((part, i) => {
    if (i % 2 === 0) return document.createTextNode(part);
    const b = document.createElement("b");
    b.textContent = part;
    return b;
  }));
}

// ---- 舞台 ----
export interface Actor { el: HTMLElement; x: number; y: number; mood: Mood }
export interface Spot { id: string; x: number; y: number; stop: number; label: string; optional?: boolean }

const stage = $("#stage"), world = $("#world");
let layers: { el: HTMLElement; depth: number }[] = [];
let sceneW = 1280, camX = 0, zoom = 1, camY = 0;
let talking = false;
export let heroA: Actor, pachiA: Actor;
let targetX: number | null = null, limitX = 0, follow = true;
let onArrive: (() => void) | null = null;
const held = new Set<string>();

function actor(cls: string, x: number, y: number): Actor {
  const el = document.createElement("div");
  el.className = `actor ${cls}`;
  return { el, x, y, mood: "normal" };
}
const draw = new WeakMap<Actor, (m: Mood) => string>();
export function mood(a: Actor, m: Mood): void {
  if (a.mood === m && a.el.firstChild) return;
  a.mood = m;
  const box = a === heroA ? "44 0 216 330" : "0 0 300 335";
  const art = draw.get(a)?.(m) ?? "";
  const holder = a.el.querySelector(".art") ?? a.el.appendChild(Object.assign(document.createElement("div"), { className: "art" }));
  holder.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
}

export function setScene(ls: Layer[], w: number, startX: number): HTMLElement {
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
  heroA = actor("hero", startX, 600);
  pachiA = actor("pachi", startX - 175, 545);
  draw.set(heroA, hero);
  draw.set(pachiA, pachi);
  main.el.append(pachiA.el, heroA.el);
  npcA = null;
  follow = true;
  camY = 0;
  mood(heroA, "normal");
  mood(pachiA, "normal");
  targetX = null;
  camX = 0;
  return main.el;
}

/** その章の住人。会話の名前が同じなら、表情も変わる */
let npcA: Actor | null = null, npcName = "";
export function addNpc(main: HTMLElement, name: Who, art: (m: Mood) => string, x: number): void {
  npcA = actor("npc", x, 604);
  npcName = name;
  draw.set(npcA, art);
  mood(npcA, "normal");
  npcA.el.style.transform = `translate(${x}px,604px)`;
  main.append(npcA.el);
}
export function moveNpc(x: number): void {
  if (npcA) npcA.el.style.transform = `translate(${x}px,604px)`;
}

export const setFollow = (on: boolean): void => { follow = on; };
export const setTalking = (on: boolean): void => { talking = on; document.body.classList.toggle("talking", on); };

/** たて長の画面での会話中の写し方。3人以上を入れるときに引く */
let shotX = -60, shotZoom = 1.12;
export const setShot = (x = -60, z = 1.12): void => { shotX = x; shotZoom = z; };

let atLimit: (() => void) | null = null;
function arrive(): void {
  targetX = null;
  const cb = onArrive;
  onArrive = null;
  cb?.();
}

let last = 0;
function frame(t: number): void {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (heroA && world.childElementCount) {
    let walking = false;
    if (!talking && follow) {
      const key = (held.has("ArrowRight") ? 1 : 0) - (held.has("ArrowLeft") ? 1 : 0);
      if (key) { targetX = null; onArrive = null; }
      // すでにその場にいるときに押された場合も「着いた」とする
      if (targetX !== null && Math.abs(targetX - heroA.x) < 1) arrive();
      const dir = key || (targetX === null ? 0 : Math.sign(targetX - heroA.x));
      if (dir) {
        const step = 360 * dt;
        const goal = targetX;
        let nx = heroA.x + dir * step;
        if (goal !== null && Math.abs(goal - heroA.x) <= step) nx = goal;
        nx = Math.max(230, Math.min(limitX, nx));
        walking = nx !== heroA.x;
        heroA.x = nx;
        heroA.el.classList.toggle("left", dir < 0);
        if (goal !== null && (nx === goal || !walking)) {
          arrive();
        }
      }
      // 目標の場所まで歩いたら、ボタンを押さなくても話が始まる
      if (heroA.x >= limitX - 1) atLimit?.();
      pachiA.x += (heroA.x - 175 - pachiA.x) * Math.min(1, dt * 5);
    }
    heroA.el.classList.toggle("walk", walking);
    place();
  }
  requestAnimationFrame(frame);
}

function place(snap = false): void {
  const w = stage.clientWidth, h = stage.clientHeight;
  const wide = w > h * 1.1;
  const base = h / 720;
  const k = snap ? 1 : 0.09;
  zoom += ((talking ? (wide ? 1.12 : shotZoom) : 1) - zoom) * k;
  camY += ((talking ? (wide ? 185 : shotZoom < 1 ? 0 : 40) : 0) - camY) * k;
  const s = base * zoom, vw = w / s;
  if (!follow) { heroA.x = vw / 2 + 60; pachiA.x = heroA.x - 175; }
  const focus = talking ? heroA.x + (wide ? -60 : shotX) : heroA.x + (wide ? 120 : 20);
  const want = Math.max(0, Math.min(sceneW - vw, focus - vw / 2));
  camX += (want - camX) * (snap ? 1 : 0.12);
  world.style.transform = `scale(${s.toFixed(4)})`;
  for (const l of layers) l.el.style.transform = `translate3d(${(-camX * l.depth).toFixed(2)}px,${-camY.toFixed(2)}px,0)`;
  // パチの顔に「調べる」が重なるときは、札を頭の上へよける
  world.querySelectorAll<HTMLElement>(".spot.opt").forEach((b) => b.classList.toggle("dodge", Math.abs(Number(b.dataset.x) - pachiA.x) < 130 && Number(b.dataset.y) > 300));
  for (const a of [heroA, pachiA]) a.el.style.transform = `translate(${a.x.toFixed(1)}px,${a.y}px)`;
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
    pachiA.x = heroA.x - 175 - 72; // 歩いて着いたときの、少しおくれた位置
  });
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

export type Who = "パチ" | "モンバン" | "バンチさん" | "カチコ" | "オエスさん" | "シマウ館長" | "ピカ三兄弟" | "？？？" | "";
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
    if (i % 3 === 0 && who) sfx(who === "パチ" || who === "？？？" ? "talk" : "talkBot");
    await wait(26);
  }
  advance = null;
  rich(textEl, text);
  furi(textEl);
}

export async function say(who: Who, text: string, m?: Mood): Promise<void> {
  setTalking(true);
  if (m && who === npcName && npcA) mood(npcA, m);
  else if (m) mood(pachiA, m);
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
  setTalking(true);
  if (m && who === "パチ") mood(pachiA, m);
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

export async function askName(text: string): Promise<string> {
  setTalking(true);
  note("パチ", text);
  return step("name", async () => {
    await type("パチ", text);
    return new Promise<string>((r) => {
      // <form> の送信は、アプリ内プレビューなど制限つきの枠では止められるので使わない
      const f = document.createElement("div");
      f.className = "ask";
      f.innerHTML = `<label for="nick">ニックネーム（6文字まで）</label><input id="nick" maxlength="6" autocomplete="off"><button type="button" class="choice">これでいく</button>`;
      const ok = (): void => {
        const name = $<HTMLInputElement>("input", f).value.trim() || "ななし";
        choices.replaceChildren();
        r(name);
      };
      $<HTMLButtonElement>("button", f).onclick = ok;
      $<HTMLInputElement>("input", f).onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); e.stopPropagation(); ok(); } };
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

/** 調べる場所。done は一度だけ調べられる寄り道の会話 */
export interface Extra { id: string; x: number; y: number; stop: number; talk: () => Promise<void> }
/** 目標の場所へ着くまで歩いてもらう。途中の寄り道もここで受ける */
export async function walkTo(main: HTMLElement, goalText: string, spot: Spot, extras: Extra[], seen: Set<string>): Promise<void> {
  goal(goalText);
  for (;;) {
    const open = extras.filter((e) => e.stop < spot.stop && !seen.has(e.id));
    const id = await explore(main, [spot, ...open.map((e) => ({ id: e.id, x: e.x, y: e.y, stop: e.stop, label: "調べる", optional: true }))], spot.stop);
    if (id === spot.id) { goal(""); return; }
    seen.add(id);
    sfx("find");
    await extras.find((e) => e.id === id)?.talk();
    hush();
  }
}

/** ミニゲームなど、とちゅうの様子は保存せず、終わったかどうかだけを記録する場面 */
export const act = (play: () => Promise<void>): Promise<void> => step("game", play);
