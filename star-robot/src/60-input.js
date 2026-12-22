/* ============ 입력 ============ */
const keys = {}, prevKeys = {}, tapped = {};
let tap = null;
const edge = k => !!(tapped[k] || (keys[k] && !prevKeys[k]));
const KEYMAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
  KeyZ: "jump", Space: "jump", KeyK: "jump", KeyX: "shoot", KeyJ: "shoot",
  KeyC: "dash", ShiftLeft: "dash", ShiftRight: "dash", KeyL: "dash", KeyA: "prev", KeyQ: "prev", KeyS: "next", KeyE: "next", KeyV: "breath", KeyD: "breath", KeyF: "breath", Enter: "start", Escape: "start", KeyP: "start" };
addEventListener("keydown", e => {
  initAudio();
  const k = KEYMAP[e.code];
  if (k) { e.preventDefault(); if (e.repeat) return; keys[k] = true; tapped[k] = true; }
  if (e.code === "KeyM" && !e.repeat) { muted = !muted; save.mute = muted; writeSave(); }
});
addEventListener("keyup", e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
/* 휴대폰 게임패드: 여러 손가락을 동시에 쓰고, 손가락을 밀어서 버튼을 옮길 수 있어요 */
const touchEl = document.getElementById("touch"), dpad = document.getElementById("dpad");
const TOUCH_KEYS = ["left", "right", "up", "down", "jump", "shoot", "dash", "breath", "next", "start"];
const ptrs = new Map(), touchHeld = {};
function enableTouch() { document.documentElement.classList.add("touch-on"); }
if (matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) enableTouch();
addEventListener("touchstart", enableTouch, { passive: true, once: true });
function dpadKeys(x, y) {
  const r = dpad.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * 0.12) return [];
  const out = [];
  if (Math.abs(dx) > Math.abs(dy) * 0.6) out.push(dx < 0 ? "left" : "right");
  if (Math.abs(dy) > Math.abs(dx) * 1.4) out.push(dy < 0 ? "up" : "down");
  return out;
}
function keysAt(x, y) {
  const el = document.elementFromPoint(x, y);
  const b = el && el.closest && el.closest("#touch [data-key]");
  return b ? [b.dataset.key] : [];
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
  e.preventDefault(); initAudio(); enableTouch();
  ptrs.set(e.pointerId, { zone: dpad.contains(e.target) ? "dpad" : "btn", keys: [] });
  readPtr(e);
  try { touchEl.setPointerCapture(e.pointerId); } catch (err) {}
  syncTouch();
});
touchEl.addEventListener("pointermove", e => { if (ptrs.has(e.pointerId)) { e.preventDefault(); readPtr(e); syncTouch(); } });
const endPtr = e => { if (ptrs.delete(e.pointerId)) syncTouch(); };
touchEl.addEventListener("pointerup", endPtr);
touchEl.addEventListener("pointercancel", endPtr);
touchEl.addEventListener("lostpointercapture", endPtr);
touchEl.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { ptrs.clear(); syncTouch(); } });
scr.addEventListener("pointerdown", e => {
  initAudio();
  const r = scr.getBoundingClientRect();
  tap = { x: (e.clientX - r.left) / r.width * SW, y: (e.clientY - r.top) / r.height * SH };
});


/* 게임패드(컨트롤러)도 쓸 수 있어요 */
const padHeld = {};
function pollPad() {
  const gp = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected); if (!gp) return;
  const b = i => gp.buttons[i] && gp.buttons[i].pressed, now = { left: gp.axes[0] < -0.4 || b(14), right: gp.axes[0] > 0.4 || b(15), up: gp.axes[1] < -0.6 || b(12), down: gp.axes[1] > 0.6 || b(13), jump: b(0), shoot: b(2) || b(3), dash: b(1) || b(7), breath: b(6), prev: b(4), next: b(5), start: b(9) };
  for (const k in now) { if (now[k] && !padHeld[k]) { keys[k] = true; tapped[k] = true; } else if (!now[k] && padHeld[k]) keys[k] = false; padHeld[k] = now[k]; }
}
