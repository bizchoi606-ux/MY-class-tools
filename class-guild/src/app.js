/* ───────── 화면 ───────── */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = null, view = 'home', token = '', busy = false, title = { cls: '우리 반 모험가 길드', hello: '' }, picked = new Set(), giftForm = { text: '', stat: '지혜', xp: 10, gold: 5 };
const keep = { get() { try { return sessionStorage.getItem('guild') || ''; } catch (e) { return ''; } }, set(v) { try { v ? sessionStorage.setItem('guild', v) : sessionStorage.removeItem('guild'); } catch (e) { } } };

/* 서버 요청: 같은 요청 번호로 한 번만 다시 시도하므로 두 번 처리되지 않습니다 */
function send(req) {
  return new Promise((ok, no) => {
    if (window.DEMO_API) setTimeout(() => ok(JSON.parse(window.DEMO_API(req))), 90);
    else if (window.google && google.script) google.script.run.withSuccessHandler(r => ok(JSON.parse(r))).withFailureHandler(no).api(req);
    else no(Error('구글 Apps Script로 배포한 주소에서 열어야 합니다.'));
  });
}
async function call(a, d = {}) {
  const req = JSON.stringify({ a, t: token, d, r: Date.now().toString(36) + Math.random().toString(36).slice(2, 10) });
  let r; try { r = await send(req); } catch (e) { await new Promise(f => setTimeout(f, 1500)); r = await send(req); }
  if (!r.ok) { if (r.login) { token = ''; keep.set(''); S = null; render(); } throw Error(r.msg); }
  return r.data;
}
async function act(a, d, done) {
  if (busy) return false; busy = true; document.body.classList.add('busy');
  try {
    const r = await call(a, d); if (r && r.state) S = r.state;
    render(); if (done) toast(typeof done === 'function' ? done(r && r.info || {}) : done); rewards(); return r || true;
  } catch (e) { toast(e.message); return false; } finally { busy = false; document.body.classList.remove('busy'); }
}
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3600); }

