/** 自由に作る：箱の中身も自分で書く */
import { pachi } from "../../pc-adventure/src/chars.ts";
import { h } from "../../shared/lab/lab.ts";
import { guide } from "../../shared/lab/stage.ts";
import { bot, rect, SCENE } from "./art.ts";
import { Editor, legend } from "./editor.ts";
import { type Node, type Part, python, type Resolve, type State, Stop, vars } from "./engine.ts";
import { Player } from "./player.ts";
import { read, write } from "./store.ts";

interface Field { x: number; y: number; dir: number; color: string; lines: [number, number, number, number, string][]; input: number[] }
const COLOR: Record<string, string> = { 白: "#ffffff", 黄: "#ffd23f", 赤: "#ff8a7a", 青: "#8fc7ff", 緑: "#8bd8a0" };
const clean = (t: string): string => t.normalize("NFKC").trim();
const isNum = (t: string): boolean => /^-?\d+(\.\d+)?$/.test(t);
/** 数か変数の名前を、今の値にする */
const val = (s: State<Field>, t: string): number => { const x = clean(t); if (!x) throw new Stop("中身が空の箱があります。箱を押して、中身を書こう。"); return isNum(x) ? Number(x) : s.v[x]; };
const target = (t: string): string => { const x = clean(t); if (!x || isNum(x)) throw new Stop("← の左には、変数の名前を書こう。"); return x; };
const MATH: Record<string, (a: number, b: number) => number> = { "＋": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => { if (!b) throw new Stop("0でわることは、できません。"); return a / b; }, "余り": (a, b) => { if (!b) throw new Stop("0でわることは、できません。"); return a % b; } };
const PYMATH: Record<string, string> = { "＋": "+", "−": "-", "×": "*", "÷": "/", "余り": "%" };
const TEST: Record<string, (a: number, b: number) => boolean> = { "＝": (a, b) => a === b, "≠": (a, b) => a !== b, "＜": (a, b) => a < b, "≦": (a, b) => a <= b, "＞": (a, b) => a > b, "≧": (a, b) => a >= b };
const PYTEST: Record<string, string> = { "＝": "==", "≠": "!=", "＜": "<", "≦": "<=", "＞": ">", "≧": ">=" };
const round = (x: number): number => Math.round(x * 1e6) / 1e6;
const show = (t: string): string => clean(t) || "□";

