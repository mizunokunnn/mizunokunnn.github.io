/** 課題：一覧と、組み立てて動かす画面 */
import { kachiko, nejimaru } from "../../pc-adventure/src/chars.ts";
import { art, h } from "../../shared/lab/lab.ts";
import { confetti, figure, guide, type Mood } from "../../shared/lab/stage.ts";
import { SCENE } from "./art.ts";
import { Editor, legend } from "./editor.ts";
import { finish, type Node, python, type Resolve } from "./engine.ts";
import { Player } from "./player.ts";
import { strings } from "../../shared/save.ts";
import { read, write } from "./store.ts";
import { begin, GROUPS, nameOf, type Task, TASKS } from "./tasks.ts";

/** クリアした課題と、動かした回数 */
export const cleared = new Set(strings(read("cleared", [])));
export const runs = read<Record<string, number>>("runs", {});
export const checkAll = (t: Task, program: Node[]): (string | null)[] => {
  const find: Resolve = (n) => t.parts.find((p) => p.id === n.part)!;
  return t.cases.map(({ data }) => { const s = begin(t, data); return finish(program, find, s) ?? t.ok(s, data); });
};
/** 前に作った図。部品が変わっていたら使わない */
const kept = (t: Task): Node[] => { const p = read<Node[]>(`task:${t.id}`, []); try { checkAll(t, p); return p; } catch { return []; } };
const thumb = (t: Task): string => `<svg viewBox="0 0 400 240">${t.draw(begin(t, t.cases[0].data), t.cases[0].data)}</svg>`;

export function make(): HTMLElement {
  const page = h("div");
  const home = (back?: Task): void => {
    const cards = new Map<Task, HTMLElement>();
    page.replaceChildren(guide(SCENE, nejimaru, "ネジまる", "図を組み立てて、動かそう", "拙者はネジまる。ここは、仕事の手順を図にする工房でござる。部品を選んで、線の上の ＋ に入れてくだされ。", "happy").el,
      h("div", { class: "panel" }, h("p", { class: "score" }, h("b", {}, `${TASKS.filter((t) => cleared.has(t.id)).length} / ${TASKS.length}`), " クリア"),
        ...GROUPS.map((g) => h("section", { class: "group" }, h("h3", {}, g.title, h("span", { class: "sub" }, g.about)), h("div", { class: "cards" }, ...g.tasks.map((t) => {
          const c = h("button", { class: "card", onclick: () => open(t) }, art(thumb(t)), h("span", { class: "name" }, nameOf(t)), cleared.has(t.id) && h("span", { class: "ok" }, "クリア")); cards.set(t, c); return c;
        }))))));
    if (back) { cards.get(back)!.focus({ preventScroll: true }); cards.get(back)!.scrollIntoView({ block: "center" }); }
  };
  const open = (t: Task): void => { page.replaceChildren(work(t, () => home(t), (n) => open(n))); page.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); scrollTo(0, 0); };
  const want = TASKS.find((t) => `#task=${t.id}` === location.hash);
  if (want) queueMicrotask(() => open(want)); else home();
  return page;
}

