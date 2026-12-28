"use strict";
/* ───── 어휘력 ───── 낱말과 맞춤법은 아래 목록에, 속담과 사자성어는 saybank.js에 줄을 더하면 늘어난다 */

/* 낱말|뜻 */
const WORDS = `협력|힘을 합하여 서로 도움
배려|남을 도와주거나 보살펴 주려고 마음을 씀
관찰|사물을 주의하여 자세히 살펴봄
예측|앞으로 일어날 일을 미리 헤아림
절약|함부로 쓰지 않고 아껴 씀
도전|어려운 일에 맞서 해 보려고 나섬
갈등|서로 생각이 달라 부딪힘
공감|남의 기분이나 생각을 자기도 그렇다고 느낌
근거|의견이나 주장을 뒷받침하는 까닭
요약|글이나 말에서 중요한 것만 짧게 간추림
발명|세상에 없던 것을 처음으로 만들어 냄
발견|알려지지 않은 것을 처음으로 찾아냄
인내|괴로움이나 어려움을 참고 견딤
양보|차례나 자리를 남에게 먼저 내어 줌
격려|용기가 나도록 힘을 북돋아 줌
평등|차별 없이 고르고 똑같음
번영|일이 잘되어 크게 발전함
풍습|옛날부터 그 사회에 전해 오는 생활 습관
기후|어떤 지역에서 여러 해 동안 나타난 평균 날씨
화석|아주 옛날 생물의 몸이나 흔적이 돌로 남은 것
지진|땅이 갈라지거나 흔들리는 일
민주주의|국민이 주인이 되어 나라를 다스리는 제도
상상력|실제로 겪지 않은 것을 마음속에 그려 보는 힘
호기심|새롭고 신기한 것을 알고 싶어 하는 마음
자신감|스스로 해낼 수 있다고 믿는 마음
책임감|맡은 일을 끝까지 해내려는 마음
나침반|동서남북 방향을 알려 주는 도구
망원경|멀리 있는 것을 크게 보여 주는 기구
신기루|사막에서 없는 것이 있는 것처럼 보이는 현상
소나기|갑자기 세차게 쏟아지다가 곧 그치는 비
마중|오는 사람을 나가서 맞이함
배웅|떠나는 사람을 따라 나가 보냄
메아리|산에서 부딪혀 되돌아오는 소리
이웃|가까이 사는 집이나 사람
단골|늘 정해 놓고 찾아가는 가게나 손님
토박이|대대로 그 땅에서 나서 오래 살아온 사람
주인공|이야기에서 중심이 되는 인물
설문지|조사하려고 여러 질문을 적어 둔 종이
길잡이|길을 안내해 주는 사람이나 사물
지름길|멀리 돌지 않고 빨리 가는 길`.split("\n").map(s => s.split("|"));

/* 문장(__ 자리에 들어감)|맞는 말|틀린 말 */
const SPELL = `오늘이 __이야?|며칠|몇일
소문이 __ 퍼졌다.|금세|금새
__는 내가 할게.|설거지|설겆이
간식으로 __를 먹었다.|떡볶이|떡볶기
저녁은 김치__다.|찌개|찌게
__ 친구를 만났다.|오랜만에|오랫만에
정말 __ 말이다.|어이없는|어의없는
오늘은 __ 기분이 좋다.|왠지|웬지
네가 __로 일찍 왔니?|웬일|왠일
__를 베고 누웠다.|베개|배게
복도에서 뛰면 __.|안 돼|안 되
이제 집에 가도 __.|돼요|되요
청소는 내가 __.|할게|할께
손을 __ 씻자.|깨끗이|깨끗히
그 일을 __ 생각했다.|곰곰이|곰곰히
빠진 것을 __ 확인했다.|일일이|일일히
네 생각을 __ 말해 줘.|솔직히|솔직이
연극에서 맡은 __이 뭐야?|역할|역활
참 __ 일도 다 있다.|희한한|희안한
눈에 __이 끼었다.|눈곱|눈꼽
퀴즈의 답을 __.|맞혔다|맞췄다
동생에게 덧셈을 __ 주었다.|가르쳐|가리켜
너와 나는 생각이 __.|다르다|틀리다
길에서 지갑을 __.|잃어버렸다|잊어버렸다
우체국에서 편지를 __.|부쳤다|붙였다
감기가 다 __.|나았다|낳았다
위험을 __ 친구를 구했다.|무릅쓰고|무릎쓰고
방이 참 __하다.|널찍|넓직
점심에 __을 먹었다.|육개장|육계장
숲에서 길을 __.|헤맸다|헤멨다
어제 시험을 __.|치렀다|치뤘다
나갈 때 문을 __.|잠갔다|잠궜다
냇물에 발을 __.|담갔다|담궜다
집에 오는 길에 문구점에 __.|들렀다|들렸다
__ 운동장에서 만나자.|이따가|있다가
내 물건을 __ 마.|건드리지|건들이지
수박을 __ 들고 왔다.|통째로|통채로
말하기 싫으면 __ 말하지 마.|굳이|구지
밥을 먹고 __을 했다.|트림|트름
약속은 __ 지켜야 한다.|반드시|반듯이
무엇을 __ 열심히 하자.|하든지|하던지`.split("\n").map(s => s.split("|"));

const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], cho = s => [...s].map(q => CHO[(q.charCodeAt(0) - 44032) / 588 | 0]).join("");

