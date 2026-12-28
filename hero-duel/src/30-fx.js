/* ============ 입자와 효과 ============ */
const PMAX = 5200, PF = 20, pd = new Float32Array(PMAX * PF); let pn = 0, QP = 1; // QP = 입자 양 (느린 기기에서는 저절로 줄어요)
function part(x, y, z, vx, vy, vz, life, size, c, c2, o) {
  if (pn >= PMAX) return; const i = pn++ * PF, q = o || {}; pd[i] = x; pd[i + 1] = y; pd[i + 2] = z; pd[i + 3] = vx; pd[i + 4] = vy; pd[i + 5] = vz; pd[i + 6] = pd[i + 7] = life; pd[i + 8] = size;
  pd[i + 9] = c[0]; pd[i + 10] = c[1]; pd[i + 11] = c[2]; pd[i + 12] = c2[0]; pd[i + 13] = c2[1]; pd[i + 14] = c2[2]; pd[i + 15] = q.add ?? 0.5; pd[i + 16] = q.g ?? 0; pd[i + 17] = q.dr ?? 0.96; pd[i + 18] = q.glow ? 1 : 0; pd[i + 19] = q.grow ?? 0;
}
function tickParts() {
  for (let k = 0; k < pn; k++) { const i = k * PF; if (--pd[i + 6] <= 0) { pn--; if (k !== pn) pd.copyWithin(i, pn * PF, pn * PF + PF); k--; continue; } const d = pd[i + 17]; pd[i + 3] *= d; pd[i + 4] = pd[i + 4] * d - pd[i + 16]; pd[i + 5] *= d; pd[i] += pd[i + 3]; pd[i + 1] += pd[i + 4]; pd[i + 2] += pd[i + 5]; pd[i + 8] += pd[i + 19]; if (pd[i + 1] < 0.02 && pd[i + 4] < 0) { pd[i + 1] = 0.02; pd[i + 4] *= -0.3; pd[i + 3] *= 0.7; } }
}
function drawParts(back) {
  const c = [0, 0, 0]; for (let k = 0; k < pn; k++) { const i = k * PF, z = pd[i + 2]; if ((z > 0.05) !== back) continue; const t = 1 - pd[i + 6] / pd[i + 7]; c[0] = lerp(pd[i + 9], pd[i + 12], t); c[1] = lerp(pd[i + 10], pd[i + 13], t); c[2] = lerp(pd[i + 11], pd[i + 14], t); const gw = pd[i + 18], s = pd[i + 8] * (t > 0.6 ? (1 - t) / 0.4 * 0.7 + 0.3 : 1); spr(gw ? R.glow : R.dot, pd[i], pd[i + 1], z, s, s, c, gw ? 1 - t : t > 0.8 ? (1 - t) * 5 : 1, pd[i + 15]); }
}
const Nq = n => Math.max(1, Math.round(n * QP));
function burst(x, y, n, sp, c, c2, o = {}) { for (let i = Nq(n); i--;) { const a = rnd(o.a0 ?? 0, o.a1 ?? TAU), v = sp * rnd(0.25, 1), p = rnd(-0.5, 0.5); part(x + rnd(-1, 1) * (o.r || 0), y + rnd(-1, 1) * (o.r || 0), o.z ?? rnd(-0.3, 0.3), Math.cos(a) * v, Math.sin(a) * v, p * v, rnd(0.5, 1) * (o.life || 30), rnd(0.6, 1.3) * (o.size || 0.08), pick(Array.isArray(c[0]) ? c : [c]), c2 || c, o); } }
const FC = [hex("#fffbe0"), hex("#ffe27a"), hex("#ffb13a")], FE = hex("#c81e10"), SMOKE = hex("#2a2030");
function fireball(x, y, k = 1, z) { burst(x, y, 60 * k, 0.12 * k, FC, FE, { life: 34, size: 0.2 * k, g: -0.0012, dr: 0.9, z, add: 0.18, grow: 0.002 }); burst(x, y, 14 * k, 0.05 * k, SMOKE, SMOKE, { life: 60, size: 0.26 * k, g: -0.0016, dr: 0.93, z, add: 0 }); burst(x, y, 26 * k, 0.26 * k, FC, FIRE, { life: 34, size: 0.06, g: 0.006, z }); light(x, y, 4 * k, FIRE, 16); ringFx(x, 1.6 * k, FIRE, 22); }
function splash(x, y, n, c = SEA) { burst(x, y, n, 0.2, [WHITE, c, hex("#bff0ff")], c, { a0: 0.5, a1: 2.6, life: 44, size: 0.09, g: 0.009, dr: 0.98 }); }
/* 잠깐 보였다 사라지는 그림들 */
let fx = [];
const act = o => { o.t = 0; o.layer = o.layer || "front"; fx.push(o); return o; };
function tickFx() { for (const o of fx) { o.t++; o.tick && o.tick(o); } fx = fx.filter(o => !o.dead && o.t < o.life); }
function drawFx(layer) { for (const o of fx) if (o.layer === layer && o.draw) o.draw(o, o.t / o.life); }
function light(x, y, s, c, life = 14, z = 0) { act({ life, layer: "front", draw: (o, t) => spr(R.glow, x, y, z, s * (0.7 + t * 0.5), s * (0.7 + t * 0.5), c, (1 - t) * 0.5, 1) }); act({ life, layer: "floor", draw: (o, t) => flat(R.glow, x, z, s * 1.7, s * 1.7, c, (1 - t) * 0.55, 1) }); }
function ringFx(x, s, c, life = 26, R0 = "ring", z = 0) { act({ life, layer: "floor", draw: (o, t) => { const w = s * 2 * eOut(t); flat(R[R0], x, z, w, w, c, (1 - t) ** 1.4, 1, t * 2); } }); }
function slash(f, o) { const d = f.face, x = f.x + d * (o.ox ?? 0.5), y = f.y + (o.oy ?? 0.95), c = o.c, S = o.s; act({ life: 11, draw: (q, t) => { const r = (o.r0 + (o.r1 - o.r0) * eOut(t * 1.6)) * d, a = (1 - t) ** 1.2, k = 0.85 + eOut(t) * 0.25; spr(R.arc, x, y, -0.1, S * k, S * k * (o.fl || 1), c, a, 0.8, r, d < 0); spr(R.arcthin, x, y, -0.12, S * k * 1.05, S * k * 1.05 * (o.fl || 1), WHITE, a, 0.9, r, d < 0); } }); for (let i = Nq(16); i--;) { const a = rnd(-1.1, 1.1); part(x + d * Math.cos(a) * S * 0.42, y + Math.sin(a) * S * 0.42, rnd(-0.2, 0.2), d * rnd(0.01, 0.09), Math.sin(a) * rnd(0, 0.07), 0, rnd(12, 30), rnd(0.04, 0.09), WHITE, c, {}); } }
function spark(x, y, c, big) { burst(x, y, big ? 40 : 18, big ? 0.34 : 0.24, [WHITE, c, c], c, { life: 22, size: 0.075, g: 0.004 }); const a = rnd(-0.6, 0.6), s = big ? 3.4 : 2; act({ life: 9, draw: (o, t) => { for (let i = 0; i < 3; i++) { const b = a + i * 1.05, l = s * (0.8 - t * 0.4) / (i ? 1.8 : 1); beam(R.beam, x - Math.cos(b) * l, y - Math.sin(b) * l, x + Math.cos(b) * l, y + Math.sin(b) * l, -0.15, 0.19 * (1 - t), WHITE, 0.8); } } }); light(x, y, big ? 2.6 : 1.5, c, 12); }
/* 떠오르는 숫자는 화면 글자(HTML)로 보여 줘요 */
const pops = []; function popText(x, y, s, cls = "") { const e = document.createElement("b"); e.className = "pop " + cls; e.textContent = s; $("pops").append(e); pops.push({ e, x, y, t: 0 }); }
function tickPops() { for (const p of pops) { p.t++; p.y += 0.022 * (1 - p.t / 60); if (p.t > 44) p.e.remove(); } for (let i = pops.length; i--;) if (pops[i].t > 44) pops.splice(i, 1); }
function drawPops() { const W = cv.clientWidth, H = cv.clientHeight; for (const p of pops) { const w = cam.d, X = ((p.x - cam.x) * FX / w + 1) / 2 * W, Y = (1 - ((p.y - cam.y) * FY / w + cam.up)) / 2 * H; p.e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%) scale(${(1 + 0.9 * (1 - eOut(p.t / 9))).toFixed(2)})`; p.e.style.opacity = p.t > 32 ? (44 - p.t) / 12 : 1; } }
