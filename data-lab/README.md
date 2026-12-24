# Pythonでデータ分析

ブラウザだけで、SQLで取り出したデータをpandasで分析し、matplotlibでグラフにするページ。`index.html` 1ファイル（約26MB）にPython本体、部品、データが入っていて、外部とは通信しない。ファイルを直接開いても使える。

`index.html` は自動生成なので、直すときは `src/`（TypeScript）を直してから作り直す。

```
npm ci
npm run build
PLAYWRIGHT=<playwrightの場所> node tools/play.cjs   # 全部のテーマを動かして確かめる
```

- `src/guide.ts` 「解説」タブの説明。テーマに新しい関数を使ったら、ここにも足す（`tools/play.cjs` が抜けを見つける）
- `src/asks.ts` テーマごとに、結果から考えて書く問い。テーマを足したら、ここにも足す。提出用の記録は `../shared/record.ts` と `../shared/why.ts`
- `src/themes.ts` テーマとコード、`src/main.ts` 画面、`src/worker.ts` と `src/runner.py` Pythonを動かす側
- データと表の説明は `../sql-playground/`、ふつうのエラーの説明は `../python-playground/src/errors.ts` のものを使う。（ER図の `er.ts` も）。どちらかを変えたら、ここも作り直す
- `vendor/packages.zip` は、[Pyodide 314.0.8の配布物](https://github.com/pyodide/pyodide/releases/tag/314.0.8)から使うものだけを `vendor/pack.ts` で集めたもの。Pyodideの版を上げるときは作り直す
- `vendor/BIZUDPGothic-subset.ttf` は、BIZ UDPゴシックからJIS第1水準の漢字、かな、データに出る文字だけを残したもの。ほかの漢字はグラフで□になる

## データ

独立行政法人統計センター「[教育用標準データセット（SSDSE）](https://www.nstac.go.jp/use/literacy/ssdse/)」を加工。くわしくは `../sql-playground/README.md`。

## 同梱しているもの

- [Pyodide](https://github.com/pyodide/pyodide)（MPL-2.0）と、その中の [CPython](https://github.com/python/cpython)（PSF License）
- pandas、NumPy、contourpy、cycler、kiwisolver（BSD）、matplotlib（matplotlib License）、Pillow（MIT-CMU）、pyparsing、six（MIT）、python-dateutil、packaging（Apache-2.0 / BSD）。ライセンスの文書は `vendor/packages.zip` の中
- [BIZ UDPゴシック](https://github.com/googlefonts/morisawa-biz-ud-gothic)（SIL OFL 1.1、`vendor/OFL.txt`）
- [CodeMirror](https://codemirror.net/)（MIT）
