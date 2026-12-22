/* ============ 호흡: 사람마다 다른 특수 기술, 일곱 형 ============
   별빛 30마다 제1형~제6형 가운데 하나, 가득 차면 제7형이 나가요.
   그냥 = 1, 앞으로 = 2, 위 = 3, 아래 = 4, 공중 = 5, 대시 중 = 6, 가득 = 7
   이름은 이 표에서 고쳐요: name = 호흡 이름, f = [제1형 … 제7형] */
const BREATH = {
  dan:  { name: "지식의 호흡", f: ["구구단 연발 사격", "형광펜 레이저", "대공 로켓 발사", "깜짝 문제 지뢰", "융단 폭격 받아쓰기", "포복 돌격 난사", "정답 정밀 조준"], C: ["#f0fbff", "#4fc0ff", "#1550b0"] },
  tan:  { name: "축구의 호흡", f: ["바나나 슛", "대포알 프리킥", "오버헤드킥", "잔디 깎기 태클", "스카이 헤딩", "폭풍 드리블", "결승골 대폭발"], C: ["#fffbe0", "#ffc93c", "#b85a0c"] },
  kai:  { name: "태권의 호흡", f: ["댄스 돌려차기", "정권 불꽃 지르기", "하늘 찌르기", "지진 내려찍기", "혜성 발차기", "불꽃 스텝 돌진", "백연타 격파"], C: ["#fff6e0", "#ff8a2a", "#a8300c"] },
  jin:  { name: "별의 호흡", f: ["별똥별 베기", "초승달 날리기", "별자리 올려베기", "쌍둥이별 가위베기", "별바퀴 내려베기", "별침 연속 찌르기", "은하수 일섬"], C: ["#f4ffff", "#5fb8ff", "#2438c8"] },
  yuri: { name: "마법의 호흡", f: ["픽셀 소용돌이", "보랏빛 붓 광선", "해바라기 폭죽", "파란 불꽃 정원", "달님 떨어뜨리기", "혜성 순간이동", "별이 빛나는 밤"], C: ["#fff0a0", "#a888f4", "#2c3aa8"] },
  kang: { name: "강철의 호흡", f: ["무쇠 회오리", "초승 철퇴 날리기", "번쩍 뽑아 올리기", "바위 가시밭", "운석 박치기", "옥타곤 태클", "태산 부수기"], C: ["#ffe8d8", "#ff5a3a", "#7a1414"] },
  haru: { name: "미소의 호흡", f: ["하트 소나기", "무지개 하트 광선", "천사 날개 점프", "꽃가루 폭죽", "하트 뿌리기", "하트 스텝", "앙코르 무대"], C: ["#fff0f6", "#ff8ab0", "#c02a62"] },
};
if (CAST && CAST.breath) for (const k in CAST.breath) Object.assign(BREATH[k], CAST.breath[k]);
const BR1 = 30, BRK = "br", BRHOW = ["그냥", "앞으로 가면서", "위 누르고", "아래 누르고", "공중에서", "대시하면서", "별빛 가득"]; let brMsg = null;
const brName = (id, f) => `${BREATH[id].name} 제${f}형`;
const brPick = p => p.star >= 100 ? 7 : p.dash > 0 ? 6 : !p.onGround ? 5 : keys.up ? 3 : keys.down ? 4 : keys.left || keys.right ? 2 : 1; // 어떤 형이 나갈까
function useBreath(want) {
  const p = player; if (p.br) return; const f = want || brPick(p), full = f === 7;
  if (p.star < BR1 || (p.h === 13 && !canStand(p))) { sfx.buzz(); say(p.star < BR1 ? "아직 숨이 모자라요. 공격해서 별빛을 모아요!" : "여기서는 자리가 좁아요", "#ffb8a0"); return; }
  if (p.wall && !p.onGround) { p.face = -p.face; p.wall = 0; }
  setH(p, 21); p.star = full ? 0 : p.star - BR1; p.br = { id: HERO.id, f, t: 0, d: p.face, x0: p.x + p.w / 2, vx: 0 }; p.charge = 0; p.dash = 0; p.met = 0; p.dashJump = false; p.inv = Math.max(p.inv, full ? 130 : 64); p.shootAnim = 0;
  brMsg = { id: HERO.id, f, t: full ? 120 : 70, max: full ? 120 : 70 }; sfx.charge(); sfx.full(); shockRing(p.x + 6, p.y + 10, BREATH[HERO.id].C[1], full ? 90 : 44); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; parts.push({ x: p.x + 6 + Math.cos(a) * 44, y: p.y + 10 + Math.sin(a) * 44, vx: -Math.cos(a) * 2.6, vy: -Math.sin(a) * 2.6, life: 16, max: 16, color: BREATH[HERO.id].C[1], size: 2.2, keep: true }); }
  if (full) { cut = { t: 66, max: 66, kind: "breath" }; flash = 0.5; }
}
/* 호흡 공격 하나. v = 모양, bd = 보스에게 주는 힘 */
const bz = o => pb(Object.assign({ kind: BRK, wk: "buster", pierce: true, ghost: true, cut: true, dmg: 3, bd: 1.4, life: 60, C: BREATH[HERO.id].C }, o));
/* 그림 공격. ox·oy = 내 몸에서 떨어진 거리, stick = 나를 따라다님, wait = 기다렸다 나옴, gnd = 바닥에 섬, pop = 부딪치면 터지는 그림, home = 적을 따라감 */
function F(im, H, o) {
  const p = player, d = p.br ? p.br.d : p.face; o = o || {}; const w = o.w || H * 0.8, h = o.h || H * 0.8, cx = p.x + 6 + (o.ox || 0) * d, cy = p.y + 10 + (o.oy || 0); const b = { v: "fx", im, H, d, ...o, w, h, x: cx - w / 2, y: cy - h / 2 };
  if (o.gnd) b.y = gndY(cx, p.y) - h; bz(b);
}
const NOHIT = { has: () => true, add() {}, clear() {}, size: 0 };
const gndY = (x, y) => { const tx = Math.floor(x / TILE); for (let r = Math.max(0, Math.floor(y / TILE)); r < SH / TILE; r++) if (solidAt(tx, r) || tileAt(tx, r) === "=") return r * TILE; return SH + 30; }; // 그 자리 아래의 바닥
const trailGhost = (p, t) => { if (t % 3 === 0) ghosts.push(ghostOf(p)); };
const foeNear = p => { let m = null; for (const o of [boss, ...enemies]) if (o && !o.dead && !o.gone) { const g = o.x + o.w / 2 - p.x - 6; if (o.x + o.w > cam.x && o.x < cam.x + VW && Math.abs(o.y + o.h - p.y - p.h) < 70 && (m === null || Math.abs(g) < Math.abs(m))) m = g; } return m; }; // 가장 가까운 상대까지의 거리
const brAll = bd => bz({ v: "none", x: cam.x, y: 0, w: VW, h: SH, life: 11, dmg: 4, bd }); // 화면 전체를 한 번
const FL = 12 * TILE;
const BRT = { // 시간표: t번째 순간에 무슨 일이 일어나는지. 돌려주는 수 = 전체 길이
  dan1(p, t, d, B) { B.vy = 0; p.shootAnim = 10; if (t >= 6 && t <= 38 && t % 4 === 2) { const n = (t - 6) >> 2, a = (n - 3.5) * 0.24; bz({ v: "num", s: ["2×9", "3×8", "4×7", "5×6", "6×7", "7×8", "8×8", "9×9"][n], x: p.x + 1 + d * 12, y: p.y + 2, w: 12, h: 12, vx: d * Math.cos(a) * 3.6, vy: Math.sin(a) * 4, pierce: false, dmg: 2, bd: 1.2, life: 110 }); sfx.bubble(); } return 44; },
  dan2(p, t, d, B) { B.vy = 0; p.shootAnim = 10; if (t === 4) F("reticle", 26, { ox: 20, oy: -4, w: 2, h: 2, stick: 1, spin: 0.2, life: 40, bd: 0 }); if (t === 10) { sfx.mega(); shake = 6; flash = 0.25; F("laser", 40, { ox: 126, oy: -4, W: 236, w: 226, h: 26, stick: 1, again: 9, life: 32, bd: 1.4 }); } return 44; },
  dan3(p, t, d, B) { B.vx = 0; p.shootAnim = 10; if (t >= 4 && t <= 22 && t % 6 === 4) { const i = (t - 4) / 6; sfx.boom(); shake = 3; F("missile", 15, { ox: 6, oy: -14, w: 12, h: 12, vx: d * (0.4 + i * 0.7), vy: -5 + i * 0.4, aim: 1, home: 15, pop: "boomb", ph: 46, pbd: 1.3, bd: 0.3, life: 130, tl: 1 }); } return 32; },
  dan4(p, t, d) { p.shootAnim = 6; if (t === 4) for (let i = 0; i < 4; i++) { F("reticle", 20, { ox: 28 + i * 32, gnd: 1, w: 2, h: 8, spin: 0.15, life: 16 + i * 7, bd: 0 }); F("boomb", 58, { ox: 28 + i * 32, gnd: 1, foot: 1, wait: 14 + i * 7, g0: 0.4, life: 18, bd: 1.6, snd: "boom" }); } return 30; },
  dan5(p, t, d, B) { B.vy = 0; B.vx = d * 1.7; p.shootAnim = 10; if (t % 6 === 3 && t < 44) { sfx.pop && sfx.pop(); F("missile", 13, { ox: 4, oy: 8, w: 12, h: 12, vx: d * 1.3, vy: 2.4, grav: 0.12, aim: 1, pop: "boomb", ph: 42, pbd: 1.7, bd: 0.3, life: 90 }); } return 46; },
  dan6(p, t, d, B) { B.vx = d * (t < 24 ? 4.4 : 1); p.shootAnim = 10; trailGhost(p, t); if (t % 5 === 1 && t < 28) { sfx.shoot(); F("laser", 14, { ox: 18, oy: -4 + (t % 2 ? 3 : -3), w: 14, h: 8, vx: d * 8, bd: 1.5, dmg: 2, life: 40, hd: 1, pierce: false }); } return 30; },
  dan7(p, t, d, B) { B.vy = 0; p.shootAnim = 10; if (t >= 20 && t < 90 && t % 13 === 7) { brAll(2); sfx.star(); shake = 5; } return 96; },
  tan1(p, t, d) { if (t === 4) p.shootAnim = 14; if (t === 8) { sfx.kick(); sfx.big(); shake = 4; bz({ v: "banana", x: p.x - 4 + d * 14, y: p.y + 2, y0: p.y + 13, w: 22, h: 22, vx: d * 5, d, dmg: 3, bd: 1.6, life: 100 }); } return 26; },
  tan2(p, t, d) { if (t === 4) p.shootAnim = 14; if (t === 10) { sfx.kick(); sfx.mega(); shake = 9; flash = 0.3; hitStop(3); F("ftail", 54, { ox: 16, oy: 0, w: 30, h: 26, vx: d * 8.5, hd: 1, ball: 9, bd: 4.6, dmg: 5, life: 60 }); F("boomg", 40, { ox: 18, w: 30, h: 30, life: 12, bd: 0.5 }); } return 28; },
  tan3(p, t, d, B) { B.vy = t < 9 ? -4.6 : t < 24 ? 0 : undefined; if (t === 13) p.shootAnim = 14; if (t === 17) { sfx.kick(); sfx.big(); shake = 6; F("ftail", 44, { ox: 10, oy: -8, w: 22, h: 22, vx: d * 3.8, vy: 4.4, grav: 0.2, aim: 1, ball: 9, bounce: 3.8, pop2: "boomg", ph: 52, pbd: 1.7, bd: 1.6, again: 16, life: 100 }); } return 32; },
  tan4(p, t, d, B) { B.vx = t > 4 && t < 26 ? d * 4.6 : 0; p.shootAnim = 9; if (t === 5) { sfx.dash(); F("grass", 44, { ox: 16, oy: 3, hd: 1, w: 50, h: 24, stick: 1, again: 7, bd: 1.5, life: 26 }); } trailGhost(p, t); if (t % 4 === 0) burst(p.x + 6, p.y + p.h - 1, "#8fe04a", 3, 2); return 32; },
  tan5(p, t, d, B) { B.vy = t < 12 ? -0.6 : undefined; if (t === 8) { sfx.kick(); sfx.big(); F("ftail", 46, { ox: 6, oy: 2, w: 24, h: 24, vx: d * 1.6, vy: 6.4, aim: 1, ball: 10, bounce: 4, grav: 0.22, pop2: "boomg", ph: 74, pbd: 2.4, bd: 1.6, again: 18, life: 90 }); } return 24; },
  tan6(p, t, d, B) { B.vx = d * 3.9; p.shootAnim = t % 10 < 6 ? 12 : 4; trailGhost(p, t); if (t === 2) F("grass", 34, { ox: 12, oy: 5, hd: 1, w: 34, h: 22, stick: 1, again: 9, bd: 1.3, life: 36 }); if (t % 8 === 4 && t < 34) { sfx.kick(); F("ftail", 24, { ox: 14, oy: 5, w: 14, h: 14, vx: d * 6, vy: -1.6 + (t >> 3) * 0.7, aim: 1, ball: 6, bd: 1.5, life: 50 }); } return 38; },
  tan7(p, t, d, B) { B.vy = t < 18 ? -2.6 : t < 40 ? 0 : undefined; if (t === 26) p.shootAnim = 14; if (t === 30) { sfx.mega(); shake = 12; flash = 0.4; bz({ v: "goal", x: p.x - 16 + d * 26, y: p.y - 20, w: 46, h: 46, vx: d * 3, vy: 0.4, d, dmg: 6, bd: 1.5, life: 92 }); } return 60; },
  kai1(p, t, d, B) { B.vx = d * (t < 30 ? 3.5 : 1); B.vy = 0; p.face = (t >> 2) % 2 ? -d : d; p.combo = 3; p.shootAnim = 9; if (t === 1) bz({ v: "whirl", x: p.x, y: p.y, w: 60, h: 44, dmg: 3, bd: 1.3, life: 36 }); if (t % 8 === 1) sfx.slash(); if (t % 3 === 0) ghosts.push(ghostOf(p)); if (t === 35) p.face = d; return 36; },
  kai2(p, t, d) { p.combo = 0; if (t === 4) p.shootAnim = 18; if (t === 9) { sfx.punch(); sfx.mega(); shake = 8; hitStop(3); F("khit", 50, { ox: 26, oy: -4, w: 40, h: 34, life: 12, bd: 1.6 }); F("kburst", 66, { ox: 42, oy: -4, w: 48, h: 42, vx: d * 4.4, g0: 0.4, again: 9, bd: 1.5, life: 40 }); } return 28; },
  kai3(p, t, d, B) { B.vy = t < 4 ? 0 : t < 17 ? -5 : undefined; B.vx = d * 0.8; p.combo = 1; p.shootAnim = 12; if (t === 4) { sfx.punch(); sfx.fire(); F("krise", 88, { ox: 12, oy: 2, w: 40, h: 70, stick: 1, again: 6, bd: 1.5, life: 24 }); } trailGhost(p, t); return 28; },
  kai4(p, t, d, B) { B.vy = t < 7 ? -3.2 : t < 14 ? 7 : undefined; p.combo = 3; p.shootAnim = 12; if (t === 14) { sfx.stomp(); sfx.mega(); shake = 13; F("khit", 58, { oy: 8, w: 50, h: 40, life: 14, bd: 1.6 }); for (const s of [-1, 1]) F("kground", 48, { ox: s * 24, gnd: 1, foot: 1, d: d * s, vx: d * s * 3.3, w: 40, h: 34, again: 12, bd: 1.4, life: 42 }); } return 28; },
  kai5(p, t, d, B) { p.combo = 3; p.shootAnim = 12; if (B.land) return B.land + 16; if (t > 4) { B.vx = d * 3.6; B.vy = 6; } else B.vy = 0; if (t === 5) { sfx.fire(); F("kdive", 74, { ox: -10, oy: -14, w: 44, h: 44, stick: 1, again: 7, bd: 1.5, life: 46 }); } trailGhost(p, t); if (t > 6 && p.onGround) { B.land = t; pBullets.forEach(b => { if (b.im === "kdive") b.life = 5; }); sfx.stomp(); shake = 12; F("khit", 78, { oy: 4, w: 70, h: 46, life: 14, bd: 2.6 }); for (const s of [-1, 1]) F("kground", 30, { ox: s * 20, gnd: 1, foot: 1, d: d * s, vx: d * s * 3, w: 26, h: 22, bd: 1, life: 22 }); } return 52; },
  kai6(p, t, d, B) { B.vx = t < 22 ? d * 6 : 0; B.vy = 0; p.combo = t % 10 < 5 ? 0 : 1; p.shootAnim = 12; if (t === 1) { sfx.fire(); F("kwhirl", 54, { ox: 18, hd: 1, w: 46, h: 34, stick: 1, again: 6, bd: 1.9, life: 26 }); } if (t % 5 === 1) sfx.punch(); trailGhost(p, t); return 28; },
  kai7(p, t, d, B) { const g = foeNear(p); if (g !== null && t < 74) { d = B.d = g < 0 ? -1 : 1; p.face = d; } B.vx = t < 74 ? g === null ? d * 1.4 : clamp(Math.abs(g) - 26, -1, 6.5) * d : 0; if (t < 66 && t % 5 === 0) { p.combo = p.combo === 2 ? 3 : 2; p.shootAnim = 11; p.br.k = (p.br.k || 0) + 1; bz({ v: "kickhit", x: p.x + 6 + d * 34 - 30, y: p.y - 14, w: 60, h: 44, ox: rnd(-16, 16), oy: rnd(-26, 4), dmg: 2, bd: 0.9, life: 9, vx: d * 0.01 }); sfx.punch(); shake = 4; } if (t === 74) { p.combo = 3; p.shootAnim = 18; sfx.mega(); shake = 14; flash = 0.5; bz({ v: "foot", x: p.x - 18 + d * 34, y: p.y - 24, w: 48, h: 50, vx: d * 5.4, dmg: 8, bd: 4, life: 70 }); } if (t > 74) p.combo = 3; return 92; },
  jin1(p, t, d, B) { B.vx = t > 5 && t < 20 ? d * 7 : 0; B.vy = 0; p.combo = 0; p.shootAnim = t < 6 ? 14 : 8; if (t === 6) { sfx.dash(); sfx.slash(); bz({ v: "dashcut", x: p.x, y: p.y - 4, w: 30, h: 30, x0: p.x + 6, dmg: 3, bd: 2, life: 36 }); } if (t > 5 && t < 20) ghosts.push(ghostOf(p)); if (t === 24 || t === 30 || t === 36) { sfx.slash(); shake = 5; const n = (t - 24) / 6; bz({ v: "cutline", x: Math.min(B.x0, p.x), y: p.y - 24, w: Math.max(60, Math.abs(p.x - B.x0)), h: 60, a: [-0.5, 0.45, -0.1][n], dmg: 3, bd: 1.6, life: 13 }); } return 42; },
  jin2(p, t, d) { const i = (t - 6) / 7; if (t === 5 || t === 12 || t === 19) { p.combo = (i + 0.2) | 0; p.shootAnim = 14; } if (t === 6 || t === 13 || t === 20) { sfx.slash(); F("moon", 40 + i * 9, { ox: 18, oy: -2, w: 24 + i * 3, h: 32 + i * 7, vx: d * (4.2 + i * 0.7), r: [0.3, -0.3, 0][i], bd: 1.7, life: 60, tl: 1 }); } return 32; },
  jin3(p, t, d, B) { B.vy = t < 4 ? 0 : t < 17 ? -5 : undefined; B.vx = d * 0.8; p.combo = 1; p.shootAnim = t < 16 ? 12 : 6; if (t === 4) { sfx.slash(); sfx.star(); F("rise", 92, { ox: 14, oy: 2, w: 44, h: 74, stick: 1, again: 6, bd: 1.5, life: 24 }); } if (t % 2 === 0) parts.push({ x: p.x + 6 + d * 16 + rnd(-8, 8), y: p.y + 20, vx: rnd(-0.6, 0.6), vy: -1, life: 24, max: 24, color: "#fff3a0", size: 1.8, keep: true }); return 28; },
  jin4(p, t, d, B) { B.vx = t > 14 && t < 20 ? d * 3 : 0; if (t === 5 || t === 11) { p.combo = t === 5 ? 0 : 1; p.shootAnim = 12; sfx.slash(); F("slash", 62, { ox: 22, oy: -2, w: 50, h: 48, r: t === 5 ? -1.2 : 1.2, r1: t === 5 ? 0.5 : -0.5, stick: 1, life: 12, bd: 1.1 }); } if (t === 19) { p.combo = 2; p.shootAnim = 16; sfx.slash(); sfx.mega(); shake = 9; hitStop(4); flash = 0.25; F("cross", 104, { ox: 40, oy: -4, w: 96, h: 76, g0: 0.4, gt: 6, life: 18, bd: 3 }); } return 36; },
  jin5(p, t, d, B) { p.combo = 2; p.shootAnim = 9; if (B.land) return B.land + 14; B.vx = d * 1.8; B.vy = t < 6 ? -1.5 : 4.2; if (t === 2) F("ring", 82, { w: 70, h: 66, stick: 1, spin: 0.55, again: 6, bd: 1.6, life: 60 }); if (t % 7 === 2) sfx.slash(); if (t > 6 && p.onGround) { B.land = t; pBullets.forEach(b => { if (b.im === "ring") b.life = 6; }); sfx.star(); shake = 8; for (const s of [-1, 1]) F("moon", 36, { ox: s * 14, oy: -2, d: d * s, vx: d * s * 4, w: 22, h: 28, bd: 1.2, life: 40 }); } return 54; },
  jin6(p, t, d, B) { B.vx = t < 24 ? d * 4.6 : 0; B.vy = 0; p.combo = 0; p.shootAnim = 9; trailGhost(p, t); if (t % 4 === 1 && t < 26) { sfx.slash(); F("needles", 34, { ox: 40, oy: rnd(-9, 5), w: 48, h: 26, vx: d * 5.5, life: 10, bd: 1.6 }); } return 32; },
  jin7(p, t, d, B) { B.vy = 0; p.combo = 0; p.shootAnim = t < 32 ? 14 : 8; if (t === 32) { flash = 0.8; sfx.mega(); shake = 10; } if (t >= 38 && t <= 82 && (t - 38) % 11 === 0) { brAll(2.4); sfx.slash(); shake = 7; } return 96; },
  yuri1(p, t, d) { if (t === 3) p.shootAnim = 14; if (t === 8) { sfx.leaf(); sfx.wind(); bz({ v: "paint", x: p.x - 8 + d * 18, y: p.y - 10, w: 30, h: 34, vx: d * 2.5, d, dmg: 3, bd: 1.3, life: 96 }); } return 26; },
  yuri2(p, t, d, B) { B.vy = 0; p.shootAnim = 9; if (t === 3) F("sun", 34, { ox: 22, oy: -4, w: 2, h: 2, stick: 1, spin: 0.25, life: 44, bd: 0 }); if (t === 11) { sfx.mega(); shake = 5; flash = 0.2; F("pbeam", 46, { ox: 128, oy: -4, W: 226, w: 216, h: 30, stick: 1, again: 9, life: 32, bd: 1.4, go: 10 }); } return 46; },
  yuri3(p, t, d, B) { B.vx = 0; p.shootAnim = 9; if (t === 4) { sfx.star(); [[10, -52], [52, -34], [88, -56], [40, -78]].forEach(([ox, oy], i) => F("pflower", 66, { ox, oy, w: 56, h: 56, wait: i * 6, spin: 0.06, g0: 0.1, life: 26, bd: 1.7, snd: "pop", again: 14 })); } return 32; },
  yuri4(p, t, d, B) { B.vx = 0; p.shootAnim = 9; if (t === 5) { sfx.fire(); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) F("pflame", 60 + i * 8, { ox: s * (22 + i * 27), gnd: 1, foot: 1, wait: i * 5, w: 26, h: 52 + i * 6, g0: 0.1, again: 15, life: 32, bd: 1.5, snd: "fire" }); } return 34; },
  yuri5(p, t, d, B) { B.vy = 0; p.shootAnim = 9; if (t === 6) { const g = foeNear(p); sfx.charge(); F("pmoon", 74, { ox: g === null ? 56 : clamp(g * d, -110, 110), oy: -p.y - 34, w: 48, h: 48, vy: 5, spin: 0.06, bd: 2.2, pop: "pixels", hold: 1, ph: 100, pbd: 2.6, life: 70, tl: 2 }); } return 40; },
  yuri6(p, t, d, B) { B.vy = 0; B.vx = t > 5 && t < 15 ? d * 10 : 0; p.shootAnim = 6; if (t === 4) F("pixels", 50, { w: 40, h: 40, life: 14, bd: 1 }); if (t === 6) { sfx.zap(); F("pcomet", 50, { ox: 8, hd: 1, w: 56, h: 32, stick: 1, life: 14, bd: 3, again: 6 }); } if (t > 5 && t < 15) ghosts.push(ghostOf(p)); if (t === 16) { sfx.star(); F("pixels", 78, { w: 70, h: 60, life: 16, bd: 2 }); } return 26; },
  yuri7(p, t, d, B) { B.vy = 0; p.shootAnim = 9; if (t >= 26 && t < 100 && t % 12 === 2) { brAll(1.9); sfx.star(); shake = 3; } return 106; },
  kang1(p, t, d, B) { B.vx = d * 1.5; p.shootAnim = 9; if (t === 1) bz({ v: "spin", x: p.x, y: p.y, w: 104, h: 62, d, dmg: 3, bd: 1.6, life: 54 }); if (t % 9 === 1) { sfx.wind(); } return 54; },
  kang2(p, t, d) { if (t === 4) p.shootAnim = 12; if (t === 9) { sfx.big(); sfx.fire(); shake = 6; F("iron", 74, { ox: 24, oy: -6, w: 40, h: 56, vx: d * 3.7, r: -0.6, r1: 0, again: 11, bd: 1.8, dmg: 4, life: 70, tl: 1 }); } return 28; },
  kang3(p, t, d, B) { B.vy = t > 8 && t < 18 ? -3.6 : undefined; p.shootAnim = 9; if (t === 8) { sfx.stomp(); sfx.big(); shake = 11; F("spike", 104, { ox: 36, gnd: 1, foot: 1, w: 44, h: 92, g0: 0.1, gt: 7, life: 34, again: 14, bd: 2.3, dmg: 4 }); F("redring", 60, { ox: 0, oy: 0, w: 60, h: 50, life: 18, bd: 1 }); } return 32; },
  kang4(p, t, d, B) { B.vx = 0; p.shootAnim = 9; if (t === 7) { sfx.stomp(); shake = 9; F("crater", 40, { gnd: 1, foot: 1, w: 40, h: 24, life: 18, bd: 1 }); for (let i = 1; i < 7; i++) F("spike", 40 + i * 7, { ox: 6 + i * 24, gnd: 1, foot: 1, w: 24, h: 34 + i * 6, wait: i * 4, g0: 0.1, gt: 6, life: 26, bd: 1.7, snd: "stomp" }); } return 34; },
  kang5(p, t, d, B) { p.shootAnim = 9; if (B.land) return B.land + 20; B.vx = d * 0.8; B.vy = t < 6 ? -2 : 7.5; if (t === 6) F("fire", 56, { r: Math.PI / 2, oy: 4, hd: 1, w: 34, h: 44, stick: 1, life: 40, bd: 1.6 }); if (t > 7 && p.onGround) { B.land = t; pBullets.forEach(b => { if (b.im === "fire") b.life = 4; }); sfx.mega(); shake = 20; hitStop(5); flash = 0.3; F("crater", 88, { gnd: 1, foot: 1, w: 110, h: 60, g0: 0.4, gt: 6, life: 26, bd: 3.6, dmg: 5 }); for (const s of [-1, 1]) F("rock", 24, { ox: s * 14, oy: -6, vx: d * s * 2.6, vy: -4, grav: 0.2, w: 18, h: 18, spin: 0.2, bd: 1.2, life: 60 }); } return 54; },
  kang6(p, t, d, B) { B.vx = t < 26 ? d * 4.6 : 0; p.shootAnim = 9; if (t === 1) { sfx.dash(); sfx.zap(); F("redring", 62, { ox: 4, w: 56, h: 46, stick: 1, spin: 0.12, again: 7, bd: 1.9, life: 30 }); } trailGhost(p, t); if (t === 26) { sfx.punch(); shake = 8; F("crater", 50, { ox: 20, oy: 0, w: 46, h: 40, life: 14, bd: 1.6 }); } return 34; },
  kang7(p, t, d, B) { B.vy = t < 14 ? -4.4 : t < 44 ? 0 : undefined; p.shootAnim = 9; if (t === 20) bz({ v: "mega", x: clamp(p.x + 6 + d * 78, cam.x + 40, cam.x + VW - 40) - 34, y: -76, w: 68, h: 68, hits: NOHIT, life: 74 }); return 74; },
  haru1(p, t, d) { if (t === 3) p.shootAnim = 14; if (t === 6) { sfx.bow(); for (let i = 0; i < 11; i++) bz({ v: "hrain", x: p.x + 6 + d * (6 + i * 17) + rnd(-5, 5), y: -14, w: 13, h: 15, wait: 14 + i * 4, vy: 5.4, dmg: 3, bd: 1.3, life: 130 }); } return 26; },
  haru2(p, t, d, B) { B.vy = 0; p.shootAnim = 9; if (t === 3) F("heart", 22, { ox: 20, oy: -4, w: 2, h: 2, stick: 1, life: 10, bd: 0 }); if (t === 10) { sfx.bow(); sfx.star(); shake = 4; F("lovebeam", 50, { ox: 128, oy: -4, W: 232, w: 216, h: 30, stick: 1, again: 9, life: 32, bd: 1.4 }); } return 44; },
  haru3(p, t, d, B) { B.vy = t < 4 ? 0 : t < 18 ? -4.2 : 0; p.shootAnim = 6; if (t === 4) { sfx.wind(); sfx.star(); p.hp = Math.min(maxHp(), p.hp + 3); F("wings", 66, { oy: -2, w: 76, h: 50, stick: 1, flap: 1, again: 9, bd: 0.9, life: 34 }); } if (t >= 10 && t <= 26 && t % 4 === 2) F("heart", 17, { ox: rnd(-12, 12), oy: -8, w: 12, h: 12, vx: d * rnd(1, 3), vy: rnd(-3, -1), aim: 1, home: 8, bd: 1, pierce: false, life: 100 }); return 36; },
  haru4(p, t, d, B) { B.vx = 0; p.shootAnim = 6; if (t === 6) { sfx.star(); sfx.boom(); shake = 7; flash = 0.25; F("confetti", 150, { oy: -8, w: 128, h: 104, g0: 0.2, gt: 9, again: 12, life: 34, bd: 1.9, dmg: 4 }); for (let i = 0; i < 16; i++) parts.push({ x: p.x + 6, y: p.y, vx: rnd(-3, 3), vy: rnd(-4, -1), life: 50, max: 50, color: ["#ff8ab0", "#8ff4ff", "#ffe48a", "#b8ff9a"][i % 4], size: 2, keep: true }); } return 34; },
  haru5(p, t, d, B) { B.vy = 0.3; B.vx = d * 1.4; p.shootAnim = 9; if (t % 4 === 2 && t < 40) { sfx.bow(); F("heart", 20, { ox: 4, oy: 4, w: 14, h: 14, vx: d * rnd(0.4, 2.6), vy: 3.6, aim: 1, bd: 1.5, life: 70, pop: "confetti", ph: 30, pbd: 0.6 }); } return 42; },
  haru6(p, t, d, B) { B.vx = d * 4.4; p.shootAnim = 5; trailGhost(p, t); if (t % 3 === 1 && t < 30) { sfx.bubble(); F("heart", 18, { ox: -4, oy: rnd(-8, 6), w: 13, h: 13, vx: d * 0.6, vy: rnd(-1.6, -0.4), aim: 1, home: 12, bd: 0.9, pierce: false, life: 110 }); } return 32; },
  haru7(p, t, d, B) { B.vy = t < 16 ? -0.9 : 0; p.shootAnim = 9; if (t % 9 === 0 && t < 82) { p.hp = Math.min(maxHp(), p.hp + 1); parts.push({ x: p.x + rnd(-8, 20), y: p.y + 16, vx: 0, vy: -1, life: 26, max: 26, color: "#8affb0", size: 2, keep: true }); } if (t > 18 && t < 84 && t % 6 === 0) { sfx.bow(); for (const s of [-1, 1]) bz({ v: "heart", x: p.x + s * 24, y: p.y - 14 + rnd(-10, 10), w: 13, h: 13, vx: d * 3 + s, vy: rnd(-2.6, 0.4), pierce: false, dmg: 3, bd: 1.2, life: 120 }); } return 94; },
};
function tickBreath(p) { if (brMsg && --brMsg.t <= 0) brMsg = null; const B = p.br; if (!B) return; B.t++; B.vx = 0; B.vy = undefined; const n = BRT[B.id + B.f](p, B.t, B.d, B); if (B.t >= n || state !== "play") { p.br = null; p.face = B.d; if (B.f === 7) { p.awake = AWAKE_T; say("각성! 힘이 두 배!", "#ffd34d"); } } }
function brMove(p) { if (p.br) { if (!p.cart && !p.float) p.vx = p.br.vx; if (p.br.vy !== undefined) p.vy = p.br.vy; } }
const brPop = (b, im, x, y) => { sfx.boom(); shake = Math.max(shake, b.ph / 12); bz({ v: "fx", im, H: b.ph, w: b.ph * 0.8, h: b.ph * 0.8, x: x - b.ph * 0.4, y: y - b.ph * 0.4, d: 1, g0: 0.3, gt: 6, life: 16, bd: b.pbd }); };
/* 날아가는 길 */
function moveBreath(b) {
  const p = player, px = p.x + p.w / 2, py = p.y + p.h - 12, cx = b.x + b.w / 2, cy = b.y + b.h / 2, again = n => { if (b.t % n === 0) b.hits = new Set(); };
  (b.tr = b.tr || []).push([cx, cy]); if (b.tr.length > 16) b.tr.shift();
  switch (b.v) {
    case "fx": { // 그림 공격
      if (b.wait > 0) { b.wait--; b.life++; b.t = 0; b.hits = NOHIT; if (!b.wait) { b.hits = new Set(); if (b.snd && sfx[b.snd]) sfx[b.snd](); } return; }
      if (b.t < 2) { b.sx = b.x + b.w / 2 - px; b.sy = b.y + b.h / 2 - py; } if (b.stick) { b.x = px + b.sx - b.w / 2; b.y = py + b.sy - b.h / 2; } if (b.again) again(b.again);
      if (b.home && b.t > b.home) { steerWisp(b); if (b.pop) b.vy += 0.07; } if (b.grav) b.vy += b.grav; if (b.stick) return; b.x += b.vx; b.y += b.vy;
      const g = (b.pop && b.vy > 0) || b.bounce ? gndY(cx, cy - b.h / 2) : 0, land = g && b.vy > 0 && b.y + b.h >= g;
      if (b.bounce && land) { b.y = g - b.h; b.vy = -b.bounce; brPop(b, b.pop2, cx, g - 6); } else if (b.pop && (land || (b.hits.size > 0 && !b.hold))) { b.dead = true; brPop(b, b.pop, cx, land ? g - 8 : cy); }
      return;
    }
    case "num": case "heart": if (b.t > 8) steerWisp(b); break;
    case "banana": b.vx -= b.d * 0.085; b.x += b.vx; b.y = b.y0 - 11 - Math.sin(b.t * 0.13) * 30; again(14); return;
    case "goal": b.vy += 0.2; if (boss && !boss.dead) b.vx = lerp(b.vx, clamp((boss.x + boss.w / 2 - cx) * 0.09, -4.5, 4.5), 0.09); if (b.y + b.h > FL && b.vy > 0) { b.y = FL - b.h; b.vy = -3.7; boom(cx, FL - 6, 2.4); sfx.boom(); shake = 14; hitStop(3); bz({ v: "none", x: cx - 60, y: FL - 80, w: 120, h: 90, life: 14, dmg: 4, bd: 1.7 }); if (!b.said) { b.said = 1; say("골~!!", "#ffd34d"); } } again(26); break;
    case "whirl": b.x = px - b.w / 2; b.y = py - b.h / 2 - 4; again(7); return;
    case "dashcut": b.x = Math.min(b.x0, px) - 6; b.w = Math.abs(px - b.x0) + 14; b.x1 = px; return;
    case "paint": again(9); if (b.t < 60) { b.w += 0.45; b.h += 0.4; b.x -= 0.22; b.y -= 0.34; } break;
    case "spin": b.x = px - b.w / 2; b.y = py - b.h / 2 - 2; again(9); return;
    case "mega": if (b.t < 22) { b.y = lerp(-76, 20, ease(b.t / 22)); } else if (!b.hit) { b.vy += 1.1; b.y += b.vy; if (b.y + b.h >= FL) { b.y = FL - b.h; b.hit = 1; sfx.mega(); shake = 24; flash = 0.5; hitStop(8); boom(cx, FL - 8, 3); brAll(9); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) bz({ v: "rockp", x: cx + s * (24 + i * 24) - 11, y: FL - 54, w: 22, h: 54, wait: i * 4, s, dmg: 4, bd: 2, life: 46 + i * 4 }); } } return;
    case "rockp": if (b.wait > 0) { b.wait--; b.hits.clear(); b.hits.add(boss); if (!b.wait) { b.hits = new Set(); sfx.stomp(); burst(cx, FL - 4, "#c09070", 6, 2.4, { chunk: true }); } } return;
    case "hrain": if (b.wait > 0) { b.wait--; b.y = -14; return; } if (cy > FL - 4) { b.dead = true; puff(cx, FL - 4, "#ffb0cc"); return; } break;
  }
  b.x += b.vx; b.y += b.vy;
}
function word(s, x, y, size, c, ink, rot, sc) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sc || 1, sc || 1); ctx.font = `${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = size * 0.26; ctx.strokeStyle = ink; ctx.strokeText(s, 0, 0); ctx.fillStyle = c; ctx.fillText(s, 0, 0); ctx.restore(); }
function chain(x0, y0, x1, y1, sag) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 4)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * (sag || 0); at(x, y, Math.atan2(y1 - y0, x1 - x0), () => { disc(0, 0, 2.6, i % 2 ? 1 : 1.7); ctx.strokeStyle = "#1a1630"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = i % 2 ? "#a8acc4" : "#dfe2f0"; ctx.lineWidth = 0.9; ctx.stroke(); }); } }
function drawFx(b, x, y, t) {
  if (b.wait > 0) return; const n = b.t, o = Math.min(1, b.life / (b.go || 7)), i = Math.min(1, n / 4); let h = b.H * (b.g0 !== undefined ? lerp(b.g0, 1, ease(Math.min(1, n / (b.gt || 10)))) : 0.65 + 0.35 * i), r = b.r || 0; h *= 1 + Math.sin(t * 0.9) * 0.035;
  if (b.r1 !== undefined) r = lerp(b.r, b.r1, ease(Math.min(1, n / 8))); if (b.spin) r += n * b.spin; let d = b.d; if (b.aim) { d = b.vx < 0 ? -1 : 1; r = Math.atan2(b.vy, Math.abs(b.vx) || 0.01); }
  const Y = b.foot ? b.y + b.h - h / 2 + 2 : y, q = { r, d, a: o, hd: b.hd || b.aim, W: b.W ? b.W * Math.min(1, 0.25 + n / 6) : 0 }; if (b.flap) q.sq = 1 + Math.sin(t * 0.45) * 0.13; let X = x; if (b.W) X = x - d * (b.W - q.W) / 2;
  if (b.tl && b.tr) for (let k = 3; k > 0; k--) { const v = b.tr[b.tr.length - 1 - k * 2]; if (v) fx(b.im, v[0] - cam.x, v[1], h * (1 - k * 0.08), { ...q, a: o * (0.42 - k * 0.1) }); }
  if (b.H > 20 && !b.W) glow(X, Y, h * 0.6, b.C[1], 0.45 * o); if (b.W) { q.W *= 1 + Math.sin(t * 1.3) * 0.02; h *= 1 + Math.sin(t * 1.7) * 0.07; } fx(b.im, X, Y, h, q); if (b.ball) at(X, Y, t * 0.4 * d, () => soccerBall(b.ball));
}
function drawBreathShot(b, x, y, t) {
  const C = b.C, d = b.vx < 0 ? -1 : 1, X = q => q - cam.x;
  switch (b.v) {
    case "fx": drawFx(b, x, y, t); break;
    case "num": fxAim("laser", x + d * 6, y, 30, b.vx, b.vy); word(b.s, x, y, 11, "#ffffff", C[2]); break;
    case "heart": glow(x, y, 14, C[1], 0.7); fxAim("heart", x, y, 23, b.vx, b.vy); break;
    case "hrain": if (b.wait > 0) break; glow(x, y, 16, C[1], 0.8); fx("heart", x, y + 2, 28, { r: Math.PI / 2, hd: 1 }); break;
    case "banana": fxAim("ftail", x + d * 6, y, 46, b.vx, Math.cos(b.t * 0.13) * -4); glow(x, y, 26, C[1], 0.7); at(x, y, t * 0.4 * b.d, () => soccerBall(11)); break;
    case "goal": glow(x, y, 70, "#ff9a2a", 0.95); fxAim("ftail", x + b.d * 10, y, 104, b.vx, b.vy); fx("boomg", x, y, 88 + Math.sin(t * 0.7) * 6, { r: t * 0.12, a: 0.9 }); at(x, y, t * 0.3 * b.d, () => soccerBall(24)); break;
    case "whirl": { const k = Math.min(1, b.t / 6) * Math.min(1, b.life / 6); glow(x, y, 44, C[1], 0.6 * k); fx("karc", x, y + 5, 84, { r: -t * 0.75, sq: 0.45, a: k }); fx("karc", x, y - 4, 68, { r: -t * 0.75 + 2.2, sq: 0.5, a: k }); fx("karc", x, y - 12, 50, { r: -t * 0.75 + 4.2, sq: 0.55, a: k }); ctx.save(); ctx.globalAlpha *= k; for (let i = 0; i < 4; i++) { const q = i * 1.6 - t * 0.16; note(x + Math.cos(q) * 38, y - 16 + Math.sin(q) * 10 + Math.sin(t * 0.3 + i) * 4, ["#ffffff", "#ffd34d", "#ff8ad8", "#8ff4ff"][i]); } ctx.restore(); break; }
    case "kickhit": { const k = b.t / 9; fx("khit", x + b.ox + d * 12, y + b.oy, 30 + k * 26, { d, a: 1 - k * 0.7, r: b.ox * 0.05 }); break; }
    case "foot": glow(x, y, 60, C[1], 0.95); fx("kdragon", x - d * 34, y, 84, { d, a: 0.95 }); fx("kwhirl", x + d * 26, y, 88, { d, hd: 1 }); ico("h_kai_wpn", x, y, 36, d, d * -0.9); break;
    case "dashcut": { const k = Math.min(1, b.life / 14), a = X(b.x0), z = X(b.x1 || b.x0), s = z < a ? -1 : 1; fx("comet", (a + z) / 2 + s * 8, y, 40 * k + 6, { W: Math.abs(z - a) + 46, d: s, a: k }); for (let i = 0; i < 6; i++) { star(lerp(a, z, i / 5), y - 12 + ((i * 37) % 24), 4 * k + 1, 1.7, 5, t * 0.1 + i); ctx.fillStyle = i % 2 ? "#fff3a0" : "#ffffff"; ctx.fill(); } break; }
    case "cutline": cutLine(x, y, b.a, 150, 1 - b.life / 13, C); break;
    case "paint": { const r = b.w * 1.7, o = Math.min(1, b.life / 10); glow(x, y, r * 0.8, C[1], 0.5); fx("pixels", x, y, r * 1.15, { r: -t * 0.08 * b.d, a: o * 0.9 }); fx("sun", x, y, r, { r: t * 0.26 * b.d, a: o }); break; }
    case "spin": { const a = t * 0.42 * b.d, bx = x + Math.cos(a) * 46, by = y + Math.sin(a) * 20, k = Math.min(1, b.life / 8); glow(x, y, 56, C[1], 0.4); fx("iron", x, y, 108, { r: a - 0.5, sq: 0.44, a: k }); fx("iron", x, y - 6, 82, { r: a + 2.6, sq: 0.44, a: k * 0.8 }); chain(x, y - 3, bx, by); ico("i_ball", bx, by, 24, 1, a * 2); break; }
    case "mega": { if (b.hit && b.life < 10) ctx.globalAlpha = b.life / 10; glow(x, y, 80, C[1], 0.8); if (!b.hit) { fx("fire", x, y + 6, 104, { r: Math.PI / 2, hd: 1 }); disc(x, FL - 2, 30 * Math.min(1, b.t / 20), 4); ctx.fillStyle = "rgba(10,4,24,0.55)"; ctx.fill(); } else fx("crater", x, FL - 34, 100); ico("i_ball", x, y, 74, 1, 0.3); ctx.globalAlpha = 1; break; }
    case "rockp": { if (b.wait > 0) break; const k = Math.min(1, b.life / 10) * Math.min(1, b.t / 10), H = 78 * k; fx("spike", x, FL + 2 - H / 2, H, { d: b.s, W: 46 }); break; }
  }
}
const note = (x, y, c) => { ctx.strokeStyle = "#2a1450"; ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x + 2.4, y); ctx.lineTo(x + 2.4, y - 9); ctx.lineTo(x + 6.4, y - 6.6); ctx.stroke(); disc(x, y, 2.8, 2.2); ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.4; } };
function cutLine(x, y, a, len, k, C) { // 번쩍 지나가는 베기 한 줄
  const e = ease(Math.min(1, k * 2.2)), w = 15 * (1 - k); if (w <= 0) return; at(x, y, a, () => { const l = len / 2; glow(lerp(-l, l, e), 0, 26, C[1], 1 - k); poly([[-l, 0], [0, -w * 0.5], [lerp(-l, l, e), 0], [0, w * 0.5]]); ctx.fillStyle = C[1]; ctx.fill(); poly([[-l * 0.9, 0], [0, -w * 0.2], [lerp(-l, l, e), 0], [0, w * 0.2]]); ctx.fillStyle = "#ffffff"; ctx.fill(); });
}
/* ---- 제7형: 화면 전체 그림. 뒤(배경 위)와 앞(모두의 위) ---- */
function breathBack() {
  const p = player, B = p && p.br; if (!B || B.f < 7) return; const n = 96, k = Math.min(1, B.t / 10, Math.max(0, (n - B.t) / 12)), off = (VW - SW) / 2, x = p.x + 6 - cam.x - off, y = p.y + 6, t = frame, C = BREATH[B.id].C, e = ease(Math.min(1, B.t / 24));
  ctx.fillStyle = rgba(dark(C[2], 0.7), 0.78 * k); full(); ctx.save(); ctx.translate(off, 0); ctx.globalAlpha = k;
  if (B.id === "jin") { fx("galaxy", 128, 104, 300 * e, { r: t * 0.012, sq: 0.62 }); for (let i = 0; i < 36; i++) { const R = mulberry(i * 91 + 5); ctx.globalAlpha = k * (0.5 + 0.5 * Math.sin(t * 0.15 + i)); star((R() - 0.5) * Math.max(SW, VW) + 128, R() * 180, i % 7 ? 1.6 : 4, i % 7 ? 0.7 : 1.4, i % 7 ? 4 : 5, i); ctx.fillStyle = i % 3 ? "#ffffff" : "#ffe48a"; ctx.fill(); } }
  if (B.id === "yuri") { fx("pmoon", 212, 44, 78 * e, { r: Math.sin(t * 0.03) * 0.1 }); [[50, 56, 92], [128, 34, 62], [104, 116, 70], [182, 122, 84], [26, 146, 56], [150, 74, 44]].forEach(([sx, sy, r], i) => { const q = ease(clamp((B.t - i * 4) / 18, 0, 1)); if (q > 0) fx("sun", sx, sy, r * q, { r: t * (0.05 + i * 0.006) * (i % 2 ? -1 : 1) }); }); for (let i = 0; i < 3; i++) { const q = (B.t * 5 + i * 120) % 360; fxAim("pcomet", q - 40, 40 + i * 44 + q * 0.18, 26, 5, 0.9); } }
  if (B.id === "dan") { const r = 118 * e; glow(x, y, r, C[1], 0.5); fx("reticle", x, y, r * 2.3, { r: t * 0.02 }); fx("reticle", x, y, r * 1.2, { r: -t * 0.05 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.02; word("0123456789+=".charAt(i), x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, 17, "#ffffff", C[2], a + Math.PI / 2); } }
  if (B.id === "haru") { // 아이돌 무대: 조명과 응원봉
    for (let i = 0; i < 5; i++) { const X = 20 + i * 54, a = Math.sin(t * 0.05 + i * 1.7) * 0.4; poly([[X - 3, -4], [X + 3, -4], [X + 26 + a * 170, FL], [X - 26 + a * 170, FL]]); ctx.fillStyle = rgba(["#ff8ab0", "#8ff4ff", "#ffe48a"][i % 3], 0.24); ctx.fill(); }
    fx("confetti", 60, 50, 90 * e, { r: t * 0.01 }); fx("confetti", 200, 60, 110 * e, { r: -t * 0.01 }); glow(x, y, 100 * e, "#ffb0cc", 0.8); fx("wings", x, y - 6, 128 * e, { sq: 1 + Math.sin(t * 0.14) * 0.12 }); disc(x, y - 27, 11, 3); ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 16; i++) { const X = 8 + i * 16, a = Math.sin(t * 0.13 + (i % 2) * 0.6) * 0.45, c = ["#ff8ab0", "#8ff4ff", "#ffe48a"][i % 3]; at(X, SH - 2 + (i % 2) * 5, a, () => { ctx.fillStyle = "#ffffff"; ctx.fillRect(-1, -20, 2, 14); glow(0, -25, 15, c, 0.9); heartAt(0, -25, 4.6, c); }); } }
  if (["tan", "kai", "kang"].includes(B.id)) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + (i * 7 % 5) * 0.06, r0 = 60 + (i * 37 + t * 5) % 40; poly([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a - 0.035) * 300, y + Math.sin(a - 0.035) * 300], [x + Math.cos(a + 0.035) * 300, y + Math.sin(a + 0.035) * 300]]); ctx.fillStyle = rgba(i % 3 ? C[1] : C[0], 0.35); ctx.fill(); } if (B.id === "tan") fx("net", 128, 96, 190 * e, { W: 250, a: 0.3 }); if (B.id === "kai") fx("kdragon", 128, 92, 170 * e, { d: B.d, a: 0.55 }); if (B.id === "kang") fx("redring", x, y, 170 * e, { r: t * 0.03, a: 0.7 }); }
  ctx.restore();
}
function breathFront() {
  const p = player, B = p && p.br; if (!B || B.f < 7) return; const x = p.x + 6 - cam.x;
  if (B.id === "jin" && B.t > 30) { const C = BREATH.jin.C; for (let i = 0; i < 9; i++) { const k = (B.t - 34 - i * 5) / 14; if (k > 0 && k < 1) cutLine(VW / 2 + ((i * 53) % 90) - 45, 100 + ((i * 41) % 70) - 35, [-0.5, 0.6, -0.15, 1.1, -0.9, 0.25, -1.3, 0.05, -0.6][i], 330, k, C); } }
  if (B.id === "kai" && B.k) word(`${B.k * 8 > 99 ? 100 : B.k * 8}연타!`, clamp(x + B.d * 66, 40, VW - 40), 58, 17 + (B.t % 5 < 2 ? 3 : 0), "#fff3bd", "#a8300c", -0.08);
}
/* 휙 지나가는 기술 이름 */
function drawBreathMsg() {
  const m = brMsg; if (!m || cut) return; const a = m.max - m.t, k = ease(clamp(a / 8, 0, 1)), o = clamp(m.t / 12, 0, 1), C = BREATH[m.id].C, y = 58, w = 172 * k;
  ctx.save(); ctx.globalAlpha = o; poly([[-4, y - 19], [w + 9, y - 19], [w - 3, y + 17], [-4, y + 17]]); ctx.fillStyle = C[1]; ctx.fill(); poly([[-4, y - 17], [w + 3, y - 17], [w - 8, y + 15], [-4, y + 15]]); ctx.fillStyle = dark(C[2], 0.55); ctx.fill(); poly([[-4, y + 11], [w - 7, y + 11], [w - 8, y + 15], [-4, y + 15]]); ctx.fillStyle = C[1]; ctx.fill(); ctx.restore();
  if (a > 4) { T(brName(m.id, m.f), 9, y - 14.4, { size: 10, color: C[0], alpha: o }); T(BREATH[m.id].f[m.f - 1] + "!", 9, y - 3, { size: 15.5, color: "#ffffff", ink: dark(C[2], 0.4), alpha: o, max: 150 }); }
}
/* 일곱 형 목록 (멈춤 화면과 도감에서 함께 써요) */
function drawForms(id, x, y, w) {
  const B = BREATH[id]; T(B.name, x + w / 2, y, { size: 13, align: "center", color: B.C[1], ink: "#120c34" });
  B.f.forEach((n, i) => { const Y = y + 19 + i * 19.5, on = i === 6; panel(x, Y, w, 17.5, on, B.C[1]); T(`${i + 1}형`, x + 7, Y + 4, { size: 10, color: on ? "#ffd34d" : B.C[1] }); T(n, x + 32, Y + 3.6, { size: 11, color: "#ffffff", max: w - 108 }); T(BRHOW[i], x + w - 7, Y + 4.4, { size: 9, align: "right", color: on ? "#ffd34d" : "#c8bce8" }); });
}
