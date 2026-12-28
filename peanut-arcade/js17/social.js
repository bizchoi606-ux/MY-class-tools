"use strict";
/* ───── 사회 ───── 지도 자료는 korea.js */
game({id: "kmap", kind: 11, name: "우리나라 지도 찾기", how: "시와 도 열여섯 곳을 지도에서 찾아 눌러요. 틀리면 3초가 더해져요. 빨리 다 찾을수록 좋은 기록이에요.", keys: "마우스로 눌러요", low: true, levels: ["4학년 이름으로 찾기", "5학년 길잡이 말로 찾기"], fmt: v => (v / 1000).toFixed(1) + "초", size: () => [360, 540],
  icon(c) { box(c, 0, 0, 96, 56, "#8fd9f2"); c.save(); c.translate(30, 1); c.scale(.112, .112); ORDER.forEach(i => { const k = KOREA[i]; c.fillStyle = MAPC[i]; c.strokeStyle = INK; c.lineWidth = 6; k[4].slice(0, 2).forEach(r => { land(c, r); c.fill(); c.stroke(); }); }); c.restore(); box(c, 61, 6, 28, 18, PAPER, 2); txt(c, "독도", 75, 15.5, 9); },
  start(A) {
    const OX = 14, OY = 62, miss = [], Q = KOREA.map((_, i) => i).sort(() => Math.random() - .5), found = new Set(); let at = 0, t = 0, T = 0, tries = 0, say = "", st = 0, done = false, bad = -1; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(`${done ? 16 : at + 1} / 16`, t.toFixed(1) + "초"), INS = [272, 128, 78, 62]; show();
    const P = KOREA.map(k => { const p = new Path2D(); k[4].forEach(r => { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); p.closePath(); }); return p; }), px = document.createElement("canvas").getContext("2d");
    /* 작은 곳부터 살피고, 좁은 시는 조금 비껴 눌러도 알아본다 */
    const small = [5, 6, 0, 13, 11, 1, 12], find = (x, y) => { if (inBox(INS, x, y)) return 10; const a = x - OX, b = y - OY, f = KOREA.findIndex((_, i) => small.includes(i) && px.isPointInPath(P[i], a, b)); if (f >= 0) return f; const g = KOREA.findIndex((_, i) => px.isPointInPath(P[i], a, b)); const near = small.map(i => [Math.hypot(KOREA[i][3][0] - a, KOREA[i][3][1] - b), i]).sort((p, q) => p[0] - q[0])[0]; if (near[0] < 15 && Q[at] === near[1]) return near[1]; if (g >= 0) return g; let m = 22, r = -1; KOREA.forEach((k, i) => k[4].forEach(s => { for (let j = 0; j < s.length; j += 2) { const d = Math.hypot(s[j] - a, s[j + 1] - b); if (d < m) { m = d; r = i; } } })); return r; };
    return {
      update(dt) { T += dt; st -= dt; if (st < 0) bad = -1; if (!done) { t += dt; show(); } },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#8fd9f2"); for (let i = 0; i < 9; i++) { c.fillStyle = "#a9e4f7"; c.fillRect((i * 83 + T * 4) % 380 - 20, 70 + i * 52, 26, 4); } txt(c, "동해", 318, 252, 15, "#2374b4"); txt(c, "황해", 30, 236, 15, "#2374b4"); txt(c, "남해", 236, 470, 15, "#2374b4"); const q = KOREA[Q[at]];
        c.save(); c.translate(OX, OY); c.lineJoin = "round"; ORDER.forEach(i => { c.fillStyle = found.has(i) ? "#ffd23f" : i === bad ? "#ff8a80" : tries > 1 && i === Q[at] && !done && T * 3 % 1 < .55 ? "#fff" : MAPC[i]; c.strokeStyle = INK; c.lineWidth = small.includes(i) ? 1.6 : 1.8; c.fill(P[i]); c.stroke(P[i]); }); KOREA.forEach((k, i) => { if (found.has(i) || i === bad) { const [x, y] = LBL[i] || k[3]; txt(c, k[0], x, y, small.includes(i) ? 11 : 14, INK, "#fff8e7"); } }); c.restore();
        const g = found.has(10); box(c, ...INS, g ? "#ffe884" : "#c6eefb", 2.5); c.fillStyle = g ? "#ffd23f" : bad === 10 ? "#ff8a80" : MAPC[10]; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.ellipse(292, 151, 9, 7, 0, 0, 7); c.fill(); c.stroke(); [[327, 160, 4], [334, 162, 3]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }); txt(c, "울릉도", 293, 176, 11); txt(c, "독도", 330, 176, 11);
        box(c, 10, 8, 340, 48, PAPER, 4); if (done) txt(c, "모두 찾았어요!", 180, 33, 22); else A.lv ? wrap(c, q[2], 180, 33, 320, q[2].length > 21 ? 15 : 18) : fitTxt(c, q[1], 180, 33, 310, 25); if (say) txt(c, say, 180, 526, 15, INK, "#fff8e7");
      },
      down(x, y) { if (done || y < 58) return; const i = find(x, y); if (i < 0 || found.has(i) && i !== Q[at]) return; const k = KOREA[Q[at]]; if (i === Q[at]) { found.add(i); if (!tries) A.stat.ok++; tries = 0; say = `${k[1]}: ${k[2]}`.length > 30 ? k[1] : `${k[1]}`; sfx.good(); fx.burst(x, y, "#ffd23f", 14); at++; if (at >= 16) { done = true; at = 15; sfx.great(); A.end(Math.round(t * 1000), miss.length ? `다시 볼 곳: ${miss.join(", ")}` : "한 번도 틀리지 않았어요!"); } show(); } else { t += 3; if (!tries++) { A.stat.no++; miss.push(k[0]); } bad = i; st = .9; say = `거기는 ${KOREA[i][0]}${josa(KOREA[i][0], "이에요", "예요").slice(KOREA[i][0].length)}${tries > 1 ? ". 반짝이는 곳을 눌러요" : ""}`; sfx.bad(); fx.shake(5); fx.pop("+3초", x, y - 16, "#ff5a4e", 22); } }
    };
  }});
