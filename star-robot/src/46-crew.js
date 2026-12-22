/* ============ 식세븐즈: 일곱 명의 이름, 무기, 특기 ============
   이름과 설명은 이 표만 고치면 게임 전체에서 바뀌어요.
   hue = 몸 색(무기나 옷을 바꿀 때 이 색 부분이 물들어요), hx = 전신 그림에서 머리의 가로 위치 */
const CREW = [
  { id: "kai", wsh: "발차기", name: "카이", role: "태권도", wname: "태권 주먹", wdesc: "지르고, 지르고, 차기", atk: "주먹 두 번, 앞차기, 돌려차기!", trait: "기합을 남들보다 빨리 모아요", col: "#ff8a2a", dk: "#c4460c", hue: 28, gain: 1.15, hx: 0.63, fast: 1, run: 1.06, st: [5, 5, 1, 3] },
  { id: "jin", wsh: "세이버", name: "진", role: "세이버", wname: "푸른 세이버", wdesc: "세 번 이어 베기", atk: "세 번 이어 베고, 모으면 검기", trait: "달리기가 가장 빨라요", col: "#4a7cff", dk: "#1c2f9a", hue: 228, gain: 1.75, hx: 0.514, run: 1.14, st: [5, 5, 2, 3] },
  { id: "haru", wsh: "화살", name: "하루", role: "활", wname: "빛의 활", wdesc: "적을 뚫는 화살", atk: "적을 뚫는 화살, 위를 누르면 하늘로", trait: "공중에서 한 번 더 뛰어요", col: "#ff7a8a", dk: "#b83450", hue: 355, gain: 0.95, hx: 0.469, jump: 1, st: [3, 4, 5, 2] },
  { id: "tan", wsh: "슛", name: "탄", role: "축구", wname: "무쇠 다리 슛", wdesc: "뻥! 통통 튀다가 펑", atk: "발로 뻥! 통통 튀어 가서 펑", trait: "체력왕! 끝까지 지치지 않아요", col: "#ffc72e", dk: "#a8640c", hue: 46, gain: 1.05, hx: 0.41, hp: 8, st: [5, 3, 4, 5] },
  { id: "dan", wsh: "소총", name: "단", role: "소총", wname: "별빛 소총", wdesc: "세 발씩 드르륵", atk: "세 발씩 쏘고, 모으면 저격 한 방", trait: "보스 기술을 아껴 써요", col: "#8a9a3a", dk: "#4a5420", hue: 82, gain: 1.2, hx: 0.466, save: 0.6, st: [3, 3, 5, 3] },
  { id: "kang", wsh: "철퇴", name: "강", role: "철퇴", wname: "무쇠 철퇴", wdesc: "가까우면 주먹, 멀면 철퇴", atk: "멀면 철퇴, 가까우면 주먹 연타", trait: "맞아도 덜 아파요", col: "#ff4632", dk: "#8a1010", hue: 3, gain: 1.15, hx: 0.44, guard: 0.7, st: [5, 3, 3, 5] },
  { id: "yuri", wsh: "마법", name: "유리", role: "마법사", wname: "수정 지팡이", wdesc: "적을 따라가는 빛", atk: "적을 스스로 따라가는 마법 빛", trait: "점프를 꾹 누르면 둥실 날아요", col: "#3fb4f4", dk: "#1560a8", hue: 202, gain: 1, hx: 0.474, glide: 1, st: [3, 3, 4, 2] },
];
if (CAST) { for (const h of CREW) Object.assign(h, CAST.crew[h.id]); CREW.sort((a, b) => CAST.order.indexOf(a.id) - CAST.order.indexOf(b.id)); Object.assign(FINAL, CAST.final); }
const CREW_BY = {}; for (const h of CREW) { h.C = [lite(h.col, 0.45), h.col, h.dk]; CREW_BY[h.id] = h; }
let HERO = CREW[0];
/* 보스를 이기면 그 보스의 힘이 내 무기에 실려요: 번개 버스터, 번개 세이버, 번개 화살… */
const ELN = { fire: "불꽃", ice: "얼음", bolt: "번개", wind: "바람", water: "물결", leaf: "나뭇잎", rock: "바위", shadow: "그림자" };
const wpnName = w => ELN[w] ? ELN[w] + " " + HERO.wsh : HERO.wname;
function setHero(id) { HERO = CREW_BY[id] || CREW[0]; save.hero = HERO.id; wearSkin(mySkin()); writeSave(); }
/* 전신 그림, 그리고 얼굴 가까이 (얼굴 가운데가 x에 오고, 머리 끝이 yb - h) */
const heroArt = (x, y, h, id) => drawArt("p_" + (id || HERO.id), x, y, h);
function drawFace(x, yb, h, id, white) {
  const H = CREW_BY[id] || HERO, im = ART["p_" + H.id]; if (!im) return false; const th = h * 2.3, w = im.width / im.height * th;
  ctx.save(); ctx.imageSmoothingQuality = "high"; if (white) ctx.filter = "brightness(3)"; ctx.drawImage(im, x - H.hx * w, yb - h, w, th); ctx.restore(); return true;
}

