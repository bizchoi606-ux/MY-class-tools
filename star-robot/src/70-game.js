/* ============ 저장 ============ */
let save = { cleared: [] };
try { const s = JSON.parse(localStorage.getItem("starbot-save") || "null"); if (s && Array.isArray(s.cleared)) save = s; } catch (e) {}
function fixSave() { if (save.hero === "rumi") save.hero = "yuri"; if (save.look !== 2) { save.look = 2; save.dot = true; } save.up = save.up || {}; save.seeds = Array.isArray(save.seeds) ? save.seeds : []; save.hearts = Array.isArray(save.hearts) ? save.hearts : []; save.bits = +save.bits || 0; if (!(save.diff >= 0 && save.diff <= 2)) save.diff = 1; save.parts = Array.isArray(save.parts) ? save.parts.filter(id => PART_AT[id]) : []; if (!["meteor", "aurora", "nova"].includes(save.wear)) save.wear = "base"; calcAR(); HERO = CREW_BY[save.hero] || CREW[0]; for (const k of ["zone", "rank", "ach", "stat"]) if (!save[k] || typeof save[k] !== "object") save[k] = {}; if (save.vm >= 0 && save.vm <= 5) vol.m = save.vm; if (save.vs >= 0 && save.vs <= 5) vol.s = save.vs; }
fixSave(); muted = !!save.mute;
function writeSave() { try { localStorage.setItem("starbot-save", JSON.stringify(save)); } catch (e) {} }
const unlocked = () => WORDER.filter(w => w === "buster" || save.cleared.includes(w));
const has = id => (save.up[id] || 0) > 0;
const diff = () => DIFFS[save.diff];
const maxHp = () => HP0 + heartN() * HUP + (HERO.hp || 0);

/* ============ 게임 상태 ============ */
let state = "title", st = 0, frame = 0, menuIdx = 0, selIdx = 0, shake = 0, stop = 0, slow = 0;
let stage = null, map = null, curDef = null;
let player, enemies, pBullets, eBullets, pickups, hazards, movers, beams, flags, boss, cam, checkpoint, springs, crumbles, icicles, signs, ghosts;
let parts = [];
let lives = 3, windT = 0, gust = 0, gustDir = 0, weaponMsg = 0, god = false, lastGot = null, cut = null;
let rush = -1, runBits = 0, taken = new Set(), toast = null, clock = 0;
const say = (s, c) => { toast = { s, c, t: 110 }; };

function buildStage(def) {
  const names = rush >= 0 ? ["start", "room"] : def.segs, W = names.reduce((a, n) => a + SEG[n].w, 0);
  map = Array.from({ length: ROWS }, () => Array(W).fill("."));
  const spawns = [], evs = []; let ox = 0, roomX = W + 60;
  for (const n of names) {
    const s = SEG[n]; if (n === "room") roomX = ox; const ev = s.ev ? { kind: s.ev, tx: ox, w: s.w, obs: [] } : null; if (ev) evs.push(ev);
    for (const r in s.r) for (let i = 0; i < s.w; i++) {
      const ch = s.r[r][i] || ".", tx = ox + i, ty = +r;
      if ("#=^~Bxy<>".includes(ch)) map[ty][tx] = ch;
      else if (ch === "R") ev.obs.push({ x: tx * TILE });
      else if (ch === "l") { map[ty][tx] = "~"; spawns.push({ c: ch, tx, ty }); }
      else if (ch !== ".") spawns.push({ c: ch, tx, ty, ox, seg: n, segw: s.w });
    }
    ox += s.w;
  }
  return { W, roomX, spawns, evs };
}

function loadStage(def, fromCP) {
  curDef = def;
  const th = THEMES[def.theme], built = buildStage(def);
  stage = { def, th, W: built.W, roomX: built.roomX }; keepOnly(def.theme);
  enemies = []; pBullets = []; eBullets = []; pickups = []; parts = []; hazards = []; movers = []; beams = []; flags = []; springs = []; crumbles = []; icicles = []; signs = []; ghosts = [];
  const cpx = fromCP && checkpoint ? checkpoint.x : 0; setZones(built.evs, cpx); talk = null;
  let seedDone = false;
  for (const s of built.spawns) {
    const x = s.tx * TILE, y = s.ty * TILE, en = (type, w, h, hp, o) => enemies.push(Object.assign({ type, x: x + 8 - w / 2, y: y + 16 - h, w, h, vx: 0, vy: 0, dir: -1, hp, cd: 60 + (s.tx * 31) % 60, seed: s.tx * 17, t: 0 }, o));
    switch (s.c) {
      case "e": en("walker", 16, 11, 2); break;
      case "f": en("flyer", 14, 13, 1, { y, baseY: y, awake: false }); break;
      case "t": en("turret", 14, 15, 3); break;
      case "p": en("hopper", 15, 14, 2, { cd: 50 }); break;
      case "u": en("guard", 13, 22, 4, { open: false }); break;
      case "b": en("bomber", 22, 14, 3, { y, baseY: y }); break;
      case "d": en("diver", 11, 13, 1, { y, mode: 0, y0: y }); break;
      case "m": en("mine", 13, 13, 3, { baseY: y, y }); break;
      case "G": if (!(cpx > x)) en("golem", 24, 34, 20, { cd: 80, big: true }); break;
      case "l": en("lava", 10, 12, 99, { y: y + 10, y0: y + 10, cd: 40 + (s.tx * 13) % 60, invul: true }); break;
      case "h": pickups.push({ x: x + 3, y: y + 4, w: 10, h: 10, vx: 0, vy: 0, kind: "hp", amt: 12, life: -1 }); break;
      case "g": pickups.push({ x: x + 3, y: y + 4, w: 10, h: 10, vx: 0, vy: 0, kind: "en", amt: 12, life: -1 }); break;
      case "*": if (!taken.has(s.tx + "," + s.ty)) pickups.push({ x: x + 4, y: y + 5, w: 8, h: 8, vx: 0, vy: 0, kind: "bit", amt: 1, life: -1, fix: true, id: s.tx + "," + s.ty }); break;
      case "S": if (!def.final && !seedDone && !save.seeds.includes(def.id)) { seedDone = true; pickups.push({ x: x + 2, y: y - 4, w: 12, h: 14, vx: 0, vy: 0, kind: "seed", life: -1, fix: true }); } break;
      case "V": if (rush < 0 && !save.hearts.includes(def.id)) pickups.push({ x: x + 1, y: y - 1, w: 14, h: 15, vx: 0, vy: 0, kind: "heart", life: -1, fix: true }); break;
      case "A": if (rush < 0 && !save.parts.includes(def.id)) pickups.push({ x: x - 2, y: y - 14, w: 20, h: 30, vx: 0, vy: 0, kind: "part", id: def.id, life: -1, fix: true }); else pickups.push({ x: x + 3, y: y + 4, w: 10, h: 10, vx: 0, vy: 0, kind: "hp", amt: 12, life: -1 }); break;
      case "c": flags.push({ x: x + 6, y: y - 16, on: false }); break;
      case "z": beams.push({ x: x + 4, w: 8, phase: (s.tx * 37) % 160 }); break;
      case "j": springs.push({ x, y: y + 6, w: 16, h: 10, t: 0 }); break;
      case "o": map[s.ty][s.tx] = "o"; crumbles.push({ tx: s.tx, ty: s.ty, t: 0 }); break;
      case "i": icicles.push({ x: x + 3, y, y0: y, w: 10, h: 18, vy: 0, t: 0 }); break;
      case "Q": pickups.push({ x: x - 4, y: y - 14, w: 24, h: 26, vx: 0, vy: 0, kind: "goal", life: -1, fix: true }); break;
      case "s": if (SIGNS[s.seg] || s.seg === "start") signs.push({ x, y, seg: s.seg }); break;
      case "M": movers.push({ x, y, w: 48, h: 8, x0: (s.ox + 2) * TILE + 4, x1: (s.ox + s.segw - 5) * TILE - 4, dir: 1, dx: 0 }); break;
    }
  }
  if (fromCP && checkpoint) for (const f of flags) if (f.x <= checkpoint.x + 8) f.on = true;
  const sp = fromCP && checkpoint ? checkpoint : { x: 2 * TILE, y: 12 * TILE - 21 };
  player = newPlayer(sp.x, sp.y);
  cam = { x: clamp(player.x - 100, 0, stage.W * TILE - VW), lock: false, look: 0 };
  boss = null; windT = 0; gust = 0; stop = 0; slow = 0; cut = null; RIM = lite(def.col || "#ffb060", 0.55);
  CH_BIG = has("charger") ? 40 : CH_BIG0;
  Music.play(def.music || def.theme);
}

function startStage(def) {
  checkpoint = null; lives = diff().lives; runBits = 0; taken = new Set(); clock = 0; run = { hits: 0, falls: 0, deaths: 0, bossHits: 0, wk: {} }; talkSeen = new Set();
  mana = MANA; lifeT = 0;
  loadStage(def, false);
  state = "ready"; st = 0;
}

function newPlayer(x, y) {
  return { x, y, w: 12, h: 21, vx: 0, vy: 0, face: 1, onGround: false, hp: maxHp(), inv: 0, stun: 0, charge: 0,
    shootAnim: 0, weapon: "buster", skill: pickSkill(), castT: 0, castCd: 0, carry: 0, mover: null, lock: 0, runT: 0, landT: 0, muzzle: 0, win: false,
    coyote: 0, buf: 0, dbuf: 0, jumpT: 0, slideT: 0, dashG: false, dash: 0, dashCd: 0, dashJump: false, airDash: airDashes(), duck: false, met: 0, skCd: 0, shCd: 0, glide: 0, airJump: airJumps(), wall: 0, wallLock: 0, wallT: 0, wallS: 0, climb: 0, squash: 0, phase: 0, awake: 0, star: 0, idleT: 0, skid: 0, safe: { x, y } };
}

