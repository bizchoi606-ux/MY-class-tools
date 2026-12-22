/* ============ 아머 입은 모습: 파츠마다 갑옷 색과 모양이 바뀌어요 ============ */
const GPAL = {
  meteor: { c: ["#e6f5ff", "#4f94ff", "#1f3fae"], n: ["#5a6a9a", "#26305e", "#141a3a"], g: ["#e0ffff", "#4ff0ff", "#1a8ac8"] },
  aurora: { c: ["#ffffff", "#c79cff", "#6b3fc4"], n: ["#7a5ab0", "#3f2470", "#241344"], g: ["#ffe6fa", "#ff7ad8", "#b8359a"] },
  nova: { c: ["#fffbe0", "#ffc83a", "#a8601a"], n: ["#5a4a58", "#241a2c", "#120c1a"], g: ["#ffe0c8", "#ff5a4a", "#a8122e"] },
};
const gearOf = p => p.wear || AR;
/* 파츠가 있으면 그 파츠를 그리는 동안만 색을 바꿔요 */
function inGear(k, p, fn) { const g = gearOf(p), P = g[k] && GPAL[g.set]; if (!P) return fn(null); const a = CREAM, b = NAVY, c = GOLD; CREAM = P.c; NAVY = P.n; GOLD = P.g; fn(g.set, P); CREAM = a; NAVY = b; GOLD = c; }
const heroHeadV = (C, face, t, p) => inGear("head", p, (s, P) => {
  if (s === "nova") { if (!OV) glow(-2, -4, 17, "#ffd34d", 0.7); for (let i = 0; i < 9; i++) at(-2.4, -2.4, -2.9 + i * 0.36 + Math.sin(t * 0.03) * 0.05, () => { poly([[7.6, -1.1], [12.4 + (i % 2) * 2.6, 0], [7.6, 1.1]]); paint(cel(P.c, 8, 0, 14, 0), 0.8); }); }
  heroHead0(C, face, t, p); if (!s) return;
  if (s === "aurora") { blob([[1.4, -5.8, 1], [-4.4, -9.4], [-4.6, -14.4], [-0.6, -18.6, 1], [-1.8, -13.8], [0.8, -10.2], [4.6, -10], [7.4, -14.4], [6.8, -18, 1], [10.4, -13], [8.4, -8], [4.8, -5.2, 1]]); paint(cel(["#ffffff", P.g[0], P.g[1]], 3, -18, 2, -5), 1.2); }
  else { const h = s === "nova" ? 1.1 : 1; for (const [a, l] of [[-2.5, 15 * h], [-1.02, 14.4 * h]]) at(3.4, -5, a, () => { poly([[-1, -1.5], [l * 0.45, -1.9], [l, 0.2], [l * 0.4, 1.4], [-1, 1.4]]); paint(cel(P.g, 0, -1.6, l, 1), 1.05); }); }
  if (!OV) glow(4.2, -3.4, 5, P.g[1], 0.8);
});
function gearLeg(s, P, near, C, p) {
  if (!s) return; const jet = p.dash > 0 || p.met > 0 || p.vy < -1;
  if (s === "aurora" || s === "nova") for (const a of [-2.5, -3]) at(-2.6, 7.4, a, () => { blob([[0, -1.4], [5, -2], [9.4, 0.2, 1], [4.6, 1.4], [0, 1.2]]); paint(cel(["#ffffff", P.g[0], P.g[1]], 0, 0, 9, 0), 0.9); });
  if (s !== "aurora") { blob([[-2.4, 0.6, 1], [-5.8, 1.6, 1], [-6.4, 5.6], [-5, 8.2, 1], [-2.6, 7.6, 1]]); paint(cel(near ? P.c : [P.c[1], P.c[2], dark(P.c[2], 0.3)], -3, 1, -6, 7), 1.15); seam([[-5, 3], [-4.6, 6.4]], P.g[1], 0.8); if (jet && !OV) { blob([[-6, 7.6], [-5.6, 14 + Math.random() * 4, 1], [-3.2, 7.6]]); ctx.fillStyle = P.g[1]; ctx.fill(); glow(-4.6, 11, 8, P.g[1], 0.8); } }
}
function gearArm(s, P, near, gun, p) { // 팔꿈치 좌표계: 두꺼운 포신
  if (!s) return; const op = gun ? 1 : 0;
  if (s === "aurora") for (const d of [-1, 1]) { blob([[0, 2.4 * d], [5, 4.4 * d], [12.5 + op * 3, 3.1 * d, 1], [5.6, 2 * d]]); paint(cel(["#ffffff", P.g[0], P.g[1]], 0, 0, 12, 0), 0.95); }
  else { blob([[-3, -4, 1], [3.4, -5], [7.4, -3.8, 1], [7.4, -1.4], [-1.6, -1.6]]); paint(cel(near ? P.c : [P.c[1], P.c[2], dark(P.c[2], 0.3)], 0, -5, 0, -1), 1.15); seam([[-1.6, -3], [3.4, -3.8], [6.2, -3]], P.g[1], 0.8); if (gun) { rrect(6, -3.4, 5.4, 6.8, 1.2); paint(cel(P.n, 0, -3.4, 0, 3.4), 1.1); rrect(9.4, -4, 2.4, 8, 1); paint(cel(P.g, 0, -4, 0, 4), 1); } }
}
function gearShoulder(s, P, near) {
  if (!s) return; const c = near ? P.c : [P.c[1], P.c[2], dark(P.c[2], 0.3)];
  if (s === "aurora") { blob([[-6.4, -1, 1], [-5.6, -5.4], [0, -7], [5, -4.4], [4.6, 0.6, 1], [0, -1.8]]); paint(cel(c, 0, -7, 0, 1), 1.25); seam([[-4.8, -2.4], [0, -4.4], [4, -2]], P.g[1], 0.9); }
  else { poly([[-12, -7.6], [-3, -6.8], [5.2, -5], [5.4, 0.2], [0.4, -1], [-6.4, 1.8]]); paint(cel(c, 0, -7, -3, 2), 1.35); seam([[-9.4, -5.6], [-3, -4.6], [3.8, -3]], P.g[1], 0.95); if (s === "nova") { poly([[-6, 0.4], [-13.4, 2.4], [-5, 3.6]]); paint(cel(c, -4, 0, -12, 3), 1.1); } else { rrect(-10.6, -11.4, 5.4, 4.6, 1.2); paint(cel(P.n, 0, -11, 0, -7), 1.05); if (!OV) { ctx.fillStyle = P.g[1]; ctx.fillRect(-10.4, -10.6, 1.2, 3); } } }
}
function gearWings(s, P, t, open) { // 등 뒤 날개 (몸통 좌표계의 등 위치)
  if (!s || s === "meteor") return; const a0 = ctx.globalAlpha; for (const [i, a, l] of [[0, -2.2, 24], [1, -2.62, 20], [2, -3.05, 15]]) at(0, 0, a - open * 0.16 * (1 - i) + Math.sin(t * 0.06 + i) * 0.05, () => {
    if (s === "aurora" && !OV) { ctx.globalAlpha = a0 * 0.86; glow(l * 0.6, 0, l * 0.5, "#ffa0f0", 0.35); } poly([[0, -1.6], [l * 0.55, -3.6], [l, 0], [l * 0.5, 2.4], [0, 1.6]]); paint(s === "aurora" ? cel(["#ffffff", ["#bff4ff", "#e4b8ff", "#ffb8ec"][i], ["#8ab8ff", "#b07cff", "#ff7ad8"][i]], 0, -3, l, 2) : cel(i % 2 ? P.g : P.n, 0, -3, l * 0.8, 2), 1.1); if (s === "nova") seam([[2, 0], [l * 0.85, 0]], P.g[1], 0.9); ctx.globalAlpha = a0; });
}
