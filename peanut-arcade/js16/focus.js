"use strict";
/* ───── 집중력 ───── */

/* 칸 고르기: 눌러서, 또는 방향키로 옮기고 스페이스로 고른다. cols×rows칸, 왼쪽 위 (x0,y0), 한 칸 z */
function cells(cols, rows, x0, y0, z, hit) {
  let cur = 0, on = false;
  return {
    at: k => [x0 + (k % cols) * z, y0 + (k / cols | 0) * z],
    down(x, y) { on = false; const a = Math.floor((x - x0) / z), b = Math.floor((y - y0) / z); if (a >= 0 && a < cols && b >= 0 && b < rows) hit(b * cols + a); },
    key(k) { const a = cur % cols, b = cur / cols | 0; if (k === "Space") { on = true; hit(cur); return; } if (!/^Arrow/.test(k)) return; on = true; if (k === "ArrowLeft" && a) cur--; else if (k === "ArrowRight" && a < cols - 1) cur++; else if (k === "ArrowUp" && b) cur -= cols; else if (k === "ArrowDown" && b < rows - 1) cur += cols; },
    draw(c) { if (!on) return; const [x, y] = this.at(cur); c.strokeStyle = "#fff"; c.lineWidth = 7; c.strokeRect(x + 3, y + 3, z - 6, z - 6); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, z - 6, z - 6); }
  };
}

game({id: "count", kind: 1, name: "숫자 잇기", how: "1부터 25까지 차례대로 빨리 눌러요. 틀리면 1초가 더해져요.", keys: "방향키와 스페이스", low: true, fmt: v => (v / 1000).toFixed(1) + "초", size: () => [360, 430],
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); ["7", "1", "4", "3", "9", "2"].forEach((s, i) => { const x = 11 + (i % 3) * 25, y = 4 + (i / 3 | 0) * 25; box(c, x, y, 23, 23, s === "1" ? "#ffd23f" : PAPER, 2); txt(c, s, x + 12, y + 12, 14); }); },
  start(A) {
    const n = Array.from({length: 25}, (_, i) => i + 1).sort(() => Math.random() - .5); let next = 1, t = 0, no = -1, nt = 0, done = false;
    const show = () => A.hud(`다음 ${Math.min(25, next)}`, t.toFixed(1) + "초");
    const g = cells(5, 5, 10, 78, 68, k => {
      if (done || n[k] < next) return; const [x, y] = g.at(k);
      if (n[k] !== next) { t += 1; no = k; nt = .35; sfx.bad(); fx.shake(6); fx.pop("+1초", x + 34, y + 20, "#ff8a80", 24); return; }
      next++; tone(440 + next * 22, .07); fx.burst(x + 34, y + 34, "#ffd23f", 6); if (next > 25) { done = true; sfx.great(); A.end(Math.round(t * 1000)); }
    }); show();
    return {
      update(dt) { nt -= dt; if (!done) { t += dt; show(); } },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#ffb199"); txt(c, done ? "다 찾았어요!" : "찾을 숫자", done ? A.W / 2 : 130, 40, 24); if (!done) { box(c, 200, 14, 60, 50, "#ffd23f", 3); txt(c, String(next), 230, 41, 32); }
        n.forEach((v, k) => { const [x, y] = g.at(k), d = v < next; box(c, x + 3, y + 3, 62, 62, d ? "#f2947a" : k === no && nt > 0 ? "#ff8a80" : PAPER, d ? 0 : 3); if (!d) txt(c, String(v), x + 34, y + 36, 28); }); g.draw(c);
      }, down: g.down, key: k => g.key(k)
    };
  }});

