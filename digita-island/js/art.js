// 相談で使うイラスト（コードで描いた絵）。あやしい所さがしの「場面」と、並べかえカードの小さな図。
// 場面は ART[名前](B) で HTML を返す。B(key, 位置, 中身) は、データの parts の key に対応するタップできるボタンを作る。
// 位置は {l, t, w, h}（絵の左上からの％）。位置を省くと、文章の中にそのまま置くボタンになる。
window.ART = (() => {
  const pin = '<svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true"><path d="M6 0a6 6 0 0 1 6 6c0 4.5-6 10-6 10S0 10.5 0 6a6 6 0 0 1 6-6z" fill="#e53935"/><circle cx="6" cy="6" r="2.4" fill="#fff"/></svg>';
  const heart = '<svg viewBox="0 0 24 22" width="22" height="20" aria-hidden="true"><path d="M12 21S1 14 1 7a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 7-11 14-11 14z" fill="#e53935"/></svg>';
  const bubble = '<svg viewBox="0 0 24 22" width="22" height="20" aria-hidden="true"><path d="M3 3h18v12H9l-5 4v-4H3z" fill="none" stroke="#3b3226" stroke-width="2" stroke-linejoin="round"/></svg>';
  const share = '<svg viewBox="0 0 24 22" width="22" height="20" aria-hidden="true"><path d="M3 11l18-8-6 18-3-7z" fill="none" stroke="#3b3226" stroke-width="2" stroke-linejoin="round"/></svg>';
  const head = (name, color, time) => `<div class="sns-head"><span class="sns-ava" style="background:${color}"></span><b>${name}</b><span class="sns-time">${time}</span></div>`;

  // ミミの投稿（単元1・1回目）：玄関の前の写真
  const mimiPost = B => `<div class="sns">
    ${head("mimi_usagi", "#f4b6c2", "1時間前")}
    <div class="sns-geo">${pin} ${B("geo", null, "みなと町3丁目付近　（位置情報：オン）")}</div>
    <div class="scene">
      <svg viewBox="0 0 300 300" class="scene-svg" aria-hidden="true">
        <rect width="300" height="300" fill="#bfe3f2"/>
        <rect y="70" width="300" height="230" fill="#f3e6d2"/>
        <rect x="95" y="105" width="110" height="160" fill="#c98a5a"/><rect x="105" y="115" width="90" height="140" fill="#b07445"/>
        <circle cx="185" cy="190" r="5" fill="#ffd84d"/>
        <rect x="215" y="120" width="60" height="45" fill="#cfeefa" stroke="#fff" stroke-width="5"/>
        <rect y="265" width="300" height="35" fill="#cfc7b8"/>
        <rect x="38" y="20" width="16" height="250" fill="#8a8f96"/><rect x="20" y="40" width="52" height="6" fill="#6a6f76"/>
        <rect x="14" y="106" width="64" height="48" rx="3" fill="#2f5fd0"/><text x="46" y="126" font-size="14" fill="#fff" text-anchor="middle" font-weight="800">みなと町</text><text x="46" y="146" font-size="16" fill="#fff" text-anchor="middle" font-weight="800">3-5</text>
        <ellipse cx="150" cy="235" rx="34" ry="36" fill="#f4b6c2"/><path d="M118 230 q32 30 64 0 v35 q-32 14 -64 0z" fill="#9ad0f5"/>
        <circle cx="150" cy="180" r="32" fill="#f4b6c2"/><ellipse cx="136" cy="130" rx="8" ry="24" fill="#f4b6c2"/><ellipse cx="164" cy="130" rx="8" ry="24" fill="#f4b6c2"/>
        <circle cx="140" cy="178" r="3.5" fill="#3b3226"/><circle cx="160" cy="178" r="3.5" fill="#3b3226"/><path d="M144 190 q6 6 12 0" stroke="#3b3226" stroke-width="2" fill="none"/>
        <path d="M184 215 l14 -32 M184 215 l4 -34" stroke="#f4b6c2" stroke-width="8" stroke-linecap="round"/>
        <circle cx="250" cy="215" r="30" fill="#f2f2ee" stroke="#c9c9c2" stroke-width="2"/><path d="M226 196 l-4 -20 l16 10z M274 196 l4 -20 l-16 10z" fill="#f2f2ee" stroke="#c9c9c2" stroke-width="2"/>
        <circle cx="241" cy="213" r="3" fill="#3b3226"/><circle cx="259" cy="213" r="3" fill="#3b3226"/><path d="M244 224 q6 5 12 0" stroke="#3b3226" stroke-width="2" fill="none"/>
        <rect x="224" y="245" width="52" height="40" rx="14" fill="#f2f2ee"/>
      </svg>
      ${B("pole", { l: 4, t: 35, w: 23, h: 17 })}
      ${B("friend", { l: 72, t: 56, w: 26, h: 42 })}
    </div>
    <div class="sns-acts">${heart}${bubble}${share}${B("likes", null, "いいね 128件")}</div>
    <p class="sns-cap"><b>mimi_usagi</b> 新しいワンピース買った！ ${B("school", null, "#みなと高校1年")} ${B("oshare", null, "#おしゃれ")}</p>
  </div>`;

  // ミミの動画投稿（単元1・2回目）：駅のホームの1コマ
  const mimiVideo = B => `<div class="sns">
    ${head("mimi_usagi", "#f4b6c2", "3時間前・動画")}
    <div class="scene">
      <svg viewBox="0 0 320 200" class="scene-svg" aria-hidden="true">
        <rect width="320" height="200" fill="#d9eef7"/>
        <rect y="140" width="320" height="60" fill="#b8b8b0"/><rect y="140" width="320" height="6" fill="#ffd84d"/>
        <rect x="10" y="30" width="120" height="110" fill="#9fc6d8" stroke="#6a7a86" stroke-width="6"/>
        <g opacity=".55" transform="translate(130 0) scale(-1 1)"><rect x="20" y="60" width="100" height="26" fill="#2e9e44"/><text x="70" y="78" font-size="13" fill="#fff" text-anchor="middle" font-weight="800">コンビニ みなと店</text><rect x="20" y="86" width="100" height="40" fill="#f2f2ee"/></g>
        <rect x="150" y="31" width="70" height="22" rx="3" fill="#2f5d9e"/><text x="185" y="47" font-size="15" fill="#fff" text-anchor="middle" font-weight="800">みなと駅</text>
        <ellipse cx="190" cy="140" rx="24" ry="26" fill="#f4b6c2"/><circle cx="190" cy="104" r="22" fill="#f4b6c2"/><ellipse cx="180" cy="72" rx="6" ry="16" fill="#f4b6c2"/><ellipse cx="200" cy="72" rx="6" ry="16" fill="#f4b6c2"/>
        <circle cx="183" cy="102" r="2.6" fill="#3b3226"/><circle cx="197" cy="102" r="2.6" fill="#3b3226"/>
        <circle cx="268" cy="40" r="16" fill="#ff8aa0"/><circle cx="292" cy="52" r="14" fill="#7fd0e8"/><path d="M268 56 v40 M292 66 v30" stroke="#888" stroke-width="1.5"/>
        <rect x="218" y="80" width="100" height="36" rx="4" fill="#fff"/><text x="268" y="94" font-size="11" fill="#e53935" text-anchor="middle" font-weight="800">HAPPY BIRTHDAY</text><text x="268" y="111" font-size="15" fill="#3b3226" text-anchor="middle" font-weight="800">5/3 ミミ</text>
        <ellipse cx="258" cy="168" rx="22" ry="14" fill="#c98a5a"/><circle cx="236" cy="155" r="12" fill="#c98a5a"/><ellipse cx="228" cy="148" rx="5" ry="9" fill="#8a5a3b"/><circle cx="233" cy="153" r="2" fill="#3b3226"/>
        <rect x="229" y="162" width="48" height="19" rx="3" fill="#ffd84d"/><text x="253" y="176" font-size="14" fill="#3b3226" text-anchor="middle" font-weight="800">ココア</text>
        <rect x="46" y="5" width="258" height="24" rx="4" fill="rgba(0,0,0,.6)"/><text x="175" y="22" font-size="14" fill="#fff" text-anchor="middle" font-weight="800">毎朝7:40、みなと駅の東口を通るよ！</text>
        <circle cx="16" cy="186" r="7" fill="#fff" opacity=".85"/><path d="M13 182 l7 4 -7 4z" fill="#3b3226"/><rect x="30" y="184" width="280" height="4" rx="2" fill="rgba(255,255,255,.6)"/><rect x="30" y="184" width="90" height="4" rx="2" fill="#e53935"/>
      </svg>
      ${B("time", { l: 14, t: 2, w: 82, h: 13 })}
      ${B("reflect", { l: 3, t: 14, w: 38, h: 58 })}
      ${B("birthday", { l: 71, t: 10, w: 28, h: 48 })}
      ${B("dog", { l: 69, t: 70, w: 27, h: 22 })}
    </div>
    <p class="sns-cap"><b>mimi_usagi</b> 毎朝の通学ルーティン紹介！ ${B("asagohan", null, "#朝ごはん")}</p>
    <div class="sns-geo">${B("public", null, "公開範囲：全体に公開")}</div>
  </div>`;

  // ケロのところに回ってきた投稿（単元1・1回目）：崩れた橋の写真
  const keroPost = B => `<div class="sns">
    ${head("shima_news_now", "#9aa0a8", "15分前")}
    <p class="sns-text">${B("kakusan", null, "【拡散希望】")}明日、島の橋が崩れるらしい！${B("source", null, "友だちの友だちが言ってた。")}早くみんなに知らせて！</p>
    <div class="scene">
      <svg viewBox="0 0 300 190" class="scene-svg" aria-hidden="true">
        <rect width="300" height="190" fill="#a9a9a2"/><rect y="0" width="300" height="80" fill="#8f9aa3"/>
        <rect y="120" width="300" height="70" fill="#5b7f95"/><path d="M0 140 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#9fc6d8" stroke-width="3" fill="none"/>
        <path d="M0 95 h120 l10 14 l-8 4 l6 10 h-128z" fill="#6a5a4a"/><path d="M300 95 h-110 l-12 18 l10 4 l-4 8 h116z" fill="#6a5a4a"/>
        <rect x="0" y="84" width="122" height="5" fill="#8a7a6a"/><rect x="186" y="84" width="114" height="5" fill="#8a7a6a"/>
        <path d="M128 112 l6 22 M134 116 l-6 18 M176 118 l4 16" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/>
        <rect x="0" y="0" width="300" height="190" fill="none" stroke="#3b3226" stroke-width="2"/>
      </svg>
      ${B("photo", { l: 2, t: 3, w: 96, h: 94 })}
    </div>
    <div class="sns-acts">${heart}${bubble}${share}${B("likes", null, "いいね 2.3万・リポスト 1.8万")}</div>
    <p class="sns-cap">${B("tag", null, "#デジタ島")}</p>
  </div>`;

  // ケロが見たニュース記事（単元1・2回目）：縦軸が45%から始まるグラフ
  const keroNews = B => `<div class="news">
    <div class="news-bar">しまニュース <span>くらし・話題</span></div>
    <h3 class="news-h">${B("headline", null, "島のカエルの半分以上がスマホ依存！")}</h3>
    <p>${B("survey", null, "アンケートに答えた20匹のうち11匹が「スマホをよく使う」と回答。")}</p>
    <div class="scene news-chart">
      <svg viewBox="0 0 300 190" class="scene-svg" aria-hidden="true">
        <rect width="300" height="190" fill="#ffffff"/>
        <text x="150" y="19" font-size="16" text-anchor="middle" font-weight="800" fill="#3b3226">スマホを使う割合</text>
        <line x1="60" y1="30" x2="60" y2="160" stroke="#3b3226" stroke-width="2"/><line x1="60" y1="160" x2="280" y2="160" stroke="#3b3226" stroke-width="2"/>
        <text x="54" y="164" font-size="15" text-anchor="end" fill="#3b3226">45%</text><text x="54" y="99" font-size="15" text-anchor="end" fill="#3b3226">50%</text><text x="54" y="34" font-size="15" text-anchor="end" fill="#3b3226">55%</text>
        <line x1="60" y1="95" x2="280" y2="95" stroke="#ddd"/><line x1="60" y1="30" x2="280" y2="30" stroke="#ddd"/>
        <rect x="90" y="30" width="60" height="130" fill="#e53935"/><rect x="190" y="156" width="60" height="4" fill="#5c8fbf"/>
        <text x="106" y="178" font-size="14" text-anchor="middle" fill="#3b3226">よく使う 55%</text><text x="222" y="178" font-size="14" text-anchor="middle" fill="#3b3226">あまり使わない 45%</text>
      </svg>
      ${B("graph", { l: 2, t: 8, w: 22, h: 82 })}
    </div>
    <p>${B("expert", null, "専門家によると「とても危険」とのこと。")}（名前や所属は書かれていない）</p>
    <p class="news-foot">${B("date", null, "2026年12月")}　${B("src", null, "出典：島の役場 アンケート結果ページ")}</p>
  </div>`;

  // 並べかえカード用の小さな図（音のデジタル化）。順番がわからないよう「何をするか」だけを描く
  const wave = 'M4 30 C14 4 24 4 34 30 S54 56 64 30 S84 4 94 30';
  const pics = {
    mic: `<svg viewBox="0 0 100 60" aria-hidden="true"><rect x="10" y="12" width="16" height="26" rx="8" fill="#5a626c"/><path d="M6 30 q12 16 24 0 M18 44 v8" stroke="#5a626c" stroke-width="3" fill="none"/><path d="M40 30 C48 10 56 10 62 30 S78 50 86 30" stroke="#5c8fbf" stroke-width="3" fill="none"/></svg>`,
    sample: `<svg viewBox="0 0 100 60" aria-hidden="true"><path d="${wave}" stroke="#b8c4d0" stroke-width="2" fill="none"/>${[4, 14, 24, 34, 44, 54, 64, 74, 84, 94].map((x, i) => `<line x1="${x}" y1="58" x2="${x}" y2="2" stroke="#ddd"/><circle cx="${x}" cy="${30 - 22 * Math.sin((x - 4) / 60 * 2 * Math.PI)}" r="3.5" fill="#e53935"/>`).join("")}</svg>`,
    quant: `<svg viewBox="0 0 100 60" aria-hidden="true">${[10, 20, 30, 40, 50].map(y => `<line x1="0" y1="${y}" x2="100" y2="${y}" stroke="#ddd"/>`).join("")}${[4, 14, 24, 34, 44, 54, 64, 74, 84, 94].map(x => { const y = Math.round((30 - 22 * Math.sin((x - 4) / 60 * 2 * Math.PI)) / 10) * 10; return `<rect x="${x - 4}" y="${y}" width="8" height="${60 - y}" fill="#7fb0d6"/>`; }).join("")}</svg>`,
    code: `<svg viewBox="0 0 100 60" aria-hidden="true"><text x="50" y="26" font-size="15" text-anchor="middle" font-family="monospace" font-weight="800" fill="#3b3226">0110 1011</text><text x="50" y="48" font-size="15" text-anchor="middle" font-family="monospace" font-weight="800" fill="#3b3226">1001 0100</text></svg>`
  };

  return { mimiPost, mimiVideo, keroPost, keroNews, pics };
})();
