/* ============ 16비트풍 기계 도시: 번개 발전소 ============
   작은 네모를 빽빽하게 쌓아서 그려요. [밝음, 기본, 그늘] 세 색이 한 벌이에요. */
const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const NITE = "#0b0824";
function plate(x, y, w, h, [L, M, D], ink) { if (ink !== 0) px(x - 1, y - 1, w + 2, h + 2, ink || NITE); px(x, y, w, h, M); px(x, y, w, 1, L); px(x, y, 1, h, L); px(x, y + h - 1.5, w, 1.5, D); px(x + w - 1.5, y, 1.5, h, D); }
/* 둥근 관: 가운데가 밝은 세로줄로 둥글어 보여요 */
function pipeV(x, y0, y1, w, [L, M, D], ring) {
  px(x - 0.5, y0, w + 1, y1 - y0, NITE); px(x, y0, w, y1 - y0, D); px(x + w * 0.15, y0, w * 0.62, y1 - y0, M); px(x + w * 0.27, y0, Math.max(0.5, w * 0.2), y1 - y0, L);
  if (ring) for (let y = y0 + 6; y < y1 - 3; y += ring) { px(x - 1.5, y - 0.5, w + 3, 4, NITE); px(x - 1, y, w + 2, 3, M); px(x - 1, y, w + 2, 1, L); }
}
function pipeH(x0, x1, y, h, [L, M, D], ring) {
  px(x0, y - 0.5, x1 - x0, h + 1, NITE); px(x0, y, x1 - x0, h, D); px(x0, y + h * 0.12, x1 - x0, h * 0.62, M); px(x0, y + h * 0.24, x1 - x0, Math.max(0.5, h * 0.2), L);
  if (ring) for (let x = x0 + 5; x < x1 - 3; x += ring) { px(x - 0.5, y - 1.5, 4, h + 3, NITE); px(x, y - 1, 3, h + 2, M); px(x, y - 1, 1, h + 2, L); }
}
function lattice(x, y, w, h, c) { ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.beginPath(); for (let q = 0; q < h; q += w) { const e = Math.min(w, h - q); ctx.moveTo(x, y + q); ctx.lineTo(x + w, y + q + e); ctx.moveTo(x + w, y + q); ctx.lineTo(x, y + q + e); ctx.moveTo(x, y + q); ctx.lineTo(x + w, y + q); } ctx.stroke(); px(x - 0.8, y, 1.4, h, c); px(x + w - 0.6, y, 1.4, h, c); }
function windows(x, y, w, h, sx, sy, on, off, R, p) { for (let b = y; b < y + h - 2; b += sy) for (let a = x; a < x + w - 1.5; a += sx) { const l = R() < p; px(a, b, sx * 0.55, sy * 0.5, l ? on[R() * on.length | 0] : off); if (l) px(a, b, sx * 0.55, 0.5, "#ffffff"); } }
function hazard(x, y, w, h) { px(x, y, w, h, "#f0b01e"); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#1c1430"; for (let i = -h; i < w; i += h * 1.6) { poly([[x + i, y + h], [x + i + h * 0.8, y + h], [x + i + h * 1.8, y], [x + i + h, y]]); ctx.fill(); } ctx.restore(); }
const STEEL = ["#7f92d8", "#4552a0", "#262c66"], TEAL = ["#7af0dc", "#2a9a9e", "#14505e"], BRASS = ["#ffe58a", "#d8962a", "#7a4416"], WINE = ["#ff9ac0", "#b83a78", "#5e1a4a"], DEEP = ["#3f3a86", "#262158", "#17123c"];

function megaCity(R, layer, live) {
  const at0 = (x, fn) => rep(x, fn);
  // 1겹: 아득한 빌딩 숲
  layer(0.07, () => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const w = 13 + R() * 15, h = 44 + R() * 52 - k * 16, x = i * 20 + R() * 8, y = 196 - h, c = k ? "#3b3484" : "#4b3f98", s = i * 7 + k; at0(x, () => {
      const Q = mulberry(s + 11); px(0, y, w, 220, c); px(0, y, 1, 220, "#6a5cc0"); px(w - 3, y, 3, 220, k ? "#2f2870" : "#3f3486"); if (s % 3 === 0) { px(3, y - 6, w - 6, 6, c); px(w / 2 - 0.5, y - 17, 1, 12, c); } if (s % 4 === 1) { px(1, y - 3, 3, 3, c); px(w - 5, y - 3, 3, 3, c); }
      windows(2.5, y + 4, w - 6, h - 4, 3.2, 4, ["#ffd98a", "#8fe8ff", "#ffb0e0"], k ? "#2c2568" : "#40358a", Q, 0.4); }); }
    const g = ctx.createLinearGradient(0, 120, 0, 224); g.addColorStop(0, "rgba(200,96,190,0)"); g.addColorStop(1, "rgba(200,96,190,0.5)"); px(0, 120, BGW, 104, g);
  });
  // 2겹: 가운데 거리와 하늘 기차길
  layer(0.2, () => {
    [[18, 46, 104, 0], [76, 30, 76, 1], [118, 52, 128, 2], [186, 34, 88, 1], [232, 44, 116, 0], [292, 38, 70, 2], [342, 50, 134, 0], [404, 32, 92, 1], [450, 48, 108, 2]].forEach(([x, w, h, k], i) => at0(x, () => {
      const y = 214 - h, C = [["#5a62c0", "#343a8a", "#20235c"], ["#4f8fae", "#2a5a80", "#183652"], ["#8a5ab8", "#54307e", "#321a52"]][k], Q = mulberry(i * 31 + 5);
      plate(0, y, w, 230, C); px(-3, y - 4, w + 6, 4, C[1]); px(-3, y - 4, w + 6, 1, C[0]);
      if (k === 1) { ctx.beginPath(); ctx.ellipse(w / 2, y - 4, w / 2, 10, 0, Math.PI, TAU); ctx.fillStyle = C[1]; ctx.fill(); ctx.strokeStyle = C[0]; ctx.lineWidth = 1; ctx.stroke(); for (let q = y + 5; q < 210; q += 13) { px(0, q, w, 2, C[2]); px(0, q + 2, w, 1, C[0]); } px(w * 0.25, y, 2, 220, C[0]); }
      else { for (let q = 4; q < w - 6; q += 11) { px(q, y + 5, 7, 210, C[2]); windows(q + 1, y + 7, 6, 200, 3.4, 5, k ? ["#ffb0e0", "#ffd98a"] : ["#8fe8ff", "#ffe9a8"], NITE, Q, 0.5); } if (k === 0) { px(w * 0.3, y - 14, w * 0.4, 10, C[1]); px(w * 0.3, y - 14, w * 0.4, 1, C[0]); lattice(w / 2 - 3, y - 36, 6, 22, C[0]); } else { px(6, y - 11, 9, 7, C[2]); px(w - 16, y - 9, 11, 5, C[1]); } }
      if (i % 3 === 1) { plate(w + 2, y + 22, 9, 34, ["#ffd0ec", "#e84a9a", "#8a1a5a"]); for (let q = 0; q < 4; q++) px(w + 4, y + 26 + q * 7, 5, 4, "#fff0fa"); }
    }));
    for (let x = 12; x < BGW; x += 64) at0(x, () => { pipeV(0, 172, 224, 6, DEEP); poly([[-7, 172], [13, 172], [7, 180], [-1, 180]]); ctx.fillStyle = DEEP[1]; ctx.fill(); }); plate(0, 164, BGW, 8, DEEP, NITE); for (let x = 0; x < BGW; x += 8) px(x, 167, 4, 2, "#ff9ad8");
    px(0, 60, BGW, 164, "rgba(28,16,80,0.22)");
  });
  // 3겹: 눈앞의 거대한 발전 기계
  layer(0.42, () => {
    // (1) 번개 용액 기둥
    at0(12, () => {
      plate(0, 26, 116, 210, DEEP); px(-4, 18, 124, 9, NITE); px(-3, 19, 122, 7, STEEL[1]); px(-3, 19, 122, 1.5, STEEL[0]); for (let i = 0; i < 12; i++) px(i * 10 + 1, 22, 5, 2, i % 3 ? STEEL[2] : "#ffd52e");
      [10, 44, 78].forEach((x, i) => { const y = i === 1 ? 40 : 54; plate(x - 3, y - 8, 34, 10, BRASS); px(x + 3, y - 5, 22, 2, BRASS[2]); px(x - 1, y + 2, 30, 128, NITE); const g = ctx.createLinearGradient(x, 0, x + 28, 0); g.addColorStop(0, "#0c4a78"); g.addColorStop(0.3, "#2fd0e8"); g.addColorStop(0.55, "#1688b8"); g.addColorStop(1, "#0a3560"); px(x, y + 2, 28, 126, g); px(x + 5, y + 4, 3, 122, "#c8ffff"); px(x + 22, y + 4, 1, 122, "#5cf4ff"); for (let q = 0; q < 9; q++) { disc(x + 11 + (q * 7) % 10, y + 14 + q * 13, 1 + q % 3 * 0.7); ctx.fillStyle = "#e8ffff"; ctx.fill(); } for (const q of [32, 74]) { px(x - 3, y + q - 1, 34, 7, NITE); px(x - 2, y + q, 32, 5, STEEL[1]); px(x - 2, y + q, 32, 1.4, STEEL[0]); for (let b = 0; b < 4; b++) px(x + 2 + b * 7, y + q + 2, 2, 2, BRASS[0]); } plate(x - 3, y + 128, 34, 12, BRASS); });
      pipeV(37.5, 30, 196, 5, WINE, 30); pipeV(72, 30, 196, 5, TEAL, 24); pipeV(2, 30, 224, 4, TEAL, 34); pipeV(110, 30, 224, 4, WINE, 28); plate(0, 194, 116, 34, STEEL); hazard(0, 194, 116, 5); for (let i = 0; i < 9; i++) { px(6 + i * 12, 204, 8, 14, STEEL[2]); px(7 + i * 12, 206, 6, 1.4, i % 4 ? TEAL[0] : "#ff5a7a"); }
    });
    // (2) 쌍둥이 바람개비 발전기
    at0(184, () => {
      plate(0, 62, 104, 170, ["#6a78c0", "#363f86", "#20265a"]); plate(-5, 54, 114, 9, STEEL); plate(20, 34, 26, 20, STEEL); plate(58, 40, 32, 14, DEEP); for (let i = 0; i < 4; i++) px(23, 38 + i * 4, 20, 2, STEEL[2]); windows(61, 43, 28, 9, 5, 5, ["#ffe14a"], NITE, mulberry(5), 0.8); lattice(94, 18, 7, 36, "#7f92d8"); px(96.5, 10, 2, 8, "#ff5a7a");
      for (const y of [98, 162]) { disc(52, y, 32); ctx.fillStyle = NITE; ctx.fill(); disc(52, y, 30.5); ctx.fillStyle = BRASS[1]; ctx.fill(); ctx.strokeStyle = BRASS[0]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(52, y, 29.6, 2.4, 5.4); ctx.stroke(); disc(52, y, 26); ctx.fillStyle = "#120d34"; ctx.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; disc(52 + Math.cos(a) * 28.3, y + Math.sin(a) * 28.3, 1); ctx.fillStyle = BRASS[2]; ctx.fill(); } live.push({ x: 184 + 52, y, sp: 0.42, k: "fan" }); }
      for (const x of [4, 92]) { pipeV(x, 64, 224, 7, TEAL, 26); } for (let i = 0; i < 6; i++) { px(14, 70 + i * 5, 9, 2.4, "#1a1448"); px(82, 70 + i * 5, 8, 2.4, "#1a1448"); } hazard(12, 129, 12, 4); hazard(80, 129, 11, 4); plate(0, 198, 104, 30, STEEL); for (let i = 0; i < 8; i++) px(6 + i * 12, 204, 7, 3, i % 2 ? "#ffd52e" : STEEL[2]);
    });
    // (3) 번개 탑
    at0(376, () => {
      poly([[-32, 228], [-18, 74], [18, 74], [32, 228]]); ctx.fillStyle = NITE; ctx.fill(); poly([[-30, 228], [-16, 76], [16, 76], [30, 228]]); ctx.fillStyle = "#5e2a78"; ctx.fill(); poly([[-24, 228], [-12, 76], [-6, 76], [-10, 228]]); ctx.fillStyle = "#a860c8"; ctx.fill(); poly([[14, 228], [9, 76], [16, 76], [30, 228]]); ctx.fillStyle = "#34164e"; ctx.fill();
      for (let i = 0; i < 9; i++) { const y = 82 + i * 15, w = 19 + i * 1.7; px(-w - 1, y - 1, w * 2 + 2, 8, NITE); px(-w, y, w * 2, 6, i % 3 === 2 ? BRASS[1] : WINE[1]); px(-w, y, w * 2, 1.6, i % 3 === 2 ? BRASS[0] : WINE[0]); px(-w, y + 4.6, w * 2, 1.4, i % 3 === 2 ? BRASS[2] : WINE[2]); px(-w * 0.55, y + 1, 3, 3.4, "#ffe8f4"); }
      pipeV(-4, 40, 76, 8, STEEL, 10); for (const [y, r] of [[60, 19], [48, 15]]) { ctx.beginPath(); ctx.ellipse(0, y, r + 1, 4.4, 0, 0, TAU); ctx.fillStyle = NITE; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, y, r, 3.4, 0, 0, TAU); ctx.fillStyle = BRASS[1]; ctx.fill(); ctx.beginPath(); ctx.ellipse(-2, y - 1, r * 0.7, 1.4, 0, 0, TAU); ctx.fillStyle = BRASS[0]; ctx.fill(); }
      disc(0, 30, 14.5); ctx.fillStyle = NITE; ctx.fill(); disc(0, 30, 13); ctx.fillStyle = TEAL[1]; ctx.fill(); disc(-2, 28, 9); ctx.fillStyle = "#5fe0e0"; ctx.fill(); disc(-4, 25, 4); ctx.fillStyle = "#eaffff"; ctx.fill(); live.push({ x: 376, y: 30, sp: 0.42, k: "orb" });
      for (const s of [-1, 1]) { const x = s > 0 ? 38 : -52; plate(x, 152, 14, 80, STEEL); for (let i = 0; i < 3; i++) { px(x + 1, 156 + i * 9, 12, 5, STEEL[2]); px(x + 2, 157 + i * 9, 5, 2, i ? "#5cf4ff" : "#ff5a7a"); } for (let i = 0; i < 4; i++) { px(x + 4, 136 + i * 4, 6, 3, i % 2 ? "#ffffff" : BRASS[1]); } }
    });
    // (4) 변압기와 관다리
    at0(436, () => { pipeH(-10, 96, 96, 8, TEAL, 26); pipeH(-10, 96, 108, 5, WINE, 20); pipeV(24, 104, 224, 10, STEEL, 30); plate(2, 156, 62, 74, DEEP); hazard(2, 156, 62, 5); for (let i = 0; i < 3; i++) { pipeV(10 + i * 18, 132, 156, 8, BRASS, 7); disc(14 + i * 18, 129, 4); ctx.fillStyle = "#c8ffff"; ctx.fill(); } windows(8, 168, 52, 40, 9, 9, ["#5cf4ff", "#ffe14a", "#ff8ad8"], "#120d34", mulberry(77), 0.5); });
    pipeH(128, 184, 78, 6, STEEL, 22); pipeH(128, 184, 90, 9, WINE, 18); ctx.strokeStyle = NITE; ctx.lineWidth = 1.4; for (const [a, b, y] of [[128, 184, 40], [288, 362, 44], [288, 350, 64], [390, 524, 34]]) { ctx.beginPath(); ctx.moveTo(a, y); ctx.quadraticCurveTo((a + b) / 2, y + 26, b, y - 6); ctx.stroke(); }
    plate(300, 176, 26, 60, DEEP); windows(303, 180, 20, 34, 6, 7, ["#ffd98a"], "#120d34", mulberry(9), 0.6); pipeV(136, 150, 224, 12, BRASS, 22); pipeV(156, 164, 224, 14, TEAL, 20);
    px(0, 0, BGW, SH, "rgba(16,8,56,0.3)"); // 앞의 캐릭터가 잘 보이게 살짝 어둡게
  });
}
function drawLive(l, x) {
  if (l.k === "fan") at(x, l.y, frame * 0.045 * (l.y > 120 ? -1 : 1), () => { for (let i = 0; i < 6; i++) at(0, 0, i / 6 * TAU, () => { poly([[2, -2], [23, -8], [25, 1], [4, 3]]); ctx.fillStyle = "#2a7f96"; ctx.fill(); poly([[2, -2], [23, -8], [23.6, -5.4], [3, 0]]); ctx.fillStyle = "#58c8d0"; ctx.fill(); }); disc(0, 0, 6); ctx.fillStyle = "#c88a28"; ctx.fill(); disc(-1, -1, 2.6); ctx.fillStyle = "#ffe58a"; ctx.fill(); });
  else { glow(x, l.y, 30 + Math.sin(frame * 0.12) * 5, "#5cf4ff", 0.75); if (frame % 74 < 16) { const Q = mulberry(frame >> 2); for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x, l.y); let a = x, b = l.y; const s = k ? 1 : -1; for (let i = 0; i < 6; i++) { a += s * (4 + Q() * 8); b += (Q() - 0.4) * 14; ctx.lineTo(a, b); } ctx.strokeStyle = "#8ff4ff"; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1; ctx.stroke(); } } }
}
/* 두툼한 철교 바닥: 여덟 칸마다 받침 기둥, 깊이마다 다른 무늬 */
function deckTile(th, v, mask) {
  const [L, M, D] = th.blk, [t1, t2] = th.top, c = v % 8, dep = v >> 3, pier = c < 2, H = mix(L, "#ffffff", 0.35), DD = mix(D, NITE, 0.5), x0 = c === 0 ? 1.4 : 0, x1 = c === 1 ? 14.6 : 16;
  if (dep === 0) {
    px(0, 0, 16, 16, M); if (pier) { px(0, 0, 16, 16, mix(M, L, 0.35)); if (c === 0) { px(0, 0, 1.2, 16, NITE); px(1.2, 0, 1.2, 16, H); } else { px(14.8, 0, 1.2, 16, NITE); px(13.4, 0, 1.4, 16, D); } for (const y of [6, 9, 12]) { px(c ? 2 : 5, y, 9, 1.8, NITE); px(c ? 2.6 : 5.6, y + 0.5, 7.8, 0.9, "#ff8ad8"); } }
    else { px(0, 3.4, 16, 1.2, H); px(0, 4.6, 16, 3, mix(M, L, 0.4)); px(0, 7.6, 16, 1, D); px(0, 8.6, 16, 5.4, M); px(0, 13.6, 16, 2.4, D); if (c === 3 || c === 4 || c === 6) for (let i = 0; i < 3; i++) { px(2 + i * 5, 8.8, 2.4, 6, DD); px(2 + i * 5, 14, 2.4, 0.8, L); } else for (const x of [3, 11]) { px(x, 10, 2, 2, D); px(x, 10, 1.2, 1.2, H); } }
  } else if (dep === 1) {
    px(0, 0, 16, 16, pier ? mix(M, L, 0.15) : DD); if (pier) { px(0, 1, 16, 1, D); px(0, 2, 16, 1, L); if (c === 0) { px(0, 0, 1.2, 16, NITE); px(1.2, 2, 1.2, 14, L); } else { px(14.8, 0, 1.2, 16, NITE); px(13.4, 2, 1.4, 14, D); } disc(c ? 4 : 12, 8, 2.6); ctx.fillStyle = NITE; ctx.fill(); disc(c ? 4 : 12, 8, 1.7); ctx.fillStyle = t1; ctx.fill(); px(0, 13, 16, 1, D); }
    else { px(0, 1.4, 16, 4.4, D); px(0, 2, 16, 2.6, M); px(0, 2.4, 16, 0.9, L); if (c === 4) { px(3, 0.6, 5, 6, NITE); px(3.8, 1.2, 3.4, 4.8, L); } px(0, 9, 16, 1, mix(D, M, 0.5)); if (c % 2) { px(4, 11, 8, 3, NITE); px(5, 11.8, 6, 1.4, c === 5 ? "#5cf4ff" : "#ffd52e"); } }
  } else {
    px(0, 0, 16, 16, DD); if (pier) { px(x0, 0, x1 - x0, 16, M); px(x0, 0, 1.2, 16, L); px(x0, dep % 2 ? 7 : 12, x1 - x0, 1, D); px(x0, dep % 2 ? 8 : 13, x1 - x0, 1, L); } else { const q = c % 3; px(1.5, 0, 6, 16, NITE); px(2, 0, 5, 16, q ? TEAL[2] : WINE[2]); px(3, 0, 2.6, 16, q ? TEAL[1] : WINE[1]); px(3.4, 0, 0.9, 16, q ? TEAL[0] : WINE[0]); px(9, 0, 5.5, 16, D); px(10, 0, 2.6, 16, M); px(10.3, 0, 0.9, 16, L); if (dep % 2) { px(1, 6, 7, 3, NITE); px(1.4, 6.6, 6.2, 1.6, L); px(8.6, 11, 6.4, 3, NITE); px(9, 11.6, 5.6, 1.6, L); } }
  }
  if (!(mask & 1)) { px(0, -2, 16, 5.4, NITE); px(0, -1.4, 16, 3.8, t2); px(0, -1.4, 16, 1.3, mix(t1, "#ffffff", 0.45)); px(0, 1.4, 16, 1, mix(t2, NITE, 0.45)); if (c % 4 === 2) { px(3, -0.6, 10, 1.8, NITE); px(4, -0.4, 8, 1.2, "#eaffff"); } }
  if (!(mask & 8)) { px(0, 0, 1, 16, NITE); px(1, 0, 1.2, 16, H); } if (!(mask & 2)) { px(15, 0, 1, 16, NITE); px(13.6, 0, 1.4, 16, D); } if (!(mask & 4)) { px(0, 14.8, 16, 1.2, NITE); px(0, 13.6, 16, 1.2, DD); }
}

