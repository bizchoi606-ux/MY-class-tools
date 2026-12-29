"use strict";
/* ───── 공부 게임의 공통 틀 ─────
   BOX: 틀린 문제를 기억해 두었다가 다시 낸다. 한 번 틀리면 두 번 맞힐 때까지 섞여 나온다(이 기기에만).
   catcher 헤엄치는 답 잡기 · flips 짝 카드 · lineup 순서대로 누르기 · keypad 숫자판 */
const KEY_BOX = "peanut-study:box";
const BOX = {
  v: {},
  load() { try { const d = JSON.parse(localStorage.getItem(KEY_BOX)); if (d && typeof d === "object") for (const k in d) if (d[k] && typeof d[k] === "object") { this.v[k] = {}; for (const s in d[k]) if (d[k][s] === 1 || d[k][s] === 2) this.v[k][s] = d[k][s]; } } catch (e) {} },
  save() { try { localStorage.setItem(KEY_BOX, JSON.stringify(this.v)); } catch (e) {} },
  clear() { this.v = {}; try { localStorage.removeItem(KEY_BOX); } catch (e) {} },
  /* 문제 통. name 저장 이름, list 문제들, key 문제를 가리키는 글 */
  deck(name, list, key) {
    const m = this.v[name] || (this.v[name] = {}), nx = deck(list); let last = [];
    return {
      next() { const w = list.filter(q => m[key(q)] && !last.includes(q)); let q = w.length && Math.random() < .35 ? pick(w) : nx(); for (let i = 0; i < 4 && last.includes(q); i++) q = nx(); last = [q, ...last].slice(0, Math.min(4, list.length - 1)); return q; },
      ok(q) { const k = key(q); if (m[k]) { if (--m[k] < 1) delete m[k]; BOX.save(); } }, no(q) { m[key(q)] = 2; BOX.save(); }
    };
  }
};
BOX.load();
/* 글이 너비에 들어갈 때까지 줄여서 쓴다. f 글꼴 */
const HANF = '"Noto Serif KR","Nanum Myeongjo",Batang,"Apple Myungjo",serif';
function fitTxt(c, s, x, y, w, size, col = INK, f) { const F = n => f ? `600 ${n}px ${f}` : `${n}px Gal,"Malgun Gothic",sans-serif`; c.font = F(size); const m = c.measureText(s).width; if (m > w) size = Math.max(7, Math.floor(size * w / m)); if (!f) { txt(c, s, x, y, size, col); return; } c.font = F(size); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); }
const timeBar = (c, A, left, all, x = 12, w = A.W - 24) => { box(c, x, 12, w, 16, PAPER, 3); box(c, x + 3, 15, Math.max(0, (w - 6) * clamp(left / all, 0, 1)), 10, left < 10 ? CORAL : "#25c9ba"); };
const inBox = (r, x, y) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
const wide = (w, h) => w > h * 1.15;

