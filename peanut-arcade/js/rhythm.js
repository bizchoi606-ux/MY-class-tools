"use strict";
/* ───── 땅콩 리듬 ─────
   TUNES(sound.js)의 가락을 그대로 음표로 바꾼다. 곡을 더하려면 SONGS에 한 줄 (tune 곡, turn 몇 바퀴).
   같은 곡도 난이도마다 음표 수가 다르다. 긴 음은 누르고 있는 음표가 된다 */
{
  const SONGS = [["환희의 송가", "joy", 2], ["바다 산책", "words", 3], ["징글벨", "bell", 2], ["물풍선 파티", "splash", 3], ["캉캉", "cancan", 4], ["땅콩 질주", "dash", 4], ["터키 행진곡", "turk", 3], ["바닷길 레이스", "race", 4], ["윌리엄 텔 서곡", "tell", 5], ["폭풍의 바다", "storm", 3]].map(([n, tune, turn]) => ({n, tune, turn}));
  /* min 음표 사이 가장 짧은 시간, fly 내려오는 시간, hit 딱/좋아 판정(초), x 점수 배수, sp 빠르기, hurt 놓치면 닳는 체력, dbl 두 개씩 나오는 간격 */
  const LV = [{n: "쉬움", c: "#6fcf52", min: .42, fly: 1.6, hit: [.075, .15], x: 1, sp: 1, hurt: 0, dbl: 0}, {n: "중간", c: "#ffd23f", min: .26, fly: 1.35, hit: [.065, .14], x: 1.3, sp: 1, hurt: 0, dbl: 16},
    {n: "어려움", c: "#ff9a3c", min: .16, fly: 1.1, hit: [.055, .12], x: 1.7, sp: 1.04, hurt: .055, dbl: 8}, {n: "극한", c: "#ff5a4e", min: .115, fly: .85, hit: [.045, .1], x: 2.2, sp: 1.12, hurt: .07, dbl: 4}];
  const COL = ["#ff5a4e", "#ffd23f", "#25c9ba", "#9a72e0"], PIC = ["heart", "star", "fish", "gem"], KEYS = [["KeyD", "ArrowLeft"], ["KeyF", "ArrowDown"], ["KeyJ", "ArrowUp"], ["KeyK", "ArrowRight"]], LAB = "DFJK"; let lv = 1, cur = 0;
  const chart = (s, lv) => {
    const T = TUNES[s.tune], V = LV[lv], d = 30 / T.bpm / V.sp, N = T.notes.length, all = N * s.turn, out = [], free = [-9, -9, -9, -9], same = Math.max(.2, V.min); let lane = 1, pm = null, last = -9;
    /* 비어 있는 줄에 놓는다. 앞 음표와 너무 붙으면 옆줄로 */
    const put = (t, l, e = 0) => { for (const k of [l, (l + 1) % 4, (l + 3) % 4, (l + 2) % 4]) if (t - free[k] >= same - .001) { free[k] = e || t; out.push({t, l: k, e}); return k; } return -1; };
    const kept = []; for (let k = 0; k < all; k++) { const q = T.notes[k % N]; if (q && (k - last) * d >= V.min - .001 && !(lv === 0 && k % 2)) { kept[k] = q; last = k; } }
    const near = (k, w) => { for (let j = 1; j * d < w; j++) if (kept[k - j] || kept[k + j]) return true; return false; };
    for (let k = 0; k < all; k++) {
      const q = kept[k], t = k * d; if (q) { if (pm != null && q.m !== pm) { const u = q.m > pm ? 1 : -1; lane += u * (Math.abs(q.m - pm) > 5 ? 2 : 1); if (lane > 3) lane = 6 - lane > 2 ? 2 : 6 - lane; if (lane < 0) lane = -lane; } pm = q.m;
        const len = q.len * d, e = lv && len > .5 ? t + len - Math.max(.14, d) : 0, l = put(t, lane, e); if (l >= 0) lane = l; if (V.dbl && k % V.dbl === 0) put(t, (lane + 2) % 4); }
      /* 가락이 쉬는 동안 반주를 채운다 */
      else if (lv > 1 && k % 2 === 0 && !near(k, lv > 2 ? V.min : .24)) put(t, (k / 2 + (k >> 4)) % 4);
    }
    return {T, d, n: all, notes: out, end: all * d, total: out.length + out.filter(q => q.e).length};
  };
  const key = (s, l) => `rhythm.${s.tune}.${l}`;

  game({id: "rhythm", kind: 0, name: "땅콩 리듬", how: "음표가 줄에 닿는 순간 눌러요. 긴 음표는 끝까지 누르고 있어요. 열 곡을 네 가지 난이도로 할 수 있고, 어려움부터는 체력이 닳아요.", keys: "D F J K 또는 방향키 (고를 때는 1 2 3 4와 방향키, 스페이스)", music: null, size: (w, h) => h > w ? [360, 600] : [560, 440],
    icon(c) { box(c, 0, 0, 96, 56, "#2a1b2e"); for (let i = 0; i < 4; i++) { box(c, 16 + i * 16, 0, 15, 56, "#43304d"); box(c, 16 + i * 16, 44, 15, 5, "#fff8e7"); } [[0, 12], [1, 26], [2, 6], [3, 34], [0, 38]].forEach(([l, y]) => box(c, 17.5 + l * 16, y, 12, 6, COL[l], 1.2)); spr(c, "cap", 8, 40, 20); spr(c, "octo", 89, 40, 20); },
    start(A) {
      const LW = A.port ? 84 : 78, X0 = (A.W - LW * 4) / 2, HIT = A.H - (A.port ? 104 : 70), st_ = {ok: 0, no: 0, miss: []}; A.stat = st_;
      let song = null, V = LV[lv], ch, t = -2.2, i = 0, base = null, bus = null, combo = 0, mx = 0, sum = 0, done = false, T = 0, msg = "", mt = 0, mc = "", lit = [0, 0, 0, 0], cd = 3, hp = 1; const hold = [null, null, null, null], on = [new Set(), new Set(), new Set(), new Set()];
      const tw = (A.W - 32) / 4, rw = (A.W - 40) / 2, rh = A.port ? 74 : 56, ry = A.port ? 156 : 116, tab = k => [16 + k * tw, A.port ? 92 : 58, tw - 6, 44], row = k => [16 + k % 2 * (rw + 8), ry + (k >> 1) * (rh + 7), rw, rh], inb = ([a, b, w, h], x, y) => x > a && x < a + w && y > b && y < b + h;
      const score = () => !song ? 0 : Math.round((sum / ch.total * 8000 + mx / ch.total * 2000) * V.x), show = () => A.hud(song ? score() + "점" : "곡을 골라요", song && combo > 1 ? combo + "콤보" : ""); show();
      const level = k => { lv = k; sfx.click(); }, choose = k => { cur = k; song = SONGS[k]; V = LV[lv]; ch = chart(song, lv); sfx.click(); show(); }, lat = () => AC && DB.bgm ? AC.outputLatency || AC.baseLatency || 0 : 0, X = l => X0 + (l + .5) * LW, say = (s, c) => { msg = s; mc = c; mt = .5; };
      const finish = out => { done = true; const v = score(), k = key(song, lv), a = Math.round(st_.ok / ch.total * 100); if (v > (DB.best[k] || 0)) DB.best[k] = v; A.end(v, `${song.n} ${V.n}: ${out ? "체력이 다 됐어요. " : ""}음표의 ${a}%를 맞혔고 ${mx}번 이어서 맞혔어요.`); };
      const good = (p, l, first) => { combo++; mx = Math.max(mx, combo); st_.ok++; sum += p ? 1 : .6; hp = Math.min(1, hp + .014); if (first) { say(p ? "딱 맞아!" : "좋아", p ? "#ffd23f" : "#fff"); fx.burst(X(l), HIT, p ? COL[l] : "#fff", p ? 10 : 4); noise(.035, p ? .07 : .04, "highpass", p ? 3200 : 2200); } if (combo % 50 === 0) { fx.pop(combo + "콤보!", A.W / 2, HIT - 130, "#ffd23f", 30); sfx.coin(); } show(); };
      const miss = s => { st_.no++; if (combo > 9) sfx.bad(); combo = 0; hp -= V.hurt; say(s, "#ff8a80"); show(); if (V.hurt && hp <= 0 && !done) { hp = 0; sfx.lose(); finish(true); } };
      /* 너무 일찍 누르면 그 음표는 놓친 것이 된다. 마구 두드려서는 맞힐 수 없다 */
      const press = l => { if (!song || done) return; lit[l] = 1; const v = t - lat(), q = ch.notes.find(n => !n.j && n.l === l && n.t - v < V.hit[1] + .09); if (!q) return; const e = Math.abs(q.t - v); if (e > V.hit[1]) { q.j = 2; if (q.e) st_.no++; miss("너무 빨라"); return; } q.j = 1; good(e < V.hit[0], l, true); if (q.e) hold[l] = q; };
      const release = l => { const q = hold[l]; if (!q || on[l].size) return; hold[l] = null; if (q.e - (t - lat()) > .14) { q.j = 2; miss("끝까지!"); } else { q.done = 1; good(true, l, false); } };
      const lift = id => { for (let l = 0; l < 4; l++) if (on[l].delete(id)) release(l); };
      return {
        update(dt) {
          T += dt; mt -= dt; lit = lit.map((v, l) => on[l].size ? Math.max(v, .6) : Math.max(0, v - dt * 5)); if (!song) return; t += dt;
          /* 소리가 나는 동안은 소리 시계에 맞춘다 */
          if (AC && AC.state === "running") { if (base == null) base = AC.currentTime - t; const e = AC.currentTime - base - t; t += Math.abs(e) > .06 ? e : e * .12;
            if (!bus) { bus = AC.createGain(); bus.gain.value = 1.35; bus.connect(OUT); } while (!done && i < ch.n && i * ch.d < t + .16) { const at = base + i * ch.d; if (DB.bgm && at > AC.currentTime - .02) { const N = ch.T.notes.length; step(AC, bus, ch.T, i % N + (Math.floor(i / N) % 2) * N, Math.max(at, AC.currentTime), ch.d); } i++; } } else { base = null; while (i * ch.d < t) i++; }
          const n = Math.ceil(-t / .55); if (n < cd && n >= 0) { cd = n; n ? sfx.tick() : 0; } if (done) return;
          const v = t - lat(); hold.forEach((q, l) => { if (q && v >= q.e) { hold[l] = null; q.done = 1; good(true, l, false); fx.burst(X(l), HIT, COL[l], 8); } });
          for (const q of ch.notes) if (!q.j && v - q.t > V.hit[1]) { q.j = 2; if (q.e) st_.no++; miss("놓쳤다"); if (done) return; }
          if (t > ch.end + .5) finish();
        },
        draw(c) {
          box(c, 0, 0, A.W, A.H, song && lv > 2 ? "#5c2348" : "#3a2a5c"); for (let k = 0; k < 14; k++) { const a = (k * 97 + T * 12) % (A.W + 40) - 20, y = (k * 61) % A.H; c.globalAlpha = .25; disc(c, a, y, 3 + k % 3 * 2, COL[k % 4]); } c.globalAlpha = 1;
          if (!song) {
            txt(c, "난이도와 곡을 골라요", A.W / 2, A.port ? 56 : 30, 25, "#fff", INK); LV.forEach((q, k) => { const [x, y, w, h] = tab(k), me = k === lv; box(c, x, y + (me ? 0 : 3), w, h, me ? q.c : "#8d7aa8", me ? 5 : 3); txt(c, q.n, x + w / 2, y + h / 2 + (me ? 1 : 4), 20); });
            SONGS.forEach((s, k) => { const [x, y, w, h] = row(k), b = DB.best[key(s, lv)]; box(c, x, y, w, h, PAPER, k === cur && !TOUCH ? 6 : 3); box(c, x + 6, y + 6, 8, h - 12, COL[k % 4]); txt(c, s.n, x + w / 2 + 6, y + h * .36, 20); txt(c, b ? `최고 ${b}점` : "아직 안 해 봤어요", x + w / 2 + 6, y + h * .74, 13, b ? "#8c2a1c" : "#6b5a70"); }); return;
          }
          for (let l = 0; l < 4; l++) { const x = X0 + l * LW; box(c, x + 1, 0, LW - 2, A.H, "#2a1b2e"); if (lit[l] > 0) { c.globalAlpha = lit[l] * .45; box(c, x + 1, HIT - 190, LW - 2, 190, COL[l]); c.globalAlpha = 1; } box(c, x + 5, HIT - 15, LW - 10, 30, lit[l] > 0 ? COL[l] : "#5a4766", 3); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(x + 5, HIT - 15, LW - 10, 30); if (!TOUCH) txt(c, LAB[l], x + LW / 2, HIT + 38, 20, "#cbb5f5"); else spr(c, PIC[l], x + LW / 2, HIT + 52, 34, {a: .8}); }
          if (combo > 4) { c.globalAlpha = .45; txt(c, String(combo), A.W / 2, A.H * .32, 72, "#cbb5f5"); txt(c, "콤보", A.W / 2, A.H * .32 + 48, 20, "#cbb5f5"); c.globalAlpha = 1; }
          const v = t - lat(), Y = s => HIT - (s - v) / V.fly * (HIT + 30); for (const q of ch.notes) {
            const live = hold[q.l] === q; if (q.done || q.j === 1 && !live) continue; if (q.t - v > V.fly || (q.e || q.t) - v < -.4) continue; const x = X0 + q.l * LW, y = live ? HIT : Y(q.t); c.globalAlpha = q.j === 2 ? .25 : 1;
            if (q.e) { const e = Math.max(-20, Y(q.e)); box(c, x + 17, e, LW - 34, Math.max(0, y - e), COL[q.l], 3); if (live) { c.globalAlpha = .4 + Math.sin(T * 30) * .2; box(c, x + 20, e, LW - 40, Math.max(0, y - e), "#fff"); c.globalAlpha = 1; } }
            box(c, x + 7, y - 13, LW - 14, 26, COL[q.l], 3); box(c, x + 11, y - 9, LW - 22, 5, "rgba(255,255,255,.55)"); spr(c, PIC[q.l], x + LW / 2, y, 22); c.globalAlpha = 1; }
          const beat = t > 0 ? Math.abs(Math.sin(t / ch.d / 4 * Math.PI)) : 0; if (!A.port) { spr(c, "cap", X0 / 2, HIT - 20 - beat * 14, 78, {rot: Math.sin(T * 5) * .08}); spr(c, "octo", A.W - X0 / 2, HIT - 20 - (1 - beat) * 14, 78, {rot: -Math.sin(T * 5) * .08}); }
          box(c, X0, 0, LW * 4 * clamp(t / ch.end, 0, 1), 6, "#ffd23f"); if (V.hurt) { box(c, X0 + 6, 12, LW * 4 - 12, 14, "#5a4766", 2.5); box(c, X0 + 8.5, 14.5, (LW * 4 - 17) * hp, 9, hp < .3 ? "#ff5a4e" : "#6fcf52"); }
          if (t < 0) { txt(c, t < -1.65 ? song.n : String(Math.max(1, Math.ceil(-t / .55))), A.W / 2, A.H * .36, t < -1.65 ? 38 : 70, "#ffd23f", INK); if (t < -1.65) txt(c, V.n, A.W / 2, A.H * .36 + 42, 26, V.c, INK); } if (mt > 0) txt(c, msg, A.W / 2, HIT - 84, 28 + mt * 8, mc, INK);
        },
        down(x, y, id) { if (!song) { const a = LV.findIndex((_, k) => inb(tab(k), x, y)), b = SONGS.findIndex((_, k) => inb(row(k), x, y)); if (a >= 0) level(a); else if (b >= 0) choose(b); return; } const l = clamp(Math.floor((x - X0) / LW), 0, 3); on[l].add(id); press(l); }, up: lift,
        key(k) { if (!song) { const n = +(/^(?:Digit|Numpad)([1-4])$/.exec(k) || [])[1]; if (n) level(n - 1); else if (k === "ArrowUp") cur = (cur + 8) % 10; else if (k === "ArrowDown") cur = (cur + 2) % 10; else if (k === "ArrowLeft" || k === "ArrowRight") cur ^= 1; else if (k === "Space" || k === "Enter") choose(cur); return; } const l = KEYS.findIndex(q => q.includes(k)); if (l >= 0) { on[l].add(k); press(l); } }, keyup: lift,
        resume() { base = null; on.forEach(s => s.clear()); }
      };
    }});
}
