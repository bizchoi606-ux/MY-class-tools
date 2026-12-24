"""2편 아머 세 벌(연필, 삼각자, 졸업)의 부위 그림과 새 기술 그림을 빚어요.
python3 tools/art_kit.py [pencil ruler grad fx]   모두 오른쪽을 봐요. 한 칸은 4화소"""
import sys, numpy as np
only = sys.argv[1:]; sys.argv = sys.argv[:1] + ["-"]
from art_beasts import Sc, hexs, save, noise, spline, Q, INK
from scipy import ndimage as nd
YEL = hexs("3a1a0c 7a420e bc7a14 eeaa1c ffcc34 ffe682 fffbe0"); LWOOD = hexs("5a2c18 9a5a30 d09a5c f0c88c ffe8c0 fff8e8"); LEAD = hexs("08080f 1a1a2c 34344e 585a7c 9a9ec4 e0e4ff")
FER = hexs("141c2e 34445c 64789a a0b4cc dce8f4 ffffff"); PINK = hexs("5a1434 a02c58 e0567e ff8aa4 ffc2cc fff0f0"); SUIT = hexs("0a0a1c 181a38 2a2e58 444a7e 747cb0"); VIS = hexs("04040c 0a0a1e 14183a 2c3870"); CY = hexs("1cb8f0 7cf0ff ffffff")
MINT = hexs("06343c 0c6470 18a0a0 44d4c0 98f4dc e6fff6"); WHT = hexs("2c3450 5c6a90 a0b0cc d8e2f0 f6fbff ffffff"); ORG = hexs("5a1c08 a83e0c f0701c ff9c3c ffce80 fff4dc")
NAV = hexs("06081e 101642 1c2870 2e44a4 5470d8 a0b8ff"); GLD = hexs("3a1c10 70401a a86c24 e0a430 fbd25c fff0a0 fffbe0"); RED = hexs("2c0616 6a0e26 b01e34 e63c44 ff7a6a ffc8a8"); PAPER = hexs("5a4a50 a08c84 d8c8b0 f6ecd4 fffaec ffffff")
GRN = hexs("0c2a18 1c5a2c 34943c 62cc4c a8f070 ecffc0"); SKY = hexs("0c2a5a 1c5aa8 3a94e8 74ccff bcf0ff ffffff"); PUR = hexs("1c0c44 3c1c84 6a38cc 9a68f8 ccaaff f4e8ff"); OLIV = hexs("141a0c 2c3a16 4c6424 74903a a4c05c dcec9c"); BRN = hexs("240e08 4c2212 7c4020 b0683a dc9c60 ffd8a4")

def ax(s, x0, y0, x1, y1):
    L = np.hypot(x1 - x0, y1 - y0); dx, dy = (x1 - x0) / L, (y1 - y0) / L; return (s.X - x0) * dx + (s.Y - y0) * dy, -(s.X - x0) * dy + (s.Y - y0) * dx, L
def facet(v, r): a = np.abs(v) / r; return r * np.where(a < .42, .92, .92 - (a - .42) * 1.15)
def hexbar(s, x0, y0, x1, y1, r, pal=YEL, a=0, b=1, **k):
    u, v, L = ax(s, x0, y0, x1, y1); m = (u > a * L) & (u < b * L) & (np.abs(v) < r); edge = -.2 * (np.abs(np.abs(v) - .42 * r) < .32); s.put((m, facet(v, r)), pal, det=k.pop("det", 0) + edge, **{"amb": .46, "gain": .62, **k}); return u, v, L
def tube(s, x0, y0, x1, y1, r, pal, a=0, b=1, **k):
    u, v, L = ax(s, x0, y0, x1, y1); m = (u > a * L) & (u < b * L) & (np.abs(v) < r); s.put((m, np.sqrt(np.maximum(0, r * r - v * v))), pal, **{"amb": .4, "gain": .72, **k}); return u, v, L
def cone(s, x0, y0, x1, y1, r, tip=.34, back=0):
    """깎은 연필심: 물결 모양으로 깎인 나무와 심"""
    u, v, L = ax(s, x0, y0, x1, y1); w = r * (1 - u / L); wav = 1.1 * np.abs(np.sin(v / r * np.pi * 1.5)); m = (u > -back - .4 + wav * (r / 6)) & (u < L) & (np.abs(v) < np.minimum(w, r)); h = np.sqrt(np.maximum(0, w * w - v * v))
    g = .1 * np.sin(v * 3.1 + u * .5); s.put((m, h), LWOOD, det=g, amb=.5, gain=.6); s.put((m & (u > L * (1 - tip)), h), LEAD, amb=.5, gain=.8, line=0); return u, v, L
def pencil(s, x0, y0, x1, y1, r, pal=YEL, era=.1, fer=.1, tip=.26, det=0):
    d = np.array([x1 - x0, y1 - y0], float); p = lambda t: (x0 + d[0] * t, y0 + d[1] * t)
    if era: tube(s, *p(0), *p(era + .02), r * .94, PINK); u, v, L = tube(s, *p(era), *p(era + fer), r * 1.05, FER, det=0); tube(s, *p(era), *p(era + fer), r * 1.05, FER, det=-.3 * (np.sin(u * 2.6) > .2))
    hexbar(s, *p(era + fer if era else 0), *p(1 - tip), r, pal, det=det); cone(s, *p(1 - tip), *p(1), r)