/* 헤엄치는 답 잡기. o: {name, list, key, ask(q) 묻는 말, ans(q) 물고기에 쓸 말, tip(q) 틀렸을 때 보일 말, font, big, say(q)} */
const SWIM = ["#ff8a6b", "#ffc93c", "#7ed67e", "#c9a7f5", "#ff9ec1", "#8fd0ff"];
function catcher(A, o) {
  const D = BOX.deck(o.name, o.list, o.key), W = A.W, H = A.H, miss = [], N = 5, top = 104, TM = 60; let left = TM, n = 0, combo = 0, q, F = [], T = 0, wait = 0, done = false; A.stat = {ok: 0, no: 0, miss};
  const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초"), fw = o.w || 132, fh = o.h || 58;
  const mk = () => { q = D.next(); const s = new Set([o.ans(q)]), L = [q]; for (let i = 0; i < 200 && L.length < N; i++) { const r = pick(o.list); if (!s.has(o.ans(r)) && (o.not ? o.not(r, q) : o.ask(r) !== o.ask(q))) { s.add(o.ans(r)); L.push(r); } } const gap = (H - top - 26) / N, sp = 26 + Math.min(34, n * 1.6); F = L.sort(() => Math.random() - .5).map((r, i) => { const d = Math.random() < .5 ? -1 : 1; return {r, d, x: rnd(fw / 2 + 8, W - fw / 2 - 8), y: top + gap * (i + .5), v: sp * rnd(.75, 1.25), c: SWIM[(i + n) % SWIM.length], bad: 0, p: rnd(0, 6)}; }); o.fresh && o.fresh(q); };
  const tap = f => { if (done || wait > 0 || !f || f.bad) return; if (f.r === q) { n++; combo++; A.stat.ok++; D.ok(q); wait = .55; f.hit = 1; combo > 2 ? sfx.great() : sfx.good(); fx.burst(f.x, f.y, "#ffd23f", 16); fx.pop(combo > 2 ? `${combo}번 연속!` : "잡았다!", f.x, f.y - 34, "#ffd23f", 24); if (o.say) o.say(q); } else { combo = 0; left -= 2; A.stat.no++; f.bad = 1; D.no(q); const m = o.miss(q); miss.includes(m) || miss.push(m); sfx.bad(); fx.shake(6); fx.pop("-2초", f.x, f.y - 34, "#ff8a80", 22); } show(); };
  mk(); show();
  return {
    update(dt) { if (done) return; T += dt; if (wait > 0) { if ((wait -= dt) <= 0) mk(); return; } left -= dt; show(); F.forEach(f => { f.x += f.d * f.v * dt; if (f.x < fw / 2 + 6) f.d = 1; if (f.x > W - fw / 2 - 6) f.d = -1; }); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 말: ${miss.slice(-5).map(esc).join(" / ")}` : ""); } },
    draw(c) {
      box(c, 0, 0, W, H, "#bdf0ee"); sea(c, W, H, 86, T, Math.max(20, (H - 90) / 7)); timeBar(c, A, left, TM); box(c, 12, 34, W - 24, 48, PAPER, 4); fitTxt(c, o.ask(q), W / 2, 59, W - 60, o.askSize || 26);
      F.forEach((f, i) => { const y = f.y + Math.sin(T * 2 + f.p) * 3, x = f.x, w = fw, h = fh, d = f.d, col = f.hit ? "#ffd23f" : f.bad ? "#9fb3bd" : f.c; c.fillStyle = INK; c.beginPath(); c.moveTo(x - d * w * .42, y); c.lineTo(x - d * (w * .5 + 12), y - h * .42); c.lineTo(x - d * (w * .5 + 12), y + h * .42); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - d * w * .44, y); c.lineTo(x - d * (w * .5 + 8), y - h * .3); c.lineTo(x - d * (w * .5 + 8), y + h * .3); c.fill(); box(c, x - w / 2 + 6, y - h / 2, w - 12, h, INK); box(c, x - w / 2, y - h / 2 + 7, w, h - 14, INK); box(c, x - w / 2 + 9, y - h / 2 + 3, w - 18, h - 6, col); box(c, x - w / 2 + 3, y - h / 2 + 10, w - 6, h - 20, col); box(c, x + d * (w / 2 - 14) - 4, y - 11, 8, 8, "#fff"); box(c, x + d * (w / 2 - 13) - 2, y - 9, 4, 5, INK);
        if (f.bad) { fitTxt(c, o.ans(f.r), x - d * 5, y - 11, w - 46, o.big ? 26 : 18, INK, o.font); fitTxt(c, o.un ? o.un(f.r) : o.ask(f.r), x - d * 5, y + 15, w - 40, 14); } else fitTxt(c, o.ans(f.r), x - d * 6, y + 1, w - 44, o.big || 23, INK, o.font); if (!TOUCH && !f.hit) { box(c, x - d * (w / 2 - 12) - 8, y + h / 2 - 9, 16, 16, PAPER, 2); txt(c, String(i + 1), x - d * (w / 2 - 12), y + h / 2, 11); } });
    },
    down(x, y) { let b = null, m = 1; F.forEach(f => { const d = Math.max(Math.abs(x - f.x) / (fw / 2 + 10), Math.abs(y - f.y) / (fh / 2 + 8)); if (d < m) { m = d; b = f; } }); tap(b); }, key(k) { const m = /^(?:Digit|Numpad)([1-5])$/.exec(k); if (m) tap(F[m[1] - 1]); }, bank: () => n
  };
}
const catchSize = (w, h) => wide(w, h) ? [640, 420] : [360, 520];

/* 뜻과 짝 맞추기. list [[앞, 뒤]…], font 앞면 글꼴, done(pair) */
function flips(A, o) {
  const P = [...o.list].sort(() => Math.random() - .5).slice(0, 8), cd = P.flatMap((p, i) => [{i, s: p[0], a: 1}, {i, s: p[1], a: 0}]).sort(() => Math.random() - .5).map(q => ({...q, up: 0, f: 0, ok: false})); let op = [], tries = 0, wait = 0, done = false, last = ""; A.hud("0번");
  const wd = A.W > A.H, cols = 4, z = wd ? 0 : 0, CW = wd ? 150 : 84, CH = wd ? 84 : 100, g = {at: k => [(A.W - CW * cols) / 2 + (k % cols) * CW, 52 + (k / cols | 0) * CH]}; let cur = 0, on = false;
  const hit = k => { const q = cd[k]; if (done || wait > 0 || !q || q.ok || q.up) return; q.up = 1; op.push(q); sfx.flip(); if (q.a && o.say) o.say(P[q.i]); if (op.length < 2) return; tries++; A.hud(tries + "번"); if (op[0].i === op[1].i) { op.forEach(t => { t.ok = true; const [x, y] = g.at(cd.indexOf(t)); fx.burst(x + CW / 2, y + CH / 2, "#ffd23f", 10); }); last = P[q.i].join(o.gap ?? "  "); op = []; sfx.good(); if (cd.every(t => t.ok)) { done = true; sfx.great(); A.end(tries, `이번에 만난 짝: ${P.map(p => esc(p.join(o.gap ?? " "))).join(" / ")}`); } } else wait = 1.1; };
  return {
    update(dt) { if (wait > 0 && (wait -= dt) <= 0) { op.forEach(t => t.up = 0); op = []; } cd.forEach(t => t.f = RM ? t.up : clamp(t.f + (t.up ? 1 : -1) * dt * 7, 0, 1)); },
    draw(c) { box(c, 0, 0, A.W, A.H, o.bg); fitTxt(c, done ? "모두 찾았어요!" : last || o.title, A.W / 2, 28, A.W - 30, 20); cd.forEach((t, k) => { const [x, y] = g.at(k), w = (CW - 8) * Math.abs(t.f * 2 - 1), l = x + CW / 2 - w / 2, face = t.f > .5; if (w < 3) return; box(c, l, y + 4, w, CH - 8, face ? t.ok ? "#ffe884" : t.a ? PAPER : "#e3f6ff" : o.back, 3); if (face && w > CW * .6) { if (o.fold) wrap(c, t.s, x + CW / 2, y + CH / 2, CW - 14, wd ? 17 : t.s.length > 12 ? 13 : 15); else if (t.a) fitTxt(c, t.s, x + CW / 2, y + CH / 2 + 1, CW - 18, o.big || 24, INK, o.font); else { const [m, u] = [t.s, t.s.length > 5 ? 15 : 19]; t.s.includes(" ") && !wd ? wrap(c, m, x + CW / 2, y + CH / 2, CW - 14, u) : fitTxt(c, m, x + CW / 2, y + CH / 2, CW - 16, wd ? 22 : u); } } else if (!face && w > 30) { c.globalAlpha = .35; box(c, l + 12, y + 16, w - 24, CH - 32, "#fff"); c.globalAlpha = 1; } if (on && cur === k) { c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, CW - 6, CH - 6); c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, CW - 6, CH - 6); } }); },
    down(x, y) { on = false; const k = cd.findIndex((_, i) => { const [a, b] = g.at(i); return inBox([a, b, CW, CH], x, y); }); hit(k); },
    key(k) { on = true; if (k === "Space") hit(cur); else if (k === "ArrowLeft" && cur % 4) cur--; else if (k === "ArrowRight" && cur % 4 < 3) cur++; else if (k === "ArrowUp" && cur > 3) cur -= 4; else if (k === "ArrowDown" && cur < 12) cur += 4; }
  };
}
const flipSize = (w, h) => wide(w, h) ? [640, 400] : [360, 464];

/* 순서대로 누르기. make(n) → {title, items: [[글, 다 맞힌 뒤 보일 글]…] 바른 순서, miss} */
function lineup(A, o) {
  const miss = [], TM = o.time; let left = TM, n = 0, q, C, at, st = "ask", t = 0, T = 0, bad = -1, slip = false, done = false; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "판", Math.ceil(Math.max(0, left)) + "초");
  const mk = () => { q = o.make(n); const I = q.items.map((v, i) => ({v, i, no: 0})); do C = [...I].sort(() => Math.random() - .5); while (C.every((v, i) => v.i === i)); at = 0; st = "ask"; slip = false; }; mk(); show(); const R = k => { const h = Math.min(74, (A.H - 128) / C.length); return [14, 112 + k * h, A.W - 28, h - 9]; };
  const hit = k => { const v = C[k]; if (done || !v) return; if (st === "done") { if (t > .5) mk(); return; } if (v.no) return; if (v.i === at) { v.no = ++at; const [x, y, w, h] = R(k); fx.burst(x + 24, y + h / 2, "#ffd23f", 8); if (at === C.length) { st = "done"; t = 0; if (slip) { A.stat.no++; o.no && o.no(q); } else { A.stat.ok++; o.ok && o.ok(q); } n++; sfx.great(); fx.pop("순서를 맞췄어요!", A.W / 2, Math.min(A.H - 24, y + h + 40 + (C.length - 1 - k) * (h + 9)), "#ffd23f", 24); show(); } else sfx.eat(at - 1); } else { slip = true; left -= 3; bad = k; t = 0; if (q.miss && !miss.includes(q.miss)) miss.push(q.miss); sfx.bad(); fx.shake(6); fx.pop("-3초", A.W - 50, R(k)[1] + 20, "#ff8a80", 22); show(); } };
  return {
    update(dt) { if (done) return; t += dt; T += dt; if (st === "done") { if (t > 3.2) mk(); return; } if (t > .4) bad = -1; left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 순서: ${miss.slice(-3).map(esc).join(" / ")}` : ""); } },
    draw(c) { box(c, 0, 0, A.W, A.H, o.bg); timeBar(c, A, left, TM); wrap(c, st === "done" ? "누르면 다음 문제로 가요" : q.title, A.W / 2, 66, A.W - 30, 20); const L = st === "done" ? [...C].sort((a, b) => a.i - b.i) : C; L.forEach((v, k) => { const [x, y, w, h] = R(k); box(c, x, y, w, h, st === "done" ? "#ffe884" : k === bad ? "#ff8a80" : v.no ? "#cfe9b8" : PAPER, 4); box(c, x + 8, y + h / 2 - 15, 30, 30, v.no || st === "done" ? "#ffd23f" : "#e7dcc6", 2.5); txt(c, st === "done" ? String(v.i + 1) : v.no ? String(v.no) : TOUCH ? "" : "?", x + 23, y + h / 2 + 1, 17); const m = x + 44 + (w - 52) / 2; if (st === "done" && v.v[1]) { fitTxt(c, v.v[0], m, y + h / 2 - 10, w - 62, 18); fitTxt(c, v.v[1], m, y + h / 2 + 13, w - 62, 15, "#8c2a1c"); } else fitTxt(c, v.v[0], m, y + h / 2 + 1, w - 62, 19); }); },
    down(x, y) { if (st === "done") { hit(0); return; } hit(C.findIndex((_, k) => inBox(R(k), x, y))); }, key(k) { const m = /^(?:Digit|Numpad)([1-6])$/.exec(k); if (st === "done" && k === "Space") hit(0); else if (m) hit(m[1] - 1); }, bank: () => n
  };
}

