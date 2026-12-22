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
    case "settings": updateSettings(t); break;
    case "practiced": if (st > 60 && (ok() || t)) goSelect(); break;
    case "select": updateSelect(t); break;
    case "shop": updateShop(t); break;
    case "armor": updateArmor(t); break;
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
      if (edge("start")) { state = "menu"; menuIdx = Math.max(0, unlocked().indexOf(player.weapon)); sfx.menu(); break; }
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
        lives--; writeSave();
        if (lives <= 0) { state = "gameover"; st = 0; menuIdx = 0; }
        else { const w = player.weapon; loadStage(curDef, true); player.weapon = w; state = "ready"; st = 0; }
      }
      break;
    case "getweapon":
      if (st === 1) { lastGot = curDef.id; sfx.win(); }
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

let sure = 0;
function titleOpts() {
  const n = save.cleared.filter(id => id !== "final").length;
  return [{ id: "cont", label: save.cleared.length || save.bits || save.story ? `이어하기 (${n}/8)` : "시작하기" }, { id: "practice", label: "연습하기" }, { id: "dex", label: "캐릭터 도감" }, { id: "deco", label: "꾸미기 · 도전 과제" }, { id: "set", label: "설정" }];
}
const TY0 = 126, TYS = 15.4;
function updateTitle(t) {
  Music.play("title");
  const n = titleOpts().length; menuIdx = Math.min(menuIdx, n - 1);
  if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); }
  if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
  let go = ok(); if (t && t.x > 118) { const i = Math.floor((t.y - TY0 + 2) / TYS); if (i >= 0 && i < n) { menuIdx = i; go = true; } }
  if (!go || st < 15) return;
  const id = titleOpts()[menuIdx].id, prac = () => { rush = -1; startStage(PRACTICE); };
  if (id === "dex") { state = "dex"; st = 0; dexPage = 0; sfx.select(); }
  else if (id === "practice") { sfx.select(); prac(); }
  else if (id === "deco") { state = "deco"; st = 0; deco = 0; selSkin = SKINS.indexOf(mySkin()); sfx.select(); }
  else if (id === "set") { state = "settings"; st = 0; menuIdx = 0; sfx.select(); }
  else { selIdx = 0; sfx.select(); if (!save.story) openStory(save.practice || save.cleared.length ? goSelect : prac); else goSelect(); }
}
const finalOpen = () => BOSSES.every(b => save.cleared.includes(b.id));
const cellPos = i => ({ x: 7 + (i % 4) * 61.5, y: 21 + (i >> 2) * 77 });
const SBTN = [{ x: 7, w: 48, label: "연구소" }, { x: 59, w: 48, label: "아머" }, { x: 111, w: 80, label: "이클립스 요새" }, { x: 195, w: 54, label: "보스 러시" }];
const rushOpen = () => save.cleared.includes("final");
function updateSelect(t) {
  Music.play("select");
  const mv = (a, b) => { selIdx = b; sfx.menu(); };
  if (edge("left")) mv(0, selIdx > 7 ? 8 + (selIdx - 8 + 3) % 4 : selIdx % 4 ? selIdx - 1 : selIdx + 3);
  if (edge("right")) mv(0, selIdx > 7 ? 8 + (selIdx - 8 + 1) % 4 : selIdx % 4 < 3 ? selIdx + 1 : selIdx - 3);
  if (edge("up")) mv(0, selIdx > 7 ? selIdx - 4 : selIdx > 3 ? selIdx - 4 : 8 + selIdx);
  if (edge("down")) mv(0, selIdx > 7 ? selIdx - 8 : selIdx < 4 ? selIdx + 4 : selIdx + 4);
  let go = ok();
  if (t) {
    for (let i = 0; i < 8; i++) { const c = cellPos(i); if (t.x >= c.x && t.x < c.x + 58 && t.y >= c.y && t.y < c.y + 74) { selIdx = i; go = true; } }
    SBTN.forEach((b, i) => { if (t.x > b.x && t.x < b.x + b.w && t.y > 174 && t.y < 198) { selIdx = 8 + i; go = true; } });
    if (t.y > 204 && t.x < 70) { state = "title"; st = 0; menuIdx = 0; sfx.menu(); return; }
  }
  if (!go || st < 15) return;
  if (selIdx === 8) { state = "shop"; st = 0; menuIdx = 0; sfx.select(); return; }
  if (selIdx === 9) { openArmor(); return; }
  if (selIdx === 10 && !finalOpen()) { sfx.buzz(); say("8보스를 모두 이기면 열려요", "#ff9ab0"); return; }
  if (selIdx === 11) { if (!rushOpen()) { sfx.buzz(); say("이클립스를 이기면 열려요", "#ff9ab0"); return; } rush = 0; curDef = ALL[0]; sfx.select(); startStage(curDef); return; }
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
function menuItems() { return [...unlocked(), ...(save.up.candy > 0 ? ["candy"] : []), "exit"]; }
const MY = i => 40 + i * 14;
function updateMenu(t) {
  const items = menuItems(), n = items.length; menuIdx = Math.min(menuIdx, n - 1);
  if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); }
  if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
  if (edge("start")) { state = "play"; sfx.menu(); return; }
  let go = edge("jump") || edge("shoot"); if (t) { const i = Math.floor((t.y - 38) / 14); if (i >= 0 && i < n && t.x > 30 && t.x < 226) { menuIdx = i; go = true; } }
  if (!go) return;
  const it = items[menuIdx];
  if (it === "exit") goSelect();
  else if (it === "candy") { if (player.hp >= maxHp()) { sfx.buzz(); say("체력이 이미 가득해요"); } else { save.up.candy--; writeSave(); player.hp = maxHp(); sfx.win(); state = "play"; burst(player.x + 6, player.y + 10, "#8aff9a", 24, 2.6); say("별사탕 냠! 체력 가득!", "#8aff9a"); } }
  else { setWeapon(it); state = "play"; prevKeys.shoot = true; }
}
function updateGameOver(t) {
  if (edge("up") || edge("down")) { menuIdx = 1 - menuIdx; sfx.menu(); }
  let go = ok(); if (t && t.y > 146 && t.y < 184) { menuIdx = t.y < 165 ? 0 : 1; go = true; }
  if (go && st > 40) { if (menuIdx === 0) { if (rush >= 0) { rush = 0; curDef = ALL[0]; startStage(curDef); } else if (checkpoint && save.diff < 2) { const o = run; lives = diff().lives; loadStage(curDef, true); run = o; state = "ready"; st = 0; } else startStage(curDef); } else goSelect(); }
}

