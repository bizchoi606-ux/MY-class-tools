"use strict";
/* ───── 토너먼트 대진표 ─────
   명단은 이 기기에만 남는다 (KEY_CUP). C.made: ents 참가자 [{n 이름, m 모둠원}], slots 첫 줄 자리(ents의 번호, -1은 부전승),
   win {"줄-칸": 0|1}, third 3·4위전, games 경기마다 뽑은 게임, log 누른 순서(되돌리기) */
const KEY_CUP = "peanut-arcade:cup";
const CUP = (() => {
  const MAX = 64, fresh = () => ({mode: "solo", raw: "", split: true, teams: 6, game: "fight", third: true, made: null, skip: 0}); let C = fresh(), sent = null, edit = false, party = false, drop = 0, box_ = null;
  const ok = m => m && Array.isArray(m.ents) && m.ents.length >= 2 && m.ents.length <= MAX && m.ents.every(e => e && typeof e.n === "string" && Array.isArray(e.m) && e.m.every(s => typeof s === "string")) && Array.isArray(m.slots) && [2, 4, 8, 16, 32, 64].includes(m.slots.length) && m.slots.every(s => Number.isInteger(s) && s >= -1 && s < m.ents.length) && m.win && typeof m.win === "object" && m.games && typeof m.games === "object" && Array.isArray(m.log);
  try { const d = JSON.parse(localStorage.getItem(KEY_CUP)); if (d && typeof d === "object") { C = {mode: d.mode === "team" ? "team" : "solo", raw: typeof d.raw === "string" ? d.raw : "", split: d.split !== false, teams: clamp(+d.teams || 6, 2, 16), game: typeof d.game === "string" ? d.game : "fight", third: d.third !== false, made: ok(d.made) ? d.made : null, skip: 0}; } } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY_CUP, JSON.stringify(C)); } catch (e) {} };
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* 붙여넣은 글에서 이름만 뽑는다. 줄, 쉼표, 탭으로 나누고 앞에 붙은 번호는 뗀다. 숫자뿐이면 번호로 본다 */
  function names(raw) {
    const line = raw.trim(); let l = line.split(/[\n\r,，、;\t]+/); if (l.length === 1) l = line.split(/\s+/); l = l.map(s => s.trim().replace(/\s+/g, " ")).filter(Boolean); const num = s => /^\d+번?$/.test(s);
    if (l.every(num)) l = l.map(s => parseInt(s, 10) + "번"); else l = l.filter(s => !/^\d+$/.test(s)).map(s => s.replace(/^\d+\s*(?:[.):]|번(?=\s))\s*|^\d+\s+/, "")).filter(Boolean);
    const seen = {}; return l.map(s => { s = s.slice(0, 16); seen[s] = (seen[s] || 0) + 1; return seen[s] > 1 ? `${s} (${seen[s]})` : s; });
  }
  const splitOn = () => C.mode === "team" && C.split;
  function make(old) {
    const team = old ? old.some(e => e.m.length) : splitOn(), l = old ? team ? old.flatMap(e => e.m) : old.map(e => e.n) : names(C.raw); let ents; if (team) { const T = old ? old.length : Math.min(C.teams, l.length), t = Array.from({length: T}, (_, i) => ({n: `${i + 1}모둠`, m: []})); mix(l).forEach((s, i) => t[i % T].m.push(s)); ents = t; } else ents = l.slice(0, MAX).map(n => ({n, m: []}));
    if (ents.length < 2) return false; let S = 2; while (S < ents.length) S *= 2;
    /* 부전승끼리 만나지 않게: 첫 줄 모든 경기에 한 명씩 먼저 넣고, 남은 사람을 아무 경기에나 넣는다 */
    const q = mix(ents.map((_, i) => i)), slots = Array(S).fill(-1); for (let i = 0; i < S / 2; i++) slots[i * 2] = q[i]; const extra = q.slice(S / 2);
    /* 부전승이 한쪽에 몰리지 않게 띄엄띄엄 놓는다 */
    const rev = i => { let r = 0; for (let b = S / 4; b >= 1; b /= 2) { if (i & 1) r += b; i >>= 1; } return r; }; extra.forEach((e, i) => slots[rev(i) * 2 + 1] = e);
    C.made = {ents, slots, win: {}, third: null, games: {}, log: []}; C.skip = 0; edit = party = false; keep(); return true;
  }
  /* 지금까지의 결과로 모든 경기를 다시 만든다 */
  function rounds() {
    const M = C.made, R = [[]]; for (let i = 0; i < M.slots.length; i += 2) R[0].push({a: M.slots[i], b: M.slots[i + 1]}); const fin = (r, i, o) => { o.r = r; o.i = i; o.k = `${r}-${i}`; o.bye = o.a === -1 || o.b === -1; o.w = o.bye ? o.a === -1 ? 1 : 0 : o.a != null && o.b != null && (M.win[o.k] === 0 || M.win[o.k] === 1) ? M.win[o.k] : null; o.who = o.w == null ? null : o.w ? o.b : o.a; o.lose = o.w == null || o.bye ? null : o.w ? o.a : o.b; return o; };
    R[0].forEach((o, i) => fin(0, i, o)); while (R.at(-1).length > 1) { const p = R.at(-1), r = R.length; R.push(Array.from({length: p.length / 2}, (_, i) => fin(r, i, {a: p[i * 2].who, b: p[i * 2 + 1].who}))); }
    const semi = R.length > 1 ? R.at(-2) : []; let T = null; if (C.third && semi.length === 2 && semi.every(o => !o.bye)) { T = {a: semi[0].lose, b: semi[1].lose, k: "3", r: -1, i: 0}; T.w = T.a != null && T.b != null && (M.third === 0 || M.third === 1) ? M.third : null; T.who = T.w == null ? null : T.w ? T.b : T.a; }
    return {R, T, champ: R.at(-1)[0].who, second: R.at(-1)[0].lose};
  }
  const queue = ({R, T}) => { const l = R.flat().filter(o => !o.bye), last = l.pop(); if (T) l.push(T); if (last) l.push(last); return l; };
  const wait = B => queue(B).filter(o => o.w == null && o.a != null && o.b != null), name = i => i == null ? "" : C.made.ents[i].n;
  const title = (r, R) => { const n = 2 ** (R.length - r); return r < 0 ? "3·4위전" : n === 2 ? "결승" : n === 4 ? "준결승" : `${n}강`; };
  /* 결과를 바꾸면 그 뒤 경기 결과는 지운다 */
  function set(k, w) {
    const M = C.made, B = rounds(); if (k === "3") { M.third = M.third === w ? null : w; if (M.third != null) M.log.push(k); } else {
      const [r, i] = k.split("-").map(Number), o = B.R[r] && B.R[r][i]; if (!o || o.bye || o.a == null || o.b == null) return; const off = M.win[k] === w; if (off) delete M.win[k]; else M.win[k] = w; for (let q = r + 1; q < B.R.length; q++) delete M.win[`${q}-${i >> q - r}`]; if (r < B.R.length - 1) M.third = null; M.log = M.log.filter(x => x !== k); if (!off) M.log.push(k);
    } C.skip = 0; keep();
  }
  function undo() { const M = C.made; while (M.log.length) { const k = M.log.pop(); if (k === "3" ? M.third != null : M.win[k] != null) { set(k, k === "3" ? M.third : M.win[k]); M.log = M.log.filter(x => x !== k); keep(); return true; } } return false; }
  const duos = () => GAMES.filter(d => d.duo), solos = () => GAMES.filter(d => !d.duo && !d.write && !d.free);
  /* 이 경기에서 할 게임. 뽑기면 경기마다 하나씩 정해 둔다 */
  function gameOf(o) { const M = C.made; if (C.game === "none") return null; if (C.game !== "any") return GAMES.find(d => d.id === C.game) || null; let d = GAMES.find(d => d.id === M.games[o.k]); if (!d) { const used = Object.values(M.games), l = duos(), f = l.filter(d => !used.includes(d.id)); d = pick(f.length ? f : l); M.games[o.k] = d.id; keep(); } return d; }

  /* ── 화면 ── */
  const E = s => esc(s), tag = i => { const e = C.made.ents[i]; return e.m.length ? `<small>${e.m.map(E).join(", ")}</small>` : ""; };
  function setup() {
    const n = names(C.raw), opt = (d, x = "") => `<option value="${d.id}"${C.game === d.id ? " selected" : ""}>${d.name}${x}</option>`;
    return `<div class="cupset"><section><h2>누가 겨루나요?</h2><div class="seg" role="group" aria-label="겨루는 방식"><button type="button" class="btn" data-c="solo" aria-pressed="${C.mode === "solo"}">개인전</button><button type="button" class="btn" data-c="team" aria-pressed="${C.mode === "team"}">모둠전</button></div>
      <div id="cupTeam"${C.mode === "team" ? "" : " hidden"}><label class="chk"><input type="radio" name="cupSplit" id="cupS1" value="1"${C.split ? " checked" : ""}> 명단을 섞어서 모둠을 자동으로 나누기</label><label class="chk"><input type="radio" name="cupSplit" id="cupS0" value="0"${C.split ? "" : " checked"}> 모둠 이름을 직접 쓰기</label><label class="num" id="cupTn"${C.split ? "" : " hidden"}>모둠 수 <input type="number" id="cupTeams" min="2" max="16" value="${C.teams}" inputmode="numeric"></label></div>
      <label class="lab" for="cupRaw" id="cupLab"></label><textarea id="cupRaw" rows="9" spellcheck="false" autocomplete="off" placeholder="한 줄에 하나씩 쓰거나, 엑셀이나 한글의 명단을 그대로 붙여넣어요."></textarea><p id="cupCount" class="cnt" aria-live="polite"></p>
      <div class="row mid"><label class="num" for="cupNum">이름 대신 번호로: 끝 번호</label><input type="number" id="cupNum" min="2" max="64" value="${n.length > 1 && n.length <= 64 ? n.length : 24}" inputmode="numeric"><button type="button" class="btn sm" data-c="fill">채우기</button></div></section>
      <section><h2>무슨 게임으로 겨루나요?</h2><label class="lab" for="cupGame">게임</label><select id="cupGame"><option value="any"${C.game === "any" ? " selected" : ""}>경기마다 뽑기 (둘이서 대결 가운데)</option><optgroup label="둘이서 대결">${duos().map(d => opt(d)).join("")}</optgroup><optgroup label="번갈아 하고 기록 견주기">${solos().map(d => opt(d)).join("")}</optgroup><option value="none"${C.game === "none" ? " selected" : ""}>다른 놀이 (대진표만 쓰기)</option></select>
      <label class="chk"><input type="checkbox" id="cupThird"${C.third ? " checked" : ""}> 3·4위전도 하기</label><p class="note">명단은 지금 쓰는 기기에만 저장돼요. 다른 사람이 링크를 열어도 보이지 않아요. 여럿이 쓰는 기기라면 끝난 뒤 지워 주세요.</p>${C.made ? '<p class="note"><b>게임과 3·4위전은 바꾸는 즉시 지금 대진표에 적용돼요.</b> 명단을 고쳤다면 새로 짜야 하고, 그러면 지금까지의 결과는 지워져요.</p>' : ""}<p id="cupErr" class="err" role="alert"></p>
      <div class="row"><button type="button" class="btn main" data-c="make">${C.made ? "새로 짜기" : "대진표 만들기"}</button>${C.made ? '<button type="button" class="btn" data-c="back">지금 대진표로 돌아가기</button>' : ""}</div>${C.raw || C.made ? `<button type="button" class="link dark" data-c="wipe">${wipeText()}</button>` : ""}</section></div>`;
  }
  const wipeText = () => drop && Date.now() - drop < 4000 ? "한 번 더 누르면 명단과 대진표가 지워져요" : "명단과 대진표 지우기";
  function count() {
    const n = names(C.raw), c = $("#cupCount"), sp = splitOn(); $("#cupLab").textContent = C.mode === "team" && !C.split ? "모둠 이름" : "명단"; const T = Math.min(C.teams, n.length), lo = Math.floor(n.length / T), hi = Math.ceil(n.length / T), e = sp ? T : n.length; let S = 2; while (S < e) S *= 2;
    c.textContent = !n.length ? "아직 비어 있어요." : e < 2 ? "두 명(모둠)부터 할 수 있어요." : !sp && e > MAX ? `${e}명이에요. ${MAX}명까지 할 수 있어요.` : `${sp ? `${n.length}명을 ${T}모둠으로 나눠요 (한 모둠 ${lo === hi ? lo : `${lo}~${hi}`}명). ` : `${e}${C.mode === "team" ? "모둠" : "명"}이에요. `}${S - e ? `첫 경기 없이 올라가는 부전승이 ${S - e}${C.mode === "team" ? "모둠" : "명"} 나와요.` : "부전승 없이 딱 맞아요."}`;
  }
  /* 경기 하나 */
  const match = (o, now, side) => { const line = (i, s) => { const w = o.w === s, dead = o.w != null && !w; return i === -1 ? '<span class="nm bye">부전승</span>' : i == null ? '<span class="nm none">&nbsp;</span>' : o.bye || o.a == null || o.b == null ? `<span class="nm${w ? " win" : ""}">${E(name(i))}</span>` : `<button type="button" class="nm${w ? " win" : dead ? " out" : ""}" data-m="${o.k}" data-w="${s}" aria-pressed="${w}" title="${w ? "다시 누르면 취소돼요" : "이긴 쪽을 눌러요"}">${E(name(i))}</button>`; }; return `<div class="m${now ? " now" : ""}${o.bye ? " free" : ""} ${side}"><div class="pair">${line(o.a, 0)}${line(o.b, 1)}</div></div>`; };
  function table(B, now) {
    const {R, T} = B, n = R.length, wide = box_.clientWidth >= Math.max(900, n * 2 * 118) && n > 2, col = (r, l, side) => `<div class="col ${side}${r ? "" : " first"}"><h3>${title(r, R)}</h3><div class="ms">${l.map(o => match(o, now && now.k === o.k, side)).join("")}</div></div>`, F = R[n - 1][0];
    const mid = `<div class="col final${n > 1 ? "" : " only"}"><h3>결승</h3><div class="ms"><div class="cupic"><canvas width="16" height="16" data-cup></canvas></div>${match(F, now && now.k === F.k, "f")}${T ? `<div class="th"><h3>3·4위전</h3>${match(T, now && now.k === "3", "f")}</div>` : ""}</div></div>`;
    const cut = r => R[r].length / 2; return `<div class="tree${wide ? " wide" : ""} s${C.made.slots.length}">${wide ? R.slice(0, -1).map((l, r) => col(r, l.slice(0, cut(r)), "L")).join("") + mid + R.slice(0, -1).map((l, r) => col(r, l.slice(cut(r)), "R")).reverse().join("") : R.slice(0, -1).map((l, r) => col(r, l, "L")).join("") + mid}</div>`;
  }
  function board() {
    const B = rounds(), all = queue(B), w = wait(B), done = all.filter(o => o.w != null).length, now = w[C.skip % Math.max(1, w.length)], M = C.made, d = now && gameOf(now), a = now && now.a, b = now && now.b; let top;
    if (now) top = `<section class="vs"><p class="rd">${title(now.r, B.R)}${now.r >= 0 && B.R[now.r].length > 1 ? ` ${now.i + 1}번째 경기` : ""} · 모두 ${all.length}경기 가운데 ${done}경기 끝남</p><div class="duel"><button type="button" class="who a" data-m="${now.k}" data-w="0"><b>${E(name(a))}</b>${tag(a)}<i>이겼어요</i></button><span class="v">VS</span><button type="button" class="who b" data-m="${now.k}" data-w="1"><b>${E(name(b))}</b>${tag(b)}<i>이겼어요</i></button></div><div class="row mid">${d ? `<button type="button" class="btn main" data-c="play">${d.name} 하러 가기</button>` : ""}${d && C.game === "any" ? '<button type="button" class="btn" data-c="reroll">게임 다시 뽑기</button>' : ""}${w.length > 1 ? '<button type="button" class="btn" data-c="skip">다른 경기 먼저</button>' : ""}</div></section>`;
    else { const th = B.T && B.T.who; top = `<section class="vs champ"><canvas width="16" height="16" data-cup></canvas><p class="rd">우승</p><h2>${E(name(B.champ))}</h2>${tag(B.champ)}<p class="rest">준우승 ${E(name(B.second))}${th != null ? ` · 3위 ${E(name(th))}` : ""}</p><div class="row mid"><button type="button" class="btn main" data-c="cheer">축하 다시 보기</button></div></section>`; }
    return `${top}<div class="scroll">${table(B, now)}</div><p class="note lite">대진표에서 이긴 쪽 이름을 눌러도 돼요. 한 번 더 누르면 취소돼요.</p><div class="row"><button type="button" class="btn sm" data-c="undo"${M.log.length ? "" : " disabled"}>방금 결과 되돌리기</button><button type="button" class="btn sm" data-c="edit">명단과 게임 바꾸기</button><button type="button" class="btn sm" data-c="again">다시 섞기</button><button type="button" class="link" data-c="wipe">${wipeText()}</button></div>`;
  }
  function render() {
    box_ = box_ || $("#cupBox"); const show = C.made && !edit; box_.className = show ? "live" : ""; const sc = box_.querySelector(".scroll"), x = sc ? sc.scrollLeft : null; box_.innerHTML = show ? board() : setup();
    if (!show) { $("#cupRaw").value = C.raw; count(); } else { const s = box_.querySelector(".scroll"); if (x != null) s.scrollLeft = x; } box_.querySelectorAll("canvas[data-cup]").forEach(c => c.getContext("2d").drawImage(SPR.cup, 0, 0));
  }
  /* 우승 축하: 색종이가 내리는 큰 화면 */
  function cheer() {
    const B = rounds(); if (B.champ == null) return; const o = $("#cupWin"), th = B.T && B.T.who; o.innerHTML = `<canvas class="conf"></canvas><div class="in" role="dialog" aria-label="우승 축하"><canvas width="16" height="16" class="pic"></canvas><p>축하합니다!</p><h2>${E(name(B.champ))}</h2>${tag(B.champ)}<p class="rest">준우승 ${E(name(B.second))}${th != null ? ` · 3위 ${E(name(th))}` : ""}</p><button type="button" class="btn main" data-c="close">대진표 보기</button></div>`; o.hidden = false; o.querySelector(".pic").getContext("2d").drawImage(SPR.cup, 0, 0); o.querySelector("button").focus({preventScroll: true}); sfx.fan(); [0, 1, 2].forEach(i => setTimeout(() => sfx.star(i), 900 + i * 220)); if (RM) return;
    const c = o.querySelector(".conf"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight; const P = Array.from({length: 150}, () => ({x: rnd(0, c.width), y: rnd(-c.height, 0), v: rnd(120, 320), s: rnd(8, 18), c: pick(["#ff5a4e", "#ffd23f", "#25c9ba", "#2f7de1", "#9a72e0", "#fff8e7"]), p: rnd(0, 6)})); let l = performance.now(), t = 0; const go = n => { if (o.hidden || !c.isConnected) return; const dt = Math.min(.05, (n - l) / 1000); l = n; t += dt; x.clearRect(0, 0, c.width, c.height); let live = 0; for (const q of P) { q.y += q.v * dt; if (q.y > c.height && t < 7) q.y = -20; if (q.y < c.height) live++; x.fillStyle = q.c; x.fillRect(q.x + Math.sin(t * 2 + q.p) * 30, q.y, q.s, Math.abs(Math.cos(t * 5 + q.p)) * q.s + 2); } if (live) requestAnimationFrame(go); }; requestAnimationFrame(go);
  }
  /* 이긴 쪽을 적고, 방금 우승이 정해졌으면 축하한다 */
  function record(k, w) { const was = wait(rounds()).length; set(k, w); const B = rounds(); sfx.good(); if (was && !wait(B).length && B.champ != null) party = true; }
  function open() { edit = edit && !!C.made; render(); if (party) { party = false; cheer(); } }

  function click(e) {
    const m = e.target.closest("[data-m]"); if (m) { record(m.dataset.m, +m.dataset.w); render(); if (party) { party = false; cheer(); } return; } const b = e.target.closest("[data-c]"); if (!b) return; const k = b.dataset.c;
    if (k === "solo" || k === "team") { C.mode = k; keep(); render(); } else if (k === "fill") { const n = clamp(Math.round(+$("#cupNum").value) || 24, 2, 64); C.raw = Array.from({length: n}, (_, i) => `${i + 1}번`).join("\n"); keep(); render(); }
    else if (k === "make") { const n = names(C.raw).length; if (n < 2) $("#cupErr").textContent = "이름을 두 개 이상 넣어 주세요."; else if (!splitOn() && n > MAX) $("#cupErr").textContent = `${MAX}명까지 할 수 있어요. 모둠전으로 바꾸거나 명단을 줄여 주세요.`; else if (C.made && C.made.log.length && !(b.dataset.sure > Date.now())) { b.dataset.sure = Date.now() + 4000; b.textContent = "한 번 더 누르면 결과가 지워져요"; } else { make(); sfx.great(); render(); scrollTo(0, 0); } }
    else if (k === "edit") { edit = true; render(); scrollTo(0, 0); } else if (k === "back") { edit = false; render(); }
    else if (k === "again" ) { if (C.made.log.length && !(b.dataset.sure > Date.now())) { b.dataset.sure = Date.now() + 4000; b.textContent = "한 번 더 누르면 결과가 지워져요"; return; } make(C.made.ents); sfx.great(); render(); scrollTo(0, 0); }
    else if (k === "undo") { undo(); render(); } else if (k === "skip") { C.skip++; render(); } else if (k === "reroll") { const w = wait(rounds()), o = w[C.skip % w.length], old = C.made.games[o.k]; C.made.games[o.k] = pick(duos().filter(d => d.id !== old)).id; keep(); render(); }
    else if (k === "play") { const w = wait(rounds()), o = w[C.skip % w.length], d = gameOf(o); sent = {k: o.k, id: d.id, a: name(o.a), b: name(o.b)}; location.hash = d.id; } else if (k === "cheer") cheer(); else if (k === "close") { $("#cupWin").hidden = true; BGM.play("menu"); }
    else if (k === "full") { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => b.hidden = true); } catch (x) { b.hidden = true; } }
    else if (k === "wipe") { if (Date.now() - drop < 4000) { drop = 0; C = fresh(); sent = null; edit = false; try { localStorage.removeItem(KEY_CUP); } catch (x) {} render(); } else { drop = Date.now(); b.textContent = wipeText(); setTimeout(() => { if (b.isConnected && Date.now() - drop >= 4000) b.textContent = wipeText(); }, 4100); } }
  }
  function input(e) { const t = e.target; if (t.id === "cupRaw") C.raw = t.value; else if (t.id === "cupTeams") C.teams = clamp(Math.round(+t.value) || 2, 2, 16); else if (t.name === "cupSplit") { C.split = t.value === "1"; $("#cupTn").hidden = !C.split; } else if (t.id === "cupGame") C.game = t.value; else if (t.id === "cupThird") C.third = t.checked; else return; $("#cupErr").textContent = ""; keep(); count(); }
  const root = $("#cup"); root.addEventListener("click", click); root.addEventListener("input", input); let rw = 0; addEventListener("resize", () => { if (root.hidden || !C.made || edit) return; cancelAnimationFrame(rw); rw = requestAnimationFrame(render); });
  /* shell.js가 쓰는 것: 대진표에서 보낸 경기라면 그 게임의 시작·끝 화면에 이름과 단추를 넣는다 */
  return {open, on: id => sent && sent.id === id && C.made ? sent : null, leave() { sent = null; }, win(w) { if (sent && C.made) { const o = wait(rounds()).find(o => o.k === sent.k); if (o) record(sent.k, w); } sent = null; }};
})();
