/* ───────── 도트 그림: 모든 그림은 코드로 그립니다 ───────── */
const INK = '#2a1f3d';
function tone(hex, k) {           // k<0 어둡게, k>0 밝게
  const n = parseInt(hex.slice(1), 16), to = k < 0 ? [38, 22, 66] : [255, 250, 225], a = Math.abs(k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  g(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  m(x, y, w, h, c) { return this.r(x, y, w, h, c).r(this.w - x - w, y, w, h, c); }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) this.p(x, y, c); return this; }
  ball(cx, cy, rx, ry, c) { return this.e(cx, cy, rx, ry, tone(c, -.28)).e(cx - rx * .08, cy - ry * .1, rx * .9, ry * .88, c).e(cx - rx * .3, cy - ry * .38, rx * .42, ry * .32, tone(c, .3)); }
  l(x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this; }
  s(x, y, rows, pal) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) this.p(x + i, y + j, pal[ch]); })); return this; }
  put(o, x, y) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.d[j * o.w + i]; if (c) this.p(x + i, y + j, c); } return this; }
  out(c = INK) { const src = this.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y * this.w + x]; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!src[y * this.w + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.d[y * this.w + x] = c; return this; }
  cv() { if (this._c) return this._c; const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d'); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const k = this.d[j * this.w + i]; if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); } } return this._c = c; }
}

/* 캐릭터 */
const SKINS = ['#ffdcc0', '#f6c49a', '#d99a6c', '#a56a45'];
const HAIRS = ['#3a2a35', '#7a4a2e', '#c97b3a', '#f2c14e', '#e2604f', '#ec8fb5', '#5a8fd6', '#8b6cc9'];
const CLOTHS = ['#d9483b', '#3f7fc4', '#4aa564', '#f0a92e', '#8a5cc0', '#e57fa8', '#3fa7a3', '#6b5a7a'];
const HAIR_NAMES = ['단정한 머리', '뾰족 머리', '단발', '긴 생머리', '양 갈래', '곱슬머리', '똥머리', '옆 가르마'];

function pet(id) {
  const P = new Px(16, 16);
  if (id === 'slime') P.ball(8, 11, 6, 4.5, '#5cc98b').r(5, 10, 1, 2, INK).r(10, 10, 1, 2, INK);
  if (id === 'chick') P.ball(8, 10, 5, 5, '#ffd54a').r(5, 8, 1, 2, INK).r(10, 8, 1, 2, INK).r(7, 10, 2, 1, '#f08030').r(6, 15, 1, 1, '#f08030').r(9, 15, 1, 1, '#f08030').r(8, 4, 1, 1, '#ffd54a');
  if (id === 'kitty') P.ball(8, 10, 5, 4, '#4a4058').r(3, 4, 2, 3, '#4a4058').r(11, 4, 2, 3, '#4a4058').r(5, 9, 2, 2, '#ffe27a').r(9, 9, 2, 2, '#ffe27a').r(5, 9, 1, 2, INK).r(10, 9, 1, 2, INK).r(5, 13, 6, 2, '#4a4058').l(13, 13, 14, 9, '#4a4058');
  if (id === 'fox') P.ball(8, 9, 5, 4, '#ee8a3c').r(3, 3, 2, 4, '#ee8a3c').r(11, 3, 2, 4, '#ee8a3c').r(6, 10, 4, 3, '#fff6e6').r(5, 8, 1, 2, INK).r(10, 8, 1, 2, INK).r(7, 10, 2, 1, INK).r(5, 13, 6, 2, '#ee8a3c').e(13.5, 11, 1.8, 3, '#fff6e6');
  if (id === 'ghost') P.ball(8, 7, 5, 5.5, '#e9e6ff').r(3, 7, 10, 5, '#e9e6ff').r(3, 12, 2, 2, '#e9e6ff').r(7, 12, 2, 2, '#e9e6ff').r(11, 12, 2, 2, '#e9e6ff').r(5, 6, 2, 2, INK).r(9, 6, 2, 2, INK).r(4, 9, 1, 1, '#ffa8b8').r(11, 9, 1, 1, '#ffa8b8');
  if (id === 'dragon') P.ball(8, 7, 5, 4, '#e2604f').r(4, 2, 1, 2, '#ffe9a8').r(11, 2, 1, 2, '#ffe9a8').r(5, 11, 6, 4, '#e2604f').r(6, 11, 4, 4, '#ffd98a').r(5, 6, 1, 2, INK).r(10, 6, 1, 2, INK).r(1, 9, 3, 3, '#b83a4a').r(12, 9, 3, 3, '#b83a4a').r(7, 9, 1, 1, INK).r(9, 9, 1, 1, INK);
  return P.out();
}

