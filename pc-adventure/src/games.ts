/** 1章のミニゲーム3つ。まちがえても減点せず、何度でもやり直せる */
import { INK, line } from "./chars.ts";
import { sfx } from "./sound.ts";
import { $, closePanel, openPanel, tip, wait } from "./ui.ts";

/** ゴムのバネをつぶして、上下のシートをくっつける */
export async function pressGame(): Promise<void> {
  const card = openPanel("ゴムのバネをつぶせ！", "ゲージが**黄色の所**に来たら「ジャンプ」。強くつぶすと、上と下の回路がくっつく。",
    `<svg viewBox="0 0 600 250" role="img" aria-label="バネと回路を横から見た図">
      <path d="M20 206 H580 V234 H20Z" fill="#a9ddd2" ${line()}/><rect x="240" y="196" width="120" height="13" rx="4" fill="#ffb703" ${line(5)}/>
      <g class="top"><path class="sheet" d="M20 140 H580" fill="none" stroke="${INK}" stroke-width="30"/><path class="sheet" d="M20 140 H580" fill="none" stroke="#dff3ec" stroke-width="19"/><rect class="pad" x="250" y="153" width="100" height="12" rx="4" fill="#ffb703" ${line(5)}/></g>
      <path class="rub" fill="#f4a35f" ${line(7)}/>
      <g class="lamp"><circle cx="530" cy="62" r="30" fill="#d8dfe6" ${line()}/><text x="530" y="114" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">合図</text></g></svg>
     <div class="gauge"><i class="zone"></i><i class="pin"></i></div><button class="big">ジャンプ</button>`);
  const rub = $<SVGPathElement>(".rub", card), pad = $<SVGRectElement>(".pad", card), pin = $(".pin", card), zone = $(".zone", card);
  const lamp = $<SVGCircleElement>(".lamp circle", card), btn = $<HTMLButtonElement>(".big", card);
  const shape = (p: number): void => {
    const top = 18 + p * 74, sag = p * 31;
    rub.setAttribute("d", `M200 ${128 + sag * 0.2} C214 ${80 + p * 30} ${232 - p * 20} ${top} 258 ${top} H342 C${368 + p * 20} ${top} 386 ${80 + p * 30} 400 ${128 + sag * 0.2} Q300 ${142 + sag * 1.6} 200 ${128 + sag * 0.2}Z`);
    card.querySelectorAll(".sheet").forEach((s) => s.setAttribute("d", `M20 140 H190 Q250 140 270 ${140 + sag} H330 Q350 140 410 140 H580`));
    pad.setAttribute("y", String(153 + sag));
  };
  shape(0);
  let from = 70, pos = 0, run = true, done = false;
  const t0 = performance.now();
  const loop = (): void => {
    if (done) return;
    if (run) {
      pos = 50 - 50 * Math.cos((performance.now() - t0) / 520);
      pin.style.left = `${pos}%`;
    }
    requestAnimationFrame(loop);
  };
  loop();
  btn.focus({ preventScroll: true });
  await new Promise<void>((end) => {
    btn.onclick = async () => {
      if (!run) return;
      run = false;
      btn.disabled = true;
      const good = pos >= from, p = good ? 1 : Math.min(0.75, pos / 100);
      sfx("jump");
      await wait(260);
      for (let i = 1; i <= 6; i++) { shape((p * i) / 6); await wait(22); }
      if (good) {
        lamp.setAttribute("fill", "#ffd23f");
        sfx("zap");
        tip(card, "カチッ！ 上と下が**くっついて**、電気が流れた。");
        await wait(1500);
        done = true;
        end();
        return;
      }
      sfx("ng");
      tip(card, "おしい。まだすきまがあって、電気が流れない。");
      await wait(700);
      for (let i = 5; i >= 0; i--) { shape((p * i) / 6); await wait(22); }
      from = Math.max(45, from - 9);
      zone.style.left = `${from}%`;
      run = true;
      btn.disabled = false;
      btn.focus({ preventScroll: true });
    };
  });
  closePanel();
}

