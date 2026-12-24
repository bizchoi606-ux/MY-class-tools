"use strict";
/* ───── 둘이서 대결 2 ───── (자리 나누기 도구는 duel.js) */
const halves = (A, c) => { box(c, 0, 0, A.W, A.H, TEAM[0]); A.port ? box(c, 0, 0, A.W, A.H / 2, TEAM[1]) : box(c, A.W / 2, 0, A.W / 2, A.H, TEAM[1]); };
/* 화면 위치를 p의 자리에서 본 위치로. seat()의 반대 */
function toSeat(A, p, x, y) { const dx = x - (A.port ? A.W / 2 : p ? A.W * .75 : A.W / 4), dy = y - (A.port ? p ? A.H / 4 : A.H * .75 : A.H / 2), k = A.port && p && A.vs !== "bot" ? -1 : 1; return [dx * k, dy * k]; }
const side = (A, x, y) => A.vs === "bot" ? 0 : half(A, x, y);
const oneKey = (A, f) => k => { if (k === "KeyA" || A.vs === "bot" && k === "Space") f(0); if (k === "KeyL" && A.vs !== "bot") f(1); };
const vsHud = (A, s) => A.hud(`땅콩 ${s[0]} : ${s[1]} ${who(A, 1)}`);

game({id: "statue", kind: 6, duo: true, name: "무궁화 꽃이", how: "게가 노래할 때 두드려서 앞으로 가고, 돌아보면 바로 멈춰요. 들키면 뒤로 밀려나요. 두 판을 먼저 이기면 승리!", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); disc(c, 48, 28, 17, "#6fcf52", 2.5); spr(c, "crab", 48, 28, 25); spr(c, "cap", 15, 30, 24); spr(c, "octo", 81, 30, 24); },
  start(A) {
    const SONG_ = "무궁화 꽃이 피었습니다"; let pos, st, t, dur, T = 0, win = [0, 0], hit = [0, 0], bump = [0, 0], ai = .4, done = false, last = 0;
    const sing = () => { st = "go"; t = 0; dur = rnd(1.1, 2.9); }, mk = () => { pos = [0, 0]; st = "ready"; t = 0; hit = [0, 0]; }; mk(); vsHud(A, win);
    const tap = p => {
      if (done || st === "ready" || st === "end" || hit[p] > 0) return;
      if (st === "look") { if (t < .22) return; pos[p] = Math.max(0, pos[p] - .28); hit[p] = 1; sfx.bad(); fx.shake(6); return; }
      pos[p] += .036; bump[p] = 1; sfx.pull(p); if (pos[p] >= 1) { pos[p] = 1; last = p; win[p]++; vsHud(A, win); st = "end"; t = 0; sfx.goal(); fx.burst(A.W / 2, A.H / 2, "#ffd23f", 26); if (win[p] >= 2) { done = true; A.win(p, `${win[0]} : ${win[1]}`); } }
    };
    return {
      update(dt) {
        t += dt; T += dt; hit = hit.map(h => Math.max(0, h - dt)); bump = bump.map(b => Math.max(0, b - dt * 9)); if (done) return;
        if (st === "ready" && t > 1.4) { sing(); sfx.go(); } else if (st === "go" && t > dur) { st = "look"; t = 0; dur = rnd(1, 1.7); tone(988, .16, "square", .06); } else if (st === "look" && t > dur) sing(); else if (st === "end" && t > 1.5) mk();
        if (A.vs === "bot") { ai -= dt; if (ai < 0) { if (st === "go") { tap(1); ai = rnd(.15, .24); } else { if (st === "look" && t < .5 && Math.random() < .02) tap(1); ai = .08; } } }
      },
      draw(c) {
        halves(A, c); const X = A.W / 2, Y = A.H / 2, look = st === "look"; if (look) { c.fillStyle = "rgba(42,27,46,.35)"; c.fillRect(0, 0, A.W, A.H); }
        [0, 1].forEach(p => { const s = p ? -1 : 1, L = A.port ? A.H : A.W, a = 46, b = L / 2 - 92, u = a + (b - a) * pos[p] + bump[p] * 4, x = A.port ? X : p ? A.W - u : u, y = A.port ? p ? u : A.H - u : Y; for (let i = 0; i < 6; i++) { const v = a + (b - a) * (i + .5) / 6; box(c, (A.port ? X : p ? A.W - v : v) - 4, (A.port ? p ? v : A.H - v : Y) + (A.port ? -4 : 38), 8, 8, "rgba(255,255,255,.35)"); } spr(c, face(A, p), x, y, 62, {rot: (A.port && p && A.vs !== "bot" ? Math.PI : 0) + (hit[p] > 0 ? Math.sin(T * 40) * .3 : bump[p] * .15 * s)}); });
        disc(c, X, Y, 54, look ? "#ff5a4e" : "#6fcf52", 5); spr(c, "crab", X, Y - (look ? 4 : 0), look ? 82 : 66, {rot: look ? 0 : Math.sin(T * 6) * .12}); if (look) for (const k of [-9, 9]) { disc(c, X + k, Y - 22, 7, "#fff", 2); disc(c, X + k, Y - 21, 3, INK); }
        const n = Math.ceil(clamp(t / (dur * .92), 0, 1) * SONG_.length); [0, 1].forEach(p => seat(A, c, p, (w, h) => { pips(c, win[p], 2, A.port ? w / 2 - 40 : 0, h / 2 - 34); const s = st === "ready" ? "준비…" : st === "end" ? last === p ? "도착!" : "아깝다" : hit[p] > 0 ? "들켰다!" : look ? "멈춰!" : SONG_.slice(0, n), y = A.port ? 60 : -h / 2 + 54; txt(c, s, 0, y - (A.port ? 130 : 0), st === "go" && !hit[p] ? 24 : 36, "#fff", INK); }));
      },
      down(x, y) { tap(side(A, x, y)); }, key: oneKey(A, tap)
    };
  }});

