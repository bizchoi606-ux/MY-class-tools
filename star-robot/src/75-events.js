/* ============ 스테이지마다 하나뿐인 특별 장면 ============ */
/* 높이 지도: 0 구덩이, 1 땅, 2·3 한두 칸 높은 땅, ^ 가시 */
function terrain(ev, spec, over) {
  const w = spec.length, g = Array.from({ length: ROWS }, () => Array(w).fill("."));
  [...spec].forEach((c, i) => {
    if (c === "0") { if (spec[i - 1] !== "0") { let n = 0; while (spec[i + n] === "0") n++; g[8][i + (n >> 1)] = "*"; } return; }
    if (c === "^") { g[12][i] = "^"; g[13][i] = "#"; return; }
    for (let y = 13 - +c; y < ROWS; y++) g[y][i] = "#";
  });
  for (const [y, x, s] of over || []) [...s].forEach((c, k) => { if (c !== " ") g[y][x + k] = c; });
  const r = {}; g.forEach((q, y) => { r[y] = q.join(""); }); return { w, r, ev };
}
SEG.evClimb = Object.assign(floor(18, {}), { ev: "climb" });
SEG.evSnow = terrain("snow", "1111111111110001111122221111000111^^1111122233311110001111^^11112211110001111111111111", [[11, 24, "e"], [9, 40, "**"], [11, 64, "h"]]);
SEG.evTrain = Object.assign(floor(18, {}), { ev: "train" });
SEG.evFly = terrain("fly", "11111" + "0".repeat(56) + "11111", [[4, 9, "**"], [8, 24, "m"], [5, 29, "***"], [6, 44, "f"], [9, 39, "***"], [4, 55, "**"]]);
[[14, 0, 3, 10], [22, 0, 5, 12], [34, 0, 2, 9], [46, 0, 5, 12]].forEach(([x, , a, b]) => { for (let y = 0; y < ROWS; y++) if (y < a || y >= b) for (const k of [0, 1]) { const q = [...SEG.evFly.r[y]]; q[x + k] = "#"; SEG.evFly.r[y] = q.join(""); } });
SEG.evFish = terrain("fish", "111111111111122222333311111000111122221111000011113333112221111000111112222111111111111", [[7, 33, "m"], [6, 53, "m"], [9, 19, "**"], [11, 60, "h"]]);
SEG.evWorm = terrain("worm", "11111" + "0".repeat(54) + "11111", [[5, 18, "f"], [6, 28, "***"], [5, 40, "f"], [6, 47, "***"]]);
{ let s = "1111111111111111"; const over = []; [3, 3, 4, 3, 4, 4, 3, 4].forEach((n, i) => { s += "0".repeat(n); const at = s.length + 6 + i % 2; s += "1".repeat(13 + i % 3); if (i % 2 === 0 || i > 4) over.push([11, at, "R"]); else over.push([8, at, "**"]); }); SEG.evCart = terrain("cart", s + "111111111", over); }
SEG.evLamp = terrain("lamp", "111111111112222111000111333111122211100011112222333311110001111111111", [[11, 21, "e"], [11, 47, "h"], [6, 32, "**"]]);
SEG.evDark = terrain("dark", "1111111111110001111222111100011^^1111223322111100011112211110001^^11110001111222111111111111", [[11, 26, "e"], [9, 41, "***"], [11, 74, "h"]]);
const EVS = { fire: "evClimb", ice: "evSnow", bolt: "evTrain", wind: "evFly", water: "evFish", leaf: "evWorm", rock: "evCart", shadow: "evLamp", final: "evDark" };
for (const d of ALL) { const i = d.segs.lastIndexOf("check"); d.segs.splice(i + 1, 0, EVS[d.id], "check"); }
const EVT = {
  climb: ["용암이 차오른다! 위로, 위로!", "용암 탈출 성공!"], snow: ["눈사태다! 뒤돌아보지 말고 달려!", "눈사태를 따돌렸다!"], train: ["달리는 기차 위! 뛰고, 미끄러지고!", "종점 도착!"],
  fly: ["상승 기류! 점프를 꾹 누르면 떠올라요", "하늘 날기 성공!"], fish: ["뒤에 거대 물고기가! 헤엄쳐!", "물고기를 따돌렸다!"], worm: ["애벌레 등에 타요! 덩굴은 미끄러져 피하기", "고마워, 애벌레야!"],
  cart: ["광산 수레 출발! 뛰거나 쏘세요!", "수레 타기 성공!"], lamp: ["등불 곁에서 멀어지지 마세요", "어둠을 빠져나왔다!"], dark: ["어둠이 삼키러 온다! 달려!", "어둠을 벗어났다!"],
};

