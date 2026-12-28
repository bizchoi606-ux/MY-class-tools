/* ============ 그리기 엔진 (WebGL) ============
   그림은 전부 네모(quad)로 모아 한 번에 그리고, 밝은 곳을 번지게(bloom) 한 뒤 화면에 올려요. */
const cv = $("view"), gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
const MAXQ = 14000, VF = 11, vb = new Float32Array(MAXQ * 4 * VF);
let nq = 0, VW = 1280, VH = 720, FX = 2, FY = 3.56, calls = 0;
function prog(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, "precision highp float;\n" + fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
let P, vbo, tri, tN, tL, fb = {};
const FSV = "attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }";
function glInit() {
  P = {
    quad: prog("attribute vec4 p; attribute vec2 uv; attribute vec4 c; attribute float m; varying vec2 vu; varying vec4 vc; varying float vm; void main(){ gl_Position=p; vu=uv; vc=c; vm=m; }",
      "uniform sampler2D tN,tL; varying vec2 vu; varying vec4 vc; varying float vm; void main(){ vec4 a=texture2D(tN,vu), b=texture2D(tL,vu); vec4 t = vm<.5 ? a : vm<1.5 ? b : vec4(a.a); gl_FragColor=t*vc; }"),
    bright: prog(FSV, "uniform sampler2D t; uniform vec2 px; varying vec2 v; void main(){ vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb)*.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.74,1.,l),1.); }"),
    blur: prog(FSV, "uniform sampler2D t; uniform vec2 px; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+px*1.385).rgb+texture2D(t,v-px*1.385).rgb)*.316; c+=(texture2D(t,v+px*3.23).rgb+texture2D(t,v-px*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }"),
    post: prog(FSV, `uniform sampler2D t,b1,b2; uniform vec4 flash; uniform float ink,ca,bloom,roll,time,grey,asp,bars; uniform vec2 shake; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
      void main(){
        vec2 q=v-.5; q.x*=asp; float s=sin(roll),c=cos(roll); q=mat2(c,-s,s,c)*q*(1.-abs(roll)*.9); q.x/=asp; vec2 w=q+.5+shake; vec2 d=q*ca;
        vec3 col=ca>.0005 ? vec3(texture2D(t,w+d).r,texture2D(t,w).g,texture2D(t,w-d).b) : texture2D(t,w).rgb;
        vec3 g=texture2D(b1,w).rgb+texture2D(b2,w).rgb*1.1;
        if(ink>.001){
          float l=dot(col,vec3(.3,.5,.2)); float n=h(floor(w*vec2(asp,1.)*230.));
          float k=1.-smoothstep(.1,.19,l+(n-.5)*.08); float r=smoothstep(.16,.3,col.r-max(col.g,col.b)*1.02+(n-.5)*.05);
          vec3 paper=vec3(.93,.87,.74)-(n-.5)*.05-dot(q,q)*.35; vec3 inkc=mix(vec3(.07,.05,.06),vec3(.8,.11,.08),r);
          col=mix(col,mix(paper,inkc,max(k,r)),ink); g*=1.-ink*.92;
        }
        col+=g*bloom; col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*vec3(.92,.96,1.1),grey);
        col*=1.-dot(q,q)*.95*(1.-ink); col=mix(col,flash.rgb,flash.a);
        col*=step(bars,v.y)*step(bars,1.-v.y); gl_FragColor=vec4(col,1.);
      }`),
  };
  vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, vb.byteLength, gl.DYNAMIC_DRAW);
  const ix = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) ix.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.disable(gl.DEPTH_TEST);
}
function mkTex(src, linear) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  if (linear) { gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension("EXT_texture_filter_anisotropic"); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
function mkFb(w, h) {
  const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
}
function resize(scale) {
  const r = cv.getBoundingClientRect(), a = Math.max(0.5, r.width / Math.max(1, r.height)), h = Math.round(720 * scale), w = Math.round(h * a);
  cv.width = w; cv.height = h; VW = w; VH = h; FY = FX * a;
  for (const k in fb) { gl.deleteTexture(fb[k].t); gl.deleteFramebuffer(fb[k].f); }
  const q = n => [Math.max(8, w / n | 0), Math.max(8, h / n | 0)];
  fb = { s: mkFb(w, h), a1: mkFb(...q(4)), a2: mkFb(...q(4)), b1: mkFb(...q(10)), b2: mkFb(...q(10)), snap: mkFb(w, h) };
}
/* 카메라: 늘 정면을 보고, 가까이·멀리만 움직여요 (도트가 비뚤어지지 않게) */
const cam = { x: 0, y: 2, d: 10, lift: 0, up: 0.3 };
function V(o, x, y, z, u, v, r, g, b, a, m) {
  const w = z + cam.d; vb[o] = (x - cam.x) * FX; vb[o + 1] = (y - cam.y) * FY + cam.up * w; vb[o + 2] = 0; vb[o + 3] = w;
  vb[o + 4] = u; vb[o + 5] = v; vb[o + 6] = r; vb[o + 7] = g; vb[o + 8] = b; vb[o + 9] = a; vb[o + 10] = m;
}
/* 네 점으로 그리기. add = 1이면 빛처럼 더해져요 */
function quad(R, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, c, a, add, m) {
  if (a <= 0.004 || nq >= MAXQ) return; const o = nq++ * 4 * VF, r = c[0] * a, g = c[1] * a, b = c[2] * a, A = a * (1 - (add || 0)); m = m ?? R.m;
  V(o, x0, y0, z0, R.u0, R.v0, r, g, b, A, m); V(o + VF, x1, y1, z1, R.u1, R.v0, r, g, b, A, m); V(o + VF * 2, x2, y2, z2, R.u1, R.v1, r, g, b, A, m); V(o + VF * 3, x3, y3, z3, R.u0, R.v1, r, g, b, A, m);
}
/* 서 있는 그림. (x,y)는 가운데, rot은 라디안, flip이면 좌우 뒤집기 */
function spr(R, x, y, z, w, h, c = WHITE, a = 1, add = 0, rot = 0, flip = false, m) {
  let hx = w / 2, hy = h / 2; if (flip) hx = -hx;
  if (rot) { const s = Math.sin(rot), k = Math.cos(rot), ax = hx * k, ay = hx * s, bx = -hy * s, by = hy * k; quad(R, x - ax + bx, y - ay + by, z, x + ax + bx, y + ay + by, z, x + ax - bx, y + ay - by, z, x - ax - bx, y - ay - by, z, c, a, add, m); }
  else quad(R, x - hx, y + hy, z, x + hx, y + hy, z, x + hx, y - hy, z, x - hx, y - hy, z, c, a, add, m);
}
/* 바닥에 누운 그림 */
function flat(R, x, z, w, d, c = WHITE, a = 1, add = 0, rot = 0, y = 0.01) {
  const s = Math.sin(rot), k = Math.cos(rot), f = (u, v) => [x + u * w / 2 * k - v * w / 2 * s, y, z + (u * d / 2 * s + v * d / 2 * k)];
  quad(R, ...f(-1, 1), ...f(1, 1), ...f(1, -1), ...f(-1, -1), c, a, add);
}
/* 두 점을 잇는 빛줄기 */
function beam(R, x0, y0, x1, y1, z, w, c, a, add = 1, w1 = w) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l / 2, ny = (x1 - x0) / l / 2;
  quad(R, x0 + nx * w, y0 + ny * w, z, x1 + nx * w1, y1 + ny * w1, z, x1 - nx * w1, y1 - ny * w1, z, x0 - nx * w, y0 - ny * w, z, c, a, add);
}
function drawBatch(a = tN, b = tL) {
  if (!nq) return; const p = P.quad; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vb.subarray(0, nq * 4 * VF));
  let off = 0; for (const [n, s] of [["p", 4], ["uv", 2], ["c", 4], ["m", 1]]) { const l = gl.getAttribLocation(p.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, VF * 4, off * 4); off += s; }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.uniform1i(p.u.tN, 0); gl.uniform1i(p.u.tL, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0); calls = nq; nq = 0;
}
function pass(p, dst, tex, set) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : VW, dst ? dst.h : VH); gl.disable(gl.BLEND); gl.useProgram(p.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, tri); for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[n], i); }); set && set(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
/* 화면 효과 값. 매 순간 조금씩 원래대로 돌아가요 */
const post = { flash: 0, fc: WHITE, ink: 0, ca: 0, roll: 0, grey: 0, bars: 0, shake: 0, bloom: 0.8 };
let shards = null, wantSnap = false;
const postTex = () => [["t", fb.s.t], ["b1", fb.a1.t], ["b2", fb.b2.t]];
const postSet = time => { const s = post.shake * 0.012; return u => { gl.uniform4f(u.flash, ...post.fc, clamp(post.flash, 0, 1)); for (const k of ["ink", "ca", "bloom", "roll", "grey", "bars"]) gl.uniform1f(u[k], post[k]); gl.uniform1f(u.time, time); gl.uniform1f(u.asp, VW / VH); gl.uniform2f(u.shake, rnd(-s, s), rnd(-s, s)); }; };
/* 깨지는 효과: 바로 앞 장면을 사진처럼 남겨 두고 조각내요 */
function takeSnap() { wantSnap = false; post.flash = 0; pass(P.post, fb.snap, postTex(), postSet(0)); makeShards(); post.ink = 0; }
function sceneBegin() { if (wantSnap) takeSnap(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.s.f); gl.viewport(0, 0, VW, VH); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
function sceneEnd(time) {
  drawBatch(); const f = fb;
  pass(P.bright, f.a1, [["t", f.s.t]], u => gl.uniform2f(u.px, 1 / VW, 1 / VH));
  pass(P.blur, f.a2, [["t", f.a1.t]], u => gl.uniform2f(u.px, 1 / f.a1.w, 0)); pass(P.blur, f.a1, [["t", f.a2.t]], u => gl.uniform2f(u.px, 0, 1 / f.a1.h));
  pass(P.blur, f.b1, [["t", f.a1.t]], u => gl.uniform2f(u.px, 1.4 / f.b1.w, 0)); pass(P.blur, f.b2, [["t", f.b1.t]], u => gl.uniform2f(u.px, 0, 1.4 / f.b1.h));
  pass(P.post, null, postTex(), postSet(time));
  if (shards) drawShards();
}
/* 화면이 유리처럼 깨지는 효과 */
function makeShards() {
  const nx = 7, ny = 5, g = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g.push([(i + (i > 0 && i < nx ? rnd(-0.38, 0.38) : 0)) / nx, (j + (j > 0 && j < ny ? rnd(-0.38, 0.38) : 0)) / ny]);
  const L = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = g[j * (nx + 1) + i], b = g[j * (nx + 1) + i + 1], c = g[(j + 1) * (nx + 1) + i + 1], d = g[(j + 1) * (nx + 1) + i]; for (const t of [[a, b, c], [a, c, d]]) { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; L.push({ t, cx, cy, x: 0, y: 0, r: 0, s: 1, vx: (cx - 0.5) * rnd(0.01, 0.035), vy: (cy - 0.5) * 0.02 + rnd(-0.004, 0.012), vr: rnd(-0.07, 0.07), w: rnd(4, 14) }); } }
  shards = { t: 0, L };
}
function drawShards() {
  const A = VW / VH; nq = 0;
  for (const s of shards.L) { const o = nq++ * 4 * VF, c = Math.cos(s.r), n = Math.sin(s.r), fade = clamp((62 - shards.t) / 24, 0, 1); [0, 1, 2, 2].forEach((k, i) => { const p = s.t[k], dx = (p[0] - s.cx) * s.s * A, dy = (p[1] - s.cy) * s.s, x = s.cx + s.x + (dx * c - dy * n) / A, y = s.cy + s.y + dx * n + dy * c, q = o + i * VF; vb[q] = x * 2 - 1; vb[q + 1] = y * 2 - 1; vb[q + 2] = 0; vb[q + 3] = 1; vb[q + 4] = p[0]; vb[q + 5] = p[1]; vb[q + 6] = vb[q + 7] = vb[q + 8] = vb[q + 9] = fade; vb[q + 10] = 0; }); }
  drawBatch(fb.snap.t, fb.snap.t);
}
function tickShards() {
  if (!shards) return; if (++shards.t > 62) { shards = null; return; }
  if (shards.t > 8) for (const s of shards.L) if (shards.t > 8 + s.w * 0.4) { s.x += s.vx; s.y += s.vy; s.vy -= 0.0011; s.r += s.vr; s.s *= 1.006; }
}
