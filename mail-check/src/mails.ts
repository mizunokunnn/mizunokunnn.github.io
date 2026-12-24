/** 判定するメール。会社も人もアドレスも、全部つくりもの（.example は実在しない住所に使う決まりの名前） */
export type Kind = "本物" | "フィッシング詐欺" | "ワンクリック詐欺" | "ショッピング詐欺";
/** 調べられる場所。sign が true ならあやしい印、false なら安心できる材料か、それだけでは決められないこと */
export interface Spot { text: string; sign: boolean; why: string; /** 答え合わせの見出しを変えるとき */ head?: string; /** リンクの本当の行き先 */ to?: string }
export interface Mail {
  id: string; name: string; from: Spot; to: string; date: string; subject: string;
  /** これまでのいきさつ。受け取った人だけが知っていること */
  known: string;
  body: (string | Spot)[]; kind: Kind; point: string;
}

export const MAILS: Mail[] = [
  {
    id: "library", name: "みなと市立図書館", date: "4月14日 10:02", to: "情報 花子 様",
    from: { text: "yoyaku@lib.minato-city.example", sign: false, why: "利用者カードに書いてあるアドレスと同じ。" },
    subject: "予約した本が用意できました",
    known: "先週、図書館で「海辺の自由研究」を予約した。",
    body: ["情報 花子 様\n\n予約された本が用意できました。\n\n書名：", { text: "海辺の自由研究", sign: false, why: "自分が予約した本と合っている。" }, "\n受け取り期限：4月21日\n\n", { text: "利用者カードを持って、カウンターまでお越しください。", sign: false, why: "リンクを開かせたり、情報を入力させたりしない。" }, "\n\nみなと市立図書館"],
    kind: "本物", point: "自分がしたこと（予約）と内容が合い、何も入力させない。",
  },
  {
    id: "bank", name: "みなと銀行", date: "4月15日 3:12", to: "お客様",
    from: { text: "support@minato-bank.security-check.example", sign: true, why: "アドレスは右から読む。持ち主は「security-check.example」で、銀行の「minato-bank.example」ではない。" },
    subject: "【重要】口座の利用を停止しました",
    known: "みなと銀行の口座を持っている。銀行のサイトは minato-bank.example。",
    body: [{ text: "お客様", sign: true, why: "銀行は口座の持ち主の名前を知っている。名前がないのは、大勢に同じ文を送っている印。" }, "\n\n不正な利用を確認したため、口座を停止しました。\n", { text: "24時間以内に確認しない場合、口座は解約されます。", sign: true, why: "期限で急がせ、考える時間をうばう手口。" }, "\n\n", { text: "https://minato-bank.example/login", sign: true, to: "https://minato-bank.security-check.example/login", why: "見えている文字と、本当の行き先が違う。" }, "\n\n口座番号と暗証番号を入力してください。"],
    kind: "フィッシング詐欺", point: "急がせて偽のサイトへ連れて行き、暗証番号を入力させる。",
  },
  {
    id: "code", name: "ナミネット", date: "4月15日 19:41", to: "hanako 様",
    from: { text: "no-reply@naminet.example", sign: false, why: "いつも届くナミネットのアドレスと同じ。" },
    subject: "確認コード：482 913",
    known: "たった今、自分でナミネットにログインしようとして「確認コードを送る」を押した。",
    body: ["hanako 様\n\nログインの確認コードは ", { text: "482 913", sign: false, why: "今、自分で送るように頼んだコード。" }, " です。\n", { text: "10分以内に入力してください。", sign: false, why: "期限はあるが、コードの安全のため。「急がせる言葉」だけで詐欺とは決められない。" }, "\n\n", { text: "このコードをだれにも教えないでください。心当たりがない場合は、何もしなくてかまいません。", sign: false, why: "リンクを開かせず、守り方を伝えている。" }],
    kind: "本物", point: "自分で頼んだ直後に届いた。頼んでいないのに届いたら、だれかがログインしようとした印。",
  },
  {
    id: "parcel", name: "カモメ運輸", date: "4月16日 12:20", to: "（宛先なし）",
    from: { text: "kamome-unyu@freemail-box.example", sign: true, why: "会社の連絡なのに、だれでも作れる無料メールのアドレス。" },
    subject: "お荷物のお届けについて",
    known: "今週、荷物が届く予定がある。どの会社が運ぶかは知らない。",
    body: ["お荷物をお届けにあがりましたが、不在のため持ち帰りました。\n\n下のページで再配達をお申しこみください。\n\n", { text: "再配達を申しこむ", sign: true, to: "http://kamome-saihaitatsu.example/app-install", why: "行き先の最後が app-install。再配達なのに、アプリを入れさせようとしている。" }, "\n\n", { text: "※伝票番号はページでご確認ください", sign: true, why: "本当の不在連絡なら、伝票番号が書いてある。番号がないと、公式サイトで確かめられない。" }],
    kind: "フィッシング詐欺", point: "だれにでも起こりそうな話でつり、不正なアプリや偽の入力画面へ連れて行く。",
  },
  {
    id: "shop-ok", name: "文具のしおり屋", date: "4月17日 18:05", to: "情報 花子 様",
    from: { text: "order@shioriya.example", sign: false, why: "注文したサイト shioriya.example と同じ。" },
    subject: "ご注文ありがとうございます（注文番号 S-20418）",
    known: "さっき、しおり屋のサイトでノートを3冊注文した。支払いはコンビニ払いにした。",
    body: ["情報 花子 様\n\nご注文を受け付けました。\n\n", { text: "方眼ノート A5　3冊　合計 990円", sign: false, why: "注文した物、数、金額が合っている。" }, "\nお支払い：コンビニ払い（期限 4月24日）\n\n", { text: "https://shioriya.example/orders", sign: false, to: "https://shioriya.example/orders", why: "見えている文字と行き先が同じで、注文したサイトの中のページ。" }],
    kind: "本物", point: "お金の話とリンクがあっても、注文の内容とアドレスが合っていれば本物と考えられる。",
  },
  {
    id: "click", name: "動画チャンネル事務局", date: "4月18日 23:55", to: "ご登録者 様",
    from: { text: "info@movie-touroku.example", sign: true, why: "使った覚えのないサービスの名前。" },
    subject: "ご登録ありがとうございます（料金のご請求）",
    known: "昼に、友だちが送ってきた動画のリンクを1回押した。登録も購入もしていない。",
    body: [{ text: "リンクを押した時点で、会員登録が完了しました。", sign: true, why: "押しただけでは契約は成り立たない。料金や申しこみの確認画面が必要。" }, "\n\n登録料 98,000円を、3日以内にお支払いください。\n\nお使いの端末：", { text: "スマートフォン／Webブラウザ", sign: true, why: "端末の種類は、どのサイトにも伝わる情報。これで名前や住所は分からない。こわがらせるために書いている。" }, "\n\n", { text: "退会をご希望の方は、本日中にお電話ください。", sign: true, why: "電話をかけると番号を知られ、もっと強く請求される。連絡してはいけない。" }],
    kind: "ワンクリック詐欺", point: "1回押しただけで「契約した」と思わせ、あわてて払わせる。無視して、大人に相談する。",
  },
  {
    id: "school", name: "みなと高校 事務室", date: "4月20日 8:30", to: "1年生 各位",
    from: { text: "jimu@minato-h.example", sign: false, why: "学校のプリントにあるアドレスと同じ。" },
    subject: "【重要】明日までに提出：健康調査票",
    known: "先週のホームルームで、健康調査票の紙をもらった。しめ切りは明日と聞いている。",
    body: [{ text: "1年生 各位", sign: false, why: "個人名はないが、学年全員あての連絡なので自然。" }, "\n\n", { text: "健康調査票のしめ切りは明日です。", sign: false, why: "「重要」「明日まで」と急いでいるが、教室で聞いた話と合っている。" }, "\nまだの人は、", { text: "紙の調査票を担任に出してください。", sign: false, why: "メールやサイトに書きこませない。" }, "\n\nみなと高校 事務室"],
    kind: "本物", point: "「重要」や「急ぎ」だけでは詐欺と決められない。別の方法（教室での話）で確かめられた。",
  },
  {
    id: "sale", name: "スニーカー公式アウトレット", date: "4月21日 20:10", to: "お客様",
    from: { text: "sale@sneaker-90off.example", sign: true, why: "「公式」と名乗るが、メーカーの名前がどこにもない。" },
    subject: "【本日限り】人気モデルが90％引き",
    known: "ほしいスニーカーがある。ふつうの店では16,000円くらい。",
    body: ["売り切れ続出の人気モデル！\n\n", { text: "通常 16,000円 → 1,600円", sign: true, why: "安すぎる。どの店にもない値段は、品物が届かない店のおとり。" }, "\n\n", { text: "お支払いは銀行振込（個人名義）のみ", sign: true, why: "店なのに個人の口座。先に払わせ、取り返しにくい方法しかない。" }, "\n\n", { text: "会社の住所と電話番号は、購入後にお知らせします。", sign: true, why: "通信販売では、住所や電話番号を示すことが法律（特定商取引法）で決まっている。" }],
    kind: "ショッピング詐欺", point: "安さでつり、お金だけ取って品物を送らない。偽物が届くこともある。",
  },
  {
    id: "friend", name: "ソラ", date: "4月22日 16:48", to: "花子",
    from: { text: "sora.umino@naminet-mail.example", sign: false, why: "ソラが前から使っているアドレスと同じ。ただし、乗っ取られることもあるので内容も見る。" },
    subject: "あしたの部活",
    known: "ソラは同じ写真部。今日の帰りに、集合場所をメールすると言っていた。",
    body: ["やっほー。\n\n", { text: "あしたの撮影、集合は9時に港の時計台ね。", sign: false, why: "帰りに話したことの続きで、内容が合っている。" }, "\n\n", { text: "三脚は私が持っていくよ。", sign: false, why: "お金、パスワード、コードを求めていない。" }, "\nじゃあね！"],
    kind: "本物", point: "いつもの相手で、話の流れが合い、大事な情報を求めていない。",
  },
  {
    id: "game", name: "ナミネット サポート", date: "4月23日 21:33", to: "hanako 様",
    from: { text: "support@naminet.example", sign: false, head: "決め手にならない", why: "本物と同じに見える。でも、差出人の表示は偽ることができる。ここだけで信じない。" },
    subject: "別の端末からログインがありました",
    known: "ナミネットを使っている。いつもアプリから開く。最近、新しい端末は使っていない。",
    body: ["hanako 様\n\n新しい端末からのログインを確認しました。\n心当たりがない場合は、パスワードを変更してください。\n\n", { text: "パスワードを変更する", sign: true, to: "https://naminet-support.example/reset", why: "ナミネットのサイトは naminet.example。naminet-support.example は、別の人が取れる別の名前。" }, "\n\n", { text: "変更には、今のパスワードと、届いた確認コードの両方が必要です。", sign: true, why: "偽の画面にコードまで入力させ、その場で使ってログインする手口。二要素認証も、コードを教えると破られる。" }],
    kind: "フィッシング詐欺", point: "名前も差出人も本物そっくり。メールのリンクは使わず、いつものアプリから確かめれば安全。",
  },
];
