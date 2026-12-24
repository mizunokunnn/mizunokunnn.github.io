/** 画面の中の「練習用パソコン」。電源、デスクトップ、ウィンドウ、ファイルの動きをまねる。本物のファイルにはさわらない */
import { h, norm, svg } from "./dom.ts";
import { ICON, PICT, WALLS } from "./art.ts";

export type Kind = "folder" | "text" | "image" | "notice";
export interface Item { id: string; name: string; kind: Kind; in: string; text?: string; from?: string }
export type App = "memo" | "files" | "photo" | "notice" | "video" | "task";
export type State = "off" | "boot" | "lock" | "on" | "sleep" | "down";
/** 練習の進みぐあいを判定するための、できごとの知らせ */
export interface Ev { t: string; id?: string; app?: App; text?: string; n?: number }
export interface Win {
  key: string; app: App; item?: Item; place: string; el: HTMLElement; body: HTMLElement; title: HTMLElement;
  x: number; y: number; w: number; h: number; min: boolean; max: boolean; frozen: boolean; dirty: boolean; area?: HTMLTextAreaElement;
}
interface MenuRow { k: string; label: string; run: () => void }

export const PIN = "2580";
const APPNAME: Record<App, string> = { memo: "メモ帳", files: "ファイル", photo: "写真", notice: "文書", video: "動画プレーヤー", task: "タスクマネージャー" };
const APPICON: Record<App, string> = { memo: "memo", files: "folder", photo: "image", notice: "notice", video: "video", task: "task" };
const OPENWITH: Record<Kind, App> = { folder: "files", text: "memo", image: "photo", notice: "notice" };
const NOTICE = ["文化祭の準備について", "", "実行委員のみなさんへ。前日の準備の流れをお知らせします。", "", "1　机といすの移動", "使わない机といすは、3階の空き教室へ運びます。ろうかは右側を歩き、階段では声をかけ合ってください。", "", "2　かざりつけ", "かべに貼るときは、はがせるテープだけを使います。窓ガラスには貼れません。", "", "3　電源", "延長コードは1クラス2本までです。足を引っかけないように、床にテープでとめます。", "", "4　ごみ", "段ボールはたたんで、ひもでしばり、1階の倉庫の前に出します。", "", "5　集合", "当日の朝は8時20分に、体育館の入り口に集まってください。"];

const EMPTY_TITLE = "無題";

export class PC {
  root: HTMLElement; screen: HTMLElement;
  items: Item[] = []; wins: Win[] = []; state: State = "off"; wall = 0;
  on: (e: Ev) => void = () => {};
  /** 練習の案内らんに出す、操作への返事 */
  note: (text: string) => void = () => {};
  sel = "";
  private icons = h("div", { class: "icons" }); private layer = h("div", { class: "wins" }); private bar = h("div", { class: "taskbar", "data-k": "taskbar" });
  private tasks = h("div", { class: "tasks" }); private clock = h("div", { class: "clock", "data-k": "clock" }); private paper = h("div", { class: "wall" });
  private cover = h("div", { class: "cover" }); private pop: HTMLElement | null = null; private led = h("i", { class: "led", "data-k": "led" });
  private last = { id: "", at: 0 }; private seq = 0; private timers: number[] = []; private quietTimer = 0;

