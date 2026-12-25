/** 体験教材（右上に #tools がある教材）で、共通のセーブを置く。はじめの画面に出す「セーブファイルから再開」のボタンを返す */
import { fromFile, keyed, mount, type Source } from "../save.ts";

export function saves(src: Source): HTMLElement {
  const app = document.querySelector<HTMLElement>("#app")!;
  return fromFile(mount(src, document.querySelector<HTMLElement>("#tools")!, (note) => app.prepend(note)));
}
/** 記録の名前が key と「key:〜」だけの教材 */
export const savesOf = (key: string, title: string, flush?: () => void): HTMLElement => saves(keyed({ app: key, title, keys: (k) => k === key || k.startsWith(`${key}:`), flush }));
