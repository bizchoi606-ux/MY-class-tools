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

game({id: "story", kind: 4, write: true, name: "이야기 뽑기", how: "누가, 어디서, 무슨 일이 나오는지 뽑고 이어질 이야기를 써요. 시간제한은 없어요.", keys: "글자를 쳐서 써요", fmt: v => v + "자",
  icon(c) { box(c, 0, 0, 96, 56, "#9a72e0"); box(c, 8, 10, 80, 36, "#ff5a4e", 2.5); [["octo", 22], ["box", 48], ["star", 74]].forEach(([n, x]) => { box(c, x - 11, 16, 22, 24, PAPER, 2); spr(c, n, x, 28, 17); }); },
  start(A) {
    const P = [["졸린 문어 선장", "투명해진 전학생", "말하는 급식 로봇", "겁 많은 상어", "하루만 어른이 된 아이", "땅콩을 잃어버린 탐정", "백 살 먹은 거북", "거짓말을 못 하는 마술사", "우리 반 햄스터", "길을 잃은 우주인"], ["문 닫은 놀이공원에서", "학교 옥상에서", "바닷속 도서관에서", "멈춘 엘리베이터에서", "구름 위 분식집에서", "아무도 없는 교실에서", "달의 뒷면에서", "할머니 댁 다락방에서", "보물섬 동굴에서", "한밤의 박물관에서"], ["이상한 편지를 받았다", "똑같이 생긴 사람을 만났다", "시간을 되돌리는 단추를 찾았다", "절대 열면 안 되는 상자를 열었다", "웃음을 멈출 수 없게 되었다", "비밀 친구를 사귀었다", "세상에서 가장 큰 땅콩을 발견했다", "동물의 말을 알아듣게 되었다", "자기 이름을 잊어버렸다", "갑자기 몸이 콩알만 해졌다"]];
    const ta = paper(A, `<div class="reels">${["누가", "어디서", "무슨 일"].map((s, i) => `<div><b>${s}</b><p id="r${i}"></p></div>`).join("")}</div>`, "첫 문장을 써 볼까요?", '<button class="btn sm" id="again" type="button">다시 뽑기</button><button class="btn sm go" id="fin" type="button">다 썼어요</button>');
    let t = 0, tick = 0, got = P.map(pick), stop = 0, T = 0, done = false; const put = i => $("#r" + i).textContent = got[i], line = () => `${got[0]}${(got[0].charCodeAt(got[0].length - 1) - 44032) % 28 ? "이" : "가"} ${got[1]} ${got[2]}.`;
    const spin = () => { t = 0; stop = 0; sfx.go(); }, count = () => { const n = letters(ta.value); $("#cnt").textContent = n + "자"; A.hud(n + "자"); $("#fin").disabled = n < 10; if (ta.value) DRAFT.set("story", line() + "\n\n" + ta.value); }; count(); spin();
    ta.oninput = () => { sfx.key(); count(); }; $("#again").onclick = () => { if (!done) { spin(); ta.focus(); } };
    $("#fin").onclick = () => { if (done) return; if (stop < 3) { got.forEach((_, i) => put(i)); stop = 3; } done = true; ta.readOnly = true; const s = line() + "\n\n" + ta.value.trim(), n = letters(ta.value); DRAFT.set("story", s); sfx.great(); A.end(n, "멋진 이야기가 나왔어요.", s); };
    return {
      focus() { ta.focus({preventScroll: true}); },
      update(dt) { T += dt; t += dt; if (stop < 3 && (tick -= dt) < 0) { tick = .07; sfx.spin(); for (let i = stop; i < 3; i++) { got[i] = pick(P[i].filter(s => s !== got[i])); put(i); } if (t > .7 + stop * .45) { stop++; sfx.stop(); if (stop === 3) count(); } } },
      draw(c) { box(c, 0, 0, A.W, A.H, "#cbb5f5"); disc(c, A.W - 46, 30, 15, "#ffe27a"); cloud(c, A.W * .55 + Math.sin(T * .3) * 10, 16, 1.2); cloud(c, 20, 26, .9); sea(c, A.W, A.H, 88, T, 12); const m = A.W / 2, up = stop < 3 ? Math.sin(T * 20) * 3 : 0; [["octo", -64], ["box", 0], ["star", 64]].forEach(([n, x], i) => spr(c, n, m + x, 66 + (i >= stop ? up * (i % 2 ? 1 : -1) : Math.sin(T * 2 + i) * 2), 46)); }
    };
  }});

const NOUNS = "우산 고양이 라면 자전거 번개 할머니 풍선 도서관 양말 거북 냉장고 비밀 지우개 바다 로봇 숙제 떡볶이 외계인 거울 달리기 선풍기 편지 감자 피아노 지하철 눈사람 안경 축구공 비누 도깨비 젤리 운동화 달력 무지개 모기 열쇠 김밥 그림자 북극곰 청소기 별똥별 방귀 베개 급식 이불 땅콩 문어 상어 보물 나침반".split(" ");
game({id: "trio", kind: 4, write: true, name: "세 낱말 한 문장", how: "낱말 세 개를 모두 넣어 한 문장을 지어요. 3분 동안 몇 문장을 지을 수 있을까요?", keys: "글자를 쳐서 쓰고 엔터", fmt: v => v + "문장",
  icon(c) { box(c, 0, 0, 96, 56, "#6fcf9a"); [["우산", 8, 8, "#ffd23f"], ["상어", 48, 8, "#ff9ec1"], ["라면", 28, 31, PAPER]].forEach(([s, x, y, k]) => { box(c, x, y, 40, 19, k, 2); txt(c, s, x + 20, y + 10.5, 12); }); },
  start(A) {
    const next = deck(NOUNS), out = []; let w, left = 180, T = 0, hop = 0, done = false;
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
