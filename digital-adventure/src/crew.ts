/** 2章から先の、場面のはじめかた。ドットとホコリンもいっしょに歩く */
import { dotLook } from "./chars.ts";
import type { Layer } from "./scenes.ts";
import { W2 } from "./scenes2.ts";
import { addActor, heroA, join, load, setFollow, setLook, setScene, setShot, setTalking, snapCamera, type Actor } from "./ui.ts";

export function enter(ls: Layer[], sky: string, level = 2): { main: HTMLElement; dot: Actor; hoko: Actor } {
  dotLook.level = level;
  const x = 520, main = setScene(ls, W2, x, sky);
  const dot = addActor(main, "dot", x - 330, 604), hoko = addActor(main, "hoko", x - 485, 604);
  join(dot);
  join(hoko);
  heroA.el.classList.remove("left");
  setFollow(true);
  setShot();
  setLook(0);
  setTalking(true);
  snapCamera();
  return { main, dot, hoko };
}
/** ホコリンの頭の上の布。何バイトあるかを書いておく */
export const cloth = (hoko: Actor, bytes: string): void => load(hoko, bytes ? `布 ${bytes}バイト` : "", 0, true);
