"use strict";
/* ───── 고전 아케이드 ───── */

game({id: "surf", kind: 5, name: "파도 달리기", how: "바위와 상어를 뛰어넘어요. 공중에서 한 번 더 누르면 두 번 뛰어요. 갈매기 밑으로는 그냥 지나가요.", keys: "스페이스", fmt: v => v + "m",
  size: (w, h) => h > w ? [360, 440] : [560, 320],
  icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); sea(c, 96, 56, 42, 0, 5); board(c, 26, 26, 24, -.1); spr(c, "rock", 60, 38, 18); spr(c, "nut", 44, 12, 12); spr(c, "nut", 60, 9, 12); spr(c, "gull", 84, 16, 18); },
  start(A) {
    const G = A.H - 96, px = 84; let y = 0, vy = 0, jumps = 0, hold = false, dist = 0, nuts = 0, t = 0, ob = [], nt = [], gap = 1.2, dead = false, spin = 0; const total = () => Math.floor(dist) + nuts * 10;
    const jump = () => { if (dead) return; if (jumps < 2) { vy = jumps ? -500 : -590; jumps++; hold = true; if (jumps === 2) spin = 1; jumps === 2 ? sfx.jump2() : sfx.jump(); fx.burst(px, G + 18 + y, "#fff", 6); } };
    A.hud("0m");
    return {
      update(dt) {
        t += dt; if (dead) { vy += 1500 * dt; y += vy * dt; return; } const v = Math.min(470, 230 + dist * .34); dist += v * dt / 30; vy += (vy < 0 && hold ? 1250 : 2100) * dt; y += vy * dt; spin = Math.max(0, spin - dt * 2.4); if (y > 0) { if (vy > 300) { fx.burst(px, G + 20, "#fff", 5); sfx.small(); } y = 0; vy = 0; jumps = 0; }
        gap -= dt; if (gap < 0) {
          const r = Math.random(), X = A.W + 40, far = dist > 120; if (far && r < .22) ob.push({n: "gull", x: X, y: -88, s: 40, w: 12, h: 9, e: 40}); else if (dist > 50 && r < .5) ob.push({n: "shark", x: X, y: 0, s: 50, w: 17, h: 13, e: 60}); else { ob.push({n: "rock", x: X, y: 0, s: 46, w: 14, h: 16, e: 0}); if (far && r > .8) ob.push({n: "rock", x: X + 38, y: 0, s: 46, w: 14, h: 16, e: 0}); }
          if (Math.random() < .6) for (let i = 0; i < 4; i++) nt.push({x: X + 40 + i * 30, y: -70 - Math.sin((i + .5) / 4 * 3.14) * 46}); gap = rnd(.95, 1.7) * (300 / (v + 60) + .25);
        }
        ob = ob.filter(o => { o.x -= (v + o.e) * dt; if (Math.abs(o.x - px) < o.w + 12 && Math.abs(o.y - y) < o.h + 14) { dead = true; vy = -420; sfx.boom(); sfx.splash(); fx.shake(11); fx.burst(px, G + y, CORAL, 24); A.end(total(), `땅콩 ${nuts}개를 먹었어요. 하나에 10m씩 더해져요.`); } return o.x > -60; });
        nt = nt.filter(o => { o.x -= v * dt; if (Math.hypot(o.x - px, o.y - y) < 32) { nuts++; sfx.nut(); fx.burst(o.x, G + o.y, "#ffd23f", 6); return false; } return o.x > -30; }); A.hud(total() + "m", "땅콩 " + nuts);
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, A.W - 80, 56, 26, "#ffe27a"); for (let i = 0; i < 4; i++) cloud(c, A.W + 60 - (dist * (3 + i) + i * 170) % (A.W + 150), 26 + i * 28, 1.3 + i * .25);
        c.fillStyle = "#6fcf9a"; for (let i = 0; i < 4; i++) { const x = A.W + 120 - (dist * 6 + i * 230) % (A.W + 330); c.beginPath(); c.moveTo(x - 80, G + 24); c.lineTo(x - 30, G - 26); c.lineTo(x, G - 6); c.lineTo(x + 34, G - 38); c.lineTo(x + 90, G + 24); c.fill(); }
        nt.forEach(o => spr(c, "nut", o.x, G + o.y, 26, {rot: Math.sin(t * 5 + o.x / 40) * .25})); ob.forEach(o => spr(c, o.n, o.x, G + o.y + (o.n === "gull" ? Math.sin(t * 9) * 3 : 0), o.s, {flip: o.n === "shark"}));
        board(c, px, G + y + (y ? 0 : Math.sin(t * 9) * 2), 46, dead ? t * 6 : -spin * 6.28 + clamp(vy / 2200, -.25, .25)); c.save(); c.translate(-(dist * 30) % 48, 0); sea(c, A.W + 60, A.H, G + 20, 0, 14); c.restore();
      },
      down: jump, up() { hold = false; }, key: k => (k === "Space" || k === "ArrowUp") && jump(), keyup() { hold = false; }, bank: total
    };
  }});
