/* ============ 싸우는 사람 ============ */
/* 무기마다 빠르기·세기·닿는 거리가 달라요. s 준비, a 맞는 순간, r 마무리 */
const WST = { sword: [6, 4, 1.7, 2.5], ring: [6, 4, 1.7, 2.5], big: [9, 5.4, 2, 3], spear: [8, 4.2, 2.3, 3.1], bow: [7, 3.4, 1.6, 2.3], brush: [7, 3.5, 1.85, 2.8], fan: [6, 3.4, 1.7, 2.7], cane: [6, 3.8, 1.75, 2.4], flag: [7, 3.6, 2, 2.9], hammer: [8, 4.6, 1.8, 2.7], rifle: [7, 3.5, 1.85, 2.4], scepter: [7, 3.8, 1.75, 2.6], mega: [7, 3.7, 1.8, 2.6], orb: [6, 3.8, 1.9, 2.8], chilji: [7, 4.3, 1.75, 2.6], lantern: [7, 3.8, 1.7, 2.6], watch: [6, 3.5, 1.7, 2.7], halberd: [8, 4.3, 2.2, 3.1], redbook: [6, 3.6, 1.6, 2.4], mace: [9, 5, 1.9, 2.9] };
/* 네 가지 공격: lp 약손, hp 강손, lk 약발, hk 강발. sw는 아래+강발로 쓰는 쓸어차기예요.
   손 공격은 무기를 쓰고, 발차기는 누구나 같아요. */
const KICK = {
  lk: { w: "kwind", h: "kick1", s: 5, a: 4, r: 10, dmg: 3.4, rng: 1.6, kx: 0.06, kick: 1, arc: { s: 1.7, r0: 0.7, r1: -0.3 } },
  hk: { w: "kwind", h: "kick2", s: 10, a: 5, r: 19, dmg: 7.2, rng: 1.8, kx: 0.2, ky: 0.1, kick: 1, big: 1, arc: { s: 2.8, r0: 1.2, r1: -0.9, fl: -1 } },
  sw: { w: "kwind", h: "sweep", s: 8, a: 5, r: 20, dmg: 5.4, rng: 1.95, kx: 0.05, ky: 0.11, kick: 1, low: 1, big: 1, arc: { s: 2.6, r0: 0.3, r1: -0.2, oy: 0.25, fl: 0.4 } },
};
const ATK = {}; for (const id of [...IDS, ...VIL]) { const [s, dmg, rng, z] = WST[LOOK[id].wpn], bow = /bow|rifle/.test(LOOK[id].wpn), d = dmg * 0.9; ATK[id] = { ...KICK,
  lp: { w: "wind1", h: "hit1", s, a: 4, r: 11, dmg: d, rng, kx: 0.055, arc: { s: z, r0: 1, r1: -0.6 } }, lp2: { w: "wind2", h: "hit2", s, a: 4, r: 12, dmg: d, rng, kx: 0.055, arc: { s: z + 0.2, r0: -0.9, r1: 0.8, fl: -1 } },
  hp: bow ? { w: "gather", h: "point", s: s + 5, a: 5, r: 20, dmg: 0, rng: 0, bow: 1, big: 1 } : { w: "wind3", h: "hit3", s: s + 4, a: 5, r: 20, dmg: dmg * 1.8, rng: rng + 0.3, kx: 0.13, ky: 0.13, arc: { s: z + 1, r0: 1.3, r1: -0.7 }, big: 1 } }; }
