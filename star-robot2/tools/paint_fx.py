#!/usr/bin/env python3
"""섬 기술과 바닷물 그림 만들기: python3 tools/paint_fx.py [이름 ...]
물감 결, 바위 결, 물결을 계산해서 art/k_*.webp, art/q_*.webp 로 저장해요. 그림은 모두 오른쪽을 봐요."""
import pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
OUT = pathlib.Path(__file__).parent.parent / "art"
def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grid(w, h): y, x = np.mgrid[0:h, 0:w].astype(float); return x + 0.5, y + 0.5
def noise(w, h, sx, sy, seed, tile=False):
    """부드러운 얼룩. sx, sy는 얼룩 하나의 크기"""
    gw, gh = max(2, round(w / sx)), max(2, round(h / sy)); g = np.random.default_rng(seed).random((gh + 3, gw if tile else gw + 3)); x, y = grid(w, h)
    return nd.map_coordinates(g, [y / h * gh + 0.5, x / w * gw + (0 if tile else 0.5)], order=3, mode="grid-wrap" if tile else "nearest").clip(0, 1)
def fbm(w, h, s, seed, n=4, tile=False, ay=1.0):
    o = np.zeros((h, w)); a = t = 0
    for i in range(n): k = 0.5 ** i; o += k * noise(w, h, max(1.5, s * k), max(1.5, s * k * ay), seed + i * 17, tile); t += k
    return o / t
def samp(n, x, y): return nd.map_coordinates(n, [y, x], order=1, mode="grid-wrap")
def ramp(v, stops):
    p = [s[0] for s in stops]; c = np.array([hx(s[1]) for s in stops]); return np.dstack([np.interp(v, p, c[:, i]) for i in range(3)])
