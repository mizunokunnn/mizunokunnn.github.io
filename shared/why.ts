/** 課題ごとの「なぜそうしたか」と、提出用の記録。答えが合うだけで終わりやすい道具（Python、SQL、論理回路、データ分析）で使う。
 *  共用の端末で次の人に見えないよう、sessionStorage に置き、タブを閉じると消える。外部には何も送らない */
import type { Part } from "./record.ts";

export interface Entry {
  title: string;
  /** 判定した回数。クリアするまで数える */
  tries: number;
  ok: boolean;
  /** 開いたヒントの数。答えの例を見たときは seen */
  hints: number;
  seen: boolean;
  /** 判定したときに書いてあったもの。クリアしたら、クリアしたときのもの */
  work: string;
  why: string;
}

const STUCK = "どこまでできたか。どこで困っているか。";
const NOTE = "自分の言葉で書こう。「記録を提出用に出す」の画像に入ります。タブを閉じると消えます。";

export class Notes {
  private readonly all: Map<string, Entry>;

  constructor(private readonly key: string, private readonly asks: Record<string, string>) {
    let saved: [string, Entry][] = [];
    try {
      saved = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    } catch {
      // 読めない端末では、記録なしで始める
    }
    this.all = new Map(saved);
  }

  private keep(): void {
    try {
      sessionStorage.setItem(this.key, JSON.stringify([...this.all]));
    } catch {
      // 保存できない端末では、画面を開いている間だけ覚えておく
    }
  }

  get(id: string): Entry | undefined {
    return this.all.get(id);
  }

  /** 判定が終わるたびに呼ぶ */
  judged(id: string, title: string, work: string, ok: boolean): void {
    const entry = this.open(id, title);
    if (!entry.ok) entry.tries++;
    if (ok || !entry.ok) entry.work = work;
    entry.ok ||= ok;
    this.keep();
  }

  /** ヒントや答えの例は、クリアする前に見たものだけを数える */
  peeked(id: string, title: string, hints: number, seen = false): void {
    const entry = this.open(id, title);
    if (entry.ok) return;
    entry.hints = Math.max(entry.hints, hints);
    entry.seen ||= seen;
    this.keep();
  }

  write(id: string, title: string, why: string): void {
    this.open(id, title).why = why;
    this.keep();
  }

  private open(id: string, title: string): Entry {
    let entry = this.all.get(id);
    if (!entry) this.all.set(id, (entry = { title, tries: 0, ok: false, hints: 0, seen: false, work: "", why: "" }));
    return entry;
  }

  /** 理由を書く欄 */
  box(id: string, title: string): HTMLElement {
    const box = document.createElement("div");
    const label = document.createElement("label");
    const area = document.createElement("textarea");
    const note = document.createElement("p");
    box.className = "why";
    label.textContent = this.asks[id];
    label.htmlFor = area.id = `why-${id}`;
    area.maxLength = 300;
    area.rows = 3;
    area.value = this.get(id)?.why ?? "";
    area.oninput = () => this.write(id, title, area.value);
    note.textContent = NOTE;
    box.append(label, area, note);
    return box;
  }

  /** 提出用の紙にする。order の順に並べ、まだ1回も判定していない課題はのせない */
  parts(order: string[], unit: string, dress: (id: string, entry: Entry) => Partial<Part> = (_, entry) => ({ code: entry.work })): Part[] {
    const tried = order.filter((id) => this.all.get(id)?.tries);
    const clear = tried.filter((id) => this.all.get(id)!.ok).length;
    return [
      { title: "今回の結果", score: tried.length ? `クリア ${clear}${unit}　とちゅう ${tried.length - clear}${unit}` : "まだ課題を判定していない", items: [], ask: "", text: "" },
      ...tried.map((id): Part => {
        const entry = this.all.get(id)!;
        const help = [entry.hints ? `ヒント ${entry.hints}つ` : "", entry.seen ? "答えの例" : ""].filter(Boolean).join("と");
        return {
          title: entry.title,
          score: `${entry.ok ? `${entry.tries}回目でクリア` : `とちゅう（${entry.tries}回ためした）`}${help ? `　${help}を見た` : ""}`,
          items: [],
          ask: entry.ok ? this.asks[id] : STUCK,
          text: entry.why,
          ...dress(id, entry),
        };
      }),
    ];
  }

  /** 提出用の画面で書き直した文を、こちらへもどす。parts と同じ order を渡す */
  take(parts: Part[], order: string[]): void {
    const tried = order.filter((id) => this.all.get(id)?.tries);
    tried.forEach((id, i) => (this.all.get(id)!.why = parts[i + 1].text));
    this.keep();
  }

  /** 全部消す。返す関数を呼ぶと、元に戻る */
  clear(): () => void {
    const before = [...this.all];
    this.all.clear();
    this.keep();
    return () => {
      before.forEach(([id, entry]) => this.all.set(id, entry));
      this.keep();
    };
  }
}
