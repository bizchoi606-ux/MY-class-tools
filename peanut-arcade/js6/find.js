"use strict";
/* ───── 땅콩을 찾아라 ─────
   옷차림(모자·색·안경·윗옷·손에 든 것)을 섞어 땅콩 마을 사람을 만든다. 닮은꼴은 찾을 친구와 딱 한 가지만 다르다 */
{
  const COL = ["#ff5a4e", "#ffd23f", "#25c9ba", "#2f7de1", "#9a72e0", "#fff8e7"], SKIN = ["#f0c078", "#c4853a"], HAT = ["none", "cap", "straw", "cone", "bow", "crown"], TOP = ["plain", "stripe", "dot", "sash"], EYE = ["none", "round", "dark"], HAND = ["none", "flag", "ice", "ball", "wand"];
  const cache = new Map(), id = o => [o.skin, o.hat, "none crown straw".includes(o.hat) ? 0 : o.hc, o.eye, o.top, o.tc, o.hand].join();
  const some = () => ({skin: ri(0, 1), hat: pick(HAT), hc: ri(0, 5), eye: pick(EYE), top: pick(TOP), tc: ri(0, 5), hand: pick(HAND)});
  /* 20×24 점짜리 사람 */
  function pic(o) {
    const k = id(o); if (cache.has(k)) return cache.get(k); if (cache.size > 900) cache.clear(); const v = document.createElement("canvas"); v.width = 20; v.height = 24; const c = v.getContext("2d"), r = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }, s = SKIN[o.skin], q = COL[o.tc], w = o.tc === 5 ? "#2f7de1" : "#fff8e7", h = COL[o.hc];
    r(5, 5, 8, 1, INK); r(4, 6, 10, 7, INK); r(5, 6, 8, 6, s); r(3, 13, 12, 8, INK); r(4, 12, 10, 1, INK); r(4, 13, 10, 5, q); r(4, 18, 10, 2, o.skin ? "#5f3620" : "#96603a"); r(5, 21, 3, 2, INK); r(10, 21, 3, 2, INK);
    if (o.top === "stripe") { r(4, 14, 10, 1, w); r(4, 16, 10, 1, w); } if (o.top === "dot") for (const [x, y] of [[5, 14], [8, 14], [11, 14], [6, 16], [9, 16], [12, 16]]) r(x, y, 1, 1, w); if (o.top === "sash") for (let i = 0; i < 5; i++) r(4 + i * 2, 13 + i, 2, 1, w);
    r(6, 9, 1, 2, INK); r(11, 9, 1, 2, INK); r(8, 11, 2, 1, "#c2323a"); if (o.eye === "round") { r(5, 8, 3, 1, INK); r(5, 11, 3, 1, INK); r(10, 8, 3, 1, INK); r(10, 11, 3, 1, INK); r(8, 9, 2, 1, INK); for (const x of [5, 7, 10, 12]) r(x, 9, 1, 2, "#fff"); } if (o.eye === "dark") { r(5, 8, 8, 1, INK); r(5, 9, 3, 2, INK); r(10, 9, 3, 2, INK); r(6, 9, 1, 1, "#7b88a3"); r(11, 9, 1, 1, "#7b88a3"); }
    if (o.hat === "cap") { r(4, 2, 10, 5, INK); r(5, 3, 8, 3, h); r(10, 6, 7, 1, INK); r(12, 5, 4, 1, h); } if (o.hat === "straw") { r(5, 1, 8, 4, INK); r(6, 2, 6, 3, "#ffe27a"); r(6, 4, 6, 1, "#c2323a"); r(1, 5, 16, 2, INK); r(2, 5, 14, 1, "#ffe27a"); } if (o.hat === "cone") { for (let i = 0; i < 6; i++) { r(8 - (i >> 1), i, 2 + (i >> 1) * 2, 1, h); r(7 - (i >> 1), i, 1, 1, INK); r(10 + (i >> 1), i, 1, 1, INK); } r(4, 6, 10, 1, INK); }
    if (o.hat === "bow") { r(4, 1, 4, 5, INK); r(10, 1, 4, 5, INK); r(8, 2, 2, 3, INK); r(5, 2, 2, 3, h); r(11, 2, 2, 3, h); r(8, 3, 2, 1, h); } if (o.hat === "crown") { r(4, 2, 10, 5, INK); r(5, 4, 8, 2, "#ffd23f"); for (const x of [5, 8, 9, 12]) r(x, 3, 1, 1, "#ffd23f"); c.clearRect(6, 2, 2, 1); c.clearRect(10, 2, 2, 1); } if (o.hat === "none") { r(8, 3, 1, 2, "#2f8a3a"); r(9, 2, 2, 2, "#6fcf52"); }
    if (o.hand !== "none") r(15, 14, 2, 2, s); if (o.hand === "flag") { r(16, 5, 1, 13, INK); r(17, 5, 3, 4, "#ff5a4e"); } if (o.hand === "ice") { r(16, 11, 2, 4, "#c4853a"); r(15, 8, 4, 3, "#ff9ec1"); r(16, 7, 2, 1, "#ff9ec1"); } if (o.hand === "ball") { r(17, 8, 1, 7, INK); r(15, 2, 5, 6, INK); r(16, 3, 3, 4, "#6fcf52"); r(16, 3, 1, 1, "#fff"); } if (o.hand === "wand") { r(17, 9, 1, 8, "#96603a"); r(16, 6, 3, 3, "#ffd23f"); r(17, 5, 1, 5, "#ffd23f"); r(15, 7, 5, 1, "#ffd23f"); }
    cache.set(k, v); return v;
  }
  const man = (c, o, x, y, k) => { c.imageSmoothingEnabled = false; c.drawImage(pic(o), Math.round(x - 9 * k), Math.round(y - 23 * k), 20 * k, 24 * k); };
  /* 한 가지만 바꾼 닮은꼴 */
  const twin = t => { const o = {...t}, f = pick(["hat", "eye", "top", "tc", "hand", ...("none crown straw".includes(t.hat) ? [] : ["hc"])]), L = {hat: HAT, eye: EYE, top: TOP, hand: HAND, tc: [0, 1, 2, 3, 4, 5], hc: [0, 1, 2, 3, 4, 5]}[f]; o[f] = pick(L.filter(v => v !== t[f])); return o; };
  const LAND = [["#f7dc9a", "#eccb80", "palm"], ["#a7dd8f", "#8fcb78", "rock"], ["#ffb199", "#f79c84", "box"], ["#cfeaf6", "#b7dcee", "rock"], ["#cbb5f5", "#b99fea", "balloon"]], TOPH = 92;

  game({id: "find", kind: 1, name: "땅콩을 찾아라", how: "위에 나온 친구를 북적이는 땅콩 마을에서 찾아요. 옷차림이 한 가지만 다른 닮은꼴을 조심해요. 틀리면 4초가 줄어요. 90초예요.", keys: "방향키로 돋보기를 옮기고 스페이스", fmt: v => v + "명", size: (w, h) => h > w ? [360, 560] : [640, 460],
    icon(c) { box(c, 0, 0, 96, 56, "#f7dc9a"); const L = [[12, 26, 1, "cap", 0, 0, 1], [34, 24, 0, "cone", 2, 3, 2], [58, 25, 1, "straw", 0, 4, 0], [82, 26, 0, "bow", 4, 1, 3], [22, 52, 0, "crown", 0, 2, 1], [70, 53, 1, "none", 0, 0, 2]]; for (const [x, y, s, hat, hc, tc, t] of L) man(c, {skin: s, hat, hc, eye: "none", top: TOP[t], tc, hand: "none"}, x, y, 1); disc(c, 46, 34, 17, "#fff", 3); man(c, {skin: 0, hat: "cap", hc: 3, eye: "round", top: "stripe", tc: 0, hand: "none"}, 46, 47, 1.2); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(58, 46); c.lineTo(68, 55); c.stroke(); },
    start(A) {
      const W = A.W, H = A.H, st_ = {ok: 0, no: 0, miss: []}; A.stat = st_; let n = 0, left = 90, T = 0, tgt, all = [], st = "look", t = 0, no = null, over_ = false, cx = W / 2, cy = (TOPH + H) / 2, cur = false; const K = new Set();
      const show = () => A.hud(n + "명", Math.ceil(Math.max(0, left)) + "초");
      function stage() {
        tgt = some(); const me = id(tgt).slice(1), N = Math.min(190, (46 + n * 13) * W * (H - TOPH) / 200000 + 6) | 0, M = Math.min(18, n < 1 ? 1 : 2 + n), L = []; st = "look"; t = 0; no = null;
        /* 고르게 흩어지도록 칸마다 한 명씩, 조금씩 비켜 세운다 */
        const cols = Math.max(4, Math.round(Math.sqrt(N * W / (H - TOPH)) * 1.05)), rows = Math.ceil(N / cols), sw = (W - 30) / cols, sh = (H - TOPH - 50) / rows, spot = Array.from({length: cols * rows}, (_, i) => i).sort(() => Math.random() - .5);
        const at = i => [15 + (i % cols + .5 + rnd(-.32, .32)) * sw, TOPH + 46 + ((i / cols | 0) + .5 + rnd(-.32, .32)) * sh];
        spot.slice(0, N).forEach((q, i) => { let o = tgt; if (i) { do o = i <= M ? twin(tgt) : some(); while (id(o).slice(1) === me); } const [x, y] = at(q); L.push({o, x, y, p: rnd(0, 6), me: !i}); });
        const me_ = L[0]; for (let i = 0; i < Math.min(9, 4 + (n >> 1)); i++) L.push({prop: LAND[n % LAND.length][2], x: rnd(20, W - 20), y: rnd(TOPH + 60, H - 4), s: rnd(44, 62)});
        /* 찾을 친구가 다른 사람이나 물건에 너무 가려지지 않게 비켜 세운다 */
        const free = q => { const gap = q.prop ? q.s / 2 + 12 : n < 4 ? 24 : 18; if (q !== me_ && q.y >= me_.y - 1 && q.y - me_.y < (q.prop ? q.s + 6 : 42) && Math.abs(q.x - me_.x) < gap) { const d = q.x < me_.x ? -1 : 1; q.x = me_.x + d * gap; if (q.x < 12 || q.x > W - 12) q.x = me_.x - d * gap; } }; L.forEach(free); all = L.sort((a, b) => a.y - b.y);
      }
      stage(); show();
      const look = (x, y) => {
        if (over_ || st !== "look" || t < .25 || y < TOPH) return; const g = all.find(q => q.me); if (Math.abs(x - g.x) < 21 && y > g.y - 50 && y < g.y + 8) { st = "got"; t = 0; n++; st_.ok++; sfx.great(); fx.burst(g.x, g.y - 22, "#ffd23f", 16); fx.pop("찾았다!", clamp(g.x, 60, W - 60), Math.max(TOPH + 30, g.y - 60), "#ffd23f", 28); show(); return; }
        left -= 4; st_.no++; no = {x, y, t: .6}; sfx.bad(); fx.shake(4); fx.pop("−4초", clamp(x, 40, W - 40), y - 20, "#ff8a80", 24); show();
      };
      return {
        update(dt) {
          T += dt; t += dt; if (no && (no.t -= dt) < 0) no = null; const v = 260 * dt; if (K.has("ArrowLeft")) cx -= v; if (K.has("ArrowRight")) cx += v; if (K.has("ArrowUp")) cy -= v; if (K.has("ArrowDown")) cy += v; cx = clamp(cx, 8, W - 8); cy = clamp(cy, TOPH + 8, H - 8); if (over_) return;
          if (st === "got") { if (t > 1) stage(); return; } left -= dt; show(); if (left <= 0) { over_ = true; st = "end"; t = 0; A.end(n, n ? "" : "모자, 옷 색깔, 손에 든 것을 차례로 견주어 봐요."); }
        },
        draw(c) {
          const [g1, g2] = LAND[(st === "got" ? n - 1 : n) % LAND.length]; box(c, 0, 0, W, H, g1); for (let i = 0; i < 46; i++) box(c, (i * 137) % W, TOPH + (i * 89) % (H - TOPH), 14, 4, g2);
          for (const q of all) { const b = RM ? 0 : Math.abs(Math.sin(T * 3 + q.p)) * 2; if (q.prop) spr(c, q.prop, q.x, q.y - q.s / 2, q.s); else man(c, q.o, q.x, q.y - b, 2); }
          const g = all.find(q => q.me); if (st !== "look") { const r = 34 + Math.max(0, .4 - t) * 500; c.save(); c.beginPath(); c.rect(0, TOPH, W, H - TOPH); c.arc(g.x, g.y - 23, r, 0, 7, true); c.fillStyle = "rgba(42,27,46,.6)"; c.fill(); c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.beginPath(); c.arc(g.x, g.y - 23, r, 0, 7); c.stroke(); c.restore(); }
          /* 오래 못 찾으면 어디쯤인지 넌지시 알려 준다 */
          else if (t > 14) { const a = Math.min(.5, (t - 14) * .1), x = clamp(g.x + Math.sin(g.p * 9) * 50, 80, W - 80), y = clamp(g.y - 20 + Math.cos(g.p * 9) * 40, TOPH + 80, H - 80); c.globalAlpha = a + Math.sin(T * 4) * .08; c.strokeStyle = "#fff"; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.arc(x, y, 86, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
          if (no) { c.strokeStyle = "#ff5a4e"; c.lineWidth = 7; c.beginPath(); c.moveTo(no.x - 14, no.y - 14); c.lineTo(no.x + 14, no.y + 14); c.moveTo(no.x + 14, no.y - 14); c.lineTo(no.x - 14, no.y + 14); c.stroke(); }
          if (cur && st === "look") { c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, 22, 0, 7); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 4; c.stroke(); }
          box(c, 0, 0, W, TOPH, INK); const mx = W / 2 - 86; box(c, mx - 42, 5, 84, 82, PAPER); man(c, tgt, mx, 82, 3); txt(c, "이 친구를 찾아요", mx + 142, 34, 22, "#fff"); txt(c, st === "look" && t > 14 ? "점선 안을 살펴봐요" : `${all.filter(q => q.o).length}명 가운데 1명`, mx + 142, 64, 17, "#ffd23f");
        },
        down(x, y) { cur = false; look(x, y); }, key(k) { if (/^Arrow/.test(k)) { K.add(k); cur = true; } if (k === "Space" || k === "Enter") { cur = true; look(cx, cy + 14); } }, keyup(k) { K.delete(k); }, resume() { K.clear(); }, bank: () => n
      };
    }});
}
