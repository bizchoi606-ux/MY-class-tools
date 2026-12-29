"use strict";
/* ───── 던지기 실험실 ─────
   실험하고, 예상하고, 던져서 확인하는 탐구 놀이. 아홉 번 = 실험 세 가지 × (예상 두 번 + 알아낸 것 한 번)
   공기의 저항은 뺐다. 45°로 던지면 거리(m)가 세기 × 세기가 되게 정했다 */
{
  const far = (a, p) => p * p * Math.sin(2 * a * Math.PI / 180), HUE = ["#c2323a", "#2f6fc0", "#2b7a4b", "#7a4fb0", "#b5651d", "#128a86", "#a3246c"], X0 = 28, GY = 296, U = 3;
  const m = v => `${Math.round(v)} m`, dist = (g, v) => clamp(Math.round(100 - Math.max(0, Math.abs(g - v) - 2) * 3), 0, 100);
  /* 단계마다 실험 세 가지. fix 그대로 둘 조건, ask 예상할 값, q 알아낸 것 [물음, 답, 틀린 답 둘, 풀이] */
  const PLAN = [
    () => { const A5 = [15, 30, 45, 60, 75], ask = shuf([20, 25, 35, 40, 50, 55, 65, 70]); return [10, 9, 8].map((p, i) => ({key: "a", fix: p, opt: A5, ask: ask.slice(i * 2, i * 2 + 2), q: [["가장 멀리 간 각도는?", "45°", "30°", "75°", "눕히거나 세우면 덜 가고, 45°쯤에서 가장 멀리 가요"], ["30°와 같은 곳에 떨어진 각도는?", "60°", "45°", "75°", "더해서 90°가 되는 두 각도는 같은 곳에 떨어져요"], ["85°로 던지면 어디에 떨어질까요?", "아주 가까운 곳", "가장 먼 곳", "45°와 같은 곳", "거의 똑바로 위로 올라가서 가까이 떨어져요"]][i]})); },
    () => { const ask = shuf([3, 5, 7, 9]), P5 = [2, 4, 6, 8, 10]; return [45, 30, 45].map((a, i) => ({key: "p", fix: a, opt: P5, ask: i === 1 ? shuf([5, 7, 9]).slice(0, 2) : ask.slice(i, i + 2), q: [["세기가 4에서 8로 2배가 되면 거리는?", "4배가 돼요", "2배가 돼요", "그대로예요", "16 m에서 64 m로, 4배가 되었어요"], ["세기를 2씩 올리면 거리는?", "점점 더 많이 늘어요", "똑같이 늘어요", "점점 조금 늘어요", "세기가 클수록 거리가 훨씬 많이 늘어나요"], ["45°로 던진 거리를 셈하는 방법은?", "세기 × 세기", "세기 × 10", "세기 + 10", "세기 6이면 6 × 6 = 36 m예요"]][i]})); },
    () => { const G1 = shuf([[36, "45°에서 세기 6"], [49, "45°에서 세기 7"], [64, "45°에서 세기 8"], [81, "45°에서 세기 9"]]), G2 = shuf([[31, "30°에서 세기 6"], [55, "30°에서 세기 8"], [87, "30°에서 세기 10"]]); return ["a", "p", "a"].map((key, i) => ({key, base: [[30, 8], [45, 6], [60, 9]][i], other: [[60, 10], [30, 10], [45, 7]][i], blank: [[2, 1], [1, 1], [0, 2]][i], goal: (i === 1 ? G2 : G1)[i], hint: i === 1 ? "45°에는 꼭 맞는 세기가 없어요. 앞의 표를 떠올리며 각도를 바꿔 봐요." : "45°로 던지면 세기 × 세기만큼 날아가요. 세기를 얼마로 할까요?"})); }
  ];
  const nm = {a: "각도", p: "세기"}, un = (k, v) => k === "a" ? v + "°" : String(v), cond = (a, p) => `각도 ${a}°, 세기 ${p}`;

  game({id: "toss", kind: 12, name: "던지기 실험실", how: "조건을 하나만 바꾸며 던져 보고, 다음에는 어디에 떨어질지 예상해요. 깃발을 옮기고 던져서 확인해요. 모두 아홉 번이에요.", keys: "왼쪽·오른쪽 깃발 옮기기, 방향키로 고르기, 스페이스로 확인", levels: ["4학년 각도 바꾸기", "5학년 세기 바꾸기", "6학년 조건 맞추기"], fmt: v => v + "점", size: workSize,
    icon(c) { box(c, 0, 0, 96, 56, "#d9f3ff"); box(c, 0, 45, 96, 11, "#6fcf52"); box(c, 0, 45, 96, 2.5, INK); [[60, HUE[1]], [38, HUE[0]]].forEach(([r, k]) => { for (let i = 1; i < 9; i++) { const u = i / 9; disc(c, 14 + r * u, 44 - u * (1 - u) * (r === 60 ? 128 : 150), 2, k); } }); box(c, 73, 24, 3, 21, INK); c.fillStyle = "#ff5a4e"; c.beginPath(); c.moveTo(76, 24); c.lineTo(90, 29); c.lineTo(76, 34); c.fill(); spr(c, "cap", 13, 36, 24); },
    start(A) {
      const lv = A.lv, S = PLAN[lv](); let Q = null; S.forEach(s => { s.rec = []; });
      const val = (s, v) => s.key === "a" ? [v, s.fix] : [s.fix, v], flag = () => Q && Q.ph === "flag" && !Q.fly;
      const throwIt = (q, a, p, k, then) => { q.fly = {a, p, k, t: 0, then}; sfx.swish(); };
      const spots = q => q.ph === "pick" ? many(3, i => [30, 330 + i * 33, 300, 30]) : q.ph === "card" ? many(3, i => [18, 212 + i * 70, 324, 60]) : [];
      return work(A, {rounds: 9, bg: "#e4f5d6",
        title: q => q.ph === "test" ? `세 번 골라 던져 봐요 (${Math.min(3, q.s.rec.length + 1)}번째)` : q.ph === "pick" ? q.s.q[0] : q.ph === "card" ? `${nm[q.s.key]}의 영향만 알아보려면?` : q.ph === "aim" ? `${q.s.goal[0]} m 깃발을 맞혀요` : lv < 2 ? `${nm[q.s.key]} ${un(q.s.key, q.v)}, 어디에 떨어질까요?` : "빈칸의 거리를 예상해요",
        make(n) {
          const s = S[Math.min(2, n / 3 | 0)], k = n % 3, q = {k: "r" + n, s, i: k};
          if (lv < 2) { if (k < 2) { q.v = s.ask[k]; const [a, p] = val(s, q.v); q.g = far(a, p); q.m = `${cond(a, p)} → ${m(q.g)}`; q.at = [a, p]; q.ph = k ? "flag" : "test"; } else { q.ph = "pick"; q.o = shuf(s.q.slice(1, 4)); q.m = `${s.q[0]} ${s.q[1]}`; } }
          else if (k === 0) { const [a, p] = s.base, [b, r] = s.other; q.ph = "card"; q.o = shuf([[b, p], [a, r], [b, r]]); q.ok = q.o.findIndex(([x, y]) => s.key === "a" ? x !== a && y === p : x === a && y !== p); q.m = `${nm[s.key]}의 영향을 알아볼 때는 ${s.key === "a" ? "세기" : "각도"}를 같게 하기`; }
          else if (k === 1) { q.ph = "flag"; const [i, j] = s.blank; q.at = [[30, 45, 60][i], [6, 8, 10][j]]; q.g = far(...q.at); q.m = `${cond(...q.at)} → ${m(q.g)}`; }
          else { q.ph = "aim"; q.at = [45, 5]; q.m = `${s.goal[0]} m: ${s.goal[1]}`; q.g = s.goal[0]; }
          q.init = z => { Q = z; z.f = 50; z.fly = null; if (z.ph === "pick") for (const v of s.opt) if (!s.rec.some(r => r.v === v)) s.rec.push({v, d: far(...val(s, v)), c: 6}); }; return q;
        },
        spots, tap(i, q, W) { q.c = i; if (q.ph === "pick") W.shot(q.o[i] === q.s.q[1] ? 100 : 0, q.s.q[4]); else W.shot(i === q.ok ? 100 : 0, `${q.s.key === "a" ? "세기" : "각도"}는 같게, ${nm[q.s.key]}만 다르게 해야 까닭을 알 수 있어요`); }, num: 2,
        btns(q, W) {
          if (q.ph === "test") return q.s.opt.map(v => { const r = q.s.rec.find(r => r.v === v); return [un(q.s.key, v), () => { if (q.fly || r) { if (r && !q.fly) sfx.bad(); return; } throwIt(q, ...val(q.s, v), q.s.rec.length, () => { q.s.rec.push({v, d: far(...val(q.s, v)), c: q.s.rec.length}); sfx.good(); if (q.s.rec.length > 2) q.ph = "flag"; }); }, r ? "#c9c3b0" : "#ffd23f"]; });
          if (q.ph === "flag") return [["여기에 떨어져요! 던지기", () => { if (!q.fly) throwIt(q, ...q.at, 3, () => { if (lv < 2) q.s.rec.push({v: q.v, d: q.g, c: 3 + q.i}); W.shot(dist(q.g, q.f), `${lv < 2 ? `${nm[q.s.key]} ${un(q.s.key, q.v)}` : cond(...q.at)}: ${m(q.g)}, 내 예상 ${m(q.f)}`); }); }, q.fly ? "#c9c3b0" : 0]];
          if (q.ph === "aim") { const ch = (i, d, a, b) => () => { if (q.fly) return; q.at[i] = clamp(q.at[i] + d, a, b); sfx.tap(); }; return [["각도 −", ch(0, -5, 5, 85), "#8fd0ff"], ["각도 +", ch(0, 5, 5, 85), "#8fd0ff"], ["세기 −", ch(1, -1, 1, 10), "#ffb3a8"], ["세기 +", ch(1, 1, 1, 10), "#ffb3a8"], ["던지기", () => { if (!q.fly) throwIt(q, ...q.at, 0, () => { const d = far(...q.at); W.shot(dist(d, q.g), `${m(d)}에 떨어졌어요. ${q.s.goal[1]}이면 ${q.g} m예요`); }); }]]; }
          return [];
        },
        get down() { return flag() ? (x, y, q) => { q.f = clamp((x - X0) / U, 0, 104); } : Q && (Q.ph === "test" || Q.fly) ? () => {} : undefined; }, move(x, y, q) { if (flag()) q.f = clamp((x - X0) / U, 0, 104); },
        get slide() { return flag() ? (q, d, dt) => { q.f = clamp(q.f + d * dt * 26, 0, 104); } : undefined; },
        update(dt, q) { if (q.fly && (q.fly.t += dt / (.55 + q.fly.p * .05)) >= 1) { const f = q.fly; q.fly = null; q.done = f; sfx.drop(); f.then(); } },
        draw(c, q, st, t, T) {
          const s = q.s, arc = (a, p, u, r, col) => { const R = far(a, p) * u, n = Math.max(3, Math.round(R / 3.2)); for (let i = 1; i <= n; i++) { const x = R * i / n, y = x * Math.tan(a * Math.PI / 180) - x * x / (2 * p * p * Math.cos(a * Math.PI / 180) ** 2); disc(c, X0 + x * U, GY - y * U, r, col); } };
          if (q.ph === "card") {
            box(c, 18, 90, 324, 96, "#ffe884", 4); txt(c, "기준 실험", 180, 112, 18, "#a3202c"); const pic = (y, [a, p], k) => { txt(c, `각도 ${a}°`, 130, y, 22); txt(c, `세기 ${p}`, 254, y, 22); c.save(); c.translate(36, y + 10); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(26, 0); c.lineTo(0, 0); c.lineTo(Math.cos(a * Math.PI / 180) * 26, -Math.sin(a * Math.PI / 180) * 26); c.stroke(); c.restore(); }; pic(152, s.base); txt(c, "무엇과 비교할까요?", 180, 200, 15);
            spots(q).forEach((r, i) => { box(c, ...r, st !== "ask" && i === q.ok ? "#ffd23f" : st === "no" && i === q.c ? "#ff8a80" : PAPER, 4); pic(r[1] + 31, q.o[i]); }); return;
          }
          box(c, 12, 84, 336, 240, "#d9f3ff", 3); cloud(c, 290, 90, .8); box(c, 14, GY, 332, 26, "#8fd45a"); box(c, 14, GY, 332, 3, INK); for (let d = 0; d <= 100; d += 10) { box(c, X0 + d * U - 1, GY, 2, d % 20 ? 5 : 9, INK); if (d % 20 === 0) txt(c, d + (d === 100 ? "m" : ""), X0 + d * U - (d === 100 ? 4 : 0), GY + 17, 12); }
          const L = lv < 2 ? s.rec : [], ask = q.at && st === "ask" ? q.at : 0; txt(c, lv < 2 ? s.key === "a" ? `세기는 ${josa(String(s.fix), "으로", "로")} 똑같이` : `각도는 ${s.fix}°로 똑같이` : q.ph === "aim" ? cond(...q.at) : `${cond(...q.at)}일 때`, 180, 102, 16, "#1c4fa0");
          for (const r of L) { arc(...val(s, r.v), 1, 1.5, HUE[r.c]); disc(c, X0 + r.d * U, GY, 5, HUE[r.c], 2); }
          { const a = q.fly ? q.fly.a : q.at ? q.at[0] : s.key === "p" ? s.fix : 45; c.save(); c.translate(X0, GY - 4); c.rotate(-a * Math.PI / 180); box(c, 0, -5, 26, 10, "#7b88a3", 2.5); c.restore(); } spr(c, "cap", X0 - 2, GY - 12, 26);
          if (q.fly) { const f = q.fly, u = Math.min(1, f.t), x = far(f.a, f.p) * u, y = x * Math.tan(f.a * Math.PI / 180) - x * x / (2 * f.p * f.p * Math.cos(f.a * Math.PI / 180) ** 2); arc(f.a, f.p, u, 2, INK); disc(c, X0 + x * U, GY - y * U, 7, "#ff9a3c", 2.5); } else if (q.done && q.ph !== "test" && st !== "ask") { arc(q.done.a, q.done.p, 1, 2.4, INK); disc(c, X0 + far(q.done.a, q.done.p) * U, GY - 4, 7, "#ff9a3c", 2.5); }
          const pole = (d, col, s2) => { const x = X0 + d * U, k = d > 85 ? -1 : 1; box(c, x - 1.5, GY - 58, 3, 58, INK); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, GY - 58); c.lineTo(x + 44 * k, GY - 58); c.lineTo(x + 44 * k, GY - 36); c.lineTo(x, GY - 36); c.closePath(); c.fill(); c.stroke(); txt(c, s2, x + 22 * k, GY - 46, 13); };
          if (q.ph === "flag") pole(q.f, "#ffd23f", m(q.f)); if (q.ph === "aim") pole(q.g, "#ff8a80", m(q.g));
          if (q.ph === "pick") { spots(q).forEach((r, i) => { const ok = q.o[i] === s.q[1]; box(c, ...r, st !== "ask" && ok ? "#ffd23f" : st === "no" && i === q.c ? "#ff8a80" : PAPER, 3); txt(c, q.o[i], 180, r[1] + 16, 18); }); const V = [...s.rec].sort((a, b) => a.v - b.v), w = 312 / V.length; V.forEach((r, i) => { box(c, 24 + i * w, 114, w - 3, 34, PAPER, 2); txt(c, un(s.key, r.v), 24 + i * w + w / 2 - 1.5, 123, 12, HUE[r.c]); txt(c, m(r.d).replace(" ", ""), 24 + i * w + w / 2 - 1.5, 139, 12); }); return; }
          /* 결과 표 */
          if (lv < 2) { const V = [...new Set([...s.opt, ...s.rec.map(r => r.v), ...(q.ph === "flag" ? [q.v] : [])])].sort((a, b) => a - b), w = 290 / V.length; box(c, 12, 334, 336, 92, PAPER, 3); txt(c, nm[s.key], 34, 357, 15); txt(c, "거리", 34, 402, 15); box(c, 14, 379, 332, 2, INK); V.forEach((v, i) => { const x = 56 + i * w, r = s.rec.find(r => r.v === v), now = q.ph === "flag" && v === q.v; if (now) box(c, x, 336, w, 88, "#ffe884"); box(c, x, 336, 2, 88, INK); txt(c, un(s.key, v), x + w / 2 + 1, 357, V.length > 6 ? 14 : 17, r ? HUE[r.c] : INK); txt(c, r ? String(Math.round(r.d)) : now ? "?" : "", x + w / 2 + 1, 402, V.length > 6 ? 15 : 18); }); }
          else if (q.ph === "flag") { const w = 84; box(c, 12, 329, 336, 98, PAPER, 3); txt(c, "거리(m)", 52, 342, 13); [6, 8, 10].forEach((p, j) => { const x = 92 + j * w; box(c, x, 331, 2, 94, INK); txt(c, `세기 ${p}`, x + w / 2, 342, 14, "#c2323a"); }); [30, 45, 60].forEach((a, i) => { const y = 353 + i * 24; box(c, 14, y, 332, 2, INK); txt(c, `각도 ${a}°`, 52, y + 13, 14, "#1c4fa0"); [6, 8, 10].forEach((p, j) => { const x = 92 + j * w, b = i === s.blank[0] && j === s.blank[1]; if (b) box(c, x + 2, y + 2, w - 3, 22, "#ffe884"); txt(c, b && st === "ask" ? "?" : String(Math.round(far(a, p))), x + w / 2, y + 13, 16); }); }); }
          else if (q.ph === "aim" && st === "ask") { box(c, 12, 334, 336, 92, PAPER, 3); wrap(c, s.hint, 180, 380, 300, 16); }
        }
      });
    }});
}
