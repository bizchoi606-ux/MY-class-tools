/* ============ 섬마다 다른 발판 규칙 ============
   과학 온도 단추, 영어 IN·OUT, 수학 분수, 사회 밀물·썰물, 국어 붓길, 도덕 저울. 음악 박자 발판은 52-beat.js에 있어요 */
let isl = {}; const TRIO = { pan: 1, canvas: 1, track: 1 }; const PADT = () => stage.th.mix || stage.th.beat || stage.th.pads, easeD = () => [1, 0.5, 0][save.diff];
/* 시계탑에서는 칸마다 규칙이 달라요. 지금 볼 칸의 규칙으로 바꿔 끼워요 */
function mixAt(tx) { const th = stage.th; if (!th.mix) return -1; const i = isl.rule[tx] === undefined ? -1 : isl.rule[tx], k = i < 0 ? "" : PERIOD[i][2]; th.beat = k === "beat"; th.pads = !k || k === "beat" || k === "scale" ? null : k; return i; }
const mixMe = () => mixAt(Math.floor((player.x + 6) / 16));
function islReset(def) { isl = { rule: def && THEMES[def.theme].mix ? mixRule(def) : [], per: -1, temp: 0, out: 0, btns: [], scales: [], strokes: null, vents: null, paint: {}, tT: 0, jT: 0 }; }
const TIDE = 380, tideL = f => { const q = ((f % TIDE) + TIDE) % TIDE; return q < 100 ? 0 : q < 190 ? (q - 100) / 90 : q < 290 ? 1 : 1 - (q - 290) / 90; }; // 0 썰물, 1 밀물
const FRQ = [["1", 4, 130], ["1/2", 2, 85], ["1/4", 1, 60], ["1/2", 2, 50]], FRT = 325;
function fracAt(tx, c, f) { let q = (((f + (tx - "xyqw".indexOf(c)) * 23) % FRT) + FRT) % FRT; for (const [n, k, l] of FRQ) { if (q < l) return { n, k, left: l - q }; q -= l; } return { n: "1", k: 4, left: 1 }; }
/* 지금(dt 뒤에) 밟을 수 있는 발판인가 */
function padOk(c, tx, ty, dt) {
  const f = frame + (dt || 0), e = easeD(); if (tx || ty) mixAt(tx);
  switch (stage.th.pads) {
    case "pan": case "canvas": case "track": return trioPad(c, tx, ty, f);
    case "temp": return c === "q" ? true : c === "x" ? isl.temp < 0 : isl.temp > 0;
    case "inout": return c === "x" ? !isl.out : !!isl.out;
    case "frac": { const i = "xyqw".indexOf(c), a = fracAt(tx, c, f), b = e ? fracAt(tx, c, f - 14 * e) : a; return i < Math.max(a.k, b.k); }
    case "tide": return c === "x" ? tideL(f) < 0.76 + e * 0.12 : tideL(f) > 0.24 - e * 0.12;
    case "brush": return c === "x" && f - (isl.paint[tx + "," + ty] || -999) < 150 + e * 50;
  }
  return padOn(c);
}
function mapRuns(ch) { const l = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < stage.W; x++) if (map[y][x] === ch && map[y][x - 1] !== ch) { let n = 1; while (map[y][x + n] === ch) n++; stage.th.mix && isl.rule[x] !== isl.per || l.push({ tx: x, ty: y, n, x0: x * TILE, x1: (x + n) * TILE, bx: null }); } return l; }
function isleSpawn(c, x, y) {
  if (c === "H" || c === "L") isl.btns.push({ k: c, x, y, t: 0 });
  if (c === "K") { const s = { x: x + 8, y, amp: 24, d: 0 }; if (tileAt(Math.floor(x / 16) + 5, 6) === "#") s.amp = 28; s.L = mv(s.x - 60, y, 48, { sc: s }); s.R = mv(s.x + 12, y, 48, { sc: s }); isl.scales.push(s); }
}
function isleJump() { mixMe(); if (stage.th.pads !== "inout") return; isl.out ^= 1; isl.jT = 16; }
function isleStep() {
  const p = player, th = stage.th; if (th.mix) { const i = mixMe(); if (i >= 0 && i !== isl.per) { isl.per = i; isl.runs = isl.strokes = isl.vents = null; if (state === "play") { const b = BOSSES.find(q => q.id === PERIOD[i][0]); say(`${i + 1}교시 ${b.sub}!`, lite(b.col, 0.35)); sfx.check(); } } if (th.pads !== "track") p.boost = 0; if (isl.temp && th.pads !== "temp") isl.temp = 0; }
  if (isl.jT > 0) isl.jT--; if (isl.tT > 0) isl.tT--;
  quizStep(); if (TRIO[th.pads]) { trioStep(); return; }
  if (th.pads === "tide") seaStep(p);
  for (const b of isl.btns) { if (b.t > 0) b.t--; const want = b.k === "H" ? 1 : -1; if (isl.temp !== want && overlap({ x: b.x, y: b.y + 6, w: 16, h: 10 }, p)) { isl.temp = want; isl.tT = 40; b.t = 14; shake = 6; shockRing(b.x + 8, b.y + 8, want > 0 ? "#ff7a3a" : "#8fe0ff", 90); (want > 0 ? sfx.fire : sfx.ice)(); say(want > 0 ? "뜨거워졌다! 얼음은 증기로" : "차가워졌다! 물이 얼음으로", want > 0 ? "#ffb08a" : "#a8f0ff"); } }
  if (th.pads === "temp") {
    if (!isl.vents) isl.vents = mapRuns("q"); if (isl.temp > 0) for (const v of isl.vents) if (p.x + 6 > v.x0 + 2 && p.x + 6 < v.x1 - 2 && p.y + p.h <= v.ty * TILE + 2 && p.stun <= 0) { p.vy = Math.max(p.vy - 0.62, p.y > 40 ? -3 : p.y > 30 ? -0.2 : 0.6); p.airDash = airDashes(); }
  }
  if (th.pads === "brush") {
    if (!isl.strokes) isl.strokes = mapRuns("x");
    for (const s of isl.strokes) {
      if (s.bx !== null && p.x + 12 < s.x0 && p.onGround && s.bx > s.x0 + 60) s.bx = null; if (p.x < s.x0 - 60 || p.x > s.x1 + 20) { if (p.x < s.x0 - 60) s.bx = null; continue; }
      if (s.bx === null) { s.bx = s.x0 - 4; sfx.wind(); } const b0 = s.bx; if (s.bx < s.x1 && s.bx < p.x + 104) s.bx += 1.75; for (let t = Math.floor(b0 / TILE); t <= Math.floor(s.bx / TILE); t++) if (t >= s.tx && t < s.tx + s.n && s.bx > b0) isl.paint[t + "," + s.ty] = frame;
      if (s.bx >= s.x1 && p.onGround && p.x < s.x0 - 8) s.bx = null; if (s.bx > b0 && frame % 4 === 0) burst(s.bx, s.ty * TILE + 2, "#3a4070", 1, 1);
    }
  }
  for (const s of isl.scales) {
    const o = s.d, l = p.mover === s.L, r = p.mover === s.R; s.d = clamp(l ? s.d + 0.75 : r ? s.d - 0.75 : s.d - Math.sign(s.d) * Math.min(Math.abs(s.d), 0.32), -s.amp, s.amp); const v = s.d - o;
    s.L.y += v; s.R.y -= v; s.L.dy = v; s.R.dy = -v; if (l) p.y += v; if (r) p.y -= v; if ((l || r) && Math.abs(v) > 0.1 && frame % 16 === 0) sfx.ding && frame % 48 === 0 && sfx.ding();
  }
}