let zones = [], bgShift = 0;
const zoneOn = () => zones.find(z => z.on);
function setZones(list, cpx) { bgShift = 0; zones = list.map(z => ({ kind: z.kind, x0: z.tx * TILE, x1: (z.tx + z.w) * TILE, tx: z.tx, w: z.w, on: false, done: cpx > z.tx * TILE, t: 0, obs: z.obs || [], L: z.tx * TILE + TILE })); }
const zoneTiles = (z, c) => { for (let x = z.tx; x < z.tx + z.w; x++) map[12][x] = map[13][x] = c; };
const mv = (x, y, w, o) => { const m = Object.assign({ x, y, w, h: 8, dir: 1, dx: 0, dy: 0, fix: true }, o); movers.push(m); return m; };
function startZone(z) {
  const p = player; z.on = true; z.t = 0; say(EVT[z.kind][0], "#ffd34d"); toast.t = 170; Music.play(z.kind === "lamp" || z.kind === "fly" || z.kind === "worm" ? curDef.theme : "chase"); if (z.kind !== "fly" && z.kind !== "lamp" && z.kind !== "worm") { sfx.rumble(); shake = 14; }
  if (["snow", "fish", "dark"].includes(z.kind)) { z.cx = z.x0 - 130; z.cy = p.y; z.bite = 0; }
  if (z.kind === "climb") {
    zoneTiles(z, "."); for (let i = 0; i < 9; i++) burst(z.L + i * 30, 196, stage.th.blk[0], 5, 2.6, { chunk: true, size: 3 }); sfx.boom();
    z.lava = 236; z.n = 0; z.plats = [mv(clamp(p.x - 30, z.L + 6, z.L + 178), 192, 72)]; z.lastX = z.plats[0].x; z.top = 192;
  }
  if (z.kind === "worm") { z.wx = z.x0 + 72; z.body = [...Array(7)].map((_, i) => mv(z.wx + i * 19, 176, 21, { worm: i, h: 12 })); }
  if (z.kind === "lamp") { z.lx = p.x + 30; z.ly = p.y - 20; z.dk = 0; }
}
function endZone(z) {
  z.on = false; z.done = true; const p = player; p.float = p.cart = false; if (z.plats || z.body) movers = movers.filter(m => !m.fix); if (z.kind === "climb") zoneTiles(z, "#"); z.obs = []; z.fade = 60;
  say(EVT[z.kind][1], "#8aff9a"); sfx.check(); Music.play(curDef.theme); for (let i = 0; i < 6; i++) burst(p.x + 6, p.y + 4, ["#ffd34d", "#8ff0ff", "#ff8ad8"][i % 3], 6, 3);
  save.zone[z.kind] = 1; if (Object.keys(save.zone).length >= 9) ach("zones");
}
/* 떨어졌을 때 그 장면에 맞는 자리로 */
function zoneRespawn(p) {
  const z = zoneOn(); if (!z) return; const put = (x, y) => { p.x = x; p.y = y; p.safe = { x, y: Math.min(y, 171) }; p.mover = null; p.carry = 0; };
  if (z.kind === "climb") { const m = z.plats.filter(q => q.y > 46).sort((a, b) => Math.abs(a.y - 120) - Math.abs(b.y - 120))[0]; if (m) put(clamp(m.x + m.w / 2 - 6, z.L, z.L + 244), m.y - 21); }
  else if (z.kind === "fly") { let tx = Math.floor((p.fx === undefined ? p.x : p.fx) / TILE); while ([3, 4, 5, 6, 7].some(y => solidAt(tx, y) || solidAt(tx + 1, y))) tx--; p.x = tx * TILE; p.y = 74; p.vy = -1.5; p.float = true; }
  else if (z.kind === "worm") { const m = z.body[3]; put(m.x + 4, m.y - 22); }
  else if (z.kind === "cart") { let tx = Math.floor(p.fx / TILE); while (![0, 1, 2, 3, 4, 5].every(k => map[12][tx + k] === "#")) tx++; put(tx * TILE, 171); z.obs = z.obs.filter(o => o.x < p.x - 10 || o.x > p.x + 60); }
  else if (z.cx !== undefined || z.kind === "lamp") { // 구덩이 건너편 평평한 땅으로
    const top = x => { for (let y = 5; y < ROWS; y++) if (tileAt(x, y) === "#") return tileAt(x, y - 1) === "^" ? 99 : y; return 99; }; let tx = Math.floor(p.fx / TILE);
    while (tx < stage.W - 6 && !(top(tx) < 13 && [1, 2, 3].every(k => top(tx + k) === top(tx)))) tx++; put(tx * TILE + 4, top(tx) * TILE - 21);
    if (z.cx !== undefined) z.cx = Math.min(z.cx, p.x - 170); else { z.lx = p.x + 10; z.dk = 0; }
  }
}
function updateZones() {
  const p = player, cx = p.x + p.w / 2;
  for (const z of zones) {
    if (z.fade > 0) z.fade--;
    if (!z.on) { if (!z.done && p.x > z.x0 + (z.kind === "climb" || z.kind === "train" ? 90 : 36) && p.x < z.x1 && (z.kind !== "climb" || p.onGround)) startZone(z); continue; }
    z.t++; const t = z.t;
    if (z.kind === "climb" || z.kind === "train") { if (p.x < z.L) { p.x = z.L; } if (p.x > z.L + 244) p.x = z.L + 244; }
    switch (z.kind) {
      case "climb": {
        z.lava += ((z.end && z.end.y > 150 ? 250 : 204) - z.lava) * 0.02;
        let v = t < 80 ? 0 : z.end && z.end.y >= 192 ? 0 : Math.min(0.62, 0.36 + t * 0.00016); if (v && p.y < 44) v += (44 - p.y) * 0.03;
        if (z.end && z.end.y + v > 192) v = 192 - z.end.y;
        for (const m of z.plats) { m.dy = v; m.y += v; if (p.mover === m) p.y += v; } for (const k of pickups) if (k.zone) k.y += v; z.top += v; z.scroll = (z.scroll || 0) + v;
        while (z.top > -30 && !z.end) {
          z.top -= z.n < 3 ? 32 : 36; z.n++;
          if (z.n > 21) { z.end = mv(z.L - 2, z.top, 262, { full: true }); z.plats.push(z.end); break; }
          const d = (z.n % 2 ? 1 : -1) * rnd(44, 78), nx = z.lastX + d; z.lastX = nx < z.L + 6 || nx > z.L + 196 ? z.lastX - d : nx; z.lastX = clamp(z.lastX, z.L + 6, z.L + 196);
          z.plats.push(mv(z.lastX, z.top, z.n % 5 === 0 ? 40 : 52)); if (z.n % 2) pickups.push({ x: z.lastX + 20, y: z.top - 16, w: 8, h: 8, vx: 0, vy: 0, kind: "bit", amt: 1, life: -1, fix: true, zone: true });
          if (z.n % 7 === 5) enemies.push({ type: "flyer", x: z.L + (z.lastX > z.L + 100 ? 10 : 230), y: -20, baseY: 60, w: 14, h: 13, vx: 0, vy: 0, dir: -1, hp: 1, cd: 150, seed: 1, t: 0, awake: true });
        }
        for (const m of z.plats) if (m.y > 224) { m.gone = true; } movers = movers.filter(m => !m.gone); z.plats = z.plats.filter(m => !m.gone);
        if (p.y + p.h > z.lava + 4 && !(z.end && z.end.y > 150)) { burst(cx, z.lava, "#ff7a2e", 16, 2.6); fallPit(); if (state !== "play") return; }
        if (z.end && z.end.y >= 192 && p.y + p.h <= 193) endZone(z); break;
      }
      case "snow": case "fish": case "dark": {
        let v = z.kind === "snow" ? 1.34 : z.kind === "fish" ? 1.16 : 1.38; v *= [0.86, 1, 1.07][save.diff];
        if (z.kind === "fish") { z.cy = lerp(z.cy, p.y - 4, 0.04); const q = t % 210; if (q === 150) sfx.tell(); if (q === 180) { sfx.wind(); } z.mouth = q > 145 && q < 182 ? 1 : q >= 182 && q < 200 ? 0.6 : 0.12; if (q > 180 && q < 196) v = 4.6; else if (q >= 196 || q < 26) v = 0.3; if (q === 195) { sfx.chomp(); shake = 7; } }
        z.cx = Math.max(z.cx + v, p.x - (z.kind === "fish" ? 84 : 90) - Math.max(0, 80 - t));
        if (t % 26 === 0 && z.kind !== "fish") { sfx.rumble(); shake = Math.max(shake, 3); }
        if (p.x < z.cx + 12 && (z.kind !== "fish" || Math.abs(p.y - z.cy) < 46)) { if (hurtPlayer(4, z.cx - 40)) { p.vx = 3.4; p.vy = -3.6; if (z.kind === "fish") sfx.chomp(); } z.cx = p.x - 96; }
        if (p.x > z.x1 - 40) endZone(z); break;
      }
      case "train": {
        const sp = Math.min(1, t / 90) * (t > 1560 ? Math.max(0, 1 - (t - 1560) / 90) : 1); bgShift += 9 * sp; z.sp = sp;
        if (t === 60 || t === 800) sfx.horn(); if (t % 14 === 0 && sp > 0.5) parts.push({ x: z.L + 250, y: 60 + rnd(-40, 80), vx: -9, vy: 0, life: 34, max: 34, color: "#fff", streak: true });
        const gap = [104, 88, 76][save.diff];
        if (t > 120 && t < 1500 && (z.next = (z.next === undefined ? 0 : z.next) - 1) <= 0) { z.k = (z.k || 0) + 1; z.next = gap - Math.min(18, z.k); if (z.k % 6 === 5) enemies.push({ type: "flyer", x: z.L + 262, y: 80, baseY: 90, w: 14, h: 13, vx: 0, vy: 0, dir: -1, hp: 1, cd: 70, seed: 1, t: 0, awake: true }); else { z.obs.push({ hi: [0, 1, 0, 0, 1, 1, 0, 1][z.k % 8], x: z.L + 270, w: 40 }); sfx.tell(); } }
        for (const o of z.obs) { if (o.w > 0) { o.w--; continue; } o.x -= 3; const box = o.hi ? { x: o.x + 2, y: 40, w: 9, h: 135 } : { x: o.x, y: 175, w: 15, h: 17 }; if (overlap(box, p)) hurtPlayer(3, o.x + 20); if (!o.hi) for (const b of pBullets) if (overlap(box, b)) { if (b.charged || b.mid || b.dmg > 2) { o.dead = true; boom(o.x + 8, 182, 1); sfx.boom(); } if (!b.pierce) b.dead = true; } if (o.x < z.L - 30) o.dead = true; }
        z.obs = z.obs.filter(o => !o.dead); if (t > 1660) { bgShift = 0; endZone(z); } break;
      }
      case "fly": {
        const inn = p.x > z.x0 + 72 && p.x < z.x1 - 84; p.float = inn; if (inn) { p.fx = p.x; if (p.y < 6) { p.y = 6; p.vy = Math.max(0, p.vy); } if (frame % 3 === 0) parts.push({ x: cam.x + rnd(0, VW), y: 230, vx: 0, vy: rnd(-6, -4), life: 44, max: 44, color: "#ffffff", size: 1, keep: true }); if (keys.jump && frame % 4 === 0) dust(cx, p.y + p.h + 2, rnd(-1, 1)); }
        if (p.x > z.x1 - 70 && p.onGround) endZone(z); break;
      }
      case "worm": {
        const on = p.mover && p.mover.worm !== undefined; if (on) z.go = true; const end = z.x1 - 80 - 7 * 19 + 2, v = z.go && z.wx < end ? 0.95 : 0; z.wx += v;
        z.body.forEach((m, i) => { const ny = 176 + (v ? Math.sin(t * 0.09 - i * 0.8) * 2.4 : 0), nx = z.wx + i * 19; m.dx = nx - m.x; m.dy = ny - m.y; m.x = nx; m.y = ny; if (p.mover === m) p.y += m.dy; });
        for (let i = 0; i < 6; i++) { const vx = z.x0 + 260 + i * 112; if (vx < z.x1 - 150 && overlap({ x: vx - 4, y: 0, w: 8, h: 161 }, p)) hurtPlayer(3, vx + 20); }
        if (p.x > z.x1 - 78 && p.onGround && !p.mover) endZone(z); break;
      }
      case "cart": {
        p.cart = p.x < z.x1 - 90; p.fx = p.x; if (p.cart && p.onGround && t % 7 === 0) { parts.push({ x: p.x, y: 191, vx: -2, vy: -1.2, life: 12, max: 12, color: "#ffd34d", size: 1.2 }); }
        if (t % 30 === 0 && p.onGround) shake = Math.max(shake, 1);
        for (const o of z.obs) { const box = { x: o.x + 1, y: 177, w: 14, h: 15 }; let hit = false; for (const b of pBullets) if (overlap(box, b)) { hit = true; if (!b.pierce) b.dead = true; } if (overlap(box, p)) { hit = true; hurtPlayer(3, o.x + 30); } if (hit) { o.dead = true; burst(o.x + 8, 184, stage.th.blk[0], 12, 3, { chunk: true, size: 3 }); sfx.crack(); sfx.stomp(); } }
        z.obs = z.obs.filter(o => !o.dead); if (!p.cart && p.x > z.x1 - 90) endZone(z); break;
      }
      case "lamp": {
        const d = z.lx - cx; if (d < 74 && z.lx < z.x1 + 10) z.lx += d < 0 ? 1.7 : 0.82; const ty = Math.floor(z.lx / TILE); let g = 12; for (let y = 6; y < 13; y++) if (tileAt(ty, y) === "#") { g = y; break; } z.ly = lerp(z.ly, g * TILE - 46 + Math.sin(t * 0.05) * 6, 0.05);
        z.dk = Math.hypot(d, z.ly + 20 - p.y) > 78 ? z.dk + 1 : Math.max(0, z.dk - 3); if (z.dk > 100) { z.dk = 30; if (hurtPlayer(2, cx - 4)) say("등불 곁으로 가요!", "#ff9ab0"); }
        if (p.x > z.x1 - 40) endZone(z); break;
      }
    }
  }
}
const zoneCam = () => { const z = zoneOn(); if (!z) return null; if (z.kind === "climb" || z.kind === "train") return VW >= SW ? z.L - (VW - SW) / 2 : clamp(player.x + 6 - VW / 2, z.L, z.L + SW - VW); if (z.kind === "cart") return player.x - 60 - (VW - SW) * 0.35; if (z.cx !== undefined) return player.x - 104 - (VW - SW) * 0.35; if (z.kind === "worm" && z.go) return player.x - 100 - (VW - SW) * 0.35; return null; };

