export interface Theme {
  /** 書いたコードを覚えておくのに使うので、公開したあとは変えない */
  id: string;
  title: string;
  /** 問いの型。Excelの授業のカードと同じ言葉を使う */
  kind: string;
  question: string;
  explain: string;
  code: string;
  /** 書きかえて試すこと */
  tries: string[];
}

const START = `# 使う道具（ライブラリ）を読みこむ
import sqlite3                   # SQLを動かす
import pandas as pd              # 表を計算する
import matplotlib.pyplot as plt  # グラフをかく

# データベースにつなぐ
con = sqlite3.connect("opendata.sqlite")
`;

export const THEMES: Theme[] = [
  {
    id: "first", title: "SQLの結果をPythonへ", kind: "準備",
    question: "ぎょうざをたくさん買う街は、どこだろう？",
    explain: "データの取り出しはSQL、そのあとの計算とグラフはPythonの担当です。pd.read_sql は、SQLの結果を df という表にします。最後の行に df とだけ書くと、表が出ます。",
    code: `${START}
# データを取り出すSQLを、文字として用意する
sql = """
SELECT 県名, 市, 金額
FROM 買い物
WHERE 品目 = 'ぎょうざ'
ORDER BY 金額 DESC
LIMIT 10
"""
# SQLを実行して、結果を表（df）に入れる
df = pd.read_sql(sql, con)

# 「金額」の列の平均を計算して表示する
print("平均", df["金額"].mean(), "円")

# 最後の行に表の名前だけ書くと、表が出る
df
`,
    tries: ["品目を 'チョコレート' に変える。", "LIMIT 10 を消して、47都市の平均を出す。"],
  },
  {
    id: "bar", title: "ラーメンの街を比べる", kind: "比べる",
    question: "外でラーメンにお金を使うのは、どの街だろう？",
    explain: "量を比べるときは棒グラフです。名前が長いときは、横向きの barh が読みやすくなります。",
    code: `${START}
# 「中華そば」の金額が大きい10の街を取り出す
df = pd.read_sql("""
SELECT 市, 金額
FROM 買い物
WHERE 品目 = '中華そば'
ORDER BY 金額 DESC
LIMIT 10
""", con)

# 横向きの棒グラフをかく（縦に市、横に金額）
plt.barh(df["市"], df["金額"])

# そのままだと1位が下になるので、上下を逆にする
plt.gca().invert_yaxis()

# 題名と、軸の名前をつける
plt.title("ラーメンの外食（1家庭・1年間）")
plt.xlabel("金額（円）")

# できたグラフを出す
plt.show()
`,
    tries: ["品目を '焼肉' や 'すし（外食）' に変える。題名も直す。", "DESC を消すと、どんなグラフになるか予想してから実行する。"],
  },
  {
    id: "line", title: "外国人の宿泊はどう変わった？", kind: "変化を見る",
    question: "2020年に何が起きて、いまはどこまで戻っただろう？",
    explain: "時間の変化は折れ線グラフです。県を2つ並べるときは、plot を2回書いて label で名前をつけます。",
    code: `${START}
# 県の名前を渡すと、その県のデータを返す関数を作る
# SQLの ? のところに、ken の中身が入る
def load(ken):
    return pd.read_sql(
        "SELECT 年, 外国人宿泊者数 FROM 推移 WHERE 県名 = ? ORDER BY 年",
        con, params=[ken])

# 県を1つずつ順番に取り出して、線を1本ずつかく
for ken in ["大阪府", "京都府"]:
    df = load(ken)
    # 10000で割って、「万人」の単位にする
    plt.plot(df["年"], df["外国人宿泊者数"] / 10000,
             marker="o", label=ken)

# 題名と、軸の名前をつける
plt.title("外国人の宿泊者数")
plt.xlabel("年度")
plt.ylabel("万人")

# どの線がどの県かを示す（凡例）
plt.legend()
plt.show()
`,
    tries: ["県を、自分の住む県と行ってみたい県に変える。", "リストに県をもう1つ足す。"],
  },
  {
    id: "share", title: "飲み物代の内訳", kind: "内訳を見る",
    question: "神戸の家庭は、どんな飲み物にお金を使っているだろう？",
    explain: "全体の中の割合を見るときは、円グラフや帯グラフを使います。細かい項目は「その他」にまとめると読みやすくなります。",
    code: `${START}
# 神戸市の「飲料」の品目を、金額の大きい順に取り出す
df = pd.read_sql("""
SELECT 品目, 金額
FROM 買い物
WHERE 県名 = '兵庫県' AND 分類 = '飲料'
ORDER BY 金額 DESC
""", con)

# 上から6つは、そのまま使う
top = df.head(6)

# 残り（7つ目から後ろ）は、合計して「その他」にする
other = df["金額"].iloc[6:].sum()

# グラフに使う、名前のリストと金額のリストを作る
labels = list(top["品目"]) + ["その他"]
values = list(top["金額"]) + [other]

# 円グラフをかく
plt.pie(values, labels=labels,
        autopct="%.0f%%",    # 割合を % で書く
        startangle=90,       # 真上から始める
        counterclock=False)  # 時計回りに並べる

plt.title("飲み物代の内訳（神戸市）")
plt.show()
`,
    tries: ["分類を '菓子類' や '酒類' に変える。", "県名を変えて、内訳の違いを探す。"],
  },
  {
    id: "scatter", title: "暑い街はアイスを買う？", kind: "関係を見る",
    question: "8月の気温が高い街ほど、アイスをたくさん買うのだろうか？",
    explain: "2つの数の関係は散布図で見ます。相関係数は関係の強さを表す数で、1に近いと「片方が大きいほど、もう片方も大きい」、-1に近いとその逆、0に近いと関係が弱いという意味です。",
    code: `${START}
# 8月の気温とアイスの金額を、県名でつないで取り出す
df = pd.read_sql("""
SELECT 気候.県名, 平均気温, 金額
FROM 気候
JOIN 買い物 ON 気候.県名 = 買い物.県名
WHERE 月 = 8 AND 品目 = 'アイスクリーム・シャーベット'
""", con)

# 関係の強さ（相関係数）を計算し、小数第2位までにする
r = df["平均気温"].corr(df["金額"])
print("相関係数", round(r, 2))

# 1つの県を1つの点にして、散布図をかく
plt.scatter(df["平均気温"], df["金額"])

# 表を1行ずつ見て、金額がとても多い県と少ない県にだけ
# 名前をつける
for i, row in df.iterrows():
    if row["金額"] > 14000 or row["金額"] < 11000:
        # 点から右に6、上に4ずらした場所に書く
        plt.annotate(row["県名"],
                     (row["平均気温"], row["金額"]),
                     xytext=(6, 4),
                     textcoords="offset points")

# 題名と、軸の名前をつける
plt.title("8月の気温とアイス")
plt.xlabel("8月の平均気温（℃）")
plt.ylabel("アイスの金額（円）")
plt.show()
`,
    tries: ["品目を '緑茶' や 'りんご' に変えて、相関係数を比べる。", "月を1に変える。"],
  },
  {
    id: "search", title: "寒さと関係の深い買い物を探す", kind: "全部調べる",
    question: "178品目の中で、冬の寒さといちばん関係が深いのは何だろう？",
    explain: "Pythonなら、178回の計算も一瞬です。pivot は、品目を横に並べた表に作りかえます。corrwith は、全部の列との相関係数をまとめて出します。関係があっても、寒さが原因とはかぎりません。",
    code: `${START}
# 全部の買い物と、1月の気温を取り出す
kaimono = pd.read_sql("""
SELECT 県名, 品目, 金額 FROM 買い物
""", con)
kion = pd.read_sql("""
SELECT 県名, 平均気温 FROM 気候 WHERE 月 = 1
""", con)

# 縦に県、横に178品目が並ぶ表に作りかえる
table = kaimono.pivot(
    index="県名", columns="品目", values="金額")

# 気温も、県名を目印にした1列にする
kion = kion.set_index("県名")["平均気温"]

# 178品目それぞれと気温の相関係数を出し、小さい順に並べる
soukan = table.corrwith(kion).sort_values()

# 小さい方から8つ。マイナスは「寒いほど多い」
print("寒い街ほど多く買うもの")
print(soukan.head(8).round(2))
print()

# 大きい方から8つ。プラスは「暖かいほど多い」
print("暖かい街ほど多く買うもの")
print(soukan.tail(8).round(2))
`,
    tries: ["「平均気温」を2か所とも「降雪量」に変える。見出しの文も直す。", "見つけた品目を1つ選び、前のテーマの散布図で確かめる。"],
  },
  {
    id: "similar", title: "買い物が似ている街", kind: "全部調べる",
    question: "神戸の家庭と、買い物がいちばん似ている街はどこだろう？",
    explain: "金額をそのまま比べると、高い品目だけで決まってしまいます。そこで品目ごとに「平均からどれだけ離れているか」に直してから比べます。通販サイトの「おすすめ」にも、似た人を探す考え方が使われています。",
    code: `${START}
# 全部の買い物を取り出す
kaimono = pd.read_sql("""
SELECT 市, 品目, 金額 FROM 買い物
""", con)

# 縦に市、横に178品目が並ぶ表に作りかえる
table = kaimono.pivot(
    index="市", columns="品目", values="金額")

# 品目ごとに、平均を0、ばらつきを1にそろえる
# プラスなら平均より多く、マイナスなら少なく買っている
z = (table - table.mean()) / table.std()

# 調べる街を決めて、その街の行を取り出す
machi = "神戸市"
kihon = z.loc[machi]

# 表の縦と横を入れかえて、ほかの街との相関係数を出す
niteru = z.T.corrwith(kihon)

# 自分自身を除いて、似ている順（大きい順）に並べる
niteru = niteru.drop(machi).sort_values(ascending=False)

print(machi, "と似ている街")
print(niteru.head(5).round(2))
print()
print(machi, "と似ていない街")
print(niteru.tail(5).round(2))
print()

# 平均より特に多く買っているものを、上から5つ出す
print(machi, "らしい買い物")
print(kihon.sort_values(ascending=False).head(5).round(1))
`,
    tries: ["machi を '那覇市' や '札幌市' に変える。", "似ている街どうしが、地図の上で近いかどうか調べる。"],
  },
  {
    id: "predict", title: "赤ちゃんの数を予想する", kind: "予想する",
    question: "この減り方が続いたら、2030年に生まれる赤ちゃんは何人だろう？",
    explain: "点の並びにいちばん合う直線を引き、先へのばします。np.polyfit が、直線の傾きと切片を計算します。同じ調子で続いたと仮定した計算なので、当たるとはかぎりません。",
    code: `${START.replace("import matplotlib", "import numpy as np               # 数をまとめて計算する\nimport matplotlib")}
# 年ごとに、全国の出生数を合計する
df = pd.read_sql("""
SELECT 年, SUM(出生数) AS 出生数
FROM 推移
GROUP BY 年
ORDER BY 年
""", con)

# 点の並びにいちばん合う直線 y = ax + b の
# a と b を出す
# 最後の 1 は「直線（1次式）」という意味
a, b = np.polyfit(df["年"], df["出生数"], 1)

# 直線の式の x に2030を入れて、予想する
yosou = a * 2030 + b
print("2030年の予想", round(yosou), "人")

# 実際の数を点でかく（10000で割って「万人」にする）
plt.scatter(df["年"], df["出生数"] / 10000,
            label="実際の数")

# 2012年から2030年までの直線を、点線でかく
x = np.arange(2012, 2031)
plt.plot(x, (a * x + b) / 10000,
         linestyle="--", color="gray",
         label="予想の直線")

# 横の目盛りを3年ごとにして、題名と軸の名前をつける
plt.xticks(range(2012, 2031, 3))
plt.title("日本で生まれる赤ちゃんの数")
plt.xlabel("年度")
plt.ylabel("万人")
plt.legend()
plt.show()
`,
    tries: ["WHERE 年 >= 2016 を足して、最近のデータだけで予想する。", "予想が外れるとしたら、どんな理由があるか考える。"],
  },
];

export const FREE = `${START}
# ここのSQLを書きかえて、調べたいデータを取り出す
df = pd.read_sql("""
SELECT *
FROM 都道府県
""", con)

df
`;
