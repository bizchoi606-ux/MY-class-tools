"use strict";
/* ───── 소리 ─────
   음원 파일 없이 브라우저가 바로 연주한다. 곡은 아래 TUNES에 글자로 적혀 있다.
   DB.bgm 배경음악, DB.sfx 효과음. 처음부터 끄고 싶으면 core.js의 DB에서 true를 false로 바꾼다. */
let AC = null, OUT = null, NOISE = null;
function audio() {
  if (AC) return AC; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  try { AC = new C(); OUT = AC.createDynamicsCompressor(); OUT.threshold.value = -14; OUT.ratio.value = 5; OUT.connect(AC.destination); } catch (e) { AC = null; } return AC;
}
/* 브라우저는 사람이 한 번 눌러야 소리를 내 준다 */
function wake() { if (!DB.bgm && !DB.sfx) return; if (audio() && AC.state !== "running" && !document.hidden) AC.resume().catch(() => {}); BGM.start(); }
for (const n of ["pointerdown", "pointerup", "click", "keydown"]) addEventListener(n, wake, true);
document.addEventListener("visibilitychange", () => { if (!AC) return; document.hidden ? AC.suspend().catch(() => {}) : AC.resume().catch(() => {}); });

/* 음 하나 */
function voice(c, out, f, t, d, type, v, to) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); }
/* 쉭, 펑, 첨벙 */
function hiss(c, out, t, d, v, kind, f, to) {
  if (!NOISE || NOISE.sampleRate !== c.sampleRate) { NOISE = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = NOISE.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = NOISE; q.type = kind; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(q).connect(g).connect(out); s.start(t, Math.random() * .4, d + .02);
}
const canPlay = () => DB.sfx && AC && AC.state === "running";
function tone(f, d = .09, type = "square", v = .05, to, at = 0) { if (canPlay()) try { voice(AC, OUT, f, AC.currentTime + at, d, type, v, to); } catch (e) {} } // 소리가 잘못되어도 게임은 멈추지 않게
function noise(d, v, kind, f, to, at = 0) { if (canPlay()) try { hiss(AC, OUT, AC.currentTime + at, d, v, kind, f, to); } catch (e) {} }
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], up = n => SCALE[Math.min(SCALE.length - 1, Math.max(0, Math.round(n) || 0))];
const run = (l, gap, d, type = "square", v = .05) => l.forEach((f, i) => tone(f, d, type, v, 0, i * gap));
const sfx = {
  /* 두루 쓰는 소리 */
  click: () => tone(760, .05, "square", .035, 980), tap: () => tone(520, .05), go: () => run([523, 784], .09, .14), tick: () => tone(1250, .05, "square", .04),
  good: () => run([660, 990], .06, .1), great: () => run([523, 659, 784, 1047], .07, .12), bad: () => { tone(220, .24, "sawtooth", .05, 90); tone(207, .24, "square", .025, 85); },
  over: () => run([523, 440, 392, 330], .13, .2, "triangle", .1), fan: () => { run([523, 523, 523, 659, 784, 1047], .1, .16, "square", .055); run([262, 330, 392, 523], .15, .3, "triangle", .09); }, star: i => { tone(1047 + i * 262, .3, "triangle", .12); tone(2093 + i * 524, .22, "sine", .05, 0, .04); },
  /* 물건 */
  nut: () => tone(700, .07, "square", .045, 900), coin: () => run([988, 1319], .06, .14, "square", .045), gem: () => run([1047, 1319, 1568, 2093], .05, .16, "triangle", .1), item: () => run([392, 523, 659, 784, 1047], .045, .09),
  boom: () => { noise(.45, .22, "lowpass", 1400, 90); tone(130, .35, "triangle", .16, 40); }, splash: () => { noise(.34, .13, "bandpass", 900, 2600); noise(.2, .06, "highpass", 3200, 0, .08); }, small: () => noise(.14, .05, "bandpass", 1500, 2600), swish: () => noise(.13, .06, "bandpass", 700, 2200),
  jump: () => tone(300, .15, "square", .04, 760), jump2: () => tone(480, .17, "square", .04, 1150), flip: () => { noise(.05, .06, "highpass", 2500); tone(420, .05, "triangle", .09, 620); },
  /* 게임마다 */
  drop: () => { tone(170, .11, "triangle", .2, 90); noise(.06, .08, "lowpass", 900); }, perfect: n => { tone(170, .1, "triangle", .16, 90); tone(up(n), .14, "square", .05); tone(up(n + 2), .16, "square", .04, 0, .06); }, reel: () => run([392, 587, 784, 1175], .06, .12, "square", .05),
  merge: v => { const n = Math.log2(v); tone(up(n - 2), .12, "square", .05); tone(up(n), .14, "triangle", .1, 0, .05); }, eat: n => { tone(up(n % 8), .07, "square", .05); tone(up(n % 8 + 1), .1, "square", .05, 0, .06); },
  pad: () => tone(330, .06, "square", .05, 440), brick: () => { noise(.07, .09, "highpass", 1800); tone(880, .06, "square", .035, 660); }, lose: () => run([392, 330, 262], .1, .16, "sawtooth", .045),
  pull: p => tone(p ? 210 : 262, .07, "square", .05, p ? 260 : 330), puck: () => { tone(620, .05, "square", .055, 420); noise(.04, .07, "highpass", 2600); }, goal: () => { run([659, 784, 1047, 1319], .08, .16); noise(.6, .07, "bandpass", 900, 1700); },
  /* 큰 게임 */
  shot: () => tone(980, .05, "square", .014, 420), pop: () => { noise(.09, .07, "lowpass", 2400, 400); tone(300, .08, "square", .035, 120); }, zap: () => tone(1400, .16, "sawtooth", .03, 300), turbo: () => { noise(.7, .1, "bandpass", 500, 2800); tone(180, .5, "sawtooth", .04, 760); }, skid: () => noise(.12, .035, "bandpass", 2400, 1800),
  spring: () => { tone(260, .28, "square", .05, 1300); tone(390, .28, "triangle", .08, 1900); }, spill: () => run([1319, 1175, 1047, 880, 784], .045, .1, "square", .045), put: () => tone(420, .1, "triangle", .14, 210), wave: () => { noise(.4, .16, "bandpass", 700, 2200); tone(150, .22, "triangle", .13, 60); }, warn: () => run([440, 330, 440, 330], .16, .18, "square", .05),
  lamp: on => on ? run([587, 880], .04, .1, "triangle", .1) : run([587, 392], .04, .1, "triangle", .1), spin: () => tone(330 + Math.random() * 220, .03, "square", .025), stop: () => { tone(196, .09, "square", .055, 150); tone(784, .1, "triangle", .08, 0, .04); }, key: () => tone(900 + Math.random() * 240, .025, "square", .014)
};

