"use strict";
/* ───── 펜으로 쓰고 그리기 ─────
   KEEP: 큰 자료(손글씨, 그림책)를 이 기기에 둔다(IndexedDB). 안 되는 기기에서는 창을 닫을 때까지만 남는다 */
const KEEP = {
  mem: new Map(), db: null, ok: true,
  open() { return this.db || (this.db = new Promise(r => { try { const q = indexedDB.open("peanut-arcade", 1); q.onupgradeneeded = () => q.result.createObjectStore("k"); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => { this.ok = false; r(null); }; } catch (e) { this.ok = false; r(null); } })); },
  async run(mode, f) { const d = await this.open(); if (!d) return null; return new Promise(r => { try { const t = d.transaction("k", mode), q = f(t.objectStore("k")); t.oncomplete = () => r({v: q.result}); t.onerror = t.onabort = () => { this.ok = false; r(null); }; } catch (e) { this.ok = false; r(null); } }); },
  async put(k, v) { const c = JSON.parse(JSON.stringify(v)); this.mem.set(k, c); return !!await this.run("readwrite", s => s.put(c, k)); },
  async get(k) { const r = await this.run("readonly", s => s.get(k)); return (r && r.v) || this.mem.get(k) || null; },
  async drop(k) { this.mem.delete(k); await this.run("readwrite", s => s.delete(k)); },
  async all(pre) { const g = IDBKeyRange_(pre), r = g && await this.run("readonly", s => s.getAll(g)), m = new Map([...this.mem].filter(([k]) => k.startsWith(pre)).map(([, v]) => [v.id, v])); (r ? r.v : []).forEach(v => m.set(v.id, v)); return [...m.values()]; }
};
const IDBKeyRange_ = p => { try { return IDBKeyRange.bound(p, p + "\uffff"); } catch (e) { return null; } };

