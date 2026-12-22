/* ============ 보스 그림: 보스마다 몸이 완전히 달라요 ============
   A = { t: 시간, wind: 공격 준비 0~1, atk: 공격 순간 1→0, air, vy, dash, rage } · 오른쪽을 보고 원점은 발밑 */
function eyeS(x, y, w, h, sl, col, pup) { // 매서운 눈
  if (OV) return;
  glow(x, y, w * 3.2, col, 0.55);
  poly([[x - w, y - h * 0.4 - sl], [x + w, y - h * 0.4 + sl], [x + w * 0.8, y + h * 0.6], [x - w * 0.7, y + h * 0.7]]);
  ctx.fillStyle = col; ctx.fill();
  if (pup) { disc(x + w * 0.25, y + 0.2, 0.55, h * 0.45); ctx.fillStyle = INK; ctx.fill(); }
}
function spikes(x, y, R, r, n, a0, a1, wob, t, fill, lw) { // 갈기·불꽃처럼 뾰족뾰족한 원
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 0.5) / n), k = R + Math.sin(t * 0.22 + i * 1.9) * wob;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); if (i < n) pts.push([x + Math.cos(b + 0.12) * k, y + Math.sin(b + 0.12) * k, 1]);
  }
  blob(pts, 0.12); paint(fill, lw);
}
function flameTip(x, y, s, t, a, c) { // 흔들리는 불꽃
  c = c || ["#fff3a8", "#ffb52e", "#ff5a1f"];
  at(x, y, a || 0, () => {
    const w = Math.sin(t * 0.3) * 0.8, v = Math.sin(t * 0.23 + 1) * 0.6;
    blob([[0, 2], [-2.6, 0], [-2 + w * 0.4, -3], [w, -7.5 + v, 1], [1.7, -3.6], [2.7, -0.4]]); paint(c[2], 1.1);
    blob([[0, 1.4], [-1.5, 0], [w * 0.7, -4.4 + v, 1], [1.6, -0.3]]); paint(c[1], 0); disc(0, 0.3, 0.8, 1.2); paint(c[0], 0);
  }, s);
  glow(x, y - 2 * s, 9 * s, c[2], 0.5);
}
/* 두 발로 서는 보스의 공통 자세 계산 (그림은 보스마다 따로) */
function stance(A, S) {
  const br = Math.sin(A.t * 0.06), w = A.wind, k = A.atk, run = A.dash;
  const hip = -S.hip + (A.air ? -1 : br * 0.3) + w * 2.2 + (run ? 1.6 : 0);
  const lean = (S.lean || 0) - w * 0.22 + k * 0.3 + (run ? 0.55 : 0) + (A.air ? 0.1 : 0);
  let near = [S.st, 0, 0], far = [-S.st, 0, 0];
  if (A.air) { near = [S.st * 0.9, A.vy < 0 ? -4.6 : -2, 0.35]; far = [-S.st * 0.9, A.vy < 0 ? -1.2 : -3.4, 0.6]; }
  else if (run) { const f = A.t * 0.42, leg = q => { const s = Math.sin(q); return [-Math.cos(q) * S.st * 1.7, s > 0 ? -s * 4.5 : 0, s > 0 ? s * 0.6 : 0]; }; near = leg(f); far = leg(f + Math.PI); }
  else if (k > 0) { near = [S.st + k * 3, 0, 0]; far = [-S.st - k * 1.5, 0, 0]; }
  let armN = [0.35 + br * 0.06, -0.7], armF = [0.5 - br * 0.06, -0.8];
  if (A.air) { armN = [-1.2, -0.5]; armF = [2.1, -0.5]; }
  if (run) { armN = [-1.1, -0.4]; armF = [-1.4, -0.3]; }
  armN = [lerp(armN[0], -1.5, w), lerp(armN[1], -1.4, w)]; armF = [lerp(armF[0], 1.9, w), lerp(armF[1], -1.1, w)];
  armN = [lerp(armN[0], 1.65, k), lerp(armN[1], -0.05, k)]; armF = [lerp(armF[0], 0.2, k), lerp(armF[1], -1.3, k)];
  const sn = Math.sin(lean), cs = Math.cos(lean);
  return { br, hip, lean, near, far, armN, armF, loc: (x, y) => [x * cs - y * sn, hip + x * sn + y * cs] };
}
function armOf(s, a, l1, l2, w, c1, c2, hand) {
  const a1 = Math.PI / 2 - a[0], ex = s[0] + Math.cos(a1) * l1, ey = s[1] + Math.sin(a1) * l1, a2 = a1 + a[1];
  limb(s[0], s[1], ex, ey, w, w * 0.85, c1, 1.4);
  at(ex, ey, a2, () => { blob([[-w * 0.8, -w * 0.85], [l2 * 0.5, -w * 1.25], [l2, -w], [l2, w], [l2 * 0.5, w * 1.25], [-w * 0.8, w * 0.85]]); paint(c2, 1.4); at(l2 + 0.4, 0, 0, hand); });
}
function claws(c, r, n) { return () => { for (let i = 0; i < (n || 3); i++) { const y = (i - ((n || 3) - 1) / 2) * r * 0.85; poly([[r * 0.4, y - r * 0.42], [r * 2.1, y + r * 0.15], [r * 0.4, y + r * 0.42]]); paint("#fff6e0", 0.9); } disc(0, 0, r); paint(c, 1.3); }; }
function legOf(hx, hy, f, l1, l2, w, c1, c2, foot, bend) {
  const k = ik(hx, hy, f[0], f[1] - 2.2, l1, l2, bend || -1);
  at(k.x, k.y, f[2] || 0, foot);
  limb(k.kx, k.ky, k.x, k.y, w * 0.9, w * 0.75, c2, 1.4); limb(hx, hy, k.kx, k.ky, w * 1.2, w, c1, 1.4);
}
const pawFoot = (c, cl) => () => { blob([[-3, -1.6], [1.5, -2.2], [5, 0], [5.2, 2.2, 1], [-3.4, 2.2, 1]]); paint(c, 1.3); if (!OV) for (let i = 0; i < 3; i++) { poly([[2.2 + i * 1.3, 0.8], [3.6 + i * 1.3, 2.3], [1.6 + i * 1.3, 2.3]]); ctx.fillStyle = cl || "#fff6e0"; ctx.fill(); } };

