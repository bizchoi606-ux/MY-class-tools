"use strict";
/* ───── 수박 대포 ─────
   번갈아 각도와 힘을 정해 과일을 쏜다. 한 화면을 둘이 같이 보므로 가로든 세로든 땅콩은 왼쪽, 문어는 오른쪽 (lr)
   땅은 3칸짜리 점으로 된 판이라 동굴, 떠 있는 섬, 다리도 만들 수 있다. 1 흙(파임) 2 바위(안 파임) 3 나무(파임)
   맵을 늘리려면 MAPS에, 포는 GUN에, 아이템은 ITEM에 한 줄 더한다 */
{
  const Q = 3, HP = 100, TURN = 15, LAST = 30, STEP = 1 / 120, RAD = Math.PI / 180, PICKS = 3;
  /* 포: r 파이는 반지름, d 바로 맞았을 때 깎이는 체력, v 빠르기, w 바람 타는 정도, b 튕기는 횟수 */
  const GUN = {
    melon: {n: "수박포", s: "고루 좋아요", r: 24, d: 36, v: 1, w: 1, b: 0, c: "#4fb04a", x: "#ff5a6e"}, pine: {n: "파인포", s: "땅을 깊이 파요", r: 38, d: 24, v: 1, w: 1, b: 0, c: "#e79a1c", x: "#ffd23f"},
    coco: {n: "코코넛포", s: "두 번 튕겨요", r: 22, d: 38, v: 1, w: 1, b: 2, c: "#96603a", x: "#fff8e7"}, lemon: {n: "레몬포", s: "빠르고 바람을 안 타요", r: 16, d: 30, v: 1.25, w: 0, b: 0, c: "#ffe14d", x: "#fff1b8"}
  }, GUNS = Object.keys(GUN);
  /* 아이템: now 누르면 바로 쓰는 것. 나머지는 고른 다음 쏜다 */
  const ITEM = {three: {n: "세 발", s: "한 번에 셋"}, big: {n: "왕포탄", s: "훨씬 크게 펑"}, hop: {n: "순간 이동", s: "떨어진 곳으로"}, wall: {n: "흙벽", s: "흙을 쌓아요"}, shield: {n: "방패", s: "한 번 막아요", now: 1}, apple: {n: "사과", s: "체력 30 회복", now: 1}, calm: {n: "바람 멈춤", s: "이번만 바람 0", now: 1}, home: {n: "자석탄", s: "살짝 따라가요"}}, IT = Object.keys(ITEM);

  /* ── 맵 ── make(m): m.col(f) 가로 위치(0~1)마다 땅 높이, m.isle 떠 있는 섬, m.rect 네모, m.put 물건. m.b 땅의 기준 높이, m.z 세로 화면이면 더 높게 */
  const MAPS = [
    {n: "초록 언덕", lv: "쉬움", sky: ["#9be7ea", "#7fd3d2"], land: ["#6fcf52", "#96603a", "#7d4c2c"], make(m) { const k = ri(0, 2), c = rnd(.42, .58), a = rnd(0, 6), top = rnd(60, 105) * m.z; m.col(u => m.b + Math.sin(u * 9 + a) * 11 + Math.sin(u * 21 + a) * 4 - (k === 0 ? top * bell(u, c, .13) : k === 1 ? 34 * (bell(u, .3, .08) + bell(u, .7, .08)) - 32 * bell(u, c, .17) : top * .55 * (bell(u, .38, .07) + bell(u, .62, .07)))); m.put("gift", .5); }},
    {n: "모래 골짜기", lv: "쉬움", sky: ["#ffd9a0", "#ffbf86"], land: ["#ffd23f", "#d99a4e", "#bf7f38"], make(m) { m.col(u => { const mesa = [.33, .67].some(c => Math.abs(u - c) < .045); return mesa ? m.b - 12 - 64 * m.z : m.b - 12 + Math.sin(u * 30) * 2 + 40 * bell(u, .5, .09); }); for (const c of [.33, .67]) m.rect(c - .055, m.b - 12 - 70 * m.z, .11, 10, 2); m.put("bomb", .5); m.put("bomb", .44); m.put("palm", .06); m.put("palm", .94); }},
    {n: "하늘섬", lv: "보통", sky: ["#bfe6ff", "#ffffff"], cloud: 1, land: ["#8fd45a", "#a87a4a", "#8a6038"], make(m) { m.isle(.15, m.b, .25, 66); m.isle(.85, m.b, .25, 66); m.isle(.5, m.b - 62 * m.z, .22, 40); m.isle(.335, m.b - 18 * m.z, .09, 26); m.isle(.665, m.b - 18 * m.z, .09, 26); m.put("shroom", .5); m.put("gift", .455); m.x = [.15, .85]; }},
    {n: "박쥐 동굴", lv: "어려움", sky: ["#3b2f63", "#4d3f7d"], dark: 1, land: ["#9a72e0", "#5a4a78", "#483a63"], make(m) { const a = rnd(0, 6), t = m.b - 122 * m.z; m.col(u => m.b + 6 + Math.sin(u * 14 + a) * 7 - 26 * m.z * bell(u, .5, .05)); m.roof(.25, .47, t, u => 34 + Math.abs(Math.sin(u * 48)) * 26); m.roof(.53, .75, t, u => 34 + Math.abs(Math.sin(u * 48)) * 26); for (const c of [.29, .4, .6, .71]) m.rect(c - .012, t + 30, .024, 40 * m.z, 2); m.put("shroom", .36); m.put("shroom", .64); m.put("bomb", .5); }},
    {n: "구름다리 성", lv: "보통", sky: ["#ffc9b0", "#f29d8c"], land: ["#c6d0e0", "#8d7f86", "#75686f"], make(m) { m.col(u => u < .37 || u > .63 ? m.b : m.F + 30); for (const [x, s] of [[.3, 1], [.7, -1]]) { m.rect(x - .025, m.b - 66 * m.z, .05, 66 * m.z + 40, 2); for (const d of [-.025, .008]) m.rect(x + d, m.b - 66 * m.z - 9, .017, 9, 2); m.rect(x + s * .025 - (s < 0 ? .045 : 0), m.b - 12, .045, 50, 2); } m.rect(.345, m.b - 9, .31, 9, 3); m.rect(.485, m.b, .03, 120, 2); m.put("bomb", .42); m.put("bomb", .58); m.put("gift", .5); }},
    {n: "얼음 봉우리", lv: "보통", sky: ["#cfe8f7", "#b4d6ec"], land: ["#ffffff", "#8fb6d4", "#779fc0"], make(m) { m.col(u => m.b - 4 - 116 * m.z * Math.max(0, 1 - Math.abs(u - .5) / .15) - (Math.abs(u - .5) < .24 ? 14 : 0)); m.col(u => Math.abs(u - .5) < .1 ? m.b - 116 * m.z * Math.max(0, 1 - Math.abs(u - .5) / .12) + 16 : m.F + 30, 2); m.isle(.29, m.b - 74 * m.z, .1, 24); m.isle(.71, m.b - 74 * m.z, .1, 24); m.put("gift", .29); m.put("bomb", .71); }},
    {n: "돌기둥 유적", lv: "어려움", sky: ["#2b3a78", "#36498f"], dark: 1, land: ["#5bc08a", "#5b6b52", "#495843"], make(m) { m.col(u => m.b + Math.sin(u * 17) * 5 - (Math.abs(u - .5) < .21 ? 10 : 0)); const y = m.b - 90 * m.z; for (const c of [.335, .5, .665]) m.rect(c - .017, y, .034, 90 * m.z + 20, 2); m.rect(.31, y - 10, .15, 10, 2); m.rect(.54, y - 10, .15, 10, 2); m.rect(.4, m.b - 46 * m.z, .2, 8, 3); m.put("shroom", .38); m.put("bomb", .44, m.b - 30); m.put("bomb", .56, m.b - 30); m.put("shroom", .62); }}
  ];
  const mix = L => [...L].sort(() => Math.random() - .5), bell = (u, c, w) => Math.exp(-(((u - c) / w) ** 2)), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let lastMap = 0, bags = [["three", "big", "hop"], ["three", "big", "hop"]];

  /* 맵 하나를 실제 크기로 만들기 */
  function world(M, W, F, WL, port) {
    const C = Math.ceil(W / Q), R = Math.ceil(F / Q), g = new Uint8Array(C * R), set = (x, y, t) => { if (x >= 0 && x < C && y >= 0 && y < R) g[y * C + x] = t; }, objs = [], cv = document.createElement("canvas"); cv.width = C; cv.height = R;
    const o = {g, C, R, cv, objs, M, x: null}, m = {W, F, b: WL - (port ? 105 : 74), z: port ? 1.35 : 1, x: null,
      col(f, t = 1) { for (let x = 0; x < C; x++) { const u = (x + .5) / C, e = Math.min(x, C - 1 - x) * Q; let y = f(u); if (e < 16 && y < F) y += (F + 6 - y) * (1 - e / 16) ** 1.5; for (let r = Math.max(0, Math.round(y / Q)); r < R; r++) set(x, r, t); } },
      isle(c, y, w, h) { const n = Math.round(w * C / 2), x0 = Math.round(c * C); for (let d = -n; d <= n; d++) { const k = Math.sqrt(1 - (d / (n + .5)) ** 2), a = Math.round((y + (1 - k) * 8) / Q); for (let r = a; r < a + Math.max(2, h * k * (.8 + .2 * Math.abs(Math.sin(d * .7))) / Q); r++) set(x0 + d, r, 1); } },
      roof(a, b, y, f) { for (let x = Math.round(a * C); x < b * C; x++) { const u = x / C, k = Math.min(1, (u - a) / .03, (b - u) / .03), n = f(u) * (.35 + .65 * Math.max(0, k)); for (let r = Math.round((y + (1 - k) * 12) / Q); r < (y + n) / Q; r++) set(x, r, 1); } },
      rect(u, y, w, h, t) { for (let x = Math.round(u * C); x < Math.round((u + w) * C); x++) for (let r = Math.round(y / Q); r < Math.round((y + h) / Q); r++) set(x, r, t); }, put(k, u, y = 0) { objs.push({k, x: u * W, y, vy: 0}); }};
    M.make(m); o.x = (m.x || [rnd(.11, .19), 1 - rnd(.11, .19)]).map(u => Math.round(u * W)); paint(o); return o;
  }
  /* 땅 그림 다시 그리기 (파일 때만) */
  function paint(o) {
    const {g, C, R, cv, M} = o, c = cv.getContext("2d"), im = c.createImageData(C, R), d = im.data, P = {k: rgb(INK), g: rgb(M.land[0]), e: rgb(M.land[1]), s: rgb(M.land[2]), r: rgb("#7b88a3"), R: rgb("#5f6b86"), l: rgb("#aab6cc"), w: rgb("#b97f4a"), W: rgb("#7d4c2c")};
    const at = (x, y) => x < 0 || x >= C ? 1 : y < 0 ? 0 : y >= R ? 1 : g[y * C + x];
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const t = g[y * C + x]; if (!t) continue; const up = at(x, y - 1), edge = !up || !at(x - 1, y) || !at(x + 1, y) || !at(x, y + 1);
      const p = edge ? P.k : t === 1 ? !at(x, y - 2) || !at(x, y - 3) ? P.g : (x * 7 + y * 13) % 41 < 2 ? P.s : P.e : t === 2 ? !at(x, y - 2) ? P.l : y % 6 === 0 || (x + (y / 6 | 0) % 2 * 5) % 10 === 0 ? P.R : P.r : x % 5 === 0 ? P.W : P.w, i = (y * C + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
    c.putImageData(im, 0, 0);
  }

  function fruit(c, k, x, y, rot = 0, z = 1) {
    if (k === "hop") { spr(c, "star", x, y, 26 * z, {rot}); return; } c.save(); c.translate(x, y); c.scale(z, z); c.rotate(rot);
    if (k === "melon") { disc(c, 0, 0, 8, "#4fb04a", 2); c.beginPath(); c.arc(0, 0, 7, 0, 7); c.clip(); for (const u of [-5, 0, 5]) box(c, u - 1, -8, 2, 16, "#22662c"); } else if (k === "coco") { disc(c, 0, 0, 8, "#96603a", 2); for (const [a, b] of [[-3, -2], [2, -3], [0, 2]]) disc(c, a, b, 1.5, INK); }
    else if (k === "pine") { box(c, -3, -13, 6, 6, "#2f8a3a", 1.5); c.scale(.85, 1); disc(c, 0, 1, 9, "#ffb52e", 2); for (const u of [-4, 0, 4]) { box(c, u - .6, -5, 1.2, 12, "#b5651d"); box(c, -6, u + .4, 12, 1.2, "#b5651d"); } } else if (k === "lemon") { box(c, -11, -2, 22, 4, INK); disc(c, 0, 0, 7, "#ffe14d", 2); box(c, -4, -4, 4, 2, "#fff"); } else { disc(c, 0, 0, 8, "#a87a4a", 2); box(c, -4, -3, 3, 3, "#7d4c2c"); box(c, 2, 1, 3, 3, "#7d4c2c"); }
    c.restore();
  }
  /* 아이템 그림 */
  function icon(c, k, x, y, z = 1) {
    c.save(); c.translate(x, y); c.scale(z, z);
    if (k === "three") for (const [a, b] of [[-8, 4], [8, 4], [0, -6]]) disc(c, a, b, 6, "#ff9a3c", 2); else if (k === "big") { disc(c, 0, 0, 13, "#ff5a4e", 2.5); disc(c, -4, -4, 3, "#fff"); } else if (k === "hop") spr(c, "star", 0, 0, 28); else if (k === "wall") { box(c, -13, -2, 26, 12, "#96603a", 2.5); box(c, -7, -12, 14, 12, "#96603a", 2.5); }
    else if (k === "shield") { c.beginPath(); c.moveTo(-11, -11); c.lineTo(11, -11); c.lineTo(11, 1); c.lineTo(0, 13); c.lineTo(-11, 1); c.closePath(); c.fillStyle = "#5bc4f0"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); box(c, -2, -7, 4, 13, "#fff"); box(c, -6, -4, 12, 4, "#fff"); } else if (k === "apple") { disc(c, 0, 2, 11, "#ff5a4e", 2.5); box(c, -1, -13, 3, 7, "#5f3620"); box(c, 2, -12, 7, 4, "#6fcf52"); box(c, -6, -2, 4, 4, "#fff"); }
    else if (k === "home") { c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.arc(0, 1, 8, 0, Math.PI, true); c.lineTo(-8, 11); c.moveTo(8, 1); c.lineTo(8, 11); c.stroke(); c.lineWidth = 6; c.strokeStyle = "#ff5a4e"; c.beginPath(); c.arc(0, 1, 8, 0, Math.PI, true); c.lineTo(-8, 5); c.moveTo(8, 1); c.lineTo(8, 5); c.stroke(); box(c, -11, 5, 6, 5, "#fff"); box(c, 5, 5, 6, 5, "#fff"); } else { box(c, -13, -7, 18, 4, "#2f7de1"); box(c, -13, 1, 24, 4, "#2f7de1"); box(c, -13, 9, 14, 4, "#2f7de1"); c.strokeStyle = "#ff5a4e"; c.lineWidth = 4; c.beginPath(); c.moveTo(-11, -12); c.lineTo(12, 13); c.stroke(); }
    c.restore();
  }

  game({id: "melon", kind: 6, duo: true, lr: true, music: "arcade", name: "수박 대포", how: "맵과 아이템을 고르고 번갈아 쏘아요. 화면을 뒤로 당겼다 놓으면 발사! 포는 내 차례마다 바꿀 수 있어요. 상대 체력을 0으로 만들거나 물에 빠뜨리면 승리!", keys: "왼쪽·오른쪽 이동, 위·아래 각도, 스페이스를 길게 눌러 힘 모으기, 1 2 3 아이템, C 포 바꾸기", size: (w, h) => h > w ? [360, Math.round(clamp(360 * h / w, 540, 700))] : [600, 360],
    icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); [16, 16, 18, 24, 31, 35, 35, 31, 24, 18, 16, 16].forEach((h, i) => { box(c, i * 8, 56 - h, 8, 40, "#96603a"); box(c, i * 8, 56 - h, 8, 5, "#6fcf52"); }); spr(c, "cap", 13, 30, 22); spr(c, "octo", 83, 30, 22, {flip: true}); for (const [x, y] of [[28, 18], [37, 11]]) disc(c, x, y, 2, "#fff"); fruit(c, "melon", 51, 9, .5); },
    start(A) {
      const W = A.W, H = A.H, bot = A.vs === "bot", PH = 64, F = H - PH, WL = F - 20, G = 320, VM = Math.sqrt(G * 1.3 * W), WK = W * .012, FUEL = W * .14;
      const bx = A.port ? [[6, 38], [47, 38], [90, 76], [171, 59], [233, 59], [295, 59]] : [[10, 56], [70, 56], [134, 130], [272, 102], [380, 102], [488, 102]], btn = i => [bx[i][0], F + 8, bx[i][1], 48];
      const worlds = MAPS.map(M => world(M, W, F, WL, A.port)); let w = worlds[lastMap] || worlds[0], M = w.M, objs = [];
      let turn = 0, me = ri(0, 1), st = "map", t = 0, T = 0, wind = 0, left = TURN, shots = [], booms = [], fuse = [], item = null, used1 = false, calm = false, drag = null, charge = null, keys = new Set(), walk = null, fuel = FUEL, plan = null, say = "", tip = "", tipT = 0, done = false, err = 24, shotsN = 0, over = -1, cur = lastMap < 0 ? 7 : lastMap, see = false;
      const P = [0, 1].map(p => ({x: 0, y: 0, vy: 0, hp: HP, show: HP, a: p ? 130 : 50, gun: "melon", bag: [...bags[p]], left: {}, last: null, hurt: 0, sh: 0}));
      if (bot) P[1].bag = mix(IT.filter(k => k !== "wall")).slice(0, PICKS);

      const cell = (x, y) => { const a = Math.floor(x / Q), b = Math.floor(y / Q); return a < 0 || a >= w.C || b < 0 || b >= w.R ? 0 : w.g[b * w.C + a]; }, floor = (x, y) => { let b = Math.max(0, Math.floor(y / Q)); const a = clamp(Math.floor(x / Q), 0, w.C - 1); while (b < w.R && !w.g[b * w.C + a]) b++; return b >= w.R ? F + 60 : b * Q; };
      /* 바퀴 셋 가운데 가장 높은 곳에 얹힌다. 벽에 붙은 바퀴는 빼고, 땅에 묻혔으면 위로 올린다 */
      const rest = (x, y) => { let s = y - 9; if (cell(x, s)) { let n = 0; while (cell(x, s) && n++ < 16) s -= Q; } let b = floor(x, s); for (const d of [-7, 7]) if (!cell(x + d, s)) b = Math.min(b, floor(x + d, s)); return b; };
      const dir = p => P[1 - p].x >= P[p].x ? 1 : -1, elev = a => a <= 90 ? a : 180 - a, blow = () => { const o = wind; do wind = ri(-5, 5); while (wind === o); }, W_ = () => calm ? 0 : wind, hud = () => vsHud(A, P.map(q => Math.ceil(q.hp)));
      const human = () => st === "aim" && !(bot && me === 1), muzzle = (q, a) => [q.x + Math.cos(a * RAD) * 26, q.y - 16 - Math.sin(a * RAD) * 26], hint = s => { tip = s; tipT = 1.6; };
      const enter = i => { lastMap = i; w = worlds[i < 0 ? ri(0, MAPS.length - 1) : i]; M = w.M; objs = w.objs.map(o => ({...o})); for (const o of objs) o.y = o.k === "palm" ? 0 : floor(o.x, o.y); objs.forEach(o => { if (o.k === "palm") o.y = floor(o.x, 0); }); P.forEach((q, p) => { q.x = w.x[p]; q.y = rest(q.x, floor(q.x, 0)); }); };
      const play = () => { bags = P.map((q, p) => bot && p ? bags[1] : [...q.bag]); P.forEach(q => { q.left = Object.fromEntries(q.bag.map(k => [k, 1])); }); blow(); begin(true); hud(); };
      const begin = first => { if (!first) { me = 1 - me; turn++; } if (turn % 2 === 0) { if (!first) blow(); if (turn && turn % 6 === 0 && !objs.some(o => o.k === "gift")) { objs.push({k: "gift", x: rnd(.25, .75) * W, y: 50, vy: 0, fly: 1}); } } st = "show"; t = 0; left = TURN; item = null; used1 = calm = false; fuel = FUEL; drag = charge = plan = walk = null; const q = P[me]; if ((q.a <= 90 ? 1 : -1) !== dir(me)) q.a = 180 - q.a; say = turn === 16 ? "이제부터 더 세져요!" : turn === LAST - 2 ? "마지막 한 번씩!" : `${who(A, me)} 차례`; sfx.go(); };

      /* 한 칸 나아가기. 무엇에 닿았는지 돌려준다 (sim: 로봇이 머릿속으로 쏠 때) */
      const step = s => {
        const k = GUN[s.g]; s.vx += W_() * WK * k.w * STEP; s.vy += G * STEP; if (s.k === "home" && s.vy > 0) { const d = P[1 - s.p].x - s.x; if (Math.abs(d) < W * .25) s.vx += (d * 9 - s.vx * 2.2) * STEP; } s.x += s.vx * STEP; s.y += s.vy * STEP; s.t += STEP;
        if (s.k !== "hop" && s.k !== "wall") for (let i = 0; i < 2; i++) { const q = P[i]; if ((i !== s.p || s.t > .3) && Math.hypot(s.x - q.x, s.y - q.y + 13) < 16) return "hit"; }
        for (const o of objs) if (o.k !== "palm") { const d = Math.hypot(s.x - o.x, s.y - o.y + 11); if (o.k === "shroom") { if (d < 15 && s.vy > 0 && (s.j || 0) < 4) { s.j = (s.j || 0) + 1; s.vy = -Math.abs(s.vy) * .96 - 40; s.y = o.y - 27; s.ping = o; } } else if (d < 15 && s.t > .12) { s.o = o; return o.k; } }
        if (s.x < -30 || s.x > W + 30) return "out"; if (cell(s.x, s.y)) {
          if (k.b && !/hop|wall/.test(s.k) && (s.n2 || 0) < k.b) { let nx = 0, ny = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (cell(s.x + a * Q, s.y + b * Q)) { nx -= a; ny -= b; } const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const v = s.vx * nx + s.vy * ny; if (v < 0 && l > 1 && Math.hypot(s.vx, s.vy) > 70) { s.vx = (s.vx - 2 * v * nx) * .68; s.vy = (s.vy - 2 * v * ny) * .68; let n = 0; while (cell(s.x, s.y) && n++ < 8) { s.x += nx * Q; s.y += ny * Q; } s.n2 = (s.n2 || 0) + 1; s.ping = 1; return cell(s.x, s.y) ? "land" : ""; } } return "land"; }
        return s.y > WL ? "sea" : "";
      };
      const mk = (p, a, f, k, g = P[p].gun) => { const [x, y] = muzzle(P[p], a), v = VM * GUN[g].v * f / 100; return {p, k, g, x, y, vx: Math.cos(a * RAD) * v, vy: -Math.sin(a * RAD) * v, t: 0}; };
      const fire = f => { const q = P[me], a = Math.round(q.a); f = Math.round(f); drag = charge = walk = null; st = "fly"; t = 0; q.last = {a, f, tr: [], g: q.gun}; if (item) q.left[item] = 0; shots = item === "three" ? [-6, 0, 6].map((d, i) => ({...mk(me, clamp(a + d, 0, 180), f, item), wait: i * .16})) : [{...mk(me, a, f, item), wait: 0}]; q.kick = 1; };
      const carve = (x, y, r, t) => { for (let b = Math.floor((y - r) / Q); b <= (y + r) / Q; b++) for (let a = Math.floor((x - r) / Q); a <= (x + r) / Q; a++) { if (a < 0 || a >= w.C || b < 0 || b >= w.R) continue; const X = (a + .5) * Q, Y = (b + .5) * Q, i = b * w.C + a; if (Math.hypot(X - x, Y - y) > r) continue; if (t) { if (!w.g[i] && !P.some(q => Math.abs(X - q.x) < 22 && Y > q.y - 40 && Y < q.y)) w.g[i] = 1; } else if (w.g[i] !== 2) w.g[i] = 0; } paint(w); };
      const heal = (q, n) => { const v = Math.min(n, HP - q.hp); q.hp += v; fx.pop(v ? `+${Math.ceil(v)}` : "가득!", clamp(q.x, 24, W - 24), q.y - 46, "#8fe388", 26); sfx.item(); hud(); };
      const boom = (x, y, r, d, col) => {
        const more = turn >= 16 ? 1.5 : 1; booms.push({x, y, r, t: 0, c: col}); sfx.boom(); if (r > 20) sfx.splash(); fx.shake(r / 4); fx.burst(x, y, col, Math.min(40, r)); fx.burst(x, y, INK, 7); carve(x, y, r);
        P.forEach((q, i) => { const s = Math.hypot(x - q.x, y - q.y + 13), n = Math.round(d * more * clamp(1 - Math.max(0, s - 16) / (r + 8), 0, 1)); if (n < 1) return; if (q.sh) { q.sh = 0; fx.pop("막았다!", clamp(q.x, 34, W - 34), q.y - 46, "#5bc4f0", 24); fx.burst(q.x, q.y - 14, "#5bc4f0", 18); sfx.puck(); return; } q.hp = Math.max(0, q.hp - n); q.hurt = .6; fx.pop(`-${n}`, clamp(q.x, 24, W - 24), q.y - 46, i === me ? "#c6d0e0" : "#ffd23f", n > 25 ? 30 : 22); }); hud();
        for (const o of objs) if (!o.gone && o.k !== "palm" && Math.hypot(x - o.x, y - o.y + 11) < r + 10) { o.gone = 1; if (o.k === "bomb") fuse.push({x: o.x, y: o.y - 8, t: .22}); else fx.burst(o.x, o.y - 10, o.k === "gift" ? "#ff9ec1" : "#ff5a4e", 12); } objs = objs.filter(o => !o.gone);
      };
      const ends = (s, how) => {
        if (s.k === "hop") { const q = P[s.p], x = clamp(Math.round(s.x), 24, W - 24), y = how === "land" ? rest(x, s.y) : F; if (how === "land" && y < WL - 6) { fx.burst(q.x, q.y - 14, "#ffd23f", 14); q.x = x; q.y = Math.min(y, s.y + 6); q.vy = 0; fx.burst(x, q.y - 14, "#ffd23f", 20); sfx.spring(); } else { say = "이동 실패"; sfx.bad(); } return; }
        if (how === "gift") { objs = objs.filter(o => o !== s.o); fx.burst(s.x, s.y, "#ff9ec1", 24); heal(P[s.p], 20); return; } if (how === "sea") { sfx.splash(); fx.burst(s.x, WL, "#fff", 16); return; } if (how === "out") return;
        if (s.k === "wall") { sfx.put(); fx.burst(s.x, s.y, "#a87a4a", 22); carve(s.x, s.y - 8, 30, 1); return; } const g = GUN[s.g], z = s.k === "big" ? [1.7, 1.45] : s.k === "three" ? [.72, .56] : s.k === "home" ? [.85, .8] : [1, 1]; boom(s.x, s.y, g.r * z[0], g.d * z[1], g.x); if (how === "bomb" && objs.includes(s.o)) { objs = objs.filter(o => o !== s.o); fuse.push({x: s.o.x, y: s.o.y - 8, t: .2}); }
      };

      /* 로봇: 여러 각도와 힘을 머릿속으로 쏘아 보고 가장 가까운 것을 고른 뒤 조금 빗나가게 한다 */
      const spend = k => { const q = P[me]; q.left[k] = 0; used1 = true; if (k === "shield") { q.sh = 1; sfx.lamp(1); hint("방패! 한 번 막아 줘요"); } else if (k === "apple") heal(q, 30); else { calm = true; sfx.swish(); hint("이번에는 바람이 없어요"); } };
      const think = () => {
        const q = P[1], has = k => q.left[k]; if (has("apple") && q.hp < 62) spend("apple"); else if (has("shield") && q.hp < 72) spend("shield"); else if (has("calm") && Math.abs(wind) > 3) spend("calm");
        const look = g => { q.gun = g; const L = []; for (const e of [16, 28, 40, 50, 60, 70]) { const a = dir(1) > 0 ? e : 180 - e; let b = null; for (let f = 22; f <= 100; f += 3) { const s = mk(1, a, f, null); let r; while (!(r = step(s)) && s.t < 6); const d = Math.hypot(s.x - P[0].x, s.y - P[0].y + 13) + (/out|sea/.test(r) ? 200 : 0) + (Math.hypot(s.x - q.x, s.y - q.y) < 46 ? 300 : 0); if (!b || d < b.d) b = {d, a, f, g}; } L.push(b); } return L.sort((x, y) => x.d - y.d); };
        let L = look(pick(["melon", "melon", "coco", "lemon"])); if (L[0].d > 40) { const o = look("pine"); if (o[0].d <= L[0].d + 10) L = o; } const b = L[L[1].d < 24 ? ri(0, 1) : 0], g = () => rnd(-1, 1) + rnd(-.6, .6); q.gun = b.g;
        if (!used1) { if (b.d > 60 && has("hop") && shotsN > 1 && Math.random() < .5) item = "hop"; else if (shotsN > 0 && Math.random() < .4) item = ["three", "big", "home"].find(has) || null; } plan = {a: clamp(b.a + g() * err * .3, 5, 175), f: clamp(b.f + g() * err, 15, 100), from: q.a}; err = Math.max(10, err * .92); shotsN++;
      };
      const choose = i => { const k = P[me].bag[i]; if (!human()) return; if (!P[me].left[k] || used1) { sfx.bad(); if (used1) hint("아이템은 한 차례에 하나예요"); return; } if (ITEM[k].now) { item = null; spend(k); return; } item = item === k ? null : k; sfx.item(); if (item) hint(`${ITEM[k].n}: ${ITEM[k].s}`); };
      const swap = () => { if (!human()) return; const q = P[me]; q.gun = GUNS[(GUNS.indexOf(q.gun) + 1) % GUNS.length]; sfx.flip(); hint(`${GUN[q.gun].n}: ${GUN[q.gun].s}`); };
      const go = (p, d, dt) => { const q = P[p]; if (fuel <= 0 || q.vy) return; const n = clamp(q.x + d * dt * 48, 24, W - 24), y = rest(n, q.y); if (cell(n + d * 9, q.y - 14) || y > WL - 4) return; fuel -= Math.abs(n - q.x); q.x = n; q.y = Math.min(q.y, Math.max(y, q.y - 9)); q.roll = (q.roll || 0) + d * dt * 6; const o = objs.find(o => o.k === "gift" && Math.hypot(o.x - q.x, o.y - q.y) < 22); if (o) { objs = objs.filter(v => v !== o); fx.burst(o.x, o.y - 10, "#ff9ec1", 24); heal(q, 20); } };

      /* 고르는 화면의 누르는 칸들: [x, y, 너비, 높이, 할 일, …] */
      const cards = () => { const [cx, cy, x0, y0, gw, gh] = A.port ? [2, 4, 12, 58, 171, (H - 70) / 4] : [4, 2, 12, 50, 146, 152]; return Array.from({length: 8}, (_, i) => [x0 + i % cx * gw, y0 + (i / cx | 0) * gh, gw - 8, gh - 8, () => { enter(i < 7 ? i : -1); st = "bag"; t = 0; see && (cur = 16); sfx.good(); }, i]); };
      const bagBox = p => A.port ? [8, 40 + p * ((H - 104) / 2), 344, (H - 104) / 2 - 8] : [8 + p * 296, 42, 288, 256];
      const slots = () => { const L = []; for (const p of [0, 1]) { const [x, y, bw, bh] = bagBox(p), n = A.port ? 4 : 2, iw = (bw - 12) / n, ih = (bh - 36) / (A.port ? 2 : 4); IT.forEach((k, i) => L.push([x + 6 + i % n * iw + 2, y + 32 + (i / n | 0) * ih, iw - 4, ih - 4, () => { if (bot && p) return; const b = P[p].bag; if (b.includes(k)) { sfx.tap(); return; } b.shift(); b.push(k); sfx.item(); }, k, p])); } L.push([W / 2 - 100, H - 56, 200, 48, () => { if (t > .25) play(); }]); return L; };
      const menu = () => st === "map" ? cards() : slots();
      const ring = c => { if (!see) return; const r = menu()[cur]; if (!r) return; c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(r[0], r[1], r[2], r[3]); c.lineWidth = 3; c.strokeStyle = "#fff"; c.strokeRect(r[0], r[1], r[2], r[3]); };
      const sky = (c, m, x, y, sw, sh) => { box(c, x, y, sw, sh, m.sky[0]); };
      const obj = (c, o) => { if (o.k === "palm") { spr(c, "palm", o.x, o.y - 25, 54); return; } if (o.k === "bomb") { box(c, o.x - 9, o.y - 21, 18, 21, "#ff5a4e", 2.5); box(c, o.x - 9, o.y - 14, 18, 3, INK); box(c, o.x - 3, o.y - 9, 6, 6, "#ffd23f"); return; } if (o.k === "gift") { if (o.fly) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x, o.y - 18); c.lineTo(o.x, o.y - 32); c.stroke(); disc(c, o.x, o.y - 42, 11, "#ff9ec1", 2.5); } box(c, o.x - 10, o.y - 18, 20, 18, "#ff9ec1", 2.5); box(c, o.x - 2, o.y - 17, 4, 16, "#fff"); box(c, o.x - 9, o.y - 11, 18, 4, "#fff"); return; } const k = (o.z || 0) * 5; box(c, o.x - 4, o.y - 12, 8, 12, PAPER, 2); c.fillStyle = "#ff5a4e"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(o.x, o.y - 11 + k, 16, 12 - k, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); disc(c, o.x - 6, o.y - 15 + k, 2.4, "#fff"); disc(c, o.x + 5, o.y - 17 + k, 2.4, "#fff"); };

      function cart(c, p) {
        const q = P[p], x = q.x + (q.hurt > 0 ? Math.sin(T * 50) * 3 : 0), y = q.y + (q.sink || 0), a = q.a, k = (q.kick || 0) * 5, l = cell(q.x - 9, q.y - 9) ? q.y : floor(q.x - 9, q.y - 9), r = cell(q.x + 9, q.y - 9) ? q.y : floor(q.x + 9, q.y - 9), sl = Math.abs(l - r) > 22 ? 0 : clamp(Math.atan2(r - l, 18), -.5, .5);
        c.save(); c.translate(x, y - 16); c.rotate(-a * RAD); box(c, -2 - k, -6, 29, 12, q.hp ? GUN[q.gun].c : "#5a5f6c", 2.5); box(c, 22 - k, -8, 6, 16, "#c6d0e0", 2.5); c.restore();
        c.save(); c.translate(x, y); c.rotate(sl); spr(c, face(A, p), 0, -22, 32, {flip: a > 90, rot: q.hp <= 0 ? 1.4 : 0}); box(c, -17, -14, 34, 9, TEAM[p], 2.5); for (const u of [-10, 10]) { disc(c, u, -4, 5.5, "#5f3620", 2); c.save(); c.translate(u, -4); c.rotate(q.roll || 0); box(c, -3, -.8, 6, 1.6, "#ffd23f"); c.restore(); } if (q.sh) { c.globalAlpha = .35 + Math.sin(T * 5) * .08; disc(c, 0, -16, 27, "#5bc4f0"); c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -16, 27, 0, 7); c.stroke(); } c.restore();
      }
      function drawMap(c) {
        box(c, 0, 0, W, H, "#26438a"); txt(c, "어디에서 겨룰까요?", W / 2, A.port ? 30 : 27, 24, "#fff", INK);
        for (const [x, y, cw, ch, , i] of cards()) { const o = worlds[i], ph = ch - 30; box(c, x, y, cw, ch, PAPER, 4); if (o) { const X = x + 4, Y = y + 4, w0 = cw - 8; box(c, X, Y, w0, ph, o.M.sky[0]); const z = w0 / W, dh = Math.min(F * z, 999), y0 = F * z - ph; c.save(); c.beginPath(); c.rect(X, Y, w0, ph); c.clip(); const top = Y - y0; box(c, X, top + WL * z, w0, ph, "#27b3c9"); c.drawImage(o.cv, X, top, w0, dh); for (const b of o.objs) if (b.k !== "palm") disc(c, X + b.x * z, top + (floorOf(o, b.x, b.y)) * z - 4, 3.5, b.k === "bomb" ? "#ff5a4e" : b.k === "gift" ? "#ff9ec1" : "#ffd23f", 1.5); o.x.forEach((v, p) => spr(c, p ? A.vs === "bot" ? "bot" : "octo" : "cap", X + v * z, top + floorOf(o, v, 0) * z - 7, 16)); c.restore(); box(c, x + 4, y + ph + 2, cw - 8, 3, INK); fitTxt(c, o.M.n, x + 8 + (cw - 62) / 2, y + ch - 13, cw - 66, 16); const lc = {쉬움: "#6fcf52", 보통: "#ffd23f", 어려움: "#ff8a80"}[o.M.lv]; box(c, x + cw - 50, y + ch - 24, 44, 19, lc, 2); fitTxt(c, o.M.lv, x + cw - 28, y + ch - 14, 40, 12); } else { box(c, x + 4, y + 4, cw - 8, ph, "#ffd23f"); txt(c, "?", x + cw / 2, y + 5 + ph / 2, 52, "#fff", INK); box(c, x + 4, y + ph + 2, cw - 8, 3, INK); txt(c, "아무 데나", x + cw / 2, y + ch - 13, 16); } } ring(c);
      }
      const floorOf = (o, x, y) => { let b = Math.max(0, Math.floor(y / Q)); const a = clamp(Math.floor(x / Q), 0, o.C - 1); while (b < o.R && !o.g[b * o.C + a]) b++; return b * Q; };
      function drawBag(c) {
        box(c, 0, 0, W, H, "#26438a"); txt(c, `${lastMap < 0 ? "어디일까요" : M.n}: 아이템을 세 개씩 골라요`, W / 2, 22, A.port ? 18 : 21, "#fff", INK);
        for (const p of [0, 1]) { const [x, y, bw, bh] = bagBox(p); box(c, x, y, bw, bh, TEAM[p], 4); spr(c, face(A, p), x + 22, y + 17, 24); txt(c, bot && p ? "로봇이 고른 것" : `${who(A, p)}의 가방`, x + bw / 2, y + 18, 17, "#fff", INK); }
        slots().forEach(([x, y, sw, sh, , k, p]) => { if (!k) { box(c, x, y, sw, sh, "#ff5a4e", 4); txt(c, "시작", x + sw / 2, y + sh / 2 + 1, 25, "#fff"); return; } const on = P[p].bag.includes(k); box(c, x, y, sw, sh, on ? "#ffd23f" : bot && p ? "#c9c3b0" : PAPER, on ? 4 : 2.5); if (A.port) { icon(c, k, x + sw / 2, y + sh / 2 - 17, .85); fitTxt(c, ITEM[k].n, x + sw / 2, y + sh / 2 + 9, sw - 8, 15); fitTxt(c, ITEM[k].s, x + sw / 2, y + sh / 2 + 26, sw - 8, 12, "#5f3620"); } else { icon(c, k, x + 22, y + sh / 2, .85); fitTxt(c, ITEM[k].n, x + 88, y + sh / 2 - 9, 92, 16); fitTxt(c, ITEM[k].s, x + 88, y + sh / 2 + 11, 92, 12, "#5f3620"); } }); ring(c);
      }
      enter(lastMap); hud();

      return {
        update(dt) {
          t += dt; T += dt; tipT -= dt; if (st === "map" || st === "bag") return; booms = booms.filter(b => (b.t += dt) < .4);
          for (const f of [...fuse]) if ((f.t -= dt) <= 0) { fuse = fuse.filter(x => x !== f); boom(f.x, f.y, 36, 32, "#ffd23f"); }
          for (const o of objs) { o.z = Math.max(0, (o.z || 0) - dt * 4); const y = floor(o.x, o.y - 4); if (o.y < y - 1) { if (o.fly) o.y = Math.min(y, o.y + dt * 46); else { o.vy += 700 * dt; o.y = Math.min(y, o.y + o.vy * dt); } } else { o.vy = 0; o.fly = 0; o.y = y; } if (o.y > WL + 4) o.gone = 1; } if (objs.some(o => o.gone)) objs = objs.filter(o => !o.gone);
          P.forEach(q => { q.hurt = Math.max(0, q.hurt - dt); q.kick = Math.max(0, (q.kick || 0) - dt * 5); q.show += (q.hp - q.show) * Math.min(1, dt * 6); if (!q.wet) { const g = rest(q.x, q.y); if (q.y < g - 1) { q.vy += 700 * dt; q.y = Math.min(g, q.y + q.vy * dt); } else { q.y = g; q.vy = 0; } } if (q.y > WL + 1 && !q.wet) { q.wet = true; q.hp = 0; sfx.splash(); fx.burst(q.x, WL, "#fff", 30); fx.pop("풍덩!", clamp(q.x, 34, W - 34), WL - 40, "#fff", 28); hud(); } if (q.wet) q.sink = Math.min(16, (q.sink || 0) + dt * 14); });
          if (done) return;
          if (st === "show") { if (t > (turn ? .9 : 1.3)) { st = "aim"; t = 0; if (bot && me === 1) think(); } return; }
          if (st === "aim") {
            const q = P[me]; if (plan) { const u = clamp(t / .9, 0, 1); q.a = plan.from + (plan.a - plan.from) * u; plan.now = plan.f * clamp((t - .5) / .8, 0, 1); if (t > 1.5) { q.a = plan.a; fire(plan.f); } return; }
            const d = walk ? walk.d : keys.has("ArrowLeft") ? -1 : keys.has("ArrowRight") ? 1 : 0; if (d && !drag && !charge) go(me, d, dt); const v = keys.has("ArrowUp") ? 1 : keys.has("ArrowDown") ? -1 : 0; if (v && !drag) q.a = clamp(q.a + v * dir(me) * dt * 42, 0, 180);
            if (charge) { charge.v += charge.s * dt * 62; if (charge.v >= 100) { charge.v = 100; charge.s = -1; } if (charge.v <= 0) { charge.v = 0; charge.s = 1; } }
            const b = Math.ceil(left); left -= dt; if (left < 5 && Math.ceil(left) !== b && left > 0) sfx.tick(); if (left <= 0) { const f = drag ? drag.f : charge ? charge.v : 0; if (f >= 8) fire(f); else { say = "시간 끝!"; sfx.bad(); st = "wait"; t = 0; drag = charge = walk = null; } } else if (q.hp <= 0) { st = "wait"; t = 0; drag = charge = walk = null; } return;
          }
          if (st === "fly") {
            for (const s of shots) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) sfx.pop(); if (s.wait > 0) continue; } else if (!s.go) sfx.pop(); s.go = 1; s.acc = (s.acc || 0) + dt; while (s.acc >= STEP && !s.end) { s.acc -= STEP; const r = step(s); if (s.ping) { if (s.ping.k) { s.ping.z = 1; sfx.spring(); } else sfx.puck(); s.ping = 0; } if (shots.length < 2 || s === shots[1]) { const tr = P[me].last.tr; s.n = (s.n || 0) + 1; if (s.n % 9 === 0) tr.push(s.x, s.y); } if (r) { s.end = 1; ends(s, r); } else if (s.t > 9) s.end = 1; } }
            shots = shots.filter(s => !s.end); if (!shots.length) { st = "wait"; t = 0; } return;
          }
          if (st === "wait" && t > 1 && !fuse.length) { const d = P.map(q => q.hp <= 0); if (d[0] || d[1]) { over = d[0] && d[1] ? me : d[0] ? 1 : 0; st = "end"; t = 0; sfx.goal(); fx.burst(P[over].x, P[over].y - 20, "#ffd23f", 34); } else if (turn >= LAST - 1 && turn % 2 && P[0].hp !== P[1].hp) { over = P[0].hp > P[1].hp ? 0 : 1; st = "end"; t = 0; sfx.goal(); } else begin(); return; }
          if (st === "end" && t > 1) { done = true; A.win(over, P[1 - over].wet ? "물에 풍덩!" : P[over].hp > 0 ? P[1 - over].hp > 0 ? `체력 ${Math.ceil(P[0].hp)} : ${Math.ceil(P[1].hp)}` : `남은 체력 ${Math.ceil(P[over].hp)}` : "마지막 한 방!"); }
        },
        draw(c) {
          c.imageSmoothingEnabled = false; if (st === "map") return drawMap(c); if (st === "bag") return drawBag(c);
          const night = M.dark; box(c, 0, 0, W, F, M.sky[0]); if (night) for (let i = 0; i < 26; i++) box(c, (i * 97) % W, (i * 53) % (F * .6), 3, 3, i % 3 ? "#fff" : "#ffd23f"); disc(c, W * .8, F * .3, 17, night ? "#fff1b8" : "#ffd23f"); if (!night) { cloud(c, (T * 4 + 40) % (W + 60) - 50, F * .28, 1); cloud(c, (T * 3 + W * .62) % (W + 60) - 50, F * .18, 1.3); if (M.cloud) for (let i = 0; i < 5; i++) cloud(c, (T * (2 + i) + i * 137) % (W + 90) - 70, F * (.5 + i * .09), 1.5); }
          if (!M.cloud) { c.fillStyle = M.sky[1]; for (let x = 0; x < W; x += 12) { const y = WL - 88 - Math.sin(x / W * 7 + 1) * 24 - Math.sin(x / W * 17) * 8; c.fillRect(x, y, 13, F - y); } }
          box(c, 0, WL, W, F - WL, "#27b3c9"); for (let x = 0; x < W; x += 24) box(c, x, WL + (Math.floor(x / 24 + T * 2) % 2 ? 2 : 0), 24, 3, "#9be7ea");
          for (const o of objs) if (o.k === "palm") obj(c, o); c.drawImage(w.cv, 0, 0, w.C * Q, w.R * Q); box(c, 0, WL + 7, W, F - WL - 7, "rgba(39,179,201,.45)"); for (const o of objs) if (o.k !== "palm") obj(c, o);
          const q = P[me], hu = st === "aim", f = drag ? drag.f : charge ? charge.v : plan ? plan.now || 0 : 0;
          if (hu && q.last && !plan) { c.globalAlpha = .6; const tr = q.last.tr; for (let i = 0; i < tr.length; i += 2) disc(c, tr[i], tr[i + 1], 2, night ? "#fff" : INK); c.globalAlpha = 1; }
          if (hu) { /* 각도기 */
            const s = q.a <= 90 ? 1 : -1, R = 50, y = q.y - 16; c.save(); c.translate(q.x, y); c.fillStyle = "rgba(255,248,231,.75)"; c.beginPath(); c.moveTo(0, 0); s > 0 ? c.arc(0, 0, R, -Math.PI / 2, 0) : c.arc(0, 0, R, Math.PI, Math.PI * 1.5); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); for (let d = 0; d <= 90; d += 10) { const u = Math.cos(d * RAD) * s, v = -Math.sin(d * RAD), l = d % 30 ? 6 : 10; c.lineWidth = d % 30 ? 1.5 : 2.5; c.beginPath(); c.moveTo(u * R, v * R); c.lineTo(u * (R - l), v * (R - l)); c.stroke(); } c.fillStyle = "rgba(255,210,63,.75)"; c.beginPath(); c.moveTo(0, 0); const e = elev(q.a) * RAD; s > 0 ? c.arc(0, 0, R - 12, -e, 0) : c.arc(0, 0, R - 12, Math.PI, Math.PI + e); c.fill(); c.restore();
            if (f) { const g = mk(me, Math.round(q.a), Math.round(f), null); for (let i = 0; i < 46; i++) { g.vy += G * STEP; g.vx += W_() * WK * GUN[g.g].w * STEP; g.x += g.vx * STEP; g.y += g.vy * STEP; if (i % 7 === 6) disc(c, g.x, g.y, 3.4 - i * .03, "#fff", 1.5); } }
          }
          cart(c, 0); cart(c, 1); if (hu || st === "show") { const y = q.y - 58 - Math.abs(Math.sin(T * 5)) * 7 - (hu ? 26 : 0); c.fillStyle = "#ffd23f"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.x - 9, y); c.lineTo(q.x + 9, y); c.lineTo(q.x, y + 11); c.closePath(); c.fill(); c.stroke(); }
          for (const s of shots) if (s.go) { fruit(c, s.k === "hop" || s.k === "wall" ? s.k : s.g, s.x, s.y, s.g === "lemon" ? Math.atan2(s.vy, s.vx) : s.t * 7, s.k === "big" ? 1.8 : s.k === "three" ? .8 : 1); if (s.y < 40) { const x = clamp(s.x, 14, W - 14); c.fillStyle = "#ff5a4e"; c.beginPath(); c.moveTo(x, 62); c.lineTo(x - 8, 74); c.lineTo(x + 8, 74); c.fill(); } }
          for (const b of booms) { const u = b.t / .4; c.globalAlpha = 1 - u; disc(c, b.x, b.y, b.r * (.6 + u * .6), b.c); disc(c, b.x, b.y, b.r * (.3 + u * .5), "#fff1b8"); c.globalAlpha = 1; }
          if (drag && drag.f >= 1) { c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(drag.x, drag.y); c.lineTo(drag.u, drag.v); c.stroke(); c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.stroke(); disc(c, drag.x, drag.y, 6, "#fff", 2.5); disc(c, drag.u, drag.v, 11, "#ff5a4e", 3); }

          /* 위쪽: 체력, 바람, 남은 시간 */
          const bw = A.port ? 118 : 190; P.forEach((o, p) => { const x = p ? W - 10 - bw : 10; box(c, x, 10, bw, 20, PAPER, 3); const n = (bw - 6) * o.show / HP; box(c, p ? x + bw - 3 - n : x + 3, 13, n, 14, o.hp > 30 ? TEAM[p] : Math.floor(T * 4) % 2 ? "#ffd23f" : TEAM[p]); txt(c, `${who(A, p)} ${Math.ceil(o.hp)}`, x + bw / 2, 21, 13, INK, "#fff"); });
          { const x = W / 2, v = W_(); box(c, x - 46, 8, 92, 40, PAPER, 3); txt(c, v ? `바람 ${Math.abs(v)}` : "바람 없음", x, v ? 21 : 29, 13); if (v) { const l = 8 + Math.abs(v) * 5, s = Math.sign(v); box(c, x - l, 33, l * 2, 5, "#2f7de1"); c.fillStyle = "#2f7de1"; c.beginPath(); c.moveTo(x + s * (l + 9), 35.5); c.lineTo(x + s * (l - 2), 28); c.lineTo(x + s * (l - 2), 43); c.fill(); } }
          if (hu && !plan) { disc(c, W / 2, 68, 15, left < 5 ? "#ff5a4e" : PAPER, 3); txt(c, String(Math.max(0, Math.ceil(left))), W / 2, 69, 16, left < 5 ? "#fff" : INK); }
          if (hu) { const pw = 156, y = A.port ? 108 : 58, X = A.port ? W / 2 - pw / 2 : me === (P[0].x < P[1].x ? 0 : 1) ? 10 : W - pw - 10; box(c, X, y - 18, pw, 46, PAPER, 3); txt(c, `${Math.round(elev(q.a))}°`, X + 36, y, 22); txt(c, `힘 ${Math.round(f)}`, X + 108, y, 20, "#c2323a"); if (q.last && !plan) txt(c, `지난번 ${Math.round(elev(q.last.a))}°, 힘 ${q.last.f}`, X + pw / 2, y + 19, 12, "#5f3620"); else box(c, X + 10, y + 14, (pw - 20) * f / 100, 8, "#ff5a4e"); }
          if (st === "show" || st === "wait" && /끝|실패/.test(say)) txt(c, say, W / 2, A.port ? F * .4 : 104, 34, st === "show" ? me ? "#ff8a80" : "#8fd0ff" : "#ffd23f", INK);
          if (hu && !plan && turn < 2 && !drag && !charge && tipT <= 0) txt(c, TOUCH ? "화면을 뒤로 당겼다 놓아요" : "마우스로 뒤로 당겼다 놓거나 스페이스!", W / 2, F - 18, A.port ? 17 : 19, "#fff", INK);
          if (tipT > 0 && (hu || st === "fly")) txt(c, tip, W / 2, F - 18, A.port ? 17 : 19, "#ffd23f", INK);

          /* 아래쪽: 이동, 포, 아이템 */
          box(c, 0, F, W, PH, "#26438a"); box(c, 0, F, W, 4, INK); const my = human();
          [0, 1].forEach(i => { const [x, y, cw, ch] = btn(i), on = my && fuel > 0; box(c, x, y, cw, ch, walk && walk.i === i ? "#ffd23f" : on ? PAPER : "#8b93ad", 3); const s = i ? 1 : -1, X = x + cw / 2; c.fillStyle = INK; c.beginPath(); c.moveTo(X + s * 9, y + 20); c.lineTo(X - s * 6, y + 10); c.lineTo(X - s * 6, y + 30); c.fill(); }); { const a = btn(0), b = btn(1), l = b[0] + b[2] - a[0] - 12; box(c, a[0] + 4, a[1] + 34, l + 4, 12, INK); box(c, a[0] + 6, a[1] + 36, l, 8, "#c9c3b0"); box(c, a[0] + 6, a[1] + 36, l * Math.max(0, fuel) / FUEL, 8, "#25c9ba"); }
          { const [x, y, cw, ch] = btn(2); box(c, x, y, cw, ch, my ? "#8fe3da" : "#8b93ad", 3); if (A.port) { fruit(c, q.gun, x + 20, y + 17, 0, .9); txt(c, "교환", x + 52, y + 16, 13, "#0f5f59"); fitTxt(c, GUN[q.gun].n, x + cw / 2, y + 37, cw - 8, 14); } else { fruit(c, q.gun, x + 22, y + 26, 0, 1.2); fitTxt(c, GUN[q.gun].n, x + 82, y + 17, 86, 17); txt(c, TOUCH ? "눌러서 교환" : "교환 (C)", x + 82, y + 36, 12, "#0f5f59"); } }
          q.bag.forEach((k, i) => { const [x, y, cw, ch] = btn(i + 3), ok = q.left[k] && !(bot && me === 1), on = item === k && st !== "show"; box(c, x, y, cw, ch, on ? "#ffd23f" : ok && !used1 ? PAPER : "#8b93ad", on ? 4 : 3); c.globalAlpha = ok ? 1 : .35; if (A.port) { icon(c, k, x + cw / 2, y + 17, .75); fitTxt(c, ITEM[k].n, x + cw / 2, y + 37, cw - 6, 13); } else { icon(c, k, x + 20, y + 25, .85); fitTxt(c, ITEM[k].n, x + 66, y + 26, 62, 16); if (!TOUCH) txt(c, String(i + 1), x + cw - 8, y + 10, 11); } c.globalAlpha = 1; });
        },
        down(x, y, id) {
          see = false; if (st === "map" || st === "bag") { const r = menu().find(r => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]); if (r) r[4](); return; }
          if (!human()) return; if (y > F) { const i = [0, 1, 2, 3, 4, 5].find(i => { const r = btn(i); return x >= r[0] - 2 && x < r[0] + r[2] + 2; }); if (i > 2) choose(i - 3); else if (i === 2) swap(); else if (i != null && !drag) walk = {id, i, d: i ? 1 : -1}; return; } if (!drag && !charge) drag = {id, x, y, u: x, v: y, f: 0};
        },
        move(x, y, id) { if (!drag || drag.id !== id) return; drag.u = x; drag.v = y; const dx = drag.x - x, dy = y - drag.y, l = Math.hypot(dx, dy); drag.f = clamp(Math.round((l - 6) / (A.port ? 1.25 : 1.35)), 0, 100); if (l < 10) return; let a = Math.atan2(dy, dx) / RAD; if (a < 0) a = dx > 0 ? 0 : 180; P[me].a = Math.round(a); },
        up(id) { if (walk && walk.id === id) walk = null; if (drag && drag.id === id) { const f = drag.f; drag = null; if (st === "aim" && f >= 8) fire(f); } },
        key(k) {
          if (st === "map" || st === "bag") { const L = menu(), a = /^Arrow(Left|Right|Up|Down)$/.exec(k); if (a) { if (!see || !L[cur]) { see = true; if (!L[cur]) cur = 0; return; } const X = L[cur][0] + L[cur][2] / 2, Y = L[cur][1] + L[cur][3] / 2, D = {Left: [-1, 0], Right: [1, 0], Up: [0, -1], Down: [0, 1]}[a[1]]; let b = -1, z = 1e9; L.forEach((r, j) => { const u = r[0] + r[2] / 2 - X, v = r[1] + r[3] / 2 - Y, p = u * D[0] + v * D[1], o = Math.abs(u * D[1]) + Math.abs(v * D[0]); if (j !== cur && p > 3 && p + o * 2.5 < z) { z = p + o * 2.5; b = j; } }); if (b >= 0) { cur = b; sfx.tap(); } } else if (/Space|Enter/.test(k)) { if (see && L[cur]) L[cur][4](); else { see = true; if (st === "bag") cur = 16; } } return; }
          keys.add(k); if (!human()) return; if (/^Arrow(Up|Down)$/.test(k)) P[me].a = clamp(Math.round(P[me].a) + (k === "ArrowUp" ? 1 : -1) * dir(me), 0, 180); if (k === "Space" && !charge && !drag) charge = {v: 0, s: 1}; if (k === "KeyC") swap(); const m = /^(?:Digit|Numpad)([123])$/.exec(k); if (m) choose(m[1] - 1);
        },
        keyup(k) { keys.delete(k); if (k === "Space" && charge) { const v = charge.v; charge = null; if (A.on() && st === "aim" && v >= 4) fire(v); } },
        resume() { keys.clear(); drag = charge = walk = null; }, peek: () => ({st, me, turn, P, wind, item, left, plan, objs, map: M.n, goto(i, b) { enter(i); if (b) P.forEach((q, p) => { if (!(bot && p)) q.bag = b[p]; }); st = "bag"; play(); }})
      };
    }});
}
