"use strict";
/* ───── 손으로 움직여 푸는 게임의 공통 틀 ─────
   work    끌기·누르기로 푸는 놀이. 화면은 360×500
   padGame 그림을 보고 숫자판으로 답하는 놀이
   두 틀 모두 틀린 문제를 기억했다가 몇 문제 뒤에 다시 낸다 */
/* 문제를 고른다. make(n)은 {k 같은 문제인지 가리는 말, m 다시 볼 말, init(q) 처음 상태로 돌리기, …} */
function chooser(make) {
  const again = [], seen = []; let gap = 0; // 최근 여섯 문제와 같은 것은 될 수 있으면 피한다
  return {
    next(n) { let q; if (again.length && ++gap > 2) { q = again.shift(); gap = 0; } else for (let i = 0; i < 40; i++) { q = make(n); if (!seen.includes(q.k) && !again.some(r => r.k === q.k)) break; } seen.push(q.k); if (seen.length > 6) seen.shift(); if (q.init) q.init(q); return q; },
    back(q) { if (!again.includes(q)) again.push(q); }
  };
}
/* o: {bg, time 초 또는 rounds 판수(점수의 평균이 기록), u 단위, title(q), draw(c, q, st, t, T), spots(q) 누르는 칸들, tap(i, q, W), down·move·up(x, y, q, W) 끌기,
       slide(q, 방향, dt) 왼쪽·오른쪽 키를 누르고 있을 때, arrow(k, q, W) 방향키, btns(q) [[글, 누르면 할 일, 색]…], update(dt, q, W), num 숫자 키로 칸 고르기}
   W: win(풀이) 맞음 · lose(풀이) 틀림 · slip(말, x, y) 실수했지만 계속 · shot(점수, 풀이) 판수로 할 때 · add(n) 점수 더하기 */
