"use strict";
/* ───── 수박 대포 ─────
   번갈아 각도와 힘을 정해 언덕 너머로 과일을 쏜다. 한 화면을 둘이 같이 보므로 가로든 세로든 땅콩은 왼쪽, 문어는 오른쪽 (lr) */
{
  const LANDS = [ // 하늘, 먼 산, 풀, 흙, 흙 점
    ["#9be7ea", "#7fd3d2", "#6fcf52", "#96603a", "#7d4c2c"], ["#ffd9a0", "#ffbf86", "#ffd23f", "#d99a4e", "#bf7f38"],
    ["#2b3a78", "#36498f", "#5bc08a", "#5a4a78", "#483a63"], ["#cfe8f7", "#b4d6ec", "#ffffff", "#7b88a3", "#65728c"]];
  /* 과일마다 r 파이는 반지름, d 바로 맞았을 때 깎이는 체력 */
  const FRUIT = {one: {r: 24, d: 36}, three: {r: 17, d: 20}, big: {r: 42, d: 52}, hop: {r: 0, d: 0}}, ITEMS = [["three", "귤 세 발"], ["big", "큰 수박"], ["hop", "순간 이동"]];
  const HP = 100, TURN = 15, LAST = 30, STEP = 1 / 120, RAD = Math.PI / 180;

  function fruit(c, k, x, y, rot) {
    if (k === "hop") { spr(c, "star", x, y, 26, {rot}); return; } if (k === "three") { disc(c, x, y, 6, "#ff9a3c", 2); box(c, x - 1, y - 7, 3, 3, "#2f8a3a"); return; }
    const r = k === "big" ? 14 : 8; c.save(); c.translate(x, y); c.rotate(rot); disc(c, 0, 0, r, "#4fb04a", 2); c.beginPath(); c.arc(0, 0, r - 1, 0, 7); c.clip(); for (const u of [-.62, 0, .62]) box(c, u * r - r * .12, -r, r * .24, r * 2, "#22662c"); c.restore();
  }

  game({id: "melon", kind: 6, duo: true, lr: true, music: "arcade", name: "수박 대포", how: "번갈아 언덕 너머로 수박을 쏘아요. 화면을 뒤로 당겼다 놓으면 발사! 각도와 힘, 바람을 보고 조절해요. 아이템은 한 번씩 쓸 수 있어요. 상대 체력을 0으로 만들거나 물에 빠뜨리면 승리!", keys: "왼쪽·오른쪽 이동, 위·아래 각도, 스페이스를 길게 눌러 힘 모으기, 1 2 3 아이템", size: (w, h) => h > w ? [360, Math.round(clamp(360 * h / w, 540, 700))] : [600, 360],
    icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); [30, 34, 40, 34, 26, 18, 14, 18, 26, 34, 38, 34].forEach((h, i) => { const y = 56 - [16, 16, 18, 24, 31, 35, 35, 31, 24, 18, 16, 16][i]; box(c, i * 8, y, 8, 40, "#96603a"); box(c, i * 8, y, 8, 5, "#6fcf52"); }); spr(c, "cap", 13, 30, 22); spr(c, "octo", 83, 30, 22, {flip: true}); for (const [x, y] of [[28, 18], [37, 11]]) disc(c, x, y, 2, "#fff"); fruit(c, "one", 51, 9, .5); },
    start(A) {
      const W = A.W, H = A.H, bot = A.vs === "bot", PH = 64, F = H - PH, WL = F - 20, G = 320, VM = Math.sqrt(G * 1.3 * W), WK = W * .012, land = pick(LANDS), h = new Float32Array(W + 1);
      const FUEL = W * .12, bx = A.port ? [[8, 46], [58, 46], [110, 80], [193, 80], [276, 80]] : [[12, 62], [80, 62], [156, 142], [304, 142], [452, 142]], btn = i => [bx[i][0], F + 8, bx[i][1], 48];
      let turn = 0, me = ri(0, 1), st = "show", t = 0, T = 0, wind = 0, left = TURN, shots = [], booms = [], item = "one", drag = null, charge = null, keys = new Set(), walk = null, fuel = FUEL, plan = null, say = "", done = false, err = 15, used = 0, over = -1;
      const P = [0, 1].map(p => ({x: Math.round(W * (p ? 1 - rnd(.11, .2) : rnd(.11, .2))), y: 0, vy: 0, hp: HP, show: HP, a: p ? 130 : 50, f: 0, items: {three: 1, big: 1, hop: 1}, last: null, hurt: 0}));

      /* 땅 만들기: 가운데 산, 골짜기, 물결 언덕 가운데 하나 */
      { const base = WL - (A.port ? 105 : 72), kind = ri(0, 2), top = A.port ? rnd(90, 160) : rnd(60, 105), c1 = rnd(.42, .58), a1 = rnd(0, 6), a2 = rnd(0, 6);
        for (let x = 0; x <= W; x++) { const u = x / W, m = Math.exp(-(((u - c1) / .13) ** 2)); let y = base + Math.sin(u * 9 + a1) * 13 + Math.sin(u * 21 + a2) * 5; if (kind === 0) y -= top * m; else if (kind === 1) y += 32 * Math.exp(-(((u - c1) / .17) ** 2)) - 34 * (Math.exp(-(((u - .3) / .08) ** 2)) + Math.exp(-(((u - .7) / .08) ** 2))); else y -= top * .55 * (Math.exp(-(((u - .38) / .07) ** 2)) + Math.exp(-(((u - .62) / .07) ** 2))); h[x] = y; }
        for (const q of P) { const y = h[q.x]; for (let d = -34; d <= 34; d++) { const x = q.x + d, k = clamp((34 - Math.abs(d)) / 16, 0, 1); if (x >= 0 && x <= W) h[x] = h[x] * (1 - k) + y * k; } }
        for (let x = 0; x <= W; x++) { const e = Math.min(x, W - x); if (e < 16) h[x] = Math.max(h[x], h[x] + (F + 6 - h[x]) * (1 - e / 16) ** 1.5); }
        for (const q of P) q.y = h[q.x]; }
      const ground = x => h[clamp(Math.round(x), 0, W)], dir = p => P[1 - p].x >= P[p].x ? 1 : -1, elev = a => a <= 90 ? a : 180 - a, blow = () => { const w = wind; do wind = ri(-5, 5); while (wind === w); }, hud = () => vsHud(A, P.map(q => Math.ceil(q.hp)));
      const human = () => st === "aim" && !(bot && me === 1), muzzle = (q, a) => [q.x + Math.cos(a * RAD) * 26, q.y - 16 - Math.sin(a * RAD) * 26];
      const begin = first => { if (!first) { me = 1 - me; turn++; } if (turn % 2 === 0) blow(); st = "show"; t = 0; left = TURN; item = "one"; fuel = FUEL; drag = charge = plan = walk = null; const q = P[me]; if ((q.a <= 90 ? 1 : -1) !== dir(me)) q.a = 180 - q.a; say = turn === 16 ? "이제부터 더 세져요!" : turn === LAST - 2 ? "마지막 한 번씩!" : `${who(A, me)} 차례`; sfx.go(); };

      /* 한 칸 나아가기. 땅이나 상대에 닿으면 [무엇, x, y] */
      const step = s => { s.vx += wind * WK * STEP; s.vy += G * STEP; s.x += s.vx * STEP; s.y += s.vy * STEP; s.t += STEP; for (const [i, q] of P.entries()) if ((i !== s.p || s.t > .3) && s.k !== "hop" && Math.hypot(s.x - q.x, s.y - q.y + 13) < 16) return "hit"; if (s.x < -30 || s.x > W + 30) return "out"; if (s.y > WL && ground(s.x) > WL) return "sea"; if (s.y >= ground(s.x) && s.x >= 0 && s.x <= W) return "land"; return s.y > F + 20 ? "out" : ""; };
      const mk = (p, a, pw, k) => { const [x, y] = muzzle(P[p], a), v = VM * pw / 100; return {p, k, x, y, vx: Math.cos(a * RAD) * v, vy: -Math.sin(a * RAD) * v, t: 0}; };
      const fire = pw => { const q = P[me], a = Math.round(q.a), f = Math.round(pw); drag = charge = walk = null; st = "fly"; t = 0; q.last = {a, f, tr: []}; if (item !== "one") q.items[item] = 0; shots = item === "three" ? [-6, 0, 6].map((d, i) => ({...mk(me, clamp(a + d, 0, 180), f, item), wait: i * .16})) : [{...mk(me, a, f, item), wait: 0}]; q.kick = 1; };
      const boom = (x, y, k) => {
        const {r, d} = FRUIT[k], more = turn >= 16 ? 1.5 : 1; booms.push({x, y, r, t: 0}); sfx.boom(); if (k !== "three") sfx.splash(); fx.shake(r / 4); fx.burst(x, y, k === "three" ? "#ff9a3c" : "#ff5a6e", r); fx.burst(x, y, INK, 7);
        for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(W, x + r); i++) { const e = Math.sqrt(r * r - (i - x) ** 2), up = Math.max(h[i], y - e), dn = y + e; if (dn > up) h[i] = Math.min(F + 8, h[i] + dn - up); }
        P.forEach((q, i) => { const s = Math.hypot(x - q.x, y - q.y + 13), n = Math.round(d * more * clamp(1 - Math.max(0, s - 16) / (r + 8), 0, 1)); if (n < 1) return; q.hp = Math.max(0, q.hp - n); q.hurt = .6; fx.pop(`-${n}`, clamp(q.x, 24, W - 24), q.y - 46, i === me ? "#c6d0e0" : "#ffd23f", n > 25 ? 30 : 22); }); hud();
      };
      const land_ = (s, how) => { if (s.k === "hop") { const q = P[s.p], x = clamp(Math.round(s.x), 24, W - 24); if ((how === "land") && ground(x) < WL - 6) { fx.burst(q.x, q.y - 14, "#ffd23f", 14); q.x = x; q.y = h[x]; q.vy = 0; fx.burst(x, q.y - 14, "#ffd23f", 20); sfx.spring(); } else { say = "이동 실패"; sfx.bad(); } } else if (how === "sea") { sfx.splash(); fx.burst(s.x, WL, "#fff", 16); } else if (how !== "out") boom(s.x, s.y, s.k); };

      /* 로봇: 여러 각도와 힘을 머릿속으로 쏘아 보고 가장 가까운 것을 고른 뒤 조금 빗나가게 한다 */
      const think = () => {
        const best = []; for (const e of [40, 48, 56, 64, 72]) { const a = dir(1) > 0 ? e : 180 - e; let b = null; for (let f = 24; f <= 100; f += 2) { const s = mk(1, a, f, "one"); let r; while (!(r = step(s)) && s.t < 6); const d = Math.hypot(s.x - P[0].x, s.y - P[0].y + 13) + (r === "out" ? 200 : 0) + (Math.abs(s.x - P[1].x) < 40 ? 200 : 0); if (!b || d < b.d) b = {d, a, f}; } best.push(b); }
        best.sort((x, y) => x.d - y.d); const b = best[best[1].d < 24 ? ri(0, 1) : 0], g = () => rnd(-1, 1) + rnd(-.6, .6); if (b.d > 60 && P[1].items.hop && used > 1 && Math.random() < .5) item = "hop"; else if (used > 1 && Math.random() < .4) item = ["three", "big"].find(k => P[1].items[k]) || "one"; plan = {a: clamp(b.a + g() * err * .3, 5, 175), f: clamp(b.f + g() * err, 15, 100), from: P[1].a}; err = Math.max(4.5, err * .84); used++;
      };
      const choose = i => { const k = ITEMS[i][0]; if (!human() || !P[me].items[k]) { if (human()) sfx.bad(); return; } item = item === k ? "one" : k; sfx.item(); };
      const go = (p, d, dt) => { const q = P[p]; if (fuel <= 0) return; const n = clamp(q.x + d * dt * 46, 24, W - 24); if (h[Math.round(n)] < q.y - 9 || h[clamp(Math.round(n + d * 8), 0, W)] < q.y - 24 || h[Math.round(n)] > WL - 4) return; fuel -= Math.abs(n - q.x); q.x = n; q.y = Math.min(q.y, h[Math.round(n)]); q.roll = (q.roll || 0) + d * dt * 6; };
      blow(); begin(true); hud();

      function cart(c, p) {
        const q = P[p], x = q.x + (q.hurt > 0 ? Math.sin(T * 50) * 3 : 0), y = q.y + (q.sink || 0), a = q.a, k = (q.kick || 0) * 5, sl = clamp(Math.atan2(ground(q.x + 9) - ground(q.x - 9), 18), -.5, .5), fl = a > 90;
        c.save(); c.translate(x, y - 16); c.rotate(-a * RAD); box(c, -2 - k, -6, 29, 12, q.hp ? "#7b88a3" : "#5a5f6c", 2.5); box(c, 22 - k, -8, 6, 16, "#c6d0e0", 2.5); c.restore();
        c.save(); c.translate(x, y); c.rotate(sl); spr(c, face(A, p), 0, -22, 32, {flip: fl, rot: q.hp <= 0 ? 1.4 : 0}); box(c, -17, -14, 34, 9, TEAM[p], 2.5); for (const w of [-10, 10]) { disc(c, w, -4, 5.5, "#5f3620", 2); c.save(); c.translate(w, -4); c.rotate(q.roll || 0); box(c, -3, -.8, 6, 1.6, "#ffd23f"); c.restore(); } c.restore();
      }
      return {
        update(dt) {
          t += dt; T += dt; booms = booms.filter(b => (b.t += dt) < .4);
          P.forEach((q, p) => { q.hurt = Math.max(0, q.hurt - dt); q.kick = Math.max(0, (q.kick || 0) - dt * 5); q.show += (q.hp - q.show) * Math.min(1, dt * 6); const g = ground(q.x); if (q.y < g) { q.vy += 700 * dt; q.y = Math.min(g, q.y + q.vy * dt); } else { q.y = g; q.vy = 0; } if (q.y > WL + 1 && !q.wet) { q.wet = true; q.hp = 0; sfx.splash(); fx.burst(q.x, WL, "#fff", 30); fx.pop("풍덩!", q.x, WL - 40, "#fff", 28); hud(); } if (q.wet) q.sink = Math.min(16, (q.sink || 0) + dt * 14); });
          if (done) return;
          if (st === "show") { if (t > (turn ? .9 : 1.3)) { st = "aim"; t = 0; if (bot && me === 1) think(); } return; }
          if (st === "aim") {
            const q = P[me]; if (plan) { const u = clamp(t / .9, 0, 1); q.a = plan.from + (plan.a - plan.from) * u; plan.now = plan.f * clamp((t - .5) / .8, 0, 1); if (t > 1.5) { q.a = plan.a; fire(plan.f); } return; }
            const w = walk ? walk.d : keys.has("ArrowLeft") ? -1 : keys.has("ArrowRight") ? 1 : 0; if (w && !drag && !charge) go(me, w, dt); const v = keys.has("ArrowUp") ? 1 : keys.has("ArrowDown") ? -1 : 0; if (v && !drag) q.a = clamp(q.a + v * dir(me) * dt * 42, 0, 180);
            if (charge) { charge.v += charge.s * dt * 62; if (charge.v >= 100) { charge.v = 100; charge.s = -1; } if (charge.v <= 0) { charge.v = 0; charge.s = 1; } }
            const b = Math.ceil(left); left -= dt; if (left < 5 && Math.ceil(left) !== b && left > 0) sfx.tick(); if (left <= 0) { const f = drag ? drag.f : charge ? charge.v : 0; if (f >= 8) fire(f); else { say = "시간 끝!"; sfx.bad(); st = "wait"; t = 0; drag = charge = walk = null; } } return;
          }
          if (st === "fly") {
            for (const s of shots) { if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) sfx.pop(); if (s.wait > 0) continue; } else if (!s.go) sfx.pop(); s.go = 1; s.acc = (s.acc || 0) + dt; while (s.acc >= STEP && !s.end) { s.acc -= STEP; const r = step(s); if (shots.length < 2 || s === shots[1]) { const tr = P[me].last.tr; s.n = (s.n || 0) + 1; if (s.n % 9 === 0) tr.push(s.x, s.y); } if (r) { s.end = 1; land_(s, r); } else if (s.t > 9) s.end = 1; } }
            shots = shots.filter(s => !s.end); if (!shots.length) { st = "wait"; t = 0; } return;
          }
          if (st === "wait" && t > 1) { const d = P.map(q => q.hp <= 0); if (d[0] || d[1]) { over = d[0] && d[1] ? me : d[0] ? 1 : 0; st = "end"; t = 0; sfx.goal(); fx.burst(P[over].x, P[over].y - 20, "#ffd23f", 34); } else if (turn >= LAST - 1 && turn % 2 && P[0].hp !== P[1].hp) { over = P[0].hp > P[1].hp ? 0 : 1; st = "end"; t = 0; sfx.goal(); } else begin(); return; }
          if (st === "end" && t > 1) { done = true; A.win(over, P[1 - over].wet ? "물에 풍덩!" : P[over].hp > 0 ? P[1 - over].hp > 0 ? `체력 ${P[0].hp} : ${P[1].hp}` : `남은 체력 ${Math.ceil(P[over].hp)}` : "마지막 한 방!"); }
        },
        draw(c) {
          box(c, 0, 0, W, F, land[0]); const night = land === LANDS[2]; if (night) for (let i = 0; i < 26; i++) box(c, (i * 97) % W, (i * 53) % (F * .6), 3, 3, i % 3 ? "#fff" : "#ffd23f"); else { cloud(c, (T * 4 + 40) % (W + 60) - 50, F * .28, 1); cloud(c, (T * 3 + W * .62) % (W + 60) - 50, F * .18, 1.3); } disc(c, W * .8, F * .3, 17, night ? "#fff1b8" : "#ffd23f");
          c.fillStyle = land[1]; for (let x = 0; x < W; x += 12) { const y = WL - 88 - Math.sin(x / W * 7 + 1) * 24 - Math.sin(x / W * 17) * 8; c.fillRect(x, y, 13, F - y); }
          box(c, 0, WL, W, F - WL, "#27b3c9"); for (let x = 0; x < W; x += 24) box(c, x, WL + (Math.floor(x / 24 + T * 2) % 2 ? 2 : 0), 24, 3, "#9be7ea");
          for (let x = 0; x < W; x += 4) { const y = Math.round(h[x + 2] / 2) * 2; if (y >= F) continue; box(c, x, y, 5, F - y, land[3]); if ((x * 7) % 44 < 8) box(c, x, y + 20 + (x * 13) % 40, 4, 4, land[4]); box(c, x, y - 2, 5, 3, INK); box(c, x, y + 1, 5, 6, land[2]); }
          box(c, 0, WL + 7, W, F - WL - 7, "rgba(39,179,201,.45)");
          const q = P[me], hu = st === "aim", f = drag ? drag.f : charge ? charge.v : plan ? plan.now || 0 : 0;
          if (hu && q.last && !plan) { c.globalAlpha = .6; const tr = q.last.tr; for (let i = 0; i < tr.length; i += 2) disc(c, tr[i], tr[i + 1], 2, night ? "#fff" : INK); c.globalAlpha = 1; }
          if (hu) { /* 각도기 */
            const s = q.a <= 90 ? 1 : -1, R = 50, y = q.y - 16; c.save(); c.translate(q.x, y); c.fillStyle = "rgba(255,248,231,.75)"; c.beginPath(); c.moveTo(0, 0); s > 0 ? c.arc(0, 0, R, -Math.PI / 2, 0) : c.arc(0, 0, R, Math.PI, Math.PI * 1.5); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); for (let d = 0; d <= 90; d += 10) { const u = Math.cos(d * RAD) * s, v = -Math.sin(d * RAD), l = d % 30 ? 6 : 10; c.lineWidth = d % 30 ? 1.5 : 2.5; c.beginPath(); c.moveTo(u * R, v * R); c.lineTo(u * (R - l), v * (R - l)); c.stroke(); } c.fillStyle = "rgba(255,210,63,.75)"; c.beginPath(); c.moveTo(0, 0); const e = elev(q.a) * RAD; s > 0 ? c.arc(0, 0, R - 12, -e, 0) : c.arc(0, 0, R - 12, Math.PI, Math.PI + e); c.fill(); c.restore();
            if (f) { const g = mk(me, Math.round(q.a), Math.round(f), "one"); for (let i = 0; i < 46; i++) { g.vy += G * STEP; g.vx += wind * WK * STEP; g.x += g.vx * STEP; g.y += g.vy * STEP; if (i % 7 === 6) disc(c, g.x, g.y, 3.4 - i * .03, "#fff", 1.5); } }
          }
          cart(c, 0); cart(c, 1); if (hu || st === "show") { const y = q.y - 58 - Math.abs(Math.sin(T * 5)) * 7 - (hu ? 26 : 0); c.fillStyle = "#ffd23f"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.x - 9, y); c.lineTo(q.x + 9, y); c.lineTo(q.x, y + 11); c.closePath(); c.fill(); c.stroke(); }
          for (const s of shots) if (s.go) { fruit(c, s.k, s.x, s.y, s.t * 7); if (s.y < 40) { const x = clamp(s.x, 14, W - 14); c.fillStyle = "#ff5a4e"; c.beginPath(); c.moveTo(x, 62); c.lineTo(x - 8, 74); c.lineTo(x + 8, 74); c.fill(); } }
          for (const b of booms) { const u = b.t / .4; c.globalAlpha = 1 - u; disc(c, b.x, b.y, b.r * (.6 + u * .6), "#ff8a9a"); disc(c, b.x, b.y, b.r * (.3 + u * .5), "#fff1b8"); c.globalAlpha = 1; }
          if (drag && drag.f >= 1) { c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(drag.x, drag.y); c.lineTo(drag.u, drag.v); c.stroke(); c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.stroke(); disc(c, drag.x, drag.y, 6, "#fff", 2.5); disc(c, drag.u, drag.v, 11, "#ff5a4e", 3); }

          /* 위쪽: 체력, 바람, 남은 시간 */
          const bw = A.port ? 118 : 190; P.forEach((o, p) => { const x = p ? W - 10 - bw : 10; box(c, x, 10, bw, 20, PAPER, 3); const n = (bw - 6) * o.show / HP; box(c, p ? x + bw - 3 - n : x + 3, 13, n, 14, o.hp > 30 ? TEAM[p] : Math.floor(T * 4) % 2 ? "#ffd23f" : TEAM[p]); txt(c, `${who(A, p)} ${Math.ceil(o.hp)}`, x + bw / 2, 21, 13, INK, "#fff"); });
          { const x = W / 2; box(c, x - 46, 8, 92, 40, PAPER, 3); txt(c, wind ? `바람 ${Math.abs(wind)}` : "바람 없음", x, wind ? 21 : 29, 13); if (wind) { const l = 8 + Math.abs(wind) * 5, s = Math.sign(wind); box(c, x - l, 33, l * 2, 5, "#2f7de1"); c.fillStyle = "#2f7de1"; c.beginPath(); c.moveTo(x + s * (l + 9), 35.5); c.lineTo(x + s * (l - 2), 28); c.lineTo(x + s * (l - 2), 43); c.fill(); } }
          if (hu && !plan) { disc(c, W / 2, 68, 15, left < 5 ? "#ff5a4e" : PAPER, 3); txt(c, String(Math.max(0, Math.ceil(left))), W / 2, 69, 16, left < 5 ? "#fff" : INK); }
          if (hu) { const w = 156, y = A.port ? 108 : 58, X = A.port ? W / 2 - w / 2 : me === (P[0].x < P[1].x ? 0 : 1) ? 10 : W - w - 10; box(c, X, y - 18, w, 46, PAPER, 3); txt(c, `${Math.round(elev(q.a))}°`, X + 36, y, 22); txt(c, `힘 ${Math.round(f)}`, X + 108, y, 20, "#c2323a"); if (q.last && !plan) txt(c, `지난번 ${Math.round(elev(q.last.a))}°, 힘 ${q.last.f}`, X + w / 2, y + 19, 12, "#5f3620"); else box(c, X + 10, y + 14, (w - 20) * f / 100, 8, "#ff5a4e"); }
          if (st === "show" || st === "wait" && /끝|실패/.test(say)) txt(c, say, W / 2, A.port ? F * .4 : 104, 34, st === "show" ? me ? "#ff8a80" : "#8fd0ff" : "#ffd23f", INK);
          if (hu && !plan && turn < 2 && !drag && !charge) txt(c, TOUCH ? "화면을 뒤로 당겼다 놓아요" : "마우스로 뒤로 당겼다 놓거나 스페이스!", W / 2, A.port ? F * .4 : 112, A.port ? 17 : 19, "#fff", INK);

          /* 아래쪽: 이동, 아이템 */
          box(c, 0, F, W, PH, "#26438a"); box(c, 0, F, W, 4, INK); const my = human();
          [0, 1].forEach(i => { const [x, y, w, hh] = btn(i), on = my && fuel > 0; box(c, x, y, w, hh, walk && walk.i === i ? "#ffd23f" : on ? PAPER : "#8b93ad", 3); const s = i ? 1 : -1, X = x + w / 2; c.fillStyle = INK; c.beginPath(); c.moveTo(X + s * 9, y + 20); c.lineTo(X - s * 6, y + 10); c.lineTo(X - s * 6, y + 30); c.fill(); }); { const a = btn(0), b = btn(1), w = b[0] + b[2] - a[0] - 12; box(c, a[0] + 4, a[1] + 34, w + 4, 12, INK); box(c, a[0] + 6, a[1] + 36, w, 8, "#c9c3b0"); box(c, a[0] + 6, a[1] + 36, w * Math.max(0, fuel) / FUEL, 8, "#25c9ba"); }
          ITEMS.forEach(([k, n], i) => { const [x, y, w, hh] = btn(i + 2), has = P[me].items[k] && !(bot && me === 1), on = item === k && st !== "show"; box(c, x, y, w, hh, on ? "#ffd23f" : has ? PAPER : "#8b93ad", on ? 4 : 3); if (A.port) { fruit(c, k === "big" ? "one" : k, x + w / 2, y + 15, 0); txt(c, n, x + w / 2, y + 36, 13); } else { fruit(c, k, x + 24, y + 25, 0); txt(c, n, x + 88, y + 25, 17); if (!TOUCH) txt(c, String(i + 1), x + 132, y + 11, 11); } });
        },
        down(x, y, id) { if (!human()) return; if (y > F) { const i = [0, 1, 2, 3, 4].find(i => { const r = btn(i); return x >= r[0] - 3 && x < r[0] + r[2] + 3; }); if (i > 1) choose(i - 2); else if (i != null && !drag) walk = {id, i, d: i ? 1 : -1}; return; } if (!drag && !charge) drag = {id, x, y, u: x, v: y, f: 0}; },
        move(x, y, id) { if (!drag || drag.id !== id) return; drag.u = x; drag.v = y; const dx = drag.x - x, dy = y - drag.y, l = Math.hypot(dx, dy); drag.f = clamp(Math.round((l - 6) / (A.port ? 1.25 : 1.35)), 0, 100); if (l < 10) return; let a = Math.atan2(dy, dx) / RAD; if (a < 0) a = dx > 0 ? 0 : 180; P[me].a = Math.round(a); },
        up(id) { if (walk && walk.id === id) walk = null; if (drag && drag.id === id) { const f = drag.f; drag = null; if (st === "aim" && f >= 8) fire(f); } },
        key(k) { keys.add(k); if (!human()) return; if (/^Arrow(Up|Down)$/.test(k)) P[me].a = clamp(Math.round(P[me].a) + (k === "ArrowUp" ? 1 : -1) * dir(me), 0, 180); if (k === "Space" && !charge && !drag) charge = {v: 0, s: 1}; const m = /^(?:Digit|Numpad)([123])$/.exec(k); if (m) choose(m[1] - 1); },
        keyup(k) { keys.delete(k); if (k === "Space" && charge) { const v = charge.v; charge = null; if (A.on() && st === "aim" && v >= 4) fire(v); } },
        resume() { keys.clear(); drag = charge = walk = null; }, peek: () => ({st, me, turn, P, wind, item, left, plan})
      };
    }});
}
