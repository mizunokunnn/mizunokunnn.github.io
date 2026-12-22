// 雑貨屋で買える服と帽子（単元に関係なく共通）
// slot: hat（帽子）/ top（服）　style: 形の種類（3D・アイコンの描き分けに使う）　price: 0 は最初から持っている
window.WARDROBE = [
  { id: "hat_none", slot: "hat", name: "帽子なし", style: "none", color: "#5a3a28", price: 0 },
  { id: "cap_orange", slot: "hat", name: "キャップ（オレンジ）", style: "cap", color: "#ff8a65", price: 0 },
  { id: "cap_blue", slot: "hat", name: "キャップ（ブルー）", style: "cap", color: "#4a90d9", price: 200 },
  { id: "cap_green", slot: "hat", name: "キャップ（グリーン）", style: "cap", color: "#5fae6a", price: 300 },
  { id: "knit_pink", slot: "hat", name: "ニット帽（ピンク）", style: "knit", color: "#f49ac1", price: 300 },
  { id: "straw", slot: "hat", name: "むぎわら帽子", style: "straw", color: "#e8c872", price: 400 },
  { id: "bunny", slot: "hat", name: "うさみみカチューシャ", style: "bunny", color: "#ffffff", price: 600 },
  { id: "beret", slot: "hat", name: "ベレー帽（レッド）", style: "beret", color: "#c8434f", price: 700 },
  { id: "flower", slot: "hat", name: "花かんむり", style: "flower", color: "#6fb36a", price: 900 },
  { id: "headphone", slot: "hat", name: "ヘッドホン", style: "headphone", color: "#3b3f4a", price: 1200 },
  { id: "crown", slot: "hat", name: "おうかん", style: "crown", color: "#f2c230", price: 1500 },
  { id: "tee_blue", slot: "top", name: "Tシャツ（ブルー）", style: "tee", color: "#4a78b8", price: 0 },
  { id: "tee_yellow", slot: "top", name: "Tシャツ（イエロー）", style: "tee", color: "#f2c94c", price: 200 },
  { id: "tee_white", slot: "top", name: "Tシャツ（ホワイト）", style: "tee", color: "#f4f4ee", price: 200 },
  { id: "border", slot: "top", name: "ボーダーシャツ", style: "border", color: "#2f5d9e", price: 400 },
  { id: "border_red", slot: "top", name: "ボーダーシャツ（レッド）", style: "border", color: "#d0454c", price: 400 },
  { id: "hoodie_green", slot: "top", name: "パーカー（グリーン）", style: "hoodie", color: "#6fbf73", price: 500 },
  { id: "hoodie_pink", slot: "top", name: "パーカー（ピンク）", style: "hoodie", color: "#f49ac1", price: 500 },
  { id: "hoodie_black", slot: "top", name: "パーカー（ブラック）", style: "hoodie", color: "#3a3a44", price: 700 },
  { id: "coat", slot: "top", name: "白衣（はくい）", style: "coat", color: "#f7f7f2", price: 800 },
  { id: "coat_navy", slot: "top", name: "ロングコート（ネイビー）", style: "coat", color: "#34507a", price: 1200 },
  { id: "coat_gold", slot: "top", name: "金のロングコート", style: "coat", color: "#e6b422", price: 3000 }
];
