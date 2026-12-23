/* ============ 음악 섬 특별 장면: 건반 무대 ============
   네 박 동안 빛나는 건반을 기억하고, 여섯째 박이 되기 전에 그 위로! 나머지 건반은 소리가 솟아요 */
const ZLOCK = { climb: 1, train: 1, keys: 1, answer: 1 }, KN8 = 8, KEYSAFE = [3, 3, 2, 2, 2, 1, 1, 1];
function pickKeys(n, k, far) { const l = [...Array(n).keys()].sort(() => Math.random() - 0.5); return l.slice(0, k); }
function updKeys(z) {
  const p = player, cx = p.x + 6; if (z.b0 === undefined) { z.b0 = Math.ceil((beatF + 3) / 4) * 4; z.r = 0; z.safe = pickKeys(KN8, KEYSAFE[0]); z.seen = -1; }
  const q = beatF - z.b0; if (q < 0) return; const i = Math.floor(q); z.q = q;
  if (i !== z.seen) { z.seen = i; if (i < z.safe.length) { piano(z.safe[i]); } if (i === 5) sfx.tell(); if (i === 6) { sfx.big(); shake = 7; for (let k = 0; k < KN8; k++) if (!z.safe.includes(k)) burst(z.L + k * 32 + 16, FL - 4, KCOL[k % 7], 6, 2.6); } }
  if (q >= 6 && q < 7 && p.y + p.h > FL - 74) { const k = Math.floor((cx - z.L) / 32); if (!z.safe.includes(k) && !(z.safe.includes(Math.floor((cx - z.L - 5) / 32)) || z.safe.includes(Math.floor((cx - z.L + 5) / 32)))) hurtPlayer(3, cx - p.face * 8); }
  if (q >= 8) { z.r++; z.b0 += 8; if (z.r >= KEYSAFE.length) { endZone(z); return; } z.safe = pickKeys(KN8, KEYSAFE[z.r]); z.seen = -1; }
}
/* 건반 한 줄: q 지금 박자, up 솟는 박자, hide 불빛이 꺼지는 박자 */
function keyRow(x0, w, n, safe, q, up, hide) {
  for (let k = 0; k < n; k++) {
    const x = x0 + k * w, s = safe.indexOf(k), lit = s >= 0 && q >= s && q < up + 1, c = KCOL[k % 7], dim = lit && q > hide && q < up; if (x > VW + 10 || x + w < -10) continue;
    if (lit) { const g = ctx.createLinearGradient(0, FL - 80, 0, FL); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, dim ? 0.1 : 0.55)); ctx.fillStyle = g; ctx.fillRect(x + 1, FL - 80, w - 2, 80); if (!dim) { ctx.fillStyle = rgba(lite(c, 0.4), 0.95); ctx.fillRect(x + 1, FL - 1, w - 2, 4); noteG(x + w / 2 - 1, FL - 40 - Math.abs(Math.sin(beatF * Math.PI)) * 6, 6, "#ffffff", k % 2); } }
    else if (q >= up - 1 && q < up && s < 0) { ctx.fillStyle = rgba("#ff3a4a", (frame >> 2) % 2 ? 0.34 : 0.12); ctx.fillRect(x + 1, FL - 70, w - 2, 70); }
    else if (q >= up && q < up + 1 && s < 0) { const e = Math.min(1, (q - up) * 7) * Math.min(1, (up + 1 - q) * 4), H = 78 * e; for (let i = 0; i < 3; i++) glow(x + w / 2, FL - H * (0.2 + i * 0.3), 24, c, 0.6 * e); ctx.fillStyle = rgba(c, 0.9); ctx.fillRect(x + 3, FL - H, w - 6, H); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(x + w * 0.32, FL - H, w * 0.36, H); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) if (i * 20 + 6 < H) { disc(x + w / 2, FL - H + i * 20 + 3, w * 0.42, 3); ctx.stroke(); } }
    ctx.fillStyle = "rgba(10,6,36,0.8)"; ctx.fillRect(x - 0.6, FL - 2, 1.2, 9);
  }
}
function drawKeys() {
  const z = zoneOn(); if (!z || z.kind !== "keys" || z.b0 === undefined) return; const q = beatF - z.b0, X = z.L - cam.x;
  if (q >= 0) keyRow(X, 32, KN8, z.safe, q, 6, z.r > 4 ? 3.6 : 99);
  inUI(0.5, 0, () => { T(q < 0 ? "준비…" : q < 5 ? "빛나는 건반으로!" : q < 7 ? "멈춰!" : "잘했어요!", SW / 2, 40, { size: 13, align: "center", color: q >= 5 && q < 7 ? "#ff8a9a" : "#ffe9a8" }); for (let i = 0; i < KEYSAFE.length; i++) { disc(SW / 2 + (i - 3.5) * 10, 62, 3); ctx.fillStyle = i < z.r ? "#ffd34d" : "rgba(12,6,32,0.7)"; ctx.fill(); ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 0.8; ctx.stroke(); } });
}

