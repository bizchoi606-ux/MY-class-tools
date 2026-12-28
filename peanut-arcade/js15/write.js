"use strict";
/* ───── 글쓰기 ─────
   write: true 인 게임은 위쪽에 그림(높이 120), 아래쪽에 글 쓰는 종이(A.ui)가 나온다.
   쓰던 글은 이 창을 닫을 때까지만 남는다(sessionStorage). 끝나면 복사할 수 있다. */
const DRAFT = {
  get(id) { try { return sessionStorage.getItem("peanut-arcade:w:" + id) || ""; } catch (e) { return ""; } },
  set(id, s) { try { sessionStorage.setItem("peanut-arcade:w:" + id, s); } catch (e) {} },
  clear() { try { Object.keys(sessionStorage).filter(k => k.startsWith("peanut-arcade:w:")).forEach(k => sessionStorage.removeItem(k)); } catch (e) {} }
};
/* 글자 수: 빈칸을 빼고, 같은 글자를 길게 늘인 것은 세 개까지만 센다 */
const letters = s => [...s.replace(/\s/g, "").replace(/([^])\1{3,}/gu, "$1$1$1")].length;
function paper(A, head, holder, foot) {
  A.ui.innerHTML = `<div class="paper">${head}<textarea id="ta" aria-label="글 쓰는 곳" placeholder="${holder}" spellcheck="false" autocomplete="off"></textarea><div class="foot"><span id="cnt" class="cnt" aria-live="off"></span>${foot}</div></div>`; return $("#ta");
}

/* 1·2학년, 3·4학년, 5·6학년 차례 */
const NOUNS = ["강아지 고양이 토끼 우산 모자 양말 가방 연필 사과 우유 엄마 아빠 할머니 친구 선생님 놀이터 학교 바다 나무 꽃 비 눈 해님 달 공 그네 자전거 생일 인형 그림책 신발 밥 물 노래 춤 빵 버스 병원 시장 풍선", "우산 고양이 라면 자전거 번개 할머니 풍선 도서관 양말 거북 냉장고 비밀 지우개 바다 로봇 숙제 떡볶이 외계인 거울 달리기 선풍기 편지 감자 피아노 지하철 눈사람 안경 축구공 비누 도깨비 젤리 운동화 달력 무지개 모기 열쇠 김밥 그림자 북극곰 청소기 별똥별 방귀 베개 급식 이불 땅콩 문어 상어 보물 나침반", "용기 약속 비밀 후회 기회 실수 고민 질문 경험 습관 상상 추억 선택 노력 변화 소문 침묵 우정 이웃 지구 기후 재활용 발명 토론 규칙 책임 자유 양심 칭찬 갈등 여행 도서관 편지 거울 그림자 별똥별 외계인 로봇 냉장고 떡볶이"].map(s => s.split(" "));
game({id: "trio", kind: 4, write: true, name: "세 낱말 한 문장", how: "낱말 세 개를 모두 넣어 한 문장을 지어요. 3분 동안 몇 문장을 지을 수 있을까요?", keys: "글자를 쳐서 쓰고 엔터", levels: ["1·2학년 쉬운 낱말", "3·4학년 재미있는 낱말", "5·6학년 생각하는 낱말"], fmt: v => v + "문장",
  icon(c) { box(c, 0, 0, 96, 56, "#6fcf9a"); [["우산", 8, 8, "#ffd23f"], ["상어", 48, 8, "#ff9ec1"], ["라면", 28, 31, PAPER]].forEach(([s, x, y, k]) => { box(c, x, y, 40, 19, k, 2); txt(c, s, x + 20, y + 10.5, 12); }); },
  start(A) {
    const next = deck(NOUNS[A.lv]), out = []; let w, left = 180, T = 0, hop = 0, done = false;
    const ta = paper(A, '<div class="chips" id="chips"></div><p class="say" id="say" role="status">세 낱말을 모두 넣어 보세요.</p>', "예: 비 오는 날 …", '<button class="btn sm" id="skip" type="button">다른 낱말</button><button class="btn sm go" id="put" type="button">문장 완성</button>');
    const say = s => $("#say").textContent = s, mark = () => { $("#chips").innerHTML = w.map(s => `<span class="${ta.value.includes(s) ? "on" : ""}">${s}</span>`).join(""); }, show = () => A.hud(out.length + "문장", `${Math.max(0, Math.ceil(left)) / 60 | 0}:${String(Math.max(0, Math.ceil(left)) % 60).padStart(2, "0")}`);
    const mk = () => { w = [next()]; while (w.length < 3) { const s = next(); if (!w.includes(s)) w.push(s); } ta.value = ""; mark(); }; mk(); show(); $("#cnt").textContent = "0문장";
    const go = () => { if (done) return; const s = ta.value.trim().replace(/\s+/g, " "), no = w.filter(q => !s.includes(q)); if (no.length) { say(`아직 안 넣은 낱말: ${no.join(", ")}`); sfx.bad(); } else if (letters(s) < letters(w.join("")) + 5) { say("조금만 더 길게 써 보세요."); sfx.bad(); } else { out.push(s); DRAFT.set("trio", out.join("\n")); hop = 1; sfx.great(); fx.burst(A.W / 2, 60, "#ffd23f", 20); $("#cnt").textContent = out.length + "문장"; say("좋아요! 다음 세 낱말이에요."); show(); mk(); } ta.focus(); };
    ta.oninput = () => { sfx.key(); mark(); }; ta.onkeydown = e => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); go(); } }; $("#put").onclick = go; $("#skip").onclick = () => { if (!done) { mk(); say("새 낱말로 바꿨어요."); ta.focus(); } };
    return {
      focus() { ta.focus({preventScroll: true}); },
      update(dt) { T += dt; hop = Math.max(0, hop - dt * 1.6); if (done) return; left -= dt; show(); if (left <= 0) { done = true; ta.readOnly = true; A.end(out.length, out.length ? "" : "다음에는 한 문장부터 천천히 지어 봐요.", out.join("\n")); } },
      draw(c) { box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, 40, 28, 14, "#ffe27a"); cloud(c, A.W * .6 + Math.sin(T * .3) * 10, 12, 1.1); sea(c, A.W, A.H, 92, T, 12); const n = Math.min(out.length, 12), x = A.W / 2 - n * 9; for (let i = 0; i < n; i++) spr(c, "star", x + i * 18 + 9, 22, 17); boat(c, A.W / 2, 82 - Math.sin(hop * 3.14) * 26 + Math.sin(T * 2) * 2, 38); }
    };
  }});

