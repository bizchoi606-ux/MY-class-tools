"use strict";
/* ───── 두뇌 회전 (번개 셈, 카드 짝, 등불 끄기는 brain.js) ───── */

game({id: "merge", kind: 2, name: "파도 2048", how: "밀어서 같은 숫자를 합쳐요. 더 움직일 수 없으면 끝나요.", keys: "방향키",
  size: () => [360, 420],
  icon(c) { box(c, 0, 0, 96, 56, "#1c4fa0"); [["2", "#fff8e7"], ["8", "#ffd23f"], ["64", "#ff9a3c"], ["2", "#fff8e7"], ["256", "#ff5a4e"], ["8", "#ffd23f"]].forEach(([s, k], i) => { const x = 12 + (i % 3) * 25, y = 4 + (i / 3 | 0) * 25; box(c, x, y, 22, 22, k, 2); txt(c, s, x + 11, y + 12, s.length > 2 ? 9 : 12, INK); }); },
  start(A) {
    const col = {2: "#fff8e7", 4: "#ffeab0", 8: "#ffd23f", 16: "#ffb52e", 32: "#ff9a3c", 64: "#ff7a45", 128: "#ff5a4e", 256: "#f0457a", 512: "#c04fd0", 1024: "#8a5be0", 2048: "#25c9ba"};
    const S = 78, G = 8, X = v => 12 + v * (S + G), Y = v => 58 + v * (S + G); let ti = [], score = 0, a = 1, over = false, sx, sy, sid = null, big = 2;
    const at = (r, k) => ti.find(o => o.r === r && o.k === k && !o.gone);
    const add = () => { const e = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (!at(r, k)) e.push([r, k]); if (e.length) { const [r, k] = pick(e); ti.push({r, k, pr: r, pk: k, v: Math.random() < .9 ? 2 : 4, nw: 1}); } };
    add(); add(); A.hud("0점");
    const go = (dr, dk) => {
      if (over) return; ti = ti.filter(o => !o.gone); ti.forEach(o => { o.pr = o.r; o.pk = o.k; o.nw = o.up = 0; o.m = 0; }); let mv = false, got = 0; const ord = [0, 1, 2, 3]; if (dr + dk > 0) ord.reverse();
      for (const i of ord) for (let j = 0; j < 4; j++) {
        const o = dr ? at(i, j) : at(j, i); if (!o) continue; let r = o.r, k = o.k;
        for (;;) { const nr = r + dr, nk = k + dk; if (nr < 0 || nk < 0 || nr > 3 || nk > 3) break; const q = at(nr, nk); if (!q) { r = nr; k = nk; continue; } if (q.v === o.v && !q.m) { q.m = 1; q.up = 1; o.gone = 1; r = nr; k = nk; } break; }
        if (r !== o.r || k !== o.k) mv = true; o.r = r; o.k = k; if (o.gone) { const q = at(r, k); q.v *= 2; got += q.v; big = Math.max(big, q.v); fx.burst(X(k) + S / 2, Y(r) + S / 2, col[q.v] || "#fff", 6); }
      }
      if (!mv) return; a = 0; score += got; if (got) { fx.pop("+" + got, A.W - 50, 44, "#ffd23f", 26); sfx.merge(got); } else sfx.swish(); add(); A.hud(score + "점");
      const full = ti.filter(o => !o.gone); if (full.length === 16 && !full.some(o => [[0, 1], [1, 0]].some(([r, k]) => { const q = at(o.r + r, o.k + k); return q && q.v === o.v; }))) { over = true; A.end(score, `가장 큰 숫자는 ${big}이에요.`); }
    };
    return {
      update(dt) { a = RM ? 1 : Math.min(1, a + dt * 9); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#1c4fa0"); txt(c, score ? "가장 큰 숫자 " + big : "같은 숫자끼리 밀어요", 108, 30, 18, "#cfe3ff"); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) box(c, X(k), Y(r), S, S, "#163e80");
        [...ti].sort((p, q) => (q.gone | 0) - (p.gone | 0)).forEach(o => { if (o.gone && a >= 1 || o.nw && a < .6) return; const x = X(o.pk + (o.k - o.pk) * a), y = Y(o.pr + (o.r - o.pr) * a); let v = o.v; if (o.up && a < .9) v /= 2; const z = o.nw ? S * (a - .6) / .4 : S, e = (S - z) / 2; box(c, x + e, y + e, z, z, col[v] || "#25c9ba", 3); const s = String(v); if (z > 50) txt(c, s, x + S / 2, y + S / 2 + 2, [34, 34, 32, 26, 21, 18][s.length] || 16, v >= 128 ? "#fff" : INK); });
      },
      down(x, y, id) { sx = x; sy = y; sid = id; }, move(x, y, id) { if (sid !== id) return; const dx = x - sx, dy = y - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; sid = null; Math.abs(dx) > Math.abs(dy) ? go(0, Math.sign(dx)) : go(Math.sign(dy), 0); }, up() { sid = null; },
      key(k) { const d = {ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0]}[k]; if (d) go(...d); }, bank: () => score
    };
  }});

