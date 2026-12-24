/** 音はすべてその場で合成する（音声ファイルなし）。最初は切ってある */
import { asleep } from "../../shared/story.ts";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer = 0;
export let soundOn = false;

export function setSound(on: boolean): void {
  soundOn = on;
  if (on && !ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (on) void ctx?.resume();
  if (master && ctx) master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.03);
  window.clearInterval(timer);
  if (on) startBgm();
}

function note(f: number, at: number, len: number, vol: number, type: OscillatorType = "triangle", to = f): void {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + len);
  o.connect(g).connect(master);
  o.start(at);
  o.stop(at + len + 0.02);
}

const MELODY = [67, 0, 71, 74, 76, 0, 74, 0, 71, 0, 67, 69, 71, 0, 0, 0, 72, 0, 76, 79, 78, 0, 76, 0, 74, 0, 71, 69, 67, 0, 0, 0];
const BASS = [43, 50, 47, 50, 48, 55, 50, 42];
const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

function startBgm(): void {
  if (!ctx) return;
  let step = 0, next = ctx.currentTime + 0.1;
  const tick = (): void => {
    if (!ctx) return;
    if (next < ctx.currentTime - 1) next = ctx.currentTime + 0.1;
    while (next < ctx.currentTime + 0.4) {
      const m = MELODY[step % 32] ?? 0;
      if (m) note(hz(m), next, 0.32, 0.09);
      if (step % 4 === 0) note(hz(BASS[Math.floor(step / 4) % 8] ?? 48), next, 0.5, 0.13, "sine");
      next += 0.2;
      step++;
    }
  };
  timer = window.setInterval(tick, 120);
}

export type Sfx = "talk" | "talkHogan" | "talkDot" | "talkHoko" | "ok" | "ng" | "zap" | "jump" | "click" | "off" | "find" | "song";
export function sfx(k: Sfx): void {
  if (asleep()) return;
  if (!ctx || !soundOn) return;
  const t = ctx.currentTime;
  switch (k) {
    case "talk": return note(520 + Math.random() * 160, t, 0.05, 0.05, "square");
    case "talkHogan": return note(300 + Math.random() * 60, t, 0.05, 0.06, "square");
    case "talkDot": return note(980 + Math.random() * 200, t, 0.09, 0.06, "square");
    case "talkHoko": return note(170 + Math.random() * 40, t, 0.08, 0.12, "triangle");
    case "ok": [72, 76, 79, 84].forEach((m, i) => note(hz(m), t + i * 0.08, 0.2, 0.2)); return;
    case "ng": note(240, t, 0.25, 0.15, "triangle", 150); return;
    case "zap": note(1800, t, 0.25, 0.12, "sawtooth", 90); return;
    case "jump": note(260, t, 0.25, 0.2, "triangle", 620); return;
    case "click": note(900, t, 0.04, 0.12, "square"); return;
    case "off": note(300, t, 0.6, 0.2, "sawtooth", 30); return;
    case "song": [67, 71, 74, 79, 76, 74, 71, 74].forEach((m, i) => note(hz(m + 12), t + i * 0.22, 0.35, 0.16, "sine")); return;
    case "find": [79, 86].forEach((m, i) => note(hz(m), t + i * 0.1, 0.25, 0.2)); return;
  }
}
/** 高さと大きさを聞きくらべる音 */
export function beep(f: number, vol: number): void { if (ctx && soundOn) note(f, ctx.currentTime, 0.7, vol, "sine"); }
