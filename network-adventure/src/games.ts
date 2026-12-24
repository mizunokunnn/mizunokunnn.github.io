/** 1章のミニゲーム3つ。まちがえても減点せず、何度でもやり直せる */
import { INK, line } from "./chars.ts";
import { sfx } from "./sound.ts";
import { $, calm, closePanel, openPanel, tip, wait } from "./ui.ts";

const PIECES = ["ソラが", "きらい", "じゃ", "ない"];

/** 1本の線を2人で使う。小さく分けるほど、となりの待ち時間が短くなる */
export async function shareGame(): Promise<void> {
  const card = openPanel("1本の線をゆずりあえ！", "となりの「OK」も同じ線を使いたい。まずは**分けずに**発車してみよう。",
    `<svg viewBox="0 0 440 190" role="img" aria-label="荷物が1本の線を順番に通る図"></svg>
     <div class="seg">${["分けない", "2つに分ける", "4つに分ける"].map((t, i) => `<button data-n="${2 ** i}" aria-pressed="${i === 0}" ${i ? "disabled" : ""}>${t}</button>`).join("")}</div>
     <button class="big">発車</button>`);
  const svg = $<SVGSVGElement>("svg", card), go = $<HTMLButtonElement>(".big", card);
  const seg = [...card.querySelectorAll<HTMLButtonElement>(".seg button")];
  const U = 26, GATE = 250;
  let n = 1;
  const queue = (): { t: string; u: number; ok: boolean }[] => {
    const mine = n === 1 ? [PIECES.join("")] : n === 2 ? ["ソラがきらい", "じゃない"] : PIECES;
    const q = mine.map((t) => ({ t, u: 8 / n, ok: false }));
    q.splice(1, 0, { t: "OK", u: 1.7, ok: true });
    return q;
  };
  const paint = (moved: number, sec: number): void => {
    let x = GATE + moved, s = "";
    for (const b of queue()) {
      x -= b.u * U;
      const size = b.ok ? 19 : n === 2 ? 15.5 : 19;
      s += `<g><rect x="${x + 2}" y="92" width="${b.u * U - 4}" height="44" rx="7" fill="${b.ok ? "#8fc7e8" : "#ffd23f"}" ${line(4)}/><text x="${x + (b.u * U) / 2}" y="121" text-anchor="middle" font-size="${size}" font-weight="700" fill="${INK}" textLength="${Math.min(b.u * U - 14, b.t.length * size).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${b.t}</text></g>`;
    }
    svg.innerHTML = `<path d="M${GATE} 138 H450 V152 H${GATE}Z" fill="#8b98a8" ${line(4)}/><path d="M-10 138 H${GATE} V152 H-10Z" fill="#d8cbb6" ${line(4)}/>${s}
      <path d="M${GATE - 6} 60 h12 v96 h-12Z" fill="#e5533d" ${line(4)}/><rect x="${GATE - 48}" y="26" width="96" height="36" rx="9" fill="#fffaf0" ${line(4)}/><text x="${GATE}" y="51" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">線の入口</text>
      <text x="8" y="180" font-size="20" font-weight="700" fill="${INK}">「OK」の待ち時間：<tspan fill="#b3370b" font-size="25">${sec}</tspan>秒</text>`;
  };
  paint(0, 0);
  seg.forEach((b) => { b.onclick = () => {
    n = Number(b.dataset.n);
    seg.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    sfx("click");
    tip(card, "");
    paint(0, 0);
  }; });
  await new Promise<void>((end) => {
    go.onclick = async () => {
      go.disabled = true;
      seg.forEach((b) => { b.disabled = true; });
      tip(card, "");
      sfx("jump");
      const need = 8 / n, all = 9.7 * U, ms = calm ? 1 : 3200, t0 = performance.now();
      await new Promise<void>((r) => {
        const step = (): void => {
          const p = Math.min(1, (performance.now() - t0) / ms), moved = p * all;
          paint(moved, Math.min(need, Math.floor(moved / U)));
          if (p < 1) requestAnimationFrame(step); else r();
        };
        step();
      });
      await wait(300);
      if (n === 4) {
        sfx("ok");
        tip(card, "2秒で通れた！ 荷物の**量は同じ**でも、小さく分けると**ゆずりあえる**。");
        await wait(2600);
        end();
        return;
      }
      sfx("ng");
      $(".lead", card).textContent = "となりの「OK」を、2秒以内に通してあげよう。";
      tip(card, n === 1 ? "8秒も待たせてしまった。「OK」を**2秒以内**に通すには、どう分ける？" : "4秒。だいぶ早くなった。**2秒以内**まで、もう一息！");
      go.disabled = false;
      seg.forEach((b) => { b.disabled = false; });
    };
  });
  closePanel();
}

