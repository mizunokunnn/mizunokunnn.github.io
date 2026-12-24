import { h, tabs } from "../../shared/lab/lab.ts";
import { openRecord, type Item, type Part } from "../../shared/record.ts";
import { CASES, DAILY, FACTS, KEN, type Case, type Ken } from "./data.ts";
import { END, Model } from "./model.ts";

const app = document.querySelector<HTMLElement>("#app")!;
const percent = (p: number): string => `${Math.round(p * 100)}%`;

// ---------- 1 次の言葉を予測する
const added: string[][] = [];
function predict(): HTMLElement {
  let model = new Model(2), words: string[] = [];
  const train = (): void => { model = new Model(2); [...DAILY, ...added].forEach((s) => model.learn(s)); };
  const line = h("p", { class: "line", "aria-live": "polite" }), bars = h("div", { class: "bars" }), why = h("p", { class: "sub" }), made = h("ul", { class: "made" });
  const corpus = h("ul", { class: "corpus" });
  const top = h("button", { class: "btn", onclick: () => add(model.guess(words).list[0].word) }, "確率がいちばん高い言葉にする");
  const roll = h("button", { class: "btn main", onclick: () => add(model.roll(model.guess(words))) }, "確率にまかせて選ぶ");
  const done = (): boolean => words[words.length - 1] === END;
  const add = (w: string): void => {
    if (done()) words = [];
    words.push(w);
    if (done()) made.prepend(h("li", {}, words.join("")));
    draw();
  };
  const draw = (): void => {
    line.replaceChildren(...(words.length ? words.map((w) => h("span", {}, w)) : [h("span", { class: "sub" }, "（最初の言葉を選ぼう）")]));
    top.disabled = roll.disabled = done();
    if (done()) { bars.replaceChildren(h("button", { class: "btn main", onclick: () => { words = []; draw(); } }, "もう1文つくる")); why.textContent = "文ができました。同じやり方で何文かつくり、見くらべよう。"; return; }
    const g = model.guess(words);
    why.textContent = g.used.length ? `「${g.used.join(" ")}」の次に出た言葉を、学習データで数えた結果` : "文の最初に出た言葉を、学習データで数えた結果";
    bars.replaceChildren(...g.list.map((x) => h("button", { class: "bar", onclick: () => add(x.word) },
      h("span", { class: "w" }, x.word === END ? "。（終わり）" : x.word), h("span", { class: "track" }, h("span", { class: "fill", style: `width:${x.p * 100}%` })), h("span", { class: "n" }, `${percent(x.p)}（${x.count}回）`))));
  };
  const drawCorpus = (): void => corpus.replaceChildren(...added.map((s, i) => h("li", { class: "mine" }, s.join(" "), h("button", { class: "del", "aria-label": `${s.join("")} を消す`, onclick: () => { added.splice(i, 1); train(); drawCorpus(); draw(); } }, "消す"))), ...DAILY.map((s) => h("li", {}, s.join(" "))));
  const input = h("input", { class: "field", id: "mine", maxlength: 40, placeholder: "例 朝は納豆を食べる", autocomplete: "off" });
  const times = h("select", { class: "field", "aria-label": "入れる回数" }, ...[1, 5, 20].map((n) => h("option", { value: n }, `${n}回`)));
  const note = h("p", { class: "sub", "aria-live": "polite" });
  const teach = (): void => {
    const text = input.value.trim().replace(/[。．.]$/, "");
    if (!text) { note.textContent = "文を書いてから押してください。"; return; }
    // 助詞などの切れ目は、ブラウザの区切り機能にまかせる
    const words = "Segmenter" in Intl ? [...new Intl.Segmenter("ja", { granularity: "word" }).segment(text)].map((x) => x.segment).filter((x) => x.trim()) : [...text];
    for (let i = 0; i < Number(times.value); i++) added.unshift(words);
    train(); drawCorpus(); words.length && (input.value = "");
    note.textContent = `「${words.join(" ")}」を${times.value}回、学習データに足しました。左の確率がどう変わったか見よう。`;
    draw();
  };
  train(); draw(); drawCorpus();
  return h("div", {},
    h("h2", {}, "次に来る言葉を予測する"),
    h("p", {}, "この模型は、文の意味を知りません。学習データの中で、次にどの言葉が何回出たかを数えているだけです。"),
    h("div", { class: "cols" },
      h("div", {}, line, h("div", { class: "row" }, roll, top), why, bars, h("h3", {}, "できた文"), made),
      h("div", {}, h("h3", { class: "first" }, "学習データ"), corpus,
        h("h3", {}, h("label", { for: "mine" }, "文を足して、学習させる")),
        h("div", { class: "row" }, input, times, h("button", { class: "btn", onclick: teach }, "学習させる")), note,
        h("p", { class: "sub" }, "同じ文を20回入れると、確率はどうなるだろう。データがかたよると、出てくる文もかたよります。"))));
}