/* ============ 넓은 화면: 양옆에 주인공과 이번 보스 그림 ============ */
let sideKey = "";
function drawSides() {
  const L = document.getElementById("sideL"), R = document.getElementById("sideR"); if (!L || !L.offsetWidth) return;
  const D = state === "select" ? BOSSES[selIdx] || FINAL : (state === "title" || state === "dex" || state === "deco" || state === "settings" || state === "story" || !curDef || curDef.practice || rush >= 0) ? FINAL : curDef, h = Math.round(L.offsetHeight * Math.min(2, devicePixelRatio || 1)), w = Math.round(L.offsetWidth * Math.min(2, devicePixelRatio || 1)), key = [D.id, HERO.id, save.skin, save.wear, partN(save.wear), ART_N, h, w].join();
  if (key === sideKey) return; sideKey = key; const u = 300, s = h / u, W = w / s;
  const bg = (col, dir) => { const g = ctx.createLinearGradient(0, 0, 0, u); g.addColorStop(0, dark(col, 0.72)); g.addColorStop(0.55, dark(col, 0.3)); g.addColorStop(1, dark(col, 0.75)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, u); for (let i = -4; i < 12; i++) { poly([[-20, i * 40], [W + 20, i * 40 - dir * 50], [W + 20, i * 40 - dir * 50 + 15], [-20, i * 40 + 15]]); ctx.fillStyle = rgba(lite(col, 0.3), 0.16); ctx.fill(); } star(W / 2, 120, 70, 32); ctx.fillStyle = rgba(lite(col, 0.5), 0.2); ctx.fill(); };
  const name = (t, col) => { ctx.font = '26px "Do Hyeon", sans-serif'; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.strokeStyle = "#150d30"; ctx.lineWidth = 6; ctx.strokeText(t, W / 2, u - 14); ctx.fillStyle = lite(col, 0.55); ctx.fillText(t, W / 2, u - 14); };
  for (const [c, fn] of [[L, () => { const col = HERO.col; bg(col, 1); if (!(AR.full ? armorArt(AR.set, W * 0.5, u + 70, 356) : heroArt(W * 0.5, u - 34, Math.min(250, W * 1.7)))) drawHero({ face: 1, weapon: "buster", charge: 0, shootAnim: 0, muzzle: 0, pose: "idle", t: 0 }, W / 2, u - 40, 5.4); name(AR.full ? ARMORS[AR.set].name : HERO.name, col); }], [R, () => { bg(D.col, -1); const [dx, , q] = PORT[D.art], z = Math.min(4.6, W / 34) * (D.final ? 0.98 : 1.12) * (q / 1.32); drawBossArt(D.art, W / 2 - dx, u - 46, -1, z, { t: 40 }); name(D.name, D.col); }]]) { c.width = w; c.height = h; const old = ctx; ctx = c.getContext("2d"); ctx.save(); ctx.scale(s, s); fn(); ctx.restore(); ctx = old; }
}
