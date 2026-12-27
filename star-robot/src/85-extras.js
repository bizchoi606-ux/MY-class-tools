/* ============ 보스와 나누는 이야기 ============ */
let talk = null, talkSeen = new Set(), run = { hits: 0, falls: 0, deaths: 0, bossHits: 0, wk: {} }, flash = 0, focus = null;
const TALK = { // b 보스, h 우리 편
  fire: [["b", "크하하! 내 불꽃에 별빛 하나쯤은 금방 녹지!"], ["h", "별빛은 녹지 않아. 돌려받으러 왔어!"], ["b", "그럼 어디, 화끈하게 놀아 보자!"]],
  ice: [["b", "쉿, 조용히. 별빛을 얼려서 모으는 중이야."], ["h", "마을이 캄캄해졌어. 아이들이 무서워한다고!"], ["b", "흥, 넌 미끄러지기나 하시지!"]],
  bolt: [["b", "찌릿! 이 도시 불빛은 전부 내 거야."], ["h", "나눠 쓰면 훨씬 더 밝을 텐데?"], ["b", "말도 빠르네. 나보다 빠른지 볼까?"]],
  wind: [["b", "하늘은 높이 나는 자의 것이다!"], ["h", "하늘은 모두가 올려다보는 곳이야."], ["b", "그 작은 몸째로 날려 주마!"]],
  water: [["b", "여덟 개 다리로 별을 여덟 개나 잡았지롱!"], ["h", "이제 하나씩 제자리에 돌려놓자."], ["b", "싫어 싫어! 먹물 맛 좀 볼래?"]],
  leaf: [["b", "숲에 든 자, 발소리가 너무 크구나."], ["h", "미안! 그래도 별빛은 꼭 필요해."], ["b", "그렇다면 내 두 칼을 넘어 보아라."]],
  rock: [["b", "우호! 별 반짝반짝, 고르락 거!"], ["h", "예쁘지? 하늘에 있으면 더 예뻐."], ["b", "우우… 그래도 싸운다! 쿵쿵!"]],
  shadow: [["b", "어둠은 편안하단다. 너도 불을 끄렴."], ["h", "어두워도 괜찮아. 내가 빛나면 되니까."], ["b", "그 빛, 얼마나 버티는지 보자꾸나."]],
  final: [["b", "여기까지 오다니, 예습을 많이 했구나."], ["h", FNAME + "! 왜 별빛을 훔친 거야?"], ["b", "숙제 안 한 별빛은 전부 압수다!"], ["h", "그럼 시험에 통과해서 돌려받을게요!"]],
  final2: [["b", "제법인데? 이제부터 진짜 실력이다!"], ["h", "여덟 별빛아, 나한테 힘을 빌려줘!"]],
  outro: [["b", "으으, 녀석들! 공부는 몰라도 게임은 기가 막히게 잘하네!"], ["b", "6년 동안 게임만 했나! 순발력이 장난이 아니군!"], ["b", "다음 편엔 공부를 잘했는지 확인하겠다!"]], // 최종보스를 이긴 뒤
};
function startTalk(id) { if (rush >= 0 || talkSeen.has(id) || !TALK[id]) return; const Q = CAST && CAST.talk, L = !Q ? TALK[id] : id === "final" ? [...Q[HERO.id], ...Q.all] : Q[id] || TALK[id]; talkSeen.add(id); talk = { L, i: 0, n: 0, t: 0, id }; Music.duck(0.45); }
function updateTalk(t) {
  const k = talk, s = k.L[k.i][1]; k.t++; if (k.n < s.length && k.t % 2 === 0) { k.n++; if (k.n % 2 && s[k.n - 1] !== " ") sfx.talk(); }
  if (edge("start")) { talk = null; Music.duck(1); return; }
  if (k.t > 8 && (edge("jump") || edge("shoot") || t)) { if (k.n < s.length) k.n = s.length; else { k.i++; k.n = 0; k.t = 0; sfx.menu(); if (k.i >= k.L.length) { talk = null; Music.duck(1); } } }
}
/* 글을 칸 너비에 맞춰 나눠요 */
function wrap(s, n) { const out = [""]; for (const w of s.split(" ")) { if ((out[out.length - 1] + " " + w).trim().length > n) out.push(w); else out[out.length - 1] = (out[out.length - 1] + " " + w).trim(); } return out; }
function drawTalk() {
  const k = talk, [who, s] = k.L[k.i], B = who === "b", e = ease(Math.min(1, (k.i ? 8 : k.t) / 8)); texts = []; ctx.fillStyle = `rgba(8,4,26,${0.35 * e})`; full();
  const y = 26 - (1 - e) * 80, col = B ? curDef.col : HERO.col; rrect(8, y, SW - 16, 62, 8); ctx.fillStyle = "rgba(20,12,52,0.95)"; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
  const px = B ? SW - 58 : 14; ctx.save(); rrect(px, y + 6, 44, 50, 6); ctx.fillStyle = dark(col, 0.65); ctx.fill(); ctx.clip(); glow(px + 22, y + 30, 40, col, 0.6);
  const speak = k.n < s.length && (frame >> 2) % 2 ? 1 : 0; if (B) { if (boss && boss.phase === 2 && k.id !== "outro") drawBossArt("core", px + 22, y + 53, 1, 1, { t: frame }); else { const [dx, dy, q] = PORT[curDef.art]; drawBossArt(curDef.art, px + 22 - dx * 0.8, y + dy * 0.98 + 2 - speak, -1, q, { t: frame, rage: false }); } } else if (!drawFace(px + 22, y + 82 - speak, 74)) at(px + 21, y + 41 - speak, 0, () => heroHead(heroCol("buster"), null, frame, player), 3); ctx.restore(); rrect(px, y + 6, 44, 50, 6); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke();
  const tx = B ? 18 : 66; T(B ? curDef.name : HERO.nick ? `${HERO.nick} ${HERO.name}` : HERO.name, tx, y + 7, { size: 11, color: lite(col, 0.45) }); let left = k.n; wrap(s, 17).forEach((l, i) => { T(l.slice(0, Math.max(0, left)), tx, y + 23 + i * 14, { size: 11.5, max: 174 }); left -= l.length + 1; });
  if (k.n >= s.length && (frame >> 4) % 2) T("▼", B ? SW - 68 : SW - 20, y + 47, { size: 9, align: "center", color: "#ffd34d" });
}

