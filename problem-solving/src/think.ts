/** 手順1〜4：問題を見つける、ブレインストーミング、KJ法、ロジックツリー */
import { h, shuffle } from "../../shared/lab/lab.ts";

import { BRANCHES, GOALS, GROUP_HINTS, NAME, PARTS, RULES, SAMPLE_GROUPS, TALKS, VOICES } from "./data.ts";
import { hall } from "./hall.ts";
import { run } from "./sim.ts";
import { finish, isDone, keep, S, undo } from "./state.ts";
import { card, page, panel, putHere, say, speech, term } from "./ui.ts";

type Go = () => HTMLElement;
const base = run([]);
export const notes = (): { id: string; text: string; own: boolean }[] => [...TALKS.slice(0, S.turn).filter((t) => t.note).map((t) => ({ id: t.id, text: t.note!, own: false })), ...S.own.map((text, i) => ({ id: `own${i}`, text, own: true }))];

// ---- 1
const p1 = page("1 問題を見つける", "昼休みの売店に、長い列ができるらしい。まずは、何が起きているのかを見てみよう。");
let playing = false;
export function find(next: Go): HTMLElement {
  const again = (): void => { find(next); };
  const watch = (): void => { playing = true; again(); };
  const lunch = panel("昼休みの売店", h("p", { class: "sub" }, "12時40分に昼休みが始まり、90人が買いに来ます。1人にかかる時間は、平均24秒です。"),
    hall(base, playing, () => { playing = false; S.watched = true; keep(); again(); }),
    !playing && h("div", { class: "row" }, h("button", { class: `btn${S.watched ? "" : " main"}`, id: "watch", onclick: watch }, S.watched ? "もう一度見る" : "昼休みを始める")));
  if (!S.watched) { p1.put(lunch); return p1.box; }
  const sorted = VOICES.every((v) => S.voices[v.id] === v.fact);
  const goal = GOALS.find((g) => g.id === S.goal);
  if (!playing) p1.say(isDone("find") ? "問題がはっきりしたね。次は、なぜおそくなるのか、みんなで意見を出そう！" : sorted ? "事実がそろったね。では、目標を決めよう。あとで「できた」と確かめられる目標はどれかな。" : "最後の人が買えたのは13時16分だって！ みんなの話も聞いてみよう。事実と意見が混ざっているよ。", isDone("find") ? "proud" : sorted ? "think" : "surprise");
  p1.put(lunch,
    !playing && panel("聞きこみ：事実か、意見か", h("p", {}, "確かめられることが「事実」、人によって変わる考えが「意見」です。問題は、事実をもとに考えます。"),
      h("div", { class: "voices" }, ...VOICES.map((v) => {
        const a = S.voices[v.id];
        const choose = (fact: boolean): void => { if (fact !== v.fact) S.miss[`v-${v.id}`] ??= fact ? "事実" : "意見"; S.voices[v.id] = fact; keep(); again(); };
        return speech(v.who, v.text, h("div", { class: "row two", role: "group", "aria-label": `${NAME[v.who]}の話` }, ...[true, false].map((f) => h("button", { class: "btn", id: `${v.id}-${f}`, "aria-pressed": String(a === f), onclick: () => choose(f) }, f ? "事実" : "意見"))),
          a !== undefined && h("p", { class: `mark ${a === v.fact ? "good" : "bad"}`, role: "status" }, a === v.fact ? `そのとおり。${v.why}` : `もう一度考えよう。${v.fact ? "本当かどうかを、確かめる方法はあるかな。" : "ほかの人も、必ず同じことを言うかな。"}`));
      }))),
    !playing && sorted && panel("目標を決める", h("p", {}, "この問題が解決したと言えるのは、どうなったときですか。"),
      h("div", { class: "choices" }, ...GOALS.map((g) => h("button", { class: "btn", id: `goal-${g.id}`, "aria-pressed": String(S.goal === g.id), onclick: () => {
        if (!g.ok) S.miss.goal ??= g.text;
        S.goal = g.id; if (g.ok) finish("find"); keep(); again();
      } }, g.text))),
      goal && say(goal.ok, goal.ok ? "よい目標！" : "おしい", goal.why),
      goal?.ok && h("div", { class: "gap", role: "img", "aria-label": "理想は13時まで、現実は13時16分。その差の16分が問題" }, h("div", { class: "want" }, h("span", {}, "理想"), h("b", {}, "13:00"), "までに全員"), h("div", { class: "diff" }, h("span", {}, "差＝問題"), h("b", {}, "16分")), h("div", { class: "real" }, h("span", {}, "現実"), h("b", {}, "13:16"), "に全員")),
      goal?.ok && term("問題とは", "理想（こうなってほしい姿）と、現実（今の姿）の差のこと。差を数字で表すと、解決したかどうかを確かめられる。"),
      isDone("find") && h("button", { class: "btn main", id: "next", onclick: next }, "次へ：意見を出す")));
  return p1.box;
}

