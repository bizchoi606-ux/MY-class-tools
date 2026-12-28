"use strict";
/* ───── 한자 ───── 자료는 hanjabank.js, 획은 hanjastroke.js */
const HGRADE = ["첫걸음 50자", "기초 100자", "도약 150자"], hj = lv => HJ[clamp(lv, 0, 2)];

game({id: "hcatch", kind: 9, name: "한자 낚시", how: "뜻과 소리를 보고 알맞은 한자를 단 물고기를 잡아요. 틀린 한자는 다음에 다시 나와요. 60초예요.", keys: "1 2 3 4 5", levels: HGRADE, fmt: v => v + "개", size: catchSize,
  icon(c) { sea(c, 96, 56, 14, 2, 10); [["水", 32, 24, "#8fd0ff"], ["山", 64, 40, "#7ed67e"]].forEach(([s, x, y, k]) => { c.fillStyle = k; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 25, y - 9); c.lineTo(x - 25, y + 9); c.fill(); box(c, x - 17, y - 11, 34, 22, k, 2); fitTxt(c, s, x, y + 1, 30, 17, INK, HANF); }); },
  start: A => catcher(A, {name: "hj" + A.lv, list: hj(A.lv), key: q => q[0], ask: q => q[1], ans: q => q[0], miss: q => `${q[0]} ${q[1]}`, w: 112, h: 62, big: 38, font: HANF, askSize: 28})});

game({id: "hpair", kind: 9, name: "한자 짝 카드", how: "한자 카드와 뜻 카드를 뒤집어 짝을 찾아요. 적게 뒤집을수록 좋은 기록이에요.", keys: "방향키와 스페이스", low: true, levels: HGRADE, fmt: v => v + "번", size: flipSize,
  icon(c) { box(c, 0, 0, 96, 56, "#b48ae8"); [["日", PAPER], ["", "#ffd23f"], ["날 일", "#e3f6ff"]].forEach(([s, k], i) => { box(c, 5 + i * 30, 10, 27, 36, k, 2); if (s) i ? txt(c, s, 18.5 + i * 30, 29, 9) : fitTxt(c, s, 18.5, 29, 24, 19, INK, HANF); }); },
  start: A => flips(A, {list: hj(A.lv), title: "한자와 뜻을 짝지어요", bg: "#b48ae8", back: "#ffd23f", big: 42, font: HANF})});