/** 光った縦線と横線から、押されたキーを見つける */
export async function matrixGame(): Promise<void> {
  const KEYS = ["QWERT", "ASDFG", "ZXCVB"];
  const cx = (c: number): number => 130 + c * 105, cy = (r: number): number => 95 + r * 95;
  const card = openPanel("押されたのはどのキー？", "", `<svg class="matrix" viewBox="0 0 620 340"></svg><button class="big" hidden>これで決定</button>`);
  const svg = $<SVGSVGElement>("svg", card), btn = $<HTMLButtonElement>(".big", card);
  const paint = (col: number, row: number, names: boolean, heads: boolean, solved = false): void => {
    let s = "";
    for (let c = 0; c < 5; c++) {
      const on = c === col;
      s += `<path d="M${cx(c)} 36 V320" stroke="${INK}" stroke-width="${on ? 16 : 9}" stroke-linecap="round"/><path d="M${cx(c)} 36 V320" stroke="${on ? "#ffd23f" : "#8fb7b0"}" stroke-width="${on ? 9 : 4}" stroke-linecap="round"/>`;
    }
    for (let r = 0; r < 3; r++) {
      const on = r === row;
      s += `<path d="M56 ${cy(r)} H596" stroke="${INK}" stroke-width="${on ? 16 : 9}" stroke-linecap="round"/><path d="M56 ${cy(r)} H596" stroke="${on ? "#ffd23f" : "#8fb7b0"}" stroke-width="${on ? 9 : 4}" stroke-linecap="round"/>`;
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const hit = solved && c === col && r === row;
      s += `<g ${heads ? "" : `class="node" role="button" tabindex="0" aria-label="縦${c + 1}本目と横${r + 1}本目の交差点"`} data-c="${c}" data-r="${r}"><rect x="${cx(c) - 47}" y="${cy(r) - 44}" width="94" height="88" fill="transparent"/><rect class="cap" x="${cx(c) - 27}" y="${cy(r) - 27}" width="54" height="54" rx="14" fill="${hit ? "#ff9f1c" : "#fff"}" ${line(5)}/><text x="${cx(c)}" y="${cy(r) + 10}" text-anchor="middle" font-size="28" font-weight="700" fill="${INK}">${names || hit ? KEYS[r]![c] : ""}</text></g>`;
    }
    if (heads) {
      for (let c = 0; c < 5; c++) s += `<g class="node" role="button" tabindex="0" data-hc="${c}" aria-label="縦${c + 1}本目"><circle cx="${cx(c)}" cy="26" r="22" fill="${c === col ? "#ffd23f" : "#fff"}" ${line(5)}/><text x="${cx(c)}" y="34" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">${c + 1}</text></g>`;
      for (let r = 0; r < 3; r++) s += `<g class="node" role="button" tabindex="0" data-hr="${r}" aria-label="横${r + 1}本目"><circle cx="40" cy="${cy(r)}" r="22" fill="${r === row ? "#ffd23f" : "#fff"}" ${line(5)}/><text x="40" y="${cy(r) + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">${"ア,イ,ウ".split(",")[r]}</text></g>`;
    }
    svg.innerHTML = s;
  };
  const pick = (): Promise<DOMStringMap> => new Promise((r) => {
    const go = (e: Event): void => {
      const g = (e.target as Element).closest<SVGGElement>(".node");
      if (!g) return;
      if (e instanceof KeyboardEvent) { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); }
      svg.removeEventListener("click", go);
      svg.removeEventListener("keydown", go);
      r(g.dataset);
    };
    svg.addEventListener("click", go);
    svg.addEventListener("keydown", go);
  });

  const rounds: [number, number][] = [[0, 1], [2, 2]];
  for (const [i, [c, r]] of rounds.entries()) {
    $(".lead", card).textContent = `${i + 1}/3　縦と横が1本ずつ光っている。押されたキーの場所をタップしよう。`;
    paint(c, r, false, false);
    for (;;) {
      const d = await pick();
      if (Number(d.c) === c && Number(d.r) === r) break;
      sfx("ng");
      tip(card, Number(d.c) === c ? "縦の線は合っている。**横**はどの線が光っている？" : Number(d.r) === r ? "横の線は合っている。**縦**はどの線が光っている？" : "光った縦線と横線が**交わる所**を探そう。");
    }
    paint(c, r, false, false, true);
    sfx("ok");
    tip(card, `正解！ 押されたのは「**${KEYS[r]![c]}**」のキー。`);
    await wait(1400);
    tip(card, "");
  }
  $(".lead", card).textContent = "3/3　今度は逆。「T」を押すと、どの線が光る？ 縦（1〜5）と横（ア〜ウ）を1本ずつ選ぼう。";
  btn.hidden = false;
  let c = -1, r = -1;
  paint(c, r, true, true);
  await new Promise<void>((end) => {
    const set = async (): Promise<void> => {
      for (;;) {
        const d = await pick();
        if (btn.disabled) return;
        if (d.hc) c = Number(d.hc);
        if (d.hr) r = Number(d.hr);
        sfx("click");
        paint(c, r, true, true);
      }
    };
    void set();
    btn.onclick = () => {
      if (c === 4 && r === 0) {
        btn.disabled = true;
        paint(c, r, true, true, true);
        sfx("ok");
        tip(card, "正解！ どのキーも、縦と横の**組み合わせ**で決まる。");
        setTimeout(end, 1600);
      } else {
        sfx("ng");
        tip(card, c < 0 || r < 0 ? "縦と横を**1本ずつ**選んでから決定しよう。" : `その2本が交わるのは「**${KEYS[r]![c]}**」。「T」を通る線はどれ？`);
      }
    };
  });
  closePanel();
}

