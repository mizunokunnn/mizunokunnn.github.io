import { h, tabs } from "../../shared/lab/lab.ts";
import { figure, guide, icon, opening } from "../../shared/lab/stage.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { girl, sora } from "../../shared/lab/people.ts";
import { hogan } from "../../digital-adventure/src/chars.ts";
import { LOOK, BAND, mountain, SCENE, TAB } from "./art.ts";
import { clock, exam, shown, type Exam } from "./exam.ts";
import { FIELDS, full, groupsOf, SETS } from "./sets.ts";
import { keep, notes, right, state, wipe } from "./state.ts";
import type { ExamSet } from "./types.ts";

const app = document.querySelector<HTMLElement>("#app")!, home = h("div"), box = h("div");
const fieldOf = (s: ExamSet) => FIELDS.find((f) => f.sets.includes(s))!;
let now: Exam | undefined;

function list(): void {
  now?.stop(); now = undefined;
  const flags = SETS.filter((s) => state(s).flag).length;
  const g = guide(BAND, hogan, "ホーガン先生", "どの山に登る？", flags === SETS.length ? "12本の旗が全部立った！ 本番の問題にも、自信を持って向かえるぞ。" : flags ? `旗が${flags}本立ったぞ。次は、まだ旗のない所をねらおう。` : "考査で点を落とした分野の山を選ぼう。1から順に登ると、少しずつ本番の形に近づくぞ。", flags ? "happy" : "normal");
  home.replaceChildren(g.el, h("div", { class: "peaks" }, ...FIELDS.map((f) => {
    const pic = h("div", { class: "pic", "aria-hidden": "true" });
    pic.innerHTML = mountain(f.id, f.sets.map((s) => state(s).flag));
    return h("section", { class: `peak ${f.id}` }, pic, h("h2", {}, LOOK[f.id].peak), h("ol", {}, ...f.sets.map((s, i) => {
      const st = state(s), started = Object.keys(st.marks).length > 0;
      return h("li", {}, h("button", { "data-id": s.id, onclick: () => start(s) }, h("i", {}, String(i + 1)), h("span", {}, h("small", {}, `${s.level}・${s.min}分`), h("b", {}, s.title), h("span", {}, s.learn)), h("em", { class: st.flag ? "flag" : "" }, st.flag ? "旗を獲得" : st.first ? `${st.first.score}／${full(s)}点` : started ? "とちゅう" : "")));
    })));
  })));
}
function start(s: ExamSet): void {
  now?.stop();
  const f = fieldOf(s), next = f.sets[f.sets.indexOf(s) + 1], m = LOOK[f.id];
  now = exam(s, m.peak, { home: () => { list(); window.scrollTo(0, 0); home.querySelector<HTMLElement>(`[data-id="${s.id}"]`)?.focus({ preventScroll: true }); }, again: () => start(s), result: () => { show("result"); window.scrollTo(0, 0); }, next: next && { title: next.title, open: () => start(next) } });
  home.replaceChildren(now.el);
  now.el.querySelector(".head")!.append(h("div", { class: "cheer" }, figure(m.chara("normal")), h("p", {}, m.talk)));
  window.scrollTo(0, 0);
}

