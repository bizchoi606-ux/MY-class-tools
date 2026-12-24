/* ============ 박자 시계: 지금 나오는 음악에 맞춰 흘러요. 소리를 꺼도 같은 빠르기로 가요 ============ */
Object.assign(SONGS, {
  music: M(5011, 120, "major", 60, [0, 5, 3, 4], [3, 4, 0, 5], { drum: "four", bass: "octave", lead: "bell", lead2: "string", soft: "organ", arp: "wave", lift: 0 }),
  boss_music: M(5101, 138, "harm", 57, [0, 3, 0, 4], [5, 3, 0, 4], { drum: "march", bass: "drive", lead: "organ", lead2: "brass", soft: "string", arp: "up", heavy: true }),
});
let beatF = 0, beatHit = false; const PADS = { x: [8, 0, 4], y: [8, 4, 4], q: [4, 0, 2], w: [4, 2, 2] }; // [몇 박마다, 언제부터, 몇 박 동안]
const bpmNow = () => (Music.song ? Music.song.bpm : 120) * (Music.heat ? Music.rate || 1.08 : 1), beatLen = () => 3600 / bpmNow();
let beatErr = 0;
function tickBeat() {
  let d = bpmNow() / 3600; const o = Math.floor(beatF);
  if (actx && Music.song && actx.state === "running" && vol.m > 0 && !muted) { const m = (Music.step - (Music.next - actx.currentTime) * bpmNow() / 15) / 4, e = ((m - beatF + 4) % 8 + 8) % 8 - 4; beatErr = e; d *= 1 + clamp(e * 2, -0.5, 0.5); } // 음악과 어긋나면 조금씩 맞춰요
  beatF += d; beatHit = Math.floor(beatF) !== o;
}
const beatOff = () => Math.abs(beatF - Math.round(beatF)); // 박자에서 얼마나 벗어났나 (0이면 딱!)
const padPos = c => { const [n, s] = PADS[c]; return ((beatF - s) % n + n) % n; };
const padOn = c => { const [n, , l] = PADS[c], p = padPos(c); return p < l + [0.7, 0.45, 0.2][save.diff] || p > n - 0.3; };
const beatBeam = b => { const p = ((beatF + (b.phase % 2) * 2) % 4 + 4) % 4; return p < 1.5 ? 10 : p > 3 ? 150 : 100; };