/** 番号がないと元に戻せない、を体験してから、番号順に並べる */
export async function orderGame(): Promise<void> {
  const card = openPanel("届いた言葉は、どっち？", "2つの荷物が届いた。中身を合わせると、何という言葉だろう？", `<div class="tiles"></div><p class="out" aria-live="polite"></p><div class="seg"></div>`);
  const tiles = $(".tiles", card), out = $(".out", card), seg = $(".seg", card);
  const make = (t: string, no = 0): HTMLButtonElement => {
    const b = document.createElement("button");
    b.className = "tile";
    b.textContent = t;
    if (no) {
      const i = document.createElement("i");
      i.textContent = String(no);
      b.prepend(i);
    }
    return b;
  };
  tiles.replaceChildren(...["わ", "に"].map((t) => { const b = make(t); b.disabled = true; return b; }));
  out.textContent = "？？";
  await new Promise<void>((r) => {
    seg.replaceChildren(...["わに", "にわ", "決められない"].map((t, i) => {
      const b = document.createElement("button");
      b.textContent = t;
      b.onclick = () => {
        seg.querySelectorAll("button").forEach((o) => { o.disabled = true; });
        sfx(i === 2 ? "ok" : "ng");
        tip(card, i === 2 ? "そのとおり。「わに」とも「にわ」とも読める。**手がかりが足りない**。" : `「${t}」かもしれないし、「${i ? "わに" : "にわ"}」かもしれない。**手がかりが足りない**。`);
        r();
      };
      return b;
    }));
  });
  await wait(calm ? 1200 : 2600);

  const round = (order: [string, number][], lead: string): Promise<void> => new Promise((end) => {
    $(".lead", card).textContent = lead;
    $("h2", card).textContent = "番号順に並べよう";
    seg.replaceChildren();
    out.textContent = "";
    tip(card, "");
    let at = 1, joined = "";
    tiles.replaceChildren(...order.map(([t, no]) => {
      const b = make(t, no);
      b.onclick = () => {
        if (no !== at) { sfx("ng"); tip(card, `次は**${at}番**の荷物。`); return; }
        sfx("click");
        joined += t;
        out.textContent = joined;
        b.disabled = true;
        b.classList.add("used");
        tip(card, "");
        if (at++ === order.length) {
          sfx("ok");
          tip(card, `正解！ 「**${joined}**」だった。`);
          setTimeout(end, 1800);
        }
      };
      return b;
    }));
  });
  await round([["わ", 2], ["に", 1]], "荷物に番号がついた。1番から順にタップしよう。");
  await round([["プリ", 3], ["あし", 1], ["日！", 5], ["たは", 2], ["ンの", 4]], "今度は5つ。ばらばらの順に届いても、番号があれば戻せる。");
  closePanel();
}

/** 荷札に書くことを3つ選ぶ */
export async function tagGame(me: string): Promise<void> {
  const F: { t: string; ok: boolean; why: string }[] = [
    { t: "宛先", ok: true, why: "" }, { t: "今日の天気", ok: false, why: "**天気**がわかっても、荷物は運べないでござる。" }, { t: "何番目か", ok: true, why: "" },
    { t: "好きな食べ物", ok: false, why: "**好きな食べ物**は、プリンでござるか。……荷札には要らぬ！" }, { t: "差出人", ok: true, why: "" }, { t: "箱の値段", ok: false, why: "**値段**は、運ぶのに関係ないでござる。" },
  ];
  const card = openPanel("荷札に書くことは？", "4つの荷物を別々に送る。無事に届いて、元に戻せるように、必要なことを**3つ**選ぼう。",
    `<div class="facts">${F.map((f) => `<button class="fact" aria-pressed="false">${f.t}</button>`).join("")}</div><button class="big">これで印刷</button>`);
  const bs = [...card.querySelectorAll<HTMLButtonElement>(".fact")], big = $<HTMLButtonElement>(".big", card);
  const on = (i: number): boolean => bs[i]!.getAttribute("aria-pressed") === "true";
  bs.forEach((b, i) => { b.onclick = () => {
    if (!on(i) && bs.filter((_, k) => on(k)).length === 3) { tip(card, "選べるのは3つまで。どれかを外そう。"); return; }
    b.setAttribute("aria-pressed", String(!on(i)));
    sfx("click");
    tip(card, "");
  }; });
  await new Promise<void>((end) => {
    big.onclick = () => {
      const bad = F.find((f, i) => on(i) && !f.ok);
      if (bs.filter((_, i) => on(i)).length < 3) { sfx("ng"); tip(card, "まだ足りない。**3つ**選ぼう。"); return; }
      if (bad) { sfx("ng"); tip(card, bad.why); return; }
      end();
    };
  });
  sfx("ok");
  $(".facts", card).outerHTML = `<div class="tag"><p><span>宛先</span><b>ソラ</b></p><p><span>差出人</span><b class="me"></b></p><p><span>何番目か</span><b>1番（4個中）</b></p></div>`;
  $(".me", card).textContent = me;
  $(".lead", card).textContent = "荷札ができた！";
  tip(card, "差出人があれば、**返事を送り返す**こともできる。");
  big.textContent = "荷物に貼る";
  await new Promise<void>((r) => { big.onclick = () => r(); });
  closePanel();
}
