"use strict";
/* ───── 카트 경주 ─────
   길은 짧은 토막(SEG)이 이어진 고리다. z 토막 번호, x 길 가운데 0, 길 끝 ±1 */
const kart = (c, x, y, s, col, who, lean = 0) => {
  c.save(); c.translate(x, y); c.fillStyle = "rgba(42,27,46,.3)"; c.fillRect(-s * .56, -s * .06, s * 1.12, s * .13); c.rotate(lean); const k = s / 40;
  for (const q of [-22, 13]) box(c, q * k, -13 * k, 9 * k, 14 * k, INK); box(c, -11 * k, -27 * k, 22 * k, 6 * k, INK); spr(c, who, 0, -27 * k, 32 * k); box(c, -17 * k, -18 * k, 34 * k, 15 * k, col, 2.2 * k); box(c, -14 * k, -15 * k, 28 * k, 3 * k, "rgba(255,255,255,.45)"); box(c, -19 * k, -24 * k, 38 * k, 5 * k, col, 2 * k); for (const q of [-12, 7]) box(c, q * k, -9 * k, 5 * k, 4 * k, "#ffd23f"); c.restore();
};
game({id: "kart", kind: 5, name: "바닷길 카트", how: "세 바퀴를 달려요. 커브에서 계속 꺾으면 게이지가 차고, 다 차면 부스터를 쓸 수 있어요. 돌과 게는 피해요.", keys: "← → 와 스페이스", low: true, fmt: v => v.toFixed(1) + "초", music: "race",
  size: (w, h) => h > w ? [360, 580] : [600, 360],
  icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); sea(c, 96, 40, 18, 0, 4); box(c, 0, 26, 96, 30, "#f2d793"); c.fillStyle = "#6b6480"; c.beginPath(); c.moveTo(44, 26); c.lineTo(52, 26); c.lineTo(92, 56); c.lineTo(4, 56); c.fill(); c.fillStyle = "#fff"; c.fillRect(47, 30, 2, 5); spr(c, "palm", 14, 22, 28); kart(c, 62, 37, 13, "#9a72e0", "crabB"); kart(c, 38, 53, 24, "#2f8fe0", "capB", -.06); },
  start(A) {
    const LAPS = 3, SEG = [], F = .9 * Math.min(A.W, A.H), HOR = A.H * (A.port ? .36 : .42), CAM = 1.45, NEAR = A.port ? 3.5 : 3.1, RW = 1.62, MAX = 32;
    const add = (n, c, h) => { const y0 = SEG.length ? SEG.at(-1).y : 0; for (let i = 0; i < n; i++) { const u = i / n, e = Math.min(1, Math.min(u, 1 - u) * 4); SEG.push({c: c * e, y: y0 + h * (1 - Math.cos(u * Math.PI)) / 2, o: [], s: []}); } };
    add(56, 0, 0); add(64, .034, 0); add(34, 0, 3.4); add(60, -.04, -3.4); add(30, 0, 0); add(46, .046, 2.4); add(46, -.046, 0); add(40, 0, -2.4); add(76, .036, 0); add(44, -.03, 3); add(46, 0, -3); add(38, .05, 0); add(40, 0, 0);
    const N = SEG.length, at = z => SEG[((Math.floor(z) % N) + N) % N];
    for (let i = 0; i < N; i += 6) { const s = Math.random() < .5 ? -1 : 1; SEG[i].s.push({n: Math.random() < .78 ? "palm" : "rock", x: s * rnd(1.45, 2.6), k: 1.5}); if (Math.abs(SEG[i].c) > .02 && i % 12 === 0) SEG[i].s.push({n: "arrow", x: -Math.sign(SEG[i].c) * 1.22, k: .8, d: Math.sign(SEG[i].c)}); }
    for (let i = 40; i < N - 12; i += 27) { const r = Math.random(), x = pick([-.6, 0, .6]); if (r < .45) for (let j = 0; j < 4; j++) SEG[i + j * 2].o.push({n: "coin", x, k: .34}); else if (r < .72) SEG[i].o.push({n: "gem", x, k: .5}); else SEG[i].o.push({n: pick(["rock", "crab"]), x, k: .55, w: 1}); }
    const foes = [["octoB", "#ff5a4e", 33.4], ["crabB", "#9a72e0", 31.8], ["botB", "#6fcf52", 30.2]].map(([n, col, v], i) => ({n, col, v, z: 5 + i * 3, x: [-.5, .5, -.1][i], tx: 0, t: rnd(1, 3), now: 0}));
    let z = 0, x = .3, v = 0, t = 0, cd = 3.2, beep = 4, gauge = 0, boost = 0, nitro = 1, spin = 0, lean = 0, bg = 0, done = false, L = false, R = false, skid = 0, flash = ""; let fl = 0, lap = 1;
    const say = s => { flash = s; fl = 1.2; }, B = A.port ? A.H - 62 : A.H - 50, pd = pads([{k: "L", x: 50, y: B, r: 36, t: "←"}, {k: "R", x: 136, y: B, r: 36, t: "→"}, {k: "N", x: A.W - 56, y: B, r: 42, t: "부스터"}]);
    const nos = () => { if (cd > 0 || done || spin > 0 || nitro < 1) return; nitro--; boost = 1.7; sfx.turbo(); say("부스터!"); }, rank = () => 1 + foes.filter(f => f.z > z).length;
    const P = (dz, px, py, cy) => { const p = F / dz; return [A.W / 2 + px * p, HOR + (CAM + cy - py) * p, p]; };
    const show = () => A.hud(`${rank()}위 ${Math.min(LAPS, lap)}/${LAPS}`, t.toFixed(1) + "초"); show();
    return {
      update(dt) {
        if (cd > 0) { cd -= dt; if (Math.ceil(cd) < beep) { beep = Math.ceil(cd); beep ? sfx.tick() : sfx.go(); } if (cd > 0) return; } fl -= dt; if (!done) t += dt; const s = at(z + NEAR), l = L || pd.on("L"), r = R || pd.on("R"), dir = done ? 0 : (r ? 1 : 0) - (l ? 1 : 0), k = v / MAX;
        spin = Math.max(0, spin - dt); boost = Math.max(0, boost - dt); const off = Math.abs(x) > 1.02, top = spin > 0 ? 9 : boost > 0 ? 47 : off ? 15 : MAX; v += (top > v ? (boost > 0 ? 60 : 17) : -46) * dt; if (Math.abs(top - v) < .6) v = top; if (done) v = Math.min(v, 26);
        if (spin <= 0) x += dir * 2.05 * Math.min(1, k * 1.4) * dt; if (!done) x -= s.c * 26 * k * k * dt; else x += (0 - x) * dt; x = clamp(x, -1.9, 1.9);
        /* 커브 쪽으로 꺾고 있으면 미끄러지며 게이지가 찬다 */
        const drift = dir && Math.abs(s.c) > .012 && Math.sign(s.c) === dir && v > 20 && !off; if (drift) { gauge += dt * .62; if ((skid -= dt) < 0) { skid = .11; sfx.skid(); const y = HOR + CAM * F / NEAR; fx.burst(A.W / 2 + x * RW * F / NEAR - dir * 20, y, "#fff", 2); } } if (gauge >= 1) { gauge = 0; if (nitro < 3) { nitro++; sfx.coin(); say("부스터 충전!"); } }
        lean += ((drift ? dir * .2 : dir * .07) - lean) * Math.min(1, dt * 9); const z0 = z; z += v * dt; bg += s.c * v * dt * 9; if (off && v > 12 && !RM) fx.s = Math.max(fx.s, 2.5);
        if (!done) for (let i = Math.floor(z0 + NEAR) + 1; i <= Math.floor(z + NEAR); i++) at(i).o.forEach(o => { if (o.off > t || Math.abs(o.x - x) > (o.w ? .3 : .34)) return; o.off = t + 9; const X = A.W / 2 + x * RW * F / NEAR, Y = HOR + CAM * F / NEAR - 20; if (o.n === "coin") { gauge = Math.min(.99, gauge + .14); sfx.coin(); fx.burst(X, Y, "#ffd23f", 5); } else if (o.n === "gem") { if (nitro < 3) nitro++; sfx.gem(); say("부스터 +1"); fx.burst(X, Y, "#25c9ba", 12); } else if (boost > 0) { sfx.pop(); fx.burst(X, Y, "#fff", 10); } else { spin = .85; v *= .45; sfx.boom(); fx.shake(9); fx.burst(X, Y, "#ff8a80", 12); } });
        foes.forEach(f => { const gap = f.z - z; f.now += (f.v + clamp(-gap * .09, -3.4, 2.4) - f.now) * dt * 1.6; if ((f.t -= dt) < 0) { f.t = rnd(1.2, 3); f.tx = rnd(-.75, .75); } f.x += (f.tx - f.x) * dt * 1.1; f.z += f.now * dt; if (!done && Math.abs(f.z - z) < .85 && Math.abs(f.x - x) < .4) { const d = x < f.x ? -1 : 1; x += d * .16; f.x -= d * .16; f.tx = f.x; if (f.z > z) { v = Math.min(v, f.now * .82); f.z += .3; } else f.now *= .8; sfx.puck(); fx.shake(4); } });
        const n = Math.floor(z / N) + 1; if (!done && n > lap) { lap = n; if (lap > LAPS) { done = true; const p = rank(); say(p + "위!"); sfx.goal(); A.end(Math.round(t * 10) / 10, `${p}위로 들어왔어요.`); } else { sfx.item(); say(lap === LAPS ? "마지막 바퀴!" : lap + "바퀴째!"); if (lap === LAPS) BGM.rate = 1.12; } } show();
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#8fe3ee"); disc(c, A.W * .74, HOR * .4, 26, "#ffe27a"); const m = (q, w) => ((q % w) + w) % w; for (let i = 0; i < 5; i++) cloud(c, m(i * 190 - bg * .5, A.W + 220) - 110, HOR * (.12 + (i * 37 % 40) / 100), 1.2 + i % 3 * .4);
        sea(c, A.W, HOR + 30, HOR - 34, t, 8); c.fillStyle = "#58b98a"; for (let i = 0; i < 4; i++) { const q = m(i * 260 - bg, A.W + 420) - 160; c.beginPath(); c.moveTo(q - 90, HOR); c.lineTo(q - 40, HOR - 34); c.lineTo(q - 6, HOR - 18); c.lineTo(q + 34, HOR - 46); c.lineTo(q + 96, HOR); c.fill(); }
        box(c, 0, HOR, A.W, A.H - HOR, "#f2d793"); const i0 = Math.floor(z), fr = z - i0, pl = at(z + NEAR), pf = (z + NEAR) % 1, cy = pl.y + (at(z + NEAR + 1).y - pl.y) * pf, camX = x * RW * .82, far = 74, pts = []; let cx = 0, dx = 0;
        for (let i = 0; i <= far; i++) { const g = at(i0 + i), dz = Math.max(.55, i - fr); pts.push([...P(dz, cx - camX, g.y, cy), g]); if (i >= NEAR - 2) { dx += g.c; cx += dx; } }
        for (let i = far - 1; i >= 0; i--) {
          const [x1, y1, p1, g] = pts[i], [x2, y2, p2] = pts[i + 1], n = ((i0 + i) % N + N) % N, alt = n >> 2 & 1, q = (a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x1 + a * RW * p1, y1 + 1); c.lineTo(x1 + b * RW * p1, y1 + 1); c.lineTo(x2 + b * RW * p2, y2 - .8); c.lineTo(x2 + a * RW * p2, y2 - .8); c.fill(); };
          if (y1 > y2 - 1) { c.fillStyle = alt ? "#f2d793" : "#e9c97e"; c.fillRect(0, y2 - .5, A.W, y1 - y2 + 1.5); q(-1.12, 1.12, alt ? "#fff8e7" : "#ff5a4e"); q(-1, 1, alt ? "#6b6480" : "#756d8b"); if (n < 3) for (let j = 0; j < 8; j++) q(-1 + j / 4, -.75 + j / 4, (j + n) % 2 ? "#fff" : INK); else if (alt) { q(-.35, -.31, "#fff"); q(.31, .35, "#fff"); } }
          const put = o => { const s = o.k * p1, X = x1 + o.x * RW * p1; if (X < -s || X > A.W + s || s < 2) return; if (o.n === "arrow") { box(c, X - s * .5, y1 - s, s, s * .62, "#ffd23f", Math.max(1, s * .06)); c.fillStyle = INK; c.beginPath(); c.moveTo(X + o.d * s * .3, y1 - s * .69); c.lineTo(X - o.d * s * .2, y1 - s * .9); c.lineTo(X - o.d * s * .2, y1 - s * .48); c.fill(); box(c, X - s * .05, y1 - s * .38, s * .1, s * .38, INK); } else spr(c, o.n, X, y1 - s * (o.n === "coin" || o.n === "gem" ? .62 : .46), s); };
          if (i > 0) { g.s.forEach(put); g.o.forEach(o => { if (!(o.off > t)) put(o); }); if (n === 0) { const w = RW * p1, h = 1.7 * p1; for (const a of [-1.15, 1.15]) box(c, x1 + a * w - p1 * .06, y1 - h, p1 * .12, h, "#5f3620"); box(c, x1 - 1.2 * w, y1 - h, 2.4 * w, p1 * .5, CORAL, 2); if (p1 > 18) txt(c, "땅콩 그랑프리", x1, y1 - h + p1 * .27, p1 * .3, "#fff"); } }
          foes.forEach(f => { const d = f.z - z + NEAR; if (Math.floor(d + fr) === i && d > 1.2) { const u = d + fr - i, X = x1 + (x2 - x1) * u, Y = y1 + (y2 - y1) * u, p = p1 + (p2 - p1) * u; kart(c, X + f.x * RW * p, Y, .62 * p, f.col, f.n, Math.sin(t * 9 + f.v) * .02); } });
          if (i === Math.floor(NEAR + fr) || i === Math.floor(NEAR) && i === 0) { const p = F / NEAR, X = A.W / 2 + (x * RW - camX) * p, Y = HOR + CAM * p; if (boost > 0) for (const a of [-.17, .17]) { c.fillStyle = Math.random() < .5 ? "#ffd23f" : "#ff9a3c"; c.fillRect(X + a * p - 5, Y - 8, 10, 14 + Math.random() * 16); } kart(c, X, Y + (v > 4 ? Math.sin(t * 40) * .8 : 0), .62 * p, "#2f8fe0", "capB", spin > 0 ? Math.sin(spin * 22) * .5 : lean); }
        }
        if (boost > 0 && !RM) { c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), r = rnd(.42, .5) * A.W; c.beginPath(); c.moveTo(A.W / 2 + Math.cos(a) * r, A.H / 2 + Math.sin(a) * r); c.lineTo(A.W / 2 + Math.cos(a) * r * 1.35, A.H / 2 + Math.sin(a) * r * 1.35); c.stroke(); } }
        const w = 120, gx = A.W - w - 12; box(c, gx, 12, w, 18, "rgba(42,27,46,.35)", 3); box(c, gx + 3, 15, (w - 6) * gauge, 12, "#ffd23f"); for (let i = 0; i < 3; i++) disc(c, gx + 12 + i * 26, 46, 9, i < nitro ? "#25c9ba" : "rgba(42,27,46,.35)", 3);
        for (const f of [...foes, {z, col: "#2f8fe0"}]) disc(c, 18 + clamp(f.z / (N * LAPS), 0, 1) * (A.W - w - 60), 21, f.n ? 5 : 7, f.col, 2); if (cd > 0) txt(c, String(Math.ceil(cd)), A.W / 2, A.H * .3, 84, "#ffd23f", INK); else if (fl > 0) txt(c, flash, A.W / 2, A.H * .27, 32, "#fff", INK); pd.draw(c);
      },
      down(px, py, id) { if (pd.down(px, py, id) === "N") nos(); }, move: (px, py, id) => pd.move(px, py, id), up: id => pd.up(id),
      key(k) { if (k === "ArrowLeft" || k === "KeyA") L = true; if (k === "ArrowRight" || k === "KeyD") R = true; if (k === "Space" || k === "ArrowUp") nos(); }, keyup(k) { if (k === "ArrowLeft" || k === "KeyA") L = false; if (k === "ArrowRight" || k === "KeyD") R = false; }, resume() { pd.clear(); }
    };
  }});
