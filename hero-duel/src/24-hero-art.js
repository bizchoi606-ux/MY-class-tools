/* ============ 인물 도트 ============
   머리는 손으로 찍은 도트, 몸은 자세(pose) 숫자를 받아 그때그때 찍어요. */
const CW = 112, CH = 88, CX = 52, BASE = 80, PX = 0.036; // 그림칸 크기, 발 위치, 도트 하나의 크기
const PAL = {
  yi: [{ H: "#2f4a86", h: "#5f83c8", D: "#1a2a56", G: "#ffcf52", g: "#b9791c", R: "#ff4a3d", r: "#a81c2a", coat: ["#4168b4", "#27448a", "#162a5c"], trim: ["#ff5a48", "#d32c30", "#8c1626"], cape: ["#ff5648", "#c92832", "#7e1428"] },
    { H: "#e8ecf6", h: "#ffffff", D: "#9aa4c0", G: "#ffcf52", g: "#b9791c", R: "#37c6b0", r: "#13766e", coat: ["#ffffff", "#d3daea", "#98a3c2"], trim: ["#45d3bb", "#1c9c8c", "#0d5f5c"], cape: ["#3fd0b8", "#1a9486", "#0c5654"] }],
  se: [{ robe: ["#f0453e", "#c21f2c", "#7a1024"], hem: ["#ffd769", "#e09a28", "#965a16"], in: ["#ffffff", "#e8e4dc", "#b9b2ac"] },
    { robe: ["#3f8df0", "#2160c4", "#143a80"], hem: ["#ffd769", "#e09a28", "#965a16"], in: ["#ffffff", "#e8e4dc", "#b9b2ac"] }],
};
const FACE = { S: "#ffdcb8", s: "#eab088", B: "#2a1d22", b: "#57424a", P: "#ff9d8a", W: "#ffffff", E: "#241a2c", K: "#23202e", k: "#4a4560", l: "#7a7596", m: "#c4574e" };
const HEAD = {
  yi: ["...........GG...........", "...........rR...........", "..........rRRR..........", ".........rrRRRR.........", "..........gGGg..........", ".........hGGGGH.........", ".......hhhHGGHHHD.......", "......hhHHHGGHHHHD......", ".....hhHHHHGGHHHHHD.....", ".....hHHHHGGGGHHHHD.....", "....hHHHHHGRRGHHHHHD....", "....HHHHHHGGGGHHHHHD....", "...gGGGGGGGGGGGGGGGGG...", "...DggggggggggggggggggD.", "...HHDBssssssssssssss...", "..HHHDBSSSSSSSSSSSSSS...", "..HGHDSSBBBBSSSSBBBBS...", "..HHHDSSSSSSSSSSSSSSS...", "..HGHDSSSSSSSSSSSSSSS...", "..HHHDSSSSSSSSSSSSSSS...", "..HGHDSPSSSSSSsSSSSPS...", "..HHHDSSSSSSSSSSSSSS....", "..HHHD.sSSSBBBBBBSS.....", "...HD...sSSSSmmSSs......", "...DD.....sSBBBS........", "............BB.........."],
  se: ["....ll...ll.............", "...lkkl.lkkl............", "...lkkKllkkK............", "...lkkKKkkkK............", "....kkKKkkKKKK..........", "....KKlkkkkkKKKK........", "....KlkkkkkkkKKKK.......", "....KlkkkkkkkkKKKKK.....", "....KlkkKKKKKKKKKKKKK...", "....KKKKllkkkkkkkKKKKK..", "....KKllkkkkkkkkkkKKKK..", "....KKlkkkkkkkkkkkkKKK..", "....KKKKKKKKKKKKKKKKKK..", "....BKKKKKKKKKKKKKKKKK..", "....BBBssssssssssssss...", "....BBSSSSSSSSSSSSSSS...", "....BSSSbBBBSSSSBBBbS...", "....sSSSSSSSSSSSSSSSS...", "....SsSSSSSSSSSSSSSSS...", "....sSSSSSSSSSSSSSSSS...", ".....BSPSSSSSSsSSSPS....", ".....BSSSSSSSSSSSSSS....", "......BBSSBBBBBBSSBB....", "......BBBBSSmmSSBBB.....", ".......BBBBBBBBBBB......", ".........BBBBBBB........", "..........BBBBB.........", "...........BBB.........."],
};
const EYES = [[8, 17], [16, 17]]; // 머리 그림 안에서 눈의 자리
/* 자세: 어깨·팔꿈치 각도(도, 0 = 앞, 90 = 아래), 무기 각도, 발 위치, 기울기 */
const POSE = {
  idle:  { af: 62, ae: 20, wf: 150, bf: 70, be: 40, ln: 0, cr: 0, l1: [5, 0], l2: [-5, 0], wt: 0 },
  walk:  { af: 70, ae: 30, wf: 158, bf: 60, be: 30, ln: 3, cr: 0, l1: [5, 0], l2: [-5, 0] },
  dash:  { af: 120, ae: 110, wf: 190, bf: 110, be: 100, ln: 8, cr: 3, l1: [10, -1], l2: [-11, -3] },
  jump:  { af: 20, ae: -20, wf: -60, bf: 130, be: 100, ln: 2, cr: -1, l1: [5, -7], l2: [-4, -3] },
  fall:  { af: -20, ae: -40, wf: -70, bf: 170, be: 200, ln: -1, cr: 0, l1: [6, -3], l2: [-5, -6] },
  guard: { af: 20, ae: -50, wf: -80, bf: 40, be: -30, ln: -3, cr: 4, l1: [7, 0], l2: [-7, 0] },
  wind1: { af: 210, ae: 240, wf: 245, bf: 40, be: 10, ln: -3, cr: 1, l1: [6, 0], l2: [-7, 0] },
  hit1:  { af: 10, ae: 20, wf: 35, bf: 160, be: 150, ln: 7, cr: 3, l1: [11, 0], l2: [-9, 0] },
  wind2: { af: 120, ae: 140, wf: 160, bf: 30, be: 0, ln: 2, cr: 4, l1: [8, 0], l2: [-8, 0] },
  hit2:  { af: -50, ae: -60, wf: -75, bf: 150, be: 170, ln: 4, cr: 0, l1: [10, 0], l2: [-8, 0] },
  wind3: { af: 250, ae: 265, wf: 230, bf: 230, be: 260, ln: -5, cr: -1, l1: [4, 0], l2: [-6, 0] },
  hit3:  { af: 30, ae: 45, wf: 60, bf: 30, be: 40, ln: 10, cr: 6, l1: [13, 0], l2: [-11, 0] },
  air:   { af: 40, ae: 50, wf: 65, bf: 160, be: 170, ln: 6, cr: 0, l1: [8, -6], l2: [-6, -4] },
  raise: { af: 215, ae: 265, wf: 275, bf: 110, be: 90, ln: -1, cr: 0, l1: [6, 0], l2: [-6, 0] },
  point: { af: 0, ae: 0, wf: 0, bf: 140, be: 160, ln: 5, cr: 2, l1: [9, 0], l2: [-8, 0] },
  gather:{ af: 50, ae: -40, wf: -100, bf: 50, be: -30, ln: 0, cr: 3, l1: [7, 0], l2: [-7, 0] },
  hurt:  { af: 150, ae: 100, wf: 130, bf: 160, be: 120, ln: -8, cr: 3, l1: [8, 0], l2: [-4, 0], hd: -2 },
  down:  { af: 160, ae: 170, wf: 175, bf: 200, be: 190, ln: -3, cr: 0, l1: [4, -2], l2: [-3, 0] },
  bow:   { af: 80, ae: 70, wf: 150, bf: 60, be: 20, ln: 9, cr: 2, l1: [4, 0], l2: [-4, 0], hd: 4 },
  win:   { af: 210, ae: 262, wf: 280, bf: 60, be: 130, ln: 0, cr: 0, l1: [6, 0], l2: [-6, 0] },
};
const newPose = () => JSON.parse(JSON.stringify({ ...POSE.idle, hd: 0 }));
function easePose(p, q, k) { for (const n of ["af", "ae", "wf", "bf", "be", "ln", "cr", "hd"]) p[n] = lerp(p[n], q[n] || 0, k); for (const n of ["l1", "l2"]) for (const i of [0, 1]) p[n][i] = lerp(p[n][i], q[n][i], k); }
const pals = {}; for (const k in PAL) pals[k] = PAL[k].map(o => { const r = { ...Object.fromEntries(Object.entries(FACE).map(([a, b]) => [a, px32(b)])) }; for (const n in o) r[n] = Array.isArray(o[n]) ? ramp(...o[n]) : px32(o[n]); return r; });
const SKIN = ramp("#ffe6c8", "#ffd0a4", "#d98f68"), BOOT = ramp("#4b4358", "#2a2536", "#17131f"), STEEL = ramp("#ffffff", "#cfe2f6", "#7f9cc4"), WOODR = ramp("#f0c078", "#c08040", "#7a4a22"), JADE = px32("#7ff0c0"), OUT = px32("#120d1c"), INKC = ramp("#5a5470", "#2b2638", "#14101c");
const dir = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
/* 얼굴의 눈: open 보통, shut 감음, hard 부릅뜸, hurt 찡그림 */
function eyes(b, x, y, mode, P) {
  for (const [ex, ey] of EYES) { const X = x + ex, Y = y + ey;
    if (mode === "shut") b.rect(X, Y + 2, 3, 1, P.E); else if (mode === "hurt") { b.set(X, Y, P.E); b.set(X + 1, Y + 1, P.E); b.set(X + 2, Y + 1, P.E); b.set(X, Y + 2, P.E); }
    else { b.rect(X, Y, 1, 3, P.W); b.rect(X + 1, Y, 2, 3, P.E); b.set(X + 2, Y, P.W); if (mode === "hard") b.rect(X, Y, 3, 1, P.E); } }
}
function flowTail(b, x, y, n, step, w0, w1, r, f, ph) { // 바람에 날리는 천: 마디를 이어 넓은 띠로 칠하고 주름과 톱니 끝을 넣어요
  const Q = []; let px = x, py = y, pa = 1.9; for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k); if (i) { pa = 1.62 + f.flow * 0.75 + f.lift * 0.5 + Math.sin(f.t * 0.1 + ph - i * 0.75) * 0.3 * k; px += Math.cos(pa) * step; py += Math.sin(pa) * step; if (py > BASE - 1) py = BASE - 1; } const nx = Math.sin(pa), ny = -Math.cos(pa); Q.push([px - nx * w, py - ny * w * 0.5, px + nx * w, py + ny * w * 0.5]); }
  for (let i = 0; i < n; i++) { const a = Q[i], c = Q[i + 1]; b.poly([[a[0], a[1]], [a[2], a[3]], [c[2], c[3]], [c[0], c[1]]], r[1]); }
  for (let i = 0; i < n; i++) { const a = Q[i], c = Q[i + 1]; for (const [k, col] of [[0.06, r[0]], [0.36, r[2]], [0.44, r[0]], [0.76, r[2]], [0.98, r[2]]]) b.cap(lerp(a[0], a[2], k), lerp(a[1], a[3], k), lerp(c[0], c[2], k), lerp(c[1], c[3], k), 0.5, 0.5, col); }
  const e = Q[n]; for (let i = 0; i < 4; i++) { const k = i / 3; b.set(lerp(e[0], e[2], k), Math.min(BASE, lerp(e[1], e[3], k) + 1), r[1]); }
}
function drawHero(b, f) {
  const P = pals[f.id][f.alt], p = f.pose, bob = f.calm ? Math.round(Math.sin(f.t * 0.07) * 0.8) : 0, cr = p.cr + bob * 0.5;
  const hip = [CX, BASE - 12 + cr], sh = [CX + p.ln * 0.7, BASE - 25 + cr + bob * 0.4], hx = Math.round(CX - 12 + p.ln + p.hd), hy = Math.round(sh[1] - 25 + bob * 0.4 + Math.max(0, p.hd));
  const F1 = [CX + p.l1[0], BASE - 2 + p.l1[1]], F2 = [CX + p.l2[0], BASE - 2 + p.l2[1]], yi = f.id === "yi"; b.clear();
  const arm = (o, a, e, u, l, r0, r1, col) => { const d1 = dir(a), d2 = dir(e), m = [o[0] + d1[0] * u, o[1] + d1[1] * u], h = [m[0] + d2[0] * l, m[1] + d2[1] * l]; b.cap(...o, ...m, r0, r0, col); b.cap(...m, ...h, r0, r1, col); return h; };
  if (yi) {
    flowTail(b, sh[0] - 2, sh[1], 7, 3.7, 3.5, 8, P.cape, f, 0);
    const h2 = arm([sh[0] + 5, sh[1] + 2], p.bf, p.be, 5, 5, 2.4, 2, P.coat); b.ell(...h2, 1.8, 1.8, SKIN);
    for (const F of [F2, F1]) { b.cap(hip[0] + (F === F1 ? 2 : -2), hip[1], F[0], F[1] - 1, 3, 2.4, BOOT); b.ell(F[0] + 1.4, F[1], 3.6, 2, BOOT); }
    const w = (F1[0] - F2[0]) * 0.18; b.poly([[sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [hip[0] + 7 + w, hip[1] + 6], [hip[0] - 7 - w, hip[1] + 6]], P.coat);
    b.poly([[hip[0] - 7 - w, hip[1] + 5], [hip[0] + 7 + w, hip[1] + 5], [hip[0] + 7.5 + w, hip[1] + 7], [hip[0] - 7.5 - w, hip[1] + 7]], P.trim);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) b.set(lerp(sh[0], hip[0], j / 3.4) - 3 + i * 4 - (j % 2) * 2 + 1, sh[1] + 4 + j * 4, P.G);
    b.rect(hip[0] - 6, hip[1] - 3, 13, 2, P.r); b.rect(hip[0], hip[1] - 4, 3, 4, P.G); b.rect(Math.round(sh[0]) + 1, sh[1], 1, 8, P.trim[0]);
    b.map(HEAD.yi, P, hx, hy); eyes(b, hx, hy, f.eye, P);
    if (f.armed !== false) { const o = [sh[0] - 4, sh[1] + 2], h = [o[0] + dir(p.af)[0] * 5 + dir(p.ae)[0] * 5, o[1] + dir(p.af)[1] * 5 + dir(p.ae)[1] * 5], d = dir(p.wf); b.cap(h[0] - d[0] * 5, h[1] - d[1] * 5, h[0] + d[0] * 2, h[1] + d[1] * 2, 1, 1, P.trim); b.cap(h[0] + d[0] * 3, h[1] + d[1] * 3, h[0] + d[0] * 27, h[1] + d[1] * 27, 1.3, 0.6, STEEL); b.cap(h[0] + d[0] * 3 - d[1] * 2.4, h[1] + d[1] * 3 + d[0] * 2.4, h[0] + d[0] * 3 + d[1] * 2.4, h[1] + d[1] * 3 - d[0] * 2.4, 0.8, 0.8, P.G); }
    const h1 = arm([sh[0] - 4, sh[1] + 2], p.af, p.ae, 5, 5, 2.8, 2.2, P.coat); b.ell(sh[0] - 4, sh[1] + 1, 3.6, 3, P.trim); b.set(sh[0] - 5, sh[1], P.G); b.set(sh[0] - 3, sh[1], P.G); b.ell(...h1, 2, 2, SKIN);
  } else {
    flowTail(b, hip[0] - 3, hip[1] - 1, 3, 3.4, 4, 5.4, P.robe, f, 0.4);
    const sl = (o, a, e, near) => { const h = arm(o, a, e, 5, 6, 2.8, 4.2, P.robe), d = dir(e); b.cap(h[0], h[1], h[0] - 1 - f.flow * 2, h[1] + 4 + Math.sin(f.t * 0.12 + (near ? 0 : 2)), 3.6, 2.4, P.robe); b.cap(h[0] + d[0] * 1.5, h[1] + d[1] * 1.5, h[0] + d[0] * 2.4, h[1] + d[1] * 2.4, 2.4, 2.2, P.in); return [h[0] + d[0] * 4, h[1] + d[1] * 4]; };
    const h2 = sl([sh[0] + 5, sh[1] + 2], p.bf, p.be); b.ell(...h2, 1.8, 1.8, SKIN);
    for (const F of [F2, F1]) { b.cap(hip[0], hip[1], F[0], F[1] - 1, 3, 2.6, BOOT); b.ell(F[0] + 1.6, F[1], 3.8, 2, BOOT); }
    const w = Math.abs(F1[0] - F2[0]) * 0.22, s = Math.sin(f.t * 0.1) * 0.8 - f.flow * 2; b.poly([[sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [hip[0] + 8 + w + s, BASE - 3 + Math.min(0, p.l1[1])], [hip[0] - 9 - w + s, BASE - 3 + Math.min(0, p.l2[1])]], P.robe);
    b.poly([[hip[0] - 9 - w + s, BASE - 4 + Math.min(0, p.l2[1])], [hip[0] + 8 + w + s, BASE - 4 + Math.min(0, p.l1[1])], [hip[0] + 8 + w + s, BASE - 3 + Math.min(0, p.l1[1])], [hip[0] - 9 - w + s, BASE - 3 + Math.min(0, p.l2[1])]], P.hem);
    b.rect(hip[0] - 7, hip[1] - 2, 15, 2, P.K); b.rect(hip[0] - 5, hip[1] - 2, 2, 2, JADE); b.rect(hip[0], hip[1] - 2, 2, 2, JADE); b.rect(hip[0] + 5, hip[1] - 2, 2, 2, JADE);
    const ex = Math.round(sh[0]) + 2, ey = Math.round(sh[1]) + 6; b.ell(ex, ey, 4, 4, P.hem); b.ell(ex, ey, 2.6, 2.6, P.robe[2]); b.set(ex - 1, ey, P.hem[0]); b.set(ex, ey - 1, P.hem[0]); b.set(ex + 1, ey, P.hem[0]); b.set(ex, ey + 1, P.hem[0]);
    b.map(HEAD.se, P, hx, hy); eyes(b, hx, hy, f.eye, P);
    if (f.armed !== false) { const o = [sh[0] - 4, sh[1] + 2], da = dir(p.af), de = dir(p.ae), h = [o[0] + da[0] * 5 + de[0] * 10, o[1] + da[1] * 5 + de[1] * 10], d = dir(p.wf); b.cap(h[0] - d[0] * 9, h[1] - d[1] * 9, h[0] + d[0] * 12, h[1] + d[1] * 12, 1.2, 1.4, WOODR); b.cap(h[0] + d[0] * 12, h[1] + d[1] * 12, h[0] + d[0] * 13, h[1] + d[1] * 13, 2.2, 2.4, P.hem); b.cap(h[0] + d[0] * 15, h[1] + d[1] * 15, h[0] + d[0] * 18, h[1] + d[1] * 18, 2.8, 2.9, INKC); b.cap(h[0] + d[0] * 18, h[1] + d[1] * 18, h[0] + d[0] * 24, h[1] + d[1] * 24, 2.8, 0.4, INKC); }
    const h1 = sl([sh[0] - 4, sh[1] + 2], p.af, p.ae, true); b.ell(...h1, 2, 2, SKIN);
  }
  b.outline(OUT);
}
