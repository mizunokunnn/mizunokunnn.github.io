/** 学習データ。「/」で言葉を区切ってある。県の資料は事実だけを書く */
const cut = (s: string): string[] => s.split("/");

export const DAILY: string[][] = [
  "朝/は/パン/を/食べる", "朝/は/パン/を/焼く", "朝/は/ごはん/を/食べる", "朝/は/電車/に/乗る", "朝/は/犬/と/散歩する",
  "昼/は/カレー/を/食べる", "昼/は/友だち/と/話す", "昼/は/図書室/に/行く", "昼/は/パン/を/買う",
  "放課後/は/部活/に/行く", "放課後/は/友だち/と/帰る", "放課後/は/図書室/で/勉強する", "放課後/は/アイス/を/食べる",
  "夜/は/宿題/を/する", "夜/は/動画/を/見る", "夜/は/ごはん/を/食べる", "夜/は/音楽/を/聞く",
  "休日/は/友だち/と/遊ぶ", "休日/は/海/に/行く", "休日/は/動画/を/見る",
].map(cut);

export interface Ken { ken: string; city: string; food: string; /** 学習データに入れるか */ learned: boolean }
export const KEN: Ken[] = [
  { ken: "青森県", city: "青森市", food: "りんご", learned: true },
  { ken: "宮城県", city: "仙台市", food: "牛タン", learned: true },
  { ken: "群馬県", city: "前橋市", food: "こんにゃく", learned: true },
  { ken: "山梨県", city: "甲府市", food: "ぶどう", learned: true },
  { ken: "静岡県", city: "静岡市", food: "お茶", learned: true },
  { ken: "大阪府", city: "大阪市", food: "たこ焼き", learned: true },
  { ken: "香川県", city: "高松市", food: "うどん", learned: true },
  { ken: "愛媛県", city: "松山市", food: "みかん", learned: true },
  { ken: "石川県", city: "金沢市", food: "加賀れんこん", learned: false },
  { ken: "長崎県", city: "長崎市", food: "カステラ", learned: false },
];
export const FACTS: string[][] = KEN.filter((k) => k.learned).flatMap((k) => [[k.ken, "の", "県庁所在地", "は", k.city, "です"], [k.ken, "の", "名物", "は", k.food, "です"]]);

export interface Case { text: string; ok: boolean; why: string }
export const CASES: Case[] = [
  { text: "友だちの名前と悩みをくわしく書いて、相談に乗ってもらう", ok: false, why: "他人の個人情報。入力した内容が保存されたり、学習に使われたりするサービスがある。名前や、だれか分かる話は書かない。" },
  { text: "「光合成のしくみを、中学生に分かるように説明して」と頼む", ok: true, why: "個人情報はない。ただし誤りが混じることがあるので、教科書で確かめて使う。" },
  { text: "文化祭の出し物のアイデアを10個出してもらい、クラスで選ぶ", ok: true, why: "正解が1つでない場面は得意。最後に決めるのは自分たち。" },
  { text: "読書感想文を書いてもらい、そのまま提出する", ok: false, why: "自分で考えて書く課題なので、学習にならない。コンクールや学校の決まりにも反することがある。" },
  { text: "名前を消した自分の作文を見せて、分かりにくい所を聞く", ok: true, why: "自分の文章で、個人情報も消してある。直すかどうかは自分で決める。先生の決まりも確かめる。" },
  { text: "頭痛薬を何錠飲めばよいか聞き、答えのとおりに飲む", ok: false, why: "もっともらしい誤りが命にかかわる。薬の説明書や薬剤師に確かめる。" },
  { text: "人気アニメのキャラクターそっくりの絵を作らせ、ポスターに使って配る", ok: false, why: "AIが作った絵でも、元の作品に似ていて、それをもとにしていれば著作権の侵害になりうる。" },
  { text: "クラス全員の名簿を貼り付けて、班分けをしてもらう", ok: false, why: "大勢の個人情報。番号だけにするか、自分たちで決める。" },
];
