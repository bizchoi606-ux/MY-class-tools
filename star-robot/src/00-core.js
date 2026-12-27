/* ============ 기본 설정 ============ */
const SW = 256, SH = 224, TILE = 16, ROWS = 14, RS = 3;
let SC = 4, LITE = 0; // LITE: 느린 기기에서 저절로 켜지는 가벼운 그리기 (1, 2)
const scr = document.getElementById("game");
const mainCtx = scr.getContext("2d", { alpha: false }); // 뒤가 비치지 않는 화면이라고 알려 주면 겹쳐 그리는 일이 줄어요
let ctx = mainCtx;
const FONT = '"Do Hyeon", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU = Math.PI * 2;
/* 미리 그려 두는 그림(캐시)들. 폰은 그래픽 메모리가 모자라면 이런 그림을 말없이 지워 버려요.
   그러면 배경이 비어서 잔상이 남고 바닥이 사라지니까, 너무 쌓이지 않게 하고 지워지면 다시 그려요 */
const DUMPS = [], onDump = fn => { DUMPS.push(fn); }; let dumpN = 0;
const freeCv = c => { if (c instanceof HTMLCanvasElement) c.width = c.height = 0; }; // 메모리를 바로 돌려줘요
function dumpCaches() { dumpN++; for (const fn of DUMPS) fn(); }
const spareCv = document.createElement("canvas"); spareCv.width = spareCv.height = 1; const spareG = spareCv.getContext("2d") || mainCtx; // 메모리가 모자랄 때 대신 쓸 칸. 시작할 때 미리 마련해 둬요
let nullAt = -9999, badAt = 0;
const newCv = (w, h, o) => {
  const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); let g = c.getContext("2d", o);
  if (!g && performance.now() - nullAt > 2000) { nullAt = performance.now(); dumpCaches(); g = c.getContext("2d", o); } // 새 그림칸을 못 만들면 쌓인 것을 비우고 한 번 더
  if (!g) { c.getContext = () => spareG; c.bad = true; if (!badAt) badAt = setTimeout(() => { badAt = 0; dumpCaches(); }, 1500); }
  return c;
};
const mk = (w, h) => newCv(Math.ceil(w), Math.ceil(h));
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* VW: 지금 보이는 게임 세계의 너비. 컴퓨터는 256, 폰은 세로면 좁게(크게 보임) 가로면 넓게.
   글자판·메뉴는 언제나 256×224 자리에 그린 다음 UI 변환으로 화면에 맞춰요. */
let VW = SW, UIK = 1, TF = { x: 0, y: 0, k: 1 };
let booted = false, resized = false; // 크기를 바꾸면 화면이 까맣게 비어요. 바로 다시 그려야 깜빡이지 않아요
function setRes(n) { SC = n; scr.width = Math.round(VW * n); scr.height = SH * n; resized = true; }
function setView(w) { w = Math.round(clamp(w, 204, 400) / 2) * 2; if (w === VW) return; VW = w; UIK = Math.min(1, VW / SW); setRes(SC); }
/* ax, ay: 0 왼쪽/위, 0.5 가운데, 1 오른쪽/아래에 붙이기 */
function inUI(ax, ay, fn) { const o = TF, k = UIK, x = (VW - SW * k) * ax, y = (SH - SH * k) * ay; TF = { x, y, k }; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); TF = o; }
function full() { ctx.fillRect(-TF.x / TF.k - 2, -TF.y / TF.k - 2, VW / TF.k + 4, SH / TF.k + 4); } // 화면 전체 칠하기
const SC0 = navigator.deviceMemory && navigator.deviceMemory <= 4 ? 3 : 4; // 메모리가 작은 기기는 조금 가볍게 시작해요
setRes(SC0);

/* 다른 캔버스에 그리기 (배경·타일을 미리 그려 둘 때) */
function onCanvas(c, scale, fn) { const old = ctx; ctx = c.getContext("2d"); ctx.save(); ctx.scale(scale, scale); fn(); ctx.restore(); ctx = old; }

/* 색 섞기 */
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixCache = {};
function mix(a, b, t) {
  const k = a + b + t; if (mixCache[k]) return mixCache[k];
  const A = hex(a), B = hex(b);
  return (mixCache[k] = "#" + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, "0")).join(""));
}
const lite = (c, t) => mix(c, "#ffffff", t), dark = (c, t) => mix(c, "#0c0620", t);
const rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };

