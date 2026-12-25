import { HAT, townMap } from "./art.ts";
import { face, openMission } from "./desk.ts";
import { h, RAW, rich } from "./dom.ts";
import { m1 } from "./missions/m1.ts";
import { m2 } from "./missions/m2.ts";
import { m3 } from "./missions/m3.ts";
import { m4 } from "./missions/m4.ts";
import { m5 } from "./missions/m5.ts";
import { m6 } from "./missions/m6.ts";
import { hasPractice, openPractice } from "./practice.ts";
import { withSheet } from "../../shared/grade.ts";
import { openRecord, type Part } from "../../shared/record.ts";
import { arrived, mount } from "../../shared/save.ts";
import { fromCode, logs, save, sheet, source, state, type Log, type Stars } from "./save.ts";
import type { Mission } from "./types.ts";

const ALL: Mission[] = [m1, m2, m3, m4, m5, m6];
const app = document.querySelector<HTMLElement>("#app")!;
const svg = (cls: string, code: string): HTMLElement => { const e = h("div", { class: cls }); e.innerHTML = code; return e; };
const put = (...e: HTMLElement[]): void => { app.replaceChildren(...e); scrollTo(0, 0); };
const starRow = (s: Stars | null): HTMLElement => h("span", { class: "stars", "aria-label": s ? `星${s.filter(Boolean).length}つ` : "まだ" }, ...[0, 1, 2].map((i) => h("i", { class: s?.[i] ? "on" : "" }, "★")));
const marks = (s: Stars | null): string => [0, 1, 2].map((i) => (s?.[i] ? "★" : "☆")).join("");
const count = (l: (Stars | null)[]): number => l.reduce((n, d) => n + (d?.filter(Boolean).length ?? 0), 0);
const finished = (): boolean => state.done.every(Boolean);

/** セーブのお知らせとボタン。表紙と事務所の、今出ているほうに置く */
const bar = h("div", { class: "sv-bar" }), note = h("div", { class: "notice" });
mount(source(), bar, (n) => note.append(n));

function title(): void {
  const name = h("input", { id: "name", maxlength: "10", placeholder: "例 みずの", ...RAW, onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) start(); } });
  name.value = state.name === "新人" ? "" : state.name;
  const code = h("input", { id: "code", maxlength: "10", placeholder: "例 ABC-2345", ...RAW, onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) start(); } });
  const err = h("p", { class: "err", "aria-live": "polite" });
  const start = (): void => {
    if (code.value.trim()) {
      const d = fromCode(code.value);
      if (!d) { err.textContent = "再開コードが読めません。文字を確かめてください。"; code.focus(); return; }
      Object.assign(state, d);
    }
    state.name = name.value.trim() || "新人";
    save();
    hub();
  };
  put(h("div", { class: "title" }, svg("sea", townMap(Array(6).fill(false))),
    h("div", { class: "sign" }, svg("hat", HAT), h("h1", {}, "ホワイトハッカー"), h("p", { class: "sub" }, "港町ミナト市、6つの依頼"),
      h("label", { for: "name" }, "あなたの名前"), name,
      h("button", { class: "go", onclick: start }, state.done.some(Boolean) ? "つづきから始める" : "事務所に入る"),
      note, bar, h("details", {}, h("summary", {}, "前に書いた再開コードを使う"), h("label", { for: "code" }, "再開コード"), code), err)));
}

