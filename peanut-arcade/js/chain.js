"use strict";
/* ───── 끝말잇기와 낱말 비 ───── */

/* 끝말잇기 낱말. 이을 말이 없는 낱말은 게임이 알아서 마지막에만 쓴다. 띄어 쓴 낱말을 더하면 늘어난다 */
const CHAIN = [...new Set(`기차 기린 기름 기사 기분 기온 기도 기자 기구 차표 차도 차고 차례 표범 표지 표정 표시 지도 지구 지갑 지하 지방 지붕 지우개 지혜 지진 도시 도로 도구 도장 도서 도전 도자기 도토리 도화지 시장 시계 시소 시험 시인 시간 시내 시골
장미 장소 장구 장갑 장난감 장기 장사 장화 미소 미술 미로 미래 미역 미끄럼틀 소금 소리 소나기 소나무 소방차 소설 소식 소포 소화기 금고 금붕어 금요일 고기 고래 고구마 고양이 고추 고무 고향 고드름 고사리 구두 구름 구슬 구조 구멍 구급차 리본 리듬 리코더 리어카
나무 나비 나라 나이 나사 나침반 무지개 무대 무릎 무기 무용 무게 비누 비행기 비밀 비옷 비빔밥 비상구 개미 개구리 개나리 개울 개학 대문 대나무 대회 대답 문어 문제 문구 문화 문장 문방구 어부 어항 어깨 어른 어묵 어린이 부엌 부자 부채 부모 부리
자두 자전거 자석 자동차 자연 자리 자유 자라 거울 거미 거북이 거리 거위 이불 이마 이사 이름 이슬 이야기 이웃 사과 사자 사진 사슴 사다리 사회 사막 사전 사탕 과일 과자 과학 과제 전화 전구 전기 전등 전시회 화분 화가 화산 화장지 화요일 화살
가방 가수 가위 가을 가지 가구 가게 가족 수박 수건 수영 수도 수저 수학 수제비 수리 산소 산책 산불 산양 음악 음료수 음식 식구 식당 식사 식물 식초 물감 물고기 물통 물개 감자 감기 감나무 주사 주소 주전자 주머니 주말 주사위 주스 모자 모기 모래 모습 모양
두부 두더지 두루미 방학 방석 방송 방귀 방패 학교 학생 학원 교실 교과서 교문 교사 서점 서랍 서리 해적 해바라기 해돋이 라면 라디오 우산 우유 우주 우체국 우비 유리 유치원 유자차 국수 국자 국어 국기 용기 용돈 마을 마당 마술 마차 마이크 조개 조끼 조각
오리 오이 오징어 오후 오솔길 인형 인사 인어 인기 회사 회의 회전목마 위치 위성 제비 제목 제자 게시판 게임 추석 추위 추억 석유 석탄 석류 상자 상어 상장 상추 생일 생선 생강 생수 선물 선수 선생님 선풍기 원숭이 원두막 원피스 공기 공부 공책 공룡 공원 박수 박물관 박쥐
일기 일요일 일기장 초대 초원 초인종 초콜릿 양말 양초 양파 양배추 파도 파리 파랑새 새우 새벽 새싹 영화 영어 영수증 안경 안개 안내 경찰 경기 경주 간식 간장 책상 책장 책방 통조림 송아지 송편 편지 편의점 점수 점심 심장 심부름 악기 악어 약국 약속 약도 속담 속도 담요 담장`.split(/\s+/))];