/* ============ 이야기(오프닝) ============ */
const STORY = ["밤마다 별들이 반짝이던 작은 마을이 있었어요.", `그런데 어느 밤, ${FINAL.kind} ${FNAME}가 나타나…`, "하늘의 별빛을 몽땅 빼앗아 갔어요!", "그때, 별똥별 일곱 개가 고물 창고에 떨어졌고", "일곱 로봇이 눈을 떴어요. 이름은 식세븐즈!", "일식을 막고 별빛을 되찾으러, 출동이다!"];
const SCN = 230; let storyNext = null;
function openStory(next) { storyNext = next; state = "story"; st = 0; Music.play("story"); }
function updateStory(t) {
  const i = Math.floor(st / SCN), q = st % SCN; if (i === 2 && q === 40) sfx.roar(); if (i === 2 && q > 50 && q < 150 && q % 9 === 0) sfx.bit(); if (i === 3 && q === 20) sfx.star(); if (i === 3 && q === 120) { sfx.mega(); shake = 14; } if (i === 4 && q === 70) sfx.full(); if (i === 5 && q === 60) sfx.dash();
  if (edge("start") || i >= STORY.length) { save.story = 1; writeSave(); const f = storyNext || goSelect; storyNext = null; f(); return; }
  if (st % SCN > 24 && (edge("jump") || edge("shoot") || t)) { st = (i + 1) * SCN; sfx.menu(); }
}
function village(lit, dy) {
  for (let i = 0; i < 9; i++) { const x = i * 32 - 6, h = 26 + (i * 37) % 22, y = 178 + dy; ctx.fillStyle = i % 2 ? "#2a1f5a" : "#21184a"; ctx.fillRect(x, y - h, 28, h + 60); poly([[x - 4, y - h], [x + 14, y - h - 15], [x + 32, y - h]]); ctx.fillStyle = i % 2 ? "#4a2f7a" : "#3a2668"; ctx.fill(); for (const wx of [5, 16]) { ctx.fillStyle = lit ? "#ffd98a" : "#120a2c"; rrect(x + wx, y - h + 9, 7, 8, 1.4); ctx.fill(); if (lit) glow(x + wx + 3.5, y - h + 13, 11, "#ffb52e", 0.4); } }
  ctx.fillStyle = "#160e36"; ctx.fillRect(0, 186 + dy, SW, 60);
}
function drawStory() {
  const i = Math.min(STORY.length - 1, Math.floor(st / SCN)), q = st % SCN, k = q / SCN; const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, "#0a0828"); g.addColorStop(1, i === 1 || i === 2 ? "#4a1440" : "#3a2a78"); ctx.fillStyle = g; full();
  const stars = (n, f) => { for (let j = 0; j < n; j++) { const R = mulberry(j * 7919 + 3), x = R() * SW, y = R() * 134 + 5, [a, X, Y] = f(j, x, y); if (a <= 0) continue; ctx.globalAlpha = a; if (j % 6 === 0) { glow(X, Y, 11, "#ffe9a8", 0.6); star(X, Y, 3.4, 1.5); ctx.fillStyle = "#fff3bd"; ctx.fill(); } else { disc(X, Y, 0.9); ctx.fillStyle = "#fff"; ctx.fill(); } ctx.globalAlpha = 1; } };
  const tw = j => 0.6 + 0.4 * Math.sin(frame * 0.06 + j);
  if (i === 0) { stars(70, (j, x, y) => [tw(j), x, y - k * 8]); village(true, 10 - k * 14); }
  if (i === 1) { stars(70, (j, x, y) => [tw(j) * (1 - k * 0.5), x, y]); const e = ease(Math.min(1, q / 90)); glow(128, 96, 130 * e, "#ff2a4a", 0.6); drawBossArt("emperor", 128, 220 - e * 46, 1, 2.9, { t: frame }, "#0a0414"); village(true, 10); for (const s of [-1, 1]) glow(128 + s * 7, 66 - e * 4, 9, "#ff5a7a", e); }
  if (i === 2) { stars(70, (j, x, y) => { const d = clamp((q - 30 - j * 1.4) / 50, 0, 1), e = d * d; return [d >= 1 ? 0 : 1, lerp(x, 128, e), lerp(y, 92, e)]; }); glow(128, 92, 60 + Math.sin(frame * 0.3) * 8, "#ff2a4a", 0.9); drawBossArt("emperor", 128, 158, 1, 2.2, { t: frame, wind: 0.9 }); village(q < 110, 10); }
  if (i === 3) { village(false, 10); CREW.forEach((h, n) => { const e = clamp((q - 14 - n * 9) / 84, 0, 1), X = 40 + n * 29, x = X + 130 * (1 - e), y = lerp(-20, 172 + (n % 2) * 6, e * e); if (e <= 0) return; if (e < 1) { for (let j = 0; j < 9; j++) glow(x + j * 5, y - j * 7 * (0.4 + e), 11 - j, j < 3 ? "#ffffff" : h.col, 0.9 - j * 0.09); star(x, y, 6, 2.7, 5, frame * 0.3); paint(h.col, 1.2); } else { const b = 1 - (q - 98 - n * 9) / 40; if (b > 0) glow(X, 172, 90 * b, "#fff3bd", 1); glow(X, 174, 17, h.col, 0.9); } }); }
  if (i === 4) { ctx.fillStyle = "#1a1238"; full(); for (let j = 0; j < 14; j++) { const x = (j * 41) % 250, y = 160 + (j * 13) % 34; at(x, y, j, () => { rrect(-14, -8, 28, 16, 3); ctx.fillStyle = ["#2c2258", "#372a68", "#241a4a"][j % 3]; ctx.fill(); }); } ctx.fillStyle = "#120c2a"; ctx.fillRect(0, 190, SW, 40); poly([[92, 0], [164, 0], [246, 200], [10, 200]]); ctx.fillStyle = "rgba(255,243,189,0.13)"; ctx.fill(); [0, 6, 1, 5, 2, 4, 3].forEach((n, z) => { const h = CREW[n], on = q > 56 + n * 10, x = 26 + n * 34, H = 92 + z * 5; if (on) glow(x, 140, 40, h.col, 0.6); if (on) heroArt(x, 194, H, h.id); else ico("p_" + h.id, x, 194 - H / 2, H, 1, 0, "#2c2358"); }); if (q > 126 && q < 146) { ctx.fillStyle = `rgba(255,255,255,${(146 - q) / 20 * 0.7})`; full(); } }
  if (i === 5) { stars(40, (j, x, y) => [tw(j) * 0.6, ((x - q * 3) % SW + SW) % SW, y]); for (let j = 0; j < 9; j++) { ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(((j * 71 - q * 11) % 330 + 330) % 330 - 60, 30 + (j * 37) % 140, 60, 1.2); } BOSSES.forEach((b, j) => { const x = 42 + (j % 4) * 57, y = 62 + (j >> 2) * 46; drawBossArt(b.art, x, y + 12, 1, 0.9, { t: frame + j * 9 }, "#2a1a5a"); }); village(false, 26); CREW.forEach((h, n) => { const X = lerp(-90, 226 - n * 33, ease(clamp((q - n * 7) / 60, 0, 1))); show("story" + n, X, 186 - (n % 2) * 9, 1.55, { hero: h.id, wear: NOGEAR, pose: n === 2 ? "rise" : "run", vy: 0 }, 3, 0); }); }
  const fade = Math.max(0, 1 - q / 16, (q - SCN + 14) / 14); if (fade > 0) { ctx.fillStyle = `rgba(6,3,20,${fade})`; full(); }
  ctx.fillStyle = "rgba(6,3,20,0.86)"; ctx.fillRect(0, 194, SW, 30); T(STORY[i].slice(0, Math.floor(q / 2.4)), SW / 2, 200, { size: 11.5, align: "center", max: 244 }); T("눌러서 다음 · 메뉴: 건너뛰기", SW - 6, 4, { size: 8, align: "right", color: "#8a7ec0" });
}

