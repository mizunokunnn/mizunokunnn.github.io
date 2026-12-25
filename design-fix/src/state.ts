/** 作業の途中。この端末のブラウザにだけ残す。外には送らない */
import { disk, fit } from "../../shared/save.ts";
import type { Item, Task } from "./data.ts";

export interface Sheet { items: Item[]; bg: string; done?: boolean; /** 3秒テストの答え */ first?: string }
export interface Friend { answer: string; right: boolean; eye: string; comment: string }
export interface Try { mission: string; sec: number; miss: number; fixed: number }
interface State { sheets: Record<string, Sheet>; work: string; friends: Record<string, Friend[]>; tries: Try[]; methods: Record<string, string>; notes: string[] }
export const KEY = "design-fix";
const blank = (): State => ({ sheets: {}, work: "", friends: {}, tries: [], methods: {}, notes: ["", "", ""] });
export const state = fit(blank(), disk.json(KEY));
export const keep = (): void => disk.put(KEY, state);
export const fresh = (t: Task): Item[] => t.items.map((i) => ({ ...i }));
export const example = (t: Task): Sheet => ({ items: t.items.map((i) => ({ ...i, ...t.good[i.id] })), bg: t.goodBg ?? t.bg });
export const sheet = (t: Task): Sheet => (state.sheets[t.id] ??= { items: fresh(t), bg: t.bg });
