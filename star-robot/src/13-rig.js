/* ============ 주인공 그림 인형: 부위 그림을 뼈대에 붙여서 움직여요 ============
   파츠를 하나 얻으면 그 부위의 그림이 통째로 바뀌어요.
   숫자: x,y = 돌리는 관절 자리(그림 칸), s = 크기, cut = 종아리와 발을 나누는 높이 */
const RIG = {
  kai:  { head: { x: 184, y: 142, s: 0.097 }, body: { x: 78, y: 160, s: 0.079 }, sh: { x: 50, y: 50, s: 0.056 }, ua: { x: 34, y: 18, s: 0.048 }, fa: { x: 34, y: 45, s: 0.06, tip: 196 }, th: { x: 38, y: 14, s: 0.064 }, leg: { x: 46, y: 16, s: 0.07, cut: 128, ax: 40 }, wpn: { x: 26, y: 62, s: 0.073 } },
  jin:  { head: { x: 50, y: 150, s: 0.091 }, body: { x: 78, y: 178, s: 0.071 }, sh: { x: 48, y: 48, s: 0.056 }, ua: { x: 38, y: 26, s: 0.04 }, fa: { x: 26, y: 54, s: 0.056, tip: 166 }, th: { x: 42, y: 18, s: 0.052 }, leg: { x: 62, y: 38, s: 0.066, cut: 146, ax: 52 }, wpn: { x: 14, y: 33, s: 0.1 } },
  haru: { head: { x: 66, y: 142, s: 0.092 }, body: { x: 84, y: 166, s: 0.076 }, sh: { x: 58, y: 59, s: 0.046 }, ua: { x: 31, y: 20, s: 0.043 }, fa: { x: 32, y: 58, s: 0.058, tip: 152 }, th: { x: 34, y: 20, s: 0.05, w: 1.1 }, leg: { x: 44, y: 14, s: 0.074, cut: 118, ax: 40 }, wpn: { x: 34, y: 119, s: 0.092 } },
  tan:  { head: { x: 82, y: 140, s: 0.1 }, body: { x: 80, y: 172, s: 0.075 }, sh: { x: 59, y: 56, s: 0.05 }, ua: { x: 40, y: 24, s: 0.046 }, fa: { x: 20, y: 40, s: 0.062, tip: 168 }, th: { x: 46, y: 16, s: 0.06 }, leg: { x: 40, y: 18, s: 0.073, cut: 128, ax: 42 } },
  dan:  { head: { x: 76, y: 160, s: 0.09 }, body: { x: 92, y: 168, s: 0.076 }, sh: { x: 62, y: 56, s: 0.05 }, ua: { x: 39, y: 18, s: 0.046 }, fa: { x: 22, y: 44, s: 0.063, tip: 166 }, th: { x: 42, y: 16, s: 0.06 }, leg: { x: 42, y: 18, s: 0.076, cut: 116, ax: 43 }, wpn: { x: 30, y: 78, s: 0.088 } },
  kang: { head: { x: 62, y: 146, s: 0.088 }, body: { x: 110, y: 178, s: 0.074 }, sh: { x: 68, y: 70, s: 0.053 }, ua: { x: 45, y: 22, s: 0.044 }, fa: { x: 34, y: 72, s: 0.07, tip: 190 }, th: { x: 43, y: 20, s: 0.058, w: 1.1 }, leg: { x: 72, y: 20, s: 0.074, cut: 122, ax: 50 }, wpn: { x: 60, y: 62, s: 0.07 } },
  yuri: { head: { x: 100, y: 154, s: 0.097 }, body: { x: 72, y: 160, s: 0.077 }, sh: { x: 48, y: 47, s: 0.054 }, ua: { x: 30, y: 16, s: 0.05 }, fa: { x: 22, y: 42, s: 0.064, tip: 138 }, th: { x: 35, y: 16, s: 0.064 }, leg: { x: 52, y: 20, s: 0.074, cut: 122, ax: 38 }, wpn: { x: 104, y: 38, s: 0.092 } },
  meteor: { head: { x: 92, y: 164, s: 0.093 }, body: { x: 92, y: 192, s: 0.084 }, sh: { x: 92, y: 108, s: 0.066 }, wing: { x: 118, y: 78, s: 0.088, w: 0.8 }, ua: { x: 52, y: 38, s: 0.04 }, fa: { x: 44, y: 54, s: 0.074, tip: 254, far: 130 }, th: { x: 50, y: 38, s: 0.05, w: 1.12 }, leg: { x: 92, y: 40, s: 0.068, cut: 162, ax: 82 } },
  aurora: { head: { x: 66, y: 186, s: 0.090 }, body: { x: 92, y: 142, s: 0.088 }, sh: { x: 80, y: 62, s: 0.046 }, wing: { x: 4, y: 104, s: 0.115, flip: 1 }, ua: { x: 28, y: 18, s: 0.036 }, fa: { x: 22, y: 20, s: 0.07, tip: 262, far: 134 }, th: { x: 26, y: 24, s: 0.053 }, leg: { x: 70, y: 6, s: 0.064, cut: 146, ax: 62 } },
  nova:   { head: { x: 118, y: 200, s: 0.088 }, body: { x: 100, y: 204, s: 0.069 }, sh: { x: 78, y: 150, s: 0.052 }, wing: { x: 22, y: 82, s: 0.1, flip: 1 }, ua: { x: 44, y: 20, s: 0.037 }, fa: { x: 30, y: 54, s: 0.068, tip: 214, far: 120 }, th: { x: 52, y: 20, s: 0.05 }, leg: { x: 66, y: 30, s: 0.064, cut: 158, ax: 62 } },
};
const RIG_OF = { head: "head", body: "body", sh: "body", wing: "body", ua: "arm", fa: "arm", th: "leg", leg: "leg" };
const rigC = new Map(), PAL0 = "#ffffff#4d4691";
let rigOK = false;
const rigReady = () => rigOK || (rigOK = Object.keys(ART_SRC).length > 0 && Object.keys(ART_SRC).every(k => !k.startsWith("h_") || ART[k]));
const rigId = p => (CREW_BY[p.hero] || HERO).id; // 누구의 몸인가요?
const C2 = (w, h, o) => newCv(Math.round(w), Math.round(h), o);
onDump(() => { rigC.forEach(freeCv); rigC.clear(); rigLast = {}; });
/* 옷과 무기 색을 기본 몸에 입혀요 */
function rigRecolor(im, C, H) {
  const c = C2(im.width, im.height, { willReadFrequently: true }), g = c.getContext("2d"); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data, cr = CREAM.map(hex3), nv = NAVY.map(hex3), cc = C.map(hex3), skin = CREAM[0] + NAVY[0] !== PAL0;
    const ramp = (P, v, j) => v > 0.5 ? lerp(P[1][j], P[0][j], (v - 0.5) * 2) : lerp(P[2][j] * 0.5, P[1][j], v * 2);
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 8) continue; const r = a[i], q = a[i + 1], b = a[i + 2], mx = Math.max(r, q, b), mn = Math.min(r, q, b), s = mx ? (mx - mn) / mx : 0, L = (mx + mn) / 510;
      const dd = mx - mn || 1, hue = mx === r ? (60 * (q - b) / dd + 360) % 360 : mx === q ? 120 + 60 * (b - r) / dd : 240 + 60 * (r - q) / dd, dh = Math.abs(hue - H.hue), near = Math.min(dh, 360 - dh) < (H.id === "yuri" ? 16 : 24);
      if (near && s > 0.26 && mx > 46) { if (C !== H.C) for (let j = 0; j < 3; j++) a[i + j] = ramp(cc, clamp(L * H.gain - 0.05, 0, 1), j); }
      else if (skin && s < 0.3) { const hi = clamp((L - 0.42) / 0.16, 0, 1); for (let j = 0; j < 3; j++) a[i + j] = lerp(ramp(nv, clamp(L * 1.7, 0, 1), j) * clamp(L * 5, 0.15, 1), ramp(cr, clamp((L - 0.4) / 0.55, 0, 1), j), hi); }
    }
    g.putImageData(d, 0, 0);
  } catch (e) { return im; }
  const o = C2(c.width, c.height); o.getContext("2d").drawImage(c, 0, 0); freeCv(c); return o; // 자주 그리는 그림이라 그래픽 메모리로 옮겨 둬요
}
/* 부위 그림 하나: 색, 어둡기, 크기 단계를 미리 만들어 둬요 */
function rigImg(k, C, mode, lv) {
  const [, kid, kp] = k.split("_"), H = CREW_BY[kid], tint = H && (kp !== "wpn" || H.arm) && (C.join() !== H.C.join() || CREAM[0] + NAVY[0] !== PAL0), pal = tint ? C.join() + CREAM[0] + NAVY[0] : "", key = k + "|" + pal + "|" + mode + "|" + lv;
  let c = rigC.get(key); if (c) { rigC.delete(key); rigC.set(key, c); return c; } const im = ART[k]; if (!im) return null; if (rigC.size > 320) { let n = 0; for (const [q, v] of rigC) { if (n++ > 60) break; freeCv(v); rigC.delete(q); } }
  if (lv > 0) { const u = rigImg(k, C, mode, lv - 1); if (!u) return null; c = C2(u.width / 2, u.height / 2); c.getContext("2d").drawImage(u, 0, 0, c.width, c.height); }
  else if (mode !== "n") {
    const u = rigImg(k, C, "n", 0); c = C2(u.width, u.height); const g = c.getContext("2d"); g.drawImage(u, 0, 0); g.globalCompositeOperation = "source-atop";
    if (mode === "d") g.fillStyle = "rgba(14,8,44,0.5)"; else if (mode[0] === "f") { g.fillStyle = mode.slice(1); g.globalAlpha = 0.36; } else g.fillStyle = mode; g.fillRect(0, 0, c.width, c.height);
  } else c = tint ? rigRecolor(im, C, H) : im;
  rigC.set(key, c); return c;
}
const rigSet = (p, part) => { const g = gearOf(p); return g[RIG_OF[part]] && RIG[g.set] ? g.set : rigId(p); };
/* 관절 (x, y)에 부위를 돌려서 붙여요. y0~y1은 그림에서 쓸 세로 범위, x1은 가로 끝 */
function rigPut(set, part, x, y, a, C, mode, o = {}) {
  const r = RIG[set][part], im0 = ART[`h_${set}_${part}`]; if (!im0) return; const m = OV ? OV : mode, W = im0.width, H = im0.height, y0 = o.y0 || 0, y1 = o.y1 || H, x1 = o.x1 || W, px_ = o.px === undefined ? r.x : o.px, py = o.py === undefined ? r.y : o.py, s = r.s * (o.k || 1), sx = s * (r.w || 1) * (r.flip ? -1 : 1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sx, s); const t = ctx.getTransform(), real = Math.hypot(t.a, t.b) || 0.1, lv = clamp(Math.floor(Math.log2(1 / real) + 0.35), 0, 3), im = rigImg(`h_${set}_${part}`, C, m, lv), f = im.width / W, fy = im.height / H;
  ctx.drawImage(im, 0, y0 * fy, x1 * f, (y1 - y0) * fy, -px_, y0 - py, x1, y1 - y0); ctx.restore();
}
function rigArm(p, C, sx, sy, up, el, near, gun, mode, t, aim) {
  const set = rigSet(p, "fa"), H = CREW_BY[rigId(p)], own = !!CREW_BY[set], can = own && near && H.arm, r = can ? RIG[set].wpn : RIG[set].fa, a1 = Math.PI / 2 - up, ex = sx + Math.cos(a1) * UA, ey = sy + Math.sin(a1) * UA, a2 = a1 + el, md = near ? mode : "d", big = set === "meteor" ? 1.08 : !own && H.id === "kang" ? 1.3 : 1;
  rigPut(set, "ua", sx, sy, a1 - Math.PI / 2, C, md);
  if (!near && !own) { const fx = ex + Math.cos(a2) * (r.far - r.x) * r.s, fy = ey + Math.sin(a2) * (r.far - r.x) * r.s; if (set !== "aurora") { disc(fx, fy, 1.9); paint(OV || "#2a2448", 1); } rigPut(set, "fa", ex, ey, a2, C, md, { x1: r.far }); }
  else {
    const kick = p.muzzle > 0 ? 1.06 : 1, held = near && H.id !== "kai" && H.id !== "tan", L = (own ? r.tip - r.x : Math.min(r.tip, 170) - r.x) * r.s * big, X = ex + Math.cos(a2) * L, Y = ey + Math.sin(a2) * L, W = RIG[H.id].wpn;
    const hold = () => { if (!held || (H.id === "kang" && p.away)) return; if (H.id === "kang") { if (OV) return; const w = Math.sin(t * 0.09) * 1.4 + clamp(-(p.vx || 0) * 2, -5, 5), by = Math.min(Y + 13, -6.4); chain(X, Y, X + 1 + w, by - 4); ico("i_ball", X + 1 + w, by, 12.6, 1, w * 0.08); return; } const wm = mode === "n" && p.weapon && p.weapon !== "buster" ? "f" + WEAPONS[p.weapon].O : mode, w = { jin: aim !== undefined ? a2 + aim : p.heldA, haru: gun ? a2 : 0.12, dan: gun ? a2 : 0.5, yuri: gun ? a2 - 0.12 : -1.05 }[H.id]; if (!OV && H.id === "jin") glow(X + Math.cos(w) * 13, Y + Math.sin(w) * 13, 12, wm !== mode ? C[1] : "#4fe0ff", 0.6); rigPut(H.id, "wpn", X, Y, w, C, wm); if (!OV && H.id === "yuri") glow(X + Math.cos(w) * 14, Y + Math.sin(w) * 14, gun ? 12 : 7, "#8fd8ff", gun ? 0.95 : 0.6); };
    if (H.id !== "haru") hold(); rigPut(set, can ? "wpn" : "fa", ex, ey, a2, C, md, { k: big * (near ? kick : 1), x1: near && set === "nova" && !gun ? r.tip : 0 }); if (H.id === "haru") hold();
    if (near && gun && !OV && (H.id === "dan" || H.id === "haru")) { const D = (r.tip - r.x) * r.s * big + (H.id === "dan" ? 18 : 4), q = 1.1 + Math.min(1, (p.charge || 0) / 60) * 2 + (p.muzzle > 0 ? 1.2 : 0) + Math.sin(t * 0.6) * 0.15, G = own ? C[1] : { meteor: "#5cd8ff", aurora: "#ff8ae8", nova: "#ff7a2a" }[set], u = H.id === "dan" ? 2.6 : 0, x = ex + Math.cos(a2) * D + Math.sin(a2) * u, y = ey + Math.sin(a2) * D - Math.cos(a2) * u; if (p.muzzle > 0 || p.charge > 24) { glow(x, y, q * 4.6, G, 0.95); star(x, y, q * 1.5, q * 0.6, 4, t * 0.1); paint("#ffffff", 0); } }
    if (near && !OV && p.charge > 24 && !H.arm) glow(X, Y, 9 + Math.min(60, p.charge) * 0.14, H.col, 0.8);
  }
  const S = rigSet(p, "sh"); if (near || S === "meteor" || S === "nova") rigPut(S, "sh", sx + (near ? 0 : 1), sy - 0.4, clamp(-up * 0.18, -0.35, 0.35), C, md, { k: near ? 1 : 0.86 }); if (near && !CREW_BY[S]) at(sx - 1.5, sy - 2, -0.4, () => heroGear(p.weapon, C, t), 0.75);
}
/* 공격 자세: 사람마다 팔을 쓰는 법이 달라요. [앞팔, 뒷팔, 무기 각도] */
function aimPose(H, p, st) { const A = aimPose0(H, p, st), E = aimRad(p); if (!E || H.id === "tan") return A; const far = p.shootAnim > 0 && (H.id === "kai" || H.id === "kang" && p.fist) && (p.combo || 0) % 2; if (far) A[1][0] += E; else A[0][0] += E; if (A[1] && (H.id === "dan" || H.id === "haru")) A[1][0] += E * 0.8; return A; }
function aimPose0(H, p, st) {
  const k = p.shootAnim > 0 ? clamp(1 - p.shootAnim / (H.id === "kang" ? 12 : 14), 0, 1) : -1, e = ease(clamp(k * 2.4, 0, 1)), c = p.combo || 0;
  switch (H.id) {
    case "jin": return k < 0 ? [[2.5, -1], [0.7, -0.9], -0.9] : c % 3 === 1 ? [[lerp(-0.3, 2.5, e), -0.35], [-0.5, -0.8], lerp(0.7, -0.5, e)] : [[lerp(2.9, 0.35, e), -0.3], [-0.6, -0.7], lerp(-1, 0.45, e)];
    case "haru": return [[1.45, 0.05], p.shootAnim > 11 ? [-0.2, -2] : [1.1, -1.7]];
    case "dan": return [[0.32, -1.25], [0.95, -0.75]];
    case "tan": return [[lerp(0.4, -1.3, e), -0.6], [lerp(0.2, 1.7, e), -0.5]];
    case "kang": return k < 0 ? [[-1.1, -1.7], [1.2, -0.9]] : p.fist ? c % 2 ? [[-0.4, -1.9], [lerp(0.4, 1.62, e), lerp(-1.4, 0, e)]] : [[lerp(-0.4, 1.55, e), lerp(-1.6, 0.02, e)], [0.3, -2]] : [[lerp(2.9, 1.5, e), lerp(-1, 0, e)], [-0.5, -1.2]];
    case "kai": if (k >= 0 && c % 4 > 1) return [[lerp(0.8, -0.5, e), -1.5], [lerp(0.6, 1.1, e), -1.7]]; return k < 0 ? [[-0.9, -1.7], [1.1, -1]] : c % 2 ? [[-0.4, -1.9], [lerp(0.4, 1.62, e), lerp(-1.4, 0, e)]] : [[lerp(-0.4, 1.55, e), lerp(-1.6, 0.02, e)], [0.3, -2]];
    case "yuri": return [[1.35, -0.12], [0.4, -0.8]];
  }
  return st === "dash" ? [[Math.PI / 2 - 0.1, 0.1]] : st === "wall" ? [[-Math.PI / 2 + 0.5, 0.5]] : [[0.32, -1.25]];
}
function rigLeg(p, C, hx, hy, f, near, mode) {
  const set = rigSet(p, "leg"), r = RIG[set].leg, k = ik(hx, hy, f[0], f[1] - 2.4, TH, SHN, -1), md = near ? mode : "d", own = !!CREW_BY[set], a = Math.atan2(k.y - k.ky, k.x - k.kx) - Math.PI / 2, jet = !OV && set !== "aurora" && (p.dash > 0 || p.vy < -1 || p.met > 0);
  rigPut(set, "th", hx, hy, Math.atan2(k.ky - hy, k.kx - hx) - Math.PI / 2, C, md);
  if (jet && !own) at(k.kx, k.ky, a, () => { const l = 5 + Math.random() * 4, c = set === "meteor" ? "#4fe0ff" : "#ff8a2a"; for (const y of [3, 6]) { blob([[-3.6, y - 1], [-4.6 - l, y + 1.4, 1], [-3.6, y + 1.2]]); ctx.fillStyle = c; ctx.fill(); } glow(-6, 5, 8, c, 0.8); });
  rigPut(set, "leg", k.x, k.y, (f[2] || 0) * 0.8, C, md, { y0: r.cut - 4, px: r.ax, py: ART[`h_${set}_leg`].height - 2.4 / r.s }); rigPut(set, "leg", k.kx, k.ky, a, C, md, { y1: r.cut + 6 }); return k;
}
function rigHead(p, C, x, y, a, mode, k) { rigPut(rigSet(p, "head"), "head", x, y, a, C, mode, { k }); }
function rigBody(p, C, t) {
  ctx.save(); ctx.scale(HS, HS);
  const st = heroPoseName(p), H = CREW_BY[rigId(p)], q = blendPose(p, POSES[st](p, t)), free = st !== "hurt" && st !== "win", shoot = p.shootAnim > 0 || p.charge > 24, gun = shoot || q.gunShow, kick = p.muzzle > 0 && free ? p.muzzle * 0.16 : 0;
  const hx = -kick * 0.6, hy = q.hip, L = q.lean - kick * 0.05, sn = Math.sin(L), cs = Math.cos(L), loc = (x, y) => [hx + x * cs - y * sn, hy + x * sn + y * cs], ch = p.charge || 0;
  const mode = p.awake > 0 ? "f" + ((t >> 3) % 2 ? "#ffd23a" : "#ffe98a") : ch > 24 && (t >> (ch >= CH_BIG ? 1 : 2)) % 2 ? "f" + (ch >= CH_BIG ? "#fff3bd" : "#ffffff") : "n";
  const Cb = p.awake > 0 || mode !== "n" ? heroCol(p.weapon || "buster") : C, neck = loc(0.2, -11), sN = loc(-2.4, -8.7), sF = loc(3.2, -8.9), bs = rigSet(p, "body"), own = !!CREW_BY[bs], air = p.dash > 0 || st === "rise" || st === "fall" || st === "dash"; p.neck = [neck[0] - 1.4, neck[1] + 0.8];
  if (p.awake > 0 && !OV) { glow(0, -16, 30 + Math.sin(t * 0.3) * 3, "#ffb020", 0.55); for (let i = 0; i < 5; i++) { const y = -((t * 0.9 + i * 8) % 40); glow(Math.sin(i * 2.3 + t * 0.05) * 9, y, 3, "#fff0a8", 0.9 + y / 44); } }
  const SC_ = own ? null : p.weapon && p.weapon !== "buster" ? C : heroCol("buster") === C ? C : H.C, sw = 0.95; // 기본 모습은 목도리 없이 단순하게, 아머를 입으면 자기 색 목도리를 둘러요
  if (SC_) drawScarf(p, [SC_[1], SC_[2], dark(SC_[2], 0.4)], 7.4, sw * 0.9);
  if (!own) { const b = loc(-3, -8.4), fl = Math.sin(t * (air ? 0.5 : 0.06)) * (bs === "aurora" ? 0.12 : 0.04), a0 = ctx.globalAlpha; // 등에 달린 날개나 추진기
    if (!OV && air && bs !== "aurora") { const c = bs === "meteor" ? "#4fe0ff" : "#ffb52e", l = 7 + Math.random() * 5; const e = loc(-8, -4); blob([[e[0], e[1] - 2], [e[0] - l * cs - 2, e[1] + 3 + l * 0.4, 1], [e[0], e[1] + 2.4]]); ctx.fillStyle = c; ctx.fill(); glow(e[0] - 3, e[1] + 1, 11, c, 0.8); }
    if (bs === "aurora" && !OV) { glow(b[0] - 9, b[1] - 3, 20, "#ff9af0", 0.35); ctx.globalAlpha = a0 * 0.9; }
    const wa = L * 0.6 + ({ meteor: 0, aurora: air ? -0.1 : -0.32, nova: air ? 0.1 : 0.32 })[bs] + fl; rigPut(bs, "wing", b[0], b[1], wa, Cb, mode); ctx.globalAlpha = a0; }
  const gA = shoot && free ? aimPose(H, p, st) : null, aF = gA && gA[1] && !["run", "dash", "wall"].includes(st) || gA && gA[1] && (H.id === "kai" || H.id === "kang") ? gA[1] : q.armF; p.heldA = ["idle", "duck", "land"].includes(st) ? 0.85 + Math.sin(t * 0.045) * 0.03 : st === "win" ? -1.35 : 2.7;
  rigArm(p, Cb, sF[0], sF[1], aF[0], aF[1], false, false, mode, t);
  const flat = p.onGround !== false && ["idle", "run", "duck", "dash", "land", "skid"].includes(st); if (flat) { ctx.save(); ctx.beginPath(); ctx.rect(-60, -90, 120, 90.8); ctx.clip(); }
  rigLeg(p, Cb, hx + 1.6 * cs, hy, q.far, false, mode); disc(hx, hy - 0.4, 2.7, 2.2); paint(OV || "#241c40", 0.8); { const tk = H.id === "tan", hi = !tk && (p.combo || 0) % 4 === 3, kk = p.shootAnim > 0 && free && st !== "wall" && (tk || H.id === "kai" && (p.combo || 0) % 4 > 1) ? ease(clamp((14 - p.shootAnim) / 5, 0, 1)) * (p.shootAnim < 3 ? p.shootAnim / 3 : 1) : 0; rigLeg(p, Cb, hx - 1.2 * cs, hy + 0.2, kk ? [lerp(q.near[0], tk ? 13.5 : hi ? 14.6 : 16, kk), lerp(q.near[1], tk ? -7.5 : hi ? -21 : -12.5, kk), lerp(q.near[2] || 0, tk ? -0.75 : hi ? -1.7 : -1.2, kk)] : q.near, true, mode); } if (flat) ctx.restore();
  rigPut(bs, "body", hx, hy + 0.6, L, Cb, mode);
  if (!OV && !own) { const c = loc(...({ meteor: [1, -5.6], aurora: [1.4, -8.4], nova: [2.4, -7] })[bs]); glow(c[0], c[1], 6 + Math.sin(t * 0.08) * 1.4 + (ch > 24 ? 4 : 0), { meteor: "#4fe0ff", aurora: "#ff7ad8", nova: "#ff8a2a" }[bs], 0.55); }
  if (SC_) drawScarf(p, SC_, 0, sw, true);
  const hd = q.head + L * 0.25 - (gA ? aimRad(p) * 0.28 : 0); rigHead(p, Cb, neck[0] + 0.3 + sn * 1.2, neck[1] + 0.9, hd, mode);
  const armN = gA ? gA[0] : q.armN; rigArm(p, Cb, sN[0] - kick, sN[1], armN[0], armN[1], true, gun && st !== "hurt", mode, t, gA ? gA[2] : undefined);
  ctx.restore();
}
const heroBody = (p, C, t) => rigReady() ? rigBody(p, C, t) : heroBodyV(p, C, t);
const heroHead = (C, face, t, p) => rigReady() ? rigHead(p, C, -0.6, 7.6, 0, face === "hurt" ? "f#ff5a5a" : "n", { meteor: 0.96, aurora: 0.94, nova: 0.92 }[rigSet(p, "head")] || 1.04) : heroHeadV(C, face, t, p);
/* 게임 속 크기에서는 따로 그린 뒤 밝은 테두리를 둘러서 배경에서 또렷하게 보여요 */
const HBUF = document.createElement("canvas"), HBUF2 = document.createElement("canvas");
const RIMC = { base: "#ffffff", meteor: "#b8f0ff", aurora: "#ffb8f4", nova: "#ffd86a" };
let rigLast = {};
function rigOutlined(p, C, t, x, y, sx, sy) {
  const M = ctx.getTransform(), S = Math.hypot(M.a, M.b), R = Math.ceil(56 * Math.abs(sy) * S), H = Math.ceil(78 * Math.abs(sy) * S), W = R * 2; if (HBUF.width !== W || HBUF.height !== H) { HBUF.width = HBUF2.width = W; HBUF.height = HBUF2.height = H; }
  const keep = LITE && p === player && rigLast.p === p && frame - rigLast.f === 1 && rigLast.sx === sx && rigLast.sy === sy && rigLast.o === OV && rigLast.C === C[0]; if (!keep) rigLast = { p, f: frame, sx, sy, o: OV, C: C[0] }; const g = HBUF.getContext("2d"), g2 = HBUF2.getContext("2d"), foot = H - 16 * Math.abs(sy) * S, old = ctx, X = Math.round(M.a * x + M.e), Y = Math.round(M.d * y + M.f), al = old.globalAlpha; if (!keep) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(sx * S, 0, 0, sy * S, R, foot); g.globalAlpha = 1; g.lineJoin = "round";
  ctx = g; try { rigBody(p, C, t); } finally { ctx = old; }
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = "source-over"; g2.clearRect(0, 0, W, H); const w = Math.max(1, Math.round(S * 0.5)); for (const [a, b] of [[w, 0], [-w, 0], [0, w], [0, -w]]) g2.drawImage(HBUF, a, b); g2.globalCompositeOperation = "source-in"; g2.fillStyle = OV || RIMC[gearOf(p).set] || RIMC.base; g2.fillRect(0, 0, W, H); }
  old.save(); old.setTransform(1, 0, 0, 1, 0, 0); old.globalAlpha = al * 0.8; old.drawImage(HBUF2, X - R, Y - foot); old.globalAlpha = al; old.drawImage(HBUF, X - R, Y - foot); old.restore();
}
