"use strict";
/* ───── 받아쓰기 ─────
   문장은 dictbank.js, 직접 낸 문제는 dictset.js.
   소리는 기기에 든 한국어 목소리(speechSynthesis)로 읽는다. 목소리가 없으면 잠깐 보여 주고 가리는 "보고 외워 쓰기"로 바뀐다 */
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

/* 학년마다 문장을 다 돌 때까지 같은 문장이 다시 나오지 않는다 */
const DECKS = GRADES.map(g => [0, 1, 2].map(i => deck(g.q.slice(i * 10, i * 10 + 10))));
/* 틀린 곳이 든 낱말 */
const slip = L => { const w = []; L.forEach(([q, ok, sp, bad], i) => { if (!i || sp) w.push(["", 0]); const k = w[w.length - 1]; k[0] += q; if (!ok || bad) k[1] = 1; }); return w.filter(k => k[1]).slice(0, 2).map(k => k[0]).join(" "); };
DSET.load();

game({id: "dict", kind: 3, write: true, music: null, name: "받아쓰기", how: "학년을 고르고, 읽어 주는 문장을 잘 듣고 그대로 써요. 띄어쓰기도 봐요! 문제를 직접 내서 친구에게 줄 수도 있어요.", keys: "글자를 쳐서 쓰고 엔터",
  icon(c) { box(c, 0, 0, 96, 56, "#a7dd8f"); box(c, 34, 8, 54, 40, PAPER, 2.5); for (let i = 0; i < 3; i++) box(c, 40, 18 + i * 9, 42, 1.5, "#9be7ea"); txt(c, "100", 61, 27, 18, CORAL); box(c, 45, 38, 32, 2, CORAL); spr(c, "gull", 18, 28, 26); },
  start(A) {
    let Q = [], KEY = "", NAME = "", N = 10, view = "pick"; const miss = [], got = [], el = A.ui;
    let i = 0, score = 0, st = "ask", eye = !DB.sfx, T = 0, talk = false, look = 0, more = 0, wait = 0, done = false; A.stat = {ok: 0, no: 0, miss};
    let ta = null; const say = s => $("#say").textContent = s, pts = () => Math.round(score / N * 10), hud = () => { A.hud(NAME, pts() + "점"); $("#cnt").textContent = `${Math.min(i + 1, N)} / ${N}`; };
    const face = () => { $("#hear").textContent = eye ? more > 0 ? `다시 보기 ${more}번` : "다시 보기 끝" : "다시 듣기"; $("#hear").disabled = st !== "ask" || eye && (!more || look > 0); $("#slow").hidden = eye; $("#slow").disabled = st !== "ask"; $("#way").textContent = eye ? "듣고 쓰기" : "소리 없이"; $("#way").disabled = st !== "ask"; };
    const peek = () => { talk = false; look = 1.6 + Q[i][0].length * .13; $("#show").textContent = Q[i][0]; $("#show").hidden = false; ta.hidden = true; say("잘 보고 외워요. 곧 가려져요."); face(); };
    const hide = () => { look = 0; $("#show").hidden = true; ta.hidden = false; say("외운 문장을 그대로 써요. 문장 부호는 보지 않아요."); face(); ta.focus({preventScroll: true}); };
    const read = rate => { talk = true; say("잘 들어요."); VOICE.say(Q[i][0], rate, () => { talk = false; say("들은 문장을 그대로 써요. 문장 부호는 보지 않아요."); }, () => { if (done || !ta || !ta.isConnected) return; eye = true; more = 2; peek(); say("이 기기에서는 소리가 나지 않아서, 보고 외워 쓰기로 바꿨어요."); }); };
    const ask = () => { st = "ask"; more = 2; ta.value = ""; ta.readOnly = false; $("#mark").hidden = true; $("#put").textContent = "다 썼어요"; $("#show").hidden = true; ta.hidden = false; hud(); face(); eye ? peek() : read(.85); };
    const line = (L, who) => L.map(([q, ok, sp, bad]) => `${sp ? bad ? `<i class="gap">${who ? "⌒" : "∨"}</i>` : " " : bad && who ? '<i class="gap">∨</i>' : ""}${ok ? esc(q) : `<b>${esc(q)}</b>`}`).join("");
    const put = () => {
      if (done || look > 0) return; if (st === "show") { if (wait > 0) return; if (++i >= Q.length) { i = N - 1; end(); return; } ask(); ta.focus({preventScroll: true}); return; }
      const mine = plain(ta.value); if (!mine) { say(eye ? "외운 만큼이라도 써 보세요." : "들은 만큼이라도 써 보세요. 다시 들어도 괜찮아요."); sfx.bad(); return; }
      VOICE.hush(); talk = false; st = "show"; wait = .5; ta.readOnly = true; const [s, w0, tip] = Q[i], r = pair(mine, plain(s)), w = w0 || slip(r.b), p = r.no ? r.no === 1 ? 5 : r.no <= 3 ? 2 : 0 : r.gap ? 8 : 10; score += p; got.push(p);
      if (p === 10) { A.stat.ok++; sfx.great(); fx.burst(A.W / 2, 60, "#ffd23f", 24); } else { A.stat.no++; miss.push(w); p ? sfx.good() : sfx.bad(); }
      ta.hidden = true; const m = $("#mark"); m.innerHTML = `<p class="pt">${p === 10 ? "딱 맞았어요!" : !r.no ? "글자는 다 맞았어요. 띄어쓰기를 봐요." : p ? "아까워요!" : "다음에는 맞힐 수 있어요."} ${N === 10 ? `<b>${p ? "+" : ""}${p}점</b>` : ""}</p>${p === 10 ? "" : `<p><span>내가 쓴 글</span>${line(r.a, 1)}</p>`}<p class="right"><span>바른 글</span>${line(r.b, 0)}</p>${tip ? `<p class="tip">${w0 ? `<b>${esc(w0)}</b> ` : ""}${esc(tip)}</p>` : ""}`; m.hidden = false;
      say(p === 10 || !r.gap ? "" : "∨ 띄어 쓰는 곳, ⌒ 붙여 쓰는 곳"); $("#put").textContent = i === N - 1 ? "점수 보기" : "다음 문장"; hud(); face(); $("#put").focus({preventScroll: true});
    };
    const end = () => { done = true; const ten = got.filter(p => p === 10).length; DSET.best(KEY, pts()); A.end(pts(), `${esc(NAME)}: ${N}문장 가운데 ${ten}문장을 딱 맞게 썼어요.${miss.length ? ` 다시 볼 말: ${miss.slice(0, 5).map(esc).join(", ")}` : ""}`); };
    const run = (key, name, q) => {
      KEY = key; NAME = name; Q = q; N = q.length; view = "play"; i = score = 0;
      A.ui.innerHTML = `<div class="paper dict"><div class="foot"><button class="btn sm go" id="hear" type="button"></button><button class="btn sm" id="slow" type="button">천천히</button><span class="sp1"></span><button class="btn sm" id="way" type="button"></button></div><p class="say" id="say" role="status"></p><p class="topic" id="show" hidden></p><textarea id="ta" rows="2" aria-label="받아 쓰는 곳" placeholder="들은 문장을 여기에 써요" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"></textarea><div id="mark" class="mark" hidden></div><div class="foot"><span id="cnt" class="cnt"></span><button class="btn sm go" id="put" type="button">다 썼어요</button></div></div>`;
      ta = $("#ta"); ta.oninput = () => sfx.key(); ta.onkeydown = e => { if (e.key !== "Enter") return; if (e.isComposing || e.keyCode === 229) { const v = ta.value; setTimeout(() => { if (st === "ask" && ta.isConnected && ta.value.length >= v.length) { ta.value = ta.value.replace(/\n/g, ""); put(); } }, 30); return; } e.preventDefault(); put(); };
    $("#put").onclick = put; $("#hear").onclick = () => { if (eye) { more--; peek(); } else { read(.85); ta.focus({preventScroll: true}); } }; $("#slow").onclick = () => { read(.55); ta.focus({preventScroll: true}); }; $("#way").onclick = () => { VOICE.hush(); eye = !eye; more = 2; if (eye) peek(); else { hide(); read(.85); } };
      ask(); ta.focus({preventScroll: true});
    };
    /* 고르기 */
    const page = (h, head) => { ta = null; A.hud(head); el.innerHTML = `<div class="paper lt scroll">${h}</div>`; el.firstChild.scrollTop = 0; }, on = (q, f) => { const b = $(q); if (b) b.onclick = f; }, all = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)), rec = k => DSET.b[k] == null ? "아직 안 풀었어요" : `최고 ${DSET.b[k]}점`;
    const menu = () => {
      view = "pick"; const n = OURS.length + DSET.s.length; page(`<p class="topic">몇 학년 받아쓰기를 할까요?</p><div class="bk gr">${GRADES.map((g, k) => `<button type="button" data-g="${k}" style="--c:${g.c}"><b>${g.t}</b><span>${g.d}</span><em>${rec("g" + (k + 1))}</em></button>`).join("")}</div><p class="topic">직접 낸 문제</p><div class="bk gr"><button type="button" id="mine0" style="--c:#7cc4d6"><b>낸 문제 풀기</b><span>${n ? `${n}개가 있어요.` : "아직 없어요."}</span></button><button type="button" id="make" style="--c:#ff5a4e"><b>문제 내기</b><span>문장을 써서 나만의 문제를 만들어요.</span></button><button type="button" id="take" style="--c:#6fcf52"><b>코드 넣기</b><span>받은 문제 코드를 붙여 넣어요.</span></button></div>`, "학년을 골라요");
      all("[data-g]", b => { const k = +b.dataset.g; run("g" + (k + 1), GRADES[k].t, [3, 4, 3].flatMap((n, j) => Array.from({length: n}, DECKS[k][j]))); }); on("#mine0", sets); on("#make", () => edit()); on("#take", take);
    };
    const sets = () => {
      view = "sets"; const L = [...OURS.map((o, k) => ({...o, id: "our" + k, our: 1})), ...DSET.s]; page(`<p class="topic">직접 낸 문제</p>${L.length ? "" : `<p class="say">아직 낸 문제가 없어요. 문제를 내거나, 받은 코드를 넣어 보세요.</p>`}<div class="sets">${L.map((o, k) => `<section><h3></h3><p>${o.q.length}문장 · ${rec(o.id)}${o.in ? " · 코드로 받은 문제" : ""}</p><div class="foot"><button class="btn sm go" data-p="${k}" type="button">풀기</button>${o.our ? "" : `<button class="btn sm" data-c="${k}" type="button">코드 보기</button>${o.in ? "" : `<button class="btn sm" data-e="${k}" type="button">고치기</button>`}<button class="btn sm" data-x="${k}" type="button">지우기</button>`}</div></section>`).join("")}</div><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm" id="take" type="button">코드 넣기</button><button class="btn sm go" id="make" type="button">문제 내기</button></div>`, "직접 낸 문제");
      el.querySelectorAll(".sets h3").forEach((h, k) => h.textContent = L[k].t); on("#bk", menu); on("#make", () => edit()); on("#take", take); const of = (b, d) => L[+b.dataset[d]];
      all("[data-p]", b => { const o = of(b, "p"); run(o.id, o.t, o.q.map(([s, h]) => [s, "", h || ""])); }); all("[data-c]", b => give(of(b, "c"))); all("[data-e]", b => edit(of(b, "e"))); all("[data-x]", b => { if (b.dataset.y) { DSET.drop(of(b, "x").id); sets(); } else { b.dataset.y = 1; b.textContent = "정말 지울까요?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.y; b.textContent = "지우기"; } }, 4000); } });
    };
    const edit = o => {
      view = "edit"; if (o) DSET.d = [o.t, o.q.map(r => r[1] ? `${r[0]} / ${r[1]}` : r[0]).join("\n"), o.id]; else if (!DSET.d || DSET.d[2]) DSET.d = ["", "", ""];
      page(`<p class="topic">${DSET.d[2] ? "문제 고치기" : "문제 내기"}</p><label class="to"><span>제목</span><input id="ttl" maxlength="20" autocomplete="off" placeholder="예: 국어 3단원 받아쓰기"></label><p class="say">한 줄에 한 문장씩 써요. 한글이나 워드에서 복사해 붙여 넣어도 돼요. 도움말은 문장 뒤에 / 를 쓰고 적어요.</p><textarea id="sen" aria-label="받아쓰기 문장" spellcheck="false" autocomplete="off" placeholder="바람이 솔솔 분다.
하늘이 맑고 푸르다. / 받침 ㄺ을 써요."></textarea><p class="say" id="chk" role="status"></p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm go" id="ok" type="button">저장하기</button></div>`, "문제 내기");
      const t = $("#ttl"), a = $("#sen"), look = () => { const q = DSET.parse(a.value), long = q.findIndex(r => r[0].length > DLEN), bad = !q.length ? "" : q.length > DMAX ? `${q.length}문장이에요. ${DMAX}문장까지 낼 수 있어요.` : long >= 0 ? `${long + 1}번째 문장이 너무 길어요. ${DLEN}자까지 쓸 수 있어요.` : ""; $("#chk").className = bad ? "warn" : "say"; $("#chk").textContent = bad || `${q.length}문장`; $("#ok").disabled = !q.length || !!bad; return q; };
      t.value = DSET.d[0]; a.value = DSET.d[1]; look(); t.oninput = a.oninput = () => { DSET.d[0] = t.value; DSET.d[1] = a.value; DSET.save(); look(); }; on("#bk", () => { if (DSET.d[2]) DSET.d = null; DSET.save(); o ? sets() : menu(); });
      on("#ok", () => { const n = DSET.tidy({t: t.value.trim(), q: look()}, DSET.d[2] || "s" + Date.now().toString(36)); if (!n) return; DSET.d = null; const ok = DSET.put(n); sfx.good(); give(n, ok ? "저장했어요!" : "이 기기에는 저장되지 않아요. 코드를 복사해 두세요."); }); t.focus({preventScroll: true});
    };
    const give = (o, msg) => {
      view = "give"; page(`${msg ? `<p class="tipb">${msg}</p>` : ""}<p class="topic" id="nm"></p><p class="say">이 문제는 지금 이 기기에만 있어요. 아래 코드를 복사해 학급 게시판이나 대화방에 올리면, 친구들도 풀 수 있어요. 코드만 보고는 문장을 알 수 없어요.</p><textarea id="cd" class="cd" readonly aria-label="문제 코드"></textarea><p class="tipb"><b>받은 사람은</b> 받아쓰기에서 '코드 넣기'를 누르고 코드를 붙여 넣어요.</p><div class="foot stick"><button class="btn sm" id="bk" type="button">문제 목록</button><span class="sp1"></span><button class="btn sm" id="go" type="button">풀어 보기</button><button class="btn sm go" id="cp" type="button">코드 복사하기</button></div>`, "문제 코드");
      $("#nm").textContent = `${o.t} (${o.q.length}문장)`; const c = $("#cd"); c.value = DSET.code(o); on("#bk", sets); on("#go", () => run(o.id, o.t, o.q.map(([s, h]) => [s, "", h || ""])));
      on("#cp", () => { const b = $("#cp"), tell = s => { b.textContent = s; setTimeout(() => { if (b.isConnected) b.textContent = "코드 복사하기"; }, 1800); }, old = () => { c.focus(); c.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} tell(ok ? "복사했어요" : "코드를 길게 눌러 복사해요"); }; try { navigator.clipboard.writeText(c.value).then(() => tell("복사했어요"), old); } catch (e) { old(); } });
    };
    const take = () => {
      view = "take"; page(`<p class="topic">코드 넣기</p><p class="say">받은 코드를 처음부터 끝까지 복사해서 아래에 붙여 넣어요.</p><textarea id="cd" class="cd" aria-label="문제 코드 넣는 곳" spellcheck="false" autocomplete="off" placeholder="땅콩받아쓰기:…:끝"></textarea><p class="say" id="chk" role="status"></p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm go" id="ok" type="button">문제 받기</button></div>`, "코드 넣기"); on("#bk", menu); $("#cd").focus({preventScroll: true});
      on("#ok", () => { const o = DSET.read($("#cd").value); if (typeof o === "string") { $("#chk").className = "warn"; $("#chk").textContent = o; sfx.bad(); return; } const key = x => x.t + JSON.stringify(x.q); if (!DSET.s.some(x => key(x) === key(o))) DSET.put(o); sfx.good(); sets(); });
    };
    menu();
    return {
      focus() { if (ta) ta.focus({preventScroll: true}); }, resume() { if (view === "play" && st === "ask" && !eye) read(.85); }, bank: () => view === "play" ? pts() : 0,
      update(dt) { T += dt; wait -= dt; if (look > 0 && (look -= dt) <= 0) hide(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, A.W - 40, 26, 13, "#ffe27a"); cloud(c, 16 + Math.sin(T * .3) * 8, 10, 1); sea(c, A.W, A.H, 92, T, 10); const m = A.W / 2, x = m - 44, y = 66 + (talk ? Math.sin(T * 16) * 2 : Math.sin(T * 2) * 2); spr(c, "gull", x, y, 48, {flip: false});
        if (talk) for (let k = 0; k < 3; k++) { c.globalAlpha = .35 + .65 * ((T * 3 - k) % 3 < 1.4 ? 1 : 0); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x + 22, y - 2, 12 + k * 10, -.7, .7); c.stroke(); } c.globalAlpha = 1; spr(c, "cap", m + 48, 72, 46, {flip: true});
        const w = Math.min(16, (A.W - 20) / N); if (view === "play") for (let k = 0; k < N; k++) { const p = got[k], a = m + (k - (N - 1) / 2) * w; disc(c, a, 108, Math.min(5, w / 2 - 1), p == null ? k === i && !done ? PAPER : "#7cc4d6" : p === 10 ? "#ffd23f" : p ? "#ff9a3c" : CORAL, 2); }
      }
    };
  }});
