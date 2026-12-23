#!/usr/bin/env python3
"""식세븐즈 2 만들기: python3 build.py
1편(../star-robot/src)의 엔진에 patches.py의 고침표를 적용하고, src의 새 조각을 이름 순서대로 끼워 넣어 index.html 한 파일로 만들어요."""
import base64, json, pathlib
from patches import P
d = pathlib.Path(__file__).parent; one = d.parent / "star-robot"
src = {p.name: p.read_text("utf-8") for p in (one / "src").iterdir()}
for f, old, new, *n in P:
    c = src[f].count(old); assert c == (n[0] if n else 1), f"{f}: {c}번 나와요 → {old[:80]}"; src[f] = src[f].replace(old, new)
for p in (d / "src").iterdir(): src[p.name] = p.read_text("utf-8")
js = "\n".join(src[k].rstrip() for k in sorted(src) if k.endswith(".js"))
skip = lambda n: n.startswith(("bg_", "nr_", "tx_")) or n.startswith("b_") and not n.startswith(("b_emperor", "b_core"))  # 1편의 섬 배경과 여덟 대빵은 빼요
files = {p.stem: p for p in sorted((one / "art").glob("*.webp")) if not skip(p.stem)} | {p.stem: p for p in sorted((d / "art").glob("*.webp"))}
art = {k: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode() for k, p in files.items()}
spr = json.loads((one / "art/sprites.json").read_text()) | json.loads((d / "art/sprites.json").read_text())
js = js.replace("/*ART*/{}/*ART*/", json.dumps(art)).replace("/*SPR*/{}/*SPR*/", json.dumps({k: v for k, v in spr.items() if k in art}, separators=(",", ":")))
html = src["shell.html"].replace("/*CSS*/", src["style.css"].rstrip()).replace("/*JS*/", js); G = '/*GLYPHS*/"가"/*GLYPHS*/'
glyphs = lambda h: h.replace(G, json.dumps("".join(sorted({c for c in h if "가" <= c <= "힣"})), ensure_ascii=False))
(d / "index.html").write_text(glyphs(html), "utf-8"); print("index.html", (d / "index.html").stat().st_size, "bytes")
cast = one / "cast.local.json"  # 진짜 이름은 깃허브에 올리지 않는 1편 폴더의 이 파일에만 있어요
if cast.exists():
    mine = html.replace("/*CAST*/null/*CAST*/", json.dumps(json.loads(cast.read_text("utf-8")), ensure_ascii=False)); assert mine != html
    (d / "index.local.html").write_text(glyphs(mine), "utf-8"); print("index.local.html", (d / "index.local.html").stat().st_size, "bytes")
    head = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}body{margin:0}</style></head><body>\n'
    about = '\n<meta name="claude:search" content="Original side-scrolling run-and-gun action game, part two of a series. Seven selectable robot heroes set out for ten school-subject islands to win back a stolen timetable; seven islands (Korean, English, math, social studies, science, ethics, music) are playable, each with its own platform rules, boss and skill, plus sixth-grade quiz questions. Night-sky pixel look, touch buttons for phones and keyboard or gamepad on computers.">'
    page = glyphs(mine); i = page.index("</title>") + 8; i0 = page.index("<title>")
    (d / "pub.local.html").write_text(head + page[i0:i] + about + page[:i0] + page[i:] + "\n</body></html>\n", "utf-8")  # 링크로 올리는 파일