/* 숫자판. [x, y, 너비, 높이] 안에 3칸×4줄. ok(글) 확인을 누르면. auto(글)이 참이면 확인 없이 받아들인다 */
function keypad(r, o) {
  const K = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "지움", "0", o.go || "확인"], w = r[2] / 3, h = r[3] / 4; let s = "", hot = -1, t = 0; const at = i => [r[0] + (i % 3) * w, r[1] + (i / 3 | 0) * h];
  const put = i => { if (i < 0) return; hot = i; t = .12; if (i === 9) { s = s.slice(0, -1); sfx.tap(); } else if (i === 11) { if (s) { const v = s; s = ""; o.ok(v); } } else if (s.length < (o.max || 4)) { s += K[i]; sfx.tap(); if (o.auto && o.auto(s)) s = ""; } };
  return {
    get s() { return s; }, set s(v) { s = v; }, update(dt) { t -= dt; }, down(x, y) { put(K.findIndex((_, i) => { const [a, b] = at(i); return inBox([a, b, w, h], x, y); })); },
    key(k) { const m = /^(?:Digit|Numpad)(\d)$/.exec(k); if (m) put(m[1] === "0" ? 10 : m[1] - 1); else if (k === "Backspace") put(9); else if (/Enter$/.test(k) || k === "Space") put(11); },
    draw(c) { K.forEach((v, i) => { const [x, y] = at(i), big = v.length < 2; box(c, x + 3, y + 3, w - 6, h - 6, t > 0 && hot === i ? "#ffd23f" : i === 9 ? "#ffd9d2" : i === 11 ? "#ff5a4e" : PAPER, 3.5); txt(c, v, x + w / 2, y + h / 2 + 1, big ? 26 : 18, i === 11 ? "#fff" : INK); }); }
  };
}

