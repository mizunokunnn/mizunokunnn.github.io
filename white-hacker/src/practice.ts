/** 依頼の前にする、短い道具の練習。SQL（依頼3）とターミナル（依頼6）。まちがえても、記録や星には残らない */
import { face } from "./desk.ts";
import { h, RAW, rich, straight } from "./dom.ts";
import { Shell } from "./shell.ts";
import { runSql, type Row } from "./sql.ts";

interface Step { text: string; /** 入力欄にはじめから入れておく文 */ fill?: string; ok(line: string, out: string): boolean; hint: string; after: string }
interface Drill { title: string; lead: string; steps: Step[]; chips: string[]; ps: string; show?: HTMLElement; run(line: string): { text: string; bad?: boolean; view?: HTMLElement } }

const BOOKS: Row[] = [
  { id: "1", title: "港の図鑑", kind: "図鑑", shelf: "A" },
  { id: "2", title: "ねこの灯台", kind: "絵本", shelf: "A" },
  { id: "3", title: "星をかぞえる", kind: "絵本", shelf: "B" },
  { id: "4", title: "魚の図鑑", kind: "図鑑", shelf: "B" },
  { id: "5", title: "船の作り方", kind: "工作", shelf: "B" },
];
const COLS = ["id", "title", "kind", "shelf"];
const table = (rows: Row[]): HTMLElement => h("table", {}, h("tr", {}, ...COLS.map((c) => h("th", {}, c))), ...rows.map((r) => h("tr", {}, ...COLS.map((c) => h("td", {}, r[c]!)))));
/** 出てきた本の番号。並びもふくめてくらべる */
const ids = (s: string): string => { const r = runSql(s, "books", BOOKS); return "rows" in r ? r.rows.map((x) => x.id).join() : ""; };

const sql = (): Drill => ({
  title: "練習：SQLで本をさがす", ps: "SQL", chips: ["SELECT * FROM books ", "WHERE ", "kind = ", "shelf = ", "'図鑑' ", "'絵本' ", "'B' ", "AND ", "-- "],
  lead: "図書館のデータは、下のような **表** に入っている。表から取り出す命令が **SQL** だよ。4つだけ試してから、依頼に向かおう。", show: table(BOOKS),
  run(line) {
    const r = runSql(line, "books", BOOKS);
    return "error" in r ? { text: r.error, bad: true } : { text: r.rows.map((x) => x.id).join(), view: r.rows.length ? table(r.rows) : h("pre", {}, "（0件）") };
  },
  steps: [
    { text: "まずは、このまま「実行」を押そう。books の表から、kind が絵本の行だけを取り出す命令だよ。", fill: "SELECT * FROM books WHERE kind = '絵本'", ok: (_, out) => out === "2,3", hint: "`SELECT * FROM books WHERE kind = '絵本'` を実行しよう。",
      after: "絵本の2冊だけが出たね。`WHERE` のうしろが **条件**。`'` と `'` ではさんだところが **文字** だよ。" },
    { text: "条件を書きかえて、「図鑑」だけを取り出そう。", fill: "SELECT * FROM books WHERE kind = '絵本'", ok: (_, out) => out === "1,4", hint: "`'絵本'` を `'図鑑'` に変えて実行しよう。前後の `'` は残してね。",
      after: "図鑑が2冊。`'` を1つ消すと、どこまでが文字か分からなくなって **エラー** になる。あとで試してもいいよ。" },
    { text: "「図鑑」で、しかも棚（shelf）が「B」の本だけを取り出そう。条件は AND でつなぐ。", fill: "SELECT * FROM books WHERE kind = '図鑑'", ok: (l, out) => out === "4" && /\band\b/i.test(l), hint: "うしろに ` AND shelf = 'B'` を足して実行しよう。",
      after: "1冊にしぼれた。`AND` は **両方が正しい** ときだけ。ログインの「IDと暗証番号」も、この形で調べているんだ。" },
    { text: "こんどは、AND の前に -- を書き足して実行しよう。何冊出るかな。", fill: "SELECT * FROM books WHERE kind = '図鑑' AND shelf = 'B'", ok: (l, out) => out === "1,4" && l.includes("--") && ids(l.replace(/--/, "")) !== out, hint: "`kind = '図鑑' -- AND shelf = 'B'` のように、`AND` のすぐ前に `--` を入れよう。",
      after: "また2冊になった。`--` から後ろは **メモ** としてあつかわれ、命令として読まれない。覚えておくと、この依頼で役に立つよ。" },
  ],
});

