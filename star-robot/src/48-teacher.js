/* ============ 마지막 보스: 선생님의 공격 ============
   분필 던지기, 빨간 펜 체크, 숙제 폭탄, 도장 쾅, 서류 폭풍, 깜짝 쪽지시험 */
const QUIP = TXT("quip", { chalk: "분필 받아라!", check: "빨간 펜 나간다!", books: "오늘 숙제다!", stamp: "참 잘했어요, 쾅!", stamp3: "도장 세 번!", papers: "서류 정리 좀 할까?", quiz: "깜짝 쪽지시험!", laser: "밑줄 쫙!", spiral: "수업 시작이다!", right: "정답! 잘했다!", wrong: "땡! 다시 풀어 보자." });
const PAPERS = TXT("papers", ["시험지", "가정통신문", "안내장", "급식표"]);
const QUIZ = [["7 × 8 = 56", 1], ["9 × 6 = 56", 0], ["8 × 7 = 54", 0], ["12 × 12 = 144", 1], ["6 × 9 = 54", 1], ["삼각형 세 각의 합은 180도", 1], ["사각형 네 각의 합은 180도", 0], ["1시간은 100분이다", 0], ["0.5와 2분의 1은 같다", 1], ["1m는 100cm다", 1], ["1kg은 100g이다", 0], ["정사각형은 직사각형이다", 1], ["지구는 태양 둘레를 돈다", 1], ["달은 스스로 빛을 낸다", 0], ["거미는 곤충이다", 0], ["고래는 물고기다", 0], ["한글을 만든 왕은 세종대왕", 1], ["우리나라 수도는 부산이다", 0], ["물은 0도에서 언다", 1], ["소리가 빛보다 빠르다", 0]];
let quizBag = [];
const T_WAIT = { chalk: 60, check: 34, books: 56, stamp: 66, stamp3: 92, papers: 118, quiz: 216 };
const quip = (b, k) => { let q = QUIP[k]; if (!q) return; if (Array.isArray(q)) { const l = q.filter(s => s !== b.lastQ); q = (l.length ? l : q)[Math.floor(Math.random() * (l.length || q.length))]; } b.lastQ = q; b.quip = { s: q, t: 80 }; }; // 여러 줄이면 하나를 골라요
function teacherAct(b, a) { // 처리했으면 쉬는 시간을 돌려줘요
  if (!b.def.final) return 0; quip(b, a); if (!(a in T_WAIT)) return 0; const pcx = player.x + 6, l = roomL(), r = roomR(); if (!b.fly) b.vx = 0;
  switch (a) {
    case "chalk": b.chalk = 34; break;
    case "check": bossShot(b, "spread5"); for (const q of eBullets.slice(-5)) { q.kind = "check"; q.r = 6; } break;
    case "books": for (let i = 0; i < 7; i++) hazards.push({ type: "rockwarn", x: l + 16 + i * 34 + rnd(-6, 6), t: -i * 7, k: "book" }); break;
    case "stamp": hazards.push({ type: "stamp", x: clamp(pcx, l + 22, r - 22), t: 0 }); break;
    case "stamp3": for (let i = 0; i < 3; i++) hazards.push({ type: "stamp", x: 0, t: -i * 22, aim: 1 }); break;
    case "papers": b.paper = 90; b.pside = player.x > (l + r) / 2 ? -1 : 1; break;
    case "quiz": { if (!quizBag.length) quizBag = QUIZ.slice().sort(() => Math.random() - 0.5); const [s, ans] = quizBag.pop(); eBullets = []; b.tx = (l + r) / 2 - b.w / 2; b.ty = 92; hazards.push({ type: "quiz", x: (l + r) / 2, s, ans, t: 0 }); sfx.tell(); break; }
  }
  return T_WAIT[a];
}
function teacherTick(b) { // 여러 번에 나눠서 나가는 공격
  const p = player, ox = b.x + b.w / 2, oy = b.y + b.h * 0.4; if (b.quip && --b.quip.t <= 0) b.quip = null; if (b.def.final && !b.quip && !b.intro && !b.wind && frame % 230 === 0) quip(b, "idle");
  if (b.chalk > 0 && b.chalk-- % 8 === 0) { const a = Math.atan2(p.y + 10 - oy, p.x + 6 - ox); eb({ x: ox, y: oy, r: 4, vx: Math.cos(a) * 3.3, vy: Math.sin(a) * 3.3, kind: "chalk", dmg: 2 }); sfx.pew(); }
  if (b.paper > 0 && b.paper-- % 18 === 0) { const s = b.pside, n = b.paper / 18 | 0; eb({ x: s > 0 ? cam.x + VW + 20 : cam.x - 20, y: FL - (n % 2 ? 11 : 45), r: 9, vx: -s * 2.1, kind: "paper", lab: PAPERS[n % PAPERS.length], ghost: true, dmg: 3 }); sfx.leaf(); }
}
function teacherHazard(h) {
  const p = player, x = p.x + 6;
  if (h.type === "stamp") {
    if (h.t < 0) return; if (h.aim) { h.aim = 0; h.x = clamp(x, roomL() + 22, roomR() - 22); }
    if (h.t === 40) { sfx.stomp(); sfx.boom(); shake = 12; dust(h.x - 20, FL, -2); dust(h.x + 20, FL, 2); } if (h.t >= 38 && h.t < 50 && Math.abs(x - h.x) < 25 && p.y + p.h > FL - 58) hurtPlayer(4, h.x); if (h.t > 92) h.dead = true;
  } else if (h.type === "quiz") {
    const left = x < h.x, ok = left === !!h.ans; if (h.t < 170 && h.t > 110 && h.t % 20 === 0) sfx.menu();
    if (h.t === 170) { flash = 0.4; shake = 10; h.ok = ok; if (ok) { sfx.check(); addStar(30); if (boss) { quip(boss, "right"); boss.cool += 50; } } else { sfx.zap(); if (boss) quip(boss, "wrong"); hurtPlayer(5, h.x); } } if (h.t > 206) h.dead = true;
  }
}
function drawTeacherHazard(h) {
  const x = h.x - cam.x, t = h.t; if (t < 0) return;
  if (h.type === "stamp") {
    if (h.aim) return; if (t >= 42) { ctx.globalAlpha = clamp((92 - t) / 20, 0, 1); disc(x, FL - 1.5, 26, 4); ctx.strokeStyle = "#ff3a4a"; ctx.lineWidth = 1.6; ctx.stroke(); word("참 잘했어요", clamp(x, 34, VW - 34), FL - 66, 11, "#ffffff", "#d81e3a", -0.1); ctx.globalAlpha = 1; }
    if (t < 38) { const k = t / 38; disc(x, FL - 1.5, 24 * k + 4, 4); ctx.fillStyle = rgba("#ff2a3a", 0.3 + 0.3 * ((frame >> 2) % 2)); ctx.fill(); }
    const y = t < 30 ? -20 + Math.sin(t * 0.7) * 2 : t < 40 ? lerp(-20, FL, Math.pow((t - 30) / 10, 2)) : t < 62 ? FL : FL - (t - 62) * 9; ico("i_stamp", x, y - 30, 60);
  } else if (h.type === "quiz") {
    const l = roomL() - cam.x, r = roomR() - cam.x, done = t >= 170, k = done ? clamp((206 - t) / 20, 0, 1) : Math.min(1, t / 14), left = player.x + 6 - cam.x < x;
    for (const [a, z, o] of [[l, x, 1], [x, r, 0]]) { const good = o === h.ans, c = o ? "#3a9aff" : "#ff5a6a", on = (o === 1) === left; ctx.fillStyle = rgba(done ? good ? "#4affa0" : "#ff2a3a" : c, (done ? 0.4 : on ? 0.3 : 0.14) * k); ctx.fillRect(a, 0, z - a, FL); const mx = (a + z) / 2, my = 150; ctx.globalAlpha = k * (on || done ? 1 : 0.55); ctx.lineCap = "round"; for (const [w, q] of [[11, "#ffffff"], [7, c]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); if (o) ctx.arc(mx, my, 20, 0, TAU); else { ctx.moveTo(mx - 17, my - 17); ctx.lineTo(mx + 17, my + 17); ctx.moveTo(mx + 17, my - 17); ctx.lineTo(mx - 17, my + 17); } ctx.stroke(); } ctx.globalAlpha = 1; if (done && !good) for (let i = 0; i < 5; i++) glow(lerp(a, z, (i + 0.5) / 5), 100, 60, "#ff2a3a", 0.8 * k); }
    ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(x - 0.7, 0, 1.4, FL);
  }
}
function drawQuizBoard() {
  const h = hazards.find(q => q.type === "quiz"); if (!h || !ART.i_board) return; const k = ease(clamp(h.t / 14, 0, 1)) * clamp((206 - h.t) / 14, 0, 1), y = lerp(-60, 24, k); ctx.drawImage(ART.i_board, 28, y, 200, 48); if (k < 0.8) return;
  T(h.s, SW / 2, y + 10, { size: 13.5, align: "center", color: "#ffffff", max: 178 }); T(h.t < 170 ? "맞으면 O, 틀리면 X 쪽으로!" : `정답은 ${h.ans ? "O" : "X"}!`, SW / 2, y + 27.5, { size: 9.5, align: "center", color: h.t < 170 ? "#ffe48a" : "#7affa0" }); if (h.t < 170) { ctx.fillStyle = h.t > 120 ? "#ff5a6a" : "#ffd34d"; ctx.fillRect(38, y + 40.5, 180 * (1 - h.t / 170), 2); }
}
function drawQuip(b, x) {
  if (!b.quip || b.dead) return; const s = b.quip.s, w = s.length * 8.4 + 14, X = clamp(x, w / 2 + 6, VW - w / 2 - 6), y = Math.max(34, b.y - (b.phase === 2 ? 40 : 48)), k = Math.min(1, b.quip.t / 8, (80 - b.quip.t) / 5); if (k <= 0 || hazards.some(h => h.type === "quiz")) return;
  ctx.globalAlpha = k; rrect(X - w / 2, y, w, 17, 7); paint("#ffffff", 1.2, "#1a1238"); poly([[x - 4, y + 16.4], [x + 4, y + 16.4], [x, y + 23]]); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.globalAlpha = 1; T(s, X, y + 3, { size: 10.5, align: "center", color: "#2a1a50", ink: "#ffffff", lw: 0.01, alpha: k });
}
function drawTeacherShot(b, x, y, r, t) {
  if (b.kind === "chalk") at(x, y, Math.atan2(b.vy, b.vx) + t * 0.3, () => { glow(0, 0, 9, "#ffffff", 0.6); ico("i_chalk", 0, 0, 4.4); });
  else if (b.kind === "book") { glow(x, y, 15, "#5fa8ff", 0.6); ico("i_book", x, y, 19, 1, t * 0.14); }
  else if (b.kind === "check") { glow(x, y, 15, "#ff3a4a", 0.8); ctx.lineCap = ctx.lineJoin = "round"; for (const [w, c] of [[5.4, "#ffffff"], [3, "#ff2a3a"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 6, y - 1); ctx.lineTo(x - 1.6, y + 4.4); ctx.lineTo(x + 7, y - 6); ctx.stroke(); } }
  else if (b.kind === "paper") { const a = Math.sin(t * 0.15 + b.y) * 0.12; glow(x, y, 20, "#ffffff", 0.4); at(x, y, a, () => { rrect(-15, -10, 30, 20, 1); paint("#ffffff", 1.2, "#3a3560"); ctx.fillStyle = "#c8c8dc"; for (const q of [-6, 6]) ctx.fillRect(-11, q, 22, 0.9); word(b.lab, 0, 0, b.lab.length > 3 ? 6.6 : 8.6, "#d81e3a", "#ffffff"); }); }
  else return false; return true;
}
