/* ============ 2편 화면: 섬 고르기, 교과서 문제, 이야기 장면 ============ */
const cell2 = i => ({ x: 4.5 + (i % 5) * 49.6, y: 20 + (i / 5 | 0) * 77 }), open2 = b => !!b.segs;
const SB2 = [{ x: 7, w: 48, label: "연구소" }, { x: 58, w: 42, label: "아머" }, { x: 103, w: 92, label: FNAME + " 시계탑" }, { x: 198, w: 51, label: "캐릭터" }], NI = 10, NB = 4;
function updateSelect(t) {
  Music.play("select"); if (selIdx >= NI + NB || (st < 2 && selIdx < NI && (!open2(BOSSES[selIdx]) || save.cleared.includes(BOSSES[selIdx].id)))) { const i = BOSSES.findIndex(b => open2(b) && !save.cleared.includes(b.id)); selIdx = i < 0 ? NI + 2 : i; }
  const mv = b => { selIdx = b; sfx.menu(); }, btn = selIdx >= NI, c = selIdx % 5;
  if (edge("left")) mv(btn ? NI + (selIdx - NI + NB - 1) % NB : c ? selIdx - 1 : selIdx + 4);
  if (edge("right")) mv(btn ? NI + (selIdx - NI + 1) % NB : c < 4 ? selIdx + 1 : selIdx - 4);
  if (edge("up")) mv(btn ? 5 + Math.min(4, Math.round((selIdx - NI) * 1.33)) : selIdx > 4 ? selIdx - 5 : NI + Math.min(3, Math.round(c * 0.75)));
  if (edge("down")) mv(btn ? Math.min(4, Math.round((selIdx - NI) * 1.33)) : selIdx < 5 ? selIdx + 5 : NI + Math.min(3, Math.round(c * 0.75)));
  let go = ok();
  if (t) {
    for (let i = 0; i < NI; i++) { const q = cell2(i); if (t.x >= q.x && t.x < q.x + 48 && t.y >= q.y && t.y < q.y + 74) { selIdx = i; go = true; } }
    SB2.forEach((b, i) => { if (t.x > b.x && t.x < b.x + b.w && t.y > 174 && t.y < 198) { selIdx = NI + i; go = true; } });
    if (t.y > 204 && t.x < 70) { state = "title"; st = 0; menuIdx = 0; sfx.menu(); return; }
  }
  if (!go || st < 15) return;
  if (selIdx >= NI) switch (selIdx - NI) {
    case 0: state = "shop"; st = 0; menuIdx = 0; sfx.select(); Music.play("shop"); return;
    case 1: openArmor(); return;
    case 2: if (!finalOpen()) { sfx.buzz(); say("시간표 열 칸을 모두 되찾으면 열려요", "#ff9ab0"); return; } rush = -1; curDef = FINAL; state = "intro"; st = 0; Music.stop(); sfx.select(); return;
    default: openCrew(goSelect); return;
  }
  const d = BOSSES[selIdx]; if (!open2(d)) { sfx.buzz(); say(`${d.sub} 섬은 아직 준비 중이에요`, "#ff9ab0"); return; }
  rush = -1; curDef = d; state = "intro"; st = 0; Music.stop(); sfx.select();
}
function drawSelect() {
  space(0.5); const n = save.cleared.filter(i => i !== "final").length;
  T("어느 섬으로 갈까요?", 8, 4, { size: 12, color: "#ffd34d" }); T(`시간표 ${n}/10`, 146, 5.4, { size: 9.5, align: "center", color: "#a8f0ff" }); ico("i_star", SW - 42, 10.6, 11); T(save.bits, SW - 34, 5, { size: 11, color: "#ffe9a8" });
  BOSSES.forEach((b, i) => {
    const c = cell2(i), done = save.cleared.includes(b.id), sel = selIdx === i, on = open2(b), y = c.y - (sel ? 1.5 : 0), W = 48;
    if (sel) glow(c.x + W / 2, y + 34, 50, b.col, 0.8); rrect(c.x, y, W, 74, 6); ctx.fillStyle = "#150d30"; ctx.fill();
    ctx.save(); rrect(c.x + 1.4, y + 1.4, W - 2.8, 51, 4.6); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + 54); g.addColorStop(0, dark(b.col, 0.62)); g.addColorStop(1, dark(b.col, 0.15)); ctx.fillStyle = g; ctx.fillRect(c.x, y, W, 54);
    if (on) { if (sceneReady(b.theme)) sceneThumb(b.theme, 40, 322, 361, c.x, y, W, 54); }
    else for (let k = 0; k < 4; k++) { ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(c.x, y + 6 + k * 13, W, 5); }
    const [dx, dy, s] = PORT[b.art]; drawBossArt(b.art, c.x + W / 2 + dx, y + dy - 4, i % 5 < 3 ? 1 : -1, s * 0.92, { t: frame + i * 40 }, null); if ((done && !sel) || !on) { ctx.fillStyle = on ? "rgba(20,12,56,0.45)" : "rgba(12,8,40,0.66)"; ctx.fillRect(c.x, y, W, 54); } ctx.restore();
    rrect(c.x, y, W, 74, 6); ctx.strokeStyle = sel ? ((frame >> 3) % 2 ? "#ffffff" : "#ffd34d") : done ? "#4fe07a" : on ? b.col : "#4a4080"; ctx.lineWidth = sel ? 2 : on ? 1.5 : 1; ctx.stroke();
    rrect(c.x + 3, y + 3, 20, 11, 4); ctx.fillStyle = on ? b.col : "#3a3268"; ctx.fill(); T(b.sub, c.x + 13, y + 4.2, { size: 8.4, align: "center", color: on ? "#ffffff" : "#a89cd0" });
    if (save.rank[b.id]) T(save.rank[b.id], c.x + W - 8, y + 2, { size: 14, align: "center", color: RANKC[save.rank[b.id]], ink: "#2a1048" });
    T(b.name, c.x + W / 2, y + 52.4, { size: 10, align: "center", color: on ? "#ffffff" : "#8a7ec0", max: W - 4 }); T(done ? "되찾음 ★" : on ? b.kind : "준비 중", c.x + W / 2, y + 63, { size: 7.8, align: "center", color: done ? "#6aff9a" : on ? "#ffe9a8" : "#6a5ea0", max: W - 4 });
    if (on && PART_AT[b.id]) { disc(c.x + W - 8, y + 45, 6); paint("rgba(16,10,44,0.8)", 0.9, "#6a5ab0"); partIcon(...PART_AT[b.id], c.x + W - 8, y + 45, 9, !save.parts.includes(b.id)); } if (on) ico("i_book", c.x + 8, y + 45, 9, 1, 0, save.seeds.includes(b.id) ? null : "#2a2058"), ico("i_heart", c.x + 8, y + 35.5, 8.5, 1, 0, save.hearts.includes(b.id) ? null : "#2a2058");
  });
  SB2.forEach((b, i) => { const s = selIdx === NI + i, on = i !== 2 || finalOpen(); panel(b.x, 176, b.w, 20, s, i === 2 ? "#ff5a7a" : "#ffd34d"); if (i === 2 && on) glow(b.x + b.w / 2, 186, 54, "#ffb52e", 0.4 + 0.25 * Math.sin(frame * 0.1)); T((on ? "" : "🔒 ") + b.label, b.x + b.w / 2, 181, { size: 10.6, align: "center", color: on ? "#ffffff" : "#8a7ec0", max: b.w - 5 }); });
  const s = selIdx < NI ? BOSSES[selIdx].tip : ["별조각으로 업그레이드를 사요", `모은 아머 파츠 ${save.parts.length}/8`, finalOpen() ? "시계탑이 열렸어요! 졸업 시험 준비됐나요?" : "시간표 열 칸을 모두 되찾으면 열려요", `지금은 ${HERO.name}! 일곱 명 중에 골라요`][selIdx - NI];
  T("◀ 처음", 8, 207, { size: 9, color: "#b8acd8" }); T(s, 158, 206, { size: 10, align: "center", color: "#fff3bd", max: 180 });
}

