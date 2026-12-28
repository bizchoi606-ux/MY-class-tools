/* ============ 조작: 키보드와 화면 버튼 ============
   글쇠의 자리(e.code)로 읽어서, 한글 상태여도 그대로 돼요. */
const ACTS = [["l", "왼쪽"], ["r", "오른쪽"], ["u", "뛰기"], ["d", "막기 · 숙이기"], ["lp", "약손"], ["hp", "강손"], ["lk", "약발"], ["hk", "강발"], ["ult", "필살기"], ["s1", "기술 1 바로"], ["s2", "기술 2 바로"], ["s3", "기술 3 바로"]];
const ANAME = Object.fromEntries(ACTS), optional = a => /^s\d$/.test(a);
const KEYDEF = { // 처음 단축키. 빈칸은 정하지 않은 것
  solo: { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown", lp: "KeyA", hp: "KeyS", lk: "KeyZ", hk: "KeyX", ult: "Space", s1: "", s2: "", s3: "" },
  p1: { l: "KeyA", r: "KeyD", u: "KeyW", d: "KeyS", lp: "KeyF", hp: "KeyG", lk: "KeyV", hk: "KeyB", ult: "KeyT", s1: "", s2: "", s3: "" },
  p2: { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown", lp: "KeyK", hp: "KeyL", lk: "Comma", hk: "Period", ult: "KeyO", s1: "", s2: "", s3: "" },
};
const KEYS = {}, KMAP = {}, badKey = c => !c || /^(Escape|Tab|CapsLock|NumLock|ScrollLock|Shift|Control|Alt|Meta|OS|Lang|Hangul|Hanja|Kana|Convert|NonConvert|ContextMenu|PrintScreen|Unidentified|Process|F\d+$)/.test(c);
function loadKeys(saved) { for (const g in KEYDEF) { const o = saved && saved[g] || {}; KEYS[g] = { ...KEYDEF[g] }; for (const [a] of ACTS) if (typeof o[a] === "string" && (o[a] ? !badKey(o[a]) : optional(a))) KEYS[g][a] = o[a]; } for (const L of [["solo"], ["p1", "p2"]]) { const all = L.flatMap(g => Object.values(KEYS[g]).filter(Boolean)); if (new Set(all).size < all.length) for (const g of L) KEYS[g] = { ...KEYDEF[g] }; } mapKeys(); }
function mapKeys() { for (const g in KEYS) { KMAP[g] = {}; for (const a in KEYS[g]) if (KEYS[g][a]) KMAP[g][KEYS[g][a]] = a; } }
loadKeys(store.get("keys", null));
const keySet = s => KEYS[G.mode === "duo" ? s ? "p2" : "p1" : "solo"];
const KNAME = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Space: "스페이스", Enter: "엔터", Backspace: "지우기", Comma: "쉼표", Period: "마침표", Slash: "/", Semicolon: ";", Quote: "'", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Minus: "-", Equal: "=", Backquote: "`" };
const keyName = c => !c ? "없음" : KNAME[c] || c.replace(/^(Key|Digit)/, "").replace(/^Numpad(.*)/, (m, k) => "숫자판 " + ({ Add: "+", Subtract: "-", Multiply: "*", Divide: "/", Decimal: ".", Enter: "엔터" }[k] || k));
const JAMO = Object.fromEntries([..."ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ"].map((h, i) => [h, "Key" + "QWERTYUIOPASDFGHJKLZXCVBNM"[i]]).concat(Object.entries({ ",": "Comma", ".": "Period", "/": "Slash", ";": "Semicolon" })));
const codeOf = e => e.code && e.code !== "Unidentified" ? e.code : JAMO[e.key] || (/^[a-z]$/i.test(e.key) ? "Key" + e.key.toUpperCase() : e.key === " " ? "Space" : e.key);
const isMove = k => k === "l" || k === "r" || k === "u" || k === "d", held = {};
function doKey(s, k, on) { // s = 몇 번 선수, k = 무엇, on = 누름/뗌
  const f = G.f && G.f[s]; if (!f) return; const h = held[s] || (held[s] = {}); if (isMove(k)) { h[k] = Math.max(0, (h[k] || 0) + (on ? 1 : -1)); if (on && (k === "l" || k === "r") && G.phase === "fight") tapDir(f, k === "r" ? 1 : -1); } else if (on) press(f, k);
}
const down = new Map();
function keyWho(c) { if (G.mode !== "duo") return KMAP.solo[c] ? [0, KMAP.solo[c]] : null; return KMAP.p1[c] ? [0, KMAP.p1[c]] : KMAP.p2[c] ? [1, KMAP.p2[c]] : null; }
/* 단축키 바꾸기: 칸을 누르고 새 글쇠를 누르면 돼요. 쓰던 글쇠면 서로 자리를 바꿔요 */
let capt = null, eatUp = "";
function setKey(g, a, c) {
  const say = t => { capt = null; drawKeys(t); $("k-list").querySelector(`[data-key="${g}:${a}"]`)?.focus({ preventScroll: true }); };
  if (c === "Escape") return say("바꾸지 않았어요."); if (optional(a) && (c === "Backspace" || c === "Delete")) { KEYS[g][a] = ""; mapKeys(); store.set("keys", KEYS); return say(`‘${ANAME[a]}’ 단축키를 비웠어요.`); }
  if (badKey(c)) return drawKeys("그 글쇠는 쓸 수 없어요. 다른 글쇠를 눌러요."); const old = KEYS[g][a]; if (old === c) return say("같은 글쇠예요.");
  let msg = `${ANAME[a]} → ${keyName(c)}`; for (const q of g === "solo" ? ["solo"] : ["p1", "p2"]) for (const b in KEYS[q]) if (KEYS[q][b] === c) { if (!old && !optional(b)) return drawKeys(`${keyName(c)} 글쇠는 ‘${ANAME[b]}’에 쓰고 있어요. 다른 글쇠를 눌러요.`); KEYS[q][b] = old; msg += `, ${q !== g ? (q === "p1" ? "1번 선수 " : "2번 선수 ") : ""}${ANAME[b]} → ${keyName(old)}`; }
  KEYS[g][a] = c; mapKeys(); store.set("keys", KEYS); sfx.ui(); say(msg + " (바꿨어요)");
}
addEventListener("keydown", e => {
  if (capt) { e.preventDefault(); if (e.repeat) return; const c = codeOf(e); eatUp = c; setKey(capt.g, capt.a, c); return; }
  if (G.screen === "play" && (e.ctrlKey || e.metaKey || e.altKey)) return;
  audioOn(); const c = codeOf(e);
  if (G.screen !== "play") { if (e.target.closest && e.target.closest("button") && (c === "Enter" || c === "Space")) return; menuKey(c, e); return; }
  if ((c === "Escape" || c === "KeyP" && !keyWho(c)) && !e.repeat) { e.preventDefault(); pause(true); return; }
  const w = keyWho(c); if (!w) { if (c === "Space") e.preventDefault(); return; } e.preventDefault(); if (e.repeat || down.has(c)) return; down.set(c, w); padHide(w[0], true); doKey(w[0], w[1], true);
});
addEventListener("keyup", e => { const c = codeOf(e); if (c === eatUp) { eatUp = ""; e.preventDefault(); } const w = down.get(c); if (w) { down.delete(c); doKey(w[0], w[1], false); } });
function letGo() { down.clear(); ptrs.clear(); for (const s of [0, 1]) held[s] = {}; document.querySelectorAll(".pad .on").forEach(b => b.classList.remove("on")); document.querySelectorAll(".stick i").forEach(i => i.style.transform = ""); }
addEventListener("blur", letGo); document.addEventListener("visibilitychange", () => { if (document.hidden) { letGo(); if (G.screen === "play") pause(true); ac && ac.suspend().catch(() => { }); } });
/* 화면 버튼 */
const ptrs = new Map(), touchy = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const padOff = [!touchy, !touchy];
function padHide(s, off) { if (padOff[s] !== off) { padOff[s] = off; padShow(); } }
function padShow() { for (const s of [0, 1]) { const p = $("pad" + s), use = G.screen === "play" && (s === 0 || G.mode === "duo") && !padOff[s]; p.hidden = !use; } document.body.classList.toggle("duo", G.mode === "duo"); if (G.screen === "play" && G.f) { keyHints(); labelPads(); } }
function buildPads() {
  for (const s of [0, 1]) { const p = $("pad" + s); p.innerHTML = `<div class="stick" data-s="${s}"><u>▲</u><s>막기</s><em>막기</em><i></i></div><div class="btns">${["lp", "hp", "lk", "hk", "ult"].map(k => `<button data-k="${k}" class="k-${k}"><span></span></button>`).join("")}</div>`; }
  const bs = b => +b.closest(".pad").id.slice(3);
  const stick = (p, e) => { const r = p.el.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / r.width * 2, dy = (e.clientY - r.top - r.height / 2) / r.height * 2, l = Math.hypot(dx, dy), n = {}; if (l > 0.24) { if (Math.abs(dx) > Math.abs(dy) * 0.45) n[dx < 0 ? "l" : "r"] = 1; if (Math.abs(dy) > Math.abs(dx) * (dy > 0 ? 1.1 : 0.6)) n[dy < 0 ? "u" : "d"] = 1; } for (const k of ["l", "r", "u", "d"]) if (!!n[k] !== !!p.n[k]) doKey(p.s, k, !!n[k]); p.n = n; const m = Math.min(1, l) / (l || 1); p.el.querySelector("i").style.transform = `translate(${dx * m * 32}%,${dy * m * 32}%)`; };
  document.addEventListener("pointerdown", e => { audioOn(); const st = e.target.closest(".stick"), b = e.target.closest(".btns button"); if (st) { const p = { el: st, s: bs(st), n: {}, st: 1 }; ptrs.set(e.pointerId, p); stick(p, e); e.preventDefault(); } else if (b) { ptrs.set(e.pointerId, { el: b, s: bs(b) }); b.classList.add("on"); doKey(bs(b), b.dataset.k, true); e.preventDefault(); } else if (G.screen === "play" && e.pointerType === "touch" && e.target.closest("#view,#hud")) { if (G.mode === "duo") padHide(e.clientX < innerWidth / 2 ? 0 : 1, false); else padHide(0, false); } });
  document.addEventListener("pointermove", e => { const p = ptrs.get(e.pointerId); if (!p) return; if (p.st) stick(p, e); else { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".btns button"); if (b && b !== p.el && bs(b) === p.s) { p.el.classList.remove("on"); p.el = b; b.classList.add("on"); doKey(p.s, b.dataset.k, true); } } });
  const up = e => { const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); if (p.st) { for (const k in p.n) if (p.n[k]) doKey(p.s, k, false); p.el.querySelector("i").style.transform = ""; } else p.el.classList.remove("on"); };
  document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); document.addEventListener("contextmenu", e => e.preventDefault()); for (const s of [0, 1]) { $("pad" + s).addEventListener("touchstart", e => e.preventDefault(), { passive: false }); }
}
/* 방향을 누르고 있으면 강손·강발 버튼이 나갈 기술 이름으로 바뀌어요 */
const padCmd = (f, k) => { const h = held[f.side] || {}, d = h.d > 0 ? "d" : (foe(f).x >= f.x ? h.r : h.l) > 0 ? "f" : ""; return k === "ult" ? "ult" : CMD[k]?.[d] || k; };
function labelPads() { for (const s of [0, 1]) for (const k of ["lp", "hp", "lk", "hk", "ult"]) delete seen["pl" + s + k]; }
function tickPad(f) {
  const s = f.side; for (const k of ["lp", "hp", "lk", "hk", "ult"]) { const c = padCmd(f, k), n = { s1: 0, s2: 1, s3: 2, ult: 3 }[c], v = n === undefined ? "0.00" : n < 3 ? (f.cd[n] / (SKILL[f.id][n].cd * 60)).toFixed(2) : (1 - f.sp / 100).toFixed(2), key = "pl" + s + k; if (seen[key] === c + v) continue; seen[key] = c + v; const b = $("pad" + s).querySelector(`[data-k=${k}]`); b.style.setProperty("--c", v); b.classList.toggle("ready", +v <= 0); b.classList.toggle("sk", n < 3); b.firstChild.textContent = n === undefined ? c === "sw" ? "쓸어\n차기" : ANAME[k] : SHORT[f.id][n]; }
}
