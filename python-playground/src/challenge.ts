// 課題モード：一覧、問題の表示、判定の結果、クリアの記録。
import type { JudgeResult } from "./protocol.ts";
import type { RaceKind } from "./race.ts";
import { drawScene } from "./scenes.ts";
import { explain } from "./errors.ts";
import type { Notes } from "../../shared/why.ts";
import { GROUPS, nameOf, type Task, TASKS } from "./tasks.ts";

export type Verdict = JudgeResult | "timeout";

const PREFIX = "python-playground:task:";
const CLEARED = "python-playground:cleared";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function element(tag: string, className: string, text = ""): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

/** 空白と空行の違いは、間違いにしない */
const tidy = (text: string) =>
  text
    .split("\n")
    .map((line) => line.replace(/\s/g, ""))
    .filter(Boolean)
    .join("\n");

export class Challenge {
  current: Task | null = null;
  private cleared = new Set<string>();

  constructor(
    private readonly onPick: (task: Task) => void,
    private readonly onRace: (kind: RaceKind) => void,
    private readonly onMeasure: (task: Task) => void,
    private readonly notes: Notes,
  ) {
    try {
      this.cleared = new Set(JSON.parse(localStorage.getItem(CLEARED) ?? "[]"));
    } catch {
      // 記録を読めない端末では、記録なしで使う
    }
    $("task-hint").onclick = () => this.showHint();
    $("task-race").onclick = () => this.onRace(this.current!.compare!);
    $("task-fold").onclick = () => this.fold(!$("task-body").hidden);
    $("tasks").onclick = () => this.openList();
    $("task-list-button").onclick = () => this.openList();
    $("list-close").onclick = () => $<HTMLDialogElement>("list").close();
    $("list-reset").onclick = () => this.forget();
  }

  /** 書きかけのコード。なければ最初のコード */
  code(task: Task): string {
    try {
      return localStorage.getItem(PREFIX + task.id) ?? task.starter;
    } catch {
      return task.starter;
    }
  }

  keep(code: string): void {
    if (!this.current) return;
    try {
      localStorage.setItem(PREFIX + this.current.id, code);
    } catch {
      // 保存できない端末では、保存なしで使う
    }
  }

  show(task: Task | null): void {
    this.current = task;
    $("task").hidden = !task;
    $("judge").hidden = !task;
    $("new").textContent = task ? "最初に戻す" : "新規（全部消す）";
    if (!task) return;
    $("task-race").hidden = !task.compare;
    $("task-title").textContent = `課題${nameOf(task)}`;
    const text = $("task-text");
    text.replaceChildren(...task.text.map((line) => element("p", "", line)));
    const example = element("div", "example");
    if (task.example.input) {
      example.append(this.box(task.example.input.includes("(") ? "呼び出し" : "入力の例", task.example.input));
    }
    example.append(this.box(task.example.input?.includes("(") ? "返す値" : "表示の例", task.example.output));
    text.append(example);
    $("task-hints").replaceChildren();
    this.updateHint();
    this.fold(false);
    this.draw("");
  }

  draw(output: string): void {
    if (this.current) $("task-scene").innerHTML = drawScene(this.current.id, output);
  }

  private box(title: string, text: string): HTMLElement {
    const box = element("div", "");
    box.append(element("h4", "", title), element("pre", "", text));
    return box;
  }

  private fold(closed: boolean): void {
    $("task-body").hidden = closed;
    $("task-fold").textContent = closed ? "問題を開く" : "たたむ";
    $("task-fold").setAttribute("aria-expanded", String(!closed));
  }

  private showHint(): void {
    const list = $("task-hints");
    const hint = this.current?.hints[list.childElementCount];
    if (hint) {
      list.append(element("li", "", hint));
      this.notes.peeked(this.current!.id, `課題${nameOf(this.current!)}`, list.childElementCount);
    }
    this.fold(false);
    this.updateHint();
    list.lastElementChild?.scrollIntoView({ block: "nearest" });
  }

  private updateHint(): void {
    const button = $<HTMLButtonElement>("task-hint");
    const total = this.current!.hints.length;
    const shown = $("task-hints").childElementCount;
    button.disabled = shown >= total;
    button.textContent = `ヒント ${shown}/${total}`;
  }