function hub(): void {
  const next = state.done.findIndex((d) => !d);
  const map = svg("map", townMap(state.done.map(Boolean)));
  map.querySelectorAll<SVGGElement>(".bld").forEach((g, i) => {
    if (i === next) g.classList.add("call");
    g.addEventListener("click", () => contract(ALL[i]!));
  });
  const words = ALL.filter((_, i) => state.done[i]).flatMap((m) => m.words);
  put(h("div", { class: "hub" },
    h("header", { class: "hubtop" }, svg("hat", HAT), h("h1", {}, "しろぼうし セキュリティ事務所"), h("p", {}, `調査員 ${state.name}`)),
    bar, note, map,
    h("p", { class: "lead" }, next < 0 ? "すべての依頼が終わりました。街の明かりは、今夜も消えていません。" : next === 0 ? "依頼が6つ届いています。1から順に進めると、話がつながります。" : `次は「${ALL[next]!.client}」からの依頼です。`),
    finished() ? h("button", { class: "go wide", onclick: ending }, "認定証を受け取る") : null,
    h("div", { class: "cards" }, ...ALL.map((m, i) => h("button", { class: "card" + (i === next ? " next" : "") + (state.done[i] ? " done" : ""), onclick: () => contract(m) },
      face(m.who), h("span", { class: "no" }, `依頼${m.no}`), h("b", {}, m.name), h("span", {}, m.client), h("small", {}, `約${m.minutes}分`), starRow(state.done[i]!), state.done[i] ? h("span", { class: "once" }, `初めて解いたとき ${marks(state.first[i]!)}`) : null))),
    logs.some(Boolean) ? h("button", { class: "rec hubrec", onclick: () => record() }, "記録を見る・提出する") : null,
    h("div", { class: "foot" },
      words.length ? h("section", { class: "words" }, h("h2", {}, `用語ノート（${words.length}）`), wordList(words)) : null)));
}
const wordList = (w: [string, string][]): HTMLElement => h("dl", {}, ...w.flatMap(([a, b]) => { const d = h("dd"); d.append(rich(b)); return [h("dt", {}, a), d]; }));

function contract(m: Mission): void {
  const start = (): void => openMission(m, app, hub, (s, log) => debrief(m, s, log));
  const go = h("button", { class: "go", onclick: () => { if (hasPractice(m.no) && !state.done[m.no - 1]) openPractice(m.no, app, start); else start(); } }, "サインして引き受ける");
  put(h("div", { class: "brief" }, h("article", { class: "paper" },
    h("p", { class: "no" }, `依頼書 ${m.no}`), h("h1", {}, m.name),
    h("div", { class: "from" }, face(m.who), h("div", {}, h("b", {}, m.client), h("p", {}, `「${m.request}」`))),
    h("div", { class: "scope" },
      h("section", { class: "may" }, h("h2", {}, "してよいこと"), h("ul", {}, ...m.may.map((t) => h("li", {}, t)))),
      h("section", { class: "not" }, h("h2", {}, "してはいけないこと"), h("ul", {}, ...m.mayNot.map((t) => h("li", {}, t))))),
    h("p", { class: "law" }, "調べてよいのは、頼まれた範囲だけ。許可なく人のコンピュータに入ることは、不正アクセス禁止法で禁じられています（3年以下の拘禁刑、または100万円以下の罰金）。"),
    h("div", { class: "signrow" }, h("p", { class: "signature" }, h("small", {}, "調査員"), state.name), go, h("button", { class: "plain", onclick: hub }, "街へもどる")))));
  go.focus({ preventScroll: true });
}

/** 提出用の記録を開く。書いたふり返りは logs にもどす */
function record(after?: () => void): void {
  const nos = logs.flatMap((l, i) => (l ? [i] : []));
  const parts: Part[] = nos.map((i) => {
    const l = logs[i]!, m = ALL[i]!, s = state.first[i] ?? l.stars, star = (x: Stars): string => `見つける ${x[0] ? "★" : "☆"}　直す ${x[1] ? "★" : "☆"}　報告する ${x[2] ? "★" : "☆"}`;
    return { title: `依頼${m.no} ${m.name}`, score: `初めて解いたとき：${star(s)}${l.replay ? `　／　記録に残した回：${star(l.stars)}` : ""}　（使ったヒント ${l.hints}回）`, items: l.items, ask: m.ask, text: l.text };
  });
  openRecord("ホワイトハッカー", state.name === "新人" ? "" : state.name, withSheet(parts, { facts: `${ALL.length}つの依頼のうち、${state.done.filter(Boolean).length}つを解いた`, memo: sheet, save }), () => { nos.forEach((i, k) => { logs[i]!.text = parts[k]!.text; }); save(); after?.(); });
}