game({id: "chain", kind: 3, name: "끝말잇기", how: "문어가 말한 낱말의 끝 글자로 시작하는 낱말을 골라요. 갈수록 시간이 짧아져요. 세 번 틀리면 끝나요.", keys: "1 2 3 4", fmt: v => v + "번", size: () => [360, 480],
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); [["기차", 6, 8, "#fff8e7"], ["차표", 34, 21, "#ffd23f"], ["표범", 60, 34, "#9be7ea"]].forEach(([s, x, y, q]) => { box(c, x, y, 32, 15, q, 2); txt(c, s, x + 16, y + 8, 10); }); spr(c, "octo", 82, 14, 20); spr(c, "cap", 15, 42, 22); },
  start(A) {
    const by = {}; CHAIN.forEach(w => (by[w[0]] = by[w[0]] || []).push(w)); const end = w => w[w.length - 1], go = w => (by[end(w)] || []).filter(x => x !== w), open = CHAIN.filter(w => go(w).some(x => go(x).length)); const used = [], miss = []; let word, tl, ans, st, t = 0, T = 0, left, max, n = 0, life = 3, chose = -1, done = false, mine = ""; A.stat = {ok: 0, no: 0, miss};
    const fresh = l => { const f = l.filter(w => !used.includes(w)); return pick(f.length ? f : l); }, note = w => { used.push(w); if (used.length > 60) used.shift(); }, show = () => A.hud(n + "번 이음");
    const ask = w => {
      word = w; note(w); const c = go(w), good = c.filter(x => go(x).length); ans = fresh(good.length ? good : c); const own = w[0], trap = CHAIN.filter(x => x[0] !== end(w) && x !== w && x !== ans), like = trap.filter(x => x[0] === own || end(x) === end(w)), o = new Set(n > 3 && like.length ? [pick(like)] : []); while (o.size < 3) o.add(pick(trap)); tl = [ans, ...o].sort(() => Math.random() - .5); max = left = Math.max(2.6, 7 - n * .16); st = "ask"; t = 0; chose = -1; };
    ask(pick(open)); show();
    const wrong = i => { if (st !== "ask" || done) return; chose = i; life--; A.stat.no++; miss.push(`${word}, ${ans}`); st = "no"; t = 0; sfx.bad(); fx.shake(7); }, hit = i => { if (st !== "ask" || done) return; if (tl[i] !== ans) return wrong(i); chose = i; n++; A.stat.ok++; mine = ans; note(ans); st = "yes"; t = 0; sfx.eat(n - 1); const [x, y] = at(i); fx.burst(x + 81, y + 38, "#ffd23f", 14); if (n % 10 === 0) { fx.pop(n + "번 이었다!", A.W / 2, 200, "#ffd23f", 28); sfx.gem(); } show(); };
    const at = i => [12 + i % 2 * 171, 296 + (i >> 1) * 88];
    return {
      update(dt) { T += dt; t += dt; if (done) return; if (st === "ask") { left -= dt; if (left <= 0) wrong(-1); } else if (t > (st === "yes" ? .55 : 1.7)) { if (life <= 0) { done = true; A.end(n, `다시 볼 말: ${miss.slice(-3).join(" / ")}`); return; } const f = st === "yes" ? go(mine).filter(w => go(w).length) : []; ask(f.length ? fresh(f) : fresh(open)); } },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#ffb199"); sea(c, A.W, 290, 214, T, 14); box(c, 0, 284, A.W, A.H, "#5b3a63"); for (let i = 0; i < 3; i++) spr(c, "heart", 24 + i * 26, 24, 24, {a: i < life ? 1 : .25}); box(c, 110, 14, 238, 18, PAPER, 3); box(c, 113, 17, 232 * clamp((st === "ask" ? left : 0) / max, 0, 1), 12, left < 2 ? CORAL : "#25c9ba");
        spr(c, "octo", 62, 208 + Math.sin(T * 3) * 3, 84); spr(c, "cap", 306, 222 + Math.sin(T * 3 + 1) * 3, 62, {flip: true}); const L = [...word], z = Math.min(58, 250 / L.length), x0 = 188 - L.length * z / 2; box(c, x0 - 16, 62, L.length * z + 32, 84, PAPER, 4); c.fillStyle = PAPER; c.beginPath(); c.moveTo(x0 + 4, 143); c.lineTo(x0 + 34, 143); c.lineTo(84, 172); c.fill(); L.forEach((s, i) => { const e = i === L.length - 1; if (e) box(c, x0 + i * z + 2, 74, z - 4, 60, "#ffd23f", 3); txt(c, s, x0 + (i + .5) * z, 106, z * .72); });
        if (st === "yes") txt(c, mine + "!", 236, 182, 30, "#fff", INK); else if (st === "no") txt(c, `${ans}!`, 210, 182, 30, "#ffd23f", INK); else txt(c, `${end(word)}…`, 236, 182, 30, "#fff", INK);
        tl.forEach((s, i) => { const [x, y] = at(i), ok = st !== "ask" && s === ans, no = st === "no" && i === chose; box(c, x, y, 165, 78, ok ? "#ffd23f" : no ? "#ff8a80" : PAPER, 4); txt(c, s, x + 82, y + 41, s.length > 4 ? 26 : 32); if (!TOUCH) txt(c, String(i + 1), x + 15, y + 17, 14, "#8c2a1c"); });
      },
      down(x, y) { for (let i = 0; i < 4; i++) { const [a, b] = at(i); if (x > a && x < a + 165 && y > b && y < b + 82) hit(i); } }, key(k) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (m) hit(m[1] - 1); }, bank: () => n
    };
  }});

