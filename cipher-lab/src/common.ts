import { h } from "../../shared/lab/lab.ts";

const bits = (n: number): string => n.toString(2).padStart(8, "0");
/** 送る人・通り道・受け取る人が、それぞれ何を知っているかを並べる */
export function road(cols: [string, string, (Node | string)[]][]): HTMLElement {
  return h("div", { class: "road" }, ...cols.map(([cls, title, body]) => h("div", { class: cls }, h("h3", {}, title), ...body.map((b) => (typeof b === "string" ? h("p", {}, b) : b)))));
}
export function common(): HTMLElement {
  const text = h("input", { class: "field mono", id: "msg", maxlength: 6, value: "9JI", autocomplete: "off", "aria-label": "送る文（半角6文字まで）", oninput: () => draw() });
  const keyIn = (id: string, v: number, label: string): HTMLInputElement => h("input", { class: "field mono num", id, type: "number", min: 0, max: 255, value: v, "aria-label": label, oninput: () => draw() });
  const a = keyIn("ka", 90, "花子の鍵"), b = keyIn("kb", 90, "ソラの鍵"), table = h("table", { class: "mono" }), stage = h("div");
  const num = (i: HTMLInputElement): number => Math.max(0, Math.min(255, Math.floor(Number(i.value) || 0)));
  const hid = h("p", { class: "big mono" }), got = h("p", { class: "big mono", id: "got" }), note = h("p", { "aria-live": "polite" });
  const draw = (): void => {
    const codes = [...text.value.normalize("NFKC")].filter((c) => c.charCodeAt(0) < 128).map((c) => c.charCodeAt(0)), ka = num(a), kb = num(b);
    table.replaceChildren(h("thead", {}, h("tr", {}, ...["文字", "文字コード", "鍵", "暗号文", "ソラの鍵で戻す"].map((t) => h("th", {}, t)))),
      h("tbody", {}, ...codes.map((c) => h("tr", {}, h("td", {}, String.fromCharCode(c)), h("td", {}, bits(c)), h("td", {}, bits(ka)), h("td", {}, h("b", {}, bits(c ^ ka))), h("td", {}, bits(c ^ ka ^ kb))))));
    hid.textContent = codes.map((c) => (c ^ ka).toString(16).toUpperCase().padStart(2, "0")).join(" ") || "—";
    got.textContent = codes.map((c) => { const x = c ^ ka ^ kb; return x > 32 && x < 127 ? String.fromCharCode(x) : x === 32 ? "␣" : "□"; }).join("") || "—";
    note.textContent = ka === kb ? "同じ鍵なので、元に戻りました。" : "鍵が違うので、元に戻りません。";
  };
  stage.append(road([["me", "花子", ["ソラに送る文", text, "花子の鍵（0〜255）", a]], ["net", "通り道", ["ここはだれでも見られます。", hid]], ["you", "ソラ", ["ソラの鍵（0〜255）", b, "戻した文", got, note]]]));
  const people = h("input", { type: "range", id: "people", min: 2, max: 40, value: 10, oninput: () => count() }), pv = h("b"), sum = h("p", { class: "calc" });
  const count = (): void => { const n = Number(people.value); pv.textContent = `${n}人`; sum.replaceChildren(`共通鍵だと ${n}×${n - 1}÷2 ＝ `, h("b", {}, `${n * (n - 1) / 2}個`), `　公開鍵だと 1人に2個で `, h("b", {}, `${n * 2}個`)); };
  draw(); count();
  return h("div", {},
    h("h2", {}, "同じ鍵でかくして、同じ鍵で戻す（共通鍵暗号）"),
    h("p", {}, "文字を0と1にして、鍵と違うけたを1にします（XOR）。同じ鍵でもう一度やると、元に戻ります。"), stage,
    h("details", {}, h("summary", {}, "0と1の変わり方を見る"), h("div", { class: "scroll" }, table)),
    h("h2", { class: "next" }, "鍵は、どうやって渡す？"),
    h("p", {}, "ソラに読んでもらうには、花子の鍵を先に伝えなければなりません。でも、同じ通り道で鍵を送ると、のぞいた人も文を読めてしまいます。これを鍵配送問題といいます。"),
    h("p", {}, "人数が増えると、鍵の数も問題になります。全員がほかの全員と、別々の鍵でやりとりするとします。"),
    h("label", { class: "slide half", for: "people" }, "やりとりする人数", pv), h("div", { class: "half" }, people), sum);
}
