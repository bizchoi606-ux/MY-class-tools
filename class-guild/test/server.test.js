/* 실행: node test/server.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const makeGas = require('../demo/shim.js'), seed = require('../demo/seed.js');
const src = fs.readFileSync(path.join(__dirname, '../src/Code.gs'), 'utf8');
function boot() {
  const g = makeGas(), names = ['SpreadsheetApp', 'PropertiesService', 'CacheService', 'LockService', 'HtmlService', 'Utilities'];
  const G = new Function(...names, src + '\nreturn {api,savePhoto_,setup_,newYear_,rows_,add_,touch_,set_,get_,flush_,uid_,shift_,today_,monday_,periodKey_,level_,find_,JOBS,STATS,menuNewYear,reset(){MEMO={}}};')(...names.map(n => g[n]));
  G.g = g; let k = 0;
  G.call = (t, a, d, r) => JSON.parse(G.api(JSON.stringify({ a, t, d, r: r || 'r' + (++k) })));
  return G;
}
const T = [], test = (n, f) => T.push([n, f]);
const login = (G, no) => { G.reset(); const r = G.call('', 'login', { no, pin: ('0000' + G.find_('모험가', no).PIN).slice(-4) }); assert(r.ok, r.msg); return r.data.token; };
const teacher = G => G.call('', 'loginT', { pass: 'password1' }).data.token;
const ALL = ['shop', 'plan', 'wall', 'boss', 'learn', 'voice', 'bank'];
/* 대부분의 점검은 모든 메뉴를 켜고, 습관 퀘스트 두 개만 바로 보상하는 학급에서 합니다. */
const fresh = () => { const G = boot(); G.setup_(3, 'password1'); G.reset(); G.set_('메뉴', JSON.stringify(ALL)); G.rows_('퀘스트').forEach(q => { q.자동 = /알림장|내 자리/.test(q.제목); }); G.touch_('퀘스트'); G.flush_(); return G; };
const make = (G, t, nick) => G.call(t, 'create', { nick, job: '마법사', look: {} });