const TREND: [string, string, string][] = [
  ["第1問（20点）", "小問集合。情報セキュリティ、2進数と16進数、画面のデザイン、電子メールなど", "データ量、ネットワーク"],
  ["第2問（30点）", "A：住民証明を電子データで出すしくみ　B：画像の重ね合わせと明るさの分布", "ネットワーク、データ量"],
  ["第3問（25点）", "プログラム。文化祭の来場者の待ち時間を求める", "プログラム"],
  ["第4問（25点）", "データの活用。桜の開花日を、気温のデータから予測する", "統計"],
];
const TIPS: [keyof typeof LOOK, string][] = [
  ["data", "先に式だけ書き、ビットとバイト、MBとMbpsのように単位をそろえてから計算する。選択肢なら、変わった割合だけで答えられることも多い。"],
  ["program", "変数の表を余白に書き、1行ずつ値を書きかえる。配列の番号が0からか1からかは、問題ごとに決めてある。必ず問題文で確かめる。"],
  ["network", "図の機器を指で追い、だれからだれへ送るかをはっきりさせる。知らない言葉は、問題文の中で説明されることが多い。"],
  ["stats", "「必ず言える」「可能性がある」の言い方に注意する。図から読み取れることと、自分の予想を分ける。"],
];
function trend(): HTMLElement {
  return h("div", {}, guide(BAND, LOOK.program.chara, LOOK.program.name, "本番は、どんなテスト？", "60分で100点満点。覚えた言葉より、文や図を読んで考える力が試されるの。").el,
    h("div", { class: "panel" }, h("h2", {}, "2026年1月の「情報Ⅰ」（本試験）"),
      h("ul", { class: "facts" }, ...[["60分", "試験の時間"], ["4題", "大問の数"], ["60か所", "マークする所（1分に1か所）"], ["56.59点", "平均点。前の年は69.26点"]].map(([a, b]) => h("li", {}, h("b", {}, a), h("span", {}, b)))),
      h("div", { class: "table", tabindex: 0 }, h("table", { class: "trend" }, h("thead", {}, h("tr", {}, ...["大問", "題材", "練習する山"].map((t) => h("th", { scope: "col" }, t)))), h("tbody", {}, ...TREND.map(([a, b, c]) => h("tr", {}, h("th", { scope: "row" }, a), h("td", {}, b), h("td", {}, c)))))),
      h("p", { class: "sub" }, "出典：新興出版社啓林館「2026大学入試分析 情報」（2026年4月）。大問の数や題材は、年によって変わる。")),
    h("div", { class: "panel" }, h("h2", {}, "分野ごとのこつ"), h("ul", { class: "tips" }, ...TIPS.map(([f, t]) => h("li", {}, figure(LOOK[f].chara("happy")), h("div", {}, h("b", {}, LOOK[f].peak), h("p", {}, t)))))),
    h("div", { class: "panel" }, h("h2", {}, "この教材の問題について"), h("p", {}, "12題とも、共通テストの形をまねて新しく作った練習問題で、過去問ではない。時間の目安と配点も、この教材で決めたもの。過去問は、大学入試センターのWebサイトで公開されている。")));
}