/* 뜻을 보고 글자 카드를 차례대로 이어 낱말 만들기. o_: {name, list [[낱말, 한자, 뜻]…], time, bg [바탕, 빈칸], sound(글자) 뜻과 소리} */
function builder(A, o_) {
    const L = o_.list, all = [...new Set(L.flatMap(q => [...q[1]]))], D = BOX.deck(o_.name + A.lv, L, q => q[0]), miss = [], TM = o_.time; let left = TM, n = 0, q, w, tl, i, st, t = 0, bad = -1, slip, done = false; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초");
    const mk = () => { q = D.next(); w = [...q[1]]; const o = new Set(w), ex = new Set(), need = 6 - o.size; while (ex.size < need) { const s = pick(all); if (!o.has(s) && !L.some(r => r !== q && [...r[1]].includes(s) && r[2] === q[2])) ex.add(s); } tl = [...o, ...ex].sort(() => Math.random() - .5); i = 0; st = "ask"; slip = false; }; mk(); show(); const g = k => [12 + (k % 3) * 113, 222 + (k / 3 | 0) * 108, 110, 104], wrong = () => { const m = `${q[0]}(${q[1]})`; slip = true; miss.includes(m) || miss.push(m); D.no(q); };
    const hit = k => { const s = tl[k]; if (done || !s) return; if (st !== "ask") { if (t > .5) mk(); return; } const [x, y] = g(k); if (s === w[i]) { i++; sfx.eat(i); fx.burst(x + 55, y + 50, "#ffd23f", 8); if (i >= w.length) { st = "yes"; t = 0; n++; if (slip) A.stat.no++; else { A.stat.ok++; D.ok(q); } sfx.great(); show(); } } else { left -= 3; bad = k; t = 0; wrong(); sfx.bad(); fx.shake(5); fx.pop("-3초", x + 55, y + 20, "#ff8a80", 22); show(); } };
    const skip = () => { if (done || st !== "ask") return; st = "skip"; t = 0; A.stat.no++; wrong(); sfx.bad(); };
    return {
      update(dt) { if (done) return; t += dt; if (t > .3) bad = -1; if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 낱말: ${miss.slice(-5).map(esc).join(" / ")}` : ""); } } else if (t > (st === "yes" ? 1.9 : 3)) mk(); },
      draw(c) { box(c, 0, 0, A.W, A.H, o_.bg[0]); timeBar(c, A, left, TM); box(c, 12, 36, 336, 84, PAPER, 4); wrap(c, q[2], 180, 79, 310, 19); const z = 66, x0 = 180 - w.length * z / 2, see = st !== "ask"; w.forEach((s, k) => { const on = see || k < i; box(c, x0 + k * z + 3, 130, z - 6, 56, on ? st === "skip" ? "#ffb7b0" : "#ffe884" : o_.bg[1], 4); if (on) fitTxt(c, s, x0 + (k + .5) * z, 160, 54, 34, INK, HANF); }); txt(c, see ? `${q[0]}: ${w.map(s => o_.sound(s)).join(", ")}` : "", 180, 204, Math.min(17, 330 / (`${q[0]}: ${w.map(s => o_.sound(s)).join(", ")}`.length * .82))); if (!see) txt(c, i ? "다음 글자는?" : "첫 글자부터 골라요", 180, 204, 16);
        tl.forEach((s, k) => { const [x, y, b, h] = g(k); box(c, x, y, b, h, k === bad ? "#ff8a80" : PAPER, 4); fitTxt(c, s, x + b / 2, y + 42, 80, 46, INK, HANF); fitTxt(c, o_.sound(s), x + b / 2, y + 84, b - 14, 16, "#7a2430"); if (!TOUCH) txt(c, String(k + 1), x + 13, y + 14, 11, "#8a7f70"); }); box(c, 110, 446, 140, 44, INK); txt(c, see ? "다음" : "모르겠어요", 180, 469, 18, "#fff"); },
      down(x, y) { if (st !== "ask") { if (t > .5) mk(); } else if (inBox([110, 442, 140, 54], x, y)) skip(); else hit(tl.findIndex((_, k) => inBox(g(k), x, y))); }, key(k) { const m = /^(?:Digit|Numpad)([1-6])$/.exec(k); if (m) hit(m[1] - 1); else if (k === "Space" && st !== "ask" && t > .5) mk(); }, bank: () => n
    };
}

/* 묶음이 다른 것에서 보기를 n개 고른다. f 보기로 쓸 말 */
const others = (L, q, n, f) => { const o = []; for (const r of [...L].sort(() => Math.random() - .5)) { if (o.length === n) break; if (r === q || r.g && r.g === q.g || o.includes(f(r)) || f(r) === f(q)) continue; o.push(f(r)); } return o; };
/* 빈칸, 뜻, 상황 세 가지로 묻는 퀴즈. 1·2학년은 빈칸과 뜻, 3·4학년은 셋 다, 5·6학년은 뜻과 상황 */
function sayQuiz(A, name, L, bg, word) {
  const D = BOX.deck(name + "g" + A.lv, L, q => q.t), kinds = deck([[0, 0, 1], [0, 1, 2], [1, 2, 2]][A.lv]);
  return quiz(A, {time: 75, bg, title: "", review: `다시 볼 ${word}`, make() {
    const q = D.next(), lv = kinds(), ask = [q.hole.replace("__", "(      )"), q.t, q.c][lv], o = lv ? lv === 1 ? mix(q.m, others(L, q, 2, r => r.m)) : mix(q.t, others(L, q, 2, r => r.t)) : mix(q.a, [q.x, q.y]);
    return {...o, title: ["빈칸에 들어갈 말은?", "무슨 뜻일까요?", `알맞은 ${josa(word, "은", "는")}?`][lv], miss: q.t, D, me: q, osize: [0, 17, 19][lv], hold: 2.4, draw(c, st) { if (st === "ask") wrap(c, ask, 180, 163, 306, [24, 26, 21][lv]); else { wrap(c, q.t, 180, q.t.length > 15 ? 122 : 126, 306, 22, "#c2452d"); box(c, 150, 158, 60, 4, "#ffd23f"); wrap(c, q.m, 180, 202, 306, 19); } }};
  }});
}

/* 물음|맞는 답|다른 보기|다른 보기|풀이 로 적은 문제로 하는 퀴즈. L 문제들, 풀이를 읽고 누르면 다음으로 간다 */
const quizLines = s => s.split("\n").map(r => { const p = r.split("|"); return {q: p[0], a: p[1], x: p.slice(2, -1), y: p.at(-1)}; });
const askSize2 = s => s.length > 60 ? 17 : s.length > 34 ? 19 : 22;
function textQuiz(A, {name, list, time, bg, title, review = "다시 볼 문제", art}) {
  const D = BOX.deck(name + A.lv, list, q => q.q);
  return quiz(A, {time, bg, title, review, make(n) { const q = D.next(); return {...mix(q.a, q.x), q: q.q, D, me: q, miss: `${q.q} ${q.a}`, hold: 5, osize: Math.max(q.a.length, ...q.x.map(s => s.length)) > 14 ? 18 : 21, draw(c, st) { if (art) { c.save(); if (A.W > A.H) c.translate(-12, 77 - A.H / 2 + 53); art(c, n, st); c.restore(); } if (st === "ask") wrap(c, q.q, 180, 163, 304, askSize2(q.q)); else { fitTxt(c, q.a, 180, 112, 300, 23, "#c2452d"); box(c, 150, 134, 60, 4, "#ffd23f"); wrap(c, q.y, 180, 192, 306, q.y.length > 50 ? 16 : 18); } }}; }});
}
/* 그림을 보고 답하는 퀴즈. make(n) → {t 제목, d(c) 그림(가운데 180,150), s 그림 아래 물음, r 맞는 답, x 다른 보기들, y 풀이, k 같은 문제인지 가리는 말, m 끝난 뒤 다시 볼 말}. 보기는 섞는다. f 보기를 섞지 않고 그대로 쓸 때의 목록 */
function picQuiz(A, {time, bg, make}) {
  let last = "";
  return quiz(A, {time, bg, title: "", review: "다시 볼 문제", make(n) {
    let q; for (let i = 0; i < 30; i++) { q = make(n); if ((q.k || q.s + q.r) !== last) break; } last = q.k || q.s + q.r; const o = q.f ? {o: q.f, a: q.f.indexOf(String(q.r))} : mix(String(q.r), q.x.map(String));
    return {...o, title: q.t, miss: q.m || `${q.t} ${q.y || q.r}`, hold: 3, osize: q.z || (Math.max(...o.o.map(s => s.length)) > 7 ? 20 : 0), draw(c, st) { c.save(); c.translate(180 * .07, 86 * .07); c.scale(.93, .93); q.d(c, st); c.restore(); const s = st === "ask" ? q.s : q.y || q.s; if (s) { box(c, 16, 212, 328, 30, st === "ask" ? "#fff3d2" : "#ffe884"); fitTxt(c, s, 180, 228, 316, 18); } }};
  }});
}
/* 맞는 수 v 둘레에서 다른 보기 n개. min보다 작은 수는 쓰지 않는다 */
const near = (v, n = 3, step = [1, 2, 3, 10], min = 0) => { const s = new Set(); for (let i = 0; i < 300 && s.size < n; i++) { const x = v + pick(step) * pick([-1, 1]); if (x >= min && x !== v) s.add(x); } for (let i = 1; s.size < n; i++) if (v + i !== v) s.add(v + i); return [...s]; };
const quizSize = (w, h) => wide(w, h) ? [660, 400] : [360, 480];

/* 두 갈래로 나누기. 자료 한 줄: 물음|왼쪽 이름:것,것…|오른쪽 이름:것,것… */
const sortSets = s => s.split("\n").map(r => { const [q, ...b] = r.split("|"); return {q, b: b.map(x => { const [n, l] = x.split(":"); return {n, l: l.split(",")}; })}; });
function sorting(A, L, bg, o = {}) { // o.art(c, 이름, x, y) 글 대신 그림으로 · o.miss(it, S) 다시 볼 말 · o.say(it, S) 틀렸을 때의 풀이
  const nx = deck(L), miss = [], TM = 70; let left = TM, n = 0, k = 0, S, it, y = 0, st = "ask", t = 0, T = 0, side = 0, combo = 0, done = false, pool = [], fresh = 0; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초"), msg = () => o.miss ? o.miss(it, S) : `${it.s}: ${S.b[it.i].n}`;
  const mk = () => { if (k % 6 === 0) { S = nx(); pool = S.b.flatMap((b, i) => b.l.map(s => ({s, i}))).sort(() => Math.random() - .5); fresh = 1.1; } if (!pool.length) pool = S.b.flatMap((b, i) => b.l.map(s => ({s, i}))).sort(() => Math.random() - .5); it = pool.pop(); k++; y = 0; st = "ask"; }; mk(); show();
  const go = s => { if (done || st !== "ask" || fresh > 0) return; side = s; t = 0; if (s === it.i) { st = "yes"; n++; combo++; A.stat.ok++; combo > 4 ? sfx.great() : sfx.good(); fx.burst(s ? 270 : 90, 390, "#ffd23f", 12); if (combo % 5 === 0) fx.pop(`${combo}번 연속!`, 180, 220, "#ffd23f", 28); } else { st = "no"; combo = 0; A.stat.no++; const m = msg(); miss.includes(m) || miss.push(m); sfx.bad(); fx.shake(6); } show(); };
  return {
    update(dt) { if (done) return; T += dt; t += dt; if (fresh > 0) { fresh -= dt; return; } if (st === "ask") { left -= dt; show(); y = Math.min(1, y + dt * (.22 + Math.min(.2, n * .008))); if (y >= 1) { st = "no"; t = 0; combo = 0; A.stat.no++; const m = msg(); miss.includes(m) || miss.push(m); sfx.bad(); side = -1; } if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 것: ${miss.slice(-5).map(esc).join(" / ")}` : ""); } } else if (t > (st === "yes" ? .32 : 1.5)) mk(); },
    draw(c) { box(c, 0, 0, A.W, A.H, bg); timeBar(c, A, left, TM); box(c, 12, 36, 336, 52, fresh > 0 ? "#ffd23f" : PAPER, 4); fitTxt(c, S.q, 180, 63, 316, 21); box(c, 116, 96, 128, 270, "#4d4856", 4); for (let i = 0; i < 8; i++) { const a = 98 + (i * 36 + T * 40) % 266; box(c, 120, a, 120, 4, "#6b6577"); } [0, 1].forEach(i => { const x = i ? 186 : 12, hit = st !== "ask" && it.i === i; box(c, x, 378, 162, 104, hit ? "#ffd23f" : i ? CORAL : "#5b9bea", 4.5); box(c, x + 12, 378, 138, 12, INK); wrap(c, S.b[i].n, x + 81, 436, 146, S.b[i].n.length > 6 ? 20 : 25, hit ? INK : "#fff"); if (!TOUCH) txt(c, i ? "▶" : "◀", x + (i ? 144 : 18), 470, 13, "#fff"); });
      if (fresh <= 0) { const p = st === "yes" ? Math.min(1, t / .3) : 0, x = 180 + (side ? 1 : -1) * p * 90, a = 130 + y * 200 + p * (250 - y * 200); c.globalAlpha = 1 - p * .5; if (o.art) { box(c, x - 74, a - 36, 148, 96, st === "no" ? "#ff8a80" : PAPER, 4); o.art(c, it.s, x, a + 12); } else { box(c, x - 80, a - 26, 160, 52, st === "no" ? "#ff8a80" : PAPER, 4); fitTxt(c, it.s, x, a + 1, 146, 22); } c.globalAlpha = 1; if (st === "no") { box(c, 12, 92, 336, 32, "#ffc4bd", 3); fitTxt(c, o.say ? o.say(it, S) : `${josa(it.s, "은", "는")} ‘${S.b[it.i].n}’`, 180, 109, 320, 17); } } else txt(c, "새 물음!", 180, 230, 24, "#ffd23f"); },
    down(x) { go(x < A.W / 2 ? 0 : 1); }, key(k) { if (k === "ArrowLeft") go(0); if (k === "ArrowRight") go(1); }, bank: () => n
  };
}