function hero(f, step = 0) {
  const look = f.look || {}, gear = f.gear || {}, job = f.job;
  const skin = SKINS[look.skin || 0], sk2 = tone(skin, -.18), hc = HAIRS[look.hc || 0], h2 = tone(hc, -.3), h3 = tone(hc, .3), cl = CLOTHS[look.cloth || 0], c2 = tone(cl, -.3), c3 = tone(cl, .25);
  const P = new Px(36, 38), st = look.hair || 0, back = gear['등'], hat = gear['머리'];
  /* 등 */
  const cape = { capeR: '#d9483b', capeB: '#2f86b8', capeS: '#3b3570' }[back];
  if (cape) { P.r(11, 22, 14, 11, cape).r(10, 25, 16, 9, cape).r(10, 33, 16, 1, tone(cape, -.3)); if (back === 'capeS') [[11, 27], [24, 25], [23, 30], [10, 31]].forEach(([x, y]) => P.p(x, y, '#ffe27a')); }
  if (back === 'bag') P.r(10, 22, 16, 9, '#9a6238').r(10, 22, 16, 2, '#bf8350');
  if (back === 'wingF') P.m(3, 17, 7, 6, '#a8e8e0').m(4, 16, 4, 1, '#a8e8e0').m(5, 23, 6, 5, '#7fd0d8').m(5, 18, 3, 3, '#e6fffa');
  if (back === 'wingA') P.m(2, 16, 8, 5, '#fffaf0').m(1, 14, 4, 5, '#fffaf0').m(4, 21, 7, 4, '#e4e0f4').m(6, 25, 5, 2, '#cfc8e8');
  /* 뒷머리 */
  if (st === 3) P.r(9, 14, 18, 14, h2);
  if (st === 2) P.r(9, 14, 18, 8, h2);
  if (st === 4) P.m(5, 14, 4, 11, hc).m(5, 23, 4, 2, h2).m(8, 13, 2, 2, '#ffd54a');
  if (st === 6) P.ball(18, 5, 4, 3.5, hc);
  /* 다리 */
  const a = step === 1 ? 1 : 0, b = step === 2 ? 1 : 0, pants = tone(c2, -.25), boot = '#5d3b2e';
  P.r(14, 31 - a, 3, 4, pants).r(19, 31 - b, 3, 4, pants).r(13, 34 - a, 4, 2, boot).r(19, 34 - b, 4, 2, boot);
  /* 몸 */
  P.r(13, 23, 10, 8, cl).r(21, 23, 2, 8, c2).r(14, 24, 2, 3, c3).r(13, 30, 10, 1, c2);
  P.m(11, 23, 2, 5, c2).m(11, 28, 2, 2, skin);
  if (job === '기사') P.r(13, 23, 10, 5, '#c9d2e0').r(21, 23, 2, 5, '#97a3b8').r(17, 24, 2, 3, cl).m(10, 22, 3, 3, '#c9d2e0').m(10, 25, 3, 1, '#97a3b8');
  if (job === '마법사') P.r(12, 28, 12, 6, cl).r(22, 28, 2, 6, c2).r(12, 33, 12, 1, '#ffd54a').r(17, 23, 2, 10, c3).p(17, 25, '#ffd54a').p(18, 26, '#ffd54a');
  if (job === '궁수') P.l(13, 23, 21, 30, '#7a4a2e', 1).l(14, 23, 22, 30, '#9a6238', 1).r(13, 29, 10, 1, '#7a4a2e');
  if (job === '치유사') P.r(13, 23, 10, 11, '#fff8ee').r(21, 23, 2, 11, '#d8cfe0').r(17, 23, 2, 11, cl).r(13, 33, 10, 1, cl);
  if (job === '음유시인') P.r(13, 23, 3, 7, '#6b4a86').r(20, 23, 3, 7, '#583a70').r(14, 22, 8, 2, '#ffd54a').r(19, 24, 2, 3, '#ffd54a');
  if (job === '발명가') P.r(14, 26, 8, 6, '#8a6a4a').m(14, 23, 1, 3, '#8a6a4a').r(16, 27, 4, 2, '#6d5037').p(17, 27, '#ffd54a');
  if (back === 'bag') P.m(13, 23, 1, 5, '#7a4a2e'); if (cape) P.r(12, 22, 12, 2, tone(cape, .1)).r(17, 22, 2, 2, '#ffd54a');
  /* 얼굴 */
  P.r(11, 10, 14, 12, skin).r(10, 12, 16, 8, skin).r(12, 21, 12, 1, sk2).r(10, 19, 1, 1, sk2).r(25, 19, 1, 1, sk2);
  P.m(13, 15, 2, 4, INK).m(13, 15, 1, 1, '#ffffff'); P.p(21, 15, '#ffffff').p(22, 15, INK).p(13, 15, '#ffffff').p(14, 15, INK);
  P.m(11, 19, 2, 1, '#ff9f8f').r(17, 19, 2, 1, tone(skin, -.45));
  /* 앞머리 */
  P.r(11, 6, 14, 5, hc).r(10, 8, 16, 4, hc).r(12, 5, 12, 1, hc).m(9, 10, 2, 5, hc).r(23, 7, 3, 4, h2).r(13, 7, 5, 1, h3);
  if (st === 0) P.r(10, 12, 4, 1, hc).r(15, 12, 4, 1, hc).r(21, 12, 4, 1, hc);
  if (st === 1) P.r(11, 3, 2, 3, hc).r(16, 2, 2, 4, hc).r(21, 3, 2, 3, hc).r(8, 7, 2, 2, hc).r(26, 7, 2, 2, hc).r(11, 12, 2, 2, hc).r(17, 12, 2, 1, hc).r(22, 12, 2, 2, hc);
  if (st === 2 || st === 3) P.r(10, 12, 16, 1, hc).m(9, 13, 2, 8, hc); if (st === 3) P.m(9, 21, 2, 6, hc);
  if (st === 4) P.r(10, 12, 6, 1, hc).r(20, 12, 6, 1, hc);
  if (st === 5) [[10, 6], [14, 4], [18, 4], [22, 5], [25, 8], [9, 11], [26, 13], [9, 15]].forEach(([x, y], i) => P.e(x + .5, y + 2, 2.6, 2.6, i % 3 ? hc : h2)), P.r(13, 6, 4, 1, h3);
  if (st === 6) P.r(10, 12, 3, 1, hc).r(23, 12, 3, 1, hc);
  if (st === 7) P.r(10, 12, 9, 1, hc).r(10, 13, 6, 1, hc).r(10, 14, 3, 1, hc);
  /* 모자 */
  if (hat === 'straw') P.r(6, 9, 24, 2, '#e8c05a').r(6, 10, 24, 1, '#c79a3c').r(11, 4, 14, 5, '#f2d27a').r(11, 7, 14, 2, '#d9483b');
  if (hat === 'band') P.r(10, 8, 16, 1, '#6d9e3f').r(17, 3, 2, 5, '#6d9e3f').e(15, 3, 3, 2, '#8cc152').e(21, 3, 3, 2, '#8cc152');
  if (hat === 'cat') P.m(10, 3, 4, 4, hc).m(11, 2, 2, 1, hc).m(11, 4, 2, 2, '#ff9fb0');
  if (hat === 'bunny') P.m(11, 0, 4, 8, '#fff8ee').m(12, 1, 2, 5, '#ffb3c0');
  if (hat === 'witch') P.r(5, 9, 26, 2, '#4b3a78').r(10, 6, 16, 3, '#4b3a78').r(12, 3, 11, 3, '#4b3a78').r(15, 1, 8, 2, '#3b2d62').r(10, 7, 16, 2, '#ffd54a').r(16, 6, 4, 3, '#e08a2e');
  if (hat === 'helm') P.r(10, 4, 16, 8, '#c9d2e0').r(9, 7, 18, 5, '#c9d2e0').r(22, 5, 5, 7, '#97a3b8').r(17, 1, 2, 11, '#d9483b').r(9, 11, 18, 1, '#7c889c').m(9, 12, 2, 5, '#97a3b8');
  if (hat === 'flower') P.r(9, 8, 18, 1, '#6d9e3f'), [[9, 7, '#ff8fab'], [13, 6, '#fff3b0'], [17, 5, '#ff8fab'], [21, 6, '#b9a2ff'], [25, 7, '#ff8fab']].forEach(([x, y, c]) => P.r(x - 1, y, 3, 3, c).p(x, y + 1, '#f0a92e'));
  if (hat === 'horn') P.m(9, 3, 3, 6, '#fff0c8').m(7, 0, 3, 5, '#f3d18a').m(7, 0, 1, 1, null);
  if (hat === 'crown') P.r(11, 4, 14, 5, '#ffc933').r(11, 1, 2, 3, '#ffc933').r(17, 0, 2, 4, '#ffc933').r(23, 1, 2, 3, '#ffc933').r(11, 8, 14, 1, '#d99a1c').p(14, 6, '#e2604f').r(17, 5, 2, 2, '#3f9fd0').p(21, 6, '#e2604f');
  if (job === '발명가' && !hat) P.r(10, 9, 16, 1, '#7a4a2e').m(12, 8, 4, 3, '#97a3b8').m(13, 9, 2, 1, '#9be3f0');
  P.out();
  /* 도구 */
  const W = new Px(36, 38), wood = '#8a5a34';
  if (job === '기사') W.l(29, 14, 29, 25, '#dfe7f2', 2).r(30, 15, 1, 11, '#a9b5c9').r(27, 26, 6, 1, '#ffc933').r(29, 27, 2, 3, wood);
  if (job === '마법사') W.r(29, 15, 2, 20, wood).e(30, 12, 3, 3, '#5ac8e8').p(29, 11, '#ffffff');
  if (job === '궁수') W.l(28, 14, 31, 18, wood, 2).r(31, 18, 2, 8, wood).l(31, 26, 28, 30, wood, 2).r(27, 15, 1, 16, '#f4ead2');
  if (job === '치유사') W.r(29, 18, 2, 16, wood).e(28, 15, 2.5, 3, '#7cc65a').e(32, 16, 2.5, 2.5, '#a6dd78').r(30, 14, 1, 1, '#fff3b0');
  if (job === '음유시인') W.ball(29.5, 27, 4, 4.5, '#d98a3d').e(29.5, 27, 1.5, 1.5, INK).r(29, 14, 2, 10, wood).r(28, 13, 4, 2, '#5d3b2e');
  if (job === '발명가') W.r(29, 19, 2, 11, '#97a3b8').r(27, 15, 2, 4, '#c9d2e0').r(31, 15, 2, 4, '#c9d2e0').r(28, 18, 4, 2, '#c9d2e0');
  if (job) P.put(W.out(), 0, step ? -1 : 0).r(25, 27, 2, 2, skin);
  return P;
}
const HERO = {}, heroCv = (f, step = 0) => { const k = JSON.stringify([f.look, f.gear, f.job, step]); return HERO[k] || (HERO[k] = hero(f, step).cv()); };
const PETS = {}, petCv = id => PETS[id] || (PETS[id] = pet(id).cv());