/* ============ 등급 ============ */
let result = null; const RANKC = { S: "#ffd34d", A: "#ff8ad8", B: "#5fc8ff", C: "#8aff9a" };
function goResult(next) {
  const id = curDef.id, sec = clock / 60, par = curDef.final ? 330 : 270, a = Math.min(35, run.hits * 2.5), b = Math.min(20, run.falls * 4), c = run.deaths * 15, d = clamp((sec - par) / 8, 0, 20), score = Math.max(0, Math.round(100 - a - b - c - d));
  const rank = score >= 85 ? "S" : score >= 65 ? "A" : score >= 45 ? "B" : "C", O = "CBAS", old = save.rank[id], bonus = { S: 40, A: 25, B: 15, C: 10 }[rank]; result = { rank, score, sec, bonus, next, best: !old || O.indexOf(rank) > O.indexOf(old) };
  if (result.best) save.rank[id] = rank; if (!save.cleared.includes(id)) save.cleared.push(id); save.bits += bonus; stat("bit", bonus); ach("first"); if (BOSSES.every(q => save.cleared.includes(q.id))) ach("all8"); if (id === "final") ach("final"); if (rank === "S") ach("s1"); if (ALL.every(q => save.rank[q.id] === "S")) ach("sall"); if (id === "final" && save.diff === 2) ach("hard");
  writeSave(); state = "result"; st = 0; Music.stop();
}
function updateResult(t) {
  if (st === 30 || st === 55 || st === 80 || st === 105) sfx.menu(); if (st === 140) { sfx.rank(); shake = 9; flash = 0.5; }
  if (st > 175 && (ok() || t)) { state = result.next; st = 0; if (state === "ending") Music.play("ending"); } else if (st > 12 && st < 139 && (ok() || t)) st = 139;
}
function drawResult() {
  space(0.4); const r = result, c = RANKC[r.rank]; T("스테이지 클리어!", SW / 2, 12, { size: 24, align: "center", color: "#ffd34d", ink: "#7a300c" }); T(`${curDef.name}에게서 별빛을 되찾았어요`, SW / 2, 40, { size: 10.5, align: "center", color: "#d8c8ff" });
  [["걸린 시간", fmt(clock), 30], ["맞은 횟수", `${run.hits}번`, 55], ["떨어진 횟수", `${run.falls}번`, 80], ["다시 도전", `${run.deaths}번`, 105]].forEach(([n, v, s], i) => { if (st < s) return; const e = ease(Math.min(1, (st - s) / 12)), y = 62 + i * 21; panel(16 - (1 - e) * 60, y, 122, 17, false); T(n, 24 - (1 - e) * 60, y + 3, { size: 10.5, color: "#b8acd8", alpha: e }); T(v, 130 - (1 - e) * 60, y + 3, { size: 11, align: "right", alpha: e }); });
  if (st >= 140) { const k = Math.max(1, 3.4 - (st - 140) * 0.28); glow(196, 102, 66, c, 0.8); for (let i = 0; i < 10; i++) at(196, 102, i / 10 * TAU + frame * 0.01, () => { poly([[18, -1.6], [56, -6], [56, 6], [18, 1.6]]); ctx.fillStyle = rgba(c, 0.14); ctx.fill(); }); T(r.rank, 196, 102 - 34 * k, { size: 66 * k, align: "center", color: c, ink: "#2a1048", lw: 0.12 }); T(`${r.score}점${r.best ? " · 새 기록!" : ""}`, 196, 142, { size: 11, align: "center", color: "#fff3bd" }); }
  show("result", 60, 214, 2.1, { pose: st >= 140 && r.rank !== "C" ? "win" : "idle" }, 0.5, 0);
  if (st > 150) { ico("i_star", 116, 170, 12); T(`보너스 별조각 +${r.bonus}`, 126, 164, { size: 12, color: "#ffe9a8" }); T({ S: "완벽해요! 별빛 그 자체!", A: "대단해요! S까지 조금만 더!", B: "잘했어요! 대시를 더 써 볼까요?", C: "끝까지 해냈다는 게 멋져요!" }[r.rank], 110, 181, { size: 10.5, color: "#ffffff", max: 140 }); }
  if (st > 175 && (frame >> 4) % 2) T("눌러서 계속", SW - 8, 208, { size: 9, align: "right", color: "#b8acd8" });
}

