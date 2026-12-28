#!/usr/bin/env python3
"""src 폴더의 조각을 모아 한 파일짜리 index.html을 만들어요: python3 build.py
글꼴은 쓰는 글자만 받아 fonts/에 두고 파일 안에 넣어서, 인터넷 없이도 열려요. 글자가 바뀌면 다시 받아요."""
import base64, hashlib, pathlib, re, urllib.parse, urllib.request
d = pathlib.Path(__file__).parent; s = d / "src"
js = "\n".join(p.read_text("utf-8").rstrip() for p in sorted(s.glob("*.js")))
html = s.joinpath("shell.html").read_text("utf-8"); css = s.joinpath("style.css").read_text("utf-8")
chars = "".join(sorted({c for c in js + html if "가" <= c <= "힣"})) + "".join(map(chr, range(32, 127))) + "·‘’←→↑↓▲∞ㆍ"
def font(name, text, n=400):
    """글자가 많으면 글꼴 서버가 통째로 못 주기 때문에 n자씩 나누어 받아요"""
    get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 AppleWebKit/537.36 Chrome/120.0 Safari/537.36"})).read()
    out, keep, key = [], set(), name.replace(" ", "")
    for part in (text[i:i + n] for i in range(0, len(text), n)):
        f = d / "fonts" / f"{key}-{hashlib.sha1(part.encode()).hexdigest()[:8]}.woff2"; keep.add(f)
        if not f.exists():
            c = get("https://fonts.googleapis.com/css2?family=" + name.replace(" ", "+") + "&text=" + urllib.parse.quote(part)).decode()
            assert c.count("@font-face") == 1, "글꼴을 한 조각으로 받지 못했어요"
            f.write_bytes(get(re.search(r"url\((.*?)\)", c)[1]))
        rng = ",".join(f"U+{ord(ch):X}" for ch in part)
        out.append(f"@font-face{{font-family:'{name}';src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()}) format('woff2');unicode-range:{rng}}}")
    for old in set(f.parent.glob(key + "-*")) - keep: old.unlink()
    return "\n".join(out)
fonts = font("Do Hyeon", chars) + "\n" + font("East Sea Dokdo", chars) + "\n" + font("Black Han Sans", "영웅회전")
out = html.replace("/*CSS*/", css.replace("/*FONTS*/", fonts)).replace("/*JS*/", js)
d.joinpath("index.html").write_text(out, "utf-8"); print("index.html", len(out.encode()), "bytes")