/* ============ 교과서 조각 문제 ============ */
let ask = null; const askBag = {};
function askPiece(k) {
  const id = k.sub || (QUESTIONS[curDef.id] ? curDef.id : "music"); if (!askBag[id] || !askBag[id].length) askBag[id] = QUESTIONS[id].slice().sort(() => Math.random() - 0.5);
  const E = askBag[id].pop(), [q, a, no, why] = E; ask = { k, id, E, q, a, why, L: [a, ...no].sort(() => Math.random() - 0.5), i: 0, t: 0, done: 0 }; Music.duck(0.4); sfx.check();
}
const askY = i => 92 + i * 23;
function updateAsk(t) {
  const Q = ask; Q.t++;
  if (Q.done) { if (Q.t > 40 && (ok() || t)) { ask = null; Music.duck(1); if (Q.ok) { Q.k.ok = 1; Q.k.delay = 0; } else { askBag[Q.id].unshift(Q.E); Q.k.delay = 100; say("땡! 다른 문제로 다시 도전!", "#ff9ab0"); } } return; }
  if (edge("up")) { Q.i = (Q.i + 3) % 4; sfx.menu(); } if (edge("down")) { Q.i = (Q.i + 1) % 4; sfx.menu(); }
  let go = Q.t > 14 && ok(); if (t && Q.t > 14) { const i = Math.floor((t.y - 90) / 23); if (i >= 0 && i < 4 && t.x > 24 && t.x < 232) { Q.i = i; go = true; } }
  if (go) { Q.done = 1; Q.t = 0; Q.ok = Q.L[Q.i] === Q.a; askDone(Q); if (QUESTIONS[Q.id] && Q.id !== "final") revMark(Q.id, Q.ok); if (Q.ok) sfx.win(); else { sfx.buzz(); shake = 5; } }
}
function drawAsk() {
  const Q = ask; texts = []; ctx.fillStyle = "rgba(8,4,26,0.72)"; full(); rrect(14, 16, 228, 190, 9); ctx.fillStyle = "rgba(24,16,64,0.97)"; ctx.fill(); ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 1.8; ctx.stroke();
  ico(Q.k.kind === "heart" ? "i_heartbig" : "i_book", 32, 31, 17); T(`${ASKNAME[Q.k.kind] || "교과서 조각"} · ${subOf(Q.k).sub || "음악"}${Q.k.sub ? " 복습" : ""}`, 45, 25, { size: 11.5, color: "#ffd34d" }); T(run.streak > 1 ? `연속 정답 ${run.streak}!` : "6학년", 232, 26, { size: 9, align: "right", color: run.streak > 1 ? "#8affa0" : "#a8f0ff" });
  const l = wrap(Q.q, (Q.q.match(/[a-z]/gi) || []).length > Q.q.length * 0.4 ? 24 : 17); l.forEach((s, i) => T(s, SW / 2, (l.length > 1 ? 47 : 55) + i * 17, { size: 14, align: "center", max: 212 }));
  Q.L.forEach((s, i) => { const y = askY(i), on = i === Q.i, good = Q.done && s === Q.a, bad = Q.done && on && !Q.ok; rrect(26, y, 204, 20, 5); ctx.fillStyle = good ? "#1f7a4a" : bad ? "#8a1f3a" : on ? "rgba(80,62,170,0.98)" : "rgba(40,30,92,0.9)"; ctx.fill(); ctx.strokeStyle = good ? "#8affa0" : bad ? "#ff8a9a" : on ? "#ffd34d" : "#5a4aa0"; ctx.lineWidth = on || good ? 1.8 : 1; ctx.stroke(); T("①②③④"[i], 34, y + 4, { size: 12, color: "#ffd34d" }); T(s, 52, y + 4, { size: 12, max: 170 }); });
  if (Q.done) { T((Q.ok ? "정답! " : "아쉬워요. ") + Q.why, SW / 2, 187, { size: 10, align: "center", color: Q.ok ? "#8affa0" : "#ffd0a0", max: 214 }); } else T(tch() ? "답을 눌러요" : "↑↓로 고르고 Z로 정해요", SW / 2, 187, { size: 9.5, align: "center", color: "#b8acd8" });
}

