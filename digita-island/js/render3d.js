// デジタ島ぐらし 3D描画（three.js）
// game.js から createRenderer3D(THREE, api) で呼ばれる。ゲームの中身（状態・判定）は game.js が持ち、
// ここは「今の状態を立体で描く」ことだけを担当する。3Dが使えない端末では game.js の2D描画が使われる。
window.createRenderer3D = function (THREE, api) {
  const { map, MW, MH, buildings, objects, residents, P, fish, DIRS } = api;

  // ---------- 土台 ----------
  const canvas = document.createElement("canvas");
  canvas.id = "gl"; canvas.style.display = "block"; canvas.style.width = "100%";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  document.getElementById("cv").after(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const SKY = new THREE.Color("#a8e2f0");
  scene.background = SKY.clone();
  scene.fog = new THREE.Fog(SKY, 22, 46);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);

  const hemi = new THREE.HemisphereLight("#fff6e0", "#6a9a5a", 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  // 座標：マス(x, y) → 世界(X, Z)。1マス＝1。島の中心が原点。
  const WX = x => x - MW / 2 + 0.5, WZ = y => y - MH / 2 + 0.5;
  const tileH = (x, y) => { const t = map[y] && map[y][x]; return t === "." ? -0.35 : (t === "#" || t === "B") ? -0.2 : t === "~" ? -0.55 : 0; };
  // 島（だ円）の中心を世界座標に直したもの。海の色と波打ちぎわの泡に使う
  const isl = api.ISLANDS.map(I => ({ x: I.cx - MW / 2, z: I.cy - MH / 2, rx: I.rx, ry: I.ry }));
  const landD = (wx, wz) => Math.min(...isl.map(I => Math.hypot((wx - I.x) / I.rx, (wz - I.z) / I.ry)));

  const matCache = {};
  const M = (c, o) => { const k = c + JSON.stringify(o || {}); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o))); };
  const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tmp = new THREE.Object3D(), col = new THREE.Color();

  function instanced(geo, mat, list, place, shadow = true) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((it, i) => { tmp.position.set(0, 0, 0); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); const c = place(it, tmp); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix); if (c) im.setColorAt(i, col.set(c)); });
    im.castShadow = shadow; im.receiveShadow = true; scene.add(im); return im;
  }

  // ---------- 地面 ----------
  const land = [], sand = [], pier = [], flowers = [], trees = [], water = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = map[y][x];
    if (",=*T".includes(t)) land.push([x, y, t]);
    else if (t === ".") sand.push([x, y]);
    else if (t === "#") pier.push([x, y]);
    else water.push([x, y]);
    if (t === "*") flowers.push([x, y]);
    if (t === "T") trees.push([x, y]);
  }
  const box = new THREE.BoxGeometry(1, 1, 1);
  // 土（崖の側面）＋草のフタ
  const tag = (im, list, f) => { if (im) im.userData.tiles = list.map(f || (p => [p[0], p[1]])); return im; };
  tag(instanced(box, M("#b98a5c"), land, ([x, y], o) => { o.position.set(WX(x), -0.58, WZ(y)); }), land);
  tag(instanced(box, M("#ffffff"), land, ([x, y, t], o) => {
    o.position.set(WX(x), t === "=" ? -0.07 : -0.05, WZ(y)); o.scale.set(1.001, 0.1, 1.001);
    if (t === "=") return ["#ecd6a2", "#e7cf98"][(x + y) % 2];
    return ["#86cf62", "#7fc85c", "#8fd56a"][(x * 7 + y * 3) % 3];
  }, false), land);
  // 砂浜
  tag(instanced(box, M("#ffffff"), sand, ([x, y], o) => { o.position.set(WX(x), -0.8, WZ(y)); o.scale.set(1, 0.9, 1); return ["#f3e0ac", "#efd9a0"][(x + y) % 2]; }), sand);
  // 海の底（浅い所が透けて見えるように）
  const bed = mesh(new THREE.PlaneGeometry(MW + 40, MH + 40), M("#d9c48c"), false);
  bed.rotation.x = -Math.PI / 2; bed.position.y = -1.15; scene.add(bed);
  // 海（波で上下に揺れる。島に近いほど明るい色）
  const wg = new THREE.PlaneGeometry(MW + 40, MH + 40, 70, 60); wg.rotateX(-Math.PI / 2);
  const wpos = wg.attributes.position, wcol = new Float32Array(wpos.count * 3);
  const shallow = new THREE.Color("#7ee3df"), deep = new THREE.Color("#2b8cc4");
  for (let i = 0; i < wpos.count; i++) {
    const d = landD(wpos.getX(i), wpos.getZ(i));
    col.copy(shallow).lerp(deep, Math.min(1, Math.max(0, (d - 0.95) / 0.55))); col.toArray(wcol, i * 3);
  }
  wg.setAttribute("color", new THREE.BufferAttribute(wcol, 3));
  const sea = mesh(wg, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.84, roughness: 0.18, metalness: 0.05 }), false);
  sea.receiveShadow = false; scene.add(sea);
  // 波打ちぎわの白い泡
  const foamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false });
  const foams = isl.map(I => { const f = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.07, 120), foamMat); f.rotation.x = -Math.PI / 2; f.scale.set(I.rx, I.ry, 1); f.position.set(I.x, -0.5, I.z); scene.add(f); return f; });
  // 桟橋
  pier.forEach(([x, y]) => {
    const g = new THREE.Group(); g.position.set(WX(x), 0, WZ(y)); g.userData.tile = [x, y];
    for (let i = 0; i < 4; i++) { const p = mesh(box, M(i % 2 ? "#c48a50" : "#b97f46")); p.scale.set(1.02, 0.08, 0.23); p.position.set(0, -0.24, -0.375 + i * 0.25); g.add(p); }
    for (const sx of [-0.45, 0.45]) { const post = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), M("#8a5a33")); post.position.set(sx, -0.6, 0.35); g.add(post); }
    scene.add(g);
  });

  // ---------- 木・花・草むら・岩 ----------
  const jit = ([x, y]) => [((x * 31 + y * 17) % 7) / 7 * 0.2 - 0.1, ((x * 13 + y * 29) % 7) / 7 * 0.2 - 0.1];
  tag(instanced(new THREE.CylinderGeometry(0.08, 0.12, 0.7, 7), M("#9a6a3f"), trees, (p, o) => { const [jx, jz] = jit(p); o.position.set(WX(p[0]) + jx, 0.35, WZ(p[1]) + jz); }), trees);
  const leaf = new THREE.IcosahedronGeometry(0.5, 1);
  tag(instanced(leaf, M("#ffffff", { flatShading: true }), trees, (p, o) => { const [jx, jz] = jit(p); o.position.set(WX(p[0]) + jx, 0.95, WZ(p[1]) + jz); o.scale.set(1, 0.9, 1); o.rotation.y = p[0]; return ["#4f9e53", "#57a85a", "#4a9850"][(p[0] + p[1]) % 3]; }), trees);
  instanced(leaf, M("#ffffff", { flatShading: true }), trees, (p, o) => { const [jx, jz] = jit(p); o.position.set(WX(p[0]) + jx - 0.08, 1.3, WZ(p[1]) + jz + 0.05); o.scale.setScalar(0.62); return "#6bbb63"; });
  const fruits = []; trees.forEach(p => { if ((p[0] + p[1]) % 2) for (let i = 0; i < 3; i++) fruits.push([p, i]); });
  instanced(new THREE.SphereGeometry(0.075, 10, 8), M("#ff7a4d", { roughness: 0.5 }), fruits, ([p, i], o) => { const [jx, jz] = jit(p); const a = i * 2.1 + p[0]; o.position.set(WX(p[0]) + jx + Math.cos(a) * 0.42, 0.85 + i * 0.12, WZ(p[1]) + jz + Math.sin(a) * 0.42); });
  const fl = []; flowers.forEach(p => { for (let i = 0; i < 3; i++) fl.push([p, i]); });
  const fcols = ["#ff8aa0", "#ffd84d", "#ffffff", "#b99cff", "#ff9e5e"];
  instanced(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4), M("#4f9e53"), fl, ([p, i], o) => { o.position.set(WX(p[0]) - 0.25 + i * 0.25, 0.08, WZ(p[1]) + (i % 2 ? 0.2 : -0.15)); }, false);
  instanced(new THREE.IcosahedronGeometry(0.075, 0), M("#ffffff", { flatShading: true }), fl, ([p, i], o) => { o.position.set(WX(p[0]) - 0.25 + i * 0.25, 0.18, WZ(p[1]) + (i % 2 ? 0.2 : -0.15)); o.scale.set(1, 0.6, 1); return fcols[(p[0] * 3 + p[1] + i) % 5]; });
  const tufts = []; land.forEach(p => { if (p[2] === "," && rnd() < 0.5) for (let i = 0; i < 3; i++) tufts.push([p, rnd(), rnd()]); });
  instanced(new THREE.ConeGeometry(0.04, 0.16, 4), M("#5fae4c"), tufts, ([p, a, b], o) => { o.position.set(WX(p[0]) + a - 0.5, 0.06, WZ(p[1]) + b - 0.5); o.rotation.z = (a - 0.5) * 0.5; }, false);
  const rocks = sand.filter(() => rnd() < 0.06);
  instanced(new THREE.DodecahedronGeometry(0.2, 0), M("#a9a59c", { flatShading: true }), rocks, (p, o) => { o.position.set(WX(p[0]), -0.3, WZ(p[1])); o.scale.set(1.2, 0.7, 1); o.rotation.y = p[0]; });

  // ---------- 島づくりの施設 ----------
  const projG = [];
  const flowerMs = [], bulbs = [], bulbOn = M("#fff3c0", { emissive: "#ffd56a", emissiveIntensity: 1.4 }), bulbOff = M("#7d8590");   // refreshFac で見た目を変えるもの
  function projGroup(pid) { const g = new THREE.Group(); g.userData.pid = pid; g.visible = false; scene.add(g); projG.push(g); return g; }
  const P_ = api.PROJECTS.reduce((o, p) => (o[p.id] = p, o), {});
  {
    // 花だん
    const g = projGroup("flowerbed");
    P_.flowerbed.tiles.forEach(([x, y]) => {
      const bed = new THREE.Group(); bed.position.set(WX(x), 0, WZ(y)); bed.userData.tile = [x, y];
      const frame = mesh(box, M("#c49a6c")); frame.scale.set(0.9, 0.16, 0.9); frame.position.y = 0.08; bed.add(frame);
      const soil = mesh(box, M("#6b4a2f")); soil.scale.set(0.78, 0.04, 0.78); soil.position.y = 0.17; bed.add(soil);
      for (let i = 0; i < 9; i++) { const f = mesh(new THREE.IcosahedronGeometry(0.08, 0), M(["#ff6f91", "#ffd84d", "#ffffff", "#b99cff", "#ff9e5e"][(i + x) % 5], { flatShading: true })); f.position.set(-0.25 + (i % 3) * 0.25, 0.27, -0.25 + Math.floor(i / 3) * 0.25); bed.add(f); flowerMs.push({ m: f, c: i + x }); }
      g.add(bed);
    });
  }
  {
    // 街灯
    const g = projGroup("lamps");
    P_.lamps.tiles.forEach(([x, y]) => {
      const l = new THREE.Group(); l.position.set(WX(x), 0, WZ(y)); l.userData.tile = [x, y];
      const pole = mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), M("#3e4a5a")); pole.position.y = 0.8; l.add(pole);
      const top = mesh(new THREE.ConeGeometry(0.2, 0.18, 6), M("#3e4a5a")); top.position.y = 1.78; l.add(top);
      const bulb = mesh(new THREE.SphereGeometry(0.13, 12, 10), bulbOn, false); bulb.position.y = 1.62; l.add(bulb); bulbs.push(bulb);
      g.add(l);
    });
  }
  let fountainWater, beam, lightLamp;
  const lampOn = M("#fff6c8", { emissive: "#ffe27a", emissiveIntensity: 1.5 }), lampOff = M("#8f98a3");   // 灯台の灯り（エンディングまでは消えている）
  {
    // 噴水
    const g = projGroup("fountain"); const [x, y] = P_.fountain.tiles[0];
    const f = new THREE.Group(); f.position.set(WX(x), 0, WZ(y)); f.userData.tile = [x, y]; g.add(f);
    const basin = mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.25, 24), M("#e6e1d6")); basin.position.y = 0.12; f.add(basin);
    const water = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), M("#7fd8f0", { roughness: 0.1, emissive: "#3fb0d8", emissiveIntensity: 0.25 }), false); water.position.y = 0.24; f.add(water);
    const col = mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.45, 12), M("#e6e1d6")); col.position.y = 0.45; f.add(col);
    fountainWater = mesh(new THREE.ConeGeometry(0.18, 0.3, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#bff0ff", transparent: true, opacity: 0.7, roughness: 0.05 }), false);
    fountainWater.position.y = 0.62; f.add(fountainWater);
  }
  {
    // 灯台
    const g = projGroup("lighthouse"); const [x, y] = P_.lighthouse.tiles[0];
    const h = new THREE.Group(); h.position.set(WX(x), tileH(x, y), WZ(y)); h.userData.tile = [x, y]; g.add(h);
    for (let i = 0; i < 4; i++) { const seg = mesh(new THREE.CylinderGeometry(0.28 - i * 0.03, 0.32 - i * 0.03, 0.6, 16), M(i % 2 ? "#e53935" : "#ffffff")); seg.position.y = 0.3 + i * 0.6; h.add(seg); }
    const lamp = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 12), lampOff, false); lightLamp = lamp; lamp.position.y = 2.6; h.add(lamp);
    const cap = mesh(new THREE.ConeGeometry(0.26, 0.3, 12), M("#e53935")); cap.position.y = 2.9; h.add(cap);
    beam = new THREE.Group(); beam.position.y = 2.6; h.add(beam);
    const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    b1.rotation.z = Math.PI / 2; b1.position.x = 1.6; beam.add(b1);
  }
  {
    // 島と島をつなぐ橋（api.BRIDGES の数だけ）と、島の入口の看板（いつも見える）
    api.BRIDGES.forEach(B => {
      const g = projGroup(B.pid), rail = { bridge: "#e57373", bridge2: "#5c8fbf", bridge3: "#6fbf73" }[B.pid] || "#e57373";
      for (const [x, y] of api.bridgeTiles(B)) {
        const t0 = map[y][x]; if (t0 !== "~" && t0 !== "B") continue;
        const p = new THREE.Group(); p.position.set(WX(x), 0, WZ(y)); p.userData.tile = [x, y];
        if (B.dir === "v") p.rotation.y = Math.PI / 2;
        const deck = mesh(box, M("#c48a50")); deck.scale.set(1.02, 0.1, 1.1); deck.position.y = -0.25; p.add(deck);
        for (let i = 0; i < 4; i++) { const pl = mesh(box, M("#a9733f")); pl.scale.set(0.04, 0.11, 1.1); pl.position.set(-0.375 + i * 0.25, -0.24, 0); p.add(pl); }
        for (const sz of [-0.55, 0.55]) { const rl = mesh(box, M(rail)); rl.scale.set(1.02, 0.07, 0.07); rl.position.set(0, 0.3, sz); p.add(rl); const post = mesh(box, M(rail)); post.scale.set(0.08, 0.55, 0.08); post.position.set(0, 0.02, sz); p.add(post); }
        g.add(p);
      }
    });
    [[54, 10, "アートの丘", "#b99cff"], [17, 10, "からくり島", "#5c8fbf"], [35, 25, "つながりの海", "#6fbf73"]].forEach(([gx, gy, label, colr]) => {
      const gate = new THREE.Group(); gate.position.set(WX(gx), tileH(gx, gy), WZ(gy) - 0.3); scene.add(gate);
      for (const sx of [-0.45, 0.45]) { const pst = mesh(box, M("#8a5a3b")); pst.scale.set(0.08, 1.2, 0.08); pst.position.set(sx, 0.6, 0); gate.add(pst); }
      const sb = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.4), new THREE.MeshBasicMaterial({ map: textTex(label, 320, 96, colr, "#ffffff", 50), transparent: true }));
      sb.position.set(0, 1.05, 0.06); gate.add(sb);
    });
  }

  // ---------- クリア後：つながった光（ケーブルから海のむこうへ）----------
  const clearG = new THREE.Group(); clearG.visible = false; scene.add(clearG);
  {
    const cab = objects.find(o => o.id === "cable");
    if (cab) {
      const cx = WX(cab.x), cz = WZ(cab.y);
      const glowM = new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.8, depthWrite: false });
      // 海のむこうへのびる光の線（島の外の海の上を通る）
      [[1, 0.35], [-1, 0.35], [0.45, 1], [-0.45, 1]].forEach(([dx, dz]) => {
        const len = 34, n = Math.hypot(dx, dz), beamL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 8), glowM);
        beamL.rotation.z = Math.PI / 2; beamL.rotation.y = -Math.atan2(dz, dx);
        beamL.position.set(cx + dx / n * (len / 2 + 5), -0.3, cz + dz / n * (len / 2 + 5)); clearG.add(beamL);
      });
      // ケーブルの柱から空へのびる光の柱と、光る玉
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
      col.position.set(cx, 6.5, cz); clearG.add(col);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffe27a" }));
      halo.position.set(cx, 1.9, cz); clearG.add(halo); clearG.userData.halo = halo;
      const pl = new THREE.PointLight("#ffd56a", 8, 8, 1.5); pl.position.set(cx, 2.2, cz); clearG.add(pl);
    }
  }

  // ---------- 文字の看板（キャンバスに書いて貼る）----------
  function textTex(text, w, h, bg, fg, size) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h / 2 - 4); g.fill();
    g.fillStyle = fg; g.font = `800 ${size}px "M PLUS Rounded 1c", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  // ---------- 建物 ----------
  buildings.forEach(b => {
    const g = new THREE.Group();
    g.position.set(WX(b.x + (b.w - 1) / 2), 0, WZ(b.y + (b.h - 1) / 2)); g.userData.tile = [b.x, b.y];
    const ww = b.w - 0.3, dd = b.h - 0.45, front = dd / 2;
    const wall = mesh(box, M(b.wall)); wall.scale.set(ww, 1.25, dd); wall.position.y = 0.625; g.add(wall);
    const base = mesh(box, M("#c9b79a")); base.scale.set(ww + 0.08, 0.15, dd + 0.08); base.position.y = 0.075; g.add(base);
    const roof = mesh(new THREE.ConeGeometry(0.71, 1, 4), M(b.roof, { flatShading: true }));
    roof.rotation.y = Math.PI / 4; roof.scale.set(b.w + 0.25, 1.0, b.h + 0.1); roof.position.y = 1.25 + 0.5; g.add(roof);
    const door = mesh(box, M("#8a5a3b")); door.scale.set(0.5, 0.8, 0.08); door.position.set(0, 0.55, front + 0.02); g.add(door);
    const knob = mesh(new THREE.SphereGeometry(0.035, 8, 6), M("#ffd84d", { metalness: 0.6, roughness: 0.3 })); knob.position.set(0.15, 0.55, front + 0.08); g.add(knob);
    for (const sx of [-1, 1]) {
      const win = mesh(box, M("#cfeefa", { emissive: "#8fd3ef", emissiveIntensity: 0.35, roughness: 0.2 })); win.scale.set(0.38, 0.34, 0.06); win.position.set(sx * (ww / 2 - 0.42), 0.78, front + 0.02); g.add(win);
      const fr = mesh(box, M("#ffffff")); fr.scale.set(0.46, 0.06, 0.1); fr.position.set(sx * (ww / 2 - 0.42), 0.58, front + 0.04); g.add(fr);
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), new THREE.MeshBasicMaterial({ map: textTex(b.label, 360, 86, "rgba(255,255,255,.95)", "#3b3226", 44), transparent: true }));
    sign.position.set(0, 1.08, front + 0.05); g.add(sign);
    if (b.id === "house") { const ch = mesh(box, M("#a0522d")); ch.scale.set(0.25, 0.6, 0.25); ch.position.set(0.7, 1.9, -0.2); g.add(ch); }
    if (b.id === "museum") for (const sx of [-0.55, 0.55]) { const c = mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 12), M("#ffffff")); c.position.set(sx, 0.62, front + 0.18); g.add(c); }
    if (b.id === "shop") {
      const sc = document.createElement("canvas"); sc.width = 128; sc.height = 16; const sg = sc.getContext("2d");
      for (let i = 0; i < 8; i++) { sg.fillStyle = i % 2 ? "#ffffff" : "#f28c5a"; sg.fillRect(i * 16, 0, 16, 16); }
      const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
      const aw = mesh(box, new THREE.MeshStandardMaterial({ map: st, roughness: 0.8 })); aw.scale.set(ww - 0.1, 0.05, 0.55); aw.rotation.x = 0.35; aw.position.set(0, 1.0, front + 0.25); g.add(aw);
    }
    scene.add(g);
  });

  // ---------- けいじばん・カプセルマシン ----------
  // 歯車（ぐるぐる回るものは spinners に入れて、毎フレーム回す）
  const spinners = [];
  function gearMesh(r, colr) {
    const gg = new THREE.Group(), m2 = M(colr, { metalness: 0.6, roughness: 0.35 });
    const ring = mesh(new THREE.CylinderGeometry(r, r, 0.08, 20), m2); ring.rotation.x = Math.PI / 2; gg.add(ring);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, tooth = mesh(box, m2); tooth.scale.set(r * 0.28, r * 0.28, 0.08); tooth.position.set(Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0); tooth.rotation.z = a; gg.add(tooth); }
    const hub = mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.12, 12), M("#5a4a3a")); hub.rotation.x = Math.PI / 2; gg.add(hub);
    return gg;
  }
  objects.forEach(ob => {
    const g = new THREE.Group(); g.position.set(WX(ob.x), 0, WZ(ob.y)); g.userData.tile = [ob.x, ob.y];
    if (ob.id === "board") {
      for (const sx of [-0.32, 0.32]) { const p = mesh(box, M("#8a5a3b")); p.scale.set(0.07, 0.9, 0.07); p.position.set(sx, 0.45, 0); g.add(p); }
      const bd = mesh(box, M("#c58b52")); bd.scale.set(0.85, 0.5, 0.08); bd.position.set(0, 0.75, 0); g.add(bd);
      [["#ffffff", -0.18, 0.78], ["#ffe08a", 0.18, 0.74], ["#cfe8ff", 0.0, 0.66]].forEach(([c, x, y]) => { const pa = mesh(new THREE.PlaneGeometry(0.24, 0.2), M(c), false); pa.position.set(x, y, 0.045); pa.rotation.z = x; g.add(pa); });
    } else if (ob.id === "easel" || ob.id === "easel2") {
      for (const [x, rz] of [[-0.22, 0.12], [0.22, -0.12]]) { const leg = mesh(box, M("#a9733f")); leg.scale.set(0.05, 1.3, 0.05); leg.position.set(x, 0.62, 0); leg.rotation.z = rz; g.add(leg); }
      const back2 = mesh(box, M("#a9733f")); back2.scale.set(0.05, 1.2, 0.05); back2.position.set(0, 0.58, -0.25); back2.rotation.x = -0.2; g.add(back2);
      const paint = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 96; c.height = 80; const gg = c.getContext("2d"); gg.fillStyle = "#fff"; gg.fillRect(0, 0, 96, 80); if (ob.id === "easel") { ["#ff6f61", "#ffd84d", "#6cc6d9", "#8ccf6a"].forEach((cc, i) => { gg.fillStyle = cc; gg.beginPath(); gg.arc(22 + i * 17, 40 + (i % 2) * 12, 16, 0, 7); gg.fill(); }); } else { gg.fillStyle = "#a8e2f0"; gg.fillRect(0, 0, 96, 50); gg.fillStyle = "#5fc0d3"; gg.fillRect(0, 50, 96, 30); gg.fillStyle = "#86cf62"; gg.beginPath(); gg.ellipse(48, 52, 34, 10, 0, 0, 7); gg.fill(); gg.fillStyle = "#4f9e53"; gg.beginPath(); gg.arc(40, 40, 9, 0, 7); gg.fill(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })(), roughness: 0.8 }));
      paint.position.set(0, 0.95, 0.05); paint.rotation.x = -0.12; g.add(paint);
    } else if (ob.id === "tower") {
      const base = mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.5, 8), M("#8a7a6a")); base.position.y = 0.25; g.add(base);
      for (let i = 0; i < 3; i++) { const fl = mesh(new THREE.CylinderGeometry(0.42 - i * 0.08, 0.5 - i * 0.08, 0.8, 8), M(i % 2 ? "#c9a46a" : "#b07a4a")); fl.position.y = 0.9 + i * 0.8; g.add(fl); }
      const cap = mesh(new THREE.ConeGeometry(0.4, 0.6, 8), M("#5c8fbf")); cap.position.y = 3.2; g.add(cap);
      const clock = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), M("#fff8e1")); clock.rotation.x = Math.PI / 2; clock.position.set(0, 1.75, 0.44); g.add(clock);
      const gear1 = gearMesh(0.3, "#e6b422"); gear1.position.set(0.48, 1.0, 0.1); gear1.rotation.y = Math.PI / 2; g.add(gear1); spinners.push([gear1, 1.2]);
      const gear2 = gearMesh(0.2, "#c0c0c0"); gear2.position.set(0, 2.5, 0.38); g.add(gear2); spinners.push([gear2, -1.8]);
    } else if (ob.id === "gear") {
      const ped = mesh(box, M("#8a7a6a")); ped.scale.set(0.5, 0.25, 0.5); ped.position.y = 0.12; g.add(ped);
      const gr = gearMesh(0.42, "#e6b422"); gr.position.y = 0.7; g.add(gr); spinners.push([gr, 0.6]);
    } else if (ob.id === "robot") {
      const ped = mesh(box, M("#efe9df")); ped.scale.set(0.5, 0.2, 0.5); ped.position.y = 0.1; g.add(ped);
      const bd = mesh(box, M("#9aa8b8", { metalness: 0.5, roughness: 0.4 })); bd.scale.set(0.38, 0.4, 0.28); bd.position.y = 0.45; g.add(bd);
      const hd = mesh(box, M("#b8c4d0", { metalness: 0.5, roughness: 0.4 })); hd.scale.set(0.3, 0.24, 0.26); hd.position.y = 0.8; g.add(hd);
      for (const sx of [-0.07, 0.07]) { const ey = mesh(new THREE.SphereGeometry(0.035, 10, 8), M("#7ff0ff", { emissive: "#4fd8ef", emissiveIntensity: 1 })); ey.position.set(sx, 0.82, 0.13); g.add(ey); }
      const ant = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.15, 6), M("#555")); ant.position.y = 1.0; g.add(ant);
      const bulb = mesh(new THREE.SphereGeometry(0.04, 10, 8), M("#e53935", { emissive: "#e53935", emissiveIntensity: 0.8 })); bulb.position.y = 1.09; g.add(bulb);
    } else if (ob.id === "cable") {
      const pil = mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 10), M("#7a828c", { metalness: 0.4, roughness: 0.5 })); pil.position.y = 0.8; g.add(pil);
      const top = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 12), M("#5a626c")); top.position.y = 1.62; g.add(top);
      const cab = mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 20, Math.PI * 0.9), M("#2b2b2b")); cab.position.set(0.3, 1.1, 0); cab.rotation.z = -1.2; g.add(cab);
      const tip = mesh(new THREE.SphereGeometry(0.08, 8, 6), M("#ffb03a", { emissive: "#ff8a00", emissiveIntensity: 0.6 })); tip.position.set(0.72, 0.55, 0); g.add(tip);
    } else if (ob.id === "sculpture") {
      const ped = mesh(box, M("#efe9df")); ped.scale.set(0.6, 0.3, 0.6); ped.position.y = 0.15; g.add(ped);
      [["#e53935", -0.12, 0.45, 0], ["#2e9e44", 0.12, 0.45, 0.05], ["#2f5fd0", 0, 0.72, -0.02]].forEach(([cc, x, y, z], i) => { const cb = mesh(box, M(cc, { roughness: 0.4 })); cb.scale.setScalar(0.26); cb.position.set(x, y, z); cb.rotation.y = i * 0.5; g.add(cb); });
    } else {
      const bs = mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.5, 16), M("#e36f8f")); bs.position.y = 0.25; g.add(bs);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), new THREE.MeshStandardMaterial({ color: "#e8fbff", transparent: true, opacity: 0.4, roughness: 0.05 }));
      dome.position.y = 0.72; g.add(dome);
      ["#ffd84d", "#7fd0e8", "#ff8aa0", "#8ccf6a", "#b99cff"].forEach((c, i) => { const s = mesh(new THREE.SphereGeometry(0.085, 12, 10), M(c, { roughness: 0.4 })); s.position.set(Math.cos(i * 1.3) * 0.13, 0.6 + (i % 2) * 0.1, Math.sin(i * 1.3) * 0.13); g.add(s); });
      const slot = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), M("#ffffff")); slot.rotation.x = Math.PI / 2; slot.position.set(0, 0.3, 0.31); g.add(slot);
    }
    scene.add(g);
  });

  // ---------- 住民とプレイヤー ----------
  function face(g, y, z, eyeGap) {
    for (const s of [-1, 1]) {
      const e = mesh(new THREE.SphereGeometry(0.038, 10, 8), M("#2b2420", { roughness: 0.3 }), false); e.position.set(s * eyeGap, y, z); e.scale.set(1, 1.25, 0.6); g.add(e);
      const hi = mesh(new THREE.SphereGeometry(0.012, 6, 6), M("#ffffff", { emissive: "#ffffff" }), false); hi.position.set(s * eyeGap + 0.012, y + 0.015, z + 0.02); g.add(hi);
      const bl = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: "#ff9aa8", transparent: true, opacity: 0.55 })); bl.position.set(s * (eyeGap + 0.06), y - 0.07, z - 0.01); bl.rotation.y = s * 0.5; g.add(bl);
    }
  }
  function ears_tail(body, mat, len) { const tail = mesh(new THREE.CapsuleGeometry(0.035, len * 0.6, 4, 8), mat); tail.position.set(0, 0.3, -0.2); tail.rotation.x = 0.8; body.add(tail); }
  function critter(r) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const c = M(r.color), a = M(r.accent);
    const torso = mesh(new THREE.SphereGeometry(0.2, 18, 14), c); torso.scale.set(1, 1.05, 0.9); torso.position.y = 0.28; body.add(torso);
    const belly = mesh(new THREE.SphereGeometry(0.13, 14, 10), M("#ffffff")); belly.position.set(0, 0.26, 0.09); belly.scale.set(1, 1.1, 0.6); body.add(belly);
    for (const s of [-1, 1]) { const f = mesh(new THREE.SphereGeometry(0.075, 10, 8), c); f.position.set(s * 0.1, 0.06, 0.04); f.scale.set(1, 0.7, 1.3); body.add(f); const h = mesh(new THREE.SphereGeometry(0.06, 10, 8), c); h.position.set(s * 0.2, 0.3, 0.04); body.add(h); }
    const head = new THREE.Group(); head.position.y = 0.66; body.add(head);
    const hm = mesh(new THREE.SphereGeometry(0.27, 22, 18), c); hm.scale.set(1.08, 0.95, 1); head.add(hm);
    face(head, 0.02, 0.25, 0.09);
    const mz = mesh(new THREE.SphereGeometry(0.07, 12, 10), M("#ffffff")); mz.position.set(0, -0.07, 0.235); mz.scale.set(1.3, 0.8, 0.6); head.add(mz);
    const nose = mesh(new THREE.SphereGeometry(0.025, 8, 6), M("#e07a8a")); nose.position.set(0, -0.04, 0.27); head.add(nose);
    if (r.kind === "rabbit") for (const s of [-1, 1]) {
      const ear = mesh(new THREE.CapsuleGeometry(0.065, 0.3, 6, 10), c); ear.position.set(s * 0.1, 0.38, -0.02); ear.rotation.z = -s * 0.15; head.add(ear);
      const inn = mesh(new THREE.CapsuleGeometry(0.035, 0.24, 6, 8), a); inn.position.set(s * 0.1, 0.38, 0.03); inn.rotation.z = -s * 0.15; head.add(inn);
    }
    if (r.kind === "cat") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.09, 0.16, 4), c); ear.position.set(s * 0.17, 0.25, 0); ear.rotation.z = -s * 0.35; head.add(ear); }
      const tail = mesh(new THREE.CapsuleGeometry(0.04, 0.3, 6, 8), a); tail.position.set(0.12, 0.3, -0.2); tail.rotation.set(0.6, 0, -0.5); body.add(tail);
    }
    if (r.kind === "bear") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.085, 12, 10), c); ear.position.set(s * 0.19, 0.2, -0.02); head.add(ear); const inn = mesh(new THREE.SphereGeometry(0.045, 10, 8), a); inn.position.set(s * 0.19, 0.2, 0.04); head.add(inn); }
      mz.material = a; mz.scale.set(1.6, 1.1, 0.8); nose.material = M("#3b2a20"); nose.scale.setScalar(1.4);
    }
    if (r.kind === "frog") {
      for (const s of [-1, 1]) { const ey = mesh(new THREE.SphereGeometry(0.09, 14, 12), c); ey.position.set(s * 0.12, 0.2, 0.08); head.add(ey); const w = mesh(new THREE.SphereGeometry(0.06, 12, 10), M("#ffffff")); w.position.set(s * 0.12, 0.22, 0.14); head.add(w); const pu = mesh(new THREE.SphereGeometry(0.03, 8, 6), M("#2b2420")); pu.position.set(s * 0.12, 0.22, 0.19); head.add(pu); }
      head.children.forEach(ch => { if (ch.geometry && ch.geometry.type === "SphereGeometry" && (Math.abs(ch.position.y - 0.02) < 1e-6 || Math.abs(ch.position.y - 0.035) < 1e-6)) ch.visible = false; });
      mz.visible = false; nose.visible = false; hm.scale.set(1.2, 0.8, 1); belly.material = a;
      const mouth = mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), M("#3b2a20")); mouth.position.set(0, -0.05, 0.24); mouth.rotation.z = Math.PI; head.add(mouth);
    }
    if (r.kind === "goat") {
      for (const s of [-1, 1]) { const horn = mesh(new THREE.ConeGeometry(0.05, 0.22, 8), a); horn.position.set(s * 0.12, 0.27, -0.05); horn.rotation.set(-0.5, 0, -s * 0.3); head.add(horn); const ear = mesh(new THREE.CapsuleGeometry(0.04, 0.1, 4, 8), c); ear.position.set(s * 0.28, 0.04, 0); ear.rotation.z = s * 1.2; head.add(ear); }
      const beard = mesh(new THREE.ConeGeometry(0.06, 0.16, 8), a); beard.position.set(0, -0.2, 0.18); beard.rotation.x = Math.PI; head.add(beard);
      const cane = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), M("#8a5a33")); cane.position.set(0.26, 0.3, 0.08); body.add(cane);
    }
    if (r.kind === "penguin") {
      belly.scale.set(1.25, 1.3, 0.75); belly.position.z = 0.1; mz.visible = false; nose.visible = false;
      const beak = mesh(new THREE.ConeGeometry(0.05, 0.12, 8), M("#ffb03a")); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.06, 0.3); head.add(beak);
      const fw = mesh(new THREE.SphereGeometry(0.16, 16, 12), M("#ffffff")); fw.position.set(0, -0.03, 0.14); fw.scale.set(1.2, 0.9, 0.7); head.add(fw);
      body.children.forEach(ch => { if (Math.abs(ch.position.y - 0.06) < 1e-6) ch.material = M("#ffb03a"); });
    }
    if (r.kind === "squirrel") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.07, 0.16, 6), c); ear.position.set(s * 0.15, 0.27, 0); ear.rotation.z = -s * 0.25; head.add(ear); }
      const tail = mesh(new THREE.SphereGeometry(0.2, 16, 12), c); tail.scale.set(0.8, 1.6, 0.8); tail.position.set(0, 0.5, -0.28); tail.rotation.x = -0.3; body.add(tail);
      const tip = mesh(new THREE.SphereGeometry(0.14, 12, 10), a); tip.position.set(0, 0.82, -0.36); body.add(tip);
    }
    if (r.kind === "sheep") {
      for (let i = 0; i < 9; i++) { const a2 = i / 9 * Math.PI * 2, wool = mesh(new THREE.SphereGeometry(0.11, 10, 8), c); wool.position.set(Math.cos(a2) * 0.22, 0.12 + Math.sin(a2) * 0.12, -0.04 + Math.abs(Math.sin(a2)) * -0.05); head.add(wool); }
      hm.material = M("#f3e4d0"); hm.scale.set(0.95, 1, 0.95);
      for (const s of [-1, 1]) { const ear = mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8), M("#f3e4d0")); ear.position.set(s * 0.27, 0, 0); ear.rotation.z = s * 1.3; head.add(ear); }
      for (let i = 0; i < 8; i++) { const a2 = i / 8 * Math.PI * 2, wool = mesh(new THREE.SphereGeometry(0.1, 10, 8), c); wool.position.set(Math.cos(a2) * 0.16, 0.3 + Math.sin(a2) * 0.12, 0); body.add(wool); }
    }
    if (r.kind === "koala") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.13, 14, 12), c); ear.position.set(s * 0.25, 0.14, -0.04); ear.scale.set(1, 1, 0.5); head.add(ear); const inn = mesh(new THREE.SphereGeometry(0.08, 12, 10), a); inn.position.set(s * 0.25, 0.14, 0.01); inn.scale.set(1, 1, 0.4); head.add(inn); }
      nose.material = M("#2b2420"); nose.scale.set(2.4, 3, 1.6); nose.position.set(0, -0.06, 0.26); mz.visible = false;
    }
    if (r.kind === "elephant") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.2, 16, 12), c); ear.position.set(s * 0.3, 0.0, -0.05); ear.scale.set(0.35, 1, 1); head.add(ear); const inn = mesh(new THREE.SphereGeometry(0.13, 12, 10), a); inn.position.set(s * 0.33, 0.0, 0.0); inn.scale.set(0.2, 1, 1); head.add(inn); }
      mz.visible = false; nose.visible = false;
      const trunk = mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 10), c); trunk.position.set(0, -0.14, 0.3); trunk.rotation.x = 0.6; head.add(trunk);
    }
    if (r.kind === "hamster") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.07, 12, 10), c); ear.position.set(s * 0.17, 0.2, 0); head.add(ear); const inn = mesh(new THREE.SphereGeometry(0.04, 10, 8), M("#f4b6c2")); inn.position.set(s * 0.17, 0.2, 0.04); head.add(inn); const ch = mesh(new THREE.SphereGeometry(0.1, 12, 10), a); ch.position.set(s * 0.15, -0.08, 0.14); head.add(ch); }
      mz.visible = false; nose.material = M("#f08aa0");
    }
    if (r.kind === "cow") {
      for (const s of [-1, 1]) { const horn = mesh(new THREE.ConeGeometry(0.04, 0.14, 8), M("#f2e6c8")); horn.position.set(s * 0.17, 0.25, 0); horn.rotation.z = -s * 0.5; head.add(horn); const ear = mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8), c); ear.position.set(s * 0.28, 0.08, 0); ear.rotation.z = s * 1.3; head.add(ear); }
      const spot = mesh(new THREE.SphereGeometry(0.1, 12, 10), a); spot.position.set(0.12, 0.12, 0.17); spot.scale.set(1, 0.8, 0.4); head.add(spot);
      const sp2 = mesh(new THREE.SphereGeometry(0.09, 12, 10), a); sp2.position.set(-0.12, 0.32, 0.1); sp2.scale.set(1, 0.7, 0.5); body.add(sp2);
      mz.material = M("#f4b6c2"); mz.scale.set(1.9, 1.1, 0.9); nose.visible = false;
    }
    if (r.kind === "panda") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.08, 12, 10), a); ear.position.set(s * 0.2, 0.2, 0); head.add(ear); const patch = mesh(new THREE.SphereGeometry(0.065, 12, 10), a); patch.position.set(s * 0.09, 0.02, 0.22); patch.scale.set(1, 1.3, 0.4); patch.rotation.z = s * 0.4; head.add(patch); const arm = mesh(new THREE.SphereGeometry(0.07, 10, 8), a); arm.position.set(s * 0.2, 0.3, 0.04); body.add(arm); }
      nose.material = a; mz.scale.set(1.2, 0.8, 0.6);
    }
    if (r.kind === "hippo") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.05, 10, 8), c); ear.position.set(s * 0.16, 0.24, -0.02); head.add(ear); const ns = mesh(new THREE.SphereGeometry(0.02, 8, 6), M("#3b2a20")); ns.position.set(s * 0.06, -0.02, 0.36); head.add(ns); }
      mz.material = a; mz.scale.set(3, 1.8, 1.6); mz.position.set(0, -0.06, 0.22); nose.visible = false;
    }
    if (r.kind === "croc") {
      const snout = mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), c); snout.position.set(0, -0.08, 0.3); head.add(snout);
      for (let i = 0; i < 4; i++) { const tooth = mesh(new THREE.ConeGeometry(0.015, 0.04, 4), M("#ffffff")); tooth.rotation.x = Math.PI; tooth.position.set(-0.1 + i * 0.065, -0.14, 0.42); head.add(tooth); }
      mz.visible = false; nose.visible = false; belly.material = a;
      const tail = mesh(new THREE.ConeGeometry(0.1, 0.4, 8), c); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 0.12, -0.3); body.add(tail);
    }
    if (r.kind === "dog") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.1, 12, 10), a); ear.scale.set(0.6, 1.3, 0.5); ear.position.set(s * 0.24, 0.02, 0); ear.rotation.z = s * 0.3; head.add(ear); }
      ears_tail(body, c, 0.25); mz.material = a; mz.scale.set(1.5, 1, 1); nose.material = M("#3b2a20"); nose.scale.setScalar(1.5);
    }
    if (r.kind === "deer") {
      for (const s of [-1, 1]) {
        const ear = mesh(new THREE.CapsuleGeometry(0.04, 0.1, 4, 8), c); ear.position.set(s * 0.26, 0.12, 0); ear.rotation.z = s * 1.1; head.add(ear);
        const ant = mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.22, 6), M("#8a5a33")); ant.position.set(s * 0.11, 0.33, -0.02); ant.rotation.z = -s * 0.3; head.add(ant);
        const br = mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.1, 6), M("#8a5a33")); br.position.set(s * 0.17, 0.38, -0.02); br.rotation.z = -s * 1.0; head.add(br);
      }
      for (let i = 0; i < 4; i++) { const spot = mesh(new THREE.SphereGeometry(0.025, 8, 6), a); spot.position.set(-0.08 + (i % 2) * 0.16, 0.35 + Math.floor(i / 2) * 0.07, 0.17); body.add(spot); }
      nose.material = M("#3b2a20");
    }
    if (r.kind === "chicken") {
      const comb = mesh(new THREE.SphereGeometry(0.06, 10, 8), a); comb.scale.set(0.6, 1.2, 1.4); comb.position.set(0, 0.28, 0.02); head.add(comb);
      const beak = mesh(new THREE.ConeGeometry(0.045, 0.1, 6), M("#ffb03a")); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.04, 0.3); head.add(beak);
      const wat = mesh(new THREE.SphereGeometry(0.03, 8, 6), a); wat.position.set(0, -0.12, 0.25); wat.scale.set(1, 1.5, 0.8); head.add(wat);
      mz.visible = false; nose.visible = false;
      body.children.forEach(ch => { if (Math.abs(ch.position.y - 0.06) < 1e-6) ch.material = M("#ffb03a"); });
    }
    if (r.kind === "monkey") {
      for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.075, 12, 10), a); ear.position.set(s * 0.27, 0.02, 0); ear.scale.set(0.5, 1, 1); head.add(ear); }
      const facep = mesh(new THREE.SphereGeometry(0.17, 14, 12), a); facep.position.set(0, -0.03, 0.13); facep.scale.set(1.1, 1, 0.7); head.add(facep);
      mz.visible = false; nose.material = M("#7a4a2a"); nose.position.z = 0.28;
      const tail = mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 16, Math.PI * 1.4), c); tail.position.set(0, 0.25, -0.25); tail.rotation.y = Math.PI / 2; body.add(tail);
    }
    if (r.kind === "flamingo") {
      const beak = mesh(new THREE.ConeGeometry(0.05, 0.16, 8), M("#2b2420")); beak.rotation.x = Math.PI / 2 + 0.6; beak.position.set(0, -0.1, 0.3); head.add(beak);
      const bb = mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 8), a); bb.rotation.x = Math.PI / 2; bb.position.set(0, -0.05, 0.25); head.add(bb);
      mz.visible = false; nose.visible = false;
      for (const s of [-1, 1]) { const wing = mesh(new THREE.SphereGeometry(0.12, 12, 10), M("#f27a98")); wing.scale.set(0.4, 0.9, 1.3); wing.position.set(s * 0.19, 0.3, -0.02); body.add(wing); }
      body.children.forEach(ch => { if (Math.abs(ch.position.y - 0.06) < 1e-6) ch.material = M("#f27a98"); });
    }
    root.userData = { body, head, tile: [r.x, r.y] };
    root.position.set(WX(r.x), 0, WZ(r.y));
    return root;
  }
  const npcs = residents.map(r => { const g = critter(r); scene.add(g); return { r, g, rot: 0 }; });

  function makePlayer() {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const skin = M("#f6d2b0"), pants = M("#3b3a55");
    const shirt = new THREE.MeshStandardMaterial({ color: "#4a78b8", roughness: 0.85 });
    const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.08, 0.2, 0); const m = mesh(new THREE.CapsuleGeometry(0.055, 0.12, 4, 8), pants); m.position.y = -0.1; l.add(m); const sh = mesh(new THREE.SphereGeometry(0.065, 10, 8), M("#ffffff")); sh.position.set(0, -0.2, 0.03); sh.scale.set(1, 0.7, 1.3); l.add(sh); body.add(l); return l; });
    const torso = mesh(new THREE.CapsuleGeometry(0.15, 0.12, 6, 12), shirt); torso.position.y = 0.36; body.add(torso);
    const skirt = mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.22, 16, 1, true), shirt); skirt.position.y = 0.2; skirt.material.side = THREE.DoubleSide; body.add(skirt);
    const hood = mesh(new THREE.TorusGeometry(0.15, 0.06, 8, 16, Math.PI), shirt); hood.position.set(0, 0.52, -0.1); hood.rotation.set(-0.3, 0, 0); body.add(hood);
    const arms = [-1, 1].map(s => { const ar = new THREE.Group(); ar.position.set(s * 0.18, 0.44, 0); const m = mesh(new THREE.CapsuleGeometry(0.045, 0.14, 4, 8), shirt); m.position.y = -0.09; ar.add(m); const hd = mesh(new THREE.SphereGeometry(0.05, 8, 8), skin); hd.position.y = -0.2; ar.add(hd); body.add(ar); return ar; });
    const head = new THREE.Group(); head.position.y = 0.74; body.add(head);
    head.add(mesh(new THREE.SphereGeometry(0.26, 22, 18), skin));
    const hair = mesh(new THREE.SphereGeometry(0.275, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), M("#5a3a28")); hair.rotation.x = -0.35; head.add(hair);
    const hat = new THREE.Group(); head.add(hat);
    face(head, -0.02, 0.24, 0.085);
    root.userData = { body, legs, arms, head, hat, shirt, skirt, hood };
    scene.add(root); return root;
  }
  // 帽子の形を作り直す
  function buildHat(group, w) {
    while (group.children.length) group.remove(group.children[0]);
    if (!w || w.style === "none") return;
    const c = M(w.color, w.style === "crown" ? { metalness: 0.7, roughness: 0.3 } : {});
    if (w.style === "cap") {
      const cap = mesh(new THREE.SphereGeometry(0.28, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.32), c); cap.position.y = 0.03; group.add(cap);
      const brim = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), c); brim.position.set(0, 0.12, 0.17); brim.rotation.x = 0.15; group.add(brim);
    }
    if (w.style === "knit") {
      const k = mesh(new THREE.SphereGeometry(0.29, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), c); k.position.y = 0.0; group.add(k);
      const pom = mesh(new THREE.SphereGeometry(0.07, 12, 10), M("#ffffff")); pom.position.y = 0.31; group.add(pom);
      const band = mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 28), c); band.rotation.x = Math.PI / 2; band.position.y = 0.05; group.add(band);
    }
    if (w.style === "straw") {
      const d = mesh(new THREE.SphereGeometry(0.24, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), c); d.position.y = 0.12; d.scale.y = 0.7; group.add(d);
      const brim = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.025, 28), c); brim.position.y = 0.13; group.add(brim);
      const rb = mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.05, 24, 1, true), M("#e53935")); rb.position.y = 0.16; group.add(rb);
    }
    if (w.style === "bunny") {
      const band = mesh(new THREE.TorusGeometry(0.27, 0.025, 8, 24, Math.PI), M("#e36f8f")); band.position.y = 0.03; group.add(band);
      for (const s of [-1, 1]) {
        const ear = mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 10), c); ear.position.set(s * 0.12, 0.42, 0); ear.rotation.z = -s * 0.2; group.add(ear);
        const inn = mesh(new THREE.CapsuleGeometry(0.03, 0.22, 6, 8), M("#f49ac1")); inn.position.set(s * 0.12, 0.42, 0.04); inn.rotation.z = -s * 0.2; group.add(inn);
      }
    }
    if (w.style === "beret") {
      const b = mesh(new THREE.SphereGeometry(0.3, 22, 14), c); b.scale.set(1, 0.38, 1); b.position.set(0.05, 0.21, 0); b.rotation.z = -0.22; group.add(b);
      const tip = mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.07, 6), c); tip.position.set(0.08, 0.34, 0); group.add(tip);
    }
    if (w.style === "flower") {
      const band = mesh(new THREE.TorusGeometry(0.265, 0.025, 8, 28), c); band.rotation.x = Math.PI / 2; band.position.y = 0.13; group.add(band);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, f = mesh(new THREE.IcosahedronGeometry(0.06, 0), M(["#ff8aa0", "#ffffff", "#ffd84d", "#b99cff"][i % 4], { flatShading: true })); f.position.set(Math.sin(a) * 0.27, 0.15, Math.cos(a) * 0.27); group.add(f); }
    }
    if (w.style === "headphone") {
      const band = mesh(new THREE.TorusGeometry(0.29, 0.028, 8, 24, Math.PI), c); band.position.y = 0.02; group.add(band);
      for (const s of [-1, 1]) { const cup = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 18), c); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.29, 0, 0); group.add(cup); const pad = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 16), M("#ff8a65")); pad.rotation.z = Math.PI / 2; pad.position.set(s * 0.295, 0, 0); group.add(pad); }
    }
    if (w.style === "crown") {
      const ring2 = mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.12, 16, 1, true), c); ring2.material.side = THREE.DoubleSide; ring2.position.y = 0.3; group.add(ring2);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, sp = mesh(new THREE.ConeGeometry(0.035, 0.1, 6), c); sp.position.set(Math.sin(a) * 0.17, 0.41, Math.cos(a) * 0.17); group.add(sp); }
      const gem = mesh(new THREE.SphereGeometry(0.03, 10, 8), M("#e53935", { roughness: 0.2 })); gem.position.set(0, 0.3, 0.18); group.add(gem);
    }
  }
  let stripeTex = {};
  function setLook(look) {
    const W2 = id => api.wardrobe.find(w => w.id === id);
    const top = W2(look.top) || api.wardrobe.find(w => w.slot === "top"), u = player.userData;
    if (top.style === "border") {
      if (!stripeTex[top.color]) { const c = document.createElement("canvas"); c.width = 8; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : top.color; g.fillRect(0, i * 8, 8, 8); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 1.5); stripeTex[top.color] = tx; }
      u.shirt.map = stripeTex[top.color]; u.shirt.color.set("#ffffff");
    } else { u.shirt.map = null; u.shirt.color.set(top.color); }
    u.shirt.needsUpdate = true;
    u.skirt.visible = top.style === "coat"; u.hood.visible = top.style === "hoodie";
    buildHat(u.hat, W2(look.hat));
  }
  const player = makePlayer();

  // 頭の上のしるし（相談「!」・魚を見たいお願い「魚」・まだ遊んでいない施設「遊」）
  function bubbleTex([ch, color]) {
    const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
    g.fillStyle = color; g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.beginPath(); g.arc(48, 46, 36, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3b3226"; g.font = `900 ${ch === "!" ? 54 : 42}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 48, 49);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const bTex = Object.fromEntries(Object.entries(api.MARKS).map(([k, m]) => [k, bubbleTex(m)]));
  const makeBubble = k => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex[k], depthTest: false })); s.scale.setScalar(0.42); s.renderOrder = 10; s.visible = false; scene.add(s); return s; };
  npcs.forEach(n => { n.bubble = makeBubble("ask"); });
  const facMarks = api.PROJECTS.filter(p => p.tiles.length).map(p => ({ p, s: makeBubble("play") }));

  // 向いている所の印
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 32), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; scene.add(ring);

  // 行き先の印
  const destMark = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.3, 24), new THREE.MeshBasicMaterial({ color: "#ffd84d", transparent: true, opacity: 0.9, depthWrite: false }));
  destMark.rotation.x = -Math.PI / 2; scene.add(destMark);

  // ---------- 釣り ----------
  const bobber = new THREE.Group();
  const bTop = mesh(new THREE.SphereGeometry(0.09, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#e53935", { roughness: 0.4 }));
  const bBot = mesh(new THREE.SphereGeometry(0.09, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("#ffffff", { roughness: 0.4 }));
  bobber.add(bTop, bBot); scene.add(bobber);
  const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const fline = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: "#ffffff" })); scene.add(fline);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 32), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }));
  ripple.rotation.x = -Math.PI / 2; scene.add(ripple);
  // 魚の影（めずらしい魚ほど大きい）
  const shadeFish = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: "#12394a", transparent: true, opacity: 0.45, depthWrite: false })); shadeFish.rotation.x = -Math.PI / 2; shadeFish.renderOrder = 1; scene.add(shadeFish);
  const bite = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex.ask, depthTest: false })); bite.scale.setScalar(0.5); bite.renderOrder = 11; scene.add(bite);
  const rod = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.9, 6), M("#8a5a33")); scene.add(rod);

  // ---------- ちょうちょ ----------
  const flies = [0, 1, 2, 3, 4].map(i => {
    const g = new THREE.Group(); const c = ["#ffffff", "#ffd84d", "#ff9ec4", "#9fd0ff", "#ffffff"][i];
    const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); w.position.x = s * 0.06; const p = new THREE.Group(); p.add(w); g.add(p); return p; });
    g.userData = { wings, cx: (i - 2) * 4, cz: ((i * 7) % 5) - 2, ph: i * 1.7 }; scene.add(g); return g;
  });

  // ================= おうちの中 =================
  const { RW, RH, DOOR, FIXED } = api;
  const RX = x => x - RW / 2 + 0.5, RZ = y => y - RH / 2 + 0.5;
  const rscene = new THREE.Scene();
  rscene.background = new THREE.Color("#3a2e26");
  rscene.add(new THREE.HemisphereLight("#fff3dc", "#8a6a4a", 1.25));
  const rsun = new THREE.DirectionalLight("#fff0d8", 1.6);
  rsun.position.set(2, 7, 5); rsun.castShadow = true; rsun.shadow.mapSize.set(1024, 1024);
  Object.assign(rsun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
  rsun.shadow.bias = -0.001; rscene.add(rsun);
  const lampLight = new THREE.PointLight("#ffcf8a", 6, 9, 1.6); lampLight.position.set(0, 2.4, 0); rscene.add(lampLight);
  function canvasTex(w, h, draw, rx, ry) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 4; return t; }
  // 床（木の板）
  const floorTex = canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = ["#d9a873", "#d3a06a", "#ddb07c", "#cf9b65"][i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = "rgba(90,50,20,.25)"; g.fillRect(0, i * 32 + 31, w, 1); g.fillRect(((i * 97) % 200) + 20, i * 32, 1, 32); }
  }, RW / 2, RH / 2);
  const rfloor = mesh(new THREE.BoxGeometry(RW, 0.2, RH), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }), false);
  rfloor.position.y = -0.1; rscene.add(rfloor);
  // かべ紙
  const wallTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#fbe7cf"; g.fillRect(0, 0, w, h); g.fillStyle = "#f6d8b4"; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 14, h); g.fillStyle = "#f2a6a0"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 32 + 23, j * 32 + 16, 3, 0, 7); g.fill(); } }, 4, 1.2);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
  const WH = 2.6;
  const back = mesh(new THREE.BoxGeometry(RW + 0.4, WH, 0.2), wallMat, false); back.position.set(0, WH / 2, -RH / 2 - 0.1); rscene.add(back);
  for (const sx of [-1, 1]) { const side = mesh(new THREE.BoxGeometry(0.2, WH, RH + 0.4), wallMat, false); side.position.set(sx * (RW / 2 + 0.1), WH / 2, 0); rscene.add(side); }
  const skirtMat = M("#9a6a43");
  const bb = mesh(box, skirtMat, false); bb.scale.set(RW, 0.16, 0.06); bb.position.set(0, 0.08, -RH / 2 + 0.03); rscene.add(bb);
  for (const sx of [-1, 1]) { const b2 = mesh(box, skirtMat, false); b2.scale.set(0.06, 0.16, RH); b2.position.set(sx * (RW / 2 - 0.03), 0.08, 0); rscene.add(b2); }
  // 窓（光っている）と、かべの絵
  const winG = new THREE.Group(); winG.position.set(1.1, 1.45, -RH / 2 + 0.01);
  const wf = mesh(box, M("#ffffff"), false); wf.scale.set(1.3, 1.0, 0.06); winG.add(wf);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8fd3f5"); gr.addColorStop(1, "#d9f2ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.arc(20, 22, 7, 0, 7); g.arc(28, 20, 9, 0, 7); g.arc(37, 23, 6, 0, 7); g.fill(); }) }));
  sky.position.z = 0.04; winG.add(sky);
  const mull = mesh(box, M("#ffffff"), false); mull.scale.set(0.05, 0.9, 0.08); mull.position.z = 0.05; winG.add(mull);
  const mull2 = mull.clone(); mull2.scale.set(1.2, 0.05, 0.08); winG.add(mull2);
  rscene.add(winG);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshStandardMaterial({ map: canvasTex(96, 64, (g, w, h) => { g.fillStyle = "#8a5a33"; g.fillRect(0, 0, w, h); g.fillStyle = "#a8e2f0"; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = "#86cf62"; g.beginPath(); g.ellipse(48, 46, 30, 10, 0, 0, 7); g.fill(); g.fillStyle = "#4f9e53"; g.beginPath(); g.arc(40, 36, 7, 0, 7); g.fill(); }) }));
  pic.position.set(-1.2, 1.6, -RH / 2 + 0.02); rscene.add(pic);
  // 玄関マット
  const mat = mesh(new THREE.BoxGeometry(0.9, 0.03, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(64, 48, (g, w, h) => { g.fillStyle = "#6c9a5a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e9dcae"; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#e9dcae"; g.font = "800 12px sans-serif"; g.textAlign = "center"; g.fillText("EXIT", w / 2, h / 2 + 4); }) }), false);
  mat.position.set(RX(DOOR[0]), 0.015, RZ(DOOR[1])); rscene.add(mat);

  // ---- 模型を小さな絵にする（店や持ち物のアイコン、記念写真に使う）----
  const thumbs = {}, thumbScene = new THREE.Scene(), thumbCam = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
  thumbScene.add(new THREE.HemisphereLight("#ffffff", "#b8a890", 2.2));
  { const l = new THREE.DirectionalLight("#fff4e0", 2.4); l.position.set(2, 4, 5); thumbScene.add(l); }
  function snap(key, make, front) {
    if (thumbs[key]) return thumbs[key];
    const N = 144, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), g = make(), px = new Uint8Array(N * N * 4);
    const b = new THREE.Box3().setFromObject(g), ct = b.getCenter(new THREE.Vector3()), rad = b.getSize(new THREE.Vector3()).length() / 2;
    thumbCam.position.copy(ct).add(new THREE.Vector3(front ? 0 : 0.45, front ? 0.05 : 0.45, 1).normalize().multiplyScalar(rad / Math.sin(13 * Math.PI / 180) * 0.92)); thumbCam.lookAt(ct);
    const al = renderer.getClearAlpha(); thumbScene.add(g);
    renderer.setRenderTarget(rt); renderer.setClearAlpha(0); renderer.clear(); renderer.render(thumbScene, thumbCam);
    renderer.readRenderTargetPixels(rt, 0, 0, N, N, px);
    renderer.setRenderTarget(null); renderer.setClearAlpha(al); thumbScene.remove(g); rt.dispose();
    const cv2 = document.createElement("canvas"); cv2.width = cv2.height = N; const g2 = cv2.getContext("2d"), im = g2.createImageData(N, N);
    // 描いた色は明るさに比例した値（リニア）なので、画面用の色（sRGB）に直す。上下も逆
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, o = (y * N + x) * 4, al2 = px[a + 3] / 255; for (let k = 0; k < 3; k++) im.data[o + k] = 255 * Math.pow(al2 ? Math.min(1, px[a + k] / 255 / al2) : 0, 1 / 2.2); im.data[o + 3] = px[a + 3]; }
    g2.putImageData(im, 0, 0);
    return (thumbs[key] = cv2);
  }
  const thumb = it => snap(it.id, () => furniture(it.id));
  function photoTex(r) {
    const face = snap("face_" + r.id, () => { const f = critter(r); f.position.set(0, 0, 0); return f; }, true);
    return canvasTex(184, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#a8e2f0"); gr.addColorStop(0.7, "#e4f7fb"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#86cf62"; g.fillRect(0, h * 0.78, w, h); g.drawImage(face, 0, 14, 184, 184); });
  }

  // ---- 家具の模型（前 = +Z 方向）----
  const glow = c => M(c, { emissive: c, emissiveIntensity: 0.8 });
  function furniture(id) {
    const it = api.items.find(i => i.id === id) || api.deco.find(i => i.id === id), c = M(it.color), g = new THREE.Group();
    const add = (geo, m, x, y, z, sx, sy, sz) => { const o = mesh(geo, m); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); g.add(o); return o; };
    const wood = M("#8a5a3b"), white = M("#ffffff"), pole = M("#cbc3b4");
    switch (it.shape) {
      case "chair":
        add(box, c, 0, 0.36, 0, 0.5, 0.08, 0.5); add(box, c, 0, 0.7, -0.22, 0.5, 0.6, 0.07);
        for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box, wood, x, 0.16, z, 0.06, 0.34, 0.06); break;
      case "rug":
        add(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 32), c, 0, 0.01, 0).scale.set(1, 1, 0.8);
        add(new THREE.CylinderGeometry(0.28, 0.28, 0.024, 32), white, 0, 0.012, 0).scale.set(1, 1, 0.8); break;
      case "plant":
        add(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14), M("#c97b4a"), 0, 0.15, 0);
        [[0, 0.55, 0, 0.24], [-0.14, 0.45, 0.06, 0.17], [0.15, 0.48, -0.04, 0.18], [0.02, 0.75, 0.02, 0.15]].forEach(([x, y, z, r]) => add(new THREE.IcosahedronGeometry(r, 1), M(it.color, { flatShading: true }), x, y, z)); break;
      case "shelf":
        add(box, c, 0, 0.65, -0.15, 0.85, 1.3, 0.35);
        for (let i = 0; i < 3; i++) { add(box, M("#5a3a24"), 0, 0.28 + i * 0.4, -0.02, 0.75, 0.3, 0.06); ["#e57373", "#5c8fbf", "#f2c94c", "#8ccf6a", "#b99cff"].forEach((bc, j) => add(box, M(bc), -0.3 + j * 0.14, 0.28 + i * 0.4, 0.04, 0.09, 0.26 - (j % 2) * 0.05, 0.16)); } break;
      case "lamp":
        add(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), wood, 0, 0.025, 0); add(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), wood, 0, 0.5, 0);
        add(new THREE.CylinderGeometry(0.13, 0.24, 0.28, 16, 1, true), glow(it.color), 0, 1.05, 0).material.side = THREE.DoubleSide; break;
      case "clock":
        add(box, M("#7a4a2a"), 0, 0.55, -0.1, 0.4, 1.1, 0.3);
        add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), white, 0, 0.85, 0.06).rotation.x = Math.PI / 2;
        add(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), c, 0, 0.85, 0.04).rotation.x = Math.PI / 2;
        add(box, M("#2b2420"), 0, 0.88, 0.09, 0.02, 0.1, 0.01); add(box, M("#2b2420"), 0.03, 0.85, 0.09, 0.08, 0.02, 0.01);
        add(new THREE.SphereGeometry(0.06, 12, 8), M("#e6b422", { metalness: 0.6, roughness: 0.3 }), 0, 0.35, 0.06); break;
      case "cushion":
        add(new THREE.SphereGeometry(0.3, 20, 14), c, 0, 0.16, 0, 1, 0.5, 0.9);
        for (const sx of [-1, 1]) add(new THREE.ConeGeometry(0.08, 0.14, 4), c, sx * 0.17, 0.32, -0.05).rotation.z = -sx * 0.3;
        for (const sx of [-1, 1]) add(new THREE.SphereGeometry(0.025, 8, 6), M("#2b2420"), sx * 0.08, 0.22, 0.25); break;
      case "star": {
        const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 0.1 : 0.24; const px = Math.cos(a) * r, py = -Math.sin(a) * r; i ? sh.lineTo(px, py) : sh.moveTo(px, py); }
        const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
        add(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 16), wood, 0, 0.03, 0); add(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), wood, 0, 0.25, 0);
        add(sg, glow(it.color), 0, 0.68, -0.04); break; }
      case "bowl":
        add(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 16), wood, 0, 0.25, 0);
        const gl = add(new THREE.SphereGeometry(0.22, 20, 16), new THREE.MeshStandardMaterial({ color: "#bfeaff", transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.7, 0); gl.castShadow = false;
        add(new THREE.SphereGeometry(0.06, 10, 8), M("#ff8a3d"), 0.03, 0.68, 0, 1.4, 0.9, 0.8); break;
      case "sofa":
        add(box, c, 0, 0.22, 0.02, 0.95, 0.3, 0.62); add(box, c, 0, 0.55, -0.24, 0.95, 0.5, 0.16);
        for (const sx of [-1, 1]) add(box, c, sx * 0.44, 0.38, 0.02, 0.12, 0.34, 0.62);
        ["#e36f8f", "#f2a65a", "#ffd84d", "#8ccf6a", "#7fb0d6"].forEach((pc, i) => add(box, M(pc), -0.32 + i * 0.16, 0.42, -0.12, 0.14, 0.18, 0.08)); break;
      case "diorama":
        add(box, wood, 0, 0.25, 0, 0.7, 0.5, 0.55);
        add(new THREE.CylinderGeometry(0.28, 0.3, 0.06, 20), M("#6cc6d9"), 0, 0.53, 0);
        add(new THREE.CylinderGeometry(0.18, 0.2, 0.08, 16), M("#f3e0ac"), 0, 0.58, 0);
        add(new THREE.CylinderGeometry(0.14, 0.15, 0.06, 16), M("#86cf62"), 0, 0.64, 0);
        add(new THREE.IcosahedronGeometry(0.06, 0), M("#4f9e53", { flatShading: true }), -0.04, 0.73, 0); add(box, M("#e57373"), 0.06, 0.7, 0.02, 0.06, 0.06, 0.06); break;
      case "pc":
        add(box, wood, 0, 0.36, 0, 0.9, 0.06, 0.5); for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) add(box, wood, x, 0.17, z, 0.05, 0.34, 0.05);
        add(box, M(it.color, { metalness: 0.75, roughness: 0.25 }), 0, 0.68, -0.12, 0.55, 0.38, 0.05);
        add(box, M("#7ff0ff", { emissive: "#4fd8ef", emissiveIntensity: 0.9 }), 0, 0.68, -0.09, 0.48, 0.31, 0.01);
        add(box, M(it.color, { metalness: 0.75, roughness: 0.25 }), 0, 0.42, 0.1, 0.4, 0.02, 0.14); break;
      // ---- 雑貨屋の家具 ----
      case "table":
        add(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 28), c, 0, 0.5, 0); add(new THREE.CylinderGeometry(0.05, 0.05, 0.48, 10), wood, 0, 0.25, 0);
        add(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 20), wood, 0, 0.025, 0);
        add(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 14), white, 0.14, 0.58, 0.08); add(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 20), M("#7fb0d6"), -0.13, 0.54, 0); break;
      case "fridge":
        add(box, c, 0, 0.65, -0.05, 0.62, 1.3, 0.56); add(box, M("#5aa99b"), 0, 0.88, 0.235, 0.6, 0.02, 0.01);
        for (const y of [0.7, 1.05]) add(box, white, -0.22, y, 0.25, 0.04, 0.2, 0.04);
        add(box, M("#ffd84d"), 0.12, 0.62, 0.236, 0.12, 0.12, 0.01); add(box, M("#ff8aa0"), 0.16, 0.45, 0.236, 0.1, 0.1, 0.01); break;
      case "tv":
        add(box, wood, 0, 0.16, -0.1, 0.95, 0.3, 0.42); add(box, c, 0, 0.72, -0.1, 0.95, 0.62, 0.07); add(box, c, 0, 0.36, -0.1, 0.2, 0.12, 0.12);
        add(box, M("#7fd0ff", { emissive: "#4aa8e8", emissiveIntensity: 0.7 }), 0, 0.73, -0.06, 0.86, 0.52, 0.01);
        add(box, M("#86cf62", { emissive: "#5fae4c", emissiveIntensity: 0.6 }), 0, 0.56, -0.052, 0.86, 0.16, 0.01); add(new THREE.SphereGeometry(0.07, 14, 10), M("#fff2a8", { emissive: "#ffe27a", emissiveIntensity: 0.9 }), 0.25, 0.85, -0.052, 1, 1, 0.1); break;
      case "telescope":
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = add(new THREE.CylinderGeometry(0.02, 0.025, 0.75, 6), wood, Math.sin(a) * 0.15, 0.35, Math.cos(a) * 0.15); l.rotation.set(-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); }
        { const tb = add(new THREE.CylinderGeometry(0.11, 0.08, 0.8, 18), c, 0, 0.88, 0.05); tb.rotation.x = 0.95; const rg = add(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 18), M("#e6b422", { metalness: 0.6, roughness: 0.3 }), 0, 1.1, 0.36); rg.rotation.x = 0.95; } break;
      case "arcade":
        add(box, c, 0, 0.6, -0.12, 0.6, 1.2, 0.5); add(box, c, 0, 0.5, 0.18, 0.6, 0.12, 0.3); add(box, M("#ffd84d", { emissive: "#ffb03a", emissiveIntensity: 0.6 }), 0, 1.1, 0.14, 0.56, 0.16, 0.02);
        add(box, M("#1c2230"), 0, 0.82, 0.135, 0.48, 0.34, 0.02); [["#ff6f91", -0.12, 0.86], ["#7ff0ff", 0.05, 0.78], ["#ffd84d", 0.14, 0.9]].forEach(([k, x, y]) => add(box, M(k, { emissive: k, emissiveIntensity: 0.8 }), x, y, 0.15, 0.06, 0.06, 0.01));
        add(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), M("#2b2420"), -0.14, 0.6, 0.22); add(new THREE.SphereGeometry(0.03, 10, 8), M("#e53935"), -0.14, 0.66, 0.22); for (const x of [0.06, 0.16]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), M("#5cb85c"), x, 0.57, 0.22); break;
      case "fireplace":
        add(box, c, 0, 0.45, -0.15, 0.95, 0.9, 0.4); add(box, M("#8a5a3b"), 0, 0.93, -0.12, 1.0, 0.07, 0.5); add(box, M("#2b2420"), 0, 0.32, 0.055, 0.55, 0.5, 0.01);
        for (const x of [-0.1, 0.1]) { const l = add(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 8), wood, x * 0.4, 0.1 + Math.abs(x) * 0.3, 0.1); l.rotation.z = Math.PI / 2 + x; }
        [["#ff7a3d", 0, 0.28, 0.13, 0.32], ["#ffd84d", 0.02, 0.24, 0.08, 0.2], ["#ff7a3d", -0.13, 0.22, 0.07, 0.18]].forEach(([k, x, y, rd, h]) => add(new THREE.ConeGeometry(rd, h, 8), M(k, { emissive: k, emissiveIntensity: 1 }), x, y, 0.1)); break;
      case "piano": {
        const lid = add(box, c, 0.03, 0.78, -0.28, 0.85, 0.5, 0.03); lid.rotation.x = -0.35;
        add(box, c, 0, 0.5, -0.08, 0.92, 0.18, 0.62); add(box, white, 0, 0.51, 0.3, 0.84, 0.04, 0.16); for (let i = 0; i < 9; i++) if (i % 4 !== 3) add(box, M("#1c1a20"), -0.36 + i * 0.09, 0.54, 0.26, 0.04, 0.03, 0.09);
        for (const [x, z] of [[-0.4, 0.25], [0.4, 0.25], [0, -0.3]]) add(new THREE.CylinderGeometry(0.04, 0.03, 0.42, 8), c, x, 0.21, z); break; }
      case "server":
        add(box, c, 0, 0.6, -0.05, 0.6, 1.2, 0.6);
        for (let i = 0; i < 6; i++) { add(box, M("#1d2532"), 0, 0.2 + i * 0.17, 0.26, 0.5, 0.12, 0.01); for (let k = 0; k < 3; k++) { const q = ["#6ff0a0", "#7fd0ff", "#ffd84d"][(i + k) % 3]; add(box, M(q, { emissive: q, emissiveIntensity: 1 }), -0.18 + k * 0.07, 0.2 + i * 0.17, 0.27, 0.03, 0.03, 0.01); } add(box, M("#5a6a80"), 0.12, 0.2 + i * 0.17, 0.27, 0.2, 0.02, 0.01); } break;
      // ---- 住民の記念品 ----
      case "doll": case "statue": {
        const f = critter(it.res); delete f.userData.tile; f.position.set(0, 0, 0);
        if (it.shape === "statue") {
          const gold = M("#e6b422", { metalness: 0.8, roughness: 0.28 }); f.traverse(o => { if (o.isMesh) o.material = gold; });
          add(new THREE.CylinderGeometry(0.26, 0.3, 0.3, 24), M("#f4efe6"), 0, 0.15, 0); f.scale.setScalar(0.75); f.position.y = 0.3;
        } else { add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), M("#fff4e0"), 0, 0.02, 0); f.scale.setScalar(0.72); f.position.y = 0.04; }
        g.add(f); break; }
      case "photo": {
        add(box, wood, 0, 0.24, -0.02, 0.5, 0.48, 0.36);
        const fr = new THREE.Group(); fr.position.set(0, 0.78, 0); fr.rotation.x = -0.12; g.add(fr);
        const b = mesh(box, M("#c49a6c")); b.scale.set(0.56, 0.6, 0.05); fr.add(b);
        const im = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.5), new THREE.MeshBasicMaterial({ map: photoTex(it.res) })); im.position.z = 0.03; fr.add(im); break; }
      // ---- 島のかざり ----
      case "d_pot":
        add(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 16), M("#c97b4a"), 0, 0.13, 0); add(new THREE.SphereGeometry(0.2, 12, 10), M("#5fae4c"), 0, 0.33, 0, 1, 0.7, 1);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.IcosahedronGeometry(0.075, 0), M([it.color, "#ffd84d", "#ffffff"][i % 3], { flatShading: true }), Math.sin(a) * 0.15, 0.45, Math.cos(a) * 0.15); } add(new THREE.IcosahedronGeometry(0.08, 0), c, 0, 0.52, 0); break;
      case "d_sign":
        add(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 8), wood, 0, 0.35, 0); add(box, c, 0, 0.6, 0.04, 0.72, 0.32, 0.05); for (const y of [0.66, 0.56]) add(box, wood, 0, y, 0.07, 0.5 - (0.66 - y) * 1.5, 0.03, 0.01); break;
      case "d_bench":
        for (const z of [-0.12, 0.02, 0.16]) add(box, c, 0, 0.3, z, 0.9, 0.05, 0.12); for (const y of [0.48, 0.62]) add(box, c, 0, y, -0.2, 0.9, 0.1, 0.04);
        for (const x of [-0.36, 0.36]) { add(box, M("#4a4a52"), x, 0.14, 0, 0.05, 0.28, 0.38); add(box, M("#4a4a52"), x, 0.45, -0.23, 0.05, 0.5, 0.04); } break;
      case "d_flag":
        add(new THREE.CylinderGeometry(0.025, 0.03, 1.5, 8), pole, -0.25, 0.75, 0); add(new THREE.SphereGeometry(0.05, 10, 8), M("#e6b422"), -0.25, 1.52, 0);
        add(box, c, 0.05, 1.25, 0, 0.58, 0.38, 0.03); add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 18), pole, 0.05, 1.25, 0).rotation.x = Math.PI / 2; break;
      case "d_lantern":
        add(box, M("#6b6258"), 0, 0.08, 0, 0.34, 0.16, 0.34); add(box, M("#6b6258"), 0, 0.32, 0, 0.1, 0.34, 0.1); add(box, glow(it.color), 0, 0.6, 0, 0.26, 0.24, 0.26);
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(box, M("#4a433b"), x * 0.13, 0.6, z * 0.13, 0.03, 0.26, 0.03); add(new THREE.ConeGeometry(0.27, 0.18, 4), M("#4a433b"), 0, 0.82, 0).rotation.y = Math.PI / 4; break;
      case "d_pinwheel": {
        add(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 8), pole, 0, 0.48, 0); const w = new THREE.Group(); w.position.set(0, 1.0, 0.06); g.add(w); g.userData.spin = w;
        ["#7fb0d6", "#ff8aa0", "#ffd84d", "#8ccf6a"].forEach((k, i) => { const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; const b = mesh(new THREE.ConeGeometry(0.13, 0.36, 3), M(k)); b.scale.z = 0.25; b.position.set(0.06, 0.2, 0); p.add(b); w.add(p); });
        const o = mesh(new THREE.SphereGeometry(0.05, 10, 8), M("#e53935")); o.position.z = 0.04; w.add(o); break; }
      case "d_snowman":
        add(new THREE.SphereGeometry(0.28, 18, 14), c, 0, 0.24, 0); add(new THREE.SphereGeometry(0.2, 18, 14), c, 0, 0.62, 0); for (const x of [-0.07, 0.07]) add(new THREE.SphereGeometry(0.025, 8, 6), M("#2b2420"), x, 0.67, 0.18);
        add(new THREE.ConeGeometry(0.03, 0.14, 8), M("#ff8a3d"), 0, 0.61, 0.24).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 14), M("#e05a4a"), 0, 0.87, 0); add(new THREE.TorusGeometry(0.17, 0.045, 8, 20), M("#5c8fbf"), 0, 0.45, 0).rotation.x = Math.PI / 2; break;
      case "d_balloon":
        add(box, wood, 0, 0.05, 0, 0.2, 0.1, 0.2); [["#e5484d", -0.2, 1.1], ["#3fae5a", 0.2, 1.05], ["#3f78e0", 0, 1.32]].forEach(([k, x, y]) => { add(new THREE.SphereGeometry(0.17, 16, 14), M(k, { roughness: 0.35 }), x, y, 0, 1, 1.18, 1); const l = add(new THREE.CylinderGeometry(0.006, 0.006, y - 0.25, 4), pole, x / 2, (y - 0.1) / 2, 0); l.rotation.z = -Math.atan2(x, y - 0.2); }); break;
      case "d_parasol":
        add(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), pole, 0, 0.7, 0); add(new THREE.ConeGeometry(0.56, 0.3, 8), c, 0, 1.38, 0); add(new THREE.SphereGeometry(0.04, 10, 8), white, 0, 1.55, 0);
        add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 22), pole, 0, 0.45, 0); for (const x of [-0.36, 0.36]) add(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 14), M("#c48a56"), x, 0.12, 0.05); break;
      case "d_fish":
        add(box, M("#c9c4b8"), 0, 0.16, 0, 0.6, 0.32, 0.4); { const f = add(new THREE.SphereGeometry(0.24, 18, 14), c, 0.03, 0.62, 0, 1.35, 0.9, 0.55); f.rotation.z = 0.35; const tl = add(new THREE.ConeGeometry(0.17, 0.24, 4), c, -0.33, 0.48, 0, 1, 1, 0.4); tl.rotation.z = -1.2; }
        for (const z of [-1, 1]) add(new THREE.SphereGeometry(0.03, 8, 6), M("#2b2420"), 0.2, 0.73, z * 0.11); break;
      case "d_beacon": {
        const stone = M("#8d93a6"); add(new THREE.CylinderGeometry(0.4, 0.44, 0.14, 24), stone, 0, 0.07, 0);
        add(new THREE.CylinderGeometry(0.17, 0.25, 0.9, 20), white, 0, 0.59, 0); for (const y of [0.36, 0.76]) { const r = 0.25 - (y - 0.14) * 0.089; add(new THREE.CylinderGeometry(r, r + 0.014, 0.16, 20), M("#e05a4a"), 0, y, 0); }
        add(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 20), stone, 0, 1.06, 0); add(new THREE.SphereGeometry(0.15, 16, 12), glow(it.color), 0, 1.2, 0); add(new THREE.ConeGeometry(0.2, 0.18, 20), M("#5c8fbf"), 0, 1.4, 0);
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; add(new THREE.SphereGeometry(0.07, 12, 10), glow(["#7fd0ff", "#ff9ab0", "#9be07a", "#ffe28a"][i]), Math.sin(a) * 0.34, 0.2, Math.cos(a) * 0.34); } break; }
      case "d_antenna":
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, l = add(new THREE.CylinderGeometry(0.02, 0.03, 1.5, 6), i % 2 ? c : pole, Math.sin(a) * 0.16, 0.75, Math.cos(a) * 0.16); l.rotation.set(-Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17); }
        for (const [y, w] of [[0.4, 0.36], [0.8, 0.26], [1.2, 0.16]]) add(box, c, 0, y, 0, w, 0.03, w); { const d = add(new THREE.SphereGeometry(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 3), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, side: THREE.DoubleSide }), 0, 1.0, 0.34); d.rotation.x = -Math.PI / 2 - 0.4; }
        add(new THREE.SphereGeometry(0.06, 12, 10), glow("#ff4a3d"), 0, 1.55, 0); break;
    }
    return g;
  }
  // 最初から置いてある家具
  const fixedG = new THREE.Group(); rscene.add(fixedG);
  FIXED.forEach(f => {
    const g = new THREE.Group(); g.position.set(RX(f.x + (f.w - 1) / 2), 0, RZ(f.y)); g.userData.tile = [f.x, f.y];
    const add = (geo, m, x, y, z, sx, sy, sz) => { const o = mesh(geo, m); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); g.add(o); return o; };
    if (f.id === "closet") { add(box, M("#b07a4a"), 0, 0.85, -0.1, 0.9, 1.7, 0.6); for (const sx of [-1, 1]) { add(box, M("#c48a56"), sx * 0.21, 0.85, 0.21, 0.4, 1.5, 0.03); add(new THREE.SphereGeometry(0.03, 8, 6), M("#ffd84d", { metalness: 0.6, roughness: 0.3 }), sx * 0.05, 0.9, 0.24); } }
    if (f.id === "desk") { add(box, M("#c48a56"), 0, 0.5, -0.1, 0.9, 0.06, 0.55); for (const [x, z] of [[-0.4, -0.33], [0.4, -0.33], [-0.4, 0.13], [0.4, 0.13]]) add(box, M("#9a6a43"), x, 0.25, z, 0.05, 0.5, 0.05); add(box, M("#5c8fbf"), -0.1, 0.55, -0.05, 0.3, 0.03, 0.22); add(box, M("#ffffff"), -0.1, 0.57, -0.05, 0.27, 0.01, 0.2); add(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 10), M("#ff8a65"), 0.28, 0.58, -0.15); }
    if (f.id === "bed") { add(box, M("#c48a56"), 0, 0.2, -0.05, 1.8, 0.3, 0.85); add(box, M("#c48a56"), 0.88, 0.45, -0.05, 0.1, 0.8, 0.9); add(box, M("#ffffff"), 0, 0.4, -0.05, 1.7, 0.12, 0.8); add(box, M("#ff8a65"), -0.25, 0.48, -0.05, 1.15, 0.08, 0.82); add(new THREE.CapsuleGeometry(0.12, 0.3, 4, 10), M("#ffffff"), 0.6, 0.53, -0.05).rotation.x = Math.PI / 2; }
    fixedG.add(g);
  });
  // 置いた家具を並べ直す（選ばれている家具は少し浮かせる）
  const furnG = new THREE.Group(); rscene.add(furnG);
  let selG = null;
  function refreshRoom(list, selIdx) {
    while (furnG.children.length) furnG.remove(furnG.children[0]);
    selG = null;
    list.forEach((p, i) => {
      const g = furniture(p.id); g.position.set(RX(p.x), 0, RZ(p.y)); g.rotation.y = -(p.r || 0) * Math.PI / 2; g.userData.tile = [p.x, p.y];
      if (i === selIdx) { selG = g; const rr = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 32), new THREE.MeshBasicMaterial({ color: "#ffd84d", transparent: true, depthWrite: false })); rr.rotation.x = -Math.PI / 2; rr.position.y = 0.02; g.add(rr); }
      furnG.add(g);
    });
  }
  // 島のかざりを並べ直す（選ばれているかざりには印をつける）
  const decoG = new THREE.Group(); scene.add(decoG);
  function refreshDeco(list, selIdx) {
    while (decoG.children.length) decoG.remove(decoG.children[0]);
    list.forEach((p, i) => {
      const g = furniture(p.id); g.position.set(WX(p.x), tileH(p.x, p.y), WZ(p.y)); g.userData.tile = [p.x, p.y];
      if (i === selIdx) { const rr = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 32), new THREE.MeshBasicMaterial({ color: "#ffd84d", transparent: true, depthWrite: false })); rr.rotation.x = -Math.PI / 2; rr.position.y = 0.03; g.add(rr); }
      decoG.add(g);
    });
  }
  // 床のマス目（もようがえ中だけ表示）
  const gridLines = new THREE.GridHelper(RW, RW, "#ffffff", "#ffffff"); gridLines.scale.z = RH / RW; gridLines.position.y = 0.01;
  gridLines.material.transparent = true; gridLines.material.opacity = 0.55; rscene.add(gridLines);

  let world = "island";
  function setWorld(w) {
    world = w;
    const sc = w === "room" ? rscene : scene;
    sc.add(player); sc.add(ring); sc.add(destMark);
    camera.position.set(0, 7, 8); camSnap = true;
  }
  let camSnap = false;

  // ---------- 毎フレームの更新 ----------
  let t = 0, py = 0, pRot = 0, walk = 0, frameN = 0;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  const angOf = dir => ({ down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[dir]);
  const turn = (cur, to, k) => { let d = to - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return cur + d * k; };
  let aspect = 1;

  // ---------- エンディングの場面 ----------
  // [映すマスx, マスy, 見る高さ, カメラの高さ, カメラまでの距離, 夕やみの濃さ（0〜1）]
  const CINE = { cable: [36, 30, 1, 5, 8, 0.7], run: [36, 30, 0.8, 5.5, 9, 0.85], light: [36, 2, 1.3, 3.6, 8.5, 0.9], sea: [36, -7, 0.6, 5.4, 17, 0.9], wide: [36, 11, 0, 21, 25, 0.35] };
  let cine = null, cineLit = false, cineT = 0, dark = 0;
  const NIGHT = new THREE.Color("#26335e"), focus = new THREE.Vector3();
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,248,214,1)"); gr.addColorStop(0.16, "rgba(255,222,110,.85)"); gr.addColorStop(0.45, "rgba(255,196,70,.3)"); gr.addColorStop(1, "rgba(255,180,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
  const glowAt = (x, y, z, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false, toneMapped: false })); o.position.set(x, y, z); o.scale.setScalar(s); o.visible = false; scene.add(o); return o; };
  const lampHalo = bulbs.map(b => { const o = glowAt(0, 1.62, 0, 1.5); b.parent.add(o); return o; });   // 街灯の光（bulb と同じ順番）
  const LH = P_.lighthouse.tiles[0];
  const spark = glowAt(0, 0.7, 0, 2.2), lampGlow = glowAt(WX(LH[0]), 2.65, WZ(LH[1]) + 0.3, 4.5);
  // 海のむこうの島々の灯り（1つずつともる）
  const farLights = Array.from({ length: 11 }, (_, i) => glowAt(WX(LH[0]) - 15 + i * 3 + (i * 7 % 5) * 0.3, 0.1 + (i * 3 % 4) * 0.18, WZ(-17) - (i * 5 % 3), 1.5 + (i % 3) * 0.5));
  [spark, ...farLights].forEach(o => { o.material.depthTest = false; });   // 地面や水平線で欠けないように
  function setCine(c) {
    if (c === cine) return;
    if (!cine && c) cineLit = false;
    if (!c) { camSnap = true; [spark, lampGlow, ...farLights].forEach(o => { o.visible = false; }); }
    if (c && (c === "sea" || c === "wide")) cineLit = true;
    cine = c; cineT = 0;
  }
  // 空の色と明るさを、昼と夕やみの間でなめらかに変える
  function dusk(dt) {
    const to = cine ? CINE[cine][5] : 0;
    if (Math.abs(dark - to) < 0.002) { if (dark === to) return; dark = to; } else dark += (to - dark) * Math.min(1, dt * 1.5);
    scene.background.copy(SKY).lerp(NIGHT, dark); scene.fog.color.copy(scene.background);
    scene.fog.near = cine ? 40 : 22; scene.fog.far = cine ? 110 : 46;
    hemi.intensity = 1.15 - dark * 0.55; sun.intensity = 2 - dark * 1.5;
  }
  function cineFrame(dt, far) {
    cineT += dt;
    const c = CINE[cine], k = cine === "run" ? Math.min(1, cineT / 4) : 1, e = k * k * (3 - 2 * k);
    // run：光がケーブルから灯台まで、島をまっすぐ走る
    const ty = cine === "run" ? c[1] + (LH[1] - c[1]) * e : c[1];
    const X = WX(c[0]), Z = WZ(ty), wide = cine === "wide" ? (aspect < 0.9 ? 1.7 : 1) : aspect < 0.9 ? 1.25 : 1;
    camPos.set(X, c[3] * wide, Z + c[4] * wide); focus.set(X, c[2], Z);
    const r = Math.min(1, dt * (cine === "run" ? 3.5 : 1.7));
    camera.position.lerp(camPos, r); camLook.lerp(focus, r); camera.lookAt(camLook);
    if (cine === "light" && !cineLit && camera.position.distanceTo(camPos) < 1.5 && cineT > 0.9) { cineLit = true; api.onLit(); }
    spark.visible = cine === "run"; spark.position.set(X, 0.7, Z); spark.scale.setScalar(2.2 + Math.sin(t * 20) * 0.3);
    lampGlow.visible = cineLit; lampGlow.scale.setScalar(4.5 + Math.sin(t * 2) * 0.4);
    farLights.forEach((l, i) => { l.visible = cine === "wide" || (cine === "sea" && cineT > 1 + i * 0.28); });
    sun.position.set(camLook.x + 7, 14, camLook.z + 5); sun.target.position.set(camLook.x, 0, camLook.z);
    renderer.render(scene, camera);
  }

  function frame(dt) {
    t += dt; frameN++;
    // プレイヤー
    const inRoom = world === "room", TX = inRoom ? RX : WX, TZ = inRoom ? RZ : WZ, TH = inRoom ? () => 0 : tileH;
    const x = TX(P.fx), z = TZ(P.fy);
    py += (TH(Math.round(P.fx), Math.round(P.fy)) - py) * Math.min(1, dt * 12);
    player.position.set(x, py, z);
    pRot = turn(pRot, angOf(P.dir), Math.min(1, dt * 14)); player.rotation.y = pRot;
    const u = player.userData;
    if (P.moving) walk += dt * 13; else walk *= 0.8;
    const sw = Math.sin(walk) * (P.moving ? 0.7 : 0);
    u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw; u.arms[0].rotation.x = -sw; u.arms[1].rotation.x = sw;
    u.body.position.y = P.moving ? Math.abs(Math.sin(walk)) * 0.05 : Math.sin(t * 2) * 0.008;
    // 住民（近くに来たらこちらを向く）
    if (!inRoom) npcs.forEach((n, i) => {
      const dx = x - n.g.position.x, dz = z - n.g.position.z, near = Math.hypot(dx, dz) < 1.8;
      const r = n.r, go = r.from;   // 散歩中は、歩く向きを向いて、はずむ
      n.g.position.set(WX(r.fx), 0, WZ(r.fy)); n.g.userData.tile = [r.x, r.y];
      n.rot = turn(n.rot, go ? Math.atan2(r.x - go[0], r.y - go[1]) : near ? Math.atan2(dx, dz) : Math.sin(t * 0.4 + i) * 0.6, Math.min(1, dt * 6)); n.g.rotation.y = n.rot;
      n.g.userData.body.position.y = go ? Math.abs(Math.sin(t * 10)) * 0.09 : Math.abs(Math.sin(t * 2.2 + i)) * 0.03;
      n.g.userData.head.rotation.z = Math.sin(t * 1.3 + i) * 0.06;
      const here = api.present(n.r.id); n.g.visible = here;
      const mk = here && !cine ? api.markOf(n.r.id) : null; n.bubble.visible = !!mk; if (mk) n.bubble.material.map = bTex[mk];
      n.bubble.position.set(n.g.position.x, 1.45 + Math.sin(t * 4) * 0.06, n.g.position.z);
    });
    facMarks.forEach(({ p, s }) => { s.visible = !inRoom && !cine && api.facNew(p.id); s.position.set(TX(p.tiles[0][0]), (p.id === "lamps" ? 2.1 : 1.5) + Math.sin(t * 4) * 0.06, TZ(p.tiles[0][1])); });
    // 向いている所の印
    const [fx2, fy2] = api.facing();
    ring.visible = !cine && !api.uiBusy() && !!api.interactable(fx2, fy2);
    if (ring.visible) { ring.position.set(TX(fx2), Math.max(TH(fx2, fy2), -0.5) + 0.03, TZ(fy2)); ring.scale.setScalar(1 + Math.sin(t * 5) * 0.08); }
    const dst = api.getDest();
    destMark.visible = !!dst;
    if (dst) { destMark.position.set(TX(dst[0]), TH(dst[0], dst[1]) + 0.04, TZ(dst[1])); destMark.scale.setScalar(1 + Math.sin(t * 6) * 0.12); }
    if (inRoom) {
      gridLines.visible = api.isLayout();
      if (selG) selG.position.y = 0.12 + Math.sin(t * 5) * 0.05;
      // ふだんは斜め前から、もようがえ中は真上に近い角度で部屋全体を見る（下の家具バーに隠れないよう少し上にずらす）
      const far2 = aspect < 0.9 ? 1.55 : 1, lay = api.isLayout();
      const lx = lay ? 0 : x * 0.3, lookZ = lay ? 1.15 : -0.2;
      camPos.set(lx, (lay ? 11.5 : 7.6) * far2, (lay ? 6.2 : 7.4) * far2 + (lay ? 1.2 : 0));
      if (camSnap) { camera.position.copy(camPos); camLook.set(lx, 0, lookZ); camSnap = false; }
      camera.position.lerp(camPos, Math.min(1, dt * 4));
      camLook.lerp(new THREE.Vector3(lx, 0, lookZ), Math.min(1, dt * 6)); camera.lookAt(camLook);
      renderer.render(rscene, camera);
      return;
    }
    // 海と泡
    for (let i = 0; i < wpos.count; i++) { const wx = wpos.getX(i), wz = wpos.getZ(i); wpos.setY(i, -0.55 + Math.sin(wx * 0.9 + t * 1.6) * 0.025 + Math.cos(wz * 0.8 + t * 1.2) * 0.025); }
    wpos.needsUpdate = true; if (frameN % 3 === 0) wg.computeVertexNormals();
    foamMat.opacity = 0.28 + Math.sin(t * 1.4) * 0.12;
    foams.forEach((f, i) => f.scale.set(isl[i].rx + Math.sin(t * 1.4) * 0.08, isl[i].ry + Math.sin(t * 1.4) * 0.06, 1));
    spinners.forEach(([o, sp]) => { o.rotation.z += dt * sp; });
    clearG.visible = cine ? cine !== "cable" : api.cleared();
    if (clearG.visible && clearG.userData.halo) clearG.userData.halo.scale.setScalar(1 + Math.sin(t * 2) * 0.2);
    // 島づくりの施設（完成したものだけ表示）
    decoG.children.forEach(g => { if (g.userData.spin) g.userData.spin.rotation.z = -t * 1.6; });
    projG.forEach(g => { g.visible = api.built(g.userData.pid); });
    if (fountainWater.parent.parent.visible) { fountainWater.position.y = 0.62 + Math.sin(t * 6) * 0.03; fountainWater.rotation.y = t; }
    const lit = cine ? cineLit : api.cleared();
    beam.visible = lit; lightLamp.material = lit ? lampOn : lampOff;
    if (lit) beam.rotation.y = t * 0.8;
    // 釣り
    const on = fish.state !== "off";
    bobber.visible = fline.visible = rod.visible = on; ripple.visible = on && fish.state !== "cast"; bite.visible = api.biting(); shadeFish.visible = on && fish.state !== "cast";
    if (on) {
      const fwd = DIRS[P.dir];
      const tip = new THREE.Vector3(x + fwd[0] * 0.55, py + 0.95, z + fwd[1] * 0.55);
      rod.position.set(x + fwd[0] * 0.3, py + 0.6, z + fwd[1] * 0.3); rod.rotation.set(fwd[1] * 0.9, 0, -fwd[0] * 0.9);
      const bx = WX(fish.x), bz = WZ(fish.y);
      const k = fish.state === "cast" ? Math.min(1, fish.t / 0.5) : 1;
      const dip = bite.visible ? -0.08 - Math.abs(Math.sin(t * 30)) * 0.04 : fish.state === "pull" ? -0.06 + Math.sin(t * 25) * 0.05 : api.nibbling() ? -0.07 : Math.sin(t * 3) * 0.02;
      bobber.position.set(tip.x + (bx - tip.x) * k, tip.y + (-0.5 - tip.y) * k + Math.sin(k * Math.PI) * 0.8 + dip, tip.z + (bz - tip.z) * k);
      lineGeo.setFromPoints([tip, bobber.position.clone()]);
      const rk = (t * 0.8) % 1; ripple.position.set(bx, -0.5, bz); ripple.scale.setScalar(1 + rk * 2.5); ripple.material.opacity = 0.6 * (1 - rk);
      bite.position.set(bx, 0.3, bz);
      if (shadeFish.visible) {   // 影は、横からゆっくり浮きに近づいてくる
        const near = fish.state === "wait" ? 1 - Math.min(1, fish.t / fish.wait) : 0, z = 0.35 + fish.term.rarity * 0.25, shake = fish.state === "pull" ? Math.sin(t * 14) * 0.15 : Math.sin(t * 2) * 0.05;
        shadeFish.position.set(bx + near * 0.9 + shake, -0.49, bz + 0.12 + near * 0.2); shadeFish.scale.set(z, z * 0.42, 1);
      }
    }
    // ちょうちょ
    flies.forEach(f => { const d = f.userData; const a = t * 0.35 + d.ph; f.position.set(d.cx + Math.sin(a) * 3, 0.7 + Math.sin(t * 2 + d.ph) * 0.2, d.cz + Math.sin(a * 1.7) * 2); f.rotation.y = a + Math.PI / 2; const fl2 = Math.sin(t * 18 + d.ph) * 1.1; d.wings[0].rotation.y = fl2; d.wings[1].rotation.y = -fl2; });
    // カメラ（斜め上から追いかける。縦長の画面では少し引く）
    const far = aspect < 0.9 ? 1.45 : 1;
    dusk(dt);
    if (cine) return cineFrame(dt, far);
    camPos.set(x, py + 9.6 * far, z + 10 * far);
    if (camSnap) { camera.position.copy(camPos); camLook.set(x, py + 0.3, z - 0.2); camSnap = false; }
    camera.position.lerp(camPos, Math.min(1, dt * 4));
    camLook.lerp(new THREE.Vector3(x, py + 0.3, z - 0.2), Math.min(1, dt * 6));
    camera.lookAt(camLook);
    sun.position.set(x + 7, 14, z + 5); sun.target.position.set(x, 0, z);
    renderer.render(scene, camera);
  }
  function resize(w, h) {
    renderer.setSize(w, h, false); canvas.style.height = h + "px"; aspect = w / h;
    camera.aspect = aspect; camera.fov = aspect < 0.9 ? 40 : 34; camera.updateProjectionMatrix();
  }
  // 最初のカメラ位置をそろえる
  camera.position.set(WX(P.fx), 8, WZ(P.fy) + 8.6); camLook.set(WX(P.fx), 0, WZ(P.fy));
  // クリック（タップ）した画面上の点 → マス
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.5), hp = new THREE.Vector3();
  const toTile = v => [Math.round(v.x + MW / 2 - 0.5), Math.round(v.z + MH / 2 - 0.5)];
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (world === "room") {
      for (const h of ray.intersectObjects([furnG, fixedG], true)) { let o = h.object; while (o && !o.userData.tile) o = o.parent; if (o) return o.userData.tile; }
      const fp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      return ray.ray.intersectPlane(fp, hp) ? [Math.round(hp.x + RW / 2 - 0.5), Math.round(hp.z + RH / 2 - 0.5)] : null;
    }
    const hits = ray.intersectObjects(scene.children, true);
    for (const h of hits) {
      if (h.object === sea || h.object === bed) return toTile(h.point);
      if (h.object.userData.tiles && h.instanceId != null) return h.object.userData.tiles[h.instanceId];
      let o = h.object; while (o && !o.userData.tile) o = o.parent;
      if (o && o !== player && o.visible) return o.userData.tile;
    }
    return ray.ray.intersectPlane(hitPlane, hp) ? toTile(hp) : null;
  }
  // 施設の遊びの結果を見た目に出す（花だんの育ち方と色、街灯の光り方）
  function refreshFac(f) {
    const cs = ["#ff6f91", "#ffd84d", "#ffffff", "#b99cff", "#ff9e5e"];
    flowerMs.forEach(o => { o.m.scale.setScalar([0.55, 0.8, 0.9, 1.1][f.bloom]); o.m.material = M(f.bloom < 2 ? "#6fbf5a" : cs[(o.c + f.cycle) % 5], { flatShading: true }); });
    bulbs.forEach((b, i) => { const on = !!(f.lamps & [8, 4, 2, 1][i]); b.material = on ? bulbOn : bulbOff; lampHalo[i].visible = on; });
  }
  return { frame, resize, canvas, pick, setCine, refreshFac, setLook, setWorld, refreshRoom, refreshDeco, thumb };
};
