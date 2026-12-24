/* ============ 실과, 미술, 체육: 발판 규칙, 대빵 공격, 새 기술 ============ */
const PCOL = ["#ff5a8a", "#ffb52e", "#4fc8ff", "#6fd84a", "#a86aff"], PANT = 140;
const runX = (tx, ty) => { const c = tileAt(tx, ty); while (tileAt(tx - 1, ty) === c) tx--; return tx; };
const panQ = tx => (frame + tx * 17) % PANT; // 100부터 덜컹, 0이 되는 순간 던져요
const sewB = tx => { let r = null; for (const b of isl.btns) if (b.x / 16 < tx && (!r || b.x > r.x)) r = b; return r; };
function sewEnd(b) { if (b.end) return b.end; let n = Math.floor(b.x / 16), nx = isl.btns.filter(o => o.x > b.x).reduce((m, o) => Math.min(m, o.x / 16), n + 40), e = n; for (let y = 0; y < ROWS; y++) for (let x = n; x < Math.min(nx, stage.W); x++) if (map[y][x] === "y") e = Math.max(e, x); return b.end = e; }
const sewLife = b => (sewEnd(b) - b.x / 16) * 11 + 170 + easeD() * 80;
function trioPad(c, tx, ty, f) {
  if (stage.th.pads === "pan") { if (c === "x") return true; const b = sewB(tx); if (!b || !b.t0) return false; const q = f - b.t0; return q > (tx - b.x / 16) * 4 && q < sewLife(b); }
  if (stage.th.pads === "canvas") { const t = isl.paint[runX(tx, ty) + "," + ty]; return t !== undefined && f - t < 400 + easeD() * 140; }
  return true; // 체육: 트랙과 트램펄린은 늘 있어요
}
function trioStep() {
  const p = player, k = stage.th.pads, on = p.onGround && p.groundTile, tx = Math.floor((p.x + 6) / 16), ty = Math.round((p.y + p.h) / 16);
  if (p.boost > 0) p.boost--;
  if (k === "pan") {
    for (const b of isl.btns) { if (b.t > 0) b.t--; const live = b.t0 && frame - b.t0 < sewLife(b); if (b.t0 && !live) { b.t0 = 0; sfx.leaf(); } if (!live && overlap({ x: b.x, y: b.y + 6, w: 16, h: 10 }, p)) { b.t0 = frame; b.t = 14; shake = 5; shockRing(b.x + 8, b.y + 8, "#ffd34d", 60); sfx.check(); say("드르륵! 천 다리를 박는 중", "#ffe0a0"); } if (live) { const n = b.x / 16 + (frame - b.t0) / 4; if (n < sewEnd(b) && frame % 7 === 0) sfx.menu(); } }
    let ax = tx; for (const d of [0, -1, 1]) if (tileAt(tx + d, ty) === "x") { ax = tx + d; break; }
    if (on === "x" && panQ(runX(ax, ty)) < 3 && p.dash <= 0) { p.y -= 2; p.vy = -8.4; p.springT = 30; p.onGround = false; p.coyote = 0; p.airDash = airDashes(); p.glide = 0; p.airJump = airJumps(); p.squash = -0.22; setH(p, 21); sfx.spring(); shockRing(p.x + 6, p.y + 21, "#ffd34d", 26); burst(p.x + 6, p.y + 21, "#ffe9a8", 10, 2); }
  }
  if (k === "canvas") {
    if (!isl.runs) isl.runs = mapRuns("x"); const near = p.x + 6;
    for (const r of isl.runs) {
      if (r.x1 < cam.x - 20 || r.x0 > cam.x + VW + 20) continue; const y = r.ty * 16, key = r.tx + "," + r.ty, hit = (p.shootAnim > 8 && Math.max(r.x0 - near, near - r.x1) < 84 && Math.abs(y - p.y - 14) < 56 && (p.face > 0 ? r.x1 > near - 10 : r.x0 < near + 10)) || pBullets.some(b => !(b.wait > 0) && b.x < r.x1 + 8 && b.x + b.w > r.x0 - 8 && b.y < y + 34 && b.y + b.h > y - 50);
      if (!hit) continue; const old = isl.paint[key], was = old !== undefined && frame - old < 400; if (was && frame - old < 30) continue; isl.paint[key] = frame; if (was) continue;
      const c = PCOL[(r.tx * 3 + r.ty) % 5]; for (let i = 0; i < r.n; i++) burst(r.x0 + i * 16 + 8, y + 3, c, 5, 2.2); sfx.bubble(); piano(r.tx % 7, 0.12);
    }
  }
  if (k === "track") {
    if (on === "q") { p.boost = 40; if (Math.abs(p.vx) > 1.7 && frame % 4 === 0) { ghosts.push(ghostOf(p)); dust(p.x + 6 - p.face * 6, p.y + p.h, -p.face * 1.6); } } else if (on) p.boost = 0; else if (p.boost > 0) p.boost = 40;
    if (on === "x") { const hi = keys.jump; p.y -= 2; p.vy = hi ? -8.2 : -6.2; p.springT = 26; p.onGround = false; p.coyote = 0; p.buf = 0; p.dash = 0; setH(p, 21); p.airDash = airDashes(); p.glide = 0; p.airJump = airJumps(); p.squash = -0.24; isl.tr = isl.tr || {}; isl.tr[runX(tileAt(tx, ty) === "x" ? tx : tileAt(tx - 1, ty) === "x" ? tx - 1 : tx + 1, ty) + "," + ty] = frame; sfx.spring(); }
  }
}
const boostK = p => p.boost > 0 ? 1.75 : 1;
function drawTrioPad(c, x, y, tx, ty, L, R) {
  const on = padOk(c, tx, ty), a0 = ctx.globalAlpha;
  if (stage.th.pads === "pan") {
    if (c === "x") {
      const q = panQ(runX(tx, ty)), wob = q > 100 ? Math.sin(q * 1.4) * (q - 96) * 0.035 : 0, up = q < 12 ? -Math.sin(q / 12 * Math.PI) * 7 : 0, hot = q > 100; if (!L) return; let n = 1; while (tileAt(tx + n, ty) === "x") n++; const w = n * 16, cx = x + w / 2, Y = y + wob * 2 + up;
      if (hot) glow(cx, Y + 9, w * 0.7, "#ff7a2a", 0.3 + (q - 100) / 80); const pic = drawPan(x, Y, w, hot); if (!pic) { rrect(x + w - 3, Y + 1.6, 24, 4.6, 2.2); paint(cel(["#d88a4a", "#a85a2a", "#5a2a14"], 0, Y + 1, 0, Y + 7), 1.4); disc(x + w + 17, Y + 3.9, 1.1); ctx.fillStyle = "#2a1408"; ctx.fill();
      blob([[x - 1.5, Y - 0.6, 1], [x + w + 1.5, Y - 0.6, 1], [x + w - 4, Y + 9, 1], [x + 4, Y + 9, 1]]); paint(cel(["#7a8494", "#3a4250", "#171b26"], 0, Y, 0, Y + 10), 1.6); ctx.fillStyle = "#c8d0dc"; ctx.fillRect(x - 1, Y - 0.6, w + 2, 1.6); disc(cx, Y + 0.6, w * 0.34, 1.7); ctx.fillStyle = "#ffe08a"; ctx.fill(); disc(cx - 2, Y + 0.2, w * 0.16, 0.9); ctx.fillStyle = "#fff8d8"; ctx.fill(); }
      if (!pic) for (let i = 0; i < 3; i++) { disc(x + w * (i + 0.5) / 3, Y + 12 + Math.sin(frame * 0.3 + i) * 1.4, 2.2, hot ? 4.4 : 2.2); ctx.fillStyle = hot ? "#ff8a2a" : "rgba(90,170,255,0.75)"; ctx.fill(); } if (hot && (frame >> 2) % 2) T("▲", cx, Y - 15, { size: 11, align: "center", color: "#ffd34d" }); return;
    }
    const b = sewB(tx), q = b && b.t0 ? frame - b.t0 : -1, left = b ? sewLife(b) - q : 0;
    if (!on) { ctx.globalAlpha = a0 * 0.45; ghost(x, y + 1, 16, 7, "#ffe0a0"); ctx.globalAlpha = a0; } else if (!drawPadArt(c, x, y, tx, ty, L, R, on)) {
      if (left < 60 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.5; const C = ["#d8605a", "#6a94c8", "#e8c070", "#7ab07a"][(tx * 3 + ty) % 4]; ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), y - 1, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 11); ctx.fillStyle = C; ctx.fillRect(x, y, 16.05, 9); ctx.fillStyle = lite(C, 0.4); ctx.fillRect(x, y, 16.05, 1.6); ctx.fillStyle = "#fff8e0"; for (let i = 0; i < 4; i++) ctx.fillRect(x + 1 + i * 4, y + 3.4, 2.2, 1); ctx.fillStyle = dark(C, 0.35); ctx.fillRect(x, y + 7, 16.05, 2); ctx.globalAlpha = a0;
    }
    if (q >= 0 && Math.floor(b.x / 16 + q / 4) === tx) { const N = y - 34 + Math.abs(Math.sin(frame * 0.9)) * 9; glow(x + 8, y, 20, "#ffd34d", 0.7); rrect(x - 3, N - 16, 22, 18, 3); paint(cel(["#5a6478", "#2a3040", "#141822"], 0, N - 16, 0, N + 2), 1.5); disc(x + 8, N - 7, 3); paint("#ffd34d", 1); ctx.fillStyle = INK; ctx.fillRect(x + 6.4, N + 1, 3.6, 25); ctx.fillStyle = "#e8f0ff"; ctx.fillRect(x + 7.3, N + 1, 1.8, 24); } return;
  }
  if (drawPadArt(c, x, y, tx, ty, L, R, on)) return;
  if (stage.th.pads === "canvas") {
    const r = runX(tx, ty), t = isl.paint[r + "," + ty], age = t === undefined ? 1e6 : frame - t, C = PCOL[(r * 3 + ty) % 5], life = 400 + easeD() * 140;
    if (!on) { const g = 0.78 + 0.16 * Math.sin(frame * 0.07 + r); ctx.globalAlpha = a0 * g; ctx.fillStyle = "#ffffff"; ctx.fillRect(x + (L ? 1 : 0), y, 16.05 - (L ? 1 : 0) - (R ? 1 : 0), 8); ctx.globalAlpha = a0; ghost(x + (L ? 0.5 : -1), y, 16 + (L ? 0 : 1) + (R ? 0 : 1), 8, "#5a48a8"); if (L) { let n = 1; while (tileAt(tx + n, ty) === "x") n++; isleBrushMini(x + n * 8, y - 9 + Math.sin(frame * 0.09) * 2, C); } return; }
    if (life - age < 60 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.55; ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), y - 1, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 11); ctx.fillStyle = C; ctx.fillRect(x, y, 16.05, 9); ctx.fillStyle = lite(C, 0.55); ctx.fillRect(x, y, 16.05, 2); const h = 4 + (tx * 7) % 7 + Math.sin(age * 0.05 + tx) * 1.2, k = 3 + (tx * 5) % 8; rrect(x + k, y + 7, 4, h, 2); ctx.fillStyle = C; ctx.fill(); disc(x + k + 1.4, y + 6 + h, 0.8); ctx.fillStyle = lite(C, 0.6); ctx.fill(); glow(x + 8, y + 4, 13, C, age < 16 ? 0.9 : 0.3); ctx.globalAlpha = a0; return;
  }
  if (c === "q") { // 가속 트랙
    ctx.fillStyle = INK; ctx.fillRect(x, y - 1, 16.05, 1.2); ctx.fillStyle = "#e8622a"; ctx.fillRect(x, y, 16.05, 16); ctx.fillStyle = "#ff9a5a"; ctx.fillRect(x, y, 16.05, 1.8); ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y + 13.4, 16.05, 1.4); const s = (frame * 0.9) % 16, g = 0.55 + 0.35 * Math.sin(frame * 0.2 - tx); ctx.save(); ctx.beginPath(); ctx.rect(x, y + 2, 16, 11); ctx.clip(); ctx.fillStyle = `rgba(255,236,150,${g})`; for (const o of [s - 16, s]) { poly([[x + o + 2, y + 3.5], [x + o + 6.4, y + 3.5], [x + o + 10.4, y + 7.6], [x + o + 6.4, y + 11.7], [x + o + 2, y + 11.7], [x + o + 6, y + 7.6]]); ctx.fill(); } ctx.restore(); if (L || R) glow(x + 8, y + 2, 16, "#ff9a3a", 0.35); return;
  }
  if (!L) return; let n = 1; while (tileAt(tx + n, ty) === "x") n++; const w = n * 16, a = frame - ((isl.tr || {})[tx + "," + ty] || -99), dip = a < 26 ? Math.sin(a * 0.6) * 7 * (1 - a / 26) : 0;
  for (const X of [x + 3, x + w - 5]) { ctx.fillStyle = INK; ctx.fillRect(X - 1, y + 2, 4.4, 14); ctx.fillStyle = "#c8d0e0"; ctx.fillRect(X, y + 2, 2.4, 13); } ctx.lineCap = "round"; for (const [lw, C] of [[6, INK], [3.8, "#2f6ae8"], [1.2, "#bfe0ff"]]) { ctx.strokeStyle = C; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.quadraticCurveTo(x + w / 2, y + 2 + dip * 1.8, x + w - 2, y + 2); ctx.stroke(); } for (const X of [x + 1, x + w - 1]) { disc(X, y + 2, 3); paint("#ff8a2a", 1.2); }
}
function isleBrushMini(x, y, c) { at(x, y, 0.5, () => { rrect(-1.2, -12, 2.4, 9, 1); paint("#e8a860", 0.9); ctx.fillStyle = "#d8dcec"; ctx.fillRect(-1.6, -4, 3.2, 2); blob([[-2, -2, 1], [2, -2, 1], [2, 1], [0, 5, 1], [-2, 1]]); paint(c, 0.9); }); }
function drawSewBtn(b) { const x = b.x - cam.x + 8, y = b.y + 16, on = !!b.t0; if (x < -20 || x > VW + 20) return; glow(x, y - 5, on ? 12 : 24 + Math.sin(frame * 0.12) * 4, "#ffd34d", on ? 0.3 : 0.8); disc(x, y - (on ? 1.6 : 4), 9, on ? 2.6 : 4.4); paint(cel(["#ffb0a0", "#e8483a", "#8a1f1a"], x, y - 9, x, y), 1.5); for (const [a, c] of [[-2.4, -1], [2.4, -1], [-2.4, 0.8], [2.4, 0.8]]) { disc(x + a, y - (on ? 1.6 : 4.6) + c, 1, 0.7); ctx.fillStyle = "#4a0f0c"; ctx.fill(); } if (!on) T("꾹!", x, y - 26, { size: 9.5, align: "center", color: "#ffe9a8" }); }

