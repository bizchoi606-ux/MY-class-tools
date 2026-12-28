"use strict";
/* ───── 직접 낸 받아쓰기 문제 ─────
   이 기기에만 저장된다: {b: {학년이나 문제 열쇠: 최고 점수}, s: [{id, t 제목, q [[문장, 도움말]], in 코드로 받은 것이면 1}], d 쓰던 문제 [제목, 글, 고치던 id],
   k {갈래: 최근 맞고 틀림 "1011"}, w 틀린 문장 [[문장, 눈여겨볼 말, 도움말, 갈래]], o {n 문장 수, pen 펜으로 쓰면 1, g 마지막 학년}}
   다른 기기로는 문제 코드를 붙여 넣어 옮긴다 */
const DSK = "peanut-arcade:dict", DMAX = 50, DLEN = 60;
const DSET = {
  b: {}, s: [], d: null, k: {}, w: [], o: {n: 20, pen: 0, g: 0},
  tidy(o, id) { if (!o || typeof o.t !== "string" || !Array.isArray(o.q)) return null; const q = o.q.filter(r => Array.isArray(r) && typeof r[0] === "string" && plain(r[0])).slice(0, DMAX).map(r => [r[0].slice(0, DLEN), typeof r[1] === "string" ? r[1].slice(0, 80) : ""]); return q.length ? {id: id || String(o.id), t: o.t.slice(0, 20) || "받아쓰기", q, in: o.in ? 1 : 0} : null; },
  load() { this.b = {}; this.s = []; this.d = null; this.k = {}; this.w = []; this.o = {n: 20, pen: 0, g: 0}; try { const d = JSON.parse(localStorage.getItem(DSK)) || {}; for (const k in d.b || {}) if (isNum(d.b[k])) this.b[k] = clamp(d.b[k], 0, 100); if (Array.isArray(d.s)) this.s = d.s.map(o => this.tidy(o)).filter(Boolean).slice(0, 40); if (Array.isArray(d.d) && typeof d.d[0] === "string" && typeof d.d[1] === "string") this.d = d.d.slice(0, 3); for (const k in d.k || {}) if (typeof d.k[k] === "string" && /^[01]{1,20}$/.test(d.k[k])) this.k[k] = d.k[k]; if (Array.isArray(d.w)) this.w = d.w.filter(r => Array.isArray(r) && r.length === 4 && r.every(x => typeof x === "string") && plain(r[0])).slice(0, 40); const o = d.o || {}; if ([10, 20, 30].includes(o.n)) this.o.n = o.n; this.o.pen = o.pen ? 1 : 0; if (isNum(o.g)) this.o.g = clamp(Math.floor(o.g), 0, 5); } catch (e) {} },
  save() { try { localStorage.setItem(DSK, JSON.stringify({b: this.b, s: this.s, d: this.d, k: this.k, w: this.w, o: this.o})); return true; } catch (e) { return false; } },
  best(k, v) { if (!(this.b[k] >= v)) { this.b[k] = v; this.save(); } },
  /* 기록만 지운다. 낸 문제는 남긴다 */
  forget() { this.b = {}; this.k = {}; this.w = []; this.save(); },
  put(o) { const i = this.s.findIndex(x => x.id === o.id); if (i < 0) this.s.unshift(o); else { this.s[i] = o; delete this.b[o.id]; } return this.save(); },
  drop(id) { this.s = this.s.filter(x => x.id !== id); delete this.b[id]; this.save(); },
  /* 여러 줄 글을 문제로. 앞 번호는 떼고, / 뒤는 도움말로 본다 */
  parse(s) { return s.split(/\n/).map(r => { const [a, ...h] = r.replace(/^\s*(\(?\d{1,2}[.)]|[①-⑳])\s*/, "").split("/"); return [a.replace(/\s+/g, " ").trim(), h.join("/").trim()]; }).filter(r => plain(r[0])); },
  /* 코드: 한글은 14비트, 그 밖의 글자는 11172를 더한 값(그것도 넘으면 16383 뒤에 두 번 나누어)으로 이어 붙여 64글자로 적는다. 끝 세 글자는 맞는지 보는 값 */
  A64: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",
  sum(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 262139; return this.A64[h & 63] + this.A64[h >> 6 & 63] + this.A64[h >> 12 & 63]; },
  code(o) {
    const s = [o.t, ...o.q.map(r => r[1] ? r[0] + "\t" + r[1] : r[0])].join("\n").normalize("NFC"), n = []; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i), h = c - 44032; h >= 0 && h < 11172 ? n.push(h) : c < 5000 ? n.push(11172 + c) : n.push(16383, c >> 8, c & 255); }
    let r = "", b = 0, k = 0; for (const v of n) { b = b << 14 | v; k += 14; while (k >= 6) { k -= 6; r += this.A64[b >> k & 63]; } b &= (1 << k) - 1; } if (k) r += this.A64[b << 6 - k & 63]; return `땅콩받아쓰기:${r}${this.sum(r)}:끝`;
  },
  read(t) {
    const s = t.normalize("NFC").replace(/\s+/g, ""), m = s.match(/땅콩받아쓰기:([\w-]+):끝/); if (!m) return /땅콩받아쓰기:/.test(s) ? "코드가 잘린 것 같아요. 처음부터 끝까지 복사해 주세요." : "받아쓰기 코드가 아니에요. '땅콩받아쓰기'로 시작하는 글을 붙여 넣어 주세요.";
    const r = m[1].slice(0, -3); if (!r || this.sum(r) !== m[1].slice(-3)) return "코드가 조금 달라졌어요. 다시 복사해 주세요."; const n = []; let b = 0, k = 0; for (const c of r) { b = b << 6 | this.A64.indexOf(c); k += 6; if (k >= 14) { k -= 14; n.push(b >> k & 16383); } b &= (1 << k) - 1; }
    let o = ""; for (let i = 0; i < n.length; i++) { const v = n[i]; if (v === 16383) { if (i + 2 >= n.length) break; o += String.fromCharCode(n[++i] << 8 | n[++i]); } else o += String.fromCharCode(v < 11172 ? 44032 + v : v - 11172); } const [title, ...q] = o.split("\n"); return this.tidy({t: title, q: q.map(x => x.split("\t")), in: 1}, "s" + Date.now().toString(36)) || "문장이 들어 있지 않은 코드예요.";
  }
};
