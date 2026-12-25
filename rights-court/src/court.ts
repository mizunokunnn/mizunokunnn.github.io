/** 模擬裁判。事件を読む → 役を決めて言い分を組み立てる → 判決 → どうすればよかったか */
import { art, h } from "../../shared/lab/lab.ts";
import { figure, type Chara } from "../../shared/lab/stage.ts";
import { ask, panel, result, sortDone, sorter, sortMiss, write, type Base, type Page, type Sort, type Store } from "../../shared/lab/kit.ts";
import type { Part } from "../../shared/record.ts";
import { koduchi, PICT } from "./art.ts";
import { CASES, type Case, type Role, type Who } from "./data.ts";
import type { State } from "./main.ts";

const ROLES: { role: Role; job: string }[] = [
  { role: "原告", job: "訴えた人の味方になる" }, { role: "被告", job: "訴えられた人の味方になる" }, { role: "裁判官", job: "両方を聞いて判断する" },
];
const need = 3;
const judge = (c: Case): Sort => ({ key: `${c.id}-j`, bins: ["原告", "被告", "関係なし"], items: c.facts.map((f) => ({ t: f.t, a: f.side, why: f.why })) });
const role = (S: State, c: Case): Role | "" => (S.ans[`${c.id}-role`] ?? "") as Role | "";
/** 言い分の組み立てが終わったか */
const ready = (S: State, c: Case): boolean => !!S.ans[`${c.id}-g`] && (role(S, c) === "裁判官" ? sortDone(S, judge(c)) : !!S.checked[c.id] && good(S, c));
const good = (S: State, c: Case): boolean => (S.picks[c.id] ?? []).length === need && S.picks[c.id].every((i) => c.facts[i].side === role(S, c));
export const judged = (S: State, c: Case): boolean => c.points.every((_, i) => S.ans[`${c.id}-p${i}`]);
export const courtDone = (S: State): boolean => CASES.some((c) => judged(S, c));