/* 획순 쓰기: 손으로 그은 획을 가운데 선과 견준다 */
game({id: "hwrite", kind: 9, name: "획순대로 한자 쓰기", how: "손가락이나 펜으로 획을 차례대로 그어요. 한 글자를 보고 한 번, 외워서 한 번 써요. 다섯 글자예요.", keys: "마우스로 그어요", music: "cozy", levels: HGRADE.slice(0, 2), fmt: v => v + "점", size: (w, h) => wide(w, h) ? [620, 420] : [360, 520],
  icon(c) { box(c, 0, 0, 96, 56, "#ffe59a"); box(c, 26, 6, 44, 44, PAPER, 2); c.strokeStyle = "#f2b8a8"; c.lineWidth = 1; c.beginPath(); c.moveTo(48, 8); c.lineTo(48, 48); c.moveTo(28, 28); c.lineTo(68, 28); c.stroke(); fitTxt(c, "人", 48, 30, 40, 34, INK, HANF); disc(c, 38, 14, 5, CORAL); txt(c, "1", 38, 14.5, 7, "#fff"); },
  start(A) {
    const own = hj(A.lv).map(q => q[0]), L = STROKES.filter(q => own.includes(q[0])), D = BOX.deck("hw" + A.lv, L, q => q[0]), NQ = 5, seen = new Set(), Q = []; while (Q.length < NQ) { const q = D.next(); if (!seen.has(q[0])) { seen.add(q[0]); Q.push(q); } }
    Q.sort((a, b) => a[1].length - b[1].length); const land = A.W > A.H, S = land ? 372 : 330, X = land ? 24 : 15, Y = land ? 24 : 108, miss = [], P = Q.map(q => q[1].map(s => new Path2D(s))); let i = 0, mem = 0, k = 0, tries = 0, ok = 0, all = 0, bad = 0, st = "draw", t = 0, T = 0, pt = null, id = null, say = "1번 획부터 그어요", done = false, ink = 0; A.stat = {ok: 0, no: 0, miss};
    const show = () => A.hud(`${i + 1} / ${NQ}`, all ? Math.round(ok / all * 100) + "점" : ""), fr = (x, y) => [(x - X) / S * 1024, 900 - (y - Y) / S * 1024], med = () => { const m = Q[i][2][k], r = []; for (let j = 0; j < m.length; j += 2) r.push([m[j], m[j + 1]]); return r; }; show();
    /* 선을 같은 간격의 점 12개로 */
    const even = p => { const d = [0]; for (let j = 1; j < p.length; j++) d.push(d[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); const len = d.at(-1) || 1, r = []; let j = 1; for (let n = 0; n < 12; n++) { const g = len * n / 11; while (j < p.length - 1 && d[j] < g) j++; const f = clamp((g - d[j - 1]) / (d[j] - d[j - 1] || 1), 0, 1); r.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f]); } return {r, len}; };
    const like = (u, m) => { const a = even(u), b = even(m); if (a.len < Math.min(60, b.len * .4) || a.len > b.len * 2.2 + 120) return 9; const gap = a.r.reduce((s, q, n) => s + Math.hypot(q[0] - b.r[n][0], q[1] - b.r[n][1]), 0) / 12; let dot = 0; for (let n = 1; n < 12; n++) { const x1 = a.r[n][0] - a.r[n - 1][0], y1 = a.r[n][1] - a.r[n - 1][1], x2 = b.r[n][0] - b.r[n - 1][0], y2 = b.r[n][1] - b.r[n - 1][1]; dot += (x1 * x2 + y1 * y2) / ((Math.hypot(x1, y1) * Math.hypot(x2, y2)) || 1); } dot /= 11; const s0 = Math.hypot(a.r[0][0] - b.r[0][0], a.r[0][1] - b.r[0][1]), s1 = Math.hypot(a.r[11][0] - b.r[11][0], a.r[11][1] - b.r[11][1]); return dot < .35 && b.len > 130 || s0 > 260 || s1 > 260 || gap > 200 ? dot < -.3 && gap < 330 ? 5 : 9 : gap / 200; };
    const rowOf = j => { const m = Q[i][2][j], r = []; for (let n = 0; n < m.length; n += 2) r.push([m[n], m[n + 1]]); return r; };
    const judge = u => { const v = like(u, med()); if (v <= 1) { if (!tries) ok++; all++; k++; tries = 0; ink = 0; sfx.eat(Math.min(7, k)); if (k === Q[i][1].length) { t = 0; st = "done"; sfx.great(); fx.burst(X + S / 2, Y + S / 2, "#ffd23f", 24); say = mem ? "외워서 다 썼어요!" : "좋아요! 이제 외워서 써 봐요"; } else say = `${k + 1}번 획을 그어요`; show(); return; }
      tries++; bad++; if (mem) wrong = 1; sfx.bad(); fx.shake(4); const later = Q[i][1].findIndex((_, j) => j > k && like(u, rowOf(j)) <= .8); say = v === 5 ? "방향이 반대예요. 점에서 시작해요" : later > 0 ? `그 획은 나중이에요. ${k + 1}번 획부터 그어요` : tries > 1 ? "반짝이는 길을 따라 그어요" : "조금 달라요. 다시 그어요"; };
    let wrong = 0; const nextChar = () => { const ch = Q[i], nm = HN[ch[0]]; if (!mem) { mem = 1; } else { if (wrong) { A.stat.no++; miss.push(`${ch[0]} ${nm}`); D.no(ch); } else { A.stat.ok++; D.ok(ch); } wrong = 0; mem = 0; if (++i >= NQ) { i = NQ - 1; k = Q[i][1].length; mem = 1; done = true; A.end(Math.round(ok / Math.max(1, all) * 100), miss.length ? `다시 쓸 한자: ${miss.join(" / ")}` : "다섯 글자를 모두 바르게 썼어요!"); return; } } k = 0; tries = 0; st = "draw"; say = mem ? "외워서 써요. 1번 획부터" : "1번 획부터 그어요"; show(); };
    return {
      update(dt) { if (done) return; T += dt; t += dt; ink += dt; if (st === "done" && t > (mem ? 1.5 : 1.1)) nextChar(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#ffe59a"); const q = Q[i], nm = HN[q[0]], mx = land ? 508 : 180; box(c, X, Y, S, S, PAPER, 4); c.strokeStyle = "#f2c4b4"; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(X + S / 2, Y + 6); c.lineTo(X + S / 2, Y + S - 6); c.moveTo(X + 6, Y + S / 2); c.lineTo(X + S - 6, Y + S / 2); c.stroke(); c.setLineDash([]);
        if (land) { txt(c, nm, mx, 70, 30); txt(c, `모두 ${q[1].length}획`, mx, 108, 18, "#7a5a1e"); wrap(c, say, mx, 190, 190, 19, "#8c2a1c"); txt(c, mem ? "외워서 쓰기" : "보고 쓰기", mx, 262, 20); [0, 1].forEach(j => box(c, mx - 34 + j * 38, 284, 30, 14, j <= mem ? CORAL : "#fff", 3)); } else { txt(c, nm, 180, 32, 28); txt(c, `${mem ? "외워서 쓰기" : "보고 쓰기"} · 모두 ${q[1].length}획`, 180, 66, 17, "#7a5a1e"); wrap(c, say, 180, 470, 330, 19, "#8c2a1c"); }
        c.save(); c.translate(X, Y); c.scale(S / 1024, -S / 1024); c.translate(0, -900); P[i].forEach((p, j) => { if (j < k) { c.fillStyle = INK; c.fill(p); } else if (!mem || tries > 1 && j === k) { c.fillStyle = j === k ? "#ffc3b0" : "#eadfc8"; c.fill(p); } });
        if (st === "draw" && (!mem || tries > 1)) { const m = med(); if (tries > 1) { const e = even(m).r, u = (T * .8 % 1) * 11, a = e[Math.floor(u)]; c.fillStyle = CORAL; c.beginPath(); c.arc(a[0], a[1], 34, 0, 7); c.fill(); } c.fillStyle = CORAL; c.beginPath(); c.arc(m[0][0], m[0][1], 40, 0, 7); c.fill(); c.restore(); const [sx, sy] = [X + m[0][0] / 1024 * S, Y + (900 - m[0][1]) / 1024 * S]; txt(c, String(k + 1), sx, sy + 1, 15, "#fff"); } else c.restore();
        if (pt && pt.length > 1) { c.strokeStyle = "#2f6fe0"; c.lineWidth = 12; c.lineCap = c.lineJoin = "round"; c.beginPath(); pt.forEach(([x, y], j) => { const a = X + x / 1024 * S, b = Y + (900 - y) / 1024 * S; j ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); }
      },
      down(x, y, p, e) { if (done || st !== "draw" || pt) return; if (e && e.pointerType === "touch" && PENONLY) return; if (e && e.pointerType === "pen") PENONLY = true; if (x < X - 10 || x > X + S + 10 || y < Y - 10 || y > Y + S + 10) return; id = p; pt = [fr(x, y)]; }, move(x, y, p) { if (pt && p === id) { const q = fr(x, y), l = pt.at(-1); if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 8) pt.push(q); } }, up(p) { if (!pt || p !== id) return; const u = pt; pt = null; if (st === "draw" && u.length > 1) judge(u); }, bank: () => 0
    };
  }});

/* 뜻을 보고 한자를 이어 낱말 만들기 */
game({id: "hbuild", kind: 9, name: "한자로 낱말 만들기", how: "뜻을 읽고 한자 카드를 차례대로 골라 교과서 낱말을 만들어요. 틀리면 3초가 줄어요. 90초예요.", keys: "1부터 6까지", levels: ["쉬운 낱말", "교과서 낱말"], fmt: v => v + "개", size: () => [360, 500],
  icon(c) { box(c, 0, 0, 96, 56, "#7ee0d5"); [["水", "물 수"], ["中", "가운데 중"]].forEach(([s, m], i) => { box(c, 10 + i * 40, 6, 36, 44, i ? "#ffd23f" : PAPER, 2); fitTxt(c, s, 28 + i * 40, 24, 30, 24, INK, HANF); fitTxt(c, m, 28 + i * 40, 42, 32, 8); }); },
  start: A => builder(A, {name: "hb", list: HW[A.lv], time: 90, bg: ["#7ee0d5", "#c4f3ec"], sound: s => HN[s]})});