/* ============ 특별 장면 그리기 ============ */
function drawZoneBack() {
  for (const z of zones) {
    const X = z.x0 - cam.x; if (X > VW + 40 || z.x1 - cam.x < -200) continue; const th = stage.th;
    if (z.kind === "climb" && (z.on)) {
      const L = z.L - cam.x, s = (z.scroll || 0); ctx.fillStyle = "rgba(40,8,24,0.62)"; ctx.fillRect(L, 0, SW, SH);
      for (let i = 0; i < 10; i++) { const y = ((i * 31 + s * 0.6) % 260 + 260) % 260 - 26, x = L + (i * 83) % 230; blob([[x, y], [x + 24, y - 4], [x + 44, y + 3], [x + 30, y + 11], [x + 6, y + 9]]); ctx.fillStyle = rgba(th.blk[1], 0.5); ctx.fill(); }
      for (let i = 0; i < 7; i++) glow(L + i * 42, z.lava, 60, "#ff6a1f", 0.45);
    }
    if (z.kind === "train") {
      const w = z.w * TILE, y = 192; if (z.on || !z.done) for (let i = 0; i < 6; i++) { const x = X + i * 50; disc(x + 12, 221, 8); paint(cel(["#cfd6f0", "#8a92b8", "#4a5078"], x, 212, x, 230), 1.4); disc(x + 12, 221, 2.6); paint("#ffd52e", 1); }
    }
    if (z.kind === "fly") { for (let i = 0; i < 8; i++) { const x = X + 90 + i * 110; if (x < -60 || x > VW + 60) continue; const g = ctx.createLinearGradient(0, 224, 0, 20); g.addColorStop(0, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; poly([[x - 26, 224], [x + 26, 224], [x + 12 + Math.sin(frame * 0.03 + i) * 8, 10], [x - 12 + Math.sin(frame * 0.03 + i) * 8, 10]]); ctx.fill(); } }
    if (z.kind === "cart") {
      ctx.strokeStyle = INK; for (let tx = Math.max(z.tx, Math.floor(cam.x / 16)); tx < Math.min(z.tx + z.w, (cam.x + VW) / 16 + 1); tx++) if (map[12][tx] === "#") { const x = tx * 16 - cam.x; ctx.fillStyle = "#6a4030"; ctx.fillRect(x + 3, 190.4, 4, 3); ctx.fillRect(x + 11, 190.4, 4, 3); ctx.fillStyle = "#cfd6f0"; ctx.fillRect(x, 188.8, 16.1, 1.8); }
      for (const o of z.obs) { const x = o.x - cam.x; if (x > -20 && x < VW + 20) { blob([[x, 192, 1], [x + 1, 182], [x + 6, 176], [x + 12, 178], [x + 16, 185], [x + 15.4, 192, 1]]); paint(cel(["#e8d0c0", "#a88a80", "#5e4a50"], x, 176, x + 6, 192), 1.6); ctx.strokeStyle = "#5e4a50"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 6, 179); ctx.lineTo(x + 8, 184); ctx.lineTo(x + 5, 188); ctx.stroke(); } }
      if (!z.on && !z.done) drawCart(X + 60, 192, 0);
    }
    if (z.kind === "worm") for (let i = 0; i < 6; i++) { const wx = z.x0 + 260 + i * 112, x = wx - cam.x; if (wx > z.x1 - 150 || x < -20 || x > VW + 20) continue; const s = Math.sin(frame * 0.04 + i) * 1.5; ctx.lineCap = "round"; for (const [w, c] of [[7, INK], [4.4, "#3f8a3a"], [1.4, "#9fe04a"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, -4); ctx.bezierCurveTo(x + 6, 50, x - 6, 100, x + s, 156); ctx.stroke(); } for (let k = 0; k < 7; k++) { const y = 22 + k * 21, d = k % 2 ? 1 : -1; poly([[x + d * 1.4, y - 3], [x + d * 8, y], [x + d * 1.4, y + 3]]); paint("#ffd8ec", 1.1); } disc(x + s, 157, 4.4); paint(cel(["#ff9ab0", "#e8305a", "#8a1240"], x, 152, x, 162), 1.3); }
  }
}
function drawCart(x, y, tilt) {
  at(x, y, tilt, () => { for (const d of [-8, 8]) { disc(d, -3, 3.6); paint(cel(["#cfd6f0", "#8a92b8", "#4a5078"], 0, -7, 0, 1), 1.3); at(d, -3, frame * 0.4, () => { ctx.fillStyle = INK; ctx.fillRect(-2.6, -0.4, 5.2, 0.8); }); } blob([[-14, -17, 1], [14, -17, 1], [11, -5, 1], [-11, -5, 1]]); paint(cel(["#e8a860", "#a8683a", "#5e3428"], 0, -17, 0, -5), 1.6); rrect(-15, -19, 30, 3.6, 1.6); paint(cel(["#e8ecff", "#9aa2c8", "#5a6088"], 0, -19, 0, -15), 1.3); star(0, -10.6, 4, 1.9); paint(GOLD[1], 1); });
}
function drawZoneFront() {
  for (const z of zones) {
    const X = z.x0 - cam.x; if (X > VW + 40 || z.x1 - cam.x < -240) continue;
    if (z.kind === "train") { const top = "#ffe14a"; for (let i = 0; i < z.w / 6; i++) { const x = X + i * 96; rrect(x + 1, 192, 94, 24, 4); paint(cel(["#8a92d8", "#4a4fa0", "#262a5e"], 0, 192, 0, 216), 1.6); ctx.fillStyle = top; ctx.fillRect(x + 4, 193.6, 88, 2); for (let k = 0; k < 4; k++) { rrect(x + 9 + k * 21, 199, 14, 9, 2); paint(["#fff3bd", "#ffd98a", "#fff3bd"][(k + i) % 3], 1.1); } } for (const o of z.obs) { const x = o.x - cam.x; if (o.w > 0) { if ((frame >> 2) % 2) { T(o.hi ? "▼ 미끄러져!" : "▲ 점프!", VW - 6, o.hi ? 120 : 160, { size: 12, align: "right", color: o.hi ? "#8ff4ff" : "#ffe14a" }); } continue; } if (o.hi) { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x + 12, 60, 26, 110); rrect(x, -6, 12, 160, 2); paint(cel(["#e8ecff", "#8a92b8", "#4a5078"], x, 0, x + 12, 0), 1.4); rrect(x - 7, 150, 26, 25, 4); paint(cel(["#ff9ab0", "#e8305a", "#8a1240"], 0, 150, 0, 175), 1.6); T("!", x + 6, 153, { size: 15, align: "center" }); } else { rrect(x, 175, 16, 17, 2.4); paint(cel(["#ffd89a", "#d08a3a", "#7a4420"], x, 175, x + 6, 192), 1.6); ctx.strokeStyle = "#7a4420"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 3, 178); ctx.lineTo(x + 13, 189); ctx.moveTo(x + 13, 178); ctx.lineTo(x + 3, 189); ctx.stroke(); } } }
    if (!z.on && !(z.fade > 0 && z.cx !== undefined)) continue;
    if (z.kind === "climb") { const y = z.lava, L = z.L - cam.x; for (let i = 0; i < SW; i += 4) { const wx = z.L + i, o = y + lavaY(wx, frame) * 1.6, h = SH - o + 2; if (h > 0) { lavaStrip(L + i, o, 4, Math.min(h, 30), wx, 0); if (h > 30) lavaStrip(L + i, o + 30, 4, h - 30, wx, 22); ctx.fillStyle = "#fff0a0"; ctx.fillRect(L + i, o - 0.6, 4.1, 1.3); } } for (let i = 0; i < 6; i++) glow(L + 20 + i * 44, y + 2, 40, "#ff6a1f", 0.4); if (z.n > 0 && !z.end) { bar(VW - 12, 40, 5, 110, 0, 1, "#fff"); const k = z.n / 22; ctx.fillStyle = "#ffd34d"; ctx.fillRect(VW - 12, 40 + 110 * (1 - k), 5, 110 * k); } }
    if (z.kind === "worm") {
      const Y = i => z.body[i].y, hx = z.wx + 7 * 19 - cam.x, sad = 0; for (let i = 0; i < 7; i++) { const x = z.wx + i * 19 + 9.5 - cam.x, y = Y(i) + 11; for (const d of [-4, 4]) { limb(x + d, y + 6, x + d + Math.sin(frame * 0.2 + i) * 2, y + 14, 1.5, 1.2, "#e8842a", 1.2); } disc(x, y, 12, 11); paint(cel(i % 2 ? ["#e8ffb0", "#a8e04a", "#4f9a2a"] : ["#d0f88a", "#7fc83a", "#3a7a28"], x + 2, y - 11, x - 3, y + 10), 1.6); disc(x, y - 1, 3, 3.6); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fill(); }
      const y = Y(6) + 6 + Math.sin(frame * 0.09) * 1; for (const d of [-4, 5]) { limb(hx + d, y - 10, hx + d + Math.sin(frame * 0.07) * 2 + d * 0.5, y - 21, 0.9, 0.7, "#3a7a28", 1.1); disc(hx + d * 1.5 + Math.sin(frame * 0.07) * 2, y - 22, 2.4); paint("#ff8ad8", 1.1); } disc(hx, y, 13, 12.4); paint(cel(["#f0ffc0", "#b8ec5a", "#5aa82e"], hx + 3, y - 12, hx - 4, y + 12), 1.7); for (const d of [0, 8]) { disc(hx + d, y - 2, 3.6, 4.2); paint("#ffffff", 1.1); disc(hx + d + 1.1, y - 1.6, 1.8, 2.3); paint(INK, 0); } ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(hx + 5, y + 3.6, 3.2, 0.2, Math.PI - 0.2); ctx.stroke(); disc(hx - 4, y + 4, 2.2); ctx.fillStyle = "rgba(255,120,150,0.6)"; ctx.fill();
    }
    if (z.kind === "cart" && player.cart && state !== "dying") drawCart(player.x + 6 - cam.x, player.y + player.h + 1, player.onGround ? Math.sin(frame * 0.7) * 0.025 : clamp(player.vy * 0.05, -0.25, 0.25));
    if (z.kind === "lamp") { const x = z.lx - cam.x, y = z.ly; glow(x, y, 62, "#ffd34d", 0.5); for (const s of [-1, 1]) at(x + s * 6, y - 4, s * (0.5 + Math.sin(frame * 0.5) * 0.4), () => { blob([[0, 0], [s * 7, -5], [s * 9, 0], [s * 3, 3]]); ctx.fillStyle = "rgba(220,250,255,0.8)"; ctx.fill(); }); rrect(x - 5, y - 5, 10, 12, 3); paint(cel(["#fffbe0", "#ffd34d", "#e8842a"], x, y - 5, x, y + 7), 1.4); rrect(x - 6, y - 8, 12, 3.4, 1.4); paint("#7a5a9a", 1.2); disc(x - 1.8, y + 0.4, 0.9); paint(INK, 0); disc(x + 1.8, y + 0.4, 0.9); paint(INK, 0); if (z.dk > 25) { const q = Math.min(1, z.dk / 100), px = player.x + 6 - cam.x, py = player.y + 10; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4, r = 58 - q * 38; at(px + Math.cos(a) * r, py + Math.sin(a) * r, a + Math.PI, () => { blob([[-14, -4], [0, -5], [5, -7], [4, -2.6], [10, -2], [4, 0], [10, 3], [3, 3], [2, 7], [-2, 5], [-14, 4]]); ctx.fillStyle = `rgba(150,90,255,${0.35 + q * 0.6})`; ctx.fill(); }); } } }
    if (z.cx !== undefined) {
      const back = z.on ? 0 : (60 - z.fade) * 3, x = z.cx - cam.x - back;
      if (z.kind === "snow") { ctx.fillStyle = "#dff2ff"; ctx.fillRect(-10, 0, Math.max(0, x - 16), SH); for (const [o, c, s] of [[-14, "#8fc0ea", 1.15], [-6, "#c4e4fa", 1.05], [-18, "#ffffff", 1]]) { ctx.fillStyle = c; for (let i = 0; i < 9; i++) { const y = i * 27 + ((frame * 2.4) % 27) - 14; disc(x + o + Math.sin(frame * 0.16 + i * 1.7) * 7 + (i > 5 ? 8 : 0), y, (17 + (i * 7) % 9) * s); ctx.fill(); } } if (frame % 2 === 0) parts.push({ x: z.cx + rnd(-4, 10), y: rnd(40, 190), vx: rnd(1, 3), vy: rnd(-2, 0), life: 22, max: 22, color: "#ffffff", size: 2.4 }); }
      if (z.kind === "dark") { const g = ctx.createLinearGradient(x - 60, 0, x + 14, 0); g.addColorStop(0, "#06030f"); g.addColorStop(0.75, "#1a0628"); g.addColorStop(1, "rgba(60,8,50,0)"); ctx.fillStyle = g; ctx.fillRect(-10, 0, x + 26, SH); for (let i = 0; i < 8; i++) { const y = i * 30 + 10, w = 20 + Math.sin(frame * 0.12 + i * 2) * 14; blob([[x - 34, y - 13, 1], [x - 6, y - 7], [x + w, y + Math.sin(frame * 0.09 + i) * 8, 1], [x - 6, y + 8], [x - 34, y + 13, 1]]); ctx.fillStyle = "#140420"; ctx.fill(); } for (const [ex, ey, r] of [[-46, 70, 9], [-30, 76, 9]]) { glow(x + ex, ey, 26, "#ff2a4a", 0.9); at(x + ex, ey, ex < -40 ? 0.3 : -0.3, () => { blob([[-r, 0, 1], [0, -4], [r, 0, 1], [0, 5]]); ctx.fillStyle = "#ff5a7a"; ctx.fill(); disc(1, 0, 2); ctx.fillStyle = "#fff"; ctx.fill(); }); } }
      if (z.kind === "fish") drawFish(x, z.cy + 8, z.mouth || 0.1);
    }
  }
}
function drawFish(x, y, m) {
  at(x, y, Math.sin(frame * 0.08) * 0.04, () => {
    const o = m * 20, tail = Math.sin(frame * 0.18) * 10; blob([[-120, -6], [-150, -34 + tail, 1], [-142, tail], [-150, 34 + tail, 1], [-120, 8]]); paint(cel(["#6a5ad8", "#3a2a9a", "#1c1458"], 0, -30, 0, 30), 2);
    blob([[-70, -38], [-40, -64, 1], [-20, -40]]); paint("#5a48c8", 2); blob([[-126, 0], [-90, -34], [-44, -46], [-6, -34 - o * 0.4], [14, -8 - o, 1], [-26, -2 - o * 0.2], [-34, 4, 1], [-26, 8 + o * 0.3], [12, 14 + o, 1], [-10, 38 + o * 0.4], [-50, 44], [-92, 30]]); paint(cel(["#8a7af0", "#4a3ab8", "#221868"], 0, -44, 0, 42), 2.2);
    blob([[-34, 3], [-24, -1 - o * 0.2], [8, -8 - o], [2, 2], [8, 13 + o], [-24, 8 + o * 0.3]]); ctx.fillStyle = m > 0.3 ? "#6a1038" : "#2a0a2c"; ctx.fill(); ctx.fillStyle = "#ffffff"; for (let i = 0; i < 6; i++) { const q = i / 6, tx = 11 - q * 34; poly([[tx, -8 - o * (1 - q * 0.8) + q * 6], [tx - 5.4, -7 - o * (1 - q * 0.8) + q * 6.4], [tx - 3, -8 - o * (1 - q * 0.8) + q * 6 + 8]]); paint("#ffffff", 1); poly([[tx - 2, 13 + o * (1 - q * 0.7) - q * 4], [tx - 7, 12.6 + o * (1 - q * 0.7) - q * 4], [tx - 4.4, 13 + o * (1 - q * 0.7) - q * 4 - 8]]); paint("#ffffff", 1); }
    disc(-30, -24, 9); paint("#fff3bd", 1.8); disc(-27, -23, 4.2); paint(INK, 0); blob([[-42, -36, 1], [-20, -29, 1], [-22, -26], [-40, -30]]); paint("#221868", 1); blob([[-70, 8], [-50, 14], [-58, 30 + Math.sin(frame * 0.2) * 5, 1], [-78, 24]]); paint("#6a5ad8", 1.8); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-34, -44); ctx.quadraticCurveTo(-10, -76, 14, -54); ctx.stroke(); disc(15, -52, 4.6); paint("#8affe0", 1.6); glow(15, -52, 30, "#5cffd8", 0.9);
  });
}

