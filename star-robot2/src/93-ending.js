/* ============ 졸업 엔딩 ============
   영상 파일 없이 게임이 직접 그려요. 시간표가 돌아오고 → 선생님의 도장 → 해 뜨는 쪽으로 달려가고 → 학사모
   화면 너비(VW)가 폰마다 달라서 자리는 모두 가운데(cx)와 간격으로 정해요 */
const GRAD = [0, 540, 1140, 2460]; // 장면이 시작하는 때 (1초에 60칸)
const gAt = () => { let i = 3; while (st < GRAD[i]) i--; return i; };
const up01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), upE = (t, a, b) => ease(up01(t, a, b)), inOut = (t, a, b, f) => Math.min(up01(t, a, a + (f || 30)), 1 - up01(t, b - (f || 30), b));
const gradCrew = () => [...CREW.filter(h => h !== HERO), HERO]; // 고른 친구가 맨 앞에 서요
function updateEnding(t) {
  const i = gAt(), q = st - GRAD[i];
  if (i === 0 && q > 90 && q <= 390 && q % 12 === 0) sfx.menu(); if (i === 0 && q === 410) sfx.win();
  if (i === 1 && q === 312) { sfx.stomp(); shake = 10; } if (i === 1 && q === 330) sfx.rank(); if (i === 2 && q === 6) sfx.dash();
  if (i === 3 && q === 34) { sfx.rank(); shake = 6; } if (i === 3 && q >= 70 && q <= 130 && q % 10 === 0) sfx.bit();
  if (i === 3) { if (q > 150 && (ok() || t)) { state = "title"; st = 0; menuIdx = 0; Music.play("title"); } }
  else if (edge("start")) { st = GRAD[3] - 1; sfx.menu(); } else if (q > 60 && (edge("jump") || edge("shoot") || t)) { st = GRAD[i + 1] - 1; sfx.menu(); }
}
function gradSky(L) { const g = ctx.createLinearGradient(0, 0, 0, 204); L.forEach(([p, c]) => g.addColorStop(p, c)); ctx.fillStyle = g; ctx.fillRect(-2, -2, VW + 4, SH + 4); }
function gradPetals(q, n) { const R = mulberry(77), W = VW + 50; for (let i = 0; i < n; i++) { const s = 0.7 + R() * 0.9, x = ((R() * W - q * (0.17 + R() * 0.27)) % W + W) % W - 25, y = (R() * 260 + q * (0.15 + R() * 0.2)) % 260 - 20, v = q / 60; at(x, y, v * (1 + R()) + i, () => { disc(0, 0, 2.6 * s, 1.5 * s * (0.4 + 0.6 * Math.abs(Math.sin(v * 2 + i)))); ctx.fillStyle = i % 3 ? "#ffd0e0" : "#fff0f6"; ctx.fill(); }); } }
function gradClouds(q, n, col, v) { const R = mulberry(21), W = VW + 160; ctx.fillStyle = col; for (let i = 0; i < n; i++) { const x = ((R() * W - q * (v + R() * v)) % W + W) % W - 80, y = 14 + R() * 92; ctx.beginPath(); for (let j = 0; j < 5; j++) { const X = x + j * 12, r = 13 + (j % 3) * 4, Y = y + (j % 2) * 3 - (j === 2 ? 4 : 0); ctx.moveTo(X + r, Y); ctx.ellipse(X, Y, r, 6 + (j === 2 ? 3 : 0), 0, 0, TAU); } ctx.fill(); } }
const gradShade = (x, y, r) => { ctx.fillStyle = "rgba(20,10,40,0.32)"; disc(x, y, r, r * 0.2); ctx.fill(); };
const say2 = (a, b, y, k, k2, big) => { T(a, VW / 2, y, { size: 14, align: "center", alpha: k, ink: "#23408a", max: VW - 16 }); T(b, VW / 2, y + 19, { size: big ? 27 : 17, align: "center", alpha: Math.min(k, k2), color: big ? "#fff0a0" : "#ffffff", ink: big ? "#a8304a" : "#23408a", max: VW - 16 }); };
const gradFade = (k, c) => { if (k > 0) { ctx.fillStyle = `rgba(${c},${k})`; ctx.fillRect(-2, -2, VW + 4, SH + 4); } };
/* 1. 뜯겨 날아갔던 시간표가 제자리로 */
function gradBoard(q, cx) {
  gradSky([[0, "#14204c"], [1, "#4a5aa8"]]); gradClouds(q, 7, "rgba(255,255,255,0.08)", 0.1); const X0 = cx - 94, done = up01(q, 405, 425); if (done > 0) glow(cx, 92, 150, "#ffe9a8", 0.55 * done);
  rrect(X0, 10, 188, 160, 5); ctx.fillStyle = "#5a3a24"; ctx.fill(); rrect(X0 + 5, 15, 178, 150, 3); ctx.fillStyle = "#1f5a48"; ctx.fill(); T("시 간 표", cx, 20, { size: 14, align: "center", alpha: up01(q, 0, 20) });
  const fly = []; for (let i = 0; i < 25; i++) { const c = i % 5, r = i / 5 | 0, x = X0 + 14 + c * 33, y = 42 + r * 23; ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 0.8; ctx.strokeRect(x, y, 29, 19); fly.push([i, c, r, x + 14.5, y + 9.5]); }
  for (const [i, c, r, x, y] of fly) { const d = 1 - up01(q, 40 + i * 12, 100 + i * 12), e = d * d, b = BOSSES[(i * 3 + r) % 10]; if (d >= 1) continue; const pop = 1 + Math.max(0, 1 - Math.abs(q - 104 - i * 12) / 8) * 0.2, jump = Math.max(0, Math.sin((q - 412 - c * 5) / 14)) * (q > 412 + c * 5 && q < 456 + c * 5 ? 4 : 0); at(x + e * ((c - 2) * 70 + 30) + Math.sin(d * 9 + i) * 12 * d, y - e * 200 - jump, d * (i % 2 ? 4 : -4), () => { rrect(-14, -9, 28, 18, 2); ctx.fillStyle = lite(b.col, 0.5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); word(b.sub, 0, 0.5, 11, "#1a1238", "rgba(255,255,255,0.5)"); }, pop); }
  T("사라진 시간표가 제자리로 돌아왔어요!", cx, 182, { size: 14, align: "center", max: VW - 16, alpha: inOut(q, 30, 400), color: "#fff3bd" }); T("이제 쉬는 시간도, 급식 시간도 돌아왔어요!", cx, 182, { size: 14, align: "center", max: VW - 16, alpha: inOut(q, 405, 535, 20), color: "#fff3bd" });
}
/* 2. 노을 진 옥상, 선생님의 마지막 도장 */
function gradDusk(q, cx) {
  gradSky([[0, "#3a3a8a"], [0.45, "#c86a9a"], [0.8, "#ffb070"], [1, "#ffe0a0"]]); glow(cx, 166, 140, "#fff0b0", 0.8); disc(cx, 166, 24); ctx.fillStyle = "#fff8d8"; ctx.fill(); gradClouds(q, 8, "rgba(255,220,220,0.22)", 0.05);
  ctx.fillStyle = "#8a6a9a"; for (let x = -4; x < VW + 10; x += 14) ctx.fillRect(x, 160, 2.4, 24); ctx.fillStyle = "#a07aa8"; ctx.fillRect(-2, 157, VW + 4, 4); const g = ctx.createLinearGradient(0, 182, 0, SH); g.addColorStop(0, "#7a5a8a"); g.addColorStop(1, "#3a2a5a"); ctx.fillStyle = g; ctx.fillRect(-2, 182, VW + 4, SH); ctx.fillStyle = "rgba(255,220,170,0.4)"; ctx.fillRect(-2, 182, VW + 4, 1.4);
  const W = Math.min(VW, 330), x0 = cx - W / 2, tx = x0 + W - 34, gap = (W - 92) / 6.4;
  gradCrew().forEach((h, n) => { const x = x0 + 16 + n * gap, y = 200 + (n % 2) * 5; gradShade(x, y, 13); heroArt(x, y + Math.sin(frame * 0.04 + n) * 0.5, 56, h.id); });
  gradShade(tx, 203, 24); drawBossArt("emperor", tx, 203 + Math.sin(frame * 0.03) * 0.6, -1, 1.35, { t: frame }); gradPetals(q, 30);
  const a = inOut(q, 40, 270, 18); if (a > 0) { ctx.save(); ctx.globalAlpha = a; const w = Math.min(VW - 16, 268); rrect(cx - w / 2, 34, w, 38, 8); ctx.fillStyle = "rgba(14,8,44,0.92)"; ctx.fill(); ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 1.5; ctx.stroke(); rrect(cx - w / 2 + 12, 26, 48, 15, 4); ctx.fillStyle = "#a8203a"; ctx.fill(); ctx.stroke(); ctx.restore(); T(FNAME, cx - w / 2 + 36, 28.5, { size: 10, align: "center", alpha: a, max: 44 }); T("6년 동안 수고 많았다, 얘들아.", cx, 48, { size: 15, align: "center", alpha: a, max: w - 20 }); }
  const k = up01(q, 296, 312), b = Math.min(k, 1 - up01(q, 560, 590)); if (b > 0) { at(cx, 54, -0.1, () => { ctx.globalAlpha = b; ctx.fillStyle = "rgba(255,244,232,0.85)"; rrect(-66, -25, 132, 50, 8); ctx.fill(); ctx.strokeStyle = "#e02a3a"; ctx.lineWidth = 3.4; ctx.stroke(); rrect(-61, -20, 122, 40, 5); ctx.lineWidth = 1; ctx.stroke(); word("참 잘했어요", 0, 1, 22, "#e02a3a", "#fff4e8"); }, 2.4 - 1.4 * k); T("선생님의 마지막 시험, 전원 합격!", cx, 88, { size: 15, align: "center", color: "#ffe9a8", alpha: Math.min(up01(q, 330, 350), b), max: VW - 16 }); }
  gradFade(1 - q / 40, "255,255,255"); gradFade(up01(q, 565, 600), "255,246,225");
}
/* 3. 해 뜨는 쪽으로. 열 과목 대빵들이 길가에서 배웅해요 */
function gradLand(q, run) {
  const day = run ? upE(q, 0, 560) : 1, k = Math.round(day * 40) / 40, mx = (a, b) => mix(a, b, k), sx = VW * 0.76, sy = lerp(176, 60, day), far = q + (run ? 0 : 1320);
  gradSky([[0, mx("#3a4a9a", "#3f9af0")], [0.55, mx("#e08aa0", "#a8dcff")], [1, mx("#ffc890", "#fff6d8")]]); glow(sx, sy, 150, "#fff3c0", 0.9); disc(sx, sy, 18); ctx.fillStyle = "#fffbe6"; ctx.fill(); gradClouds(far, 9, "rgba(255,255,255,0.55)", 0.09);
  for (const [y, a, h, c, v] of [[168, 0.012, 34, "#8ac8a8", 0.13], [182, 0.02, 24, "#5fb07a", 0.3]]) { ctx.beginPath(); ctx.moveTo(-2, 226); for (let x = -2; x <= VW + 6; x += 6) ctx.lineTo(x, y - h * (0.5 + 0.5 * Math.sin((x + (run ? far : 1320) * v) * a + y))); ctx.lineTo(VW + 6, 226); ctx.fillStyle = mx(mix(c, "#7a4a7a", 0.5), c); ctx.fill(); }
  ctx.fillStyle = mx("#4a6a4a", "#4aa050"); ctx.fillRect(-2, 186, VW + 4, 40); ctx.fillStyle = mx("#7a9a5a", "#8ae06a"); ctx.fillRect(-2, 186, VW + 4, 2.2);
  const go = run ? q * 1.6 : 2112, W = VW + 40; ctx.fillStyle = "rgba(20,70,30,0.35)"; for (let i = 0; i < 30; i++) ctx.fillRect(((i * 47 - go) % W + W) % W - 20, 193 + (i * 13) % 28, 9 + i % 7, 1.2); for (let i = 0; i < 9; i++) { const x = ((i * 83 - go) % 760 + 760) % 760 - 20; if (x < VW + 10) { disc(x, 189, 2); ctx.fillStyle = ["#ffd34d", "#ff9ac0", "#ffffff"][i % 3]; ctx.fill(); } }
}
function gradRun(q, cx) {
  gradLand(q, true); BOSSES.forEach((b, i) => { const x = VW + 40 + i * 92 - (q - 40) * 0.88; if (x < -45 || x > VW + 45) return; const y = 183 - 24 * (0.5 + 0.5 * Math.sin((x + q * 0.3) * 0.02 + 182)) - 8 - Math.abs(Math.sin(q * 0.1 + i)) * 5; drawBossArt(b.art, x, y, 1, 0.72, { t: frame + i * 9 }); word(b.sub, x, y - 52, 10, "#ffffff", dark(b.col, 0.6)); });
  const gap = Math.min(44, (VW - 44) / 6.4), sc = Math.min(1.95, 1.25 + gap / 60); gradCrew().forEach((h, n) => { const x = lerp(-60, cx + (n - 3) * gap - 4, upE(q, 12 + n * 10, 110 + n * 10)) + Math.sin(q * 0.012 + n) * 3; show("gr" + n, x, 207 + (n % 2) * 6, sc, { hero: h.id, wear: NOGEAR, pose: "run", vy: 0 }, 3, 0); });
  gradPetals(q, 28); for (const [a, b, s, s2, big] of [[150, 490, "이제 일곱 영웅은", "더 넓은 하늘로 달려갑니다"], [530, 860, "길을 잃어도 괜찮아", "너희에겐 함께한 6년이 있으니까"], [900, 1300, "함께 성장했습니다", "사랑합니다", 1]]) { const k = inOut(q, a, b, 36); if (k > 0) say2(s, s2, 25, k, up01(q, a + 50, a + 86), big); }
  gradFade(1 - q / 40, "255,246,225"); gradFade(up01(q, 1296, 1320), "255,255,255");
}
/* 4. 학사모를 쓰고, 졸업을 축하합니다 */
function gradHat(id, x, yb, h) { const im = ART["p_" + id], c = ART.f_cap; if (!im || !c) return; const cw = h * 0.4; ctx.save(); ctx.translate(x + (CREW_BY[id].hx - 0.5) * im.width / im.height * h, yb - h * ({ kai: 0.905, yuri: 0.93, jin: 0.9 }[id] || 0.93)); ctx.rotate(-0.07); ctx.drawImage(c, -cw / 2, -cw * 0.42, cw, cw * c.height / c.width); ctx.restore(); }
function gradEnd(q, cx) {
  gradLand(q, false); rays(cx, 84, "#ffffff", 1.6); const L = gradCrew(), me = L.pop(); L.splice(3, 0, me); const gap = Math.min(50, (VW - 34) / 6.1), H = Math.min(82, gap * 1.75);
  [0, 6, 1, 5, 2, 4, 3].forEach(n => { const h = L[n], big = n === 3 ? 1.14 : 1, hop = REDUCED ? 0 : Math.max(0, Math.sin(q * 0.07 - n * 0.55)) * 6 * up01(q, 100, 150), x = cx + (n - 3) * gap, y = 204 + (n === 3 ? 5 : n % 2 * 2) + (1 - upE(q, 6 + n * 5, 36 + n * 5)) * 120; gradShade(x, 205 + (n === 3 ? 5 : 0), gap * 0.34); heroArt(x, y - hop, H * big, h.id); const k = up01(q, 60 + n * 6, 90 + n * 6); if (k > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, k * 3); gradHat(h.id, x, y - hop * 1.4 - (1 - ease(k)) * 70, H * big); ctx.restore(); } });
  const R = mulberry(5); for (let i = 0; i < 70; i++) { const x = R() * VW, v = 0.4 + R() * 0.43, y = (q * v - R() * 200) % 300; if (y < -10) continue; at(x + Math.sin(q / 30 + i) * 6, y, q / 20 + i, () => { ctx.fillStyle = ["#ff5a7a", "#ffd34d", "#5fd8ff", "#8aff9a", "#c08aff"][i % 5]; ctx.fillRect(-2, -1, 4, 2 * Math.abs(Math.sin(q / 12 + i)) + 0.4); }); }
  const s = 1 + (1 - upE(q, 28, 56)) * 1.1, z = Math.min(36, VW * 0.115); T("졸업을 축하합니다", cx, 48 - z * s / 2, { size: z * s, align: "center", color: "#fff3a8", ink: "#c0304a", alpha: up01(q, 28, 46), lw: 0.18, max: VW * s - 12 }); T("식세븐즈, 새로운 스테이지로 출발!", cx, 75, { size: 13, align: "center", ink: "#23408a", alpha: up01(q, 110, 145), max: VW - 16 });
  if (q > 240) T("눌러서 처음으로", cx, 213, { size: 9, align: "center", alpha: 0.6 + 0.4 * Math.sin(q * 0.07) }); gradFade(1 - q / 30, "255,255,255");
}
drawEnding = function () {
  const o = TF, i = gAt(), q = st - GRAD[i]; ctx.save(); ctx.setTransform(SC, 0, 0, SC, 0, 0); TF = { x: 0, y: 0, k: 1 }; if (shake > 0 && !REDUCED && !save.calm) ctx.translate(0, Math.sin(frame * 2.1) * Math.min(shake, 5) * 0.4);
  [gradBoard, gradDusk, gradRun, gradEnd][i](q, VW / 2); if (i < 3) T("눌러서 다음", VW - 6, 4, { size: 8, align: "right", color: "#ffffff", alpha: 0.75 }); ctx.restore(); TF = o;
};
BOXED.ending = 0; TAPUI.ending = 1; // 폰 조작 버튼은 숨기고, 넓은 화면에서도 꽉 차게
