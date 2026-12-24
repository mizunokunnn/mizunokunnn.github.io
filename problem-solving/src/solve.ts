/** 手順5〜7：評価表、ガントチャート、PDCA */
import { h } from "../../shared/lab/lab.ts";
import { confetti, icon } from "../../shared/lab/stage.ts";
import { PLAN_ART } from "./art.ts";
import { CRITERIA, DAYS, plan, PLANS, tasks, type Task } from "./data.ts";
import { hall } from "./hall.ts";
import { clock, GOAL, run, type PlanId } from "./sim.ts";
import { finish, isDone, keep, S, undo } from "./state.ts";
import { page, panel, say, term } from "./ui.ts";

type Go = () => HTMLElement;
export const total = (id: string): number => (S.score[id] ?? []).reduce((a, n, i) => a + (n || 0) * S.weight[i], 0);

// ---- 5
const p5 = page("5 評価表で解決策を選ぶ", "解決策の案が6つ出たよ。使えるお金は5,000円、準備の期間は2週間。よさそうな案を3つ選んでくらべよう。");
let doubt: string[] = [], refuse = false;
export function choose(next: Go): HTMLElement {
  const again = (): void => { choose(next); };
  const reset = (): void => { undo("pick"); S.chosen = ""; doubt = []; refuse = false; };
  const three = S.plans.length === 3, scored = three && S.plans.every((id) => S.score[id]?.filter(Boolean).length === 3), best = Math.max(...S.plans.map(total));
  const check = (): void => { doubt = S.plans.flatMap((id) => plan(id).fair.flatMap((f, i) => (Math.abs(f - S.score[id][i]) > 1 ? [`${plan(id).name}の「${CRITERIA[i]}」は${S.score[id][i]}点でいいかな。資料には「${[plan(id).effect, plan(id).ready, plan(id).cost][i]}」とあるよ。`] : []))); };
  if (scored) check(); else doubt = [];
  p5.say(refuse ? "いい案だけど、お金と期間の条件に合わないね。今回は、ほかの案から始めよう。" : isDone("pick") ? `「${plan(S.chosen).name}」に決まり！ 次は、だれが何をいつやるか、計画を立てよう。` : doubt.length ? "資料と合わない点数があるみたい。もう一度見てみよう。" : scored ? "点数がそろったよ。点が高い案から選ぶのが基本。ちがう案を選ぶなら、理由をはっきりさせよう。" : three ? "3つの案に点数をつけよう。3点がいちばんよい。資料の数字を根拠にしてね。" : "解決策の案が6つ出たよ。使えるお金は5,000円、準備の期間は2週間。よさそうな案を3つ選んでくらべよう。", refuse || doubt.length ? "think" : isDone("pick") ? "proud" : "happy");
  p5.put(
    panel(`くらべる案を選ぶ（${S.plans.length} / 3）`, h("div", { class: "plans" }, ...PLANS.map((p) => {
      const on = S.plans.includes(p.id);
      return h("button", { class: "plan", id: `plan-${p.id}`, "aria-pressed": String(on), disabled: !on && three, onclick: () => { reset(); if (on) S.plans = S.plans.filter((x) => x !== p.id); else S.plans.push(p.id); keep(); again(); } },
        icon(PLAN_ART[p.id]), h("b", {}, p.name), h("span", {}, p.what), h("dl", {}, h("dt", {}, "効果"), h("dd", {}, p.effect), h("dt", {}, "準備"), h("dd", {}, p.ready), h("dt", {}, "費用"), h("dd", {}, p.cost)));
    }))),
    three && panel("評価表", h("p", {}, "3点＝よい、2点＝ふつう、1点＝よくない。大事だと思う項目は、点数を2倍にできます。"),
      h("div", { class: "scroll" }, h("table", { class: "marks" }, h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "案"), ...CRITERIA.map((c, i) => h("th", { scope: "col" }, c, h("button", { class: "twice", id: `w${i}`, "aria-pressed": String(S.weight[i] === 2), "aria-label": `${c}を2倍にする`, onclick: () => { S.weight[i] = 3 - S.weight[i]; keep(); again(); } }, "×2"))), h("th", { scope: "col" }, "合計"))),
        h("tbody", {}, ...S.plans.map((id) => h("tr", { class: scored && total(id) === best ? "best" : "" }, h("th", { scope: "row" }, plan(id).name), ...CRITERIA.map((c, i) => h("td", {}, h("div", { class: "dots", role: "group", "aria-label": `${plan(id).name}の${c}` }, ...[1, 2, 3].map((n) => h("button", { id: `s-${id}-${i}-${n}`, "aria-pressed": String(S.score[id]?.[i] === n), "aria-label": `${n}点`, onclick: () => { (S.score[id] ??= [0, 0, 0])[i] = n; keep(); again(); } }, String(n)))))), h("td", { class: "sum" }, String(total(id) || "—"))))))),
      ...doubt.map((d) => h("p", { class: "mark bad", role: "status" }, d)),
      scored && h("h3", {}, "はじめに、どれをやってみますか"),
      scored && h("div", { class: "choices" }, ...S.plans.map((id) => h("button", { class: "btn", id: `take-${id}`, "aria-pressed": String(S.chosen === id), onclick: () => {
        if (id === "window") { S.miss.window ??= "レジを2つにする"; refuse = true; keep(); again(); return; }
        if (S.chosen !== id) { undo("pick"); S.chosen = id; }
        refuse = false; finish("pick"); again();
      } }, `${plan(id).name}（${total(id)}点）`))),
      refuse && say(false, "今回の条件に合わない", "毎月60,000円かかり、始められるのは早くて来年の4月。使えるお金は5,000円、期間は2週間だよ。効果が高くても、実行できなければ解決しない。"),
      S.chosen && h("div", {}, h("label", { for: "why", class: "asklabel" }, "その案を選んだ理由"), h("textarea", { class: "field", id: "why", rows: 2, maxlength: 200, placeholder: "例 いちばん時間のかかる「お金」に効いて、費用も安いから", value: S.why, oninput: (e: Event) => { S.why = (e.target as HTMLTextAreaElement).value; keep(); } })),
      S.chosen && term("評価表", "くらべる項目を先に決めて、案ごとに点数をつける表。好みや声の大きさに流されず、理由を説明して選べる。"),
      isDone("pick") && h("button", { class: "btn main", id: "next", onclick: next }, "次へ：計画を立てる")));
  return p5.box;
}