/* 글자는 맨 위에 또렷하게 */
let texts = [];
function T(s, x, y, o) { texts.push([String(s), x * TF.k + TF.x, y * TF.k + TF.y, o || {}, TF.k]); }
function flushText() {
  mainCtx.textBaseline = "top"; mainCtx.lineJoin = "round";
  const disp = scr.clientWidth / VW || 3;
  for (const [s, x, y, o, k] of texts) {
    let px = Math.max((o.size || 9) * k, 9 / disp) * SC, mx = o.max && o.max * k * SC;
    mainCtx.font = `${px}px ${FONT}`;
    if (mx) { const w = mainCtx.measureText(s).width; if (w > mx) { px *= mx / w; mainCtx.font = `${px}px ${FONT}`; } }
    mainCtx.textAlign = o.align || "left";
    mainCtx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    mainCtx.strokeStyle = o.ink || "#0c0620"; mainCtx.lineWidth = Math.max(2, px * (o.lw || 0.16));
    mainCtx.strokeText(s, x * SC, y * SC);
    mainCtx.fillStyle = o.color || "#ffffff"; mainCtx.fillText(s, x * SC, y * SC);
  }
  mainCtx.globalAlpha = 1; texts = [];
}

/* ============ 매끈한 그림 도구 ============
   모든 캐릭터는 도형(파트)을 겹쳐서 그려요. OV가 정해지면 전부 그 색 실루엣이 돼요 (번쩍임, 도감 그림자). */
const INK = "#150d30";
let OV = null, BONES = false, FLAT = false;
/* 딱 끊어지는 명암 3단: 밝음 / 기본 / 그늘 */
function cel(c, x0, y0, x1, y1) {
  if (OV) return OV; if (FLAT) return c[1];
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, c[0]); g.addColorStop(0.3, c[0]); g.addColorStop(0.34, c[1]);
  g.addColorStop(0.64, c[1]); g.addColorStop(0.68, c[2]); g.addColorStop(1, c[2]);
  return g;
}
const tri = c => [lite(c, 0.38), c, dark(c, 0.34)];
function paint(fill, lw, ink) {
  if (lw !== 0) { ctx.strokeStyle = OV || ink || INK; ctx.lineWidth = (lw || 1.5); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); }
  ctx.fillStyle = OV || fill; ctx.fill();
}
/* 점들을 지나는 부드러운 닫힌 곡선 */
function blob(pts, k) {
  const n = pts.length, s = k === undefined ? 0.17 : k;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a = p1[2] ? 0 : s, b = p2[2] ? 0 : s; // 세 번째 값이 1이면 뾰족한 모서리
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * a, p1[1] + (p2[1] - p0[1]) * a, p2[0] - (p3[0] - p1[0]) * b, p2[1] - (p3[1] - p1[1]) * b, p2[0], p2[1]);
  }
  ctx.closePath();
}
function poly(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function disc(x, y, r, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, r), Math.max(0.01, ry === undefined ? r : ry), 0, 0, TAU); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function star(x, y, R, r, n, rot) {
  ctx.beginPath(); n = n || 5; rot = rot === undefined ? -Math.PI / 2 : rot;
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath();
}
/* 끝으로 갈수록 가늘어지는 팔다리 */
function limb(x1, y1, x2, y2, w1, w2, fill, lw) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2); ctx.arc(x2, y2, w2, a - Math.PI / 2, a + Math.PI / 2); ctx.closePath();
  paint(fill, lw);
}
function at(x, y, rot, fn, sx, sy) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== undefined) ctx.scale(sx, sy === undefined ? sx : sy); fn(); ctx.restore(); }
/* 관절 두 개짜리 팔다리: 끝점을 정하면 무릎/팔꿈치 위치를 계산 */
function ik(x1, y1, x2, y2, l1, l2, bend) {
  let dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 0.001;
  const m = l1 + l2 - 0.02; if (d > m) { x2 = x1 + dx / d * m; y2 = y1 + dy / d * m; dx = x2 - x1; dy = y2 - y1; d = m; }
  d = Math.max(d, Math.abs(l1 - l2) + 0.02);
  const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const t = a + Math.acos(c) * bend;
  return { kx: x1 + Math.cos(t) * l1, ky: y1 + Math.sin(t) * l1, x: x2, y: y2 };
}
/* 부드러운 빛 (미리 만들어 두고 겹쳐 그림) */
const glowCache = {}; onDump(() => { for (const k in glowCache) { freeCv(glowCache[k]); delete glowCache[k]; } });
function glow(x, y, r, color, a) {
  if (OV || (LITE && (r < (LITE > 1 ? 22 : 13) || (LITE > 1 && a < 0.5)))) return;
  let c = glowCache[color];
  if (!c) { c = glowCache[color] = mk(64, 64); const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, rgba(color, 1)); q.addColorStop(0.35, rgba(color, 0.42)); q.addColorStop(1, rgba(color, 0)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const o = ctx.globalCompositeOperation, al = ctx.globalAlpha;
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = al * (a === undefined ? 1 : a);
  ctx.drawImage(c, x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = o; ctx.globalAlpha = al;
}
