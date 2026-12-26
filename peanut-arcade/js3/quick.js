"use strict";
/* ───── 순발력 ───── */

game({id: "stack", kind: 0, name: "보물상자 쌓기", how: "움직이는 상자를 딱 맞춰 떨어뜨려요. 삐져나온 만큼 잘려요. 마구 누르면 안 떨어져요.", keys: "스페이스", fmt: v => v + "층",
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); cloud(c, 6, 8, .7); box(c, 0, 50, 96, 6, "#1f93c4"); [["#ff5a4e", 28, 40], ["#ffd23f", 30, 36], ["#25c9ba", 30, 36], ["#9a72e0", 46, 32]].forEach((b, i) => box(c, b[1], 40 - i * 11 - (i === 3 ? 3 : 0), b[2], 11, b[0], 2)); },
  start(A) {
    const h = 28, cols = ["#ff5a4e", "#ff9a3c", "#ffd23f", "#6fcf52", "#25c9ba", "#2f7de1", "#9a72e0", "#ff9ec1"], base = A.H - 90;
    let bl = [{x: A.W / 2 - 75, w: 150}], cur, combo = 0, cam = 0, falls = [], t = 0, dead = false, tap = -9, warn = -9, lock = false;
    const col = i => cols[i % cols.length];
    const next = () => { const n = bl.length, w = bl[n - 1].w, d = n % 2 ? 1 : -1; cur = {x: d > 0 ? Math.min(-w * .6, bl[n - 1].x - w - 45) : Math.max(A.W - w * .4, bl[n - 1].x + w + 45), w, v: d * Math.min(340, 140 + n * 6)}; };
    next(); A.hud("0층");
    const drop = () => {
      /* 연타 막기: 0.35초 안에 또 누르면 잠기고, 손을 0.6초 떼야 풀린다. 잠긴 동안 누르면 계속 미뤄진다 */
      if (dead) return; const fast = t - tap < (lock ? .6 : .35); tap = t; lock = fast; if (fast) { if (t - warn > .8) { warn = t; fx.pop("천천히!", A.W / 2, 90, "#fff", 26); sfx.bad(); } return; }
      const p = bl[bl.length - 1], n = bl.length, y = base - n * h + cam; let l = Math.max(p.x, cur.x), r = Math.min(p.x + p.w, cur.x + cur.w);
      if (r - l < 5) { dead = true; falls.push({x: cur.x, w: cur.w, y, v: 0, i: n}); sfx.lose(); fx.shake(9); A.end(n - 1); return; }
      if (Math.abs(cur.x - p.x) < Math.min(5, 2 + p.w * .06)) { combo++; l = p.x; r = p.x + p.w; if (combo >= 3) { const g = Math.min(14, 150 - p.w); l = clamp(l - g / 2, 0, A.W - p.w - g); r = l + p.w + g; } fx.pop(combo > 1 ? "딱! x" + combo : "딱!", A.W / 2, y - 20, "#ffd23f", 28); fx.burst((l + r) / 2, y + h, "#fff", 14); sfx.perfect(combo); }
      else { combo = 0; const left = cur.x < p.x; falls.push({x: left ? cur.x : r, w: Math.abs(cur.x - p.x), y, v: 0, i: n}); sfx.drop(); }
      bl.push({x: l, w: r - l}); A.hud(n + "층"); next();
    };
    return {
      update(dt) { t += dt; if (!dead) { cur.x += cur.v * dt; if (cur.x < -cur.w * .6 && cur.v < 0 || cur.x > A.W - cur.w * .4 && cur.v > 0) cur.v *= -1; } cam += (Math.max(0, (bl.length - 7) * h) - cam) * Math.min(1, dt * 6); falls = falls.filter(f => (f.v += 900 * dt, f.y += f.v * dt, f.y < A.H + 50)); },
      draw(c) {
        const k = clamp(bl.length / 60, 0, 1); box(c, 0, 0, A.W, A.H, `rgb(${255 - k * 200},${190 - k * 130},${160 - k * 20})`);
        for (let i = 0; i < 6; i++) cloud(c, (i * 97 + t * (8 + i * 3)) % (A.W + 90) - 80, ((i * 113 + cam * .5) % (A.H + 60)) - 40, 1.5);
        c.save(); c.translate(0, cam); sea(c, A.W, A.H + 40, base + h + 8, t * 1.5, 12); box(c, 60, base + h, A.W - 120, 12, "#96603a", 3); c.restore();
        const one = (x, y, w, i) => { box(c, x, y, w, h, col(i), 3); c.fillStyle = "rgba(255,255,255,.35)"; if (w > 10) c.fillRect(x + 4, y + 4, w - 8, 4); if (w > 34) box(c, x + w / 2 - 6, y + 9, 12, 11, "#fff8e7", 3); };
        bl.forEach((b, i) => one(b.x, base - i * h + cam, b.w, i)); falls.forEach(f => one(f.x, f.y, f.w, f.i)); if (!dead) one(cur.x, base - bl.length * h + cam, cur.w, bl.length);
      }, down: drop, key: k => k === "Space" && drop()
    };
  }});