/* ---------- 특별 장면 옷 갈아입히기 ---------- */
Object.assign(EVT2, { prac: ["달리는 재봉틀 위! 뛰고, 미끄러지고!", "박음질 완성!"], art: ["흰 지우개가 색을 지우러 온다! 달려!", "색을 지켜 냈다!"], pe: ["허들 달리기, 출발! 뛰거나 쏘세요!", "결승선 통과! 신기록!"] });
function drawBelt(z, X) {
  const q = (frame * 3 * (z.on ? z.sp || 0 : 0)) % 32; ctx.fillStyle = INK; ctx.fillRect(X, 191, z.w * 16, 33); for (let i = -1; i < z.w / 2 + 1; i++) { const x = X + i * 32 - q; if (x > VW || x < -34) continue; const C = ["#c85a52", "#5f86ba", "#dcb468", "#6fa06f"][((i + Math.floor(bgShift / 32)) % 4 + 4) % 4]; const gi = ((i + Math.floor(bgShift / 32)) % 4 + 4) % 4, gp = ART.gd_prac; if (gp) { ctx.imageSmoothingQuality = "medium"; ctx.drawImage(gp, gi * 64, 76 + (gi % 2) * 64, 64, 48, x, 192, 32.05, 24); ctx.fillStyle = rgba(C, 0.38); ctx.fillRect(x, 192, 32.05, 24); ctx.fillStyle = "rgba(255,236,200,0.35)"; ctx.fillRect(x, 194, 1, 20); ctx.fillStyle = "rgba(20,6,20,0.45)"; ctx.fillRect(x + 31, 194, 1, 22); ctx.fillRect(x, 211, 32.05, 5); } else { ctx.fillStyle = C; ctx.fillRect(x, 192, 31, 24); } ctx.fillStyle = lite(C, 0.55); ctx.fillRect(x, 192, 31, 2); ctx.fillStyle = "#fff8e0"; for (let k = 0; k < 5; k++) ctx.fillRect(x + 3 + k * 6, 197, 3.4, 1.2); }
  for (let i = 0; i < z.w / 5; i++) { const x = X + 20 + i * 80; disc(x, 220, 7); paint(cel(["#fff3c8", "#e8b84a", "#8a5a20"], x, 213, x, 227), 1.5); at(x, 220, -frame * 0.12 * (z.sp || 0), () => { ctx.fillStyle = INK; ctx.fillRect(-5, -0.7, 10, 1.4); ctx.fillRect(-0.7, -5, 1.4, 10); }); }
  for (const o of z.obs) {
    const x = o.x - cam.x; if (o.w > 0) { if ((frame >> 2) % 2) T(o.hi ? "▼ 미끄러져!" : "▲ 점프!", VW - 6, o.hi ? 120 : 160, { size: 12, align: "right", color: o.hi ? "#8ff4ff" : "#ffe14a" }); continue; }
    if (o.hi) { rrect(x - 9, -8, 30, 58, 5); paint(cel(["#5a6478", "#2a3040", "#141822"], x - 9, 0, x + 21, 0), 1.7); disc(x + 6, 30, 6); paint("#ffd34d", 1.3); ctx.fillStyle = INK; ctx.fillRect(x + 1.4, 48, 9.2, 112); ctx.fillStyle = cel(["#ffffff", "#b8c4dc", "#5a6684"], x + 2, 0, x + 10, 0); ctx.fillRect(x + 2.8, 48, 6.4, 111); poly([[x + 1.6, 158], [x + 10.4, 158], [x + 6, 175]]); paint("#e8f0ff", 1.3); disc(x + 6, 146, 1.6, 6); ctx.fillStyle = "#2a3040"; ctx.fill(); ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 6, 146); ctx.quadraticCurveTo(x + 26, 120 + Math.sin(frame * 0.3) * 6, x + 18, 40); ctx.stroke(); }
    else { const C = PCOL[Math.abs(Math.round(o.y || o.k || 1)) % 5]; rrect(x + 1, 176, 14, 16, 3); paint(cel([lite(C, 0.4), C, dark(C, 0.4)], x, 176, x, 192), 1.4); ctx.strokeStyle = dark(C, 0.35); ctx.lineWidth = 0.9; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 2, 180 + i * 3); ctx.lineTo(x + 14, 178.6 + i * 3); ctx.stroke(); } for (const Y of [174, 189]) { rrect(x - 1.4, Y, 18.8, 4, 1.6); paint(cel(["#ffe0a8", "#c8843c", "#6a3c1a"], 0, Y, 0, Y + 4), 1.2); } }
  }
}
function drawTrackLane(z, X) {
  for (let tx = Math.max(z.tx, Math.floor(cam.x / 16)); tx < Math.min(z.tx + z.w, (cam.x + VW) / 16 + 1); tx++) if (map[12][tx] === "#") { const x = tx * 16 - cam.x; if (padPic("pd_track", x, 191.25, tx, 0, 0, 0, 0, true)) { if (tx % 6 === 0) { ctx.fillStyle = "rgba(255,244,230,0.85)"; ctx.fillRect(x + 6, 194, 2, 10); } continue; } ctx.fillStyle = "#e8622a"; ctx.fillRect(x, 191.6, 16.1, 9); ctx.fillStyle = "#ffffff"; ctx.fillRect(x, 191, 16.1, 1.4); ctx.fillRect(x, 200, 16.1, 1.2); if (tx % 6 === 0) { ctx.fillRect(x + 6, 192, 2, 8); } }
  for (const o of z.obs) { const x = o.x - cam.x; if (x < -20 || x > VW + 20) continue; for (const d of [1, 13]) { ctx.fillStyle = INK; ctx.fillRect(x + d - 0.8, 177, 3.6, 15.6); ctx.fillStyle = "#dfe6f4"; ctx.fillRect(x + d, 177, 2, 15); } rrect(x - 1, 174.6, 18, 6.6, 1.6); paint("#ffffff", 1.4); ctx.fillStyle = "#ff5a3a"; for (const d of [1, 7, 13]) ctx.fillRect(x + d, 175.4, 3, 5); }
  const fx0 = z.x1 - 100 - cam.x; if (fx0 > -30 && fx0 < VW + 30) { for (const d of [0, 40]) { ctx.fillStyle = INK; ctx.fillRect(fx0 + d - 1, 118, 5, 74); ctx.fillStyle = "#dfe6f4"; ctx.fillRect(fx0 + d, 118, 3, 73); } for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? "#1a1a2a" : "#ffffff"; ctx.fillRect(fx0 + i * 3.6, 112 + j * 3.6, 3.7, 3.7); } T("결승", fx0 + 22, 98, { size: 11, align: "center", color: "#ffe14a" }); }
}
function drawEraser(z, x) {
  if (ART.er_body && ART.er_foam && ART.er_fist) { eraserArt(z, x); return; }
  const g = ctx.createLinearGradient(x - 70, 0, x + 16, 0); g.addColorStop(0, "#ffffff"); g.addColorStop(0.78, "#f4f0fa"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(-10, 0, x + 26, SH); for (let i = 0; i < 9; i++) { const y = i * 27 + ((frame * 1.6) % 27) - 12; disc(x - 8 + Math.sin(frame * 0.17 + i * 2) * 7, y, 14 + (i * 5) % 7); ctx.fillStyle = "#ffffff"; ctx.fill(); }
  const Y = 104 + Math.sin(frame * 0.2) * 26; at(x - 18, Y, Math.sin(frame * 0.2) * 0.12 - 0.12, () => { rrect(-30, -44, 60, 88, 9); paint(cel(["#ffffff", "#ece6f4", "#b8b0cc"], -30, 0, 30, 0), 2.2); rrect(-31, -10, 62, 56, 5); paint(cel(["#7ab4ff", "#3a6ae0", "#1f3a98"], -30, 0, 30, 0), 2.2); ctx.fillStyle = "#ffffff"; ctx.fillRect(-30, 2, 60, 5); for (const d of [2, 18]) { disc(d, -26, 5, 6.4); paint("#ffffff", 1.4); disc(d + 1.6, -25, 2.2, 3.2); paint(INK, 0); } blob([[-6, -38, 1], [5, -33, 1], [4, -31], [-6, -35]]); paint(INK, 0.6); blob([[26, -38, 1], [15, -33, 1], [16, -31], [26, -35]]); paint(INK, 0.6); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, -12, 5, Math.PI + 0.4, TAU - 0.4); ctx.stroke(); });
  if (frame % 2 === 0) parts.push({ x: z.cx + rnd(-4, 12), y: rnd(30, 190), vx: rnd(1, 3), vy: rnd(-2, 1), life: 24, max: 24, color: frame % 4 ? "#ffffff" : "#d8d0e8", size: 2.2 });
}

