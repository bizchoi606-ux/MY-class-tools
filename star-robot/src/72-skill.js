/* ============ 마나와 보스 기술 ============
   보스를 이기면 그 보스의 기술을 얻어요. 기술 버튼(D)을 누르면 마나를 쓰고 큰 기술이 나가요.
   마나는 천천히 차고, 졸개를 잡거나 파란 구슬을 주우면 더 빨리 차요. SKC = 한 번 쓸 때 드는 마나 */
const MANA = 100, SKC = { fire: 20, ice: 16, bolt: 22, wind: 20, water: 16, leaf: 28, rock: 24, shadow: 18 };
let mana = MANA, manaNo = 0, lifeT = 0;
const skills = () => unlocked().filter(w => w !== "buster");
const skCost = w => Math.round(SKC[w] * (has("saver") ? 0.7 : 1) * (HERO.save ? 0.75 : 1));
const pickSkill = () => { const l = skills(); return l.includes(save.skill) ? save.skill : l[l.length - 1] || null; };
function addMana(n) { if (skills().length) mana = Math.min(MANA, mana + n); }
function tickSkill(p) {
  if (frame % 3 === 0) addMana(pw("aurora", "head") ? 0.2 : 0.08);
  if (manaNo > 0) manaNo--; if (p.castCd > 0) p.castCd--; if (p.castT > 0 && --p.castT === 0) p.weapon = "buster";
}
function castSkill() {
  const p = player, w = p.skill; if (!w) { sfx.buzz(); say("보스를 이기면 그 기술을 쓸 수 있어요", "#ffd34d"); return; }
  if (p.castCd > 0) return; const orb = w === "leaf" && pBullets.filter(b => b.kind === "leafOrbit");
  if (orb && orb.length) { orb.forEach((b, i) => { b.kind = "leafShot"; b.vx = gunPos().f * (4 + (i % 3) * 0.5); b.vy = 0; b.life = 90; b.hits = new Set(); }); sfx.leaf(); p.shootAnim = 14; p.castCd = 14; return; }
  const c = skCost(w); if (mana < c) { sfx.buzz(); manaNo = 30; if (!(p.noTip > frame)) { p.noTip = frame + 240; say("마나가 모자라요", "#8fd0ff"); } return; }
  mana -= c; p.castCd = 20; p.castT = 26; p.weapon = w; p.charge = 0; p.shootAnim = 20; p.muzzle = 8; weaponMsg = 60; stat("skill");
  const g = gunPos(), O = WEAPONS[w].O; shake = Math.max(shake, 3); shockRing(p.x + 6, p.y + 10, O, 34); burst(g.x, g.y, O, 14, 2.6); skillShots(w, g);
}
function skillShots(w, g) {
  const p = player, f = g.f, mx = g.x, gy = g.y, cx = p.x + p.w / 2, base = p.y + p.h, S = o => pb(Object.assign({ wk: w, sk: 1, pierce: true, dmg: 3, bd: 2.2, s: 1 }, o));
  switch (w) {
    case "fire": for (let i = 0; i < 3; i++) { const s = 1.7 - i * 0.3; S({ kind: "flame", x: mx - 8 - i * f * 15, y: base - 15 * s, w: 13 * s, h: 15 * s, s, vx: f * 3.5, dmg: 3, life: 90 }); } sfx.fire(); sfx.big(); break;
    case "ice": for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) S({ kind: "ice", x: mx - 6, y: gy - 6, w: 12, h: 12, s: 1.45, vx: f * 4.6 * Math.cos(a), vy: 4.6 * Math.sin(a), dmg: 2, bd: 1.5, life: 80 }); sfx.ice(); break;
    case "bolt": S({ kind: "bolt", x: mx - 9, y: gy - 9, w: 18, h: 18, s: 1.5, vx: f * 5.6, life: 70 }); for (let i = 0; i < 3; i++) S({ kind: "skybolt", x: mx + f * (34 + i * 42) - 11, y: 0, w: 22, h: 12 * TILE, wait: 8 + i * 7, vx: 0, ghost: true, dmg: 4, life: 16 }); sfx.zap(); break;
    case "wind": for (const i of [0, 1]) S({ kind: "tornado", x: mx - 12 - f * i * 6, y: base - 44 + i * 6, w: 24, h: 40, s: 1.7 - i * 0.4, vx: f * (2.7 - i * 0.9), vy: -0.1, ghost: true, bd: 1.5, dmg: 2, life: 130 }); sfx.wind(); sfx.sonic(); break;
    case "water": for (let i = 0; i < 5; i++) S({ kind: "bubble", x: mx - 7, y: gy - 6, w: 14, h: 14, s: 1.35, vx: f * (1.5 + i * 0.75), vy: -1.2 - (i % 3) * 0.9, grav: 0.16, pierce: false, dmg: 2, bd: 1.5, life: 170 }); sfx.bubble(); break;
    case "leaf": for (let i = 0; i < 6; i++) S({ kind: "leafOrbit", a: i * TAU / 6, x: cx, y: gy, w: 12, h: 12, ghost: true, dmg: 2, bd: 1.4, life: 540 }); sfx.leaf(); break;
    case "rock": S({ kind: "rock", x: mx - 12, y: gy - 16, w: 24, h: 24, s: 1.75, vx: f * 2.9, vy: -4.2, grav: 0.17, pierce: false, dmg: 7, bd: 4, life: 200 }); sfx.big(); break;
    case "shadow": for (let i = 0; i < 3; i++) S({ kind: "ring", x: mx - 4, y: gy - 7, w: 11, h: 14, wait: i * 7, vx: f * 3.7, ghost: true, dmg: 2, bd: 1.5, life: 80 }); sfx.sonic(); break;
  }
}
function setSkill(w) {
  if (!w || w === "buster" || player.skill === w) return;
  player.skill = save.skill = w; weaponMsg = 90; sfx.menu(); shockRing(player.x + 6, player.y + 10, WEAPONS[w].O, 18); pBullets = pBullets.filter(b => b.kind !== "leafOrbit");
}
function cycleSkill(d) {
  const l = skills(); if (!l.length) { sfx.buzz(); say("보스를 이기면 그 기술을 쓸 수 있어요", "#ffd34d"); return; }
  if (l.length < 2) { weaponMsg = 60; return; } setSkill(l[(l.indexOf(player.skill) + d + l.length) % l.length]);
}
/* 떨어지면 목숨이 하나 줄어요. 연습장에서는 줄지 않아요 */
function loseLife() {
  if (god || curDef.practice) return true;
  lives--; lifeT = frame + 100; sfx.hurt(); shake = 10; flash = 0.25;
  if (lives <= 0) { lives = 0; player.fell = true; killPlayer(); return false; } return true;
}
/* 화면 왼쪽 위 마나칸. 눈금 하나가 기술 한 번이에요 */
function hudMana(p) {
  const w = p.skill, C = WEAPONS[w], c = skCost(w), ok = mana >= c, red = manaNo > 0 && (manaNo >> 2) % 2;
  bar(26, 17.6, 66, 4.6, mana, MANA, red ? "#ff5a6a" : ok ? "#3fa8ff" : "#5a6a9a");
  for (let v = c; v < MANA; v += c) { ctx.fillStyle = "rgba(8,4,26,0.75)"; ctx.fillRect(26 + 66 * v / MANA - 0.4, 18.1, 0.8, 3.6); }
  skIcon(w, 101, 22.4, 5.8, ok ? 1 : 0.4); if (!TOUCH() && weaponMsg <= 0) T("D", 112, 18.6, { size: 7, align: "center", color: "#d8e8ff" });
  if (weaponMsg > 0) T(C.name, 110, 17.2, { size: 10, color: lite(C.O, 0.4), alpha: Math.min(1, weaponMsg / 20) });
}
const TOUCH = () => document.documentElement.classList.contains("touch-on");
const SKFX = { fire: ["fire", -0.9], ice: ["ice", 0], bolt: ["bolt", -0.6], wind: ["wind", 0], water: ["water", 0], leaf: ["leaf", 0], rock: ["rock", 0], shadow: ["shadow", 0] };
function skIcon(w, x, y, r, a) {
  const C = WEAPONS[w], o = ctx.globalAlpha; ctx.globalAlpha = o * (a === undefined ? 1 : a); disc(x, y, r); paint(cel([dark(C.O, 0.25), dark(C.O, 0.55), "#140b32"], x, y - r, x, y + r), 1.1, lite(C.O, 0.35));
  ctx.save(); disc(x, y, r - 0.6); ctx.clip(); fx(SKFX[w][0], x, y, r * 1.7, { r: SKFX[w][1], hd: 1 }); ctx.restore(); ctx.globalAlpha = o;
}
function hudLife() { // 떨어졌을 때 크게 알려 줘요
  const q = lifeT - frame; if (q <= 0 || q > 100) return; const u = Math.min(1, (100 - q) / 8), k = Math.min(u, q / 20), y = 60 + u * 14;
  ctx.globalAlpha = k; ico("i_helm", SW / 2 - 40, y + 8, 22); ctx.globalAlpha = 1; T("목숨 -1", SW / 2 + 12, y, { size: 19, align: "center", color: "#ff6a7a", ink: "#3a0420", alpha: k }); T(lives > 0 ? `남은 목숨 ${lives}` : "목숨을 다 썼어요", SW / 2 + 12, y + 21, { size: 10, align: "center", color: "#ffffff", alpha: k });
}
/* 기술이 어떻게 나가는지 보여 주는 작은 그림 (새 기술 화면, 도감) */
function skillDemo(w, x, y, W, t) {
  const n = SKFX[w][0], q = (t % 80) / 80, a = Math.min(1, q * 8, (1 - q) * 5), X = x + q * W, o = ctx.globalAlpha; ctx.globalAlpha = o * a;
  const put = (dx, dy, h, r) => { glow(X + dx, y + dy, h * 0.6, WEAPONS[w].O, 0.6 * a); fx(n, X + dx, y + dy, h, { r: r || 0, hd: 1 }); };
  if (w === "fire") for (let i = 2; i >= 0; i--) put(-i * 20, 10 - (1.6 - i * 0.3) * 8, 40 - i * 7);
  else if (w === "ice") for (let i = -2; i < 3; i++) put(0, i * 26 * q - 6, 24, i * 0.25);
  else if (w === "bolt") { put(0, -6, 36); for (let i = 0; i < 3; i++) { const k = clamp(1 - Math.abs(q - 0.35 - i * 0.16) * 9, 0, 1); if (k > 0) { ctx.globalAlpha = o * k; drawStrike(x + W * (0.42 + i * 0.24), y + 14, k); ctx.globalAlpha = o * a; } } }
  else if (w === "wind") { put(0, -16, 58); put(-W * 0.3 * q - 12, -10, 42); }
  else if (w === "water") for (let i = 0; i < 5; i++) { X; fx(n, x + q * W * (0.4 + i * 0.16), y + 8 - Math.abs(Math.sin(q * 9 + i)) * 26, 24, { hd: 1 }); }
  else if (w === "leaf") for (let i = 0; i < 6; i++) { const b = t * 0.13 + i * TAU / 6; fx(n, x - 34 + Math.cos(b) * 38, y - 14 + Math.sin(b) * 38, 24, { r: b * 2 }); }
  else if (w === "rock") fx(n, X, y - 4 - Math.sin(q * Math.PI) * 44, 44, { hd: 1, r: q * 2 });
  else for (let i = 0; i < 3; i++) put(-i * 18, -8, 26 + q * 34 - i * 3);
  ctx.globalAlpha = o;
}
function drawStrike(x, fl, k) {
  for (let i = 0; i < 6; i++) glow(x, i * fl / 5.4, 30, "#5cf4ff", 0.7 * k); for (let i = 0; i < 2; i++) fx("bolt", x, fl * 0.5, 44 + i * 16, { r: Math.PI / 2, W: fl + 20, d: ((frame >> 1) + i) % 2 ? 1 : -1 });
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 1.5, 0, 3, fl); fx("khit", x, fl - 6, 44, { a: k });
}