/* ============ 공격: 짧게 누르기 ============ */
const shotN = k => { let n = 0; for (const b of pBullets) if (b.kind === k) n++; return n; };
function attack(q, lv) { // lv 0: 톡, 1: 조금 모음, 2: 끝까지 모음
  const p = player, w = p.weapon, own = () => lv ? heroCharged(q, lv > 1) : heroShot(q); if (w === "buster") return own();
  if (!lv && p.atkCd > 0) { p.again = 6; return; } const n = pBullets.length, on = fireWeapon(lv), m = pBullets.length; own();
  if (on && p.burst) p.burst.el = w; if (on) for (let i = m; i < pBullets.length; i++) pBullets[i].el = w; pBullets.splice(n, 0, ...pBullets.splice(m)); p.shootAnim = Math.max(p.shootAnim, 12);
}
function heroShot(q) {
  const p = player, f = q.f, up = keys.up && !p.duck; if (p.atkCd > 0) { p.again = 6; return; } p.again = 0;
  const go = (cd, anim, s) => { p.atkCd = cd; p.shootAnim = anim; p.muzzle = 5; p.combo = p.comboT > 0 ? p.combo + 1 : 0; p.comboT = 30; sfx[s](); };
  switch (HERO.id) {
    case "kai": { const c = p.comboT > 0 ? (p.combo + 1) % 4 : 0; go(c > 1 ? 13 : 9, 14, c > 1 ? "slash" : "punch"); if (c < 2) pb({ kind: "jab", wk: "buster", x: q.x - 9 + f * 3, y: q.y - 8 + c * 2, w: 18, h: 16, vx: f * 4.4, dmg: 2, bd: 1.2, mid: true, pierce: true, cut: true, life: 8 }); else pb({ kind: "kick", wk: "buster", f, c, x: p.x, y: p.y, w: c === 3 ? 42 : 38, h: 36, vx: f * 0.01, dmg: c === 3 ? 4 : 3, bd: c === 3 ? 2 : 1.6, mid: true, pierce: true, ghost: true, cut: true, life: 11 }); if (p.onGround && Math.abs(p.vx) < 1) p.vx += f * 1.1; break; }
    case "jin": { go(12, 14, "slash"); const c = p.combo % 3; pb({ kind: "slash", wk: "buster", f, c, x: p.x, y: p.y, w: c === 2 ? 40 : 34, h: 38, vx: f * 0.01, dmg: c === 2 ? 3 : 2, bd: c === 2 ? 1.6 : 1.2, pierce: true, ghost: true, cut: true, life: 10 }); if (p.onGround && Math.abs(p.vx) < 1) p.vx += f * 0.9; break; }
    case "haru": if (shotN("arrow") > 3) return; go(9, 16, "bow"); pb({ kind: "arrow", wk: "buster", x: q.x - 8, y: q.y - 3, w: 16, h: 6, vx: f * (up ? 5.2 : 7.4), vy: up ? -5.2 : 0, dmg: 1, pierce: true, life: 60 }); break;
    case "tan": if (shotN("shell") > 2) return; go(18, 14, "kick"); pb({ kind: "shell", wk: "buster", x: p.x + 1 + f * 13, y: p.y + p.h - 14, w: 10, h: 10, vx: f * 4.3, vy: up ? -5 : -1.7, grav: 0.15, bn: 2, dmg: 2, bd: 1.5, life: 120, blast: 34 }); dust(p.x + 6 + f * 10, p.y + p.h, f); break;
    case "dan": if (shotN("pellet") > 6) return; go(17, 18, "shoot"); p.burst = { n: 2, t: 0, up }; danShot(q, up); break;
    case "kang": { if (shotN("flail")) return; const near = o => o && !o.dead && Math.abs(o.x + o.w / 2 - p.x - 6 - f * 14) < 15 + o.w / 2 && o.y < p.y + 24 && o.y + o.h > p.y - 6;
      if ((p.fist = !up && (near(boss) || enemies.some(near)))) { go(9, 12, "punch"); pb({ kind: "jab", wk: "buster", x: q.x - 9 + f * 3, y: q.y - 8 + (p.combo % 2) * 2, w: 20, h: 18, vx: f * 4.4, dmg: 2, bd: 1.4, mid: true, pierce: true, cut: true, life: 8 }); break; }
      go(24, 14, "wind"); pb({ kind: "flail", wk: "buster", f, a: up ? -0.95 : 0, R: 70, T: 24, sp: 0, s: 1, x: q.x - 9, y: q.y - 9, w: 19, h: 19, dmg: 4, bd: 2, mid: true, pierce: true, ghost: true, cut: true, vx: f * 0.01, life: 24 }); break; }
    case "yuri": if (shotN("orb") > 2) return; go(11, 16, "bubble"); pb({ kind: "orb", wk: "buster", x: q.x - 1, y: q.y - 7, w: 10, h: 10, vx: f * 3.6, vy: up ? -2 : -0.4, dmg: 1.5, bd: 1.2, life: 95 }); break;
  }
  if (AR.arm) extraShot(q); // 팔 파츠를 끼면 아머의 탄이 하나 더 나가요
}
const danShot = (q, up) => pb({ kind: "pellet", wk: "buster", x: q.x + 2, y: q.y - 3, w: 9, h: 6, vx: q.f * (up ? 4.6 : 7), vy: up ? -4.6 : rnd(-0.12, 0.12), dmg: 1, bd: 1, life: 60 });
function extraShot(q) {
  const f = q.f, S = AR.set;
  if (S === "meteor" && shotN("slug") < 2) pb({ kind: "slug", wk: "buster", x: q.x - 5, y: q.y - 4, w: 11, h: 7, vx: f * 4.7, dmg: 1, bd: 1, life: 80 });
  else if (S === "aurora" && shotN("needle") < 3) pb({ kind: "needle", wk: "buster", x: q.x - 10, y: q.y - 2.5, w: 22, h: 5, vx: f * 7.6, dmg: 1, bd: 1, pierce: true, life: 60 });
  else if (S === "nova" && shotN("flare") < 4) for (const v of [-0.8, 0.8]) pb({ kind: "flare", wk: "buster", x: q.x - 5, y: q.y - 5, w: 10, h: 9, vx: f * 5, vy: v, dmg: 1, bd: 1, life: 70 });
}
/* ============ 공격: 모아서 놓기 (big = 끝까지 모았을 때) ============ */
function heroCharged(q, big) {
  const p = player, f = q.f, wk = "buster", C = { wk, pierce: true, charged: true };
  switch (HERO.id) {
    case "kai": p.combo = 3; p.vx = f * (big ? 5 : 3.6); p.wallLock = big ? 13 : 9; pb({ kind: "kick", wk, f, c: 3, x: p.x, y: p.y, w: 44, h: 40, vx: f * 0.01, dmg: 4, bd: 2, mid: true, pierce: true, ghost: true, cut: true, life: 14 }); pb({ ...C, kind: "wave", fire: 1, x: q.x - 8, y: q.y - (big ? 17 : 11), w: big ? 20 : 13, h: big ? 34 : 22, vx: f * 5.6, dmg: big ? 5 : 3, bd: big ? 3 : 2, life: big ? 46 : 22, s: big ? 1.5 : 1 }); break;
    case "jin": pb({ kind: "slash", wk, f, c: 2, x: p.x, y: p.y, w: 42, h: 40, vx: f * 0.01, dmg: 3, bd: 2, pierce: true, ghost: true, cut: true, life: 10 }); p.combo = 2; pb({ ...C, kind: "wave", x: q.x - 8, y: q.y - (big ? 17 : 11), w: big ? 20 : 13, h: big ? 34 : 22, vx: f * 5.2, dmg: big ? 5 : 3, bd: big ? 3 : 2, life: big ? 70 : 34, s: big ? 1.5 : 1 }); break;
    case "haru": if (big) for (const v of [-0.9, 0, 0.9]) pb({ ...C, kind: "arrowbig", x: q.x - 12, y: q.y - 5, w: 26, h: 10, vx: f * 7, vy: v, dmg: 4, life: 60 }); else pb({ kind: "arrowbig", wk, x: q.x - 12, y: q.y - 4, w: 24, h: 8, vx: f * 7, dmg: 3, bd: 2, mid: true, pierce: true, life: 60 }); break;
    case "tan": p.shootAnim = 14; pb({ kind: "shellbig", wk, x: p.x - 2 + f * 16, y: p.y + p.h - 21, w: 17, h: 17, vx: f * 4.9, vy: -1.9, grav: 0.12, bn: 1, dmg: big ? 4 : 3, bd: big ? 2 : 1.5, mid: true, life: 120, blast: big ? 84 : 52, bigB: big }); break;
    case "dan": p.burst = null; if (big) pb({ ...C, kind: "charged", x: q.x - 8, y: q.y - 9, w: 26, h: 18, vx: f * 8, dmg: 6, bd: 3.6, life: 60 }); else pb({ kind: "mid", wk, x: q.x - 2, y: q.y - 5, w: 12, h: 10, vx: f * 6, dmg: 3, bd: 2, mid: true, life: 80 }); break;
    case "kang": { p.fist = false; const sp = big ? 30 : 0, TT = big ? 32 : 26; pb({ kind: "flail", wk, f, a: 0, R: big ? 116 : 88, T: TT, sp, s: big ? 1.6 : 1.25, x: q.x - 13, y: q.y - 13, w: big ? 30 : 24, h: big ? 30 : 24, dmg: big ? 7 : 5, bd: big ? 3 : 2.4, mid: true, pierce: true, ghost: true, cut: true, vx: f * 0.01, life: TT + sp }); p.atkCd = TT + sp; if (big && AR.arm && ARMORS[AR.set]) armorCharged(q); return; }
    case "yuri": { const n = big ? 6 : 3; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2.5; pb({ kind: "orb", wk, x: q.x - 5, y: q.y - 6, w: 11, h: 11, vx: f * Math.cos(a) * 3.6, vy: Math.sin(a) * 3.6, dmg: 2, bd: 1.5, mid: true, ghost: true, life: 120 + i * 5 }); } break; }
  }
  p.atkCd = 10; if (big && AR.arm && ARMORS[AR.set]) armorCharged(q);
}
function tickCrew(p) { const u = p.burst; if (u && ++u.t % 5 === 0) { if (u.n-- <= 0 || p.stun > 0) p.burst = null; else { danShot(gunPos(), u.up); if (u.el) pBullets[pBullets.length - 1].el = u.el; p.muzzle = 4; p.shootAnim = Math.max(p.shootAnim, 12); sfx.shoot(); } } if (p.atkCd > 0) p.atkCd--; if (p.comboT > 0) p.comboT--; if (p.again > 0) p.again--; p.away = shotN("flail") > 0; }
/* 부메랑, 세이버처럼 혼자 움직이는 것들. true를 돌려주면 여기서 다 처리한 거예요 */
function moveCrewShot(b) {
  const p = player, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (b.kind === BRK) { moveBreath(b); return true; }
  if (b.kind === "flail") { // 쇠공: 돌리다가 휙 던지고 다시 당겨 와요
    const hx = p.x + p.w / 2 + p.face * 4, hy = p.y + p.h - 16; if (p.stun > 0) { b.dead = true; return true; }
    if (b.t <= b.sp) { const a = b.t * 0.5 * b.f; b.x = hx + Math.cos(a) * 38 - b.w / 2; b.y = hy + Math.sin(a) * 22 - b.h / 2; if (b.t % 12 === 0) { b.hits = new Set(); sfx.wind(); } if (b.t === b.sp) { b.hits = new Set(); b.f = p.face; b.tr = []; sfx.big(); } return true; }
    const k = (b.t - b.sp) / b.T, r = Math.sin(Math.pow(k, 0.8) * Math.PI) * b.R; b.x = hx + Math.cos(b.a) * r * b.f - b.w / 2; b.y = hy + Math.sin(b.a) * r - b.h / 2; if (!b.back && k > 0.5) { b.back = 1; b.hits = new Set(); } return true;
  }
  if (b.kind === "slash" || b.kind === "kick") { const f = p.face; b.f = f; b.x = p.x + p.w / 2 + (f > 0 ? -4 : 4 - b.w); b.y = p.y + p.h - 34; if (p.stun > 0) b.dead = true; return true; }
  if ((b.kind === "shell" || b.kind === "shellbig") && b.bn > 0 && b.vy > 0) { const X = Math.floor(cx / TILE), Y = Math.floor((b.y + b.h + b.vy) / TILE); if (solidAt(X, Y) || tileAt(X, Y) === "=") { b.bn--; b.y = Y * TILE - b.h - 0.1; b.vy = -2.7; sfx.boing(); } }
  if (b.kind === "orb" && b.t > 7) steerWisp(b);
  return false;
}
function blastShell(b) { // 포탄은 부딪치면 둘레까지 터져요
  const R = b.blast, x = b.x + b.w / 2, y = b.y + b.h / 2; if (x < cam.x - 20 || x > cam.x + SW + 20 || y > SH) return;
  boom(x, y, R / 34); shake = Math.max(shake, b.bigB ? 9 : 3); sfx.boom(); if (b.bigB) hitStop(3);
  pb({ kind: "blast", wk: "buster", x: x - R / 2, y: y - R / 2, w: R, h: R, vx: Math.sign(b.vx) * 0.01, dmg: b.bigB ? 4 : 2, bd: b.bigB ? 3 : 1, mid: true, charged: b.bigB, pierce: true, ghost: true, cut: true, life: 7, el: b.el });
}