/* 보스 */
const BOSS = {
  slime(P) { P.ball(32, 40, 25, 19, '#57c6c0').r(10, 54, 44, 4, '#3d938f').e(22, 27, 7, 4, '#d8fff8').r(20, 38, 5, 8, INK).r(39, 38, 5, 8, INK).r(20, 38, 2, 3, '#fff').r(39, 38, 2, 3, '#fff').m(14, 46, 4, 2, '#ff9fb0').l(28, 50, 31, 48, INK, 2).l(33, 48, 36, 50, INK, 2).ball(9, 24, 3, 3, '#57c6c0').ball(55, 19, 4, 4, '#57c6c0').ball(47, 10, 2.5, 2.5, '#57c6c0'); },
  golem(P) { const s = '#a08d7c'; P.m(4, 26, 12, 20, tone(s, -.15)).m(3, 44, 13, 11, s).m(5, 45, 5, 3, tone(s, .25)).r(17, 24, 30, 26, s).r(41, 24, 6, 26, tone(s, -.25)).r(19, 26, 9, 4, tone(s, .25)).m(18, 50, 11, 9, tone(s, -.2)).r(19, 7, 26, 18, tone(s, .08)).r(39, 7, 6, 18, tone(s, -.2)).r(21, 9, 9, 3, tone(s, .3)).m(23, 14, 6, 4, INK).m(24, 15, 3, 2, '#ffb52e').r(26, 20, 12, 4, INK).r(28, 20, 2, 2, '#fff').r(33, 20, 2, 2, '#fff').l(24, 34, 30, 40, tone(s, -.45), 1).l(30, 40, 27, 46, tone(s, -.45), 1).r(17, 24, 8, 2, '#7da34f').r(37, 7, 8, 2, '#7da34f').r(7, 26, 6, 2, '#7da34f'); [[2, 12, 9], [55, 10, 7], [50, 2, 5]].forEach(([x, y, n]) => P.r(x, y, n, 1, '#fff3d0').r(x, y + 3, n - 2, 1, '#fff3d0')); },
  mushroom(P) { P.ball(32, 45, 13, 14, '#f4e3c8').ball(32, 22, 27, 17, '#c94b58').r(6, 30, 52, 3, '#8f2f49').r(14, 33, 36, 3, '#d8bfa4').e(18, 18, 5, 4, '#ffe9d0').e(36, 11, 6, 4, '#ffe9d0').e(48, 23, 4, 4, '#ffe9d0').e(30, 25, 3, 2, '#ffe9d0').m(24, 42, 4, 5, INK).m(24, 42, 2, 2, '#fff').l(22, 38, 28, 41, INK, 2).l(41, 38, 35, 41, INK, 2).l(28, 53, 31, 51, INK, 1).l(32, 51, 36, 53, INK, 1).m(16, 54, 7, 4, '#e0c8a8').e(6, 44, 2, 2, '#e8b84a').e(57, 47, 2, 2, '#e8b84a').e(9, 54, 1.5, 1.5, '#e8b84a'); },
  dust(P) { const c = '#7d7391';[[14, 36, 11], [50, 36, 11], [32, 22, 15], [20, 26, 12], [45, 25, 12], [18, 48, 11], [46, 48, 11], [32, 46, 15]].forEach(([x, y, r]) => P.ball(x, y, r, r * .9, c)); P.e(32, 38, 18, 14, tone(c, .1)).e(23, 34, 5, 6, '#fff').e(41, 34, 5, 6, '#fff').r(22, 34, 4, 5, INK).r(39, 34, 4, 5, INK).r(24, 45, 16, 4, INK).r(26, 45, 3, 2, '#fff').r(34, 45, 3, 2, '#fff').r(22, 5, 20, 5, '#ffc933').r(22, 1, 3, 4, '#ffc933').r(31, 0, 3, 5, '#ffc933').r(39, 1, 3, 4, '#ffc933').r(22, 9, 20, 1, '#d99a1c').s(6, 14, ['.a.', 'aaa', '.a.'], { a: '#c6bddb' }).s(55, 15, ['.a.', 'aaa', '.a.'], { a: '#c6bddb' }); },
  bear(P) { const c = '#a56b43'; P.ball(17, 14, 6, 6, c).ball(47, 14, 6, 6, c).e(17, 15, 3, 3, '#e8b48c').e(47, 15, 3, 3, '#e8b48c').ball(32, 46, 24, 15, c).ball(32, 25, 19, 15, c).e(32, 31, 9, 6, '#f0cfa8').r(29, 27, 6, 4, INK).l(21, 24, 27, 24, INK, 2).l(37, 24, 43, 24, INK, 2).r(31, 31, 2, 3, INK).r(8, 44, 48, 15, '#5b83c9').r(8, 44, 48, 4, '#f4f0ff').r(50, 48, 6, 11, '#43659f');[[14, 52], [26, 50], [38, 54], [46, 50], [20, 57], [32, 57]].forEach(([x, y]) => P.s(x, y, ['.a.', 'aaa', '.a.'], { a: '#ffe27a' })); P.m(10, 41, 9, 5, c).r(12, 4, 22, 5, '#5b83c9').r(16, 1, 16, 4, '#5b83c9').l(10, 5, 5, 10, '#5b83c9', 3).e(6, 13, 3, 3, '#fff').r(50, 6, 7, 2, '#f4f0ff').r(53, 8, 3, 2, '#f4f0ff').r(50, 10, 7, 2, '#f4f0ff').r(57, 0, 5, 1, '#f4f0ff').r(58, 2, 3, 1, '#f4f0ff'); },
  ghost(P) { const c = '#d9d4ff'; P.ball(32, 24, 20, 19, c).r(12, 24, 40, 24, c).r(46, 24, 6, 24, tone(c, -.2));[12, 24, 36, 46].forEach((x, i) => P.r(x, 48, i === 3 ? 6 : 8, 6 - i % 2 * 3, i === 3 ? tone(c, -.2) : c)); P.e(24, 25, 5, 7, INK).e(40, 25, 5, 7, INK).r(22, 21, 3, 3, '#fff').r(38, 21, 3, 3, '#fff').e(32, 38, 4, 5, INK).m(15, 32, 4, 2, '#ffa8c0').m(5, 28, 8, 5, c).r(2, 8, 9, 11, '#fff8e0').r(3, 11, 7, 1, '#9a8fb0').r(3, 14, 5, 1, '#9a8fb0').l(53, 10, 60, 17, '#e8a23c', 3).r(52, 9, 3, 3, INK).s(29, 0, ['aaa.', '...a', '..a.', '....', '..a.'], { a: '#ffc933' }); },
  snail(P) { P.r(6, 47, 52, 9, '#e6b98a').r(6, 54, 52, 2, '#b9875f').r(6, 28, 10, 22, '#e6b98a').l(7, 28, 4, 17, '#e6b98a', 2).l(14, 28, 17, 17, '#e6b98a', 2).e(5, 15, 3.5, 3.5, '#fff').e(18, 15, 3.5, 3.5, '#fff').r(4, 15, 3, 2, INK).r(17, 15, 3, 2, INK).r(8, 38, 5, 1, INK).ball(39, 30, 21, 20, '#8a63bd').e(39, 31, 14, 13, '#6a4799').e(38, 31, 11, 10, '#a884d8').e(39, 32, 7, 6, '#6a4799').e(39, 32, 4, 3.5, '#c9aef0').r(46, 6, 14, 12, '#fffaf0').r(46, 6, 14, 3, '#d9483b').r(49, 11, 8, 1, '#9a8fb0').r(49, 14, 5, 1, '#9a8fb0'); },
  dragon(P) { const c = '#4b5fb8'; for (let i = 0; i < 15; i++) { const top = 8 + Math.round(i * i * .07), low = 40 - (i % 5 === 0 ? 0 : 3 + Math.min(i % 5, 5 - i % 5) * 2) - Math.round(i * .3); P.m(i, top, 1, low - top, tone(c, -.3)); if (i > 2) P.m(i, top + 4, 1, Math.max(0, low - top - 7), i % 5 === 0 ? tone(c, -.1) : '#7f8fe0'); } P.ball(32, 45, 17, 15, c).e(32, 47, 10, 12, '#ffe0a0').r(23, 44, 18, 1, '#e8b870').r(22, 49, 20, 1, '#e8b870').r(24, 54, 16, 1, '#e8b870').ball(32, 22, 16, 12, c).m(17, 4, 4, 9, '#fff0c8').m(15, 1, 3, 5, '#f3d18a').r(22, 25, 20, 8, tone(c, .14)).m(26, 27, 2, 2, INK).m(22, 17, 6, 6, '#ffd54a').m(24, 17, 3, 6, INK).l(20, 15, 27, 17, INK, 1).l(43, 15, 36, 17, INK, 1).m(24, 33, 2, 3, '#fff').m(14, 56, 10, 4, c).m(14, 59, 2, 1, '#fff').r(30, 7, 4, 4, '#7f8fe0').l(50, 54, 60, 47, c, 3).r(58, 44, 4, 4, '#ff9f5a'); }
};
const BOSSES = {}, bossCv = id => { if (!BOSS[id]) id = 'slime'; if (!BOSSES[id]) { const P = new Px(66, 64), Q = new Px(64, 62); BOSS[id](Q); P.put(Q, 1, 1).out(); BOSSES[id] = P.cv(); } return BOSSES[id]; };

