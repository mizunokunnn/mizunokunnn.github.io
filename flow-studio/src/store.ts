/** 組み立てた図とクリアの記録。保存できない端末では、開いている間だけ覚える */
const PRE = "flow-studio:", memory = new Map<string, string>();
export function read<T>(key: string, other: T): T {
  let t = memory.get(key) ?? null;
  try { t = localStorage.getItem(PRE + key) ?? t; } catch { /* memory が代わり */ }
  try { return t === null ? other : JSON.parse(t) as T; } catch { return other; }
}
export function write(key: string, value: unknown): void {
  const t = JSON.stringify(value);
  memory.set(key, t);
  try { localStorage.setItem(PRE + key, t); } catch { /* memory が代わり */ }
}
export function forget(): void {
  memory.clear();
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(PRE)) localStorage.removeItem(k); } catch { /* 消すものがない */ }
}