game({id: "cups", kind: 1, name: "땅콩은 어디에", how: "땅콩이 숨은 컵을 눈으로 따라가요. 컵이 멈추면 골라요. 한 번 틀리면 끝나요.", keys: "1 2 3 4", fmt: v => v + "단계", size: () => [360, 400],
  icon(c) { box(c, 0, 0, 96, 56, "#ffe27a"); box(c, 0, 44, 96, 12, "#96603a"); cup(c, 20, 33, 24, 0); spr(c, "nut", 48, 38, 16); cup(c, 48, 15, 24, 0); cup(c, 76, 33, 24, 0); },
  start(A) {
    let lv = 0, cu, st, t, left, sw, chose = -1, done = false; const Y = 250;
    const X = i => A.W / 2 + (i - (cu.length - 1) / 2) * (cu.length > 3 ? 84 : 108), show = () => A.hud(lv + 1 + "단계");
    const mk = () => { const n = lv > 4 ? 4 : 3, a = ri(0, n - 1); cu = Array.from({length: n}, (_, i) => ({p: i, nut: i === a})); st = "look"; t = 0; left = 3 + lv; sw = null; chose = -1; show(); }; mk();
    const hit = p => { if (st !== "pick" || done) return; const o = cu.find(q => q.p === p); if (!o) return; chose = p; t = 0; st = "open"; if (o.nut) { sfx.great(); fx.burst(X(p), Y, "#ffd23f", 20); fx.pop("찾았다!", X(p), Y - 90, "#ffd23f", 30); } else { done = true; sfx.bad(); fx.shake(9); A.end(lv); } };
    return {
      update(dt) {
        t += dt; if (st === "look" && t > 1.5) { st = "mix"; t = 0; }
        if (st === "mix") { const d = Math.max(.17, .52 - lv * .035); if (!sw) { if (!left) { st = "pick"; return; } left--; const a = ri(0, cu.length - 1); let b = ri(0, cu.length - 2); if (b >= a) b++; sw = [cu.find(o => o.p === a), cu.find(o => o.p === b)]; t = 0; sfx.swish(); } else if (t >= d) { const [a, b] = sw; [a.p, b.p] = [b.p, a.p]; sw = null; } }
        if (st === "open" && !done && t > 1.1) { lv++; mk(); }
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#ffe27a"); box(c, 0, Y + 20, A.W, A.H, "#96603a"); box(c, 0, Y + 20, A.W, 8, "#c4853a"); txt(c, st === "look" ? "땅콩을 잘 봐요" : st === "mix" ? "눈으로 따라가요" : st === "pick" ? "어느 컵일까요?" : done ? "여기 있었어요" : "맞았어요!", A.W / 2, 56, 30);
        const d = Math.max(.17, .52 - lv * .035), s = cu.length > 3 ? 76 : 92;
        cu.map(o => { let x = X(o.p), y = 0, z = 0; if (sw && sw.includes(o)) { const q = sw[0] === o ? sw[1] : sw[0], k = clamp(t / d, 0, 1), e = k * k * (3 - 2 * k), f = sw[0] === o ? 1 : -1; x += (X(q.p) - x) * e; z = f; y = Math.sin(k * 3.14) * 26 * f; } return {o, x, y, z}; }).sort((a, b) => a.z - b.z).forEach(({o, x, y}) => {
          const up = st === "look" ? Math.sin(clamp(t / 1.5, 0, 1) * 3.14) * 78 : st === "open" && (o.p === chose || o.nut) ? Math.min(1, t * 6) * 78 : 0; if (o.nut && up > 4) spr(c, "nut", x, Y + 12, 52); cup(c, x, Y + y - up, s, st === "pick" ? 1 : 0); if (st === "pick") txt(c, String(o.p + 1), x, Y + 78, 24, "#fff"); });
      },
      down(x) { const i = Math.round((x - A.W / 2) / (cu.length > 3 ? 84 : 108) + (cu.length - 1) / 2); hit(i); }, key(k) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (m) hit(m[1] - 1); }, bank: () => lv
    };
  }});
function cup(c, x, y, s) { const a = s * .34, b = s * .46, h = s * .42, w = Math.max(2, s / 24); c.beginPath(); c.moveTo(x - a, y - h); c.lineTo(x + a, y - h); c.lineTo(x + b, y + h); c.lineTo(x - b, y + h); c.closePath(); c.fillStyle = "#ff5a4e"; c.fill(); c.save(); c.clip(); c.fillStyle = PAPER; c.fillRect(x - b, y - h * .1, b * 2, h * .42); c.restore(); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }

/* 보기 고르기 게임의 공통 틀
   make(맞힌 개수) → {q 질문, o 보기들, a 정답 번호, miss 끝날 때 다시 보여 줄 말, big 글자 크기, after 답을 고른 뒤 보여 줄 질문, draw(c) 질문 칸을 직접 그리기}
   화면이 가로로 길면(A.W > A.H) 질문은 왼쪽, 보기는 오른쪽에 온다. qh 질문 칸의 높이. draw는 언제나 가운데가 (180,163)인 칸에 그린다 */
