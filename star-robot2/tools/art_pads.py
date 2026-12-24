"""배경 원화(orig/*_bg.webp)에서 돌, 나무, 천, 얼음을 오려 땅(gd_), 통과 발판(pl_), 섬 발판(pd_) 그림을 만들어요.
python3 tools/art_pads.py [이름...]   한 칸(게임 16칸)은 64화소예요."""
import sys, pathlib, numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops
from scipy import ndimage as nd
D = pathlib.Path(__file__).parent.parent; A = D / "art"; INK = (16, 9, 30); only = sys.argv[1:]; _c = {}
def src(n):
    if n not in _c: _c[n] = Image.open(D / (f"orig/{n}_bg.webp" if n != "music" else "art/nr_music.webp")).convert("RGB")
    return _c[n]
def cut(n, x0, y0, x1, y1, w, h, br=1.0, sat=1.0):
    im = src(n); k = 1 if n == "music" else im.width / 1344; c = im.crop([round(v * k) for v in (x0, y0, x1, y1)]).resize((w, h), Image.LANCZOS)
    return ImageEnhance.Brightness(ImageEnhance.Color(c).enhance(sat)).enhance(br)
def mir(im): o = Image.new(im.mode, (im.width * 2, im.height)); o.paste(im, (0, 0)); o.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (im.width, 0)); return o
def stack(im, W, H):
    """작은 조각을 뒤집어 가며 벽돌처럼 쌓기"""
    o = Image.new("RGB", (W, H)); r = 0
    for y in range(0, H, im.height):
        for i, x in enumerate(range(0, W, im.width)): t = im.transpose(Image.FLIP_LEFT_RIGHT) if (i + r) % 2 else im; o.paste(ImageEnhance.Brightness(t).enhance([1, .9, .96, 1.05][(i * 3 + r * 2) % 4]), (x, y))
        r += 1
    return o
def arr(im): return np.array(im.convert("RGBA")).astype(float)
def img(a): return Image.fromarray(a.clip(0, 255).astype("uint8"), "RGBA")
def shade(im, mask, rim=1.35, low=.55, out=3, light=4, deep=9):
    """모양대로 오리고: 윗테 밝게, 아랫부분 어둡게, 진한 외곽선"""
    a = arr(im); m = np.array(mask.convert("L")) > 127; P = 8; a = np.pad(a, ((P, P), (P, P), (0, 0))); m = np.pad(m, P); m0 = m.copy()
    up = m & ~nd.shift(m.astype(float), (light, 0), order=0).astype(bool); dn = m & ~nd.shift(m.astype(float), (-deep, 0), order=0).astype(bool)
    a[..., :3] = np.where(up[..., None], a[..., :3] * rim + 26, a[..., :3]); a[..., :3] = np.where(dn[..., None], a[..., :3] * low, a[..., :3])
    o = nd.binary_dilation(m, iterations=out) & ~m0; a[..., 3] = np.where(m | o, 255, 0); a[o] = (*INK, 255); return img(a[P:-P, P:-P])
def rr(w, h, r=8, top=0, box=None): m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle(box or (3, top + 3, w - 4, h - 4), r, fill=255); return m
def save(im, n, q=84): im.save(A / f"{n}.webp", quality=q, method=6); print(n, im.size, (A / f"{n}.webp").stat().st_size)
def noise(w, h, s, seed, sy=None): R = np.random.default_rng(seed); g = nd.gaussian_filter(R.random((h, w)), (sy or s, s), mode="wrap"); return (g - g.min()) / (g.max() - g.min())
def tint(im, c, k=.75): a = arr(im); l = a[..., :3].mean(2, keepdims=True) / 128; a[..., :3] = a[..., :3] * (1 - k) + np.array(c) * l * k; return img(a)
def grass(im, y, seed, pal=((38, 74, 44), (66, 116, 52), (112, 164, 62), (176, 212, 92))):
    """도트 풀: 아래로 늘어진 잎과 위로 솟은 잎"""
    R = np.random.default_rng(seed); d = ImageDraw.Draw(im); W = im.width
    for x in range(0, W, 4):
        h = int(14 + 8 * np.sin(x * 2 * np.pi / W * 3) + R.integers(0, 14)); t = int(R.integers(0, 10)) if R.random() < .5 else 0
        d.rectangle((x, y - t, x + 3, y + h), fill=pal[1]); d.rectangle((x, y + h - 5, x + 3, y + h), fill=pal[0]); d.rectangle((x, y - t, x + 3, y + 5), fill=pal[2]); d.rectangle((x, y + h + 1, x + 3, y + h + 4), fill=INK)
        if R.random() < .55: d.rectangle((x, y - t, x + 3, y - t + 3), fill=pal[3])
        if R.random() < .3: d.rectangle((x, y + 8, x + 3, y + 11), fill=pal[2])
    return im

