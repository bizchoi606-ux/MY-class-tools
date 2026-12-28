"use strict";
/* ───── 받아쓰기 ─────
   문장|눈여겨볼 말|도움말. 줄을 더하면 늘어난다. 띄어쓰기가 두 가지로 되는 말(보조 용언 등)은 넣지 않는다.
   소리는 기기에 든 한국어 목소리(speechSynthesis)로 읽는다. 목소리가 없으면 잠깐 보여 주고 가리는 "보고 외워 쓰기"로 바뀐다 */
const DICT = [`꽃잎이 바람에 날린다.|꽃잎|[꼰닙]으로 소리 나지만 '꽃'과 '잎'을 살려 써요.
국물이 참 시원하다.|국물|[궁물]로 소리 나지만 '국'을 살려 써요.
같이 운동장에 나가자.|같이|[가치]로 소리 나지만 '같이'로 써요.
손을 깨끗이 씻었다.|깨끗이|'깨끗히'가 아니라 '깨끗이'예요.
나뭇잎이 떨어졌다.|나뭇잎|'나무'와 '잎' 사이에 ㅅ을 받쳐 써요.
무릎이 까졌다.|무릎|받침은 ㅍ이에요. [무르피]로 소리 나요.
책을 많이 읽었다.|많이|받침 ㄶ을 써요.
낮잠을 푹 잤다.|낮잠|'낮'의 받침은 ㅈ이에요.
부엌에서 냄새가 난다.|부엌|받침은 ㅋ이에요.
값이 너무 비싸다.|값|받침 ㅄ을 써요. [갑씨]로 소리 나요.
넓은 들판을 달렸다.|넓은|받침 ㄼ을 써요.
콧물이 자꾸 나온다.|콧물|'코'에 ㅅ을 받쳐 써요. [콘물]로 소리 나요.
얼음이 꽁꽁 얼었다.|얼음|소리 나는 대로 '어름'이라고 쓰지 않아요.
옷을 옷걸이에 걸었다.|옷걸이|[옫꺼리]로 소리 나지만 '옷'과 '걸이'를 살려 써요.`,
`오늘이 며칠인지 잊어버렸다.|며칠|'몇일'은 없는 말이에요. 언제나 '며칠'로 써요.
설거지는 내가 할게.|할게|소리는 [할께]지만 '할게'로 써요.
김치찌개가 보글보글 끓는다.|찌개|'찌게'가 아니라 '찌개'예요.
오랜만에 할머니 댁에 갔다.|오랜만|'오래간만'을 줄인 말이라서 '오랜만'이에요.
왠지 좋은 일이 생길 것 같다.|왠지|'왜인지'를 줄인 말이라서 '왠지'예요.
교실에서 뛰면 안 돼요.|안 돼요|'안'은 띄어 쓰고, '되어요'를 줄여 '돼요'로 써요.
내 짝꿍은 웃음이 많다.|짝꿍|'짝궁'이 아니라 '짝꿍'이에요.
떡볶이가 매워서 물을 마셨다.|떡볶이|'볶다'에서 온 말이라서 받침이 ㄲ이에요.
동생에게 구구단을 가르쳤다.|가르쳤다|알려 주는 것은 '가르치다', 손으로 짚는 것은 '가리키다'예요.
감기가 다 나아서 학교에 갔다.|나아서|병은 '낫다', 아기는 '낳다'예요.
편지를 봉투에 넣어 부쳤다.|부쳤다|편지는 '부치다', 풀로는 '붙이다'예요.
문을 잠그고 집을 나섰다.|잠그고|'잠구고'가 아니라 '잠그고'예요.
베개를 베고 스르르 잠들었다.|베개|'베다'에서 온 말이라서 '베개'예요.
마당에 낙엽이 수북이 쌓였다.|수북이|'수북히'가 아니라 '수북이'예요.
쓰레기를 함부로 버리지 말자.|함부로|'함부러'가 아니라 '함부로'예요.
고양이가 의자 밑에 숨었다.|밑에|받침은 ㅌ이에요. [미테]로 소리 나요.
아무리 찾아도 지우개가 없다.|없다|받침 ㅄ을 써요.
사과를 깎아 접시에 담았다.|깎아|받침은 ㄲ이에요.`,
`친구가 온 지 벌써 한 시간이 지났다.|온 지|시간이 흐른 것을 말하는 '지'는 띄어 써요.
할 수 있는 만큼만 하면 된다.|할 수|'할 수'는 띄어 써요. '있는 만큼'도 띄어 써요.
웃을 뿐 아무 말도 하지 않았다.|웃을 뿐|꾸며 주는 말 뒤의 '뿐'은 띄어 써요.
네가 본 대로 솔직히 말해라.|본 대로|꾸며 주는 말 뒤의 '대로'는 띄어 써요.
먹을 것이 없어서 물만 마셨다.|먹을 것|'것'은 앞말과 띄어 써요.
책상 위에 연필 두 자루를 놓았다.|두 자루|세는 말은 앞말과 띄어 써요.
그 말을 듣자마자 얼굴이 빨개졌다.|듣자마자|'-자마자'는 붙여 써요.
이 문제는 생각할수록 알쏭달쏭하다.|생각할수록|'-ㄹ수록'은 붙여 써요.
집에 가는 길에 문방구에 들렀다.|들렀다|'들렸다'가 아니에요. '들르다'에서 온 말이에요.
굳이 말하지 않아도 마음을 안다.|굳이|[구지]로 소리 나지만 '굳이'로 써요.
이불을 덮자마자 곯아떨어졌다.|곯아떨어졌다|받침 ㅀ을 쓰고, 모두 붙여 써요.
젊은이가 무거운 짐을 번쩍 들었다.|젊은이|받침 ㄻ을 써요. [절므니]로 소리 나요.
나는 웬만해서는 울지 않는다.|웬만해서는|'왠만해서는'이 아니라 '웬만해서는'이에요.
오늘은 어제보다 훨씬 덜 춥다.|어제보다|견주는 말 '보다'는 앞말에 붙여 써요.
운동장을 세 바퀴나 뛰었더니 숨이 차다.|세 바퀴나|'세'와 '바퀴'는 띄고, '나'는 붙여 써요.`].map(s => s.split("\n").map(r => r.split("|")));