/* 작은 아이콘 */
const IC = { 지혜: ['#4a8fd0', ['.aa..aa.', 'awwaawwa', 'awwaawwa', 'awwaawwa', 'awwaawwa', 'aaaaaaaa', '..a..a..']], 체력: ['#e2604f', ['.aa..aa.', 'awaaaaaa', 'aaaaaaaa', 'aaaaaaaa', '.aaaaaa.', '..aaaa..', '...aa...']], 배려: ['#e57fa8', ['..aaaa..', '.awwwwa.', 'aawaawaa', 'awwwwwwa', 'aawaawaa', '.awwwwa.', '..aaaa..']], 성실: ['#4aa564', ['.aa..aa.', 'awwaawwa', 'awwaawwa', '.aawaaa.', '...aa...', '...bb...', '.bbbbbb.']], 창의: ['#f0a92e', ['...aa...', '...aa...', 'aaawwaaa', '.awwwwa.', '..awwa..', '.aa..aa.', '.a....a.']], 골드: ['#ffc933', ['..aaaa..', '.awwaaa.', 'awaabbaa', 'aaaabbaa', 'aaaabbaa', '.aabbaa.', '..aaaa..']], 힘: ['#d9483b', ['......ww', '.....ww.', '....ww..', 'a..ww...', '.aww....', '..aa....', '.a..a...']], 자물쇠: ['#8a7f99', ['..aaaa..', '.aa..aa.', '.aa..aa.', 'aaaaaaaa', 'aaawwaaa', 'aaawwaaa', 'aaaaaaaa']] };
const ICONS = {}, icon = id => { if (!ICONS[id]) { const [c, rows] = IC[id], P = new Px(10, 9); P.s(1, 1, rows, { a: c, w: tone(c, .75), b: tone(c, -.35) }).out(); ICONS[id] = P.cv(); } return ICONS[id]; };