/* ============ 마에스고래: 모든 공격이 박자에 맞춰 나와요 ============ */
const LONGB = { staff: 1, encore: 1, restkeys: 1, baton: 1 };
const onBeat = b => { if (!b.def.beat || beatHit || (b.hold = (b.hold || 0) + 1) > 50) { b.hold = 0; return true; } b.wind = 1; return false; };
function islandAct(b, a) {
  const f = beatLen(), p = player, side = p.x + 6 < b.x + b.w / 2 ? 1 : -1;
  switch (a) {
    case "staff": b.staff = { n: b.fury ? 7 : b.rage ? 6 : 5, side, i: 0 }; staffNote(b); return Math.round(f * (b.staff.n + 1.5)); // 오선 파도: 낮은 음표는 뛰고, 높은 음표는 그대로
    case "baton": { const n = b.fury ? 3 : b.rage ? 2 : 1; for (let i = 0; i < n; i++) hazards.push({ type: "baton", x: p.x + 6, t: -Math.round(i * f), aim2: 1, tl: Math.round(f * 1.5), b }); return Math.round(f * (n + 1.6)); } // 지휘봉 광선
    case "encore": { let t = 0, n = b.fury ? 10 : 8; for (let i = 0; i < n; i++) { hazards.push({ type: "pipe", x: p.x + 6, t: -Math.round(t * f), aim: 1, k: i }); t += Math.max(0.5, 1.25 - i * 0.13); } return Math.round(f * (t + 1)); } // 점점 빨라지는 합주
    case "restkeys": b.tx = (roomL() + roomR()) / 2 - b.w / 2; b.ty = 62; hazards.push({ type: "keys", x: roomL(), t: 0, b0: Math.round(beatF), safe: pickKeys(6, b.fury ? 1 : 2) }); say("쉼표! 빛나는 건반만 안전해요", "#ffe9a8"); return Math.round(f * 6);
    case "notes": for (let i = 0; i < 5; i++) eb({ x: b.x + b.w / 2, y: b.y + 8, r: 6, vx: -side * (0.7 + i * 0.55), vy: -2.6 - i * 0.25, grav: 0.08, bounce: true, life: 230, kind: "note", dmg: 3, c: i }); sfx.sonic(); return 34;
  }
  return isleAct(b, a);
}
function staffNote(b) {
  const s = b.staff, x = s.side > 0 ? roomL() - 10 : roomR() + 10, hi = [0, 1, 0, 0, 1, 0, 1][(s.i + (b.pi || 0)) % 7]; for (const y of hi ? [FL - 42, FL - 60, FL - 78] : [FL - 9]) eb({ x, y, y0: y, r: 8, vx: s.side * 2.15, kind: "note", ghost: true, dmg: 3, life: 170, c: s.i, big: 1 });
  piano(hi ? 7 : 2, 0.16); if (++s.i >= s.n) b.staff = null;
}
function islandTick(b) {
  isleTick(b); if (!b.def.beat) return; const busy = hazards.some(h => h.type === "baton" || h.type === "pipe" || h.type === "keys");
  if (busy) b.tire = 1; else if (b.tire && !b.diving) { b.tire = 0; b.rest = b.fury ? 46 : b.rage ? 60 : 78; } // 큰 연주가 끝나면 숨이 차서 내려와요: 때릴 기회!
  if (b.rest > 0) { b.rest--; b.tx = b.x; b.ty = 142; b.cool = Math.max(b.cool, 3); if (b.rest % 14 === 0) burst(b.x + b.w / 2, b.y, "#ffffff", 3, 1.2); } if (b.rage && Music.heat) Music.rate = b.fury ? 1.22 : 1.1; // 화나면 음악이 점점 빨라져요
  if (b.staff && beatHit) staffNote(b); if (b.staff || busy) b.atk = Math.max(b.atk, 0.3);
}
function islandHazard(h) {
  const p = player, x = p.x + 6, y = p.y + p.h / 2;
  if (h.type === "pipe") {
    if (h.t === 26) { sfx.big(); piano(h.k); shake = Math.max(shake, 4); } if (h.t >= 27 && h.t < 50 && Math.abs(x - h.x) < 14 && p.y + p.h > FL - 72) hurtPlayer(4, h.x); if (h.t >= 60) h.dead = true;
  } else if (h.type === "baton") {
    const b = h.b; if (h.t < 0) return; if (h.aim2) { h.aim2 = 0; h.x0 = b.x + b.w / 2 + b.face * 24; h.y0 = b.y + b.h * 0.42; h.a = Math.atan2(y - h.y0, x + p.vx * 6 - h.x0); sfx.tell(); }
    if (h.t === h.tl) { sfx.zap(); shake = 7; } if (h.t >= h.tl && h.t < h.tl + 13) { const dx = x - h.x0, dy = y - h.y0, u = dx * Math.cos(h.a) + dy * Math.sin(h.a), v = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a)); if (u > 0 && v < 11) hurtPlayer(4, h.x0); } if (h.t > h.tl + 18) h.dead = true;
  } else if (h.type === "keys") {
    const q = beatF - h.b0, W = (roomR() - roomL()) / 6; h.q = q; const i = Math.floor(q); if (i !== h.seen) { h.seen = i; if (i < h.safe.length) piano(h.safe[i] + 1, 0.18); if (i === 3) sfx.tell(); if (i === 4) { sfx.big(); shake = 9; } }
    if (q >= 4 && q < 5 && p.y + p.h > FL - 74 && ![-5, 5].some(o => h.safe.includes(Math.floor((x + o - roomL()) / W)))) hurtPlayer(4, x - p.face * 8); if (q >= 5.2) h.dead = true;
  } else isleHazard(h);
}
function drawIslandHazard(h) {
  const x = h.x - cam.x; if (h.t < 0) return;
  if (h.type === "pipe") {
    if (h.aim) return; if (h.t < 27) { disc(x, FL - 1, 5 + h.t * 0.36, 2.4); ctx.fillStyle = rgba("#ffd34d", (frame >> 2) % 2 ? 0.7 : 0.35); ctx.fill(); ctx.fillStyle = rgba("#ffd34d", 0.12); ctx.fillRect(x - 12, FL - 72, 24, 72); return; }
    const k = ease(Math.min(1, (h.t - 26) / 5)) * Math.min(1, (60 - h.t) / 8); ctx.save(); ctx.beginPath(); ctx.rect(x - 40, -10, 80, FL + 10); ctx.clip(); [[-9, 52], [9, 58], [0, 76]].forEach(([dx, H]) => { const y = FL - H * k; ctx.fillStyle = INK; ctx.fillRect(x + dx - 6, y - 1, 12, H + 2); ctx.fillStyle = cel(["#ffe9a0", "#c8923a", "#6a4420"], x + dx - 5, 0, x + dx + 5, 0); ctx.fillRect(x + dx - 5, y, 10, H); ctx.fillStyle = INK; ctx.fillRect(x + dx - 6.4, y - 2, 12.8, 5); ctx.fillStyle = "#ffdf8a"; ctx.fillRect(x + dx - 5.6, y - 1.2, 11.2, 3.2); disc(x + dx, y + 14, 2.6, 4); ctx.fillStyle = "#3a2414"; ctx.fill(); }); ctx.restore(); glow(x, FL - 80 * k, 20, "#ffffff", 0.7 * k);
  } else if (h.type === "baton") {
    if (h.aim2) return; const X = h.x0 - cam.x, on = h.t >= h.tl; at(X, h.y0, h.a, () => { if (!on) { ctx.fillStyle = rgba("#ff5a7a", (frame >> 2) % 2 ? 0.7 : 0.35); ctx.fillRect(0, -0.7, 420, 1.4); ctx.fillStyle = rgba("#5cc8ff", 0.14); ctx.fillRect(0, -9, 420, 18); } else { const k = clamp((h.tl + 18 - h.t) / 8, 0, 1); for (let i = 0; i < 12; i++) glow(i * 34, 0, 26, "#4f9aff", 0.7 * k); for (const [w, c] of [[17, "#5cc8ff"], [8, "#ffffff"]]) { ctx.fillStyle = c; ctx.fillRect(0, -w * k / 2, 420, w * k); } } }); glow(X, h.y0, on ? 26 : 6 + h.t * 0.3, "#9fe0ff", 0.9);
  } else if (h.type === "keys" && h.q !== undefined) keyRow(roomL() - cam.x, (roomR() - roomL()) / 6, 6, h.safe, h.q, 4, 99);
  else if (h.type !== "keys") drawIsleHazard(h, x);
}
function drawNoteShot(b, x, y, r, t) {
  const c = KCOL[(b.c || 0) % 7]; if (b.big) { ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 0.7; const d = b.vx > 0 ? -1 : 1; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 4); ctx.lineTo(x + d * 46, y + i * 4 + Math.sin(t * 0.2 + i) * 2); ctx.stroke(); } }
  glow(x, y, r * 2.6, c, 0.75); noteG(x - 1, y - 0.6, r * 1.08, INK, b.c % 2); noteG(x - 1, y - 0.6, r * 0.95, lite(c, 0.35), b.c % 2);
}

