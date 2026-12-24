/* ============ 2편의 아머: 필통에서 나온 학용품 갑옷 ============
   섬마다 캡슐이 하나씩 숨어 있어요. 네 개를 모으면 아머가 완성되고 새 기술(위 + 기술)이 생겨요.
   안에서 쓰는 이름은 1편과 같아요: meteor = 연필, aurora = 삼각자, nova = 졸업(둘을 합친 것) */
const PKEYS = ["head", "body", "arm", "leg"], PNAME = { head: "머리", body: "몸통", arm: "팔", leg: "다리" };
const ARMORS = {
  meteor: { name: "연필 아머", style: "하늘을 나는 비행형", col: "#ffc832", skill: "연필 로켓", sdesc: "연필을 타고 날아가 쾅! ↑↓로 조종", cd: 480,
    fx: { head: "별빛이 저절로 조금씩 차요", body: "안 맞고 버티면 체력이 돌아와요", arm: "적을 쫓는 연필심, 모으면 왕연필", leg: "공중에서 점프를 꾹: 로켓 비행!" } },
  aurora: { name: "삼각자 아머", style: "총알을 되받아치는 반사형", col: "#4ce0c4", skill: "각도기 방패", sdesc: "4초 동안 모든 공격을 튕겨 내요", cd: 600,
    fx: { head: "다섯 번째 공격마다 100점! 힘 2배", body: "날아온 총알을 되받아쳐요", arm: "돌아오는 삼각자, 모으면 삼각자 셋", leg: "공중 대시를 하면 자 다리가 생겨요" } },
  nova: { name: "졸업 아머", style: "모두 합친 만능형", col: "#ffd25a", skill: "학사모 던지기", sdesc: "화면 가득 학사모 소나기!", cd: 720,
    fx: { head: "저절로 차는 별빛에 100점 공격", body: "체력 회복에 총알 반사까지", arm: "연필심, 삼각자, 왕연필 모두", leg: "로켓 비행에 자 다리까지" } },
};
const PART_AT = { eng: ["meteor", "leg"], pe: ["meteor", "body"], math: ["meteor", "arm"], moral: ["meteor", "head"], art: ["aurora", "leg"], sci: ["aurora", "body"], soc: ["aurora", "arm"], music: ["aurora", "head"] };
const partHome = (set, k) => Object.keys(PART_AT).find(id => PART_AT[id][0] === set && PART_AT[id][1] === k);
const novaOpen = () => Object.keys(PART_AT).every(id => save.parts.includes(id));
const hasPart = (set, k) => set === "nova" ? novaOpen() : save.parts.includes(partHome(set, k));
const partN = set => PKEYS.filter(k => hasPart(set, k)).length;
const gearFor = set => { const g = { set, full: false }; if (ARMORS[set]) { for (const k of PKEYS) g[k] = hasPart(set, k); g.full = PKEYS.every(k => g[k]); } return g; };
const NOGEAR = { set: "base" }; let AR = NOGEAR;
const calcAR = () => { AR = gearFor(save.wear); };
const pw = (set, k) => (AR.set === set || AR.set === "nova") && AR[k]; // 그 파츠의 힘이 지금 켜져 있나요?
const airDashes = () => 1, airJumps = () => (has("double") ? 1 : 0) + (HERO.jump || 0);
/* 팔 파츠: 공격할 때마다 연필심이나 삼각자가 하나 더 나가요 (46-crew.js의 extraShot을 대신해요) */
function extraShot(q) {
  const f = q.f, W = { wk: "buster", dmg: 1, bd: 0.8 }, lead = () => pb({ ...W, kind: "lead", x: q.x - 5, y: q.y - 9, w: 12, h: 8, vx: f * 4.2, vy: -1.1, life: 90 }), tri = () => pb({ ...W, kind: "tri", x: q.x - 9, y: q.y - 9, w: 18, h: 18, vx: f * 5.4, pierce: true, ghost: true, life: 70 });
  if (pw("meteor", "arm") && shotN("lead") < 2) lead(); if (pw("aurora", "arm") && shotN("tri") < 1) tri();
}
function armorCharged(q) { // 끝까지 모아 쏘면: 왕연필, 몸을 도는 삼각자 셋
  if (pw("meteor", "arm")) pb({ kind: "bigpen", wk: "buster", x: q.x - 22, y: q.y - 11, w: 46, h: 22, vx: q.f * 5.6, dmg: 6, bd: 3, pierce: true, charged: true, heavy: true, life: 80 });
  if (pw("aurora", "arm")) { pBullets = pBullets.filter(b => b.kind !== "tris"); for (let i = 0; i < 3; i++) pb({ kind: "tris", wk: "armor", a: i * TAU / 3, x: q.x, y: q.y, w: 18, h: 18, dmg: 2, bd: 0.7, pierce: true, ghost: true, cut: true, life: 200 }); }
  return true;
}
/* 다리 파츠: 공중 대시를 하면 발밑에 30cm 자가 놓여요. 땅을 다시 밟아야 또 놓을 수 있어요 */
function ramStart(p) {
  if (!pw("aurora", "leg") || p.onGround || p.brg) return; p.brg = 1; movers = movers.filter(m => !m.ruler);
  const w = 72, x = p.x + 6 + p.face * 34 - w / 2; movers.push({ x, y: p.y + 21 + 3, w, h: 8, x0: x, x1: x, dir: 1, dx: 0, fix: 1, ruler: 150, t: 0 }); sfx.gate(); shockRing(x + w / 2, p.y + 26, "#98f4dc", 34);
}
function drawBridge(m, x) { const k = ease(Math.min(1, m.t / 8)), e = m.ruler < 40 && (m.ruler >> 2) % 2 ? 0.45 : 1; ctx.save(); ctx.globalAlpha *= e; glow(x + m.w / 2, m.y + 5, 34, "#4ce0c4", 0.4); fx("ruler", x + m.w / 2, m.y + 5.4, 12, { W: m.w * k }); ctx.restore(); }
/* 로켓 비행: 공중에서 점프를 누르고 있으면 연료가 닳는 동안 날아올라요 */
const FUEL = 46;
function rocketFly(p, ctrl) {
  if (p.onGround) { p.fuel = FUEL; p.brg = p.mover && p.mover.ruler ? p.brg : 0; p.fly = 0; return; } p.fly = 0;
  if (!pw("meteor", "leg") || !ctrl || !keys.jump || p.wall || p.float || p.cart || p.dash > 0 || p.springT > 0 || !(p.fuel > 0) || p.vy < -1.5) return;
  p.fuel--; p.fly = 1; p.vy = Math.max(p.vy - 0.62, -1.75); if (p.fuel % 9 === 0) sfx.wind(); for (const s of [-3, 5]) parts.push({ x: p.x + 4 + s - p.face * 5, y: p.y + 17, vx: rnd(-0.4, 0.4), vy: rnd(1.6, 2.8), life: 14, max: 14, color: Math.random() < 0.5 ? "#ffd34d" : "#ff8a2a", size: 2, keep: true });
}
/* 머리 파츠: 다섯 번째 공격마다 100점 */
let hundred = 0;
function scoreHit(b, x, y) { if (!pw("aurora", "head") || b.wk !== "buster" || b.kind === BRK || ++hundred % 5) return 1; parts.push({ x, y: y - 10, vx: 0, vy: -0.7, life: 34, max: 34, color: "#ff5a5a", text: "100점!", keep: true }); sfx.ding(); shockRing(x, y, "#ff7a7a", 22); return 2; }
let gotPart = null;
function getPart(id) {
  const [set] = PART_AT[id], had = novaOpen(); save.parts.push(id); if (save.wear === "base" || !ARMORS[save.wear]) save.wear = set; if (!had && novaOpen()) save.wear = "nova"; calcAR(); player.airDash = airDashes(); writeSave();
  gotPart = id; state = "getpart"; st = 0; toast = null; sfx.win(); if (partN(set) === 4) ach("armor1"); if (novaOpen()) ach("armor2");
}
/* 아머가 완성되면 쓰는 기술 */
function armorSkill() {
  const p = player, A = ARMORS[AR.set], cx = p.x + p.w / 2, base = p.y + p.h; p.skCd = A.cd; p.charge = 0; say(A.skill + "!", lite(A.col, 0.4)); flash = 0.35;
  if (AR.set === "meteor") { p.met = 1; p.dash = 0; setH(p, 21); sfx.big(); shockRing(cx, base - 10, "#ffe682", 40); }
  else if (AR.set === "aurora") { p.dome = 240; sfx.gate(); sfx.full(); shockRing(cx, base - 10, "#98f4dc", 60); pBullets = pBullets.filter(b => b.kind !== "dome"); pb({ kind: "dome", wk: "armor", x: cx - 36, y: base - 48, w: 72, h: 54, dmg: 2, bd: 1.2, pierce: true, ghost: true, life: 240 }); }
  else {
    flash = 0.8; shake = 12; hitStop(5); eBullets = []; sfx.win(); sfx.mega(); rings(cx, base - 11, "#ffd34d"); shockRing(cx, base - 11, "#ffffff", 160); pb({ kind: "none", wk: "armor", x: cam.x, y: 0, w: VW, h: SH, dmg: 5, bd: 2, pierce: true, ghost: true, charged: true, life: 14 });
    for (let i = 0; i < 20; i++) pb({ kind: "capr", wk: "armor", x: cx - 13, y: p.y - 10, x0: cx - 13, x1: cam.x + ((i * 97) % 100) / 100 * (VW - 26), vy: -rnd(6.4, 8.4), t0: 16 + i * 4, i, w: 26, h: 18, dmg: 4, bd: 0.85, pierce: true, ghost: true, cut: true, hits: NOHIT, life: 190 });
  }
}
function tickArmor(p) {
  if (p.skCd > 0 && --p.skCd === 0) { sfx.full(); shockRing(p.x + 6, p.y + 10, ARMORS[AR.set] ? ARMORS[AR.set].col : "#fff", 22); }
  if (p.shCd > 0) p.shCd--; if (p.dome > 0) p.dome--; for (const m of movers) if (m.ruler) { m.t++; m.ruler--; } movers = movers.filter(m => m.ruler === undefined || m.ruler > 0);
  if (pw("meteor", "head") && frame % 22 === 0 && p.star < 100) addStar(1);
  p.rest = (p.rest || 0) + 1; if (pw("meteor", "body") && p.rest > 300 && p.rest % 150 === 0 && p.hp < maxHp()) { p.hp = Math.min(maxHp(), p.hp + 1); sfx.heal(); for (let i = 0; i < 4; i++) parts.push({ x: p.x + rnd(-4, 16), y: p.y + 16, vx: 0, vy: -1, life: 24, max: 24, color: "#8affb0", size: 2, keep: true }); }
  if (pw("aurora", "body") && p.shCd <= 0 || p.dome > 0) { // 총알 되받아치기
    const R = p.dome > 0 ? 38 : 17, cx = p.x + 6, cy = p.y + p.h - 11; for (const b of eBullets) if (!b.dead && b.kind !== "wave" && Math.abs(b.x - cx) < R + b.r && Math.abs(b.y - cy) < R + b.r) {
      b.dead = true; const [vx, vy] = shootAt(b.x, b.y, b.vx > 0 ? -1 : 1, 6); pb({ kind: "back", wk: "armor", x: b.x - 6, y: b.y - 6, w: 12, h: 12, vx, vy, dmg: 3, bd: 1, life: 80, ghost: true }); sfx.ding(); shockRing(b.x, b.y, "#98f4dc", 18); if (!(p.dome > 0)) { p.shCd = 75; p.inv = Math.max(p.inv, 10); break; } }
  }
}
/* 연필 로켓: 커다란 연필을 타고 날아가요 */
function meteorMove(p) {
  p.met++; p.inv = Math.max(p.inv, 12); p.fuel = FUEL; if (p.met < 14) { p.vy = -2; p.vx = 0; return; }
  if (p.met === 14) { sfx.mega(); sfx.fire(); shake = 8; pb({ kind: "ride", wk: "armor", x: p.x - 20, y: p.y, w: 56, h: 30, dmg: 4, bd: 1.5, pierce: true, ghost: true, charged: true, life: 90 }); }
  p.vx = p.face * 5; p.vy = (keys.down ? 2.3 : 0) - (keys.up || keys.jump ? 2.3 : 0) + Math.sin(p.met * 0.3) * 0.3; if (frame % 2) ghosts.push(ghostOf(p));
}
const rideEnd = p => { if (p.met >= 16 && (p.hitWall || p.met > 80)) meteorLand(p); };
function meteorLand(p) {
  p.met = 0; p.inv = Math.max(p.inv, 40); pBullets = pBullets.filter(b => b.kind !== "ride"); const x = p.x + 6 + p.face * 14, y = p.y + 12; shake = 15; hitStop(5); sfx.boom(); sfx.mega(); boom(x, y, 2.2); shockRing(x, y, "#ffe682", 90); p.vy = -3; p.vx = -p.face * 1.5;
  pb({ kind: "none", wk: "armor", x: x - 44, y: y - 40, w: 88, h: 80, dmg: 5, bd: 3, pierce: true, ghost: true, charged: true, life: 8 }); for (let i = 0; i < 9; i++) pb({ kind: "lead", wk: "armor", x: x - 6, y: y - 4, w: 12, h: 8, vx: Math.cos(i / 9 * TAU) * 4, vy: Math.sin(i / 9 * TAU) * 4, dmg: 1, bd: 0.5, life: 60 });
}
/* 아머에서 나온 것들의 움직임 (true = 여기서 다 처리했어요) */
function moveArmorShot(b) {
  const p = player, px = p.x + p.w / 2, py = p.y + p.h - 11;
  switch (b.kind) {
    case "lead": if (b.t > 9) steerWisp(b); b.x += b.vx; b.y += b.vy; return true;
    case "tri": if (b.t > 16) { const dx = px - b.x - 9, dy = py - b.y - 9, l = Math.hypot(dx, dy) || 1; if (b.t === 17) b.hits = new Set(); b.vx = lerp(b.vx, dx / l * 6.4, 0.14); b.vy = lerp(b.vy, dy / l * 6.4, 0.14); if (b.t > 26 && l < 14) b.dead = true; } b.x += b.vx; b.y += b.vy; return true;
    case "tris": b.a += 0.09; { const R = 30 * Math.min(1, b.t / 12); b.x = px + Math.cos(b.a) * R - 9; b.y = py + Math.sin(b.a) * R - 9; } if (b.t % 26 === 0) b.hits = new Set(); return true;
    case "bigpen": b.x += b.vx; b.y += b.vy; if (b.t % 16 === 0) b.hits = new Set(); return true;
    case "ride": b.x = px - 28 + p.face * 10; b.y = p.y + p.h - 26; if (!p.met) b.dead = true; if (b.t % 8 === 0) b.hits = new Set(); return true;
    case "dome": b.x = px - 36; b.y = p.y + p.h - 48; if (!(p.dome > 0)) b.dead = true; if (b.t % 24 === 0) b.hits = new Set(); return true;
    case "capr": if (b.t < b.t0) { b.x = lerp(b.x0, b.x1, Math.min(1, b.t / 34)); b.vy += 0.24; b.y = Math.max(-40, b.y + b.vy); } else if (b.t === b.t0 || !b.fall) { b.fall = 1; b.y = -30; b.hits = new Set(); b.x = b.x1; const m = b.i % 3 === 0 && foeAt(px, py, 300); if (m) b.x = m[0] - 13 + rnd(-14, 14); b.sx = b.x; } else { b.y += 3; b.x = b.sx + Math.sin(b.t * 0.12 + b.i) * 9; if (b.t % 14 === 0) b.hits = new Set(); if (b.y > gndY(b.x + 13, Math.max(0, b.y)) - 14) { b.dead = true; puff(b.x + 13, b.y + 10, "#ffd34d"); } } return true;
    case "back": b.x += b.vx; b.y += b.vy; return true;
    case "none": return true;
  }
  return false;
}
function steerWisp(b) { // 가장 가까운 적을 따라가요
  let best = null, bd = 150; const cx = b.x + 5, cy = b.y + 5; for (const e of boss && !boss.dead && boss.vis && !boss.intro ? [boss] : enemies) { if (e.invul || e.dead) continue; const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy); if (d < bd) { bd = d; best = e; } }
  if (best) { const a = Math.atan2(best.y + best.h / 2 - cy, best.x + best.w / 2 - cx); b.vx = lerp(b.vx, Math.cos(a) * 4.4, 0.12); b.vy = lerp(b.vy, Math.sin(a) * 4.4, 0.12); } else b.vy *= 0.94;
}
function drawArmorShot(b, x, y, d, t) {
  const f = player.face;
  switch (b.kind) {
    case "none": break;
    case "lead": glow(x, y, 12, "#ffd34d", 0.7); fxAim("lead", x, y, 7.4, b.vx, b.vy); break;
    case "tri": case "tris": { const e = Math.min(1, b.life / 12, b.t / 5); glow(x, y, 20, "#4ce0c4", 0.6 * e); fx("square", x, y, 24 * e, { r: t * 0.36 * (b.vx < 0 ? -1 : 1), a: 0.95 }); break; }
    case "bigpen": glow(x, y, 40, "#ffc832", 0.8); ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(60,58,90,0.7)"; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i < 12; i++) { const X = x - d * (16 + i * 6), Y = y + Math.sin(i * 1.3 + b.t * 0.7) * 5; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.restore(); fxAim("pencil", x, y, 20 + Math.sin(t * 0.8), b.vx, b.vy); break;
    case "ride": glow(x, y, 56, "#ffc832", 0.8); fx("fire", x - f * 44, y + 2, 34, { d: f, W: 60 + Math.sin(t) * 7 }); fx("pencil", x, y + 4, 24, { d: f, r: player.vy * 0.06 }); break;
    case "dome": { const X = player.x + 6 - cam.x, B = player.y + player.h, k = ease(Math.min(1, b.t / 12)), e = b.life < 50 && (b.life >> 2) % 2 ? 0.4 : 1; ctx.save(); ctx.globalAlpha *= e; glow(X, B - 16, 58, "#4ce0c4", 0.45); disc(X, B - 12, 40 * k); ctx.fillStyle = "rgba(120,244,220,0.14)"; ctx.fill(); ctx.strokeStyle = "rgba(200,255,240,0.8)"; ctx.lineWidth = 1.3; ctx.stroke(); for (const s of [0, 1]) at(X, B - 12, t * 0.02 + s * Math.PI, () => fx("proto", 0, -21 * k, 42 * k, { a: 0.55 })); ctx.restore(); break; }
    case "capr": if (b.t >= b.t0 && !b.fall) break; glow(x, y, 22, "#ffd34d", 0.5); fx("cap", x, y, 19, { r: b.fall ? Math.sin(b.t * 0.12 + b.i) * 0.5 : b.t * 0.3 }); if (b.t % 5 === 0) parts.push({ x: x + cam.x + rnd(-8, 8), y, vx: rnd(-0.5, 0.5), vy: 0.6, life: 30, max: 30, color: RAIN[b.i % 6], size: 1.8, keep: true }); break;
    case "back": glow(x, y, 18, "#4ce0c4", 0.9); star(x, y, 7, 3, 4, t * 0.3); paint(cel(["#ffffff", "#98f4dc", "#18a0a0"], x, y - 7, x, y + 7), 1); break;
    default: return false;
  }
  return true;
}
/* 파츠 그림 (캡슐과 메뉴에 써요) */
const PIMG = { head: "head", body: "body", arm: "fa", leg: "leg" };
function partIcon(set, k, x, y, h, off, rot) { // h: 긴 쪽 길이
  const n = `h_${set}_${PIMG[k]}`, im = ART[n]; if (!im) return; if (!off) glow(x, y, h * 0.75, ARMORS[set].col, 0.4); ico(n, x, y, im.width > im.height ? h * im.height / im.width : h, 1, rot || 0, off ? "#51488a" : null);
}
function drawTube(x, b, h, col, fn) { // 아머 캡슐: 빛기둥, 유리관, 안에 든 물건
  const g = ctx.createLinearGradient(0, b - h * 2.4, 0, b); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.42)); ctx.fillStyle = g; ctx.fillRect(x - h * 0.26, b - h * 2.4, h * 0.52, h * 2.4); glow(x, b - h * 0.5, h * 0.95 + Math.sin(frame * 0.1) * 3, col, 0.75);
  ico("i_tube", x, b - h / 2, h); fn(); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(x - h * 0.145, b - h * 0.74, h * 0.035, h * 0.46);
}
function drawCapsule(k, x, y) { // 스테이지에 숨은 캡슐
  const [set, pk] = PART_AT[k.id], col = ARMORS[set].col, b = k.y + k.h; drawTube(x, b + 1, 40, col, () => partIcon(set, pk, x, b - 19 + Math.sin(frame * 0.07) * 1.4, 15));
  if (frame % 9 === 0) parts.push({ x: x + cam.x + rnd(-9, 9), y: b - 4, vx: 0, vy: -rnd(0.5, 1.2), life: 40, max: 40, color: col, size: 1.4, keep: true });
}

