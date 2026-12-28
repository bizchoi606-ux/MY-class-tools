"use strict";
/* ───── 계단 오르기 ─────
   다음 계단은 늘 한 칸 위 왼쪽이나 오른쪽. "오르기"는 보는 쪽으로, "돌아서 오르기"는 반대쪽으로 한 칸 오른다.
   멈춰 있으면 힘(pow)이 닳고, 높이 오를수록 빨리 닳는다(drain). 한 칸 오르면 UP만큼, 땅콩을 먹으면 NUTUP만큼 다시 찬다 */
{
  const DX = 54, DY = 27, UP = .09, NUTUP = .22, drain = n => .1 + .4 * (1 - Math.exp(-n / 170));
  /* [층, 하늘색, 이름] 층이 오르면 색이 서서히 바뀐다 */
  const SKY = [[0, [155, 231, 234], "바닷가"], [50, [122, 196, 255], "구름 위"], [110, [255, 176, 138], "노을 하늘"], [180, [74, 60, 140], "별밤"], [280, [24, 18, 58], "우주"]];
  const CLR = ["#ffd23f", "#ff9ec1", "#ff9a3c", "#25c9ba", "#cbb5f5"];
  const zone = n => { let i = 0; while (i < SKY.length - 1 && n >= SKY[i + 1][0]) i++; return i; };
  const air = n => { const i = zone(n), a = SKY[i], b = SKY[i + 1]; if (!b) return `rgb(${a[1]})`; const k = clamp((n - b[0] + 20) / 20, 0, 1); return `rgb(${a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k))})`; };
  game({id: "stair", kind: 0, name: "계단 오르기", how: "계단이 이어지면 '오르기', 꺾이면 '돌아서 오르기'를 눌러요. 방향이 틀리면 떨어지고, 오래 멈춰도 떨어져요!", keys: "← 돌아서 오르기, → 오르기", fmt: v => v + "층", size: (w, h) => h > w ? [360, 560] : [620, 420],
    icon(c) { box(c, 0, 0, 96, 56, "#7ac4ff"); cloud(c, 6, 8, .7); [[60, 48], [44, 40], [28, 32], [44, 24], [60, 16]].forEach(([x, y], i) => { box(c, x, y, 18, 6, CLR[i], 1.5); }); spr(c, "cap", 53, 14, 20); spr(c, "nut", 69, 8, 12); },
    start(A) {
      const W = A.W, H = A.H, P = A.port, base = P ? 330 : 270, by = P ? 482 : 344, bh = P ? 66 : 64, bw = P ? 168 : 230, BX = [P ? 8 : 14, W - bw - (P ? 8 : 14)];
      let n = 0, dir = 1, pow = 1, T = 0, on = false, hop = 1, from = {x: 0, y: 0}, cx = 0, cy = 0, fall = 0, over = false, msg = "", press = [0, 0], ate = 0, zt = 0;
      /* 계단: x 칸, 층은 배열의 순서. run 같은 쪽으로 남은 칸 수 */
      const S = [{x: 0}]; let sd = 1, run = 4; const more = () => { while (S.length < n + 24) { if (run-- <= 0) { sd *= -1; const m = S.length > 120 ? 4 : 5; run = Math.random() < .3 ? 0 : ri(1, m); } const i = S.length; S.push({x: S[i - 1].x + sd, nut: i > 12 && i % 17 === 0}); } }; more();
      const hud = () => A.hud(n + "층"), turnNext = () => S[n + 1].x - S[n].x !== dir; hud();
      const lose = s => { over = true; msg = s; sfx.lose(); fx.shake(8); A.end(n, `${s} ${SKY[zone(n)][2]}까지 올라갔어요.${ate ? ` 땅콩 ${ate}개를 먹었어요.` : ""}`); };
      const go = b => {
        if (over) return; press[b] = .12; on = true; if (!b) dir *= -1; from = {x: S[n].x, y: n}; hop = 0; const x = S[n].x + dir;
        if (S[n + 1].x !== x) { from = {x: S[n].x, y: n, to: x}; lose("앗, 빈 곳을 밟았어요!"); return; }
        const z = zone(n); n++; pow = Math.min(1, pow + UP); more(); hud(); tone(up(n % 8), .06, "square", .04);
        if (S[n].nut) { S[n].nut = false; ate++; pow = Math.min(1, pow + NUTUP); sfx.coin(); fx.burst(W / 2, base - 30, "#e8b365", 12); fx.pop("힘이 났어요!", W / 2, base - 86, "#ffd23f", 20); } if (zone(n) !== z) { zt = 2; sfx.great(); if (!RM) fx.burst(W / 2, base - 40, "#ffd23f", 40); } else if (n % 50 === 0) sfx.gem();
      };
      return {
        bank: () => n,
        update(dt) {
          T += dt; zt -= dt; hop = Math.min(1, hop + dt / .1); press = press.map(v => Math.max(0, v - dt)); const k = 1 - Math.exp(-dt * 14); cx += (S[n].x * DX - cx) * k; cy += (n * DY - cy) * k;
          if (over) { fall += dt; return; } if (on && (pow -= drain(n) * dt) <= 0) { pow = 0; from = {x: S[n].x, y: n, to: S[n].x}; hop = 1; lose("힘이 다 떨어졌어요!"); }
        },
        draw(c) {
          const z = zone(n), X = x => W / 2 + x * DX - cx, Y = i => base + cy - i * DY; box(c, 0, 0, W, H, air(n));
          /* 하늘: 별, 구름, 달과 별나라. 계단보다 천천히 움직인다 */
          if (n > 150) { const a = clamp((n - 150) / 40, 0, 1); for (let i = 0; i < 40; i++) { const y = (i * 71 + cy * .15) % H; c.globalAlpha = a * (.5 + .4 * Math.sin(T * 2 + i)); box(c, i * 137 % W, y, 4, 4, "#fff8e7"); } c.globalAlpha = 1; }
          disc(c, W * .8, 96 + (n > 160 ? 0 : cy * .02 % 40), 26, z > 2 ? "#fff8e7" : "#ffe27a"); if (z > 2) { disc(c, W * .8 - 8, 90, 5, "#e6dcc4"); disc(c, W * .8 + 9, 104, 4, "#e6dcc4"); } if (z === 4) { const y = (cy * .25) % (H + 200) - 100; disc(c, W * .18, y, 34, "#ff9a3c", 3); c.save(); c.translate(W * .18, y); c.rotate(-.3); box(c, -56, -5, 112, 10, "#ffd23f", 3); c.restore(); }
          else for (let i = 0; i < 5; i++) { c.globalAlpha = z > 2 ? .25 : .9; cloud(c, ((i * 149 - cx * .3) % (W + 120) + W + 120) % (W + 120) - 90, (i * 113 + cy * .4) % (H + 60) - 40, 1.2 + i % 3 * .4); } c.globalAlpha = 1;
          if (Y(0) < H + 40) { const y = Y(0) + 10; box(c, 0, y + 46, W, H, "#27b3c9"); box(c, 0, y + 46, W, 7, "#fff8e7"); spr(c, "palm", X(-2.4), y - 8, 110); box(c, 0, y + 18, W, 32, "#f9dca2"); box(c, 0, y + 14, W, 6, "#e8b365"); }
          for (let i = Math.max(0, n - 9); i < S.length; i++) { const x = X(S[i].x), y = Y(i); if (y < -30 || y > H) continue; const d = i === n && hop < 1 ? 3 : 0, f = i % 50 === 0 && i; box(c, x - DX / 2 - 1, y + d, DX + 2, 16, f ? "#fff8e7" : CLR[zone(i)], 3); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(x - DX / 2 + 3, y + d + 3, DX - 6, 3); if (f) txt(c, i + "층", x, y + d + 9, 11); if (S[i].nut) spr(c, "nut", x, y - 16 + Math.sin(T * 5) * 2, 28); }
          /* 땅콩 선장 */
          const to = over ? from.to : S[n].x, ty = over ? from.y + (from.to === S[n].x ? 0 : 1) : n, k = hop, x = X(from.x + (to - from.x) * k), y = Y(from.y + (ty - from.y) * k) - Math.sin(k * Math.PI) * 12 + (over ? fall * fall * 900 : 0); c.save(); c.translate(x, y - 27); if (over) c.rotate(fall * 9 * dir); else c.scale(1 + (k < 1 ? .08 : 0), 1); spr(c, "cap", 0, 0, 58, {flip: dir < 0}); c.restore();
          if (!over) { c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = "round"; const a = x + dir * 36 + Math.sin(T * 6) * 2 * dir; c.beginPath(); c.moveTo(a + dir * 12, y - 27); c.lineTo(a, y - 37); c.lineTo(a, y - 17); c.closePath(); c.fill(); c.stroke(); }
          /* 힘 막대 */
          const w = Math.min(W - 28, 380), x0 = (W - w) / 2, low = pow < .3; box(c, x0, 14, w, 26, PAPER, 4); box(c, x0 + 5, 19, (w - 10) * pow, 16, low ? T * 8 % 2 < 1 ? CORAL : "#ffd23f" : pow < .6 ? "#ffb02e" : "#6fcf52"); txt(c, "힘", x0 + 18, 28, 15); txt(c, n + "층", W / 2, 68, 34, "#fff", INK); if (zt > 0) txt(c, SKY[z][2] + " 도착!", W / 2, 112, 26, "#ffd23f", INK); else if (!on) txt(c, "첫 칸을 밟으면 시작해요", W / 2, 110, 18, "#fff", INK);
          /* 단추. 처음 몇 칸은 눌러야 할 쪽이 반짝인다 */
          ["돌아서 오르기", "오르기"].forEach((s, i) => { const d = press[i] ? 4 : 0, hint = !over && n < 10 && turnNext() === !i, x = BX[i]; box(c, x, by + 6, bw, bh, INK); box(c, x, by + d, bw, bh, hint ? T * 5 % 2 < 1.2 ? "#ffd23f" : "#ffe59a" : i ? "#ff9ec1" : "#aee9f0", 4); txt(c, s, x + bw / 2, by + d + bh / 2 + (TOUCH ? 1 : -7), 20); if (!TOUCH) txt(c, i ? "→ 키" : "← 키", x + bw / 2, by + d + bh / 2 + 17, 13, "#5d4a62"); });
        },
        down(x) { go(x < W / 2 ? 0 : 1); },
        key(k) { if (k === "ArrowLeft" || k === "KeyA" || k === "KeyF") go(0); if (k === "ArrowRight" || k === "KeyD" || k === "KeyJ" || k === "ArrowUp" || k === "Space") go(1); }
      };
    }});
}
