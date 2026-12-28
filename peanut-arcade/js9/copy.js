"use strict";
/* ───── 옛 소설 따라쓰기 ─────
   작품은 books.js. 읽던 자리는 이 기기에 남는다: {작품: {i 다음에 쓸 문장, n 끝까지 쓴 횟수, x 넘어간 문장 수}} */
const CPK = "peanut-arcade:copy";
const SHELF = {
  d: {}, load() { this.d = {}; try { const d = JSON.parse(localStorage.getItem(CPK)); BOOKS.forEach(b => { const o = d && d[b.id]; if (o && Number.isInteger(o.i) && Number.isInteger(o.n)) this.d[b.id] = {i: clamp(o.i, 0, b.s.length - 1), n: clamp(o.n, 0, 999), x: +o.x || 0}; }); } catch (e) {} },
  of(b) { return this.d[b.id] || {i: 0, n: 0, x: 0}; }, put(b, o) { this.d[b.id] = o; try { localStorage.setItem(CPK, JSON.stringify(this.d)); } catch (e) {} }, clear() { this.d = {}; try { localStorage.removeItem(CPK); } catch (e) {} },
  read() { return BOOKS.filter(b => this.of(b).n > 0).length; }
};
SHELF.load();
/* 따옴표와 줄임표는 글자판마다 달라서 같은 것으로 본다 */
const even = s => s.normalize("NFC").replace(/[“”„]/g, '"').replace(/[‘’`]/g, "'").replace(/…+|⋯+/g, "...").replace(/\s+/g, " ").replace(/^ /, "");

game({id: "copy", kind: 3, write: true, free: true, music: "cozy", name: "옛 소설 따라쓰기", how: "저작권이 끝난 옛 소설과 동화를 한 문장씩 따라 써요. 어려운 옛말은 뜻을 알려 줘요. 쓰던 자리는 저장돼요.", keys: "글자를 쳐서 써요. 다 맞으면 저절로 넘어가요", fmt: v => v + "문장", tag: () => `다 쓴 작품 ${SHELF.read()} / ${BOOKS.length}`,
  icon(c) { box(c, 0, 0, 96, 56, "#cbb5f5"); box(c, 14, 10, 34, 36, PAPER, 2.5); box(c, 48, 10, 34, 36, PAPER, 2.5); for (let i = 0; i < 4; i++) { box(c, 20, 17 + i * 7, 22, 2, "#96603a"); if (i < 2) box(c, 54, 17 + i * 7, 22, 2, "#96603a"); } c.save(); c.translate(68, 32); c.rotate(.7); box(c, -3, -18, 6, 22, "#ffd23f", 2); box(c, -2, 4, 4, 5, INK); c.restore(); },
  start(A) {
    let B = null, i = 0, n = 0, T = 0, hop = 0, sail = 0, done = false, comp = false, pend = false, t0 = 0, ks = 0, kt = 0, bad = 0; const el = A.ui, HARD = ["쉬워요", "보통이에요", "조금 어려워요"];
    const shelf = () => {
      B = null; A.hud("작품을 골라요"); el.innerHTML = `<div class="paper books"><p class="topic">어떤 이야기를 따라 써 볼까요?</p><div class="bk">${BOOKS.map((b, k) => { const o = SHELF.of(b), p = Math.round(o.i / b.s.length * 100); return `<button type="button" data-b="${k}" style="--c:${b.c}"><b>${b.t}</b><span>${b.by}, ${b.y}년</span><span>${b.about}</span><em>${HARD[b.lv]} · ${b.s.length}문장${o.n ? ` · 끝까지 ${o.n}번` : ""}</em><i><u style="width:${p}%"></u></i><strong>${o.i ? `${o.i + 1}번째 문장부터 이어 쓰기` : o.n ? "처음부터 다시 쓰기" : "쓰기 시작"}</strong></button>`; }).join("")}</div><p class="say src">이야기의 한 장면을 골라 옮겼어요. 옛 말투는 그대로 두고 맞춤법과 띄어쓰기만 지금에 맞게 고쳤어요. 원문: 위키문헌</p></div>`;
      el.querySelectorAll("[data-b]").forEach(b => b.onclick = () => open(BOOKS[+b.dataset.b]));
    };
    const open = b => {
      B = b; i = SHELF.of(b).i; sail = i / b.s.length; el.innerHTML = `<div class="paper copy"><p class="old" id="old"></p><p class="now" id="now" aria-live="polite"></p><p class="say" id="say"></p><textarea id="ta" rows="2" aria-label="따라 쓰는 곳" placeholder="위 문장을 그대로 따라 써요" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"></textarea><div class="foot"><span id="cnt" class="cnt"></span><button class="btn sm" id="back" type="button">다른 작품</button><button class="btn sm" id="skip" type="button">넘어가기</button></div></div>`;
      const ta = $("#ta"); ta.addEventListener("compositionstart", () => comp = true); ta.addEventListener("compositionend", () => { comp = false; setTimeout(() => { if (ta.isConnected && B) look(pend); pend = false; }, 0); });
      ta.oninput = () => { sfx.key(); if (!t0 && ta.value) t0 = T; bad = 0; if (/\n/.test(ta.value)) { ta.value = ta.value.replace(/\n/g, ""); if (comp) pend = true; else { look(true); return; } } look(); }; ta.onkeydown = e => { if (e.key === "Enter") { if (e.isComposing || comp) pend = true; else { e.preventDefault(); look(true); } } };
      $("#back").onclick = shelf; $("#skip").onclick = () => { if (!done) turn(true); }; line(); ta.focus({preventScroll: true});
    };
    const line = () => { const [, h] = B.s[i]; $("#old").textContent = i ? B.s[i - 1][0] : `${B.by}, 「${B.t}」`; $("#say").innerHTML = h ? h.split(";").map(q => { const [w, m] = q.split("="); return `<span><b>${esc(w)}</b> ${esc(m)}</span>`; }).join("") : ""; $("#ta").value = ""; $("#cnt").textContent = `${i + 1} / ${B.s.length}`; t0 = 0; bad = 0; A.hud(`${B.t}`, kt > 3 ? `${Math.round(ks / kt * 60)}타` : ""); look(); };
    /* 쓴 만큼 색을 입힌다. 짓고 있는 마지막 글자는 아직 틀렸다고 하지 않는다 */
    const look = enter => {
      const s = even(B.s[i][0]), v = even($("#ta").value), last = v.length - 1; let slip = false;
      if (!done && (v === s || enter && v.trimEnd() === s) && !comp) { turn(false); return; }
      $("#now").innerHTML = [...s].map((q, k) => { if (k > last) return k === last + 1 ? `<u>${q === " " ? "&nbsp;" : esc(q)}</u>` : esc(q); if (v[k] === q) return `<span class="ok">${esc(q)}</span>`; if (k === last && !enter && q !== " " && v[k] !== " ") return `<u>${esc(q)}</u>`; slip = true; return `<span class="no">${q === " " ? "∨" : esc(q)}</span>`; }).join(""); const N = $("#now"), u = N.querySelector("u"); if (u) N.scrollTop += u.getBoundingClientRect().top - N.getBoundingClientRect().top - N.clientHeight / 2 + 16; // 긴 문장은 쓰는 줄이 보이게
      if (enter) { bad = 1; sfx.bad(); $("#cnt").textContent = slip ? "빨간 글자를 고쳐 보세요" : "끝까지 써 보세요"; } else if (!bad) $("#cnt").textContent = `${i + 1} / ${B.s.length}`;
    };
    const turn = skip => {
      if (!skip) { n++; hop = 1; if (t0) { ks += strokes(B.s[i][0]); kt += Math.max(1, T - t0); } sfx.coin(); fx.burst(at(), 62, "#ffd23f", 14); } const o = SHELF.of(B), end = i + 1 >= B.s.length; const x = (o.x || 0) + (skip ? 1 : 0), ok = x <= B.s.length / 4; SHELF.put(B, {i: end ? 0 : i + 1, n: o.n + (end && ok ? 1 : 0), x: end ? 0 : x}); // 넘어간 문장이 많으면 다 쓴 작품으로 세지 않는다
      if (!end) { i++; line(); $("#ta").focus({preventScroll: true}); return; } done = true; sail = 1; $("#ta").readOnly = true; $("#now").innerHTML = `<span class="ok">${esc(B.s[i][0])}</span>`; sfx.great(); A.end(n, `「${B.t}」 끝까지 왔어요! ${B.after}${kt > 3 ? ` 1분에 ${Math.round(ks / kt * 60)}타로 썼어요.` : ""}`);
    };
    const at = () => 40 + (A.W - 96) * sail; shelf();
    return {
      focus() { const t = $("#ta"); if (t) t.focus({preventScroll: true}); },
      update(dt) { T += dt; hop = Math.max(0, hop - dt * 1.8); if (B) sail += ((done ? 1 : i / B.s.length) - sail) * Math.min(1, dt * 3); },
      draw(c) { box(c, 0, 0, A.W, A.H, "#ffd9b0"); disc(c, A.W * .5, 74, 30, "#ff9a3c"); cloud(c, A.W * .2 + Math.sin(T * .3) * 10, 12, 1.1); cloud(c, A.W * .66 + Math.sin(T * .25 + 2) * 10, 22, .9); spr(c, "palm", A.W - 24, 58, 50); box(c, A.W - 52, 82, 60, 20, "#f9dca2", 2); sea(c, A.W, A.H, 92, T, 10); boat(c, B ? at() : A.W / 2, 82 - Math.sin(hop * 3.14) * 20 + Math.sin(T * 2) * 2, 36); }
    };
  }});
