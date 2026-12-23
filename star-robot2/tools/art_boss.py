"""대빵 그림 한 장씩을 b_이름_0 으로 줄여 넣어요 (오른쪽을 보게 뒤집어요)"""
import json, pathlib
from PIL import Image
D = pathlib.Path(__file__).parent.parent; A = D / "art"; I = D.parent / "star-robot" / "part2" / "img"; f = A / "sprites.json"
S = json.loads(f.read_text()) if f.exists() else {}
for src, dst, cx in [("kor", "crane", .5), ("eng", "parrot", .5), ("math", "spider", .5), ("soc", "turtle", .5), ("sci", "chameleon", .5), ("moral", "deer", .5), ("prac", "raccoon", .5), ("art", "peacock", .5), ("pe", "kangaroo", .5), ("music", "whale", .46)]:
    if (A / f"b_{dst}_3.webp").exists(): continue
    im = Image.open(I / f"{src}.webp").convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 30)).getbbox()).transpose(Image.FLIP_LEFT_RIGHT)
    h = 340; im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); im.save(A / f"b_{dst}_0.webp", quality=82, method=6); S[f"b_{dst}_0"] = [im.width, h, round(1 - cx, 3)]
f.write_text(json.dumps(S, separators=(",", ":")))
