/* ============ 조작: 키보드와 화면 버튼 ============
   글쇠의 자리(e.code)로 읽어서, 한글 상태여도 그대로 돼요. */
const KEY1 = { KeyA: "l", KeyD: "r", KeyW: "u", KeyS: "d", KeyF: "a", KeyG: "s1", KeyH: "s2", KeyT: "s3", KeyR: "ult" }, KEY2 = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", KeyL: "a", KeyK: "s1", KeyJ: "s2", KeyI: "s3", KeyO: "ult" };
const JAMO = { ㅁ: "KeyA", ㅇ: "KeyD", ㅈ: "KeyW", ㄴ: "KeyS", ㄹ: "KeyF", ㅎ: "KeyG", ㅗ: "KeyH", ㅅ: "KeyT", ㄱ: "KeyR", ㅣ: "KeyL", ㅏ: "KeyK", ㅓ: "KeyJ", ㅑ: "KeyI", ㅐ: "KeyO", ㅔ: "KeyP" };
const codeOf = e => e.code && e.code !== "Unidentified" ? e.code : JAMO[e.key] || (/^[a-z]$/i.test(e.key) ? "Key" + e.key.toUpperCase() : e.key === " " ? "Space" : e.key);
const isMove = k => k === "l" || k === "r" || k === "u" || k === "d", held = {};
function doKey(s, k, on) { // s = 몇 번 선수, k = 무엇, on = 누름/뗌
  const f = G.f && G.f[s]; if (!f) return; const h = held[s] || (held[s] = {}); if (isMove(k)) { h[k] = Math.max(0, (h[k] || 0) + (on ? 1 : -1)); if (on && (k === "l" || k === "r") && G.phase === "fight") tapDir(f, k === "r" ? 1 : -1); } else if (on) press(f, k);
}
const down = new Map();
function keyWho(c) { if (KEY1[c]) return [0, KEY1[c]]; if (KEY2[c]) return [G.mode === "duo" ? 1 : 0, KEY2[c]]; return null; }
addEventListener("keydown", e => {
  audioOn(); const c = codeOf(e);
  if (G.screen !== "play") { if (e.target.closest && e.target.closest("button") && (c === "Enter" || c === "Space")) return; menuKey(c, e); return; }
  if ((c === "Escape" || c === "KeyP") && !e.repeat) { e.preventDefault(); pause(true); return; }
  const w = keyWho(c); if (!w) { if (c === "Space") e.preventDefault(); return; } e.preventDefault(); if (e.repeat || down.has(c)) return; down.set(c, w); padHide(w[0], true); doKey(w[0], w[1], true);
});
addEventListener("keyup", e => { const c = codeOf(e), w = down.get(c); if (w) { down.delete(c); doKey(w[0], w[1], false); } });
function letGo() { down.clear(); ptrs.clear(); for (const s of [0, 1]) held[s] = {}; document.querySelectorAll(".pad .on").forEach(b => b.classList.remove("on")); document.querySelectorAll(".stick i").forEach(i => i.style.transform = ""); }
addEventListener("blur", letGo); document.addEventListener("visibilitychange", () => { if (document.hidden) { letGo(); if (G.screen === "play") pause(true); ac && ac.suspend().catch(() => { }); } });
/* 화면 버튼 */
const ptrs = new Map(), touchy = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const padOff = [!touchy, !touchy];
function padHide(s, off) { if (padOff[s] !== off) { padOff[s] = off; padShow(); } }
function padShow() { for (const s of [0, 1]) { const p = $("pad" + s), use = G.screen === "play" && (s === 0 || G.mode === "duo") && !padOff[s]; p.hidden = !use; } document.body.classList.toggle("duo", G.mode === "duo"); }
function buildPads() {
  for (const s of [0, 1]) { const p = $("pad" + s); p.innerHTML = `<div class="stick" data-s="${s}"><u>▲</u><s>막기</s><i></i></div><div class="btns">${["ult", "s3", "s2", "s1", "a"].map(k => `<button data-k="${k}" class="k-${k}"><span></span></button>`).join("")}</div>`; }
  const bs = b => +b.closest(".pad").id.slice(3);
  const stick = (p, e) => { const r = p.el.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / r.width * 2, dy = (e.clientY - r.top - r.height / 2) / r.height * 2, l = Math.hypot(dx, dy), n = {}; if (l > 0.24) { if (Math.abs(dx) > Math.abs(dy) * 0.45) n[dx < 0 ? "l" : "r"] = 1; if (Math.abs(dy) > Math.abs(dx) * (dy > 0 ? 1.1 : 0.6)) n[dy < 0 ? "u" : "d"] = 1; } for (const k of ["l", "r", "u", "d"]) if (!!n[k] !== !!p.n[k]) doKey(p.s, k, !!n[k]); p.n = n; const m = Math.min(1, l) / (l || 1); p.el.querySelector("i").style.transform = `translate(${dx * m * 32}%,${dy * m * 32}%)`; };
  document.addEventListener("pointerdown", e => { audioOn(); const st = e.target.closest(".stick"), b = e.target.closest(".btns button"); if (st) { const p = { el: st, s: bs(st), n: {}, st: 1 }; ptrs.set(e.pointerId, p); stick(p, e); e.preventDefault(); } else if (b) { ptrs.set(e.pointerId, { el: b, s: bs(b) }); b.classList.add("on"); doKey(bs(b), b.dataset.k, true); e.preventDefault(); } else if (G.screen === "play" && e.pointerType === "touch" && e.target.closest("#view,#hud")) { if (G.mode === "duo") padHide(e.clientX < innerWidth / 2 ? 0 : 1, false); else padHide(0, false); } });
  document.addEventListener("pointermove", e => { const p = ptrs.get(e.pointerId); if (!p) return; if (p.st) stick(p, e); else { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".btns button"); if (b && b !== p.el && bs(b) === p.s) { p.el.classList.remove("on"); p.el = b; b.classList.add("on"); doKey(p.s, b.dataset.k, true); } } });
  const up = e => { const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); if (p.st) { for (const k in p.n) if (p.n[k]) doKey(p.s, k, false); p.el.querySelector("i").style.transform = ""; } else p.el.classList.remove("on"); };
  document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); document.addEventListener("contextmenu", e => e.preventDefault()); for (const s of [0, 1]) { $("pad" + s).addEventListener("touchstart", e => e.preventDefault(), { passive: false }); }
}
function labelPads() { for (const s of [0, 1]) { const f = G.f[s]; for (const [k, n] of [["s1", 0], ["s2", 1], ["s3", 2], ["ult", 3]]) $("pad" + s).querySelector(`[data-k=${k}] span`).textContent = SHORT[f.id][n]; $("pad" + s).querySelector("[data-k=a] span").textContent = "공격"; } }
const SHORT = { yi: ["총통", "거북선", "울돌목", "학익진"], se: ["글자", "측우기", "해시계", "훈민\n정음"] };