  constructor() {
    this.screen = h("div", { class: "screen" }, this.paper, h("i", { class: "empty", "data-k": "empty" }), this.icons, this.layer, this.bar, this.cover);
    const knob = (k: string, icon: string, label: string, run: () => void): HTMLElement => h("button", { type: "button", class: `knob ${k}`, "data-k": k, "aria-label": label, onclick: run }, svg(ICON[icon]!));
    this.root = h("div", { class: "pc" }, this.screen,
      h("div", { class: "bezel" }, h("span", { class: "brand" }, "練習用パソコン"),
        knob("bright", "sun", "明るさのボタン", () => this.emit({ t: "knob", id: "bright" })), knob("volume", "sound", "音量のボタン", () => this.emit({ t: "knob", id: "volume" })),
        knob("power", "power", "電源ボタン", () => this.power()), this.led));
    const start = h("button", { type: "button", class: "startbtn", "data-k": "start", "aria-label": "スタート", onclick: () => this.startMenu() }, svg(ICON.start!));
    this.bar.append(start, this.tasks, this.clock);
    this.bar.addEventListener("contextmenu", (e) => { this.menu(e.clientX, e.clientY, [{ k: "taskman", label: "タスクマネージャー", run: () => this.open("task") }]); this.emit({ t: "context", id: "taskbar" }); });
    this.root.addEventListener("contextmenu", (e) => e.preventDefault());
    this.icons.dataset.place = "desktop";
    this.icons.addEventListener("pointerdown", (e) => { if (e.target === this.icons) { this.select(""); if (e.button === 0) this.emit({ t: "blank" }); } });
    this.blankMenu(this.icons, () => "desktop");
    this.screen.addEventListener("pointerdown", (e) => {
      if (this.pop && !this.pop.contains(e.target as Node) && !(e.target as Element).closest(".startbtn")) this.closePop();
      if (this.quietTimer) { this.quiet(); this.emit({ t: "busy" }); }
    }, true);
    this.clock.addEventListener("click", () => this.emit({ t: "clock" }));
    document.addEventListener("keydown", (e) => this.key(e));
    const tick = (): void => { const d = new Date(); this.clock.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
    tick(); setInterval(tick, 5000);
    this.setState("off");
  }
  emit(e: Ev): void { this.on(e); }
  q(k: string): HTMLElement | null { return [...this.root.querySelectorAll<HTMLElement>(`[data-k="${CSS.escape(k)}"]`)].find((e) => e.getClientRects().length > 0) ?? null; }
  item(id: string): Item | undefined { return this.items.find((i) => i.id === id); }
  inside(place: string): Item[] { return this.items.filter((i) => i.in === place); }
  named(name: string, place?: string): Item | undefined { return this.items.find((i) => norm(i.name) === norm(name) && i.in !== "trash" && (!place || i.in === place)); }
  win(key: string): Win | undefined { return this.wins.find((w) => w.key === key); }
  top(): Win | undefined { return this.wins.filter((w) => !w.min).at(-1); }

  /** 練習の最初の状態にする */
  reset(items: Item[], state: State = "on"): void {
    this.timers.forEach(clearTimeout); this.timers = []; this.stopQuiet(); this.closePop();
    this.wins.forEach((w) => w.el.remove()); this.wins = [];
    this.items = items.map((i) => ({ ...i })); this.sel = ""; this.wall = 0; this.seq = 0; this.last = { id: "", at: 0 };
    this.setState(state); this.draw();
  }
  private later(ms: number, run: () => void): void { this.timers.push(window.setTimeout(run, ms)); }

  // ---- 電源 ----
  setState(s: State): void {
    this.state = s; this.root.dataset.state = s; this.closePop();
    this.cover.className = `cover ${s}`; this.cover.replaceChildren(); this.cover.onclick = null;
    if (s === "boot" || s === "down") this.cover.append(h("div", { class: "spin" }), h("p", {}, s === "boot" ? "起動しています" : "シャットダウンしています"));
    if (s === "lock") this.lock();
    if (s === "sleep") this.cover.onclick = () => this.wake();
  }
  power(): void {
    if (this.state === "off") { this.setState("boot"); this.emit({ t: "boot" }); this.later(3200, () => { this.setState("lock"); this.emit({ t: "lock" }); }); }
    else if (this.state === "sleep") this.wake();
    else this.emit({ t: "powerwhile", id: this.state });
  }
  private wake(): void { this.setState("on"); this.emit({ t: "wake" }); }
  private lock(): void {
    const d = new Date();
    this.cover.append(svg(WALLS[0]!, "lockwall"), h("div", { class: "locktime", "data-k": "locktime" }, h("b", {}, `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`), h("span", {}, `${d.getMonth() + 1}月${d.getDate()}日`), h("small", {}, "クリックするか、キーを押してください")));
    this.cover.onclick = () => this.pinForm();
  }
  pinForm(): void {
    if (this.state !== "lock" || this.cover.querySelector("form")) return;
    this.cover.querySelector(".locktime")?.remove(); this.cover.onclick = null;
    // パスワード欄にするとブラウザが保存をすすめてくるので、ふつうの欄を伏せ字にしている
    const input = h("input", { id: "pin", class: "pin", "data-k": "pin", autocomplete: "off", inputmode: "numeric", maxlength: 8, "aria-label": "PIN" });
    const form = h("form", { class: "pinform", onsubmit: (e: Event) => { e.preventDefault(); this.signin(input); } }, h("div", { class: "face" }, "生徒"), h("p", {}, "PIN（4けたの数字）"), h("div", { class: "pinrow" }, input, h("button", { type: "submit", "data-k": "pingo", "aria-label": "サインイン" }, "→")), h("small", {}, `練習用のPINは ${PIN}`));
    this.cover.append(form); input.focus({ preventScroll: true });
    this.emit({ t: "pinform" });
  }
  private signin(input: HTMLInputElement): void {
    if (norm(input.value) === PIN) { this.setState("on"); this.emit({ t: "signin" }); return; }
    this.emit({ t: "pinwrong", text: input.value }); input.value = ""; input.focus({ preventScroll: true });
  }
  shutdown(again = false): void {
    this.closePop();
    const dirty = this.wins.find((w) => w.dirty);
    if (dirty) { this.focus(dirty); this.askSave(dirty, () => this.shutdown(again)); this.emit({ t: "unsaved" }); return; }
    this.wins.forEach((w) => w.el.remove()); this.wins = []; this.drawTasks();
    this.setState("down"); this.emit({ t: again ? "restart" : "shutdown" });
    this.later(2600, () => { this.setState("off"); if (again) this.power(); else this.emit({ t: "off" }); });
  }

  // ---- メニュー ----
  closePop(): void { this.pop?.remove(); this.pop = null; }
  private startMenu(): void {
    if (this.pop?.classList.contains("startmenu")) { this.closePop(); return; }
    this.closePop();
    const app = (a: App): HTMLElement => h("button", { type: "button", class: "app", "data-k": `app:${a}`, onclick: () => { this.closePop(); this.open(a); } }, svg(ICON[APPICON[a]]!), APPNAME[a]);
    const powers = h("div", { class: "powers", hidden: true },
      h("button", { type: "button", "data-k": "sleep", onclick: () => { this.setState("sleep"); this.emit({ t: "sleep" }); } }, "スリープ"),
      h("button", { type: "button", "data-k": "shutdown", onclick: () => this.shutdown() }, "シャットダウン"),
      h("button", { type: "button", "data-k": "restart", onclick: () => this.shutdown(true) }, "再起動"));
    this.pop = h("div", { class: "startmenu" }, h("p", {}, "アプリ"), h("div", { class: "apps" }, app("memo"), app("files"), app("video")),
      h("div", { class: "foot" }, h("span", {}, "生徒"), powers, h("button", { type: "button", class: "pw", "data-k": "startpower", onclick: () => { powers.hidden = !powers.hidden; this.emit({ t: "startpower" }); } }, svg(ICON.power!), "電源")));
    this.screen.append(this.pop);
    this.emit({ t: "startmenu" });
  }
  private menu(cx: number, cy: number, rows: MenuRow[]): void {
    this.closePop();
    const r = this.screen.getBoundingClientRect();
    const box = h("div", { class: "menu", role: "menu" }, ...rows.map((m) => h("button", { type: "button", role: "menuitem", "data-k": `menu:${m.k}`, onclick: () => { this.closePop(); m.run(); } }, m.label)));
    this.screen.append(box); this.pop = box;
    box.style.left = `${Math.max(0, Math.min(cx - r.left, r.width - box.offsetWidth - 4))}px`;
    box.style.top = `${Math.max(0, Math.min(cy - r.top, r.height - box.offsetHeight - 4))}px`;
  }
  private blankMenu(el: HTMLElement, place: () => string): void {
    el.addEventListener("contextmenu", (e) => {
      if ((e.target as Element).closest(".icon")) return;
      const at = place();
      if (at === "trash") return;
      this.menu(e.clientX, e.clientY, [{ k: "newfolder", label: "新しいフォルダー", run: () => this.newFolder(at) }, ...(at === "desktop" && el === this.icons ? [{ k: "wall", label: "背景を変える", run: () => this.nextWall() }] : [])]);
      this.emit({ t: "context", id: "blank" });
    });
  }
  nextWall(): void { this.wall = (this.wall + 1) % WALLS.length; this.drawWall(); this.emit({ t: "wall" }); }

  // ---- ファイル ----
  private drawWall(): void { this.paper.innerHTML = WALLS[this.wall]!; }
  draw(): void {
    this.drawWall();
    this.fill(this.icons, "desktop");
    this.wins.forEach((w) => { if (w.app === "files") this.drawFiles(w); });
    this.drawTasks();
  }
  private fill(box: HTMLElement, place: string): void {
    const list = this.inside(place).map((i) => this.icon(i, box === this.icons));
    if (box === this.icons) list.push(this.trashIcon());
    box.replaceChildren(...list);
    if (!list.length) box.append(h("p", { class: "none" }, place === "trash" ? "ごみ箱は空です" : "このフォルダーは空です"));
  }
  private shell(id: string, name: string, art: string, open: () => void): HTMLElement {
    const el = h("div", { class: `icon${this.sel === id ? " sel" : ""}`, "data-k": `icon:${id}`, "data-id": id, tabindex: 0, role: "button", "aria-label": name }, svg(ICON[art]!), h("span", { class: "name" }, name));
    el.addEventListener("keydown", (e) => { if (e.target === el && e.key === "Enter") { e.preventDefault(); open(); } });
    return el;
  }
  /** 1回目で選択、間をあけない2回目で開く。間があいたら知らせる */
  private tap(id: string, open: () => void): void {
    const now = performance.now(), gap = now - this.last.at, same = this.last.id === id;
    this.last = { id, at: now };
    if (same && gap < 500) { this.last.id = ""; open(); }
    else this.emit({ t: same && gap < 1800 ? "slow" : "select", id });
  }
  private trashIcon(): HTMLElement {
    const open = (): void => { this.openPlace("trash"); };
    const el = this.shell("trash", "ごみ箱", this.inside("trash").length ? "trashfull" : "trash", open);
    el.dataset.place = "trash";
    el.addEventListener("pointerdown", () => this.select("trash"));
    el.addEventListener("click", () => this.tap("trash", open));
    el.addEventListener("contextmenu", (e) => this.menu(e.clientX, e.clientY, [{ k: "open", label: "開く", run: open }]));
    return el;
  }
  private icon(it: Item, desk: boolean): HTMLElement {
    const open = (): void => { this.openItem(it); };
    const el = this.shell(it.id, it.name, it.kind, open);
    if (it.kind === "folder" && it.in !== "trash") el.dataset.place = it.id;
    el.addEventListener("pointerdown", (e) => { if ((e.target as Element).closest("input")) return; this.select(it.id); if (e.button === 0) this.drag(e, it, el, open); });
    el.addEventListener("contextmenu", (e) => {
      this.select(it.id);
      this.menu(e.clientX, e.clientY, it.in === "trash" ? [{ k: "restore", label: "元に戻す", run: () => this.restore(it) }]
        : [{ k: "open", label: "開く", run: open }, { k: "rename", label: "名前の変更", run: () => this.rename(it) }, { k: "delete", label: "削除", run: () => this.remove(it) }]);
      this.emit({ t: "context", id: it.id });
    });
    if (!desk) el.classList.add("light");
    return el;
  }
  select(id: string): void { this.sel = id; for (const e of this.root.querySelectorAll<HTMLElement>(".icon")) e.classList.toggle("sel", !!id && e.dataset.id === id); }
  private drag(e: PointerEvent, it: Item, el: HTMLElement, open: () => void): void {
    const sx = e.clientX, sy = e.clientY; let ghost: HTMLElement | null = null, over: HTMLElement | null = null;
    const target = (x: number, y: number): HTMLElement | null => {
      const t = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-place]");
      return t && this.screen.contains(t) && t.dataset.place !== it.id && t.dataset.place !== it.in ? t : null;
    };
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== e.pointerId) return;
      if (!ghost && Math.hypot(m.clientX - sx, m.clientY - sy) < 6) return;
      if (!ghost) { ghost = h("div", { class: "ghost" }, svg(ICON[it.kind]!), it.name); this.screen.append(ghost); el.classList.add("lifted"); }
      const r = this.screen.getBoundingClientRect();
      ghost.style.transform = `translate(${m.clientX - r.left - 30}px,${m.clientY - r.top - 26}px)`;
      over?.classList.remove("drop"); over = target(m.clientX, m.clientY); over?.classList.add("drop");
    };
    const end = (u: PointerEvent): void => {
      if (u.pointerId !== e.pointerId) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
      over?.classList.remove("drop"); el.classList.remove("lifted");
      if (!ghost) { if (u.type === "pointerup") this.tap(it.id, open); return; }
      ghost.remove(); this.last.id = "";
      const t = u.type === "pointerup" ? target(u.clientX, u.clientY) : null;
      if (t) this.move(it, t.dataset.place!); else this.emit({ t: "dropmiss", id: it.id });
    };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  }
  move(it: Item, place: string): void {
    if (place === "trash") { this.remove(it); return; }
    // フォルダーを、自分の中には入れられない
    for (let p: string | undefined = place; p && p !== "desktop"; p = this.item(p)?.in) if (p === it.id) { this.emit({ t: "dropmiss", id: it.id }); return; }
    if (this.named(it.name, place)) { this.note("移した先に、同じ名前のものがあります。先に名前を変えましょう。"); return; }
    it.in = place; this.draw(); this.emit({ t: "move", id: it.id, text: place });
  }
  remove(it: Item): void {
    it.from = it.in; it.in = "trash"; this.select("");
    this.wins.filter((w) => w.item === it).forEach((w) => this.kill(w));
    this.draw(); this.emit({ t: "delete", id: it.id });
  }
  restore(it: Item): void { const to = it.from ?? "desktop"; it.in = to === "desktop" || (this.item(to) && this.item(to)!.in !== "trash") ? to : "desktop"; this.draw(); this.emit({ t: "restore", id: it.id }); }
  private fresh(name: string, place: string): string { let n = name, i = 2; while (this.named(n, place)) n = `${name} (${i++})`; return n; }
  add(kind: Kind, name: string, place: string, text = ""): Item { const it: Item = { id: `n${++this.seq}`, name, kind, in: place, text }; this.items.push(it); this.draw(); return it; }
  newFolder(place: string): Item { const it = this.add("folder", this.fresh("新しいフォルダー", place), place); this.select(it.id); this.emit({ t: "newfolder", id: it.id }); this.rename(it); return it; }
  badName(name: string, place: string, self?: Item): string {
    if (!norm(name)) return "名前が空です。名前を打ってください。";
    if (/[\\/:*?"<>|]/.test(name)) return "半角の \\ / : * ? \" < > | は、名前に使えません。";
    const same = this.named(name, place);
    return same && same !== self ? "同じ場所に、同じ名前のものがあります。" : "";
  }
  rename(it: Item): void {
    const el = this.root.querySelector<HTMLElement>(`${this.top()?.app === "files" && this.top()!.place === it.in ? ".win.active " : ""}.icon[data-id="${it.id}"]`);
    const label = el?.querySelector(".name");
    if (!el || !label) return;
    const input = h("input", { class: "rename", "data-k": "rename", value: it.name, "aria-label": "名前", autocomplete: "off", spellcheck: "false" });
    let done = false;
    const commit = (keep: boolean): void => {
      if (done) return;
      const name = input.value.trim(), bad = keep ? this.badName(name, it.in, it) : "";
      if (bad) { this.note(bad); if (document.activeElement === input) return; }
      done = true;
      if (keep && !bad) it.name = name;
      this.draw(); this.wins.forEach((w) => this.titles(w)); this.drawTasks();
      if (keep && !bad) this.emit({ t: "rename", id: it.id, text: name });
    };
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") commit(true);
      if (e.key === "Escape") commit(false);
    });
    input.addEventListener("blur", () => commit(true));
    label.replaceWith(input); input.focus({ preventScroll: true }); input.select();
    this.emit({ t: "renaming", id: it.id });
  }

  // ---- ウィンドウ ----
  openItem(it: Item): Win { if (it.in === "trash") { this.note("ごみ箱の中のものは開けません。「元に戻す」で取り出します。"); return this.win("trash")!; } return this.open(OPENWITH[it.kind], it); }
  openPlace(place: string): Win { return this.open("files", undefined, place); }
  open(app: App, item?: Item, place = item?.kind === "folder" ? item.id : "desktop"): Win {
    const key = item?.id ?? (app === "files" && place !== "desktop" ? place : app);
    const had = this.win(key);
    if (had) { had.min = false; this.focus(had); this.emit({ t: "open", id: key, app }); return had; }
    const r = this.screen.getBoundingClientRect(), W = r.width, H = r.height - 48, n = this.wins.length % 4;
    const w = Math.min(app === "task" ? 420 : 500, W * 0.62), ht = Math.min(app === "task" ? 280 : 340, H * 0.74);
    const title = h("span", { class: "tt" }), body = h("div", { class: `body ${app}` });
    const btn = (k: string, label: string, run: () => void): HTMLElement => h("button", { type: "button", class: `wb ${k}`, "data-k": `${k}:${key}`, "aria-label": label, onclick: run }, svg(ICON[k]!));
    const el = h("section", { class: "win", "data-win": key, "aria-label": APPNAME[app] });
    const win: Win = { key, app, item, place, el, body, title, x: W * 0.24 + n * 34, y: H * 0.08 + n * 30, w, h: ht, min: false, max: false, frozen: false, dirty: false };
    const head = h("header", { "data-k": `title:${key}` }, svg(ICON[APPICON[app]]!), title, btn("min", "最小化", () => this.minimize(win)), btn("max", "最大化", () => this.maximize(win)), btn("close", "閉じる", () => this.close(win)));
    el.append(head, body, ...["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((d) => { const g = h("i", { class: `grip ${d}`, "data-k": `grip-${d}:${key}` }); g.addEventListener("pointerdown", (e) => this.size(e, win, d)); return g; }));
    head.addEventListener("pointerdown", (e) => { if (e.button === 0 && !(e.target as Element).closest(".wb")) this.slide(e, win); });
    head.addEventListener("dblclick", (e) => { if (!(e.target as Element).closest(".wb")) this.maximize(win); });
    el.addEventListener("pointerdown", () => { if (this.top() !== win) { this.focus(win); this.emit({ t: "front", id: key, app }); } }, true);
    this.wins.push(win); this.layer.append(el);
    this.content(win); this.place(win); this.focus(win);
    this.emit({ t: "open", id: key, app });
    return win;
  }
  private titles(w: Win): void {
    const name = w.app === "files" ? (w.place === "trash" ? "ごみ箱" : w.place === "desktop" ? "デスクトップ" : this.item(w.place)?.name ?? "") : w.item?.name ?? (w.app === "memo" ? EMPTY_TITLE : "");
    w.title.textContent = `${w.dirty ? "● " : ""}${name}${name ? " - " : ""}${APPNAME[w.app]}${w.frozen ? "（応答なし）" : ""}`;
  }
  place(w: Win): void {
    w.el.classList.toggle("max", w.max); w.el.hidden = w.min;
    Object.assign(w.el.style, w.max ? { left: "0", top: "0", width: "100%", height: "100%" } : { left: `${w.x}px`, top: `${w.y}px`, width: `${w.w}px`, height: `${w.h}px` });
    const b = w.el.querySelector(".wb.max")!;
    b.setAttribute("aria-label", w.max ? "元のサイズに戻す" : "最大化"); b.firstElementChild!.innerHTML = ICON[w.max ? "unmax" : "max"]!;
    this.titles(w);
  }
  /** 決まった場所に置く。せまい画面でも、ボタンが外にはみ出さないようにする */
  put(w: Win, x: number, y: number, like: Win = w): void {
    const r = this.screen.getBoundingClientRect();
    w.w = like.w; w.h = like.h; w.max = false; w.min = false;
    w.x = Math.max(0, Math.min(x, r.width - w.w - 8)); w.y = Math.max(0, Math.min(y, r.height - 48 - w.h - 8));
    this.place(w);
  }
  focus(w: Win): void {
    this.wins = [...this.wins.filter((x) => x !== w), w];
    this.wins.forEach((x, i) => { x.el.style.zIndex = String(i + 1); });
    this.place(w); this.drawTasks();
  }
  private drawTasks(): void {
    const top = this.top();
    this.wins.forEach((w) => w.el.classList.toggle("active", w === top));
    const order = [...this.wins].sort((a, b) => [...this.layer.children].indexOf(a.el) - [...this.layer.children].indexOf(b.el));
    this.tasks.replaceChildren(...order.map((w) => h("button", { type: "button", class: `tb${w === top ? " on" : ""}`, "data-k": `task:${w.key}`, title: APPNAME[w.app], onclick: () => { if (w === this.top()) this.minimize(w); else { const was = w.min; w.min = false; this.focus(w); this.emit({ t: was ? "unmin" : "front", id: w.key, app: w.app }); } } }, svg(ICON[APPICON[w.app]]!), h("span", {}, w.item?.name ?? (w.place === "trash" ? "ごみ箱" : APPNAME[w.app])))));
    this.wins.filter((w) => w.app === "task").forEach((w) => this.content(w));
  }
  private stuck(w: Win): boolean { if (w.frozen) this.emit({ t: "stuck", id: w.key }); return w.frozen; }
  minimize(w: Win): void { if (this.stuck(w)) return; w.min = true; this.place(w); this.drawTasks(); this.emit({ t: "min", id: w.key }); }
  maximize(w: Win): void { if (this.stuck(w)) return; w.max = !w.max; this.focus(w); this.emit({ t: w.max ? "max" : "restoresize", id: w.key }); }
  close(w: Win): void {
    if (w.frozen) { this.emit({ t: "closefail", id: w.key }); return; }
    if (w.dirty) { this.askSave(w, () => this.close(w)); return; }
    this.kill(w); this.emit({ t: "close", id: w.key, app: w.app });
  }
  kill(w: Win): void { w.el.remove(); this.wins = this.wins.filter((x) => x !== w); this.drawTasks(); }
  private follow(e: PointerEvent, move: (dx: number, dy: number) => void, end: (d: number) => void): void {
    e.preventDefault();
    let d = 0;
    const m = (p: PointerEvent): void => { if (p.pointerId !== e.pointerId) return; d = Math.max(d, Math.hypot(p.clientX - e.clientX, p.clientY - e.clientY)); move(p.clientX - e.clientX, p.clientY - e.clientY); };
    const u = (p: PointerEvent): void => { if (p.pointerId !== e.pointerId) return; removeEventListener("pointermove", m); removeEventListener("pointerup", u); removeEventListener("pointercancel", u); end(d); };
    addEventListener("pointermove", m); addEventListener("pointerup", u); addEventListener("pointercancel", u);
  }
  private slide(e: PointerEvent, w: Win): void {
    if (w.frozen) return;
    const { x, y } = w, r = this.screen.getBoundingClientRect();
    if (w.max) { this.follow(e, () => {}, (d) => { if (d > 20) this.emit({ t: "slidemax", id: w.key }); }); return; }
    this.follow(e, (dx, dy) => { w.x = Math.max(80 - w.w, Math.min(r.width - 80, x + dx)); w.y = Math.max(0, Math.min(r.height - 90, y + dy)); this.place(w); },
      () => { const d = Math.hypot(w.x - x, w.y - y); if (d > 4) this.emit({ t: "slide", id: w.key, n: d }); });
  }
  private size(e: PointerEvent, w: Win, d: string): void {
    if (w.max || w.frozen) return;
    e.stopPropagation();
    const o = { x: w.x, y: w.y, w: w.w, h: w.h };
    this.follow(e, (dx, dy) => {
      if (d.includes("e")) w.w = Math.max(280, o.w + dx);
      if (d.includes("s")) w.h = Math.max(170, o.h + dy);
      if (d.includes("w")) { w.w = Math.max(280, o.w - dx); w.x = o.x + o.w - w.w; }
      if (d.includes("n")) { w.h = Math.max(170, o.h - dy); w.y = Math.max(0, o.y + o.h - w.h); }
      this.place(w);
    }, () => this.emit({ t: "resize", id: w.key, n: Math.abs(w.w - o.w) + Math.abs(w.h - o.h) }));
  }
  freeze(w: Win): void { w.frozen = true; w.el.classList.add("frozen"); this.titles(w); this.drawTasks(); }

  // ---- アプリの中身 ----
  private content(w: Win): void {
    if (w.app === "memo") this.memo(w);
    if (w.app === "files") this.drawFiles(w);
    if (w.app === "photo") w.body.replaceChildren(svg(PICT[w.item?.id === "poster" ? "poster" : "photo"]!));
    if (w.app === "notice") {
      const end = h("button", { type: "button", class: "read", "data-k": "read", onclick: () => this.emit({ t: "read" }) }, "読みました");
      w.body.replaceChildren(...NOTICE.map((t, i) => t ? h(i === 0 ? "h3" : /^\d/.test(t) ? "h4" : "p", {}, t) : null).filter((x) => !!x), end);
      w.body.tabIndex = 0; w.body.dataset.k = "noticebody";
      w.body.onscroll = () => { if (w.body.scrollTop + w.body.clientHeight >= w.body.scrollHeight - 8) this.emit({ t: "bottom" }); };
    }
    if (w.app === "video") w.body.replaceChildren(h("div", { class: "film", onclick: () => this.stuck(w) }, svg(PICT.photo!), h("b", {}, "前夜祭のリハーサル")), h("div", { class: "seek" }, h("i"), "1:24 / 3:10"));
    if (w.app === "task") {
      const pick = w.body.dataset.pick ?? "";
      const rows = this.wins.filter((x) => x.app !== "task").sort((a, b) => a.key < b.key ? -1 : 1).map((x) => h("button", { type: "button", class: `row${pick === x.key ? " sel" : ""}`, "data-k": `row:${x.key}`, onclick: () => { w.body.dataset.pick = x.key; this.content(w); this.emit({ t: "pick", id: x.key }); } }, svg(ICON[APPICON[x.app]]!), h("span", {}, x.item?.name ? `${x.item.name} - ${APPNAME[x.app]}` : APPNAME[x.app]), h("em", {}, x.frozen ? "応答なし" : "実行中")));
      w.body.replaceChildren(h("div", { class: "rows" }, ...rows), h("div", { class: "act" }, h("button", { type: "button", "data-k": "endtask", disabled: !this.win(pick), onclick: () => {
        const x = this.win(pick);
        if (!x) return;
        if (!x.frozen && x.dirty) { this.note("このアプリは動いています。ここで終わらせると、保存していない文が消えてしまいます。「応答なし」のほうを選びましょう。"); return; }
        this.kill(x); this.emit({ t: "kill", id: x.key });
      } }, "タスクを終了する")));
    }
  }
  private drawFiles(w: Win): void {
    if (w.place !== "desktop" && w.place !== "trash" && (!this.item(w.place) || this.item(w.place)!.in === "trash")) w.place = "desktop";
    const go = (place: string) => () => { w.place = place; w.body.replaceChildren(); this.drawFiles(w); this.titles(w); };
    const nav = h("nav", {}, h("button", { type: "button", class: w.place === "desktop" ? "on" : "", onclick: go("desktop") }, "デスクトップ"), h("button", { type: "button", class: w.place === "trash" ? "on" : "", onclick: go("trash") }, "ごみ箱"));
    const list = h("div", { class: "list", "data-place": w.place, "data-k": `list:${w.place}` });
    this.blankMenu(list, () => w.place);
    list.addEventListener("pointerdown", (e) => { if (e.target === list) this.select(""); });
    this.fill(list, w.place);
    w.body.replaceChildren(nav, list);
  }
  private memo(w: Win): void {
    const area = h("textarea", { "data-k": `text:${w.key}`, "aria-label": "本文", spellcheck: "false", autocomplete: "off", autocapitalize: "off" });
    area.value = w.item?.text ?? ""; w.area = area;
    const tell = (t: string, text = area.value): void => this.emit({ t, id: w.key, text });
    const mark = (): void => { const d = area.value !== (w.item?.text ?? ""); if (d !== w.dirty) { w.dirty = d; this.titles(w); } };
    area.addEventListener("input", (e) => { mark(); const i = e as InputEvent; if (i.isComposing) return; tell(i.inputType === "historyUndo" ? "undo" : "text"); });
    area.addEventListener("compositionupdate", (e) => tell("composing", e.data));
    area.addEventListener("compositionend", () => setTimeout(() => { mark(); tell("text"); }));
    for (const t of ["copy", "cut"] as const) area.addEventListener(t, () => { const s = area.value.slice(area.selectionStart, area.selectionEnd); setTimeout(() => tell(t, s)); });
    area.addEventListener("paste", () => setTimeout(() => tell("paste")));
    area.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") setTimeout(() => { if (area.value && area.selectionEnd - area.selectionStart === area.value.length) tell("selectall"); }); });
    w.body.replaceChildren(h("div", { class: "tool" }, h("button", { type: "button", "data-k": `save:${w.key}`, onclick: () => this.save(w) }, "保存"), h("span", { class: "saved", role: "status" })), area);
    if (this.state === "on") area.focus({ preventScroll: true });
  }
  /** 「元に戻す」が効くように、ブラウザの入力の仕組みを通して文を入れかえる */
  type(w: Win, text: string): void {
    const a = w.area!; a.focus({ preventScroll: true }); a.select();
    if (!document.execCommand(text ? "insertText" : "delete", false, text) || a.value !== text) { a.value = text; a.dispatchEvent(new Event("input")); }
  }
  save(w: Win, then?: () => void): void {
    if (!w.item) { this.saveAs(w, then); return; }
    w.item.text = w.area!.value; w.dirty = false; this.titles(w);
    const s = w.body.querySelector(".saved")!; s.textContent = "保存しました"; this.later(2500, () => { s.textContent = ""; });
    this.emit({ t: "saved", id: w.key, text: w.item.name }); then?.();
  }
  private dialog(w: Win, ...kids: (Node | string)[]): HTMLElement { w.el.querySelector(".veil")?.remove(); const v = h("div", { class: "veil" }, h("div", { class: "dialog", role: "dialog" }, ...kids)); w.el.append(v); return v; }
  private saveAs(w: Win, then?: () => void): void {
    const name = h("input", { id: "savename", "data-k": "savename", autocomplete: "off", spellcheck: "false", placeholder: "名前を入れる" });
    const go = (): void => {
      const bad = this.badName(name.value, "desktop");
      if (bad) { this.note(bad); name.focus(); return; }
      v.remove(); w.item = this.add("text", name.value.trim(), "desktop"); this.save(w, then); this.drawTasks();
    };
    name.addEventListener("keydown", (e) => { if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter") { e.preventDefault(); go(); } });
    const v = this.dialog(w, h("h4", {}, "名前を付けて保存"), h("label", { for: "savename" }, "ファイルの名前"), name, h("p", {}, "保存する場所：デスクトップ"), h("div", { class: "btns" }, h("button", { type: "button", class: "main", "data-k": "savego", onclick: go }, "保存"), h("button", { type: "button", onclick: () => v.remove() }, "キャンセル")));
    name.focus({ preventScroll: true }); this.emit({ t: "saveas" });
  }
  private askSave(w: Win, then: () => void): void {
    const v: HTMLElement = this.dialog(w, h("h4", {}, "保存していない変更があります"), h("p", {}, "保存しないと、書いた文は消えます。"), h("div", { class: "btns" },
      h("button", { type: "button", class: "main", "data-k": "asksave", onclick: () => { v.remove(); this.save(w, then); } }, "保存する"),
      h("button", { type: "button", onclick: () => { v.remove(); w.dirty = false; then(); } }, "保存しない"), h("button", { type: "button", onclick: () => v.remove() }, "キャンセル")));
  }

  // ---- キーボード ----
  private key(e: KeyboardEvent): void {
    if (!this.root.isConnected || document.querySelector("#rec")) return;
    const t = e.target as HTMLElement, typing = t.matches("input,textarea"), outside = !this.root.contains(t) && t !== document.body;
    const k = e.key.toLowerCase(), cmd = e.ctrlKey || e.metaKey;
    if (cmd && k === "s") { e.preventDefault(); const w = this.top(); if (w?.app === "memo" && !w.el.querySelector(".veil")) this.save(w); else this.emit({ t: "nosave" }); return; }
    if (cmd && k === "a" && !typing) { e.preventDefault(); this.emit({ t: "noarea" }); return; }
    if (typing || outside) return;
    if (this.state === "lock" && !["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) { if (!this.cover.querySelector("form")) { e.preventDefault(); this.pinForm(); } return; }
    if (this.state === "sleep") { this.wake(); return; }
    if (this.state !== "on") return;
    if (e.key === "Escape") this.closePop();
    const it = this.item(this.sel);
    if (!it || it.in === "trash") return;
    if (e.key === "Delete") this.remove(it);
    if (e.key === "F2") { e.preventDefault(); this.rename(it); }
  }

  /** 5秒間クリックしないで待てたら知らせる */
  quiet(sec = 5): void {
    clearInterval(this.quietTimer); let n = sec; this.emit({ t: "tick", n });
    this.quietTimer = window.setInterval(() => { n--; if (n > 0) this.emit({ t: "tick", n }); else { this.stopQuiet(); this.emit({ t: "quiet" }); } }, 1000);
  }
  stopQuiet(): void { clearInterval(this.quietTimer); this.quietTimer = 0; }
}