game({id: "pass", kind: 6, duo: true, name: "폭탄 돌리기", how: "폭탄이 오면 나타나는 동그라미 두 개를 눌러 상대에게 넘겨요. 터질 때 들고 있으면 상대가 1점! 3점이면 승리.", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); spr(c, "bomb", 48, 26, 38); spr(c, "cap", 14, 32, 22); spr(c, "octo", 82, 32, 22); },
  start(A) {
    let sc = [0, 0], who_ = ri(0, 1), left, fuse, st, t, T = 0, need, spot, ai = 1, beep = 0, slide = 1, done = false;
    const W = A.port ? A.W : A.W / 2, H = A.port ? A.H / 2 : A.H, put = () => { const o = spot; do spot = [rnd(-W / 2 + 48, W / 2 - 48), rnd(-H / 2 + 60, H / 2 - 74)]; while (o && Math.hypot(o[0] - spot[0], o[1] - spot[1]) < 80 || Math.hypot(...spot) < 78 || Math.hypot(spot[0], spot[1] + 54) < 80); };
    const give = p => { who_ = p; need = 2; slide = 0; put(); ai = rnd(.5, .85); }, mk = () => { st = "ready"; t = 0; fuse = left = rnd(7, 14); give(who_); slide = 1; }; mk(); vsHud(A, sc);
    const ok = () => { need--; const p = who_, k = A.port && p && A.vs !== "bot" ? -1 : 1, cx = A.port ? A.W / 2 : p ? A.W * .75 : A.W / 4, cy = A.port ? p ? A.H / 4 : A.H * .75 : A.H / 2; fx.burst(cx + spot[0] * k, cy + spot[1] * k, "#ffd23f", 8); if (need > 0) { sfx.tap(); put(); ai = rnd(.4, .75); } else { sfx.swish(); sfx.jump(); give(1 - p); } };
    return {
      update(dt) {
        t += dt; T += dt; slide = Math.min(1, slide + dt * 6); if (done) return; if (st === "ready") { if (t > 1.3) { st = "go"; t = 0; sfx.go(); } return; } if (st === "boom") { if (t > 1.8) mk(); return; }
        left -= dt; beep -= dt; if (beep < 0) { beep = .12 + .7 * clamp(left / fuse, 0, 1); sfx.tick(); }
        if (left <= 0) { st = "boom"; t = 0; const w = 1 - who_; sc[w]++; vsHud(A, sc); sfx.boom(); fx.shake(16); const p = who_; fx.burst(A.port ? A.W / 2 : p ? A.W * .75 : A.W / 4, A.port ? p ? A.H / 4 : A.H * .75 : A.H / 2, "#ffd23f", 44); if (sc[w] >= 3) { done = true; A.win(w, `${sc[0]} : ${sc[1]}`); } return; }
        if (A.vs === "bot" && who_ === 1 && (ai -= dt) < 0) ok();
      },
      draw(c) {
        halves(A, c); const hot = 1 - clamp(left / fuse, 0, 1), P = p => A.port ? [A.W / 2, p ? A.H / 4 : A.H * .75] : [p ? A.W * .75 : A.W / 4, A.H / 2], [ax, ay] = P(1 - who_), [bx, by] = P(who_);
        [0, 1].forEach(p => seat(A, c, p, (w, h) => { spr(c, face(A, p), 0, 0, 84, {rot: st === "boom" && p === who_ ? Math.sin(T * 30) * .2 : 0}); pips(c, sc[p], 3, 0, h / 2 - 34); const s = st === "ready" ? "준비…" : st === "boom" ? p === who_ ? "펑!" : "1점!" : ""; if (s) txt(c, s, 0, -h / 2 + 46, 38, "#fff", INK); if (st === "go" && p === who_ && !(p && A.vs === "bot")) { const r = 34 + Math.sin(T * 12) * 3; disc(c, spot[0], spot[1], r, "#ffd23f", 4); txt(c, String(need), spot[0], spot[1] + 2, 30); } }));
        if (st !== "boom") { const lift = p => A.port && p && A.vs !== "bot" ? 54 : -54, k = slide, x = ax + (bx - ax) * k, y = ay + lift(1 - who_) + (by + lift(who_) - ay - lift(1 - who_)) * k - Math.sin(k * 3.14) * 50; spr(c, "bomb", x + rnd(-hot, hot) * 5, y + rnd(-hot, hot) * 5, 62 + hot * 18 + Math.sin(T * (8 + hot * 26)) * 4); }
      },
      down(x, y) { if (done || st !== "go") return; const p = side(A, x, y); if (p !== who_) return; const [a, b] = toSeat(A, p, x, y); if (Math.hypot(a - spot[0], b - spot[1]) < 46) ok(); }, key: oneKey(A, p => { if (!done && st === "go" && p === who_) ok(); })
    };
  }});

