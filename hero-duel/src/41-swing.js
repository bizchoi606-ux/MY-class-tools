/* ============ 무기마다 다른 휘두름과 맞는 느낌 ============ */
const thrust = (f, len, w, c) => { const d = f.face, x = f.x + d * 0.5, y = f.y + 0.95; act({ life: 10, draw(o, t) { const a = 1 - t, L = len * eOut(t * 2.4); beam(R.beam, x, y, x + d * L, y, -0.12, w * a, c, a, 1, w * 0.1 * a); beam(R.beam, x, y, x + d * L, y, -0.13, w * 0.3 * a, WHITE, a, 1, 0.01); } }); };
const fling = (f, q, n, s, sp = 0.13) => { for (let i = 0; i < n; i++) { const a = rnd(-0.7, 0.9), v = rnd(0.5, 1) * sp, x = f.x + f.face * 1.1, y = f.y + 0.95, vx = Math.cos(a) * v * f.face, vy = Math.sin(a) * v, r = rnd(0, 6); act({ life: 34, draw: (o, t) => spr(q, x + vx * o.t, y + vy * o.t - o.t * o.t * 0.0014, -0.1, wOf(q, s), s, WHITE, 1 - t, 0, r + o.t * 0.12) }); } };
const spray = (f, n, cols, c2, o) => { const d = f.face; burst(f.x + d * 1.2, f.y + 0.95, n, 0.17, cols, c2, { a0: d > 0 ? -0.9 : 2.24, a1: d > 0 ? 0.9 : 4.04, life: 26, ...o }); };
const SWING = {
  sword: (f, m, c) => { act({ life: 14, draw: (o, t) => spr(R.star, f.x + f.face * (0.9 + t), f.y + 1.5 - t, -0.2, 0.5 * (1 - t), 0.5 * (1 - t), WHITE, 1, 0.8, t * 3) }); },
  ring: (f, m, c) => { act({ life: 13, draw: (o, t) => { const s = m.arc.s * (0.6 + eOut(t) * 0.3); spr(R.arcthin, f.x + f.face * 0.4, f.y + 0.95, -0.13, s, s * (m.arc.fl || 1), c, 1 - t, 1, (1.6 - t * 3) * f.face, f.face < 0); } }); },
  big: (f, m, c) => { spray(f, 14, [WHITE, c], c, { size: 0.12, g: 0.005 }); dust(f.x + f.face * 1.5, 5, 1); if (m.big) { sfx.boom(0.3); ringFx(f.x + f.face * 1.6, 1.3, c, 18); } },
  spear: (f, m, c) => thrust(f, m.rng + 0.9, 0.55, c), rifle: (f, m, c) => dust(f.x + f.face, 3), bow: (f, m, c) => thrust(f, 1.6, 0.2, c),
  brush: (f, m) => { spray(f, 20, hex("#2b2638"), hex("#5a5470"), { size: 0.13, add: 0, g: 0.004 }); act({ life: 26, draw: (o, t) => spr(R.arc, f.x + f.face * 0.6, f.y + 0.95, -0.09, m.arc.s * 0.95, m.arc.s * 0.95 * (m.arc.fl || 1), [0.1, 0.09, 0.15], 0.8 * (1 - t), 0, m.arc.r1 * f.face, f.face < 0) }); },
  fan: f => fling(f, R.peony, 5, 0.3), flag: (f, m) => { spray(f, 16, [WHITE, hex("#ff5a5a"), hex("#4a8aff")], WHITE, { size: 0.09 }); act({ life: 18, draw: (o, t) => { for (const [y, c] of [[0.2, "#ff5a5a"], [-0.2, "#4a8aff"]]) beam(R.beam, f.x, f.y + 0.95 + y, f.x + f.face * 2.4 * eOut(t * 2), f.y + 0.95 + y + Math.sin(t * 6) * 0.3, -0.13, 0.2 * (1 - t), hex(c), 1 - t); } }); },
  scepter: (f, m, c) => { const x = f.x + f.face * 1.2; act({ life: 20, draw: (o, t) => spr(R.ring2, x, f.y + 1, -0.12, 2.4 * eOut(t), 2.4 * eOut(t), hex("#7ff0c0"), 1 - t, 1, t * 3) }); }, cane: f => { spray(f, 10, [PAPER, hex("#d8c0a0")], hex("#8a7058")); fling(f, R.page, 1, 0.3); },
  mega: (f, m, c) => { for (let i = 0; i < (m.big ? 3 : 2); i++) act({ life: 16 + i * 5, draw: (o, t) => { const s = (0.8 + i * 0.5) * (0.6 + eOut(t)); spr(R.ring, f.x + f.face * (1 + eOut(t) * 0.8), f.y + 1.1, -0.12, s * 0.5, s * 1.3, c, 1 - t, 1); } }); },
  orb: (f, m, c) => { const x = f.x + f.face * 1.3; act({ life: 16, draw: (o, t) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 3, r = 0.3 + eOut(t); spr(R[i % 2 ? "bit1" : "bit0"], x + Math.cos(a) * r, f.y + 1 + Math.sin(a) * r, -0.12, 0.26, 0.34, WHITE, 1 - t); } } }); light(x, f.y + 1, 1.8, c, 12); },
  chilji: (f, m, c) => { for (let i = 0; i < 3; i++) act({ life: 13 + i * 3, draw: (o, t) => { const s = m.arc.s * (0.5 + i * 0.22) * (0.7 + eOut(t) * 0.3); spr(R.arcthin, f.x + f.face * 0.5, f.y + 0.95, -0.13, s, s * (m.arc.fl || 1), i % 2 ? GOLD : ICE, 1 - t, 1, (1.5 - t * 3) * f.face, f.face < 0); } }); },
  lantern: (f, m) => { const x = f.x + f.face * 1.3, c = hex("#ffd070"); light(x, f.y + 1, 2.4, c, 18); act({ life: 18, draw: (o, t) => { const s = (m.big ? 3 : 2.2) * eOut(t); spr(R.glow, x, f.y + 0.95, -0.12, s, s, c, 0.8 * (1 - t), 1); } }); spray(f, 10, FC, FE, { size: 0.1 }); },
  watch: (f, m) => { const x = f.x + f.face * 1.2; act({ life: 22, draw: (o, t) => { const s = m.big ? 2.2 : 1.6; spr(R.ring, x, f.y + 1, -0.12, s, s, GOLD, 1 - t, 1); for (const [l, k] of [[0.8, 9], [0.5, 2]]) { const a = -t * k; beam(R.beam, x, f.y + 1, x + Math.cos(a) * s * l / 2, f.y + 1 + Math.sin(a) * s * l / 2, -0.13, 0.09, WHITE, 1 - t, 1); } } }); },
  halberd: (f, m, c) => { thrust(f, m.rng + 0.8, 0.5, c); act({ life: 14, draw: (o, t) => { const s = 1.5 * (0.7 + eOut(t) * 0.5); spr(R.arcthin, f.x + f.face * (m.rng + 0.2), f.y + 0.95, -0.13, s, s, c, 1 - t, 1, (1.2 - t * 2.4) * f.face, f.face < 0); } }); },
  redbook: f => { spray(f, 10, [PAPER, hex("#ff9a8a")], hex("#a02020")); fling(f, R.page, 3, 0.28); },
  hammer: (f, m) => { const x = f.x + f.face * 1.4; burst(x, f.y + 0.7, 22, 0.2, FC, FIRE, { life: 24, size: 0.06, g: 0.008 }); ringFx(x, m.big ? 1.7 : 1, hex("#ffd890"), 18); sfx.anvil(m.big); if (m.big) fling(f, R.gear, 2, 0.45, 0.1); },
};
SWING.mace = SWING.big;
const WSND = { brush: "brush", fan: "gust2", flag: "gust2", scepter: "chime", cane: "wood", hammer: "slash", rifle: "wood", redbook: "brush", watch: "tick", lantern: "gust2", mega: "chime", orb: "zap" };
/* 맞은 자리에 튀는 것 */
const HITFX = { brush: (x, y) => burst(x, y, 18, 0.16, hex("#2b2638"), hex("#5a5470"), { size: 0.15, add: 0, g: 0.005, life: 30 }), fan: (x, y, f) => fling(f, R.peony, 4, 0.26, 0.17), hammer: (x, y) => burst(x, y, 20, 0.24, FC, FIRE, { size: 0.06, g: 0.008 }), scepter: (x, y) => burst(x, y, 16, 0.18, hex("#c0ffe0"), hex("#1f7a5a"), {}), flag: (x, y) => burst(x, y, 16, 0.18, [hex("#ff5a5a"), hex("#4a8aff"), WHITE], WHITE, {}), big: x => dust(x, 6, 1), mace: x => dust(x, 6, 1) };
/* 발차기: 발끝이 바람을 가르는 모양 */
function kickSwing(f, m) {
  slash(f, { ...m.arc, ox: 0.6, c: hex("#ffe2b0") }); m.big ? sfx.gust2() : sfx.dash(); const x = f.x + f.face * 1.2; if (m.air) return;
  if (m.low) { for (let i = 0; i < 4; i++) dust(f.x + f.face * (0.5 + i * 0.4), 4); act({ life: 16, layer: "floor", draw: (o, t) => flat(R.ring2, f.x, 0, 4 * eOut(t), 2.2 * eOut(t), hex("#ffe2b0"), 1 - t, 0.8) }); }
  else { dust(f.x - f.face * 0.2, m.big ? 6 : 2); if (m.big) thrust(f, 1.5, 0.35, hex("#ffd08a")); }
}
function kickHit(x, y, b) { act({ life: 14, draw: (o, t) => { const s = (b ? 2.6 : 1.5) * eOut(t); spr(R.ring, x, y, -0.15, s, s, hex("#ffd08a"), 1 - t, 1); } }); burst(x, y, b ? 22 : 10, b ? 0.2 : 0.13, [WHITE, hex("#ffd08a")], hex("#c86a2a"), { life: 20, size: 0.09 }); }
