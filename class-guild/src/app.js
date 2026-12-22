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
  S: [['home', '마을'], ['notice', '알림장'], ['quest', '퀘스트'], ['shop', '상점'], ['boss', '보스'], ['me', '내 방'], ['plan', '일정']],
  T: [['inbox', '확인함'], ['gift', '보상 주기'], ['notice', '알림장'], ['plan', '일정·시간표'], ['quest', '퀘스트'], ['shop', '상점'], ['boss', '보스'], ['people', '모험가'], ['setup', '설정·기록']]
};
const SPOTS = [['home', 26, '내 방', 'me', 'people'], ['notice', 122, '알림장', 'notice', 'notice'], ['clock', 206, '일정', 'plan', 'plan'], ['hall', 274, '퀘스트', 'quest', 'inbox'], ['shop', 398, '상점', 'shop', 'shop'], ['gate', 500, '보스', 'boss', 'boss']];

function render() {
  REG = []; const T = S && S.who === 'T'; if (S) title = S;
  $('#cls').innerHTML = `${esc(title.cls)}${title.hello ? `<small>${esc(title.hello)}</small>` : ''}`;
  $('#login').hidden = !!S; $('#main').hidden = !S; Town.sync();
  if (!S) return;
  const made = T || S.me.nick; if (!T && !made) view = 'create'; else if (view === 'create' || !TABS[S.who].some(t => t[0] === view)) view = T ? 'inbox' : 'home';
  $('#hud').hidden = !made; $('nav').hidden = !made;
  const m = S.me, inbox = T ? S.asks.length + S.coupons.length : 0;
  $('#hud').innerHTML = T ? `<div class="who"><b>길드 마스터 (선생님)</b><p class="mut">이번 주 ${+S.weekCount}명이 모험했습니다. 전체 ${+S.total}명</p></div><div class="acts"><button data-a="reload" class="sm">새로고침</button><button data-a="full" class="sm">전체 화면</button><button data-a="out" class="sm">나가기</button></div>`
    : made ? `<div class="face">${spr(heroCv(m), 2)}</div><div class="who"><b>${esc(m.nick)}</b> <span class="tag">${rank(m.lv.lv)} ${esc(m.job)}</span><div class="xp"><span>Lv.${m.lv.lv}</span><div class="bar"><i style="width:${m.lv.cur / m.lv.need * 100}%"></i></div><span>${m.lv.lv >= S.maxLv ? '최고 레벨' : m.lv.cur + '/' + m.lv.need}</span></div></div><span class="coin">${ic('골드', 3)}${+m.gold}</span><div class="acts"><button data-a="reload" class="sm">새로고침</button><button data-a="out" class="sm">나가기</button></div>` : '';
  $('nav').innerHTML = TABS[S.who].map(([k, n]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}" ${k === view ? 'aria-current="page"' : ''}>${n}${k === 'inbox' && inbox ? `<i>${inbox}</i>` : ''}</button>`).join('');
  $('#view').innerHTML = (T ? VT : VS)[view](); paint();
}
function go(v) { view = v; if (S.who === 'S' || v !== 'gift') picked.clear(); render(); const n = $('nav button.on'); if (n) n.parentNode.scrollLeft = n.offsetLeft - 80; }

/* 공용 조각 */
const noticeRow = (n, T) => `<div class="row"><div class="t"><p><span class="tag ${esc(n.종류)}">${esc(n.종류)}</span> <span class="mut">${md(n.날짜)}${n.고정 ? ' · 고정' : ''}</span></p><h3>${esc(n.제목)}</h3><p class="pre">${esc(n.내용)}</p></div>${T ? `<div class="acts"><button class="sm" data-a="fNotice" data-id="${esc(n.ID)}">고치기</button><button class="sm" data-a="del" data-t="알림장" data-id="${esc(n.ID)}">지우기</button></div>` : ''}</div>`;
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
    return `<div class="grid"><div class="box"><div class="head"><h2>오늘의 소식</h2><button class="sm" data-v="notice">모두 보기</button></div>${(n.length ? n : S.notices.slice(0, 2)).map(x => noticeRow(x)).join('') || empty('아직 소식이 없습니다.')}</div>
    <div class="box"><div class="head"><h2>오늘의 퀘스트</h2><span class="tag">${+S.used} / ${+S.daily}</span></div>${left.length && S.used < S.daily ? left.slice(0, 4).map(({ q }) => `<div class="row"><span title="${esc(q.능력)}">${ic(q.능력, 3)}</span><div class="t"><h3>${esc(q.제목)}</h3><p class="mut">${+q.경험치} 경험치 · ${+q.골드} 골드</p></div><button class="sm" data-a="ask" data-id="${esc(q.ID)}">완료</button></div>`).join('') : empty('오늘의 모험을 모두 마쳤습니다.')}</div>
    <div class="stack2"><div class="box"><h2 style="margin-bottom:8px">성문 소식</h2>${b ? `<div style="display:flex;gap:12px;align-items:center">${spr(bossCv(b.그림), 1.5)}<div style="flex:1"><h3>${esc(b.이름)}</h3><p class="mut">보상: ${esc(b.보상)}</p><div class="bar hp" style="margin-top:6px"><i style="width:${b.남은체력 / b.체력 * 100}%"></i></div></div></div>` : empty('지금은 평화롭습니다.')}</div>
    <div class="box"><h2>다가오는 일정</h2>${S.events.slice(0, 3).map(e => eventRow(e)).join('') || empty('예정된 일정이 없습니다.')}</div></div></div>`;
  },
  notice: () => `<div class="box"><h2>알림장</h2>${S.notices.map(n => noticeRow(n)).join('') || empty('아직 알림장이 없습니다.')}</div>`,
  quest: () => `<div class="head" style="color:#fff"><h2>퀘스트 게시판</h2><span class="px">오늘 ${+S.used} / ${+S.daily}개 도전</span></div><div class="grid">${S.quests.map(({ q, done }) => `<div class="box quest ${done ? 'done' : ''}"><div style="display:flex;gap:10px;align-items:center">${ic(q.능력, 3)}<h3 style="flex:1">${esc(q.제목)}</h3><span class="tag ${esc(q.주기.replace(' ', ''))}">${esc(q.주기)}</span></div><p>${esc(q.설명)}</p>${gain(q.경험치, q.골드)}<div class="foot"><span class="mut">${esc(q.능력)}${q.자동 ? ' · 바로 보상' : ' · 선생님 확인'}</span><button class="${done ? '' : 'go'} sm" data-a="ask" data-id="${esc(q.ID)}" ${done || S.used >= S.daily ? 'disabled' : ''}>${done ? '신청함' : S.used >= S.daily ? '내일 다시' : '완료했습니다'}</button></div></div>`).join('')}</div>
    <div class="box" style="margin-top:14px"><h2>나의 신청</h2>${S.asks.map(a => `<div class="row"><span class="tag ${esc(a.상태)}">${{ 대기: '확인 중', 승인: '완료', 다시: '다시 도전' }[a.상태] || ''}</span><div class="t"><h3>${esc(a.제목)}</h3><p>${esc(a.한줄)}</p>${a.답글 ? `<p><b>선생님:</b> ${esc(a.답글)}</p>` : ''}</div><span class="mut">${esc(a.시각.slice(5))}</span></div>`).join('') || empty('첫 퀘스트에 도전해 보세요.')}</div>`,
  shop: () => {
    const g = S.me.gold, lv = S.me.lv.lv;
    return `<div class="box"><div class="head"><h2>쿠폰 상점</h2>${S.shopOpen ? '' : '<span class="tag 다시">지금은 쉬는 시간</span>'}</div><div class="gear" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${S.shop.map(({ g: x, left }) => `<div><h3>${esc(x.이름)}</h3><p>${esc(x.설명)}</p><p class="mut">${x.주간제한 > 0 ? '이번 주 ' + left + '번 남음' : '횟수 제한 없음'}${x.재고 >= 0 ? ' · 남은 수량 ' + +x.재고 : ''}</p><button class="sm" data-a="buy" data-id="${esc(x.ID)}" ${!S.shopOpen || !left || x.재고 === 0 || g < x.가격 ? 'disabled' : ''}>${ic('골드')}${+x.가격}</button></div>`).join('') || empty('상품을 준비하고 있습니다.')}</div></div>
    <div class="box" style="margin-top:14px"><h2 style="margin-bottom:12px">꾸미기 상점</h2><div class="gear">${S.gear.map(([id, slot, name, price, need]) => {
      const own = S.me.own.includes(id), on = S.me.gear[slot] === id, lock = lv < need;
      return `<div class="${lock && !own ? 'lock' : ''}">${slot === '동료' ? spr(petCv(id), 4) : spr(heroCv({ ...S.me, gear: { [slot]: id } }), 2)}<div><h3>${name}</h3><p class="mut">${slot}</p></div>${own ? `<button class="sm ${on ? 'on' : ''}" data-a="wear" data-id="${id}">${on ? '벗기' : '입기'}</button>` : `<button class="sm" data-a="buyGear" data-id="${id}" ${lock || g < price ? 'disabled' : ''}>${lock ? ic('자물쇠') + 'Lv.' + need : ic('골드') + price}</button>`}</div>`;
    }).join('')}</div></div>`;
  },
  boss: () => `<div class="stack2">${battle(false)}</div>`,
  me: () => {
    const m = S.me, top = Math.max(50, ...S.stats.map(k => m.stat[k] || 0)), hold = S.coupons.filter(c => c.상태 === '보유' || c.상태 === '사용신청');
    return `<div class="side"><div class="stack2"><div class="box"><div class="stage">${spr(heroCv(m), 6)}${m.gear['동료'] ? spr(petCv(m.gear['동료']), 3, 'pet') : ''}</div><h2 style="margin-top:12px">${rank(m.lv.lv)} ${esc(m.job)}</h2><p>${esc(m.nick)}${m.role ? ' · ' + esc(m.role) : ''}</p><button style="margin-top:10px;width:100%" data-a="look">모습 바꾸기</button></div>
    <div class="box"><h2>능력치</h2>${S.stats.map(k => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${(m.stat[k] || 0) / top * 100}%"></i></div><span>${+(m.stat[k] || 0)}</span></div>`).join('')}</div></div>
    <div class="stack2"><div class="box"><h2>쿠폰 주머니</h2>${hold.map(c => `<div class="row"><div class="t"><h3>${esc(c.이름)}</h3><p class="mut">${esc(c.시각.slice(0, 10))} 구입</p></div>${c.상태 === '보유' ? `<button class="sm go" data-a="use" data-id="${esc(c.ID)}">사용하기</button>` : '<span class="tag 매주">선생님 확인 중</span>'}</div>`).join('') || empty('가지고 있는 쿠폰이 없습니다.')}</div>
    <div class="box"><h2>성장 기록</h2>${S.log.map(l => `<div class="row">${l.능력 ? ic(l.능력, 2) : ''}<div class="t"><p>${esc(l.내용)}</p><p class="mut">${esc(l.시각.slice(5))}</p></div><span class="px">+${+l.경험치}</span></div>`).join('') || empty('첫 기록을 기다리고 있습니다.')}</div></div></div>`;
  },
  plan: () => plan(false)
};
function plan(T) {
  const crew = T ? S.students.filter(s => s.on && s.role).map(s => ({ ...s, nick: s.nick || s.no + '번' })) : [S.me, ...S.mates].filter(m => m.role);
  return `<div class="two"><div class="box"><div class="head"><h2>시간표</h2>${T ? '<button class="sm go" data-a="saveTT">저장</button>' : ''}</div>${timetable(T)}</div><div class="box"><div class="head"><h2>다가오는 일정</h2>${T ? '<button class="sm go" data-a="fEvent">일정 넣기</button>' : ''}</div>${S.events.map(e => eventRow(e, T)).join('') || empty('예정된 일정이 없습니다.')}</div>
  <div class="box"><h2 style="margin-bottom:10px">1인 1역</h2>${crew.length ? `<div class="people">${crew.map(m => `<div style="text-align:center;display:grid;justify-items:center">${m.job ? spr(heroCv(m), 1.5) : ''}<h3>${esc(m.role)}</h3><p class="mut">${esc(m.nick)}</p></div>`).join('')}</div>` : empty(T ? '[모험가] 화면에서 역할을 정할 수 있습니다.' : '아직 역할을 정하지 않았습니다.')}</div>
  <div class="box"><h2 style="margin-bottom:10px">바로 가기</h2><div class="pick">${S.links.filter(l => live(l[1])).map(l => `<a class="btn" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('') || empty(T ? '[설정·기록] 화면에서 넣을 수 있습니다.' : '아직 바로 가기가 없습니다.')}</div></div></div>`;
}

/* ───────── 선생님 화면 ───────── */
const who = no => S.students.find(s => s.no === no) || { nick: '', look: {}, gear: {} }, nm = no => { const s = who(no); return `${+no}번${s.nick ? ' ' + esc(s.nick) : ''}`; };
const PRAISE = [['또렷한 발표', '지혜'], ['친구를 도운 일', '배려'], ['정리 정돈', '성실'], ['끝까지 해낸 끈기', '성실'], ['모둠 협동', '배려'], ['반짝이는 생각', '창의'], ['신나는 체육', '체력']];
const VT = {
  inbox: () => {
    const quiet = S.students.filter(s => s.on && !s.week);
    return `<div class="stack2"><div class="box"><div class="head"><h2>퀘스트 확인 ${S.asks.length}건</h2>${S.asks.length ? '<button class="go" data-a="okAll">모두 승인</button>' : ''}</div>${S.asks.map(a => `<div class="row">${spr(heroCv(who(a.번호)), 1.5)}<div class="t"><p class="mut">${nm(a.번호)} · ${esc(a.시각.slice(5))}</p><h3>${esc(a.제목)}</h3><p>${esc(a.한줄)}</p></div><div class="acts"><button class="sm go" data-a="ok" data-id="${esc(a.ID)}">승인</button><button class="sm" data-a="fBack" data-id="${esc(a.ID)}">다시 도전</button></div></div>`).join('') || empty('확인할 퀘스트가 없습니다.')}</div>
    <div class="two"><div class="box"><h2>쿠폰 사용 신청 ${S.coupons.length}건</h2>${S.coupons.map(c => `<div class="row"><div class="t"><h3>${esc(c.이름)}</h3><p class="mut">${nm(c.번호)}</p></div><div class="acts"><button class="sm go" data-a="cp" data-to="done" data-id="${esc(c.ID)}">사용 완료</button><button class="sm" data-a="cp" data-to="back" data-id="${esc(c.ID)}">나중에</button><button class="sm" data-a="cp" data-to="refund" data-id="${esc(c.ID)}">환불</button></div></div>`).join('') || empty('사용 신청이 없습니다.')}</div>
    <div class="box"><h2>살펴볼 모험가</h2><p class="mut">최근 7일 동안 기록이 없는 학생입니다. 먼저 말을 걸어 작은 퀘스트를 함께 찾아 보세요. 학생 화면에는 보이지 않습니다.</p><div class="pick" style="margin-top:12px">${quiet.map(s => `<button class="sm" data-a="hist" data-id="${s.no}">${nm(s.no)}</button>`).join('') || empty('모두 모험에 참여했습니다.')}</div></div></div></div>`;
  },
  gift: () => `<div class="two"><div class="box"><div class="head"><h2>모험가 고르기</h2><button class="sm" data-a="pickAll">${picked.size ? '모두 해제' : '모두 선택'}</button></div><div class="people">${S.students.filter(s => s.on).map(s => `<button class="${picked.has(s.no) ? 'on' : ''}" aria-pressed="${picked.has(s.no)}" data-a="pk" data-id="${s.no}">${s.job ? spr(heroCv(s), 1.5) : ''}<span>${nm(s.no)}</span></button>`).join('')}</div></div>
    <div class="box"><h2 style="margin-bottom:10px">보상 정하기</h2><div class="pick">${PRAISE.map(([t, k]) => `<button class="sm" data-a="pr" data-x="${t}" data-k="${k}">${t}</button>`).join('')}</div><label>칭찬 내용<input id="gText" maxlength="60" value="${esc(giftForm.text)}" placeholder="학생의 성장 기록에 남습니다"></label><label>능력<select id="gStat">${S.stats.map(k => `<option ${k === giftForm.stat ? 'selected' : ''}>${k}</option>`).join('')}</select></label><div class="two"><label>경험치<input id="gXp" type="number" min="0" max="500" value="${+giftForm.xp}"></label><label>골드<input id="gGold" type="number" min="0" max="500" value="${+giftForm.gold}"></label></div><button class="go" data-a="gift" ${picked.size ? '' : 'disabled'}>${picked.size}명에게 보상 주기</button><p class="mut" style="margin-top:12px">차감 기능은 두지 않았습니다. 잘못 준 보상은 [설정·기록]에서 취소할 수 있습니다.</p></div></div>`,
  notice: () => `<div class="box"><div class="head"><h2>알림장</h2><button class="go" data-a="fNotice">새로 쓰기</button></div>${S.notices.map(n => noticeRow(n, true)).join('') || empty('첫 알림장을 써 보세요.')}</div>`,
  plan: () => plan(true),
  quest: () => `<div class="box"><div class="head"><h2>퀘스트 관리</h2><button class="go" data-a="fQuest">퀘스트 만들기</button></div><p class="mut">[자동]으로 정하면 선생님 확인 없이 바로 보상합니다. 간단한 습관 퀘스트에 쓰면 확인할 양이 줄어듭니다.</p>${S.quests.map(q => `<div class="row" style="${q.사용 ? '' : 'opacity:.6'}">${ic(q.능력, 3)}<div class="t"><h3>${esc(q.제목)} <span class="tag ${esc(q.주기.replace(' ', ''))}">${esc(q.주기)}</span> ${q.자동 ? '<span class="tag 승인">자동</span>' : ''} ${q.사용 ? '' : '<span class="tag">숨김</span>'}</h3><p>${esc(q.설명)}</p><p class="mut">${esc(q.능력)} · ${+q.경험치} 경험치 · ${+q.골드} 골드</p></div><div class="acts"><button class="sm" data-a="fQuest" data-id="${esc(q.ID)}">고치기</button><button class="sm" data-a="del" data-t="퀘스트" data-id="${esc(q.ID)}">지우기</button></div></div>`).join('')}</div>`,
  shop: () => `<div class="box"><div class="head"><h2>쿠폰 상점 관리</h2><div class="acts"><button data-a="open">${S.shopOpen ? '상점 닫기' : '상점 열기'}</button><button class="go" data-a="fGoods">상품 만들기</button></div></div><p class="mut">하루 신청 한도까지 꾸준히 하면 일주일에 약 100~150골드를 모읍니다. 꾸미기 장비는 항상 판매합니다.</p>${S.shop.map(g => `<div class="row" style="${g.사용 ? '' : 'opacity:.6'}"><span class="coin" style="width:78px">${ic('골드')}${+g.가격}</span><div class="t"><h3>${esc(g.이름)} ${g.사용 ? '' : '<span class="tag">숨김</span>'}</h3><p>${esc(g.설명)}</p><p class="mut">${g.주간제한 > 0 ? '1인당 주 ' + +g.주간제한 + '회' : '횟수 제한 없음'} · ${g.재고 < 0 ? '수량 제한 없음' : '남은 수량 ' + +g.재고}</p></div><div class="acts"><button class="sm" data-a="fGoods" data-id="${esc(g.ID)}">고치기</button><button class="sm" data-a="del" data-t="상점" data-id="${esc(g.ID)}">지우기</button></div></div>`).join('')}</div>`,
  boss: () => `<div class="stack2">${battle(true)}</div>`,
  people: () => `<div class="box"><div class="head"><h2>모험가 명단 ${S.students.filter(s => s.on).length}명</h2><div class="acts"><button data-a="cards">PIN 카드</button><button data-a="add">1명 추가</button></div></div><p class="mut">실명은 저장하지 않습니다. 번호와 별명만 사용합니다.</p>${S.students.map(s => `<div class="row" style="${s.on ? '' : 'opacity:.6'}">${s.job ? spr(heroCv(s), 1.5) : '<div style="width:54px"></div>'}<div class="t"><h3>${nm(s.no)} ${s.on ? '' : '<span class="tag">쉬는 중</span>'}</h3><p class="mut">Lv.${s.lv.lv} ${esc(s.job)} · ${+s.gold}골드 · 최근 7일 기록 ${+s.week}건${s.role ? ' · ' + esc(s.role) : ''}</p></div><div class="acts"><button class="sm" data-a="hist" data-id="${s.no}">기록</button><button class="sm" data-a="fMan" data-id="${s.no}">고치기</button><button class="sm" data-a="pin" data-id="${s.no}">새 PIN</button></div></div>`).join('')}</div>`,
  setup: () => `<div class="two"><div class="box"><h2 style="margin-bottom:12px">우리 반 설정</h2><label>학급(길드) 이름<input id="sCls" maxlength="20" value="${esc(S.cls)}"></label><label>인사말<input id="sHello" maxlength="60" value="${esc(S.hello)}"></label><label>하루에 신청할 수 있는 퀘스트 수<input id="sDaily" type="number" min="1" max="20" value="${+S.daily}"></label><label>바로 가기 (한 줄에 하나씩, 이름 | https 주소)<textarea id="sLinks">${esc(S.links.map(l => l.join(' | ')).join('\n'))}</textarea></label><button class="go" data-a="saveSet">저장</button></div>
    <div class="box"><h2>최근 보상 기록</h2>${S.log.map(l => `<div class="row" style="${l.취소 ? 'opacity:.55' : ''}"><div class="t"><p class="mut">${nm(l.번호)} · ${esc(l.시각.slice(5))}</p><p>${esc(l.내용)}</p><p class="mut">${+l.경험치} 경험치 · ${+l.골드} 골드</p></div>${l.취소 ? '<span class="tag">취소함</span>' : `<button class="sm" data-a="undo" data-id="${esc(l.ID)}">취소</button>`}</div>`).join('') || empty('아직 기록이 없습니다.')}</div></div>`
};

/* ───────── 대화 상자 ───────── */
function ask(html, onOk) {
  const d = $('#dlg'); d.innerHTML = `<form method="dialog">${html}</form>`; paint(d);
  $('form', d).onsubmit = async e => { e.preventDefault(); const b = e.submitter; if (b && b.value === 'no') return d.close(); if (busy) return; if (!onOk || await onOk(d) !== false) d.close(); };
  if (!d.open) d.showModal(); return d;
}
const YN = (y = '저장') => `<div class="acts"><button value="no" formnovalidate>닫기</button><button class="go" value="ok">${y}</button></div>`;
const sure = (h, p, y, f) => ask(`<h2>${h}</h2><p>${p}</p>${YN(y)}`, f);
function form(h, fields, o, save, y) {
  ask(`<h2>${h}</h2>${fields.map(([k, n, t, x]) => t === 'ck' ? `<label class="ck"><input type="checkbox" id="f_${k}" ${o[k] ? 'checked' : ''}>${n}</label>` : `<label>${n}${t === 'sel' ? `<select id="f_${k}">${x.map(v => `<option ${o[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>` : t === 'area' ? `<textarea id="f_${k}" maxlength="${x}">${esc(o[k])}</textarea>` : `<input id="f_${k}" type="${t}" ${t === 'number' ? `min="${x[0]}" max="${x[1]}" required` : t === 'text' ? `maxlength="${x}"` : 'required'} value="${esc(o[k])}">`}</label>`).join('')}${YN(y)}`,
    d => { const v = {}; fields.forEach(([k, , t]) => { const e = $('#f_' + k, d); v[k] = t === 'ck' ? e.checked : t === 'number' ? +e.value : e.value; }); return save(v); });
}
let shown = 0;
function rewards() {                   // 새로 받은 보상과 레벨 업 알림
  if (!S || S.who !== 'S' || !S.me.nick || S.me.gain <= 0 || S.me.xp === shown) return;
  shown = S.me.xp; const m = S.me, up = m.lv.lv > m.seenLv; let left = m.gain; const list = [];
  for (const l of S.log) { if (left <= 0) break; if (l.경험치) { list.push(l); left -= l.경험치; } }
  const next = RANKS.find(r => m.lv.lv >= r[0])[1], prev = RANKS.find(r => m.seenLv >= r[0])[1];
  const d = $('#pop'); d.innerHTML = `<form method="dialog">${up ? `<p class="lv">레벨 업! Lv.${m.lv.lv}</p>` : `<p class="lv">보상 도착!</p>`}${spr(heroCv(m), 5)}${next !== prev ? `<p><b>${next} ${esc(m.job)}</b> 등급으로 승급했습니다.</p>` : ''}<h3>+${+m.gain} 경험치</h3><ul>${list.slice(0, 6).map(l => `<li>${esc(l.내용)} <b>+${+l.경험치}</b></li>`).join('')}</ul><button class="go">좋아요</button></form>`;
  paint(d); if (!d.open) d.showModal(); call('seen').catch(() => { });
}
async function history(no) {
  let list; try { list = await call('history', { no }); } catch (e) { return toast(e.message); }
  const s = who(no), sum = {}; list.forEach(l => { if (l.능력) sum[l.능력] = (sum[l.능력] || 0) + 1; });
  const text = `${no}번 활동 기록 (${list.length}건)\n` + S.stats.map(k => `[${k}] ${sum[k] || 0}건\n` + list.filter(l => l.능력 === k).map(l => `- ${l.시각.slice(0, 10)} ${l.내용}`).join('\n')).join('\n');
  ask(`<h2>${nm(no)}의 활동 기록</h2><p>${S.stats.map(k => `<span class="tag">${k} ${sum[k] || 0}건</span>`).join(' ')}</p><p class="mut" style="margin:10px 0">학생이 직접 적은 한 줄 기록입니다. 학기 말 관찰 자료를 정리할 때 참고할 수 있습니다.</p><textarea id="hText" readonly style="min-height:260px">${esc(text)}</textarea><div class="acts"><button value="no">닫기</button><button type="button" class="go" id="hCopy">글로 복사</button></div>`);
  $('#hCopy').onclick = async () => { const t = $('#hText'); t.select(); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { ok = document.execCommand('copy'); } toast(ok ? '복사했습니다.' : '글을 선택했습니다. Ctrl+C로 복사하세요.'); };
}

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
  buy: e => { const g = S.shop.find(x => x.g.ID === e.id).g; sure('쿠폰 사기', `${esc(g.이름)} 쿠폰을 ${+g.가격}골드에 삽니다.`, '사기', () => act('buy', { id: g.ID }, '쿠폰을 샀습니다. [내 방]에서 사용할 수 있습니다.')); },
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
  fGoods: e => form(e.id ? '상품 고치기' : '상품 만들기', [['이름', '이름', 'text', 30], ['설명', '설명', 'text', 120], ['가격', '가격(골드)', 'number', [1, 9999]], ['재고', '남은 수량 (-1은 제한 없음)', 'number', [-1, 999]], ['주간제한', '1인당 주간 구입 횟수 (0은 제한 없음)', 'number', [0, 20]], ['사용', '학생에게 보이기', 'ck']], e.id ? by(S.shop, e.id) : { 가격: 100, 재고: -1, 주간제한: 1, 사용: true }, v => act('saveGoods', { ID: e.id, ...v }, '저장했습니다.')),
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
  saveSet: () => act('settings', { cls: $('#sCls').value, hello: $('#sHello').value, daily: $('#sDaily').value, links: $('#sLinks').value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(l => l.length === 2) }, '저장했습니다.')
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
  const W = 700, H = 176, G = 140, cv = $('#scene'), x = cv.getContext('2d'), signs = $('#signs'); let k = 3, vw = 400, cam = 0, folk = [], hero = null, flakes = [], t = 0, sea, bg, near;
  const tint = m => { sea = season(m); const far = document.createElement('canvas'); far.width = W; far.height = H; const c = far.getContext('2d'), R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
    const [a, b] = sea.sky; for (let i = 0; i < 9; i++) { const mix = i / 8, p = h => [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16)), A = p(a), B = p(b); R(0, i * 14, W, 14, `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * mix)).join()})`); }
    for (let i = 0; i < W; i++) { const h1 = 52 + Math.round(16 * Math.sin(i / 47) + 9 * Math.sin(i / 19 + 1)), h2 = 34 + Math.round(9 * Math.sin(i / 31 + 2) + 4 * Math.sin(i / 11)); R(i, G - h1 - 14, 1, h1 + 20, tone(sea.sky[0], -.12)); if (h1 > 66) R(i, G - h1 - 14, 1, h1 - 64 + (i % 3), '#ffffff'); R(i, G - h2 - 4, 1, h2 + 10, sea.hill); R(i, G - h2 - 4, 1, 2, tone(sea.hill, .3)); }
    bg = far; const f = document.createElement('canvas'); f.width = W; f.height = H; const g = f.getContext('2d'), Q = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
    const trees = [tree(sea.leaf, 1), tree(sea.leaf, 0)];[[-14, 0], [92, 1], [176, 1], [246, 0], [372, 1], [474, 0], [604, 0], [664, 1]].forEach(([p, s]) => g.drawImage(trees[s], p, G - 56 + s * 2));
    Q(0, G, W, H - G, sea.grass); for (let i = 0; i < W; i += 4) { const h = (i * 7 % 5) >> 1; Q(i, G - h, 2, h, sea.grass); Q(i + 2, G + 2, 2, 1, sea.g2); }
    Q(0, G + 8, W, 22, '#d9b98a'); Q(0, G + 8, W, 1, '#b8946a'); Q(0, G + 29, W, 2, '#b8946a'); for (let i = 0; i < W; i += 13) { Q(i, G + 12 + i * 5 % 14, 5, 2, '#c7a474'); Q(i + 6, G + 17 + i * 3 % 9, 3, 1, '#ecd2a8'); } Q(0, H - 5, W, 5, tone(sea.g2, -.12)); for (let i = 0; i < W; i += 3) Q(i, H - 5 - i * 11 % 3, 2, 3, tone(sea.g2, -.12));
    SPOTS.forEach(([id, px]) => { const h = houseCv(id); Q(px + 4, G + 1, h.width - 8, 4, tone(sea.g2, -.2)); g.drawImage(h, px, G + 3 - h.height); if (m === 12 || m < 3) { for (let i = 6; i < h.width - 6; i += 2) { const d = g.getImageData(px + i, 0, 1, G).data; for (let y = 0; y < G; y++) if (d[y * 4 + 3] && d[y * 4] < 60 && y > G - h.height - 2) { Q(px + i, y - 1, 2, 3, '#ffffff'); break; } } } });
    [[112, 4], [196, 4], [390, 4], [484, 4], [610, 4]].forEach(([p]) => { Q(p, G - 24, 2, 30, INK); Q(p - 3, G - 31, 8, 8, INK); Q(p - 2, G - 30, 6, 6, '#ffe27a'); Q(p - 1, G - 29, 2, 2, '#ffffff'); });
    near = f; flakes = sea.fall ? Array.from({ length: 34 }, (_, i) => ({ x: i * 53 % W, y: i * 37 % H, s: .25 + i % 4 * .12 })) : []; };
  const labels = () => {
    const T = S && S.who === 'T'; signs.innerHTML = (S && (T || S.me.nick) ? SPOTS.map(([id, px, n, vs, vt], i) => { const v = T ? vt : vs, name = T ? TABS.T.find(q => q[0] === vt)[1] : n, c = T && vt === 'inbox' ? S.asks.length + S.coupons.length : 0; return `<button data-i="${i}" class="${v === view ? 'on' : ''}">${name}${c ? `<i>${c}</i>` : ''}</button>`; }).join('') : '') + folk.map(f => `<span class="${f.me ? 'me' : ''}">${esc(f.d.nick)}</span>`).join('');
    folk.forEach((f, i) => { f.el = signs.querySelectorAll('span')[i]; f.w = f.el.offsetWidth; }); $$('button', signs).forEach(b => { const q = SPOTS[b.dataset.i], h = houseCv(q[0]); b._x = q[1] + h.width / 2; b._y = Math.max(24, G + 3 - h.height + { notice: 14, clock: 44, hall: 34, shop: 6, gate: 24, home: 16 }[q[0]]); b._w = b.offsetWidth; b.onclick = () => { walk(b._x); go(S.who === 'T' ? q[4] : q[3]); }; }); };
  const walk = px => { if (hero) hero.to = Math.max(12, Math.min(W - 12, px)); else cam = px - vw / 2; };
  function sync() {
    const list = !S ? [] : (S.me && S.me.nick ? [{ ...S.me, me: 1 }] : []).concat(S.mates || []);
    const old = folk; folk = list.map((d, i) => { const o = old.find(f => f.d.nick === d.nick); return Object.assign(o || { x: d.me ? 322 : 24 + ((i * 7 + 3) % Math.max(1, list.length)) * (W - 120) / Math.max(1, list.length), y: d.me ? 167 : 152 + i * 5 % 13, to: null, wait: 40 + i * 23 }, { d, me: !!d.me }); }); hero = folk.find(f => f.me) || null; labels(); place(); draw(); }
  function place() { const c = Math.round(cam); folk.forEach(f => { f.el.style.transform = `translate(${Math.round((f.x - c) * k - f.w / 2)}px,${Math.round((f.y - 42) * k)}px)`; }); $$('button', signs).forEach(b => { b.style.transform = `translate(${Math.round((b._x - c) * k - b._w / 2)}px,${Math.round(b._y * k)}px)`; }); }
  function draw() {
    if (!bg) return; const c = Math.round(cam); x.clearRect(0, 0, vw, H); x.drawImage(bg, -Math.round(c * .4), 0); if (vw + c * .4 > W) x.drawImage(bg, W - 2 - Math.round(c * .4), 0);
    x.fillStyle = '#ffffff';[[30, 22, 1], [190, 12, .7], [330, 30, 1.1], [520, 16, .8]].forEach(([p, y, s]) => { const q = Math.round((p + t * .05 * s) % (W + 60)) - 40 - Math.round(c * .2); x.fillRect(q, y + 4, 34, 6); x.fillRect(q + 6, y, 14, 5); x.fillRect(q + 16, y - 3, 10, 8); });
    x.drawImage(near, -c, 0); const b = S && boss(); if (b && b.상태 === '전투') { const s = bossCv(b.그림); x.drawImage(s, 612 - c, G + 14 - s.height + (t >> 4) % 2 * 2); }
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

/* 시작 */
let away = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (S && token && Date.now() - away > 60000 && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && ['home', 'inbox', 'boss', 'quest'].includes(view)) act('state', {}); });
window.GUILD = { signIn, out: () => DO.out() };
render(); token = keep.get();
if (window.DEMO_API) { token = ''; }
else (async () => { try { if (token) { const r = await call('state'); S = r.state; view = S.who === 'T' ? 'inbox' : 'home'; render(); rewards(); } else { title = await call('hello'); render(); } } catch (e) { $('#lMsg').textContent = e.message; } })();
