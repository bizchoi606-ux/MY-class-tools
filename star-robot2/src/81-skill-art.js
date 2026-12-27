/* ============ 섬 기술 그림과 바다 ============
   art/k_*.webp, q_*.webp 를 붙여요. 그림은 tools/paint_fx.py 가 만들고, 모두 오른쪽을 봐요 */
const KXH = { needle: 0.458, paint0: 0.1, paint1: 0.1, paint2: 0.1, paint3: 0.1, paint4: 0.1 }; // 머리(뾰족한 끝)가 가운데에서 얼마나 앞에 있는지
function kx(n, x, y, h, o) {
  const im = ART["k_" + n]; if (!im || OV) return false; o = o || {}; const w = o.W || im.width / im.height * h;
  ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= clamp(o.a, 0, 1); ctx.translate(x, y); if (o.d < 0) ctx.scale(-1, 1); if (o.r) ctx.rotate(o.r); ctx.drawImage(im, -w / 2 - (o.hd ? (KXH[n] || 0) * w : 0), o.foot ? -h : -h / 2, w, h); ctx.restore(); return true;
}
/* 땅에서 솟는 산. h는 지금 높이, H는 다 솟았을 때 높이: 눌리지 않고 땅속에서 올라와요 */
function mountArt(x, y, w, h, hot, H, n) {
  if (h < 2) return; H = Math.max(h, H || h) * 1.14; h *= 1.14; const im = ART[hot ? "k_peakh" : "k_peak" + (Math.abs(Math.round((n || 0) / 25)) % 2)], W = w * 2.7, k = h / H; if (!im || OV) return;
  if (H > 20) glow(x, y - 2, w * 1.7, hot ? "#ff8a2a" : "#b8ff6a", 0.5 * k); ctx.drawImage(im, 0, 0, im.width, im.height * k, x - W / 2, y - h + 1.5, W, h);
  if (H > 20 && k < 0.98) for (let i = 0; i < 5; i++) { const a = (i * 37 + frame * 5) % 30 / 30; disc(x + (i - 2) * w * 0.42 * (1 + a), y - 2 - a * 12, 3.4 * (1 - a) + 0.6); ctx.fillStyle = hot ? "#ffb060" : "#c8b898"; ctx.globalAlpha *= 0.7; ctx.fill(); ctx.globalAlpha /= 0.7; }
}
/* 붓이 지나간 큰 먹 자국: 붓끝을 따라 나타났다가 꼬리부터 사라져요 */
function inkArc(x, y, R, d, q, k) {
  const A0 = -2.8, e = A0 + ease(Math.min(1, q)) * 4.05, s = A0 + clamp(q - 0.85, 0, 1) * 2.6, im = ART.k_ink, S = R * 2.86; if (e - s < 0.05 || !im) return;
  const o = ctx.globalAlpha; ctx.save(); ctx.globalAlpha = o * k; ctx.translate(x, y); if (d < 0) ctx.scale(-1, 1);
  glow(Math.cos(e) * R * 0.9, Math.sin(e) * R * 0.9, R * 0.5, "#6a86ff", 0.7 * k); ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, S, s, e); ctx.closePath(); ctx.clip(); ctx.drawImage(im, -S / 2, -S / 2, S, S); ctx.restore();
  for (let i = 0; i < 9; i++) { const a = lerp(s, e, 0.2 + i * 0.095), r = R * (1.1 + (i * 7 % 5) * 0.05) + q * 9; disc(Math.cos(a) * r, Math.sin(a) * r, 1 + i % 3 * 0.8); ctx.fillStyle = i % 3 ? "#1a2464" : "#a8bcff"; ctx.fill(); } ctx.restore();
  ctx.globalAlpha = o * k; if (q < 1.2) isleBrush(x + d * Math.cos(e) * R * 0.92, y + Math.sin(e) * R * 0.92, d * (e + 1.2)); ctx.globalAlpha = o;
}
/* 큰 바늘: x는 바늘귀, 끝은 x + d * (L + 13) */
function needleArt(x, y, L, d) { const W = (L + 13) / 0.68, tip = x + d * (L + 13); kx("needle", tip, y, clamp(W * 0.2, 5, 15), { W, d, hd: 1 }); }
function threadArt(x0, y0, mx, my, x1, y1) { ctx.lineCap = "round"; for (const [w, c, dash] of [[3.4, "#5a0a24", 0], [2, "#ff4a5a", 0], [0.8, "#ffe0c0", 1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(dash ? [2.4, 2.6] : []); ctx.lineDashOffset = -frame * 0.8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0; }
function drawMirror(x, y, h, d, k) {
  const t = frame, s = 1 + Math.sin(t * 0.12) * 0.02; glow(x, y, h * 0.8, "#a8ccff", 0.6 * k); for (let i = 0; i < 2; i++) { const q = (t * 0.03 + i * 0.5) % 1; ctx.strokeStyle = rgba("#dff0ff", 0.55 * (1 - q) * k); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x + d * q * 13, y, h * (0.2 + q * 0.1), h * (0.46 + q * 0.12), 0, d > 0 ? -1.2 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke(); }
  kx("mirror", x, y, h * s, { d, a: k }); const q = t % 70; if (q < 26) kx("glint", x - d * h * 0.06, y - h * 0.24, h * 0.42 * Math.sin(q / 26 * Math.PI), { r: q * 0.05, a: k });
}
function pulseArt(x, y, r, R, on) {
  const k = clamp(1 - r / R, 0, 1), c = on ? "#ffc93c" : "#4fa8ff", n = on ? "pulseg" : "pulse", a = Math.min(1, 0.3 + k * 1.1); glow(x, y, r * 1.15, c, 0.4 * k + 0.12); kx(n, x, y, r * 2.12, { r: frame * 0.03, a }); if (LITE < 2) kx(n, x, y, r * 1.5, { r: -frame * 0.045, a: a * 0.55 });
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + r * 0.016, X = x + Math.cos(q) * r * 0.8, Y = y + Math.sin(q) * r * 0.8, s = (on ? 6.4 : 5.2) * (0.8 + 0.2 * Math.sin(frame * 0.3 + i)), o = ctx.globalAlpha; glow(X, Y, 10, KCOL[i % 7], 0.7 * a); ctx.globalAlpha = o * a; noteG(X, Y, s * 1.16, INK, i % 2); noteG(X, Y, s, lite(KCOL[i % 7], 0.45), i % 2); ctx.globalAlpha = o; }
}
function drawIsleSkill(b, x, y, d, t) {
  if (b.wait > 0) return;
  switch (b.kind) {
    case "melt": if (b.gas) { const k = clamp(b.life / 16, 0, 1), g = clamp((56 - b.life) / 10, 0.3, 1), v = b.vy || 0; glow(x, y, 32, "#5ff0f0", 0.5 * k); kx("steam", x - 5, y + v * 4, 42 * g, { r: t * 0.012 + v, a: 0.7 * k }); kx("steam", x + 5, y - 3, 34 * g, { r: 2 - t * 0.017 + v, a: 0.75 * k }); }
      else { glow(x, y, 20, "#6ae0ff", 0.8); fxAim("ice", x, y, 27 + Math.sin(t * 0.9) * 1.5, b.vx, b.vy); } break;
    case "echo": { const r = b.h / 2, q = Math.sin(t * 0.7) * 1.2; glow(x, y, r * 1.4, "#ff6a3a", 0.6); kx("echo", x - d * 9, y, r * 2.7 + q, { d }); T(b.c, x - d * (17 + b.c.length * 2.6), y - 6, { size: 10.5 + b.n * 1.2, align: "center", color: "#fffbe0", ink: "#a8142a" }); break; }
    case "split": { const r = b.w / 2; glow(x, y, r * 2.6, "#a060ff", 0.9); for (let i = 1; i < 4; i++) kx("cube", x - (b.vx || 0) * i * 1.7, y - (b.vy || 0) * i * 1.7, r * 2.5 * (1 - i * 0.16), { r: (t - i * 2) * 0.13, a: 0.34 - i * 0.08 }); kx("cube", x, y, r * 2.9, { r: t * 0.13 }); T(["1", "1/2", "1/4"][b.n], x, y - [7, 5.6, 4.6][b.n], { size: [14, 11, 9][b.n], align: "center", color: "#ffffff", ink: "#3a0f90" }); break; }
    case "peakup": mountArt(x, b.y + b.h, 15, b.h * ease(Math.min(1, (26 - b.life) / 5)) * Math.min(1, b.life / 6), 0, b.h, b.x); break;
    case "mirror": drawMirror(x, y - 1, 46, player.face, b.life < 50 && (t >> 2) % 2 ? 0.45 : 1); break;
    case "reflect": glow(x, y, 18, "#fff3c8", 0.9); for (let i = 3; i >= 0; i--) kx("glint", x - (b.vx || 5) * i * 1.3, y, 27 - i * 5, { r: t * 0.12 - i * 0.2, a: 1 - i * 0.26 }); break;
    case "inkarc": inkArc(player.x + 6 - cam.x, player.y + 8, 60, b.f, (18 - b.life) / 9, clamp(b.life / 7, 0, 1)); break;
  }
}
function drawTrioSkill(b, x, y, d, t) {
  if (b.kind === "bigneed") { const f = b.back ? -b.f : b.f, px = player.x + 6 - cam.x, py = player.y + 10; threadArt(px, py, (px + x) / 2, (py + y) / 2 + Math.sin(t * 0.4) * 9, x - b.f * 15, y); glow(x + b.f * 14, y, 22, "#ffb04a", 0.7); needleArt(x - b.f * 20, y, 36, b.f); if (f !== b.f) glow(x, y, 26, "#ffffff", 0.25); }
  else if (b.kind === "splatb") {
    const c = PCOL[b.c]; if (!b.pool) { glow(x, y, 20, c, 0.8); kx("paint" + b.c, x, y, 25 + Math.sin(t * 0.5), { r: Math.atan2(b.vy || 0, Math.abs(b.vx) || 1), d: b.vx < 0 ? -1 : 1, hd: 1 }); return; }
    const k = Math.min(1, b.life / 14), age = 110 - b.life, up = 0.62 + 1.1 * Math.exp(-age / 7) + 0.05 * Math.sin(t * 0.22); glow(x, b.y + 8, 28, c, 0.6 * k); kx("pool" + b.c, x, b.y + 14, 22 * up * k, { W: 52 * (0.7 + 0.3 * Math.min(1, age / 5)) * k, foot: 1, d: b.c % 2 ? 1 : -1 });
    for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i * 9) % 24; disc(x - 12 + i * 12, b.y + 4 - q * 0.6, 2 * (1 - q / 24)); ctx.fillStyle = lite(c, 0.4); ctx.fill(); }
  } else { const vx = b.vx || 3, vy = b.vy || 0; glow(x, y, 26, "#ff8a2a", 0.7); fx("fire", x + Math.sign(vx) * 6, y, 25 + Math.sin(t * 0.8) * 2, { r: Math.atan2(vy, Math.abs(vx)), d: vx < 0 ? -1 : 1, hd: 1, a: 0.85 }); at(x, y, t * 0.16 * Math.sign(vx), () => kx("ball", 0, 0, 20.5)); }
}
const kIcon = (n, h, o) => (x, y, r) => { glow(x, y, r * 1.2, "#ffffff", 0.35); kx(n, x + (o && o.x || 0) * r, y + (o && o.y || 0) * r, r * h, o); };
Object.assign(SKDRAW, {
  music: (x, y, r) => { kx("pulse", x, y, r * 2.2); noteG(x - r * 0.08, y, r * 0.5, "#ffffff", true); }, eng: kIcon("echo", 1.9), math: kIcon("cube", 1.75), moral: kIcon("mirror", 1.9), pe: kIcon("ball", 1.6), prac: (x, y, r) => at(x, y, -0.75, () => { glow(0, 0, r, "#ffb04a", 0.5); kx("needle", 0, 0, r * 0.62, { W: r * 2.6 }); }),
  sci: (x, y, r) => { glow(x, y, r * 1.3, "#6ae0ff", 0.7); kx("steam", x + r * 0.32, y - r * 0.3, r * 1.2); fx("ice", x - r * 0.1, y + r * 0.25, r * 0.95, { hd: 1 }); }, soc: (x, y, r) => { mountArt(x - r * 0.3, y + r * 0.75, r * 0.5, r * 1.25, 0, 0, 0); mountArt(x + r * 0.4, y + r * 0.75, r * 0.4, r * 0.9, 0, 0, 25); },
  kor: kIcon("ink", 2.1, { x: -0.25, y: 0.1 }), art: (x, y, r) => { kx("paint2", x + r * 0.35, y + r * 0.3, r * 0.95); kx("paint0", x - r * 0.4, y + r * 0.15, r * 0.95); kx("paint4", x + r * 0.05, y - r * 0.42, r * 0.95); },
});

