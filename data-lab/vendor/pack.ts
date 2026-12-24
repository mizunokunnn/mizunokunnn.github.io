// pandasやmatplotlibから、このページで使わないものを抜いて packages.zip を作る。
// 使い方: node vendor/pack.ts <Pyodideの配布物（pyodide-314.0.8.tar.bz2）を展開したフォルダ>
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadPyodide } from "pyodide";

const NAMES = ["contourpy", "cycler", "kiwisolver", "matplotlib", "numpy", "packaging", "pandas", "pillow", "pyparsing", "python_dateutil", "six"];
const folder = process.argv[2];
const pyodide = await loadPyodide();
for (const name of NAMES) {
  const file = readdirSync(folder).find((entry) => entry.startsWith(`${name}-`) && entry.endsWith(".whl"));
  if (!file) throw new Error(`${name} がありません`);
  pyodide.unpackArchive(new Uint8Array(readFileSync(`${folder}/${file}`)), "zip", { extractDir: "/pack" });
}
// 起動を速くするため、先に .pyc に変換しておく（説明文は省く）。ライセンスの文書は残す
pyodide.runPython(`
import os, py_compile, re, zipfile
drop = re.compile(
    r"/tests?/|/f2py/|/sample_data/|/images/|/afm/|/pdfcorefonts/|/plot_directive/|/lib2to3/"
    r"|/(STIX|cm)[^/]*\\.ttf$|/DejaVu(Sans-|SansMono|Serif)[^/]*$|\\.(pyi|h|hpp|pxd|pyx|a|lib|c|build|in|typed)$"
    r"|/backend_(gtk|qt|wx|tk|mac|nb|web|pdf|pgf|ps|cairo)[^/]*$|/_(webp|avif)\\.[^/]*so$|\\.dist-info/(RECORD|WHEEL|top_level.txt|INSTALLER)$"
)
with zipfile.ZipFile("/packages.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=9) as out:
    for root, _, files in sorted(os.walk("/pack")):
        for name in sorted(files):
            path = os.path.join(root, name)
            inside = os.path.relpath(path, "/pack")
            if drop.search("/" + inside):
                continue
            if name.endswith(".py"):
                path = py_compile.compile(path, cfile=path + "c", dfile=inside, doraise=True, optimize=2, invalidation_mode=py_compile.PycInvalidationMode.UNCHECKED_HASH)
                inside += "c"
            out.write(path, inside)
`);
const zip = pyodide.FS.readFile("/packages.zip") as Uint8Array;
writeFileSync("vendor/packages.zip", zip);
console.log(`packages.zip ${(zip.length / 1e6).toFixed(1)} MB`);
