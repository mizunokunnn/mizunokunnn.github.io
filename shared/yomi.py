"""パチシリーズの、ふりがなの表（各ゲームの src/yomi.ts）を作る。せりふを直したら動かす。
  pip install sudachipy sudachidict_core
  python3 shared/yomi.py pc-adventure          表を作る
  python3 shared/yomi.py pc-adventure list     語と読みの一覧を出す（目で確かめる用）
読みのまちがいは shared/yomi-fix.txt に「語=読み」で書く。!読み は、数字なども含めた全体につける。
文脈で読みが変わる語（人=ひと/にん など）は、前後の文字を足した長い語を自動で表に入れ、全部の文で一致するまで続ける。"""
import json, re, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path
from sudachipy import Dictionary, SplitMode

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / sys.argv[1]
KAN = re.compile(r"[\u4e00-\u9fff々]+")
hira = lambda s: "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in s)

EXTRACT = r"""
const ts=require(process.argv[1]+'/node_modules/typescript'),fs=require('fs');const out=[];
for(const f of process.argv.slice(2)){const s=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),99,true);
(function w(n){if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)||n.kind===ts.SyntaxKind.TemplateHead||n.kind===ts.SyntaxKind.TemplateMiddle||n.kind===ts.SyntaxKind.TemplateTail)out.push(n.text);ts.forEachChild(n,w)})(s)}
console.log(JSON.stringify(out))"""

def texts():
    files = [f for f in sorted((GAME / "src").glob("*.ts")) if not re.match(r"chars|scenes|pixels|yomi", f.name)] + [ROOT / "shared/story.ts"]
    raw = json.loads(subprocess.run(["node", "-e", EXTRACT, str(GAME), *map(str, files)], capture_output=True, text=True, check=True).stdout)
    raw.append(re.sub(r"<style>.*?</style>|<script>.*?</script>|<!--.*?-->|<title>.*?</title>|<meta[^>]*>", "", (GAME / "src/template.html").read_text(), flags=re.S))
    for t in raw:
        # 途中で切れたタグ（テンプレートの前後）も落とす
        t = re.sub(r"^[^<>]*\">|<[^<>]*$", "\n", t) if "<" in t or '">' in t else t
        for s in re.split(r"<[^<>]*>|\n", t):
            if KAN.search(s): yield s

fix = {}
for line in (ROOT / "shared/yomi-fix.txt").read_text().splitlines():
    if "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1); fix[k] = v
FMAX = max(map(len, fix), default=1)
tok = Dictionary().tokenizer()

def align(surface, yomi):
    """「申し込む」「もうしこむ」から、漢字のかたまりごとの読みを取り出す"""
    pat = "".join("(.+?)" if KAN.fullmatch(p) else re.escape(hira(p)) for p in re.split(r"([\u4e00-\u9fff々]+)", surface) if p)
    m = re.fullmatch(pat, hira(yomi))
    return list(m.groups()) if m else None

seen = Counter(); where = {}
def gold(s):
    """文の中の (始まり, 終わり, 読み) の並び"""
    spans, taken = [], [False] * len(s)
    i = 0
    while i < len(s):
        hit = next(((s[i:i + n], y) for n in range(min(FMAX, len(s) - i), 0, -1) for l in ("^", "") for r in ("$", "")
                    if (y := fix.get(l + s[i:i + n] + r)) and (not l or i == 0) and (not r or i + n == len(s))), None)
        if hit:
            w, y = hit; n = len(w)
            if y[0] == "!": spans.append((i, i + n, y))
            else:
                for m, r in zip(KAN.finditer(w), y.split(",")): spans.append((i + m.start(), i + m.end(), r))
            taken[i:i + n] = [True] * n
            i += n
        else: i += 1
    for m in tok.tokenize(s, SplitMode.C):
        a, w = m.begin(), m.surface()
        if not KAN.search(w) or all(taken[a + k] for k, c in enumerate(w) if KAN.match(c)): continue
        ys = align(w, m.reading_form())
        if any(taken[a:a + len(w)]) or ys is None:
            # 一部だけ直した語は、残りを1字ずつ読む
            for r in KAN.finditer(w):
                free = [k for k in range(r.start(), r.end()) if not taken[a + k]]
                if free: spans.append((a + free[0], a + free[-1] + 1, hira(tok.tokenize(w[free[0]:free[-1] + 1], SplitMode.C)[0].reading_form())))
            print("要確認", w, m.reading_form(), "…", s[:40], file=sys.stderr)
            continue
        for r, y in zip(KAN.finditer(w), ys): spans.append((a + r.start(), a + r.end(), y))
        seen[(w, hira(m.reading_form()))] += 1; where.setdefault((w, hira(m.reading_form())), s)
    return sorted(spans)

