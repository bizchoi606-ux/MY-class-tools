"use strict";
/* ───── 꾸미기·키우기에서 함께 쓰는 것 ─────
   LIFE 이 기기에만 남는 것: cash 디저트 가게에서 번 돈, deco 산 가게 장식, pet 키우는 친구, dex 다 자란 친구 도감, room 내 방, me 운세 씨앗
   free: true 인 게임은 점수와 별이 없고, 보고서의 별 계산에도 들어가지 않는다 */
const KEY_LIFE = "peanut-arcade:life";
const LIFE = (() => {
  const S = {}, fresh = () => ({cash: 0, deco: [], pet: null, dex: {}, room: {own: [], put: [{i: "bed", x: 92, y: 236, f: 0}, {i: "win", x: 250, y: 78, f: 0}], wall: "w0", floor: "f0"}, me: ri(1, 1e9)});
  const O = v => v && typeof v === "object" && !Array.isArray(v), str = a => Array.isArray(a) ? a.filter(s => typeof s === "string") : [];
  Object.assign(S, fresh());
  try { const d = JSON.parse(localStorage.getItem(KEY_LIFE)); if (O(d)) {
    if (isFinite(d.cash)) S.cash = clamp(Math.round(+d.cash), 0, 1e8); S.deco = str(d.deco); if (Number.isInteger(d.me)) S.me = d.me; if (O(d.dex)) for (const k in d.dex) if (typeof d.dex[k] === "string") S.dex[k] = d.dex[k].slice(0, 8);
    const p = d.pet; if (O(p) && typeof p.sp === "string" && typeof p.name === "string" && ["st", "g", "full", "joy", "clean", "t"].every(k => typeof p[k] === "number" && isFinite(p[k]))) S.pet = p;
    const r = d.room; if (O(r)) S.room = {own: str(r.own), put: (Array.isArray(r.put) ? r.put : []).filter(o => O(o) && typeof o.i === "string" && isFinite(o.x) && isFinite(o.y)).slice(0, 80), wall: String(r.wall), floor: String(r.floor)};
  } } catch (e) {}
  const def = (k, v) => Object.defineProperty(S, k, {value: v, enumerable: false});
  def("save", () => { try { localStorage.setItem(KEY_LIFE, JSON.stringify(S)); } catch (e) {} });
  def("clear", () => { Object.assign(S, fresh()); try { localStorage.removeItem(KEY_LIFE); } catch (e) {} });
  return S;
})();
/* 오락실 전체에서 모은 별. 내 방에서 쓴다 */
const starsAll = () => GAMES.reduce((a, d) => a + (d.duo || d.free ? 0 : starsOf(d, DB.best[d.id])), 0);
const won = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",") + "원";

/* 캔버스 위 단추. 그릴 때마다 자리를 새로 적고, 누르거나 방향키로 골라 엔터를 치면 단추 이름을 돌려준다 */
function gui() {
  let hot = [], cur = null, press = null, pt = 0;
  return {
    begin() { hot = []; }, tick(dt) { pt -= dt; if (pt < 0) press = null; }, area(id, x, y, w, h) { hot.push({id, x, y, w, h}); },
    ring(c) { const q = hot.find(q => q.id === cur); if (!q) return; c.strokeStyle = PAPER; c.lineWidth = 7; c.strokeRect(q.x - 2, q.y - 2, q.w + 4, q.h + 4); c.strokeStyle = "#2f7de1"; c.lineWidth = 4; c.strokeRect(q.x - 2, q.y - 2, q.w + 4, q.h + 4); },
    btn(c, id, x, y, w, h, t, o = {}) { const d = press === id && !o.off ? 3 : 0; if (o.off) c.globalAlpha = .45; else hot.push({id, x, y, w, h}); if (!d) box(c, x, y + 4, w, h, INK); box(c, x, y + d, w, h, o.c || PAPER, 3); if (t) { const s = o.s || 17; c.font = `${s}px Gal`; const m = c.measureText(t).width; txt(c, t, x + w / 2, y + d + h / 2 + 1 + (o.dy || 0), m > w - 12 ? s * (w - 12) / m : s, o.ink || INK); } c.globalAlpha = 1; return d; },
    hit(x, y) { cur = null; for (let i = hot.length - 1; i >= 0; i--) { const q = hot[i]; if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) { press = q.id; pt = .12; return q.id; } } return null; },
    key(k) {
      if (k === "Enter" || k === "NumpadEnter" || k === "Space") { if (cur != null && hot.some(q => q.id === cur)) { press = cur; pt = .12; return cur; } return null; }
      const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k]; if (!d || !hot.length) return null; const a = hot.find(q => q.id === cur); if (!a) { cur = hot[0].id; return null; }
      const X = a.x + a.w / 2, Y = a.y + a.h / 2; let b = null, m = 1e9; for (const q of hot) { const x = q.x + q.w / 2 - X, y = q.y + q.h / 2 - Y, p = x * d[0] + y * d[1], s = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (q !== a && p > 4 && p + s * 2 < m) { m = p + s * 2; b = q; } } if (b) { cur = b.id; sfx.tap(); } return null;
    }
  };
}