/* ============ 연습장 ============ */
const tch = () => document.documentElement.classList.contains("touch-on"), KN = (k, t) => tch() ? `${t} 버튼` : keyOf(k) + " 키";
Object.assign(SEG, {
  pMove: floor(16, { 9: "......***.......", 11: ".s.............." }), pJump: { w: 17, r: { 8: "............***..", 10: "...........====..", 11: ".s...##..........", 12: "########...######", 13: "########...######" } },
  pShoot: floor(17, { 11: ".s........e...t.." }), pCharge: floor(15, { 0: "........##.....", 1: "........##.....", 2: "........##.....", 3: "........##.....", 4: "........##.....", 5: "........##.....", 6: "........##.....", 7: "........##.....", 8: "........##.....", 9: "........BB.....", 10: "........BB.....", 11: ".s......BB..**." }),
  pDash: floor(17, { 5: "......#######....", 6: "......#######....", 7: "......#######....", 8: "......#######....", 9: "......#######....", 10: "......#######....", 11: ".s....*.*.*.*....", 0: "......#######....", 1: "......#######....", 2: "......#######....", 3: "......#######....", 4: "......#######...." }),
  pWall: floor(18, { 3: "..........****....", 4: ".......#########..", 5: ".......#########..", 6: ".......#########..", 7: ".......#########..", 8: ".......#########..", 9: ".......#########..", 10: ".......#########..", 11: ".s.....#########..", 0: "...##.............", 1: "...##.............", 2: "...##.............", 4.5: "" }), pGoal: floor(17, { 9: "...***...........", 11: ".s........Q......" }),
});
delete SEG.pWall.r["4.5"]; for (let y = 3; y < 9; y++) SEG.pWall.r[y] = "...##" + (SEG.pWall.r[y] || E(18)).slice(5);
Object.assign(SIGNS, { get pMove() { return tch() ? "왼쪽 패드를 밀어서 움직여요" : `${keyOf("←")} ${keyOf("→")} 키로 움직여요`; }, get pJump() { return `${KN("X", "점프")}: 점프! 오래 누르면 더 높이`; }, get pShoot() { return `${KN("Z", "공격")}: 공격! 위나 대각선으로도 쏠 수 있어요`; }, get pCharge() { return `${KN("Z", "공격")}: 꾹 눌렀다 떼면 벽이 와장창!`; }, get pDash() { return `${KN("C", "대시")}: 미끄러져서 낮은 굴 통과!`; }, get pWall() { return "벽 쪽으로 밀면서 점프! 위를 누르면 기어올라요"; }, pGoal: "참 잘했어요! 큰 별을 잡으세요" });
const PRACTICE = { id: "practice", name: "연습장", kind: "", theme: "leaf", music: "practice", practice: true, tip: "", col: "#ffd34d", segs: ["pMove", "pJump", "pShoot", "pCharge", "check", "pDash", "pWall", "check", "pGoal"] };