test('밑줄 없는 함수는 진입점과 메뉴뿐이다', () => {
  const pub = [...src.matchAll(/^function (\w+)\(/gm)].map(m => m[1]).filter(n => !n.endsWith('_'));
  assert.deepStrictEqual(pub, ['doGet', 'api', 'onOpen', 'menuSetup', 'menuPassword', 'menuNewYear']);
  assert.throws(() => boot().menuNewYear());
});
test('로그인 실패가 쌓이면 잠긴다', () => {
  const G = fresh(); const pin = G.find_('모험가', 1).PIN, bad = pin === '9999' ? '9998' : '9999';
  for (let i = 0; i < 5; i++) assert(/맞지 않습니다/.test(G.call('', 'login', { no: 1, pin: bad }).msg));
  assert(/잠겼습니다/.test(G.call('', 'login', { no: 1, pin }).msg));
  assert(G.call(teacher(G), 'newPin', { no: 1 }).ok); login(G, 1);
});
test('학생은 선생님 기능을 쓸 수 없고 남의 정보도 받지 않는다', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2); make(G, a, '하늘'); make(G, b, '바다');
  for (const x of ['judge', 'gift', 'undo', 'settings', 'remove', 'history', 'newPin', 'saveStudent']) assert.strictEqual(G.call(a, x, {}).ok, false, x);
  assert.strictEqual(G.call('', 'state', {}).login, true); assert.strictEqual(G.call(a, 'constructor', {}).ok, false);
  const s = G.call(a, 'state').data.state; assert(!JSON.stringify(s).includes('PIN')); assert.deepStrictEqual(Object.keys(s.mates[0]).sort(), ['gear', 'job', 'look', 'nick', 'role']);
});
test('신청, 승인, 보상, 보스 공격, 중복 방지', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘');
  let s = G.call(a, 'state').data.state; const q = s.quests.find(x => x.q.제목 === '아침 독서').q;
  assert(/한 줄/.test(G.call(a, 'ask', { id: q.ID, text: '' }).msg));
  assert(G.call(a, 'ask', { id: q.ID, text: '=책을 읽음' }, 'same').ok); assert(G.call(a, 'ask', { id: q.ID, text: '=책을 읽음' }, 'same').ok);
  assert(/이미/.test(G.call(a, 'ask', { id: q.ID, text: '또 읽음' }).msg));
  const boss = G.call(t, 'state').data.state.bosses[0]; assert(G.call(t, 'boss', { ID: boss.ID, to: 'start', 체력: 100 }).ok);
  let ts = G.call(t, 'state').data.state; assert.strictEqual(ts.asks.length, 1); assert.strictEqual(ts.asks[0].한줄, '＝책을 읽음');
  assert.strictEqual(G.call(t, 'judge', { ids: [ts.asks[0].ID], ok: true }).data.info.n, 1);
  assert.strictEqual(G.call(t, 'judge', { ids: [ts.asks[0].ID], ok: true }).data.info.n, 0);
  s = G.call(a, 'state').data.state; assert.strictEqual(s.me.xp, 10); assert.strictEqual(s.me.gold, 5); assert.strictEqual(s.me.gain, 10); assert.strictEqual(s.me.stat.지혜, 10);
  assert.strictEqual(s.bosses[0].남은체력, 90);
  G.call(a, 'seen'); assert.strictEqual(G.call(a, 'state').data.state.me.gain, 0);
  const log = G.call(t, 'state').data.state.log[0]; assert(G.call(t, 'undo', { id: log.ID }).ok);
  s = G.call(a, 'state').data.state; assert.strictEqual(s.me.xp, 0); assert.strictEqual(s.bosses[0].남은체력, 100); assert.strictEqual(s.me.gain, 0);
});
test('돌려보내면 다시 신청할 수 있다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘');
  const q = G.call(a, 'state').data.state.quests[0].q; G.call(a, 'ask', { id: q.ID, text: '했습니다' });
  G.call(t, 'judge', { ids: [G.call(t, 'state').data.state.asks[0].ID], ok: false, reply: '조금 더 자세히' });
  const s = G.call(a, 'state').data.state; assert.strictEqual(s.asks[0].상태, '다시'); assert.strictEqual(s.used, 0); assert(G.call(a, 'ask', { id: q.ID, text: '20쪽 읽었습니다' }).ok);
});
test('하루 한도와 자동 승인', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); G.call(t, 'settings', { daily: 2 });
  const Q = G.call(a, 'state').data.state.quests; assert(G.call(a, 'ask', { id: Q[1].q.ID, text: '확인함' }).data.info.auto);
  assert.strictEqual(G.call(a, 'state').data.state.me.xp, 5); G.call(a, 'ask', { id: Q[0].q.ID, text: '읽음' });
  assert(/오늘 할 수 있는/.test(G.call(a, 'ask', { id: Q[3].q.ID, text: '완수' }).msg));
});
test('보스를 넘치게 때리면 격파되고 남는 힘은 모인다', () => {
  const G = fresh(), t = teacher(G); let s = G.call(t, 'state').data.state;
  G.call(t, 'boss', { ID: s.bosses[0].ID, to: 'start', 체력: 100 }); G.call(t, 'gift', { nos: [1, 2, 3], xp: 50, gold: 0, text: '협동' });
  s = G.call(t, 'state').data.state; assert.strictEqual(s.bosses[0].상태, '격파'); assert.strictEqual(s.power, 50);
  G.call(t, 'boss', { ID: s.bosses[1].ID, to: 'start', 체력: 60 }); assert.strictEqual(G.call(t, 'state').data.state.bosses[1].남은체력, 30);
});
test('상점: 골드, 주간 제한, 재고, 쿠폰 사용과 환불', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); const g = G.call(a, 'state').data.state.shop[1].g;
  assert(/부족/.test(G.call(a, 'buy', { id: g.ID }).msg)); G.call(t, 'gift', { nos: [1], xp: 0, gold: 300, text: '보너스' });
  assert(G.call(a, 'buy', { id: g.ID }).ok); assert(/이번 주/.test(G.call(a, 'buy', { id: g.ID }).msg));
  let s = G.call(a, 'state').data.state; assert.strictEqual(s.me.gold, 240); const c = s.coupons[0];
  assert.strictEqual(G.call(login(G, 2), 'useCoupon', { id: c.ID }).ok, false);
  G.call(a, 'useCoupon', { id: c.ID }); assert(G.call(t, 'coupon', { id: c.ID, to: 'refund' }).ok);
  s = G.call(a, 'state').data.state; assert.strictEqual(s.me.gold, 300); assert(G.call(a, 'buy', { id: g.ID }).ok);
  assert(/레벨/.test(G.call(a, 'buyGear', { id: 'crown' }).msg)); s = G.call(a, 'buyGear', { id: 'straw' }).data.state; assert.strictEqual(s.me.gear.머리, 'straw');
  assert.strictEqual(G.call(a, 'wear', { id: 'straw' }).data.state.me.gear.머리, ''); assert.strictEqual(G.call(a, 'wear', { id: 'crown' }).ok, false);
});
test('선생님 편집: 알림장, 퀘스트, 링크 검사, 삭제', () => {
  const G = fresh(), t = teacher(G); let s = G.call(t, 'saveNotice', { 제목: '첫 알림', 내용: 'a', 종류: '이상함', 날짜: 'x' }).data.state;
  assert.strictEqual(s.notices[0].종류, '알림장'); const id = s.notices[0].ID;
  s = G.call(t, 'saveNotice', { ID: id, 제목: '고침', 내용: 'b', 종류: '숙제', 날짜: s.today }).data.state; assert.strictEqual(s.notices.length, 1); assert.strictEqual(s.notices[0].제목, '고침');
  s = G.call(t, 'remove', { table: '알림장', id }).data.state; assert.strictEqual(s.notices.length, 0); assert.strictEqual(G.call(t, 'remove', { table: '모험가', id: 1 }).ok, false);
  s = G.call(t, 'settings', { links: [['좋음', 'https://a.kr/x'], ['나쁨', 'javascript:alert(1)'], ['나쁨', 'https://a"onclick']] }).data.state; assert.strictEqual(s.links.length, 1);
});
test('새 학년을 시작하면 기록은 비고 퀘스트는 남는다', () => {
  const G = fresh(), t = teacher(G); G.call(t, 'gift', { nos: [1], xp: 10, gold: 10 }); G.newYear_(5); G.reset();
  assert.strictEqual(G.rows_('모험가').length, 5); assert.strictEqual(G.rows_('기록').length, 0); assert.strictEqual(G.rows_('보스').length, 8); assert.strictEqual(G.get_('물가'), ''); assert(G.rows_('퀘스트').length > 5);
});
test('레벨 속도: 하루 40이면 190일 뒤 30대 후반', () => { const G = boot(); assert(G.level_(7600).lv >= 35 && G.level_(7600).lv <= 42, G.level_(7600).lv); assert.strictEqual(G.level_(1e6).lv, 50); assert.strictEqual(G.level_(0).lv, 1); });
test('체험판 자료가 열린다', () => { const G = boot(); seed(G); const r = G.call('', 'login', { no: 3, pin: '0000' }); assert(r.ok, r.msg); assert.strictEqual(r.data.state.me.gain, 120); assert(G.call('', 'loginT', { pass: 'demo-teacher' }).data.state.asks.length === 5); });