/* 물건 그림: 상점 쿠폰과 1인 1역에 함께 씁니다 */
const PIC = {
  선물(P) { P.r(3, 7, 12, 8, '#e2604f').r(12, 7, 3, 8, '#b8423f').r(2, 5, 14, 3, '#f58277').r(8, 5, 2, 10, '#ffc933').m(5, 2, 3, 3, '#ffc933').m(6, 3, 1, 1, '#d99a1c'); },
  의자(P) { P.r(4, 2, 2, 14, '#8a5a34').r(4, 3, 9, 2, '#c07c48').r(4, 6, 9, 2, '#c07c48').r(12, 2, 2, 7, '#8a5a34').r(4, 9, 11, 3, '#e2604f').r(4, 11, 11, 1, '#b8423f').r(13, 12, 2, 4, '#8a5a34'); },
  음표(P) { P.r(6, 3, 2, 10, '#4a5fb8').r(13, 2, 2, 10, '#4a5fb8').r(6, 2, 9, 3, '#4a5fb8').e(5.5, 13, 3, 2.4, '#5a8fd6').e(12.5, 12, 3, 2.4, '#5a8fd6'); },
  주사위(P) { P.r(3, 3, 12, 12, '#fffaf0').r(13, 3, 2, 12, '#d8cfe0').r(3, 13, 12, 2, '#d8cfe0').m(5, 5, 2, 2, '#d9483b').m(5, 10, 2, 2, '#d9483b').r(8, 8, 2, 2, '#d9483b'); },
  분필(P) { P.r(1, 3, 16, 11, '#a5673a').r(2, 4, 14, 9, '#3f8a5c').l(4, 10, 7, 6, '#fff', 1).l(7, 6, 10, 10, '#fff', 1).r(11, 6, 3, 1, '#ffe27a').r(11, 8, 3, 1, '#ffe27a').r(9, 13, 5, 2, '#fff8ee'); },
  마이크(P) { P.l(4, 14, 9, 8, '#4a3b5c', 3).ball(11.5, 5.5, 4.5, 4.5, '#97a3b8').l(8, 7, 11, 10, '#ffc933', 1); },
  전화(P) { P.r(5, 1, 8, 15, '#4a5fb8').r(6, 3, 6, 10, '#d8f3ff').r(8, 14, 2, 1, '#ffc933').r(7, 6, 1, 2, '#e2604f').r(10, 6, 1, 2, '#e2604f').r(7, 10, 4, 1, '#e2604f'); },
  공(P) { P.ball(9, 9, 7, 7, '#f4f0ff').e(9, 9, 2.4, 2.4, INK).r(8, 2, 3, 2, INK).r(2, 7, 2, 3, INK).r(14, 7, 2, 3, INK).m(5, 13, 2, 2, INK); },
  영화(P) { P.r(2, 7, 14, 9, '#4a3b5c').r(2, 3, 14, 3, '#4a3b5c'); for (let i = 0; i < 4; i++) P.l(3 + i * 4, 5, 5 + i * 4, 3, '#fff', 1); P.r(7, 9, 2, 5, '#ffc933').r(9, 10, 1, 3, '#ffc933').r(10, 11, 1, 1, '#ffc933'); },
  책(P) { P.r(2, 4, 14, 11, '#4a8fd0').r(3, 3, 6, 10, '#fff8e0').r(9, 3, 6, 10, '#fff8e0').r(8, 3, 2, 11, '#d8c8a8').m(4, 5, 3, 1, '#9a8fa8').m(4, 7, 3, 1, '#9a8fa8').m(4, 9, 3, 1, '#9a8fa8'); },
  간식(P) { P.ball(9, 9, 7, 6.5, '#d9a05a').r(5, 6, 2, 2, '#5d3b2e').r(10, 5, 2, 2, '#5d3b2e').r(8, 9, 2, 2, '#5d3b2e').r(12, 9, 2, 2, '#5d3b2e').r(5, 11, 2, 2, '#5d3b2e').r(10, 12, 2, 2, '#5d3b2e'); },
  우유(P) { P.r(4, 6, 10, 10, '#fffaf0').r(12, 6, 2, 10, '#d8e6f0').r(5, 3, 8, 3, '#d8f3ff').r(6, 1, 6, 2, '#5a8fd6').r(4, 9, 10, 4, '#5a8fd6').r(7, 10, 4, 2, '#fff'); },
  재활용(P) { P.r(4, 5, 10, 11, '#4aa564').r(12, 5, 2, 11, '#35804a').r(3, 3, 12, 2, '#6dbf62').r(7, 1, 4, 2, '#35804a').r(6, 8, 1, 5, '#fff').r(8, 8, 1, 5, '#fff').r(10, 8, 1, 5, '#fff'); },
  화분(P) { P.r(5, 11, 8, 5, '#c97b3a').r(4, 10, 10, 2, '#e0954e').r(8, 5, 2, 5, '#4aa564').e(5.5, 5, 3, 2.4, '#7cc65a').e(12.5, 4, 3, 2.4, '#7cc65a').e(9, 2.5, 2, 2, '#ff8fab'); },
  빗자루(P) { P.l(13, 1, 9, 9, '#8a5a34', 2).r(5, 9, 7, 2, '#d9483b').r(4, 11, 8, 4, '#ffc933').r(3, 14, 8, 2, '#f0a92e').r(6, 11, 1, 5, '#d99a1c').r(9, 11, 1, 5, '#d99a1c'); },
  컴퓨터(P) { P.r(2, 2, 14, 10, '#6b5a7a').r(3, 3, 12, 8, '#9be3f0').r(5, 5, 4, 1, '#fff').r(5, 7, 7, 1, '#fff').r(8, 12, 2, 2, '#6b5a7a').r(5, 14, 8, 2, '#8a7f99'); },
  창문(P) { P.r(2, 2, 14, 14, '#8a5a34').r(4, 4, 4, 4, '#9be3f0').r(10, 4, 4, 4, '#9be3f0').r(4, 10, 4, 4, '#9be3f0').r(10, 10, 4, 4, '#9be3f0').r(4, 4, 2, 1, '#fff').r(10, 4, 2, 1, '#fff'); }
};
const PIC_WORD = [['의자', /자리|좌석|의자/], ['음표', /신청곡|음악|노래/], ['주사위', /게임|놀이/], ['분필', /칠판/], ['마이크', /DJ|디제이|방송|발표/i], ['전화', /전화|연락/], ['공', /체육|축구|운동|공놀이/], ['영화', /영화|영상/], ['책', /도서|책|문고/], ['간식', /간식|과자|급식|먹/], ['우유', /우유/], ['재활용', /분리|재활용|쓰레기/], ['화분', /화분|식물|꽃/], ['빗자루', /청소|정리|빗자루|바닥/], ['컴퓨터', /컴퓨터|태블릿|기기/], ['창문', /환기|창문|전등/]];
const picOf = (name, pic) => PIC[pic] ? pic : (PIC_WORD.find(w => w[1].test(name)) || ['선물'])[0];
const PICTURES = {}, picCv = id => { if (!PICTURES[id]) { const P = new Px(20, 20), Q = new Px(18, 18); PIC[id](Q); PICTURES[id] = P.put(Q, 1, 1).out().cv(); } return PICTURES[id]; };
/* 배지: 같은 메달 틀에 색과 무늬만 바꿉니다 */
const MEDAL = { step: ['#7cc65a', '힘'], steady: ['#4a8fd0', '힘'], master: ['#8a5cc0', '힘'], learn: ['#7cc65a', '지혜'], scholar: ['#4a8fd0', '지혜'], story: ['#e57fa8', '창의'], cheer: ['#f58277', '체력'], notice: ['#3fa7a3', '성실'], voice: ['#f0a92e', '배려'], goal: ['#e2604f', '골드'], boss: ['#6b5a7a', '체력'], even: ['#fff3b0', '창의'] };
const MEDALS = {}, medalCv = (id, on = true) => { const k = id + on; if (!MEDALS[k]) { const [c, g] = MEDAL[id], P = new Px(24, 28), col = on ? c : '#c9c0ce'; P.m(6, 1, 5, 9, on ? '#d9483b' : '#a89fb0').m(8, 1, 2, 9, on ? '#f58277' : '#bdb4c4').ball(12, 17, 9, 9, on ? '#ffc933' : '#a89fb0').e(12, 17, 7, 7, col); if (on) P.s(8, 14, IC[g][1], { a: tone(c, -.5), w: '#fff', b: tone(c, -.6) }); else P.r(11, 13, 2, 2, '#8a7f99').r(11, 16, 2, 5, '#8a7f99'); MEDALS[k] = P.out().cv(); } return MEDALS[k]; };

