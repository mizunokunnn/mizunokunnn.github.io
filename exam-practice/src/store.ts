/** 記録の置き場所。ふつうはタブを閉じると消える。本人が選んだときだけ、この端末に残す（外へは送らない） */
const FLAG = "exam-practice-keep";
let on = false;
try { on = localStorage.getItem(FLAG) === "1"; } catch { /* 使えない設定 */ }
export const kept = (): boolean => on;
export function read(key: string): string | null { try { return (on ? localStorage : sessionStorage).getItem(key); } catch { return null; } }
export function write(key: string, text: string): void { try { (on ? localStorage : sessionStorage).setItem(key, text); } catch { /* 保存できない設定でも、そのまま使える */ } }
/** 残すかどうかを切りかえる。このあと、使う側がもう一度 write する */
export function setKept(v: boolean, keys: string[]): void {
  on = v;
  try { if (v) localStorage.setItem(FLAG, "1"); else for (const k of [FLAG, ...keys]) localStorage.removeItem(k); } catch { /* 使えない設定 */ }
}
