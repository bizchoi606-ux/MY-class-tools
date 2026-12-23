/* ============ 물음표 상자: 문제를 맞히면 선물이 나와요 ============ */
SEG.qBox = floor(11, { 8: "......?....", 11: ".s........." }); SEG.qBox2 = floor(11, { 8: "......?....", 11: "..........." });
SIGNS.qBox = "물음표 상자! 문제를 맞히면 선물이 나와요";
for (const b of BOSSES) if (b.segs && b.segs.includes("corridor")) { b.segs.splice(3, 0, "qBox"); b.segs.splice(b.segs.indexOf("corridor"), 0, "qBox2"); }
/* 파츠가 없는 섬(국어, 실과)은 캡슐 자리에도 상자를 놓아요. 한 번 연 상자는 다시 시작해도 열려 있어요 */
function boxAt(s, x, y) { const id = "?" + s.tx, was = taken.has(id); pickups.push({ x: x - 2, y: y - 2, w: 20, h: 20, vx: 0, vy: 0, kind: "qbox", life: -1, fix: true, id, ...(was ? { ok: 1, gift: "hp", openT: -999, delay: 1e9 } : {}) }); }
/* 선물: [이름, 색, 쓸모 있을 때, 받기] */
const GIFTS = {
  hp: ["체력 가득!", "#ff7a9a", p => p.hp < maxHp() * 0.75, p => { p.hp = maxHp(); }],
  mana: ["마나 가득!", "#5fb8ff", () => skills().length && mana < MANA * 0.7, () => { mana = MANA; }],
  life: ["목숨 +1!", "#8affa0", () => lives < 9, () => { lives++; }],
  star: ["별빛 가득! 궁극기를 쓸 수 있어요", "#ffd34d", p => p.star < 90 && !(p.awake > 0), p => { p.star = 100; }],
  guard: ["수호 방울! 한 번 막아 줘요", "#a8f0ff", p => !p.guard1, p => { p.guard1 = 1; }],
};
function openGift(k) {
  const p = player, L = Object.keys(GIFTS).filter(g => GIFTS[g][2](p) && g !== openGift.last), g = p.hp < maxHp() * 0.35 ? "hp" : L.length ? L[Math.random() * L.length | 0] : "life", G = GIFTS[g], x = k.x + k.w / 2, y = k.y + k.h / 2;
  openGift.last = g; k.gift = g; k.openT = frame; k.delay = 1e9; taken.add(k.id); G[3](p);
  const n = run.streak || 1, bits = 6 + Math.min(n, 5) * 2; for (let i = 0; i < bits; i++) pickups.push({ x: x - 4, y: y - 6, w: 8, h: 8, vx: 0, vy: 0, kind: "bit", amt: 1, life: -1, fix: true, mag: true, mv: 0.2, delay: 12 + i * 3 });
  say(G[0], G[1]); sfx.win(); burst(x, y, G[1], 24, 3); burst(x, y, "#ffe27a", 14, 2.2, { chunk: true }); shockRing(x, y, "#ffd34d", 44); hitStop(6);
}
/* 문제를 다 푼 뒤: 맞힌 개수와 이어 맞힌 개수를 세요 */
function askDone(Q) {
  run.asked = (run.asked || 0) + 1; if (!Q.ok) { run.streak = 0; return; }
  run.right = (run.right || 0) + 1; run.streak = (run.streak || 0) + 1; stat("quiz");
}
const ASKNAME = { qbox: "물음표 상자", part: "아머 캡슐" };
function drawGift(k, x, y) {
  const c = curDef.col || "#ffd34d", G = k.gift && GIFTS[k.gift], t = G ? frame - k.openT : 0;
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
