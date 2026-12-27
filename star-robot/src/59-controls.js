/* ============ 조작 바꾸기: 키보드 키와 휴대폰 버튼을 내 손에 맞게 ============
   기록과 따로 저장해서 '처음부터'를 눌러도 그대로 남아요 */
const ACTS = [["left", "왼쪽"], ["right", "오른쪽"], ["up", "위"], ["down", "아래"], ["shoot", "공격"], ["jump", "점프"], ["dash", "대시"], ["breath", document.getElementById("t-breath").textContent], ["skill", "기술"], ["prev", "이전 기술"], ["next", "다음 기술"], ["start", "메뉴"]];
const KEYSETS = [
  { name: "기본 배치", hint: "화살표 + ZXC", k: { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", shoot: "KeyZ", jump: "KeyX", dash: "KeyC", breath: "KeyF", skill: "KeyD", prev: "KeyA", next: "KeyS", start: "Enter" } },
  { name: "WASD 배치", hint: "WASD + JKL", k: { left: "KeyA", right: "KeyD", up: "KeyW", down: "KeyS", shoot: "KeyJ", jump: "KeyK", dash: "KeyL", breath: "KeyI", skill: "KeyU", prev: "KeyQ", next: "KeyE", start: "Enter" } },
];
/* 덤으로 듣는 키: 다른 데 쓰지 않을 때만 살아 있어요. 화살표와 Enter, Esc가 늘 남아서 메뉴에 갇히지 않아요 */
const SPARE = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", KeyJ: "shoot", KeyK: "jump", Space: "jump", KeyL: "dash", ShiftLeft: "dash", ShiftRight: "dash", KeyQ: "prev", KeyE: "next", KeyI: "skill", KeyV: "breath", Enter: "start", KeyP: "start" };
const PAD0 = () => ({ v: 2, size: 2, op: 1, flip: false, at: { p: {}, l: {} } }), PSIZE = [0.8, 0.9, 1, 1.15, 1.3], POP = [["연하게", 0.42], ["보통", 0.62], ["진하게", 0.88]];
let binds = { ...KEYSETS[0].k }, padSet = PAD0(), rebind = null, padEdit = null, ctlTab = 0, ctlBack = "title", ctlNo = 0;
try {
  const s = JSON.parse(localStorage.getItem("starbot-keys") || "null") || {};
  if (s.k && ACTS.every(([a]) => typeof s.k[a] === "string") && new Set(Object.values(s.k)).size === ACTS.length) ACTS.forEach(([a]) => { binds[a] = s.k[a]; });
  if (s.pad) { const q = s.pad; if (!q.v) for (const m of ["p", "l"]) if (q.at && q.at[m]) { delete q.at[m].start; delete q.at[m].next; } // 메뉴 버튼의 처음 자리가 바뀌어서 옛 자리는 잊어요
    const at = o => { const r = {}; for (const k in o || {}) if (Array.isArray(o[k]) && o[k].every(Number.isFinite)) r[k] = [o[k][0], o[k][1]]; return r; }; padSet = { v: 2, size: clamp(q.size | 0, 0, 4), op: clamp(q.op | 0, 0, 2), flip: !!q.flip, at: { p: at(q.at && q.at.p), l: at(q.at && q.at.l) } }; }
} catch (e) {}
const saveCtl = () => { try { localStorage.setItem("starbot-keys", JSON.stringify({ k: binds, pad: padSet })); } catch (e) {} };
const KEYNAME = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Space: "스페이스", Enter: "Enter", ShiftLeft: "왼쪽 Shift", ShiftRight: "오른쪽 Shift", Backspace: "지우기", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backslash: "\\", BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=", Backquote: "`", NumpadAdd: "숫자판 +", NumpadSubtract: "숫자판 -", NumpadMultiply: "숫자판 *", NumpadDivide: "숫자판 /", NumpadDecimal: "숫자판 .", NumpadEnter: "숫자판 Enter", Insert: "Insert", Delete: "Delete", Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown" };
const keyName = c => KEYNAME[c] || (/^Key[A-Z]$/.test(c) ? c[3] : /^Digit\d$/.test(c) ? c[5] : /^Numpad\d$/.test(c) ? "숫자판 " + c[6] : "");
/* 설명에 쓰는 글자(Z, X …)가 지금 어느 키인지 */
const KEYACT = { "←": "left", "→": "right", "↑": "up", "↓": "down" }; for (const a in KEYSETS[0].k) KEYACT[keyName(KEYSETS[0].k[a])] = KEYACT[keyName(KEYSETS[0].k[a])] || a;
const keyOf = n => KEYACT[n] ? keyName(binds[KEYACT[n]]) : n;
const helpKbd = [...document.querySelectorAll(".help kbd")].map(el => [el, el.textContent]);
function applyKeys() {
  for (const c in KEYMAP) delete KEYMAP[c];
  Object.assign(KEYMAP, SPARE, { Escape: "start" }); for (const a in binds) KEYMAP[binds[a]] = a;
  for (const k in keys) keys[k] = false;
  const spare = { Space: ["Space", "jump"], Shift: ["ShiftLeft", "dash"] };
  helpKbd.forEach(([el, n]) => { const s = spare[n], alt = el.closest(".alt"); if (s && alt) alt.hidden = KEYMAP[s[0]] !== s[1] || binds[s[1]] === s[0]; else el.textContent = keyOf(n); if (n === "M") el.closest(".mute").hidden = !!KEYMAP.KeyM; });
}
/* 새 키를 기다리는 동안 누른 키를 가로채요. 이미 쓰던 키면 두 자리를 서로 바꿔요 */
function catchKey(e) {
  e.preventDefault(); if (e.repeat) return; const a = rebind;
  if (e.code === "Escape") { rebind = null; ctlNo = 0; sfx.menu(); return; }
  if (!keyName(e.code)) { ctlNo = 90; sfx.buzz(); return; }
  const o = Object.keys(binds).find(k => binds[k] === e.code); if (o) binds[o] = binds[a]; binds[a] = e.code; rebind = null; ctlNo = 0; applyKeys(); saveCtl(); sfx.ding();
}

/* ---- 휴대폰 버튼: 크기, 진하기, 왼손·오른손, 자리 ---- */
const padEls = () => [["dpad", dpad], ...[...touchEl.querySelectorAll("[data-key]")].map(b => [b.dataset.key, b])], padMode = () => document.documentElement.classList.contains("land") ? "l" : "p";
function placePads() {
  const at = padSet.at[padMode()], W = innerWidth, H = innerHeight;
  for (const [k, el] of padEls()) {
    el.style.translate = "none"; const o = at[k]; if (!o) continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
    const dx = clamp(o[0] * W, 2 - r.left, W - 2 - r.right), dy = clamp(o[1] * H, 2 - r.top, H - 2 - r.bottom); el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
  }
  measureHud();
}
/* 별 개수가 메뉴 버튼 밑에 숨지 않게, 겹치는 만큼 왼쪽으로 비켜요 */
let hudPad = 0;
function measureHud() {
  if (!booted) return;
  const m = document.getElementById("t-menu").getBoundingClientRect(), s = scr.getBoundingClientRect(), u = s.height / SH * UIK; hudPad = tch() && m.width && m.top < s.top + 24 * u && m.right > s.right - 40 * u ? clamp((s.right - m.left) / u, 0, 90) : 0;
}
/* 버튼이 필요 없는 화면: 모두 눌러서 고를 수 있어요 */
const TAPUI = { menu: 1, title: 1, select: 1, shop: 1, armor: 1, settings: 1, dex: 1, gameover: 1 }; let uiWas = "";
function syncUi() { const c = TAPUI[state] ? state === "menu" ? "ui" : "ui nomenu" : ""; if (c === uiWas) return; uiWas = c; const L = document.documentElement.classList; L.toggle("ui", !!c); L.toggle("nomenu", c === "ui nomenu"); }
/* 세로 화면은 폭이 좁아서 왼쪽 패드와 오른쪽 버튼이 겹치지 않을 만큼만 커져요 */
const padScale = land => land ? PSIZE[padSet.size] : Math.min(PSIZE[padSet.size], Math.max(1, (Math.min(innerWidth, 640) - 62) / (clamp(innerWidth * 0.33, 112, 150) + clamp(innerWidth * 0.17, 58, 78) * 2.75)));
function stylePads(land) { const s = document.documentElement.style; s.setProperty("--k", padScale(land).toFixed(3)); s.setProperty("--op", POP[padSet.op][1]); document.documentElement.classList.toggle("flip", padSet.flip); }
function padsChanged() { layout(); saveCtl(); }
function dragStart(e) { const el = e.target.closest("[data-key], .dpad"); if (!el) return; const k = el === dpad ? "dpad" : el.dataset.key, o = padSet.at[padMode()][k] || [0, 0]; padEdit.set(e.pointerId, { k, x: e.clientX, y: e.clientY, o: [...o] }); }
function dragMove(e) { const d = padEdit.get(e.pointerId); if (!d) return; padSet.at[padMode()][d.k] = [d.o[0] + (e.clientX - d.x) / innerWidth, d.o[1] + (e.clientY - d.y) / innerHeight]; placePads(); }
function dragEnd(e) {
  if (!padEdit.delete(e.pointerId)) return; const at = padSet.at[padMode()]; // 화면 끝에 걸린 만큼은 빼고 기억해요
  for (const [k, el] of padEls()) if (at[k]) { const t = (el.style.translate || "").split(" ").map(parseFloat); if (t.length === 2 && t.every(Number.isFinite)) at[k] = [t[0] / innerWidth, t[1] / innerHeight]; } saveCtl();
}
function setEdit(on) { padEdit = on ? new Map() : null; ptrs.clear(); syncTouch(); document.documentElement.classList.toggle("pad-edit", on); placePads(); }

/* ---- 화면 ---- */
function openControls(back) { ctlBack = back; ctlTab = tch() ? 1 : 0; state = "controls"; st = 0; menuIdx = 0; rebind = null; sfx.select(); }
function closeControls() { state = ctlBack; st = 0; menuIdx = ctlBack === "settings" ? 5 : 0; prevKeys.shoot = prevKeys.jump = prevKeys.start = true; for (const k in tapped) tapped[k] = false; sfx.menu(); }
const CY = () => tch() ? 43 : 32, keyBox = i => i < 12 ? { x: 8 + (i / 6 | 0) * 122, y: CY() + (i % 6) * 19, w: 118, h: 17 } : i < 14 ? { x: 8 + (i - 12) * 122, y: CY() + 120, w: 118, h: 19 } : { x: 78, y: CY() + 144, w: 100, h: 17 };
const PADROWS = () => [["버튼 크기", ["아주 작게", "작게", "보통", "크게", "아주 크게"][padSet.size]], ["버튼 진하기", POP[padSet.op][0]], ["방향 패드", padSet.flip ? "오른쪽" : "왼쪽"], ["버튼 자리 옮기기", "▶"], ["버튼 처음대로", ""], ["돌아가기", ""]], padBox = i => ({ x: 24, y: 46 + i * 24, w: SW - 48, h: 20 });
const inBox = (t, b) => t.x >= b.x && t.x < b.x + b.w && t.y >= b.y - 1 && t.y < b.y + b.h + 1;
const EDITB = [{ x: 30, y: 58, w: 94, h: 24 }, { x: 132, y: 58, w: 94, h: 24 }];
function updateControls(t) {
  if (ctlNo > 0) ctlNo--;
  if (padEdit) { if (t && inBox(t, EDITB[0])) { padSet.at[padMode()] = {}; padsChanged(); sfx.menu(); } else if (t && inBox(t, EDITB[1]) || edge("start") || !tch()) { setEdit(false); saveCtl(); sfx.select(); } return; }
  if (rebind) { if (t || Object.values(tapped).some(Boolean)) { rebind = null; sfx.menu(); } return; }
  if (t && tch() && t.y > 22 && t.y < 41) { ctlTab = t.x < SW / 2 ? 0 : 1; menuIdx = 0; sfx.menu(); return; }
  let go = ok();
  if (ctlTab) {
    const n = 6; if (edge("up")) { menuIdx = (menuIdx + n - 1) % n; sfx.menu(); } if (edge("down")) { menuIdx = (menuIdx + 1) % n; sfx.menu(); }
    let d = edge("left") ? -1 : edge("right") ? 1 : 0; if (t) for (let i = 0; i < n; i++) if (inBox(t, padBox(i))) { menuIdx = i; go = true; } if (st < 12 || !go && !d) return; if (!d) d = 1;
    switch (menuIdx) {
      case 0: padSet.size = go ? (padSet.size + 1) % 5 : clamp(padSet.size + d, 0, 4); break; case 1: padSet.op = go ? (padSet.op + 1) % 3 : clamp(padSet.op + d, 0, 2); break;
      case 2: padSet.flip = !padSet.flip; for (const m of ["p", "l"]) for (const k in padSet.at[m]) padSet.at[m][k][0] *= -1; break;
      case 3: if (go) { setEdit(true); sfx.select(); } return; case 4: if (!go) return; padSet = PAD0(); break; default: if (go) closeControls(); return;
    } padsChanged(); sfx.menu(); return;
  }
  const mv = i => { menuIdx = i; sfx.menu(); }, m = menuIdx;
  if (edge("left") || edge("right")) { if (m < 12) mv((m + 6) % 12); else if (m < 14) mv(25 - m); }
  if (edge("up")) mv(m === 14 ? 12 : m > 11 ? (m - 12) * 6 + 5 : m % 6 ? m - 1 : 14); if (edge("down")) mv(m === 14 ? 0 : m > 11 ? 14 : m % 6 < 5 ? m + 1 : 12 + (m / 6 | 0));
  if (t) for (let i = 0; i < 15; i++) if (inBox(t, keyBox(i))) { menuIdx = i; go = true; }
  if (!go || st < 12) return;
  if (menuIdx < 12) { rebind = ACTS[menuIdx][0]; ctlNo = 0; sfx.select(); } else if (menuIdx < 14) { binds = { ...KEYSETS[menuIdx - 12].k }; applyKeys(); saveCtl(); sfx.ding(); ctlNo = 0; } else closeControls();
}
function drawControls() {
  space(0.2);
  if (padEdit) {
    T("버튼 자리 옮기기", SW / 2, 10, { size: 15, align: "center", color: "#ffd34d" }); T("버튼을 끌어서 편한 자리에 놓아요", SW / 2, 34, { size: 11, align: "center", color: "#ffffff" });
    EDITB.forEach((b, i) => { panel(b.x, b.y, b.w, b.h, i === 1); T(["처음 자리로", "다 됐어요"][i], b.x + b.w / 2, b.y + 7, { size: 11.5, align: "center", color: i ? "#fff" : "#b8acd8" }); }); return;
  }
  T("조작 바꾸기", SW / 2, 6, { size: 15, align: "center", color: "#ffd34d" });
  if (tch()) ["키보드", "화면 버튼"].forEach((n, i) => { panel(8 + i * 122, 24, 118, 15, ctlTab === i); T(n, 67 + i * 122, 26.5, { size: 10, align: "center", color: ctlTab === i ? "#ffd34d" : "#b8acd8" }); });
  if (ctlTab) { PADROWS().forEach(([a, b], i) => { const q = padBox(i), s = i === menuIdx; panel(q.x, q.y, q.w, q.h, s); T(a, b ? 34 : SW / 2, q.y + 4.6, { size: 11.5, align: b ? "left" : "center", color: s ? "#fff" : "#b8acd8" }); if (b) T(b, SW - 34, q.y + 4.6, { size: 11.5, align: "right", color: "#8ff0ff" }); }); T(document.documentElement.classList.contains("land") ? "세로로 든 화면의 자리는 따로 기억해요" : "가로로 눕힌 화면의 자리는 따로 기억해요", SW / 2, 196, { size: 9, align: "center", color: "#d8c8ff" }); return; }
  ACTS.forEach(([a, n], i) => { const b = keyBox(i), s = i === menuIdx, w = rebind === a; panel(b.x, b.y, b.w, b.h, s, w ? "#6aff9a" : undefined); T(n, b.x + 8, b.y + 3.6, { size: 10.5, color: s ? "#fff" : "#b8acd8" }); T(w ? (frame % 40 < 26 ? "키를 눌러요" : "") : keyName(binds[a]), b.x + b.w - 8, b.y + 3.6, { size: 10.5, align: "right", color: w ? "#6aff9a" : "#8ff0ff", max: 66 }); });
  KEYSETS.forEach((k, i) => { const b = keyBox(12 + i), s = menuIdx === 12 + i, on = ACTS.every(([a]) => binds[a] === k.k[a]); panel(b.x, b.y, b.w, b.h, s, on ? "#6aff9a" : undefined); T(k.hint, b.x + b.w / 2, b.y + 4.4, { size: 10, align: "center", color: on ? "#6aff9a" : s ? "#fff" : "#b8acd8" }); });
  { const b = keyBox(14); panel(b.x, b.y, b.w, b.h, menuIdx === 14); T("돌아가기", b.x + b.w / 2, b.y + 3.4, { size: 10.5, align: "center", color: menuIdx === 14 ? "#fff" : "#b8acd8" }); }
  T(ctlNo > 0 ? "그 키는 쓸 수 없어요. 다른 키를 눌러요" : rebind ? "새 키를 눌러요 · 그만두려면 Esc" : "칸을 고르고 새 키를 눌러요 · 쓰던 키면 서로 바뀌어요", SW / 2, CY() + 166, { size: 9, align: "center", color: ctlNo > 0 ? "#ff9ab0" : "#ffd34d", max: 244 });
}
