"use strict";
/* ───── 둘이서 텔레파시 ───── 겨루지 않고, 같은 답을 고르면 통한다. 보기 순서를 두 사람에게 다르게 보여 줘서 손만 보고는 알 수 없다 */
{
  const ASK = `비 오는 날 하고 싶은 것|빗소리 듣기|물웅덩이 밟기|부침개 먹기|낮잠
소풍 도시락은?|김밥|샌드위치|유부초밥|주먹밥
하루만 가질 수 있는 힘|하늘 날기|투명해지기|시간 멈추기|순간 이동
떡볶이에 꼭 넣을 것|치즈|삶은 달걀|튀김|라면 사리
키우고 싶은 바다 친구|고래|펭귄|해마|거북
제일 좋은 계절|봄|여름|가을|겨울
방학 첫날에는?|늦잠|게임|놀이터|여행
아이스크림 맛은?|딸기|초코|바닐라|민트초코
놀이공원에서 처음 탈 것|롤러코스터|회전목마|범퍼카|바이킹
무인도에 하나만 가져간다면|담요|냄비|책|공
영화 볼 때 간식은?|팝콘|나초|오징어|젤리
좋아하는 색은?|분홍|파랑|노랑|보라
타임머신을 타면?|공룡 시대|조선 시대|10년 뒤|100년 뒤
좋아하는 냄새는?|갓 구운 빵|비 온 뒤 흙|새 책|귤껍질
주말 아침에는?|만화 보기|산책|팬케이크|계속 자기
눈이 오면?|눈사람|눈싸움|사진 찍기|이불 속
급식에 나오면 신나는 것|돈가스|스파게티|치킨|카레
동물과 말할 수 있다면?|고양이|강아지|새|햄스터
별명으로 좋은 것은?|콩이|번개|솜사탕|대장
밤하늘에서 보고 싶은 것|별똥별|오로라|보름달|우주선
함께 만들고 싶은 것|짧은 영화|만화책|노래|쿠키
비밀 기지를 짓는다면?|나무 위|바닷속|구름 위|지하
하루 동안 바뀌어 보고 싶은 것|선생님|고양이|가수|우주인
제일 신나는 과목|체육|미술|음악|과학
피자에 올릴 것은?|치즈 듬뿍|파인애플|고구마|페퍼로니
여행을 간다면?|바다|산|큰 도시|사막
힘들 때 듣고 싶은 말|괜찮아|잘하고 있어|같이 하자|간식 먹자
모둠 활동에서 하고 싶은 일|그림 그리기|발표하기|자료 찾기|글씨 쓰기
생일에 하고 싶은 것|친구랑 파티|가족 여행|온종일 놀기|케이크 만들기
학교에 생기면 좋은 것|수영장|낮잠방|매점|동물원
제일 무서운 것은?|귀신|벌레|높은 곳|어두운 곳
음료수를 고른다면?|사이다|주스|코코아|버블티
로봇이 대신해 줄 일은?|방 청소|숙제|심부름|양치질
같이 하고 싶은 운동|배드민턴|축구|줄넘기|수영
겨울 간식은?|붕어빵|군고구마|호떡|귤
갑자기 하루 쉬는 날!|집에서 뒹굴|친구 만나기|맛집 가기|영화 보기
우산 없이 비가 오면?|뛰어간다|기다린다|친구와 같이 쓴다|그냥 맞는다
좋아하는 이야기는?|웃긴 이야기|무서운 이야기|모험 이야기|감동 이야기
라면을 먹는 방법|꼬들꼬들|푹 익혀서|밥 말아서|치즈 넣어서
보물 상자에 있었으면 하는 것|금화|마법 책|지도|간식`.split("\n").map(l => l.split("|"));
  const N = 10, SAY = n => n >= 9 ? "혹시 쌍둥이인가요?" : n >= 7 ? "눈빛만 봐도 통하는 사이!" : n >= 5 ? "꽤 잘 통하는 짝꿍이에요." : n >= 3 ? "닮은 듯 달라서 재밌는 사이예요." : "서로 알아 갈 게 많은 사이예요.";
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  game({id: "tele", kind: 6, free: true, music: "cozy", name: "둘이서 텔레파시", how: "같은 질문에 각자 몰래 답을 골라요. 둘이 똑같이 고르면 통한 거예요! 누가 이기는 게임이 아니에요.", keys: "땅콩 1 2 3 4 · 문어 7 8 9 0", size: DUO, fmt: v => `${N}개 중 ${v}개 통했어요`, tag: () => "겨루지 않고 둘이 함께",
    icon(c) { box(c, 0, 0, 48, 56, "#ff9ec1"); box(c, 48, 0, 48, 56, "#cbb5f5"); spr(c, "cap", 20, 32, 34); spr(c, "octo", 76, 32, 34); spr(c, "heart", 48, 20, 24); },
    start(A) {
      const Qs = mix(ASK).slice(0, N), BG = ["#d94f86", "#7a55c7"]; let i = 0, got = [null, null], ord, T = 0, t = 0, n = 0, show = false, end = false; const deal = () => { got = [null, null]; ord = [mix([1, 2, 3, 4]), mix([1, 2, 3, 4])]; show = false; t = 0; A.hud(`${i + 1} / ${N}`, `같은 답 ${n}`); }; deal();
      /* 보기 네 칸: 자리 가운데를 0,0으로 본 위치 */
      const spot = j => A.port ? [(j % 2 ? 84 : -84), 14 + (j / 2 | 0) * 74, 160, 64] : [0, -50 + j * 60, 250, 50];
      const choose = (p, j) => { if (show || end || got[p] != null) return; got[p] = ord[p][j]; sfx.tap(); if (got[0] != null && got[1] != null) { show = true; t = 0; if (got[0] === got[1]) { n++; sfx.great(); if (!RM) fx.burst(A.W / 2, A.H / 2, "#ffd23f", 36); } else sfx.flip(); A.hud(`${i + 1} / ${N}`, `같은 답 ${n}`); } };
      return {
        update(dt) { T += dt; if (!show || end) return; if ((t += dt) > 2.3) { if (++i >= N) { end = true; A.end(n, SAY(n)); } else deal(); } },
        draw(c) {
          box(c, 0, 0, A.W, A.H, BG[0]); A.port ? box(c, 0, 0, A.W, A.H / 2, BG[1]) : box(c, A.W / 2, 0, A.W / 2, A.H, BG[1]); const q = Qs[Math.min(i, N - 1)], same = got[0] === got[1];
          [0, 1].forEach(p => seat(A, c, p, (w, h) => {
            const y0 = A.port ? -106 : -152; spr(c, p ? "octo" : "cap", 0, y0 - (show && same ? Math.abs(Math.sin(T * 8)) * 8 : 0), 44); wrap(c, q[0], 0, y0 + (A.port ? 54 : 46), w - 30, 20, "#fff");
            if (show) { [p, 1 - p].forEach((o, k) => { const y = (A.port ? 10 : 12) + k * (A.port ? 62 : 66); box(c, -120, y - 26, 240, 54, same ? "#ffd23f" : PAPER, 4); txt(c, k ? "짝꿍" : "나", -92, y + 1, 14, "#6d5a70"); txt(c, q[got[o]], 16, y + 1, 19); }); txt(c, same ? "찌릿! 같은 답!" : "이번에는 달라요", 0, A.port ? 124 : 144, 22, same ? "#ffd23f" : "#fff", INK); return; }
            if (got[p] != null) { box(c, -130, 14, 260, 70, "rgba(255,255,255,.22)"); txt(c, "골랐어요!", 0, 38, 22, "#fff"); txt(c, "짝꿍을 기다리는 중" + ".".repeat(1 + (T * 2 | 0) % 3), 0, 66, 15, "#fff"); return; }
            ord[p].forEach((v, j) => { const [x, y, bw, bh] = spot(j); box(c, x - bw / 2, y - bh / 2 + 4, bw, bh, INK); box(c, x - bw / 2, y - bh / 2, bw, bh, PAPER, 3); wrap(c, q[v], x, y, bw - 14, A.port ? 17 : 18); if (!TOUCH) txt(c, "" + (p ? (j + 7) % 10 : j + 1), x - bw / 2 + 13, y - bh / 2 + 13, 12, "#8c7a90"); });
          }));
          if (show && same) spr(c, "heart", A.W / 2, A.H / 2, (A.port ? 32 : 46) + Math.sin(T * 10) * 5);
        },
        down(x, y) { const p = half(A, x, y), [a, b] = toSeat(A, p, x, y); for (let j = 0; j < 4; j++) { const [X, Y, w, h] = spot(j); if (Math.abs(a - X) < w / 2 && Math.abs(b - Y) < h / 2 + 4) { choose(p, j); return; } } },
        key(k) { const a = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(k), b = ["Digit7", "Digit8", "Digit9", "Digit0"].indexOf(k); if (a >= 0) choose(0, a); if (b >= 0) choose(1, b); }
      };
    }});
}
