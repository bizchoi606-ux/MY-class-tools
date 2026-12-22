/* ============ 소리 ============ */
let actx = null, master = null, muted = false, noiseBuf = null;
function initAudio() {
  if (actx) { if (actx.state === "suspended") actx.resume(); return; }
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0.7; master.connect(actx.destination);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    Music.restart();
  } catch (e) { actx = null; }
}
function tone(type, f0, f1, dur, vol, t0) {
  if (!actx || muted) return;
  const t = t0 || actx.currentTime;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, t0, hp) {
  if (!actx || muted) return;
  const t = t0 || actx.currentTime;
  const s = actx.createBufferSource(), g = actx.createGain(), f = actx.createBiquadFilter();
  s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = hp || 1000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.02);
}
const seq = (notes, type, step, vol) => { if (!actx) return; const t = actx.currentTime; notes.forEach((f, i) => f && tone(type, f, f, step * 0.95, vol, t + i * step)); };
const sfx = {
  shoot: () => tone("square", 1200, 600, 0.06, 0.06),
  mid: () => tone("square", 700, 300, 0.12, 0.08),
  big: () => { tone("sawtooth", 300, 80, 0.3, 0.1); tone("square", 600, 200, 0.25, 0.05); },
  charge: () => tone("triangle", 600, 1500, 0.07, 0.03),
  jump: () => tone("square", 260, 560, 0.08, 0.04),
  land: () => noise(0.04, 0.05, 0, 400),
  hit: () => tone("square", 200, 80, 0.06, 0.07),
  ding: () => tone("square", 1800, 1800, 0.04, 0.05),
  boom: () => { noise(0.3, 0.12, 0, 200); tone("sawtooth", 200, 40, 0.3, 0.08); },
  hurt: () => tone("sawtooth", 600, 100, 0.25, 0.09),
  heal: () => tone("square", 900, 900, 0.03, 0.05),
  zap: () => { noise(0.2, 0.08, 0, 2000); tone("sawtooth", 1500, 100, 0.3, 0.06); },
  buzz: () => tone("square", 110, 110, 0.12, 0.06),
  fire: () => { noise(0.15, 0.07, 0, 600); tone("sawtooth", 180, 400, 0.15, 0.05); },
  ice: () => tone("triangle", 1400, 2200, 0.1, 0.07),
  wind: () => noise(0.25, 0.07, 0, 1500),
  bubble: () => tone("sine", 400, 900, 0.1, 0.1),
  leaf: () => tone("triangle", 500, 1000, 0.15, 0.07),
  sonic: () => tone("sine", 1600, 2400, 0.12, 0.07),
  menu: () => tone("square", 880, 880, 0.04, 0.05),
  select: () => seq([523, 784, 1046], "square", 0.06, 0.06),
  pick: () => seq([660, 880, 1100], "square", 0.04, 0.05),
  win: () => seq([523, 659, 784, 1046, 0, 784, 1046, 1318], "square", 0.12, 0.07),
  dash: () => { noise(0.14, 0.07, 0, 1200); tone("sawtooth", 220, 520, 0.12, 0.04); },
  kick: () => { tone("square", 380, 760, 0.07, 0.05); noise(0.05, 0.06, 0, 900); },
  spring: () => tone("triangle", 260, 1200, 0.22, 0.14),
  boing: () => tone("triangle", 200, 420, 0.12, 0.08),
  pew: () => tone("square", 900, 320, 0.09, 0.035),
  full: () => { tone("triangle", 900, 1800, 0.16, 0.09); tone("square", 1350, 1350, 0.1, 0.025); },
  check: () => seq([523, 659, 784, 1046], "triangle", 0.07, 0.12),
  gate: () => { noise(0.4, 0.1, 0, 150); tone("sawtooth", 90, 45, 0.4, 0.1); },
  roar: () => { tone("sawtooth", 160, 55, 0.6, 0.13); tone("square", 90, 40, 0.6, 0.06); noise(0.5, 0.08, 0, 300); },
  tell: () => { tone("triangle", 1300, 1300, 0.05, 0.08); if (actx) tone("triangle", 1750, 1750, 0.08, 0.08, actx.currentTime + 0.06); },
  stomp: () => { noise(0.16, 0.1, 0, 120); tone("sine", 130, 40, 0.2, 0.2); },
  crack: () => noise(0.12, 0.08, 0, 1800),
  bit: () => { tone("square", 1180, 1180, 0.04, 0.03); if (actx) tone("square", 1570, 1570, 0.07, 0.03, actx.currentTime + 0.04); },
  dead: () => seq([784, 659, 523, 392, 262], "triangle", 0.12, 0.1),
};