function noteG(x, y, r, c, two) { // 음표 하나 (two: 꼬리가 이어진 두 개)
  ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.7, r * 0.26);
  for (const k of two ? [-1, 1] : [0]) { ctx.save(); ctx.translate(x + k * r * 0.9, y + r * 0.7); ctx.rotate(-0.35); disc(0, 0, r * 0.62, r * 0.46); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(x + k * r * 0.9 + r * 0.5, y + r * 0.6); ctx.lineTo(x + k * r * 0.9 + r * 0.5, y - r); ctx.stroke(); }
  ctx.lineWidth = Math.max(1, r * 0.45); ctx.beginPath(); if (two) { ctx.moveTo(x - r * 0.4, y - r); ctx.lineTo(x + r * 1.5, y - r); } else { ctx.moveTo(x + r * 0.5, y - r * 0.9); ctx.quadraticCurveTo(x + r * 1.3, y - r * 0.5, x + r * 1.05, y + r * 0.1); } ctx.stroke();
}
const PADC = { x: "#5cc8ff", y: "#ff8ad8", q: "#ffd34d", w: "#8affa0" };
function drawPad(c, x, y, tx, ty) {
  const [n, , l] = PADS[c], p = padPos(c), on = padOn(c), col = PADC[c], left = l - p, warn = on && left < 1 && p < n - 0.3, L = map[ty][tx - 1] !== c, R = map[ty][tx + 1] !== c, up = n - p, soon = !on && up < 1.3, b = beatF % 1, hop = on ? Math.max(0, 0.25 - b) * 6 : 0;
  ctx.save(); if (!on) ctx.globalAlpha = soon ? 0.55 : 0.28; else if (warn && (frame >> 2) % 2) ctx.globalAlpha = 0.5;
  const X = x + (L ? 0.5 : 0), W = 16.05 - (L ? 0.5 : 0) - (R ? 0.5 : 0);
  if (on && ART.pd_key) { padGlow(x, y + 4, tx, ty, L, 13 + hop * 5, col, 0.35 + hop * 0.2); padPic("pd_key", x, y - 0.75, tx, L, R, "xyqw".indexOf(c) * 48, 48); }
  else if (on) { ctx.fillStyle = INK; ctx.fillRect(X - (L ? 0.9 : 0), y - 1, W + (L ? 0.9 : 0) + (R ? 0.9 : 0), 9.6); ctx.fillStyle = "#fffdf4"; ctx.fillRect(X, y, W, 4); ctx.fillStyle = col; ctx.fillRect(X, y + 2.6, W, 5); ctx.fillStyle = dark(col, 0.4); ctx.fillRect(X, y + 6.2, W, 1.4); ctx.fillStyle = INK; ctx.fillRect(x + 7.6, y, 0.8, 2.6); glow(x + 8, y + 4, 13 + hop * 5, col, 0.35 + hop * 0.2); }
  else { ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([2.5, 2.5]); ctx.beginPath(); ctx.moveTo(X, y + 0.5); ctx.lineTo(X + W, y + 0.5); ctx.moveTo(X, y + 7.5); ctx.lineTo(X + W, y + 7.5); ctx.stroke(); ctx.setLineDash([]); if (soon) { ctx.fillStyle = rgba(col, 0.6); ctx.fillRect(X, y + 0.5, W * (1.3 - up) / 1.3, 7); } }
  ctx.restore();
  if (!L && !R && on) { const k = Math.ceil(clamp(left, 0, l)); for (let i = 0; i < l; i++) { disc(x + 8 + (i - (l - 1) / 2) * 5, y - 6 - (i === l - k ? hop : 0), 1.5); ctx.fillStyle = i >= l - k ? "#ffffff" : "rgba(12,6,32,0.6)"; ctx.fill(); } } // 남은 박자
  if (!L && !R && !on) noteG(x + 7, y - 7, 3.4, rgba(col, 0.5));
}
function drawSoundBeam(b, x) { // 박자에 맞춰 울리는 소리 기둥
  if (b.on) { const k = 1 - beatF % 1; for (let i = 0; i < 6; i++) glow(x + 4, 14 + i * 36, 24 + k * 6, "#ffb52e", 0.5); ctx.fillStyle = "#ffc93c"; ctx.fillRect(x + 0.6, 6, 6.8, 187); ctx.fillStyle = "#fff8d8"; ctx.fillRect(x + 2.6, 6, 2.8, 187); ctx.strokeStyle = "#fff3bd"; ctx.lineWidth = 1.1; for (let i = 0; i < 7; i++) { const y = (i * 28 + frame * 2.4) % 190 + 4; disc(x + 4, y, 7 + k * 3, 2.4); ctx.stroke(); } }
  else if (b.warn) { ctx.fillStyle = rgba("#ffc93c", (frame >> 2) % 2 ? 0.4 : 0.14); ctx.fillRect(x + 1.6, 8, 4.8, 184); }
}
/* 바닥 윗면은 피아노 건반. 밟은 건반은 쏙 들어가며 빛나요 */
const BLK = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0], KCOL = ["#ff6a7a", "#ff9a3c", "#ffd34d", "#7ae05a", "#4fd8ff", "#5f8aff", "#c07aff"];
function keyTop(x, y, tx, ty) {
  const p = player, foot = p && p.onGround && Math.abs(p.y + p.h - ty * 16) < 1.5; ctx.fillStyle = INK; ctx.fillRect(x, y - 1.8, 16.05, 7);
  for (const k of [0, 1]) { const X = x + k * 8, wx = tx * 16 + k * 8, on = foot && p.x + 6 >= wx && p.x + 6 < wx + 8, i = tx * 2 + k; if (on) glow(X + 4, y, 13, KCOL[i % 7], 0.9); ctx.fillStyle = on ? lite(KCOL[i % 7], 0.35) : "#f6f2e4"; ctx.fillRect(X + 0.4, y - 1 + (on ? 0.8 : 0), 7.2, 5.2); ctx.fillStyle = on ? KCOL[i % 7] : "#b8b0c4"; ctx.fillRect(X + 0.4, y + 3.1, 7.2, 1.2); }
  for (const k of [0, 1]) if (BLK[(tx * 2 + k) % 16]) { ctx.fillStyle = "#1a1634"; ctx.fillRect(x + k * 8 + 5.4, y - 1, 5, 2.9); ctx.fillStyle = "#4a4470"; ctx.fillRect(x + k * 8 + 6, y - 0.8, 3.6, 0.7); }
}
/* 화면 위 박자 불빛: 앞 네 박은 파랑, 뒤 네 박은 분홍 */
function drawBeatHud() {
  if (stage && stage.th.mix && player) mixMe();
  if (!stage || !stage.th.beat || state === "menu") return; const n = ((Math.floor(beatF) % 8) + 8) % 8, k = 1 - beatF % 1; ctx.save(); ctx.translate(0, 16);
  rrect(121, 6, 82, 13, 6.5); ctx.fillStyle = "rgba(10,6,36,0.72)"; ctx.fill(); ctx.strokeStyle = beatOff() < 0.16 ? "#ffe9a8" : "#5a5a9a"; ctx.lineWidth = 1; ctx.stroke();
  for (let i = 0; i < 8; i++) { const x = 128.5 + i * 9.7, on = i === n, c = i < 4 ? PADC.x : PADC.y; if (on) glow(x, 12.5, 9, c, k); disc(x, 12.5, on ? 2.6 + k * 1.4 : i % 4 ? 2 : 2.6); ctx.fillStyle = on ? "#ffffff" : rgba(c, 0.55); ctx.fill(); }
  ctx.restore();
}
function piano(i, v) { if (!actx || !AU || muted || actx.state !== "running") return; const f = midi(60 + [0, 2, 4, 5, 7, 9, 11, 12][i % 8]), t = actx.currentTime; voice(AU, t, { w: "triangle", f, d: 0.7, v: v || 0.12, rev: 0.4 }); voice(AU, t, { f: f * 2, d: 0.3, v: 0.05 }); }
