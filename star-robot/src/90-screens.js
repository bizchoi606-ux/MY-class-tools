/* ============ 업데이트 ============ */
function update() {
  pollPad();
  frame++;
  if (toast && --toast.t <= 0) toast = null;
  tickSkin(); if (flash > 0) flash = Math.max(0, flash - 0.05); if (focus && --focus.t <= 0) focus = null;
  if (cut && state === "play") { if (--cut.t <= 0) cut = null; return endInput(true); }
  if (stop > 0 && state === "play") { stop--; return endInput(true); }
  if (slow > 0 && state === "play") { slow--; if (frame % 4) return endInput(true); }
  st++;
  const t = tap; tap = null;
  switch (state) {
    case "title": updateTitle(t); break;
    case "story": updateStory(t); break;
    case "result": updateResult(t); break;
    case "deco": updateDeco(t); break;
    case "settings": updateSettings(t); break; case "controls": updateControls(t); break;
    case "practiced": if (st > 60 && (ok() || t)) goSelect(); break;
    case "select": updateSelect(t); break;
    case "shop": updateShop(t); break;
    case "armor": updateArmor(t); break;
    case "crew": updateCrew(t); break;
    case "getpart": updateGetPart(t); break;
    case "intro": if (st > 215 || (st > 30 && (edge("start") || edge("jump") || edge("shoot") || t))) startStage(curDef); break;
    case "ready":
      scarfStep(player, 0, 0, frame);
      if (st === 34) { boom(player.x + 6, player.y + 14, 1.4); shake = 6; sfx.stomp(); player.squash = 0.3; }
      if (st > 34) player.squash *= 0.8;
      if (st > 78) state = "play";
      break;
    case "dex": updateDex(t); break;
    case "play": {
      if (talk) { updateTalk(t); player.shootAnim = 0; player.charge = 0; scarfStep(player, 0, 0, frame); if (!talk) { prevKeys.shoot = prevKeys.jump = true; if (boss && !boss.dead) { cut = { t: 66, max: 66, kind: "vs" }; sfx.roar(); } } break; }
      if (edge("start")) { state = "menu"; menuIdx = Math.max(0, skills().indexOf(player.skill)); sfx.menu(); break; }
      const ox = player.x, oy = player.y;
      updateStageGimmicks(); updatePlayer();
      if (player.scarf || state === "play") scarfStep(player, clamp(player.x - ox, -5, 5), clamp(player.y - oy, -5, 5), frame);
      if (state === "play" || state === "dying") { updateEnemies(); updateBullets(); updatePickups(); updateBoss(); updateCamera(); }
      if (weaponMsg > 0) weaponMsg--;
      for (const g of ghosts) g.life--; ghosts = ghosts.filter(g => g.life > 0);
      break;
    }
    case "menu": updateMenu(t); break;
    case "dying":
      updateBullets(); if (st % 2) updateBoss();
      if (st > 130) {
        if (!player.fell) lives--; writeSave();
        if (lives <= 0) { state = "gameover"; st = 0; menuIdx = 0; Music.play("over"); }
        else { loadStage(curDef, true); state = "ready"; st = 0; }
      }
      break;
    case "getweapon":
      if (st === 1) { lastGot = save.skill = curDef.id; writeSave(); sfx.win(); }
      if (st > 60 && (edge("start") || edge("jump") || edge("shoot") || t)) goSelect();
      break;
    case "gameover": updateGameOver(t); break;
    case "ending": if (st > 900 && (edge("start") || edge("jump") || t)) { state = "title"; st = 0; menuIdx = 0; Music.play("title"); } break;
    case "rushwin": if (st > 80 && (edge("start") || edge("jump") || t)) goSelect(); break;
  }
  for (const q of parts) { q.x += q.vx; q.y += q.vy; if (!q.orb && !q.streak && !q.bubble && !q.keep) { q.vx *= 0.95; q.vy *= 0.95; } if (q.chunk) q.vy += 0.18; q.life--; }
  parts = parts.filter(q => q.life > 0); if (parts.length > 260) parts.splice(0, parts.length - 260);
  if (shake > 0) shake--;
  endInput();
}
function endInput(keepTap) { if (!keepTap) { for (const k in keys) prevKeys[k] = keys[k]; for (const k in tapped) delete tapped[k]; } }
function goSelect() { state = "select"; st = 0; rush = -1; writeSave(); Music.play("select"); sfx.select(); }
const ok = () => edge("start") || edge("jump") || edge("shoot");

