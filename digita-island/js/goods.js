// 雑貨屋で買える家具と「島のかざり」、住民からもらえる限定の記念品
// 見た目（3Dの模型）は render3d.js の furniture() にあり、アイコンもその模型から作る
window.GOODS = {
  // 雑貨屋だけで買える家具（カプセルマシンやお礼では出ない）
  furniture: [
    { id: "table", name: "丸テーブル", shape: "table", color: "#c48a56", price: 500, talk: "丸いテーブル。みんなで囲むと話がはずむ。" },
    { id: "fridge", name: "レトロ冷蔵庫", shape: "fridge", color: "#7fcfc0", price: 800, talk: "ひんやり。中には釣った魚…ではなく、ジュースが入っている。" },
    { id: "tv", name: "大きなテレビ", shape: "tv", color: "#3b3f4a", price: 1200, talk: "大きなテレビ。画素の数が多いほど、きめ細かく映る。" },
    { id: "telescope", name: "天体望遠鏡", shape: "telescope", color: "#5c78c8", price: 1500, talk: "遠くの星が見える。星の光は、何年も前に出た「過去の情報」だ。" },
    { id: "arcade", name: "ゲームきょう体", shape: "arcade", color: "#8f6ad8", price: 1800, talk: "なつかしいゲーム。色の数もデータ量も、今よりずっと少ない。" },
    { id: "fireplace", name: "だんろ", shape: "fireplace", color: "#b5654a", price: 2000, talk: "パチパチ…。見ていると落ち着く。" },
    { id: "piano", name: "グランドピアノ", shape: "piano", color: "#2f2a33", price: 2500, talk: "ピアノの音は、なめらかに変わるアナログの波だ。" },
    { id: "server", name: "ミニサーバー", shape: "server", color: "#3a4658", price: 3000, talk: "小さなサーバー。頼まれたデータを、24時間休まず送り返している。" }
  ],
  // 島のかざり：島の好きな場所に置ける（同じ物をいくつ買ってもよい）
  deco: [
    { id: "d_pot", name: "鉢植えの花", shape: "d_pot", color: "#ff8aa0", price: 200, talk: "鉢植えの花。いいにおいがする。" },
    { id: "d_sign", name: "木の立て札", shape: "d_sign", color: "#c49a6c", price: 200, talk: "「ようこそ、デジタ島へ」と書いてある。" },
    { id: "d_bench", name: "ベンチ", shape: "d_bench", color: "#b97f46", price: 300, talk: "木のベンチ。海をながめて、ひと休み。" },
    { id: "d_flag", name: "島の旗", shape: "d_flag", color: "#ff8a65", price: 300, talk: "島の旗が、風にはためいている。" },
    { id: "d_lantern", name: "ランタン", shape: "d_lantern", color: "#ffd27a", price: 400, talk: "やわらかい光のランタン。" },
    { id: "d_pinwheel", name: "かざぐるま", shape: "d_pinwheel", color: "#7fb0d6", price: 500, talk: "くるくる回る、大きなかざぐるま。" },
    { id: "d_snowman", name: "ゆきだるま", shape: "d_snowman", color: "#ffffff", price: 500, talk: "なぜかとけない、ふしぎなゆきだるま。" },
    { id: "d_balloon", name: "ふうせん", shape: "d_balloon", color: "#e36f8f", price: 600, talk: "3色のふうせん。赤・緑・青は、光の三原色だ。" },
    { id: "d_parasol", name: "パラソルの席", shape: "d_parasol", color: "#5cb8c8", price: 800, talk: "日かげがすずしい、パラソルの席。" },
    { id: "d_fish", name: "魚の石像", shape: "d_fish", color: "#a9a59c", price: 1000, talk: "りっぱな魚の石像。釣りの名人になった気分。" },
    { id: "d_antenna", name: "アンテナ塔", shape: "d_antenna", color: "#e05a4a", price: 1500, talk: "島の電波を受けとるアンテナ塔。てっぺんが赤く光っている。" },
    // 卒業証書といっしょにもらえるかざり（gift：お店では売らない）
    { id: "d_beacon", name: "つながりの灯", shape: "d_beacon", color: "#ffd84d", price: 0, gift: true, talk: "キューからもらった、小さな灯台。海のむこうの島々へ、「ここにいるよ」と光を送りつづけている。" }
  ],
  DECO_MAX: 40,   // 島に置ける数の上限（動きが重くならないように）
  // 住民の記念品：相談を解決した回ごとに1つ（1回目 ぬいぐるみ／2回目 写真／3回目 金の像）。お店では買えない
  gifts: residents => residents.flatMap(r => [
    { id: "doll_" + r.id, name: r.name + "のぬいぐるみ", shape: "doll", rarity: "R", round: 1, talk: r.name + "からもらった、手作りのぬいぐるみ。" },
    { id: "photo_" + r.id, name: r.name + "との記念写真", shape: "photo", rarity: "R", round: 2, talk: r.name + "との思い出の写真。まわりの人の許可も、ちゃんともらった。" },
    { id: "statue_" + r.id, name: "金の" + r.name + "像", shape: "statue", rarity: "SR", round: 3, talk: "相談を最後まで解決した証。金色にかがやく" + r.name + "の像。" }
  ].map(g => Object.assign(g, { color: g.shape === "statue" ? "#e6b422" : r.color, gift: r.id, res: r })))
};
