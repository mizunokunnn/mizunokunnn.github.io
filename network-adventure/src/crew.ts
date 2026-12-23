/** 2章から先で使う、4人そろっての場面づくり */
import type { Layer } from "./scenes.ts";
import { W2 } from "./scenes2.ts";
import { addActor, heroA, join, load, pachiA, setFollow, setScene, setShot, setTalking, snapCamera, type Actor } from "./ui.ts";

export interface Crew { main: HTMLElement; neji: Actor; hoko: Actor }
export function enter(ls: Layer[], sky: string): Crew {
  const x = 560, main = setScene(ls, W2, x, sky);
  const neji = addActor(main, "neji", x - 330, 604), hoko = addActor(main, "hoko", x - 485, 604);
  join(neji);
  join(hoko);
  load(heroA, "ソラが", 1);
  load(pachiA, "きらい", 2);
  load(neji, "じゃ", 3);
  load(hoko, "ない", 4);
  setFollow(true);
  setShot();
  setTalking(true);
  snapCamera();
  return { main, neji, hoko };
}