/* ============ 충돌 ============ */
const blinkOn = c => { const p = frame % 240, e = save.diff === 0 ? 40 : save.diff === 1 ? 20 : 0; return c === "x" ? p < 135 + e : (p >= 120 || p < 15 + e); };
function solidAt(tx, ty) { // 벽처럼 막는 칸
  if (tx < 0 || tx >= stage.W) return true;
  if (ty < 0 || ty >= ROWS) return false;
  const c = map[ty][tx];
  return c === "#" || c === "^" || c === "D" || c === "B" || c === "<" || c === ">" || c === "o" || ((c === "x" || c === "y") && blinkOn(c));
}
const tileAt = (tx, ty) => (ty < 0 || ty >= ROWS || tx < 0 || tx >= stage.W) ? "." : map[ty][tx];
function colHit(tx, y, h) { for (let ty = Math.floor(y / TILE); ty <= Math.floor((y + h - 0.01) / TILE); ty++) if (solidAt(tx, ty)) return true; return false; }
function rowHit(ty, x, w, one) {
  let res = null;
  for (let tx = Math.floor(x / TILE); tx <= Math.floor((x + w - 0.01) / TILE); tx++) {
    const c = tileAt(tx, ty);
    if (solidAt(tx, ty) || (one && c === "=")) { if (c !== "^") return c; res = c; }
  }
  return res;
}
function wallAt(p, d, r) { // d쪽으로 r만큼 안에 잡을 만한 벽이 있나
  const tx = Math.floor((d > 0 ? p.x + p.w + r - 0.01 : p.x - r) / TILE); if (tx < 0 || tx >= stage.W) return false;
  return solidAt(tx, Math.floor((p.y + 10) / TILE)) && (solidAt(tx, Math.floor((p.y + 2) / TILE)) || solidAt(tx, Math.floor((p.y + 18) / TILE)));
}
function moveBody(b) {
  b.hitWall = false;
  b.x += b.vx;
  if (b.vx > 0) { const tx = Math.floor((b.x + b.w - 0.01) / TILE); if (colHit(tx, b.y, b.h)) { b.x = tx * TILE - b.w; b.hitWall = true; } }
  else if (b.vx < 0) { const tx = Math.floor(b.x / TILE); if (colHit(tx, b.y, b.h)) { b.x = (tx + 1) * TILE; b.hitWall = true; } }
  const bot = b.y + b.h;
  b.y += b.vy; b.onGround = false; b.groundTile = null;
  if (b.vy > 0) {
    const ty = Math.floor((b.y + b.h - 0.01) / TILE), r = rowHit(ty, b.x, b.w, bot <= ty * TILE + 0.6 && !b.drop);
    if (r) { b.y = ty * TILE - b.h; b.vy = 0; b.onGround = true; b.groundTile = r; }
  } else if (b.vy < 0) {
    const ty = Math.floor(b.y / TILE);
    if (rowHit(ty, b.x, b.w)) {
      // 모서리에 살짝 걸리면 옆으로 비켜 줘요
      if (b === player) for (const d of [3, -3, 5, -5]) if (!rowHit(ty, b.x + d, b.w) && !colHit(Math.floor((d > 0 ? b.x + d + b.w - 0.01 : b.x + d) / TILE), b.y + 16, b.h - 16)) { b.x += d; return; }
      b.y = (ty + 1) * TILE; b.vy = 0;
    }
  }
}
const grav = () => stage.th.water ? 0.14 : 0.27;
const windOn = () => stage.th.wind && !cam.lock && !zoneOn() && (windT % 420) < 150;
const roomL = () => (stage.roomX + 1) * TILE, roomR = () => (stage.roomX + 16) * TILE;

/* ============ 효과 ============ */
function burst(x, y, color, n, spd, o) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = Math.random() * spd + 0.4;
    parts.push(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 18 + Math.random() * 18, max: 36, color, size: rnd(1, 2.6) }, o));
  }
}
function rings(x, y, color) { for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI, v = i < 8 ? 1.1 : 2.1; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 160, max: 160, color, orb: true }); } }
function shockRing(x, y, color, r) { parts.push({ x, y, vx: 0, vy: 0, life: 18, max: 18, color, ring: r || 26 }); }
function dust(x, y, d) { parts.push({ x, y: y - 2, vx: d * 0.5, vy: -0.25, life: 18, max: 18, color: stage && stage.th.dark ? "#8a7ac0" : "#ffffff", dust: true }); }
function puff(x, y, c) { parts.push({ x, y, vx: 0, vy: 0, life: 9, max: 9, color: c || "#ffffff", spark: true }); }
function boom(x, y, s) { shockRing(x, y, "#fff3bd", 18 * s); burst(x, y, "#ffb52e", 8 * s, 2 * s); burst(x, y, "#ff5a2a", 7 * s, 1.6 * s); burst(x, y, "#ffffff", 4, 2.4 * s); for (let i = 0; i < 4 * s; i++) parts.push({ x: x + rnd(-5, 5) * s, y: y + rnd(-5, 5) * s, vx: rnd(-0.3, 0.3), vy: -0.4, life: 26, max: 26, color: "#6a5a7a", dust: true, big: 1.6 }); }
const hitStop = n => { if (!REDUCED) stop = Math.max(stop, n); };

/* ============ 플레이어 ============ */
function hurtPlayer(dmg, fromX, force) {
  const p = player;
  if ((p.inv > 0 && !force) || state !== "play" || god) return false;
  if (pw("aurora", "body") && p.shCd <= 0) { p.shCd = 480; p.inv = 60; sfx.ding(); sfx.bubble(); shockRing(p.x + 6, p.y + 10, "#ff9af0", 34); burst(p.x + 6, p.y + 10, "#ffd0f8", 14, 2.4); say("보호막!", "#ffb0f4"); return false; }
  if (p.dash > 0 && !p.met && AR.leg) return false; // 다리 파츠: 대시하는 동안은 안 다쳐요
  dmg = Math.max(1, Math.round(dmg * (pw("meteor", "body") ? 0.5 : 1) * diff().dmg * (boss && !boss.dead ? diff().hit : 1) * (has("armor") ? 0.7 : 1) * (HERO.guard || 1) * (p.awake > 0 ? 0.5 : 1)));
  p.hp -= dmg; p.inv = 90; p.stun = 18; p.charge = 0; p.dash = 0; setH(p, 21);
  p.vx = (p.x + p.w / 2 < fromX ? -1 : 1) * 1.1; p.vy = Math.min(p.vy, -1.8);
  run.hits++; if (boss) run.bossHits++;
  sfx.hurt(); shake = 7; hitStop(5);
  burst(p.x + 6, p.y + 10, "#ffffff", 8, 2); shockRing(p.x + 6, p.y + 10, "#ff5a5a", 20);
  if (p.hp <= 0) killPlayer();
  return true;
}
function killPlayer() {
  if (state !== "play") return;
  player.hp = 0; state = "dying"; st = 0; shake = 10; run.deaths++;
  rings(player.x + 6, player.y + 11, WEAPONS[player.weapon].O); shockRing(player.x + 6, player.y + 11, "#ffffff", 40);
  Music.stop(); sfx.dead();
}
/* 별빛: 공격이 맞을 때마다 모여서 호흡 기술에 써요. 오의를 쓰고 나면 잠깐 황금빛으로 각성해요 */
const AWAKE_T = 360;
function addStar(n) { const p = player; if (p.awake > 0 || p.star >= 100 || state !== "play") return; const s0 = p.star; p.star = Math.min(100, p.star + n * (pw("meteor", "head") ? 2 : 1)); if (s0 < BR1 && p.star >= BR1) { sfx.ding(); if (!p.brTip) { p.brTip = 1; say("호흡 준비! 방향키랑 같이 누르면 형이 바뀌어요", "#8ff4ff"); } } if (p.star >= 100) { sfx.full(); say(`별빛 가득! ${KN("F", "호흡")}: 궁극기 제7형!`, "#ffd34d"); shockRing(p.x + 6, p.y + 10, "#ffd34d", 40); } }
/* 구덩이: 목숨이 하나 줄고 마지막 안전한 땅으로 돌아가요 */
function fallPit() {
  const p = player; run.falls++; p.met = 0; p.fx = p.x;
  if (loseLife()) {
    p.x = p.safe.x; p.y = p.safe.y - 6; p.vx = p.vy = 0; p.inv = 110; p.stun = 0; p.dash = 0; p.charge = 0; p.carry = 0; setH(p, 21); p.scarf = null;
    shockRing(p.x + 6, p.y + 10, "#ffd34d", 26); burst(p.x + 6, p.y + 10, "#ffd34d", 12, 2); zoneRespawn(p);
  }
}
const setH = (p, h) => { if (p.h !== h) { p.y += p.h - h; p.h = h; } };
const canStand = p => !colHit(Math.floor(p.x / TILE), p.y + p.h - 21, 20.9) && !colHit(Math.floor((p.x + p.w - 0.01) / TILE), p.y + p.h - 21, 20.9);

function pb(o) { pBullets.push(Object.assign({ w: 8, h: 8, vx: 0, vy: 0, dmg: 2, hits: new Set(), t: 0 }, o)); }
const gunPos = () => { const p = player, f = p.wall && !p.onGround ? -p.face : p.face; return { f, x: p.x + p.w / 2 + f * 11, y: p.dash > 0 || p.duck ? p.y + p.h - 9.5 : p.y + p.h - 16.5 }; };