export function court(st: Store<State>, p: Page, cast: Record<Who, Chara>, marks: () => void): HTMLElement {
  const { S, keep } = st, base = st as unknown as Store<Base>;
  const draw = (): void => { court(st, p, cast, marks); marks(); };
  const c = CASES.find((x) => x.id === S.now);
  const pickCase = h("div", { class: "cases" }, ...CASES.map((x, i) => h("button", { class: "case", id: `case-${x.id}`, "aria-pressed": String(S.now === x.id), onclick: () => { S.now = x.id; keep(); p.say(`「${x.title}」だな。まず、何が起きたかを読もう。`, "think"); draw(); } },
    art(PICT[x.id]), h("b", {}, `事件${i + 1}　${x.title}`), h("span", {}, judged(S, x) ? "判決ずみ" : x.kind))));
  if (!c) { p.put(panel("事件を選ぶ", pickCase)); return p.box; }

  const r = role(S, c), picks = S.picks[c.id] ?? [], checked = S.checked[c.id];
  const person = (side: "原告" | "被告", x: Case["plaintiff"]): HTMLElement => h("div", { class: `party ${side === "原告" ? "left" : "right"}` }, figure(cast[x.who](side === "原告" ? "sad" : "think")), h("div", { class: "claim" }, h("b", {}, `${side}　${x.name}`), h("p", {}, x.claim)));
  const facts = (): HTMLElement => h("div", {}, h("p", {}, `${r}に有利な事実を、3まい選んで出そう。`),
    h("ul", { class: "facts" }, ...c.facts.map((f, i) => {
      const on = picks.includes(i), ok = f.side === r;
      return h("li", { class: checked && on ? (ok ? "ok" : "ng") : "" }, h("button", { id: `${c.id}-f${i}`, "aria-pressed": String(on), disabled: !on && picks.length >= need, onclick: () => { S.picks[c.id] = on ? picks.filter((k) => k !== i) : [...picks, i]; S.checked[c.id] = false; keep(); draw(); } }, f.t), checked && on ? h("p", {}, ok ? f.why : `これは${f.side === "関係なし" ? "、この事件に関係がない" : `${f.side}に有利`}。${f.why}`) : null);
    })),
    checked ? (good(S, c) ? result(true, "3まいとも、味方になる事実だ", "相手は、残りの事実で反論してくる。どう答えるかも考えておこう。") : result(false, "弱いカードがある", "赤いカードを押してもどし、別のカードと入れかえよう。"))
      : h("button", { class: "btn main", id: `${c.id}-check`, disabled: picks.length !== need, onclick: () => { S.checked[c.id] = true; if (!good(S, c)) S.ans[`${c.id}-miss`] ??= picks.filter((i) => c.facts[i].side !== r).map((i) => c.facts[i].t).join("／"); keep(); draw(); } }, picks.length === need ? "法廷に出す" : `あと${need - picks.length}まい`));

  p.put(panel("事件を選ぶ", pickCase),
    panel(`何が起きた？　${c.title}`, h("div", { class: "cols story" }, art(PICT[c.id], c.title), h("ol", {}, ...c.story.map((t) => h("li", {}, t)))),
      h("div", { class: "bench" }, person("原告", c.plaintiff), h("div", { class: "mid" }, figure(koduchi("normal"))), person("被告", c.defendant))),
    panel("役を決める", h("p", {}, "3人組なら、同じ事件を開いて役を分ける。言い分ができたら、原告、被告の順に読み上げ、裁判官が質問する。"),
      h("div", { class: "roles" }, ...ROLES.map((x) => h("button", { class: "btn", id: `role-${x.role}`, "aria-pressed": String(r === x.role), onclick: () => { if (r === x.role) return; S.ans[`${c.id}-role`] = x.role; S.picks[c.id] = []; S.checked[c.id] = false; keep(); p.say(x.role === "裁判官" ? "裁判官は、どちらの味方もしない。事実を1つずつ分けてみよう。" : `きみは${x.role}の代理人だ。事実と、根拠になる権利で説得しよう。`, "happy"); draw(); } }, h("b", {}, x.role), h("span", {}, x.job))))),
    r && panel(r === "裁判官" ? "事実を整理する" : `${r}の言い分を組み立てる`,
      r === "裁判官" ? h("div", {}, h("p", {}, "それぞれの事実は、どちらに有利？"), sorter(base, judge(c), draw)) : facts(),
      ask(base, `${c.id}-g`, c.ground, draw),
      write(base, `${c.id}-say`, r === "裁判官" ? "原告と被告に、それぞれ聞きたいこと" : `${r}としての言い分`, 3, r === "裁判官" ? "" : "「〜という事実があります。だから、〜の権利を（侵害しています／侵害したとは言えません）」の形で書く。")),
    r && !ready(S, c) && h("p", { class: "sub" }, r === "裁判官" ? "事実を全部分けて、根拠の問題に答えると、判決へ進める。" : "3まいのカードと、根拠の問題がそろうと、判決へ進める。"),
    r && ready(S, c) && panel("判決", h("p", {}, "役をはなれて、裁判官になったつもりで決めよう。点数はつかない。決めると、考え方の例が出る。"),
      h("ol", { class: "points" }, ...c.points.map((q, i) => { const mine = S.ans[`${c.id}-p${i}`]; return h("li", {}, h("p", { class: "q" }, q.q),
        h("div", { class: "row" }, ...q.options.map((o, k) => h("button", { class: "btn", id: `${c.id}-p${i}-${k}`, "aria-pressed": String(mine === o), onclick: () => { S.ans[`${c.id}-p${i}`] = o; keep(); draw(); if (judged(S, c)) p.say("判決が出たな。最後に、どうすれば防げたかも考えよう。", "proud"); } }, o))),
        mine && h("div", { class: "view" }, h("b", {}, `考え方の例：${q.example}${mine === q.example ? "（あなたと同じ）" : ""}`), h("p", {}, q.why))); })),
      write(base, `${c.id}-why`, "判決文：いちばん大事だと思った事実と、判断のわけ", 3)),
    r && judged(S, c) && panel("どうすれば防げた？", h("p", {}, c.after), h("p", { class: "sub" }, "つくりものの事件です。実際の裁判では、くわしい事情で結果が変わります。")));
  return p.box;
}

export function courtParts(S: State): Part[] {
  return CASES.filter((c) => role(S, c)).flatMap((c): Part[] => {
    const r = role(S, c), items = r === "裁判官" ? sortMiss(S, judge(c)) : S.ans[`${c.id}-miss`] ? [{ q: `${r}に有利な事実を選ぶ`, mine: S.ans[`${c.id}-miss`], right: c.facts.filter((f) => f.side === r).map((f) => f.t).join("／") }] : [];
    if (S.ans[`${c.id}-g`] && S.ans[`${c.id}-g`] !== c.ground.a[0]) items.push({ q: c.ground.q, mine: S.ans[`${c.id}-g`], right: c.ground.a[0] });
    return [
      { title: `模擬裁判：${c.title}`, score: `役：${r}。${r === "裁判官" ? "聞きたいこと" : "言い分"}：${S.text[`${c.id}-say`] || "（書いていない）"}`, items, ask: "", text: "" },
      ...(judged(S, c) ? [{ title: `判決文：${c.title}`, score: c.points.map((q, i) => `${q.q}：${S.ans[`${c.id}-p${i}`]}`).join("\n"), items: [], ask: "いちばん大事だと思った事実と、判断のわけ", text: S.text[`${c.id}-why`] ?? "" }] : []),
    ];
  });
}