class Pic:
    def __init__(s, w, h): s.w, s.h = w, h; s.c = np.zeros((h, w, 3)); s.a = np.zeros((h, w))
    def over(s, rgb, a):
        rgb = np.broadcast_to(rgb, s.c.shape); a = np.clip(a, 0, 1); na = a + s.a * (1 - a); s.c = np.where(na[..., None] > 1e-5, (rgb * a[..., None] + s.c * (s.a * (1 - a))[..., None]) / np.maximum(na, 1e-5)[..., None], 0); s.a = na
    def under(s, rgb, a): t = Pic(s.w, s.h); t.over(rgb, a); t.over(s.c, s.a); s.c, s.a = t.c, t.a
    def add(s, rgb, k): s.c = np.clip(s.c + np.asarray(rgb) * k[..., None], 0, 1)
    def halo(s, col, r, k): s.under(hx(col), np.clip(nd.gaussian_filter(s.a, r) * k, 0, 1))
    def ink(s, r=2.0, col="#0b0620"): s.under(hx(col), ss(0, 1, r + 0.5 - nd.distance_transform_edt(s.a < 0.5)))
    def save(s, name, w, crop=True, q=88):
        a = np.dstack([s.c, s.a]); im = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype("uint8"), "RGBA")
        if crop: im = im.crop(Image.fromarray(((s.a > 0.03) * 255).astype("uint8")).getbbox())
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(OUT / f"{name}.webp", quality=q, method=6, alpha_quality=90); print(name, im.size, (OUT / f"{name}.webp").stat().st_size)
def glossy(H, col, light=(-0.5, -0.7, 0.55), bump=1.0, amb=0.34):
    """높이 H를 번들거리는 물감·물방울처럼 칠하기"""
    gy, gx = np.gradient(H * bump); n = np.dstack([-gx, -gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array(light) / np.linalg.norm(light); d = np.clip(n @ L, 0, 1)
    c = hx(col); base = c * (amb + 0.85 * d[..., None]); hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.clip(n @ hv, 0, 1)
    rim = np.clip(1 - n[..., 2], 0, 1) ** 2 * np.clip(n[..., 1], 0, 1); return np.clip(base + (sp ** 60)[..., None] * 0.95 + (sp ** 12)[..., None] * 0.16 * (0.5 + c) + rim[..., None] * c * 0.7, 0, 1)
def drops(p, pts, paint):
    x, y = grid(p.w, p.h)
    for cx, cy, r, st, an in pts:
        u = (x - cx) * np.cos(an) + (y - cy) * np.sin(an); v = -(x - cx) * np.sin(an) + (y - cy) * np.cos(an); d = np.hypot(u / st, v) / r; p.over(paint(u / r, v / r), ss(1.08, 0.86, d))

# ---------- 국어: 먹물 붓 자국 ----------
def ink():
    W = 720; p = Pic(W, W); x, y = grid(W, W); cx = cy = W / 2; R = 262; dx, dy = x - cx, y - cy; r = np.hypot(dx, dy); th = np.arctan2(dy, dx); a0, a1 = -2.72, 0.98; u = (th - a0) / (a1 - a0); inn = (u > -0.08) & (u < 1.12)
    st = fbm(1400, 220, 620, 3, 4, ay=0.016); s2 = fbm(1400, 220, 700, 9, 3, ay=0.05); S = lambda n: samp(n, np.clip(u, 0, 1) * 1380, np.clip((r - R + 110) / 220, 0, 1) * 218)
    wob = samp(fbm(1400, 220, 90, 21, 3), np.clip(u, 0, 1) * 1380, np.full_like(r, 40)) - 0.5
    half = 100 * np.clip(u * 2.6, 0, 1) ** 0.6 * (0.55 + 0.6 * np.clip(u, 0, 1)); mid = R - 34 + wob * 14; v = (r - mid) / np.maximum(half, 1); str_ = S(st); lon = S(s2)
    edge = 1 - np.abs(v); body = ss(0.0, 0.16, edge + (str_ - 0.5) * 0.5) ; dry = ss(0.36, 0.52, str_ - np.abs(u - 0.62) * 0.22 + 0.16 + edge * 0.14); tail = ss(1.1, 0.96, u + (str_ - 0.5) * 0.16) * ss(-0.02, 0.05, u + (lon - 0.5) * 0.1); A = np.where(inn, body * dry * tail, 0)
    col = ramp(np.clip(0.06 + (str_ - 0.3) * 1.25 + (lon - 0.4) * 0.5 - 0.06 * v, 0, 1), [(0, "#05061a"), (0.42, "#111848"), (0.68, "#2a3a8c"), (0.88, "#6c86e8"), (1, "#c9d8ff")]); p.over(col, A)
    rim = np.exp(-((v - 0.93) / 0.09) ** 2) * tail * ss(0.05, 0.4, u) * (0.55 + 0.7 * lon); p.over(hx("#e6eeff"), np.where(inn, rim, 0) * 0.95)
    rng = np.random.default_rng(5); pts = []
    for i in range(64):
        q = rng.uniform(0.1, 1.08); an = a0 + q * (a1 - a0); rr = R + 52 * (0.55 + 0.6 * q) + rng.exponential(24); pts.append((cx + np.cos(an) * rr, cy + np.sin(an) * rr, rng.uniform(1.8, 8.5) * (0.6 + 0.6 * q), rng.uniform(1, 2.4), an + np.pi / 2 + rng.normal(0, 0.3)))
    drops(p, pts, lambda a, b: ramp(np.clip(0.55 - b * 0.5 - a * 0.1, 0, 1), [(0, "#090b2a"), (0.6, "#2c3c94"), (1, "#b9c9ff")])); p.halo("#4f6cff", 12, 0.75); p.save("k_ink", 300, crop=False)
# ---------- 영어: 소리 파도 ----------
def echo():
    W, H = 460, 560; p = Pic(W, H); x, y = grid(W, H); cy = H / 2; f = fbm(W, H, 70, 31, 5, ay=0.35)
    for i, (R, cx, th, k) in enumerate([(150, 40, 20, 0.66), (200, 70, 27, 0.82), (258, 112, 36, 1.0)]):
        d = np.hypot(x - cx, (y - cy) * 0.98); a = np.arctan2(y - cy, x - cx); w = th * np.clip(1 - (np.abs(a) / 1.12) ** 2.4, 0, 1); out = d - R; tail = np.where(out < 0, -out / np.maximum(w * 2.7, 1), out / np.maximum(w * 0.32, 1)); v = np.clip(1 - tail, 0, 1); v = np.where((x > cx) & (w > 0.6), v, 0); e = np.clip(v * 1.18 - (1 - f) * (1 - v) * 1.35, 0, 1)
        p.over(ramp(e, [(0, "#7a0c1c"), (0.25, "#e02a2a"), (0.5, "#ff7a1f"), (0.74, "#ffd447"), (0.92, "#fffbe0"), (1, "#ffffff")]), ss(0.03, 0.34, e) * k)
    rng = np.random.default_rng(8); drops(p, [(112 + np.cos(a) * r, cy + np.sin(a) * r, rng.uniform(2, 6), rng.uniform(1.4, 4), a) for a, r in zip(rng.uniform(-1.05, 1.05, 34), rng.uniform(266, 316, 34))], lambda a, b: hx("#ffe28a")); p.halo("#ff4a2a", 16, 0.9); p.save("k_echo", 176)
# ---------- 수학: 쪼개지는 보석 상자 ----------
def cube():
    S = 640; p = Pic(S, S); x, y = grid(S, S); c = S / 2; R = 236; P = [(c + R * np.cos(a), c + R * np.sin(a)) for a in np.arange(6) * np.pi / 3 - np.pi / 2]; M = (c, c); f = fbm(S, S, 120, 4, 4)
    def face(pts, hi, lo, g):
        im = Image.new("L", (S, S)); ImageDraw.Draw(im).polygon(pts, fill=255); m = np.array(im) / 255.; q = np.array(pts); t = ((x - q[:, 0].min()) / np.ptp(q[:, 0]) * g[0] + (y - q[:, 1].min()) / np.ptp(q[:, 1]) * g[1]); v = np.clip(t * 0.75 + (f - 0.5) * 0.5, 0, 1); p.over(ramp(v, [(0, hi), (0.55, lo), (1, "#1f0a5c")]), m); return m
    face([P[0], P[1], M, P[5]], "#fbf2ff", "#c79bff", (0.4, 0.6)); face([P[5], M, P[3], P[4]], "#c79bff", "#7a3ff0", (0.3, 0.8)); face([P[1], P[2], P[3], M], "#9a62ff", "#4a1cc0", (0.4, 0.8))
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); lay = Image.new("L", (S, S)); d = ImageDraw.Draw(lay)
    for a, b in [(mid(P[5], P[0]), mid(M, P[1])), (mid(P[0], P[1]), mid(P[5], M)), (mid(P[5], M), mid(P[4], P[3])), (mid(M, P[1]), mid(P[3], P[2])), (mid(P[5], P[4]), mid(M, P[3])), (mid(M, P[3]), mid(P[1], P[2]))]: d.line([a, b], fill=255, width=9)
    g = np.array(lay) / 255.; p.over(hx("#ff9a1f"), nd.gaussian_filter(g, 9) * 1.5 * p.a); p.over(hx("#fff3b8"), g)
    lay = Image.new("L", (S, S)); d = ImageDraw.Draw(lay); [d.line([a, b], fill=255, width=12) for a, b in [(M, P[1]), (M, P[5]), (M, P[3])]]; d.line(P + [P[0], P[1]], fill=255, width=15, joint="curve"); e = np.array(lay) / 255.; p.over(ramp(np.clip((y - 90) / 460, 0, 1), [(0, "#ffffff"), (0.5, "#e2c8ff"), (1, "#9a6aff")]), e)
    for (a, b), (s, t) in [((0.30, 0.34), (0.5, 0.18)), ((0.22, 0.46), (0.3, 0.66))]: lay = Image.new("L", (S, S)); ImageDraw.Draw(lay).line([(S * a, S * b), (S * s, S * t)], fill=255, width=26); p.over(hx("#ffffff"), nd.gaussian_filter(np.array(lay) / 255., 3) * 0.5 * p.a)
    p.ink(9); p.halo("#a060ff", 26, 0.8); p.save("k_cube", 132)
# ---------- 사회: 솟는 산 ----------
def peak(name, seed, hot=False):
    W, H = 440, 760; p = Pic(W, H); x, y = grid(W, H); top, bot = 40, H - 40; pr = noise(H, 2, 46, 2, seed)[0] * 0.6 + noise(H, 2, 15, 2, seed + 1)[0] * 0.4; pl = noise(H, 2, 52, 2, seed + 2)[0] * 0.6 + noise(H, 2, 14, 2, seed + 3)[0] * 0.4
    t = np.clip((y - top) / (bot - top), 0, 1); yi = np.clip(y.astype(int), 0, H - 1); cx = W / 2 + (seed % 3 - 1) * 14; wl = (6 + 176 * t ** 1.12) * (0.78 + 0.44 * pl[yi]); wr = (6 + 176 * t ** 1.12) * (0.78 + 0.44 * pr[yi]); rid = cx + (noise(H, 2, 60, 2, seed + 4)[0][yi] - 0.5) * 110 * t + (noise(H, 2, 18, 2, seed + 5)[0][yi] - 0.5) * 34 * t
    m = (x > cx - wl) & (x < cx + wr) & (y > top) & (y < bot); m = nd.gaussian_filter(m.astype(float), 1.1); side = np.where(x < rid, (rid - x) / np.maximum(wl, 1), (x - rid) / np.maximum(wr, 1)); f = fbm(W, H, 74, seed + 7, 5, ay=1.7); cr = 1 - np.abs(fbm(W, H, 92, seed + 8, 4, ay=2.0) - 0.5) * 2
    gy, gx = np.gradient(nd.gaussian_filter(f, 1.4) * 46); lit = np.where(x < rid, 0.74 - side * 0.16, 0.30 - side * 0.10) + np.clip(-gx * 0.34 - gy * 0.30, -0.3, 0.34) - ss(0.93, 1.0, cr) * 0.26; lit = np.round(np.clip(lit, 0, 1) * 9) / 9 * 0.55 + np.clip(lit, 0, 1) * 0.45
    p.over(ramp(lit, [(0, "#1a1026"), (0.25, "#4a2a30"), (0.5, "#94552f"), (0.75, "#e09a50"), (1, "#ffe0a0")] if hot else [(0, "#141a2c"), (0.25, "#2f4048"), (0.5, "#5f7a6a"), (0.75, "#a3b890"), (1, "#e8efc4")]), m)
    if hot: vein = ss(0.955, 0.99, cr) * ss(0.2, 0.6, t); p.over(ramp(np.clip(1 - side, 0, 1), [(0, "#ff5a1f"), (1, "#fff0a0")]), vein * m)
    else:
        gr = ss(0.70, 0.76, t + (f - 0.5) * 0.5); p.over(ramp(np.clip(lit * 1.1, 0, 1), [(0, "#0f3a26"), (0.4, "#2c8a3c"), (0.8, "#8fe05a"), (1, "#e4ffa0")]), gr * m)
    sn = ss(0.33, 0.29, t + (f - 0.5) * 0.36 + (noise(W, H, 15, 60, seed + 9) - 0.5) * 0.24); p.over(ramp(np.clip(lit * 1.25, 0, 1), [(0, "#c8501f"), (0.5, "#ffb040"), (1, "#fffbe0")] if hot else [(0, "#6f8fd0"), (0.45, "#bcd6ff"), (0.8, "#ffffff"), (1, "#ffffff")]), sn * m)
    p.ink(5); rng = np.random.default_rng(seed); n = 26; dust = Pic(W, H); X = np.linspace(26, W - 26, n) + rng.normal(0, 7, n)
    hgt = np.zeros((H, W))
    for q in X: r = rng.uniform(15, 34); hgt = np.maximum(hgt, np.sqrt(np.clip(r * r - (x - q) ** 2 - (y - (bot + 6 - rng.uniform(0, 14))) ** 2, 0, None)))
    dust.over(glossy(hgt, "#c88a58" if hot else "#b8a888", bump=0.8, amb=0.5) * 0.92, (hgt > 1).astype(float)); dust.ink(4); p.over(dust.c, dust.a); p.save(name, 128, crop=False)
# ---------- 과학: 김 ----------
def steam():
    S = 460; x, y = grid(S, S); rng = np.random.default_rng(12); h = np.zeros((S, S)); C = [(230, 236, 96)] + [(230 + np.cos(a) * R, 232 + np.sin(a) * R * 0.9, r) for a, R, r in zip(np.arange(11) * 0.571 + 0.2, rng.uniform(84, 122, 11), rng.uniform(44, 74, 11))]; f = fbm(S, S, 44, 3, 4)
    for a, b, r in C: h = np.maximum(h, np.sqrt(np.clip(r * r - (x - a) ** 2 - (y - b) ** 2, 0, None)))
    H = nd.gaussian_filter(h + (f - 0.5) * 16 * (h > 2), 6); gy, gx = np.gradient(H); l = np.clip(0.66 - gx * 0.20 - gy * 0.30 + (f - 0.5) * 0.2, 0, 1); p = Pic(S, S); p.over(ramp(l, [(0, "#48b8c8"), (0.35, "#9aeae6"), (0.62, "#e0fffa"), (0.85, "#ffffff"), (1, "#ffffff")]), ss(2, 44, H + (f - 0.5) * 26) * (0.55 + 0.4 * l)); drops(p, [(230 + np.cos(a) * r, 230 + np.sin(a) * r, q, 1, 0) for a, r, q in zip(rng.uniform(0, 6.28, 14), rng.uniform(150, 212, 14), rng.uniform(3, 9, 14))], lambda a, b: ramp(np.clip(0.6 - b * 0.4 - a * 0.3, 0, 1), [(0, "#2aa8c8"), (1, "#ffffff")])); p.halo("#3ae0e0", 16, 0.6); p.save("k_steam", 150)
# ---------- 도덕: 양심 거울 ----------
def metal(v): return ramp(v % 1.0, [(0, "#7a3f10"), (0.18, "#c47a1c"), (0.36, "#ffd65a"), (0.46, "#fffbe0"), (0.56, "#ffc83c"), (0.78, "#a85a14"), (1, "#7a3f10")])
def mirror():
    W, H = 380, 640; p = Pic(W, H); x, y = grid(W, H); cx, cy = 190, 320; e = lambda a, b: np.hypot((x - cx) / a, (y - cy) / b); th = np.arctan2((y - cy) / 1.8, x - cx); f = fbm(W, H, 150, 6, 3)
    for s in (-1, 1):                                                   # 위아래 날개 장식
        for i, (L, w) in enumerate([(116, 21), (92, 18), (66, 15)]):
            ox, oy = cx + 8, cy + s * (214 - i * 20); an = s * (0.95 - i * 0.42); u = (x - ox) * np.cos(an) + (y - oy) * np.sin(an); v = -(x - ox) * np.sin(an) + (y - oy) * np.cos(an) - s * (u / L) ** 2 * 26; q = np.clip(u / L, 0, 1); p.over(metal(0.22 + 0.4 * (v / w + 0.5) + q * 0.1), ss(1, 0.86, np.abs(v) / (w * np.sqrt(np.clip(1 - q, 0, 1)) * np.clip(q * 6, 0, 1) + 1e-3)) * (u > 0) * (u < L))
    o, i = e(108, 262), e(80, 226); p.over(metal(0.2 + 0.42 * np.clip((o - 0.75) / 0.25, 0, 1) + 0.12 * np.sin(th * 4 + 0.8)), ss(1.01, 0.985, o)); g = np.clip((y - cy + 226) / 452, 0, 1); p.over(ramp(np.clip(g + (f - 0.5) * 0.5, 0, 1), [(0, "#ffffff"), (0.3, "#c4e2ff"), (0.65, "#6fa4f0"), (1, "#3858c0")]), ss(1.0, 0.97, i))
    d = (x + y * 0.62); [p.over(hx("#ffffff"), ss(w, w * 0.55, np.abs(d - q)) * 0.62 * ss(1.0, 0.94, i)) for q, w in ((300, 26), (356, 9), (470, 15))]; p.over(hx("#2a3a90"), ss(0.86, 1.0, i) * ss(1.0, 0.985, i) * 0.55); p.over(hx("#ffffff"), np.exp(-((o - 0.93) / 0.018) ** 2) * ss(-1.0, -2.2, th) * 0.9)
    for a in (-np.pi / 2, np.pi / 2, 0, np.pi):
        gx, gy = cx + 96 * np.cos(a), cy + 246 * np.sin(a); r = np.hypot(x - gx, y - gy); p.over(metal(0.42 - (y - gy) / 90), ss(27, 24, r)); p.over(ramp(np.clip(0.6 - (y - gy) / 34 - (x - gx) / 60, 0, 1), [(0, "#0a4a8a"), (0.5, "#2fd0ff"), (1, "#f0ffff")]), ss(18, 16, r))
    p.ink(6); p.halo("#a8d0ff", 22, 0.7); p.save("k_mirror", 116)
def glint():
    S = 400; p = Pic(S, S); x, y = grid(S, S); u, v = np.abs(x - 200) / 190, np.abs(y - 200) / 190; r = np.hypot(u, v); s = np.maximum(1 - (u ** 0.52 + v ** 0.52), 0); a, b = np.abs(u - v) / 1.41 * 1.9, (u + v) / 1.41 * 1.9; s = np.maximum(s, np.maximum(1 - (a ** 0.52 + b ** 0.52), 0) * 0.8); e = np.clip(s * 2.6 + np.exp(-(r / 0.16) ** 2) * 0.7, 0, 1); p.over(ramp(e, [(0, "#ffb52e"), (0.4, "#ffe27a"), (0.75, "#ffffff"), (1, "#ffffff")]), ss(0, 0.35, e)); p.halo("#ffcf5a", 14, 1.0); p.save("k_glint", 104)
# ---------- 실과: 큰 바늘 ----------
def needle():
    W, H = 900, 180; p = Pic(W, H); x, y = grid(W, H); cy = H / 2; x0, x1 = 250, 862; u = (x - x0) / (x1 - x0); f = fbm(W, H, 90, 5, 4, ay=0.16)
    e = np.clip(1.15 - np.abs(y - cy) / (12 + 44 * np.clip((x - 20) / 440, 0, 1)) - (1 - f) * 0.7 + np.clip((x - 200) / 420, 0, 0.35), 0, 1) * ss(20, 330, x) * ss(700, 430, x); p.over(ramp(e, [(0, "#d8501f"), (0.4, "#ff9a3a"), (0.75, "#ffe49a"), (1, "#ffffff")]), e * 0.9)
    hw = np.where(u < 0.30, 27 * np.sqrt(np.clip(1 - ((u - 0.15) / 0.17) ** 2 * 0.55, 0, 1)), 22 * np.clip((1 - u) / 0.34, 0, 1) ** 0.72); hw = np.where(u < 0, 0, hw); v = (y - cy) / np.maximum(hw, 0.6); b = ss(1.02, 0.9, np.abs(v)) * (u > 0.0) * (u < 1); p.over(ramp(np.clip(v * 0.5 + 0.5, 0, 1), [(0, "#6a7ab0"), (0.16, "#dfe8ff"), (0.32, "#ffffff"), (0.5, "#a8b6dc"), (0.74, "#4a5688"), (0.92, "#8a9ad0"), (1, "#2a3060")]), b)
    hole = ss(1.05, 0.9, np.hypot((u - 0.13) / 0.085, (y - cy) / 10)); p.over(hx("#1a1238"), hole); p.over(hx("#ffffff"), np.exp(-(((u - 0.62) / 0.05) ** 2 + (v / 0.8) ** 2)) * b); p.ink(6); r = np.hypot((x - 850) / 1.0, y - cy); s = np.clip(1 - ((np.abs(x - 850) / 46) ** 0.55 + (np.abs(y - cy) / 74) ** 0.55), 0, 1) * 2.4 + np.exp(-(r / 13) ** 2); p.over(hx("#ffffff"), s); p.halo("#ffb04a", 14, 0.7); p.save("k_needle", 270, crop=False)
# ---------- 미술: 물감 폭탄과 물감 웅덩이 ----------
def blobs(w, h, C, k=7.0):
    x, y = grid(w, h); s = np.zeros((h, w))
    for a, b, r in C: s += np.exp(-k * (((x - a) ** 2 + (y - b) ** 2) / (r * r) - 1) * 0.5)
    return np.clip(np.log(np.maximum(s, 1e-9)) / k * 2 + 1, -1, 1.5)
def dome(m, R):
    d = np.minimum(nd.distance_transform_edt(m), R); return nd.gaussian_filter(np.sqrt(np.clip(R * R - (R - d) ** 2, 0, None)), 5)
def splat(i, col):
    S = 420; rng = np.random.default_rng(40 + i); C = [(250, 210, 98)] + [(250 - 60 - q * 26 + rng.normal(0, 6), 210 + rng.normal(0, 34 + q * 4), 46 - q * 8) for q in range(5)] + [(250 + np.cos(a) * 88, 210 + np.sin(a) * 88, rng.uniform(22, 36)) for a in rng.uniform(-2.4, 2.4, 6)] + [(rng.uniform(20, 120), 210 + rng.normal(0, 62), rng.uniform(6, 15)) for _ in range(9)]
    f = blobs(S, S, C); H = dome(f > 0, 110); p = Pic(S, S); p.over(glossy(H, col, bump=1.0, amb=0.42), ss(0.0, 0.06, f)); p.ink(5); p.halo(col, 18, 0.7); p.save(f"k_paint{i}", 96)
    W, Hh = 720, 330; base = 268; C = [(q, base + 14, rng.uniform(26, 40)) for q in np.linspace(70, W - 70, 15)]
    for q in np.linspace(120, W - 120, 8):                              # 왕관처럼 튀는 물감
        L = rng.uniform(70, 150) * (1 - abs(q - W / 2) / W * 0.9); lean = (q - W / 2) / W * 1.0; n = 9; C += [(q + lean * L * j / n, base - L * j / n, 25 * (1 - j / n * 0.62)) for j in range(n + 1)] + [(q + lean * L * 1.0, base - L - 5, rng.uniform(13, 22)), (q + lean * L * 1.35 + rng.normal(0, 8), base - L - rng.uniform(34, 60), rng.uniform(5, 11))]
    f = blobs(W, Hh, C); f = np.where(grid(W, Hh)[1] > base + 34, -1, f); H = dome(f > 0, 46); p = Pic(W, Hh); p.over(glossy(H, col, bump=1.0, amb=0.46), ss(0.0, 0.08, f)); p.ink(5); p.halo(col, 14, 0.6); p.save(f"k_pool{i}", 190, crop=False)
# ---------- 체육: 농구공 ----------
def ball():
    S = 420; p = Pic(S, S); x, y = grid(S, S); R = 184; X, Y = (x - 210) / R, (y - 210) / R; r2 = X * X + Y * Y; Z = np.sqrt(np.clip(1 - r2, 0, 1)); a, b = 0.5, 0.42; Y2 = Y * np.cos(a) - Z * np.sin(a); Z2 = Y * np.sin(a) + Z * np.cos(a); X2 = X * np.cos(b) + Z2 * np.sin(b); Z3 = -X * np.sin(b) + Z2 * np.cos(b)
    g = np.random.default_rng(1).random((S, S)); peb = nd.gaussian_filter(g, 2.2); peb = (peb - peb.min()) / np.ptp(peb); gy, gx = np.gradient(peb * 16); l = np.clip(0.5 * Z + (-X * 0.42 - Y * 0.62) * 0.62 + 0.28 - gx * 0.22 - gy * 0.25, 0, 1); p.over(ramp(l, [(0, "#4a1206"), (0.25, "#a83c0a"), (0.55, "#f07a1a"), (0.8, "#ffb04a"), (1, "#ffe6b0")]), ss(1.0, 0.975, np.sqrt(r2)))
    seam = np.minimum.reduce([np.abs(Y2), np.abs(X2), np.abs(np.hypot(Y2, Z3 * 0.0 + (np.abs(X2) - 1.12) * 1.0) - 0.74)]); p.over(hx("#2a0c08"), ss(0.052, 0.030, seam) * p.a); p.over(hx("#ffc88a"), np.exp(-((seam - 0.066) / 0.012) ** 2) * 0.4 * p.a * ss(0.2, 0.7, l)); p.over(hx("#ffffff"), np.exp(-(((X + 0.40) / 0.24) ** 2 + ((Y + 0.5) / 0.15) ** 2)) * 0.62); p.ink(8); p.save("k_ball", 112)
# ---------- 음악: 박자 고리 ----------
def pulse(name, C, seed):
    S = 760; p = Pic(S, S); x, y = grid(S, S); dx, dy = x - S / 2, y - S / 2; r = np.hypot(dx, dy) / (S / 2); th = np.arctan2(dy, dx); n = fbm(1440, 240, 150, seed, 5, True, 0.35); q = lambda k, s=0: samp(n, ((th / 6.2832 + 0.5) * 1440 + r * k + s) % 1440, np.clip(r, 0, 1) * 238); f = q(260)
    e = np.clip(np.exp(-((r - 0.90) / 0.028) ** 2) * 1.2 + np.clip((r - 0.50) / 0.42, 0, 1) ** 2.2 * (r < 0.92) * (0.3 + 1.5 * ss(0.40, 0.66, f)), 0, 1); e *= ss(0.985, 0.94, r)
    for i in range(5): R = 0.80 - i * 0.062 + 0.012 * np.sin(th * 6 + i * 0.5); e = np.maximum(e, np.exp(-((r - R) / 0.0062) ** 2) * (0.92 - i * 0.13))
    p.over(ramp(e, C), ss(0.02, 0.62, e)); rng = np.random.default_rng(seed); drops(p, [(S / 2 + np.cos(a) * R * S / 2, S / 2 + np.sin(a) * R * S / 2, z, w, a + 1.57) for a, R, z, w in zip(rng.uniform(0, 6.283, 46), rng.uniform(0.66, 0.97, 46), rng.uniform(1.6, 5, 46), rng.uniform(1, 3, 46))], lambda a, b: hx("#ffffff")); p.save(name, 300, crop=False)
# ---------- 사회 섬 바다 ----------
def sea():
    W, H = 1024, 300; x, y = grid(W, H); t = y / H; u = x / W * 2 * np.pi
    def caus(s, seed):                                                  # 물속에 어른거리는 빛 그물
        a = fbm(W, H, s, seed, 2, True, 0.55); b = fbm(W, H, s, seed + 50, 2, True, 0.55); return np.clip(1 - np.minimum(np.abs(a - 0.5), np.abs(b - 0.5)) * 13, 0, 1)
    p = Pic(W, H); f = fbm(W, H, 190, 2, 4, True, 0.3); v = np.clip(t * 1.05 + (f - 0.5) * 0.34, 0, 1); p.over(ramp(np.round(v * 14) / 14 * 0.5 + v * 0.5, [(0, "#4fe0e4"), (0.12, "#22b4d8"), (0.34, "#1478c0"), (0.66, "#123f8e"), (1, "#0a1c54")]), np.ones((H, W)))
    c1, c2 = caus(120, 61), caus(64, 71); p.add(hx("#8ff6ff"), (c1 ** 1.7 * 0.55 + c2 ** 2 * 0.30) * np.clip(1.15 - t * 1.35, 0, 1)); ray = noise(W, H, 60, H * 3, 91, True); sk = samp(ray, (x + y * 0.55) % W, y); p.add(hx("#bff8ff"), ss(0.6, 0.95, sk) * 0.30 * np.clip(1 - t * 1.1, 0, 1)); st = fbm(W, H, 120, 33, 3, True, 0.07); p.add(hx("#ffffff"), ss(0.60, 0.72, st) * 0.42 * np.exp(-t * 7)); p.save("q_sea", 512, crop=False, q=82)
    H = 110; x, y = grid(W, H); p = Pic(W, H); n = fbm(W, H, 74, 13, 4, True, 0.8); cr = noise(W, 4, 46, 9, 23, True)[1]; dep = 14 + 60 * np.broadcast_to(cr, (H, W)) ** 1.5; d = (y - 24) / dep; lace = np.abs(fbm(W, H, 50, 83, 3, True, 0.7) - 0.5) * 2; m = ss(-0.30, 0.02, d) * ss(1.05, 0.55, d + (n - 0.5) * 1.0) * (1 - ss(0.25, 0.8, d) * ss(0.13, 0.26, lace) * 0.92); gy, gx = np.gradient(nd.gaussian_filter(n, 1.5) * 34); l = np.clip(0.80 - gy * 0.5 - gx * 0.3 - d * 0.18, 0, 1); p.over(ramp(l, [(0, "#3aa8d0"), (0.4, "#a4ecf6"), (0.7, "#f2ffff"), (1, "#ffffff")]), m)
    rng = np.random.default_rng(3); drops(p, [(rng.uniform(8, W - 8), rng.uniform(4, 22), rng.uniform(1.4, 4.4), 1, 0) for _ in range(70)], lambda a, b: hx("#f4ffff")); p.save("q_foam", 512, crop=False)
    W, H = 420, 460; p = Pic(W, H); rng = np.random.default_rng(14); C = []      # 바위와 벽에 부딪혀 튀는 물
    for a in np.linspace(-1.05, 1.05, 11): L = rng.uniform(170, 350) * (1 - abs(a) * 0.35); C += [(W / 2 + np.sin(a) * L * j / 12 + np.sin(a) * 30, H - 40 - np.cos(a) * L * (j / 12) + (j / 12) ** 2 * abs(a) * 90, 30 * (1 - j / 12 * 0.72)) for j in range(13)]
    C += [(W / 2 + rng.normal(0, 84), H - rng.uniform(120, 420), rng.uniform(4, 13)) for _ in range(34)]; f = blobs(W, H, C); n = fbm(W, H, 40, 5, 4, ay=2.0); q = np.clip(np.sqrt(np.clip(f, 0, 1.2)) * 0.8 + (n - 0.5) * 0.9 + (H - grid(W, H)[1]) / H * 0.25, 0, 1); p.over(ramp(q, [(0, "#1c84c8"), (0.3, "#5fd4ee"), (0.6, "#d8fbff"), (1, "#ffffff")]), ss(0, 0.12, f + (n - 0.5) * 0.2) * 0.96); p.save("k_splash", 130, crop=False)
ALL = dict(ink=ink, echo=echo, cube=cube, peak=lambda: (peak("k_peak0", 4), peak("k_peak1", 11), peak("k_peakh", 20, True)), steam=steam, mirror=mirror, glint=glint, needle=needle, paint=lambda: [splat(i, c) for i, c in enumerate(["#ff4a80", "#ffa826", "#36b8ff", "#5fd03a", "#9a5cff"])], ball=ball,
           pulse=lambda: (pulse("k_pulse", [(0, "#1430a0"), (0.35, "#2f8aff"), (0.7, "#8fe8ff"), (1, "#ffffff")], 7), pulse("k_pulseg", [(0, "#a0360a"), (0.35, "#ff9a1f"), (0.7, "#ffe27a"), (1, "#ffffff")], 19)), sea=sea)
for k in sys.argv[1:] or ALL: ALL[k]()
