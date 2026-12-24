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

const START = `import sqlite3
import pandas as pd
import matplotlib.pyplot as plt

con = sqlite3.connect("opendata.sqlite")
`;

export const THEMES: Theme[] = [
  {
    id: "first", title: "SQLの結果をPythonへ", kind: "準備",
    question: "ぎょうざをたくさん買う街は、どこだろう？",
    explain: "データの取り出しはSQL、そのあとの計算とグラフはPythonの担当です。pd.read_sql は、SQLの結果を df という表にします。最後の行に df とだけ書くと、表が出ます。",
    code: `${START}
sql = """
SELECT 県名, 市, 金額
FROM 買い物
WHERE 品目 = 'ぎょうざ'
ORDER BY 金額 DESC
LIMIT 10
"""
df = pd.read_sql(sql, con)

print("平均", df["金額"].mean(), "円")
df
`,
    tries: ["品目を 'チョコレート' に変える。", "LIMIT 10 を消して、47都市の平均を出す。"],
  },
  {
    id: "bar", title: "ラーメンの街を比べる", kind: "比べる",
    question: "外でラーメンにお金を使うのは、どの街だろう？",
    explain: "量を比べるときは棒グラフです。名前が長いときは、横向きの barh が読みやすくなります。",
    code: `${START}
df = pd.read_sql("""
SELECT 市, 金額
FROM 買い物
WHERE 品目 = '中華そば'
ORDER BY 金額 DESC
LIMIT 10
""", con)

plt.barh(df["市"], df["金額"])
plt.gca().invert_yaxis()   # 1位を上にする
plt.title("ラーメンの外食（1家庭・1年間）")
plt.xlabel("金額（円）")
plt.show()
`,
    tries: ["品目を '焼肉' や 'すし（外食）' に変える。題名も直す。", "DESC を消すと、どんなグラフになるか予想してから実行する。"],
  },
  {
    id: "line", title: "外国人の宿泊はどう変わった？", kind: "変化を見る",
    question: "2020年に何が起きて、いまはどこまで戻っただろう？",
    explain: "時間の変化は折れ線グラフです。県を2つ並べるときは、plot を2回書いて label で名前をつけます。",
    code: `${START}
def load(ken):
    return pd.read_sql(
        "SELECT 年, 外国人宿泊者数 FROM 推移 WHERE 県名 = ? ORDER BY 年",
        con, params=[ken])

for ken in ["大阪府", "京都府"]:
    df = load(ken)
    plt.plot(df["年"], df["外国人宿泊者数"] / 10000, marker="o", label=ken)

plt.title("外国人の宿泊者数")
plt.xlabel("年度")
plt.ylabel("万人")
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
df = pd.read_sql("""
SELECT 品目, 金額
FROM 買い物
WHERE 県名 = '兵庫県' AND 分類 = '飲料'
ORDER BY 金額 DESC
""", con)

top = df.head(6)
other = df["金額"].iloc[6:].sum()
labels = list(top["品目"]) + ["その他"]
values = list(top["金額"]) + [other]

plt.pie(values, labels=labels, autopct="%.0f%%", startangle=90, counterclock=False)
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
df = pd.read_sql("""
SELECT 気候.県名, 平均気温, 金額
FROM 気候
JOIN 買い物 ON 気候.県名 = 買い物.県名
WHERE 月 = 8 AND 品目 = 'アイスクリーム・シャーベット'
""", con)

print("相関係数", round(df["平均気温"].corr(df["金額"]), 2))

plt.scatter(df["平均気温"], df["金額"])
for i, row in df.iterrows():
    if row["金額"] > 14000 or row["金額"] < 11000:
        plt.annotate(row["県名"], (row["平均気温"], row["金額"]),
                     xytext=(6, 4), textcoords="offset points")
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
kaimono = pd.read_sql("SELECT 県名, 品目, 金額 FROM 買い物", con)
kion = pd.read_sql("SELECT 県名, 平均気温 FROM 気候 WHERE 月 = 1", con)

table = kaimono.pivot(index="県名", columns="品目", values="金額")
kion = kion.set_index("県名")["平均気温"]

soukan = table.corrwith(kion).sort_values()

print("寒い街ほど多く買うもの")
print(soukan.head(8).round(2))
print()
print("暖かい街ほど多く買うもの")
print(soukan.tail(8).round(2))
`,
    tries: ["1月の平均気温を、降雪量に変える。", "見つけた品目を1つ選び、前のテーマの散布図で確かめる。"],
  },
  {
    id: "similar", title: "買い物が似ている街", kind: "全部調べる",
    question: "神戸の家庭と、買い物がいちばん似ている街はどこだろう？",
    explain: "金額をそのまま比べると、高い品目だけで決まってしまいます。そこで品目ごとに「平均からどれだけ離れているか」に直してから比べます。通販サイトの「おすすめ」にも、似た人を探す考え方が使われています。",
    code: `${START}
kaimono = pd.read_sql("SELECT 市, 品目, 金額 FROM 買い物", con)
table = kaimono.pivot(index="市", columns="品目", values="金額")

# 品目ごとに、平均を0、ばらつきを1にそろえる
z = (table - table.mean()) / table.std()

machi = "神戸市"
niteru = z.T.corrwith(z.loc[machi]).drop(machi).sort_values(ascending=False)

print(machi, "と似ている街")
print(niteru.head(5).round(2))
print()
print(machi, "と似ていない街")
print(niteru.tail(5).round(2))
print()
print(machi, "らしい買い物")
print(z.loc[machi].sort_values(ascending=False).head(5).round(1))
`,
    tries: ["machi を '那覇市' や '札幌市' に変える。", "似ている街どうしが、地図の上で近いかどうか調べる。"],
  },
  {
    id: "predict", title: "赤ちゃんの数を予想する", kind: "予想する",
    question: "この減り方が続いたら、2030年に生まれる赤ちゃんは何人だろう？",
    explain: "点の並びにいちばん合う直線を引き、先へのばします。np.polyfit が、直線の傾きと切片を計算します。同じ調子で続いたと仮定した計算なので、当たるとはかぎりません。",
    code: `import numpy as np
${START}
df = pd.read_sql("""
SELECT 年, SUM(出生数) AS 出生数
FROM 推移
GROUP BY 年
ORDER BY 年
""", con)

a, b = np.polyfit(df["年"], df["出生数"], 1)
yosou = a * 2030 + b
print("2030年の予想", round(yosou), "人")

x = np.arange(2012, 2031)
plt.scatter(df["年"], df["出生数"] / 10000, label="実際の数")
plt.plot(x, (a * x + b) / 10000, linestyle="--", color="gray", label="予想の直線")
plt.title("日本で生まれる赤ちゃんの数")
plt.xticks(range(2012, 2031, 3))
plt.xlabel("年度")
plt.ylabel("万人")
plt.legend()
plt.show()
`,
    tries: ["WHERE 年 >= 2016 を足して、最近のデータだけで予想する。", "予想が外れるとしたら、どんな理由があるか考える。"],
  },
];

export const FREE = `${START}
df = pd.read_sql("""
SELECT *
FROM 都道府県
""", con)

df
`;