/* 도트 그림을 HTML에 끼워 넣기 */
let REG = []; function spr(cv, k = 2, cls = '') { REG.push(cv); return `<canvas data-i="${REG.length - 1}" class="${cls}" width="${cv.width}" height="${cv.height}" style="width:${cv.width * k}px" aria-hidden="true"></canvas>`; }
function paint(root = document) { $$('canvas[data-i]', root).forEach(c => { c.getContext('2d').drawImage(REG[c.dataset.i], 0, 0); c.removeAttribute('data-i'); }); }
const ic = (id, k = 2) => spr(icon(id), k);
const RANKS = [[40, '전설의'], [25, '명예'], [10, '정식'], [1, '견습']];
const rank = lv => RANKS.find(r => lv >= r[0])[1];
const WEEK = '일월화수목금토'; const utc = d => { const p = d.split('-'); return Date.UTC(p[0], p[1] - 1, p[2]); };
const dow = d => new Date(utc(d)).getUTCDay(), md = d => { const p = d.split('-'); return `${+p[1]}월 ${+p[2]}일(${WEEK[dow(d)]})`; }, gap = d => Math.round((utc(d) - utc(S.today)) / 864e5);
const gain = (xp, gold) => `<span class="gain"><span>${ic('힘')}${+xp} 경험치</span><span>${ic('골드')}${+gold} 골드</span></span>`;
const jo = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); };
const empty = t => `<p class="empty">${t}</p>`;
const boss = () => S.bosses.find(b => b.상태 === '전투') || S.bosses.find(b => b.상태 === '격파');
const live = u => /^https:\/\/[^\s"'<>]+$/.test(u);

const TABS = {
  S: [['home', '마을'], ['notice', '알림장'], ['wall', '담벼락'], ['quest', '퀘스트'], ['learn', '배움'], ['shop', '상점'], ['bank', '은행'], ['boss', '보스'], ['voice', '의견함'], ['plan', '일정'], ['me', '내 방']],
  T: [['inbox', '확인함'], ['gift', '보상 주기'], ['learn', '배움'], ['voice', '의견함'], ['tools', '교실 도구'], ['notice', '알림장'], ['wall', '담벼락'], ['plan', '일정·시간표'], ['quest', '퀘스트'], ['shop', '상점'], ['bank', '은행·물가'], ['boss', '보스'], ['people', '모험가'], ['setup', '설정·기록']]
};
const SPOTS = [['home', 26, '내 방', 'me', 'people'], ['notice', 122, '알림장', 'notice', 'notice'], ['lib', 204, '배움', 'learn', 'learn'], ['clock', 304, '일정', 'plan', 'plan'], ['hall', 372, '퀘스트', 'quest', 'inbox'], ['shop', 494, '상점', 'shop', 'shop'], ['bank', 592, '은행', 'bank', 'bank'], ['gate', 696, '보스', 'boss', 'boss'], ['wall', 884, '담벼락', 'wall', 'wall']];

const waits = k => !S || S.who !== 'T' ? 0 : k === 'inbox' ? S.asks.length + S.coupons.length : k === 'learn' ? S.learn.filter(r => r.상태 === '대기').length : k === 'voice' ? S.voices.filter(v => v.상태 === '새 의견').length : k === 'wall' ? S.walls.reduce((a, w) => a + w.대기, 0) : 0;

const hasMenu = k => S.menu.includes(k), tabs = () => TABS[S.who].filter(([k]) => !S.menus.some(m => m[0] === k) || hasMenu(k));
function render() {
  REG = []; const T = S && S.who === 'T'; if (S) title = S;
  $('#cls').innerHTML = `${esc(title.cls)}${title.hello ? `<small>${esc(title.hello)}</small>` : ''}`;
  $('#login').hidden = !!S; $('#main').hidden = !S; Town.sync();
  if (!S) { wall = null; shots.clear(); return; }
  const made = T || S.me.nick; if (!T && !made) view = 'create'; else if (view === 'create' || !tabs().some(t => t[0] === view)) view = T ? 'inbox' : 'home';
  $('#hud').hidden = !made; $('nav').hidden = !made;
  const m = S.me;
  $('#hud').innerHTML = T ? `<div class="who"><b>길드 마스터 (선생님)</b><p class="mut">이번 주 ${+S.weekCount}명이 모험했습니다. 전체 ${+S.total}명</p></div><div class="acts"><button data-a="reload" class="sm">새로고침</button><button data-a="full" class="sm">전체 화면</button><button data-a="out" class="sm">나가기</button></div>`
    : made ? `<div class="face">${spr(heroCv(m), 2)}</div><div class="who"><b>${esc(m.nick)}</b> <span class="tag">${rank(m.lv.lv)} ${esc(m.job)}</span><div class="xp"><span>Lv.${m.lv.lv}</span><div class="bar"><i style="width:${m.lv.cur / m.lv.need * 100}%"></i></div><span>${m.lv.lv >= S.maxLv ? '최고 레벨' : m.lv.cur + '/' + m.lv.need}</span></div></div><span class="coin">${ic('골드', 3)}${+m.gold}</span><div class="acts"><button data-a="reload" class="sm">새로고침</button><button data-a="out" class="sm">나가기</button></div>` : '';
  $('nav').className = S.who; $('nav').style.setProperty('--n', tabs().length > 10 ? 7 : tabs().length); $('nav').innerHTML = tabs().map(([k, n]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}" ${k === view ? 'aria-current="page"' : ''}>${n}${waits(k) ? `<i>${waits(k)}</i>` : ''}</button>`).join('');
  $('#view').innerHTML = (T ? VT : VS)[view](); paint(); ifRun(); wallUp();
}
function go(v) { view = v; if (v === 'wall') wall = null; if (S.who === 'S' || v !== 'gift') picked.clear(); render(); const n = $('nav button.on'); if (n) n.parentNode.scrollLeft = n.offsetLeft - 80; }

/* 공용 조각 */
const noticeRow = (n, T) => `<div class="row"><div class="t"><p><span class="tag ${esc(n.종류)}">${esc(n.종류)}</span> <span class="mut">${md(n.날짜)}${n.고정 ? ' · 고정' : ''}</span></p><h3>${esc(n.제목)}</h3><p class="pre">${esc(n.내용)}</p></div>${T ? '' : `<button class="sm chk ${n.ok ? 'on' : ''}" aria-pressed="${n.ok}" data-a="check" data-id="${esc(n.ID)}">${n.ok ? '✓ 확인함' : '확인'}</button>`}${T ? `<div class="acts"><button class="sm" data-a="seenBy" data-id="${esc(n.ID)}">확인 ${n.done.length}명</button><button class="sm" data-a="fNotice" data-id="${esc(n.ID)}">고치기</button><button class="sm" data-a="del" data-t="알림장" data-id="${esc(n.ID)}">지우기</button></div>` : ''}</div>`;
const eventRow = (e, T) => { const d = gap(e.날짜); return `<div class="row"><span class="day">${d ? 'D-' + d : '오늘'}</span><div class="t"><h3>${esc(e.제목)}</h3><p class="mut">${md(e.날짜)}</p></div>${T ? `<div class="acts"><button class="sm" data-a="del" data-t="일정" data-id="${esc(e.ID)}">지우기</button></div>` : ''}</div>`; };
function timetable(edit) {
  const t = S.timetable, n = edit ? 6 : Math.max(0, ...t.map((r, i) => r.some(Boolean) ? i + 1 : 0)), w = dow(S.today);
  if (!n) return empty('아직 시간표가 없습니다.');
  return `<table><tr><th></th>${[1, 2, 3, 4, 5].map(d => `<th class="${d === w ? 'now' : ''}">${WEEK[d]}</th>`).join('')}</tr>${Array.from({ length: n }, (_, i) => `<tr><th>${i + 1}</th>${[0, 1, 2, 3, 4].map(j => `<td class="${j + 1 === w ? 'now' : ''}">${edit ? `<input id="tt${i}${j}" maxlength="8" aria-label="${WEEK[j + 1]}요일 ${i + 1}교시" value="${esc((t[i] || [])[j])}">` : esc((t[i] || [])[j])}</td>`).join('')}</tr>`).join('')}</table>`;
}
function battle(T) {
  const b = boss(), done = S.bosses.filter(x => ['격파', '보상완료'].includes(x.상태) && x !== b), wait = S.bosses.filter(x => x.상태 === '대기');
  const crew = (S.me ? [S.me] : []).concat(S.mates).slice(0, 14);
  return `<div class="box">${b ? `<div class="head"><h2>${b.상태 === '격파' ? esc(jo(b.이름, '을', '를')) + ' 물리쳤습니다' : esc(b.이름)}</h2><span class="tag">학급 공동 보상: ${esc(b.보상)}</span></div><p style="margin-bottom:12px">${esc(b.설명)}</p>
    <div class="arena"><div class="party">${crew.map(m => spr(heroCv(m), 2)).join('')}</div>${b.상태 === '전투' ? spr(bossCv(b.그림), innerWidth < 600 ? 2 : 3.5, 'boss') : `<h2 style="color:#fff;align-self:center;font-size:32px">승리!</h2>${spr(bossCv(b.그림), 2, 'down')}`}</div>
    <div class="head" style="margin:14px 0 6px"><h3>남은 체력</h3><span class="px">${+b.남은체력} / ${+b.체력}</span></div><div class="bar hp" role="img" aria-label="보스 체력 ${Math.round(b.남은체력 / b.체력 * 100)}퍼센트"><i style="width:${b.남은체력 / b.체력 * 100}%"></i></div>
    <p style="margin-top:12px">퀘스트로 얻은 경험치만큼 보스의 체력이 줄어듭니다. 이번 주에는 <b>${+S.weekCount}명</b>이 힘을 보탰습니다.</p>${T ? `<div class="acts" style="margin-top:12px">${b.상태 === '격파' ? `<button class="go" data-a="paid" data-id="${esc(b.ID)}">보상을 모두 주었습니다</button>` : ''}<button data-a="fPrize" data-id="${esc(b.ID)}">보상 바꾸기</button></div>` : ''}`
    : `<h2>성문 밖이 조용합니다</h2><p>다음 보스가 나타날 때까지 힘을 모으고 있습니다. 모은 힘: <b>${+S.power}</b></p>`}</div>
  ${T && wait.length ? `<div class="box"><h2>다음 보스</h2><p class="mut">권장 체력은 학생 1명당 500입니다. 약 3주 동안 함께 도전하는 양입니다.</p>${wait.map(x => `<div class="row">${spr(bossCv(x.그림), 1)}<div class="t"><h3>${esc(x.이름)}</h3><p>${esc(x.설명)}</p><p class="mut">보상: ${esc(x.보상)}</p></div><div class="acts"><button class="sm" data-a="fBoss" data-id="${esc(x.ID)}" ${S.bosses.some(y => y.상태 === '전투') ? 'disabled' : ''}>전투 시작</button></div></div>`).join('')}</div>` : ''}
  <div class="box"><h2 style="margin-bottom:12px">함께 물리친 보스</h2>${done.length ? `<div class="trophy">${done.map(x => `<div>${spr(bossCv(x.그림), 1.5)}<h3>${esc(x.이름)}</h3><p class="mut">${md(x.처리)}</p></div>`).join('')}</div>` : empty('첫 승리를 기다리고 있습니다.')}</div>`;
}

/* ───────── 현황, 자료실, 투자, 배지 ───────── */
const dtag = () => { const d = S.dday; if (!d.date || !d.name) return ''; const n = gap(d.date); return n < 0 ? '' : `<span class="chip">${esc(d.name)}까지 <b>${n ? 'D-' + n : '오늘'}</b></span>`; };
const guildBox = () => { const g = S.guild; return `<div class="box board"><div class="head"><h2>우리 반 현황</h2><div class="chips"><span class="chip">오늘 모은 골드 <b>${+g.today}</b></span></div></div><div class="tiles">${[['우리 반 전체 골드', g.asset, hasMenu('bank') ? '주머니, 저금, 투자를 합친 값' : '모두의 골드를 합친 값'], ['이번 주 퀘스트', g.quests, '함께 완수한 횟수'], ...(hasMenu('learn') ? [['이번 주 배움', g.learn, '확인받은 기록 수'], ['이번 주 응원', g.cheer, '서로에게 보낸 응원']] : [])].map(([a, b, c]) => `<div><span>${a}</span><b>${(+b).toLocaleString()}</b><small>${c}</small></div>`).join('')}</div></div>`; };
const starBox = () => !S.stars.length ? '' : `<div class="box stars"><div><h2>이번 주 빛나는 모험가</h2><p>지난주에 <b>스스로 가장 많이 성장한</b> 모험가입니다.${S.stars.some(x => x.mine) ? ' 축하합니다!' : ''}</p></div><div class="shine">${S.stars.map(x => `<div>${spr(heroCv(x.by), 2)}<b>${mark(x.by)}${esc(x.by.nick)}</b></div>`).join('')}</div></div>`;
const fileBox = T => `<div class="box" style="margin-top:14px"><div class="head"><h2>자료실</h2>${T ? '<button class="go" data-a="fFile">자료 올리기</button>' : ''}</div>${T ? '<p class="mut">구글 드라이브에 파일을 올리고 [공유 → 링크가 있는 모든 사용자]로 바꾼 뒤 링크를 넣습니다. 이름이 적힌 명단이나 개인정보가 있는 파일은 올리지 않습니다.</p>' : ''}${S.files.map(f => `<div class="row"><span class="kind">${esc(f.종류)}</span><div class="t"><h3>${esc(f.제목)}</h3><p class="mut">${md(f.날짜)}</p></div><div class="acts">${live(f.링크) ? `<a class="btn sm" href="${esc(f.링크)}" target="_blank" rel="noopener">열기</a>` : ''}${T ? `<button class="sm" data-a="fFile" data-id="${esc(f.ID)}">고치기</button><button class="sm" data-a="del" data-t="자료" data-id="${esc(f.ID)}">지우기</button>` : ''}</div></div>`).join('') || empty('올라온 자료가 없습니다.')}</div>`;
const cash = n => n.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
const moneyCard = () => { const m = S.me; return `<div class="money"><div class="by">${spr(heroCv(m), 2)}<div><h3>${esc(m.nick)}</h3><p>${esc(S.cls)}</p></div></div><p>내 전체 골드</p><b class="sum">${(m.gold + m.bank + m.worth).toLocaleString()}</b><div class="split"><span>주머니<b>${+m.gold}</b></span><span>저금<b>${+m.bank}</b></span>${S.invest.on || m.worth ? `<span>투자<b>${+m.worth}</b></span>` : ''}</div></div>`; };
function goalBox() {
  const m = S.me, g = m.goal; if (!g) return `<div class="box"><div class="head"><h2>목표 저축</h2><button class="go" data-a="goal">목표 정하기</button></div><p>갖고 싶은 쿠폰이나 장비를 정하고 차근차근 모아 보세요.</p></div>`;
  const p = Math.min(100, Math.floor(m.bank / g.n * 100));
  return `<div class="box"><div class="head"><h2>목표 저축</h2><button class="sm" data-a="noGoal">${g.d ? '새 목표 준비하기' : '목표 바꾸기'}</button></div><h3>${esc(g.t)}</h3><div class="bar hp" style="margin:8px 0" role="img" aria-label="목표의 ${p}퍼센트"><i class="grow" style="width:${p}%"></i></div><p>${g.d ? '목표를 이루었습니다. 저금을 찾아 원하는 것을 살 수 있습니다.' : `${+g.n}골드 가운데 <b>${+m.bank}골드</b>를 모았습니다. ${g.n - m.bank}골드 남았습니다.`}</p></div>`;
}
function fundCard(q, T) {
  const h = q.hist, now = q.now, was = h.length > 1 ? h[h.length - 2][1] : 0, c = was ? (now / was - 1) * 100 : 0, my = !T && S.me.hold.find(x => x.id === q.id);
  const lo = Math.min(...h.map(p => p[1])), hi = Math.max(...h.map(p => p[1])), X = i => 4 + i * 192 / Math.max(1, h.length - 1), Y = v => hi === lo ? 24 : 44 - (v - lo) / (hi - lo) * 38;
  return `<div class="fund"><h3>${esc(q.name)}</h3>${now > 0 ? `<b class="sum">${cash(now)}</b><p class="${c > 0 ? 'up' : c < 0 ? 'down' : ''}">${was ? (c > 0 ? '▲ ' : c < 0 ? '▼ ' : '') + Math.abs(c).toFixed(2) + '% (지난 기록과 비교)' : '첫 기록'}</p>${h.length > 1 ? `<svg class="spark" viewBox="0 0 200 50" role="img" aria-label="${esc(q.name)} 최근 ${h.length}번의 기록. 가장 낮은 값 ${cash(lo)}, 가장 높은 값 ${cash(hi)}"><polyline points="${h.map((p, i) => X(i) + ',' + Y(p[1])).join(' ')}"/>${h.map((p, i) => `<circle class="hit" cx="${X(i)}" cy="${Y(p[1])}" r="9"><title>${md(p[0])}: ${cash(p[1])}</title></circle>`).join('')}</svg>` : ''}` : empty('시세 준비 중')}
    ${T ? '' : `${my ? `<p>넣은 골드 ${+my.cost} → 지금 <b>${+my.now}</b></p>` : ''}<div class="acts">${S.invest.on ? `<button class="sm go" data-a="put" data-id="${q.id}" ${now > 0 && S.me.gold > 0 ? '' : 'disabled'}>투자하기</button>` : ''}<button class="sm" data-a="pull" data-id="${q.id}" ${my && my.now > 0 ? '' : 'disabled'}>찾기</button></div>`}</div>`;
}
function investBox() {
  const m = S.me; if (!S.invest.on && !m.hold.length) return '';
  const list = S.quotes.length ? S.quotes : m.hold.map(h => ({ id: h.id, name: { kospi: '코스피', nasdaq: '나스닥', sp: 'S&P 500' }[h.id], now: 0, hist: [] }));
  return `<div class="box"><div class="head"><h2>투자 항구</h2><span class="tag">${+m.hold.reduce((a, h) => a + h.cost, 0)} / ${+S.invest.max}골드 투자</span></div><p>실제 주가지수를 따라 값이 바뀝니다. 오르면 더 많이, <b>내리면 넣은 것보다 적게</b> 돌려받습니다. 저금은 줄지 않지만 투자는 줄 수 있습니다.${S.invest.on ? '' : ' 지금은 쉬는 시간이라 찾기만 할 수 있습니다.'}</p><div class="funds">${list.map(q => fundCard(q)).join('')}</div></div>`;
}
const gift = id => (S.gear.find(g => g[5] === id) || [])[2];
/* 꾸미기 장비 한 칸. 성과 장비는 배지를 얻으면 생김 */
const gearCard = ([id, slot, name, price, need, badge]) => {
  const own = S.me.own.includes(id), worn = S.me.gear[slot] === id, lock = badge || S.me.lv.lv < need, b = badge && S.me.badges.find(x => x.id === badge);
  return `<div class="${lock && !own ? 'lock' : ''}">${slot === '동료' ? spr(petCv(id), 4) : spr(heroCv({ ...S.me, gear: { [slot]: id } }), 2)}<div><h3>${name}</h3><p class="mut">${own || !b ? slot : `${esc(b.how)} (${+b.n}/${+b.need})`}</p></div>${own ? `<button class="sm ${worn ? 'on' : ''}" data-a="wear" data-id="${id}">${worn ? '벗기' : '입기'}</button>` : badge ? `<button class="sm" disabled>${ic('자물쇠')}배지 장비</button>` : `<button class="sm" data-a="buyGear" data-id="${id}" ${lock || S.me.gold < price ? 'disabled' : ''}>${lock ? ic('자물쇠') + 'Lv.' + need : ic('골드') + price}</button>`}</div>`;
};
const closet = () => { const list = S.gear.filter(g => S.me.own.includes(g[0]) || g[5]).sort((a, b) => S.me.own.includes(b[0]) - S.me.own.includes(a[0])); return `<div class="box"><div class="head"><h2>옷장</h2>${hasMenu('shop') ? '<button class="go sm" data-v="shop">장비 사러 가기</button>' : ''}</div><p class="mut" style="margin-bottom:12px">상점에서 산 장비와 배지를 얻어 받은 장비가 모입니다. [배지 장비]는 골드로 살 수 없습니다.</p><div class="gear">${list.map(gearCard).join('')}</div></div>`; };
/* 첫 화면: 성과가 무엇으로 이어지는지 한눈에 */
function myBox() {
  const m = S.me, free = S.gear.filter(g => !g[5] && !m.own.includes(g[0]) && m.lv.lv >= g[4]).sort((a, b) => a[3] - b[3]), can = free.filter(g => g[3] <= m.gold).length, want = free.find(g => g[3] > m.gold);
  const b = m.badges.filter(x => !x.day).sort((x, y) => y.n / y.need - x.n / x.need)[0], line = (t, n, max) => `<p style="margin-top:8px">${t}</p><div class="bar"><i style="width:${Math.min(100, n / max * 100)}%"></i></div>`;
  return `<div class="box"><h2>내 모험가</h2><div class="mine">${spr(heroCv(m), 2.4)}<div>${hasMenu('shop') ? (can ? `<p>지금 살 수 있는 장비가 <b>${can}개</b> 있습니다.</p>` : want ? line(`<b>${want[2]}</b>까지 ${want[3] - m.gold}골드`, m.gold, want[3]) : '') : ''}${b ? line(`다음 배지 <b>${esc(b.name)}</b> ${+b.n}/${+b.need}${gift(b.id) ? `<br><span class="mut">선물: ${gift(b.id)}</span>` : ''}`, b.n, b.need) : ''}</div></div><div class="acts" style="margin-top:12px"><button class="go sm" data-v="me">꾸미기</button>${hasMenu('shop') ? '<button class="sm" data-v="shop">상점 가기</button>' : ''}</div></div>`;
}
const payBox = () => `<div class="box"><h2>1인 1역 주급</h2><p style="margin:8px 0 12px">역할이 있는 학생 ${S.students.filter(s => s.on && s.role).length}명에게 같은 금액을 한 번에 줍니다. 한 주에 한 번만 줄 수 있습니다.</p>${S.eco.paid ? '<span class="tag 승인">이번 주 지급 완료</span>' : '<button class="go" data-a="pay">주급 주기</button>'}</div>`;
const menuBox = () => `<div class="box" style="grid-column:1/-1"><h2>메뉴 켜고 끄기</h2><p class="mut" style="margin:6px 0 12px">꺼진 메뉴는 학생과 선생님 화면에서 모두 사라집니다. 한 번에 하나씩, 익숙해진 뒤에 켜는 것이 좋습니다. 기록은 꺼도 지워지지 않습니다.</p><div class="menus">${S.menus.map(([k, n, d, w]) => `<div class="${hasMenu(k) ? 'on' : ''}"><div><h3>${n} <span class="tag">${w}</span></h3><p>${d}</p></div><button class="sm ${hasMenu(k) ? '' : 'go'}" aria-pressed="${hasMenu(k)}" data-a="menu" data-id="${k}">${hasMenu(k) ? '끄기' : '켜기'}</button></div>`).join('')}</div></div>`;
const badgeBox = () => { const b = S.me.badges, got = b.filter(x => x.day).length; return `<div class="box"><div class="head"><h2>배지</h2><span class="tag">${got} / ${b.length}</span></div><p class="mut">얻은 배지를 누르면 별명 옆에 다는 대표 배지가 됩니다.</p><div class="badges">${b.map(x => `<button data-a="badge" data-id="${x.id}" class="${S.me.gear['배지'] === x.id ? 'on' : ''}" aria-pressed="${S.me.gear['배지'] === x.id}" ${x.day ? '' : 'disabled'}>${spr(medalCv(x.id, !!x.day), 2)}<b>${esc(x.name)}</b><small>${x.day ? esc(x.how) : `${esc(x.how)} (${+x.n}/${+x.need})`}${gift(x.id) ? `<br>선물: ${gift(x.id)}` : ''}</small></button>`).join('')}</div></div>`; };
const mark = f => f && f.gear && MEDAL[f.gear['배지']] ? spr(medalCv(f.gear['배지']), 1, 'mini') : '';
function ifBox() {                     // '만약 가격' 연습
  const m = S.market; if (!m.on) return ''; const top = Math.max(m.base * 2, Math.ceil(m.avg / 10) * 10 + 50);
  return `<div class="box" style="margin-bottom:14px"><div class="head"><h2>만약 가격 알아보기</h2><span class="tag">지금 물가 ${+m.idx}</span></div><label>만약 우리 반 주머니에 있는 골드의 평균이 <b id="ifN">${+m.avg}</b>골드라면<input id="ifR" type="range" min="0" max="${top}" step="10" value="${+m.avg}"></label><p id="ifT"></p><p class="mut">연습용 도구입니다. 실제로 살 때는 [지금 가격]만 적용되며, 실제 물가는 월요일마다 10%까지만 움직입니다.</p></div>`;
}
function ifRun() { const e = $('#ifR'); if (!e) return; const m = S.market, v = +e.value, w = Math.min(130, Math.max(80, Math.round(v / m.base * 20) * 5)); $('#ifN').textContent = v; $('#ifT').innerHTML = `기준은 ${+m.base}골드입니다. 물가는 <b>${w}</b> 쪽으로 움직입니다. ${w > 100 ? '골드가 흔해져 같은 쿠폰에 더 많은 골드가 듭니다.' : w < 100 ? '골드가 귀해져 같은 쿠폰을 더 싸게 삽니다.' : '가격이 그대로입니다.'}`; $$('.ifp').forEach(p => { p.textContent = '만약 가격 ' + Math.max(1, Math.round(+p.dataset.p * w / 100)); }); }
document.addEventListener('input', e => { if (e.target.id === 'ifR') ifRun(); });
const roleBox = (T, crew) => { const say = n => (S.roles.find(r => r[0] === n) || ['', ''])[1], by = {}; crew.forEach(m => { (by[m.role] = by[m.role] || []).push(m); });
  return `<div class="box"><div class="head"><h2>1인 1역</h2>${T ? '<button class="sm" data-a="fRoles">하는 일 적기</button>' : ''}</div>${Object.keys(by).map(n => `<div class="row">${spr(picCv(picOf(n)), 2)}<div class="t"><h3>${esc(n)}</h3><p class="mut">${esc(say(n))}</p></div><div class="acts">${by[n].map(m => `<span class="who1">${mark(m)}${esc(m.nick)}</span>`).join('')}</div></div>`).join('') || empty(T ? '[모험가] 화면에서 역할을 정할 수 있습니다.' : '아직 역할을 정하지 않았습니다.')}</div>`; };

/* ───────── 배움 도서관, 은행, 의견함 ───────── */
let shelf = '전체';
const story = r => r.과목 === '이야기';
const learnCard = (r, T) => `<article class="box note"><div class="by">${r.by ? spr(heroCv(r.by), 1.5) : ''}<div><p><span class="tag">${esc(r.과목)}</span> ${T || r.mine ? `<span class="tag ${esc(r.상태 === '확인' ? '승인' : r.상태)}">${{ 대기: '확인 중', 확인: r.나눔 ? '함께 보는 중' : '나만 보는 중', 다시: '다시 써 보기' }[r.상태] || ''}</span>` : ''}</p><p class="mut">${T ? nm(r.no) : r.mine ? '내 기록' : r.by ? mark(r.by) + esc(r.by.nick) : ''} · ${md(r.시각.slice(0, 10))}</p></div></div><h3>${esc(r.제목)}</h3><p class="pre">${esc(r.내용)}</p>${r.답글 ? `<p class="say"><b>선생님</b> ${esc(r.답글)}</p>` : ''}<div class="foot">${
  T ? (r.상태 === '대기' ? `<button class="sm go" data-a="okL" data-id="${esc(r.ID)}">확인</button><button class="sm" data-a="fL" data-ok="1" data-id="${esc(r.ID)}">답글 쓰고 확인</button><button class="sm" data-a="fL" data-id="${esc(r.ID)}">다시 써 보기</button>` : r.상태 === '확인' ? `<span class="mut">응원 ${r.cheer.reduce((a, b) => a + b, 0)}개</span><button class="sm" data-a="hideL" data-id="${esc(r.ID)}">${r.나눔 ? '나눔 끄기' : '나눔 켜기'}</button>` : '')
    : r.mine ? `${r.cheer.map((n, i) => n ? `<span class="tag">${S.cheers[i]} ${n}</span>` : '').join('')}${r.상태 !== '확인' || r.나눔 ? `<button class="sm" data-a="dropL" data-id="${esc(r.ID)}">${r.상태 === '확인' ? '나눔 그만하기' : '지우기'}</button>` : ''}`
      : S.cheers.map((c, i) => `<button class="sm ${r.my === i + 1 ? 'on' : ''}" aria-pressed="${r.my === i + 1}" data-a="cheer" data-id="${esc(r.ID)}" data-k="${i + 1}">${c}${r.cheer[i] ? ' ' + r.cheer[i] : ''}</button>`).join('')}</div></article>`;
const shelves = list => { const all = ['전체', ...Object.keys(S.subjects).filter(k => list.some(r => r.과목 === k))]; if (!all.includes(shelf)) shelf = '전체'; return all.length > 2 ? `<div class="pick">${all.map(k => `<button class="sm ${k === shelf ? 'on' : ''}" aria-pressed="${k === shelf}" data-a="shelf" data-x="${k}">${k}</button>`).join('')}</div>` : ''; };
const onShelf = list => list.filter(r => shelf === '전체' || r.과목 === shelf);
const topicBox = () => S.topic ? `<div class="box topic"><div><p class="px">이번 상상 주제</p><h2>${esc(S.topic)}</h2></div><button class="go sm" data-a="story">이야기 쓰기</button></div>` : '';

/* 물가지수 꺾은선: 한 계열이므로 범례 없이 마지막 값만 적고, 아래에 표를 둡니다 */
function indexChart(h) {
  if (h.length < 2) return empty('다음 주부터 물가의 변화가 그려집니다.');
  const W = 520, H = 170, x = i => 44 + i * (W - 110) / (h.length - 1), y = v => 14 + (130 - v) * (H - 44) / 50, last = h.length - 1;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="최근 ${h.length}주 물가지수. 지금은 ${h[last][1]}입니다.">${[80, 100, 120].map(v => `<line x1="44" x2="${W - 56}" y1="${y(v)}" y2="${y(v)}" class="${v === 100 ? 'base' : ''}"/><text x="36" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<polyline points="${h.map((p, i) => x(i) + ',' + y(p[1])).join(' ')}"/>${h.map((p, i) => `<g><circle cx="${x(i)}" cy="${y(p[1])}" r="${i === last ? 6 : 4}"/><circle class="hit" cx="${x(i)}" cy="${y(p[1])}" r="18"><title>${md(p[0])} 주: ${p[1]}</title></circle></g>`).join('')}<text x="${x(last) + 13}" y="${y(h[last][1]) + 6}" class="now">${h[last][1]}</text><text x="44" y="${H - 6}">${md(h[0][0])}</text><text x="${x(last)}" y="${H - 6}" text-anchor="end">이번 주</text></svg>
    <details><summary>표로 보기</summary><table><tr><th style="width:auto">주</th><th>물가지수</th></tr>${h.map(p => `<tr><td>${md(p[0])}</td><td>${p[1]}</td></tr>`).join('')}</table></details>`;
}
const marketBox = T => { const m = S.market; return m.on ? `<div class="box"><div class="head"><h2>길드 마을 물가</h2><span class="tag">물가지수 ${+m.idx}</span></div>${indexChart(m.hist)}<p style="margin-top:12px">${m.idx > 100 ? '학생들 주머니에 골드가 많아 쿠폰 가격이 올랐습니다. 저금하거나 골드를 쓰면 주머니 골드가 줄어 다음 주 물가가 내려갈 수 있습니다.' : m.idx < 100 ? '학생들 주머니에 골드가 적어 쿠폰 가격이 내렸습니다.' : '물가가 기준과 같습니다.'} ${T ? '' : '물가는 월요일마다 한 번 바뀝니다.'}</p></div>` : T ? `<div class="box"><h2>길드 마을 물가</h2>${empty('물가를 쓰지 않고 있습니다. 쿠폰은 정한 가격 그대로 팔립니다.')}</div>` : ''; };
const voiceRow = (v, T) => `<div class="row"><div class="t"><p><span class="tag ${v.상태 === '반영했어요' ? '승인' : v.상태 === '새 의견' ? '' : '매주'}">${esc(v.상태)}</span> <span class="mut">${T ? nm(v.no) + ' · ' : v.mine ? '내 의견 · ' : ''}${md(v.시각.slice(0, 10))}${v.공개 ? ' · 모두에게 공개' : T || v.mine ? ' · 선생님만 봄' : ''}</span></p><p class="pre">${esc(v.내용)}</p>${v.답글 ? `<p class="say"><b>선생님</b> ${esc(v.답글)}</p>` : ''}</div><div class="acts">${T ? `${v.공개 ? `<span class="tag">공감 ${v.n}</span>` : ''}<button class="sm go" data-a="fVoice" data-id="${esc(v.ID)}">답하기</button><button class="sm" data-a="del" data-t="의견" data-id="${esc(v.ID)}">지우기</button>` : v.공개 ? `<button class="sm ${v.my ? 'on' : ''}" aria-pressed="${v.my}" data-a="agree" data-id="${esc(v.ID)}">공감 ${v.n}</button>` : ''}</div></div>`;

/* ───────── 담벼락: 사진, 글, 링크를 붙이고 바로 아래에 댓글을 답니다 ───────── */
let wall = null, comp = null, wallTouch = 0; const shots = new Map(), words = {};
const PAPER = ['하양', '노랑', '분홍', '하늘', '연두', '보라'];
const wallNo = c => Math.max(0, S.wallColors.indexOf(c)), when = t => t.slice(0, 10) === S.today ? t.slice(11) : md(t.slice(0, 10));
const author = p => { const f = wall.faces[p.by]; return p.by === -1 ? '<b>선생님</b>' : !f ? '<b>떠난 모험가</b>' : `${mark(f)}<b>${S.who === 'T' ? nm(p.no) : esc(f.nick || '모험가')}</b>`; };
const site = u => { const h = u.replace(/^https:\/\/(www\.)?/, '').split(/[\/?#]/)[0]; return ([[/youtu/, '유튜브'], [/drive\.google|docs\.google/, '구글 드라이브'], [/canva/, '캔바'], [/padlet/, '패들렛'], [/naver/, '네이버']].find(x => x[0].test(h)) || [0, h])[1]; };
function wallList(T) {
  return `<div class="head light"><h2>담벼락</h2>${T ? '<button class="go" data-a="fWall">담벼락 만들기</button>' : ''}</div><div class="walls">${S.walls.map(w => `<div class="wcard"><button class="face w${wallNo(w.색)}" data-a="openWall" data-id="${esc(w.ID)}"><i></i><i></i><i></i><span class="t"><b>${esc(w.제목)}</b><small>쪽지 ${+w.수}장${w.최근 ? ' · ' + when(w.최근) : ''}</small></span></button><div class="foot"><p>${esc(w.설명)}</p>${!w.열림 ? '<span class="tag">보기만 가능</span>' : ''}${T && w.대기 ? `<span class="tag 다시">확인할 쪽지 ${+w.대기}장</span>` : ''}${T ? `<div class="acts"><button class="sm" data-a="fWall" data-id="${esc(w.ID)}">고치기</button><button class="sm" data-a="dropWall" data-id="${esc(w.ID)}">지우기</button></div>` : ''}</div></div>`).join('')}</div>${S.walls.length ? '' : `<div class="box">${empty(T ? '첫 담벼락을 만들어 보세요. 예: 모둠 발표 자료, 식물 관찰 사진' : '선생님이 담벼락을 만들면 여기에 나옵니다.')}</div>`}`;
}
function noteCard(p, T) {
  const w = wall, can = T || w.open, src = shots.get(p.photo);
  return `<article class="memo c${+p.color} ${p.st !== '공개' ? 'dim' : ''}" data-post="${esc(p.ID)}">${p.st !== '공개' ? `<p class="tag 다시">${p.st === '대기' ? '선생님 확인 전' : '선생님이 가린 쪽지'}</p>` : ''}${p.photo ? `<button class="shot" data-a="zoom" data-id="${esc(p.photo)}" aria-label="사진 크게 보기"><img data-photo="${esc(p.photo)}" ${src ? `src="${esc(src)}"` : ''} alt="${esc(p.title || '쪽지 사진')}"></button>` : ''}${p.title ? `<h3>${esc(p.title)}</h3>` : ''}${p.text ? `<p class="pre">${esc(p.text)}</p>` : ''}${p.link && live(p.link) ? `<a class="linkto" href="${esc(p.link)}" target="_blank" rel="noopener"><b>${esc(site(p.link))}</b><span>${esc(p.link.replace(/^https:\/\//, ''))}</span></a>` : ''}
    <div class="from"><span>${author(p)} <small>${when(p.at)}</small></span><button class="heart ${p.my ? 'on' : ''}" data-a="heart" data-id="${esc(p.ID)}" aria-pressed="${p.my}" aria-label="좋아요 ${+p.hearts}개" ${can ? '' : 'disabled'}>${p.my ? '♥' : '♡'} ${+p.hearts}</button></div>
    ${p.talk.length ? `<div class="talks">${p.talk.map(c => `<p>${author(c)} ${esc(c.text)}${c.mine || T ? `<button class="x" data-a="dropTalk" data-id="${esc(c.ID)}" aria-label="댓글 지우기">×</button>` : ''}</p>`).join('')}</div>` : ''}
    ${can && (T || w.canTalk) ? `<form class="talk" data-id="${esc(p.ID)}"><input maxlength="200" aria-label="댓글" placeholder="댓글 달기" autocomplete="off" value="${esc(words[p.ID] || '')}"><button class="sm" aria-label="댓글 올리기">올리기</button></form>` : ''}
    ${(p.mine && can) || T ? `<div class="tools">${T && p.st !== '공개' ? `<button data-a="showPost" data-x="1" data-id="${esc(p.ID)}">보이기</button>` : T && !p.mine ? `<button data-a="showPost" data-id="${esc(p.ID)}">가리기</button>` : ''}${p.mine ? `<button data-a="editPost" data-id="${esc(p.ID)}">고치기</button>` : ''}<button data-a="dropPost" data-id="${esc(p.ID)}">지우기</button></div>` : ''}</article>`;
}
function wallView(T) {
  if (!wall) return wallList(T);
  if (!wall.posts) return `<div class="box">${empty('담벼락을 여는 중입니다.')}</div>`;
  const w = wall, can = T || w.open, wide = $('#main').clientWidth || innerWidth, n = Math.max(1, Math.min(4, Math.floor((wide - 40) / 262))), cols = w.cols.length ? w.cols.map((c, i) => [c, w.posts.filter(p => p.col === i)]) : Array.from({ length: n }, (_, i) => ['', w.posts.filter((p, j) => j % n === i)]);
  return `<div class="box wallhead"><button class="sm" data-v="wall">← 목록</button><div class="t"><h2>${esc(w.title)}</h2>${w.desc ? `<p>${esc(w.desc)}</p>` : ''}</div>${can ? '<button class="go" data-a="newPost">+ 붙이기</button>' : '<span class="tag">보기만 가능</span>'}</div>
  <div class="surface w${wallNo(w.color)}"><div class="cols ${w.cols.length ? 'named' : ''}" style="--c:${cols.length}">${cols.map(([c, l], i) => `<section>${c ? `<div class="chead"><h3>${esc(c)}</h3>${can ? `<button class="sm" data-a="newPost" data-x="${i}" aria-label="${esc(c)} 칸에 붙이기">+</button>` : ''}</div>` : ''}${l.map(p => noteCard(p, T)).join('')}</section>`).join('')}</div>${w.posts.length ? '' : `<p class="empty">${can ? '아직 비어 있습니다. [+ 붙이기]를 누르거나 사진을 이곳에 끌어 놓으세요.' : '붙은 쪽지가 없습니다.'}</p>`}</div>${can ? '<button class="go fab" data-a="newPost" aria-label="쪽지 붙이기">+</button>' : ''}`;
}
/* 화면에 보이는 사진부터 몇 장씩 모아 불러옴 */
let want = new Set(), wantT = 0; const spot = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { spot.unobserve(e.target); want.add(e.target.dataset.photo); clearTimeout(wantT); wantT = setTimeout(fetchPics, 50); } }), { rootMargin: '300px' });
async function fetchPics() {
  const ids = [...want].filter(i => !shots.has(i)); want = new Set();
  for (let i = 0; i < ids.length; i += 4) { const part = ids.slice(i, i + 4); let r = {}; try { r = await call('photos', { ids: part }); } catch (e) { }
    part.forEach(id => { if (r[id] && /^data:image\/jpeg;base64,/.test(r[id])) shots.set(id, r[id]); $$('img[data-photo]').filter(m => m.dataset.photo === id).forEach(m => { if (shots.has(id)) m.src = shots.get(id); else { m.alt = '사진을 불러오지 못했습니다. 새로고침해 주세요.'; m.classList.add('bad'); } }); }); }
}
function wallUp() { spot.disconnect(); $$('img[data-photo]:not([src])').forEach(m => spot.observe(m)); }
function wallDraw(r) {
  const side = $('.cols') ? $('.cols').scrollLeft : 0, id = document.activeElement && document.activeElement.closest('form.talk') ? document.activeElement.closest('form.talk').dataset.id : '';
  wall = r; const s = S.walls.find(x => x.ID === r.ID); if (s) { s.수 = r.posts.filter(p => p.st === '공개').length; if (S.who === 'T') s.대기 = r.posts.filter(p => p.st === '대기').length; }
  render(); if ($('.cols')) $('.cols').scrollLeft = side; if (id) { const f = $$('form.talk').find(x => x.dataset.id === id); if (f) $('input', f).focus({ preventScroll: true }); }
}
async function wallDo(job, done) {
  if (busy || !wall) return false; busy = true; wallTouch = Date.now(); document.body.classList.add('busy'); const id = wall.ID;
  try { const r = await job(id) || await call('wall', { id }); if (wall && wall.ID === id && view === 'wall') wallDraw(r); if (done) toast(done); return true; }
  catch (e) { toast(e.message); return false; } finally { busy = false; document.body.classList.remove('busy'); }
}
/* 사진을 가볍게 줄임. 다시 그리는 과정에서 찍은 장소 정보도 사라짐 */
async function shrink(file) {
  let b; try { b = await createImageBitmap(file); } catch (e) { throw Error('열 수 없는 사진입니다. JPG나 PNG로 바꾸어 올려 주세요.'); }
  const c = document.createElement('canvas'), x = c.getContext('2d');
  for (const side of [1280, 1024, 800, 600, 400]) { const k = Math.min(1, side / Math.max(b.width, b.height)); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    for (const q of [.8, .65, .5]) { const d = c.toDataURL('image/jpeg', q); if (d.length < 134000) return d; } }
  throw Error('사진이 너무 복잡합니다. 다른 사진을 골라 주세요.');
}
async function takeFile(f) {
  if (!f) return; if (!/^image\//.test(f.type)) return toast('사진만 바로 올릴 수 있습니다. 한글이나 PDF는 구글 드라이브에 올리고 링크를 붙여 주세요.');
  try { const d = await shrink(f); if (!comp) compose({}); comp.photo = d; showPic(); } catch (e) { toast(e.message); }
}
function showPic() { const d = $('#drop'); if (!d) return; const src = comp.photo === undefined ? shots.get(comp.old) : comp.photo; $('img', d).hidden = !src; if (src) $('img', d).src = src; $('p', d).hidden = !!src; $('#noPic').hidden = !src; }
function compose(o, post) {
  comp = { photo: undefined, old: post ? post.photo : '', color: post ? post.color : Math.floor(Math.random() * 6) }; const w = wall;
  const d = ask(`<h2>${post ? '쪽지 고치기' : '쪽지 붙이기'}</h2><label id="drop" tabindex="0"><img alt="고른 사진" hidden><p><b>사진 넣기</b><br>누르거나 끌어 놓으세요. 복사한 사진은 Ctrl+V로 붙입니다.</p><input id="cFile" type="file" accept="image/*"></label><button type="button" class="sm" id="noPic" hidden>사진 빼기</button>
    <label>제목 (없어도 됩니다)<input id="cTitle" maxlength="60" value="${esc(post ? post.title : '')}"></label><label>글<textarea id="cText" maxlength="1000" placeholder="나누고 싶은 이야기를 적어 보세요">${esc(post ? post.text : '')}</textarea></label><label>링크<input id="cLink" maxlength="500" inputmode="url" placeholder="https://" value="${esc(post ? post.link : o.link || '')}"></label>
    ${w.cols.length ? `<label>붙일 칸<select id="cCol">${w.cols.map((c, i) => `<option value="${i}" ${i === (post ? post.col : +o.col || 0) ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}<div class="pick" id="cColor" role="group" aria-label="쪽지 색">${PAPER.map((n, i) => `<button type="button" class="sw c${i}" data-c="${i}" aria-label="${n}" aria-pressed="${i === comp.color}"></button>`).join('')}</div>${w.check && S.who !== 'T' ? '<p class="mut">선생님이 확인하면 친구들에게 보입니다.</p>' : ''}${YN(post ? '저장' : '붙이기')}`,
  () => { let link = $('#cLink').value.trim(); if (link && !/^[a-z]+:/i.test(link)) link = 'https://' + link;
    const v = { wall: w.ID, ID: post ? post.ID : '', title: $('#cTitle').value, text: $('#cText').value, link, col: $('#cCol') ? +$('#cCol').value : 0, color: comp.color }, pic = comp.photo;
    return wallDo(async id => { if (pic) v.photo = comp.up = comp.up || await call('upload', { wall: id, data: pic }); else if (pic === '') v.photo = ''; return call('post', v); }, post ? '쪽지를 고쳤습니다.' : '붙였습니다.'); });
  $('#cFile').onchange = e => { comp.up = ''; takeFile(e.target.files[0]); }; $('#noPic').onclick = () => { comp.photo = ''; comp.up = ''; $('#cFile').value = ''; showPic(); };
  $('#cColor').onclick = e => { const c = e.target.dataset.c; if (c === undefined) return; comp.color = +c; $$('#cColor button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); };
  d.addEventListener('close', () => { comp = null; }, { once: true }); showPic(); if (!post && innerWidth > 760) $('#cText').focus();
}
const canPin = () => S && view === 'wall' && wall && wall.posts && (S.who === 'T' || wall.open) && (comp || !$('dialog[open]'));
document.addEventListener('paste', e => { if (!canPin()) return; const f = [...e.clipboardData.files].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); if (comp) comp.up = ''; return takeFile(f); }
  const t = e.clipboardData.getData('text').trim(); if (!comp && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && live(t)) { e.preventDefault(); compose({ link: t }); } });
document.addEventListener('dragover', e => { if (canPin()) { e.preventDefault(); document.body.classList.add('drag'); } });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('drag'); });
document.addEventListener('drop', e => { document.body.classList.remove('drag'); if (!canPin()) return; e.preventDefault(); if (comp) comp.up = ''; const f = e.dataTransfer.files[0], u = e.dataTransfer.getData('text/uri-list'); if (f) takeFile(f); else if (live(u) && !comp) compose({ link: u }); });
document.addEventListener('input', e => { const f = e.target.closest('form.talk'); if (f) words[f.dataset.id] = e.target.value; });
document.addEventListener('submit', async e => { const f = e.target.closest('form.talk'); if (!f) return; e.preventDefault(); const id = f.dataset.id, text = (words[id] || '').trim(); if (!text) return; const was = words[id]; words[id] = ''; if (!await wallDo(() => call('talk', { id, text }))) words[id] = was; });
let wideWas = 0; addEventListener('resize', () => { if (view === 'wall' && wall && wall.posts && !wall.cols.length && Math.abs(innerWidth - wideWas) > 60 && !comp) { wideWas = innerWidth; render(); } });
/* 친구가 붙인 쪽지를 25초마다 가져옴. 글을 쓰는 중이거나 10분 동안 쓰지 않으면 쉼 */
['pointerdown', 'keydown'].forEach(k => document.addEventListener(k, () => { wallTouch = Date.now(); }));
setInterval(async () => { const a = document.activeElement; if (!S || view !== 'wall' || !wall || !wall.posts || busy || document.hidden || $('dialog[open]') || (a && /INPUT|TEXTAREA/.test(a.tagName) && a.value) || Date.now() - wallTouch > 6e5) return;
  const id = wall.ID; try { const r = await call('wall', { id }); if (view === 'wall' && wall && wall.ID === id && !busy && !$('dialog[open]') && JSON.stringify(r) !== JSON.stringify(wall)) wallDraw(r); } catch (e) { } }, 25000);

/* ───────── 학생 화면 ───────── */
let draft = { hair: 0, hc: 0, skin: 0, cloth: 0, job: '기사' };
const looks = (d, withJob) => `${withJob ? `<h3>직업</h3><div class="pick">${S.jobs.map(j => `<button class="sm ${d.job === j ? 'on' : ''}" data-a="dr" data-k="job" data-x="${j}">${j}</button>`).join('')}</div>` : ''}
  <h3>머리 모양</h3><div class="pick">${HAIR_NAMES.map((n, i) => `<button class="sm ${d.hair === i ? 'on' : ''}" data-a="dr" data-k="hair" data-x="${i}">${n}</button>`).join('')}</div>
  ${[['hc', '머리 색', HAIRS], ['skin', '피부색', SKINS], ['cloth', '옷 색', CLOTHS]].map(([k, n, c]) => `<h3>${n}</h3><div class="pick">${c.map((x, i) => `<button class="sw" style="background:${x};box-shadow:${d[k] === i ? 'inset 0 0 0 5px #fff' : 'none'}" data-a="dr" data-k="${k}" data-x="${i}" aria-label="${n} ${i + 1}" aria-pressed="${d[k] === i}"></button>`).join('')}</div>`).join('')}`;
const JOB_NOTE = { 기사: '맡은 일을 끝까지 지킵니다.', 마법사: '궁금한 것을 깊이 탐구합니다.', 궁수: '목표를 정하고 집중합니다.', 치유사: '친구의 마음을 살핍니다.', 음유시인: '이야기와 노래로 힘을 줍니다.', 발명가: '새로운 방법을 만들어 냅니다.' };

const VS = {
  create: () => `<div class="side box" style="margin-top:14px"><div class="stage">${spr(heroCv({ look: draft, job: draft.job, gear: {} }), 6)}</div><div><h2>나의 모험가 만들기</h2><p style="margin:6px 0 14px">${esc(draft.job)}: ${JOB_NOTE[draft.job]} 직업에 따른 유리함이나 불리함은 없습니다.</p>${looks(draft, true)}<label>별명 (2~8글자, 이름 대신 씁니다)<input id="nick" maxlength="8" autocomplete="off" value="${esc(draft.nick)}"></label><button class="go" data-a="create">모험 시작</button></div></div>`,
  home: () => {
    const n = S.notices.filter(x => x.날짜 === S.today || x.고정).slice(0, 3), left = S.quests.filter(q => !q.done && q.q.주기 === '매일'), b = boss();
    const news = S.learn.filter(r => !r.mine && r.상태 === '확인' && r.나눔).slice(0, 3);
    return `${S.topic ? topicBox().replace('class="box', 'style="margin-bottom:14px" class="box') : ''}${starBox()}<div class="grid"><div class="box"><div class="head"><h2>오늘의 소식</h2><button class="sm" data-v="notice">모두 보기</button></div>${(n.length ? n : S.notices.slice(0, 2)).map(x => noticeRow(x)).join('') || empty('아직 소식이 없습니다.')}</div>
    <div class="box"><div class="head"><h2>오늘의 퀘스트</h2><span class="tag">${+S.used} / ${+S.daily}</span></div>${left.length && S.used < S.daily ? left.slice(0, 4).map(({ q }) => `<div class="row"><span title="${esc(q.능력)}">${ic(q.능력, 3)}</span><div class="t"><h3>${esc(q.제목)}</h3><p class="mut">${+q.경험치} 경험치 · ${+q.골드} 골드</p></div><button class="sm" data-a="ask" data-id="${esc(q.ID)}">완료</button></div>`).join('') : empty('오늘의 모험을 모두 마쳤습니다.')}</div>
    <div class="stack2">${myBox()}${hasMenu('boss') ? `<div class="box"><h2 style="margin-bottom:8px">성문 소식</h2>${b ? `<div style="display:flex;gap:12px;align-items:center">${spr(bossCv(b.그림), 1.5)}<div style="flex:1"><h3>${esc(b.이름)}</h3><p class="mut">보상: ${esc(b.보상)}</p><div class="bar hp" style="margin-top:6px"><i style="width:${b.남은체력 / b.체력 * 100}%"></i></div></div></div>` : empty('지금은 평화롭습니다.')}</div>` : ''}
    <div class="box"><div class="head"><h2>다가오는 일정</h2>${dtag()}</div>${S.events.slice(0, 3).map(e => eventRow(e)).join('') || empty('예정된 일정이 없습니다.')}</div></div></div>${news.length ? `<div class="box" style="margin-top:14px"><div class="head"><h2>친구들의 배움</h2><button class="sm" data-v="learn">도서관 가기</button></div><div class="grid">${news.map(r => `<div class="peek">${r.by ? spr(heroCv(r.by), 1.5) : ''}<div><p class="mut">${esc(r.과목)} · ${r.by ? esc(r.by.nick) : ''}</p><h3>${esc(r.제목)}</h3></div></div>`).join('')}</div></div>` : ''}<div style="margin-top:14px">${guildBox()}</div>`;
  },
  notice: () => `<div class="box"><h2>알림장</h2>${S.notices.map(n => noticeRow(n)).join('') || empty('아직 알림장이 없습니다.')}</div>${fileBox(false)}`,
  quest: () => `<div class="head" style="color:#fff"><h2>퀘스트 게시판</h2><span class="px">오늘 ${+S.used} / ${+S.daily}개 도전</span></div><div class="grid">${S.quests.map(({ q, done }) => `<div class="box quest ${done ? 'done' : ''}"><div style="display:flex;gap:10px;align-items:center">${ic(q.능력, 3)}<h3 style="flex:1">${esc(q.제목)}</h3><span class="tag ${esc(q.주기.replace(' ', ''))}">${esc(q.주기)}</span></div><p>${esc(q.설명)}</p>${gain(q.경험치, q.골드)}<div class="foot"><span class="mut">${esc(q.능력)}${q.자동 ? ' · 바로 보상' : ' · 선생님 확인'}</span><button class="${done ? '' : 'go'} sm" data-a="ask" data-id="${esc(q.ID)}" ${done || S.used >= S.daily ? 'disabled' : ''}>${done ? '신청함' : S.used >= S.daily ? '내일 다시' : '완료했습니다'}</button></div></div>`).join('')}</div>
    <div class="box" style="margin-top:14px"><h2>나의 신청</h2>${S.asks.map(a => `<div class="row"><span class="tag ${esc(a.상태)}">${{ 대기: '확인 중', 승인: '완료', 다시: '다시 도전' }[a.상태] || ''}</span><div class="t"><h3>${esc(a.제목)}</h3><p>${esc(a.한줄)}</p>${a.답글 ? `<p><b>선생님:</b> ${esc(a.답글)}</p>` : ''}</div><span class="mut">${esc(a.시각.slice(5))}</span></div>`).join('') || empty('첫 퀘스트에 도전해 보세요.')}</div>`,
  shop: () => {
    const g = S.me.gold;
    return `${ifBox()}<div class="box"><div class="head"><h2>쿠폰 상점</h2>${S.shopOpen ? '' : '<span class="tag 다시">지금은 쉬는 시간</span>'}</div><div class="gear" style="grid-template-columns:repeat(auto-fill,minmax(162px,1fr))">${S.shop.map(({ g: x, left, price }) => `<div>${spr(picCv(picOf(x.이름, x.그림)), 3)}<h3>${esc(x.이름)}</h3><p>${esc(x.설명)}</p><p class="mut">${x.주간제한 > 0 ? '이번 주 ' + left + '번 남음' : '횟수 제한 없음'}${x.재고 >= 0 ? ' · 남은 수량 ' + +x.재고 : ''}${price !== x.가격 ? `<br>기준 가격 ${+x.가격}에 물가 반영` : ''}</p>${S.market.on ? `<span class="ifp" data-p="${+x.가격}"></span>` : ''}<button class="sm" data-a="buy" data-id="${esc(x.ID)}" ${!S.shopOpen || !left || x.재고 === 0 || g < price ? 'disabled' : ''}>${ic('골드')}${+price}</button></div>`).join('') || empty('상품을 준비하고 있습니다.')}</div></div>
    <div class="box" style="margin-top:14px"><h2 style="margin-bottom:12px">꾸미기 상점</h2><div class="gear">${S.gear.filter(g => !g[5]).map(gearCard).join('')}</div></div>`;
  },
  learn: () => {
    const mine = S.learn.filter(r => r.mine), all = S.learn.filter(r => !r.mine && r.상태 === '확인' && r.나눔);
    return `<div class="stack2">${topicBox()}<div class="box"><div class="head"><h2>배움 도서관</h2><button class="go" data-a="write">배움 기록하기</button></div><p>오늘 배운 것을 내 말로 적어 보세요. 선생님이 확인하면 경험치 15와 골드 7을 받습니다. 함께 보기로 정한 기록은 우리 반 서가에 꽂힙니다.</p></div>
    <div class="head light"><h2>우리 반 서가</h2></div>${shelves(all)}<div class="notes">${onShelf(all).map(r => learnCard(r)).join('') || `<div class="box">${empty('아직 꽂힌 기록이 없습니다. 첫 번째 기록을 남겨 보세요.')}</div>`}</div>
    <div class="head light"><h2>나의 기록</h2></div><div class="notes">${mine.map(r => learnCard(r)).join('') || `<div class="box">${empty('아직 쓴 기록이 없습니다.')}</div>`}</div></div>`;
  },
  bank: () => { const m = S.me; return `<div class="stack2"><div class="two"><div class="box"><h2>나의 통장</h2>${moneyCard()}<div class="acts"><button class="go" data-a="save" ${m.gold < 1 ? 'disabled' : ''}>저금하기</button><button data-a="take" ${m.bank < 1 ? 'disabled' : ''}>찾기</button></div><p style="margin-top:14px">다음 월요일에 받을 이자: <b>${+m.soon}골드</b></p><p class="mut">월요일부터 한 주 내내 맡겨 둔 골드에 이자 ${+S.rate}%가 붙습니다. 이번 주에 넣은 골드는 다음 월요일부터 계산합니다. 언제든 찾을 수 있습니다.</p></div><div class="stack2">${goalBox()}${marketBox(false)}</div></div>${investBox()}</div>`; },
  voice: () => `<div class="stack2"><div class="box"><div class="head"><h2>의견함</h2><button class="go" data-a="speak">의견 보내기</button></div><p>우리 반을 더 좋게 만들 생각을 들려주세요. 누가 보냈는지는 선생님만 볼 수 있습니다. 급한 일이나 친구 사이의 어려움은 여기에 쓰기보다 선생님께 바로 말해 주세요.</p></div><div class="box"><h2>함께 보는 의견</h2>${S.voices.filter(v => v.공개).map(v => voiceRow(v)).join('') || empty('아직 공개된 의견이 없습니다.')}</div>${S.voices.some(v => v.mine && !v.공개) ? `<div class="box"><h2>내가 보낸 의견</h2>${S.voices.filter(v => v.mine && !v.공개).map(v => voiceRow(v)).join('')}</div>` : ''}</div>`,
  boss: () => `<div class="stack2">${battle(false)}</div>`,
  me: () => {
    const m = S.me, top = Math.max(50, ...S.stats.map(k => m.stat[k] || 0)), hold = S.coupons.filter(c => c.상태 === '보유' || c.상태 === '사용신청');
    return `<div class="side"><div class="stack2"><div class="box"><div class="stage">${spr(heroCv(m), 6)}${m.gear['동료'] ? spr(petCv(m.gear['동료']), 3, 'pet') : ''}</div><h2 style="margin-top:12px">${rank(m.lv.lv)} ${esc(m.job)}</h2><p>${mark(m)}${esc(m.nick)}${m.role ? ' · ' + esc(m.role) : ''}</p><button style="margin-top:10px;width:100%" data-a="look">모습 바꾸기</button></div>
    <div class="box"><h2>능력치</h2>${S.stats.map(k => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${(m.stat[k] || 0) / top * 100}%"></i></div><span>${+(m.stat[k] || 0)}</span></div>`).join('')}</div></div>
    <div class="stack2"><div class="box"><h2>쿠폰 주머니</h2>${hold.map(c => `<div class="row"><div class="t"><h3>${esc(c.이름)}</h3><p class="mut">${esc(c.시각.slice(0, 10))} 구입</p></div>${c.상태 === '보유' ? `<button class="sm go" data-a="use" data-id="${esc(c.ID)}">사용하기</button>` : '<span class="tag 매주">선생님 확인 중</span>'}</div>`).join('') || empty('가지고 있는 쿠폰이 없습니다.')}</div>
    <div class="box"><h2>성장 기록</h2>${S.log.map(l => `<div class="row">${l.능력 ? ic(l.능력, 2) : ''}<div class="t"><p>${esc(l.내용)}</p><p class="mut">${esc(l.시각.slice(5))}</p></div><span class="px">+${+l.경험치}</span></div>`).join('') || empty('첫 기록을 기다리고 있습니다.')}</div></div></div><div class="stack2" style="margin-top:14px">${closet()}${badgeBox()}</div>`;
  },
  wall: () => wallView(false),
  plan: () => plan(false)
};
function plan(T) {
  const crew = T ? S.students.filter(s => s.on && s.role).map(s => ({ ...s, nick: s.nick || s.no + '번' })) : [S.me, ...S.mates].filter(m => m.role);
  return `<div class="two"><div class="box"><div class="head"><h2>시간표</h2>${T ? '<button class="sm go" data-a="saveTT">저장</button>' : ''}</div>${timetable(T)}</div><div class="box"><div class="head"><h2>다가오는 일정</h2>${T ? '<button class="sm go" data-a="fEvent">일정 넣기</button>' : ''}</div>${S.events.map(e => eventRow(e, T)).join('') || empty('예정된 일정이 없습니다.')}</div>
  ${roleBox(T, crew)}
  <div class="box"><h2 style="margin-bottom:10px">바로 가기</h2><div class="pick">${S.links.filter(l => live(l[1])).map(l => `<a class="btn" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('') || empty(T ? '[설정·기록] 화면에서 넣을 수 있습니다.' : '아직 바로 가기가 없습니다.')}</div></div></div>`;
}

/* ───────── 선생님 화면 ───────── */
const who = no => S.students.find(s => s.no === no) || { nick: '', look: {}, gear: {} }, nm = no => { const s = who(no); return `${+no}번${s.nick ? ' ' + esc(s.nick) : ''}`; };
const PRAISE = [['또렷한 발표', '지혜'], ['친구를 도운 일', '배려'], ['정리 정돈', '성실'], ['끝까지 해낸 끈기', '성실'], ['모둠 협동', '배려'], ['반짝이는 생각', '창의'], ['신나는 체육', '체력']];
/* 교실 도구: 이 화면에서만 기억하고 저장하지 않습니다 */
const TOPICS = {
  학교: ['만약 오늘 하루 우리 반 규칙을 내가 정한다면', '만약 오늘 책상이 우리 이야기를 받아 적는다면', '만약 오늘 1학년이 되어 다시 입학한다면', '만약 오늘 급식실이 세계 여러 나라로 이어진다면', '만약 오늘 선생님과 내가 자리를 바꾼다면'],
  시간: ['만약 오늘 서른 살의 나에게서 편지가 온다면', '만약 오늘 조선 시대 친구가 우리 집에 온다면', '만약 오늘 한 시간만 멈출 수 있다면', '만약 오늘이 내일 똑같이 되풀이된다면', '만약 오늘 졸업식 날 아침으로 건너간다면'],
  자연: ['만약 오늘 운동장 나무가 부탁을 한 가지 한다면', '만약 오늘 바다가 하루 동안 말을 한다면', '만약 오늘 비의 색을 내가 고를 수 있다면', '만약 오늘 꿀벌이 모두 쉬기로 한다면', '만약 오늘 달이 두 개 뜬다면'],
  발명: ['만약 오늘 생각을 그림으로 바꾸는 기계가 있다면', '만약 오늘 로봇이 내 숙제 대신 내 놀이를 한다면', '만약 오늘 세상의 모든 화면이 꺼진다면', '만약 오늘 물건의 지난 기억을 볼 수 있다면', '만약 오늘 쓰레기로 달리는 자동차를 만든다면'],
  마을: ['만약 오늘 우리 동네에서 돈이 사라진다면', '만약 오늘 하루 우리 동네 시장이 된다면', '만약 오늘 모든 가게가 물건 대신 이야기를 판다면', '만약 오늘 거짓말을 할 수 없는 마을에 산다면', '만약 오늘 처음 만난 사람과 모두 인사해야 한다면'],
  모험: ['만약 오늘 도서관 책 속으로 들어간다면', '만약 오늘 교실 바닥에서 지하 계단을 찾는다면', '만약 오늘 보스 몬스터가 전학을 온다면', '만약 오늘 하늘에 떠 있는 섬에서 눈을 뜬다면', '만약 오늘 내 캐릭터가 화면 밖으로 나온다면']
};
const kit = { cats: new Set(Object.keys(TOPICS)), topic: '', away: new Set(), size: 4, apart: [], teams: null, seen: new Set(), one: 0 };
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 떨어질 짝을 먼저 지키고, 그다음 바로 앞 모둠과 덜 겹치는 편성을 고릅니다 */
function teamUp(list, size, apart, prev) {
  const n = Math.max(1, Math.round(list.length / size)), pair = (a, b) => a < b ? a + '-' + b : b + '-' + a, no = new Set(apart.map(p => pair(+p[0], +p[1]))), old = new Set();
  (prev || []).forEach(g => g.forEach((a, i) => g.slice(i + 1).forEach(b => old.add(pair(a, b))))); let best = null, low = Infinity, bad = 0;
  for (let t = 0; t < 400 && low > 0; t++) { const g = Array.from({ length: n }, () => []); mix(list).forEach((v, i) => g[i % n].push(v)); let s = 0, x = 0; g.forEach(m => m.forEach((a, i) => m.slice(i + 1).forEach(b => { const k = pair(a, b); if (no.has(k)) x++; if (old.has(k)) s++; }))); s += x * 1000; if (s < low) { low = s; best = g; bad = x; } }
  return { teams: best.map(g => g.sort((a, b) => a - b)), bad };
}

const VT = {
  inbox: () => {
    const quiet = S.students.filter(s => s.on && !s.week);
    return `<div class="stack2"><div class="box"><div class="head"><h2>퀘스트 확인 ${S.asks.length}건</h2>${S.asks.length ? '<button class="go" data-a="okAll">모두 승인</button>' : ''}</div>${S.asks.map(a => `<div class="row">${spr(heroCv(who(a.번호)), 1.5)}<div class="t"><p class="mut">${nm(a.번호)} · ${esc(a.시각.slice(5))}</p><h3>${esc(a.제목)}</h3><p>${esc(a.한줄)}</p></div><div class="acts"><button class="sm go" data-a="ok" data-id="${esc(a.ID)}">승인</button><button class="sm" data-a="fBack" data-id="${esc(a.ID)}">다시 도전</button></div></div>`).join('') || empty('확인할 퀘스트가 없습니다.')}</div>
    <div class="two"><div class="box"><h2>쿠폰 사용 신청 ${S.coupons.length}건</h2>${S.coupons.map(c => `<div class="row"><div class="t"><h3>${esc(c.이름)}</h3><p class="mut">${nm(c.번호)}</p></div><div class="acts"><button class="sm go" data-a="cp" data-to="done" data-id="${esc(c.ID)}">사용 완료</button><button class="sm" data-a="cp" data-to="back" data-id="${esc(c.ID)}">나중에</button><button class="sm" data-a="cp" data-to="refund" data-id="${esc(c.ID)}">환불</button></div></div>`).join('') || empty('사용 신청이 없습니다.')}</div>
    ${S.starOn ? `<div class="box"><h2>이번 주 빛나는 모험가</h2><p class="mut">지지난주의 자기보다 지난주에 경험치를 많이 얻은 학생입니다. 무엇이 달라졌는지 말로 칭찬해 주세요. 숫자는 선생님 화면에만 나옵니다.</p>${S.stars.map(x => `<div class="row">${spr(heroCv(who(x.no)), 1.5)}<div class="t"><h3>${nm(x.no)}</h3><p class="mut">지지난주 ${+x.q} → 지난주 ${+x.p} 경험치</p></div><button class="sm" data-a="hist" data-id="${+x.no}">기록</button></div>`).join('') || empty('한 주가 지나면 월요일에 나옵니다.')}</div>` : ''}
    <div class="box"><h2>살펴볼 모험가</h2><p class="mut">최근 7일 동안 기록이 없는 학생입니다. 먼저 말을 걸어 작은 퀘스트를 함께 찾아 보세요. 학생 화면에는 보이지 않습니다.</p><div class="pick" style="margin-top:12px">${quiet.map(s => `<button class="sm" data-a="hist" data-id="${s.no}">${nm(s.no)}</button>`).join('') || empty('모두 모험에 참여했습니다.')}</div></div></div></div>`;
  },
  gift: () => `<div class="two"><div class="box"><div class="head"><h2>모험가 고르기</h2><button class="sm" data-a="pickAll">${picked.size ? '모두 해제' : '모두 선택'}</button></div><div class="people">${S.students.filter(s => s.on).map(s => `<button class="${picked.has(s.no) ? 'on' : ''}" aria-pressed="${picked.has(s.no)}" data-a="pk" data-id="${s.no}">${s.job ? spr(heroCv(s), 1.5) : ''}<span>${nm(s.no)}</span></button>`).join('')}</div></div>
    <div class="box"><h2 style="margin-bottom:10px">보상 정하기</h2><div class="pick">${PRAISE.map(([t, k]) => `<button class="sm" data-a="pr" data-x="${t}" data-k="${k}">${t}</button>`).join('')}</div><label>칭찬 내용<input id="gText" maxlength="60" value="${esc(giftForm.text)}" placeholder="학생의 성장 기록에 남습니다"></label><label>능력<select id="gStat">${S.stats.map(k => `<option ${k === giftForm.stat ? 'selected' : ''}>${k}</option>`).join('')}</select></label><div class="two"><label>경험치<input id="gXp" type="number" min="0" max="500" value="${+giftForm.xp}"></label><label>골드<input id="gGold" type="number" min="0" max="500" value="${+giftForm.gold}"></label></div><button class="go" data-a="gift" ${picked.size ? '' : 'disabled'}>${picked.size}명에게 보상 주기</button><p class="mut" style="margin-top:12px">차감 기능은 두지 않았습니다. 잘못 준 보상은 [설정·기록]에서 취소할 수 있습니다.</p></div>${payBox()}</div>`,
  notice: () => `<div class="box"><div class="head"><h2>알림장</h2><button class="go" data-a="fNotice">새로 쓰기</button></div>${S.notices.map(n => noticeRow(n, true)).join('') || empty('첫 알림장을 써 보세요.')}</div>${fileBox(true)}`,
  wall: () => wallView(true),
  plan: () => plan(true),
  quest: () => `<div class="box"><div class="head"><h2>퀘스트 관리</h2><button class="go" data-a="fQuest">퀘스트 만들기</button></div><p class="mut">[자동]으로 정하면 선생님 확인 없이 바로 보상합니다. 간단한 습관 퀘스트에 쓰면 확인할 양이 줄어듭니다.</p>${S.quests.map(q => `<div class="row" style="${q.사용 ? '' : 'opacity:.6'}">${ic(q.능력, 3)}<div class="t"><h3>${esc(q.제목)} <span class="tag ${esc(q.주기.replace(' ', ''))}">${esc(q.주기)}</span> ${q.자동 ? '<span class="tag 승인">자동</span>' : ''} ${q.사용 ? '' : '<span class="tag">숨김</span>'}</h3><p>${esc(q.설명)}</p><p class="mut">${esc(q.능력)} · ${+q.경험치} 경험치 · ${+q.골드} 골드</p></div><div class="acts"><button class="sm" data-a="fQuest" data-id="${esc(q.ID)}">고치기</button><button class="sm" data-a="del" data-t="퀘스트" data-id="${esc(q.ID)}">지우기</button></div></div>`).join('')}</div>`,
  shop: () => `<div class="box"><div class="head"><h2>쿠폰 상점 관리</h2><div class="acts"><button data-a="open">${S.shopOpen ? '상점 닫기' : '상점 열기'}</button><button class="go" data-a="fGoods">상품 만들기</button></div></div><p class="mut">하루 신청 한도까지 꾸준히 하면 일주일에 약 100~150골드를 모읍니다. 꾸미기 장비는 항상 판매합니다.${S.market.on ? ` 아래는 기준 가격이며, 학생에게는 이번 주 물가 ${+S.market.idx}%를 반영한 가격으로 보입니다.` : ''}</p>${S.shop.map(g => `<div class="row" style="${g.사용 ? '' : 'opacity:.6'}">${spr(picCv(picOf(g.이름, g.그림)), 2)}<span class="coin" style="width:78px">${ic('골드')}${+g.가격}</span><div class="t"><h3>${esc(g.이름)} ${g.사용 ? '' : '<span class="tag">숨김</span>'}</h3><p>${esc(g.설명)}</p><p class="mut">${g.주간제한 > 0 ? '1인당 주 ' + +g.주간제한 + '회' : '횟수 제한 없음'} · ${g.재고 < 0 ? '수량 제한 없음' : '남은 수량 ' + +g.재고}</p></div><div class="acts"><button class="sm" data-a="fGoods" data-id="${esc(g.ID)}">고치기</button><button class="sm" data-a="del" data-t="상점" data-id="${esc(g.ID)}">지우기</button></div></div>`).join('')}</div>`,
  learn: () => { const wait = S.learn.filter(r => r.상태 === '대기'), rest = S.learn.filter(r => r.상태 !== '대기'); return `<div class="stack2"><div class="box"><div class="head"><h2>배움 기록 확인 ${wait.length}건</h2>${wait.length ? '<button class="go" data-a="okAllL">모두 확인</button>' : ''}</div><p class="mut">확인하면 경험치 15와 골드 7을 줍니다. 학생이 함께 보기를 고른 기록은 확인한 뒤에 서가에 나타납니다.</p>${wait.length ? '' : empty('확인할 기록이 없습니다.')}</div>${wait.length ? `<div class="notes">${wait.map(r => learnCard(r, true)).join('')}</div>` : ''}<div class="head light"><h2>지난 기록</h2></div>${shelves(rest)}<div class="notes">${onShelf(rest).map(r => learnCard(r, true)).join('') || `<div class="box">${empty('아직 기록이 없습니다.')}</div>`}</div></div>`; },
  bank: () => { const m = S.market; return `<div class="two">${marketBox(true)}<div class="box"><h2 style="margin-bottom:12px">은행과 물가 설정</h2><div class="two"><label>한 주 이자율(%)<input id="bRate" type="number" min="0" max="20" value="${+S.rate}"></label><label>한 주 이자 한도(골드)<input id="bCap" type="number" min="0" max="100" value="${+S.eco.cap}"></label></div><label class="ck"><input id="bOn" type="checkbox" ${m.on ? 'checked' : ''}>쿠폰 가격에 물가 반영하기</label>${m.on ? `<label>기준 골드 (저금을 뺀 1인 평균)<input id="bBase" type="number" min="10" max="9999" value="${+m.base}"></label><p class="mut" style="margin-bottom:12px">지금 주머니 평균은 ${+m.avg}골드입니다. 평균이 기준보다 많으면 가격이 오르고 적으면 내립니다. 한 주에 10%까지, 기준 가격의 80~130% 안에서만 움직입니다.</p>` : ''}<button class="go" data-a="saveBank">저장</button></div>
    <div class="box" style="grid-column:1/-1"><h2>수업에 쓰기</h2><ul class="tips"><li>월요일에 물가 그래프를 함께 보고 가격이 바뀐 까닭을 이야기합니다.</li><li>쿠폰을 지금 살지, 저금하고 기다릴지 정하고 이유를 말합니다.</li><li>학급회의에서 기준 골드와 이자율을 바꾸자고 제안하게 합니다.</li></ul></div>
    <div class="box" style="grid-column:1/-1"><h2 style="margin-bottom:10px">투자 항구 설정</h2><p>코스피, 나스닥, S&P 500 지수를 따라 골드가 늘거나 줍니다. 벌점처럼 빼앗는 것이 아니라 학생이 스스로 고른 위험입니다. 저금과 물가에 익숙해진 뒤 켜는 것이 좋습니다.</p><label class="ck"><input id="iOn" type="checkbox" ${S.invest.on ? 'checked' : ''}>투자 항구 열기</label><label>한 사람이 넣을 수 있는 골드<input id="iMax" type="number" min="10" max="9999" value="${+S.invest.max}"></label><div class="acts"><button class="go" data-a="saveInv">저장</button>${S.invest.on ? '<button data-a="fQuote">시세 직접 넣기</button>' : ''}</div>${S.invest.on ? `<p class="mut" style="margin-top:10px">${S.quotes.some(q => q.auto) ? '구글 시트에서 시세를 자동으로 읽고 있습니다.' : '자동 시세를 아직 읽지 못했습니다. 잠시 뒤 새로고침해도 그대로면 [시세 직접 넣기]를 쓰세요.'}</p><div class="funds">${S.quotes.map(q => fundCard(q, true)).join('')}</div>` : ''}</div></div>`; },
  voice: () => `<div class="box"><h2>의견함</h2><p class="mut">새 의견은 선생님과 보낸 학생만 봅니다. 답할 때 공개를 고르면 이름 없이 모두에게 보입니다. 내용에 특정 학생이 드러나면 공개하지 않는 것이 좋습니다.</p>${S.voices.map(v => voiceRow(v, true)).join('') || empty('도착한 의견이 없습니다.')}</div>`,
  tools: () => {
    const on = S.students.filter(s => s.on), here = on.filter(s => !kit.away.has(s.no)), face = s => `<div>${s.job ? spr(heroCv(s), 1.5) : ''}<span>${nm(s.no)}</span></div>`;
    return `<div class="stack2"><div class="box"><div class="head"><h2>상상 주제 뽑기</h2>${S.topic ? '<button class="sm" data-a="noTopic">걸어 둔 주제 내리기</button>' : ''}</div><div class="pick">${Object.keys(TOPICS).map(k => `<button class="sm ${kit.cats.has(k) ? 'on' : ''}" aria-pressed="${kit.cats.has(k)}" data-a="cat" data-x="${k}">${k}</button>`).join('')}</div><div class="draw" aria-live="polite">${esc(kit.topic || S.topic || '주제를 고르고 뽑기를 누르세요.')}</div><div class="acts"><button class="go" data-a="drawT">뽑기</button>${hasMenu('learn') ? `<button data-a="setT" ${kit.topic && kit.topic !== S.topic ? '' : 'disabled'}>학생 화면에 걸기</button>` : ''}<button data-a="fTopic">직접 쓰기</button></div></div>
    <div class="box"><h2 style="margin-bottom:10px">모둠 짜기</h2><p class="mut">오늘 없는 학생을 누르면 빠집니다. 지금 ${here.length}명입니다.</p><div class="people small">${on.map(s => `<button class="${kit.away.has(s.no) ? 'off' : 'on'}" aria-pressed="${!kit.away.has(s.no)}" data-a="away" data-id="${s.no}">${nm(s.no)}</button>`).join('')}</div><div class="acts" style="margin-top:14px;align-items:center"><span class="px">한 모둠에</span>${[2, 3, 4, 5, 6].map(n => `<button class="sm ${kit.size === n ? 'on' : ''}" aria-pressed="${kit.size === n}" data-a="size" data-x="${n}">${n}명</button>`).join('')}<button class="sm" data-a="fApart">떨어질 짝 정하기${kit.apart.length ? ' (' + kit.apart.length + ')' : ''}</button><button class="go" data-a="team" ${here.length < 2 ? 'disabled' : ''}>모둠 짜기</button></div>${kit.teams ? `<div class="teams">${kit.teams.map((g, i) => `<div><h3>${i + 1}모둠</h3><div class="crew">${g.map(n => face(who(n))).join('')}</div></div>`).join('')}</div>` : ''}</div>
    <div class="box"><div class="head"><h2>한 명 뽑기</h2><span class="tag">남은 학생 ${here.filter(s => !kit.seen.has(s.no)).length}명</span></div><div class="draw" aria-live="polite">${kit.one ? face(who(kit.one)) : '뽑기를 누르세요.'}</div><p class="mut" style="margin-bottom:10px">모두 한 번씩 뽑힐 때까지 같은 학생이 다시 나오지 않습니다.</p><div class="acts"><button class="go" data-a="one" ${here.length ? '' : 'disabled'}>뽑기</button><button data-a="oneAll">처음부터 다시</button></div></div></div>`;
  },
  boss: () => `<div class="stack2">${battle(true)}</div>`,
  people: () => `<div class="box"><div class="head"><h2>모험가 명단 ${S.students.filter(s => s.on).length}명</h2><div class="acts"><button data-a="cards">PIN 카드</button><button data-a="add">1명 추가</button></div></div><p class="mut">실명은 저장하지 않습니다. 번호와 별명만 사용합니다.</p>${S.students.map(s => `<div class="row" style="${s.on ? '' : 'opacity:.6'}">${s.job ? spr(heroCv(s), 1.5) : '<div style="width:54px"></div>'}<div class="t"><h3>${nm(s.no)} ${s.on ? '' : '<span class="tag">쉬는 중</span>'}</h3><p class="mut">Lv.${s.lv.lv} ${esc(s.job)} · ${+s.gold}골드(저금 ${+s.bank}${s.worth ? ', 투자 ' + +s.worth : ''}) · 배지 ${+s.badges}개 · 최근 7일 기록 ${+s.week}건${s.role ? ' · ' + esc(s.role) : ''}</p></div><div class="acts"><button class="sm" data-a="hist" data-id="${s.no}">기록</button><button class="sm" data-a="fMan" data-id="${s.no}">고치기</button><button class="sm" data-a="pin" data-id="${s.no}">새 PIN</button></div></div>`).join('')}</div>`,
  setup: () => `<div class="two">${menuBox()}<div class="box"><h2 style="margin-bottom:12px">우리 반 설정</h2><label>학급(길드) 이름<input id="sCls" maxlength="20" value="${esc(S.cls)}"></label><label>인사말<input id="sHello" maxlength="60" value="${esc(S.hello)}"></label><div class="two"><label>디데이 이름 (예: 6학년 마치기)<input id="sDn" maxlength="20" value="${esc(S.dday.name)}"></label><label>디데이 날짜<input id="sDd" type="date" value="${esc(S.dday.date)}"></label></div><label>하루에 신청할 수 있는 퀘스트 수<input id="sDaily" type="number" min="1" max="20" value="${+S.daily}"></label><label class="ck"><input id="sStar" type="checkbox" ${S.starOn ? 'checked' : ''}>‘이번 주 빛나는 모험가’ 보이기</label><label>바로 가기 (한 줄에 하나씩, 이름 | https 주소)<textarea id="sLinks">${esc(S.links.map(l => l.join(' | ')).join('\n'))}</textarea></label><button class="go" data-a="saveSet">저장</button></div>
    <div class="box"><h2>최근 보상 기록</h2>${S.log.map(l => `<div class="row" style="${l.취소 ? 'opacity:.55' : ''}"><div class="t"><p class="mut">${nm(l.번호)} · ${esc(l.시각.slice(5))}</p><p>${esc(l.내용)}</p><p class="mut">${+l.경험치} 경험치 · ${+l.골드} 골드</p></div>${l.취소 ? '<span class="tag">취소함</span>' : `<button class="sm" data-a="undo" data-id="${esc(l.ID)}">취소</button>`}</div>`).join('') || empty('아직 기록이 없습니다.')}</div></div>`
};

/* ───────── 대화 상자 ───────── */
function ask(html, onOk) {
  const d = $('#dlg'); d.className = ''; d.innerHTML = `<form method="dialog">${html}</form>`; paint(d);
  $('form', d).onsubmit = async e => { e.preventDefault(); const b = e.submitter; if (b && b.value === 'no') return d.close(); if (busy) return; if (!onOk || await onOk(d) !== false) d.close(); };
  if (!d.open) d.showModal(); return d;
}
const YN = (y = '저장') => `<div class="acts"><button value="no" formnovalidate>닫기</button><button class="go" value="ok">${y}</button></div>`;
const sure = (h, p, y, f) => ask(`<h2>${h}</h2><p>${p}</p>${YN(y)}`, f);
function form(h, fields, o, save, y) {
  ask(`<h2>${h}</h2>${fields.map(([k, n, t, x]) => t === 'ck' ? `<label class="ck"><input type="checkbox" id="f_${k}" ${o[k] ? 'checked' : ''}>${n}</label>` : `<label>${n}${t === 'sel' ? `<select id="f_${k}">${x.map(v => `<option ${o[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>` : t === 'area' ? `<textarea id="f_${k}" maxlength="${x}">${esc(o[k])}</textarea>` : `<input id="f_${k}" type="${t}" ${t === 'number' ? `min="${x[0]}" max="${x[1]}" step="any" required` : t === 'text' ? `maxlength="${x}"` : 'required'} value="${esc(o[k])}">`}</label>`).join('')}${YN(y)}`,
    d => { const v = {}; fields.forEach(([k, , t]) => { const e = $('#f_' + k, d); v[k] = t === 'ck' ? e.checked : t === 'number' ? +e.value : e.value; }); return save(v); });
}
let shown = 0;
function rewards() {                   // 새로 받은 보상과 레벨 업 알림
  if (!S || S.who !== 'S' || !S.me.nick || $('#intro')) return;
  const got = S.me.badges.filter(b => b.day), fresh = got.length > S.me.seenB, sign = S.me.xp + '/' + got.length; if (S.me.gain <= 0 && !fresh || sign === shown) return;
  shown = sign; const m = S.me, medals = fresh ? got.sort((a, b) => a.day < b.day ? 1 : -1).slice(0, got.length - m.seenB) : [], up = m.lv.lv > m.seenLv; let left = m.gain; const list = [];
  for (const l of S.log) { if (left <= 0) break; if (l.경험치) { list.push(l); left -= l.경험치; } }
  const next = RANKS.find(r => m.lv.lv >= r[0])[1], prev = RANKS.find(r => m.seenLv >= r[0])[1];
  const d = $('#pop'); d.innerHTML = `<form method="dialog">${up ? `<p class="lv">레벨 업! Lv.${m.lv.lv}</p>` : `<p class="lv">${m.gain > 0 ? '보상 도착!' : '새 배지!'}</p>`}${spr(heroCv(m), 5)}${next !== prev ? `<p><b>${next} ${esc(m.job)}</b> 등급으로 승급했습니다.</p>` : ''}${m.gain > 0 ? `<h3>+${+m.gain} 경험치</h3><ul>${list.slice(0, 6).map(l => `<li>${esc(l.내용)} <b>+${+l.경험치}</b></li>`).join('')}</ul>` : ''}${medals.length ? `<div class="won">${medals.slice(0, 4).map(b => `<div>${spr(medalCv(b.id), 2)}<b>${esc(b.name)}</b>${gift(b.id) ? `<br><span class="tag">선물: ${gift(b.id)}</span>` : ''}</div>`).join('')}</div><p class="mut">[내 방]에서 새 장비를 입고 대표 배지를 고를 수 있습니다.</p>` : ''}<button class="go">좋아요</button></form>`;
  paint(d); if (!d.open) d.showModal(); call('seen').catch(() => { });
}
async function history(no) {
  let list; try { list = await call('history', { no }); } catch (e) { return toast(e.message); }
  const s = who(no), sum = {}; list.forEach(l => { if (l.능력) sum[l.능력] = (sum[l.능력] || 0) + 1; });
  const text = `${no}번 활동 기록 (${list.length}건)\n` + S.stats.map(k => `[${k}] ${sum[k] || 0}건\n` + list.filter(l => l.능력 === k).map(l => `- ${l.시각.slice(0, 10)} ${l.내용}`).join('\n')).join('\n');
  ask(`<h2>${nm(no)}의 활동 기록</h2><p>${S.stats.map(k => `<span class="tag">${k} ${sum[k] || 0}건</span>`).join(' ')}</p><p class="mut" style="margin:10px 0">학생이 직접 적은 한 줄 기록입니다. 학기 말 관찰 자료를 정리할 때 참고할 수 있습니다.</p><textarea id="hText" readonly style="min-height:260px">${esc(text)}</textarea><div class="acts"><button value="no">닫기</button><button type="button" class="go" id="hCopy">글로 복사</button></div>`);
  $('#hCopy').onclick = async () => { const t = $('#hText'); t.select(); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { ok = document.execCommand('copy'); } toast(ok ? '복사했습니다.' : '글을 선택했습니다. Ctrl+C로 복사하세요.'); };
}

/* 뽑기 연출: 짧게 돌린 뒤 멈춥니다 */
let spinning = 0;
function spin(step, end) { if (spinning) return; let n = calm ? 1 : 12; const run = () => { step(); render(); if (--n > 0) spinning = setTimeout(run, 60 + (12 - n) * 12); else { spinning = 0; if (end) { end(); render(); } } }; run(); }

/* ───────── 누르기 ───────── */
const by = (list, id) => list.find(x => String(x.ID) === id) || {};
const gsave = () => { if ($('#gText')) giftForm = { text: $('#gText').value, stat: $('#gStat').value, xp: $('#gXp').value, gold: $('#gGold').value }; };
const DO = {
  reload: () => act('state', {}, '새로 불러왔습니다.'),
  out: async () => { try { await call('logout', { token }); } catch (e) { } token = ''; keep.set(''); S = null; view = 'home'; shown = 0; render(); scrollTo(0, 0); },
  full: () => { const f = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : f.requestFullscreen ? f.requestFullscreen() : Promise.reject()).catch(() => toast('이 화면에서는 전체 화면을 쓸 수 없습니다.')); },
  dr: e => { const n = $('#nick'); if (n) draft.nick = n.value; draft[e.k] = e.k === 'job' ? e.x : +e.x; if ($('#dlg').open) lookDlg(); else render(); },
  create: () => { draft.nick = $('#nick').value; act('create', { nick: draft.nick, job: draft.job, look: draft }, () => { scrollTo(0, 0); return '모험가가 태어났습니다. 환영합니다!'; }); },
  look: () => { draft = { ...S.me.look, job: S.me.job }; lookDlg(); },
  ask: e => { const q = S.quests.find(x => x.q.ID === e.id).q; ask(`<h2>${esc(q.제목)}</h2><p style="margin-bottom:12px">${esc(q.설명)}</p><label>무엇을 했나요? 한 줄로 적으세요.<input id="qText" maxlength="100" minlength="2" required autocomplete="off"></label>${gain(q.경험치, q.골드)}${YN('완료 신청')}`, () => act('ask', { id: q.ID, text: $('#qText').value }, i => i.auto ? `보상을 받았습니다. +${q.경험치} 경험치` : '신청했습니다. 선생님이 확인하면 보상을 받습니다.')); },
  buy: e => { const { g, price } = S.shop.find(x => x.g.ID === e.id); sure('쿠폰 사기', `${esc(g.이름)} 쿠폰을 ${+price}골드에 삽니다.`, '사기', () => act('buy', { id: g.ID, price }, '쿠폰을 샀습니다. [내 방]에서 사용할 수 있습니다.')); },
  buyGear: e => { const g = S.gear.find(x => x[0] === e.id); sure('장비 사기', `${jo(g[2], '을', '를')} ${g[3]}골드에 삽니다.`, '사기', () => act('buyGear', { id: g[0] }, '새 장비를 바로 착용했습니다.')); },
  wear: e => act('wear', { id: e.id }),
  use: e => sure('쿠폰 사용', `${esc(by(S.coupons, e.id).이름)} 쿠폰을 사용하겠다고 선생님께 알립니다.`, '사용하기', () => act('useCoupon', { id: e.id }, '선생님께 알렸습니다.')),
  ok: e => act('judge', { ids: [e.id], ok: true }, '승인했습니다.'),
  okAll: () => { const ids = S.asks.map(a => a.ID); sure('모두 승인', `지금 보이는 ${ids.length}건을 모두 승인합니다.`, '승인', () => act('judge', { ids, ok: true }, i => (i.n || ids.length) + '건을 승인했습니다.')); },
  fBack: e => form('다시 도전으로 돌려보내기', [['reply', '학생에게 전할 말', 'text', 60]], { reply: '조금 더 자세히 적어 주세요.' }, v => act('judge', { ids: [e.id], ok: false, reply: v.reply }, '돌려보냈습니다. 학생이 다시 신청할 수 있습니다.'), '돌려보내기'),
  cp: e => act('coupon', { id: e.id, to: e.to }, { done: '사용 완료로 처리했습니다.', back: '학생에게 돌려주었습니다.', refund: '골드로 돌려주었습니다.' }[e.to]),
  pk: e => { gsave(); const n = +e.id; picked.has(n) ? picked.delete(n) : picked.add(n); render(); },
  pickAll: () => { gsave(); if (picked.size) picked.clear(); else S.students.filter(s => s.on).forEach(s => picked.add(s.no)); render(); },
  pr: e => { gsave(); giftForm.text = e.x; giftForm.stat = e.k; render(); },
  gift: async () => { gsave(); const nos = [...picked]; if (await act('gift', { nos, ...giftForm }, `${nos.length}명에게 보상을 주었습니다.`)) { picked.clear(); render(); } },
  fNotice: e => form(e.id ? '알림장 고치기' : '알림장 쓰기', [['종류', '종류', 'sel', ['알림장', '숙제', '준비물', '행사']], ['날짜', '날짜', 'date'], ['제목', '제목', 'text', 60], ['내용', '내용', 'area', 2000], ['고정', '맨 위에 고정', 'ck']], e.id ? by(S.notices, e.id) : { 종류: '알림장', 날짜: S.today, 제목: '오늘의 알림장' }, v => act('saveNotice', { ID: e.id, ...v }, '저장했습니다.')),
  fEvent: () => form('일정 넣기', [['날짜', '날짜', 'date'], ['제목', '일정 이름', 'text', 40]], { 날짜: S.today }, v => act('saveEvent', v, '저장했습니다.')),
  fQuest: e => form(e.id ? '퀘스트 고치기' : '퀘스트 만들기', [['제목', '이름', 'text', 30], ['설명', '설명', 'text', 120], ['주기', '반복', 'sel', ['매일', '매주', '한 번']], ['능력', '자라는 능력', 'sel', S.stats], ['경험치', '경험치', 'number', [0, 500]], ['골드', '골드', 'number', [0, 500]], ['자동', '확인 없이 바로 보상', 'ck'], ['사용', '학생에게 보이기', 'ck']], e.id ? by(S.quests, e.id) : { 주기: '매일', 능력: '지혜', 경험치: 10, 골드: 5, 사용: true }, v => act('saveQuest', { ID: e.id, ...v }, '저장했습니다.')),
  fGoods: e => form(e.id ? '상품 고치기' : '상품 만들기', [['이름', '이름', 'text', 30], ['설명', '설명', 'text', 120], ['그림', '그림', 'sel', S.pics], ['가격', '가격(골드)', 'number', [1, 9999]], ['재고', '남은 수량 (-1은 제한 없음)', 'number', [-1, 999]], ['주간제한', '1인당 주간 구입 횟수 (0은 제한 없음)', 'number', [0, 20]], ['사용', '학생에게 보이기', 'ck']], e.id ? { ...by(S.shop, e.id), 그림: picOf(by(S.shop, e.id).이름, by(S.shop, e.id).그림) } : { 가격: 100, 재고: -1, 주간제한: 1, 사용: true }, v => act('saveGoods', { ID: e.id, ...v }, '저장했습니다.')),
  shelf: e => { shelf = e.x; render(); },
  write: () => form('배움 기록하기', [['subject', '과목', 'sel', Object.keys(S.subjects).filter(k => k !== '이야기')], ['title', '제목', 'text', 40], ['text', '무엇을 알게 되었나요? 어떻게 이해했는지, 더 궁금한 것은 무엇인지도 적어 보세요. (10글자 이상)', 'area', 800], ['share', '친구들과 함께 보기 (선생님이 확인한 뒤 공개)', 'ck']], { share: true }, v => act('writeLearn', v, '기록했습니다. 선생님이 확인하면 보상을 받습니다.'), '보내기'),
  story: () => ask(`<h2>${esc(S.topic)}</h2>${[['나는', '무슨 일이 일어났고, 나는 무엇을 했나요?'], ['그러자', '그 일로 무엇이 달라졌나요?'], ['그래서', '나는 어떻게 했나요?'], ['그래서 결국 나는', '이야기는 어떻게 끝났나요?'], ['오늘 하루는', '한 문장으로 말하면 어떤 하루였나요?']].map(([k, p], i) => `<label>${k}<textarea id="st${i}" maxlength="150" style="min-height:72px" placeholder="${p}" ${i < 4 ? 'required' : ''}></textarea></label>`).join('')}<label class="ck"><input id="stS" type="checkbox" checked>친구들과 함께 보기 (선생님이 확인한 뒤 공개)</label>${YN('보내기')}`, () => act('writeLearn', { subject: '이야기', title: S.topic, share: $('#stS').checked, text: ['나는', '그러자', '그래서', '그래서 결국 나는', '오늘 하루는'].map((k, i) => $('#st' + i).value.trim() && k + ' ' + $('#st' + i).value.trim()).filter(Boolean).join('\n') }, '이야기를 보냈습니다. 선생님이 확인하면 보상을 받습니다.')),
  cheer: e => act('cheer', { id: e.id, k: +e.k }),
  dropL: e => { const r = by(S.learn, e.id), out = r.상태 === '확인'; sure(out ? '나눔 그만하기' : '기록 지우기', out ? '친구들의 서가에서 내립니다. 내 기록에는 그대로 남습니다.' : '지운 기록은 되돌릴 수 없습니다.', out ? '내리기' : '지우기', () => act('dropLearn', { id: e.id }, out ? '서가에서 내렸습니다.' : '지웠습니다.')); },
  okL: e => act('judgeLearn', { ids: [e.id], ok: true }, '확인했습니다.'),
  okAllL: () => { const ids = S.learn.filter(r => r.상태 === '대기').map(r => r.ID); sure('모두 확인', `지금 보이는 ${ids.length}건을 모두 확인합니다. 함께 보기로 정한 기록은 바로 공개되므로 내용을 먼저 읽어 주세요.`, '확인', () => act('judgeLearn', { ids, ok: true }, i => (i.n || ids.length) + '건을 확인했습니다.')); },
  fL: e => form(e.ok ? '답글 쓰고 확인' : '다시 써 보기로 돌려보내기', [['reply', '학생에게 전할 말', 'text', 100]], { reply: e.ok ? '' : '배운 내용을 조금 더 자세히 써 보세요.' }, v => act('judgeLearn', { ids: [e.id], ok: !!e.ok, reply: v.reply }, e.ok ? '확인했습니다.' : '돌려보냈습니다.'), e.ok ? '확인' : '돌려보내기'),
  hideL: e => act('hideLearn', { id: e.id }, '바꾸었습니다.'),
  save: () => form('저금하기', [['n', `맡길 골드 (주머니에 ${+S.me.gold})`, 'number', [1, S.me.gold]]], { n: Math.min(S.me.gold, 10) }, v => act('bank', { n: v.n }, `${v.n}골드를 맡겼습니다.`), '맡기기'),
  take: () => form('저금 찾기', [['n', `찾을 골드 (통장에 ${+S.me.bank})`, 'number', [1, S.me.bank]]], { n: Math.min(S.me.bank, 10) }, v => act('bank', { n: -v.n }, `${v.n}골드를 찾았습니다.`), '찾기'),
  speak: () => ask(`<h2>의견 보내기</h2><label>우리 반에 바라는 점이나 제안을 적으세요. 까닭도 함께 쓰면 좋습니다.<textarea id="vText" minlength="5" maxlength="300" required></textarea></label>${YN('보내기')}`, () => act('writeVoice', { text: $('#vText').value }, '의견을 보냈습니다.')),
  agree: e => act('agree', { id: e.id }),
  fVoice: e => { const v = by(S.voices, e.id); form('의견에 답하기', [['status', '진행 상태', 'sel', S.voice], ['reply', '답글', 'area', 300], ['open', '이름 없이 모두에게 공개', 'ck']], { status: v.상태, reply: v.답글, open: v.공개 }, x => act('answer', { id: v.ID, ...x }, '저장했습니다.')); },
  check: e => act('check', { id: e.id }),
  seenBy: e => { const n = by(S.notices, e.id), all = S.students.filter(s => s.on), no = all.filter(s => !n.done.includes(s.no)); ask(`<h2>${esc(n.제목)}</h2><p>확인한 학생 ${all.length - no.length}명, 아직인 학생 ${no.length}명입니다.</p>${no.length ? `<h3 style="margin-top:12px">아직 확인하지 않은 학생</h3><p>${no.map(s => `<span class="tag">${nm(s.no)}</span>`).join(' ')}</p>` : ''}<div class="acts"><button value="no">닫기</button></div>`); },
  fFile: e => form(e.id ? '자료 고치기' : '자료 올리기', [['종류', '종류', 'sel', S.fileKinds], ['날짜', '날짜', 'date'], ['제목', '자료 이름', 'text', 60], ['링크', '링크 (https://로 시작)', 'text', 500]], e.id ? by(S.files, e.id) : { 종류: '한글', 날짜: S.today }, v => act('saveFile', { ID: e.id, ...v }, '저장했습니다.')),
  fRoles: () => form('1인 1역이 하는 일', [['t', '한 줄에 하나씩, 역할 | 하는 일. 역할 이름은 [모험가]에서 정한 이름과 같아야 합니다.', 'area', 3000]], { t: S.roles.map(r => r.join(' | ')).join('\n') }, v => act('settings', { roles: v.t.split('\n').map(l => l.split('|').map(x => x.trim())).filter(l => l[0]) }, '저장했습니다.')),
  goal: () => form('목표 정하기', [['text', '무엇을 위해 모으나요? (예: 자리 선택권)', 'text', 20], ['n', '목표 골드', 'number', [50, 99999]]], { n: Math.max(100, S.me.bank + 50) }, v => act('goal', v, '목표를 정했습니다. 응원합니다!'), '정하기'),
  noGoal: () => sure('목표 바꾸기', '지금 목표를 내려놓고 새로 정합니다. 저금한 골드는 그대로입니다.', '바꾸기', () => act('goal', { off: 1 }, '새 목표를 정해 보세요.')),
  put: e => { const q = S.quotes.find(x => x.id === e.id), room = Math.min(S.me.gold, S.invest.max - S.me.hold.reduce((a, h) => a + h.cost, 0)); if (room < 1) return toast(`투자는 모두 합쳐 ${S.invest.max}골드까지 할 수 있습니다.`); form(`${esc(q.name)}에 투자하기`, [['n', `넣을 골드 (${room}까지). 값이 내려가면 넣은 것보다 적게 돌려받습니다.`, 'number', [1, room]]], { n: Math.min(10, room) }, v => act('invest', { id: e.id, n: v.n }, `${v.n}골드를 투자했습니다.`), '투자하기'); },
  pull: e => { const h = S.me.hold.find(x => x.id === e.id); form('투자한 골드 찾기', [['n', `찾을 골드 (지금 값 ${+h.now}골드)`, 'number', [1, h.now]]], { n: h.now }, v => act('invest', { id: e.id, n: -v.n }, `${v.n}골드를 찾았습니다.`), '찾기'); },
  badge: e => act('pin', { id: e.id }),
  menu: e => { const off = hasMenu(e.id), next = off ? S.menu.filter(k => k !== e.id) : S.menu.concat(e.id), go = () => act('settings', { menu: next }, off ? '메뉴를 껐습니다.' : '메뉴를 켰습니다.');
    off && e.id === 'bank' ? sure('은행 끄기', '학생이 저금하고 투자한 골드는 모두 주머니로 돌아가고, 목표 저축은 비워집니다. 물가도 쓰지 않습니다.', '끄기', go) : go(); },
  openWall: async e => { if (busy) return; view = 'wall'; wall = { ID: e.id }; render(); wallTouch = Date.now(); if (!await wallDo(id => call('wall', { id }))) { wall = null; render(); } scrollTo({ top: $('nav').offsetTop - 8 }); },
  newPost: e => compose({ col: e.x || 0 }),
  editPost: e => compose({}, wall.posts.find(p => p.ID === e.id)),
  dropPost: e => sure('쪽지 지우기', '사진과 댓글도 함께 지워지며 되돌릴 수 없습니다.', '지우기', () => wallDo(() => call('dropPost', { id: e.id }), '지웠습니다.')),
  heart: e => wallDo(() => call('heart', { id: e.id })),
  dropTalk: e => sure('댓글 지우기', '이 댓글을 지웁니다.', '지우기', () => wallDo(() => call('dropTalk', { id: e.id }), '지웠습니다.')),
  showPost: e => wallDo(() => call('showPost', { id: e.id, on: !!e.x }), e.x ? '모두에게 보입니다.' : '쓴 학생과 선생님만 볼 수 있습니다.'),
  zoom: e => { if (!shots.has(e.id)) return; ask(`<img class="big" src="${esc(shots.get(e.id))}" alt="크게 본 사진"><div class="acts"><button value="no">닫기</button></div>`).className = 'wide'; },
  fWall: e => { const w = e.id && by(S.walls, e.id); form(w ? '담벼락 고치기' : '담벼락 만들기', [['제목', '이름', 'text', 40], ['설명', '안내 글', 'text', 200], ['칸', '나눌 칸 (쉼표로 구분, 비우면 자유롭게 붙입니다. 예: 1모둠, 2모둠)', 'text', 200], ['색', '배경', 'sel', S.wallColors], ['댓글', '학생 댓글 받기', 'ck'], ['확인', '학생 쪽지는 선생님이 확인한 뒤 보이기', 'ck'], ['열림', '열어 두기 (끄면 학생은 보기만 합니다)', 'ck']], w || { 색: S.wallColors[0], 댓글: true, 열림: true }, v => act('saveWall', { ID: e.id, ...v }, '저장했습니다.')); },
  dropWall: e => sure('담벼락 지우기', '쪽지, 댓글, 사진이 모두 지워지며 되돌릴 수 없습니다.', '지우기', () => act('dropWall', { id: e.id }, '지웠습니다.')),
  saveInv: () => act('settings', { invest: $('#iOn').checked, investMax: $('#iMax').value }, '저장했습니다.'),
  fQuote: () => form('시세 직접 넣기', S.quotes.map(q => [q.id, `${esc(q.name)} 지수`, 'number', [1, 9999999]]), Object.fromEntries(S.quotes.map(q => [q.id, q.now || ''])), v => act('setQuotes', { v }, '시세를 저장했습니다.')),
  saveBank: () => act('settings', { rate: $('#bRate').value, cap: $('#bCap').value, market: $('#bOn').checked, ...($('#bBase') ? { base: $('#bBase').value } : {}) }, '저장했습니다. 기준 골드는 다음 월요일 물가부터 반영됩니다.'),
  pay: () => form('1인 1역 주급', [['gold', '한 사람에게 줄 골드', 'number', [1, 200]]], { gold: 20 }, v => act('payRoles', v, i => (i.n || '') + '명에게 주급을 주었습니다.'), '주기'),
  cat: e => { kit.cats.has(e.x) ? kit.cats.delete(e.x) : kit.cats.add(e.x); if (!kit.cats.size) kit.cats = new Set(Object.keys(TOPICS)); render(); },
  drawT: () => { const pool = [...kit.cats].flatMap(k => TOPICS[k]).filter(t => t !== kit.topic && t !== S.topic); spin(() => { kit.topic = pool[Math.floor(Math.random() * pool.length)]; }); },
  setT: () => act('settings', { topic: kit.topic }, '학생 화면에 걸었습니다. 마을과 배움 도서관에 나타납니다.'),
  noTopic: () => { kit.topic = ''; act('settings', { topic: '' }, '주제를 내렸습니다.'); },
  fTopic: () => form('상상 주제 직접 쓰기', [['topic', '주제', 'text', 80]], { topic: S.topic || '만약 오늘 ' }, v => { kit.topic = v.topic; return act('settings', v, '학생 화면에 걸었습니다.'); }),
  away: e => { const n = +e.id; kit.away.has(n) ? kit.away.delete(n) : kit.away.add(n); kit.teams = null; render(); },
  size: e => { kit.size = +e.x; render(); },
  fApart: () => form('떨어질 짝 정하기', [['t', '같은 모둠이 되지 않을 두 학생의 번호를 한 줄에 한 쌍씩 적으세요. 예: 3, 7 (저장되지 않으며, TV 화면을 끄고 입력하는 것이 좋습니다.)', 'area', 300]], { t: kit.apart.map(p => p.join(', ')).join('\n') }, v => { kit.apart = v.t.split('\n').map(l => (l.match(/\d+/g) || []).slice(0, 2).map(Number)).filter(p => p.length === 2 && p[0] !== p[1]); render(); }),
  team: () => { const r = teamUp(S.students.filter(s => s.on && !kit.away.has(s.no)).map(s => s.no), kit.size, kit.apart, kit.teams || kit.last); kit.teams = kit.last = r.teams; render(); if (r.bad) toast('조건을 모두 지킬 수 없는 편성입니다. 모둠 수나 짝을 바꾸어 보세요.'); },
  one: () => { let p = S.students.filter(s => s.on && !kit.away.has(s.no)).map(s => s.no), left = p.filter(n => !kit.seen.has(n)); if (!left.length) { kit.seen.clear(); left = p; } spin(() => { kit.one = left[Math.floor(Math.random() * left.length)]; }, () => kit.seen.add(kit.one)); },
  oneAll: () => { kit.seen.clear(); kit.one = 0; render(); },
  open: () => act('settings', { shopOpen: !S.shopOpen }, S.shopOpen ? '상점을 닫았습니다.' : '상점을 열었습니다.'),
  del: e => sure('지우기', '지운 내용은 되돌릴 수 없습니다. 지우시겠습니까?', '지우기', () => act('remove', { table: e.t, id: e.id }, '지웠습니다.')),
  fBoss: e => { const b = by(S.bosses, e.id); form(esc(b.이름) + ' 전투 시작', [['체력', '보스 체력', 'number', [50, 999999]], ['보상', '물리쳤을 때 학급 보상', 'text', 40]], { 체력: Math.max(500, S.total * 500), 보상: b.보상 }, v => act('boss', { ID: b.ID, to: 'start', ...v }, '보스가 나타났습니다!'), '전투 시작'); },
  fPrize: e => form('학급 보상 바꾸기', [['보상', '학급 보상', 'text', 40]], by(S.bosses, e.id), v => act('boss', { ID: e.id, 보상: v.보상 }, '저장했습니다.')),
  paid: e => act('boss', { ID: e.id, to: 'paid' }, '기록했습니다. 다음 보스를 고를 수 있습니다.'),
  fMan: e => { const s = who(+e.id); form(`${s.no}번 정보 고치기`, [['nick', '별명 (비우면 학생이 다시 만듭니다)', 'text', 8], ['role', '1인 1역', 'text', 20], ['on', '활동 중 (전출 등으로 쉬는 학생은 해제)', 'ck']], s, v => act('saveStudent', { no: s.no, ...v }, '저장했습니다.')); },
  pin: e => sure('새 PIN 만들기', `${nm(+e.id)}의 PIN을 새로 만듭니다. 이전 PIN은 쓸 수 없습니다. 잠긴 학생은 잠금도 풀립니다.`, '만들기', async () => { if (await act('newPin', { no: +e.id }, '새 PIN을 만들었습니다.')) { const s = who(+e.id); setTimeout(() => ask(`<h2>${nm(s.no)}의 새 PIN</h2><p class="px" style="font-size:40px;text-align:center">${esc(s.pin)}</p><div class="acts"><button value="no">닫기</button></div>`), 0); } }),
  add: () => sure('모험가 추가', '다음 번호로 학생 1명을 추가합니다.', '추가', () => act('addStudents', { n: 1 }, '추가했습니다.')),
  hist: e => history(+e.id),
  cards: () => { const c = S.students.filter(s => s.on).map(s => `<div>모험가 ${s.no}번<b>${esc(s.pin)}</b><small>PIN은 혼자만 알고 있기</small></div>`).join(''); $('#paper').innerHTML = c; ask(`<h2>PIN 카드</h2><p class="mut" style="margin-bottom:12px">인쇄한 뒤 잘라서 한 장씩 나누어 줍니다. 화면을 TV에 띄우지 않도록 주의하세요.</p><div class="cards">${c}</div><div class="acts"><button value="no">닫기</button><button type="button" class="go" id="prn">인쇄</button></div>`); $('#prn').onclick = () => { if (window.DEMO_API) toast('설치한 홈페이지에서 인쇄할 수 있습니다.'); else { $('#dlg').close(); print(); } }; },
  undo: e => sure('보상 취소', '이 보상으로 받은 경험치와 골드를 되돌립니다. 실수로 준 보상을 바로잡을 때만 사용하세요.', '취소하기', () => act('undo', { id: e.id }, '되돌렸습니다.')),
  saveTT: () => act('settings', { timetable: Array.from({ length: 6 }, (_, i) => [0, 1, 2, 3, 4].map(j => $(`#tt${i}${j}`).value)) }, '시간표를 저장했습니다.'),
  saveSet: () => act('settings', { starOn: $('#sStar').checked, ddayName: $('#sDn').value, ddayDate: $('#sDd').value, cls: $('#sCls').value, hello: $('#sHello').value, daily: $('#sDaily').value, links: $('#sLinks').value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(l => l.length === 2) }, '저장했습니다.')
};
function lookDlg() { ask(`<h2>모습 바꾸기</h2><div class="stage" style="margin-bottom:12px">${spr(heroCv({ look: draft, job: S.me.job, gear: S.me.gear }), 4)}</div>${looks(draft).replace(/<button /g, '<button type="button" ')}${YN()}`, () => act('look', { look: draft }, '모습을 바꾸었습니다.')); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-v]'); if (!b || b.disabled) return;
  if (b.dataset.v) return go(b.dataset.v); DO[b.dataset.a](b.dataset);
});

/* 로그인 */
let mode = 'S';
$('#login').addEventListener('click', e => { const m = e.target.dataset && e.target.dataset.m; if (!m) return; mode = m; $$('#login [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m)); $('#fS').hidden = m !== 'S'; $('#fT').hidden = m !== 'T'; });
$('#login').addEventListener('submit', e => { e.preventDefault(); signIn(mode === 'S' ? 'login' : 'loginT', mode === 'S' ? { no: $('#lNo').value, pin: $('#lPin').value } : { pass: $('#lPass').value }); });
async function signIn(a, d) {
  if (busy) return; busy = true; document.body.classList.add('busy'); $('#lMsg').textContent = '문을 두드리는 중입니다...';
  try { const r = await call(a, d); token = r.token; keep.set(token); S = r.state; shown = 0; $('#lPin').value = $('#lPass').value = $('#lMsg').textContent = ''; view = S.who === 'T' ? 'inbox' : 'home'; render(); rewards(); }
  catch (e) { $('#lMsg').textContent = e.message; } finally { busy = false; document.body.classList.remove('busy'); }
}

/* ───────── 마을 풍경 ───────── */
const Town = (() => {
  const W = 990, H = 176, G = 140, cv = $('#scene'), x = cv.getContext('2d'), signs = $('#signs'); let k = 3, vw = 400, cam = 0, folk = [], hero = null, flakes = [], t = 0, sea, bg, near;
  const tint = m => { sea = season(m); const far = document.createElement('canvas'); far.width = W; far.height = H; const c = far.getContext('2d'), R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
    const [a, b] = sea.sky; for (let i = 0; i < 9; i++) { const mix = i / 8, p = h => [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16)), A = p(a), B = p(b); R(0, i * 14, W, 14, `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * mix)).join()})`); }
    for (let i = 0; i < W; i++) { const h1 = 52 + Math.round(16 * Math.sin(i / 47) + 9 * Math.sin(i / 19 + 1)), h2 = 34 + Math.round(9 * Math.sin(i / 31 + 2) + 4 * Math.sin(i / 11)); R(i, G - h1 - 14, 1, h1 + 20, tone(sea.sky[0], -.12)); if (h1 > 66) R(i, G - h1 - 14, 1, h1 - 64 + (i % 3), '#ffffff'); R(i, G - h2 - 4, 1, h2 + 10, sea.hill); R(i, G - h2 - 4, 1, 2, tone(sea.hill, .3)); }
    bg = far; const f = document.createElement('canvas'); f.width = W; f.height = H; const g = f.getContext('2d'), Q = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
    const trees = [tree(sea.leaf, 1), tree(sea.leaf, 0)];[[-14, 0], [92, 1], [176, 1], [276, 0], [344, 0], [466, 1], [562, 0], [668, 1], [800, 0], [862, 1], [962, 0]].forEach(([p, s]) => g.drawImage(trees[s], p, G - 56 + s * 2));
    Q(0, G, W, H - G, sea.grass); for (let i = 0; i < W; i += 4) { const h = (i * 7 % 5) >> 1; Q(i, G - h, 2, h, sea.grass); Q(i + 2, G + 2, 2, 1, sea.g2); }
    Q(0, G + 8, W, 22, '#d9b98a'); Q(0, G + 8, W, 1, '#b8946a'); Q(0, G + 29, W, 2, '#b8946a'); for (let i = 0; i < W; i += 13) { Q(i, G + 12 + i * 5 % 14, 5, 2, '#c7a474'); Q(i + 6, G + 17 + i * 3 % 9, 3, 1, '#ecd2a8'); } Q(0, H - 5, W, 5, tone(sea.g2, -.12)); for (let i = 0; i < W; i += 3) Q(i, H - 5 - i * 11 % 3, 2, 3, tone(sea.g2, -.12));
    SPOTS.forEach(([id, px]) => { const h = houseCv(id); Q(px + 4, G + 1, h.width - 8, 4, tone(sea.g2, -.2)); g.drawImage(h, px, G + 3 - h.height); if (m === 12 || m < 3) { for (let i = 6; i < h.width - 6; i += 2) { const d = g.getImageData(px + i, 0, 1, G).data; for (let y = 0; y < G; y++) if (d[y * 4 + 3] && d[y * 4] < 60 && y > G - h.height - 2) { Q(px + i, y - 1, 2, 3, '#ffffff'); break; } } } });
    [[112, 4], [196, 4], [296, 4], [484, 4], [583, 4], [686, 4], [806, 4]].forEach(([p]) => { Q(p, G - 24, 2, 30, INK); Q(p - 3, G - 31, 8, 8, INK); Q(p - 2, G - 30, 6, 6, '#ffe27a'); Q(p - 1, G - 29, 2, 2, '#ffffff'); });
    near = f; flakes = sea.fall ? Array.from({ length: 34 }, (_, i) => ({ x: i * 53 % W, y: i * 37 % H, s: .25 + i % 4 * .12 })) : []; };
  const labels = () => {
    const T = S && S.who === 'T'; signs.innerHTML = (S && (T || S.me.nick) ? SPOTS.map(([id, px, n, vs, vt], i) => { const v = T ? vt : vs; if (!tabs().some(t => t[0] === v)) return ''; const name = T ? TABS.T.find(q => q[0] === vt)[1] : n, c = T ? waits(vt) : 0; return `<button data-i="${i}" class="${v === view ? 'on' : ''}">${name}${c ? `<i>${c}</i>` : ''}</button>`; }).join('') : '') + folk.map(f => `<span class="${f.me ? 'me' : ''}">${esc(f.d.nick)}</span>`).join('');
    folk.forEach((f, i) => { f.el = signs.querySelectorAll('span')[i]; f.w = f.el.offsetWidth; }); $$('button', signs).forEach(b => { const q = SPOTS[b.dataset.i], h = houseCv(q[0]); b._x = q[1] + h.width / 2; b._y = Math.max(24, G + 3 - h.height + { notice: 14, clock: 44, hall: 34, shop: 6, gate: 24, home: 16, lib: 16, bank: 40, wall: 4 }[q[0]]); b._w = b.offsetWidth; b.onclick = () => { walk(b._x); go(S.who === 'T' ? q[4] : q[3]); }; }); };
  const walk = px => { if (hero) hero.to = Math.max(12, Math.min(W - 12, px)); else cam = px - vw / 2; };
  function sync() {
    const list = !S ? [] : (S.me && S.me.nick ? [{ ...S.me, me: 1 }] : []).concat(S.mates || []);
    const old = folk; folk = list.map((d, i) => { const o = old.find(f => f.d.nick === d.nick); return Object.assign(o || { x: d.me ? 424 : 24 + ((i * 7 + 3) % Math.max(1, list.length)) * (W - 120) / Math.max(1, list.length), y: d.me ? 167 : 152 + i * 5 % 13, to: null, wait: 40 + i * 23 }, { d, me: !!d.me }); }); hero = folk.find(f => f.me) || null; labels(); place(); draw(); }
  function place() { const c = Math.round(cam); folk.forEach(f => { f.el.style.transform = `translate(${Math.round((f.x - c) * k - f.w / 2)}px,${Math.round((f.y - 42) * k)}px)`; }); $$('button', signs).forEach(b => { b.style.transform = `translate(${Math.round((b._x - c) * k - b._w / 2)}px,${Math.round(b._y * k)}px)`; }); }
  function draw() {
    if (!bg) return; const c = Math.round(cam); x.clearRect(0, 0, vw, H); x.drawImage(bg, -Math.round(c * .4), 0); if (vw + c * .4 > W) x.drawImage(bg, W - 2 - Math.round(c * .4), 0);
    x.fillStyle = '#ffffff';[[30, 22, 1], [190, 12, .7], [330, 30, 1.1], [520, 16, .8]].forEach(([p, y, s]) => { const q = Math.round((p + t * .05 * s) % (W + 60)) - 40 - Math.round(c * .2); x.fillRect(q, y + 4, 34, 6); x.fillRect(q + 6, y, 14, 5); x.fillRect(q + 16, y - 3, 10, 8); });
    x.drawImage(near, -c, 0); const b = S && boss(); if (b && b.상태 === '전투') { const s = bossCv(b.그림); x.drawImage(s, 812 - c, G + 14 - s.height + (t >> 4) % 2 * 2); }
    folk.slice().sort((a, b) => a.y - b.y).forEach(f => { const mv = f.to !== null, st = mv ? 1 + (t >> 2) % 2 : 0, s = heroCv(f.d, st), px = Math.round(f.x - 18 - c), py = Math.round(f.y - 36); x.fillStyle = 'rgba(42,31,61,.28)'; x.fillRect(px + 10, py + 36, 16, 2); if (f.flip) { x.save(); x.translate(px + 36, py); x.scale(-1, 1); x.drawImage(s, 0, 0); x.restore(); } else x.drawImage(s, px, py); const p = (f.d.gear || {})['동료']; if (p) x.drawImage(petCv(p), px + (f.flip ? 28 : -8), py + 22 - (mv ? (t >> 2) % 2 : (t >> 4) % 2)); });
    if (sea.fall) { x.fillStyle = sea.fall; flakes.forEach(f => x.fillRect(Math.round(((f.x + Math.sin(t / 30 + f.y / 20) * 5 - c * .8) % W + W) % W), Math.round(f.y), 2, 2)); }
    const h = new Date().getHours(); if (h >= 19 || h < 6) { x.fillStyle = 'rgba(38,28,92,.34)'; x.fillRect(0, 0, vw, H); }
  }
  function tick() {
    t++; folk.forEach(f => { if (f.to !== null) { const d = f.to - f.x, v = f.me ? 2.6 : .8; if (Math.abs(d) <= v) { f.x = f.to; f.to = null; f.wait = 60 + Math.random() * 160; } else { f.x += Math.sign(d) * v; f.flip = d < 0; } } else if (!f.me && --f.wait < 0) f.to = Math.max(16, Math.min(W - 90, f.x + (Math.random() - .5) * 130)); }); flakes.forEach(f => { f.y += f.s; if (f.y > H) f.y = -2; });
    const want = Math.max(0, Math.min(W - vw, (hero ? hero.x : S ? cam + vw / 2 : W * .5) - vw / 2)); cam += (want - cam) * (calm ? 1 : .12); if (Math.abs(want - cam) < .3) cam = want; place(); draw();
  }
  function size() { const w = cv.parentNode.clientWidth, tall = innerHeight; k = Math.max(w > 640 ? 2 : 1.6, w / W); if (H * k > tall * .52) k = Math.max(w / W, Math.min(k, Math.max(1.6, tall * .52 / H))); vw = Math.min(W, Math.ceil(w / k)); cv.width = vw; cv.height = H; cv.style.width = vw * k + 'px'; cam = Math.max(0, Math.min(W - vw, (hero ? hero.x : W / 2) - vw / 2)); if (sea) { place(); draw(); } }
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); walk((e.clientX - r.left) / k + cam); if (calm) tick(); });
  tint(new Date().getMonth() + 1); size(); addEventListener('resize', size); let last = 0, seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv);
  const loop = n => { requestAnimationFrame(loop); if (!seen || document.hidden || n - last < 45) return; last = n; tick(); };
  if (calm) setInterval(() => { if (hero && hero.to !== null) { hero.x = hero.to; hero.to = null; tick(); } }, 200); else requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { labels(); place(); });
  return { sync };
})();

/* 오프닝: 접속할 때 한 번만 나오고 언제든 건너뛸 수 있습니다 */
function intro() {
  let seen; try { seen = sessionStorage.getItem('opening'); sessionStorage.setItem('opening', '1'); } catch (e) { }
  if (seen || calm) return;
  const d = document.createElement('dialog'), J = ['기사', '마법사', '궁수', '치유사', '음유시인', '발명가'], W = [{ 등: 'capeR' }, { 머리: 'witch' }, { 머리: 'bunny' }, { 머리: 'flower' }, { 머리: 'horn', 등: 'bag' }, {}]; d.id = 'intro'; d.setAttribute('aria-label', '오프닝');
  d.innerHTML = `<div class="sky">${Array.from({ length: 26 }, (_, i) => `<i style="left:${i * 37 % 100}%;animation-delay:${-(i * 53 % 60) / 10}s;animation-duration:${5 + i % 4}s"></i>`).join('')}<p class="say1">모험의 문이 열립니다</p><p class="say2">오늘도 함께, 한 걸음 더</p><div class="door">${spr(houseCv('gate'), innerWidth < 600 ? 2.2 : 3.4)}</div><div class="line">${J.map((job, i) => `<span style="animation-delay:${.5 + i * .16}s">${spr(heroCv({ job, look: { hair: i, hc: (i * 3 + 1) % 8, skin: i % 4, cloth: i }, gear: W[i] }), innerWidth < 600 ? 1.6 : 2.6)}</span>`).join('')}</div><button class="sm">건너뛰기</button></div>`;
  document.body.append(d); paint(d); d.showModal(); let over = 0; const end = () => { if (over++) return; d.classList.add('bye'); setTimeout(() => { d.close(); d.remove(); rewards(); }, 380); };
  $('button', d).onclick = end; d.addEventListener('cancel', e => { e.preventDefault(); end(); }); setTimeout(end, 4600);
}

/* 시작 */
intro();
let away = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (S && token && Date.now() - away > 60000 && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && ['home', 'inbox', 'boss', 'quest'].includes(view)) act('state', {}); });
window.GUILD = { signIn, out: () => DO.out() };
render(); token = keep.get();
if (window.DEMO_API) { token = ''; }
else (async () => { try { if (token) { const r = await call('state'); S = r.state; view = S.who === 'T' ? 'inbox' : 'home'; render(); rewards(); } else { title = await call('hello'); render(); } } catch (e) { $('#lMsg').textContent = e.message; } })();