/* 마을 건물 */
function wall(P, x, y, w, h, c) { P.r(x, y, w, h, c).r(x + w - 4, y, 4, h, tone(c, -.14)).r(x, y, 2, h, '#8a5a34').r(x + w - 2, y, 2, h, '#6d4429').r(x, y, w, 2, '#6d4429').r(x, y + h - 4, w, 4, '#9a8f9c'); for (let i = 0; i < w; i += 6) P.r(x + i, y + h - 4, 1, 4, '#7d7283'); }
function roof(P, cx, y, w0, w1, h, c) { for (let j = 0; j < h; j++) { const w = Math.round(w0 + (w1 - w0) * j / (h - 1)); for (let i = 0; i < w; i++) { const x = Math.round(cx - w / 2) + i, row = j >> 2; P.p(x, y + j, j % 4 === 3 || (i + row * 3) % 7 === 0 ? tone(c, -.25) : i < w * .3 ? tone(c, .16) : i > w * .8 ? tone(c, -.14) : c); } } }
function win(P, x, y) { P.r(x, y, 9, 9, '#6d4429').r(x + 1, y + 1, 7, 7, '#ffe9a0').r(x + 4, y + 1, 1, 7, '#6d4429').r(x + 1, y + 4, 7, 1, '#6d4429').r(x - 1, y + 9, 11, 1, '#8a5a34'); }
function door(P, x, y, w, h) { P.r(x, y, w, h, '#6d4429').r(x + 1, y + 1, w - 2, h - 1, '#a5673a').r(x + (w >> 1), y + 1, 1, h - 1, '#6d4429').r(x + w - 4, y + (h >> 1), 1, 2, '#ffc933'); }
const HOUSE = {
  notice() { const P = new Px(64, 78); P.m(8, 30, 4, 46, '#8a5a34').m(8, 30, 1, 46, '#a5733f'); roof(P, 32, 10, 34, 62, 14, '#4a8fd0'); P.r(5, 26, 54, 34, '#8a5a34').r(7, 28, 50, 30, '#c79055');[[10, 31, 14, 17, '#fffaf0'], [27, 30, 11, 12, '#ffe08a'], [41, 31, 13, 16, '#fffaf0'], [27, 45, 12, 10, '#ffc0c8'], [42, 50, 11, 7, '#c4ecd0']].forEach(([x, y, w, h, c]) => { P.r(x, y, w, h, c).r(x, y + h - 1, w, 1, tone(c, -.2)).r(x + (w >> 1), y - 1, 2, 2, '#d9483b'); for (let j = 4; j < h - 2; j += 3) P.r(x + 2, y + j, w - 4, 1, '#9a8fa8'); }); return P.out(); },
  hall() { const P = new Px(104, 104); wall(P, 10, 50, 84, 50, '#f3dfb8'); roof(P, 52, 20, 56, 102, 32, '#d9483b'); P.r(40, 34, 24, 66, '#f7e8c8').r(60, 34, 4, 66, '#dcc69c').r(40, 34, 2, 66, '#8a5a34').r(62, 34, 2, 66, '#6d4429'); roof(P, 52, 14, 4, 34, 22, '#e2604f'); P.r(51, 2, 2, 14, '#8a5a34').r(53, 3, 13, 8, '#ffc933').r(63, 5, 3, 4, null).r(56, 5, 3, 3, '#d9483b'); door(P, 43, 76, 18, 24); P.e(52, 58, 8, 9, '#4a8fd0').r(44, 49, 16, 6, '#4a8fd0').e(52, 57, 5, 6, '#ffe08a').l(48, 52, 55, 61, '#6d4429', 1).l(55, 52, 48, 61, '#6d4429', 1); win(P, 18, 62); win(P, 77, 62); win(P, 18, 80); win(P, 77, 80); return P.out(); },
  shop() { const P = new Px(80, 84); wall(P, 6, 36, 68, 44, '#ffe9c9'); roof(P, 40, 10, 44, 78, 26, '#8a5cc0'); for (let i = 0; i < 68; i++) { const c = (i >> 3) % 2 ? '#fff8ee' : '#e2604f'; P.r(6 + i, 38, 1, 9 + ((i % 8 === 0 || i % 8 === 7) ? 0 : 2), c); } door(P, 48, 56, 16, 24); P.r(11, 54, 30, 18, '#6d4429').r(13, 56, 26, 11, '#7a4f74').r(15, 61, 5, 6, '#e2604f').r(16, 58, 3, 3, '#fff').r(23, 60, 5, 7, '#5ac8e8').r(24, 57, 3, 3, '#fff').r(31, 62, 5, 5, '#ffc933').r(11, 67, 30, 5, '#a5673a').r(28, 14, 24, 13, '#8a5a34').r(29, 15, 22, 11, '#ffe08a').e(40, 20.5, 4, 4, '#f0a92e').e(39.5, 20, 2, 2, '#fff3b0'); return P.out(); },
  gate() { const P = new Px(104, 112), s = '#9d95ab'; const br = (x, y, w, h) => { P.r(x, y, w, h, s).r(x + w - 5, y, 5, h, tone(s, -.2)); for (let j = 0; j < h; j += 5) { P.r(x, y + j, w, 1, tone(s, -.22)); for (let i = (j / 5 % 2) * 5; i < w; i += 10) P.r(x + i, y + j, 1, 5, tone(s, -.22)); } }; br(24, 44, 56, 64); for (let i = 0; i < 5; i++) P.r(25 + i * 12, 38, 7, 7, s); br(4, 26, 26, 82); br(74, 26, 26, 82);[4, 74].forEach(x => { for (let i = 0; i < 3; i++) P.r(x - 1 + i * 10, 19, 8, 8, s); P.r(x + 10, 44, 6, 12, '#3a2f50').r(x + 11, 45, 4, 10, '#ffb84a').r(x + 5, 66, 16, 24, '#d9483b').r(x + 5, 88, 16, 2, '#ffc933').e(x + 13, 76, 5, 5, '#ffc933').r(x + 5, 90, 5, 3, '#d9483b').r(x + 16, 90, 5, 3, '#d9483b'); }); P.e(52, 72, 18, 18, '#33264a').r(34, 72, 36, 36, '#33264a'); for (let i = 0; i < 5; i++) P.r(37 + i * 7, 58, 2, 34, '#6d6480'); P.r(36, 68, 32, 2, '#6d6480').r(36, 80, 32, 2, '#6d6480'); return P.out(); },
  home() { const P = new Px(72, 78); wall(P, 8, 40, 56, 34, '#fff0d0'); P.r(50, 8, 9, 20, '#b06a58').r(49, 7, 11, 3, '#8a4a44'); roof(P, 36, 14, 30, 70, 28, '#e58a3a'); door(P, 29, 52, 14, 22); win(P, 13, 52); win(P, 50, 52); P.r(12, 62, 11, 3, '#8a5a34').r(49, 62, 11, 3, '#8a5a34').r(13, 60, 2, 2, '#ff8fab').r(17, 60, 2, 2, '#fff3b0').r(20, 60, 2, 2, '#ff8fab').r(50, 60, 2, 2, '#b9a2ff').r(54, 60, 2, 2, '#ff8fab').r(57, 60, 2, 2, '#fff3b0').e(36, 30, 5, 5, '#6d4429').e(36, 30, 3.5, 3.5, '#ffe9a0'); return P.out(); },
  lib() { const P = new Px(84, 92); wall(P, 6, 42, 72, 46, '#e8efd8'); roof(P, 42, 14, 40, 82, 28, '#4aa564'); P.r(24, 30, 36, 14, '#6d4429').r(25, 31, 34, 12, '#fff8e0').r(41, 31, 2, 12, '#c79a6a');for (let i = 0; i < 3; i++) P.r(28, 33 + i * 3, 11, 1, '#9a8fa8').r(45, 33 + i * 3, 11, 1, '#9a8fa8'); door(P, 34, 62, 16, 26); [11, 56].forEach(x => { P.r(x, 56, 17, 20, '#6d4429').r(x + 1, 57, 15, 18, '#8a5a34');[0, 9].forEach(y => ['#e2604f', '#4a8fd0', '#ffc933', '#7cc65a', '#8a63bd'].forEach((c, i) => P.r(x + 1 + i * 3, 58 + y + i % 2, 2, 7 - i % 2, c))); }); return P.out(); },
  bank() { const P = new Px(84, 90); P.r(6, 40, 72, 46, '#efe6f2').r(74, 40, 4, 46, '#cfc2d8').r(3, 82, 78, 5, '#b8adc4').r(3, 82, 78, 1, '#efe6f2'); for (let j = 0; j < 22; j++) P.r(42 - j * 2, 14 + j, j * 4 + 1, 1, j > 18 ? '#a89ab8' : j > 3 && j < 18 ? '#fff8ee' : '#d8cce0'); P.r(2, 36, 80, 5, '#c9bcd4').r(2, 40, 80, 1, '#94879f').e(42, 27, 6, 6, '#d99a1c').e(41.5, 26.5, 5, 5, '#ffc933').r(41, 24, 2, 6, '#d99a1c'); [10, 24, 53, 67].forEach(x => P.r(x, 41, 7, 41, '#fff8ee').r(x + 5, 41, 2, 41, '#cfc2d8').r(x - 1, 41, 9, 3, '#d8cce0').r(x - 1, 79, 9, 3, '#d8cce0')); door(P, 34, 56, 16, 26); P.r(41, 6, 2, 9, '#8a5a34').r(43, 6, 11, 7, '#4a8fd0').r(43, 9, 11, 1, '#ffc933'); return P.out(); },
  clock() { const P = new Px(50, 120); wall(P, 9, 38, 32, 78, '#e9dcc8'); roof(P, 25, 8, 2, 46, 32, '#3fa7a3'); P.r(24, 1, 2, 8, '#ffc933').e(25, 54, 11, 11, '#6d4429').e(25, 54, 9, 9, '#fffaf0').r(24, 48, 2, 7, INK).r(25, 53, 6, 2, INK).r(24, 46, 2, 1, '#d9483b').r(24, 61, 2, 1, '#d9483b').r(17, 53, 1, 2, '#d9483b').r(32, 53, 1, 2, '#d9483b'); door(P, 18, 94, 14, 22); win(P, 20, 74); return P.out(); }
};
const HOUSES = {}, houseCv = id => HOUSES[id] || (HOUSES[id] = HOUSE[id]().cv());