// ---- 6
const p6 = page("6 ガントチャートで計画を立てる", "作業の棒を左右に動かして、10日間の計画を作ろう。前の作業が終わらないと、始められない作業もあるよ。");
let faults: string[] = [], tried = false;
const COLS = ["月", "火", "水", "木", "金", "月", "火", "水", "木", "金"];
function check(list: Task[]): string[] {
  const out: string[] = [];
  for (const t of list) for (const a of t.after) { const x = list.find((y) => y.id === a)!; if (S.days[t.id] < S.days[a] + x.days) out.push(`「${t.name}」は、「${x.name}」が終わった次の日から始めよう。`); }
  return out;
}
export const chart = (list: Task[], move?: (id: string, day: number) => void): HTMLElement => h("div", { class: `gantt${move ? "" : " still"}` },
  h("div", { class: "gline head" }, h("span", {}, "作業"), h("div", { class: "lane" }, ...COLS.map((d, i) => h("i", { class: i === 5 ? "week" : "" }, h("small", {}, String(i + 1)), d)))),
  ...list.map((t) => {
    const bar = h(move ? "button" : "div", { class: "bar", id: move && `bar-${t.id}`, style: `--s:${S.days[t.id] - 1};--n:${t.days};--c:${t.color}`, "aria-label": `${t.name}。${S.days[t.id]}日目から${t.days}日間${move ? "。左右の矢印キーで動かす" : ""}` }, `${t.days}日`) as HTMLElement;
    const lane = h("div", { class: "lane" }, ...COLS.map((_, i) => h("i", { class: i === 5 ? "week" : "" })), bar);
    if (move) {
      let grab = 0, live = false, day = S.days[t.id];
      const limit = (d: number): number => Math.max(1, Math.min(DAYS - t.days + 1, d));
      bar.addEventListener("pointerdown", (e) => { live = true; grab = e.clientX - bar.getBoundingClientRect().left; bar.setPointerCapture(e.pointerId); bar.classList.add("held"); });
      bar.addEventListener("pointermove", (e) => { if (!live) return; const r = lane.getBoundingClientRect(); day = limit(Math.round((e.clientX - grab - r.left) / (r.width / DAYS)) + 1); bar.style.setProperty("--s", String(day - 1)); });
      const drop = (): void => { if (!live) return; live = false; bar.classList.remove("held"); if (day !== S.days[t.id]) move(t.id, day); };
      bar.addEventListener("pointerup", drop); bar.addEventListener("pointercancel", drop);
      bar.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); move(t.id, limit(S.days[t.id] + d)); } });
    }
    return h("div", { class: "gline" }, h("span", {}, t.name, move && t.after.length > 0 && h("small", {}, `${t.after.map((a) => `「${list.find((x) => x.id === a)!.name}」`).join("と")}のあと`)), lane);
  }));
