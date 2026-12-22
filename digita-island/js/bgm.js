// BGM：音声ファイルを使わず、ブラウザの音の機能（Web Audio）で演奏する。曲はこのゲームのために作ったもの
// 曲の書き方：「音の名前:長さ（拍）」を空白で区切る。R は休み。chords は1小節ごとの和音
{
const SONGS = {
  // 昼の島：ゆったりした、はずむ曲
  day: {
    bpm: 92, beats: 4, lead: "pluck", vol: 1,
    melody: "E4:1 G4:1 C5:1.5 B4:.5 A4:1 G4:1 E4:2 F4:1 A4:1 C5:1 A4:1 G4:3 R:1 " +
            "E4:1 G4:1 C5:1.5 D5:.5 E5:1 D5:1 C5:2 A4:1 C5:1 B4:1 A4:1 G4:3 R:1 " +
            "A4:1.5 B4:.5 C5:1 A4:1 G4:1.5 A4:.5 G4:1 E4:1 F4:1 E4:1 D4:1 F4:1 E4:3 R:1 " +
            "A4:1.5 B4:.5 C5:1 E5:1 D5:1.5 C5:.5 B4:1 G4:1 A4:1 G4:1 F4:1 D4:1 C4:3 R:1",
    chords: "C3 E3 G3|A2 E3 C4|F2 C3 A3|C3 E3 G3|C3 E3 G3|A2 E3 C4|F2 C3 A3|G2 D3 B3|F2 C3 A3|C3 E3 G3|D3 F3 A3|C3 E3 G3|F2 C3 A3|G2 D3 B3|D3 F3 G3|C3 E3 G3"
  },
  // 記録のかけら：オルゴールのような、しずかな曲
  memory: {
    bpm: 60, beats: 4, lead: "bell", vol: 1.1,
    melody: "E5:1 C5:1 A4:2 B4:1 C5:1 G4:2 A4:1 C5:1 F5:1 E5:1 D5:3 R:1 E5:1 C5:1 A4:2 G4:1 C5:1 E5:2 F4:1 A4:1 G4:1 B4:1 A4:3 R:1",
    chords: "A2 E3 C4|C3 G3 E4|F2 C3 A3|G2 D3 B3|A2 E3 C4|C3 G3 E4|D3 G3 B3|A2 E3 C4"
  },
  // エンディング：しずかに始まって、広がっていく曲
  ending: {
    bpm: 66, beats: 4, lead: "bell", vol: 1.25,
    melody: "G4:2 C5:2 B4:1 A4:1 G4:2 A4:2 C5:1 D5:1 E5:4 " +
            "F5:1.5 E5:.5 D5:2 E5:1.5 D5:.5 C5:2 A4:1 B4:1 C5:1 A4:1 G4:4 " +
            "G4:1 C5:1 E5:2 G5:1.5 F5:.5 E5:2 F5:1 E5:1 D5:1 C5:1 D5:4 " +
            "E5:1 D5:1 C5:2 A4:1 C5:1 F5:2 E5:1.5 D5:.5 C5:1 B4:1 C5:4",
    chords: "C3 G3 E4|G2 D3 B3|F2 C3 A3|A2 E3 C4|D3 A3 F4|C3 G3 E4|F2 C3 A3|G2 D3 B3|C3 G3 E4|E3 B3 G4|F2 C3 A3|G2 D3 B3|A2 E3 C4|F2 C3 A3|G2 D3 B3|C3 G3 E4"
  }
};
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = n => 440 * 2 ** ((STEP[n[0]] + 12 * (+n[1] + 1) - 69) / 12);
// 曲を「何拍目に・どの音を・何拍」の一覧に直す
function compile(s) {
  const out = []; let b = 0;
  s.melody.trim().split(/\s+/).forEach(t => { const [n, d] = t.split(":"); if (n !== "R") out.push({ b, f: freq(n), d: +d, k: s.lead }); b += +d; });
  s.chords.split("|").forEach((c, i) => {
    const at = i * s.beats, [root, ...up] = c.split(" ");
    out.push({ b: at, f: freq(root), d: s.beats * 0.9, k: "bass" });
    [root, ...up].forEach(n => out.push({ b: at, f: freq(n) * 2, d: s.beats, k: "pad" }));
    if (s.lead === "pluck") up.forEach((n, j) => out.push({ b: at + 1 + j * 1.5, f: freq(n) * 2, d: 0.5, k: "tick" }));
  });
  return { notes: out.sort((x, y) => x.b - y.b), len: b, spb: 60 / s.bpm, vol: s.vol };
}
const VOICE = {   // 音色：[波形, 音の大きさ, 立ち上がり（秒）]
  pluck: ["triangle", 0.075, 0.008], bell: ["sine", 0.085, 0.012], bass: ["sine", 0.07, 0.02], pad: ["sine", 0.016, 0.35], tick: ["triangle", 0.018, 0.005]
};
function note(ctx, out, n, t, spb) {
  const [type, vol, att] = VOICE[n.k], dur = n.d * spb, o = ctx.createOscillator(), g = ctx.createGain();
  const end = t + (n.k === "pad" || n.k === "bass" ? dur : Math.max(dur, 0.5) + 0.25);
  o.type = type; o.frequency.value = n.f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att);
  if (n.k === "pad") { g.gain.setValueAtTime(vol, Math.max(t + att, end - 0.4)); g.gain.linearRampToValueAtTime(0.0001, end); }
  else g.gain.exponentialRampToValueAtTime(0.0001, end);
  o.connect(g).connect(out); o.start(t); o.stop(end + 0.02);
}
let cur = null, timer = 0;   // cur：いま流している曲 { name, song, gain, start, i, loop }
function pump() {
  if (!cur || cur.ctx.state !== "running") return;
  const { ctx, song, gain } = cur, until = ctx.currentTime + 1.2;
  if (cur.start === null) cur.start = ctx.currentTime + 0.1;
  for (;;) {
    const n = song.notes[cur.i], t = cur.start + (cur.loop * song.len + n.b) * song.spb;
    if (t > until) break;
    if (t > ctx.currentTime - 0.05) note(ctx, gain, n, Math.max(t, ctx.currentTime), song.spb);
    if (++cur.i >= song.notes.length) { cur.i = 0; cur.loop++; }
  }
}
window.BGM = {
  songs: SONGS, compile, note,
  playing: () => cur && cur.name,
  play(ctx, name) {
    if (cur && cur.name === name) return;
    this.stop();
    const gain = ctx.createGain(), song = compile(SONGS[name]);
    gain.gain.value = song.vol; gain.connect(ctx.destination);
    cur = { name, song, gain, ctx, start: null, i: 0, loop: 0 };
    if (!timer) timer = setInterval(pump, 250);
    pump();
  },
  stop() {
    if (!cur) return;
    const { ctx, gain } = cur; cur = null;
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime); gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    setTimeout(() => gain.disconnect(), 3000);
  }
};
}
