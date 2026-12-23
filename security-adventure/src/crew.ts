/** 2章から先の、場面のはじめかた。3章からネジまる、5章からホコリンもいっしょに歩く */
import type { Layer } from "./scenes.ts";
import { W2 } from "./scenes2.ts";
import { addActor, join, setFollow, setLook, setScene, setShot, setTalking, snapCamera, type CastId } from "./ui.ts";

export function enter(ls: Layer[], sky: string, crew: CastId[] = []): HTMLElement {
  const x = 520, main = setScene(ls, W2, x, sky);
  crew.forEach((id, i) => join(addActor(main, id, x - 330 - 155 * i, 604)));
  setFollow(true);
  setShot();
  setLook(0);
  setTalking(true);
  snapCamera();
  return main;
}
