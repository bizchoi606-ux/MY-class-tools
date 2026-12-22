/* 실행: node test/server.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const makeGas = require('../demo/shim.js'), seed = require('../demo/seed.js');
const src = fs.readFileSync(path.join(__dirname, '../src/Code.gs'), 'utf8');
function boot() {
  const g = makeGas(), names = ['SpreadsheetApp', 'PropertiesService', 'CacheService', 'LockService', 'HtmlService', 'Utilities'];
  const G = new Function(...names, src + '\nreturn {api,setup_,newYear_,rows_,add_,touch_,set_,get_,flush_,uid_,shift_,today_,monday_,periodKey_,level_,find_,JOBS,STATS,menuNewYear,reset(){MEMO={}}};')(...names.map(n => g[n]));
  G.g = g; let k = 0;
  G.call = (t, a, d, r) => JSON.parse(G.api(JSON.stringify({ a, t, d, r: r || 'r' + (++k) })));
  return G;
}
const T = [], test = (n, f) => T.push([n, f]);
const login = (G, no) => { G.reset(); const r = G.call('', 'login', { no, pin: ('0000' + G.find_('모험가', no).PIN).slice(-4) }); assert(r.ok, r.msg); return r.data.token; };
const teacher = G => G.call('', 'loginT', { pass: 'password1' }).data.token;
const fresh = () => { const G = boot(); G.setup_(3, 'password1'); return G; };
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
  assert.strictEqual(G.rows_('모험가').length, 5); assert.strictEqual(G.rows_('기록').length, 0); assert.strictEqual(G.rows_('보스').length, 8); assert(G.rows_('퀘스트').length > 5);
});
test('레벨 속도: 하루 40이면 190일 뒤 30대 후반', () => { const G = boot(); assert(G.level_(7600).lv >= 35 && G.level_(7600).lv <= 42, G.level_(7600).lv); assert.strictEqual(G.level_(1e6).lv, 50); assert.strictEqual(G.level_(0).lv, 1); });
test('체험판 자료가 열린다', () => { const G = boot(); seed(G); const r = G.call('', 'login', { no: 3, pin: '0000' }); assert(r.ok, r.msg); assert.strictEqual(r.data.state.me.gain, 120); assert(G.call('', 'loginT', { pass: 'demo-teacher' }).data.state.asks.length === 5); });

let bad = 0; for (const [n, f] of T) { try { f(); console.log('통과  ' + n); } catch (e) { bad++; console.log('실패  ' + n + '\n' + e.stack); } }
console.log(`${T.length - bad}/${T.length}`); process.exit(bad ? 1 : 0);
