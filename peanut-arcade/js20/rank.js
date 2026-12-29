"use strict";
/* ───── 우리 반 순위 (학생 화면) ─────
   이 기기에 남는 것: KEY {c 반 코드, cn 반 이름, n 번호, nick 별명, k 비밀번호, q 아직 못 보낸 기록} */
const RANK = (() => {
  const KEY = "peanut:class", LINK = (/[?&]c=([A-Za-z0-9]{6})(?:&|$)/.exec(location.search) || ["", ""])[1].toUpperCase(), box_ = $("#rkp"); let me = null, last = null, all = false, D = null, seq = 0;
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && RDB.okCode(d.c) && Number.isInteger(d.n) && /^\d{4}$/.test(d.k)) me = {c: d.c, cn: String(d.cn || ""), n: d.n, nick: String(d.nick || ""), k: d.k, q: Array.isArray(d.q) ? d.q.filter(x => x && RDB.slotOk(x.s) && isNum(x.v)).slice(-60) : []}; } catch (e) {}
  const keep = () => { try { me ? localStorage.setItem(KEY, JSON.stringify(me)) : localStorage.removeItem(KEY); } catch (e) {} };
  const auth = (o, m = me) => RDB.patch({[`s/${m.c}/${m.n}`]: {k: m.k, t: RDB.TS}, ...o});

  /* 기록 보내기. 이번 주와 전체 가운데 더 좋아진 것만 쓴다 */
  async function put(m, x) {
    const g = RDB.info(x.s), P = `c/${m.c}/w/${x.w}/${x.s}`, Q = `c/${m.c}/b/${x.s}/${m.n}`, [W, b] = await Promise.all([RDB.get(P), RDB.get(Q)]), now = W && W[m.n], o = {};
    if (!now || RDB.better(g, x.v, now.v)) o[`${P}/${m.n}`] = {v: x.v, f: now && isNum(now.f) ? now.f : x.f ?? x.v, t: RDB.TS}; if (!b || RDB.better(g, x.v, b.v)) o[Q] = {v: x.v, t: RDB.TS};
    if (Object.keys(o).length) await auth(o, m); const L = Object.fromEntries(RDB.ents(W)); if (o[`${P}/${m.n}`]) L[m.n] = {v: x.v, f: x.v, t: Date.now()}; return {g, l: RDB.stand(L, g), n: m.n, v: x.v};
  }
  let busy = Promise.resolve();
  const line = f => busy = busy.then(f, f); // 한 번에 하나씩 보낸다
  /* 못 보낸 것은 모아 두었다가 다음에 함께 보낸다. 같은 게임은 가장 좋은 것과 첫 기록만 */
  function hold(x) { const g = RDB.info(x.s), old = me.q.find(y => y.s === x.s && y.w === x.w); if (!old) me.q.push(x); else { old.f = old.f ?? old.v; if (RDB.better(g, x.v, old.v)) old.v = x.v; } keep(); }
  const flush = () => line(async () => { while (me && me.q.length) { const m = me, x = m.q[0]; await put(m, x); if (me !== m) return; m.q = m.q.filter(y => y !== x); keep(); } });
  function send(s, v) {
    if (!RDB.on || !RDB.slotOk(s) || !isNum(v) || v < 0 || v > 1e7 || !(v > 0 || RDB.info(s).low)) return null; const x = {s, v, w: RDB.week()};
    if (!me) { last = x; return Promise.resolve({join: 1}); }
    const m = me; return line(async () => { try { const r = await put(m, x); flush().catch(() => {}); return r; } catch (e) { if (me === m) { if (e.denied) m.bad = true; hold(x); } return {fail: e.denied ? 2 : 1}; } });
  }
  /* 한 판이 끝난 카드에 쓰는 한 줄 */
  function tell(r) {
    if (r.join) return '<a class="btn rkgo" href="#rank">이 기록을 반 순위에 올리기</a>'; if (r.fail) return r.fail === 2 ? '<p>순위판이 내 번호를 확인하지 못했어요. <a href="#rank">다시 들어가기</a></p>' : "<p>지금은 순위판에 연결할 수 없어요. 기록은 모아 두었다가 다음에 올려요.</p>";
    const i = r.l.findIndex(x => x.n === r.n), x = r.l[i]; if (!x) return ""; const old = r.v !== x.v ? `<p>이번 주 내 최고 기록: ${r.g.fmt(x.v)}</p>` : "", same = r.l.filter(y => y.r === x.r).length > 1, up = [...r.l].reverse().find(y => y.r < x.r), d = up && `바로 앞 ${esc(RDB.who(M(), up.n))}까지 ${r.g.fmt(Math.abs(up.v - x.v))}`, a = '<a class="tolog" href="#rank">반 순위 보기</a>';
    if (r.l.length === 1) return `${old}<p class="rk1">이번 주 우리 반 첫 기록이에요!</p>${a}`; if (x.r === 1) return `${old}<p class="rk1">이번 주 우리 반 ${same ? "공동 " : ""}1등! (${r.l.length}명이 도전)</p>${a}`;
    return `${old}${x.r <= 5 ? `<p class="rk1">이번 주 우리 반 ${same ? "공동 " : ""}${x.r}등</p>` : ""}<p>${d}</p>${a}`;
  }
  const M = () => D && me && D.c === me.c ? D.m : null;
  function paint(p) { const el = $("#rk"); if (!el || !p) return; el.innerHTML = "<p>반 순위를 확인하는 중…</p>"; p.then(async r => { if (r.l && !M()) try { const c = me.c, m = await RDB.get(`c/${c}/m`); D = {...(D || {}), c, m: m || {}}; } catch (e) {} if (el.isConnected) el.innerHTML = tell(r); }); }

  /* 순위 화면 */
  const row = (x, g, m) => `<li class="${me && x.n === me.n ? "me" : ""}"><b class="rkno n${x.r}">${x.r}</b><span>${esc(RDB.who(m, x.n))}</span><b>${g.fmt(x.v)}</b></li>`;
  function list({g, l}, m, k, open) { const top = l.slice(0, k), mine = l.find(x => x.n === me.n), rest = l.length - top.length; return `<section class="rkg${open ? " big" : ""}"><div class="rkh"><canvas width="288" height="168" ${GAMES.some(d => d.id === g.id) ? `data-i="${g.id}"` : "hidden"} aria-hidden="true"></canvas><div><h3>${g.name}</h3>${g.label ? `<p>${g.label}</p>` : ""}</div><a class="btn sm main2" href="${go(g)}">도전</a></div>${l.length ? `<ol>${top.map(x => row(x, g, m)).join("")}${mine && !top.includes(mine) ? `<li class="gap" aria-hidden="true">⋯</li>${row(mine, g, m)}` : ""}</ol>` : "<p>아직 아무도 안 했어요. 첫 기록을 세워 보세요!</p>"}${rest > 0 ? `<button class="link" type="button" data-more="${g.slot}">${l.length}명 모두 보기</button>` : ""}</section>`; }
  const go = g => GAMES.some(d => d.id === g.id) ? g.href.replace(/^\w+\.html/, "") : g.href;
  function form(msg = "") {
    const f = me || {}; box_.innerHTML = `<h2>우리 반에 들어가기</h2><p>게임이 끝날 때마다 기록이 반 순위판에 저절로 올라가요.</p><form id="rkf" autocomplete="off"><label>반 코드 <small>선생님이 알려 주는 여섯 글자</small><input name="c" maxlength="6" autocapitalize="characters" spellcheck="false" required value="${esc(LINK || f.c || "")}"></label><label>내 번호<input name="n" type="number" inputmode="numeric" min="1" max="40" required value="${me ? f.n : ""}"></label><label>별명 <small>여덟 글자까지, 이름은 쓰지 않아요. 비워도 돼요</small><input name="nick" maxlength="8"></label><label>비밀번호 숫자 네 개 <small>다른 기기에서 들어올 때 써요. 집이나 휴대폰 비밀번호는 쓰지 마세요</small><input name="k" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required></label><p class="rkm" role="alert">${msg}</p><button class="btn main">들어가기</button></form>`;
    $("#rkf").onsubmit = async e => {
      e.preventDefault(); const F = e.target, say = s => { F.querySelector(".rkm").textContent = s; }, v = k => F.elements[k].value.trim(), m = {c: v("c").toUpperCase(), cn: "", n: +v("n"), nick: v("nick").replace(/\s+/g, " "), k: v("k"), q: []}, b = F.querySelector(".main");
      if (!RDB.okCode(m.c)) { say("반 코드는 영어와 숫자 여섯 글자예요."); return; } if (!(Number.isInteger(m.n) && m.n > 0 && m.n < 41)) { say("번호는 1부터 40까지 쓸 수 있어요."); return; } if (!/^\d{4}$/.test(m.k)) { say("비밀번호는 숫자 네 개로 써 주세요."); return; }
      b.disabled = true; say("들어가는 중이에요…");
      try {
        const [i, old] = await Promise.all([RDB.get(`c/${m.c}/i`), RDB.get(`c/${m.c}/m/${m.n}`)]); if (!i) { say("그런 반 코드가 없어요. 한 글자씩 다시 살펴보세요."); return; }
        m.cn = String(i.n || ""); if (!i.nick) m.nick = ""; else if (!m.nick && old && typeof old.n === "string") m.nick = old.n; await auth({[`c/${m.c}/m/${m.n}`]: {n: m.nick}}, m);
        if (me && me.c === m.c && me.n === m.n) m.q = me.q; me = m; D = null; if (last) { me.q.push(last); last = null; } keep(); try { await flush(); } catch (x) {} open();
      } catch (x) { say(x.denied ? `${m.n}번은 이미 쓰고 있고, 비밀번호가 달라요. 내 번호가 맞다면 선생님께 말해 주세요.` : "인터넷에 연결되지 않았어요. 잠시 뒤에 다시 눌러 주세요."); } finally { b.disabled = false; }
    };
  }
  function view() {
    const {i, m, w, p, b} = D, pk = i.pick && RDB.info(i.pick), L = RDB.lists(all ? b : w).filter(x => all || !pk || x.g.slot !== pk.slot), G = RDB.grow(w, p), B = RDB.busy(w), low = s => `<p class="rknone">${s}</p>`; m[me.n] = m[me.n] || {n: me.nick};
    const pl = pk && {g: pk, l: RDB.stand((w || {})[pk.slot], pk)};
    box_.innerHTML = `<div class="rktop"><div><h2>${esc(i.n)}</h2><p>나는 <b>${esc(RDB.who(m, me.n))}</b> · 이번 주 ${RDB.span()}</p></div><button class="btn sm" type="button" data-out>다른 친구로 바꾸기</button></div>${pl ? `<div class="rkpick"><h2>이번 주 도전 게임</h2>${list(pl, m, 5, 1)}</div>` : ""}
      <div class="rkduo"><section><h2>쑥쑥 오른 친구</h2><p>처음보다 기록이 많이 좋아졌어요.</p>${G.length ? `<ol>${G.slice(0, 5).map(x => `<li class="${x.n === me.n ? "me" : ""}"><span>${esc(RDB.who(m, x.n))}</span><b>${x.g.name}<br>${x.g.fmt(x.a)} → ${x.g.fmt(x.v)}</b></li>`).join("")}</ol>` : low("같은 게임을 두 번 넘게 하면 여기에 나올 수 있어요.")}</section><section><h2>도전왕</h2><p>이번 주에 여러 게임을 해 봤어요.</p>${B.length ? `<ol>${B.slice(0, 5).map(x => `<li class="${x.n === me.n ? "me" : ""}"><span>${esc(RDB.who(m, x.n))}</span><b>게임 ${x.k}가지</b></li>`).join("")}</ol>` : low("서로 다른 게임을 두 가지 넘게 해 보세요.")}</section></div>
      <div class="rkt" role="group" aria-label="기간"><button class="btn sm" type="button" data-all="0" aria-pressed="${!all}">이번 주</button><button class="btn sm" type="button" data-all="1" aria-pressed="${all}">지금까지</button></div>${L.length ? `<div class="rkgs">${L.map(x => list(x, m, 3)).join("")}</div>` : low(pl && pl.l.length && !all ? "다른 게임에도 도전해 보세요!" : "아직 기록이 없어요. 게임 한 판 하고 오면 첫 기록이 돼요!")}`;
    box_.querySelectorAll("canvas[data-i]").forEach(c => { const x = c.getContext("2d"); x.setTransform(3, 0, 0, 3, 0, 0); GAMES.find(d => d.id === c.dataset.i).icon(x); });
  }
  async function open() {
    if (!RDB.on) { box_.innerHTML = "<p>여기에서는 반 순위를 쓸 수 없어요.</p>"; return; } if (!me || LINK && LINK !== me.c && !sessionStorage.getItem("rkseen")) { try { sessionStorage.setItem("rkseen", 1); } catch (e) {} form(); return; }
    const c = me.c, my = ++seq; box_.innerHTML = "<p>반 순위를 가져오는 중이에요…</p>"; await flush().catch(e => { if (e.denied && me) me.bad = true; });
    try { const [i, m, w, p, b] = await Promise.all(["i", "m", "w/" + RDB.week(), "w/" + RDB.week(1), "b"].map(x => RDB.get(`c/${c}/${x}`))); if (my !== seq || !me || me.c !== c) return; if (!i) { me = null; keep(); form("반이 없어졌어요. 새 반 코드를 넣어 주세요."); return; } if (me.bad) { form("순위판이 내 번호를 확인하지 못했어요. 비밀번호를 다시 넣어 주세요. 모아 둔 기록은 들어간 다음에 올라가요."); return; } D = {c, i, m: Object.fromEntries(RDB.ents(m)), w, p, b}; view(); } catch (e) { if (my === seq) box_.innerHTML = '<p>인터넷에 연결되지 않았어요.</p><button class="btn main" type="button" data-again>다시 해 보기</button>'; }
  }
  let sure = 0;
  box_.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.all) { all = b.dataset.all === "1"; view(); const n = box_.querySelector(`[data-all="${+all}"]`); if (n) n.focus({preventScroll: true}); } else if (b.dataset.more) { const g = RDB.info(b.dataset.more), s = b.closest(".rkg"), pick = s.classList.contains("big"), l = RDB.stand(((all && !pick ? D.b : D.w) || {})[g.slot], g); s.querySelector("ol").innerHTML = l.map(x => row(x, g, D.m)).join(""); b.remove(); } else if ("again" in b.dataset) open();
    else if ("out" in b.dataset) { if (Date.now() - sure < 4000) { me = null; D = null; keep(); sure = 0; form(); } else { sure = Date.now(); b.textContent = "한 번 더 누르면 나가요"; setTimeout(() => { if (b.isConnected) b.textContent = "다른 친구로 바꾸기"; }, 4000); } }
  });
  if (RDB.on) {
    document.querySelectorAll("[data-rank]").forEach(x => x.hidden = false); if (me && me.q.length) setTimeout(() => flush().catch(() => {}), 3000); addEventListener("online", () => flush().catch(() => {}));
    if (LINK && (!me || me.c !== LINK) && !location.hash) location.replace("#rank");
  }
  /* 새 주소에서는 두 사이트가 나란히 있다 */
  if (RDB.home) { const t = $("#moved"); if (t) t.innerHTML = t.innerHTML.replace(/https:\/\/claude\.ai\/artifact\/\w+/, "study.html"); }
  return {get on() { return RDB.on; }, send, paint, open};
})();
