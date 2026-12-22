/* ============ 주인공 반짝: 뼈대로 움직이는 혜성 로봇 ============
   좌표 원점은 두 발 사이 바닥. 오른쪽을 보는 모습으로 그리고, 왼쪽은 뒤집어요. */
const CREAM = ["#ffffff", "#e9e6f4", "#a79fcb"], NAVY = ["#4d4691", "#2c2560", "#1a1440"], GOLD = ["#fff2b0", "#ffc93c", "#d98a14"];
const TH = 4.8, SHN = 5;
const POSES = {
  idle(p, t) {
    const b = Math.sin(t * 0.05);
    return { hip: -11.2 + b * 0.22, lean: 0.04, near: [2.6, 0, 0], far: [-2.8, 0, 0], armN: [0.5 + b * 0.05, -0.55], armF: [0.25 - b * 0.05, -0.7], head: b * 0.03 };
  },
  run(p) {
    const f = p.phase || 0, leg = q => { const s = Math.sin(q); return [-Math.cos(q) * 7.4 + 0.8, s > 0 ? -s * 5.4 : 0, s > 0 ? Math.cos(q) * -0.2 + s * 0.75 : (Math.cos(q) < 0 ? -0.28 : 0.5) * Math.abs(Math.cos(q))]; };
    return { hip: -10.3 - Math.abs(Math.sin(f + 0.5)) * 1.3, lean: 0.3, near: leg(f), far: leg(f + Math.PI),
      armN: [Math.cos(f) * 0.95 - 0.15, -1.2], armF: [-Math.cos(f) * 0.95 + 0.05, -1.3], head: -0.16 + Math.sin(f * 2) * 0.03 };
  },
  rise: () => ({ hip: -11.6, lean: 0.12, near: [3.4, -4.6, 0.45], far: [-3.2, -0.6, 0.85], armN: [-0.75, -0.9], armF: [2.2, -0.5], head: -0.14 }),
  fall: (p, t) => ({ hip: -11.2, lean: -0.02, near: [3.6, -2, 0.2], far: [-3.4, -2.6, 0.35], armN: [-1.5 + Math.sin(t * 0.4) * 0.1, -0.5], armF: [1.7 - Math.sin(t * 0.4) * 0.1, -0.4], head: 0.12 }),
  land: () => ({ hip: -8, lean: 0.3, near: [4, 0, 0], far: [-4, 0, 0], armN: [-0.7, -0.7], armF: [0.9, -0.8], head: 0.08 }),
  dash: () => ({ hip: -4.6, lean: 0.95, near: [8.6, 0, -0.1], far: [-7.4, -0.5, 0.75], armN: [-1.25, -0.25], armF: [-1.7, -0.2], head: -0.6 }),
  wall: () => ({ hip: -10.9, lean: -0.12, near: [4.6, -3.6, -0.6], far: [3.4, 0.4, -0.5], armN: [-0.5, -0.9], armF: [2.4, -0.2], head: -0.35 }),
  hurt: (p, t) => ({ hip: -10, lean: -0.5, near: [4.8, -1.4, -0.35], far: [-1.6, 0, 0.1], armN: [-1.7 + Math.sin(t) * 0.1, 0.3], armF: [2.4, -0.4], head: 0.35, face: "hurt" }),
  win: (p, t) => { const b = Math.abs(Math.sin(t * 0.09)); return { hip: -10.4 - b * 0.9, lean: -0.05, near: [2.8, 0, 0], far: [-3, 0, 0], armN: [3.75 + b * 0.15, 0.5], armF: [-0.4, 1.9], head: -0.12, face: "happy" }; },
  meditate: (p, t) => ({ hip: -11.4, lean: 0, near: [1.6, 0.6, 0.9], far: [-1.8, 0.2, 1], armN: [0.35, -0.3], armF: [-0.35, 0.3], head: 0.12, face: "blink" }),
};
function heroPoseName(p) {
  if (p.pose) return p.pose;
  if (p.win) return "win";
  if (p.stun > 0) return "hurt";
  if (p.dash > 0) return "dash";
  if (p.wall && !p.onGround) return "wall";
  if (!p.onGround) return p.vy < 0 ? "rise" : "fall";
  if (p.landT > 0) return "land";
  return p.runT > 0 ? "run" : "idle";
}
/* 자세가 바뀔 때 뚝 끊기지 않게 이전 자세에서 스르륵 이어 줘요 */
function blendPose(p, q) {
  const flat = o => [o.hip, o.lean, ...o.near, ...o.far, ...o.armN, ...o.armF, o.head];
  const v = flat(q);
  if (!p.bl || p.bl.length !== v.length) p.bl = v;
  else { const k = p.stun > 0 ? 0.7 : q.k || 0.42; p.bl = p.bl.map((a, i) => lerp(a, v[i], k)); }
  const b = p.bl;
  return { hip: b[0], lean: b[1], near: b.slice(2, 5), far: b.slice(5, 8), armN: b.slice(8, 10), armF: b.slice(10, 12), head: b[12], face: q.face };
}
/* 별빛 목도리: 줄로 이어진 점들이 몸을 따라오며 흔들려요 */
function scarfStep(p, dx, dy, t) {
  const N = 8, L = 2.1;
  if (!p.scarf) { p.scarf = []; for (let i = 0; i < N; i++) p.scarf.push({ x: -2 - i * L * 0.8, y: -18 + i * 0.6, ox: -2 - i * L * 0.8, oy: -18 + i * 0.6 }); p.sf = p.face || 1; }
  if (p.sf !== (p.face || 1)) { p.sf = p.face || 1; for (const s of p.scarf) { s.x = -s.x; s.ox = -s.ox; } }
  const f = p.face || 1, n = p.neck || [-1.6, -17.5];
  p.scarf.forEach((s, i) => {
    if (!i) { s.x = n[0]; s.y = n[1]; return; }
    const vx = (s.x - s.ox) * 0.86, vy = (s.y - s.oy) * 0.86; s.ox = s.x; s.oy = s.y;
    s.x += vx - dx * f * 0.4 - 0.1 + Math.sin(t * 0.11 + i * 0.7) * 0.05; s.y += vy - dy * 0.5 + 0.12 + Math.sin(t * 0.2 - i * 0.95) * (0.1 + Math.min(0.42, Math.abs(dx) * 0.2));
  });
  for (let k = 0; k < 4; k++) for (let i = 1; i < N; i++) {
    const a = p.scarf[i - 1], b = p.scarf[i], ex = b.x - a.x, ey = b.y - a.y, d = Math.hypot(ex, ey) || 0.01, m = (d - L) / d;
    if (i === 1) { b.x -= ex * m; b.y -= ey * m; } else { a.x += ex * m * 0.5; a.y += ey * m * 0.5; b.x -= ex * m * 0.5; b.y -= ey * m * 0.5; }
    if (b.y > -1) b.y = -1;
  }
}
function drawScarf(p, C, off, w0) {
  const s = p.scarf; if (!s) return;
  const L = [], R = [];
  s.forEach((q, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, w = lerp(w0, w0 * 0.75, i / s.length) * (i ? 1 : 0.8), y = q.y + off * i / s.length, x = q.x;
    L.push([x + nx * w, y + ny * w, i === s.length - 1 ? 1 : 0]); R.unshift([x - nx * w, y - ny * w, i === s.length - 1 ? 1 : 0]);
  });
  const e = s[s.length - 1], pv = s[s.length - 2];
  blob([...L, [e.x + (pv.x - e.x) * 0.6, e.y + off + (pv.y - e.y) * 0.6, 1], ...R]);
  paint(cel(C, 0, -20, -1.5, -12), 1.3);
}
function heroHead(C, face, t, p) {
  const blink = face === "blink" || (!face && t % 210 < 7);
  // 혜성 꼬리 볏
  blob([[3.2, -5.2], [0.4, -7.9], [-4.6, -8.2], [-11.4, -5.6, 1], [-6.6, -5.1], [-9.4, -2.4, 1], [-4.2, -2.8], [0, -3.6]]);
  paint(cel(C, 0, -8.4, 0, -2), 1.5);
  // 헬멧
  blob([[5.3, -2.4], [3.4, -5.2], [-0.4, -6.1], [-4.3, -4.4], [-5.6, -0.6], [-4.7, 3], [-1.6, 4.9], [2.6, 5.1], [5, 3.4]]);
  paint(cel(CREAM, 1.5, -6, -3.4, 5), 1.5);
  // 얼굴 유리
  blob([[0.1, -1.9], [3, -2.9], [6, -1.9], [6.5, 0.8], [5.4, 3.3], [2.6, 4], [0.2, 2.8], [-0.7, 0.4]]);
  paint(OV || "#140e35", 0.9);
  if (!OV) {
    ctx.save(); ctx.clip(); ctx.fillStyle = "#2b2470"; ctx.beginPath(); ctx.ellipse(4.6, -1.8, 4.2, 1.7, 0.1, 0, TAU); ctx.fill(); ctx.restore();
    const E = "#5cf4ff";
    glow(3.6, 0.9, 5, "#22b8ff", 0.6);
    ctx.fillStyle = ctx.strokeStyle = E; ctx.lineWidth = 0.8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (face === "hurt") { for (const [x, d] of [[2, 1], [4.9, -1]]) { ctx.beginPath(); ctx.moveTo(x - 0.7 * d, -0.5); ctx.lineTo(x + 0.6 * d, 0.6); ctx.lineTo(x - 0.7 * d, 1.7); ctx.stroke(); } }
    else if (face === "happy") { for (const x of [2, 4.9]) { ctx.beginPath(); ctx.arc(x, 1.3, 0.95, Math.PI * 1.08, -0.08 * Math.PI); ctx.stroke(); } }
    else if (blink) { for (const x of [2, 4.9]) { ctx.beginPath(); ctx.moveTo(x - 0.8, 0.8); ctx.lineTo(x + 0.7, 0.8); ctx.stroke(); } }
    else {
      const aim = p.shootAnim > 0 || p.dash > 0 || p.charge > 20;
      for (const [x, w] of [[1.9, 0.95], [4.9, 0.82]]) { ctx.beginPath(); ctx.ellipse(x, 0.65, w, 1.75, 0, 0, TAU); ctx.fill(); }
      if (aim) { ctx.fillStyle = "#140e35"; ctx.beginPath(); ctx.moveTo(0.2, -1.6); ctx.lineTo(3.2, 0.3); ctx.lineTo(3.4, -1.6); ctx.fill(); ctx.beginPath(); ctx.moveTo(3.9, 0.3); ctx.lineTo(6.2, -0.9); ctx.lineTo(4, -1.7); ctx.fill(); }
      ctx.fillStyle = "#ffffff"; disc(1.7, 0, 0.32, 0.5); ctx.fill(); disc(4.7, 0, 0.3, 0.5); ctx.fill();
    }
  }
  // 귀 장치
  disc(-2.5, 0.9, 2.1, 2.3); paint(cel(C, 0, -1.4, -0.4, 3.2), 1.1);
  disc(-2.5, 0.9, 0.95, 1.05); paint(CREAM[0], 0.5);
  // 이마의 별
  star(2.6, -4.7, 2.9, 1.35, 5, -Math.PI / 2 + 0.2); paint(cel(GOLD, 2.6, -7.4, 2.2, -2.4), 1.2);
}
function heroArm(sx, sy, up, el, C, near, gun, p, t) {
  // up: 위팔 각도(0=아래), el: 팔꿈치 굽힘
  const a1 = Math.PI / 2 - up, ex = sx + Math.cos(a1) * 3.9, ey = sy + Math.sin(a1) * 3.9;
  const a2 = a1 + el, hx = ex + Math.cos(a2) * 4.2, hy = ey + Math.sin(a2) * 4.2;
  limb(sx, sy, ex, ey, 1.25, 1.1, near ? NAVY[1] : NAVY[2], 1.2);
  if (gun) {
    // 별빛 건틀릿: 두 갈래 날 사이에 빛이 모여요
    at(ex, ey, a2, () => {
      const op = p.muzzle > 0 ? 0.5 : 0;
      blob([[5, -1, 1], [10.2, -3.1 - op, 1], [6.4, -2.9 - op, 1], [3, -2.5]]); paint(cel(C, 0, -4, 0, -1), 1.1);
      blob([[5, 1, 1], [10.2, 3.1 + op, 1], [6.4, 2.9 + op, 1], [3, 2.5]]); paint(cel(C, 0, 0.5, 0, 4), 1.1);
      blob([[-0.8, -1.8], [3.4, -2.7], [6.3, -1.7], [6.3, 1.7], [3.4, 2.7], [-0.8, 1.8]]); paint(cel(CREAM, 0, -2.7, 0, 2.7), 1.3);
      const q = 1.2 + Math.min(1, (p.charge || 0) / 60) * 1.4 + (p.muzzle > 0 ? 1 : 0) + Math.sin(t * 0.6) * 0.15;
      glow(8, 0, q * 4, C[1], 0.9); disc(7.9, 0, q); paint("#ffffff", 0);
    });
  } else {
    at(ex, ey, a2, () => {
      disc(4.7, 0, 1.55); paint(near ? NAVY[0] : NAVY[1], 1.1);
      blob([[-0.9, -1.5], [2, -2.3], [4, -1.8], [4, 1.8], [2, 2.3], [-0.9, 1.5]]); paint(near ? cel(CREAM, 0, -2.2, 0, 2.2) : CREAM[2], 1.2);
      if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; ctx.fillRect(2.6, -1.9, 1, 3.8); }
    });
  }
  // 어깨
  disc(sx, sy - 0.2, 2.3, 2.1); paint(near ? cel(C, sx, sy - 2.4, sx - 0.6, sy + 2.2) : C[2], 1.2);
}
function heroLeg(hx, hy, f, C, near) {
  const k = ik(hx, hy, f[0], f[1] - 2, TH, SHN, -1);
  limb(hx, hy, k.kx, k.ky, 1.7, 1.35, near ? NAVY[1] : NAVY[2], 1.3);
  const a = Math.atan2(k.y - k.ky, k.x - k.kx);
  at(k.x, k.y, f[2] || 0, () => { // 발
    blob([[-2.3, -1.2], [1, -1.5], [4.3, 0.5], [4.7, 1.9, 1], [-2.5, 1.9, 1]]); paint(near ? cel(C, 0, -1.8, 0, 2) : C[2], 1.2);
    if (!OV) { ctx.fillStyle = INK; ctx.fillRect(-2.5, 1.35, 7.1, 0.65); }
  });
  at(k.kx, k.ky, a - Math.PI / 2, () => { // 종아리 갑옷: 아래로 갈수록 넓어지는 부츠
    blob([[-1.5, -0.6], [1.4, -0.9], [2.2, 2], [2.4, 4.7, 1], [-2.5, 4.7, 1], [-2.1, 2.2]]); paint(near ? cel(CREAM, 2, 0, -2.4, 1.4) : CREAM[2], 1.2);
    if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; ctx.fillRect(-2.2, 3.4, 4.4, 0.9); }
  });
  disc(k.kx + 0.3, k.ky, 1.4); paint(near ? GOLD[1] : GOLD[2], 1);
  return k;
}
/* p: 상태, C: [밝음, 기본, 그늘] 무기 색 */
function heroBody(p, C, t) {
  const q = blendPose(p, POSES[heroPoseName(p)](p, t));
  const gun = p.shootAnim > 0 || p.charge > 24, st = heroPoseName(p);
  const hx = 0, hy = q.hip, L = q.lean, sn = Math.sin(L), cs = Math.cos(L);
  const loc = (x, y) => [hx + x * cs - y * sn, hy + x * sn + y * cs]; // 몸통 좌표 → 전체 좌표
  const neck = loc(0.3, -7.6), sN = loc(-0.9, -5.7), sF = loc(1.8, -5.9);
  p.neck = [neck[0] - 1.2, neck[1] + 0.3];
  const gunUp = st === "wall" ? -Math.PI / 2 : Math.PI / 2;
  drawScarf(p, [C[1], C[2], dark(C[2], 0.4)], 2.4, 1.3);
  heroArm(sF[0], sF[1], q.armF[0], q.armF[1], C, false, false, p, t);
  const kF = heroLeg(hx + 1 * cs, hy, q.far, C, false);
  at(hx, hy, L, () => {
    // 허리와 골반
    blob([[-1.9, -3.4], [1.9, -3.4], [2.2, 0], [-2.2, 0]]); paint(NAVY[1], 1.3);
    blob([[-2.9, -1.3], [2.9, -1.3], [2.6, 1], [0.4, 2.3, 1], [-2.4, 1.2]]); paint(cel(CREAM, 1, -1.4, -1, 2.2), 1.2);
  });
  const kN = heroLeg(hx - 0.7 * cs, hy + 0.2, q.near, C, true);
  at(hx, hy, L, () => {
    // 가슴 갑옷
    blob([[-3.5, -7.4], [0, -8], [3.7, -7.2], [4.2, -4.8], [2.6, -2.4], [0.4, -1.7, 1], [-2.4, -2.6], [-3.9, -5]]); paint(cel(CREAM, 2.6, -8, -2.6, -2), 1.4);
    if (!OV) { ctx.fillStyle = C[1]; poly([[-3.6, -7.2], [-1.6, -7.8], [0.6, -2], [-2.2, -2.6]]); ctx.save(); ctx.globalAlpha = 0.95; ctx.fill(); ctx.restore(); }
    glow(1.7, -5, 4.4 + Math.sin(t * 0.08), "#ffd34d", 0.55);
    star(1.7, -5, 2.1, 0.95); paint(cel(GOLD, 1.7, -7, 1.7, -3), 0.8);
  });
  drawScarf(p, C, 0, 1.45);
  at(neck[0], neck[1], L * 0.6, () => { blob([[-3.1, -0.8], [0, -1.5], [3.2, -0.6], [3, 1.4], [0, 2.1], [-3, 1.3]]); paint(cel(C, 1, -1.6, -1, 2), 1.2); });
  at(neck[0] + 0.5 + sn, neck[1] - 4.2, q.head + L * 0.25, () => heroHead(C, q.face, t, p));
  const armN = gun && st !== "hurt" && st !== "win" ? [gunUp - 0.12, 0.12] : q.armN;
  heroArm(sN[0], sN[1], armN[0], armN[1], C, true, gun && st !== "hurt" && st !== "win", p, t);
  if (BONES) {
    ctx.strokeStyle = "#ff3d7f"; ctx.lineWidth = 0.6; ctx.fillStyle = "#fff"; const J = [];
    const ln = (...a) => { ctx.beginPath(); a.forEach((v, i) => { i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]); J.push(v); }); ctx.stroke(); };
    ln([hx, hy], neck, [neck[0] + 0.5, neck[1] - 4.5]); ln([hx, hy], [kF.kx, kF.ky], [kF.x, kF.y]); ln([hx, hy], [kN.kx, kN.ky], [kN.x, kN.y]);
    for (const [s, a] of [[sF, q.armF], [sN, armN]]) { const a1 = Math.PI / 2 - a[0], e = [s[0] + Math.cos(a1) * 3.9, s[1] + Math.sin(a1) * 3.9]; ln(neck, s, e, [e[0] + Math.cos(a1 + a[1]) * 4.2, e[1] + Math.sin(a1 + a[1]) * 4.2]); }
    for (const v of J) { disc(v[0], v[1], 0.75); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 0.35; ctx.stroke(); }
  }
}
const heroCol = w => { const wp = WEAPONS[w]; return wp.C || (wp.C = [lite(wp.O, 0.45), wp.O, wp.o]); };
function drawHero(p, x, y, scale, white) {
  let C = heroCol(p.weapon || "buster");
  const t = p.t === undefined ? frame : p.t, ch = p.charge || 0;
  if (ch > 24 && (t >> (ch >= CH_BIG ? 1 : 2)) % 2) C = ch >= CH_BIG ? ["#ffffff", "#fff3bd", "#ffc93c"] : ["#ffffff", C[0], C[1]];
  const sq = p.squash || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale((p.face || 1) * scale * (1 + sq), scale * (1 - sq));
  const old = OV; if (white) OV = "#ffffff";
  heroBody(p, C, t); OV = old; ctx.restore();
}