/* 문장 부호는 빼고 견준다 */
const plain = s => s.normalize("NFC").replace(/[.,?!'"‘’“”…·~]/g, "").replace(/\s+/g, " ").trim();
/* 두 글을 글자끼리 맞대어 본다. a, b 저마다 [글자, 짝이 있는지, 앞에 빈칸이 있는지, 짝의 빈칸과 다른지] */
function pair(a, b) {
  const cut = s => { const r = []; let sp = false; for (const q of s) { if (q === " ") sp = true; else { r.push([q, false, sp && r.length > 0, false]); sp = false; } } return r; }, X = cut(a), Y = cut(b), n = X.length, m = Y.length, L = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = X[i][0] === Y[j][0] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (X[i][0] === Y[j][0]) { X[i][1] = Y[j][1] = true; if (X[i][2] !== Y[j][2]) X[i][3] = Y[j][3] = true; i++; j++; } else L[i + 1][j] >= L[i][j + 1] ? i++ : j++;
  return {a: X, b: Y, no: Math.max(n, m) - L[0][0], gap: Y.filter(q => q[3]).length};
}

/* 읽어 주기 */
const VOICE = {
  on: "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function", id: 0,
  list() { try { return speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang)); } catch (e) { return []; } },
  hush() { this.id++; if (this.on) try { speechSynthesis.cancel(); } catch (e) {} },
  /* fail: 소리가 나지 않을 때 부른다 */
  say(s, rate, done, fail) {
    this.hush(); const id = this.id, me = f => () => { if (id === this.id) f(); }; if (!this.on) { fail(); return; }
    let live = false; const bad = me(() => { this.hush(); fail(); });
    setTimeout(me(() => { try {
      const v = this.list(), u = this.u = new SpeechSynthesisUtterance(s); u.lang = "ko-KR"; if (v.length) u.voice = v.find(q => q.localService) || v[0]; else if (speechSynthesis.getVoices().length) { bad(); return; }
      u.rate = rate; u.onstart = () => live = true; u.onend = me(() => live ? done() : bad()); u.onerror = bad; speechSynthesis.speak(u); setTimeout(me(() => { if (!live) bad(); }), 4000);
    } catch (e) { bad(); } }), 60);
  }
};
if (VOICE.on) VOICE.list(); // 목소리 목록은 처음 부른 뒤에야 채워지는 기기가 있다

