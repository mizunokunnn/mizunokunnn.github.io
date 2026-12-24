// 「解説」タブの説明。いま書いてあるコードに出てくるものだけを選んで出す。
export interface Entry {
  name: string;
  about: string;
  /** コードのどこに出てくるかを探す目印 */
  find: RegExp;
}

const GROUPS: { title: string; entries: Entry[] }[] = [
  {
    title: "ライブラリ",
    entries: [
      { name: "sqlite3", find: /^\s*(import|from) sqlite3/, about: "データベースにつないで、SQLを動かす道具です。Pythonに最初から入っています。" },
      { name: "pandas（pd）", find: /^\s*(import|from) pandas/, about: "表の形のデータを計算する道具です。Excelの表を、コードで動かすイメージです。as pd は「短く pd と呼ぶ」という意味です。" },
      { name: "matplotlib.pyplot（plt）", find: /^\s*(import|from) matplotlib/, about: "グラフをかく道具です。plt と短く呼びます。" },
      { name: "numpy（np）", find: /^\s*(import|from) numpy/, about: "たくさんの数をまとめて計算する道具です。np と短く呼びます。pandas も中で使っています。" },
      { name: "random", find: /^\s*(import|from) random/, about: "乱数（でたらめな数）を作る道具です。Pythonに最初から入っています。" },
    ],
  },
  {
    title: "データを取り出す",
    entries: [
      { name: "sqlite3.connect(ファイル名)", find: /\bsqlite3\.connect\(/, about: "データベースのファイルにつなぎます。つながった相手を con という変数に入れておき、SQLを実行するときに渡します。" },
      { name: "pd.read_sql(SQL, con)", find: /\bread_sql\(/, about: "SQLを実行して、結果を表（DataFrame）にします。SQLの中に ? があるときは、params で渡した値が入ります。" },
      { name: "pd.read_csv(ファイル名)", find: /\bread_csv\(/, about: "CSVファイルを読んで、表（DataFrame）にします。" },
      { name: '""" 〜 """', find: /"""/, about: "何行にもわたる文字を書くときの囲みです。ここでは長いSQLを書くのに使っています。" },
    ],
  },
  {
    title: "表をあつかう（pandas）",
    entries: [
      { name: 'df["列名"]', find: /\b\w+\["[^"\]]+"\]/, about: "表から、その名前の列を1つ取り出します。df は表を入れた変数の名前です。" },
      { name: ".head(数)", find: /\.head\(/, about: "上から数えて、その数だけ取り出します。" },
      { name: ".tail(数)", find: /\.tail\(/, about: "下から数えて、その数だけ取り出します。" },
      { name: ".iloc[番号]", find: /\.iloc\[/, about: "上から何番目かで取り出します。番号は0から数えるので、[6:] は「7つ目から最後まで」です。" },
      { name: ".loc[名前]", find: /\.loc\[/, about: "行の名前で取り出します。z.loc[\"神戸市\"] なら、神戸市の行です。" },
      { name: ".iterrows()", find: /\.iterrows\(/, about: "表を上から1行ずつ取り出します。for と組み合わせて使います。i に行の番号、row にその行の中身が入ります。" },
      { name: ".sort_values()", find: /\.sort_values\(/, about: "小さい順に並べかえます。ascending=False をつけると、大きい順になります。" },
      { name: ".pivot(index, columns, values)", find: /\.pivot\(/, about: "縦に長い表を、縦と横に広がる表に作りかえます。index が縦の見出し、columns が横の見出し、values が中に入る値です。" },
      { name: ".set_index(列名)", find: /\.set_index\(/, about: "その列を、行の見出しにします。見出しが同じ行どうしで計算できるようになります。" },
      { name: ".drop(名前)", find: /\.drop\(/, about: "その名前の行を取り除きます。" },
      { name: ".T", find: /\.T\b/, about: "表の縦と横を入れかえます。" },
    ],
  },
  {
    title: "計算する",
    entries: [
      { name: ".mean()", find: /\.mean\(/, about: "平均を出します。表に使うと、列ごとの平均が出ます。" },
      { name: ".sum()", find: /\.sum\(/, about: "合計を出します。" },
      { name: ".median()", find: /\.median\(/, about: "中央値を出します。小さい順に並べたときの、真ん中の値です。" },
      { name: ".quantile(割合)", find: /\.quantile\(/, about: "小さい方から数えて、その割合にあたる値を出します。0.25 が第1四分位数、0.75 が第3四分位数です。" },
      { name: ".std()", find: /\.std\(/, about: "標準偏差を出します。データの散らばりの大きさを表す数です。" },
      { name: ".corr(もう1つの列)", find: /\.corr\(/, about: "2つの列の相関係数を出します。-1から1までの数で、0に近いほど関係が弱いという意味です。" },
      { name: ".corrwith(相手)", find: /\.corrwith\(/, about: "表の全部の列について、相手との相関係数をまとめて出します。" },
      { name: ".round(けた数)", find: /\.round\(/, about: "表や列の数を、小数の決まったけたで丸めます。" },
      { name: "round(数, けた数)", find: /(?<![.\w])round\(/, about: "1つの数を丸めます。けた数を書かないと整数になります。" },
      { name: "np.polyfit(x, y, 1)", find: /\bpolyfit\(/, about: "点の並びにいちばん合う式を探します。1 は直線（1次式）という意味で、傾き a と切片 b の2つが返ってきます。" },
      { name: "np.arange(始め, 終わり)", find: /\barange\(/, about: "続いた数の並びを作ります。終わりの数は入りません。range と違い、並び全体にまとめて計算できます。" },
      { name: "random.randint(最小, 最大)", find: /\brandint\(/, about: "最小から最大までの整数を、でたらめに1つ選びます。最大の数も入ります。" },
      { name: "random.random()", find: /\brandom\.random\(/, about: "0以上1未満の小数を、でたらめに1つ作ります。" },
    ],
  },
  {
    title: "グラフをかく（matplotlib）",
    entries: [
      { name: "plt.bar(名前, 値)", find: /\.bar\(/, about: "縦向きの棒グラフをかきます。" },
      { name: "plt.barh(名前, 値)", find: /\.barh\(/, about: "横向きの棒グラフをかきます。h は horizontal（横向き）の頭文字です。" },
      { name: "plt.plot(x, y)", find: /\bplt\.plot\(/, about: "点を線でつないだ、折れ線グラフをかきます。marker は点の形、linestyle は線の種類、label は凡例に出す名前です。" },
      { name: "plt.pie(値)", find: /\.pie\(/, about: "円グラフをかきます。labels は名前、autopct は割合の書き方、startangle は始める角度です。" },
      { name: "plt.scatter(x, y)", find: /\.scatter\(/, about: "散布図をかきます。x と y の組が、1つの点になります。" },
      { name: "plt.boxplot(データのリスト)", find: /\.boxplot\(/, about: "箱ひげ図をかきます。リストに入れたデータの数だけ、箱が並びます。" },
      { name: "plt.axhline(高さ)", find: /\.axhline\(/, about: "その高さに、横向きの線を1本引きます。目安の値を示すのに使います。" },
      { name: 'plt.axis("square")', find: /\bplt\.axis\(/, about: "縦と横の目盛りの幅をそろえて、正方形の枠にします。" },
      { name: "plt.annotate(文字, 場所)", find: /\.annotate\(/, about: "グラフの中に文字を書きます。xytext と textcoords で、点から少しずらした場所を決めています。" },
      { name: "plt.title(文字)", find: /\bplt\.title\(/, about: "グラフの題名をつけます。" },
      { name: "plt.xlabel(文字)", find: /\.xlabel\(/, about: "横の軸に名前をつけます。単位も書きましょう。" },
      { name: "plt.ylabel(文字)", find: /\.ylabel\(/, about: "縦の軸に名前をつけます。単位も書きましょう。" },
      { name: "plt.xticks(数の並び)", find: /\.xticks\(/, about: "横の軸の目盛りを、どこにつけるか決めます。2つ目に名前のリストを渡すと、数の代わりに名前が出ます。" },
      { name: "plt.legend()", find: /\.legend\(/, about: "凡例（どの線や点が何を表すか）を出します。名前は label で決めます。" },
      { name: "plt.gca()", find: /\.gca\(/, about: "いまかいているグラフの枠を取り出します。細かい設定を変えるときに使います。" },
      { name: ".invert_yaxis()", find: /\.invert_yaxis\(/, about: "縦の軸の上下を逆にします。" },
      { name: "plt.show()", find: /\bplt\.show\(/, about: "できあがったグラフを画面に出します。" },
    ],
  },
  {
    title: "Pythonの基本",
    entries: [
      { name: "print(値)", find: /(?<![.\w])print\(/, about: "文字や計算の結果を画面に出します。何も入れないと、空の行が出ます。" },
      { name: "list(並び)", find: /(?<![.\w])list\(/, about: "表の列などを、ふつうのリストに変えます。リストどうしは + でつなげます。" },
      { name: "range(始め, 終わり, 間隔)", find: /(?<![.\w])range\(/, about: "決まった間隔で並ぶ数を作ります。終わりの数は入りません。" },
      { name: "len(並び)", find: /(?<![.\w])len\(/, about: "いくつ入っているかを数えます。表なら行の数です。" },
      { name: "sum(並び)", find: /(?<![.\w])sum\(/, about: "リストの中の数を、全部足します。" },
      { name: "max(並び)", find: /(?<![.\w])max\(/, about: "いちばん大きい数を選びます。max(0, 数) と書くと、0より小さくならないようにできます。" },
      { name: "リスト.append(値)", find: /\.append\(/, about: "リストの最後に、値を1つ足します。" },
      { name: "リスト.count(値)", find: /\.count\(/, about: "リストの中に、その値がいくつあるかを数えます。" },
      { name: "def 名前(受け取る値):", find: /^\s*def \w/, about: "自分で関数を作ります。同じ処理に名前をつけておくと、何度でも使えます。return は、結果を返す命令です。" },
      { name: "for 変数 in 並び:", find: /^\s*for\b.*\bin\b/, about: "並びから1つずつ取り出して、下の字下げした部分をくり返します。" },
      { name: "if 条件:", find: /^\s*if\b/, about: "条件に合うときだけ、下の字下げした部分を実行します。or は「どちらかに合えば」、and は「両方に合えば」です。" },
    ],
  },
  {
    title: "SQL",
    entries: [
      { name: "SELECT 列 FROM 表", find: /\bSELECT\b/, about: "表から、見たい列を取り出します。* は「全部の列」です。" },
      { name: "WHERE 条件", find: /\bWHERE\b/, about: "条件に合う行だけにします。文字は ' で囲みます。" },
      { name: "JOIN 表 ON 条件", find: /\bJOIN\b/, about: "2つの表を、同じ値を目印にして横につなぎます。" },
      { name: "GROUP BY 列", find: /\bGROUP BY\b/, about: "その列が同じ行を、1つにまとめます。" },
      { name: "SUM(列)", find: /\bSUM\(/, about: "まとめた行の合計を出します。" },
      { name: "AS 名前", find: /\bAS\b/, about: "結果の列に、新しい名前をつけます。" },
      { name: "ORDER BY 列", find: /\bORDER BY\b/, about: "並べかえます。DESC をつけると、大きい順です。" },
      { name: "LIMIT 数", find: /\bLIMIT\b/, about: "上からその数の行だけにします。" },
    ],
  },
];

/** 行の番号を出すのは、見やすいように5つまで */
const MAX_LINES = 5;

export function lookUp(code: string): { title: string; items: { entry: Entry; lines: number[] }[] }[] {
  // コメントは探さない。" の中の # はコメントではないので残す
  const lines = code.split("\n").map((line) => line.replace(/^((?:[^"#]|"[^"]*")*)#.*$/, "$1"));
  return GROUPS.map(({ title, entries }) => ({
    title,
    items: entries
      .map((entry) => ({ entry, lines: lines.flatMap((line, i) => (entry.find.test(line) ? [i + 1] : [])).slice(0, MAX_LINES) }))
      .filter((item) => item.lines.length > 0)
      .sort((a, b) => a.lines[0] - b.lines[0]),
  })).filter((group) => group.items.length > 0);
}