let sure = 0, fresh = 0; // fresh: '처음부터' 확인 창 (0 닫힘, 1 아니요, 2 네)
const played = () => !!(save.cleared.length || save.bits || save.story);
function newGame() { save = { cleared: [], diff: save.diff, dot: save.dot, look: 2, mute: save.mute, calm: save.calm, q: save.q, qa: save.qa, vm: save.vm, vs: save.vs }; fixSave(); wearSkin(mySkin()); writeSave(); } // 소리, 난이도 같은 설정은 그대로 둬요
function titleOpts() {
  const n = save.cleared.filter(id => id !== "final").length;
  const two = [{ id: "cont", label: played() ? `이어하기 (${n}/8)` : "이어하기 (기록 없음)", off: !played() }, { id: "new", label: "처음부터 시작하기" }]; if (!played()) two.reverse();
  return [...two, { id: "crew", label: save.picked ? `캐릭터 · ${HERO.name}` : "캐릭터 고르기" }, { id: "practice", label: "연습하기" }, { id: "dex", label: "캐릭터 도감" }, { id: "deco", label: "꾸미기 · 도전 과제" }, { id: "set", label: "설정" }];
}
const TY0 = 110, TYS = 14.5;
function updateTitle(t) {
  Music.play("title");
  if (fresh) { askFresh(t); return; }
  const n = titleOpts().length; menuIdx = Math.min(menuIdx, n - 1);
  if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); }
  if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
  let go = ok(); if (t && t.x > 118) { const i = Math.floor((t.y - TY0 + 2) / TYS); if (i >= 0 && i < n) { menuIdx = i; go = true; } }
  if (!go || st < 15) return;
  const id = titleOpts()[menuIdx].id;
  if (id === "crew") openCrew(() => { state = "title"; st = 0; menuIdx = 0; });
  else if (id === "dex") { state = "dex"; st = 0; dexPage = 0; dexBr = CREW.indexOf(HERO); sfx.select(); }
  else if (id === "practice") { sfx.select(); rush = -1; startStage(PRACTICE); }
  else if (id === "deco") { state = "deco"; st = 0; deco = 0; selSkin = SKINS.indexOf(mySkin()); sfx.select(); }
  else if (id === "set") { state = "settings"; st = 0; menuIdx = 0; sfx.select(); }
  else if (id === "new" && played()) { fresh = 1; st = 0; sfx.buzz(); }
  else if (id === "cont" && !played()) sfx.buzz();
  else startGame();
}
function startGame() {
  const prac = () => { rush = -1; startStage(PRACTICE); };
  selIdx = 0; sfx.select(); const go = save.practice || save.cleared.length || save.story ? goSelect : prac, pick = save.picked ? go : () => openCrew(go); if (!save.story) openStory(pick); else pick();
}
const FRESH = [{ x: 38, label: "아니요" }, { x: 134, label: "네, 처음부터" }];
function askFresh(t) {
  if (edge("left") || edge("right") || edge("up") || edge("down")) { fresh = 3 - fresh; sfx.menu(); }
  let go = ok(); if (t) FRESH.forEach((b, i) => { if (t.x > b.x && t.x < b.x + 84 && t.y > 122 && t.y < 146) { fresh = i + 1; go = true; } });
  if (edge("dash")) { fresh = 1; go = true; }
  if (!go || st < 15) return;
  const yes = fresh === 2; fresh = 0; st = 0; menuIdx = 0;
  if (yes) { newGame(); startGame(); } else sfx.menu();
}
function drawFresh() {
  ctx.fillStyle = "rgba(10,4,32,0.72)"; full(); panel(28, 70, 200, 86, true);
  T("처음부터 시작할까요?", SW / 2, 78, { size: 14, align: "center", color: "#ffd34d" }); T("지금까지의 기록이 모두 지워져요", SW / 2, 100, { size: 10.5, align: "center", color: "#ffffff" });
  FRESH.forEach((b, i) => { const s = fresh === i + 1; panel(b.x, 124, 84, 20, s, i ? "#ff5a6a" : undefined); T(b.label, b.x + 42, 128, { size: 11, align: "center", color: s ? "#ffffff" : "#b8acd8" }); });
}
const finalOpen = () => BOSSES.every(b => save.cleared.includes(b.id));
const cellPos = i => ({ x: 7 + (i % 4) * 61.5, y: 21 + (i >> 2) * 77 });
const SBTN = [{ x: 7, w: 40, label: "연구소" }, { x: 50, w: 34, label: "아머" }, { x: 87, w: 70, label: FNAME + " 요새" }, { x: 160, w: 47, label: "보스 러시" }, { x: 210, w: 39, label: "캐릭터" }];
const rushOpen = () => save.cleared.includes("final");
function updateSelect(t) {
  Music.play("select");
  const mv = (a, b) => { selIdx = b; sfx.menu(); };
  if (edge("left")) mv(0, selIdx > 7 ? 8 + (selIdx - 8 + 4) % 5 : selIdx % 4 ? selIdx - 1 : selIdx + 3);
  if (edge("right")) mv(0, selIdx > 7 ? 8 + (selIdx - 8 + 1) % 5 : selIdx % 4 < 3 ? selIdx + 1 : selIdx - 3);
  if (edge("up")) mv(0, selIdx > 7 ? Math.min(7, selIdx - 4) : selIdx > 3 ? selIdx - 4 : 8 + selIdx);
  if (edge("down")) mv(0, selIdx > 7 ? Math.min(3, selIdx - 8) : selIdx < 4 ? selIdx + 4 : selIdx + 4);
  let go = ok();
  if (t) {
    for (let i = 0; i < 8; i++) { const c = cellPos(i); if (t.x >= c.x && t.x < c.x + 58 && t.y >= c.y && t.y < c.y + 74) { selIdx = i; go = true; } }
    SBTN.forEach((b, i) => { if (t.x > b.x && t.x < b.x + b.w && t.y > 174 && t.y < 198) { selIdx = 8 + i; go = true; } });
    if (t.y > 204 && t.x < 70) { state = "title"; st = 0; menuIdx = 0; sfx.menu(); return; }
  }
  if (!go || st < 15) return;
  if (selIdx === 8) { state = "shop"; st = 0; menuIdx = 0; sfx.select(); Music.play("shop"); return; }
  if (selIdx === 9) { openArmor(); return; } if (selIdx === 12) { openCrew(goSelect); return; }
  if (selIdx === 10 && !finalOpen()) { sfx.buzz(); say("8보스를 모두 이기면 열려요", "#ff9ab0"); return; }
  if (selIdx === 11) { if (!rushOpen()) { sfx.buzz(); say(FNAME + "를 이기면 열려요", "#ff9ab0"); return; } rush = 0; curDef = ALL[0]; sfx.select(); startStage(curDef); return; }
  rush = -1; curDef = selIdx === 10 ? FINAL : BOSSES[selIdx]; state = "intro"; st = 0; Music.stop(); sfx.select();
}
function updateShop(t) {
  const n = SHOP.length + 1;
  if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); }
  if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
  let go = ok(); if (t) { const i = Math.floor((t.y - 40) / 21); if (i >= 0 && i < n) { go = menuIdx === i || i === n - 1; menuIdx = i; if (!go) sfx.menu(); } }
  if (!go || st < 12) return;
  if (menuIdx === n - 1) { state = "select"; st = 0; sfx.menu(); return; }
  const it = SHOP[menuIdx], have = save.up[it.id] || 0;
  if (have >= it.max) { sfx.buzz(); say("이미 다 샀어요", "#a8a0d8"); }
  else if (save.bits < it.cost) { sfx.buzz(); say(`별조각이 ${it.cost - save.bits}개 모자라요`, "#ff9ab0"); }
  else { save.bits -= it.cost; save.up[it.id] = have + 1; writeSave(); sfx.win(); say(`${it.name} 완성!`, "#ffd34d"); }
}
function menuItems() { return [...skills(), ...(save.up.candy > 0 ? ["candy"] : []), "ctl", "exit"]; }
const MS = () => Math.min(14, 154 / menuItems().length), MY = i => 40 + i * MS();
function updateMenu(t) {
  if (menuBr) { if (t || Object.values(tapped).some(Boolean)) { menuBr = false; sfx.menu(); } return; } if (edge("breath") || (t && t.y > 194 && t.y <= 216 && t.x >= 24 && t.x <= 232)) { menuBr = true; sfx.select(); return; }
  const items = menuItems(), n = items.length; menuIdx = Math.min(menuIdx, n - 1);
  if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); }
  if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
  if (edge("start")) { state = "play"; sfx.menu(); return; }
  if (t && (t.x < 24 || t.x > 232 || t.y < 8 || t.y > 216)) { state = "play"; sfx.menu(); return; } // 메뉴판 바깥을 누르면 닫혀요
  let go = edge("jump") || edge("shoot"); if (t) { const i = Math.floor((t.y - 38) / MS()); if (i >= 0 && i < n && t.x > 30 && t.x < 226) { menuIdx = i; go = true; } }
  if (!go) return;
  const it = items[menuIdx];
  if (it === "exit") goSelect(); else if (it === "ctl") openControls("menu");
  else if (it === "candy") { if (player.hp >= maxHp()) { sfx.buzz(); say("체력이 이미 가득해요"); } else { save.up.candy--; writeSave(); player.hp = maxHp(); sfx.win(); state = "play"; burst(player.x + 6, player.y + 10, "#8aff9a", 24, 2.6); say("별사탕 냠! 체력 가득!", "#8aff9a"); } }
  else { setSkill(it); state = "play"; prevKeys.shoot = true; }
}
function updateGameOver(t) {
  if (edge("up") || edge("down")) { menuIdx = 1 - menuIdx; sfx.menu(); }
  let go = ok(); if (t && t.y > 146 && t.y < 184) { menuIdx = t.y < 165 ? 0 : 1; go = true; }
  if (go && st > 40) { if (menuIdx === 0) { if (rush >= 0) { rush = 0; curDef = ALL[0]; startStage(curDef); } else if (checkpoint && save.diff < 2) { const o = run; lives = diff().lives; loadStage(curDef, true); run = o; state = "ready"; st = 0; } else startStage(curDef); } else goSelect(); }
}

