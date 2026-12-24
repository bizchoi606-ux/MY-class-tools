"use strict";
/* ───── 땅콩 비행대 ───── 아홉 번째 무리마다 대장이 나온다 */
game({id: "sky", kind: 5, name: "땅콩 비행대", how: "물방울은 저절로 나가요. 움직여서 적과 총알을 피하고 P를 모아 세져요. 위험할 때는 폭탄! 목숨은 3개예요.", keys: "방향키와 스페이스", music: "sky",
  size: (w, h) => h > w ? [360, 600] : [440, 480],
  icon(c) { sea(c, 96, 56, -8, 0, 8); spr(c, "foe", 24, 14, 20); spr(c, "foe", 72, 14, 20); spr(c, "foe2", 48, 10, 20); for (const x of [43, 53]) box(c, x - 1.5, 24, 3, 8, "#fff"); spr(c, "plane", 48, 42, 26); },
  start(A) {
    const W = A.W, H = A.H, R = Math.random; let x = W / 2, y = H - 90, t = 0, score = 0, life = 3, pow = 1, bomb = 2, safe = 1.5, fire = 0, wait = 1.2, wave = 0, boss = null, bosses = 0, flash = 0, note = "", nt = 0, over = false, sh = [], en = [], bl = [], it = [], q = []; const K = new Set(), fin = new Map(), pd = pads([{k: "B", x: W - 44, y: H - 44, r: 32, t: "폭탄"}]);
    const say = s => { note = s; nt = 1.6; }, show = () => A.hud(score + "점"); show();
    const shoot = (ex, ey, a, v, big) => bl.push({x: ex, y: ey, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: big ? 8 : 5}), aim = (ex, ey) => Math.atan2(y - ey, x - ex);
    const mk = (n, ex, ey, o) => en.push(Object.assign({n, x: ex, y: ey, bx: ex, t: 0, hp: 1, s: 34, v: 90, f: rnd(1, 2.6), p: 10}, o));
    const boom = (e, n = 14) => { fx.burst(e.x, e.y, "#ffd23f", n); fx.burst(e.x, e.y, "#ff9a3c", n / 2 | 0); }, drop = e => { if (e.d || R() < .09) it.push({n: e.d || (R() < .7 ? "P" : "B"), x: e.x, y: e.y, t: 0}); };
    const kill = e => { e.dead = 1; score += e.p; sfx.pop(); boom(e); drop(e); };
    const blast = () => { if (over || bomb < 1) return; bomb--; flash = .5; bl = []; sfx.boom(); sfx.wave(); fx.shake(14); en.forEach(e => { e.hp -= 14; if (e.hp <= 0) kill(e); }); if (boss) hurt(30); safe = Math.max(safe, 1); };
    const hurt = n => { boss.hp -= n; boss.hit = .06; if (boss.hp <= 0 && !boss.dead) { boss.dead = 1; score += 500 + bosses * 250; bosses++; bl = []; sfx.boom(); sfx.goal(); fx.shake(16); boom(boss, 50); it.push({n: "P", x: boss.x - 30, y: boss.y, t: 0}, {n: "B", x: boss.x + 30, y: boss.y, t: 0}); say("대장 격파!"); boss = null; wait = 3; } };
    const next = () => {
      wave++; const lv = 1 + wave * .06 + bosses * .15; if (wave % 9 === 0) { say("대장 등장!"); sfx.warn(); boss = {x: W / 2, y: -80, t: 0, hp: 150 + bosses * 110, f: 1.6, n: 0, kind: bosses % 2, hit: 0}; boss.max = boss.hp; return; }
      const k = ri(0, Math.min(4, 1 + (wave >> 1))), late = (n, gap, f) => { for (let i = 0; i < n; i++) q.push({t: i * gap, f: () => f(i)}); };
      if (k === 0) { const s = R() < .5 ? .28 : .72; late(5, .28, i => mk("foe", W * s, -20, {m: "sin", v: 105 * lv, d: i === 4 && wave % 2 ? "P" : 0})); }
      else if (k === 1) late(5, 0, i => mk("foe", W / 2 + (i - 2) * 58, -20 - Math.abs(i - 2) * 26, {v: 95 * lv}));
      else if (k === 2) late(4, .5, i => mk("foe2", i % 2 ? W + 20 : -20, 60 + i * 26, {m: "cross", v: (i % 2 ? -1 : 1) * 120 * lv, hp: 2, p: 20, d: i === 3 ? "P" : 0}));
      else if (k === 3) late(3, .7, i => mk("gull", rnd(40, W - 40), -20, {m: "dive", v: 150 * lv, s: 38, p: 20, f: 99}));
      else late(2, .8, i => mk("crab", W * (i ? .72 : .28), -30, {m: "stop", v: 100, hp: 10 + bosses * 4, s: 54, p: 60, f: 1.2, d: i ? "P" : 0}));
      wait = Math.max(1.5, 3 - wave * .05);
    };
    const die = () => { if (safe > 0 || over) return; life--; safe = 2.6; pow = Math.max(1, pow - 1); sfx.boom(); sfx.lose(); fx.shake(12); fx.burst(x, y, CORAL, 30); bl = bl.filter(b => Math.hypot(b.x - x, b.y - y) > 130); if (life <= 0) { over = true; A.end(score, bosses ? `대장 ${bosses}마리를 물리쳤어요.` : "대장은 아홉 번째 무리에 나와요."); } else bomb = Math.max(bomb, 1); };
    return {
      update(dt) {
        t += dt; safe -= dt; flash -= dt; nt -= dt; const s = 265 * dt, kx = (K.has("ArrowRight") || K.has("KeyD") ? 1 : 0) - (K.has("ArrowLeft") || K.has("KeyA") ? 1 : 0), ky = (K.has("ArrowDown") || K.has("KeyS") ? 1 : 0) - (K.has("ArrowUp") || K.has("KeyW") ? 1 : 0), d = kx && ky ? .71 : 1; x = clamp(x + kx * s * d, 18, W - 18); y = clamp(y + ky * s * d, 40, H - 24);
        if (!over && (fire -= dt) < 0) { fire = .13; sfx.shot(); const L = [[[0, 0]], [[-7, 0], [7, 0]], [[-7, 0], [7, 0], [0, 0, -90], [0, 0, 90]], [[-12, 6], [-4, 0], [4, 0], [12, 6], [-8, 4, -110], [8, 4, 110]]][pow - 1]; L.forEach(([a, b, v = 0]) => sh.push({x: x + a, y: y - 20 + b, vx: v})); }
        if (over) return; q = q.filter(o => (o.t -= dt) > 0 || (o.f(), false)); if (!boss && (wait -= dt) < 0) next();
        en.forEach(e => { e.t += dt; if (e.m === "sin") { e.y += e.v * dt; e.x = e.bx + Math.sin(e.t * 2.6) * 74; } else if (e.m === "cross") { e.x += e.v * dt; e.y += 26 * dt; } else if (e.m === "dive") { e.y += e.v * (1 + e.t * .5) * dt; if (e.y < y - 60) e.x += clamp(x - e.x, -80, 80) * dt * 1.2; } else if (e.m === "stop") { if (e.y < 110) e.y += e.v * dt; else { e.x = e.bx + Math.sin(e.t) * 34; if (e.t > 12) e.y += 90 * dt; } } else e.y += e.v * dt;
          if ((e.f -= dt) < 0 && e.y > 0 && e.y < H * .6) { if (e.m === "stop") { for (let i = -1; i < 2; i++) shoot(e.x, e.y + 18, aim(e.x, e.y) + i * .3, 150 + bosses * 15); e.f = 1.7; } else { shoot(e.x, e.y + 12, aim(e.x, e.y), 140 + wave * 3); e.f = rnd(2, 3.4); } } if (Math.hypot(e.x - x, e.y - y) < e.s * .36 + 8) { if (safe <= 0) kill(e); die(); } });
        if (boss) { const b = boss; b.t += dt; b.hit -= dt; if (b.y < 96) b.y += 60 * dt; else { b.x = W / 2 + Math.sin(b.t * .7) * (W / 2 - 80); if ((b.f -= dt) < 0) { b.n++; const hard = bosses * 12, m = b.n % 12; if (b.kind ? m < 6 : m < 5) { for (let i = -2; i < 3; i++) shoot(b.x, b.y + 40, aim(b.x, b.y + 40) + i * .24, 150 + hard); b.f = .8; } else if (m < 9) { const o = R(); for (let i = 0; i < 14; i++) shoot(b.x, b.y + 10, (i + o) / 14 * 6.28, 118 + hard); b.f = 1.05; } else { shoot(b.x - 36, b.y + 30, 1.57 + Math.sin(b.t * 5) * .5, 190 + hard, 1); shoot(b.x + 36, b.y + 30, 1.57 - Math.sin(b.t * 5) * .5, 190 + hard, 1); b.f = .28; } } } if (Math.hypot(b.x - x, b.y - y) < 58) die(); }
        sh = sh.filter(o => { o.y -= 560 * dt; o.x += o.vx * dt; if (o.y < -10) return false; if (boss && Math.abs(o.x - boss.x) < 50 && Math.abs(o.y - boss.y) < 42) { hurt(1); score += 1; fx.burst(o.x, o.y, "#9be7ea", 1); return false; } for (const e of en) if (!e.dead && Math.abs(o.x - e.x) < e.s * .48 && Math.abs(o.y - e.y) < e.s * .46) { e.hp--; if (e.hp <= 0) kill(e); else e.hit = .06; return false; } return true; });
        en = en.filter(e => { if (e.hit > 0) e.hit -= dt; return !e.dead && e.y < H + 40 && e.x > -60 && e.x < W + 60; });
        bl = bl.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - x, b.y - y) < b.r + 5) { if (safe <= 0) { die(); return false; } } return b.y < H + 12 && b.y > -20 && b.x > -12 && b.x < W + 12; });
        it = it.filter(o => { o.t += dt; o.y += 78 * dt; o.x += Math.sin(o.t * 3) * 40 * dt; if (Math.hypot(o.x - x, o.y - y) < 32) { sfx.item(); if (o.n === "P") { if (pow < 4) { pow++; say("더 세졌다!"); } else { score += 100; fx.pop("+100", o.x, o.y, "#ffd23f"); } } else { bomb = Math.min(5, bomb + 1); say("폭탄 +1"); } return false; } return o.y < H + 20; }); show();
      },
      draw(c) {
        box(c, 0, 0, W, H, "#1f93c4"); const o = (t * 42) % 60; c.fillStyle = "#2ba3d0"; for (let j = -1; j < H / 60 + 1; j++) for (let i = 0; i < W / 72 + 1; i++) c.fillRect(i * 72 + (j % 2 + 2) % 2 * 34 - 12, j * 60 + o, 26, 4);
        for (let i = 0; i < 3; i++) { const yy = (t * 42 + i * (H + 240) / 3) % (H + 240) - 120, xx = [W * .16, W * .85, W * .4][i]; disc(c, xx, yy, 52 + i * 8, "#7fdce0"); disc(c, xx, yy, 42 + i * 8, "#f2d793"); disc(c, xx + 3, yy - 2, 28 + i * 6, "#6fcf52"); spr(c, "palm", xx - 6, yy - 14, 46); if (i !== 1) spr(c, "palm", xx + 20, yy + 4, 34); }
        c.globalAlpha = .5; for (let i = 0; i < 3; i++) cloud(c, [W * .55, W * .05, W * .7][i], (t * 95 + i * 260) % (H + 160) - 60, 2.4); c.globalAlpha = 1;
        it.forEach(q => { disc(c, q.x, q.y, 14, q.n === "P" ? "#ffd23f" : "#ff8a80", 3); txt(c, q.n === "P" ? "P" : "폭", q.x, q.y + 1, 16); }); sh.forEach(q => { box(c, q.x - 3, q.y - 8, 6, 16, "#1c4fa0"); box(c, q.x - 1.5, q.y - 7, 3, 13, "#e9fbff"); });
        en.forEach(e => { spr(c, e.n, e.x, e.y, e.s, {rot: e.m === "cross" ? (e.v > 0 ? -.5 : .5) : 0, a: e.hit > 0 ? .5 : 1}); });
        if (boss) { const b = boss; box(c, b.x - 62, b.y - 8, 124, 26, "#6340b0", 3); for (const k of [-1, 1]) { box(c, b.x + k * 48 - 9, b.y - 20, 18, 46, "#9a72e0", 3); disc(c, b.x + k * 48, b.y + 28, 6, INK); } spr(c, b.kind ? "crab" : "octo", b.x, b.y - 4, 96, {a: b.hit > 0 ? .6 : 1}); box(c, 30, 14, W - 60, 12, "rgba(42,27,46,.4)", 2.5); box(c, 32.5, 16.5, (W - 65) * Math.max(0, b.hp / b.max), 7, CORAL); }
        if (!over && (safe <= 0 || Math.floor(t * 12) % 2)) { c.fillStyle = Math.floor(t * 20) % 2 ? "#ffd23f" : "#ff9a3c"; c.fillRect(x - 3, y + 20, 6, 8); spr(c, "plane", x, y, 44); } bl.forEach(b => { disc(c, b.x, b.y, b.r, "#ff5a4e", 2); disc(c, b.x - 1, b.y - 1, b.r * .45, "#fff"); });
        if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash * 1.4})`; c.fillRect(0, 0, W, H); } if (nt > 0) txt(c, note, W / 2, H * .36, 30, "#fff", INK); for (let i = 0; i < life; i++) spr(c, "heart", 20 + i * 24, H - 20, 22); for (let i = 0; i < bomb; i++) spr(c, "bomb", W - (TOUCH ? 96 : 20) - i * 22, H - 20, 22); pd.draw(c);
      },
      /* 손가락은 비행기를 덮지 않게, 움직인 만큼만 따라간다 */
      down(px, py, id, e) { if (TOUCH && pd.down(px, py, id)) { blast(); return; } if (fin.size) blast(); fin.set(id, [px, py]); }, move(px, py, id) { const f = fin.get(id); if (!f) return; if (fin.keys().next().value === id) { x = clamp(x + (px - f[0]) * 1.25, 18, W - 18); y = clamp(y + (py - f[1]) * 1.25, 40, H - 24); } fin.set(id, [px, py]); }, up(id) { fin.delete(id); pd.up(id); },
      key(k) { K.add(k); if (k === "Space") blast(); }, keyup(k) { K.delete(k); }, resume() { fin.clear(); K.clear(); }, bank: () => score
    };
  }});