/* ============ 화면 그리기 ============ */
const actors = {}; // 메뉴 화면에 나오는 반짝이들
function show(key, x, y, scale, o, wx, wy) {
  const p = actors[key] || (actors[key] = { face: 1, weapon: "buster", charge: 0, shootAnim: 0, muzzle: 0 }); p.face = 1; Object.assign(p, o);
  if (p.pose === "run") p.phase = frame * 0.29; heroPoseName(p); scarfStep(p, wx || 0, wy || 0, frame); p.neck = p.neck || [-1.8, -24.5]; drawHero(p, x, y, scale, o.white);
}
function space(sp) {
  const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, "#0a0624"); g.addColorStop(0.6, "#241658"); g.addColorStop(1, "#5a2a7a"); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 70; i++) { const k = 1 + i % 3, x = ((i * 97.3 - frame * sp * k) % 270 + 270) % 270 - 7, y = (i * 53.7) % SH; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.03 + i)); ctx.fillStyle = i % 7 ? "#ffffff" : "#ffd34d"; disc(x, y, i % 9 === 0 ? 1.1 : 0.55); ctx.fill(); } ctx.globalAlpha = 1;
}
function panel(x, y, w, h, on, c) { rrect(x, y, w, h, 5); ctx.fillStyle = on ? "rgba(70,52,150,0.95)" : "rgba(28,20,70,0.88)"; ctx.fill(); ctx.strokeStyle = on ? c || "#ffd34d" : "#5a4aa0"; ctx.lineWidth = on ? 1.8 : 1; ctx.stroke(); }
function drawTitle() {
  space(0.25);
  const cy = (frame * 1.4) % 520; if (cy < 300) { for (let i = 0; i < 12; i++) glow(280 - cy + i * 5, cy * 0.4 - i * 2, 8 - i * 0.5, "#ffd34d", 0.5 - i * 0.04); }
  glow(62, 128, 92, "#7a4ae0", 0.65); disc(62, 214, 92, 26); ctx.fillStyle = "#1c1040"; ctx.fill(); disc(62, 212, 84, 20); ctx.fillStyle = "#3a2470"; ctx.fill();
  const f = frame % 260, shoot = f > 150 && f < 200;
  const bob = Math.sin(frame * 0.035) * 1.2; if (ART.pose) {
    glow(105, 101, 40 + Math.sin(frame * 0.09) * 7, "#ff8a2a", 0.55); drawArt("pose", 57, 216 + bob, 198, artCol()); glow(105, 101 + bob, 13 + Math.sin(frame * 0.17) * 3, "#fff3bd", 0.75);
    for (let i = 0; i < 12; i++) { const k = ((frame * 0.006 + i * 0.083) % 1); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.fillStyle = i % 3 ? "#ffb52e" : "#fff0a8"; disc(8 + (i * 41) % 112 - k * 18, 208 - k * 150, 0.7 + i % 3 * 0.35); ctx.fill(); } ctx.globalAlpha = 1;
  } else show("title", 66, 208, 4.5, { pose: f > 210 && f < 250 ? "win" : "idle", shootAnim: shoot ? 5 : 0, muzzle: shoot && f % 16 < 5 ? 3 : 0 }, 0.9, 0);
  if (shoot && !ART.pose) for (let i = 0; i < 3; i++) { const x = 122 + ((f * 7 + i * 60) % 180); glow(x, 131, 10, "#ffb52e", 0.7); star(x, 131, 4, 1.8, 5, frame * 0.2); ctx.fillStyle = "#fff3bd"; ctx.fill(); }
  T("별빛 로봇", 184, 16, { size: 24, align: "center", color: "#ffffff", ink: "#3a1470", lw: 0.24 });
  T("반짝", 184, 40, { size: 50, align: "center", color: "#ffc93c", ink: "#a8300c", lw: 0.18 });
  T("여덟 보스와 이클립스 요새", 193, 101, { size: 9.5, align: "center", color: "#d8c8ff" });
  titleOpts().forEach((o, i) => { const y = TY0 + i * TYS, s = i === menuIdx; if (s) { panel(120, y - 1.8, 130, 14.6, true); } T(o.label, 185, y, { size: 11, align: "center", color: s ? "#ffffff" : "#b8acd8", max: 122 }); });
  star(134, 212, 4, 1.9); paint(cel(GOLD, 0, 208, 0, 216), 1); T(save.bits, 141, 207, { size: 10, color: "#ffe9a8" }); T(`별씨앗 ${save.seeds.length}/9`, 249, 207, { size: 10, align: "right", color: "#a8f0ff" });
}
const PORT = { lion: [-1, 64, 1.06], penguin: [0, 62, 1.1], fox: [2, 63, 1.08], eagle: [0, 60, 1.04], octo: [0, 58, 1.04], mantis: [0, 62, 1.03], gorilla: [0, 59, 1.01], bat: [0, 58, 1.05], emperor: [0, 72, 1.02] };
function drawSelect() {
  space(0.5);
  T("보스를 고르세요", 8, 4, { size: 12, color: "#ffd34d" }); star(SW - 42, 11, 4.6, 2.2); paint(cel(GOLD, 0, 7, 0, 15), 1); T(save.bits, SW - 34, 5, { size: 11, color: "#ffe9a8" });
  BOSSES.forEach((b, i) => {
    const c = cellPos(i), done = save.cleared.includes(b.id), sel = selIdx === i, th = THEMES[b.theme], y = c.y - (sel ? 1.5 : 0);
    if (sel) glow(c.x + 29, y + 34, 56, b.col, 0.7);
    rrect(c.x, y, 58, 73, 6); ctx.fillStyle = "#150d30"; ctx.fill();
    ctx.save(); rrect(c.x + 1.6, y + 1.6, 54.8, 50, 4.6); ctx.clip();
    const bg = makeBg(th, b.theme); if (bg.scene) { const l = bg.lay[0]; ctx.drawImage(l.c, (((frame * 0.12) | 0) + 120) % (l.w - 200) * 2, 70, 380, 342, c.x, y, 60, 54); } else ctx.drawImage(bg.sky, 0, 60, 640, 480, c.x, y, 60, 54); if (!bg.scene) for (const l of makeBg(th, b.theme).lay) ctx.drawImage(l.c, ((frame * l.sp * 0.6) | 0) % 500, 90, 420, 340, c.x, y, 62, 54);
    const [dx, dy, s] = PORT[b.art]; drawBossArt(b.art, c.x + 29 + dx, y + dy, i % 4 < 2 ? 1 : -1, s, { t: frame + i * 40, wind: sel ? 0.4 + 0.4 * Math.sin(frame * 0.06) : 0 }); if (done && !sel) { ctx.fillStyle = "rgba(20,12,56,0.55)"; ctx.fillRect(c.x, y, 60, 60); } ctx.restore();
    rrect(c.x, y, 58, 73, 6); ctx.strokeStyle = sel ? ((frame >> 3) % 2 ? "#ffffff" : "#ffd34d") : done ? "#4fe07a" : "#6a5ab0"; ctx.lineWidth = sel ? 2 : 1.1; ctx.stroke();
    if (save.rank[b.id]) T(save.rank[b.id], c.x + 9, y + 2.5, { size: 15, align: "center", color: RANKC[save.rank[b.id]], ink: "#2a1048" }); T(b.name, c.x + 29, y + 51.5, { size: 11, align: "center", color: "#ffffff" }); T(done ? "클리어 ★" : b.kind, c.x + 29, y + 62, { size: 8.5, align: "center", color: done ? "#6aff9a" : "#b8acd8" });
    disc(c.x + 50, y + 44, 6.4); paint("rgba(16,10,44,0.8)", 0.9, "#6a5ab0"); partIcon(PART_AT[b.id][1], c.x + 50.4, y + 44, 0.6, ARMORS[PART_AT[b.id][0]].col, !save.parts.includes(b.id)); if (save.seeds.includes(b.id)) glow(c.x + 51, y + 8, 7, "#8ff0ff", 1);
  });
  SBTN.forEach((b, i) => { const s = selIdx === 8 + i, on = i < 2 || (i === 2 ? finalOpen() : rushOpen()); panel(b.x, 176, b.w, 20, s, i === 2 ? "#ff5a7a" : "#ffd34d"); if (i === 2 && on) glow(b.x + b.w / 2, 186, 50, "#ff2a4a", 0.3 + 0.2 * Math.sin(frame * 0.1)); T((on ? "" : "🔒 ") + b.label, b.x + b.w / 2, 181, { size: 11, align: "center", color: on ? "#ffffff" : "#8a7ec0", max: b.w - 8 }); });
  const d = selIdx < 8 ? BOSSES[selIdx] : null, s = d ? d.tip : ["별조각으로 업그레이드를 사요", `모은 아머 파츠 ${save.parts.length}/8`, finalOpen() ? "마지막 결전! 준비됐나요?" : "8보스를 모두 이기면 열려요", rushOpen() ? `아홉 보스와 연속 대결! ${save.best ? "최고 기록 " + fmt(save.best) : ""}` : "이클립스를 이기면 열려요"][selIdx - 8];
  T("◀ 처음", 8, 207, { size: 9, color: "#b8acd8" }); T(s, 158, 206, { size: 10, align: "center", color: "#fff3bd", max: 180 });
}
function drawShop() {
  space(0.2); T("별빛 연구소", 10, 6, { size: 16, color: "#ffd34d" }); star(SW - 48, 15, 5.4, 2.6); paint(cel(GOLD, 0, 10, 0, 20), 1); T(save.bits, SW - 39, 7, { size: 14, color: "#ffe9a8" });
  T("보스를 잡고 별조각을 모아 반짝이를 강하게!", 10, 25, { size: 9, color: "#b8acd8" });
  [...SHOP, null].forEach((it, i) => {
    const y = 40 + i * 21, s = i === menuIdx; panel(8, y, SW - 16, 19.5, s);
    if (!it) { T("돌아가기", SW / 2, y + 4.4, { size: 11, align: "center", color: s ? "#fff" : "#b8acd8" }); return; }
    const have = save.up[it.id] || 0, full = have >= it.max;
    T(it.name, 16, y + 4.4, { size: 11.5, color: s ? "#ffffff" : "#d8ccf4" }); T(it.max > 1 ? `${have}/${it.max}` : full ? "완료" : "", 84, y + 5.4, { size: 9, color: "#6aff9a" });
    T(it.desc, 106, y + 5.6, { size: 9, color: s ? "#fff3bd" : "#a89cd0", max: 96 }); if (!full) { star(SW - 40, y + 9.8, 3.8, 1.8); paint(GOLD[1], 0.9); T(it.cost, SW - 34, y + 4.6, { size: 10.5, color: save.bits >= it.cost ? "#ffe9a8" : "#ff8a9a" }); }
  });
  T(st < 200 || (frame >> 5) % 2 ? "고른 다음 한 번 더 누르면 사요" : "", SW / 2, 206, { size: 9, align: "center", color: "#b8acd8" });
}
function drawIntro() {
  const d = curDef, th = THEMES[d.theme]; ctx.fillStyle = "#08041a"; ctx.fillRect(0, 0, SW, SH);
  const k = ease(Math.min(1, st / 22)), H = 116 * k, y0 = 104 - H / 2;
  ctx.save(); poly([[0, y0 + 12], [SW, y0 - 8], [SW, y0 + H - 6], [0, y0 + H + 12]]); ctx.clip(); const b = makeBg(th, d.theme); if (b.scene) { ctx.save(); ctx.translate(0, 14); ctx.scale(1, 0.88); drawScene(b, st * 9 + 260); ctx.restore(); } else ctx.drawImage(b.sky, 0, 20, SW, 190); if (!b.scene) for (const l of b.lay) ctx.drawImage(l.c, -((st * l.sp * 5) % 250), 20, BGW, 170); for (const l of b.live) { ctx.save(); ctx.translate(-((st * l.sp * 5) % 250) + l.x, 20); ctx.scale(1, 170 / 224); drawLive(l, 0); ctx.restore(); }
  for (let i = 0; i < 12; i++) { ctx.fillStyle = "rgba(255,255,255,0.13)"; ctx.fillRect(((i * 71 - st * 9) % 330 + 330) % 330 - 60, 50 + (i * 37) % 110, 60, 1.2); }
  const x = lerp(330, 128, ease(clamp((st - 14) / 22, 0, 1))), A = { t: frame, wind: st > 58 && st < 90 ? Math.min(1, (st - 58) / 14) : 0, atk: st >= 90 && st < 125 ? 1 - (st - 90) / 35 : 0 };
  if (st > 40) glow(x, 100, 100, d.col, 0.6); drawBossArt(d.art, x, 168, -1, d.final ? 2.1 : 2.3, A, st > 38 && st < 44 ? "#ffffff" : null); ctx.restore();
  for (const [a, s] of [[y0 + 12, -20], [y0 + H + 12, -18]]) { ctx.strokeStyle = d.col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, a); ctx.lineTo(SW, a + s); ctx.stroke(); }
  if (st === 40) { sfx.roar(); shake = 8; }
  if (st > 46) { const n = clamp((st - 46) / 14, 0, 1); T(d.kind, 20 - (1 - n) * 60, 14, { size: 13, color: "#ffe9a8", alpha: n }); T(d.name, SW / 2, 172 + (1 - n) * 20, { size: 30, align: "center", color: "#ffffff", ink: dark(d.col, 0.6), lw: 0.2, alpha: n }); }
  if (st > 80) T(d.tip, SW / 2, 207, { size: 10.5, align: "center", color: "#d8ccf4", max: 240 });
}
function drawMenu() {
  ctx.fillStyle = "rgba(8,4,26,0.78)"; ctx.fillRect(0, 0, SW, SH); panel(30, 12, 196, 200, false); T("무기 고르기", SW / 2, 19, { size: 13, align: "center", color: "#ffd34d" });
  menuItems().forEach((w, i) => {
    const y = MY(i), s = i === menuIdx; if (s) panel(36, y - 2, 184, 14, true);
    if (w === "exit") T("스테이지 나가기", 58, y, { size: 10, color: s ? "#fff" : "#b8acd8" });
    else if (w === "candy") { star(47, y + 5, 4.4, 2.2); paint("#ff8ad8", 1); T(`별사탕 먹기 ×${save.up.candy}`, 58, y, { size: 10, color: "#ffc8ec" }); }
    else { const c = WEAPONS[w]; glow(47, y + 5, 8, c.O, 0.6); disc(47, y + 5, 3.8); paint(cel(heroCol(w), 0, y, 0, y + 9), 1); T(c.name, 58, y, { size: 10, color: s ? "#fff" : "#d8ccf4" }); if (w === "buster") T(c.desc, 214, y + 0.6, { size: 9, align: "right", color: "#b8acd8" }); else bar(130, y + 3, 82, 4, energy[w], 28, c.O); }
  });
  T(`목숨 ${lives} · 이번에 모은 별조각 ${runBits}`, SW / 2, 199, { size: 9, align: "center", color: "#b8acd8" });
}
function drawGetWeapon() {
  space(1); const id = lastGot || curDef.id, w = WEAPONS[id], k = ease(clamp((st - 10) / 40, 0, 1));
  glow(128, 104, 60 + 50 * k, w.O, 0.8); for (let i = 0; i < 12; i++) at(128, 104, i / 12 * TAU + frame * 0.006, () => { poly([[24, -2], [130, -9], [130, 9], [24, 2]]); ctx.fillStyle = rgba(w.O, 0.09 * k); ctx.fill(); });
  const f = st % 120; show("got", 122, 148, 3.4, { weapon: st < 34 ? "buster" : id, pose: st < 70 ? "win" : null, onGround: true, shootAnim: st > 70 && f < 50 ? 5 : 0, muzzle: f % 16 < 5 && st > 70 ? 3 : 0, white: st > 24 && st < 42 && (st >> 1) % 2 }, 0.8, 0);
  T("무기 획득!", SW / 2, 10, { size: 22, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(w.name, SW / 2, 152, { size: 20, align: "center", color: lite(w.O, 0.3) }); T(w.desc, SW / 2, 175, { size: 11, align: "center", color: "#ffffff" });
  const wk = BOSSES.filter(b => b.weak === id && !save.cleared.includes(b.id)).map(b => b.name);
  T(finalOpen() ? "이클립스 요새가 열렸어요!" : wk.length ? `힌트: ${wk.join(", ")}에게 잘 통할지도?` : `별조각 ${runBits}개를 모았어요`, SW / 2, 191, { size: 10, align: "center", color: finalOpen() ? "#ff8a9a" : "#d8c8ff" });
  if (st > 60 && (frame >> 4) % 2) T("눌러서 계속", SW / 2, 207, { size: 9, align: "center", color: "#b8acd8" });
  if (st > 20 && st <= 74) { texts = []; drawCut({ t: 74 - st + 1, max: 54, kind: "get", weapon: id }); }
}
function drawGameOver() {
  space(0.1); glow(128, 118, 60, "#5a3bd0", 0.6); show("over", 128, 140, 2.3, { pose: "land", face: 1 }, 0, 0);
  T("게임 오버", SW / 2, 18, { size: 28, align: "center", color: "#ff6a7a", ink: "#4a0c2a" }); T("반짝이는 포기하지 않아요!", SW / 2, 50, { size: 11, align: "center", color: "#d8c8ff" });
  ["다시 도전", "스테이지 고르기"].forEach((o, i) => { const y = 148 + i * 19; panel(68, y, 120, 16, i === menuIdx); T(o, SW / 2, y + 2.4, { size: 11, align: "center", color: i === menuIdx ? "#fff" : "#b8acd8" }); });
  T(rush < 0 && checkpoint && save.diff < 2 ? "저장한 깃발에서 다시 시작해요" : "별조각은 그대로 남아 있어요. 연구소에 들러 보세요", SW / 2, 196, { size: 9, align: "center", color: "#ffe9a8" });
}
function drawEnding() {
  space(0.12); const y0 = 224 - st * 0.42; let y = y0;
  T("별빛이 돌아왔어요!", SW / 2, y, { size: 22, align: "center", color: "#ffd34d", ink: "#7a300c" }); y += 40;
  for (const s of ["반짝이는 이클립스를 물리치고", "마을 하늘에 별빛을 되돌렸어요.", "이제 밤이 와도 무섭지 않아요."]) { T(s, SW / 2, y, { size: 12, align: "center" }); y += 20; }
  y += 26;
  BOSSES.forEach((b, i) => { if (y > -60 && y < SH + 60) { const l = i % 2; drawBossArt(b.art, l ? 190 : 66, y + 40, l ? -1 : 1, 1.1, { t: frame }); T(b.name, l ? 90 : 166, y + 8, { size: 15, align: "center" }); T(b.kind, l ? 90 : 166, y + 26, { size: 10, align: "center", color: "#b8acd8" }); } y += 58; });
  const ey = Math.max(84, y); T("고마워요, 반짝!", SW / 2, ey - 60 + 0, { size: 20, align: "center", color: "#ffd34d" });
  glow(128, ey + 60, 80, "#ffd34d", 0.4); if (!drawArt("pose", 128, ey + 112 + Math.sin(frame * 0.035), 150, artCol())) show("end", 128, ey + 98, 2.8, { pose: "win" }, 0.5, 0);
  if (st > 900) T("보스 러시가 열렸어요! · 눌러서 처음으로", SW / 2, 206, { size: 9, align: "center", color: "#b8acd8" });
}
function drawRushWin() { space(1); glow(128, 120, 90, "#ffd34d", 0.5); if (!drawArt("dash", 132 + Math.sin(frame * 0.03) * 3, 158, 112, artCol())) show("rush", 128, 156, 3.4, { pose: "win" }, 0.7, 0); T("보스 러시 완주!", SW / 2, 16, { size: 26, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(`기록 ${fmt(clock)}`, SW / 2, 164, { size: 17, align: "center" }); T(`최고 기록 ${fmt(save.best || clock)}`, SW / 2, 186, { size: 11, align: "center", color: "#d8c8ff" }); }

/* ============ 캐릭터 도감 ============ */
let dexPage = 0, dexPose = null; const DEX_PAGES = 5;
function updateDex(t) {
  Music.play("title");
  const nx = edge("right") || (t && t.x > SW - 60 && t.y > 200), pv = edge("left") || (t && t.x < 60 && t.y > 200);
  if (nx || pv) { dexPage = (dexPage + (nx ? 1 : DEX_PAGES - 1)) % DEX_PAGES; st = 0; sfx.menu(); }
  else if (edge("shoot") || (t && t.y < 200)) { BONES = !BONES; sfx.menu(); }
  if (edge("start") || edge("jump") || (t && t.y > 200 && t.x >= 60 && t.x <= SW - 60)) { BONES = false; state = "title"; st = 0; menuIdx = 0; sfx.select(); }
}
function drawDex() {
  space(0.1); T(["움직임 만들기", "그림이 완성되는 순서", "무기와 색", "보스 도감", "졸개 도감"][dexPage], SW / 2, 5, { size: 14, align: "center", color: "#ffd34d" }); T(`${dexPage + 1}/${DEX_PAGES}`, SW - 8, 7, { size: 9, align: "right", color: "#b8acd8" });
  const bones = BONES, foot = s => T(s, SW / 2, 190, { size: 9.5, align: "center", color: "#fff3bd", max: 240 });
  if (dexPage === 0) {
    [["서 있기", { pose: "idle" }, 0, 0], ["달리기", { pose: "run" }, 1.5, 0], ["대시", { pose: "dash" }, 2.6, 0], ["점프", { pose: frame % 80 < 40 ? "rise" : "fall" }, 1.2, frame % 80 < 40 ? -2 : 2], ["벽 타기", { pose: "wall" }, 0, 0.8], ["모아 쏘기", { pose: "idle", shootAnim: 5, charge: frame % 120, muzzle: frame % 120 < 8 ? 4 : 0 }, 0, 0], ["아야!", { pose: "hurt" }, -1, 0], ["이겼다!", { pose: "win" }, 0, 0]].forEach(([n, o, wx, wy], i) => {
      const x = 8 + (i % 4) * 61.5, y = 24 + (i >> 2) * 82; panel(x, y, 56, 66, false); BONES = bones; show("dex" + i, x + 27, y + 57, 1.55, o, wx, wy); BONES = false; T(n, x + 28, y + 68, { size: 10, align: "center" }); }); BONES = bones;
    foot("관절의 각도만 조금씩 바꿔서 움직임을 만들어요. 화면을 누르면 뼈대가 보여요");
  } else if (dexPage === 1) {
    [["1. 뼈대", () => { OV = "#3a2f80"; BONES = true; }], ["2. 큰 모양", () => { OV = "#c8b8f8"; }], ["3. 색칠", () => { FLAT = true; }], ["4. 명암", () => {}]].forEach(([n, fn], i) => { const x = 8 + i * 61.5; panel(x, 30, 56, 120, false); const o = OV; BONES = false; fn(); show("step" + i, x + 28, 126, 2, { pose: "run" }, 1.2, 0); OV = o; FLAT = false; BONES = false; T(n, x + 28, 153, { size: 11, align: "center" }); }); BONES = bones;
    foot("뼈대 위에 도형을 겹치고, 색을 칠하고, 그늘을 넣으면 완성!");
  } else if (dexPage === 2) {
    WORDER.forEach((w, i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82, met = unlocked().includes(w); panel(x, y, 45, 62, false); const o = OV; if (!met) OV = "#3a2f80"; show("w" + i, x + 21, y + 54, 1.35, { weapon: w, pose: i % 2 ? "run" : "idle", shootAnim: i % 2 ? 0 : 5 }, i % 2 ? 1.2 : 0, 0); OV = o; T(met ? WEAPONS[w].name : "???", x + 22.5, y + 64, { size: 9, align: "center", color: lite(WEAPONS[w].O, 0.3), max: 47 }); });
    foot("무기마다 색과 어깨 장식이 달라져요");
  } else if (dexPage === 3) {
    ALL.forEach((b, i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82, met = save.cleared.includes(b.id); panel(x, y, 45, 62, false); ctx.save(); rrect(x + 1, y + 1, 43, 60, 4); ctx.clip(); drawBossArt(b.art, x + 22, y + 58, 1, b.final ? 0.78 : b.fly ? 0.76 : 0.88, { t: frame + i * 30, wind: Math.max(0, Math.sin(frame * 0.03 + i)) }, met ? null : "#3a2f80"); ctx.restore(); T(met ? b.name : "???", x + 22.5, y + 64, { size: 10, align: "center" }); T(met ? b.kind : "", x + 22.5, y + 74, { size: 8, align: "center", color: "#b8acd8" }); });
    foot("보스를 물리치면 도감에 모습이 나타나요");
  } else {
    [["walker", "태엽 딱정벌레"], ["flyer", "꼬마 드론"], ["turret", "눈알 포탑"], ["hopper", "용수철 개구리"], ["guard", "방패 병사"], ["bomber", "폭탄 비행선"], ["diver", "가시 박쥐"], ["mine", "떠돌이 기뢰"], ["golem", "문지기 골렘"]].forEach(([k, n], i) => { const x = 8 + (i % 5) * 49, y = 24 + (i / 5 | 0) * 82; panel(x, y, 45, 62, false); const e = actors["e" + k] || (actors["e" + k] = { type: k, dir: -1, mode: 1, onGround: true, vx: 0.4, vy: 0, aim: 3.2 }); e.cd = 60 - frame % 60; e.th = THEMES[BOSSES[i % 8].theme]; e.open = frame % 200 < 80; drawEnemyArt(e, x + 22, y + (k === "golem" || k === "guard" ? 56 : 48), ({ golem: 1.1, guard: 1.45, bomber: 1.4, walker: 1.7, flyer: 1.45 })[k] || 1.6); T(n, x + 22.5, y + 64, { size: 9, align: "center", max: 47 }); });
    foot("방패 병사는 방패를 든 순간을 노리거나 모아 쏘기로!");
  }
  T("◀ 이전", 8, 206, { size: 10, color: "#d8c8ff" }); T("다음 ▶", SW - 8, 206, { size: 10, align: "right", color: "#d8c8ff" }); T("처음으로", SW / 2, 206, { size: 10, align: "center", color: "#ffd34d" });
}

/* ============ 그리기와 루프 ============ */
/* 도트 모드: 화면을 2배 크기로만 그리고 또렷하게 키워요 */
let sideN = 0;
function syncDot() { if (!!save.dot === document.documentElement.classList.contains("dot")) return; document.documentElement.classList.toggle("dot", !!save.dot); setRes(save.dot ? 2 : 4); }
function draw() {
  syncDot(); if (++sideN % 10 === 0) drawSides(); ctx = mainCtx; ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.globalAlpha = 1; OV = null;
  ctx.save();
  if (shake > 0 && !REDUCED && !save.calm) ctx.translate(rnd(-1, 1) * Math.min(shake, 5) * 0.5, rnd(-1, 1) * Math.min(shake, 5) * 0.5);
  const S = { title: drawTitle, select: drawSelect, shop: drawShop, armor: drawArmor, getpart: drawGetPart, intro: drawIntro, getweapon: drawGetWeapon, gameover: drawGameOver, ending: drawEnding, story: drawStory, result: drawResult, deco: drawDeco, settings: drawSettings, practiced: drawPracticed, rushwin: drawRushWin, dex: drawDex }[state];
  if (S) S();
  else {
    if (focus && state === "play") { const k = 1 + 0.55 * ease(Math.min(1, (110 - focus.t) / 14)) * Math.min(1, focus.t / 24), fx = clamp(focus.x - cam.x, 60, SW - 60), fy = clamp(focus.y, 70, SH - 40); ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy); }
    drawWorld(); ctx.restore(); ctx.save(); drawHUD(); if (talk) drawTalk(); if (cut && state === "play") { texts = []; drawCut(cut); }
    if (state === "ready") { const k = Math.min(1, st / 12) * Math.min(1, (78 - st) / 12); T(curDef.practice ? "연습장" : curDef.name + " 스테이지", SW / 2, 74, { size: 13, align: "center", alpha: clamp(k, 0, 1) }); T(st > 40 ? "출동!" : "준비", SW / 2, 90, { size: 26, align: "center", color: "#ffd34d", ink: "#7a300c", alpha: clamp(k, 0, 1) }); }
    if (state === "menu") { texts = []; drawMenu(); }
  }
  if (toast && (S || state === "menu")) T(toast.s, SW / 2, 100, { size: 14, align: "center", color: toast.c, alpha: Math.min(1, toast.t / 20), max: 240 });
  if (flash > 0 && !REDUCED) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`; ctx.fillRect(0, 0, SW, SH); }
  drawAch(); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); flushText();
}
let last = performance.now(), acc = 0, fpsN = 0, fpsT = 0, cpu = 0;
function loop(now) {
  const dt = now - last; last = now; acc += Math.min(100, dt);
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  const t0 = performance.now(); draw(); cpu += performance.now() - t0;
  // 느린 기기에서는 해상도를 조금 낮춰서 부드럽게
  if (dt < 200 && !save.dot) { fpsT += dt; if (++fpsN >= 150) { const a = fpsT / fpsN, c = cpu / fpsN; if (SC > 3 && a > 21) setRes(3); else if (SC > 2 && a > 24 && c > 10) setRes(2); fpsN = fpsT = cpu = 0; } }
  requestAnimationFrame(loop);
}
if (document.fonts && document.fonts.load) document.fonts.load('24px "Do Hyeon"').catch(() => {});

/* 시험용 도구 (개발 확인용) */
window.__starbot = {
  info: () => ({ state, st, lives, hp: player && player.hp, x: player && Math.round(player.x), y: player && Math.round(player.y), ground: player && player.onGround, wall: player && player.wall, dash: player && player.dash, roomX: stage && stage.roomX, W: stage && stage.W, res: SC, px: boss && Math.round(boss.x), py: boss && Math.round(boss.y),
    boss: boss && { hp: boss.hp, intro: boss.intro, dead: boss.dead, phase: boss.phase, rage: boss.rage, x: boss.x, y: boss.y, act: boss.act, dashing: boss.dashing }, awake: player && player.awake, star: player && player.star, cut: cut && cut.kind, cleared: save.cleared.slice(), bits: save.bits, seeds: save.seeds.slice(), rush, weapon: player && player.weapon }),
  god: v => { god = v !== false; },
  zone: () => { const z = zoneOn(); return z && { kind: z.kind, t: z.t, cx: z.cx, lx: z.lx, wx: z.wx, lava: z.lava, plats: z.plats && z.plats.map(m => [m.x, m.y, m.w]), obs: z.obs, x0: z.x0, x1: z.x1 }; }, zones: () => zones.map(z => [z.kind, z.x0, z.x1, z.done]), run: () => run, over: () => { eBullets = []; }, talk: () => !!talk, reTalk: () => talkSeen.clear(), practice: () => startStage(PRACTICE), full: () => save, dmgAll: () => { boss.hp = 1; },
  play: i => { rush = -1; curDef = ALL[i]; startStage(curDef); state = "play"; ALL.forEach(d => talkSeen.add(d.id)); talkSeen.add("final2"); },
  goto: s => { state = s; st = 0; }, step: n => { for (let i = 0; i < n; i++) update(); }, st: n => { st = n; },
  warp: x => { player.x = x === undefined ? (stage.roomX - 1) * TILE : x; player.y = 12 * TILE - 21; cam.x = clamp(player.x - 100, 0, stage.W * TILE - SW); },
  parts: (a, w) => { save.parts = a === "all" ? Object.keys(PART_AT) : a; save.wear = w; calcAR(); player && (player.skCd = 0); }, armor: () => openArmor(), arm: () => ({ h: player.h, duck: player.duck, met: player.met, skCd: player.skCd, shCd: player.shCd, wear: save.wear, parts: save.parts, pb: pBullets.map(b => b.kind), pk: pickups.filter(k => k.kind === "part").map(k => [k.x, k.y]) }), hurt: (n, x) => hurtPlayer(n, x), clearAll: () => { save.cleared = BOSSES.map(b => b.id); writeSave(); }, unlockAll: () => { save.cleared = ALL.map(b => b.id); }, bits: n => { save.bits = n; }, weapon: w => { player.weapon = w; }, star: n => { player.star = n; }, bossHp: n => { boss.hp = n; }, key: (k, v) => { if (v && !keys[k]) tapped[k] = true; keys[k] = v; },
  map: () => map.map(r => r.join("")), segs: () => { const o = []; let x = 0; for (const n of curDef.segs) { o.push([n, x, SEG[n].w]); x += SEG[n].w; } return o; }, dex: n => { state = "dex"; dexPage = n; }, sel: i => { selIdx = i; },
};
requestAnimationFrame(loop);