type Slot = { type: "word"; name: string } | { type: "pick"; name: string; list: string[] };
interface Kind { part: Part<Field>; args: string[]; slots: Slot[]; make: (a: string[]) => Partial<Part<Field>> }
const word = (name: string): Slot => ({ type: "word", name }), choose = (name: string, list: string[]): Slot => ({ type: "pick", name, list });
const cond = (a: string[]): Partial<Part<Field>> => ({ label: `${show(a[0])} ${a[1]} ${show(a[2])}`, test: (s) => TEST[a[1]](val(s, a[0]), val(s, a[2])), py: `${show(a[0])} ${PYTEST[a[1]]} ${show(a[2])}` });
const step = (f: Field, len: number): void => { const x = f.x + Math.cos(f.dir * Math.PI / 180) * len, y = f.y + Math.sin(f.dir * Math.PI / 180) * len; f.lines.push([f.x, f.y, x, y, f.color]); f.x = x; f.y = y; };
const KINDS: Kind[] = [
  { part: { id: "set", kind: "act", label: "変数に値を入れる" }, args: ["x", "1"], slots: [word("変数"), word("入れる値")], make: (a) => ({ label: `${show(a[0])} ← ${show(a[1])}`, sets: clean(a[0]), do: (s) => { s.v[target(a[0])] = val(s, a[1]); }, py: `${show(a[0])} = ${show(a[1])}` }) },
  { part: { id: "calc", kind: "act", label: "計算して変数に入れる" }, args: ["x", "x", "＋", "1"], slots: [word("変数"), word("左の値"), choose("計算", Object.keys(MATH)), word("右の値")], make: (a) => ({ label: `${show(a[0])} ← ${show(a[1])} ${a[2]} ${show(a[3])}`, sets: clean(a[0]), do: (s) => { s.v[target(a[0])] = round(MATH[a[2]](val(s, a[1]), val(s, a[3]))); }, py: `${show(a[0])} = ${show(a[1])} ${PYMATH[a[2]]} ${show(a[3])}` }) },
  { part: { id: "dice", kind: "act", label: "サイコロをふる" }, args: ["目"], slots: [word("変数")], make: (a) => ({ label: `${show(a[0])} ← サイコロの目`, sets: clean(a[0]), do: (s) => { s.v[target(a[0])] = 1 + Math.floor(Math.random() * 6); }, py: `${show(a[0])} = random.randint(1, 6)` }) },
  { part: { id: "in", kind: "io", label: "数を入力する" }, args: ["x"], slots: [word("変数")], make: (a) => ({ label: `${show(a[0])} に入力する`, sets: clean(a[0]), do: (s) => { const x = s.w.input.shift(); if (x === undefined) throw new Stop("入力する数が足りません。「入力する数」の欄に書こう。"); s.v[target(a[0])] = x; }, py: `${show(a[0])} = int(input())` }) },
  { part: { id: "out", kind: "io", label: "変数を表示する" }, args: ["x"], slots: [word("変数")], make: (a) => ({ label: `${show(a[0])} を表示する`, do: (s) => { s.out.push(String(val(s, a[0]))); }, py: `print(${show(a[0])})` }) },
  { part: { id: "text", kind: "io", label: "言葉を表示する" }, args: ["できた"], slots: [word("言葉")], make: (a) => ({ label: `「${a[0]}」と表示する`, do: (s) => { s.out.push(a[0]); }, py: `print(${JSON.stringify(a[0])})` }) },
  { part: { id: "if", kind: "if", label: "条件で分ける" }, args: ["x", "≧", "5"], slots: [word("左"), choose("くらべ方", Object.keys(TEST)), word("右")], make: cond },
  { part: { id: "while", kind: "loop", label: "条件の間くり返す" }, args: ["x", "≦", "5"], slots: [word("左"), choose("くらべ方", Object.keys(TEST)), word("右")], make: cond },
  { part: { id: "times", kind: "loop", label: "回数だけくり返す" }, args: ["4"], slots: [word("回数")], make: (a) => { const k = Math.max(0, Math.min(200, Math.floor(Number(clean(a[0])) || 0))); return { label: `${k}回くり返す`, times: k }; } },
  { part: { id: "go", kind: "act", label: "ロボットが進む" }, args: ["80"], slots: [word("長さ")], make: (a) => ({ label: `${show(a[0])} 進む`, do: (s) => { step(s.w, val(s, a[0])); }, py: `進む(${show(a[0])})` }) },
  { part: { id: "turn", kind: "act", label: "ロボットが右に回る" }, args: ["90"], slots: [word("角度")], make: (a) => ({ label: `右に ${show(a[0])} 度回る`, do: (s) => { s.w.dir += val(s, a[0]); }, py: `右に回る(${show(a[0])})` }) },
  { part: { id: "pen", kind: "act", label: "線の色を変える" }, args: ["赤"], slots: [choose("色", Object.keys(COLOR))], make: (a) => ({ label: `線の色を${a[0]}にする`, do: (s) => { s.w.color = COLOR[a[0]]; }, py: `線の色("${a[0]}")` }) },
];
const kindOf = (id: string): Kind => KINDS.find((k) => k.part.id === id)!;
const find: Resolve = (n) => { const k = kindOf(n.part); return { ...k.part, ...k.make(n.args ?? k.args) } as Part; };
const n = (part: string, args: string[], more: Partial<Node> = {}): Node => ({ part, args, ...more });
const SAMPLES: [string, string, () => Node[]][] = [
  ["星をかく", "", () => [n("pen", ["黄"]), n("times", ["5"], { body: [n("go", ["130"]), n("turn", ["144"])] })]],
  ["広がるうずまき", "", () => [n("set", ["長さ", "10"]), n("while", ["長さ", "≦", "150"], { body: [n("go", ["長さ"]), n("turn", ["90"]), n("calc", ["長さ", "長さ", "＋", "10"])] })]],
  ["九九の段", "7", () => [n("in", ["段"]), n("set", ["i", "1"]), n("while", ["i", "≦", "9"], { body: [n("calc", ["答え", "段", "×", "i"]), n("out", ["答え"]), n("calc", ["i", "i", "＋", "1"])] })]],
  ["6が出るまでサイコロ", "", () => [n("set", ["回数", "0"]), n("set", ["目", "0"]), n("while", ["目", "≠", "6"], { body: [n("dice", ["目"]), n("calc", ["回数", "回数", "＋", "1"])] }), n("out", ["回数"])]],
];
const valid = (list: unknown): list is Node[] => Array.isArray(list) && list.every((x: Node) => { const k = KINDS.find((y) => y.part.id === x.part); return k && x.args?.length === k.args.length && (k.part.kind === "if" ? valid(x.yes) && valid(x.no) : k.part.kind === "loop" ? valid(x.body) : true); });