/** PERT図。丸が節目、矢印が作業 */
function pert(list: Task[], hit: boolean): HTMLElement {
  const [a, b, c, d, e, f] = list, X = [40, 200, 360, 590, 740, 890], arrow = (x1: number, y1: number, x2: number, y2: number, t: Task, crit: boolean, ty: number): string => {
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, ex = x2 - ux * 30, ey = y2 - uy * 30, on = hit && crit;
    return `<path d="M${x1 + ux * 26} ${y1 + uy * 26} L${ex} ${ey}" stroke="${on ? "#d8483b" : "#3a2b3c"}" stroke-width="${on ? 9 : 4}" marker-end="url(#${on ? "hot" : "tip"})"/><text x="${(x1 + x2) / 2}" y="${ty}" text-anchor="middle" font-size="21" font-weight="800" fill="${on ? "#b9352b" : "#3a2b3c"}">${t.id.toUpperCase()} ${t.days}日</text>`;
  };
  const mark = (id: string, c1: string, s: number): string => `<marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="${s}" markerHeight="${s}" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="${c1}"/></marker>`;
  const box = h("div", { class: "pert" });
  box.innerHTML = `<svg viewBox="0 0 930 250" role="img" aria-label="AからBへ進み、CとDに分かれ、両方が終わるとE、Fと進む図"><defs>${mark("tip", "#3a2b3c", 5)}${mark("hot", "#d8483b", 3)}</defs>
    ${arrow(X[0], 90, X[1], 90, a, true, 70)}${arrow(X[1], 90, X[2], 90, b, true, 70)}${arrow(X[2], 90, X[3], 90, c, true, 70)}${arrow(X[3], 90, X[4], 90, e, true, 70)}${arrow(X[4], 90, X[5], 90, f, true, 70)}
    ${arrow(X[2], 90, 475, 205, d, false, 190).replace('x="417.5"', 'x="380"')}<path d="M498 191 L564 110" stroke="#3a2b3c" stroke-width="4" stroke-dasharray="4 9" marker-end="url(#tip)"/>
    ${[[X[0], 90], [X[1], 90], [X[2], 90], [X[3], 90], [X[4], 90], [X[5], 90], [475, 205]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#fff" stroke="#3a2b3c" stroke-width="5"/>`).join("")}</svg>`;
  return h("div", {}, h("div", { class: "scroll" }, box), h("p", { class: "sub" }, list.map((t) => `${t.id.toUpperCase()} ${t.name}`).join("　")));
}
export function schedule(next: Go): HTMLElement {
  const again = (): void => { schedule(next); };
  const list = tasks(plan(S.chosen).make);
  for (const t of list) S.days[t.id] ??= 1;
  const move = (id: string, day: number): void => { S.days[id] = day; undoPlan(); again(); };
  const undoPlan = (): void => { const d = { ...S.days }; undo("plan"); S.days = d; tried = false; faults = []; keep(); };
  const end = S.days.f;
  p6.say(isDone("plan") ? "計画は完成！ いよいよ実行だよ。" : S.planned ? "順番も期間もばっちり！ 最後に、おくれると困る作業を見つけておこう。" : tried ? (faults[0] ?? "") : "作業の棒を左右に動かして、10日間の計画を作ろう。前の作業が終わらないと、始められない作業もあるよ。", isDone("plan") ? "proud" : tried && faults.length ? "think" : "happy");
  p6.put(
    panel(`「${plan(S.chosen).name}」の計画`, h("p", {}, "同時に進められる作業は、重ねてもかまいません。10日目までに始められるようにします。"), chart(list, move),
      tried && !S.planned && say(false, "順番を直そう", ""), tried && !S.planned && h("ul", {}, ...faults.map((f) => h("li", {}, f))),
      S.planned && say(true, `${end}日目に始められる`, S.days.c < S.days.d + 2 && S.days.d < S.days.c + 3 ? "「作る」と「お知らせする」を同時に進めたので、日数が短くなった。" : "「作る」と「お知らせする」は同時に進められる。重ねると、もっと早く始められるよ。"),
      !S.planned && h("button", { class: "btn main", id: "check", onclick: () => { faults = check(list); tried = true; if (!faults.length) S.planned = true; else S.miss.gantt ??= faults[0]; keep(); again(); } }, "計画を確かめる")),
    S.planned && panel("おくれると困る作業は？", h("p", {}, "同じ計画を、作業のつながりで表したのが下のPERT図です。CとDの両方が終わらないと、Eは始められません。"), pert(list, S.late === "c"),
      h("h3", {}, "1日おくれると、始める日も1日おくれるのはどちらですか"),
      h("div", { class: "choices" }, ...[list[2], list[3]].map((t) => h("button", { class: "btn", id: `late-${t.id}`, "aria-pressed": String(S.late === t.id), onclick: () => { if (t.id !== "c") S.miss.late ??= t.name; S.late = t.id; if (t.id === "c") finish("plan"); keep(); again(); } }, `${t.id.toUpperCase()} ${t.name}（${t.days}日）`))),
      S.late && say(S.late === "c", S.late === "c" ? "そのとおり" : "1日の余裕がある", S.late === "c" ? "赤い道が、いちばん長くかかる道すじ（クリティカルパス）。この道の作業がおくれると、全体もおくれる。" : "Dは2日、Cは3日。Dが1日おくれても、まだCの作業中だから、全体はおくれない。"),
      isDone("plan") && term("ガントチャート", "作業の始まりと終わりを、横の棒で表す図。いつ何をするかが、ひと目で分かる。"),
      isDone("plan") && term("PERT図", "作業の順番のつながりを、矢印で表す図。どの作業がおくれると困るかが分かる。"),
      isDone("plan") && h("button", { class: "btn main", id: "next", onclick: next }, "次へ：実行する")));
  return p6.box;
}

// ---- 7
const p7 = page("7 実行して、見直す", "準備ができたよ。やってみて、目標にとどいたかどうかを確かめよう。");
let playing = false, misread = false;
const RING: [string, string, string][] = [["P", "計画", "#ffc02e"], ["D", "実行", "#ef6a5b"], ["C", "評価", "#59b67f"], ["A", "改善", "#62a8ff"]];
export const names = (ids: PlanId[]): string => (ids.length ? ids.map((id) => plan(id).name).join("＋") : "対策なし");
/** 買い終わった時刻を、サイクルごとに横の棒でくらべる */
export function history(n: number): HTMLElement {
  const rows: PlanId[][] = [[], ...S.cycles.slice(0, n)], W = 40 * 60;
  return h("div", { class: "hist" }, ...rows.map((ids, i) => { const r = run(ids), ok = r.last <= GOAL; return h("div", { class: `hrow${ok ? " ok" : ""}` }, h("span", {}, h("b", {}, i ? `${i}回目` : "はじめ"), names(ids)), h("div", { class: "track" }, h("div", { class: "fill", style: `width:${(r.last / W) * 100}%` }), h("em", { style: `left:${(r.last / W) * 100}%` }, clock(r.last)))); }),
    h("div", { class: "hrow axis" }, h("span", {}), h("div", { class: "track" }, h("i", { style: `left:${(GOAL / W) * 100}%` }, "目標 13:00"))));
}
function lesson(ids: PlanId[], before: PlanId[]): string {
  const r = run(ids), b = run(before), added = ids.find((x) => !before.includes(x)), gone = before.find((x) => !ids.includes(x));
  const head = added ? `${plan(added).again}。` : gone ? `「${plan(gone).name}」をやめた。` : "";
  if (Math.abs(r.each - b.each) < .01) return `${head}でも、1人にかかる時間は${sec(r.each)}秒のままなので、買い終わる時刻は変わらない。${added === "call" && r.longest > b.longest ? `いちばん長い列は、${b.longest}人から${r.longest}人にのびた。` : added === "stagger" ? `いちばん長い列は、${b.longest}人から${r.longest}人になった。` : ""}`;
  return `${head}1人にかかる時間は、平均${sec(b.each)}秒から${sec(r.each)}秒に変わった。`;
}
const sec = (n: number): string => String(Math.round(n * 10) / 10);
export function act(next: Go): HTMLElement {
  const again = (): void => { act(next); };
  if (!S.cycles.length) S.cycles.push([S.chosen as PlanId]);
  const n = S.cycles.length, now = S.cycles[n - 1], before = S.cycles[n - 2] ?? [], r = run(now), met = r.last <= GOAL;
  const phase = S.ran < n ? 1 : S.checked < n ? 2 : 3;
  const start = (): void => { playing = true; again(); };
  const answer = (yes: boolean): void => { if (yes !== met) { S.miss[`check-${n}`] ??= yes ? "とどいた" : "とどかなかった"; misread = true; } else { misread = false; S.checked = n; if (met || n >= 2) finish("act"); if (met) confetti(); } keep(); again(); };
  const change = (id: PlanId): void => { S.cycles.push(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]); keep(); again(); document.getElementById("start")?.scrollIntoView({ block: "center" }); };
  if (!playing) p7.say(phase === 1 ? (n === 1 ? "準備ができたよ。やってみて、目標にとどいたかどうかを確かめよう。" : "直した計画で、もう一度やってみよう。") : phase === 2 ? (misread ? "結果の時刻と、目標の13時をくらべてみて。" : "終わったね。目標は「13時までに、90人全員が買い終わる」。結果はどうだった？") : met ? "やった、目標達成！ うまくいったやり方は、ルールにして続けよう。" : "1回で解決しないのは、よくあること。結果を見て、次の手を考えよう。", phase === 3 ? (met ? "proud" : "think") : misread ? "think" : "happy");
  p7.put(
    h("section", { class: "panel" }, h("ol", { class: "ring", "aria-label": "PDCAサイクル" }, ...RING.map(([k, t, c], i) => h("li", { style: `--c:${c}`, "aria-current": i === (playing ? 1 : phase) ? "step" : undefined }, h("b", {}, k), t))),
      h("h2", {}, `${n}回目：${names(now)}`), hall(r, playing, () => { playing = false; S.ran = n; keep(); again(); }),
      !playing && phase === 1 && h("button", { class: "btn main", id: "start", onclick: start }, "やってみる"),
      !playing && phase > 1 && h("button", { class: "btn", id: "start", onclick: start }, "もう一度見る")),
    !playing && phase > 1 && panel("C 結果を確かめる", history(n),
      h("dl", { class: "facts" }, h("div", {}, h("dt", {}, "買い終わった時刻"), h("dd", {}, clock(r.last))), h("div", {}, h("dt", {}, "13時までに買えなかった人"), h("dd", {}, `${r.late}人`)), h("div", {}, h("dt", {}, "いちばん長い列"), h("dd", {}, `${r.longest}人`))),
      phase === 2 && h("h3", {}, "目標にとどきましたか"),
      phase === 2 && h("div", { class: "row" }, h("button", { class: "btn", id: "yes", onclick: () => answer(true) }, "とどいた"), h("button", { class: "btn", id: "no", onclick: () => answer(false) }, "とどかなかった")),
      phase === 3 && say(met, met ? "目標達成" : `目標まで、あと${Math.ceil((r.last - GOAL) / 60 - 1e-9)}分`, lesson(now, before))),
    !playing && phase === 3 && (met
      ? panel("A 次につなげる", h("p", {}, `これを売店のいつものやり方にします（${names(now)}）。これで終わりではなく、新しい困りごとが出たら、また計画から始めます。`), term("PDCAサイクル", "計画（Plan）、実行（Do）、評価（Check）、改善（Act）をくり返して、少しずつよくしていく方法。"), h("button", { class: "btn main", id: "next", onclick: next }, "次へ：まとめ"))
      : panel("A やり方を直す", h("p", {}, "変えるのは、1回に1つだけ。何が効いたのかが分かるようにするためです。"),
        h("div", { class: "plans" }, ...PLANS.filter((p) => p.id !== "window").map((p) => { const on = now.includes(p.id); return h("button", { class: "plan", id: `change-${p.id}`, onclick: () => change(p.id), disabled: on && now.length === 1 }, icon(PLAN_ART[p.id]), h("b", {}, p.name), h("span", {}, p.effect), h("strong", {}, on ? (now.length === 1 ? "今やっている" : "これをやめる") : "これを足す")); })),
        n >= 2 && h("p", { class: "sub" }, "時間がないときは、このまま「まとめと提出」へ進めます。"))));
  return p7.box;
}