// ---- 2
const p2 = page("2 ブレインストーミング", "お題は「列が長くなるのは、なぜ？」。4つのルールを守って、思いついたことをどんどん出そう！");
let stopping = false, reply: [boolean, string, string] | null = null;
export function storm(next: Go): HTMLElement {
  const again = (): void => { storm(next); };
  const t = TALKS[S.turn], enough = S.own.length >= 2;
  const go = (): void => { S.turn++; stopping = false; if (S.turn >= TALKS.length && enough) finish("storm"); keep(); };
  const write = (): void => {
    if (t.breaks === undefined) { go(); reply = null; } else { S.miss[`x-${t.id}`] ??= "付せんに書いた"; reply = [false, "ちょっと待って", "これは列が長くなる原因の意見かな？ 4つのルールと見比べてみよう。"]; }
    again();
  };
  const halt = (): void => {
    if (t.breaks === undefined) reply = [false, "ルールは守られているよ", "思いつきでも、変わった意見でも大歓迎。付せんに書いておこう。"]; else { stopping = true; reply = null; }
    again();
  };
  const input = h("input", { class: "field", id: "own", maxlength: 24, autocomplete: "off", placeholder: "例 小銭をさがす人が多い" });
  const add = (e: Event): void => { e.preventDefault(); const v = input.value.trim(); if (!v || S.own.length >= 6) return; if (isDone("group")) undo("group"); S.own.push(v); S.grouped = false; if (S.turn >= TALKS.length && enough1()) finish("storm"); keep(); again(); document.getElementById("own")?.focus(); };
  const enough1 = (): boolean => S.own.length >= 2;
  if (isDone("storm")) p2.say("こんなに集まった！ 次は、似ている意見をまとめて整理しよう。", "proud");
  else if (!t) p2.say(`みんなの意見は出そろったよ。あなたの意見も、あと${2 - S.own.length}つ聞かせて！`);
  p2.put(
    h("section", { class: "panel meeting" },
      h("ol", { class: "rules", "aria-label": "ブレインストーミングのルール" }, ...RULES.map((r, i) => h("li", {}, stopping
        ? h("button", { class: "btn", id: `rule-${i}`, onclick: () => {
          if (i === t.breaks) { reply = [true, `ルール${i + 1}「${r}」を守ろう`, t.why]; go(); } else { S.miss[`x-${t.id}`] ??= RULES[i]; reply = [false, "べつのルールみたい", "どんな言い方が、次の意見を出にくくしているかな。"]; }
          again();
        } }, r) : r))),
      reply && say(...reply),
      t && speech(t.who, t.text, stopping ? h("p", { class: "mark" }, "上の4つのうち、どのルールが守られていない？") : h("div", { class: "row two" }, h("button", { class: "btn main", id: "write", onclick: write }, "付せんに書く"), h("button", { class: "btn", id: "halt", onclick: halt }, "ルール違反を止める"))),
      h("form", { class: "own", onsubmit: add }, h("label", { for: "own" }, "あなたの意見（2つ以上）"), h("div", { class: "row" }, input, h("button", { class: "btn" }, "付せんを足す")))),
    h("section", { class: "board", "aria-label": "付せんのボード" }, h("h2", {}, `付せん ${notes().length}まい`), h("ul", { class: "pile" }, ...notes().map((n) => h("li", { class: `note${n.own ? " own" : ""}` }, n.text)))),
    isDone("storm") && panel("ここまでの手順", term("ブレインストーミング", "批判をせずに、数多くの意見を出し合う方法。4つのルールがあると、だれでも話しやすくなる。"), h("button", { class: "btn main", id: "next", onclick: next }, "次へ：似た意見をまとめる")));
  return p2.box;
}