/* ============ 공격 그림 ============ */
const elC = (w, a, b, d) => { const W = WEAPONS[w]; return W && w !== "buster" ? [lite(W.O, 0.82), W.O, W.o] : [a, b, d]; };
function elSpark(x, y, r, w, t) { // 속성마다 다른 불똥
  const O = WEAPONS[w].O, R = mulberry((t >> 1) * 31 + (r | 0)); glow(x, y, r * 1.7, O, 0.7);
  if (w === "bolt") { for (let i = 0; i < 3; i++) { let a = R() * TAU, u = Math.cos(a) * r * 0.4, v = Math.sin(a) * r * 0.4; ctx.beginPath(); ctx.moveTo(x + u, y + v); for (let j = 0; j < 3; j++) { a += (R() - 0.5) * 2; u += Math.cos(a) * r * 0.45; v += Math.sin(a) * r * 0.45; ctx.lineTo(x + u, y + v); } ctx.strokeStyle = O; ctx.lineWidth = 1.9; ctx.stroke(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.8; ctx.stroke(); } return; }
  for (let i = 0; i < 4; i++) { const a = R() * TAU, q = r * (0.5 + R() * 0.7), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, s = 1.2 + R() * 1.6; if (w === "fire") blob([[X, Y - s * 2.4, 1], [X + s, Y], [X, Y + s], [X - s, Y]]); else if (w === "ice" || w === "leaf") poly([[X, Y - s * 1.5], [X + s * 0.8, Y], [X, Y + s * 1.5], [X - s * 0.8, Y]]); else if (w === "rock") rrect(X - s, Y - s, s * 2, s * 2, 0.5); else disc(X, Y, s); ctx.fillStyle = i % 2 ? O : lite(O, 0.6); ctx.fill(); }
}
const KICKC = ["#fff6e0", "#ff9a2a", "#c4380c"];
function drawSlashArc(x, y, f, k, c, s, el) { // 세이버가 지나간 자리
  const C = Array.isArray(el) ? el : el ? elC(el) : [["#e8ffff", "#4fe0ff", "#1c62ff"], ["#e8ffff", "#4fe0ff", "#1c62ff"], ["#ffffff", "#8ff4ff", "#3a7cff"]][c], A = [[-2.5, 1.15], [1.35, -2.2], [-2.9, 1.5]][c], e = ease(clamp(k * 1.7, 0, 1)), a0 = lerp(A[0], A[1], Math.max(0, k * 1.5 - 0.5)), a1 = lerp(A[0], A[1], e), R = 27 * s, P = [], Q = [];
  for (let i = 0; i <= 12; i++) { const q = i / 12, a = lerp(a0, a1, q); P.push([Math.cos(a) * R, Math.sin(a) * R]); Q.unshift([Math.cos(a) * R * (1 - 0.42 * Math.sin(q * 2.2)), Math.sin(a) * R * (1 - 0.42 * Math.sin(q * 2.2))]); }
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); const al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - Math.max(0, k - 0.6) * 2); glow(Math.cos(a1) * R * 0.8, Math.sin(a1) * R * 0.8, 24 * s, C[1], 0.9);
  poly([...P, ...Q]); ctx.fillStyle = C[2]; ctx.fill(); poly([...P, ...Q.map(([u, v], i) => { const w = P[12 - i]; return [lerp(w[0], u, 0.66), lerp(w[1], v, 0.66)]; })]); ctx.fillStyle = C[1]; ctx.fill(); poly([...P, ...Q.map(([u, v], i) => { const w = P[12 - i]; return [lerp(w[0], u, 0.3), lerp(w[1], v, 0.3)]; })]); ctx.fillStyle = C[0]; ctx.fill(); ctx.globalAlpha = al; if (el && !Array.isArray(el) && k < 0.8) elSpark(Math.cos(a1) * R * 0.84, Math.sin(a1) * R * 0.84, 9 * s, el, frame); ctx.restore();
}
function soccerBall(r) {
  if (ART.i_soccer) { ico("i_soccer", 0, 0, r * 2.1); return; }
  disc(0, 0, r); paint(cel(["#ffffff", "#f4f6ff", "#a8b0d0"], -r, -r, r, r), 1.2); ctx.save(); disc(0, 0, r * 0.96); ctx.clip(); ctx.fillStyle = "#1c1a34"; ctx.strokeStyle = "#1c1a34"; ctx.lineWidth = r * 0.12;
  const P = (x, y, s, a) => poly([0, 1, 2, 3, 4].map(i => [x + Math.cos(a + i * TAU / 5) * s, y + Math.sin(a + i * TAU / 5) * s])); P(0, 0, r * 0.4, -Math.PI / 2); ctx.fill();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, u = Math.cos(a), v = Math.sin(a); ctx.beginPath(); ctx.moveTo(u * r * 0.38, v * r * 0.38); ctx.lineTo(u * r * 0.72, v * r * 0.72); ctx.stroke(); P(u * r * 0.98, v * r * 0.98, r * 0.34, a + Math.PI); ctx.fill(); } ctx.restore();
}
const heartAt = (x, y, s, c) => { blob([[x, y + s, 1], [x - s, y - s * 0.1], [x - s * 0.62, y - s * 0.8], [x, y - s * 0.36, 1], [x + s * 0.62, y - s * 0.8], [x + s, y - s * 0.1]]); paint(c, 0.8, "#a81a52"); };
const VANGOGH = ["#2f6bd8", "#ffd23a", "#4fc0e8", "#ff9a3a", "#1c3f9a", "#fff0a0"];
function drawCrewShot(b, x, y, d, t) {
  switch (b.kind) {
    case "slash": drawSlashArc(player.x + player.w / 2 - cam.x + b.f * 2, player.y + player.h - 16, b.f, b.t / 10, b.c, b.c === 2 ? 1.25 : 1.08, b.el); break;
    case "wave": { const s = b.s, w = Math.sin(t * 0.9) * 1, E = b.fire ? elC(b.el, ...KICKC) : elC(b.el, "#f0ffff", "#4fe0ff", "#1c62ff"); glow(x, y, 26 * s, E[1], 0.9); for (const [k, c] of [[1, E[2]], [0.72, E[1]], [0.42, E[0]]]) { blob([[x - d * 5 * s, y - 13 * s, 1], [x + d * (5 * k + 3) * s, y - 7 * s], [x + d * (6 * k + 4) * s + w, y], [x + d * (5 * k + 3) * s, y + 7 * s], [x - d * 5 * s, y + 13 * s, 1], [x + d * (3 - 5 * k) * s, y + 5 * s], [x + d * (4 - 5 * k) * s, y], [x + d * (3 - 5 * k) * s, y - 5 * s]]); ctx.fillStyle = c; ctx.fill(); } break; }
    case "arrow": case "arrowbig": { const s = b.kind === "arrow" ? 1 : 1.7, a = Math.atan2(b.vy, b.vx), E = elC(b.el, "#ff6a9a", "#ff8ab0", "#a81a52"); glow(x, y, 11 * s, E[1], 0.85); at(x, y, a, () => { poly([[9, 0], [3, -2.8], [4, -0.8], [-9, -0.8], [-12, -2.6], [-10, 0], [-12, 2.6], [-9, 0.8], [4, 0.8], [3, 2.8]]); paint(E[1], 0.9, E[2]); ctx.fillStyle = "#ffffff"; poly([[8, 0], [3.6, -1.4], [-7, -0.3], [-7, 0.3], [3.6, 1.4]]); ctx.fill(); if (s > 1) { ctx.strokeStyle = "rgba(255,200,220,0.8)"; ctx.lineWidth = 0.7; for (const q of [-4, 4]) { ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-13 - Math.sin(t) * 2, q); ctx.stroke(); } } }, s); at(x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, a - Math.PI / 2, () => heartAt(0, 0, 3.6 * s, E[1])); break; }
    case "shell": case "shellbig": { const r = (b.kind === "shell" ? 4.6 : 8) * 1.15, E = elC(b.el, "", "#ffb52e", ""); glow(x, y, r * 3, E[1], 0.8); for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.5 - i * 0.12; disc(x - b.vx * i * 1.6, y - b.vy * i * 1.6, r * (1 - i * 0.2)); ctx.fillStyle = E[1]; ctx.fill(); } ctx.globalAlpha = 1; at(x, y, t * 0.2 * d, () => { soccerBall(r); }); break; }
    case "blast": { const k = 1 - b.life / 7, R = b.w / 2, E = elC(b.el, "#ffffff", "#ffc93c", "#ff6a1f"); ctx.globalAlpha = 1 - k; for (const [q, c] of [[1, E[2]], [0.74, E[1]], [0.45, E[0]]]) { disc(x, y, R * (0.5 + 0.6 * k) * q); ctx.fillStyle = c; ctx.fill(); } ctx.globalAlpha = 1; glow(x, y, R * 1.6, E[1], 0.8 * (1 - k)); if (b.el) elSpark(x, y, R * 0.8, b.el, t); break; }
    case "jab": { const k = b.t / 9, E = elC(b.el, "#fff6d8", "#ffb04a", "#c4240c"); glow(x, y, 15, E[1], 0.8 * (1 - k)); ctx.globalAlpha = 1 - k * 0.7; blob([[x + d * 9, y], [x + d * 3, y - 8], [x - d * 10, y - 6, 1], [x - d * 3, y], [x - d * 10, y + 6, 1], [x + d * 3, y + 8]]); paint(E[1], 0.9, E[2]); disc(x + d * 3, y, 4, 4.6); ctx.fillStyle = E[0]; ctx.fill(); ctx.globalAlpha = 1; break; }
    case "kick": if (b.c === 3) drawSlashArc(player.x + player.w / 2 - cam.x + b.f * 3, player.y + player.h - 17, b.f, b.t / 14, 1, 1.12, b.el || KICKC); else { const k = b.t / 11, E = b.el ? elC(b.el) : KICKC, X = player.x + 6 - cam.x + b.f * 24, Y = player.y + 8; ctx.globalAlpha = 1 - k * 0.8; blob([[X + b.f * 12, Y], [X + b.f * 2, Y - 8], [X - b.f * 16, Y - 4, 1], [X - b.f * 5, Y], [X - b.f * 16, Y + 5, 1], [X + b.f * 2, Y + 8]]); paint(E[1], 0.9, E[2]); disc(X + b.f * 3, Y, 5, 4); ctx.fillStyle = E[0]; ctx.fill(); ctx.globalAlpha = 1; } break;
    case "flail": { const hx = player.x + 6 - cam.x + b.f * 7, hy = player.y + player.h - 16; (b.tr = b.tr || []).push([b.x + b.w / 2, y]); if (b.tr.length > 9) b.tr.shift(); if (b.tr.length > 3) { ctx.globalAlpha = 0.55; brushStroke(b.tr.map(q => [q[0] - cam.x, q[1]]), 13 * b.s, elC(b.el, "#ffffff", "#ff9a6a", "#a82a1a"), 4, true); ctx.globalAlpha = 1; } chain(hx, hy, x, y); if (b.el) glow(x, y, 22 * b.s, WEAPONS[b.el].O, 0.9); ico("i_ball", x, y, 18 * b.s, 1, t * 0.35 * b.f); break; }
    case "orb": { const E = elC(b.el, "#ffffff", "#8fe4ff", "#3a7af0"); if (state === "play" && t % 2 === 0 && parts.length < 200) parts.push({ x: x + cam.x + rnd(-3, 3), y: y + rnd(-3, 3), vx: 0, vy: 0, life: 24, max: 24, color: b.el ? E[1] : VANGOGH[(t >> 1) % 6], size: 1.6, px: true }); glow(x, y, 15, E[1], 0.9); star(x, y, 6.4, 2.8, 4, t * 0.16); paint(cel(E, x, y - 6, x, y + 6), 1); disc(x, y, 1.9); ctx.fillStyle = "#ffffff"; ctx.fill(); break; }
    default: return false;
  }
  if (b.el && !["slash", "blast", "kick"].includes(b.kind)) elSpark(x, y, b.charged || b.mid ? 13 : 7, b.el, t);
  return true;
}