game({id: "sink", kind: 4, write: true, name: "멈추면 퐁당", how: "2분 동안 멈추지 말고 써요. 손을 오래 멈추면 물이 차올라 배가 가라앉아요. 맞춤법은 신경 쓰지 않아도 돼요.", keys: "글자를 쳐서 써요", fmt: v => v + "자",
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); boat(c, 48, 28, 40); sea(c, 96, 56, 34, 0, 6); },
  start(A) {
    const top = pick(["내가 하루 동안 교장 선생님이 된다면", "냉장고 속에서 누가 나를 불렀다", "요즘 자꾸 생각나는 것", "내가 가장 좋아하는 간식을 외계인에게 설명하기", "잠이 안 오는 밤에 하는 생각", "우리 반이 통째로 무인도에 갔다", "10년 뒤의 나에게", "세상에서 숙제가 사라진 날", "내가 만들고 싶은 놀이", "오늘 하루 중 가장 기억나는 순간", "동물 하나를 골라 하루를 바꿔 산다면", "비 오는 날 하고 싶은 일"]);
    const ta = paper(A, `<p class="topic">${top}</p>`, "첫 글자를 쓰면 시작해요. 떠오르는 대로 써요.", ""); let left = 120, idle = 0, water = 0, T = 0, on = false, done = false, sunk = false, dive = 0;
    const show = () => A.hud(letters(ta.value) + "자", `${Math.ceil(left) / 60 | 0}:${String(Math.ceil(left) % 60).padStart(2, "0")}`), note = () => { $("#cnt").textContent = !on ? "첫 글자를 기다리고 있어요" : water > .55 ? "가라앉아요! 아무 말이나 써요" : water > .12 ? "물이 차오르고 있어요" : "좋아요, 계속 써요"; $("#cnt").classList.toggle("hot", water > .55); }; show(); note();
    ta.oninput = () => { sfx.key(); on = true; idle = 0; water = Math.max(0, water - .12); DRAFT.set("sink", top + "\n\n" + ta.value); };
    const fin = msg => { done = true; ta.readOnly = true; A.end(letters(ta.value), msg, top + "\n\n" + ta.value.trim()); };
    return {
      focus() { ta.focus({preventScroll: true}); },
      /* 3초까지는 봐주고, 그다음 7초 동안 물이 찬다 */
      update(dt) { T += dt; if (sunk) dive = Math.min(1, dive + dt * 1.4); if (!on || done) return; left = Math.max(0, left - dt); idle += dt; water = idle > 3 ? water + dt / 7 : Math.max(0, water - dt * .5); show(); note(); if (water >= 1) { sunk = true; sfx.splash(); sfx.lose(); fx.shake(8); fin("배는 퐁당 빠졌지만 글은 남았어요."); } else if (left <= 0) { sfx.great(); fin("끝까지 배를 지켰어요!"); } },
      draw(c) { box(c, 0, 0, A.W, A.H, water > .55 && Math.floor(T * 4) % 2 && !RM ? "#ff8a80" : "#ffb199"); disc(c, A.W - 50, 30, 15, "#ffe27a"); cloud(c, 24 + Math.sin(T * .3) * 8, 12, 1.1); const y = 78 + Math.sin(T * 2.4) * 2 + water * 16 + dive * 70; c.save(); c.translate(A.W / 2, y); c.rotate(water * .22 + dive * .5); boat(c, 0, 0, 44); c.restore(); if (sunk) spr(c, "gull", A.W / 2 - 60, 40 + Math.sin(T * 4) * 3, 24); sea(c, A.W, A.H, 86 - water * 6, T, 12); }
    };
  }});
