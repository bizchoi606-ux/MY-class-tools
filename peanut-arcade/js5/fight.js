"use strict";
/* ───── 땅콩 파이터 ─────
   세계 너비 520, 바닥에서 위로 y. 세로 화면에서 친구와 하면 두 사람이 저마다 똑바로 선 화면을 본다.
   HERO: 싸움꾼. pow 힘, spd 걷기, jump 점프, long 더 닿는 거리, tough 방패가 닳는 정도(작을수록 단단), bar 고를 때 보여 주는 별 셋, sp 필살기
   MV: s 준비, a 맞는 때, r 되돌림(초), d 피해, reach 닿는 거리, push 밀치기, stun 굳는 시간, gd 막은 쪽 방패가 닳는 양 */
{
  const WW = 520, MV = {punch: {s: .07, a: .07, r: .13, d: 5, reach: 92, push: 120, stun: .26, gd: 16}, kick: {s: .17, a: .09, r: .25, d: 9, reach: 114, push: 260, stun: .34, gd: 30}, air: {s: .06, a: .3, r: .05, d: 8, reach: 92, push: 200, stun: .32, gd: 26}, sp: {s: .22, a: .05, r: .3}, rush: {s: .16, a: .42, r: .3, d: 20, reach: 78, push: 280, stun: .5, gd: 45}};
  const BLOCK = .3; // 로봇이 첫 공격을 막을 확률. 낮추면 로봇이 쉬워진다
  const HERO = [
    {n: "땅콩", spr: "cap", size: 94, y: 0, arm: "#e8b365", pow: 1.05, spd: 1, jump: 1, long: 0, tough: .9, bar: [3, 3, 3], sp: {n: "땅콩탄", d: 20, v: 330, r: 19, y: 48, gd: 55}},
    {n: "문어", spr: "octo", size: 94, y: 0, arm: "#ff5a4e", pow: .94, spd: .92, jump: 1, long: 4, tough: 1, bar: [3, 2, 3], sp: {n: "먹물 폭탄", d: 23, v: 240, r: 27, y: 46, gd: 65}},
    {n: "꽃게", spr: "crab", size: 104, y: 9, arm: "#ff5a4e", pow: 1.1, spd: .85, jump: .94, long: 0, tough: .9, bar: [5, 1, 4], sp: {n: "집게 돌진", rush: true}},
    {n: "갈매기", spr: "gull", size: 116, y: 12, arm: "#ff9a3c", pow: .9, spd: 1.28, jump: 1.12, long: 0, tough: 1.15, bar: [2, 5, 2], sp: {n: "깃털 세 발", d: 9, v: 420, r: 14, y: 44, gd: 20, many: 3}},
    {n: "로봇", spr: "bot", size: 92, y: 0, arm: "#c6d0e0", pow: 1.08, spd: .9, jump: .94, long: 0, tough: .5, bar: [3, 2, 5], sp: {n: "번개 광선", d: 16, v: 640, r: 15, y: 50, gd: 45}},
    {n: "상어", spr: "shark", size: 114, y: 12, flip: true, arm: "#7b88a3", pow: 1.12, spd: 1.08, jump: 1, long: 0, tough: 1.25, bar: [4, 4, 1], sp: {n: "큰 파도", d: 18, v: 270, r: 34, y: 28, gd: 90}}];
  let mem = [0, 1]; // 지난번에 고른 캐릭터
  const GLOVE = ["#2f8fe0", "#ffd23f"], BTN = [["L", -122, 1, "←"], ["R", -68, 1, "→"], ["U", -95, 0, "점프"], ["G", -12, 1, "막기"], ["P", 43, 1, "주먹"], ["K", 98, 1, "발"], ["S", 70, 0, "필살"]];
  const KEY = [{KeyA: "L", KeyD: "R", KeyW: "U", KeyS: "G", KeyF: "P", KeyG: "K", KeyH: "S"}, {ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "G", KeyK: "P", KeyL: "K", Semicolon: "S"}];
  const thud = big => { noise(big ? .16 : .08, big ? .2 : .13, "lowpass", big ? 1500 : 2000, 260); tone(big ? 150 : 210, big ? .16 : .08, "square", .05, 70); };

  game({id: "fight", kind: 6, duo: true, music: "storm", name: "땅콩 파이터", sides: ["파란 장갑은", "노란 장갑은"], how: "여섯 캐릭터 가운데 하나를 골라 겨뤄요. 주먹은 빠르고 발차기는 세요. 상대 공격은 막기로 받아 내요. 같은 공격만 쓰면 약해져요. 게이지가 차면 필살기!", keys: "파란 장갑 A D 이동, W 점프, S 막기, F 주먹, G 발, H 필살 · 노란 장갑 방향키, K 주먹, L 발, ; 필살", size: DUO,
    icon(c) { box(c, 0, 0, 96, 56, "#ff9a3c"); disc(c, 48, 26, 20, "#ffd23f"); box(c, 0, 44, 96, 12, "#96603a"); spr(c, "cap", 24, 30, 36); spr(c, "octo", 74, 30, 36, {flip: true}); disc(c, 45, 30, 6, GLOVE[0], 2); disc(c, 55, 26, 6, GLOVE[1], 2); c.save(); c.translate(50, 14); c.rotate(.2); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 4); box(c, -8, -1.5, 16, 3, "#fff"); } c.restore(); },
    start(A) {
      const bot = A.vs === "bot", K = [new Set(), new Set()], ptr = new Map(), split = A.port && !bot, rowY = split ? [70, 122] : A.port ? [58, 114] : [92, 148];
      const pd = [0, 1].map(() => pads(BTN.map(([k, x, r, t]) => ({k, x, y: rowY[r], r: 26, t})))); let win = [0, 0], F, shots = [], bits_ = [], words_ = [], st = "pick", t = 0, T = 0, time = 45, stop = 0, round = 1, last = 0, res = "", over_ = false;
      const sel = mem.slice(), ok = [false, false], auto = [false, bot], H = p => HERO[sel[p]], hud = () => A.hud(st === "pick" ? "캐릭터를 골라요" : `${H(0).n} ${win[0]} : ${win[1]} ${H(1).n}`), mv = o => o.mv === "sp" && o.c.sp.rush ? MV.rush : MV[o.mv]; let spin = 0;
      const fresh = () => { F = [0, 1].map(p => ({p, c: H(p), x: p ? 380 : 140, y: 0, vx: 0, vy: 0, dir: p ? -1 : 1, hp: 100, see: 100, sp: F ? F[p].sp : 0, gd: 100, st: "idle", t: 0, mv: null, hit: false, n: 0, inv: 0, step: 0, buf: null, g: false})); shots = []; st = "ready"; t = 0; time = 45; ai = [0, 1].map(() => ({w: 0, l: 0, r: 0, g: 0, c: 0})); }; let ai; hud();
      const say = (s, x, y, c = "#fff", z = 24) => words_.push({s, x, y, c, z, t: .8}), spark = (x, y, c, n) => { if (RM) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(60, 260); bits_.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 60, t: rnd(.2, .5), c, s: rnd(4, 9)}); } };
      const press = (p, k) => { if (st === "fight" && "UPKS".includes(k)) F[p].buf = {k, t: .16}; }, held = (p, k) => auto[p] ? ai[p][k.toLowerCase()] > 0 : K[p].has(k) || pd[p].on(k);
      const set = (o, s, len = 0) => { o.st = s; o.t = 0; o.len = len; o.mv = null; };
      /* 맞았을 때. 같은 사람을 이어서 네 번 때리면 넘어져서 끝없이 맞지는 않는다 */
      const strike = (o, e, m, fall) => {
        if (e.inv > 0 || e.st === "down" || st !== "fight") return false; const X = (o.x + e.x) / 2 + o.dir * 12, Y = e.y + 52, away = e.x >= o.x ? 1 : -1;
        if (e.g) { e.gd -= m.gd * e.c.tough; e.hp = Math.max(1, e.hp - m.d * .12); e.vx = away * m.push * .8; o.vx = -away * 70; e.sp = Math.min(100, e.sp + 5); o.lag = .22; if (auto[e.p]) Object.assign(ai[e.p], {c: 1, g: .1, w: .12}); tone(900, .05, "square", .05, 600); spark(X, Y, "#c6d0e0", 5); if (e.gd <= 0) { e.gd = 70; e.g = false; set(e, "dizzy", 1.1); say("방패가 깨졌다!", e.x, 120, "#ff8a80"); sfx.brick(); } return true; }
        e.n = e.st === "stun" ? e.n + 1 : 1; e.hp = Math.max(0, e.hp - m.d * (o.c && !m.fix ? o.c.pow : 1) * Math.max(.5, 1 - (e.n - 1) * .14) * Math.max(.35, 1 - Math.max(0, (o.rep || 0) - 1) * .13)); o.sp = Math.min(100, o.sp + 12); e.sp = Math.min(100, e.sp + 9); stop = fall ? .1 : .05; thud(fall || m.d > 7); spark(X, Y, "#ffd23f", fall ? 16 : 8); if (e.n > 1) say(e.n + "연타!", e.x, 128, "#ffd23f", 20 + e.n * 2);
        if (fall || e.n >= 4 || e.hp <= 0 || e.y > 0) { set(e, "down"); e.vy = 270; e.vx = away * (m.push + 60); fx.shake(7); } else { set(e, "stun", m.stun); e.vx = away * m.push; } return true;
      };
      /* 같은 공격만 되풀이하면 점점 약해진다 (rep). 막히면 빈틈이 길어진다 (lag). 로봇은 공격을 보고 막기도 하고, 막으면 반격한다 */
      const start = (o, k) => { set(o, "atk"); o.rep = o.lk === k ? o.rep + 1 : 0; o.lk = k; o.lag = 0; o.mv = k; o.hit = false; const q = 1 - o.p; if (auto[q] && k !== "sp" && F[q].st === "idle" && Math.random() < Math.min(.85, BLOCK + (win[o.p] - win[q]) * .12 + o.rep * .1)) Object.assign(ai[q], {g: .42, l: 0, r: 0}); if (k === "sp") { o.sp = 0; say(o.c.sp.n + "!", o.x, split ? 98 : 140, "#ffd23f", 26); sfx.zap(); } else sfx.swish(); };
      const think = (p, dt) => {
        const o = F[p], e = F[1 - p], d = Math.abs(o.x - e.x) - o.c.long, lv = .35 + win[1 - p] * .22, a = ai[p]; for (const k of ["l", "r", "g"]) a[k] -= dt; if ((a.w -= dt) > 0) return; a.w = rnd(.2, .4) - lv * .12; const to = e.x < o.x ? "l" : "r", back = to === "l" ? "r" : "l", R = Math.random(); if (a.c) { a.c = 0; a.g = 0; press(p, o.sp >= 100 && R < .4 ? "S" : R < .7 ? "K" : "P"); return; } if (e.st === "down" || e.inv > 0) { if (d < 130) a[back] = .2; return; }
        if (shots.some(s => s.p !== p && Math.abs(s.x - o.x) < 170)) { if (R < .3 + lv * .4) press(p, "U"); else if (R < .8) a.g = .5; return; } if (e.st === "atk" && d < 135 && R < .22 + lv * .4) { a.g = .32; return; }
        if (o.sp >= 100 && d > 90 && R < .3 + lv * .3) { press(p, "S"); return; } if (d > 106) { a[to] = rnd(.18, .4); if (R < .08) press(p, "U"); if (o.y > 20 && d < 130) press(p, "K"); return; }
        if (e.st === "dizzy" || R < .3 + lv * .42) press(p, Math.random() < .62 ? "P" : "K"); else if (R < .75) a[back] = rnd(.12, .3); else a.g = .3;
      };
      const move = (o, dt) => {
        const e = F[1 - o.p], p = o.p; o.t += dt; o.inv -= dt; o.see += (o.hp - o.see) * Math.min(1, dt * 4); if (o.buf && (o.buf.t -= dt) < 0) o.buf = null; const live = st === "fight", ground = o.y <= 0;
        if (o.st === "idle" && ground) o.dir = e.x >= o.x ? 1 : -1; o.g = live && ground && o.st === "idle" && held(p, "G"); if (!o.g) o.gd = Math.min(100, o.gd + 13 * dt);
        if (o.st === "stun" && o.t > o.len || o.st === "dizzy" && o.t > o.len) set(o, "idle"); if (o.st === "down" && ground && o.t > .75 && o.hp > 0) { set(o, "idle"); o.inv = .8; }
        if (o.st === "idle" && live) { const b = o.buf && o.buf.k; const C = o.c, dx = (held(p, "R") ? 1 : 0) - (held(p, "L") ? 1 : 0);
          if (ground) { o.vx = o.g ? o.vx * (1 - 9 * dt) : dx * C.spd * (dx === o.dir ? 175 : 140); o.step += Math.abs(o.vx) * dt; if (b === "U" && !o.g) { o.buf = null; o.vy = 560 * C.jump; o.y = 1; o.vx = dx * 190 * C.spd; sfx.jump(); } else if (b === "S" && o.sp >= 100) { o.buf = null; start(o, "sp"); } else if (b === "P" || b === "K") { o.buf = null; start(o, b === "P" ? "punch" : "kick"); } } else if (b === "P" || b === "K") { o.buf = null; start(o, "air"); } }
        if (o.st === "atk") { const m = mv(o), Q = o.c.sp; if (m === MV.rush && !o.hit && o.t > m.s && o.t < m.s + m.a) { o.vx = o.dir * 500; if (!RM) bits_.push({x: o.x - o.dir * 30, y: 20, vx: -o.dir * 60, vy: 90, t: .3, c: "#fff", s: 9}); } else if (ground && o.mv !== "air") o.vx *= 1 - 10 * dt; if (o.mv === "sp" && !Q.rush) { if (!o.hit && o.t > m.s) { o.hit = true; for (let i = 0; i < (Q.many || 1); i++) shots.push({p, q: Q, c: o.c, x: o.x + o.dir * (46 - i * 44), y: Q.y + (i % 2) * 20, r: Q.r, v: o.dir * Q.v, last: i === (Q.many || 1) - 1}); sfx.turbo(); } } else if (!o.hit && o.t > m.s && o.t < m.s + m.a && (e.x - o.x) * o.dir > -12 && Math.abs(e.x - o.x) < m.reach + o.c.long && Math.abs(e.y - o.y) < 72) { if (strike(o, e, m, m === MV.rush || o.mv === "kick" && e.st === "stun" && e.n >= 2)) { o.hit = true; o.land = true; } }
          /* 맞히면 다음 공격으로 바로 이을 수 있다 (막히면 못 잇는다) */
          if (o.hit && !o.lag && o.mv === "punch" && o.t > m.s + m.a && o.buf && "PK".includes(o.buf.k)) { const k = o.buf.k; o.buf = null; start(o, k === "P" ? "punch" : "kick"); } else if (o.t > m.s + m.a + m.r + (o.lag || 0) || o.mv === "air" && ground && o.t > .1) set(o, "idle"); }
        if (o.st === "stun" || o.st === "dizzy" || o.st === "down" && ground) o.vx *= 1 - Math.min(1, 7 * dt); if (!live && o.st === "idle" && ground) o.vx = 0;
        o.x += o.vx * dt; o.y += o.vy * dt; o.vy -= 1500 * dt; if (o.y <= 0) { o.y = 0; o.vy = Math.max(0, o.vy); } o.x = clamp(o.x, 34, WW - 34);
      };
      const closeRound = () => { const [a, b] = F; st = "ko"; t = 0; shots = []; if (Math.abs(a.hp - b.hp) < .5) { last = -1; res = "비겼다!"; return; } last = a.hp > b.hp ? 0 : 1; res = Math.min(a.hp, b.hp) <= 0 ? "KO!" : "시간 끝!"; win[last]++; hud(); sfx.goal(); };
      /* 캐릭터 고르기. 로봇과 할 때 상대는 빙글빙글 돌다가 뽑힌다 */
      const spot = i => [(i % 3 - 1) * 94, -82 + (i / 3 | 0) * 80], lock = p => { if (bot && p || spin < 0) return; ok[p] = !ok[p]; ok[p] ? sfx.good() : sfx.flip(); if (bot) spin = ok[0] ? .01 : 0; };
      const touch = (p, x, y) => { if (Math.abs(y - 118) < 25 && Math.abs(x) < 110) { lock(p); return; } const i = HERO.findIndex((_, i) => { const [a, b] = spot(i); return Math.abs(x - a) < 46 && Math.abs(y - b) < 40; }); if (i < 0 || ok[p]) return; if (sel[p] === i) lock(p); else { sel[p] = i; sfx.tap(); } };
      const choose = dt => {
        if (bot && spin > 0) { const a = spin; spin += dt; if (spin < 1.1) { if ((a / .09 | 0) !== (spin / .09 | 0)) { sel[1] = (sel[1] + 1 + ri(0, 4)) % 6; sfx.tick(); } } else if (!ok[1]) { ok[1] = true; sfx.great(); } }
        if (!ok[0] || !ok[1]) { t = 0; return; } if ((t += dt) > .7) { mem = sel.slice(); fresh(); hud(); }
      };
      const shelf = (c, p, w, h) => {
        const mine = !(bot && p), C = H(p); txt(c, mine ? ok[p] ? "준비 완료!" : "누구로 할까요?" : ok[1] ? "상대가 정해졌어요!" : spin > 0 ? "상대를 뽑는 중…" : "상대는 로봇이 골라요", 0, -132, 17, "#fff", INK);
        HERO.forEach((q, i) => { const [x, y] = spot(i), me = i === sel[p] && (mine || spin > 0); c.globalAlpha = me || !ok[p] ? 1 : .45; box(c, x - 44, y - 37, 88, 74, me ? "#ffd23f" : PAPER, me ? 5 : 3); spr(c, q.spr, x, y - 9 + q.y * .5, q.size * .52, {flip: q.flip}); txt(c, q.n, x, y + 25, 15); }); c.globalAlpha = 1;
        if (!mine && !spin) return; txt(c, "필살기: " + C.sp.n, 0, 54, 17, "#fff", INK); ["힘", "빠르기", "방패"].forEach((s, i) => { const x = (i - 1) * 96; txt(c, s, x, 73, 13, "#fff"); for (let k = 0; k < 5; k++) box(c, x - 34 + k * 14, 81, 11, 9, k < C.bar[i] ? "#ffd23f" : "rgba(42,27,46,.35)", 2); });
        if (mine) { box(c, -105, 98, 210, 40, ok[p] ? "#cbb5f5" : "#ffd23f", 4); txt(c, ok[p] ? "다시 고르기" : "이 캐릭터로!", 0, 119, 20); }
      };
      /* 날아가는 필살기 */
      const bullet = (c, q, g) => {
        const X = q.x, Y = g - q.y, d = Math.sign(q.v), n = q.c.spr; if (n === "shark") { for (let i = 0; i < 4; i++) { const h = 62 - i * 14, x = X - d * i * 22; box(c, x - 13, g - h, 26, h, i % 2 ? "#39d0c8" : "#2f8fe0", 0); box(c, x - 13, g - h, 26, 9, "#fff"); } spr(c, "fish", X, g - 28, 30, {flip: d > 0}); return; }
        if (n === "bot") { c.globalAlpha = .5; box(c, X - d * 70 - 50, Y - 8, 100, 16, "#39d0c8"); c.globalAlpha = 1; box(c, X - 38, Y - 9, 76, 18, "#fff", 3); box(c, X - 32, Y - 4, 64, 8, T * 20 % 2 < 1 ? "#ffd23f" : "#25c9ba"); return; }
        if (n === "gull") { c.save(); c.translate(X, Y); c.scale(d, 1); c.rotate(Math.sin(T * 20 + X * .05) * .15); box(c, -20, -6, 36, 12, "#fff", 3); box(c, -26, -2, 44, 3, INK); c.restore(); return; }
        for (let i = 1; i < 4; i++) { c.globalAlpha = .45 - i * .1; disc(c, X - d * i * 15, Y, q.r - i * 3, n === "octo" ? "#6340b0" : "#ffd23f"); } c.globalAlpha = 1; if (n === "octo") { disc(c, X, Y, q.r + Math.sin(T * 16) * 2, "#43304d", 3); disc(c, X - 8, Y - 9, 6, "#cbb5f5"); } else spr(c, "nut", X, Y, 46, {rot: T * 14});
      };
      /* 한 화면: 너비 w, 높이 h, 바닥 높이 G (왼쪽 위가 0,0) */
      const scene = (c, w, h, G) => {
        const s = w / WW, vh = h / s, g = G / s; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.scale(s, s); box(c, 0, 0, WW, vh, "#ffb27a"); disc(c, WW / 2, g - 96, 84, "#ffe27a"); for (let i = 0; i < 4; i++) cloud(c, ((i * 170 + T * 6) % (WW + 120)) - 90, 66 + i % 2 * 34, 1.5); box(c, 0, g - 58, WW, 60, "#25a9b8"); for (let i = 0; i < 14; i++) box(c, (i * 83 + T * 10) % (WW + 40) - 30, g - 50 + i * 17 % 40, 26, 3, "#7fe0e0");
        for (const x of [34, WW - 34]) { box(c, x - 5, g - 128, 10, 130, "#5f3620", 2); spr(c, "star", x, g - 136, 30); } ["crab", "gull", "crab", "crab", "gull", "crab"].forEach((n, i) => spr(c, n, 96 + i * 66, g - 14 - Math.abs(Math.sin(T * (st === "ko" ? 9 : 3) + i)) * (st === "ko" ? 14 : 5), 34));
        box(c, 0, g - 3, WW, vh - g + 6, "#c4853a"); box(c, 0, g - 3, WW, 7, "#e8b365"); box(c, 0, g + 4, WW, 3, INK); for (let i = 0; i < 9; i++) box(c, i * 64 + 20, g + 7, 3, vh, "#a96d2e");
        for (const q of shots) bullet(c, q, g);
        [...F].sort((a, b) => (a.st === "atk") - (b.st === "atk")).forEach(o => man(c, o, g)); for (const q of bits_) box(c, q.x - q.s / 2, g - q.y - q.s / 2, q.s, q.s, q.c); for (const q of words_) txt(c, q.s, clamp(q.x, 80, WW - 80), g - q.y - (.8 - q.t) * 40, q.z, q.c, INK); c.restore();
        /* 체력, 필살 게이지, 이긴 판 */
        const bw = w / 2 - 34; [0, 1].forEach(p => { const o = F[p], X = p ? w - 10 - bw : 10, bar = (y, hh, v, col, bg = "#5a4766") => { box(c, X, y, bw, hh, bg, 2.5); const q = (bw - 5) * clamp(v, 0, 100) / 100; box(c, p ? X + 2.5 : X + bw - 2.5 - q, y + 2.5, q, hh - 5, col); }; bar(8, 20, o.see, "#fff", "#5a4766"); { const q = (bw - 5) * o.hp / 100; box(c, p ? X + 2.5 : X + bw - 2.5 - q, 10.5, q, 15, o.hp < 30 ? "#ff5a4e" : "#6fcf52"); } bar(30, 11, o.sp, o.sp >= 100 && T * 6 % 2 < 1 ? "#fff" : "#ffd23f"); if (o.gd < 99) bar(43, 8, o.gd, "#6fb6ff"); const nx = p ? w - 12 : 12; for (let i = 0; i < 2; i++) box(c, p ? w - 26 - i * 19 : 10 + i * 19, 54, 15, 12, i < win[p] ? "#ffd23f" : "rgba(42,27,46,.35)", 2.5); txt(c, o.sp >= 100 ? "필살 준비!" : o.c.n, p ? w - 92 : 92, 61, 15, o.sp >= 100 ? "#ffd23f" : "#fff", INK); });
        disc(c, w / 2, 26, 22, INK); txt(c, String(Math.ceil(Math.max(0, time))), w / 2, 27, 22, time < 10 ? "#ff8a80" : "#fff"); const cy = Math.max(98, h * .38); if (st === "ready") txt(c, t < 1 ? `${round}번째 판` : "준비…", w / 2, cy, 36, "#fff", INK); else if (st === "fight" && t < .6) txt(c, "시작!", w / 2, cy, 46, "#ffd23f", INK); else if (st === "ko") txt(c, res, w / 2, cy, 52, "#ff5a4e", "#fff");
      };
      /* 싸움꾼: 몸은 도트 그림, 주먹과 신발은 따로 그린다 */
      const man = (c, o, g) => {
        const p = o.p, C = o.c, m = o.mv, M = mv(o), u = o.st === "atk" ? clamp(o.t < M.s ? o.t / M.s * .3 : o.t < M.s + M.a ? 1 : 1 - (o.t - M.s - M.a) / M.r, 0, 1) : 0, won = st === "ko" && last === p && o.st === "idle"; c.fillStyle = "rgba(42,27,46,.35)"; c.beginPath(); c.ellipse(o.x, g + 6, 32, 7, 0, 0, 7); c.fill();
        c.save(); c.translate(o.x, g - o.y); if (o.inv > 0 && T * 14 % 2 < 1) c.globalAlpha = .45; c.scale(o.dir, 1); let rot = 0, dx = 0, bob = o.st === "idle" && o.y <= 0 ? Math.abs(Math.sin(T * 5 + p)) * 3 : 0; if (won) bob = Math.abs(Math.sin(T * 8)) * 26; if (o.st === "stun") { rot = -.28; dx = Math.sin(T * 70) * 3; } if (o.st === "dizzy") rot = Math.sin(T * 8) * .2; if (o.st === "down") rot = -Math.min(1, o.t * 5) * 1.5; if (m === "punch") rot = u * .14; if (M === MV.rush) rot = u * .4; if (m === "kick" || m === "air") rot = -u * .22;
        if (o.st === "down") c.translate(Math.min(1, o.t * 5) * 46, Math.min(1, o.t * 5) * -20); if (won) { c.translate(0, -bob); bob = 0; } const shoe = (x, y, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); box(c, -11, -7, 25, 13, GLOVE[p], 3); c.restore(); }, glove = (x, y, r = 13) => { disc(c, x, y, r, GLOVE[p], 3); box(c, x - 5, y - 7, 5, 4, "#fff"); }, limb = (x, y, X, Y) => { c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.strokeStyle = C.arm; c.lineWidth = 7; c.stroke(); };
        const w1 = Math.sin(o.step * .09) * 12; if (o.st !== "down") { shoe(-15 - (o.y > 0 ? 4 : w1), -5 - (o.y > 0 ? 8 : 0)); if (m !== "kick" && m !== "air") shoe(15 + (o.y > 0 ? 6 : w1), -5 - (o.y > 0 ? 14 : 0)); } c.translate(dx, -bob); c.rotate(rot); if (!o.g) glove(-20 + (m === "punch" ? -u * 8 : 0), -38, 12);
        c.save(); c.translate(0, -52); if (C.flip || o.dir < 0) c.scale(-1, 1); spr(c, C.spr, 0, C.y, C.size); c.restore(); if (m === "kick" || m === "air") { const X = 22 + u * (58 + C.long), Y = m === "air" ? -16 + u * 6 : -34 - u * 8; limb(8, -20, X, Y); shoe(X + 4, Y, m === "air" ? .5 : -.35); } if (o.g) { glove(27, -62); glove(30, -38); c.globalAlpha = .35 + o.gd / 300; c.strokeStyle = "#bfe9ff"; c.lineWidth = 6; c.beginPath(); c.arc(8, -50, 48, -1.1, 1.1); c.stroke(); c.globalAlpha = 1; } else if (m === "punch") { const X = 24 + u * (48 + C.long); limb(18, -46, X, -50); glove(X + 4, -50, 15); } else if (m === "sp") { glove(26 + u * 18, -58, 14); glove(26 + u * 18, -40, 14); if (!o.hit && o.t < .22) disc(c, 40, -49, 8 + Math.min(.25, o.t) * 60, "rgba(255,255,255,.75)"); } else glove(won ? 26 : 28, won ? -86 : -44);
        if (o.st === "dizzy") for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; spr(c, "star", Math.cos(a) * 34, -106 + Math.sin(a) * 9, 20); } c.restore();
      };
      return {
        update(dt) {
          T += dt; bits_ = bits_.filter(q => (q.t -= dt) > 0); bits_.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 600 * dt; }); words_ = words_.filter(q => (q.t -= dt) > 0); if (st === "pick") { choose(dt); return; } if ((stop -= dt) > 0) return; t += dt; if (st === "ready" && t > 1.5) { st = "fight"; t = 0; sfx.go(); } if (st === "fight") { time -= dt; auto.forEach((on, p) => on && think(p, dt)); }
          F.forEach(o => move(o, dt)); const [a, b] = F, gap = 68 - Math.abs(a.x - b.x); if (gap > 0 && Math.abs(a.y - b.y) < 60 && a.st !== "down" && b.st !== "down") { const s = a.x < b.x || a.x === b.x && a.dir > 0 ? 1 : -1; a.x = clamp(a.x - s * gap / 2, 34, WW - 34); b.x = clamp(b.x + s * gap / 2, 34, WW - 34); }
          for (const q of shots) { q.x += q.v * dt; const e = F[1 - q.p]; if (!q.off && Math.abs(q.x - e.x) < q.r + 15 && e.y < q.y + q.r - 5 && e.st !== "down" && e.inv <= 0) { q.off = true; strike({x: q.x - Math.sign(q.v) * 20, y: 0, dir: Math.sign(q.v), sp: 0}, e, {d: q.q.d, push: q.last ? 280 : 60, stun: .5, gd: q.q.gd, fix: true}, q.last); q.q.many ? sfx.pop() : sfx.boom(); } } const [s1, s2] = [shots.find(q => !q.p && !q.off), shots.find(q => q.p && !q.off)]; if (s1 && s2 && Math.abs(s1.x - s2.x) < 34) { s1.off = s2.off = true; spark(s1.x, 48, "#fff", 18); sfx.boom(); } shots = shots.filter(q => !q.off && q.x > -40 && q.x < WW + 40);
          if (st === "fight" && (a.hp <= 0 || b.hp <= 0 || time <= 0)) closeRound(); if (st === "ko" && t > 1.8 && !over_) { if (last >= 0 && win[last] >= 2) { over_ = true; A.win(last, `${win[0]} : ${win[1]}`, [H(last).spr, sel[0] === sel[1] ? `${last ? "노란" : "파란"} 장갑 ${H(last).n}` : H(last).n]); } else { round++; fresh(); } }
        },
        draw(c) {
          if (st === "pick") { halves(A, c); [0, 1].forEach(p => seat(A, c, p, (w, h) => shelf(c, p, w, h))); return; }
          if (split) [0, 1].forEach(p => seat(A, c, p, (w, h) => { box(c, -w / 2, -h / 2, w, h, TEAM[p]); c.save(); c.translate(-w / 2, -h / 2); scene(c, w, 178, 160); c.restore(); box(c, -w / 2, -h / 2 + 178, w, 4, INK); pd[p].draw(c); }));
          else if (A.port) { box(c, 0, 0, A.W, A.H, TEAM[0]); scene(c, A.W, 330, 296); box(c, 0, 330, A.W, 4, INK); seat(A, c, 0, () => pd[0].draw(c)); }
          else { scene(c, A.W, A.H, TOUCH ? 222 : 306); [0, 1].forEach(p => { if (!p || !bot) seat(A, c, p, () => pd[p].draw(c)); }); }
          if (!TOUCH && A.port) seat(A, c, 0, () => txt(c, "아래 버튼이나 글자판으로 해요", 0, 90, 18, "#fff"));
        },
        down(x, y, id) { const p = side(A, x, y); if (st === "pick") { if (!bot || half(A, x, y) === 0) touch(p, ...toSeat(A, p, x, y)); return; } const k = pd[p].down(...toSeat(A, p, x, y), id); ptr.set(id, p); if (k) press(p, k); }, move(x, y, id) { const p = ptr.get(id); if (p != null) pd[p].move(...toSeat(A, p, x, y), id); }, up(id) { const p = ptr.get(id); if (p != null) pd[p].up(id); ptr.delete(id); },
        key(k) { if (st === "pick") { for (const p of [0, 1]) { const q = KEY[p][k], w = bot ? 0 : p, s = sel[w]; if (q === "P") lock(w); else if (q && !ok[w]) { const to = q === "L" ? s + (s % 3 ? -1 : 2) : q === "R" ? s + (s % 3 < 2 ? 1 : -2) : q === "U" || q === "G" ? (s + 3) % 6 : s; if (to !== s) { sel[w] = to; sfx.tap(); } } } if (k === "Enter" || k === "Space") lock(k === "Enter" && !bot ? 1 : 0); return; } for (const p of [0, 1]) { const q = KEY[p][k]; if (q) { const w = bot ? 0 : p; K[w].add(q); press(w, q); } } if (k === "Space" && bot) press(0, "P"); }, keyup(k) { for (const p of [0, 1]) if (KEY[p][k]) K[bot ? 0 : p].delete(KEY[p][k]); }, resume() { K.forEach(s => s.clear()); pd.forEach(q => q.clear()); ptr.clear(); }
      };
    }});
}
