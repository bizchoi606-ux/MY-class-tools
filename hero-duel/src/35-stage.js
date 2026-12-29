/* ============ 무대: 달밤의 궁궐 마당 / 한산도 앞바다 ============ */
const stage = { dim: 0, dimTo: 0, sea: 0, t: 0, tint: [1, 1, 1], now: [1, 1, 1], base: [1, 1, 1], set: null, hot: 0 };
const LAMPS = [-10.5, -7, -3.5, 3.5, 7, 10.5], petals = [];
function ndc(Rg, x0, y0, x1, y1, c, a, add = 0, sk = 0) { if (nq >= MAXQ) return; const o = nq++ * 4 * VF, A = a * (1 - add), P4 = [[x0, y1, Rg.u0, Rg.v0], [x1, y1, Rg.u1, Rg.v0], [x1, y0, Rg.u1, Rg.v1], [x0, y0, Rg.u0, Rg.v1]]; P4.forEach((p, i) => { const q = o + i * VF; vb[q] = p[0]; vb[q + 1] = p[1] + p[0] * sk; vb[q + 2] = 0; vb[q + 3] = 1; vb[q + 4] = p[2]; vb[q + 5] = p[3]; vb[q + 6] = c[0] * a; vb[q + 7] = c[1] * a; vb[q + 8] = c[2] * a; vb[q + 9] = A; vb[q + 10] = Rg.m; }); }
function tickStage() {
  stage.t++; for (const i of [0, 1, 2]) stage.now[i] = lerp(stage.now[i], stage.tint[i], 0.14); stage.dim = lerp(stage.dim, stage.dimTo, 0.12);
  if (stage.t % 5 === 0 && !stage.sea && !stage.set) { const p = Math.random() < 0.7; part(rnd(-9, 9) + cam.x, rnd(2.5, 5), rnd(-1.5, 4), rnd(-0.018, -0.004), -0.008, 0, 260, p ? 0.06 : 0.04, p ? hex("#ff9cc4") : hex("#ffe9a0"), p ? hex("#d85088") : hex("#ffb040"), { dr: 1, g: 0.00003, add: p ? 0.2 : 0.9 }); }
}
function drawStage() {
  const T = stage.now, k = (1 - stage.dim * 0.88) * 0.8, c = [k * T[0], k * T[1], k * T[2]], sea = stage.sea > 0.5, t = stage.t, mul = (r, g, b) => [r * k * T[0], g * k * T[1], b * k * T[2]];
  const A = !sea && stage.set; if (A && A.net) { drawNet(k); return; }
  const hz = cam.up + 0.04, px = cam.x * 0.012; const ink = post.ink > 0.5; if (!sea && !ink) ndc(R.dot, -1.15, -1.15, 1.15, hz, mul(0.13, 0.2, 0.42), 1); /* 산과 땅 사이에 까만 틈이 안 생기게 */ ndc(ink ? R.soft : sea ? R.sky2 : R.sky, -1.15 - px, hz - 0.12, 1.15 - px, 1.25, ink ? [0.6, 0.6, 0.6] : c, 1);
  if (sea) {
    spr(R.moon, 3.2 + cam.x * 0.8, 5.2, 34, 15, 15, mul(1, 0.72, 0.42), 1, 0.35); spr(R.hill3, -11 + cam.x * 0.4, 1.7, 32, 34, 5, c); spr(R.hill3, 19 + cam.x * 0.4, 1.2, 28, 30, 4.2, mul(0.8, 0.75, 0.9), 1, 0, 0, true);
    for (let i = 0; i < 5; i++) spr(R.cloud, ((i * 13 + t * 0.006) % 60) - 30, 8 + i % 3 * 2, 33, 16, 4, mul(1, 0.6, 0.55), 0.4);
    drawSea(k); return;
  }
  spr(R.moon, 10.6 + cam.x * 0.8, 13.2, 40, 14, 14, ink ? [1, 0.05, 0.05] : mul(1.25, 1.25, 1.25), 1, ink ? 0 : 0.3);
  for (let i = ink ? 6 : 0; i < 6; i++) spr(R.cloud, ((i * 14 + t * 0.008) % 72) - 36 + cam.x * 0.7, 8.5 + (i * 37 % 5), 36, 17, 4.6, mul(0.5, 0.62, 1), 0.38);
  spr(R.hill1, -4 + cam.x * 0.6, 5.1, 32, 56, 10.5, c); spr(R.hill2, 7 + cam.x * 0.4, 2.9, 24, 48, 6.6, c);
  if (!A) spr(R.glow, 0, 3, 14.2, 20, 9, mul(1, 0.6, 0.3), 0.25, 1); if (!A) spr(R.palace, 0, 2.95, 14, 13.6, 6.18, mul(0.9, 0.86, 0.92));
  if (!A) for (const [x, z, s, r, f] of [[-8.6, 7.6, 6.2, "pine", 0], [8.8, 7.8, 6.4, "pine", 1], [-13, 8, 6.6, "cherry", 0], [13.2, 8, 6.4, "cherry", 1]]) spr(R[r], x, s * 0.54, z, s * 0.92, s, c, 1, 0, Math.sin(t * 0.012 + x) * 0.008, !!f);
  if (!A || A.wall) for (const s of [-1, 1]) { spr(R.wall, s * 9.6, 0.72, 6.6, 10.6, 1.46, c); spr(R.wall, s * 20.1, 0.72, 6.6, 10.6, 1.46, c); }
  const F = A && A.floor || [1, 1, 1], fl = mul(0.95 * F[0], 0.98 * F[1], 1.1 * F[2]); for (let i = -4; i < 4; i++) for (let j = 0; j < 4; j++) flat(R.floor, i * 6 + 3, -2.6 + j * 6 - 1.6, 6, 6, fl);
  if (A) drawArena(A, k, T, mul);
  /* 젖은 마당에 비친 달빛과 등불 */
  const k2 = 1 - stage.dim * 0.6; flat(R.glow, 2.4 + cam.x * 0.5, 2, 4.6, 11, [0.45, 0.62, 1], 0.34 * k2, 1);
  if (!A || A.lamp) for (const x of LAMPS) { flat(R.glow, x + 0.32, 3.6, 2.2, 6, [1, 0.5, 0.3], 0.4 * k2, 1); }
  if (!A) for (const s of [-1, 1]) spr(R.cherry, s * 7.7, 2.7, 4.6, 4.9, 5.4, mul(0.8, 0.8, 0.95), 1, 0, Math.sin(t * 0.014 + s) * 0.01, s < 0);
  if (!A || A.lamp) for (const x of LAMPS) { const g = 0.9 + Math.sin(t * 0.05 + x) * 0.1, q = [k2 * 0.86, k2 * 0.86, k2 * 0.86]; spr(R.lamp, x, 1.28, 4.4, 0.82, 2.62, q, 1, 0); spr(R.glow, x + 0.34, 1.62, 4.35, 1.9, 1.9, [1, 0.55, 0.36], 0.3 * g * k2, 1); }
}
/* 물결치는 바다 */
const wave = (x, z, t) => Math.sin(x * 0.9 + t * 0.04) * 0.07 + Math.sin(z * 1.3 - t * 0.05 + x * 0.4) * 0.08;
function drawSea(k) {
  const t = stage.t, nx = 22, nz = 16, sx = 34 / nx, Z = j => -6.4 + (j / nz) ** 1.8 * 35; const S = R.sea, U = (i) => S.u0 + (S.u1 - S.u0) * (i % 2 ? 0.98 : 0.02);
  for (let j = nz - 1; j >= 0; j--) for (let i = 0; i < nx; i++) { const x0 = cam.x + (i - nx / 2) * sx, x1 = x0 + sx, z0 = Z(j), z1 = Z(j + 1), y = [wave(x0, z1, t), wave(x1, z1, t), wave(x1, z0, t), wave(x0, z0, t)], l = 0.9 + (y[3] - y[0]) * 3.2, f = clamp((z0 - 5) / 26, 0, 1), o = nq * 4 * VF; quad(S, x0, y[0], z1, x1, y[1], z1, x1, y[2], z0, x0, y[3], z0, [lerp(l, 2.4, f) * k, lerp(l, 1.3, f) * k, lerp(l, 0.9, f) * k], 1, 0); const u0 = U(i), u1 = U(i + 1), v0 = S.v0 + (S.v1 - S.v0) * (j % 2 ? 0.98 : 0.02), v1 = S.v0 + (S.v1 - S.v0) * (j % 2 ? 0.02 : 0.98); [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], q) => { vb[o + q * VF + 4] = u; vb[o + q * VF + 5] = v; }); }
  for (let i = 0; i < 46; i++) { const x = cam.x + ((i * 37.7) % 30) - 15, z = ((i * 17.3) % 14) - 2.5, a = Math.max(0, Math.sin(t * 0.05 + i * 2.1)); spr(R.dot, x, wave(x, z, t) + 0.03, z, 0.34 * a, 0.035, [1, 0.85, 0.65], a * k, 0.8); }
}
const camGoal = { on: 0, x: 0, d: 10, k: 0.09 };
function tickCam(a, b) {
  let x = (a.x + b.x) / 2, d = clamp(Math.abs(a.x - b.x) * 0.98 + 4.4, 8.4, 13), k = 0.08; const hi = Math.max(a.y, b.y);
  if (camGoal.on > 0) { camGoal.on--; x = camGoal.x; d = camGoal.d; k = camGoal.k; } else x = clamp(x, -5, 5); if (G.screen !== "title") d *= clamp(innerWidth / innerHeight / 2, 1, 1.35); // 옆으로 긴 휴대폰에서는 조금 멀리서 봐요
  cam.x = lerp(cam.x, x, k); cam.d = lerp(cam.d, d, k); cam.y = cam.d * 0.215 + hi * 0.06; cam.up = 0.3;
}
const look = (x, d, n, k = 0.1) => Object.assign(camGoal, { x, d, on: n, k });