/* ============ 파츠를 얻은 화면 ============ */
function updateGetPart(t) { if (st > 60 && (ok() || t)) { state = "play"; player.inv = Math.max(player.inv, 60); prevKeys.shoot = prevKeys.jump = true; sfx.select(); } }
function rays(x, y, col, k) { for (let i = 0; i < 12; i++) at(x, y, i / 12 * TAU + frame * 0.006, () => { poly([[20, -2], [180, -13], [180, 13], [20, 2]]); ctx.fillStyle = rgba(col, 0.1 * k); ctx.fill(); }); }
/* 큰 그림: 지금 고른 주인공이 아머를 입은 모습을 그대로 크게 보여 줘요 */
function armorArt(set, x, y, h, off) {
  const A = ARMORS[set]; if (!A) return heroArt(x, y, h); if (!rigReady()) return false; const o = OV, g = { set, full: true }; for (const k of PKEYS) g[k] = true; if (off) OV = "#3a3074";
  show("big" + set, x - h * 0.02, y - h * 0.03, h / 41, { hero: HERO.id, pose: "idle", weapon: "buster", wear: g, shootAnim: 0, awake: 0 }, 1.2, 0); OV = o; return true;
}
function drawGetPart() {
  const [set, k] = PART_AT[gotPart], nova = novaOpen(), W = nova ? "nova" : set, A = ARMORS[W], S = ARMORS[set], n = partN(set), full = n === 4, open = ease(clamp((st - 26) / 26, 0, 1)), wear = ease(clamp((st - 78) / 20, 0, 1));
  space(0.8); rays(66, 118, A.col, 0.6 + open); glow(66, 118, 110, A.col, 0.55);
  if (full && wear > 0) { ctx.globalAlpha = wear; armorArt(W, 66, 220, 200 + (1 - wear) * 20); ctx.globalAlpha = 1; }
  else {
    if (open < 1) { ctx.globalAlpha = 1 - open; drawTube(66, 208, 158, S.col, () => {}); ctx.globalAlpha = 1; } else { disc(66, 204, 46, 8); ctx.fillStyle = "rgba(8,4,26,0.5)"; ctx.fill(); for (let i = 0; i < 3; i++) { ctx.strokeStyle = rgba(S.col, 0.6 - i * 0.18); ctx.lineWidth = 1.4; disc(66, 204, 40 - i * 11 + Math.sin(frame * 0.08) * 2, 7 - i * 2); ctx.stroke(); } }
    const h = lerp(58, 104, open), y = 118 + Math.sin(frame * 0.05) * 3; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + frame * 0.02, r = 66 + Math.sin(frame * 0.05 + i) * 6; glow(66 + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.75, 5, lite(S.col, 0.5), open); } partIcon(set, k, 66, y, h, false, Math.sin(frame * 0.03) * 0.06);
  }
  if (st > 26 && st < 40) { ctx.fillStyle = `rgba(255,255,255,${(40 - st) / 14 * 0.85})`; full(); }
  T(full ? "아머 완성!" : "파츠 획득!", 186, 12, { size: 23, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(`${S.name} · ${PNAME[k]}`, 186, 41, { size: 13.5, align: "center", color: lite(S.col, 0.55) });
  PKEYS.forEach((q, i) => { const x = 143.5 + i * 28.4, on = hasPart(set, q); panel(x - 13, 60, 26, 28, q === k, S.col); partIcon(set, q, x, 74, 20, !on); });
  panel(124, 94, 125, 21, false); T(S.fx[k], 186.5, 99.5, { size: 10, align: "center", color: "#fff3bd", max: 118 });
  if (full) { panel(124, 119, 125, 46, true, A.col); T(`새 기술 · ${A.skill}`, 186, 124, { size: 12, align: "center", color: "#ffffff", max: 118 }); T("위 + 기술", 186, 139, { size: 12, align: "center", color: "#ffd34d" }); T(A.sdesc, 186, 153.5, { size: 8.4, align: "center", color: "#d8ccf4", max: 118 }); if (nova) T("두 아머가 합쳐져 졸업 아머가 됐어요!", 186, 169, { size: 8.6, align: "center", color: "#ffd34d", max: 126 }); }
  else { glow(186, 172, 40, S.col, 0.5); disc(186, 193, 22, 4); ctx.fillStyle = "rgba(8,4,26,0.5)"; ctx.fill(); show("gotpart", 186, 193, 1.55, { pose: "run", weapon: "buster", wear: gearFor(set), white: st > 26 && st < 42 && (st >> 1) % 2 }, 1.4, 0); T(`${4 - n}개 더 모으면 완성!`, 186, 121, { size: 10, align: "center", color: "#d8c8ff", max: 124 }); }
  if (st > 60 && (frame >> 4) % 2) T("눌러서 계속", 186, 206, { size: 9, align: "center", color: "#b8acd8" });
}
/* ============ 아머 고르기 화면 ============ */
const WEARS = ["base", "meteor", "aurora", "nova"]; let wearSel = 0;
const canWear = s => s === "base" || (s === "nova" ? novaOpen() : partN(s) > 0);
function openArmor() { state = "armor"; st = 0; menuIdx = 0; wearSel = Math.max(0, WEARS.indexOf(save.wear)); sfx.select(); }
function updateArmor(t) {
  if (edge("left")) { wearSel = (wearSel + 3) % 4; sfx.menu(); } if (edge("right")) { wearSel = (wearSel + 1) % 4; sfx.menu(); } if (edge("up") || edge("down")) { menuIdx = 1 - menuIdx; sfx.menu(); }
  let go = ok(); if (t && t.y < 28) { wearSel = clamp(Math.floor((t.x - 4) / 62), 0, 3); sfx.menu(); return; } if (t && t.y > 188 && t.x > 118) { menuIdx = t.x > 212 ? 1 : 0; go = true; }
  if (!go || st < 12) return; if (menuIdx === 1) { state = "select"; st = 0; sfx.menu(); return; }
  const w = WEARS[wearSel]; if (!canWear(w)) { sfx.buzz(); say(w === "nova" ? "파츠 여덟 개를 모두 모아야 해요" : "아직 찾은 파츠가 없어요", "#ff9ab0"); return; }
  save.wear = w; calcAR(); writeSave(); sfx.win(); say(w === "base" ? "기본 모습으로!" : ARMORS[w].name + " 장착!", "#ffd34d"); flash = 0.4;
}
function drawArmor() {
  const w = WEARS[wearSel], A = ARMORS[w], col = A ? A.col : HERO.col, open = canWear(w), n = A ? partN(w) : 4; space(0.2); glow(60, 120, 100, col, 0.5); if (open) rays(60, 120, col, 0.7);
  WEARS.forEach((s, i) => { panel(4 + i * 62, 6, 60, 19, i === wearSel, ARMORS[s] ? ARMORS[s].col : HERO.col); T((canWear(s) ? "" : "🔒 ") + (ARMORS[s] ? ARMORS[s].name : "기본"), 34 + i * 62, 10.5, { size: 10, align: "center", color: i === wearSel ? "#fff" : save.wear === s ? "#6aff9a" : "#b8acd8", max: 55 }); });
  armorArt(w, 56, 212, 176, !open); if (A) T(A.style, 58, 214, { size: 9, align: "center", color: lite(col, 0.55), max: 112 }); if (open) { glow(100, 190, 24, col, 0.6); show("wear" + w, 100, 206, 1.15, { pose: (frame >> 7) % 3 === 2 ? "idle" : "run", weapon: "buster", shootAnim: (frame >> 6) % 3 === 1 ? 9 : 0, wear: A ? gearFor(w) : NOGEAR }, 1.4, 0); }
  if (!A) { T(`${HERO.name} · ${HERO.wname}`, 184, 40, { size: 12, align: "center", color: "#ffe9a8", max: 128 }); ["섬마다 숨은 캡슐에", "아머 파츠가 하나씩 있어요.", "네 개를 모으면 아머 완성!", "새 기술도 쓸 수 있어요."].forEach((s, i) => T(s, 184, 70 + i * 18, { size: 10.5, align: "center", color: "#d8ccf4", max: 128 })); T(`찾은 파츠 ${save.parts.length}/8`, 184, 156, { size: 12, align: "center", color: "#ffd34d" }); }
  else {
    PKEYS.forEach((k, i) => { const y = 31 + i * 29, on = hasPart(w, k), id = partHome(w, k), b = BOSSES.find(q => q.id === id); panel(118, y, 132, 27, false); partIcon(w, k, 131, y + 13.5, 20, !on); T(PNAME[k], 145, y + 3.5, { size: 9.5, color: on ? "#ffffff" : "#8a7ec0" }); T(on ? A.fx[k] : b ? `${b.name}의 섬에 숨어 있어요` : "파츠 여덟 개를 모두 모으면", 145, y + 15, { size: 8.5, color: on ? "#fff3bd" : "#8a7ec0", max: 102 }); });
    panel(118, 148, 132, 34, n === 4, col); T(`기술 · ${n === 4 ? A.skill : "???"}`, 184, 152, { size: 10.5, align: "center", color: n === 4 ? "#ffffff" : "#8a7ec0" }); T(n === 4 ? "위 + 기술 · " + A.sdesc : w === "nova" ? "연필과 삼각자를 모두 완성하면 열려요" : `파츠 ${n}/4`, 184, 167, { size: 8.5, align: "center", color: n === 4 ? "#ffd34d" : "#8a7ec0", max: 124 });
  }
  panel(118, 190, 90, 20, menuIdx === 0); T(save.wear === w ? "입고 있어요" : "입기", 163, 194.5, { size: 11, align: "center", color: open ? "#fff" : "#8a7ec0" }); panel(212, 190, 38, 20, menuIdx === 1); T("◀ 뒤로", 231, 195, { size: 9.5, align: "center" });
}