game({id: "dict", kind: 3, write: true, music: null, name: "받아쓰기", how: "읽어 주는 문장을 잘 듣고 그대로 써요. 모두 열 문장이고 점점 어려워져요. 띄어쓰기도 봐요!", keys: "글자를 쳐서 쓰고 엔터",
  icon(c) { box(c, 0, 0, 96, 56, "#a7dd8f"); box(c, 34, 8, 54, 40, PAPER, 2.5); for (let i = 0; i < 3; i++) box(c, 40, 18 + i * 9, 42, 1.5, "#9be7ea"); txt(c, "100", 61, 27, 18, CORAL); box(c, 45, 38, 32, 2, CORAL); spr(c, "gull", 18, 28, 26); },
  start(A) {
    const Q = [3, 4, 3].flatMap((n, i) => { const next = deck(DICT[i]); return Array.from({length: n}, next); }), miss = [], got = [];
    let i = 0, score = 0, st = "ask", eye = !DB.sfx, T = 0, talk = false, look = 0, more = 0, wait = 0, done = false, first = true; A.stat = {ok: 0, no: 0, miss};
    A.ui.innerHTML = `<div class="paper dict"><div class="foot"><button class="btn sm go" id="hear" type="button"></button><button class="btn sm" id="slow" type="button">천천히</button><span class="sp1"></span><button class="btn sm" id="way" type="button"></button></div><p class="say" id="say" role="status"></p><p class="topic" id="show" hidden></p><textarea id="ta" rows="2" aria-label="받아 쓰는 곳" placeholder="들은 문장을 여기에 써요" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"></textarea><div id="mark" class="mark" hidden></div><div class="foot"><span id="cnt" class="cnt"></span><button class="btn sm go" id="put" type="button">다 썼어요</button></div></div>`;
    const ta = $("#ta"), say = s => $("#say").textContent = s, hud = () => { A.hud(score + "점"); $("#cnt").textContent = `${Math.min(i + 1, 10)} / 10`; };
    const face = () => { $("#hear").textContent = eye ? more > 0 ? `다시 보기 ${more}번` : "다시 보기 끝" : "다시 듣기"; $("#hear").disabled = st !== "ask" || eye && (!more || look > 0); $("#slow").hidden = eye; $("#slow").disabled = st !== "ask"; $("#way").textContent = eye ? "듣고 쓰기" : "소리 없이"; $("#way").disabled = st !== "ask"; };
    const peek = () => { talk = false; look = 1.6 + Q[i][0].length * .13; $("#show").textContent = Q[i][0]; $("#show").hidden = false; ta.hidden = true; say("잘 보고 외워요. 곧 가려져요."); face(); };
    const hide = () => { look = 0; $("#show").hidden = true; ta.hidden = false; say("외운 문장을 그대로 써요. 문장 부호는 보지 않아요."); face(); ta.focus({preventScroll: true}); };
    const read = rate => { talk = true; say("잘 들어요."); VOICE.say(Q[i][0], rate, () => { talk = false; say("들은 문장을 그대로 써요. 문장 부호는 보지 않아요."); }, () => { if (done || !ta.isConnected) return; eye = true; more = 2; peek(); say("이 기기에서는 소리가 나지 않아서, 보고 외워 쓰기로 바꿨어요."); }); };
    const ask = () => { st = "ask"; more = 2; ta.value = ""; ta.readOnly = false; $("#mark").hidden = true; $("#put").textContent = "다 썼어요"; $("#show").hidden = true; ta.hidden = false; hud(); face(); eye ? peek() : read(.85); };
    const line = (L, who) => L.map(([q, ok, sp, bad]) => `${sp ? bad ? `<i class="gap">${who ? "⌒" : "∨"}</i>` : " " : bad && who ? '<i class="gap">∨</i>' : ""}${ok ? esc(q) : `<b>${esc(q)}</b>`}`).join("");
    const put = () => {
      if (done || look > 0) return; if (st === "show") { if (wait > 0) return; if (++i >= Q.length) { i = 9; end(); return; } ask(); ta.focus({preventScroll: true}); return; }
      const mine = plain(ta.value); if (!mine) { say(eye ? "외운 만큼이라도 써 보세요." : "들은 만큼이라도 써 보세요. 다시 들어도 괜찮아요."); sfx.bad(); return; }
      VOICE.hush(); talk = false; st = "show"; wait = .5; ta.readOnly = true; const [s, w, tip] = Q[i], r = pair(mine, plain(s)), p = r.no ? r.no === 1 ? 5 : r.no <= 3 ? 2 : 0 : r.gap ? 8 : 10; score += p; got.push(p);
      if (p === 10) { A.stat.ok++; sfx.great(); fx.burst(A.W / 2, 60, "#ffd23f", 24); } else { A.stat.no++; miss.push(w); p ? sfx.good() : sfx.bad(); }
      ta.hidden = true; const m = $("#mark"); m.innerHTML = `<p class="pt">${p === 10 ? "딱 맞았어요!" : !r.no ? "글자는 다 맞았어요. 띄어쓰기를 봐요." : p ? "아까워요!" : "다음에는 맞힐 수 있어요."} <b>${p ? "+" : ""}${p}점</b></p>${p === 10 ? "" : `<p><span>내가 쓴 글</span>${line(r.a, 1)}</p>`}<p class="right"><span>바른 글</span>${line(r.b, 0)}</p><p class="tip"><b>${esc(w)}</b> ${esc(tip)}</p>`; m.hidden = false;
      say(p === 10 || !r.gap ? "" : "∨ 띄어 쓰는 곳, ⌒ 붙여 쓰는 곳"); $("#put").textContent = i === 9 ? "점수 보기" : "다음 문장"; hud(); face(); $("#put").focus({preventScroll: true});
    };
    const end = () => { done = true; const ten = got.filter(p => p === 10).length; A.end(score, `열 문장 가운데 ${ten}문장을 딱 맞게 썼어요.${miss.length ? ` 다시 볼 말: ${miss.slice(0, 5).map(esc).join(", ")}` : ""}`); };
    ta.oninput = () => sfx.key(); ta.onkeydown = e => { if (e.key !== "Enter") return; if (e.isComposing || e.keyCode === 229) { const v = ta.value; setTimeout(() => { if (st === "ask" && ta.isConnected && ta.value.length >= v.length) { ta.value = ta.value.replace(/\n/g, ""); put(); } }, 30); return; } e.preventDefault(); put(); };
    $("#put").onclick = put; $("#hear").onclick = () => { if (eye) { more--; peek(); } else { read(.85); ta.focus({preventScroll: true}); } }; $("#slow").onclick = () => { read(.55); ta.focus({preventScroll: true}); }; $("#way").onclick = () => { VOICE.hush(); eye = !eye; more = 2; if (eye) peek(); else { hide(); read(.85); } }; hud(); face();
    return {
      focus() { if (first) { first = false; ask(); } ta.focus({preventScroll: true}); }, resume() { if (st === "ask" && !eye) read(.85); }, bank: () => score,
      update(dt) { T += dt; wait -= dt; if (look > 0 && (look -= dt) <= 0) hide(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, A.W - 40, 26, 13, "#ffe27a"); cloud(c, 16 + Math.sin(T * .3) * 8, 10, 1); sea(c, A.W, A.H, 92, T, 10); const m = A.W / 2, x = m - 44, y = 66 + (talk ? Math.sin(T * 16) * 2 : Math.sin(T * 2) * 2); spr(c, "gull", x, y, 48, {flip: false});
        if (talk) for (let k = 0; k < 3; k++) { c.globalAlpha = .35 + .65 * ((T * 3 - k) % 3 < 1.4 ? 1 : 0); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x + 22, y - 2, 12 + k * 10, -.7, .7); c.stroke(); } c.globalAlpha = 1; spr(c, "cap", m + 48, 72, 46, {flip: true});
        const w = Math.min(16, (A.W - 20) / 10); for (let k = 0; k < 10; k++) { const p = got[k], a = m + (k - 4.5) * w; disc(c, a, 108, 5, p == null ? k === i && !done ? PAPER : "#7cc4d6" : p === 10 ? "#ffd23f" : p ? "#ff9a3c" : CORAL, 2); }
      }
    };
  }});