test('은행: 한 주 내내 맡긴 돈에만 이자가 붙고 한도를 넘지 않는다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); G.call(t, 'gift', { nos: [1], xp: 0, gold: 200, text: '시작' });
  assert.strictEqual(G.call(a, 'bank', { n: 300 }).ok, false); assert.strictEqual(G.call(a, 'bank', { n: 0 }).ok, false); assert.strictEqual(G.call(a, 'bank', { n: 'x' }).ok, false);
  let m = G.call(a, 'bank', { n: 100 }).data.state.me; assert.strictEqual(m.gold, 100); assert.strictEqual(m.bank, 100); assert.strictEqual(m.soon, 0);
  const back = w => { G.reset(); const s = G.find_('모험가', 1); s.저금주 = G.shift_(s.저금주, -7 * w); G.touch_('모험가'); G.flush_(); };
  back(1); m = G.call(a, 'state').data.state.me; assert.strictEqual(m.bank, 100); assert.strictEqual(m.soon, 5);
  G.call(a, 'bank', { n: 50 }); back(1); m = G.call(a, 'state').data.state.me; assert.strictEqual(m.bank, 155);
  assert.strictEqual(G.call(a, 'state').data.state.me.bank, 155); G.call(a, 'bank', { n: -150 }); m = G.call(a, 'state').data.state.me; assert.strictEqual(m.bank, 5); assert.strictEqual(m.soon, 0); assert.strictEqual(m.gold, 200);
  G.call(t, 'gift', { nos: [1], xp: 0, gold: 500 }); G.call(a, 'bank', { n: 600 }); back(3); m = G.call(a, 'state').data.state.me; assert.strictEqual(m.bank, 605 + 0 + 10 + 10);
});
test('물가: 한 주에 10%씩, 80~130% 안에서 움직이고 쿠폰 가격에 반영된다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); G.call(t, 'gift', { nos: [1], xp: 0, gold: 500 }); G.call(t, 'gift', { nos: [1], xp: 0, gold: 500 });
  assert.strictEqual(G.call(a, 'state').data.state.market.idx, 100);
  const next = () => { G.reset(); const m = JSON.parse(G.get_('물가')); m.week = '2020-01-06'; G.set_('물가', JSON.stringify(m)); G.flush_(); G.call(t, 'settings', {}); return G.call(a, 'state').data.state; };
  let s = next(); assert.strictEqual(s.market.idx, 110); const g = s.shop[1]; assert.strictEqual(g.price, 66);
  assert(/가격이 달라/.test(G.call(a, 'buy', { id: g.g.ID, price: 60 }).msg)); assert(G.call(a, 'buy', { id: g.g.ID, price: 66 }).ok);
  next(); next(); next(); assert.strictEqual(next().market.idx, 130);
  G.call(a, 'bank', { n: G.call(a, 'state').data.state.me.gold }); assert.strictEqual(next().market.idx, 120);   // 저금하면 물가가 내려감
  s = G.call(t, 'settings', { market: false }).data.state; assert.strictEqual(s.market.idx, 100);
});
test('배움 기록: 확인 뒤에만 나누고, 응원은 한 사람에 하나', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2), t = teacher(G); make(G, a, '하늘'); make(G, b, '바다');
  assert.strictEqual(G.call(a, 'writeLearn', { title: '분수', text: '짧음', subject: '수학' }).ok, false);
  assert(G.call(a, 'writeLearn', { title: '분수의 나눗셈', text: '나누는 수를 뒤집어 곱하는 까닭을 그림으로 알았습니다.', subject: '수학', share: true }).ok);
  assert.strictEqual(G.call(b, 'state').data.state.learn.length, 0); const id = G.call(t, 'state').data.state.learn[0].ID;
  assert.strictEqual(G.call(b, 'cheer', { id, k: 1 }).ok, false); G.call(t, 'judgeLearn', { ids: [id], ok: true, reply: '그림이 좋습니다' }); G.call(t, 'judgeLearn', { ids: [id], ok: true });
  const s = G.call(a, 'state').data.state; assert.strictEqual(s.me.xp, 15); assert.strictEqual(s.me.stat.지혜, 15);
  assert.strictEqual(G.call(a, 'cheer', { id, k: 1 }).ok, false); G.call(b, 'cheer', { id, k: 1 }); let r = G.call(b, 'cheer', { id, k: 2 }).data.state.learn[0]; assert.deepStrictEqual(r.cheer, [0, 1, 0]); assert.strictEqual(r.no, 0);
  assert.strictEqual(G.call(b, 'dropLearn', { id }).ok, false); G.call(a, 'dropLearn', { id }); assert.strictEqual(G.call(b, 'state').data.state.learn.length, 0); assert.strictEqual(G.call(a, 'state').data.state.learn.length, 1);
});
test('의견함: 공개 전에는 본인과 선생님만, 공개 뒤에도 번호는 숨긴다', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2), t = teacher(G); G.call(a, 'writeVoice', { text: '점심시간에 보드게임을 하고 싶습니다' });
  assert.strictEqual(G.call(b, 'state').data.state.voices.length, 0); const v = G.call(t, 'state').data.state.voices[0]; assert.strictEqual(v.no, 1); assert.strictEqual(G.call(b, 'agree', { id: v.ID }).ok, false);
  G.call(t, 'answer', { id: v.ID, status: '학급회의로', reply: '금요일에 이야기해 봅시다', open: true }); const x = G.call(b, 'agree', { id: v.ID }).data.state.voices[0];
  assert.strictEqual(x.n, 1); assert.strictEqual(x.no, 0); assert.strictEqual(x.mine, false); assert.strictEqual(G.call(b, 'agree', { id: v.ID }).data.state.voices[0].n, 0);
  assert.strictEqual(G.call(b, 'answer', { id: v.ID }).ok, false); assert.strictEqual(G.call(b, 'payRoles', { gold: 100 }).ok, false);
});
test('1인 1역 주급은 한 주에 한 번', () => {
  const G = fresh(), t = teacher(G); assert.strictEqual(G.call(t, 'payRoles', { gold: 20 }).ok, false); G.call(t, 'saveStudent', { no: 1, nick: '', role: '칠판', on: true });
  assert.strictEqual(G.call(t, 'payRoles', { gold: 20 }).data.info.n, 1); assert.strictEqual(G.call(t, 'payRoles', { gold: 20 }).ok, false); G.reset(); assert.strictEqual(G.find_('모험가', 1).골드, 20);
});
test('이전 판 시트에서 올려도 새 시트와 열이 자동으로 채워진다', () => {
  const G = fresh(); const M = G.g.mem.sheets; delete M['배움']; delete M['의견']; M['모험가'] = M['모험가'].map(r => r.slice(0, 14));
  const a = login(G, 1); assert(make(G, a, '하늘').ok); const s = G.call(a, 'state').data.state; assert.strictEqual(s.me.bank, 0); assert.deepStrictEqual(s.learn, []); assert(M['배움']);
});

