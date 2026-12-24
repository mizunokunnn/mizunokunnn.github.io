/** とても小さな言語モデル。「直前の何語かの次に、どの言葉が何回出たか」を数えるだけ */
export const END = "。";
const START = "＾";
export interface Guess { /** 実際に手がかりにした、直前の言葉 */ used: string[]; list: { word: string; count: number; p: number }[] }

export class Model {
  private table = new Map<string, Map<string, number>>();
  constructor(readonly max: number) {}

  learn(words: string[]): void {
    const seq = [START, ...words, END];
    for (let i = 1; i < seq.length; i++) {
      for (let n = 1; n <= this.max && i - n >= 0; n++) {
        const key = seq.slice(i - n, i).join("/");
        const row = this.table.get(key) ?? new Map<string, number>();
        row.set(seq[i], (row.get(seq[i]) ?? 0) + 1);
        this.table.set(key, row);
      }
    }
  }

  /** 長い手がかりから順に探し、データにない並びなら、手がかりを1語ずつ短くする */
  guess(before: string[], look = this.max): Guess {
    const seq = [START, ...before];
    for (let n = Math.min(look, seq.length); n >= 1; n--) {
      const used = seq.slice(-n), row = this.table.get(used.join("/"));
      if (!row) continue;
      const sum = [...row.values()].reduce((a, b) => a + b, 0);
      return { used: used.filter((w) => w !== START), list: [...row].map(([word, count]) => ({ word, count, p: count / sum })).sort((a, b) => b.p - a.p) };
    }
    return { used: [], list: [{ word: END, count: 0, p: 1 }] };
  }

  roll(g: Guess): string {
    let r = Math.random();
    for (const x of g.list) if ((r -= x.p) < 0) return x.word;
    return g.list[g.list.length - 1].word;
  }
}
