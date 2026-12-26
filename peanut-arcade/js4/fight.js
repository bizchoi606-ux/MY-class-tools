"use strict";
/* ───── 땅콩 파이터 ─────
   세계 너비 520, 바닥에서 위로 y. 세로 화면에서 친구와 하면 두 사람이 저마다 똑바로 선 화면을 본다.
   MV: s 준비, a 맞는 때, r 되돌림(초), d 피해, reach 닿는 거리, push 밀치기, stun 굳는 시간, gd 막은 쪽 방패가 닳는 양 */
{
  const WW = 520, MV = {punch: {s: .07, a: .07, r: .13, d: 5, reach: 92, push: 120, stun: .26, gd: 16}, kick: {s: .17, a: .09, r: .25, d: 9, reach: 114, push: 260, stun: .34, gd: 30}, air: {s: .06, a: .3, r: .05, d: 8, reach: 92, push: 200, stun: .32, gd: 26}, sp: {s: .22, a: .05, r: .3}};
  const BLOCK = .3; // 로봇이 첫 공격을 막을 확률. 낮추면 로봇이 쉬워진다
  const GLOVE = ["#2f8fe0", "#ffd23f"], BTN = [["L", -122, 1, "←"], ["R", -68, 1, "→"], ["U", -95, 0, "점프"], ["G", -12, 1, "막기"], ["P", 43, 1, "주먹"], ["K", 98, 1, "발"], ["S", 70, 0, "필살"]];
  const KEY = [{KeyA: "L", KeyD: "R", KeyW: "U", KeyS: "G", KeyF: "P", KeyG: "K", KeyH: "S"}, {ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "G", KeyK: "P", KeyL: "K", Semicolon: "S"}];
  const thud = big => { noise(big ? .16 : .08, big ? .2 : .13, "lowpass", big ? 1500 : 2000, 260); tone(big ? 150 : 210, big ? .16 : .08, "square", .05, 70); };

  game({id: "fight", kind: 6, duo: true, music: "storm", name: "땅콩 파이터", how: "주먹은 빠르고 발차기는 세요. 상대 공격은 막기로 받아 내요. 같은 공격만 쓰면 약해져요. 게이지가 차면 필살기! 두 판을 먼저 이기면 승리.", keys: "땅콩 A D 이동, W 점프, S 막기, F 주먹, G 발, H 필살 · 문어 방향키, K 주먹, L 발, ; 필살", size: DUO,
    icon(c) { box(c, 0, 0, 96, 56, "#ff9a3c"); disc(c, 48, 26, 20, "#ffd23f"); box(c, 0, 44, 96, 12, "#96603a"); spr(c, "cap", 24, 30, 36); spr(c, "octo", 74, 30, 36, {flip: true}); disc(c, 45, 30, 6, GLOVE[0], 2); disc(c, 55, 26, 6, GLOVE[1], 2); c.save(); c.translate(50, 14); c.rotate(.2); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 4); box(c, -8, -1.5, 16, 3, "#fff"); } c.restore(); },
    start(A) {
      const bot = A.vs === "bot", K = [new Set(), new Set()], ptr = new Map(), split = A.port && !bot, rowY = split ? [70, 122] : A.port ? [58, 114] : [92, 148];
      const pd = [0, 1].map(() => pads(BTN.map(([k, x, r, t]) => ({k, x, y: rowY[r], r: 26, t})))); let win = [0, 0], F, shots = [], bits_ = [], words_ = [], st = "ready", t = 0, T = 0, time = 45, stop = 0, round = 1, last = 0, res = "", over_ = false;
      const fresh = () => { F = [0, 1].map(p => ({p, x: p ? 380 : 140, y: 0, vx: 0, vy: 0, dir: p ? -1 : 1, hp: 100, see: 100, sp: F ? F[p].sp : 0, gd: 100, st: "idle", t: 0, mv: null, hit: false, n: 0, inv: 0, step: 0, buf: null, g: false})); shots = []; st = "ready"; t = 0; time = 45; ai = {w: 0, l: 0, r: 0, g: 0, c: 0}; }; let ai; fresh(); vsHud(A, win);
      const say = (s, x, y, c = "#fff", z = 24) => words_.push({s, x, y, c, z, t: .8}), spark = (x, y, c, n) => { if (RM) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(60, 260); bits_.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 60, t: rnd(.2, .5), c, s: rnd(4, 9)}); } };
      const press = (p, k) => { if (st === "fight" && "UPKS".includes(k)) F[p].buf = {k, t: .16}; }, held = (p, k) => p && bot ? ai[k.toLowerCase()] > 0 : K[p].has(k) || pd[p].on(k);
      const set = (o, s, len = 0) => { o.st = s; o.t = 0; o.len = len; o.mv = null; };
      /* 맞았을 때. 같은 사람을 이어서 네 번 때리면 넘어져서 끝없이 맞지는 않는다 */
      const strike = (o, e, m, fall) => {
        if (e.inv > 0 || e.st === "down" || st !== "fight") return false; const X = (o.x + e.x) / 2 + o.dir * 12, Y = e.y + 52, away = e.x >= o.x ? 1 : -1;
        if (e.g) { e.gd -= m.gd; e.hp = Math.max(1, e.hp - m.d * .12); e.vx = away * m.push * .8; o.vx = -away * 70; e.sp = Math.min(100, e.sp + 5); o.lag = .22; if (bot && e.p) { ai.c = 1; ai.g = .1; ai.w = .12; } tone(900, .05, "square", .05, 600); spark(X, Y, "#c6d0e0", 5); if (e.gd <= 0) { e.gd = 70; e.g = false; set(e, "dizzy", 1.1); say("방패가 깨졌다!", e.x, 120, "#ff8a80"); sfx.brick(); } return true; }
        e.n = e.st === "stun" ? e.n + 1 : 1; e.hp = Math.max(0, e.hp - m.d * Math.max(.5, 1 - (e.n - 1) * .14) * Math.max(.35, 1 - Math.max(0, (o.rep || 0) - 1) * .13)); o.sp = Math.min(100, o.sp + 12); e.sp = Math.min(100, e.sp + 9); stop = fall ? .1 : .05; thud(fall || m === MV.kick); spark(X, Y, "#ffd23f", fall ? 16 : 8); if (e.n > 1) say(e.n + "연타!", e.x, 128, "#ffd23f", 20 + e.n * 2);
        if (fall || e.n >= 4 || e.hp <= 0 || e.y > 0) { set(e, "down"); e.vy = 270; e.vx = away * (m.push + 60); fx.shake(7); } else { set(e, "stun", m.stun); e.vx = away * m.push; } return true;
      };
      /* 같은 공격만 되풀이하면 점점 약해진다 (rep). 막히면 빈틈이 길어진다 (lag). 로봇은 공격을 보고 막기도 하고, 막으면 반격한다 */
      const start = (o, k) => { set(o, "atk"); o.rep = o.lk === k ? o.rep + 1 : 0; o.lk = k; o.lag = 0; o.mv = k; o.hit = false; if (bot && !o.p && k !== "sp" && F[1].st === "idle" && Math.random() < Math.min(.85, BLOCK + (win[0] - win[1]) * .12 + o.rep * .1)) { ai.g = .42; ai.l = ai.r = 0; } if (k === "sp") { o.sp = 0; sfx.zap(); } else sfx.swish(); };
      const think = dt => {
        const o = F[1], e = F[0], d = Math.abs(o.x - e.x), lv = .35 + win[0] * .22; for (const k of ["l", "r", "g"]) ai[k] -= dt; if ((ai.w -= dt) > 0) return; ai.w = rnd(.2, .4) - lv * .12; const to = e.x < o.x ? "l" : "r", back = to === "l" ? "r" : "l", R = Math.random(); if (ai.c) { ai.c = 0; ai.g = 0; press(1, o.sp >= 100 && R < .4 ? "S" : R < .7 ? "K" : "P"); return; } if (e.st === "down" || e.inv > 0) { if (d < 130) ai[back] = .2; return; }
        if (shots.some(s => !s.p && Math.abs(s.x - o.x) < 170)) { if (R < .3 + lv * .4) press(1, "U"); else if (R < .8) ai.g = .5; return; } if (e.st === "atk" && d < 135 && R < .22 + lv * .4) { ai.g = .32; return; }
        if (o.sp >= 100 && d > 90 && R < .3 + lv * .3) { press(1, "S"); return; } if (d > 106) { ai[to] = rnd(.18, .4); if (R < .08) press(1, "U"); if (o.y > 20 && d < 130) press(1, "K"); return; }
        if (e.st === "dizzy" || R < .3 + lv * .42) press(1, Math.random() < .62 ? "P" : "K"); else if (R < .75) ai[back] = rnd(.12, .3); else ai.g = .3;
      };
      const move = (o, dt) => {
        const e = F[1 - o.p], p = o.p; o.t += dt; o.inv -= dt; o.see += (o.hp - o.see) * Math.min(1, dt * 4); if (o.buf && (o.buf.t -= dt) < 0) o.buf = null; const live = st === "fight", ground = o.y <= 0;
        if (o.st === "idle" && ground) o.dir = e.x >= o.x ? 1 : -1; o.g = live && ground && o.st === "idle" && held(p, "G"); if (!o.g) o.gd = Math.min(100, o.gd + 13 * dt);
        if (o.st === "stun" && o.t > o.len || o.st === "dizzy" && o.t > o.len) set(o, "idle"); if (o.st === "down" && ground && o.t > .75 && o.hp > 0) { set(o, "idle"); o.inv = .8; }
        if (o.st === "idle" && live) { const b = o.buf && o.buf.k; const dx = (held(p, "R") ? 1 : 0) - (held(p, "L") ? 1 : 0);
          if (ground) { o.vx = o.g ? o.vx * (1 - 9 * dt) : dx * (dx === o.dir ? 175 : 140); o.step += Math.abs(o.vx) * dt; if (b === "U" && !o.g) { o.buf = null; o.vy = 560; o.y = 1; o.vx = dx * 190; sfx.jump(); } else if (b === "S" && o.sp >= 100) { o.buf = null; start(o, "sp"); } else if (b === "P" || b === "K") { o.buf = null; start(o, b === "P" ? "punch" : "kick"); } } else if (b === "P" || b === "K") { o.buf = null; start(o, "air"); } }
        if (o.st === "atk") { const m = MV[o.mv]; if (ground && o.mv !== "air") o.vx *= 1 - 10 * dt; if (o.mv === "sp") { if (!o.hit && o.t > m.s) { o.hit = true; shots.push({p, x: o.x + o.dir * 46, y: 48, v: o.dir * 330, t: 0}); sfx.turbo(); } } else if (!o.hit && o.t > m.s && o.t < m.s + m.a && (e.x - o.x) * o.dir > -12 && Math.abs(e.x - o.x) < m.reach && Math.abs(e.y - o.y) < 72) { if (strike(o, e, m, o.mv === "kick" && e.st === "stun" && e.n >= 2)) { o.hit = true; o.land = true; } }
          /* 맞히면 다음 공격으로 바로 이을 수 있다 (막히면 못 잇는다) */
          if (o.hit && !o.lag && o.mv === "punch" && o.t > m.s + m.a && o.buf && "PK".includes(o.buf.k)) { const k = o.buf.k; o.buf = null; start(o, k === "P" ? "punch" : "kick"); } else if (o.t > m.s + m.a + m.r + (o.lag || 0) || o.mv === "air" && ground && o.t > .1) set(o, "idle"); }
        if (o.st === "stun" || o.st === "dizzy" || o.st === "down" && ground) o.vx *= 1 - Math.min(1, 7 * dt); if (!live && o.st === "idle" && ground) o.vx = 0;
        o.x += o.vx * dt; o.y += o.vy * dt; o.vy -= 1500 * dt; if (o.y <= 0) { o.y = 0; o.vy = Math.max(0, o.vy); } o.x = clamp(o.x, 34, WW - 34);
      };
      const closeRound = () => { const [a, b] = F; st = "ko"; t = 0; shots = []; if (Math.abs(a.hp - b.hp) < .5) { last = -1; res = "비겼다!"; return; } last = a.hp > b.hp ? 0 : 1; res = Math.min(a.hp, b.hp) <= 0 ? "KO!" : "시간 끝!"; win[last]++; vsHud(A, win); sfx.goal(); };
      /* 한 화면: 너비 w, 높이 h, 바닥 높이 G (왼쪽 위가 0,0) */
      const scene = (c, w, h, G) => {
        const s = w / WW, vh = h / s, g = G / s; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.scale(s, s); box(c, 0, 0, WW, vh, "#ffb27a"); disc(c, WW / 2, g - 96, 84, "#ffe27a"); for (let i = 0; i < 4; i++) cloud(c, ((i * 170 + T * 6) % (WW + 120)) - 90, 66 + i % 2 * 34, 1.5); box(c, 0, g - 58, WW, 60, "#25a9b8"); for (let i = 0; i < 14; i++) box(c, (i * 83 + T * 10) % (WW + 40) - 30, g - 50 + i * 17 % 40, 26, 3, "#7fe0e0");
        for (const x of [34, WW - 34]) { box(c, x - 5, g - 128, 10, 130, "#5f3620", 2); spr(c, "star", x, g - 136, 30); } ["crab", "gull", "crab", "crab", "gull", "crab"].forEach((n, i) => spr(c, n, 96 + i * 66, g - 14 - Math.abs(Math.sin(T * (st === "ko" ? 9 : 3) + i)) * (st === "ko" ? 14 : 5), 34));
        box(c, 0, g - 3, WW, vh - g + 6, "#c4853a"); box(c, 0, g - 3, WW, 7, "#e8b365"); box(c, 0, g + 4, WW, 3, INK); for (let i = 0; i < 9; i++) box(c, i * 64 + 20, g + 7, 3, vh, "#a96d2e");
        for (const q of shots) { for (let i = 1; i < 4; i++) { c.globalAlpha = .45 - i * .1; disc(c, q.x - Math.sign(q.v) * i * 15, g - q.y, 19 - i * 3, q.p ? bot ? "#c6d0e0" : "#6340b0" : "#ffd23f"); } c.globalAlpha = 1; if (q.p) { disc(c, q.x, g - q.y, 19, bot ? "#25c9ba" : "#2a1b2e", 3); disc(c, q.x - 6, g - q.y - 6, 5, "#fff"); } else spr(c, "nut", q.x, g - q.y, 46, {rot: T * 14}); }
        [...F].sort((a, b) => (a.st === "atk") - (b.st === "atk")).forEach(o => man(c, o, g)); for (const q of bits_) box(c, q.x - q.s / 2, g - q.y - q.s / 2, q.s, q.s, q.c); for (const q of words_) txt(c, q.s, clamp(q.x, 80, WW - 80), g - q.y - (.8 - q.t) * 40, q.z, q.c, INK); c.restore();
        /* 체력, 필살 게이지, 이긴 판 */
        const bw = w / 2 - 34; [0, 1].forEach(p => { const o = F[p], X = p ? w - 10 - bw : 10, bar = (y, hh, v, col, bg = "#5a4766") => { box(c, X, y, bw, hh, bg, 2.5); const q = (bw - 5) * clamp(v, 0, 100) / 100; box(c, p ? X + 2.5 : X + bw - 2.5 - q, y + 2.5, q, hh - 5, col); }; bar(8, 20, o.see, "#fff", "#5a4766"); { const q = (bw - 5) * o.hp / 100; box(c, p ? X + 2.5 : X + bw - 2.5 - q, 10.5, q, 15, o.hp < 30 ? "#ff5a4e" : "#6fcf52"); } bar(30, 11, o.sp, o.sp >= 100 && T * 6 % 2 < 1 ? "#fff" : "#ffd23f"); if (o.gd < 99) bar(43, 8, o.gd, "#6fb6ff"); const nx = p ? w - 12 : 12; for (let i = 0; i < 2; i++) box(c, p ? w - 26 - i * 19 : 10 + i * 19, 54, 15, 12, i < win[p] ? "#ffd23f" : "rgba(42,27,46,.35)", 2.5); if (o.sp >= 100) txt(c, "필살 준비!", p ? w - 100 : 100, 61, 15, "#ffd23f", INK); });
        disc(c, w / 2, 26, 22, INK); txt(c, String(Math.ceil(Math.max(0, time))), w / 2, 27, 22, time < 10 ? "#ff8a80" : "#fff"); const cy = Math.max(98, h * .38); if (st === "ready") txt(c, t < 1 ? `${round}번째 판` : "준비…", w / 2, cy, 36, "#fff", INK); else if (st === "fight" && t < .6) txt(c, "시작!", w / 2, cy, 46, "#ffd23f", INK); else if (st === "ko") txt(c, res, w / 2, cy, 52, "#ff5a4e", "#fff");
      };
      /* 싸움꾼: 몸은 도트 그림, 주먹과 신발은 따로 그린다 */
      const man = (c, o, g) => {
        const p = o.p, n = face(A, p), S = 94, m = o.mv, u = o.st === "atk" ? clamp(o.t < MV[m].s ? o.t / MV[m].s * .3 : o.t < MV[m].s + MV[m].a ? 1 : 1 - (o.t - MV[m].s - MV[m].a) / MV[m].r, 0, 1) : 0, won = st === "ko" && last === p && o.st === "idle"; c.fillStyle = "rgba(42,27,46,.35)"; c.beginPath(); c.ellipse(o.x, g + 6, 32, 7, 0, 0, 7); c.fill();
        c.save(); c.translate(o.x, g - o.y); if (o.inv > 0 && T * 14 % 2 < 1) c.globalAlpha = .45; c.scale(o.dir, 1); let rot = 0, dx = 0, bob = o.st === "idle" && o.y <= 0 ? Math.abs(Math.sin(T * 5 + p)) * 3 : 0; if (won) bob = Math.abs(Math.sin(T * 8)) * 26; if (o.st === "stun") { rot = -.28; dx = Math.sin(T * 70) * 3; } if (o.st === "dizzy") rot = Math.sin(T * 8) * .2; if (o.st === "down") rot = -Math.min(1, o.t * 5) * 1.5; if (m === "punch") rot = u * .14; if (m === "kick" || m === "air") rot = -u * .22;
        if (o.st === "down") c.translate(Math.min(1, o.t * 5) * 46, Math.min(1, o.t * 5) * -20); if (won) { c.translate(0, -bob); bob = 0; } const shoe = (x, y, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); box(c, -11, -7, 25, 13, GLOVE[p], 3); c.restore(); }, glove = (x, y, r = 13) => { disc(c, x, y, r, GLOVE[p], 3); box(c, x - 5, y - 7, 5, 4, "#fff"); }, limb = (x, y, X, Y) => { c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.strokeStyle = p ? bot ? "#c6d0e0" : "#ff5a4e" : "#e8b365"; c.lineWidth = 7; c.stroke(); };
        const w1 = Math.sin(o.step * .09) * 12; if (o.st !== "down") { shoe(-15 - (o.y > 0 ? 4 : w1), -5 - (o.y > 0 ? 8 : 0)); if (m !== "kick" && m !== "air") shoe(15 + (o.y > 0 ? 6 : w1), -5 - (o.y > 0 ? 14 : 0)); } c.translate(dx, -bob); c.rotate(rot); if (!o.g) glove(-20 + (m === "punch" ? -u * 8 : 0), -38, 12);
        c.save(); c.translate(0, -52); if (p) c.scale(-1, 1); spr(c, n, 0, 0, S); c.restore(); if (m === "kick" || m === "air") { const X = 22 + u * 58, Y = m === "air" ? -16 + u * 6 : -34 - u * 8; limb(8, -20, X, Y); shoe(X + 4, Y, m === "air" ? .5 : -.35); } if (o.g) { glove(27, -62); glove(30, -38); c.globalAlpha = .35 + o.gd / 300; c.strokeStyle = "#bfe9ff"; c.lineWidth = 6; c.beginPath(); c.arc(8, -50, 48, -1.1, 1.1); c.stroke(); c.globalAlpha = 1; } else if (m === "punch") { const X = 24 + u * 48; limb(18, -46, X, -50); glove(X + 4, -50, 15); } else if (m === "sp") { glove(26 + u * 18, -58, 14); glove(26 + u * 18, -40, 14); if (!o.hit) disc(c, 40, -49, 8 + o.t * 60, "rgba(255,255,255,.75)"); } else glove(won ? 26 : 28, won ? -86 : -44);
        if (o.st === "dizzy") for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; spr(c, "star", Math.cos(a) * 34, -106 + Math.sin(a) * 9, 20); } c.restore();
      };
      return {
        update(dt) {
          T += dt; bits_ = bits_.filter(q => (q.t -= dt) > 0); bits_.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 600 * dt; }); words_ = words_.filter(q => (q.t -= dt) > 0); if ((stop -= dt) > 0) return; t += dt; if (st === "ready" && t > 1.5) { st = "fight"; t = 0; sfx.go(); } if (st === "fight") { time -= dt; if (bot) think(dt); }
          F.forEach(o => move(o, dt)); const [a, b] = F, gap = 68 - Math.abs(a.x - b.x); if (gap > 0 && Math.abs(a.y - b.y) < 60 && a.st !== "down" && b.st !== "down") { const s = a.x < b.x || a.x === b.x && a.dir > 0 ? 1 : -1; a.x = clamp(a.x - s * gap / 2, 34, WW - 34); b.x = clamp(b.x + s * gap / 2, 34, WW - 34); }
          for (const q of shots) { q.x += q.v * dt; const e = F[1 - q.p]; if (!q.off && Math.abs(q.x - e.x) < 34 && e.y < 62 && e.st !== "down" && e.inv <= 0) { q.off = true; strike({x: q.x - Math.sign(q.v) * 20, y: 0, dir: Math.sign(q.v), sp: 0}, e, {d: 20, push: 280, stun: .5, gd: 55}, true); sfx.boom(); } } const [s1, s2] = [shots.find(q => !q.p && !q.off), shots.find(q => q.p && !q.off)]; if (s1 && s2 && Math.abs(s1.x - s2.x) < 34) { s1.off = s2.off = true; spark(s1.x, 48, "#fff", 18); sfx.boom(); } shots = shots.filter(q => !q.off && q.x > -40 && q.x < WW + 40);
          if (st === "fight" && (a.hp <= 0 || b.hp <= 0 || time <= 0)) closeRound(); if (st === "ko" && t > 1.8 && !over_) { if (last >= 0 && win[last] >= 2) { over_ = true; A.win(last, `${win[0]} : ${win[1]}`); } else { round++; fresh(); } }
        },
        draw(c) {
          if (split) [0, 1].forEach(p => seat(A, c, p, (w, h) => { box(c, -w / 2, -h / 2, w, h, TEAM[p]); c.save(); c.translate(-w / 2, -h / 2); scene(c, w, 178, 160); c.restore(); box(c, -w / 2, -h / 2 + 178, w, 4, INK); pd[p].draw(c); }));
          else if (A.port) { box(c, 0, 0, A.W, A.H, TEAM[0]); scene(c, A.W, 330, 296); box(c, 0, 330, A.W, 4, INK); seat(A, c, 0, () => pd[0].draw(c)); }
          else { scene(c, A.W, A.H, TOUCH ? 222 : 306); [0, 1].forEach(p => { if (!p || !bot) seat(A, c, p, () => pd[p].draw(c)); }); }
          if (!TOUCH && A.port) seat(A, c, 0, () => txt(c, "아래 버튼이나 글자판으로 해요", 0, 90, 18, "#fff"));
        },
        down(x, y, id) { const p = side(A, x, y), k = pd[p].down(...toSeat(A, p, x, y), id); ptr.set(id, p); if (k) press(p, k); }, move(x, y, id) { const p = ptr.get(id); if (p != null) pd[p].move(...toSeat(A, p, x, y), id); }, up(id) { const p = ptr.get(id); if (p != null) pd[p].up(id); ptr.delete(id); },
        key(k) { for (const p of [0, 1]) { const q = KEY[p][k]; if (q) { const w = bot ? 0 : p; K[w].add(q); press(w, q); } } if (k === "Space" && bot) press(0, "P"); }, keyup(k) { for (const p of [0, 1]) if (KEY[p][k]) K[bot ? 0 : p].delete(KEY[p][k]); }, resume() { K.forEach(s => s.clear()); pd.forEach(q => q.clear()); ptr.clear(); }
      };
    }});
}
