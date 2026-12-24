import { h } from "../../shared/lab/lab.ts";
import { icon } from "../../shared/lab/stage.ts";
import { HINT } from "./art.ts";

/** 試してみたくなる問い */
export const tryBox = (...t: string[]): HTMLElement => h("div", { class: "try" }, icon(HINT), h("ul", {}, ...t.map((x) => h("li", {}, x))));
