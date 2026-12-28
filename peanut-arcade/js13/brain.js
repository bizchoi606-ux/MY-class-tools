"use strict";
/* ───── 두뇌 회전 (파도 2048, 등대 신호, 다른 조개 찾기는 puzzle.js) ───── */

game({id: "calc", kind: STUDY ? 10 : 2, name: "번개 셈", how: "40초 동안 계산 문제를 풀어요. 맞힐수록 조금씩 어려워져요.", keys: "1 2 3 4", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#ffd23f"); txt(c, "7×8", 48, 19, 26, "#fff", INK); ["54", "56"].forEach((s, i) => { box(c, 14 + i * 36, 35, 32, 17, PAPER, 2); txt(c, s, 30 + i * 36, 44, 12); }); },
  start(A) {
    let last = "";
    return quiz(A, {time: 40, bg: "#ffd23f", title: "얼마일까요?", review: "다시 볼 셈", make(n) {
      let s, v; do {
        const k = n < 4 ? 0 : n < 9 ? pick([1, 2]) : n < 16 ? pick([1, 2, 3]) : pick([2, 3, 4, 5]); let a, b, d;
        if (k === 0) { a = ri(3, 9); b = ri(3, 9); s = `${a} + ${b}`; v = a + b; } else if (k === 1) { a = ri(12, 58); b = ri(11, 39); s = `${a} + ${b}`; v = a + b; } else if (k === 2) { a = ri(31, 95); b = ri(11, a - 8); s = `${a} − ${b}`; v = a - b; }
        else if (k === 3) { a = ri(3, 9); b = ri(3, 9); s = `${a} × ${b}`; v = a * b; } else if (k === 4) { a = ri(3, 9); b = ri(3, 9); d = ri(2, 19); s = `${a} × ${b} + ${d}`; v = a * b + d; } else { b = ri(3, 9); v = ri(4, 15); s = `${b * v} ÷ ${b}`; }
      } while (s === last); last = s;
      const w = new Set(); while (w.size < 3) { const x = v + pick([-10, -3, -2, -1, 1, 2, 3, 10]); if (x > 0) w.add(x); } return {...mix(String(v), [...w].map(String)), q: s, after: `${s} = ${v}`, miss: `${s} = ${v}`, big: 46};
    }});
  }});

game({id: "pair", kind: 2, name: "카드 짝 맞추기", how: "카드를 두 장씩 뒤집어 같은 그림을 찾아요. 적게 뒤집을수록 좋은 기록이에요.", keys: "방향키와 스페이스", low: true, fmt: v => v + "번", size: () => [360, 400],
  icon(c) { box(c, 0, 0, 96, 56, "#25c9ba"); [["nut", 0], ["", 1], ["nut", 2]].forEach(([n, i]) => { box(c, 8 + i * 28, 10, 24, 36, n ? PAPER : "#ff5a4e", 2); if (n) spr(c, n, 20 + i * 28, 28, 19); else box(c, 14 + i * 28, 17, 12, 22, "#ffb7b0"); }); },
  start(A) {
    const names = ["cap", "octo", "nut", "gem", "fish", "crab", "star", "bomb"], cd = [...names, ...names].sort(() => Math.random() - .5).map(n => ({n, up: 0, f: 0, ok: false})); let op = [], tries = 0, wait = 0, done = false; A.hud("0번");
    const g = cells(4, 4, 12, 52, 84, k => {
      const o = cd[k]; if (done || wait > 0 || o.ok || o.up) return; o.up = 1; op.push(o); sfx.flip(); if (op.length < 2) return; tries++; A.hud(tries + "번");
      if (op[0].n === op[1].n) { op.forEach(q => { q.ok = true; const [x, y] = g.at(cd.indexOf(q)); fx.burst(x + 42, y + 42, "#ffd23f", 10); }); op = []; sfx.good(); if (cd.every(q => q.ok)) { done = true; sfx.great(); A.end(tries); } } else wait = .85;
    });
    return {
      update(dt) { if (wait > 0 && (wait -= dt) <= 0) { op.forEach(o => o.up = 0); op = []; } cd.forEach(o => o.f = RM ? o.up : clamp(o.f + (o.up ? 1 : -1) * dt * 7, 0, 1)); },
      draw(c) { box(c, 0, 0, A.W, A.H, "#25c9ba"); txt(c, done ? "모두 찾았어요!" : "같은 그림을 찾아요", A.W / 2, 28, 20); cd.forEach((o, k) => { const [x, y] = g.at(k), w = 76 * Math.abs(o.f * 2 - 1), l = x + 42 - w / 2, face = o.f > .5; if (w < 3) return; box(c, l, y + 4, w, 76, face ? o.ok ? "#ffe884" : PAPER : "#ff5a4e", 3); if (face && w > 50) spr(c, o.n, x + 42, y + 42, 56); else if (!face && w > 30) box(c, l + 14, y + 18, w - 28, 48, "#ffb7b0"); }); g.draw(c); },
      down: g.down, key: k => g.key(k)
    };
  }});

