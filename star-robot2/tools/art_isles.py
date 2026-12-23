"""orig 폴더의 섬 배경으로 bg(배경), nr(앞쪽 난간), tx(바닥 무늬)를 만들어요: python3 tools/art_isles.py [섬 이름들]"""
import sys, pathlib, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = pathlib.Path(__file__).parent.parent; A = D / "art"
lum = lambda r, g, b: 0.3 * r + 0.59 * g + 0.11 * b
# 이름: (난간 위, 꽉 찬 바닥 위, 꽉 찬 바닥 아래, 끝, 하늘인지 고르는 법)
S = {
    "sci": (594, 640, 668, 756, lambda r, g, b: (b > r + 14) & (lum(r, g, b) < 150)),
    "eng": (650, 794, 950, 950, lambda r, g, b: b > r + 6),
    "math": (806, 896, 1000, 1000, lambda r, g, b: b > r - 2),
    "soc": (882, 950, 1040, 1125, lambda r, g, b: b > r + 16),
    "moral": (636, 846, 966, 1064, lambda r, g, b: (b > r + 34) & (lum(r, g, b) < 165)),
    "kor": (866, 962, 1125, 1125, lambda r, g, b: b > r - 2),
    "prac": (480, 616, 676, 752, lambda r, g, b: b > r + 4),
    "art": (478, 612, 672, 752, lambda r, g, b: (b > g + 62) & (lum(r, g, b) < 72) & (r < 150)),
    "pe": (520, 606, 664, 752, lambda r, g, b: b > r + 22),
    "final": (502, 624, 668, 752, lambda r, g, b: ((b > g + 20) & (r > g + 16)) | (r > g + 70)),
}
# 난간 위로는 등불과 기둥만 남겨요: (난간 위, 기둥 위, 기둥 가운데들, 등불 반쪽 너비)
POST = {"prac": (566, 552, (39, 319, 536, 779, 965, 1234), 12), "art": (566, 545, (58, 320, 537, 785, 986, 1254), 10), "pe": (549, 545, (37, 282, 527, 766, 1000, 1236), 20), "final": (570, 552, (44, 320, 549, 779, 999, 1269), 15)}
for k, (y0, d0, d1, y1, sky) in S.items():
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    im = Image.open(D / "orig" / f"{k}_bg.webp").convert("RGB"); W, H = im.size; h = W // 2; top = H - h if W == 2000 else 0
    im.crop((0, top, W, top + h)).resize((960, 480), Image.LANCZOS).save(A / f"bg_{k}.webp", quality=82, method=6)
    a = np.array(im.crop((0, y0, W, y1))).astype(int); keep = ~sky(a[..., 0], a[..., 1], a[..., 2]); keep = nd.binary_opening(keep, iterations=1) | (keep & nd.binary_dilation(nd.binary_opening(keep, iterations=1), iterations=3))
    for (px0, px1, py) in {'eng': [(70, 1920, 706)], 'moral': [(445, 610, 764)]}.get(k, []): keep[:py - y0, px0:px1] = False  # 구름과 달빛은 난간이 아니에요
    if k in POST:
        rail, post, xs, hw = POST[k]; yy, xx = np.mgrid[y0:y1, 0:W]; near = lambda w: np.any([abs(xx - x) < w for x in xs], axis=0); keep &= (yy >= rail) | ((yy >= post) & near(30)) | (near(hw) & ~((k == "art") & (yy < 552) & (a[..., 1] > a[..., 0] + 24)))
    keep[d0 - y0:d1 - y0] = True; lab, n = nd.label(keep); sz = nd.sum(keep, lab, range(n + 1)); big = np.where(sz > (900 if W == 2000 else 400))[0]; keep = np.isin(lab, big) & keep; keep = nd.binary_closing(keep, iterations=1) | keep
    al = nd.gaussian_filter(keep.astype(float), 0.6) * 255; o = Image.fromarray(np.dstack([a, al]).clip(0, 255).astype("uint8"), "RGBA"); w = 1120; o.resize((w, round(o.height * w / W)), Image.LANCZOS).save(A / f"nr_{k}.webp", quality=82, method=6); print(k, w, round(o.height * w / W))
