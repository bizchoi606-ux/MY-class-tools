/* ============ 물음표 상자: 문제를 맞히면 선물이 나와요 ============ */
SEG.qBox = floor(11, { 8: "......?....", 11: ".s........." }); SEG.qBox2 = floor(11, { 8: "......?....", 11: "..........." });
SIGNS.qBox = "물음표 상자! 문제를 맞히면 선물이 나와요";
/* 섬마다 문제 자리가 열 곳 넘게: 상자 여섯(qBox~qBox6), 퀴즈 문 둘(qGate, qGate2), 숨은 책, 하트, 캡슐 */
Object.assign(SEG, {
  qBox3: floor(12, { 6: "......?.....", 8: "....====....", 10: ".*=.........", 11: "..........*." }), qBox4: floor(12, { 7: ".*........*.", 9: ".....?......" }),
  qBox5: floor(12, { 5: "......?.....", 7: ".....===....", 9: "..==........" }), qBox6: floor(11, { 8: ".....?.....", 11: "..*.....*.." }),
  qGate: floor(12, { 11: ".s.....%...." }), qGate2: floor(12, { 11: ".......%...." }),
});
SIGNS.qGate = "퀴즈 문! 문제를 맞히면 열려요";
for (const b of BOSSES) if (b.segs && b.segs.includes("corridor")) {
  const L = b.segs; L.splice(3, 0, "qBox"); L.splice(L.indexOf("corridor"), 0, "qBox2"); const v = L.indexOf("vaultD"), c = L.indexOf("check"); // 등장 순서대로 고르게 퍼뜨려요
  L.splice(v + 2, 0, "qGate"); L.splice(v, 0, "qBox4"); L.splice(c + 2, 0, "qBox3"); const q = L.indexOf("qBox2"); L.splice(q + 2, 0, "qGate2"); L.splice(q - 1, 0, "qBox5"); L.splice(L.indexOf("flat2"), 0, "qBox6");
}
/* 시계탑 전 과목 복습: 과목마다 몇 문제 풀었고 몇 번 틀렸는지 적어 두고, 화면 아래 시간표 열 칸에 도장을 찍어요 */
const subOf = k => k.sub ? BOSSES.find(b => b.id === k.sub) : curDef;
function revMark(id, ok) { if (!curDef.final) return; const R = run.rev = run.rev || {}, r = R[id] = R[id] || { n: 0, no: 0 }; r.n++; if (!ok) r.no++; r.t = frame; }
const revAgain = () => PERIOD.filter(q => ((run.rev || {})[q[0]] || {}).no).map(q => BOSSES.find(b => b.id === q[0]));
function revStrip(X, y, w) { // 칠해진 칸은 복습한 과목, 주황 테두리는 틀린 적이 있는 과목
  PERIOD.forEach(([id], i) => { const b = BOSSES.find(q => q.id === id), r = (run.rev || {})[id], x = X + (i - 5) * w, k = r ? clamp((frame - r.t) / 14, 0, 1) : 1, s = 1 + (1 - k) * 0.7; ctx.save(); ctx.translate(x + w / 2, y + 7); ctx.scale(s, s); rrect(-w / 2 + 0.8, -7, w - 1.6, 14, 3); ctx.fillStyle = r ? dark(b.col, 0.25) : "rgba(16,10,44,0.82)"; ctx.fill(); ctx.strokeStyle = !r ? "rgba(150,136,210,0.55)" : r.no ? "#ff9a3a" : "#fff3bd"; ctx.lineWidth = r ? 1.4 : 0.8; ctx.stroke(); word(b.sub[0], 0, 0.6, 9.5, r ? "#ffffff" : "#8a80b8", "rgba(14,8,40,0.9)"); ctx.restore(); });
}
function drawRev() { if (curDef.final && !boss) inUI(0.5, 1, () => revStrip(SW / 2, SH - 18, 17)); }
/* 퀴즈 문: 왼쪽에서 오면 막혀요. 문제를 맞히면 활짝 열리고, 한 번 열면 다시 시작해도 열려 있어요 */
function gateAt(s, x) { const id = "%" + s.tx; pickups.push({ x: x - 7, y: 0, w: 30, h: 192, vx: 0, vy: 0, kind: "qgate", life: -1, fix: true, id, sub: REVAT[s.seg], ...(taken.has(id) ? { ok: 1, openT: -999, delay: 1e9 } : {}) }); }
function openGate(k) {
  k.openT = frame; k.delay = 1e9; taken.add(k.id); const x = k.x + 15, n = 5 + Math.min(run.streak || 1, 5); for (let i = 0; i < n; i++) pickups.push({ x: x - 4, y: 150, w: 8, h: 8, vx: 0, vy: 0, kind: "bit", amt: 1, life: -1, fix: true, mag: true, mv: 0.2, delay: 10 + i * 3 });
  const p = player; p.hp = Math.min(maxHp(), p.hp + 4); say(!k.sub ? "정답! 문이 열렸어요" : PERIOD.every(q => (run.rev || {})[q[0]]) ? "전 과목 복습 완료!" : `${subOf(k).sub} 복습 끝!`, "#8affa0"); sfx.win(); flash = 0.2; shockRing(x, 150, "#ffd34d", 70); burst(x, 150, "#ffe27a", 26, 3.4, { chunk: true }); burst(x, 110, "#ffffff", 14, 2.6);
}
function quizStep() { const p = player; for (const k of pickups) if (k.kind === "qgate" && !k.ok) { const X = k.x + 9; if (p.x + p.w > X && p.x < X + 12) { p.x = X - p.w; if (p.vx > 0) p.vx = 0; p.dash = 0; if (k.delay > 0 && frame % 20 === 0) burst(X, p.y + 10, "#ffd34d", 4, 1.6); } } }
function drawGate(k, x) {
  const c = subOf(k).col || "#ffd34d", t = k.openT !== undefined ? frame - k.openT : -1, q = t < 0 ? 0 : ease(clamp(t / 34, 0, 1)), top = 82, bot = 192, L = 1 - q; if (L > 0.02) { const g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, rgba(c, 0.10)); g.addColorStop(1, rgba(lite(c, 0.4), 0.42)); ctx.save(); ctx.globalAlpha *= L; ctx.fillStyle = g; ctx.fillRect(x - 7, 0, 14, top - 16); ctx.restore(); }
  for (const s of [-1, 1]) { const X = x + s * 13; rrect(X - 4.5, top - 6, 9, bot - top + 6, 2.5); ctx.fillStyle = cel(["#fff0b8", "#e0a030", "#7a3f14"], X - 4.5, 0, X + 4.5, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); for (let i = 0; i < 5; i++) { disc(X, top + 8 + i * 23, 1.8); ctx.fillStyle = i % 2 ? c : "#fffbe0"; ctx.fill(); } }
  rrect(x - 22, top - 17, 44, 14, 5); ctx.fillStyle = cel(["#ffe9a0", "#e8a030", "#8a4a18"], 0, top - 17, 0, top - 3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); T(L > 0.5 ? (k.sub ? subOf(k).sub + " 문" : "퀴즈 문") : "열림!", x, top - 15.4, { size: 9, align: "center", color: "#ffffff", ink: "#5a2a0c" });
  if (L > 0.02) { const y0 = top - 2, h = (bot - y0) * L; ctx.save(); ctx.beginPath(); ctx.rect(x - 9, y0, 18, h); ctx.clip(); const g = ctx.createLinearGradient(x - 9, 0, x + 9, 0); g.addColorStop(0, rgba(c, 0.92)); g.addColorStop(0.5, rgba(lite(c, 0.7), 0.9)); g.addColorStop(1, rgba(c, 0.92)); ctx.fillStyle = g; ctx.fillRect(x - 9, y0, 18, h); for (let i = 0; i < 9; i++) { const yy = y0 + (i * 17 + frame * 0.7) % 150; ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(x - 9, yy, 18, 1.4); } ctx.restore(); glow(x, y0 + h / 2, 46, c, 0.5 * L); }
  if (t < 34) { const y = 136 - q * 50, r = 15 + Math.sin(frame * 0.1) * 0.8; ctx.save(); ctx.globalAlpha *= 1 - q; glow(x, y, 34, "#ffd34d", 0.8); disc(x, y, r); ctx.fillStyle = cel(["#fff6c8", "#ffc23a", "#c86a14"], 0, y - r, 0, y + r); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); disc(x, y, r * 0.74); ctx.fillStyle = dark(c, 0.4); ctx.fill(); word("?", x, y + 0.6, 17, "#ffffff", dark(c, 0.7)); ctx.restore(); }
}
/* 파츠가 없는 섬(국어, 실과)은 캡슐 자리에도 상자를 놓아요. 한 번 연 상자는 다시 시작해도 열려 있어요 */
function boxAt(s, x, y) { const id = "?" + s.tx, was = taken.has(id); pickups.push({ x: x - 2, y: y - 2, w: 20, h: 20, vx: 0, vy: 0, kind: "qbox", life: -1, fix: true, id, sub: REVAT[s.seg], ...(was ? { ok: 1, gift: "hp", openT: -999, delay: 1e9 } : {}) }); }
/* 선물: [이름, 색, 쓸모 있을 때, 받기] */
const GIFTS = {
  hp: ["체력 가득!", "#ff7a9a", p => p.hp < maxHp() * 0.75, p => { p.hp = maxHp(); }],
  mana: ["마나 가득!", "#5fb8ff", () => skills().length && mana < MANA * 0.7, () => { mana = MANA; }],
  life: ["목숨 +1!", "#8affa0", () => lives < 9, () => { lives++; }],
  star: ["별빛 가득! 종례를 쓸 수 있어요", "#ffd34d", p => p.star < 90 && !(p.awake > 0), p => { p.star = 100; }],
  guard: ["수호 방울! 한 번 막아 줘요", "#a8f0ff", p => !p.guard1, p => { p.guard1 = 1; }],
};
function openGift(k) {
  const p = player, L = Object.keys(GIFTS).filter(g => GIFTS[g][2](p) && g !== openGift.last && !(g === "life" && run.life > 1)), g = p.hp < maxHp() * 0.35 ? "hp" : L.length ? L[Math.random() * L.length | 0] : "hp", G = GIFTS[g]; if (g === "life") run.life = (run.life || 0) + 1; const x = k.x + k.w / 2, y = k.y + k.h / 2;
  openGift.last = g; k.gift = g; k.openT = frame; k.delay = 1e9; taken.add(k.id); G[3](p);
  const n = run.streak || 1, bits = 4 + Math.min(n, 5); for (let i = 0; i < bits; i++) pickups.push({ x: x - 4, y: y - 6, w: 8, h: 8, vx: 0, vy: 0, kind: "bit", amt: 1, life: -1, fix: true, mag: true, mv: 0.2, delay: 12 + i * 3 });
  say(G[0], G[1]); sfx.win(); burst(x, y, G[1], 24, 3); burst(x, y, "#ffe27a", 14, 2.2, { chunk: true }); shockRing(x, y, "#ffd34d", 44); hitStop(6);
}
/* 문제를 다 푼 뒤: 맞힌 개수와 이어 맞힌 개수를 세요 */
function askDone(Q) {
  run.asked = (run.asked || 0) + 1; if (!Q.ok) { run.streak = 0; return; }
  run.right = (run.right || 0) + 1; run.streak = (run.streak || 0) + 1; stat("quiz");
}
const ASKNAME = { qbox: "물음표 상자", part: "아머 캡슐", heart: "숨은 하트", qgate: "퀴즈 문" };
function drawGift(k, x, y) {
  const c = subOf(k).col || "#ffd34d", G = k.gift && GIFTS[k.gift], t = G ? frame - k.openT : 0;
  if (!G) { glow(x, y, 26 + Math.sin(frame * 0.1) * 3, "#ffd34d", 0.65); if (frame % 14 === 0) parts.push({ x: x + cam.x + rnd(-10, 10), y: y + 8, vx: 0, vy: -rnd(0.4, 1), life: 34, max: 34, color: "#ffe27a", size: 1.3, keep: true }); }
  const s = G ? 1 : 1 + Math.sin(frame * 0.12) * 0.03; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (G) ctx.globalAlpha = Math.max(0.35, 1 - t / 60);
  rrect(-10, -10, 20, 20, 4); ctx.fillStyle = G ? cel(["#8a84a8", "#5a5480", "#332e58"], 0, -10, 0, 10) : cel(["#fff0a8", "#ffc23a", "#c86a14"], 0, -10, 0, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  rrect(-7.4, -7.4, 14.8, 14.8, 2.6); ctx.fillStyle = G ? "#2a2550" : dark(c, 0.35); ctx.fill(); ctx.strokeStyle = G ? "#6a6490" : "#fff3bd"; ctx.lineWidth = 0.9; ctx.stroke();
  for (const [a, b] of [[-8.4, -8.4], [8.4, -8.4], [-8.4, 8.4], [8.4, 8.4]]) { disc(a, b, 0.9); ctx.fillStyle = "#7a3a10"; ctx.fill(); }
  if (!G) word("?", 0, 0.6, 14, "#ffffff", dark(c, 0.7)); ctx.restore();
  if (G && t < 75) { const u = ease(clamp(t / 22, 0, 1)), a = clamp((75 - t) / 15, 0, 1); ctx.save(); ctx.globalAlpha = a; rays(x, y - 26 * u, G[1], 0.4); glow(x, y - 26 * u, 24, G[1], 0.8 * a); giftIcon(k.gift, x, y - 26 * u, 17 * (0.4 + 0.6 * u)); ctx.restore(); }
}
function giftIcon(g, x, y, s) {
  if (g === "hp") ico("i_heartbig", x, y, s); else if (g === "mana") ico("i_canbig", x, y, s); else if (g === "life") ico("i_helm", x, y, s); else if (g === "star") ico("i_star", x, y, s);
  else bubbleArt(x, y, s * 0.6);
}
function bubbleArt(x, y, r) { disc(x, y, r); ctx.fillStyle = "rgba(150,236,255,0.2)"; ctx.fill(); ctx.strokeStyle = "rgba(200,246,255,0.95)"; ctx.lineWidth = 1.3; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.74, Math.PI * 1.08, Math.PI * 1.45); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.stroke(); }
function drawGuard() { const p = player; if (!p.guard1 || state === "dying") return; const x = p.x + p.w / 2 - cam.x, y = p.y + p.h - 12; glow(x, y, 24, "#7ae8ff", 0.3); bubbleArt(x, y, 18 + Math.sin(frame * 0.1) * 0.6); }
function guardPop(p) { p.guard1 = 0; p.inv = 70; sfx.ding(); sfx.bubble(); shockRing(p.x + 6, p.y + 10, "#a8f0ff", 36); burst(p.x + 6, p.y + 10, "#d8faff", 18, 2.6); say("수호 방울이 막아 줬어요!", "#a8f0ff"); return false; }