const RUN = 1.55, DASHV = 3.3, DASHT = 17, DJ = 8; // DJ: 점프와 대시를 이만큼(프레임) 어긋나게 눌러도 대시 점프로 쳐요
function updatePlayer() {
  const p = player, th = stage.th, g = p.float ? 0.09 : grav(), wet = th.water;
  const JV = wet ? -4.5 : -5.55, MF = p.float ? 1.7 : wet ? 3 : 6.4, CUT = wet ? -1.2 : -1.7;
  tickArmor(p); tickCrew(p); tickSkill(p); if (!p.br && p.lock <= 0 && p.stun <= 0 && !p.met && edge("breath")) useBreath(); tickBreath(p); const ctrl = p.lock <= 0 && p.stun <= 0 && !p.met && !p.br; if (p.lock > 0 || p.stun > 0) p.met = 0;
  if (p.lock > 0) p.lock--;
  if (p.stun > 0) p.stun--;
  if (p.dashCd > 0) p.dashCd--;
  if (p.coyote > 0) p.coyote--;
  if (p.wallLock > 0) p.wallLock--; if (p.wallT > 0) p.wallT--;
  p.buf = edge("jump") && ctrl ? 8 : p.buf > 0 ? p.buf - 1 : 0; // 점프를 조금 일찍 눌러도 기억해 줘요
  p.dbuf = edge("dash") && ctrl ? 10 : p.dbuf > 0 ? p.dbuf - 1 : 0; // 대시도 조금 일찍 누르면 기억해요
  if (p.jumpT > 0) p.jumpT--; if (p.dash > 0 && p.dashG && p.onGround) p.slideT = DJ; else if (p.slideT > 0) p.slideT--;
  let dir = ctrl ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0; if (p.cart) { dir = 1; p.stun = 0; } if (p.float && ctrl && keys.jump) p.vy = Math.max(p.vy - 0.3, -2.5);
  if (p.onGround) { p.coyote = 7; p.airDash = airDashes(); p.glide = 0; p.airJump = airJumps(); p.dashJump = false; p.wall = 0; p.wallT = 0; }

  if (ctrl) {
    // 대시
    const dropping = keys.down && edge("jump") && p.groundTile === "=";
    if (dropping) { p.drop = 8; p.buf = 0; p.y += 1; p.coyote = 0; }
    const slideKey = keys.down && edge("jump") && p.onGround && !dropping;
    if (p.dbuf > 0 && !p.onGround && p.jumpT > 0 && !p.float && !p.cart) { // 점프를 살짝 먼저 눌렀어도 대시 점프가 돼요
      if (dir) p.face = dir; p.dbuf = p.jumpT = 0; p.dashJump = true; p.dashCd = 26; p.vx = dir * DASHV * 0.86; sfx.dash(); dust(p.x + 6, p.y + p.h, -p.face * 2); shockRing(p.x + 6 - p.face * 6, p.y + 12, "#ffffff", 14);
    } else if (p.dbuf > 0 && p.buf > 0 && !p.onGround && p.coyote <= 0 && (p.wall || p.wallT > 0)) p.dbuf = 0; // 벽에서 같이 누르면 벽 차기가 먼저예요
    if ((p.dbuf > 0 || slideKey) && !p.cart && p.dash <= 0 && p.dashCd <= 0 && (p.onGround || p.airDash > 0)) {
      if (dir) p.face = dir; if (p.wall && !p.onGround) p.face = -p.face;
      p.dash = DASHT; p.dashCd = 26; p.dbuf = 0; p.dashG = p.onGround; p.wall = 0; if (slideKey || !p.onGround) p.buf = 0; if (!p.onGround) { p.airDash--; p.vy = 0; } ramStart(p);
      sfx.dash(); p.squash = 0.14; dust(p.x + 6, p.y + p.h, -p.face); dust(p.x + 6, p.y + p.h, -p.face * 2); shockRing(p.x + 6 - p.face * 6, p.y + 12, "#ffffff", 14);
    }
    if (dir && p.dash <= 0 && p.wallLock <= 0) p.face = dir;
    // 점프 (땅, 살짝 떨어진 직후, 벽, 이단 점프)
    if (p.buf > 0) {
      if ((p.coyote > 0 || (p.dash > 0 && p.dashG)) && (p.dash <= 0 || canStand(p))) {
        p.vy = JV; p.buf = 0; p.coyote = 0; p.dashJump = p.dash > 0 || (p.slideT > 0 && dir === p.face); p.jumpT = p.dashJump ? 0 : DJ + 1; p.slideT = 0; p.dash = 0; setH(p, 21); p.squash = -0.16; sfx.jump(); dust(p.x + 6, p.y + p.h, -1); dust(p.x + 6, p.y + p.h, 1);
      } else if (!p.onGround && !p.cart && !p.float && (p.wallT > 0 || (dir && wallAt(p, dir, 5)) || (p.airJump <= 0 && (wallAt(p, 1, 4) || wallAt(p, -1, 4))))) {
        // 벽 차기: 벽에서 막 떨어졌거나 가까이만 있어도 돼요. 벽 쪽을 누르고 있으면 같은 벽을 계속 올라가요
        const w = p.wallT > 0 ? p.wallS : dir && wallAt(p, dir, 5) ? dir : wallAt(p, 1, 4) ? 1 : -1, up = dir === w || keys.up;
        p.wall = w; p.vy = JV * 0.96; p.face = -w; p.vx = -w * (up ? 1.5 : 2.3); p.wallLock = up ? 5 : 9; p.wallT = 0; p.climb = 0; p.dash = 0; setH(p, 21); p.buf = 0; p.dashJump = !!keys.dash && !up; p.squash = -0.14; sfx.kick(); puff(p.x + (p.wall > 0 ? p.w : 0), p.y + 16); p.wall = 0; p.airJump = airJumps(); stat("kick");
      } else if (p.airJump > 0 && !p.onGround && p.coyote <= 0) {
        p.airJump--; p.vy = JV * 0.9; p.buf = 0; p.dash = 0; setH(p, 21); p.squash = -0.18; sfx.jump(); shockRing(p.x + 6, p.y + 20, "#ffd34d", 16); burst(p.x + 6, p.y + 20, "#ffd34d", 8, 1.4);
      }
    }
  }
  // 수그리기: 아래를 누르고 있으면 몸을 낮춰서 높은 공격을 피해요
  p.duck = ctrl && p.onGround && p.dash <= 0 && !p.cart && !p.float && (keys.down || (p.duck && !canStand(p)));
  if (p.duck) { dir = 0; setH(p, 13); } else if (p.h === 13 && p.dash <= 0 && canStand(p)) setH(p, 21);
  // 가로 움직임
  if (p.cart) p.vx = lerp(p.vx, 2.7, 0.08);
  else if (p.dash > 0) {
    p.dash--; p.vx = p.face * DASHV * (pw("meteor", "leg") ? 1.12 : 1); if (!p.onGround && p.coyote <= 0) p.vy = 0;
    setH(p, p.onGround || p.h === 13 ? 13 : 21);
    if (frame % 3 === 0) ghosts.push(ghostOf(p));
    if (dir && dir !== p.face && p.dash < DASHT - 5 && canStand(p)) p.dash = 0;
    if (p.dash <= 0 && !canStand(p)) { p.dash = 1; if (dir) p.face = dir; } // 좁은 굴 안에서는 계속 미끄러져요
    if (p.dash <= 0) setH(p, 21);
  } else if (p.stun <= 0 && p.wallLock <= 0) {
    const max = p.dashJump ? DASHV * 0.86 : p.awake > 0 ? RUN * 1.18 : RUN * (HERO.run || 1) * (pw("aurora", "leg") ? 1.14 : 1), target = dir * max;
    const acc = th.ice && p.onGround ? 0.05 : p.onGround ? 0.42 : 0.24;
    p.vx += (target - p.vx) * acc; if (Math.abs(p.vx) < 0.05 && !dir) p.vx = 0;
    if (p.dashJump && frame % 4 === 0) ghosts.push(ghostOf(p));
  }
  if (!keys.jump && p.vy < CUT && !p.springT) p.vy = CUT;
  if (p.springT > 0) p.springT--;

  if (ctrl) {
    if (edge("next")) cycleSkill(1);
    if (edge("prev")) cycleSkill(-1); if (edge("skill")) { if (AR.full && keys.up) { if (p.skCd <= 0) armorSkill(); else sfx.buzz(); } else castSkill(); }
    {
      if (edge("shoot") || (p.again > 0 && p.atkCd <= 0)) aimed(gunPos(), q => attack(q, 0));
      if (keys.shoot) {
        p.charge++; if (HERO.fast && p.charge % 3 === 0) p.charge++; if (p.awake > 0 && p.charge < CH_BIG - 1) p.charge++;
        if (p.charge > CH_MID && p.charge % 9 === 0) sfx.charge(); if (p.charge === CH_BIG) { sfx.full(); shockRing(p.x + 6, p.y + 10, "#fff3bd", 24); }
        if (p.charge > CH_MID && frame % 2) { const a = rnd(0, TAU), r = 20; parts.push({ x: p.x + 6 + Math.cos(a) * r, y: p.y + 10 + Math.sin(a) * r, vx: -Math.cos(a) * 1.6, vy: -Math.sin(a) * 1.6, life: 12, max: 12, color: p.charge >= CH_BIG ? "#fff3bd" : HERO.col, size: 1.6, keep: true }); }
      } else {
        const q = gunPos();
        if (p.charge >= CH_BIG) { aimed(q, q => attack(q, 2)); p.shootAnim = 18; p.muzzle = 8; sfx.big(); shake = 3; if (!p.aim) p.vx -= q.f * 1.2; shockRing(...muzzleAt(q), "#ffffff", 20); }
        else if (p.charge >= CH_MID) { aimed(q, q => attack(q, 1)); p.shootAnim = 16; p.muzzle = 6; sfx.mid(); }
        p.charge = 0;
      }
    }
  }
  if (p.shootAnim > 0) p.shootAnim--;
  if (p.inv > 0) p.inv--;
  if (p.muzzle > 0) p.muzzle--;
  if (p.landT > 0) p.landT--;
  if (p.awake > 0) { p.awake--; if (frame % 5 === 0 && Math.abs(p.vx) > 0.4) ghosts.push(ghostOf(p)); if (frame % 4 === 0) parts.push({ x: p.x + rnd(-4, 16), y: p.y + 20, vx: 0, vy: -rnd(0.8, 1.8), life: 22, max: 22, color: "#ffe27a", size: 1.5, keep: true }); if (p.awake === 0) say("각성이 풀렸어요", "#ffe9a8"); }
  if (p.skid > 0) p.skid--; else if (p.onGround && !dir && Math.abs(p.vx) > 1.1 && p.dash <= 0 && !p.cart) { p.skid = 9; dust(p.x + 6 + p.face * 5, p.y + p.h, p.face * 0.8); dust(p.x + 6 + p.face * 5, p.y + p.h, p.face * 1.4); }
  p.idleT = p.onGround && !dir && !p.shootAnim && !p.charge ? p.idleT + 1 : 0;
  p.squash *= 0.78;

  if (!(p.dash > 0 && !p.onGround && p.coyote <= 0)) p.vy = Math.min(p.vy + (Math.abs(p.vy) < 0.8 && keys.jump ? g * 0.6 : g), MF);
  if (p.wall && p.vy >= -0.95) {
    p.climb = keys.up && ctrl && p.y > 4 && p.stun <= 0 ? 1 : 0;
    if (p.climb) p.vy = -0.95; else { const s = keys.down ? 2.4 : 0.55; if (p.vy > s) p.vy = s; }
  }
  if ((pw("aurora", "leg") || HERO.glide) && ctrl && keys.jump && !p.onGround && !p.wall && p.vy > 0.9 && p.glide < 100) { p.vy = 0.9; if (p.glide++ % 5 === 0) parts.push({ x: p.x + rnd(-6, 18), y: p.y + 14, vx: 0, vy: 0.5, life: 22, max: 22, color: HERO.glide ? lite(HERO.col, 0.4) : "#ffb0f4", size: 1.4, keep: true }); }
  if (p.met) meteorMove(p); brMove(p);
  let push = 0;
  if (windOn()) push -= 0.42;
  if (gust > 0) push += gustDir * 0.8;
  if (p.onGround && (p.groundTile === ">" || p.groundTile === "<")) push += p.groundTile === ">" ? 0.8 : -0.8;
  const prevBottom = p.y + p.h, savedVx = p.vx, wasGround = p.onGround, fallV = p.vy;
  p.vx = savedVx + push + p.carry;
  if (p.drop > 0) p.drop--;
  moveBody(p);
  p.vx = p.hitWall && p.wallLock <= 0 ? 0 : savedVx; if (p.met >= 15 && p.onGround) meteorLand(p);
  p.carry = 0; p.mover = null;
  for (const m of movers) if (p.vy >= 0 && p.x + p.w > m.x + 1 && p.x < m.x + m.w - 1 && p.y + p.h >= m.y && prevBottom <= m.y + 3) { p.y = m.y - p.h; p.vy = 0; p.onGround = true; p.mover = m; p.carry = m.dx; }
  for (const s of springs) { if (s.t > 0) s.t--; if (p.vy > 0.5 && p.x + p.w > s.x + 1 && p.x < s.x + 15 && p.y + p.h >= s.y && prevBottom <= s.y + 6) { p.y = s.y - p.h; p.vy = -8.2; p.springT = 26; p.onGround = false; s.t = 14; sfx.spring(); p.airDash = airDashes(); p.glide = 0; p.airJump = airJumps(); p.squash = -0.22; } }
  // 벽 타기: 벽 쪽을 누르면 붙고, 위를 누르면 기어오르고, 손을 떼도 잠깐은 붙어 있어요
  const wasWall = p.wall; p.wall = 0;
  if (!p.onGround && ctrl && !p.cart && !p.float && p.dash <= 0 && p.wallLock <= 0 && p.stun <= 0) {
    const d = dir || (wasWall && (keys.up || keys.down || p.wallT > 4) ? wasWall : 0);
    if (d && p.vy > -1.5 && wallAt(p, d, 3)) {
      p.wall = d; p.wallS = d; if (dir || keys.up || keys.down) p.wallT = 10; p.face = d; p.dashJump = false;
      const e = d > 0 ? Math.floor((p.x + p.w + 2.9) / TILE) * TILE - p.w : Math.floor((p.x - 2.9) / TILE) * TILE + TILE; if (Math.abs(e - p.x) < 3.2 && !colHit(Math.floor((d > 0 ? e : e + p.w - 0.01) / TILE), p.y, p.h)) p.x = e;
      if (p.vy > 0.5 && frame % 6 === 0) dust(p.x + (d > 0 ? p.w : 0), p.y + 20, -d * 0.4); if (p.climb && frame % 14 === 0) puff(p.x + (d > 0 ? p.w : 0), p.y + 18);
    } else if (wasWall && p.climb && d === wasWall && p.vy < 0) { p.vy = -3.3; p.vx = wasWall * 1.4; p.springT = 9; p.climb = 0; p.wallT = 0; } // 꼭대기에서는 폴짝 올라서요
  }
  if (!wasGround && p.onGround) { sfx.land(); p.landT = fallV > 4.5 ? 7 : 3; p.squash = clamp(fallV * 0.045, 0.08, 0.24); dust(p.x + 1, p.y + p.h, -1); dust(p.x + p.w - 1, p.y + p.h, 1); }
  if (p.onGround && dir !== 0 && Math.abs(p.vx) > 0.25) { p.runT++; p.phase = (p.phase || 0) + 0.165 * Math.abs(p.vx) + 0.03; if (p.runT % 16 === 6) dust(p.x + 6 - p.face * 4, p.y + p.h, -p.face * 0.6); } else p.runT = 0;
  if (p.onGround && p.groundTile === "^") { if (hurtPlayer(6, p.x + p.w / 2 + p.face * 4)) p.vy = -4; else if (p.inv > 0 || god) p.vy = Math.min(p.vy, 0); }
  if (cam.lock) p.x = clamp(p.x, roomL(), roomR() - p.w);
  const x0 = Math.floor((p.x + 2) / TILE), x1 = Math.floor((p.x + p.w - 3) / TILE), tyb = Math.floor((p.y + p.h - 4) / TILE);
  for (let tx = x0; tx <= x1; tx++) if (tileAt(tx, tyb) === "~") { burst(p.x + 6, p.y + 18, "#ff7a2e", 14, 2.4); fallPit(); return; }
  if (p.y > SH + 24) { fallPit(); return; }
  // 안전한 자리 기억
  if (p.onGround && !p.mover && (p.groundTile === "#" || p.groundTile === "=") && frame % 6 === 0 && p.h === 21) {
    const l = Math.floor((p.x - 8) / TILE), r = Math.floor((p.x + p.w + 8) / TILE), ty = Math.floor((p.y + p.h + 2) / TILE);
    if ([l, r].every(tx => "#=".includes(tileAt(tx, ty)))) p.safe = { x: p.x, y: p.y };
  }
  for (const f of flags) if (!f.on && p.x > f.x - 4) { f.on = true; f.t = 30; checkpoint = { x: f.x - 4, y: 12 * TILE - 21 }; p.hp = Math.min(maxHp(), p.hp + 6); sfx.check(); say("중간 저장!", "#ffd34d"); burst(f.x + 6, f.y + 4, "#ffd34d", 16, 2); shockRing(f.x + 6, f.y + 6, "#ffd34d", 26); }
  if (!cam.lock && p.x > (stage.roomX + 2) * TILE) {
    cam.lock = true; shake = 8; sfx.gate(); setH(p, 21); p.dash = 0;
    for (let y = 0; y < 12; y++) map[y][stage.roomX] = "D";
    enemies = []; eBullets = []; hazards = [];
    spawnBoss(curDef);
  }
}
const ghostOf = p => ({ x: p.x + p.w / 2, y: p.y + p.h, face: p.face, pose: heroPoseName(p), phase: p.phase, weapon: p.weapon, bl: p.bl && p.bl.slice(), life: 12 });