export function free(): HTMLElement {
  const g = guide(SCENE, pachi, "パチ", "自由に作ろう", "オイラはパチ！ 今度は、箱の中身も自分で書けるぜ。線で絵をかいても、計算をしてもいい。まずは見本を動かして、数を変えてみなよ。", "happy");
  const out = h("div", { class: "printed", role: "log", "aria-label": "表示" }), note = h("div", { "aria-live": "polite" });
  const input = h("input", { class: "field", id: "nums", value: read("nums", "7"), autocomplete: "off", oninput: () => { write("nums", input.value); player.stop(); } });
  const py = h("pre", { tabindex: 0 });
  const editor = new Editor({
    parts: KINDS.map((k) => ({ ...k.part, max: 99 }) as Part), find, name: () => "自由に作る", args: (id) => [...kindOf(id).args], note: (t) => g.say(t), 
    changed: () => { write("free", editor.program); note.replaceChildren(); player.stop(); },
    form: (node, changed) => { const k = kindOf(node.part); return h("div", { class: "slots" }, ...k.slots.map((s, i) => {
      const e = s.type === "pick" ? h("select", { class: "field" }, ...s.list.map((x) => h("option", { selected: x === node.args![i] }, x))) : h("input", { class: "field", value: node.args![i], maxlength: s.name === "言葉" ? 14 : 8, autocomplete: "off" });
      e.addEventListener(s.type === "pick" ? "change" : "input", () => { node.args![i] = e.value; changed(); });
      return h("label", {}, s.name, e);
    })); },
  });
  const old = read<unknown>("free", null);
  editor.load(valid(old) ? old : SAMPLES[0][2]());
  const start = (): State<Field> => ({ v: vars(), out: [], w: { x: 0, y: 0, dir: 0, color: COLOR.白, lines: [], input: (clean(input.value).match(/-?\d+(\.\d+)?/g) ?? []).map(Number) } });
  /** かいた線の全体が入るように、縮めて中央に置く */
  const draw = (s: State<Field>): string => {
    const pts = [[s.w.x, s.w.y], ...s.w.lines.flatMap(([a, b, c, d]) => [[a, b], [c, d]])], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(-60, ...xs), x1 = Math.max(60, ...xs), y0 = Math.min(-40, ...ys), y1 = Math.max(40, ...ys), k = Math.min(1, 330 / (x1 - x0), 180 / (y1 - y0)), dx = 200 - (x0 + x1) / 2 * k, dy = 120 - (y0 + y1) / 2 * k;
    out.replaceChildren(...s.out.map((t) => h("span", {}, t))); out.hidden = !s.out.length;
    return `${rect(0, 0, 400, 240, "#2f5a56", 0)}${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 0V240M0 ${i * 50}H400" stroke="#376862" stroke-width="2"/>`).join("")}${s.w.lines.map(([a, b, c, d, col]) => `<path d="M${(a * k + dx).toFixed(1)} ${(b * k + dy).toFixed(1)}L${(c * k + dx).toFixed(1)} ${(d * k + dy).toFixed(1)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`).join("")}${bot(s.w.x * k + dx, s.w.y * k + dy, s.w.dir)}`;
  };
  const player: Player = new Player({
    program: () => editor.program, find, start: start as () => State, draw: (s) => draw(s as State<Field>), label: () => "ロボットが線をかく黒板", mark: (a, r, w) => editor.show(a, r, w), lock: (on) => editor.lock(on),
    begin: () => note.replaceChildren(),
    done: (_, error) => { if (error) { note.replaceChildren(h("div", { class: "say bad" }, h("p", {}, h("strong", {}, "途中で止まりました")), h("p", {}, error))); g.say("おっと、止まっちまった。どの箱か、見てみようぜ。", "surprise"); } else g.say(editor.program.length ? "最後まで動いたな！ 数を変えると、どうなる？" : "まだ箱がないぜ。部品を入れてみな！", "happy"); },
  });
  const samples = h("div", { class: "row" }, h("b", {}, "見本"), ...SAMPLES.map(([t, nums, p]) => h("button", { class: "btn", onclick: () => { if (nums) { input.value = nums; write("nums", nums); } editor.replace(p()); } }, t)));
  return h("div", {}, g.el, samples, h("div", { class: "work" },
    h("div", { class: "side" }, h("h3", { class: "first" }, "部品"), editor.shelf, legend()), editor.view,
    h("div", { class: "show" }, player.stage, out, h("label", { class: "nums", for: "nums" }, "入力する数（いくつかあるときは、空白で区切る）", input), player.controls, note, player.table,
      h("details", { ontoggle: () => { py.textContent = python(editor.program, find).trimEnd() || "まだ箱がありません。"; } }, h("summary", {}, "この図を、Pythonの形で見る"), py))));
}