function board(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r || 0); spr(c, "cap", 0, -s * .06, s); const w = s * .62; c.fillStyle = INK; c.fillRect(-w - 1, s * .38, w * 2 + 2, s * .19); c.fillStyle = "#ffd23f"; c.fillRect(-w + 1.5, s * .38 + 2, w * 2 - 3, s * .19 - 4); c.restore(); }

game({id: "ice", kind: 5, name: "빙산 깨기", how: "막대를 움직여 공을 튕겨요. ‘길’을 받으면 막대가 길어지고 ‘공’을 받으면 공이 늘어나요. 목숨은 3개예요.", keys: "← → 와 스페이스",
  icon(c) { box(c, 0, 0, 96, 56, "#1c4fa0"); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) if (!(r === 2 && (k === 3 || k === 4))) box(c, 6 + k * 12, 5 + r * 8, 11, 7, ["#fff", "#9be7ea", "#25c9ba"][r], 1); disc(c, 52, 34, 4, "#ffd23f", 1.5); box(c, 32, 46, 30, 6, "#ff5a4e", 2); },
  start(A) {
    const K = 8, bw = 42, bh = 20, x0 = 12, Y = A.H - 44; let lv = 1, life = 3, score = 0, px = A.W / 2, tx = px, wide = 0, balls, br, items = [], dir = {}, stuck = true, t = 0, done = false; const col = ["", "#9be7ea", "#ffffff", "#ff9ec1"];
    const show = () => A.hud(score + "점", "♥".repeat(life)); const pw = () => wide > 0 ? 108 : 72;
    const reset = () => { stuck = true; balls = [{x: px, y: Y - 9, vx: 0, vy: 0}]; };
    const mk = () => { br = []; const m = (lv - 1) % 4; for (let r = 0; r < 6; r++) for (let k = 0; k < K; k++) { const on = [r < 4, (r + k) % 2 === 0, Math.abs(k - 3.5) < r + .6, r % 2 === 0 || k % 3 === 0][m]; if (on) br.push({x: x0 + k * bw, y: 44 + r * (bh + 2), hp: Math.min(3, 1 + (r === 0 ? 1 : 0) + (lv > 4 && r < 3 ? 1 : 0))}); } reset(); };
    const launch = () => { if (stuck && !done) { stuck = false; const s = Math.min(430, 290 + lv * 18), a = rnd(-.5, .5); balls[0].vx = Math.sin(a) * s; balls[0].vy = -Math.cos(a) * s; sfx.go(); } };
    mk(); show();
    return {
      update(dt) {
        t += dt; if (done) return; wide -= dt; const m = (dir.ArrowRight ? 1 : 0) - (dir.ArrowLeft ? 1 : 0), half = pw() / 2; if (m) tx = px + m * 480 * dt; px = clamp(px + clamp(tx - px, -1100 * dt, 1100 * dt), half, A.W - half); if (m) tx = px;
        if (stuck) { balls[0].x = px; balls[0].y = Y - 9; }
        else for (let q = 0; q < 3; q++) for (const b of balls) {
          b.x += b.vx * dt / 3; b.y += b.vy * dt / 3; if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); } if (b.x > A.W - 8) { b.x = A.W - 8; b.vx = -Math.abs(b.vx); } if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y > Y - 9 && b.y < Y + 8 && Math.abs(b.x - px) < half + 7) { const s = Math.min(520, Math.hypot(b.vx, b.vy) * 1.012), a = clamp((b.x - px) / half, -1, 1) * 1.05; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = Y - 9; sfx.pad(); }
          for (const o of br) { const nx = clamp(b.x, o.x, o.x + bw - 2), ny = clamp(b.y, o.y, o.y + bh), dx = b.x - nx, dy = b.y - ny; if (dx * dx + dy * dy > 49) continue; if (Math.abs(dx) > Math.abs(dy)) b.vx = Math.abs(b.vx) * (dx < 0 ? -1 : 1); else b.vy = Math.abs(b.vy) * (dy < 0 ? -1 : 1); o.hp--; score += 10; sfx.brick(); fx.burst(nx, ny, "#fff", o.hp ? 4 : 10); if (!o.hp && Math.random() < .14) items.push({x: o.x + bw / 2, y: o.y, k: pick(["길", "공"])}); break; }
        }
        br = br.filter(o => o.hp > 0); balls = balls.filter(b => b.y < A.H + 10);
        items = items.filter(o => { o.y += 130 * dt; if (o.y > Y - 14 && o.y < Y + 14 && Math.abs(o.x - px) < half + 12) { sfx.item(); if (o.k === "길") { wide = 12; fx.pop("길어졌다!", px, Y - 30, "#ffd23f"); } else { fx.pop("공이 늘었다!", px, Y - 30, "#ffd23f"); const b = balls[0]; if (b && !stuck) for (const s of [-1, 1]) { const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx) + s * .5; balls.push({x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v}); } } return false; } return o.y < A.H; });
        if (!balls.length) { life--; sfx.lose(); fx.shake(9); if (life <= 0) { done = true; show(); A.end(score, `${lv}단계까지 갔어요.`); return; } reset(); }
        /* 옆으로만 도는 공을 살짝 기울인다 */
        balls.forEach(b => { if (!stuck && Math.abs(b.vy) < 60) b.vy = b.vy < 0 ? -70 : 70; });
        if (!br.length) { lv++; score += 100; items = []; sfx.great(); mk(); fx.pop(lv + "단계!", A.W / 2, 240, "#ffd23f", 44); } show();
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#1c4fa0"); c.fillStyle = "#2a63b8"; for (let i = 0; i < 26; i++) c.fillRect(i * 71 % A.W, (i * 97 + t * 12) % A.H, 16, 3);
        br.forEach(o => { box(c, o.x, o.y, bw - 2, bh, col[o.hp], 2.5); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(o.x + 5, o.y + 5, 12, 3); }); items.forEach(o => { box(c, o.x - 12, o.y - 12, 24, 24, o.k === "길" ? "#6fcf52" : "#ffd23f", 3); txt(c, o.k, o.x, o.y + 1, 15); });
        if (!done) balls.forEach(b => disc(c, b.x, b.y, 7.5, "#ffd23f", 2.5)); const w = pw(); box(c, px - w / 2, Y, w, 14, "#ff5a4e", 3); c.fillStyle = "#fff"; c.fillRect(px - w / 2 + 6, Y + 4, w - 12, 2.5); spr(c, "cap", px, Y + 24, 26); if (stuck && !done) txt(c, lv > 1 ? lv + "단계! 누르면 출발" : "누르면 출발", A.W / 2, 290, 24, "#fff", INK);
      },
      down(x) { tx = x; }, move(x) { tx = x; }, up: launch, key(k) { dir[k] = 1; if (k === "Space") launch(); }, keyup(k) { dir[k] = 0; }, bank: () => score
    };
  }});

