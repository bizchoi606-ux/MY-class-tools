/* ============ 진행 ============ */
function newFighters(a, b) { G.f = [makeFighter(a, 0, 0), makeFighter(b, 1, a === b ? 1 : 0)]; }
function demo(keep) { if (!keep) G.quest = null; { const [a, b] = keep === "first" ? ["jm", "kg"] : shuffle([...IDS]); newFighters(a, b); } for (const s of [0, 1]) $("tag" + s).textContent = (G.f[s].id === "kg" ? "백범 " : "") + HERO[G.f[s].id].name; for (const p of pops.splice(0)) p.e.remove(); G.phase = "demo"; G.quiz = null; setArena(null); G.ult = null; fx = []; stage.dimTo = 0; stage.sea = 0; post.ink = 0; G.f[0].x = -2.1; G.f[1].x = 2.1; titleT = 0; }
/* 시작 화면: 두 사람이 크게 마주 서서 겨루는 자세를 잡고, 가끔 다른 두 사람으로 바뀌어요 */
let titleT = 0;
function tickTitle() {
  const w = 6.4 / FX - 1.12; titleT++; G.f[0].x = -w; G.f[1].x = w; look(0, 6.4, 2, 0.1);
  const T = titleT % 420, aim = T > 40 && T < 330; for (const f of G.f) { f.hold = aim ? "point" : null; f.eye = "hard"; }
  if (T === 60) for (const f of G.f) { const bow = LOOK[f.id].wpn === "bow", d = f.face, x = f.x + d * 1.35; act({ life: 268, tick(o) { if (o.t % 5 === 0) burst(x, 0.86, 3, 0.07, [WHITE, GOLD], FE, { life: 22, size: 0.06, g: 0.003 }); }, draw(o, t) { const k = 0.8 + Math.sin(o.t * 0.3) * 0.2; if (bow) spr(R.arrow, x - d * 0.6, 0.86, -0.16, wOf(R.arrow, 0.24), 0.24, WHITE, 1, 0, 0, d < 0); spr(R.glow, x, 0.86, -0.17, 1.1 * k, 1.1 * k, GOLD, 0.8, 1); spr(R.star, x, 0.86, -0.18, 0.7 * k, 0.7 * k, WHITE, 1, 0.9, o.t * 0.02); } }); }
  if (titleT === 840) { demo(); post.flash = 0.5; post.fc = WHITE; look(0, 6.4, 2, 1); }
}
/* 싸우는 곳 정하기: 퀘스트에서는 상대마다 달라요 */
function setArena(id) { const q = id && ARENA[id]; stage.set = q || null; stage.hot = 0; stage.base = q ? q.tint : [1, 1, 1]; stage.tint = [...stage.base]; }
function startMatch() { const Q = G.quest, w = Q ? [Q.id, Q.foes[Q.st]] : [ALL[G.pick[0]], ALL[G.pick[1]]]; if (Q) { G.mode = "solo"; G.lv = Q.lv; } newFighters(...w); G.train = G.mode === "solo" && G.lv === 0; G.round = 1; G.asked = []; hudStart(); startRound(); show("play"); }
function startRound() {
  for (const f of G.f) { const k = makeFighter(f.id, f.side, f.alt); Object.assign(f, k, { wins: f.wins, used: f.used, sp: G.round > 1 ? f.sp : G.train ? 100 : 0, pix: f.pix }); f.x = f.side ? 5.2 : -5.2; f.hold = null; }
  if (G.quest) Object.assign(G.f[1], { alt: 0, ph: 0, wake: 0, mem: [], know: "" });
  G.time = 80; G.phase = "intro"; G.pt = 0; G.ult = null; G.stop = 0; G.slow = 0; fx = []; pn = 0; stage.dim = stage.dimTo = stage.sea = 0; setArena(G.quest ? G.f[1].id : [G.f[1].id, G.f[0].id].find(i => VIL.includes(i))); post.ink = post.grey = 0; shards = null; cam.x = 0; cam.d = 13; letGo(); $("fact").classList.remove("show");
}
function phases() {
  const [a, b] = G.f; G.pt++;
  if (G.phase === "intro") { // 걸어 나와 서로 인사하고 시작
    for (const f of G.f) { if (G.pt < 42) { f.x += f.face * 0.062; f.vx = 0; } f.hold = G.pt > 44 && G.pt < 82 && !G.quest ? "bow" : null; }
    if (G.pt === 1) { sfx.gong(); big(G.train ? "마음껏 연습!" : G.quest && G.round === 1 ? G.quest.st === QUEST - 1 ? "마지막 상대!" : isRival(a.id, b.id) ? "숙적 대결!" : `${G.quest.st + 1}번째 상대` : `${G.round}번째 대결`, "round"); if (G.quest && G.round === 1) questSay(); } if (G.pt === 92) { big("시작!", "begin"); sfx.drum(); G.phase = "fight"; }
  } else if (G.phase === "fight" && !G.ult) {
    if (G.train) { b.sp = Math.min(b.sp, 0); a.sp = Math.min(100, a.sp + 0.25); if (b.hurtT <= 0 && b.hp < 100) b.hp = Math.min(100, b.hp + 0.8); return; }
    G.time -= 1 / 60; const dead = a.hp <= 0 || b.hp <= 0; if (dead || G.time <= 0) { G.time = Math.max(0, G.time); G.phase = "over"; G.pt = 0; const d = a.hp - b.hp; G.win = Math.abs(d) < 0.01 ? -1 : d > 0 ? 0 : 1; if (G.win >= 0) G.f[G.win].wins++; if (dead) { G.slow = 70; const L = G.win < 0 ? G.f : [G.f[1 - G.win]]; /* 둘이 함께 쓰러지면 비겨요 */ for (const l of L) { if (l.state !== "down") { l.vy = 0.17; l.y = 0.02; l.vx = -l.face * 0.09; setSt(l, "down"); } l.at = l.sk = null; } look(L[0].x, 7.6, 80, 0.14); post.flash = 0.7; post.fc = WHITE; sfx.boom(1); sfx.gong(); } big(dead ? "승부 났다!" : "시간 끝!", "ko"); }
  } else if (G.phase === "over") {
    const l = G.win >= 0 ? G.f[1 - G.win] : null, w = G.win >= 0 ? G.f[G.win] : null; if (G.pt === 90) { stage.dimTo = 0; for (const q of G.f) if (q.hp <= 0) { q.hp = 0.01; setSt(q, "idle"); } for (const f of G.f) { f.at = f.sk = null; f.frozen = 0; if (grounded(f)) setSt(f, "idle"); f.face = foe(f).x >= f.x ? 1 : -1; } if (w) { w.hold = "win"; big(G.quest && w.side ? "다시 일어나요!" : G.mode === "duo" ? `${w.side + 1}번 승리!` : `${HERO[w.id].name} 승리!`, "round"); sfx.gong(); } else big("비겼어요!", "round"); }
    if (G.pt > 90 && G.pt < 150 && w && G.pt % 9 === 0) { const x = w.x + rnd(-2, 2), y = rnd(2.4, 3.8); burst(x, y, 46, 0.12, [WHITE, pick([GOLD, SEA, RED, hex("#7af0b0")])], GOLD, { life: 50, size: 0.08, g: 0.0025 }); sfx.pluck(G.pt / 9); }
    if (G.pt === 165) for (const f of G.f) if (!G.quest) f.hold = "bow"; if (G.pt === 215) { if (Math.max(a.wins, b.wins) >= 2) { G.phase = "demo"; G.quest ? questDone() : result(); } else openQuiz(); }
  }
}
function update() {
  G.t++; tickStage(); tickShards(); post.flash *= 0.86; post.shake *= 0.86; if (post.shake < 0.02) post.shake = 0; post.ca *= 0.88; post.grey *= 0.97; if (!G.ult) post.bars = lerp(post.bars, 0, 0.12);
  const [a, b] = G.f; if (G.stop > 0) { G.stop--; tickPops(); for (const f of G.f) if (f.flash > 3) f.flash--; return; }
  if (G.slow > 0) { G.slow--; if (G.slow % 3) return; }
  if (G.screen === "play" && G.phase !== "quiz") { phases(); for (const f of G.f) if (f.side === 0 || G.mode === "duo") { const h = held[f.side] || {}; for (const k of ["l", "r", "u", "d"]) f.in[k] = h[k] > 0 ? 1 : 0; } if (G.mode === "solo" && G.phase === "fight" && !G.ult) think(b, G.lv); if (G.quest) bossTick(b, a); }
  if (G.ult) tickUlt(); else { tickFighter(a); if (!G.ult) tickFighter(b); }
  tickFx(); tickParts(); tickPops(); tickCall(); if (G.screen === "title") tickTitle(); else if (G.screen !== "play" && G.screen !== "pause") { look(Math.sin(G.t * 0.004) * 1.2, 8.8, 2, 0.04); } tickCam(a, b); if (G.t % 5 === 0 && G.screen !== "play") paintPics();
}
function render() {
  const [a, b] = G.f, U = G.ult && G.ult.t >= 52 ? G.ult : null; uploadHero(a); uploadHero(b); sceneBegin(); drawStage(); drawFx("floor"); if (U && U.d.drawBack) U.d.drawBack(U, U.t); drawShadow(a); drawShadow(b); drawFx("back"); drawParts(true); drawFx("mid");
  const top = a.state === "atk" || a.state === "cast" ? [b, a] : [a, b]; if (G.ult) { G.ult.e.dark = 0; drawFighter(G.ult.e); drawFighter(G.ult.f); } else top.forEach(drawFighter);
  drawParts(false); drawFx("front"); if (U && U.d.drawFront) U.d.drawFront(U, U.t); if (G.ult) drawCutin(G.ult); sceneEnd(G.t); drawPops(); if (G.screen === "play") drawHud();
}
/* 1초에 60번 계산하고, 화면이 느리면 화질과 입자를 저절로 낮춰요 */
let last = 0, acc = 0, slowN = 0, qual = 1, failed = false; const QS = [0.62, 0.8, 1];
function setQual(q) { qual = clamp(q, 0, 2); QP = [0.4, 0.7, 1][qual]; resize(QS[qual]); }
function loop(now) {
  requestAnimationFrame(loop); if (failed || document.hidden) { last = now; return; } const dt = Math.min(100, now - last); last = now; if (G.paused) return; acc += dt; let n = 0; while (acc >= 16.6 && n < 4) { update(); acc -= 16.667; n++; } if (n === 4) acc = 0; if (n) render();
  if (dt > 24) slowN++; else slowN = Math.max(0, slowN - 0.5); if (slowN > 50 && qual > 0) { setQual(qual - 1); slowN = 0; }
}
/* 세로가 아주 짧은 화면에서는 메뉴를 통째로 줄여서 다 보이게 해요 */
function fitMenus() { const h = innerHeight, k = clamp(h / 385, 0.5, 1), S = document.documentElement.style; S.setProperty("--k1", k.toFixed(3)); S.setProperty("--k2", ((k + 1) / 2).toFixed(3)); }
function boot() {
  if (!gl) { $("nogl").hidden = false; return; } glInit(); buildArt(); AN.pack(); AL.pack(); tN = mkTex(AN.c, false); tL = mkTex(AL.c, true); AL.c = AL.g = null; buildHud(); buildPads(); demo("first"); setMute(muted); setQual(qual); fitMenus(); addEventListener("resize", () => { fitMenus(); resize(QS[qual]); render(); }); cv.addEventListener("webglcontextlost", e => { e.preventDefault(); failed = true; $("nogl").hidden = false; }); show("title"); update(); render(); if (!window.NOLOOP) requestAnimationFrame(t => { last = t; loop(t); });
}
boot();