pieces = {}
for t in dict.fromkeys(texts()):
    clean = t.replace("**", ""); g = gold(clean); p = 0
    for part in t.split("**"):
        for a, b, y in g:
            if a < p + len(part) < b: print("太字の切れ目をまたぐ", clean[a:b], y, "…", clean[:40], file=sys.stderr)
        if KAN.search(part): pieces[part] = [(max(a, p) - p, min(b, p + len(part)) - p, y) for a, b, y in g if a < p + len(part) and b > p]
        p += len(part)

if sys.argv[2:] == ["list"]:
    for (w, y), n in sorted(seen.items()): print(f"{w} {y}")
    sys.exit()

D = {}
def value(s, g, a, b):
    """s[a:b] を1つの語として表に入れるときの読み。途中で切れるなら None"""
    inside = [x for x in g if x[0] < b and x[1] > a]
    if any(x[0] < a or x[1] > b for x in inside): return None
    if any(x[2][0] == "!" for x in inside): return inside[0][2] if len(inside) == 1 and (inside[0][0], inside[0][1]) == (a, b) else None
    out = []
    for m in KAN.finditer(s[a:b]): out.append("".join(y for p, q, y in inside if p >= a + m.start() and q <= a + m.end()))
    return ",".join(out)
def sim(s):
    out, i, L = [], 0, max(map(len, D), default=1)
    while i < len(s):
        n = next((n for n in range(min(L, len(s) - i), 0, -1) if s[i:i + n] in D), 0)
        if not n: i += 1; continue
        y = D[s[i:i + n]]
        if y[0] == "!": out.append((i, i + n, y))
        else: out += [(i + m.start(), i + m.end(), r) for m, r in zip(KAN.finditer(s[i:i + n]), y.split(","))]
        i += n
    return out
def flat(s, spans):
    """かたまりの切れ目がちがっても、つなげた読みが同じなら同じとみなす"""
    out = []
    for m in KAN.finditer(s):
        inside = [x for x in spans if x[0] < m.end() and x[1] > m.start()]
        out.append((m.start(), sum(min(x[1], m.end()) - max(x[0], m.start()) for x in inside) == m.end() - m.start(), "".join(x[2] for x in inside)))
    return out

count = defaultdict(Counter)
for s, g in pieces.items():
    for a, b, y in g: count[s[a:b]][y] += 1
for k, c in count.items(): D[k] = c.most_common(1)[0][0]
for _ in range(60):
    bad = 0
    for s, g in pieces.items():
        fa, fb = flat(s, g), flat(s, sim(s))
        if fa == fb: continue
        bad += 1
        pos = next(x[0] for x, y in zip(fa, fb) if x != y); run = KAN.match(s, pos)
        a0, b0 = min(x[0] for x in g if x[1] > run.start()), max(x[1] for x in g if x[0] < run.end())
        done = False
        for size in range(0, 12):
            for l in range(0, size + 1):
                a, b = a0 - l, b0 + size - l
                if a < 0 or b > len(s): continue
                v = value(s, g, a, b)
                if v is None or D.get(s[a:b]) is not None: continue
                D[s[a:b]] = v; done = True; break
            if done: break
        if not done: D[s] = value(s, g, 0, len(s)) or ""
    if not bad: break
else: sys.exit("読みがそろわない文があります")
(GAME / "src/yomi.ts").write_text("/** ふりがなの表。shared/yomi.py が書き出す（手で直さない） */\nexport const YOMI = " + json.dumps("|".join(f"{k}={v}" for k, v in sorted(D.items())), ensure_ascii=False) + ";\n")
print(f"{GAME.name}: 文 {len(pieces)}、語 {len(D)}、{sum(len(k) + len(v) + 2 for k, v in D.items()) * 3 // 1024}KB")
