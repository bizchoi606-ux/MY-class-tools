/* ============ 입력 ============ */
const keys = {}, prevKeys = {}, tapped = {};
let tap = null;
const edge = k => !!(tapped[k] || (keys[k] && !prevKeys[k]));
const KEYMAP = {}; // 어떤 키가 무엇을 하는지는 59-controls.js에서 채워요
addEventListener("keydown", e => {
  initAudio();
  if (rebind) { catchKey(e); return; }
  const k = KEYMAP[e.code];
  if (k) { e.preventDefault(); if (e.repeat) return; keys[k] = true; tapped[k] = true; }
  if (e.code === "KeyM" && !k && !e.repeat) { muted = !muted; save.mute = muted; writeSave(); }
});
addEventListener("keyup", e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
/* 휴대폰 게임패드: 여러 손가락을 동시에 쓰고, 손가락을 밀어서 버튼을 옮길 수 있어요 */
const touchEl = document.getElementById("touch"), dpad = document.getElementById("dpad");
const TOUCH_KEYS = ["left", "right", "up", "down", "jump", "shoot", "dash", "breath", "skill", "next", "start"];
const ptrs = new Map(), touchHeld = {};
/* 화면 배치: 세로로 들면 폭을 꽉 채우고 게임을 크게, 가로로 눕히면 옆으로 넓게 보여요 */
const PADH = 196, scrBox = scr.parentElement;
function layout() {
  const root = document.documentElement; if (!root.classList.contains("touch-on")) { scrBox.style.width = scrBox.style.height = ""; setView(SW); return; }
  const cs = () => getComputedStyle(document.body), land = innerWidth > innerHeight * 1.1; root.classList.toggle("land", land); stylePads(land);
  const c = cs(), W = document.body.clientWidth, H = document.body.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); if (W < 50 || H < 50) return;
  let w, h, v;
  if (land) { h = H; v = clamp(SH * W / H, SW, LITE > 1 ? 336 : 400); w = h * v / SH; if (w > W) { w = W; h = w * SH / v; } }
  else { h = Math.min(W * SH / 208, Math.max(H - PADH * Math.max(1, padScale(false)), H * 0.5)); v = SH * W / h; w = W; if (v > SW) { v = SW; w = h * SW / SH; } }
  setView(v); scrBox.style.width = Math.floor(w) + "px"; scrBox.style.height = Math.floor(h) + "px"; placePads(); if (resized && booted) paintFrame();
}
addEventListener("resize", layout); addEventListener("orientationchange", () => setTimeout(layout, 250));
function enableTouch() { document.documentElement.classList.add("touch-on"); layout(); }
if (matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) enableTouch();
addEventListener("touchstart", enableTouch, { passive: true, once: true });
function dpadKeys(x, y) {
  const r = dpad.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * 0.12) return [];
  const out = [];
  if (Math.abs(dx) > Math.abs(dy) * (state === "play" ? 0.42 : 0.6)) out.push(dx < 0 ? "left" : "right");
  if (Math.abs(dy) > Math.abs(dx) * (state === "play" && (dy < 0 || player && !player.onGround) ? 0.5 : 1.4)) out.push(dy < 0 ? "up" : "down");
  return out;
}
function keysAt(x, y) {
  const el = document.elementFromPoint(x, y);
  const b = el && el.closest && el.closest("#touch [data-key]");
  if (b) return [b.dataset.key];
  // 버튼 사이 틈: 대시와 점프 사이를 누르면 둘 다, 버튼을 살짝 빗나가면 가장 가까운 버튼
  const D = {}; let near = null; if (state !== "play") return [];
  for (const q of touchEl.querySelectorAll(".big [data-key]")) { const r = q.getBoundingClientRect(), g = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2; D[q.dataset.key] = g / r.width; if (near === null || D[near] > D[q.dataset.key]) near = q.dataset.key; }
  if (D.dash < 0.3 && D.jump < 0.25) return ["dash", "jump"];
  return near && D[near] < 0.16 ? [near] : [];
}
function syncTouch() {
  const now = new Set();
  for (const p of ptrs.values()) p.keys.forEach(k => now.add(k));
  for (const k of TOUCH_KEYS) {
    const on = now.has(k);
    if (on && !touchHeld[k]) { keys[k] = true; tapped[k] = true; }
    else if (!on && touchHeld[k]) keys[k] = false;
    touchHeld[k] = on;
  }
  touchEl.querySelectorAll("[data-key]").forEach(b => b.classList.toggle("on", now.has(b.dataset.key)));
  dpad.dataset.dir = ["left", "right", "up", "down"].filter(k => now.has(k)).join(" ");
}
function readPtr(e) {
  const p = ptrs.get(e.pointerId); if (!p) return;
  p.keys = p.zone === "dpad" ? dpadKeys(e.clientX, e.clientY) : keysAt(e.clientX, e.clientY);
}
touchEl.addEventListener("pointerdown", e => {
  e.preventDefault(); initAudio(); enableTouch(); if (padEdit) { dragStart(e); try { touchEl.setPointerCapture(e.pointerId); } catch (err) {} return; }
  ptrs.set(e.pointerId, { zone: e.target.closest(".left") ? "dpad" : "btn", keys: [] });
  readPtr(e);
  try { touchEl.setPointerCapture(e.pointerId); } catch (err) {}
  syncTouch();
});
touchEl.addEventListener("pointermove", e => { if (padEdit) { dragMove(e); return; } if (ptrs.has(e.pointerId)) { e.preventDefault(); readPtr(e); syncTouch(); } });
const endPtr = e => { if (padEdit) { dragEnd(e); return; } if (ptrs.delete(e.pointerId)) syncTouch(); };
touchEl.addEventListener("pointerup", endPtr);
touchEl.addEventListener("pointercancel", endPtr);
touchEl.addEventListener("lostpointercapture", endPtr);
touchEl.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { ptrs.clear(); syncTouch(); } });
scr.addEventListener("pointerdown", e => {
  initAudio();
  const r = scr.getBoundingClientRect();
  tap = { x: ((e.clientX - r.left) / r.width * VW - (VW - SW * UIK) / 2) / UIK, y: ((e.clientY - r.top) / r.height * SH - SH * (1 - UIK) / 2) / UIK };
});


/* 게임패드(컨트롤러)도 쓸 수 있어요 */
const padHeld = {};
function pollPad() {
  const gp = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected); if (!gp) return;
  const b = i => gp.buttons[i] && gp.buttons[i].pressed, now = { left: gp.axes[0] < -0.4 || b(14), right: gp.axes[0] > 0.4 || b(15), up: gp.axes[1] < -0.6 || b(12), down: gp.axes[1] > 0.6 || b(13), jump: b(0), shoot: b(2), skill: b(3), dash: b(1) || b(7), breath: b(6), prev: b(4), next: b(5), start: b(9) };
  for (const k in now) { if (now[k] && !padHeld[k]) { keys[k] = true; tapped[k] = true; } else if (!now[k] && padHeld[k]) keys[k] = false; padHeld[k] = now[k]; }
}