game({id: "signal", kind: 2, music: null, name: "등대 신호", how: "불이 켜지는 순서를 외워서 똑같이 눌러요. 한 번 틀리면 끝나요.", keys: "1 2 3 4", fmt: v => v + "단계",
  icon(c) { box(c, 0, 0, 96, 56, "#2a1b2e"); [["#ff5a4e", "heart"], ["#ffd23f", "star"], ["#25c9ba", "gem"], ["#9a72e0", "nut"]].forEach(([k, n], i) => { box(c, 20 + (i % 2) * 29, 2 + (i >> 1) * 27, 27, 25, i === 1 ? "#fff3b0" : k); spr(c, n, 33 + (i % 2) * 29, 15 + (i >> 1) * 27, 17); }); },
  start(A) {
    const pad = [["#ff5a4e", "heart", 392], ["#e8a91e", "star", 494], ["#1ba89b", "gem", 587], ["#8a63d2", "nut", 784]], z = 162; let seq = [], st = "show", t = -.6, i = 0, lit = -1, off = 0, done = false, wrong = -1;
    const P = k => [12 + (k % 2) * (z + 12), 96 + (k >> 1) * (z + 12)], add = () => { let k = ri(0, 3); if (seq.length > 1 && seq.at(-1) === k && seq.at(-2) === k) k = (k + 1) % 4; seq.push(k); st = "show"; t = -.6; i = 0; A.hud(seq.length + "단계"); };
    const on = (k, d) => { lit = k; off = d; tone(pad[k][2], d, "triangle", .12); };
    const hit = k => {
      if (st !== "play" || done) return; on(k, .2); const [x, y] = P(k);
      if (k !== seq[i]) { done = true; wrong = seq[i]; sfx.bad(); fx.shake(9); A.end(seq.length - 1); return; }
      fx.burst(x + z / 2, y + z / 2, "#fff", 6); if (++i >= seq.length) { fx.pop("좋아요!", A.W / 2, 270, "#ffd23f", 40); st = "ok"; t = 0; }
    };
    add();
    return {
      update(dt) { if (off > 0 && (off -= dt) <= 0) lit = -1; if (done) return; t += dt; const g = Math.max(.24, .56 - seq.length * .025); if (st === "show") { if (t > g) { t = 0; if (i < seq.length) on(seq[i++], g * .62); else { st = "play"; i = 0; } } } else if (st === "ok" && t > .7) add(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#2a1b2e"); txt(c, done ? "여기였어요" : st === "show" ? "잘 봐요" : st === "play" ? "똑같이 눌러요" : "다음 단계!", A.W / 2, 34, 26, st === "play" ? "#ffd23f" : "#fff");
        const n = seq.length, w = Math.min(22, 320 / n); for (let q = 0; q < n; q++) box(c, A.W / 2 - n * w / 2 + q * w + 2, 64, w - 4, 10, st !== "show" && q < i ? "#ffd23f" : "#5d4a62");
        pad.forEach(([k, s], q) => { const [x, y] = P(q), L = lit === q || wrong === q; box(c, x, y, z, z, k); if (L) { c.fillStyle = "rgba(255,255,255,.62)"; c.fillRect(x, y, z, z); c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, z - 6, z - 6); } else { c.fillStyle = "rgba(42,27,46,.28)"; c.fillRect(x, y, z, z); } spr(c, s, x + z / 2, y + z / 2, L ? 110 : 90, {a: L ? 1 : .8}); });
      },
      down(x, y) { pad.forEach((_, q) => { const [a, b] = P(q); if (x > a && x < a + z && y > b && y < b + z) hit(q); }); }, key(k) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (m) hit(m[1] - 1); }
    };
  }});