const BOSS_ART = {
  /* ---- 파이로온: 불꽃 갈기 사자 ---- */
  lion(A) {
    const t = A.t, O = tri("#f08a28"), D = tri("#8c2f12"), M = A.rage ? ["#ffffff", "#7fd8ff", "#2f6bff"] : ["#ffe27a", "#ff7a1f", "#d52b0c"], P = stance(A, { hip: 14, st: 5.6, lean: 0.08 }), L = P.loc;
    // 꼬리
    ctx.beginPath(); const tx = -13 - Math.sin(t * 0.07) * 2, ty = -15 + Math.cos(t * 0.09) * 2; const b0 = L(-3, 0); ctx.moveTo(b0[0], b0[1]); ctx.bezierCurveTo(-9, -5, -16, -5, tx, ty);
    ctx.strokeStyle = OV || INK; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke(); ctx.strokeStyle = OV || O[1]; ctx.lineWidth = 2; ctx.stroke();
    flameTip(tx, ty, 0.95, t, -0.2, M);
    armOf(L(4.5, -10), P.armF, 5.5, 5, 2.5, O[2], D[2], claws(O[2], 2.4));
    legOf(1, P.hip, P.far, 6.4, 6.4, 2.5, O[2], D[2], pawFoot(O[2]));
    legOf(-1, P.hip, P.near, 6.4, 6.4, 2.7, cel(O, 2, -14, -2, 0), D[1], pawFoot(O[1]));
    at(0, P.hip, P.lean, () => {
      blob([[-5.6, -13], [0, -14.6], [7, -12.6], [7.4, -8], [4, -2.5], [3.8, 1.6], [-3.8, 1.6], [-4, -3], [-6.6, -8]]); paint(cel(O, 5, -14, -5, 1), 1.6);
      blob([[0.5, -11.4], [5.8, -10.8], [5.6, -6.6], [2.8, -4], [0.4, -5.4]]); paint(cel(["#fff0cc", "#ffd592", "#e0944a"], 3, -12, 2, -4), 0.8);
      blob([[-4.4, -1.4], [4.4, -1.4], [4.2, 2.4], [0.4, 4.6, 1], [-4.2, 2.4]]); paint(cel(D, 2, -1, -2, 4), 1.3); disc(0.8, 0.2, 1.7); paint(GOLD[1], 1);
    });
    const h = L(2.6, -17.6);
    at(h[0], h[1], P.lean * 0.4 + P.br * 0.03 - A.wind * 0.2, () => {
      glow(0, 0, 21, M[2], 0.55);
      spikes(-1, -0.5, 14.5, 8.8, 13, 0.7, TAU + 0.2, 1.7, t, M[2], 1.7); spikes(-0.8, -0.3, 11.4, 7.4, 12, 0.5, TAU + 0.1, 1.3, t + 9, M[1], 0); spikes(-0.4, 0, 8.6, 6.4, 11, 0.4, TAU, 0.8, t + 20, M[0], 0);
      for (const s of [[-3.2, -5.6, -0.4], [4, -6, 0.35]]) at(s[0], s[1], s[2], () => { blob([[-1.8, 1], [0, -2.8], [1.8, 1]]); paint(O[1], 1.1); });
      blob([[-5, -2], [-1.6, -5.8], [3.4, -5.6], [6.2, -2.2], [6, 2.4], [2.6, 5.6], [-2.6, 5], [-5.2, 1.6]]); paint(cel(O, 3, -6, -3, 5), 1.4);
      const j = (A.wind + A.atk) * 1.6;
      if (j > 0.2) { blob([[1.6, 3], [7.4, 2.4], [6.6, 4.6 + j], [2.2, 4.8 + j]]); paint("#5a0f12", 1.2); }
      blob([[1.4, 0.4], [4.8, -0.9], [8, 0.6], [8, 3], [4.8, 4], [1.8, 3.2]]); paint(cel(["#fff0cc", "#ffd592", "#e0944a"], 5, -1, 4, 4), 1.1);
      blob([[5.6, -0.8], [8.2, -0.6], [7.4, 1.2]]); paint("#3a1420", 0.6);
      if (!OV) { ctx.fillStyle = "#fff"; poly([[3.4, 3.4], [4.3, 3.2], [4, 5.2]]); ctx.fill(); poly([[6.4, 3.2], [7.2, 2.9], [7, 4.8]]); ctx.fill(); }
      eyeS(1.2, -1.6, 1.5, 1.5, 0.8, "#fff36b", 1); eyeS(5.4, -1.8, 1.1, 1.4, -0.5, "#fff36b", 1);
    });
    armOf(L(-4, -10), P.armN, 5.5, 5.2, 2.8, cel(O, -2, -26, -4, -12), cel(D, 0, -3, 0, 3), claws(O[1], 2.8));
    const s = L(-4.4, -11.4); at(s[0], s[1], P.lean, () => { blob([[-4.4, 1.6], [-3.2, -3.4], [1.4, -4], [4.4, 0.6], [1.6, 2.6]]); paint(cel(D, 0, -4, -1, 2.6), 1.4); flameTip(-0.6, -3.4, 0.6, t + 30, -0.3, M); });
  },
  /* ---- 프로스티: 얼음 갑옷 펭귄 ---- */
  penguin(A) {
    const t = A.t, B = ["#6fa6ff", "#2f57c9", "#1a2f86"], W = ["#ffffff", "#eef6ff", "#b8cdf0"], I = ["#ffffff", "#9be4ff", "#3f9fe8"], Y = ["#fff0a0", "#ffb52e", "#d9781a"], br = Math.sin(t * 0.07);
    const sl = A.dash, wob = !A.air && !sl ? Math.sin(t * 0.09) * 0.05 : 0;
    const body = () => {
      for (const [x, a] of [[-4.6, 0.1], [4.4, -0.1]]) at(x, sl ? -1 : (A.air ? -1 : 0) - 1.6, a, () => { blob([[-3.4, 0], [0, -2.4], [4.6, -0.6], [5.4, 1.7, 1], [-3.4, 1.7, 1]]); paint(cel(Y, 0, -2, 0, 2), 1.4); });
      const fl = 0.5 + br * 0.08 + A.wind * 2.1 - A.atk * 0.6 + (A.air ? 1.3 : 0) + (sl ? 0.9 : 0);
      at(7.6, -16, -fl, () => { blob([[-2.4, -1], [2, -1.6], [3.6, 5], [1.6, 11.4, 1], [-1.6, 7]]); paint(B[2], 1.5); });
      const q = 1 + br * 0.015 + A.wind * 0.05;
      ctx.save(); ctx.scale(q, 2 - q);
      blob([[0, -27.5], [6.6, -25.6], [9.6, -17], [10.4, -8], [7, -1.4], [0, -0.4], [-7, -1.4], [-10.6, -8], [-9.8, -17], [-6.6, -25.4]]); paint(cel(B, 7, -26, -7, -2), 1.8);
      blob([[3, -19.6], [8.2, -16.4], [9.6, -8], [6.4, -2.4], [1.6, -1.8], [-3.4, -4.6], [-4.2, -10.6], [-1.6, -16.8]]); paint(cel(W, 7, -19, -1, -3), 0.9);
      ctx.restore();
      // 얼굴
      blob([[1.4, -24.4], [4.6, -26], [8, -23.4], [8.8, -19.4], [6, -16.8], [2.4, -18.2], [0.6, -21]]); paint(W[1], 0.8);
      eyeS(3.4, -22, 1.4, 1.9, 0.9, A.rage ? "#ff5a7a" : "#1a2f86", 0); eyeS(7.2, -22.2, 1, 1.8, -0.6, A.rage ? "#ff5a7a" : "#1a2f86", 0);
      const j = (A.wind + A.atk) * 1.3;
      if (j > 0.1) { blob([[4.6, -19.4], [12, -18.6 + j], [5, -17.6 + j]]); paint(Y[2], 1.1); }
      blob([[4.4, -20.8], [8, -21.4], [13.2, -18.8, 1], [8, -18.4], [4.6, -18.8]]); paint(cel(Y, 6, -22, 6, -18), 1.2);
      // 얼음 왕관과 목걸이
      for (const [x, h, a] of [[-5, 6, -0.42], [-1.4, 9.4, -0.14], [2.6, 7.6, 0.12], [5.8, 5, 0.36]]) at(x, -25.4, a, () => { poly([[-2.1, 1.6], [-1.7, -h * 0.55], [0, -h], [1.7, -h * 0.5], [2.1, 1.6]]); paint(cel(I, -2, 0, 2, 0), 1.3); });
      glow(0, -30, 11, "#7fe0ff", 0.4);
      blob([[-7.4, -25.6], [0, -27.4], [7.2, -25.8], [7, -23.6], [0, -25], [-7.4, -23.4]]); paint(cel(GOLD, 0, -27, 0, -23), 1.2);
      blob([[-9.6, -15.4], [0, -13.4], [9.8, -15.6], [9.8, -13], [0, -10.4], [-9.8, -12.8]]); paint(cel(I, 4, -15, -6, -10), 1.3); star(3, -12, 2.4, 1.2, 6, t * 0.02); paint("#fff", 0.9);
      at(-8.4, -16.4, fl, () => { blob([[-2.6, -1.8], [2, -1.4], [2, 6.4], [-1.4, 12.6, 1], [-4, 5.6]]); paint(cel(B, -3, 0, 2, 3), 1.6); blob([[-3, -2.8], [2.4, -2.2], [2.4, 2], [-0.4, 3.4], [-3.6, 2]]); paint(cel(I, 0, -3, -1, 3), 1.2); });
    };
    if (sl) at(0, -10.6, 1.35, () => at(0, 14, 0, body)); else at(0, 0, wob - A.wind * 0.1 + A.atk * 0.12 + (A.air ? 0.06 : 0), body);
  },
  /* ---- 볼트리: 번개 여우 ---- */
  fox(A) {
    const t = A.t, Y = ["#fff7b8", "#ffc92e", "#c97a10"], W = ["#ffffff", "#fff4dc", "#dcbf98"], N = ["#5a5f9e", "#2b2c5e", "#181738"], Z = A.rage ? "#ff6bf0" : "#5cf4ff", P = stance(A, { hip: 13.5, st: 4.8, lean: 0.2 }), L = P.loc;
    // 번개 꼬리 셋
    const b = L(-2.4, -0.4);
    for (let i = 0; i < 3; i++) at(b[0], b[1], 0.05 + i * 0.46 + Math.sin(t * 0.08 + i) * 0.12 - (A.dash ? 0.35 : 0) + A.wind * 0.35 * i, () => {
      poly([[0, 1.8], [-6, 1.6], [-5.2, 4.2], [-13, 1.4], [-11.6, 0.2], [-20, -3.4], [-11, -4], [-11.6, -2.2], [-5, -2.6], [-5.6, -1.4], [0, -1.8]]); paint(cel(i === 1 ? Y : [Y[1], Y[2], dark(Y[2], 0.3)], 0, -4, 0, 4), 1.4);
      poly([[-13, -0.8], [-20, -3.4], [-13.4, -3.1]]); paint(W[0], 0.6); glow(-17, -2.6, 6, Z, 0.35 + 0.2 * Math.sin(t * 0.5 + i * 2));
    });
    armOf(L(2.6, -8.6), P.armF, 4.8, 4.6, 1.6, Y[2], N[2], claws(N[1], 1.6));
    const ft = c => () => { blob([[-2, -1.2], [1.6, -1.6], [5.6, 1.2], [5.6, 2.2, 1], [-2.2, 2.2, 1]]); paint(c, 1.2); };
    legOf(0.8, P.hip, P.far, 6.4, 6.2, 1.7, Y[2], N[2], ft(N[2]));
    legOf(-0.8, P.hip, P.near, 6.4, 6.2, 1.9, cel(Y, 2, -14, -2, -2), N[1], ft(N[1]));
    at(0, P.hip, P.lean, () => {
      blob([[-3.8, -10.4], [0, -11.4], [4.4, -10], [3.4, -4.6], [2.6, 1.4], [-2.8, 1.4], [-2.8, -4.4]]); paint(cel(Y, 3, -11, -3, 1), 1.5);
      blob([[0.2, -10.4], [4.6, -9.2], [4.2, -6], [3, -3.6, 1], [2.4, -5, 1], [1.6, -2.8, 1], [0.8, -5]]); paint(W[1], 0.8);
      blob([[-3.4, -1.6], [3.2, -1.6], [3.2, 1.6], [-3.2, 1.6]]); paint(cel(N, 0, -1.6, 0, 1.6), 1.1); poly([[0.8, -1.4], [-0.6, 0.4], [0.4, 0.4], [-0.2, 1.8], [2, -0.2], [0.9, -0.2], [1.8, -1.4]]); paint(Z, 0);
    });
    const h = L(1.8, -15);
    at(h[0], h[1], P.lean * 0.2 + P.br * 0.04 - A.wind * 0.25, () => {
      for (const [x, a, c] of [[2.4, 0.1, Y[2]], [-2.8, -0.35, Y[1]]]) at(x, -3.6, a + Math.sin(t * 0.13) * 0.04, () => { blob([[-2.6, 2, 1], [-1.8, -5], [-0.4, -11, 1], [2.2, -4.4], [2.8, 1.6, 1]]); paint(c, 1.4); blob([[-1, 1], [-0.7, -4], [-0.2, -7.6, 1], [1.3, -3.4], [1.5, 1]]); paint(N[1], 0); poly([[-0.4, -11], [-1.5, -7], [0.9, -7.4]]); paint(N[0], 0.5); });
      blob([[-5.4, 0.4, 1], [-5, -3], [-1, -5.2], [3.4, -4.4], [6, -0.8], [11, 2.4, 1], [6.4, 4], [1.6, 4.8], [-3, 3.8], [-6.8, 4.2, 1]]); paint(cel(Y, 2, -5, -2, 5), 1.5);
      blob([[-5.8, 3.6, 1], [-1.8, 1.4], [3.4, 1.2], [10.4, 2.5, 1], [6, 3.8], [1.4, 4.4], [-2.8, 3.4]]); paint(W[1], 0);
      disc(10.6, 2.2, 1, 0.8); paint(INK, 0);
      eyeS(1.4, -0.8, 1.8, 1.3, 0.9, Z); eyeS(6, -0.6, 1.1, 1.2, -0.2, Z);
      if (!OV) { ctx.fillStyle = N[1]; poly([[-1.4, -4.8], [0.6, -5], [1.6, -2.4]]); ctx.fill(); if (A.atk + A.wind > 0.3) { ctx.fillStyle = "#7a1030"; poly([[4.6, 3.6], [9.2, 3], [5.4, 5.6]]); ctx.fill(); } }
    });
    armOf(L(-2.8, -8.8), P.armN, 4.8, 4.8, 1.8, cel(Y, -2, -24, -4, -14), cel(N, 0, -2, 0, 2), claws(N[1], 1.9));
    if (!OV && (t >> 2) % 5 < 2) { ctx.strokeStyle = Z; ctx.lineWidth = 0.7; const r = mulberry(t >> 2); ctx.beginPath(); let x = r() * 16 - 8, y = -26 + r() * 20; ctx.moveTo(x, y); for (let i = 0; i < 4; i++) { x += r() * 6 - 3; y += r() * 6 - 3; ctx.lineTo(x, y); } ctx.stroke(); }
  },
  /* ---- 게일: 폭풍 독수리 (날아다님) ---- */
  eagle(A) {
    const t = A.t, B = ["#c98a4a", "#8a5226", "#4e2a18"], W = ["#ffffff", "#f3f0ea", "#b9b3c4"], G = ["#c8ffd8", "#4fd68a", "#1d8a5c"], Y = ["#fff0a0", "#ffb52e", "#d9781a"];
    const sp = A.dash ? 0.15 : 0.24, f = Math.sin(t * sp), tilt = (A.dash ? 0.5 : 0.06) + A.atk * 0.2 - A.wind * 0.3;
    const wing = (near) => at(near ? -2.6 : 3.4, -19, 0, () => {
      const a = (A.dash ? -0.5 : f * 0.62 - 0.12) - A.wind * 0.7, c = near ? B : [B[1], B[2], dark(B[2], 0.3)];
      ctx.rotate((near ? -a : -a * 0.9) - 0.15); if (!near) ctx.scale(-0.82, 0.92);
      const b2 = Math.sin(t * sp - 0.7) * 0.3;
      for (let i = 5; i >= 0; i--) at(-4.4 - i * 2.9, -2.4 - i * 0.95, 0.12 + i * 0.24 + b2, () => { const l = 7 + i * 1.9; blob([[-2, -1], [2, -1], [2, l * 0.7], [0, l + 1, 1], [-2, l * 0.7]]); paint(i % 2 ? c[1] : c[0], 1.2); poly([[-1.7, l * 0.74], [0, l + 0.8], [1.7, l * 0.74]]); paint(W[1], 0); });
      blob([[2, 2.4], [2.6, -2.4], [-4, -7.4], [-13, -9.8], [-20.4, -7.6, 1], [-14.6, -3.4], [-7, 1.6]]); paint(cel(c, 0, -10, 0, 2), 1.5);
      blob([[1, -1.6], [-5, -6], [-13, -8.4], [-17.6, -7.2], [-12, -5.6], [-5, -2.4]]); paint(near ? G[1] : G[2], 0.7);
    });
    at(0, f * -1.4, 0, () => at(0, -14, tilt, () => at(0, 14, 0, () => {
      wing(false);
      for (const [x, a] of [[-3.4, -0.5], [-0.6, -0.2], [-5.8, -0.85]]) at(x, -8, a + f * 0.06 + 0.5, () => { blob([[-1.8, 0], [1.8, 0], [1.6, 7.4], [0, 10.4, 1], [-1.6, 7.4]]); paint(cel(B, 0, 0, 0, 9), 1.2); poly([[-1.2, 7.6], [0, 10.2], [1.2, 7.6]]); paint(W[1], 0); });
      for (const x of [3.6, -0.6]) { const g = A.dash || A.wind > 0.3 ? 4 : 0; limb(x, -8, x + 1 + g, -2.6, 1.7, 1.1, Y[2], 1.2); at(x + 1 + g, -2.2, A.dash ? -0.6 : 0.2, () => { for (const a of [-0.5, 0.1, 0.7]) at(0, 0, a, () => { poly([[-0.9, 0], [0, 4.4], [0.9, 0]]); paint(Y[1], 0.9); }); }); }
      blob([[-4.6, -21], [0.6, -23.6], [5.6, -20.6], [6.6, -14], [3.2, -7.6], [-1.6, -6.6], [-5.4, -11]]); paint(cel(B, 5, -22, -4, -8), 1.6);
      blob([[1, -20.4], [5, -19], [5.8, -14], [3.4, -9.6], [0.6, -10.6], [-0.6, -15.4]]); paint(cel(["#ffe9c8", "#e8bd86", "#b98250"], 4, -20, 0, -9), 0.8);
      blob([[-4.6, -19.6], [0, -17], [5.8, -19], [5.4, -16.4], [1, -13.6, 1], [-4, -16.6]]); paint(cel(G, 2, -20, -2, -14), 1.2); disc(1.6, -16.4, 1.5); paint(GOLD[1], 0.9);
      at(2.4, -25.4, -tilt * 0.7, () => {
        for (let i = 0; i < 4; i++) at(-3.4, -1.6 + i * 1.7, -0.5 + i * 0.26 + f * 0.06, () => { blob([[1, -1.4], [-5, -1.5], [-9.4 + i, 0, 1], [-4, 1.5], [1, 1.4]]); paint(i % 2 ? W[1] : W[2], 1.1); });
        blob([[-4.8, 0], [-3.4, -4.6], [1.4, -5.8], [5.4, -3.6], [6, 0.6], [3, 4.8], [-2.4, 5.2]]); paint(cel(W, 3, -6, -3, 5), 1.5);
        const j = (A.wind + A.atk) * 1.8; if (j > 0.2) { blob([[4, 1], [9, 1.6 + j], [4.4, 3 + j]]); paint(Y[2], 1); }
        blob([[4, -2.2], [8, -2.4], [11, 0.6], [10.6, 3.6, 1], [8, 1.8], [4.2, 1.6]]); paint(cel(Y, 7, -3, 7, 3), 1.2);
        eyeS(2.6, -1.1, 1.8, 1.5, 0.9, A.rage ? "#ff5a4a" : "#ffd83a", 1); if (!OV) { ctx.fillStyle = B[2]; poly([[-0.4, -3.4], [5.4, -1.6], [5, -2.8], [0.6, -4.6]]); ctx.fill(); }
      });
      wing(true);
    })));
  },
  /* ---- 타코라: 심해 문어 ---- */
  octo(A) {
    const t = A.t, V = A.rage ? ["#ffb0c0", "#f0486e", "#a01848"] : ["#ffb8f0", "#e05cc8", "#8c2690"], T2 = ["#d8fff4", "#5fe0d0", "#1f8f98"], br = Math.sin(t * 0.07);
    const lift = A.air ? 5 : 2.5 + br * 0.5 + A.wind * -1.6;
    const tent = (x, dir, i, near) => {
      const N = 8, pts = []; let px = x, py = -9 - lift, a = Math.PI / 2 - dir * 0.7;
      const up = (i === 1 || i === 4) ? (A.wind * 2.4 + A.atk * 1.2) : 0;
      for (let k = 0; k <= N; k++) { pts.push([px, py, lerp(2.7, 0.7, k / N)]); a += dir * (A.air ? 0.02 : -0.03) + Math.sin(t * 0.1 + i * 1.3 + k * 0.6) * 0.13 - dir * up * 0.16 - (k > 4 ? dir * 0.28 : 0); px += Math.cos(a) * 2.7; py += Math.sin(a) * 2.7; if (!A.air && py > -1.4) { py = -1.4; a = dir > 0 ? -0.1 : Math.PI + 0.1; } }
      const l = [], r = []; pts.forEach((p, k) => { const q = pts[Math.min(N, k + 1)], o = pts[Math.max(0, k - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = -(q[1] - o[1]) / d, ny = (q[0] - o[0]) / d; l.push([p[0] + nx * p[2], p[1] + ny * p[2]]); r.unshift([p[0] - nx * p[2], p[1] - ny * p[2]]); });
      blob([...l, ...r]); paint(near ? V[1] : V[2], 1.5);
      if (!OV) { ctx.fillStyle = near ? "#ffd8f6" : V[1]; for (let k = 1; k < N; k++) { disc(pts[k][0] + dir * -0.4, pts[k][1] + 0.5, pts[k][2] * 0.36); ctx.fill(); } }
    };
    tent(-2.4, -1, 0, false); tent(2.4, 1, 1, false); tent(0.4, 1, 2, false);
    tent(-4.8, -1, 3, true); tent(5, 1, 4, true); tent(-1.4, -1, 5, true);
    at(0, -lift, A.atk * 0.12 - A.wind * 0.12 + Math.sin(t * 0.05) * 0.03, () => {
      const q = 1 + br * 0.02 + A.wind * 0.08; ctx.scale(q, 2 - q);
      blob([[0, -34], [7.6, -32], [11.6, -25], [10.4, -17], [8, -10.6], [0, -8], [-7.6, -10.4], [-10.6, -17], [-12, -25], [-8, -32]]); paint(cel(V, 8, -33, -7, -9), 1.8);
      if (!OV) { ctx.fillStyle = V[0]; for (const [x, y, r] of [[-5, -28, 2], [-8, -23, 1.3], [-2, -31, 1.1]]) { disc(x, y, r, r * 0.8); ctx.fill(); } }
      // 잠수 투구
      blob([[-11, -22.6], [-6, -20], [2, -19.4], [10.4, -21.6], [11.2, -19], [2, -16.4], [-7, -17], [-11.6, -20]]); paint(cel(T2, 4, -22, -4, -16), 1.3);
      disc(-10.6, -21, 2.6); paint(cel(GOLD, -10, -24, -11, -18), 1.2);
      disc(3.6, -18.4, 5, 5.2); paint(cel(["#fff", "#f4f8ff", "#b8c4ea"], 5, -23, 1, -14), 1.4); disc(10.2, -18.6, 2.7, 4.4); paint("#f4f8ff", 1.3);
      if (!OV) {
        ctx.fillStyle = A.rage ? "#ff2a4a" : "#2a1a6e"; disc(5, -18, 2.3, 3); ctx.fill(); disc(10.8, -18.2, 1.3, 2.5); ctx.fill();
        ctx.fillStyle = "#fff"; disc(5.8, -19.4, 0.8); ctx.fill(); disc(11.1, -19.4, 0.5); ctx.fill();
        ctx.fillStyle = V[1]; poly([[-1.8, -24], [8.6, -21.4], [8.6, -19.8 + A.wind], [-1.8, -21.4]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1.8, -21.4); ctx.lineTo(8.6, -19.8 + A.wind); ctx.stroke();
      }
      at(7.6, -11.4, 0.2, () => { const m = 1 + A.wind * 0.4 + A.atk * 0.7; blob([[-2, -2], [2.6, -2.4 * m], [4.2, 0], [2.6, 2.4 * m], [-2, 2]]); paint(V[1], 1.2); disc(3, 0, 0.9, 1.6 * m); paint("#5a1050", 0); });
    });
  },
  /* ---- 리프로: 쌍칼 사마귀 ---- */
  mantis(A) {
    const t = A.t, G = A.rage ? ["#fff0a0", "#e8b82e", "#a8641a"] : ["#d6ff9a", "#6fd03e", "#2a7d32"], K = ["#6a8a4a", "#2f5a34", "#173a28"], R = ["#ffd0e4", "#ff7aa8", "#c03a78"], br = Math.sin(t * 0.06), y0 = A.wind * 2 + (A.air ? -1 : br * 0.4);
    // 날개
    const op = A.air || A.dash ? 1 : 0.12 + A.wind * 0.3, fl = A.air ? Math.sin(t * 1.3) * 0.25 : 0;
    for (const s of [0.3, 0]) at(-3, -17 + y0, 0.15 + op * 0.8 - s * (0.6 + op) + fl, () => { ctx.save(); ctx.globalAlpha *= OV ? 1 : 0.88; blob([[0, 0], [-1, -3], [-9, -5.4], [-19, -3, 1], [-10, 1.4]]); paint(cel([lite(G[0], 0.5), G[0], G[1]], 0, -5, 0, 1), 1.2); ctx.restore(); if (!OV) { ctx.strokeStyle = G[2]; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(-16, -3); ctx.moveTo(-6, -2); ctx.lineTo(-11, -4.6); ctx.stroke(); } });
    const run = A.dash ? t * 0.5 : 0, leg = (hx, fx, i, c) => { const ly = A.air ? -3 - (i % 2) * 2 : (A.dash ? -Math.max(0, Math.sin(run + i * 1.6)) * 4 : 0), lx = A.dash ? Math.cos(run + i * 1.6) * 3 : 0; const k = ik(hx, -8.5 + y0, fx + lx, ly, 8.4, 9.6, fx > hx ? -1 : 1); limb(hx, -8.5 + y0, k.kx, k.ky, 1.4, 1, c, 1.3); limb(k.kx, k.ky, k.x, k.y - 0.6, 1, 0.5, c, 1.2); };
    leg(-3, -11, 0, G[2]); leg(3, 9.4, 1, G[2]);
    blob([[1, -10.8 + y0], [-6, -11.6 + y0], [-13.6, -9 + y0 + br * 0.6], [-17.6, -5 + y0 + br, 1], [-11, -4 + y0], [-3, -6 + y0]]); paint(cel(G, -6, -12, -6, -4), 1.5);
    if (!OV) { ctx.strokeStyle = G[2]; ctx.lineWidth = 0.8; for (const x of [-5, -8.5, -12]) { ctx.beginPath(); ctx.moveTo(x, -10.6 + y0); ctx.quadraticCurveTo(x - 1.4, -8, x - 0.4, -5 + y0); ctx.stroke(); } }
    leg(-5, -6.8, 2, G[1]); leg(1.4, 5.6, 3, G[1]);
    // 가슴과 낫
    const w = A.wind, k = A.atk, scythe = (sx, sy, near) => {
      const c = near ? G : [G[1], G[2], dark(G[2], 0.3)], a = near ? lerp(lerp(0.5 + br * 0.05, 2.5, w), -0.35, k) : lerp(lerp(0.8, 2.1, w), 0.1, k);
      const e = [sx + Math.sin(a) * 7, sy + Math.cos(a) * -1 * -7 * (a > 1.6 ? 1 : 0.55)];
      limb(sx, sy, e[0], e[1], 1.7, 1.3, near ? c[1] : c[1], 1.3);
      at(e[0], e[1], lerp(lerp(-0.75, -2, w), 0.35, k), () => {
        blob([[-1.6, -1.6], [6, -2.4], [12, -0.6], [16, 6.4, 1], [10, 2.4], [5, 1.8], [-1.4, 1.8]]); paint(cel(["#ffffff", near ? "#dff5ff" : "#a9c4d8", "#7da4c4"], 6, -3, 8, 4), 1.4);
        blob([[-1.8, -2], [5, -2.6], [7, 0], [5, 2], [-1.6, 2]]); paint(cel(c, 0, -2, 0, 2), 1.2);
      });
      disc(e[0], e[1], 1.6); paint(R[1], 1);
    };
    scythe(5.2, -21 + y0, false);
    blob([[-2.6, -8 + y0], [-3.4, -14 + y0], [0.4, -23.4 + y0], [4.4, -24 + y0], [5.8, -19.4 + y0], [3.4, -11 + y0], [2.4, -7 + y0]]); paint(cel(G, 5, -20, -3, -12), 1.5);
    blob([[2.2, -22.4 + y0], [5, -20 + y0], [3, -13 + y0], [1.4, -10 + y0], [0.8, -16 + y0]]); paint(cel(["#fbffd8", "#e4f5a0", "#a9cf66"], 3, -22, 2, -10), 0.7);
    // 꽃잎 목장식
    for (let i = 0; i < 4; i++) at(2.6, -23.4 + y0, -1.9 + i * 0.75, () => { blob([[0, -1.6], [5, -2.2], [7.4, 0, 1], [5, 2.2], [0, 1.6]]); paint(i % 2 ? R[1] : R[0], 1); });
    at(4.6, -28 + y0, br * 0.05 - w * 0.25 + k * 0.2, () => {
      for (const [a, c] of [[-0.25, G[2]], [-0.7, G[1]]]) { ctx.beginPath(); ctx.moveTo(-0.4, -3); ctx.quadraticCurveTo(-2, -11, -8 + a * -3 + Math.sin(t * 0.08) * 1, -12 - a * 4); ctx.strokeStyle = OV || INK; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = OV || c; ctx.lineWidth = 0.9; ctx.stroke(); }
      blob([[-6.4, -3.6], [-1, -4.8], [5, -4], [7.4, -1.6], [6, 2.4], [2.4, 6, 1], [-1.4, 3]]); paint(cel(G, 2, -5, 0, 5), 1.5);
      const E = A.rage ? "#ff4a5a" : "#ff9ad0"; at(-3, -2.4, 0.5, () => { disc(0, 0, 4, 2.9); paint(cel(["#fff", E, dark(E, 0.35)], 0, -3, 0, 3), 1.3); if (!OV) { disc(1.2, 0.4, 0.8, 1); ctx.fillStyle = INK; ctx.fill(); } });
      at(6, -1.8, -0.6, () => { disc(0, 0, 2.3, 2.2); paint(E, 1.2); }); if (!OV) { ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(1.2, 3.4); ctx.lineTo(4.4, 2.8); ctx.stroke(); }
    });
    scythe(-0.6, -20.4 + y0, true);
  },
  /* ---- 고르락: 바위 고릴라 ---- */
  gorilla(A) {
    const t = A.t, S = ["#c9c6da", "#8a86a4", "#4e4a68"], F = ["#7a5a4a", "#4a332e", "#2c1d20"], C = A.rage ? ["#fff0a0", "#ff9a2e", "#e0480e"] : ["#d8ffe8", "#4fe0a0", "#1a9a78"], br = Math.sin(t * 0.05);
    const w = A.wind, k = A.atk, y0 = br * 0.4 + (A.air ? -2 : 0), rn = A.dash ? Math.sin(t * 0.4) : 0;
    const arm = (sx, sy, near) => {
      const c = near ? F : [F[1], F[2], dark(F[2], 0.4)], st = near ? S : [S[1], S[2], dark(S[2], 0.35)];
      let hx = near ? -2 : 13, hy = -3.4; if (A.dash) { hx += rn * (near ? 7 : -7); hy -= Math.max(0, near ? rn : -rn) * 4; }
      if (A.air) { hx = near ? -8 : 15; hy = A.vy < 0 ? -34 : -30; }
      hx = lerp(hx, near ? -5 : 11, w); hy = lerp(hy, -37, w); hx = lerp(hx, near ? 16 : 18, k); hy = lerp(hy, near ? -5 : -14, k);
      const q = ik(sx, sy, hx, hy, 10, 10.5, near ? 1 : -1);
      limb(sx, sy, q.kx, q.ky, 4, 3.2, near ? cel(c, sx, sy - 4, sx - 2, sy + 9) : c[1], 1.6);
      const a = Math.atan2(q.y - q.ky, q.x - q.kx);
      at(q.kx, q.ky, a, () => { blob([[-2.4, -2.6], [3, -4.4], [8, -4.2], [8.6, 0], [8, 4.2], [3, 4.2], [-2.4, 2.8]]); paint(cel(st, 0, -5, 0, 5), 1.6); poly([[2, -4.2], [4, -7.4], [5.4, -4.2]]); paint(C[1], 1); });
      at(q.x, q.y, a - Math.PI / 2, () => { blob([[-4, -1.6], [4, -1.6], [4.8, 1.6], [3.4, 4.2], [-3.4, 4.2], [-4.8, 1.6]]); paint(cel(st, 2, -2, -2, 4), 1.6); if (!OV) { ctx.strokeStyle = INK; ctx.lineWidth = 0.7; for (const x of [-2, 0.2, 2.4]) { ctx.beginPath(); ctx.moveTo(x, 1.4); ctx.lineTo(x, 4); ctx.stroke(); } } });
    };
    arm(8, -24 + y0, false);
    for (const [x, c] of [[4.4, 0], [-6.4, 1]]) at(x + (A.dash ? rn * (c ? -3 : 3) : 0), A.air ? -3 : 0, 0, () => { limb(0, -9, 0, -3, 3.8, 3.2, c ? F[1] : F[2], 1.5); blob([[-4, -3.4], [2.4, -4], [6, -1, 0], [6, 0, 1], [-4.2, 0, 1]]); paint(c ? cel(S, 0, -4, 0, 0) : S[2], 1.5); });
    at(0, -9 + y0, -w * 0.14 + k * 0.25 + (A.dash ? 0.25 : 0.06), () => {
      blob([[-9.4, -2], [-12.6, -10], [-10, -19], [-2, -23.4], [7, -22], [11.6, -15.6], [9.4, -6], [5.6, 1.4], [-5, 2.4]]); paint(cel(F, 8, -22, -8, 0), 1.8);
      blob([[0.6, -17.6], [8, -17.4], [9.6, -13], [6.6, -6.6], [1, -5.6], [-1.4, -11.4]]); paint(cel(S, 8, -18, 0, -6), 1.2);
      star(4.4, -11.8, 2.8, 1.7, 4, t * 0.02); paint(C[1], 0.9); glow(4.4, -11.8, 8 + w * 5, C[1], 0.6);
      // 등에 솟은 바위와 수정
      for (const [x, y, a, h, cr] of [[-9.6, -14, -1.1, 8, 0], [-7, -19, -0.7, 10, 1], [-2.4, -22, -0.25, 8, 0]]) at(x, y, a, () => { poly([[-3, 2], [-2.4, -h * 0.6], [0, -h], [2.6, -h * 0.5], [3, 2]]); paint(cr ? cel(C, -3, 0, 3, 0) : cel(S, -3, 0, 3, 0), 1.5); if (cr) glow(0, -h * 0.6, 7, C[1], 0.5); });
      at(8.2, -21.4, w * -0.25 + k * 0.1, () => {
        blob([[-6.4, 0], [-5.6, -5.4], [-1, -8.6], [4, -7], [6.4, -2.4], [7, 3], [3.4, 6.4], [-2.4, 6], [-6, 3.6]]); paint(cel(F, 4, -8, -4, 5), 1.6);
        blob([[-2, -1.6], [1.6, -3.6], [6.6, -2.6], [8, 2], [5.4, 5.8], [0.4, 5.4], [-2, 2.4]]); paint(cel(["#f0dcc8", "#c9a88c", "#8c6a5c"], 5, -4, 0, 5), 1);
        blob([[-3.4, -2.2], [1, -5], [7, -3.8], [7.6, -1.8], [2, -1.6], [-2.6, -0.2]]); paint(cel(S, 2, -5, 2, -1), 1.2);
        eyeS(2.2, -0.5, 1.2, 1.2, 0.5, C[1]); eyeS(6, -0.7, 0.9, 1.1, -0.3, C[1]);
        if (!OV) { ctx.fillStyle = F[2]; disc(5.4, 1.4, 0.6, 0.4); ctx.fill(); const o = (w + k) * 1.6; ctx.beginPath(); ctx.moveTo(1, 3.4); ctx.quadraticCurveTo(4.4, 3 - o, 7.2, 3); ctx.quadraticCurveTo(4.4, 4 + o * 1.5, 1, 3.4); ctx.fillStyle = "#4a1420"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = "#fff"; poly([[2.2, 3.5], [3.2, 3.6], [2.6, 1.8]]); ctx.fill(); poly([[5.6, 3.4], [6.6, 3.2], [6.2, 1.6]]); ctx.fill(); }
      });
    });
    arm(-6.4, -25 + y0, true);
    at(-7, -26.4 + y0, 0, () => { blob([[-5.4, 3], [-5, -2.6], [0, -5.4], [4.8, -2], [4.8, 3], [0, 4.4]]); paint(cel(S, 2, -5, -3, 4), 1.6); if (!OV) { ctx.fillStyle = C[1]; ctx.globalAlpha = 0.8; disc(-1, -2.4, 1.6, 0.8); ctx.fill(); disc(2, -0.6, 1, 0.6); ctx.fill(); ctx.globalAlpha = 1; } });
  },
  /* ---- 녹터: 그림자 박쥐 (날아다님) ---- */
  bat(A) {
    const t = A.t, V = ["#a88cff", "#5b3bd0", "#2c1a78"], P = A.rage ? ["#ffc0d8", "#ff4a8a", "#a8104a"] : ["#e8c8ff", "#a45cff", "#5a1fb0"], D = ["#5a4a8c", "#2c2154", "#171032"], sp = A.dash ? 0.5 : 0.2, f = Math.sin(t * sp);
    const wing = d => at(d * 3.4, -21, 0, () => {
      ctx.scale(d, 1); const a = -f * 0.5 - A.wind * 0.55 + (A.dash ? -0.35 : 0), cl = 1 - A.wind * 0.35; ctx.rotate(a); ctx.scale(cl, 1);
      const tip = [23, -9 + Math.sin(t * sp - 0.8) * 3], el = [9.6, -11];
      blob([[0, -2], el, [16, -11.4], [tip[0], tip[1], 1], [20.4, 0], [19.6, 5.4, 1], [15.4, 2.4], [13, 9, 1], [9, 4.4], [5.8, 10.4, 1], [2.4, 5.4], [0, 6]]); paint(cel(P, 10, -12, 8, 9), 1.7);
      for (const q of [[19.6, 5.4], [13, 9], [5.8, 10.4], tip]) { ctx.beginPath(); ctx.moveTo(el[0], el[1]); ctx.quadraticCurveTo((el[0] + q[0]) / 2 + 1, (el[1] + q[1]) / 2 - 2, q[0], q[1]); ctx.strokeStyle = OV || D[1]; ctx.lineWidth = 1.2; ctx.stroke(); }
      limb(0, 0, el[0], el[1], 1.7, 1.1, V[1], 1.3); poly([[el[0] - 1.2, el[1]], [el[0] + 0.4, el[1] - 5], [el[0] + 1.6, el[1]]]); paint("#fff0d0", 1);
    });
    at(0, f * 1.8, 0, () => at(0, -16, A.dash ? 0.45 : A.atk * 0.15, () => at(0, 16, 0, () => {
      wing(1); wing(-1);
      for (const x of [-2, 2.4]) { limb(x, -9, x + 0.4, -4, 1.4, 1, D[1], 1.2); for (const a of [-0.4, 0.3]) at(x + 0.4, -3.6, a, () => { poly([[-0.8, 0], [0, 3.2], [0.8, 0]]); paint("#fff0d0", 0.8); }); }
      blob([[-5, -21], [0, -23], [5.4, -21], [5.4, -14.4], [2.4, -8], [0, -6.4, 1], [-2.4, -8], [-5, -14.4]]); paint(cel(V, 4, -22, -4, -8), 1.6);
      blob([[-3.4, -20], [0, -18.4], [4, -20], [3.6, -14], [0.4, -9.6], [-2.8, -14]]); paint(cel(D, 2, -20, -2, -10), 0.9);
      star(0.4, -15.6, 2.6, 1.1, 4, Math.PI / 4 + Math.sin(t * 0.05) * 0.2); paint(P[1], 0.8); glow(0.4, -15.6, 7, P[1], 0.7);
      at(1, -26, (A.dash ? -0.3 : 0) - A.wind * 0.15, () => {
        for (const [x, a, c] of [[4.2, 0.3, V[2]], [-4, -0.45, V[1]]]) at(x, -3.4, a + Math.sin(t * 0.12 + x) * 0.05, () => { blob([[-3.4, 2.4, 1], [-3.2, -5], [-0.4, -13, 1], [3, -5.4], [3.2, 2, 1]]); paint(c, 1.5); blob([[-1.6, 1], [-1.5, -4.4], [-0.2, -9.4, 1], [1.5, -4], [1.7, 1]]); paint(P[1], 0); });
        blob([[-6, -0.6], [-4.4, -4.8], [0.4, -6], [5, -4.6], [7, -0.4], [5.6, 4], [1.4, 6], [-3.6, 4.8]]); paint(cel(V, 4, -6, -3, 5), 1.5);
        blob([[-1.8, 0.4], [2.4, -1], [6.6, 0.6], [5.4, 3.8], [1.6, 5.4], [-1.6, 3.6]]); paint(D[1], 0);
        eyeS(0, -1.4, 1.9, 1.7, 1, A.rage ? "#ff5a5a" : "#ffe14a"); eyeS(5, -1.5, 1.4, 1.6, -0.8, A.rage ? "#ff5a5a" : "#ffe14a");
        const o = (A.wind * 0.8 + A.atk) * 2; blob([[0, 2.4], [5.4, 2.2], [4.4, 3.6 + o], [1.4, 3.8 + o]]); paint("#6a0f3a", 0.6); if (!OV) { ctx.fillStyle = "#fff"; poly([[0.6, 2.3], [2, 2.3], [1.3, 4.8]]); ctx.fill(); poly([[3.6, 2.3], [5, 2.2], [4.4, 4.6]]); ctx.fill(); }
      });
    })));
  },
  /* ---- 이클립스 1단계: 칠흑 황제 ---- */
  emperor(A) {
    const t = A.t, K = ["#7a739c", "#3a3358", "#1b1630"], R = ["#ff9ab0", "#d81e4a", "#720c2e"], P = stance(A, { hip: 17.5, st: 5.2, lean: 0.02 }), L = P.loc, fl = Math.sin(t * 0.06);
    // 일식 후광
    const c = L(0, -21); glow(c[0], c[1], 32, "#ff3a5a", 0.5);
    disc(c[0], c[1], 14.5); if (!OV) { ctx.strokeStyle = GOLD[1]; ctx.lineWidth = 1.3; ctx.stroke(); ctx.fillStyle = "rgba(12,6,32,0.85)"; ctx.fill(); }
    for (let i = 0; i < 12; i++) at(c[0], c[1], i / 12 * TAU + t * 0.008, () => { poly([[14, -1.2], [i % 2 ? 18 : 21, 0], [14, 1.2]]); paint(i % 2 ? GOLD[2] : GOLD[1], 0.8); });
    // 망토
    const m = A.dash ? -9 : A.air ? -3 : 0;
    blob([[...L(-5, -12)], [...L(5.4, -12)], [7 + m * 0.4, -10], [8.6 + m + fl, -0.6, 1], [4.4 + m, -2.6], [1 + m, -0.2, 1], [-4 + m, -2.4], [-7.4 + m, -0.2, 1], [-11 + m - fl, -2.6], [-14.6 + m - fl * 1.6, -0.6, 1], [-10 + m * 0.6, -13]]); paint(cel(R, 5, -26, -10, -2), 1.7);
    armOf(L(5, -11), P.armF, 6.4, 6, 2, K[2], K[2], claws(K[1], 1.9));
    const ft = q => () => { blob([[-2.4, -1.8], [1.4, -2.2], [6.8, 1.6, 1], [6.8, 2.2, 1], [-2.6, 2.2, 1]]); paint(q, 1.3); };
    legOf(1.2, P.hip, P.far, 8, 8, 2, K[2], K[2], ft(K[2])); legOf(-1.2, P.hip, P.near, 8, 8, 2.2, K[1], cel(K, 2, -8, -3, 0), ft(GOLD[2]));
    at(0, P.hip, P.lean, () => {
      blob([[-6, -14], [0, -15.4], [6.6, -13.6], [5.6, -7], [3.2, -1], [3.8, 3.6], [0, 6.4, 1], [-4, 3.6], [-3.2, -1], [-5.6, -7]]); paint(cel(K, 5, -15, -5, 4), 1.6);
      blob([[-4.6, -13], [0.6, -10.4], [5.6, -12.8], [3.8, -7.6], [0.8, -4.6, 1], [-3, -7.8]]); paint(cel(GOLD, 3, -13, -2, -5), 1.1); disc(0.8, -9, 2.1); paint("#ff3a5a", 0.9); glow(0.8, -9, 8 + A.wind * 6, "#ff3a5a", 0.8);
      blob([[-3.8, -0.4], [4, -0.4], [4, 1.6], [-3.8, 1.6]]); paint(GOLD[1], 1);
    });
    const h = L(1, -18.8);
    at(h[0], h[1], P.br * 0.02 - A.wind * 0.12, () => {
      for (const [x, hh, a] of [[-5, 8, -0.55], [-2.2, 11, -0.22], [1.4, 13, 0.02], [4.8, 9.6, 0.3]]) at(x, -4.4, a, () => { poly([[-1.9, 2], [-0.6, -hh * 0.4], [0, -hh], [0.9, -hh * 0.4], [1.9, 2]]); paint(cel(GOLD, -2, 0, 2, 0), 1.2); });
      blob([[-6, -4.4], [0.4, -6.4], [6.4, -4.4], [6.8, 0.4], [4.4, 4.4], [2.6, 7.6, 1], [-2, 5.6], [-5.6, 1.6]]); paint(cel(K, 4, -6, -4, 6), 1.6);
      blob([[-1.4, -3], [6.4, -3.2], [6.6, 0.6], [4.2, 3.8], [2.6, 6, 1], [0, 3.4]]); paint("#0a0618", 0.8);
      eyeS(1.4, -0.4, 1.9, 1.5, 0.9, "#ff3a5a"); eyeS(5.2, -0.5, 1.1, 1.4, -0.6, "#ff3a5a");
      blob([[-6.6, -4.4], [0.4, -6.8], [7, -4.6], [6.8, -2.6], [0.4, -4.2], [-6.4, -2.2]]); paint(cel(GOLD, 0, -7, 0, -2), 1.1);
    });
    armOf(L(-4.8, -11.4), P.armN, 6.4, 6.4, 2.2, K[1], cel(K, 0, -2.4, 0, 2.4), claws(GOLD[1], 2.1));
    const s = L(-5.4, -13); at(s[0], s[1], P.lean - 0.1, () => { blob([[-7.4, -1.4, 1], [-3.6, -4.4], [1.6, -4], [4.6, 0.8], [0.6, 3.2], [-3.4, 2]]); paint(cel(K, 0, -4, -1, 3), 1.5); poly([[-7.4, -1.4], [-10.4, -5.4], [-4.4, -4.2]]); paint(GOLD[1], 1.1); });
    const s2 = L(5.6, -13); at(s2[0], s2[1], P.lean + 0.1, () => { blob([[-3, 0.8], [0, -3.6], [4.4, -3], [7, -1, 1], [3, 2.4]]); paint(K[1], 1.4); poly([[7, -1], [9.6, -4.8], [4, -3.6]]); paint(GOLD[2], 1); });
  },
  /* ---- 이클립스 2단계: 개기일식 (원점은 가운데 아래) ---- */
  core(A) {
    const t = A.t, r = 17 + Math.sin(t * 0.06) * 0.6 + A.wind * 1.4, y = -21, px = A.lookX || 0, py = A.lookY || 0, H = A.rage ? "#ff3aa0" : "#ff7a3a";
    glow(0, y, 48, H, 0.6 + A.wind * 0.3); glow(0, y, 32, "#ffd34d", 0.5);
    if (!OV) for (let k = 0; k < 2; k++) { ctx.save(); ctx.globalAlpha = 0.85; spikes(0, y, r + 9 - k * 4, r + 1, 18 - k * 4, 0, TAU, 3, t * (k ? 1.3 : 0.9), k ? "#ffd34d" : H, 0); ctx.restore(); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.018, R2 = r + 8 + Math.sin(t * 0.05 + i) * 1.5; at(Math.cos(a) * R2, y + Math.sin(a) * R2, a, () => { poly([[-3, -2.2], [5.4, 0], [-3, 2.2], [-1.4, 0]]); paint(cel(GOLD, 0, -2, 0, 2), 1.1); }); }
    disc(0, y, r); paint(cel(["#4a3f78", "#221a40", "#0c0620"], 8, y - r, -8, y + r), 2);
    for (let i = 0; i < 3; i++) at(0, y, i * TAU / 3 - t * 0.012, () => { blob([[r - 4, -4.6], [r + 0.4, 0], [r - 4, 4.6], [r - 6, 0]]); paint("#3a3358", 1.2); });
    // 눈
    const o = 1 - A.wind * 0.35, ex = px * 2.4, ey = py * 2.4;
    blob([[-12, y, 1], [-5, y - 7.4 * o], [5, y - 7.4 * o], [12, y, 1], [5, y + 7.4 * o], [-5, y + 7.4 * o]]); paint("#fff3e0", 1.7);
    if (!OV) {
      ctx.save(); ctx.clip(); disc(ex * 1.4, y + ey, 6); ctx.fillStyle = "#ff3a5a"; ctx.fill(); disc(ex * 1.4, y + ey, 4.4); ctx.fillStyle = "#a80f3a"; ctx.fill(); disc(ex * 1.6, y + ey, 1.6, 4.2); ctx.fillStyle = "#0a0618"; ctx.fill(); disc(ex * 1.4 + 2, y + ey - 2.4, 1.2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore();
      glow(ex, y + ey, 12, "#ff3a5a", 0.5);
    }
    // 떠다니는 두 손
    for (const d of [-1, 1]) at(d * (29 + Math.sin(t * 0.05 + d) * 2 - A.atk * 5), y + 4 + Math.cos(t * 0.045 + d * 2) * 4 - A.wind * 8 + A.atk * 8, d * (0.15 - A.wind * 0.5), () => { ctx.scale(d, 1); for (let i = 0; i < 4; i++) at(1 + i * 1.6 - 2.6, 3.4, 0.35 - i * 0.24, () => { blob([[-1.5, -1], [1.5, -1], [1.2, 4], [0, 7.6, 1], [-1.2, 4]]); paint(cel(GOLD, -1, 0, 1, 0), 1.1); }); blob([[-4.6, -4.4], [3.4, -5], [5, 0], [3, 4.6], [-4, 4.4], [-5.4, 0]]); paint(cel(["#7a739c", "#3a3358", "#1b1630"], 2, -5, -2, 4), 1.5); disc(-0.4, -0.4, 1.7); paint("#ff3a5a", 0.9); });
  },
};
function drawBossArt(kind, x, y, face, scale, A, ov) {
  A = Object.assign({ t: frame, wind: 0, atk: 0, air: false, vy: 0, dash: false, rage: false }, A);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * face, scale); const old = OV; if (ov) OV = ov;
  if (!drawBossSpr(kind, A)) BOSS_ART[kind](A); OV = old; ctx.restore();
}