/* ============ 제목과 이야기 ============ */
function drawTwo() { const x = 236, y = 70 + Math.sin(frame * 0.03) * 0.8; glow(x, y + 12, 30, "#ff4a7a", 0.8); T("2", x, y - 8, { size: 44, align: "center", color: "#ffffff", ink: "#d81e4a", lw: 0.2 }); T("배경과 대빵 그림은 AI로 만들었어요", 4, SH - 11, { size: 7, color: "#b8a8e8" }); }
STORY.splice(0, 6, "별빛을 되찾은 다음 날, 학교에 가려는데…", `"합격은 했는데, 진도가 남았다!" ${FNAME}의 목소리!`, "시간표가 통째로 뜯겨 하늘로 날아가 버렸어요!", "열 과목은 저마다 하늘 섬이 되고 말았고요.", "이제 쉬는 시간도, 급식 시간도 없어요!", "사라진 시간표를 되찾자! 식세븐즈, 다시 출동!");
/* 최종보스를 이긴 뒤 하는 말, 엔딩 마지막 인사 */
TALK.final = [["b", "열 과목을 다 되찾다니, 공부 좀 했구나!"], ["h", "이제 시계탑만 남았어요. 시간표를 완성할래요!"], ["b", "좋다. 그럼 마지막, 졸업 시험이다!"]];
TALK.final2 = [["b", "제법인데! 이제부터가 진짜 졸업 시험이다!"], ["h", "열 과목에서 배운 걸 다 보여 드릴게요!"]];
TALK.outro = [["b", "6년 동안 수고 많았다, 얘들아."], ["b", "함께 성장했습니다."], ["b", "사랑합니다."]];
function lastWords(y) { T("6년 동안 수고 많았다, 얘들아.", SW / 2, y, { size: 14, align: "center", color: "#ffffff" }); T("함께 성장했습니다.", SW / 2, y + 21, { size: 15, align: "center", color: "#a8f0ff" }); T("사랑합니다.", SW / 2, y + 43, { size: 23, align: "center", color: "#ffd34d", ink: "#a8304a" }); T(FNAME, SW / 2 + 74, y + 55, { size: 9, color: "#d8c8ff" }); }
function drawTorn(q) {
  ctx.fillStyle = "#1c2f5a"; full(); rrect(34, 14, 188, 160, 5); ctx.fillStyle = "#5a3a24"; ctx.fill(); rrect(39, 19, 178, 150, 3); ctx.fillStyle = "#1f5a48"; ctx.fill(); T("시 간 표", SW / 2, 24, { size: 14, align: "center", color: "#ffffff" });
  for (let i = 0; i < 25; i++) { const c = i % 5, r = i / 5 | 0, b = BOSSES[(i * 3 + r) % 10], x = 48 + c * 33, y = 46 + r * 23, d = clamp((q - 50 - i * 3) / 60, 0, 1), e = d * d; ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 0.8; ctx.strokeRect(x, y, 29, 19); if (d >= 1) continue; const X = x + 14.5 + e * (c - 2) * 60 + Math.sin(d * 9 + i) * 9 * d, Y = y + 9.5 - e * 190; at(X, Y, d * (i % 2 ? 4 : -4), () => { rrect(-14, -9, 28, 18, 2); ctx.fillStyle = lite(b.col, 0.5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); word(b.sub, 0, 0.5, 11, "#1a1238", "rgba(255,255,255,0.5)"); }); }
}
function drawIsles(q) {
  for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(255,255,255,0.06)"; disc((i * 61 + q * 0.2) % 290 - 16, 150 + i % 3 * 16, 46, 12); ctx.fill(); }
  BOSSES.forEach((b, i) => { const e = ease(clamp((q - i * 8) / 50, 0, 1)), x = 30 + (i % 5) * 49, y = lerp(250, (i < 5 ? 64 : 138) + (i % 2) * 14, e) + Math.sin(frame * 0.04 + i) * 2; glow(x, y, 32, b.col, 0.5 * e); blob([[x - 19, y, 1], [x + 19, y, 1], [x + 9, y + 15], [x, y + 24, 1], [x - 10, y + 14]]); paint(cel(["#a88a78", "#6a5058", "#33263e"], x - 14, y, x + 14, y + 20), 1.3); disc(x, y - 1, 20, 4.6); paint(lite(b.col, 0.2), 1.3); word(b.sub, x, y - 14, 14, "#ffffff", dark(b.col, 0.6)); });
}
Object.assign(window.__starbot, { revTest: L => { PERIOD.forEach((q, i) => { revMark(q[0], !L.includes(i)); }); run.right = 20; }, finish: () => goResult("select"), beat: () => beatF, sync: () => [+beatErr.toFixed(3), actx && actx.state, Music.name, +beatF.toFixed(2)], ask: () => ask && { q: ask.q, L: ask.L, right: ask.L.indexOf(ask.a), i: ask.i, done: ask.done }, askNow: q => { askPiece({}); if (q) { const [Q, a, no, why] = q; Object.assign(ask, { q: Q, a, why, L: [a, ...no] }); } }, quiz: () => QUESTIONS,
  boxes: () => pickups.filter(k => ["qbox", "qgate", "seed", "heart", "part"].includes(k.kind)).map(k => [k.kind, k.x, k.y, k.w, k.h, k.ok || 0]), run: () => [run.asked || 0, run.right || 0], gifts: () => pickups.filter(k => k.kind === "qbox").map(k => k.gift || "-").join(), put: (x, y) => { player.x = x; player.y = y; player.vy = 0; }, giftNow: g => { const G = GIFTS; for (const k in G) G[k][2] = () => k === g; }, ach: () => [ACH.length, Object.keys(save.ach)],
  pv: () => player.vy, sayNow: id => { talkSeen.delete(id); startTalk(id); },
  pad: (c, tx, ty, dt) => padOk(c, tx, ty, dt), isl: () => ({ temp: isl.temp, out: isl.out, sc: isl.scales.map(q => [q.L.x, q.L.y, q.R.x, q.R.y]) }), diff: n => { save.diff = n; }, bossDo: a => { const b = boss; b.wind = 0; b.dashing = false; b.act = null; b.q = []; b.tele = 0; b.cool = bossAct(b, a); b.atk = 1; b.last = a; }, bst: () => boss, hzr: () => hazards, zst: () => zoneOn(), skill: w => { save.skill = player.skill = w; mana = 100; player.castCd = 0; castSkill(); } }); // 시험용