/* ============ 도전 과제와 꾸미기 ============ */
const ACH = [
  ["practice", "준비 완료", "연습장을 끝까지 통과"], ["first", "첫 별빛", "보스 한 명 이기기"], ["all8", "여덟 별빛", "8보스 모두 이기기"], ["final", "아침이 온다", FNAME + " 이기기"],
  ["s1", "빛나는 실력", "S등급 받기"], ["sall", "밤하늘의 전설", "모든 스테이지 S등급"], ["nohit", "바람처럼", "보스전에서 한 번도 안 맞기"], ["weak", "약점 박사", "약점 무기로 마무리"],
  ["buster", "기본이 최고", "기본 무기만으로 보스 이기기"], ["zones", "모험왕", "특별 장면 9개 모두 통과"], ["seed3", "하트 사냥꾼", "숨은 하트 3개 찾기"], ["seed9", "심장이 쿵쿵", "숨은 하트 모두 찾기"],
  ["kick", "벽차기 선수", "벽차기 100번"], ["kill", "졸개 청소부", "졸개 200마리 물리치기"], ["bit", "별부자", "별조각 1000개 모으기"], ["rush", "아홉 번의 승부", "보스 러시 완주"], ["hard", "진짜 영웅", `어려움에서 ${FNAME} 이기기`], ["armor1", "새 갑옷", "아머 하나 완성하기"],
];
function ach(id) { if (save.ach[id]) return; const a = ACH.find(q => q[0] === id); if (!a) return; save.ach[id] = 1; writeSave(); achQ.push(a); }
let achQ = [], achT = 0;
function stat(k, n) { const v = save.stat[k] = (save.stat[k] || 0) + (n || 1); if (v >= { kick: 100, kill: 200, bit: 1000 }[k]) ach(k); }
function bossAch(b, u) { if (!run.bossHits && !god) ach("nohit"); if (u.sk && u.wk === b.def.weak) ach("weak"); if (Object.keys(run.wk).every(w => w === "buster")) ach("buster"); }
function drawAch() { if (!achQ.length || state === "getpart") return; if (achT === 0) sfx.star(); achT++; const k = Math.min(1, achT / 12) * Math.min(1, (170 - achT) / 12), a = achQ[0], y = -30 + 36 * ease(clamp(k, 0, 1)); rrect(46, y, 164, 27, 8); ctx.fillStyle = "rgba(40,26,96,0.96)"; ctx.fill(); ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 1.5; ctx.stroke(); ico("i_star", 62, y + 14, 18, 1, Math.sin(frame * 0.1) * 0.3); T(`도전 과제: ${a[1]}`, 76, y + 3, { size: 11, color: "#ffd34d", max: 128 }); T(a[2], 76, y + 15, { size: 8.5, color: "#ffffff", max: 128 }); if (achT > 170) { achQ.shift(); achT = 0; } }
const W3 = ["#ffffff", "#e9e6f4", "#a79fcb"], N3 = ["#4d4691", "#2c2560", "#1a1440"];
const SKINS = [
  { id: "comet", name: "혜성", b: W3, n: N3, O: "#ff8a2a", o: "#c4460c" },
  { id: "mint", name: "민트", b: ["#f4fffa", "#c8f4e0", "#7fc0b0"], n: ["#3a7a80", "#1f4f5c", "#12323e"], O: "#ff7aa8", o: "#b8305e", need: "practice" },
  { id: "sky", name: "하늘", b: ["#ffffff", "#d4ecff", "#8ab4e0"], n: ["#3f6ac8", "#23408a", "#142660"], O: "#ffd23a", o: "#c07a0c", need: "first" },
  { id: "berry", name: "딸기 우유", b: ["#fffafc", "#ffd8e6", "#e09ab8"], n: ["#a8407a", "#702452", "#481436"], O: "#ff4a72", o: "#a8143a", need: "s1" },
  { id: "forest", name: "숲속", b: ["#fbffe8", "#dcecb0", "#98b070"], n: ["#5a7a3a", "#365026", "#203418"], O: "#ffa83a", o: "#b85a10", need: "seed3" },
  { id: "grape", name: "포도", b: ["#fbf4ff", "#dcc4ff", "#a080d8"], n: ["#6a3ab0", "#43207a", "#2a1052"], O: "#5ff0c8", o: "#188a70", need: "all8" },
  { id: "night", name: "밤하늘", b: ["#8a86c8", "#4a4590", "#2a2460"], n: ["#3a3478", "#1c1748", "#0e0a2c"], O: "#8ff0ff", o: "#2a80c8", need: "nohit" },
  { id: "tiger", name: "호랑이", b: ["#fff0c0", "#ffc04a", "#d07a1c"], n: ["#5a4038", "#33221e", "#1c1210"], O: "#ffffff", o: "#b0a8c0", need: "zones" },
  { id: "gold", name: "황금", b: ["#fffbe0", "#ffdc6a", "#d09a24"], n: ["#a8602a", "#6e3a18", "#44210c"], O: "#ff5a5a", o: "#a81a2a", need: "final" },
  { id: "rainbow", name: "무지개", b: ["#ffffff", "#f4f0ff", "#b8b0e0"], n: ["#5a4aa8", "#382c78", "#201850"], O: "#ff5a8a", o: "#8a2ad0", rb: true, need: "sall" },
];
const openSkin = s => !s.need || !!save.ach[s.need];
function wearSkin(s) { const own = s.id === "comet", W = WEAPONS.buster; CREAM = s.b; NAVY = s.n; W.O = own ? HERO.col : s.O; W.o = own ? HERO.dk : s.o; W.C = own ? HERO.C : null; W.name = HERO.wname; W.desc = HERO.wdesc; }
const mySkin = () => SKINS.find(s => s.id === save.skin && openSkin(s)) || SKINS[0];
const hsl = (h, s, l) => "#" + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }).join(""), rainbow = h => [hsl(h, 1, 0.8), hsl(h, 0.95, 0.62), hsl((h + 50) % 360, 0.8, 0.42)];
function tickSkin() { const s = mySkin(); if (s.rb && frame % 4 === 0) { const h = ((frame % 360) / 30 | 0) * 30; WEAPONS.buster.C = rainbow(h); } }
wearSkin(mySkin());
let deco = 0, achPage = 0;
function updateDeco(t) {
  if (deco === 0) { const n = SKINS.length; let i = selSkin; if (edge("left")) i = (i + n - 1) % n; if (edge("right")) i = (i + 1) % n; if (edge("up")) i = (i + n - 5) % n; if (edge("down")) i = (i + 5) % n; if (i !== selSkin) { selSkin = i; sfx.menu(); } let go = edge("shoot"); if (t && t.y > 30 && t.y < 190) { const c = clamp(Math.floor((t.x - 6) / 49), 0, 4) + (t.y > 110 ? 5 : 0); selSkin = c; go = true; } if (go) { const s = SKINS[selSkin]; if (openSkin(s)) { save.skin = s.id; wearSkin(s); writeSave(); sfx.win(); say(`${s.name} 색 ${HERO.name}!`, "#ffd34d"); } else { sfx.buzz(); const a = ACH.find(q => q[0] === s.need); say(`"${a[1]}" 달성하면 열려요`, "#ff9ab0"); } } }
  else { if (edge("down") || edge("right") || (t && t.y > 30 && t.y < 198)) { achPage = 1 - achPage; sfx.menu(); } if (edge("up") || edge("left")) { achPage = 1 - achPage; sfx.menu(); } }
  if (edge("next") || edge("prev") || (t && t.y < 24)) { deco = 1 - deco; sfx.menu(); } if (st > 10 && (edge("start") || edge("jump") || (t && t.y > 200))) { state = "title"; st = 0; menuIdx = 0; sfx.select(); }
}
let selSkin = 0;
function drawDeco() {
  space(0.2); ["꾸미기", "도전 과제"].forEach((n, i) => { panel(8 + i * 122, 5, 118, 18, deco === i); T(n + (i ? ` ${Object.keys(save.ach).length}/${ACH.length}` : ""), 67 + i * 122, 8, { size: 11.5, align: "center", color: deco === i ? "#ffd34d" : "#b8acd8" }); });
  if (deco === 0) { SKINS.forEach((s, i) => { const x = 8 + (i % 5) * 49, y = 30 + (i / 5 | 0) * 80, on = openSkin(s), me = mySkin() === s; panel(x, y, 45, 60, selSkin === i, me ? "#6aff9a" : "#ffd34d"); wearSkin(s); if (s.rb) WEAPONS.buster.C = rainbow(((frame % 360) / 30 | 0) * 30); const o = OV; if (!on) OV = "#3a2f80"; ctx.save(); rrect(x + 1, y + 1, 43, 58, 4); ctx.clip(); show("skin" + i, x + 21, y + 53, 1.4, { pose: selSkin === i ? "run" : "idle", weapon: "buster", wear: NOGEAR }, selSkin === i ? 1.3 : 0.2, 0); ctx.restore(); OV = o; T(on ? s.name : "🔒", x + 22.5, y + 62, { size: 10, align: "center", color: me ? "#6aff9a" : "#ffffff", max: 46 }); }); wearSkin(mySkin()); T(tch() ? "눌러서 갈아입기" : `${keyOf("Z")}: 갈아입기 · ${keyOf("S")}: 도전 과제`, SW / 2, 192, { size: 9.5, align: "center", color: "#fff3bd" }); }
  else { ACH.slice(achPage * 9, achPage * 9 + 9).forEach((a, i) => { const y = 28 + i * 18.6, d = save.ach[a[0]]; panel(8, y, SW - 16, 17, false); ico("i_star", 20, y + 8.4, 12.5, 1, 0, d ? null : "#4a3f80"); T(a[1], 32, y + 3, { size: 10.5, color: d ? "#ffd34d" : "#8a7ec0" }); T(a[2], SW - 14, y + 4, { size: 9, align: "right", color: d ? "#ffffff" : "#8a7ec0", max: 134 }); }); T(`${achPage + 1}/2 · 눌러서 넘기기`, SW / 2, 196, { size: 9, align: "center", color: "#b8acd8" }); }
  T("◀ 돌아가기", 8, 209, { size: 10, color: "#ffd34d" });
}

