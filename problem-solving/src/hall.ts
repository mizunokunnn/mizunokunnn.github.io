/** 昼休みの列を動かして見せる */
import { h } from "../../shared/lab/lab.ts";
import { art } from "../../shared/lab/lab.ts";
import { body, HALL } from "./art.ts";
import { clock, GOAL, PEOPLE, type Result } from "./sim.ts";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPEED = 240, COLS = 14;
const place = (n: number): [number, number] => { const row = Math.floor(n / COLS), c = n % COLS; return [250 + (row % 2 ? COLS - 1 - c : c) * 53, 160 + row * 46]; };
let stop = (): void => {};

/** r を最初から動かす。play が false なら、いちばん混んでいる所で止めておく */
export function hall(r: Result, play: boolean, done: () => void): HTMLElement {
  stop();
  const pic = art(`<svg viewBox="0 0 1000 400">${HALL}${r.people.map((p) => `<g class="person" opacity="0">${body(p.grade)}</g>`).join("")}</svg>`, "売店の前に並ぶ人の列");
  pic.classList.add("hall");
  const people = [...pic.querySelectorAll<SVGGElement>(".person")], time = h("b"), queue = h("b"), bought = h("b");
  const el = h("div", { class: "lunch" }, h("div", { class: "meters" }, h("span", {}, "時刻 ", time), h("span", {}, "並んでいる人 ", queue), h("span", {}, "買えた人 ", bought)), pic);
  const at: ([number, number] | null)[] = people.map(() => null);
  const draw = (t: number, k: number): void => {
    let n = 0, ok = 0;
    r.people.forEach((p, i) => {
      const g = people[i];
      if (p.done <= t) {
        ok++;
        const past = (t - p.done) / 60;
        g.setAttribute("opacity", past < 1.2 ? "1" : "0");
        if (past < 1.2) g.setAttribute("transform", `translate(${220 - past * 190} ${290 + past * 60})`);
        return;
      }
      if (p.come > t) return;
      const to = place(n++), now = at[i] ?? [1030, to[1]];
      now[0] += (to[0] - now[0]) * k; now[1] += (to[1] - now[1]) * k;
      at[i] = now;
      g.setAttribute("opacity", "1"); g.setAttribute("transform", `translate(${now[0].toFixed(1)} ${now[1].toFixed(1)})`);
    });
    time.textContent = clock(t); queue.textContent = `${n}人`; bought.textContent = `${ok} / ${PEOPLE}人`;
    time.classList.toggle("over", t > GOAL && n > 0);
  };
  if (!play) { draw(r.people[Math.min(71, PEOPLE - 1)].come, 1); return el; }
  let t = 0, before = 0, live = true;
  const finish = (): void => { if (!live) return; live = false; skip.remove(); draw(r.last, 1); done(); };
  const skip = h("button", { class: "btn skip", onclick: finish }, "結果まで進める");
  el.append(skip);
  stop = () => { live = false; };
  const step = (now: number): void => {
    if (!live) return;
    const dt = before ? Math.min(60, now - before) / 1000 : 0;
    before = now; t += dt * SPEED;
    if (t >= r.last) { finish(); return; }
    draw(t, 1 - Math.exp(-dt * 9));
    requestAnimationFrame(step);
  };
  if (still) setTimeout(finish); else requestAnimationFrame(step);
  return el;
}