// ---- 3
const p3 = page("3 KJ法でまとめる", "似ている付せんを同じ箱に集めて、箱に名前をつけよう。引っぱって動かすか、付せんを押してから箱を選んでね。");
let ask = "";
export function group(next: Go): HTMLElement {
  const again = (): void => { group(next); };
  const all = notes(), used = new Set(S.groups.flatMap((g) => g.ids)), loose = all.filter((n) => !used.has(n.id));
  const changed = (): void => { S.grouped = false; ask = ""; keep(); again(); };
  const drop = (id: string, bin: string): void => { S.groups.forEach((g) => { g.ids = g.ids.filter((x) => x !== id); }); if (bin !== "loose") S.groups[Number(bin)].ids.push(id); changed(); };
  const chip = (id: string): HTMLElement | undefined => { const n = all.find((x) => x.id === id); return n && card(n.id, n.text, n.own, drop, again); };
  const check = (): void => {
    const g = S.groups.filter((x) => x.ids.length), blank = g.find((x) => !x.name.trim());
    ask = loose.length ? `まだ${loose.length}まい残っているよ。どれとも似ていない付せんは、1まいだけの箱にしてもいいよ。` : g.length < 2 ? "全部が1つの箱に入っているよ。ちがいを見つけて、2つ以上に分けてみよう。" : blank ? "名前のない箱があるよ。中の付せんに共通することを、短い言葉にしてみよう。" : g.some((x) => x.ids.length > 6) ? "6まいより多い箱があるよ。もう少し細かく分けられないかな。" : "";
    if (!ask) { S.grouped = true; finish("group"); }
    keep(); again();
  };
  p3.say(ask || (S.grouped ? "きれいに整理できたね。ばらばらの意見から、3つか4つの大きな原因が見えてきたよ。" : loose.length ? "似ている付せんを同じ箱に集めて、箱に名前をつけよう。引っぱって動かすか、付せんを押してから箱を選んでね。" : "全部入ったね。箱に名前をつけたら、下のボタンを押そう。"), ask ? "think" : S.grouped ? "proud" : "happy");
  p3.put(
    h("section", { class: `board${loose.length ? "" : " empty"}`, "data-bin": "loose", "aria-label": "まだ分けていない付せん" }, h("h2", {}, loose.length ? `まだ分けていない付せん ${loose.length}まい` : "全部、箱に入りました"), h("div", { class: "pile" }, ...loose.map((n) => chip(n.id)))),
    h("div", { class: "bins" }, ...S.groups.map((g, i) => h("section", { class: `bin c${i % 4}`, "data-bin": String(i), "aria-label": `箱${i + 1}` },
      h("input", { class: "field", id: `name-${i}`, maxlength: 16, "aria-label": `箱${i + 1}の名前`, placeholder: "箱の名前", list: "hints", autocomplete: "off", value: g.name, oninput: (e: Event) => { g.name = (e.target as HTMLInputElement).value; S.grouped = false; keep(); } }),
      h("div", { class: "pile" }, ...g.ids.map(chip)), putHere(String(i), `箱${i + 1}`, drop)))),
    h("datalist", { id: "hints" }, ...GROUP_HINTS.map((t) => h("option", { value: t }))),
    !!ask && say(false, "もう少し", ask),
    h("div", { class: "row" }, h("button", { class: `btn${S.grouped ? "" : " main"}`, id: "check", onclick: check }, "これでまとめる"), S.groups.length < 6 && h("button", { class: "btn", id: "more", onclick: () => { S.groups.push({ name: "", ids: [] }); changed(); } }, "箱を足す")),
    S.grouped && panel("ソラさんの班のまとめ方", h("p", {}, "KJ法の正解は1つではありません。自分のまとめ方とくらべてみましょう。"),
      h("div", { class: "bins small" }, ...SAMPLE_GROUPS.map(([name, ids], i) => h("div", { class: `bin c${i}` }, h("b", {}, name), h("ul", {}, ...ids.map((id) => h("li", {}, TALKS.find((t) => t.id === id)!.note!)))))),
      term("KJ法", "意見を1まいずつカードに書き、似たものを集めて名前をつけ、整理する方法。考えた川喜田二郎の頭文字からついた名前。"),
      h("button", { class: "btn main", id: "next", onclick: next }, "次へ：原因をしぼる")));
  return p3.box;
}

