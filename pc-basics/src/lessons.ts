/** 8つの練習。say が指示、ok が「できた」の判定、miss がよくあるまちがいへの返事、fix は手順をとばすとき・やりなおすときの代わりの操作 */
import { norm } from "./dom.ts";
import { PIN, type Ev, type Item, type PC, type State } from "./pc.ts";

export interface Fig { m?: "click" | "double" | "right" | "drag" | "wheel"; keys?: string[][] }
export interface Step {
  say: string; how: string; fig?: Fig; spot: string[];
  ok: (e: Ev, pc: PC) => boolean; miss?: (e: Ev, pc: PC) => string | undefined; start?: (pc: PC) => void; fix: (pc: PC) => void;
}
export interface Goal { label: string; ok: (pc: PC) => boolean }
export interface Lesson {
  id: string; name: string; topic: string; minutes: number; state?: State; items: () => Item[]; setup?: (pc: PC) => void;
  steps: Step[]; goals?: Goal[]; romaji?: boolean; can: string[]; real: string;
}

const it = (id: string, name: string, kind: Item["kind"], place = "desktop", text = ""): Item => ({ id, name, kind, in: place, text });
const poster = (): Item => it("poster", "ポスター", "image");
const has = (pc: PC, key: string, text: string): boolean => (pc.win(key)?.area?.value ?? "").includes(text);
const val = (pc: PC, key: string): string => pc.win(key)?.area?.value ?? "";
const add = (pc: PC, key: string, text: string): void => { const w = pc.win(key) ?? pc.open("memo"); pc.type(w, w.area!.value + text); };
const ROSTER = "当番表\n1日目　午前　受付\n1日目　午後　会場係\n";
const GUIDE = "文化祭のお知らせ\n11月3日　9時開場\n体育館で上ばきにはきかえてください\n★下書き★";

const slow = (id: string) => (e: Ev): string | undefined =>
  e.t === "slow" && e.id === id ? "2回のあいだが少し長いようです。カチカチッと続けて押してみましょう。" :
  e.t === "select" && e.id === id ? "選ばれました。開くには、続けて2回押します。" : undefined;