test('목표 저축과 배지: 한 번만 이루어지고 대표 배지는 얻은 것만 단다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); G.call(t, 'gift', { nos: [1], xp: 0, gold: 200 });
  assert.strictEqual(G.call(a, 'goal', { text: '자리', n: 10 }).ok, false); assert(G.call(a, 'goal', { text: '자리 선택권', n: 120 }).ok); assert.strictEqual(G.call(a, 'pin', { id: 'goal' }).ok, false);
  const m = G.call(a, 'bank', { n: 120 }).data.state.me; assert(m.goal.d); assert(m.badges.find(b => b.id === 'goal').day); assert.strictEqual(m.seenB, 0);
  G.call(a, 'bank', { n: -100 }); G.call(a, 'bank', { n: 100 }); G.reset(); assert.strictEqual(G.find_('모험가', 1).업적.g, 1); assert.strictEqual(G.call(a, 'goal', { text: '또', n: 60 }).ok, false);
  assert.strictEqual(G.call(a, 'pin', { id: 'goal' }).data.state.me.gear['배지'], 'goal'); G.call(a, 'seen'); assert.strictEqual(G.call(a, 'state').data.state.me.seenB, 1); assert.strictEqual(G.call(a, 'goal', { off: 1 }).data.state.me.goal, null);
});
test('투자: 처음에는 꺼져 있고, 한도를 지키며, 오르내림이 반영된다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); G.call(t, 'gift', { nos: [1], xp: 0, gold: 200 });
  assert.strictEqual(G.call(a, 'invest', { id: 'kospi', n: 10 }).ok, false); assert.strictEqual(G.call(t, 'setQuotes', { v: { kospi: 3000 } }).ok, false);
  let s = G.call(t, 'settings', { invest: true }).data.state; assert.strictEqual(s.quotes.length, 3); assert.strictEqual(G.call(t, 'settings', { invest: true }).data.state.quotes.length, 3); assert(/준비/.test(G.call(a, 'invest', { id: 'kospi', n: 10 }).msg));
  G.call(t, 'setQuotes', { v: { kospi: 3000.55, nasdaq: 'x', sp: -1 } }); assert.strictEqual(G.call(a, 'invest', { id: 'kospi', n: 101 }).ok, false); assert.strictEqual(G.call(a, 'invest', { id: '__proto__', n: 5 }).ok, false);
  let m = G.call(a, 'invest', { id: 'kospi', n: 100 }).data.state.me; assert.strictEqual(m.gold, 100); assert.strictEqual(m.worth, 100); assert.strictEqual(G.call(a, 'invest', { id: 'kospi', n: 1 }).ok, false);
  G.g.mem.sheets['시세'][1][5] = 3300.605; m = G.call(a, 'state').data.state; assert.strictEqual(m.me.worth, 110); assert.strictEqual(m.quotes[0].auto, true); assert.strictEqual(m.quotes[0].hist.length, 1);
  G.g.mem.sheets['시세'][1][5] = 33; assert.strictEqual(G.call(a, 'state').data.state.quotes[0].now, 3000.55); G.g.mem.sheets['시세'][1][5] = 3300.605;
  assert.strictEqual(G.call(a, 'invest', { id: 'kospi', n: -111 }).ok, false); m = G.call(a, 'invest', { id: 'kospi', n: -55 }).data.state.me; assert.strictEqual(m.gold, 155); assert.strictEqual(m.worth, 55); assert.strictEqual(m.hold[0].cost, 50);
  G.call(t, 'settings', { invest: false }); assert.strictEqual(G.call(a, 'invest', { id: 'kospi', n: 5 }).ok, false); m = G.call(a, 'invest', { id: 'kospi', n: -55 }).data.state.me; assert.strictEqual(m.gold, 210); assert.deepStrictEqual(m.hold, []);
});
test('알림장 확인: 학생은 자기 것만, 선생님은 번호까지 본다', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2), t = teacher(G); G.call(t, 'saveNotice', { 제목: '안내', 종류: '알림장' }); const id = G.call(a, 'state').data.state.notices[0].ID;
  let n = G.call(a, 'check', { id }).data.state.notices[0]; assert.strictEqual(n.ok, true); assert(!('done' in n) && !('확인' in n)); assert.strictEqual(G.call(b, 'state').data.state.notices[0].ok, false);
  assert.deepStrictEqual(G.call(t, 'state').data.state.notices[0].done, [1]); G.call(t, 'saveNotice', { ID: id, 제목: '안내 고침', 종류: '알림장' }); assert.deepStrictEqual(G.call(t, 'state').data.state.notices[0].done, [1]);
  G.call(a, 'check', { id }); assert.strictEqual(G.call(a, 'state').data.state.me.badges.find(x => x.id === 'notice').n, 0);
});
test('자료실, 디데이, 역할 설명, 우리 반 현황', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); assert.strictEqual(G.call(t, 'saveFile', { 제목: '신청서', 링크: 'javascript:alert(1)' }).ok, false); assert.strictEqual(G.call(a, 'saveFile', { 제목: 'x', 링크: 'https://a.kr' }).ok, false);
  assert(G.call(t, 'saveFile', { 제목: '신청서', 종류: '한글', 링크: 'https://drive.google.com/x' }).ok); G.call(t, 'settings', { ddayName: '졸업', ddayDate: '2027-12-31', roles: [['우유', '가져오기'], ['', 'x']] }); G.call(t, 'gift', { nos: [1], xp: 5, gold: 30 });
  const s = G.call(a, 'state').data.state; assert.strictEqual(s.files[0].종류, '한글'); assert.strictEqual(s.dday.name, '졸업'); assert.deepStrictEqual(s.roles, [['우유', '가져오기']]); assert.strictEqual(s.guild.today, 30); assert.strictEqual(s.guild.asset, 30);
  assert.strictEqual(G.g.mem.sheets['모험가'][0][19], '업적'); assert(!JSON.stringify(s.mates).includes('업적'));
});