game({id: "catch", kind: 0, name: "보물 받기", how: "40초 동안 배를 움직여 땅콩과 보석을 받아요. 폭탄을 받으면 5점이 깎여요.", keys: "← →",
  icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); sea(c, 96, 56, 46, 0, 5); boat(c, 48, 42, 26); spr(c, "nut", 20, 14, 16); spr(c, "gem", 48, 12, 16); spr(c, "bomb", 78, 18, 18); },
  start(A) {
    let x = A.W / 2, tx = x, left = 40, score = 0, sp = .5, it = [], t = 0, dir = {}, done = false; const Y = A.H - 74;
    const show = () => A.hud(score + "점", Math.ceil(left) + "초"); show();
    return {
      update(dt) {
        t += dt; if (done) return; left -= dt; const m = (dir.ArrowRight ? 1 : 0) - (dir.ArrowLeft ? 1 : 0); if (m) tx = clamp(x + m * 460 * dt, 34, A.W - 34); x += clamp(tx - x, -900 * dt, 900 * dt);
        sp -= dt; if (sp < 0) { const p = 1 - left / 40, r = Math.random(); sp = .55 - p * .27; it.push({n: r < .25 + p * .1 ? "bomb" : r < .38 + p * .08 ? "gem" : r < .6 ? "coin" : "nut", x: rnd(24, A.W - 24), y: -20, v: rnd(130, 190) + p * 170, r: rnd(-2, 2)}); }
        it = it.filter(o => { o.y += o.v * dt; if (o.y > Y - 22 && o.y < Y + 16 && Math.abs(o.x - x) < 42) { const g = {nut: 1, coin: 2, gem: 5, bomb: -5}[o.n]; score = Math.max(0, score + g); fx.pop((g > 0 ? "+" : "") + g, o.x, Y - 40, g > 0 ? "#ffd23f" : "#ff8a80", g === 5 || g < 0 ? 30 : 22); if (g < 0) { sfx.boom(); fx.shake(9); fx.burst(o.x, Y - 10, CORAL, 18); } else { sfx[o.n](); fx.burst(o.x, Y - 10, "#ffd23f", 6); } return false; } return o.y < A.H + 20; });
        show(); if (left <= 0) { done = true; A.end(score); }
      },
      draw(c) { box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, 300, 60, 26, "#ffe27a"); cloud(c, (t * 9) % 460 - 90, 80, 2); cloud(c, (t * 6 + 200) % 460 - 90, 160, 1.6); it.forEach(o => spr(c, o.n, o.x, o.y, o.n === "bomb" ? 38 : 34, {rot: Math.sin(t * 3 + o.r) * .3})); boat(c, x, Y + Math.sin(t * 4) * 2, 56); sea(c, A.W, A.H, Y + 26, t * 2, 14); },
      down(px) { tx = clamp(px, 34, A.W - 34); }, move(px) { tx = clamp(px, 34, A.W - 34); }, key(k) { dir[k] = 1; }, keyup(k) { dir[k] = 0; }
    };
  }});
/* 땅콩 선장이 탄 배 */
function boat(c, x, y, s) { const u = s / 28; spr(c, "cap", x, y - 9 * u, 20 * u); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 20 * u, y - 2 * u); c.lineTo(x + 20 * u, y - 2 * u); c.lineTo(x + 14 * u, y + 10 * u); c.lineTo(x - 14 * u, y + 10 * u); c.fill(); c.fillStyle = "#ff5a4e"; c.beginPath(); c.moveTo(x - 17 * u, y); c.lineTo(x + 17 * u, y); c.lineTo(x + 12.5 * u, y + 8 * u); c.lineTo(x - 12.5 * u, y + 8 * u); c.fill(); c.fillStyle = PAPER; c.fillRect(x - 16.5 * u, y, 33 * u, 2.4 * u); }

