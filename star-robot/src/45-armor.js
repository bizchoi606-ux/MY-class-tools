/* ============ 파츠를 모아 완성하는 아머 ============
   스테이지마다 캡슐이 하나씩 숨어 있어요. 네 개를 모으면 아머가 완성되고 새 기술(위 + 발사)이 생겨요. */
const PKEYS = ["head", "body", "arm", "leg"], PNAME = { head: "머리", body: "몸통", arm: "팔", leg: "다리" };
const ARMORS = {
  meteor: { name: "유성 아머", style: "묵직한 힘 · 돌격형", col: "#4aa8ff", art: "a_meteor", skill: "유성 낙하", sdesc: "솟구쳤다가 유성처럼 쿵!", cd: 420,
    fx: { head: "별빛 게이지가 두 배로 차요", body: "맞았을 때 피해가 절반이에요", arm: "쌍발포! 모아 쏘면 거대 유성", leg: "적을 들이받는 돌진 대시 두 번" } },
  aurora: { name: "오로라 아머", style: "날쌘 비행 · 관통형", col: "#d08aff", art: "a_aurora", skill: "오로라 물결", sdesc: "빛의 벽이 양옆으로 퍼져요", cd: 480,
    fx: { head: "무기 에너지가 저절로 차요", body: "8초마다 한 번 막아 주는 보호막", arm: "적을 꿰뚫는 빛침과 유도별", leg: "빠른 발, 공중 점프 +1, 활공" } },
  nova: { name: "초신성 아머", style: "태양의 왕 · 만능형", col: "#ffc93c", art: "a_nova", skill: "초신성", sdesc: "화면 가득 별빛 대폭발!", cd: 720,
    fx: { head: "별빛 2배와 에너지 회복", body: "피해 절반에 보호막까지", arm: "세 갈래 불꽃, 거대 유성, 유도별", leg: "돌진, 활공, 공중 점프 전부" } },
};
const PART_AT = { fire: ["meteor", "leg"], ice: ["meteor", "body"], bolt: ["meteor", "arm"], wind: ["meteor", "head"], water: ["aurora", "leg"], leaf: ["aurora", "body"], rock: ["aurora", "arm"], shadow: ["aurora", "head"] };
const partHome = (set, k) => Object.keys(PART_AT).find(id => PART_AT[id][0] === set && PART_AT[id][1] === k);
const novaOpen = () => Object.keys(PART_AT).every(id => save.parts.includes(id));
const hasPart = (set, k) => set === "nova" ? novaOpen() : save.parts.includes(partHome(set, k));
const partN = set => PKEYS.filter(k => hasPart(set, k)).length;
const gearFor = set => { const g = { set, full: false }; if (ARMORS[set]) { for (const k of PKEYS) g[k] = hasPart(set, k); g.full = PKEYS.every(k => g[k]); } return g; };
const NOGEAR = { set: "base" }; let AR = NOGEAR;
const calcAR = () => { AR = gearFor(save.wear); };
const pw = (set, k) => (AR.set === set || AR.set === "nova") && AR[k]; // 그 파츠의 힘이 지금 켜져 있나요?
const airDashes = () => pw("meteor", "leg") ? 2 : 1;

