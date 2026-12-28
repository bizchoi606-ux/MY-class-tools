/* ============ 기본 도구 ============ */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const eOut = t => 1 - (1 - clamp(t, 0, 1)) ** 3, eIn = t => clamp(t, 0, 1) ** 3;
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const $ = id => document.getElementById(id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("heroduel." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("heroduel." + k, JSON.stringify(v)); } catch { /* 저장이 막힌 곳에서도 게임은 돼요 */ } } };
const WHITE = [1, 1, 1], GOLD = hex("#ffc94d"), FIRE = hex("#ff7a22"), SEA = hex("#4fc3ff"), DEEP = hex("#1b5fd0"), RED = hex("#ff3b3b"), PAPER = hex("#fff1cf");