/* ============ 설정 ============ */
const SETS = () => [["음악", "●".repeat(vol.m) + "○".repeat(5 - vol.m)], ["효과음", "●".repeat(vol.s) + "○".repeat(5 - vol.s)], ["난이도", diff().name], ["그림", save.dot ? "도트" : "매끈하게"], ["화질", ["자동", "가볍게", "선명하게"][save.q || 0]], ["화면 흔들림", save.calm ? "끔" : "켬"], ["조작 바꾸기", "▶"], ["이야기 다시 보기", "▶"], [sure > 0 ? "정말 지울까요? 한 번 더!" : "처음부터 (기록 지우기)", ""], ["돌아가기", ""]];
function updateSettings(t) {
  if (sure > 0) sure--; const n = SETS().length; if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); sure = 0; } if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); sure = 0; }
  let d = edge("left") ? -1 : edge("right") ? 1 : 0, go = ok(); if (t && t.y > 32 && t.y < 32 + n * 18.6) { menuIdx = Math.floor((t.y - 32) / 18.6); go = true; if (menuIdx < 2) { go = false; d = t.x < 150 ? -1 : 1; } } if (st < 12) return; if (go && menuIdx < 6) d = 1; if (!d && !go) return;
  switch (menuIdx) {
    case 0: vol.m = go ? (vol.m + 1) % 6 : clamp(vol.m + d, 0, 5); save.vm = vol.m; applyVol(); break; case 1: vol.s = go ? (vol.s + 1) % 6 : clamp(vol.s + d, 0, 5); save.vs = vol.s; applyVol(); sfx.big(); break;
    case 2: save.diff = (save.diff + d + 3) % 3; break; case 3: save.dot = !save.dot; break; case 4: save.q = ((save.q || 0) + d + 3) % 3; save.qa = null; applyQ(); break; case 5: save.calm = !save.calm; break; case 6: if (go) openControls("settings"); return; case 7: if (go) openStory(() => { state = "title"; st = 0; menuIdx = 0; }); return;
    case 8: if (!go) return; if (sure <= 0) { sure = 200; sfx.buzz(); return; } newGame(); sure = 0; sfx.boom(); state = "title"; st = 0; menuIdx = 0; return;
    case 9: if (go) { state = "title"; st = 0; menuIdx = 0; sfx.select(); } return;
  } writeSave(); sfx.menu();
}
function drawSettings() { space(0.2); T("설정", SW / 2, 8, { size: 17, align: "center", color: "#ffd34d" }); SETS().forEach(([a, b], i) => { const y = 32 + i * 18.6, s = i === menuIdx; panel(24, y, SW - 48, 16.8, s); T(a, b ? 34 : SW / 2, y + 3.4, { size: 11.5, align: b ? "left" : "center", color: s ? "#fff" : "#b8acd8" }); if (b) T(b, SW - 34, y + 3.4, { size: 11.5, align: "right", color: i < 2 ? "#ffd34d" : "#8ff0ff" }); }); }

/* ============ 연습 끝 ============ */
function drawPracticed() { space(1); glow(128, 118, 90, "#ffd34d", 0.5); if (!heroArt(128, 162 + Math.sin(frame * 0.05) * 2, 116)) show("prac", 128, 158, 3.4, { pose: "win" }, 0.7, 0); T("연습 끝!", SW / 2, 14, { size: 28, align: "center", color: "#ffd34d", ink: "#7a300c" }); T("이제 진짜 모험을 떠나 볼까요?", SW / 2, 168, { size: 13, align: "center" }); T("처음이라면 불꽃 사자나 얼음 펭귄부터!", SW / 2, 188, { size: 10, align: "center", color: "#d8c8ff" }); }
