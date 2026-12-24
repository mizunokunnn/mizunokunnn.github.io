/** 使いにくい注文画面を、使ってみて、直して、もう一度使う */
import { h } from "../../shared/lab/lab.ts";
import { confetti, guide } from "../../shared/lab/stage.ts";
import { BAND, haru } from "./art.ts";
import { editor } from "./board.ts";
import { check, sizeOf } from "./check.ts";
import { MISSIONS, SCREEN } from "./data.ts";
import { boardSvg, still } from "./draw.ts";
import { example, keep, sheet, state } from "./state.ts";

const UI = [
  ["CUI", "キーボードで命令の文字を打って操作する。例：コマンドプロンプト"],
  ["GUI", "画面のボタンや絵を、マウスや指で選んで操作する。この注文画面もGUI"],
  ["NUI", "声、身ぶり、視線など、ふだんの動きに近い方法で操作する。例：音声アシスタント"],
];
export function screen(next: () => void): HTMLElement {
  const st = sheet(SCREEN), box = h("div", { class: "panel" });
  const g = guide(BAND, haru, "ハルさん", "注文画面を直そう", "食堂の新しい注文画面、行列ができて困っているんだって。まず、お客さんになって使ってみて。", "think");
  const fixed = (): number => check(SCREEN, st.items, st.bg).filter((c) => c.ok).length;
  const table = (): HTMLElement | null => (state.tries.length ? h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ...["回", "注文", "かかった時間", "押しまちがい", "点検"].map((t) => h("th", {}, t)))), h("tbody", {}, ...state.tries.map((t, i) => h("tr", {}, h("td", {}, String(i + 1)), h("td", {}, t.mission), h("td", {}, `${t.sec.toFixed(1)}秒`), h("td", {}, `${t.miss}回`), h("td", {}, `${t.fixed} / ${SCREEN.checks.length}`)))))) : null);

  function use(): void {
    const m = MISSIONS[state.tries.length % MISSIONS.length], got = new Set<string>();
    let miss = 0, t0 = 0;
    const paper = h("div", { class: "paper use", style: `--w:${SCREEN.w};--h:${SCREEN.h}` }), note = h("p", { class: "sub", "aria-live": "polite" }, "見本の画面です。注文はどこにも送られません。");
    const draw = (): void => { paper.innerHTML = boardSvg(SCREEN, st.items, st.bg, st.items.filter((i) => got.has(i.id)).map((i) => { const b = sizeOf(i); return `<rect x="${b.x - 3}" y="${b.y - 3}" width="${b.w + 6}" height="${b.h + 6}" class="on"/>`; }).join(""), (i) => (i.button ? ' tabindex="0" role="button"' : "")); };
    const hit = (id: string | undefined): void => {
      const it = st.items.find((i) => i.id === id);
      if (it?.role === "choice" && m.need.includes(it.id)) { if (!got.has(it.id)) { got.add(it.id); note.textContent = `「${it.t}」を選んだ。`; } draw(); return; }
      if (it?.role === "main" && got.size === m.need.length) {
        state.tries.push({ mission: m.text, sec: (performance.now() - t0) / 1000, miss, fixed: fixed() }); keep();
        const last = state.tries[state.tries.length - 1];
        g.say(`注文できた！ ${last.sec.toFixed(1)}秒、押しまちがいは${last.miss}回。${last.fixed === SCREEN.checks.length ? "友だちにも試してもらおう。" : "どこで迷ったかな。そこを直そう。"}`, last.fixed === SCREEN.checks.length ? "happy" : "think");
        fix(); return;
      }
      miss++;
      if (it?.role === "cancel") { got.clear(); draw(); }
      note.textContent = it?.role === "cancel" ? "取り消しになった。はじめから選び直そう。" : it?.role === "main" ? "まだ選んでいないものがある。" : it?.role === "choice" ? "注文とちがうものを押した。" : "そこはボタンではない。";
    };
    paper.onclick = (e) => hit((e.target as Element).closest<SVGElement>("[data-id]")?.dataset.id);
    paper.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit((e.target as SVGElement).dataset.id); } };
    const start = h("button", { class: "btn main", onclick: () => { t0 = performance.now(); draw(); box.replaceChildren(order, paper, note); box.scrollIntoView({ block: "nearest" }); } }, "使い始める");
    const order = h("p", { class: "order" }, h("b", {}, "あなたの注文"), m.text);
    box.replaceChildren(h("h2", {}, "使ってみる"), order, h("p", {}, "「使い始める」を押してから、注文が終わるまでの時間と、押しまちがいを数えます。"), h("div", { class: "row" }, start, state.tries.length > 0 && h("button", { class: "btn", onclick: fix }, "直す画面にもどる")));
  }
  function fix(): void {
    const after = h("div", { "aria-live": "polite" });
    const finish = (): void => {
      const ex = example(SCREEN), pic = h("div", { class: "example narrow", hidden: true }, still(SCREEN, ex.items, ex.bg, "直した例"), h("p", { class: "sub" }, "これは一例。直し方は1つではない。"));
      const show = h("button", { class: "btn", "aria-expanded": "false", onclick: () => { pic.hidden = !pic.hidden; show.setAttribute("aria-expanded", String(!pic.hidden)); } }, "直した例を見る");
      after.replaceChildren(h("div", { class: "say good" }, h("p", {}, h("strong", {}, "使いやすさ（ユーザビリティ）")), h("p", {}, "迷わず、まちがえず、目的を達成できること。だれでも使えるようにすることをアクセシビリティ、はじめから多くの人が使える形に作る考え方をユニバーサルデザイン（UD）という。")),
        h("div", { class: "row" }, h("button", { class: "btn main", onclick: next }, "ポスターを直しに行く"), show), pic);
    };
    const e = editor(SCREEN, (r) => { if (r.every((c) => c.ok) && !st.done) { st.done = true; keep(); finish(); g.say("すっかり使いやすそう！ もう一度使って、時間を比べてみよう。", "happy"); confetti(); } });
    box.replaceChildren(h("h2", {}, "注文画面を直す（ユーザビリティ）"), h("p", {}, "押しにくいボタン、意味の分からない言葉、ばらばらの並び。迷った所を直して、もう一度使ってみよう。"),
      ...[table()].filter((t) => t !== null), h("div", { class: "row" }, h("button", { class: "btn main", onclick: use }, "この画面を使ってみる"), h("span", { class: "sub" }, "2回目は、慣れた分だけ速くなる。友だちに使ってもらうと、直した効果がはっきりする。")), e.el, after,
      h("h3", {}, "人と機械のやりとり（ユーザインタフェース、UI）"), h("dl", { class: "ui" }, ...UI.map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b)))));
    if (st.done) finish();
  }
  if (state.tries.length) fix(); else use();
  return h("div", {}, g.el, box);
}