game({id: "lamp", kind: 2, name: "등불 끄기", how: "등불을 누르면 위아래와 양옆 등불도 함께 바뀌어요. 90초 동안 모두 끄는 판을 많이 깨요.", keys: "방향키와 스페이스", fmt: v => v + "판", size: () => [360, 440],
  icon(c) { box(c, 0, 0, 96, 56, "#26438a"); for (let i = 0; i < 6; i++) lamp(c, 22 + (i % 3) * 26, 15 + (i / 3 | 0) * 26, 22, i === 1 || i === 3 || i === 4 || i === 5); },
  start(A) {
    let left = 90, lv = 0, on, need, used, wait = 0, done = false; const show = () => A.hud(lv + "판", Math.ceil(Math.max(0, left)) + "초");
    const flip = k => { const x = k % 3, y = k / 3 | 0; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const p = x + a, q = y + b; if (p >= 0 && p < 3 && q >= 0 && q < 3) on[q * 3 + p] ^= 1; }); };
    const mk = () => { on = Array(9).fill(0); need = Math.min(5, 1 + (lv + 1 >> 1)); used = 0; [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5).slice(0, need).forEach(flip); }; mk(); show();
    const g = cells(3, 3, 12, 88, 112, k => { if (done || wait > 0) return; flip(k); used++; sfx.lamp(on[k]); if (on.every(v => !v)) { lv++; wait = .7; show(); sfx.great(); fx.pop("다 껐다!", A.W / 2, 270, "#ffd23f", 40); } });
    return {
      update(dt) { if (done) return; if (wait > 0) { if ((wait -= dt) <= 0) mk(); return; } left -= dt; show(); if (left <= 0) { done = true; A.end(lv); } },
      draw(c) { box(c, 0, 0, A.W, A.H, "#26438a"); box(c, 12, 14, 336, 18, PAPER, 3); box(c, 15, 17, 330 * clamp(left / 90, 0, 1), 12, left < 10 ? CORAL : "#25c9ba"); txt(c, `${need}번 만에 끌 수 있어요 · 지금 ${used}번`, A.W / 2, 62, 18, "#fff"); on.forEach((v, k) => { const [x, y] = g.at(k); box(c, x + 4, y + 4, 104, 104, v ? "#3d62bd" : "#1b2f66"); lamp(c, x + 56, y + 56, 84, v); }); g.draw(c); },
      down: g.down, key: k => g.key(k), bank: () => lv
    };
  }});
function lamp(c, x, y, s, on) { const u = s / 22, l = Math.max(1.5, 1.2 * u); if (on) { c.globalAlpha = .25; disc(c, x, y, s * .56, "#ffe27a"); c.globalAlpha = 1; } box(c, x - 4 * u, y - 10 * u, 8 * u, 3 * u, INK); box(c, x - 7 * u, y - 7 * u, 14 * u, 14 * u, on ? "#ffd23f" : "#3a3f66", l); box(c, x - 3 * u, y - 3 * u, 6 * u, 7 * u, on ? "#fff" : "#2c3054"); box(c, x - 8 * u, y + 7 * u, 16 * u, 3 * u, INK); }