/* 낱말 비에 더 나오는 낱말 (앞의 WORDS와 함께 쓴다). 낱말|뜻 */
const RAIN = [...WORDS, ...`민주주의|국민이 나라의 주인인 정치 제도
다수결|많은 사람의 의견에 따라 결정하는 방법
자원봉사|대가 없이 스스로 나서서 남을 돕는 일
온난화|지구의 기온이 점점 높아지는 현상
미세먼지|눈에 보이지 않을 만큼 아주 작은 먼지
재활용|쓰고 버린 것을 다시 쓸 수 있게 만듦
생태계|생물과 둘레 환경이 어울려 이루는 세계
일석이조|한 가지 일로 두 가지 이익을 얻음
동문서답|물음과 전혀 다른 엉뚱한 대답
작심삼일|굳게 먹은 마음이 사흘을 못 감
유비무환|미리 준비하면 걱정할 일이 없음
이심전심|말하지 않아도 마음이 서로 통함
고진감래|고생 끝에 즐거운 일이 옴
대기만성|큰 사람이 되기까지는 오래 걸림
자신감|스스로 해낼 수 있다고 믿는 마음
호기심|새롭고 신기한 것을 알고 싶어 하는 마음
책임감|맡은 일을 중요하게 여기는 마음
상상력|겪지 않은 것을 머릿속에 그려 보는 힘
집중력|한 가지 일에 마음을 모으는 힘
문화유산|조상이 남긴 것 가운데 이어받을 만한 것
독립운동|나라의 독립을 이루려고 벌이는 활동
대통령|국민을 대표해 나라를 이끄는 사람
국회의원|국민이 뽑아 법을 만들게 한 사람
소비자|물건을 사서 쓰는 사람
생산자|물건을 만들어 내는 사람
광합성|식물이 빛으로 양분을 만드는 일
현미경|아주 작은 것을 크게 보는 기구
망원경|멀리 있는 것을 크게 보는 기구
비례식|비율이 같은 두 비를 등식으로 나타낸 것
설문조사|질문을 만들어 여러 사람의 답을 모으는 일
주인공|이야기의 중심이 되는 인물
줄거리|이야기의 중심이 되는 흐름
띄어쓰기|낱말과 낱말 사이를 띄어 쓰는 일
사투리|어느 한 지방에서만 쓰는 말
존댓말|상대를 높여 이르는 말
발표회|배우거나 연구한 것을 여러 사람 앞에서 보이는 모임`.split("\n").map(s => s.split("|"))];
/* 두벌식 자판으로 누르는 횟수 */
const strokes = s => [...s].reduce((n, q) => { const k = q.charCodeAt(0) - 44032; if (k < 0 || k > 11171) return n + 1; const j = (k / 28 | 0) % 21, f = k % 28; return n + 1 + ([9, 10, 11, 14, 15, 16, 19].includes(j) ? 2 : 1) + (f ? [3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18].includes(f) ? 2 : 1 : 0); }, 0);