/* ───── 배경음악 (모두 이 오락실을 위해 새로 지은 짧은 곡) ─────
   lead 한 칸이 8분음표, | 가 마디. c5 음이름과 높이, - 이어서, . 쉼. chord 마디마다 하나 (G/C처럼 쓰면 반 마디씩).
   bass·arp·drum 반주 모양: 여덟 칸 중 울리는 자리 (숫자는 화음의 몇 번째 음, k 큰북 s 작은북 h 심벌) */
const TUNES = {
  menu: {bpm: 112, v: 1, wave: "square", chord: "C Am F G C Am G C", bass: "1...5...", arp: "..3...3.", drum: "k.h.s.h.", lead: "e5 - g5 - e5 d5 c5 -|a4 - c5 - e5 - - .|f5 - e5 d5 c5 - a4 -|b4 - d5 - g4 - - .|e5 - g5 - c6 b5 g5 -|a5 - e5 - c5 - - .|f5 e5 d5 - g5 f5 d5 -|c5 - e5 - c5 - . ."},
  quick: {bpm: 152, v: .95, wave: "square", chord: "G D Em C G D C G", bass: "1.5.1.5.", arp: "3.3.3.3.", drum: "khshkhsh", lead: "g5 . g5 b5 d6 - b5 g5|a5 . a5 f#5 d5 - f#5 a5|b5 . b5 g5 e5 - g5 b5|c6 b5 a5 g5 e5 - - .|g5 . g5 b5 d6 - e6 d6|a5 . d6 a5 f#5 - a5 -|g5 e5 g5 c6 b5 a5 g5 e5|g5 - d5 - g5 - . ."},
  focus: {bpm: 88, v: .75, wave: "triangle", chord: "F Bb F C Dm Bb C F", bass: "1.......", arp: "1.3.5.3.", drum: "........", lead: "a5 - - - c6 - - -|bb5 - - - f5 - - -|a5 - - - f5 - g5 -|g5 - - - - - . .|f5 - - - a5 - - -|bb5 - - - d6 - - -|c6 - - - bb5 - g5 -|f5 - - - - - . ."},
  brain: {bpm: 118, v: .85, wave: "square", chord: "D Bm G A D Bm A D", bass: "1...1.5.", arp: ".3.5.3.5", drum: "k..hk..h", lead: "d5 . f#5 . a5 . f#5 .|b4 . d5 . f#5 . d5 .|g5 . b5 . a5 g5 f#5 .|e5 . c#5 . e5 - . .|f#5 . a5 . d6 . a5 .|b5 . f#5 . d5 . f#5 .|e5 g5 f#5 e5 c#5 - e5 -|d5 . a4 . d5 - . ."},
  words: {bpm: 104, v: .85, wave: "square", chord: "C F G C Am F G C", bass: "1...5...", arp: "..3.5.3.", drum: "h...h...", lead: "e5 f5 g5 - e5 - c5 -|a5 - g5 f5 a5 - c5 .|b5 - a5 g5 d5 - g5 .|e5 - g5 - c5 - . .|c6 - b5 a5 e5 - a5 .|a5 - g5 f5 c5 - f5 .|g5 f5 e5 d5 g5 - b4 .|c5 - - - c5 - . ."},
  write: {bpm: 70, v: .6, wave: "triangle", chord: "F Dm Bb C F Dm Gm C", bass: "1.......", arp: "1.3.5.3.", drum: "........", lead: "c5 - - - a4 - - -|d5 - - - f5 - - -|d5 - - c5 bb4 - - -|c5 - - - g4 - . .|a4 - c5 - f5 - - -|a5 - - - f5 - d5 -|bb4 - - - d5 - - -|e5 - - - g4 - . ."},
  arcade: {bpm: 146, v: .95, wave: "square", chord: "Am F G Em Am F G Am", bass: "11.11.15", arp: "3.5.3.5.", drum: "k.shk.sh", lead: "a5 a5 . c6 . a5 e5 .|f5 f5 . a5 . f5 c5 .|g5 g5 . b5 . g5 d5 .|e5 - g5 - b5 - g5 e5|a5 a5 . c6 . e6 c6 .|a5 . f5 . c6 - a5 .|b5 . g5 . d6 - b5 g5|a5 - e5 - a5 - . ."},
  duel: {bpm: 138, v: .95, wave: "square", chord: "C C F G C C G C", bass: "1.1.5.5.", arp: ".3.3.3.3", drum: "k.s.k.ss", lead: "c5 . c5 e5 g5 - g5 .|e5 . e5 g5 c6 - g5 .|a5 . a5 c6 f5 - a5 .|g5 . f5 . d5 - g5 .|c5 . c5 e5 g5 - g5 .|c6 . g5 . e5 - g5 .|b5 a5 g5 f5 d5 - g5 .|c5 . g5 . c6 - . ."},
  cozy: {bpm: 100, v: .8, wave: "triangle", chord: "F Am Bb C F Dm Gm C", bass: "1...5...", arp: "..3.5.3.", drum: "k...h...", lead: "a5 - c6 a5 f5 - g5 -|e5 - g5 - c5 - - .|d5 - f5 d5 bb4 - d5 f5|e5 - d5 - g5 - . .|c6 - a5 f5 a5 - c6 -|d6 - c6 a5 f5 - - .|bb5 a5 g5 - d5 - f5 -|e5 - g5 - f5 - . ."},
  race: {bpm: 160, v: .95, wave: "square", chord: "E E A B E Dbm A B", bass: "11511151", arp: "..3...3.", drum: "k.s.kks.", lead: "e5 . b4 e5 g#5 - e5 .|g#5 . e5 g#5 b5 - - .|c#6 . b5 a5 e5 - a5 .|b5 a5 f#5 d#5 b4 - . .|e5 . g#5 b5 e6 - b5 .|c#6 . g#5 . e5 - g#5 .|a5 . b5 c#6 b5 a5 e5 .|f#5 . d#5 . b4 - . ."},
  sky: {bpm: 142, v: .95, wave: "square", chord: "Dm Dm Bb C Dm F Gm A", bass: "1.111.15", arp: "3.5.3.5.", drum: "k.ssk.s.", lead: "d5 - . a4 d5 e5 f5 -|a5 - . f5 d5 - - .|bb5 - a5 . f5 - d5 .|g5 - e5 . c5 - e5 .|f5 - . d5 a5 - f5 .|c6 - . a5 f5 - a5 .|bb5 a5 g5 . d5 - g5 .|a5 - - e5 c#5 - . ."},
  splash: {bpm: 134, v: .95, wave: "square", chord: "F Dm Bb C F Dm Gm C", bass: "1..5.1.5", arp: ".3.5.3.5", drum: "k.hsk.hs", lead: "f5 . a5 . c6 . a5 f5|d5 . f5 . a5 - . .|bb5 . a5 . g5 f5 d5 .|e5 . g5 . c5 - . .|f5 f5 . a5 c6 . d6 c6|a5 . f5 . d5 - f5 .|g5 . bb5 a5 g5 . d5 .|e5 . c5 . g5 - . ."},
  dash: {bpm: 164, v: .95, wave: "square", chord: "C G Am F C G F G", bass: "1.151.15", arp: "3.5.3.5.", drum: "khshkhss", lead: "g5 - e5 g5 c6 - . b5|b5 - g5 . d5 - g5 .|c6 - b5 a5 e5 - a5 .|a5 - g5 f5 c5 - . .|e5 . g5 . c6 . e6 .|d6 - b5 . g5 - b5 .|c6 . a5 . f5 . a5 c6|b5 a5 g5 . d5 - . ."},
  /* 리듬 게임에서만 쓰는 옛 명곡 (지은이가 오래전에 세상을 떠나 누구나 쓸 수 있는 곡). 화음 G/C는 마디의 앞 절반/뒤 절반 */
  joy: {bpm: 150, v: 1, wave: "square", chord: "C G C C/G C G C G/C G G G Am/G C G C G/C", bass: "1...5...", arp: "..3...3.", drum: "k.h.s.h.", lead: "e5 - e5 - f5 - g5 -|g5 - f5 - e5 - d5 -|c5 - c5 - d5 - e5 -|e5 - - d5 d5 - - -|e5 - e5 - f5 - g5 -|g5 - f5 - e5 - d5 -|c5 - c5 - d5 - e5 -|d5 - - c5 c5 - - -|d5 - d5 - e5 - c5 -|d5 - e5 f5 e5 - c5 -|d5 - e5 f5 e5 - d5 -|c5 - d5 - g4 - - -|e5 - e5 - f5 - g5 -|g5 - f5 - e5 - d5 -|c5 - c5 - d5 - e5 -|d5 - - c5 c5 - - -"},
  bell: {bpm: 186, v: 1, wave: "square", chord: "C C C C F C D G C C C C F C G C", bass: "1...5...", arp: "..3...5.", drum: "k.hhs.hh", lead: "e5 - e5 - e5 - - -|e5 - e5 - e5 - - -|e5 - g5 - c5 - - d5|e5 - - - - - . .|f5 - f5 - f5 - - f5|f5 - e5 - e5 - e5 e5|e5 - d5 - d5 - e5 -|d5 - - - g5 - - -|e5 - e5 - e5 - - -|e5 - e5 - e5 - - -|e5 - g5 - c5 - - d5|e5 - - - - - . .|f5 - f5 - f5 - - f5|f5 - e5 - e5 - e5 e5|g5 - g5 - f5 - d5 -|c5 - - - - - . ."},
  cancan: {bpm: 176, v: 1, wave: "square", chord: "C/G C/F G C/G C/G C/F G C", bass: "1.5.1.5.", arp: ".3.3.3.3", drum: "k.s.k.s.", lead: "c5 - - - d5 f5 e5 d5|g5 - g5 - g5 a5 e5 f5|d5 - d5 - d5 f5 e5 d5|c5 c6 b5 a5 g5 f5 e5 d5|c5 - - - d5 f5 e5 d5|g5 - g5 - g5 a5 e5 f5|d5 - d5 - d5 f5 e5 d5|c5 g5 d5 e5 c5 - - -"},
  tell: {bpm: 214, v: 1, wave: "square", chord: "C C C C/G C C C C", bass: "1...1...", arp: "3.5.3.5.", drum: "k.hhk.hh", lead: "g4 - g4 g4 g4 - g4 g4|c5 - d5 - e5 - g4 g4|g4 - g4 g4 g4 - g4 g4|c5 - e5 e5 d5 - b4 -|g4 - g4 g4 g4 - g4 g4|c5 - d5 - e5 - c5 e5|g5 - - - - f5 e5 d5|c5 - e5 - c5 - . ."},
  turk: {bpm: 206, v: 1, wave: "square", chord: "E Am Am Am Am Em Em Em/B Em/C C G/C C G/Am Am E/Am Am", bass: "1...5...", arp: "..3...3.", drum: "k...s...", lead: "b4 - - - b4 a4 g#4 a4|c5 - . . d5 c5 b4 c5|e5 - . . f5 e5 d#5 e5|b5 a5 g#5 a5 b5 a5 g#5 a5|c6 - - - a5 - c6 -|b5 - a5 - g5 - a5 -|b5 - a5 - g5 - a5 -|b5 - a5 - g5 - f#5 -|e5 - - - e5 - f5 -|g5 - g5 - a5 g5 f5 e5|d5 - - - e5 - f5 -|g5 - g5 - a5 g5 f5 e5|d5 - - - c5 - d5 -|e5 - e5 - f5 e5 d5 c5|b4 - - - c5 - d5 -|e5 - e5 - f5 e5 d5 c5"},
  /* 새로 지은 빠른 곡 */
  storm: {bpm: 196, v: 1, wave: "square", chord: "Am F C G Am F Dm E Am C F E Dm Am E Am", bass: "11.11.15", arp: "3.5.3.5.", drum: "k.hsk.hs", lead: "a5 - e5 a5 c6 - b5 a5|a5 g5 f5 a5 c6 - a5 -|g5 - e5 g5 c6 b5 g5 e5|d5 e5 g5 b5 d6 - b5 -|e6 d6 c6 b5 a5 - e5 a5|f5 a5 c6 a5 f5 - a5 -|d5 f5 a5 d6 c6 b5 a5 f5|g#5 - b5 - e6 - - -|e6 - c6 a5 e6 d6 c6 a5|g5 c6 e6 c6 g5 - c6 -|a5 c6 f5 a5 c6 a5 f5 c5|e5 g#5 b5 e6 b5 g#5 e5 -|f5 a5 d6 a5 f6 - d6 -|e6 c6 a5 c6 e6 - c6 a5|b5 g#5 e5 g#5 b5 d6 c6 b5|a5 - e5 - a5 - . ."}
};
const SEMI = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11}, midi = n => { const m = /^([a-g])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }, hz = m => 440 * 2 ** ((m - 69) / 12);
for (const T of Object.values(TUNES)) {
  T.ch = T.chord.split(" ").flatMap(s => s.includes("/") ? s.split("/") : [s, s]).map(s => { const m = /^([A-G]b?)(m?)$/.exec(s), r = midi(m[1].toLowerCase() + "3"); return [r, r + (m[2] ? 3 : 4), r + 7]; }); T.notes = [];
  T.lead.split("|").flatMap(b => b.trim().split(/\s+/)).forEach(s => { const L = T.notes; if (s === "-") { const p = L.findLast(q => q); p.len++; L.push(null); } else L.push(s === "." ? null : {m: midi(s), len: 1}); });
}
/* i번째 칸을 t에 울린다. 세 번째 바퀴는 가락을 쉬고 반주만 들려준다 */
function step(c, out, T, i, t, d) {
  const n = T.notes.length, k = i % n, turn = Math.floor(i / n) % 3, ch = T.ch[k >> 2], s = k % 8, v = T.v, at = x => ch["135".indexOf(x)], q = T.notes[k];
  if (q && turn < 2) { voice(c, out, hz(q.m), t, d * q.len * .95 + .04, T.wave, (T.wave === "square" ? .034 : .1) * v); if (turn === 1) { let h = ch[0] + 24; for (const x of [...ch, ...ch.map(y => y + 12), ...ch.map(y => y + 24)]) if (x < q.m - 2) h = x; voice(c, out, hz(h), t, d * q.len * .9 + .04, "triangle", .045 * v); } }
  const b = T.bass[s], a = T.arp[s], r = T.drum[s]; if (b !== ".") voice(c, out, hz(at(b) - 12), t, d * 1.7, "triangle", .13 * v); if (a !== ".") voice(c, out, hz(at(a) + (turn === 2 ? 24 : 12)), t, d * 1.2, turn === 2 ? T.wave : "triangle", (turn === 2 && T.wave === "square" ? .026 : .055) * v);
  if (r === "k") voice(c, out, 140, t, .11, "sine", .2 * v, 45); else if (r === "s") hiss(c, out, t, .09, .05 * v, "bandpass", 1900); else if (r === "h") hiss(c, out, t, .03, .025 * v, "highpass", 7000);
}
const BGM = {
  want: null, now: null, bus: null, i: 0, next: 0, rate: 1, id: 0,
  /* 틀 곡을 정한다. null이면 조용히 */
  play(name) { this.rate = 1; this.want = name; this.start(); },
  start() {
    const go = DB.bgm ? this.want : null; if (go === this.now) return; this.cut(); if (!go || !AC) return;
    this.now = go; this.bus = AC.createGain(); this.bus.gain.value = 1; this.bus.connect(OUT); this.i = 0; this.next = AC.currentTime + .12; this.id = setInterval(() => this.feed(), 60); this.feed();
  },
  cut() { clearInterval(this.id); const b = this.bus; this.now = this.bus = null; if (b) { const t = AC.currentTime; b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .18); setTimeout(() => b.disconnect(), 900); } },
  /* 조금 앞까지만 미리 적어 둔다. 늦었으면 지금부터 다시 */
  feed() { if (AC.state !== "running") return; const T = TUNES[this.now], t = AC.currentTime; if (this.next < t) this.next = t + .05; while (this.next < t + .28) { const d = 30 / T.bpm / this.rate; step(AC, this.bus, T, this.i++, this.next, d); this.next += d; } }
};
