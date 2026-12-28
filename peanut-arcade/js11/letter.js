"use strict";
/* ───── 마음을 전하는 편지 ───── 고르기 → 배우기 → 쓰기 → 돌아보기. 자료는 letters.js */
game({id: "letter", kind: 4, write: true, free: true, name: "마음을 전하는 편지", how: "사과, 고백, 감사, 거절처럼 말로 하기 어려운 마음을 편지로 써요. 원칙과 예시를 보고 차근차근 쓸 수 있어요.", keys: "글자를 쳐서 써요", fmt: v => v + "자",
  tag: () => { const n = DB.log.filter(p => p.g === "letter" && !p.e).length; return n ? `지금까지 쓴 편지 ${n}통` : `${LETTERS.reduce((a, k) => a + k.go.length, 0)}가지 상황`; },
  icon(c) { box(c, 0, 0, 96, 56, "#ffb199"); box(c, 20, 12, 56, 34, PAPER, 2.5); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(21, 13); c.lineTo(48, 33); c.lineTo(75, 13); c.stroke(); spr(c, "heart", 48, 34, 18); },
  start(A) {
    let K = null, G = null, at = 0, T = 0, fly = 0, done = false, view = "pick", me = "", to = "", body = "", from = ""; const el = A.ui, up = () => G && G[2];
    const page = (h, cls = "") => { el.innerHTML = `<div class="paper lt ${cls}">${h}</div>`; }, on = (s, f) => { const b = $(s); if (b) b.onclick = f; };
    const pickK = () => { view = "pick"; K = G = null; A.hud("마음을 골라요"); page(`<p class="topic">어떤 마음을 전하고 싶나요?</p><div class="bk">${LETTERS.map((k, i) => `<button type="button" data-k="${i}" style="--c:${k.c}"><b>${k.t}</b><span>${k.sub}</span><em>${k.go.length}가지 상황</em></button>`).join("")}</div>`, "scroll"); el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { K = LETTERS[+b.dataset.k]; pickG(); }); };
    const pickG = () => { view = "go"; G = null; A.hud(K.t); page(`<p class="topic">어떤 일이 있었나요?</p><div class="bk one">${K.go.map((g, i) => `<button type="button" data-g="${i}" style="--c:${K.c}"><b>${g[0]}</b></button>`).join("")}<button type="button" data-g="-1" style="--c:#2a1b2e"><b>내 이야기로 쓸래요</b><span>위에 없는 일도 좋아요.</span></button></div><div class="foot"><button class="btn sm" id="bk" type="button">다른 마음 고르기</button></div>`, "scroll"); on("#bk", pickK); el.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const i = +b.dataset.g; G = i < 0 ? ["내 이야기", "", 2, "", "누구에게, 어떤 일로 쓰는 편지인가요? 그때의 장면을 떠올려 봐요."] : K.go[i]; to = G[1]; body = from = ""; at = 0; learn(); }); };
    const learn = () => {
      view = "learn"; A.hud(K.t); const ex = G[3] ? G : K.go[0];
      page(`<p class="topic">${K.rule}</p><ol class="ru">${K.st.map(s => `<li style="--c:${K.c}"><b>${s[0]}</b><span>${s[1]}</span></li>`).join("")}</ol>
<section class="gd"><h3>넣으면 좋은 말</h3><ul>${K.good.map(s => `<li>${s}</li>`).join("")}</ul></section>
<section class="bd"><h3>피하면 좋은 말</h3>${K.bad.map(b => `<div><s>${b[0]}</s><p>${b[1]}</p><p class="ch"><b>이렇게 바꿔요</b> ${b[2]}</p></div>`).join("")}</section>
<section class="ex"><h3>예시 편지: ${ex[0]}</h3><div class="sheet"><p>${ex[1]}에게</p>${ex[3].split("\n").map(s => `<p>${s}</p>`).join("")}</div><p class="say">똑같이 베끼지 말고, 내 이야기로 바꾸어 써요.</p></section>
<p class="tipb"><b>건넬 때는</b> ${K.tip}</p><div class="foot stick"><button class="btn sm" id="bk" type="button">뒤로</button><span class="sp1"></span><button class="btn sm go" id="nx" type="button">${body ? "이어서 쓰기" : "편지 쓰기"}</button></div>`.replace(`<p>${ex[1]}에게</p>`, `<p>${ex[1]}${ex[2] ? "께" : "에게"}</p>`), "scroll"); on("#bk", () => body ? write() : pickG()); on("#nx", write);
    };
    const head = s => up() === 1 ? [s[3]] : up() === 2 ? [s[2], s[3]] : [s[2]];
    const text = () => `${to.trim() ? to.trim() + (up() === 1 ? "께" : "에게") + "\n\n" : ""}${body.trim()}${from.trim() ? "\n\n" + from.trim() + (up() === 1 ? " 올림" : " 씀") : ""}`, keep = () => { if (body.trim()) DRAFT.set("letter", text()); };
    const write = () => {
      view = "write"; page(`<div class="stp">${K.st.map((s, i) => `<button type="button" data-s="${i}"><i>${i + 1}</i>${s[0]}</button>`).join("")}</div><div class="hint" id="hint"></div><label class="to"><span>받는 사람</span><input id="to" maxlength="20" autocomplete="off"></label><textarea id="ta" aria-label="편지 쓰는 곳" placeholder="${G[4]}" spellcheck="false" autocomplete="off"></textarea><div class="foot"><span id="cnt" class="cnt"></span><button class="btn sm" id="again" type="button">원칙과 예시</button><button class="btn sm go" id="fin" type="button">다 썼어요</button></div>`, "wr");
      const ta = $("#ta"), t = $("#to"); ta.value = body; t.value = to; const cnt = () => { const n = letters(ta.value); $("#cnt").textContent = n + "자"; $("#fin").disabled = n < 20; A.hud(K.t, n + "자"); };
      ta.oninput = () => { sfx.key(); body = ta.value; cnt(); keep(); }; t.oninput = () => { to = t.value; keep(); };
      const step = i => { at = i; el.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === i)); const s = K.st[i]; $("#hint").innerHTML = `<p>${s[1]}</p>${head(s).map((h, k) => `<button type="button" data-h="${k}">${h}</button>`).join("")}`; $("#hint").querySelectorAll("[data-h]").forEach(b => b.onclick = () => put(head(s)[+b.dataset.h])); };
      /* 말머리를 커서 자리에 넣고 … 부분을 고른 채로 둔다 */
      const put = h => { const a = ta.selectionStart, v = ta.value, pre = v.slice(0, a), gap = pre && !/\s$/.test(pre) ? (/[.!?]$/.test(pre) ? "\n" : " ") : ""; ta.value = pre + gap + h + v.slice(ta.selectionEnd); body = ta.value; const p = h.indexOf("…"), q = a + gap.length + (p < 0 ? h.length : p); ta.focus({preventScroll: true}); ta.setSelectionRange(q, p < 0 ? q : q + 1); sfx.tap(); cnt(); keep(); };
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => step(+b.dataset.s)); on("#again", learn); on("#fin", look); step(at); cnt(); ta.focus({preventScroll: true});
    };
    /* 다 쓴 글에서 피할 말의 꼴을 찾아 귀띔한다. 틀렸다고 하지 않는다 */
    const look = () => {
      view = "look"; A.hud("보내기 전에 돌아봐요"); const hit = K.bad.map(b => [b, b[3] && body.match(b[3])]).filter(b => b[1]), dot = /…/.test(body);
      page(`<p class="topic">보내기 전에 돌아봐요</p><div class="sheet" id="sh"></div>${dot ? '<p class="warn">아직 채우지 않은 "…"이 남아 있어요.</p>' : ""}${hit.map(([b, m]) => `<p class="warn"><b>"${esc(m[0])}"</b> 이 말이 보여요. ${b[1]} 그런 뜻이 아니라면 그대로 두어도 괜찮아요.</p>`).join("")}<p class="say">편지에 넣은 것을 눌러 확인해요.</p><div class="ck">${K.st.map((s, i) => `<label><input type="checkbox" data-c="${i}"><span>${s[0]}</span></label>`).join("")}</div><label class="to"><span>보내는 사람</span><input id="fr" maxlength="20" autocomplete="off" placeholder="쓰지 않아도 돼요"></label><p class="tipb"><b>건넬 때는</b> ${K.tip}</p><div class="foot stick"><button class="btn sm" id="bk" type="button">고쳐 쓰기</button><span class="sp1"></span><button class="btn sm go" id="ok" type="button">편지 완성</button></div>`, "scroll");
      const sh = () => { $("#sh").textContent = text(); }, fr = $("#fr"); fr.value = from; sh(); fr.oninput = () => { from = fr.value; sh(); keep(); }; on("#bk", write); if (dot) $("#ok").disabled = true;
      on("#ok", () => { if (done) return; const c = [...el.querySelectorAll("[data-c]")].filter(x => x.checked).length; done = true; fly = .01; keep(); sfx.great(); A.end(letters(body), c === 4 ? "네 가지 원칙을 모두 담은 편지예요!" : "마음을 담은 편지가 완성됐어요. 종이에 손으로 옮겨 써서 건네 보세요.", text()); });
    };
    pickK();
    return {
      focus() { const t = $("#ta"); if (t) t.focus({preventScroll: true}); }, update(dt) { T += dt; if (fly) fly = Math.min(1, fly + dt * .9); },
      draw(c) {
        box(c, 0, 0, A.W, A.H, K ? K.c : "#ffb199"); disc(c, A.W - 40, 26, 13, "#ffe27a"); cloud(c, 20 + Math.sin(T * .3) * 8, 10, 1.1); cloud(c, A.W * .6 + Math.sin(T * .25) * 9, 20, .9); box(c, 0, 96, A.W, 30, "#f9dca2"); box(c, 0, 94, A.W, 3, "#e8b365"); const m = A.W / 2;
        box(c, m + 58, 74, 6, 24, "#7a2430"); box(c, m + 40, 44, 42, 34, CORAL, 3); box(c, m + 48, 54, 26, 5, INK); spr(c, "heart", m + 61, 68, 13); spr(c, "cap", m - 50, 74, 48);
        const k = fly, x = m - 22 + k * 82, y = 70 - Math.sin(k * 3.14) * 46 - k * 12 + (k ? 0 : Math.sin(T * 2) * 2); if (k < 1) { box(c, x - 13, y - 9, 26, 18, PAPER, 2.5); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 12, y - 8); c.lineTo(x, y + 2); c.lineTo(x + 12, y - 8); c.stroke(); }
      }
    };
  }});
