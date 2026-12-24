"""먹물 용, 화난 지우개, 매달린 붓: 높이 지도를 빚어 빛을 비춘 뒤 도트 단계로 칠해요.
python3 tools/art_beasts.py [dragon eraser brush]   한 칸은 4화소"""
import sys, pathlib, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
A = pathlib.Path(__file__).parent.parent / "art"; only = sys.argv[1:]; Q = 4; INK = (14, 9, 28)
hexs = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)
INKB = hexs("080818 10122e 181e48 222e66 324488 4c64b0 7c98de d2e0ff"); CREAM = hexs("3c2430 6c4640 a07652 cfa674 ecd29c fff2cc fffdf0"); RED = hexs("2c0616 5e0e22 9c1c2a d4342e f4643c ffa066 ffdca8")
GOLD = hexs("3a1c10 70401a a86c24 d89c34 f6cc58 fff0a0 fffbe0"); BONE = hexs("5a4a58 9a8c90 d0c6bc f2ecdc ffffff"); MOUTH = hexs("1c0412 48081e 7c1428 a8283a"); TONG = hexs("6c1430 a82848 e04a68 ff8c98")
RUB = hexs("5c5478 857ca4 aea6c8 cfcae0 e8e5f2 f8f6fc ffffff"); SLV = hexs("0e1238 1a2460 28409a 3c66cc 5c94ee 9cccff"); WOOD = hexs("2a120e 50241a 7e3e24 ac6234 d48e4e f4c080 ffe6b8"); HAIR = hexs("2a2030 5c4c50 947e70 c8b498 ecdcbc fffaec"); TIP = hexs("06060f 0e1026 1a2044 2e3a70 5468ac 9cb4ee")
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def spline(P, closed=False, n=12):
    P = np.array(P, float); out = []; N = len(P)
    for i in range(N if closed else N - 1):
        a, b, c, d = (P[(i + k) % N] for k in (-1, 0, 1, 2)) if closed else (P[max(0, i - 1)], P[i], P[i + 1], P[min(N - 1, i + 2)])
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)
class Sc:
    def __init__(s, w, h): s.w, s.h = w, h; s.a = np.zeros((h * Q, w * Q, 4)); s.X, s.Y = np.meshgrid((np.arange(w * Q) + .5) / Q, (np.arange(h * Q) + .5) / Q)
    def shape(s, P, curve=True, bump=4, k=1):
        im = Image.new("L", (s.w * Q, s.h * Q)); ImageDraw.Draw(im).polygon([(x * Q, y * Q) for x, y in (spline(P, True) if curve else P)], fill=255); m = np.array(im) > 127
        d = np.minimum(nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1] / Q / bump, 1); return m, k * bump * np.sqrt(np.maximum(0, 1 - (1 - d) ** 2)) * m
    def oval(s, x, y, rx, ry, k=1): d = ((s.X - x) / rx) ** 2 + ((s.Y - y) / ry) ** 2; return d < 1, k * min(rx, ry) * np.sqrt(np.maximum(0, 1 - d))
    def lock(s, P, r0, r1, k=1, mid=None):
        L = spline(P, n=10); n = len(L); best = np.zeros_like(s.X)
        for i, (x, y) in enumerate(L):
            t = i / (n - 1); r = r0 + (r1 - r0) * t if mid is None else (r0 + (mid - r0) * t * 2 if t < .5 else mid + (r1 - mid) * (t * 2 - 1)); best = np.maximum(best, r * r - (s.X - x) ** 2 - (s.Y - y) ** 2)
        return best > 0, k * np.sqrt(best)
    def put(s, mh, pal, det=0, line=.55, amb=.4, gain=.52, clip=None, dith=.5, op=1):
        m, h = mh; m = m if clip is None else m & clip; h = nd.gaussian_filter(h, .8); gy, gx = np.gradient(h * Q); z = 1 / np.sqrt(gx * gx + gy * gy + 1); lum = (gx * .5 + gy * .72 + .62) * z
        t = np.clip(amb + gain * (lum - .35) + det, 0, .999); n = len(pal); b = np.tile(BAY, (s.h * Q // 8 + 1, s.w * Q // 8 + 1)).repeat(2, 0).repeat(2, 1)[:s.h * Q, :s.w * Q]; i = np.clip(t * n + b * dith, 0, n - 1).astype(int)
        if line:
            r = int(round(line * Q)); o = nd.distance_transform_edt(~m) <= r; o &= ~m
            if clip is not None: o &= clip
            s.a[o, :3] = INK; s.a[o, 3] = 255
        s.a[m, :3] = s.a[m, :3] * (1 - op) + pal[i][m] * op; s.a[m, 3] = 255; return m
    def rim(s, c=(214, 226, 255), w=.45):
        m = s.a[..., 3] > 127; o = (nd.distance_transform_edt(~m) <= w * Q) & ~m; s.a[o] = (*c, 255)
    def img(s):
        a = s.a.clip(0, 255).astype("uint8"); return Image.fromarray(a, "RGBA")
def scales(X, Y, a=4, b=2.6, bend=0):
    """겹친 비늘: 위 비늘이 아래 비늘을 덮어요"""
    d0 = np.zeros_like(X); r = np.floor(Y / b)
    for k in (2, 1, 0):
        row = r - k; off = (row % 2) * a / 2; cx = np.floor((X + off) / a) * a + a / 2 - off; d = ((X - cx) / (a * .56)) ** 2 + ((Y - row * b) / (b * 1.5)) ** 2; i = d < 1; d0 = np.where(i, np.where(d > .74, -.26, .17 * (1 - d) + np.where((d < .5) & (d > .3) & (X < cx), .12, 0)), d0)
    return d0
def noise(sh, s, seed): g = nd.gaussian_filter(np.random.default_rng(seed).random(sh), s, mode="wrap"); return (g - g.min()) / (g.max() - g.min())
def save(o, n, q=88): im = o if isinstance(o, Image.Image) else o.img(); im.save(A / f"{n}.webp", quality=q, method=6, alpha_quality=100); print(n, im.size, (A / f"{n}.webp").stat().st_size)

def dragon():
    # 머리 (오른쪽을 봐요). 목은 (20, 40) 언저리에 이어져요
    s = Sc(84, 68); X, Y = s.X, s.Y; sc = scales(X, Y, 3.4, 2.2)
    for P, r in (([(30, 40), (18, 46), (8, 45), (1, 50)], 3.6), ([(30, 32), (15, 30), (6, 33), (0, 29)], 3.8), ([(32, 27), (18, 21), (9, 23), (3, 17)], 3.8), ([(30, 44), (20, 53), (12, 54), (6, 60)], 3.4)): s.put(s.lock(P, r * .7, .3, mid=r), RED, det=.07 * np.sin((Y - .3 * X) * 3.2))
    for P in ([(44, 21), (37, 13), (27, 8), (16, 8)],): s.put(s.lock(P, 2.2, .5), GOLD, det=-.16 * (np.sin(X * 2.6) > .72), amb=.28)  # 먼 쪽 뿔
    for P, r in (([(27, 36), (13, 38), (5, 40), (1, 38)], 3.6), ([(34, 25), (22, 16), (13, 16), (7, 9)], 3.6), ([(29, 46), (24, 55), (17, 60), (15, 66)], 3.2)): s.put(s.lock(P, r * .7, .3, mid=r), RED, det=.07 * np.sin((Y - .3 * X) * 3.2) + .06)
    ring0 = -.18 * (np.sin((X * .6 - Y) * 2.4) > .7)
    # 아래턱, 입속, 혀
    s.put(s.shape([(33, 43), (44, 47), (58, 50), (69, 49), (73, 51), (70, 56), (57, 58), (43, 57), (33, 52)], bump=5), INKB, det=sc * .5, amb=.3)
    s.put(s.shape([(38, 48), (50, 53), (64, 54), (70, 53), (66, 57.4), (54, 58.4), (42, 56.4), (35, 51)], bump=3), CREAM, det=-.2 * (np.abs(((X - Y * .3) % 4.6) - 2.3) > 1.9), line=0, amb=.36)
    s.put(s.shape([(38, 38), (54, 41), (72, 40), (74, 44), (68, 49.4), (56, 50), (44, 47), (37, 43)], bump=6), MOUTH, amb=.35, line=.3)
    s.put(s.lock([(44, 46), (54, 47.6), (63, 46.6), (70, 48)], 1.8, .7, mid=2.1), TONG, line=.35)
    for x, y, h in ((47, 49.5, 3), (52, 50.9, 3.2), (57, 51.4, 3.2), (62, 51.4, 3.4), (67, 50.8, 5)): s.put(s.shape([(x - 1.5, y), (x + .2, y - h), (x + 1.6, y)], False, bump=1.4), BONE, line=.35, amb=.55)
    for x, y, h in ((45, 41.6, 3), (49.5, 42.4, 3.4), (54, 42.6, 3.2), (58.5, 42.4, 3.2), (63, 42, 3.2), (68.5, 41.4, 6.6)): s.put(s.shape([(x - 1.7, y - .6), (x + .3, y + h), (x + 1.8, y - .6)], False, bump=1.4), BONE, line=.35, amb=.6)
    # 머리통과 주둥이
    s.put(s.shape([(26, 38), (26, 29), (32, 22), (41, 19.6), (48, 22), (53, 27), (61, 28.2), (68, 25), (75.4, 25.4), (79.6, 31), (77.6, 38.6), (68, 42.6), (58, 43), (48, 42.4), (41, 42), (37, 46), (30, 45)], bump=9), INKB, det=sc * np.clip((60 - X) / 14, .25, 1), amb=.36, gain=.58)
    s.put(s.lock([(41, 41.6), (50, 41.2), (60, 41.6), (70, 41), (76.6, 38.6)], 1, .8, mid=1.3), CREAM, line=.3, amb=.5)  # 입술
    s.put(s.lock([(50, 25.4), (57, 28.6), (65, 27.8), (71, 25.6)], 1.7, 1.6, mid=1.9), INKB, det=.12 - .2 * (np.sin(X * 2.2) > .8), line=.3, amb=.5)  # 콧등 마디
    s.put(s.lock([(68, 27.4), (72, 22.6), (70.4, 16.6)], 2.4, .3, mid=2), GOLD, det=ring0, amb=.46, line=.45); s.put(s.lock([(66.6, 33), (71, 28.6), (77, 30.2), (78, 34)], 1.4, 1, mid=2.4), INKB, amb=.5, line=.35); s.put(s.shape([(70.6, 34), (73, 31.4), (76.6, 32.6), (74, 35)], bump=1), MOUTH, amb=.05, line=.3)
    # 볼 갈기판
    for P, r in (([(39, 38), (33, 42), (27, 50)], 2.6), ([(37, 34), (30, 37), (22, 43)], 2.7), ([(38, 30), (30, 31), (21, 34)], 2.5)): s.put(s.lock(P, r, .35), INKB, det=.1 + .1 * np.sin((X + Y) * 2.4), amb=.42, line=.45)
    # 귀, 눈썹, 눈
    s.put(s.shape([(37, 27), (30, 22), (22, 22), (27, 28), (35, 31)], bump=2.4), INKB, amb=.44); s.put(s.shape([(34, 27.4), (29, 24.4), (25.4, 23.8), (28.8, 27.4)], bump=1.6), RED, line=0, amb=.4)
    s.put(s.shape([(42.6, 33), (46, 28.8), (52, 28.6), (56.4, 32.4), (51.4, 35.4), (45.4, 35.4)], bump=2), MOUTH, amb=.02, line=.4)
    s.put(s.shape([(44, 32.8), (47, 29.8), (51.4, 29.6), (55, 32.4), (51, 34.4), (46.4, 34.4)], bump=3), GOLD, amb=.62, line=0); s.put(s.oval(50.6, 32, 2, 2.4), RED, line=0, amb=.42); s.put(s.oval(50.9, 32, .8, 2.2), MOUTH, amb=0, line=0, gain=0); s.put(s.oval(49.6, 30.9, .75, .75), BONE, amb=1, line=0, gain=0)
    for P, r in (([(56.4, 30.4), (50, 26.4), (42, 26.6), (34, 21)], 2.1), ([(46, 26.6), (40, 24), (35, 17)], 1.5)): s.put(s.lock(P, r * .6, .3, mid=r), RED, amb=.5, line=.4)
    # 앞쪽 뿔: 사슴뿔처럼 갈라져요
    ring = -.18 * (np.sin((X * .6 - Y) * 2.4) > .7)
    s.put(s.lock([(33, 14), (31, 8), (34, 2)], 1.5, .4), GOLD, det=ring); s.put(s.lock([(25, 10.6), (19, 6), (17, 1)], 1.4, .4), GOLD, det=ring); s.put(s.lock([(41, 21.5), (35, 15.4), (26, 11), (14, 12.4), (7, 9)], 2.7, .5), GOLD, det=ring, amb=.42)
    # 턱수염
    for P in ([(52, 57), (49, 62), (43, 64)], [(58, 57.6), (57, 63), (52, 67)], [(63, 57), (64, 62), (61, 66.6)]): s.put(s.lock(P, 1.9, .3), RED, amb=.42, line=.45)
    s.rim(); save(s, "dr_head")
    # 몸통 (48칸마다 되풀이): 위 7칸은 등갈기
    W = 48; s = Sc(W * 3, 34); X, Y = s.X, s.Y; yy = (Y - 19) / 12; m = np.abs(yy) < 1
    for i in range(-1, 25): x = i * 6; s.put(s.lock([(x + 6, 9), (x + 1.6, 5.4), (x - 3.4, 2 + (i % 2) * 1.4)], 3, .3, mid=2.3), RED, amb=.44, det=.08 * np.sin((X + 2 * Y) * 2.4), line=.5)
    h = 12 * np.sqrt(np.maximum(0, 1 - yy ** 2)); belly = yy > .34 + .05 * np.sin(X * 2 * np.pi / 8)
    s.put((m, h), INKB, det=scales(X, Y, 4, 2.6) - .1 * (yy > .1), amb=.38, gain=.6)
    s.put((m & belly, h * .9), CREAM, det=-.3 * (np.abs(((X - yy * yy * 5) % 4) - 2) > 1.55) + .12, line=.3, amb=.62); s.put((m & (np.abs(yy + .46) < .055), h * 0), INKB, amb=.9, line=0, gain=0, op=.55)
    s.rim(); save(s.img().crop((W * Q, 0, W * 2 * Q, 34 * Q)), "dr_body")
    # 꼬리: 오른쪽 끝이 몸통과 이어져요
    s = Sc(64, 44); X, Y = s.X, s.Y
    for P, r in (([(20, 17), (12, 24), (6, 32), (8, 41)], 3.6), ([(19, 15), (9, 18), (3, 24), (1, 33)], 3.6), ([(19, 13), (10, 11), (4, 14), (1, 20)], 3.6), ([(20, 11), (13, 5), (6, 4), (1, 7)], 3.2), ([(21, 10), (18, 4), (12, 1), (7, 1)], 2.8)): s.put(s.lock(P, r * .5, .3, mid=r), RED, amb=.44, det=.07 * np.sin((X + Y) * 2.6))
    cy = nd.gaussian_filter1d(np.interp(X[0], [15, 26, 38, 50, 58], [11.4, 16, 19.6, 19.6, 19]), 14); hw = nd.gaussian_filter1d(np.interp(X[0], [15, 26, 38, 50, 58], [1, 4.4, 8, 11, 12]), 10); yy = (Y - cy) / hw; M = (np.abs(yy) < 1) & (X > 15.5); h = hw * np.sqrt(np.maximum(0, 1 - yy ** 2)) * M
    for i in range(6): x = 63 - i * 6; y = np.interp(x - 3, X[0], cy - hw) + 1.2; r = 2.9 - i * .2; s.put(s.lock([(x, y + 1), (x - 4.4, y - 2.4), (x - 9.4, y - 5.4 + i % 2)], r, .3, mid=r * .8), RED, amb=.44, line=.5)
    s.put((M, h), INKB, det=scales(X, Y, 4, 2.6) - .1 * (yy > .1), amb=.38, gain=.6); s.put((M & (yy > .36), h * .9), CREAM, det=-.3 * (np.abs((X % 4) - 2) > 1.55) + .12, line=.3, amb=.62); s.rim(); s.a = s.a[:, :60 * Q]; save(s, "dr_tail")
    # 다리와 발톱
    s = Sc(34, 34); X, Y = s.X, s.Y
    for P in ([(13, 7), (7, 9), (2, 7)], [(14, 11), (8, 14), (3, 14)]): s.put(s.lock(P, 2.2, .3), RED, amb=.42)
    s.put(s.lock([(17, 7), (13, 14), (15, 20)], 6.4, 3.4), INKB, det=scales(X, Y, 3.4, 2.2) * .9, amb=.4); s.put(s.lock([(15, 19), (19, 23), (22, 25)], 3.4, 3), INKB, det=scales(X, Y, 3, 2) * .8, amb=.4)
    for x, y, a, b in ((20, 25, 15, 30), (22, 26, 21, 32), (24, 26, 27, 32), (25, 24, 32, 28)): s.put(s.lock([(x, y), ((x + a) / 2 + .6, (y + b) / 2 - 1), (a, b)], 2, 1.3), INKB, amb=.46, line=.4); s.put(s.lock([(a, b - .3), (a + (a - x) * .18 + .3, b + 1.4)], 1.35, .3), GOLD, amb=.6, line=.4)
    s.rim(); save(s, "dr_leg")

def brush():
    s = Sc(30, 122); X, Y = s.X, s.Y; n = noise(X.shape, (18, 1.2), 3) - .5; c = 15
    s.put(s.oval(c, 5, 3.4, 4), RED); s.put(s.oval(c, 5, 1.3, 1.6), MOUTH, amb=0, line=.2)
    cyl = lambda y0, y1, r: ((np.abs(X - c) < r) & (Y > y0) & (Y < y1), np.sqrt(np.maximum(0, r * r - (X - c) ** 2)))
    s.put(cyl(9, 70, 6), WOOD, det=n * .5 - .22 * (np.abs(((Y + 3) % 20) - 10) > 9.3), amb=.36, gain=.75)
    for y in (17, 37, 57): s.put(cyl(y - 1.3, y + 1.3, 6.7), WOOD, amb=.5, gain=.7, line=.3)
    s.put(cyl(9, 13, 6.8), GOLD, amb=.4, gain=.8)
    for i, y in enumerate((23, 26.6, 30.2)): s.put(s.shape([(c - 2, y), (c, y - 1.4), (c + 2, y), (c, y + 1.4)], False, bump=1), GOLD, amb=.6, line=.25)
    s.put(cyl(66, 80, 7.6), GOLD, det=-.24 * (np.abs(((X + Y * .5) % 3.4) - 1.7) > 1.3) * (np.abs(Y - 73) < 4), amb=.36, gain=.8); s.put(cyl(66, 68.6, 8.3), GOLD, amb=.5, gain=.8, line=.3); s.put(cyl(77.6, 80.4, 8.3), GOLD, amb=.5, gain=.8, line=.3)
    B = [(c - 6.6, 80), (c + 6.6, 80), (c + 10.4, 90), (c + 9.4, 101), (c + 4, 111), (c + .6, 120), (c - .4, 120), (c - 4, 111), (c - 9.4, 101), (c - 10.4, 90)]; m, h = s.shape(B, bump=10); st = nd.gaussian_filter(np.random.default_rng(5).random(X.shape), (0, .9)); u = (X - c) / (1.05 - .8 * np.clip((Y - 98) / 24, 0, 1)); st = np.interp(u.ravel(), X[0] - c, (st[0] - st[0].mean()) / st[0].std()).reshape(X.shape) * .085
    s.put((m, h), HAIR, det=st, amb=.36, gain=.6); edge = 93 + 3.4 * np.sin(X * 1.9) + 2 * np.sin(X * 4.3 + 1); s.put((m & (Y > edge), h), TIP, det=st * 1.1, amb=.34, gain=.62, line=0); s.put((m & (np.abs(Y - edge + 1.2) < 1.4), h), HAIR, det=st - .25, amb=.3, line=0, op=.6)
    s.put(s.lock([(c - 5, 94), (c - 5.6, 100), (c - 2.6, 108)], .5, .2, mid=.9), TIP, amb=.95, line=0, gain=0)
    s.rim(w=.35); save(s, "br_big")

def eraser():
    s = Sc(92, 118); X, Y = s.X, s.Y; n = noise(X.shape, 5, 2) - .5; f = noise(X.shape, .8, 4) - .5
    front = [(10, 20), (15, 9), (30, 5), (52, 6), (65, 6), (72, 13), (74, 40), (74, 80), (73, 106), (66, 109), (16, 109), (10, 104), (9, 60)]
    s.put(s.shape([(58, 9), (72, 6), (81, 10), (85, 20), (86, 50), (86, 80), (85, 104), (78, 107), (62, 106)], bump=6), RUB, amb=.16, det=n * .2 + f * .12)  # 옆면
    s.put(s.shape(front, bump=7), RUB, amb=.6, gain=.5, det=n * .22 + f * .14)
    m0, h0 = s.shape(front, bump=7); top = Y < 13 + 4 * np.sin(X * .32) + 2 * np.sin(X * .9)
    s.put((m0 & top, h0), hexs("2c2a40 4a4862 6e6c88 9a98b4 c4c2d8"), amb=.5, det=n * .5 + f * .5, line=0, op=.75)  # 닳은 자리의 연필 가루
    for i, (x, y, P) in enumerate(((24, 16, "ff5a8a"), (40, 12, "ffb52e"), (56, 15, "4fc8ff"), (66, 20, "6fd84a"), (18, 27, "a86aff"))):  # 지우다 묻은 물감
        c = hexs(P)[0]; pal = np.array([c * .5, c * .75, c, c * .6 + 100]).clip(0, 255); s.put(s.shape([(x - 7, y - 3), (x + 2, y - 5), (x + 8, y - 2), (x + 5, y + 2), (x - 5, y + 3)], bump=2), pal, det=f * 1.4 + n * .5, line=0, amb=.5, op=.62)
    for P in ([(13, 40), (19, 43), (18, 49), (24, 53)], [(70, 27), (64, 30), (66, 36)], [(30, 6), (33, 12), (30, 15)]): s.put(s.lock(P, .35, .2, mid=.8), RUB, amb=.02, line=0, gain=0); s.put(s.lock([(x + .9, y + .7) for x, y in P], .2, .2, mid=.4), RUB, amb=.99, line=0, gain=0)
    # 눈두덩, 눈, 눈썹
    for x, d in ((29, 1), (57, -1)):
        s.put(s.oval(x, 33, 11.4, 9.4), RUB, amb=.4, line=0, gain=.6); s.put(s.shape([(x - 9 * d, 27.6), (x + 1 * d, 29.6), (x + 9 * d, 35), (x + 6 * d, 40), (x - 3 * d, 41), (x - 9 * d, 36)], bump=3), MOUTH, amb=.02, line=.6)
        s.put(s.shape([(x - 7.6 * d, 29.6), (x + 1 * d, 31.4), (x + 7.6 * d, 35.6), (x + 5 * d, 39), (x - 3 * d, 39.8), (x - 7.6 * d, 35.4)], bump=5), GOLD, amb=.62, line=0, gain=.4); s.put(s.oval(x + 2.4, 35.4, 3.2, 3.6), RED, amb=.42, line=.25); s.put(s.oval(x + 2.8, 35.6, 1.3, 2.4), MOUTH, amb=0, line=0, gain=0); s.put(s.oval(x + 1.2, 33.8, 1, 1), BONE, amb=1, line=0, gain=0)
        s.put(s.lock([(x - 13 * d, 21.4), (x - 2 * d, 25), (x + 10.6 * d, 33)], 2.4, 2.4, mid=4), RUB, amb=.5, gain=.62, det=n * .2); s.put(s.lock([(x - 10 * d, 43), (x, 45), (x + 8 * d, 42.4)], .3, .3, mid=.8), RUB, amb=.1, line=0, gain=0)
    s.put(s.lock([(43, 36), (41.6, 41), (45, 43.4)], .4, .4, mid=1.1), RUB, amb=.16, line=0, gain=.2)
    for y in (27, 30.4): s.put(s.lock([(40.6, y), (43, y + 1.4), (45.4, y)], .3, .3, mid=.8), RUB, amb=.08, line=0, gain=0)
    # 이를 간 입
    M = [(20, 52), (30, 48), (43, 49.6), (56, 48), (67, 51), (64, 60.6), (53, 63.4), (42, 62), (30, 63.6), (22, 60)]; mm, mh = s.shape(M, bump=4); s.put((mm, mh), MOUTH, amb=.12, line=.8)
    for i in range(7): x = 24 + i * 6.2; s.put(s.shape([(x - 2.9, 48), (x + 2.9, 48), (x + 2.2, 54 + (i % 2) * 1.3), (x - .4, 55.4 + (i % 3)), (x - 2.5, 53.6)], False, bump=1.8), BONE, amb=.6, line=.35, clip=mm)
    for i in range(7): x = 27 + i * 6; s.put(s.shape([(x - 2.8, 64), (x - 2, 58.4 + (i % 2)), (x + .6, 57 + (i % 3) * .7), (x + 2.3, 58.8), (x + 2.8, 64)], False, bump=1.8), BONE, amb=.42, line=.35, clip=mm)
    # 종이 껍데기: 찢긴 윗변, 금테, 물감 튄 자국
    z = 68 + np.interp(X, np.arange(0, 93, 3), np.random.default_rng(8).random(31) * 4 - 2); side = X > 73.4
    s.put(((X > 7.6) & (X < 76.4) & (Y > z) & (Y < 114.6), np.minimum(np.minimum(X - 7.6, 76.4 - X), 3) * .8), SLV, amb=.42, det=n * .16 + f * .1 - .1 * (Y > 107), line=.7)
    s.put(((X >= 76.4) & (X < 88.4) & (Y > z + (X - 76.4) * .1) & (Y < 114.6 - (X - 76.4) * .3), np.minimum(88.4 - X, 2.4)), SLV, amb=.12, det=n * .14, line=.7)
    body = (X > 7.6) & (X < 88.4) & (Y > z) & (Y < 114 - np.maximum(0, X - 76.4) * .3); dk = -.28 * (X > 76.4)
    s.put((body & (Y < z + 1.5), X * 0), BONE, amb=.75, line=0, gain=0, det=dk * 1.4 + f * .5)
    for y in (76, 108.6): s.put((body & (np.abs(Y - y) < 1.5), X * 0 + np.sqrt(np.maximum(0, 2.25 - (Y - y) ** 2))), GOLD, amb=.46, line=.3, det=dk + .16 * (np.sin(X * .5) > .8))
    # 껍데기 그림: 색을 빼앗긴 팔레트
    s.put(s.shape([(28, 92), (33, 83.6), (46, 81.6), (58, 86), (60, 95), (52, 97.4), (50, 103), (38, 104), (30, 100)], bump=2.6), CREAM, amb=.6, line=.6)
    for x, y, c in ((36, 90, "ff5a8a"), (43, 86.6, "ffb52e"), (51, 88.4, "4fc8ff"), (35, 97.4, "b8b4c8"), (43.4, 99.4, "8a869c")): c = hexs(c)[0]; s.put(s.oval(x, y, 2.7, 2.3), np.array([c * .55, c * .8, c, c * .5 + 127]).clip(0, 255), amb=.5, line=.3)
    s.put(s.oval(53, 94, 2, 1.7), SLV, amb=.3, line=.35); s.put(s.lock([(25, 104), (42, 93), (62, 81)], 1.6, 1.6), RED, amb=.55, line=.5)
    R = np.random.default_rng(12)
    for c in "ff5a8a ffb52e 4fc8ff 6fd84a a86aff".split() * 2:
        c = hexs(c)[0]; x, y = R.uniform(11, 74), R.uniform(80, 106); pal = np.array([c * .6, c * .85, c, c * .5 + 127]).clip(0, 255); ok = not (24 < x < 64)
        if ok: s.put(s.oval(x, y, 2.2, 1.8), pal, amb=.5, line=.25); s.put(s.lock([(x, y), (x + .2, y + R.uniform(3, 6))], .9, .6), pal, amb=.5, line=0); [s.put(s.oval(x + R.uniform(-5, 5), y + R.uniform(-4, 4), .6, .6), pal, amb=.6, line=0) for _ in range(3)]
    s.rim((255, 255, 255), .5); save(s, "er_body")
    # 주먹
    s = Sc(40, 32); s.put(s.lock([(0, 12), (9, 17), (19, 16)], 5, 5.6), RUB, amb=.4, gain=.6); s.put(s.shape([(15, 7), (25, 4), (33, 8), (35, 18), (31, 27), (20, 28), (14, 20)], bump=7), RUB, amb=.5, gain=.6)
    for y in (8.6, 14, 19.2, 24): s.put(s.lock([(26, y), (32, y - .4), (34.6, y + .6)], 2.7, 2.7), RUB, amb=.56, gain=.6, line=.45)
    s.put(s.lock([(17, 22), (24, 19.6), (29, 15)], 3, 2.5), RUB, amb=.62, gain=.6, line=.5); s.rim((255, 255, 255), .5); save(s, "er_fist")
    # 지우개 똥 물결 (세로 108칸마다 되풀이)
    H = 108; s = Sc(56, H * 3); X, Y = s.X, s.Y; R = np.random.default_rng(3); s.a[X < 34] = (240, 238, 248, 255); L = []
    for i in range(150): L.append((R.uniform(-2, 46) if i < 90 else R.uniform(26, 47), R.uniform(0, H), R.uniform(3, 6.4), R.uniform(0, 6.28), R.uniform(1.5, 2.9), R.random()))
    L.sort(key=lambda q: q[0] + 14 * q[5])
    for x, y, l, a, r, k in L:
        if x > 44: l *= .6; r *= .75
        c = None if k < .72 else hexs(R.choice(["ff9ab8", "ffd48a", "9adcff", "b0eaa0", "c8a8ff"]))[0]; pal = RUB if c is None else np.array([c * .55, c * .75, c * .92, c * .6 + 100, c * .3 + 178]).clip(0, 255); dx, dy = np.cos(a) * l, np.sin(a) * l
        for j in (-1, 0, 1, 2, 3):
            yo = y + j * H
            if -12 < yo < 3 * H + 12: s.put(s.lock([(x - dx, yo - dy), (x - dy * .5, yo + dx * .5), (x + dx, yo + dy)], r * .5, r * .4, mid=r), pal, amb=.56 - .2 * (x < 14), gain=.55, line=.3, det=.06 * np.sin((X * np.cos(a) + Y * np.sin(a)) * 3.4))
    g = np.clip((26 - X) / 22, 0, 1)[..., None]; s.a[..., :3] = s.a[..., :3] * (1 - g) + np.array([246, 244, 252]) * g; save(s.img().crop((0, H * Q, 56 * Q, 2 * H * Q)), "er_foam", 80)
for f in (dragon, brush, eraser):
    if not only or f.__name__ in only: f()