/* ---------- 대빵 공격 ---------- */
const MIXC = { 빨강: "#e8343e", 파랑: "#2f6ae8", 노랑: "#ffd21e", 하양: "#ffffff", 검정: "#22222e", 주황: "#ff8a1f", 초록: "#2fae4a", 보라: "#8a3ad8", 분홍: "#ff9ac0", 회색: "#8a8a98", 하늘색: "#7ad0ff" };
const MIXQ = [["빨강", "노랑", "주황"], ["파랑", "노랑", "초록"], ["빨강", "파랑", "보라"], ["빨강", "하양", "분홍"], ["검정", "하양", "회색"], ["파랑", "하양", "하늘색"]];
Object.assign(LONGB, { mixcol: 1, whistle: 1, hurdles: 1 });
function trioDo(b, a) {
  const p = player, px = p.x + 6, cx = b.x + b.w / 2, lv = b.fury ? 2 : b.rage ? 1 : 0, hz = (type, x, t, o) => hazards.push(Object.assign({ type, x, t: -t, b }, o)), R0 = roomL() + 8, R1 = roomR() - 8;
  switch (a) {
    // 뚝딱쿤
    case "panhit": hz("panhit", cx, 0, { d: b.face }); for (let i = 0; i < 2 + lv; i++) eb({ x: bFront(b), y: b.y + 8, r: 6, vx: b.face * (0.9 + i * 0.75), vy: -3.6 - i * 0.3, grav: 0.12, bounce: true, kind: "cake", dmg: 3, life: 170 }); sfx.wind(); return 46;
    case "needle": hz("tongue", bFront(b), 0, { y: FL - 22, d: b.face, n: 1 }); sfx.wind(); return 42;
    case "bigbtn": for (const d of lv ? [-1, 1] : [b.face]) for (const s of lv > 1 ? [1.7, 2.9] : [2.2]) eb({ x: cx + d * 14, y: FL - 10, r: 9, vx: d * s, kind: "bigbtn", wall: true, dmg: 3, life: 170, c: Math.random() * 5 | 0 }); sfx.stomp(); return 46;
    case "stitch": { const n = 6, o = Math.random() < 0.5 ? 0 : 20; for (let k = 0; k < 2; k++) for (let i = 0; i < n + 1; i++) { const x = R0 + 2 + i * 40 + (k ? 20 - o : o); if (x < R1) hz("sew", x, k * (56 - lv * 6) + i * 3, {}); } say("바늘 사이로 피해요!", "#ffe0a0"); return 116 - lv * 8; }
    // 팔레트핀
    case "splat": for (let i = 0; i < 3 + lv; i++) hz("flask", bFront(b), i * 11, { y: b.y + 10, tx: clamp(px + (i - 1) * 36, R0, R1), pc: 1 + (i + (b.fk = (b.fk || 0) + 1)) % 5 }); sfx.big(); return 52;
    case "tailfan": for (let i = 0; i < 2 + (lv > 1); i++) hz("fanw", cx, i * 24, { k: i }); return 62 + (lv > 1 ? 22 : 0);
    case "mixcol": { const [u, v, w] = MIXQ[Math.random() * 6 | 0], o = ["주황", "초록", "보라", "분홍", "회색", "하늘색"].filter(q => q !== w).sort(() => Math.random() - 0.5).slice(0, 3), L = [w, ...o].sort(() => Math.random() - 0.5); eBullets = []; hz("mixcol", R0, 0, { q: `${u} + ${v} = ?`, L, ok: L.indexOf(w), tl: [130, 116, 104][lv] + easeD() * 24, u, v }); sfx.check(); return 178 + easeD() * 24; }
    // 캥코치
    case "hoops": for (let i = 0; i < 3 + lv; i++) eb({ x: bFront(b), y: b.y + 6, r: 7, vx: b.face * (0.7 + i * 0.65), vy: -3 - (i % 2) * 0.8, grav: 0.13, bounce: true, kind: "hoop", dmg: 3, life: 200 }); sfx.big(); return 46;
    case "kickfly": b.vx = b.face * [3.9, 4.5, 5][lv]; b.vy = -1.8; b.dashing = true; b.back = lv > 1 ? 1 : 0; sfx.dash(); sfx.kick(); return 58;
    case "hurdles": { const s = px < cx ? 1 : -1, n = 3 + lv; for (let i = 0; i < n; i++) hz("hurdle", 0, i * (46 - lv * 3), { s: -s }); return n * 46; }
    case "whistle": hz("whistle", cx, 0, {}); sfx.sonic(); return 118;
  }
  return 0;
}
/* 최종 대빵: 과목 공격을 쓸 때 그 섬 대빵이 홀로그램 조교로 나와요 */
const SUBJ = { glyphs: "kor", inkwave: "kor", abc: "eng", shout: "eng", circle: "math", ray: "math", mount: "soc", flags: "soc", flask: "sci", beams: "moral", lightfan: "moral", stitch: "prac", mixcol: "art", splat: "art", whistle: "pe", hurdles: "pe", hoops: "pe", notes: "music" };
for (const [k, v] of Object.entries({ glyphs: "국어! 받아쓰기 시작!", abc: "영어! 따라 읽어 봐!", shout: "영어! 크게 읽어 봐!", circle: "수학! 원 밖으로 나가 봐!", mount: "사회! 산맥이 솟는다!", flags: "사회! 땅에 깃발 꽂기!", flask: "과학! 실험 시간이다!", beams: "도덕! 바른 자리에 서라!", stitch: "실과! 바늘 조심해라!", whistle: "체육! 호루라기 불면 멈춰!", hurdles: "체육! 허들 넘기!", notes: "음악! 다 같이 합창!" })) QUIP[k] = v;
function trioTick(b) {
  if (b.def.final) { if (b.atk > 0 && b.last !== b.holoL && SUBJ[b.last]) { hazards.push({ type: "holo", x: 0, t: 0, id: SUBJ[b.last], s: player.x + 6 < (roomL() + roomR()) / 2 ? 1 : -1 }); sfx.zap(); } b.holoL = b.atk > 0 ? b.last : null; }
  if (hazards.some(h => h.type === "whistle" || h.type === "mixcol")) { b.atk = Math.max(b.atk, 0.3); if (b.onGround) b.vx = 0; }
}
function trioHazard(h) {
  const p = player, x = p.x + 6, foot = p.y + p.h, t = h.t;
  switch (h.type) {
    case "holo": if (t > 84) h.dead = true; break;
    case "panhit": { const b = h.b; h.x = b.x + b.w / 2; if (t > 1 && t < 13 && (x - h.x) * h.d > 4 && (x - h.x) * h.d < 58 && foot > b.y + 4) hurtPlayer(4, h.x); if (t > 20) h.dead = true; break; }
    case "sew": if (t === 34) { sfx.crack(); shake = Math.max(shake, 3); burst(h.x, FL - 2, "#ffe0a0", 4, 1.8); } if (t >= 34 && t < 46 && Math.abs(x - h.x) < 9) hurtPlayer(3, h.x); if (t > 58) h.dead = true; break;
    case "puddle": if (t > 6 && t < 70 && Math.abs(x - h.x) < 17 && foot > FL - 8) hurtPlayer(2, h.x); if (t > 80) h.dead = true; break;
    case "fanw": { if (t === 0) { const b = h.b, X = b.x + b.w / 2, Y = b.y + 14, n = 11, q0 = Math.atan2(p.y + 10 - Y, x - X) + (h.k % 2 ? 0 : Math.PI / n); for (let i = 0; i < n; i++) { const a = q0 + i / n * TAU; eb({ x: X, y: Y, r: 5, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, kind: "brushb", ghost: true, dmg: 3, life: 170, c: i % 5 }); } sfx.pew(); shockRing(X, Y, "#ff9ad8", 40); } h.dead = true; break; }
    case "mixcol": { const W = (roomR() - roomL()) / 4, k = clamp(Math.floor((x - roomL()) / W), 0, 3); if (t === Math.round(h.tl) - 40 || t === Math.round(h.tl) - 20) sfx.tell(); if (t === Math.round(h.tl)) { sfx.boom(); sfx.bubble(); shake = 9; for (let i = 0; i < 4; i++) if (i !== h.ok) burst(roomL() + W * (i + 0.5), FL - 10, MIXC[h.L[i]], 16, 3.4); if (k === h.ok) { piano(4, 0.14); piano(6, 0.14); } } if (t >= h.tl && t < h.tl + 16 && k !== h.ok && !h.hit) { const e = Math.min(Math.abs(x - roomL() - W * h.ok), Math.abs(x - roomL() - W * (h.ok + 1))); if (e > 5 && hurtPlayer(4, x - p.face * 8)) h.hit = 1; } if (t > h.tl + 34) h.dead = true; break; }
    case "hurdle": if (t === 0) { eb({ x: h.s > 0 ? roomL() - 6 : roomR() + 6, y: FL - 9, r: 8, vx: h.s * 2.1, kind: "hurd", ghost: true, dmg: 3, life: 190 }); sfx.kick(); h.dead = true; } break;
    case "whistle": { h.x = h.b.x + h.b.w / 2; if (t === 50) { sfx.tell(); h.ok = 1; h.px = p.x; } if (t >= 54 && t < 100 && h.ok) { if (t % 12 === 0) sfx.menu(); if (Math.abs(p.vx) > 0.5 || !p.onGround || p.dash > 0 || Math.abs(p.x - h.px) > 5) { h.ok = 0; h.out = t; sfx.sonic(); hurtPlayer(3, h.x); say("움직였다! 삐익!", "#ff9ab0"); } else h.px = p.x; } if (t === 100 && h.ok) { say("잘 멈췄어요!", "#8affa0"); addStar(12); sfx.check(); } if (t > 104) h.dead = true; break; }
  }
}
function drawTrioHazard(h, x) {
  const t = h.t;
  switch (h.type) {
    case "holo": { const d = BOSSES.find(q => q.id === h.id), k = Math.min(1, t / 10, (84 - t) / 14), X = (h.s > 0 ? roomR() - 34 : roomL() + 34) - cam.x; ctx.save(); ctx.globalAlpha = 0.5 * k; poly([[X - 7, FL], [X + 7, FL], [X + 34, FL - 72], [X - 34, FL - 72]]); const g = ctx.createLinearGradient(0, FL, 0, FL - 72); g.addColorStop(0, rgba("#8ff0ff", 0.7)); g.addColorStop(1, rgba("#8ff0ff", 0)); ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = (0.72 + 0.12 * Math.sin(frame * 0.7)) * k; drawBossArt(d.art, X, FL - 4, -h.s, 1, { t: frame, atk: 1 }, null); ctx.globalAlpha = 0.25 * k; ctx.fillStyle = "#a8f0ff"; for (let i = 0; i < 9; i++) ctx.fillRect(X - 32, FL - 70 + ((i * 8 + frame * 0.5) % 70), 64, 1); ctx.restore(); T(d.sub + " 조교", X, FL - 84, { size: 9, align: "center", color: lite(d.col, 0.4), alpha: k }); break; }
    case "panhit": { const k = clamp((20 - t) / 10, 0, 1), y = (h.b.y || 0) + 24; if (t < 1) break; ctx.save(); ctx.globalAlpha *= k; ctx.lineCap = "round"; for (const [w, c] of [[13, "rgba(255,170,80,0.5)"], [7, "#ffe0a0"], [3, "#ffffff"]]) { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = -2 + Math.min(1, t / 9) * 2.5 * i / 10; ctx.lineTo(x + h.d * Math.cos(a) * 46, y + Math.sin(a) * 40); } ctx.stroke(); } ctx.restore(); break; }
    case "sew": { const dn = t < 28 ? 0 : t < 35 ? (t - 28) / 7 : t < 46 ? 1 : 1 - (t - 46) / 12; if (t < 34) { ctx.fillStyle = rgba("#ffb04a", (frame >> 2) % 2 ? 0.32 : 0.13); ctx.fillRect(x - 9, 0, 18, FL); disc(x, FL - 1, 8, 2.2); ctx.fillStyle = rgba("#ff5a5a", 0.6); ctx.fill(); } if (dn > 0) { const Y = -30 + (FL + 28) * dn; ctx.fillStyle = INK; ctx.fillRect(x - 4.4, -20, 8.8, Math.max(0, Y + 4)); ctx.fillStyle = cel(["#ffffff", "#b8c4dc", "#5a6684"], x - 3, 0, x + 4, 0); ctx.fillRect(x - 3, -20, 6, Math.max(0, Y + 4)); poly([[x - 4.6, Y - 17], [x + 4.6, Y - 17], [x, Y + 1]]); paint("#eef4ff", 1.2); disc(x, Y - 32, 1.3, 6); ctx.fillStyle = "#2a3040"; ctx.fill(); ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, Y - 32); ctx.quadraticCurveTo(x + 18, Y - 60, x + 8, -4); ctx.stroke(); } break; }
    case "puddle": { const k = Math.min(1, t / 6) * Math.min(1, (80 - t) / 12), c = PCOL[h.c]; glow(x, FL - 4, 24, c, 0.5 * k); blob([[x - 19 * k, FL + 1, 1], [x - 12 * k, FL - 5 * k], [x - 3, FL - 7.5 * k + Math.sin(t * 0.2) * 0.8], [x + 9 * k, FL - 5.4 * k], [x + 19 * k, FL + 1, 1]]); paint(cel([lite(c, 0.45), c, dark(c, 0.25)], 0, FL - 8, 0, FL), 1.4); disc(x - 5, FL - 4 * k, 2.6 * k, 1); ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill(); break; }
    case "mixcol": {
      const L = roomL() - cam.x, W = (roomR() - roomL()) / 4, on = t >= h.tl, left = h.tl - t, k = clamp(Math.floor((player.x + 6 - roomL()) / W), 0, 3), e = on ? Math.min(1, (t - h.tl) / 5) * clamp((h.tl + 34 - t) / 14, 0, 1) : 0;
      h.L.forEach((n, i) => { const X = L + i * W, c = MIXC[n], good = i === h.ok, g = ctx.createLinearGradient(0, FL - 76, 0, FL); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, on ? (good ? 0.75 : 0.2) : i === k ? 0.62 : 0.36)); ctx.fillStyle = g; ctx.fillRect(X + 1, FL - 76, W - 2, 76); ctx.fillStyle = INK; ctx.fillRect(X, FL - 3, W, 7); ctx.fillStyle = c; ctx.fillRect(X + 1.4, FL - 2, W - 2.8, 5); if (e > 0 && !good) { for (let j = 0; j < 3; j++) { const X2 = X + W * (j + 0.5) / 3, H = (52 + (j * 17 + i * 11) % 24) * e; blob([[X2 - W / 5, FL + 1, 1], [X2 - 5, FL - H * 0.6], [X2, FL - H], [X2 + 5, FL - H * 0.6], [X2 + W / 5, FL + 1, 1]]); paint(cel([lite(c, 0.5), c, dark(c, 0.3)], 0, FL - 70, 0, FL), 1.4); } } rrect(X + W / 2 - 19, FL - 96, 38, 17, 6); ctx.fillStyle = "rgba(16,10,48,0.92)"; ctx.fill(); ctx.strokeStyle = on && good ? "#8affa0" : i === k ? "#ffffff" : c; ctx.lineWidth = i === k ? 1.8 : 1.2; ctx.stroke(); T(n, X + W / 2, FL - 92.5, { size: 10.5, align: "center", color: on && good ? "#8affa0" : "#ffffff" }); });
      inUI(0.5, 0, () => { rrect(SW / 2 - 66, 40, 132, 28, 8); ctx.fillStyle = "rgba(16,10,48,0.94)"; ctx.fill(); ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 1.6; ctx.stroke(); T(on ? h.q.replace("?", h.L[h.ok]) : h.q, SW / 2, 44.5, { size: 13.5, align: "center", max: 122, color: on ? "#8affa0" : "#ffffff" }); ctx.fillStyle = left < 40 ? "#ff5a6a" : "#ffd34d"; ctx.fillRect(SW / 2 - 56, 62, 112 * clamp(left / h.tl, 0, 1), 2.6); }); break;
    }
    case "whistle": { const y = h.b.y + 6, live = t >= 50 && t < 100; if (live) { ctx.fillStyle = rgba(h.ok ? "#4fc8ff" : "#ff3a4a", 0.16); ctx.fillRect(-10, 0, VW + 20, FL); } for (let i = 0; i < 3; i++) { const r = ((t * 2.4 + i * 26) % 78); if (t < 60) { disc(x, y, r); ctx.strokeStyle = rgba("#ffe14a", 1 - r / 78); ctx.lineWidth = 2; ctx.stroke(); } } inUI(0.5, 0, () => T(t < 50 ? "삑! 멈춰요!" : t < 100 ? (h.ok ? "얼음!" : "앗!") : "땡!", SW / 2, 44, { size: 21, align: "center", color: t < 50 ? ((frame >> 2) % 2 ? "#ffe14a" : "#ffffff") : h.ok ? "#a8f0ff" : "#ff8a9a" })); if (t < 50) inUI(0.5, 0, () => { ctx.fillStyle = "#ffe14a"; ctx.fillRect(SW / 2 - 40, 70, 80 * (1 - t / 50), 3); }); break; }
  }
}
function needleArt(x, y, L, d) { ctx.fillStyle = INK; const X = Math.min(x, x + d * L); ctx.fillRect(X - 1, y - 3.6, L, 7.2); ctx.fillStyle = cel(["#ffffff", "#b8c4dc", "#5a6684"], 0, y - 3, 0, y + 3); ctx.fillRect(X, y - 2.6, Math.max(0, L - 2), 5.2); poly([[x + d * (L - 4), y - 4], [x + d * (L + 13), y], [x + d * (L - 4), y + 4]]); paint("#eef4ff", 1.2); }
function drawTrioShot(b, x, y, r, t) {
  const c = PCOL[(b.c || 0) % 5];
  switch (b.kind) {
    case "cake": at(x, y, t * 0.16, () => { glow(0, 0, 15, "#ffb04a", 0.5); disc(0, 0, r * 1.25, r * 0.8); paint(cel(["#ffe9a8", "#e8a848", "#a05a1a"], 0, -r, 0, r), 1.5); disc(0, -1, r * 0.8, r * 0.44); ctx.fillStyle = "#c87a2a"; ctx.fill(); rrect(-2, -2.6, 4, 3, 0.6); ctx.fillStyle = "#fff3a8"; ctx.fill(); }); break;
    case "bigbtn": glow(x, y, r * 2, c, 0.5); at(x, y, b.x * 0.11, () => { disc(0, 0, r * 1.1); paint(cel([lite(c, 0.5), c, dark(c, 0.35)], 0, -r, 0, r), 1.7); disc(0, 0, r * 0.76); ctx.strokeStyle = dark(c, 0.3); ctx.lineWidth = 1.2; ctx.stroke(); for (const [a, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { disc(a * r * 0.28, q * r * 0.28, 1.5); ctx.fillStyle = INK; ctx.fill(); } }); break;
    case "brushb": glow(x, y, 14, c, 0.7); at(x, y, Math.atan2(b.vy, b.vx), () => { rrect(-12, -1.6, 9, 3.2, 1.2); paint("#e8a860", 1); ctx.fillStyle = "#e8ecf8"; ctx.fillRect(-4, -2.2, 3, 4.4); blob([[-1, -3, 1], [4, -3.2], [9, 0, 1], [4, 3.2], [-1, 3, 1]]); paint(c, 1.2); }); break;
    case "hoop": glow(x, y, r * 2, "#ff9a3a", 0.5); at(x, y, t * 0.14, () => { disc(0, 0, r * 1.1); paint(cel(["#ffc07a", "#f07a1f", "#a83f0a"], 0, -r, 0, r), 1.6); ctx.strokeStyle = "#4a1f0a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke(); for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * r * 1.3, 0, r * 0.95, d > 0 ? 2.2 : -0.94, d > 0 ? 4.08 : 0.94); ctx.stroke(); } }); break;
    case "hurd": glow(x, y, 16, "#ff6a4a", 0.4); for (const d of [-7, 5]) { ctx.fillStyle = INK; ctx.fillRect(x + d - 0.8, y - 6, 3.6, 15.6); ctx.fillStyle = "#dfe6f4"; ctx.fillRect(x + d, y - 6, 2, 15); } rrect(x - 9, y - 8.4, 18, 6.6, 1.6); paint("#ffffff", 1.4); ctx.fillStyle = "#ff5a3a"; for (const d of [-7, -1, 5]) ctx.fillRect(x + d, y - 7.6, 3, 5); break;
  }
}

/* ---------- 새 기술 세 가지 ---------- */
Object.assign(SKC, { prac: 20, art: 22, pe: 20 });
function trioSkill(w, S, f, mx, gy) {
  if (w === "prac") { S({ kind: "bigneed", x: mx - 14, y: gy - 6, w: 34, h: 12, vx: f * 5.4, f, dmg: 4, bd: 2.3, life: 64, ghost: true, x0: mx }); sfx.wind(); sfx.big(); }
  else if (w === "art") { for (let i = 0; i < 3; i++) S({ kind: "splatb", x: mx - 7, y: gy - 8, w: 14, h: 14, vx: f * (1.7 + i * 1.15), vy: -3.6 - (i % 2) * 0.7, dmg: 3, bd: 1.7, life: 170, ghost: true, c: i * 2 % 5 }); sfx.bubble(); sfx.big(); }
  else { pBullets = pBullets.filter(b => b.kind !== "bball"); S({ kind: "bball", x: mx - 9, y: gy - 9, w: 18, h: 18, vx: f * 3.3, vy: -2.6, dmg: 4, bd: 2, life: 230, ghost: true }); sfx.kick(); sfx.big(); }
}
function moveTrioShot(b) {
  const p = player, T = 16;
  if (b.kind === "bigneed") { if (b.life === 36) { b.back = 1; b.hits = new Set(); sfx.dash(); } if (b.back) { const dx = p.x + 6 - b.x - 17, dy = p.y + 10 - b.y - 6; b.vx = clamp(dx * 0.2, -6.4, 6.4); b.y += clamp(dy * 0.2, -4, 4); if (Math.abs(dx) < 12 && b.life < 32) { b.dead = true; addMana(4); } } b.x += b.vx; return true; }
  if (b.kind === "splatb") {
    if (b.pool) { if (b.life % 20 === 0) b.hits = new Set(); return true; } b.vy = Math.min(b.vy + 0.2, 5); b.x += b.vx; b.y += b.vy; const cx = b.x + 7, ty = Math.floor((b.y + 14) / T);
    if (b.vy > 0 && (solidAt(Math.floor(cx / T), ty) || tileAt(Math.floor(cx / T), ty) === "=")) { b.pool = 1; b.w = 40; b.h = 12; b.x = cx - 20; b.y = ty * T - 12; b.life = 110; b.hits = new Set(); b.bd = 1.3; b.vx = 0; burst(cx, b.y + 8, PCOL[b.c], 14, 2.8); sfx.bubble(); } else if (solidAt(Math.floor((cx + Math.sign(b.vx) * 7) / T), Math.floor((b.y + 5) / T))) b.vx *= -0.4; return true;
  }
  if (b.kind === "bball") { b.vy = Math.min(b.vy + 0.24, 5.4); b.x += b.vx; if (solidAt(Math.floor((b.vx > 0 ? b.x + 18 : b.x) / T), Math.floor((b.y + 8) / T)) || (cam.lock && (b.x < roomL() || b.x + 18 > roomR()))) { b.x -= b.vx; b.vx = -b.vx; b.hits = new Set(); sfx.kick(); } b.y += b.vy; const ty = Math.floor((b.y + 18) / T), tx = Math.floor((b.x + 9) / T); if (b.vy > 0 && (solidAt(tx, ty) || "=".includes(tileAt(tx, ty) || "?"))) { b.y = ty * T - 18; b.vy = -4.3; b.hits = new Set(); sfx.kick(); dust(b.x + 9, ty * T, 1); dust(b.x + 9, ty * T, -1); } return true; }
  return false;
}
function drawTrioSkill(b, x, y, d, t) {
  if (b.kind === "bigneed") { const f = b.back ? -b.f : b.f, px = player.x + 6 - cam.x, py = player.y + 10; ctx.strokeStyle = "#ff6a5a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + x) / 2, (py + y) / 2 + Math.sin(t * 0.4) * 9, x - b.f * 16, y); ctx.stroke(); glow(x, y, 24, "#ffd08a", 0.6); needleArt(x - b.f * 18, y, 30, b.f); }
  else if (b.kind === "splatb") { const c = PCOL[b.c]; if (b.pool) { const k = Math.min(1, b.life / 14), Y = b.y + 12; glow(x, Y - 4, 26, c, 0.5 * k); blob([[x - 21 * k, Y + 1, 1], [x - 13 * k, Y - 6 * k], [x - 3, Y - 9 * k + Math.sin(t * 0.2)], [x + 10 * k, Y - 6 * k], [x + 21 * k, Y + 1, 1]]); paint(cel([lite(c, 0.45), c, dark(c, 0.25)], 0, Y - 9, 0, Y), 1.4); for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i * 9) % 24; disc(x - 10 + i * 10, Y - 6 - q * 0.5, 1.8 * (1 - q / 24)); ctx.fillStyle = lite(c, 0.4); ctx.fill(); } } else { glow(x, y, 18, c, 0.7); at(x, y, t * 0.2, () => { blob([[-7, 0], [-4, -6], [3, -7], [7, -1], [5, 6], [-3, 7]]); paint(cel([lite(c, 0.5), c, dark(c, 0.25)], 0, -7, 0, 7), 1.4); disc(-2, -3, 1.8); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fill(); }); } }
  else drawTrioShot({ kind: "hoop" }, x, y, 8.4, t);
}
Object.assign(SKDRAW, {
  prac: (x, y, r) => { at(x, y, -0.7, () => needleArt(-r * 0.75, 0, r * 0.95, 1)); },
  art: (x, y, r) => { [[-0.35, 0.2, 0], [0.35, 0.1, 2], [0, -0.4, 3]].forEach(([a, b, c]) => { disc(x + a * r, y + b * r, r * 0.36); ctx.fillStyle = PCOL[c]; ctx.fill(); }); },
  pe: (x, y, r) => { drawTrioShot({ kind: "hoop" }, x, y, r * 0.6, 0); },
});
Object.assign(SKDEMO, {
  prac: (x, y, W, t) => { const q = t % 80, X = q < 40 ? q * W / 40 : W - (q - 40) * W / 40; ctx.strokeStyle = "#ff6a5a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + X / 2, y + 8, x + X - 14, y - 6); ctx.stroke(); needleArt(x + X - 14, y - 6, 26, 1); },
  art: (x, y, W, t) => { const q = t % 80; for (let i = 0; i < 3; i++) { const L = W * (0.3 + i * 0.3); if (q < 28) drawTrioSkill({ kind: "splatb", c: i * 2 % 5 }, x + L * q / 28, y - 6 - Math.sin(q / 28 * Math.PI) * 22 + q * 0.6, 1, t); else drawTrioSkill({ kind: "splatb", pool: 1, c: i * 2 % 5, life: 80 - q, y: y + 2 }, x + L, y, 1, t); } },
  pe: (x, y, W, t) => { const q = t % 80; drawTrioShot({ kind: "hoop" }, x + q * W / 76, y + 6 - Math.abs(Math.sin(q * 0.12)) * 26, 8, t); },
});
for (const w of ["prac", "art", "pe"]) SKFX[w] = ["ring", 0];