/** かさの貸出記録。1行が「時刻 場所 結果」 */
const KASA = "08:01 eki OK\n08:04 minato OK\n08:09 eki NG\n08:15 yama OK\n08:22 eki NG\n08:31 minato OK\n08:40 eki NG\n08:52 yama NG\n09:05 eki OK";
const term = (): Drill => {
  const sh = new Shell({ "kasa.log": KASA, "memo.txt": "駅（eki）、港（minato）、山（yama）で、かさを貸し出しています。\nNG は、かさが足りなくて貸せなかった印です。" });
  const same = (...c: string[]) => (_: string, out: string): boolean => c.some((x) => new Shell({ "kasa.log": KASA }).run(x).out.join("\n") === out);
  return {
    title: "練習：ターミナルで記録をしぼる", ps: "~ $", chips: ["ls ", "cat ", "grep ", "NG ", "kasa.log ", "| ", "cut -d ' ' -f 2 ", "sort ", "uniq -c "],
    lead: "記録は、長くなると目では追えない。**命令をつないで、しぼって数える** のがこつだよ。街の「かさの貸出記録」で5つだけ試してから、依頼に向かおう。",
    run(line) { const r = sh.run(line); return r.error ? { text: r.error, bad: true } : { text: r.out.join("\n") }; },
    steps: [
      { text: "ls と打って、ファイルの一覧を見よう。", ok: (l) => /^ls\b/.test(l), hint: "`ls` と打って「実行」を押そう。",
        after: "ファイルが2つあるね。`kasa.log` が記録だよ。" },
      { text: "cat のうしろにファイル名を書いて、kasa.log の中身を見よう。", ok: (_, out) => out === KASA, hint: "`cat kasa.log` と打とう。`cat` と名前のあいだは、空白を1つ。",
        after: "1行に「時刻 場所 結果」が、**空白で区切って** 並んでいる。`NG` は、かさが足りなかった印だよ。" },
      { text: "grep で、NG の行だけを取り出そう。", ok: same("grep NG kasa.log"), hint: "`grep NG kasa.log` と打とう。順番は「さがす文字、ファイル名」。",
        after: "4行にしぼれた。次は、**どの場所** で足りないかを数えたい。" },
      { text: "その結果を | で cut にわたして、2番目の「場所」だけを取り出そう。", fill: "grep NG kasa.log ", ok: same("grep NG kasa.log | cut -d ' ' -f 2"), hint: "`grep NG kasa.log | cut -d ' ' -f 2` と打とう。`-d ' '` は「空白で区切る」、`-f 2` は「2番目」。",
        after: "場所の名前だけになった。`|` は、**前の結果を次の命令にわたす** しるしだよ。" },
      { text: "さらに sort と uniq -c をつないで、場所ごとの回数を数えよう。", fill: "grep NG kasa.log | cut -d ' ' -f 2 ", ok: same("grep NG kasa.log | cut -d ' ' -f 2 | sort | uniq -c", "grep NG kasa.log | cut -d ' ' -f 2 | sort | uniq -c | sort -nr", "grep NG kasa.log | cut -d ' ' -f 2 | uniq -c | sort -nr", "grep NG kasa.log | cut -d ' ' -f 2 | uniq -c"), hint: "うしろに `| sort | uniq -c` を足そう。`sort` で同じものを並べてから、`uniq -c` で数える。",
        after: "駅が3回、山が1回。記録が何百行あっても、同じやり方で数えられる。`sort` は、**同じものをとなりに集める** ために入れるんだ。" },
    ],
  };
};
const DRILLS: Record<number, () => Drill> = { 3: sql, 6: term };
export const hasPractice = (no: number): boolean => no in DRILLS;