game({id: "odd", kind: 2, name: "다른 조개 찾기", how: "30초 동안 색이 조금 다른 조개 하나를 찾아요. 틀리면 3초가 줄어요.", keys: "방향키와 스페이스", fmt: v => v + "개",
  size: () => [360, 430],
  icon(c) { box(c, 0, 0, 96, 56, "#ffe0c2"); for (let i = 0; i < 6; i++) shell(c, 22 + (i % 3) * 26, 15 + (i / 3 | 0) * 26, 22, i === 4 ? "#ffa9a2" : "#ff5a4e"); },
  start(A) {
    let lv = 0, n, bad, hue, d, left = 30, cur = 0, keyOn = false, done = false, no = 0;
    const mk = () => { n = Math.min(7, 2 + Math.ceil(lv / 2)); bad = ri(0, n * n - 1); hue = ri(0, 359); d = Math.max(5, 20 - lv * .75); cur = 0; }; mk();
    const show = () => A.hud(lv + "개", Math.ceil(Math.max(0, left)) + "초"); show(); const cell = () => 336 / n;
    const hit = k => { if (done) return; const z = cell(), x = 12 + (k % n + .5) * z, y = 60 + ((k / n | 0) + .5) * z; if (k === bad) { lv++; sfx.good(); fx.burst(x, y, "#ffd23f", 14); fx.pop("찾았다!", x, y, "#ffd23f", 26); mk(); } else { left -= 3; no = .3; sfx.bad(); fx.shake(7); fx.pop("-3초", x, y, "#ff8a80", 26); } show(); };
    return {
      update(dt) { no -= dt; if (done) return; left -= dt; show(); if (left <= 0) { done = true; A.end(lv); } },
      draw(c) {
        box(c, 0, 0, A.W, A.H, no > 0 ? "#ffb7b0" : "#ffe0c2"); box(c, 12, 18, 336, 20, "#fff8e7", 3); box(c, 15, 21, 330 * clamp(left / 30, 0, 1), 14, left < 8 ? CORAL : "#25c9ba"); const z = cell();
        for (let k = 0; k < n * n; k++) { const x = 12 + (k % n + .5) * z, y = 60 + ((k / n | 0) + .5) * z; shell(c, x, y, z * .86, `hsl(${hue} 70% ${k === bad ? 50 + d : 50}%)`); if (done && k === bad) { c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x - z / 2 + 2, y - z / 2 + 2, z - 4, z - 4); } if (keyOn && k === cur) { c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - z / 2 + 1, y - z / 2 + 1, z - 2, z - 2); } }
      },
      down(x, y) { keyOn = false; const z = cell(), k = Math.floor((x - 12) / z), r = Math.floor((y - 60) / z); if (k >= 0 && k < n && r >= 0 && r < n) hit(r * n + k); },
      key(k) { keyOn = true; const r = cur / n | 0, q = cur % n; if (k === "ArrowLeft" && q) cur--; else if (k === "ArrowRight" && q < n - 1) cur++; else if (k === "ArrowUp" && r) cur -= n; else if (k === "ArrowDown" && r < n - 1) cur += n; else if (k === "Space") hit(cur); }
    };
  }});
function shell(c, x, y, s, col) { const r = s / 2; c.beginPath(); c.moveTo(x - r * .28, y + r); c.lineTo(x - r, y - r * .05); c.arc(x, y - r * .05, r * .97, Math.PI, 0); c.lineTo(x + r * .28, y + r); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(42,27,46,.35)"; c.lineWidth = Math.max(1, s / 26); for (const k of [-.62, -.22, .22, .62]) { c.beginPath(); c.moveTo(x + k * r * .3, y + r * .95); c.lineTo(x + k * r, y - r * .72); c.stroke(); } }