/* ============ 졸개 ============ */
function eb(o) { if (boss && !boss.dead && !o.grav && !o.ret && !o.home) { const k = diff().spd * (boss.fury ? 1.1 : 1); o.vx = (o.vx || 0) * k; if (o.vy) o.vy *= k; } eBullets.push(Object.assign({ vx: 0, vy: 0, r: 4, dmg: 2, kind: "shot", t: 0 }, o)); }
function dropLoot(e) {
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2, n = e.big ? 14 : e.type === "walker" || e.type === "flyer" || e.type === "diver" ? 1 : 2;
  for (let i = 0; i < n; i++) pickups.push({ x: cx - 4, y: cy - 4, w: 8, h: 8, vx: rnd(-1.4, 1.4) * (e.big ? 1.4 : 1), vy: rnd(-3.4, -1.8), kind: "bit", amt: 1, life: 420, delay: 14 });
  const r = Math.random(), low = player.hp < maxHp() * 0.4 ? 0.12 : 0;
  if (e.big) pickups.push({ x: cx - 5, y: cy - 5, w: 10, h: 10, vx: 0, vy: -2.6, kind: "hp", amt: 12, life: 600 });
  else if (r < 0.14 + low) pickups.push({ x: cx - 4, y: cy - 4, w: 8, h: 8, vx: 0, vy: -2, kind: "hp", amt: 3, life: 420 });
  else if (r < 0.3 + low && skills().length) pickups.push({ x: cx - 4, y: cy - 4, w: 8, h: 8, vx: 0, vy: -2, kind: "en", amt: 4, life: 420 });
}
function damageEnemy(e, b) {
  if (e.type === "guard" && !e.open && b.kind !== BRK && b.kind !== "ring" && b.kind !== "flame" && !b.charged && Math.sign(b.vx || -e.dir) === -e.dir) { puff(b.x + b.w / 2, b.y + b.h / 2, "#cfe0ff"); sfx.ding(); return "block"; }
  if (b.kind !== BRK) addStar(b.wk === "buster" ? 2.5 : 1.5);
  e.hp -= b.dmg * (player.awake > 0 ? 2 : 1); e.flash = 8; if (["slash", "jab", "kick"].includes(b.kind) && !e.big) e.x += player.face * 2; sfx.hit(); hitStop(e.big ? 2 : 1);
  if (e.hp <= 0) { e.dead = true; boom(e.x + e.w / 2, e.y + e.h / 2, e.big ? 2.4 : 1); sfx.boom(); stat("kill"); addMana(e.big ? 24 : 5); shake = Math.max(shake, e.big ? 14 : 3); hitStop(e.big ? 10 : 3); dropLoot(e); }
  return "hit";
}
const edgeAhead = e => { const tx = Math.floor((e.dir > 0 ? e.x + e.w + 1 : e.x - 1) / TILE), ty = Math.floor((e.y + e.h + 2) / TILE); return !solidAt(tx, ty) && tileAt(tx, ty) !== "="; };
function updateEnemies() {
  const p = player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, g = 0.25;
  for (const e of enemies) {
    e.t++; if (e.flash > 0) e.flash--;
    if (e.x < cam.x - 60 || e.x > cam.x + VW + 40) { if (e.type !== "lava") continue; }
    const cx = e.x + e.w / 2, dx = pcx - cx, near = Math.abs(dx) < 130;
    switch (e.type) {
      case "walker": e.vx = e.dir * 0.55; e.vy = Math.min(e.vy + g, 5); moveBody(e); if (e.hitWall || (e.onGround && edgeAhead(e))) { e.dir *= -1; e.x += e.dir; } break;
      case "flyer":
        if (!e.awake) { if (Math.abs(dx) < 125) e.awake = true; }
        else { e.dir = dx > 0 ? 1 : -1; if (e.t % 150 < 100) e.x += clamp(dx, -1, 1) * 0.7; e.baseY = lerp(e.baseY, clamp(pcy - 34, 24, 150), 0.012); }
        e.y = e.baseY + Math.sin(e.t * 0.07) * 9;
        if (e.awake && --e.cd <= 0) { e.cd = 130; const a = Math.atan2(pcy - e.y, dx); eb({ x: cx, y: e.y + 9, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.7, r: 3.4 }); sfx.pew(); } break;
      case "turret": e.vy = Math.min(e.vy + g, 5); moveBody(e); e.dir = dx > 0 ? 1 : -1; e.aim = Math.atan2(pcy - (e.y + 6), dx); if (near && --e.cd <= 0) { e.cd = 105; const a = e.aim; eb({ x: cx + Math.cos(a) * 9, y: e.y + 6 + Math.sin(a) * 9, vx: Math.cos(a) * 2.1, vy: Math.sin(a) * 2.1 }); sfx.pew(); } break;
      case "hopper": e.vy = Math.min(e.vy + g, 5); if (e.onGround) { e.vx = 0; if (near && --e.cd <= 0) { e.dir = dx > 0 ? 1 : -1; e.vx = e.dir * 1.3; e.vy = -4.4; e.cd = 48; sfx.boing(); } } { const v = e.vx; moveBody(e); e.vx = e.hitWall ? -v : v; } break;
      case "guard": e.vy = Math.min(e.vy + g, 5); e.dir = dx > 0 ? 1 : -1; e.cd--; if (e.cd <= 0) { e.open = !e.open; e.cd = e.open ? 60 : 95; } e.vx = e.open || !near ? 0 : e.dir * 0.4; if (e.vx && edgeAhead(e)) e.vx = 0; if (e.open && e.cd === 28 && near) { eb({ x: cx + e.dir * 10, y: e.y + 5, vx: e.dir * 2.6 }); sfx.pew(); } { const v = e.vx; moveBody(e); e.vx = v; } break;
      case "bomber": e.y = e.baseY + Math.sin(e.t * 0.04) * 5; if (near) { e.x += e.dir * 0.8; if (Math.abs(dx) > 80) e.dir = dx > 0 ? 1 : -1; } if (--e.cd <= 0 && Math.abs(dx) < 70) { e.cd = 85; eb({ x: cx, y: e.y + 16, grav: 0.12, r: 4.5, kind: "bomb", dmg: 3 }); sfx.boing(); } break;
      case "diver": if (!e.mode) { if (Math.abs(dx) < 46 && pcy > e.y) { e.mode = 1; e.vy = 1.2; e.tyy = pcy - 6; sfx.wind(); } } else { e.dir = dx > 0 ? 1 : -1; if (e.y < e.tyy) { e.y += e.vy; e.vy = Math.min(e.vy + 0.14, 3.4); } e.x += e.dir * 1.15; e.y += Math.sin(e.t * 0.1) * 0.5; } break;
      case "mine": e.y = e.baseY + Math.sin(e.t * 0.03 + e.seed) * 14; break;
      case "golem": {
        e.vy = Math.min(e.vy + g, 6); const was = e.onGround; if (e.lag > 0) e.lag--; if (e.shot > 0) e.shot--;
        if (e.onGround) { e.dir = dx > 0 ? 1 : -1; e.vx = Math.abs(dx) < 170 && Math.abs(dx) > 34 && e.cd > 24 && !e.lag && !e.shot ? e.dir * 0.36 : 0; if (e.vx && edgeAhead(e)) e.vx = 0; if (Math.abs(dx) < 170 && --e.cd <= 0) { e.k = (e.k || 0) + 1; e.cd = 96; if (e.k % 3) { e.vy = -4.9; e.vx = clamp(dx / 40, -1.7, 1.7); } else { for (const a of [-0.35, 0, 0.35]) eb({ x: cx, y: e.y + 16, vx: e.dir * 2 * Math.cos(a), vy: 2 * Math.sin(a), r: 4.4, dmg: 3 }); e.shot = 16; sfx.pew(); } } }
        const v = e.vx; moveBody(e); e.vx = v;
        if (!was && e.onGround && e.t > 20) { shake = 9; e.lag = 14; sfx.stomp(); for (const d of [-1, 1]) eb({ x: cx + d * 10, y: e.y + e.h - 6, r: 6, vx: d * 1.9, dmg: 3, kind: "wave", wall: true, life: 60 }); } break;
      }
      case "lava": if (e.y >= e.y0 && --e.cd <= 0) { e.vy = -6.4; e.cd = 80; if (Math.abs(dx) < 140) sfx.fire(); } if (e.y < e.y0 || e.vy < 0) { e.vy += 0.17; e.y += e.vy; if (e.y >= e.y0) { e.y = e.y0; e.vy = 0; } } break;
    }
    if (e.y > SH + 30) e.dead = true;
    if (!(e.type === "lava" && e.y >= e.y0) && overlap({ x: e.x + 2, y: e.y + 2, w: e.w - 4, h: e.h - 3 }, p)) hurtPlayer(e.type === "lava" || e.big ? 4 : 3, cx);
  }
  enemies = enemies.filter(e => !e.dead);
}