game({id: "bump", kind: 6, duo: true, name: "얼음판 박치기", how: "화살표가 빙글빙글 돌아요. 원하는 쪽을 가리킬 때 누르면 돌진! 상대를 얼음판 밖으로 밀어내요. 3점이면 승리.", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 96, 56, "#1f93c4"); disc(c, 48, 28, 26, "#d9f7fa", 2.5); disc(c, 39, 31, 8, TEAM[0], 2); spr(c, "cap", 39, 31, 12); disc(c, 57, 25, 8, TEAM[1], 2); spr(c, "octo", 57, 25, 12); },
  start(A) {
    const X = A.W / 2, Y = A.H / 2, R0 = 164, r = 25; let b, st, t, T = 0, sc = [0, 0], R = R0, last = 0, ai = 0, done = false;
    const mk = () => { const d = 82; b = [0, 1].map(p => ({x: A.port ? 0 : p ? d : -d, y: A.port ? p ? -d : d : 0, vx: 0, vy: 0, a: rnd(0, 6.28), w: p ? 2.7 : -2.7, out: 0})); st = "ready"; t = 0; R = R0; }; mk(); vsHud(A, sc);
    const go = p => { if (done || st !== "go" || b[p].out) return; const o = b[p]; o.vx += Math.cos(o.a) * 300; o.vy += Math.sin(o.a) * 300; o.w *= -1; sfx.jump(); fx.burst(X + o.x - Math.cos(o.a) * r, Y + o.y - Math.sin(o.a) * r, "#fff", 6); };
    return {
      update(dt) {
        t += dt; T += dt; b.forEach(o => { o.a += o.w * dt; if (o.out) o.out += dt; }); if (st === "ready") { if (t > 1.3) { st = "go"; t = 0; sfx.go(); } return; } if (st === "end") { if (t > 1.5 && !done) mk(); return; }
        /* 오래 끌면 얼음이 녹아 좁아진다 */
        if (t > 9) R = Math.max(70, R0 - (t - 9) * 7); const f = Math.pow(.32, dt); for (let q = 0; q < 3; q++) { b.forEach(o => { o.x += o.vx * dt / 3; o.y += o.vy * dt / 3; }); const dx = b[1].x - b[0].x, dy = b[1].y - b[0].y, d = Math.hypot(dx, dy) || .01; if (d < r * 2) { const nx = dx / d, ny = dy / d, m = (r * 2 - d) / 2, rv = (b[1].vx - b[0].vx) * nx + (b[1].vy - b[0].vy) * ny; b[0].x -= nx * m; b[0].y -= ny * m; b[1].x += nx * m; b[1].y += ny * m; if (rv < 0) { b[0].vx += rv * nx * 1.05; b[0].vy += rv * ny * 1.05; b[1].vx -= rv * nx * 1.05; b[1].vy -= rv * ny * 1.05; if (rv < -50) { sfx.puck(); sfx.drop(); fx.shake(4); fx.burst(X + (b[0].x + b[1].x) / 2, Y + (b[0].y + b[1].y) / 2, "#fff", 10); } } } } b.forEach(o => { o.vx *= f; o.vy *= f; });
        const out = b.map(o => Math.hypot(o.x, o.y) > R + 6); if (out[0] || out[1]) { const p = out[0] && out[1] ? Math.hypot(b[0].x, b[0].y) > Math.hypot(b[1].x, b[1].y) ? 0 : 1 : out[0] ? 0 : 1; b[p].out = .01; last = 1 - p; sc[last]++; vsHud(A, sc); st = "end"; t = 0; sfx.splash(); sfx.goal(); if (sc[last] >= 3) { done = true; A.win(last, `${sc[0]} : ${sc[1]}`); } return; }
        if (A.vs === "bot" && (ai -= dt) < 0) { const o = b[1], e = b[0], aim = (x, y) => Math.abs(Math.atan2(Math.sin(Math.atan2(y, x) - o.a), Math.cos(Math.atan2(y, x) - o.a))), edge = Math.hypot(o.x, o.y) > R - 46; if (edge ? aim(-o.x, -o.y) < .5 : aim(e.x - o.x, e.y - o.y) < .3 && Math.random() < .5) { go(1); ai = rnd(.45, 1); } else ai = .05; }
      },
      draw(c) {
        sea(c, A.W, A.H, -20, T, 90); disc(c, X, Y + 8, R, "#1c4fa0"); disc(c, X, Y, R, "#d9f7fa", 4); c.strokeStyle = "#a9e3ec"; c.lineWidth = 4; for (const k of [.36, .72]) { c.beginPath(); c.arc(X, Y, R * k, 0, 7); c.stroke(); }
        b.forEach((o, p) => { const s = o.out ? Math.max(0, 1 - o.out * 1.6) : 1, x = X + o.x + o.vx * (o.out ? o.out * .4 : 0), y = Y + o.y + o.vy * (o.out ? o.out * .4 : 0); if (s <= 0) return; if (!o.out) { c.save(); c.translate(x, y); c.rotate(o.a); c.fillStyle = INK; c.beginPath(); c.moveTo(56, 0); c.lineTo(32, -15); c.lineTo(32, 15); c.fill(); c.fillStyle = TEAM[p]; c.beginPath(); c.moveTo(50, 0); c.lineTo(35, -9); c.lineTo(35, 9); c.fill(); c.restore(); } disc(c, x, y, r * s, TEAM[p], 3.5); disc(c, x, y, r * .76 * s, PAPER); spr(c, face(A, p), x, y, 36 * s, {rot: A.port && p && A.vs !== "bot" ? Math.PI : 0}); });
        [0, 1].forEach(p => seat(A, c, p, (w, h) => { pips(c, sc[p], 3, A.port ? 0 : (p ? 1 : -1) * (w / 2 - 44), h / 2 - 28); const s = st === "ready" ? "준비…" : st === "end" ? last === p ? "1점!" : "풍덩!" : ""; if (s) txt(c, s, A.port ? 0 : (p ? 1 : -1) * 70, A.port ? h / 2 - 66 : -h / 2 + 40, 34, "#fff", INK); }));
      },
      down(x, y) { go(side(A, x, y)); }, key: oneKey(A, go)
    };
  }});

