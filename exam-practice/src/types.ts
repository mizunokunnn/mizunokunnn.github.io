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
export interface Group { keys: string; ans: string; pts: number; /** 結果で弱点として出す言葉 */ skill: string; hint: string; /** 選択肢の数。なければ数字をマークする */ opts?: number; /** aからfもマークする */ hex?: true }
export interface Question { title: string; body: Block[]; groups: Group[]; ex: Block[] }
export type FieldId = "data" | "program" | "network" | "stats";
/** id は途中の記録に使うので変えない */
export interface ExamSet { id: string; level: "基本" | "標準" | "本番レベル"; title: string; learn: string; min: number; lead: Block[]; qs: Question[] }
