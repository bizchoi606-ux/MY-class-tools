"use strict";
/* ───── 사회 새 게임의 공통 틀 ───── 모두 lab.js의 work 위에서 돈다
   scene 그림을 보며 보기 고르기 · doors 물건을 알맞은 문으로 보내기 · pins 지도에서 자리 짚기 · geo 경도와 위도로 지도 그리기 */
const optR = n => n > 3 ? many(n, i => [14 + (i % 2) * 168, 332 + (i / 2 | 0) * 48, 164, 44]) : many(n, i => [20, 424 - (n - i) * 46, 320, 42]);
const optDraw = (c, q, R, st) => q.o.forEach((s, i) => { const r = R[i]; box(c, ...r, st === "ask" ? PAPER : i === q.a ? "#ffd23f" : i === q.p ? "#ff8a80" : "#e4e0d6", 4); (R.length > 3 && s.length > 10 ? wrap(c, s, r[0] + r[2] / 2 + 6, r[1] + r[3] / 2 + 1, r[2] - 30, 14) : fitTxt(c, s, r[0] + r[2] / 2 + 6, r[1] + r[3] / 2 + 1, r[2] - 34, 18)); });
/* list는 quizLines로 만든 문제들. draw(c, q, st, t, T)는 84~280 높이에 그림을 그린다. q.n은 지금까지 맞힌 수 */
function scene(A, {name, list, time = 90, bg, draw}) {
  const D = BOX.deck(name + A.lv, list, q => q.q);
  return work(A, {time, bg, num: true, title: q => q.d.q, spots: q => optR(q.o.length), make(n) { const d = D.next(); return {d, n, ...mix(d.a, d.x), k: d.q, m: `${d.q} ${d.a}`, init(q) { q.p = -1; }}; },
    tap(i, q, W) { q.n = W.n; if (i === q.a) { D.ok(q.d); W.win(q.d.y); } else { q.p = i; D.no(q.d); W.lose(q.d.y); } },
    draw(c, q, st, t, T) { draw(c, q, st, t, T); optDraw(c, q, optR(q.o.length), st); }});
}
/* 한 번에 하나씩 나오는 카드를 문으로 보낸다. sets 문마다 "카드:풀이" 글의 목록. 풀이가 없으면 문 이름을 알려 준다. art(c, 문 번호, x, y) 문 위 그림 */
function doors(A, {name, sets, names, bg, cols, title, art, time = 80}) {
  const N = names.length, K = 5, w = 336 / N, R = many(N, i => [14 + i * w, 304, w - 4, 118]), all = sets.flatMap((l, i) => l.split("\n").map(r => { const [s, y] = r.split(":"); return {s, y, i}; })), D = BOX.deck(name + A.lv, all, e => e.s), say = e => e.y || `${names[e.i]}: ${e.s}`;
  return work(A, {time, bg, num: true, spots: () => R, title: () => title, make() { const L = []; while (L.length < K) { const e = D.next(); if (!L.includes(e)) L.push(e); } return {L, k: L.map(e => e.s).join(), m: "", init(q) { q.i = 0; q.f = null; q.msg = ""; q.z = 0; }}; },
    update(dt, q) { q.z += dt; if (q.f) q.f.t += dt; },
    tap(i, q, W) { const e = q.L[q.i]; if (!e) return; if (i !== e.i) { q.m = `${e.s}: ${names[e.i]}`; q.msg = say(e); D.no(e); W.slip("다시 골라요!", R[i][0] + w / 2, 290); return; } q.f = {s: e.s, i, t: 0}; q.i++; q.z = 0; if (!q.msg) D.ok(e); q.msg = ""; if (q.i === K) W.win(`다섯 장을 모두 보냈어요! ${say(e)}`); else { sfx.eat(q.i); W.add(); } },
    draw(c, q, st, t, T) { box(c, 12, 84, 336, 206, "#4d4856", 4); for (let i = 0; i < 10; i++) box(c, 16 + (i * 36 + T * 24) % 328, 268, 4, 18, "#6b6577"); box(c, 16, 264, 328, 4, "#6b6577"); for (let i = 0; i < K; i++) disc(c, 180 + (i - 2) * 18, 100, 5.5, i < q.i ? "#ffd23f" : "#8a8398", 2);
      const e = q.L[q.i], one = (s, x, y, z) => { c.save(); c.translate(x, y); c.scale(z, z); const p = PIC[s]; box(c, -128, -62, 256, 124, PAPER, 5); if (p) { picAt(c, s, 0, -14, .82); fitTxt(c, s, 0, 46, 230, 20); } else wrap(c, s, 0, 0, 232, s.length > 13 ? 21 : 26); c.restore(); };
      if (e) one(e.s, 180, 184, RM ? 1 : Math.min(1, .6 + q.z * 3)); if (q.f && q.f.t < .3) { const p = q.f.t / .3; one(q.f.s, 180 + (R[q.f.i][0] + w / 2 - 180) * p, 184 + 170 * p, 1 - p * .75); } if (!e) txt(c, "모두 보냈어요!", 180, 184, 26, "#ffd23f");
      if (q.msg && st === "ask") { box(c, 18, 246, 324, 40, "#ffc4bd", 3); wrap(c, q.msg, 180, 267, 310, q.msg.length > 40 ? 13 : q.msg.length > 21 ? 14.5 : 17); }
      R.forEach((r, i) => { box(c, r[0], r[1], r[2], r[3], cols[i], 4); c.fillStyle = INK; c.fillRect(r[0] + 10, r[1] + 12, r[2] - 20, 62); c.save(); c.beginPath(); c.rect(r[0] + 13, r[1] + 15, r[2] - 26, 56); c.clip(); box(c, r[0], r[1], r[2], 90, "#fff3d2"); if (art) art(c, i, r[0] + r[2] / 2, r[1] + 43); c.restore(); wrap(c, names[i], r[0] + r[2] / 2, r[1] + 95, r[2] - 10, names[i].length > 6 ? 14.5 : N > 3 ? 16 : 19); }); }});
}
/* 지도. r 그릴 자리, 경도 a~b, 위도 l(아래)~h(위), st 세로로 늘이기 */
function geo(r, a, b, l, h, st = 1) {
  const cm = st === 1 ? Math.cos((l + h) / 2 * Math.PI / 180) : 1, s = Math.min(r[2] / ((b - a) * cm), r[3] / ((h - l) * st)), X = lo => r[0] + r[2] / 2 + (lo - (a + b) / 2) * cm * s, Y = la => r[1] + r[3] / 2 - (la - (l + h) / 2) * s * st;
  return {X, Y, r, s, lo: x => (x - r[0] - r[2] / 2) / cm / s + (a + b) / 2, la: y => (l + h) / 2 - (y - r[1] - r[3] / 2) / s / st, path(G, k) { const p = new Path2D(); G.forEach(g => { for (let i = 0; i < g.length; i += 2) i ? p.lineTo(X(g[i] / k), Y(g[i + 1] / k)) : p.moveTo(X(g[0] / k), Y(g[1] / k)); p.closePath(); }); return p; },
    line(c, L, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.beginPath(); for (let i = 0; i < L.length; i += 2) i ? c.lineTo(X(L[i]), Y(L[i + 1])) : c.moveTo(X(L[0]), Y(L[1])); c.stroke(); c.lineCap = "butt"; }};
}
/* 한반도와 둘레 */
const eastMap = (r, a, b, l, h) => { const g = geo(r, a, b, l, h), P = EASTL.map(([k, G]) => [k, g.path(G, 100)]); return {...g, draw(c, o = {}) { box(c, ...r, "#a9e4f7"); c.save(); c.beginPath(); c.rect(...r); c.clip(); c.lineJoin = "round"; P.forEach(([k, p]) => { const me = k === "KOR" || k === "PRK"; c.fillStyle = me ? o.me || "#c9e8a4" : "#e4dcc4"; c.fill(p); c.strokeStyle = me ? INK : "#b9ad8e"; c.lineWidth = me ? 1.8 : 1.2; c.stroke(p); }); if (o.over) o.over(c); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(r[0] + 2, r[1] + 2, r[2] - 4, r[3] - 4); }}; };
const MAPR = [12, 84, 336, 340];
/* q: {P: [{x, y, n 이름, l 처음부터 보이는 이름표, f 모양(c, x, y, 상태)}…], a 맞는 번호, t 물음, y 풀이, k, m}. map(c, q, st) 바탕 지도 */
function pins(A, {time = 80, bg, make, map}) {
  const tap = (i, q, W) => { if (i === q.a) W.win(q.y); else { q.p = i; W.lose(q.y); } };
  return work(A, {time, bg, title: q => q.t, spots: q => q.P.map(p => [p.x - 17, p.y - 17, 34, 34]), tap, make(n) { const q = make(n); q.init = q => { q.p = -1; }; return q; },
    down(x, y, q, W) { let b = -1, m = 44; q.P.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < m) { m = d; b = i; } }); if (b >= 0) tap(b, q, W); },
    draw(c, q, st, t, T) { map(c, q, st); const L = q.P.map((p, i) => [p, i]).sort((a, b) => (a[1] === q.a) - (b[1] === q.a)); L.forEach(([p, i]) => { const end = st !== "ask", ok = end && i === q.a, no = end && i === q.p; if (p.f) p.f(c, p.x, p.y, ok ? "ok" : no ? "no" : ""); else { disc(c, p.x, p.y + (ok ? Math.sin(T * 6) * 2 : 0), ok ? 13 : 10, ok ? "#ffd23f" : no ? "#ff8a80" : CORAL, 3); disc(c, p.x, p.y + (ok ? Math.sin(T * 6) * 2 : 0), 3.5, "#fff"); } const s = p.l || end && p.n; if (s) { c.font = '14px Gal,"Malgun Gothic",sans-serif'; const w = c.measureText(s).width + 10, X = clamp(p.x, 18 + w / 2, 342 - w / 2), Y = p.y + 22 > 416 ? p.y - 23 : p.y + 21; box(c, X - w / 2, Y - 9, w, 18, ok ? "#ffd23f" : no ? "#ffc4bd" : "#fffc", 1.5); txt(c, s, X, Y + 1, 14); } }); }});
}
/* 서로 떨어진 자리만 골라 보기로 쓴다. L 자리들, q 맞는 자리, xy(자리)는 화면 위치 */
const spread = (L, q, xy, n = 7, gap = 38) => { const O = [q]; shuf(L).forEach(p => { if (O.length < n && p !== q && O.every(o => { const [a, b] = xy(o), [x, y] = xy(p); return Math.hypot(a - x, b - y) > gap; })) O.push(p); }); return shuf(O); };
/* 작은 그림: 집 모양 건물 */
const shopArt = (c, x, y, w, h, col, s) => { box(c, x - w / 2, y - h, w, h, "#fff8e7", 2.5); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w / 2 - 5, y - h); c.lineTo(x - w * .3, y - h - h * .38); c.lineTo(x + w * .3, y - h - h * .38); c.lineTo(x + w / 2 + 5, y - h); c.closePath(); c.fill(); c.stroke(); box(c, x - 6, y - h * .42, 12, h * .42, "#96603a", 2); box(c, x - w / 2 + 5, y - h * .75, 10, 10, "#bfe6f7", 1.5); box(c, x + w / 2 - 15, y - h * .75, 10, 10, "#bfe6f7", 1.5); if (s) { box(c, x - w / 2 - 3, y + 1, w + 6, 17, PAPER, 1.5); fitTxt(c, s, x, y + 10, w + 2, 13); } };
