import { shimau } from "../../pc-adventure/src/chars.ts";
import { h, save } from "../../shared/lab/lab.ts";
import { confetti, guide, icon } from "../../shared/lab/stage.ts";
import { ACT, DUST, SCENE, SHINE } from "./art.ts";
import { type Act, COLS, type Col, type Issue, ISSUES, live, mean, median, num, type NumCol, nums, ROWS, type Row, show, table, WAYS } from "./data.ts";
import { log, note } from "./log.ts";

const col = (c: Col): (typeof COLS)[number] => COLS.find((x) => x.id === c)!;
/** 行の重複は、2行のどちらを選んでもよい */
const issueAt = (row: number, c: Col): Issue | undefined => (c === "no" && ROWS[row].no === "23" ? ISSUES.find((i) => i.kind === "重複") : ISSUES.find((i) => i.row === row && i.col === c));
const csv = (rows: Row[]): Blob => new Blob(["\ufeff" + [COLS.map((c) => c.name + (c.unit && `（${c.unit}）`)), ...rows.map((r) => COLS.map((c) => r[c.id]))].map((l) => l.join(",")).join("\r\n") + "\r\n"], { type: "text/csv" });
const ACTS: [Act, string][] = [["fix", "正しい値に直す"], ["blank", "欠損値として空ける"], ["keep", "このまま残す"], ["drop", "この行を消す"]];
const NAME = Object.fromEntries(ACTS) as Record<Act, string>;

/** ちがう直し方を選んだときの説明 */
function wrong(i: Issue, act: Act): string {
  if (i.act === "drop") return "2つの行を見比べてみましょう。同じ人の回答が、もう1つあります。";
  if (act === "drop") return "行ごと消すと、この人のほかの正しい回答までなくなります。";
  if (i.act === "blank") return act === "fix" ? "正しい値を確かめられません。想像で数を作ると、うその記録になります。" : "このまま計算に入れると、平均などが大きくずれます。本当の値と言えるか、考えましょう。";
  if (i.act === "keep") return act === "blank" ? "本人に確かめた、本当の値です。消すと、大事な記録がなくなります。" : "本人に確かめた値です。直す必要があるでしょうか。";
  return act === "blank" ? "もとの値が分かっています。空けてしまうのは、もったいない。" : i.col === "way" ? "このままだと、同じ通学方法なのに別々に数えられます。" : "このままだと、計算に使えないか、けたのちがう数として計算されます。";
}

function strip(v: number[], c: NumCol): HTMLElement {
  const lo = Math.min(0, ...v), hi = Math.max(...v) * 1.04, W = 420, x = (n: number): number => 14 + (n - lo) / (hi - lo) * (W - 28), pile = new Map<number, number>();
  for (const n of v) { const k = Math.round(x(n) / 9); pile.set(k, (pile.get(k) ?? 0) + 1); }
  const step = Math.min(9, 82 / Math.max(...pile.values())); pile.clear();
  const dots = [...v].sort((a, b) => a - b).map((n) => { const k = Math.round(x(n) / 9), t = pile.get(k) ?? 0; pile.set(k, t + 1); return `<circle cx="${k * 9}" cy="${84 - t * step}" r="4.2" fill="#2e8a57"/>`; }).join("");
  const m = x(mean(v)), box = h("div", { class: "strip" });
  const text = m < 70 ? "start" : m > W - 70 ? "end" : "middle";
  box.innerHTML = `<svg viewBox="0 -24 ${W} 134" role="img" aria-label="${col(c).name}の散らばり。${show(Math.min(...v))}から${show(Math.max(...v))}まで"><path d="M6 91 H${W - 6}" stroke="#3a2b3c" stroke-width="2"/>${dots}<path d="M${m} -4 V91" stroke="#d8483b" stroke-width="3"/><text x="${m}" y="-9" text-anchor="${text}" fill="#b9352b" font-weight="800" font-size="15">平均 ${show(mean(v))}</text><text x="14" y="108" font-size="14">${show(lo)}</text><text x="${W - 14}" y="108" font-size="14" text-anchor="end">${show(Math.max(...v))}</text></svg>`;
  return box;
}