game({id: "initial", kind: 3, name: "초성 낱말", how: "뜻과 초성을 보고 글자를 차례대로 눌러 낱말을 만들어요. 틀리면 2초가 줄어요. 60초예요.", keys: "방향키와 스페이스", levels: ["낱말", "사자성어"], fmt: v => v + "개", size: () => [360, 470],
  icon(c) { box(c, 0, 0, 96, 56, "#ffc55c"); ["ㄷ", "ㅋ"].forEach((s, i) => { box(c, 15 + i * 35, 13, 31, 31, PAPER, 2.5); txt(c, s, 31 + i * 35, 30, 21, i ? INK : CORAL); }); },
  start(A) {
    const LW = A.lv ? SAJA.flat().map(q => [q.t, q.m]) : WORDS, next = deck(LW), miss = []; let left = 60, n = 0, w, tl, i, st, t = 0, bad = -1, done = false; A.stat = {ok: 0, no: 0, miss}; const show = () => A.hud(n + "개", Math.ceil(Math.max(0, left)) + "초");
    const mk = () => { w = next(); const own = [...w[0]], ex = new Set(); while (ex.size < 8 - own.length) { const s = pick([...pick(LW)[0]]); if (!own.includes(s)) ex.add(s); } tl = [...own, ...ex].sort(() => Math.random() - .5).map(s => ({s, used: false})); i = 0; st = "ask"; }; mk(); show();
    const review = () => miss.includes(w[0]) || miss.push(w[0]);
    const g = cells(4, 2, 12, 238, 84, k => { const o = tl[k]; if (done || st !== "ask" || o.used) return; const [x, y] = g.at(k); if (o.s === w[0][i]) { o.used = true; i++; sfx.eat(i - 1); fx.burst(x + 42, y + 42, "#ffd23f", 6); if (i >= w[0].length) { st = "yes"; t = 0; n++; A.stat.ok++; sfx.great(); fx.pop("맞았어요!", A.W / 2, 236, "#ffd23f", 26); show(); } } else { left -= 2; bad = k; t = 0; sfx.bad(); fx.shake(6); fx.pop("-2초", x + 42, y + 30, "#ff8a80", 24); } });
    const skip = () => { if (done || st !== "ask") return; st = "skip"; t = 0; A.stat.no++; review(); sfx.bad(); };
    return {
      update(dt) { if (done) return; t += dt; if (t > .3) bad = -1; if (st === "ask") { left -= dt; show(); if (left <= 0) { done = true; review(); A.end(n, `다시 볼 낱말: ${miss.slice(-4).join(" / ")}`); } } else if (t > (st === "yes" ? .8 : 1.6)) mk(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#ffc55c"); box(c, 12, 14, 336, 18, PAPER, 3); box(c, 15, 17, 330 * clamp(left / 60, 0, 1), 12, left < 10 ? CORAL : "#25c9ba"); wrap(c, w[1], A.W / 2, 74, 330, 21); const L = [...w[0]], H = cho(w[0]), z = 66, x0 = A.W / 2 - L.length * z / 2;
        L.forEach((s, k) => { const see = done || st !== "ask" || k < i; box(c, x0 + k * z + 3, 122, z - 6, 64, see ? st === "skip" || done ? "#ffb7b0" : "#ffe884" : PAPER, 4); txt(c, see ? s : H[k], x0 + (k + .5) * z, 156, 36, see ? INK : CORAL); });
        if (st === "ask" && !done && !i) txt(c, "글자를 차례대로 눌러요", A.W / 2, 216, 17); tl.forEach((o, k) => { const [x, y] = g.at(k); box(c, x + 4, y + 4, 76, 76, o.used ? "#e8a93e" : k === bad ? "#ff8a80" : PAPER, o.used ? 0 : 4); if (!o.used) txt(c, o.s, x + 42, y + 44, 36); }); g.draw(c); box(c, 110, 414, 140, 46, "#2a1b2e"); txt(c, "모르겠어요", 180, 438, 20, "#fff");
      },
      down(x, y) { if (x > 110 && x < 250 && y > 410) skip(); else g.down(x, y); }, key: k => k === "KeyX" ? skip() : g.key(k), bank: () => n
    };
  }});

game({id: "spell", kind: 3, name: "맞춤법 골라내기", how: "빈칸에 들어갈 바른 말을 골라요. 45초예요.", keys: "1 2", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#9be7ea"); box(c, 14, 6, 68, 20, PAPER, 2); txt(c, "며칠", 48, 17, 14); box(c, 14, 30, 68, 20, "#ffb7b0", 2); txt(c, "몇일", 48, 41, 14); c.strokeStyle = CORAL; c.lineWidth = 3; c.beginPath(); c.moveTo(28, 41); c.lineTo(68, 41); c.stroke(); },
  start(A) { const next = deck(SPELL); return quiz(A, {time: 45, bg: "#9be7ea", title: "바른 말을 골라요", review: "다시 볼 말", make() { const [s, r, w] = next(); return {...mix(r, [w]), q: s.replace("__", "(      )"), after: s.replace("__", r), miss: r}; }}); }});

game({id: "proverb", kind: 3, name: "속담 박사", how: "속담의 빈칸과 뜻, 쓰임을 맞혀요. 풀이를 읽고 누르면 다음으로 가요.", keys: "1 2 3", levels: cap3, fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#a7dd8f"); spr(c, "nut", 20, 34, 24); box(c, 38, 10, 50, 36, PAPER, 2.5); txt(c, "티끌 모아", 63, 21, 9); box(c, 46, 29, 34, 11, "#ffd23f", 1.5); txt(c, "?", 63, 35, 9); },
  start: A => sayQuiz(A, "sk", SOK, "#a7dd8f", "속담")});
