"use strict";
/* ───── 영어 ───── 낱말과 문장은 englishbank.js */
const SAYEN = (s, rate = .85, fail = () => {}) => VOICE.say(s, rate, () => {}, fail, "en");
const enw = lv => EW[clamp(lv, 0, 3)];

game({id: "ecatch", kind: 8, name: "영어 낱말 낚시", how: "우리말 뜻을 보고 알맞은 영어 낱말을 단 물고기를 잡아요. 틀린 낱말은 다음에 다시 나와요. 60초예요.", keys: "1 2 3 4 5", levels: EGRADE, fmt: v => v + "개", size: catchSize,
  icon(c) { sea(c, 96, 56, 14, 1, 10); [["dog", 34, 24, "#ff8a6b"], ["sun", 62, 42, "#ffc93c"]].forEach(([s, x, y, k]) => { c.fillStyle = k; c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x - 28, y - 8); c.lineTo(x - 28, y + 8); c.fill(); box(c, x - 21, y - 9, 42, 18, k, 2); txt(c, s, x - 2, y + 1, 12); }); },
  start: A => catcher(A, {name: "en" + A.lv, list: enw(A.lv), key: q => q[0], ask: q => q[1], ans: q => q[0], miss: q => `${q[0]} ${q[1]}`, w: 142, h: 54, say: q => SAYEN(q[0])})});

game({id: "epair", kind: 8, name: "영어 짝 카드", how: "영어 카드와 뜻 카드를 뒤집어 짝을 찾아요. 적게 뒤집을수록 좋은 기록이에요.", keys: "방향키와 스페이스", low: true, levels: EGRADE, fmt: v => v + "번", size: flipSize,
  icon(c) { box(c, 0, 0, 96, 56, "#5b9bea"); [["cat", PAPER], ["", CORAL], ["고양이", "#e3f6ff"]].forEach(([s, k], i) => { box(c, 5 + i * 30, 10, 27, 36, k, 2); if (s) txt(c, s, 18.5 + i * 30, 29, s.length > 2 && i ? 8 : 12); }); },
  start: A => flips(A, {list: enw(A.lv), title: "영어와 뜻을 짝지어요", bg: "#5b9bea", back: CORAL, big: 22, say: p => SAYEN(p[0])})});

