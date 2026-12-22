/* ============ 음악: 곡마다 음계·코드·박자·악기 편성을 정해 두고, 짧은 주제 가락을 부풀려 만든 원곡 ============
   한 곡 = 여는 마디 4 → 1절 8 → 후렴 8 → 1절 8 (겹소리) → 쉬어 가기 4 → 조옮김 후렴 8, 그다음은 1절부터 되풀이 */
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11], gypsy: [0, 1, 4, 5, 7, 8, 11] };
const RHY = ["x..x..x.x..x..x.", "x.x.x..xx...x.x.", "x...x.x.x.x...x.", "x..xx.x...x.x...", "x.xx..x.x.xx..x.", "x.....x.x...x.x."], RHL = ["x.......x...x...", "x...........x.x.", "x.....x.........", "x.......x......."];
const RHY3 = ["x...x.x.x...", "x.x.x...x.x.", "x.....x.x...", "x...x...x.xx"], RHL3 = ["x...........", "x.......x...", "x.....x....."];
const DRUM = { // k 북, s 스네어, h 하이햇, o 열린 하이햇, c 박수, t 큰북(낮은 톰), w 나무토막, m 쇳소리, b 방울
  rock: { k: "x.....x.x.x.....", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." }, four: { k: "x...x...x...x...", c: "....x.......x...", h: "x.xxx.xxx.xxx.xx", o: "..x...x...x...x." },
  brk: { k: "x..x......x..x..", s: "....x..x.x..x...", h: "x.x.x.x.x.x.x.x." }, half: { k: "x.........x.....", s: "........x.......", h: "x...x...x...x.x." }, tribal: { k: "x..x..x.x..x..x.", s: "......x.......xx", h: "..x...x...x...x." },
  soft: { k: "x.......x.......", c: "....x.......x...", h: "..x...x...x...x." }, march: { k: "x...x...x...x...", s: "x.xxx.x.x.xxx.xx" }, none: {},
  taiko: { t: "x..x..x...x.x...", k: "x.......x.......", w: "....x.x.....x.xx" }, metal: { k: "x..x..x.x..x..x.", s: "....x.......x...", m: "x...x...x...x...", h: "..x...x...x...x." }, waltz: { k: "x...........", c: "....x...x...", b: "..x...x...x." }, waltzrock: { k: "x.....x.....", s: "....x...x...", h: "x.x.x.x.x.x." },
  samba: { k: "x..xx..xx..xx..x", w: "x.x..x.x.x..x.x.", s: "....x.......x..x", b: "x.xxx.xxx.xxx.xx" }, sway: { k: "x.....x...x.....", w: "...x..x....x..x.", b: "..x...x...x...x.", c: "....x.......x..." }, gallop: { k: "x.xxx.xxx.xxx.xx", s: "....x.......x...", h: "x...x...x...x..." }, blast: { k: "x.x.x.xxx.x.x.xx", s: "..x...x...x...x.", o: "x...x...x...x..." }, trap: { k: "x......x..x.....", c: "........x.......", h: "x.x.xxx.x.x.xxxx" },
};
const BASS = { drive: "x.x.x.x.x.x.x.X.", funk: "x..x..X.x.x...X.", octave: "x.X.x.X.x.X.x.X.", gallop: "x.xxx.xxx.xxx.xx", long: "x...............", walk: "x...3...5...3...", tango: "x..x..x.x..x..5.", pump: "x...x...x...x...", waltz: "x...5...5...", sync: "x..x..x...x..x.." };
const ARPS = { up: [0, 1, 2, 3], wave: [0, 1, 2, 1, 0, 2, 1, 2], alberti: [0, 2, 1, 2], fall: [3, 2, 1, 0], jump: [0, 3, 1, 3, 2, 3] };
function makeSong(seed, bpm, mode, root, A, B, o) { // o: drum, bass, lead 1절 악기, lead2 후렴 악기, soft 쉬어 가기 악기, arp, arpw, pad, len 12면 세 박자, sw 흔들림, heavy
  const N = o.len || 16, R = mulberry(seed), sc = MODES[mode], deg = d => root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), pick = a => a[R() * a.length | 0], inCh = (d, c) => [0, 2, 4].includes((((d - c) % 7) + 7) % 7), Q1 = N === 12 ? RHY3 : RHY, Q2 = N === 12 ? RHL3 : RHL;
  const motif = (rhy, wide) => { let c = pick([2, 4, 4]); return [...rhy].map((q, i) => { if (q !== "x") return null; if (i) c += pick(wide ? [-3, -2, 2, 3, 1, -1] : [-2, -1, -1, 1, 1, 2, 0]); c = clamp(c, -1, 9); return c; }); };
  const m1 = motif(pick(Q1)), m2 = motif(pick(Q1)), m3 = motif(pick(Q2), true), m4 = motif(pick(Q2), true), fit = (m, c, up, end) => m.map((q, i) => { if (q === null || (end && i > N / 2)) return null; let d = q + (up ? 3 : 0); if (i % 4 === 0 || end) for (const k of [0, 1, -1, 2]) if (inCh(d + k, c)) { d += k; break; } return deg(d) + 12; });
  const bars = [], sec = (P, ms, up, s, lift) => P.forEach((c, i) => { lift = lift || 0; let bs = deg(c) - 24; while (bs < 31) bs += 12; while (bs > 45) bs -= 12;
    bars.push({ s, i, last: i === P.length - 1, ld: ms ? fit(ms[i % ms.length], c, up, i === P.length - 1).map(n => n === null ? null : n + lift) : [], bs: bs + lift, tr: [deg(c), deg(c + 2), deg(c + 4)].map(n => { while (n > root + 9) n -= 12; return n + lift; }) }); });
  sec(A, null, 0, "in"); sec([...A, ...A], [m1, m2, m1, m2], false, "a"); sec([...B, ...B], [m3, m1, m3, m2], true, "b"); sec([...A, ...A], [m1, m2, m1, m1], true, "a2"); sec(B, [m4, m3], false, "br"); sec([...B, ...A], [m3, m1, m3, m2], true, "b", o.lift === undefined ? 2 : o.lift);
  return Object.assign({ bpm, N, bars }, o);
}
/* 가락 악기 */
const LEAD = {
  saw: (A, t, f, d, to) => { for (const q of [-8, 8]) voice(A, t, { w: "sawtooth", f, det: q, d, v: 0.046, a: 0.008, hold: true, lp: 3000, vib: 9, to, dly: 0.3, rev: 0.12 }); },
  square: (A, t, f, d, to) => { voice(A, t, { w: "square", f, d, v: 0.052, hold: true, lp: 3400, vib: 10, to, dly: 0.32 }); voice(A, t, { w: "sawtooth", f: f / 2, d, v: 0.022, hold: true, lp: 2000, to }); },
  bell: (A, t, f, d, to) => { voice(A, t, { f, d: Math.max(0.5, d * 1.6), v: 0.12, to, dly: 0.45, rev: 0.5 }); voice(A, t, { f: f * 3.01, d: 0.25, v: 0.022, to, rev: 0.4 }); voice(A, t, { w: "triangle", f, d, v: 0.03, to }); },
  pluck: (A, t, f, d, to) => { voice(A, t, { w: "square", f, d: Math.min(0.32, d + 0.08), v: 0.062, lp: 4200, lp1: 500, ld: 0.2, to, dly: 0.4 }); voice(A, t, { w: "triangle", f, d: 0.3, v: 0.07, to }); },
  soft: (A, t, f, d, to) => { voice(A, t, { w: "triangle", f, d: d * 1.1, v: 0.12, a: 0.015, hold: true, vib: 8, to, dly: 0.4, rev: 0.35 }); voice(A, t, { f: f * 2, d, v: 0.02, to, rev: 0.4 }); },
  flute: (A, t, f, d, to) => { voice(A, t, { f, d: d * 1.05, v: 0.125, a: 0.03, hold: true, vib: 16, to, dly: 0.35, rev: 0.45 }); voice(A, t, { w: "triangle", f: f * 2, d, v: 0.016, a: 0.03, hold: true, to }); hiss(A, t, { ft: "bandpass", f: Math.min(9000, f * 3), d: 0.07, v: 0.05, q: 2, to }); },
  brass: (A, t, f, d, to) => { for (const [q, m] of [[-5, 1], [6, 1], [0, 0.5]]) voice(A, t, { w: "sawtooth", f: f * m, det: q, d, v: 0.042, a: 0.02, hold: true, lp: 900, lp1: 2600, ld: 0.09, to, rev: 0.25 }); },
  string: (A, t, f, d, to) => { for (const q of LITE ? [0] : [-10, 10]) voice(A, t, { w: "sawtooth", f, det: q, d: d * 1.15, v: LITE ? 0.07 : 0.042, a: 0.06, hold: true, r: 0.12, lp: 2300, vib: 11, to, rev: 0.5 }); },
  marimba: (A, t, f, d, to) => { voice(A, t, { f, d: 0.34, v: 0.17, to, dly: 0.25, rev: 0.25 }); voice(A, t, { f: f * 3.93, d: 0.06, v: 0.05, to }); hiss(A, t, { ft: "bandpass", f: 2400, d: 0.02, v: 0.06, to }); },
  guitar: (A, t, f, d, to) => { voice(A, t, { w: "sawtooth", f, d: d * 1.05, v: 0.05, hold: true, lp: 3500, lp1: 1700, q: 3, vib: 14, to, dly: 0.22 }); voice(A, t, { w: "square", f: f / 2, d: d * 1.05, v: 0.04, hold: true, lp: 2600, q: 2, to }); },
  harp: (A, t, f, d, to) => { voice(A, t, { w: "triangle", f, d: 0.7, v: 0.14, to, dly: 0.35, rev: 0.5 }); voice(A, t, { w: "sawtooth", f, det: 4, d: 0.22, v: 0.03, lp: 3800, lp1: 700, to }); },
  organ: (A, t, f, d, to) => { for (const [m, v] of [[0.5, 0.05], [1, 0.055], [2, 0.034], [3, 0.018], [4, 0.014]]) voice(A, t, { f: f * m, d, v, a: 0.008, hold: true, to, rev: 0.5 }); },
  chip: (A, t, f, d, to) => { voice(A, t, { w: "square", f, d: d * 0.7, v: 0.055, hold: true, r: 0.02, to, dly: 0.25 }); voice(A, t + 0.03, { w: "square", f: f * 2, d: 0.05, v: 0.02, to }); },
  voice: (A, t, f, d, to) => { for (const q of [-9, 7]) voice(A, t, { w: "sawtooth", f, det: q, d: d * 1.1, v: 0.05, a: 0.05, hold: true, r: 0.1, lp: 950, q: 4, vib: 18, to, rev: 0.6 }); voice(A, t, { f, d, v: 0.05, a: 0.05, hold: true, vib: 18, to, rev: 0.5 }); },
};
const M = makeSong, SONGS = {
  title: M(11, 118, "major", 60, [0, 4, 5, 3], [3, 4, 2, 5], { drum: "soft", bass: "pump", lead: "flute", lead2: "string", soft: "harp", arp: "wave", arpw: "triangle" }),
  select: M(23, 112, "dorian", 62, [0, 3, 0, 4], [5, 3, 0, 4], { drum: "four", bass: "funk", lead: "pluck", lead2: "chip", soft: "bell", arp: "jump", lift: 0 }),
  shop: M(3907, 104, "mixo", 60, [0, 3, 0, 6], [3, 4, 0, 4], { drum: "sway", bass: "walk", lead: "marimba", lead2: "flute", soft: "harp", arp: "alberti", sw: 0.3, lift: 0 }),
  // 스테이지
  fire: M(131, 152, "minor", 57, [0, 5, 6, 0], [3, 5, 6, 4], { drum: "rock", bass: "gallop", lead: "guitar", lead2: "brass", soft: "organ", arp: "up", arpw: "sawtooth" }),
  ice: M(219, 132, "lydian", 62, [0, 4, 5, 1], [3, 4, 0, 5], { len: 12, drum: "waltz", bass: "waltz", lead: "bell", lead2: "string", soft: "harp", arp: "up" }),
  bolt: M(317, 160, "minor", 55, [0, 0, 5, 6], [3, 6, 2, 5], { drum: "four", bass: "octave", lead: "chip", lead2: "square", soft: "pluck", arp: "jump", arpw: "square" }),
  wind: M(421, 146, "major", 64, [0, 4, 5, 3], [5, 3, 0, 4], { drum: "gallop", bass: "drive", lead: "flute", lead2: "saw", soft: "voice", arp: "wave" }),
  water: M(512, 116, "dorian", 60, [0, 3, 6, 3], [5, 6, 0, 0], { drum: "sway", bass: "sync", lead: "harp", lead2: "voice", soft: "bell", arp: "alberti", lift: 0 }),
  leaf: M(633, 134, "mixo", 57, [0, 5, 3, 4], [3, 0, 3, 4], { drum: "samba", bass: "sync", lead: "marimba", lead2: "flute", soft: "marimba", arp: "jump" }),
  rock: M(741, 120, "phryg", 52, [0, 1, 0, 6], [5, 6, 0, 1], { drum: "taiko", bass: "pump", lead: "brass", lead2: "guitar", soft: "voice", arp: "fall" }),
  shadow: M(853, 118, "harm", 58, [0, 5, 3, 4], [0, 1, 5, 4], { drum: "trap", bass: "long", lead: "organ", lead2: "string", soft: "bell", arp: "fall", sw: 0.16 }),
  final: M(977, 150, "harm", 53, [0, 5, 3, 4], [3, 5, 6, 4], { drum: "march", bass: "drive", lead: "brass", lead2: "voice", soft: "organ", arp: "up", arpw: "sawtooth" }),
  // 보스마다 다른 싸움 노래
  boss_fire: M(1031, 172, "minor", 57, [0, 0, 5, 6], [3, 4, 5, 6], { drum: "blast", bass: "gallop", lead: "guitar", lead2: "brass", soft: "guitar", arp: "up", heavy: true }),
  boss_ice: M(1103, 164, "harm", 62, [0, 3, 0, 4], [5, 3, 1, 4], { len: 12, drum: "waltzrock", bass: "drive", lead: "string", lead2: "bell", soft: "bell", arp: "wave", heavy: true }),
  boss_bolt: M(1181, 178, "dorian", 55, [0, 3, 0, 6], [5, 6, 0, 4], { drum: "four", bass: "octave", lead: "chip", lead2: "saw", soft: "chip", arp: "jump", arpw: "square", heavy: true }),
  boss_wind: M(1249, 170, "mixo", 60, [0, 6, 3, 0], [5, 3, 6, 4], { drum: "gallop", bass: "gallop", lead: "brass", lead2: "flute", soft: "string", arp: "up", heavy: true }),
  boss_water: M(1321, 144, "gypsy", 57, [0, 1, 0, 1], [3, 0, 1, 0], { drum: "tribal", bass: "tango", lead: "voice", lead2: "pluck", soft: "harp", arp: "fall", heavy: true, sw: 0.14 }),
  boss_leaf: M(1373, 166, "gypsy", 59, [0, 0, 1, 0], [3, 1, 0, 4], { drum: "samba", bass: "sync", lead: "flute", lead2: "marimba", soft: "marimba", arp: "jump", heavy: true }),
  boss_rock: M(1429, 138, "phryg", 50, [0, 0, 1, 0], [5, 6, 0, 1], { drum: "taiko", bass: "gallop", lead: "guitar", lead2: "brass", soft: "voice", arp: "fall", heavy: true, lift: 1 }),
  boss_shadow: M(1489, 156, "harm", 56, [0, 5, 1, 4], [3, 0, 5, 4], { drum: "brk", bass: "sync", lead: "organ", lead2: "string", soft: "voice", arp: "wave", heavy: true, lift: 1 }),
  lastboss: M(1409, 160, "harm", 55, [0, 5, 3, 4], [0, 6, 5, 4], { drum: "metal", bass: "drive", lead: "string", lead2: "brass", soft: "bell", arp: "up", heavy: true }),
  lastboss2: M(1601, 182, "phryg", 55, [0, 1, 5, 1], [3, 5, 6, 4], { drum: "blast", bass: "gallop", lead: "guitar", lead2: "voice", soft: "organ", arp: "jump", arpw: "sawtooth", heavy: true }),
  // 이야기와 그 밖
  ending: M(2027, 100, "major", 60, [0, 4, 5, 3], [3, 4, 5, 0], { drum: "soft", bass: "long", lead: "string", lead2: "flute", soft: "harp", arp: "wave" }),
  story: M(3301, 84, "minor", 57, [0, 5, 3, 4], [0, 5, 6, 4], { drum: "none", bass: "long", lead: "harp", lead2: "voice", soft: "bell", arp: "wave", lift: 0 }),
  practice: M(3511, 126, "major", 62, [0, 3, 0, 4], [5, 3, 1, 4], { drum: "sway", bass: "walk", lead: "marimba", lead2: "chip", soft: "flute", arp: "alberti", lift: 0 }),
  chase: M(3701, 176, "minor", 59, [0, 0, 5, 4], [3, 3, 5, 6], { drum: "blast", bass: "octave", lead: "square", lead2: "guitar", soft: "chip", arp: "up", heavy: true }),
  over: M(4001, 76, "minor", 57, [0, 3, 5, 4], [5, 3, 0, 4], { drum: "none", bass: "long", lead: "soft", lead2: "string", soft: "bell", arp: "wave", lift: 0 }),
};
/* 한 칸(16분음표)만큼의 소리를 예약 */
function playStep(A, s, step, t, sp, heat) {
  const N = s.N, all = s.bars.length, b0 = Math.floor(step / N), B = b0 < all ? b0 : 4 + (b0 - 4) % (all - 4), b = s.bars[B], i = step % N, D = DRUM[s.drum] || {}, to = A.duck, br = b.s === "br", intro = b.s === "in", on = k => D[k] && D[k][i % D[k].length] === "x", fill = (b.last || b.i % 8 === 7) && i >= N - 4 && s.drum !== "none", hv = s.heavy || heat, beat = !br && !(intro && b.i < 2);
  if (s.sw && i % 4 === 2) t += sp * 2 * s.sw;
  if (beat || (br && i === 0)) {
    if (on("k") || (br && i === 0 && D.k)) { voice(A, t, { f: 165, f1: 44, d: 0.22, v: 0.5, fd: 0.09, to }); hiss(A, t, { f: 2500, d: 0.012, v: 0.09, to }); }
    if (on("t")) { voice(A, t, { f: 118, f1: 52, d: 0.42, v: 0.46, fd: 0.16, to, rev: 0.3 }); hiss(A, t, { ft: "lowpass", f: 700, d: 0.07, v: 0.2, to }); }
    if (on("s")) { hiss(A, t, { ft: "bandpass", f: 1900, d: 0.16, v: 0.27, q: 0.6, to, rev: 0.16 }); voice(A, t, { w: "triangle", f: 235, f1: 150, d: 0.09, v: 0.16, to }); }
    if (on("c")) for (const d of [0, 0.011, 0.022]) hiss(A, t + d, { ft: "bandpass", f: 1500, d: 0.1, v: 0.12, q: 1, to, rev: 0.18 });
    if (on("h")) hiss(A, t, { f: 8200, d: i % 4 === 2 ? 0.05 : 0.025, v: i % 4 === 2 ? 0.065 : 0.035, to });
    if (on("o")) hiss(A, t, { f: 7000, d: 0.13, v: 0.055, to });
    if (on("w")) voice(A, t, { w: "triangle", f: i % 8 < 4 ? 1180 : 880, d: 0.05, v: 0.13, to, rev: 0.2 });
    if (on("m")) for (const f of [523, 811, 1287]) voice(A, t, { w: "square", f, d: 0.16, v: 0.016, to, rev: 0.4 });
    if (on("b")) hiss(A, t, { f: 9500, d: 0.045, v: i % 4 ? 0.028 : 0.05, a: 0.012, to });
  }
  if (fill) { const k = i - (N - 4); if (br || b.i % 8 === 7) voice(A, t, { f: 230 - k * 34, f1: 80, d: 0.18, v: 0.3, fd: 0.12, to, rev: 0.2 }); hiss(A, t, { ft: "bandpass", f: 1900, d: 0.12, v: 0.12 + k * 0.04, q: 0.6, to }); }
  if (b.i === 0 && i === 0 && !intro && s.drum !== "none") hiss(A, t, { f: 5000, d: 0.9, v: br ? 0.05 : 0.09, to, rev: 0.3 });
  if (br && b.last && i === 0) hiss(A, t, { ft: "bandpass", f: 500, f1: 6000, d: sp * N, v: 0.09, a: sp * N * 0.9, to }); // 다시 달려가기 직전의 바람 소리
  // 베이스
  const bp = br || (intro && b.i < 2) ? BASS.long : hv && s.bass === "pump" ? BASS.drive : BASS[s.bass] || BASS.funk, q = bp[i % bp.length];
  if (q && q !== ".") { const n = b.bs + (q === "X" ? 12 : q === "3" ? b.tr[1] - b.tr[0] + (b.tr[1] < b.tr[0] ? 12 : 0) : q === "5" ? 7 : 0); if (bp === BASS.long) voice(A, t, { w: "triangle", f: midi(n), d: sp * (N - 1), v: 0.17, a: 0.03, to }); else { voice(A, t, { w: "sawtooth", f: midi(n), d: sp * (s.bass === "walk" || s.bass === "waltz" || s.bass === "pump" ? 3.2 : 1.8), v: 0.15, lp: 1300, lp1: 260, q: 2.5, to }); if (bp !== BASS.gallop || i % 4 === 0) voice(A, t, { f: midi(n), d: sp * 1.8, v: 0.22, to }); } }
  // 화음 깔기
  if (i === 0) for (const n of b.tr) for (const d of LITE ? [0] : [-7, 7]) voice(A, t, { w: "sawtooth", f: midi(n), d: sp * N * 1.02, v: (br ? 0.026 : 0.017) * (LITE ? 1.6 : 1), det: d, a: 0.18, hold: true, r: 0.25, lp: br ? 800 : 1150, to, rev: 0.35 });
  if (hv && !br && LITE < 2 && (i === 0 || i === 6 || i === 10)) for (const n of b.tr) voice(A, t, { w: "sawtooth", f: midi(n), d: sp * 1.6, v: 0.03, lp: 2600, lp1: 700, to, rev: 0.12 });
  // 잘게 도는 분산화음
  if (i % 2 === 0 || heat || intro) { const P = ARPS[s.arp] || ARPS.wave, o = P[(i >> (heat || intro ? 0 : 1)) % P.length], w = s.arpw || "triangle"; voice(A, t, { w, f: midi((o === 3 ? b.tr[0] + 12 : b.tr[o]) + 12), d: sp * 1.7, v: w === "triangle" ? 0.04 : 0.016, lp: w === "triangle" ? 0 : 2600, to, dly: 0.35 }); }
  // 가락: 절마다 악기가 바뀌고, 두 번째 절에는 겹소리가 붙어요
  const n = b.ld[i]; if (n == null) return; let L = 1; while (L < 8 && i + L < N && b.ld[i + L] == null) L++; const d = sp * L * 0.94, name = br ? s.soft : b.s === "b" ? s.lead2 : s.lead;
  LEAD[name](A, t, midi(n), d, to); if (b.s === "a2" && i % 4 === 0) voice(A, t, { w: "triangle", f: midi(b.tr[2] + 12), d, v: 0.05, a: 0.01, hold: true, to, rev: 0.3 });
}
const Music = {
  song: null, name: "", step: 0, next: 0, timer: null, heat: false,
  play(name) {
    if (this.name === name) return; this.name = name; this.song = SONGS[name] || null; this.step = 0; this.heat = false;
    if (actx) { this.next = actx.currentTime + 0.08; this.sync(); } if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  },
  sync() { if (AU && this.song) AU.dly.delayTime.setTargetAtTime(Math.min(0.9, 60 / this.song.bpm * 0.75), actx.currentTime, 0.05); },
  stop() { this.song = null; this.name = ""; }, restart() { if (actx) { this.next = actx.currentTime + 0.08; this.sync(); } },
  duck(v) { if (AU) AU.duck.gain.setTargetAtTime(v, actx.currentTime, 0.12); },
  tick() {
    if (!actx || !this.song || actx.state !== "running") return; const sp = 60 / (this.song.bpm * (this.heat ? 1.08 : 1)) / 4;
    if (this.next < actx.currentTime - 0.3) this.next = actx.currentTime + 0.03;
    while (this.next < actx.currentTime + 0.16) { if (!muted && vol.m > 0) playStep(AU, this.song, this.step, this.next, sp, this.heat); this.next += sp; this.step++; }
  },
};