game({id: "clock", kind: 6, duo: true, name: "마음속 시계", how: "시계가 곧 숨어요. 마음속으로 세다가 정해진 시간이 됐다고 생각할 때 눌러요. 더 가까운 쪽이 1점! 3점이면 승리.", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); disc(c, 48, 28, 21, PAPER, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(48, 15); c.lineTo(48, 28); c.lineTo(57, 33); c.stroke(); spr(c, "cap", 13, 30, 20); spr(c, "octo", 83, 30, 20); },
  start(A) {
    let sc = [0, 0], goal, got, st, t, T = 0, bot, last = -1, done = false, old = 0; const mk = () => { do goal = ri(4, 9); while (goal === old); old = goal; got = [null, null]; st = "ready"; t = 0; bot = goal + (Math.random() < .5 ? -1 : 1) * rnd(.15, 1.3); }; mk(); vsHud(A, sc);
    const tap = p => { if (done || st !== "go" || got[p] != null || t < 1) return; got[p] = t; sfx.stop(); };
    return {
      update(dt) {
        t += dt; T += dt; if (done) return; if (st === "ready") { if (t > 2.2) { st = "go"; t = 0; sfx.go(); } return; } if (st === "end") { if (t > 3.2) mk(); return; } if (t < 2.05 && Math.floor(t) !== Math.floor(t - dt)) sfx.tick(); if (A.vs === "bot" && t >= bot) tap(1);
        if (got.every(g => g != null) || t > goal + 4) { const e = got.map(g => g == null ? 99 : Math.abs(g - goal)); last = Math.abs(e[0] - e[1]) < .005 ? -1 : e[0] < e[1] ? 0 : 1; st = "end"; t = 0; if (last < 0) sfx.good(); else { sc[last]++; vsHud(A, sc); sfx.great(); if (sc[last] >= 3) { done = true; A.win(last, `${sc[0]} : ${sc[1]}`); } } }
      },
      draw(c) {
        halves(A, c); const X = A.W / 2, Y = A.H / 2, see = st === "go" && t < 2.1; disc(c, X, Y, 82, PAPER, 5); if (see) { c.fillStyle = "#ffe27a"; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 76, -1.57, -1.57 + t / 10 * 6.28); c.fill(); txt(c, t.toFixed(1), X, Y + 2, 44); } else if (st === "go") txt(c, "?", X, Y + 2, 72 + Math.sin(T * 5) * 4); else [0, 1].forEach(p => { if (A.port && A.vs !== "bot") { c.save(); c.translate(X, Y); if (p) c.rotate(Math.PI); txt(c, goal + "초", 0, 38, 36); c.restore(); } else if (!p) txt(c, goal + "초", X, Y + 2, 54); });
        [0, 1].forEach(p => seat(A, c, p, (w, h) => { const x = A.port ? 0 : (p ? 1 : -1) * 34, y = A.port ? h / 2 - 104 : -8, me = got[p]; if (!A.port) spr(c, face(A, p), x, y, 78); else spr(c, face(A, p), -w / 2 + 50, h / 2 - 54, 70); pips(c, sc[p], 3, x, h / 2 - 34); const s = st === "ready" ? `${goal}초에 눌러요` : st === "go" ? me != null ? "눌렀어요" : see ? "잘 세어요" : "언제일까…" : me == null ? "못 눌렀어요" : me.toFixed(2) + "초"; txt(c, s, x, A.port ? y : -h / 2 + 52, st === "end" ? 36 : 26, "#fff", INK); if (st === "end") txt(c, last < 0 ? "똑같아요!" : last === p ? "더 가까워요!" : "아깝다", x, A.port ? y + 38 : -h / 2 + 90, 22, last === p ? "#ffd23f" : "#fff", INK); }));
      },
      down(x, y) { tap(side(A, x, y)); }, key: oneKey(A, tap)
    };
  }});

