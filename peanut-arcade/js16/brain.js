"use strict";
/* ───── 두뇌 회전 (파도 2048, 등대 신호, 다른 조개 찾기는 puzzle.js) ───── */

/* 번개 셈: 학년마다 [처음에 나오는 셈들], [익숙해지면 섞이는 셈들]. 셈 하나는 [식, 답] 또는 [식, 답, [다른 보기 셋]] */
const CALC = (() => {
  const p = (a, b) => [`${a} + ${b}`, a + b], m = (a, b) => [`${a} − ${b}`, a - b], x = (a, b) => [`${a} × ${b}`, a * b], d = (a, b) => [`${a * b} ÷ ${a}`, b], r1 = v => +v.toFixed(2), fr = (a, b) => { const g = (x, y) => y ? g(y, x % y) : x, k = g(a, b); return b / k === 1 ? String(a / k) : `${a / k}/${b / k}`; };
  return [
    [[() => p(ri(1, 6), ri(1, 4)), () => { const a = ri(4, 9); return m(a, ri(1, a - 1)); }], [() => { const a = ri(4, 9); return p(a, ri(11 - a, 9)); }, () => { const b = ri(3, 9); return m(ri(11, 9 + b), b); }, () => p(ri(1, 5) * 10 + ri(1, 4), ri(1, 5))]],
    [[() => p(ri(12, 48), ri(11, 39)), () => { const a = ri(31, 95); return m(a, ri(11, a - 8)); }], [() => x(ri(2, 9), ri(2, 9)), () => x(ri(2, 9), ri(2, 9)), () => p(ri(25, 68), ri(15, 59))]],
    [[() => d(ri(2, 9), ri(2, 9)), () => p(ri(11, 49) * 10, ri(11, 49) * 10)], [() => x(ri(11, 34), ri(2, 6)), () => { const a = ri(40, 95) * 10; return m(a, ri(12, 39) * 10); }, () => d(ri(2, 9), ri(11, 24)), () => { const b = ri(5, 12), a = ri(1, b - 1); return [`1 − ${a}/${b}`, `${b - a}/${b}`, [`${a}/${b}`, `${b - a + 1}/${b}`, `${b - a}/${b + 1}`].map((s, i) => s === `${b - a}/${b}` ? `${b + 1}/${b}` : s)]; }]],
    [[() => x(ri(2, 9) * 10, ri(2, 9) * 10), () => p(ri(12, 88) * 100, ri(12, 88) * 100)], [() => { const a = ri(2, 9), b = ri(2, 9); return [`${a * b * 10} ÷ ${a * 10}`, b]; }, () => { const b = ri(5, 11), a = ri(1, b - 3), c = ri(1, b - 1 - a); return [`${a}/${b} + ${c}/${b}`, `${a + c}/${b}`, [`${a + c}/${b * 2}`, `${a + c + 1}/${b}`, `${Math.max(1, a + c - 1)}/${b + 1}`]]; }, () => { const a = ri(3, 18), c = ri(3, 18); return [`${a / 10} + ${c / 10}`, r1((a + c) / 10)]; }, () => { const a = ri(11, 30), c = ri(2, a - 3); return [`${a / 10} − ${c / 10}`, r1((a - c) / 10)]; }]],
    [[() => { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9); return [`${a} + ${b} × ${c}`, a + b * c, [(a + b) * c]]; }, () => { const a = ri(3, 9), b = ri(2, 6), c = ri(2, 6); return [`(${a} + ${b}) × ${c}`, (a + b) * c, [a + b * c]]; }], [() => { const a = ri(2, 9), b = ri(3, 9); return [`${a / 10} × ${b}`, r1(a * b / 10)]; }, () => { const a = pick([2, 3, 4]), k = pick([2, 3]); return [`1/${a} + 1/${a * k}`, fr(k + 1, a * k), [`2/${a + a * k}`, `1/${a * k + 1}`, `2/${a * k + 1}`]]; }, () => { const b = ri(3, 8), k = ri(2, 6), a = ri(2, b - 1); return [`${b * k} × ${a}/${b}`, a * k]; }, () => { const c = ri(2, 6), v = ri(2, 6), a = ri(12, 30); return [`${a} − ${c * v} ÷ ${c}`, a - v]; }]],
    [[() => { const a = ri(2, 9), b = ri(2, 9); return [`${r1(a * b / 10)} ÷ ${a / 10}`, b]; }, () => { const b = ri(3, 9), k = ri(2, 5); return [`${k} ÷ 1/${b}`, k * b]; }], [() => { const a = ri(2, 9), b = ri(2, 9); return [`${a / 10} × ${b / 10}`, r1(a * b / 100)]; }, () => { const q = pick([10, 20, 25, 50, 75]), w = ri(2, 9) * (q % 10 ? 40 : 20); return [`${w}의 ${q}%`, w * q / 100]; }, () => { const a = ri(1, 4), b = ri(2, 6), v = ri(2, 5); return [`${a * v}/${a * v + b} ÷ ${a}/${a * v + b}`, v]; }, () => { const a = ri(2, 7), b = ri(2, 7), k = ri(2, 6); return [`${a} : ${b} = ${a * k} : □`, b * k]; }]]
  ];
})();
game({id: "calc", kind: STUDY ? 10 : 2, name: "번개 셈", how: "50초 동안 계산 문제를 풀어요. 맞힐수록 조금씩 어려워져요.", keys: "1 2 3 4", levels: ["1학년 한 자리 덧셈·뺄셈", "2학년 두 자리 셈·구구단", "3학년 나눗셈·큰 덧셈", "4학년 큰 수·분수·소수", "5학년 섞인 셈·약분", "6학년 분수·소수 나눗셈"], fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#ffd23f"); txt(c, "7×8", 48, 19, 26, "#fff", INK); ["54", "56"].forEach((s, i) => { box(c, 14 + i * 36, 35, 32, 17, PAPER, 2); txt(c, s, 30 + i * 36, 44, 12); }); },
  start(A) {
    let last = "";
    return quiz(A, {time: 50, bg: "#ffd23f", title: "얼마일까요?", review: "다시 볼 셈", make(n) {
      let q; do q = pick(CALC[A.lv][n < 4 ? 0 : Math.random() < .3 ? 0 : 1])(); while (q[0] === last); last = q[0]; const [s, v, bad = []] = q, w = new Set(bad.map(String).filter(x => x !== String(v)).slice(0, 3)), fr = /\//.test(v), dec = !fr && !Number.isInteger(+v), big = v >= 1000 ? 100 : v >= 200 ? 10 : 1;
      if (fr) { const [a, b] = v.split("/").map(Number); for (let i = 0; w.size < 3; i++) { const p = Math.max(1, a + ri(-2, 2 + i % 9)), q = Math.max(2, b + pick([0, 0, 1, -1])); if (p * b !== q * a) w.add(`${p}/${q}`); } }
      for (let i = 0; w.size < 3; i++) { const e = pick([-10, -3, -2, -1, 1, 2, 3, 10]) * (dec ? String(v).split(".")[1].length > 1 ? .01 : .1 : big), x = +(+v + e).toFixed(2); if (x > 0 && x !== +v) w.add(String(x)); else if (i > 60) w.add(String(+(v + i * (dec ? .1 : 1)).toFixed(2))); }
      const ans = s.includes("□") ? s.replace("□", v) : `${s} = ${v}`; return {...mix(String(v), [...w]), q: s, after: ans, miss: ans, big: s.length > 14 ? 30 : s.length > 9 ? 36 : 46};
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