const AIR = {
  lp: { w: "wind3", h: "air", s: 4, a: 9, r: 9, dmg: 4, rng: 1.7, kx: 0.07, air: 1, arc: { s: 2.6, r0: 1, r1: -0.9 } }, hp: { w: "wind3", h: "air", s: 7, a: 9, r: 10, dmg: 6.2, rng: 1.85, kx: 0.11, ky: 0.08, air: 1, big: 1, arc: { s: 3.4, r0: 1.2, r1: -0.9 } },
  lk: { w: "airk", h: "airk", s: 3, a: 12, r: 8, dmg: 3.8, rng: 1.5, kx: 0.06, air: 1, kick: 1, arc: { s: 1.7, r0: 0.5, r1: -0.2 } }, hk: { w: "kwind", h: "airk", s: 7, a: 10, r: 10, dmg: 6, rng: 1.7, kx: 0.17, ky: 0.07, air: 1, kick: 1, big: 1, arc: { s: 2.7, r0: 0.9, r1: -0.4 } },
};
AIR.sw = AIR.hk;
const isAtk = k => k in KICK || k === "lp" || k === "hp", isLight = k => k[0] === "l";
/* 방향키와 함께 누르면 기술이 돼요 (앞 = 상대 쪽). 기술이 아직 안 찼으면 원래 공격이 나가요 */
const CMD = { hp: { f: "s1", d: "s3" }, hk: { f: "s2", d: "sw" } };
const GRAV = 0.0115, WALL = 6.6;
const blankIn = () => ({ l: 0, r: 0, u: 0, d: 0 });
function makeFighter(id, side, alt) {
  return { id, side, alt, x: side ? 2.6 : -2.6, y: 0, gs: 0, vx: 0, vy: 0, face: side ? -1 : 1, hp: 100, show: 100, guard: 100, sp: 0, state: "idle", st: 0, t: rnd(0, 99) | 0, cd: [0, 0, 0], inv: 0, hide: 0, pow: 0, arm: 0, combo: 0, comboT: 0, flash: 0, frozen: 0, pose: newPose(), flow: 0, lift: 0, eye: "open", calm: true, in: blankIn(), buf: null, tapT: 0, tapD: 0, fw: 0, dn: 0, rot: 0, off: 0, wins: 0, pix: new Pix(CW, CH), blink: 90, at: null, sk: null, used: new Set(), ghost: [] };
}
const foe = f => G.f[1 - f.side], grounded = f => f.y <= 0.001;
const setSt = (f, s) => { f.state = s; f.st = 0; };
/* 막기: 상대 반대쪽(뒤)이나 아래를 누르고 있으면 막아요. 걷다가도, 뒤로 물러나다가도 막혀요 */
const holdBack = f => { const i = f.in, r = foe(f).x >= f.x; return !i.u && (r ? i.l && !i.r : i.r && !i.l); };
const blocking = f => grounded(f) && !f.frozen && (f.state === "guard" || (f.state === "idle" || f.state === "walk") && (f.in.d || holdBack(f)) || f.state === "dash" && holdBack(f));
/* 상대가 바로 앞에서 때리거나 뭔가 날아오면, 뒤로 걷지 않고 제자리에서 막는 자세를 해요 */
const menace = (f, e) => e.state === "atk" && !e.at.m.bow && e.st <= e.at.m.s + e.at.m.a && Math.abs(e.x - f.x) < e.at.m.rng + 0.7 || fx.some(o => o.foe === f && Math.abs(o.x - f.x) < 2 && Math.sign(o.vx) === Math.sign(f.x - o.x));
function press(f, k, raw) { f.buf = { k, t: 9, raw }; } // raw = 방향키와 섞지 않음
function tapDir(f, d) { if (f.tapD === d && f.tapT > 0 && (f.state === "idle" || f.state === "walk") && grounded(f)) { setSt(f, "dash"); f.dd = d; f.tapT = 0; sfx.dash(); burst(f.x, 0.1, 12, 0.08, hex("#aab8e0"), hex("#4a5a90"), { a0: 0.3, a1: 2.8, add: 0.1, life: 20 }); } else { f.tapD = d; f.tapT = 15; } }
function startAtk(f, k, air, n = 0) { const A = ATK[f.id]; f.at = { m: air ? AIR[k] : k === "lp" && n % 2 ? A.lp2 : A[k], k, n, hit: false, q: null }; setSt(f, "atk"); if (!air && (f.in.l || f.in.r)) f.vx = f.face * 0.05; }
function startSkill(f, n) {
  const d = SKILL[f.id][n]; if (n < 3 && f.cd[n] > 0) { f.side === 0 && sfx.no(); return false; } if (n === 3 && f.sp < 100) { sfx.no(); return false; }
  if (n < 3) f.cd[n] = d.cd * 60; else f.sp = 0; f.at = null; f.sk = { d, n, t: 0 }; setSt(f, "cast"); f.vx = 0; f.used.add(f.id + n); if (f.hold) f.hold = null; callout(f, d, n); return true;
}
function control(f) {
  const i = f.in, on = grounded(f), free = f.state === "idle" || f.state === "walk", b = f.buf;
  if (f.tapT > 0) f.tapT--; if (b && --b.t < 0) f.buf = null;
  if (free && on) { f.face = foe(f).x >= f.x ? 1 : -1; }
  /* 방향키를 막 뗀 때(8칸 안)도 함께 누른 것으로 쳐 줘요 */
  f.fw = (foe(f).x >= f.x ? i.r : i.l) ? 8 : Math.max(0, f.fw - 1); f.dn = i.d ? 8 : Math.max(0, f.dn - 1);
  if (b && !b.raw) { b.raw = 1; const c = on && CMD[b.k]?.[f.dn ? "d" : f.fw ? "f" : ""]; if (c && (c === "sw" || f.cd[+c[1] - 1] <= 0)) b.k = c; }
  if (f.gs > 0) { f.gs--; return; } // 막은 직후 잠깐은 막는 자세를 지켜요
  const cancel = f.state === "atk" && f.at.hit && !f.at.m.air && f.st > f.at.m.s + 2;
  if (b && on && (free || cancel || f.state === "dash" || f.state === "guard") && !isAtk(b.k)) { f.buf = null; f.face = foe(f).x >= f.x ? 1 : -1; if (startSkill(f, { s1: 0, s2: 1, s3: 2, ult: 3 }[b.k])) return; }
  /* 약한 공격은 세 번까지 잇고, 강한 공격으로 끝맺어요 */
  if (b && isAtk(b.k)) { if (f.state === "atk") { if (isLight(f.at.k) && !f.at.m.air && f.st > 4 && (f.at.n < 2 || !isLight(b.k))) { f.at.q = b.k; f.buf = null; } } else if ((free || f.state === "dash" || f.state === "guard") && on) { f.buf = null; startAtk(f, b.k); return; } else if (f.state === "jump") { f.buf = null; startAtk(f, b.k, true); return; } }
  if (free && on) {
    if (i.d || holdBack(f) && menace(f, foe(f))) { setSt(f, "guard"); f.vx = 0; return; }
    const m = (i.r ? 1 : 0) - (i.l ? 1 : 0); f.vx = m * 0.078; const s = m ? "walk" : "idle"; if (s !== f.state) setSt(f, s);
    if (i.u) { f.vy = 0.215; f.y = 0.01; f.vx = m * 0.085; setSt(f, "jump"); sfx.jump(); burst(f.x, 0.05, 8, 0.05, hex("#aab8e0"), hex("#4a5a90"), { a0: 0, a1: 3.1, add: 0.1, life: 16 }); }
  } else if (f.state === "guard" && !i.d && !(holdBack(f) && menace(f, foe(f)))) setSt(f, "idle");
  else if (f.state === "jump") { const m = (i.r ? 1 : 0) - (i.l ? 1 : 0); f.vx = lerp(f.vx, m * 0.085, 0.1); }
}
/* 맞았을 때. h = {dmg, kx, ky, stun, stop, c, big, up(막아도 뚫음). 지금은 모든 공격이 막혀요} */
function hit(f, e, h) {
  if (e.inv > 0 || e.hp <= 0 || G.phase !== "fight") return false; const cx = e.x - f.face * 0.2, cy = e.y + 0.95, c = h.c || TINT[f.id];
  if (blocking(e) && !h.up) { if (e.state !== "guard") setSt(e, "guard"); if (G.t - (e.gt || -99) > 40) popText(e.x, e.y + 2.1, "막았다!", "ok"); e.gt = G.t; e.gs = 10; e.face = foe(e).x >= e.x ? 1 : -1;
    e.hp = Math.max(1, e.hp - h.dmg * 0.12); e.guard -= h.dmg * 2; e.vx = f.face * 0.07; e.sp = Math.min(100, e.sp + h.dmg * 0.5); G.stop = 3; sfx.block(); burst(cx, cy, 12, 0.14, [WHITE, hex("#9fd8ff")], hex("#4a8cff"), { life: 16 }); act({ life: 12, draw: (o, t) => spr(R.ring, e.x + e.face * 0.35, e.y + 0.9, -0.1, 1 + t, 1.7 + t, hex("#9fd8ff"), 1 - t, 1) });
    if (e.guard <= 0) { e.guard = 60; e.gs = 0; setSt(e, "hurt"); e.stun = 66; popText(e.x, e.y + 2.2, "막기가 풀렸다!", "warn"); sfx.smash(); G.stop = 9; spark(cx, cy, SEA, true); } return "guard";
  }
  f.combo = f.comboT > 0 ? f.combo + 1 : 1; f.comboT = 70; const dmg = h.dmg * Math.max(0.45, 1 - (f.combo - 1) * 0.07) * (f.pow > 0 ? 1.25 : 1) * (PW[f.id] || 1);
  hurt(e, dmg); f.sp = Math.min(100, f.sp + dmg * 1.9); e.sp = Math.min(100, e.sp + dmg * 1.2); e.at = e.sk = null; e.frozen = 0; e.vx = f.face * (h.kx ?? 0.05); setSt(e, "hurt"); e.stun = h.stun || 20;
  if (h.ky || !grounded(e)) { e.vy = h.ky || 0.07; e.y = Math.max(e.y, 0.02); setSt(e, "down"); e.rot = 0; }
  G.stop = h.stop ?? (h.big ? 9 : 5); post.shake = Math.max(post.shake, h.big ? 1.2 : 0.5); if (h.big) post.ca = 0.012; spark(cx, cy, c, h.big); if (f.at) f.at.m.kick ? kickHit(cx, f.at.m.low ? cy - 0.7 : cy, h.big) : HITFX[LOOK[f.id].wpn]?.(cx, cy, f); (h.big ? sfx.smash : sfx.hit)(); popText(e.x + rnd(-0.3, 0.3), e.y + 1.9, Math.max(1, Math.round(dmg)), h.big ? "big" : ""); return true;
}
function hurt(e, dmg) { if (G.mode === "solo" && G.lv === 1 && e.side === 0) dmg *= 0.7; /* '쉬움'에서는 덜 아파요 */ if (G.quest) dmg = questHurt(e, dmg); if (e.arm > 0) dmg *= 0.7; e.hp = Math.max(G.train ? 1 : 0, e.hp - dmg); e.flash = 7; e.hurtT = 40; }
function tickFighter(f) {
  const e = foe(f); f.t++; f.st++; if (f.inv > 0) f.inv--; if (f.hide > 0) f.hide--; if (f.pow > 0) f.pow--; if (f.arm > 0) f.arm--; if (f.flash > 0) f.flash--; if (f.comboT > 0 && --f.comboT === 0) f.combo = 0; for (let i = 0; i < 3; i++) if (f.cd[i] > 0) f.cd[i]--;
  if (f.state !== "guard" && f.guard < 100) f.guard = Math.min(100, f.guard + 0.22);
  if (f.frozen > 0) { f.frozen--; f.vx = 0; if (f.frozen === 0) { setSt(f, "idle"); burst(f.x, f.y + 1, 26, 0.14, [GOLD, WHITE], GOLD, {}); sfx.crack(); } f.eye = "hurt"; return; }
  if (G.phase === "fight") control(f); else { f.buf = null; if (f.state === "walk" || f.state === "guard") setSt(f, "idle"); }
  let want = POSE.idle, k = 0.28; f.calm = false; f.eye = "open"; let rot = 0;
  switch (f.state) {
    case "idle": f.vx *= 0.6; f.calm = true; if (--f.blink < 5) { f.eye = "shut"; if (f.blink < 0) f.blink = rnd(80, 220); } if (f.hold) { want = POSE[f.hold]; k = 0.16; if (f.hold === "win") f.eye = "shut"; if (f.hold === "bow") f.eye = "shut"; } break;
    case "walk": { const s = f.t * 0.24 * (f.vx * f.face > 0 ? 1 : -1), a = Math.sin(s), c = Math.cos(s); want = { ...POSE.walk, l1: [a * 8, Math.min(0, -c * 4)], l2: [-a * 8, Math.min(0, c * 4)], af: 70 + a * 22, bf: 70 - a * 26, cr: Math.abs(c) * -1.2 + 0.6 }; k = 0.6; if (f.st % 13 === 1) sfx.step(); break; }
    case "dash": f.vx = f.dd * 0.21 * (1 - f.st / 22); want = POSE.dash; k = 0.5; if (f.st % 3 === 0) ghostOf(f); if (f.st > 14) setSt(f, "idle"); break;
    case "jump": want = f.vy > 0 ? POSE.jump : POSE.fall; break;
    case "guard": want = POSE.guard; k = 0.5; f.vx *= 0.82; f.eye = "hard"; break;
    case "atk": { const { m } = f.at, s = f.st; want = POSE[s < m.s ? m.w : m.h]; k = s < m.s ? 0.5 : 0.85; f.eye = "hard"; if (!m.air) f.vx = s === m.s ? f.face * 0.09 : f.vx * 0.86;
      if (s === m.s && m.bow) { const gun = LOOK[f.id].wpn === "rifle"; if (gun) { sfx.cannon(0.45); burst(f.x + f.face * 1.3, 1, 14, 0.14, FC, FE, { a0: f.face > 0 ? -0.4 : 2.74, a1: f.face > 0 ? 0.4 : 3.54, life: 15, size: 0.11 }); } else sfx.slash(1); shot(f, { x: f.x + f.face * 0.8, y: 1, vx: f.face * (gun ? 0.44 : 0.36), R: gun ? R.ball : R.arrow, s: gun ? 0.2 : 0.24, c: TINT[f.id], spin: 0, dir: 1, r: 0.8, life: 40, h: { dmg: 6.4, kx: 0.13, ky: 0.13, big: 1 } }); } else if (s === m.s && m.kick) kickSwing(f, m); else if (s === m.s) { slash(f, { ...m.arc, c: TINT[f.id] }); { const w = LOOK[f.id].wpn; sfx[WSND[w] || "slash"](m.big); if (!m.air) SWING[w](f, m, TINT[f.id]); } if (m.big) { post.shake = Math.max(post.shake, 0.3); } }
      if (!m.bow && s >= m.s && s < m.s + m.a && !f.at.hit) { const dx = (e.x - f.x) * f.face; if (dx > -0.5 && dx < m.rng && Math.abs(e.y - f.y) < (m.low ? 0.5 : 1.5) && hit(f, e, { dmg: m.dmg, kx: m.kx, ky: m.ky, big: m.big })) f.at.hit = true; }
      if (m.air) { if (grounded(f)) setSt(f, "idle"); else if (s > m.s + m.a + m.r) setSt(f, "jump"); } else if (s > m.s + m.a && f.at.q) startAtk(f, f.at.q, false, f.at.n + 1); else if (s > m.s + m.a + m.r + (isLight(f.at.k) && f.at.n > 1 ? 6 : 0)) setSt(f, "idle"); break; }
    case "cast": { const s = f.sk; f.eye = "hard"; f.vx *= 0.8; want = POSE[s.d.pose ? s.d.pose(s.t) : "raise"]; k = 0.35; s.d.tick(f, e, s.t++); if (f.sk && s.t > s.d.len) { f.sk = null; setSt(f, "idle"); } break; }
    case "hurt": want = POSE.hurt; k = 0.6; f.eye = "hurt"; f.vx *= 0.9; if (f.st > f.stun) setSt(f, "idle"); break;
    case "down": want = POSE.down; f.eye = "hurt"; f.inv = Math.max(f.inv, 0); if (!grounded(f)) { rot = 1; f.land = 0; } else { rot = 1.5; if (!f.land) { f.land = 1; f.st = 0; sfx.fall(); post.shake = Math.max(post.shake, 0.5); burst(f.x, 0.1, 16, 0.09, hex("#aab8e0"), hex("#4a5a90"), { a0: 0, a1: 3.1, add: 0.1, life: 24 }); } f.inv = 6; f.vx *= 0.86; if (f.st > 26 && f.hp > 0 && G.phase === "fight") { setSt(f, "idle"); f.inv = 34; } if (f.hp > 0 && f.st > 50 && G.phase !== "fight") setSt(f, "idle"); } break;
  }
  f.rot = lerp(f.rot, rot, 0.22); easePose(f.pose, want, k);
  f.x += f.vx; if (!grounded(f) || f.vy > 0) { f.vy -= GRAV; f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.state === "jump") { setSt(f, "idle"); sfx.step(); } } }
  if (f.state !== "cast" || !f.sk) { const dx = e.x - f.x; if (Math.abs(dx) < 0.72 && Math.abs(e.y - f.y) < 1.1 && f.state !== "down" && e.state !== "down") { const p = (0.72 - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1); f.x -= p; if (!e.frozen) e.x += p; } }
  f.x = clamp(f.x, -WALL, WALL); f.flow = lerp(f.flow, clamp(f.vx * f.face * 9, -0.9, 1.4) + 0.12, 0.12); f.lift = lerp(f.lift, clamp(-f.vy * 8, -0.7, 1.2), 0.2); f.ghost = f.ghost.filter(g => --g.t > 0);
}
const ghostOf = f => f.ghost.push({ x: f.x, y: f.y, face: f.face, t: 12 });
/* 움직임만 부드럽게 이어 주는 함수: 필살기 장면에서 써요 */
function animOnly(f, pose, eye = "hard", k = 0.2) { if (G.ult && G.ult.guard && f === G.ult.e) { pose = "guard"; eye = "hard"; } /* 필살기를 막고 있으면 끝까지 막는 자세 */ f.t++; f.calm = false; f.eye = eye; easePose(f.pose, POSE[pose], k); f.rot = lerp(f.rot, 0, 0.2); f.flow = lerp(f.flow, 0.6, 0.05); f.lift = lerp(f.lift, 0.5, 0.05); if (f.flash > 0) f.flash--; }
function uploadHero(f) { drawHero(f.pix, f); const q = f.side ? R.f1 : R.f0; gl.bindTexture(gl.TEXTURE_2D, tN); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, q.x, q.y, gl.RGBA, gl.UNSIGNED_BYTE, f.pix.img); }
function heroQuad(f, x, y, face, c, a, add, m, mir) {
  const q = f.side ? R.f1 : R.f0, s = f.rot * -face * -1, Z = PX * (LOOK[f.id].big || 1), L = -CX * Z * face, Rr = (CW - CX) * Z * face, T = BASE * Z, B = -(CH - BASE) * Z, oy = 0.75, sn = Math.sin(s), cs = Math.cos(s), dy = f.rot > 0.05 && f.y < 0.2 ? -0.34 * clamp(f.rot / 1.5, 0, 1) : 0;
  const pt = (X, Y) => { const v = Y - oy, rx = X * cs - v * sn, ry = X * sn + v * cs + oy + dy; return [x + rx, mir ? -(y + ry) : y + ry, 0]; }; quad(q, ...pt(L, T), ...pt(Rr, T), ...pt(Rr, B), ...pt(L, B), c, a, add, m);
}
function drawShadow(f) { if (stage.sea > 0.5 || f.hide > 0) return; const s = 1.5 / (1 + f.y * 0.5); flat(R.shadow, f.x, 0, s, s * 0.5, [0.02, 0.02, 0.08], 0.6 / (1 + f.y * 0.4)); heroQuad(f, f.x, f.y, f.face, [0.5, 0.6, 0.95], 0.26, 0, undefined, true); }
function drawFighter(f) {
  const y = f.y + f.off, x = f.x + (f.flash > 3 || (f.state === "hurt" && f.st < 8) ? rnd(-0.03, 0.03) : 0); for (const g of f.ghost) heroQuad(f, g.x, g.y, g.face, TINT[f.id], g.t / 24, 0.7, 2); if (f.hide > 0) return;
  if (f.inv > 0 && f.state !== "down" && f.state !== "cast" && !G.ult && (f.t >> 2) % 2) return; const dk = 0.86; heroQuad(f, x, y, f.face, f.frozen ? [0.62, 0.72, 0.95] : [dk, dk, dk], 1, 0);
  if (f.flash > 0) heroQuad(f, x, y, f.face, WHITE, f.flash / 14, 0.5, 2); if ((f.pow > 0 || f.arm > 0) && !G.ult) heroQuad(f, x, y, f.face, f.pow > 0 ? FIRE : SEA, 0.12 + Math.sin(f.t * 0.2) * 0.07, 1, 2); if (f.sp >= 100 && !G.ult) heroQuad(f, x, y, f.face, TINT[f.id], 0.07 + Math.sin(f.t * 0.15) * 0.05, 1, 2);
}
