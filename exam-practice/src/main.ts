import { h, tabs } from "../../shared/lab/lab.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { ALL, CATS, catOf, FIXED, label, UNITS } from "./bank/index.ts";
import { drill, onKeys } from "./drill.ts";
import { clock, exam, shown, type Exam } from "./exam.ts";
import { entry, fits, LOG, saveLog, tests, wipeLog, type Pick } from "./log.ts";
import { mock } from "./mock.ts";
import { paper, paperScore } from "./paper.ts";
import { EVERY, FIELDS, full, homeOf, PAPERS } from "./sets.ts";
import { keep, KEY, notes, right, state, wipe } from "./state.ts";
import { kept, setKept } from "./store.ts";
import type { ExamSet } from "./types.ts";

const app = document.querySelector<HTMLElement>("#app")!, home = h("div"), index = h("div"), big = h("div"), box = h("div");
const plain = (t: string): string => t.replace(/`|\*\*/g, ""), btn = (t: string, f: () => void, main = false): HTMLElement => h("button", { class: main ? "btn main" : "btn", onclick: f }, t);

/* ---- 1問ずつ解く ---- */
const linked = CATS.find((c) => c.id === location.hash.slice(1)); // #net のように分野を付けて配れる
const chosen = new Set(linked ? [linked.id] : CATS.map((c) => c.id));
let kind: Pick = "all", mix = true, solving = false;
const PICKS: [Pick, string][] = [["all", "すべて"], ["new", "まだ解いていない"], ["miss", "まちがえた"], ["flag", "あとで見直す"]];
function solve(ids: string[], random = mix): void { solving = true; home.replaceChildren(drill(ids, random, choose)); window.scrollTo(0, 0); }
function choose(): void {
  solving = false; onKeys("drill");
  const total = h("p", { class: "total", "aria-live": "polite" }), start = h("button", { class: "btn main start", onclick: () => solve(pool()) }, "問題を解く");
  const pool = (): string[] => CATS.filter((c) => chosen.has(c.id)).flatMap((c) => c.ids).filter((id) => fits(id, kind));
  const checks = new Map<string, HTMLInputElement>();
  const refresh = (): void => { checks.forEach((c, id) => { c.checked = chosen.has(id); }); const n = pool().length; start.disabled = !n; total.textContent = n ? `${n}問` : chosen.size ? "この条件に合う問題はない" : "分野を1つ以上選ぼう"; };
  const check = (c: (typeof CATS)[number]): HTMLElement => {
    const done = c.ids.filter((id) => entry(id).n).length, ok = c.ids.filter((id) => entry(id).last).length;
    const i = h("input", { type: "checkbox", onchange: () => { if (i.checked) chosen.add(c.id); else chosen.delete(c.id); refresh(); } });
    checks.set(c.id, i);
    return h("label", { class: "cat" }, i, h("span", {}, c.name), h("small", {}, c.id === "calc" ? `${c.ids.length}種類・数が毎回変わる` : done ? `正解 ${ok}／${c.ids.length}問` : `${c.ids.length}問`));
  };
  const radio = (name: string, list: [string, string][], now: string, set: (v: string) => void): HTMLElement => h("div", { class: "radios" }, ...list.map(([v, t]) => h("label", {}, h("input", { type: "radio", name, value: v, checked: v === now, onchange: () => { set(v); refresh(); } }), t)));
  home.replaceChildren(h("section", { class: "panel" }, h("h2", {}, "解きたい分野を選ぼう"), h("p", { class: "sub" }, "答えを選ぶと、すぐに正解と解説が出る。"),
    h("div", { class: "row" }, btn("全部選ぶ", () => { CATS.forEach((c) => chosen.add(c.id)); refresh(); }), btn("全部はずす", () => { chosen.clear(); refresh(); })),
    h("div", { class: "units" }, ...UNITS.map((u, i) => h("fieldset", {}, h("legend", {}, `${i + 1}　${u.name}`), ...u.cats.map((c) => check(CATS.find((x) => x.id === c.id)!)))), h("fieldset", {}, h("legend", {}, "全単元　計算"), check(CATS.at(-1)!))),
    h("h3", {}, "出す問題"), radio("kind", PICKS, kind, (v) => { kind = v as Pick; }), h("h3", {}, "順番"), radio("mix", [["1", "ランダム"], ["", "番号順"]], mix ? "1" : "", (v) => { mix = !!v; }),
    h("div", { class: "row go-row" }, start, total)));
  refresh();
}

/* ---- 問題の一覧 ---- */
function list(): void {
  index.replaceChildren(h("p", {}, "問題を押すと、その1問から解ける。"), ...CATS.map((c) => h("details", { class: "listing" }, h("summary", {}, c.name, h("small", {}, `正解 ${c.ids.filter((id) => entry(id).last).length} ／ ${c.ids.length}`)), h("ol", {}, ...c.ids.map((id, i) => {
    const e = entry(id);
    return h("li", {}, h("button", { "data-id": id, onclick: () => { show("solve"); solve([...c.ids.slice(i), ...c.ids.slice(0, i)], false); } }, h("i", { class: !e.n ? "" : e.last ? "ok" : "ng", "aria-label": !e.n ? "まだ" : e.last ? "正解" : "不正解" }, !e.n ? "−" : e.last ? "○" : "×"), h("span", {}, plain(label(id))), e.flag && h("em", {}, "見直す")));
  })))));
}

/* ---- 大問 ---- */
let now: Exam | undefined; // 開いている大問か模試
const TREND = [["第1問（20点）", "小問集合。情報セキュリティ、2進数と16進数、画面のデザイン、電子メールなど"], ["第2問（30点）", "A：住民証明を電子データで出すしくみ　B：画像の重ね合わせと明るさの分布"], ["第3問（25点）", "プログラム。文化祭の来場者の待ち時間を求める"], ["第4問（25点）", "データの活用。桜の開花日を、気温のデータから予測する"]];
/** from は、開いていた大問がある模試。その回の一覧を開いておく */
function sets(from?: (typeof PAPERS)[number]): void {
  now?.stop(); now = undefined;
  const entryOf = (s: ExamSet): HTMLElement => {
    const st = state(s);
    return h("button", { class: "set", "data-id": s.id, onclick: () => start(s) }, h("small", {}, s.level === "模試" ? `${full(s)}点・目安${s.min}分` : `${s.level}・${s.min}分`), h("b", {}, s.title), h("span", {}, s.learn), h("em", {}, st.flag ? "全問正解" : st.first ? `${st.first.score}／${full(s)}点` : Object.keys(st.marks).length ? "とちゅう" : ""));
  };
  big.replaceChildren(h("section", { class: "panel" }, h("h2", {}, "共通テスト型の模試"), h("p", {}, "どの回も大問4つ、60分、100点。構成、配点、問い方を本番に似せた、新しい問題。"),
    ...PAPERS.map((p) => { const got = paperScore(p.sets); return h("div", { class: "mock", "data-id": p.id }, h("h3", {}, p.name), h("div", { class: "row" }, btn("60分で通して解く", () => run(p.name, p.sets), true), got !== undefined && h("b", {}, `1回目 ${got} ／ 100点`)), h("details", { open: p === from }, h("summary", {}, "大問ごとに練習する"), h("div", { class: "units" }, ...p.sets.map(entryOf)))); })),
  h("section", { class: "panel" }, h("h2", {}, "分野別の短い大問"), h("p", {}, "1題5分から15分。まちがえてもヒントを見て直せる。"), h("div", { class: "units" }, ...FIELDS.map((f) => h("div", {}, h("h3", {}, f.name), ...f.sets.map(entryOf))))),
  h("details", { class: "listing" }, h("summary", {}, "本番はどんなテスト？（2026年1月の本試験）"), h("div", { class: "inner" }, h("p", {}, "60分で100点満点。大問は4題、マークする所は60か所で、1分に1か所のペースになる。平均点は56.59点（前の年は69.26点）。"),
    h("dl", { class: "trend" }, ...TREND.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])), h("p", { class: "sub" }, "出典：新興出版社啓林館「2026大学入試分析 情報」（2026年4月）。大問の数や題材は、年によって変わる。この教材の問題は全部、本番の形に似せて新しく作ったもので、過去問ではない。過去問は大学入試センターのWebサイトで公開されている。"))));
}
function start(s: ExamSet): void {
  now?.stop();
  const f = homeOf(s), next = f.sets[f.sets.indexOf(s) + 1];
  now = exam(s, f.name, { home: () => { sets(PAPERS.find((p) => p.sets.includes(s))); window.scrollTo(0, 0); big.querySelector<HTMLElement>(`[data-id="${s.id}"]`)?.focus({ preventScroll: true }); }, again: () => start(s), result: () => { show("result"); window.scrollTo(0, 0); }, next: next && { title: next.title, open: () => start(next) } });
  big.replaceChildren(now.el); window.scrollTo(0, 0);
}

function run(name: string, sheets: ExamSet[]): void {
  now?.stop();
  const p = paper(name, sheets, { home: () => { sets(); window.scrollTo(0, 0); }, open: start });
  now = p; big.replaceChildren(p.el); window.scrollTo(0, 0);
}

/* ---- 成績と提出 ---- */
const ASKS = ["まちがいが多かった分野と、その理由は何か。", "次に同じ形の問題が出たら、どう解くか。"];
const sums = () => CATS.map((c) => { const es = c.ids.map(entry); return { c, done: es.filter((e) => e.n).length, last: es.filter((e) => e.last).length, n: es.reduce((a, e) => a + e.n, 0), good: es.reduce((a, e) => a + e.c, 0) }; });
const missed = (): string[] => ALL.filter((id) => fits(id, "miss"));
function parts(): Part[] {
  const s = sums(), n = s.reduce((a, r) => a + r.n, 0), good = s.reduce((a, r) => a + r.good, 0), miss = ALL.filter((id) => entry(id).miss), out: Part[] = [];
  if (n) out.push({ title: "4択問題", score: [`解いた回数 ${n}回　正解 ${good}回（${Math.round((good / n) * 100)}％）`, ...s.filter((r) => r.n).map((r) => `${r.c.name}：${r.good}／${r.n}回 正解`)].join("\n"), ask: "", text: "",
    items: miss.slice(0, 20).map((id) => { const e = entry(id), m = e.miss!; return { q: `${plain(m.q)}（${catOf(id).name}）`, mine: plain(m.mine), right: plain(m.right), again: e.last }; }) });
  if (tests.length) out.push({ title: "模擬テスト", score: tests.map((t) => `${t.at}　${t.score}／${t.total}問　${clock(t.sec)}`).join("\n"), items: [], ask: "", text: "" });
  for (const x of EVERY.filter((t) => state(t).first)) {
    const st = state(x), f = st.first!;
    out.push({ title: x.level === "模試" ? `${homeOf(x).name}　${x.title}（${x.learn}）` : `大問　${homeOf(x).name}　${x.level}「${x.title}」`, score: `1回目 ${f.score} / ${full(x)}点　かかった時間 ${clock(f.sec)}（目安 ${x.min}分）${st.flag ? "　直して全問正解" : ""}`, ask: "", text: "",
      items: x.qs.flatMap((q) => q.groups.filter((g) => !right(g, f.marks)).map((g) => ({ q: `${q.title}　${g.keys}（${g.skill}）`, mine: shown(g, f.marks), ...(st.seen || st.done.includes(g.keys) || st.flag ? { right: shown(g, Object.fromEntries([...g.keys].map((k, i) => [k, g.ans[i]]))) } : {}), again: st.flag || st.done.includes(g.keys) }))) });
  }
  return [...out, ...ASKS.map((ask, i): Part => ({ title: i ? "次に生かすこと" : "弱点の分析", score: "", items: [], ask, get text() { return notes[i]; }, set text(t) { notes[i] = t; keep(); } }))];
}
let sure = false;
function result(): void {
  sure = false;
  const s = sums(), n = s.reduce((a, r) => a + r.n, 0), good = s.reduce((a, r) => a + r.good, 0), seen = s.reduce((a, r) => a + r.done, 0), miss = missed();
  const clear = h("button", { class: "btn", onclick: () => { if (!sure) { sure = true; clear.textContent = "本当に消す（もう一度押す）"; return; } wipe(); wipeLog(); sets(); choose(); result(); } }, "記録を全部消す");
  const save = h("input", { type: "checkbox", checked: kept(), onchange: () => { setKept(save.checked, [KEY, LOG]); keep(); saveLog(); } });
  box.replaceChildren(h("section", { class: "panel" }, h("h2", {}, n ? `${n}回解いて、${good}回正解（${Math.round((good / n) * 100)}％）` : "まだ解いていない"), h("p", {}, `${ALL.length}問のうち、${seen}問に挑戦した。`),
      h("ul", { class: "bars" }, ...s.map((r) => h("li", {}, h("b", {}, r.c.name), h("div", { class: "track" }, h("i", { style: `width:${(r.last / r.c.ids.length) * 100}%` })), h("span", {}, r.n ? `正解率 ${Math.round((r.good / r.n) * 100)}％` : "まだ")))), h("p", { class: "sub" }, "棒は、その分野の問題のうち、最後に解いたとき正解だった割合。")),
    h("section", { class: "panel" }, h("h2", {}, `まちがえたままの問題 ${miss.length}問`), miss.length ? h("div", {}, btn("まちがえた問題だけ解く", () => { show("solve"); solve(miss, true); }, true), h("ul", { class: "weak" }, ...miss.slice(0, 30).map((id) => h("li", {}, h("small", {}, catOf(id).name), plain(FIXED.has(id) ? label(id) : entry(id).miss!.q))))) : h("p", {}, "今はない。")),
    h("section", { class: "panel" }, h("h2", {}, "ふり返りと提出"), ...ASKS.map((ask, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, ask)), h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: notes[i], oninput: (e: Event) => { notes[i] = (e.target as HTMLTextAreaElement).value; keep(); } }))),
      h("div", { class: "row", style: "margin-top:18px" }, h("button", { class: "btn main", onclick: () => openRecord("情報Ⅰ 問題道場", "", parts(), result, "教材にもどる") }, "記録を提出用に出す"), clear),
      h("label", { class: "keep" }, save, h("span", {}, "この端末に記録を残す", h("small", {}, "自分だけが使う端末で選ぼう。選ばないと、タブを閉じたときに記録が消える。")))));
}

choose(); sets();
const show = tabs(app, [{ id: "solve", title: "1問ずつ解く", draw: () => home }, { id: "test", title: "模擬テスト", draw: mock }, { id: "list", title: "問題の一覧", draw: () => index }, { id: "big", title: "共通テスト型", draw: () => big }, { id: "result", title: "成績と提出", draw: () => box }],
  (id) => { if (id === "list") list(); if (id === "result") result(); if (id === "solve" && !solving) choose(); });