/* ---------- 발판 그리기 ---------- */
const edgeL = (tx, ty) => !PADS[tileAt(tx - 1, ty)], edgeR = (tx, ty) => !PADS[tileAt(tx + 1, ty)];
function ghost(x, y, w, h, c) { ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.setLineDash([2.5, 2.5]); ctx.strokeRect(x + 0.6, y + 0.6, w - 1.2, h); ctx.setLineDash([]); }
function drawIslePad(c, x, y, tx, ty) {
  const on = padOk(c, tx, ty); if (stage.th.beat) { drawPad(c, x, y, tx, ty); return; } const L = tileAt(tx - 1, ty) !== c, R = tileAt(tx + 1, ty) !== c, a0 = ctx.globalAlpha;
  if (TRIO[stage.th.pads]) { drawTrioPad(c, x, y, tx, ty, L, R); return; }
  const art = drawPadArt(c, x, y, tx, ty, L, R, on), K = stage.th.pads; if (art && K !== "inout" && K !== "frac") return;
  switch (K) {
    case "temp":
      if (c === "q") { ctx.fillStyle = INK; ctx.fillRect(x, y - 1, 16.05, 17); ctx.fillStyle = "#3a4a58"; ctx.fillRect(x, y, 16.05, 16); for (let i = 0; i < 4; i++) { ctx.fillStyle = isl.temp > 0 ? "#ff9a5a" : "#141c26"; ctx.fillRect(x + 1.5 + i * 4, y + 1.5, 2, 9); } if (L) { ctx.fillStyle = "#c8883c"; ctx.fillRect(x, y - 0.6, 1.8, 16); } if (R) { ctx.fillStyle = "#c8883c"; ctx.fillRect(x + 14.2, y - 0.6, 1.8, 16); } }
      else if (c === "x") {
        if (!on && ART.q_sea && ART.q_foam) { const u = (tx * 16) % 144, o = ctx.globalAlpha, K = ART.q_sea.width / 172, yy = y + 3 + Math.sin(frame * 0.08 + tx * 0.8) * 1.1; ctx.globalAlpha = o * 0.5; ctx.drawImage(ART.q_sea, u * K, 6, 16 * K, 74, x, yy, 16.05, 7.5); ctx.globalAlpha = o * 0.75; ctx.drawImage(ART.q_foam, u * K, 0, 16 * K, ART.q_foam.height, x, yy - 2.6, 16.05, 9); for (let i = 0; i < 2; i++) { const q = (frame * 0.5 + tx * 11 + i * 14) % 30; disc(x + 4 + i * 8, yy + 7 + q * 0.5, 1.3 * (1 - q / 30)); ctx.fillStyle = "#c8f6ff"; ctx.fill(); } ctx.globalAlpha = o; break; }
        if (!on) { ctx.fillStyle = "rgba(80,190,230,0.3)"; ctx.fillRect(x, y + 3 + Math.sin(frame * 0.08 + tx) * 1.2, 16.05, 6); ctx.fillStyle = "rgba(210,245,255,0.5)"; ctx.fillRect(x, y + 3 + Math.sin(frame * 0.08 + tx) * 1.2, 16.05, 1); break; }
        ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), y - 1, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 11); const g = ctx.createLinearGradient(0, y, 0, y + 10); g.addColorStop(0, "#ffffff"); g.addColorStop(0.3, "#b8ecff"); g.addColorStop(1, "#4fa8e0"); ctx.fillStyle = g; ctx.fillRect(x, y, 16.05, 9); ctx.fillStyle = "rgba(255,255,255,0.8)"; poly([[x + 3, y + 2], [x + 8, y + 2], [x + 4, y + 7], [x + 1, y + 7]]); ctx.fill(); poly([[x + 2 + (tx % 3) * 4, y + 9], [x + 7 + (tx % 3) * 4, y + 9], [x + 4 + (tx % 3) * 4, y + 15 + tx % 2 * 3]]); paint("#a8e4ff", 1); glow(x + 8, y + 4, 14, "#8fe0ff", 0.3);
      } else {
        const h = on ? 0 : 7; if (on) for (let i = 0; i < 3; i++) { const q = (frame * 0.6 + i * 9 + tx * 5) % 26; disc(x + 8 + Math.sin(q * 0.4 + i) * 3, y + 12 + q, 3 + q * 0.14); ctx.fillStyle = `rgba(255,255,255,${0.34 * (1 - q / 26)})`; ctx.fill(); }
        if (!on) ctx.globalAlpha = a0 * 0.35; ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), y - 1 + h, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 8); ctx.fillStyle = "#e8a860"; ctx.fillRect(x, y + h, 16.05, 2.4); ctx.fillStyle = "#b8683a"; ctx.fillRect(x, y + 2.4 + h, 16.05, 3.6); disc(x + 8, y + 3 + h, 1.2); ctx.fillStyle = "#ffe0a8"; ctx.fill(); if (on) glow(x + 8, y + 5, 14, "#ff9a5a", 0.35); ctx.globalAlpha = a0;
      } break;
    case "inout": {
      const col = c === "x" ? "#ff5a6a" : "#4f9aff", k = isl.jT / 16; if (art) { } else if (!on) { ctx.globalAlpha = a0 * 0.5; ghost(x + (L ? 0 : -1), y, 16 + (L ? 0 : 1) + (R ? 0 : 1), 8, col); ctx.globalAlpha = a0; }
      else { ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), y - 1, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 11); ctx.fillStyle = lite(col, 0.45); ctx.fillRect(x, y, 16.05, 3); ctx.fillStyle = col; ctx.fillRect(x, y + 2.4, 16.05, 4.6); ctx.fillStyle = dark(col, 0.4); ctx.fillRect(x, y + 7, 16.05, 2); glow(x + 8, y + 4, 13 + k * 14, col, 0.3 + k * 0.5); }
      if (tileAt(tx - 1, ty) === c && (R || tileAt(tx + 2, ty) === c && tileAt(tx - 2, ty) !== c)) T(c === "x" ? "IN" : "OUT", R && tileAt(tx - 2, ty) === c ? x - 8 : x + 8, y + (art ? 0.4 : 9), { size: art ? 7.5 : 9, align: "center", color: on ? "#ffffff" : lite(col, 0.3), alpha: on ? 1 : 0.6 }); break;
    }
    case "frac": {
      const q = fracAt(tx, c, frame), warn = on && q.left < 26 && (frame >> 2) % 2; if (art) { } else if (!on) { ctx.globalAlpha = a0 * 0.4; ghost(x, y, 16, 8, "#c8a8ff"); ctx.globalAlpha = a0; }
      else { if (warn && c !== "x") ctx.globalAlpha = a0 * 0.55; ctx.fillStyle = INK; ctx.fillRect(x - (c === "x" ? 1 : 0), y - 1, 17, 11); ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x + 0.4, y, 15.2, 3); ctx.fillStyle = "#a87aff"; ctx.fillRect(x + 0.4, y + 2.6, 15.2, 4); ctx.fillStyle = "#5a2fb4"; ctx.fillRect(x + 0.4, y + 6.4, 15.2, 2.4); glow(x + 8, y + 4, 13, "#a87aff", 0.35); ctx.globalAlpha = a0; }
      if (c === "x") { const w = q.k * 8; T(q.n, x + w, y - 15, { size: 11, align: "center", color: q.left < 26 ? "#ff9ab0" : "#ffe9a8" }); } break;
    }
    case "tide": {
      const lv = tideL(frame); if (c === "x") { ctx.globalAlpha = a0 * (on ? 1 : 0.45); blob([[x - (L ? 0 : 3), y + 1 + (L ? 3 : 0), 1], [x + 5, y - 0.4], [x + 11, y + 0.2], [x + 16 + (R ? 0 : 3), y + 1 + (R ? 3 : 0), 1], [x + 14 + (R ? 0 : 5), y + 20], [x + 2 - (L ? 0 : 5), y + 20]]); paint(cel(["#d8c8a0", "#8a7a68", "#4a4048"], x, y, x, y + 18), 1.3); ctx.fillStyle = "#5fae5a"; ctx.fillRect(x + 2, y, 12, 1.6); disc(x + 4 + tx % 3 * 4, y + 6, 1.4); ctx.fillStyle = "#f0e8d8"; ctx.fill(); ctx.globalAlpha = a0; }
      else { const dy = on ? Math.sin(frame * 0.06) * 0.6 : clamp((1 - lv) * 26, 0, 26); ctx.globalAlpha = a0 * (on ? 1 : 0.55); const Y = y + dy; ctx.fillStyle = INK; ctx.fillRect(x - (L ? 1 : 0), Y - 1, 16.05 + (L ? 1 : 0) + (R ? 1 : 0), 4.6); ctx.fillStyle = "#f0c078"; ctx.fillRect(x, Y, 16.05, 2.8); poly([[x + (L ? 1 : 0), Y + 3], [x + 16.1 - (R ? 1 : 0), Y + 3], [x + 16.1 - (R ? 5 : 0), Y + 11], [x + (L ? 5 : 0), Y + 11]]); ctx.fillStyle = "#a8582f"; ctx.fill(); ctx.fillStyle = "#e8e4d8"; ctx.fillRect(x + (L ? 2 : 0), Y + 5, 16.05 - (L ? 2 : 0) - (R ? 2 : 0), 1.6); if (L) { ctx.fillStyle = INK; ctx.fillRect(x + 5, Y - 15, 1.8, 15); poly([[x + 7, Y - 15], [x + 16, Y - 9], [x + 7, Y - 5]]); paint("#ff6a5a", 1.1); } ctx.globalAlpha = a0; } break;
    }
    case "brush": {
      if (c === "y") { ctx.globalAlpha = a0 * (0.34 + 0.06 * Math.sin(frame * 0.05 + tx)); blob([[x - (L ? -1 : 2), y + 2, 1], [x + 8, y + 0.4], [x + 16 + (R ? -1 : 2), y + 2, 1], [x + 16 + (R ? -2 : 2), y + 6, 1], [x + 8, y + 8], [x + (L ? 2 : -2), y + 6, 1]]); ctx.fillStyle = "#b8c0e0"; ctx.fill(); ctx.globalAlpha = a0; break; }
      const age = frame - (isl.paint[tx + "," + ty] || -999), life = 150 + easeD() * 50; if (!on) { ctx.globalAlpha = a0 * 0.4; ghost(x, y + 1, 16, 5, "#c8d0ff"); ctx.globalAlpha = a0; break; }
      if (age > life - 34 && (frame >> 2) % 2) ctx.globalAlpha = a0 * 0.5; const j = (tx * 7) % 3; blob([[x - 2, y + 0.4, 1], [x + 8, y - 0.6], [x + 18, y + 0.4, 1], [x + 17, y + 7 + j], [x + 9, y + 8.6 - j], [x - 1, y + 7]]); paint("#1a1e42", 1.4, "#e8ecff"); ctx.fillStyle = "rgba(150,170,255,0.7)"; ctx.fillRect(x, y + 1, 16, 1.2); ctx.globalAlpha = a0; break;
    }
  }
}
function isleBrush(x, y, r) { at(x, y, r === undefined ? 0.35 : r, () => { if (ART.br_big) { ctx.imageSmoothingQuality = "medium"; ctx.drawImage(ART.br_big, -8.7, -67.4, 17.4, 70.8); return; } rrect(-3, -58, 6, 40, 2.6); paint(cel(["#e8a860", "#a8582f", "#5a2a20"], -3, 0, 3, 0), 1.4); rrect(-4, -22, 8, 6, 1.6); paint("#ffd34d", 1.2); blob([[-5, -16, 1], [5, -16, 1], [6, -8], [0, 3, 1], [-6, -8]]); paint(cel(["#5a628a", "#23284e", "#0e1028"], -5, -16, 5, 0), 1.4); }); }
/* 타일 뒤와 앞에 그리는 것: 바닷물, 증기, 저울대, 단추 */
function drawIsleBack() {
  const th = stage.th; if (isl.vents && isl.temp > 0) for (const v of isl.vents) { const x = v.x0 - cam.x, w = v.x1 - v.x0; if (x > VW || x + w < 0) continue; const g = ctx.createLinearGradient(0, 24, 0, 192); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,250,240,0.55)"); ctx.fillStyle = g; ctx.fillRect(x + 3, 24, w - 6, 168); for (let i = 0; i < 12; i++) { const q = (frame * 2.2 + i * 15) % 172; disc(x + w / 2 + Math.sin(q * 0.05 + i * 2) * w * 0.32, 192 - q, 4 + q * 0.04); ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - q / 172)})`; ctx.fill(); } }
  for (const s of isl.scales) { const x = s.x - cam.x; if (x < -90 || x > VW + 90) continue; const y = s.y - 74, a = Math.atan2(-s.d, 50); rrect(x - 3, y, 6, 140, 2); paint(cel(["#fff3c8", "#e8b84a", "#8a5a20"], x - 3, 0, x + 3, 0), 1.4); at(x, y, a, () => { rrect(-42, -2.4, 84, 4.8, 2.4); paint(cel(["#fff3c8", "#e8b84a", "#8a5a20"], 0, -3, 0, 3), 1.4); }); disc(x, y, 5); paint("#8ff0ff", 1.4); ctx.strokeStyle = "#e8d8a8"; ctx.lineWidth = 1; for (const [m, k] of [[s.L, -1], [s.R, 1]]) { const X = m.x + 24 - cam.x, tx = x + k * 40 * Math.cos(a), ty = y + k * 40 * Math.sin(a); ctx.beginPath(); for (const [lw, cc] of [[2.6, INK], [1.4, "#c8963c"], [0.6, "#fff3c8"]]) { ctx.strokeStyle = cc; ctx.lineWidth = lw; ctx.setLineDash(lw < 1 ? [2, 2.4] : []); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(X - 20, m.y); ctx.moveTo(tx, ty); ctx.lineTo(X + 20, m.y); ctx.stroke(); } ctx.setLineDash([]); disc(tx, ty, 2); paint("#ffe08a", 1); } }
}
function drawIsleFront() {
  if (!stage.th.mix) return isleFront(); const all = isl.btns, seen = new Set(); for (let tx = Math.max(0, Math.floor(cam.x / 16)); tx <= (cam.x + VW) / 16; tx++) { const i = isl.rule[tx]; if (i >= 0 && !seen.has(i)) { seen.add(i); mixAt(tx); isl.btns = all.filter(b => isl.rule[b.x >> 4] === i); isleFront(i); } } isl.btns = all; mixMe();
}
function isleFront(per) {
  const th = stage.th; if (th.pads === "pan") { isl.btns.forEach(drawSewBtn); return; }
  for (const b of isl.btns) { const x = b.x - cam.x + 8, y = b.y + 16, on = isl.temp === (b.k === "H" ? 1 : -1), c = b.k === "H" ? "#ff5a3a" : "#4fc8ff"; if (x < -20 || x > VW + 20) continue; glow(x, y - 6, on ? 12 : 22 + Math.sin(frame * 0.12) * 4, c, on ? 0.3 : 0.8); rrect(x - 9, y - 4, 18, 4, 1.4); paint("#5a6478", 1.3); rrect(x - 6.5, y - (on ? 6 : 10), 13, on ? 3 : 7, 2.4); paint(cel([lite(c, 0.6), c, dark(c, 0.4)], x, y - 10, x, y - 3), 1.3); if (!on) T(b.k === "H" ? "뜨겁게" : "차갑게", x, y - 24, { size: 8.5, align: "center", color: lite(c, 0.5) }); }
  if (th.pads === "tide") {
    const lv = tideL(frame); drawSea(per, lv);
    if (state === "play" && !cam.lock && !zoneOn()) inUI(1, 0, () => { const up = ((frame % TIDE) + TIDE) % TIDE; rrect(SW - 62, 23, 56, 14, 6); ctx.fillStyle = "rgba(8,16,44,0.7)"; ctx.fill(); seaGauge(SW - 58, 25, lv); T(up < 100 ? "썰물" : up < 190 ? "밀물 온다!" : up < 290 ? "밀물" : "물 빠진다!", SW - 27, 25, { size: 8.8, align: "center", color: up >= 100 && up < 190 || up >= 290 ? "#ffe14a" : "#d8f0ff" }); });
  }
  if (th.pads === "brush" && isl.strokes) for (const s of isl.strokes) if (s.bx !== null && s.bx < s.x1) isleBrush(s.bx - cam.x, s.ty * TILE + 4 + Math.sin(frame * 0.3) * 1.5);
}