/* ============ 캐릭터 고르기 ============ */
let crewSel = 0, crewNext = null;
function openCrew(next) { crewNext = next || goSelect; crewSel = CREW.indexOf(HERO); state = "crew"; st = 0; sfx.select(); }
const crewX = i => 5 + i * 35.3;
function updateCrew(t) {
  const n = CREW.length, mv = d => { crewSel = (crewSel + d + n) % n; sfx.menu(); st = Math.max(20, st); };
  if (edge("left") || edge("up")) mv(-1); if (edge("right") || edge("down")) mv(1); let go = ok();
  if (t) { if (t.y < 62) { const i = clamp(Math.floor((t.x - 5) / 35.3), 0, n - 1); if (i !== crewSel) { crewSel = i; sfx.menu(); } } else if (t.y > 194) go = true; }
  if (!go || st < 15) return; setHero(CREW[crewSel].id); sfx.win(); flash = 0.4; const f = crewNext || goSelect; crewNext = null; f();
}
function drawCrew() {
  const H = CREW[crewSel]; space(0.3); glow(62, 140, 110, H.col, 0.6); rays(62, 140, H.col, 0.8);
  T("누구로 할까요?", SW / 2, 3, { size: 12, align: "center", color: "#ffd34d" });
  CREW.forEach((h, i) => { const x = crewX(i), on = i === crewSel, y = on ? 18 : 20; panel(x, y, 33, 38, on, h.col); ctx.save(); rrect(x + 1.2, y + 1.2, 30.6, 35.6, 4); ctx.clip(); if (!on) ctx.globalAlpha = 0.62; else glow(x + 16, y + 20, 30, h.col, 0.8); drawFace(x + 16.5, y + 48, 44, h.id); if (h.nick) { ctx.fillStyle = "rgba(12,6,34,0.72)"; ctx.fillRect(x, y + 26.5, 33, 12); } ctx.restore(); if (h.nick) T(h.name, x + 16.5, y + 27.6, { size: 9, align: "center", color: on ? "#ffffff" : "#c8bce8" }); });
  const bob = Math.sin(frame * 0.04) * 1.2; disc(60, 212, 44, 7); ctx.fillStyle = "rgba(8,4,26,0.55)"; ctx.fill(); heroArt(58, 212 + bob * 0.4, 144, H.id);
  const up = H.nick ? 0 : 1; if (H.nick) T(H.nick, 126, 59.5, { size: 11, color: "#ffd34d", max: 124 });
  T(H.name, 126, up ? 62 : 71, { size: up ? 25 : 23, color: "#ffffff", ink: H.dk, lw: 0.2 }); T(H.role, 130 + H.name.length * 25, up ? 73 : 81, { size: 13, color: lite(H.col, 0.4) });
  T(H.atk, 126, up ? 91 : 97, { size: 9.6, color: "#fff3bd", max: 126 }); T("★ " + H.trait, 126, up ? 104 : 108.5, { size: 9.6, color: "#d8ccf4", max: 126 });
  ["힘", "빠르기", "거리", "튼튼함"].forEach((n, i) => { const x = 126 + (i % 2) * 64, y = (up ? 118 : 121) + (i >> 1) * (up ? 12 : 11); T(n, x, y, { size: 8.6, color: "#b8acd8" }); for (let k = 0; k < 5; k++) { ctx.fillStyle = k < H.st[i] ? H.col : "rgba(255,255,255,0.14)"; ctx.fillRect(x + 27 + k * 6, y + 2.4, 5, 5); } });
  panel(122, 145, 128, 46, false); ctx.save(); rrect(123, 146, 126, 44, 4); ctx.clip(); ctx.fillStyle = rgba(H.col, 0.16); ctx.fillRect(123, 184, 126, 8); crewDemo(H, 142, 185); ctx.restore(); T(`${BREATH[H.id].name} · ${BREATH[H.id].f[0]}`, 246, 147.6, { size: 8.6, align: "right", color: BREATH[H.id].C[0], max: 118 });
  panel(122, 195, 128, 20, true, H.col); T(`${H.name} 출동!`, 186, 199.4, { size: 12.5, align: "center", color: (frame >> 4) % 2 ? "#ffffff" : "#ffd34d" });
}
function crewDemo(H, x, y, el) { // 작은 창에서 공격을 미리 보여 줘요
  const f = frame % 128, q = f % 32, c = H.id === "kai" ? f >> 5 : (f >> 5) % 3, X = x + 13, Y = y - 17, o = (kind, w) => Object.assign({ kind, vx: 3, vy: 0, t: q, life: 7, w: w || 10, h: 10, s: 0.68, f: 1, c, el }), A = q < 15;
  show("crew" + H.id, x, y, 1, { hero: H.id, pose: "idle", weapon: el || "buster", wear: NOGEAR, combo: c, shootAnim: A ? 15 - q : 0, muzzle: q < 5 ? 3 : 0, away: H.id === "kang" && q < 24 }, 0.5, 0);
  switch (H.id) {
    case "kai": if (q < 9) { if (c < 2) drawCrewShot(o("jab"), X + 4 + q * 2, Y, 1, frame); else drawSlashArc(x + 3, y - 17, 1, q / 10, 1, 1.02, el || KICKC); } break;
    case "jin": if (q < 10) drawSlashArc(x + 2, y - 16, 1, q / 10, c, 1.08, el); break;
    case "haru": drawCrewShot({ ...o("arrow"), vx: 7 }, X + 6 + q * 5, Y, 1, frame); break;
    case "tan": { const z = q - 3, h = Math.abs(Math.sin(z * 0.2 + 0.5)) * 13; if (z > 0 && z < 23) drawCrewShot(o("shell"), x + 13 + z * 3, y - 5 - h, 1, frame); else if (z > 0 && z < 29) drawCrewShot({ ...o("blast", 34), life: 29 - z }, x + 82, y - 12, 1, frame); break; }
    case "dan": for (let i = 0; i < 3; i++) if (q > i * 5) drawPelletArt(X + 8 + (q - i * 5) * 5, Y, 1, el); break;
    case "kang": if (q < 24) { const u = Math.sin(q / 24 * Math.PI) * 66; chain(X - 6, Y, X + u, Y); ico("i_ball", X + u, Y, 13, 1, q * 0.4); } break;
    case "yuri": drawCrewShot(o("orb"), X + 10 + q * 3.2, Y - Math.sin(q * 0.2) * 9, 1, frame); break;
  }
}
