/* ============ 여섯 대빵의 공격과 새 기술 ============ */
const HAN = ["ㄱ", "ㄴ", "ㅁ", "ㅅ", "ㅇ", "ㅎ", "ㄹ"], ENG = ["A", "B", "C", "D", "E", "F", "G", "S", "Q"];
const bFront = b => b.x + b.w / 2 + b.face * b.w * 0.6;
const isleAct = (b, a) => Math.round(isleDo(b, a) * (a === "mirror" ? 1 : 1.25)); // 공격과 공격 사이에 숨 돌릴 틈
function isleDo(b, a) {
  const p = player, px = p.x + 6, cx = b.x + b.w / 2, lv = b.fury ? 2 : b.rage ? 1 : 0, hz = (type, x, t, o) => hazards.push(Object.assign({ type, x, t: -t, b }, o)), R0 = roomL() + 8, R1 = roomR() - 8;
  switch (a) {
    // 플라스콘
    case "flask": for (let i = 0; i < 2 + lv; i++) hz("flask", bFront(b), i * 13, { y: b.y + 8, tx: clamp(px + (i - 1) * 40 * Math.sign(px - cx || 1), R0, R1), hot: (i + (b.fk = (b.fk || 0) + 1)) % 2 }); sfx.big(); return 50;
    case "tongue": hz("tongue", bFront(b), 0, { y: FL - 17, d: b.face }); sfx.wind(); return 40;
    case "cloak": b.cloak = 190; burst(cx, b.y + 20, "#8ff0e0", 18, 2.4); sfx.zap(); say("사라졌다! 발자국을 봐요", "#a8fff0"); return 70;
    // 앵글리
    case "abc": { const gap = 1 + Math.floor(Math.random() * 6), s = Math.random() < 0.5; for (let i = 0; i < 9; i++) if (i !== gap && i !== gap + 1) eb({ x: roomL() + 14 + i * 26, y: -12 - (s ? i : 8 - i) * 12, r: 6, vy: 1.95, kind: "letter", c: ENG[i], ghost: true, dmg: 3, life: 220 }); sfx.sonic(); return 58; }
    case "shout": for (let i = 0; i < 2 + (lv > 1); i++) hz("shout", bFront(b), i * 18, { y: b.y + b.h * 0.4 }); return 56;
    case "mimic": say("앵글리가 따라 쏜다!", "#ff9ab0"); for (let i = 0; i < 3 + lv; i++) hz("mimic", 0, i * 11, {}); return 58;
    // 각도칸
    case "circle": for (let i = 0; i < 1 + lv; i++) hz("circle", px, i * 26, { aim3: 1, r: 40 }); return 62 + lv * 18;
    case "ray": hz("ray", cx, 0, { y: b.y + 8, tl: lv > 1 ? 38 : 46 }); return 66;
    case "stab": for (let i = 0; i < 3 + lv; i++) hz("leg", px, i * 15, { aim3: 1 }); return 58;
    // 지구르
    case "mount": for (const d of lv ? [-1, 1] : [Math.sign(px - cx) || 1]) for (let i = 0; i < 9; i++) { const x = cx + d * (26 + i * 25); if (x > R0 && x < R1) hz("peak", x, i * 8, { h: 26 + (i % 3) * 5 }); } sfx.rumble(); return 62;
    case "roll": b.vx = b.face * [3.1, 3.7, 4.2][lv]; b.dashing = true; b.back = lv ? 1 : 0; sfx.dash(); return 74;
    case "flags": { const n = 3 + lv, o = Math.random() * 40; for (let i = 0; i < n; i++) hz("flag", clamp(i ? R0 + ((o + i * 67) % (R1 - R0)) : px, R0, R1), i * 6, {}); return 74; }
    // 양심록
    case "mirror": b.mirror = 130; b.mface = b.face; sfx.ding(); say("거울 방패! 뒤로 돌아가 공격해요", "#d8e8ff"); return 128;
    case "beams": { const s = px < (roomL() + roomR()) / 2 ? 0 : 1; hz("half", 0, 0, { s }); hz("half", 0, 84 - lv * 6, { s: 1 - s }); return 140; }
    case "horn": b.vx = b.face * [3.8, 4.4, 4.9][lv]; b.dashing = true; b.back = lv > 1 ? 1 : 0; sfx.dash(); return 60;
    case "lightfan": { const q = Math.atan2(p.y + 10 - b.y - 14, px - cx); for (const k of lv ? [-2, -1, 0, 1, 2] : [-1, 0, 1]) eb({ x: bFront(b), y: b.y + 14, r: 5, vx: Math.cos(q + k * 0.24) * 2.5, vy: Math.sin(q + k * 0.24) * 2.5, kind: "light", ghost: true, dmg: 3, life: 170 }); sfx.pew(); return 34; }
    // 묵두루
    case "brush": hz("brush", cx, 0, { d: b.face }); sfx.wind(); return 42;
    case "inkwave": for (const d of [-1, 1]) for (const s of lv ? [1.9, 3] : [2.2]) eb({ x: cx + d * 10, y: FL - 9, r: 8, vx: d * s, kind: "ink", wall: true, dmg: 3, life: 150 }); shake = 8; sfx.stomp(); return 44;
    case "glyphs": for (let i = 0; i < 5 + lv; i++) hz("glyph", i % 2 ? rnd(R0, R1) : px, i * 12, { aim3: i % 2 ? 0 : 1, c: HAN[i % 7] }); return 66;
  }
  return trioDo(b, a);
}
function isleTick(b) {
  trioTick(b);
  if (b.def.id === "eng") { if (hazards.some(h => h.type === "shout" || h.type === "mimic") || b.act === "abc") b.low = 80; else if (b.low > 0 && !b.diving) { b.low--; b.tx = b.x; b.ty = 136; } } // 크게 외치고 나면 낮게 날아요: 때릴 기회!
  if (b.cloak > 0) { b.cloak--; if (b.hurtT > 8) b.cloak = 0; if (b.cloak % 13 === 0 && b.onGround && Math.abs(b.vx) > 0.2) parts.push({ x: b.x + b.w / 2, y: FL - 1, vx: 0, vy: 0, life: 40, max: 40, color: "#8ff0e0", size: 2.6, keep: true }); if (!b.cloak) { shockRing(b.x + b.w / 2, b.y + 20, "#8ff0e0", 30); burst(b.x + b.w / 2, b.y + 20, "#8ff0e0", 14, 2.4); } }
  if (b.mirror > 0) { b.mirror--; b.refT = Math.max(0, (b.refT || 0) - 1); if (b.onGround) b.vx = 0; b.face = b.mface; b.cool = Math.max(b.cool, 2); }
  if (hazards.some(h => ["ray", "half", "circle", "mimic"].includes(h.type))) b.atk = Math.max(b.atk, 0.25);
}
/* 거울 방패: 앞에서 온 공격은 되돌아와요. 약점 기술은 거울을 깨요 */
function mirrorHit(b, u) {
  if (!(b.mirror > 0)) return false; if (u.sk && u.wk === b.def.weak) { b.mirror = 0; b.cool = 30; burst(b.x + b.w / 2, b.y + 20, "#e0f0ff", 20, 3, { chunk: true }); sfx.crack(); return false; }
  const cx = b.x + b.w / 2, from = Math.abs(u.vx) > 0.3 ? -Math.sign(u.vx) : Math.sign(player.x + 6 - cx); if (from !== b.face) return false;
  if (!b.refT) { b.refT = 16; const q = Math.atan2(player.y + 10 - b.y - 18, player.x + 6 - bFront(b)); eb({ x: bFront(b), y: b.y + 18, r: 5, vx: Math.cos(q) * 2.6, vy: Math.sin(q) * 2.6, kind: "light", ghost: true, dmg: 2, life: 150 }); sfx.ding(); shockRing(bFront(b), b.y + 18, "#ffffff", 20); } return true;
}
const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
function isleHazard(h) {
  const p = player, x = p.x + 6, y = p.y + p.h / 2, foot = p.y + p.h, near = r => Math.abs(x - h.x) < r; if (h.t < 0) return;
  if (h.aim3) { h.aim3 = 0; h.x = clamp(x + p.vx * 8, roomL() + 8, roomR() - 8); }
  switch (h.type) {
    case "flask": if (!h.go) { h.go = 1; h.vx = (h.tx - h.x) / 46; h.vy = -3.6; } h.x = clamp(h.x + h.vx, roomL() + 4, roomR() - 4); h.y += h.vy += 0.17; if (near(9) && Math.abs(y - h.y) < 14) { hurtPlayer(3, h.x); h.y = 999; } if (h.y > FL - 6) { h.dead = true; h.x0 = h.x; if (h.pc) { hazards.push({ type: "puddle", x: h.x, t: 0, c: h.pc - 1 }); sfx.bubble(); burst(h.x, FL - 6, PCOL[h.pc - 1], 12, 2.6); break; } hazards.push({ type: h.hot ? "burn" : "frost", x: h.x, t: 0 }); sfx.crack(); (h.hot ? sfx.fire : sfx.ice)(); burst(h.x, FL - 6, h.hot ? "#ff9a3a" : "#a8f0ff", 12, 2.6); } break;
    case "burn": case "frost": if (h.t > 10 && h.t < 58 && near(19) && foot > FL - (h.type === "burn" ? 26 : 22)) hurtPlayer(3, h.x); if (h.t > 66) h.dead = true; break;
    case "tongue": { const k = h.t < 9 ? h.t / 9 : h.t < 18 ? 1 : Math.max(0, 1 - (h.t - 18) / 9); h.L = 142 * k; if (h.t < 26 && (x - h.x) * h.d > -6 && (x - h.x) * h.d < h.L + 6 && Math.abs(h.y - y) < p.h / 2 + 3) hurtPlayer(3, h.x); if (h.t > 28) h.dead = true; break; }
    case "shout": if (h.t === 0) { sfx.sonic(); } h.r = 8 + h.t * 2.1; if (Math.abs(Math.hypot(x - h.x, y - h.y) - h.r) < 8 && Math.sin(Math.atan2(y - h.y, x - h.x) * 3 + (h.g = h.g === undefined ? rnd(0, TAU) : h.g)) > 0.05) hurtPlayer(3, h.x); if (h.t > 100) h.dead = true; break;
    case "mimic": if (h.t === 0 && boss) { const b = boss, d = Math.sign(x - b.x - b.w / 2) || 1, q = Math.atan2(y - b.y - 14, x - b.x - b.w / 2); b.face = d; eb({ x: b.x + b.w / 2 + d * 14, y: b.y + 14, r: 5, vx: Math.cos(q) * 2.9, vy: Math.sin(q) * 2.9, kind: "copy", ghost: true, dmg: 2, life: 130 }); sfx.pew(); } if (h.t > 1) h.dead = true; break;
    case "circle": if (h.t === 1) h.y = Math.min(y, FL - 26); if (h.t === 48) { sfx.boom(); shake = 7; } if (h.t >= 48 && h.t < 60 && Math.hypot(x - h.x, y - h.y) < h.r) hurtPlayer(4, h.x); if (h.t > 66) h.dead = true; break;
    case "ray": if (!h.P) { let X = h.x, Y = h.y, q = Math.atan2(y - Y, x - X); const L = roomL(), R = roomR(); let vx = Math.cos(q), vy = Math.sin(q); if (Math.abs(vy) < 0.24) vy = 0.24 * (vy < 0 ? -1 : 1); h.P = [[X, Y]]; for (let i = 0; i < 4; i++) { const tx = vx > 0 ? (R - X) / vx : vx < 0 ? (L - X) / vx : 1e9, ty = vy > 0 ? (FL - Y) / vy : (8 - Y) / vy, t = Math.min(tx, ty); X += vx * t; Y += vy * t; if (tx < ty) vx = -vx; else vy = -vy; h.P.push([X, Y]); } }
      if (h.t === h.tl) { sfx.zap(); shake = 7; } if (h.t >= h.tl && h.t < h.tl + 13) for (let i = 1; i < h.P.length; i++) if (segD(x, y, h.P[i - 1], h.P[i]) < 9) hurtPlayer(4, h.x); if (h.t > h.tl + 18) h.dead = true; break;
    case "leg": if (h.t === 30) { sfx.stomp(); shake = 5; burst(h.x, FL - 2, "#c8a8ff", 7, 2.2, { chunk: true }); } if (h.t >= 28 && h.t < 42 && near(10)) hurtPlayer(4, h.x); if (h.t > 54) h.dead = true; break;
    case "peak": if (h.t === 8) { sfx.crack(); shake = Math.max(shake, 3); } if (h.t >= 10 && h.t < 26 && near(12) && foot > FL - h.h + 5) hurtPlayer(3, h.x); if (h.t > 38) h.dead = true; break;
    case "flag": if (h.t === 44) { sfx.boom(); shake = 7; burst(h.x, FL - 6, "#c8a070", 10, 3, { chunk: true }); } if (h.t >= 44 && h.t < 60 && near(16) && foot > FL - 84) hurtPlayer(4, h.x); if (h.t > 70) h.dead = true; break;
    case "half": { const M2 = (roomL() + roomR()) / 2; if (h.t === 0) sfx.tell(); if (h.t === 64) { sfx.big(); shake = 7; } if (h.t >= 64 && h.t < 77 && (h.s ? x > M2 + 4 : x < M2 - 4)) hurtPlayer(4, x + (h.s ? 8 : -8)); if (h.t > 86) h.dead = true; break; }
    case "brush": { const b = h.b; h.x = b.x + b.w / 2; const q = -2.4 + ease(Math.min(1, h.t / 13)) * 2.9, a = Math.atan2(y - (b.y + 22), (x - h.x) * h.d), r = Math.hypot(x - h.x, y - b.y - 22); if (h.t < 16 && r > 14 && r < 76 && a < q + 0.25 && a > q - 1.3) hurtPlayer(4, h.x); if (h.t === 13) { eb({ x: h.x + h.d * 50, y: FL - 9, r: 7, vx: h.d * 2.4, kind: "ink", wall: true, dmg: 3, life: 90 }); sfx.stomp(); } if (h.t > 26) h.dead = true; break; }
    case "glyph": if (h.t === 30) { eb({ x: h.x, y: -10, r: 8, vy: 2, grav: 0.14, kind: "letter", c: h.c, ink: 1, dmg: 3 }); h.dead = true; } break;
    default: trioHazard(h);
  }
}
function drawIsleHazard(h, x) {
  const t = h.t; if (h.aim3) return;
  switch (h.type) {
    case "flask": if (h.pc) { drawTrioSkill({ kind: "splatb", c: h.pc - 1 }, x, h.y, 1, t); break; } at(x, h.y, t * 0.2, () => { glow(0, 0, 16, h.hot ? "#ff7a2a" : "#6ae0ff", 0.8); blob([[-2.4, -8, 1], [2.4, -8, 1], [2.4, -3], [7, 6, 1], [-7, 6, 1], [-2.4, -3]]); paint("rgba(230,250,255,0.85)", 1.3); poly([[-4.4, 1], [4.4, 1], [6.4, 5.4], [-6.4, 5.4]]); ctx.fillStyle = h.hot ? "#ff6a2a" : "#4fc8ff"; ctx.fill(); }); break;
    case "burn": { const k = Math.min(1, t / 10) * Math.min(1, (66 - t) / 10); glow(x, FL - 12, 34, "#ff6a1f", 0.7 * k); for (let i = -1; i < 2; i++) fx("fire", x + i * 12, FL - 11 * k, (26 + Math.sin(t * 0.5 + i * 2) * 4) * k + 1, { d: i || 1 }); break; }
    case "frost": { const k = Math.min(1, t / 8) * Math.min(1, (66 - t) / 10); glow(x, FL - 10, 30, "#8fe0ff", 0.6 * k); [[-14, 13, -0.3], [-6, 21, -0.1], [3, 26, 0.05], [11, 17, 0.25]].forEach(([o, H, r]) => at(x + o, FL, r, () => { poly([[-4.5, 1], [0, -H * k], [4.5, 1]]); paint(cel(["#ffffff", "#a8e4ff", "#4f9ae0"], -4, -H, 4, 0), 1.3); })); break; }
    case "tongue": { if (h.n) { const L = h.L || 0; if (L > 4) { needleArt(x, h.y, L, h.d); ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, h.y); ctx.quadraticCurveTo(x + h.d * L * 0.4, h.y + 16 + Math.sin(t) * 3, x + h.d * L * 0.86, h.y); ctx.stroke(); } break; } const L = h.L || 0, d = h.d, w = Math.sin(t * 0.6) * 2; ctx.lineCap = "round"; for (const [W, c] of [[9, INK], [6.4, "#ff5a8a"], [2, "#ffb0c8"]]) { ctx.strokeStyle = c; ctx.lineWidth = W; ctx.beginPath(); ctx.moveTo(x, h.y - 8); ctx.quadraticCurveTo(x + d * L * 0.5, h.y - 4 + w, x + d * L, h.y); ctx.stroke(); } disc(x + d * L, h.y, 7, 6); paint(cel(["#ffb0c8", "#ff4a7a", "#a81848"], 0, h.y - 6, 0, h.y + 6), 1.5); break; }
    case "shout": if (h.g !== undefined) { const k = clamp((100 - t) / 24, 0, 1); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, on = Math.sin(a * 3 + h.g) > 0.05; if (!on) continue; const X = x + Math.cos(a) * h.r, Y = h.y + Math.sin(a) * h.r; if (Y > FL) continue; disc(X, Y, 3.4); ctx.fillStyle = rgba(i % 2 ? "#ff6a5a" : "#ffe14a", 0.85 * k); ctx.fill(); } T("HELLO!", x, h.y - h.r * 0.2 - 8, { size: 11, align: "center", color: "#ffe14a", alpha: clamp(1 - t / 40, 0, 1) }); } break;
    case "circle": { const q = Math.min(1, t / 40), on = t >= 48, k = on ? clamp((66 - t) / 14, 0, 1) : 1, y = h.y || FL - 26; ctx.save(); if (on) { glow(x, y, h.r * 1.5, "#c89aff", k); disc(x, y, h.r); ctx.fillStyle = rgba("#e0c8ff", 0.75 * k); ctx.fill(); } else { disc(x, y, h.r); ctx.fillStyle = rgba("#ff5a8a", (frame >> 2) % 2 ? 0.2 : 0.1); ctx.fill(); } ctx.strokeStyle = on ? "#ffffff" : "#ffd34d"; ctx.lineWidth = on ? 3 : 1.6; ctx.beginPath(); ctx.arc(x, y, h.r, -Math.PI / 2, -Math.PI / 2 + q * TAU); ctx.stroke(); if (!on) { const a = -Math.PI / 2 + q * TAU, X = x + Math.cos(a) * h.r, Y = y + Math.sin(a) * h.r, tx = x + Math.cos(a) * h.r / 2 + 0, ty = y - 46; limb(tx, ty, x, y, 1.6, 0.8, "#cfd6f0", 1.2); limb(tx, ty, X, Y, 1.6, 0.8, "#ffc93c", 1.2); disc(tx, ty, 3.4); paint("#a87aff", 1.3); } ctx.restore(); break; }
    case "ray": if (h.P) { const on = t >= h.tl, k = on ? clamp((h.tl + 18 - t) / 8, 0, 1) : 1; ctx.lineJoin = ctx.lineCap = "round"; const line = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); h.P.forEach(([X, Y], i) => i ? ctx.lineTo(X - cam.x, Y) : ctx.moveTo(X - cam.x, Y)); ctx.stroke(); }; if (!on) { ctx.setLineDash([5, 4]); ctx.lineDashOffset = -frame * 1.5; line(1.3, rgba("#ff5a8a", (frame >> 2) % 2 ? 0.95 : 0.5)); ctx.setLineDash([]); h.P.slice(1, 4).forEach(([X, Y]) => { ctx.beginPath(); ctx.arc(X - cam.x, Y, 9, 0, TAU); ctx.strokeStyle = "rgba(255,211,77,0.6)"; ctx.lineWidth = 0.8; ctx.stroke(); }); } else { line(16 * k, rgba("#7a4fff", 0.5)); line(9 * k, "#b8f4ff"); line(4 * k, "#ffffff"); h.P.forEach(([X, Y]) => glow(X - cam.x, Y, 26, "#8ff0ff", k)); } } break;
    case "leg": { const dn = t < 22 ? 0 : t < 30 ? (t - 22) / 8 : t < 44 ? 1 : 1 - (t - 44) / 10; if (t < 28) { disc(x, FL - 1, 4 + t * 0.25, 2.2); ctx.fillStyle = rgba("#ff5a8a", (frame >> 2) % 2 ? 0.8 : 0.4); ctx.fill(); } if (dn > 0) { const Y = -110 + (FL + 110) * dn; limb(x + 26, Y - 170, x + 8, Y - 78, 5, 4.4, "#5a2fb4", 1.6); disc(x + 8, Y - 78, 6); paint("#c8883c", 1.5); limb(x + 8, Y - 78, x, Y - 26, 4.6, 3.4, "#7a4fd8", 1.6); poly([[x - 5, Y - 28], [x + 5, Y - 28], [x, Y + 2]]); paint(cel(["#ffffff", "#c8c0e0", "#6a5a9a"], x - 5, 0, x + 5, 0), 1.4); } break; }
    case "peak": { const k = t < 10 ? 0 : ease(Math.min(1, (t - 10) / 5)) * Math.min(1, (38 - t) / 8); if (t < 10) { disc(x, FL - 1, 8, 2); ctx.fillStyle = rgba("#ffd34d", 0.6); ctx.fill(); } else mountArt(x, FL, 14, h.h * k); break; }
    case "flag": { const k = t < 44 ? 0 : ease(Math.min(1, (t - 44) / 5)) * Math.min(1, (70 - t) / 9); if (t < 46) { ctx.fillStyle = rgba("#ff5a4a", (frame >> 2) % 2 ? 0.26 : 0.1); ctx.fillRect(x - 15, FL - 84, 30, 84); const y = FL - Math.min(1, t / 6) * 26; ctx.fillStyle = INK; ctx.fillRect(x - 1, y, 2.2, FL - y); poly([[x + 1, y], [x + 15, y + 5 + Math.sin(frame * 0.2) * 1.5], [x + 1, y + 11]]); paint("#ff5a4a", 1.2); } if (k > 0) { glow(x, FL - 40, 50, "#ffb04a", 0.6 * k); mountArt(x, FL, 19, 88 * k, 1); } break; }
    case "half": { const L = roomL() - cam.x, M2 = (roomR() - roomL()) / 2, X = h.s ? L + M2 : L; if (t < 64) { ctx.fillStyle = rgba("#ffe9a8", (frame >> 2) % 2 ? 0.26 : 0.12); ctx.fillRect(X, 0, M2, FL); T("!", X + M2 / 2, 70, { size: 30, align: "center", color: "#ffe14a", ink: "#a8143a" }); } else { const k = clamp((86 - t) / 12, 0, 1), g = ctx.createLinearGradient(X, 0, X + M2, 0); g.addColorStop(0, rgba("#fff3c8", 0.6 * k)); g.addColorStop(0.5, rgba("#ffffff", 0.95 * k)); g.addColorStop(1, rgba("#fff3c8", 0.6 * k)); ctx.fillStyle = g; ctx.fillRect(X, 0, M2, FL); } const a = (h.s ? 1 : -1) * Math.min(1, t / 30) * 0.32, cx = L + M2; at(cx, 24, a, () => { rrect(-60, -2.5, 120, 5, 2.5); paint(cel(["#fff3c8", "#e8b84a", "#8a5a20"], 0, -3, 0, 3), 1.5); for (const d of [-1, 1]) at(d * 56, 0, -a, () => { ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, 18); ctx.moveTo(0, 0); ctx.lineTo(11, 18); ctx.stroke(); blob([[-14, 18, 1], [14, 18, 1], [0, 26]]); paint(d === (h.s ? 1 : -1) ? "#ffffff" : "#e8b84a", 1.3); }); }); disc(cx, 24, 5); paint("#8ff0ff", 1.4); break; }
    case "brush": inkArc(x, (h.b.y || 0) + 22, 70, h.d, t / 13, clamp((26 - t) / 10, 0, 1)); break;
    case "glyph": { disc(x, FL - 1, 6 + t * 0.25, 2.4); ctx.fillStyle = rgba("#1a1e42", 0.7); ctx.fill(); ctx.strokeStyle = rgba("#dfe6ff", (frame >> 2) % 2 ? 0.9 : 0.4); ctx.lineWidth = 1; ctx.stroke(); T(h.c, x, FL - 22, { size: 13, align: "center", color: "#dfe6ff", alpha: 0.5 }); break; }
    default: drawTrioHazard(h, x);
  }
}
function mountArt(x, y, w, h, hot) { if (h < 2) return; poly([[x - w, y + 1], [x - w * 0.45, y - h * 0.55], [x - w * 0.2, y - h * 0.5], [x, y - h], [x + w * 0.4, y - h * 0.5], [x + w * 0.6, y - h * 0.56], [x + w, y + 1]]); paint(cel(hot ? ["#ffe0a0", "#c8783a", "#5a2a24"] : ["#c8e89a", "#6a8a4a", "#33402e"], x - w, y - h, x + w, y), 1.5); poly([[x - w * 0.22, y - h * 0.66], [x, y - h], [x + w * 0.28, y - h * 0.66], [x + w * 0.08, y - h * 0.72], [x - w * 0.05, y - h * 0.62]]); ctx.fillStyle = hot ? "#fff3bd" : "#ffffff"; ctx.fill(); }
function inkArc(x, y, R, d, q, k) { // 붓이 지나간 큰 먹 자국
  const e = -2.4 + ease(Math.min(1, q)) * 2.9, s = Math.max(-2.4, e - 1.9), n = 14, P = [], Q = []; if (e - s < 0.05) return; for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n, w = 11 * Math.sin((0.1 + 0.9 * i / n) * 2.4) + 2; P.push([x + d * Math.cos(a) * (R + w * 0.4), y + Math.sin(a) * (R + w * 0.4)]); Q.unshift([x + d * Math.cos(a) * (R - w * 1.5), y + Math.sin(a) * (R - w * 1.5)]); }
  const o = ctx.globalAlpha; ctx.globalAlpha = o * k; poly([...P, ...Q]); paint("#141838", 2, "#e8ecff"); for (let i = 0; i < 5; i++) { const a = s + (e - s) * (0.3 + i * 0.15), r = R + 9 + i % 2 * 5; disc(x + d * Math.cos(a) * r, y + Math.sin(a) * r, 1.6 + i % 3); ctx.fillStyle = "#141838"; ctx.fill(); } if (q < 1.2) isleBrush(x + d * Math.cos(e) * R, y + Math.sin(e) * R, d * (e + 1.2)); ctx.globalAlpha = o;
}
/* 대빵이 쏜 새 탄 */
const ISB = { letter: 1, light: 1, ink: 1, copy: 1 };
function drawIsleShot(b, x, y, r, t) {
  if (b.kind === "letter") { glow(x, y, r * 2.6, b.ink ? "#8a9aff" : "#ff6a5a", 0.6); at(x, y, Math.sin(t * 0.1 + b.x) * 0.25, () => { rrect(-r, -r, r * 2, r * 2, 3); paint(b.ink ? "#141838" : cel(["#ffffff", "#ffe9d8", "#ffb8a0"], 0, -r, 0, r), 1.4, b.ink ? "#e8ecff" : INK); }); T(b.c, x, y - r * 0.78, { size: r * 1.55, align: "center", color: b.ink ? "#ffffff" : "#d8243a", ink: b.ink ? "#141838" : "#ffffff" }); }
  else if (b.kind === "light") { glow(x, y, r * 3.4, "#fff3c8", 0.9); star(x, y, r * 1.5, r * 0.5, 4, t * 0.12); paint("#ffffff", 1, "#e8b84a"); }
  else if (b.kind === "copy") { const c = WEAPONS[player.skill || "buster"].O; glow(x, y, r * 3, c, 0.8); disc(x, y, r * 1.2, r); paint(cel(["#ffffff", c, dark(c, 0.4)], x, y - r, x, y + r), 1.4); }
  else { const d = b.vx < 0 ? -1 : 1, X = q => x + d * r * q, w = Math.sin(t * 0.35) * 1.4; glow(x, y - 4, r * 2.2, "#6a78e0", 0.4); blob([[X(-2.6), y + r + 1, 1], [X(-1.2), y - r * 0.5], [X(0), y - r * 1.9 + w], [X(1.5), y - r * 1.7 + w], [X(2), y - r * 0.6, 1], [X(1), y - r * 0.9], [X(0.7), y], [X(1.8), y + r + 1, 1]]); paint(cel(["#7a88e0", "#2a3068", "#0e1028"], x, y - r * 1.9, x, y + r), 1.6, "#dfe6ff"); for (let i = 0; i < 3; i++) { disc(X(1.6 + i * 0.5), y - r * (1.7 - i * 0.5) + w, 1.8 - i * 0.4); ctx.fillStyle = "#4a58b0"; ctx.fill(); } if (t % 5 === 0) burst(b.x, b.y - 4, "#3a4070", 1, 1.2); }
}
function drawBossFx(b, x) {
  if (b.mirror > 0) { const X = x + b.mface * 19, y = b.y + b.h * 0.46, k = Math.min(1, b.mirror / 14) * (b.mirror < 30 && (frame >> 2) % 2 ? 0.5 : 1); glow(X, y, 34, "#dff0ff", 0.7 * k); disc(X, y, 7, 25); ctx.fillStyle = rgba("#d8ecff", 0.5 * k); ctx.fill(); ctx.strokeStyle = rgba("#ffffff", k); ctx.lineWidth = 1.8; ctx.stroke(); ctx.save(); disc(X, y, 6, 24); ctx.clip(); ctx.fillStyle = rgba("#ffffff", 0.7 * k); ctx.fillRect(X - 8, y - 30 + (frame * 1.4) % 70, 16, 6); ctx.restore(); }
}

