export const HTML = `<h1>推しの名前</h1>
<p>どんな推しなのか、1文で紹介しよう。</p>

<img src="aquarium.svg" alt="絵の説明を書く">

<h2>好きなところ</h2>
<ul>
  <li>1つ目</li>
  <li>2つ目</li>
</ul>
`;
export const CSS = `body {
  color: #222222;
  background-color: #ffffff;
}

h1 {
  color: #1f6f9f;
}
`;
export const SAMPLE_HTML = `<header>
  <h1>夜の水族館</h1>
  <p>あかりを落とした水そうの前は、1日の終わりにいちばん落ち着く場所です。</p>
</header>

<img src="aquarium.svg" alt="オレンジ色と黄色の魚が、青い水の中を泳いでいる絵">

<h2>好きなところ</h2>
<ul>
  <li>昼とは違う、魚の動きが見られる</li>
  <li>人が少なく、ゆっくり回れる</li>
  <li>水そうの光がきれい</li>
</ul>

<h2>はじめて行く人へ</h2>
<p class="point">入り口のすぐ右、大きな水そうから見るのがおすすめです。</p>
`;
export const SAMPLE_CSS = `body {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px;
  color: #1b2a3a;
  background-color: #eef6fa;
  font-family: sans-serif;
  line-height: 1.8;
}

h1 {
  color: #14506f;
  margin-bottom: 4px;
}

h2 {
  color: #14506f;
  border-bottom: 3px solid #ff9d47;
  margin-top: 40px;
}

img {
  width: 100%;
  border-radius: 12px;
}

.point {
  background-color: #ffffff;
  padding: 16px;
  border-radius: 8px;
}
`;
/** 押すと書きこまれる部品 */
export const HTML_PARTS: [string, string][] = [["見出し", "<h2>見出し</h2>\n"], ["段落", "<p>文章</p>\n"], ["箇条書き", "<ul>\n  <li>1つ目</li>\n  <li>2つ目</li>\n</ul>\n"], ["画像", '<img src="guitar.svg" alt="絵の説明">\n'], ["表", "<table>\n  <tr><th>項目</th><th>内容</th></tr>\n  <tr><td>場所</td><td>港のそば</td></tr>\n</table>\n"], ["まとまり", '<div class="box">\n  <p>文章</p>\n</div>\n']];
export const CSS_PARTS: [string, string][] = [["文字の色", "color: #1f6f9f;"], ["背景の色", "background-color: #eef6fa;"], ["文字の大きさ", "font-size: 18px;"], ["行の間", "line-height: 1.8;"], ["外側の余白", "margin: 24px;"], ["内側の余白", "padding: 16px;"], ["角を丸く", "border-radius: 12px;"], ["横幅", "max-width: 640px;"], ["新しい指定", "\nh2 {\n  color: #14506f;\n}\n"]];
