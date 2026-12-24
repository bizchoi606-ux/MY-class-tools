"use strict";
/* ───── 땅콩 리듬 ─────
   배경음악(sound.js의 TUNES) 가락을 그대로 음표로 바꾼다. 곡을 더하려면 SONGS에 한 줄.
   lv 0 쉬움, 1 중간, 2 어려움 · turn 몇 바퀴 · x 점수 배수 */
{
  const SONGS = [{n: "바다 산책", s: "쉬움", tune: "words", lv: 0, turn: 2, x: 1, c: "#6fcf52"}, {n: "신나는 오후", s: "중간", tune: "quick", lv: 1, turn: 3, x: 1.3, c: "#ffd23f"}, {n: "땅콩 질주", s: "어려움", tune: "dash", lv: 2, turn: 4, x: 1.6, c: "#ff8a80"}];
  const COL = ["#ff5a4e", "#ffd23f", "#25c9ba", "#9a72e0"], PIC = ["heart", "star", "fish", "gem"], KEYS = [["KeyD", "ArrowLeft"], ["KeyF", "ArrowDown"], ["KeyJ", "ArrowUp"], ["KeyK", "ArrowRight"]], LAB = "DFJK";
  /* 가락이 올라가면 오른쪽, 내려가면 왼쪽 줄로 */
  const chart = s => {
    const T = TUNES[s.tune], d = 30 / T.bpm, N = T.notes.length, out = []; let lane = 1, pm = null, last = -9, gap = 9;
    for (let k = 0; k < N * s.turn; k++) { const q = T.notes[k % N], g = k - last; if (!q) continue; if (s.lv === 0 ? k % 2 || g < 2 : s.lv === 1 ? g < 2 : g < 2 && gap < 2) continue;
      if (pm != null && q.m !== pm) { const up_ = q.m > pm ? 1 : -1, w = Math.abs(q.m - pm) > 5 ? 2 : 1; lane += up_ * w; if (lane > 3) lane = up_ * w > 1 ? 1 : 2; if (lane < 0) lane = w > 1 ? 2 : 1; } pm = q.m; gap = g; last = k; out.push({t: k * d, l: lane}); if (s.lv && k % 16 === 0) out.push({t: k * d, l: (lane + 2) % 4}); }
    return {T, d, n: N * s.turn, notes: out, end: N * s.turn * d};
  };
  game({id: "rhythm", kind: 0, name: "땅콩 리듬", how: "음표가 줄에 닿는 순간 그 줄을 눌러요. 곡은 세 가지예요. 빠른 곡일수록 점수를 많이 받아요.", keys: "D F J K 또는 방향키", music: null, size: (w, h) => h > w ? [360, 600] : [560, 440],
    icon(c) { box(c, 0, 0, 96, 56, "#2a1b2e"); for (let i = 0; i < 4; i++) { box(c, 16 + i * 16, 0, 15, 56, "#43304d"); box(c, 16 + i * 16, 44, 15, 5, "#fff8e7"); } [[0, 12], [1, 26], [2, 6], [3, 34], [0, 38]].forEach(([l, y]) => box(c, 17.5 + l * 16, y, 12, 6, COL[l], 1.2)); spr(c, "cap", 8, 40, 20); spr(c, "octo", 89, 40, 20); },
    start(A) {
      const LW = A.port ? 84 : 78, X0 = (A.W - LW * 4) / 2, HIT = A.H - (A.port ? 104 : 70), FLY = 1.5, st_ = {ok: 0, no: 0, miss: []}; A.stat = st_;
      let song = null, ch, t = -2.2, i = 0, base = null, bus = null, wait = 0, combo = 0, mx = 0, sum = 0, done = false, T = 0, msg = "", mt = 0, mc = "", lit = [0, 0, 0, 0], cur = 0, cd = 3; const rows = SONGS.map((s, k) => A.port ? [20, 170 + k * 112, A.W - 40, 96] : [70, 118 + k * 98, A.W - 140, 84]);
      const score = () => !song ? 0 : Math.round((sum / ch.notes.length * 8000 + mx / ch.notes.length * 2000) * song.x), show = () => A.hud(song ? score() + "점" : "곡을 골라요", song && combo > 1 ? combo + "콤보" : "");
      const choose = k => { song = SONGS[k]; ch = chart(song); sfx.click(); show(); }, lat = () => AC && DB.bgm ? AC.outputLatency || AC.baseLatency || 0 : 0; show();
      const say = (s, c) => { msg = s; mc = c; mt = .5; };
      const press = l => { if (!song) return; lit[l] = 1; if (done) return; const v = t - lat(), q = ch.notes.find(n => !n.j && n.l === l && Math.abs(n.t - v) < .16); if (!q) return; const e = Math.abs(q.t - v), x = X0 + (l + .5) * LW; q.j = 1; combo++; mx = Math.max(mx, combo); st_.ok++; if (e < .07) { sum += 1; say("딱 맞아!", "#ffd23f"); fx.burst(x, HIT, COL[l], 10); noise(.04, .07, "highpass", 3200); } else { sum += .6; say("좋아", "#fff"); fx.burst(x, HIT, "#fff", 4); noise(.03, .04, "highpass", 2200); } if (combo % 25 === 0) { fx.pop(combo + "콤보!", A.W / 2, HIT - 130, "#ffd23f", 30); sfx.coin(); } show(); };
      return {
        update(dt) {
          T += dt; mt -= dt; lit = lit.map(v => Math.max(0, v - dt * 5)); if (!song) return; t += dt;
          /* 소리가 나는 동안은 소리 시계에 맞춘다 */
          if (AC && AC.state === "running") { if (base == null) { base = AC.currentTime - t; } const e = AC.currentTime - base - t; t += Math.abs(e) > .06 ? e : e * .12;
            if (!bus) { bus = AC.createGain(); bus.gain.value = 1.35; bus.connect(OUT); } while (i < ch.n && i * ch.d < t + .16) { const at = base + i * ch.d; if (DB.bgm && at > AC.currentTime - .02) { const N = ch.T.notes.length; step(AC, bus, ch.T, i % N + (Math.floor(i / N) % 2) * N, Math.max(at, AC.currentTime), ch.d); } i++; } } else base = null;
          const n = Math.ceil(-t / .55); if (n < cd && n >= 0) { cd = n; n ? sfx.tick() : 0; }
          const v = t - lat(); for (const q of ch.notes) if (!q.j && v - q.t > .16) { q.j = 2; st_.no++; if (combo > 9) sfx.bad(); combo = 0; say("놓쳤다", "#ff8a80"); show(); }
          if (!done && t > ch.end + .5) { done = true; const a = Math.round(st_.ok / ch.notes.length * 100); A.end(score(), `${song.n}: 음표의 ${a}%를 맞혔고 ${mx}번 이어서 맞혔어요.`); }
        },
        draw(c) {
          const beat = song && t > 0 ? Math.abs(Math.sin(t / ch.d / 2 * Math.PI / 1)) : Math.abs(Math.sin(T * 3)); box(c, 0, 0, A.W, A.H, "#3a2a5c"); for (let k = 0; k < 14; k++) { const a = (k * 97 + T * 12) % (A.W + 40) - 20, y = (k * 61) % A.H; c.globalAlpha = .25; disc(c, a, y, 3 + k % 3 * 2, COL[k % 4]); } c.globalAlpha = 1;
          if (!song) { txt(c, "어떤 곡으로 할까요?", A.W / 2, A.port ? 96 : 60, 30, "#fff", INK); spr(c, "cap", A.W / 2 - 70, A.port ? 140 : 96, 34, {rot: Math.sin(T * 6) * .15}); spr(c, "octo", A.W / 2 + 70, A.port ? 140 : 96, 34, {rot: -Math.sin(T * 6) * .15}); SONGS.forEach((s, k) => { const [x, y, w, h] = rows[k]; box(c, x, y, w, h, s.c, k === cur ? 6 : 4); txt(c, s.n, x + w * .44, y + h * .36, 28); txt(c, `${s.s} · 점수 ×${s.x}`, x + w * .44, y + h * .72, 18); txt(c, String(k + 1), x + w - 34, y + h / 2 + 2, 34, "#fff", INK); }); return; }
          for (let l = 0; l < 4; l++) { const x = X0 + l * LW; box(c, x + 1, 0, LW - 2, A.H, "#2a1b2e"); if (lit[l] > 0) { c.globalAlpha = lit[l] * .5; box(c, x + 1, HIT - 190, LW - 2, 190, COL[l]); c.globalAlpha = 1; } box(c, x + 5, HIT - 15, LW - 10, 30, lit[l] > 0 ? COL[l] : "#5a4766", 3); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(x + 5, HIT - 15, LW - 10, 30); if (!TOUCH) txt(c, LAB[l], x + LW / 2, HIT + 38, 20, "#cbb5f5"); else spr(c, PIC[l], x + LW / 2, HIT + 52, 34, {a: .8}); }
          if (combo > 4) { c.globalAlpha = .45; txt(c, String(combo), A.W / 2, A.H * .32, 72, "#cbb5f5"); txt(c, "콤보", A.W / 2, A.H * .32 + 48, 20, "#cbb5f5"); c.globalAlpha = 1; }
          const v = t - lat(); for (const q of ch.notes) { if (q.j === 1) continue; const d = q.t - v; if (d > FLY || d < -.4) continue; const y = HIT - d / FLY * (HIT + 30), x = X0 + q.l * LW; c.globalAlpha = q.j ? .3 : 1; box(c, x + 7, y - 13, LW - 14, 26, COL[q.l], 3); box(c, x + 11, y - 9, LW - 22, 5, "rgba(255,255,255,.55)"); spr(c, PIC[q.l], x + LW / 2, y, 22); c.globalAlpha = 1; }
          if (!A.port) { spr(c, "cap", X0 / 2, HIT - 20 - beat * 14, 78, {rot: Math.sin(T * 5) * .08}); spr(c, "octo", A.W - X0 / 2, HIT - 20 - (1 - beat) * 14, 78, {rot: -Math.sin(T * 5) * .08}); } box(c, X0, 0, LW * 4 * clamp(t / ch.end, 0, 1), 6, "#ffd23f");
          if (t < 0) txt(c, t < -1.65 ? song.n : String(Math.max(1, Math.ceil(-t / .55))), A.W / 2, A.H * .36, t < -1.65 ? 38 : 70, "#ffd23f", INK); if (mt > 0) txt(c, msg, A.W / 2, HIT - 84, 28 + mt * 8, mc, INK);
        },
        down(x, y) { if (!song) { const k = rows.findIndex(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h); if (k >= 0) choose(k); return; } const l = Math.floor((x - X0) / LW); press(clamp(l, 0, 3)); },
        key(k) { if (!song) { const n = +(/^(?:Digit|Numpad)([123])$/.exec(k) || [])[1]; if (n) choose(n - 1); else if (k === "ArrowUp") cur = (cur + 2) % 3; else if (k === "ArrowDown") cur = (cur + 1) % 3; else if (k === "Space" || k === "Enter") choose(cur); return; } const l = KEYS.findIndex(q => q.includes(k)); if (l >= 0) press(l); },
        resume() { base = null; }
      };
    }});
}