test('빛나는 모험가: 자기의 지난 기록과 견주고 숫자와 순위를 보내지 않는다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); make(G, login(G, 2), '바다'); make(G, login(G, 3), '구름');
  const now = G.monday_(G.today_()), put = (no, w) => { G.reset(); G.find_('모험가', no).업적.w = w; G.touch_('모험가'); G.flush_(); }, view = k => G.call(k, 'state').data.state.stars;
  assert.deepStrictEqual(view(a), []);
  put(1, { k: now, n: 0, p: 200, q: 200 }); put(2, { k: G.shift_(now, -7), n: 60, p: 10, q: 0 }); put(3, { k: now, n: 0, p: 20, q: 0 });
  let s = view(a); assert.deepStrictEqual(s.map(x => x.by.nick), ['바다']); assert.strictEqual(s[0].mine, false); assert.deepStrictEqual(Object.keys(s[0].by).sort(), ['gear', 'job', 'look', 'nick', 'role']); assert.deepStrictEqual(Object.keys(s[0]).sort(), ['by', 'mine']);
  assert.deepStrictEqual(view(t), [{ no: 2, p: 60, q: 10 }]);
  put(1, { k: now, n: 0, p: 90, q: 10 }); assert.deepStrictEqual(view(t).map(x => x.no), [1, 2]);
  put(2, { k: G.shift_(now, -14), n: 60, p: 10, q: 0 }); assert.deepStrictEqual(view(t).map(x => x.no), [1]);
  G.call(t, 'gift', { nos: [2], xp: 50, gold: 0 }); G.reset(); assert.deepStrictEqual(G.find_('모험가', 2).업적.w, { k: now, n: 50, p: 0, q: 60 });
  G.call(t, 'undo', { id: G.rows_('기록').slice(-1)[0].ID }); G.reset(); assert.strictEqual(G.find_('모험가', 2).업적.w.n, 0);
  G.call(t, 'settings', { starOn: false }); assert.deepStrictEqual(view(a), []);
});

