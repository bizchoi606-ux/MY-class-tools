/* ============ 보스와 졸개 그림: art 폴더의 그림을 게임 크기로 줄여서 살아 움직이게 해요 ============
   이름은 b_보스_자세, e_졸개_0. 자세 0 서기, 1 공격, 2 공중. 값은 [너비, 높이, 몸 중심, 발 아래로 내려간 부분] */
const SPR = /*SPR*/{}/*SPR*/, SPC = new Map(); onDump(() => { SPC.forEach(freeCv); SPC.clear(); });
/* 필요한 크기(화면 픽셀)로 한 번만 만들어 두고 다시 써요. rim: 어두운 배경에서도 보이는 테두리 */
function sprPix(k, H, C, fill, rim) {
  const key = [k, H, C ? C[1] : "", fill || "", rim || ""].join("|"); let c = SPC.get(key); if (c) { SPC.delete(key); SPC.set(key, c); return c; }
  const im = C ? tintArt(k, C, 12) : ART[k]; if (!im) return null; if (SPC.size > 120) { const q = SPC.keys().next().value; freeCv(SPC.get(q)); SPC.delete(q); }
  const W = Math.max(1, Math.round(SPR[k][0] / SPR[k][1] * H)), P = rim ? Math.max(1, Math.round(H / 120)) : 0; c = mk(W + P * 2, H + P * 2); c.pad = P; c.iw = W; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
  if (rim || fill) {
    const s = mk(W, H), q = s.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(im, 0, 0, W, H); q.globalCompositeOperation = "source-in"; q.fillStyle = fill || rim; q.fillRect(0, 0, W, H);
    if (rim) for (let i = 0; i < 8; i++) g.drawImage(s, P + Math.round(Math.cos(i * Math.PI / 4) * P), P + Math.round(Math.sin(i * Math.PI / 4) * P)); if (fill) g.drawImage(s, P, P); freeCv(s); if (fill) { SPC.set(key, c); return c; }
  }
  g.drawImage(im, P, P, W, H); SPC.set(key, c); return c;
}
/* 지금 좌표계의 원점(발밑 가운데)에 키 h로 그려요. lean: 기울기, wob: 출렁임, flap: 날갯짓, br: 숨쉬기 */
function drawSpr(fam, pose, h, o) {
  const k = fam + "_" + pose, m = SPR[k], m0 = SPR[fam + "_0"]; if (!m || !ART[k]) return false; o = o || {};
  const M = ctx.getTransform(), s = Math.hypot(M.a, M.b), q = h * m[1] / m0[1]; let H = Math.max(4, Math.round(q * SC)), f = q * s / H; // 찌그러지거나 커져도 한 장을 늘려 써요. 크기마다 새로 만들면 싸우는 내내 느려져요
  if (Math.abs(f - 1) > 0.2) { H = Math.max(4, Math.round(q * s)); if (H > 150) H = Math.round(H / 4) * 4; f = 1; } else if (Math.abs(f - 1) < 0.006) f = 1;
  const c = sprPix(k, H, o.C, o.fill, o.rim); if (!c) return false; const P = c.pad, W = c.width, HH = c.height, ox = -Math.round(m[2] * c.iw) - P, oy = -H - P + Math.round((m[3] || 0) * H), t = o.t || 0; // m[3]: 날개 끝이 발보다 아래로 내려간 만큼
  ctx.save(); if (Math.abs(M.b) < 1e-6 && Math.abs(M.c) < 1e-6) ctx.setTransform(M.a / s * f, 0, 0, M.d / s * f, Math.round(M.e), Math.round(M.f)); else ctx.scale(f / s, f / s);
  if (o.flap) { const st = Math.max(2, Math.round(W / 44)); for (let x = 0; x < W; x += st) { const d = Math.max(0, Math.abs((x + ox + st / 2) / c.iw) - 0.13), w = Math.min(st, W - x); ctx.drawImage(c, x, 0, w, HH, ox + x, oy + Math.round((o.flap * d * d * 1.7 + (o.lift || 0)) * H), w, HH); } }
  else if (o.lean || o.wob || o.br) {
    const st = Math.max(2, Math.round(HH / 30)), br = 1 + (o.br || 0), yy = v => Math.round(P + oy + (H) - (P + H - v) * br + (br > 1 ? 0 : 0));
    for (let y = 0; y < HH; y += st) { const u = clamp(1 - y / HH, 0, 1), n = Math.min(st, HH - y), a = yy(y), b = yy(y + n), dx = Math.round(((o.lean || 0) * u * u + Math.sin(t * 0.09 + u * 3.6) * (o.wob || 0) * u) * H); ctx.drawImage(c, 0, y, W, n, ox + dx, a, W, Math.max(1, b - a)); }
  } else ctx.drawImage(c, ox, oy);
  ctx.restore(); return true;
}
const BH = { lion: 57, penguin: 53, fox: 55, octo: 50, bat: 50, eagle: 52, mantis: 56, gorilla: 53, emperor: 72, core: 78 };
const BRIM = { lion: "#ffcf7a", penguin: "#bfe6ff", fox: "#fff0a0", octo: "#ffb0ec", bat: "#c8a0ff", eagle: "#ffe6b8", mantis: "#d8ff9a", gorilla: "#a8fff0", emperor: "#ffd0a0", core: "#ffd88a" };
function drawBossSpr(kind, A) {
  const f = "b_" + kind; if (!ART[f + "_0"]) return false; const h = BH[kind], t = A.t, w = A.wind, k = A.atk, fill = OV || null, rim = fill ? null : A.rage && (t >> 3) % 2 ? "#ff5a4a" : BRIM[kind];
  if (kind === "core") {
    const p = A.rage ? 2 : w > 0.2 || k > 0.05 ? 1 : 0; ctx.translate((A.lookX || 0) * 1.4 + (w > 0.5 ? Math.sin(t * 2) : 0), 10 + (A.lookY || 0) * 1.4 + Math.sin(t * 0.05)); if (!fill) glow(0, -28, 44 + Math.sin(t * 0.1) * 5 + w * 14, "#ff2a4a", 0.55 + w * 0.3); const g = 1 + k * 0.1 - w * 0.05; ctx.scale(g, g); return drawSpr(f, p, h, { fill, rim });
  }
  const fly = kind === "bat" || kind === "eagle", full = !!ART[f + "_8"], has = n => !!ART[f + "_" + n]; let p = 0, ru = false;
  if (full) { // 동작 그림이 다 있는 보스: 3~6 달리기(날갯짓), 7 힘 모으기, 8 공격, 9 특별 기술, 10 맞음
    const cyc = 3 + (Math.floor(fly ? t * (A.dash ? 0.3 : 0.15) : A.ph || 0) % 4 + 4) % 4;
    if (A.hurt && has(10)) p = 10; else if (A.dash) p = 8; else if (w > 0.12) p = 7; else if (k > 0.05) p = A.sp || kind === "penguin" || kind === "eagle" ? 9 : 8;
    else if (A.roar) p = 9; else if (fly) { p = cyc; ru = true; } else if (A.air) p = A.vy > 0.6 && A.sp ? 8 : 2; else if (A.run) { p = cyc; ru = true; }
  } else { p = k > 0.08 || A.dash ? 1 : A.air ? 2 : 0; if (!has(p)) p = 0; }
  const o = { fill, rim, t, lean: full ? 0 : -w * 0.13 + k * 0.05, wob: kind === "octo" ? 0.03 : ru ? 0 : 0.007, br: p === 0 ? Math.sin(t * 0.06) * 0.016 : 0.0001 };
  if (fly && !full) { o.flap = Math.sin(t * (A.dash ? 0.5 : 0.17)) * 0.7 + 0.001; o.lift = -Math.sin(t * 0.17) * 0.03; }
  if (A.dash && !fill) for (const q of [2, 1]) { ctx.save(); ctx.globalAlpha *= 0.32 - q * 0.08; ctx.translate(-q * 9, 0); drawSpr(f, p, h, Object.assign({}, o, { fill: BRIM[kind], rim: null })); ctx.restore(); }
  if (!fill && (A.rage || w > 0.3)) glow(0, -h * 0.5, h * 0.75, A.fury ? "#ff4a3a" : BRIM[kind], (A.rage ? 0.25 : 0) + w * 0.3);
  if (kind === "gorilla" && p === 0) ctx.scale(-1, 1); // 이 그림만 왼쪽을 보고 있어요
  ctx.translate(k * 4 - w * 2 + (w > 0.55 ? Math.sin(t * 2.1) * 0.7 : 0), 0); const sq = A.sq || 0; ctx.scale(1 + w * 0.03 - k * 0.02 + sq, 1 - w * 0.05 + k * 0.02 - sq); return drawSpr(f, p, h, o);
}
const EH = { walker: 20, flyer: 20, turret: 21, hopper: 18, guard: 31, bomber: 20, diver: 21, mine: 20, golem: 50 };
function drawEnemySpr(e, C) {
  const y = e.type; if (!EH[y] || !ART["e_" + y + "_0"]) return false; const t = frame + (e.seed || 0), h = EH[y], o = { C, fill: OV || null, rim: OV ? null : mix(C[0], "#ffffff", 0.6), t };
  let f = "e_" + y, q = 0, rot = 0, sx = 1, sy = 1, dy = 0, dx = 0;
  switch (y) {
    case "walker": if (ART.e_walker_4) q = 1 + (t >> 2) % 4; dy = -Math.abs(Math.sin(t * 0.39)) * 0.5; break;
    case "flyer": dy = 1 + Math.sin(t * 0.9) * 0.4; o.lean = Math.sin(t * 0.07) * 0.08; if (!OV) { const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.5; ctx.fillStyle = "#ffffff"; for (const [x, q] of [[-6.6, 1], [5.4, 1.3]]) { disc(x, -18.6 + dy, 6 * Math.abs(Math.sin(t * 1.3 * q)) + 0.8, 0.7); ctx.fill(); } ctx.globalAlpha = a; } break;
    case "turret": { const n = e.cd < 22 ? 1 - e.cd / 22 : e.cd > 96 ? -(e.cd - 96) / 9 : 0; sx = 1 - n * 0.06; sy = 1 + n * 0.04; if (e.cd < 22 && !OV) glow(-3, -13, 6 + n * 8, "#ff3a3a", n); break; }
    case "hopper": if (!e.onGround) { q = e.vy < 1.2 ? 2 : 3; rot = clamp(-e.vy * 0.09, -0.4, 0.45); } else if (e.cd < 14) { q = 1; sy = 0.94; } else sy = 1 + Math.sin(t * 0.1) * 0.02; break;
    case "guard": if (e.open) f = "e_guard2"; else if (e.vx) q = 1 + (t >> 3) % 4; o.br = Math.sin(t * 0.07) * 0.012; if (e.open && e.cd > 28 && e.cd < 50 && !OV) glow(-9, -13, (50 - e.cd) * 0.6, "#ff5a3a", 0.9); break;
    case "bomber": dy = 2; o.lean = Math.sin(t * 0.05) * 0.05; if (!OV) glow(12, -9 + Math.sin(t) * 0.3, 7, "#ff9a3a", 0.7); break;
    case "diver": if (!e.mode) { sy = -0.92; sx = 0.8; dy = -17; } else { q = 1 + (t >> 2) % 4; dy = 2 + [1.4, 0, -1.4, 0][(t >> 2) % 4]; } break;
    case "mine": dy = 3; if (!OV) glow(0, -7, 14 + Math.sin(t * 0.12) * 4, C[1], 0.5); break;
    case "golem": if (!e.onGround && e.t > 4) q = 7; else if (e.lag > 0) { q = 6; sy = 1 - e.lag * 0.006; } else if (e.cd < 22) { q = ((e.k || 0) + 1) % 3 ? 8 : 5; if (!OV) glow(-4, q === 5 ? -28 : -20, 24, C[1], 0.8); } else if (e.shot > 0) q = 6; else if (Math.abs(e.vx) > 0.1) q = 1 + (t >> 3) % 4; o.br = Math.sin(t * 0.06) * 0.014; break;
  }
  ctx.save(); ctx.translate(dx, dy); if (rot) { ctx.translate(0, -8); ctx.rotate(rot); ctx.translate(0, 8); } ctx.scale(sx, sy); const r = drawSpr(f, q, h, o); ctx.restore(); return r;
}