export const LESSONS: Lesson[] = [
  {
    id: "power", name: "電源を入れる", topic: "電源、サインイン、画面の名前", minutes: 3, state: "off", items: () => [poster()],
    steps: [
      { say: "**電源ボタン**を押して、パソコンを起こそう。", how: "丸から棒が1本出ているマークが、電源の印です。画面の下にならぶ3つのボタンから探します。", fig: { m: "click" }, spot: ["power"],
        ok: (e) => e.t === "boot", miss: (e) => e.t === "knob" ? (e.id === "bright" ? "それは画面の明るさを変えるボタンです。" : "それは音の大きさを変えるボタンです。") : undefined, fix: (pc) => pc.setState("boot") },
      { say: "起動が終わるまで、**さわらずに待とう**。", how: "ランプがついていれば、電源は入っています。画面が暗くても、もう一度押さずに待ちます。", spot: ["led"],
        start: (pc) => { if (pc.state === "boot") return; pc.setState("off"); pc.power(); },
        ok: (e, pc) => e.t === "lock" || pc.state === "lock", miss: (e) => e.t === "powerwhile" ? "起動しているとちゅうです。続けて押すと、電源が切れてしまうことがあります。" : undefined, fix: (pc) => pc.setState("lock") },
      { say: "時計の画面が出たら、画面を**クリック**しよう。", how: "クリックは、左のボタンを1回押してすぐはなすことです。", fig: { m: "click" }, spot: ["locktime"],
        ok: (e, pc) => e.t === "pinform" || !!pc.q("pin"), fix: (pc) => pc.pinForm() },
      { say: `PIN に **${PIN}** と入れて、**Enterキー**を押そう。`, how: "PINは、自分だけが使えるようにするための番号です。本物のPINやパスワードは、人に見せません。", fig: { keys: [["Enter"]] }, spot: ["pin"],
        start: (pc) => pc.pinForm(),
        ok: (e) => e.t === "signin", miss: (e) => e.t === "pinwrong" ? (e.text ? `番号がちがいます。${PIN} を、もう一度ゆっくり打ってみましょう。` : "まだ番号が入っていません。") : undefined, fix: (pc) => pc.setState("on") },
      { say: "この画面が**デスクトップ**。左下の**スタートボタン**をクリックしよう。", how: "アプリを始めるときも、電源を切るときも、ここから入ります。", fig: { m: "click" }, spot: ["start"], ok: (e) => e.t === "startmenu", fix: () => {} },
      { say: "もう一度スタートボタンを押して閉じ、右下の**時計**をクリックしよう。", how: "画面の下にある横長の帯が**タスクバー**です。何もないところをクリックしても、メニューは閉じます。", fig: { m: "click" }, spot: ["clock"], ok: (e) => e.t === "clock", fix: (pc) => pc.closePop() },
    ],
    can: ["電源ボタンの印を見分けて、電源を入れる", "PINを入れてサインインする", "デスクトップ、スタートボタン、タスクバーの場所がわかる"],
    real: "ノートパソコンの電源ボタンは、キーボードの上や本体の横にあります。机に置く形のパソコンは、画面と本体の両方に電源があります。",
  },
  {
    id: "mouse", name: "マウスを使う", topic: "クリック、ダブルクリック、右クリック、ドラッグ、スクロール", minutes: 5, items: () => [poster(), it("notice", "お知らせ", "notice"), it("fest", "文化祭", "folder")],
    steps: [
      { say: "「ポスター」を**クリック**して選ぼう。", how: "矢印の先を絵に合わせて、左のボタンを1回だけ押します。色がつけば、選べています。", fig: { m: "click" }, spot: ["icon:poster"], ok: (e) => e.t === "select" && e.id === "poster", miss: (e) => e.t === "open" ? "2回押したので、開きました。閉じて、1回だけ押してみましょう。" : undefined, fix: (pc) => pc.select("poster") },
      { say: "「ポスター」を**ダブルクリック**して開こう。", how: "手首を机につけて、マウスを動かさずにカチカチッと2回押します。", fig: { m: "double" }, spot: ["icon:poster"], ok: (e) => e.t === "open" && e.id === "poster", miss: slow("poster"), fix: (pc) => { pc.openItem(pc.item("poster")!); } },
      { say: "ウィンドウの右上の**×**をクリックして、閉じよう。", how: "開いた四角い画面を**ウィンドウ**と呼びます。", fig: { m: "click" }, spot: ["close:poster"], ok: (e, pc) => !pc.win("poster") && (e.t === "close" || e.t === "start"), miss: (e) => e.t === "min" ? "「−」は、しまうだけのボタンです。下の帯に残っているので、クリックすると出てきます。" : e.t === "max" ? "四角は、画面いっぱいに広げるボタンです。その右の×を押しましょう。" : undefined, fix: (pc) => { const w = pc.win("poster"); if (w) pc.kill(w); } },
      { say: "「お知らせ」を開いて、**スクロール**でいちばん下まで読もう。", how: "矢印を文の上に置いて、ホイールを手前に回します。タッチパッドは、2本指でなぞります。", fig: { m: "wheel" }, spot: ["noticebody", "icon:notice"], ok: (e) => e.t === "bottom", miss: slow("notice"),
        fix: (pc) => { const w = pc.win("notice") ?? pc.openItem(pc.item("notice")!); w.body.scrollTop = w.body.scrollHeight; } },
      { say: "読み終わったら、下の「**読みました**」をクリックしよう。", how: "色のついた四角は、押せるところの目印です。", fig: { m: "click" }, spot: ["read", "icon:notice"], ok: (e) => e.t === "read", fix: (pc) => { const w = pc.win("notice"); if (w) pc.kill(w); } },
      { say: "「ポスター」を「文化祭」のフォルダーへ**ドラッグ**しよう。", how: "左のボタンを押したまま動かし、フォルダーの色が変わったところで指をはなします。お知らせが重なっていたら、×で閉じます。", fig: { m: "drag" }, spot: ["icon:poster"], ok: (_, pc) => pc.item("poster")?.in === "fest",
        miss: (e) => e.t === "dropmiss" ? "とちゅうで指がはなれたようです。フォルダーの真上まで、押したまま運びましょう。" : e.t === "delete" ? "ごみ箱に入りました。「この手順をやりなおす」で元に戻せます。" : undefined, fix: (pc) => { pc.item("poster")!.in = "fest"; pc.draw(); } },
      { say: "デスクトップの何もないところを**右クリック**しよう。", how: "右のボタンを1回押します。その場所でできることの一覧（メニュー）が出ます。", fig: { m: "right" }, spot: ["menu:wall", "empty"], ok: (e) => e.t === "context" && e.id === "blank", miss: (e) => e.t === "blank" ? "今のは左のボタンです。右のボタンを押してみましょう。" : e.t === "context" ? "そこにも別のメニューがあります。今回は、絵のない広いところで押してみましょう。" : undefined, fix: () => {} },
      { say: "メニューから「**背景を変える**」を選ぼう。", how: "メニューの中を選ぶときは、左のボタンでクリックします。消えてしまったら、もう一度右クリックします。", fig: { m: "click" }, spot: ["menu:wall", "empty"], ok: (e) => e.t === "wall", fix: (pc) => { pc.closePop(); pc.nextWall(); } },
    ],
    can: ["クリックで選び、ダブルクリックで開く", "右クリックで、できることの一覧を出す", "ドラッグでものを運び、スクロールで続きを読む"],
    real: "何が起きるかわからないときは、まず1回クリック、それでだめなら右クリックを試すと、たいていのことはわかります。",
  },
  {
    id: "window", name: "ウィンドウを動かす", topic: "移動、大きさ、最小化、最大化", minutes: 5, items: () => [poster()],
    steps: [
      { say: "**スタートボタン**から「**メモ帳**」を開こう。", how: "左下のスタートボタンを押すと、アプリの一覧が出ます。ここでは1回のクリックで開きます。", fig: { m: "click" }, spot: ["app:memo", "start"], ok: (_, pc) => !!pc.win("memo"), fix: (pc) => { pc.open("memo"); } },
      { say: "ウィンドウの上の帯をつかんで、**別の場所へ動かそう**。", how: "名前が書いてある帯を、左のボタンで押したままドラッグします。", fig: { m: "drag" }, spot: ["title:memo"], ok: (e) => e.t === "slide" && e.n! > 50, miss: (e) => e.t === "slide" ? "少しだけ動きました。もっと大きく動かしてみましょう。" : undefined, fix: () => {} },
      { say: "ウィンドウの右下の角をつかんで、**大きさを変えよう**。", how: "角に合わせると、矢印の形がななめの両矢印に変わります。変わったところで押したまま動かします。", fig: { m: "drag" }, spot: ["grip-se:memo"], start: (pc) => { const w = pc.win("memo"); if (w) pc.put(w, w.x, w.y); }, ok: (e) => e.t === "resize" && e.n! > 30, miss: (e) => e.t === "resize" ? "少しだけ変わりました。もう少し大きく動かしてみましょう。" : e.t === "slide" ? "場所が動きました。大きさを変えるには、角か、ふちをつかみます。" : undefined, fix: () => {} },
      { say: "四角のボタンで、**画面いっぱいに広げよう**（最大化）。", how: "右上にならぶ3つのボタンの、まん中です。", fig: { m: "click" }, spot: ["max:memo"], ok: (_, pc) => !!pc.win("memo")?.max, fix: (pc) => { const w = pc.win("memo")!; w.max = true; pc.place(w); } },
      { say: "同じ場所のボタンで、**元の大きさに戻そう**。", how: "広がっているあいだは、四角が2つ重なった絵に変わっています。", fig: { m: "click" }, spot: ["max:memo"], ok: (_, pc) => !!pc.win("memo") && !pc.win("memo")!.max, miss: (e) => e.t === "slidemax" ? "画面いっぱいのときは動かせません。先に元の大きさに戻しましょう。" : undefined, fix: (pc) => { const w = pc.win("memo")!; w.max = false; pc.place(w); } },
      { say: "「**−**」のボタンで、ウィンドウを**しまおう**（最小化）。", how: "消えたように見えても、閉じてはいません。下のタスクバーに残っています。", fig: { m: "click" }, spot: ["min:memo"], ok: (_, pc) => !!pc.win("memo")?.min, fix: (pc) => { const w = pc.win("memo")!; w.min = true; pc.place(w); pc.focus(w); } },
      { say: "タスクバーの「**メモ帳**」を押して、もう一度出そう。", how: "いま開いているアプリは、画面の下の帯にならびます。", fig: { m: "click" }, spot: ["task:memo"], ok: (_, pc) => !!pc.win("memo") && !pc.win("memo")!.min, fix: (pc) => { const w = pc.win("memo")!; w.min = false; pc.focus(w); } },
      { say: "写真が上に重なった。後ろの**メモ帳を前に出そう**。", how: "見えている部分のどこかをクリックします。見えないときは、タスクバーから選びます。", fig: { m: "click" }, spot: ["task:memo"],
        start: (pc) => { const m = pc.win("memo") ?? pc.open("memo"); const p = pc.openItem(pc.item("poster")!); pc.put(m, 150, 24, p); pc.put(p, 230, 84); pc.focus(p); },
        ok: (e) => e.t === "front" && e.id === "memo", fix: (pc) => pc.focus(pc.win("memo")!) },
      { say: "**×**で、2つのウィンドウを両方とも閉じよう。", how: "×は、しまうのではなくアプリを終わらせるボタンです。", fig: { m: "click" }, spot: ["close:memo", "close:poster"], ok: (_, pc) => !pc.wins.length, miss: (e) => e.t === "min" ? "しまっただけなので、タスクバーに残っています。" : undefined, fix: (pc) => [...pc.wins].forEach((w) => pc.kill(w)) },
    ],
    can: ["ウィンドウの場所と大きさを変える", "最小化と、閉じることのちがいがわかる", "重なったウィンドウを切りかえる"],
    real: "ウィンドウが見あたらないときは、閉じたと決めつけずに、まずタスクバーを見ます。",
  },
  {
    id: "typing", name: "文字を打つ", topic: "日本語入力、変換、文字の直し方、保存", minutes: 8, romaji: true, items: () => [], setup: (pc) => { pc.open("memo"); },
    steps: [
      { say: "メモ帳の白いところをクリックして、半角で **abc** と打とう。", how: "「あ」と出たら日本語入力になっています。**半角／全角キー**（キーボードの左上）を押すと切りかわります。", fig: { keys: [["半角/全角"]] }, spot: ["text:memo"], ok: (_, pc) => has(pc, "memo", "abc"),
        miss: (e) => (e.t === "text" || e.t === "composing") && /[^\x00-\x7f]/.test(e.text ?? "") ? "日本語入力になっています。BackspaceかEscで消して、半角／全角キーを1回押してから打ちましょう。" : e.t === "text" && /ABC/.test(e.text ?? "") ? "大文字になっています。Shiftを押しながらCaps Lockを押すと、小文字に戻ります。" : undefined, fix: (pc) => pc.type(pc.win("memo")!, "abc") },
      { say: "**Enterキー**で、次の行へ進もう。", how: "Enterは「行をかえる」と「決定する」の2つの役目をもっています。", fig: { keys: [["Enter"]] }, spot: ["text:memo"], ok: (_, pc) => /abc[^\n]*\n/.test(val(pc, "memo")), fix: (pc) => add(pc, "memo", "\n") },
      { say: "日本語入力に切りかえて、ひらがなで **さくら** と打とう。", how: "半角／全角キーを押してから、S A K U R A。下線がついているあいだは、まだ決まっていません。**Enter**で決まります。", fig: { keys: [["半角/全角"], ["Enter"]] }, spot: ["text:memo"], ok: (e, pc) => e.t !== "composing" && has(pc, "memo", "さくら"),
        miss: (e) => e.t === "composing" && e.text === "さくら" ? "打てています。下線を消すために、Enterを1回押しましょう。" : e.t === "text" && /sakura/i.test(norm(e.text ?? "")) ? "英字のままです。消してから、半角／全角キーを押しましょう。" : e.t === "text" && /桜|サクラ/.test(e.text ?? "") ? "変換されました。今回は、Spaceを押さずにEnterで決めてみましょう。" : undefined, fix: (pc) => add(pc, "memo", "さくら\n") },
      { say: "小さい「っ」に挑戦。**きっぷ** と打とう。", how: "次の文字の子音を2回打ちます。KI PPU で「きっぷ」になります。", fig: { keys: [["K"], ["I"], ["P"], ["P"], ["U"]] }, spot: ["text:memo"], ok: (e, pc) => e.t !== "composing" && has(pc, "memo", "きっぷ"),
        miss: (e) => e.t === "composing" && e.text === "きっぷ" ? "打てています。Enterで決めましょう。" : e.t === "text" && /切符/.test(e.text ?? "") ? "変換されました。今回は、ひらがなのままEnterで決めてみましょう。" : undefined, fix: (pc) => add(pc, "memo", "きっぷ\n") },
      { say: "「がっこう」と打ち、**Spaceキー**で **学校** に変換しよう。", how: "ちがう漢字が出たら、もう一度Spaceを押すと次の候補が出ます。合っていたらEnterで決めます。", fig: { keys: [["Space"], ["Enter"]] }, spot: ["text:memo"], ok: (e, pc) => e.t !== "composing" && has(pc, "memo", "学校"),
        miss: (e) => e.t === "composing" && e.text === "がっこう" ? "ここでSpaceキーを押すと、漢字に変わります。" : e.t === "composing" && e.text === "学校" ? "変換できました。Enterで決めましょう。" : e.t === "text" && /がっこう/.test(e.text ?? "") ? "ひらがなのまま決まりました。消して、Enterの前にSpaceを押しましょう。" : undefined, fix: (pc) => add(pc, "memo", "学校\n") },
      { say: "半角の大文字と記号で **OK!** と打とう。", how: "**Shiftキー**を押しながら打つと、大文字や、キーの上側に書いてある記号になります。!は数字の1のキーです。", fig: { keys: [["Shift", "O"], ["Shift", "K"], ["Shift", "1"]] }, spot: ["text:memo"], ok: (_, pc) => has(pc, "memo", "OK!"),
        miss: (e) => e.t === "text" && /ＯＫ|！/.test(e.text ?? "") ? "全角の文字になっています。半角／全角キーで切りかえてから打ちましょう。" : e.t === "text" && /ok/.test(e.text ?? "") ? "小文字です。Shiftを押したまま打ってみましょう。" : undefined, fix: (pc) => add(pc, "memo", "OK!") },
      { say: "前の人の文にまちがいがある。「文化**際**」を「文化**祭**」に直そう。", how: "「際」のすぐ右をクリックして、**Backspace**で左の1文字を消します。**Delete**は右の1文字を消します。「まつり」と打って変換すると「祭」が出ます。", fig: { keys: [["Backspace"], ["Delete"]] }, spot: ["text:guide"],
        start: (pc) => { if (!pc.item("guide")) { pc.items.push(it("guide", "案内文", "text", "desktop", "文化際は11月3日です。\n体育館に集まってください。")); pc.draw(); } pc.openItem(pc.item("guide")!); },
        ok: (e, pc) => e.t !== "composing" && has(pc, "guide", "文化祭は"), miss: (e, pc) => e.t === "text" && !has(pc, "guide", "体育館に") ? "消しすぎてしまったときは、Ctrlを押しながらZで1つ前に戻せます。" : undefined, fix: (pc) => pc.type(pc.win("guide")!, "文化祭は11月3日です。\n体育館に集まってください。") },
      { say: "「**保存**」ボタンを押して、直した案内文を残そう。", how: "名前の前の「●」は、まだ保存していない印です。保存すると消えます。", fig: { m: "click" }, spot: ["save:guide"], ok: (e) => e.t === "saved" && e.id === "guide", fix: (pc) => pc.save(pc.win("guide")!) },
      { say: "はじめに打ったメモ帳を前に出し、「**練習**」という名前で保存しよう。", how: "新しい文をはじめて保存するときは、名前を決めます。タスクバーの「メモ帳」から切りかえられます。", fig: { m: "click" }, spot: ["savego", "save:memo", "task:memo"], ok: (e) => e.t === "saved" && norm(e.text ?? "") === "練習",
        miss: (e) => e.t === "saved" && e.id === "memo" ? `「${e.text}」という名前で保存されました。デスクトップで右クリックして「名前の変更」を選ぶと、直せます。` : undefined, fix: (pc) => { const w = pc.win("memo")!; w.item = pc.add("text", "練習", "desktop"); pc.save(w); } },
    ],
    can: ["日本語と半角英数字を切りかえて打つ", "変換と決定、文字の直し方がわかる", "名前を付けて保存する"],
    real: "ひんぱんに保存しておくと、電源が落ちても、書いた文が残ります。WordやExcelでも、直し方と変換のしかたは同じです。",
  },
  {
    id: "files", name: "ファイルを片づける", topic: "フォルダー、名前の変更、ごみ箱", minutes: 7,
    items: () => [it("r1", "レシート1", "image"), it("r2", "レシート2", "image"), it("nameless", "無題", "text", "desktop", ROSTER), it("photo", "ぶれた写真", "image"), { ...it("money", "部費の記録", "text", "trash", "4月　12,000円\n5月　8,400円"), from: "desktop" }],
    steps: [
      { say: "デスクトップを右クリックして、「**新しいフォルダー**」を作ろう。", how: "フォルダーは、ファイルをまとめておく入れ物です。", fig: { m: "right" }, spot: ["menu:newfolder", "empty"], ok: (e) => e.t === "newfolder", fix: (pc) => { pc.add("folder", "新しいフォルダー", "desktop"); } },
      { say: "名前を **買い出し** にしよう。", how: "作ってすぐは、そのまま名前を打てます。Enterで決めます。青い枠が消えていたら、右クリックして「名前の変更」を選びます。", fig: { keys: [["Enter"]] }, spot: ["rename", "menu:rename", "icon:n1"], ok: (_, pc) => pc.items.some((i) => i.kind === "folder" && norm(i.name) === "買い出し"), miss: (e) => e.t === "rename" ? `「${e.text}」になりました。右クリックして「名前の変更」で、「買い出し」に直しましょう。` : undefined, fix: (pc) => { pc.items.find((i) => i.kind === "folder")!.name = "買い出し"; pc.draw(); } },
      { say: "「レシート1」と「レシート2」を、フォルダーに**入れよう**。", how: "ドラッグして、フォルダーの色が変わったところではなします。", fig: { m: "drag" }, spot: ["icon:r1", "icon:r2"], ok: (_, pc) => { const f = pc.named("買い出し"); return !!f && ["r1", "r2"].every((r) => pc.item(r)!.in === f.id); },
        miss: (e) => e.t === "dropmiss" ? "とちゅうで指がはなれたようです。フォルダーの真上まで運びましょう。" : e.t === "move" ? "1つ入りました。もう1つも入れましょう。" : e.t === "delete" ? "ごみ箱に入りました。「この手順をやりなおす」で元に戻せます。" : undefined, fix: (pc) => { const f = pc.named("買い出し")!; pc.item("r1")!.in = pc.item("r2")!.in = f.id; pc.draw(); } },
      { say: "「買い出し」を**開いて**、中に2つ入っているか確かめよう。", how: "フォルダーもダブルクリックで開きます。", fig: { m: "double" }, spot: ["icon:n1"], ok: (e, pc) => e.t === "open" && e.id === pc.named("買い出し")?.id, miss: (e, pc) => slow(pc.named("買い出し")?.id ?? "")(e), fix: (pc) => { pc.openItem(pc.named("買い出し")!); } },
      { say: "「無題」の中身は当番表だった。名前を **当番表** に変えよう。", how: "右クリックして「名前の変更」を選びます。中身がわかる名前にすると、あとで探しやすくなります。", fig: { m: "right" }, spot: ["rename", "menu:rename", "icon:nameless"], ok: (_, pc) => norm(pc.item("nameless")!.name) === "当番表", miss: (e) => e.t === "rename" ? `「${e.text}」になりました。もう一度「名前の変更」で直しましょう。` : undefined, fix: (pc) => { pc.item("nameless")!.name = "当番表"; pc.draw(); } },
      { say: "いらない「ぶれた写真」を、**ごみ箱**へ入れよう。", how: "右クリックして「削除」を選びます。ごみ箱へドラッグしても、選んでからDeleteキーを押しても同じです。", fig: { m: "right" }, spot: ["menu:delete", "icon:photo"], ok: (_, pc) => pc.item("photo")!.in === "trash", miss: (e) => e.t === "delete" ? "別のものがごみ箱に入りました。「この手順をやりなおす」で元に戻せます。" : undefined, fix: (pc) => pc.remove(pc.item("photo")!) },
      { say: "だれかが「部費の記録」を捨ててしまった。ごみ箱から**元に戻そう**。", how: "ごみ箱を開き、「部費の記録」を右クリックして「元に戻す」を選びます。", fig: { m: "right" }, spot: ["menu:restore", "icon:money", "icon:trash"], ok: (_, pc) => pc.item("money")!.in !== "trash", miss: (e) => e.t === "restore" ? "それは、いらない写真のほうです。「部費の記録」を選びましょう。" : slow("trash")(e), fix: (pc) => pc.restore(pc.item("money")!) },
    ],
    can: ["フォルダーを作って、ファイルをまとめる", "中身がわかる名前を付ける", "ごみ箱へ入れる、ごみ箱から戻す"],
    real: "ごみ箱を空にすると、もう戻せません。USBメモリや共有フォルダーのファイルは、ごみ箱に入らず、すぐに消えることがあります。",
  },
  {
    id: "shortcut", name: "キーで近道する", topic: "コピー、貼り付け、元に戻す、保存", minutes: 5,
    items: () => [it("draft", "原稿", "text", "desktop", GUIDE), it("hand", "配布用", "text")],
    setup: (pc) => { const r = pc.screen.getBoundingClientRect(), w = Math.max(280, r.width * 0.42); for (const [id, x] of [["hand", 0.54], ["draft", 0.1]] as const) { const o = pc.openItem(pc.item(id)!); Object.assign(o, { x: r.width * x, y: 30, w, h: Math.min(320, r.height * 0.7) }); pc.place(o); } },
    steps: [
      { say: "「原稿」の文をクリックして、**Ctrl + A** で全部選ぼう。", how: "Ctrlキーを押したままAを1回押し、両方はなします。全部の文字に色がつきます。", fig: { keys: [["Ctrl", "A"]] }, spot: ["text:draft"], ok: (e) => e.t === "selectall" && e.id === "draft", miss: (e) => e.t === "noarea" ? "先に、原稿の文のところをクリックしましょう。" : e.t === "text" ? "文字が入りました。Ctrlを先に押したままにして、Aを押します。" : e.t === "selectall" ? "選んだのは「配布用」のほうです。左の「原稿」をクリックしましょう。" : undefined, fix: (pc) => { const w = pc.win("draft")!; pc.focus(w); w.area!.focus(); w.area!.select(); } },
      { say: "選んだまま、**Ctrl + C** でコピーしよう。", how: "画面は変わりませんが、見えないところに写しがとられています。", fig: { keys: [["Ctrl", "C"]] }, spot: ["text:draft"], ok: (e) => e.t === "copy" && (e.text ?? "").includes("文化祭のお知らせ"), miss: (e) => e.t === "copy" ? "選ばれていない部分があります。Ctrl + A で全部選んでからコピーしましょう。" : e.t === "cut" ? "切り取りになりました。Ctrl + Z で戻せます。" : undefined, fix: () => {} },
      { say: "「配布用」をクリックして、**Ctrl + V** で貼り付けよう。", how: "Vは、のりで貼る場所を指す形、と覚える人もいます。", fig: { keys: [["Ctrl", "V"]] }, spot: ["text:hand"], ok: (_, pc) => has(pc, "hand", "文化祭のお知らせ"), miss: (e) => e.t === "paste" ? "貼り付けられましたが、原稿の文ではないようです。原稿をコピーしなおしましょう。" : undefined, fix: (pc) => pc.type(pc.win("hand")!, GUIDE) },
      { say: "わざと失敗してみよう。「配布用」を **Ctrl + A** で全部選んで、**Backspace** で消そう。", how: "全部選んだまま別のキーを押すと、文が一度に消えます。よくある事故です。", fig: { keys: [["Ctrl", "A"], ["Backspace"]] }, spot: ["text:hand"], ok: (e, pc) => e.t === "text" && val(pc, "hand") === "", fix: (pc) => pc.type(pc.win("hand")!, "") },
      { say: "あわてずに、**Ctrl + Z** で元に戻そう。", how: "1つ前の状態に戻ります。くり返し押すと、もっと前まで戻れます。", fig: { keys: [["Ctrl", "Z"]] }, spot: ["text:hand"], ok: (_, pc) => has(pc, "hand", "文化祭のお知らせ"), fix: (pc) => pc.type(pc.win("hand")!, GUIDE) },
      { say: "「配布用」の「**★下書き★**」だけを選んで、**Ctrl + X** で切り取ろう。", how: "文字の上を左のボタンで押したままなぞると、その部分だけ選べます。切り取った文字は、Ctrl + V で別の場所に貼れます。", fig: { m: "drag", keys: [["Ctrl", "X"]] }, spot: ["text:hand"], ok: (e, pc) => e.t === "cut" && e.id === "hand" && (e.text ?? "").includes("下書き") && has(pc, "hand", "文化祭のお知らせ"), miss: (e, pc) => e.t === "cut" ? "切り取る場所がちがうようです。Ctrl + Z で戻して、もう一度選びましょう。" : e.t === "text" && e.id === "hand" && !has(pc, "hand", "下書き") ? "消えましたが、切り取りではありません。Ctrl + Z で戻して、Ctrl + X を使ってみましょう。" : undefined, fix: (pc) => pc.type(pc.win("hand")!, GUIDE.replace("★下書き★", "")) },
      { say: "**Ctrl + S** で「配布用」を保存しよう。", how: "Sは、保存を表すSaveの頭文字です。何か書いたら、こまめに押します。", fig: { keys: [["Ctrl", "S"]] }, spot: ["save:hand"], ok: (e) => e.t === "saved" && e.id === "hand", miss: (e) => e.t === "saved" ? "保存されたのは「原稿」です。「配布用」をクリックしてから押しましょう。" : undefined, fix: (pc) => pc.save(pc.win("hand")!) },
    ],
    can: ["Ctrl + A、C、V、X で、文をまとめて写す・動かす", "Ctrl + Z で失敗を取り消す", "Ctrl + S ですばやく保存する"],
    real: "この近道は、WordやPowerPoint、ブラウザーでも使えます。Ctrl + W はウィンドウを閉じる近道なので、押しまちがいに気をつけます。Macでは、Ctrlの代わりにcommandを使います。",
  },
  {
    id: "trouble", name: "固まったら、電源を切る", topic: "応答なし、タスクの終了、シャットダウン", minutes: 5,
    items: () => [it("duty", "当番表", "text", "desktop", ROSTER)],
    setup: (pc) => { const m = pc.openItem(pc.item("duty")!); pc.put(m, 130, 20); pc.type(m, `${ROSTER}2日目　午前　受付\n`); const v = pc.open("video"); pc.put(v, 230, 90); pc.freeze(v); },
    steps: [
      { say: "動画プレーヤーが動かなくなった。まず**×**を1回押してみよう。", how: "名前の横に「応答なし」と出ているのは、アプリが固まっている印です。", fig: { m: "click" }, spot: ["close:video"], ok: (e) => e.t === "closefail", miss: (e) => e.t === "stuck" ? "固まっていて、反応しません。×も試してみましょう。" : undefined, fix: () => {} },
      { say: "閉じない。**5秒間、何も押さずに待とう**。", how: "重い仕事をしているだけなら、待てば動きだします。何度も押すと、その命令がたまって、もっと重くなります。", spot: ["title:video"], start: (pc) => pc.quiet(), ok: (e) => e.t === "quiet", miss: (e) => e.t === "tick" ? `あと${e.n}秒` : e.t === "busy" ? "押したので、数えなおします。手をはなして待ちましょう。" : undefined, fix: (pc) => pc.stopQuiet() },
      { say: "まだ動かない。タスクバーを右クリックして、「**タスクマネージャー**」を開こう。", how: "いま動いているアプリの一覧が見られる道具です。タスクバーは、画面の下の帯です。", fig: { m: "right" }, spot: ["menu:taskman", "taskbar"], ok: (_, pc) => !!pc.win("task"), miss: (e) => e.t === "context" && e.id === "blank" ? "そこはデスクトップです。下の帯の上で、右クリックしましょう。" : undefined, fix: (pc) => { pc.open("task"); } },
      { say: "「応答なし」の**動画プレーヤー**を選んで、「**タスクを終了する**」を押そう。", how: "固まったアプリだけを終わらせます。ほかのアプリはそのまま残ります。", fig: { m: "click" }, spot: ["row:video"], ok: (_, pc) => !pc.win("video"), fix: (pc) => { const w = pc.win("video"); if (w) pc.kill(w); } },
      { say: "電源を切る前に、書きかけの「当番表」を**保存しよう**。", how: "名前の前に「●」がついているので、まだ保存していません。保存ボタンか、Ctrl + S を使います。", fig: { keys: [["Ctrl", "S"]] }, spot: ["save:duty", "task:duty"], ok: (e) => e.t === "saved" && e.id === "duty", miss: (e) => e.t === "nosave" ? "先に、当番表のウィンドウをクリックしましょう。" : e.t === "unsaved" ? "保存していないので、確認が出ました。「保存する」を選びましょう。" : undefined, fix: (pc) => pc.save(pc.win("duty")!) },
      { say: "**スタートボタン**から「電源」、「**シャットダウン**」と選ぼう。", how: "スリープは少し休むだけ、再起動は切ってすぐ入れなおすこと、シャットダウンは電源を切ることです。", fig: { m: "click" }, spot: ["shutdown", "startpower", "start"], ok: (e) => e.t === "shutdown", start: (pc) => { if (pc.state === "sleep") pc.setState("on"); },
        miss: (e) => e.t === "sleep" ? "スリープになりました。電源は切れていません。画面をクリックすると目をさまします。" : e.t === "restart" ? "再起動は、切ったあと自動でもう一度起動します。起動したらサインインして（PINは2580）、シャットダウンを選びましょう。" : e.t === "powerwhile" && e.id === "on" ? "使っているとちゅうで電源ボタンを押すのは、さけましょう。スタートボタンから切ります。" : undefined, fix: (pc) => pc.shutdown() },
      { say: "**ランプが消えるまで待とう**。消えたら終わり。", how: "画面が暗くなっても、中では片づけが続いていることがあります。とちゅうでコンセントを抜いたり、ふたを閉じたりしません。", spot: ["led"], start: (pc) => { if (pc.state !== "down" && pc.state !== "off") pc.shutdown(); }, ok: (e, pc) => e.t === "off" || pc.state === "off", miss: (e) => e.t === "powerwhile" ? "片づけのとちゅうです。押さずに待ちましょう。" : undefined, fix: (pc) => pc.setState("off") },
    ],
    can: ["固まったアプリだけを終わらせる", "保存してから、正しい順番で電源を切る", "スリープ、再起動、シャットダウンを使い分ける"],
    real: "矢印も動かないほど固まったときは、最後の手段として、電源ボタンを10秒ほど押し続けると切れます。保存していない分は消えるので、先に先生に知らせましょう。",
  },
  {
    id: "final", name: "ひとりでやってみる", topic: "まとめ。やり方の説明なし", minutes: 7, state: "off",
    items: () => [poster(), it("duty", "当番表", "text", "desktop", ROSTER), it("photo", "ぶれた写真", "image")], steps: [],
    goals: [
      { label: `電源を入れて、サインインする（PIN ${PIN}）`, ok: (pc) => pc.root.dataset.signed === "yes" },
      { label: "デスクトップに「提出用」というフォルダーを作る", ok: (pc) => pc.items.some((i) => i.kind === "folder" && i.in !== "trash" && norm(i.name) === "提出用") },
      { label: "「ポスター」と「当番表」を「提出用」に入れる", ok: (pc) => { const f = pc.items.find((i) => i.kind === "folder" && i.in !== "trash" && norm(i.name) === "提出用"); return !!f && pc.item("poster")!.in === f.id && pc.item("duty")!.in === f.id; } },
      { label: "メモ帳に「準備できました」と打ち、「報告」という名前で保存する", ok: (pc) => pc.items.some((i) => i.kind === "text" && i.in !== "trash" && norm(i.name) === "報告" && (i.text ?? "").includes("準備できました")) },
      { label: "「ぶれた写真」をごみ箱に入れる", ok: (pc) => pc.item("photo")!.in === "trash" },
      { label: "シャットダウンして、ランプが消えるまで待つ", ok: (pc) => pc.root.dataset.signed === "yes" && pc.state === "off" },
    ],
    can: ["電源を入れてから切るまでを、ひとりで進める"],
    real: "となりの人が困っていたら、マウスを取らずに、言葉で教えてみましょう。説明できれば、身についています。",
  },
];

export const ROMAJI: [string, string][] = [["し", "SI"], ["ち", "TI"], ["つ", "TU"], ["ふ", "HU"], ["じ", "ZI"], ["を", "WO"], ["ん", "NN"], ["ー", "－（ほのキー）"], ["しゃ", "SYA"], ["ちょ", "TYO"], ["じゅ", "ZYU"], ["きゃ", "KYA"], ["りょ", "RYO"], ["ふぁ", "FA"], ["てぃ", "THI"], ["っ", "次の子音を2回"], ["ゃ", "LYA"], ["っだけ", "LTU"]];
