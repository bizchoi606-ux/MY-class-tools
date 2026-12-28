/* ============ 도트 찍는 도구 ============ */
const px32 = h => { const c = hex(h); return (255 << 24 | Math.round(c[2] * 255) << 16 | Math.round(c[1] * 255) << 8 | Math.round(c[0] * 255)) >>> 0; };
const ramp = (...a) => a.map(px32); // [밝음, 중간, 어두움]
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.img = new ImageData(w, h); this.b = new Uint32Array(this.img.data.buffer); }
  clear() { this.b.fill(0); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] = c; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  tone(r, nx, ny) { const k = ny * 0.75 - nx * 0.35; return Array.isArray(r) ? k < -0.4 ? r[0] : k > 0.38 ? r[2] : r[1] : r; }
  ell(cx, cy, rx, ry, r) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) this.set(x, y, this.tone(r, a, b)); } }
  cap(x0, y0, x1, y1, r0, r1, r) { // 굵기가 변하는 막대
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) { const t = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1), R = r0 + (r1 - r0) * t, a = x - x0 - dx * t, b = y - y0 - dy * t; if (a * a + b * b <= R * R + 0.2) this.set(x, y, this.tone(r, a / R, b / R)); }
  }
  poly(p, r) {
    let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    for (let y = Math.round(a); y <= Math.round(b); y++) { const X = []; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], yy = clamp(y, a + 0.01, b - 0.01); if ((y0 <= yy) !== (y1 <= yy)) X.push(x0 + (yy - y0) / (y1 - y0) * (x1 - x0)); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const s = Math.round(X[i]), e = Math.round(X[i + 1]); for (let x = s; x <= e; x++) { const t = (x - s) / Math.max(1, e - s); this.set(x, y, Array.isArray(r) ? t < 0.22 ? r[2] : t > 0.7 ? r[0] : r[1] : r); } } }
  }
  map(rows, pal, x, y) { rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c) this.set(x + i, y + j, c); } }); }
  outline(c) { const { w, h, b } = this, s = this._s || (this._s = new Uint32Array(w * h)); s.set(b); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!s[i] && ((x > 0 && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y > 0 && s[i - w]) || (y < h - 1 && s[i + w]))) b[i] = c; } }
  canvas(k = 1) { const a = document.createElement("canvas"); a.width = this.w; a.height = this.h; a.getContext("2d").putImageData(this.img, 0, 0); if (k === 1) return a; const c = document.createElement("canvas"); c.width = this.w * k; c.height = this.h * k; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(a, 0, 0, c.width, c.height); return c; }
}
/* 여러 그림을 큰 종이 한 장에 모아 붙여요 */
class Atlas {
  constructor(s, m) { this.s = s; this.m = m; this.c = document.createElement("canvas"); this.c.width = this.c.height = s; this.g = this.c.getContext("2d"); this.x = this.y = 4; this.h = 0; this.q = []; }
  add(src) { const o = { m: this.m, w: src.width, h: src.height, src }; this.q.push(o); return o; }
  pack(pad = 6) { // 키 큰 그림부터 줄지어 붙여야 자리가 덜 남아요
    for (const o of this.q.sort((a, b) => b.h - a.h)) {
      if (this.x + o.w + pad > this.s) { this.x = 4; this.y += this.h + pad; this.h = 0; } if (this.y + o.h > this.s) throw Error("atlas full");
      const { x, y } = this, e = this.m ? 0.5 : 0; this.g.drawImage(o.src, x, y); delete o.src; this.x += o.w + pad; this.h = Math.max(this.h, o.h);
      Object.assign(o, { x, y, u0: (x + e) / this.s, v0: (y + e) / this.s, u1: (x + o.w - e) / this.s, v1: (y + o.h - e) / this.s });
    }
  }
}
const paint = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