const INKS = [["검정", "#2a1b2e"], ["회색", "#8d8794"], ["빨강", "#f0453a"], ["주황", "#ff9a3c"], ["노랑", "#ffd23f"], ["연두", "#8fd45a"], ["초록", "#2f8a3a"], ["하늘", "#5bc4f0"], ["파랑", "#2f6fe0"], ["보라", "#9a72e0"], ["분홍", "#ff9ec1"], ["갈색", "#96603a"], ["살구", "#ffd2ad"], ["하양", "#ffffff"]];
/* 획 하나: {c 색, w 굵기, p [x, y, 누른 힘(0~100), …], e 지우개면 1} 또는 도장 {s 그림 이름, x, y, z 크기} */
function stroke(c, k, from = 0) {
  if (k.s) { if (SPR[k.s]) spr(c, k.s, k.x, k.y, k.z); return; }
  const p = k.p, n = p.length / 3; c.save(); c.globalCompositeOperation = k.e ? "destination-out" : "source-over"; c.strokeStyle = c.fillStyle = k.c; c.lineCap = c.lineJoin = "round"; const wd = i => k.w * (k.e ? 1 : .5 + p[i * 3 + 2] / 100);
  if (n === 1) { c.beginPath(); c.arc(p[0], p[1], wd(0) / 2, 0, 7); c.fill(); }
  for (let i = Math.max(1, from); i < n; i++) { const a = i * 3, x0 = p[a - 3], y0 = p[a - 2], mx = (x0 + p[a]) / 2, my = (y0 + p[a + 1]) / 2; c.lineWidth = (wd(i - 1) + wd(i)) / 2; c.beginPath(); if (i === 1) c.moveTo(x0, y0); else c.moveTo((p[a - 6] + x0) / 2, (p[a - 5] + y0) / 2); c.quadraticCurveTo(x0, y0, mx, my); if (i === n - 1) c.lineTo(p[a], p[a + 1]); c.stroke(); }
  c.restore();
}
/* 획들을 새 도화지에 그려 돌려준다 */
function inked(list, W, H, z = 1) { const l = document.createElement("canvas"); l.width = Math.round(W * z); l.height = Math.round(H * z); const c = l.getContext("2d"); c.scale(z, z); list.forEach(k => stroke(c, k)); return l; }
let PENONLY = false; // 펜을 한 번 쓰면 손바닥이 닿아도 그려지지 않게 손가락은 무시한다
/* 도화지. box 안에 맞춰 크기를 잡고, 좌표는 언제나 W×H로 센다. o: {W, H, list 획들, under(c) 밑그림, done() 획이 바뀔 때} */
function pad(box, o) {
  const cv = document.createElement("canvas"); cv.className = "pad"; cv.setAttribute("aria-label", "펜으로 쓰는 곳"); box.append(cv); const c = cv.getContext("2d"); let L = null, z = 1, now = null, id = null, kind = "", idle = 0;
  const P = {
    cv, get busy() { return !!now; }, list: o.list || [], c: INKS[0][1], w: 8, e: false, s: null,
    show() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(z, 0, 0, z, 0, 0); if (o.under) o.under(c); c.setTransform(1, 0, 0, 1, 0, 0); if (L) c.drawImage(L, 0, 0); },
    redo() { L = inked(P.list, o.W, o.H, z); P.show(); },
    fit() { const r = box.getBoundingClientRect(), k = Math.min(r.width / o.W, r.height / o.H); if (!(k > 0)) return; cv.style.width = o.W * k + "px"; cv.style.height = o.H * k + "px"; const nz = k * Math.min(2, devicePixelRatio || 1); if (Math.abs(nz - z) > .001 || !L) { z = nz; cv.width = Math.round(o.W * z); cv.height = Math.round(o.H * z); P.redo(); } },
    undo() { if (now || !P.list.length) return; P.list.pop(); P.redo(); sfx.tap(); o.done && o.done(); },
    clear() { P.list.length = 0; P.redo(); o.done && o.done(); }, stop() { ro.disconnect(); }
  };
  const at = e => { const r = cv.getBoundingClientRect(), f = e.pointerType === "pen" ? Math.round((e.pressure || .5) * 100) : 50; return [Math.round((e.clientX - r.left) / r.width * o.W), Math.round((e.clientY - r.top) / r.height * o.H), f]; };
  const add = (e, last) => { const [x, y, f] = at(e), p = now.p, n = p.length; if (!last && Math.hypot(x - p[n - 3], y - p[n - 2]) < 2) return; p.push(x, y, Math.round((p[n - 1] * 2 + f) / 3)); };
  const drop = () => { now = null; id = null; P.redo(); };
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); if (e.pointerType === "pen") { if (!PENONLY) { PENONLY = true; o.pen && o.pen(); } if (now && kind === "touch") drop(); } else if (e.pointerType === "touch" && PENONLY) return; if (now || e.button > 0 && e.button !== 5) return;
    id = e.pointerId; kind = e.pointerType; try { cv.setPointerCapture(id); } catch (x) {} const [x, y, f] = at(e);
    if (P.s) { P.list.push({s: P.s, x, y, z: P.w * 6 + 80}); id = null; P.redo(); sfx.put ? sfx.put() : sfx.tap(); o.done && o.done(); return; }
    now = {c: P.c, w: P.e ? P.w * 3.5 : P.w, p: [x, y, f]}; if (P.e || e.button === 5) now.e = 1; if (now.e && !P.e) now.w = P.w * 3.5; const l = L.getContext("2d"); l.setTransform(z, 0, 0, z, 0, 0); stroke(l, now); P.show();
  });
  cv.addEventListener("pointermove", e => { if (!now || e.pointerId !== id) return; const n = now.p.length / 3, l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(q => add(q)); if (now.p.length / 3 > n) { stroke(L.getContext("2d"), now, n); P.show(); } });
  const up = e => { if (!now || e.pointerId !== id) return; P.list.push(now); now = null; id = null; P.redo(); o.done && o.done(); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { if (now && e.pointerId === id) drop(); }); cv.addEventListener("touchstart", e => e.preventDefault(), {passive: false});
  const ro = new ResizeObserver(() => { if (cv.isConnected) P.fit(); else ro.disconnect(); }); ro.observe(box); P.fit(); return P;
}
/* 도구 줄. o: {inks 색 차례들, sizes 굵기들, stamps 도장 이름들, more 덧붙일 단추} */
function tools(el, P, o) {
  el.innerHTML = `<div class="inks">${o.inks.map(i => `<button type="button" data-ink="${i}" style="--c:${INKS[i][1]}" aria-label="${INKS[i][0]}"></button>`).join("")}</div><div class="nibs">${o.sizes.map((w, i) => `<button type="button" data-nib="${w}" aria-label="굵기 ${i + 1}"><i style="width:${8 + i * 6}px;height:${8 + i * 6}px"></i></button>`).join("")}</div><button class="btn sm" data-t="e" type="button">지우개</button>${o.stamps ? '<button class="btn sm" data-t="s" type="button">도장</button>' : ""}<button class="btn sm" data-t="u" type="button">되돌리기</button><button class="btn sm" data-t="c" type="button">다 지우기</button>${o.more || ""}<button class="btn sm" data-t="f" type="button" hidden>손가락 쓰기</button>${o.stamps ? `<div class="stamps" hidden>${o.stamps.map(n => `<button type="button" data-st="${n}" aria-label="도장 ${n}"><canvas width="16" height="16"></canvas></button>`).join("")}</div>` : ""}`;
  const q = s => el.querySelectorAll(s), st = el.querySelector(".stamps"), look = () => { q("[data-ink]").forEach(b => b.setAttribute("aria-pressed", !P.e && !P.s && INKS[b.dataset.ink][1] === P.c)); q("[data-nib]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.nib === P.w)); q('[data-t="e"]')[0].setAttribute("aria-pressed", P.e); if (st) { q('[data-t="s"]')[0].setAttribute("aria-pressed", !!P.s); st.hidden = !P.s; q("[data-st]").forEach(b => b.setAttribute("aria-pressed", b.dataset.st === P.s)); } q('[data-t="f"]')[0].hidden = !PENONLY; };
  q("[data-st] canvas").forEach(c => c.getContext("2d").drawImage(SPR[c.parentNode.dataset.st], 0, 0)); let sure = 0;
  el.onclick = e => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.ink) { P.c = INKS[d.ink][1]; P.e = false; P.s = null; } else if (d.nib) P.w = +d.nib; else if (d.t === "e") { P.e = !P.e; P.s = null; } else if (d.t === "s") { P.s = P.s ? null : o.stamps[0]; P.e = false; } else if (d.st) { P.s = d.st; P.e = false; } else if (d.t === "u") P.undo(); else if (d.t === "f") PENONLY = false; else if (d.t === "c") { if (Date.now() - sure < 3000) { P.clear(); sure = 0; b.textContent = "다 지우기"; } else if (P.list.length) { sure = Date.now(); b.textContent = "정말요?"; setTimeout(() => { if (b.isConnected) b.textContent = "다 지우기"; }, 3000); } } look(); };
  P.w = o.sizes[o.at || 0]; look(); return look;
}
/* 글을 너비에 맞게 줄로 나눈다. / 는 줄 바꿈 */
function lines(c, s, w) { const r = []; s.split(/\s*[/\n]\s*/).forEach(v => { let l = ""; for (const q of v.split(" ")) { const t = l ? l + " " + q : q; if (l && c.measureText(t).width > w) { r.push(l); l = q; } else l = t; while (c.measureText(l).width > w && l.length > 1) { let k = l.length - 1; while (k > 1 && c.measureText(l.slice(0, k)).width > w) k--; r.push(l.slice(0, k)); l = l.slice(k); } } r.push(l); }); return r; }