game({id: "espell", kind: 8, name: "철자 조립", how: "뜻을 보고 알파벳을 차례대로 눌러 낱말을 만들어요. 틀리면 2초가 줄어요. 75초예요.", keys: "글자판의 알파벳", levels: EGRADE, fmt: v => v + "개", size: () => [360, 480],
  icon(c) { box(c, 0, 0, 96, 56, "#8fd45a"); ["b", "o", "o", "k"].forEach((s, i) => { box(c, 8 + i * 20, 12 + (i === 3 ? 14 : 0), 19, 22, i === 3 ? "#ffd23f" : PAPER, 2); txt(c, s, 17.5 + i * 20, 23 + (i === 3 ? 14 : 0), 14); }); },
  start(A) {
    const L = enw(A.lv).filter(q => /^[a-zA-Z]{3,9}$/.test(q[0])), D = BOX.deck("sp" + A.lv, L, q => q[0]), miss = [], TM = 75; let left = TM, n = 0, q, w, tl, i, st, t = 0, bad = -1, slip, done = false; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초");
    const mk = () => { q = D.next(); w = [...q[0]]; const ex = []; while (w.length + ex.length < 10) { const s = pick([..."aeiourstlnmdpchbgk"]); if (!w.includes(s)) ex.push(s); if (ex.length > 4) break; } tl = [...w, ...ex].sort(() => Math.random() - .5).map(s => ({s, used: false})); i = 0; st = "ask"; slip = false; }; mk(); show(); const cols = 5, Z = 66, g = k => [15 + (k % cols) * Z, 262 + (k / cols | 0) * Z];
    const wrong = () => { const m = `${q[0]} ${q[1]}`; slip = true; miss.includes(m) || miss.push(m); D.no(q); };
    const hit = k => { const o = tl[k]; if (done || st !== "ask" || !o || o.used) return; const [x, y] = g(k); if (o.s === w[i]) { o.used = true; i++; sfx.eat(i - 1); fx.burst(x + 33, y + 33, "#ffd23f", 6); if (i >= w.length) { st = "yes"; t = 0; n++; if (slip) A.stat.no++; else { A.stat.ok++; D.ok(q); } sfx.great(); SAYEN(q[0]); show(); } } else { left -= 2; bad = k; t = 0; wrong(); sfx.bad(); fx.shake(5); fx.pop("-2초", x + 33, y + 20, "#ff8a80", 22); show(); } };
    const skip = () => { if (done || st !== "ask") return; st = "skip"; t = 0; A.stat.no++; wrong(); sfx.bad(); SAYEN(q[0]); };
    return {
      update(dt) { if (done) return; t += dt; if (t > .3) bad = -1; if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 낱말: ${miss.slice(-5).map(esc).join(" / ")}` : ""); } } else if (t > (st === "yes" ? 1 : 2.2)) mk(); },
      draw(c) { box(c, 0, 0, A.W, A.H, "#8fd45a"); timeBar(c, A, left, TM); box(c, 30, 46, 300, 62, PAPER, 4); fitTxt(c, q[1], 180, 78, 270, 28); const z = Math.min(48, 336 / w.length), x0 = 180 - w.length * z / 2; w.forEach((s, k) => { const see = k < i || st === "skip"; box(c, x0 + k * z + 2, 140, z - 4, 56, see ? k < i ? "#ffe884" : "#ffb7b0" : "#d9f2c4", 3); if (see) txt(c, s, x0 + (k + .5) * z, 169, Math.min(30, z * .72)); }); txt(c, st === "yes" ? "잘했어요!" : st === "skip" ? "이렇게 써요" : "글자를 차례대로 눌러요", 180, 228, 18);
        tl.forEach((o, k) => { const [x, y] = g(k); box(c, x + 3, y + 3, Z - 6, Z - 6, o.used ? "#7abf49" : k === bad ? "#ff8a80" : PAPER, o.used ? 0 : 4); if (!o.used) txt(c, o.s, x + Z / 2, y + Z / 2, 30); }); box(c, 110, 416, 140, 46, INK); txt(c, "모르겠어요", 180, 440, 19, "#fff"); },
      down(x, y) { if (inBox([110, 412, 140, 56], x, y)) skip(); else hit(tl.findIndex((_, k) => inBox([...g(k), Z, Z], x, y))); }, key(k) { const m = /^Key([A-Z])$/.exec(k); if (!m) return; const s = m[1], j = tl.findIndex(o => !o.used && o.s === (o.s === o.s.toUpperCase() ? s : s.toLowerCase())); if (j >= 0) hit(j); }, bank: () => n
    };
  }});

game({id: "elisten", kind: 8, name: "듣고 고르기", how: "영어 소리를 듣고 알맞은 뜻을 골라요. 위쪽 칸을 누르면 다시 들려줘요. 75초예요.", keys: "1 2 3 4, 다시 듣기는 스페이스", music: null, levels: EGRADE, fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#cbb5f5"); box(c, 26, 20, 12, 16, INK); c.fillStyle = INK; c.beginPath(); c.moveTo(38, 20); c.lineTo(52, 9); c.lineTo(52, 47); c.lineTo(38, 36); c.fill(); c.strokeStyle = CORAL; c.lineWidth = 4; [10, 19].forEach(r => { c.beginPath(); c.arc(54, 28, r, -.8, .8); c.stroke(); }); },
  start(A) {
    const L = enw(A.lv), S = ES[A.lv], W = BOX.deck("li" + A.lv, L, q => q[0]), Z = BOX.deck("ls" + A.lv, S, q => q[0]); let q, D, mute = !VOICE.on, n0 = 0, g; const say = () => { if (!mute) { const now = q; SAYEN(q[0], .8, () => { if (now === q) mute = true; }); } };
    g = quiz(A, {time: 75, bg: "#cbb5f5", title: "들은 말의 뜻은?", review: "다시 들을 말", hold: 1, make(n) {
      const sen = n % 4 === 3; D = sen ? Z : W; q = D.next(); const o = new Set(); while (o.size < (sen ? 2 : 3)) { const r = pick(sen ? S : L)[1]; if (r !== q[1]) o.add(r); } const me = q; setTimeout(() => { if (q === me && A.on()) say(); }, n ? 60 : 350);
      return {...mix(q[1], [...o]), q: "", miss: `${q[0]} ${q[1]}`, hold: 1.3, D, me: q, tap: say, draw(c, st) { if (st === "ask" && !mute) { spk(c, A.W / 2, 150); txt(c, "눌러서 다시 듣기", A.W / 2, 220, 17); } else { wrap(c, me[0], A.W / 2, 150, 300, me[0].length > 12 ? 24 : 34); if (mute && st === "ask") txt(c, "이 기기에서는 소리가 안 나서 글로 보여 줘요", A.W / 2, 225, 13); } }};
    }}); return g;
  }});
function spk(c, x, y) { box(c, x - 34, y - 14, 18, 28, INK); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 16, y - 14); c.lineTo(x + 6, y - 34); c.lineTo(x + 6, y + 34); c.lineTo(x - 16, y + 14); c.fill(); c.strokeStyle = CORAL; c.lineWidth = 6; [14, 28].forEach(r => { c.beginPath(); c.arc(x + 10, y, r, -.8, .8); c.stroke(); }); }

game({id: "eorder", kind: 8, name: "문장 기차", how: "우리말을 보고 낱말 칸을 차례대로 눌러 영어 문장을 만들어요. 틀리면 2초가 줄어요. 90초예요.", keys: "글자판의 숫자", levels: EGRADE, fmt: v => v + "문장", size: (w, h) => wide(w, h) ? [640, 420] : [360, 520],
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); box(c, 0, 44, 96, 4, "#7a2430"); [["I", "#ff5a4e"], ["am", "#ffd23f"], ["10", "#25c9ba"]].forEach(([s, k], i) => { box(c, 6 + i * 29, 18, 26, 22, k, 2); txt(c, s, 19 + i * 29, 29, 13); disc(c, 12 + i * 29, 43, 4, INK); disc(c, 26 + i * 29, 43, 4, INK); }); box(c, 10, 8, 7, 11, INK); },
  start(A) {
    const L = ES[A.lv], D = BOX.deck("es" + A.lv, L, q => q[0]), miss = [], TM = 90, W = A.W; let left = TM, n = 0, q, w, tl, i, st, t = 0, T = 0, bad = -1, slip, done = false, R = [], cx = null; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "문장", Math.ceil(Math.max(0, left)) + "초");
    const mk = () => { q = D.next(); w = q[0].split(" "); do tl = w.map(s => ({s, used: false})).sort(() => Math.random() - .5); while (w.length > 1 && tl.every((o, k) => o.s === w[k])); i = 0; st = "ask"; slip = false; R = []; }; mk(); show();
    const flow = (c, l, y0, h, size) => { c.font = `${size}px Gal,"Malgun Gothic",sans-serif`; const rows = [[]]; let x = 0; l.forEach(s => { const b = Math.max(46, c.measureText(s).width + 24); if (x + b > W - 28) { rows.push([]); x = 0; } rows.at(-1).push(b); x += b + 8; }); let k = 0; return rows.flatMap((r, j) => { let a = (W - r.reduce((p, b) => p + b + 8, -8)) / 2; return r.map(b => { const o = [a, y0 + j * (h + 8), b, h]; a += b + 8; k++; return o; }); }); };
    const wrong = () => { slip = true; miss.includes(q[0]) || miss.push(q[0]); D.no(q); };
    const hit = k => { const o = tl[k]; if (done || st !== "ask" || !o || o.used) return; if (o.s === w[i]) { o.used = true; i++; sfx.eat(i - 1); if (i >= w.length) { st = "yes"; t = 0; n++; if (slip) A.stat.no++; else { A.stat.ok++; D.ok(q); } sfx.great(); SAYEN(q[0]); fx.burst(W / 2, 170, "#ffd23f", 20); show(); } } else { left -= 2; bad = k; t = 0; wrong(); sfx.bad(); fx.shake(5); if (R[k]) fx.pop("-2초", R[k][0] + 30, R[k][1], "#ff8a80", 22); show(); } };
    const skip = () => { if (done || st !== "ask") return; st = "skip"; t = 0; A.stat.no++; wrong(); sfx.bad(); SAYEN(q[0]); };
    return {
      update(dt) { if (done) return; t += dt; T += dt; if (t > .3) bad = -1; if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; A.end(n, miss.length ? `다시 볼 문장: ${miss.slice(-3).map(esc).join(" / ")}` : ""); } } else if (t > (st === "yes" ? 1.8 : 3)) mk(); },
      draw(c) { box(c, 0, 0, W, A.H, "#ffb199"); timeBar(c, A, left, TM); box(c, 14, 40, W - 28, 62, PAPER, 4); wrap(c, q[1], W / 2, 72, W - 60, 20); const see = st === "skip" ? w : w.slice(0, i), Y = 122, B = flow(c, w, Y, 42, 20); const base = B.at(-1)[1] + 52; box(c, 0, base, W, 5, "#7a2430"); see.forEach((s, k) => { const go = st === "yes" ? Math.max(0, t - .9) ** 2 * 900 : 0, [x, y, b, h] = B[k]; box(c, x + go, y, b, h, st === "skip" ? "#ffd0c8" : ["#ff8a6b", "#ffd23f", "#7ee0d5", "#c9a7f5"][k % 4], 3.5); txt(c, s, x + b / 2 + go, y + h / 2 + 1, 20); disc(c, x + 12 + go, y + h + 3, 5, INK); disc(c, x + b - 12 + go, y + h + 3, 5, INK); });
        if (!i && st === "ask") txt(c, "첫 낱말부터 눌러요", W / 2, Y + 24, 18, "#7a2430"); R = flow(c, tl.map(o => o.s), A.W > A.H ? 262 : 292, 48, 21); tl.forEach((o, k) => { const [x, y, b, h] = R[k]; box(c, x, y, b, h, o.used ? "#f29a80" : k === bad ? "#ff8a80" : PAPER, o.used ? 0 : 4); if (!o.used) { txt(c, o.s, x + b / 2, y + h / 2 + 1, 21); if (!TOUCH) txt(c, String(k + 1), x + 9, y + 11, 10, "#8c2a1c"); } }); box(c, W / 2 - 70, A.H - 56, 140, 44, INK); txt(c, "모르겠어요", W / 2, A.H - 33, 18, "#fff"); },
      down(x, y) { if (inBox([W / 2 - 70, A.H - 60, 140, 52], x, y)) skip(); else hit(R.findIndex(r => inBox([r[0] - 3, r[1] - 3, r[2] + 6, r[3] + 6], x, y))); }, key(k) { const m = /^(?:Digit|Numpad)([1-9])$/.exec(k); if (m) hit(m[1] - 1); }, bank: () => n
    };
  }});
