/* ============ 땅과 발판 그림: 배경 원화에서 오린 조각을 붙여요 (tools/art_pads.py) ============ */
const gdReady = id => ART["gd_" + id], plReady = id => ART["pl_" + id];
/* 땅 한 칸: v = 가로 4칸 + 4 × 세로 3칸 + 12 × 깊이 */
function groundTile(id, v, mask) {
  const im = ART["gd_" + id], sx = v % 4 * 64, U = mask & 1, d = Math.floor(v / 12); ctx.imageSmoothingQuality = "high";
  if (!U) ctx.drawImage(im, sx, 0, 64, 76, 0, -3, 16.05, 19); else ctx.drawImage(im, sx, 76 + (v >> 2) % 3 * 64, 64, 64, 0, 0, 16.05, 16.05);
  if (d > 1) { ctx.fillStyle = `rgba(14,6,30,${(d - 1) * 0.14})`; ctx.fillRect(0, 0, 16.05, 16.05); }
  if (d === 1) { const g = ctx.createLinearGradient(0, 0, 0, 9); g.addColorStop(0, "rgba(10,4,24,0.45)"); g.addColorStop(1, "rgba(10,4,24,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 16.05, 9); }
  if (!U && id !== "soc" && id !== "eng") topLine(id, 0, 16.05);
  const y0 = U ? 0 : -0.75;
  if (!(mask & 8)) { ctx.fillStyle = "rgba(255,240,220,0.3)"; ctx.fillRect(1, y0, 1, 16); ctx.fillStyle = INK; ctx.fillRect(0, y0, 1, 17); }
  if (!(mask & 2)) { ctx.fillStyle = "rgba(10,4,24,0.42)"; ctx.fillRect(12.6, y0, 2.6, 17); ctx.fillStyle = INK; ctx.fillRect(15.05, y0, 1, 17); }
  if (!(mask & 4)) { ctx.fillStyle = "rgba(10,4,24,0.45)"; ctx.fillRect(0, 12.6, 16.05, 2.6); ctx.fillStyle = INK; ctx.fillRect(0, 15.05, 16.05, 1); }
}
function platTile(id, mask) {
  const im = ART["pl_" + id], l = mask & 8, r = mask & 2; ctx.imageSmoothingQuality = "high";
  if (!l && !r) { ctx.drawImage(im, 0, 0, 32, 40, 0, -0.75, 8.05, 10); ctx.drawImage(im, 160, 0, 32, 40, 8, -0.75, 8, 10); } else ctx.drawImage(im, l ? r ? 64 : 128 : 0, 0, 64, 40, 0, -0.75, 16.05, 10);
  topLine(id, l ? 0 : 1.2, r ? 16.05 : 14.8);
}
function topLine(id, x0, x1) { const c = THEMES[id].top; ctx.fillStyle = lite(c[0], 0.35); ctx.fillRect(x0, 0, x1 - x0, 1); ctx.fillStyle = rgba(c[0], 0.6); ctx.fillRect(x0, 1, x1 - x0, 1); ctx.fillStyle = "rgba(10,4,24,0.35)"; ctx.fillRect(x0, 2, x1 - x0, 0.5); } // 밟는 곳은 또렷하게
/* 이어진 발판의 한 칸: 양 끝 조각은 끝에만, 가운데 조각은 되풀이 */
function padPic(k, x, y, tx, L, R, sy, sh, loop) {
  const im = ART[k]; if (!im) return false; const n = im.width / 64, i = loop ? (tx % n + n) % n : L ? 0 : R ? n - 1 : n < 4 ? 1 : 1 + tx % (n - 2), h = sh || im.height; ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(im, i * 64, sy || 0, 64, h, x, y, 16.05, h / 4); return true;
}
/* 통째로 그리는 발판의 한 칸: 길이에 맞는 그림이 있을 때 */
function padWhole(k, x, y, tx, ty) {
  const s = runX(tx, ty), c = tileAt(tx, ty); let n = tx - s + 1; while (tileAt(s + n, ty) === c) n++; const im = ART[k + n] || ART[k + 4] || ART[k + 3]; if (!im) return false; const m = im.width / 64, i = tx - s; ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(im, (n === m ? i : i === 0 ? 0 : i === n - 1 ? m - 1 : 1 + (i - 1) % Math.max(1, m - 2)) * 64, 0, 64, im.height, x, y, 16.05, im.height / 4); return true;
}
/* 빛은 첫 칸에서 한꺼번에 깔아야 칸 사이 줄이 안 보여요 */
function padGlow(x, y, tx, ty, L, r, c, k) { if (!L) return; const t = tileAt(tx, ty); for (let i = 0; tileAt(tx + i, ty) === t; i++) if (x + i * 16 < VW + 20) glow(x + i * 16 + 8, y, r, c, k); }
function padEnds(x, y, h, L, R, c) { ctx.fillStyle = c || INK; if (L) ctx.fillRect(x - 0.9, y, 1, h); if (R) ctx.fillRect(x + 15.95, y, 1, h); }
/* 섬 발판. 그림으로 그렸으면 true */
function drawPadArt(c, x, y, tx, ty, L, R, on) {
  const a0 = ctx.globalAlpha, th = stage.th, id = th.pads; const back = r => { ctx.globalAlpha = a0; return r; };
  if (id === "tide") {
    if (c === "x") { ctx.globalAlpha = a0 * (on ? 1 : 0.45); return back(padWhole("pd_rock", x, y - 3, tx, ty)); }
    const dy = on ? Math.sin(frame * 0.06) * 0.6 : clamp((1 - tideL(frame)) * 26, 0, 26); ctx.globalAlpha = a0 * (on ? 1 : 0.55); return back(padWhole("pd_boat", x, y - 22.2 + dy, tx, ty));
  }
  if (id === "temp") {
    if (c === "x") { if (!on || !ART.pd_ice) return false; padEnds(x, y - 1, 11.5, L, R); padGlow(x, y + 5, tx, ty, L, 15, "#8fe0ff", 0.22); return padPic("pd_ice", x, y - 1, tx, L, R, 0, 0, true); }
    if (c === "y") { if (!ART.pd_lid3) return false; if (on) { for (let i = 0; i < 3; i++) { const q = (frame * 0.6 + i * 9 + tx * 5) % 26; disc(x + 8 + Math.sin(q * 0.4 + i) * 3, y + 12 + q, 3 + q * 0.14); ctx.fillStyle = `rgba(255,255,255,${0.34 * (1 - q / 26)})`; ctx.fill(); } padGlow(x, y + 7, tx, ty, L, 14, "#ff9a5a", 0.4); } else ctx.globalAlpha = a0 * 0.35; return back(padWhole("pd_lid", x, y - 0.75 + (on ? Math.sin(frame * 0.5 + tx) * 0.25 : 7), tx, ty)); }
    return false;
  }
  if (id === "inout") {
    const k = c === "x" ? "pd_in" : "pd_out"; if (!ART[k + 3]) return false; if (!on) { ctx.globalAlpha = a0 * 0.2; padWhole(k, x, y - 0.75, tx, ty); ctx.globalAlpha = a0 * 0.6; ghost(x + (L ? 0 : -1), y, 16 + (L ? 0 : 1) + (R ? 0 : 1), 9, c === "x" ? "#ff5a6a" : "#4f9aff"); return back(true); }
    const j = isl.jT / 16; padGlow(x, y + 5, tx, ty, L, 13 + j * 14, c === "x" ? "#ff5a6a" : "#4f9aff", 0.25 + j * 0.5); return padWhole(k, x, y - 0.75, tx, ty);
  }
  if (id === "frac") { const im = ART.pd_frac; if (!im || !on) return false; const q = fracAt(tx, c, frame), w = q.left < 26 && (frame >> 2) % 2; if (w && c !== "x") ctx.globalAlpha = a0 * 0.55; glow(x + 8, y + 5, 14, "#a87aff", 0.4); ctx.imageSmoothingQuality = "medium"; ctx.drawImage(im, 0, 0, 64, 48, x, y - 0.75, 16.05, 12); return back(true); }
  if (id === "brush") {
    if (c === "y" || !on || !ART.pd_ink) return false; const life = 150 + easeD() * 50, age = frame - (isl.paint[tx + "," + ty] || -999); if (age > life - 34 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.5; const nx = d => tileAt(tx + d, ty) === c && padOk(c, tx + d, ty), l = !nx(-1), r = !nx(1);
    if (age < 14) glow(x + 8, y + 4, 16, "#aab8ff", 0.7 * (1 - age / 14)); if (l || r) { disc(x + (l ? 1 : 15), y + 4.4, 5, 3.8); paint("#2a3266", 1, "#c8d4ff"); } padPic("pd_ink", x, y - 1.6, tx, l, r, 0, 0, true); return back(true);
  }
  if (id === "pan" && c !== "x") { if (!on || !ART.pd_cloth) return false; const b = sewB(tx), left = b ? sewLife(b) - (frame - b.t0) : 99; if (left < 60 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.5; padEnds(x, y - 0.75, 11, L, R); padPic("pd_cloth", x, y - 0.75, tx, L, R, 0, 0, true); return back(true); }
  if (id === "canvas") {
    if (!ART.pd_canvas || !ART.pd_paint) return false; const r = runX(tx, ty), t = isl.paint[r + "," + ty], age = t === undefined ? 1e6 : frame - t, i = (r * 3 + ty) % 5, C = PCOL[i];
    if (!on) { ctx.globalAlpha = a0 * (0.72 + 0.12 * Math.sin(frame * 0.07 + r)); padPic("pd_canvas", x, y - 0.75, tx, L, R); ctx.globalAlpha = a0; ctx.strokeStyle = C; ctx.lineWidth = 1; ctx.setLineDash([3, 2.4]); ctx.beginPath(); ctx.moveTo(x + (L ? 3 : 0), y + 4); ctx.lineTo(x + (R ? 13 : 16), y + 4); ctx.stroke(); ctx.setLineDash([]); if (L) { let n = 1; while (tileAt(tx + n, ty) === "x") n++; isleBrushMini(x + n * 8, y - 9 + Math.sin(frame * 0.09) * 2, C); } return true; }
    padGlow(x, y + 5, tx, ty, L, 14, C, age < 16 ? 0.9 : 0.3); if (400 + easeD() * 140 - age < 60 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.55; padPic("pd_paint", x, y - 0.75, tx, L, R, i * 60, 60); return back(true);
  }
  if (id === "track") {
    if (c === "q") {
      if (!ART.pd_track) return false; padPic("pd_track", x, y - 0.75, tx, L, R, 0, 0, true); const s = (frame * 0.9) % 16; ctx.save(); ctx.beginPath(); ctx.rect(x, y + 2, 16.05, 10.4); ctx.clip(); ctx.fillStyle = `rgba(255,240,170,${0.6 + 0.35 * Math.sin(frame * 0.2 - tx)})`;
      for (const o of [s - 16, s]) { poly([[x + o + 2, y + 3], [x + o + 6, y + 3], [x + o + 10, y + 7.2], [x + o + 6, y + 11.4], [x + o + 2, y + 11.4], [x + o + 6, y + 7.2]]); ctx.fill(); } ctx.restore(); if (L || R) glow(x + 8, y + 2, 16, "#ff9a3a", 0.35); return true;
    }
    const f = ART.pd_tramp, m = ART.pd_mat; if (!f || !m) return false; if (!L) return true; let n = 1; while (tileAt(tx + n, ty) === "x") n++; const w = n * 16, a = frame - ((isl.tr || {})[tx + "," + ty] || -99), dip = a < 26 ? Math.sin(a * 0.6) * 6 * (1 - a / 26) : 0; ctx.imageSmoothingQuality = "medium"; ctx.drawImage(f, x, y - 0.6, w, 20 * w / 48);
    for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22; ctx.drawImage(m, i * 8, 0, 8, 18, x + 1 + (w - 2) * i / 22, y - 0.5 + dip * 4 * u * (1 - u), (w - 2) / 22 + 0.3, 5); } return true;
  }
  return false;
}
function drawPan(x, Y, w, hot) { // 뒤집기 프라이팬
  const im = ART.pd_pan; if (!im) return false; const k = w / 48; if (hot) for (let i = 0; i < 4; i++) glow(x + w * (i + 0.5) / 4, Y + 14, 12, "#ff7a2a", 0.6); for (let i = 0; i < 5; i++) { const X = x + w * (i + 0.5) / 5, h = (hot ? 8 : 4) + Math.sin(frame * 0.4 + i * 2) * 1.6; for (const [z, c] of hot ? [[1, "#ff5a1e"], [0.62, "#ffb52e"], [0.3, "#fff3bd"]] : [[1, "#2f7aff"], [0.55, "#9fe0ff"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X - 2.4 * z, Y + 16); ctx.quadraticCurveTo(X - 2 * z, Y + 16 - h * z * 0.5, X, Y + 16 - h * z); ctx.quadraticCurveTo(X + 2 * z, Y + 16 - h * z * 0.5, X + 2.4 * z, Y + 16); ctx.fill(); } }
  ctx.imageSmoothingQuality = "medium"; ctx.drawImage(im, x - 0.6 * k, Y - 1.6, 75 * k, 15); return true;
}