/* 네모로 그린 작은 도트 그림. f(r) 안에서 r(x, y, 너비, 높이, 색글자). 테두리는 저절로 두른다 */
function pix(w, h, f) {
  const c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; const x = c.getContext("2d", {willReadFrequently: true}); f((a, b, m, n, k) => { x.fillStyle = PAL[k] || k; x.fillRect(a + 1, b + 1, m, n); });
  const d = x.getImageData(0, 0, w + 2, h + 2).data, on = (i, j) => i >= 0 && j >= 0 && i < w + 2 && j < h + 2 && d[(j * (w + 2) + i) * 4 + 3] > 0; x.fillStyle = INK; for (let j = 0; j < h + 2; j++) for (let i = 0; i < w + 2; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) x.fillRect(i, j, 1, 1); return c;
}
/* 바닥 가운데(x, y)에 세우기, 가운데에 놓기 */
const stand = (c, p, x, y, k, flip) => { c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(p, -p.width * k / 2, -p.height * k, p.width * k, p.height * k); c.restore(); };
const lay = (c, p, x, y, k) => stand(c, p, x, y + p.height * k / 2, k);

/* 바다 친구들 */
{
  const sym = l => l.map(r => r + [...r].reverse().join("")), add = (n, a) => { ART[n] = a; const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d"); a.forEach((row, j) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } })); SPR[n] = c; };
  add("octo0", swap("octo", {2: "....krrrrrrk....", 3: "...krrrrrrrrk..."}));
  add("penguin", sym(["........", ".....kkk", "....kBBB", "...kBBBB", "...kBwwB", "...kwwww", "...kwkww", "...kqwwo", "..kBwwwo", ".kBBwwww", ".kBkwwww", ".kBkwwww", "..kkwwww", "...kwwww", "...kookk", "....kk.."]));
  add("jelly", sym(["........", ".....kkk", "...kkvvv", "..kvvwvv", "..kvwvvv", ".kvvvvvv", ".kvvkvvv", ".kvvkvvk", ".kvqvvvv", ".kVVVVVV", "..kkkkkk", "..kv.kv.", "...kv.kv", "..kv.kv.", "..k...k.", "........"]));
  add("puffer", sym(["........", "...k..kk", "....kkyy", "..kkyyyy", "...kyyyy", ".kkyyyyy", "..kywkyy", ".kokkkyy", ".kokqyyk", "..kwwwww", ".kkwwwww", "...kwwww", "...kkwww", "..k..kkk", "........", "........"]));
  add("seal", sym(["........", "........", "....kkkk", "...kssss", "..ksssss", "..ksskss", "..ksskss", "..kqsswk", "..kssssw", "...kssss", "..ksssww", ".kssswww", "kSksswww", "kSSkssww", ".kkkkkkk", "........"]));
  add("turtle", sym(["........", ".....kkk", "....kggg", "....kgkg", "....kqgg", "..kkkkkk", ".kgkpnpp", "kggknppn", "kgkppnnn", ".kkpnppp", "..kpnppp", "..knpnnn", ".kgkkppp", ".kggkkkk", "..kkk...", "........"]));
  add("whale", ["......c.c.......", ".......c........", ".......c........", "....kkkkkk......", "..kkbbbbbbkk....", ".kbbbbbbbbbbk.kk", "kbbbbbbbbbbbbkbk", "kbkbbbbbbbbbbbbk", "kbkbbbbbbbbbbbk.", "kqbbbbbbbbbbbk..", "kwwwwwwwbbbbk...", ".kwwwwwwwbbk....", "..kkwwwwkkk.....", "....kkkk........", "................", "................"]);
  add("horse", ["......kkkk......", ".....koooyk.....", "....kooooook....", "..kkookooook....", ".koooooooooyk...", "..kkkkoooook....", "......koooyk....", ".....koooookk...", "....kyyooookYk..", "....kyyyoookYk..", "....kyyooookk...", ".....koooook....", "......koook.....", "...kk.kook......", "...kokkook......", "....kkkkk......."]);
}
/* fav 가장 좋아하는 먹이(FOOD의 순서), c 알 색 */
const PETS = {fish: {n: "흰동가리", fav: 0, c: "#ff9a3c"}, octo0: {n: "문어", fav: 2, c: "#ff5a4e"}, crab: {n: "꽃게", fav: 1, c: "#ff8f7a"}, gull: {n: "갈매기", fav: 3, c: "#fff8e7"}, shark: {n: "아기 상어", fav: 3, c: "#7b88a3"}, turtle: {n: "거북", fav: 1, c: "#6fcf52"}, whale: {n: "고래", fav: 0, c: "#2f7de1"}, penguin: {n: "펭귄", fav: 2, c: "#1c4fa0"}, jelly: {n: "해파리", fav: 1, c: "#9a72e0"}, puffer: {n: "복어", fav: 0, c: "#ffd23f"}, seal: {n: "물범", fav: 2, c: "#c6d0e0"}, horse: {n: "해마", fav: 3, c: "#ffc55c"}};
Object.setPrototypeOf(PETS, null); // 망가진 저장 값에 든 이상한 이름이 걸리지 않게
const SHADE = {}; for (const n in PETS) { const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d"); x.drawImage(SPR[n], 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#b9a88f"; x.fillRect(0, 0, 16, 16); SHADE[n] = c; }