  /** 判定の結果を表にする。全部合っていればクリアを記録する */
  report(verdicts: Verdict[], code: string): HTMLElement {
    const task = this.current!;
    const passed = verdicts.map((verdict, i) => this.passes(verdict, task.tests[i].expect));
    const clear = verdicts.length === task.tests.length && passed.every(Boolean);
    // 最初のコードのまま判定しただけなら、回数に入れない
    if (clear || code.trim() !== task.starter.trim()) this.notes.judged(task.id, `課題${nameOf(task)}`, code.trim(), clear);
    const box = element("div", clear ? "verdict clear" : "verdict");
    const count = passed.filter(Boolean).length;
    const score = count ? `${task.tests.length}つのうち${count}つ正解` : "まだ合っていません";
    box.append(element("p", "headline", clear ? "クリア！" : score));

    if (clear) this.celebrate(box, task);

    const advice = clear ? "" : this.advice(verdicts, passed);
    if (advice) box.append(element("p", "", advice));

    const wrap = element("div", "wide");
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    const first = task.tests[0];
    const label = first.call ? "呼び出し" : [first.given && "リスト", first.inputs && "入力"].filter(Boolean).join("と");
    for (const title of ["", label, first.call ? "正しい値" : "正しい表示", first.call ? "返ってきた値" : "あなたの表示"]) {
      if (title || title === "" && !head.cells.length) {
        const cell = element("th", "", title) as HTMLTableCellElement;
        cell.scope = "col";
        head.append(cell);
      }
    }
    const body = table.createTBody();
    task.tests.forEach((test, i) => {
      const row = body.insertRow();
      const verdict = verdicts[i];
      const mark = row.insertCell();
      mark.className = passed[i] ? "good" : "bad";
      mark.textContent = passed[i] ? "○" : "×";
      mark.setAttribute("aria-label", passed[i] ? "正解" : "不正解");
      if (label) {
        row.insertCell().textContent =
          test.call ??
          [
            ...Object.values(test.given ?? {}).map((list) => list.join(", ")),
            ...(test.inputs ?? []).map((value) => (test.given ? `入力 ${value}` : value)),
          ].join("\n");
      }
      row.insertCell().textContent = test.expect;
      const yours = row.insertCell();
      if (!verdict) yours.textContent = "（調べていません）";
      else if (verdict === "timeout") yours.textContent = "（終わりませんでした）";
      else if (verdict.problem === "input") yours.textContent = "（入力が足りません）";
      else if (verdict.problem === "missing") yours.textContent = "（関数がありません）";
      else if (verdict.problem === "flood") yours.textContent = "（表示が多すぎます）";
      else if (verdict.error) yours.textContent = verdict.output + `（${verdict.error.line ? `${verdict.error.line}行目で` : ""}エラー）`;
      else yours.textContent = verdict.output.trim() || "（表示なし）";
    });
    wrap.append(table);
    box.append(wrap);
    if (clear) {
      const details = document.createElement("details");
      details.append(element("summary", "", "答えの例を見る"), element("pre", "", task.answer.trimEnd()));
      box.append(details);
    }
    return box;
  }

  private passes(verdict: Verdict | undefined, expect: string): boolean {
    return !!verdict && verdict !== "timeout" && !verdict.error && !verdict.problem && tidy(verdict.output) === tidy(expect);
  }

  private advice(verdicts: Verdict[], passed: boolean[]): string {
    const i = passed.indexOf(false);
    const verdict = verdicts[i];
    const expect = this.current!.tests[i].expect;
    if (!verdict) return "";
    if (verdict === "timeout") return "プログラムが終わりませんでした。くり返しが終わる条件を確かめましょう。";
    if (verdict.problem === "input") return "input( ) の回数が、用意された入力より多くなっています。";
    if (verdict.problem === "flood") return "表示が多すぎます。くり返しが終わる条件を確かめましょう。";
    if (verdict.problem === "missing") return `関数 ${this.current!.tests[i].call!.split("(")[0]} が見つかりません。def の行の名前を確かめましょう。`;
    if (verdict.error) return `${verdict.error.line ? `${verdict.error.line}行目でエラーになりました。` : ""}${explain(verdict.error) || verdict.error.message}`;
    const yours = tidy(verdict.output);
    if (yours === "None") return "関数が値を返していません。print ではなく return を使います。";
    if (/\d\.\d/.test(yours) && !/\d\.\d/.test(expect)) return "数が小数になっています。整数の割り算には // を使います。";
    if (yours.normalize("NFKC") === tidy(expect).normalize("NFKC")) return "全角と半角が違うところがあります。";
    return "";
  }

  private celebrate(box: HTMLElement, task: Task): void {
    this.cleared.add(task.id);
    try {
      localStorage.setItem(CLEARED, JSON.stringify([...this.cleared]));
    } catch {
      // 記録できない端末では、記録なしで使う
    }
    const row = element("div", "next");
    const next = TASKS[TASKS.indexOf(task) + 1];
    const go = element("button", "run", next ? "次の課題へ" : "課題一覧へ");
    go.onclick = () => (next ? this.onPick(next) : this.openList());
    row.append(go);
    if (task.compare) {
      const graph = element("button", "plain", "比べた回数をグラフで見る");
      graph.onclick = () => this.onMeasure(task);
      row.append(graph);
    }
    box.append(this.notes.box(task.id, `課題${nameOf(task)}`), row);
  }

  private openList(): void {
    $("list-count").textContent = `${TASKS.filter((task) => this.cleared.has(task.id)).length} / ${TASKS.length} クリア`;
    $("list-groups").replaceChildren(
      ...GROUPS.map((group) => {
        const section = document.createElement("section");
        const list = element("ul", "");
        for (const task of group.tasks) {
          const button = element("button", "");
          const scene = element("span", "thumb");
          scene.innerHTML = drawScene(task.id, "");
          const cleared = this.cleared.has(task.id);
          button.append(scene, element("span", "name", nameOf(task)));
          if (cleared) button.append(element("span", "done", "クリア"));
          button.onclick = () => {
            $<HTMLDialogElement>("list").close();
            this.onPick(task);
          };
          const item = document.createElement("li");
          item.append(button);
          list.append(item);
        }
        const heading = element("h3", "", group.title);
        if (group.race) {
          const race = element("button", "plain", "計算量の競争を見る");
          race.onclick = () => {
            $<HTMLDialogElement>("list").close();
            this.onRace("search");
          };
          heading.append(race);
        }
        section.append(heading, list);
        return section;
      }),
    );
    const dialog = $<HTMLDialogElement>("list");
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  private forget(): void {
    this.cleared.clear();
    this.notes.clear();
    try {
      localStorage.removeItem(CLEARED);
      for (const task of TASKS) localStorage.removeItem(PREFIX + task.id);
    } catch {
      // 消すものがない
    }
    this.openList();
  }
}
