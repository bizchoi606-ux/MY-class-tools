/* ============ 주인공: 뼈대로 움직이는 혜성 로봇 ============
   좌표 원점은 두 발 사이 바닥. 오른쪽을 보는 모습으로 그리고, 왼쪽은 뒤집어요. */
let CREAM = ["#ffffff", "#e9e6f4", "#a79fcb"], NAVY = ["#4d4691", "#2c2560", "#1a1440"], GOLD = ["#fff2b0", "#ffc93c", "#d98a14"];
const TH = 7.8, SHN = 8.8, UA = 5.3, FA = 5.6, HS = 0.88; // 허벅지·종아리·위팔·아래팔 길이, 전체 크기
/* 태권도 선수는 춤도 잘 춰요: 이겼을 때, 그리고 가만히 있을 때 */
function danceP(t) { const b = t * 0.16, s = Math.sin(b), c = Math.cos(b), k = Math.floor(b / (Math.PI * 4)) % 2, u = Math.abs(s); return k ? { hip: -16 - u * 2, lean: s * 0.22, near: [-6 + s * 2, 0, 0], far: [6 + s * 2, 0, 0], armN: [2.6 + s * 0.5, 0.3], armF: [2.6 - s * 0.5, 0.3], head: -s * 0.25 } : { hip: -17 + u * 1.6, lean: c * 0.12, near: [-4, s > 0 ? -s * 6 : 0, 0], far: [4.6, s < 0 ? s * 6 : 0, 0], armN: [s * 1.5, -1.5], armF: [-s * 1.5, -1.5], head: s * 0.2 }; }
/* 달리기 발의 길: 차기 → 무릎 접기 → 뻗기 → 뒤꿈치 닿기 → 밀기. [앞뒤, 높이, 발목 각도] */
const RUNK = [[-11.4, -2.4, 0.95], [-9.6, -8.6, 1.35], [-1.6, -8.4, 0.7], [6.8, -5.4, -0.05], [10, -0.6, -0.42], [5.4, 0, 0], [-1, 0, 0], [-7, 0, 0.2]];
const runLeg = f => { const u = ((f / TAU) % 1 + 1) % 1 * 8, i = u | 0, k = u - i, q = n => RUNK[(i + n + 8) % 8], a = q(-1), b = q(0), c = q(1), d = q(2); return b.map((v, j) => { const r = v + 0.5 * k * (c[j] - a[j] + k * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + k * (3 * (v - c[j]) + d[j] - a[j]))); return j === 1 ? Math.min(0, r) : r; }); };
const POSES = {
  idle(p, t) {
    if ((p.idleT || 0) > 170 && rigId(p) === "kai") return danceP(t);
    const b = Math.sin(t * 0.045);
    const b2 = Math.sin(t * 0.045 - 0.7); return { hip: -17.3 + b * 0.45, lean: 0.03 + b * 0.012, near: [-5.2, 0, 0], far: [5, 0, 0], armN: [-0.5 + b2 * 0.07, -0.75], armF: [0.55 - b2 * 0.07, -1.05], head: -0.02 + b2 * 0.03 + ((p.idleT || 0) > 200 ? Math.sin(p.idleT * 0.03) * 0.12 : 0) };
  },
  run(p) {
    const f = p.phase || 0, c = Math.cos(f), arm = ["dan", "yuri", "haru", "jin"].includes(rigId(p)) ? 0.55 : 1; // 무기를 든 팔은 조금만 흔들어요
    return { hip: -15.5 - Math.cos(2 * f - 1.7 * Math.PI) * 1.35, lean: 0.4 + Math.sin(2 * f) * 0.04, near: runLeg(f), far: runLeg(f + Math.PI),
      armN: [c * 0.95 * arm - 0.32, -1.45 - c * 0.25 * arm], armF: [-c * 1.05 - 0.12, -1.55 + c * 0.25], head: -0.26 + Math.sin(2 * f + 0.6) * 0.035, k: 0.6 };
  },
  skid: () => ({ hip: -13.4, lean: -0.3, near: [-4.4, 0, 0.1], far: [9.4, 0, -0.3], armN: [-0.95, -0.7], armF: [1.3, -0.6], head: 0.26, k: 0.45 }),
  rise: () => ({ hip: -17.4, lean: 0.14, near: [-5.6, -1.6, 1.05], far: [5.6, -9, 0.2], armN: [-1.05, -0.7], armF: [2.2, -0.6], head: -0.22, k: 0.36 }),
  fall: (p, t) => ({ hip: -17, lean: 0.1, near: [-6, -6.4, 0.75], far: [5.6, -2.4, 0.2], armN: [-1.6 + Math.sin(t * 0.4) * 0.1, -0.6], armF: [1.9 - Math.sin(t * 0.4) * 0.1, -0.6], head: 0.16, k: 0.24 }),
  land: () => ({ hip: -11.8, lean: 0.36, near: [-6.4, 0, 0], far: [6.2, 0, 0], armN: [-1.05, -0.7], armF: [0.7, -0.9], head: -0.12, k: 0.6 }),
  /* 땅에서는 발부터 미끄러지고, 공중에서는 앞으로 쭉 날아요 */
  dash: p => p.onGround === false ? { hip: -14, lean: 0.95, near: [-12, -5.6, 1.15], far: [-6.4, -10.4, 0.9], armN: [-0.9, -0.5], armF: [1.9, -0.2], head: -0.72, k: 0.55 }
    : { hip: -4.7, lean: -0.78, near: [6.4, -0.2, -0.1], far: [14.4, -0.8, -0.55], armN: [0.55, -1.05], armF: [-1.3, -0.15], head: 0.62, k: 0.55 },
  wall: (p, t) => ({ hip: -16.4 + Math.sin(t * 0.3) * 0.2, lean: -0.2, near: [6.2, -8.4, -1], far: [6.6, -0.8, -0.85], armN: [-0.55, -1], armF: [2.1, -0.75], head: -0.05, k: 0.5 }),
  duck: (p, t) => ({ hip: -7.4 + Math.sin(t * 0.06) * 0.15, lean: 0.62, near: [-7, 0, 0.12], far: [6.4, 0, 0], armN: [-0.5, -1], armF: [0.9, -1.1], head: -0.52, k: 0.55 }),
  hurt: (p, t) => ({ hip: -15.2, lean: -0.5, near: [-2.6, 0, 0.1], far: [6.6, -2.2, -0.35], armN: [-1.6 + Math.sin(t) * 0.1, 0.3], armF: [2.3, -0.4], head: 0.4, face: "hurt" }),
  win: (p, t) => { if (rigId(p) === "kai") return danceP(t); const b = Math.sin(t * 0.05); return { hip: -17.6 + b * 0.2, lean: -0.08, near: [-4.8, 0, 0], far: [4.6, 0, 0], armN: [-0.75, -1.35], armF: [2.75 + b * 0.05, 0.3], head: -0.12 + b * 0.03, face: "happy" }; },
  meditate: () => ({ hip: -17.4, lean: 0, near: [-2.6, 0.6, 0.9], far: [2.6, 0.2, 1], armN: [0.35, -0.3], armF: [-0.35, 0.3], head: 0.12, face: "blink" }),
};
function heroPoseName(p) {
  if (p.pose) return p.pose;
  if (p.win) return "win";
  if (p.stun > 0) return "hurt";
  if (p.dash > 0) return "dash";
  if (p.met > 0) return p.met < 15 ? "rise" : "fall";
  if (p.duck) return "duck";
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
/* 머리 (초상화에도 써요): 불꽃 볏, 뒤로 솟은 헬멧 날, V자 이마판, 까만 얼굴 속 날카로운 눈빛 */
function heroHead0(C, face, t, p) {
  const blink = face === "blink" || (!face && t % 230 < 6), hot = p.charge > 24 || p.awake > 0, f = Math.sin(t * 0.22), W = () => cel(CREAM, 2, -7, -3.4, 5);
  // 불꽃 볏
  if (!OV) glow(-8, -6, 9, C[1], 0.45);
  blob([[-1, -6.6], [-6, -8.6], [-15.6 - f * 0.5, -14.6, 1], [-10.4, -8.4, 1], [-17.4 + f * 0.6, -8.6, 1], [-10.8, -5, 1], [-14.4 - f * 0.4, -2.6, 1], [-7, -1.6], [-3, -2]]); paint(cel(C, -2, -10, -5, 0), 1.35);
  if (!OV) { ctx.fillStyle = "#fff0a8"; ctx.globalAlpha *= 0.75; blob([[-3, -6], [-7, -7.6], [-12 - f * 0.4, -11, 1], [-8.2, -6.6, 1], [-12.6 + f * 0.4, -6.9, 1], [-7.6, -4], [-4, -3.4]]); ctx.fill(); ctx.globalAlpha /= 0.75; }
  // 헬멧: 뒤로 솟은 날
  blob([[4.6, -4.4], [1.2, -7], [-3.4, -8], [-9, -9.4, 1], [-6.6, -5.4, 1], [-8.4, -4.2, 1], [-6, -1.6], [-5.2, 1.8], [-3.2, 3.6], [0.6, 3.6], [4.8, 0]]); paint(W(), 1.45);
  if (!OV) { ctx.fillStyle = NAVY[1]; blob([[1.6, -6.4], [-2.2, -7.2], [-5.6, -7.7, 1], [-4.6, -6], [-1.2, -5.6], [1.6, -4.7]]); ctx.fill(); ctx.strokeStyle = RIM; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-5.4, -2.4); ctx.quadraticCurveTo(-5, 0.6, -3.7, 2.4); ctx.stroke(); }
  // 까만 얼굴
  blob([[-1.4, -1.8, 1], [3.4, -1.9], [6.5, -1.6, 1], [6.4, 1.2], [5, 3.8, 1], [1.6, 3.6], [-0.8, 1.6, 1]]); paint(OV || "#0b0726", 0.9);
  if (!OV) {
    ctx.save(); ctx.clip(); ctx.fillStyle = "#262063"; poly([[4.4, -2], [7, -2], [6.6, 1.4], [3, 4], [2, 4]]); ctx.fill(); ctx.restore();
    const E = p.awake > 0 ? "#ffe14a" : "#4ff0ff"; ctx.fillStyle = ctx.strokeStyle = E; ctx.lineWidth = 0.75; ctx.lineCap = "round"; ctx.lineJoin = "round"; glow(3.6, 0.2, hot ? 7.5 : 5, p.awake > 0 ? "#ffb020" : "#18b0ff", hot ? 0.9 : 0.6);
    if (face === "hurt") { for (const [x, d] of [[2, 1], [4.9, -1]]) { ctx.beginPath(); ctx.moveTo(x - 0.8 * d, -0.6); ctx.lineTo(x + 0.7 * d, 0.4); ctx.lineTo(x - 0.8 * d, 1.4); ctx.stroke(); } }
    else if (blink) { seam([[0.7, 0.4], [2.8, 0.9]], E, 0.6); seam([[4.3, 0.9], [5.8, 0.5]], E, 0.6); }
    else if (face === "happy") { blob([[0.4, 0.9, 1], [1.7, -0.5], [3.1, 1, 1], [1.8, 0.4]]); ctx.fill(); blob([[4.1, 1, 1], [5, -0.4], [6, 0.8, 1], [5, 0.4]]); ctx.fill(); }
    else { const o = hot ? 0.3 : 0; poly([[-0.2, -1 - o], [3.3, 0.6], [2.9, 1.7], [0.9, 1.2]]); ctx.fill(); poly([[4.1, 0.6], [6.3, -0.7 - o], [5.9, 1.1], [4.3, 1.7]]); ctx.fill(); ctx.fillStyle = "#ffffff"; poly([[0.8, -0.2], [2.6, 0.7], [2.3, 1.1], [1.3, 0.8]]); ctx.fill(); poly([[4.6, 0.7], [5.7, 0], [5.4, 0.8], [4.7, 1.1]]); ctx.fill(); }
    if (p.dash > 0 || p.pose === "dash" || hot) { const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.6; ctx.fillStyle = E; poly([[1, -0.6], [1.2, 0.7], [-10, -1.4 + Math.sin(t * 0.5) * 0.6]]); ctx.fill(); ctx.globalAlpha = a; }
  }
  // 턱과 볼 보호대
  blob([[-3.6, 1.4], [-0.9, 1.1, 1], [1.4, 3.4], [4.8, 3.3, 1], [4.9, 4.6, 1], [2.8, 5.7], [-0.6, 4.7], [-3.2, 3.2]]); paint(W(), 1.25); seam([[1.4, 3.6], [1.7, 5.2]]); seam([[2.8, 4.4], [4.2, 4.2]]);
  // V자 이마판과 금빛 테
  blob([[-2.6, -2.6, 1], [-0.6, -5.2], [2.8, -5.8], [5.6, -4.2], [7.6, -1.1, 1], [4.6, 0.3, 1], [2, -1.3], [-1.8, -1.1, 1]]); paint(cel(CREAM, 3, -6, 1, 0), 1.2);
  seam([[-1.4, -1.9], [2.1, -2.2], [4.7, -0.6], [6.7, -1.5]], GOLD[2], 0.6);
  star(4.2, -3.2, 2, 0.85, 5, -Math.PI / 2 + 0.14); paint(cel(GOLD, 4.2, -5.2, 4, -1.4), 0.9);
  // 귀 장치
  blob([[-3.2, -2.4], [-1.2, -1.7], [-0.7, 0.7], [-1.8, 2.8], [-3.8, 2.7], [-4.9, 0.4], [-7, -1.5, 1]]); paint(W(), 1.15); disc(-2.7, 0.5, 1.75, 1.95); paint(GOLD[1], 0.8); disc(-2.7, 0.5, 1.05, 1.2); paint(NAVY[1], 0.5); if (!OV) { ctx.fillStyle = C[0]; disc(-2.8, 0.3, 0.5, 0.6); ctx.fill(); }
}
const heroArm = (sx, sy, up, el, C, near, gun, p, t) => inGear("arm", p, (gs, gP) => {
  const a1 = Math.PI / 2 - up, ex = sx + Math.cos(a1) * UA, ey = sy + Math.sin(a1) * UA, a2 = a1 + el, sh = c => near ? c : [c[1], c[2], dark(c[2], 0.25)];
  limb(sx, sy, ex, ey, 1.6, 1.35, near ? NAVY[1] : NAVY[2], 1.25); disc(ex, ey, 1.35); paint(near ? "#8a86b4" : "#5a5688", 0.9);
  at(ex, ey, a2, () => {
    if (gun) { // 칼날 건틀릿: 흰 초승달 칼날 사이에 별빛이 모여요
      const op = p.muzzle > 0 ? 0.9 : 0;
      for (const d of [-1, 1]) { blob([[1.6, 2.2 * d], [5.4, (4.9 + op) * d], [15.4, (1.9 + op) * d, 1], [9, (2.5 + op * 0.6) * d], [5.4, 1.4 * d, 1]]); paint(cel(sh(CREAM), 0, d < 0 ? -5.4 : 0.6, 0, d < 0 ? -1 : 5.4), 1.2); seam([[4.6, 3.6 * d], [9, (3.4 + op) * d], [13, (2.3 + op) * d]], C[1], 0.7); }
    } else { blob([[5.8, -1.6], [8, -1.9], [9.4, -0.8], [9.3, 1.1], [7.9, 2], [5.8, 1.6]]); paint(near ? NAVY[1] : NAVY[2], 1.1); for (const y of [-0.8, 0.5]) { disc(8.9, y, 0.6); ctx.fillStyle = OV || (near ? GOLD[1] : GOLD[2]); ctx.fill(); } }
    blob([[-3.4, -2.6, 1], [0.8, -3.1], [4.8, -2.9], [6.4, -2, 1], [6.4, 2, 1], [4.6, 2.8], [1.2, 2.4], [-1.3, 1.4]]); paint(cel(sh(CREAM), 0, -3.2, 0, 3), 1.3);
    if (!OV) { ctx.fillStyle = near ? GOLD[1] : GOLD[2]; poly([[5, -2.8], [6.2, -2.1], [6.2, 2.1], [5, 2.6]]); ctx.fill(); seam([[4.8, -2.8], [4.8, 2.7]], INK, 0.5); }
    if (near) lineLight([[-0.4, -1], [1.8, -1], [2.6, 0.2], [3.8, 0.2]], 0.65);
    if (gun) { const q = 1.4 + Math.min(1, (p.charge || 0) / 60) * 1.9 + (p.muzzle > 0 ? 1.2 : 0) + Math.sin(t * 0.6) * 0.15; glow(9.4, 0, q * 4.4, C[1], 0.95); star(9.4, 0, q * 1.5, q * 0.6, 4, t * 0.1); paint("#ffffff", 0); }
    gearArm(gs, gP, near, gun, p);
  }, 1, 0.86);
  // 어깨 갑옷: 각진 두 겹
  at(sx - 0.3, sy + 0.7, clamp(-up * 0.22, -0.4, 0.4), () => {
    blob([[-3.2, 0.4, 1], [-2.7, 3.4, 1], [0.4, 2.7], [2.7, 3.4, 1], [3.2, 0.2, 1]]); paint(cel(sh(NAVY), 0, 0, 0, 3), 1.05); if (!OV) { ctx.fillStyle = near ? GOLD[1] : GOLD[2]; poly([[-2.8, 2.2], [0.3, 1.6], [2.8, 2.2], [2.7, 3], [0.3, 2.4], [-2.7, 3]]); ctx.fill(); }
    blob([[-6, -3.4, 1], [-2.6, -4.6], [1, -4.9], [4.4, -3.2], [4.6, 0.2], [3.6, 1.7, 1], [0.2, 0.7], [-3.6, 1.9, 1], [-4.2, -0.6]]); paint(cel(sh(CREAM), 1, -4.9, -1, 2), 1.35);
    if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; poly([[-3.9, 0.2], [0.2, -0.7], [4.3, 0.2], [3.7, 1.4], [0.2, 0.4], [-3.6, 1.6]]); ctx.fill(); seam([[-3.9, 0.2], [0.2, -0.7], [4.3, 0.2]], INK, 0.45); }
    if (near) { seam([[-3.2, -1.2], [-1.6, -2.7], [1.4, -3.2], [3, -2.4]]);  if (!OV) { ctx.strokeStyle = RIM; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-3.8, -1.7); ctx.quadraticCurveTo(-2.4, -3.6, 0.6, -4.2); ctx.stroke(); } at(-2.2, 0.4, -0.5, () => heroGear(p.weapon, C, t), 1.05); }
    inGear("body", p, (s, P) => gearShoulder(s, P, near));
  }, 0.76);
});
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
function heroLeg(hx, hy, f, C, near, p) { let r; inGear("leg", p, (s, P) => { r = heroLeg0(hx, hy, f, C, near, p, s, P); }); return r; }
function heroLeg0(hx, hy, f, C, near, p, gs, gP) {
  const k = ik(hx, hy, f[0], f[1] - 2.4, TH, SHN, -1), sh = c => near ? c : [c[1], c[2], dark(c[2], 0.25)], a = Math.atan2(k.y - k.ky, k.x - k.kx);
  const ta = Math.atan2(k.ky - hy, k.kx - hx) - Math.PI / 2;
  limb(hx, hy, k.kx, k.ky, 2.3, 1.6, near ? NAVY[1] : NAVY[2], 1.3);
  at(hx, hy, ta, () => { blob([[-1.5, 1.2, 1], [2.1, 0.6, 1], [2.9, 3], [2, 6.6, 1], [-0.4, 6.9, 1], [-1.6, 4]]); paint(cel(sh(CREAM), 2.6, 0, -1.8, 1.6), 1.05); if (near) seam([[0.9, 2.2], [1.1, 4.6]], C[1], 0.6); });
  at(k.x, k.y, f[2] || 0, () => { // 뾰족한 발
    blob([[-3.8, -1.8], [1.2, -2.7], [5, -0.6], [8.6, 2.4, 1], [-4, 2.4, 1]]); paint(cel(sh(CREAM), 1, -2.6, -0.6, 2.4), 1.3);
    if (!OV) { ctx.fillStyle = near ? C[1] : C[2]; poly([[-4, 1], [3.4, 0.9], [6.4, 0.6], [8.3, 2.3], [-4, 2.3]]); ctx.fill(); seam([[-4, 1], [3.4, 0.9], [6.4, 0.6]], INK, 0.45); ctx.fillStyle = INK; ctx.fillRect(-4, 1.9, 11.4, 0.6); }
  });
  at(k.kx, k.ky, a - Math.PI / 2, () => { // 정강이 갑옷과 발목 장치
    blob([[-1.7, -0.8, 1], [1.7, -1.6, 1], [2.8, 1.6], [2.7, 5.4], [2.1, 8.4, 1], [-2.6, 8.4, 1], [-3.5, 4.4], [-2.8, 1.4]]); paint(cel(sh(CREAM), 3, 0, -3.2, 2), 1.4);
    if (!OV) { ctx.fillStyle = near ? NAVY[1] : NAVY[2]; poly([[-3.3, 3.4], [-1.6, 4.6], [-1.4, 7.6], [-2.6, 7.8]]); ctx.fill(); if (near) { ctx.strokeStyle = RIM; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-2.1, 0.6); ctx.quadraticCurveTo(-3, 2.2, -2.9, 3.2); ctx.stroke(); } }
    if (near) lineLight([[1.3, 1.9], [1.3, 3.6], [0, 4.8], [0.1, 6.2]], 0.7);
    blob([[-3.4, 6.7, 1], [-0.4, 7.7], [3.1, 6.5, 1], [3.5, 9.2, 1], [-0.2, 9.9], [-4, 9.4, 1]]); paint(cel(sh(C), 1, 6.4, -1, 10), 1.15);
    disc(-0.7, 8.4, 1.45); paint(near ? CREAM[0] : CREAM[2], 0.9); if (!OV) { ctx.fillStyle = near ? "#ffb020" : GOLD[2]; disc(-0.7, 8.4, 0.75); ctx.fill(); }
    gearLeg(gs, gP, near, C, p); disc(-0.7, -0.2, 1.3); paint(NAVY[0], 0.9);
    blob([[-0.8, -0.8, 1], [1.2, -3.6, 1], [3.6, -1.2, 1], [2.9, 1.5], [0.9, 2.6, 1]]); paint(cel(near ? GOLD : [GOLD[1], GOLD[2], "#8a5208"], 1.6, -3.4, 0.4, 2.2), 1.05);
  });
  return k;
}
/* p: 상태, C: [밝음, 기본, 그늘] 무기 색 */
function heroBodyV(p, C, t) {
  ctx.save(); ctx.scale(HS, HS);
  const q = blendPose(p, POSES[heroPoseName(p)](p, t)), st = heroPoseName(p), free = st !== "hurt" && st !== "win";
  const shoot = p.shootAnim > 0 || p.charge > 24, gun = shoot || q.gunShow, kick = p.muzzle > 0 && free ? p.muzzle * 0.16 : 0;
  const hx = -kick * 0.6, hy = q.hip, L = q.lean - kick * 0.05, sn = Math.sin(L), cs = Math.cos(L);
  const loc = (x, y) => [hx + x * cs - y * sn, hy + x * sn + y * cs];
  const neck = loc(0.2, -11), sN = loc(-2.4, -8.7), sF = loc(3.2, -8.9);
  p.neck = [neck[0] - 1.4, neck[1] + 0.8];
  if (p.awake > 0 && !OV) { glow(0, -16, 30 + Math.sin(t * 0.3) * 3, "#ffb020", 0.55); for (let i = 0; i < 5; i++) { const y = -((t * 0.9 + i * 8) % 40); glow(Math.sin(i * 2.3 + t * 0.05) * 9, y, 3, "#fff0a8", 0.9 + y / 44); } }
  drawScarf(p, [C[1], C[2], dark(C[2], 0.4)], 5.4, 1.5);
  { const b = loc(-3.6, -8.6); at(b[0], b[1], L * 0.6, () => inGear("body", p, (s, P) => gearWings(s, P, t, p.dash > 0 || st === "rise" || st === "fall" ? 1 : 0))); }
  { const jet = p.dash > 0 || p.pose === "dash" || st === "rise" || p.awake > 0, op = jet ? 0.22 : Math.sin(t * 0.045) * 0.03; for (const [o, l] of [[-0.42, 0.82], [0, 1]]) { const b = loc(-4.6, -9.6); at(b[0], b[1], L * 0.6 + 0.5 + o - op, () => {
    if (jet && !OV) { const f = 5 + Math.random() * 3.4; blob([[-4, 1], [-5 - f, 3.4, 1], [-3, 2.6]]); ctx.fillStyle = "#ffb52e"; ctx.fill(); glow(-6, 2.4, 8, "#ff7a1f", 0.8); }
    blob([[-1, -1.5], [-8 * l, -2.7], [-16.4 * l, -2.3, 1], [-9 * l, 1.6, 1], [-1, 1.7]]); paint(cel(o ? [C[1], C[2], dark(C[2], 0.3)] : C, -6, -2.8, -5, 1.6), 1.2);
    if (!OV) { ctx.fillStyle = o ? GOLD[2] : GOLD[1]; poly([[-11.6 * l, -2.4], [-16 * l, -2.1], [-11 * l, 0.4]]); ctx.fill(); seam([[-11.6 * l, -2.4], [-11 * l, 0.4]], INK, 0.45); }
    blob([[1.4, -1.9], [-4.6 * l, -2.8], [-6.4 * l, -0.6, 1], [-3.6 * l, 2, 1], [1.4, 1.9]]); paint(cel(o ? [CREAM[1], CREAM[2], dark(CREAM[2], 0.3)] : CREAM, 0, -2.8, 0, 2), 1.15); disc(-2.2 * l, -0.4, 1.2); paint("#ffb020", 0.8); if (!OV) glow(-2.2 * l, -0.4, 3, "#ff8a1f", 0.7); }); } }
  const gA = st === "dash" ? [Math.PI / 2 - 0.1, 0.1] : st === "wall" ? [-Math.PI / 2 + 0.5, 0.5] : [0.32, -1.25];
  heroArm(sF[0], sF[1], q.armF[0], q.armF[1], C, false, false, p, t);
  const kF = heroLeg(hx + 1.4 * cs, hy, q.far, C, false, p);
  at(hx, hy, L, () => { // 잘록한 허리
    blob([[-2.7, -5.8], [3.1, -5.8], [2.2, -2.6], [2.5, 0.4], [-2.5, 0.4], [-2, -2.6]]); paint(cel(NAVY, 2.4, 0, -2.2, 0.6), 1.3); seam([[-1.6, -4], [0.6, -3.3], [2.3, -4]], INK, 0.45); seam([[-1.6, -2.3], [0.6, -1.7], [2, -2.3]], INK, 0.45); lineLight([[2.1, -4.4], [1.4, -3], [1.6, -1.6]], 0.55);
  });
  const kN = heroLeg(hx - 1.2 * cs, hy + 0.2, q.near, C, true, p);
  at(hx, hy, L, () => inGear("body", p, () => {
    blob([[-3.4, -1.4, 1], [0.6, -0.8], [3.4, -1.6, 1], [3.4, 0.8], [1.1, 3.6, 1], [-0.8, 1.6], [-3.4, 1.2]]); paint(cel(CREAM, 1.4, -1.6, -1.4, 3), 1.2); seam([[-3.2, -0.5], [0.6, 0.1], [3.2, -0.7]], GOLD[2], 0.6); seam([[1, 0.6], [1.1, 2.4]]);
    // 넓은 가슴 갑옷
    blob([[-4.8, -10, 1], [-1, -11.2], [3.8, -10.8, 1], [6.4, -8.4], [5.6, -5.8, 1], [3.4, -4.7], [1.8, -3.2, 1], [-1.4, -4.8], [-4.9, -6.2, 1]]); paint(cel(CREAM, 3.4, -11, -3, -3.6), 1.45);
    if (!OV) { ctx.fillStyle = NAVY[1]; poly([[-4.7, -8.6], [-2.6, -7.4], [-1.6, -5.2], [-4.6, -6.5]]); ctx.fill(); seam([[6, -7.2], [4.2, -6.4], [2.2, -3.9]]); lineLight([[-2, -9.6], [-0.4, -7.4], [0.6, -5.6]], 0.6); }
    glow(3, -7.9, 6.4 + Math.sin(t * 0.08) * 1.4 + (p.charge > 24 ? 4 : 0), "#ffc93c", 0.75); star(3, -7.9, 2.5, 1.15); paint(cel(GOLD, 3, -10.4, 3, -5.6), 0.95); star(3, -7.9, 1.1, 0.5); paint("#ffffff", 0);
  }));
  drawScarf(p, C, 0, 1.75, true);
  at(neck[0], neck[1], L * 0.6, () => { blob([[-5, 0.4], [-3, -2.4], [1.6, -2.8], [4.8, -1.2], [5, 1.2], [2.4, 3.4], [-1.4, 3.8], [-4.4, 2.6]]); paint(cel(C, 1.4, -2.8, -1, 3.4), 1.35); seam([[-4, 1.4], [-0.6, 2], [4, -0.4]], dark(C[2], 0.2), 0.6); seam([[-3.6, -0.4], [-0.4, 0.3], [3.4, -1.5]], C[2], 0.5); });
  const hd = q.head + L * 0.25; at(neck[0] + 0.5 + sn * 2.6, neck[1] - 5.1 + (1 - cs) * 1.6, hd, () => heroHeadV(C, q.face, t, p), 0.73);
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
  const own = CREW_BY[p.hero], w0 = !p.weapon || p.weapon === "buster";
  let C = p.awake > 0 ? AWAKE : own && own !== HERO && w0 ? own.C : heroCol(p.weapon || "buster");
  const t = p.t === undefined ? frame : p.t, ch = p.charge || 0;
  if (ch > 24 && (t >> (ch >= CH_BIG ? 1 : 2)) % 2) C = ch >= CH_BIG ? ["#ffffff", "#fff3bd", "#ffc93c"] : ["#ffffff", C[0], C[1]];
  const sq = p.squash || 0;
  if (scale <= 1.6 && rigReady()) { const o = OV; if (white) OV = "#ffffff"; rigOutlined(p, C, t, x, y, (p.face || 1) * scale * (1 + sq), scale * (1 - sq)); OV = o; return; }
  ctx.save(); ctx.translate(x, y); ctx.scale((p.face || 1) * scale * (1 + sq), scale * (1 - sq));
  const old = OV; if (white) OV = "#ffffff";
  heroBody(p, C, t); OV = old; ctx.restore();
}
