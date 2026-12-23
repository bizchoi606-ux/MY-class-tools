/* ============ 숨은 하트: 먹으면 체력 게이지가 길어져요 ============
   스테이지마다 두 개(S와 V)예요. 다 모으면 게이지가 보스와 같은 길이가 돼요 */
const HP0 = 16, HUP = 2, BAR = 160; // 처음 체력, 하트 하나로 느는 체력, 보스 체력 막대의 길이
Object.assign(SEG, {
  hSky:  floor(20, { 4: "......########......", 5: "......#......#......", 6: "......#....V.#......", 7: "......##BB####......", 10: ".......====.........", 11: ".s.................." }),
  hWall: floor(18, { 1: ".........######...", 2: ".........######...", 3: "............###...", 4: "..........V.###...", 5: ".........######...", 6: ".........######...", 7: ".........######...", 8: ".........######...", 9: ".........######...", 11: ".s................" }),
  hLow:  floor(20, { 7: "........***.........", 9: ".......#########....", 10: ".......#########....", 11: ".s...........V.#...." }),
  hBox:  floor(20, { 4: ".........#######....", 5: ".........B.....#....", 6: ".........B...V.#....", 7: "......==########....", 9: "...==...............", 11: ".s.................." }),
});
Object.assign(SIGNS, { hSky: "금 간 천장은 위로 모아 쏘기!", hWall: "벽을 타고 올라가면 하트가!", hLow: "대시로 막다른 굴에 들어가 봐요!", hBox: "금 간 벽 너머에 하트가!" });
const HEART_AT = { fire: "hSky", ice: "hLow", bolt: "hWall", wind: "hBox", water: "hWall", leaf: "hSky", rock: "hBox", shadow: "hLow" };
for (const b of BOSSES) if (b.segs && HEART_AT[b.id]) b.segs.splice(b.segs.indexOf("flat2"), 0, HEART_AT[b.id]);
const HTOP = () => BOSSES.length * 2, heartN = () => save.seeds.filter(i => i !== "final").length + save.hearts.length;
function gotHeart(k) {
  const p = player, V = k.kind === "heart"; save[V ? "hearts" : "seeds"].push(curDef.id); const n = heartN(); if (n >= 3) ach("seed3"); if (n >= HTOP()) ach("seed9");
  p.hp = maxHp(); writeSave(); sfx.win(); flash = 0.3; hitStop(14); say(n >= HTOP() ? "하트를 다 모았어요! 보스와 같은 체력!" : `하트 발견! 체력 게이지가 길어졌어요 (${n}/${HTOP()})`, "#ff9ab8"); burst(k.x + 6, k.y + 6, "#ff7a9a", 30, 3.2); shockRing(k.x + 6, k.y + 6, "#ffd34d", 50); shockRing(p.x + 6, p.y + 10, "#ff7a9a", 40);
}
function drawBigHeart(x, y) {
  glow(x, y, 27 + Math.sin(frame * 0.1) * 4, "#ffd34d", 0.7); glow(x, y, 17, "#ff4a7a", 0.8); ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 1.5; disc(x, y, 12.5); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = frame * 0.05 + i * TAU / 4; star(x + Math.cos(a) * 12.5, y + Math.sin(a) * 12.5, 2.6, 1.2); ctx.fillStyle = "#ffffff"; ctx.fill(); }
  ico("i_heartbig", x, y, 18 * (1 + Math.sin(frame * 0.12) * 0.07));
}
/* 스테이지 고르기 화면: 찾은 하트는 빨갛게, 못 찾은 하트는 어둡게 */
function heartDots(id, x, y) { [save.seeds, save.hearts].forEach((L, i) => ico("i_heart", x + i * 8, y, 8, 1, 0, L.includes(id) ? null : "#2a2058")); }
