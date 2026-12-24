import { contrast, rgb } from "./check.ts";

/** 調べるページ。幅800pxと390px（スマホ）の2つを、画面の外で組み立てて見る */
export interface Page { doc: Document; view: Window; phone: Document; phoneView: Window }
interface Check { text: string; test: (p: Page) => boolean }
export interface Task {
  /** アドレスの #task= とクリアの記録に使う。あとから変えない */
  id: string;
  title: string;
  /** 学ぶこと。題名の後ろにかっこで出す */
  topic: string;
  text: string;
  /** はじめに開くほう */
  side: "html" | "css";
  html: string;
  css: string;
  checks: Check[];
  hints: string[];
  answer: { html?: string; css?: string };
}

const all = (d: Document, s: string): HTMLElement[] => [...d.body.querySelectorAll<HTMLElement>(s)];
const text = (e?: Element | null): string => (e?.textContent ?? "").replace(/\s/g, "");
/** 選んだ部品のどれか1つに、この文字がちょうど入っているか */
const has = (p: Page, s: string, want: string): boolean => all(p.doc, s).some((e) => text(e) === want.replace(/\s/g, ""));
const css = (p: Page, s: string): CSSStyleDeclaration | null => { const e = p.doc.querySelector(s); return e && p.view.getComputedStyle(e); };
const px = (v?: string): number => parseFloat(v ?? "") || 0;
const back = (p: Page, e: Element): number[] => { for (let x: Element | null = e; x; x = x.parentElement) { const c = rgb(p.view.getComputedStyle(x).backgroundColor); if (c.length < 4 || c[3] > .5) return c; } return [255, 255, 255]; };
const readable = (p: Page, s: string): boolean => { const l = all(p.doc, s); return l.length > 0 && l.every((e) => contrast(rgb(p.view.getComputedStyle(e).color), back(p, e)) >= 4.5); };
const beside = (d: Document, s: string): boolean => { const r = all(d, s).map((e) => e.getBoundingClientRect()); return r.length > 1 && r.every((b, i) => !i || (Math.abs(b.top - r[0].top) < 2 && b.left >= r[i - 1].right - 1)); };
const stacked = (d: Document, s: string): boolean => { const r = all(d, s).map((e) => e.getBoundingClientRect()); return r.length > 1 && r.every((b, i) => !i || b.top >= r[i - 1].bottom - 1); };
const gap = (d: Document, s: string): number => { const r = all(d, s).map((e) => e.getBoundingClientRect()); return Math.min(...r.slice(1).map((b, i) => b.left - r[i].right)); };

const PLAIN = "body {\n  font-family: sans-serif;\n}\n";