/* ============ 박자 파동 ============ */
function castPulse(S) {
  const p = player, on = beatOff() < [0.24, 0.2, 0.16][save.diff], cx = p.x + 6, cy = p.y + p.h - 11; S({ kind: "pulse", cx, cy, r: 12, R: on ? 128 : 78, x: cx - 12, y: cy - 12, w: 24, h: 24, on, ghost: true, charged: true, dmg: on ? 6 : 3, bd: on ? 4.4 : 2.2, vx: p.face * 0.01, life: 60 });
  if (on) { say("딱 맞았어! 힘이 두 배!", "#ffd34d"); flash = 0.2; for (const i of [0, 2, 4, 7]) piano(i, 0.14); shake = 6; } else { piano(0, 0.14); sfx.sonic(); }
}
function moveIslandShot(b) {
  if (b.kind !== "pulse") return moveIsleShot(b); b.r += b.on ? 5 : 3.6; if (b.r > b.R) b.dead = true; b.x = Math.max(cam.x - 30, b.cx - b.r); b.w = b.cx + b.r - b.x; b.y = Math.max(-60, b.cy - b.r); b.h = b.cy + b.r - b.y; return true;
}
function pulseArt(x, y, r, R, on) {
  const k = clamp(1 - r / R, 0, 1), c = on ? "#ffd34d" : "#5cc8ff"; glow(x, y, r * 1.1, c, 0.35 * k + 0.1); for (let i = 0; i < 5; i++) { const q = r - i * 3.4; if (q < 2) break; disc(x, y, q); ctx.strokeStyle = rgba(i ? c : "#ffffff", (0.35 + k * 0.65) * (1 - i * 0.14)); ctx.lineWidth = i ? 1 : 2; ctx.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r * 0.012; noteG(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), on ? 5 : 4, rgba(KCOL[i % 7], 0.4 + k * 0.6), i % 2); }
}
const drawPulse = b => pulseArt(b.cx - cam.x, b.cy, b.r, b.R, b.on), SKDRAW = { music: (x, y, r) => { glow(x, y, r * 1.3, "#5cc8ff", 0.7); noteG(x - r * 0.1, y, r * 0.52, "#ffffff", true); } };
const SKDEMO = { music: (x, y, W, t) => { const r = (t % 80) * 1.1 + 4; if (r < 78) pulseArt(x - 42, y - 12, r, 78, (t / 80 | 0) % 2); } };
SKFX.music = ["ring", 0];