function work(t: Task, home: () => void, open: (t: Task) => void): HTMLElement {
  const find: Resolve = (n) => t.parts.find((p) => p.id === n.part)!;
  let at = 0, seen: (string | null)[] | null = null;
  const face = h("div", { class: "face" }), words = h("p", { "aria-live": "polite" });
  const speak = (text: string, mood: Mood = "normal"): void => { words.textContent = text; const f = figure(kachiko(mood)); f.classList.add("hop"); face.replaceChildren(f); };
  const chips = h("div", { class: "chips", role: "group", "aria-label": "ためす場合" }), result = h("div", { "aria-live": "polite" });
  const drawChips = (): void => { chips.replaceChildren(...t.cases.map((c, i) => { const r = seen?.[i]; return h("button", { class: `chip${seen ? (r ? " no" : " yes") : ""}`, "aria-pressed": String(i === at), onclick: () => { at = i; drawChips(); player.stop(); } }, h("span", { class: "mark", "aria-hidden": "true" }, seen ? (r ? "×" : "✓") : ""), c.name, seen && h("span", { class: "hide" }, r ? "（うまくいかない）" : "（うまくいった）")); })); };
  const editor = new Editor({
    parts: t.parts, find, name: () => t.title, note: (x) => speak(x),
    changed: () => { write(`task:${t.id}`, editor.program); seen = null; result.replaceChildren(); drawChips(); player.stop(); },
  });
  editor.load(kept(t));
  const next = TASKS[TASKS.indexOf(t) + 1];
  const player: Player = new Player({
    program: () => editor.program, find, start: () => begin(t, t.cases[at].data), draw: (s) => t.draw(s, t.cases[at].data), label: () => `${t.title}の舞台。${t.cases[at].name}`,
    mark: (a, r, w) => editor.show(a, r, w), lock: (on) => editor.lock(on),
    begin: () => { result.replaceChildren(); speak(editor.program.length ? "いくわよ、カチ、カチ！ 光った箱を、目で追ってちょうだい。" : "まだ箱がないわ。部品を入れてから動かして！", "normal"); },
    done: (s, error) => {
      if (!editor.program.length) { speak("まだ箱がないわ。左の部品を選んで、＋を押してね。", "think"); return; }
      runs[t.id] = (runs[t.id] ?? 0) + 1; write("runs", runs);
      const why = error ?? t.ok(s, t.cases[at].data);
      seen = checkAll(t, editor.program); drawChips();
      const bad = seen.findIndex((x) => x !== null);
      if (bad < 0) {
        const first = !cleared.has(t.id);
        cleared.add(t.id); write("cleared", [...cleared]);
        if (first) confetti();
        speak(t.cases.length > 1 ? "全部の場合で、ぴったり！ いいテンポよ！" : "ぴったり！ いいテンポよ！", "happy");
        const usesPy = t.parts.every((p) => p.py || p.times);
        result.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "クリア！")), h("p", {}, t.after),
          h("div", { class: "row" }, next ? h("button", { class: "btn main", onclick: () => open(next) }, "次の課題へ") : h("button", { class: "btn main", onclick: home }, "課題の一覧へ")),
          usesPy && h("details", {}, h("summary", {}, "この図を、Pythonの形で見る"), h("pre", { tabindex: 0 }, python(editor.program, find).trimEnd()), h("p", { class: "sub" }, "図の中の言葉をそのまま変数の名前にした、流れを見るための例です。"))));
      } else if (why) { speak("おしい！ どの箱で思った動きと変わったか、1つずつ進めて見てみて。", "think"); result.replaceChildren(h("div", { class: "say bad" }, h("p", {}, h("strong", {}, error ? "途中で止まりました" : "まだうまくいきません")), h("p", {}, why))); }
      else {
        speak("この場合はうまくいったわ。でも、ほかの場合はどうかしら？", "surprise");
        result.replaceChildren(h("div", { class: "say bad" }, h("p", {}, h("strong", {}, `「${t.cases[bad].name}」では、うまくいきません`)), h("p", {}, "どんな場合でも同じ図で動くように直そう。"), h("button", { class: "btn main", onclick: () => { at = bad; drawChips(); player.stop(); result.replaceChildren(); } }, "この場合をためす")));
      }
    },
  });
  const hints = h("ol", { class: "hints" }), more = h("button", { class: "btn", onclick: () => { hints.append(h("li", {}, t.hints[hints.childElementCount])); count(); } });
  const count = (): void => { more.textContent = `ヒント ${hints.childElementCount} / ${t.hints.length}`; more.disabled = hints.childElementCount === t.hints.length; };
  count(); drawChips(); speak("部品をならべたら、「動かす」を押してね。まちがえても平気。動かして直すのよ！", "happy");
  const table = t.parts.some((p) => p.sets);
  return h("div", { class: "work" },
    h("div", { class: "work-head" }, h("button", { class: "btn", onclick: home }, "課題の一覧"), h("h2", { tabindex: -1 }, nameOf(t)), cleared.has(t.id) && h("span", { class: "ok" }, "クリア")),
    h("div", { class: "side" }, h("div", { class: "ask" }, h("p", {}, t.text)), h("h3", {}, "部品"), editor.shelf, h("div", { class: "help" }, more, hints), legend()),
    editor.view,
    h("div", { class: "show" }, player.stage, h("div", { class: "talk" }, face, h("div", { class: "bubble" }, words)), t.cases.length > 1 && chips, player.controls, result, table && player.table));
}
