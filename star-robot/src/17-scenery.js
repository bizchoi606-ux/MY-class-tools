/* ============ 그림 배경: 먼 풍경 한 장과 앞쪽 구조물 한 줄이 다른 빠르기로 지나가요 ============ */
const VISTA = {
  fire: { y: -14, h: 246, dim: 0.16, c: "#240818", near: 78, nd: 0.34, sp: 0.16 }, ice: { y: -6, h: 230, dim: 0.14, c: "#0a1450", near: 72, nd: 0.3, sp: 0.14 },
  bolt: { y: -14, h: 250, dim: 0.08, c: "#120a3c", near: 72, nd: 0.3, sp: 0.16 }, wind: { y: -4, h: 226, dim: 0.12, c: "#2a2a6a", near: 70, nd: 0.28, sp: 0.14 },
  water: { y: -6, h: 230, dim: 0.02, c: "#04123c", near: 74, nd: 0.28, sp: 0.16 }, leaf: { y: -6, h: 230, dim: 0.1, c: "#04201c", near: 70, nd: 0.32, sp: 0.16 },
  rock: { y: -6, h: 230, dim: 0.06, c: "#1c0a26", near: 72, nd: 0.28, sp: 0.16 }, shadow: { y: -4, h: 226, dim: 0, c: "#0e0830", near: 74, nd: 0.12, sp: 0.12 },
  final: { y: -2, h: 224, dim: 0, crop: 0.2, c: "#12030e", near: 70, nd: 0.2, sp: 0.12 },
};
const sceneReady = id => VISTA[id] && ART["bg_" + id] && ART["nr_" + id];
/* 그림을 거울처럼 이어 붙이면 이음매가 안 보여요 */
function mirrorLoop(im, w, h, s, fn) { const c = mk(w * 2 * s, h * s); onCanvas(c, s, () => { ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, 0, 0, w, h); ctx.save(); ctx.translate(w * 2, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); if (fn) fn(w * 2, h); }); return c; }
function sceneBg(id) {
  const S = VISTA[id], full = ART["bg_" + id], near = ART["nr_" + id], cut = Math.round(full.width * (S.crop || 0)), far = C2(full.width - cut, full.height), W = Math.round(S.h * 2 * (1 - (S.crop || 0))), NW = Math.round(near.width / near.height * S.near), dk = (w, h, a, c) => { ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = rgba(c, a); ctx.fillRect(0, 0, w, h); };
  far.getContext("2d").drawImage(full, -cut, 0); if (far.bad) return { scene: true, id, sky: far, lay: [{ c: far }], live: [], lights: [], W };
  const a = mirrorLoop(far, W, S.h, 2, (w, h) => { dk(w, h, S.dim, S.c); const g = ctx.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, rgba(S.c, 0)); g.addColorStop(1, rgba(S.c, 0.42)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const b = mirrorLoop(near, NW, S.near, 2, (w, h) => dk(w, h, S.nd, S.c));
  // 밝게 빛나는 곳을 찾아서 일렁이는 불빛을 얹어요
  const lights = []; try { const n = 96, m = 48, c = document.createElement("canvas"); c.width = n; c.height = m; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(far, 0, 0, n, m); const d = g.getImageData(0, 0, n, m).data, L = []; for (let y = 3; y < m - 8; y++) for (let x = 2; x < n - 2; x++) { const i = (y * n + x) * 4, mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx > 170 && mx - mn > 70) L.push([mx + (mx - mn) * 0.6, x, y, "#" + [0, 1, 2].map(k => d[i + k].toString(16).padStart(2, "0")).join("")]); }
    L.sort((p, q) => q[0] - p[0]); for (const l of L) { if (lights.length > 13) break; if (lights.every(o => Math.hypot(o.gx - l[1], o.gy - l[2]) > 7)) lights.push({ gx: l[1], gy: l[2], x: l[1] / n * W, y: l[2] / m * S.h + S.y, c: l[3] }); } } catch (e) {}
  const sky = mk(SW * 2, SH * 2); onCanvas(sky, 2, () => { ctx.drawImage(a, 0, S.y, W * 2, S.h); ctx.drawImage(b, -20, 202 - S.near, NW * 2, S.near); });
  freeCv(far); return { scene: true, id, sky, lay: [{ c: a, sp: S.sp, w: W * 2, y: S.y, h: S.h }, { c: b, sp: 0.42, w: NW * 2, y: 202 - S.near, h: S.near }], live: [], lights, W };
}
/* 고르기 화면의 작은 풍경: 원래 그림에서 바로 오려 와서 따로 쌓아 두지 않아요 */
function sceneThumb(id, sy, sw, sh, x, y, w, h) {
  const S = VISTA[id], im = ART["bg_" + id], x0 = im.width * (S.crop || 0), R = im.width - x0 - sw, q = (frame * 0.12 + 120) % (R * 2); ctx.drawImage(im, x0 + (q > R ? R * 2 - q : q), sy, sw, Math.min(sh, im.height - sy), x, y, w, h);
  ctx.fillStyle = rgba(S.c, S.dim); ctx.fillRect(x, y, w, h);
}
function drawScene(b, camx) {
  const far = b.lay[0]; if (far.c.bad) { sceneThumb(b.id, 0, Math.min(700, 480 * VW / SH), 480, 0, 0, VW, SH); return; } // 큰 그림칸을 못 만들었으면 원래 그림을 그대로 보여 줘요
  for (const l of b.lay) {
    const o = Math.round(((camx * l.sp) % l.w + l.w) % l.w * SC) / SC; ctx.drawImage(l.c, -o, l.y, l.w, l.h); if (o > l.w - VW) ctx.drawImage(l.c, l.w - o, l.y, l.w, l.h);
    if (l === far) b.lights.forEach((q, i) => { const fl = 0.24 + 0.2 * Math.sin(frame * (0.05 + i % 4 * 0.03) + i * 2.1); if (fl > 0.06) for (const X of [q.x, b.W * 2 - q.x]) { const x = ((X - o) % l.w + l.w) % l.w, xx = x > l.w - 30 ? x - l.w : x; if (xx > -30 && xx < VW + 30) glow(xx, q.y, 15 + i % 3 * 5, q.c, fl); } });
  }
}
/* 바닥 질감: 여덟 칸마다 거울처럼 되풀이돼요 */
const texReady = id => ART["tx_" + id];
function texTile(id, tx, ty, U) {
  const im = ART["tx_" + id], n = im.width / 4, X = tx % 8, Y = ty % 8, fx = X > 3, fy = Y > 3, a = fx ? 7 - X : X, b = fy ? 7 - Y : Y; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 16, 16); ctx.clip(); ctx.translate(fx ? 16 : 0, fy ? 16 : 0); ctx.scale(fx ? -1 : 1, fy ? -1 : 1); ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, a * n, b * n, n, n, 0, 0, 16.05, 16.05); ctx.restore();
}