/* 맞닿은 곳끼리 색이 다르게. 작은 시는 도 위에 덮어 그리도록 나중에 */
const [mG, mO, mV, mM, mP, mC] = ["#a7dd8f", "#ffbf94", "#d9c4f7", "#bfe9d6", "#ffcfe0", "#fff3cf"], MAPC = [mO, mG, mV, mM, mC, mO, mM, mP, mO, mG, mP, mC, mO, mG, mV, mO], ORDER = [2, 3, 4, 7, 8, 9, 10, 14, 15, 5, 6, 0, 1, 11, 12, 13], LBL = {7: [72, 196], 0: [101, 98], 1: [66, 118], 2: [128, 128], 5: [112, 183], 13: [252, 318]};
function land(c, r) { c.beginPath(); c.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) c.lineTo(r[i], r[i + 1]); c.closePath(); }

/* 때|일|덧붙일 말. 때는 줄 세우는 데 쓰는 해(기원전은 −) */
const PAST = [`-2333|고조선 건국|기원전 2333년으로 전해져요
-108|고조선 멸망|기원전 108년
612|을지문덕의 살수대첩|612년, 고구려
660|백제 멸망|660년
676|신라의 삼국 통일|676년
698|대조영의 발해 건국|698년
828|장보고의 청해진 설치|828년, 통일 신라
918|왕건의 고려 건국|918년
936|고려의 후삼국 통일|936년
993|서희의 외교 담판|993년, 고려
1019|강감찬의 귀주대첩|1019년, 고려
1231|몽골의 첫 침입|1231년, 고려
1251|팔만대장경 완성|1251년, 고려
1377|직지심체요절 인쇄|1377년, 고려`, `1392|이성계의 조선 건국|1392년
1446|훈민정음 반포|1446년, 세종
1485|경국대전 완성|1485년, 성종
1592|임진왜란 시작|1592년
1597|이순신의 명량대첩|1597년
1636|병자호란|1636년
1796|수원 화성 완성|1796년, 정조
1861|김정호의 대동여지도|1861년
1876|강화도 조약|1876년
1884|갑신정변|1884년
1894|동학 농민 운동|1894년
1897|대한 제국 선포|1897년`, `1905|을사늑약|1905년
1909|안중근의 하얼빈 의거|1909년
1910|국권을 빼앗김|1910년
1919|3·1 운동|1919년
1920|청산리 대첩|1920년
1932|윤봉길의 훙커우 공원 의거|1932년
1940|한국광복군 창설|1940년
1945|8·15 광복|1945년
1948|대한민국 정부 수립|1948년
1950|6·25 전쟁 시작|1950년
1953|정전 협정|1953년`, `1960|4·19 혁명|1960년
1962|경제 개발 5개년 계획 시작|1962년
1970|경부 고속 국도 개통|1970년
1972|7·4 남북 공동 성명|1972년
1980|5·18 민주화 운동|1980년
1987|6월 민주 항쟁|1987년
1988|서울 올림픽|1988년
1991|남북한 국제 연합 동시 가입|1991년
2000|첫 남북 정상 회담|2000년
2002|한일 월드컵|2002년
2004|고속 철도(KTX) 개통|2004년
2018|평창 동계 올림픽|2018년`].map(s => s.split("\n").map(r => { const p = r.split("|"); return [+p[0], p[1], p[2]]; }));
game({id: "history", kind: 11, name: "역사 순서 기차", how: "먼저 일어난 일부터 차례대로 눌러요. 맞히면 언제였는지 알려 줘요. 틀리면 3초가 줄어요. 100초예요.", keys: "1부터 5까지", levels: ["5학년 고조선~고려", "5학년 조선", "5학년 독립운동과 6·25 전쟁", "6학년 민주화와 산업화"], fmt: v => v + "판", size: () => [360, 500],
  icon(c) { box(c, 0, 0, 96, 56, "#ffc55c"); box(c, 0, 42, 96, 4, "#7a2430"); [["1", "#a7dd8f"], ["2", "#ff8a6b"], ["3", "#c9a7f5"]].forEach(([s, k], i) => { box(c, 6 + i * 29, 16, 26, 22, k, 2); txt(c, s, 19 + i * 29, 27.5, 14); disc(c, 12 + i * 29, 41, 4, INK); disc(c, 26 + i * 29, 41, 4, INK); }); },
  start(A) { const L = PAST[A.lv]; let seen = []; return lineup(A, {time: 100, bg: "#ffc55c", make(n) { const k = n < 2 ? 3 : n < 5 ? 4 : 5; let s; for (let i = 0; i < 60; i++) { s = [...L].sort(() => Math.random() - .5).slice(0, k).sort((a, b) => a[0] - b[0]); const id = s.map(q => q[0]).join(); if (!seen.includes(id) && s.every((q, j) => !j || q[0] - s[j - 1][0] > (n < 3 ? 6 : 0))) { seen.push(id); break; } } return {title: "먼저 일어난 일부터 눌러요", items: s.map(q => [q[1], q[2]]), miss: s.map(q => q[1]).join(" → ")}; }}); }});

