/** 課題：一覧、問題の表示、クリアの記録 */
import { art, h } from "../../shared/lab/lab.ts";
import { scene } from "./scenes.ts";
import { GROUPS, nameOf, type Page, type Task, TASKS } from "./tasks.ts";

const PREFIX = "web-studio:task:", CLEARED = "web-studio:cleared";
/** 保存できない端末では、開いている間だけ覚える */
const memory = new Map<string, string>();
const read = (k: string): string | null => { try { return localStorage.getItem(k) ?? memory.get(k) ?? null; } catch { return memory.get(k) ?? null; } };
const write = (k: string, v: string): void => { memory.set(k, v); try { localStorage.setItem(k, v); } catch { /* memory が代わり */ } };
const parse = <T>(s: string | null): T | null => { try { return JSON.parse(s ?? "null") as T | null; } catch { return null; } };

export interface Code { html: string; css: string }
export const starter = (t: Task): Code => ({ html: t.html, css: t.css });
export const answer = (t: Task): Code => ({ ...starter(t), ...t.answer });
export const kept = (t: Task): Code => parse<Code>(read(PREFIX + t.id)) ?? starter(t);
export const keep = (t: Task, c: Code): void => write(PREFIX + t.id, JSON.stringify({ html: c.html, css: c.css }));

export class Challenge {
  readonly panel = h("div", { class: "goals task", id: "goals", role: "tabpanel", "aria-labelledby": "tab-goals", tabindex: 0, hidden: true });
  readonly list = h("dialog", { id: "list", "aria-labelledby": "list-title" });
  private cleared = new Set(parse<string[]>(read(CLEARED)) ?? []);
  private task: Task | null = null;
  private checks = h("ul");
  private end = h("div");

  constructor(private readonly pick: (t: Task | null) => void, private readonly picture: (c: Code) => string) {}

  score(): string { return `${TASKS.filter((t) => this.cleared.has(t.id)).length} / ${TASKS.length}`; }

  show(t: Task): void {
    this.task = t; this.checks = h("ul"); this.end = h("div", { class: "end" });
    const hints = h("ol", { class: "hints" });
    const hint = h("button", { class: "plain", onclick: () => { hints.append(h("li", {}, t.hints[hints.childElementCount])); count(); hints.lastElementChild!.scrollIntoView({ block: "nearest" }); } });
    const count = (): void => { hint.textContent = `ヒント ${hints.childElementCount}/${t.hints.length}`; hint.disabled = hints.childElementCount === t.hints.length; };
    count();
    // 完成の例は、幅480pxで組み立てたページを縮めて見せる
    const view = h("iframe", { title: "完成の例", sandbox: "allow-same-origin", tabindex: -1 }), shell = h("div", { class: "example" }, view);
    view.onload = () => { const d = view.contentDocument; if (d?.body) shell.style.setProperty("--tall", String(Math.min(340, Math.max(90, d.body.getBoundingClientRect().bottom + 12)))); };
    new ResizeObserver(() => { if (shell.clientWidth) shell.style.setProperty("--k", String(shell.clientWidth / 480)); }).observe(shell);
    view.srcdoc = this.picture(answer(t));
    this.panel.replaceChildren(
      h("div", { class: "row" }, h("button", { class: "plain", onclick: () => this.open() }, "課題一覧"), h("button", { class: "plain", onclick: () => this.pick(null) }, "自分の作品にもどる")),
      art(scene(t.id)), h("h3", {}, nameOf(t)), h("p", {}, t.text), this.checks, this.end, hint, hints, h("h4", {}, "完成の例"), shell);
    this.panel.scrollTop = 0;
  }

  /** できあがりを調べて印をつける。はじめて全部そろったときだけ true */
  judge(page: Page, broken: boolean): boolean {
    const t = this.task;
    if (!t) return false;
    const done = t.checks.map((c) => { try { return c.test(page); } catch { return false; } });
    this.checks.replaceChildren(...t.checks.map((c, i) => h("li", { class: done[i] ? "done" : "" }, h("span", { "aria-hidden": "true" }, done[i] ? "✓" : ""), h("div", {}, c.text, done[i] && h("span", { class: "hide" }, "（達成）")))));
    const clear = done.every(Boolean) && !broken, before = this.end.childElementCount > 0;
    if (clear === before) return false;
    this.end.replaceChildren();
    if (!clear) return false;
    this.cleared.add(t.id); write(CLEARED, JSON.stringify([...this.cleared]));
    const a = answer(t);
    this.end.append(h("p", { class: "headline" }, "クリア！"), h("button", { class: "run", onclick: () => this.next() }, this.last() ? "課題一覧へ" : "次の課題へ"),
      h("details", {}, h("summary", {}, "答えの例を見る"), h("pre", {}, [t.answer.html && a.html, t.answer.css && a.css].filter(Boolean).join("\n").trimEnd())));
    return true;
  }

  reveal(): void { this.end.scrollIntoView({ block: "nearest" }); }
  last(): boolean { return this.task === TASKS[TASKS.length - 1]; }
  next(): void { if (this.last()) this.open(); else this.pick(TASKS[TASKS.indexOf(this.task!) + 1]); }

  open(): void {
    const close = (): void => this.list.close();
    this.list.replaceChildren(
      h("div", { class: "list-head" }, h("h2", { id: "list-title" }, "課題"), h("span", { id: "list-count" }, `${this.score()} クリア`), h("button", { class: "plain", onclick: close }, "閉じる")),
      ...GROUPS.map((g) => h("section", {}, h("h3", {}, g.title), h("ul", {}, ...g.tasks.map((t) => {
        const thumb = art(scene(t.id)); thumb.classList.add("thumb");
        return h("li", {}, h("button", { onclick: () => { close(); this.pick(t); } }, thumb, h("span", { class: "name" }, nameOf(t)), this.cleared.has(t.id) && h("span", { class: "clear" }, "クリア")));
      })))),
      h("p", { class: "list-foot" }, "クリアの記録と書いたコードは、この端末のブラウザに残ります。", h("button", { class: "plain", onclick: () => this.forget() }, "記録とコードを消す")));
    if (!this.list.open) this.list.showModal();
    this.list.scrollTop = 0;
  }
  private forget(): void {
    this.cleared.clear();
    for (const k of [CLEARED, ...TASKS.map((t) => PREFIX + t.id)]) { memory.delete(k); try { localStorage.removeItem(k); } catch { /* 消すものがない */ } }
    if (this.task) this.pick(this.task);
    this.open();
  }
}