def ruler(s, x0, y0, x1, y1, w, pal=MINT, step=2.6, big=5, amb=.56, side=1, line=.55):
    u, v, L = ax(s, x0, y0, x1, y1); m = (u > 0) & (u < L) & (np.abs(v) < w); k = np.round(u / step); lg = np.where(k % big == 0, w * .95, np.where(k % big == big // 2 + 0, w * .5, w * .5)); tick = (np.abs(u - k * step) < .26) & (side * v > w - lg) & (k > 0)
    gl = .2 * (np.abs(((u + v * 1.2) % 19) - 9) < 2.4) + .1 * (np.abs(((u + v * 1.2) % 19) - 14) < .8); s.put((m, np.minimum(np.minimum(u, L - u), w - np.abs(v)).clip(0, 1.2)), pal, det=gl - .62 * tick - .06 * side * v / w, amb=amb, gain=.4, line=line); return u, v, L
def square(s, P, k=.42, pal=MINT, amb=.56, step=2.4):
    """삼각자: 가운데가 뚫린 삼각형, 긴 변에 눈금"""
    P = np.array(P, float); c = P.mean(0) * .5 + (P[0] + (P[1] + P[2]) / 2) / 2 * .5; H = c + (P - c) * k; m, h = s.shape(P, False, bump=1.4); i, _ = s.shape(H, False); u, v, L = ax(s, *P[1], *P[2]); sg = np.sign(((c[0] - P[1][0]) * -(P[2] - P[1])[1] + (c[1] - P[1][1]) * (P[2] - P[1])[0])); q = np.round(u / step)
    tick = (np.abs(u - q * step) < .25) & (sg * v < np.where(q % 5 == 0, 3.6, 2)) & (q > 0) & (u < L - 2); m &= ~i; h = nd.distance_transform_edt(m) / Q; s.put((m, np.minimum(h, 1.4)), pal, det=.2 * (np.abs(((s.X + s.Y * 1.3) % 21) - 10) < 2.6) - .62 * tick, amb=amb, gain=.42); return m
def joint(s, x, y, r, pal=SUIT, core=FER): s.put(s.oval(x, y, r, r), pal, amb=.5, gain=.6); H = [(x + np.cos(i * np.pi / 3 + .3) * r * .56, y + np.sin(i * np.pi / 3 + .3) * r * .56) for i in range(6)]; s.put(s.shape(H, False, bump=1), core, amb=.5, gain=.6, line=.35); s.put(s.lock([(x - r * .3, y - r * .1), (x + r * .3, y + r * .1)], .35, .35), SUIT, amb=.1, line=0, gain=0)
def seam(s, P, w=.5, pal=SUIT, amb=.05): s.put(s.lock(P, w, w), pal, amb=amb, line=0, gain=0)
def lightline(s, P, pal=CY, w=.8): s.put(s.lock(P, w, w), pal, amb=.6, gain=.5, line=.4)
def rivet(s, *P, pal=FER):
    for x, y in P: s.put(s.oval(x, y, .95, .95), pal, amb=.55, gain=.8, line=.3)
def visor(s, P, eyes, pal=CY):
    s.put(s.shape(P, bump=3), VIS, amb=.24, gain=.6, line=.8)
    for e in eyes: s.put(s.lock(e, .6, .6, mid=2.1), pal, amb=.55, gain=.5, line=0)
def out(s, n, c=(240, 246, 255)): s.rim(c, .4); save(s, n)

# ───────────────────────── 연필 아머: 노란 육각 연필, 은색 쇠띠, 분홍 지우개
def set_pencil():
    P = "h_meteor_"
    s = Sc(66, 62)  # 머리: 심이 앞으로 선 볏, 지우개 귀
    pencil(s, 9, 20, 41, 3, 3.6, era=.12, fer=.13, tip=.3); hexbar(s, 12, 30, 24, 17, 3, SUIT)
    s.put(s.shape([(20, 56), (22, 48), (42, 50), (42, 58), (24, 60)], bump=3), SUIT, det=-.2 * (np.sin(s.Y * 2.6) > .5), amb=.4)
    s.put(s.shape([(13, 40), (13, 28), (20, 18), (33, 14), (47, 17), (54, 27), (54, 37), (49, 45), (52, 50), (44, 55), (30, 54), (19, 50)], bump=11), YEL, amb=.44, gain=.6)
    s.put(s.shape([(36, 14.4), (44, 15.6), (42, 28), (37, 28)], bump=2), FER, amb=.55, det=-.24 * (np.sin(s.Y * 2.4) > .3))
    visor(s, [(33, 30), (44, 27), (55, 28), (55.4, 39), (47, 43), (36, 41)], [[(38.6, 32.6), (43, 35), (47.4, 34.8)], [(50.4, 34.8), (52.4, 34.8), (54.4, 33)]])
    s.put(s.shape([(31, 45), (42, 45.4), (51, 43), (53, 49), (45, 54.6), (33, 53)], bump=3), FER, amb=.5); seam(s, [(42, 46), (43, 53)]); seam(s, [(47, 45.6), (48.6, 51)])
    s.put(s.oval(23, 36, 7.4, 7.8), FER, amb=.5, gain=.62); s.put(s.oval(22.4, 35.6, 5.2, 5.6), PINK, amb=.5, gain=.62, line=.4); s.put(s.lock([(20, 33), (22, 31.6), (24.6, 32)], .4, .4, mid=.8), PINK, amb=.95, line=0, gain=0)
    seam(s, [(17, 25), (25, 20.4), (34, 18.6)], .35, YEL, .1); rivet(s, (29, 24), (30, 50)); out(s, P + "head")
    s = Sc(60, 66)  # 몸통
    s.put(s.shape([(17, 52), (44, 52), (43, 62), (36, 65), (25, 65), (18, 61)], bump=5), SUIT, amb=.42)
    tube(s, 31, 42, 31, 55, 13.4, FER, det=-.26 * (np.sin(s.Y * 2.2) > .25))
    s.put(s.shape([(8, 14), (17, 7), (31, 8), (45, 7), (54, 14), (54, 27), (48, 40), (42, 45), (20, 45), (13, 40), (7, 27)], bump=9), YEL, amb=.44, gain=.6)
    s.put(s.shape([(20, 9), (42, 9), (39, 18), (31, 21), (23, 18)], bump=3), SUIT, amb=.4)
    for a in (-1, 1): seam(s, [(31 + a * 9, 19), (31 + a * 12, 30), (31 + a * 8, 44)], .4, YEL, .08); s.put(s.shape([(31 + a * 14, 26), (31 + a * 21, 24), (31 + a * 18, 34), (31 + a * 13, 36)], bump=2), SUIT, amb=.4, det=-.2 * (np.sin(s.Y * 3) > .2))
    u, v, L = ax(s, 31, 20, 31, 44); s.put(s.shape([(25, 22), (37, 22), (37, 33), (31, 45), (25, 33)], False, bump=3), LWOOD, amb=.52, det=.1 * np.sin(s.X * 3), gain=.6); s.put(s.shape([(28.6, 38), (33.4, 38), (31, 45)], False, bump=2), LEAD, amb=.5, line=0)
    s.put(s.oval(31, 27, 3.7, 3.7), PINK, amb=.55, gain=.6); s.put(s.oval(30, 26, 1, .9), PINK, amb=.99, line=0, gain=0); rivet(s, (12, 18), (50, 18), (22, 58), (40, 58)); s.put(s.oval(31, 58.6, 3.4, 3), YEL, amb=.55, gain=.6); out(s, P + "body")
    s = Sc(56, 50)  # 어깨: 짧은 몽당연필 두 자루
    for y0, y1, r in ((28, 14, 4.4), (20, 5, 4.6)): cone(s, 21, y0, 3, y1 - 1, r, .4); hexbar(s, 20, y0 - .6, 33, y0 + 8, r)
    s.put(s.shape([(17, 38), (16, 24), (24, 14), (38, 13), (50, 21), (53, 35), (46, 42), (36, 37), (26, 40)], bump=8), YEL, amb=.46, gain=.6); s.put(s.shape([(17, 38), (26, 34), (37, 32), (52, 35), (46, 43), (36, 38), (25, 43)], bump=2.4), FER, amb=.5, det=-.2 * (np.sin(s.X * 1.9) > .3)); s.put(s.oval(37, 23, 4.6, 4.4), PINK, amb=.52, gain=.6); rivet(s, (27, 21), (47, 27)); out(s, P + "sh")
    s = Sc(20, 40); joint(s, 10, 7, 6); hexbar(s, 10, 11, 10, 31, 6.4); tube(s, 10, 25, 10, 30, 7, FER, det=-.25 * (np.sin(s.Y * 2.6) > .2)); joint(s, 10, 34, 5); out(s, P + "ua")
    s = Sc(74, 32)  # 팔: 통째로 연필인 포신
    joint(s, 9, 16, 6.4); tube(s, 10, 16, 18, 16, 8, PINK); tube(s, 17, 16, 27, 16, 9.4, FER, det=-.26 * (np.sin(s.X * 2.2) > .2)); hexbar(s, 26, 16, 50, 16, 10.4); cone(s, 50, 16, 71, 16, 10.4, .34)
    s.put(s.shape([(29, 7), (45, 7), (42, 12), (32, 12)], False, bump=1.6), SUIT, amb=.4); lightline(s, [(33, 9.4), (41, 9.4)]); rivet(s, (30, 23), (45, 23)); out(s, P + "fa")
    s = Sc(28, 46); joint(s, 13, 8, 6); s.put(s.shape([(6, 11), (21, 11), (23, 24), (20, 38), (8, 38), (5, 24)], bump=6), YEL, amb=.46, gain=.6); seam(s, [(11, 13), (9.6, 25), (11, 37)], .35, YEL, .08); tube(s, 13.6, 32, 13.6, 36, 7.6, FER, det=-.25 * (np.sin(s.Y * 2.6) > .2)); joint(s, 14, 40, 4.4); out(s, P + "th")
    s = Sc(58, 60)  # 다리: 지우개 굽, 뒤꿈치 로켓
    for y in (15, 25): tube(s, 16, y, 4, y + 2, 3.8, FER, amb=.36); s.put(s.oval(4.4, y + 2, 1.7, 3.4), ORG, amb=.8, line=.4)
    s.put(s.shape([(16, 6), (34, 6), (37, 20), (34, 38), (18, 38), (13, 20)], bump=7), YEL, amb=.46, gain=.6); s.put(s.shape([(20, 2), (32, 2), (37, 9), (30, 15), (20, 12)], bump=4), FER, amb=.52); s.put(s.oval(28, 8, 3, 3), PINK, amb=.55)
    tube(s, 25, 33, 25, 40, 10, FER, det=-.26 * (np.sin(s.Y * 2.4) > .2)); s.put(s.shape([(15, 40), (34, 39), (46, 43), (54, 50), (54, 54), (14, 54), (13, 46)], bump=6), YEL, amb=.46, gain=.62); s.put(s.shape([(12, 51.4), (55, 51.4), (55.4, 57.6), (12, 57.6)], False, bump=2.4), PINK, amb=.5, gain=.6)
    seam(s, [(21, 14), (19.6, 24), (22, 32)], .35, YEL, .08); lightline(s, [(30, 18), (29, 28)]); rivet(s, (20, 46), (42, 47)); out(s, P + "leg")
    s = Sc(56, 66)  # 등: 연필 로켓 두 자루
    for x in (40, 17): pencil(s, x, 62, x, 3, 8.4, era=0, tip=.32); tube(s, x, 47, x, 55, 9.2, FER, det=-.26 * (np.sin(s.Y * 2.2) > .2)); s.put(s.shape([(x - 6, 56), (x + 6, 56), (x + 8, 63), (x - 8, 63)], False, bump=2.6), SUIT, amb=.4); s.put(s.oval(x, 62.4, 6, 1.8), ORG, amb=.85, line=.3)
    s.put(s.shape([(20, 28), (37, 28), (37, 44), (20, 44)], False, bump=3), SUIT, amb=.44); lightline(s, [(28.5, 32), (28.5, 40)], w=1); out(s, P + "wing")

# ───────────────────────── 삼각자 아머: 비치는 민트 자, 하얀 몸, 주황 눈금
def set_ruler():
    P = "h_aurora_"
    s = Sc(68, 66)  # 머리: 각도기 볏
    u, v = s.X - 33, s.Y - 34; R = np.hypot(u, v); an = np.arctan2(-v, u); m = (R < 31) & (R > 15) & (an > .62) & (an < 3.0); q = np.degrees(an) / 6; tk = (np.abs(q - np.round(q)) * 6 / 57.3 * R < .3) & (R > np.where(np.round(q) % 5 == 0, 25, 28))
    s.put((m, np.minimum(nd.distance_transform_edt(m) / Q, 1.4)), MINT, det=.2 * (np.abs(an - 1.9) < .12) + .12 * (np.abs(an - 1.6) < .04) - .62 * tk, amb=.58, gain=.42)
    s.put(s.shape([(20, 60), (22, 50), (40, 52), (40, 62), (24, 64)], bump=3), SUIT, det=-.2 * (np.sin(s.Y * 2.6) > .5), amb=.4)
    s.put(s.shape([(12, 44), (13, 31), (22, 22), (35, 19), (47, 24), (54, 33), (56, 43), (51, 52), (43, 59), (33, 57), (20, 54)], bump=11), WHT, amb=.46, gain=.58)
    s.put(s.shape([(29, 38), (40, 34), (54, 35), (57, 42), (48, 45), (34, 45)], bump=2.4), VIS, amb=.24, line=.8); s.put(s.lock([(37, 40), (45, 40.6), (54, 39.4)], .5, .6, mid=1.7), ORG, amb=.74, line=0, gain=.4)
    s.put(s.shape([(26, 21), (38, 19.4), (44, 32), (33, 35)], bump=2), MINT, amb=.56, det=-.6 * ((np.abs(((s.Y - s.X * .3) % 2.6) - 1.3) < .28) & (s.X > 34)))
    s.put(s.oval(21, 41, 6.6, 7), MINT, amb=.52, gain=.6); s.put(s.oval(21, 41, 3, 3.2), ORG, amb=.55, gain=.6, line=.4); seam(s, [(36, 47), (38, 57)], .35, WHT, .1); seam(s, [(43, 46.6), (46, 55)], .35, WHT, .1); out(s, P + "head")
    s = Sc(56, 66)  # 몸통: 가슴의 삼각자
    s.put(s.shape([(15, 50), (41, 50), (43, 60), (36, 65), (20, 65), (13, 60)], bump=5), WHT, amb=.42); s.put(s.shape([(19, 38), (38, 38), (37, 53), (20, 53)], bump=4), SUIT, det=-.2 * (np.sin(s.Y * 2.2) > .4), amb=.42)
    s.put(s.shape([(7, 13), (17, 6), (29, 8), (41, 6), (50, 13), (49, 26), (42, 38), (30, 43), (17, 38), (8, 26)], bump=9), WHT, amb=.46, gain=.58); s.put(s.shape([(20, 8), (38, 8), (34, 15), (24, 15)], bump=2.6), SUIT, amb=.4)
    square(s, [(13, 35), (13, 14), (42, 35)], .4); s.put(s.oval(23, 27.6, 2.6, 2.6), ORG, amb=.62, gain=.6); s.put(s.oval(22.4, 27, .8, .8), ORG, amb=.99, line=0, gain=0)
    ruler(s, 14, 55, 42, 55, 2.4, ORG, 2.2); out(s, P + "body")
    s = Sc(56, 52); square(s, [(24, 40), (2, 8), (50, 12)], .4); s.put(s.shape([(17, 36), (18, 24), (28, 17), (42, 18), (51, 27), (52, 40), (44, 46), (35, 39), (25, 44)], bump=8), WHT, amb=.48, gain=.58); s.put(s.lock([(20, 38), (34, 34.6), (50, 40)], 1.2, 1.2), ORG, amb=.55, line=.4); s.put(s.oval(35, 26, 4, 4), MINT, amb=.52, gain=.62); out(s, P + "sh")
    s = Sc(18, 40); joint(s, 9, 7, 5.6, WHT, ORG); s.put(s.shape([(4, 11), (14, 11), (15, 22), (13, 32), (5, 32), (3, 22)], bump=5), WHT, amb=.46, gain=.6); ruler(s, 9, 13, 9, 30, 2.6, MINT, 2.2); joint(s, 9, 34, 4.6, WHT, ORG); out(s, P + "ua")
    s = Sc(80, 30)  # 팔: 펼쳐지는 자 칼날
    s.put(s.shape([(68, 6), (77, 11), (68, 16)], False, bump=1.6), ORG, amb=.55, gain=.4); ruler(s, 28, 11, 70, 11, 5, MINT, 2.4)
    joint(s, 8, 15, 5.8, WHT, ORG); s.put(s.shape([(9, 8), (26, 5), (36, 9), (37, 20), (26, 25), (10, 22)], bump=7), WHT, amb=.46, gain=.6); s.put(s.shape([(35, 10), (43, 9), (47, 14), (45, 21), (36, 21)], bump=4), SUIT, amb=.46); [seam(s, [(40, y), (46, y + .2)], .3) for y in (13.4, 17)]
    square(s, [(14, 20), (14, 9), (30, 20)], .36, step=2); s.put(s.oval(30, 12, 2, 2), ORG, amb=.62); out(s, P + "fa")
    s = Sc(26, 46); joint(s, 12, 8, 5.6, WHT, ORG); s.put(s.shape([(6, 11), (19, 11), (21, 23), (17, 38), (8, 38), (5, 23)], bump=6), WHT, amb=.46, gain=.6); ruler(s, 12.6, 14, 12.6, 34, 3.2, MINT, 2.3); joint(s, 13, 40, 4.2, WHT, ORG); out(s, P + "th")
    s = Sc(54, 60)  # 다리: 앞이 뾰족한 신과 컴퍼스 바늘 굽
    s.put(s.lock([(17, 40), (12, 48), (10, 57)], 2.4, .5), FER, amb=.55); s.put(s.shape([(14, 6), (31, 6), (34, 18), (30, 40), (17, 40), (12, 20)], bump=7), WHT, amb=.46, gain=.6); ruler(s, 24.6, 9, 23.6, 39, 4, MINT, 2.4); s.put(s.shape([(17, 2), (31, 2), (34, 9), (25, 14), (15, 9)], bump=4), WHT, amb=.52); s.put(s.oval(24.6, 7, 2.8, 2.8), ORG, amb=.6, gain=.6)
    s.put(s.shape([(15, 41), (31, 40), (42, 46), (52.6, 55), (50, 57.4), (30, 57.4), (22, 52), (15, 50)], bump=5), WHT, amb=.46, gain=.6); s.put(s.shape([(37, 50), (44, 49.6), (52.6, 55.4), (50, 57.4), (38, 57.4)], bump=2.4), ORG, amb=.52); square(s, [(17, 34), (4, 22), (17, 14)], .3, step=2); out(s, P + "leg")
    s = Sc(74, 66)  # 등: 부채처럼 펼친 자 세 개 (왼쪽 아래가 붙는 곳)
    for (x, y), p in zip(((71, 44), (66, 21), (48, 4)), (MINT, ORG, MINT)): ruler(s, 8, 52, x, y, 5.6, p, 2.6)
    s.put(s.oval(10, 52, 7, 7), WHT, amb=.5, gain=.6); s.put(s.oval(10, 52, 3.4, 3.4), ORG, amb=.6, gain=.6, line=.4); out(s, P + "wing")

# ───────────────────────── 졸업 아머: 남색 가운, 금장식, 학사모, 졸업장
def capart(s, x, y, k=1, tas=1):
    p = lambda a, b: (x + a * k, y + b * k); s.put(s.shape([p(-12, 1), p(12, 1), p(12, 10), p(0, 13), p(-12, 10)], bump=4 * k), NAV, amb=.34); s.put(s.shape([p(-25, -1), p(0, 5.6), p(25, -1), p(25, 1.6), p(0, 8.4), p(-25, 1.6)], False, bump=1.2), GLD, amb=.5); s.put(s.shape([p(-25, -1), p(0, -9), p(25, -1), p(0, 6)], False, bump=2), NAV, amb=.5, gain=.5, det=.12 * (np.abs(((s.X + s.Y * 2) % 23) - 9) < 2)); s.put(s.oval(*p(0, -1.4), 2.4 * k, 1.5 * k), GLD, amb=.6)
    if tas: s.put(s.lock([p(0, -1.4), p(-11, .6), p(-19, 1.4), p(-20.4, 9)], .8 * k, .8 * k), GLD, amb=.55, line=.4); s.put(s.shape([p(-22.4, 9), p(-18.4, 9), p(-16.8, 19), p(-24, 19)], False, bump=2), GLD, amb=.5, det=-.3 * (np.sin(s.X * 5) > .2)); s.put(s.oval(*p(-20.4, 9), 2.3 * k, 1.8 * k), RED, amb=.55)
def scroll(s, x0, y0, x1, y1, r, rib=.5):
    u, v, L = tube(s, x0, y0, x1, y1, r, PAPER, amb=.52, gain=.62); d = ((x1 - x0) / L, (y1 - y0) / L)
    for a in (.0, 1): X, Y = x0 + d[0] * L * a, y0 + d[1] * L * a; tube(s, X - d[0] * 1.6, Y - d[1] * 1.6, X + d[0] * 1.6, Y + d[1] * 1.6, r * 1.16, GLD, amb=.5)
    if rib: tube(s, x0 + d[0] * L * (rib - .06), y0 + d[1] * L * (rib - .06), x0 + d[0] * L * (rib + .08), y0 + d[1] * L * (rib + .08), r * 1.1, RED, amb=.5)
    return u, v, L
def laurel(s, P, n=7, r=2.2, side=(-1, 1)):
    L = spline(P, n=n); s.put(s.lock(P, .6, .5), GLD, amb=.4)
    for i in range(1, len(L)):
        t = L[i] - L[i - 1]; t = t / (np.hypot(*t) or 1)
        for g in side: nx, ny = -t[1] * g, t[0] * g; x, y = L[i]; s.put(s.lock([(x, y), (x + nx * r * 1.5 + t[0] * r, y + ny * r * 1.5 + t[1] * r), (x + nx * r * 2 + t[0] * r * 2.6, y + ny * r * 2 + t[1] * r * 2.6)], r * .4, .2, mid=r * .8), GLD, amb=.5, gain=.62, line=.4)
def set_grad():
    P = "h_nova_"
    s = Sc(66, 68)
    s.put(s.shape([(21, 62), (23, 52), (42, 54), (42, 64), (26, 66)], bump=3), SUIT, det=-.2 * (np.sin(s.Y * 2.6) > .5), amb=.4)
    s.put(s.shape([(14, 45), (14, 33), (21, 24), (34, 20), (47, 24), (54, 33), (55, 43), (50, 53), (42, 60), (31, 59), (20, 55)], bump=11), NAV, amb=.46, gain=.62); s.put(s.shape([(31, 47), (43, 48), (53, 45), (51, 54), (43, 61), (33, 59)], bump=3), GLD, amb=.48, gain=.6)
    visor(s, [(31, 34), (43, 31), (55, 32), (56, 42), (47, 46), (34, 45)], [[(37.6, 37), (42, 39.6), (47, 39.4)], [(50.4, 39.4), (52.6, 39.4), (54.8, 37.4)]], hexs("ffb52e ffe27a ffffff"))
    laurel(s, [(16, 50), (17, 38), (25, 29), (38, 26)], 6, 2.1); s.put(s.oval(21, 45, 4.6, 4.8), GLD, amb=.5, gain=.6); s.put(s.oval(21, 45, 2, 2), RED, amb=.55, line=.3); capart(s, 34, 15, 1.12); out(s, P + "head")
    s = Sc(62, 70)  # 몸통: 가운과 금빛 띠
    s.put(s.shape([(13, 40), (47, 40), (55, 66), (44, 63), (37, 69), (30, 63), (22, 69), (16, 63), (5, 66)], bump=7), NAV, amb=.42, gain=.6, det=-.14 * (np.sin((s.X - 30) * .62) > .5)); s.put(s.lock([(6, 65), (16, 62), (22, 68), (30, 62), (37, 68), (44, 62), (54, 65)], .9, .9), GLD, amb=.52, line=.35)
    s.put(s.shape([(8, 15), (18, 7), (31, 9), (44, 7), (54, 15), (52, 28), (45, 42), (31, 45), (17, 42), (10, 28)], bump=9), NAV, amb=.46, gain=.6)
    for a in (-1, 1): s.put(s.shape([(31 + a * 13, 8), (31 + a * 19, 10), (31 + a * 5, 41), (31, 43), (31, 34)], bump=2.2), GLD, amb=.5, gain=.55); s.put(s.lock([(31 + a * 16, 11), (31 + a * 2.6, 38)], .5, .5), RED, amb=.5, line=0)
    s.put(s.shape([(22, 8), (40, 8), (31, 20)], bump=2), PAPER, amb=.6); s.put(s.shape([(29, 13), (33, 13), (34, 23), (31, 27), (28, 23)], bump=1.4), RED, amb=.5); s.put(s.oval(31, 34, 6, 6), GLD, amb=.5, gain=.62); s.put(s.oval(31, 34, 4, 4), RED, amb=.46, gain=.6, line=.4)
    a = np.arange(10) * np.pi / 5 - np.pi / 2; s.put(s.shape([(31 + np.cos(t) * (3 if i % 2 == 0 else 1.3), 34 + np.sin(t) * (3 if i % 2 == 0 else 1.3)) for i, t in enumerate(a)], False, bump=1), GLD, amb=.75, line=.25); tube(s, 31, 45, 31, 50, 14.6, GLD, amb=.46, det=-.2 * (np.sin(s.X * 1.6) > .7)); out(s, P + "body")
    s = Sc(56, 48); scroll(s, 5, 14, 38, 8, 5.6, .42); s.put(s.shape([(13, 36), (14, 22), (24, 13), (40, 13), (51, 22), (53, 36), (45, 42), (34, 36), (22, 41)], bump=8), NAV, amb=.48, gain=.6); s.put(s.lock([(14, 37), (24, 38.6), (34, 34), (45, 39.4), (52, 36)], 1.6, 1.6), GLD, amb=.52, line=.4); [s.put(s.lock([(x, y), (x - .4, y + 6)], 1.1, .7), GLD, amb=.5, line=.35) for x, y in ((17, 39), (22, 40), (27, 38), (42, 40), (47, 40), (51, 38))]; s.put(s.oval(33, 23, 4.6, 4.6), GLD, amb=.5, gain=.62); s.put(s.oval(33, 23, 2.4, 2.4), RED, amb=.55, line=.35); out(s, P + "sh")
    s = Sc(20, 40); joint(s, 10, 7, 5.8, NAV, GLD); s.put(s.shape([(4, 11), (16, 11), (18, 30), (2, 30)], bump=5), NAV, amb=.46, gain=.6, det=-.12 * (np.sin(s.X * 1.4) > .6)); tube(s, 10, 27, 10, 30.6, 8, GLD, amb=.5); joint(s, 10, 34, 4.6, NAV, GLD); out(s, P + "ua")
    s = Sc(74, 34); joint(s, 9, 17, 6, NAV, GLD); s.put(s.shape([(10, 8), (28, 4), (31, 30), (11, 26)], bump=5), NAV, amb=.44, gain=.6); scroll(s, 30, 17, 68, 17, 9, .34); u, v = s.X - 68, s.Y - 17; r = np.hypot(u * 3, v); s.put((r < 8.6, r * 0), PAPER, amb=.4, det=-.5 * (np.sin(r * 2.4 + np.arctan2(v, u)) > .3), gain=0); tube(s, 27, 17, 31, 17, 12.4, GLD, amb=.48)
    s.put(s.shape([(41, 25), (46, 24), (50, 33), (45, 31), (42, 33.4)], bump=1.6), RED, amb=.5); s.put(s.oval(44, 17, 4, 4), GLD, amb=.55, gain=.62); s.put(s.oval(44, 17, 1.8, 1.8), RED, amb=.6, line=.3); out(s, P + "fa")
    s = Sc(28, 46); joint(s, 13, 8, 5.8, NAV, GLD); s.put(s.shape([(5, 11), (22, 11), (24, 24), (20, 38), (8, 38), (4, 24)], bump=6), NAV, amb=.46, gain=.6); laurel(s, [(9, 34), (10, 24), (15, 14)], 4, 1.7); joint(s, 14, 40, 4.4, NAV, GLD); out(s, P + "th")
    s = Sc(56, 60); s.put(s.shape([(14, 7), (32, 7), (36, 20), (33, 40), (17, 40), (11, 20)], bump=7), NAV, amb=.46, gain=.62); s.put(s.shape([(17, 2), (33, 2), (37, 9), (25, 16), (13, 9)], bump=4), GLD, amb=.5, gain=.6); s.put(s.oval(25, 8, 2.6, 2.6), RED, amb=.55); laurel(s, [(17, 37), (17, 27), (22, 19)], 4, 1.8); s.put(s.lock([(30, 14), (32, 24), (29, 36)], .7, .7), GLD, amb=.6, line=.3)
    for i in range(3): s.put(s.lock([(14, 22 + i * 5), (7, 19 + i * 5), (2, 13 + i * 6)], 2.2, .3), GLD, amb=.5, line=.4)
    s.put(s.shape([(14, 41), (33, 40), (45, 45), (53, 53), (52, 57), (14, 57), (12, 48)], bump=6), NAV, amb=.46, gain=.62); s.put(s.shape([(38, 47), (45, 46), (53.6, 53.6), (52, 57.6), (39, 57.6)], bump=2.6), GLD, amb=.5, gain=.6); s.put(s.lock([(13, 56.6), (52, 56.6)], 1.2, 1.2), GLD, amb=.4, line=.3); tube(s, 24.6, 37, 24.6, 41, 9.6, GLD, amb=.48); out(s, P + "leg")
    s = Sc(80, 78)  # 등: 월계수 날개 (왼쪽이 붙는 곳)
    for pts in ([(9, 47), (24, 53), (40, 60), (54, 66)], [(9, 44), (26, 41), (44, 41), (62, 45)], [(9, 41), (22, 29), (37, 20), (55, 14)]): laurel(s, pts, 3, 4.6)
    s.put(s.oval(10, 44, 7, 7), NAV, amb=.5, gain=.6); s.put(s.oval(10, 44, 4, 4), GLD, amb=.52, gain=.62, line=.4); s.put(s.oval(10, 44, 1.8, 1.8), RED, amb=.6, line=.3); out(s, P + "wing")
# ───────────────────────── 새 기술 그림 (f_*)
def set_fx():
    o = lambda s, n: out(s, "f_" + n)
    s = Sc(64, 18); pencil(s, 3, 9, 61, 9, 7, era=.11, fer=.1, tip=.28); o(s, "pencil")
    s = Sc(22, 10); cone(s, 5, 5, 20, 5, 4, .5); tube(s, 2, 5, 6, 5, 4, FER); o(s, "lead")
    s = Sc(72, 14); ruler(s, 2, 7, 70, 7, 5.4, MINT, 2.4); o(s, "ruler"); s = Sc(72, 14); ruler(s, 2, 7, 70, 7, 5.4, ORG, 2.4); o(s, "ruler2")
    s = Sc(44, 44); square(s, [(8, 36), (8, 4), (41, 36)], .42); o(s, "square")
    s = Sc(92, 48); u, v = s.X - 46, s.Y - 45; R = np.hypot(u, v); an = np.degrees(np.arctan2(-v, u)); m = (v < 0) & (R < 43) & (R > 26) | (v >= -1.5) & (v < 1.4) & (np.abs(u) < 43); q = an / 5; tk = (np.abs(q - np.round(q)) * 5 / 57.3 * R < .32) & (v < -1.5) & (R > np.where(np.round(q) % 2 == 0, 36, 39)); s.put((m, np.minimum(nd.distance_transform_edt(m) / Q, 1.6)), MINT, det=.2 * (np.abs(an - 118) < 6) + .12 * (np.abs(an - 104) < 2) - .62 * tk, amb=.58, gain=.42)
    for a in (30, 60, 90, 120, 150): s.put(s.oval(46 + np.cos(a / 57.3) * 31, 45 - np.sin(a / 57.3) * 31, 1.4, 1.4), ORG, amb=.6, line=.3)
    o(s, "proto")
    s = Sc(56, 36); capart(s, 30, 12, .98); o(s, "cap"); s = Sc(44, 22); scroll(s, 5, 11, 39, 11, 7, .48); s.put(s.shape([(20, 16), (24, 16), (27, 21.4), (23, 20), (19, 21.4)], bump=1.4), RED, amb=.5); o(s, "scroll")
    # 단: 종이비행기, 전차, 낙하산 상자, 모래주머니, 드론
    s = Sc(44, 28); s.put(s.shape([(42, 13), (3, 3), (12, 13)], False, bump=1.6), PAPER, amb=.6, gain=.5); s.put(s.shape([(42, 13), (12, 13), (16, 25)], False, bump=1.6), PAPER, amb=.3, gain=.5); s.put(s.shape([(42, 13), (12, 13), (3, 20)], False, bump=1.6), PAPER, amb=.48, gain=.5); lightline(s, [(9, 6), (24, 9.6)], SKY, .5); o(s, "plane")
    s = Sc(70, 44); tube(s, 38, 15, 67, 13, 3.2, OLIV); tube(s, 62, 13.2, 68, 13, 4.2, SUIT); s.put(s.shape([(18, 21), (21, 8), (38, 6), (46, 12), (47, 21)], bump=5), OLIV, amb=.48, gain=.6); s.put(s.oval(29, 6.4, 6, 3), OLIV, amb=.5); s.put(s.shape([(5, 21), (57, 20), (64, 27), (58, 34), (8, 34), (3, 28)], bump=5), OLIV, amb=.46, gain=.6); s.put(s.shape([(8, 28), (58, 28), (64, 35), (57, 42), (10, 42), (3, 35)], bump=4), SUIT, amb=.4, det=-.2 * (np.sin(s.X * 1.7) > .5))
    for x in (12, 23, 34, 45, 55): s.put(s.oval(x, 35, 4.4, 4.4), FER, amb=.45, gain=.6); s.put(s.oval(x, 35, 1.5, 1.5), SUIT, amb=.4, line=.2)
    a = np.arange(10) * np.pi / 5 - np.pi / 2; s.put(s.shape([(31 + np.cos(t) * (4 if i % 2 == 0 else 1.7), 14.6 + np.sin(t) * (4 if i % 2 == 0 else 1.7)) for i, t in enumerate(a)], False, bump=1), YEL, amb=.7, line=.35); rivet(s, (12, 25), (52, 24)); o(s, "tank")
    s = Sc(48, 60)
    for x in (6, 17, 31, 42): s.put(s.lock([(x, 19), (24 + (x - 24) * .3, 42)], .35, .35), PAPER, amb=.7, line=.25)
    for i, (a, b) in enumerate(((2, 13), (13, 24), (24, 35), (35, 46))): s.put(s.shape([(a, 20), (a + (24 - a) * .32, 8), (24, 2), (b + (24 - b) * .32, 8), (b, 20), ((a + b) / 2, 17.4)], bump=5), RED if i % 2 else PAPER, amb=.5, gain=.6)
    s.put(s.shape([(13, 41), (35, 41), (35, 58), (13, 58)], False, bump=2), BRN, amb=.52, det=-.25 * (np.abs(((s.Y - 41) % 6) - 3) > 2.6)); s.put(s.shape([(21, 45), (27, 45), (27, 54), (21, 54)], False, bump=1), GRN, amb=.6, line=.3); s.put(s.shape([(18, 47.4), (30, 47.4), (30, 51.6), (18, 51.6)], False, bump=1), GRN, amb=.6, line=0); o(s, "crate")
    s = Sc(44, 44)
    for y, xs in ((36, (8, 21, 34)), (25, (14, 29)), (14, (9, 21, 34)), (6, (16, 28))): [s.put(s.shape([(x - 7.4, y), (x - 5, y - 5), (x + 5, y - 5), (x + 7.4, y), (x + 5, y + 5.6), (x - 5, y + 5.6)], bump=5), LWOOD, amb=.42, gain=.6, det=noise(s.X.shape, .8, x) * .16 - .1) for x in xs]
    o(s, "sand")
    s = Sc(44, 26); [s.put(s.oval(x, 5, 10, 1.6), SKY, amb=.7, line=.3) for x in (11, 33)]; [tube(s, x, 5, x, 11, 1.6, SUIT) for x in (11, 33)]; tube(s, 8, 11, 36, 11, 2.2, OLIV); s.put(s.shape([(13, 12), (22, 8), (31, 12), (32, 19), (22, 24), (13, 19)], bump=6), OLIV, amb=.48, gain=.6); s.put(s.oval(25, 16.6, 4, 4), VIS, amb=.3); s.put(s.oval(26, 16, 2, 2), RED, amb=.7, line=0); o(s, "drone")
    # 탄: 골키퍼 장갑, 카드, 호루라기
    s = Sc(50, 50)
    for P, r in (([(30, 26), (40, 14), (45, 8)], 4), ([(26, 22), (32, 10), (34, 4)], 4.2), ([(20, 22), (21, 10), (21, 4)], 4.2), ([(14, 26), (10, 14), (8, 9)], 4)): s.put(s.lock(P, r, r * .95), ORG, amb=.46, gain=.62)
    s.put(s.lock([(33, 34), (42, 28), (47, 23)], 4.4, 4), ORG, amb=.46, gain=.62); s.put(s.shape([(10, 24), (22, 20), (35, 26), (36, 38), (28, 43), (14, 42), (9, 34)], bump=9), ORG, amb=.48, gain=.6); s.put(s.oval(23, 31, 8, 7), WHT, amb=.5, gain=.6, line=.4); tube(s, 14, 45, 31, 45, 3.8, WHT); o(s, "glove")
    for n, p in (("card", RED), ("card2", YEL)): s = Sc(22, 28); s.put(s.shape([(3, 3), (19, 3), (19, 25), (3, 25)], False, bump=1.4), p, amb=.56, gain=.5, det=.16 * (np.abs(((s.X + s.Y) % 24) - 9) < 2.4)); o(s, n)
    s = Sc(44, 30); s.put(s.shape([(4, 6), (30, 6), (30, 13), (22, 13), (4, 13)], False, bump=3), YEL, amb=.5); s.put(s.oval(30, 17, 11.4, 11.4), YEL, amb=.48, gain=.62); s.put(s.oval(30, 17, 5.4, 5.4), SUIT, amb=.3); s.put(s.oval(30, 18.4, 2.6, 2.6), RED, amb=.6); s.put(s.shape([(15, 4.6), (21, 4.6), (20, 10), (16, 10)], False, bump=1), SUIT, amb=.2); o(s, "whistle")
    # 카이: 송판
    for n, P in (("board", [(5, 3), (17, 3), (17, 45), (5, 45)]), ("shard", [(3, 6), (16, 3), (19, 12), (9, 18)])): s = Sc(22, 48 if n == "board" else 21); s.put(s.shape(P, False, bump=2), LWOOD, amb=.5, det=.16 * np.sin(s.X * 2.2 + np.sin(s.Y * .3) * 2)); o(s, n)
    # 진: 종이학, 빛나는 검
    s = Sc(50, 42); s.put(s.shape([(20, 24), (14, 2), (31, 22)], False, bump=1.6), SKY, amb=.5); s.put(s.shape([(18, 24), (2, 13), (13, 28)], False, bump=1.6), SKY, amb=.4); s.put(s.shape([(29, 25), (44, 7), (49, 12), (43, 11.6), (34, 30)], False, bump=1.6), WHT, amb=.52); s.put(s.shape([(11, 26), (24, 20), (36, 27), (24, 34)], False, bump=2), WHT, amb=.56); s.put(s.shape([(18, 25), (29, 3), (32, 25), (25, 31)], False, bump=1.8), WHT, amb=.62, gain=.5); o(s, "origami")
    s = Sc(68, 18); s.put(s.shape([(19, 5.6), (56, 5), (66, 9), (56, 13), (19, 12.4)], False, bump=3), SKY, amb=.6, gain=.6); s.put(s.shape([(20, 8), (55, 8), (62, 9), (55, 10), (20, 10)], False), SKY, amb=.99, line=0, gain=0); tube(s, 3, 9, 16, 9, 2.6, NAV, det=-.25 * (np.sin(s.X * 2.6) > .3)); s.put(s.shape([(15, 2), (19, 1.6), (20.4, 9), (19, 16.4), (15, 16)], bump=2), GLD, amb=.55); s.put(s.oval(3.4, 9, 2.4, 2.8), GLD, amb=.55); o(s, "blade")
    # 유리: 블록, 폭탄, 픽셀 뱀, 저장 깃발
    for n, p in (("blk0", SKY), ("blk1", PUR), ("blk2", GRN), ("blk3", ORG)): s = Sc(22, 22); s.put(s.shape([(2, 2), (20, 2), (20, 20), (2, 20)], False, bump=4), p, amb=.5, gain=.9); s.put(s.shape([(7, 7), (15, 7), (15, 15), (7, 15)], False, bump=1), p, amb=.72, line=0, gain=.3); o(s, n)
    s = Sc(34, 38); s.put(s.lock([(17, 12), (19, 5), (25, 4)], 1, 1), PAPER, amb=.6); s.put(s.oval(26, 4.4, 3, 3), ORG, amb=.8, line=.4); s.put(s.shape([(13, 8), (21, 8), (21, 14), (13, 14)], False, bump=1.4), FER, amb=.5); s.put(s.oval(17, 24, 12.6, 12.6), SUIT, amb=.4, gain=.7); s.put(s.oval(12, 19, 2.6, 2), WHT, amb=.9, line=0); o(s, "bomb")
    s = Sc(44, 36); s.put(s.shape([(4, 6), (30, 4), (42, 14), (41, 25), (28, 32), (4, 30)], bump=9), PUR, amb=.48, gain=.62, det=.14 * ((np.floor(s.X / 3) + np.floor(s.Y / 3)) % 2) - .07); s.put(s.shape([(24, 24), (41, 21), (40, 26), (28, 30)], bump=1.4), PINK, amb=.4); [s.put(s.shape([(x, 22.4), (x + 4, 22), (x + 2, 27)], False, bump=1), WHT, amb=.7, line=.3) for x in (28, 35)]; s.put(s.oval(27, 13, 4.4, 4.6), WHT, amb=.7); s.put(s.oval(28.4, 13.4, 2, 2.6), VIS, amb=.1, line=0); [s.put(s.shape([(x, 7), (x + 4, 7), (x - 1, 0.8)], False, bump=1.4), YEL, amb=.55) for x in (9, 17)]; o(s, "snake")
    s = Sc(20, 20); s.put(s.oval(10, 10, 8, 8), PUR, amb=.48, gain=.62, det=.14 * ((np.floor(s.X / 3) + np.floor(s.Y / 3)) % 2) - .07); o(s, "snakeb")
    s = Sc(34, 52); tube(s, 8, 6, 8, 50, 1.6, FER); s.put(s.oval(8, 5, 2.8, 2.8), YEL, amb=.6); s.put(s.shape([(9.6, 8), (31, 11), (26, 17), (31, 24), (9.6, 26)], False, bump=2.4), GRN, amb=.52, gain=.6); s.put(s.lock([(14, 17), (17, 20), (23, 13.6)], 1, 1), WHT, amb=.95, line=0); o(s, "saveflag")
    # 강: 왕주먹, 종, 황소 뿔 투구
    s = Sc(56, 44); tube(s, 3, 23, 16, 23, 10, FER, det=-.25 * (np.sin(s.X * 1.8) > .3)); s.put(s.shape([(14, 12), (26, 5), (46, 5), (53, 14), (53, 32), (45, 40), (26, 40), (14, 34)], bump=11), RED, amb=.46, gain=.62)
    for y in (13, 22, 31): s.put(s.lock([(43, y), (50, y)], 4.6, 4.6), RED, amb=.5, gain=.6, line=.5)
    s.put(s.lock([(27, 31), (36, 27), (42, 27)], 5, 4.6), RED, amb=.56, gain=.6); s.put(s.shape([(20, 14), (32, 10), (34, 17), (22, 21)], bump=2), RED, amb=.8, line=0, gain=.3); o(s, "fist")
    s = Sc(64, 70); s.put(s.oval(32, 7, 6, 6), GLD, amb=.5); s.put(s.oval(32, 7, 2.6, 2.6), VIS, amb=0); s.put(s.oval(32, 60, 6.6, 7), GLD, amb=.36, gain=.7); s.put(s.shape([(27, 11), (37, 11), (47, 20), (50, 42), (60, 56), (4, 56), (14, 42), (17, 20)], bump=16), GLD, amb=.46, gain=.62); tube(s, 6, 56, 58, 56, 4, GLD, amb=.44); s.put(s.lock([(16, 40), (32, 42), (48, 40)], .8, .8), RED, amb=.4, line=.3); s.put(s.lock([(18, 24), (32, 26), (46, 24)], .8, .8), RED, amb=.4, line=.3); o(s, "bell")
    s = Sc(56, 44); [s.put(s.lock(P, 5, .5), PAPER, amb=.56, det=-.14 * (np.sin(s.X * 1.6) > .7)) for P in ([(24, 14), (34, 4), (52, 5)], [(22, 32), (34, 41), (52, 38)])]; s.put(s.shape([(4, 12), (22, 6), (36, 12), (40, 22), (36, 33), (22, 38), (4, 33)], bump=10), RED, amb=.46, gain=.62); s.put(s.shape([(24, 15), (36, 18), (34, 22), (24, 21)], bump=1.4), YEL, amb=.8); o(s, "bull")
    # 하루: 비눗방울, 마이크, 풍선, 사탕, 꽃
    s = Sc(30, 30); r = np.hypot(s.X - 15, s.Y - 15); m = r < 13; s.a[m] = (150, 226, 255, 70); s.a[(r < 13) & (r > 10.6)] = (190, 240, 255, 170); s.a[(r < 13) & (r > 12)] = (255, 255, 255, 235); an = np.arctan2(s.Y - 15, s.X - 15); s.a[(np.abs(r - 11) < 1.1) & (np.abs(an - .8) < .6)] = (255, 170, 220, 210); s.a[np.hypot(s.X - 10.4, (s.Y - 9.6) * 1.3) < 2.7] = (255, 255, 255, 250); save(s, "f_bubble")
    s = Sc(50, 24); tube(s, 3, 12, 30, 12, 4.6, PINK, det=-.1 * (np.abs(((s.X + s.Y) % 7) - 3) < 1)); tube(s, 28, 12, 33, 12, 6.4, GLD); s.put(s.oval(39, 12, 9.6, 9.6), FER, amb=.48, gain=.66, det=-.2 * ((np.sin((s.X + s.Y) * 2.4) > .5) | (np.sin((s.X - s.Y) * 2.4) > .5))); o(s, "mic")
    for n, p in (("ball0", RED), ("ball1", SKY), ("ball2", YEL)): s = Sc(30, 52); s.put(s.lock([(15, 34), (13, 42), (16, 50)], .35, .35), PAPER, amb=.7, line=.2); s.put(s.shape([(12, 34), (18, 34), (15, 31)], False, bump=1), p, amb=.5); s.put(s.shape([(15, 3), (26, 9), (27, 20), (15, 32), (3, 20), (4, 9)], bump=12), p, amb=.5, gain=.62); s.put(s.oval(10, 11, 2.6, 3.8), WHT, amb=.95, line=0, gain=0); o(s, n)
    for n, p in (("candy0", PINK), ("candy1", MINT), ("candy2", PUR)): s = Sc(40, 24); [s.put(s.shape(P, False, bump=1.6), p, amb=.56, det=-.2 * (np.sin(s.Y * 2) > .4)) for P in ([(12, 12), (2, 4), (4, 12), (2, 20)], [(28, 12), (38, 4), (36, 12), (38, 20)])]; an = np.arctan2(s.Y - 12, s.X - 20); s.put(s.oval(20, 12, 9.6, 9.6), p, amb=.5, gain=.6, det=.3 * (np.sin(an * 4 + np.hypot(s.X - 20, s.Y - 12) * .5) > .1)); o(s, n)
    for n, p in (("flow0", PINK), ("flow1", SKY), ("flow2", YEL)):
        s = Sc(36, 48); s.put(s.lock([(18, 20), (17, 34), (18, 47)], 1.4, 1.6), GRN, amb=.5); [s.put(s.lock([(18, 42), (18 + d * 7, 36), (18 + d * 13, 35)], 1.2, .4, mid=3.2), GRN, amb=.52) for d in (-1, 1)]
        for i in range(5): t = i * 2 * np.pi / 5 - np.pi / 2; s.put(s.oval(18 + np.cos(t) * 9, 17 + np.sin(t) * 9, 7, 7), p, amb=.52, gain=.6)
        s.put(s.oval(18, 17, 5.4, 5.4), YEL if p is not YEL else BRN, amb=.55, gain=.6); o(s, n)
if __name__ == "__main__":
    for n in only or ("pencil", "ruler", "grad", "fx"): globals()[{"pencil": "set_pencil", "ruler": "set_ruler", "grad": "set_grad", "fx": "set_fx"}[n]]()