/* 칩튠 음악: 씨앗값으로 만든 원곡 */
function makeSong(seed, bpm, minor, root) {
  const R = mulberry(seed);
  const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const prog = minor ? [0, 5, 2, 6] : [0, 3, 5, 4];
  const rhythm = []; for (let i = 0; i < 16; i++) rhythm.push(i % 4 === 0 || R() < 0.42);
  const bar = (cd, last) => {
    const out = []; let deg = this_deg;
    for (let i = 0; i < 16; i++) {
      if (rhythm[i] && !(last && i > 11)) {
        deg = clamp(deg + [-2, -1, -1, 0, 1, 1, 2][R() * 7 | 0], 0, 11);
        if (i % 8 === 0) {
          for (const off of [0, 1, -1, 2, -2]) { const d = deg + off; if (d >= 0 && [cd, (cd + 2) % 7, (cd + 4) % 7].includes(d % 7)) { deg = d; break; } }
        }
        out.push(root + 12 + scale[deg % 7] + 12 * Math.floor(deg / 7));
      } else out.push(null);
    }
    this_deg = deg; return out;
  };
  let this_deg = 4 + (R() * 3 | 0);
  const bars = [bar(prog[0]), bar(prog[1]), bar(prog[2]), bar(prog[3], true)];
  const lead = [...bars[0], ...bars[1], ...bars[2], ...bars[3], ...bars[0], ...bars[1], ...bar(prog[2]), ...bar(prog[3], true)];
  const bass = [], drum = [];
  for (let b = 0; b < 8; b++) for (let i = 0; i < 16; i++) {
    const r = root - 12 + scale[prog[b % 4]];
    bass.push(i % 2 === 0 ? r + (i % 4 === 2 ? 12 : 0) : null);
    drum.push(i % 8 === 0 ? 1 : i % 8 === 4 ? 2 : i % 2 === 0 ? 3 : 0);
  }
  return { bpm, lead, bass, drum, arp: prog.map(c => [0, 2, 4, 6].map(k => root + 12 + scale[(c + k) % 7] + (c + k > 6 ? 12 : 0))) };
}
const SONGS = {
  title: makeSong(7, 132, false, 60), select: makeSong(21, 120, false, 62),
  fire: makeSong(101, 150, true, 57), ice: makeSong(202, 140, false, 62), bolt: makeSong(303, 158, true, 55),
  wind: makeSong(404, 144, false, 64), water: makeSong(505, 128, true, 60), leaf: makeSong(606, 138, false, 57),
  rock: makeSong(707, 146, true, 52), shadow: makeSong(808, 132, true, 58), final: makeSong(909, 152, true, 53),
  boss: makeSong(999, 168, true, 57), lastboss: makeSong(1313, 174, true, 55), ending: makeSong(2024, 112, false, 60),
};
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const Music = {
  song: null, name: "", step: 0, next: 0, timer: null,
  play(name) {
    if (this.name === name) return;
    this.name = name; this.song = SONGS[name] || null; this.step = 0;
    if (actx) this.next = actx.currentTime + 0.06;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  },
  stop() { this.song = null; this.name = ""; },
  restart() { if (actx) this.next = actx.currentTime + 0.06; },
  tick() {
    if (!actx || !this.song) return;
    const s = this.song, sp = 60 / s.bpm / 4;
    if (this.next < actx.currentTime - 0.3) this.next = actx.currentTime + 0.02;
    while (this.next < actx.currentTime + 0.12) {
      if (!muted) {
        const L = s.lead.length, i = this.step % L, n = s.lead[i];
        if (n != null) { let len = 1; while (len < 4 && s.lead[(i + len) % L] == null) len++; tone("square", midi(n), midi(n), sp * len * 0.85, 0.034, this.next); tone("square", midi(n), midi(n), sp * len * 0.7, 0.011, this.next + sp * 3); }
        const bar = Math.floor(i / 16); tone("triangle", midi(s.arp[bar % 4][[0, 2, 1, 3][i % 4]]), midi(s.arp[bar % 4][[0, 2, 1, 3][i % 4]]), sp * 0.8, bar >= 4 ? 0.036 : 0.02, this.next);
        const b = s.bass[i]; if (b != null) tone("triangle", midi(b), midi(b), sp * 0.9, 0.11, this.next);
        const d = s.drum[i];
        if (d === 1) tone("sine", 150, 40, 0.1, 0.18, this.next);
        else if (d === 2) noise(0.08, 0.06, this.next, 1200);
        else if (d === 3) noise(0.02, 0.02, this.next, 6000);
      }
      this.next += sp; this.step++;
    }
  },
};