const airJumps = () => (has("double") ? 1 : 0) + (pw("aurora", "leg") ? 1 : 0);
/* 팔 파츠: 아머마다 보통 쏘기가 달라요 */
function armorShot(q) {
  const p = player, n = k => pBullets.filter(b => b.kind === k).length, S = AR.set;
  if (S === "meteor") { if (n("slug") > 2) return; for (const d of [-3.4, 3.4]) pb({ kind: "slug", wk: "buster", x: q.x - 5, y: q.y - 4 + d, w: 11, h: 7, vx: q.f * 4.7, dmg: 1, life: 80 }); p.vx -= q.f * 0.5; sfx.mid(); }
  else if (S === "aurora") { if (n("needle") > 4) return; pb({ kind: "needle", wk: "buster", x: q.x - 10, y: q.y - 2.5, w: 22, h: 5, vx: q.f * 7.6, dmg: 1, pierce: true, life: 60 }); sfx.shoot(); }
  else { if (n("flare") > 5) return; for (const v of [-0.95, 0, 0.95]) pb({ kind: "flare", wk: "buster", x: q.x - 5, y: q.y - 5, w: 10, h: 9, vx: q.f * 5, vy: v, dmg: 1, life: 70 }); sfx.shoot(); }
  p.shootAnim = 16; p.muzzle = 5;
}
const ramStart = p => { if (pw("meteor", "leg")) { pb({ kind: "ram", wk: "armor", x: p.x, y: p.y, w: 26, h: 21, vx: 0, dmg: 3, bd: 1, pierce: true, ghost: true, life: 30, charged: true }); shockRing(p.x + 6, p.y + 10, AR.set === "nova" ? "#ff9a3a" : "#5cc8ff", 18); } };
let gotPart = null;
function getPart(id) {
  const [set] = PART_AT[id], had = novaOpen(); save.parts.push(id); if (save.wear === "base" || !ARMORS[save.wear]) save.wear = set; if (!had && novaOpen()) save.wear = "nova"; calcAR(); player.airDash = airDashes(); writeSave();
  gotPart = id; state = "getpart"; st = 0; toast = null; sfx.win(); if (partN(set) === 4) ach("armor1"); if (novaOpen()) ach("armor2");
}
/* 아머가 완성되면 쓰는 기술 */
function armorSkill() {
  const p = player, A = ARMORS[AR.set], cx = p.x + p.w / 2, base = p.y + p.h; p.skCd = A.cd; p.charge = 0; say(A.skill + "!", lite(A.col, 0.4)); flash = 0.35;
  if (AR.set === "meteor") { p.met = 1; p.dash = 0; setH(p, 21); sfx.big(); shockRing(cx, base - 10, "#8fd8ff", 40); }
  else if (AR.set === "aurora") { for (const d of [-1, 1]) for (const v of [2, 3.2, 4.4]) pb({ kind: "aurora", wk: "armor", x: cx - 9, y: base - 100, w: 18, h: 100, vx: d * v, dmg: 3, bd: 3, pierce: true, ghost: true, charged: true, life: 66 }); sfx.sonic(); sfx.big(); shockRing(cx, base - 10, "#ffb0f4", 70); }
  else { flash = 1; shake = 18; hitStop(6); pb({ kind: "nova", wk: "armor", x: cam.x, y: 0, w: SW, h: SH, vx: 0, dmg: 9, bd: 6, pierce: true, ghost: true, charged: true, life: 14, cx, cy: base - 11 }); rings(cx, base - 11, "#ffd34d"); rings(cx, base - 11, "#ff7a3a"); shockRing(cx, base - 11, "#ffffff", 160); sfx.mega(); eBullets = []; }
}
function tickArmor(p) {
  if (p.skCd > 0 && --p.skCd === 0) { sfx.full(); shockRing(p.x + 6, p.y + 10, ARMORS[AR.set] ? ARMORS[AR.set].col : "#fff", 22); }
  if (p.shCd > 0) p.shCd--; if (pw("aurora", "head") && frame % 45 === 0) for (const w of unlocked()) if (w !== "buster") energy[w] = Math.min(28, energy[w] + 1);
}
/* 유성 낙하: 솟구쳤다가 내려꽂혀요 */
function meteorMove(p) {
  p.met++; p.inv = Math.max(p.inv, 6); if (p.met < 15) { p.vy = -5.4; p.vx = 0; } else { p.vy = 7.4; p.vx = p.face * 1.4; }
  if (p.met === 15) { sfx.wind(); pb({ kind: "comet", wk: "armor", x: p.x - 9, y: p.y, w: 30, h: 26, dmg: 5, bd: 3, pierce: true, ghost: true, charged: true, life: 90 }); }
  if (frame % 2) ghosts.push(ghostOf(p)); if (p.met > 110) p.met = 0;
}
function meteorLand(p) {
  p.met = 0; p.inv = Math.max(p.inv, 40); pBullets = pBullets.filter(b => b.kind !== "comet"); const x = p.x + 6, y = p.y + p.h; shake = 16; hitStop(5); sfx.stomp(); sfx.boom(); boom(x, y - 6, 2); shockRing(x, y - 4, "#8fd8ff", 80); p.squash = 0.3;
  for (const d of [-1, 1]) pb({ kind: "quake", wk: "armor", x: x - 10 + d * 8, y: y - 26, w: 20, h: 26, vx: d * 4.2, dmg: 4, bd: 3, pierce: true, ghost: true, charged: true, life: 30 }); burst(x, y - 4, stage.th.blk[0], 14, 3.4, { chunk: true });
}
function armorCharged(q) { // 팔 파츠: 모아 쏘기가 달라져요
  const big = pw("meteor", "arm"); if (big) pb({ kind: "meteor", wk: "buster", x: q.x - 14, y: q.y - 15, w: 34, h: 28, vx: q.f * 5.2, dmg: 7, pierce: true, charged: true, heavy: true, life: 80 });
  if (pw("aurora", "arm")) for (const v of [-2.6, 2.6]) pb({ kind: "wisp", wk: "buster", x: q.x - 5, y: q.y - 5, w: 10, h: 10, vx: q.f * 3.2, vy: v, dmg: 2, mid: true, ghost: true, life: 110 });
  return big;
}
function steerWisp(b) { // 가장 가까운 적을 따라가요
  let best = null, bd = 150; const cx = b.x + 5, cy = b.y + 5; for (const e of boss && !boss.dead && boss.vis && !boss.intro ? [boss] : enemies) { if (e.invul || e.dead) continue; const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy); if (d < bd) { bd = d; best = e; } }
  if (best) { const a = Math.atan2(best.y + best.h / 2 - cy, best.x + best.w / 2 - cx); b.vx = lerp(b.vx, Math.cos(a) * 4.4, 0.12); b.vy = lerp(b.vy, Math.sin(a) * 4.4, 0.12); } else b.vy *= 0.94;
}
function drawArmorShot(b, x, y, d, t) {
  switch (b.kind) {
    case "slug": glow(x, y, 14, "#3aa0ff", 0.9); blob([[x + d * 7, y], [x + d * 3, y - 3.6], [x - d * 5, y - 3.2, 1], [x - d * 9, y, 1], [x - d * 5, y + 3.2, 1], [x + d * 3, y + 3.6]]); paint("#4f9aff", 1, "#12308a"); disc(x + d * 2.6, y, 2.4, 1.9); paint("#e0ffff", 0); break;
    case "needle": glow(x, y, 13, "#ff8ae8", 0.85); poly([[x + d * 13, y], [x + d * 2, y - 2.4], [x - d * 13, y], [x + d * 2, y + 2.4]]); paint("#ffb0f4", 0.8, "#8a2ac0"); ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 7, y - 0.5, 14, 1); break;
    case "flare": { const w = Math.sin(t * 0.9 + b.y) * 1.2; glow(x, y, 16, "#ff6a1f", 0.95); blob([[x + d * 6, y], [x + d, y - 4.8], [x - d * 6, y - 3 + w, 1], [x - d * 4, y], [x - d * 11, y + w, 1], [x - d * 4, y + 2], [x - d * 6, y + 4 - w, 1], [x + d, y + 4.8]]); paint("#ff6a1f", 1, "#8a1408"); disc(x + d * 1.4, y, 3, 2.7); paint("#ffe27a", 0); break; }
    case "ram": { const f = player.face, c = AR.set === "nova" ? ["#fff3bd", "#ff8a2a"] : ["#e0ffff", "#3aa0ff"], a = ctx.globalAlpha; glow(x, y, 26, c[1], 0.8); ctx.globalAlpha = a * 0.7; blob([[x + f * 15, y + 2], [x + f * 7, y - 10], [x - f * 16, y - 9 + Math.sin(t) * 2, 1], [x - f * 4, y], [x - f * 16, y + 10 + Math.cos(t) * 2, 1], [x + f * 7, y + 11]]); ctx.strokeStyle = c[0]; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = rgba(c[1], 0.35); ctx.fill(); ctx.globalAlpha = a; break; }
    case "meteor": glow(x, y, 46, "#3aa0ff", 0.95); { const w = Math.sin(t * 0.8) * 1.6; blob([[x + d * 17, y], [x + d * 6, y - 13], [x - d * 8, y - 10 + w, 1], [x - d * 5, y - 4], [x - d * 28, y - w, 1], [x - d * 5, y + 4], [x - d * 8, y + 10 - w, 1], [x + d * 6, y + 13]]); paint("#3a8aff", 1.5, "#12308a"); disc(x + d * 4, y, 10.4, 10); paint("#8ff0ff", 0); star(x + d * 4.6, y, 8.4, 3.8, 5, t * 0.35 * d); paint("#ffffff", 0); } break;
    case "wisp": glow(x, y, 15, "#ff8ae8", 0.9); star(x, y, 6, 2.6, 4, t * 0.25); paint(cel(["#ffffff", "#ffb0f4", "#a04ae0"], x, y - 6, x, y + 6), 1); break;
    case "aurora": { const a = ctx.globalAlpha; ctx.globalAlpha = a * Math.min(1, b.life / 16) * 0.85; const bt = b.y + b.h, X = q => x + Math.sin(t * 0.2 + q * 6) * 6 * (0.3 + q), g = ctx.createLinearGradient(0, bt, 0, b.y - 6); g.addColorStop(0, "#e8fff6"); g.addColorStop(0.25, "#7affd8"); g.addColorStop(0.6, "#b48cff"); g.addColorStop(1, "rgba(255,138,232,0)");
      for (const [w, f] of [[11, g], [4, "rgba(255,255,255,0.7)"]]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) ctx.lineTo(X(i / 12) - w * (1 - i / 15), bt - i / 12 * b.h * (w > 5 ? 1 : 0.8)); for (let i = 12; i >= 0; i--) ctx.lineTo(X(i / 12 + 0.16) + w * (1 - i / 15), bt - i / 12 * b.h * (w > 5 ? 1 : 0.8)); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); } glow(x, bt - 4, 20, "#7affd8", 0.7); glow(x, y, 50, "#c08cff", 0.5); ctx.globalAlpha = a; break; }
    case "comet": glow(x, y, 48, "#5cc8ff", 0.95); blob([[x - 13, y + 2], [x - 10, y + 14], [x, y + 19], [x + 10, y + 14], [x + 13, y + 2], [x + 6 - player.face * 3, y - 30, 1], [x - player.face * 6, y - 14], [x - 6 - player.face * 3, y - 34, 1]]); ctx.globalAlpha *= 0.6; paint(cel(["#ffffff", "#5cc8ff", "#2a56d8"], x, y + 18, x, y - 30), 1.4); ctx.globalAlpha /= 0.6; break;
    case "quake": glow(x, b.y + b.h - 6, 26, "#5cc8ff", 0.8); for (let i = 0; i < 3; i++) { const h = 24 - i * 6; poly([[x - d * (i * 7 + 4) - 4, b.y + b.h], [x - d * (i * 7) + d * 2, b.y + b.h - h], [x - d * (i * 7 + 4) + 5, b.y + b.h]]); paint(cel(["#ffffff", "#8fe0ff", "#2a7ae0"], x, b.y, x, b.y + b.h), 1.1); } break;
    case "nova": { const k = 1 - b.life / 14, X = b.cx - cam.x; for (const [r, c] of [[1, "#ff7a2a"], [0.8, "#ffd34d"], [0.55, "#ffffff"]]) { ctx.globalAlpha = (1 - k) * 0.7; disc(X, b.cy, 30 + 210 * k * r); ctx.fillStyle = c; ctx.fill(); } ctx.globalAlpha = 1; break; }
    default: return false;
  }
  return true;
}
/* 파츠 그림 (캡슐과 메뉴에 써요) */
function partIcon(k, x, y, s, col, off) {
  const C = off ? ["#6a62a0", "#443c78", "#2c2558"] : [lite(col, 0.65), col, dark(col, 0.45)], gem = off ? "#5a5290" : "#ffffff";
  at(x, y, 0, () => {
    if (k === "head") { blob([[-5, 4.6, 1], [-5.6, -1], [-2.6, -5], [2.4, -5.2], [5.4, -1.4], [5.4, 1.4, 1], [1.4, 1.2, 1], [1, 4.8, 1]]); paint(cel(C, 0, -5, 0, 5), 1.1); poly([[-4.4, -3], [-9, -7.4], [-2, -5]]); paint(C[1], 0.9); ctx.fillStyle = gem; ctx.fillRect(1.4, -1.8, 3.6, 1.6); }
    else if (k === "body") { blob([[-6.6, -4.4, 1], [-2, -5], [0, -3.4], [2, -5], [6.6, -4.4, 1], [5, 1], [2.6, 5.4, 1], [-2.6, 5.4, 1], [-5, 1]]); paint(cel(C, 0, -5, 0, 5), 1.1); star(0, 0, 2.6, 1.1); ctx.fillStyle = gem; ctx.fill(); }
    else if (k === "arm") { blob([[-7, -2.4], [-3, -4.4], [2.4, -4], [7.4, -3, 1], [7.4, 3, 1], [2.4, 4], [-3, 4.4], [-7, 2.4]]); paint(cel(C, 0, -4, 0, 4), 1.1); disc(6.4, 0, 1.4, 2.2); ctx.fillStyle = gem; ctx.fill(); ctx.fillStyle = C[2]; ctx.fillRect(-2.6, -4, 1.4, 8); }
    else { blob([[-3.4, -6, 1], [2, -6, 1], [2.6, 0.6], [7, 3.4], [7.2, 5.8, 1], [-4.6, 5.8, 1], [-4, 0]]); paint(cel(C, -3, -6, 3, 6), 1.1); poly([[-3.6, 1], [-8, -2.4], [-3.8, -2]]); paint(C[1], 0.9); ctx.fillStyle = gem; ctx.fillRect(-2, -3.6, 3, 1.4); }
  }, s);
}
function drawCapsule(k, x, y) { // 스테이지에 숨은 캡슐
  const [set, pk] = PART_AT[k.id], col = ARMORS[set].col, b = k.y + k.h; const g = ctx.createLinearGradient(0, b - 90, 0, b); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.45)); ctx.fillStyle = g; ctx.fillRect(x - 11, b - 90, 22, 90); glow(x, b - 14, 36 + Math.sin(frame * 0.1) * 5, col, 0.8);
  rrect(x - 9, b - 28, 18, 25, 7); ctx.fillStyle = rgba(lite(col, 0.6), 0.35); ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.1; ctx.stroke(); partIcon(pk, x, b - 15 + Math.sin(frame * 0.07) * 1.6, 0.85, col); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(x - 6.4, b - 24, 1.6, 13);
  for (const yy of [b - 5, b - 31]) { rrect(x - 11, yy, 22, 5, 1.6); paint(cel(["#e8ecff", "#7f88c0", "#3a3f78"], 0, yy, 0, yy + 5), 1.1); } if (frame % 9 === 0) parts.push({ x: x + cam.x + rnd(-9, 9), y: b - 4, vx: 0, vy: -rnd(0.5, 1.2), life: 40, max: 40, color: col, size: 1.4, keep: true });
}