/* ============ 섬마다 하나뿐인 장면 ============ */
const EVT2 = { final: ["졸업 시험! 열 과목, 한 문제씩!", "졸업 시험 통과! 이제 마지막이다!"], sci: ["실험 약품이 차오른다! 위로, 위로!", "실험실 탈출 성공!"], eng: ["상승 기류! 점프를 꾹 누르면 떠올라요", "Good job! 하늘 날기 성공!"], soc: ["지구본이 굴러와요! 앞만 보고 달려!", "지구 한 바퀴 성공!"], moral: ["양심의 등불 곁에서 멀어지지 마세요", "떳떳하게 빠져나왔다!"], kor: ["먹물 용 등에 타요! 붓은 미끄러져 피하기", "멋진 글 한 줄이 됐어요!"] };
const evt = z => EVT2[curDef.id] || EVT[z.kind], ANSN = 6;
const exam = () => curDef.final, ansN = () => exam() ? 10 : ANSN;
function pickAnswer(z) { if (exam()) { const b = BOSSES[z.r % 10], l = EXAMQ[b.id], [q, a, no] = l[Math.random() * l.length | 0]; z.q = { q, a, sub: b, L: [a, ...no].sort(() => Math.random() - 0.5) }; z.a0 = z.t; z.lim = [420, 340, 280][save.diff] - z.r * 5; return; } if (!z.bag || !z.bag.length) z.bag = MATHQ.slice().sort(() => Math.random() - 0.5); const [q, a, no] = z.bag.pop(); z.q = { q, a, L: [a, ...no].sort(() => Math.random() - 0.5) }; z.a0 = z.t; z.lim = [420, 340, 270][save.diff] - z.r * 10; }
function updAnswer(z) {
  const p = player; if (!z.q) { if (z.t < (exam() ? 120 : 50)) return; z.r = z.r || 0; pickAnswer(z); sfx.check(); } const q = z.t - z.a0, ok = z.q.L.indexOf(z.q.a), k = clamp(Math.floor((p.x + 6 - z.L) / 64), 0, 3);
  if (q === z.lim - 60 || q === z.lim - 30) sfx.tell(); if (q === z.lim) { if (exam()) revMark(z.q.sub.id, k === ok); sfx.big(); shake = 8; for (let i = 0; i < 4; i++) burst(z.L + i * 64 + 32, FL - 4, i === ok ? "#8affa0" : "#ff5a7a", 10, 3); if (k === ok) { piano(z.r, 0.14); piano(z.r + 2, 0.14); } }
  if (q >= z.lim && q < z.lim + 40 && k !== ok && p.y + p.h > FL - 84) hurtPlayer(3, p.x + 6 - p.face * 8);
  if (q >= z.lim + 70) { z.r++; if (z.r >= ansN()) { endZone(z); z.q = null; return; } pickAnswer(z); }
}
function drawAnswer(z) {
  const X = z.L - cam.x; if (!z.q) { inUI(0.5, 0, () => T("정답 발판 위에 서요!", SW / 2, 44, { size: 13, align: "center", color: "#ffe9a8" })); return; } const q = z.t - z.a0, ok = z.q.L.indexOf(z.q.a), done = q >= z.lim, left = z.lim - q, C = ["#ff6a7a", "#ffc93c", "#5fd86a", "#5f9aff"], k = clamp(Math.floor((player.x + 6 - z.L) / 64), 0, 3);
  z.q.L.forEach((s, i) => { const x = X + i * 64, c = C[i], on = i === k; const g = ctx.createLinearGradient(0, FL - 60, 0, FL); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, done ? (i === ok ? 0.7 : 0.1) : on ? 0.5 : 0.22)); ctx.fillStyle = g; ctx.fillRect(x + 1, FL - 60, 62, 60); ctx.fillStyle = INK; ctx.fillRect(x, FL - 3, 64, 8); ctx.fillStyle = done && i !== ok ? "#3a2a4a" : c; ctx.fillRect(x + 1.5, FL - 2, 61, 6); const lw = exam() ? 58 : 46; rrect(x + 32 - lw / 2, FL - 62, lw, 20, 6); ctx.fillStyle = done && i === ok ? "#1f7a4a" : "rgba(16,10,48,0.92)"; ctx.fill(); ctx.strokeStyle = on ? "#ffffff" : c; ctx.lineWidth = on ? 1.8 : 1.2; ctx.stroke(); T(s, x + 32, FL - 58, { size: 13, align: "center", color: done && i !== ok ? "#7a6a9a" : "#ffffff", max: lw - 4 });
    if (done && i !== ok && q < z.lim + 46) { const e = Math.min(1, (q - z.lim) / 5) * Math.min(1, (z.lim + 46 - q) / 8); for (let j = 0; j < 4; j++) { const h = (44 + (j * 13) % 20) * e; poly([[x + 4 + j * 15, FL], [x + 11 + j * 15, FL - h], [x + 18 + j * 15, FL]]); paint(cel(["#ffffff", "#c8a8ff", "#5a2fb4"], x, FL - 50, x, FL), 1.3); } glow(x + 32, FL - 20, 44, "#a87aff", 0.6 * e); } });
  inUI(0.5, 0, () => { const N = ansN(), B = exam() ? 104 : 62; rrect(SW / 2 - B, 32, B * 2, 34, 8); ctx.fillStyle = "rgba(16,10,48,0.92)"; ctx.fill(); ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 1.6; ctx.stroke(); if (exam()) { T(`${z.r + 1}교시 ${z.q.sub.sub}`, SW / 2, 21, { size: 9.5, align: "center", color: lite(z.q.sub.col, 0.4) }); T(done ? "정답: " + z.q.a : z.q.q, SW / 2, 38.5, { size: 13.5, align: "center", max: 200, color: done ? "#8affa0" : "#ffffff" }); } else T(done ? `${z.q.q}${z.q.q.includes("?") || z.q.q.includes("□") ? " → " : " = "}${z.q.a}` : z.q.q + (z.q.q.includes("?") || z.q.q.includes("□") ? "" : " = ?"), SW / 2, 37, { size: 16, align: "center", max: 116, color: done ? "#8affa0" : "#ffffff" }); const w = 108 * clamp(left / z.lim, 0, 1); ctx.fillStyle = left < 60 ? "#ff5a6a" : "#ffd34d"; ctx.fillRect(SW / 2 - 54, 59, w, 3); for (let i = 0; i < N; i++) { disc(SW / 2 + (i - (N - 1) / 2) * 10, 72, 3); ctx.fillStyle = i < z.r || (i === z.r && done) ? "#ffd34d" : "rgba(12,6,32,0.7)"; ctx.fill(); ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 0.8; ctx.stroke(); } });
}
function drawGlobe(z, x) { const r = 62, y = FL - r + 6; for (let i = 0; i < 5; i++) { disc(x - 40 - i * 16 + Math.sin(frame * 0.2 + i) * 4, FL - 6 - i % 2 * 5, 12 + i * 2); ctx.fillStyle = "rgba(220,190,140,0.4)"; ctx.fill(); } ctx.fillStyle = "#0b0620"; if (x > 60) { const g = ctx.createLinearGradient(0, 0, x - 50, 0); g.addColorStop(0, "rgba(8,6,30,0.8)"); g.addColorStop(1, "rgba(8,6,30,0)"); ctx.fillStyle = g; ctx.fillRect(-10, 0, x - 40, SH); } glow(x - r + 12, y, r * 1.5, "#5fb8ff", 0.5); const im = ART.b_turtle_9; if (im) at(x - r + 12, y + Math.sin(frame * 0.4) * 1.5, z.cx * 0.016, () => ctx.drawImage(im, -r, -r, r * 2, r * 2)); if (frame % 3 === 0) parts.push({ x: z.cx - 20, y: FL - 2, vx: rnd(-2, 1), vy: rnd(-3, -1), life: 20, max: 20, color: "#d8b888", size: 2.2 }); }
function hangBrush(x, s) { if (ART.br_big) { const X = x + s * 0.4; for (const [w, c] of [[2.6, INK], [1.6, "#a8242c"], [0.6, "#ff9a7a"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(w < 1 ? [2, 2] : []); ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(X, 40); ctx.stroke(); } ctx.setLineDash([]); at(X, 38, s * 0.012, () => { ctx.imageSmoothingQuality = "medium"; ctx.drawImage(ART.br_big, -15, -1, 30, 122); }); const q = (frame + x + cam.x) % 60; if (q > 26) { disc(X, 158 + (q - 26) * (q - 26) * 0.035, 1.1, 1.8); ctx.fillStyle = "#2c3a78"; ctx.fill(); } return; } ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + s * 0.4, 66); ctx.stroke(); ctx.strokeStyle = "#e8c878"; ctx.lineWidth = 1.4; ctx.stroke(); at(x + s * 0.4, 149, s * 0.02, () => { ctx.scale(1.7, 1.7); isleBrush(0, 0, 0); }); if (frame % 40 === 0) parts.push({ x: x + cam.x, y: 153, vx: 0, vy: 0.8, life: 30, max: 30, color: "#2a3068", size: 2 }); }
function drawInkDragon(z) {
  if (ART.dr_head && ART.dr_body && ART.dr_tail && ART.dr_leg) { inkDragonArt(z); return; }
  const hx = z.wx + 7 * 19 - cam.x, Y = i => z.body[i].y; for (let i = 0; i < 7; i++) { const x = z.wx + i * 19 + 9.5 - cam.x, y = Y(i) + 11; for (const d of [-1, 1]) blob([[x + d * 3, y + 6], [x + d * 9, y + 16 + Math.sin(frame * 0.2 + i) * 3, 1], [x + d * 1, y + 11]]) || paint("#141836", 1); disc(x, y, 12.4, 11); paint(cel(["#6a76c0", "#2a3068", "#0e1030"], x + 2, y - 11, x - 3, y + 10), 1.5, "#dfe6ff"); poly([[x - 5, y - 9], [x, y - 17], [x + 5, y - 9]]); paint("#ff6a5a", 1.1); disc(x, y + 1, 3.4, 4); ctx.fillStyle = "rgba(190,205,255,0.35)"; ctx.fill(); }
  const y = Y(6) + 5 + Math.sin(frame * 0.09); ctx.strokeStyle = "#dfe6ff"; ctx.lineWidth = 1.6; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 14, y + 4); ctx.quadraticCurveTo(hx + 26, y + 4 + d * 8, hx + 20 + Math.sin(frame * 0.08 + d) * 4, y + 4 + d * 17); ctx.stroke(); } for (const d of [-5, 4]) { limb(hx + d, y - 10, hx + d - 6, y - 24, 1.8, 0.8, "#ffd34d", 1.2); }
  blob([[hx - 14, y - 8], [hx - 2, y - 14], [hx + 10, y - 9], [hx + 20, y - 1], [hx + 19, y + 7], [hx + 4, y + 11], [hx - 12, y + 9]]); paint(cel(["#7a88d8", "#2f3678", "#101236"], hx, y - 14, hx, y + 11), 1.7, "#dfe6ff"); disc(hx + 5, y - 3, 3.6, 4); paint("#ffffff", 1.1); disc(hx + 6.4, y - 2.6, 1.8, 2.3); paint("#d81e4a", 0); ctx.strokeStyle = "#dfe6ff"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hx + 11, y + 2, 5, 0.3, 1.8); ctx.stroke(); if (frame % 5 === 0) parts.push({ x: z.wx, y: Y(0) + 8, vx: rnd(-1, 0), vy: rnd(-0.6, 0.6), life: 30, max: 30, color: "#4a5290", size: 2.4 });
}
