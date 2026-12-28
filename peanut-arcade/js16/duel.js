"use strict";
/* ───── 둘이서 대결 ─────
   가로 화면은 왼쪽/오른쪽, 세로 화면은 아래/위로 나눠 마주 앉아 한다. 0 = 땅콩, 1 = 문어(또는 로봇) */
const DUO = (w, h) => h > w ? [360, 580] : [600, 360];
const TEAM = ["#2f8fe0", "#ff5a4e"];
const who = (A, p) => p ? A.vs === "bot" ? "로봇" : "문어" : "땅콩", face = (A, p) => p ? A.vs === "bot" ? "bot" : "octo" : "cap";
const half = (A, x, y) => A.port ? (y > A.H / 2 ? 0 : 1) : (x < A.W / 2 ? 0 : 1);
/* p의 자리에서 보이는 방향으로 그리기: f(가로, 세로), 원점은 자리 가운데 */
function seat(A, c, p, f) { c.save(); if (A.port) { c.translate(A.W / 2, p ? A.H / 4 : A.H * .75); if (p && A.vs !== "bot") c.rotate(Math.PI); f(A.W, A.H / 2); } else { c.translate(p ? A.W * .75 : A.W / 4, A.H / 2); f(A.W / 2, A.H); } c.restore(); }
const pips = (c, n, max, x, y) => { for (let i = 0; i < max; i++) box(c, x - max * 11 + i * 22 + 2, y, 18, 14, i < n ? "#ffd23f" : "rgba(42,27,46,.25)", 3); };

game({id: "tug", kind: 6, duo: true, name: "줄다리기", how: "자기 쪽을 빠르게 두드려 줄을 당겨요. 두 판을 먼저 이기면 승리!", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); box(c, 8, 29, 80, 4, "#f9dca2", 1); box(c, 40, 23, 6, 16, "#ffd23f", 1.5); spr(c, "cap", 18, 27, 30); spr(c, "octo", 78, 27, 30); },
  start(A) {
    let pos = 0, win = [0, 0], st = "ready", t = 0, T = 0, bump = [0, 0], ai = .2, done = false, last = 0; const need = .042;
    const show = () => A.hud(`땅콩 ${win[0]} : ${win[1]} ${who(A, 1)}`); show();
    const pull = p => { if (st !== "go" || done) return; pos += p ? need : -need; bump[p] = 1; sfx.pull(p); if (Math.abs(pos) >= 1) { last = pos < 0 ? 0 : 1; win[last]++; show(); sfx.great(); fx.shake(8); st = "end"; t = 0; if (win[last] >= 2) { done = true; A.win(last, `${win[0]} : ${win[1]}`); } } };
    return {
      update(dt) { t += dt; T += dt; bump = bump.map(b => Math.max(0, b - dt * 9)); if (st === "ready" && t > 1.6) { st = "go"; t = 0; sfx.go(); } else if (st === "end" && t > 1.4 && !done) { st = "ready"; t = 0; pos = 0; } if (A.vs === "bot" && st === "go") { ai -= dt; if (ai < 0) { pull(1); ai = 1 / (5.4 + win[0] * 1.1 + Math.sin(T * 2) * 1.3); } } },
      draw(c) {
        const [W, H] = [A.W, A.H], L = A.port ? H : W, S = A.port ? W : H; box(c, 0, 0, W, H, TEAM[0]); A.port ? box(c, 0, 0, W, H / 2, TEAM[1]) : box(c, W / 2, 0, W / 2, H, TEAM[1]);
        /* 긴 방향을 가로로 놓고 그린다 (세로 화면은 땅콩이 아래) */
        c.save(); if (A.port) { c.translate(0, H); c.rotate(-Math.PI / 2); } const m = S / 2, off = pos * (L / 2 - 150); box(c, L / 2 - 26, 0, 52, S, "#39d0c8"); for (let i = 0; i < 9; i++) box(c, L / 2 - 16 + (i % 2) * 14, (i * 47 + T * 30) % S, 14, 3, "#fff");
        box(c, off + 90, m - 5, L - 180, 10, "#f9dca2", 2.5); for (let x = 100; x < L - 100; x += 18) box(c, x + off, m - 2.5, 7, 5, "#c4853a"); box(c, L / 2 + off - 8, m - 26, 16, 52, "#ffd23f", 3);
        [0, 1].forEach(p => { c.save(); c.translate((p ? L - 96 : 96) + off + (p ? 1 : -1) * bump[p] * 7, m); if (A.port) c.rotate(p && A.vs !== "bot" ? -Math.PI / 2 : Math.PI / 2); spr(c, face(A, p), 0, 0, 96, {rot: (p ? 1 : -1) * (.12 + bump[p] * .12) * (A.port ? 0 : 1)}); c.restore(); }); c.restore();
        [0, 1].forEach(p => seat(A, c, p, (w, h) => { pips(c, win[p], 2, 0, h / 2 - 34); const s = st === "ready" ? t < .8 ? "준비…" : "곧 시작!" : st === "go" ? t < .8 ? "당겨!" : "" : last === p ? "이겼다!" : "아깝다"; if (s) txt(c, s, 0, -h / 2 + 46, 38, "#fff", INK); else if (!(p && A.vs === "bot")) txt(c, "두드려!", A.port ? 112 : 0, A.port ? h / 2 - 96 : h / 2 - 62, 20, "#fff"); }));
      },
      down(x, y) { const p = A.vs === "bot" ? 0 : half(A, x, y); pull(p); fx.burst(x, y, "#fff", 4); }, key(k) { if (k === "KeyA" || A.vs === "bot" && k === "Space") pull(0); if (k === "KeyL" && A.vs !== "bot") pull(1); }
    };
  }});

