export interface Sample {
  title: string;
  topic: string;
  code: string;
}

export const SAMPLES: Sample[] = [
  {
    title: "あいさつ",
    topic: "input と print",
    code: `name = input("名前は？ ")
print("こんにちは、" + name + "さん！")
`,
  },
  {
    title: "割り勘",
    topic: "計算",
    code: `total = int(input("合計金額は？ "))
people = int(input("何人？ "))

print("1人", total // people, "円")
print("あまり", total % people, "円")
`,
  },
  {
    title: "自動販売機",
    topic: "if",
    code: `price = 160
money = int(input("お金を入れてください（円）: "))

if money > price:
    print("ガコン！ おつりは", money - price, "円です")
elif money == price:
    print("ガコン！ ちょうどです")
else:
    print("あと", price - money, "円たりません")
`,
  },
  {
    title: "発車カウントダウン",
    topic: "for",
    code: `import time

for i in range(5, 0, -1):
    print("発車まで", i, "秒")
    time.sleep(1)

print("ドアが閉まります")
`,
  },
  {
    title: "テストの平均点",
    topic: "リスト",
    code: `scores = [72, 85, 64, 90, 58]

total = 0
for score in scores:
    total = total + score

print("平均点", total / len(scores))
print("最高点", max(scores))
`,
  },
  {
    title: "購買の売上",
    topic: "辞書と関数",
    code: `prices = {"焼きそばパン": 180, "おにぎり": 130, "お茶": 110}
sold = {"焼きそばパン": 24, "おにぎり": 41, "お茶": 35}


def sales(item):
    return prices[item] * sold[item]


total = 0
for item in prices:
    print(item, sales(item), "円")
    total = total + sales(item)

print("合計", total, "円")
`,
  },
  {
    title: "数当てゲーム",
    topic: "while と random",
    code: `import random

answer = random.randint(1, 50)
count = 0

while True:
    guess = int(input("1から50のどれ？ "))
    count = count + 1
    if guess == answer:
        print("正解！", count, "回で当たりました")
        break
    elif guess < answer:
        print("もっと大きい")
    else:
        print("もっと小さい")
`,
  },
];