test('처음에는 단순하게: 매일 퀘스트는 바로 보상, 꺼진 메뉴는 쓸 수 없다', () => {
  const G = boot(); G.setup_(3, 'password1'); const a = login(G, 1), t = teacher(G); make(G, a, '하늘'); let s = G.call(a, 'state').data.state;
  assert.deepStrictEqual(s.menu, ['shop', 'plan', 'wall']); assert.strictEqual(s.market.on, false); assert(s.quests.every(x => x.q.자동 === (x.q.주기 === '매일'))); assert.deepStrictEqual(s.badges || s.me.badges.map(b => b.id), ['step', 'steady', 'master', 'notice', 'even']);
  for (const [k, d] of [['bank', { n: 1 }], ['goal', { text: '가', n: 60 }], ['writeLearn', { title: '제목', text: '내용이 열 글자가 넘습니다' }], ['writeVoice', { text: '의견을 보냅니다' }], ['invest', { id: 'sp', n: 1 }]]) assert(/꺼져/.test(G.call(a, k, d).msg), k);
  assert.strictEqual(G.call(a, 'settings', { menu: ALL }).ok, false); assert.deepStrictEqual(G.call(t, 'settings', { menu: ['bank', 'shop', 'x'] }).data.state.menu, ['shop', 'bank']);
  G.call(t, 'gift', { nos: [1], xp: 0, gold: 100 }); G.call(t, 'settings', { invest: true }); G.call(t, 'setQuotes', { v: { sp: 100 } }); G.call(a, 'bank', { n: 60 }); G.call(a, 'invest', { id: 'sp', n: 30 }); G.call(a, 'goal', { text: '가', n: 90 });
  G.call(t, 'settings', { menu: [] }); s = G.call(a, 'state').data.state; assert.strictEqual(s.me.gold, 100); assert.strictEqual(s.me.bank, 0); assert.strictEqual(s.me.worth, 0); assert.strictEqual(s.me.goal, null); assert(/꺼져/.test(G.call(a, 'buyGear', { id: 'straw' }).msg));
});
test('성과 장비: 배지를 얻어야만 생기고 살 수 없다', () => {
  const G = fresh(), a = login(G, 1); make(G, a, '하늘'); assert.strictEqual(G.call(a, 'wear', { id: 'scarf' }).ok, false); assert(/배지/.test(G.call(a, 'buyGear', { id: 'scarf' }).msg));
  const q = G.call(a, 'state').data.state.quests.find(x => x.q.자동).q; assert(G.call(a, 'ask', { id: q.ID, text: '했습니다' }).data.state.me.own.includes('scarf'));
  assert.strictEqual(G.call(a, 'wear', { id: 'scarf' }).data.state.me.gear['머리'], 'scarf'); assert.strictEqual(G.call(a, 'wear', { id: 'laurel' }).ok, false);
});