game({id: "grab", kind: 6, duo: true, name: "땅콩 먼저 집기", how: "그림이 바뀌다가 땅콩이 나오면 먼저 눌러요. 땅콩이 아닐 때 누르면 상대가 1점! 5점이면 승리.", keys: "땅콩 A · 문어 L", size: DUO,
  icon(c) { box(c, 0, 0, 48, 56, TEAM[0]); box(c, 48, 0, 48, 56, TEAM[1]); disc(c, 48, 28, 20, "#fff8e7", 3); spr(c, "nut", 48, 28, 30); spr(c, "cap", 14, 28, 22); spr(c, "octo", 82, 28, 22); },
  start(A) {
    let sc = [0, 0], st = "wait", t = 0, T = 0, it = null, n = 0, target = ri(2, 6), hold = 1.4, msg = ["", ""], ai = 9, done = false; const no = ["coin", "gem", "bomb", "crab", "fish", "box", "star", "heart"];
    const show = () => A.hud(`땅콩 ${sc[0]} : ${sc[1]} ${who(A, 1)}`); show();
    const pt = (p, a, b) => { sc[p]++; msg[p] = a; msg[1 - p] = b; st = "res"; t = 0; show(); if (sc[p] >= 5) { done = true; A.win(p, `${sc[0]} : ${sc[1]}`); } };
    const hit = p => { if (done || st === "res" || !it) return; if (it === "nut") { sfx.great(); sfx.nut(); fx.burst(A.W / 2, A.H / 2, "#ffd23f", 26); pt(p, "집었다!", "늦었다"); } else { sfx.bad(); fx.shake(8); pt(1 - p, "1점 얻음", "땅콩이 아니야!"); } };
    return {
      update(dt) {
        t += dt; T += dt; if (done) return; if (st === "res") { if (t > 1.5) { st = "wait"; it = null; t = 0; n = 0; target = ri(2, 7); hold = 1; msg = ["", ""]; } return; }
        ai -= dt; if (A.vs === "bot" && ai <= 0 && it) { ai = 9; hit(1); if (st === "res") return; }
        if (t > hold) { t = 0; n++; if (it === "nut") { n = 0; target = ri(2, 6); } const p = it; it = n === target ? "nut" : pick(no.filter(q => q !== p)); hold = it === "nut" ? 1.5 : rnd(.5, .95); sfx.flip(); ai = it === "nut" ? rnd(.36, .68) - Math.min(.1, sc[0] * .02) : Math.random() < .035 ? .4 : 9; }
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, TEAM[0]); A.port ? box(c, 0, 0, A.W, A.H / 2, TEAM[1]) : box(c, A.W / 2, 0, A.W / 2, A.H, TEAM[1]); const X = A.W / 2, Y = A.H / 2, z = it && st !== "res" ? 1 + Math.max(0, .15 - t) * 1.6 : 1; disc(c, X, Y, 88, "#fff8e7", 5); if (it) spr(c, it, X, Y, 128 * z); else txt(c, "준비", X, Y, 34);
        [0, 1].forEach(p => seat(A, c, p, (w, h) => { const land = !A.port, y = land ? -30 : 26, x = land ? (p ? 46 : -46) : -w / 2 + 62; spr(c, face(A, p), x, land ? y : h / 2 - 62, 84); pips(c, sc[p], 5, land ? x : 40, land ? h / 2 - 40 : h / 2 - 36); if (msg[p]) txt(c, msg[p], land ? x : 40, land ? -h / 2 + 50 : h / 2 - 72, land ? 24 : 26, "#fff", INK); else if (!(p && A.vs === "bot")) txt(c, "땅콩이면 눌러!", land ? x : 40, land ? 60 : h / 2 - 72, 18, "#fff"); }));
      },
      down(x, y) { hit(A.vs === "bot" ? 0 : half(A, x, y)); }, key(k) { if (k === "KeyA" || A.vs === "bot" && k === "Space") hit(0); if (k === "KeyL" && A.vs !== "bot") hit(1); }
    };
  }});

