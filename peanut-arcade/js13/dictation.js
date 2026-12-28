"use strict";
/* ───── 받아쓰기 ─────
   문장은 dictbank.js, 직접 낸 문제는 dictset.js, 약점과 AI는 dictcoach.js. 쳐서 쓰면 저절로 채점하고, 펜으로 쓰면 바른 글과 견주어 스스로 채점한다.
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
  list(l = "ko") { try { return speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(l)); } catch (e) { return []; } },
  hush() { this.id++; if (this.on) try { speechSynthesis.cancel(); } catch (e) {} },
  /* fail: 소리가 나지 않을 때 부른다 */
  say(s, rate, done, fail, l = "ko") {
    this.hush(); const id = this.id, me = f => () => { if (id === this.id) f(); }; if (!this.on) { fail(); return; }
    let live = false; const bad = me(() => { this.hush(); fail(); });
    setTimeout(me(() => { try {
      const v = this.list(l), u = this.u = new SpeechSynthesisUtterance(s); u.lang = l === "en" ? "en-US" : "ko-KR"; if (v.length) u.voice = v.find(q => q.localService && (l !== "en" || /US/i.test(q.lang))) || v.find(q => q.localService) || v[0]; else if (speechSynthesis.getVoices().length) { bad(); return; }
      u.rate = rate; u.onstart = () => live = true; u.onend = me(() => live ? done() : bad()); u.onerror = bad; speechSynthesis.speak(u); setTimeout(me(() => { if (!live) bad(); }), 4000);
    } catch (e) { bad(); } }), 60);
  }
};
if (VOICE.on) VOICE.list(); // 목소리 목록은 처음 부른 뒤에야 채워지는 기기가 있다

/* 학년마다 문장을 다 돌 때까지 같은 문장이 다시 나오지 않는다 */
const DECKS = GRADES.map(g => [0, 1, 2].map(i => deck(g.q.slice([0, 17, 33][i], [17, 33, 50][i]))));
/* n문장을 3:4:3으로. 한 판에 같은 문장이 두 번 나오지 않게 한다 */
const draw = (k, n) => [.3, .4, .3].flatMap((p, j) => { const r = []; while (r.length < Math.round(n * p)) { const q = DECKS[k][j](); if (!r.includes(q)) r.push(q); } return r; });
/* 틀린 곳이 든 낱말 */
const slip = L => { const w = []; L.forEach(([q, ok, sp, bad], i) => { if (!i || sp) w.push(["", 0]); const k = w[w.length - 1]; k[0] += q; if (!ok || bad) k[1] = 1; }); return w.filter(k => k[1]).slice(0, 2).map(k => k[0]).join(" "); };
DSET.load();
const MADE = []; // AI가 만든 문장. 다시 부탁할 때 겹치지 않게 알려 준다

