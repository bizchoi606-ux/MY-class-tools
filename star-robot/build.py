#!/usr/bin/env python3
"""src 폴더의 조각들을 모아 한 파일짜리 게임 index.html을 만들어요: python3 build.py"""
import base64, json, pathlib
d = pathlib.Path(__file__).parent; s = d / "src"
js = "\n".join(p.read_text("utf-8").rstrip() for p in sorted(s.glob("*.js")))
art = {p.stem: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode() for p in sorted((d / "art").glob("*.webp"))}
js = js.replace("/*ART*/{}/*ART*/", json.dumps(art)).replace("/*SPR*/{}/*SPR*/", (d / "art" / "sprites.json").read_text())
html = s.joinpath("shell.html").read_text("utf-8").replace("/*CSS*/", s.joinpath("style.css").read_text("utf-8").rstrip()).replace("/*JS*/", js)
d.joinpath("index.html").write_text(html, "utf-8"); print("index.html", len(html.encode()), "bytes")
cast = d / "cast.local.json"  # 진짜 이름은 깃허브에 올리지 않는 이 파일에만 있어요
if cast.exists():
    mine = html.replace("/*CAST*/null/*CAST*/", json.dumps(json.loads(cast.read_text("utf-8")), ensure_ascii=False)); assert mine != html
    d.joinpath("index.local.html").write_text(mine, "utf-8"); print("index.local.html", len(mine.encode()), "bytes")
