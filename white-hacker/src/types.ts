import type { Shell } from "./shell.ts";

/** だれが、何を言うか */
export type Line = [who: string, text: string];
export interface Goal { id: string; text: string; hints: string[]; after?: Line[] }
export interface Req { host: string; path: string; q: Record<string, string>; form: Record<string, string> | null; viewer: string }
/** dev: 開発用の表示（図書館で、実行されたSQLを見せる） */
export interface Page { status?: number; title: string; html: string; dev?: string; plain?: boolean }
export interface Site { host: string; handle(r: Req): Page }
export interface Option { label: string; code: string }
export interface Slot { title: string; options: Option[] }
export interface Test { attack: boolean; name: string; ok: boolean; note: string }
export interface Repair { lead: string; file: string; before: string; after: string; slots: Slot[]; test(choice: number[]): Test[]; done: string }
/** no: はずれを選んだとき、なぜちがうか（正解の所は空） */
export interface Ask { q: string; opts: string[]; a: number; no: string[]; why: string }
export interface SheetItem { goal: string; label: string; hold: string; ok(v: string): boolean; ng: string }
export interface Action { id: string; label: string; min: number }
export interface Act { lead: string; start: number; end: number; actions: Action[]; run(id: string, did: string[]): { note: string; min?: number; ok: boolean; reset?: boolean }; need: string[] }
export interface Ctx { done(id: string): void; say(...l: Line[]): void; fix: number[] | null }
export interface Live {
  talk: Line[];
  goals: Goal[];
  home?: string;
  sites?: Site[];
  viewers?: string[];
  /** 範囲の外に出ようとしたら、止める理由を返す */
  guard?(r: Req): string | null;
  onPage?(r: Req, p: Page): void;
  onScript?(code: string, viewer: string): void;
  shell?: Shell;
  chips?: string[];
  onCmd?(line: string, out: string[]): void;
  repair?: Repair;
  sheet?: SheetItem[];
  act?: Act;
  report: Ask[];
  end: Line[];
}
export interface Mission {
  id: string;
  no: number;
  name: string;
  client: string;
  who: string;
  minutes: number;
  /** 終わったあとに、自分の言葉で書く問い */
  ask: string;
  request: string;
  may: string[];
  mayNot: string[];
  words: [term: string, mean: string][];
  /** 現実の世界ではどうか */
  real: string;
  open(ctx: Ctx): Live;
}