/* ============ 파츠를 얻은 화면 ============ */
function updateGetPart(t) { if (st > 50 && (ok() || t)) { state = "play"; player.inv = Math.max(player.inv, 60); prevKeys.shoot = prevKeys.jump = true; sfx.select(); } }
function rays(x, y, col, k) { for (let i = 0; i < 12; i++) at(x, y, i / 12 * TAU + frame * 0.006, () => { poly([[20, -2], [180, -13], [180, 13], [20, 2]]); ctx.fillStyle = rgba(col, 0.1 * k); ctx.fill(); }); }
function armorArt(set, x, y, h, off) {
  const A = ARMORS[set]; if (!A) return drawArt("pose", x, y, h, artCol()); const k = A.art + "_0"; if (!ART[k]) return false;
  if (!off) return drawArt(k, x, y, h); const c = sprPix(k, 300, null, "#3a3074"); if (!c) return false; const w = c.width / c.height * h; ctx.drawImage(c, x - w / 2, y - h, w, h); return true;
}
function drawGetPart() {
  const [set, k] = PART_AT[gotPart], nova = novaOpen(), A = ARMORS[nova ? "nova" : set], e = ease(clamp(st / 30, 0, 1)), n = partN(set); space(0.8); rays(66, 116, A.col, e); glow(66, 116, 100, A.col, 0.55 * e);
  armorArt(nova ? "nova" : set, 66 - (1 - e) * 120, 218, 206, n < 4 && !nova); if (n < 4) partIcon(k, 66, 112 + Math.sin(frame * 0.06) * 3, 3.6 * (st < 40 ? e : 1), A.col);
  T(n === 4 ? "아머 완성!" : "파츠 획득!", 186, 14, { size: 22, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(ARMORS[set].name, 186, 44, { size: 15, align: "center", color: lite(ARMORS[set].col, 0.5) });
  PKEYS.forEach((q, i) => { const x = 144 + i * 28, on = hasPart(set, q); panel(x - 12, 64, 24, 24, q === k, ARMORS[set].col); partIcon(q, x, 76, 1.05, ARMORS[set].col, !on); });
  T(`${PNAME[k]} 파츠`, 186, 96, { size: 12, align: "center", color: "#ffffff" }); T(ARMORS[set].fx[k], 186, 112, { size: 10, align: "center", color: "#fff3bd", max: 128 });
  if (n === 4) { panel(122, 130, 128, 44, true, A.col); T(`새 기술 · ${A.skill}`, 186, 135, { size: 12, align: "center", color: "#ffffff", max: 120 }); T("위 + 발사", 186, 150, { size: 13, align: "center", color: "#ffd34d" }); T(A.sdesc, 186, 165, { size: 8, align: "center", color: "#d8ccf4", max: 122 }); if (nova) T("두 아머가 합쳐져 초신성 아머가 됐어요!", 186, 180, { size: 9, align: "center", color: "#ffd34d", max: 130 }); }
  else { glow(186, 176, 34, ARMORS[set].col, 0.5); show("gotpart", 186, 198, 1.5, { pose: "run", weapon: "buster", wear: gearFor(set) }, 1.4, 0); }
  if (n < 4) T(`${4 - n}개 더 모으면 아머가 완성돼요`, 186, 130, { size: 9.5, align: "center", color: "#d8c8ff", max: 128 });
  if (st > 50 && (frame >> 4) % 2) T("눌러서 계속", 186, 204, { size: 9, align: "center", color: "#b8acd8" });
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
  const w = WEARS[wearSel], A = ARMORS[w], col = A ? A.col : "#ff8a2a", open = canWear(w), n = A ? partN(w) : 4; space(0.2); glow(60, 120, 100, col, 0.5); if (open) rays(60, 120, col, 0.7);
  WEARS.forEach((s, i) => { panel(4 + i * 62, 6, 60, 19, i === wearSel, ARMORS[s] ? ARMORS[s].col : "#ff8a2a"); T((canWear(s) ? "" : "🔒 ") + (ARMORS[s] ? ARMORS[s].name : "기본"), 34 + i * 62, 10.5, { size: 10, align: "center", color: i === wearSel ? "#fff" : save.wear === s ? "#6aff9a" : "#b8acd8", max: 55 }); });
  armorArt(w, 56, 212, 176, !open); if (A) T(A.style, 58, 214, { size: 9, align: "center", color: lite(col, 0.55), max: 112 }); if (open) { glow(100, 190, 24, col, 0.6); show("wear" + w, 100, 206, 1.15, { pose: (frame >> 7) % 3 === 2 ? "idle" : "run", weapon: "buster", shootAnim: (frame >> 6) % 3 === 1 ? 9 : 0, wear: A ? gearFor(w) : NOGEAR }, 1.4, 0); }
  if (!A) { T("별빛 버스터의 기본 모습", 184, 40, { size: 12, align: "center", color: "#ffe9a8", max: 128 }); ["스테이지마다 숨은 캡슐에", "아머 파츠가 하나씩 있어요.", "네 개를 모으면 아머 완성!", "새 기술도 쓸 수 있어요."].forEach((s, i) => T(s, 184, 70 + i * 18, { size: 10.5, align: "center", color: "#d8ccf4", max: 128 })); T(`찾은 파츠 ${save.parts.length}/8`, 184, 156, { size: 12, align: "center", color: "#ffd34d" }); }
  else {
    PKEYS.forEach((k, i) => { const y = 31 + i * 29, on = hasPart(w, k), id = partHome(w, k), b = BOSSES.find(q => q.id === id); panel(118, y, 132, 27, false); partIcon(k, 131, y + 13.5, 1.05, col, !on); T(PNAME[k], 145, y + 3.5, { size: 9.5, color: on ? "#ffffff" : "#8a7ec0" }); T(on ? A.fx[k] : b ? `${b.name} 스테이지에 숨어 있어요` : "파츠 여덟 개를 모두 모으면", 145, y + 15, { size: 8.5, color: on ? "#fff3bd" : "#8a7ec0", max: 102 }); });
    panel(118, 148, 132, 34, n === 4, col); T(`기술 · ${n === 4 ? A.skill : "???"}`, 184, 152, { size: 10.5, align: "center", color: n === 4 ? "#ffffff" : "#8a7ec0" }); T(n === 4 ? "위 + 발사 · " + A.sdesc : w === "nova" ? "유성과 오로라를 모두 완성하면 열려요" : `파츠 ${n}/4`, 184, 167, { size: 8.5, align: "center", color: n === 4 ? "#ffd34d" : "#8a7ec0", max: 124 });
  }
  panel(118, 190, 90, 20, menuIdx === 0); T(save.wear === w ? "입고 있어요" : "입기", 163, 194.5, { size: 11, align: "center", color: open ? "#fff" : "#8a7ec0" }); panel(212, 190, 38, 20, menuIdx === 1); T("◀ 뒤로", 231, 195, { size: 9.5, align: "center" });
}