/* ============ 화면 그리기 ============ */
const actors = {}; // 메뉴 화면에 나오는 주인공들
function show(key, x, y, scale, o, wx, wy) {
  const p = actors[key] || (actors[key] = { face: 1, weapon: "buster", charge: 0, shootAnim: 0, muzzle: 0 }); p.face = 1; Object.assign(p, o);
  if (p.pose === "run") p.phase = frame * 0.29; heroPoseName(p); scarfStep(p, wx || 0, wy || 0, frame); p.neck = p.neck || [-1.8, -24.5]; drawHero(p, x, y, scale, o.white);
}
function space(sp) {
  const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, "#0a0624"); g.addColorStop(0.6, "#241658"); g.addColorStop(1, "#5a2a7a"); ctx.fillStyle = g; full();
  for (let i = 0; i < 70; i++) { const k = 1 + i % 3, W = VW / TF.k + 14, x = ((i * 97.3 * W / 270 - frame * sp * k) % W + W) % W - TF.x / TF.k - 7, y = (i * 53.7) % SH / TF.k - TF.y / TF.k; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.03 + i)); ctx.fillStyle = i % 7 ? "#ffffff" : "#ffd34d"; disc(x, y, i % 9 === 0 ? 1.1 : 0.55); ctx.fill(); } ctx.globalAlpha = 1;
}
function panel(x, y, w, h, on, c) { rrect(x, y, w, h, 5); ctx.fillStyle = on ? "rgba(70,52,150,0.95)" : "rgba(28,20,70,0.88)"; ctx.fill(); ctx.strokeStyle = on ? c || "#ffd34d" : "#5a4aa0"; ctx.lineWidth = on ? 1.8 : 1; ctx.stroke(); }
const HERO0 = () => HERO, titleN = Math.floor(Math.random() * 7);
function drawTitle() { // 아직 안 골랐으면 일곱 명이 돌아가며 앞에 서요
  space(0.25);
  const cy = (frame * 1.4) % 520; if (cy < 300) { for (let i = 0; i < 12; i++) glow(280 - cy + i * 5, cy * 0.4 - i * 2, 8 - i * 0.5, "#ffd34d", 0.5 - i * 0.04); }
  glow(62, 128, 92, "#7a4ae0", 0.65); disc(62, 214, 92, 26); ctx.fillStyle = "#1c1040"; ctx.fill(); disc(62, 212, 84, 20); ctx.fillStyle = "#3a2470"; ctx.fill();
  const HERO = save.picked ? HERO0() : CREW[(Math.floor(frame / 170) + titleN) % CREW.length], me = CREW.indexOf(HERO), rest = CREW.filter(h => h !== HERO), bob = Math.sin(frame * 0.035) * 1.2; // 뒤에는 동료들, 앞에는 내가 고른 캐릭터
  [[8, 172, 0], [108, 172, 1], [30, 180, 2], [88, 180, 3], [14, 200, 4], [104, 200, 5]].forEach(([x, y, i]) => { const h = rest[(i + me) % 6], H = i < 2 ? 88 : i < 4 ? 98 : 104; ctx.globalAlpha = 1; if (heroArt(x, y + Math.sin(frame * 0.035 + i) * 0.8, H, h.id) !== false) { ico("p_" + h.id, x, y + Math.sin(frame * 0.035 + i) * 0.8 - H / 2, H, 1, 0, i < 2 ? "rgba(28,14,70,0.62)" : i < 4 ? "rgba(28,14,70,0.42)" : "rgba(28,14,70,0.2)"); } });
  glow(60, 140, 56 + Math.sin(frame * 0.09) * 6, HERO.col, 0.5); heroArt(60, 219 + bob, 156, HERO.id);
  for (let i = 0; i < 12; i++) { const k = ((frame * 0.006 + i * 0.083) % 1); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.fillStyle = i % 3 ? lite(HERO.col, 0.3) : "#fff0a8"; disc(8 + (i * 41) % 112 - k * 18, 208 - k * 150, 0.7 + i % 3 * 0.35); ctx.fill(); } ctx.globalAlpha = 1;
  if (!drawArt("logo", 176, 98 + Math.sin(frame * 0.03) * 0.8, 88)) T("식세븐즈", 176, 36, { size: 38, align: "center", color: "#ffc93c", ink: "#a8300c", lw: 0.18 });
  if (fresh) { drawFresh(); return; } // 글자는 맨 위에 그려져서, 뒤쪽 메뉴 글자는 잠깐 빼 둬요
  T("일식을 막는 일곱 로봇", 185, 98, { size: 9.5, align: "center", color: "#d8c8ff" });
  titleOpts().forEach((o, i) => { const y = TY0 + i * TYS, s = i === menuIdx; if (s) { panel(120, y - 1.8, 130, 14.4, true); } T(o.label, 185, y, { size: 11, align: "center", color: o.off ? "#756a98" : s ? "#ffffff" : "#b8acd8", max: 122 }); });
  ico("i_star", 134, 217, 9.5); T(save.bits, 141, 212, { size: 10, color: "#ffe9a8" }); T(`하트 ${heartN()}/${HTOP()}`, 249, 212, { size: 10, align: "right", color: "#a8f0ff" });
}
const PORT = { lion: [-1, 64, 1.06], penguin: [0, 62, 1.1], fox: [2, 63, 1.08], eagle: [0, 60, 1.04], octo: [0, 58, 1.04], mantis: [0, 62, 1.03], gorilla: [0, 59, 1.01], bat: [0, 58, 1.05], emperor: [0, 72, 1.02] };
function drawSelect() {
  space(0.5);
  T("보스를 고르세요", 8, 4, { size: 12, color: "#ffd34d" }); ico("i_star", SW - 42, 10.6, 11); T(save.bits, SW - 34, 5, { size: 11, color: "#ffe9a8" });
  BOSSES.forEach((b, i) => {
    const c = cellPos(i), done = save.cleared.includes(b.id), sel = selIdx === i, th = THEMES[b.theme], y = c.y - (sel ? 1.5 : 0);
    if (sel) glow(c.x + 29, y + 34, 56, b.col, 0.7);
    rrect(c.x, y, 58, 73, 6); ctx.fillStyle = "#150d30"; ctx.fill();
    ctx.save(); rrect(c.x + 1.6, y + 1.6, 54.8, 50, 4.6); ctx.clip();
    const bg = sceneReady(b.theme) ? { scene: true } : makeBg(th, b.theme); if (bg.scene) sceneThumb(b.theme, 66, 370, 334, c.x, y, 60, 54); else ctx.drawImage(bg.sky, 0, 60, 640, 480, c.x, y, 60, 54); if (!bg.scene) for (const l of makeBg(th, b.theme).lay) ctx.drawImage(l.c, ((frame * l.sp * 0.6) | 0) % 500, 90, 420, 340, c.x, y, 62, 54);
    const [dx, dy, s] = PORT[b.art]; drawBossArt(b.art, c.x + 29 + dx, y + dy, i % 4 < 2 ? 1 : -1, s, { t: frame + i * 40, run: sel, ph: frame * 0.11 }); if (done && !sel) { ctx.fillStyle = "rgba(20,12,56,0.55)"; ctx.fillRect(c.x, y, 60, 60); } ctx.restore();
    rrect(c.x, y, 58, 73, 6); ctx.strokeStyle = sel ? ((frame >> 3) % 2 ? "#ffffff" : "#ffd34d") : done ? "#4fe07a" : "#6a5ab0"; ctx.lineWidth = sel ? 2 : 1.1; ctx.stroke();
    if (save.rank[b.id]) T(save.rank[b.id], c.x + 9, y + 2.5, { size: 15, align: "center", color: RANKC[save.rank[b.id]], ink: "#2a1048" }); T(b.name, c.x + 29, y + 51.5, { size: 11, align: "center", color: "#ffffff" }); T(done ? "클리어 ★" : b.kind, c.x + 29, y + 62, { size: 8.5, align: "center", color: done ? "#6aff9a" : "#b8acd8" });
    disc(c.x + 50, y + 44, 6.4); paint("rgba(16,10,44,0.8)", 0.9, "#6a5ab0"); partIcon(...PART_AT[b.id], c.x + 50, y + 44, 9.6, !save.parts.includes(b.id)); heartDots(b.id, c.x + 43, y + 7);
  });
  SBTN.forEach((b, i) => { const s = selIdx === 8 + i, on = i < 2 || i > 3 || (i === 2 ? finalOpen() : rushOpen()); panel(b.x, 176, b.w, 20, s, i === 2 ? "#ff5a7a" : "#ffd34d"); if (i === 2 && on) glow(b.x + b.w / 2, 186, 50, "#ff2a4a", 0.3 + 0.2 * Math.sin(frame * 0.1)); T((on ? "" : "🔒 ") + b.label, b.x + b.w / 2, 181, { size: 10.6, align: "center", color: on ? "#ffffff" : "#8a7ec0", max: b.w - 5 }); });
  const d = selIdx < 8 ? BOSSES[selIdx] : null, s = d ? d.tip : ["별조각으로 업그레이드를 사요", `모은 아머 파츠 ${save.parts.length}/8`, finalOpen() ? "마지막 결전! 준비됐나요?" : "8보스를 모두 이기면 열려요", rushOpen() ? `아홉 보스와 연속 대결! ${save.best ? "최고 기록 " + fmt(save.best) : ""}` : FNAME + "를 이기면 열려요", `지금은 ${HERO.name}! 일곱 명 중에 골라요`][selIdx - 8];
  T("◀ 처음", 8, 207, { size: 9, color: "#b8acd8" }); T(s, 158, 206, { size: 10, align: "center", color: "#fff3bd", max: 180 });
}
function drawShop() {
  space(0.2); T("별빛 연구소", 10, 6, { size: 16, color: "#ffd34d" }); ico("i_star", SW - 48, 14.4, 13); T(save.bits, SW - 39, 7, { size: 14, color: "#ffe9a8" });
  T("보스를 잡고 별조각을 모아 식세븐즈를 강하게!", 10, 25, { size: 9, color: "#b8acd8" });
  [...SHOP, null].forEach((it, i) => {
    const y = 40 + i * 21, s = i === menuIdx; panel(8, y, SW - 16, 19.5, s);
    if (!it) { T("돌아가기", SW / 2, y + 4.4, { size: 11, align: "center", color: s ? "#fff" : "#b8acd8" }); return; }
    const have = save.up[it.id] || 0, full = have >= it.max;
    T(it.name, 16, y + 4.4, { size: 11.5, color: s ? "#ffffff" : "#d8ccf4" }); T(it.max > 1 ? `${have}/${it.max}` : full ? "완료" : "", 84, y + 5.4, { size: 9, color: "#6aff9a" });
    T(it.desc, 106, y + 5.6, { size: 9, color: s ? "#fff3bd" : "#a89cd0", max: 96 }); if (!full) { ico("i_star", SW - 40, y + 9.6, 9.4); T(it.cost, SW - 34, y + 4.6, { size: 10.5, color: save.bits >= it.cost ? "#ffe9a8" : "#ff8a9a" }); }
  });
  T(st < 200 || (frame >> 5) % 2 ? "고른 다음 한 번 더 누르면 사요" : "", SW / 2, 206, { size: 9, align: "center", color: "#b8acd8" });
}
function drawIntro() {
  const d = curDef, th = THEMES[d.theme]; ctx.fillStyle = "#08041a"; full();
  const k = ease(Math.min(1, st / 22)), H = 116 * k, y0 = 104 - H / 2;
  ctx.save(); poly([[0, y0 + 12], [SW, y0 - 8], [SW, y0 + H - 6], [0, y0 + H + 12]]); ctx.clip(); const b = makeBg(th, d.theme); if (b.scene) { ctx.save(); ctx.translate(0, 14); ctx.scale(1, 0.88); drawScene(b, st * 9 + 260); ctx.restore(); } else ctx.drawImage(b.sky, 0, 20, SW, 190); if (!b.scene) for (const l of b.lay) ctx.drawImage(l.c, -((st * l.sp * 5) % 250), 20, BGW, 170); for (const l of b.live) { ctx.save(); ctx.translate(-((st * l.sp * 5) % 250) + l.x, 20); ctx.scale(1, 170 / 224); drawLive(l, 0); ctx.restore(); }
  for (let i = 0; i < 12; i++) { ctx.fillStyle = "rgba(255,255,255,0.13)"; ctx.fillRect(((i * 71 - st * 9) % 330 + 330) % 330 - 60, 50 + (i * 37) % 110, 60, 1.2); }
  const x = lerp(330, 128, ease(clamp((st - 14) / 22, 0, 1))), A = { t: frame, wind: st > 58 && st < 90 ? Math.min(1, (st - 58) / 14) : 0, atk: st >= 90 && st < 125 ? 1 - (st - 90) / 35 : 0, run: st < 36, ph: st * 0.2, roar: st >= 38 && st < 60 };
  if (st > 40) glow(x, 100, 100, d.col, 0.6); drawBossArt(d.art, x, 168, -1, d.final ? 2.1 : 2.3, A, st > 38 && st < 44 ? "#ffffff" : null); ctx.restore();
  for (const [a, s] of [[y0 + 12, -20], [y0 + H + 12, -18]]) { ctx.strokeStyle = d.col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, a); ctx.lineTo(SW, a + s); ctx.stroke(); }
  if (st === 40) { sfx.roar(); shake = 8; }
  if (st > 46) { const n = clamp((st - 46) / 14, 0, 1); T(d.kind, 20 - (1 - n) * 60, 14, { size: 13, color: "#ffe9a8", alpha: n }); T(d.name, SW / 2, 172 + (1 - n) * 20, { size: 30, align: "center", color: "#ffffff", ink: dark(d.col, 0.6), lw: 0.2, alpha: n }); }
  if (st > 80) T(d.tip, SW / 2, 207, { size: 10.5, align: "center", color: "#d8ccf4", max: 240 });
}
let menuBr = false;
function drawMenu() {
  ctx.fillStyle = "rgba(8,4,26,0.78)"; full(); if (menuBr) { panel(8, 10, 240, 204, false); drawForms(HERO.id, 16, 16, 224); T("아무 버튼이나 누르면 돌아가요", SW / 2, 196, { size: 10, align: "center", color: "#ffd34d" }); return; }
  panel(30, 12, 196, 200, false); T(skills().length ? "기술 고르기" : "잠깐 멈춤", SW / 2, 19, { size: 13, align: "center", color: "#ffd34d" });
  menuItems().forEach((w, i) => {
    const y = MY(i), s = i === menuIdx; if (s) panel(36, y - 2, 184, Math.min(14, MS() + 1), true);
    if (w === "ctl") T("조작 바꾸기", 58, y, { size: 10, color: s ? "#fff" : "#8ff0ff" });
    else if (w === "exit") T("스테이지 나가기", 58, y, { size: 10, color: s ? "#fff" : "#b8acd8" });
    else if (w === "candy") { star(47, y + 5, 4.4, 2.2); paint("#ff8ad8", 1); T(`별사탕 먹기 ×${save.up.candy}`, 58, y, { size: 10, color: "#ffc8ec" }); }
    else { const c = WEAPONS[w]; skIcon(w, 47, y + 5, 6); T(c.name, 58, y, { size: 10, color: s ? "#fff" : w === player.skill ? "#ffd34d" : "#d8ccf4" }); T(`마나 ${skCost(w)}`, 214, y + 0.6, { size: 9, align: "right", color: mana >= skCost(w) ? "#8fd0ff" : "#ff9aa8" }); }
  });
  T(`목숨 ${lives} · 별조각 ${runBits} · ${tch() ? "여기를 누르면" : KN("F") + ":"} 7형 보기`, SW / 2, 199, { size: 9, align: "center", color: "#ffd34d" });
}
function drawGetWeapon() {
  space(1); const id = lastGot || curDef.id, w = WEAPONS[id], k = ease(clamp((st - 10) / 40, 0, 1));
  glow(128, 104, 60 + 50 * k, w.O, 0.8); for (let i = 0; i < 12; i++) at(128, 104, i / 12 * TAU + frame * 0.006, () => { poly([[24, -2], [130, -9], [130, 9], [24, 2]]); ctx.fillStyle = rgba(w.O, 0.09 * k); ctx.fill(); });
  const f = st % 120; show("got", st > 74 ? 66 : 122, 146, st > 74 ? 2.8 : 3.4, { weapon: st < 34 ? "buster" : id, pose: st < 70 ? "win" : null, onGround: true, shootAnim: st > 74 && (st - 75) % 80 < 26 ? 9 : 0, muzzle: st > 74 && (st - 75) % 80 < 8 ? 3 : 0, white: st > 24 && st < 42 && (st >> 1) % 2 }, 0, 0); if (st > 74) skillDemo(id, 108, 126, 128, st - 75);
  T("새 기술 획득!", SW / 2, 10, { size: 22, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(wpnName(id), SW / 2, 152, { size: 20, align: "center", color: lite(w.O, 0.3) }); T(w.desc, SW / 2, 174, { size: 11, align: "center", color: "#ffffff" }); T(`${KN("D", "기술")}: 마나를 쓰고 기술이 나가요!`, SW / 2, 34, { size: 10.5, align: "center", color: "#8fd8ff" });
  const wk = BOSSES.filter(b => b.weak === id && !save.cleared.includes(b.id)).map(b => b.name);
  T(finalOpen() ? FNAME + " 요새가 열렸어요!" : wk.length ? `힌트: ${wk.join(", ")}에게 잘 통할지도?` : `별조각 ${runBits}개를 모았어요`, SW / 2, 191, { size: 10, align: "center", color: finalOpen() ? "#ff8a9a" : "#d8c8ff" });
  if (st > 60 && (frame >> 4) % 2) T("눌러서 계속", SW / 2, 207, { size: 9, align: "center", color: "#b8acd8" });
  if (st > 20 && st <= 74) { texts = []; drawCut({ t: 74 - st + 1, max: 54, kind: "get", weapon: id }); }
}
function drawGameOver() {
  space(0.1); glow(128, 118, 60, "#5a3bd0", 0.6); show("over", 128, 140, 2.3, { pose: "land", face: 1 }, 0, 0);
  T("게임 오버", SW / 2, 18, { size: 28, align: "center", color: "#ff6a7a", ink: "#4a0c2a" }); T("식세븐즈는 포기하지 않아요!", SW / 2, 50, { size: 11, align: "center", color: "#d8c8ff" });
  ["다시 도전", "스테이지 고르기"].forEach((o, i) => { const y = 148 + i * 19; panel(68, y, 120, 16, i === menuIdx); T(o, SW / 2, y + 2.4, { size: 11, align: "center", color: i === menuIdx ? "#fff" : "#b8acd8" }); });
  T(rush < 0 && checkpoint && save.diff < 2 ? "저장한 깃발에서 다시 시작해요" : "별조각은 그대로 남아 있어요. 연구소에 들러 보세요", SW / 2, 196, { size: 9, align: "center", color: "#ffe9a8" });
}
function drawEnding() {
  space(0.12); const y0 = 224 - st * 0.42; let y = y0;
  T("별빛이 돌아왔어요!", SW / 2, y, { size: 22, align: "center", color: "#ffd34d", ink: "#7a300c" }); y += 40;
  for (const s of TXT("end", ["식세븐즈가 딩동T의 시험을 통과하고", "마을 하늘에 별빛을 되돌렸어요.", "이제 밤이 와도 무섭지 않아요."])) { T(s, SW / 2, y, { size: 12, align: "center" }); y += 20; }
  y += 26;
  BOSSES.forEach((b, i) => { if (y > -60 && y < SH + 60) { const l = i % 2; drawBossArt(b.art, l ? 190 : 66, y + 40, l ? -1 : 1, 1.1, { t: frame }); T(b.name, l ? 90 : 166, y + 8, { size: 15, align: "center" }); T(b.kind, l ? 90 : 166, y + 26, { size: 10, align: "center", color: "#b8acd8" }); } y += 58; });
  y += 64; const ey = Math.max(84, y); T("고마워요, 식세븐즈!", SW / 2, ey - 60 + 0, { size: 20, align: "center", color: "#ffd34d" });
  glow(128, ey + 60, 80, "#ffd34d", 0.4); CREW.forEach((h, n) => { const d = Math.abs(n - 3); if (!heroArt(128 + (n - 3) * 32, ey + 108 - d * 2 + Math.sin(frame * 0.05 + n) * 1.4, 92, h.id)) show("end", 128, ey + 98, 2.8, { pose: "win" }, 0.5, 0); if (h.nick) { T(h.name, 128 + (n - 3) * 32, ey + 105, { size: 10, align: "center", color: lite(h.col, 0.5) }); } });
  if (ey < 90) T("보스 러시가 열렸어요! · 눌러서 처음으로", SW / 2, 206, { size: 9, align: "center", color: "#b8acd8" });
}
function drawRushWin() { space(1); glow(128, 120, 90, "#ffd34d", 0.5); if (!heroArt(128, 160, 114)) show("rush", 128, 156, 3.4, { pose: "win" }, 0.7, 0); T("보스 러시 완주!", SW / 2, 16, { size: 26, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(`기록 ${fmt(clock)}`, SW / 2, 164, { size: 17, align: "center" }); T(`최고 기록 ${fmt(save.best || clock)}`, SW / 2, 186, { size: 11, align: "center", color: "#d8c8ff" }); }

/* ============ 캐릭터 도감 ============ */
let dexPage = 0, dexPose = null; const DEX_PAGES = 6; let dexBr = 0;
function updateDex(t) {
  Music.play("title");
  const nx = edge("right") || (t && t.x > SW - 60 && t.y > 200), pv = edge("left") || (t && t.x < 60 && t.y > 200);
  if (dexPage === 2 && (edge("up") || edge("down") || (t && t.y > 24 && t.y < 186 && t.x > 40 && t.x < SW - 40))) { dexBr = (dexBr + (edge("up") ? 6 : 1)) % 7; sfx.menu(); return; }
  if (nx || pv) { dexPage = (dexPage + (nx ? 1 : DEX_PAGES - 1)) % DEX_PAGES; st = 0; sfx.menu(); }
  else if (edge("shoot") || (t && t.y < 200)) { BONES = !BONES; sfx.menu(); }
  if (edge("start") || edge("jump") || (t && t.y > 200 && t.x >= 60 && t.x <= SW - 60)) { BONES = false; state = "title"; st = 0; menuIdx = 0; sfx.select(); }
}
function drawDex() {
  space(0.1); T(["움직임 만들기", "식세븐즈 일곱 명", "호흡 일곱 형", "보스에게 얻는 기술", "보스 도감", "졸개 도감"][dexPage], SW / 2, 5, { size: 14, align: "center", color: "#ffd34d" }); T(`${dexPage + 1}/${DEX_PAGES}`, SW - 8, 7, { size: 9, align: "right", color: "#b8acd8" });
  const bones = BONES, foot = s => T(s, SW / 2, 190, { size: 9.5, align: "center", color: "#fff3bd", max: 240 });
  if (dexPage === 0) {
    [["서 있기", { pose: "idle" }, 0, 0], ["달리기", { pose: "run" }, 1.5, 0], ["대시", { pose: "dash" }, 2.6, 0], ["점프", { pose: frame % 80 < 40 ? "rise" : "fall" }, 1.2, frame % 80 < 40 ? -2 : 2], ["벽 타기", { pose: "wall" }, 0, 0.8], ["모아 쏘기", { pose: "idle", shootAnim: 5, charge: frame % 120, muzzle: frame % 120 < 8 ? 4 : 0 }, 0, 0], ["아야!", { pose: "hurt" }, -1, 0], ["이겼다!", { pose: "win" }, 0, 0]].forEach(([n, o, wx, wy], i) => {
      const x = 8 + (i % 4) * 61.5, y = 24 + (i >> 2) * 82; panel(x, y, 56, 66, false); BONES = bones; show("dex" + i, x + 27, y + 57, 1.4, { wear: NOGEAR, ...o }, wx, wy); BONES = false; T(n, x + 28, y + 68, { size: 10, align: "center" }); }); BONES = bones;
    foot("관절의 각도만 조금씩 바꿔서 움직임을 만들어요");
  } else if (dexPage === 1) {
    CREW.forEach((h, i) => { const x = i < 4 ? 8 + i * 61.5 : 38.8 + (i - 4) * 61.5, y = i < 4 ? 22 : 106, on = h === HERO; panel(x, y, 56, 64, on, h.col); glow(x + 28, y + 34, 30, h.col, 0.45); heroArt(x + 28, y + 61 + Math.sin(frame * 0.05 + i) * 0.6, 57, h.id); if (h.nick) T(h.nick, x + 28, y + 75.6, { size: 7.4, align: "center", max: 60, color: "#ffd34d" }); T(`${h.name} · ${h.role}`, x + 28, y + 65.4, { size: 9.6, align: "center", max: 60, color: lite(h.col, 0.5) }); });
    foot("첫 화면이나 보스 고르기 화면에서 언제든 바꿀 수 있어요");
  } else if (dexPage === 2) {
    drawForms(CREW[dexBr].id, 14, 22, 228); foot("위·아래를 누르거나 화면을 두드리면 다음 친구"); 
  } else if (dexPage === 3) {
    WORDER.forEach((w, i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82, met = unlocked().includes(w); panel(x, y, 45, 62, false); const o = OV; if (!met) OV = "#3a2f80"; show("w" + i, x + 21, y + 54, 1.35, { weapon: w, pose: i % 2 ? "run" : "idle", shootAnim: i % 2 ? 0 : 5 }, i % 2 ? 1.2 : 0, 0); OV = o; T(met ? WEAPONS[w].name : "???", x + 22.5, y + 64, { size: 9, align: "center", color: lite(WEAPONS[w].O, 0.3), max: 47 }); });
    foot("보스를 이기면 얻고, 마나를 써서 써요");
  } else if (dexPage === 4) {
    ALL.forEach((b, i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82, met = save.cleared.includes(b.id); panel(x, y, 45, 62, false); ctx.save(); rrect(x + 1, y + 1, 43, 60, 4); ctx.clip(); drawBossArt(b.art, x + 22, y + 58, 1, b.final ? 0.78 : b.fly ? 0.76 : 0.88, { t: frame + i * 30, run: 1, ph: frame * 0.1 + i }, met ? null : "#3a2f80"); ctx.restore(); T(met ? b.name : "???", x + 22.5, y + 64, { size: 10, align: "center" }); T(met ? b.kind : "", x + 22.5, y + 74, { size: 8, align: "center", color: "#b8acd8" }); });
    foot("보스를 물리치면 도감에 모습이 나타나요");
  } else {
    [["walker", "태엽 딱정벌레"], ["flyer", "꼬마 드론"], ["turret", "눈알 포탑"], ["hopper", "용수철 개구리"], ["guard", "방패 병사"], ["bomber", "폭탄 비행선"], ["diver", "가시 박쥐"], ["mine", "떠돌이 기뢰"], ["golem", "문지기 골렘"]].forEach(([k, n], i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82; panel(x, y, 45, 62, false); const e = actors["e" + k] || (actors["e" + k] = { type: k, dir: -1, mode: 1, onGround: true, vx: 0.4, vy: 0, aim: 3.2 }); e.cd = 60 - frame % 60; e.th = THEMES[BOSSES[i % 8].theme]; e.open = frame % 200 < 80; drawEnemyArt(e, x + 22, y + (k === "golem" || k === "guard" ? 56 : 48), ({ golem: 1.1, guard: 1.45, bomber: 1.4, walker: 1.7, flyer: 1.45 })[k] || 1.6); T(n, x + 22.5, y + 64, { size: 9, align: "center", max: 47 }); });
    foot("방패 병사는 방패를 든 순간을 노리거나 모아 쏘기로!");
  }
  T("◀ 이전", 8, 206, { size: 10, color: "#d8c8ff" }); T("다음 ▶", SW - 8, 206, { size: 10, align: "right", color: "#d8c8ff" }); T("처음으로", SW / 2, 206, { size: 10, align: "center", color: "#ffd34d" });
}

/* ============ 그리기와 루프 ============ */
/* 도트 모드: 화면을 2배 크기로만 그리고 또렷하게 키워요 */
let sideN = 0; const BOXED = { story: 1, intro: 1, ending: 1 };
function syncDot() { if (!!save.dot === document.documentElement.classList.contains("dot")) return; document.documentElement.classList.toggle("dot", !!save.dot); applyQ(); }
/* 화질: 자동(느리면 저절로 낮추고 사흘 동안 기억해요), 가볍게, 선명하게 */
const dropTiles = () => { for (const k in tileMemo) { freeCv(tileMemo[k]); delete tileMemo[k]; } }; // 해상도가 바뀌면 발판도 새 크기로
function applyQ() {
  const a = save.qa, old = a && Date.now() - a.t < 2.6e8; let s = SC0; LITE = 0; if (save.q === 1) { s = 2; LITE = 1; } else if (save.q === 2) s = 4; else if (old) { s = clamp(a.s, 2, SC0); LITE = a.l; }
  if (save.dot) s = 2; if (SC !== s) { setRes(s); dropTiles(); } fpsN = fpsT = slowN = 0; layout();
}
function slowDown(a) { // a: 한 장면에 걸리는 시간. 많이 느리면 한 번에 여러 단계를 낮춰서 덜컥거림을 줄여요
  const s0 = SC, l0 = LITE; let s = SC; if (s > 2) { s = a > 26 ? 2 : s - 1; if (a > 34) LITE = Math.max(LITE, 1); } else if (LITE < 2) LITE++; if (s === s0 && LITE === l0) return;
  if (s !== s0) { setRes(s); dropTiles(); } if (LITE !== l0) layout(); save.qa = { s: save.dot ? (save.qa || { s: SC0 }).s : SC, l: LITE, t: Date.now() }; writeSave();
}
function draw() {
  syncDot(); syncUi(); if (++sideN % 10 === 0) drawSides(); ctx = mainCtx; resized = false; OV = null; FLAT = false; TF = { x: 0, y: 0, k: 1 };
  // 앞 장면을 먼저 지워요. 배경 그림이 비어 있어도 잔상이 남지 않아요
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = stage && VISTA[stage.def.theme] ? VISTA[stage.def.theme].c : "#0c0a1c"; ctx.fillRect(0, 0, scr.width, scr.height); ctx.setTransform(SC, 0, 0, SC, 0, 0);
  ctx.save();
  if (shake > 0 && !REDUCED && !save.calm) ctx.translate(rnd(-1, 1) * Math.min(shake, 5) * 0.5, rnd(-1, 1) * Math.min(shake, 5) * 0.5);
  const S = { title: drawTitle, select: drawSelect, shop: drawShop, armor: drawArmor, crew: drawCrew, getpart: drawGetPart, intro: drawIntro, getweapon: drawGetWeapon, gameover: drawGameOver, ending: drawEnding, story: drawStory, result: drawResult, deco: drawDeco, settings: drawSettings, controls: drawControls, practiced: drawPracticed, rushwin: drawRushWin, dex: drawDex }[state];
  if (S) inUI(0.5, 0.5, () => { if (BOXED[state]) { ctx.fillStyle = "#08041a"; full(); ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.clip(); } S(); });
  else {
    if (focus && state === "play") { const k = 1 + 0.55 * ease(Math.min(1, (110 - focus.t) / 14)) * Math.min(1, focus.t / 24), fx = clamp(focus.x - cam.x, 60, VW - 60), fy = clamp(focus.y, 70, SH - 40); ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy); }
    drawWorld(); ctx.restore(); ctx.save(); drawHUD(); if (talk) inUI(0.5, 0, drawTalk); if (cut && state === "play") { texts = []; inUI(0.5, 0.5, () => drawCut(cut)); }
    if (state === "ready") { inUI(0.5, 0.5, () => { const k = Math.min(1, st / 12) * Math.min(1, (78 - st) / 12); T(curDef.practice ? "연습장" : curDef.name + " 스테이지", SW / 2, 74, { size: 13, align: "center", alpha: clamp(k, 0, 1) }); T(st > 40 ? "출동!" : "준비", SW / 2, 90, { size: 26, align: "center", color: "#ffd34d", ink: "#7a300c", alpha: clamp(k, 0, 1) }); }); }
    if (state === "menu") { texts = []; inUI(0.5, 0.5, drawMenu); }
  }
  inUI(0.5, 0.5, () => { if (toast && (S || state === "menu")) T(toast.s, SW / 2, 100, { size: 14, align: "center", color: toast.c, alpha: Math.min(1, toast.t / 20), max: 240 }); });
  if (flash > 0 && !REDUCED) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`; full(); }
  inUI(0.5, 0, drawAch); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); flushText();
}
/* 그리다가 문제가 생기면 화면 상태를 처음으로 되돌리고 한 번 더 그려요. 그래도 안 되면 다음 장면에서 다시 해요 */
let errN = 0, errAt = 0;
function paintFrame() {
  for (let i = 0; i < 2; i++) try { draw(); return; } catch (e) {
    ctx = mainCtx; texts = []; scr.width = scr.width; const now = performance.now(); // 크기를 다시 넣으면 저장된 상태가 모두 풀려요
    if (now - errAt > 1500) { errAt = now; dumpCaches(); } if (errN++ < 5) setTimeout(() => { throw e; });
  }
}
/* 견본 그림이 지워졌는지 가끔 살펴요. 지워졌으면 다른 그림도 지워졌을 테니 모두 다시 그려요 */
const probe = document.createElement("canvas"), peek = document.createElement("canvas"); probe.width = probe.height = 160; peek.width = peek.height = 1;
const peekG = peek.getContext("2d", { willReadFrequently: true }); let probeT = 0;
function fillProbe() { const g = probe.getContext("2d"); if (g) { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 160, 160); } }
fillProbe(); onDump(fillProbe);
/* 큰 그림은 먼저 작은 그래픽 그림칸(hop)에 줄여 그린 다음 읽어요. 통째로 읽으면 폰이 순간 멈칫해요 */
let hop = null; const blank = (c, big) => { try { if (big) { if (!hop) hop = newCv(160, 160); const h = hop.getContext("2d"); h.clearRect(0, 0, 160, 160); h.drawImage(c, 0, 0, 160, 160); c = hop; } peekG.clearRect(0, 0, 1, 1); peekG.drawImage(c, 0, 0, c.width, c.height, 0, 0, 1, 1); return peekG.getImageData(0, 0, 1, 1).data[3] < 200; } catch (e) { return false; } };
function checkCaches(all) {
  if (!peekG) return; const b = all && stage && bgMemo[stage.def.theme]; if (b && b.scene ? blank(b.lay[0].c, true) : blank(probe)) dumpCaches();
}
for (const n of ["contextlost", "contextrestored"]) scr.addEventListener(n, () => { dumpCaches(); sideKey = ""; });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { checkCaches(true); sideKey = ""; } });
let holdT = 0, last = performance.now(), acc = 0, fpsN = 0, fpsT = 0, slowN = 0;
/* 화면이 바뀌는 간격은 조금씩 흔들려요. 흔한 간격(60, 90, 120, 144번)에 맞춰 주면 떨림이 없어져요 */
const STEP = 1000 / 60, snapDt = d => { for (const h of [STEP, 1000 / 120, 1000 / 90, 1000 / 144, 1000 / 30]) if (Math.abs(d - h) < h * 0.13) return h; return d; };
let quietAt = 0; // 이때까지는 느려도 화질을 낮추지 않아요 (불러오는 중)
function loop(now) {
  requestAnimationFrame(loop); // 먼저 예약해 두면 그림 하나가 잘못돼도 게임이 멈추지 않아요
  const dt = now - last; last = now; acc += Math.min(67, snapDt(dt)); let n = 0; if (dt < 200) fpsT += dt;
  while (acc >= STEP - 0.05) { if (!holdT) update(); acc -= STEP; n++; } if (acc < 0) acc = 0;
  if (!n && !resized) return; // 움직인 것이 없으면 다시 그리지 않아요. 1초에 120번 바뀌는 폰에서 일이 절반으로 줄어요
  warmStep(dt); paintFrame(); if (++probeT % 120 === 0) checkCaches(probeT % 1200 === 0);
  // 느린 기기에서는 2초 안에 알아채고 빛·먼지·해상도를 줄여서 부드럽게
  if (document.hidden || save.q || dt >= 200 || state === "ready" || now < quietAt) { fpsN = fpsT = slowN = 0; if (!quietAt) quietAt = now + 2500; }
  else if (++fpsN >= 40) { const a = fpsT / fpsN; slowN = a > 20.5 ? slowN + 1 : 0; fpsN = fpsT = 0; if (slowN >= 2) { slowN = 0; slowDown(a); } }
  if (resized) paintFrame();
}
if (document.fonts && document.fonts.load) document.fonts.load('24px "Do Hyeon"', /*GLYPHS*/"가"/*GLYPHS*/).catch(() => {});

booted = true; applyKeys(); applyQ();
/* 시험용 도구 (개발 확인용) */
window.__starbot = { draw: () => draw(), ctl: () => ({ state, menuIdx, binds: { ...binds }, pad: padSet, rebind, edit: !!padEdit, keys: { ...KEYMAP }, held: Object.keys(keys).filter(k => keys[k]) }),
  songs: () => Object.keys(SONGS), music: () => Music.name, view: () => [VW, SC],
  render: async (name, sec) => { const s = SONGS[name], ac = new OfflineAudioContext(2, 22050 * sec, 22050), A = buildAudio(ac), sp = 60 / s.bpm / 4; let n = 0; for (let t = 0; t < sec - 0.5; t += sp) playStep(A, s, n++, t + 0.02, sp, false); return ac.startRendering(); },
  info: () => ({ mhp: player && maxHp(), eb: (eBullets || []).map(b => [b.x, b.y, b.vx, b.vy || 0, b.r || 5]), hz: (hazards || []).map(h => [h.type, h.x, h.t]), mana, fury: boss && boss.fury, state, st, lives, hp: player && player.hp, x: player && Math.round(player.x), y: player && Math.round(player.y), ground: player && player.onGround, wall: player && player.wall, dash: player && player.dash, roomX: stage && stage.roomX, W: stage && stage.W, res: SC, lite: LITE, px: boss && Math.round(boss.x), py: boss && Math.round(boss.y),
    boss: boss && { hp: boss.hp, intro: boss.intro, dead: boss.dead, phase: boss.phase, rage: boss.rage, x: boss.x, y: boss.y, act: boss.act, dashing: boss.dashing }, awake: player && player.awake, star: player && player.star, cut: cut && cut.kind, cleared: save.cleared.slice(), bits: save.bits, seeds: save.seeds.slice(), rush, weapon: player && player.skill }),
  god: v => { god = v !== false; },
  zone: () => { const z = zoneOn(); return z && { kind: z.kind, t: z.t, cx: z.cx, lx: z.lx, wx: z.wx, lava: z.lava, plats: z.plats && z.plats.map(m => [m.x, m.y, m.w]), obs: z.obs, x0: z.x0, x1: z.x1 }; }, zones: () => zones.map(z => [z.kind, z.x0, z.x1, z.done]), run: () => run, over: () => { eBullets = []; }, talk: () => !!talk, reTalk: () => talkSeen.clear(), practice: () => startStage(PRACTICE), full: () => save, dmgAll: () => { boss.hp = 1; },
  play: i => { rush = -1; curDef = ALL[i]; startStage(curDef); state = "play"; ALL.forEach(d => talkSeen.add(d.id)); talkSeen.add("final2"); },
  noHearts: () => { save.hearts = []; save.seeds = []; }, tile: (x, y) => tileAt(x, y),
  warmN: () => { warmStep(); return warmQ.length; }, q: v => { if (v !== undefined) { save.q = v; save.qa = null; applyQ(); } return [SC, LITE, save.q || 0, save.qa]; },
  goto: s => { state = s; st = 0; }, step: n => { for (let i = 0; i < n; i++) update(); }, st: n => { st = n; },
  warp: x => { player.x = x === undefined ? (stage.roomX - 1) * TILE : x; player.y = 12 * TILE - 21; cam.x = clamp(player.x - 100, 0, stage.W * TILE - VW); },
  parts: (a, w) => { save.parts = a === "all" ? Object.keys(PART_AT) : a; save.wear = w; calcAR(); player && (player.skCd = 0); }, armor: () => openArmor(), arm: () => ({ h: player.h, duck: player.duck, met: player.met, skCd: player.skCd, shCd: player.shCd, wear: save.wear, parts: save.parts, pb: pBullets.map(b => b.kind), pk: pickups.filter(k => k.kind === "part").map(k => [k.x, k.y]) }), hurt: (n, x) => hurtPlayer(n, x), hero: id => setHero(id), crew: () => openCrew(goSelect), hold: v => { holdT = v; }, chat: () => talkSeen.clear(), star: n => { player.star = n; }, form: f => { player.star = 100; if (f === 5) { player.y -= 34; player.vy = -2; player.onGround = false; } useBreath(f); return player.br && player.br.f; }, br: () => player.br && [player.br.id, player.br.f, player.br.t], act: a => { boss.intro = false; boss.hp = boss.max; player.lock = 0; boss.wind = 0; boss.act = null; boss.cool = bossAct(boss, a); }, ph2: () => { boss.intro = false; boss.hp = 0.1; boss.inv = 0; damageBoss(boss, { wk: "buster", x: 0, y: 0, w: 1, h: 1 }); boss.intro = false; boss.hp = boss.max; player.lock = 0; talk = null; }, haz: () => hazards.map(h => [h.type, h.t, h.ans]), line: () => talk && talk.L.map(q => q.join(":")), weap: w => { save.cleared = BOSSES.map(b => b.id); setSkill(w); mana = MANA; }, got: id => { lastGot = id; state = "getweapon"; st = 0; }, drop: (kind, amt, dx) => pickups.push({ x: player.x + dx, y: player.y, w: 10, h: 10, vx: 0, vy: 0, kind, amt, id: "x", life: -1, fix: true }), shots: () => pBullets.map(b => [b.kind, Math.round(b.x), Math.round(b.y), b.dead ? 1 : 0]), foes: () => enemies.map(e => [e.type, Math.round(e.x), e.hp]), getpart: id => getPart(id), clearAll: () => { save.cleared = BOSSES.map(b => b.id); writeSave(); }, unlockAll: () => { save.cleared = ALL.map(b => b.id); }, bits: n => { save.bits = n; }, weapon: w => { player.skill = w; }, mana: v => { if (v !== undefined) mana = v; return mana; }, lives: v => { if (v) lives = v; return lives; }, fall: () => fallPit(), cast: () => castSkill(), star: n => { player.star = n; }, bossHp: n => { boss.hp = n; }, key: (k, v) => { if (v && !keys[k]) tapped[k] = true; keys[k] = v; },
  map: () => map.map(r => r.join("")), segs: () => { const o = []; let x = 0; for (const n of curDef.segs) { o.push([n, x, SEG[n].w]); x += SEG[n].w; } return o; }, dex: n => { state = "dex"; dexPage = n; }, sel: i => { selIdx = i; },
};
requestAnimationFrame(loop);
