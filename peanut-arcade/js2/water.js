"use strict";
/* ───── 물풍선 대작전 ─────
   칸마다 글자 하나: # 바위, b 상자, . 빈칸. 물풍선은 2.4초 뒤 네 방향으로 터진다 */
game({id: "water", kind: 6, duo: true, name: "물풍선 대작전", how: "물풍선을 놓고 얼른 피해요. 상자를 터뜨리면 아이템이 나와요. 물줄기에 상대가 갇히면 1승, 두 판을 먼저 이기면 승리!", keys: "땅콩 W A S D와 스페이스 · 문어 방향키와 엔터 (폰은 자기 쪽을 끌면 이동, 톡 치면 물풍선)", size: (w, h) => h > w ? [360, 580] : [600, 416], music: "splash",
  icon(c) { box(c, 0, 0, 96, 56, "#a8dd6a"); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2) box(c, x * 20 - 2, y * 20 - 2, 20, 20, "#97cf58"); box(c, 18, 18, 60, 20, "#9be7ea"); box(c, 38, 0, 20, 56, "#9be7ea"); spr(c, "balloon", 48, 28, 26); spr(c, "cap", 14, 42, 22); spr(c, "octo", 82, 14, 22); spr(c, "box", 82, 46, 20); spr(c, "box", 14, 10, 20); },
  start(A) {
    const C = A.port ? 9 : 13, L = A.port ? 13 : 9, Z = A.port ? 38 : 44, X0 = (A.W - C * Z) / 2, Y0 = (A.H - L * Z) / 2, D = [[1, 0], [-1, 0], [0, 1], [0, -1]], bot = A.vs === "bot"; const px = x => X0 + (x + .5) * Z, py = y => Y0 + (y + .5) * Z, id = (x, y) => y * C + x;
    let map, items, bal, wet, P, st, t, T = 0, win = [0, 0], last = -1, done = false, fall, fi; const keys = [new Set(), new Set()], fin = new Map();
    const inn = (x, y) => x >= 0 && y >= 0 && x < C && y < L, solid = (x, y) => !inn(x, y) || map[id(x, y)] !== ".", balAt = (x, y) => bal.find(b => b.x === x && b.y === y);
    const mk = () => {
      map = Array.from({length: C * L}, (_, i) => { const x = i % C, y = i / C | 0; return x % 2 && y % 2 ? "#" : Math.random() < .62 ? "b" : "."; }); const home = A.port ? [[C >> 1 & ~1, L - 1], [C >> 1 & ~1, 0]] : [[0, L >> 1 & ~1], [C - 1, L >> 1 & ~1]];
      home.forEach(([x, y]) => { for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (Math.abs(i) + Math.abs(j) < 3 && inn(x + i, y + j) && map[id(x + i, y + j)] === "b") map[id(x + i, y + j)] = "."; });
      items = {}; bal = []; wet = []; P = home.map(([x, y]) => ({x, y, n: 1, r: 1, v: 3.6, hit: 0, f: 1, go: 0, path: [], think: 0})); st = "ready"; t = 0; fin.clear(); fi = 0; fall = [];
      /* 오래 끌면 바깥부터 바위가 떨어진다 */
      for (let k = 0; k < Math.min(C, L) / 2 - 1; k++) { for (let x = k; x < C - k; x++) fall.push([x, k]); for (let y = k + 1; y < L - k; y++) fall.push([C - 1 - k, y]); for (let x = C - 2 - k; x >= k; x--) fall.push([x, L - 1 - k]); for (let y = L - 2 - k; y > k; y--) fall.push([k, y]); }
    }; mk(); vsHud(A, win);
    const at = o => [Math.round(o.x), Math.round(o.y)], put = p => { const o = P[p], [x, y] = at(o); if (st !== "go" || o.hit || balAt(x, y) || solid(x, y) || bal.filter(b => b.p === p).length >= o.n) return false; bal.push({x, y, p, r: o.r, t: 2.4}); sfx.put(); return true; };
    const reach = (b, f) => { f(b.x, b.y); for (const [dx, dy] of D) for (let i = 1; i <= b.r; i++) { const x = b.x + dx * i, y = b.y + dy * i; if (!inn(x, y) || map[id(x, y)] === "#") break; f(x, y); if (map[id(x, y)] === "b") break; } };
    const burst = b => { if (b.off) return; b.off = 1; const c = []; reach(b, (x, y) => c.push([x, y])); c.forEach(([x, y]) => { const k = id(x, y); wet.push({x, y, t: .42}); if (map[k] === "b") { map[k] = "."; fx.burst(px(x), py(y), "#96603a", 8); if (Math.random() < .42) items[k] = {n: pick(["balloon", "drop", "shoe", "balloon", "drop"]), t: .45}; } else if (items[k] && !(items[k].t > 0)) delete items[k]; const o = balAt(x, y); if (o && !o.off) burst(o); }); sfx.wave(); fx.shake(4); };
    /* 한 칸씩 걷기: 모퉁이에서는 저절로 줄을 맞춘다 */
    const walk = (o, dx, dy, d) => {
      const [cx, cy] = at(o), a = dx ? "x" : "y", b = dx ? "y" : "x", s = dx || dy, off = (dx ? cy : cx) - o[b], free = (x, y) => x === cx && y === cy || !solid(x, y) && !balAt(x, y); if (dx) o.f = dx; o.go = .1;
      const n = Math.round(o[a]) + s, clear = dx ? free(n, cy) : free(cx, n), pass = s > 0 ? o[a] < Math.round(o[a]) : o[a] > Math.round(o[a]); if (!clear && !pass) { /* 막혔으면 옆 칸이 열려 있는 쪽으로 비켜 준다 */ const e = -off; if (Math.abs(e) > .12) { const w = Math.sign(e), q = (dx ? free(cx, cy + w) && free(cx + dx, cy + w) : free(cx + w, cy) && free(cx + w, cy + dy)); if (q) o[b] += w * d; } return; }
      if (Math.abs(off) > .02) { const m = Math.min(Math.abs(off), d); o[b] += Math.sign(off) * m; d -= m * .5; } o[a] += s * d; if (!clear && (o[a] - Math.round(o[a])) * s > 0) o[a] = Math.round(o[a]);
    };
    /* 로봇: 젖을 칸을 셈하고, 안전한 칸으로 피하거나 상자·아이템·상대 쪽으로 간다 */
    const risk = extra => { const m = new Map(); [...bal, ...(extra ? [extra] : [])].sort((a, b) => a.t - b.t).forEach(b => { const w = m.has(id(b.x, b.y)) ? Math.min(b.t, m.get(id(b.x, b.y))) : b.t; reach(b, (x, y) => { const k = id(x, y); if (!m.has(k) || m.get(k) > w) m.set(k, w); }); }); wet.forEach(w => m.set(id(w.x, w.y), 0)); return m; };
    const bfs = (sx, sy, v, m, goal) => { const seen = new Map([[id(sx, sy), null]]), Q = [[sx, sy, 0]]; while (Q.length) { const [x, y, n] = Q.shift(); if (goal(x, y, n)) { const p = []; let k = id(x, y); while (k !== null) { p.unshift([k % C, k / C | 0]); k = seen.get(k); } return p.slice(1); } for (const [dx, dy] of D) { const a = x + dx, b = y + dy, k = id(a, b); if (!inn(a, b) || seen.has(k) || solid(a, b) || balAt(a, b)) continue; const w = m.get(k), at_ = (n + 1) / v; if (w !== undefined && at_ > w - .35 && at_ - 1 / v < w + .5) continue; seen.set(k, id(x, y)); Q.push([a, b, n + 1]); } } return null; };
    const brain = (me, dt) => {
      const o = P[me], e = P[1 - me];
      const [x, y] = at(o), mid = Math.abs(o.x - x) < .08 && Math.abs(o.y - y) < .08; o.think -= dt; if (mid && (o.think <= 0 || !o.path.length)) {
        o.think = .22; const m = risk(), safe = (a, b) => !m.has(id(a, b)); if (!safe(x, y)) o.path = bfs(x, y, o.v, m, safe) || []; else {
          const [ex, ey] = at(e), box_ = D.some(([a, b]) => inn(x + a, y + b) && map[id(x + a, y + b)] === "b"), line = (() => { let h = false; reach({x, y, r: o.r}, (a, b) => { if (Math.abs(a - ex) + Math.abs(b - ey) < 1) h = true; }); return h; })();
          if ((box_ && Math.random() < .8 || line) && !balAt(x, y) && bal.filter(b => b.p === me).length < o.n) { const f = {x, y, r: o.r, t: 2.4}, m2 = risk(f), p = bfs(x, y, o.v, m2, (a, b) => !m2.has(id(a, b))); if (p && p.length / o.v < 1.8 && put(me)) { o.path = p; return; } }
          let p = bfs(x, y, o.v, m, (a, b, n) => n < 9 && items[id(a, b)] && safe(a, b)); if (!p) p = bfs(x, y, o.v, m, (a, b, n) => n > 0 && safe(a, b) && (D.some(([i, j]) => inn(a + i, b + j) && map[id(a + i, b + j)] === "b") || Math.abs(a - ex) + Math.abs(b - ey) < 2)); o.path = p ? p.slice(0, 3) : []; } }
      if (o.path.length) { const [a, b] = o.path[0]; if (Math.abs(o.x - a) < .07 && Math.abs(o.y - b) < .07) { o.x = a; o.y = b; o.path.shift(); return; } const k = o.v * dt, dx = a - o.x, dy = b - o.y; if (balAt(a, b) && (a !== x || b !== y) || solid(a, b)) { o.path = []; return; } if (Math.abs(dx) > .02) { o.x += Math.sign(dx) * Math.min(k, Math.abs(dx)); o.f = Math.sign(dx); } else o.y += Math.sign(dy) * Math.min(k, Math.abs(dy)); o.go = .1; }
    };
    const way = {KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0]};
    return {
      update(dt) {
        t += dt; T += dt; if (st === "ready") { if (t > 1.4) { st = "go"; t = 0; sfx.go(); } return; } if (st === "end") { wet = wet.filter(w => (w.t -= dt) > 0); if (t > 2.2 && !done) mk(); return; }
        P.forEach((o, p) => { o.go -= dt; if (bot && p) return brain(p, dt); const k = [...keys[p]].at(-1); let d = k ? way[k].slice(1) : null; if (!d) for (const f of fin.values()) if (f.p === p && f.d) d = f.d; if (d) walk(o, d[0], d[1], o.v * dt); });
        bal.forEach(b => { b.t -= dt; if (b.t <= 0) burst(b); }); bal = bal.filter(b => !b.off); wet = wet.filter(w => (w.t -= dt) > 0); for (const k in items) items[k].t -= dt;
        P.forEach((o, p) => { const [x, y] = at(o), k = id(x, y), q = items[k]; if (q && !(q.t > 0)) { delete items[k]; if (q.n === "balloon") o.n = Math.min(6, o.n + 1); else if (q.n === "drop") o.r = Math.min(7, o.r + 1); else o.v = Math.min(6.2, o.v + .6); sfx.item(); fx.pop({balloon: "풍선 +1", drop: "물줄기 +1", shoe: "빨라졌다"}[q.n], px(x), py(y) - 14, "#fff", 18); } if (wet.some(w => w.t > .08 && Math.abs(w.x - o.x) < .62 && Math.abs(w.y - o.y) < .62)) o.hit = 1; });
        if (t > 60) { const n = Math.floor((t - 60) / .32); if (fi === 0 && n > 0) sfx.warn(); while (fi < n && fi < fall.length) { const [x, y] = fall[fi++], k = id(x, y); map[k] = "#"; delete items[k]; bal = bal.filter(b => b.x !== x || b.y !== y); sfx.drop(); P.forEach(o => { const [a, b] = at(o); if (a === x && b === y) o.hit = 1; }); } }
        if (P[0].hit || P[1].hit) { last = P[0].hit && P[1].hit ? -1 : P[0].hit ? 1 : 0; st = "end"; t = 0; fx.shake(9); sfx.splash(); if (last < 0) sfx.bad(); else { win[last]++; vsHud(A, win); sfx.goal(); if (win[last] >= 2) { done = true; A.win(last, `${win[0]} : ${win[1]}`); } } }
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#1f93c4"); if (A.port) box(c, 0, 0, A.W, 24, TEAM[1]), box(c, 0, A.H - 24, A.W, 24, TEAM[0]); box(c, X0 - 5, Y0 - 5, C * Z + 10, L * Z + 10, "#f2d793", 3); for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) box(c, X0 + x * Z, Y0 + y * Z, Z, Z, (x + y) % 2 ? "#97cf58" : "#a8dd6a");
        wet.forEach(w => { const k = Math.min(1, w.t * 6), s = Z * (.62 + k * .38); box(c, px(w.x) - s / 2, py(w.y) - s / 2, s, s, "#4cc9e8"); box(c, px(w.x) - s * .3, py(w.y) - s * .3, s * .6, s * .6, "#d9f7fa"); });
        for (const k in items) { const q = items[k], x = px(k % C), y = py(k / C | 0) + Math.sin(T * 5 + +k) * 2; if (q.t > 0) continue; disc(c, x, y, Z * .42, PAPER, 2.5); spr(c, q.n, x, y, Z * .7); }
        for (let i = 0; i < C * L; i++) { const m = map[i]; if (m === ".") continue; const x = px(i % C), y = py(i / C | 0); if (m === "b") spr(c, "box", x, y, Z * 1.08); else { box(c, x - Z / 2 + 1, y - Z / 2 + 1, Z - 2, Z - 2, "#7b88a3", 2.5); box(c, x - Z / 2 + 5, y - Z / 2 + 5, Z - 10, Z * .42, "#c6d0e0"); } }
        bal.forEach(b => spr(c, "balloon", px(b.x), py(b.y), Z * (1 + Math.sin(T * (b.t < .8 ? 26 : 9)) * .09)));
        [...P.keys()].sort((a, b) => P[a].y - P[b].y).forEach(p => { const o = P[p], x = px(o.x), y = py(o.y) - 4 - (o.go > 0 ? Math.abs(Math.sin(T * 14)) * 4 : 0); c.fillStyle = "rgba(42,27,46,.25)"; c.fillRect(px(o.x) - Z * .3, py(o.y) + Z * .34, Z * .6, 5); disc(c, px(o.x), py(o.y) + Z * .38, 0, INK); if (o.hit && st === "end") { const s = 1 + Math.sin(T * 8) * .05; spr(c, face(A, p), px(o.x), py(o.y), Z * .8, {rot: Math.sin(T * 5) * .3}); c.globalAlpha = .55; disc(c, px(o.x), py(o.y), Z * .62 * s, "#4cc9e8", 3); c.globalAlpha = 1; disc(c, px(o.x) - Z * .2, py(o.y) - Z * .26, 5, "#fff"); } else spr(c, face(A, p), x, y, Z * 1.05, {flip: o.f < 0, rot: A.port && p && !bot ? Math.PI : 0}); });
        if (st === "ready" || st === "end" || t > 57 && t < 60) [0, 1].forEach(p => { const s = st === "ready" ? "준비…" : st === "end" ? last < 0 ? "둘 다 풍덩!" : ["땅콩이 이겼다!", bot ? "로봇이 이겼다!" : "문어가 이겼다!"][last] : "바위가 떨어져요!"; if (A.port) seat(A, c, p, () => txt(c, s, 0, 0, st === "go" ? 24 : 36, st === "end" ? "#ffd23f" : "#fff", INK)); else if (!p) txt(c, s, A.W / 2, A.H / 2, 46, st === "end" ? "#ffd23f" : "#fff", INK); });
        if (A.port) [0, 1].forEach(p => pips(c, win[p], 2, A.W / 2, p ? 5 : A.H - 19)); for (const f of fin.values()) if (f.far) { c.globalAlpha = .35; disc(c, f.ox, f.oy, 30, PAPER, 3); c.globalAlpha = .7; disc(c, f.ox + (f.d ? f.d[0] * 18 : 0), f.oy + (f.d ? f.d[1] * 18 : 0), 14, TEAM[f.p], 3); c.globalAlpha = 1; }
      },
      /* 폰: 끌면 그 방향으로 걷고, 톡 치면 물풍선 */
      down(x, y, i) { const p = side(A, x, y); if ([...fin.values()].some(f => f.p === p)) put(p); fin.set(i, {p, ox: x, oy: y, d: null, far: false}); },
      move(x, y, i) { const f = fin.get(i); if (!f) return; const dx = x - f.ox, dy = y - f.oy, m = Math.hypot(dx, dy); if (m < 12) return; f.far = true; f.d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; if (m > 34) { f.ox = x - dx / m * 34; f.oy = y - dy / m * 34; } },
      up(i) { const f = fin.get(i); fin.delete(i); if (f && !f.far && ![...fin.values()].some(q => q.p === f.p)) put(f.p); },
      key(k) { if (way[k]) keys[bot ? 0 : way[k][0]].add(k); else if (k === "Space") put(0); else if (k === "Enter" || k === "NumpadEnter") put(bot ? 0 : 1); }, keyup(k) { keys.forEach(s => s.delete(k)); }, resume() { fin.clear(); }
    };
  }});