def tex(name, base, gap, accent, kind, seed):
    R = np.random.default_rng(seed); t = Image.new("RGB", (64, 64), gap); d = ImageDraw.Draw(t); q = lambda c, m: tuple(int(max(0, min(255, v * m))) for v in c); B = np.array(base)
    if kind in ("brick", "marble", "block"):
        bw, bh = {"brick": (16, 8), "marble": (32, 16), "block": (16, 16)}[kind]
        for r in range(64 // bh):
            for c in range(-1, 64 // bw + 1):
                x = c * bw + (r % 2) * bw // 2 * (kind != "block"); y = r * bh; b = B + R.uniform(-9, 9)
                d.rectangle((x, y, x + bw - 2, y + bh - 2), fill=q(b, 0.9)); d.line((x, y, x + bw - 2, y), fill=q(b, 1.25)); d.line((x, y, x, y + bh - 2), fill=q(b, 1.1)); d.line((x, y + bh - 2, x + bw - 2, y + bh - 2), fill=q(b, 0.62))
                if kind == "block": d.rectangle((x + 4, y + 4, x + bw - 6, y + bh - 6), outline=q(accent, 0.8 if (r + c) % 3 else 1.1)); d.point((x + 7, y + 7), fill=q(accent, 1.3))
                elif kind == "marble": p = [(x + 4 + i * 5, y + 4 + int(R.integers(0, 7))) for i in range(5)]; d.line(p, fill=q(b, 0.8))
                else:
                    for _ in range(3): d.point((x + int(R.integers(2, 13)), y + int(R.integers(2, 6))), fill=q(b, R.choice([0.7, 1.15])))
    elif kind == "plate":
        for r in range(2):
            for c in range(2):
                x, y = c * 32, r * 32; b = B + R.uniform(-6, 6); d.rectangle((x, y, x + 30, y + 30), fill=q(b, 0.9)); d.line((x, y, x + 30, y), fill=q(b, 1.35)); d.line((x, y, x, y + 30), fill=q(b, 1.15)); d.line((x, y + 30, x + 30, y + 30), fill=q(b, 0.55))
                for u in (3, 27):
                    for v in (3, 27): d.rectangle((x + u - 1, y + v - 1, x + u, y + v), fill=q(accent, 1.1))
                d.rectangle((x + 8, y + 13, x + 23, y + 17), fill=q(b, 0.45)); [d.line((x + 9 + i * 3, y + 14, x + 9 + i * 3, y + 16), fill="#4fe8d8") for i in range(5)]
        d.rectangle((0, 47, 63, 50), fill=q(accent, 0.7)); d.line((0, 47, 63, 47), fill=q(accent, 1.25)); [d.rectangle((x, 45, x + 3, 52), fill=q(accent, 1)) for x in (10, 42)]
    elif kind == "strata":
        y = 0
        for i, h in enumerate([7, 10, 8, 12, 9, 10, 8]):
            c = q(B, [1.1, 0.85, 1.0, 0.72, 0.95, 0.8, 1.05][i]); d.rectangle((0, y, 63, y + h - 1), fill=c); d.line((0, y, 63, y), fill=q(c, 1.22)); d.line((0, y + h - 1, 63, y + h - 1), fill=q(c, 0.7))
            for _ in range(6): x = int(R.integers(0, 60)); d.rectangle((x, y + 3, x + int(R.integers(1, 4)), y + 4), fill=q(c, R.choice([0.7, 1.3])))
            y += h
        [d.ellipse((x, y, x + 5, y + 4), fill=q(accent, 1), outline=q(accent, 0.55)) for x, y in ((9, 11), (44, 27), (22, 50))]
    elif kind == "wood":
        for r in range(4):
            y = r * 16; b = B + R.uniform(-8, 8); d.rectangle((0, y, 63, y + 14), fill=q(b, 0.92)); d.line((0, y, 63, y), fill=q(b, 1.35)); d.line((0, y + 14, 63, y + 14), fill=q(b, 0.5)); [d.line((int(R.integers(0, 40)), y + v, int(R.integers(40, 63)), y + v), fill=q(b, 0.74)) for v in (4, 7, 11)]
            x = 12 + r % 2 * 30; d.rectangle((x, y + 2, x + 9, y + 12), fill=q(accent, 0.95)); d.line((x + 2, y + 5, x + 7, y + 5), fill="#2a2030"); d.line((x + 4, y + 4, x + 3, y + 10), fill="#2a2030")
    elif kind == "quilt":
        C = [(150, 62, 56), (196, 150, 96), (74, 98, 140), (206, 186, 150), (128, 84, 52), (92, 118, 84)]
        for r in range(4):
            for c in range(4):
                x, y = c * 16, r * 16; b = np.array(C[(r * 3 + c * 2 + (r * c) % 3) % 6]) * 0.86; d.rectangle((x, y, x + 15, y + 15), fill=q(b, 0.95)); d.line((x, y, x + 15, y), fill=q(b, 1.3)); d.line((x, y + 15, x + 15, y + 15), fill=q(b, 0.55))
                [d.line((x + v, y + 2, x + v + 1, y + 2), fill=q(accent, 1)) for v in range(2, 14, 4)]; [d.line((x + 2, y + v, x + 2, y + v + 1), fill=q(accent, 1)) for v in range(4, 14, 4)]
                if (r + c) % 3 == 0: d.rectangle((x + 6, y + 6, x + 10, y + 10), fill=q(b, 1.35)); d.point([(x + 7, y + 7), (x + 9, y + 9)], fill=q(b, 0.4))
    elif kind == "paint":
        for r in range(4):
            for c in range(-1, 3):
                x = c * 32 + (r % 2) * 16; y = r * 16; b = B + R.uniform(-8, 8); d.rectangle((x, y, x + 30, y + 14), fill=q(b, 0.9)); d.line((x, y, x + 30, y), fill=q(b, 1.2)); d.line((x, y + 14, x + 30, y + 14), fill=q(b, 0.6))
        for i, c in enumerate([(226, 74, 120), (240, 176, 60), (70, 176, 224), (110, 200, 110), (150, 96, 220)]): x = 5 + i * 12; h = int(R.integers(8, 26)); y = int(R.integers(0, 34)); d.rectangle((x, y, x + 3, y + h), fill=q(c, 0.92)); d.rectangle((x - 1, y, x + 5, y + 2), fill=q(c, 1.1)); d.point((x + 1, y + h + 2), fill=q(c, 1))
    elif kind == "track":
        for r in range(4):
            y = r * 16; b = B + R.uniform(-6, 6); d.rectangle((0, y, 63, y + 15), fill=q(b, 0.92)); d.line((0, y, 63, y), fill=q(accent, 0.95)); d.line((0, y + 1, 63, y + 1), fill=q(accent, 0.6)); d.line((0, y + 15, 63, y + 15), fill=q(b, 0.6))
            for _ in range(16): d.point((int(R.integers(0, 63)), y + int(R.integers(3, 14))), fill=q(b, R.choice([0.7, 1.25])))
    elif kind == "clock":
        for r in range(2):
            for c in range(2):
                x, y = c * 32, r * 32; b = B + R.uniform(-6, 6); d.rectangle((x, y, x + 30, y + 30), fill=q(b, 0.9)); d.line((x, y, x + 30, y), fill=q(b, 1.3)); d.line((x, y + 30, x + 30, y + 30), fill=q(b, 0.5))
                if (r + c) % 2 == 0: d.ellipse((x + 6, y + 6, x + 24, y + 24), outline=q(accent, 0.9), width=2); d.line((x + 15, y + 15, x + 15, y + 9), fill=q(accent, 1.3)); d.line((x + 15, y + 15, x + 19, y + 17), fill=q(accent, 1.3)); [d.rectangle((x + 14 + int(11 * np.cos(v)), y + 14 + int(11 * np.sin(v)), x + 16 + int(11 * np.cos(v)), y + 16 + int(11 * np.sin(v))), fill=q(accent, 0.8)) for v in np.arange(0, 6.2, 0.785)]
                else: [d.line((x + 5, y + v, x + 25, y + v), fill=q(b, 0.7)) for v in (9, 15, 21)]
    t.resize((192, 192), Image.NEAREST).save(A / f"tx_{name}.webp", quality=90, method=6)
tex("sci", (92, 116, 128), "#141c26", (200, 140, 70), "plate", 1); tex("eng", (120, 138, 190), "#26305e", (240, 200, 110), "brick", 2); tex("math", (92, 80, 150), "#16102e", (220, 180, 90), "block", 3)
tex("soc", (128, 100, 72), "#2a1e1a", (170, 170, 176), "strata", 4); tex("moral", (188, 196, 222), "#4a5480", (230, 200, 120), "marble", 5); tex("kor", (118, 80, 56), "#24161a", (236, 218, 180), "wood", 6)
tex("prac", (118, 80, 50), "#2a1810", (240, 214, 160), "quilt", 7); tex("art", (196, 190, 214), "#544a78", (220, 190, 120), "paint", 8); tex("pe", (190, 92, 48), "#2a1a1a", (236, 226, 214), "track", 9); tex("final", (92, 74, 88), "#1c1220", (200, 150, 70), "clock", 10)