export const GROUPS: { title: string; tasks: Task[] }[] = [
  { title: "文章に役割をつける（HTML）", tasks: [
    { id: "festival", title: "文化祭のポスター", topic: "見出しと段落", side: "html",
      text: "文字を並べただけでは、どれが題名か分かりません。1行目を見出し（h1）、2行目を段落（p）にしましょう。",
      html: "おばけ屋敷「夜の理科室」\n3階の理科室で、10時から15時まで開いています。\n", css: PLAIN,
      checks: [{ text: "1行目が見出し（h1）になっている", test: (p) => has(p, "h1", "おばけ屋敷「夜の理科室」") }, { text: "2行目が段落（p）になっている", test: (p) => has(p, "p", "3階の理科室で、10時から15時まで開いています。") }],
      hints: ["始まりの <h1> と終わりの </h1> で、文字をはさみます。", "2行目は <p> と </p> ではさみます。"],
      answer: { html: "<h1>おばけ屋敷「夜の理科室」</h1>\n<p>3階の理科室で、10時から15時まで開いています。</p>\n" } },
    { id: "ramen", title: "ラーメン屋のメニュー", topic: "箇条書き", side: "html",
      text: "3つのラーメンが1行につながって見えます。箇条書き（ul と li）にして、1つずつ並べましょう。",
      html: "<h1>本日のラーメン</h1>\n\nしょうゆ 750円\nみそ 800円\n塩 750円\n", css: PLAIN,
      checks: [{ text: "3つの品が、それぞれ li に入っている", test: (p) => ["しょうゆ 750円", "みそ 800円", "塩 750円"].every((t) => has(p, "li", t)) }, { text: "li の全体を ul で囲んでいる", test: (p) => all(p.doc, "li").length >= 3 && all(p.doc, "li").every((e) => e.parentElement?.tagName === "UL") }],
      hints: ["1つの品は <li>しょうゆ 750円</li> のように書きます。", "3つの li の前に <ul>、後ろに </ul> を書きます。"],
      answer: { html: "<h1>本日のラーメン</h1>\n\n<ul>\n  <li>しょうゆ 750円</li>\n  <li>みそ 800円</li>\n  <li>塩 750円</li>\n</ul>\n" } },
    { id: "noodle", title: "カップ麺の作り方", topic: "番号つきの箇条書き", side: "html",
      text: "順番が大事な手順は、番号をつけると伝わります。1. 2. 3. と自動で番号がつくようにしましょう。",
      html: "<h1>カップ麺の作り方</h1>\n\n<ul>\n  <li>ふたを半分まで開ける</li>\n  <li>お湯を線まで入れる</li>\n</ul>\n", css: PLAIN,
      checks: [{ text: "番号つきの箇条書き（ol）になっている", test: (p) => all(p.doc, "ol > li").length >= 2 && !all(p.doc, "ul").length }, { text: "3つ目に「3分待つ」を足した", test: (p) => text(all(p.doc, "li")[2]) === "3分待つ" }],
      hints: ["ul を ol に変えると、番号がつきます。始まりと終わりの両方を直します。", "最後の li の下に、<li>3分待つ</li> を足します。"],
      answer: { html: "<h1>カップ麺の作り方</h1>\n\n<ol>\n  <li>ふたを半分まで開ける</li>\n  <li>お湯を線まで入れる</li>\n  <li>3分待つ</li>\n</ol>\n" } },
    { id: "cat", title: "迷子のネコのはり紙", topic: "画像と説明文", side: "html",
      text: "迷子のネコをさがすページです。cat.svg の絵を入れて、絵が見えない人にも特徴が伝わる説明（alt）をつけましょう。",
      html: "<h1>ネコをさがしています</h1>\n\n<p>名前はミケです。見かけた人は、2年1組まで教えてください。</p>\n", css: PLAIN + "\nimg {\n  width: 300px;\n}\n",
      checks: [{ text: "cat.svg の絵が出ている", test: (p) => all(p.doc, "img").some((e) => e.dataset.file === "cat.svg") }, { text: "alt に、色か模様か首輪のことを書いた", test: (p) => all(p.doc, "img").some((e) => { const a = (e as HTMLImageElement).alt; return e.dataset.file === "cat.svg" && a.length >= 6 && !/絵の説明/.test(a) && /色|白|茶|黒|赤|オレンジ|三毛|模様|もよう|ぶち|首輪|鈴/.test(a); }) }],
      hints: ["絵は <img src=\"cat.svg\" alt=\"説明\"> で出します。「画像」のタブで絵を押しても入ります。", "alt には、電話で相手に伝えるつもりで、見た目を書きます。例：赤い首輪の、白と茶色のネコ"],
      answer: { html: "<h1>ネコをさがしています</h1>\n\n<img src=\"cat.svg\" alt=\"赤い首輪をつけた、白と茶色のネコ\">\n\n<p>名前はミケです。見かけた人は、2年1組まで教えてください。</p>\n" } },
    { id: "bus", title: "バスの時刻表", topic: "表", side: "html",
      text: "駅前のバス停の時刻表です。8時台の行（05分、25分、45分）を足して、完成させましょう。",
      html: "<h1>駅前バス停</h1>\n\n<table>\n  <tr><th>時</th><th>分</th></tr>\n  <tr><td>7</td><td>10 30 50</td></tr>\n</table>\n", css: PLAIN + "\nth, td {\n  border: 1px solid #5b6478;\n  padding: 8px 20px;\n}\n",
      checks: [{ text: "表が3行になっている", test: (p) => all(p.doc, "table tr").length === 3 }, { text: "最後の行に「8」と「05 25 45」が分かれて入っている", test: (p) => { const c = [...(all(p.doc, "table tr")[2]?.querySelectorAll("td") ?? [])]; return c.length === 2 && text(c[0]) === "8" && text(c[1]) === "052545"; } }],
      hints: ["<tr> が1行、<td> が1マスです。", "7時の行をまねて、その下に1行足します。"],
      answer: { html: "<h1>駅前バス停</h1>\n\n<table>\n  <tr><th>時</th><th>分</th></tr>\n  <tr><td>7</td><td>10 30 50</td></tr>\n  <tr><td>8</td><td>05 25 45</td></tr>\n</table>\n" } },
    { id: "club", title: "部活紹介の目次", topic: "リンク", side: "html",
      text: "長い部活紹介です。目次の「入部するには」も、押すとその見出しへ飛ぶリンクにしましょう。",
      html: "<h1>天文部</h1>\n\n<ul>\n  <li><a href=\"#work\">ふだんの活動</a></li>\n  <li>入部するには</li>\n</ul>\n\n<h2 id=\"work\">ふだんの活動</h2>\n<p>月に1回、学校の屋上で星を見ます。</p>\n\n<h2 id=\"join\">入部するには</h2>\n<p>火曜の放課後、地学室に来てください。</p>\n",
      css: PLAIN + "\np {\n  margin-bottom: 300px;\n}\n",
      checks: [{ text: "目次の「入部するには」がリンクになっている", test: (p) => has(p, "li a", "入部するには") }, { text: "押すと「入部するには」の見出しに飛ぶ", test: (p) => all(p.doc, "a").some((a) => { const to = a.getAttribute("href") ?? ""; return text(a) === "入部するには" && to.length > 1 && to.startsWith("#") && text(p.doc.getElementById(to.slice(1))) === "入部するには"; }) }],
      hints: ["1つ目のリンクの # の後ろと、見出しの id を見比べます。", "入部の見出しの id は join です。リンクの行き先は #join になります。"],
      answer: { html: "<h1>天文部</h1>\n\n<ul>\n  <li><a href=\"#work\">ふだんの活動</a></li>\n  <li><a href=\"#join\">入部するには</a></li>\n</ul>\n\n<h2 id=\"work\">ふだんの活動</h2>\n<p>月に1回、学校の屋上で星を見ます。</p>\n\n<h2 id=\"join\">入部するには</h2>\n<p>火曜の放課後、地学室に来てください。</p>\n" } },
    { id: "notice", title: "くずれたお知らせ", topic: "まちがい探し", side: "html",
      text: "体育祭のお知らせが、全部大きな文字になってしまいました。まちがいは2か所あります。見つけて直しましょう。",
      html: "<h1>体育祭のお知らせ<h1>\n<p>10月3日、雨のときは次の日に行います。</p>\n\n<h2>持ち物</h2>\n<ul>\n  <li>はちまき</li>\n  <li>水とう\n</ul>\n", css: PLAIN,
      checks: [{ text: "h1 が題名だけになっている", test: (p) => all(p.doc, "h1").length === 1 && has(p, "h1", "体育祭のお知らせ") }, { text: "段落（p）が h1 の外にある", test: (p) => has(p, "p", "10月3日、雨のときは次の日に行います。") && !all(p.doc, "h1 p").length }, { text: "持ち物が2つとも li に入っている", test: (p) => has(p, "li", "はちまき") && has(p, "li", "水とう") }],
      hints: ["終わりのタグには / がつきます。1行目を見てみましょう。", "「できあがり」に出る赤い枠の行番号も手がかりになります。"],
      answer: { html: "<h1>体育祭のお知らせ</h1>\n<p>10月3日、雨のときは次の日に行います。</p>\n\n<h2>持ち物</h2>\n<ul>\n  <li>はちまき</li>\n  <li>水とう</li>\n</ul>\n" } },
  ] },
  { title: "見た目を整える（CSS）", tasks: [
    { id: "coupon", title: "読めないクーポン", topic: "文字と背景の色", side: "css",
      text: "黄色の背景に白い文字で、割引の中身が読めません。文字の色か背景の色を変えて、読めるようにしましょう。",
      html: "<div class=\"coupon\">\n  <h1>ポテト 100円引き</h1>\n  <p>今週の金曜日まで</p>\n</div>\n", css: PLAIN + "\n.coupon {\n  color: #ffffff;\n  background-color: #ffe066;\n  padding: 24px;\n}\n",
      checks: [{ text: "文字と背景の明るさの差が十分ある（4.5倍以上）", test: (p) => readable(p, ".coupon h1, .coupon p") }, { text: "背景に、白以外の色がついている", test: (p) => { const e = p.doc.querySelector(".coupon"); return Boolean(e) && back(p, e!).slice(0, 3).some((v) => v < 250); } }],
      hints: ["color が文字の色、background-color が背景の色です。", "明るい背景には暗い文字を合わせます。例：color: #3b2a00;"],
      answer: { css: PLAIN + "\n.coupon {\n  color: #3b2a00;\n  background-color: #ffe066;\n  padding: 24px;\n}\n" } },
    { id: "library", title: "ぎゅうぎゅうの利用案内", topic: "行の間と余白", side: "css",
      text: "図書館の利用案内が、文字も行もつまっていて読みにくいです。文字の大きさ、行の間、内側の余白を直しましょう。",
      html: "<h1>図書館の使い方</h1>\n<p>本は1人5冊まで、2週間借りられます。返すのが遅れそうなときは、期限の前にカウンターで相談してください。次に待っている人がいなければ、もう1週間のばせます。</p>\n<p>自習の席は、放課後から18時まで使えます。食べ物は持ちこめませんが、ふたのついた飲み物は大丈夫です。</p>\n",
      css: "body {\n  font-family: sans-serif;\n  font-size: 11px;\n  line-height: 1;\n  padding: 0;\n  margin: 0;\n}\n",
      checks: [{ text: "本文の文字が16px以上", test: (p) => all(p.doc, "p").length > 0 && all(p.doc, "p").every((e) => px(p.view.getComputedStyle(e).fontSize) >= 16) }, { text: "行の間が1.5倍以上", test: (p) => { const s = css(p, "p"); return px(s?.lineHeight) / px(s?.fontSize) >= 1.49; } }, { text: "ページの内側の余白が16px以上", test: (p) => { const r = p.doc.querySelector("p")?.getBoundingClientRect(); return Boolean(r) && r!.left >= 16; } }],
      hints: ["body の中の数字を変えます。まず font-size: 16px; にしてみましょう。", "line-height: 1.8; は、文字の高さの1.8倍という意味です。余白は padding: 24px; のように書きます。"],
      answer: { css: "body {\n  font-family: sans-serif;\n  font-size: 16px;\n  line-height: 1.8;\n  padding: 24px;\n  margin: 0;\n}\n" } },
    { id: "ticket", title: "ライブのチケット", topic: "枠と角の丸み", side: "css",
      text: "文字だけのチケットに、線の枠、丸い角、内側の余白をつけて、本物らしくしましょう。",
      html: "<div class=\"ticket\">\n  <h1>放課後バンド 冬のライブ</h1>\n  <p>12月20日 16時 体育館</p>\n</div>\n", css: PLAIN + "\n.ticket {\n  background-color: #fff1e0;\n}\n",
      checks: [{ text: "2px以上の枠線（border）がある", test: (p) => { const s = css(p, ".ticket"); return px(s?.borderTopWidth) >= 2 && px(s?.borderLeftWidth) >= 2; } }, { text: "角が丸い（border-radius が8px以上）", test: (p) => px(css(p, ".ticket")?.borderTopLeftRadius) >= 8 }, { text: "内側の余白（padding）が16px以上", test: (p) => { const s = css(p, ".ticket"); return px(s?.paddingLeft) >= 16 && px(s?.paddingTop) >= 16; } }],
      hints: ["枠線は、太さ、種類、色の順に書きます。例：border: 3px solid #c8372d;", ".ticket の { } の中に、border-radius: 12px; と padding: 20px; も足します。"],
      answer: { css: PLAIN + "\n.ticket {\n  background-color: #fff1e0;\n  border: 3px solid #c8372d;\n  border-radius: 12px;\n  padding: 20px;\n}\n" } },
    { id: "sale", title: "セールの値札だけ赤く", topic: "クラス", side: "html",
      text: "3つの商品のうち、スニーカーだけがセール中です。HTMLで目印（class=\"sale\"）をつけて、CSSの .sale をその1つだけに効かせましょう。",
      html: "<h1>週末のお店</h1>\n\n<ul>\n  <li>Tシャツ 1500円</li>\n  <li>スニーカー 2900円</li>\n  <li>リュック 3800円</li>\n</ul>\n", css: PLAIN + "\n.sale {\n  color: #c62828;\n  font-weight: bold;\n}\n",
      checks: [{ text: "スニーカーに sale の目印がついている", test: (p) => all(p.doc, "li").some((e) => /スニーカー/.test(text(e)) && (e.matches(".sale") || Boolean(e.querySelector(".sale")))) }, { text: "ほかの2つの色は変わっていない", test: (p) => { const l = all(p.doc, "li"), s = l.filter((e) => /スニーカー/.test(text(e))), rest = l.filter((e) => !s.includes(e)), c = (e: Element): string => p.view.getComputedStyle(e.querySelector(".sale") ?? e).color; return s.length === 1 && rest.length === 2 && rest.every((e) => c(e) !== c(s[0])); } }],
      hints: ["始まりのタグの中に書きます。例：<li class=\"sale\">", "CSSでは、クラスの名前の前に . をつけます。CSSのタブで確かめましょう。"],
      answer: { html: "<h1>週末のお店</h1>\n\n<ul>\n  <li>Tシャツ 1500円</li>\n  <li class=\"sale\">スニーカー 2900円</li>\n  <li>リュック 3800円</li>\n</ul>\n" } },
    { id: "start", title: "ゲームのスタートボタン", topic: "マウスを乗せたとき", side: "css",
      text: "スタートボタンに、マウスを乗せると背景の色が変わるしかけをつけましょう。押せることが伝わります。",
      html: "<h1>星あつめ</h1>\n<button class=\"start\">スタート</button>\n", css: PLAIN + "\n.start {\n  color: #ffffff;\n  background-color: #1f6f9f;\n  font-size: 24px;\n  padding: 12px 32px;\n  border: none;\n  border-radius: 8px;\n}\n",
      checks: [{ text: ".start:hover の指定がある", test: (p) => hover(p) !== null }, { text: "乗せたときの背景が、ふだんと違う色", test: (p) => { const c = hover(p), s = css(p, ".start"); return Boolean(c && s) && c !== s!.backgroundColor; } }],
      hints: [":hover は「マウスが乗っている間だけ」という意味です。", ".start の } の下に、.start:hover { background-color: #14506f; } を足します。"],
      answer: { css: PLAIN + "\n.start {\n  color: #ffffff;\n  background-color: #1f6f9f;\n  font-size: 24px;\n  padding: 12px 32px;\n  border: none;\n  border-radius: 8px;\n}\n\n.start:hover {\n  background-color: #14506f;\n}\n" } },
  ] },
  { title: "配置を考える（レイアウト）", tasks: [
    { id: "profile", title: "まん中のプロフィール", topic: "幅と中央ぞろえ", side: "css",
      text: "プロフィールのカードが、画面いっぱいに広がっています。幅を決めて、左右のまん中に置きましょう。",
      html: "<div class=\"card\">\n  <h1>ソラ</h1>\n  <p>写真部。空と猫をよく撮ります。</p>\n</div>\n", css: PLAIN + "\n.card {\n  background-color: #e3f1f8;\n  padding: 20px;\n}\n",
      checks: [{ text: "カードの幅が500px以下", test: (p) => { const w = p.doc.querySelector(".card")?.getBoundingClientRect().width ?? 0; return w > 100 && w <= 500; } }, { text: "左右のあきが同じ", test: (p) => { const r = p.doc.querySelector(".card")?.getBoundingClientRect(), w = p.doc.documentElement.clientWidth; return Boolean(r) && r!.left > 100 && Math.abs(r!.left - (w - r!.right)) < 4; } }],
      hints: ["幅は max-width: 400px; のように決めます。", "margin: 0 auto; と書くと、左右の余白が自動で同じになります。"],
      answer: { css: PLAIN + "\n.card {\n  background-color: #e3f1f8;\n  padding: 20px;\n  max-width: 400px;\n  margin: 0 auto;\n}\n" } },
    { id: "photos", title: "写真を横に並べる", topic: "フレックス", side: "css",
      text: "旅行の写真が縦に並んでいて、比べにくいです。3枚を横に並べて、間をあけましょう。",
      html: "<h1>3つの思い出</h1>\n\n<div class=\"photos\">\n  <div><img src=\"aquarium.svg\" alt=\"水族館で見た2匹の魚\"></div>\n  <div><img src=\"guitar.svg\" alt=\"駅前で聞いたギター\"></div>\n  <div><img src=\"ramen.svg\" alt=\"最後に食べたラーメン\"></div>\n</div>\n", css: PLAIN + "\n.photos {\n\n}\n\nimg {\n  width: 100%;\n}\n",
      checks: [{ text: "3枚が横に並んでいる", test: (p) => all(p.doc, ".photos img").length === 3 && beside(p.doc, ".photos img") }, { text: "写真の間が8px以上あいている", test: (p) => beside(p.doc, ".photos img") && gap(p.doc, ".photos img") >= 8 }],
      hints: ["囲んでいる .photos に display: flex; と書くと、中の部品が横に並びます。", "間は gap: 12px; で決めます。"],
      answer: { css: PLAIN + "\n.photos {\n  display: flex;\n  gap: 12px;\n}\n\nimg {\n  width: 100%;\n}\n" } },
    { id: "phone", title: "スマホで読めるコース案内", topic: "画面の幅に合わせる", side: "css",
      text: "パソコンでは見やすい3つのコースが、スマホではせまくなります。幅450px以下のときだけ、縦に並ぶようにしましょう。「スマホの幅で見る」で確かめられます。",
      html: "<h1>修学旅行のコース</h1>\n\n<div class=\"courses\">\n  <div>海のコース。水族館と港を歩きます。</div>\n  <div>山のコース。ロープウェイで展望台へ。</div>\n  <div>町のコース。市場で昼ごはんを食べます。</div>\n</div>\n",
      css: PLAIN + "\n.courses {\n  display: flex;\n  gap: 12px;\n}\n\n.courses div {\n  flex: 1;\n  background-color: #e3f1f8;\n  padding: 16px;\n}\n\n@media (max-width: 450px) {\n  .courses {\n\n  }\n}\n",
      checks: [{ text: "スマホの幅で、縦に並ぶ", test: (p) => all(p.phone, ".courses div").length === 3 && stacked(p.phone, ".courses div") }, { text: "パソコンの幅では、横に並んだまま", test: (p) => beside(p.doc, ".courses div") }],
      hints: ["@media (max-width: 450px) { } の中は、幅が450px以下のときだけ効きます。", "その中の .courses に flex-direction: column; と書くと、縦に並びます。"],
      answer: { css: PLAIN + "\n.courses {\n  display: flex;\n  gap: 12px;\n}\n\n.courses div {\n  flex: 1;\n  background-color: #e3f1f8;\n  padding: 16px;\n}\n\n@media (max-width: 450px) {\n  .courses {\n    flex-direction: column;\n  }\n}\n" } },
  ] },
  { title: "まとめ", tasks: [
    { id: "check", title: "だれでも読めるページに直す", topic: "アクセシビリティ", side: "html",
      text: "カフェのページを、目の見えにくい人や読み上げを使う人にも伝わるように直しましょう。HTMLとCSSの両方に直す所があります。",
      html: "<h1>ひだまりカフェ</h1>\n<img src=\"guitar.svg\">\n<h1>土曜の夜は、ギターの演奏</h1>\n<p>18時から、小さな音楽会を開きます。</p>\n", css: "body {\n  font-family: sans-serif;\n  color: #b8b8b8;\n  background-color: #ffffff;\n}\n\nimg {\n  width: 300px;\n}\n",
      checks: [{ text: "h1 は店の名前だけで、演奏の見出しは h2", test: (p) => all(p.doc, "h1").length === 1 && has(p, "h1", "ひだまりカフェ") && has(p, "h2", "土曜の夜は、ギターの演奏") }, { text: "画像に4文字以上の説明（alt）がある", test: (p) => { const i = all(p.doc, "img") as HTMLImageElement[]; return i.length > 0 && i.every((e) => e.alt.trim().length >= 4 && !/絵の説明/.test(e.alt)); } }, { text: "文字と背景の明るさの差が十分ある", test: (p) => readable(p, "h1, h2, p") }],
      hints: ["h1 は1ページに1つだけです。2つ目は、始まりと終わりの両方を h2 にします。", "img の中に alt=\"木のギター\" のように足します。", "CSSの color を、#333333 のような暗い色にします。"],
      answer: { html: "<h1>ひだまりカフェ</h1>\n<img src=\"guitar.svg\" alt=\"木でできた茶色のギター\">\n<h2>土曜の夜は、ギターの演奏</h2>\n<p>18時から、小さな音楽会を開きます。</p>\n", css: "body {\n  font-family: sans-serif;\n  color: #333333;\n  background-color: #ffffff;\n}\n\nimg {\n  width: 300px;\n}\n" } },
  ] },
];
/** マウスを乗せたときの背景の色。指定がなければ null */
function hover(p: Page): string | null {
  for (const sheet of p.doc.styleSheets) for (const rule of sheet.cssRules) {
    if (!("selectorText" in rule)) continue;
    const r = rule as CSSStyleRule, button = p.doc.querySelector(".start");
    if (!/:hover/.test(r.selectorText) || !button?.matches(r.selectorText.replaceAll(":hover", ""))) continue;
    const box = p.doc.createElement("i"); box.style.color = r.style.backgroundColor; p.doc.body.append(box);
    const c = r.style.backgroundColor && p.view.getComputedStyle(box).color; box.remove();
    if (c) return c;
  }
  return null;
}
export const TASKS = GROUPS.flatMap((g) => g.tasks);
export const nameOf = (t: Task): string => `${TASKS.indexOf(t) + 1}. ${t.title}（${t.topic}）`;