// ---------- 2 もっともらしい誤り
interface Trial { look: number; ken: Ken; what: "県庁所在地" | "名物"; wrong: number }
const trials: Trial[] = [];
const facts = new Model(5);
FACTS.forEach((s) => facts.learn(s));
function mistakes(): HTMLElement {
  let ken = KEN[0], what: Trial["what"] = "県庁所在地", look = 2;
  const out = h("div", { "aria-live": "polite" }), log = h("div");
  const who = h("select", { class: "field", id: "ken", onchange: () => { ken = KEN[Number(who.value)]; } }, ...KEN.map((k, i) => h("option", { value: i }, `${k.ken}${k.learned ? "" : "（学習データにない）"}`)));
  const topic = h("select", { class: "field", "aria-label": "聞くこと", onchange: () => { what = topic.value as Trial["what"]; } }, h("option", {}, "県庁所在地"), h("option", {}, "名物"));
  const shown = h("b", {}), cue = h("p", { class: "cue" });
  const drawLook = (): void => {
    shown.textContent = `${look}語`;
    const words = [ken.ken, "の", what, "は"];
    cue.replaceChildren(...words.map((w, i) => h("span", { class: i >= words.length - look ? "seen" : "unseen" }, w)), h("span", { class: "hole" }, "？"));
  };
  const range = h("input", { type: "range", min: 1, max: 4, value: look, id: "look", oninput: () => { look = Number(range.value); drawLook(); } });
  who.addEventListener("change", drawLook); topic.addEventListener("change", drawLook);
  const ask = (): void => {
    const right = what === "県庁所在地" ? ken.city : ken.food;
    const answers = Array.from({ length: 10 }, () => facts.roll(facts.guess([ken.ken, "の", what, "は"], look)));
    const wrong = answers.filter((a) => a !== right).length;
    const items = answers.map((a) => h("li", {}, `${ken.ken}の${what}は${a}です。`));
    const check = h("button", { class: "btn main", onclick: () => {
      items.forEach((li, i) => { const good = answers[i] === right; li.className = good ? "o" : "x"; li.append(h("b", {}, good ? "正しい" : "誤り")); });
      check.replaceWith(h("div", { class: `say ${wrong ? "bad" : "good"}` }, h("p", {}, h("strong", {}, `10回のうち ${wrong}回が誤り`), `　資料では「${right}」です。`),
        h("p", {}, !ken.learned ? "学習データに一度も出ない県です。それでも模型は「分かりません」と言わず、それらしい言葉で文を完成させました。" : wrong ? "文の形は正しいのに、中身が違います。手がかりの言葉が少なく、どの県の話か分からないまま選んだからです。" : "手がかりに県の名前まで入ったので、正しく選べました。")));
      trials.push({ look, ken, what, wrong }); drawLog();
    } }, "資料で確かめる");
    out.replaceChildren(h("ol", { class: "answers" }, ...items), check);
  };
  const drawLog = (): void => log.replaceChildren(h("h3", {}, "実験の記録"), h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "聞いたこと"), h("th", {}, "手がかり"), h("th", {}, "誤り"))),
    h("tbody", {}, ...trials.slice(-8).map((t) => h("tr", {}, h("td", {}, `${t.ken.ken}の${t.what}`), h("td", {}, `${t.look}語`), h("td", {}, `10回中 ${t.wrong}回`))))));
  drawLook();
  if (trials.length) drawLog();
  return h("div", {},
    h("h2", {}, "もっともらしい誤り（ハルシネーション）"),
    h("p", {}, "8つの府県の県庁所在地と名物だけを学習した模型に、10回答えさせます。手がかりにする言葉の数を変えて、誤りの数をくらべよう。"),
    h("div", { class: "cols" },
      h("div", {},
        h("div", { class: "row" }, h("label", { for: "ken" }, "聞くこと"), who, topic),
        h("label", { class: "slide", for: "look" }, "手がかりにする、直前の言葉の数", shown), range, cue,
        h("button", { class: "btn main", onclick: ask }, "10回答えさせる"), h("div", { style: "margin-top:16px" }, out)),
      h("div", {}, log, h("h3", {}, "資料"), h("table", { class: "fact" }, h("tbody", {}, ...KEN.map((k) => h("tr", {}, h("th", {}, k.ken), h("td", {}, k.city), h("td", {}, k.food))))),
        h("h3", {}, "本物の生成AIとの違い"),
        h("p", {}, "本物は、とても長い文章を手がかりにし、数えるかわりにニューラルネットワークで計算します。だから、ずっと自然で正確です。次に来る言葉を確率で選ぶ点は同じで、もっともらしい誤りもなくなってはいません。"))));
}

