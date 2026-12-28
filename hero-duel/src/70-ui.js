/* ============ 화면 글자와 메뉴 ============ */
const G = { screen: "title", phase: "idle", mode: "solo", lv: store.get("lv", 1), pick: [IDS.indexOf("yi"), IDS.indexOf("se")], side: 0, who: "gw", f: null, t: 0, stop: 0, slow: 0, time: 80, round: 1, ult: null, train: false, over: false };
const seen = { };
function set(el, k, v) { const m = seen[el] || (seen[el] = {}); if (m[k] === v) return; m[k] = v; const e = $(el); if (k === "text") e.textContent = v; else if (k[0] === "-") e.style.setProperty(k, v); else e.classList.toggle(k, v); }
function buildHud() { for (const s of [0, 1]) $("h" + s).innerHTML = `<div class="who"><canvas id="pf${s}" width="32" height="32"></canvas><div><b id="nm${s}"></b><span class="dots"><i id="w${s}0"></i><i id="w${s}1"></i></span></div></div><div class="hp" id="hp${s}"><u></u><i></i></div><div class="gd" id="gd${s}"><i></i></div><div class="sp" id="sp${s}"><i></i><em>필살기 준비!</em></div><div class="cb" id="cb${s}"></div>`; }
const FACEP = { t: 0, flow: 0.2, lift: 0, eye: "open" };
function portrait(cvs, id, alt) { const b = new Pix(32, 32); drawHead(b, 3, 5, pals[id][alt], LOOK[id], FACEP); b.outline(OUT); cvs.getContext("2d").putImageData(b.img, 0, 0); }
function hudStart() { for (const s of [0, 1]) { const f = G.f[s]; portrait($("pf" + s), f.id, f.alt); set("nm" + s, "text", HERO[f.id].name + (G.mode === "duo" ? ` · ${s + 1}번` : s ? G.quest ? ` · ${G.quest.st + 1}/${QUEST}` : ` · ${LEVELS[G.lv].n}` : "")); } labelPads(); }
function drawHud() {
  for (const s of [0, 1]) { const f = G.f[s]; f.show = lerp(f.show, f.hp, f.hurtT > 0 ? (f.hurtT--, 0.01) : 0.1); set("hp" + s, "--v", (f.hp / 100).toFixed(3)); set("hp" + s, "--w", (f.show / 100).toFixed(3)); set("hp" + s, "low", f.hp < 25); set("gd" + s, "--v", (f.guard / 100).toFixed(2)); set("sp" + s, "--v", (f.sp / 100).toFixed(2)); set("sp" + s, "full", f.sp >= 100); set("w" + s + "0", "on", f.wins > 0); set("w" + s + "1", "on", f.wins > 1); set("cb" + s, "text", f.combo > 1 ? f.combo + "번 연속!" : ""); set("cb" + s, "on", f.combo > 1);
    if (!padOff[s]) { tickPad(f); set("pad" + s, "flip", foe(f).x < f.x); } const L = $("kh" + s).querySelectorAll(".sk>span"); set("kh" + s, "flip", foe(f).x < f.x);
    L.forEach((b, n) => { const v = n < 3 ? (f.cd[n] / (SKILL[f.id][n].cd * 60)).toFixed(2) : (1 - f.sp / 100).toFixed(2), key = "kc" + s + n; if (seen[key] !== v) { seen[key] = v; b.style.setProperty("--c", v); b.classList.toggle("ready", +v <= 0); } });
  }
  set("time", "text", G.train ? "∞" : String(Math.ceil(G.time))); set("time", "hurry", !G.train && G.time < 11);
  for (const s of [0, 1]) set("kh" + s, "show", G.screen === "play" && (G.mode === "duo" ? padOff[s] : s === 0));
}
/* 아래쪽 안내: 기술마다 방향 + 공격. 상대가 왼쪽에 있으면 화살표도 뒤집혀요 */
const SKCMD = [["f", "hp"], ["f", "hk"], ["d", "hp"]], CMDT = ["앞+강손", "앞+강발", "아래+강손", "필살기"];
function keyHints() {
  for (const s of [0, 1]) { const f = G.f[s], K = keySet(s), pad = !padOff[s], kb = a => `<kbd>${pad ? ANAME[a] : keyName(K[a])}</kbd>`; $("kh" + s).innerHTML = (pad ? "" : `<div class="nk">${["lp", "hp", "lk", "hk"].map(a => `<span>${kb(a)}${ANAME[a]}</span>`).join("")}</div>`) + `<div class="sk">${SKILL[f.id].map((d, n) => `<span class="${n === 3 ? "u" : ""}">${n < 3 ? `<kbd class="ar ${SKCMD[n][0]}"></kbd>${kb(SKCMD[n][1])}` : kb("ult")}${d.ult ? SHORT[f.id][3].replace("\n", "") : d.name}</span>`).join("")}</div>`; $("kh" + s).classList.toggle("touch", pad); for (let n = 0; n < 4; n++) delete seen["kc" + s + n]; }
}
/* ---- 조작 방법과 단축키 ---- */
let kTab = "solo";
function drawKeys(msg) {
  const duo = kTab !== "solo", grp = duo ? [["p1", "1번 선수"], ["p2", "2번 선수"]] : [["solo", ""]], row = (g, a) => { const on = capt && capt.g === g && capt.a === a; return `<button data-key="${g}:${a}" class="${on ? "on" : ""}" aria-label="${ANAME[a]} 단축키 ${keyName(KEYS[g][a])}, 바꾸기"><span>${ANAME[a]}</span><kbd class="${KEYS[g][a] ? "" : "no"}">${on ? "누르세요" : keyName(KEYS[g][a])}</kbd></button>`; };
  for (const b of document.querySelectorAll("[data-ktab]")) b.setAttribute("aria-pressed", b.dataset.ktab === (duo ? "duo" : "solo")); $("k-list").className = duo ? "duo" : "";
  $("k-list").innerHTML = grp.map(([g, n]) => `<section>${n ? `<h3>${n}</h3>` : ""}${[["움직이기", ["l", "r", "u", "d"]], ["공격", ["lp", "hp", "lk", "hk", "ult"]], ["기술 바로 쓰기 (원할 때만)", ["s1", "s2", "s3"]]].map(([t, L]) => `<h4>${t}</h4><div>${L.map(a => row(g, a)).join("")}</div>`).join("")}</section>`).join("");
  $("k-msg").textContent = msg || (capt ? `‘${ANAME[capt.a]}’에 쓸 글쇠를 눌러요. 그만두려면 Esc.` : "바꾸고 싶은 칸을 누르고 새 글쇠를 눌러요."); const b = document.querySelector("#k-list .on"); if (b) b.focus({ preventScroll: true });
}
let coT = 0; function callout(f, d, n) { const e = $("fact"); e.className = "show s" + f.side; e.innerHTML = `<b style="--c:${HERO[f.id].c}">${d.name}</b><p>${d.fact}</p>`; coT = n === 3 ? 330 : 170; if (n === 3) { const u = $("ultname"); u.className = "s" + f.side; u.style.setProperty("--c", HERO[f.id].c); u.textContent = d.name; } }
function tickCall() { if (coT > 0 && --coT === 0) $("fact").classList.remove("show"); const U = G.ult; $("ultname").classList.toggle("show", !!U && U.t > 10 && U.t < 50); $("hud").classList.toggle("cine", !!U); document.body.classList.toggle("ultnow", !!U); }
function big(s, cls = "") { const e = $("big"); e.className = ""; e.textContent = s; void e.offsetWidth; e.className = "show " + cls; }
/* ---- 메뉴 화면 ---- */
function show(n) { G.screen = n; capt = null; if (n !== "pause" && n !== "how") G.paused = false; if (n !== "play") $("big").className = ""; for (const s of document.querySelectorAll(".scr")) s.hidden = s.id !== "s-" + n; $("hud").hidden = n !== "play" && n !== "pause"; padShow(); letGo(); const b = document.querySelector("#s-" + n + " [data-first]"); if (b && !touchy) b.focus({ preventScroll: true }); if (n !== "pause" && !G.paused) setMusic(n === "play" ? battleTune() : { book: "book", quiz: "quiz", result: "win", pick: "pick", how: "pick", quest: "ladder", end: "win" }[n] || "title"); }
const stars = () => store.get("stars", []);
const nick = id => { const n = HERO[id].name; return n.length > 6 ? n.split(" ").pop() : n; }; // 좁은 칸에 넣을 짧은 이름
function roster(act, on) { const st = stars(), cr = crowns(), L0 = act === "who" ? [...ERAS, ["퀘스트 상대", VIL]] : ERAS; return L0.map(([n, L]) => `<div class="era" style="--n:${L === VIL ? 6 : L.length}"><h4>${n}</h4><div>${L.map(id => `<button class="face" data-${act}="${id}" style="--c:${HERO[id].c}" aria-pressed="${on.includes(id)}" ${on[0] === id ? 'data-a' : ""} ${on[1] === id ? 'data-b' : ""}><canvas width="32" height="32" data-face="${id}"></canvas><span>${nick(id)}</span>${act === "who" && st.includes(id) ? "<i>★</i>" : ""}${cr[id] ? `<s class="cr c${cr[id]}" title="퀘스트 ${LEVELS[cr[id]].n} 완료"></s>` : ""}</button>`).join("")}</div></div>`).join(""); }
const paintFaces = () => document.querySelectorAll("[data-face]").forEach(c => portrait(c, c.dataset.face, 0));
function drawPick() {
  const duo = G.mode === "duo", qp = G.qpick; $("p-go").textContent = qp ? "대진표 보기" : "대결 시작"; $("p-title").textContent = qp ? "퀘스트에 나설 위인을 골라요" : duo ? `${G.side + 1}번 선수의 위인을 골라요` : G.side ? "맞설 상대를 골라요" : "나의 위인을 골라요"; const ids = G.pick.map(i => IDS[i]);
  for (const s of [0, 1]) { if (qp && s) { $("p1").className = "me foes"; $("p1").innerHTML = `<h3>차례로 만날 상대</h3><ol>${VIL.map((v, i) => `<li style="--c:${HERO[v].c}"${i === QUEST - 1 ? ' class="boss"' : ""}><canvas width="32" height="32" data-face="${v}"></canvas><span><b>${nick(v)}</b><small>${HERO[v].when} · ${isRival(ids[0], v) ? "<mark>숙적</mark>" : HERO[v].era}</small></span></li>`).join("")}</ol>`; continue; } const id = ids[s], H = HERO[id]; $("p" + s).className = "me" + (G.side === s ? " on" : ""); $("p" + s).style.setProperty("--c", H.c); $("p" + s).innerHTML = `<button class="big" data-side="${s}" aria-pressed="${G.side === s}"><em>${duo ? (s + 1) + "번 선수" : s ? "상대" : "나"}</em><canvas width="${CW}" height="${CH}" data-pic="${id}" data-alt="${s && ids[0] === ids[1] ? 1 : 0}" ${s ? 'class="mir"' : ""}></canvas><b>${H.name}</b><small>${eraOf(id)} · ${H.title}</small></button><ul>${SKILL[id].map((d, n) => `<li class="${n === 3 ? "u" : ""}"><b>${d.name}<i>${CMDT[n]}</i></b><span>${d.tip}</span></li>`).join("")}</ul>`; }
  const had = document.activeElement?.dataset?.hero; $("roster").innerHTML = roster("hero", qp ? [ids[0]] : ids) + `<button id="dice" data-dice>아무나</button>`; paintFaces(); if (had) document.querySelector(`#roster [data-hero=${had}]`)?.focus({ preventScroll: true });
  $("levels").hidden = duo; $("levels").innerHTML = LEVELS.map((l, i) => qp && !i ? "" : `<button data-lv="${i}" aria-pressed="${G.lv === i}"><b>${l.n}</b><small>${l.d}</small></button>`).join(""); paintPics();
}
/* ---- 위인 도감 ---- */
function drawBook() {
  const id = G.who, H = HERO[id], st = stars(); $("b-roster").innerHTML = roster("who", [id]); paintFaces(); $("b-count").textContent = `퀴즈로 모은 별 ${st.length} / ${IDS.length + QUEST}`; $("b-page").style.setProperty("--c", H.c);
  $("b-page").innerHTML = `<div class="top2"><canvas width="${CW}" height="${CH}" data-pic="${id}" data-pose="idle"></canvas><div><small>${eraOf(id)} · ${H.years}</small><h3>${H.name}</h3><p class="t">${H.title}</p><p>${H.bio}</p></div></div><ul>${SKILL[id].map((d, n) => `<li class="${n === 3 ? "u" : ""}"><b>${d.name}<i>${CMDT[n]}</i></b><p>${d.fact}</p></li>`).join("")}</ul><p class="note"><b>함께 생각하기</b>${H.note}</p>`; $("b-page").scrollTop = 0; paintPics();
}
/* ---- 라운드 사이 역사 퀴즈: 맞히면 필살기 힘을 받고 시작해요 ---- */
const shuffle = a => { for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function openQuiz() {
  const pool = G.f.flatMap(f => HERO[f.id].quiz.map(q => ({ id: f.id, q }))).filter(o => !G.asked.includes(o.q[0])), o = pick(pool); if (!o) { nextRound(); return; } G.asked.push(o.q[0]); G.phase = "quiz"; const duo = G.mode === "duo";
  G.quiz = { id: o.id, q: o.q[0], a: shuffle(o.q[1].map((t, i) => ({ t, ok: i === 0 }))), got: duo ? [-1, -1] : [-1], done: false }; drawQuiz(); show("quiz");
}
const QKEY = ["lp", "hp", "lk"]; // 둘이 풀 때 답을 고르는 글쇠
function drawQuiz() {
  const Q = G.quiz, H = HERO[Q.id], duo = Q.got.length > 1; $("q-face").dataset.face = Q.id; portrait($("q-face"), Q.id, 0); $("q-from").textContent = `${eraOf(Q.id)} · ${H.name}`; $("q-text").textContent = Q.q;
  $("q-side").className = duo ? "duo" : ""; $("q-side").innerHTML = Q.got.map((g, s) => `<section>${duo ? `<h3>${s + 1}번 선수${!Q.done && g >= 0 ? " · 골랐어요" : ""}</h3>` : ""}${Q.a.map((c, i) => `<button data-ans="${s}${i}" class="${Q.done ? c.ok ? "ok" : g === i ? "no" : "" : ""}" aria-pressed="${g === i && (Q.done || !duo)}" ${Q.done || g >= 0 ? "disabled" : ""}><kbd>${duo ? keyName(KEYS[s ? "p2" : "p1"][QKEY[i]]) : i + 1}</kbd>${c.t}</button>`).join("")}</section>`).join("");
  const win = Q.got.map(g => g >= 0 && Q.a[g].ok), ans = Q.a.find(c => c.ok).t; $("q-out").textContent = !Q.done ? "맞히면 다음 라운드를 필살기 힘과 함께 시작해요." : duo ? (win[0] && win[1] ? "둘 다 맞혔어요!" : win[0] ? "1번 선수가 맞혔어요!" : win[1] ? "2번 선수가 맞혔어요!" : "아쉬워요.") + ` 정답은 ‘${ans}’이에요.` : win[0] ? "정답이에요! 필살기 힘을 받았어요." : `아쉬워요. 정답은 ‘${ans}’이에요.`; $("q-next").textContent = Q.done ? "다음 라운드" : "건너뛰기"; $("q-next").classList.toggle("go", Q.done);
}
function answer(s, i) {
  const Q = G.quiz; if (!Q || Q.done || Q.got[s] === undefined || Q.got[s] >= 0 || !Q.a[i]) return; Q.got[s] = i; if (Q.got.every(g => g >= 0)) { Q.done = true; const win = Q.got.map(g => Q.a[g].ok); win.forEach((w, k) => { if (w) G.f[k].sp = Math.min(100, G.f[k].sp + 45); }); if (win.some(Boolean)) { sfx.gong(); [5, 7, 9].forEach((n, k) => gaya(PENTA[n], 0.3, k * 0.1)); const st = stars(); if (!st.includes(Q.id)) store.set("stars", [...st, Q.id]); } else sfx.no(); } else sfx.ui(); drawQuiz(); if (Q.done && !touchy) $("q-next").focus({ preventScroll: true });
}
function nextRound() { G.quiz = null; G.round++; startRound(); show("play"); }
const picF = {}; function paintPics() { for (const c of document.querySelectorAll("[data-pic]")) { if (!c.offsetParent) continue; const id = c.dataset.pic, alt = +c.dataset.alt || 0, f = picF[id + alt] || (picF[id + alt] = { id, alt, t: 0, pose: newPose(), flow: 0.45, lift: 0.1, eye: "open", calm: true, pix: new Pix(CW, CH) }); f.t = G.t; const on = c.closest("[aria-pressed=true]"); f.eye = (G.t % 190) < 6 ? "shut" : "open"; easePose(f.pose, c.dataset.pose ? POSE[c.dataset.pose] : POSE.idle, 1); drawHero(f.pix, f); c.getContext("2d").putImageData(f.pix.img, 0, 0); c.classList.toggle("dim", !!c.closest("[aria-pressed=false]") && !on); } }
function result() {
  const w = G.f[0].wins > G.f[1].wins ? 0 : 1, f = G.f[w]; $("r-title").textContent = G.mode === "duo" ? `${w + 1}번 ${HERO[f.id].name} 승리!` : w === 0 ? `${HERO[f.id].name} 승리!` : "아쉬워요, 다시 도전!"; $("r-pic").dataset.pic = f.id; $("r-pic").dataset.alt = f.alt;
  const used = [...new Set([...G.f[0].used, ...G.f[1].used])].sort(); $("r-facts").innerHTML = used.map(u => { const id = u.slice(0, 2), d = SKILL[id][+u[2]]; return `<li style="--c:${HERO[id].c}"><b>${d.name}</b><span>${eraOf(id)} · ${HERO[id].name}</span><p>${d.fact}</p></li>`; }).join("") || "<li><p>기술을 쓰면 여기에 실제 이야기가 모여요.</p></li>"; show("result"); paintPics();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go],[data-hero],[data-lv],[data-side],[data-who],[data-dice],[data-ans],[data-key],[data-ktab]"); if (!b) return; audioOn(); const D = b.dataset; if (D.ans) { answer(+D.ans[0], +D.ans[1]); return; } sfx.ui();
  if (D.key) { const [g, a] = D.key.split(":"); capt = capt && capt.g === g && capt.a === a ? null : { g, a }; drawKeys(); return; } if (D.ktab) { kTab = D.ktab; capt = null; drawKeys(); return; }
  if (D.who) { G.who = D.who; drawBook(); return; } if (D.side) { G.side = +D.side; drawPick(); return; }
  if (D.hero || "dice" in D) { G.pick[G.side] = D.hero ? IDS.indexOf(D.hero) : Math.random() * IDS.length | 0; if (!G.qpick) G.side = 1 - G.side; drawPick(); return; } if (b.dataset.lv) { G.lv = +b.dataset.lv; store.set("lv", G.lv); drawPick(); return; } go(b.dataset.go);
});
function go(k) {
  if (k === "quest") { const q = loadQuest(); if (q) { G.quest = q; G.mode = "solo"; demo(true); drawQuest(); } else go("newquest"); } else if (k === "newquest") { demo(); G.qpick = true; G.mode = "solo"; G.lv = Math.max(1, store.get("lv", 2)); G.side = 0; show("pick"); drawPick(); } else if (k === "fight") startMatch(); else if (k === "solo" || k === "duo") { G.quest = null; G.qpick = false; G.lv = store.get("lv", 1); G.mode = k; G.side = 0; show("pick"); drawPick(); } else if (k === "book") { if (G.screen === "result") G.who = G.f[0].id; show("book"); drawBook(); } else if (k === "next") nextRound(); else if (k === "start" && G.qpick) questStart(); else if (k === "start" || k === "again") startMatch(); else if (k === "title") { demo(); show("title"); } else if (k === "how") { show("how"); kTab = G.paused && G.mode === "duo" ? "duo" : "solo"; drawKeys(); } else if (k === "back") { if (G.paused) show("pause"); else show("title"); } else if (k === "keyreset") { capt = null; for (const g of kTab === "solo" ? ["solo"] : ["p1", "p2"]) KEYS[g] = { ...KEYDEF[g] }; mapKeys(); store.set("keys", KEYS); drawKeys("처음 단축키로 되돌렸어요."); } else if (k === "pick" && G.quest) { demo(true); drawQuest(); } else if (k === "pick") { demo(); G.side = 0; show("pick"); drawPick(); }
  else if (k === "pause") pause(true); else if (k === "resume") pause(false); else if (k === "mute") setMute(!muted); else if (k === "full") { const d = document, r = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const q = r.requestFullscreen || r.webkitRequestFullscreen; if (q) { const p = q.call(r); p && p.catch && p.catch(() => { }); } } }
}
function pause(on) { if (on && G.screen !== "play") return; if (on) { G.paused = true; $("z-pick").textContent = G.quest ? "대진표로" : "위인 다시 고르기"; } show(on ? "pause" : "play"); }
function menuKey(c, e) {
  if (G.screen === "pause" && (c === "Escape" || c === "KeyP")) { e.preventDefault(); pause(false); return; } if (c === "Escape" && G.screen === "how") { go("back"); return; } if (c === "Escape" && ["pick", "book", "quest", "end"].includes(G.screen)) { go("title"); return; }
  if (G.screen === "quiz" && G.quiz && !G.quiz.done) { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[c]; if (G.mode === "duo") { const w = keyWho(c), q = w ? QKEY.indexOf(w[1]) : -1; if (q >= 0) { answer(w[0], q); return; } } else if (n !== undefined) { answer(0, n); return; } }
  /* 방향키는 그쪽에서 가장 가까운 버튼으로 옮겨 가요 */
  const L = [...document.querySelectorAll(`#s-${G.screen} button:not(:disabled)`)].filter(b => b.offsetParent), cur = L.includes(document.activeElement) ? document.activeElement : null, v = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[c];
  if (v && L.length) { e.preventDefault(); if (!cur) { L[0].focus(); return; } const r = cur.getBoundingClientRect(), mid = q => [(q.left + q.right) / 2, (q.top + q.bottom) / 2], [x, y] = mid(r); let best = null, bd = 1e9; for (const b of L) { if (b === cur) continue; const [X, Y] = mid(b.getBoundingClientRect()), a = (X - x) * v[0] + (Y - y) * v[1], o = Math.abs((X - x) * v[1]) + Math.abs((Y - y) * v[0]); if (a < 6) continue; const d = v[1] ? a * 4 + o : a + o * 2.2; if (d < bd) { bd = d; best = b; } } if (best) best.focus(); }
  else if ((c === "Enter" || c === "Space") && !cur) { const f = document.querySelector(`#s-${G.screen} [data-first]`); if (f) { e.preventDefault(); f.click(); } }
}