game({id: "bite", kind: 0, name: "지금이야 낚시", how: "찌가 쑥 들어가면 바로 눌러요. 다섯 번 평균이 기록이에요. 먼저 누르면 1초로 쳐요.", keys: "스페이스", low: true, fmt: v => (v / 1000).toFixed(3) + "초",
  icon(c) { box(c, 0, 0, 96, 56, "#ffe27a"); sea(c, 96, 56, 30, 0, 9); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 6); c.lineTo(56, 26); c.stroke(); box(c, 52, 22, 8, 7, "#ff5a4e", 2); box(c, 52, 28, 8, 7, "#fff", 2); txt(c, "!", 76, 18, 24, CORAL); spr(c, "fish", 30, 46, 20); },
  start(A) {
    let st = "wait", t = 0, wait = rnd(1.2, 3.4), at = 0, res = [], msg = "", T = 0, done = false, fish = 0; const show = () => A.hud(`${Math.min(5, res.length + 1)}/5번째`); show();
    const put = (ms, m) => { res.push(ms); msg = m; st = "res"; t = 0; };
    const press = ev => {
      if (done) return;
      if (st === "wait") { sfx.bad(); fx.shake(7); put(1000, "너무 빨랐어요!"); fish = 0; }
      else if (st === "go") { const now = ev && ev.timeStamp ? ev.timeStamp : performance.now(), ms = Math.round(clamp(now - at, 1, 1000)); fish = 1; sfx.reel(); sfx.small(); fx.burst(A.W / 2, 270, "#fff", 22); put(ms, (ms / 1000).toFixed(3) + "초"); }
    };
    return {
      /* 멈췄다 돌아오면 이번 판을 다시 잰다 */
      resume() { if (st === "go") { st = "wait"; t = 0; wait = rnd(1.2, 3); } },
      update(dt) {
        t += dt; T += dt; if (done) return;
        if (st === "wait" && t > wait) { st = "go"; t = 0; at = performance.now(); sfx.splash(); } else if (st === "go" && t > 1) put(1000, "놓쳤어요!"), fish = 0;
        else if (st === "res" && t > 1.1) { if (res.length >= 5) { done = true; A.end(Math.round(res.reduce((a, b) => a + b) / 5)); } else { st = "wait"; t = 0; wait = rnd(1.2, 3.4); fish = 0; show(); } }
      },
      draw(c) {
        const go = st === "go"; box(c, 0, 0, A.W, A.H, go ? "#ff5a4e" : "#ffe27a"); cloud(c, 30, 50, 2); cloud(c, 240, 90, 1.6); const y = 266 + (go ? 26 : Math.sin(T * 3) * 4);
        sea(c, A.W, A.H, 280, T, 30); boat(c, 70, 262 + Math.sin(T * 2) * 2, 70); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(88, 236); c.lineTo(178, 150); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(178, 150); c.lineTo(230, y - 14); c.stroke();
        if (go) { box(c, 205, 284, 50, 6, "#fff"); } else { box(c, 220, y - 16, 20, 16, "#ff5a4e", 3); box(c, 220, y - 2, 20, 14, "#fff", 3); }
        if (st === "res" && fish) spr(c, "fish", 230, 230 - Math.sin(Math.min(1, t) * 3) * 60, 64, {rot: -.6});
        if (go) txt(c, "지금!", A.W / 2, 90, 64, "#fff", INK); else if (st === "wait") txt(c, "기다려요…", A.W / 2, 110, 30); else txt(c, msg, A.W / 2, 100, 40, fish ? "#fff" : "#fff", INK);
        for (let i = 0; i < 5; i++) { const x = A.W / 2 - 120 + i * 60; box(c, x - 26, 424, 52, 34, res[i] ? (res[i] >= 1000 ? "#ffb7b0" : "#fff8e7") : "rgba(255,255,255,.3)", 3); if (res[i]) txt(c, (res[i] / 1000).toFixed(2), x, 442, 16); }
      }, down: (x, y, id, ev) => press(ev), key: (k, ev) => k === "Space" && press(ev)
    };
  }});