/* 계절: 달마다 나무와 땅 색이 바뀝니다 */
function season(m) {
  if (m >= 3 && m <= 5) return { leaf: ['#f6a9c4', '#ffc7d9'], grass: '#8cc768', g2: '#6fae52', sky: ['#7cc9f0', '#d8f3ff'], fall: '#ffd3e1', hill: '#a9d6a0' };
  if (m >= 6 && m <= 8) return { leaf: ['#4a9e58', '#6dbf62'], grass: '#7cc05a', g2: '#5fa548', sky: ['#4fb4ec', '#c8efff'], fall: null, hill: '#8fcf9a' };
  if (m >= 9 && m <= 11) return { leaf: ['#e0813a', '#f2b04a'], grass: '#b9b75a', g2: '#9a9a48', sky: ['#78bfe0', '#ffeccb'], fall: '#e8903e', hill: '#d3b878' };
  return { leaf: ['#7f9fae', '#ecf6fb'], grass: '#eef5fa', g2: '#cfdfec', sky: ['#8bb8dc', '#e8f3fa'], fall: '#ffffff', hill: '#c6d9e6' };
}
function tree(c, big) { const P = new Px(48, 60); P.r(21, 38, 6, 20, '#8a5a34').r(25, 38, 2, 20, '#6d4429').r(19, 56, 10, 2, '#6d4429'); const k = big ? 1 : .8;[[14, 30, 11], [34, 30, 11], [24, 34, 13], [18, 19, 11], [31, 19, 11], [24, 12, 9]].forEach(([x, y, r]) => { P.e(x, y, r * k, r * k * .92, tone(c[0], -.22)); });[[14, 28, 10], [33, 28, 10], [24, 31, 11], [18, 17, 10], [30, 17, 10], [24, 10, 8]].forEach(([x, y, r]) => P.e(x, y, r * k, r * k * .85, c[0]));[[13, 24, 5], [20, 12, 6], [31, 22, 4], [24, 6, 4]].forEach(([x, y, r]) => P.e(x, y, r * k, r * k * .65, c[1])); return P.out().cv(); }
