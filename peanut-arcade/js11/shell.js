"use strict";
/* 메뉴와 게임 화면. 주소 끝의 #이름으로 게임을 바로 열 수 있다 (예: #snake) */
{
  const menu = $("#menu"), play = $("#play"), stage = $("#stage"), cv = $("#cv"), ctx = cv.getContext("2d"), over = $("#over"), ui = $("#ui");
  let def = null, g = null, A = null, K = 1, state = "menu", last = 0, raf = 0, endT = 0, result = null, sec = 0, held = new Set();
  const best = d => DB.best[d.id], has = isNum, rep = $("#report"), cup = $("#cup");

  /* 메뉴 */
  function shelves() {
    $("#shelves").innerHTML = SHOW.map((k, i) => [KINDS[k][0], KINDS[i % 7][1], k, i]).map(([n, c, k, i]) => `<section class="shelf" id="k${k}" data-k="${k}" style="background:${i === 7 ? "#263779" : c}"><div><h2>${n}</h2><div class="tiles">${GAMES.filter(d => d.kind === k).map(d => `<a class="tile" href="#${d.id}"><canvas width="288" height="168" data-i="${d.id}" aria-hidden="true"></canvas><div class="t"><h3>${d.name}</h3><p>${d.how}</p><p class="best">${d.tag ? d.tag() : d.duo ? "친구 또는 로봇과" : has(best(d)) ? `최고 ${d.fmt(best(d))} ${starRow(starsOf(d, best(d)))}` : "아직 기록 없음"}</p></div></a>`).join("")}</div></div></section>`).join(""); icons();
    $("#jump").innerHTML = [-1, ...SHOW].map(k => `<button type="button" data-k="${k}">${k < 0 ? "전체" : KINDS[k][0]}</button>`).join(""); only(pick);
  }
  /* 위쪽 탭: 고른 종류만 보여 준다 (-1은 전체). 스크롤이 막힌 기기에서도 되도록 목록 자체를 바꾼다 */
  let pick = -1;
  function only(k) {
    pick = k; $("#shelves").classList.toggle("one", k >= 0); document.querySelectorAll(".shelf").forEach(s => s.hidden = k >= 0 && +s.dataset.k !== k);
    const J = $("#jump"); J.querySelectorAll("button").forEach(b => { const me = +b.dataset.k === k; b.setAttribute("aria-pressed", me); if (me) J.scrollLeft = b.offsetLeft - (J.clientWidth - b.offsetWidth) / 2; });
  }
  const toTop = () => scrollTo(0, pick >= 0 && state === "menu" ? $(".hero").offsetHeight : 0);
  const icons = () => document.querySelectorAll("canvas[data-i]").forEach(c => { const x = c.getContext("2d"); x.setTransform(3, 0, 0, 3, 0, 0); GAMES.find(d => d.id === c.dataset.i).icon(x); });
  document.fonts.load("16px Gal", "2땅콩").then(icons, () => {}); // 그림 속 숫자는 글꼴이 온 다음 다시 그린다
  const hc = $("#heroCv"), hx = hc.getContext("2d");
  function hero(t) {
    const r = hc.getBoundingClientRect(); if (!r.width) return; const H = 170, W = Math.max(150, Math.round(r.width / r.height * H)); if (hc.width !== W) { hc.width = W; hc.height = H; } const c = hx, s = W < 230;
    box(c, 0, 0, W, H, "#9be7ea"); disc(c, W * (s ? .86 : .56), s ? 22 : 30, s ? 10 : 13, "#ffe27a"); (s ? [[.66, 5, .7]] : [[.47, 12, 1], [.64, 34, .8], [.86, 8, 1.1]]).forEach(([p, y, z], i) => cloud(c, W * p + Math.sin(t * .15 + i * 2) * 8, y, z)); if (!s) spr(c, "gull", W * .46 + Math.sin(t) * 5, 56 + Math.sin(t * 2) * 2, 16);
    sea(c, W, H, 124, t, 10); const k = s ? .6 : W < 330 ? .75 : 1, m = Math.min(W - 86 * k, W / 2 + 200), B = 134;
    /* 부두 위 오락실 */
    c.save(); c.translate(m, B); c.scale(k, k); for (const x of [-62, -20, 22, 60]) box(c, x, 0, 6, 40, "#5f3620"); box(c, -74, -4, 154, 9, "#96603a", 2); for (let x = -58; x < 78; x += 18) box(c, x, -2, 1, 5, "#5f3620");
    box(c, -52, -62, 106, 58, "#fff8e7", 2); box(c, -46, -36, 94, 32, "#2a1b2e"); [["#ff5a4e", "gem"], ["#25c9ba", "fish"], ["#9a72e0", "star"]].forEach(([q, n], i) => { const x = -42 + i * 31; box(c, x, -33, 24, 29, q, 2); box(c, x + 4, -29, 16, 13, "#163e80"); spr(c, n, x + 12, -23 + Math.sin(t * 3 + i) * 1, 11); disc(c, x + 7, -10, 2, "#ffd23f"); disc(c, x + 17, -10, 2, "#fff"); });
    for (let i = 0; i < 10; i++) box(c, -58 + i * 11.8, -64, 11.8, 18 + (i % 2) * 2, i % 2 ? "#fff8e7" : "#ff5a4e", 1.5); box(c, -20, -92, 42, 30, "#ffd23f", 2); spr(c, "nut", 1, -77, 26, {rot: Math.sin(t * 2) * .12}); spr(c, "cap", -64, -20, 32); spr(c, "crab", 70, -12, 18); c.restore();
    const bx = s ? W * .2 : W * .4; spr(c, "octo", bx, 138 + Math.sin(t * 2) * 2, 26); c.save(); c.beginPath(); c.rect(0, 146, W, 40); c.clip(); sea(c, W, H + 30, 143, t + .5, 12); c.restore(); if (!s) spr(c, "fish", (t * 14) % (W + 40) - 20, 160, 16);
  }

  /* 게임 화면 */
  /* 글쓰기 게임은 위쪽 띠에만 그림을 그린다 */
  const band = () => def.typing ? Math.max(80, stage.clientHeight - 76) : stage.clientHeight < 430 ? 56 : def.slim ? clamp(stage.clientHeight * .11, 56, 96) : clamp(stage.clientHeight * .24, 56, 170); // typing: 타자 게임은 글 쓰는 줄만 빼고 다 그림
  const strip = () => { const w = stage.clientWidth || 360, h = band(); if (def.typing) { const W = clamp(w, 340, 620); return [W, Math.round(W / w * h)]; } return [Math.max(200, Math.round(w / h * 120)), 120]; };
  function fit() { if (!A) return; stage.classList.toggle("low", stage.clientHeight < 430); /* 글자판이 올라와 좁을 때 */ if (def.write) [A.W, A.H] = strip(); const w = stage.clientWidth, h = def.write ? band() : stage.clientHeight, s = Math.min(w / A.W, h / A.H), d = Math.min(3, devicePixelRatio || 1); cv.style.width = A.W * s + "px"; cv.style.height = A.H * s + "px"; cv.width = Math.round(A.W * s * d); cv.height = Math.round(A.H * s * d); K = cv.width / A.W; }
  const hud = (l = "", r = "") => { if ($("#hudL").textContent !== l) $("#hudL").textContent = l; if ($("#hudR").textContent !== r) $("#hudR").textContent = r, hurry(r); };
  /* 남은 시간이 "7초"처럼 보이는 게임은 막판에 음악이 빨라지고 째깍거린다 */
  const hurry = r => { const m = state === "run" && /^(\d+)초$/.exec(r); if (!m) return; const n = +m[1]; BGM.rate = n <= 10 ? 1.2 : 1; if (n && n <= 5) sfx.tick(); };
  function make(vs) {
    const [W, H] = def.write ? strip() : def.size(stage.clientWidth, stage.clientHeight); stage.classList.toggle("write", !!def.write); ui.innerHTML = ""; fx.clear(); held.clear(); result = null; hud();
    const me = A = {W, H, vs, port: H > W, ui, hud, end(v, msg, text) { if (state === "run" && A === me) finish({v, msg, text}); }, win(p, msg, who) { if (state === "run" && A === me) finish({p, msg, who}); }}; fit(); g = def.start(A);
  }
  function finish(r) { BGM.play(null); result = r; state = "ending"; endT = .9; if (r.p == null) { r.nb = record(r.v); note({v: r.v, n: r.nb ? 1 : 0}); top(); } else note({w: r.p ? 0 : 1, b: A.vs === "bot" ? 1 : 0}); }
  /* 한 판을 한 줄로 남긴다. 오래된 것부터 지워 1000판까지 */
  function note(o) { const s = A.stat; if (s) { o.ok = s.ok; o.no = s.no; if (s.miss.length) o.m = s.miss.slice(0, 12); } DB.log.push({g: def.id, t: Date.now(), s: Math.round(sec), ...o}); if (DB.log.length > 1000) DB.log.splice(0, DB.log.length - 1000); save(); }
  const top = () => { const b = best(def), x = nextGoal(def, b); $("#hudB").textContent = def.duo || def.free ? "" : `최고 ${has(b) ? def.fmt(b) : "없음"}${x == null ? "" : ` · 다음 별 ${def.fmt(x)}`}`; };
  function record(v) { if (def.duo || def.free || !has(v)) return false; const b = best(def), nb = !has(b) || (def.low ? v < b : v > b); if (nb && (def.low || v > 0)) { DB.best[def.id] = v; save(); return true; } return false; }
  function card(html, wait) { over.innerHTML = `<div class="card${wait ? " wait" : ""}" role="dialog" aria-label="${def.name}">${html}</div>`; over.hidden = false; const c = over.firstChild; const pic = c.querySelector("canvas"); if (pic) pic.getContext("2d").drawImage(SPR[pic.dataset.s], 0, 0); const f = () => { if (!c.isConnected) return; c.classList.remove("wait"); const b = c.querySelector("button"); if (b && !/^cup/.test(b.dataset.a)) b.focus({preventScroll: true}); }; wait ? setTimeout(f, 450) : f(); }
  const btns = again => def.duo ? `<button class="btn${again && CUP.on(def.id) ? "" : " main"}" data-a="friend">${again ? "친구랑 다시" : "친구랑 하기"}</button><button class="btn" data-a="bot">${again ? "로봇이랑 다시" : "로봇이랑 하기"}</button>` : `<button class="btn main" data-a="start">${again ? "다시 하기" : "시작"}</button>`;
  /* 토너먼트에서 온 경기 */
  const match = () => { const m = CUP.on(def.id); return m ? `<p class="mt">${def.duo ? `${A.port ? "아래쪽" : "왼쪽"} <b>${esc(m.a)}</b> · ${A.port ? "위쪽" : "오른쪽"} <b>${esc(m.b)}</b>` : `<b>${esc(m.a)}</b> 대 <b>${esc(m.b)}</b>: 번갈아 하고 기록을 견주어요.`}</p>` : ""; };
  const cupBtn = r => { const m = CUP.on(def.id); if (!m) return ""; if (r.p != null && A.vs !== "bot") return `<button class="btn main" data-a="cup${r.p ? 1 : 0}">${esc(r.p ? m.b : m.a)} 승리로 적기</button>`; return '<button class="btn" data-a="cup">대진표로</button>'; };
  function intro() { state = "ready"; make("friend"); card(`<h2>${def.name}</h2><p>${def.how}</p>${def.duo ? `<p>${(def.sides || ["땅콩은", "문어는"])[0]} ${A.port ? "아래쪽" : "왼쪽"}, ${(def.sides || ["땅콩은", "문어는"])[1]} ${A.port ? "위쪽" : "오른쪽"}이에요.</p>` : ""}${match()}<p class="keys">글자판: ${def.keys}</p>${def.duo || def.free ? "" : `<p class="goal">${has(best(def)) ? `최고 ${def.fmt(best(def))}` : "첫 도전이에요"}</p><ol class="goals">${GOAL[def.id].map((v, i) => `<li>${starRow(i + 1)}${def.fmt(v)}</li>`).join("")}</ol>`}<div class="row">${btns()}${def.write && DRAFT.get(def.id) ? '<button class="btn" data-a="draft">지난 글 보기</button>' : ""}</div>`); }
  /* 쓴 글은 textarea에 값으로만 넣는다 */
  const mine = text => { const m = $("#mine"); if (m) m.value = text; }, MINE = '<textarea id="mine" class="mine" readonly aria-label="내가 쓴 글"></textarea>', COPY = '<button class="btn" data-a="copy">글 복사하기</button>';
  function copy(b) { const m = $("#mine"), say = s => { b.textContent = s; setTimeout(() => b.textContent = "글 복사하기", 1800); }, old = () => { m.focus(); m.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} say(ok ? "복사했어요" : "글을 길게 눌러 복사해요"); }; try { navigator.clipboard.writeText(m.value).then(() => say("복사했어요"), old); } catch (e) { old(); } }
  /* 새 기록이나 승리는 팡파르, 아니면 짧은 마침 소리. 그다음 받은 별만큼 딩동 */
  function cheer(r) { const win = def.free || (r.p != null ? !(r.p && A.vs === "bot") : r.nb), n = r.p == null ? starsOf(def, r.v) : 0; win ? sfx.fan() : sfx.over(); for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 750 + i * 220); }
  function showEnd() {
    state = "over"; const r = result, next = '<button class="btn" data-a="next">다른 게임</button>'; cheer(r); const now = A; setTimeout(() => { if (state === "over" && A === now) BGM.play(def.music); }, 2200);
    if (r.p != null) { const [f, nm] = r.who || (r.p ? A.vs === "bot" ? ["bot", "로봇"] : ["octo", "문어"] : ["cap", "땅콩"]); card(`<canvas width="16" height="16" data-s="${f}"></canvas><h2>${nm} 승리!</h2><p class="big">${r.msg}</p><div class="row">${cupBtn(r)}${A.vs === "bot" ? btns(1).replace(/(<button.*?<\/button>)(<button.*?<\/button>)/, "$2$1").replace("친구랑 다시", "친구랑 하기") : btns(1).replace("로봇이랑 다시", "로봇이랑 하기")}${next}</div>`, 1); }
    else if (def.free) card(`<h2>${def.name}</h2><p class="big sm2">${def.fmt(r.v)}</p><p>${r.msg}</p>${r.text ? MINE : ""}<div class="row">${btns(1)}${r.text ? COPY : ""}${next}</div>`, 1), r.text && mine(r.text);
    else card(`<h2>${def.name}</h2><p class="big">${def.fmt(r.v)}</p><p>${starRow(starsOf(def, r.v))}</p>${r.nb ? '<p class="new">최고 기록!</p>' : has(best(def)) ? `<p>최고 기록 ${def.fmt(best(def))}</p>` : ""}${nextGoal(def, best(def)) != null ? `<p>${josa(def.fmt(nextGoal(def, best(def))), "이면", "면")} 별을 하나 더 받아요.</p>` : ""}${r.msg ? `<p>${r.msg}</p>` : ""}${r.text ? MINE : ""}<div class="row">${cupBtn(r)}${btns(1)}${r.text ? COPY : ""}${next}</div><a class="tolog" href="#report">내 기록 보고서 보기</a>`, 1); if (r.text) mine(r.text);
  }
  function begin(vs) { over.hidden = true; make(vs); sec = 0; state = "run"; last = performance.now(); BGM.play(def.music); sfx.go(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (g.focus) g.focus(); }
  function pause() { if (state !== "run") return; state = "pause"; BGM.play(null); VOICE.hush(); held.forEach(k => g.keyup && g.keyup(k)); held.clear(); card(`<h2>잠깐 멈춤</h2><div class="row"><button class="btn main" data-a="resume">계속하기</button><button class="btn" data-a="next">다른 게임</button></div>`); }
  function resume() { if (state !== "pause") return; over.hidden = true; if (g.resume) g.resume(); if (g.focus) g.focus(); BGM.play(def.music); state = "run"; last = performance.now(); }
  /* 중간에 나가도 그때까지의 점수는 기록으로 남긴다 */
  function bank(leave) { if ((state === "run" || state === "pause") && g && g.bank) { const v = g.bank(), nb = record(v); if (leave === true && v > 0) note({v, n: nb ? 1 : 0, e: 1}); } else if (leave === true && def && def.free && (state === "run" || state === "pause") && sec > 5) note({e: 1}); }
  function random() { const l = GAMES.filter(d => d !== def && !d.duo && !d.write && !d.free); location.hash = pick(l).id; }

  function route() {
    bank(true); VOICE.hush(); const d = GAMES.find(d => "#" + d.id === location.hash); cancelAnimationFrame(raf); over.hidden = true; rep.hidden = cup.hidden = true; $("#cupWin").hidden = true; if (!d || !CUP.on(d.id)) CUP.leave();
    if (d) { def = d; menu.hidden = true; play.hidden = false; $("#gName").textContent = d.name; top(); BGM.play(def.music); intro(); } else if (location.hash === "#report") { def = g = A = null; state = "report"; play.hidden = menu.hidden = true; rep.hidden = false; BGM.play("menu"); renderReport(); icons(); return; } else if (location.hash === "#cup") { def = g = A = null; state = "cup"; play.hidden = menu.hidden = true; cup.hidden = false; BGM.play("menu"); CUP.open(); return; } else { def = g = A = null; state = "menu"; play.hidden = true; menu.hidden = false; BGM.play("menu"); shelves(); }
    last = performance.now(); raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.033, Math.max(0, (now - last) / 1000)); last = now;
    if (state === "menu") { if (scrollY < innerHeight) hero(RM ? 0 : now / 1000); return; }
    if (state === "run") sec += dt; if (state === "run" || state === "ending") { g.update(dt); fx.update(dt); } if (state === "ending" && (endT -= dt) <= 0) showEnd();
    ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false; if (fx.s) ctx.translate(rnd(-fx.s, fx.s), rnd(-fx.s, fx.s)); g.draw(ctx); if (!g.ownFx) fx.draw(ctx);
  }

  /* 조작 */
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * A.W, (e.clientY - r.top) / r.height * A.H]; };
  stage.addEventListener("pointerdown", e => { if (state !== "run" || def.write || over.contains(e.target)) return; e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch (x) {} g.down && g.down(...pt(e), e.pointerId, e); });
  stage.addEventListener("pointermove", e => { if (state === "run" && g.move) g.move(...pt(e), e.pointerId); });
  for (const n of ["pointerup", "pointercancel"]) stage.addEventListener(n, e => { if (state === "run" && g.up) g.up(e.pointerId); });
  stage.addEventListener("contextmenu", e => { if (e.target.tagName !== "IMG") e.preventDefault(); });
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape" && !/^(menu|report|cup)$/.test(state)) { state === "run" ? pause() : state === "pause" ? resume() : 0; return; }
    if (state !== "run" || def.write || e.target.closest && e.target.closest(".bar")) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; held.add(e.code); g.key && g.key(e.code, e);
  });
  addEventListener("keyup", e => { if (held.delete(e.code) && g && g.keyup) g.keyup(e.code); });
  over.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; if (a === "next") location.hash = ""; else if (/^cup/.test(a)) { if (a !== "cup") CUP.win(+a[3]); location.hash = "cup"; } else if (a === "resume") resume(); else if (a === "copy") copy(b); else if (a === "draft") { card(`<h2>지난 글</h2>${MINE}<div class="row">${btns()}${COPY}</div>`); mine(DRAFT.get(def.id)); } else begin(a === "bot" ? "bot" : "friend"); });
  $("#btnPause").onclick = () => state === "pause" ? resume() : pause(); $("#btnAny").onclick = random;
  $("#btnBack").onclick = e => { e.preventDefault(); location.hash = def && CUP.on(def.id) ? "cup" : ""; };
  let sure = 0; document.addEventListener("click", e => { const b = e.target.closest(".reset"); if (!b) return; if (Date.now() - sure < 4000) { DB.best = {}; DB.log = []; save(); DRAFT.clear(); LIFE.clear(); SHELF.clear(); DSET.forget(); try { localStorage.removeItem(SDK); } catch (x) {} b.textContent = "모두 지웠어요"; sure = 0; if (state === "report") { renderReport(); scrollTo(0, 0); } else shelves(); } else { sure = Date.now(); b.textContent = "한 번 더 누르면 방과 바다 친구까지 지워져요"; } setTimeout(() => { if (!sure || Date.now() - sure >= 4000) { sure = 0; b.textContent = "내 기록 모두 지우기"; } }, 4100); });
  /* 음악·효과음 켜고 끄기 */
  const ICON = {bgm: "M5 2h9v9h-4V6H8v7H3V9h2z", sfx: "M2 6h3l4-4v12l-4-4H2zM11 5h2v6h-2z"}, NAME = {bgm: "음악", sfx: "효과음"};
  document.querySelectorAll(".snds").forEach(d => { d.innerHTML = ["bgm", "sfx"].map(k => `<button class="btn sm snd" type="button" data-s="${k}" aria-label="${NAME[k]}"><svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path d="${ICON[k]}" fill="currentColor"/><path class="x" d="M1 1h2v2h2v2h2v2h2v2h2v2h2v2h2v2h-2v-2h-2v-2H9V9H7V7H5V5H3V3H1z" fill="#c2323a"/></svg><span>${NAME[k]}</span></button>`).join(""); });
  const sound = () => document.querySelectorAll(".snd").forEach(b => b.setAttribute("aria-pressed", DB[b.dataset.s])); sound();
  document.addEventListener("click", e => { const b = e.target.closest("button, a"); if (!b) return; if (b.dataset.s) { const k = b.dataset.s; DB[k] = !DB[k]; save(); sound(); wake(); if (k === "bgm" && !DB.bgm) BGM.cut(); if (k === "sfx") sfx.good(); b.blur(); } else if (!/^(start|friend|bot|resume)$/.test(b.dataset.a || "")) sfx.click(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(); if (state === "run") bank(); } }); addEventListener("blur", pause); addEventListener("pagehide", bank); new ResizeObserver(() => { fit(); if (state === "ready" && !def.write && def.size(stage.clientWidth, stage.clientHeight)[0] !== A.W) intro(); }).observe(stage); addEventListener("hashchange", () => { route(); if (/^(menu|report|cup)$/.test(state)) toTop(); });
  $("#jump").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { only(+b.dataset.k); scrollTo(0, $(".hero").offsetHeight); } });
  /* 폰에서 글자판이 올라오면 남은 높이에 맞춘다 */
  const vv = window.visualViewport; if (vv) { const f = () => { const kb = def && def.write && innerHeight - vv.height > 80; play.style.height = kb ? vv.height + "px" : ""; play.style.top = kb ? vv.offsetTop + "px" : ""; play.style.bottom = kb ? "auto" : ""; }; vv.addEventListener("resize", f); vv.addEventListener("scroll", f); }
  route();
}