const JPG = n => 'data:image/jpeg;base64,/9j/' + 'A'.repeat(n) + '==';
test('담벼락: 붙이기, 댓글, 좋아요, 번호를 숨기고 내 것만 고친다', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2), t = teacher(G); make(G, a, '하늘'); make(G, b, '바다'); assert.strictEqual(G.call(a, 'saveWall', { 제목: 'x' }).ok, false);
  const w = G.call(t, 'saveWall', { 제목: '발표', 칸: ' 1모둠, ,2모둠 ', 색: '없는 색', 댓글: true, 열림: true }).data.state.walls[0]; assert.strictEqual(w.칸, '1모둠,2모둠'); assert.strictEqual(w.색, '초록 칠판');
  assert.strictEqual(G.call(a, 'post', { wall: w.ID }).ok, false); assert.strictEqual(G.call(a, 'post', { wall: w.ID, link: 'javascript:alert(1)' }).ok, false);
  let r = G.call(a, 'post', { wall: w.ID, title: '지도', text: '=SUM(1)', col: 9, color: 3 }).data; assert.strictEqual(r.posts.length, 1); const p = r.posts[0]; assert.strictEqual(p.col, 1); assert(p.mine); assert.strictEqual(p.no, 0);
  r = G.call(b, 'talk', { id: p.ID, text: '멋집니다' }).data; assert.strictEqual(r.posts[0].mine, false); assert.strictEqual(r.posts[0].no, 0); assert.strictEqual(r.posts[0].talk[0].no, 0); assert(r.posts[0].talk[0].mine);
  assert.deepStrictEqual(r.faces.map(f => f.nick), ['하늘', '바다']); assert.deepStrictEqual(Object.keys(r.faces[0]).sort(), ['gear', 'job', 'look', 'nick', 'role']);
  assert.strictEqual(G.call(b, 'heart', { id: p.ID }).data.posts[0].hearts, 1); assert.strictEqual(G.call(b, 'heart', { id: p.ID }).data.posts[0].hearts, 0);
  for (const [k, d] of [['post', { wall: w.ID, ID: p.ID, text: '남의 것' }], ['dropPost', { id: p.ID }], ['showPost', { id: p.ID }], ['dropWall', { id: w.ID }]]) assert.strictEqual(G.call(b, k, d).ok, false, k);
  const c = r.posts[0].talk[0].ID; assert.strictEqual(G.call(a, 'dropTalk', { id: c }).ok, false); assert.strictEqual(G.call(t, 'wall', { id: w.ID }).data.posts[0].talk[0].no, 2); assert.strictEqual(G.call(b, 'dropTalk', { id: c }).data.posts[0].talk.length, 0);
  assert.strictEqual(G.call(t, 'showPost', { id: p.ID }).data.posts[0].st, '숨김'); assert.strictEqual(G.call(b, 'wall', { id: w.ID }).data.posts.length, 0); assert.strictEqual(G.call(a, 'wall', { id: w.ID }).data.posts.length, 1); assert.strictEqual(G.call(b, 'talk', { id: p.ID, text: '가려진 쪽지' }).ok, false);
  G.call(t, 'saveWall', { ID: w.ID, 제목: '발표', 댓글: false, 열림: true }); G.call(t, 'showPost', { id: p.ID, on: 1 }); assert(/댓글을 쉬는/.test(G.call(b, 'talk', { id: p.ID, text: '글' }).msg)); assert(G.call(t, 'talk', { id: p.ID, text: '선생님' }).ok);
  G.call(t, 'saveWall', { ID: w.ID, 제목: '발표', 댓글: true, 확인: true, 열림: true }); r = G.call(b, 'post', { wall: w.ID, text: '확인 전' }).data; assert.strictEqual(r.posts[0].st, '대기'); assert.strictEqual(G.call(a, 'wall', { id: w.ID }).data.posts.length, 1); assert.strictEqual(G.call(t, 'state').data.state.walls[0].대기, 1); assert.strictEqual(G.call(a, 'state').data.state.walls[0].대기, 0);
  G.call(t, 'saveWall', { ID: w.ID, 제목: '발표', 열림: false }); assert(/닫은/.test(G.call(a, 'post', { wall: w.ID, text: '글' }).msg)); assert(G.call(a, 'wall', { id: w.ID }).ok);
});
test('담벼락 사진: 나누어 담고 그대로 돌려주며, 볼 수 있는 사람에게만 보낸다', () => {
  const G = fresh(), a = login(G, 1), b = login(G, 2), t = teacher(G); make(G, a, '하늘'); make(G, b, '바다'); const w = G.call(t, 'saveWall', { 제목: '사진', 댓글: true, 열림: true }).data.state.walls[0], up = (k, d) => G.call(k, 'upload', { wall: w.ID, data: d });
  for (const d of ['', 'data:text/html;base64,AAAA', 'data:image/jpeg;base64,"onerror=', JPG(135100)]) assert.strictEqual(up(a, d).ok, false);
  const big = JPG(134000), id = up(a, big).data; assert(/^p[0-9a-f]{10}$/.test(id)); assert.strictEqual(G.call(b, 'post', { wall: w.ID, photo: id }).ok, false); assert(!(id in G.call(b, 'photos', { ids: [id] }).data));
  const p = G.call(a, 'post', { wall: w.ID, photo: id }).data.posts[0]; for (let i = 0; i < 2; i++) assert.strictEqual(G.call(b, 'photos', { ids: [id, 'x'] }).data[id], big.replace(/=+$/, ''));
  G.call(t, 'showPost', { id: p.ID }); assert.deepStrictEqual(G.call(b, 'photos', { ids: [id] }).data, {}); G.call(t, 'showPost', { id: p.ID, on: 1 });
  assert.strictEqual(G.call(a, 'post', { wall: w.ID, ID: p.ID, text: '글만 고침' }).data.posts[0].photo, id);
  const n = () => Object.values(G.g.mem.books)[0]['시트1'].filter(r => r && r[0]).length - 1; assert.strictEqual(n(), 1); assert.strictEqual(G.call(a, 'post', { wall: w.ID, ID: p.ID, text: '사진 뺌', photo: '' }).data.posts[0].photo, ''); assert.strictEqual(n(), 0); assert.strictEqual(Object.keys(G.g.mem.books).length, 1);
});
test('담벼락 지우기: 쪽지, 댓글, 사진만 함께 지우고 다른 담벼락은 남는다', () => {
  const G = fresh(), a = login(G, 1), t = teacher(G); make(G, a, '하늘'); const mk = n => G.call(t, 'saveWall', { 제목: n, 댓글: true, 열림: true }).data.state.walls[0].ID, x = mk('가'), y = mk('나');
  for (let i = 0; i < 12; i++) for (const w of [x, y]) { const p = G.call(a, 'post', { wall: w, text: '글' + i, photo: i < 2 ? G.call(a, 'upload', { wall: w, data: JPG(50) }).data : undefined }).data.posts[0]; G.call(a, 'talk', { id: p.ID, text: '댓' + i }); }
  const s = G.call(t, 'dropWall', { id: x }).data.state; assert.deepStrictEqual(s.walls.map(w => [w.제목, w.수]), [['나', 12]]);
  const r = G.call(a, 'wall', { id: y }).data; assert.strictEqual(r.posts.length, 12); assert(r.posts.every(p => p.talk.length === 1)); assert.strictEqual(Object.keys(G.call(a, 'photos', { ids: r.posts.map(p => p.photo).filter(Boolean) }).data).length, 2);
  assert.strictEqual(G.call(a, 'wall', { id: x }).ok, false); G.call(a, 'post', { wall: y, text: '새 글' }); assert.strictEqual(G.call(a, 'wall', { id: y }).data.posts.length, 13);
  G.reset(); G.newYear_(2); G.reset(); assert.strictEqual(G.rows_('쪽지').length, 0); assert.strictEqual(G.rows_('담벼락').length, 0);
});

let bad = 0; for (const [n, f] of T) { try { f(); console.log('통과  ' + n); } catch (e) { bad++; console.log('실패  ' + n + '\n' + e.stack); } }
console.log(`${T.length - bad}/${T.length}`); process.exit(bad ? 1 : 0);