function quiz(A, {time, bg, title, make, review, qh = 166}) {
  const land = A.W > A.H, B = land ? [12, 80, A.W - 300, A.H - 94] : [12, 80, 336, qh], up = B[1] + B[3];
  let left = time, n = 0, st = "ask", t = 0, q = make(0), chose = -1, done = false; const miss = []; A.stat = {ok: 0, no: 0, miss};
  const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초"); show(); const two = () => q.o.length === 4;
  const R = i => land ? [A.W - 276, 80 + i * (A.H - 86) / q.o.length, 264, (A.H - 86) / q.o.length - 8] : two() ? [12 + (i % 2) * 171, up + 22 + (i >> 1) * 100, 165, 90] : [12, up + 16 + i * (q.o.length === 2 ? 102 : 70), 336, q.o.length === 2 ? 90 : 62];
  const hit = i => { if (done || st !== "ask" || i >= q.o.length) return; chose = i; t = 0; const [x, y, w, h] = R(i); if (q.D) q.D[i === q.a ? "ok" : "no"](q.me); if (i === q.a) { st = "yes"; n++; A.stat.ok++; sfx.good(); fx.burst(x + w / 2, y + h / 2, "#ffd23f", 12); } else { st = "no"; A.stat.no++; sfx.bad(); fx.shake(7); if (q.miss && !miss.includes(q.miss)) miss.push(q.miss); } show(); };
  return {
    /* 답을 보여 주는 동안에는 시간이 흐르지 않는다 */
    update(dt) { if (done) return; t += dt; if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `${review}: ${miss.slice(-4).join(" / ")}` : ""); } } else if (t > (q.hold || (st === "yes" ? .4 : 1.7))) { st = "ask"; q = make(n); chose = -1; } },
    draw(c) {
      box(c, 0, 0, A.W, A.H, bg); box(c, 12, 14, A.W - 24, 18, PAPER, 3); box(c, 15, 17, (A.W - 30) * clamp(left / time, 0, 1), 12, left < 8 ? CORAL : "#25c9ba"); const ti = q.title || title; ti.length > 17 && typeof fitTxt === "function" ? fitTxt(c, ti, A.W / 2, 58, A.W - 24, 20) : txt(c, ti, A.W / 2, 58, 20); box(c, ...B, PAPER, 4);
      if (q.draw) { c.save(); c.translate(B[0] + B[2] / 2 - 180, B[1] + B[3] / 2 - 163); q.draw(c, st); c.restore(); } else wrap(c, st === "ask" ? q.q : q.after || q.q, B[0] + B[2] / 2, B[1] + B[3] / 2, B[2] - 30, q.big || 26);
      q.o.forEach((s, i) => { const [x, y, w, h] = R(i), ok = st !== "ask" && i === q.a, no = st === "no" && i === chose; box(c, x, y, w, h, ok ? "#ffd23f" : no ? "#ff8a80" : PAPER, 4); wrap(c, s, x + w / 2, y + h / 2 + 1, w - 20, q.osize || (two() ? s.length > 7 ? 21 : 28 : s.length > 16 ? 20 : 26)); });
    },
    down(x, y) { if (st !== "ask" && q.hold && t > .5) { t = 99; return; } if (q.tap && st === "ask" && y > 80 && y < up && x < B[0] + B[2]) { q.tap(); return; } q.o.forEach((_, i) => { const [a, b, w, h] = R(i); if (x > a && x < a + w && y > b && y < b + h) hit(i); }); }, key(k) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (m) hit(m[1] - 1); else if (k === "Space") { if (st !== "ask" && q.hold) t = 99; else if (q.tap) q.tap(); } }, bank: () => n
  };
}
/* 순서를 섞어 하나씩 꺼내 주는 통. 다 쓰면 다시 섞는다 */
function deck(list) { let l = []; return () => { if (!l.length) l = [...list].sort(() => Math.random() - .5); return l.pop(); }; }
/* 정답과 보기를 섞는다 */
function mix(right, others) { const o = [right, ...others].sort(() => Math.random() - .5); return {o, a: o.indexOf(right)}; }

game({id: "color", kind: 1, name: "글자 색 맞히기", how: "글자의 뜻에 속지 말고 색을 골라요. 8개를 맞히면 뜻을 묻는 문제도 섞여 나와요. 40초예요.", keys: "1 2 3 4", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#cbb5f5"); box(c, 8, 6, 80, 26, PAPER, 2); txt(c, "빨강", 48, 20, 19, "#2f7de1", INK); ["#ff5a4e", "#2f7de1", "#6fcf52", "#ffd23f"].forEach((k, i) => box(c, 10 + i * 20, 38, 16, 12, k, 2)); },
  start(A) {
    const C = [["빨강", "#ff5a4e"], ["파랑", "#2f7de1"], ["초록", "#4fb83a"], ["노랑", "#ffd23f"], ["보라", "#9a5be8"]]; let last = "";
    return quiz(A, {time: 40, bg: "#cbb5f5", title: "", make(n) { let w, k; do { w = pick(C); k = pick(C); } while (w === k || w[0] + k[0] === last); last = w[0] + k[0]; const mean = n >= 8 && Math.random() < .4, r = mean ? w : k, x = mean ? k : w, rest = C.filter(q => q !== r && q !== x).sort(() => Math.random() - .5).slice(0, 2); return {...mix(r[0], [x[0], ...rest.map(q => q[0])]), title: mean ? "글자의 뜻은?" : "글자의 색은?", draw: c => txt(c, w[0], A.W / 2, 166, 92, k[1], INK)}; }});
  }});
