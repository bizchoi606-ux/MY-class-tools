"""배포용 파일과 체험판을 만듭니다. 실행: python3 build.py"""
from pathlib import Path
R = Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
code = rd("src/Code.gs")
page = rd("src/shell.html").replace("/*CSS*/", rd("src/style.css")).replace("/*JS*/", rd("src/sprites.js") + "\n" + rd("src/app.js"))
out = R / "배포용"; out.mkdir(exist_ok=True)
index = page.replace("<!--HEAD-->\n", "").replace("<!--TOP-->\n", "").replace("<!--DEMO-->\n", "")
(out / "Code.gs").write_text(code, encoding="utf-8")
(out / "Index.html").write_text(index, encoding="utf-8")
names = "SpreadsheetApp,PropertiesService,CacheService,LockService,HtmlService,Utilities"
exports = "api,setup_,savePhoto_,rows_,add_,touch_,set_,flush_,uid_,shift_,today_,monday_,periodKey_,JOBS,STATS,reset(){MEMO={}}"
demo = "<script>\n{\n" + rd("demo/shim.js") + rd("demo/photos.js") + rd("demo/seed.js") + f"""
const gas = makeGas();
const G = (function ({names}) {{
{code}
return {{ {exports} }};
}})(gas.SpreadsheetApp, gas.PropertiesService, gas.CacheService, gas.LockService, gas.HtmlService, gas.Utilities);
seedDemo(G); window.DEMO_API = G.api;
}}
</script>
"""
meta = '<meta name="claude:search" content="도트 판타지 마을 모양의 초등 학급 홈페이지 체험판입니다. 학생은 캐릭터를 꾸미고 퀘스트로 경험치와 골드를 모으고 담벼락에 사진, 글, 링크를 붙여 댓글을 나누며, 배움 기록을 나누고 저금, 목표 저축, 투자로 경제를 배우며 배지를 모읍니다. 선생님은 알림장, 보상, 상점과 물가, 의견함, 모둠 짜기, 학급 보스전을 관리합니다. 학급 경영 RPG, 게이미피케이션, 보상 제도 도구입니다.">\n'
bar = '<div id="demo"><b>체험판</b><span>가상 학급이며 시세도 지어낸 값입니다. 새로고침하면 처음으로 돌아갑니다.</span><button class="sm" data-d="3">학생으로 보기</button><button class="sm" data-d="12">새 학생으로 시작</button><button class="sm" data-d="T">선생님으로 보기</button></div>\n'
css = "#demo{background:var(--ink);color:#fff;padding:8px max(16px,calc(50% - 584px));display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-family:var(--px);font-size:15px}#demo span{flex:1 1 220px}#demo button{color:var(--ink)}\n</style>"
js = """
document.querySelector('#demo').addEventListener('click', async e => { const d = e.target.dataset.d; if (!d) return; document.querySelectorAll('dialog[open]').forEach(x => x.close()); await GUILD.out(); d === 'T' ? GUILD.signIn('loginT', { pass: 'demo-teacher' }) : GUILD.signIn('login', { no: +d, pin: '0000' }); });
GUILD.signIn('login', { no: 3, pin: '0000' });
}
</script>
</body>"""
d = page.replace("<!--HEAD-->\n", meta).replace("<!--TOP-->\n", bar).replace("<!--DEMO-->\n", demo).replace("<title>우리 반 모험가 길드</title>", "<title>모험가 길드 체험판</title>").replace("</style>", css, 1)
i = d.rindex("}\n</script>\n</body>"); d = d[:i] + js.lstrip("\n") + d[i + len("}\n</script>\n</body>"):]
(R / "체험판.html").write_text(d, encoding="utf-8")
import json
g = rd("demo/guide.html").replace("/*CSS*/", rd("src/style.css")).replace("/*SPRITES*/", rd("src/sprites.js")).replace("/*CODES*/", json.dumps([code, index], ensure_ascii=False).replace("<", "\\u003c"))
(R / "설치안내.html").write_text(g, encoding="utf-8")
print("Index.html", len(index.encode()) // 1024, "KB / 체험판", len(d.encode()) // 1024, "KB")
