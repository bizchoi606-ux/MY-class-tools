"""음악 섬 그림 준비: python3 tools/art_music.py 배경그림.png  (배경 bg, 앞쪽 난간 nr, 바닥 무늬 tx)"""
import sys, pathlib, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
A = pathlib.Path(__file__).parent.parent / "art"
im = Image.open(sys.argv[1]).convert("RGB")
im.crop((0, 0, 1344, 672)).resize((960, 480), Image.LANCZOS).save(A / "bg_music.webp", quality=84, method=6)
# 앞쪽 난간: 파란 하늘은 비우고 돌난간과 건반 계단만 남겨요
x0, y0, x1, y1 = 205, 500, 1045, 756; a = np.array(im.crop((x0, y0, x1, y1))).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
sky = (b > r + 26) & (b > g + 8); keep = ~sky; H, W = keep.shape; yy, xx = np.mgrid[0:H, 0:W]; X = xx + x0; Y = yy + y0
zone = ((Y >= 634) & ~((X > 655) & (X < 760) & (Y < 641))) | ((X > 482) & (X < 590) & (Y > 503)) | ((X >= 590) & (X < 620) & (Y > 596)) | ((X > 835) & (Y > 612)); keep &= zone
lab, n = nd.label(keep); sz = nd.sum(keep, lab, range(n + 1)); keep = np.isin(lab, np.where(sz > 260)[0]) & keep
al = nd.gaussian_filter(keep.astype(float), 0.5); out = np.dstack([a, (al * 255)]).clip(0, 255).astype("uint8")
Image.fromarray(out, "RGBA").save(A / "nr_music.webp", quality=84, method=6)
# 바닥 무늬: 남색 돌벽돌에 금빛 줄. 네 칸(192px)마다 되풀이
R = np.random.default_rng(7); t = Image.new("RGB", (64, 64), "#1c1c38"); d = ImageDraw.Draw(t)
for row in range(8):
    for c in range(-1, 5):
        w, h = 16, 8; x = c * w + (row % 2) * 8; y = row * h; k = R.uniform(-9, 9); base = np.array([86, 80, 112]) + k - row % 4 * 3
        q = lambda m: tuple(int(max(0, min(255, v * m))) for v in base)
        d.rectangle((x, y, x + w - 2, y + h - 2), fill=q(0.86)); d.line((x, y, x + w - 2, y), fill=q(1.28)); d.line((x, y, x, y + h - 2), fill=q(1.12)); d.line((x, y + h - 2, x + w - 2, y + h - 2), fill=q(0.58))
        for _ in range(3): px, py = x + int(R.integers(2, 13)), y + int(R.integers(2, 6)); d.point((px, py), fill=q(R.choice([0.7, 1.12])))
for y in (31, 32): d.line((0, y, 63, y), fill="#c89a3c" if y == 31 else "#7a5420")
for x in range(8, 64, 16): d.rectangle((x - 1, 29, x + 1, 34), fill="#e8c46a"); d.point((x, 31), fill="#fff3bd"); d.line((x - 1, 35, x + 1, 35), fill="#5a3a18")
t.resize((192, 192), Image.NEAREST).save(A / "tx_music.webp", quality=90, method=6)
