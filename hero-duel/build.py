#!/usr/bin/env python3
"""src 폴더의 조각을 모아 한 파일짜리 index.html을 만들어요: python3 build.py
글꼴은 쓰는 글자만 받아 fonts/에 두고 파일 안에 넣어서, 인터넷 없이도 열려요. 글자가 바뀌면 다시 받아요."""
import base64, hashlib, pathlib, re, urllib.parse, urllib.request
d = pathlib.Path(__file__).parent; s = d / "src"
js = "\n".join(p.read_text("utf-8").rstrip() for p in sorted(s.glob("*.js")))
html = s.joinpath("shell.html").read_text("utf-8"); css = s.joinpath("style.css").read_text("utf-8")
chars = "".join(sorted({c for c in js + html if "가" <= c <= "힣"})) + "".join(map(chr, range(32, 127))) + "·‘’←→↑↓▲∞ㆍ"
def font(name, text):
    f = d / "fonts" / f"{name.replace(' ', '')}-{hashlib.sha1(text.encode()).hexdigest()[:8]}.woff2"
    if not f.exists():
        get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 AppleWebKit/537.36 Chrome/120.0 Safari/537.36"})).read()
        c = get("https://fonts.googleapis.com/css2?family=" + name.replace(" ", "+") + "&text=" + urllib.parse.quote(text)).decode()
        data = get(re.search(r"url\((.*?)\)", c)[1])
        for old in f.parent.glob(name.replace(" ", "") + "-*"): old.unlink()
        f.write_bytes(data)
    return f"@font-face{{font-family:'{name}';src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()}) format('woff2')}}"
fonts = font("Do Hyeon", chars) + "\n" + font("East Sea Dokdo", chars)
out = html.replace("/*CSS*/", css.replace("/*FONTS*/", fonts)).replace("/*JS*/", js)
d.joinpath("index.html").write_text(out, "utf-8"); print("index.html", len(out.encode()), "bytes")