game({id: "dict", kind: 3, write: true, slim: true, music: null, name: "받아쓰기", how: "학년을 고르고, 읽어 주는 문장을 잘 듣고 그대로 써요. 띄어쓰기도 봐요! 글자를 치거나 태블릿 펜으로 써요. 약한 곳을 찾아 더 연습할 수도 있어요.", keys: "글자를 쳐서 쓰고 엔터, 또는 펜으로 써요",
  icon(c) { box(c, 0, 0, 96, 56, "#a7dd8f"); box(c, 34, 8, 54, 40, PAPER, 2.5); for (let i = 0; i < 3; i++) box(c, 40, 18 + i * 9, 42, 1.5, "#9be7ea"); txt(c, "100", 61, 27, 18, CORAL); box(c, 45, 38, 32, 2, CORAL); spr(c, "gull", 18, 28, 26); },
  start(A) {
    let Q = [], KEY = "", NAME = "", N = 10, view = "pick"; const miss = [], oops = [], got = [], el = A.ui;
    let i = 0, score = 0, st = "ask", eye = !DB.sfx, T = 0, talk = false, look = 0, more = 0, wait = 0, done = false; A.stat = {ok: 0, no: 0, miss};
    let ta = null, P = null, pen = false, FIN = null; const tap = new Map(); const say = s => $("#say").textContent = s, pts = () => Math.round(score / N * 10), hud = () => { A.hud(NAME, pts() + "점"); $("#cnt").textContent = `${Math.min(i + 1, N)} / ${N}`; };
    const face = () => { $("#hear").textContent = eye ? more > 0 ? `다시 보기 ${more}번` : "다시 보기 끝" : "다시 듣기"; $("#hear").disabled = st !== "ask" || eye && (!more || look > 0); $("#slow").hidden = eye; $("#slow").disabled = st !== "ask"; $("#way").textContent = eye ? "듣고 쓰기" : "소리 없이"; $("#way").disabled = $("#pen").disabled = st !== "ask"; $("#pen").textContent = pen ? "타자로 쓰기" : "펜으로 쓰기"; };
    /* 쓰는 곳을 보이거나 가린다 */
    const desk = on => { const t = $("#ta"); if (!t) return; t.hidden = !on || pen; $("#sb").hidden = !pen || !on && st === "ask"; $("#tl").hidden = !pen || !on || st !== "ask"; el.firstChild.classList.toggle("pn", pen); if (pen && P) P.fit(); }, focus = () => { if (ta && !pen && !ta.hidden) ta.focus({preventScroll: true}); };
    const peek = () => { talk = false; look = 1.6 + Q[i][0].length * .13; $("#show").textContent = Q[i][0]; $("#show").hidden = false; desk(false); say("잘 보고 외워요. 곧 가려져요."); face(); };
    const hide = () => { look = 0; $("#show").hidden = true; desk(true); say("외운 문장을 그대로 써요. 문장 부호는 보지 않아요."); face(); focus(); };
    const read = rate => { talk = true; say("잘 들어요."); VOICE.say(Q[i][0], rate, () => { talk = false; say("들은 문장을 그대로 써요. 문장 부호는 보지 않아요."); }, () => { if (done || !ta || !ta.isConnected) return; eye = true; more = 2; peek(); say("이 기기에서는 소리가 나지 않아서, 보고 외워 쓰기로 바꿨어요."); }); };
    /* 펜으로 쓸 종이. 줄만 그어 둔다 */
    const sheet = () => { if (P) { P.stop(); P = null; } const b = $("#sb"); b.innerHTML = ""; if (!pen) return; b.hidden = false; el.firstChild.classList.add("pn"); const q = b.getBoundingClientRect(), H = Math.round(clamp(1000 * q.height / Math.max(1, q.width), 240, 1100)), n = clamp(Math.round(H / 190), 2, 5); P = pad(b, {W: 1000, H, under: c => { c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 1000, H); c.fillStyle = "#e3cfa6"; for (let k = 1; k <= n; k++) c.fillRect(24, H * k / n - H / n * .13, 952, 3); }, pen: () => { look2 && look2(); say("이제 펜으로만 써져요. 손바닥이 닿아도 괜찮아요."); }}); look2 = tools($("#tl"), P, {inks: [0, 8, 2], sizes: [5, 9, 14], at: 1}); };
    let look2 = null;
    const ask = () => { st = "ask"; more = 2; ta.value = ""; ta.readOnly = false; $("#mark").hidden = true; $("#put").textContent = "다 썼어요"; $("#show").hidden = true; sheet(); desk(true); hud(); face(); eye ? peek() : read(.85); };
    const line = (L, who) => L.map(([q, ok, sp, bad]) => `${sp ? bad ? `<i class="gap">${who ? "⌒" : "∨"}</i>` : " " : bad && who ? '<i class="gap">∨</i>' : ""}${ok ? esc(q) : `<b>${esc(q)}</b>`}`).join("");
    const put = () => {
      if (done || look > 0 || wait > 0) return; if (st === "show") { if (++i >= Q.length) { i = N - 1; sum(); return; } ask(); focus(); return; }
      const row = Q[i]; if (st === "self") { const g = tap.has("gap"), L = [...tap].filter(k => k[0] !== "gap").map(k => k[1]), n = L.length; mark(n ? n === 1 ? 5 : n <= 3 ? 2 : 0 : g ? 8 : 10, COACH.tapped(row, L, g), again(row, L), ""); return; }
      if (pen) { if (!P || P.list.filter(k => !k.e).length < 2) { say(eye ? "외운 만큼이라도 써 보세요." : "들은 만큼이라도 써 보세요. 다시 들어도 괜찮아요."); sfx.bad(); return; } VOICE.hush(); talk = false; st = "self"; wait = .5; self(row); return; }
      const mine = plain(ta.value); if (!mine) { say(eye ? "외운 만큼이라도 써 보세요." : "들은 만큼이라도 써 보세요. 다시 들어도 괜찮아요."); sfx.bad(); return; }
      VOICE.hush(); talk = false; ta.readOnly = true; const r = pair(mine, plain(row[0])), p = r.no ? r.no === 1 ? 5 : r.no <= 3 ? 2 : 0 : r.gap ? 8 : 10; ta.hidden = true;
      mark(p, COACH.why(row, r), again(row, slip(r.b).split(" ").filter(Boolean)), `${p === 10 ? "" : `<p><span>내가 쓴 글</span>${line(r.a, 1)}</p>`}<p class="right"><span>바른 글</span>${line(r.b, 0)}</p>`, r); say(p === 10 || !r.gap ? "" : "∨ 띄어 쓰는 곳, ⌒ 붙여 쓰는 곳");
    };
    /* 다시 볼 말: 눈여겨볼 말에서 틀렸으면 그 말, 다른 데서 틀렸으면 틀린 낱말, 띄어쓰기만 틀렸으면 문장 */
    const again = (row, L) => { const W = plain(row[1] || "").split(" ").filter(Boolean); return !L.length ? (row[3] || COACH.guess(row[2] || "")) === "sp" && row[1] || row[0] : L.some(t => W.some(v => t.includes(v) || v.includes(t))) ? row[1] : L.slice(0, 2).join(" "); };
    /* 펜으로 쓴 글을 스스로 채점하기 */
    const self = row => { tap.clear(); P.cv.style.pointerEvents = "none"; desk(true); const m = $("#mark"), W = row[0].split(/\s+/); m.innerHTML = `<p class="pt">내 글씨와 견주어 보고, 틀린 낱말을 모두 눌러요.</p><div class="wds">${W.map((w, k) => `<button type="button" data-w="${k}">${esc(w)}</button>`).join("")}<button type="button" class="gp" data-w="gap">띄어쓰기가 틀렸어요</button></div>`; m.hidden = false; say(""); const b = $("#put"), name = () => b.textContent = tap.size ? "채점 끝" : "다 맞았어요"; name(); face(); m.querySelectorAll("[data-w]").forEach(x => x.onclick = () => { const k = x.dataset.w; tap.has(k) ? tap.delete(k) : tap.set(k, plain(W[k] || "")); x.setAttribute("aria-pressed", tap.has(k)); sfx.tap(); name(); }); };
    const mark = (p, no, w, h) => {
      st = "show"; wait = .5; const row = Q[i], tip = row[2]; score += p; got.push(p); COACH.note(row, no, p === 10, w); if (p === 10) { A.stat.ok++; sfx.great(); fx.burst(A.W / 2, 60, "#ffd23f", 24); } else { A.stat.no++; miss.push(w); oops.push([w || row[0], no]); p ? sfx.good() : sfx.bad(); }
      const m = $("#mark"); m.innerHTML = `<p class="pt">${p === 10 ? "딱 맞았어요!" : p === 8 ? "글자는 다 맞았어요. 띄어쓰기를 봐요." : p ? "아까워요!" : "다음에는 맞힐 수 있어요."}${no.map(k => ` <u class="kd">${PARTS[k][0]}</u>`).join("")}</p>${h || `<p class="right"><span>바른 글</span>${esc(row[0])}</p>`}${tip ? `<p class="tip">${row[1] ? `<b>${esc(row[1])}</b> ` : ""}${esc(tip)}</p>` : ""}`; m.hidden = false;
      say(""); $("#put").textContent = i === N - 1 ? "결과 보기" : "다음 문장"; hud(); face(); if (pen) desk(true); $("#put").focus({preventScroll: true});
    };
    /* 갈래마다 맞힌 비율 막대 */
    const bars = () => { const L = Object.keys(PARTS).filter(k => DSET.k[k]).sort((a, b) => COACH.rate(a) - COACH.rate(b)), wk = COACH.weak(); return L.length ? `<div class="kds">${L.map(k => { const v = Math.round(COACH.rate(k) * 100); return `<div${wk.includes(k) ? ' class="wk"' : ""}><b>${PARTS[k][0]}</b><i><u style="width:${v}%"></u></i><em>${v}%${wk.includes(k) ? " · 더 연습해요" : DSET.k[k].length < 3 ? ` · 아직 ${DSET.k[k].length}번` : ""}</em></div>`; }).join("")}</div>` : ""; };
    const drill = () => { const q = COACH.drill(10); if (q.length) run("weak", "약점 연습", q); };
    /* 한 판을 마치고. 점수는 첫 판 것으로 남기고, 약점 문장은 더 풀어도 점수가 바뀌지 않는다 */
    const sum = () => {
      const ten = got.filter(p => p === 10).length, first = !FIN, v = pts(); if (first) FIN = {v, t: `${esc(NAME)}: ${N}문장 가운데 ${ten}문장을 딱 맞게 썼어요.${miss.length ? ` 다시 볼 말: ${miss.filter(Boolean).slice(0, 5).map(esc).join(", ")}` : ""}`}; if (KEY !== "weak" && KEY !== "ai") DSET.best(KEY, v); view = "sum"; sfx.goal(); const wk = COACH.weak();
      page(`<p class="topic">${esc(NAME)}: ${N}문장 가운데 ${ten}문장을 딱 맞게 썼어요 (${v}점)</p>${oops.length ? `<p class="say">이번에 다시 볼 말</p><div class="oops">${oops.slice(0, 12).map(([w, no]) => `<span>${esc(w)}${no[0] ? `<em>${PARTS[no[0]][0]}</em>` : ""}</span>`).join("")}</div>` : ""}<p class="say">지금까지 갈래마다 맞힌 비율이에요. 최근 20번까지 세어요.</p>${bars()}${wk.length ? `<p class="tipb"><b>${PARTS[wk[0]][0]}</b> ${PARTS[wk[0]][1]}</p>` : ""}<div class="foot stick">${wk.length || DSET.w.length ? `<button class="btn sm" id="dr" type="button">${wk.length ? "약점 문장 더 풀기" : "틀린 문장 다시 풀기"}</button>` : ""}${AI.f ? '<button class="btn sm" id="ai" type="button">AI로 새 문제</button>' : ""}<span class="sp1"></span><button class="btn sm go" id="fin" type="button">마치기</button></div>`, "결과"); on("#dr", drill); on("#ai", () => aim()); on("#fin", () => end());
    };
    const end = () => { if (done) return; done = true; A.end(FIN.v, FIN.t); };
    const run = (key, name, q) => {
      KEY = key; NAME = name; Q = q; N = q.length; view = "play"; i = score = 0; got.length = oops.length = 0; pen = !!DSET.o.pen;
      A.ui.innerHTML = `<div class="paper dict"><div class="foot"><button class="btn sm go" id="hear" type="button"></button><button class="btn sm" id="slow" type="button">천천히</button><span class="sp1"></span><button class="btn sm" id="pen" type="button"></button><button class="btn sm" id="way" type="button"></button></div><p class="say" id="say" role="status"></p><p class="topic" id="show" hidden></p><textarea id="ta" rows="2" aria-label="받아 쓰는 곳" placeholder="들은 문장을 여기에 써요" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"></textarea><div class="sheetbox" id="sb" hidden></div><div class="tools" id="tl" hidden></div><div id="mark" class="mark" hidden></div><div class="foot"><span id="cnt" class="cnt"></span><button class="btn sm go" id="put" type="button">다 썼어요</button></div></div>`;
      ta = $("#ta"); ta.oninput = () => sfx.key(); ta.onkeydown = e => { if (e.key !== "Enter") return; if (e.isComposing || e.keyCode === 229) { const v = ta.value; setTimeout(() => { if (st === "ask" && ta.isConnected && ta.value.length >= v.length) { ta.value = ta.value.replace(/\n/g, ""); put(); } }, 30); return; } e.preventDefault(); put(); };
    $("#put").onclick = put; $("#hear").onclick = () => { if (eye) { more--; peek(); } else { read(.85); focus(); } }; $("#slow").onclick = () => { read(.55); focus(); }; $("#pen").onclick = () => { if (st !== "ask") return; pen = !pen; DSET.o.pen = pen ? 1 : 0; DSET.save(); sheet(); desk(!(look > 0)); face(); focus(); }; $("#way").onclick = () => { VOICE.hush(); eye = !eye; more = 2; if (eye) peek(); else { hide(); read(.85); } };
      ask(); focus();
    };
    /* 고르기 */
    const page = (h, head) => { ta = null; AI.stop(); VOICE.hush(); talk = false; look = 0; if (P) { P.stop(); P = null; } A.hud(head); el.innerHTML = `<div class="paper lt scroll">${h}</div>`; el.firstChild.scrollTop = 0; }, on = (q, f) => { const b = $(q); if (b) b.onclick = f; }, all = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)), rec = k => DSET.b[k] == null ? "아직 안 풀었어요" : `최고 ${DSET.b[k]}점`;
    const menu = () => {
      view = "pick"; const n = OURS.length + DSET.s.length, wk = COACH.weak(), some = Object.keys(DSET.k).length, seg = (k, L) => `<div class="seg">${L.map(([v, t]) => `<button class="btn sm" data-${k}="${v}" type="button" aria-pressed="${DSET.o[k === "pn" ? "pen" : "n"] === v}">${t}</button>`).join("")}</div>`;
      page(`<div class="opts"><div><p>쓰는 방법</p>${seg("pn", [[0, "타자"], [1, "펜"]])}</div><div><p>문장 수</p>${seg("nn", [[10, "10"], [20, "20"], [30, "30"]])}</div></div><p class="topic">몇 학년 받아쓰기를 할까요?</p><div class="bk gr">${GRADES.map((g, k) => `<button type="button" data-g="${k}" style="--c:${g.c}"><b>${g.t}</b><span>${g.d}</span><em>${rec("g" + (k + 1))}</em></button>`).join("")}</div><p class="topic">나에게 맞춘 연습</p><div class="bk gr"><button type="button" id="wk" style="--c:#ff9ec1"><b>내 약점 보기</b><span>${wk.length ? `${josa(wk.map(k => PARTS[k][0]).join(", "), "을", "를")} 더 연습해요.` : some ? "아직 뚜렷한 약점이 없어요." : "한 판을 풀면 약한 곳을 찾아 줘요."}</span></button>${AI.f ? '<button type="button" id="ai" style="--c:#9a72e0"><b>AI로 문제 만들기</b><span>학년과 소재를 고르면 새 문장을 만들어 줘요.</span></button>' : ""}</div><p class="topic">직접 낸 문제</p><div class="bk gr"><button type="button" id="mine0" style="--c:#7cc4d6"><b>낸 문제 풀기</b><span>${n ? `${n}개가 있어요.` : "아직 없어요."}</span></button><button type="button" id="make" style="--c:#ff5a4e"><b>문제 내기</b><span>문장을 써서 나만의 문제를 만들어요.</span></button><button type="button" id="take" style="--c:#6fcf52"><b>코드 넣기</b><span>받은 문제 코드를 붙여 넣어요.</span></button></div>`, "학년을 골라요");
      const set = (k, v, q) => { DSET.o[k] = v; DSET.save(); el.querySelectorAll(q).forEach(b => b.setAttribute("aria-pressed", +Object.values(b.dataset)[0] === v)); }; all("[data-pn]", b => set("pen", +b.dataset.pn, "[data-pn]")); all("[data-nn]", b => set("n", +b.dataset.nn, "[data-nn]"));
      all("[data-g]", b => { const k = +b.dataset.g; DSET.o.g = k; run("g" + (k + 1), GRADES[k].t, draw(k, DSET.o.n)); }); on("#wk", coach); on("#ai", () => aim()); on("#mine0", sets); on("#make", () => edit()); on("#take", take);
    };
    /* 내 약점 */
    const coach = () => {
      view = "coach"; const wk = COACH.weak(), some = Object.keys(DSET.k).length; page(`<p class="topic">${!some ? "아직 푼 문제가 없어요" : wk.length ? `${wk.map(k => PARTS[k][0]).join(", ")}: 더 연습해요` : "약한 곳이 없어요. 잘하고 있어요!"}</p><p class="say">${some ? "갈래마다 맞힌 비율이에요. 최근 20번까지 세고, 세 번 넘게 써 본 갈래만 약점으로 봐요." : "학년을 골라 한 판을 풀면, 어떤 갈래를 자주 틀리는지 여기에 나와요."}</p>${bars()}${wk.map(k => `<p class="tipb"><b>${PARTS[k][0]}</b> ${PARTS[k][1]}</p>`).join("")}${DSET.w.length ? `<p class="topic">다시 볼 말</p><div class="oops">${DSET.w.slice(0, 16).map(r => `<span>${esc(r[1] || r[0])}${PARTS[r[3]] ? `<em>${PARTS[r[3]][0]}</em>` : ""}</span>`).join("")}</div>` : ""}<div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button>${some ? '<button class="btn sm" id="cp" type="button">결과 복사하기</button><button class="btn sm" id="rs" type="button">약점 기록 지우기</button>' : ""}<span class="sp1"></span>${AI.f && some ? '<button class="btn sm" id="ai" type="button">AI로 새 문제</button>' : ""}${wk.length || DSET.w.length ? `<button class="btn sm go" id="dr" type="button">${wk.length ? "약점 연습하기" : "틀린 문장 풀기"}</button>` : ""}</div>`, "내 약점");
      on("#bk", menu); on("#dr", drill); on("#ai", () => aim()); on("#cp", () => copy($("#cp"), COACH.report(), "결과 복사하기")); on("#rs", () => { const b = $("#rs"); if (b.dataset.y) { DSET.k = {}; DSET.w = []; DSET.save(); coach(); } else { b.dataset.y = 1; b.textContent = "정말 지울까요?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.y; b.textContent = "약점 기록 지우기"; } }, 4000); } });
    };
    /* AI로 문제 만들기. into가 있으면 만든 문장을 쓰던 문제에 보탠다 */
    const aim = into => {
      view = "ai"; const wk = COACH.weak(), kd = new Set(wk); let g = DSET.o.g, n = 10, busy = false; const back = into ? () => edit(into === 1 ? null : into) : FIN ? sum2 : menu;
      page(`<p class="topic">AI로 ${into ? "문장 더하기" : "문제 만들기"}</p><div class="opts"><div><p>학년</p><div class="seg">${GRADES.map((x, k) => `<button class="btn sm" data-gg="${k}" type="button" aria-pressed="${k === g}">${k + 1}</button>`).join("")}</div></div><div><p>문장 수</p><div class="seg">${[5, 10, 20].map(k => `<button class="btn sm" data-nn="${k}" type="button" aria-pressed="${k === n}">${k}</button>`).join("")}</div></div></div><p class="say">연습할 갈래를 골라요.${wk.length ? " 지금 약한 갈래를 미리 골라 두었어요." : " 고르지 않으면 골고루 나와요."}</p><div class="hint kp">${Object.keys(PARTS).map(k => `<button type="button" data-kd="${k}" aria-pressed="${kd.has(k)}">${PARTS[k][0]}</button>`).join("")}</div><label class="to"><span>소재</span><input id="tp" maxlength="120" autocomplete="off" placeholder="안 써도 돼요. 예: 겨울 방학, 바다 동물"></label><p class="say" id="chk" role="status">AI가 만든 문장이라 가끔 틀릴 수 있어요. 이름이나 연락처는 쓰지 마세요.</p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm go" id="ok" type="button">만들기</button></div>`, "AI 문제");
      const press = (q, f) => el.querySelectorAll(q).forEach(b => b.setAttribute("aria-pressed", f(b))), tell = (s, bad) => { const c = $("#chk"); c.className = bad ? "warn" : "say"; c.textContent = s; }; all("[data-gg]", b => { g = +b.dataset.gg; press("[data-gg]", x => x === b); }); all("[data-nn]", b => { n = +b.dataset.nn; press("[data-nn]", x => x === b); }); all("[data-kd]", b => { const k = b.dataset.kd; kd.has(k) ? kd.delete(k) : kd.add(k); b.setAttribute("aria-pressed", kd.has(k)); }); on("#bk", back);
      on("#ok", async () => {
        if (busy) { AI.stop(); return; } if (!AI.f) return; busy = true; const root = el.firstChild, b = $("#ok"), here = () => root.isConnected; b.textContent = "멈추기"; tell("문장을 만들고 있어요. 1분쯤 걸릴 수 있어요."); DSET.o.g = g; DSET.save();
        try { const old = into && DSET.d ? DSET.parse(DSET.d[1]).map(r => r[0]) : [], q = await AI.make({g, n, kinds: [...kd], topic: $("#tp").value.trim(), miss: DSET.w.filter(r => r[1] && (!kd.size || kd.has(r[3]))).slice(0, 8).map(r => r[1]), avoid: [...old, ...MADE].slice(-30)}); MADE.push(...q.map(r => r[0])); if (!here()) return; sfx.good();
          const text = q.map(r => r[2] ? `${r[0]} / ${r[1] && !r[2].includes(r[1]) ? r[1] + ": " : ""}${r[2]}` : r[0]).join("\n"); if (into) { DSET.d[1] = (DSET.d[1].trim() ? DSET.d[1].replace(/\s+$/, "") + "\n" : "") + text; DSET.save(); edit(into, 1); return; }
          page(`<p class="topic">새 문장 ${q.length}개를 만들었어요!</p><p class="say">바로 풀면 문장은 보이지 않아요. 선생님은 먼저 문장을 살펴보고 고친 뒤 코드로 나누어 줄 수 있어요.</p><div class="bk gr"><button type="button" id="pl" style="--c:#6fcf52"><b>바로 풀기</b><span>듣고 받아 써요.</span></button><button type="button" id="se" style="--c:#ffd23f"><b>문장 보고 고치기</b><span>저장하고 코드로 나누어 줘요.</span></button></div><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button></div>`, "AI 문제"); on("#pl", () => run("ai", "AI 문제", q)); on("#se", () => { DSET.d = [`AI 문제 ${GRADES[g].t}`, text, ""]; DSET.save(); edit(null, 1); }); on("#bk", () => aim());
        } catch (e) { if (!here()) return; if (typeof e !== "string") e = "문장을 만들지 못했어요. 다시 한번 눌러 보세요."; busy = false; b.textContent = "만들기"; b.disabled = !AI.f; tell(e || "멈추었어요.", !!e); if (e) sfx.bad(); }
      });
    };
    /* 결과 화면으로 돌아가기(점수는 그대로) */
    const sum2 = () => { view = "sum"; page(`<p class="topic">첫 판 점수는 ${FIN.v}점이에요</p><p class="say">지금까지 갈래마다 맞힌 비율이에요.</p>${bars()}<div class="foot stick"><button class="btn sm" id="dr" type="button">${COACH.weak().length ? "약점 문장 더 풀기" : "틀린 문장 다시 풀기"}</button>${AI.f ? '<button class="btn sm" id="ai" type="button">AI로 새 문제</button>' : ""}<span class="sp1"></span><button class="btn sm go" id="fin" type="button">마치기</button></div>`, "결과"); $("#dr").hidden = !COACH.weak().length && !DSET.w.length; on("#dr", drill); on("#ai", () => aim()); on("#fin", () => end()); };
    const copy = (b, s, name, c) => { const tell = t => { b.textContent = t; setTimeout(() => { if (b.isConnected) b.textContent = name; }, 1800); }, old = () => { let x = c; if (!x) { x = document.createElement("textarea"); x.value = s; x.className = "off"; el.firstChild.append(x); } x.focus(); x.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} if (!c) x.remove(); tell(ok ? "복사했어요" : c ? "코드를 길게 눌러 복사해요" : "복사하지 못했어요"); }; try { navigator.clipboard.writeText(s).then(() => tell("복사했어요"), old); } catch (e) { old(); } };
    const sets = () => {
      view = "sets"; const L = [...OURS.map((o, k) => ({...o, id: "our" + k, our: 1})), ...DSET.s]; page(`<p class="topic">직접 낸 문제</p>${L.length ? "" : `<p class="say">아직 낸 문제가 없어요. 문제를 내거나, 받은 코드를 넣어 보세요.</p>`}<div class="sets">${L.map((o, k) => `<section><h3></h3><p>${o.q.length}문장 · ${rec(o.id)}${o.in ? " · 코드로 받은 문제" : ""}</p><div class="foot"><button class="btn sm go" data-p="${k}" type="button">풀기</button>${o.our ? "" : `<button class="btn sm" data-c="${k}" type="button">코드 보기</button>${o.in ? "" : `<button class="btn sm" data-e="${k}" type="button">고치기</button>`}<button class="btn sm" data-x="${k}" type="button">지우기</button>`}</div></section>`).join("")}</div><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm" id="take" type="button">코드 넣기</button><button class="btn sm go" id="make" type="button">문제 내기</button></div>`, "직접 낸 문제");
      el.querySelectorAll(".sets h3").forEach((h, k) => h.textContent = L[k].t); on("#bk", menu); on("#make", () => edit()); on("#take", take); const of = (b, d) => L[+b.dataset[d]];
      all("[data-p]", b => { const o = of(b, "p"); run(o.id, o.t, o.q.map(([s, h]) => [s, "", h || ""])); }); all("[data-c]", b => give(of(b, "c"))); all("[data-e]", b => edit(of(b, "e"))); all("[data-x]", b => { if (b.dataset.y) { DSET.drop(of(b, "x").id); sets(); } else { b.dataset.y = 1; b.textContent = "정말 지울까요?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.y; b.textContent = "지우기"; } }, 4000); } });
    };
    const edit = (o, keep) => {
      view = "edit"; if (keep) {} else if (o) DSET.d = [o.t, o.q.map(r => r[1] ? `${r[0]} / ${r[1]}` : r[0]).join("\n"), o.id]; else if (!DSET.d || DSET.d[2]) DSET.d = ["", "", ""];
      page(`<p class="topic">${DSET.d[2] ? "문제 고치기" : "문제 내기"}</p><label class="to"><span>제목</span><input id="ttl" maxlength="20" autocomplete="off" placeholder="예: 국어 3단원 받아쓰기"></label><p class="say">한 줄에 한 문장씩 써요. 한글이나 워드에서 복사해 붙여 넣어도 돼요. 도움말은 문장 뒤에 / 를 쓰고 적어요.${AI.f ? "" : " AI로 문장을 만들려면 클로드에 로그인한 화면에서 열어 주세요."}</p><textarea id="sen" aria-label="받아쓰기 문장" spellcheck="false" autocomplete="off" placeholder="바람이 솔솔 분다.
하늘이 맑고 푸르다. / 받침 ㄺ을 써요."></textarea><p class="say" id="chk" role="status"></p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span>${AI.f ? '<button class="btn sm" id="ai" type="button">AI로 문장 더하기</button>' : ""}<button class="btn sm go" id="ok" type="button">저장하기</button></div>`, "문제 내기");
      const t = $("#ttl"), a = $("#sen"), look = () => { const q = DSET.parse(a.value), long = q.findIndex(r => r[0].length > DLEN), bad = !q.length ? "" : q.length > DMAX ? `${q.length}문장이에요. ${DMAX}문장까지 낼 수 있어요.` : long >= 0 ? `${long + 1}번째 문장이 너무 길어요. ${DLEN}자까지 쓸 수 있어요.` : ""; $("#chk").className = bad ? "warn" : "say"; $("#chk").textContent = bad || `${q.length}문장`; $("#ok").disabled = !q.length || !!bad; return q; };
      t.value = DSET.d[0]; a.value = DSET.d[1]; look(); t.oninput = a.oninput = () => { DSET.d[0] = t.value; DSET.d[1] = a.value; DSET.save(); look(); }; on("#ai", () => { DSET.d[0] = t.value; DSET.d[1] = a.value; DSET.save(); aim(o || 1); }); on("#bk", () => { if (DSET.d[2]) DSET.d = null; DSET.save(); o ? sets() : menu(); });
      on("#ok", () => { const n = DSET.tidy({t: t.value.trim(), q: look()}, DSET.d[2] || "s" + Date.now().toString(36)); if (!n) return; DSET.d = null; const ok = DSET.put(n); sfx.good(); give(n, ok ? "저장했어요!" : "이 기기에는 저장되지 않아요. 코드를 복사해 두세요."); }); t.focus({preventScroll: true});
    };
    const give = (o, msg) => {
      view = "give"; page(`${msg ? `<p class="tipb">${msg}</p>` : ""}<p class="topic" id="nm"></p><p class="say">이 문제는 지금 이 기기에만 있어요. 아래 코드를 복사해 학급 게시판이나 대화방에 올리면, 친구들도 풀 수 있어요. 코드만 보고는 문장을 알 수 없어요.</p><textarea id="cd" class="cd" readonly aria-label="문제 코드"></textarea><p class="tipb"><b>받은 사람은</b> 받아쓰기에서 '코드 넣기'를 누르고 코드를 붙여 넣어요.</p><div class="foot stick"><button class="btn sm" id="bk" type="button">문제 목록</button><span class="sp1"></span><button class="btn sm" id="go" type="button">풀어 보기</button><button class="btn sm go" id="cp" type="button">코드 복사하기</button></div>`, "문제 코드");
      $("#nm").textContent = `${o.t} (${o.q.length}문장)`; const c = $("#cd"); c.value = DSET.code(o); on("#bk", sets); on("#go", () => run(o.id, o.t, o.q.map(([s, h]) => [s, "", h || ""])));
      on("#cp", () => copy($("#cp"), c.value, "코드 복사하기", c));
    };
    const take = () => {
      view = "take"; page(`<p class="topic">코드 넣기</p><p class="say">받은 코드를 처음부터 끝까지 복사해서 아래에 붙여 넣어요.</p><textarea id="cd" class="cd" aria-label="문제 코드 넣는 곳" spellcheck="false" autocomplete="off" placeholder="땅콩받아쓰기:…:끝"></textarea><p class="say" id="chk" role="status"></p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm go" id="ok" type="button">문제 받기</button></div>`, "코드 넣기"); on("#bk", menu); $("#cd").focus({preventScroll: true});
      on("#ok", () => { const o = DSET.read($("#cd").value); if (typeof o === "string") { $("#chk").className = "warn"; $("#chk").textContent = o; sfx.bad(); return; } const key = x => x.t + JSON.stringify(x.q); if (!DSET.s.some(x => key(x) === key(o))) DSET.put(o); sfx.good(); sets(); });
    };
    AI.tell = () => { if (view === "pick" && el.isConnected && location.hash === "#dict") menu(); }; menu();
    return {
      focus() { focus(); }, resume() { if (view === "play" && st === "ask" && !eye) read(.85); }, bank() { AI.stop(); return FIN ? FIN.v : view === "play" ? pts() : 0; },
      update(dt) { T += dt; wait -= dt; if (look > 0 && (look -= dt) <= 0) hide(); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, "#9be7ea"); disc(c, A.W - 40, 26, 13, "#ffe27a"); cloud(c, 16 + Math.sin(T * .3) * 8, 10, 1); sea(c, A.W, A.H, 92, T, 10); const m = A.W / 2, x = m - 44, y = 66 + (talk ? Math.sin(T * 16) * 2 : Math.sin(T * 2) * 2); spr(c, "gull", x, y, 48, {flip: false});
        if (talk) for (let k = 0; k < 3; k++) { c.globalAlpha = .35 + .65 * ((T * 3 - k) % 3 < 1.4 ? 1 : 0); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x + 22, y - 2, 12 + k * 10, -.7, .7); c.stroke(); } c.globalAlpha = 1; spr(c, "cap", m + 48, 72, 46, {flip: true});
        const w = Math.min(16, (A.W - 20) / N); if (view === "play") for (let k = 0; k < N; k++) { const p = got[k], a = m + (k - (N - 1) / 2) * w; disc(c, a, 108, Math.min(5, w / 2 - 1), p == null ? k === i && !done ? PAPER : "#7cc4d6" : p === 10 ? "#ffd23f" : p ? "#ff9a3c" : CORAL, 2); }
      }
    };
  }});
