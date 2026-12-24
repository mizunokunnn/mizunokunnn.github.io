/** 作業の途中を、このタブを閉じるまで覚えておく（再読みこみで消えないように）。外には送らない */
import type { Item, Task } from "./data.ts";

export interface Sheet { items: Item[]; bg: string; done?: boolean; /** 3秒テストの答え */ first?: string }
export interface Friend { answer: string; right: boolean; eye: string; comment: string }
export interface Try { mission: string; sec: number; miss: number; fixed: number }
interface State { sheets: Record<string, Sheet>; work: string; friends: Record<string, Friend[]>; tries: Try[]; methods: Record<string, string>; notes: string[] }
const KEY = "design-fix";
const blank = (): State => ({ sheets: {}, work: "", friends: {}, tries: [], methods: {}, notes: ["", "", ""] });
function load(): State { try { return { ...blank(), ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") }; } catch { return blank(); } }
export const state = load();
export const keep = (): void => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 保存できない設定でも、そのまま使える */ } };
export const forget = (): void => { try { sessionStorage.removeItem(KEY); } catch { /* 同上 */ } };
export const fresh = (t: Task): Item[] => t.items.map((i) => ({ ...i }));
export const example = (t: Task): Sheet => ({ items: t.items.map((i) => ({ ...i, ...t.good[i.id] })), bg: t.goodBg ?? t.bg });
export const sheet = (t: Task): Sheet => (state.sheets[t.id] ??= { items: fresh(t), bg: t.bg });
