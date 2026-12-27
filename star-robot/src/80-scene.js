/* ============ 타일: 옆 칸을 보고 모서리와 윗면을 다르게 ============ */
const TXD = { fire: "#1c0612", ice: "#0a1c5c", bolt: "#080a30", wind: "#3a2a4a", water: "#04203c", leaf: "#06180c", rock: "#1e0a14", shadow: "#0e0826", final: "#08020c" };
const tileMemo = {};
/* 지금 섬의 그림만 남기고 다른 섬의 배경과 바닥은 버려요 */
function freeBg(b) { if (b.sky) freeCv(b.sky); for (const l of b.lay) freeCv(l.c); }
function keepOnly(id) {
  for (const k in bgMemo) if (k !== id) { freeBg(bgMemo[k]); delete bgMemo[k]; }
  for (const k in tileMemo) if (!id || !k.startsWith(id + "|")) { freeCv(tileMemo[k]); delete tileMemo[k]; }
}
onDump(() => { keepOnly(null); icoC.forEach(freeCv); icoC.clear(); freeCv(lavaCv); lavaCv = null; drawVign(); });
function tileImg(th, id, kind, mask, v) {
  const TS = clamp(SC, 2, 4), key = id + "|" + TS + kind + mask + "_" + v + (texReady(id) ? "t" : "") + (ART.i_crack && ART.i_spikes ? "i" : ""); if (tileMemo[key]) return tileMemo[key];
  const c = tileMemo[key] = mk(16 * TS, 22 * TS), [L, M, D] = th.blk, [t1, t2] = th.top, R = mulberry(v * 97 + mask * 13 + 5);
  onCanvas(c, TS, () => {
    ctx.translate(0, 3); // 윗면 장식이 위로 살짝 튀어나와요
    const U = mask & 1, Rt = mask & 2, Dn = mask & 4, Lf = mask & 8; // 옆에 벽이 있으면 켜짐
    if (kind === "solid" && th.deck && !texReady(id)) deckTile(th, v, mask);
    else if (kind === "solid") {
      if (texReady(id)) { texTile(id, v % 8, v >> 3); const d = v >> 6; ctx.fillStyle = rgba(TXD[id] || "#0c0620", d ? 0.16 + d * 0.1 : 0.05); ctx.fillRect(0, 0, 16.1, 16.1); } else {
      const g = ctx.createLinearGradient(0, 0, 0, 16); g.addColorStop(0, U ? mix(M, D, 0.45) : M); g.addColorStop(1, mix(M, D, U ? 0.45 : 0.4)); ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 16);
      if (th.style === "rock") { for (let i = 0; i < 3; i++) { const x = R() * 12 + 2, y = R() * 10 + 4, r = 1.6 + R() * 2.4; blob([[x - r, y], [x - r * 0.3, y - r * 0.8], [x + r, y - r * 0.3], [x + r * 0.6, y + r * 0.7], [x - r * 0.6, y + r * 0.6]]); ctx.fillStyle = mix(M, i % 2 ? L : D, 0.3); ctx.fill(); } }
      else if (th.style === "ice") { ctx.fillStyle = rgba(L, 0.3); poly([[2 + v * 3, 0], [7 + v * 3, 0], [v * 3 - 3, 16], [v * 3 - 8, 16]]); ctx.fill(); ctx.fillStyle = rgba("#ffffff", 0.35); poly([[10, 3], [11.4, 3], [6, 13], [4.6, 13]]); ctx.fill(); }
      else if (th.style === "metal") { rrect(1.2, 1.2, 13.6, 13.6, 1.6); ctx.strokeStyle = mix(M, D, 0.6); ctx.lineWidth = 0.8; ctx.stroke(); ctx.strokeStyle = rgba(L, 0.35); ctx.beginPath(); ctx.moveTo(2.6, 2.2); ctx.lineTo(13, 2.2); ctx.stroke(); if (v === 1) { ctx.fillStyle = mix(M, D, 0.65); for (let i = 0; i < 3; i++) { rrect(4, 5 + i * 2.6, 8, 1.2, 0.6); ctx.fill(); } } else if (v === 2) { disc(8, 8, 1.7); ctx.fillStyle = t2; ctx.fill(); disc(7.6, 7.5, 0.6); ctx.fillStyle = "#fff"; ctx.fill(); } else for (const [x, y] of [[3.4, 3.6], [12.6, 3.6], [3.4, 12.6], [12.6, 12.6]]) { disc(x, y, 0.8); ctx.fillStyle = L; ctx.fill(); } }
      else { ctx.strokeStyle = mix(M, D, 0.75); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(16, 8); ctx.moveTo(5, 0); ctx.lineTo(5, 8); ctx.moveTo(12, 8); ctx.lineTo(12, 16); ctx.stroke(); ctx.fillStyle = rgba(L, U ? 0.12 : 0.28); rrect(6, 1, 9, 2, 1); ctx.fill(); rrect(1, 9.2, 10, 1.6, 0.8); ctx.fill(); if (v) { ctx.fillStyle = rgba(D, 0.35); rrect(v * 3, 11, 5, 3, 1); ctx.fill(); } }
      }
      if (!Lf) { ctx.fillStyle = rgba(L, 0.55); ctx.fillRect(0.9, 0, 1.1, 16); ctx.fillStyle = INK; ctx.fillRect(0, 0, 0.9, 16); }
      if (!Rt) { ctx.fillStyle = rgba(D, 0.7); ctx.fillRect(13.6, 0, 1.6, 16); ctx.fillStyle = INK; ctx.fillRect(15.1, 0, 0.9, 16); }
      if (!Dn) { ctx.fillStyle = rgba(D, 0.8); ctx.fillRect(0, 13.4, 16, 1.7); ctx.fillStyle = INK; ctx.fillRect(0, 15.1, 16, 0.9); }
      if (!U) { // 윗면: 풀·눈·용암빛·네온
        const x0 = Lf ? 0 : 0, soft = th.style !== "metal", h = soft ? 4 : 2.6, pts = [];
        ctx.fillStyle = INK; ctx.fillRect(x0, -1.6, 16, h + 1.6);
        if (soft) { ctx.beginPath(); ctx.moveTo(0, -0.8); for (let i = 0; i <= 4; i++) pts.push(3 + R() * 2.6); ctx.lineTo(16, -0.8); ctx.lineTo(16, 3.4); for (let i = 3; i >= 0; i--) ctx.quadraticCurveTo(i * 4 + 3, 3.4 + pts[i], i * 4, 3.4); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = t2; ctx.fill(); ctx.fillStyle = t1; ctx.fillRect(0, -0.8, 16, 2.4); ctx.fillStyle = rgba("#ffffff", 0.5); ctx.fillRect(R() * 8, -0.5, 5, 0.7); }
        else { ctx.fillStyle = t2; ctx.fillRect(0, -0.8, 16, 2.4); ctx.fillStyle = t1; ctx.fillRect(0, -0.8, 16, 1.1); for (let i = 0; i < 16; i += 4) { ctx.fillStyle = INK; poly([[i, 1.6], [i + 2, 1.6], [i + 3, 3], [i + 1, 3]]); ctx.fill(); } }
      }
    } else if (kind === "plat") { // 통과 발판
      const l = Lf ? 0 : 1, r = Rt ? 16 : 15; ctx.fillStyle = INK; rrect(l - (Lf ? 0 : 1), -1.4, r - l + (Rt ? 0 : 1) + (Lf ? 0 : 1), 8.4, Lf || Rt ? 0 : 3); ctx.fill();
      ctx.fillStyle = cel([L, M, D], 0, 0, 0, 6); ctx.fillRect(l, -0.4, r - l, 6.4); if (texReady(id)) { ctx.save(); ctx.beginPath(); ctx.rect(l, -0.4, r - l, 6.4); ctx.clip(); texTile(id, v % 8, v >> 3); ctx.fillStyle = rgba(L, 0.16); ctx.fillRect(0, -1, 16, 8); ctx.restore(); } ctx.fillStyle = t1; ctx.fillRect(l, -0.4, r - l, 1.6); ctx.fillStyle = D; for (let i = 2; i < 15; i += 4) { disc(i + 1.5, 3.8, 0.8); ctx.fill(); }
      if (!Lf || !Rt) { ctx.fillStyle = INK; poly([[Lf ? 9 : 4, 6.8], [Lf ? 13 : 8, 6.8], [Lf ? 13 : 4, 11]]); ctx.fill(); }
    } else if (kind === "spike" && ART.i_spikes) { ctx.imageSmoothingQuality = "high"; ctx.drawImage(ART.i_spikes, 0, 0, 128, 72, -0.3, 2.6, 16.6, 13.6); }
    else if ((kind === "break" || kind === "crumble") && ART.i_crack) { const b = kind === "break", H = b ? 16 : 10; ctx.imageSmoothingQuality = "high"; ctx.drawImage(ART.i_crack, 0, 0, 108, b ? 108 : 66, 0, b ? 0 : -0.6, 16, H); ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = rgba(L, b ? 0.24 : 0.3); ctx.fillRect(0, -1, 16, 18); ctx.globalCompositeOperation = "source-over"; if (!b) { ctx.fillStyle = t1; ctx.fillRect(0.8, -0.6, 14.4, 1.4); } }
    else if (kind === "spike") { for (let i = 0; i < 3; i++) { poly([[i * 5.33 + 0.3, 16], [i * 5.33 + 2.67, 1.6], [i * 5.33 + 5, 16]]); paint(cel(["#ffffff", "#ccd4ee", "#7e88b8"], i * 5.33 + 1, 0, i * 5.33 + 5, 2), 1.3); } ctx.fillStyle = D; ctx.fillRect(0, 13.6, 16, 2.4); ctx.fillStyle = INK; ctx.fillRect(0, 13, 16, 0.8); }
    else if (kind === "break") { rrect(0.7, 0.7, 14.6, 14.6, 2); paint(cel([lite(L, 0.2), L, M], 2, 0, 12, 16), 1.4); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, 1); ctx.lineTo(6.4, 5); ctx.lineTo(4.6, 8); ctx.lineTo(8.6, 10.6); ctx.lineTo(7.4, 15); ctx.moveTo(6.4, 5); ctx.lineTo(11, 4); ctx.lineTo(14.6, 6.4); ctx.moveTo(8.6, 10.6); ctx.lineTo(13, 11.6); ctx.stroke(); }
    else if (kind === "crumble") { rrect(0.6, -0.4, 14.8, 9, 2); paint(cel([L, M, D], 0, 0, 0, 9), 1.4); ctx.fillStyle = t1; rrect(1.2, 0, 13.6, 1.8, 0.8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(5, 2); ctx.lineTo(7, 5); ctx.lineTo(5.6, 8); ctx.moveTo(10.6, 2); ctx.lineTo(9.6, 4.6); ctx.lineTo(12, 8); ctx.stroke(); }
    else if (kind === "gate") { ctx.fillStyle = INK; ctx.fillRect(0, 0, 16, 16); ctx.fillStyle = cel(["#cfd6f0", "#8a92b8", "#4a5078"], 0, 0, 16, 0); ctx.fillRect(1.4, 0.8, 13.2, 14.4); ctx.fillStyle = INK; ctx.fillRect(1.4, 7.4, 13.2, 1.2); ctx.fillStyle = "#ff4a6a"; disc(8, 4.2, 1.6); ctx.fill(); disc(8, 11.8, 1.6); ctx.fill(); }
  });
  return c;
}
/* ============ 소품 그림: 크기에 맞춰 미리 줄여 둬서 또렷해요 ============ */
const icoC = new Map();
function ico(k, x, y, h, sx, rot, sil) {
  const im = ART[k]; if (!im) return false; const ph = Math.max(4, Math.round(h * SC * 1.25)), key = k + "|" + ph + "|" + (sil || ""); let c = icoC.get(key);
  if (!c) { if (icoC.size > 220) { icoC.forEach(freeCv); icoC.clear(); } let u = im; while (u.height > ph * 2) { const n = C2(u.width / 2, u.height / 2); n.getContext("2d").drawImage(u, 0, 0, n.width, n.height); u = n; } if (sil) { c = C2(u.width, u.height); const g = c.getContext("2d"); g.drawImage(u, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = sil; g.fillRect(0, 0, c.width, c.height); } else c = u; icoC.set(key, c); }
  const w = im.width / im.height * h; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx && sx !== 1) ctx.scale(sx, 1); ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore(); return true;
}
/* 용암: 출렁이는 띠 두 겹을 서로 다른 빠르기로 흘려요 */
let lavaCv = null;
function lavaBand() { if (lavaCv) return lavaCv; const im = ART.q_lava; if (!im) return null; const c = C2(im.width * 2, im.height), g = c.getContext("2d"); g.drawImage(im, 0, 0); g.translate(im.width * 2, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); return (lavaCv = c); }
const lavaY = (wx, t) => Math.sin(wx * 0.09 + t * 0.05) * 1.3 + Math.sin(wx * 0.21 - t * 0.08) * 0.7;
function lavaStrip(x, y, w, h, wx, deep) { // deep: 겉면에서 얼마나 깊은 곳인지
  const L = lavaBand(); if (!L) { ctx.fillStyle = "#ff5a1f"; ctx.fillRect(x, y, w, h); return; } const K = 3.4, T0 = 12, sy = clamp(T0 + deep * K, 0, L.height - 4), sh = Math.min(h * K, L.height - sy), per = L.width - w * K - 1, s1 = (((wx + frame * 0.16) * K) % per + per) % per;
  ctx.drawImage(L, s1, sy, w * K, sh, x, y, w + 0.1, h + 0.1); const a = ctx.globalAlpha, s2 = (((wx * 1.3 - frame * 0.34 + 90) * K) % per + per) % per; ctx.globalAlpha = a * 0.34; ctx.globalCompositeOperation = "lighter"; ctx.drawImage(L, s2, Math.min(sy + 8, L.height - sh), w * K, sh, x, y, w + 0.1, h + 0.1); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a;
}
function lavaTile(tx, ty, x, y) {
  let d = 0; while (d < 5 && tileAt(tx, ty - 1 - d) === "~") d++; const top = d === 0;
  for (let i = 0; i < 16; i += 2) { const wx = tx * 16 + i, o = top ? 2.4 + lavaY(wx, frame) : 0; lavaStrip(x + i, y + o, 2, 16.1 - o, wx, d * 16 - (top ? 0 : 2.4)); if (top) { ctx.fillStyle = "#fff0a0"; ctx.fillRect(x + i, y + o - 0.5, 2.1, 1.1); } }
  if (top) { if (tx % 2 === 0) glow(x + 8, y + 1, 30, "#ff6a1f", 0.5 + 0.12 * Math.sin(frame * 0.05 + tx)); const q = (frame + tx * 47) % 130; if (q < 26) { disc(x + 5 + (tx * 5) % 7, y + 3.4 - q * 0.05, 1 + q * 0.09); ctx.fillStyle = "#ffd34d"; ctx.fill(); ctx.strokeStyle = "#fff6c8"; ctx.lineWidth = 0.6; ctx.stroke(); } if (q === 26) for (let i = 0; i < 4; i++) parts.push({ x: tx * 16 + 8, y: y + 1, vx: rnd(-0.8, 0.8), vy: -rnd(0.8, 2.2), life: 24, max: 24, color: i % 2 ? "#ffd34d" : "#ff7a2e", size: 1.6 }); }
}
function drawTiles() {
  const th = stage.th, id = stage.def.theme, x0 = Math.max(0, Math.floor(cam.x / TILE)), x1 = Math.min(stage.W - 1, Math.floor((cam.x + VW) / TILE));
  const S = (x, y) => y >= ROWS || y < 0 || x < 0 || x >= stage.W || "#<>^".includes(map[y][x]) && map[y][x] !== "^" || map[y][x] === "^";
  const put = (img, x, y) => { if (img.bad) { ctx.fillStyle = th.blk[1]; ctx.fillRect(x, y, 16.1, 16.1); ctx.fillStyle = th.top[0]; ctx.fillRect(x, y, 16.1, 2); } else ctx.drawImage(img, x, y - 3, 16.04, 22.04); };
  for (let ty = 0; ty < ROWS; ty++) for (let tx = x0; tx <= x1; tx++) {
    const c = map[ty][tx]; if (c === ".") continue;
    const x = tx * TILE - cam.x, y = ty * TILE, v = (tx * 7 + ty * 13) % 4;
    if (c === "#" || c === "<" || c === ">") {
      const m = (S(tx, ty - 1) ? 1 : 0) | (S(tx + 1, ty) ? 2 : 0) | (S(tx, ty + 1) ? 4 : 0) | (S(tx - 1, ty) ? 8 : 0);
      let vv = v; if (texReady(id)) { let d = 0; while (d < 3 && ty - 1 - d >= 0 && S(tx, ty - 1 - d)) d++; vv = tx % 8 + 8 * (ty % 8) + 64 * d; } else if (th.deck) { let d = 0; while (d < 5 && S(tx, ty - 1 - d) && ty - 1 - d >= 0) d++; vv = tx % 8 + 8 * (d > 3 ? 2 + d % 2 : d); }
      put(tileImg(th, id, "solid", m, vv), x, y);
      if (c !== "#") { const d = c === ">" ? 1 : -1, o = (frame * 0.8 * d % 8 + 8) % 8; ctx.fillStyle = INK; ctx.fillRect(x, y - 1.6, 16.1, 6.4); ctx.fillStyle = "#4a5078"; ctx.fillRect(x, y - 0.6, 16.1, 4.4); ctx.save(); ctx.beginPath(); ctx.rect(x, y - 0.6, 16.1, 4.4); ctx.clip(); ctx.fillStyle = th.top[0]; for (let i = -8; i < 24; i += 8) { const q = x + i + o; poly(d > 0 ? [[q, y - 0.6], [q + 3, y - 0.6], [q + 5.2, y + 1.6], [q + 3, y + 3.8], [q, y + 3.8], [q + 2.2, y + 1.6]] : [[q + 5.2, y - 0.6], [q + 2.2, y - 0.6], [q, y + 1.6], [q + 2.2, y + 3.8], [q + 5.2, y + 3.8], [q + 3, y + 1.6]]); ctx.fill(); } ctx.restore(); }
    } else if (c === "=") put(tileImg(th, id, "plat", (tileAt(tx + 1, ty) === "=" || tileAt(tx + 1, ty) === "#" ? 2 : 0) | (tileAt(tx - 1, ty) === "=" || tileAt(tx - 1, ty) === "#" ? 8 : 0), texReady(id) ? tx % 8 + 8 * (ty % 8) : 0), x, y);
    else if (c === "^") put(tileImg(th, id, "spike", 0, 0), x, y);
    else if (c === "B") put(tileImg(th, id, "break", 0, 0), x, y);
    else if (c === "o") { const q = crumbles.find(k => k.tx === tx && k.ty === ty), j = q && q.t ? Math.sin(frame * 1.7) * 0.8 : 0; put(tileImg(th, id, "crumble", 0, 0), x + j, y); }
    else if (c === "D") put(tileImg(th, id, "gate", 0, 0), x, y);
    else if (c === "x" || c === "y") {
      const p = frame % 240, on = blinkOn(c), ex = save.diff === 0 ? 40 : save.diff === 1 ? 20 : 0, left = c === "x" ? 135 + ex - p : (p >= 120 ? 255 + ex - p : 15 + ex - p), warn = on && left < 34 && (frame >> 2) % 2, col = c === "x" ? "#5cf4ff" : "#ff8ad8";
      ctx.save(); if (!on) ctx.globalAlpha = 0.25; else if (warn) ctx.globalAlpha = 0.55;
      rrect(x + 0.8, y + 0.4, 14.4, 9, 2.6); if (on) { paint(cel([lite(col, 0.6), col, dark(col, 0.3)], x, y, x, y + 9), 1.4); glow(x + 8, y + 5, 14, col, 0.35); } else { ctx.setLineDash([2, 2]); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.restore();
    } else if (c === "~") {
      lavaTile(tx, ty, x, y);
    }
  }
}

/* ============ 배경: 네 겹이 다른 빠르기로 움직여요 ============ */
const BGW = 512, BS = 2, bgMemo = {};
function ridge(R, base, amp, jag) { // 512칸마다 이어지는 산등성이
  const ph = [R() * 9, R() * 9, R() * 9, R() * 9], tw = v => 2 * Math.abs(2 * (v - Math.floor(v + 0.5))) - 1;
  return x => { const u = x / BGW; return base - amp * (jag ? 0.55 * tw(u * 3 + ph[0]) + 0.3 * tw(u * 7 + ph[1]) + 0.15 * tw(u * 17 + ph[2]) : 0.55 * Math.sin(u * TAU * 2 + ph[0]) + 0.3 * Math.sin(u * TAU * 5 + ph[1]) + 0.15 * Math.sin(u * TAU * 9 + ph[2])); };
}
function fillRidge(f, c0, c1, y1) { ctx.beginPath(); ctx.moveTo(0, SH); for (let x = 0; x <= BGW; x += 2) ctx.lineTo(x, f(x)); ctx.lineTo(BGW, SH); const g = ctx.createLinearGradient(0, y1 || 80, 0, SH); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fill(); }
const rep = (x, fn) => { for (const o of [-BGW, 0, BGW]) { ctx.save(); ctx.translate(x + o, 0); fn(); ctx.restore(); } };
function makeBg(th, id) {
  if (sceneReady(id)) { if (!bgMemo[id] || !bgMemo[id].scene) { if (bgMemo[id]) freeBg(bgMemo[id]); bgMemo[id] = sceneBg(id); } return bgMemo[id]; }
  if (bgMemo[id]) return bgMemo[id];
  const R = mulberry(id.charCodeAt(0) * 777 + id.length), lay = [], live = [], [f1, f2, f3] = th.far;
  const sky = mk(SW * 3, SH * 3);
  onCanvas(sky, 3, () => {
    const g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, th.sky[0]); g.addColorStop(0.55, th.sky[1]); g.addColorStop(1, th.sky[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
    const stars = n => { for (let i = 0; i < n; i++) { ctx.fillStyle = rgba("#ffffff", 0.3 + R() * 0.7); disc(R() * SW, R() * 130, R() < 0.1 ? 1.1 : 0.5); ctx.fill(); } };
    if (["bolt", "shadow", "final", "fire"].includes(id)) stars(id === "fire" ? 25 : 80);
    if (th.mech) { const Q = mulberry(3); for (let i = 0; i < 22; i++) { const y = 40 + i * 6.4, w = 40 + Q() * 90, x = Q() * SW - 30; px(x, y, w, 1.5 + Q() * 2, `rgba(255,170,210,${0.08 + i * 0.012})`); px(x + 10, y + 2, w * 0.7, 1.4, "rgba(60,24,110,0.25)"); } }
    if (id === "shadow") { glow(196, 50, 80, "#b08cff", 0.5); disc(196, 50, 25); ctx.fillStyle = "#f0e4ff"; ctx.fill(); ctx.fillStyle = "#d4bff4"; for (const [x, y, r] of [[188, 44, 5], [204, 58, 4], [200, 40, 2.4]]) { disc(x, y, r); ctx.fill(); } }
    if (id === "final") { glow(128, 78, 130, "#ff2a4a", 0.7); glow(128, 78, 74, "#ffb52e", 0.7); disc(128, 78, 34); ctx.fillStyle = "#08040f"; ctx.fill(); ctx.strokeStyle = "#ffe9b0"; ctx.lineWidth = 1.4; ctx.stroke(); }
    if (id === "fire") glow(128, 210, 150, "#ffb52e", 0.55);
    if (id === "ice") { ctx.globalAlpha = 0.35; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 30 + i * 14); for (let x = 0; x <= SW; x += 8) ctx.lineTo(x, 34 + i * 14 + Math.sin(x * 0.03 + i) * 10); ctx.strokeStyle = ["#8affd0", "#8ad8ff", "#c0a8ff"][i]; ctx.lineWidth = 9; ctx.stroke(); } ctx.globalAlpha = 1; }
    if (id === "wind" || id === "leaf") { glow(200, 44, 90, "#fff3b0", 0.8); disc(200, 44, 15); ctx.fillStyle = "#fffbe0"; ctx.fill(); }
    if (id === "rock") { glow(70, 120, 110, "#ffcf7a", 0.7); disc(70, 120, 24); ctx.fillStyle = "#ffe9b0"; ctx.fill(); }
    if (id === "water") for (let i = 0; i < 6; i++) { const x = i * 46 + R() * 20; ctx.fillStyle = "rgba(200,255,255,0.09)"; poly([[x, 0], [x + 16, 0], [x + 66, SH], [x + 20, SH]]); ctx.fill(); }
  });
  const layer = (sp, fn) => { const c = mk(BGW * BS, SH * BS); onCanvas(c, BS, fn); lay.push({ c, sp }); };
  const tw = (n, fn) => { for (let i = 0; i < n; i++) { const x = (i + R() * 0.7) * BGW / n; fn(x, R(), i); } };
  if (th.mech) { megaCity(R, layer, live); return (bgMemo[id] = { sky, lay, live }); }
  switch (th.bg) {
    case "volcano": case "peaks": {
      const ice = th.bg === "peaks";
      layer(0.1, () => { const f = ridge(R, 118, 40, true); fillRidge(f, f1, mix(f1, th.sky[2], 0.4), 70); if (ice) { ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); for (let x = 0; x <= BGW; x += 2) ctx.lineTo(x, f(x) + 9 + ((x >> 1) % 7) * 1.7); ctx.lineTo(BGW, 0); ctx.clip(); fillRidge(f, "#ffffff", "#ffffff"); ctx.restore(); } });
      layer(0.24, () => { tw(3, (x, r) => rep(x, () => { const h = 88 + r * 34; blob([[-70, 224, 1], [-22, 200 - h, 1], [22, 200 - h, 1], [70, 224, 1]], 0); poly([[-76, 224], [-20, 206 - h], [20, 206 - h], [76, 224]]); const g = ctx.createLinearGradient(-40, 0, 50, 0); g.addColorStop(0, mix(f2, ice ? "#ffffff" : "#ff7a2e", 0.3)); g.addColorStop(0.5, f2); g.addColorStop(1, f3); ctx.fillStyle = g; ctx.fill(); if (ice) { poly([[-34, 224 - h * 0.62], [-20, 206 - h], [0, 198 - h], [20, 206 - h], [36, 226 - h * 0.7], [18, 226 - h * 0.8], [8, 228 - h * 0.62], [-6, 224 - h * 0.78], [-18, 230 - h * 0.6]]); ctx.fillStyle = "#f4fcff"; ctx.fill(); } else { ctx.fillStyle = "#ff7a1f"; poly([[-20, 206 - h], [20, 206 - h], [8, 214 - h], [12, 240 - h], [2, 262 - h], [-2, 226 - h], [-12, 214 - h]]); ctx.fill(); ctx.fillStyle = "#ffe27a"; poly([[-14, 206 - h], [14, 206 - h], [3, 211 - h], [5, 232 - h], [0, 214 - h]]); ctx.fill(); glow(0, 200 - h, 46, "#ff7a1f", 0.7); } })); });
      layer(0.48, () => { const f = ridge(R, 178, 18, true); fillRidge(f, f3, mix(f3, "#0c0620", 0.3), 160); tw(ice ? 14 : 9, (x, r) => rep(x, () => { const y = f(x) + 4, h = 16 + r * 22; if (ice) { ctx.fillStyle = mix(f3, "#0c2050", 0.25); for (let k = 0; k < 3; k++) { poly([[-9 + k * 2, y - k * h * 0.28], [0, y - h * 0.55 - k * h * 0.26], [9 - k * 2, y - k * h * 0.28]]); ctx.fill(); } ctx.fillStyle = "#eaf8ff"; poly([[-3, y - h * 0.95], [0, y - h * 1.1], [3, y - h * 0.95]]); ctx.fill(); } else { ctx.fillStyle = mix(f3, "#0c0620", 0.35); poly([[-7, y + 4], [-4, y - h * 0.7], [0, y - h], [5, y - h * 0.5], [8, y + 4]]); ctx.fill(); ctx.fillStyle = "rgba(255,140,40,0.75)"; poly([[-1, y - h * 0.7], [1, y - h * 0.45], [-1, y - h * 0.2], [0.6, y], [-2, y - h * 0.2], [-0.4, y - h * 0.45]]); ctx.fill(); } })); });
      break;
    }
    case "city": case "throne":
      [[0.1, 9, 60, f1], [0.24, 8, 84, f2], [0.48, 6, 70, f3]].forEach(([sp, n, H, col], k) => layer(sp, () => {
        tw(n, (x, r, i) => { const w = 22 + r * 22 + k * 8, h = H + ((i * 37) % 50); rep(x, () => {
          const y = 224 - h - (2 - k) * 22, g = ctx.createLinearGradient(0, y, 0, 224); g.addColorStop(0, mix(col, th.sky[2], 0.12)); g.addColorStop(1, mix(col, th.sky[2], k === 2 ? 0 : 0.35)); ctx.fillStyle = g;
          if (th.bg === "throne") { poly([[-w / 2, 224], [-w / 2, y + 14], [-w / 2 - 4, y + 10], [-w / 4, y], [0, y - 26], [w / 4, y], [w / 2 + 4, y + 10], [w / 2, y + 14], [w / 2, 224]]); ctx.fill(); }
          else { ctx.fillRect(-w / 2, y, w, 240); if (i % 2) { ctx.fillRect(-w / 4, y - 8, w / 2, 10); ctx.fillRect(-0.6, y - 26, 1.2, 20); disc(0, y - 26, 1.6); ctx.fillStyle = "#ff5a7a"; ctx.fill(); } }
          const W2 = mulberry(i * 91 + k * 7); for (let wy = y + 8; wy < 216; wy += 8) for (let wx = -w / 2 + 4; wx < w / 2 - 4; wx += 7) if (W2() < (k === 2 ? 0.32 : 0.45)) { ctx.fillStyle = rgba(th.bg === "throne" ? "#ff5a4a" : ["#ffe14a", "#5cf4ff", "#ff8ad8"][W2() * 3 | 0], 0.25 + k * 0.25); ctx.fillRect(wx, wy, 3, 4); }
        }); });
      })); break;
    case "clouds":
      [[0.06, 5, 0.6, 130, "#ffffff", 0.55], [0.16, 5, 1, 160, "#ffffff", 0.85], [0.3, 4, 1.5, 200, "#eaf6ff", 1]].forEach(([sp, n, s, yb, c, al], k) => layer(sp, () => {
        if (k === 1) tw(3, (x, r) => rep(x, () => { const y = 92 + r * 46; blob([[-34, y], [0, y - 5], [34, y], [20, y + 14], [4, y + 36, 1], [-14, y + 16]]); ctx.fillStyle = cel(["#c89a70", "#a87a5a", "#7a5548"], -20, y, 20, y + 30); ctx.fill(); blob([[-36, y + 1], [-20, y - 6], [0, y - 5], [22, y - 7], [36, y + 1], [20, y + 5], [0, y + 3], [-20, y + 6]]); ctx.fillStyle = "#7ad85a"; ctx.fill(); for (const d of [-14, 10]) { ctx.fillStyle = "#7a5548"; ctx.fillRect(d - 1, y - 14, 2, 10); disc(d, y - 18, 7); ctx.fillStyle = "#4fb84a"; ctx.fill(); disc(d - 2, y - 20, 4); ctx.fillStyle = "#8fe85a"; ctx.fill(); } }));
        ctx.globalAlpha = al; tw(n, (x, r) => rep(x, () => { const y = yb - r * 90 + (k === 2 ? 20 : 0); const puffs = [[-22, 0, 11], [-8, -7, 15], [10, -5, 13], [24, 1, 10]]; ctx.fillStyle = mix(c, "#9fc8f0", 0.45); for (const p of puffs) { disc(p[0] * s, y + p[1] * s + 3, p[2] * s); ctx.fill(); } ctx.fillStyle = c; for (const p of puffs) { disc(p[0] * s, y + p[1] * s, p[2] * s * 0.94); ctx.fill(); } })); ctx.globalAlpha = 1;
      })); break;
    case "sea":
      layer(0.1, () => { fillRidge(ridge(R, 150, 30), rgba(f1, 0.9), f1, 100); });
      layer(0.24, () => { const f = ridge(R, 174, 18); fillRidge(f, f2, f3, 140); tw(5, (x, r, i) => rep(x, () => { const y = f(x) + 6, c = ["#c05a9a", "#5a7ad8", "#d8885a"][i % 3]; ctx.strokeStyle = mix(c, f2, 0.45); ctx.lineCap = "round"; const br = (x0, y0, a, l, w) => { if (l < 5) return; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); br(x1, y1, a - 0.5, l * 0.72, w * 0.72); br(x1, y1, a + 0.45, l * 0.72, w * 0.72); }; br(0, y, -Math.PI / 2, 16 + r * 10, 6); })); });
      layer(0.48, () => { const f = ridge(R, 200, 10); tw(13, (x, r) => rep(x, () => { ctx.beginPath(); const h = 40 + r * 60; ctx.moveTo(-3, 224); for (let k = 0; k <= 10; k++) ctx.lineTo(-3 + Math.sin(k * 0.9 + r * 6) * 5 + k * 0.3, 214 - h * k / 10); for (let k = 10; k >= 0; k--) ctx.lineTo(3 + Math.sin(k * 0.9 + r * 6) * 5 - k * 0.2, 214 - h * k / 10); ctx.fillStyle = mix(f3, "#1f8a6a", 0.4); ctx.fill(); })); fillRidge(f, f3, mix(f3, "#04102a", 0.4), 180); }); break;
    case "trees":
      layer(0.1, () => { fillRidge(ridge(R, 120, 22), mix(f1, "#d8f0a0", 0.5), f1, 90); });
      [[0.26, 8, 0.8, f1, f2], [0.5, 5, 1.25, f2, f3]].forEach(([sp, n, s, a, b], k) => layer(sp, () => {
        tw(n, (x, r) => rep(x, () => { const h = (120 + r * 40) * s, w = 7 * s; ctx.fillStyle = mix(b, "#3a2020", 0.4); poly([[-w, 224], [-w * 0.55, 224 - h], [w * 0.55, 224 - h], [w * 1.1, 224]]); ctx.fill(); ctx.fillRect(0, 224 - h * 0.6, 20 * s, 3 * s); for (const [dx, dy, q, c] of [[-20, 0, 22, b], [18, -4, 24, b], [0, -20, 28, b], [-14, -8, 16, a], [8, -26, 17, a], [24, -12, 10, a]]) { disc(dx * s, 224 - h + dy * s, q * s, q * s * 0.86); ctx.fillStyle = c; ctx.fill(); } }));
        if (k) { fillRidge(ridge(R, 206, 7), f3, mix(f3, "#0c2020", 0.4), 190); }
      })); break;
    case "mesa":
      [[0.1, 4, 90, f1], [0.24, 4, 74, f2], [0.48, 5, 34, f3]].forEach(([sp, n, H, col], k) => layer(sp, () => { tw(n, (x, r) => rep(x, () => { const h = H + r * 40, w = 34 + r * 30, y = 224 - h; blob([[-w - 14, 226, 1], [-w - 4, y + h * 0.5], [-w * 0.8, y + 6], [-w * 0.7, y, 1], [w * 0.7, y - 2, 1], [w * 0.82, y + 8], [w + 6, y + h * 0.55], [w + 16, 226, 1]], 0.12); const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, mix(col, "#ffb87a", 0.35)); g.addColorStop(0.4, col); g.addColorStop(1, mix(col, "#1a0a2a", 0.3)); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(255,220,170,0.13)"; for (let i = 0; i < 6; i++) ctx.fillRect(-90, y + 10 + i * 17 + (i % 2) * 3, 190, 5); ctx.restore(); })); fillRidge(ridge(R, 208 - (2 - k) * 14, 6), col, mix(col, "#1a0a2a", 0.4), 190); })); break;
    case "castle":
      layer(0.08, () => { fillRidge(ridge(R, 150, 20, true), f1, f2, 110); });
      layer(0.24, () => { tw(3, (x, r, i) => rep(x, () => { ctx.fillStyle = f2; for (const [dx, w, h] of [[-34, 18, 74], [0, 28, 104 + r * 16], [32, 16, 64], [16, 60, 40], [-18, 50, 48]]) { const y = 224 - h - 10; ctx.fillRect(dx - w / 2, y, w, h + 20); if (h > 60) { poly([[dx - w / 2 - 4, y], [dx, y - w * 1.25], [dx + w / 2 + 4, y]]); ctx.fill(); } else for (let q = 0; q < w; q += 8) ctx.fillRect(dx - w / 2 + q, y - 5, 5, 6); } ctx.fillStyle = "#ffcf5a"; for (const [a, b] of [[-34, 170], [0, 140], [0, 164], [32, 178], [-10, 190], [12, 192]]) { rrect(a - 2, b, 4, 6, 2); ctx.fill(); glow(a, b + 3, 9, "#ffb52e", 0.4); } })); });
      layer(0.48, () => { tw(6, (x, r, i) => rep(x, () => { ctx.strokeStyle = f3; ctx.lineCap = "round"; const br = (x0, y0, a, l, w) => { if (l < 6) return; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); br(x1, y1, a - 0.45 - r * 0.2, l * 0.7, w * 0.65); br(x1, y1, a + 0.5, l * 0.68, w * 0.65); }; br(0, 224, -Math.PI / 2 + (r - 0.5) * 0.3, 34 + r * 14, 8); })); fillRidge(ridge(R, 206, 7), f3, "#0a0618", 190); }); break;
  }
  return (bgMemo[id] = { sky, lay, live });
}
const vign = mk(SW, SH); function drawVign() { const g = vign.getContext("2d"), q = g.createRadialGradient(128, 108, 90, 128, 112, 190); q.addColorStop(0, "rgba(12,6,32,0)"); q.addColorStop(1, "rgba(12,6,32,0.55)"); g.clearRect(0, 0, SW, SH); g.fillStyle = q; g.fillRect(0, 0, SW, SH); }
drawVign();
function drawBackdrop(th, id, camx) {
  const b = makeBg(th, id); if (b.scene) { drawScene(b, camx); return; } ctx.drawImage(b.sky, 0, 0, VW, SH);
  for (const l of b.lay) { const drift = th.bg === "clouds" ? frame * l.sp * 0.6 : 0, o = ((camx * l.sp + drift) % BGW + BGW) % BGW; ctx.drawImage(l.c, -o, 0, BGW, SH); if (o > BGW - VW) ctx.drawImage(l.c, BGW - o, 0, BGW, SH); }
  for (const l of b.live) { let x = ((l.x - camx * l.sp) % BGW + BGW) % BGW; if (x > VW + 60) x -= BGW; if (x > -60) drawLive(l, x); }
}
/* 떠다니는 불씨, 눈, 꽃잎… */
function drawAmbient(th, camx, front) {
  const n = LITE > 1 ? (front ? 0 : 6) : LITE ? (front ? 4 : 10) : front ? 9 : 18;
  for (let i = 0; i < n; i++) {
    const s = i * 137.5 + (front ? 60 : 0), sp = 0.5 + (i % 5) * 0.16, par = front ? 1.25 : 0.6; let x, y, t = frame;
    const X = v => ((v - camx * par) % (VW + 34) + VW + 34) % (VW + 34) - 16, Y = v => (v % 250 + 250) % 250 - 12;
    switch (th.amb) {
      case "ember": x = X(s * 3 + Math.sin(t * 0.02 + i) * 14); y = Y(s - t * sp); glow(x, y, 4 + i % 3, "#ff8a2e", 0.7 + 0.3 * Math.sin(t * 0.1 + i)); ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x - 0.5, y - 0.5, 1, 1); break;
      case "snow": x = X(s * 3 + Math.sin(t * 0.015 + i) * 18 - t * 0.2); y = Y(s + t * sp); ctx.fillStyle = "rgba(255,255,255,0.85)"; disc(x, y, 0.7 + (i % 3) * 0.45); ctx.fill(); break;
      case "leaf": x = X(s * 3 - t * (th.wind ? 1.3 : 0.4)); y = Y(s + t * sp * 0.7 + Math.sin(t * 0.03 + i) * 12); at(x, y, t * 0.04 + i, () => { blob([[-2.4, 0, 1], [0, -1.1], [2.4, 0, 1], [0, 1.1]]); ctx.fillStyle = i % 2 ? "#ffd8ec" : "#c8f08a"; ctx.fill(); }); break;
      case "bubble": x = X(s * 3 + Math.sin(t * 0.03 + i) * 5); y = Y(s - t * sp * 0.8); disc(x, y, 1 + i % 3 * 0.8); ctx.strokeStyle = "rgba(220,255,255,0.55)"; ctx.lineWidth = 0.6; ctx.stroke(); break;
      case "spark": x = X(s * 3); y = Y(s * 1.7 - t * sp * 0.3); if ((t + i * 13) % 60 < 12) { glow(x, y, 5, "#5cf4ff", 0.8); ctx.fillStyle = "#fff"; ctx.fillRect(x - 0.4, y - 1.6, 0.8, 3.2); } break;
      case "dust": x = X(s * 3 - t * 0.5); y = Y(s + Math.sin(t * 0.02 + i) * 8); ctx.fillStyle = "rgba(255,225,180,0.3)"; disc(x, y, 1 + i % 3); ctx.fill(); break;
      case "wisp": x = X(s * 3 + Math.sin(t * 0.012 + i) * 24); y = Y(s + Math.sin(t * 0.017 + i * 2) * 20); glow(x, y, 7, i % 2 ? "#a88cff" : "#ff8ad8", 0.35 + 0.3 * Math.sin(t * 0.05 + i)); break;
    }
  }
}

/* ============ 등장인물과 탄 그리기 ============ */
function drawPlayer() {
  const p = player; if (state === "dying") return;
  const x = p.x + p.w / 2 - cam.x, y = p.y + p.h;
  if (state === "ready" && st < 60) { // 별똥별을 타고 내려오는 등장 장면
    const k = Math.min(1, st / 34), sy = lerp(-30, y - 12, k * k);
    if (k < 1) { for (let i = 0; i < 9; i++) glow(x - i * 0.6, sy - i * 8, 13 - i, i < 3 ? "#ffffff" : "#ff8a2a", 0.8 - i * 0.07); star(x, sy, 10, 4.6, 5, frame * 0.3); paint(cel(GOLD, x, sy - 8, x, sy + 8), 1.4); }
    else { glow(x, y - 12, 40 * (1 - (st - 34) / 30), "#fff3bd", 1); drawHero(p, x, y, 1, st < 44 && (st >> 1) % 2); }
    return;
  }
  for (const g of ghosts) { const q = { onGround: false, face: g.face, pose: g.pose, phase: g.phase, weapon: g.weapon, bl: g.bl, scarf: null, charge: 0, shootAnim: 0 }; ctx.save(); ctx.globalAlpha = g.life / 34; const o = OV; OV = p.awake > 0 ? "#ffd23a" : AR.leg && ARMORS[AR.set] ? { meteor: "#3a9aff", aurora: "#ff9af0", nova: "#ff7a2a" }[AR.set] : WEAPONS[g.weapon].O; ctx.translate(g.x - cam.x, g.y); ctx.scale(g.face, 1); heroBody(q, heroCol(g.weapon), frame); OV = o; ctx.restore(); }
  if (pw("aurora", "body") && p.shCd <= 0) { const a = ctx.globalAlpha; ctx.globalAlpha = 0.3 + 0.12 * Math.sin(frame * 0.1); ctx.strokeStyle = "#ffb0f4"; ctx.lineWidth = 1.2; disc(x, y - p.h * 0.62, 17, p.h * 0.62 + 6); ctx.stroke(); ctx.globalAlpha = a; }
  if (p.inv > 0 && p.stun <= 0 && !p.met && !p.br && (frame >> 2) % 2) ctx.globalAlpha = 0.35;
  p.win = !!(boss && boss.dead && boss.deadT > 90);
  if (p.charge > CH_MID) glow(x, y - 13, 20 + (p.charge >= CH_BIG ? 7 : 0) + Math.sin(frame * 0.5) * 3, p.charge >= CH_BIG ? "#fff3bd" : WEAPONS[p.weapon].O, 0.75);
  drawHero(p, x, y, 1, p.stun > 0 && (frame >> 1) % 2);
  ctx.globalAlpha = 1;
}
const SPECIAL = new Set("sonic pillars icicles strike strike3 strikeRun feathers featherRain bubbles arms homing scythes leafRain shock starRain darkRing echo gust tornado rockThrow".split(" ")); // 특별 기술 자세로 그릴 공격
function drawBoss() {
  const b = boss; if (!b || b.gone || !b.vis || b.tele > 0) return;
  const w = b.wind > 0 ? ease(1 - b.wind / b.windMax) : b.intro ? b.anim : 0, x = b.x + b.w / 2 - cam.x + (b.dead ? Math.sin(frame * 1.5) * 1.6 : 0);
  const A = { t: frame, wind: b.dead ? 0 : w, atk: ease(b.atk), air: !b.fly && !b.onGround, vy: b.vy, dash: b.dashing || b.diving > 0, rage: b.rage, fury: b.fury, ph: b.ph, run: b.onGround && Math.abs(b.vx) > 0.25, hurt: b.dead || b.hurtT > 4, roar: b.intro ? b.roar > 0 : b.roarT > 0, sp: SPECIAL.has(b.act || b.last) || !!b.land, sq: b.sq || 0 };
  const art = b.phase === 2 ? "core" : b.def.art, white = b.hitT > 0 || (b.dead && (frame >> 2) % 2);
  let y = b.y + b.h; if (b.phase === 2) { y += 3; const a = Math.atan2(player.y + 10 - b.y - 18, player.x - b.x - 18); A.lookX = Math.cos(a); A.lookY = Math.sin(a); }
  if (b.wind > 0) glow(x, b.y + b.h * 0.5, 30 + w * 12, b.def.col, w * 0.7);
  drawBossArt(art, x, y, b.phase === 2 ? 1 : b.face, 1, A, white ? "#ffffff" : null);
  drawQuip(b, x);
  if (b.wind > 6 && b.act && WIND[b.act] > 14 && (frame >> 2) % 2) T("!", x, b.y - 26, { size: 15, align: "center", color: "#ffe14a", ink: "#a8143a" });
}
function crystal(x, y, r, c, rot) { at(x, y, rot, () => { poly([[r * 1.35, 0], [r * 0.2, -r * 0.7], [-r, 0], [r * 0.2, r * 0.7]]); paint(cel(["#ffffff", c, dark(c, 0.3)], 0, -r, 0, r), 1); }); }
function swirl(x, y, h, w, c) { for (let i = 0; i < 6; i++) { const k = i / 5; disc(x + Math.sin(frame * 0.35 + i * 0.9) * 2.4, y - h * k, w * (0.25 + k * 0.75), 2.3); paint(i % 2 ? c : "#ffffff", 0.9); } }
function drawPelletArt(x, y, d, el) { const E = elC(el, "", "#ffd34d", "#c4460c"); glow(x, y, 9, E[1], 0.8); blob([[x + d * 5, y], [x + d, y - 2.6], [x - d * 6, y, 1], [x + d, y + 2.6]]); paint(E[1], 0.9, E[2]); disc(x + d * 1.4, y, 1.6, 1.2); paint("#ffffff", 0); }
function drawProjectiles() {
  for (const b of pBullets) {
    const x = b.x - cam.x + b.w / 2, y = b.y + b.h / 2, d = b.vx < 0 ? -1 : 1, t = frame;
    turnDraw(b, () => { switch (b.kind) {
      case "meteor": case "wisp": case "aurora": case "comet": case "quake": case "nova": case "slug": case "needle": case "flare": case "ram": drawArmorShot(b, x, y, d, t); break;
      case "slash": case "wave": case "arrow": case "arrowbig": case "shell": case "shellbig": case "blast": case "jab": case "orb": drawCrewShot(b, x, y, d, t); break;
      case "br": drawBreathShot(b, x, y, t); break;
      case "kick": case "flail": drawCrewShot(b, x, y, d, t); break;
      case "pellet": drawPelletArt(x, y, d, b.el); if (b.el) elSpark(x, y, 7, b.el, t); break;
      case "mid": glow(x, y, 16, b.el ? WEAPONS[b.el].O : "#5fb8ff", 0.8); fx(FXEL[b.el] || "laser", x + d * 6, y, b.el ? 24 : 20, { d, hd: 1 }); break;
      case "charged": glow(x, y, 32, b.el ? WEAPONS[b.el].O : "#4f9aff", 0.9); fx(FXEL[b.el] || "laser", x + d * 12, y, (b.el ? 44 : 38) + Math.sin(t * 0.9) * 2, { d, hd: 1 }); break;
      case "flame": { const s = b.s || 1; glow(x, y, 20 * s, "#ff7a1f", 0.7); fx("fire", x, y - 3 * s, (27 + Math.sin(t * 0.8) * 2) * s, { d, hd: 1 }); fx("fire", x - d * 8 * s, y - 5 * s, 19 * s, { d, r: -0.5, a: 0.7 }); break; }
      case "ice": glow(x, y, 12 * (b.s || 1), "#8fe0ff", 0.6); fxAim("ice", x, y, 19 * (b.s || 1), b.vx, b.vy); break;
      case "bolt": glow(x, y, 17 * (b.s || 1), "#ffe14a", 0.8); fx("bolt", x + d * 5, y, (30 + (t % 3) * 5) * (b.s || 1), { d, hd: 1 }); break;
      case "skybolt": if (!(b.wait > 0)) { const k = clamp(b.life / 7, 0, 1); ctx.globalAlpha = k; drawStrike(x, b.h, k); ctx.globalAlpha = 1; } break;
      case "tornado": glow(x, y, 20 * (b.s || 1), "#5fe0a0", 0.4); fx("wind", x, y - 2, 40 * (b.s || 1), { d: (t >> 2) % 2 ? 1 : -1, r: Math.sin(t * 0.3) * 0.08 }); break;
      case "bubble": glow(x, y, 12 * (b.s || 1), "#5f9aff", 0.5); fxAim("water", x, y, 21 * (b.s || 1), b.vx, b.vy * 0.6); break;
      case "leafOrbit": if (Math.abs(((b.a + 0.01) % TAU) - 0) < 9 && b === pBullets.find(q => q.kind === "leafOrbit")) fx("leaf", player.x + 6 - cam.x, player.y + player.h - 12, 72, { r: t * 0.13, a: 0.8 }); fx("leaf", x, y, 17, { r: t * 0.3 }); break;
      case "leafShot": glow(x, y, 12, "#8fe04a", 0.5); fx("leaf", x, y, 26, { r: t * 0.4 }); break;
      case "rock": fxAim("rock", x, y, 30 * (b.s || 1), b.vx, b.vy); break;
      case "pebble": fx("rock", x, y, 15, { r: t * 0.3 }); break;
      case "ring": if (b.wait > 0) break; glow(x, y, b.h * 0.7, "#a45cff", 0.4); fx("shadow", x, y, b.h * 1.7, { d }); break;
    } });
  }
  for (const b of eBullets) {
    const x = b.x - cam.x, y = b.y, r = b.r, t = frame, d = b.vx < 0 ? -1 : 1;
    switch (b.kind) {
      case "flame": glow(x, y, r * 2.4, "#ff5a1f", 0.7); fxAim("fire", x, y, r * 4.4, b.vx, b.vy || 0); break;
      case "ice": glow(x, y, r * 2, "#5fc8ff", 0.5); fxAim("ice", x, y, r * 4, b.vx, b.vy); break;
      case "bolt": glow(x, y, r * 2.8, "#5cf4ff", 0.8); fxAim("bolt", x, y, r * 5, b.vx, b.vy); disc(x, y, r * 0.6); paint("#ffffff", 0); break;
      case "tornado": fx("wind", x, y - r * 0.3, r * 3.4, { d: (t >> 2) % 2 ? 1 : -1 }); break;
      case "bubble": glow(x, y, r * 2, "#ff8ad8", 0.35); fxAim("water", x, y, r * 3.6, b.vx, b.vy); break;
      case "leaf": glow(x, y, r * 2, "#c8ff5a", 0.45); fx("leaf", x, y, r * 4, { r: t * 0.35 }); break;
      case "slash": at(x, y, Math.atan2(b.vy, b.vx), () => { glow(0, 0, r * 2.2, "#8affc0", 0.7); blob([[-r * 0.5, -r * 1.3, 1], [r * 0.9, -r * 0.4], [r * 0.9, r * 0.4], [-r * 0.5, r * 1.3, 1], [r * 0.25, 0]]); paint("#eafff4", 1, "#2a9a6a"); }); break;
      case "feather": glow(x, y, r * 2, "#ffcf8a", 0.4); at(x, y, Math.atan2(b.vy, b.vx), () => { blob([[r * 2.1, 0, 1], [r * 0.6, -r * 0.75], [-r * 1.3, -r * 0.6], [-r * 2, 0, 1], [-r * 1.3, r * 0.6], [r * 0.6, r * 0.75]]); paint(cel(["#f0b878", "#a85f30", "#5a2c18"], 0, -r, 0, r), 1); blob([[r * 2.1, 0, 1], [r * 0.9, -r * 0.62], [r * 0.5, 0, 1], [r * 0.9, r * 0.62]]); ctx.fillStyle = "#fff2d8"; ctx.fill(); seam([[-r * 2.3, 0], [r * 1.7, 0]], "#ffe6c0", 0.7); seam([[-r * 0.5, -r * 0.6], [-r * 0.1, 0]], "#5a2c18", 0.5); seam([[-r * 0.9, r * 0.55], [-r * 0.5, 0]], "#5a2c18", 0.5); }); break;
      case "rock": fxAim("rock", x, y, r * 3.4, b.vx, b.vy); break;
      case "ring": glow(x, y, r * 2, "#a45cff", 0.5); fxAim("shadow", x, y, r * 3.4, b.vx, b.vy); break;
      case "star": glow(x, y, r * 3, "#ff5a7a", 0.7); star(x, y, r * 1.3, r * 0.55, 5, t * 0.2); paint(cel(["#fff3bd", "#ffb52e", "#e0480e"], x, y - r, x, y + r), 1.2); break;
      case "dark": glow(x, y, r * 2.6, "#ff2a5a", 0.75); disc(x, y, r); paint("#2a0a2c", 1.3, "#ff5a7a"); disc(x - r * 0.25, y - r * 0.25, r * 0.4); paint("#ffd0dc", 0); break;
      case "wave": for (const [q, h, w] of [[-1.5, 1.5, 2], [-0.6, 2.4, 5], [0.5, 3.2, 0]]) fx("rock", x + d * r * q, y + r - r * h * 0.42 - Math.abs(Math.sin(t * 0.5 + w)) * 2, r * h, { r: d * (0.5 + Math.sin(t * 0.4 + w) * 0.3), hd: 1 }); if (state === "play" && t % 3 === 0) dust(b.x - d * r, y + r, -d); break;
      case "bomb": disc(x, y, r); paint(cel(["#7a78a0", "#2f2c50", "#1a1838"], x - r, y - r, x + r, y + r), 1.3); glow(x, y - r - 1, 6, "#ffb52e", (t >> 2) % 2 ? 1 : 0.5); break;
      case "chalk": case "check": case "book": case "paper": drawTeacherShot(b, x, y, r, t); break;
      default: glow(x, y, r * 2.8, "#ff5a5a", 0.8); disc(x, y, r); paint("#ff5a5a", 1, "#7a1030"); disc(x, y, r * 0.5); paint("#ffffff", 0);
    }
  }
}
/* 문어 대빵의 촉수: 바닥에서 솟아올라 휘청거려요 */
function tentacle(h, x, fl) {
  if (h.t < 34) { const k = h.t / 34; disc(x, fl - 1, 5 + k * 7, 1.4 + k); ctx.fillStyle = rgba("#ff5ac0", 0.35 + 0.35 * ((frame >> 2) % 2)); ctx.fill(); for (let i = 0; i < 3; i++) { disc(x + Math.sin(h.t * 0.3 + i * 2) * 6, fl - 3 - ((h.t * 0.6 + i * 6) % 16), 1.2 + i * 0.4); ctx.strokeStyle = "#ffd0f0"; ctx.lineWidth = 0.6; ctx.stroke(); } return; }
  const k = ease(Math.min(1, (h.t - 33) / 6)) * Math.min(1, (66 - h.t) / 8), H = 78 * Math.max(0.02, k), L = [], R = [], S = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, a = Math.sin(h.t * 0.22 + u * 4.2) * 7 * u * u + Math.sin(u * 3) * 3, w = 8.4 * (1 - u * 0.86); L.push([x + a - w, fl + 3 - H * u]); R.unshift([x + a + w, fl + 3 - H * u]); if (i < 9) S.push([x + a - w * 0.45, fl - H * u - 2, w * 0.3]); }
  glow(x, fl - H * 0.5, H * 0.6, "#ff4ab0", 0.5); ctx.save(); ctx.beginPath(); ctx.rect(x - 40, -20, 80, fl + 20); ctx.clip(); blob([...L, ...R]); paint(cel(["#f07ac8", "#b02a80", "#5a1248"], x - 8, 0, x + 8, 0), 1.5); for (const [a, b, r] of S) { disc(a, b, r, r * 0.8); paint("#ffc8ea", 0.5, "#8a1c62"); } ctx.restore();
}
function drawHazards() {
  const fl = 12 * TILE;
  for (const h of hazards) {
    const x = h.x - cam.x; drawTeacherHazard(h);
    if (h.type === "strike") {
      if (h.t < 0) continue;
      if (h.t < 38) { ctx.fillStyle = rgba("#ffe14a", 0.1 + 0.16 * ((frame >> 2) % 2)); ctx.fillRect(x - 9, 0, 18, fl); disc(x, fl - 1, 12 * (1 - h.t / 60), 2.4); ctx.strokeStyle = "#ffe14a"; ctx.lineWidth = 1.2; ctx.stroke(); }
      else { const k = 1 - Math.max(0, h.t - 46) / 12; ctx.globalAlpha = k; drawStrike(x, fl, k); ctx.globalAlpha = 1; }
    } else if (h.type === "pillar") {
      if (h.t < 0) continue;
      if (h.k === "arm") { tentacle(h, x, fl); continue; }
      if (h.t < 34) { glow(x, fl, 16, "#ff7a1f", 0.4 + h.t / 60); disc(x, fl - 1, 10, 2); ctx.fillStyle = "#ffb52e"; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; }
      else { const k = Math.min(1, (h.t - 33) / 5) * Math.min(1, (66 - h.t) / 9), H = 74 * k; glow(x, fl - H / 2, H * 0.7, "#ff7a1f", 0.7); fx("fire", x, fl + 4, 44 + Math.sin(frame * 0.6) * 3, { r: -Math.PI / 2, W: Math.max(4, H * 2), a: 1 }); fx("fire", x, fl + 2, 26, { r: -Math.PI / 2, W: Math.max(4, H * 1.3), d: -1 }); }
    } else if (h.type === "laser") {
      if (h.t < 48) { ctx.fillStyle = rgba("#ff3a5a", 0.12 + 0.2 * ((frame >> 2) % 2)); ctx.fillRect(0, h.y - 6, VW, 12); ctx.fillStyle = "#ff3a5a"; ctx.fillRect(0, h.y - 0.5, VW, 1); }
      else { const k = 1 - Math.max(0, h.t - 64) / 8, w = 8 * k; for (let i = 0; i * 32 < VW + 20; i++) glow(i * 32, h.y, 24, "#ff3a5a", 0.8 * k); ctx.fillStyle = "#ff5a7a"; ctx.fillRect(0, h.y - w, VW, w * 2); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, h.y - w * 0.45, VW, w * 0.9); if (curDef.final) ico("i_redpen", clamp((h.t - 46) / 8, 0, 1) * (VW - 60) + 24, h.y - 3, 22, 1, 0.12); }
    } else if (h.type === "rockwarn" && h.t > 0) { const k = h.t / 38; disc(x, fl - 1, 4 + k * 6, 1 + k * 1.4); ctx.fillStyle = rgba("#150d30", 0.3 + k * 0.4); ctx.fill(); if ((frame >> 2) % 2) { poly([[x - 4, 6], [x + 4, 6], [x, 12]]); paint("#ffe14a", 1); } }
  }
}
function drawParts() {
  for (const q of parts) {
    const x = q.x - cam.x, y = q.y, k = clamp(q.life / (q.max || 30), 0, 1);
    if (q.orb) { glow(x, y, 13, q.color, 0.9 * k); for (let i = 3; i > 0; i--) { ctx.globalAlpha = k * 0.22 * (4 - i); star(x - q.vx * i * 2.2, y - q.vy * i * 2.2, 5 - i, 2 - i * 0.4, 4, q.life * 0.12); ctx.fillStyle = q.color; ctx.fill(); } ctx.globalAlpha = 1; star(x, y, 5.4 * (0.4 + k * 0.6), 1.7, 4, q.life * 0.12); ctx.fillStyle = "#ffffff"; ctx.fill(); }
    else if (q.ring) { ctx.strokeStyle = q.color; ctx.globalAlpha = k; ctx.lineWidth = 0.6 + k * 2.6; disc(x, y, q.ring * (1 - k * k)); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (q.streak) { ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(x, y, 22, 0.7); }
    else if (q.bubble) { disc(x, y, 1.8); ctx.strokeStyle = q.color; ctx.lineWidth = 0.6; ctx.stroke(); }
    else if (q.dust) { ctx.globalAlpha = 0.5 * k; disc(x, y, (1.4 + (1 - k) * 3.2) * (q.big || 1)); ctx.fillStyle = q.color; ctx.fill(); ctx.globalAlpha = 1; }
    else if (q.spark) { star(x, y, 2 + (1 - k) * 7, 1.4 * k + 0.2, 4, 0.4); ctx.fillStyle = q.color; ctx.fill(); glow(x, y, 10, q.color, k * 0.8); }
    else if (q.chunk) { at(x, y, q.life * 0.3, () => { ctx.fillStyle = q.color; poly([[-q.size, -q.size * 0.6], [q.size * 0.7, -q.size], [q.size, q.size * 0.5], [-q.size * 0.5, q.size]]); paint(q.color, 0.8); }); }
    else if (q.px) { ctx.globalAlpha = k; ctx.fillStyle = q.color; ctx.fillRect(x - q.size, y - q.size, q.size * 2, q.size * 2); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = Math.min(1, k * 2); disc(x, y, q.size * (0.4 + k * 0.6)); ctx.fillStyle = q.color; ctx.fill(); ctx.globalAlpha = 1; }
  }
}
function drawPickup(k) {
  if (k.life > 0 && k.life < 90 && (frame >> 2) % 2) return;
  const x = k.x + k.w / 2 - cam.x, y = k.y + k.h / 2 + (k.fix ? Math.sin(frame * 0.08 + k.x) * 1.2 : 0); if (x < -20 || x > VW + 20) return;
  if (k.kind === "part") { drawCapsule(k, x, y); return; }
  const T2 = frame * 0.08 + k.x, big = k.amt > 6;
  if (k.kind === "bit") { glow(x, y, 9, "#ffd34d", 0.5); const c = Math.cos(T2); ico("i_star", x, y, 10.5, (c < 0 ? -1 : 1) * Math.max(0.25, Math.abs(c))); }
  else if (k.kind === "seed" || k.kind === "heart") drawBigHeart(x, y);
  else if (k.kind === "goal") { glow(x, y, 46, "#ffd34d", 0.75); rays(x, y, "#ffd34d", 0.5); for (let i = 0; i < 6; i++) glow(x + Math.cos(frame * 0.05 + i) * 24, y + Math.sin(frame * 0.05 + i) * 24, 5, "#ffffff", 0.9); ico("i_coin", x, y, 34, 1, Math.sin(frame * 0.05) * 0.12); }
  else if (k.kind === "hp") { glow(x, y, big ? 17 : 10, "#ff4a7a", 0.55 + 0.15 * Math.sin(T2)); ico(big ? "i_heartbig" : "i_heart", x, y - (big ? 2 : 0), big ? 18 : 11, 1 + Math.sin(T2 * 1.4) * 0.05); }
  else { glow(x, y, big ? 16 : 10, "#5fc8ff", 0.55 + 0.15 * Math.sin(T2)); ico(big ? "i_canbig" : "i_can", x, y - (big ? 3 : 0.5), big ? 19 : 12.5); }
}
function drawWorld() {
  const th = stage.th; cam.x = Math.round(cam.x * SC) / SC;
  drawBackdrop(th, stage.def.theme, cam.x + bgShift); drawAmbient(th, cam.x + bgShift, false); drawZoneBack(); ctx.imageSmoothingQuality = "low";
  for (const b of beams) {
    const x = b.x - cam.x; if (x < -30 || x > VW + 30) continue;
    if (b.on) { for (let i = 0; i < 6; i++) glow(x + 4, 14 + i * 36, 26, "#5cf4ff", 0.55); for (const [w, c] of [[6, "#8ff4ff"], [2.4, "#ffffff"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); const R = mulberry((frame >> 1) + b.phase); for (let y = 8; y <= 192; y += 12) ctx.lineTo(x + 4 + (y < 12 || y > 186 ? 0 : (R() - 0.5) * 7), y); ctx.stroke(); } }
    else if (b.warn) { ctx.fillStyle = rgba("#5cf4ff", (frame >> 2) % 2 ? 0.35 : 0.12); ctx.fillRect(x + 2, 8, 4, 184); }
  }
  drawTiles();
  for (const b of beams) { const x = b.x - cam.x; for (const [y, s] of [[0, 1], [192, -1]]) { ctx.save(); ctx.translate(x + 4, y); ctx.scale(1, s); blob([[-8, -1, 1], [8, -1, 1], [6, 6], [3, 9, 1], [-3, 9, 1], [-6, 6]]); paint(cel(["#cfd6f0", "#8a92b8", "#4a5078"], -7, 0, 7, 0), 1.4); disc(0, 5, 2); paint(b.on || b.warn ? "#5cf4ff" : "#2a2c50", 0.8); ctx.restore(); } }
  for (const s of springs) { const x = s.x + 8 - cam.x, h = s.t > 0 ? 15 + 8 * Math.sin(s.t / 14 * Math.PI) : 15; if (x < -20 || x > VW + 20) continue; glow(x, s.y + 4, 15, "#7af4ff", s.t > 0 ? 0.4 + s.t / 24 : 0.4); ctx.save(); ctx.translate(x, s.y + 10.4); ctx.scale(1.06, h / 15); ico("i_spring", 0, -7.5, 15); ctx.restore(); }
  for (const i of icicles) { if (i.gone) continue; const j = i.t && i.t < 22 ? Math.sin(frame * 1.8) * 0.9 : 0; at(i.x + 5 - cam.x + j, i.y, 0, () => { poly([[-5.4, -0.6], [5.4, -0.6], [1.4, 12], [0, 18.4], [-1.8, 11]]); paint(cel(["#ffffff", "#a8e0ff", "#4f9ae0"], -4, 0, 5, 2), 1.3); }); }
  for (const m of movers) { if (m.worm !== undefined) continue; const x = m.x - cam.x, n = Math.max(1, Math.round(m.w / 48)), w = m.w / n; for (let i = 0; i < n; i++) { const X = x + w * (i + 0.5); if (X < -40 || X > VW + 40) continue; const f = 0.6 + 0.3 * Math.sin(frame * 0.3 + i); for (const d of [-0.33, 0.33]) glow(X + w * d, m.y + 15, 9, "#5cf4ff", f); ctx.save(); ctx.translate(X, m.y + 11); ctx.scale(w / 48, 1); ico("i_hover", 0, 0, 24); ctx.restore(); } }
  for (const f of flags) { const x = f.x + 1 - cam.x, y = f.y + 32.5; if (x < -40 || x > VW + 40) continue; if (f.on) { glow(x + 8, y - 28, 24, "#4fe0ff", 0.55); ico("i_beacon1", x + 6.4, y - 19, 38, 1 + Math.sin(frame * 0.12) * 0.03); } else ico("i_beacon0", x, y - 19, 38); }
  for (const s of signs) { const x = s.x + 8 - cam.x; if (x < -20 || x > VW + 20) continue; glow(x, s.y - 2, 15, "#7af4ff", 0.35 + 0.15 * Math.sin(frame * 0.08)); ico("i_sign", x, s.y + 2.4, 28); }
  ctx.imageSmoothingQuality = "low"; // 발판에 쓴 고급 줄이기가 뒤에 그리는 그림까지 새어 나가면 폰이 힘들어해요
  for (const k of pickups) drawPickup(k);
  for (const e of enemies) { if (e.type === "lava" && e.y >= e.y0) continue; const x = e.x + e.w / 2 - cam.x; if (x > -40 && x < VW + 40) drawEnemyArt(e, x, e.type === "diver" && !e.mode ? e.y0 + 14 : e.y + e.h, 1); }
  breathBack(); drawBoss(); drawPlayer(); drawHazards(); drawProjectiles(); breathFront(); drawParts(); drawZoneFront(); ctx.imageSmoothingQuality = "low"; drawAmbient(th, cam.x + bgShift, true);
  if (th.water) { ctx.fillStyle = "rgba(40,150,220,0.13)"; ctx.fillRect(0, 0, VW, SH); }
  if (th.dark) drawDarkness();
  drawCurtain();
  if (LITE < 2) ctx.drawImage(vign, 0, 0, VW, SH);
  if (state === "play") { let s = null; for (const q of signs) if (Math.abs(q.x - player.x) < 60 && (!s || Math.abs(q.x - player.x) < Math.abs(s.x - player.x))) s = q; if (s) inUI(0.5, 0, () => hint(s.seg === "start" ? (curDef.id === "final" || rush >= 0 ? "" : curDef.tip) : SIGNS[s.seg])); }
}
function hint(s) { if (!s) return; ctx.fillStyle = "rgba(12,6,32,0.72)"; rrect(20, 42, SW - 40, 17, 8); ctx.fill(); T(s, SW / 2, 45.5, { size: 10, align: "center", color: "#fff3bd", max: SW - 52, lw: 0.05 }); }
/* 넓은 화면에서 보스 방·무대 바깥을 어둡게 가려요 */
function drawCurtain() {
  const z = zoneOn(), zz = z && (z.kind === "climb" || z.kind === "train"); if (!zz && !cam.lock) return;
  const L = (zz ? z.L : roomL() - 16) - cam.x, R = (zz ? z.L + SW : roomR() + 16) - cam.x;
  for (const [x, w, d] of [[-4, L + 4, 1], [R, VW - R + 4, -1]]) { if (w <= 1) continue; ctx.fillStyle = "#0b0620"; ctx.fillRect(x, -4, w, SH + 8); ctx.fillStyle = "#160d38"; for (let y = 0; y < SH; y += 28) for (let k = 0; k * 28 < w + 28; k++) { const X = d > 0 ? L - 14 - k * 28 - (y / 28 % 2) * 14 : R + 14 + k * 28 + (y / 28 % 2) * 14; if (X < -14 || X > VW + 14 || (d > 0 ? X > L - 6 : X < R + 6)) continue; star(X, y + 14, 4, 1.8); ctx.fill(); }
    const e = d > 0 ? L : R, g = ctx.createLinearGradient(e, 0, e + d * 14, 0); g.addColorStop(0, "rgba(6,3,20,0.75)"); g.addColorStop(1, "rgba(6,3,20,0)"); ctx.fillStyle = g; ctx.fillRect(d > 0 ? e : e - 14, -4, 14, SH + 8); ctx.fillStyle = "#4a3f90"; ctx.fillRect(e - (d > 0 ? 1.4 : 0), -4, 1.4, SH + 8); }
}
const darkCv = mk(SW, SH), dctx = darkCv.getContext("2d");
function drawDarkness() {
  if (darkCv.width !== VW) darkCv.width = VW;
  dctx.globalCompositeOperation = "source-over"; dctx.clearRect(0, 0, VW, SH); const zl = zoneOn(), lp = zl && zl.kind === "lamp"; dctx.fillStyle = lp ? "rgba(6,2,20,0.95)" : "rgba(6,2,20,0.8)"; dctx.fillRect(0, 0, VW, SH); dctx.globalCompositeOperation = "destination-out";
  const light = (x, y, r) => { if (x < -r || x > VW + r) return; const g = dctx.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); dctx.fillStyle = g; dctx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (state !== "dying") light(player.x + 6 - cam.x, player.y + 10, (lp ? 34 : 92) + (player.charge > CH_MID ? 16 : 0)); if (lp) light(zl.lx - cam.x, zl.ly + 12, 92);
  for (const b of pBullets) light(b.x + b.w / 2 - cam.x, b.y + b.h / 2, b.wk === "bolt" ? 60 : b.charged ? 50 : 22);
  for (const b of eBullets) light(b.x - cam.x, b.y, 16);
  for (const h of hazards) if (h.type === "strike" && h.t >= 38) light(h.x - cam.x, 120, 120);
  for (const k of pickups) light(k.x + 4 - cam.x, k.y + 4, k.kind === "seed" || k.kind === "heart" ? 34 : 13);
  for (const f of flags) if (f.on) light(f.x + 8 - cam.x, f.y + 8, 44);
  for (const e of enemies) light(e.x + e.w / 2 - cam.x, e.y + e.h / 2, e.big ? 40 : 15);
  if (boss && boss.vis) light(boss.x + boss.w / 2 - cam.x, boss.y + boss.h / 2, 62);
  ctx.drawImage(darkCv, 0, 0, VW, SH);
}

/* ============ 얼굴 클로즈업 ============ */
function drawCut(c) {
  const a = c.max - c.t, k = ease(clamp(a / 9, 0, 1)) * ease(clamp(c.t / 8, 0, 1)), aw = c.kind === "breath", C = aw ? AWAKE : heroCol(c.weapon || player && player.weapon || "buster"), P = { charge: 30, cut: 1, awake: aw ? 1 : 0 };
  ctx.fillStyle = `rgba(6,3,20,${0.62 * k})`; full(); const X0 = -TF.x / TF.k - 4, X1 = X0 + VW / TF.k + 8;
  const band = (y, H, col, fn) => {
    const h = H * k / 2; ctx.save(); poly([[X0, y - h + 9], [X1, y - h - 9], [X1, y + h - 9], [X0, y + h + 9]]); ctx.fillStyle = dark(col, 0.72); ctx.fill(); ctx.save(); ctx.clip(); glow(128, y, 150, col, 0.65);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(((i * 71 + a * 13 * (i % 2 ? 1 : 1.5)) % (X1 - X0 + 100)) + X0 - 86, y - H / 2 + (i * 29) % H, 80, 1 + i % 2); } fn(); ctx.restore();
    ctx.strokeStyle = lite(col, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, y - h + 9); ctx.lineTo(X1, y - h - 9); ctx.moveTo(X0, y + h + 9); ctx.lineTo(X1, y + h - 9); ctx.stroke(); ctx.restore();
  };
  const slide = (1 - ease(clamp(a / 13, 0, 1))) * 150;
  if (c.kind === "vs") {
    band(66, 84, HERO.col, () => drawFace(74 - slide + a * 0.12, 150, 128) || at(88 - slide + a * 0.12, 72, -0.04, () => heroHead(C, null, 700, P), 9));
    band(156, 84, curDef.col, () => { if (boss && boss.phase === 2) drawBossArt("core", 176 + slide, 176, -1, 2.2, { t: frame }); else { const [dx, , s] = PORT[curDef.art]; drawBossArt(curDef.art, 176 + slide - dx, 156 + (curDef.final ? 134 : 74) * s, -1, s * 2.1, { t: frame, rage: false }); } });
    if (a > 9) { const z = 1 + Math.max(0, 16 - a) * 0.12; T("VS", 128, 96, { size: 30 * z, align: "center", color: "#ffd34d", ink: "#7a300c", lw: 0.2 }); }
    if (HERO.nick) T(HERO.nick, 246 + slide, 70, { size: 10, align: "right", color: "#ffd34d" }); T(HERO.name, 246 + slide, 82, { size: 15, align: "right", color: "#ffffff" }); T(curDef.name, 10 - slide, 168, { size: 15, color: "#ffffff" });
  } else {
    band(108, 104, aw ? BREATH[HERO.id].C[1] : C[1], () => { if (!drawFace(84 - slide + a * 0.12, 198, 146)) at(118 - slide + a * 0.12, 118, -0.05, () => heroHead(C, null, 700, P), 11.5); });
    T(aw ? brName(HERO.id, 7) : wpnName(c.weapon), 244 + slide, 140, { size: 20, align: "right", color: aw ? "#ffe14a" : lite(C[1], 0.4), ink: "#3a1470", lw: 0.22 }); if (aw && a > 6) T(BREATH[HERO.id].f[6] + "!", 246 + slide, 116, { size: 23, align: "right", color: "#ffffff", ink: BREATH[HERO.id].C[2], lw: 0.22, max: 150 });
  }
}

/* ============ 화면 정보 ============ */
function bar(x, y, w, h, v, max, c, back) {
  ctx.fillStyle = "rgba(12,6,32,0.8)"; rrect(x - 1.6, y - 1.6, w + 3.2, h + 3.2, (h + 3) / 2); ctx.fill();
  if (back > v) { ctx.fillStyle = "#ffffff"; ctx.save(); rrect(x, y, w, h, h / 2); ctx.clip(); ctx.fillRect(x, y, w * back / max, h); ctx.restore(); }
  if (v > 0) { ctx.save(); rrect(x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = cel([lite(c, 0.5), c, dark(c, 0.3)], 0, y, 0, y + h); ctx.fillRect(x, y, w * v / max, h); ctx.restore(); }
}
const btnSk = document.getElementById("t-skill"), btnWp = document.getElementById("t-weapon"); let skOn = "";
function skillBtn(p) { // 휴대폰 기술 버튼: 지금 고른 기술 색으로 빛나요
  const w = p.skill, s = w ? w + (mana >= skCost(w) ? "" : " low") : ""; if (s === skOn) return; skOn = s; btnSk.className = "skill" + (w ? " has" : "") + (s.endsWith("low") ? " low" : ""); btnSk.style.setProperty("--sk", w ? WEAPONS[w].O : "#5a4aa0"); btnWp.hidden = skills().length < 2;
}
let hpShow = HP0, mhShow = HP0, bShow = 0, btnOn = -1; const btnBr = document.getElementById("t-breath");
function breathBtn(p) { // 호흡을 쓸 수 있으면 버튼이 빛나요
  const s = p.star >= 100 ? 2 : p.star >= BR1 ? 1 : 0; if (s !== btnOn) { btnOn = s; btnBr.className = "breath" + (s ? " rdy" : "") + (s > 1 ? " full" : ""); }
  if (s && !p.br && state === "play") T(s > 1 ? "7형!" : "호흡", 14, 27, { size: 8.4, align: "center", color: s > 1 && (frame >> 3) % 2 ? "#ffffff" : "#ffd34d" });
}
function drawHUD() { inUI(0, 0, hudL); inUI(1, 0, hudR); inUI(0.5, 0, hudC); inUI(0.5, 1, hudB); }
function hudL() {
  const p = player, C = WEAPONS[p.weapon], hp = Math.max(0, p.hp), low = hp <= maxHp() * 0.3;
  hpShow = hpShow < hp ? hp : lerp(hpShow, hp, 0.08);
  mhShow = Math.abs(mhShow - maxHp()) > 12 ? maxHp() : lerp(mhShow, maxHp(), 0.05); bar(26, 9, BAR * mhShow / (HP0 + HTOP() * HUP), 5.4, hp, maxHp(), low ? ((frame >> 3) % 2 ? "#ff8a8a" : "#ff3a5a") : "#4fe07a", hpShow);
  disc(14, 14, 10); paint("rgba(12,6,32,0.8)", 1.2, C.O); ctx.save(); disc(14, 14, 9.4); ctx.clip(); at(12.6, 15.8, 0, () => heroHead(p.awake > 0 ? AWAKE : heroCol(p.weapon), p.stun > 0 ? "hurt" : null, frame, p), 1.15); ctx.restore();
  { const v = p.awake > 0 ? p.awake / AWAKE_T : p.star / 100, full = p.star >= 100; if (v > 0) { ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(14, 14, 11.6, -Math.PI / 2, -Math.PI / 2 + TAU * v); ctx.strokeStyle = p.awake > 0 || (full && (frame >> 3) % 2) ? "#ffffff" : "#ffd23a"; ctx.lineWidth = full || p.awake > 0 ? 2.6 : 1.8; ctx.stroke(); if (full) { glow(14, 14, 22, "#ffd23a", 0.5 + 0.3 * Math.sin(frame * 0.2)); star(23, 23, 4.4, 2, 5, frame * 0.05); paint(cel(GOLD, 0, 19, 0, 27), 1); } } }
  if (p.skill) hudMana(p);
  { const y = p.skill ? 29.4 : 22.4; ico("i_helm", 31.5, y + 0.8, 11); T(`×${Math.max(0, lives)}`, 38.4, y - 3.4, { size: 8.6, color: "#ffffff" }); }
  if (AR.full) { const A = ARMORS[AR.set], k = 1 - p.skCd / A.cd, X = 56, Y = p.skill ? 29.4 : 22.4, on = p.skCd <= 0; if (on) glow(X, Y, 11, A.col, 0.6 + 0.3 * Math.sin(frame * 0.12)); disc(X, Y, 4.4); paint("rgba(12,6,32,0.85)", 1, "#4a4080"); ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, 3.8, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.closePath(); ctx.fillStyle = A.col; ctx.fill(); if (on) T("위+기술", X + 7, Y - 4.4, { size: 8, color: lite(A.col, 0.5) }); }
  drawBreathMsg(); breathBtn(p); skillBtn(p);
}
function hudR() { const X = SW - hudPad; ico("i_star", X - 38, 11.2, 10); T(save.bits, X - 31, 6.6, { size: 10, color: "#ffe9a8" }); if (muted) T("소리 끔", X - 6, 20, { size: 8, align: "right", color: "#a8a0d8" }); }
function hudB() {
  if (boss && !boss.gone) { const b = boss; bShow = bShow < b.hp ? b.hp : lerp(bShow, b.hp, 0.07); T(b.phase === 2 ? TXT("phase2", FNAME + " · 진짜 실력") : b.def.name, SW / 2, 198.5, { size: 9, align: "center", color: b.rage ? "#ff8a8a" : "#ffffff" }); bar(48, 211, 160, 6, b.hp, b.max, b.rage ? "#ff3a5a" : b.def.col === "#8a86a4" ? "#b8a0d8" : b.def.col, bShow); }
}
function hudC() {
  if (rush >= 0) T(`러시 ${rush + 1}/${ALL.length}  ${fmt(clock)}`, SW / 2, 20, { size: 9, align: "center", color: "#ffd34d" });
  if (toast) T(toast.s, SW / 2, 66 - (toast.t > 100 ? (toast.t - 100) * -0.8 : 0), { size: 13, align: "center", color: toast.c || "#ffffff", alpha: Math.min(1, toast.t / 20), max: SW - 20 });
  if (windOn()) T("◀ 바람 ◀", SW / 2, 30, { size: 9, align: "center", color: "#d8fff0", alpha: 0.6 + 0.4 * Math.sin(frame * 0.2) });
  drawQuizBoard(); hudLife();
}
const fmt = f => { const s = f / 60; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };
