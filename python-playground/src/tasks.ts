import type { JudgeTest } from "./protocol.ts";
import type { RaceKind } from "./race.ts";

export interface Task {
  /** アドレスの #task= とクリアの記録に使う。あとから変えない */
  id: string;
  title: string;
  /** 学ぶこと。題名の後ろにかっこで出す */
  topic: string;
  /** 計算量をくらべる課題なら、その種類 */
  compare?: RaceKind;
  /** 問題文。1つの文字列が1段落 */
  text: string[];
  example: { input?: string; output: string };
  starter: string;
  hints: string[];
  answer: string;
  tests: (JudgeTest & { expect: string })[];
}

export interface TaskGroup {
  title: string;
  /** 競争アニメーションのボタンを出す */
  race?: boolean;
  tasks: Task[];
}

export const GROUPS: TaskGroup[] = [
  {
    title: "表示と計算",
    tasks: [
      {
        id: "menu",
        title: "学食の看板",
        topic: "print",
        text: ["学食の看板に、今日のメニューを出します。例と同じ2行を表示しましょう。"],
        example: { output: "本日のランチ\nカレー 650円" },
        starter: `print("本日のランチ")\n`,
        hints: ["print を1回書くと、1行表示されます。", "2つ目の print に、「カレー 650円」を「\"」で囲んで書きます。"],
        answer: `print("本日のランチ")\nprint("カレー 650円")\n`,
        tests: [{ expect: "本日のランチ\nカレー 650円" }],
      },
      {
        id: "giga",
        title: "スマホのギガ残り",
        topic: "input と引き算",
        text: ["毎月20GBまで使えるスマホがあります。使った量（GB）を入力すると、残りを表示するプログラムを作りましょう。"],
        example: { input: "7", output: "のこり 13 GB" },
        starter: `used = int(input("使った量（GB）: "))\n`,
        hints: ["残りは 20 − 使った量 です。", "文字と変数は「,」で区切って、print の中に並べられます。例：print(\"のこり\", rest, \"GB\")"],
        answer: `used = int(input("使った量（GB）: "))\nrest = 20 - used\nprint("のこり", rest, "GB")\n`,
        tests: [
          { inputs: ["7"], expect: "のこり 13 GB" },
          { inputs: ["20"], expect: "のこり 0 GB" },
          { inputs: ["0"], expect: "のこり 20 GB" },
        ],
      },
      {
        id: "movie",
        title: "映画の長さ",
        topic: "割り算とあまり",
        text: ["映画の長さを分で入力すると、「何時間何分」に直して表示するプログラムを作りましょう。"],
        example: { input: "135", output: "2時間15分" },
        starter: `minutes = int(input("映画の長さ（分）: "))\n`,
        hints: ["// は割り算の答えの整数の部分、% は割り算のあまりです。", "135 // 60 は 2、135 % 60 は 15 になります。"],
        answer: `minutes = int(input("映画の長さ（分）: "))\nprint(f"{minutes // 60}時間{minutes % 60}分")\n`,
        tests: [
          { inputs: ["135"], expect: "2時間15分" },
          { inputs: ["120"], expect: "2時間0分" },
          { inputs: ["48"], expect: "0時間48分" },
        ],
      },
    ],
  },
  {
    title: "条件で分ける（if）",
    tasks: [
      {
        id: "coaster",
        title: "ジェットコースターの身長制限",
        topic: "if と else",
        text: ["このジェットコースターは、身長140cm以上の人が乗れます。身長を入力すると、「乗れます」か「乗れません」を表示するプログラムを作りましょう。"],
        example: { input: "152", output: "乗れます" },
        starter: `height = int(input("身長（cm）: "))\n`,
        hints: ["「以上」は >= と書きます。", "if と else の行の最後には「:」を付け、次の行は字下げします。"],
        answer: `height = int(input("身長（cm）: "))\nif height >= 140:\n    print("乗れます")\nelse:\n    print("乗れません")\n`,
        tests: [
          { inputs: ["152"], expect: "乗れます" },
          { inputs: ["140"], expect: "乗れます" },
          { inputs: ["139"], expect: "乗れません" },
        ],
      },
      {
        id: "aquarium",
        title: "水族館の入館料",
        topic: "elif",
        text: ["水族館の入館料は、5歳以下が無料、6歳から17歳が500円、18歳以上が1200円です。年齢を入力すると、料金を表示するプログラムを作りましょう。"],
        example: { input: "16", output: "500円" },
        starter: `age = int(input("年齢: "))\n`,
        hints: ["3つに分けるときは、if、elif、else を使います。", "先に age <= 5 を調べると、次の elif は age <= 17 だけで済みます。"],
        answer: `age = int(input("年齢: "))\nif age <= 5:\n    print("無料")\nelif age <= 17:\n    print("500円")\nelse:\n    print("1200円")\n`,
        tests: [
          { inputs: ["5"], expect: "無料" },
          { inputs: ["6"], expect: "500円" },
          { inputs: ["17"], expect: "500円" },
          { inputs: ["18"], expect: "1200円" },
        ],
      },
      {
        id: "coupon",
        title: "コンビニのクーポン",
        topic: "and",
        text: ["アプリ会員が700円以上買うと、50円引きになります。合計金額と、会員かどうか（はい・いいえ）を順に入力すると、支払う金額を表示するプログラムを作りましょう。"],
        example: { input: "800\nはい", output: "750円" },
        starter: `total = int(input("合計金額: "))\nmember = input("アプリ会員ですか（はい・いいえ）: ")\n`,
        hints: ["2つの条件が両方とも成り立つときは and を使います。", "文字が同じかどうかは member == \"はい\" で調べます。", "条件に合うときだけ total から50を引き、最後に1回だけ表示します。"],
        answer: `total = int(input("合計金額: "))\nmember = input("アプリ会員ですか（はい・いいえ）: ")\nif total >= 700 and member == "はい":\n    total = total - 50\nprint(total, "円")\n`,
        tests: [
          { inputs: ["800", "はい"], expect: "750円" },
          { inputs: ["700", "はい"], expect: "650円" },
          { inputs: ["690", "はい"], expect: "690円" },
          { inputs: ["1200", "いいえ"], expect: "1200円" },
        ],
      },
    ],
  },
  {
    title: "回数を決めてくり返す（for）",
    tasks: [
      {
        id: "saving",
        title: "つみたて貯金",
        topic: "for と range",
        text: ["毎月同じ金額を貯金します。毎月の金額を入力すると、1か月目から6か月目までの貯金額を1行ずつ表示するプログラムを作りましょう。"],
        example: { input: "500", output: "1か月目 500円\n2か月目 1000円\n3か月目 1500円\n4か月目 2000円\n5か月目 2500円\n6か月目 3000円" },
        starter: `money = int(input("毎月の金額: "))\n`,
        hints: ["range(1, 7) は 1 から 6 までの数を順に作ります。最後の 7 は入りません。", "i か月目の貯金額は money * i です。"],
        answer: `money = int(input("毎月の金額: "))\nfor i in range(1, 7):\n    print(f"{i}か月目 {money * i}円")\n`,
        tests: [
          { inputs: ["500"], expect: [1, 2, 3, 4, 5, 6].map((i) => `${i}か月目 ${500 * i}円`).join("\n") },
          { inputs: ["1200"], expect: [1, 2, 3, 4, 5, 6].map((i) => `${i}か月目 ${1200 * i}円`).join("\n") },
        ],
      },
      {
        id: "duty",
        title: "そうじ当番",
        topic: "for と if",
        text: ["今日のそうじ当番は、出席番号が3の倍数の人です。クラスの人数を入力すると、当番の番号を小さい順に1行ずつ表示するプログラムを作りましょう。"],
        example: { input: "10", output: "3番\n6番\n9番" },
        starter: `people = int(input("クラスの人数: "))\n`,
        hints: ["range(1, people + 1) で、1 から people までくり返せます。", "3の倍数は、3で割ったあまりが0です。if i % 3 == 0: で調べます。"],
        answer: `people = int(input("クラスの人数: "))\nfor i in range(1, people + 1):\n    if i % 3 == 0:\n        print(f"{i}番")\n`,
        tests: [
          { inputs: ["10"], expect: "3番\n6番\n9番" },
          { inputs: ["12"], expect: "3番\n6番\n9番\n12番" },
          { inputs: ["20"], expect: "3番\n6番\n9番\n12番\n15番\n18番" },
        ],
      },
      {
        id: "stamp",
        title: "スタンプカード",
        topic: "for で文字をつなぐ",
        text: ["10マスのスタンプカードがあります。スタンプの数を入力すると、押したマスを「●」、まだのマスを「○」にして、1行で表示するプログラムを作りましょう。"],
        example: { input: "3", output: "●●●○○○○○○○" },
        starter: `count = int(input("スタンプの数: "))\ncard = ""\n`,
        hints: ["card = card + \"●\" で、card の後ろに1文字足せます。", "10回くり返し、i が count より小さいときは「●」、それ以外は「○」を足します。", "print はくり返しの外に、字下げせずに書きます。"],
        answer: `count = int(input("スタンプの数: "))\ncard = ""\nfor i in range(10):\n    if i < count:\n        card = card + "●"\n    else:\n        card = card + "○"\nprint(card)\n`,
        tests: [
          { inputs: ["3"], expect: "●●●○○○○○○○" },
          { inputs: ["0"], expect: "○○○○○○○○○○" },
          { inputs: ["10"], expect: "●●●●●●●●●●" },
        ],
      },
    ],
  },
  {
    title: "条件の間くり返す（while）",
    tasks: [
      {
        id: "goal",
        title: "ほしいものまで何か月",
        topic: "while",
        text: ["ほしいものの値段と、毎月貯金できる金額を順に入力すると、何か月で買えるかを表示するプログラムを作りましょう。"],
        example: { input: "10000\n3000", output: "4か月" },
        starter: `price = int(input("ほしいものの値段: "))\nmonthly = int(input("毎月の貯金: "))\nmoney = 0\nmonths = 0\n`,
        hints: ["while money < price: で、お金が足りない間くり返します。", "くり返しの中で、money に monthly を足し、months に 1 を足します。"],
        answer: `price = int(input("ほしいものの値段: "))\nmonthly = int(input("毎月の貯金: "))\nmoney = 0\nmonths = 0\nwhile money < price:\n    money = money + monthly\n    months = months + 1\nprint(months, "か月")\n`,
        tests: [
          { inputs: ["10000", "3000"], expect: "4か月" },
          { inputs: ["12000", "1500"], expect: "8か月" },
          { inputs: ["5000", "5000"], expect: "1か月" },
        ],
      },
      {
        id: "viral",
        title: "バズった動画",
        topic: "while で倍々",
        text: ["投稿した動画の再生数が、最初は100回で、1日たつごとに2倍になります。目標の再生数を入力すると、何日後に目標以上になるかを表示するプログラムを作りましょう。"],
        example: { input: "1000", output: "4日後" },
        starter: `goal = int(input("目標の再生数: "))\nviews = 100\ndays = 0\n`,
        hints: ["目標より少ない間くり返すので、条件は views < goal です。", "くり返しの中で、views を2倍にして、days に 1 を足します。"],
        answer: `goal = int(input("目標の再生数: "))\nviews = 100\ndays = 0\nwhile views < goal:\n    views = views * 2\n    days = days + 1\nprint(days, "日後")\n`,
        tests: [
          { inputs: ["1000"], expect: "4日後" },
          { inputs: ["100"], expect: "0日後" },
          { inputs: ["6400"], expect: "6日後" },
          { inputs: ["10000"], expect: "7日後" },
        ],
      },
      {
        id: "register",
        title: "レジの合計",
        topic: "while と break",
        text: ["商品の値段を1つずつ入力していきます。0 が入力されたら終わりにして、合計を表示するプログラムを作りましょう。"],
        example: { input: "120\n98\n0", output: "合計 218円" },
        starter: `total = 0\n`,
        hints: ["while True: でずっとくり返し、終わりたいところで break を使います。", "入力した値段が 0 なら break、そうでなければ total に足します。", "合計の表示は、くり返しの外に書きます。"],
        answer: `total = 0\nwhile True:\n    price = int(input("値段: "))\n    if price == 0:\n        break\n    total = total + price\nprint(f"合計 {total}円")\n`,
        tests: [
          { inputs: ["120", "98", "0"], expect: "合計 218円" },
          { inputs: ["250", "250", "130", "40", "0"], expect: "合計 670円" },
          { inputs: ["0"], expect: "合計 0円" },
        ],
      },
    ],
  },
  {
    title: "データをまとめる（リスト）",
    tasks: [
      {
        id: "score",
        title: "バスケの得点",
        topic: "リストの合計",
        text: ["points には、試合の第1クォーターから第4クォーターまでの得点が入っています。合計点を表示するプログラムを作りましょう。", "判定では、points の中身を変えても正しく動くかを調べます。"],
        example: { output: "合計 66点" },
        starter: `points = [18, 12, 21, 15]\n`,
        hints: ["合計を入れる変数を 0 で用意し、for で1つずつ足していきます。", "for point in points: と書くと、point に得点が1つずつ入ります。"],
        answer: `points = [18, 12, 21, 15]\ntotal = 0\nfor point in points:\n    total = total + point\nprint(f"合計 {total}点")\n`,
        tests: [
          { given: { points: [18, 12, 21, 15] }, expect: "合計 66点" },
          { given: { points: [9, 20, 14, 17] }, expect: "合計 60点" },
          { given: { points: [10, 11, 12, 13, 8] }, expect: "合計 54点" },
        ],
      },
      {
        id: "hot",
        title: "真夏日は何日",
        topic: "条件に合う数を数える",
        text: ["temps には、1週間の最高気温が入っています。30度以上の日を真夏日といいます。真夏日が何日あるかを表示するプログラムを作りましょう。", "判定では、temps の中身を変えても正しく動くかを調べます。"],
        example: { output: "真夏日は 4日" },
        starter: `temps = [28, 31, 33, 30, 29, 27, 32]\n`,
        hints: ["日数を数える変数を 0 で用意します。", "for で気温を1つずつ取り出し、30以上のときだけ、数える変数に 1 を足します。"],
        answer: `temps = [28, 31, 33, 30, 29, 27, 32]\ncount = 0\nfor temp in temps:\n    if temp >= 30:\n        count = count + 1\nprint(f"真夏日は {count}日")\n`,
        tests: [
          { given: { temps: [28, 31, 33, 30, 29, 27, 32] }, expect: "真夏日は 4日" },
          { given: { temps: [25, 26, 29, 28, 24, 27, 26] }, expect: "真夏日は 0日" },
          { given: { temps: [34, 35, 30, 30, 36, 33, 31] }, expect: "真夏日は 7日" },
        ],
      },
      {
        id: "cheapest",
        title: "いちばん安い店",
        topic: "最小値と番号",
        text: ["prices には、同じお茶の値段が、1番目の店から順に入っています。いちばん安い店が何番目かと、その値段を表示するプログラムを作りましょう。同じ値段の店はありません。", "判定では、prices の中身を変えても正しく動くかを調べます。"],
        example: { output: "3番目の店 98円" },
        starter: `prices = [118, 105, 98, 120]\n`,
        hints: ["min(prices) で、いちばん安い値段が分かります。", "prices.index(値段) で、その値段が入っている番号が分かります。", "リストの番号は 0 から始まるので、「何番目」にするには 1 を足します。"],
        answer: `prices = [118, 105, 98, 120]\nlow = min(prices)\nnumber = prices.index(low) + 1\nprint(f"{number}番目の店 {low}円")\n`,
        tests: [
          { given: { prices: [118, 105, 98, 120] }, expect: "3番目の店 98円" },
          { given: { prices: [88, 95, 102] }, expect: "1番目の店 88円" },
          { given: { prices: [130, 128, 125, 119, 108] }, expect: "5番目の店 108円" },
        ],
      },
    ],
  },
  {
    title: "処理に名前をつける（関数）",
    tasks: [
      {
        id: "parcel",
        title: "宅配便の料金",
        topic: "関数と return",
        text: ["荷物の重さ（kg）を渡すと、料金を返す関数 fee を作りましょう。2kg以下は800円、5kg以下は1100円、それより重いと1500円です。", "判定では、fee にいろいろな重さを渡して、返ってくる値を調べます。"],
        example: { input: "fee(3)", output: "1100" },
        starter: `def fee(weight):\n    return 0\n\n\nprint(fee(3))\n`,
        hints: ["関数の中で if、elif、else を使って分けます。", "表示するのではなく、return で料金の数を返します。例：return 800"],
        answer: `def fee(weight):\n    if weight <= 2:\n        return 800\n    elif weight <= 5:\n        return 1100\n    else:\n        return 1500\n\n\nprint(fee(3))\n`,
        tests: [
          { call: "fee(2)", expect: "800" },
          { call: "fee(3)", expect: "1100" },
          { call: "fee(5)", expect: "1100" },
          { call: "fee(6)", expect: "1500" },
        ],
      },
      {
        id: "password",
        title: "パスワードの強さ",
        topic: "関数と文字列",
        text: ["パスワードを渡すと、強さを返す関数 strength を作りましょう。調べるのは「8文字以上」と「数字が入っている」の2つです。両方できていれば「強い」、片方だけなら「ふつう」、どちらもできていなければ「弱い」を返します。", "実際に使っているパスワードは入力しないでください。"],
        example: { input: 'strength("neko2525")', output: "強い" },
        starter: `def strength(password):\n    score = 0\n\n    return "弱い"\n\n\nprint(strength("neko2525"))\n`,
        hints: ["文字数は len(password) で分かります。", "for letter in password: で1文字ずつ取り出し、letter.isdigit() で数字かどうかを調べられます。", "数字がいくつあっても、足すのは1回だけです。数字を見つけたら score に 1 を足して break します。"],
        answer: `def strength(password):\n    score = 0\n    if len(password) >= 8:\n        score = score + 1\n    for letter in password:\n        if letter.isdigit():\n            score = score + 1\n            break\n    if score == 2:\n        return "強い"\n    elif score == 1:\n        return "ふつう"\n    else:\n        return "弱い"\n\n\nprint(strength("neko2525"))\n`,
        tests: [
          { call: 'strength("neko2525")', expect: "強い" },
          { call: 'strength("sakuranbo")', expect: "ふつう" },
          { call: 'strength("inu123")', expect: "ふつう" },
          { call: 'strength("neko")', expect: "弱い" },
        ],
      },
    ],
  },
  {
    title: "探索と並べかえ（アルゴリズム）",
    race: true,
    tasks: [
      {
        id: "locker",
        title: "落とし物のロッカー",
        topic: "線形探索",
        compare: "search",
        text: ["numbers には、落とし物の受付番号が、ロッカーの1番目から順に入っています。番号を入力すると、前から順に調べて、何番目のロッカーにあるかを表示するプログラムを作りましょう。なければ「ありません」と表示します。", "前から1つずつ調べるこの方法を、線形探索といいます。判定では、numbers の中身も変えます。"],
        example: { input: "27", output: "3番目" },
        starter: `numbers = [41, 18, 27, 63, 9]\ntarget = int(input("受付番号: "))\nplace = 0\n`,
        hints: ["for i in range(len(numbers)): で、numbers[i] を前から順に調べます。", "見つかったら place に i + 1 を入れて、break で終わります。", "くり返しのあと、place が 0 のままなら見つからなかったということです。"],
        answer: `numbers = [41, 18, 27, 63, 9]\ntarget = int(input("受付番号: "))\nplace = 0\nfor i in range(len(numbers)):\n    if numbers[i] == target:\n        place = i + 1\n        break\nif place == 0:\n    print("ありません")\nelse:\n    print(f"{place}番目")\n`,
        tests: [
          { given: { numbers: [41, 18, 27, 63, 9] }, inputs: ["27"], expect: "3番目" },
          { given: { numbers: [41, 18, 27, 63, 9] }, inputs: ["50"], expect: "ありません" },
          { given: { numbers: [5, 72, 30] }, inputs: ["5"], expect: "1番目" },
          { given: { numbers: [5, 72, 30] }, inputs: ["30"], expect: "3番目" },
        ],
      },
      {
        id: "library",
        title: "図書室の本さがし",
        topic: "二分探索",
        compare: "search",
        text: [
          "books には、本の番号が小さい順に入っています。さがす番号を入力すると、真ん中の本を調べて、残りの半分だけに絞ることをくり返すプログラムを作りましょう。調べた本の番号を1行ずつ表示し、最後に「ありました」か「ありません」を表示します。",
          "この方法を二分探索といいます。真ん中は (left + right) // 2 で決めます。判定では、books の中身も変えます。",
        ],
        example: { input: "71", output: "48\n71\nありました" },
        starter: `books = [12, 25, 33, 48, 56, 71, 89]\ntarget = int(input("さがす番号: "))\nleft = 0\nright = len(books) - 1\nfound = False\n`,
        hints: ["while left <= right: の間、くり返します。", "middle = (left + right) // 2 として、books[middle] を表示してから、target と比べます。", "同じなら found = True にして break します。books[middle] のほうが小さければ left = middle + 1、大きければ right = middle - 1 にします。"],
        answer: `books = [12, 25, 33, 48, 56, 71, 89]\ntarget = int(input("さがす番号: "))\nleft = 0\nright = len(books) - 1\nfound = False\nwhile left <= right:\n    middle = (left + right) // 2\n    print(books[middle])\n    if books[middle] == target:\n        found = True\n        break\n    elif books[middle] < target:\n        left = middle + 1\n    else:\n        right = middle - 1\nif found:\n    print("ありました")\nelse:\n    print("ありません")\n`,
        tests: [
          { given: { books: [12, 25, 33, 48, 56, 71, 89] }, inputs: ["71"], expect: "48\n71\nありました" },
          { given: { books: [12, 25, 33, 48, 56, 71, 89] }, inputs: ["30"], expect: "48\n25\n33\nありません" },
          { given: { books: [12, 25, 33, 48, 56, 71, 89] }, inputs: ["12"], expect: "48\n25\n12\nありました" },
          { given: { books: [3, 8, 15, 20] }, inputs: ["20"], expect: "8\n15\n20\nありました" },
        ],
      },
      {
        id: "swap",
        title: "背の順の第一歩",
        topic: "となりとの入れかえ",
        text: ["heights には、並んでいる人の身長が前から順に入っています。前から順にとなりどうしを比べ、前の人のほうが高ければ入れかえます。これを列の最後まで1回だけ行い、終わったあとの heights を表示しましょう。", "いちばん高い人が最後に来れば成功です。判定では、heights の中身を変えます。"],
        example: { output: "[158, 165, 150, 161, 172]" },
        starter: `heights = [165, 158, 172, 150, 161]\n`,
        hints: ["比べるのは heights[i] と heights[i + 1] です。i は range(len(heights) - 1) でくり返します。", "heights[i], heights[i + 1] = heights[i + 1], heights[i] と書くと、2つの値を入れかえられます。", "print(heights) は、くり返しの外に書きます。"],
        answer: `heights = [165, 158, 172, 150, 161]\nfor i in range(len(heights) - 1):\n    if heights[i] > heights[i + 1]:\n        heights[i], heights[i + 1] = heights[i + 1], heights[i]\nprint(heights)\n`,
        tests: [
          { given: { heights: [165, 158, 172, 150, 161] }, expect: "[158, 165, 150, 161, 172]" },
          { given: { heights: [170, 160, 155] }, expect: "[160, 155, 170]" },
          { given: { heights: [151, 149, 163, 148] }, expect: "[149, 151, 148, 163]" },
        ],
      },
      {
        id: "bubble",
        title: "背の順に並ぼう",
        topic: "バブルソート",
        compare: "sort",
        text: [
          "「背の順の第一歩」で行った、前から最後までの入れかえを、人数より1少ない回数だけくり返すと、背の低い順に並びます。1回終わるごとに heights を表示するプログラムを作りましょう。途中で並び終わっても、決まった回数だけくり返します。",
          "この方法をバブルソートといいます。判定では、heights の中身を変えます。",
        ],
        example: { output: "[158, 165, 150, 161, 172]\n[158, 150, 161, 165, 172]\n[150, 158, 161, 165, 172]\n[150, 158, 161, 165, 172]" },
        starter: `heights = [165, 158, 172, 150, 161]\n`,
        hints: ["for の中に for を入れて、二重のくり返しにします。", "外側は for n in range(len(heights) - 1): です。内側に、「背の順の第一歩」のくり返しを1段字下げして入れます。", "print(heights) は、内側のくり返しが終わったところに書きます。内側の for と同じ字下げです。"],
        answer: `heights = [165, 158, 172, 150, 161]\nfor n in range(len(heights) - 1):\n    for i in range(len(heights) - 1):\n        if heights[i] > heights[i + 1]:\n            heights[i], heights[i + 1] = heights[i + 1], heights[i]\n    print(heights)\n`,
        tests: [
          {
            given: { heights: [165, 158, 172, 150, 161] },
            expect: "[158, 165, 150, 161, 172]\n[158, 150, 161, 165, 172]\n[150, 158, 161, 165, 172]\n[150, 158, 161, 165, 172]",
          },
          { given: { heights: [170, 160, 155] }, expect: "[160, 155, 170]\n[155, 160, 170]" },
          { given: { heights: [151, 149, 163, 148] }, expect: "[149, 151, 148, 163]\n[149, 148, 151, 163]\n[148, 149, 151, 163]" },
        ],
      },
      {
        id: "select",
        title: "100m走の順位",
        topic: "選択ソート",
        compare: "sort",
        text: [
          "times には、100m走のタイム（秒）が入っています。まず全体からいちばん小さいタイムを見つけ、先頭と1回入れかえます。次は2番目から後ろで同じことをします。これを、人数より1少ない回数だけくり返し、1回ごとに times を表示するプログラムを作りましょう。",
          "この方法を選択ソートといいます。判定では、times の中身を変えます。",
        ],
        example: { output: "[13, 14, 18, 16, 15]\n[13, 14, 18, 16, 15]\n[13, 14, 15, 16, 18]\n[13, 14, 15, 16, 18]" },
        starter: `times = [16, 14, 18, 13, 15]\n`,
        hints: ["外側のくり返し for i in range(len(times) - 1): の i が、今そろえたい場所です。", "small = i としておき、内側の for j in range(i + 1, len(times)): で、times[j] が times[small] より小さければ small = j にします。", "内側のくり返しが終わってから、times[i] と times[small] を1回だけ入れかえ、times を表示します。"],
        answer: `times = [16, 14, 18, 13, 15]\nfor i in range(len(times) - 1):\n    small = i\n    for j in range(i + 1, len(times)):\n        if times[j] < times[small]:\n            small = j\n    times[i], times[small] = times[small], times[i]\n    print(times)\n`,
        tests: [
          { given: { times: [16, 14, 18, 13, 15] }, expect: "[13, 14, 18, 16, 15]\n[13, 14, 18, 16, 15]\n[13, 14, 15, 16, 18]\n[13, 14, 15, 16, 18]" },
          { given: { times: [15, 17, 12] }, expect: "[12, 17, 15]\n[12, 15, 17]" },
          { given: { times: [19, 13, 16, 14] }, expect: "[13, 19, 16, 14]\n[13, 14, 16, 19]\n[13, 14, 16, 19]" },
        ],
      },
      {
        id: "ranking",
        title: "ゲームのランキング",
        topic: "sorted で並べかえ",
        text: ["scores には、ゲームの得点が入っています。高い順に3人分を、「1位 1430点」のように表示するプログラムを作りましょう。同じ得点の人はいません。", "ここでは、Pythonに用意されている並べかえの機能を使ってかまいません。判定では、scores の中身を変えます。"],
        example: { output: "1位 1430点\n2位 1250点\n3位 990点" },
        starter: `scores = [820, 1250, 990, 1430, 760]\n`,
        hints: ["sorted(scores) で小さい順、sorted(scores, reverse=True) で大きい順のリストができます。", "並べかえたリストの 0番から2番までを、for i in range(3): で順に表示します。", "順位は i + 1 です。"],
        answer: `scores = [820, 1250, 990, 1430, 760]\nranking = sorted(scores, reverse=True)\nfor i in range(3):\n    print(f"{i + 1}位 {ranking[i]}点")\n`,
        tests: [
          { given: { scores: [820, 1250, 990, 1430, 760] }, expect: "1位 1430点\n2位 1250点\n3位 990点" },
          { given: { scores: [300, 200, 100] }, expect: "1位 300点\n2位 200点\n3位 100点" },
          { given: { scores: [95, 1000, 480, 505] }, expect: "1位 1000点\n2位 505点\n3位 480点" },
        ],
      },
    ],
  },
  {
    title: "挑戦問題",
    tasks: [
      {
        id: "vote",
        title: "文化祭の模擬店投票",
        topic: "集計と最大値",
        text: ["votes には、クラスの投票が1票ずつ入っています。「たこ焼き」「クレープ」「からあげ」の順に、それぞれの票数を表示しましょう。最後の行に、いちばん票の多かった店を「決定 ○○」と表示します。同じ票数で1位になることはありません。", "判定では、votes の中身を変えても正しく動くかを調べます。"],
        example: { output: "たこ焼き 3票\nクレープ 2票\nからあげ 1票\n決定 たこ焼き" },
        starter: `votes = ["たこ焼き", "クレープ", "たこ焼き", "からあげ", "クレープ", "たこ焼き"]\nshops = ["たこ焼き", "クレープ", "からあげ"]\n`,
        hints: ["votes.count(\"たこ焼き\") で、リストの中にある数が分かります。", "shops から店を1つずつ取り出して、票数を表示します。", "それまでの最高の票数と店の名前を変数に入れておき、もっと多い店が出てきたら入れかえます。"],
        answer: `votes = ["たこ焼き", "クレープ", "たこ焼き", "からあげ", "クレープ", "たこ焼き"]\nshops = ["たこ焼き", "クレープ", "からあげ"]\nbest = 0\nwinner = ""\nfor shop in shops:\n    count = votes.count(shop)\n    print(f"{shop} {count}票")\n    if count > best:\n        best = count\n        winner = shop\nprint("決定", winner)\n`,
        tests: [
          {
            given: { votes: ["たこ焼き", "クレープ", "たこ焼き", "からあげ", "クレープ", "たこ焼き"] },
            expect: "たこ焼き 3票\nクレープ 2票\nからあげ 1票\n決定 たこ焼き",
          },
          {
            given: { votes: ["からあげ", "クレープ", "からあげ"] },
            expect: "たこ焼き 0票\nクレープ 1票\nからあげ 2票\n決定 からあげ",
          },
          {
            given: { votes: ["クレープ", "たこ焼き", "クレープ", "クレープ", "からあげ"] },
            expect: "たこ焼き 1票\nクレープ 3票\nからあげ 1票\n決定 クレープ",
          },
        ],
      },
      {
        id: "change",
        title: "おつりの硬貨",
        topic: "リストと割り算",
        text: ["おつりの金額（999円以下）を入力すると、硬貨の枚数がいちばん少なくなる組み合わせを、大きい硬貨から順に表示するプログラムを作りましょう。使わない硬貨は表示しません。"],
        example: { input: "780", output: "500円 1枚\n100円 2枚\n50円 1枚\n10円 3枚" },
        starter: `money = int(input("おつり: "))\ncoins = [500, 100, 50, 10, 5, 1]\n`,
        hints: ["大きい硬貨から順に、使えるだけ使います。", "枚数は money // coin、残りの金額は money % coin です。", "枚数が 0 より大きいときだけ表示します。"],
        answer: `money = int(input("おつり: "))\ncoins = [500, 100, 50, 10, 5, 1]\nfor coin in coins:\n    count = money // coin\n    if count > 0:\n        print(f"{coin}円 {count}枚")\n    money = money % coin\n`,
        tests: [
          { inputs: ["780"], expect: "500円 1枚\n100円 2枚\n50円 1枚\n10円 3枚" },
          { inputs: ["999"], expect: "500円 1枚\n100円 4枚\n50円 1枚\n10円 4枚\n5円 1枚\n1円 4枚" },
          { inputs: ["106"], expect: "100円 1枚\n5円 1枚\n1円 1枚" },
        ],
      },
      {
        id: "barcode",
        title: "バーコードの検査数字",
        topic: "文字列とあまり",
        text: [
          "商品のバーコードの13けた目は、読みまちがいを見つけるための検査数字です。最初の12けたを入力すると、検査数字を表示するプログラムを作りましょう。",
          "計算のしかた：左から奇数番目の数字はそのまま、偶数番目の数字は3倍にして、全部足します。その合計に足して10の倍数にするための、0から9までの数が検査数字です。",
        ],
        example: { input: "490123456789", output: "検査数字 4" },
        starter: `code = input("12けたの数字: ")\n`,
        hints: ["code[0] が左から1番目の文字です。int(code[0]) で数に変えられます。", "i が 0 から始まるので、i % 2 == 0 のときが奇数番目です。", "10 から「合計を10で割ったあまり」を引きます。あまりが 0 のときに 10 にならないよう、もう一度 10 で割ったあまりをとります。"],
        answer: `code = input("12けたの数字: ")\ntotal = 0\nfor i in range(12):\n    number = int(code[i])\n    if i % 2 == 0:\n        total = total + number\n    else:\n        total = total + number * 3\nprint("検査数字", (10 - total % 10) % 10)\n`,
        tests: [
          { inputs: ["490123456789"], expect: "検査数字 4" },
          { inputs: ["400638133393"], expect: "検査数字 1" },
          { inputs: ["491234500000"], expect: "検査数字 2" },
          { inputs: ["100000000003"], expect: "検査数字 0" },
        ],
      },
    ],
  },
];

/** 「4. ジェットコースターの身長制限（if と else）」のような題名 */
export const nameOf = (task: Task) => `${TASKS.indexOf(task) + 1}. ${task.title}（${task.topic}）`;

export const TASKS: Task[] = GROUPS.flatMap((group) => group.tasks);