function parts(): Part[] {
  const tried = SETS.filter((s) => state(s).first), asks = ["いちばん点を落とした分野と、その理由は何か。", "次に同じ形の問題が出たら、どう解くか。"];
  const list: Part[] = tried.map((s) => {
    const st = state(s), f = st.first!;
    return { title: `${LOOK[fieldOf(s).id].peak}　${s.level}「${s.title}」`, score: `1回目 ${f.score} / ${full(s)}点　かかった時間 ${clock(f.sec)}（目安 ${s.min}分）${st.flag ? "　全問正解の旗を獲得" : ""}`, ask: "", text: "",
      items: s.qs.flatMap((q) => q.groups.filter((g) => !right(g, f.marks)).map((g) => ({ q: `${q.title}　${g.keys}（${g.skill}）`, mine: shown(g, f.marks), ...(st.seen || st.done.includes(g.keys) || st.flag ? { right: shown(g, Object.fromEntries([...g.keys].map((k, i) => [k, g.ans[i]]))) } : {}), again: st.flag || st.done.includes(g.keys) }))) };
  });
  const reflect = asks.map((ask, i): Part => ({ title: i ? "次に生かすこと" : "弱点の分析", score: "", items: [], ask, get text() { return notes[i]; }, set text(t) { notes[i] = t; keep(); } }));
  return [...list, ...reflect];
}
let sure = false;
function result(): void {
  sure = false;
  const tried = SETS.filter((s) => state(s).first), flags = SETS.filter((s) => state(s).flag).length;
  if (!tried.length) { box.replaceChildren(guide(BAND, LOOK.stats.chara, LOOK.stats.name, "結果と提出", "1題採点すると、分野ごとの得点と、弱い所がここに出るよ。").el); return; }
  const rate = FIELDS.map((f) => { const t = f.sets.filter((s) => state(s).first), max = t.reduce((n, s) => n + full(s), 0), got = t.reduce((n, s) => n + state(s).first!.score, 0); return { f, max, got, p: max ? got / max : -1 }; });
  const weak = rate.filter((r) => r.max).sort((a, b) => a.p - b.p)[0];
  const miss = tried.flatMap((s) => groupsOf(s).filter((g) => !right(g, state(s).first!.marks)).map((g) => ({ s, g, ok: state(s).flag || state(s).done.includes(g.keys) }))).sort((a, b) => Number(a.ok) - Number(b.ok));
  const clear = h("button", { class: "btn", onclick: () => { if (!sure) { sure = true; clear.textContent = "本当に消す（もう一度押す）"; return; } wipe(); list(); result(); } }, "記録を消してはじめから");
  box.replaceChildren(
    guide(BAND, LOOK.stats.chara, LOOK.stats.name, "結果と提出", weak.p === 1 ? "登った山は、1回目で全部正解。次の段や、別の山にも登ってみよう。" : `1回目の得点の割合が低いのは「${LOOK[weak.f.id].peak}」。まちがえた所の言葉を手がかりに、教科書や教材へもどろう。`, weak.p >= .8 ? "happy" : "think").el,
    h("div", { class: "panel" }, h("h2", {}, "1回目の得点"), h("ul", { class: "bars" }, ...rate.map(({ f, max, got, p }) => h("li", {}, h("b", {}, f.name), h("div", { class: "track" }, max > 0 && h("i", { style: `width:${p * 100}%;background:${LOOK[f.id].c}` })), h("span", {}, max ? `${got}／${max}点` : "まだ")))), h("p", { class: "sub" }, `採点した問題 ${tried.length}／${SETS.length}題　立てた旗 ${flags}本`)),
    h("div", { class: "panel" }, h("h2", {}, "1回目にまちがえた所"), miss.length ? h("ul", { class: "weak" }, ...miss.map(({ s, g, ok }) => h("li", { class: ok ? "ok" : "" }, h("b", {}, g.skill), h("span", {}, `${LOOK[fieldOf(s).id].peak}「${s.title}」の ${g.keys}`), h("em", {}, ok ? "直せた" : "まだ"), h("button", { class: "btn", "aria-label": `${s.title}を開く`, onclick: () => { show("climb"); start(s); } }, "開く")))) : h("p", {}, "まちがいはなかった。")),
    h("div", { class: "panel" }, h("h2", {}, "ふり返り"), ...["いちばん点を落とした分野と、その理由は何か。", "次に同じ形の問題が出たら、どう解くか。"].map((ask, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, ask)), h("textarea", { class: "field", id: `r${i}`, rows: 3, maxlength: 300, value: notes[i], oninput: (e: Event) => { notes[i] = (e.target as HTMLTextAreaElement).value; keep(); } }))),
      h("div", { class: "row", style: "margin-top:18px" }, h("button", { class: "btn main", onclick: () => openRecord("共通テスト 4つの山", "", parts(), result, "教材にもどる") }, "記録を提出用に出す"), clear),
      h("p", { class: "sub" }, "記録は、このタブを閉じると消える。閉じる前に「記録を提出用に出す」で保存しよう。")));
}
list();
const show = tabs(app, [{ id: "climb", title: "山を選んで解く", icon: icon(TAB.climb), draw: () => home }, { id: "trend", title: "本番はどんなテスト？", icon: icon(TAB.trend), draw: trend }, { id: "result", title: "結果と提出", icon: icon(TAB.result), draw: () => box }], (id) => id === "result" && result());
opening({ title: "共通テスト|4つの山", copy: "データ量、プログラム、ネットワーク、統計。弱かった山から登ろう。", scene: SCENE, cast: [sora("think"), hogan("happy"), girl("proud")] });
