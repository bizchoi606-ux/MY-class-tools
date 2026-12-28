/* ============ 퀘스트 무대: 상대마다 다른 곳에서 겨뤄요 ============
   P [그림, x, z, 높이, 뒤집기], floor 바닥 색, tint 화면 전체 빛깔 */
const ARENA = {
  sy: { tint: [1.12, 0.94, 0.74], floor: [1.1, 0.9, 0.7], P: [["gate", 0, 13, 8.6], ["banner", -5.8, 6.4, 3.4], ["banner", 5.8, 6.4, 3.4, 1], ["banner", -9.4, 6.6, 3.4], ["banner", 9.4, 6.6, 3.4, 1], ["wallseg", -9.5, 8, 2.6], ["wallseg", -12.2, 8, 2.6], ["wallseg", 9.5, 8, 2.6], ["wallseg", 12.2, 8, 2.6]], lamp: 1 },
  ck: { tint: [0.86, 1.04, 1.06], floor: [0.5, 0.82, 0.42], P: [["ger", -0.6, 15, 4], ["ger", -7.4, 10.5, 3.4], ["ger", 7.6, 11, 3.6], ["ger", 14, 14, 3.6], ["horseV", 3.9, 9, 1.9, 1], ["banner", -3.6, 7, 3.6], ["banner", 11, 8, 3.4, 1]] },
  hd: { tint: [1.14, 0.86, 0.78], floor: [0.95, 0.82, 0.74], P: [["wship", -8.6, 14, 6.4], ["wship", 0.6, 16, 6.6, 1], ["wship", 9.4, 14, 6.2], ["fort", -6.4, 8.4, 2.9], ["fort", 6.8, 8.4, 2.9], ["banner", -3, 7, 3.2], ["banner", 3.2, 7, 3.2, 1]], fire: [-6.4, 6.8], lamp: 1, sea: 1 },
  it: { tint: [0.84, 0.9, 1.1], P: [["brick", 0, 12.5, 7.4], ["pine", -8.2, 8, 6], ["pine", 8.6, 8, 6, 1]], wall: 1, lamp: 1 },
  iw: { tint: [0.98, 0.8, 1.06], P: [["brick", 0, 12.5, 7.4, 1], ["pine", -8.6, 8, 6, 1], ["pine", 8.2, 8, 6]], wall: 1, lamp: 1, rain: 1 },
  ht: { tint: [1.16, 0.8, 0.7], floor: [0.72, 0.66, 0.68], P: [["ruin", -8.4, 12, 7.4], ["ruin", 1, 15, 7, 1], ["ruin", 9.6, 12, 7.8, 1], ["tank", -4.2, 7.6, 2.3], ["tank", 6, 7.8, 2.3, 1]], fire: [-9, 1.8, 9.4], beam: 1 },
  tj: { tint: [0.9, 0.94, 0.86], floor: [0.7, 0.74, 0.68], P: [["warship", -1.6, 18, 6], ["ruin", -10.4, 10, 5.6], ["ruin", 10.6, 10, 5.6, 1]], fire: [-10, 10.4], sea: 1, beam: 1, planes: 1, rain: 1 },
  ag: { tint: [1, 1, 1], net: 1 },
};
function drawNet(k) { // AGI가 사는 디지털 세계
  const t = stage.t, red = stage.hot ? 1 : 0, A = red ? [1, 0.34, 0.3] : [0.24, 0.8, 1], B = red ? [1, 0.7, 0.3] : [0.75, 0.4, 1], s = (c, m) => [c[0] * m * k, c[1] * m * k, c[2] * m * k], hz = cam.up + 0.04, px = cam.x * 0.012;
  ndc(R.sky, -1.15 - px, hz - 0.12, 1.15 - px, 1.25, s(red ? [0.6, 0.16, 0.26] : [0.24, 0.3, 0.62], 1), 1); spr(R.glow, cam.x * 0.6, 4, 34, 60, 22, s(A, 0.7), 0.6, 1);
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 2.5 + (i % 3) * 0.4 + cam.x * 0.35, h = 3 + (i * 7 % 11) * 0.62, z = 22 + (i % 4) * 2; spr(R.dot, x, h / 2, z, 2.1, h, s([0.05, 0.07, 0.16], 1.2), 0.96, 0); beam(R.beam, x - 1.02, 0, x - 1.02, h, z - 0.1, 0.09, s(A, 1), 0.8); for (let j = 0; j < 7; j++) if ((i * 5 + j * 3 + (t >> 5)) % 4 === 0) spr(R.dot, x + (j % 3 - 1) * 0.5, 0.6 + j * 0.9 % h, z - 0.15, 0.3, 0.2, s(j % 2 ? A : B, 1), 0.9, 0.8); }
  for (let i = 0; i < 44; i++) { const x = ((i * 0.618) % 1 - 0.5) * 34 + cam.x * 0.5, v = 0.02 + (i % 5) * 0.006, y = 10 - ((t * v + i * 1.7) % 11), z = 10 + (i % 6) * 2; for (let j = 0; j < 4; j++) spr(R[(i + j + (t >> 4)) % 2 ? "bit1" : "bit0"], x, y + j * 0.62, z, 0.36, 0.48, s(red ? [1.4, 0.5, 0.45] : [1, 1, 1], 0.8), (4 - j) / 4 * 0.5); }
  /* 가운데 떠 있는 커다란 눈 */
  const ey = 5.6 + Math.sin(t * 0.03) * 0.2; for (let i = 0; i < 3; i++) spr(R.ring2, cam.x * 0.5, ey, 18 - i * 0.1, 6 + i * 1.8, 6 + i * 1.8, s(i % 2 ? B : A, 1), 0.65, 1, t * 0.01 * (i % 2 ? -1 : 1)); spr(R.glow, cam.x * 0.5, ey, 17.6, 6, 6, s(A, 1), 0.7, 1); spr(R.dot, cam.x * 0.5 - cam.x * 0.06, ey, 17.5, 1.5, 1.5, s([1, 1, 1], 1.2), 1, 0.4);
  flat(R.dot, cam.x, 6, 44, 24, s([0.03, 0.05, 0.13], 1), 1); const off = (t * 0.012) % 1.6;
  for (let i = -13; i <= 13; i++) flat(R.dot, i * 1.6, 6, 0.05, 24, s(A, 1), 0.5, 0.9, 0); for (let j = 0; j < 13; j++) flat(R.dot, cam.x, -5 + j * 1.6 - off, 44, 0.05, s(j % 4 ? A : B, 1), 0.6, 0.9); flat(R.glow, cam.x, 0.6, 16, 5, s(A, 1), 0.35, 1);
}
function drawArena(q, k, T, mul) {
  const t = stage.t; if (q.net) { drawNet(k); return; }
  if (q.sea) { flat(R.sea, cam.x, 21, 70, 20, mul(0.5, 0.62, 0.8), 1); for (let i = 0; i < 24; i++) { const x = cam.x + ((i * 7.7) % 46) - 23, a = Math.max(0, Math.sin(t * 0.04 + i * 2.1)); spr(R.dot, x, 0.05, 11.4 + (i * 5 % 9), 0.9 * a, 0.06, mul(0.8, 0.9, 1), a, 0.6); } }
  for (const [n, x, z, h, f] of [...q.P].sort((a, b) => b[2] - a[2])) { const u = R[n], d = clamp(1.06 - z * 0.022, 0.62, 1); if (n === "banner") spr(R.shadow, x, 0.05, z, 1.6, 0.3, [0, 0, 0], 0.4); spr(u, x, h / 2, z, wOf(u, h), h, mul(d, d, d), 1, 0, n === "banner" || n === "pine" ? Math.sin(t * 0.02 + x) * 0.012 : n === "wship" || n === "warship" ? Math.sin(t * 0.012 + x) * 0.012 : 0, !!f); }
  if (q.beam) for (const [x, p] of [[-7, 0], [5, 2], [12, 4]]) { const a = Math.sin(t * 0.008 + p) * 0.5 + 1.57; beam(R.beam, x, 2, x + Math.cos(a) * 15, 2 + Math.sin(a) * 15, 20, 0.4, mul(0.8, 0.86, 1), 0.3, 1, 3); }
  if (q.planes) for (let i = 0; i < 3; i++) { const x = 20 - ((t * 0.03 + i * 14) % 42); spr(R.plane, x, 7.4 + i * 0.7, 24, 2.4, 1.25, mul(0.5, 0.52, 0.6), 1, 0, 0, true); }
  for (const x of q.fire || []) { const g = 0.8 + Math.sin(t * 0.17 + x) * 0.2; spr(R.glow, x, 2.2, 8, 7, 5, mul(1, 0.46, 0.2), 0.5 * g, 1); if (stage.dim < 0.3 && t % 6 === (Math.abs(x | 0) % 6)) part(x + rnd(-1, 1), 1.6, 7.6, rnd(-0.01, 0.01), 0.03, 0, 60, 0.3, FC[1], FE, { add: 0.5 }); }
  if (q.rain) for (let i = 0; i < 40; i++) { const x = cam.x + ((i * 0.618) % 1 - 0.5) * 24, y = 8 - ((t * 0.3 + i * 1.73) % 8.4), z = (i % 7) * 0.9; beam(R.beam, x, y, x + 0.12, y + 0.7, z, 0.025, mul(0.62, 0.78, 1), 0.35); }
}