/* ============ 보스 ============ */
const WIND = { chalk: 20, check: 22, books: 26, stamp: 12, stamp3: 16, papers: 26, quiz: 14, fireWave: 26, fireball: 18, pillars: 32, ice3: 20, icicles: 30, slide: 26, dash: 26, strike: 20, strike3: 26, boltOrb: 18, jump: 12, bigjump: 12, quakeJump: 20, tornado: 24, swoop: 26, dive: 26, gust: 24, feathers: 24, bubbles: 22, homing: 26, leafBoom: 22, leafRain: 26, scythes: 28, rockThrow: 26, shock: 30, sonic: 22, darkRing: 30, teleport: 6, spread5: 24, starRain: 28, laser: 20, orbRing: 28, spiral: 32, strikeRun: 24, featherRain: 26, arms: 26, echo: 26, slamFire: 18, slamIce: 18, slamBolt: 16, slamLeaf: 16, slamRock: 20, slamWater: 18 };
/* 높이 뛰어 내려찍고, 땅에 닿는 순간 이어지는 공격 */
const SLAM = { slamFire: "fireWave", slamIce: "iceBurst", slamBolt: "boltBurst", slamLeaf: "scythes", slamRock: "shock", slamWater: "bubbles" }, LEAP = "jump bigjump quakeJump dash slide teleport swoop dive slamFire slamIce slamBolt slamLeaf slamRock slamWater".split(" ");
/* 다음 행동 고르기: "a+b"는 a가 끝나자마자 b로 이어지는 연속기 */
const nextAct = b => { if (b.q && b.q.length) { b.link = true; return b.q.shift(); } b.link = false; const l = b.pattern[b.pi++ % b.pattern.length].split("+"); b.q = l.slice(1); return l[0]; };
const tempo = b => (b.fury ? 0.62 : b.rage ? 0.78 : 1) / diff().boss;
function spawnBoss(def) {
  boss = { def, x: (stage.roomX + 11) * TILE, y: -40, w: def.w, h: def.h, vx: 0, vy: 0, hp: 0, max: diff().hp, show: 0, ph: 0, hurtT: 0, q: [], face: -1, t: 0, pi: 0, inv: 0,
    fly: !!def.fly, onGround: false, intro: true, tx: (stage.roomX + 11) * TILE, ty: 80, spd: 0.04, phase: 1, vis: true, wind: 0, windMax: 1, act: null, atk: 0,
    cool: 0, tele: 0, dashing: false, quake: false, dead: false, deadT: 0, pattern: def.pattern, rage: false, anim: 0 };
  player.lock = 9999; player.charge = 0;
  Music.play(def.final ? "lastboss" : "boss_" + def.theme);
}
/* 준비 동작이 끝나면 공격을 실행하고, 다음 행동까지 쉴 시간을 돌려줘요 */
function bossAct(b, a) {
  const tw = teacherAct(b, a); if (tw) return tw;
  const p = player, pcx = p.x + p.w / 2, dx = pcx - (b.x + b.w / 2), wsc = stage.th.water ? 0.74 : 1;
  if (SLAM[a]) { b.vy = -6.6 * wsc; b.vx = clamp((dx + (a === "slamLeaf" ? Math.sign(dx) * 34 : 0)) / 46, -2.7, 2.7); b.land = SLAM[a]; return 10; }
  switch (a) {
    case "wait": return 40;
    case "jump": b.vy = -5.8 * wsc; b.vx = clamp(dx / 44, -2.4, 2.4); return 10;
    case "bigjump": b.vy = -6.8 * wsc; b.vx = clamp(dx / 60, -1.9, 1.9); return 10;
    case "quakeJump": b.vy = -6.2 * wsc; b.vx = clamp(dx / 48, -2.1, 2.1); b.quake = true; return 10;
    case "dash": b.vx = b.face * (b.fury ? 4.7 : b.rage ? 4.2 : 3.5); b.dashing = true; b.back = b.fury ? 1 : 0; sfx.dash(); return 60;
    case "slide": b.vx = b.face * (b.fury ? 5.4 : b.rage ? 4.8 : 4.1); b.dashing = true; b.back = b.rage ? 1 : 0; sfx.dash(); return 60;
    case "teleport": b.tele = 30; b.vis = false; burst(b.x + b.w / 2, b.y + b.h / 2, "#ff4a7a", 14, 2); sfx.zap(); return 44;
    case "hover": b.tx = clamp(p.x + rnd(-90, 90), roomL() + 10, roomR() - b.w - 10); b.ty = rnd(56, 104); b.spd = 0.05; return 56;
    case "swoop": case "dive": b.tx = p.x + p.w / 2 - b.w / 2 + Math.sign(dx) * 20; b.ty = p.y + p.h - b.h; b.spd = b.fury ? 0.12 : 0.095; b.diving = 34; sfx.wind(); return 46;
    case "gust": gust = 130; gustDir = dx < 0 ? -1 : 1; sfx.wind(); return 60;
    default: bossShot(b, a); if (!b.fly) b.vx = 0; return { strike: 48, strike3: 70, laser: 64, spiral: 90, pillars: 60, icicles: 54, starRain: 54, strikeRun: 84, featherRain: 66, arms: 56, echo: 60 }[a] || 30;
  }
}
function bossShot(b, a) {
  const p = player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, ox = b.x + b.w / 2 + (b.phase === 2 ? 0 : b.face * 8), oy = b.y + b.h * 0.45, floorY = 12 * TILE;
  const aim = Math.atan2(pcy - oy, pcx - ox), fan = (ks, st, sp, o) => { for (const k of ks) eb(Object.assign({ x: ox, y: oy, vx: Math.cos(aim + k * st) * sp, vy: Math.sin(aim + k * st) * sp }, o)); };
  switch (a) {
    case "fireWave": for (const d of [-1, 1]) eb({ x: ox, y: floorY - 8, r: 8, vx: d * 2.4, dmg: 3, kind: "flame", wall: true }); sfx.fire(); break;
    case "fireball": eb({ x: ox, y: oy, r: 6, vx: (pcx - ox) / 55, vy: -3.3, grav: 0.12, dmg: 3, kind: "flame" }); sfx.fire(); break;
    case "pillars": for (let i = 0; i < 5; i++) hazards.push({ type: "pillar", x: ox + b.face * (22 + i * 34), t: -i * 9 }); for (let i = 0; i < 2; i++) hazards.push({ type: "pillar", x: ox - b.face * (22 + i * 34), t: -i * 9 }); break;
    case "ice3": fan([-1, 0, 1], 0.25, 2.8, { r: 4.5, kind: "ice" }); sfx.ice(); break;
    case "icicles": for (let i = 0; i < 6; i++) hazards.push({ type: "rockwarn", x: roomL() + 14 + i * 40 + rnd(-8, 8), t: -i * 7, k: "ice" }); sfx.ice(); break;
    case "strike": hazards.push({ type: "strike", x: pcx, t: 0 }); break;
    case "strike3": for (let i = 0; i < 3; i++) hazards.push({ type: "strike", x: clamp(pcx + (i - 1) * 46, roomL() + 8, roomR() - 8), t: -i * 12 }); break;
    case "strikeRun": for (let i = 0; i < (b.fury ? 6 : 4); i++) hazards.push({ type: "strike", x: pcx, t: -i * 17, aim: 1 }); break; // 벼락이 나를 따라와요
    case "boltBurst": for (const d of [-1, 1]) eb({ x: ox, y: floorY - 9, r: 7, vx: d * 3, dmg: 3, kind: "bolt", wall: true, life: 90 }); hazards.push({ type: "strike", x: pcx, t: 6 }); sfx.zap(); break;
    case "iceBurst": for (let k = -3; k < 4; k++) eb({ x: ox, y: floorY - 10, r: 5, vx: k * 0.95, vy: -4 + Math.abs(k) * 0.35, grav: 0.13, dmg: 3, kind: "ice" }); sfx.ice(); shake = 9; break;
    case "featherRain": { const gap = 1 + Math.floor(Math.random() * 7), s = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 9; i++) if (i !== gap && i !== gap + 1) eb({ x: roomL() + 14 + i * 26, y: -12 - (s > 0 ? i : 8 - i) * 13, r: 5, vy: 2.3, kind: "feather", ghost: true, dmg: 3, life: 200 }); sfx.wind(); break; } // 두 칸이 비어 있어요
    case "arms": for (let i = 0; i < (b.fury ? 4 : 3); i++) hazards.push({ type: "pillar", k: "arm", x: pcx, t: -i * 20, aim: 1 }); sfx.big(); break; // 촉수가 발밑에서 솟아요
    case "echo": for (const [x, y] of [[roomL() + 18, 40], [roomR() - 18, 40], [ox, oy]]) { const q = Math.atan2(pcy - y, pcx - x); burst(x, y, "#a45cff", 8, 1.6); for (const k of [-1, 0, 1]) eb({ x, y, r: 5, vx: Math.cos(q + k * 0.3) * 1.9, vy: Math.sin(q + k * 0.3) * 1.9, kind: "ring", ghost: true, dmg: 3 }); } sfx.sonic(); break;
    case "boltOrb": fan([0], 0, 3.2, { r: 6, dmg: 3, kind: "bolt" }); sfx.zap(); break;
    case "tornado": eb({ x: ox, y: floorY - 11, r: 10, vx: Math.sign(pcx - ox) * 1.8, dmg: 3, kind: "tornado", wall: true, life: 300 }); sfx.wind(); break;
    case "feathers": fan([-2, -1, 0, 1, 2], 0.2, 2.7, { r: 4, kind: "feather" }); sfx.wind(); break;
    case "bubbles": for (let i = 0; i < 4; i++) eb({ x: ox, y: oy, r: 6, vx: b.face * (0.6 + i * 0.5), vy: -2.4 - i * 0.3, grav: 0.07, bounce: true, life: 260, kind: "bubble" }); sfx.bubble(); break;
    case "homing": for (const k of [-1, 1]) eb({ x: ox, y: oy - 8, r: 6, vx: k * 1.6, vy: -1.6, home: 0.045, life: 210, ghost: true, kind: b.def.final ? "dark" : "bubble", dmg: 3, hp: 1 }); sfx.bubble(); break;
    case "leafBoom": eb({ x: ox, y: floorY - 21, r: 7, vx: b.face * 4, ret: -b.face * 0.075, kind: "leaf", dmg: 3, ghost: true, life: 110 }); sfx.leaf(); break;
    case "leafRain": for (let i = 0; i < 6; i++) eb({ x: roomL() + 20 + i * 40 + rnd(-8, 8), y: -10 - i * 18, r: 5, vy: 1.1, sway: true, kind: "leaf", ghost: true, life: 400 }); sfx.leaf(); break;
    case "scythes": for (const v of [0, 0.42]) eb({ x: ox, y: floorY - 22, r: 8, vx: b.face * 3.2 * Math.cos(v), vy: -3.2 * Math.sin(v), kind: "slash", dmg: 3, ghost: true, life: 90 }); eb({ x: ox, y: floorY - 8, r: 7, vx: b.face * 2.4, kind: "slash", dmg: 3, ghost: true, life: 110 }); sfx.wind(); break;
    case "rockThrow": eb({ x: ox, y: oy - 12, r: 9, vx: (pcx - ox) / 60, vy: -4, grav: 0.13, kind: "rock", split: true, dmg: 4 }); sfx.big(); break;
    case "shock": shake = 12; sfx.stomp(); for (const d of [-1, 1]) for (const s of [2, 3.1]) eb({ x: ox + d * 8, y: floorY - 7, r: 7, vx: d * s, dmg: 3, kind: "wave", wall: true, life: 140 }); break;
    case "sonic": fan([-1, 0, 1], 0.35, 2.4, { r: 6, kind: "ring", ghost: true }); sfx.sonic(); break;
    case "darkRing": for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; eb({ x: ox, y: oy, r: 5, vx: Math.cos(q) * 1.7, vy: Math.sin(q) * 1.7, kind: "ring", ghost: true }); } sfx.sonic(); break;
    case "spread5": fan([-2, -1, 0, 1, 2], 0.22, 2.7, { r: 5, dmg: 3, kind: "dark" }); sfx.pew(); break;
    case "starRain": for (let i = 0; i < 7; i++) hazards.push({ type: "rockwarn", x: roomL() + 16 + i * 34 + rnd(-6, 6), t: -i * 7, k: "star" }); break;
    case "laser": hazards.push({ type: "laser", y: b.lz = b.lz === floorY - 18 ? floorY - 48 : floorY - 18, t: 0 }); break;
    case "orbRing": for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + b.t * 0.01; eb({ x: ox, y: oy, r: 5, vx: Math.cos(q) * 1.7, vy: Math.sin(q) * 1.7, dmg: 3, kind: "dark", ghost: true }); } sfx.zap(); break;
    case "spiral": b.spiral = 70; b.spA = aim; break;
  }
}
function updateBoss() {
  const b = boss; if (!b) return;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (b.dead) {
    b.deadT++;
    if (b.deadT < 70 && b.deadT % 7 === 1) { boom(b.x + rnd(0, b.w), b.y + rnd(0, b.h), 1.1); sfx.boom(); shake = 6; }
    if (b.deadT === 72) { rings(cx, cy, "#ffffff"); rings(cx, cy, b.def.col); boom(cx, cy, 3); shockRing(cx, cy, "#ffffff", 120); sfx.boom(); shake = 18; b.gone = true; }
    if (b.deadT === 72) { flash = 1; sfx.mega(); }
    if (b.deadT === 130) sfx.win();
    if (b.deadT === 190 && b.def.final) startTalk("outro");
    if (b.deadT > 250) {
      if (rush >= 0) { rush++; if (rush >= ALL.length) { rush = -1; state = "rushwin"; st = 0; Music.play("ending"); if (!save.best || clock < save.best) save.best = clock; writeSave(); ach("rush"); } else { const hp = player.hp; addMana(40); loadStage(ALL[rush], false); player.hp = Math.min(maxHp(), hp + 12); state = "ready"; st = 0; } }
      else if (b.def.final) { goResult("ending"); }
      else goResult("getweapon");
    }
    return;
  }
  b.t++; if (b.inv > 0) b.inv--; if (b.hurtT > 0) b.hurtT--; if (b.hitT > 0) b.hitT--; if (b.roarT > 0) b.roarT--; b.sq = (b.sq || 0) * 0.8; if (b.atk > 0) b.atk = Math.max(0, b.atk - 0.05); if (b.diving > 0) b.diving--;
  const g = grav();
  const physics = () => {
    if (b.fly) { b.x += (b.tx - b.x) * b.spd; b.y += (b.ty + Math.sin(b.t * 0.06) * 3 - b.y) * b.spd; b.x = clamp(b.x, roomL(), roomR() - b.w); b.y = Math.min(b.y, 12 * TILE - b.h); }
    else {
      b.vy = Math.min(b.vy + g, 7); const was = b.onGround; moveBody(b); b.x = clamp(b.x, roomL(), roomR() - b.w);
      if (b.dashing && b.hitWall) { shake = 7; sfx.stomp(); if (b.back) { b.back = 0; b.face = -b.face; b.vx = b.face * 4.2; b.cool = 60; sfx.dash(); } else { b.dashing = false; b.vx = 0; b.cool = Math.min(b.cool, 14); } }
      if (b.onGround) b.ph += Math.abs(b.vx) * (b.dashing ? 0.055 : 0.085);
      if (b.dashing && frame % 5 === 0) dust(cx - b.face * 8, b.y + b.h, -b.face);
      if (!was && b.onGround) {
        if (!b.dashing) b.vx = 0; b.sq = 0.16; sfx.stomp(); shake = Math.max(shake, 4); dust(b.x, b.y + b.h, -1.5); dust(b.x + b.w, b.y + b.h, 1.5);
        if (b.land) { const d = player.x + 6 - cx; if (Math.abs(d) > 4) b.face = d < 0 ? -1 : 1; bossShot(b, b.land); b.land = null; b.atk = 1; b.cool = Math.max(b.cool, Math.round(26 * tempo(b))); shake = 9; }
        if (b.quake) { b.quake = false; shake = 16; for (let i = 0; i < 4; i++) hazards.push({ type: "rockwarn", x: rnd(roomL() + 10, roomR() - 10), t: -i * 8, k: "rock" }); }
      }
    }
  };
  if (b.intro) {
    physics();
    if (b.fly && b.phase === 1) { b.tx = (stage.roomX + 11) * TILE; b.ty = 88; b.spd = 0.05; }
    if (b.fly ? Math.abs(b.y - b.ty) < 6 : b.onGround) {
      b.roar = (b.roar || 0) + 1; b.anim = Math.min(1, b.roar / 14);
      if (b.roar === 14) { sfx.roar(); shake = 12; shockRing(cx, cy, "#ffffff", 80); }
      if (b.roar === 20) startTalk(b.phase === 2 ? "final2" : b.def.id);
      if (b.roar > 20 && frame % 2 === 0) { b.hp = Math.min(b.max, b.hp + b.max / 32); sfx.ding(); }
      if (b.hp >= b.max) { b.intro = false; b.cool = 40; b.anim = 0; player.lock = 0; }
    }
    return;
  }
  teacherTick(b);
  if (b.tele > 0 && --b.tele === 0) {
    const left = player.x > (roomL() + roomR()) / 2;
    b.x = left ? roomL() + 20 : roomR() - 24 - b.w; b.y = 12 * TILE - b.h - 30; b.vy = 0; b.vis = true; burst(b.x + b.w / 2, b.y + b.h / 2, "#ff4a7a", 14, 2); b.face = left ? 1 : -1;
  }
  if (b.spiral > 0) { if (b.spiral % 6 === 0) { b.spA += 0.42; for (const o of [0, Math.PI]) eb({ x: cx, y: cy, r: 5, vx: Math.cos(b.spA + o) * 2, vy: Math.sin(b.spA + o) * 2, dmg: 3, kind: "dark", ghost: true }); sfx.pew(); } b.spiral--; }
  if (b.rage && !b.fury && b.hp <= b.max * 0.25) { // 마지막 힘을 짜내요
    b.fury = true; b.pi = 0; b.q = []; b.wind = 0; b.act = null; b.cool = 30; if (b.def.fury && b.phase === 1) b.pattern = b.def.fury; flash = 0.4; shockRing(cx, cy, "#ff3a4a", 110); burst(cx, cy, "#ff5a3a", 26, 3.4); sfx.roar(); shake = 14; b.roarT = 34; b.atk = 0;
  }
  if (!b.rage && b.hp <= b.max * 0.58) { // 체력이 절반 아래면 화나요
    b.rage = true; b.pattern = b.phase === 2 ? b.def.rage2 : b.def.rage; b.pi = 0; b.q = []; b.wind = 0; b.act = null; b.cool = 32; b.dashing = false; if (!b.fly) b.vx = 0; b.atk = 0; b.roarT = 34; Music.heat = true; flash = 0.5; shockRing(cx, cy, b.def.col, 90); burst(cx, cy, b.def.col, 24, 3); sfx.roar(); shake = 14; hitStop(8);
  }
  if (b.wind > 0) { // 공격 예고
    if (!b.fly) b.vx = 0;
    if (frame % 3 === 0) { const a = rnd(0, TAU); parts.push({ x: cx + Math.cos(a) * 26, y: cy + Math.sin(a) * 26, vx: -Math.cos(a) * 2, vy: -Math.sin(a) * 2, life: 12, max: 12, color: b.def.col, size: 2, keep: true }); }
    if (--b.wind <= 0) { const a = b.act; b.cool = Math.round(bossAct(b, a) * (a === "quiz" ? 1 : tempo(b))); if (!LEAP.includes(a)) { b.atk = 1; b.last = a; if (b.q.length) b.cool = Math.min(b.cool, 14); } b.act = null; }
  } else {
    if (b.cool > 0) b.cool--;
    if (b.dashing && b.cool <= 0) { b.dashing = false; b.vx = 0; }
    if (b.cool <= 0 && b.tele <= 0 && (b.fly || b.onGround)) {
      const a = nextAct(b), dx = player.x + 6 - cx;
      if (Math.abs(dx) > 4) b.face = dx < 0 ? -1 : 1;
      if (WIND[a]) { b.act = a; b.wind = b.windMax = Math.max(9, Math.round(WIND[a] * (b.link ? 0.62 : b.rage ? 0.85 : 1) / Math.sqrt(diff().boss))); if (b.fly) { b.tx = b.x; b.ty = Math.min(b.y, 110); } if (WIND[a] > 14) sfx.tell(); }
      else b.cool = Math.round(bossAct(b, a) * tempo(b));
    } else if (!b.fly && b.onGround && !b.dashing && b.atk < 0.2 && b.tele <= 0) { // 쉬는 동안에도 걸어서 다가와요
      const d = player.x + 6 - cx; if (Math.abs(d) > 6) b.face = d < 0 ? -1 : 1; b.vx = lerp(b.vx, Math.abs(d) > 40 ? b.face * (b.rage ? 1.05 : 0.7) * diff().spd : 0, 0.15);
    }
  }
  physics();
  const ins = b.phase === 2 ? 6 : 3;
  if (b.vis && overlap({ x: b.x + ins, y: b.y + ins, w: b.w - ins * 2, h: b.h - ins }, player)) hurtPlayer(4, cx);
}
function damageBoss(b, u) {
  if (!b || b.dead || b.intro || !b.vis || b.tele > 0) return "pass";
  if (b.inv > 0) return "block";
  let d;
  const weak = u.sk && u.wk === b.def.weak; if (weak) d = 5; else if (u.bd) d = u.bd; else if (u.wk === "buster") d = u.heavy ? 4 : u.charged ? 3 : u.mid ? 2 : 1;
  else d = 1;
  if (player.awake > 0) d += 1; if (u.kind !== BRK) addStar(3);
  run.wk[u.wk] = 1; b.hitT = 4; if (d >= 2.5) b.hurtT = 12; b.hp -= d; b.inv = d >= 4 ? 28 : u.wk === "buster" && !u.charged ? 6 : 12; sfx.hit(); hitStop(d >= 4 ? 7 : d >= 3 ? 4 : 1);
  if (d >= 3) { shake = 6; shockRing(u.x + u.w / 2, u.y + u.h / 2, "#ffffff", 26); }
  if (weak) { sfx.weak(); burst(b.x + b.w / 2, b.y + b.h / 2, "#ffd34d", 16, 3); if (!b.said) { b.said = true; say("약점이다!", "#ffd34d"); } }
  if (b.hp <= 0) {
    b.hp = 0; eBullets = []; hazards = []; player.charge = 0; player.lock = 9999; b.wind = 0; b.act = null; b.spiral = 0;
    if (b.def.final && b.phase === 1) {
      Object.assign(b, { phase: 2, fly: true, x: b.x + b.w / 2 - 18, y: b.y - 10, w: 36, h: 36, intro: true, roar: 0, rage: false, fury: false, q: [], land: null, pattern: b.def.pattern2, pi: 0, ty: 84, spd: 0.05, inv: 0, cool: 0, vis: true, vx: 0, vy: 0, tele: 0, dashing: false });
      Music.play("lastboss2"); b.tx = b.x; rings(b.x + 18, b.y + 18, "#ff3a5a"); boom(b.x + 18, b.y + 18, 3); shake = 22; sfx.boom(); hitStop(14); say(TXT("wake", "진짜 실력이다!"), "#ff5a7a");
    } else { b.dead = true; Music.stop(); hitStop(16); shake = 12; slow = 80; flash = 0.8; sfx.mega(); run.last = u.wk; focus = { x: b.x + b.w / 2, y: b.y + b.h / 2, t: 110 }; if (rush < 0) bossAch(b, u); }
  }
  return "hit";
}

