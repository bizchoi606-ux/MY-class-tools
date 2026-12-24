#!/usr/bin/env python3
"""src 폴더의 조각들을 모아 한 파일짜리 게임 index.html을 만들어요: python3 build.py"""
import base64, json, pathlib
d = pathlib.Path(__file__).parent; s = d / "src"
js = "\n".join(p.read_text("utf-8").rstrip() for p in sorted(s.glob("*.js")))
art = {p.stem: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode() for p in sorted((d / "art").glob("*.webp"))}
js = js.replace("/*ART*/{}/*ART*/", json.dumps(art)).replace("/*SPR*/{}/*SPR*/", (d / "art" / "sprites.json").read_text())
html = s.joinpath("shell.html").read_text("utf-8").replace("/*CSS*/", s.joinpath("style.css").read_text("utf-8").rstrip()).replace("/*JS*/", js)
glyphs = lambda h: h.replace('/*GLYPHS*/"가"/*GLYPHS*/', json.dumps("".join(sorted({c for c in h if "가" <= c <= "힣"})), ensure_ascii=False))  # 쓰는 글자를 미리 받아 와요
d.joinpath("index.html").write_text(html := glyphs(html), "utf-8"); print("index.html", len(html.encode()), "bytes")
cast = d / "cast.local.json"  # 진짜 이름은 깃허브에 올리지 않는 이 파일에만 있어요
if cast.exists():
    mine = html.replace("/*CAST*/null/*CAST*/", json.dumps(json.loads(cast.read_text("utf-8")), ensure_ascii=False)); assert mine != html
    mine = glyphs(mine.replace(html.split("document.fonts.load('24px \"Do Hyeon\"', ")[1].split(")")[0], '/*GLYPHS*/"가"/*GLYPHS*/'))
    d.joinpath("index.local.html").write_text(mine, "utf-8"); print("index.local.html", len(mine.encode()), "bytes")
    head = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}body{margin:0}</style></head><body>\n'
    about = '\n<meta name="claude:search" content="Original side-scrolling run-and-gun action game with seven selectable robot heroes, eight themed bosses and a final boss. The player runs, jumps, climbs walls, charges shots and earns a new power from each boss. Dark night-sky pixel look, on-screen buttons for phones and keyboard or gamepad on computers. Also described as a robot platformer or boss-rush arcade game.">'
    i = mine.index("</title>") + 8; i0 = mine.index("<title>")
    d.joinpath("pub.local.html").write_text(head + mine[i0:i] + about + mine[:i0] + mine[i:] + "\n</body></html>\n", "utf-8")  # 링크로 올리는 파일
