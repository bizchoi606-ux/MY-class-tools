/* ============ 인물 도트 ============
   얼굴 위에 수염·머리쓰개·옷·무기를 겹쳐 그려요. 인물마다 다른 조합은 아래 LOOK 표에 있어요. */
const CW = 112, CH = 88, CX = 52, BASE = 80, PX = 0.036; // 그림칸 크기, 발 위치, 도트 하나의 크기
/* gear 머리쓰개, beard 수염, hc 머리·수염 색, body 옷 갈래, wpn 무기, coat·trim·cape·h(투구) = [밝음, 중간, 어두움] */
const NAVY = ["#4168b4", "#27448a", "#162a5c"], CRIM = ["#ff5648", "#c92832", "#7e1428"], REDR = ["#f0453e", "#c21f2c", "#7a1024"], GOLDR = ["#ffd769", "#e09a28", "#965a16"], IRON = ["#aebbd0", "#66758f", "#353f58"], BLACK = ["#5a5668", "#322f40", "#1a1824"], WHITER = ["#ffffff", "#e4e4ec", "#aeb2c6"], PURP = ["#a06ae0", "#6a3aa8", "#3a1c66"], GREENR = ["#58c08a", "#26805a", "#124a3a"], BROWNR = ["#c08a5a", "#855230", "#4a2c1c"], TEAL = ["#4cc4c4", "#1f8488", "#0e4a54"], ORNG = ["#ffa04a", "#d8641e", "#863010"], YELL = ["#ffe27a", "#e4ae2c", "#96681a"], SKYR = ["#7fc4ff", "#3f82d8", "#204a90"], PINKR = ["#ffa8c8", "#e0608e", "#8c2c58"];
const LOOK = {
  jm: { gear: "geon", beard: "goatee", body: "robe", emblem: 0, wpn: "bow", coat: ["#4a86d8", "#234e96", "#122c5c"], trim: GOLDR, cape: null },
  ph: { gear: "leaf", beard: "none", body: "robe", emblem: 0, wpn: "scepter", coat: ["#ffffff", "#e8dfc8", "#a8987a"], trim: GOLDR, cape: ["#ffd86a", "#e09a2c", "#8a5414"] },
  jh: { gear: "wingcrown", beard: "must", body: "armor", scale: 1, wpn: "sword", coat: ["#a060d8", "#643094", "#38184e"], trim: GOLDR, cape: ["#ff7a9a", "#c03058", "#6a1632"] },
  ej: { gear: "helm2", plume: "crest", beard: "full", body: "armor", scale: 1, wpn: "sword", coat: GREENR, trim: GOLDR, cape: YELL, h: ["#f0e8d0", "#b0a284", "#625642"] },
  gg: { gear: "boktu", beard: "white", hc: "#f0f2fa", body: "armor", wpn: "ring", coat: ["#6ab8e8", "#2f78b0", "#1a4468"], trim: PURP, cape: ["#8ae0f0", "#3f9cc0", "#1e566e"], tas: PURP },
  jy: { gear: "tang", beard: "goatee", body: "dopo", wpn: "hammer", coat: ["#d8a068", "#a06c3c", "#5e3a20"], trim: TEAL, cape: null },
  ss: { gear: "jjok", beard: "none", lady: 1, body: "girl", bun: 1, wpn: "brush", coat: ["#fff08a", "#e8c83a", "#a88420"], trim: ["#ff8098", "#cc3c5c", "#7e1f3a"], cape: null },
  aj: { gear: "flatcap", beard: "must", body: "suit", wpn: "rifle", coat: ["#6a7488", "#3c4456", "#20252f"], trim: BLACK, cape: null },
  gw: { gear: "flame", beard: "full", body: "armor", scale: 1, wpn: "spear", coat: ["#ffd26a", "#c98a2c", "#74481a"], trim: CRIM, cape: REDR },
  js: { gear: "rakwan", beard: "white", hc: "#e6e8f0", body: "robe", emblem: 0, wpn: "sword", coat: ORNG, trim: WHITER, cape: null },
  yg: { gear: "helm2", plume: "horn", beard: "big", body: "armor", scale: 1, wpn: "big", coat: BLACK, trim: CRIM, cape: ["#7a3a4a", "#4a1c2c", "#28101c"], h: BLACK },
  oj: { gear: "josik", beard: "none", body: "robe", emblem: 0, wpn: "bow", coat: GREENR, trim: YELL, cape: null },
  sw: { gear: "bj", beard: "goatee", body: "robe", emblem: 0, wpn: "ring", coat: PURP, trim: GOLDR, cape: null },
  gb: { gear: "helm2", plume: "tail", beard: "must", body: "armor", scale: 1, wpn: "ring", coat: ["#d85a4a", "#97282e", "#54141e"], trim: IRON, cape: ["#5a6aa0", "#2f3c6a", "#1a2240"], h: IRON },
  sd: { gear: "silla", beard: "none", lady: 1, body: "robe", emblem: 0, wpn: "fan", coat: PINKR, trim: GOLDR, cape: null },
  ky: { gear: "helm2", plume: "feather", beard: "goatee", body: "armor", scale: 1, wpn: "ring", coat: TEAL, trim: GOLDR, cape: ["#f4f0ff", "#c4bede", "#847ea6"], h: ["#ffe08a", "#cf9632", "#7c5018"] },
  wg: { gear: "tong", beard: "full", body: "robe", emblem: 1, wpn: "sword", coat: YELL, trim: CRIM, cape: null },
  gj: { gear: "myeon", beard: "goatee", body: "robe", emblem: 1, wpn: "scepter", coat: ["#7a4ab0", "#4a2478", "#28104a"], trim: GOLDR, cape: null },
  cc: { gear: "helm", beard: "must", body: "armor", wpn: "sword", coat: BLACK, trim: PURP, cape: ["#7a5ab0", "#45307a", "#241844"], h: ["#7a7490", "#454058", "#242030"], tas: PURP },
  cy: { gear: "helm", beard: "white", hc: "#eceef6", body: "armor", wpn: "spear", coat: IRON, trim: GOLDR, cape: ["#e8b050", "#b4742a", "#6c4018"], h: ["#d4dcea", "#8492ac", "#465068"], tas: YELL },
  ls: { gear: "ik", beard: "full", body: "robe", emblem: 1, wpn: "bow", coat: ["#4a8ce8", "#2456b0", "#143070"], trim: GOLDR, cape: null },
  lb: { gear: "ik", beard: "goatee", body: "robe", emblem: 1, wpn: "sword", coat: ["#e0503a", "#9c2420", "#561014"], trim: GOLDR, cape: ["#5a5668", "#322f40", "#1a1824"] },
  kj: { gear: "samo", beard: "white", hc: "#d8dae6", body: "robe", emblem: 2, wpn: "bow", coat: ["#5a78b8", "#324c86", "#1a2a54"], trim: WHITER, cape: ["#ffb858", "#c8782a", "#6a3a18"] },
  se: { gear: "ik", beard: "full", body: "robe", emblem: 1, wpn: "brush", coat: REDR, trim: GOLDR, cape: null },
  yi: { gear: "helm", beard: "goatee", body: "armor", wpn: "sword", coat: NAVY, trim: ["#ff5a48", "#d32c30", "#8c1626"], cape: CRIM, h: ["#5f83c8", "#2f4a86", "#1a2a56"], tas: CRIM },
  rs: { gear: "gat", beard: "long", hc: "#4a4450", body: "dopo", wpn: "brush", coat: ["#f4faff", "#cddcec", "#8ea4c0"], trim: SKYR, cape: null },
  kr: { gear: "helm", beard: "big", hc: "#5a5058", body: "armor", wpn: "big", coat: REDR, trim: GOLDR, cape: ["#4a68b0", "#28407c", "#162448"], h: ["#d87058", "#983430", "#54181e"], tas: GOLDR },
  yk: { gear: "girl", beard: "none", lady: 1, body: "girl", wpn: "flag", coat: WHITER, trim: BLACK, cape: null },
  kg: { gear: "crew", beard: "none", glasses: 1, body: "dopo", wpn: "cane", coat: ["#6a6478", "#403c50", "#24212e"], trim: WHITER, cape: null },
  lm: { gear: "fedora", beard: "none", hc: "#d4d6e0", body: "suit", wpn: "cane", coat: ["#8a94a8", "#566078", "#303850"], trim: CRIM, cape: null },
  gc: { gear: "helm2", plume: "wing", beard: "full", body: "armor", scale: 1, wpn: "chilji", coat: ["#4a90d8", "#2458a0", "#12305e"], trim: GOLDR, cape: ["#ffd24a", "#d8921c", "#855210"], h: ["#ffe08a", "#cf9632", "#7c5018"] },
  mr: { gear: "gwansik", beard: "goatee", body: "robe", emblem: 0, wpn: "sword", coat: ["#8a5ac8", "#54308c", "#2e184e"], trim: GOLDR, cape: ["#e8503c", "#a82626", "#5c1218"] },
  mm: { gear: "sillak", beard: "full", body: "robe", emblem: 0, wpn: "ring", coat: ["#4a7ae0", "#2848a4", "#14265c"], trim: ["#8af0ff", "#3aa8c8", "#1a5a74"], cape: ["#6ad8e8", "#2a88a8", "#124a60"] },
  jb: { gear: "band", beard: "must", body: "armor", scale: 0, wpn: "sword", coat: ["#3ab8c8", "#1a7488", "#0c3e4c"], trim: ORNG, cape: ["#f4f0ff", "#c4bede", "#847ea6"] },
  jj: { gear: "jeonrip", beard: "goatee", body: "robe", emblem: 1, wpn: "bow", coat: ["#e0503a", "#a42820", "#5a1414"], trim: GOLDR, cape: ["#4168b4", "#27448a", "#162a5c"] },
  jn: { gear: "jeongja", beard: "full", body: "dopo", glasses: 1, wpn: "brush", coat: ["#e8f0d0", "#b8c890", "#76864e"], trim: ["#6a7a4a", "#44522c", "#262e18"], cape: null },
  sn: { gear: "duggun", beard: "full", body: "dopo", wpn: "spear", coat: ["#ffffff", "#e0dccc", "#a49c88"], trim: BROWNR, cape: ["#ffb858", "#c8782a", "#5a3018"] },
  kz: { gear: "docap", beard: "must", body: "suit", tunic: 1, wpn: "sword", coat: ["#6a82b0", "#40547e", "#222e4a"], trim: GOLDR, cape: ["#8a6a4a", "#5a4028", "#322214"] },
  lc: { gear: "slick", beard: "none", body: "suit", wpn: "lantern", coat: ["#7a6a58", "#4c4034", "#2a221c"], trim: SKYR, cape: null },
  yb: { gear: "short", beard: "none", body: "suit", wpn: "watch", coat: ["#4c5468", "#2a3040", "#161a24"], trim: CRIM, cape: null },
  ma: { gear: "crusher", beard: "none", shades: 1, body: "suit", tunic: 1, wpn: "cane", coat: ["#d8c498", "#a08a5c", "#5e4e30"], trim: GOLDR, cape: null },
  bs: { gear: "m1", beard: "none", body: "suit", tunic: 1, wpn: "rifle", coat: ["#8a9a5c", "#58683a", "#303a20"], trim: ["#e8e0c8", "#a89c78", "#605840"], cape: null },
};
const FACE = { S: "#ffdcb8", s: "#eab088", P: "#ff9d8a", W: "#ffffff", E: "#241a2c", K: "#23202e", k: "#4a4560", l: "#7a7596", m: "#c4574e", G: "#ffcf52", g: "#b9791c" };
const HEAD = {
  yi: ["...........GG...........", "...........rR...........", "..........rRRR..........", ".........rrRRRR.........", "..........gGGg..........", ".........hGGGGH.........", ".......hhhHGGHHHD.......", "......hhHHHGGHHHHD......", ".....hhHHHHGGHHHHHD.....", ".....hHHHHGGGGHHHHD.....", "....hHHHHHGRRGHHHHHD....", "....HHHHHHGGGGHHHHHD....", "...gGGGGGGGGGGGGGGGGG...", "...DggggggggggggggggggD.", "...HHDBssssssssssssss...", "..HHHDBSSSSSSSSSSSSSS...", "..HGHDSSBBBBSSSSBBBBS...", "..HHHDSSSSSSSSSSSSSSS...", "..HGHDSSSSSSSSSSSSSSS...", "..HHHDSSSSSSSSSSSSSSS...", "..HGHDSPSSSSSSsSSSSPS...", "..HHHDSSSSSSSSSSSSSS....", "..HHHD.sSSSBBBBBBSS.....", "...HD...sSSSSmmSSs......", "...DD.....sSBBBS........", "............BB.........."],
  se: ["....ll...ll.............", "...lkkl.lkkl............", "...lkkKllkkK............", "...lkkKKkkkK............", "....kkKKkkKKKK..........", "....KKlkkkkkKKKK........", "....KlkkkkkkkKKKK.......", "....KlkkkkkkkkKKKKK.....", "....KlkkKKKKKKKKKKKKK...", "....KKKKllkkkkkkkKKKKK..", "....KKllkkkkkkkkkkKKKK..", "....KKlkkkkkkkkkkkkKKK..", "....KKKKKKKKKKKKKKKKKK..", "....BKKKKKKKKKKKKKKKKK..", "....BBBssssssssssssss...", "....BBSSSSSSSSSSSSSSS...", "....BSSSbBBBSSSSBBBbS...", "....sSSSSSSSSSSSSSSSS...", "....SsSSSSSSSSSSSSSSS...", "....sSSSSSSSSSSSSSSSS...", ".....BSPSSSSSSsSSSPS....", ".....BSSSSSSSSSSSSSS....", "......BBSSBBBBBBSSBB....", "......BBBBSSmmSSBBB.....", ".......BBBBBBBBBBB......", ".........BBBBBBB........", "..........BBBBB.........", "...........BBB.........."],
};
const EYES = [[8, 17], [16, 17]]; // 머리 그림 안에서 눈의 자리
/* 깃발은 늘 세워 들고, 활은 앞으로 내밀어요 */
const wdir = (L, p) => { let a = p.wf; if (L.wpn === "flag") a = a > 90 && a < 235 ? 292 + (a - 150) * 0.1 : a > 0 && a <= 90 ? a * 0.4 - 42 : a; else if (L.wpn === "bow") { a = a > 200 ? a - 360 : a; a *= a > 0 ? 0.12 : 0.5; } return dir(a); };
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
  /* 발차기: kk 발을 뻗은 정도, kf 차는 발의 자리 */
  kwind: { af: 60, ae: -30, wf: 200, bf: 40, be: -40, ln: -3, cr: 1, l1: [-1, 0], l2: [-4, 0], kk: 1, kf: [8, -8] },
  kick1: { af: 100, ae: 60, wf: 190, bf: 150, be: 120, ln: -5, cr: 0, l1: [-2, 0], l2: [-5, 0], kk: 1, kf: [21, -12] },
  kick2: { af: 130, ae: 150, wf: 215, bf: 170, be: 190, ln: -9, cr: -1, l1: [-2, 0], l2: [-5, 0], kk: 1, kf: [21, -25] },
  sweep: { af: 110, ae: 90, wf: 200, bf: 150, be: 170, ln: -6, cr: 6, l1: [-3, 0], l2: [-8, 0], kk: 1, kf: [23, -1] },
  airk:  { af: 120, ae: 100, wf: 205, bf: 160, be: 180, ln: -5, cr: 0, l1: [-1, -8], l2: [-4, -6], kk: 1, kf: [20, -8] },
  win:   { af: 210, ae: 262, wf: 280, bf: 60, be: 130, ln: 0, cr: 0, l1: [6, 0], l2: [-6, 0] },
};
const KREST = [5, -1];
const newPose = () => JSON.parse(JSON.stringify({ ...POSE.idle, hd: 0, kk: 0, kf: [5, -1] }));
function easePose(p, q, k) { for (const n of ["af", "ae", "wf", "bf", "be", "ln", "cr", "hd", "kk"]) p[n] = lerp(p[n], q[n] || 0, k); for (const n of ["l1", "l2"]) for (const i of [0, 1]) p[n][i] = lerp(p[n][i], q[n][i], k); for (const i of [0, 1]) p.kf[i] = lerp(p.kf[i], (q.kf || KREST)[i], k); }
/* 같은 인물끼리 붙으면 두 번째는 옷 색을 돌려요 */
const spin3 = h => { const c = hex(h), mx = Math.max(...c), mn = Math.min(...c); const o = mx - mn < 0.12 ? [c[0] * 0.62, c[1] * 0.86, c[2] * 0.96] : [c[1] * 0.7 + c[2] * 0.3, c[2] * 0.4 + c[0] * 0.6, c[0]]; return "#" + o.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0")).join(""); };
const pals = {}; for (const id in LOOK) { const L = LOOK[id]; pals[id] = [0, 1].map(alt => { const q = a => a && ramp(...(alt ? a.map(spin3) : a)), r = Object.fromEntries(Object.entries(FACE).map(([a, b]) => [a, px32(b)])), h = L.h || IRON, H = alt ? h.map(spin3) : h, T = L.tas || CRIM; return Object.assign(r, { coat: q(L.coat), trim: q(L.trim), cape: q(L.cape), helm: ramp(...H), h: px32(H[0]), H: px32(H[1]), D: px32(H[2]), R: px32(T[0]), r: px32(T[2]), B: px32(L.hc || "#2a1d22"), b: px32(L.hc ? spinDark(L.hc) : "#57424a"), hair: L.hc ? ramp(L.hc, spinDarkHex(L.hc, 0.84), spinDarkHex(L.hc, 0.62)) : ramp("#5a4a58", "#33262e", "#1c141a") }); }); }
function spinDarkHex(h, k) { return "#" + hex(h).map(v => Math.round(v * k * 255).toString(16).padStart(2, "0")).join(""); } function spinDark(h) { return spinDarkHex(h, 0.8); }
const SKIN = ramp("#ffe6c8", "#ffd0a4", "#d98f68"), BOOT = ramp("#4b4358", "#2a2536", "#17131f"), STEEL = ramp("#ffffff", "#cfe2f6", "#7f9cc4"), WOODR = ramp("#f0c078", "#c08040", "#7a4a22"), JADE = px32("#7ff0c0"), JADER = ramp("#c0ffe0", "#4fcf98", "#1f7a5a"), OUT = px32("#120d1c"), INKC = ramp("#5a5470", "#2b2638", "#14101c"), GLD = ramp("#fff0a8", "#f0b83c", "#a86a1c"), WHT = ramp("#ffffff", "#e8e4dc", "#b9b2ac");
const dir = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
/* 얼굴의 눈: open 보통, shut 감음, hard 부릅뜸, hurt 찡그림 */
function eyes(b, x, y, mode, P, L) {
  for (const [ex, ey] of EYES) { const X = x + ex, Y = y + ey;
    if (mode === "shut") b.rect(X, Y + 2, 3, 1, P.E); else if (mode === "hurt") { b.set(X, Y, P.E); b.set(X + 1, Y + 1, P.E); b.set(X + 2, Y + 1, P.E); b.set(X, Y + 2, P.E); }
    else { b.rect(X, Y, 1, 3, P.W); b.rect(X + 1, Y, 2, 3, P.E); b.set(X + 2, Y, P.W); if (mode === "hard") b.rect(X, Y, 3, 1, P.E); if (L.lady) { b.rect(X, Y - 1, 3, 1, P.E); b.set(X - 1, Y, P.E); } }
    if (L.patch && ex > 10) { b.rect(X - 1, Y - 1, 5, 5, P.K); b.cap(X + 4, Y - 1, X + 5, Y - 4, 0.5, 0.5, P.K); b.cap(X - 1, Y - 1, X - 8, Y - 4, 0.5, 0.5, P.K); continue; }
    if (L.shades) { b.rect(X - 1, Y - 1, 5, 4, P.K); b.set(X, Y, P.l); b.set(X + 1, Y - 1, P.k); if (ex < 10) b.rect(X + 4, Y - 1, 4, 1, P.K); continue; }
    if (L.glasses) { const c = P.K; b.rect(X - 1, Y - 2, 5, 1, c); b.rect(X - 1, Y + 4, 5, 1, c); b.rect(X - 2, Y - 1, 1, 5, c); b.rect(X + 4, Y - 1, 1, 5, c); if (ex < 10) b.rect(X + 5, Y, 1, 1, c); } }
}
/* 얼굴과 수염: x, y는 머리 그림(24칸)의 왼쪽 위 */
function drawFace(b, x, y, P, L) {
  const R0 = (a, c, r, col) => b.rect(x + a, y + r, c - a + 1, 1, col), B = P.B, bd = L.beard;
  [[7, 20], [6, 20], [6, 20], [6, 20], [6, 20], [6, 20], [6, 20], [6, 19], [7, 18], [8, 17], [10, 15]].forEach(([a, c], i) => R0(a, c, 14 + i, i ? P.S : P.s)); R0(9, 16, 23, P.S); b.set(x + 6, y + 19, P.s); b.set(x + 14, y + 20, P.s); b.set(x + 8, y + 20, P.P); b.set(x + 19, y + 20, P.P);
  if (!L.lady) { R0(8, 11, 16, B); R0(16, 19, 16, B); } else { R0(9, 11, 15, P.b); R0(16, 18, 15, P.b); }
  b.rect(x + 6, y + 14, 2, bd === "none" ? 2 : 4, B); b.rect(x + 13, y + 23, 2, 1, P.m); if (L.lady) { b.rect(x + 12, y + 22, 3, 1, P.m); b.rect(x + 13, y + 23, 2, 1, P.s); }
  if (bd === "tooth") { b.rect(x + 13, y + 20, 3, 2, B); b.rect(x + 13, y + 22, 3, 1, P.S); b.rect(x + 12, y + 23, 4, 1, P.m); }
  if (bd === "goatee" || bd === "must") { R0(10, 17, 22, B); b.set(x + 13, y + 22, P.b); if (bd === "goatee") { R0(11, 16, 24, B); R0(12, 15, 25, B); R0(13, 14, 26, B); } else { b.set(x + 9, y + 23, B); b.set(x + 18, y + 23, B); } }
  if (bd === "full" || bd === "long" || bd === "white") { b.rect(x + 6, y + 18, 1, 4, B); R0(6, 7, 22, B); R0(10, 16, 22, B); R0(6, 10, 23, B); R0(16, 19, 23, B); R0(7, 18, 24, B); R0(8, 17, 25, B); R0(10, 15, 26, B); R0(11, 14, 27, B); for (let i = 0; i < 3; i++) b.set(x + 10 + i * 2, y + 25, P.b); if (bd !== "full") { R0(11, 14, 28, B); R0(12, 14, 29, B); R0(12, 13, 30, P.b); if (bd === "long") { R0(12, 13, 31, B); b.set(x + 13, y + 32, B); } } }
  if (bd === "big") { b.rect(x + 5, y + 17, 2, 6, B); R0(9, 17, 21, B); R0(6, 11, 22, B); R0(15, 19, 22, B); R0(5, 11, 23, B); R0(16, 20, 23, B); R0(5, 20, 24, B); R0(6, 19, 25, B); R0(7, 18, 26, B); R0(9, 16, 27, B); b.set(x + 10, y + 28, B); b.set(x + 13, y + 28, B); b.set(x + 15, y + 28, B); for (let i = 0; i < 5; i++) b.set(x + 7 + i * 3, y + 25, P.b); R0(8, 11, 16, B); R0(8, 11, 15, B); R0(16, 19, 15, B); }
}
/* 머리쓰개 */
const GEAR = {
  helm(b, x, y, P) { b.map(HEAD.yi.slice(0, 14), P, x, y); b.map(HEAD.yi.slice(14).map(r => r.slice(0, 6)), { H: P.H, D: P.D, G: P.G }, x, y + 14); },
  helm2(b, x, y, P, L, f) { // 삼국 시대 투구: 길쭉한 철판을 이어 붙인 모양
    const H = P.helm; if (L.plume === "feather") { for (const k of [-1, 0, 1]) b.cap(x + 12, y + 3, x + 6 + k * 3 - f.flow * 2, y - 8 + Math.abs(k) * 3, 0.9, 1.5, WHT); } if (L.plume === "tail") flowTail(b, x + 11, y + 1, 5, 2.8, 1.8, 3, ramp("#ff7a5a", "#d8322e", "#8a1626"), { ...f, flow: f.flow + 0.7 }, 0);
    b.ell(x + 13, y + 11, 8.5, 9, H); for (let i = 0; i < 5; i++) b.cap(x + 7 + i * 3, y + 12, x + 11 + i, y + 3, 0.3, 0.3, H[2]); b.rect(x + 4, y + 12, 18, 2, P.G); b.rect(x + 4, y + 13, 18, 1, P.g); b.ell(x + 13, y + 1.5, 2, 1.8, GLD); for (let j = 0; j < 9; j++) { b.rect(x + 2, y + 14 + j, 4, 1, j % 3 === 2 ? H[2] : H[1]); b.set(x + 2 + j % 3, y + 14 + j, H[0]); }
    if (L.plume === "crest") { b.cap(x + 13, y + 1, x + 13, y - 5, 0.8, 0.8, GLD); for (const s of [-1, 1]) { b.cap(x + 13, y - 2, x + 13 + s * 6, y - 5, 1.3, 1, GLD); b.cap(x + 13 + s * 6, y - 5, x + 13 + s * 7, y - 10, 1, 0.4, GLD); } b.ell(x + 13, y - 6, 2, 2.4, ramp("#ff7a5a", "#d8322e", "#8a1626")); }
    if (L.plume === "wing") for (const [sx, d] of [[6, -1], [20, 1]]) for (let i = 0; i < 3; i++) b.cap(x + sx, y + 8 - i, x + sx + d * (4 + i), y + 2 - i * 4, 1.3, 0.5, GLD);
    if (L.plume === "horn") { for (const [sx, d] of [[8, -1], [18, 1]]) { b.cap(x + sx, y + 8, x + sx + d * 5, y + 3, 1.6, 1.2, GLD); b.cap(x + sx + d * 5, y + 3, x + sx + d * 5, y - 4, 1.2, 0.4, GLD); } b.ell(x + 14, y + 10, 2, 2, ramp("#ff9a8a", "#e0322e", "#8a1626")); }
  },
  boktu(b, x, y, P, L, f) { const w = Math.round(Math.sin(f.t * 0.12)); b.cap(x + 6, y + 8, x - 8, y + 9 + w, 1.2, 1, INKC); b.cap(x + 20, y + 8, x + 32, y + 9 - w, 1.2, 1, INKC); b.poly([[x + 7, y - 3], [x + 16, y - 3], [x + 17, y + 6], [x + 6, y + 6]], INKC); b.poly([[x + 4, y + 5], [x + 21, y + 5], [x + 21, y + 13], [x + 4, y + 13]], INKC); b.rect(x + 4, y + 5, 17, 1, INKC[0]); b.rect(x + 4, y + 11, 18, 2, P.G); b.rect(x + 4, y + 13, 17, 1, P.g); b.ell(x + 15, y + 9, 1.4, 1.4, JADER); },
  tang(b, x, y, P) { b.ell(x + 12.5, y + 11, 8.8, 6, P.hair); b.poly([[x + 7, y + 1], [x + 17, y + 2], [x + 20, y + 10], [x + 5, y + 10]], INKC); for (let i = 0; i < 4; i++) b.cap(x + 8 + i * 3, y + 9, x + 9 + i * 2.4, y + 3, 0.3, 0.3, INKC[0]); b.rect(x + 4, y + 10, 18, 3, P.trim[1]); b.rect(x + 4, y + 10, 18, 1, P.trim[0]); b.cap(x + 5, y + 12, x - 1, y + 16, 1, 0.8, P.trim[1]); b.cap(x + 5, y + 12, x + 1, y + 19, 1, 0.8, P.trim[2]); b.ell(x + 15, y + 11, 2.6, 2, STEEL); b.ell(x + 15, y + 11, 1.4, 1, px32("#3a78b0")); },
  jjok(b, x, y, P) { b.ell(x + 12.5, y + 11, 9.4, 8.6, P.hair); b.rect(x + 4, y + 12, 4, 9, P.hair[1]); b.ell(x + 3, y + 21, 4, 3.6, P.hair); b.cap(x - 3, y + 19, x + 8, y + 23, 0.7, 0.7, GLD); b.set(x - 3, y + 19, JADE); b.rect(x + 20, y + 13, 2, 4, P.hair[1]); b.cap(x + 14, y + 3, x + 14, y + 12, 0.3, 0.3, P.s); b.cap(x + 7, y + 8, x + 11, y + 4, 0.5, 0.5, P.hair[0]); },
  flatcap(b, x, y, P) { const F = ramp("#9a8c78", "#6a5e50", "#3c342c"); b.rect(x + 4, y + 12, 3, 6, P.hair[1]); b.rect(x + 20, y + 13, 1, 2, P.hair[1]); b.poly([[x + 3, y + 6], [x + 12, y + 3], [x + 21, y + 6], [x + 22, y + 12], [x + 3, y + 12]], F); b.rect(x + 4, y + 11, 18, 2, F[2]); b.poly([[x + 15, y + 11], [x + 26, y + 12], [x + 25, y + 14], [x + 14, y + 13]], F[2]); b.set(x + 12, y + 3, F[0]); },
  ik(b, x, y, P) { b.map(HEAD.se.slice(0, 14), P, x, y); },
  flame(b, x, y, P) { b.ell(x + 13, y + 9, 8.5, 7, P.hair); b.ell(x + 11, y + 2, 3, 3, P.hair); b.rect(x + 4, y + 10, 18, 4, P.G); b.rect(x + 4, y + 13, 18, 1, P.g); for (let i = 0; i < 6; i++) { const X = x + 5 + i * 3, h = [4, 6, 8, 9, 7, 5][i]; b.cap(X, y + 10, X + 0.6, y + 10 - h, 1.3, 0.3, GLD); } for (let i = 0; i < 5; i++) b.set(x + 6 + i * 3, y + 11, px32("#e0322e")); b.rect(x + 3, y + 14, 2, 6, P.G); b.set(x + 3, y + 20, JADE); },
  rakwan(b, x, y, P) { b.ell(x + 11, y + 5, 6.5, 5, WHT); b.poly([[x + 5, y + 6], [x + 20, y + 7], [x + 21, y + 13], [x + 4, y + 13]], WHT); b.rect(x + 4, y + 11, 18, 2, P.G); b.rect(x + 4, y + 13, 18, 1, P.g); b.cap(x + 13, y + 10, x + 14, y + 4, 1.6, 0.6, GLD); b.set(x + 13, y + 8, px32("#e0322e")); for (const i of [7, 18]) b.ell(x + i, y + 9, 1, 1, GLD); },
  josik(b, x, y, P, L, f) { for (const [a, k] of [[-9, 0], [-5, 2]]) { b.cap(x + 9 + k, y + 6, x + 6 + k * 2 - f.flow * 3, y + a, 1, 1.6, WHT); b.set(x + 6 + k * 2 - f.flow * 3, y + a, px32("#e0322e")); } b.ell(x + 13, y + 11, 8.6, 5, P.hair); b.poly([[x + 12, y], [x + 16, y + 1], [x + 21, y + 11], [x + 5, y + 11]], ramp("#a87848", "#74482c", "#40241a")); b.rect(x + 4, y + 11, 18, 2, P.trim[0]); b.rect(x + 4, y + 13, 17, 1, P.B); },
  bj(b, x, y, P) { b.ell(x + 12, y + 8, 8.6, 7, INKC); b.rect(x + 4, y + 11, 18, 3, INKC[1]); b.rect(x + 4, y + 11, 18, 1, INKC[0]); for (const [X, m] of [[8, -1], [18, 1]]) { b.cap(x + X, y + 11, x + X, y + 1, 0.6, 0.4, GLD); for (const [h, l] of [[8, 3], [5, 3], [2, 2]]) { b.cap(x + X, y + h + 1, x + X + l, y + h - 2, 0.7, 0.3, GLD); b.cap(x + X, y + h + 1, x + X - l, y + h - 2, 0.7, 0.3, GLD); } b.set(x + X, y + 9, px32("#e0322e")); } },
  silla(b, x, y, P) { b.ell(x + 12, y + 11, 9.2, 7, P.hair); b.rect(x + 3, y + 12, 4, 13, P.hair[1]); b.rect(x + 3, y + 12, 1, 13, P.hair[0]); b.rect(x + 20, y + 13, 2, 5, P.hair[1]); for (const X of [6, 13, 20]) { b.rect(x + X, y - 4, 1, 14, P.G); for (const Y of [-2, 2, 6]) { b.rect(x + X - 2, y + Y, 5, 1, P.G); b.set(x + X - 2, y + Y - 1, P.G); b.set(x + X + 2, y + Y - 1, P.G); } b.set(x + X, y - 5, GLD[0]); b.set(x + X, y + 4, JADE); b.set(x + X, y, JADE); } b.rect(x + 4, y + 9, 18, 4, GLD[1]); b.rect(x + 4, y + 9, 18, 1, GLD[0]); b.rect(x + 4, y + 12, 18, 1, GLD[2]); for (let i = 0; i < 5; i++) b.set(x + 6 + i * 3, y + 10, JADE); for (let j = 0; j < 9; j++) b.set(x + 4 + j % 2, y + 13 + j, j === 8 ? JADE : P.G); b.set(x + 21, y + 15, P.G); b.set(x + 21, y + 17, JADE); },
  tong(b, x, y, P) { b.poly([[x + 5, y - 1], [x + 14, y - 3], [x + 21, y + 11], [x + 4, y + 12]], INKC[1]); for (let i = 0; i < 5; i++) b.cap(x + 6 + i * 3.4, y + 11, x + 6 + i * 1.9, y - 1, 0.5, 0.4, GLD); b.rect(x + 4, y + 10, 18, 3, GLD[1]); b.rect(x + 4, y + 10, 18, 1, GLD[0]); b.rect(x + 5, y + 13, 16, 1, P.g); b.ell(x + 15, y + 6, 2.6, 2.8, GLD); b.ell(x + 15, y + 6, 1.2, 1.4, px32("#e0322e")); b.rect(x + 1, y + 7, 5, 1, P.G); },
  myeon(b, x, y, P, L, f) { b.poly([[x + 6, y + 4], [x + 19, y + 4], [x + 21, y + 13], [x + 5, y + 13]], INKC); b.rect(x + 5, y + 11, 17, 2, P.G); b.rect(x + 5, y + 13, 16, 1, P.g); b.poly([[x - 1, y + 1], [x + 26, y + 3], [x + 26, y + 5], [x - 1, y + 3]], INKC[1]); b.cap(x - 1, y + 1, x + 26, y + 3, 0.5, 0.5, GLD); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const c = [px32("#ff5a4a"), P.W, JADE, P.G][j % 4], w = Math.round(Math.sin(f.t * 0.1 + i) * 0.6 - f.flow); if (j % 2 === 0) { b.set(x - 1 + i * 1.4 + w, y + 4 + j, c); b.set(x + 22 + i * 1.4 + w, y + 6 + j * 0.8, c); } } },
  samo(b, x, y, P, L, f) { const w = Math.round(Math.sin(f.t * 0.12)); b.ell(x + 0, y + 10 + w, 5, 2, INKC); b.ell(x + 25, y + 9 - w, 4.4, 1.9, INKC); b.ell(x + 10, y + 5, 6, 5.4, INKC); b.poly([[x + 5, y + 6], [x + 18, y + 7], [x + 21, y + 13], [x + 5, y + 13]], INKC); b.rect(x + 5, y + 12, 17, 1, INKC[0]); b.rect(x + 5, y + 8, 14, 1, INKC[2]); b.rect(x + 5, y + 13, 16, 1, INKC[2]); },
  gat(b, x, y, P) { b.poly([[x + 8, y - 1], [x + 18, y - 1], [x + 19, y + 10], [x + 7, y + 10]], INKC); b.rect(x + 7, y + 8, 12, 2, INKC[2]); b.ell(x + 13, y + 11, 16, 2.6, INKC); b.ell(x + 13, y + 11.6, 13, 1.2, INKC[2]); b.rect(x + 6, y + 13, 15, 1, P.B); for (let j = 0; j < 7; j++) b.set(x + 5 + (j > 4 ? j - 4 : 0), y + 14 + j * 2, j % 2 ? px32("#e09a3a") : px32("#f4e0a0")); },
  girl(b, x, y, P) { b.ell(x + 12.5, y + 11, 9.4, 8.6, P.hair); b.rect(x + 4, y + 12, 4, 9, P.hair[1]); b.rect(x + 20, y + 13, 2, 6, P.hair[1]); for (let r = 14; r < 17; r++) { b.rect(x + 7, y + r, 16 - (r - 14) * 5 > 8 ? 5 - (r - 14) : 2, 1, P.hair[1]); b.rect(x + 18 + (r - 14), y + r, 3 - (r - 14), 1, P.hair[1]); } b.cap(x + 14, y + 3, x + 14, y + 12, 0.3, 0.3, P.s); b.cap(x + 8, y + 7, x + 11, y + 4, 0.5, 0.5, P.hair[0]); },
  crew(b, x, y, P) { b.ell(x + 12.5, y + 12, 8.8, 6.6, P.hair); b.rect(x + 7, y + 13, 14, 3, P.S); b.rect(x + 9, y + 12, 10, 1, P.S); b.rect(x + 4, y + 13, 3, 5, P.hair[1]); b.rect(x + 6, y + 19, 1, 2, P.S); b.rect(x + 8, y + 15, 4, 1, P.B); b.rect(x + 16, y + 15, 4, 1, P.B); },
  fedora(b, x, y, P) { const F = ramp("#a08a78", "#6c5a50", "#3e322e"); b.rect(x + 4, y + 12, 4, 7, P.hair[0]); b.rect(x + 4, y + 13, 1, 6, P.hair[2]); b.rect(x + 20, y + 13, 1, 3, P.hair[0]); b.poly([[x + 7, y + 1], [x + 12, y + 3], [x + 18, y + 1], [x + 20, y + 11], [x + 5, y + 11]], F); b.rect(x + 5, y + 8, 16, 3, INKC[1]); b.ell(x + 13, y + 12, 13, 2, F); },
};
const HAIRY = new Set(["parted", "sidepart", "slick", "short", "people"]); // 얼굴 뒤에 먼저 그리는 짧은 머리
function drawHead(b, x, y, P, L, f) {
  if (L.gear === "core") { drawCore(b, x, y, P, f); return; }
  if (L.gear === "girl" || L.gear === "jjok" || L.gear === "crew" || L.gear === "silla" || HAIRY.has(L.gear)) GEAR[L.gear](b, x, y, P, L, f); drawFace(b, x, y, P, L); if (L.gear === "girl" || L.gear === "jjok") { b.rect(x + 6, y + 14, 6, 1, P.hair[1]); b.rect(x + 6, y + 15, 3, 1, P.hair[1]); b.rect(x + 16, y + 14, 5, 1, P.hair[1]); b.rect(x + 19, y + 15, 2, 2, P.hair[1]); } else if (L.gear === "crew" || HAIRY.has(L.gear)) b.rect(x + 7, y + 14, 13, 1, P.S); else if (L.gear === "silla") { b.rect(x + 4, y + 9, 18, 1, GLD[0]); b.rect(x + 5, y + 14, 3, 7, P.hair[1]); b.set(x + 5, y + 21, JADE); } else GEAR[L.gear](b, x, y, P, L, f);
  eyes(b, x, y, f.eye, P, L);
}
function flowTail(b, x, y, n, step, w0, w1, r, f, ph) { // 바람에 날리는 천: 마디를 이어 넓은 띠로 칠하고 주름과 톱니 끝을 넣어요
  const Q = []; let px = x, py = y, pa = 1.9; for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k); if (i) { pa = 1.62 + f.flow * 0.75 + f.lift * 0.5 + Math.sin(f.t * 0.1 + ph - i * 0.75) * 0.3 * k; px += Math.cos(pa) * step; py += Math.sin(pa) * step; if (py > BASE - 1) py = BASE - 1; } const nx = Math.sin(pa), ny = -Math.cos(pa); Q.push([px - nx * w, py - ny * w * 0.5, px + nx * w, py + ny * w * 0.5]); }
  for (let i = 0; i < n; i++) { const a = Q[i], c = Q[i + 1]; b.poly([[a[0], a[1]], [a[2], a[3]], [c[2], c[3]], [c[0], c[1]]], r[1]); }
  for (let i = 0; i < n; i++) { const a = Q[i], c = Q[i + 1]; for (const [k, col] of [[0.06, r[0]], [0.36, r[2]], [0.44, r[0]], [0.76, r[2]], [0.98, r[2]]]) b.cap(lerp(a[0], a[2], k), lerp(a[1], a[3], k), lerp(c[0], c[2], k), lerp(c[1], c[3], k), 0.5, 0.5, col); }
  const e = Q[n]; for (let i = 0; i < 4; i++) { const k = i / 3; b.set(lerp(e[0], e[2], k), Math.min(BASE, lerp(e[1], e[3], k) + 1), r[1]); }
}
/* 태극기(작은 것): 뒤집혀 보이지 않게 얼굴 방향에 맞춰 찍어요 */
const FLAG = ["wwwwwwwwwwwwwwwwwww", "wkkwwwwwwwwwwwkkwww", "wkwwwwwRRRRwwwwkkww", "wwwwwwRRRRRRwwwwwww", "wwwwwRRRRRRRRwwwwww", "wwwwwRRRBBRRRwwwwww", "wwwwwRBBBBBBBwwwwww", "wwwwwwBBBBBBwwwwwww", "wwkwwwwBBBBwwwwwkww", "wwkkwwwwwwwwwwwkkww", "wwwwwwwwwwwwwwwwwww"].map(r => r.slice(0, 18)), FLAGP = { w: px32("#ffffff"), k: px32("#1a1824"), R: px32("#e0323a"), B: px32("#2456c0") };
const WPN = { // h 손 자리, d 무기 방향
  sword(b, h, d, P, f, len = 27, w = 1.3) { const [a, c] = d; b.cap(h[0] - a * 5, h[1] - c * 5, h[0] + a * 2, h[1] + c * 2, 1, 1, P.trim); b.cap(h[0] + a * 3, h[1] + c * 3, h[0] + a * len, h[1] + c * len, w, 0.6, STEEL); b.cap(h[0] + a * 3 - c * 2.4, h[1] + c * 3 + a * 2.4, h[0] + a * 3 + c * 2.4, h[1] + c * 3 - a * 2.4, 0.8, 0.8, GLD); },
  ring(b, h, d, P, f) { WPN.sword(b, h, d, P, f, 26, 1.5); const X = h[0] - d[0] * 7, Y = h[1] - d[1] * 7; b.ell(X, Y, 2.4, 2.4, GLD); b.set(X, Y, OUT); },
  big(b, h, d, P, f) { WPN.sword(b, h, d, P, f, 33, 2.6); b.cap(h[0] + d[0] * 6, h[1] + d[1] * 6, h[0] + d[0] * 28, h[1] + d[1] * 28, 0.4, 0.4, STEEL[2]); },
  spear(b, h, d) { b.cap(h[0] - d[0] * 16, h[1] - d[1] * 16, h[0] + d[0] * 24, h[1] + d[1] * 24, 1, 1, WOODR); b.cap(h[0] + d[0] * 23, h[1] + d[1] * 23, h[0] + d[0] * 27, h[1] + d[1] * 27, 2.6, 2.4, STEEL); b.cap(h[0] + d[0] * 27, h[1] + d[1] * 27, h[0] + d[0] * 35, h[1] + d[1] * 35, 2.2, 0.3, STEEL); b.ell(h[0] + d[0] * 21, h[1] + d[1] * 21, 2.4, 2.4, ramp("#ff7a5a", "#d8322e", "#8a1626")); },
  brush(b, h, d, P) { b.cap(h[0] - d[0] * 9, h[1] - d[1] * 9, h[0] + d[0] * 12, h[1] + d[1] * 12, 1.2, 1.4, WOODR); b.cap(h[0] + d[0] * 12, h[1] + d[1] * 12, h[0] + d[0] * 13, h[1] + d[1] * 13, 2.2, 2.4, GLD); b.cap(h[0] + d[0] * 15, h[1] + d[1] * 15, h[0] + d[0] * 18, h[1] + d[1] * 18, 2.8, 2.9, INKC); b.cap(h[0] + d[0] * 18, h[1] + d[1] * 18, h[0] + d[0] * 24, h[1] + d[1] * 24, 2.8, 0.4, INKC); },
  bow(b, h, d) { const n = [-d[1], d[0]]; let p = null; for (let i = -8; i <= 8; i++) { const k = i / 8, q = [h[0] + n[0] * k * 15 + d[0] * (4 - k * k * 9 + Math.abs(k) ** 6 * 4), h[1] + n[1] * k * 15 + d[1] * (4 - k * k * 9 + Math.abs(k) ** 6 * 4)]; if (p) b.cap(...p, ...q, 1.1, 1.1, i % 6 === 0 ? CRIMR : WOODR); p = q; } b.cap(h[0] + n[0] * 14 - d[0] * 2, h[1] + n[1] * 14 - d[1] * 2, h[0] - n[0] * 14 - d[0] * 2, h[1] - n[1] * 14 - d[1] * 2, 0.3, 0.3, WHT[0]); },
  flag(b, h, d, P, f) { b.cap(h[0] - d[0] * 8, h[1] - d[1] * 8, h[0] + d[0] * 24, h[1] + d[1] * 24, 0.8, 0.8, WOODR); const X = Math.round(h[0] + d[0] * 23), Y = Math.round(h[1] + d[1] * 23), m = f.face < 0, s = d[0] < -0.4 ? -17 : 0; FLAG.forEach((r, j) => { for (let i = 0; i < 18; i++) b.set(X + s + i, Y + j - 2 + Math.sin(i * 0.5 + f.t * 0.18) * 1.1, FLAGP[r[m ? 17 - i : i]]); }); },
  fan(b, h, d) { const a = Math.atan2(d[1], d[0]); for (let i = -4; i <= 4; i++) { const q = a + i * 0.2; b.cap(h[0], h[1], h[0] + Math.cos(q) * 14, h[1] + Math.sin(q) * 14, 0.8, 1.9, i % 2 ? ramp("#fff6c0", "#ffd05a", "#c08420") : ramp("#ffd0e0", "#f07aa4", "#a83c6c")); } b.ell(h[0], h[1], 1.6, 1.6, GLD); },
  scepter(b, h, d) { b.cap(h[0] - d[0] * 8, h[1] - d[1] * 8, h[0] + d[0] * 18, h[1] + d[1] * 18, 1.1, 1.1, GLD); b.ell(h[0] + d[0] * 20, h[1] + d[1] * 20, 3.6, 3.6, JADER); b.ell(h[0] + d[0] * 24, h[1] + d[1] * 24, 1.6, 1.6, GLD); },
  hammer(b, h, d) { const n = [-d[1], d[0]], X = h[0] + d[0] * 20, Y = h[1] + d[1] * 20; b.cap(h[0] - d[0] * 7, h[1] - d[1] * 7, X, Y, 1.1, 1.1, WOODR); b.cap(X - n[0] * 6, Y - n[1] * 6, X + n[0] * 6, Y + n[1] * 6, 3.6, 3.6, ramp("#c4d0e4", "#76849c", "#3a4458")); b.cap(X - n[0] * 6, Y - n[1] * 6, X - n[0] * 7, Y - n[1] * 7, 3.8, 3.8, GLD); },
  rifle(b, h, d) { const n = [-d[1], d[0]]; b.cap(h[0] - d[0] * 11 + n[0] * 3, h[1] - d[1] * 11 + n[1] * 3, h[0] - d[0] * 2, h[1] - d[1] * 2, 2.8, 1.8, WOODR); b.cap(h[0] - d[0] * 2, h[1] - d[1] * 2, h[0] + d[0] * 14, h[1] + d[1] * 14, 1.7, 1.4, WOODR); b.cap(h[0] + d[0] * 4 - n[0], h[1] + d[1] * 4 - n[1], h[0] + d[0] * 27 - n[0], h[1] + d[1] * 27 - n[1], 0.9, 0.9, ramp("#aebbd0", "#66758f", "#353f58")); b.cap(h[0] + d[0] * 12, h[1] + d[1] * 12, h[0] + d[0] * 13, h[1] + d[1] * 13, 1.9, 1.9, GLD); },
  cane(b, h, d) { b.cap(h[0] - d[0] * 4, h[1] - d[1] * 4, h[0] + d[0] * 23, h[1] + d[1] * 23, 1.1, 0.9, WOODR); b.cap(h[0] - d[0] * 4, h[1] - d[1] * 4, h[0] - d[0] * 5 + d[1] * 4, h[1] - d[1] * 5 - d[0] * 4, 1.3, 1.1, WOODR); b.cap(h[0] + d[0] * 21, h[1] + d[1] * 21, h[0] + d[0] * 23, h[1] + d[1] * 23, 1.1, 1.1, GLD); },
};
const CRIMR = ramp("#ff7a5a", "#d8322e", "#8a1626");
function drawHero(b, f) {
  const L = LOOK[f.id], P = pals[f.id][f.alt], p = f.pose, bob = f.calm ? Math.round(Math.sin(f.t * 0.07) * 0.8) : 0, cr = p.cr + bob * 0.5, by = L.body, C = P.coat, T = P.trim, bot = by === "robot", SK = bot ? P.coat : SKIN;
  const hip = [CX, BASE - 12 + cr], sh = [CX + p.ln * 0.7, BASE - 25 + cr + bob * 0.4], hx = Math.round(CX - 12 + p.ln + p.hd), hy = Math.round(sh[1] - 25 + bob * 0.4 + Math.max(0, p.hd));
  const F1 = [CX + p.l1[0], BASE - 2 + p.l1[1]], F2 = [CX + p.l2[0], BASE - 2 + p.l2[1]]; b.clear();
  const arm = (o, a, e, u, l, r0, r1, col) => { const d1 = dir(a), d2 = dir(e), m = [o[0] + d1[0] * u, o[1] + d1[1] * u], h = [m[0] + d2[0] * l, m[1] + d2[1] * l]; b.cap(...o, ...m, r0, r0, col); b.cap(...m, ...h, r0, r1, col); return h; };
  const o1 = [sh[0] - 4, sh[1] + 2], o2 = [sh[0] + 5, sh[1] + 2], legs = c => { for (const F of [F2, F1]) { b.cap(hip[0] + (F === F1 ? 2 : -2), hip[1], F[0], F[1] - 1, 3, 2.4, c); b.ell(F[0] + 1.4, F[1], 3.6, 2, BOOT); } };
  if (P.cape) flowTail(b, sh[0] - 2, sh[1], 7, 3.7, 3.5, by === "armor" ? 8 : 6.4, P.cape, f, 0);
  if (by === "armor" || by === "suit" || bot) {
    const h2 = arm(o2, p.bf, p.be, 5, 5, 2.4, 2, bot ? C[2] : C); b.ell(...h2, 1.8, 1.8, SK); legs(by === "suit" ? C : bot ? P.cape : BOOT);
    const w = (F1[0] - F2[0]) * 0.18, lo = by === "suit" ? (L.tunic ? 4 : 1) : bot ? 0 : 6; b.poly([[sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [hip[0] + 7 + w * (lo > 2), hip[1] + lo], [hip[0] - 7 - w * (lo > 2), hip[1] + lo]], C);
    if (bot) { // 가슴에서 빛이 뛰어요
      const cx = Math.round(sh[0]) + 2, cy = Math.round(sh[1]) + 6, r = 3.2 + Math.sin(f.t * 0.12) * 0.6; b.poly([[hip[0] - 5, hip[1] - 4], [hip[0] + 5, hip[1] - 4], [hip[0] + 6, hip[1] + 2], [hip[0] - 6, hip[1] + 2]], P.cape); b.ell(cx, cy, 5, 5, P.cape); b.ell(cx, cy, r, r, T); b.ell(cx, cy, 1.4, 1.4, WHT[0]); b.cap(sh[0] - 5, sh[1] + 1, sh[0] - 4, hip[1] - 5, 0.5, 0.5, T[0]); for (const F of [F1, F2]) { b.rect(F[0] - 2, F[1] - 6, 5, 1, T[0]); }
    } else if (by === "suit" && L.tunic) { b.rect(Math.round(sh[0]) - 2, sh[1] - 1, 7, 2, C[2]); b.cap(sh[0] + 2, sh[1] + 1, hip[0] + 2, hip[1] + 3, 0.4, 0.4, C[2]); for (let j = 0; j < 4; j++) b.set(lerp(sh[0], hip[0], j / 3.4) + 4, sh[1] + 3 + j * 4, P.G); b.rect(hip[0] - 7, hip[1] - 3, 14, 2, INKC[1]); b.rect(hip[0] + 1, hip[1] - 3, 3, 2, P.G); b.cap(sh[0] - 5, sh[1] - 1, sh[0] - 1, sh[1] - 1, 0.8, 0.8, T); }
    else if (by === "suit") { b.poly([[sh[0], sh[1] - 1], [sh[0] + 6, sh[1] - 1], [sh[0] + 3.5, sh[1] + 7]], WHT[0]); b.cap(sh[0] + 3, sh[1] + 1, sh[0] + 3.5, sh[1] + 7, 0.6, 1, T); b.cap(sh[0] - 1, sh[1], sh[0] + 3, sh[1] + 8, 0.7, 0.7, C[2]); b.set(hip[0] + 3, hip[1] - 3, P.G); b.set(hip[0] + 3, hip[1], P.G); }
    else {
      b.poly([[hip[0] - 7 - w, hip[1] + 5], [hip[0] + 7 + w, hip[1] + 5], [hip[0] + 7.5 + w, hip[1] + 7], [hip[0] - 7.5 - w, hip[1] + 7]], T);
      if (L.scale) { for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const X = lerp(sh[0], hip[0], j / 9) - 6 + i * 2.4 + (j % 2) * 1.2; b.set(X, sh[1] + 1 + j * 2, C[0]); b.set(X, sh[1] + 2 + j * 2, C[2]); } } else for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) b.set(lerp(sh[0], hip[0], j / 3.4) - 3 + i * 4 - (j % 2) * 2 + 1, sh[1] + 4 + j * 4, P.G);
      b.rect(hip[0] - 6, hip[1] - 3, 13, 2, T[2]); b.rect(hip[0], hip[1] - 4, 3, 4, P.G); b.rect(Math.round(sh[0]) + 1, sh[1], 1, 8, T[0]);
    }
    drawHead(b, hx, hy, P, L, f);
    if (f.armed !== false) { const a = dir(p.af), e = dir(p.ae); WPN[L.wpn](b, [o1[0] + a[0] * 5 + e[0] * 5, o1[1] + a[1] * 5 + e[1] * 5], wdir(L, p), P, f); }
    const h1 = arm(o1, p.af, p.ae, 5, 5, 2.8, 2.2, C); if (bot) { b.ell(sh[0] - 4, sh[1] + 1, 4, 3.4, C); b.set(sh[0] - 5, sh[1] + 1, T[0]); b.set(sh[0] - 4, sh[1] + 1, T[0]); } else if (by === "armor") { b.ell(sh[0] - 4, sh[1] + 1, 3.6, 3, T); b.set(sh[0] - 5, sh[1], P.G); b.set(sh[0] - 3, sh[1], P.G); } else b.cap(h1[0] - dir(p.ae)[0], h1[1] - dir(p.ae)[1], ...h1, 2, 2, L.tunic ? C : WHT); b.ell(...h1, 2, 2, SK);
  } else if (by === "girl") { // 흰 저고리와 검은 치마, 땋은 머리
    if (!L.bun) flowTail(b, hx + 5, hy + 18, 6, 3.2, 1.6, 1.2, P.hair, f, 0.6); const h2 = arm(o2, p.bf, p.be, 5, 5, 2.6, 2.8, C); b.ell(...h2, 1.8, 1.8, SKIN); for (const F of [F2, F1]) { b.cap(hip[0], hip[1], F[0], F[1], 1.8, 1.5, WHT); b.ell(F[0] + 1.2, F[1], 3, 1.8, BOOT); }
    const w = Math.abs(F1[0] - F2[0]) * 0.2, s = Math.sin(f.t * 0.1) - f.flow * 2.4; b.poly([[sh[0] - 5, sh[1] + 6], [sh[0] + 5, sh[1] + 6], [hip[0] + 9 + w + s, BASE - 5 + Math.min(0, p.l1[1])], [hip[0] - 10 - w + s, BASE - 5 + Math.min(0, p.l2[1])]], T); for (const k of [-0.45, 0, 0.45]) b.cap(sh[0] + k * 6, sh[1] + 8, hip[0] + k * 16 + s, BASE - 7, 0.3, 0.3, T[0]);
    b.poly([[sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [sh[0] + 6, sh[1] + 7], [sh[0] - 6, sh[1] + 7]], C); b.cap(sh[0] + 1, sh[1], sh[0] + 3, sh[1] + 5, 0.4, 0.4, C[2]); b.cap(sh[0] + 3, sh[1] + 5, sh[0] + 2 + f.flow, sh[1] + 13, 0.9, 0.7, C); b.cap(sh[0] + 3, sh[1] + 5, sh[0] + 5 + f.flow, sh[1] + 11, 0.9, 0.7, C);
    drawHead(b, hx, hy, P, L, f); if (f.armed !== false) { const a = dir(p.af), e = dir(p.ae); WPN[L.wpn](b, [o1[0] + a[0] * 5 + e[0] * 5, o1[1] + a[1] * 5 + e[1] * 5], wdir(L, p), P, f); } const h1 = arm(o1, p.af, p.ae, 5, 5, 2.8, 3, C); b.ell(...h1, 2, 2, SKIN);
  } else { // 도포와 곤룡포
    const dp = by === "dopo"; if (!P.cape) flowTail(b, hip[0] - 3, hip[1] - 1, 3, 3.4, 4, 5.4, C, f, 0.4);
    const sl = (o, a, e, near) => { const h = arm(o, a, e, 5, 6, 2.8, 4.2, C), d = dir(e); b.cap(h[0], h[1], h[0] - 1 - f.flow * 2, h[1] + 4 + Math.sin(f.t * 0.12 + (near ? 0 : 2)), 3.6, 2.4, C); b.cap(h[0] + d[0] * 1.5, h[1] + d[1] * 1.5, h[0] + d[0] * 2.4, h[1] + d[1] * 2.4, 2.4, 2.2, WHT); return [h[0] + d[0] * 4, h[1] + d[1] * 4]; };
    const h2 = sl(o2, p.bf, p.be); b.ell(...h2, 1.8, 1.8, SKIN); for (const F of [F2, F1]) { b.cap(hip[0], hip[1], F[0], F[1] - 1, 3, 2.6, BOOT); b.ell(F[0] + 1.6, F[1], 3.8, 2, BOOT); }
    const w = Math.abs(F1[0] - F2[0]) * 0.22, s = Math.sin(f.t * 0.1) * 0.8 - f.flow * 2, y1 = Math.min(0, p.l1[1]), y2 = Math.min(0, p.l2[1]); b.poly([[sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [hip[0] + 8 + w + s, BASE - 3 + y1], [hip[0] - 9 - w + s, BASE - 3 + y2]], C);
    if (!dp) b.poly([[hip[0] - 9 - w + s, BASE - 4 + y2], [hip[0] + 8 + w + s, BASE - 4 + y1], [hip[0] + 8 + w + s, BASE - 3 + y1], [hip[0] - 9 - w + s, BASE - 3 + y2]], T);
    b.cap(sh[0] - 1, sh[1] - 1, sh[0] + 3, sh[1] + 5, 0.9, 0.9, dp ? WHT : L.emblem ? C[2] : T); if (dp) { b.cap(sh[0] + 6, sh[1] - 1, sh[0] + 3, sh[1] + 5, 0.9, 0.9, WHT); b.cap(hip[0] - 6, hip[1] - 4, hip[0] + 7, hip[1] - 4, 0.6, 0.6, T); b.cap(hip[0] + 2, hip[1] - 4, hip[0] + 1 + f.flow, hip[1] + 5, 0.7, 0.5, T); b.cap(hip[0] + 2, hip[1] - 4, hip[0] + 4 + f.flow, hip[1] + 4, 0.7, 0.5, T); }
    else { b.rect(hip[0] - 7, hip[1] - 2, 15, 2, L.emblem ? P.K : T[1]); for (const k of [-5, 0, 5]) b.rect(hip[0] + k, hip[1] - 2, 2, 2, L.emblem ? JADE : P.G); if (!L.emblem) { b.cap(sh[0] + 3, sh[1] + 5, hip[0] + 4 + s, BASE - 4 + y1, 0.8, 0.9, T); } }
    const ex = Math.round(sh[0]) + 2, ey = Math.round(sh[1]) + 6; if (L.emblem === 1) { b.ell(ex, ey, 4, 4, GLD); b.ell(ex, ey, 2.6, 2.6, C[2]); b.set(ex - 1, ey, GLD[0]); b.set(ex, ey - 1, GLD[0]); b.set(ex + 1, ey, GLD[0]); b.set(ex, ey + 1, GLD[0]); } if (L.emblem === 2) { b.rect(ex - 4, ey - 4, 8, 8, GLD[1]); b.rect(ex - 3, ey - 3, 6, 6, C[2]); b.rect(ex - 2, ey - 1, 4, 2, ORNR[0]); b.set(ex + 1, ey - 2, ORNR[0]); b.set(ex - 2, ey + 1, ORNR[0]); b.set(ex + 1, ey + 1, ORNR[0]); }
    drawHead(b, hx, hy, P, L, f);
    if (f.armed !== false) { const a = dir(p.af), e = dir(p.ae); WPN[L.wpn](b, [o1[0] + a[0] * 5 + e[0] * 10, o1[1] + a[1] * 5 + e[1] * 10], wdir(L, p), P, f); } const h1 = sl(o1, p.af, p.ae, true); b.ell(...h1, 2, 2, SKIN);
  }
  if (p.kk > 0.25) { // 차는 다리는 맨 앞에 그려요
    const c = bot ? P.cape : by === "armor" ? BOOT : by === "suit" ? C : WHT, x = hip[0] + 2, y = hip[1] + 1, X = CX + p.kf[0], Y = BASE - 2 + p.kf[1], D = Math.hypot(X - x, Y - y), bend = Math.max(0, 15 - D) * 0.55, mx = (x + X) / 2 + bend * 0.7, my = (y + Y) / 2 - bend, n = Math.hypot(X - mx, Y - my) || 1, ux = (X - mx) / n, uy = (Y - my) / n; b.cap(x, y, mx, my, 3.4, 3, c); b.cap(mx, my, X, Y, 3, 2.5, c); b.cap(X - ux * 4, Y - uy * 4, X, Y, 2.9, 2.9, BOOT); b.ell(X + (uy > 0.5 ? 1.6 : 0.4), Y - (uy > 0.5 ? 0 : 1.6), uy > 0.5 ? 3.6 : 2.6, uy > 0.5 ? 2.2 : 3.6, BOOT); if (by === "armor") b.rect(mx - 2, my - 2, 4, 3, T[1]);
  }
  b.outline(OUT);
}
const ORNR = ramp("#ffb858", "#d8803a", "#7a4018");