/* ============ 탄과 위험물 ============ */
function breakBlock(tx, ty) {
  const q = [[tx, ty]], seen = new Set();
  while (q.length) { const [x, y] = q.pop(), k = x + "," + y; if (seen.has(k) || tileAt(x, y) !== "B") continue; seen.add(k); map[y][x] = "."; burst(x * 16 + 8, y * 16 + 8, stage.th.blk[0], 7, 2.6, { chunk: true, size: rnd(2, 4) }); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  if (seen.size) { sfx.boom(); shake = 9; hitStop(4); }
}
function updateBullets() {
  const p = player;
  for (const b of pBullets) {
    b.t++;
    if (b.wait > 0) { if (--b.wait === 0 && b.kind === "skybolt") { sfx.zap(); shake = Math.max(shake, 4); } continue; }
    if (b.life !== undefined && --b.life <= 0) { b.dead = true; continue; }
    if (!moveCrewShot(b)) switch (b.kind) {
      case "leafOrbit": b.a += 0.13; b.x = p.x + p.w / 2 + Math.cos(b.a) * 25 - 6; b.y = p.y + p.h - 12 + Math.sin(b.a) * 25 - 6; if (b.life % 30 === 0) b.hits = new Set(); break;
      case "tornado": b.vy -= 0.03; b.x += b.vx; b.y += b.vy; if (b.t % 20 === 0) b.hits = new Set(); break;
      case "ring": b.x += b.vx; if (b.h < 32) { b.h += 0.7; b.y -= 0.35; } break;
      case "skybolt": break; case "aurora": case "quake": b.x += b.vx; break; case "nova": break; case "ram": b.x = p.x - 7 + p.face * 9; b.y = p.y + p.h - 20; if (p.dash <= 0) b.dead = true; break; case "comet": b.x = p.x - 9; b.y = p.y; if (!p.met) b.dead = true; break;
      default: if (b.kind === "wisp" && b.t > 8) steerWisp(b); if (b.grav) b.vy += b.grav; b.x += b.vx; b.y += b.vy;
    }
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, tx = Math.floor(cx / TILE), ty = Math.floor(cy / TILE);
    const front = Math.floor((b.vx > 0 ? b.x + b.w : b.x) / TILE);
    if ((b.charged || b.mid || b.kind === "rock") && (tileAt(front, ty) === "B" || tileAt(tx, ty) === "B")) { breakBlock(tileAt(front, ty) === "B" ? front : tx, ty); if (!b.charged) b.dead = true; }
    if (b.kind === "bubble") {
      const by = Math.floor((b.y + b.h) / TILE);
      if (b.vy > 0 && (solidAt(tx, by) || tileAt(tx, by) === "=")) { b.y = by * TILE - b.h; b.vy = -3.2; }
      if (solidAt(tx, ty)) b.dead = true;
    } else if (b.kind === "flame") {
      if (!solidAt(tx, Math.floor((b.y + b.h + 1) / TILE))) b.y += 2;
      if (solidAt(front, ty)) b.dead = true;
    } else if (b.kind === "rock") {
      if (solidAt(tx, ty)) { b.dead = true; sfx.stomp(); burst(cx, cy, "#c09070", 8, 2, { chunk: true }); shake = 8; boom(cx, ty * TILE - 6, 1); for (const v of [-2.8, -1.6, -0.5, 0.5, 1.6, 2.8]) pb({ kind: "pebble", wk: "rock", sk: 1, bd: 1, x: cx - 2, y: ty * TILE - 6, w: 8, h: 8, vx: v, vy: -3.2, grav: 0.2, dmg: 2, life: 45 }); }
    } else if (!b.ghost && solidAt(tx, ty)) { b.dead = true; puff(cx, cy, "#ffe9a8"); }
    if (b.kind !== "leafOrbit" && ((b.kind === BRK ? b.x + b.w : b.x) < cam.x - 34 || b.x > cam.x + VW + 24 || b.y > SH + 16 || b.y < -80)) b.dead = true;
    if (b.dead) continue;
    for (const e of enemies) {
      if (e.dead || b.hits.has(e) || !overlap(b, e) || e.x > cam.x + VW + 10) continue;
      if (e.invul) { if (!b.pierce) { b.dead = true; puff(cx, cy); } continue; }
      const r = damageEnemy(e, b);
      if (b.pierce && r === "hit") b.hits.add(e); else { b.dead = true; puff(cx, cy, "#fff3bd"); break; }
    }
    if (!b.dead && boss && !b.hits.has(boss) && overlap(b, boss)) {
      const r = damageBoss(boss, b);
      if (r === "hit") { puff(cx, cy, "#fff3bd"); if (b.pierce) b.hits.add(boss); else b.dead = true; }
      else if (r === "block" && !b.pierce) { b.dead = true; puff(cx, cy); }
    }
    if (!b.dead && (b.charged || b.cut || b.kind === "leafShot")) for (const q of eBullets) if (!q.dead && q.kind !== "wave" && Math.abs(q.x - cx) < b.w / 2 + q.r && Math.abs(q.y - cy) < b.h / 2 + q.r) { q.dead = true; puff(q.x, q.y); }
  }
  for (const b of pBullets) if (b.dead && b.blast) blastShell(b);
  pBullets = pBullets.filter(b => !b.dead);
  enemies = enemies.filter(e => !e.dead);

  const shield = pBullets.some(b => b.kind === "leafOrbit"), pcx = p.x + p.w / 2, pcy = p.y + p.h - 11;
  for (const b of eBullets) {
    b.t++;
    if (b.ret) b.vx += b.ret;
    if (b.sway) b.vx = Math.sin((frame + b.y) * 0.05) * 0.8;
    if (b.grav) b.vy = Math.min(b.vy + b.grav, 4.4);
    if (b.home) { const a = Math.atan2(pcy - b.y, pcx - b.x); b.vx = clamp(b.vx + Math.cos(a) * b.home, -1.7, 1.7); b.vy = clamp(b.vy + Math.sin(a) * b.home, -1.7, 1.7); if (pBullets.some(q => Math.abs(q.x + q.w / 2 - b.x) < b.r + q.w / 2 && Math.abs(q.y + q.h / 2 - b.y) < b.r + q.h / 2)) { b.dead = true; puff(b.x, b.y); } }
    b.x += b.vx; b.y += b.vy;
    if (b.life && --b.life <= 0) b.dead = true;
    const tx = Math.floor(b.x / TILE), ty = Math.floor((b.y + b.r * 0.6) / TILE);
    if (!b.ghost && b.y > 0 && solidAt(tx, ty)) {
      if (b.bounce && b.vy > 0) { b.y -= b.vy; b.vy = -2.9; }
      else if (b.wall) { if (solidAt(Math.floor((b.x + Math.sign(b.vx) * b.r) / TILE), Math.floor((b.y - 3) / TILE))) b.dead = true; else b.y = ty * TILE - b.r; }
      else if (b.split) { b.dead = true; for (const v of [-1.5, 1.5]) eb({ x: b.x, y: ty * TILE - 6, r: 5, vx: v, vy: -2.4, grav: 0.15, kind: "rock", dmg: 2 }); sfx.stomp(); shake = 6; }
      else if (b.kind === "bomb") { b.dead = true; boom(b.x, b.y, 1); sfx.boom(); if (Math.hypot(pcx - b.x, pcy - b.y) < 22) hurtPlayer(3, b.x); }
      else { b.dead = true; puff(b.x, b.y); if (b.kind === "rock" || b.kind === "ice") burst(b.x, b.y, b.kind === "ice" ? "#bfeaff" : "#a89a9a", 6, 1.8, { chunk: true }); }
    } else if (b.wall && b.y < 12 * TILE - b.r - 1) b.y += 2;
    if (b.x < cam.x - 40 || b.x > cam.x + VW + 40 || b.y > SH + 20 || b.y < -220) b.dead = true;
    if (b.dead) continue;
    if (shield && b.kind !== "wave" && Math.hypot(b.x - pcx, b.y - pcy) < 28) { b.dead = true; puff(b.x, b.y, "#c8ff8a"); continue; }
    if (overlap({ x: b.x - b.r + 1.5, y: b.y - b.r + 1.5, w: b.r * 2 - 3, h: b.r * 2 - 3 }, p) && p.inv <= 0) { if (!b.ghost || b.kind === "ring") b.dead = true; hurtPlayer(b.dmg, b.x); }
  }
  eBullets = eBullets.filter(b => !b.dead);

  for (const h of hazards) {
    h.t++; if (h.aim && h.type !== "stamp" && h.t >= 0) { h.aim = 0; h.x = clamp(pcx + p.vx * 9, roomL() + 8, roomR() - 8); } teacherHazard(h);
    if (h.type === "strike") {
      if (h.t === 38) { sfx.zap(); shake = 6; burst(h.x, 188, "#8ff4ff", 10, 2.4); }
      if (h.t >= 38 && h.t < 52 && Math.abs(pcx - h.x) < 11) hurtPlayer(4, h.x);
      if (h.t >= 58) h.dead = true;
    } else if (h.type === "pillar") {
      if (h.t === 34) { sfx.fire(); shake = 3; }
      if (h.t >= 36 && h.t < 58 && Math.abs(pcx - h.x) < 12 && p.y + p.h > 12 * TILE - 66) hurtPlayer(4, h.x);
      if (h.t >= 66 || h.x < roomL() || h.x > roomR()) h.dead = true;
    } else if (h.type === "laser") {
      if (h.t === 48) { sfx.zap(); shake = 6; }
      if (h.t >= 48 && h.t < 68 && p.y + p.h > h.y - 4 && p.y < h.y + 4) hurtPlayer(4, roomR());
      if (h.t >= 72) h.dead = true;
    } else if (h.type === "rockwarn" && h.t === 38) { eb({ x: h.x, y: -12, r: h.k === "rock" ? 8 : 6, vy: 1.4, grav: 0.2, kind: h.k || "rock", dmg: 3 }); h.dead = true; }
  }
  hazards = hazards.filter(h => !h.dead);
}

function updatePickups() {
  const p = player, c = { x: p.x + p.w / 2, y: p.y + p.h - 11 };
  for (const k of pickups) {
    if (k.delay > 0) k.delay--;
    const d = Math.hypot(k.x + k.w / 2 - c.x, k.y + k.h / 2 - c.y);
    if (k.kind === "bit" && !(k.delay > 0) && d < (has("magnet") ? 90 : 20)) k.mag = true;
    if (k.mag) { const a = Math.atan2(c.y - k.y - 4, c.x - k.x - 4), v = k.mv = Math.min((k.mv || 1) + 0.2, 6); k.x += Math.cos(a) * v; k.y += Math.sin(a) * v; }
    else if (!k.fix) { k.vy = Math.min(k.vy + 0.2, 4); const v = k.vx; moveBody(k); k.vx = k.onGround ? v * 0.85 : v; }
    if (k.life > 0 && --k.life === 0) k.dead = true;
    if (!(k.delay > 0) && overlap(k, p)) {
      k.dead = true; puff(k.x + 4, k.y + 4, "#ffe9a8");
      if (k.kind === "bit") { save.bits++; runBits++; addStar(1.5); stat("bit"); sfx.bit(); if (k.id) taken.add(k.id); }
      else if (k.kind === "part") { boom(k.x + 10, k.y + 14, 1); getPart(k.id); pickups = pickups.filter(q => !q.dead); return; }
      else if (k.kind === "goal") { sfx.win(); save.practice = 1; writeSave(); ach("practice"); state = "practiced"; st = 0; Music.stop(); return; }
      else if (k.kind === "seed" || k.kind === "heart") gotHeart(k);
      else if (k.kind === "hp") { p.hp = Math.min(maxHp(), p.hp + k.amt); sfx.pick(); burst(c.x, c.y, "#8aff9a", 8, 1.4); }
      else { addMana(k.amt * 6); sfx.pick(); burst(c.x, c.y, "#5fb8ff", 8, 1.4); }
    }
    if (k.y > SH + 20) k.dead = true;
  }
  pickups = pickups.filter(k => !k.dead);
}

function updateStageGimmicks() {
  const th = stage.th, p = player, tuck = r => cam.x - 20 < r && r < cam.x + VW + 20;
  windT++; clock++; updateZones(); if (state !== "play") return;
  if (gust > 0) gust--;
  for (const m of movers) { if (m.fix) continue; const nx = m.x + m.dir * 0.85; if (nx < m.x0 || nx > m.x1) m.dir *= -1; m.dx = m.dir * 0.85; m.x += m.dx; }
  for (const b of beams) { const q = (frame + b.phase) % 170; b.on = q < 70; b.warn = q > 140; if (b.on && p.x + p.w > b.x + 1 && p.x < b.x + b.w - 1) hurtPlayer(4, b.x + 4); }
  for (const c of crumbles) {
    if (c.t === 0) { if (p.onGround && p.groundTile === "o" && Math.floor((p.y + p.h + 1) / TILE) === c.ty && p.x + p.w > c.tx * 16 && p.x < c.tx * 16 + 16) { c.t = 1; } }
    else { c.t++; if (c.t === 32) { map[c.ty][c.tx] = "."; burst(c.tx * 16 + 8, c.ty * 16 + 8, th.blk[0], 6, 1.6, { chunk: true }); sfx.crack(); } if (c.t > 170 && !overlap({ x: c.tx * 16, y: c.ty * 16, w: 16, h: 16 }, p)) { map[c.ty][c.tx] = "o"; c.t = 0; } }
  }
  for (const i of icicles) {
    if (i.gone) { if (--i.gone === 0) { i.y = i.y0; i.vy = 0; i.t = 0; } continue; }
    if (!i.t && Math.abs(p.x + 6 - i.x - 5) < 26 && p.y > i.y) { i.t = 1; sfx.crack(); }
    if (i.t) { i.t++; if (i.t > 22) { i.vy = Math.min(i.vy + 0.3, 6); i.y += i.vy; if (solidAt(Math.floor((i.x + 5) / 16), Math.floor((i.y + i.h) / 16))) { burst(i.x + 5, i.y + 14, "#d8f6ff", 12, 2.4, { chunk: true }); sfx.ice(); i.gone = 150; continue; } } }
    if (overlap({ x: i.x + 1, y: i.y, w: i.w - 2, h: i.h - 3 }, p)) hurtPlayer(3, i.x + 5);
  }
  if (th.rocks && !cam.lock && !zoneOn() && frame % 150 === 0) hazards.push({ type: "rockwarn", x: p.x + p.w / 2 + rnd(-20, 80), t: 0, k: "rock" });
  if ((windOn() || gust > 0) && frame % 2 === 0) parts.push({ x: cam.x + (gust > 0 && gustDir > 0 ? -20 : VW + 10), y: rnd(10, 200), vx: (gust > 0 ? gustDir : -1) * rnd(5, 8), vy: 0, life: 60, max: 60, color: "#ffffff", streak: true });
  if (th.water && frame % 34 === 0) parts.push({ x: p.x + 6 + p.face * 4, y: p.y + 4, vx: rnd(-0.1, 0.1), vy: -0.6, life: 80, max: 80, color: "#d8fbff", bubble: true });
  for (const f of flags) if (f.t > 0) f.t--;
}

function updateCamera() {
  const zc = zoneCam();
  if (cam.lock) { const m = boss && !boss.gone && boss.vis ? (player.x + 6 + boss.x + boss.w / 2) / 2 : player.x + 6; cam.x += ((VW >= 240 ? (roomL() + roomR() - VW) / 2 + (VW < 272 ? 8 : 0) : clamp(m - VW / 2, roomL(), roomR() - VW)) - cam.x) * 0.12; return; }
  else if (zc !== null) cam.x += (zc - cam.x) * 0.12;
  else {
    cam.look = lerp(cam.look, player.face * (player.dash > 0 ? 34 : 20), 0.05);
    cam.x += (player.x + player.w / 2 - VW / 2 + cam.look - cam.x) * 0.16;
    cam.x = clamp(cam.x, 0, stage.roomX * TILE + TILE);
  }
  cam.x = clamp(cam.x, 0, stage.W * TILE - VW);
}
