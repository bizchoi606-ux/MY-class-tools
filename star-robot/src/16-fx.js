/* ============ 이펙트 그림 ============
   art/f_*.webp 를 붙이는 함수. 그림은 모두 오른쪽을 보고 있다고 생각하고 써요.
   o: r 기울기, a 진하기, d 방향(1/-1), W 가로 길이 고정, hd 1이면 머리 부분을 (x, y)에 맞춤 */
const FXF = { slash: 1, karc: 1, kwhirl: 1, lovebeam: 1, rise: 1 }; // 왼쪽을 보고 그려진 그림
const FXH = { fire: 0.29, ice: 0.26, bolt: 0.36, water: 0.16, rock: 0.14, shadow: 0.1, heart: 0.28, comet: 0.32, pcomet: 0.34, missile: 0.24, ftail: 0.42, laser: 0.4, grass: 0.4, kwhirl: 0.38 };
function fx(n, x, y, h, o) {
  const im = ART["f_" + n]; if (!im || OV) return false; o = o || {}; const w = o.W || im.width / im.height * h, d = o.d || 1;
  ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= Math.max(0, o.a); ctx.translate(x, y); if (d < 0) ctx.scale(-1, 1); if (o.sq) ctx.scale(1, o.sq); if (o.r) ctx.rotate(o.r);
  const f = FXF[n] ? -1 : 1, hd = o.hd ? (FXH[n] || 0) * w : 0; if (f < 0) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2 - hd * f, -h / 2, w, h); ctx.restore(); return true;
}
const fxAim = (n, x, y, h, vx, vy, o) => fx(n, x, y, h, { r: Math.atan2(vy, Math.abs(vx) || 0.01), d: vx < 0 ? -1 : 1, hd: 1, ...o }); // 날아가는 쪽을 보게