export function openPractice(no: number, root: HTMLElement, done: () => void): void {
  const d = DRILLS[no]!();
  let cur = 0;
  const task = h("p", { class: "goal", "aria-live": "polite" }), note = h("p", { class: "said", "aria-live": "polite" });
  const say = (t: string): void => { note.replaceChildren(rich(t)); note.classList.toggle("on", !!t); box.scrollTop = box.scrollHeight; };
  const out = h("div", { class: "out", role: "log" });
  const input = h("input", { "aria-label": "命令", ...RAW, onkeydown: (e: KeyboardEvent) => { if (e.key !== "Enter" || e.isComposing) return; e.preventDefault(); run(); } });
  const go = h("button", { class: "go", hidden: true, onclick: next }, "次へ");
  const hint = h("button", { class: "hint", onclick: () => say(d.steps[cur]!.hint) }, "ヒント");
  const skip = h("button", { class: "back", onclick: done }, "練習をとばす");
  const chips = h("div", { class: "chips" }, ...d.chips.map((c) => h("button", { onclick: () => { input.setRangeText(c, input.selectionStart ?? input.value.length, input.selectionEnd ?? input.value.length, "end"); input.focus(); } }, c.trim())), h("button", { class: "del", onclick: () => { input.value = ""; input.focus(); } }, "消す"));
  const box = h("div", { class: "scroll" }, out, note, h("div", { class: "line" }, h("span", { class: "ps" }, d.ps), input, h("button", { onclick: () => run() }, "実行")));
  let clear = false;
  function draw(): void {
    const s = d.steps[cur]!;
    clear = false;
    task.replaceChildren(h("small", {}, `練習 ${cur + 1}/${d.steps.length}`), s.text);
    input.value = s.fill ?? "";
    go.hidden = true; hint.hidden = false;
    say("");
  }
  function run(): void {
    const line = straight(input.value).replace(/[！-～]/g, (c) => c.normalize("NFKC")).trim();
    if (!line) { say("入力欄に命令を書いてから、「実行」を押そう。"); return; }
    const r = d.run(line);
    out.append(h("p", { class: "in" }, h("span", { class: "ps" }, d.ps), " " + line), r.view ?? h("pre", { class: r.bad ? "bad" : "" }, r.text));
    box.scrollTop = box.scrollHeight;
    if (clear) return;
    if (r.bad || !d.steps[cur]!.ok(line, r.text)) { say(r.bad ? "エラーになった。空白や `'` の位置を、もう一度見てみよう。こまったら「ヒント」を押してね。" : "動いたけれど、ほしい結果とはちがうみたい。課題をもう一度読んでみよう。"); return; }
    clear = true;
    say("**できた！** " + d.steps[cur]!.after);
    go.textContent = cur + 1 < d.steps.length ? "次へ" : "依頼に向かう";
    go.hidden = false; hint.hidden = true;
    go.focus({ preventScroll: true });
  }
  function next(): void { if (++cur < d.steps.length) { draw(); input.focus({ preventScroll: true }); } else done(); }
  const lead = h("p");
  lead.append(rich(d.lead));
  root.replaceChildren(h("div", { class: "drill" },
    h("header", { class: "top" }, h("h1", {}, h("small", {}, `依頼${no} の前に`), d.title), skip),
    h("div", { class: "aim" }, task, hint, go),
    h("div", { class: "tell" }, face("ナギ"), lead),
    d.show ? h("div", { class: "show" }, h("b", {}, "books の表"), d.show) : null,
    h("div", { class: "terminal" }, box, chips)));
  scrollTo(0, 0);
  draw();
}