export function cleanLab(toHist: () => void): HTMLElement {
  const g = guide(SCENE, shimau, "シマウ館長", "データの大そうじ", "……1年生32人のアンケートです。よごれと、気になる値が、20か所。気になる所を、押してください。");
  const dust = h("div", { class: "dust" }), body = h("tbody"), side = h("div", { class: "side" }), stats = h("div", { class: "panel stats" });
  let sort: { c: Col; up: boolean } | null = null, sel: { row: number; col: Col } | null = null, view: NumCol = "sleep", hinted: Issue | null = null;

  const heads = COLS.map((c) => h("button", { onclick: () => { sort = sort?.c !== c.id ? { c: c.id, up: true } : sort.up ? { c: c.id, up: false } : null; if (c.id !== "no" && c.id !== "way") view = c.id; drawTable(); drawStats(); } }));
  const ths = COLS.map((_, i) => h("th", { scope: "col" }, heads[i]));
  function drawTable(): void {
    COLS.forEach((c, i) => {
      const s = sort?.c === c.id ? (sort.up ? "ascending" : "descending") : "none";
      ths[i].setAttribute("aria-sort", s);
      heads[i].replaceChildren(c.name, h("small", {}, c.unit && `（${c.unit}）`), h("i", { "aria-hidden": "true" }, s === "none" ? "↕" : s === "ascending" ? "▲" : "▼"));
      heads[i].classList.toggle("look", hinted?.col === c.id);
    });
    const ids = table.rows.map((_, i) => i).filter((i) => !table.gone.has(i));
    if (sort) {
      const { c, up } = sort, d = up ? 1 : -1;
      ids.sort((a, b) => { const x = table.rows[a][c], y = table.rows[b][c], p = num(x), q = num(y); return p !== null && q !== null ? (p - q) * d : p !== null ? -1 : q !== null ? 1 : x === y ? 0 : !x ? 1 : !y ? -1 : x < y ? -d : d; });
    }
    body.replaceChildren(...ids.map((r) => h("tr", {}, ...COLS.map((c) => {
      const v = table.rows[r][c.id], i = issueAt(r, c.id), done = !!i && table.done.has(i), on = sel?.row === r && sel.col === c.id;
      return h("td", { class: `${done ? "done" : ""}${c.id === "way" ? "" : " n"}` }, h("button", { "data-cell": `${r}-${c.id}`, "aria-pressed": String(on), "aria-label": `${table.rows[r].no}番の${c.name} ${v || "空らん"}${done ? " 確認ずみ" : ""}`, onclick: () => { sel = { row: r, col: c.id }; drawTable(); drawSide(); body.querySelector<HTMLElement>(`[data-cell="${r}-${c.id}"]`)?.focus({ preventScroll: true }); } }, v || h("span", { class: "none" }, done ? "欠損" : "　")));
    }))));
  }
  function drawDust(): void {
    const n = table.done.size;
    dust.replaceChildren(h("div", { class: "motes", "aria-hidden": "true" }, ...ISSUES.map((_, i) => icon(i < n ? SHINE : DUST))), h("b", {}, n < ISSUES.length ? `残り ${ISSUES.length - n}か所` : "ぴかぴか！"));
  }
  function drawStats(): void {
    const now = nums(live(), view), old = nums(ROWS, view), all = live().length;
    const line = (name: string, f: (v: number[]) => string): HTMLElement => h("tr", {}, h("th", { scope: "row" }, name), h("td", {}, f(old)), h("td", {}, h("b", {}, f(now))));
    stats.replaceChildren(h("h3", { class: "first" }, `${col(view).name}（${col(view).unit}）を計算すると`),
      h("div", { class: "row small", role: "group", "aria-label": "計算する列" }, ...(["commute", "sleep", "phone"] as NumCol[]).map((c) => h("button", { class: "btn", "aria-pressed": String(c === view), onclick: () => { view = c; drawStats(); } }, col(c).name))),
      strip(now, view),
      h("table", {}, h("thead", {}, h("tr", {}, h("th", {}), h("th", { scope: "col" }, "はじめ"), h("th", { scope: "col" }, "いま"))), h("tbody", {}, line("計算に使えた数", (v) => `${v.length}個`), line("平均", (v) => show(mean(v))), line("中央値", (v) => show(median(v))), line("最小〜最大", (v) => `${show(Math.min(...v))}〜${show(Math.max(...v))}`))),
      h("p", { class: "sub" }, `いまの表は${all}行。半角の数字で入っている値だけを計算しています。`));
  }
  const refresh = (): void => { drawTable(); drawDust(); drawStats(); };

  function finish(): void {
    const old = nums(ROWS, "sleep"), now = nums(live(), "sleep");
    side.replaceChildren(h("div", { class: "panel" }, note(true, "大そうじ、完了！", `睡眠時間の平均は、${show(mean(old))}時間から${show(mean(now))}時間に変わりました。中央値は、${show(median(old))}時間のまま変わりません。平均は、大きく外れた値に引っぱられやすいのです。`),
      h("div", { class: "row" }, h("button", { class: "btn main", onclick: toHist }, "ヒストグラムにする"))));
    g.say("……すばらしい。これなら、安心して、しまえます。", "proud"); confetti();
  }

  function drawSide(focus = true): void {
    if (!sel) { side.replaceChildren(rules()); return; }
    const { row, col: c } = sel, r = table.rows[row], v = r[c], i = issueAt(row, c), out = h("div", { "aria-live": "polite" });
    const box = h("div", { class: "panel exam", tabindex: "-1", role: "group", "aria-label": "選んだ値" });
    const close = h("button", { class: "close", "aria-label": "閉じる", onclick: () => { const id = `${row}-${c}`; sel = null; drawTable(); drawSide(); body.querySelector<HTMLElement>(`[data-cell="${id}"]`)?.focus({ preventScroll: true }); } }, "×");
    box.append(close, h("div", { class: "value" }, h("small", {}, `${r.no}番の${col(c).name}`), h("b", { class: v ? "" : "none" }, v || "空らん")), h("p", { class: "sub" }, `調査のきまり：${col(c).rule}`));
    if (!i || table.done.has(i)) {
      box.append(i ? note(true, i.kind, i.why) : h("div", { class: "say" }, h("p", {}, c === "no" ? "同じ番号は、ほかにありません。" : "きまりどおりの書き方で、ほかの人の値ともなじんでいます。このままで大丈夫です。")));
    } else {
      const input = c === "way" ? h("select", { class: "field", id: "value" }, h("option", { value: "" }, "選ぶ"), ...WAYS.map((w) => h("option", {}, w))) : h("input", { class: "field", id: "value", inputmode: "decimal", autocomplete: "off" });
      const form = h("div", { class: "row fixbox", hidden: true }, h("label", { for: "value" }, "正しい値"), input, col(c).unit, h("button", { class: "btn main", onclick: () => decide("fix", input.value.normalize("NFKC").trim()) }, "直す"));
      input.addEventListener("keydown", (e) => { const k = e as KeyboardEvent; if (k.key === "Enter" && !k.isComposing) decide("fix", input.value.normalize("NFKC").trim()); });
      const decide = (act: Act, value = ""): void => {
        if (act === "fix" && i.act === "fix") {
          if (!value) { out.replaceChildren(h("p", { class: "sub" }, "正しい値を入れてから、「直す」を押してください。")); return; }
          if (c !== "way" && num(value) === null) { out.replaceChildren(note(false, "数字だけを入れます", "単位や文字はつけません。")); return; }
        }
        const good = act === i.act && (act !== "fix" || (c === "way" ? value === i.value : Number(value) === Number(i.value)));
        const mine = act === "fix" && value ? `${value} に直す` : NAME[act];
        log.clean.add(`${r.no}番の${col(c).name}「${v || "空らん"}」（${i.kind}）`, mine, i.act === "fix" ? `${i.value} に直す` : NAME[i.act], good);
        if (!good) {
          out.replaceChildren(note(false, "もう一度考えよう", act === "fix" && i.act === "fix" ? `用紙の値と、きまりの単位「${col(c).unit || "選択肢"}」を見比べましょう。` : wrong(i, act)));
          g.say("……お待ちを。わけを、いっしょに、考えましょう。", "think"); return;
        }
        table.done.add(i); if (hinted === i) hinted = null;
        if (act === "fix") r[c] = i.value!; else if (act === "blank") r[c] = ""; else if (act === "drop") { table.gone.add(row); sel = null; }
        if (c !== "no" && c !== "way") view = c;
        refresh();
        if (table.done.size === ISSUES.length) { sel = null; drawTable(); finish(); side.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }); side.scrollIntoView({ block: "nearest" }); return; }
        g.say(`……けっこうです。残りは、${ISSUES.length - table.done.size}か所。`, "happy");
        box.replaceChildren(close, note(true, `${i.kind}：${NAME[i.act]}`, i.why)); box.focus({ preventScroll: true });
      };
      box.append(h("div", { class: "evidence" }, h("b", {}, "確かめたこと"), h("p", {}, i.paper)), h("h3", {}, "どうする？"),
        h("div", { class: "acts" }, ...ACTS.filter(([a]) => v || a !== "keep").map(([a, t]) => h("button", { class: "btn", onclick: () => { form.hidden = a !== "fix"; out.replaceChildren(); if (a === "fix" && i.act === "fix") input.focus(); else if (a === "fix") { form.hidden = true; decide(a); } else decide(a); } }, icon(ACT[a]), t))), form, out);
    }
    side.replaceChildren(box);
    if (focus && !matchMedia("(max-width:900px)").matches) box.scrollIntoView({ block: "nearest" });
  }
  const WORDS: [string, string][] = [["欠損値", "記録がなく、抜けている値"], ["外れ値", "ほかの値から大きく離れた値"], ["異常値", "外れ値のうち、入力ミスなど、おかしい原因が分かる値"], ["表記ゆれ", "同じ意味なのに、書き方がちがうこと"], ["データクレンジング", "使える形に、データを整えること"]];
  const rules = (): HTMLElement => h("div", { class: "panel" }, h("h3", { class: "first" }, "さがすこつ"), h("ul", { class: "plain" }, h("li", {}, "列の名前を押すと、小さい順、大きい順に並びます。はしの値に注目。"), h("li", {}, "文字の入った値と空らんは、並べかえると下に集まります。"), h("li", {}, "同じ番号が2回出ていないかも見ましょう。")), h("h3", {}, "出てくる言葉"), h("dl", {}, ...WORDS.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])));

  function hint(): void {
    const left = ISSUES.filter((i) => !table.done.has(i));
    if (!left.length) return;
    if (hinted && left.includes(hinted)) { const no = ROWS[hinted.row].no; g.say(`……${no}番の「${col(hinted.col).name}」を、ごらんください。`, "surprise"); body.querySelector(`[data-cell="${hinted.row}-${hinted.col}"]`)?.scrollIntoView({ block: "center" }); return; }
    hinted = left[0];
    const how = hinted.col === "no" ? "同じ番号が、2回出ていないか" : hinted.col === "way" ? "書き方の、ちがうものがないか" : "並べかえて、はしの値と、いちばん下を";
    g.say(`……「${col(hinted.col).name}」の列を、見てください。${how}。もう一度押すと、番号も教えます。`, "think");
    drawTable();
  }
  refresh(); side.append(rules());
  return h("div", {}, g.el,
    h("div", { class: "work" },
      h("div", { class: "panel sheet" }, dust, h("div", { class: "row small" }, h("button", { class: "btn", onclick: hint }, "ヒント"), h("button", { class: "btn", onclick: () => save("アンケート_はじめ.csv", csv(ROWS)) }, "はじめの表を保存"), h("button", { class: "btn", onclick: () => save("アンケート_整理後.csv", csv(live())) }, "いまの表を保存")),
        h("div", { class: "grid", tabindex: "0", role: "region", "aria-label": "アンケートの表" }, h("table", {}, h("thead", {}, h("tr", {}, ...ths)), body)), h("p", { class: "sub" }, "名前も答えも、すべて架空です。保存したCSVは、表計算ソフトで開けます。")),
      h("div", { class: "right" }, side, stats)));
}