// ---- 4
const p4 = page("4 ロジックツリーで原因をしぼる", "「なぜ？」と聞いて、枝を広げていこう。買い終わるのがおそいのは、なぜかな。答えを3つ選んでね。");
const order = shuffle(BRANCHES);
let wrong = "", causeNo = "";
export function tree(next: Go): HTMLElement {
  const again = (): void => { tree(next); };
  const on = BRANCHES.filter((b) => S.branches.includes(b.id)), full = on.length === 3, seen = full && on.every((b) => S.looked.includes(b.id));
  const choose = (id: string): void => {
    const b = BRANCHES.find((x) => x.id === id)!;
    if (b.ok) { S.branches.push(id); wrong = ""; } else { S.miss[`b-${id}`] ??= b.text; wrong = b.why; }
    keep(); again();
  };
  p4.say(isDone("tree") ? "ねらう所が決まったね。「お金とおつり」に、いちばん時間がかかっている！" : wrong || (seen ? "調べた結果がそろったよ。くわしく見て、どこを直すと効きそうか考えよう。" : full ? "木ができた！ でも、どの枝が大きいかは、まだ分からない。3つとも調べてみよう。" : on.length ? `いいね。あと${3 - on.length}つ、「なぜ？」の答えをさがそう。` : "「なぜ？」と聞いて、枝を広げていこう。買い終わるのがおそいのは、なぜかな。答えを3つ選んでね。"), isDone("tree") ? "proud" : wrong || seen ? "think" : "happy");
  const total = PARTS.reduce((a, b) => a + b.sec, 0);
  p4.put(
    h("section", { class: "panel" },
      h("div", { class: "tree" }, h("div", { class: "root" }, "買い終わるのが", h("wbr"), "おそい"),
        h("ul", { class: "limbs" }, ...on.map((b) => h("li", {}, h("div", { class: "limb" }, h("b", {}, b.text), full && (S.looked.includes(b.id) ? h("p", {}, b.found!) : h("button", { class: "btn main", id: `look-${b.id}`, onclick: () => { S.looked.push(b.id); keep(); again(); } }, b.look!))),
          h("ul", { class: "leaves" }, ...b.leaves.map((l) => h("li", { class: seen && b.id === "time" && l.startsWith("お金") && isDone("tree") ? "hit" : "" }, l))))), 
          ...Array.from({ length: 3 - on.length }, () => h("li", {}, h("div", { class: "limb empty" }, "なぜ？"))))),
      !full && h("div", { class: "choices" }, ...order.filter((b) => !S.branches.includes(b.id)).map((b) => h("button", { class: "btn", id: `branch-${b.id}`, onclick: () => choose(b.id) }, b.text))),
      wrong && !full && say(false, "原因かな？", wrong)),
    seen && panel("1人の24秒を、くわしく見る", h("p", {}, "人をふやすことは、すぐにはできません。来る時刻を分けても、1人24秒は変わりません。そこで「1人にかかる時間」の中身を測りました。"),
      h("div", { class: "split" }, ...PARTS.map((p) => h("div", { style: `flex:${p.sec} 1 0;--c:${p.color}`, title: p.name }, h("b", {}, `${p.sec}秒`)))),
      h("ul", { class: "key" }, ...PARTS.map((p) => h("li", { style: `--c:${p.color}` }, `${p.name} ${p.sec}秒（${Math.round((p.sec / total) * 100)}%）`))),
      h("h3", {}, "短くできたとき、いちばん効きそうなのはどれですか"),
      h("div", { class: "choices" }, ...PARTS.map((p) => h("button", { class: "btn", id: `cause-${p.id}`, "aria-pressed": String(S.cause === p.id), onclick: () => {
        if (p.id !== "pay") { S.miss.cause ??= p.name; causeNo = `${p.name}時間は${p.sec}秒。全部なくせたとしても、${p.sec}秒しか短くならない。もっと長い所はないかな。`; }
        S.cause = p.id; if (p.id === "pay") finish("tree"); keep(); again();
      } }, p.name))),
      S.cause && say(S.cause === "pay", S.cause === "pay" ? "13秒で、半分より多い" : "もっと長い所がある", S.cause === "pay" ? "1人で7秒短くなれば、90人では10分30秒も早くなる。大きな原因から手をつけると、効果が出やすい。" : causeNo),
      isDone("tree") && term("ロジックツリー", "問題を「なぜ？」で枝分かれさせて、もれや重なりがないように整理する図。枝ごとに事実を調べると、大きな原因が見つかる。"),
      isDone("tree") && h("button", { class: "btn main", id: "next", onclick: next }, "次へ：解決策を選ぶ")));
  return p4.box;
}