function work(A, o) {
  const TM = o.time || 0, N = o.rounds || 0, C = chooser(o.make), miss = []; let left = TM, n = 0, i = N ? -1 : 0, sum = 0, q, st, t = 0, T = 0, note = "", slip = false, cur = -1, see = false, held = 0, grab = false, done = false;
  A.stat = {ok: 0, no: 0, miss}; const show = () => N ? A.hud(`${Math.min(N, i + 1)} / ${N}`, i || st !== "ask" ? Math.round(sum / Math.max(1, i + (st !== "ask" ? 1 : 0))) + "점" : "") : A.hud(n + (o.u || "개"), Math.ceil(Math.max(0, left)) + "초");
  const end = () => { done = true; A.end(N ? Math.round(sum / N) : n, miss.length ? `다시 볼 문제: ${miss.slice(-4).map(esc).join(" / ")}` : N ? "모두 비슷하게 맞혔어요!" : ""); }, add = () => { miss.includes(q.m) || miss.push(q.m); };
  const nextOne = () => { if (N && ++i >= N) { i = N - 1; end(); return; } q = C.next(N ? i : n); st = "ask"; t = 0; slip = false; cur = -1; show(); }, close = (s, x) => { st = s; t = 0; note = x; show(); };
  const W = {
    get n() { return n; }, win(x, pt = 1) { if (st !== "ask" || done) return; if (slip) { A.stat.no++; C.back(q); } else A.stat.ok++; n += pt; sfx.great(); fx.burst(180, 240, "#ffd23f", 26); close("yes", x); },
    lose(x) { if (st !== "ask" || done) return; A.stat.no++; add(); C.back(q); sfx.bad(); fx.shake(6); close("no", x); },
    slip(s, x = 180, y = 250, pen = 2) { if (st !== "ask" || done) return; slip = true; left -= pen; add(); sfx.bad(); fx.shake(4); fx.pop(s, clamp(x, 100, 260), y, "#ffd23f", 18); show(); },
    shot(p, x) { if (st !== "ask" || done) return; sum += p; if (p >= 70) { A.stat.ok++; p >= 90 ? sfx.great() : sfx.good(); fx.burst(180, 240, "#ffd23f", 22); } else { A.stat.no++; add(); sfx.bad(); } fx.pop(p + "점", 180, 210, "#ffd23f", 30); close(p >= 70 ? "yes" : "no", x); },
    add(k = 1) { n += k; A.stat.ok++; show(); }
  };
  nextOne(); const btn = () => o.btns ? o.btns(q, W) : [], bR = (k, l) => { const w = 336 / l; return [12 + k * w + (k ? 4 : 0), 438, w - (k ? 4 : 0) - (k < l - 1 ? 4 : 0), 52]; };
  const all = () => { const s = o.spots ? o.spots(q) : [], b = btn(); return [...s.map((r, k) => ({r, go: () => o.tap(k, q, W)})), ...b.map((v, k) => ({r: bR(k, b.length), go: v[1]}))]; };
  const go = () => { if (t > .5) nextOne(); };
  return {
    update(dt) { if (done) return; T += dt; t += dt; if (st === "ask") { if (TM) { left -= dt; show(); if (left <= 0) { end(); return; } } if (held && o.slide) o.slide(q, held, dt); if (o.update) o.update(dt, q, W); } else if (t > (st === "yes" ? 2.4 : 7)) nextOne(); },
    draw(c) {
      box(c, 0, 0, 360, 500, o.bg); if (TM) timeBar(c, A, left, TM); else for (let k = 0; k < N; k++) box(c, 12 + k * 336 / N, 12, 336 / N - 4, 14, k < i || k === i && st !== "ask" ? "#25c9ba" : k === i ? "#ffd23f" : PAPER, 2.5);
      const s = o.title(q); c.font = '19px Gal,"Malgun Gothic",sans-serif'; if (c.measureText(s).width < 375) fitTxt(c, s, 180, 61, 336, 22, o.ink); else wrap(c, s, 180, 60, 330, s.length > 34 ? 17 : 19, o.ink); o.draw(c, q, st, t, T); if (o.num && o.num !== 2 && !TOUCH && st === "ask") o.spots(q).forEach((r, k) => { box(c, r[0] + 3, r[1] + 3, 15, 15, "#fff", 1.5); txt(c, String(k + 1), r[0] + 10.5, r[1] + 11, 10); });
      if (st === "ask") btn().forEach((v, k, l) => { const r = bR(k, l.length); box(c, ...r, v[2] || INK, 4); fitTxt(c, v[0], r[0] + r[2] / 2, r[1] + r[3] / 2 + 1, r[2] - 12, 19, v[2] ? INK : "#fff"); }); else { box(c, 12, 430, 336, 62, st === "yes" ? "#ffe884" : "#ffc4bd", 4); wrap(c, note, 172, 461, 300, note.length > 44 ? 14 : note.length > 30 ? 15 : note.length > 22 ? 16 : 18); if (t > .5) { c.fillStyle = INK; c.beginPath(); c.moveTo(334, 478); c.lineTo(342, 483); c.lineTo(334, 488); c.fill(); } }
      if (see && st === "ask") { const f = all()[cur]; if (f) { const [x, y, w, h] = f.r; c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(x, y, w, h); c.lineWidth = 3; c.strokeStyle = "#fff"; c.strokeRect(x, y, w, h); } }
    },
    down(x, y) { if (done) return; see = false; if (st !== "ask") { go(); return; } const b = btn(), k = b.findIndex((_, j) => inBox(bR(j, b.length), x, y)); if (k >= 0) { b[k][1](); return; } if (o.down) { grab = true; o.down(x, y, q, W); return; } const j = o.spots(q).findIndex(r => inBox(r, x, y)); if (j >= 0) o.tap(j, q, W); },
    move(x, y) { if (grab && st === "ask" && o.move) o.move(x, y, q, W); }, up() { if (grab && o.up && st === "ask") o.up(q, W); grab = false; },
    key(k) { if (done) return; const ok = k === "Space" || /Enter$/.test(k), a = /^Arrow(Left|Right|Up|Down)$/.exec(k), m = /^(?:Digit|Numpad)([1-9])$/.exec(k);
      if (st !== "ask") { if (ok) go(); return; } if (m && o.num) { const s = o.spots(q); if (s[m[1] - 1]) o.tap(m[1] - 1, q, W); return; } if (a && o.slide && /Left|Right/.test(k)) { held = a[1] === "Left" ? -1 : 1; return; } if (a && o.arrow) { o.arrow(a[1], q, W); return; }
      const L = all(); if (a) { if (!see || !L[cur]) { see = true; cur = 0; return; } const [x, y, w, h] = L[cur].r, X = x + w / 2, Y = y + h / 2, D = {Left: [-1, 0], Right: [1, 0], Up: [0, -1], Down: [0, 1]}[a[1]]; let b = -1, s = 1e9; L.forEach((f, j) => { const u = f.r[0] + f.r[2] / 2 - X, v = f.r[1] + f.r[3] / 2 - Y, p = u * D[0] + v * D[1], z = Math.abs(u * D[1]) + Math.abs(v * D[0]); if (j !== cur && p > 3 && p + z * 2.5 < s) { s = p + z * 2.5; b = j; } }); if (b >= 0) cur = b; return; }
      if (ok) { if (see && L[cur]) L[cur].go(); else { const b = btn(); if (b.length === 1) b[0][1](); else { see = true; cur = 0; } } } },
    keyup(k) { if (/^Arrow(Left|Right)$/.test(k)) held = 0; }, bank: () => N ? Math.round(sum / N) : n
  };
}
const workSize = () => [360, 500], padSize = (w, h) => wide(w, h) ? [640, 420] : [360, 540];
/* make(n) → {t 물음, d(c, st) 그림 (336×206 안에), v [답…], l [답 이름…], u 단위, y 풀이, m 다시 볼 말, k} */
function padGame(A, {time, bg, max = 4, make}) {
  const land = A.W > A.H, P = land ? [12, 86, 364, 322] : [12, 84, 336, 214], S = land ? [390, 86, 238, 50] : [40, 306, 280, 50], KP = land ? [387, 144, 244, 268] : [8, 364, 344, 170], C = chooser(make), miss = []; let left = time, n = 0, q, i, st, t = 0, bad = "", done = false; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초"), mk = () => { q = C.next(n); i = 0; st = "ask"; t = 0; bad = ""; };
  const K = keypad(KP, {max, ok(s) { if (done || st !== "ask") return; if (+s === q.v[i]) { if (++i < q.v.length) { sfx.eat(i); return; } st = "yes"; n++; A.stat.ok++; sfx.great(); fx.burst(P[0] + P[2] / 2, P[1] + 100, "#ffd23f", 24); } else { st = "no"; bad = s; A.stat.no++; miss.includes(q.m) || miss.push(q.m); C.back(q); sfx.bad(); fx.shake(6); } t = 0; show(); }}); mk(); show(); const go = () => { if (t > .5) { K.s = ""; mk(); show(); } };
  return {
    update(dt) { if (done) return; t += dt; K.update(dt); if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 문제: ${miss.slice(-3).map(esc).join(" / ")}` : ""); } } else if (t > (st === "yes" ? 2 : 7)) go(); },
    draw(c) { box(c, 0, 0, A.W, A.H, bg); timeBar(c, A, left, time); fitTxt(c, q.t, A.W / 2, 57, A.W - 24, 22); box(c, ...P, PAPER, 4); c.save(); c.translate(P[0] + P[2] / 2 - 168, P[1] + (land ? 24 : 4)); q.d(c, st); c.restore();
      const end = st !== "ask", N = land ? [20, 338, 348, 62] : [12, 300, 336, 62]; box(c, ...S, "#fff", 4); const w = S[2] / q.v.length; q.v.forEach((v, k) => { const x = S[0] + w * (k + .5), s = k < i || end ? String(v) : k === i ? K.s : "", l = q.l ? q.l[k] : ""; if (k) box(c, S[0] + w * k - 1, S[1], 3, S[3], INK); if (l) txt(c, l, S[0] + w * k + 34, S[1] + 27, 15, "#7a2430"); const X = l ? x + 28 : x; if (s) fitTxt(c, s + (q.u || ""), X, S[1] + 27, w - (l ? 70 : 20), 27); else if (k === i) txt(c, l ? "?" : "답", X, S[1] + 27, 22, "#b9b2a6"); }); K.draw(c);
      if (end) { box(c, ...N, st === "yes" ? "#ffe884" : "#ffc4bd", 4); wrap(c, (st === "no" ? `${bad}${q.u || ""}? ` : "") + q.y, N[0] + N[2] / 2, N[1] + N[3] / 2, N[2] - 24, q.y.length > 26 ? 15 : 18); } },
    down(x, y) { if (st !== "ask") go(); else K.down(x, y); }, key(k) { if (st !== "ask") { if (k === "Space" || /Enter$/.test(k)) go(); } else K.key(k); }, bank: () => n
  };
}
/* 분수를 가로로 이어 쓰기. L: "×" 같은 글이나 [분자, 분모]. 분모가 1이면 자연수로 쓴다. [자연수, 분자, 분모]는 대분수 */
function mathRow(c, L, x, y, s, col = INK) { const F = n => { c.font = `${n}px Gal,"Malgun Gothic",sans-serif`; }; F(s); const wd = v => c.measureText(String(v)).width, w = L.map(p => typeof p === "string" ? wd(p) : p.length === 3 ? wd(p[0]) + Math.max(wd(p[1]), wd(p[2])) * .8 + 8 : p[1] === 1 ? wd(p[0]) : Math.max(wd(p[0]), wd(p[1])) + 4), g = s * .32; let X = x - (w.reduce((a, b) => a + b, 0) + g * (L.length - 1)) / 2; const fr = (a, b, X, w, s) => { txt(c, String(a), X + w / 2, y - s * .62, s, col); box(c, X, y - 1.5, w, 3, col); txt(c, String(b), X + w / 2, y + s * .68, s, col); }; L.forEach((p, i) => { if (typeof p === "string") txt(c, p, X + w[i] / 2, y, s, col); else if (p.length === 3) { const a = wd(p[0]); txt(c, String(p[0]), X + a / 2, y, s, col); fr(p[1], p[2], X + a + 4, w[i] - a - 4, s * .8); } else if (p[1] === 1) txt(c, String(p[0]), X + w[i] / 2, y, s, col); else fr(p[0], p[1], X, w[i], s); X += w[i] + g; }); }
const red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