# ---------- 땅: 첫 줄은 윗면(위로 3칸 솟음), 다음 세 줄은 속 ----------
def cliff(w, h, x0=548, x1=692):
    """사회 섬 절벽: 밝기만 가져와 바위 도막 네 단계로 다시 칠해요"""
    l = arr(cut("soc", x0, 516, x1, 516 + (x1 - x0) * h / w, w, h))[..., :3].mean(2); l = nd.gaussian_filter(l, .6); base = nd.gaussian_filter(l, 40); q = np.clip(.42 + (l - base) / (l.std() * 3.6), 0, 1) * 5; k = q.astype(int).clip(0, 5)
    P = np.array([(38, 26, 38), (70, 48, 50), (104, 74, 62), (140, 104, 78), (180, 142, 102), (214, 182, 136)]); return img(np.dstack([P[k], np.full((h, w), 255)])).convert("RGB")
def ground(n, top, body, br=1.12, lip=None):
    W = 256; o = Image.new("RGBA", (W, 76 + 192), (0, 0, 0, 0)); o.paste(ImageEnhance.Brightness(body).enhance(.86), (0, 76)); o.paste(ImageEnhance.Brightness(body).enhance(.9).crop((0, 128, W, 192)), (0, 12)); o.paste(top, (0, 12)); a = arr(o)
    g = np.zeros(76); g[9:12] = -1; a[9:12, :, :3] = INK; a[9:12, :, 3] = 255; a[12:16, :, :3] = a[12:16, :, :3] * 1.25 + 34
    for i in range(10): a[62 + i, :, :3] *= 1 - .05 * i if i < 6 else .7 + .05 * (i - 5)
    o = img(a); save(lip(o) if lip else o, "gd_" + n, 82)
def grounds(n):
    if n == "kor": ground(n, cut(n, 200, 696, 410, 745, 256, 60, 1.16), stack(cut(n, 45, 719, 170, 741, 256, 40, 1.7), 256, 192))
    if n == "eng":
        def puff(o):
            R = np.random.default_rng(3); d = ImageDraw.Draw(o)
            for x in range(-8, 264, 22): r = int(R.integers(8, 13)); [d.ellipse((X - r - 3, 14 - r, X + r + 3, 14 + r), fill=c) for X, c in ((x, (150, 164, 220)),)]
            for x in range(-8, 264, 22): r = int(R.integers(7, 11)); d.ellipse((x - r - 2, 14 - r, x + r + 2, 14 + r - 2), fill=(236, 240, 255))
            return o
        ground(n, cut(n, 210, 562, 410, 612, 256, 64, 1.1), cut(n, 262, 574, 402, 640, 256, 192, .95), lip=puff)
    if n == "math": ground(n, cut(n, 263, 603, 503, 641, 256, 48, 1.25), stack(cut(n, 485, 653, 525, 682, 64, 48, 1.35), 256, 192))
    if n == "sci": ground(n, cut(n, 660, 648, 857, 690, 256, 54, 1.15), stack(cut(n, 71, 703, 101, 748, 64, 96, 1.25), 256, 192))
    if n == "moral": ground(n, cut(n, 85, 590, 345, 650, 256, 60, 1.0), stack(cut(n, 268, 601, 332, 634, 128, 64, .92), 256, 192))
    if n == "prac": ground(n, cut(n, 75, 627, 312, 684, 256, 62, 1.2), stack(cut(n, 352, 640, 510, 672, 256, 64, 1.15), 256, 192))
    if n == "art": ground(n, cut(n, 70, 628, 317, 686, 256, 62, 1.02), stack(cut(n, 20, 621, 230, 634, 256, 32, .74, .8), 256, 192))
    if n == "pe":
        t = cut(n, 75, 616, 305, 666, 256, 60, 1.2); k = cut(n, 700, 354, 880, 369, 256, 22, 1.15); t.paste(k, (0, 0)); ImageDraw.Draw(t).rectangle((0, 22, 255, 25), fill=(60, 28, 24)); ground(n, t, stack(cut(n, 320, 600, 500, 622, 256, 48, 1.1), 256, 192))
    if n == "final": ground(n, cut(n, 80, 632, 315, 684, 256, 60, 1.35), stack(cut(n, 320, 611, 515, 637, 256, 48, 1.2), 256, 192))
    if n == "music": ground(n, cut(n, 130, 195, 290, 232, 256, 62, 1.0), stack(cut(n, 140, 229, 165, 247, 64, 48, 1.6), 256, 192))
    if n == "soc":
        b = Image.new("RGB", (256, 192)); c = cliff(256, 96); b.paste(c, (0, 0)); b.paste(ImageEnhance.Brightness(cliff(256, 96, 602, 692)).enhance(.92), (0, 96)); ground(n, cliff(256, 64, 602, 692), b, lip=lambda o: grass(o, 12, 5))