game({id: "rain", kind: 3, write: true, typing: true, name: "낱말 비 타자", how: "내려오는 낱말이 바다에 빠지기 전에 똑같이 쳐요. 노란 구름은 뜻만 보고 낱말을 맞혀요. 점수가 세 배! 다섯 개를 놓치면 끝나요.", keys: "낱말을 치고 엔터나 스페이스",
  icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); cloud(c, 8, 3, 1); cloud(c, 54, 5, 1); sea(c, 96, 56, 46, 0, 4); [["배려", 8, 20], ["도전", 36, 32], ["공감", 62, 22]].forEach(([s, x, y], i) => { box(c, x, y, 28, 13, i === 1 ? "#ffd23f" : PAPER, 2); txt(c, s, x + 14, y + 7, 9); }); },
  start(A) {
    A.ui.innerHTML = '<form class="typebox"><input id="ty" type="text" aria-label="낱말 쓰는 곳" placeholder="여기에 써요" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="btn sm go" type="submit">쏘기</button></form>';
    const inp = $("#ty"), next = deck(RAIN), miss = []; let L = [], t = 0, spawn = .6, score = 0, n = 0, life = 5, done = false, info = "", it = 0, comp = false, pend = false, t0 = 0, ks = 0, kt = 0, no = 0, id = 0; A.stat = {ok: 0, no: 0, miss}; const speed = () => kt > 1 ? Math.round(ks / kt * 60) : 0, show = () => A.hud(score + "점", speed() ? speed() + "타" : ""); show();
    const shoot = () => {
      const s = inp.value.trim().replace(/\s+/g, ""); inp.value = ""; comp = pend = false; if (!s || done) { t0 = 0; return; } const h = L.filter(o => o.w === s).sort((a, b) => b.y - a.y)[0]; if (!h) { no = .4; t0 = 0; sfx.bad(); A.stat.no++; return; }
      if (t0) { ks += strokes(s); kt += Math.max(.25, t - t0); } t0 = 0; h.off = 1; n++; A.stat.ok++; const p = s.length * 10 * (h.q ? 3 : 1); score += p; const [x, y] = at(h); fx.burst(x, y, "#ffd23f", 16); fx.pop("+" + p, x, y - 12, "#ffd23f", 24); h.q ? sfx.gem() : sfx.coin(); info = `${h.w}: ${h.m}`; it = 4; show(); };
    const later = () => setTimeout(() => { if (inp.isConnected) shoot(); }, 0), soon = () => { pend = true; setTimeout(() => { if (pend && inp.isConnected) shoot(); }, 80); };
    /* 한글은 글자를 짓는 도중에 엔터가 올 수 있어서, 다 지어진 다음에 읽는다 */
    inp.addEventListener("compositionstart", () => comp = true); inp.addEventListener("compositionend", () => { comp = false; if (pend) { pend = false; later(); } });
    inp.addEventListener("input", () => { if (!t0 && inp.value) t0 = t; sfx.key(); if (/\s$/.test(inp.value)) comp ? soon() : later(); }); inp.addEventListener("keydown", e => { if (e.key === "Enter") { if (e.isComposing || comp) soon(); else { e.preventDefault(); shoot(); } } });
    A.ui.querySelector("form").addEventListener("submit", e => { e.preventDefault(); pend = false; later(); inp.focus({preventScroll: true}); });
    const wide = o => o.q ? Math.min(250, A.W * .62) : o.w.length * 25 + 26, at = o => [wide(o) / 2 + 8 + o.x * (A.W - wide(o) - 16), 50 + o.y * (A.H - 108)];
    return {
      focus() { inp.focus({preventScroll: true}); },
      update(dt) {
        t += dt; it -= dt; no -= dt; if (done) return; spawn -= dt; if (spawn < 0 && L.length < 7) { let w = next(); for (let k = 0; k < 5 && L.some(o => o.w === w[0]); k++) w = next(); id++; const q = id > 4 && id % 6 === 0 && !L.some(o => o.q); let x = Math.random(); for (let k = 0; k < 8 && L.some(o => o.y < .3 && Math.abs(o.x - x) < .4); k++) x = Math.random(); L.push({w: w[0], m: w[1], q, x, y: 0, v: 1 / Math.max(7.5, 16 - n * .22) * (q ? .62 : 1) / (w[0].length > 3 ? 1.2 : 1)}); spawn = Math.max(1.6, 3.6 - n * .055); }
        L = L.filter(o => { if (o.off) return false; o.y += o.v * dt; if (o.y < 1) return true; life--; if (!miss.includes(o.w)) miss.push(o.w); const [x] = at(o); fx.burst(x, A.H - 40, "#9be7ea", 14); sfx.splash(); info = `${o.w}: ${o.m}`; it = 4; if (life <= 0) { done = true; inp.readOnly = true; A.end(score, `낱말 ${n}개${speed() ? `, 1분에 ${speed()}타` : ""}. 놓친 낱말: ${miss.slice(-4).join(", ")}`); } return false; });
      },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, A.W - 46, 40, 20, "#ffe27a"); for (let i = 0; i < 4; i++) cloud(c, (i * 173 + t * 7) % (A.W + 90) - 80, 6 + i * 31 % 60, 1.6); sea(c, A.W, A.H, A.H - 44, t, 9);
        [...L].sort((a, b) => a.y - b.y).forEach(o => { const [x, y] = at(o), w = wide(o), hot = o.y > .72; if (o.q) { box(c, x - w / 2, y - 16, w, 70, "#ffd23f", 3); wrap(c, o.m, x, y + 8, w - 16, 14); txt(c, cho(o.w), x, y + 40, 20, "#8c2a1c"); } else { box(c, x - w / 2, y - 17, w, 34, hot ? "#ffb7b0" : PAPER, 3); txt(c, o.w, x, y + 1, 22); } });
        for (let i = 0; i < 5; i++) spr(c, "heart", 18 + i * 22, 18, 20, {a: i < life ? 1 : .25}); if (it > 0) { c.globalAlpha = Math.min(1, it * 2); box(c, 6, A.H - 34, A.W - 12, 28, INK); c.font = '15px Gal,"Malgun Gothic",sans-serif'; const k = Math.min(1, (A.W - 28) / c.measureText(info).width); txt(c, info, A.W / 2, A.H - 19, 15 * k, "#fff"); c.globalAlpha = 1; } if (no > 0) txt(c, "그런 낱말은 없어요", A.W / 2, A.H * .5, 24, "#ff8a80", INK);
      }, bank: () => score
    };
  }});