/** スイッチのオン・オフで番号を作る */
export async function switchGame(target: number, key: string, showSum: boolean): Promise<void> {
  const W = [16, 8, 4, 2, 1];
  const card = openPanel(`${target}番を作れ`, `「${key}」のキーは**${target}番**。オンにした数字を足して、${target}にしよう。${showSum ? "" : "今度は、合計は自分で計算！"}`,
    `<div class="sws">${W.map((w) => `<button class="sw" aria-pressed="false"><b>${w}</b><i></i><em>0</em></button>`).join("")}</div><p class="sum"></p><button class="big">これで通る</button>`);
  const sws = [...card.querySelectorAll<HTMLButtonElement>(".sw")], sum = $(".sum", card), big = $<HTMLButtonElement>(".big", card);
  const on = (i: number): boolean => sws[i]!.getAttribute("aria-pressed") === "true";
  const total = (): number => W.reduce((a, w, i) => a + (on(i) ? w : 0), 0);
  const show = (): void => { sum.textContent = `今の並び：${W.map((_, i) => (on(i) ? 1 : 0)).join("")}${showSum ? `　合計：${total()}` : ""}`; };
  show();
  sws.forEach((s, i) => s.addEventListener("click", () => {
    s.setAttribute("aria-pressed", String(!on(i)));
    $("em", s).textContent = on(i) ? "1" : "0";
    sfx("click");
    show();
  }));
  await new Promise<void>((end) => {
    big.onclick = () => {
      if (total() === target) {
        big.disabled = true;
        sws.forEach((s) => { s.disabled = true; });
        sfx("ok");
        tip(card, `通ってよし。${target}は「**${W.map((_, i) => (on(i) ? 1 : 0)).join("")}**」だ。`);
        setTimeout(end, 1900);
      } else {
        sfx("ng");
        tip(card, `それは${total()}番。${target}より**${total() > target ? "大きい" : "小さい"}**。`);
      }
    };
  });
  closePanel();
}