game({id: "four", kind: 6, duo: true, name: "조개 사목", how: "번갈아 한 줄을 골라 말을 떨어뜨려요. 가로, 세로, 대각선으로 네 개를 먼저 이으면 승리!", keys: "1부터 7까지", size: DUO, music: "brain",
  icon(c) { box(c, 0, 0, 96, 56, "#1c4fa0"); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const v = [[2, 2, 2, 2, 2], [2, 0, 1, 1, 2], [0, 0, 0, 1, 1]][y][x]; disc(c, 16 + x * 16, 11 + y * 17, 7, v === 2 ? "#163e80" : TEAM[v], v === 2 ? 0 : 1.5); } },
  start(A) {
    const C = 7, L = 6, Z = A.port ? 49 : 50, X0 = (A.W - C * Z) / 2, Y0 = A.port ? (A.H - L * Z) / 2 : 50; let bd, turn = ri(0, 1), fall = null, line = null, T = 0, wait = 0, msg = 0, done = false; const reset = () => { bd = Array(C * L).fill(-1); line = null; }; reset(); const show = () => A.hud(`${who(A, turn)} 차례`); show();
    const low = (b, x) => { for (let y = L - 1; y >= 0; y--) if (b[y * C + x] < 0) return y; return -1; };
    const four = (b, x, y, p) => { for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [[x, y]]; for (const s of [1, -1]) for (let i = 1; i < 4; i++) { const u = x + dx * i * s, v = y + dy * i * s; if (u < 0 || v < 0 || u >= C || v >= L || b[v * C + u] !== p) break; l.push([u, v]); } if (l.length >= 4) return l; } return null; };
    const drop = x => { if (done || fall || wait > 0) return; const y = low(bd, x); if (y < 0) { sfx.bad(); return; } fall = {x, y, h: -1, v: 0, p: turn}; sfx.swish(); };
    /* 로봇: 이길 자리, 막을 자리, 상대에게 바로 이길 자리를 내주지 않는 곳, 가운데 차례로 본다 */
    const think = () => { const can = [...Array(C).keys()].filter(x => low(bd, x) >= 0), at = (b, x, p) => { const y = low(b, x), n = [...b]; n[y * C + x] = p; return [n, four(n, x, y, p)]; }; for (const p of [1, 0]) for (const x of can) if (at(bd, x, p)[1]) return p || Math.random() < .92 ? x : pick(can); const safe = can.filter(x => { const [n] = at(bd, x, 1); return low(n, x) < 0 || !at(n, x, 0)[1]; }), l = safe.length ? safe : can; return l.map(x => [x, -Math.abs(x - 3) + rnd(0, 2.4)]).sort((a, b) => b[1] - a[1])[0][0]; };
    return {
      update(dt) {
        T += dt; if (msg > 0) msg -= dt; if (wait > 0 && (wait -= dt) <= 0 && !done && !bd.includes(-1)) { reset(); msg = 0; } if (done) return;
        if (fall) { fall.v += 34 * dt; fall.h += fall.v * dt; if (fall.h >= fall.y) { const {x, y, p} = fall; bd[y * C + x] = p; fall = null; sfx.drop(); line = four(bd, x, y, p); if (line) { done = true; sfx.great(); line.forEach(([a, b]) => fx.burst(X0 + (a + .5) * Z, Y0 + (b + .5) * Z, "#ffd23f", 8)); A.win(p, "사목 완성!"); return; } turn = 1 - turn; show(); if (!bd.includes(-1)) { msg = wait = 1.8; return; } if (A.vs === "bot" && turn === 1) wait = rnd(.5, .9); } return; }
        if (A.vs === "bot" && turn === 1 && wait <= 0) { wait = 0; drop(think()); }
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, TEAM[turn]); const man = (x, y, p, s) => { disc(c, x, y, s, TEAM[p], 3); disc(c, x, y, s * .72, PAPER); spr(c, face(A, p), x, y, s * 1.25); };
        box(c, X0 - 6, Y0 - 6, C * Z + 12, L * Z + 12, "#1c4fa0", 4); for (let i = 0; i < C * L; i++) { const x = X0 + (i % C + .5) * Z, y = Y0 + ((i / C | 0) + .5) * Z; disc(c, x, y, Z * .42, "#163e80"); if (bd[i] >= 0) man(x, y, bd[i], Z * .42); } if (fall) man(X0 + (fall.x + .5) * Z, Y0 + (fall.h + .5) * Z, fall.p, Z * .42);
        if (line) line.forEach(([a, b]) => { c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.beginPath(); c.arc(X0 + (a + .5) * Z, Y0 + (b + .5) * Z, Z * .44, 0, 7); c.stroke(); }); const s = msg > 0 ? "비겼어요! 한 판 더" : done ? "" : `${who(A, turn)} 차례`; if (A.port) { [0, 1].forEach(p => { c.save(); c.translate(A.W / 2, p ? 72 : A.H - 72); if (p && A.vs !== "bot") c.rotate(Math.PI); txt(c, s, 0, 0, 30, "#fff", INK); c.restore(); }); } else { txt(c, s, A.W / 2, 23, 24, "#fff", INK); [0, 1].forEach(p => spr(c, face(A, p), p ? A.W - 60 : 60, A.H / 2 + (turn === p && !done ? Math.sin(T * 6) * 6 : 0), 78, {a: turn === p || done ? 1 : .45})); }
      },
      down(x) { if (A.vs === "bot" && turn === 1) return; const k = Math.floor((x - X0) / Z); if (k >= 0 && k < C) drop(k); }, key(k) { if (A.vs === "bot" && turn === 1) return; const m = /^(?:Digit|Numpad)([1-7])$/.exec(k); if (m) drop(m[1] - 1); }
    };
  }});

