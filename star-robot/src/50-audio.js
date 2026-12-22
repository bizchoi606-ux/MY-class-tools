/* ============ 소리: 악기를 겹겹이 쌓는 작은 신시사이저 ============ */
let actx = null, AU = null, muted = false;
const vol = { m: 4, s: 4 }; // 음악·효과음 크기 (0~5)
function buildAudio(ac) {
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16; comp.connect(ac.destination);
  const master = G(0.85, comp), mus = G(1, master), sfx = G(1, master), duck = G(1, mus);
  // 울림: 잡음이 서서히 사라지는 소리로 방의 울림을 흉내
  const len = Math.floor(ac.sampleRate * 1.5), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const rev = ac.createConvolver(); rev.buffer = ir; rev.connect(G(0.3, master));
  const dly = ac.createDelay(1), fb = G(0.34), dl = ac.createBiquadFilter(); dl.type = "lowpass"; dl.frequency.value = 2600; dly.delayTime.value = 0.3; dly.connect(dl); dl.connect(fb); fb.connect(dly); dl.connect(G(0.42, duck));
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  return { ac, master, mus, sfx, duck, rev, dly, nb };
}
function applyVol() { if (!AU) return; const t = actx.currentTime; AU.mus.gain.setTargetAtTime(muted ? 0 : [0, 0.18, 0.33, 0.5, 0.68, 0.92][vol.m], t, 0.03); AU.sfx.gain.setTargetAtTime(muted ? 0 : [0, 0.6, 1.05, 1.55, 2.1, 2.9][vol.s], t, 0.03); }
function initAudio() {
  if (actx) { if (actx.state === "suspended" && !document.hidden) actx.resume(); return; }
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); AU = buildAudio(actx); applyVol(); Music.restart(); } catch (e) { actx = null; AU = null; }
}
document.addEventListener("visibilitychange", () => { if (!actx) return; if (document.hidden) actx.suspend(); else actx.resume().then(() => Music.restart()); });
/* 음 하나: 파형 → (필터) → 크기 변화 → 내보내기 */
function voice(A, t, o) {
  const ac = A.ac, os = ac.createOscillator(), g = ac.createGain(), a = o.a || 0.003, d = o.d;
  os.type = o.w || "sine"; os.frequency.setValueAtTime(o.f, t); if (o.f1) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + (o.fd || d)); if (o.det) os.detune.value = o.det;
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + Math.min(0.25, d)); l.connect(lg); lg.connect(os.detune); l.start(t); l.stop(t + d + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + a);
  if (o.hold) { g.gain.setValueAtTime(o.v, t + Math.max(a, d - (o.r || 0.06))); g.gain.linearRampToValueAtTime(0.0001, t + d); } else g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  let n = os; if (o.lp) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = o.q || 0.8; f.frequency.setValueAtTime(o.lp, t); if (o.lp1) f.frequency.exponentialRampToValueAtTime(o.lp1, t + (o.ld || d)); n.connect(f); n = f; }
  n.connect(g); g.connect(o.to || A.sfx); if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(A.rev); } if (o.dly) { const s = ac.createGain(); s.gain.value = o.dly; g.connect(s); s.connect(A.dly); }
  os.start(t); os.stop(t + d + 0.03);
}
function hiss(A, t, o) {
  const ac = A.ac, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = A.nb; f.type = o.ft || "highpass"; f.frequency.setValueAtTime(o.f || 1000, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.d); f.Q.value = o.q || 0.8;
  g.gain.setValueAtTime(o.a ? 0.0001 : o.v, t); if (o.a) g.gain.linearRampToValueAtTime(o.v, t + o.a); g.gain.exponentialRampToValueAtTime(0.0008, t + o.d);
  s.connect(f); f.connect(g); g.connect(o.to || A.sfx); if (o.rev) { const r = ac.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(A.rev); } s.start(t, Math.random() * 0.5); s.stop(t + o.d + 0.02);
}
/* 효과음: 몸통 소리 + 부딪는 소리 + 울림을 겹쳐 묵직하게 */
const fxLast = {};
const sfx = {}, FX = {
  shoot: (A, t) => { voice(A, t, { w: "square", f: 1500, f1: 420, d: 0.09, v: 0.07, lp: 5200, lp1: 1200 }); voice(A, t, { f: 520, f1: 160, d: 0.07, v: 0.12 }); hiss(A, t, { f: 3500, d: 0.03, v: 0.06 }); },
  slash: (A, t) => { hiss(A, t, { ft: "bandpass", f: 5200, f1: 1400, d: 0.13, v: 0.2, a: 0.005, q: 1.1 }); voice(A, t, { w: "sawtooth", f: 1700, f1: 380, d: 0.12, v: 0.05, lp: 6000, lp1: 1500 }); },
  punch: (A, t) => { voice(A, t, { f: 210, f1: 60, d: 0.11, v: 0.26 }); hiss(A, t, { f: 1300, d: 0.05, v: 0.16 }); },
  bow: (A, t) => { voice(A, t, { w: "triangle", f: 420, f1: 1500, d: 0.06, v: 0.12 }); hiss(A, t, { ft: "bandpass", f: 3800, f1: 7000, d: 0.12, v: 0.1, a: 0.01, q: 1.3 }); },
  mid: (A, t) => { voice(A, t, { w: "sawtooth", f: 900, f1: 200, d: 0.18, v: 0.09, lp: 4200, lp1: 700, rev: 0.2 }); voice(A, t, { f: 300, f1: 80, d: 0.16, v: 0.2 }); hiss(A, t, { f: 1800, d: 0.07, v: 0.09 }); },
  big: (A, t) => { voice(A, t, { w: "sawtooth", f: 700, f1: 70, d: 0.42, v: 0.13, lp: 5000, lp1: 300, rev: 0.5 }); voice(A, t, { w: "sawtooth", f: 708, f1: 73, d: 0.42, v: 0.1, det: 14, lp: 4000, lp1: 300 }); voice(A, t, { f: 170, f1: 38, d: 0.4, v: 0.42 }); hiss(A, t, { ft: "bandpass", f: 2600, f1: 300, d: 0.3, v: 0.2, rev: 0.4 }); },
  charge: (A, t) => voice(A, t, { w: "triangle", f: 420 + Math.random() * 60, f1: 900, d: 0.12, v: 0.03, a: 0.03 }),
  full: (A, t) => { voice(A, t, { w: "triangle", f: 1175, d: 0.3, v: 0.12, rev: 0.6 }); voice(A, t + 0.05, { w: "triangle", f: 1760, d: 0.4, v: 0.11, rev: 0.7 }); },
  jump: (A, t) => { voice(A, t, { w: "triangle", f: 240, f1: 620, d: 0.13, v: 0.14 }); hiss(A, t, { f: 1400, f1: 4000, d: 0.09, v: 0.035 }); },
  land: (A, t) => { voice(A, t, { f: 150, f1: 60, d: 0.08, v: 0.2 }); hiss(A, t, { ft: "lowpass", f: 900, d: 0.06, v: 0.1 }); },
  dash: (A, t) => { hiss(A, t, { ft: "bandpass", f: 700, f1: 3600, d: 0.24, v: 0.24, a: 0.02, q: 1.2, rev: 0.2 }); voice(A, t, { w: "sawtooth", f: 130, f1: 330, d: 0.17, v: 0.06, lp: 1500 }); },
  kick: (A, t) => { voice(A, t, { w: "triangle", f: 320, f1: 760, d: 0.1, v: 0.14 }); hiss(A, t, { ft: "bandpass", f: 1500, d: 0.06, v: 0.2 }); },
  spring: (A, t) => { voice(A, t, { w: "triangle", f: 220, f1: 1150, d: 0.28, v: 0.2, rev: 0.3 }); voice(A, t, { w: "square", f: 110, f1: 560, d: 0.22, v: 0.03, lp: 1800 }); },
  boing: (A, t) => voice(A, t, { w: "triangle", f: 190, f1: 430, d: 0.13, v: 0.09 }),
  pew: (A, t) => voice(A, t, { w: "square", f: 1100, f1: 260, d: 0.12, v: 0.04, lp: 3000, lp1: 700 }),
  hit: (A, t) => { hiss(A, t, { ft: "bandpass", f: 2200, f1: 600, d: 0.06, v: 0.24, q: 0.7 }); voice(A, t, { w: "square", f: 260, f1: 90, d: 0.07, v: 0.08, lp: 2200 }); voice(A, t, { f: 190, f1: 70, d: 0.08, v: 0.2 }); },
  weak: (A, t) => { FX.hit(A, t); voice(A, t, { w: "sawtooth", f: 1320, f1: 330, d: 0.3, v: 0.1, lp: 5000, lp1: 600, rev: 0.5 }); voice(A, t, { f: 130, f1: 40, d: 0.3, v: 0.42 }); },
  ding: (A, t) => { voice(A, t, { w: "triangle", f: 2093, d: 0.09, v: 0.06 }); voice(A, t, { f: 3140, d: 0.06, v: 0.03 }); },
  boom: (A, t) => { hiss(A, t, { ft: "lowpass", f: 3200, f1: 140, d: 0.55, v: 0.42, rev: 0.4 }); voice(A, t, { f: 120, f1: 32, d: 0.45, v: 0.5 }); hiss(A, t, { f: 3000, d: 0.08, v: 0.12 }); },
  mega: (A, t) => { hiss(A, t, { ft: "lowpass", f: 5000, f1: 70, d: 1.7, v: 0.55, rev: 1 }); voice(A, t, { f: 110, f1: 24, d: 1.4, v: 0.7 }); voice(A, t, { w: "sawtooth", f: 220, f1: 30, d: 1.1, v: 0.16, lp: 1200, lp1: 120, rev: 0.6 }); },
  hurt: (A, t) => { voice(A, t, { w: "sawtooth", f: 520, f1: 90, d: 0.28, v: 0.14, lp: 2600, lp1: 400 }); hiss(A, t, { ft: "bandpass", f: 1200, d: 0.12, v: 0.22 }); voice(A, t, { f: 150, f1: 50, d: 0.18, v: 0.3 }); },
  heal: (A, t) => arp(A, t, [784, 988, 1175], 0.05, "triangle", 0.1, 0.4),
  zap: (A, t) => { hiss(A, t, { ft: "bandpass", f: 5200, f1: 900, d: 0.3, v: 0.24, q: 2, rev: 0.4 }); for (let i = 0; i < 3; i++) voice(A, t + i * 0.035, { w: "sawtooth", f: 1900 - i * 420, f1: 110, d: 0.11, v: 0.07, lp: 6000 }); voice(A, t, { f: 90, f1: 45, d: 0.22, v: 0.26 }); },
  buzz: (A, t) => { voice(A, t, { w: "square", f: 118, d: 0.09, v: 0.07, lp: 900, hold: true }); voice(A, t + 0.11, { w: "square", f: 104, d: 0.12, v: 0.07, lp: 900, hold: true }); },
  fire: (A, t) => { hiss(A, t, { ft: "bandpass", f: 420, f1: 1700, d: 0.42, v: 0.32, a: 0.03, q: 0.6, rev: 0.25 }); voice(A, t, { w: "sawtooth", f: 85, f1: 150, d: 0.3, v: 0.08, lp: 700 }); },
  ice: (A, t) => { for (const [f, d] of [[2093, 0], [2637, 0.03], [3136, 0.06]]) voice(A, t + d, { f, d: 0.22, v: 0.07, rev: 0.7 }); hiss(A, t, { f: 6000, d: 0.09, v: 0.07 }); },
  wind: (A, t) => hiss(A, t, { ft: "bandpass", f: 480, f1: 1900, d: 0.55, v: 0.28, a: 0.12, q: 1.6, rev: 0.3 }),
  bubble: (A, t) => { for (let i = 0; i < 3; i++) voice(A, t + i * 0.055, { f: 360 + i * 130, f1: 760 + i * 220, d: 0.09, v: 0.13, rev: 0.3 }); },
  leaf: (A, t) => { hiss(A, t, { ft: "bandpass", f: 2600, f1: 5200, d: 0.2, v: 0.14, a: 0.02, q: 1.4 }); voice(A, t, { w: "triangle", f: 620, f1: 1240, d: 0.16, v: 0.08 }); },
  sonic: (A, t) => { voice(A, t, { f: 1500, f1: 2300, d: 0.26, v: 0.1, rev: 0.7 }); voice(A, t, { f: 1512, f1: 2280, d: 0.26, v: 0.08 }); },
  roar: (A, t) => { for (const d of [-18, 0, 19]) voice(A, t, { w: "sawtooth", f: 128, f1: 46, d: 0.95, v: 0.13, det: d, a: 0.05, lp: 1500, lp1: 260, q: 3, rev: 0.5 }); hiss(A, t, { ft: "bandpass", f: 700, f1: 220, d: 0.8, v: 0.28, a: 0.05, rev: 0.5 }); },
  tell: (A, t) => { voice(A, t, { w: "triangle", f: 1397, d: 0.09, v: 0.12 }); voice(A, t + 0.07, { w: "triangle", f: 1865, d: 0.15, v: 0.13, rev: 0.4 }); },
  stomp: (A, t) => { voice(A, t, { f: 120, f1: 34, d: 0.3, v: 0.55 }); hiss(A, t, { ft: "lowpass", f: 1300, f1: 200, d: 0.2, v: 0.3, rev: 0.2 }); },
  crack: (A, t) => { hiss(A, t, { ft: "bandpass", f: 2800, d: 0.05, v: 0.3, q: 2 }); hiss(A, t + 0.05, { ft: "bandpass", f: 1700, d: 0.07, v: 0.24, q: 2 }); },
  gate: (A, t) => { voice(A, t, { w: "sawtooth", f: 74, f1: 42, d: 0.5, v: 0.16, lp: 500, rev: 0.5 }); FX.stomp(A, t + 0.12); },
  bit: (A, t) => { voice(A, t, { w: "triangle", f: 1319, d: 0.07, v: 0.09 }); voice(A, t + 0.05, { w: "triangle", f: 1976, d: 0.16, v: 0.09, rev: 0.4 }); },
  pick: (A, t) => arp(A, t, [659, 880, 1175], 0.05, "triangle", 0.12, 0.4),
  check: (A, t) => arp(A, t, [523, 659, 784, 1047, 1319], 0.07, "triangle", 0.13, 0.6),
  menu: (A, t) => voice(A, t, { w: "triangle", f: 880, f1: 1100, d: 0.06, v: 0.09 }),
  select: (A, t) => arp(A, t, [523, 784, 1047], 0.06, "triangle", 0.13, 0.5),
  talk: (A, t) => voice(A, t, { w: "triangle", f: 420 + Math.random() * 160, d: 0.045, v: 0.06 }),
  win: (A, t) => { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.54], [1047, 0.66]].forEach(([f, d], i) => { for (const [m, v] of [[1, 0.12], [1.5, 0.06], [0.5, 0.08]]) voice(A, t + d, { w: "sawtooth", f: f * m, d: i === 5 ? 1 : 0.2, v: v * 0.8, lp: 3600, lp1: 900, rev: 0.4 }); }); FX.stomp(A, t + 0.66); },
  rank: (A, t) => { FX.stomp(A, t); arp(A, t + 0.03, [1047, 1319, 1568, 2093], 0.045, "triangle", 0.12, 0.7); },
  dead: (A, t) => { [659, 587, 494, 392, 294].forEach((f, i) => voice(A, t + i * 0.13, { w: "triangle", f, f1: f * 0.94, d: 0.3, v: 0.16, rev: 0.5 })); FX.boom(A, t); },
  star: (A, t) => arp(A, t, [1047, 1397, 1760, 2093, 2794], 0.06, "sine", 0.1, 0.9),
  rumble: (A, t) => hiss(A, t, { ft: "lowpass", f: 160, d: 0.7, v: 0.5, a: 0.2 }),
  chomp: (A, t) => { hiss(A, t, { ft: "bandpass", f: 900, d: 0.08, v: 0.4 }); voice(A, t, { w: "square", f: 140, f1: 50, d: 0.14, v: 0.16, lp: 900 }); },
  horn: (A, t) => { for (const f of [311, 370, 466]) voice(A, t, { w: "sawtooth", f, d: 0.6, v: 0.06, lp: 1600, hold: true, r: 0.2, a: 0.03, rev: 0.5 }); },
};
function arp(A, t, fs, st, w, v, rev) { fs.forEach((f, i) => voice(A, t + i * st, { w, f, d: st * 3.4, v, rev })); }
for (const k in FX) sfx[k] = () => { if (!AU || muted) return; const t = actx.currentTime; if (t - (fxLast[k] || -1) < 0.028) return; fxLast[k] = t; FX[k](AU, t + 0.001); };