/* 나라|수도 */
const CAPS = [`대한민국|서울
일본|도쿄
중국|베이징
몽골|울란바토르
베트남|하노이
태국|방콕
라오스|비엔티안
캄보디아|프놈펜
필리핀|마닐라
말레이시아|쿠알라룸푸르
인도|뉴델리
네팔|카트만두
사우디아라비아|리야드
이란|테헤란
이라크|바그다드
튀르키예|앙카라
우즈베키스탄|타슈켄트
카자흐스탄|아스타나
방글라데시|다카
파키스탄|이슬라마바드`, `미국|워싱턴 디시
캐나다|오타와
멕시코|멕시코시티
브라질|브라질리아
아르헨티나|부에노스아이레스
페루|리마
칠레|산티아고
영국|런던
프랑스|파리
독일|베를린
이탈리아|로마
스페인|마드리드
포르투갈|리스본
그리스|아테네
러시아|모스크바
스위스|베른
오스트리아|빈
네덜란드|암스테르담
스웨덴|스톡홀름
노르웨이|오슬로
핀란드|헬싱키
폴란드|바르샤바
이집트|카이로
케냐|나이로비
에티오피아|아디스아바바
모로코|라바트
오스트레일리아|캔버라
뉴질랜드|웰링턴`, `일본|아시아
인도|아시아
베트남|아시아
몽골|아시아
사우디아라비아|아시아
네팔|아시아
영국|유럽
프랑스|유럽
독일|유럽
이탈리아|유럽
스페인|유럽
스웨덴|유럽
그리스|유럽
이집트|아프리카
케냐|아프리카
에티오피아|아프리카
가나|아프리카
모로코|아프리카
나이지리아|아프리카
남아프리카 공화국|아프리카
미국|북아메리카
캐나다|북아메리카
멕시코|북아메리카
쿠바|북아메리카
브라질|남아메리카
아르헨티나|남아메리카
페루|남아메리카
칠레|남아메리카
콜롬비아|남아메리카
오스트레일리아|오세아니아
뉴질랜드|오세아니아
피지|오세아니아`].map(s => s.split("\n").map(r => r.split("|")));
game({id: "capital", kind: 11, name: "세계 여행 퀴즈", how: "나라의 수도나 대륙을 골라요. 틀린 나라는 다음에 다시 나와요. 60초예요.", keys: "1 2 3 4", levels: ["6학년 어느 대륙일까", "6학년 아시아의 수도", "6학년 세계의 수도"], rk: "g", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#5bc4f0"); disc(c, 42, 28, 21, "#2f7de1", 2.5); c.save(); c.beginPath(); c.arc(42, 28, 20, 0, 7); c.clip(); [[24, 12, 16, 12], [30, 24, 9, 16], [46, 14, 20, 14], [50, 30, 10, 12]].forEach(r => box(c, ...r, "#6fcf52")); c.restore(); spr(c, "plane", 76, 20, 24, {rot: .6}); },
  start(A) { const ci = [2, 0, 1][A.lv], L = CAPS[ci], D = BOX.deck("cap" + ci, L, q => q[0]), con = ci === 2; return quiz(A, {time: 60, bg: "#5bc4f0", title: con ? "어느 대륙에 있을까요?" : "수도는 어디일까요?", review: "다시 볼 나라", make() { const q = D.next(), o = new Set(); while (o.size < 3) { const r = pick(L)[1]; if (r !== q[1]) o.add(r); } return {...mix(q[1], [...o]), q: q[0], after: `${q[0]}: ${q[1]}`, miss: `${q[0]} ${q[1]}`, big: 34, D, me: q}; }}); }});
