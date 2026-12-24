/** 模擬テスト：20問をまとめて解き、最後に採点する */
import { h, pick, shuffle } from "../../shared/lab/lab.ts";
import { ALL, CATS, item } from "./bank/index.ts";
import { card, onKeys } from "./drill.ts";
import { clock } from "./exam.ts";
import { addTest, tests } from "./log.ts";

const TOTAL = 20, LIMIT = 20 * 60;
/** どの分野からも1問以上出す */
function paper(): string[] {
  const first = CATS.map((c) => pick(c.ids));
  return shuffle([...first, ...shuffle(ALL.filter((id) => !first.includes(id))).slice(0, TOTAL - first.length)]);
}
export function mock(): HTMLElement {
  const el = h("div", { class: "solve" });
  let timer: ReturnType<typeof setInterval> | undefined;
  function intro(): void {
    onKeys("mock"); clearInterval(timer);
    el.replaceChildren(h("section", { class: "panel" }, h("h2", {}, "模擬テスト"), h("p", {}, `全部の分野から${TOTAL}問が出る。時間は20分。答えと解説は、最後に採点するとまとめて出る。`), h("button", { class: "btn main", onclick: run }, "テストを始める"),
      tests.length > 0 && h("div", {}, h("h3", {}, "これまでの得点"), h("ul", { class: "plain" }, ...[...tests].reverse().map((t) => h("li", {}, `${t.at}　${t.score} ／ ${t.total}問　${clock(t.sec)}`))))));
  }
  function run(): void {
    const start = Date.now(), nums: HTMLButtonElement[] = [], time = h("b", { role: "timer" });
    let at = 0, sure = false;
    const cards = paper().map((id) => card(item(id), false, () => { sure = false; draw(); }));
    const spot = h("div"), left = h("p", { class: "sub", "aria-live": "polite" });
    const back = h("button", { class: "btn", onclick: () => go(at - 1) }, "前の問題"), next = h("button", { class: "btn", onclick: () => go(at + 1) }, "次の問題"), end = h("button", { class: "btn main", onclick: () => { const n = cards.filter((c) => c.mine() === undefined).length; if (n && !sure) { sure = true; left.textContent = `まだ答えていない問題が${n}問ある。このまま採点するなら、もう一度「採点する」を押そう。`; return; } grade(); } }, "採点する");
    nums.push(...cards.map((_, i) => h("button", { "aria-label": `${i + 1}問目`, onclick: () => go(i) }, String(i + 1))));
    function draw(): void {
      nums.forEach((b, i) => { b.classList.toggle("done", cards[i].mine() !== undefined); if (i === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      back.disabled = !at; next.disabled = at === TOTAL - 1;
      left.textContent = `答えた問題 ${cards.filter((c) => c.mine() !== undefined).length} ／ ${TOTAL}`;
    }
    const go = (n: number): void => { if (n < 0 || n >= TOTAL) return; at = n; spot.replaceChildren(cards[n].el); draw(); window.scrollTo(0, 0); };
    const sec = (): number => Math.min(LIMIT, Math.floor((Date.now() - start) / 1000));
    function grade(): void {
      clearInterval(timer); onKeys("mock");
      const used = sec(), good = cards.filter((c) => c.mine() === c.q.opts[0]).length, d = new Date();
      cards.forEach((c) => c.open());
      addTest({ at: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`, score: good, total: TOTAL, sec: used });
      const list = cards.map((c, i) => { const ok = c.mine() === c.q.opts[0]; return h("details", { class: ok ? "res ok" : "res" }, h("summary", {}, h("b", {}, ok ? "○" : "×"), h("span", {}, `${i + 1}　${c.q.text.replace(/`|\*\*/g, "")}`)), c.el); });
      el.replaceChildren(h("section", { class: "panel" }, h("h2", { tabindex: -1 }, `${TOTAL}問のうち ${good}問 正解`), h("p", {}, `かかった時間 ${clock(used)}${used >= LIMIT ? "（時間切れ）" : ""}。問題を押すと、答えと解説が開く。`), h("div", { class: "row" }, h("button", { class: "btn main", onclick: run }, "別の20問に挑戦する"), h("button", { class: "btn", onclick: intro }, "これまでの得点を見る"))), ...list);
      window.scrollTo(0, 0); el.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
    }
    const tick = (): void => { const rest = LIMIT - sec(); time.textContent = `残り ${clock(rest)}`; if (rest <= 0) grade(); };
    clearInterval(timer); timer = setInterval(tick, 500); tick();
    el.replaceChildren(h("div", { class: "top" }, h("b", {}, "模擬テスト"), h("span", { class: "tally" }, time)), h("nav", { class: "nums", "aria-label": "問題の番号" }, ...nums), spot, h("div", { class: "row" }, back, next, end), left);
    onKeys("mock", (e) => { if (el.offsetParent && /^[0-3]$/.test(e.key)) cards[at].choose(Number(e.key)); });
    go(0);
  }
  intro();
  return el;
}