function debrief(m: Mission, s: Stars, got: Pick<Log, "hints" | "items">): void {
  const old = state.done[m.no - 1], log = (logs[m.no - 1] ??= { ...got, replay: !!old, stars: [...s], text: "" });
  const first = (state.first[m.no - 1] ??= [...s]);
  const why = h("textarea", { id: "why", maxlength: "300", oninput: () => { log.text = why.value; save(); } });
  why.value = log.text;
  state.done[m.no - 1] = old ? (s.map((v, i) => v || old[i]) as Stars) : s;
  save();
  const end = m.open({ done() {}, say() {}, fix: null }).end;
  const last = finished();
  const real = h("p"); real.append(rich(m.real));
  put(h("div", { class: "brief after" }, h("article", { class: "paper" },
    h("p", { class: "no" }, `依頼${m.no} 完了`), h("h1", {}, m.name),
    h("ul", { class: "marks" }, ...([["見つける", "ヒントは2回まで", "ヒントを活用"], ["直す", "1回目で成功", "ためしながら成功"], ["報告する", "書き直しなし", "書き直して完成"]] as const).map(([t, a, b], i) => h("li", { class: s[i] ? "on" : "" }, h("i", {}, "★"), h("b", {}, t), h("span", {}, s[i] ? a : b)))),
    old ? h("p", { class: "first" }, "初めて解いたとき ", h("b", {}, marks(first)), "　いちばんよいとき ", h("b", {}, marks(state.done[m.no - 1]!))) : null,
    ...end.map(([who, t]) => { const p = h("p"); p.append(rich(t)); return h("div", { class: "msg" }, face(who), h("div", {}, h("b", {}, who), p)); }),
    h("section", {}, h("h2", {}, "今回の用語"), wordList(m.words)),
    h("section", { class: "real" }, h("h2", {}, "本当の世界では"), real),
    h("section", { class: "think" }, h("h2", {}, "ふり返り"), h("label", { for: "why" }, m.ask), why, h("button", { class: "rec", onclick: () => record(() => { why.value = log.text; }) }, "記録を見る・提出する")),
    h("div", { class: "signrow" }, h("p", { class: "signature" }, h("small", {}, "調査員"), state.name), h("button", { class: "go", onclick: last ? ending : hub }, last ? "事務所へもどる" : "街へもどる")))));
}

function ending(): void {
  put(h("div", { class: "brief final" }, svg("sea", townMap(Array(6).fill(true))), h("article", { class: "paper" }, svg("hat", HAT),
    h("p", { class: "no" }, "しろぼうし セキュリティ事務所"), h("h1", {}, "認定証"), h("p", { class: "holder" }, `${state.name} 殿`),
    h("p", {}, "あなたは6つの依頼をやりとげ、ミナト市の人々のくらしを守りました。ここに、ホワイトハッカーとして認めます。"), h("p", { class: "total" }, `★ ${count(state.done)} / 18`), h("p", { class: "first" }, "初めて解いたときの星は ", h("b", {}, `${count(state.first)} / 18`)),
    h("ol", { class: "oath" }, h("li", {}, "許可をもらった場所だけを調べる"), h("li", {}, "見えた秘密は、使わず、集めず、話さない"), h("li", {}, "こわすより、直して知らせる")),
    h("section", { class: "real" }, h("h2", {}, "本当に目指したくなったら"), h("p", {}, "本物のサイトで弱点に気づいたら、試し続けずに、運営者かIPA（情報処理推進機構）の届出窓口に知らせます。腕をみがくなら、練習用に作られた問題で競うCTFという大会があります。国家資格には「情報処理安全確保支援士」があります。")),
    h("div", { class: "signrow" }, h("button", { class: "go", onclick: hub }, "街へもどる")))));
}
if (arrived && state.name) hub(); else title();
