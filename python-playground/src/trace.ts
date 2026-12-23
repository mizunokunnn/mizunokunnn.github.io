import type { TraceRow } from "./protocol.ts";

/** 変数に値が入るたびに1行増える表 */
export class TraceTable {
  private rows: TraceRow[] = [];
  private code: string[] = [];
  private isFull = false;
  private drawing = 0;

  constructor(
    private readonly box: HTMLElement,
    private readonly onPick: (line: number) => void,
  ) {
    this.clear();
  }

  clear(): void {
    this.reset("");
    this.say("実行すると、変数に値が入るたびに1行ずつ増えます。");
  }

  reset(code: string): void {
    cancelAnimationFrame(this.drawing);
    this.drawing = 0;
    this.rows = [];
    this.code = code.split("\n");
    this.isFull = false;
    this.box.replaceChildren();
  }

  add(row: TraceRow): void {
    this.rows.push(row);
    this.drawing ||= requestAnimationFrame(() => this.draw());
  }

  full(): void {
    this.isFull = true;
    this.drawing ||= requestAnimationFrame(() => this.draw());
  }

  /** 入力待ちのとき、いちばん新しい行が見えるようにする */
  showLatest(): void {
    this.draw();
    this.box.scrollTop = this.box.scrollHeight;
  }

  finish(): void {
    this.draw();
    if (!this.rows.length) this.say("変数に値を入れた行はありませんでした。");
  }

  private say(text: string): void {
    const note = document.createElement("p");
    note.textContent = text;
    this.box.append(note);
  }

  private draw(): void {
    cancelAnimationFrame(this.drawing);
    this.drawing = 0;
    const { scrollTop, scrollLeft } = this.box;
    this.box.replaceChildren();
    if (this.rows.length) this.box.append(this.table());
    if (this.isFull) this.say("長いので、ここまでで記録を止めました。プログラムは最後まで動きます。");
    this.box.scrollTo(scrollLeft, scrollTop);
  }

  private table(): HTMLTableElement {
    const names = [...new Set(this.rows.flatMap((row) => Object.keys(row.values)))];
    const table = document.createElement("table");

    const head = table.createTHead().insertRow();
    const heading = (text: string, scope = "") => {
      const cell = document.createElement("th");
      cell.scope = "col";
      if (scope) {
        const small = document.createElement("small");
        small.textContent = `関数 ${scope}`;
        cell.append(small);
      }
      cell.append(text);
      head.append(cell);
    };
    heading("行");
    heading("コード");
    for (const name of names) {
      const [variable, scope] = name.split(":").reverse();
      heading(variable, scope);
    }

    const body = table.createTBody();
    for (const row of this.rows) {
      const line = body.insertRow();
      const where = document.createElement("th");
      where.scope = "row";
      const button = document.createElement("button");
      button.textContent = `${row.line}行目`;
      button.onclick = () => this.onPick(row.line);
      where.append(button);
      line.append(where);

      const code = line.insertCell();
      code.className = "code";
      code.textContent = this.code[row.line - 1]?.trim() ?? "";
      code.title = code.textContent;

      for (const name of names) {
        const cell = line.insertCell();
        const changed = row.changed.includes(name);
        cell.textContent = row.values[name] ?? (changed ? "（消えた）" : "");
        cell.title = cell.textContent;
        if (changed) cell.className = "changed";
      }
    }
    return table;
  }
}
