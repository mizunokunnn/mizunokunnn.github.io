/** 作品の大きさをはかり、原則に合っているかを点検する */
import type { CheckId, Item, Task } from "./data.ts";

export interface Box { x: number; y: number; w: number; h: number }
export interface Result { id: CheckId; name: string; ok: boolean; text: string; /** 直す所 */ bad: string[] }
const pen = document.createElement("canvas").getContext("2d")!;
export const LINE = 1.35;
export const fontOf = (it: Item): string => `${it.b ? 800 : 400} ${it.s}px ${getComputedStyle(document.body).fontFamily}`;
export const picSize = (it: Item): number => (it.icon ? it.s * 1.4 : 0);
export const pad = (it: Item): [number, number] => (it.button ? [it.s * .55, it.s * .525] : it.f ? [it.s * .5, it.s * .22] : [0, 0]);
export function sizeOf(it: Item): Box {
  if (it.deco) return { x: it.x, y: it.y, w: it.s, h: it.s };
  pen.font = fontOf(it);
  const rows = it.t.split("\n"), [px, py] = pad(it), text = Math.max(...rows.map((r) => pen.measureText(r).width)) + (it.icon ? picSize(it) + it.s * .3 : 0);
  return { x: it.x, y: it.y, w: Math.max(text + px * 2, it.button ? it.s * 6.4 : 0), h: Math.max(rows.length * it.s * LINE, picSize(it)) + py * 2 };
}
/** 2つの箱のすき間。重なっていれば0 */
const gap = (a: Box, b: Box): number => Math.hypot(Math.max(0, a.x - b.x - b.w, b.x - a.x - a.w), Math.max(0, a.y - b.y - b.h, b.y - a.y - a.h));
const light = (hex: string): number => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
/** 明るさの差（WCAGのコントラスト比）。1〜21 */
export const ratio = (a: string, b: string): number => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const look = (it: Item): string => [it.s, it.c, !!it.b, it.f ?? ""].join("/");

export interface Line { x: number; ids: string[] }
/** そろっている線。左、中央、右のどれかが合う文字を、多い順にまとめる */
export function linesOf(items: Item[]): Line[] {
  let rest = items.filter((i) => !i.hide && !i.deco).map((i) => { const b = sizeOf(i); return { id: i.id, at: [b.x, b.x + b.w / 2, b.x + b.w] }; });
  const out: Line[] = [];
  while (rest.length) {
    let best: Line = { x: 0, ids: [] };
    for (const k of [0, 1, 2]) for (const r of rest) { const ids = rest.filter((o) => Math.abs(o.at[k] - r.at[k]) <= 3).map((o) => o.id); if (ids.length > best.ids.length) best = { x: r.at[k], ids }; }
    out.push(best);
    rest = rest.filter((r) => !best.ids.includes(r.id));
  }
  return out;
}

