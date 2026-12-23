/* ============ 여덟 방향으로 쏘기 ============
   위: 똑바로 위, 위+옆: 대각선 위, 공중에서 아래: 똑바로 아래, 공중에서 아래+옆: 대각선 아래 */
function aimOf(p) {
  if (p.duck) return 0; const side = !!keys.left !== !!keys.right;
  if (keys.up) return side || p.wall || p.cart ? 45 : 90;
  return keys.down && !p.onGround && !p.wall ? side ? -45 : -90 : 0;
}
/* 옆으로 쏘는 공격을 그대로 만든 다음, 어깨를 중심으로 겨눈 쪽으로 돌려요 */
function aimed(q, fn) {
  const p = player, A = p.aim = aimOf(p), n = pBullets.length; fn(q); if (!A) return;
  for (const b of pBullets.slice(n)) turnShot(b, A, q);
}
function turnShot(b, A, q) {
  const p = player, f = q.f, th = -A * Math.PI / 180 * f, c = Math.cos(th), s = Math.sin(th), px = p.x + p.w / 2, py = q.y; b.rot = th; b.aim = A;
  if (b.kind === "slash" || b.kind === "kick") return; // 몸에 붙어 다녀요: moveCrewShot에서 돌려요
  if (b.kind === "flail") { b.a = -A * Math.PI / 180; return; }
  const dx = b.x + b.w / 2 - px, dy = b.y + b.h / 2 - py; let X = px + dx * c - dy * s, Y = py + dx * s + dy * c;
  if (b.kind === "shell" || b.kind === "shellbig") { [b.vx, b.vy] = { 45: [f * 3.4, -5.4], 90: [f * 0.35, -6.6], "-45": [f * 3.4, 3], "-90": [f * 0.3, 4.6] }[A]; X = px + f * 12 * Math.abs(c); Y = py - Math.sign(A) * 12; }
  else { const vx = b.vx * c - b.vy * s, vy = b.vx * s + b.vy * c; b.vx = Math.abs(vx) < 0.05 ? f * 0.01 : vx; b.vy = vy; if (Math.abs(A) === 90) [b.w, b.h] = [b.h, b.w]; else b.w = b.h = (b.w + b.h) / 2; }
  b.x = X - b.w / 2; b.y = Y - b.h / 2;
}
const muzzleAt = q => { const a = player.aim * Math.PI / 180, x = player.x + player.w / 2; return a ? [x + q.f * 13 * Math.cos(a), q.y - 13 * Math.sin(a)] : [q.x, q.y]; };
/* 베기와 발차기: 상자를 어깨 둘레로 돌려요 */
function turnMelee(b) { const p = player, px = p.x + p.w / 2, py = p.y + p.h - 16, dx = b.x + b.w / 2 - px, dy = b.y + b.h / 2 - py, th = b.rot = -b.aim * Math.PI / 180 * b.f; b.x = px + dx * Math.cos(th) - dy * Math.sin(th) - b.w / 2; b.y = py + dx * Math.sin(th) + dy * Math.cos(th) - b.h / 2; }
/* 날아가는 쪽을 스스로 아는 그림은 빼고, 옆모습으로 그리는 공격만 돌려서 그려요 */
const SELFTURN = ["arrow", "arrowbig", "shell", "shellbig", "orb", "blast", "flail", "wisp"];
function turnDraw(b, fn) {
  if (!b.rot || SELFTURN.includes(b.kind)) { fn(); return; }
  const m = b.kind === "slash" || b.kind === "kick", x = m ? player.x + player.w / 2 - cam.x : b.x + b.w / 2 - cam.x, y = m ? player.y + player.h - 16 : b.y + b.h / 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot); ctx.translate(-x, -y); fn(); ctx.restore();
}
/* 겨누는 팔: 쏘는 동안은 쏜 쪽, 모으는 동안은 지금 누르는 쪽 */
const aimRad = p => p !== player ? 0 : (p.shootAnim > 0 ? p.aim || 0 : aimOf(p)) * Math.PI / 180;
