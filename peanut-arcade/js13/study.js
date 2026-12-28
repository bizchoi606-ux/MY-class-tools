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
  const mk = () => { q = D.next(); const s = new Set([o.ans(q)]), L = [q]; for (let i = 0; i < 200 && L.length < N; i++) { const r = pick(o.list); if (!s.has(o.ans(r)) && o.ask(r) !== o.ask(q)) { s.add(o.ans(r)); L.push(r); } } const gap = (H - top - 26) / N, sp = 26 + Math.min(34, n * 1.6); F = L.sort(() => Math.random() - .5).map((r, i) => { const d = Math.random() < .5 ? -1 : 1; return {r, d, x: rnd(fw / 2 + 8, W - fw / 2 - 8), y: top + gap * (i + .5), v: sp * rnd(.75, 1.25), c: SWIM[(i + n) % SWIM.length], bad: 0, p: rnd(0, 6)}; }); };
  const tap = f => { if (done || wait > 0 || !f || f.bad) return; if (f.r === q) { n++; combo++; A.stat.ok++; D.ok(q); wait = .55; f.hit = 1; combo > 2 ? sfx.great() : sfx.good(); fx.burst(f.x, f.y, "#ffd23f", 16); fx.pop(combo > 2 ? `${combo}번 연속!` : "잡았다!", f.x, f.y - 34, "#ffd23f", 24); if (o.say) o.say(q); } else { combo = 0; left -= 2; A.stat.no++; f.bad = 1; D.no(q); const m = o.miss(q); miss.includes(m) || miss.push(m); sfx.bad(); fx.shake(6); fx.pop("-2초", f.x, f.y - 34, "#ff8a80", 22); } show(); };
  mk(); show();
  return {
    update(dt) { if (done) return; T += dt; if (wait > 0) { if ((wait -= dt) <= 0) mk(); return; } left -= dt; show(); F.forEach(f => { f.x += f.d * f.v * dt; if (f.x < fw / 2 + 6) f.d = 1; if (f.x > W - fw / 2 - 6) f.d = -1; }); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 말: ${miss.slice(-5).map(esc).join(" / ")}` : ""); } },
    draw(c) {
      box(c, 0, 0, W, H, "#bdf0ee"); sea(c, W, H, 86, T, Math.max(20, (H - 90) / 7)); timeBar(c, A, left, TM); box(c, 12, 34, W - 24, 48, PAPER, 4); fitTxt(c, o.ask(q), W / 2, 59, W - 60, o.askSize || 26);
      F.forEach((f, i) => { const y = f.y + Math.sin(T * 2 + f.p) * 3, x = f.x, w = fw, h = fh, d = f.d, col = f.hit ? "#ffd23f" : f.bad ? "#9fb3bd" : f.c; c.fillStyle = INK; c.beginPath(); c.moveTo(x - d * w * .42, y); c.lineTo(x - d * (w * .5 + 12), y - h * .42); c.lineTo(x - d * (w * .5 + 12), y + h * .42); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - d * w * .44, y); c.lineTo(x - d * (w * .5 + 8), y - h * .3); c.lineTo(x - d * (w * .5 + 8), y + h * .3); c.fill(); box(c, x - w / 2 + 6, y - h / 2, w - 12, h, INK); box(c, x - w / 2, y - h / 2 + 7, w, h - 14, INK); box(c, x - w / 2 + 9, y - h / 2 + 3, w - 18, h - 6, col); box(c, x - w / 2 + 3, y - h / 2 + 10, w - 6, h - 20, col); box(c, x + d * (w / 2 - 14) - 4, y - 11, 8, 8, "#fff"); box(c, x + d * (w / 2 - 13) - 2, y - 9, 4, 5, INK);
        if (f.bad) { fitTxt(c, o.ans(f.r), x - d * 5, y - 11, w - 46, o.big ? 26 : 18, INK, o.font); fitTxt(c, o.ask(f.r), x - d * 5, y + 15, w - 40, 14); } else fitTxt(c, o.ans(f.r), x - d * 6, y + 1, w - 44, o.big || 23, INK, o.font); if (!TOUCH && !f.hit) { box(c, x - d * (w / 2 - 12) - 8, y + h / 2 - 9, 16, 16, PAPER, 2); txt(c, String(i + 1), x - d * (w / 2 - 12), y + h / 2, 11); } });
    },
    down(x, y) { let b = null, m = 1; F.forEach(f => { const d = Math.max(Math.abs(x - f.x) / (fw / 2 + 10), Math.abs(y - f.y) / (fh / 2 + 8)); if (d < m) { m = d; b = f; } }); tap(b); }, key(k) { const m = /^(?:Digit|Numpad)([1-5])$/.exec(k); if (m) tap(F[m[1] - 1]); }, bank: () => n
  };
}
const catchSize = (w, h) => wide(w, h) ? [640, 420] : [360, 520];

/* 뜻과 짝 맞추기. list [[앞, 뒤]…], font 앞면 글꼴, done(pair) */
function flips(A, o) {
  const P = [...o.list].sort(() => Math.random() - .5).slice(0, 8), cd = P.flatMap((p, i) => [{i, s: p[0], a: 1}, {i, s: p[1], a: 0}]).sort(() => Math.random() - .5).map(q => ({...q, up: 0, f: 0, ok: false})); let op = [], tries = 0, wait = 0, done = false, last = ""; A.hud("0번");
  const wd = A.W > A.H, cols = 4, z = wd ? 0 : 0, CW = wd ? 150 : 84, CH = wd ? 84 : 100, g = {at: k => [(A.W - CW * cols) / 2 + (k % cols) * CW, 52 + (k / cols | 0) * CH]}; let cur = 0, on = false;
  const hit = k => { const q = cd[k]; if (done || wait > 0 || !q || q.ok || q.up) return; q.up = 1; op.push(q); sfx.flip(); if (q.a && o.say) o.say(P[q.i]); if (op.length < 2) return; tries++; A.hud(tries + "번"); if (op[0].i === op[1].i) { op.forEach(t => { t.ok = true; const [x, y] = g.at(cd.indexOf(t)); fx.burst(x + CW / 2, y + CH / 2, "#ffd23f", 10); }); last = P[q.i].join("  "); op = []; sfx.good(); if (cd.every(t => t.ok)) { done = true; sfx.great(); A.end(tries, `이번에 만난 짝: ${P.map(p => esc(p.join(" "))).join(" / ")}`); } } else wait = 1.1; };
  return {
    update(dt) { if (wait > 0 && (wait -= dt) <= 0) { op.forEach(t => t.up = 0); op = []; } cd.forEach(t => t.f = RM ? t.up : clamp(t.f + (t.up ? 1 : -1) * dt * 7, 0, 1)); },
    draw(c) { box(c, 0, 0, A.W, A.H, o.bg); fitTxt(c, done ? "모두 찾았어요!" : last || o.title, A.W / 2, 28, A.W - 30, 20); cd.forEach((t, k) => { const [x, y] = g.at(k), w = (CW - 8) * Math.abs(t.f * 2 - 1), l = x + CW / 2 - w / 2, face = t.f > .5; if (w < 3) return; box(c, l, y + 4, w, CH - 8, face ? t.ok ? "#ffe884" : t.a ? PAPER : "#e3f6ff" : o.back, 3); if (face && w > CW * .6) { if (t.a) fitTxt(c, t.s, x + CW / 2, y + CH / 2 + 1, CW - 18, o.big || 24, INK, o.font); else { const [m, u] = [t.s, t.s.length > 5 ? 15 : 19]; t.s.includes(" ") && !wd ? wrap(c, m, x + CW / 2, y + CH / 2, CW - 14, u) : fitTxt(c, m, x + CW / 2, y + CH / 2, CW - 16, wd ? 22 : u); } } else if (!face && w > 30) { c.globalAlpha = .35; box(c, l + 12, y + 16, w - 24, CH - 32, "#fff"); c.globalAlpha = 1; } if (on && cur === k) { c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, CW - 6, CH - 6); c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, CW - 6, CH - 6); } }); },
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
