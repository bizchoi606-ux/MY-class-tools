"use strict";
/* ───── 속담·관용어·사자성어 게임 ───── 자료는 saybank.js */
game({id: "idiom", kind: 3, name: "관용어 박사", how: "‘발이 넓다’ 같은 관용어의 빈칸, 뜻, 쓰임을 맞혀요. 학년이 오르면 뜻과 쓰임을 더 물어요. 풀이를 읽고 누르면 다음으로 가요.", keys: "1 2 3", levels: BAND, rk: "g", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#ff9ec1"); c.fillStyle = "#ffd9b0"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(14, 14); c.lineTo(28, 14); c.lineTo(28, 32); c.lineTo(46, 36); c.lineTo(46, 46); c.lineTo(14, 46); c.closePath(); c.fill(); c.stroke(); box(c, 52, 8, 38, 24, PAPER, 2); txt(c, "넓다", 71, 21, 12); c.fillStyle = PAPER; c.beginPath(); c.moveTo(56, 32); c.lineTo(66, 32); c.lineTo(52, 40); c.fill(); },
  start: A => sayQuiz(A, "gw", GWANG[A.lv], "#ff9ec1", "관용어")});

game({id: "phrase", kind: 3, name: "반쪽 찾기 카드", how: "나뉜 속담과 사자성어의 앞과 뒤를, 관용어는 그 뜻을 찾아 짝지어요. 적게 뒤집을수록 좋은 기록이에요.", keys: "방향키와 스페이스", low: true, levels: ["1·2학년 속담", "3·4학년 관용어", "5·6학년 사자성어"], fmt: v => v + "번", size: flipSize,
  icon(c) { box(c, 0, 0, 96, 56, "#7ed67e"); [["티끌", PAPER], ["", CORAL], ["태산", "#e3f6ff"]].forEach(([s, k], i) => { box(c, 5 + i * 30, 10, 27, 36, k, 2); if (s) txt(c, s, 18.5 + i * 30, 29, 11); }); },
  start(A) { const lv = A.lv, L = lv === 0 ? SOK.map(q => [q.p, q.q]) : lv === 1 ? GWAN.filter(q => q.m.length < 17).map(q => [q.t, q.m]) : SAJA.flat().map(q => [q.t.slice(0, 2), q.t.slice(2)]); return flips(A, {list: L, title: ["속담의 앞과 뒤를 찾아요", "관용어와 뜻을 찾아요", "사자성어의 앞과 뒤를 찾아요"][lv], bg: "#7ed67e", back: CORAL, big: 26, fold: lv < 2, gap: lv < 2 ? lv ? ": " : " " : ""}); }});

game({id: "saja", kind: 9, name: "사자성어 만들기", how: "뜻을 읽고 한자 카드 네 장을 차례대로 골라 사자성어를 만들어요. 틀리면 3초가 줄어요. 120초예요.", keys: "1부터 6까지", levels: BAND, rk: "g", fmt: v => v + "개", size: () => [360, 500],
  icon(c) { box(c, 0, 0, 96, 56, "#ffc93c"); [..."一石二鳥"].forEach((s, i) => { box(c, 5 + i * 22, 15 + (i % 2) * 6, 20, 24, i % 2 ? "#ffd9e6" : PAPER, 2); fitTxt(c, s, 15 + i * 22, 28 + (i % 2) * 6, 18, 16, INK, HANF); }); },
  start: A => builder(A, {name: "sj", list: SAJAG[A.lv].map(q => [q.t, q.h, q.m]), time: 120, bg: ["#ffc93c", "#fff0b8"], sound: s => SN[s]})});

game({id: "sajaq", kind: 9, name: "사자성어 탐정", how: "뜻이나 상황을 읽고 알맞은 사자성어를 골라요. 한자와 풀이를 읽고 누르면 다음으로 가요. 75초예요.", keys: "1 2 3 4", levels: BAND, rk: "g", fmt: v => v + "개",
  icon(c) { box(c, 0, 0, 96, 56, "#b48ae8"); box(c, 10, 8, 48, 40, PAPER, 2.5); fitTxt(c, "四字", 34, 22, 40, 16, INK, HANF); box(c, 17, 34, 34, 4, "#d9c4f7"); box(c, 17, 41, 22, 3, "#d9c4f7"); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(74, 36); c.lineTo(86, 49); c.stroke(); disc(c, 66, 27, 13, "#bfe6f7", 3.5); },
  start(A) { const L = SAJAG[A.lv], D = BOX.deck("sq" + A.lv, L, q => q.t); return quiz(A, {time: 75, bg: "#b48ae8", title: "", review: "다시 볼 사자성어", make(n) { const q = D.next(), sit = n % 2; return {...mix(q.t, others(L, q, 3, r => r.t)), title: sit ? "어떤 상황일까요?" : "이런 뜻의 말은?", miss: q.t, D, me: q, hold: 3.2, draw(c, st) { if (st === "ask") wrap(c, sit ? q.c : q.m, 180, 163, 306, 21); else { fitTxt(c, q.h, 180, 112, 280, 38, INK, HANF); fitTxt(c, [...q.h].map(s => SN[s]).join(", "), 180, 150, 312, 17, "#7a4fb0"); wrap(c, q.m, 180, 200, 310, 18); } }}; }}); }});
