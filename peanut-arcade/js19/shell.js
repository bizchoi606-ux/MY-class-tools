"use strict";
/* 메뉴와 게임 화면. 주소 끝의 #이름으로 게임을 바로 열 수 있다 (예: #snake) */
{
  const menu = $("#menu"), play = $("#play"), stage = $("#stage"), cv = $("#cv"), ctx = cv.getContext("2d"), over = $("#over"), ui = $("#ui");
  let def = null, g = null, A = null, K = 1, state = "menu", last = 0, raf = 0, endT = 0, result = null, sec = 0, held = new Set();
  /* 단계가 있는 게임은 단계마다 최고 기록이 따로 있고, 게임 이름에는 그중 가장 좋은 것을 남긴다 */
  const best = d => DB.best[d.id], slot = (d = def) => d.levels ? lvKey(d, level(d)) : d.id, lvBest = () => DB.best[slot()], has = isNum, rep = $("#report"), cup = $("#cup"), rnk = $("#rank");

  /* 메뉴 */
  let tab = -1;
  function shelves() {
    const G = STUDY && DB.g, H = STUDY ? "h4" : "h3", tiles = l => `<div class="tiles">${l.map(e => { const [d, u] = Array.isArray(e) ? e : [e], in_ = d.levels && u >= 0, lv = d.levels ? in_ ? u : level(d) : 0, rec = d => G || in_ ? DB.best[d.levels ? lvKey(d, lv) : d.id] : best(d), same = in_ && G ? d.levels.filter((_, i) => SOC[d.id][i] === SOC[d.id][u]) : [d.levels && d.levels[lv]]; return `<a class="tile" href="#${d.id}${in_ ? "@" + u : ""}"><canvas width="288" height="168" data-i="${d.id}" aria-hidden="true"></canvas><div class="t"><${H}>${d.name}</${H}>${(G || in_) && d.levels ? `<p class="lvl">${same.map((s, i) => i ? s.replace(/^\S+학년 /, "") : s).join(" · ")}</p>` : ""}<p>${d.how}</p><p class="best">${d.tag ? d.tag() : d.duo ? "친구 또는 로봇과" : has(rec(d)) ? `최고 ${d.fmt(rec(d))} ${starRow(starsOf(d, rec(d)))}` : "아직 기록 없음"}</p></div></a>`; }).join("")}</div>`, old = GAMES.filter(d => d.moved);
    if (STUDY) { shelfStudy(tiles); return; }
    $("#shelves").innerHTML = SHOW.map((k, i) => `<section class="shelf" id="k${k}" data-k="${k}" style="background:${KINDS[i][1]}"><div><h2>${KINDS[k][0]}</h2>${tiles(GAMES.filter(d => d.kind === k && !d.moved))}</div></section>`).join("") + (old.length && $("#moved") ? `<section class="shelf" data-k="-2" style="background:#263779"><div>${$("#moved").innerHTML}<details><summary>예전에 여기에서 하던 국어 게임과 기록 보기</summary>${tiles(old)}</details></div></section>` : ""); icons();
    $("#jump").innerHTML = [-1, ...SHOW].map(k => `<button type="button" data-k="${k}">${k < 0 ? "전체" : KINDS[k][0]}</button>`).join(""); only(tab);
  }
  /* 공부방: 과목 → 영역. 학년을 골랐으면 그 학년이 하는 게임만 보인다 */
  function shelfStudy(tiles) {
    const g = DB.g, L = GAMES.filter(d => gradeLv(d) >= 0), on = SHOW.filter(k => L.some(d => d.kind === k)); if (tab >= 0 && !on.includes(tab)) tab = -1;
    $("#grade").innerHTML = `<p id="gradeT">${g ? `${g}학년 문제로 놀아요. 다른 학년도 골라 볼 수 있어요.` : "몇 학년인가요? 고르면 모든 게임이 그 학년 문제로 바뀌어요."}</p><div role="group" aria-labelledby="gradeT">${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === g}">${n}학년</button>`).join("")}<button type="button" data-n="0" aria-pressed="${!g}">모두</button></div>`;
    $("#shelves").innerHTML = on.map(k => { const M = L.filter(d => d.kind === k), R = areasOf(k, M).filter(r => r.l.length); return `<section class="shelf" id="k${k}" data-k="${k}" style="background:${TINT[k]}"><div><h2>${KINDS[k][0]} <small>${g ? `${g}학년 ` : ""}게임 ${M.length}개</small></h2>${R.length > 1 ? `<p class="hop">${R.map(r => `<button type="button" data-to="a${k}-${r.i}">${r.a} ${r.l.length}</button>`).join("")}</p>` : ""}<div class="areas">${R.map(r => `<section class="area" id="a${k}-${r.i}" aria-labelledby="h${k}-${r.i}" style="--n:${Math.min(4, r.l.length)};--m:${Math.min(2, r.l.length)}"><h3 id="h${k}-${r.i}" tabindex="-1">${r.a}</h3>${tiles(r.l)}</section>`).join("")}</div></div></section>`; }).join(""); icons();
    $("#jump").innerHTML = [-1, ...on].map(k => `<button type="button" data-k="${k}">${k < 0 ? "전체" : KINDS[k][0]}</button>`).join(""); only(tab);
  }
  if (STUDY) $("#grade").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (!b) return; const n = +b.dataset.n; DB.g = n; DB.lv = {}; if (n && typeof DSET !== "undefined") { DSET.o.g = n - 1; DSET.save(); } save(); shelves(); const f = $(`#grade [data-n="${n}"]`); if (f) f.focus({preventScroll: true}); });
  if (STUDY) $("#shelves").addEventListener("click", e => { const b = e.target.closest("[data-to]"); if (!b) return; const s = document.getElementById(b.dataset.to); scrollTo({top: s.getBoundingClientRect().top + scrollY - $("#jump").offsetHeight - 14, behavior: RM ? "auto" : "smooth"}); s.querySelector("h3").focus({preventScroll: true}); });
  /* 위쪽 탭: 고른 종류만 보여 준다 (-1은 전체). 스크롤이 막힌 기기에서도 되도록 목록 자체를 바꾼다 */
  function only(k) {
    tab = k; $("#shelves").classList.toggle("one", k >= 0); document.querySelectorAll(".shelf").forEach(s => s.hidden = k >= 0 && +s.dataset.k !== k);
    const J = $("#jump"); J.querySelectorAll("button").forEach(b => { const me = +b.dataset.k === k; b.setAttribute("aria-pressed", me); if (me) J.scrollLeft = b.offsetLeft - (J.clientWidth - b.offsetWidth) / 2; });
  }
  const toTop = () => scrollTo(0, tab >= 0 && state === "menu" ? $(".hero").offsetHeight : 0);
  const icons = () => document.querySelectorAll("canvas[data-i]").forEach(c => { const x = c.getContext("2d"); x.setTransform(3, 0, 0, 3, 0, 0); GAMES.find(d => d.id === c.dataset.i).icon(x); });
  document.fonts.load("16px Gal", "2땅콩").then(icons, () => {}); // 그림 속 숫자는 글꼴이 온 다음 다시 그린다
  const hc = $("#heroCv"), hx = hc.getContext("2d");
  function hero(t) {
    const r = hc.getBoundingClientRect(); if (!r.width) return; const H = 170, W = Math.max(150, Math.round(r.width / r.height * H)); if (hc.width !== W) { hc.width = W; hc.height = H; } const c = hx, s = W < 230;
    if (STUDY) { school(c, W, H, s, t); return; } box(c, 0, 0, W, H, "#9be7ea"); disc(c, W * (s ? .86 : .56), s ? 22 : 30, s ? 10 : 13, "#ffe27a"); (s ? [[.66, 5, .7]] : [[.47, 12, 1], [.64, 34, .8], [.86, 8, 1.1]]).forEach(([p, y, z], i) => cloud(c, W * p + Math.sin(t * .15 + i * 2) * 8, y, z)); if (!s) spr(c, "gull", W * .46 + Math.sin(t) * 5, 56 + Math.sin(t * 2) * 2, 16);
    sea(c, W, H, 124, t, 10); const k = s ? .6 : W < 330 ? .75 : 1, m = Math.min(W - 86 * k, W / 2 + 200), B = 134;
    /* 부두 위 오락실 */
    c.save(); c.translate(m, B); c.scale(k, k); for (const x of [-62, -20, 22, 60]) box(c, x, 0, 6, 40, "#5f3620"); box(c, -74, -4, 154, 9, "#96603a", 2); for (let x = -58; x < 78; x += 18) box(c, x, -2, 1, 5, "#5f3620");
    box(c, -52, -62, 106, 58, "#fff8e7", 2); box(c, -46, -36, 94, 32, "#2a1b2e"); [["#ff5a4e", "gem"], ["#25c9ba", "fish"], ["#9a72e0", "star"]].forEach(([q, n], i) => { const x = -42 + i * 31; box(c, x, -33, 24, 29, q, 2); box(c, x + 4, -29, 16, 13, "#163e80"); spr(c, n, x + 12, -23 + Math.sin(t * 3 + i) * 1, 11); disc(c, x + 7, -10, 2, "#ffd23f"); disc(c, x + 17, -10, 2, "#fff"); });
    for (let i = 0; i < 10; i++) box(c, -58 + i * 11.8, -64, 11.8, 18 + (i % 2) * 2, i % 2 ? "#fff8e7" : "#ff5a4e", 1.5); box(c, -20, -92, 42, 30, "#ffd23f", 2); spr(c, "nut", 1, -77, 26, {rot: Math.sin(t * 2) * .12}); spr(c, "cap", -64, -20, 32); spr(c, "crab", 70, -12, 18); c.restore();
    const bx = s ? W * .2 : W * .4; spr(c, "octo", bx, 138 + Math.sin(t * 2) * 2, 26); c.save(); c.beginPath(); c.rect(0, 146, W, 40); c.clip(); sea(c, W, H + 30, 143, t + .5, 12); c.restore(); if (!s) spr(c, "fish", (t * 14) % (W + 40) - 20, 160, 16);
  }

  /* 공부방 첫 그림: 언덕 위 학교 */
  function school(c, W, H, s, t) {
    box(c, 0, 0, W, H, "#ffe59a"); disc(c, W * (s ? .13 : .5), s ? 104 : 34, s ? 13 : 16, "#ff9a3c"); (s ? [[.6, 6, .7]] : [[.42, 14, 1], [.6, 32, .8], [.88, 10, 1.1]]).forEach(([p, y, z], i) => cloud(c, W * p + Math.sin(t * .15 + i * 2) * 8, y, z));
    const hill = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, r * .32, 0, 0, 7); c.fill(); }; hill(W * .15, 172, W * .42, "#a7d86a"); hill(W * .9, 176, W * .45, "#8fc957"); hill(W * .55, 190, W * .6, "#6fb544"); box(c, 0, 158, W, 20, "#5a9c37");
    const k = s ? .62 : W < 330 ? .78 : 1, m = Math.min(W - 124 * k, W / 2 + 200), B = s ? 150 : 148; c.save(); c.translate(m, B); c.scale(k, k);
    box(c, -76, -52, 152, 52, "#fff8e7", 2.5); box(c, -80, -58, 160, 9, "#c04a3a", 2); box(c, -24, -84, 48, 84, "#fff1cf", 2.5); c.fillStyle = "#c04a3a"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-31, -82); c.lineTo(0, -108); c.lineTo(31, -82); c.closePath(); c.fill(); c.stroke(); disc(c, 0, -66, 11, "#fff", 2.5); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -73); c.moveTo(0, -66); c.lineTo(Math.cos(t * .4) * 6, -66 + Math.sin(t * .4) * 6); c.stroke();
    ["#2f6fc0", "#7a4fb0", "#1b8577", "#2b7a4b"].forEach((q, i) => { const x = [-68, -47, 31, 52][i]; box(c, x, -40, 16, 18, "#bfe6f7", 2); box(c, x, -16, 16, 8, q, 1.5); }); box(c, -11, -28, 22, 28, "#96603a", 2); disc(c, 6, -13, 1.6, "#ffd23f"); box(c, 88, -78, 3, 78, INK); const w = Math.sin(t * 3) * 2; c.fillStyle = "#ffd23f"; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(91, -77); c.lineTo(114, -73 + w); c.lineTo(114, -57 + w); c.lineTo(91, -60); c.closePath(); c.fill(); c.stroke(); spr(c, "nut", 102, -66 + w * .6, 13);
    spr(c, "cap", -40, 8, 30); spr(c, "octo", -98, 6 + Math.sin(t * 2.4) * 1.5, 28); spr(c, "crab", 40, 14, 17); c.restore(); if (!s) { const x = W * .36; ["ㄱ", "A", "山", "7"].forEach((q, i) => { const y = 112 + Math.sin(t * 1.4 + i) * 5, X = x + i * 27 - 20; if (X > m - 125 * k) return; box(c, X, y, 21, 21, ["#ff8a6b", "#8fd0ff", "#c9a7f5", "#7ee0d5"][i], 2); fitTxt(c, q, X + 10.5, y + 11.5, 18, 13, INK, i === 2 ? HANF : 0); }); }
  }

  /* 게임 화면 */
  /* 글쓰기 게임은 위쪽 띠에만 그림을 그린다 */
  const band = () => def.typing ? Math.max(80, stage.clientHeight - 76) : stage.clientHeight < 430 ? 56 : def.slim ? clamp(stage.clientHeight * .11, 56, 96) : clamp(stage.clientHeight * .24, 56, 170); // typing: 타자 게임은 글 쓰는 줄만 빼고 다 그림
  const strip = () => { const w = stage.clientWidth || 360, h = band(); if (def.typing) { const W = clamp(w, 340, 620); return [W, Math.round(W / w * h)]; } return [Math.max(200, Math.round(w / h * 120)), 120]; };
  function fit() { if (!A) return; stage.classList.toggle("low", stage.clientHeight < 430); /* 글자판이 올라와 좁을 때 */ if (def.write) [A.W, A.H] = strip(); const w = stage.clientWidth, h = def.write ? band() : stage.clientHeight, s = Math.min(w / A.W, h / A.H), d = Math.min(3, devicePixelRatio || 1); cv.style.width = A.W * s + "px"; cv.style.height = A.H * s + "px"; cv.width = Math.round(A.W * s * d); cv.height = Math.round(A.H * s * d); K = cv.width / A.W; }
  const hud = (l = "", r = "") => { if ($("#hudL").textContent !== l) $("#hudL").textContent = l; if ($("#hudR").textContent !== r) $("#hudR").textContent = r, hurry(r); };
  /* 남은 시간이 "7초"처럼 보이는 게임은 막판에 음악이 빨라지고 째깍거린다 */
  const hurry = r => { const m = state === "run" && /^(\d+)초$/.exec(r); if (!m) return; const n = +m[1]; BGM.rate = n <= 10 ? 1.2 : 1; if (n && n <= 5) sfx.tick(); };
  /* 고른 단계. 게임마다 기억한다 */
  const level = d => d.levels ? clamp(Math.floor(+(DB.lv[d.id] ?? gradeLv(d))) || 0, 0, d.levels.length - 1) : 0;
  function make(vs) {
    const [W, H] = def.write ? strip() : def.size(stage.clientWidth, stage.clientHeight); stage.classList.toggle("write", !!def.write); ui.innerHTML = ""; fx.clear(); held.clear(); result = null; hud();
    const me = A = {W, H, vs, lv: level(def), on: () => state === "run" && A === me, port: H > W, ui, hud, end(v, msg, text) { if (state === "run" && A === me) finish({v, msg, text}); }, win(p, msg, who) { if (state === "run" && A === me) finish({p, msg, who}); }}; fit(); g = def.start(A);
  }
  function finish(r) { BGM.play(null); result = r; state = "ending"; endT = .9; if (r.p == null) { r.nb = record(r.v); note({v: r.v, n: r.nb ? 1 : 0}); top(); if (!def.free) r.rk = RANK.send(slot(), r.v); } else note({w: r.p ? 0 : 1, b: A.vs === "bot" ? 1 : 0}); }
  /* 한 판을 한 줄로 남긴다. 오래된 것부터 지워 1000판까지 */
  function note(o) { const s = A.stat; if (s) { o.ok = s.ok; o.no = s.no; if (s.miss.length) o.m = s.miss.slice(0, 12); } DB.log.push({g: def.id, t: Date.now(), s: Math.round(sec), ...(def.levels ? {l: level(def)} : {}), ...o}); if (DB.log.length > 1000) DB.log.splice(0, DB.log.length - 1000); save(); }
  const top = () => { const b = lvBest(), x = nextGoal(def, b); $("#hudB").textContent = def.duo || def.free ? "" : `최고 ${has(b) ? def.fmt(b) : "없음"}${x == null ? "" : ` · 다음 별 ${def.fmt(x)}`}`; };
  function record(v) { if (def.duo || def.free || !has(v)) return false; const b = lvBest(), nb = !has(b) || (def.low ? v < b : v > b); if (nb && (def.low || v > 0)) { DB.best[slot()] = v; const a = best(def); if (!has(a) || (def.low ? v < a : v > a)) DB.best[def.id] = v; save(); return true; } return false; }
  function card(html, wait) { over.innerHTML = `<div class="card${wait ? " wait" : ""}" role="dialog" aria-label="${def.name}">${html}</div>`; over.hidden = false; const c = over.firstChild; const pic = c.querySelector("canvas"); if (pic) pic.getContext("2d").drawImage(SPR[pic.dataset.s], 0, 0); const f = () => { if (!c.isConnected) return; c.classList.remove("wait"); const b = c.querySelector(".row button"); if (b && !/^cup/.test(b.dataset.a)) b.focus({preventScroll: true}); }; wait ? setTimeout(f, 450) : f(); }
  const btns = again => def.duo ? `<button class="btn${again && CUP.on(def.id) ? "" : " main"}" data-a="friend">${again ? "친구랑 다시" : "친구랑 하기"}</button><button class="btn" data-a="bot">${again ? "로봇이랑 다시" : "로봇이랑 하기"}</button>` : `<button class="btn main" data-a="start">${again ? "다시 하기" : "시작"}</button>`;
  /* 토너먼트에서 온 경기 */
  const match = () => { const m = CUP.on(def.id); return m ? `<p class="mt">${def.duo ? `${A.port && !def.lr ? "아래쪽" : "왼쪽"} <b>${esc(m.a)}</b> · ${A.port && !def.lr ? "위쪽" : "오른쪽"} <b>${esc(m.b)}</b>` : `<b>${esc(m.a)}</b> 대 <b>${esc(m.b)}</b>: 번갈아 하고 기록을 견주어요.`}</p>` : ""; };
  const cupBtn = r => { const m = CUP.on(def.id); if (!m) return ""; if (r.p != null && A.vs !== "bot") return `<button class="btn main" data-a="cup${r.p ? 1 : 0}">${esc(r.p ? m.b : m.a)} 승리로 적기</button>`; return '<button class="btn" data-a="cup">대진표로</button>'; };
  function intro() { state = "ready"; make("friend"); card(`<h2>${def.name}</h2><p>${def.how}</p>${def.duo ? `<p>${(def.sides || ["땅콩은", "문어는"])[0]} ${A.port && !def.lr ? "아래쪽" : "왼쪽"}, ${(def.sides || ["땅콩은", "문어는"])[1]} ${A.port && !def.lr ? "위쪽" : "오른쪽"}이에요.</p>` : ""}${match()}<p class="keys">글자판: ${def.keys}</p>${def.duo || def.free ? "" : `<p class="goal">${has(lvBest()) ? `최고 ${def.fmt(lvBest())}` : "첫 도전이에요"}</p><ol class="goals">${GOAL[def.id].map((v, i) => `<li>${starRow(i + 1)}${def.fmt(v)}</li>`).join("")}</ol>`}${def.levels ? `<div class="lvs" role="group" aria-label="단계">${def.levels.map((s, i) => `<button class="btn sm" type="button" data-a="lv" data-lv="${i}" aria-pressed="${i === level(def)}">${s}</button>`).join("")}</div>` : ""}<div class="row">${btns()}${def.write && DRAFT.get(def.id) ? '<button class="btn" data-a="draft">지난 글 보기</button>' : ""}</div>`); }
  /* 쓴 글은 textarea에 값으로만 넣는다 */
  const mine = text => { const m = $("#mine"); if (m) m.value = text; }, MINE = '<textarea id="mine" class="mine" readonly aria-label="내가 쓴 글"></textarea>', COPY = '<button class="btn" data-a="copy">글 복사하기</button>';
  function copy(b) { const m = $("#mine"), say = s => { b.textContent = s; setTimeout(() => b.textContent = "글 복사하기", 1800); }, old = () => { m.focus(); m.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} say(ok ? "복사했어요" : "글을 길게 눌러 복사해요"); }; try { navigator.clipboard.writeText(m.value).then(() => say("복사했어요"), old); } catch (e) { old(); } }
  /* 새 기록이나 승리는 팡파르, 아니면 짧은 마침 소리. 그다음 받은 별만큼 딩동 */
  function cheer(r) { const win = def.free || (r.p != null ? !(r.p && A.vs === "bot") : r.nb), n = r.p == null ? starsOf(def, r.v) : 0; win ? sfx.fan() : sfx.over(); for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 750 + i * 220); }
  function showEnd() {
    state = "over"; const r = result, next = '<button class="btn" data-a="next">다른 게임</button>'; cheer(r); const now = A; setTimeout(() => { if (state === "over" && A === now) BGM.play(def.music); }, 2200);
    if (r.p != null) { const [f, nm] = r.who || (r.p ? A.vs === "bot" ? ["bot", "로봇"] : ["octo", "문어"] : ["cap", "땅콩"]); card(`<canvas width="16" height="16" data-s="${f}"></canvas><h2>${nm} 승리!</h2><p class="big">${r.msg}</p><div class="row">${cupBtn(r)}${A.vs === "bot" ? btns(1).replace(/(<button.*?<\/button>)(<button.*?<\/button>)/, "$2$1").replace("친구랑 다시", "친구랑 하기") : btns(1).replace("로봇이랑 다시", "로봇이랑 하기")}${next}</div>`, 1); }
    else if (def.free) card(`<h2>${def.name}</h2><p class="big sm2">${def.fmt(r.v)}</p><p>${r.msg}</p>${r.text ? MINE : ""}<div class="row">${btns(1)}${r.text ? COPY : ""}${next}</div>`, 1), r.text && mine(r.text);
    else card(`<h2>${def.name}</h2><p class="big">${def.fmt(r.v)}</p><p>${starRow(starsOf(def, r.v))}</p>${r.nb ? '<p class="new">최고 기록!</p>' : has(lvBest()) ? `<p>최고 기록 ${def.fmt(lvBest())}</p>` : ""}${nextGoal(def, lvBest()) != null ? `<p>${josa(def.fmt(nextGoal(def, lvBest())), "이면", "면")} 별을 하나 더 받아요.</p>` : ""}${r.rk ? '<div id="rk" aria-live="polite"></div>' : ""}${r.msg ? `<p>${r.msg}</p>` : ""}${r.text ? MINE : ""}<div class="row">${cupBtn(r)}${btns(1)}${r.text ? COPY : ""}${next}</div><a class="tolog" href="#report">내 기록 보고서 보기</a>`, 1); if (r.text) mine(r.text); if (r.rk) RANK.paint(r.rk);
  }
  function begin(vs) { over.hidden = true; make(vs); sec = 0; state = "run"; last = performance.now(); BGM.play(def.music); sfx.go(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (g.focus) g.focus(); }
  function pause() { if (state !== "run") return; state = "pause"; BGM.play(null); VOICE.hush(); held.forEach(k => g.keyup && g.keyup(k)); held.clear(); card(`<h2>잠깐 멈춤</h2><div class="row"><button class="btn main" data-a="resume">계속하기</button><button class="btn" data-a="next">다른 게임</button></div>`); }
  function resume() { if (state !== "pause") return; over.hidden = true; if (g.resume) g.resume(); if (g.focus) g.focus(); BGM.play(def.music); state = "run"; last = performance.now(); }
  /* 중간에 나가도 그때까지의 점수는 기록으로 남긴다 */
  function bank(leave) { if ((state === "run" || state === "pause") && g && g.bank) { const v = g.bank(), nb = record(v); if (leave === true && v > 0) { note({v, n: nb ? 1 : 0, e: 1}); if (!def.low && !def.free) RANK.send(slot(), v); } } else if (leave === true && def && def.free && (state === "run" || state === "pause") && sec > 5) note({e: 1}); }
  function random() { const l = GAMES.filter(d => d !== def && !d.duo && !d.write && !d.free && !d.moved && gradeLv(d) >= 0); location.hash = pick(l).id; }

  function route() {
    bank(true); VOICE.hush(); const at = /^#(\w+)@(\d)$/.exec(location.hash); if (at) { DB.lv[at[1]] = +at[2]; save(); history.replaceState(history.state, "", "#" + at[1]); } const d = GAMES.find(d => "#" + d.id === location.hash); cancelAnimationFrame(raf); over.hidden = true; rep.hidden = cup.hidden = rnk.hidden = true; $("#cupWin").hidden = true; if (!d || !CUP.on(d.id)) CUP.leave();
    if (d) { def = d; menu.hidden = true; play.hidden = false; $("#gName").textContent = d.name; top(); BGM.play(def.music); intro(); } else if (location.hash === "#report") { def = g = A = null; state = "report"; play.hidden = menu.hidden = true; rep.hidden = false; BGM.play("menu"); renderReport(); icons(); return; } else if (location.hash === "#rank") { def = g = A = null; state = "rank"; play.hidden = menu.hidden = true; rnk.hidden = false; BGM.play("menu"); RANK.open(); return; } else if (location.hash === "#cup" && !STUDY) { def = g = A = null; state = "cup"; play.hidden = menu.hidden = true; cup.hidden = false; BGM.play("menu"); CUP.open(); return; } else { def = g = A = null; state = "menu"; play.hidden = true; menu.hidden = false; BGM.play("menu"); shelves(); }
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
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape" && !/^(menu|report|cup|rank)$/.test(state)) { state === "run" ? pause() : state === "pause" ? resume() : 0; return; }
    if (state !== "run" || def.write || e.target.closest && e.target.closest(".bar")) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; held.add(e.code); g.key && g.key(e.code, e);
  });
  addEventListener("keyup", e => { if (held.delete(e.code) && g && g.keyup) g.keyup(e.code); });
  over.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; if (a === "lv") { DB.lv[def.id] = +b.dataset.lv; save(); const f = state; if (f === "ready") intro(); return; } if (a === "next") location.hash = ""; else if (/^cup/.test(a)) { if (a !== "cup") CUP.win(+a[3]); location.hash = "cup"; } else if (a === "resume") resume(); else if (a === "copy") copy(b); else if (a === "draft") { card(`<h2>지난 글</h2>${MINE}<div class="row">${btns()}${COPY}</div>`); mine(DRAFT.get(def.id)); } else begin(a === "bot" ? "bot" : "friend"); });
  $("#btnPause").onclick = () => state === "pause" ? resume() : pause(); $("#btnAny").onclick = random;
  $("#btnBack").onclick = e => { e.preventDefault(); location.hash = def && CUP.on(def.id) ? "cup" : ""; };
  let sure = 0; document.addEventListener("click", e => { const b = e.target.closest(".reset"); if (!b) return; if (Date.now() - sure < 4000) { DB.best = {}; DB.log = []; save(); [() => DRAFT.clear(), () => LIFE.clear(), () => SHELF.clear(), () => DSET.forget(), () => BOX.clear(), () => localStorage.removeItem(SDK)].forEach(f => { try { f(); } catch (x) {} }); b.textContent = "모두 지웠어요"; sure = 0; if (state === "report") { renderReport(); scrollTo(0, 0); } else shelves(); } else { sure = Date.now(); b.textContent = STUDY ? "한 번 더 누르면 모두 지워져요" : "한 번 더 누르면 방과 바다 친구까지 지워져요"; } setTimeout(() => { if (!sure || Date.now() - sure >= 4000) { sure = 0; b.textContent = "내 기록 모두 지우기"; } }, 4100); });
  /* 음악·효과음 켜고 끄기 */
  const ICON = {bgm: "M5 2h9v9h-4V6H8v7H3V9h2z", sfx: "M2 6h3l4-4v12l-4-4H2zM11 5h2v6h-2z"}, NAME = {bgm: "음악", sfx: "효과음"};
  document.querySelectorAll(".snds").forEach(d => { d.innerHTML = ["bgm", "sfx"].map(k => `<button class="btn sm snd" type="button" data-s="${k}" aria-label="${NAME[k]}"><svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path d="${ICON[k]}" fill="currentColor"/><path class="x" d="M1 1h2v2h2v2h2v2h2v2h2v2h2v2h2v2h-2v-2h-2v-2H9V9H7V7H5V5H3V3H1z" fill="#c2323a"/></svg><span>${NAME[k]}</span></button>`).join(""); });
  const sound = () => document.querySelectorAll(".snd").forEach(b => b.setAttribute("aria-pressed", DB[b.dataset.s])); sound();
  document.addEventListener("click", e => { const b = e.target.closest("button, a"); if (!b) return; if (b.dataset.s) { const k = b.dataset.s; DB[k] = !DB[k]; save(); sound(); wake(); if (k === "bgm" && !DB.bgm) BGM.cut(); if (k === "sfx") sfx.good(); b.blur(); } else if (!/^(start|friend|bot|resume)$/.test(b.dataset.a || "")) sfx.click(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(); if (state === "run") bank(); } }); addEventListener("blur", pause); addEventListener("pagehide", bank); new ResizeObserver(() => { fit(); if (state === "ready" && !def.write && def.size(stage.clientWidth, stage.clientHeight)[0] !== A.W) intro(); }).observe(stage); addEventListener("hashchange", () => { route(); if (/^(menu|report|cup|rank)$/.test(state)) toTop(); });
  $("#jump").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { only(+b.dataset.k); scrollTo(0, $(".hero").offsetHeight); } });
  /* 폰에서 글자판이 올라오면 남은 높이에 맞춘다 */
  const vv = window.visualViewport; if (vv) { const f = () => { const kb = def && def.write && innerHeight - vv.height > 80; play.style.height = kb ? vv.height + "px" : ""; play.style.top = kb ? vv.offsetTop + "px" : ""; play.style.bottom = kb ? "auto" : ""; }; vv.addEventListener("resize", f); vv.addEventListener("scroll", f); }
  route();
}