game({id: "sums", kind: 6, duo: true, name: "셈 대결", how: "같은 문제를 먼저 맞히면 1점! 틀리면 잠깐 멈춰요. 5점이면 승리.", keys: "땅콩 A S D · 문어 J K L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); box(c, 18, 6, 60, 22, PAPER, 2.5); txt(c, "6×7", 48, 18, 16); spr(c, "cap", 24, 42, 22); spr(c, "octo", 72, 42, 22); },
  start(A) {
    let sc = [0, 0], q, st, t, T = 0, lock, chose, last = 0, ai, last_ = "", done = false;
    const mk = () => { let s, v; do { const k = ri(0, 3), a = ri(3, 9), b = ri(3, 9), x = ri(12, 49), y = ri(11, 39); [s, v] = [[`${a} × ${b}`, a * b], [`${x} + ${y}`, x + y], [`${x + y} − ${y}`, x], [`${a * b} ÷ ${a}`, b]][k]; } while (s === last_); last_ = s; const o = new Set(); while (o.size < 2) { const x = v + pick([-10, -2, -1, 1, 2, 10]); if (x > 0) o.add(x); } q = {s, v, o: [0, 1].map(() => [v, ...o].sort(() => Math.random() - .5))}; lock = [0, 0]; chose = [-1, -1]; st = "ask"; t = 0; ai = rnd(1.7, 3.3); }; mk(); vsHud(A, sc);
    const G = A.port ? 104 : 88, B = A.port ? 92 : 80, y0 = A.port ? 6 : 14, hit = (p, i) => { if (done || st !== "ask" || lock[p] > 0) return; chose[p] = i; if (q.o[p][i] === q.v) { last = p; sc[p]++; vsHud(A, sc); st = "res"; t = 0; sfx.great(); if (sc[p] >= 5) { done = true; A.win(p, `${sc[0]} : ${sc[1]}`); } } else { lock[p] = 1.3; sfx.bad(); fx.shake(4); } };
    return {
      update(dt) { t += dt; T += dt; if (done) return; lock = lock.map((l, p) => { if (l > 0 && l - dt <= 0) chose[p] = -1; return Math.max(0, l - dt); }); if (st === "res") { if (t > 1.2) mk(); return; } if (A.vs === "bot" && (ai -= dt) < 0) { const r = q.o[1].indexOf(q.v); hit(1, Math.random() < .85 ? r : (r + 1) % 3); ai = rnd(1.5, 2.2); } },
      draw(c) { halves(A, c); [0, 1].forEach(p => seat(A, c, p, (w, h) => { const top = A.port ? -h / 2 + 62 : -h / 2 + 96; box(c, -w / 2 + 16, top - 38, w - 32, 76, PAPER, 4); txt(c, st === "res" ? `${q.s} = ${q.v}` : q.s, 0, top + 2, st === "res" ? 32 : 42); q.o[p].forEach((v, i) => { const x = (i - 1) * G - B / 2, no = chose[p] === i && v !== q.v, ok = st === "res" && v === q.v; box(c, x, y0, B, B, ok ? "#ffd23f" : no ? "#ff8a80" : lock[p] > 0 ? "#d8cfc0" : PAPER, 4); txt(c, String(v), x + B / 2, y0 + B / 2 + 2, 34); }); pips(c, sc[p], 5, 0, h / 2 - (A.port ? 32 : 46)); if (st === "res" && last === p) txt(c, "1점!", 0, A.port ? y0 - 16 : -h / 2 + 36, 26, "#ffd23f", INK); else if (lock[p] > 0) txt(c, "잠깐 멈춤", 0, A.port ? y0 - 16 : -h / 2 + 36, 22, "#fff", INK); })); },
      down(x, y) { const p = side(A, x, y), [a, b] = toSeat(A, p, x, y); if (b < y0 - 6 || b > y0 + B + 6) return; const i = Math.round(a / G) + 1; if (i >= 0 && i < 3 && Math.abs(a - (i - 1) * G) < B / 2 + 4) hit(p, i); },
      key(k) { const a = ["KeyA", "KeyS", "KeyD"].indexOf(k), b = ["KeyJ", "KeyK", "KeyL"].indexOf(k); if (a >= 0) hit(0, a); if (b >= 0 && A.vs !== "bot") hit(1, b); }
    };
  }});