// ---------- 3 使い方のルール
const judged = new Map<Case, boolean>();
const reflect: Part[] = [
  { title: "しくみから考える", score: "", items: [], ask: "生成AIが、もっともらしい誤りを出すのはなぜか。実験の結果をもとに説明しよう。", text: "" },
  { title: "自分のルール", score: "", items: [], ask: "生成AIを使うときの、自分のルールを3つ書こう。", text: "" },
];
function rules(): HTMLElement {
  const list = h("ol", { class: "cases" }, ...CASES.map((c) => {
    const out = h("div", { "aria-live": "polite" });
    const buttons = [true, false].map((v) => h("button", { class: "btn", onclick: () => {
      judged.set(c, v);
      buttons.forEach((b, i) => { b.disabled = true; b.setAttribute("aria-pressed", String((i === 0) === v)); });
      out.replaceChildren(h("div", { class: `say ${v === c.ok ? "good" : "bad"}` }, h("p", {}, h("strong", {}, `${v === c.ok ? "そのとおり" : "考え直そう"}：${c.ok ? "使ってよい" : "やめておく"}`)), h("p", {}, c.why)));
    } }, v ? "使ってよい" : "やめておく"));
    return h("li", {}, h("p", {}, c.text), h("div", { class: "row" }, ...buttons), out);
  }));
  const submit = (): void => {
    const items: Item[] = CASES.filter((c) => judged.has(c) && judged.get(c) !== c.ok).map((c) => ({ q: c.text, mine: judged.get(c) ? "使ってよい" : "やめておく", right: c.ok ? "使ってよい" : "やめておく" }));
    const log = trials.length ? trials.map((t) => `${t.ken.ken}の${t.what}・手がかり${t.look}語：10回中${t.wrong}回`).slice(-8).join("\n") : "まだ実験していない";
    openRecord("生成AIのしくみ体験", "", [{ ...reflect[0], score: `実験の記録（誤りの数）\n${log}`, get text() { return reflect[0].text; }, set text(v) { reflect[0].text = v; } } as Part,
      { title: "使い方の判断", score: `答えた数 ${judged.size} / ${CASES.length}　正解 ${judged.size - items.length}`, items, ask: "", text: "" }, reflect[1]], sync, "教材にもどる");
  };
  const areas = reflect.map((p, i) => h("textarea", { class: "field", id: `r${i}`, rows: 4, maxlength: 300, oninput: () => { p.text = areas[i].value; } }));
  const sync = (): void => areas.forEach((a, i) => { a.value = reflect[i].text; });
  return h("div", {}, h("h2", {}, "この使い方、どう思う？"), h("p", {}, "サービスの年齢制限と、学校の決まりを守っている前提で考えます。"), list,
    ...reflect.map((p, i) => h("div", {}, h("h3", {}, h("label", { for: `r${i}` }, p.ask)), areas[i])),
    h("div", { class: "row", style: "margin-top:18px" }, h("button", { class: "btn main", onclick: submit }, "記録を提出用に出す")));
}

app.append(h("p", { class: "lead" }, "AIは、どうやって文をつくるのだろう。小さな模型を動かして確かめよう。外部のAIにはつながりません。"));
tabs(app, [{ id: "predict", title: "1 次の言葉を予測する", draw: predict }, { id: "mistake", title: "2 もっともらしい誤り", draw: mistakes }, { id: "rule", title: "3 使い方のルール", draw: rules }]);
