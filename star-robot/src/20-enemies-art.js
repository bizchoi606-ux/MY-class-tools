/* ============ 졸개 로봇 그림 (원점은 발밑 가운데, 왼쪽을 봄) ============ */
const ENEMY_ART = {
  walker(e, c, t) { // 태엽 딱정벌레
    const s = Math.sin(t * 0.25), hop = Math.abs(s) * 0.8;
    for (const [x, o] of [[4.6, 0], [0, 2], [-4.4, 4]]) limb(x, -3.4, x + Math.sin(t * 0.25 + o) * 2.2, -0.6 - Math.max(0, Math.cos(t * 0.25 + o)) * 1.4, 1, 0.8, c.D[1], 1.1);
    at(0, -hop, 0, () => {
      at(8.4, -7.6, t * 0.12, () => { blob([[-0.6, -3.4], [2.4, -3.6], [2.4, -0.6], [0, 0], [2.4, 0.6], [2.4, 3.6], [-0.6, 3.4], [-0.8, 0]]); paint(cel(GOLD, 0, -3, 0, 3), 1); });
      blob([[-7.4, -3.6], [-6.6, -8.6], [-1, -12.4], [5.6, -10.6], [8, -5.6], [7, -3]]); paint(cel(c.A, 2, -12, -2, -3), 1.5);
      if (!OV) { ctx.strokeStyle = c.A[2]; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(1, -12); ctx.quadraticCurveTo(3, -7, 1.6, -3.2); ctx.stroke(); disc(4.8, -7.6, 1.2); ctx.fillStyle = c.C; ctx.fill(); disc(-1.6, -9, 1.3); ctx.fill(); }
      blob([[-10.4, -5.6], [-8, -8.6], [-4.4, -8], [-3.8, -3.4], [-7.6, -2.4], [-10.2, -3.4]]); paint(cel(c.D, -6, -9, -7, -2), 1.3);
      disc(-7.6, -5.8, 1.9); paint("#fff", 0.9); if (!OV) { disc(-8.2, -5.7, 0.95); ctx.fillStyle = "#e81e4a"; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-7.4, -8.4); ctx.quadraticCurveTo(-8.4, -11.8, -11.4, -11.4 + s * 0.4); ctx.strokeStyle = OV || INK; ctx.lineWidth = 1.2; ctx.stroke(); disc(-11.4, -11.4 + s * 0.4, 1.1); paint(c.C, 0.9);
    });
  },
  flyer(e, c, t) { // 꼬마 드론
    const w = Math.sin(t * 1.1);
    at(0, -7, Math.sin(t * 0.08) * 0.12, () => {
      limb(0, -5, 0, -7.6, 0.8, 0.8, c.D[1], 1); if (!OV) { ctx.globalAlpha = 0.55; disc(0, -8.2, 8.4 * Math.abs(w) + 1.4, 1); ctx.fillStyle = "#fff"; ctx.fill(); ctx.globalAlpha = 1; } blob([[-7 * w, -8.8], [0, -7.8], [7 * w, -8.8], [0, -9]]); paint(c.D[0], 0.6);
      for (const d of [-1, 1]) at(d * 6.4, 1.6, d * -0.3, () => { blob([[-1.6, -2.4], [1.6, -2.4], [1.9, 2], [0, 4.6, 1], [-1.9, 2]]); paint(cel(c.D, 0, -2, 0, 4), 1.1); });
      disc(0, 0, 6, 5.6); paint(cel(c.A, 2, -6, -2, 6), 1.5); disc(-1.4, 0.2, 3.3, 3.2); paint("#1a1240", 1);
      if (!OV) { disc(-1.9 + Math.sin(t * 0.05) * 0.5, 0.2, 1.8); ctx.fillStyle = c.C; ctx.fill(); disc(-2.5, -0.6, 0.6); ctx.fillStyle = "#fff"; ctx.fill(); glow(-1.9, 0.2, 6, c.C, 0.5); }
      blob([[-3.4, 4.6], [3.4, 4.6], [2, 6.8], [-2, 6.8]]); paint(c.D[1], 1);
    });
  },
  turret(e, c, t) { // 눈알 포탑
    const op = e.cd < 35 ? 1 : 0.25; e.op = lerp(e.op || 0, op, 0.2);
    blob([[-8, 0, 1], [-6.6, -4], [6.6, -4], [8, 0, 1]]); paint(cel(c.D, 0, -4, 0, 0), 1.4); if (!OV) { ctx.fillStyle = c.C; for (const x of [-4.4, 0, 4.4]) { disc(x, -1.8, 0.7); ctx.fill(); } }
    disc(0, -9, 6.4); paint(cel(c.A, 3, -15, -3, -3), 1.5);
    at(0, -9, e.aim || Math.PI, () => { const q = e.op; blob([[3, -2.6], [8.6 + q * 1.4, -2.2], [8.6 + q * 1.4, 2.2], [3, 2.6]]); paint(cel(c.D, 0, -3, 0, 3), 1.2); if (q > 0.5) glow(10, 0, 6, c.C, 0.8); });
    disc(0, -9, 3.9); paint("#1a1240", 1); if (!OV) { const a = e.aim || Math.PI; disc(Math.cos(a) * 1.3, -9 + Math.sin(a) * 1.3, 2.2 * (0.35 + e.op * 0.65)); ctx.fillStyle = e.op > 0.6 ? "#ff3a5a" : c.C; ctx.fill(); }
  },
  hopper(e, c, t) { // 용수철 개구리
    const air = !e.onGround, k = air ? 1 : e.cd < 14 ? -0.7 : Math.sin(t * 0.1) * 0.1, h = 6 + k * 2.6;
    for (const x of [-4.6, 4.6]) { ctx.beginPath(); ctx.moveTo(x, -h); for (let i = 1; i <= 5; i++) ctx.lineTo(x + (i % 2 ? 1.6 : -1.6), -h + (h - 1) * i / 5); ctx.strokeStyle = OV || INK; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = OV || "#d8dcf0"; ctx.lineWidth = 1.1; ctx.stroke(); blob([[x - 3.4, 0, 1], [x - 2.6, -2], [x + 2.4, -2], [x + 3.2, 0, 1]]); paint(c.D[1], 1.1); }
    at(0, -h, 0, () => {
      blob([[-8, -1], [-6.8, -6], [0, -8.4], [6.8, -6], [8, -1], [4, 1.6], [-4, 1.6]]); paint(cel(c.A, 3, -8, -3, 1), 1.5); blob([[-6.6, -1.4], [-1, -0.4], [5, -1.4], [3, 1], [-4, 1]]); paint(c.C, 0);
      for (const x of [-4.4, 2.6]) { disc(x, -8, 2.7); paint(cel(c.A, x + 1, -10, x - 1, -6), 1.2); disc(x - 0.6, -8.2, 1.7); paint("#fff", 0); if (!OV) { disc(x - 1.1, -8.1, 0.95); ctx.fillStyle = INK; ctx.fill(); } }
      if (!OV) { ctx.beginPath(); ctx.moveTo(-6.4, -2.8); ctx.quadraticCurveTo(-1, -0.6, 4, -2.8); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke(); }
    });
  },
  guard(e, c, t) { // 방패 병사
    const s = e.vx ? Math.sin(t * 0.2) : 0, open = e.open ? 1 : 0; e.sh = lerp(e.sh || 0, open, 0.15);
    for (const [x, o] of [[2.6, 1], [-2.6, -1]]) { limb(x, -6, x + s * o * 2.4, -1.6, 1.6, 1.4, c.D[1], 1.2); blob([[x + s * o * 2.4 - 3.4, 0, 1], [x + s * o * 2.4 - 2, -2.4], [x + s * o * 2.4 + 2, -2.2], [x + s * o * 2.4 + 2.4, 0, 1]]); paint(c.A[2], 1.1); }
    blob([[-5, -14], [0, -15.4], [5.4, -13.6], [5.6, -7], [3, -4.6], [-3.4, -4.6], [-5, -8]]); paint(cel(c.A, 4, -15, -3, -5), 1.5);
    blob([[-5.6, -17.4], [-4, -21.4], [1, -22.4], [5, -20], [5.2, -15.6], [0, -13.6], [-5, -14.6]]); paint(cel(c.D, 3, -22, -2, -14), 1.4);
    if (!OV) { ctx.fillStyle = INK; blob([[-6, -19.4], [0, -19.8], [1.4, -17.8], [-5.6, -16.8]]); ctx.fill(); ctx.fillStyle = "#ffe14a"; disc(-3.6, -18.2, 1.1, 0.8); ctx.fill(); disc(-0.8, -18.4, 0.8, 0.7); ctx.fill(); glow(-3, -18.2, 5, "#ffe14a", 0.5); }
    blob([[-0.6, -21.6], [4, -27, 1], [6.4, -21], [4, -18.8]]); paint(c.C, 1.2);
    at(lerp(-8.4, -5.6, e.sh), lerp(-10.6, -21, e.sh), e.sh * 0.9, () => { blob([[-2.4, -7.4], [1.6, -8.4], [2.8, 0], [1.4, 8, 1], [-2.6, 6], [-3.4, 0]]); paint(cel(["#ffffff", "#c6d2ee", "#7f8cc0"], 0, -8, -1, 8), 1.5); star(-0.4, -0.6, 2.4, 1.1, 4, 0.78); paint(c.C, 0.8); });
    if (e.sh > 0.5) { limb(-3, -11, -8.6, -11, 1.6, 1.8, c.D[1], 1.2); glow(-10, -11, 6, "#ff5a5a", 0.7); }
  },
  bomber(e, c, t) { // 폭탄 비행선
    at(0, -9 + Math.sin(t * 0.06) * 1, 0, () => {
      at(9.6, 0, 0, () => { blob([[-2, -1.6], [3.4, -5], [4.4, 0], [3.4, 5], [-2, 1.6]]); paint(cel(c.D, 0, -5, 0, 5), 1.2); });
      blob([[-11, 0], [-7, -5.8], [2, -7], [9, -3.6], [10.4, 0], [9, 3.4], [2, 5.8], [-7, 5]]); paint(cel(c.A, 2, -7, -1, 6), 1.6);
      if (!OV) { ctx.strokeStyle = c.A[2]; ctx.lineWidth = 0.8; for (const x of [-3, 4]) { ctx.beginPath(); ctx.moveTo(x, -6.4); ctx.quadraticCurveTo(x - 1.6, 0, x, 5.4); ctx.stroke(); } poly([[-10.6, -1.6], [-6, -3.6], [-6.6, 0.4]]); ctx.fillStyle = "#fff"; ctx.fill(); disc(-8, -1.6, 0.9); ctx.fillStyle = "#e81e4a"; ctx.fill(); poly([[-9.8, 2], [-5, 1.4], [-5.6, 3], [-7, 2.4], [-7.6, 3.6]]); ctx.fill(); }
      blob([[-4, 5.4], [4, 5.4], [3, 8.4], [-3, 8.4]]); paint(cel(c.D, 0, 5, 0, 8), 1.2); if (e.cd < 30) { disc(0, 9.6, 2.4); paint("#2a2348", 1); }
    });
  },
  diver(e, c, t) { // 천장에 매달린 가시 박쥐
    if (e.mode) at(0, -7, 0, () => { const w = Math.sin(t * 0.5) * 0.5; for (const d of [-1, 1]) at(d * 3, -1, d * w, () => { blob([[0, -1.6], [d * 6, -6], [d * 11, -3, 1], [d * 7.6, 0.4], [d * 7, 3.4, 1], [d * 3, 2]]); paint(cel(c.D, 0, -6, 0, 3), 1.3); }); disc(0, 0, 5); paint(cel(c.A, 2, -5, -2, 5), 1.4); poly([[-4, -3.4], [-3.4, -8.4], [-0.6, -4.6]]); paint(c.A[1], 1.1); poly([[4, -3.4], [3.4, -8.4], [0.6, -4.6]]); paint(c.A[1], 1.1); eyeS(-2, -0.6, 1.2, 1.4, 0.7, "#ffe14a"); eyeS(1.6, -0.6, 1.2, 1.4, -0.7, "#ffe14a"); if (!OV) { ctx.fillStyle = "#fff"; poly([[-1.6, 2.4], [-0.2, 2.4], [-0.9, 4.6]]); ctx.fill(); poly([[0.4, 2.4], [1.8, 2.4], [1.1, 4.6]]); ctx.fill(); } });
    else at(0, -14, 0, () => { blob([[-3.6, 0], [3.6, 0], [5.4, 6], [3, 12], [0, 14, 1], [-3, 12], [-5.4, 6]]); paint(cel(c.D, 3, 0, -3, 12), 1.4); if (!OV) { ctx.strokeStyle = c.D[2]; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 12); ctx.stroke(); if (t % 120 < 90) { ctx.fillStyle = "#ffe14a"; disc(-1.8, 9, 0.8, 0.5); ctx.fill(); disc(1.8, 9, 0.8, 0.5); ctx.fill(); } } });
  },
  mine(e, c, t) { // 떠다니는 가시 기뢰
    at(0, -7, t * 0.02, () => { for (let i = 0; i < 8; i++) at(0, 0, i * TAU / 8, () => { poly([[4, -1.7], [8.6, 0], [4, 1.7]]); paint("#e8ecff", 1); }); disc(0, 0, 5.4); paint(cel(c.D, 2, -5, -2, 5), 1.4); }); disc(0, -7, 2.4); paint((t >> 4) % 2 ? "#ff4a5a" : "#7a1030", 1); if ((t >> 4) % 2) glow(0, -7, 9, "#ff4a5a", 0.6);
  },
  golem(e, c, t) { // 문지기 골렘 (중간 보스)
    const air = !e.onGround, k = e.cd < 26 && !air ? 1 : 0, b = Math.sin(t * 0.07) * 0.5 + k * 2.4;
    for (const x of [-5.6, 5.6]) { limb(x, -9 + b, x * 1.15, -3.4, 3, 2.8, c.D[1], 1.4); blob([[x * 1.15 - 5, 0, 1], [x * 1.15 - 4, -4.4], [x * 1.15 + 3.6, -4.4], [x * 1.15 + 4.6, 0, 1]]); paint(cel(c.A, 0, -5, 0, 0), 1.4); }
    at(0, b - (air ? 2 : 0), 0, () => {
      const arm = (d, n) => { const a = k || (air && e.vy < 0) ? -2.2 : air ? -1.4 : 0.15 + Math.sin(t * 0.07) * 0.06; at(d * 11, -22, d * -a * (d < 0 ? -1 : 1) * -1, () => { limb(0, 0, 0, 7, 3, 2.6, n[1], 1.4); blob([[-4.4, 6.4], [4.4, 6.4], [5, 12], [3, 15.4], [-3, 15.4], [-5, 12]]); paint(cel(n, 2, 6, -2, 15), 1.5); }); };
      arm(1, c.D);
      blob([[-10.4, -26], [0, -29], [10.4, -26], [11.6, -18], [7.4, -9], [-7.4, -9], [-11.6, -18]]); paint(cel(c.A, 6, -29, -6, -9), 1.7);
      disc(0, -18, 4.6); paint(cel(GOLD, 2, -22, -2, -14), 1.3); disc(0, -18, 2.8); paint("#ff5a4a", 0.8); glow(0, -18, 10 + k * 6, "#ff5a4a", 0.8);
      blob([[-5.6, -28], [-4.4, -34], [0, -35.6], [4.4, -34], [5.6, -28], [0, -26]]); paint(cel(c.D, 3, -35, -3, -26), 1.5); if (!OV) { ctx.fillStyle = INK; ctx.fillRect(-4.8, -32, 8.4, 2.6); ctx.fillStyle = "#ffe14a"; ctx.fillRect(-4, -31.5, 2.2, 1.6); ctx.fillRect(0, -31.5, 2.2, 1.6); glow(-1, -30.6, 8, "#ffe14a", 0.5); }
      for (const d of [-1, 1]) { blob([[d * 7, -29], [d * 13, -28], [d * 15, -22], [d * 9, -20.4], [d * 6.6, -24]]); paint(cel(c.A, 0, -29, 0, -20), 1.4); disc(d * 11, -24.6, 1.3); paint(c.C, 0.7); }
      arm(-1, c.A);
    });
  },
  lava(e, c, t) { at(0, -6, e.vy > 0 ? Math.PI : 0, () => flameTip(0, 0, 1.25, t, 0)); },
};
const enCol = th => th.EC || (th.EC = { A: tri(th.en.a), D: tri(th.en.b), C: th.en.c });
function drawEnemyArt(e, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(e.dir > 0 ? -scale : scale, scale); const old = OV; if (e.flash > 0 && (frame >> 1) % 2) OV = "#ffffff";
  if (!drawEnemySpr(e, enCol(e.th || stage.th).A)) ENEMY_ART[e.type](e, enCol(e.th || stage.th), frame + (e.seed || 0)); OV = old; ctx.restore();
}
