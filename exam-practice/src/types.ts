/** 問題の形。文の中の {ア} は解答欄、`naka` はプログラムの文字、**強く** は太字になる */
export type Block =
  | string
  | { say: [who: string, text: string][] }
  | { code: string[]; cap?: string }
  | { opts: string[]; for: string; /** 絵で選ぶとき */ art?: true }
  | { svg: string; label: string; cap?: string }
  | { table: string[][]; cap?: string }
  | { box: string }
  | { run: Program };
/** 解説で1行ずつ動かすプログラム。base は配列の最初の添字。inputs があれば、その変数の値を選んで動かせる */
export interface Program { code: string[]; base: 0 | 1; name?: string; inputs?: number[] }
/** 採点のひとまとまり。keys が2文字以上なら、全部合って正解（完答） */
export interface Group { keys: string; ans: string; pts: number; /** 結果で弱点として出す言葉 */ skill: string; hint: string; /** 選択肢の数。なければ数字をマークする */ opts?: number; /** aからfもマークする */ hex?: true; /** 解答の順序は問わない */ any?: true }
export interface Question { title: string; body: Block[]; groups: Group[]; ex: Block[] }
export type FieldId = "data" | "program" | "network" | "stats";
/** id は途中の記録に使うので変えない */
export interface ExamSet { id: string; level: "基本" | "標準" | "本番レベル" | "模試"; title: string; learn: string; min: number; lead: Block[]; qs: Question[] }

/** 4択問題の図や、答えの確かめ方。確かめ方は shared/lab/exam-check.ts が使う */
export interface Extra {
  code?: string[]; table?: string[][];
  /** 正解の数。別に計算した値 */ n?: number;
  /** プログラムを動かした表示が正解になる */ run?: true; /** 表示の回数が正解 */ count?: true; /** 最後の表示が正解 */ last?: true; /** この行（1から）を実行する回数が正解 */ line?: number;
}
export type Raw = [text: string, right: string, wrong: [string, string, string], ex: string, why: [string, string, string], extra?: Extra];
/** 画面に出す4択問題。opts の先頭が正解で、出すたびに並べ替える */
export interface Item extends Extra { id: string; cat: string; name?: string; text: string; opts: string[]; ex: string; why: string[]; num?: number }