game({id: "puck", kind: 6, duo: true, name: "조개 하키", how: "자기 채를 끌어서 조개를 상대 골대에 넣어요. 5점이면 승리!", keys: "땅콩 W A S D · 문어 방향키", size: DUO,
  icon(c) { box(c, 0, 0, 96, 56, "#c9f3f1"); box(c, 47, 0, 2, 56, "#fff"); box(c, 0, 16, 4, 24, TEAM[0]); box(c, 92, 16, 4, 24, TEAM[1]); disc(c, 20, 34, 9, TEAM[0], 2); disc(c, 76, 20, 9, TEAM[1], 2); disc(c, 20, 34, 3.5, "#fff"); disc(c, 76, 20, 3.5, "#fff"); shell(c, 48, 28, 13, "#ff9a3c"); },
  start(A) {
    /* 경기장은 긴 쪽 u(땅콩 골대 0), 짧은 쪽 v 로 계산하고 화면 방향에 맞춰 옮긴다 */
    const L = A.port ? A.H : A.W, S = A.port ? A.W : A.H, G = S * .46, R = 15, M = 27, scr = (u, v) => A.port ? [v, L - u] : [u, v], fld = (x, y) => A.port ? [L - y, x] : [x, y];
    let k, m, sc = [0, 0], st = "go", t = 0, T = rnd(0, 6), dir = {}, ptr = {}, done = false, still = 0, scorer = 0; const show = () => A.hud(`땅콩 ${sc[0]} : ${sc[1]} ${who(A, 1)}`);
    const reset = s => { k = {u: s == null ? L / 2 : s ? L * .64 : L * .36, v: S / 2, du: 0, dv: 0}; m = [{u: L * .16, v: S / 2, tu: L * .16, tv: S / 2, du: 0, dv: 0}, {u: L * .84, v: S / 2, tu: L * .84, tv: S / 2, du: 0, dv: 0}]; still = 0; ptr = {}; }; reset(); show();
    const aim = (p, x, y) => { const [u, v] = fld(x, y); m[p].tu = u; m[p].tv = v; };
    return {
      update(dt) {
        t += dt; T += dt; if (done) return; if (st === "goal") { if (t > 1.1) { st = "go"; reset(1 - scorer); } return; }
        [["KeyD", "KeyA", "KeyS", "KeyW"], ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"]].forEach((q, i) => { const p = A.vs === "bot" ? 0 : i, x = (dir[q[0]] || 0) - (dir[q[1]] || 0), y = (dir[q[2]] || 0) - (dir[q[3]] || 0); if (x || y) { const [a, b] = scr(m[p].u, m[p].v), n = 430 * dt / Math.hypot(x, y) * 1.0; aim(p, a + x * n, b + y * n); } });
        if (A.vs === "bot") { const b = m[1], see = k.u > L * .46; const beh = k.u > b.u - 8; b.tu = see && !beh ? Math.max(k.u + 6, L * .52) : L * .88; b.tv = beh && see ? k.v + (k.v > S / 2 ? -50 : 50) : see ? k.v + Math.sin(T * 2.3) * 20 : S / 2 + (k.v - S / 2) * .5; }
        const N = 4, h = dt / N; for (let q = 0; q < N; q++) {
          m.forEach((b, p) => { const lo = p ? L / 2 + M : M, hi = p ? L - M : L / 2 - M, tu = clamp(b.tu, lo, hi), tv = clamp(b.tv, M, S - M), dx = tu - b.u, dy = tv - b.v, d = Math.hypot(dx, dy), mx = (p && A.vs === "bot" ? 250 + sc[0] * 22 : 1500) * h, f = d > mx ? mx / d : 1; b.du = dx * f / h; b.dv = dy * f / h; b.u += dx * f; b.v += dy * f; });
          k.u += k.du * h; k.v += k.dv * h;
          m.forEach((b, p) => { const dx = k.u - b.u, dy = k.v - b.v, d = Math.hypot(dx, dy) || .01; if (d < R + M) { const nx = dx / d, ny = dy / d, rv = (k.du - b.du) * nx + (k.dv - b.dv) * ny; k.u = b.u + nx * (R + M + .1); k.v = b.v + ny * (R + M + .1); if (rv < 0) { k.du -= 1.85 * rv * nx; k.dv -= 1.85 * rv * ny; if (rv < -60) { sfx.puck(); fx.burst(...scr(k.u - nx * R, k.v - ny * R), "#fff", 5); } } } });
          const sp = Math.hypot(k.du, k.dv), mxs = 760; if (sp > mxs) { k.du *= mxs / sp; k.dv *= mxs / sp; } const inG = Math.abs(k.v - S / 2) < G / 2;
          if (k.v < R) { k.v = R; k.dv = Math.abs(k.dv) * .92; } if (k.v > S - R) { k.v = S - R; k.dv = -Math.abs(k.dv) * .92; } if (!inG) { if (k.u < R) { k.u = R; k.du = Math.abs(k.du) * .92; } if (k.u > L - R) { k.u = L - R; k.du = -Math.abs(k.du) * .92; } }
          if (k.u < -R || k.u > L + R) { scorer = k.u < 0 ? 1 : 0; sc[scorer]++; show(); sfx.goal(); fx.shake(9); st = "goal"; t = 0; if (sc[scorer] >= 5) { done = true; A.win(scorer, `${sc[0]} : ${sc[1]}`); } return; }
        }
        const f = Math.pow(.62, dt); k.du *= f; k.dv *= f;
        /* 구석에 멈춘 조개는 가운데로 돌려보낸다 */
        still = Math.hypot(k.du, k.dv) < 14 ? still + dt : 0; if (still > 3.5) { k.du = (L / 2 - k.u) * 1.1 + rnd(-40, 40); k.dv = (S / 2 - k.v) * 1.1 + rnd(-40, 40); still = 0; }
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#c9f3f1"); c.save(); if (A.port) { c.translate(0, A.H); c.rotate(-Math.PI / 2); }
        c.fillStyle = "rgba(47,143,224,.16)"; c.fillRect(0, 0, L / 2, S); c.fillStyle = "rgba(255,90,78,.16)"; c.fillRect(L / 2, 0, L / 2, S); box(c, L / 2 - 2, 0, 4, S, "#fff"); c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(L / 2, S / 2, 56, 0, 7); c.stroke(); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, L - 6, S - 6); box(c, 0, S / 2 - G / 2, 10, G, TEAM[0], 3); box(c, L - 10, S / 2 - G / 2, 10, G, TEAM[1], 3); c.restore();
        m.forEach((b, p) => { const [x, y] = scr(b.u, b.v); disc(c, x, y + 3, M, INK); disc(c, x, y, M, TEAM[p], 4); disc(c, x, y, M * .62, "#fff8e7", 3); spr(c, face(A, p), x, y, 28, {rot: A.port && p && A.vs !== "bot" ? Math.PI : 0}); }); const [x, y] = scr(k.u, k.v); if (st !== "goal") { disc(c, x, y, R, "#fff", 3); shell(c, x, y, 22, "#ff9a3c"); }
        if (st === "goal") [0, 1].forEach(p => seat(A, c, p, () => txt(c, p === scorer ? "골!" : "으악!", 0, 0, 52, "#fff", INK)));
      },
      down(x, y, id) { const p = A.vs === "bot" ? 0 : half(A, x, y); ptr[id] = p; aim(p, x, y); }, move(x, y, id) { if (ptr[id] != null) aim(ptr[id], x, y); }, up(id) { const p = ptr[id]; if (p != null) { m[p].tu = m[p].u; m[p].tv = m[p].v; delete ptr[id]; } }, key(k) { dir[k] = 1; }, keyup(k) { dir[k] = 0; }
    };
  }});