# ---------- 통과 발판: 왼쪽 끝, 가운데, 오른쪽 끝 ----------
PL = {"kor": (234, 700, 392, 730, 1.3), "eng": (262, 566, 400, 588, 1.15), "math": (284, 604, 482, 637, 1.35), "sci": (776, 662, 938, 690, 1.35), "moral": (232, 590, 456, 634, 1.02), "prac": (104, 640, 262, 672, 1.35), "art": (112, 640, 290, 676, 1.05), "pe": (100, 616, 280, 646, 1.35), "final": (105, 638, 292, 671, 1.6), "soc": (112, 672, 290, 700, 2.1), "music": (640, 183, 838, 200, 1.15)}
def plat(n): x0, y0, x1, y1, b = PL[n]; im = cut(n, x0, y0, x1, y1, 192, 40, b); save(shade(im, rr(192, 40, 7), 1.3, .5, 3, 4, 8), "pl_" + n)

# ---------- 섬마다 다른 발판 ----------
def pads(n):
    if n == "soc":
        for k, (x0, x1) in {2: (604, 690), 3: (560, 692), 4: (524, 692)}.items():
            W, H = k * 64, 148; im = Image.new("RGB", (W, H)); im.paste(cliff(W, 140, x0, x1), (0, 8)); R = np.random.default_rng(k); m = np.zeros((H, W), bool)
            e = nd.gaussian_filter1d(R.random(W) * 60, 3); left = 3 + (np.arange(H) / H) ** 1.6 * 20 + nd.gaussian_filter1d(R.random(H) * 16, 2) - 6; right = 3 + (np.arange(H) / H) ** 1.6 * 20 + nd.gaussian_filter1d(R.random(H) * 16, 2) - 6
            for y in range(12, H): m[y, max(3, int(left[y] // 4 * 4)):min(W - 3, W - int(right[y] // 4 * 4))] = True
            s = shade(im, Image.fromarray((m * 255).astype("uint8")), 1.2, .6, 3, 4, 10)
            g = Image.new("RGBA", (W, H), (0, 0, 0, 0)); grass(g, 13, 20 + k); ga = np.array(g); ga[:, :3] = 0; ga[:, W - 3:] = 0; s.alpha_composite(Image.fromarray(ga)); save(s, f"pd_rock{k}")
        for k in (3, 4):  # 나무배: 뱃전, 널판, 금띠, 깃발
            W, H = k * 64, 160; o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(o); Y = 92
            d.rectangle((W // 2 - 5, 8, W // 2 + 4, Y + 4), fill=INK); d.rectangle((W // 2 - 2, 8, W // 2 + 1, Y), fill=(214, 164, 92)); d.ellipse((W // 2 - 8, 0, W // 2 + 7, 15), fill=INK); d.ellipse((W // 2 - 5, 3, W // 2 + 4, 12), fill=(255, 214, 110))
            f = arr(cut(n, 325, 521, 398, 561, 104, 58, 1.35)); blue = (f[..., 2] > 118) & (f[..., 2] > f[..., 0] * 1.45); blue = nd.binary_opening(nd.binary_fill_holes(blue), iterations=2); f[..., :3] = f[..., [2, 0, 1]] * np.array([1.05, .8, .55]); fl = shade(img(f), Image.fromarray((blue * 255).astype("uint8")), 1.25, .75, 3, 3, 5); o.alpha_composite(fl, (W // 2 + 1, 14))
            pl = stack(cut("kor", 45, 719, 170, 741, 256, 17, 2.9, 1.15), W, 68); m = Image.new("L", (W, 68), 0); ImageDraw.Draw(m).polygon([(4, 0), (W - 5, 0), (W - 12, 22), (W - 40, 56), (W - 60, 63), (60, 63), (40, 56), (12, 22)], fill=255); hull = shade(pl, m, 1.2, .5, 3, 3, 14); hd = ImageDraw.Draw(hull)
            hd.line((14, 25, W - 15, 25), fill=(90, 48, 24), width=7); hd.line((14, 24, W - 15, 24), fill=(236, 186, 92), width=3)
            for x in range(28, W - 20, 32): hd.ellipse((x - 5, 33, x + 5, 43), fill=INK); hd.ellipse((x - 3, 35, x + 3, 41), fill=(255, 214, 120))
            o.alpha_composite(hull, (0, Y)); rail = shade(cut("kor", 20, 604, 110, 612, W, 14, 2.4, 1.1), rr(W, 14, 5, box=(0, 2, W - 1, 11)), 1.4, .6, 2, 3, 3); o.alpha_composite(rail, (0, Y - 6)); save(o, f"pd_boat{k}")
    if n == "sci":
        W, H = 256, 100; x = np.arange(W); y = np.arange(H)[:, None]; N = noise(W, H, 9, 4); F = np.floor((N * 5)) / 5; a = np.zeros((H, W, 4)); base = np.array([188, 232, 252]) * (1 - y[..., None] / 70) + np.array([54, 128, 200]) * (y[..., None] / 70); a[..., :3] = base * (.8 + .42 * F[..., None]); c = (((x + y * .8) % 64) < 5) & (y > 14); a[c, :3] = a[c, :3] * .6 + 100; a[..., 3] = np.where(y < 46, 255, 0)
        a[43:46, :, :3] = INK; o = img(a); s = arr(mir(cut(n, 4, 654, 108, 701, 128, 74, 1.15))); lum = s[..., :3].mean(2); k = (lum > 118) & (s[..., 2] > s[..., 0] + 4); k = nd.binary_opening(k); s[..., 3] = np.where(k, 255, 0); o2 = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh = img(np.where(nd.binary_dilation(np.pad(k, ((0, 0), (0, 0))), iterations=3)[..., None], np.array([20, 40, 80, 255.]), 0)); o2.alpha_composite(o); o2.alpha_composite(sh, (0, 22)); o2.alpha_composite(img(s), (0, 22)); d = ImageDraw.Draw(o2); R = np.random.default_rng(9)
        for X in range(0, W, 4): h = int(8 + 5 * np.sin(X * 2 * np.pi / 128) + R.integers(0, 5)); d.rectangle((X, 0, X + 3, h), fill=(246, 252, 255)); d.rectangle((X, h, X + 3, h + 3), fill=(158, 206, 240))
        save(o2, "pd_ice")
        for k in (3, 4): W = k * 64; im = cut(n, 780, 662, 858, 691, W // 2, 44, 1.7, 1.25); im = mir(im); s = shade(im, rr(W, 44, 8), 1.45, .5, 3, 4, 8); d = ImageDraw.Draw(s); [(d.ellipse((X - 8, 17, X + 8, 33), fill=INK), d.ellipse((X - 6, 19, X + 6, 31), fill=(232, 176, 92)), d.ellipse((X - 4, 20, X + 1, 25), fill=(255, 238, 190))) for X in range(32, W, 64)]; save(s, f"pd_lid{k}")
    if n == "eng":
        for nm, c in (("in", (236, 66, 84)), ("out", (64, 132, 250))):
            for k in (3, 4):
                W, H = k * 64, 84; o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); p = arr(mir(cut(n, 214, 575, 312, 640, W // 2, 54, 1.25))); mm = Image.new("L", (W, 54), 0); md = ImageDraw.Draw(mm); [md.ellipse((X - 24, -8, X + 24, 26 + (i * 7) % 15), fill=255) for i, X in enumerate(range(26, W - 20, 28))]; o.alpha_composite(shade(img(p), mm, 1.1, .72, 3, 2, 8), (0, 26))
                b = tint(cut("pe", 100, 618, 190, 640, W, 40, 1.9), c, .82); s = shade(b, rr(W, 40, 8), 1.5, .55, 3, 4, 7); d = ImageDraw.Draw(s); d.rounded_rectangle((9, 8, W - 10, 30), 5, outline=tuple(min(255, v + 90) for v in c), width=2); [(d.ellipse((X - 5, 14, X + 5, 24), fill=INK), d.ellipse((X - 3, 16, X + 3, 22), fill=(255, 226, 150))) for X in (20, W - 21)]; o.alpha_composite(s, (0, 0)); save(o, f"pd_{nm}{k}")
    if n == "math": im = tint(cut(n, 485, 603, 520, 638, 64, 48, 2.1), (176, 142, 255), .5); s = shade(im, rr(64, 48, 5, box=(1, 3, 62, 44)), 1.5, .6, 2, 5, 6); d = ImageDraw.Draw(s); d.rounded_rectangle((3, 5, 60, 42), 4, outline=(255, 220, 130), width=3); d.rectangle((3, 5, 60, 8), fill=(255, 246, 200)); d.polygon([(32, 12), (44, 24), (32, 36), (20, 24)], fill=INK); d.polygon([(32, 15), (41, 24), (32, 33), (23, 24)], fill=(150, 84, 255)); d.polygon([(32, 15), (32, 24), (23, 24)], fill=(224, 190, 255)); d.polygon([(32, 33), (32, 24), (41, 24)], fill=(92, 40, 190)); save(s, "pd_frac")
    if n == "moral": im = mir(cut(n, 345, 598, 440, 636, 96, 48, 1.05)); m = Image.new("L", (192, 48), 0); ImageDraw.Draw(m).polygon([(3, 3), (188, 3), (184, 20), (150, 42), (42, 42), (8, 20)], fill=255); s = shade(im, m, 1.2, .6, 3, 4, 8); d = ImageDraw.Draw(s); d.line((6, 8, 186, 8), fill=(122, 84, 30), width=6); d.line((6, 7, 186, 7), fill=(255, 220, 130), width=3); save(s, "pd_scale")
    if n == "prac":
        q = cut(n, 104, 641, 256, 678, 256, 52, 1.55, 1.1); a = arr(q); R = np.random.default_rng(2); a[42:, :, 3] = 0; o = img(a); d = ImageDraw.Draw(o); d.rectangle((0, 0, 255, 3), fill=INK); d.rectangle((0, 3, 255, 7), fill=(255, 226, 160)); [d.rectangle((X, 12, X + 7, 14), fill=(255, 244, 210)) for X in range(4, 256, 14)]
        d.rectangle((0, 39, 255, 41), fill=INK); [(d.rectangle((X, 40, X + 5, 48 + int(R.integers(0, 4))), fill=INK), d.rectangle((X + 1, 40, X + 3, 46 + int(R.integers(0, 4))), fill=(230, 170, 80))) for X in range(1, 256, 8)]; save(o, "pd_cloth")
        W, H = 300, 60; m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m); d.polygon([(3, 6), (188, 6), (174, 40), (160, 46), (31, 46), (17, 40)], fill=255); t = np.zeros((H, W, 4)); N = noise(W, H, 1.6, 7); g = np.linspace(1.25, .6, H)[:, None]; t[..., :3] = (np.array([74, 82, 98]) * (g * (.82 + .36 * N))[..., None]); t[..., 3] = 255; t[:, 20:60, :3] *= 1.25; s = shade(img(t), m, 1.5, .55, 3, 4, 7)
        h = cut("kor", 20, 604, 90, 612, 96, 16, 2.6, 1.2); s.alpha_composite(shade(h, rr(96, 16, 6, box=(2, 2, 93, 13)), 1.4, .6, 3, 3, 4), (192, 8)); d = ImageDraw.Draw(s); d.rectangle((182, 9, 206, 21), fill=INK); d.rectangle((185, 12, 204, 18), fill=(176, 188, 206)); d.ellipse((274, 12, 282, 20), fill=INK)
        d.ellipse((24, 0, 168, 16), fill=INK); d.ellipse((27, 1, 165, 13), fill=(214, 132, 52)); d.ellipse((33, 1, 159, 10), fill=(250, 196, 104)); d.ellipse((44, 2, 120, 6), fill=(255, 226, 158)); d.rectangle((84, -1, 104, 6), fill=(255, 246, 170)); d.rectangle((84, 5, 104, 7), fill=(226, 190, 80)); save(s, "pd_pan")
    if n == "art":
        W, H = 192, 60; N = noise(W, H, .8, 3); fr = cut("kor", 20, 604, 110, 612, W, 40, 2.2, 1.1)
        def canvas(paint=None, seed=0):
            s = shade(fr, rr(W, 40, 5), 1.3, .55, 3, 4, 7); o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); o.alpha_composite(s); a = np.zeros((26, W - 16, 4)); w = noise(W - 16, 26, .7, 5); a[..., :3] = np.array([244, 240, 232]) * (.86 + .16 * w)[..., None]; a[::4, :, :3] *= .95; a[:, ::4, :3] *= .95; a[..., 3] = 255
            if paint:
                c = np.array(paint); q = noise(W - 16, 26, 14, seed, 1.3); v = np.floor(q * 6) / 6; a[..., :3] = c * (.62 + .62 * v)[..., None] + 34 * (v > .7)[..., None]
            o.alpha_composite(img(a), (8, 7)); d = ImageDraw.Draw(o); d.rectangle((8, 7, W - 9, 9), fill=(255, 255, 255) if not paint else tuple(min(255, int(v * .5 + 140)) for v in paint))
            if paint:
                R = np.random.default_rng(seed); c = tuple(paint); hi = tuple(min(255, int(v * .6 + 110)) for v in c); lo = tuple(int(v * .6) for v in c)
                for X in range(12, W - 14, 18): X += int(R.integers(-3, 6)); h = int(R.integers(6, 24)); d.rounded_rectangle((X - 2, 30, X + 9, 36 + h), 5, fill=INK); d.rounded_rectangle((X, 28, X + 7, 34 + h), 4, fill=c); d.rectangle((X + 1, 30, X + 2, 28 + h), fill=hi); d.rectangle((X + 6, 34, X + 7, 30 + h), fill=lo)
            return o
        save(canvas(), "pd_canvas"); o = Image.new("RGBA", (W, H * 5), (0, 0, 0, 0)); [o.paste(canvas(c, 11 + i), (0, i * H)) for i, c in enumerate([(255, 90, 138), (255, 176, 46), (66, 186, 250), (104, 208, 72), (160, 100, 250)])]; save(o, "pd_paint")
    if n == "pe":
        W, H = 256, 64; y = np.arange(H)[:, None]; N = noise(W, H, 6, 5, .8); t = np.zeros((H, W, 4)); t[..., :3] = np.array([236, 104, 40]) * (.84 + .3 * np.floor(N * 5) / 5)[..., None] * (1.12 - .3 * y / 64)[..., None]; R = np.random.default_rng(4); sp = R.random((H // 2, W // 2)).repeat(2, 0).repeat(2, 1); t[sp > .95, :3] *= .74; t[sp < .04, :3] = t[sp < .04, :3] * .8 + 60; t[..., 3] = 255
        t[:3, :, :3] = INK; t[3:7, :, :3] = (255, 236, 214); t[7:10, :, :3] *= 1.15; t[52:55, :, :3] = (250, 244, 236); t[55:, :, :3] *= .62; t[61:, :, :3] = INK; save(img(t), "pd_track")
        W, H = 192, 80; o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(o); st = cut(n, 100, 622, 190, 632, 60, 12, 1.7)
        for X, k in ((14, 1), (166, -1)):
            d.polygon([(X - 4, 14), (X + 16, 14), (X + 16 - 6 * k, 79), (X - 4 - 6 * k, 79)], fill=INK); d.polygon([(X, 16), (X + 12, 16), (X + 12 - 6 * k, 76), (X - 6 * k, 76)], fill=(150, 160, 184)); d.polygon([(X, 16), (X + 4, 16), (X + 4 - 6 * k, 76), (X - 6 * k, 76)], fill=(222, 230, 244)); d.rectangle((X - 10 - 4 * k, 70, X + 20 - 4 * k, 79), fill=INK); d.rectangle((X - 7 - 4 * k, 72, X + 17 - 4 * k, 77), fill=(232, 116, 44))
        for X in range(30, 164, 12): d.line((X, 18, X + 6, 30), fill=INK, width=5); d.line((X, 18, X + 6, 30), fill=(214, 222, 236), width=2)
        d.rectangle((26, 30, 166, 35), fill=INK); d.rectangle((28, 31, 164, 33), fill=(120, 132, 160)); save(o, "pd_tramp")
        m = arr(cut(n, 712, 334, 760, 344, 176, 18, 1.5, 1.15)); mm = shade(img(m), rr(176, 18, 6, box=(2, 2, 173, 15)), 1.5, .6, 3, 3, 4); save(mm, "pd_mat")
    if n == "kor":
        W, H = 256, 44; N = noise(W, H, 26, 8, .9); y = np.arange(H)[:, None]; e1 = 4 + np.floor(noise(W, 1, 5, 3)[0] * 7); e2 = 32 + np.floor(noise(W, 1, 4, 6)[0] * 10); dry = (N > .74) & (y > 12); a = np.zeros((H, W, 4)); v = np.floor(N * 5) / 5; a[..., :3] = np.array([26, 30, 62]) + v[..., None] * np.array([44, 52, 92]); a[..., 3] = np.where((y >= e1) & (y <= e2) & ~(dry & (y > 22)), 255, 0)
        r = (y >= e1) & (y < e1 + 3); a[r, :3] = (214, 224, 255); b = (y > e2 - 3) & (y <= e2); a[b, :3] = (150, 166, 224); a[dry & (y <= 22), :3] = (96, 108, 170); save(img(a), "pd_ink")
    if n == "music":
        o = Image.new("RGBA", (192, 48 * 4), (0, 0, 0, 0))
        for i, c in enumerate([(92, 200, 255), (255, 138, 216), (255, 211, 77), (138, 255, 160)]):
            s = shade(cut(n, 648, 183, 832, 196, 192, 44, 1.45, 1.1), rr(192, 44, 6), 1.3, .55, 3, 4, 7); d = ImageDraw.Draw(s); d.rounded_rectangle((8, 6, 183, 22), 4, fill=INK); d.rounded_rectangle((10, 8, 181, 20), 3, fill=tuple(int(v * .82) for v in c)); d.rectangle((12, 8, 179, 11), fill=tuple(min(255, v + 70) for v in c)); [d.polygon([(X, 9), (X + 9, 9), (X + 3, 19), (X - 6, 19)], fill=tuple(min(255, v + 45) for v in c)) for X in range(22, 180, 30)]; o.paste(s, (0, i * 48))
        save(o, "pd_key")
for n in PL:
    if only and n not in only: continue
    grounds(n); plat(n); pads(n)