/* ---------- 바다: 뒤 물결, 몸통(빛 그물), 앞 거품, 튀는 물 ---------- */
const SEAP = 172, seaTop = lv => 219 - lv * 34, seaW = (wx, t, k) => Math.sin(wx * 0.045 + t * 0.045 + k) * 1.9 + Math.sin(wx * 0.108 - t * 0.066 + k * 2) * 0.95 + Math.sin(wx * 0.24 + t * 0.09) * 0.4;
let spl = [], seaPat = null;
function drawSea(per, lv) {
  const im = ART.q_sea, fo = ART.q_foam, Y = seaTop(lv), a = Math.max(0, Math.floor(cam.x / 16) - 1), z = Math.min(stage.W - 1, Math.floor((cam.x + VW) / 16) + 1), t = frame, wet = tx => map[13][tx] === "." && (per === undefined || isl.rule[tx] === per), mod = (v, m) => ((v % m) + m) % m;
  if (!im || !fo) return;
  for (let tx = a; tx <= z; tx++) {
    if (!wet(tx)) continue; let e = tx; while (e < z && wet(e + 1)) e++; const x0 = tx * 16 - cam.x, x1 = (e + 1) * 16 - cam.x, wall0 = !wet(tx - 1), wall1 = !wet(e + 1), wx = x => x + cam.x;
    const wave = (dy, k) => { ctx.beginPath(); ctx.moveTo(x0, SH + 4); for (let x = x0; x < x1; x += 4) ctx.lineTo(x, Y + dy + seaW(wx(x), t, k)); ctx.lineTo(x1, Y + dy + seaW(wx(x1), t, k)); ctx.lineTo(x1, SH + 4); ctx.closePath(); }; ctx.imageSmoothingQuality = "medium";
    wave(-3.6, 2.1); ctx.fillStyle = "rgba(24,92,170,0.62)"; ctx.fill(); ctx.strokeStyle = "rgba(130,226,255,0.55)"; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.save(); wave(0, 0); ctx.clip(); const h = 52, put = (sp, dy, s, al) => { const P = SEAP * s; ctx.save(); ctx.globalAlpha = al; ctx.translate(-mod(cam.x + sp, P), Y - 3 + dy); ctx.scale(P / im.width, h * s / im.height); ctx.fillStyle = seaPat || (seaPat = ctx.createPattern(im, "repeat-x")); ctx.fillRect(0, 0, (VW + P) / P * im.width + im.width, im.height); ctx.restore(); };
    put(t * 0.2, 0, 1, 0.86); if (LITE < 2) { ctx.globalCompositeOperation = "lighter"; put(-t * 0.33, -2, 1.35, 0.26); ctx.globalCompositeOperation = "source-over"; } ctx.globalAlpha = 1;
    for (let i = 0; i < (e - tx + 1); i++) { const q = (t * 0.35 + i * 23) % 46; disc(x0 + 8 + i * 16 + Math.sin(q * 0.2 + i) * 2, SH - q, 0.7 + i % 3 * 0.35); ctx.fillStyle = `rgba(220,250,255,${0.5 * (1 - q / 46)})`; ctx.fill(); }
    for (const [w, X, s] of [[wall0, x0, 1], [wall1, x1, -1]]) if (w) { const g = ctx.createLinearGradient(X, 0, X + s * 9, 0); g.addColorStop(0, "rgba(4,14,52,0.55)"); g.addColorStop(1, "rgba(4,14,52,0)"); ctx.fillStyle = g; ctx.fillRect(s > 0 ? X : X - 9, Y - 6, 9, 60); }
    ctx.restore(); const K = fo.width / SEAP; const sw = LITE ? 8 : 4; for (let x = Math.max(x0, x0 + Math.floor((-8 - x0) / sw) * sw); x < Math.min(x1, VW + 4); x += sw) { const w = Math.min(sw, x1 - x), u = mod(wx(x) + t * 0.12, SEAP - 5 - sw); ctx.drawImage(fo, u * K, 0, w * K, fo.height, x, Y + seaW(wx(x + w / 2), t, 0) - 4.2, w + 0.25, 15); }
    for (const [w, X, s, k] of [[wall0, x0, 1, 0], [wall1, x1, -1, 2.4]]) if (w) { const q = Math.max(0, Math.sin(t * 0.055 + k + X * 0 + tx)); if (q > 0.15) kx("splash", X + s * 5, Y + 5, 20 * q, { foot: 1, W: 15, a: 0.85 * q, d: s }); }
    for (let i = tx; i <= e; i += 3) { const q = (t + i * 41) % 150; if (q < 22) kx("glint", i * 16 + 5 - cam.x, Y + seaW(i * 16 + 5, t, 0) + 1, 11 * Math.sin(q / 22 * Math.PI)); }
    tx = e;
  }
  for (const s of spl) { const q = (t - s.t) / 26; if (q < 0 || q > 1) continue; const up = Math.sin(Math.min(1, q * 1.25) * Math.PI * 0.8); kx("splash", s.x - cam.x, Y + 6, 58 * up, { foot: 1, W: 40 + q * 18, a: 1 - q * q }); }
}
/* 물에 풍덩 빠지면 물이 튀어요 */
function seaStep(p) {
  const Y = seaTop(tideL(frame)), wet = p.y + p.h > Y + 5 && map[13] && map[13][Math.floor((p.x + 6) / 16)] === "."; if (wet && !p.sea && p.vy > 1) { spl = spl.filter(s => frame - s.t < 26); spl.push({ x: p.x + 6, t: frame }); sfx.bubble(); burst(p.x + 6, Y, "#bff4ff", 16, 3); burst(p.x + 6, Y, "#ffffff", 8, 2.2); } p.sea = wet;
}
function seaGauge(x, y, lv) { const im = ART.q_sea; ctx.save(); rrect(x, y, 9, 10, 2.6); ctx.clip(); ctx.fillStyle = "#0a1434"; ctx.fillRect(x, y, 9, 10); if (im) ctx.drawImage(im, (frame * 0.6) % 300, 0, 120, 120, x, y + 9 - lv * 8, 9, 10); ctx.restore(); ctx.strokeStyle = "#a8e8ff"; ctx.lineWidth = 0.8; rrect(x, y, 9, 10, 2.6); ctx.stroke(); }