game({id: "snake", kind: 5, name: "바다뱀", how: "화면을 밀어서 방향을 바꿔요. 물고기를 먹으면 길어져요. 벽이나 몸에 닿으면 끝나요.", keys: "방향키", fmt: v => v + "점",
  size: () => [360, 432],
  icon(c) { box(c, 0, 0, 96, 56, "#25a9b8"); [[10, 38], [20, 38], [30, 38], [40, 38], [40, 28], [40, 18], [50, 18], [60, 18]].forEach(([x, y], i) => box(c, x, y, 11, 11, i % 2 ? "#ffd23f" : "#ffe884", 1.5)); box(c, 64, 21, 2, 2, INK); box(c, 64, 25, 2, 2, INK); spr(c, "fish", 82, 24, 17, {flip: true}); },
  start(A) {
    const Z = 24, NX = 15, NY = 18; let s = [[5, 9], [4, 9], [3, 9]], d = [1, 0], q = [], food, gem = null, eat = 0, score = 0, acc = 0, t = 0, dead = false, grow = 0, sx, sy, sid = null, go = false;
    const free = () => { const f = []; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) if (!s.some(p => p[0] === x && p[1] === y) && !(food && food[0] === x && food[1] === y)) f.push([x, y]); return pick(f) || [0, 0]; }; food = free(); A.hud("0점");
    const turn = (x, y) => { go = true; const l = q.at(-1) || d; if (l[0] === -x && l[1] === -y || l[0] === x && l[1] === y || q.length > 1) return; q.push([x, y]); };
    return {
      update(dt) {
        t += dt; if (dead) return; if (gem && (gem.t -= dt) < 0) gem = null; if (!go) return; acc += dt; const st = 1 / Math.min(12, 6 + eat * .16); if (acc < st) return; acc -= st; if (q.length) d = q.shift(); const h = [s[0][0] + d[0], s[0][1] + d[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= NX || h[1] >= NY || s.slice(0, grow ? s.length : -1).some(p => p[0] === h[0] && p[1] === h[1])) { dead = true; sfx.lose(); fx.shake(9); fx.burst((s[0][0] + .5) * Z, (s[0][1] + .5) * Z, CORAL, 22); A.end(score, `물고기를 ${eat}마리 먹었어요.`); return; }
        s.unshift(h); grow ? grow-- : s.pop(); const X = (h[0] + .5) * Z, Y = (h[1] + .5) * Z;
        if (h[0] === food[0] && h[1] === food[1]) { eat++; score += 10; grow++; sfx.eat(eat - 1); fx.burst(X, Y, "#fff", 10); food = null; food = free(); if (eat % 5 === 0) { const p = free(); gem = {x: p[0], y: p[1], t: 6}; } }
        else if (gem && h[0] === gem.x && h[1] === gem.y) { score += 50; gem = null; sfx.gem(); fx.pop("+50", X, Y, "#ffd23f", 30); fx.burst(X, Y, "#25c9ba", 18); } A.hud(score + "점");
      },
      draw(c) {
        for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) box(c, x * Z, y * Z, Z, Z, (x + y) % 2 ? "#25a9b8" : "#2bb5c0"); spr(c, "fish", (food[0] + .5) * Z, (food[1] + .5) * Z + Math.sin(t * 4) * 2, 28); if (gem && (gem.t > 2 || (t * 8 | 0) % 2)) spr(c, "gem", (gem.x + .5) * Z, (gem.y + .5) * Z, 28);
        for (let i = s.length - 1; i >= 0; i--) { const [x, y] = s[i], e = i === s.length - 1 && i ? 4 : 0; box(c, x * Z + e, y * Z + e, Z - e * 2, Z - e * 2, dead ? "#c6d0e0" : i ? i % 2 ? "#ffd23f" : "#ffe884" : "#ff9a3c", 2.5); }
        const [hx, hy] = s[0], cx = (hx + .5) * Z + d[0] * 3, cy = (hy + .5) * Z + d[1] * 3; for (const k of [-1, 1]) { const ex = cx + d[1] * 5 * k, ey = cy + d[0] * 5 * k; box(c, ex - 3, ey - 3, 6, 6, "#fff"); box(c, ex - 1 + d[0], ey - 1 + d[1], 3, 3, INK); } if (!go) txt(c, "밀어서 출발", A.W / 2, 120, 28, "#fff", INK);
      },
      down(x, y, id) { sx = x; sy = y; sid = id; }, move(x, y, id) { if (id !== sid) return; const dx = x - sx, dy = y - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy)); sx = x; sy = y; }, up() { sid = null; },
      key(k) { const m = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k]; if (m) turn(...m); }, bank: () => score
    };
  }});
