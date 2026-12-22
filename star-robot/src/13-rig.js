/* ============ 주인공 그림 인형: 부위 그림을 뼈대에 붙여서 움직여요 ============
   파츠를 하나 얻으면 그 부위의 그림이 통째로 바뀌어요.
   숫자: x,y = 돌리는 관절 자리(그림 칸), s = 크기, cut = 종아리와 발을 나누는 높이 */
const RIG = {
  base:   { head: { x: 78, y: 162, s: 0.093 }, body: { x: 76, y: 178, s: 0.07 }, sh: { x: 66, y: 52, s: 0.05 }, wing: { x: 156, y: 70, s: 0.082 }, ua: { x: 29, y: 24, s: 0.043 }, fa: { x: 26, y: 32, s: 0.064, tip: 224, far: 150 }, th: { x: 38, y: 32, s: 0.056, w: 1.12 }, leg: { x: 40, y: 46, s: 0.072, cut: 152, ax: 52 } },
  meteor: { head: { x: 92, y: 164, s: 0.093 }, body: { x: 92, y: 192, s: 0.084 }, sh: { x: 92, y: 108, s: 0.066 }, wing: { x: 118, y: 78, s: 0.088, w: 0.8 }, ua: { x: 52, y: 38, s: 0.04 }, fa: { x: 44, y: 54, s: 0.074, tip: 254, far: 130 }, th: { x: 50, y: 38, s: 0.05, w: 1.12 }, leg: { x: 92, y: 40, s: 0.068, cut: 162, ax: 82 } },
  aurora: { head: { x: 66, y: 186, s: 0.090 }, body: { x: 92, y: 142, s: 0.088 }, sh: { x: 80, y: 62, s: 0.046 }, wing: { x: 4, y: 104, s: 0.115, flip: 1 }, ua: { x: 28, y: 18, s: 0.036 }, fa: { x: 22, y: 20, s: 0.07, tip: 262, far: 134 }, th: { x: 26, y: 24, s: 0.053 }, leg: { x: 70, y: 6, s: 0.064, cut: 146, ax: 62 } },
  nova:   { head: { x: 118, y: 200, s: 0.088 }, body: { x: 100, y: 204, s: 0.069 }, sh: { x: 78, y: 150, s: 0.052 }, wing: { x: 22, y: 82, s: 0.1, flip: 1 }, ua: { x: 44, y: 20, s: 0.037 }, fa: { x: 30, y: 54, s: 0.068, tip: 214, far: 120 }, th: { x: 52, y: 20, s: 0.05 }, leg: { x: 66, y: 30, s: 0.064, cut: 158, ax: 62 } },
};
const RIG_OF = { head: "head", body: "body", sh: "body", wing: "body", ua: "arm", fa: "arm", th: "leg", leg: "leg" };
const rigC = new Map(), PAL0 = "#ffffff#4d4691";
const rigReady = () => ART.h_base_leg && ART.h_nova_leg && ART.h_aurora_leg && ART.h_meteor_leg && ART.h_base_head && ART.h_base_body && ART.h_base_fa && ART.h_base_ua && ART.h_base_th;
const C2 = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
/* 옷과 무기 색을 기본 몸에 입혀요 */
function rigRecolor(im, C) {
  const c = C2(im.width, im.height), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data, cr = CREAM.map(hex3), nv = NAVY.map(hex3), cc = C.map(hex3), skin = CREAM[0] + NAVY[0] !== PAL0;
    const ramp = (P, v, j) => v > 0.5 ? lerp(P[1][j], P[0][j], (v - 0.5) * 2) : lerp(P[2][j] * 0.5, P[1][j], v * 2);
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 8) continue; const r = a[i], q = a[i + 1], b = a[i + 2], mx = Math.max(r, q, b), mn = Math.min(r, q, b), s = mx ? (mx - mn) / mx : 0, L = (mx + mn) / 510;
      if (r === mx && s > 0.42 && mx > 70) { const hue = 60 * (q - b) / Math.max(1, r - b); if (hue < 36 && b < q + 20) for (let j = 0; j < 3; j++) a[i + j] = ramp(cc, clamp(L * 1.15 - 0.05, 0, 1), j); }
      else if (skin && s < 0.34) { const hi = clamp((L - 0.42) / 0.16, 0, 1); for (let j = 0; j < 3; j++) a[i + j] = lerp(ramp(nv, clamp(L * 1.7, 0, 1), j) * clamp(L * 5, 0.15, 1), ramp(cr, clamp((L - 0.4) / 0.55, 0, 1), j), hi); }
    }
    g.putImageData(d, 0, 0);
  } catch (e) { return im; }
  return c;
}
/* 부위 그림 하나: 색, 어둡기, 크기 단계를 미리 만들어 둬요 */
function rigImg(k, C, mode, lv) {
  const base = k.startsWith("h_base"), tint = base && (C.join() !== RIGC0 || CREAM[0] + NAVY[0] !== PAL0), pal = tint ? C.join() + CREAM[0] + NAVY[0] : "", key = k + "|" + pal + "|" + mode + "|" + lv;
  let c = rigC.get(key); if (c) return c; const im = ART[k]; if (!im) return null; if (rigC.size > 900) { let n = 0; for (const q of rigC.keys()) { if (n++ > 200) break; rigC.delete(q); } }
  if (lv > 0) { const u = rigImg(k, C, mode, lv - 1); if (!u) return null; c = C2(u.width / 2, u.height / 2); c.getContext("2d").drawImage(u, 0, 0, c.width, c.height); }
  else if (mode !== "n") {
    const u = rigImg(k, C, "n", 0); c = C2(u.width, u.height); const g = c.getContext("2d"); g.drawImage(u, 0, 0); g.globalCompositeOperation = "source-atop";
    if (mode === "d") g.fillStyle = "rgba(14,8,44,0.5)"; else if (mode[0] === "f") { g.fillStyle = mode.slice(1); g.globalAlpha = 0.36; } else g.fillStyle = mode; g.fillRect(0, 0, c.width, c.height);
  } else c = tint ? rigRecolor(im, C) : im;
  rigC.set(key, c); return c;
}
const RIGC0 = ["#ff8a2a"].map(o => [lite(o, 0.45), o, "#c4460c"].join())[0];
const rigSet = (p, part) => { const g = gearOf(p); return g[RIG_OF[part]] && RIG[g.set] ? g.set : "base"; };
/* 관절 (x, y)에 부위를 돌려서 붙여요. y0~y1은 그림에서 쓸 세로 범위, x1은 가로 끝 */
function rigPut(set, part, x, y, a, C, mode, o = {}) {
  const r = RIG[set][part], im0 = ART[`h_${set}_${part}`]; if (!im0) return; const m = OV ? OV : mode, W = im0.width, H = im0.height, y0 = o.y0 || 0, y1 = o.y1 || H, x1 = o.x1 || W, px_ = o.px === undefined ? r.x : o.px, py = o.py === undefined ? r.y : o.py, s = r.s * (o.k || 1), sx = s * (r.w || 1) * (r.flip ? -1 : 1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sx, s); const t = ctx.getTransform(), real = Math.hypot(t.a, t.b) || 0.1, lv = clamp(Math.floor(Math.log2(1 / real) + 0.35), 0, 3), im = rigImg(`h_${set}_${part}`, C, m, lv), f = im.width / W, fy = im.height / H;
  ctx.drawImage(im, 0, y0 * fy, x1 * f, (y1 - y0) * fy, -px_, y0 - py, x1, y1 - y0); ctx.restore();
}
function rigArm(p, C, sx, sy, up, el, near, gun, mode, t) {
  const set = rigSet(p, "fa"), r = RIG[set].fa, a1 = Math.PI / 2 - up, ex = sx + Math.cos(a1) * UA, ey = sy + Math.sin(a1) * UA, a2 = a1 + el, md = near ? mode : "d", big = set === "meteor" ? 1.08 : 1;
  rigPut(set, "ua", sx, sy, a1 - Math.PI / 2, C, md);
  if (!near) { const fx = ex + Math.cos(a2) * (r.far - r.x) * r.s, fy = ey + Math.sin(a2) * (r.far - r.x) * r.s; if (set !== "aurora") { disc(fx, fy, 1.9); paint(OV || "#2a2448", 1); } rigPut(set, "fa", ex, ey, a2, C, md, { x1: r.far }); }
  else {
    const kick = p.muzzle > 0 ? 1.06 : 1; rigPut(set, "fa", ex, ey, a2, C, md, { k: big * kick, x1: set === "nova" && !gun ? r.tip : 0 });
    if (gun && !OV) { const L = (r.tip - r.x) * r.s * big, q = 1.3 + Math.min(1, (p.charge || 0) / 60) * 2 + (p.muzzle > 0 ? 1.3 : 0) + Math.sin(t * 0.6) * 0.15, G = { base: C[1], meteor: "#5cd8ff", aurora: "#ff8ae8", nova: "#ff7a2a" }[set], X = ex + Math.cos(a2) * L, Y = ey + Math.sin(a2) * L; glow(X, Y, q * 4.6, G, 0.95); star(X, Y, q * 1.5, q * 0.6, 4, t * 0.1); paint("#ffffff", 0); }
  }
  const S = rigSet(p, "sh"); if (near || S === "meteor" || S === "nova") rigPut(S, "sh", sx + (near ? 0 : 1), sy - 0.4, clamp(-up * 0.18, -0.35, 0.35), C, md, { k: near ? 1 : 0.86 }); if (near) at(sx - 1.5, sy - 2, -0.4, () => heroGear(p.weapon, C, t), 0.75);
}
function rigLeg(p, C, hx, hy, f, near, mode) {
  const set = rigSet(p, "leg"), r = RIG[set].leg, k = ik(hx, hy, f[0], f[1] - 2.4, TH, SHN, -1), md = near ? mode : "d", a = Math.atan2(k.y - k.ky, k.x - k.kx) - Math.PI / 2, jet = !OV && set !== "aurora" && (p.dash > 0 || p.vy < -1 || p.met > 0);
  rigPut(set, "th", hx, hy, Math.atan2(k.ky - hy, k.kx - hx) - Math.PI / 2, C, md);
  if (jet && set !== "base") at(k.kx, k.ky, a, () => { const l = 5 + Math.random() * 4, c = set === "meteor" ? "#4fe0ff" : "#ff8a2a"; for (const y of [3, 6]) { blob([[-3.6, y - 1], [-4.6 - l, y + 1.4, 1], [-3.6, y + 1.2]]); ctx.fillStyle = c; ctx.fill(); } glow(-6, 5, 8, c, 0.8); });
  rigPut(set, "leg", k.x, k.y, (f[2] || 0) * 0.8, C, md, { y0: r.cut - 4, px: r.ax, py: ART[`h_${set}_leg`].height - 2.4 / r.s }); rigPut(set, "leg", k.kx, k.ky, a, C, md, { y1: r.cut + 6 }); return k;
}
function rigHead(p, C, x, y, a, mode, k) { rigPut(rigSet(p, "head"), "head", x, y, a, C, mode, { k }); }
function rigBody(p, C, t) {
  ctx.save(); ctx.scale(HS, HS);
  const st = heroPoseName(p), q = blendPose(p, POSES[st](p, t)), free = st !== "hurt" && st !== "win", shoot = p.shootAnim > 0 || p.charge > 24, gun = shoot || q.gunShow, kick = p.muzzle > 0 && free ? p.muzzle * 0.16 : 0;
  const hx = -kick * 0.6, hy = q.hip, L = q.lean - kick * 0.05, sn = Math.sin(L), cs = Math.cos(L), loc = (x, y) => [hx + x * cs - y * sn, hy + x * sn + y * cs], ch = p.charge || 0;
  const mode = p.awake > 0 ? "f" + ((t >> 3) % 2 ? "#ffd23a" : "#ffe98a") : ch > 24 && (t >> (ch >= CH_BIG ? 1 : 2)) % 2 ? "f" + (ch >= CH_BIG ? "#fff3bd" : "#ffffff") : "n";
  const Cb = p.awake > 0 || mode !== "n" ? heroCol(p.weapon || "buster") : C, neck = loc(0.2, -11), sN = loc(-2.4, -8.7), sF = loc(3.2, -8.9), bs = rigSet(p, "body"), air = p.dash > 0 || st === "rise" || st === "fall" || st === "dash"; p.neck = [neck[0] - 1.4, neck[1] + 0.8];
  if (p.awake > 0 && !OV) { glow(0, -16, 30 + Math.sin(t * 0.3) * 3, "#ffb020", 0.55); for (let i = 0; i < 5; i++) { const y = -((t * 0.9 + i * 8) % 40); glow(Math.sin(i * 2.3 + t * 0.05) * 9, y, 3, "#fff0a8", 0.9 + y / 44); } }
  const wv = p.weapon && p.weapon !== "buster", SC_ = bs === "meteor" ? null : bs === "aurora" ? (wv ? C : ["#ffe0fb", "#f08af0", "#8a4ae0"]) : bs === "nova" ? (wv ? C : ["#ffd08a", "#ff4a2a", "#9a0e2e"]) : C, sw = bs === "base" ? 1.25 : 0.95; // 목도리도 아머마다 달라요
  if (SC_) drawScarf(p, [SC_[1], SC_[2], dark(SC_[2], 0.4)], bs === "base" ? 4.6 : 7.4, sw * 0.9);
  { const b = loc(-3, -8.4), fl = Math.sin(t * (air ? 0.5 : 0.06)) * (bs === "aurora" ? 0.12 : 0.04), a0 = ctx.globalAlpha; // 등에 달린 날개나 추진기
    if (!OV && air && bs !== "aurora") { const c = bs === "meteor" ? "#4fe0ff" : "#ffb52e", l = 7 + Math.random() * 5; const e = loc(-8, -4); blob([[e[0], e[1] - 2], [e[0] - l * cs - 2, e[1] + 3 + l * 0.4, 1], [e[0], e[1] + 2.4]]); ctx.fillStyle = c; ctx.fill(); glow(e[0] - 3, e[1] + 1, 11, c, 0.8); }
    if (bs === "aurora" && !OV) { glow(b[0] - 9, b[1] - 3, 20, "#ff9af0", 0.35); ctx.globalAlpha = a0 * 0.9; }
    const wa = L * 0.6 + ({ base: 0.3, meteor: 0, aurora: air ? -0.1 : -0.32, nova: air ? 0.1 : 0.32 })[bs] + fl; rigPut(bs, "wing", b[0], b[1], wa, Cb, bs === "base" ? mode : mode); ctx.globalAlpha = a0; }
  const gA = st === "dash" ? [Math.PI / 2 - 0.1, 0.1] : st === "wall" ? [-Math.PI / 2 + 0.5, 0.5] : [0.32, -1.25];
  rigArm(p, Cb, sF[0], sF[1], q.armF[0], q.armF[1], false, false, mode, t);
  const flat = p.onGround !== false && ["idle", "run", "duck", "dash", "land", "skid"].includes(st); if (flat) { ctx.save(); ctx.beginPath(); ctx.rect(-60, -90, 120, 90.8); ctx.clip(); }
  rigLeg(p, Cb, hx + 1.6 * cs, hy, q.far, false, mode); disc(hx, hy - 0.4, 2.7, 2.2); paint(OV || "#241c40", 0.8); rigLeg(p, Cb, hx - 1.2 * cs, hy + 0.2, q.near, true, mode); if (flat) ctx.restore();
  rigPut(bs, "body", hx, hy + 0.6, L, Cb, mode);
  if (!OV) { const c = loc(...({ base: [2.4, -6.4], meteor: [1, -5.6], aurora: [1.4, -8.4], nova: [2.4, -7] })[bs]); glow(c[0], c[1], 6 + Math.sin(t * 0.08) * 1.4 + (ch > 24 ? 4 : 0), { base: "#ffb52e", meteor: "#4fe0ff", aurora: "#ff7ad8", nova: "#ff8a2a" }[bs], 0.55); }
  if (SC_) drawScarf(p, SC_, 0, sw, true);
  const hd = q.head + L * 0.25; rigHead(p, Cb, neck[0] + 0.3 + sn * 1.2, neck[1] + 0.9, hd, mode);
  if (bs === "base") at(neck[0], neck[1], L * 0.6, () => { blob([[-4.6, 0.6], [-2.8, -1.4], [1.4, -1.6], [4, -0.4], [4.2, 1.2], [2, 3], [-1.4, 3.3], [-4, 2.4]]); paint(cel(C, 1.4, -2.4, -1, 3.2), 1.2); seam([[-3.6, 1.4], [-0.6, 1.9], [3.4, 0.4]], dark(C[2], 0.2), 0.6); });
  const armN = shoot && free ? gA : q.armN; rigArm(p, Cb, sN[0] - kick, sN[1], armN[0], armN[1], true, gun && st !== "hurt", mode, t);
  ctx.restore();
}
const heroBody = (p, C, t) => rigReady() ? rigBody(p, C, t) : heroBodyV(p, C, t);
const heroHead = (C, face, t, p) => rigReady() ? rigHead(p, C, -0.6, 7.6, 0, face === "hurt" ? "f#ff5a5a" : "n", { base: 1.06, meteor: 0.96, aurora: 0.94, nova: 0.92 }[rigSet(p, "head")]) : heroHeadV(C, face, t, p);
/* 게임 속 크기에서는 따로 그린 뒤 밝은 테두리를 둘러서 배경에서 또렷하게 보여요 */
const HBUF = document.createElement("canvas"), HBUF2 = document.createElement("canvas");
const RIMC = { base: "#fff0c8", meteor: "#b8f0ff", aurora: "#ffb8f4", nova: "#ffd86a" };
function rigOutlined(p, C, t, x, y, sx, sy) {
  const M = ctx.getTransform(), S = Math.hypot(M.a, M.b), R = Math.ceil(56 * Math.abs(sy) * S), H = Math.ceil(78 * Math.abs(sy) * S), W = R * 2; if (HBUF.width !== W || HBUF.height !== H) { HBUF.width = HBUF2.width = W; HBUF.height = HBUF2.height = H; }
  const g = HBUF.getContext("2d"), g2 = HBUF2.getContext("2d"), foot = H - 16 * Math.abs(sy) * S, old = ctx, X = Math.round(M.a * x + M.e), Y = Math.round(M.d * y + M.f), al = old.globalAlpha; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(sx * S, 0, 0, sy * S, R, foot); g.globalAlpha = 1; g.lineJoin = "round";
  ctx = g; try { rigBody(p, C, t); } finally { ctx = old; }
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = "source-over"; g2.clearRect(0, 0, W, H); const w = Math.max(1, Math.round(S * 0.5)); for (const [a, b] of [[w, 0], [-w, 0], [0, w], [0, -w]]) g2.drawImage(HBUF, a, b); g2.globalCompositeOperation = "source-in"; g2.fillStyle = OV || RIMC[AR.set] || RIMC.base; g2.fillRect(0, 0, W, H);
  old.save(); old.setTransform(1, 0, 0, 1, 0, 0); old.globalAlpha = al * 0.8; old.drawImage(HBUF2, X - R, Y - foot); old.globalAlpha = al; old.drawImage(HBUF, X - R, Y - foot); old.restore();
}
