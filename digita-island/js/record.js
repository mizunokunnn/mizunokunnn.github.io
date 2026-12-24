var RECORD = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../shared/record.ts
  var record_exports = {};
  __export(record_exports, {
    openRecord: () => openRecord,
    plain: () => plain
  });
  var CSS = `#rec{position:fixed;inset:0;z-index:60;overflow:auto;background:#e9edf1;color:#222;padding:16px 12px 40px;font-size:16px;line-height:1.6;text-align:left;font-weight:400;user-select:text;-webkit-user-select:text}
#rec *{box-sizing:border-box;margin:0}
#rec .bar{max-width:760px;margin:0 auto 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#rec .bar button{font:inherit;font-weight:700;color:#fff;background:#1d5fae;border:2px solid #1d5fae;border-radius:10px;padding:8px 16px;min-height:44px;cursor:pointer;box-shadow:none}
#rec .bar button.sub{background:#fff;color:#1d5fae}
#rec .bar p{flex-basis:100%;font-size:15px}
#rec .doc{max-width:760px;margin:0 auto;background:#fff;border:1px solid #b9c2cb;padding:24px 26px}
#rec h2{font-size:22px;font-weight:700}#rec h3{font-size:18px;font-weight:700;margin-top:20px;padding-bottom:3px;border-bottom:2px solid #1d5fae}
#rec .who{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:10px}
#rec .who input{font:inherit;flex:1 1 220px;min-width:0;padding:6px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222}
#rec ol{padding-left:1.5em;margin-top:6px}#rec li{margin-top:6px;white-space:pre-wrap}#rec li span{display:block}
#rec .ask{margin-top:10px;font-weight:700}#rec textarea{display:block;width:100%;margin-top:4px;font:inherit;font-weight:400;padding:8px 10px;border:2px solid #7c8894;border-radius:8px;background:#fff;color:#222;min-height:84px;resize:vertical}
#rec .copy{display:none;white-space:pre-wrap;border:1px solid #7c8894;min-height:84px;padding:8px 10px;margin-top:4px}
@media print{body>*:not(#rec){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}#rec{position:static;overflow:visible;padding:0;background:#fff}#rec .bar{display:none}#rec .doc{border:0;max-width:none;padding:0}#rec textarea{display:none}#rec .copy{display:block}#rec li,#rec .ask{break-inside:avoid}}`;
  var el = (tag, text = "", cls = "") => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  var plain = (t) => t.replace(/\*\*|\u2060/g, "");
  var two = (n) => String(n).padStart(2, "0");
  var stamp = (d) => `${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
  var lines = (it) => [`自分の答え：${it.mine}`, ...it.right ? [`正しい答え：${it.right}`] : [], ...it.again ? ["もう一度といて、正解した"] : []];
  var owner = "";
  function paint(game, when, nick, parts) {
    const W = 1e3, M = 56, c = document.createElement("canvas"), g = c.getContext("2d"), family = getComputedStyle(document.body).fontFamily;
    const run = (draw) => {
      let y = M;
      const put = (t, size, bold, x = M, gap = 0, color = "#222") => {
        y += gap;
        g.font = `${bold ? 700 : 400} ${size}px ${family}`;
        g.fillStyle = color;
        for (const raw of t.split("\n")) {
          let line = "";
          const flush = () => {
            if (draw) g.fillText(line, x, y + size);
            y += size * 1.55;
            line = "";
          };
          for (const ch of raw) {
            if (g.measureText(line + ch).width > W - M - x) flush();
            line += ch;
          }
          flush();
        }
      };
      put(`学習の記録　${game}`, 34, true);
      put(`組・番号・名前：${owner || "（未記入）"}`, 24, false, M, 6);
      put(`${nick ? `ゲームでの名前：${nick}　　` : ""}${when}`, 20, false, M, 0, "#555");
      for (const p of parts) {
        put(p.title, 27, true, M, 26, "#1d5fae");
        if (draw) {
          g.fillStyle = "#1d5fae";
          g.fillRect(M, y - 2, W - M * 2, 3);
        }
        put(p.score, 21, false, M, 8);
        if (p.items.length) put("まちがえた問題と、最初の答え", 21, true, M, 8);
        p.items.forEach((it, i) => {
          put(`${i + 1}. ${it.q}`, 21, false, M + 8, 6);
          lines(it).forEach((t) => put(t, 20, false, M + 40, 0, "#444"));
        });
        if (p.ask) {
          put(p.ask, 21, true, M, 14);
          put(p.text || "（まだ書いていない）", 22, false, M + 16, 4, p.text ? "#222" : "#777");
        }
      }
      return y + M;
    };
    c.width = W;
    c.height = 10;
    const H = Math.ceil(run(false));
    c.height = H;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    run(true);
    return c;
  }
  function openRecord(game, nick, parts, onClose) {
    document.querySelector("#rec")?.remove();
    if (!document.querySelector("#rec-css")) {
      const s = el("style", CSS);
      s.id = "rec-css";
      document.head.append(s);
    }
    const back = document.activeElement, when = stamp(/* @__PURE__ */ new Date());
    const root = el("div");
    root.id = "rec";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "学習の記録");
    for (const k of ["keydown", "keyup", "pointerdown"]) root.addEventListener(k, (e) => {
      e.stopPropagation();
      if (e.key === "Escape") close();
    });
    const close = () => {
      root.remove();
      onClose?.();
      back?.focus({ preventScroll: true });
    };
    const bar = el("div", "", "bar"), note = el("p");
    note.setAttribute("aria-live", "polite");
    const shot = el("button", "画像で保存"), print = el("button", "印刷する", "sub"), quit = el("button", "ゲームにもどる", "sub");
    note.textContent = "組・番号・名前を入れて、画像か印刷で提出しよう。この記録は、どこにも送られません。";
    shot.onclick = () => paint(game, when, nick, parts).toBlob((b) => {
      if (!b) {
        note.textContent = "画像を作れませんでした。「印刷する」を使ってください。";
        return;
      }
      const a = el("a"), url = URL.createObjectURL(b);
      a.href = url;
      a.download = `学習の記録_${game}_${when.replace(/\D/g, "")}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e4);
      note.textContent = "画像を作りました。「ダウンロード」のフォルダを見てください。見つからないときは「印刷する」か、画面の写真で提出できます。";
    });
    print.onclick = () => window.print();
    quit.onclick = close;
    bar.append(shot, print, quit, note);
    const doc = el("div", "", "doc"), who = el("div", "", "who"), lab = el("label", "組・番号・名前"), inp = el("input");
    inp.id = "rec-who";
    inp.maxLength = 30;
    inp.autocomplete = "off";
    inp.placeholder = "例 1年2組3番 情報花子";
    inp.value = owner;
    lab.htmlFor = inp.id;
    inp.oninput = () => {
      owner = inp.value;
    };
    who.append(lab, inp);
    doc.append(el("h2", `学習の記録　${game}`), who, el("p", `${nick ? `ゲームでの名前：${nick}　　` : ""}${when}`));
    parts.forEach((p, i) => {
      doc.append(el("h3", p.title), el("p", p.score));
      if (p.items.length) {
        const ol = el("ol");
        for (const it of p.items) {
          const li = el("li", it.q);
          li.append(...lines(it).map((t2) => el("span", t2)));
          ol.append(li);
        }
        doc.append(el("p", "まちがえた問題と、最初の答え"), ol);
      }
      if (!p.ask) return;
      const l = el("label", p.ask, "ask"), t = el("textarea"), copy = el("div", p.text, "copy");
      l.style.display = "block";
      t.id = `rec-t${i}`;
      l.htmlFor = t.id;
      t.maxLength = 300;
      t.value = p.text;
      t.oninput = () => {
        p.text = t.value;
        copy.textContent = t.value;
      };
      doc.append(l, t, copy);
    });
    root.append(bar, doc);
    document.body.append(root);
    inp.focus({ preventScroll: true });
  }
  return __toCommonJS(record_exports);
})();