/* ============ 새 기술 여섯 가지 ============ */
Object.assign(SKC, { sci: 20, eng: 18, math: 20, soc: 22, moral: 26, kor: 20 });
function isleSkill(w, S, f, mx, gy) {
  const p = player, cx = p.x + 6, base = p.y + p.h;
  switch (w) {
    case "sci": for (const v of [-0.7, 0, 0.7]) S({ kind: "melt", x: mx - 7, y: gy - 7, w: 14, h: 14, vx: f * 4.2, vy: v, dmg: 3, bd: 1.8, ghost: true, life: 84 }); sfx.ice(); break;
    case "eng": for (let i = 0; i < 3; i++) S({ kind: "echo", x: mx - 5, y: gy - 10, w: 12, h: 20, wait: i * 11, vx: f * 4.4, ghost: true, dmg: 2 + i, bd: 1.4 + i * 0.5, c: ["HI", "HEY", "HELLO"][i], life: 70, n: i }); sfx.sonic(); break;
    case "math": S({ kind: "split", x: mx - 10, y: gy - 10, w: 20, h: 20, vx: f * 3.6, vy: 0, n: 0, dmg: 4, bd: 2.4, life: 17 }); sfx.big(); break;
    case "soc": for (let i = 0; i < 6; i++) S({ kind: "peakup", x: cx + f * (26 + i * 25) - 13, y: base - 34 - i * 4, w: 26, h: 34 + i * 4, wait: i * 6 + 1, vx: 0, ghost: true, charged: true, dmg: 4, bd: 2.4, life: 26 }); sfx.rumble(); shake = 6; break;
    case "moral": pBullets = pBullets.filter(b => b.kind !== "mirror"); S({ kind: "mirror", x: cx, y: p.y, w: 16, h: 34, vx: 0, ghost: true, dmg: 2, bd: 1.6, life: 260 }); sfx.ding(); break;
    case "kor": S({ kind: "inkarc", f, x: cx + (f > 0 ? 4 : -78), y: p.y - 40, w: 74, h: 74, vx: 0, ghost: true, charged: true, dmg: 6, bd: 3.6, life: 18 }); sfx.wind(); sfx.big(); break;
  }
}
const ISK = { melt: 1, echo: 1, split: 1, peakup: 1, mirror: 1, inkarc: 1 };
function moveIsleShot(b) {
  const p = player; if (!ISK[b.kind]) return moveTrioShot(b); b.age = (b.age || 0) + 1;
  switch (b.kind) {
    case "melt": if (b.life === 56) { b.x -= 9; b.y -= 9; b.w = b.h = 32; b.vx *= 0.24; b.vy = -0.35; b.gas = 1; b.hits = new Set(); sfx.bubble(); } if (b.gas && b.life % 19 === 0) b.hits = new Set(); b.x += b.vx; b.y += b.vy; return true;
    case "echo": b.x += b.vx; if (b.h < 34 + b.n * 8) { b.h += 1.2; b.y -= 0.6; } return true;
    case "split": b.x += b.vx; b.y += b.vy; if (b.life <= 1 && b.n < 2) { for (const s of [-1, 1]) { const w = b.w * 0.72, q = Math.atan2(b.vy, b.vx) + s * 0.3, v = Math.hypot(b.vx, b.vy) * 1.06; pb({ kind: "split", wk: "math", sk: 1, pierce: true, x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - w / 2, w, h: w, vx: Math.cos(q) * v, vy: Math.sin(q) * v, n: b.n + 1, dmg: 3, bd: 1.8 - b.n * 0.4, life: b.n ? 60 : 15, ghost: b.n > 0 }); } b.dead = true; sfx.pew(); } return true;
    case "peakup": return true;
    case "mirror": b.x = p.x + 6 + p.face * 15 - 8; b.y = p.y + p.h - 32; if (b.life % 24 === 0) b.hits = new Set(); for (const q of eBullets) if (!q.dead && Math.abs(q.x - b.x - 8) < 9 + q.r && Math.abs(q.y - b.y - 17) < 18 + q.r) { q.dead = true; sfx.ding(); shockRing(q.x, q.y, "#ffffff", 16); pb({ kind: "reflect", wk: "moral", sk: 1, x: q.x - 5, y: q.y - 5, w: 10, h: 10, vx: p.face * 5, dmg: 4, bd: 2, ghost: true, life: 60 }); } return true;
    case "inkarc": b.x = p.x + 6 + (b.f > 0 ? 4 : -78); b.y = p.y - 40; return true;
  }
}
function drawIsleSkill(b, x, y, d, t) {
  if (b.wait > 0) return;
  switch (b.kind) {
    case "melt": if (b.gas) { const k = clamp(b.life / 16, 0, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.04; disc(x + Math.cos(a) * 9, y + Math.sin(a) * 8, 8 + Math.sin(t * 0.2 + i) * 1.5); ctx.fillStyle = rgba(i % 2 ? "#ffffff" : "#bff4ec", 0.5 * k); ctx.fill(); } glow(x, y, 26, "#5fe8d8", 0.5 * k); } else { glow(x, y, 18, "#6ae0ff", 0.7); fxAim("ice", x, y, 24, b.vx, b.vy); } break;
    case "echo": { const r = b.h / 2; glow(x, y, r * 1.2, "#ff6a5a", 0.5); ctx.lineCap = "round"; for (let i = 0; i < 3; i++) for (const [w, c] of [[4.4, INK], [2.6, ["#ffffff", "#ffd34d", "#ff5a5a"][i]]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x - d * (6 + i * 6), y, r * (1 - i * 0.16), d > 0 ? -0.9 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke(); } T(b.c, x - d * 14, y - 6, { size: 10 + b.n, align: "center", color: "#ffffff", ink: "#c9252b" }); break; }
    case "split": { const r = b.w / 2; glow(x, y, r * 2.2, "#a87aff", 0.8); at(x, y, t * 0.15, () => { rrect(-r, -r, r * 2, r * 2, 3); paint(cel(["#f0e0ff", "#a87aff", "#4a1fa0"], 0, -r, 0, r), 1.5); ctx.fillStyle = "#fff3bd"; ctx.fillRect(-r, -0.8, r * 2, 1.6); ctx.fillRect(-0.8, -r, 1.6, r * 2); }); T(["1", "1/2", "1/4"][b.n], x, y - 5.5, { size: [13, 10, 8][b.n], align: "center" }); break; }
    case "peakup": mountArt(x, b.y + b.h, 15, b.h * ease(Math.min(1, (26 - b.life) / 5)) * Math.min(1, b.life / 6)); glow(x, y, 24, "#8fe05a", 0.3); break;
    case "mirror": { const k = b.life < 50 && (t >> 2) % 2 ? 0.45 : 1; glow(x, y, 30, "#cfe0ff", 0.6 * k); disc(x, y, 6, 18); ctx.fillStyle = rgba("#d8ecff", 0.6 * k); ctx.fill(); ctx.strokeStyle = rgba("#ffd98a", k); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = rgba("#ffffff", 0.8 * k); ctx.fillRect(x - 3, y - 10 + (t % 26) * 0.6, 6, 2.4); break; }
    case "reflect": glow(x, y, 16, "#fff3c8", 0.9); star(x, y, 8, 3, 4, t * 0.2); paint("#ffffff", 1, "#e8b84a"); break;
    case "inkarc": inkArc(player.x + 6 - cam.x, player.y + 8, 60, b.f, (18 - b.life) / 9, clamp(b.life / 7, 0, 1)); break;
  }
}
Object.assign(SKDRAW, {
  sci: (x, y, r) => { glow(x, y, r * 1.3, "#6ae0ff", 0.7); fx("ice", x - r * 0.2, y + r * 0.1, r * 1.2, { hd: 1 }); disc(x + r * 0.4, y - r * 0.3, r * 0.3); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill(); },
  eng: (x, y, r) => { ctx.lineCap = "round"; [0.35, 0.65, 0.95].forEach((q, i) => { ctx.strokeStyle = ["#ffffff", "#ffd34d", "#ff8a7a"][i]; ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.arc(x - r * 0.4, y, r * q, -0.8, 0.8); ctx.stroke(); }); },
  math: (x, y, r) => { for (const [a, b, s] of [[-0.35, 0, 0.5], [0.35, -0.3, 0.32], [0.35, 0.35, 0.32]]) { rrect(x + a * r - s * r / 1.6, y + b * r - s * r / 1.6, s * r * 1.25, s * r * 1.25, 1); ctx.fillStyle = "#fff3bd"; ctx.fill(); } },
  soc: (x, y, r) => { mountArt(x - r * 0.25, y + r * 0.6, r * 0.6, r * 1.2); mountArt(x + r * 0.4, y + r * 0.6, r * 0.42, r * 0.8); },
  moral: (x, y, r) => { disc(x, y, r * 0.42, r * 0.7); paint("#e8f4ff", r * 0.12, "#ffd34d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(x - r * 0.2, y - r * 0.3, r * 0.4, r * 0.14); },
  kor: (x, y, r) => { ctx.lineCap = "round"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = r * 0.3; ctx.beginPath(); ctx.arc(x - r * 0.1, y + r * 0.2, r * 0.6, -2.5, 0.3); ctx.stroke(); },
});
Object.assign(SKDEMO, {
  sci: (x, y, W, t) => { const q = t % 80, X = x + Math.min(q, 34) * W / 48; if (q < 34) for (const v of [-14, 0, 14]) { glow(X, y - 6 + v * q / 34, 12, "#6ae0ff", 0.7); fx("ice", X, y - 6 + v * q / 34, 22, { hd: 1 }); } else for (const v of [-14, 0, 14]) drawIsleSkill({ kind: "melt", gas: 1, life: 80 - q }, X + (q - 34) * 0.5, y - 6 + v, 1, t); },
  eng: (x, y, W, t) => { const q = t % 80; for (let i = 0; i < 3; i++) { const k = q - i * 14; if (k > 0 && k < 52) drawIsleSkill({ kind: "echo", h: 20 + k * 0.4 + i * 4, n: i, c: ["HI", "HEY", "HELLO"][i] }, x + k * W / 52, y - 6, 1, t); } },
  math: (x, y, W, t) => { const q = t % 80, X = x + q * W / 76, n = q < 26 ? 0 : q < 48 ? 1 : 2, l = n === 0 ? [0] : n === 1 ? [-1, 1] : [-1.5, -0.5, 0.5, 1.5]; for (const k of l) drawIsleSkill({ kind: "split", w: [22, 16, 11][n], n }, X, y - 6 + k * (n === 1 ? (q - 26) * 0.6 : 12 + (q - 48) * 0.5), 1, t); },
  soc: (x, y, W, t) => { const q = t % 80; for (let i = 0; i < 6; i++) { const k = q - i * 7; if (k > 0 && k < 30) mountArt(x + 14 + i * W / 6, y + 14, 15, (34 + i * 3) * Math.min(1, k / 5) * Math.min(1, (30 - k) / 6)); } },
  moral: (x, y, W, t) => { const q = t % 80; drawIsleSkill({ kind: "mirror", life: 99 }, x + 4, y - 6, 1, t); if (q < 34) { disc(x + W - q * (W - 12) / 34, y - 6, 5); paint("#ff5a5a", 1.2); } else drawIsleSkill({ kind: "reflect" }, x + 12 + (q - 34) * (W - 12) / 46, y - 6, 1, t); },
  kor: (x, y, W, t) => { const q = t % 80; if (q < 36) inkArc(x + 10, y + 2, 46, 1, q / 14, clamp((36 - q) / 12, 0, 1)); },
});
for (const w of ["sci", "eng", "math", "soc", "moral", "kor"]) SKFX[w] = ["ring", 0];
