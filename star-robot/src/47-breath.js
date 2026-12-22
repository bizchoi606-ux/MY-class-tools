/* ============ 호흡: 사람마다 다른 특수 기술 ============
   별빛을 모으면 숨이 차올라요. 40을 넘으면 제1형, 가득 차면 오의가 나가요.
   이름은 이 표에서 고쳐요: name = 호흡 이름, f = [제1형, 오의] */
const BREATH = {
  dan:  { name: "지식의 호흡", f: ["구구단 연발 사격", "정답 정밀 조준"], C: ["#f0fbff", "#4fc0ff", "#1550b0"] },
  tan:  { name: "축구의 호흡", f: ["바나나 슛", "결승골 대폭발"], C: ["#fffbe0", "#ffc93c", "#b85a0c"] },
  kai:  { name: "태권의 호흡", f: ["댄스 돌려차기", "백연타 격파"], C: ["#fff6e0", "#ff8a2a", "#a8300c"] },
  jin:  { name: "별의 호흡", f: ["별똥별 베기", "은하수 일섬"], C: ["#f4ffff", "#5fb8ff", "#2438c8"] },
  yuri: { name: "마법의 호흡", f: ["픽셀 소용돌이", "별이 빛나는 밤"], C: ["#fff0a0", "#a888f4", "#2c3aa8"] },
  kang: { name: "강철의 호흡", f: ["무쇠 회오리", "태산 부수기"], C: ["#ffe8d8", "#ff5a3a", "#7a1414"] },
  haru: { name: "미소의 호흡", f: ["하트 소나기", "앙코르 무대"], C: ["#fff0f6", "#ff8ab0", "#c02a62"] },
};
if (CAST && CAST.breath) for (const k in CAST.breath) Object.assign(BREATH[k], CAST.breath[k]);
const BR1 = 40, BRK = "br"; let brMsg = null;
const brName = (id, f) => `${BREATH[id].name} ${f > 1 ? "오의" : "제1형"}`;
function useBreath() {
  const p = player, full = p.star >= 100; if (p.br) return;
  if (p.star < BR1 || (p.h === 13 && !canStand(p))) { sfx.buzz(); say(p.star < BR1 ? "아직 숨이 모자라요. 공격해서 별빛을 모아요!" : "여기서는 자리가 좁아요", "#ffb8a0"); return; }
  if (p.wall && !p.onGround) { p.face = -p.face; p.wall = 0; }
  setH(p, 21); p.star = full ? 0 : p.star - BR1; p.br = { id: HERO.id, f: full ? 2 : 1, t: 0, d: p.face, x0: p.x + p.w / 2, vx: 0 }; p.charge = 0; p.dash = 0; p.met = 0; p.dashJump = false; p.inv = Math.max(p.inv, full ? 130 : 70); p.shootAnim = 0;
  brMsg = { id: HERO.id, f: p.br.f, t: full ? 120 : 84, max: full ? 120 : 84 }; sfx.charge(); sfx.full(); shockRing(p.x + 6, p.y + 10, BREATH[HERO.id].C[1], full ? 90 : 44); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; parts.push({ x: p.x + 6 + Math.cos(a) * 44, y: p.y + 10 + Math.sin(a) * 44, vx: -Math.cos(a) * 2.6, vy: -Math.sin(a) * 2.6, life: 16, max: 16, color: BREATH[HERO.id].C[1], size: 2.2, keep: true }); }
  if (full) { cut = { t: 66, max: 66, kind: "breath" }; flash = 0.5; }
}
/* 호흡 공격 하나. v = 모양, bd = 보스에게 주는 힘 */
const bz = o => pb(Object.assign({ kind: BRK, wk: "buster", pierce: true, ghost: true, cut: true, dmg: 3, bd: 1.4, life: 60, C: BREATH[HERO.id].C }, o));
const foeNear = p => { let m = null; for (const o of [boss, ...enemies]) if (o && !o.dead && !o.gone) { const g = o.x + o.w / 2 - p.x - 6; if (o.x + o.w > cam.x && o.x < cam.x + SW && Math.abs(o.y + o.h - p.y - p.h) < 70 && (m === null || Math.abs(g) < Math.abs(m))) m = g; } return m; }; // 가장 가까운 상대까지의 거리
const brAll = bd => bz({ v: "none", x: cam.x, y: 0, w: SW, h: SH, life: 2, dmg: 4, bd }); // 화면 전체를 한 번
const FL = 12 * TILE;
const BRT = { // 시간표: t번째 순간에 무슨 일이 일어나는지. 돌려주는 수 = 전체 길이
  dan1(p, t, d, B) { B.vy = 0; p.shootAnim = 10; if (t >= 6 && t <= 38 && t % 4 === 2) { const n = (t - 6) >> 2, a = (n - 3.5) * 0.24; bz({ v: "num", s: ["2×9", "3×8", "4×7", "5×6", "6×7", "7×8", "8×8", "9×9"][n], x: p.x + 1 + d * 12, y: p.y + 2, w: 12, h: 12, vx: d * Math.cos(a) * 3.6, vy: Math.sin(a) * 4, pierce: false, dmg: 2, bd: 1.2, life: 110 }); sfx.bubble(); } return 44; },
  dan2(p, t, d, B) { B.vy = 0; p.shootAnim = 10; if (t >= 20 && t < 90 && t % 13 === 7) { brAll(2); sfx.star(); shake = 5; } return 96; },
  tan1(p, t, d) { if (t === 4) p.shootAnim = 14; if (t === 8) { sfx.kick(); sfx.big(); shake = 4; bz({ v: "banana", x: p.x - 4 + d * 14, y: p.y + 2, y0: p.y + 13, w: 22, h: 22, vx: d * 5, d, dmg: 3, bd: 1.6, life: 100 }); } return 26; },
  tan2(p, t, d, B) { B.vy = t < 18 ? -2.6 : t < 40 ? 0 : undefined; if (t === 26) p.shootAnim = 14; if (t === 30) { sfx.mega(); shake = 12; flash = 0.4; bz({ v: "goal", x: p.x - 16 + d * 26, y: p.y - 20, w: 46, h: 46, vx: d * 3, vy: 0.4, d, dmg: 6, bd: 2.6, life: 130 }); } return 60; },
  kai1(p, t, d, B) { B.vx = d * (t < 30 ? 3.5 : 1); B.vy = 0; p.face = (t >> 2) % 2 ? -d : d; p.combo = 3; p.shootAnim = 9; if (t === 1) bz({ v: "whirl", x: p.x, y: p.y, w: 60, h: 44, dmg: 3, bd: 1.3, life: 36 }); if (t % 8 === 1) sfx.slash(); if (t % 3 === 0) ghosts.push(ghostOf(p)); if (t === 35) p.face = d; return 36; },
  kai2(p, t, d, B) { const g = foeNear(p); if (g !== null && t < 74) { d = B.d = g < 0 ? -1 : 1; p.face = d; } B.vx = t < 74 ? g === null ? d * 1.4 : clamp(Math.abs(g) - 26, -1, 6.5) * d : 0; if (t < 66 && t % 5 === 0) { p.combo = p.combo === 2 ? 3 : 2; p.shootAnim = 11; p.br.k = (p.br.k || 0) + 1; bz({ v: "kickhit", x: p.x + 6 + d * 34 - 30, y: p.y - 14, w: 60, h: 44, ox: rnd(-16, 16), oy: rnd(-26, 4), dmg: 2, bd: 0.9, life: 9, vx: d * 0.01 }); sfx.punch(); shake = 4; } if (t === 74) { p.combo = 3; p.shootAnim = 18; sfx.mega(); shake = 14; flash = 0.5; bz({ v: "foot", x: p.x - 18 + d * 34, y: p.y - 24, w: 48, h: 50, vx: d * 5.4, dmg: 8, bd: 4, life: 70 }); } if (t > 74) p.combo = 3; return 92; },
  jin1(p, t, d, B) { B.vx = t > 5 && t < 20 ? d * 7 : 0; B.vy = 0; p.combo = 0; p.shootAnim = t < 6 ? 14 : 8; if (t === 6) { sfx.dash(); sfx.slash(); bz({ v: "dashcut", x: p.x, y: p.y - 4, w: 30, h: 30, x0: p.x + 6, dmg: 3, bd: 2, life: 36 }); } if (t > 5 && t < 20) ghosts.push(ghostOf(p)); if (t === 24 || t === 30 || t === 36) { sfx.slash(); shake = 5; const n = (t - 24) / 6; bz({ v: "cutline", x: Math.min(B.x0, p.x), y: p.y - 24, w: Math.max(60, Math.abs(p.x - B.x0)), h: 60, a: [-0.5, 0.45, -0.1][n], dmg: 3, bd: 1.6, life: 13 }); } return 42; },
  jin2(p, t, d, B) { B.vy = 0; p.combo = 0; p.shootAnim = t < 32 ? 14 : 8; if (t === 32) { flash = 0.8; sfx.mega(); shake = 10; } if (t >= 38 && t <= 82 && (t - 38) % 11 === 0) { brAll(2.4); sfx.slash(); shake = 7; } return 96; },
  yuri1(p, t, d) { if (t === 3) p.shootAnim = 14; if (t === 8) { sfx.leaf(); sfx.wind(); bz({ v: "paint", x: p.x - 8 + d * 18, y: p.y - 10, w: 30, h: 34, vx: d * 2.5, d, dmg: 3, bd: 1.3, life: 96 }); } return 26; },
  yuri2(p, t, d, B) { B.vy = 0; p.shootAnim = 9; if (t >= 26 && t < 100 && t % 12 === 2) { brAll(1.9); sfx.star(); shake = 3; } return 106; },
  kang1(p, t, d, B) { B.vx = d * 1.5; p.shootAnim = 9; if (t === 1) bz({ v: "spin", x: p.x, y: p.y, w: 104, h: 62, d, dmg: 3, bd: 1.6, life: 54 }); if (t % 9 === 1) { sfx.wind(); } return 54; },
  kang2(p, t, d, B) { B.vy = t < 14 ? -4.4 : t < 44 ? 0 : undefined; p.shootAnim = 9; if (t === 20) bz({ v: "mega", x: clamp(p.x + 6 + d * 78, cam.x + 40, cam.x + SW - 40) - 34, y: -76, w: 68, h: 68, dmg: 0.01, bd: 0.01, life: 74 }); return 74; },
  haru1(p, t, d) { if (t === 3) p.shootAnim = 14; if (t === 6) { sfx.bow(); for (let i = 0; i < 11; i++) bz({ v: "hrain", x: p.x + 6 + d * (6 + i * 17) + rnd(-5, 5), y: -14, w: 13, h: 15, wait: 14 + i * 4, vy: 5.4, dmg: 3, bd: 1.3, life: 130 }); } return 26; },
  haru2(p, t, d, B) { B.vy = t < 16 ? -0.9 : 0; p.shootAnim = 9; if (t % 9 === 0 && t < 82) { p.hp = Math.min(maxHp(), p.hp + 1); parts.push({ x: p.x + rnd(-8, 20), y: p.y + 16, vx: 0, vy: -1, life: 26, max: 26, color: "#8affb0", size: 2, keep: true }); } if (t > 18 && t < 84 && t % 6 === 0) { sfx.bow(); for (const s of [-1, 1]) bz({ v: "heart", x: p.x + s * 24, y: p.y - 14 + rnd(-10, 10), w: 13, h: 13, vx: d * 3 + s, vy: rnd(-2.6, 0.4), pierce: false, dmg: 3, bd: 1.2, life: 120 }); } return 94; },
};
function tickBreath(p) { if (brMsg && --brMsg.t <= 0) brMsg = null; const B = p.br; if (!B) return; B.t++; B.vx = 0; B.vy = undefined; const n = BRT[B.id + B.f](p, B.t, B.d, B); if (B.t >= n || state !== "play") { p.br = null; p.face = B.d; if (B.f > 1) { p.awake = AWAKE_T; say("각성! 힘이 두 배!", "#ffd34d"); } } }
function brMove(p) { if (p.br) { if (!p.cart && !p.float) p.vx = p.br.vx; if (p.br.vy !== undefined) p.vy = p.br.vy; } }
/* 날아가는 길 */
function moveBreath(b) {
  const p = player, px = p.x + p.w / 2, py = p.y + p.h - 12, cx = b.x + b.w / 2, cy = b.y + b.h / 2, again = n => { if (b.t % n === 0) b.hits = new Set(); };
  (b.tr = b.tr || []).push([cx, cy]); if (b.tr.length > 16) b.tr.shift();
  switch (b.v) {
    case "num": case "heart": if (b.t > 8) steerWisp(b); break;
    case "banana": b.vx -= b.d * 0.085; b.x += b.vx; b.y = b.y0 - 11 - Math.sin(b.t * 0.13) * 30; again(14); return;
    case "goal": b.vy += 0.2; if (b.y + b.h > FL && b.vy > 0) { b.y = FL - b.h; b.vy = -3.7; b.hits = new Set(); boom(cx, FL - 6, 2.4); sfx.boom(); shake = 14; hitStop(3); bz({ v: "none", x: cx - 60, y: FL - 80, w: 120, h: 80, life: 2, dmg: 4, bd: 2.6 }); if (!b.said) { b.said = 1; say("골~!!", "#ffd34d"); } } again(14); break;
    case "whirl": b.x = px - b.w / 2; b.y = py - b.h / 2 - 4; again(7); return;
    case "dashcut": b.x = Math.min(b.x0, px) - 6; b.w = Math.abs(px - b.x0) + 14; b.x1 = px; return;
    case "paint": again(9); if (b.t < 60) { b.w += 0.45; b.h += 0.4; b.x -= 0.22; b.y -= 0.34; } break;
    case "spin": b.x = px - b.w / 2; b.y = py - b.h / 2 - 2; again(9); return;
    case "mega": if (b.t < 22) { b.y = lerp(-76, 20, ease(b.t / 22)); } else if (!b.hit) { b.vy += 1.1; b.y += b.vy; if (b.y + b.h >= FL) { b.y = FL - b.h; b.hit = 1; sfx.mega(); shake = 24; flash = 0.5; hitStop(8); boom(cx, FL - 8, 3); brAll(5); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) bz({ v: "rockp", x: cx + s * (24 + i * 24) - 11, y: FL - 54, w: 22, h: 54, wait: i * 4, s, dmg: 4, bd: 2, life: 46 + i * 4 }); } } return;
    case "rockp": if (b.wait > 0) { b.wait--; b.hits.clear(); b.hits.add(boss); if (!b.wait) { b.hits = new Set(); sfx.stomp(); burst(cx, FL - 4, "#c09070", 6, 2.4, { chunk: true }); } } return;
    case "hrain": if (b.wait > 0) { b.wait--; b.y = -14; return; } if (cy > FL - 4) { b.dead = true; puff(cx, FL - 4, "#ffb0cc"); return; } break;
  }
  b.x += b.vx; b.y += b.vy;
}
/* ---- 붓으로 그은 듯한 획 ---- */
function brushStroke(P, w, C, sd, head) { // P: 점들, head: true면 앞쪽이 굵어요
  const n = P.length; if (n < 3) return; const L = [], N = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); L.push(w * (head ? Math.pow(i / (n - 1), 0.7) * (i > n - 2 ? 0.55 : 1) : Math.sin(Math.PI * clamp(i / (n - 1), 0.04, 0.96)))); }
  const side = (s, k, o) => P.map((p, i) => [p[0] + N[i][0] * (L[i] * s * k + (o || 0)), p[1] + N[i][1] * (L[i] * s * k + (o || 0))]), band = (a, b, c) => { poly([...a, ...b.reverse()]); ctx.fillStyle = c; ctx.fill(); }, R = mulberry(sd || 7);
  band(side(1, 0.5, 1), side(-1, 0.5, -1), "#120c34"); band(side(1, 0.5), side(-1, 0.5), C[2]); band(side(1, 0.36), side(-1, 0.44), C[1]); ctx.lineCap = "round";
  const m = Math.max(3, Math.min(9, Math.round(w / 6))); for (let k = 0; k < m; k++) { // 붓털이 지나간 가는 결
    const o = -0.36 + (k + R() * 0.6) / m * 0.74, a = Math.floor(R() * n * 0.45), z = Math.min(n - 1, a + 3 + Math.floor(R() * n * 0.7)), h = Math.min(1.7, w * 0.05 + 0.3) * (0.5 + R() * 0.7), q = i => { const f = clamp((i - a) / (z - a || 1), 0, 1); return Math.sin(Math.PI * f) * h / 2; }, S = s => { const O = []; for (let i = a; i <= z; i++) O.push([P[i][0] + N[i][0] * (L[i] * o + s * q(i)), P[i][1] + N[i][1] * (L[i] * o + s * q(i))]); return O; };
    if (z - a < 2) continue; band(S(1), S(-1), k % 3 ? C[0] : k % 2 ? C[2] : C[3] || "#ffffff");
  }
  for (let i = 1; i < n - 1; i += 2) { const s = R() < 0.5 ? 1 : -1, r = Math.min(1.9, L[i] * 0.07 + 0.4) * (0.5 + R() * 0.8), e = L[i] * 0.5 + 1 + R() * 5; disc(P[i][0] + N[i][0] * s * e, P[i][1] + N[i][1] * s * e, r); ctx.fillStyle = R() < 0.5 ? C[0] : C[1]; ctx.fill(); }
}
const arcPts = (x, y, rx, ry, a0, a1, n) => { const P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } return P; };
const spiral = (x, y, r, rot, turn, n) => { const P = []; for (let i = 0; i <= n; i++) { const k = i / n, a = rot + k * turn; P.push([x + Math.cos(a) * r * (1 - k * 0.86), y + Math.sin(a) * r * (1 - k * 0.86)]); } return P; };
function word(s, x, y, size, c, ink, rot, sc) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sc || 1, sc || 1); ctx.font = `${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = size * 0.26; ctx.strokeStyle = ink; ctx.strokeText(s, 0, 0); ctx.fillStyle = c; ctx.fillText(s, 0, 0); ctx.restore(); }
function chain(x0, y0, x1, y1, sag) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 4)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * (sag || 0); at(x, y, Math.atan2(y1 - y0, x1 - x0), () => { disc(0, 0, 2.6, i % 2 ? 1 : 1.7); ctx.strokeStyle = "#1a1630"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = i % 2 ? "#a8acc4" : "#dfe2f0"; ctx.lineWidth = 0.9; ctx.stroke(); }); } }
function drawBreathShot(b, x, y, t) {
  const C = b.C, d = b.vx < 0 ? -1 : 1, X = q => q - cam.x, tr = () => (b.tr || []).map(q => [X(q[0]), q[1]]);
  switch (b.v) {
    case "num": glow(x, y, 17, C[1], 0.9); brushStroke(tr().slice(-10), 9, C, 3, true); word(b.s, x, y, 11, "#ffffff", C[2]); break;
    case "heart": glow(x, y, 16, C[1], 0.9); brushStroke(tr().slice(-9), 7, C, 5, true); heartAt(x, y, 7, C[1]); disc(x - 2.4, y - 2.6, 1.3); ctx.fillStyle = "#ffffff"; ctx.fill(); break;
    case "hrain": if (b.wait > 0) break; glow(x, y, 15, C[1], 0.8); brushStroke([[x, y - 40], [x, y - 26], [x, y - 12], [x, y]], 8, C, 5, true); heartAt(x, y + 2, 7.4, C[1]); break;
    case "banana": brushStroke(tr(), 24, C, 9, true); glow(x, y, 26, C[1], 0.8); at(x, y, t * 0.4 * b.d, () => soccerBall(11)); break;
    case "goal": { glow(x, y, 70, "#ff9a2a", 0.95); brushStroke(tr(), 60, C, t >> 2, true); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.1; at(x + Math.cos(a) * 24, y + Math.sin(a) * 24, a + Math.PI / 2, () => { blob([[-5, 2], [0, -11 - (i * 7 + t) % 6, 1], [5, 2]]); ctx.fillStyle = i % 2 ? "#ffc93c" : "#ff6a1f"; ctx.fill(); }); } at(x, y, t * 0.3 * b.d, () => soccerBall(24)); break; }
    case "whirl": { const a = t * 0.75, k = Math.min(1, b.t / 6) * Math.min(1, b.life / 6); ctx.save(); ctx.globalAlpha *= k; glow(x, y, 44, C[1], 0.7); for (const [r, o, w, ry] of [[36, 0, 15, 0.42], [30, 2.6, 12, 0.5], [24, 4.6, 9, 0.6]]) brushStroke(arcPts(x, y + 4 - (36 - r) * 0.7, r, r * ry, a + o, a + o + 3.3, 14), w, C, r, true); for (let i = 0; i < 4; i++) { const q = i * 1.6 - t * 0.16, u = x + Math.cos(q) * 38, z = y - 16 + Math.sin(q) * 10 + Math.sin(t * 0.3 + i) * 4; note(u, z, ["#ffffff", "#ffd34d", "#ff8ad8", "#8ff4ff"][i]); } ctx.restore(); break; }
    case "kickhit": { const k = b.t / 9, cx = x + b.ox, cy = y + b.oy; ctx.globalAlpha = 1 - k * 0.6; brushStroke([[cx - d * 34, cy + 9], [cx - d * 18, cy + 5], [cx, cy + 1], [cx + d * 16, cy]], 15, C, b.ox | 0, true); glow(cx + d * 14, cy, 24, C[1], 1 - k); star(cx + d * 16, cy, 9 + k * 9, 4, 8, b.ox); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.globalAlpha = 1; break; }
    case "foot": { glow(x, y, 60, C[1], 0.95); brushStroke(tr(), 52, C, t >> 2, true); brushStroke(arcPts(x - d * 14, y, 40, 40, d > 0 ? -1.4 : Math.PI + 1.4, d > 0 ? 1.4 : Math.PI - 1.4, 14), 20, C, 4); ico("h_kai_wpn", x, y, 36, d, d * -0.9); break; }
    case "dashcut": { const k = Math.min(1, b.life / 14), a = X(b.x0), z = X(b.x1 || b.x0), P = []; for (let i = 0; i <= 12; i++) P.push([lerp(a, z, i / 12), y + Math.sin(i * 0.8) * 2]); ctx.globalAlpha = k; brushStroke(P, 26 * k + 3, C, 11, true); for (let i = 0; i < 6; i++) { const q = P[i * 2]; star(q[0], q[1] - 12 + ((i * 37) % 24), 4 * k + 1, 1.7, 5, t * 0.1 + i); ctx.fillStyle = i % 2 ? "#fff3a0" : "#ffffff"; ctx.fill(); } ctx.globalAlpha = 1; break; }
    case "cutline": cutLine(x, y, b.a, 150, 1 - b.life / 13, C); break;
    case "paint": { const r = b.w * 0.72, a = t * 0.3 * b.d; glow(x, y, r * 1.5, C[1], 0.5); [["#fff6c0", "#ffd23a", "#d07a14"], ["#d8f4ff", "#4fa0f0", "#1c3f9a"], ["#ffe0f0", "#a888f4", "#4a2f9a"]].forEach((c, i) => brushStroke(spiral(x, y, r, a + i * TAU / 3, 4.2 * b.d, 16), r * 0.36, c, i + 3)); for (let i = 0; i < 14; i++) { const q = i * 2.4 + t * 0.14 * b.d, u = r * (0.5 + (i * 37 % 60) / 80), s = 1.8 + i % 3; ctx.fillStyle = ["#ffffff", "#ff5ab0", "#5affc0", "#ffd23a"][i % 4]; ctx.fillRect(Math.round(x + Math.cos(q) * u - s), Math.round(y + Math.sin(q) * u - s), s * 2, s * 2); } break; }
    case "spin": { const a = t * 0.42 * b.d, bx = x + Math.cos(a) * 46, by = y + Math.sin(a) * 20; glow(x, y, 56, C[1], 0.5); brushStroke(arcPts(x, y, 46, 20, a - 3.4 * b.d, a, 16), 24, C, 8, true); brushStroke(arcPts(x, y - 3, 34, 14, a - 2.2 * b.d, a + 0.8 * b.d, 12), 10, C, 5, true); chain(x, y - 3, bx, by); ico("i_ball", bx, by, 24, 1, a * 2); break; }
    case "mega": { if (b.hit && b.life < 10) ctx.globalAlpha = b.life / 10; glow(x, y, 80, C[1], 0.8); if (!b.hit) { brushStroke([[x, y - 110], [x - 3, y - 70], [x + 2, y - 34], [x, y]], 62, C, t >> 2, true); disc(x, FL - 2, 30 * Math.min(1, b.t / 20), 4); ctx.fillStyle = "rgba(10,4,24,0.55)"; ctx.fill(); } ico("i_ball", x, y, 74, 1, 0.3); ctx.globalAlpha = 1; break; }
    case "rockp": { if (b.wait > 0) break; const k = Math.min(1, (b.life) / 10) * Math.min(1, b.t / 14), H = 56 * k; poly([[x - 11, FL], [x - 7 + b.s * 5, FL - H * 0.7], [x + b.s * 9, FL - H], [x + 7 + b.s * 5, FL - H * 0.6], [x + 11, FL]]); paint(cel(["#ffd8b0", "#b8703f", "#5a2c20"], x, FL - H, x, FL), 1.4); break; }
  }
}
const note = (x, y, c) => { ctx.strokeStyle = "#2a1450"; ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x + 2.4, y); ctx.lineTo(x + 2.4, y - 9); ctx.lineTo(x + 6.4, y - 6.6); ctx.stroke(); disc(x, y, 2.8, 2.2); ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.4; } };
function cutLine(x, y, a, len, k, C) { // 번쩍 지나가는 베기 한 줄
  const e = ease(Math.min(1, k * 2.2)), w = 15 * (1 - k); if (w <= 0) return; at(x, y, a, () => { const l = len / 2; glow(lerp(-l, l, e), 0, 26, C[1], 1 - k); poly([[-l, 0], [0, -w * 0.5], [lerp(-l, l, e), 0], [0, w * 0.5]]); ctx.fillStyle = C[1]; ctx.fill(); poly([[-l * 0.9, 0], [0, -w * 0.2], [lerp(-l, l, e), 0], [0, w * 0.2]]); ctx.fillStyle = "#ffffff"; ctx.fill(); });
}
/* ---- 오의: 화면 전체 그림. 뒤(배경 위)와 앞(모두의 위) ---- */
function breathBack() {
  const p = player, B = p && p.br; if (!B || B.f < 2) return; const n = 96, k = Math.min(1, B.t / 10, Math.max(0, (n - B.t) / 12)), x = p.x + 6 - cam.x, y = p.y + 6, t = frame, C = BREATH[B.id].C;
  ctx.fillStyle = rgba(dark(C[2], 0.7), 0.72 * k); ctx.fillRect(0, 0, SW, SH); ctx.save(); ctx.globalAlpha = k;
  if (B.id === "jin") { const P = []; for (let i = 0; i <= 18; i++) P.push([-20 + i * 17, 150 - i * 7 + Math.sin(i * 0.6 + t * 0.03) * 12]); brushStroke(P, 74 * Math.min(1, B.t / 26), ["#e8f4ff", "#4a5ae0", "#1c1c78"], 3); for (let i = 0; i < 60; i++) { const R = mulberry(i * 91 + 5), q = R(), sx = q * SW, sy = 144 - q * 118 + (R() - 0.5) * 80; ctx.globalAlpha = k * (0.5 + 0.5 * Math.sin(t * 0.15 + i)); star(sx, sy, i % 7 ? 1.6 : 4, i % 7 ? 0.7 : 1.4, i % 7 ? 4 : 5, i); ctx.fillStyle = i % 3 ? "#ffffff" : "#ffe48a"; ctx.fill(); } }
  if (B.id === "yuri") { [[52, 58, 40], [132, 40, 30], [206, 72, 44], [98, 124, 30], [176, 136, 34], [28, 150, 26]].forEach(([sx, sy, r], i) => { const e = ease(clamp((B.t - i * 4) / 18, 0, 1)), a = t * (0.05 + i * 0.006) * (i % 2 ? -1 : 1); glow(sx, sy, r * 1.6 * e, "#ffd23a", 0.6); [["#d8f4ff", "#3f7ae8", "#16307a"], ["#fff6c0", "#ffd23a", "#c87a10"], ["#e0f8ff", "#58b8f0", "#1c4a9a"]].forEach((c, j) => brushStroke(spiral(sx, sy, r * e, a + j * TAU / 3, 4.4, 18), r * 0.3 * e, c, i * 3 + j)); disc(sx, sy, r * 0.2 * e); ctx.fillStyle = "#fff6c0"; ctx.fill(); }); }
  if (B.id === "dan") { const r = 118 * ease(Math.min(1, B.t / 24)); for (const [q, w, c] of [[1, 7, "#ff4a5a"], [0.94, 2, "#ffffff"], [0.62, 1.6, C[1]], [0.4, 1.2, C[0]]]) { disc(x, y, r * q); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(x + u * r * 0.2, y + w * r * 0.2); ctx.lineTo(x + u * r * 1.14, y + w * r * 1.14); ctx.strokeStyle = "#ff4a5a"; ctx.lineWidth = 3; ctx.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.02; word("0123456789+=".charAt(i), x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, 17, "#ffffff", C[2], a + Math.PI / 2); const b = i / 12 * TAU - t * 0.035; word("÷×−+".charAt(i % 4), x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5, 12, C[0], C[2], b); } }
  if (B.id === "haru") { // 아이돌 무대: 조명과 응원봉
    for (let i = 0; i < 5; i++) { const X = 20 + i * 54, a = Math.sin(t * 0.05 + i * 1.7) * 0.4; poly([[X - 3, -4], [X + 3, -4], [X + 26 + a * 170, FL], [X - 26 + a * 170, FL]]); ctx.fillStyle = rgba(["#ff8ab0", "#8ff4ff", "#ffe48a"][i % 3], 0.24); ctx.fill(); }
    for (let i = 0; i < 22; i++) { const X = 6 + i * 12, a = Math.sin(t * 0.13 + (i % 2) * 0.6) * 0.45, c = ["#ff8ab0", "#8ff4ff", "#ffe48a"][i % 3]; at(X, SH - 2 + (i % 2) * 5, a, () => { ctx.fillStyle = "#ffffff"; ctx.fillRect(-1, -20, 2, 14); glow(0, -25, 15, c, 0.9); heartAt(0, -25, 4.6, c); }); } const e = ease(Math.min(1, B.t / 20)), fl = Math.sin(t * 0.12) * 0.12; glow(x, y, 100 * e, "#ffb0cc", 0.9); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.27 + fl, l = (74 - i * 6) * e, P = []; for (let j = 0; j <= 8; j++) { const q = j / 8; P.push([x + s * (6 + Math.cos(a) * l * q), y + 2 + Math.sin(a) * l * q + q * q * 9]); } brushStroke(P, 15 * e, ["#ffffff", "#ffe0ec", "#ff9ac0"], i); } disc(x, y - 27, 11, 3); ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 2; ctx.stroke(); }
  if (["tan", "kai", "kang"].includes(B.id)) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + (i * 7 % 5) * 0.06, r0 = 60 + (i * 37 + t * 5) % 40; poly([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a - 0.03) * 300, y + Math.sin(a - 0.03) * 300], [x + Math.cos(a + 0.03) * 300, y + Math.sin(a + 0.03) * 300]]); ctx.fillStyle = rgba(i % 3 ? C[1] : C[0], 0.35); ctx.fill(); }
  ctx.restore();
}
function breathFront() {
  const p = player, B = p && p.br; if (!B || B.f < 2) return; const x = p.x + 6 - cam.x, y = p.y + 4;
  if (B.id === "jin" && B.t > 30) { const C = BREATH.jin.C; for (let i = 0; i < 9; i++) { const k = (B.t - 34 - i * 5) / 14; if (k > 0 && k < 1) cutLine(128 + ((i * 53) % 90) - 45, 100 + ((i * 41) % 70) - 35, [-0.5, 0.6, -0.15, 1.1, -0.9, 0.25, -1.3, 0.05, -0.6][i], 330, k, C); } }
  if (B.id === "kai" && B.k) word(`${B.k * 8 > 99 ? 100 : B.k * 8}연타!`, clamp(x + B.d * 66, 40, SW - 40), 58, 17 + (B.t % 5 < 2 ? 3 : 0), "#fff3bd", "#a8300c", -0.08);
}
/* 붓글씨처럼 지나가는 기술 이름 */
function drawBreathMsg() {
  const m = brMsg; if (!m || cut) return; const a = m.max - m.t, k = ease(clamp(a / 10, 0, 1)), o = clamp(m.t / 14, 0, 1), C = BREATH[m.id].C, y = 60, P = []; for (let i = 0; i <= 12; i++) P.push([lerp(-10, 176 * k, i / 12), y + 6 - i * 0.7]);
  ctx.globalAlpha = o * 0.92; brushStroke(P, 40, [mix(C[2], C[1], 0.45), C[2], dark(C[2], 0.5), C[1]], 21); ctx.globalAlpha = 1; if (a > 5) { T(brName(m.id, m.f), 9, y - 14, { size: 10, color: C[0], alpha: o }); T(BREATH[m.id].f[m.f - 1] + "!", 9, y - 2, { size: 16, color: "#ffffff", ink: dark(C[2], 0.4), alpha: o, max: 158 }); }
}