export function check(task: Task, items: Item[], bg: string): Result[] {
  const on = items.filter((i) => !i.hide), text = on.filter((i) => !i.deco), box = new Map(on.map((i) => [i.id, sizeOf(i)]));
  const name = (i: Item): string => `「${i.t.split("\n")[0]}」`;
  const run: Record<CheckId, () => Omit<Result, "id">> = {
    near: () => {
      const groups = [...new Set(text.flatMap((i) => i.g ?? []))].map((g) => text.filter((i) => i.g === g));
      const bad = new Set<string>();
      let worst = "";
      for (const g of groups) {
        // 仲間を近い順につないだときの、いちばん広いすき間
        const joined = [g[0]], rest = g.slice(1); let inner = 0;
        while (rest.length) {
          const next = rest.map((r) => ({ r, d: Math.min(...joined.map((j) => gap(box.get(j.id)!, box.get(r.id)!))) })).sort((a, b) => a.d - b.d)[0];
          inner = Math.max(inner, next.d); joined.push(next.r); rest.splice(rest.indexOf(next.r), 1);
        }
        const outer = Math.min(...text.filter((o) => o.g && o.g !== g[0].g).flatMap((o) => g.map((i) => gap(box.get(o.id)!, box.get(i.id)!))));
        if (outer < Math.max(inner, 6) * 1.6) { g.forEach((i) => bad.add(i.id)); worst ||= `「${g[0].g}」は、仲間とのすき間 ${Math.round(inner)}、ほかの仲間とのすき間 ${Math.round(outer)}`; }
      }
      return { name: "近接", ok: !bad.size, text: bad.size ? `${worst}。仲間のすき間をもっとせまくしよう。` : "仲間どうしが近く、ほかとは離れている。", bad: [...bad] };
    },
    line: () => {
      const l = linesOf(items), max = task.lines ?? 2;
      return { name: "整列", ok: l.length <= max, text: `そろえる線が ${l.length}本。${l.length <= max ? "よくそろっている。" : `${max}本以内にしよう。`}`, bad: l.length <= max ? [] : l.slice(1).flatMap((x) => x.ids) };
    },
    same: () => {
      const roles = ([["head", "見出し"], ["choice", "選ぶボタン"], ["body", "本文"]] as const).map(([r, n]) => ({ n, list: text.filter((i) => i.role === r) })).filter((r) => r.list.length);
      const kinds = roles.map((r) => new Set(r.list.map(look))), off = roles.filter((_, k) => kinds[k].size > 1);
      const blur = !off.length && new Set(kinds.map((k) => [...k][0])).size < roles.length;
      return { name: "反復", ok: !off.length && !blur, text: off.length ? `${off.map((r) => `${r.n}の見た目が ${new Set(r.list.map(look)).size}種類`).join("、")}。1種類にそろえよう。` : blur ? `${roles.map((r) => r.n).join("と")}が同じ見た目。役割がちがうものは変えよう。` : "同じ役割のものが、同じ見た目でくり返されている。", bad: off.flatMap((r) => r.list.map((i) => i.id)) };
    },
    contrast: () => {
      const low = text.map((i) => ({ i, r: ratio(i.c, i.f ?? bg) })).filter((x) => x.r < 4.5).sort((a, b) => a.r - b.r), small = text.filter((i) => i.s < 14);
      return { name: "読みやすさ", ok: !low.length && !small.length, text: low.length ? `${name(low[0].i)}は、文字と背景の明るさの差が ${low[0].r.toFixed(1)}。4.5以上にしよう。${low.length > 1 ? `ほかに${low.length - 1}か所。` : ""}` : small.length ? `${name(small[0])}の文字が小さい。` : "文字と背景の明るさの差が、どこも4.5以上ある。", bad: [...low.map((x) => x.i.id), ...small.map((i) => i.id)] };
    },
    main: () => {
      const t = text.find((i) => i.role === "title"), body = Math.max(...text.filter((i) => i.role === "body").map((i) => i.s)), top = Math.max(...text.map((i) => i.s));
      const ok = !!t && t.s >= body * 1.8 && t.s >= top;
      return { name: "コントラスト", ok, text: ok ? "題がいちばん目立っている。" : !t ? "題がない。" : t.s < top ? "題より大きい文字がある。題をいちばん大きくしよう。" : `題が、本文の ${(t.s / body).toFixed(1)}倍の大きさ。1.8倍以上にして差をつけよう。`, bad: ok || !t ? [] : [t.id] };
    },
    clean: () => {
      const hit = new Set<string>();
      on.forEach((a, k) => {
        const p = box.get(a.id)!;
        if (p.x < -1 || p.y < -1 || p.x + p.w > task.w + 1 || p.y + p.h > task.h + 1) hit.add(a.id);
        for (const b of on.slice(k + 1)) { const q = box.get(b.id)!; if (Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 2 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 2) { hit.add(a.id); hit.add(b.id); } }
      });
      return { name: "重なり", ok: !hit.size, text: hit.size ? "重なっている所か、はみ出した所がある。" : "重なりも、はみ出しもない。", bad: [...hit] };
    },
    press: () => {
      const b = text.filter((i) => i.button), small = b.filter((i) => box.get(i.id)!.h < 44), flat = b.filter((i) => !i.f || i.f === bg), m = b.find((i) => i.role === "main")!, plainMain = b.some((i) => i.role !== "main" && i.f === m.f);
      const ok = !small.length && !flat.length && !plainMain;
      return { name: "押しやすさ", ok, text: small.length ? `小さすぎるボタンが ${small.length}個。文字を大きくすると、ボタンも大きくなる。` : flat.length ? `ボタンに見えないボタンが ${flat.length}個。ラベルの色をつけよう。` : plainMain ? "注文を決めるボタンだけ、ほかとちがう色にして目立たせよう。" : "どのボタンも押しやすく、決めるボタンが目立っている。", bad: small.length ? small.map((i) => i.id) : flat.length ? flat.map((i) => i.id) : plainMain ? [m.id] : [] };
    },
    words: () => {
      const bad = text.filter((i) => i.clear && i.t !== i.clear);
      return { name: "言葉", ok: !bad.length, text: bad.length ? `${bad.map(name).join("")}では、何が起きるか分からない。` : "押すと何が起きるか、言葉で分かる。", bad: bad.map((i) => i.id) };
    },
    must: () => {
      const gone = items.filter((i) => i.must && (i.hide || !i.t.trim()));
      return { name: "必要な情報", ok: !gone.length, text: gone.length ? `必要な情報が ${gone.length}つ足りない。` : "必要な情報がそろっている。", bad: [] };
    },
  };
  return task.checks.map((id) => ({ id, ...run[id]() }));
}
