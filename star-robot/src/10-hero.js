/* ============ 주인공 반짝: 뼈대로 움직이는 혜성 로봇 ============
   좌표 원점은 두 발 사이 바닥. 오른쪽을 보는 모습으로 그리고, 왼쪽은 뒤집어요. */
let CREAM = ["#ffffff", "#e9e6f4", "#a79fcb"], NAVY = ["#4d4691", "#2c2560", "#1a1440"], GOLD = ["#fff2b0", "#ffc93c", "#d98a14"];
const TH = 7, SHN = 8, UA = 5.2, FA = 5.6, HS = 0.92; // 허벅지·종아리·위팔·아래팔 길이, 전체 크기
const POSES = {
  idle(p, t) {
    const b = Math.sin(t * 0.045);
    return { hip: -16.4 + b * 0.25, lean: -0.05, near: [-4, 0, 0], far: [4.4, 0, 0], armN: [-0.42 + b * 0.04, -0.5], armF: [0.5 - b * 0.04, -0.7], head: 0.05 + b * 0.02 + ((p.idleT || 0) > 200 ? Math.sin(p.idleT * 0.03) * 0.12 : 0) };
  },
  run(p) {
    const f = p.phase || 0, leg = q => { const s = Math.sin(q); return [-Math.cos(q) * 10.8 + 0.8, s > 0 ? -s * 7.6 : 0, s > 0 ? Math.cos(q) * -0.2 + s * 0.8 : (Math.cos(q) < 0 ? -0.28 : 0.55) * Math.abs(Math.cos(q))]; };
    return { hip: -14 - Math.abs(Math.sin(f + 0.5)) * 1.6, lean: 0.42, near: leg(f), far: leg(f + Math.PI),
      armN: [Math.cos(f) * 1.05 - 0.3, -1.25], armF: [-Math.cos(f) * 1.05 - 0.1, -1.35], head: -0.3 + Math.sin(f * 2) * 0.03 };
  },
  skid: () => ({ hip: -11.6, lean: -0.34, near: [-3.4, 0, 0], far: [8.6, 0, -0.18], armN: [-0.9, -0.5], armF: [1.2, -0.5], head: 0.3, k: 0.5 }),
  rise: () => ({ hip: -16, lean: 0.16, near: [-4.6, -1.2, 0.95], far: [4.6, -7.4, 0.35], armN: [-0.95, -0.55], armF: [2.1, -0.5], head: -0.2 }),
  fall: (p, t) => ({ hip: -15.6, lean: 0.06, near: [-5, -4.6, 0.5], far: [4.8, -3, 0.15], armN: [-1.35 + Math.sin(t * 0.4) * 0.08, -0.45], armF: [1.6 - Math.sin(t * 0.4) * 0.08, -0.45], head: 0.14 }),
  land: () => ({ hip: -10.4, lean: 0.42, near: [-6, 0, 0], far: [5.8, 0, 0], armN: [-0.95, -0.4], armF: [0.5, -0.6], head: -0.1 }),
  dash: () => ({ hip: -5.2, lean: 1.28, near: [-10.6, -0.6, 0.8], far: [10.2, 0, -0.1], armN: [-1.35, -0.15], armF: [-1.7, -0.15], head: -1.02 }),
  wall: () => ({ hip: -15, lean: -0.14, near: [5, -6, -0.6], far: [4.6, 0.4, -0.5], armN: [-0.45, -0.9], armF: [2.4, -0.2], head: -0.35 }),
  hurt: (p, t) => ({ hip: -13.8, lean: -0.5, near: [-2.6, 0, 0.1], far: [6.6, -2.2, -0.35], armN: [-1.6 + Math.sin(t) * 0.1, 0.3], armF: [2.3, -0.4], head: 0.4, face: "hurt" }),
  win: (p, t) => { const b = Math.sin(t * 0.05); return { hip: -15.8 + b * 0.2, lean: -0.08, near: [-4.8, 0, 0], far: [4.6, 0, 0], armN: [-0.75, -1.35], armF: [2.75 + b * 0.05, 0.3], head: -0.12 + b * 0.03, face: "happy" }; },
  meditate: () => ({ hip: -15.8, lean: 0, near: [-2.6, 0.6, 0.9], far: [2.6, 0.2, 1], armN: [0.35, -0.3], armF: [-0.35, 0.3], head: 0.12, face: "blink" }),
};
function heroPoseName(p) {
  if (p.pose) return p.pose;
  if (p.win) return "win";
  if (p.stun > 0) return "hurt";
  if (p.dash > 0) return "dash";
  if (p.wall && !p.onGround) return "wall";
  if (!p.onGround) return p.vy < 0 ? "rise" : "fall";
  if (p.landT > 0) return "land";
  return p.runT > 0 ? "run" : p.skid > 0 ? "skid" : "idle";
}
/* 자세가 바뀔 때 뚝 끊기지 않게 이전 자세에서 스르륵 이어 줘요 */
function blendPose(p, q) {
  const flat = o => [o.hip, o.lean, ...o.near, ...o.far, ...o.armN, ...o.armF, o.head];
  const v = flat(q);
  if (!p.bl || p.bl.length !== v.length) p.bl = v;
  else { const k = p.stun > 0 ? 0.7 : q.k || 0.42; p.bl = p.bl.map((a, i) => lerp(a, v[i], k)); }
  const b = p.bl;
  return { hip: b[0], lean: b[1], near: b.slice(2, 5), far: b.slice(5, 8), armN: b.slice(8, 10), armF: b.slice(10, 12), head: b[12], face: q.face, gunShow: q.gunShow };
}
/* 별빛 목도리: 줄로 이어진 점들이 몸을 따라오며 흔들려요 */
function scarfStep(p, dx, dy, t) {
  const N = 10, L = 2.75;
  if (!p.scarf) { p.scarf = []; for (let i = 0; i < N; i++) p.scarf.push({ x: -2 - i * L * 0.8, y: -24 + i * 0.6, ox: -2 - i * L * 0.8, oy: -24 + i * 0.6 }); p.sf = p.face || 1; }
  if (p.sf !== (p.face || 1)) { p.sf = p.face || 1; for (const s of p.scarf) { s.x = -s.x; s.ox = -s.ox; } }
  const f = p.face || 1, n = p.neck || [-1.8, -24.5];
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
let RIM = "#ffd9a0"; // 스테이지 빛깔에 물드는 테두리 빛
const seam = (pts, c, w) => { if (OV || FLAT) return; ctx.strokeStyle = c || "rgba(21,13,48,0.55)"; ctx.lineWidth = w || 0.42; ctx.lineCap = "round"; ctx.lineJoin = "miter"; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); };
/* 갑옷에 새긴 꺾인 빛줄기 */
const lineLight = (pts, w) => { if (OV) return; seam(pts, INK, (w || 0.8) + 0.75); seam(pts, "#ffb020", w || 0.8); seam(pts, "#fff0a8", (w || 0.8) * 0.4); };
function drawScarf(p, C, off, w0, fire) {
  const s = p.scarf; if (!s) return;
  const L = [], R = [], n = s.length;
  s.forEach((q, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, w = w0 * (0.75 + 0.75 * Math.sin(Math.min(1, i / n * 1.25) * Math.PI * 0.8)) * (i === n - 1 ? 0.55 : 1), y = q.y + off * i / n, x = q.x;
    L.push([x + nx * w, y + ny * w, i === n - 1 ? 1 : 0]); R.unshift([x - nx * w, y - ny * w, i === n - 1 ? 1 : 0]);
  });
  const e = s[n - 1], pv = s[n - 2], tip = [e.x + (e.x - pv.x) * 0.9, e.y + off + (e.y - pv.y) * 0.9 - 0.6, 1];
  blob([...L, tip, [e.x + (pv.x - e.x) * 0.8, e.y + off + (pv.y - e.y) * 0.8, 1], [e.x + (e.x - pv.x) * 0.4, e.y + off + (e.y - pv.y) * 0.4 + 1.8, 1], ...R]);
  paint(cel(C, 0, -27, -2.4, -16), 1.35);
  if (fire && !OV) { for (let i = n - 3; i < n; i++) glow(s[i].x, s[i].y + off * 0.5, 3.4 + i * 0.3, C[1], 0.28); seam(s.slice(1, n - 1).map(q => [q.x, q.y + 0.4]), C[0], 0.5); }
}
/* 머리 (초상화에도 써요): 좁고 날렵한 헬멧, 두 갈래 혜성 볏, 까만 유리 속 날카로운 눈빛 */
function heroHead(C, face, t, p) {
  const blink = face === "blink" || (!face && t % 230 < 6), hot = p.charge > 24 || p.awake > 0;
  blob([[2.4, -4.2], [-1.4, -7.2], [-7, -9.6], [-17, -13.4, 1], [-9.6, -7.4], [-7.4, -5.6], [-3.4, -3.2]]); paint(cel([C[1], C[2], dark(C[2], 0.35)], 0, -12, 0, -4), 1.5);
  blob([[3.4, -3.6], [0.4, -6.6], [-5.2, -7.2], [-15.6, -7.6, 1], [-8.4, -4.2], [-13.2, -1, 1], [-5.4, -1], [-2, -1.6]]); paint(cel(C, 0, -8, -1, -1), 1.5);
  blob([[5.2, -2.8], [2.8, -5.4], [-1.2, -5.9], [-4.6, -4], [-5.6, -0.8], [-4.7, 2.2], [-2.4, 3.4], [-1.2, 5.4, 1], [1.8, 6.1], [4.6, 5.3, 1], [5.5, 3.2], [5.9, 0.6]]); paint(cel(CREAM, 1.5, -6, -3.2, 5.4), 1.5);
  if (!OV) { ctx.strokeStyle = RIM; ctx.lineWidth = 0.65; ctx.beginPath(); ctx.moveTo(-4.7, -2.6); ctx.quadraticCurveTo(-5.5, 0, -4.2, 2); ctx.stroke(); }
  seam([[-1.4, 3.1], [1.4, 3.7], [5.2, 3]]); seam([[2.4, 4.5], [4.3, 4.3]]); seam([[2.5, 5.3], [4, 5.1]]); seam([[-0.6, -5.6], [-1.8, -2.6]]);
  blob([[-1.6, -1.5, 1], [2.2, -2.7], [6.2, -2.4, 1], [6.7, 0.2], [5.7, 2.4, 1], [2.2, 2.7], [-0.6, 1.5, 1]]); paint(OV || "#0b0726", 0.95);
  if (!OV) {
    ctx.save(); ctx.clip(); ctx.fillStyle = "#262063"; poly([[3.2, -3], [7, -3], [7, 0], [1.2, 3], [-0.6, 3]]); ctx.fill(); ctx.fillStyle = "rgba(140,170,255,0.4)"; poly([[5.1, -3], [5.9, -3], [2.9, 3], [2.1, 3]]); ctx.fill(); ctx.restore();
    const E = p.awake > 0 ? "#ffe14a" : "#4ff0ff"; ctx.fillStyle = ctx.strokeStyle = E; ctx.lineWidth = 0.75; ctx.lineCap = "round"; ctx.lineJoin = "round"; glow(3.4, 0.4, p.cut ? 9 : hot ? 8 : 5, p.awake > 0 ? "#ffb020" : "#18b0ff", p.cut ? 0.35 : hot ? 0.9 : 0.55);
    if (face === "hurt") { for (const [x, d] of [[2, 1], [4.9, -1]]) { ctx.beginPath(); ctx.moveTo(x - 0.8 * d, -0.7); ctx.lineTo(x + 0.7 * d, 0.3); ctx.lineTo(x - 0.8 * d, 1.3); ctx.stroke(); } }
    else if (blink) { seam([[0.7, 0.4], [2.8, 0.8]], E, 0.6); seam([[4.3, 0.8], [5.8, 0.4]], E, 0.6); }
    else if (face === "happy") { blob([[0.4, 0.8, 1], [1.7, -0.5], [3.1, 0.9, 1], [1.8, 0.35]]); ctx.fill(); blob([[4.1, 0.9, 1], [5, -0.4], [6, 0.7, 1], [5, 0.4]]); ctx.fill(); }
    else { const o = hot ? 0.3 : 0; poly([[0.1, -1 - o], [3.2, 0.5], [2.9, 1.5], [1.1, 1.2]]); ctx.fill(); poly([[4, 0.5], [6.2, -0.8 - o], [5.8, 0.9], [4.3, 1.5]]); ctx.fill(); ctx.fillStyle = "#ffffff"; poly([[0.9, -0.3], [2.5, 0.55], [2.3, 0.95], [1.4, 0.8]]); ctx.fill(); poly([[4.5, 0.6], [5.6, -0.1], [5.4, 0.6], [4.7, 0.95]]); ctx.fill(); }
    if (p.dash > 0 || p.pose === "dash" || hot) { ctx.globalAlpha *= 0.55; ctx.fillStyle = E; poly([[1, -0.6], [1.2, 0.6], [-9, -1.2 + Math.sin(t * 0.5) * 0.6]]); ctx.fill(); ctx.globalAlpha /= 0.55; }
  }
  blob([[-2, -2, 1], [1.8, -3.9], [4.2, -4], [7, -2.7, 1], [6.2, -1.7, 1], [3.6, -2.2], [1.6, -2.1], [-1.3, -0.7, 1]]); paint(cel([NAVY[0], NAVY[1], NAVY[2]], 2, -4, 1.4, -1), 1);
  star(3.5, -4, 2.5, 1.05, 5, -Math.PI / 2 + 0.12); paint(cel(GOLD, 3.5, -6.4, 3.2, -1.8), 1.05);
  blob([[-3.4, -1.6], [-1.7, -1.3], [-1.1, 0.8], [-2, 2.6], [-3.8, 2.4], [-4.3, 0.3]]); paint(cel(C, 0, -1.6, -0.6, 2.8), 1.05); disc(-2.7, 0.5, 0.85, 1); paint("#fff3bd", 0.6); if (!OV) glow(-2.7, 0.5, 2.6, "#ffb020", 0.6);
}
function heroArm(sx, sy, up, el, C, near, gun, p, t) {
  const a1 = Math.PI / 2 - up, ex = sx + Math.cos(a1) * UA, ey = sy + Math.sin(a1) * UA, a2 = a1 + el, sh = c => near ? c : [c[1], c[2], dark(c[2], 0.25)];
  limb(sx, sy, ex, ey, 1.6, 1.35, near ? NAVY[1] : NAVY[2], 1.25); disc(ex, ey, 1.35); paint(near ? "#8a86b4" : "#5a5688", 0.9);
  at(ex, ey, a2, () => {
    if (gun) { // 별빛 건틀릿: 칼날 두 개 사이에 별빛이 모여요
      const op = p.muzzle > 0 ? 0.8 : 0;
      for (const d of [-1, 1]) { blob([[4, 1.5 * d, 1], [6, 1.3 * d, 1], [13.6, (2 + op) * d, 1], [8.6, (3.9 + op) * d, 1], [4.4, 3.4 * d, 1]]); paint(cel(sh(C), 0, d < 0 ? -4.6 : 0.6, 0, d < 0 ? -1 : 4.6), 1.15); }
    } else { blob([[5.6, -1.7], [8, -1.9], [9.2, -0.8], [9.1, 1], [7.8, 1.9], [5.6, 1.6]]); paint(cel(sh(CREAM), 0, -2, 0, 2), 1.15); seam([[7.4, -0.5], [9, -0.4]]); seam([[7.4, 0.5], [9, 0.6]]); }
    blob([[-1.6, -1.7], [1.2, -3.3, 1], [4.8, -3.6], [6.5, -2.4, 1], [6.5, 2.4, 1], [4.8, 3.3], [1.4, 2.6], [-1.4, 1.5]]); paint(cel(sh(CREAM), 0, -3.4, 0, 3.4), 1.35);
    if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; poly([[4.5, -3.3], [6.1, -2.5], [6.1, 2.5], [4.5, 3]]); ctx.fill(); seam([[4.3, -3.3], [4.3, 3]], INK, 0.5); }
    if (near) lineLight([[-0.1, -0.7], [1.6, -0.9], [2.4, 0.5], [3.6, 0.4]], 0.7);
    if (gun) { const q = 1.4 + Math.min(1, (p.charge || 0) / 60) * 1.9 + (p.muzzle > 0 ? 1.2 : 0) + Math.sin(t * 0.6) * 0.15; glow(9.4, 0, q * 4, C[1], 0.95); star(9.4, 0, q * 1.35, q * 0.65, 5, t * 0.15); paint("#ffffff", 0); }
  });
  // 어깨 갑옷: 각진 두 겹
  at(sx - 0.3, sy + 0.7, clamp(-up * 0.22, -0.4, 0.4), () => {
    blob([[-3.6, 0.6, 1], [-2.9, 3, 1], [0.4, 2.2], [3, 3, 1], [3.6, 0.2, 1]]); paint(cel(sh(CREAM), 0, 0, 0, 3), 1.15);
    blob([[-4.6, -1.4, 1], [-2.8, -4], [0.8, -4.8], [4.4, -3.4, 1], [4.2, 0.2], [3.4, 1.4, 1], [0.2, 0.4], [-3.6, 1.6, 1]]); paint(cel(sh(C), 1, -4.8, -1, 1.8), 1.35);
    if (near) { seam([[-3.2, -1.2], [-1.6, -2.7], [1.4, -3.2], [3, -2.4]]); lineLight([[-1.7, -0.7], [0.5, -1.5], [2.5, -1]], 0.6); if (!OV) { ctx.strokeStyle = RIM; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-3.8, -1.7); ctx.quadraticCurveTo(-2.4, -3.6, 0.6, -4.2); ctx.stroke(); } at(-2.2, 0.4, -0.5, () => heroGear(p.weapon, C, t), 0.95); }
  }, 0.86);
}
/* 무기마다 어깨에 솟는 장식 */
function heroGear(w, C, t) {
  if (!w || w === "buster") return; const s = Math.sin(t * 0.3), pt = (P, f, lw) => { blob(P, 0.17); paint(f, lw === undefined ? 1 : lw); };
  switch (w) {
    case "fire": pt([[-3, -3], [-5.4, -7 + s, 1], [-2.6, -6.2], [-2, -10.6 - s, 1], [0.6, -6.8], [2.6, -8.6 + s, 1], [2.4, -4]], "#ff5a1f"); pt([[-1.8, -3.6], [-2, -6.4, 1], [-0.4, -5.6], [0.2, -7.6 - s, 1], [1.2, -4.2]], "#ffe27a", 0); if (!OV) glow(-1, -6, 9, "#ff7a1f", 0.6); break;
    case "ice": for (const [x, h, r] of [[-3, 6, -0.6], [0, 8.6, -0.12], [2.6, 5.4, 0.4]]) at(x, -3.2, r, () => { poly([[-1.5, 0], [-1.3, -h * 0.62], [0, -h], [1.3, -h * 0.62], [1.5, 0]]); paint(cel(["#ffffff", "#a8e4ff", "#3f9ae8"], -1.4, 0, 1.4, 0), 1); }); break;
    case "bolt": pt([[-1.4, -3.6, 1], [-4, -7.4, 1], [-1.8, -7.2, 1], [-3.4, -11.4, 1], [1.8, -6.2, 1], [-0.2, -6.2, 1], [1.6, -3.8, 1]], cel(["#fff8c0", "#ffd52e", "#d8900c"], 0, -11, 0, -3)); if (!OV && t % 12 < 5) glow(-1.6, -8, 8, "#8ff4ff", 0.9); break;
    case "wind": for (let i = 0; i < 3; i++) at(-2.6, -2, -0.35 - i * 0.42 + s * 0.09, () => { pt([[0, -1], [-6, -2.2], [-11 + i * 1.8, -0.4, 1], [-5, 1.1], [0, 1]], i ? "#c8ffe4" : "#5fe0a0", 0.95); }); break;
    case "water": pt([[-3.8, -2.4], [-6.6, -8, 1], [-3.2, -6.4], [-1.4, -9.8, 1], [0.6, -6], [3, -7.4, 1], [2.8, -3.6]], cel(["#d8f0ff", "#5f9aff", "#2434b8"], 0, -9, 0, -3)); break;
    case "leaf": for (const [x, r, l] of [[-2.6, -0.95, 9], [0.4, -0.2, 9.4], [2.6, 0.5, 6.6]]) at(x, -3, r, () => { blob([[0, 0, 1], [-2.2, -l * 0.45], [0, -l, 1], [2.2, -l * 0.45]]); paint(cel(["#e0ff9a", "#8fd83a", "#3f8a2c"], 1.6, 0, -1.6, 0), 1); seam([[0, 0], [0, -l * 0.8]], "#2f6a22", 0.4); }); break;
    case "rock": pt([[-5.4, -1.4, 1], [-5.6, -5.4, 1], [-2.4, -8, 1], [2.2, -7.4, 1], [5, -4.4, 1], [4.6, -1.6, 1], [0, -3.4]], cel(["#e8d0b8", "#b08a70", "#6a483a"], 0, -8, 0, -1), 1.25); seam([[-2, -7.4], [-1, -4.6], [-2.4, -2.8]]); break;
    case "shadow": pt([[-2.6, -3, 1], [-9.4, -10 + s, 1], [-10.4, -3.6, 1], [-7.4, -4.6], [-6.8, -0.4, 1], [-4.2, -2]], cel(["#a47cff", "#5a2ed0", "#2a1468"], -4, -9, -7, 0), 1.1); break;
  }
}
function heroLeg(hx, hy, f, C, near) {
  const k = ik(hx, hy, f[0], f[1] - 2.4, TH, SHN, -1), sh = c => near ? c : [c[1], c[2], dark(c[2], 0.25)], a = Math.atan2(k.y - k.ky, k.x - k.kx);
  limb(hx, hy, k.kx, k.ky, 2.35, 1.8, near ? NAVY[1] : NAVY[2], 1.35); if (near && !OV) { const mx = lerp(hx, k.kx, 0.3), my = lerp(hy, k.ky, 0.3), nx = lerp(hx, k.kx, 0.85), ny = lerp(hy, k.ky, 0.85); seam([[mx + 0.7, my], [nx + 0.7, ny]], NAVY[0], 0.7); }
  at(k.x, k.y, f[2] || 0, () => { // 큼직한 발
    blob([[-4, -1.6], [1.6, -2.4], [6.4, 0.1], [7.6, 2.4, 1], [-4.2, 2.4, 1]]); paint(cel(sh(C), 0, -2.4, -0.6, 2.4), 1.35);
    if (!OV) { ctx.fillStyle = near ? CREAM[1] : CREAM[2]; blob([[3.6, -1], [6.4, 0.2], [7.3, 1.7, 1], [3.2, 1.7, 1]]); ctx.fill(); seam([[3.4, -1.4], [3, 1.7]], INK, 0.5); ctx.fillStyle = INK; ctx.fillRect(-4.2, 1.7, 11.6, 0.8); }
  });
  at(k.kx, k.ky, a - Math.PI / 2, () => { // 아래로 넓어지는 거대한 부츠
    blob([[-3.4, 3.6], [-6.4, 5, 1], [-5.8, 7.6, 1], [-3.2, 7.4]]); paint(cel(sh(C), 0, 3, -1, 8), 1.1);
    blob([[-2, -1.2, 1], [1.8, -2.6, 1], [3.1, 1.4], [4.1, 5.6], [3.9, 8.6, 1], [-4.1, 8.6, 1], [-4, 5], [-2.7, 1.6]]); paint(cel(sh(CREAM), 3.4, 0, -3.6, 2.4), 1.45);
    if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; poly([[-4, 6.3], [0.6, 7.2], [4, 5.8], [3.9, 8.3], [-4, 8.3]]); ctx.fill(); seam([[-4, 6.3], [0.6, 7.2], [4, 5.8]], INK, 0.5); if (near) { ctx.strokeStyle = RIM; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-2.3, 0.8); ctx.quadraticCurveTo(-3.6, 3.6, -3.6, 5.8); ctx.stroke(); } }
    if (near) lineLight([[1.5, 1], [1.7, 3], [0.1, 4.3], [0.2, 5.7]], 0.85);
    blob([[-1.4, -1.4, 1], [1, -3.8, 1], [2.9, -0.8], [1.7, 1.6, 1], [-0.5, 0.8]]); paint(cel(near ? GOLD : [GOLD[1], GOLD[2], "#8a5208"], 1.4, -3.6, 0, 1.6), 1.1);
  });
  return k;
}
/* p: 상태, C: [밝음, 기본, 그늘] 무기 색 */
function heroBody(p, C, t) {
  ctx.save(); ctx.scale(HS, HS);
  const q = blendPose(p, POSES[heroPoseName(p)](p, t)), st = heroPoseName(p), free = st !== "hurt" && st !== "win";
  const shoot = p.shootAnim > 0 || p.charge > 24, gun = shoot || q.gunShow, kick = p.muzzle > 0 && free ? p.muzzle * 0.16 : 0;
  const hx = -kick * 0.6, hy = q.hip, L = q.lean - kick * 0.05, sn = Math.sin(L), cs = Math.cos(L);
  const loc = (x, y) => [hx + x * cs - y * sn, hy + x * sn + y * cs];
  const neck = loc(0.2, -11), sN = loc(-2.4, -8.7), sF = loc(3.2, -8.9);
  p.neck = [neck[0] - 1.4, neck[1] + 0.8];
  if (p.awake > 0 && !OV) { glow(0, -16, 30 + Math.sin(t * 0.3) * 3, "#ffb020", 0.55); for (let i = 0; i < 5; i++) { const y = -((t * 0.9 + i * 8) % 40); glow(Math.sin(i * 2.3 + t * 0.05) * 9, y, 3, "#fff0a8", 0.9 + y / 44); } }
  drawScarf(p, [C[1], C[2], dark(C[2], 0.4)], 5.4, 1.5);
  { const jet = p.dash > 0 || p.pose === "dash" || st === "rise" || p.awake > 0; for (const [o, l] of [[-0.5, 0.8], [0, 1]]) { const b = loc(-4.2, -8.4); at(b[0], b[1], L - 0.35 + o, () => { if (jet && !OV) { const f = 5 + Math.random() * 3.4; blob([[-6.4 * l, -1], [-6.4 * l - f, 0.2, 1], [-6.4 * l, 1.4]]); ctx.fillStyle = "#ffb52e"; ctx.fill(); glow(-8 * l, 0, 8, "#ff7a1f", 0.8); } blob([[1, -1.6], [-4.4 * l, -2.8, 1], [-8 * l, -0.8, 1], [-5.4 * l, 1.9, 1], [1, 1.6]]); paint(cel(o ? [C[1], C[2], dark(C[2], 0.3)] : CREAM, 0, -2.6, 0, 1.8), 1.2); seam([[-1, 0], [-5.4 * l, -0.7]]); }); } }
  const gA = st === "dash" ? [Math.PI / 2 - 0.1, 0.1] : st === "wall" ? [-Math.PI / 2 + 0.5, 0.5] : [0.32, -1.25];
  heroArm(sF[0], sF[1], q.armF[0], q.armF[1], C, false, false, p, t);
  const kF = heroLeg(hx + 1.4 * cs, hy, q.far, C, false);
  at(hx, hy, L, () => { // 잘록한 허리와 골반
    blob([[-2.4, -5.6], [2.7, -5.6], [2.1, -2.6], [2.6, 0.4], [-2.6, 0.4], [-2, -2.6]]); paint(cel(NAVY, 2, 0, -2.2, 0.6), 1.35); seam([[-1.8, -3.9], [0.6, -3.5], [2.2, -3.9]], INK, 0.5); seam([[-1.7, -2.3], [0.6, -1.9], [2, -2.3]], INK, 0.5);
  });
  const kN = heroLeg(hx - 1.2 * cs, hy + 0.2, q.near, C, true);
  at(hx, hy, L, () => {
    blob([[-3.5, -1.5, 1], [0.6, -0.9], [3.6, -1.7, 1], [3.2, 1.2], [1, 3.6, 1], [-1.6, 2], [-3.6, 1.4]]); paint(cel(CREAM, 1.4, -1.6, -1.4, 3), 1.25); if (!OV) { ctx.fillStyle = C[1]; poly([[0, -0.8], [2.2, -0.9], [1.6, 2], [0.9, 2.9], [0, 1.6]]); ctx.fill(); seam([[0, -0.8], [0, 1.6], [0.9, 2.9], [1.6, 2], [2.2, -0.9]], INK, 0.45); }
    // 넓은 가슴 갑옷
    blob([[-4.8, -10, 1], [-1, -11.4], [3.6, -11, 1], [6.2, -8.6], [5.6, -5.8, 1], [3.2, -4.5], [1, -3.7, 1], [-2.8, -4.7], [-5, -6.8]]); paint(cel(CREAM, 3.4, -11, -3, -3.6), 1.5);
    if (!OV) { ctx.fillStyle = NAVY[1]; poly([[-4.5, -7.2], [-0.6, -6.2], [1, -4], [-2.7, -4.9]]); ctx.fill(); ctx.fillStyle = C[1]; poly([[-4.4, -9.8], [-1.4, -10.9], [0.4, -7.4], [-0.8, -6.5], [-4.6, -7.6]]); ctx.fill(); seam([[-1.4, -10.9], [0.4, -7.4], [-0.8, -6.5], [-4.6, -7.6]], INK, 0.5); seam([[5.8, -7.4], [4, -6.6], [2.4, -4.6]]); }
    glow(3, -7.9, 6.4 + Math.sin(t * 0.08) * 1.4 + (p.charge > 24 ? 4 : 0), "#ffc93c", 0.75); star(3, -7.9, 2.5, 1.15); paint(cel(GOLD, 3, -10.4, 3, -5.6), 0.95); star(3, -7.9, 1.1, 0.5); paint("#ffffff", 0);
  });
  drawScarf(p, C, 0, 1.75, true);
  at(neck[0], neck[1], L * 0.6, () => { blob([[-4.2, -0.4, 1], [-1.6, -1.9], [2.6, -1.6], [4.2, 0.2, 1], [2.4, 2.4], [-0.6, 2.9], [-3.6, 1.9]]); paint(cel(C, 1, -2, -1, 2.8), 1.3); seam([[-2.8, 1], [0, 1.6], [2.8, 0.5]], C[2], 0.5); });
  const hd = q.head + L * 0.25; at(neck[0] + 0.5 + sn * 2.6, neck[1] - 4.9 + (1 - cs) * 1.6, hd, () => heroHead(C, q.face, t, p), 0.8);
  const armN = shoot && free ? gA : q.armN; heroArm(sN[0] - kick, sN[1], armN[0], armN[1], C, true, gun && st !== "hurt", p, t);
  if (BONES) {
    ctx.strokeStyle = "#ff3d7f"; ctx.lineWidth = 0.6; ctx.fillStyle = "#fff"; const J = [];
    const ln = (...a) => { ctx.beginPath(); a.forEach((v, i) => { i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]); J.push(v); }); ctx.stroke(); };
    ln([hx, hy], neck, [neck[0] + 0.5, neck[1] - 4.5]); ln([hx, hy], [kF.kx, kF.ky], [kF.x, kF.y]); ln([hx, hy], [kN.kx, kN.ky], [kN.x, kN.y]);
    for (const [s, a] of [[sF, q.armF], [sN, armN]]) { const a1 = Math.PI / 2 - a[0], e = [s[0] + Math.cos(a1) * UA, s[1] + Math.sin(a1) * UA]; ln(neck, s, e, [e[0] + Math.cos(a1 + a[1]) * FA, e[1] + Math.sin(a1 + a[1]) * FA]); }
    for (const v of J) { disc(v[0], v[1], 0.8); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 0.35; ctx.stroke(); }
  }
  ctx.restore();
}
const AWAKE = ["#fffbe0", "#ffd23a", "#f0901a"];
const heroCol = w => { const wp = WEAPONS[w]; return wp.C || (wp.C = [lite(wp.O, 0.45), wp.O, wp.o]); };
function drawHero(p, x, y, scale, white) {
  let C = p.awake > 0 ? AWAKE : heroCol(p.weapon || "buster");
  const t = p.t === undefined ? frame : p.t, ch = p.charge || 0;
  if (ch > 24 && (t >> (ch >= CH_BIG ? 1 : 2)) % 2) C = ch >= CH_BIG ? ["#ffffff", "#fff3bd", "#ffc93c"] : ["#ffffff", C[0], C[1]];
  const sq = p.squash || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale((p.face || 1) * scale * (1 + sq), scale * (1 - sq));
  const old = OV; if (white) OV = "#ffffff";
  heroBody(p, C, t); OV = old; ctx.restore();
}
