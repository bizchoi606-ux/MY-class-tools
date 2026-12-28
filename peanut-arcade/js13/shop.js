"use strict";
/* ───── 디저트 가게 ─────
   손님이 바라는 모양(그릇·맛·장식)대로 골라 건넨다. 하루 DAY초. 번 돈은 LIFE.cash에 쌓여 가게를 꾸미는 데 쓴다. 장식 하나마다 손님이 4%씩 더 기다린다 */
{
  const DAY = 80, BASE = ["컵케이크", "아이스크림", "스무디"], FLAV = [["딸기", "q"], ["초코", "n"], ["민트", "t"], ["레몬", "y"]], TOP = ["체리", "별사탕", "과자", "하트"], GUEST = ["cap", "octo0", "crab", "gull", "shark", "penguin", "seal", "turtle", "puffer", "jelly", "bot"];
  const DECO = [["flag", "가랜드", 8000], ["plant", "화분", 10000], ["wall", "줄무늬 벽", 15000], ["menu", "메뉴판", 18000], ["cloth", "식탁보", 20000], ["bulb", "꼬마전구", 25000], ["cake", "진열 케이크", 30000], ["neon", "하트 네온", 40000]];
  const SH = {q: "#e0709b", n: "N", t: "T", y: "Y"}, memo = {};
  /* b 그릇, f 맛, t 장식. 아직 안 고른 것은 null */
  const sweet = (b, f, t) => memo[[b, f, t]] = memo[[b, f, t]] || pix(20, 27, r => {
    const F = f == null ? null : FLAV[f][1], D = F && SH[F];
    if (b === 0) { [[3, 17, 14], [3, 19, 14], [4, 21, 12], [4, 23, 12], [5, 25, 10]].forEach(([x, y, w], i) => r(x, y, w, 2, i % 2 ? "l" : "p")); for (let i = 0; i < 4; i++) r(5 + i * 3, 18, 1, 8, "P"); if (F) { r(2, 13, 16, 5, F); r(4, 9, 12, 5, F); r(6, 6, 8, 4, F); r(2, 16, 16, 2, D); r(5, 12, 10, 1, D); r(5, 9, 3, 2, "w"); } }
    if (b === 1) { [[5, 15, 10], [6, 18, 8], [7, 21, 6], [8, 24, 4]].forEach(([x, y, w]) => r(x, y, w, 3, "p")); r(7, 15, 1, 6, "P"); r(11, 15, 1, 8, "P"); r(6, 18, 8, 1, "P"); if (F) { r(4, 7, 12, 8, F); r(6, 5, 8, 11, F); r(3, 9, 14, 5, F); r(4, 14, 12, 2, D); r(6, 7, 3, 3, "w"); } }
    if (b === 2) { r(4, 8, 12, 14, "c"); r(5, 22, 10, 4, "c"); if (F) { r(5, 11, 10, 11, F); r(6, 22, 8, 3, F); r(12, 11, 3, 11, D); r(6, 12, 2, 8, "w"); r(4, 7, 12, 4, "w"); r(6, 5, 8, 3, "w"); } r(15, 1, 2, 9, "r"); }
    const y = f == null ? 1 : b === 2 ? 1 : b === 1 ? 1 : 2; if (t === 0) { r(8, y, 5, 5, "r"); r(9, y + 1, 1, 1, "w"); r(11, y - 1, 1, 2, "G"); } if (t === 1) { r(9, y - 1, 2, 6, "y"); r(7, y + 1, 6, 2, "y"); r(8, y + 3, 4, 1, "Y"); } if (t === 2) { r(6, y - 1, 2, 7, "n"); r(9, y, 2, 6, "P"); r(6, y, 2, 1, "l"); } if (t === 3) { r(7, y, 3, 3, "r"); r(11, y, 3, 3, "r"); r(7, y + 2, 7, 2, "r"); r(9, y + 4, 3, 1, "r"); }
  });
  const decor = (c, id, T) => {
    if (id === "wall") for (let i = 0; i < 9; i++) box(c, i * 40, 0, 20, 226, "#ffb8cf"); if (id === "flag") for (let i = 0; i < 10; i++) { c.fillStyle = ["#ff5a4e", "#ffd23f", "#25c9ba", "#9a72e0"][i % 4]; const x = i * 38 - 6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 16, 26); c.fill(); }
    if (id === "bulb") for (let i = 0; i < 9; i++) { const x = 20 + i * 40, y = 32 + (i % 2) * 6; box(c, x - 1, 24, 2, y - 24, INK); disc(c, x, y + 5, 6, (T * 2 + i | 0) % 3 ? "#ffd23f" : "#fff8e7", 2); }
    if (id === "neon") { c.save(); c.globalAlpha = .75 + Math.sin(T * 5) * .25; spr(c, "heart", 180, 120, 70); c.restore(); } if (id === "menu") { box(c, 4, 96, 34, 50, "#3b5b4a", 3); for (let i = 0; i < 4; i++) box(c, 11, 106 + i * 9, 20 - i % 2 * 6, 3, PAPER); }
    if (id === "plant") { box(c, 330, 206, 24, 20, CORAL, 3); [[330, 176], [342, 164], [350, 180]].forEach(([x, y]) => disc(c, x, y + 14, 12, "#2f8a3a", 2)); } if (id === "cloth") for (let i = 0; i < 15; i++) box(c, i * 24, 226, 24, 20, i % 2 ? "#fff8e7" : "#ff5a4e"); if (id === "cake") { box(c, 314, 206, 40, 20, "#ff9ec1", 3); box(c, 320, 190, 28, 16, PAPER, 3); disc(c, 334, 186, 5, CORAL, 2); }
  };
  game({id: "shop", kind: 7, name: "디저트 가게", how: "손님이 바라는 그릇, 맛, 장식을 골라 건네요. 빠르고 정확할수록 많이 벌어요. 번 돈으로 가게를 꾸며 보세요.", keys: "1 2 3 그릇 · Q W E R 맛 · A S D F 장식 · Z X C 손님", fmt: won, size: (w, h) => h > w ? [360, 570] : [680, 400],
    icon(c) { box(c, 0, 0, 96, 56, "#ffb8cf"); for (let i = 0; i < 8; i++) box(c, i * 12, 0, 12, 10, i % 2 ? PAPER : CORAL); box(c, 0, 44, 96, 12, "#96603a"); [[0, 0, 0], [1, 2, 3], [2, 3, 1]].forEach((d, i) => stand(c, sweet(...d), 20 + i * 28, 47, 1.15)); },
    start(A) {
      const P = A.port, U = gui(), ox = P ? 180 : 180, SX = [62, 180, 298], wait = 1 + LIFE.deco.length * .04; A.stat = {ok: 0, no: 0, miss: []}; let T = 0, on = false, left = DAY, money = 0, paid = 0, combo = 0, best = 0, d = [null, null, null], Q = [null, null, null], gap = .5, note = "", nt = 0, done = false;
      const hud = () => A.hud(on ? won(money) + (combo > 1 ? ` · ${combo}연속` : "") : `모은 돈 ${won(LIFE.cash)}`, on ? Math.ceil(Math.max(0, left)) + "초" : ""); hud();
      /* 나가도 번 만큼은 남는다 */
      const pay = () => { if (money > paid) { LIFE.cash += money - paid; paid = money; LIFE.save(); } };
      const spawn = () => { const l = [0, 1, 2].filter(i => !Q[i]); if (!l.length) return; const i = pick(l), used = Q.filter(Boolean), g = pick(GUEST.filter(n => !used.some(q => q.g === n))), k = 1 - left / DAY, max = (17 - k * 6) * wait; let o; do o = [ri(0, 2), ri(0, 3), ri(0, 3)]; while (used.some(q => q.o + "" === o + "")); Q[i] = {g, o, t: max, max, x: -60, out: 0, bad: 0}; sfx.pad(); };
      const give = i => { const q = Q[i]; if (!on || !q || q.out) return; if (d.includes(null)) { note = d[0] == null ? "그릇부터 골라요" : d[1] == null ? "맛을 골라요" : "장식을 골라요"; nt = 1.2; sfx.tap(); return; }
        if (q.o.every((v, j) => v === d[j])) { combo++; best = Math.max(best, combo); const m = 1000 + Math.round(q.t / q.max * 5) * 100 + Math.min(5, combo - 1) * 100; money += m; A.stat.ok++; q.out = .01; q.happy = true; sfx.coin(); fx.pop("+" + won(m), SX[i], 60, "#ffd23f", 22); fx.burst(SX[i], 160, "#ffd23f", 14); } else { combo = 0; A.stat.no++; q.bad = .5; q.t -= 3; sfx.bad(); note = "주문과 달라요"; nt = 1.2; }
        d = [null, null, null]; hud(); };
      const set = (r, v) => { d[r] = v; sfx.tap(); }, go = id => { if (id == null) return; if (id === "open") { on = true; sfx.go(); hud(); return; } if (id === "wipe") { d = [null, null, null]; sfx.flip(); return; } const n = +id[1]; if (id[0] === "g") give(n); else if (id[0] === "b") set(0, n); else if (id[0] === "v") set(1, n); else if (id[0] === "t") set(2, n); else if (id[0] === "$") { const [k, name, cost] = DECO[n]; if (LIFE.deco.includes(k)) return; if (LIFE.cash < cost) { note = `${won(cost - LIFE.cash)} 더 모으면 살 수 있어요`; nt = 2; sfx.pad(); return; } LIFE.cash -= cost; LIFE.deco.push(k); LIFE.save(); sfx.item(); fx.burst(180, 120, "#ffd23f", 26); note = `${josa(name, "을", "를")} 놓았어요!`; nt = 2; hud(); } };
      const shop = c => {
        box(c, 0, 0, 360, 250, "#ffd9e4"); DECO.forEach(([k]) => k !== "cloth" && k !== "cake" && k !== "plant" && LIFE.deco.includes(k) && decor(c, k, T));
        if (on) Q.forEach((q, i) => { if (!q) return; const x = SX[i] + (q.x || 0) + (q.out && !q.happy ? q.out * 220 : 0) + (q.bad > 0 ? Math.sin(q.bad * 50) * 5 : 0), y = 184 - (q.happy ? Math.abs(Math.sin(q.out * 9)) * 16 : 0) + Math.sin(T * 3 + i * 2) * 2; c.globalAlpha = q.out ? clamp(1.6 - q.out * 1.6, 0, 1) : 1; spr(c, q.g, x, y, 84); if (!q.out) { box(c, x - 46, 14, 92, 104, "#fff", 3); c.fillStyle = "#fff"; c.fillRect(x - 8, 114, 16, 12); lay(c, sweet(...q.o), x, 62, 3); const k = clamp(q.t / q.max, 0, 1); box(c, x - 40, 100, 80, 12, "#d9c9a6", 2); box(c, x - 38, 102, 76 * k, 8, k < .3 ? CORAL : k < .6 ? "#ffb02e" : "#6fcf52"); } else txt(c, q.happy ? "고마워요!" : "다음에 올게요", x, 124, 16, "#fff", INK); c.globalAlpha = 1; });
        box(c, 0, 226, 360, 34, "#96603a", 3); box(c, 0, 226, 360, 8, "#c4853a"); for (const k of ["cloth", "cake", "plant"]) if (LIFE.deco.includes(k)) decor(c, k, T);
      };
      return {
        bank() { pay(); return money; },
        update(dt) { T += dt; U.tick(dt); nt -= dt; if (!on || done) return; left -= dt; gap -= dt; Q.forEach((q, i) => { if (!q) return; if (q.x < 0) q.x = Math.min(0, q.x + dt * 240); q.bad -= dt; if (q.out) { if ((q.out += dt) > 1) Q[i] = null; } else if ((q.t -= dt) <= 0) { q.out = .01; combo = 0; sfx.lose(); } }); if (gap <= 0) { spawn(); gap = 3.4 - 1.7 * (1 - left / DAY); } else if (!Q.some(q => q && !q.out)) gap = Math.min(gap, .5); hud(); if (left <= 0) { done = true; pay(); A.end(money, `손님 ${A.stat.ok}명이 맛있게 먹었어요. 가장 길게 ${best}연속! 모은 돈은 ${won(LIFE.cash)}이에요.`); } },
        draw(c) {
          U.begin(); box(c, 0, 0, A.W, A.H, "#b0466f"); if (!P) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) box(c, i * 40, 256 + j * 40, 40, 40, "#c45a83"); shop(c); c.font = "18px Gal";
          if (!on) {
            const x0 = P ? 8 : 372, y0 = P ? 300 : 44, w = P ? 86 : 75, h = P ? 88 : 104; txt(c, "번 돈으로 가게를 꾸며요", P ? 180 : 522, P ? 281 : 24, 17, "#fff"); DECO.forEach(([k, n, cost], i) => { const x = x0 + i % 4 * w, y = y0 + (i / 4 | 0) * h, have = LIFE.deco.includes(k), dd = U.btn(c, "$" + i, x, y, w - 5, h - 12, "", {c: have ? "#bfe8b0" : LIFE.cash >= cost ? "#ffe59a" : "#ecdccf"}); wrap(c, n, x + (w - 5) / 2, y + h * .32 + dd, w - 14, 14); txt(c, have ? "놓았어요" : won(cost), x + (w - 5) / 2, y + h * .68 + dd, 13, have ? "#1f6b2a" : "#8c2a1c"); });
            U.btn(c, "open", P ? 70 : 412, P ? 492 : 270, 220, 58, "가게 열기", {c: "#ffd23f", s: 24}); if (!P) wrap(c, "장식이 늘면 손님이 조금 더 기다려 줘요", 522, 360, 280, 14, "#fff"); txt(c, nt > 0 ? note : LIFE.deco.length ? "오늘도 문을 열어 볼까요?" : "첫 손님을 맞을 준비가 됐어요", 180, 150, 18, "#fff", INK);
          } else {
            Q.forEach((q, i) => { if (q && !q.out) U.area("g" + i, SX[i] - 56, 8, 112, 240); });
            const x0 = P ? 8 : 372, y0 = P ? 344 : 12, W = P ? 344 : 300, h = P ? 74 : 128, X = 180, Y = P ? 302 : 326, z = P ? 1 : 1.5; box(c, X - 60 * z, Y - 38 * z, 120 * z, 74 * z, "#fff", 3); if (d[0] != null || d[1] != null || d[2] != null) lay(c, sweet(d[0] == null ? 0 : d[0], d[0] == null ? null : d[1], d[2]), X, Y - 1, 2.3 * z); else wrap(c, "골라 보세요", X, Y, 100, 15, "#6d5a70"); U.btn(c, "wipe", X + 60 * z + 12, Y - 20, 74, 38, "비우기", {s: 14, off: d.every(v => v == null)}); if (nt > 0) txt(c, note, 180, 243, 16, "#fff", INK);
            [["b", BASE], ["v", FLAV.map(f => f[0])], ["t", TOP]].forEach(([k, l], r) => { const w = W / l.length; l.forEach((n, i) => { const me = d[r] === i, x = x0 + i * w, y = y0 + r * h, dd = U.btn(c, k + i, x, y, w - 6, h - 9, "", {c: me ? "#ffd23f" : PAPER}); const cx = x + (w - 6) / 2, cy = y + dd + (P ? 24 : 48); if (r === 0) lay(c, sweet(i, null, null), cx, cy - (i < 2 ? P ? 11 : 20 : 0), P ? 1.6 : 2.9); else if (r === 1) { disc(c, cx, cy, P ? 15 : 24, PAL[FLAV[i][1]], 3); disc(c, cx - 6, cy - 6, 4, "#fff"); } else { c.save(); c.beginPath(); c.rect(x, y + dd, w - 6, h * .56); c.clip(); lay(c, sweet(3, null, i), cx, cy + (P ? 28 : 46), P ? 3 : 5); c.restore(); } txt(c, n, cx, y + dd + h - (P ? 21 : 25), 14); }); });
          }
          U.ring(c);
        },
        down(x, y) { go(U.hit(x, y)); },
        key(k) { if (on) { for (const [s, p] of [["Digit1Digit2Digit3", "b"], ["KeyQKeyWKeyEKeyR", "v"], ["KeyAKeySKeyDKeyF", "t"], ["KeyZKeyXKeyC", "g"]]) { const l = s.match(/Digit\d|Key./g), i = l.indexOf(k); if (i >= 0) { go(p + i); return; } } } go(U.key(k)); }
      };
    }});
}
