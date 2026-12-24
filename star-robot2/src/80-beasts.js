/* ============ 먹물 용과 화난 지우개 (그림: tools/art_beasts.py) ============ */
function inkDragonArt(z) {
  const X0 = z.wx - cam.x, W = 7 * 19, go = z.go ? 1 : 0.35, hx = X0 + W; ctx.imageSmoothingQuality = "medium";
  const Y = u => { const q = clamp((u - 10) / 19, 0, 6), i = Math.min(5, Math.floor(q)), a = q - i, k = a * a * (3 - 2 * a), y = lerp(z.body[i].y, z.body[i + 1].y, k), o = u < 10 ? 10 - u : 0; return y + Math.sin(frame * 0.09 + o * 0.05) * o * 0.05 * go; };
  const leg = (u, back, ph) => { const s = Math.sin(frame * 0.12 * (z.go ? 1 : 0.3) + ph) * 0.3 * go; at(X0 + u, Y(u) + 14, s + (back ? 0.12 : 0), () => { if (back) ctx.globalAlpha *= 0.62; ctx.drawImage(ART.dr_leg, -17, -7, 32, 32); }); };
  for (let i = 0; i < 9; i++) { const u = (i * 23 + frame * 0.3) % (W + 60) - 50, y = Y(u) + 22 + Math.sin(frame * 0.05 + i * 2) * 3; disc(X0 + u, y, 13 + i % 3 * 4, 5 + i % 2 * 2); ctx.fillStyle = "rgba(16,18,46,0.3)"; ctx.fill(); } // 먹구름
  leg(34, true, 1.6); leg(108, true, 3.4);
  ctx.save(); const ty = Y(0); at(X0 + 1, ty + 12, Math.sin(frame * 0.06) * 0.05, () => ctx.drawImage(ART.dr_tail, -59.6, -19, 60, 44)); ctx.restore();
  for (let u = 0; u < W; u += 3) { if (X0 + u > VW + 4 || X0 + u < -8) continue; const y = Y(u + 1.5) - 7, w = Math.min(3, W - u); ctx.drawImage(ART.dr_body, (u % 48) * 4, 0, w * 4, 136, X0 + u, y, w + 0.25, 34); }
  leg(24, false, 0); leg(98, false, 1.9);
  const hy = Y(W) + Math.sin(frame * 0.09) * 1.2, t = Math.sin(frame * 0.05) * 0.035;
  at(hx + 2, hy + 12, t, () => {
    ctx.drawImage(ART.dr_head, -25, -41, 84, 68);
    for (const [y0, d, ph] of [[-7, -1, 0], [-2, 1, 1.4]]) { // 물결치는 수염
      const w = Math.sin(frame * 0.08 + ph) * 5, v = Math.cos(frame * 0.08 + ph) * 4; ctx.lineCap = "round"; for (const [lw, c] of [[2.5, INK], [1.4, "#d89c34"], [0.5, "#fff0a0"]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(48, y0); ctx.bezierCurveTo(63, y0 + d * 2 + v * 0.4, 52 + w * 0.5, y0 + d * 17, 64 + w, y0 + d * 19 + v); ctx.quadraticCurveTo(70 + w, y0 + d * 20 + v, 71 + w * 1.4, y0 + d * 15 + v * 1.6); ctx.stroke(); }
    }
    glow(25, -9, 9, "#ffd34d", 0.35 + 0.15 * Math.sin(frame * 0.1)); if (frame % 190 > 183) { ctx.fillStyle = "#18204a"; disc(24.5, -9, 6.4, 3.4); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18.6, -8.6); ctx.quadraticCurveTo(25, -5.6, 30.6, -8.4); ctx.stroke(); }
  });
  if (frame % 9 === 0) parts.push({ x: z.wx + rnd(-30, W), y: hy + 25, vx: -0.3, vy: 0.5, life: 34, max: 34, color: frame % 2 ? "#1a2044" : "#4c64b0", size: 2.2 });
  if (frame % 46 < 10 && frame % 2 === 0) parts.push({ x: hx + cam.x + 54, y: hy + 3, vx: rnd(0.6, 1.5), vy: rnd(-0.9, -0.2), life: 26, max: 26, color: "#c8d4ff", size: 2 }); // 콧김
}
function eraserArt(z, x) {
  ctx.imageSmoothingQuality = "medium"; if (x > 20) { ctx.fillStyle = "#f6f4fc"; ctx.fillRect(-10, 0, x - 26, SH); }
  const o = frame * 1.5 % 108; for (const [dx, sp, a] of [[9, -1, 0.75], [0, 1, 1]]) { ctx.globalAlpha = a; for (let i = -1; i < 4; i++) ctx.drawImage(ART.er_foam, x - 42 + dx + Math.sin(frame * 0.13 + dx) * 2, i * 108 + (sp > 0 ? o : 108 - o), 56, 108.2); } ctx.globalAlpha = 1;
  const s = Math.sin(frame * 0.2), Y = 104 + s * 22, bite = Math.abs(Math.sin(frame * 0.2)); 
  at(z.on ? Math.max(x - 12, 24) : x - 12, Y, s * 0.09 - 0.05, () => {
    ctx.scale(0.82, 0.82); // 얼굴은 늘 화면 안에
    at(28, 26, -0.35 + Math.sin(frame * 0.2 + 1.2) * 0.4, () => ctx.drawImage(ART.er_fist, -4, -14, 40, 32));
    ctx.save(); ctx.scale(1 + bite * 0.015, 1 - bite * 0.02); ctx.drawImage(ART.er_body, -46, -59, 92, 118); ctx.restore();
    for (const dx of [-15, 13]) glow(dx, -23, 10, "#ffb52e", 0.3 + 0.15 * s);
  });
  if (frame % 2 === 0) { const c = frame % 10 === 0 ? PCOL[frame / 10 % 5] : frame % 4 ? "#ffffff" : "#d8d0e8"; parts.push({ x: z.cx + rnd(-4, 12), y: rnd(30, 190), vx: rnd(1, 3), vy: rnd(-2, 1), life: 24, max: 24, color: c, size: 2.2 }); }
}
