/*
 * 우리 반 모험가 길드 - 서버 코드 (Google Apps Script)
 *
 * 구글 시트에 연결된 스크립트로 사용합니다. 시트가 곧 저장소입니다.
 * 이름이 밑줄(_)로 끝나는 함수는 웹 화면에서 직접 부를 수 없습니다.
 * 메뉴용 함수는 모두 첫 줄에서 getUi()를 부르므로 웹에서 부르면 바로 멈춥니다.
 */

var TZ = 'Asia/Seoul';
var MAX_LV = 50;
var MAX_FAIL = 5;          // 학생 PIN 연속 오류 허용 횟수
var MAX_FAIL_T = 20;       // 선생님 비밀번호 연속 오류 허용 횟수
var LOCK_SEC = 300;        // 잠금 시간(초)
var VERSION = '3';         // 시트 제목 줄을 새 판에 맞출 때 씀
var SESSION_SEC = 21600;   // 로그인 유지 시간(초), 최대 6시간

/* 열 형식: n 숫자, s 글자, j JSON, b 참거짓 */
var SCHEMA = {
  '모험가': { 번호: 'n', 별명: 's', PIN: 's', 직업: 's', 모습: 'j', 경험치: 'n', 골드: 'n', 능력치: 'j', 장착: 'j', 보유: 'j', 진행: 'j', 확인: 'n', 역할: 's', 사용: 'b', 저금: 'n', 저금기준: 'n', 저금주: 's', 목표: 'j', 투자: 'j', 업적: 'j' },
  '퀘스트': { ID: 's', 제목: 's', 설명: 's', 주기: 's', 능력: 's', 경험치: 'n', 골드: 'n', 자동: 'b', 사용: 'b' },
  '신청': { ID: 's', 시각: 's', 번호: 'n', 퀘스트: 's', 제목: 's', 한줄: 's', 상태: 's', 답글: 's' },
  '상점': { ID: 's', 이름: 's', 설명: 's', 가격: 'n', 재고: 'n', 주간제한: 'n', 사용: 'b', 그림: 's' },
  '쿠폰': { ID: 's', 시각: 's', 번호: 'n', 상품: 's', 이름: 's', 가격: 'n', 상태: 's', 처리: 's' },
  '보스': { ID: 's', 이름: 's', 그림: 's', 설명: 's', 체력: 'n', 남은체력: 'n', 보상: 's', 상태: 's', 처리: 's' },
  '알림장': { ID: 's', 날짜: 's', 종류: 's', 제목: 's', 내용: 's', 고정: 'b', 확인: 'j' },
  '자료': { ID: 's', 날짜: 's', 종류: 's', 제목: 's', 링크: 's' },
  '시세': { ID: 's', 이름: 's', 지금: 'n', 기록: 'j' },
  '일정': { ID: 's', 날짜: 's', 제목: 's' },
  '기록': { ID: 's', 시각: 's', 번호: 'n', 내용: 's', 경험치: 'n', 골드: 'n', 능력: 's', 취소: 'b' },
  '배움': { ID: 's', 시각: 's', 번호: 'n', 과목: 's', 제목: 's', 내용: 's', 나눔: 'b', 상태: 's', 답글: 's', 응원: 'j' },
  '의견': { ID: 's', 시각: 's', 번호: 'n', 내용: 's', 상태: 's', 공개: 'b', 답글: 's', 공감: 'j' },
  '담벼락': { ID: 's', 날짜: 's', 제목: 's', 설명: 's', 칸: 's', 색: 's', 댓글: 'b', 확인: 'b', 열림: 'b', 수: 'n', 대기: 'n', 최근: 's' },
  '쪽지': { ID: 's', 시각: 's', 담: 's', 번호: 'n', 칸: 'n', 제목: 's', 내용: 's', 링크: 's', 사진: 's', 색: 'n', 상태: 's', 하트: 'j' },
  '댓글': { ID: 's', 시각: 's', 쪽지: 's', 번호: 'n', 내용: 's' },
  '설정': { 항목: 's', 값: 's' }
};
var TAIL = { '신청': 1500, '쿠폰': 1500, '기록': 1500, '배움': 600, '의견': 300, '쪽지': 800, '댓글': 3000 };
var WALL_COLORS = ['초록 칠판', '맑은 하늘', '나무판', '밤하늘', '벚꽃'];
var PHOTO_MAX = 500, PHOTO_LEN = 135000, PHOTO_CUT = 45000;      // 사진 수, 한 장의 글자 수, 시트 한 칸에 나누어 담는 글자 수

var STATS = ['지혜', '체력', '배려', '성실', '창의'];
var PERIODS = ['매일', '매주', '한 번'];
var JOBS = ['기사', '마법사', '궁수', '치유사', '음유시인', '발명가'];
var SUBJECTS = { 국어: '지혜', 수학: '지혜', 사회: '지혜', 과학: '지혜', 영어: '지혜', 도덕: '배려', 체육: '체력', 음악: '창의', 미술: '창의', 실과: '창의', 책: '지혜', 이야기: '창의', 생활: '성실' };
var CHEERS = ['멋져요', '나도 배웠어요', '알려 줘서 고마워요'];
var VOICE = ['읽고 있어요', '학급회의로', '반영했어요', '답변했어요'];
var LEARN_XP = 15, LEARN_GOLD = 7;
var NOTICE_KINDS = ['알림장', '숙제', '준비물', '행사'];

var FILE_KINDS = ['한글', 'PDF', 'PPT', '사진', '영상', '링크'];
var PICS = ['선물', '의자', '음표', '주사위', '분필', '마이크', '전화', '공', '영화', '책', '간식', '우유', '재활용', '화분', '빗자루', '컴퓨터', '창문'];
/* 투자 항구: 실제 지수를 따라가는 세 가지. 비트코인처럼 하루 변동이 큰 자산은 넣지 않습니다. */
var FUNDS = [['kospi', '코스피', 'KRX:KOSPI'], ['nasdaq', '나스닥', 'INDEXNASDAQ:.IXIC'], ['sp', 'S&P 500', 'INDEXSP:.INX']];
/* 배지: [이름표, 이름, 얻는 방법, 세는 항목, 필요한 수] */
var BADGES = [
  ['step', '첫 발걸음', '퀘스트를 처음으로 완수합니다.', 'q', 1], ['steady', '꾸준한 모험가', '퀘스트를 50번 완수합니다.', 'q', 50], ['master', '퀘스트 장인', '퀘스트를 200번 완수합니다.', 'q', 200],
  ['learn', '배움의 시작', '배움 기록을 처음으로 확인받습니다.', 'l', 1], ['scholar', '도서관의 벗', '배움 기록을 20번 확인받습니다.', 'l', 20], ['story', '이야기꾼', '상상 이야기를 3편 씁니다.', 's', 3],
  ['cheer', '응원 대장', '친구의 배움을 20번 응원합니다.', 'c', 20], ['notice', '꼼꼼한 눈', '알림장을 20번 확인합니다.', 'n', 20], ['voice', '변화를 만든 목소리', '보낸 의견이 우리 반에 반영됩니다.', 'v', 1],
  ['goal', '약속을 지킨 저금통', '목표 저축을 이룹니다.', 'g', 1], ['boss', '함께한 승리', '우리 반이 보스를 물리칩니다.', 'r', 1], ['even', '다섯 빛깔', '다섯 능력치를 모두 100 이상으로 키웁니다.', 'e', 100]
];
var ROLES = [['칠판 도우미', '쉬는 시간마다 칠판을 깨끗이 지웁니다.'], ['우유 도우미', '우유를 가져오고 빈 통을 정리합니다.'], ['분리배출', '종이와 플라스틱을 나누어 버립니다.'], ['도서 관리', '학급 문고를 번호대로 정리합니다.'], ['화분 도우미', '화분에 물을 주고 상태를 살핍니다.'], ['환기 도우미', '쉬는 시간에 창문을 열고 닫습니다.'], ['체육 도우미', '체육 시간에 쓰는 물건을 챙깁니다.'], ['질서 도우미', '이동할 때 줄 서기를 이끕니다.']];

/* 꾸미기 장비: 골드로 사는 가상 보상 (비용 0원, 재고 무제한) */
var GEAR = [
  ['straw', '머리', '밀짚모자', 40, 1], ['band', '머리', '새싹 머리띠', 40, 1], ['cat', '머리', '고양이 귀', 80, 5],
  ['bunny', '머리', '토끼 귀', 80, 5], ['witch', '머리', '마녀 모자', 120, 10], ['helm', '머리', '강철 투구', 160, 15],
  ['flower', '머리', '꽃 화관', 160, 15], ['horn', '머리', '용의 뿔', 260, 25], ['crown', '머리', '황금 왕관', 400, 40],
  ['capeR', '등', '붉은 망토', 60, 3], ['capeB', '등', '바다 망토', 60, 3], ['bag', '등', '모험가 배낭', 90, 8],
  ['capeS', '등', '별밤 망토', 180, 18], ['wingF', '등', '요정 날개', 300, 28], ['wingA', '등', '천사 날개', 420, 38],
  ['slime', '동료', '말랑 슬라임', 100, 6], ['chick', '동료', '병아리', 100, 6], ['kitty', '동료', '까만 고양이', 180, 12],
  ['fox', '동료', '꼬마 여우', 240, 20], ['ghost', '동료', '수줍은 유령', 300, 30], ['dragon', '동료', '아기 용', 500, 42],
  /* 성과 장비: 팔지 않고, 여섯 번째 칸의 배지를 얻으면 바로 생깁니다. */
  ['scarf', '머리', '모험가 두건', 0, 1, 'step'], ['owl', '동료', '똘똘 부엉이', 0, 1, 'notice'], ['laurel', '머리', '월계관', 0, 1, 'steady'],
  ['capeP', '등', '무지개 망토', 0, 1, 'even'], ['capeG', '등', '황금 망토', 0, 1, 'master']
];
/* 켜고 끄는 메뉴: 마을, 알림장, 퀘스트, 내 방은 항상 있습니다. 처음에는 상점과 일정만 켭니다. */
var MENUS = [
  ['shop', '상점', '골드로 쿠폰과 꾸미기 장비를 삽니다.', '3월부터'], ['plan', '일정', '시간표, 다가오는 일정, 1인 1역을 봅니다.', '3월부터'],
  ['wall', '담벼락', '사진, 글, 링크를 붙이고 댓글을 나눕니다.', '3월부터'],
  ['boss', '학급 보스', '모두의 경험치로 보스를 물리치고 학급 보상을 받습니다.', '4월쯤'], ['learn', '배움 도서관', '배운 것을 기록하고 응원합니다. 선생님이 확인할 글이 늘어납니다.', '4월쯤'],
  ['voice', '의견함', '제안을 보내고 공감합니다. 선생님의 답글이 필요합니다.', '4월쯤'], ['bank', '은행', '저금, 목표 저축, 물가, 투자를 배웁니다.', '2학기쯤']
];
var MENU_OF = { wall: 'wall', post: 'wall', dropPost: 'wall', heart: 'wall', talk: 'wall', dropTalk: 'wall', upload: 'wall', photos: 'wall', buy: 'shop', buyGear: 'shop', bank: 'bank', goal: 'bank', invest: 'bank', writeLearn: 'learn', cheer: 'learn', writeVoice: 'voice', agree: 'voice' };
var BADGE_MENU = { l: 'learn', s: 'learn', c: 'learn', g: 'bank', r: 'boss', v: 'voice' };

var DEFAULTS = {
  '퀘스트': [
    ['아침 독서', '등교 후 10분 이상 책을 읽습니다.', '매일', '지혜', 10, 5, true],
    ['알림장 확인', '오늘 알림장을 읽고 준비물을 챙깁니다.', '매일', '성실', 5, 2, true],
    ['내 자리 정리', '하교 전에 책상과 사물함을 정리합니다.', '매일', '성실', 5, 2, true],
    ['1인 1역 완수', '맡은 역할을 끝까지 해냅니다.', '매일', '성실', 10, 5, true],
    ['몸 움직이기', '20분 이상 운동하거나 밖에서 활동합니다.', '매일', '체력', 10, 5, true],
    ['도움의 손길', '친구나 가족을 도운 일을 적습니다.', '매일', '배려', 10, 5, true],
    ['질문 하나', '수업 시간에 떠오른 질문이나 발표한 내용을 적습니다.', '매일', '지혜', 10, 5, true],
    ['책 한 권 완독', '책 제목과 마음에 남은 한 문장을 적습니다.', '매주', '지혜', 40, 20, false],
    ['배움 정리왕', '한 주 동안 배운 내용을 공책 한 쪽에 정리합니다.', '매주', '성실', 40, 20, false],
    ['나만의 작품', '그림, 글, 만들기, 영상 등 작품 하나를 완성합니다.', '매주', '창의', 40, 20, false],
    ['고마운 편지', '고마운 사람에게 짧은 편지를 전합니다.', '매주', '배려', 30, 15, false],
    ['학급회의 의견 내기', '우리 반을 더 좋게 만들 의견을 냅니다.', '매주', '배려', 30, 15, false],
    ['새로운 도전', '한 번도 해 보지 않은 일에 도전하고 느낀 점을 적습니다.', '한 번', '창의', 60, 30, false]
  ],
  '상점': [
    ['자리 선택권', '하루 동안 원하는 자리에 앉습니다.', 120, -1, 1],
    ['신청곡 재생권', '쉬는 시간에 신청곡 한 곡을 들려줍니다.', 60, -1, 1],
    ['선생님과 보드게임', '점심시간에 친구 두 명과 함께합니다.', 150, -1, 1],
    ['칠판 꾸미기권', '하루 동안 칠판 한쪽을 자유롭게 꾸밉니다.', 80, -1, 1],
    ['일일 DJ', '아침 음악을 하루 동안 고릅니다.', 80, -1, 1],
    ['칭찬 전화권', '선생님이 가정에 칭찬 연락을 드립니다.', 100, -1, 1]
  ],
  '보스': [
    ['서먹 슬라임', 'slime', '교실 가득 어색함을 뿜습니다. 먼저 건넨 인사에 약합니다.', '전체 자리 바꾸기'],
    ['웅성 골렘', 'golem', '모두가 한꺼번에 말할 때 커집니다. 경청에 약합니다.', '자유 체육 1시간'],
    ['투덜 버섯', 'mushroom', '불평 포자를 퍼뜨립니다. 고맙다는 말에 약합니다.', '학급 보드게임 시간'],
    ['먼지 대왕', 'dust', '치우지 않은 자리에서 자라납니다. 정리 정돈에 약합니다.', '교실 영화 상영회'],
    ['늦잠 곰', 'bear', '포근한 이불로 모두를 재웁니다. 아침 독서에 약합니다.', '야외 수업 1시간'],
    ['깜빡 유령', 'ghost', '준비물과 숙제를 잊게 합니다. 알림장에 약합니다.', '간이 장기자랑'],
    ['내일 달팽이', 'snail', '모든 일을 내일로 미룹니다. 오늘의 한 걸음에 약합니다.', '요리 또는 만들기 활동'],
    ['작별의 용', 'dragon', '한 해의 끝을 지키는 마지막 보스입니다. 함께한 추억에 약합니다.', '학급 마무리 잔치']
  ]
};

/* ───────── 웹 진입점 ───────── */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('우리 반 모험가 길드')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function api(json) {
  var lock = null, who = null;
  try {
    var q = JSON.parse(json), act = Object.prototype.hasOwnProperty.call(ACTIONS, q.a) ? ACTIONS[q.a] : null;
    if (!act) fail_('알 수 없는 요청입니다.');
    MEMO = {};
    if (act.who !== 'open') {
      who = session_(q.t);
      if (!who) return JSON.stringify({ ok: false, login: true, msg: '로그인이 끝났습니다. 다시 로그인하세요.' });
      if ((act.who === 'T' && who !== 'T') || (act.who === 'S' && who === 'T')) fail_('권한이 없습니다.');
    }
    if (MENU_OF[q.a] && !menuOn_(MENU_OF[q.a])) fail_('지금은 꺼져 있는 메뉴입니다. 새로고침하세요.');
    var d = q.d || {}, out;
    if (act.write) {
      lock = LockService.getScriptLock();
      if (!lock.tryLock(20000)) { lock = null; fail_('지금 접속이 많습니다. 잠시 후 다시 시도하세요.'); }
      var cache = CacheService.getScriptCache(), rid = 'r_' + who + '_' + clip_(q.r, 40);
      if (!q.r || !cache.get(rid)) {      // 같은 요청이 두 번 도착해도 한 번만 처리
        out = act.run(who, d);
        if (act.state) { market_(); quotes_(); rows_('모험가').forEach(function (x) { interest_(x); badges_(x); }); heads_(); }   // 새 주의 물가와 이자, 시세, 배지를 저장
        flush_();
        if (q.r) cache.put(rid, '1', 600);
      }
    } else out = act.run(who, d);
    if (act.state) out = { state: state_(who), info: out };
    return JSON.stringify({ ok: true, data: out === undefined ? null : out });
  } catch (e) {
    var msg = e && e.known ? e.message : '문제가 생겼습니다. 새로고침 후 다시 시도하세요.' + (who === 'T' ? ' (' + (e && e.message) + ')' : '');
    return JSON.stringify({ ok: false, msg: msg });
  } finally {
    if (lock) lock.releaseLock();
  }
}

/* ───────── 저장소: 시트를 표로 읽고 한꺼번에 씀 ───────── */

var MEMO = {};

function book_() {
  return SpreadsheetApp.getActiveSpreadsheet() ||
    SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOK'));
}
function dec_(v, k) {
  if (k === 'n') { var n = Number(v); return isFinite(n) ? n : 0; }
  if (k === 'b') return v === true || /^(true|o|y|1)$/i.test(String(v));
  if (k === 'j') { try { return JSON.parse(v) || {}; } catch (e) { return {}; } }
  if (Object.prototype.toString.call(v) === '[object Date]')
    return Utilities.formatDate(v, TZ, 'yyyy-MM-dd HH:mm').replace(' 00:00', '');
  return v === null || v === undefined ? '' : String(v);
}
function enc_(v, k) {
  if (k === 'j') return JSON.stringify(v || {});
  if (k === 'n') return Number(v) || 0;
  if (k === 'b') return !!v;
  return String(v === null || v === undefined ? '' : v).replace(/^=/, '＝');   // 수식으로 바뀌는 것을 막음
}
function load_(name, tail) {
  var s = book_().getSheetByName(name);
  if (!s) {
    if (!PropertiesService.getScriptProperties().getProperty('PASS')) fail_('아직 처음 설정을 하지 않았습니다. 구글 시트의 [길드 관리] 메뉴를 확인하세요.');
    s = makeSheet_(book_(), name);      // 새 판으로 바꾸었을 때 모자란 시트를 채움
  }
  var cols = Object.keys(SCHEMA[name]), last = s.getLastRow();
  var start = tail ? Math.max(2, last - tail + 1) : 2, all = [];
  if (last >= 2) all = s.getRange(start, 1, last - start + 1, cols.length).getValues().map(function (r) {
    var o = {};
    cols.forEach(function (c, i) { o[c] = dec_(r[i], SCHEMA[name][c]); });
    return o;
  });
  var key = cols[0];
  return { sheet: s, cols: cols, start: start, all: all, added: [], gone: [], dirty: false,
    rows: all.filter(function (o) { return o[key] !== '' && o[key] !== 0; }) };
}
function tb_(name) { return MEMO[name] || (MEMO[name] = load_(name, TAIL[name])); }
function rows_(name) { return tb_(name).rows; }
function find_(name, id) {
  var key = tb_(name).cols[0];
  return rows_(name).filter(function (o) { return String(o[key]) === String(id); })[0] || null;
}
function touch_(name) { tb_(name).dirty = true; }
function add_(name, o) {
  var t = tb_(name); t.cols.forEach(function (c) { if (o[c] === undefined && SCHEMA[name][c] === 'j') o[c] = {}; });
  t.added.push(o); t.rows.push(o); return o; }
function drop_(name, o) {
  var t = tb_(name); t.gone.push(o);
  t.rows = t.rows.filter(function (x) { return x !== o; });
}
function flush_() {
  Object.keys(MEMO).filter(function (k) { return SCHEMA[k]; }).forEach(function (name) {
    var t = MEMO[name], kinds = SCHEMA[name];
    var row = function (o) { return t.cols.map(function (c) { return enc_(o[c], kinds[c]); }); };
    var gone = t.gone.map(function (o) { return t.all.indexOf(o); }).filter(function (i) { return i >= 0; });
    if (gone.length > 8) {            // 많이 지울 때는 남은 줄을 한 번에 다시 씀
      var left = t.all.filter(function (o) { return t.gone.indexOf(o) < 0; }), n = t.all.length - left.length;
      if (left.length) t.sheet.getRange(t.start, 1, left.length, t.cols.length).setValues(left.map(row));
      t.sheet.getRange(t.start + left.length, 1, n, t.cols.length).clearContent();
      t.all = left; t.dirty = false; gone = [];
    }
    if (t.dirty && t.all.length) t.sheet.getRange(t.start, 1, t.all.length, t.cols.length).setValues(t.all.map(row));
    if (t.added.length) {
      var at = Math.max(t.sheet.getLastRow(), 1) + 1, lack = at + t.added.length - 1 - t.sheet.getMaxRows();
      if (lack > 0) t.sheet.insertRowsAfter(t.sheet.getMaxRows(), lack + 200);
      t.sheet.getRange(at, 1, t.added.length, t.cols.length).setValues(t.added.map(row));
    }
    gone.sort(function (a, b) { return b - a; }).forEach(function (i) { t.sheet.deleteRow(t.start + i); });
  });
  SpreadsheetApp.flush();
}

/* ───────── 도우미 ───────── */

function fail_(msg) { var e = new Error(msg); e.known = true; throw e; }
function clip_(v, n) { return String(v === null || v === undefined ? '' : v).replace(/\u0000/g, '').trim().slice(0, n); }
function int_(v, lo, hi) { var n = Math.round(Number(v)); if (!isFinite(n)) n = lo; return Math.min(hi, Math.max(lo, n)); }
function uid_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function today_() { return now_().slice(0, 10); }
function shift_(day, n) {
  var p = day.split('-'), d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + n));
  return d.toISOString().slice(0, 10);
}
function monday_(day) {
  var p = day.split('-'), w = new Date(Date.UTC(+p[0], p[1] - 1, +p[2])).getUTCDay();
  return shift_(day, -((w + 6) % 7));
}
function isDay_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s); }
function periodKey_(period) { return period === '매일' ? today_() : period === '매주' ? 'W' + monday_(today_()) : 'once'; }
function get_(key, def) { var r = find_('설정', key); return r ? r.값 : def; }
function set_(key, val) {
  var r = find_('설정', key);
  if (r) { r.값 = String(val); touch_('설정'); } else add_('설정', { 항목: key, 값: String(val) });
}
function menuOn_(k) { return json_('메뉴', ['shop', 'plan', 'wall']).indexOf(k) >= 0; }
function owns_(s, g) { return !!(s.보유[g[0]] || (g[5] && (s.업적.b || {})[g[5]])); }
function json_(key, def) { try { return JSON.parse(get_(key, '')) || def; } catch (e) { return def; } }
function lvNeed_(lv) { return 40 + 8 * lv; }          // lv에서 lv+1이 되는 데 필요한 경험치
function level_(xp) {
  var lv = 1, left = Math.max(0, xp);
  while (lv < MAX_LV && left >= lvNeed_(lv)) { left -= lvNeed_(lv); lv++; }
  return { lv: lv, cur: lv >= MAX_LV ? lvNeed_(lv) : left, need: lvNeed_(lv) };
}
function newPin_() {
  var h = Utilities.getUuid().replace(/-/g, ''), pin;
  pin = ('0000' + (parseInt(h.slice(0, 8), 16) % 10000)).slice(-4);
  return /^(\d)\1{3}$|^1234$/.test(pin) ? newPin_() : pin;
}
function hash_(s) {
  var salt = PropertiesService.getScriptProperties().getProperty('SALT') || '';
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + s, Utilities.Charset.UTF_8));
}
function session_(token) {
  if (!token || !/^[\w-]{10,60}$/.test(token)) return null;
  var v = CacheService.getScriptCache().get('s_' + token);
  if (!v) return null;
  if (v === 'T') return 'T';
  var me = find_('모험가', v);
  return me && me.사용 ? me.번호 : null;
}
function open_(who) {
  var token = Utilities.getUuid();
  CacheService.getScriptCache().put('s_' + token, String(who), SESSION_SEC);
  return token;
}
function guard_(key, max, check, msg) {
  var c = CacheService.getScriptCache(), k = 'f_' + key, n = Number(c.get(k) || 0);
  if (n >= max) fail_('여러 번 틀려 5분 동안 잠겼습니다. 선생님께 말씀드리세요.');
  if (!check()) { c.put(k, String(n + 1), LOCK_SEC); fail_(msg); }
  c.remove(k);
}
function student_(no) { return interest_(find_('모험가', no) || fail_('모험가를 찾을 수 없습니다.')); }
function days_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }

/* ───────── 길드 은행과 물가 ───────── */

/* 월요일마다, 지난 한 주 동안 계속 맡겨 둔 금액(저금기준)에 이자를 붙입니다. */
function rate_() { return int_(get_('이자율', 5), 0, 20); }
function interestOf_(base) { return Math.min(int_(get_('이자한도', 10), 0, 100), Math.floor(base * rate_() / 100)); }
function interest_(s) {
  var now = monday_(today_());
  if (s.저금주 === now) return s;
  if (isDay_(s.저금주)) {
    var weeks = Math.min(60, Math.max(0, Math.floor(days_(s.저금주, now) / 7)));
    for (var i = 0; i < weeks; i++) { s.저금 += interestOf_(s.저금기준); s.저금기준 = s.저금; }
  }
  s.저금주 = now; touch_('모험가');
  return s;
}
/* 물가: 한 사람이 주머니에 가진 골드(저금 제외)의 평균이 기준보다 많으면 오르고 적으면 내립니다. 한 주에 10%씩, 80~130% 안에서만 움직입니다. */
function market_() {
  var m = json_('물가', { week: '', idx: 100, hist: [] }), now = monday_(today_());
  if (!menuOn_('bank') || get_('물가사용', 'O') !== 'O') return { on: false, idx: 100, hist: [], avg: 0, base: 0 };
  var stu = rows_('모험가').filter(function (s) { return s.사용 && s.별명; }), base = int_(get_('기준골드', 200), 10, 9999);
  var avg = stu.length ? Math.round(stu.reduce(function (a, s) { return a + s.골드; }, 0) / stu.length) : base;
  if (m.week !== now) {
    var want = int_(Math.round(avg / base * 20) * 5, 80, 130), first = !m.week;
    m.idx = first ? 100 : m.idx + Math.max(-10, Math.min(10, want - m.idx));
    m.week = now; m.hist = m.hist.concat([[now, m.idx]]).slice(-12);
    set_('물가', JSON.stringify(m));
  }
  return { on: true, idx: m.idx, hist: m.hist, avg: avg, base: base };
}
function price_(g) { return Math.max(1, Math.round(g.가격 * market_().idx / 100)); }

/* 시세: 시트의 GOOGLEFINANCE 수식(F열)에서 지금 값을 읽습니다. 읽지 못하면 마지막 값이나 선생님이 넣은 값을 씁니다. */
function investOn_() { return menuOn_('bank') && get_('투자사용', 'X') === 'O'; }
function quoteSheet_() {
  if (!rows_('시세').length) { FUNDS.forEach(function (f) { add_('시세', { ID: f[0], 이름: f[1], 지금: 0, 기록: {} }); }); flush_(); MEMO = {}; }
  var s = tb_('시세').sheet;
  FUNDS.forEach(function (f, i) { s.getRange(2 + i, 6).setFormula('=IFERROR(GOOGLEFINANCE("' + f[2] + '","price"),"")'); });
}
function quotes_() {
  if (!investOn_()) return [];
  var list = rows_('시세'); if (!list.length) return [];
  if (!MEMO.__q) {
    MEMO.__q = tb_('시세').sheet.getRange(2, 6, list.length, 1).getValues().map(function (v) { return typeof v[0] === 'number' ? v[0] : 0; });
    list.forEach(function (f, i) {
      var v = MEMO.__q[i];
      if (v > 0 && !(f.지금 > 0 && Math.abs(v / f.지금 - 1) > .5)) quote_(f, v); else MEMO.__q[i] = 0;    // 하루아침에 절반 넘게 달라진 값은 오류로 봄
    });
  }
  return list.map(function (f, i) { return { id: f.ID, name: f.이름, now: f.지금, hist: f.기록.h || [], auto: MEMO.__q[i] > 0 }; });
}
function quote_(f, v) {
  var h = f.기록.h || [], day = today_(), old = f.지금; v = Math.round(v * 100) / 100;
  if (h.length && h[h.length - 1][0] === day) { if (old === v) return; h[h.length - 1][1] = v; } else h = h.concat([[day, v]]).slice(-20);
  f.지금 = v; f.기록 = { h: h }; touch_('시세');
}
function fund_(id) { return rows_('시세').filter(function (f) { return f.ID === id; })[0] || null; }
function worth_(s, id) { var h = s.투자[id], f = fund_(id); return h && f && f.지금 > 0 ? Math.floor(h.u * f.지금 + 1e-6) : h ? h.c : 0; }
function allWorth_(s) { return Object.keys(s.투자).reduce(function (a, id) { return a + worth_(s, id); }, 0); }

/* ───────── 담벼락 ───────── */

/* 사진은 본 시트가 무거워지지 않게 따로 만든 '사진첩' 시트에 비공개로 둡니다. 로그인한 사람에게만 화면으로 보냅니다. */
function photoSheet_(make) {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('PHOTO'), b = null;
  if (id) try { b = SpreadsheetApp.openById(id); } catch (e) { b = null; }
  if (!b) {
    if (!make) return null;
    b = SpreadsheetApp.create('모험가 길드 사진첩'); p.setProperty('PHOTO', b.getId());
    b.getSheets()[0].appendRow(['ID', '시각', '번호', '1', '2', '3']);
  }
  return b.getSheets()[0];
}
function photoIds_(s) { var n = s ? s.getLastRow() : 0; return n < 2 ? [] : s.getRange(2, 1, n - 1, 3).getValues(); }
/* 여러 명이 한꺼번에 올려도 서로 기다리지 않도록, 한 줄 덧붙이기만 합니다. */
function savePhoto_(no, data) {
  var m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/]+)=*$/.exec(String(data || ''));
  if (!m || m[1].length > PHOTO_LEN) fail_('올릴 수 없는 사진입니다. 다른 사진을 골라 주세요.');
  var s = photoSheet_(true);
  if (s.getLastRow() > PHOTO_MAX) fail_('사진첩이 가득 찼습니다. 선생님께서 지난 담벼락을 지우면 다시 올릴 수 있습니다.');
  var id = 'p' + uid_(), row = [id, now_(), no];      // 숫자로만 된 ID는 시트가 숫자로 바꾸므로 글자로 시작
  for (var i = 0; i < 3; i++) { var c = m[1].slice(i * PHOTO_CUT, (i + 1) * PHOTO_CUT); row.push(c ? 'x' + c : ''); }
  s.appendRow(row);
  return id;
}
function readPhotos_(ids) {
  var cache = CacheService.getScriptCache(), out = {}, s, list;
  ids.forEach(function (id) {
    var keys = [0, 1, 2].map(function (i) { return 'p_' + id + '_' + i; }), got = cache.getAll(keys), v;
    if (got[keys[0]] && got[keys[1]] && got[keys[2]]) v = keys.map(function (k) { return got[k]; });
    else {
      if (!list) { s = photoSheet_(false); list = photoIds_(s).map(function (r) { return String(r[0]); }); }
      var at = list.indexOf(id); if (at < 0) return;
      v = s.getRange(at + 2, 4, 1, 3).getValues()[0].map(function (c) { return String(c || 'x'); });
      var put = {}; keys.forEach(function (k, i) { put[k] = v[i]; }); cache.putAll(put, 21600);
    }
    out[id] = 'data:image/jpeg;base64,' + v.map(function (c) { return c.slice(1); }).join('');
  });
  return out;
}
/* 지운 쪽지의 사진과, 하루가 지나도록 붙이지 않은 사진을 정리합니다. */
function dropPhotos_(ids, sweep) {
  var s = photoSheet_(false), used = {}, old = shift_(today_(), -1); if (!s) return;
  if (sweep) rows_('쪽지').forEach(function (p) { used[p.사진] = 1; });
  photoIds_(s).map(function (r, i) { var id = String(r[0]); return ids.indexOf(id) >= 0 || (sweep && !used[id] && dec_(r[1], 's').slice(0, 10) < old) ? i + 2 : 0; })
    .filter(Boolean).reverse().forEach(function (i) { s.deleteRow(i); });
}
function cols_(w) { return w.칸 ? w.칸.split(',') : []; }
function sees_(p, who) { return who === 'T' || p.상태 === '공개' || p.번호 === who; }
function recount_(w) {
  var l = rows_('쪽지').filter(function (p) { return p.담 === w.ID; });
  w.수 = l.filter(function (p) { return p.상태 === '공개'; }).length; w.대기 = l.filter(function (p) { return p.상태 === '대기'; }).length; touch_('담벼락');
}
/* 학생에게는 번호를 보내지 않습니다. 얼굴은 한 번만 보내고 순서로 가리킵니다. */
function wall_(id, who) {
  var w = find_('담벼락', id) || fail_('지워진 담벼락입니다.'), T = who === 'T', me = T ? 0 : who, faces = [], at = {}, stu = {}, talk = {}, n = Math.max(1, cols_(w).length);
  rows_('모험가').forEach(function (s) { stu[s.번호] = s; });
  var by = function (no) { if (!no) return -1; if (!stu[no]) return -2; if (at[no] === undefined) { at[no] = faces.length; faces.push(face_(stu[no])); } return at[no]; };
  rows_('댓글').forEach(function (c) { (talk[c.쪽지] = talk[c.쪽지] || []).push(c); });
  var posts = rows_('쪽지').filter(function (p) { return p.담 === w.ID && sees_(p, who); }).reverse().map(function (p) {
    return { ID: p.ID, at: p.시각, col: Math.min(n - 1, p.칸), title: p.제목, text: p.내용, link: p.링크, photo: p.사진, color: p.색, st: p.상태, by: by(p.번호), mine: p.번호 === me, no: T ? p.번호 : 0,
      hearts: Object.keys(p.하트).length, my: !!p.하트[me], talk: (talk[p.ID] || []).map(function (c) { return { ID: c.ID, at: c.시각, text: c.내용, by: by(c.번호), mine: c.번호 === me, no: T ? c.번호 : 0 }; }) };
  });
  return { ID: w.ID, title: w.제목, desc: w.설명, cols: cols_(w), color: w.색, canTalk: w.댓글, check: w.확인, open: w.열림, faces: faces, posts: posts };
}
/* 쓸 수 있는 담벼락인지 확인. 닫힌 담벼락에는 선생님만 씁니다. */
function openWall_(id, who) {
  var w = find_('담벼락', id) || fail_('지워진 담벼락입니다.');
  if (who !== 'T') { if (!student_(who).별명) fail_('캐릭터를 먼저 만드세요.'); if (!w.열림) fail_('선생님이 닫은 담벼락입니다.'); }
  return w;
}
function post_(id, who) { var p = find_('쪽지', id); if (!p || !sees_(p, who)) fail_('지워진 쪽지입니다.'); return p; }
function todayCount_(name, no) { var day = today_(); return rows_(name).filter(function (r) { return r.번호 === no && r.시각.slice(0, 10) === day; }).length; }

/* ───────── 배지 ───────── */

function count_(s, key, n) { s.업적[key] = Math.max(0, (s.업적[key] || 0) + n); touch_('모험가'); }
function tally_(s, key) { return key === 'e' ? Math.min.apply(null, STATS.map(function (k) { return s.능력치[k] || 0; })) : s.업적[key] || 0; }
function badges_(s) {
  var b = s.업적.b || {};
  if (s.목표.n && !s.목표.d && s.저금 >= s.목표.n) { s.목표.d = today_(); count_(s, 'g', 1); }
  BADGES.forEach(function (x) { if (!b[x[0]] && tally_(s, x[3]) >= x[4]) { b[x[0]] = today_(); s.업적.b = b; touch_('모험가'); } });
}
/* 새 판에서 늘어난 열의 제목을 채움 */
function heads_() {
  if (get_('판', '') === VERSION) return;
  Object.keys(SCHEMA).forEach(function (name) { var c = Object.keys(SCHEMA[name]); tb_(name).sheet.getRange(1, 1, 1, c.length).setValues([c]).setFontWeight('bold').setBackground('#ffe08a'); });
  set_('판', VERSION);
}

/* ───────── 보상 ───────── */

/* 경험치는 개인 성장과 학급 보스 공격에 함께 쓰입니다. 빼앗는 기능은 두지 않습니다. */
function grant_(s, xp, gold, stat, text) {
  s.경험치 += xp; s.골드 += gold;
  var w = week_(s); w.n += xp; s.업적.w = w;
  if (stat) s.능력치[stat] = (s.능력치[stat] || 0) + xp;
  touch_('모험가');
  add_('기록', { ID: uid_(), 시각: now_(), 번호: s.번호, 내용: text, 경험치: xp, 골드: gold, 능력: stat || '', 취소: false });
  hit_(xp);
}
/* 주간 경험치: k 이번 주 월요일, n 이번 주, p 지난주, q 지지난주 */
function week_(s) {
  var w = s.업적.w || {}, now = monday_(today_()), gap = w.k ? Math.round(days_(w.k, now) / 7) : 9;
  if (gap === 0) return w;
  return { k: now, n: 0, p: gap === 1 ? w.n : 0, q: gap === 1 ? w.p : gap === 2 ? w.n : 0 };
}
/* 이번 주 빛나는 모험가: 친구가 아니라 자기의 지지난주와 견주어 지난주에 많이 자란 세 명(같으면 다섯 명까지). 번호순으로 돌려주어 순위를 만들지 않습니다. */
function stars_(stu) {
  if (get_('빛나는사용', 'O') !== 'O') return [];
  var all = stu.filter(function (s) { return s.별명; }).map(function (s) { var w = week_(s); return { s: s, p: w.p, q: w.q, up: w.p - w.q }; })
    .filter(function (x) { return x.p >= 30 && x.up > 0; }).sort(function (a, b) { return b.up - a.up; });
  return all.filter(function (x, i) { return i < 3 || (i < 5 && x.up === all[2].up); }).sort(function (a, b) { return a.s.번호 - b.s.번호; });
}
function activeBoss_() { return rows_('보스').filter(function (b) { return b.상태 === '전투'; })[0] || null; }
function hit_(power) {
  var b = activeBoss_();
  if (!b) { set_('모은힘', Number(get_('모은힘', 0)) + power); return; }
  b.남은체력 -= power;
  if (b.남은체력 <= 0) {
    set_('모은힘', Number(get_('모은힘', 0)) - b.남은체력);   // 남는 힘은 다음 보스에게
    b.남은체력 = 0; b.상태 = '격파'; b.처리 = today_();
    rows_('모험가').forEach(function (s) { if (s.사용 && s.별명) count_(s, 'r', 1); });
  }
  touch_('보스');
}

/* ───────── 화면에 보낼 내용 ───────── */

function quests_() { return rows_('퀘스트').filter(function (q) { return q.사용; }); }
function progress_(s, q) { return s.진행[q.ID] === periodKey_(q.주기); }
function face_(s) { return { nick: s.별명, job: s.직업, look: s.모습, gear: s.장착, role: s.역할 }; }

function state_(who) {
  var today = today_(), T = who === 'T', stu = rows_('모험가').filter(function (s) { return s.사용; });
  var out = {
    who: T ? 'T' : 'S', today: today, now: now_(), cls: get_('학급명', '우리 반 모험가 길드'), hello: get_('인사말', '배우고, 나누고, 함께 자라는 모험'),
    timetable: json_('시간표', []), links: json_('링크', []), shopOpen: get_('상점열림', 'O') === 'O',
    daily: int_(get_('하루한도', 5), 1, 20), power: Number(get_('모은힘', 0)),
    notices: rows_('알림장').slice().sort(function (a, b) { return (b.고정 - a.고정) || (a.날짜 < b.날짜 ? 1 : a.날짜 > b.날짜 ? -1 : 0); })  .slice(0, T ? 60 : 30).map(function (n) {
      var o = { ID: n.ID, 날짜: n.날짜, 종류: n.종류, 제목: n.제목, 내용: n.내용, 고정: n.고정 };
      if (T) o.done = Object.keys(n.확인).map(Number); else o.ok = !!n.확인[who];
      return o;
    }),
    files: rows_('자료').slice().sort(function (a, b) { return a.날짜 < b.날짜 ? 1 : -1; }), fileKinds: FILE_KINDS, pics: PICS, roles: json_('역할표', ROLES),
    dday: { name: get_('디데이이름', ''), date: get_('디데이날짜', '') }, quotes: quotes_(), invest: { on: investOn_(), max: int_(get_('투자한도', 100), 10, 9999) },
    walls: !menuOn_('wall') ? [] : rows_('담벼락').slice().reverse().map(function (w) { return { ID: w.ID, 날짜: w.날짜, 제목: w.제목, 설명: w.설명, 칸: w.칸, 색: w.색, 댓글: w.댓글, 확인: w.확인, 열림: w.열림, 수: w.수, 대기: T ? w.대기 : 0, 최근: w.최근 }; }), wallColors: WALL_COLORS,
    events: rows_('일정').filter(function (e) { return e.날짜 >= today; }).sort(function (a, b) { return a.날짜 < b.날짜 ? -1 : 1; }).slice(0, 30),
    bosses: rows_('보스').filter(function (b) { return T || (menuOn_('boss') && b.상태 !== '대기'); }),
    market: market_(), rate: rate_(), topic: menuOn_('learn') ? get_('상상주제', '') : '', menus: MENUS, menu: MENUS.map(function (m) { return m[0]; }).filter(menuOn_), subjects: SUBJECTS, cheers: CHEERS, voice: VOICE,
    gear: GEAR, stats: STATS, jobs: JOBS, maxLv: MAX_LV
  };
  var week = shift_(today, -6), log = rows_('기록').filter(function (r) { return !r.취소; });
  var active = {};
  log.forEach(function (r) { if (r.시각.slice(0, 10) >= week) active[r.번호] = (active[r.번호] || 0) + 1; });
  out.weekCount = Object.keys(active).length;
  out.total = stu.length;
  var mon = monday_(today), wk = log.filter(function (r) { return r.시각.slice(0, 10) >= mon; }), sum = function (l) { return l.reduce(function (a, r) { return a + r.골드; }, 0); };
  out.guild = { today: sum(log.filter(function (r) { return r.시각.slice(0, 10) === today; })), week: sum(wk), asset: stu.reduce(function (a, s) { return a + s.골드 + s.저금 + allWorth_(s); }, 0),
    quests: rows_('신청').filter(function (r) { return r.상태 === '승인' && r.시각.slice(0, 10) >= mon; }).length };
  var fresh = rows_('배움').filter(function (r) { return r.상태 === '확인' && r.시각.slice(0, 10) >= mon; });
  out.guild.learn = fresh.length; out.guild.cheer = fresh.reduce(function (a, r) { return a + Object.keys(r.응원).length; }, 0);

  out.starOn = get_('빛나는사용', 'O') === 'O';
  out.stars = stars_(stu).map(function (x) { return T ? { no: x.s.번호, p: x.p, q: x.q } : { by: face_(x.s), mine: x.s.번호 === who }; });

  var nick = {}; rows_('모험가').forEach(function (s) { nick[s.번호] = s; });
  var learn = function (r) {
    var c = CHEERS.map(function (k, i) { return Object.keys(r.응원).filter(function (n) { return r.응원[n] === i + 1; }).length; }), a = nick[r.번호] || {};
    return { ID: r.ID, 시각: r.시각, 과목: r.과목, 제목: r.제목, 내용: r.내용, 나눔: r.나눔, 상태: r.상태, 답글: r.답글, cheer: c, my: T ? 0 : r.응원[who] || 0, mine: r.번호 === who, no: T ? r.번호 : 0, by: a.별명 ? face_(a) : null };
  };
  var voice = function (r) { return { ID: r.ID, 시각: r.시각, 내용: r.내용, 상태: r.상태, 공개: r.공개, 답글: r.답글, n: Object.keys(r.공감).length, my: !!r.공감[who], mine: r.번호 === who, no: T ? r.번호 : 0 }; };
  if (!T) {
    var me = student_(who), mine = function (r) { return r.번호 === me.번호; }, lv = level_(me.경험치), seen = level_(me.확인);
    out.me = { no: me.번호, nick: me.별명, job: me.직업, look: me.모습, gear: me.장착, own: GEAR.filter(function (g) { return owns_(me, g); }).map(function (g) { return g[0]; }), role: me.역할,
      bank: me.저금, soon: interestOf_(me.저금기준), xp: me.경험치, gold: me.골드, stat: me.능력치, lv: lv, gain: me.경험치 - me.확인, seenLv: seen.lv, goal: me.목표.n ? me.목표 : null,
      hold: Object.keys(me.투자).map(function (id) { return { id: id, cost: me.투자[id].c, now: worth_(me, id) }; }), worth: allWorth_(me),
      badges: BADGES.filter(function (b) { return !BADGE_MENU[b[3]] || menuOn_(BADGE_MENU[b[3]]) || (me.업적.b || {})[b[0]]; }).map(function (b) { return { id: b[0], name: b[1], how: b[2], need: b[4], n: Math.min(b[4], tally_(me, b[3])), day: (me.업적.b || {})[b[0]] || '' }; }), seenB: me.업적.seen || 0 };
    out.mates = stu.filter(function (s) { return s !== me && s.별명; }).map(face_);   // 번호, 레벨, 골드는 보내지 않음
    var d = me.진행.__d || {};
    out.used = d.d === today ? d.n : 0;
    out.quests = quests_().map(function (q) { return { q: q, done: progress_(me, q) }; });
    out.asks = rows_('신청').filter(mine).slice(-20).reverse();
    out.log = rows_('기록').filter(mine).filter(function (r) { return !r.취소; }).slice(-15).reverse();
    out.coupons = rows_('쿠폰').filter(mine).filter(function (c) { return c.상태 !== '환불'; }).slice(-30).reverse();
    out.shop = rows_('상점').filter(function (g) { return g.사용; }).map(function (g) { return { g: g, price: price_(g), left: weekLeft_(me, g) }; });
    out.learn = !menuOn_('learn') ? [] : rows_('배움').filter(function (r) { return r.번호 === me.번호 || (r.상태 === '확인' && r.나눔); }).slice(-60).reverse().map(learn);
    out.voices = !menuOn_('voice') ? [] : rows_('의견').filter(function (r) { return r.번호 === me.번호 || r.공개; }).slice(-40).reverse().map(voice);
  } else {
    out.students = rows_('모험가').map(function (s) {
      return { no: s.번호, nick: s.별명, pin: ('0000' + s.PIN).slice(-4), job: s.직업, look: s.모습, gear: s.장착, role: s.역할, on: s.사용,
        gold: s.골드, bank: s.저금, worth: allWorth_(s), badges: Object.keys(s.업적.b || {}).length, xp: s.경험치, stat: s.능력치, lv: level_(s.경험치), week: active[s.번호] || 0 };
    });
    out.mates = stu.filter(function (s) { return s.별명; }).map(face_);
    out.quests = rows_('퀘스트');
    out.shop = rows_('상점');
    out.asks = rows_('신청').filter(function (r) { return r.상태 === '대기'; });
    out.coupons = rows_('쿠폰').filter(function (r) { return r.상태 === '사용신청'; });
    out.log = rows_('기록').slice(-60).reverse();
    out.learn = rows_('배움').slice(-120).reverse().map(learn);
    out.voices = rows_('의견').slice(-80).reverse().map(voice);
    out.eco = { cap: int_(get_('이자한도', 10), 0, 100), paid: get_('주급주', '') === monday_(today_()) };
  }
  return out;
}
function weekLeft_(s, g) {
  if (g.주간제한 <= 0) return 99;
  var from = monday_(today_());
  var n = rows_('쿠폰').filter(function (c) { return c.번호 === s.번호 && c.상품 === g.ID && c.상태 !== '환불' && c.시각.slice(0, 10) >= from; }).length;
  return Math.max(0, g.주간제한 - n);
}

/* ───────── 요청 처리 ───────── */

function editRow_(name, d, build) {
  var o = build(d), old = d.ID ? find_(name, d.ID) : null;
  if (d.ID && !old) fail_('이미 지워진 항목입니다.');
  if (old) { Object.keys(o).forEach(function (k) { old[k] = o[k]; }); touch_(name); }
  else { o.ID = uid_(); add_(name, o); }
}
function pick_(v, list) { return list.indexOf(v) >= 0 ? v : list[0]; }

var ACTIONS = {
  hello: { who: 'open', run: function () { return { cls: get_('학급명', '우리 반 모험가 길드'), hello: get_('인사말', '배우고, 나누고, 함께 자라는 모험') }; } },
  login: { who: 'open', run: function (w, d) {
    var no = int_(d.no, 0, 999), pin = clip_(d.pin, 4), s = find_('모험가', no);
    guard_('n' + no, MAX_FAIL, function () { return s && s.사용 && /^\d{4}$/.test(pin) && ('0000' + s.PIN).slice(-4) === pin; }, '번호 또는 PIN이 맞지 않습니다.');
    return { token: open_(no), state: state_(no) };
  } },
  loginT: { who: 'open', run: function (w, d) {
    var saved = PropertiesService.getScriptProperties().getProperty('PASS');
    if (!saved) fail_('구글 시트의 [길드 관리] 메뉴에서 처음 설정을 먼저 하세요.');
    guard_('teacher', MAX_FAIL_T, function () { return hash_(clip_(d.pass, 60)) === saved; }, '비밀번호가 맞지 않습니다.');
    return { token: open_('T'), state: state_('T') };
  } },
  logout: { who: 'any', run: function (w, d) { if (/^[\w-]{10,60}$/.test(d.token || '')) CacheService.getScriptCache().remove('s_' + d.token); } },
  state: { who: 'any', state: true, run: function () {} },

  /* 학생 */
  create: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), nick = clip_(d.nick, 8);
    if (nick.length < 2) fail_('별명은 2~8글자로 정하세요.');
    if (rows_('모험가').some(function (x) { return x !== s && x.별명 === nick; })) fail_('이미 쓰고 있는 별명입니다.');
    if (s.별명) fail_('별명은 선생님께 말씀드려 바꿀 수 있습니다.');
    s.별명 = nick; s.직업 = pick_(d.job, JOBS); s.모습 = look_(d.look); touch_('모험가');
  } },
  look: { who: 'S', write: true, state: true, run: function (w, d) { student_(w).모습 = look_(d.look); touch_('모험가'); } },
  seen: { who: 'S', write: true, run: function (w) { var s = student_(w); s.확인 = s.경험치; s.업적.seen = Object.keys(s.업적.b || {}).length; touch_('모험가'); } },
  ask: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), q = find_('퀘스트', d.id), text = clip_(d.text, 100), today = today_();
    if (!q || !q.사용) fail_('지금은 할 수 없는 퀘스트입니다.');
    if (!s.별명) fail_('캐릭터를 먼저 만드세요.');
    if (progress_(s, q)) fail_('이미 신청한 퀘스트입니다.');
    if (text.length < 2) fail_('무엇을 했는지 한 줄로 적으세요.');
    var c = s.진행.__d && s.진행.__d.d === today ? s.진행.__d.n : 0;
    if (c >= int_(get_('하루한도', 5), 1, 20)) fail_('오늘 할 수 있는 퀘스트를 모두 했습니다. 내일 다시 만나요.');
    s.진행.__d = { d: today, n: c + 1 }; s.진행[q.ID] = periodKey_(q.주기); touch_('모험가');
    add_('신청', { ID: uid_(), 시각: now_(), 번호: s.번호, 퀘스트: q.ID, 제목: q.제목, 한줄: text, 상태: q.자동 ? '승인' : '대기', 답글: '' });
    if (q.자동) { grant_(s, q.경험치, q.골드, q.능력, q.제목 + ': ' + text); count_(s, 'q', 1); }
    return { auto: q.자동 };
  } },
  buy: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), g = find_('상점', d.id);
    if (get_('상점열림', 'O') !== 'O') fail_('지금은 상점이 쉬는 시간입니다.');
    if (!g || !g.사용) fail_('지금은 팔지 않는 상품입니다.');
    if (g.재고 === 0) fail_('모두 팔렸습니다.');
    if (weekLeft_(s, g) <= 0) fail_('이번 주에는 더 살 수 없습니다.');
    var cost = price_(g);
    if (d.price !== undefined && Number(d.price) !== cost) fail_('물가가 바뀌어 가격이 달라졌습니다. 새로고침 후 다시 확인하세요.');
    if (s.골드 < cost) fail_('골드가 부족합니다.');
    s.골드 -= cost; touch_('모험가');
    if (g.재고 > 0) { g.재고--; touch_('상점'); }
    add_('쿠폰', { ID: uid_(), 시각: now_(), 번호: s.번호, 상품: g.ID, 이름: g.이름, 가격: cost, 상태: '보유', 처리: '' });
  } },
  buyGear: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), g = GEAR.filter(function (x) { return x[0] === d.id; })[0];
    if (!g) fail_('없는 장비입니다.');
    if (g[5]) fail_('배지를 얻으면 생기는 장비입니다.');
    if (s.보유[g[0]]) fail_('이미 가지고 있습니다.');
    if (level_(s.경험치).lv < g[4]) fail_('레벨 ' + g[4] + '부터 살 수 있습니다.');
    if (s.골드 < g[3]) fail_('골드가 부족합니다.');
    s.골드 -= g[3]; s.보유[g[0]] = 1; s.장착[g[1]] = g[0]; touch_('모험가');
  } },
  wear: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), g = GEAR.filter(function (x) { return x[0] === d.id; })[0];
    if (!g || !owns_(s, g)) fail_('가지고 있지 않은 장비입니다.');
    s.장착[g[1]] = s.장착[g[1]] === g[0] ? '' : g[0]; touch_('모험가');
  } },
  useCoupon: { who: 'S', write: true, state: true, run: function (w, d) {
    var c = find_('쿠폰', d.id);
    if (!c || c.번호 !== w || c.상태 !== '보유') fail_('사용할 수 없는 쿠폰입니다.');
    c.상태 = '사용신청'; touch_('쿠폰');
  } },
  bank: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), n = Math.round(Number(d.n));
    if (!isFinite(n) || n === 0 || Math.abs(n) > 99999) fail_('금액을 다시 확인하세요.');
    if (n > 0 && s.골드 < n) fail_('가진 골드보다 많이 맡길 수 없습니다.');
    if (n < 0 && s.저금 < -n) fail_('저금한 골드보다 많이 찾을 수 없습니다.');
    s.골드 -= n; s.저금 += n; s.저금기준 = Math.min(s.저금기준, s.저금); touch_('모험가');
  } },
  goal: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), t = clip_(d.text, 20);
    if (d.off) s.목표 = {};
    else {
      if (!t) fail_('무엇을 위해 모으는지 적으세요.');
      if (!(Number(d.n) >= 50)) fail_('목표는 50골드부터 정할 수 있습니다.');
      if (s.저금 >= int_(d.n, 50, 99999)) fail_('이미 모은 금액보다 큰 목표를 정하세요.');
      s.목표 = { t: t, n: int_(d.n, 50, 99999) };
    }
    touch_('모험가');
  } },
  invest: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), n = Math.round(Number(d.n)), q = quotes_(), f = fund_(d.id), h = f && s.투자[f.ID];
    if (!isFinite(n) || n === 0 || Math.abs(n) > 99999) fail_('금액을 다시 확인하세요.');
    if (!f || !(f.지금 > 0)) fail_('시세를 준비하고 있습니다. 나중에 다시 시도하세요.');
    if (n > 0) {
      if (!investOn_()) fail_('지금은 투자 항구가 쉬는 시간입니다.');
      if (s.골드 < n) fail_('가진 골드보다 많이 투자할 수 없습니다.');
      var used = Object.keys(s.투자).reduce(function (a, k) { return a + s.투자[k].c; }, 0), max = int_(get_('투자한도', 100), 10, 9999);
      if (used + n > max) fail_('투자는 모두 합쳐 ' + max + '골드까지 할 수 있습니다. 지금 ' + used + '골드를 투자했습니다.');
      s.골드 -= n; h = h || { u: 0, c: 0 }; h.u += n / f.지금; h.c += n; s.투자[f.ID] = h;
    } else {
      var v = h ? worth_(s, f.ID) : 0; n = -n;
      if (n > v) fail_('투자한 금액보다 많이 찾을 수 없습니다.');
      s.골드 += n;
      if (n === v) delete s.투자[f.ID]; else { h.c = Math.max(0, Math.round(h.c * (1 - n / v))); h.u *= 1 - n / v; }
    }
    touch_('모험가');
  } },
  check: { who: 'S', write: true, state: true, run: function (w, d) {
    var n = find_('알림장', d.id); if (!n) fail_('지워진 알림장입니다.');
    if (n.확인[w]) delete n.확인[w]; else n.확인[w] = 1;
    count_(student_(w), 'n', n.확인[w] ? 1 : -1); touch_('알림장');
  } },
  pin: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w); if (!(s.업적.b || {})[d.id]) fail_('아직 얻지 못한 배지입니다.');
    s.장착['배지'] = s.장착['배지'] === d.id ? '' : d.id; touch_('모험가');
  } },
  writeLearn: { who: 'S', write: true, state: true, run: function (w, d) {
    var s = student_(w), t = clip_(d.title, 40), x = clip_(d.text, 800), day = today_();
    if (!s.별명) fail_('캐릭터를 먼저 만드세요.');
    if (t.length < 2 || x.length < 10) fail_('제목과 내용(10글자 이상)을 적으세요.');
    if (rows_('배움').filter(function (r) { return r.번호 === w && r.상태 !== '다시' && r.시각.slice(0, 10) === day; }).length >= 1) fail_('배움 기록은 하루에 하나씩 쓸 수 있습니다.');
    add_('배움', { ID: uid_(), 시각: now_(), 번호: w, 과목: pick_(d.subject, Object.keys(SUBJECTS)), 제목: t, 내용: x, 나눔: !!d.share, 상태: '대기', 답글: '', 응원: {} });
  } },
  dropLearn: { who: 'S', write: true, state: true, run: function (w, d) {
    var r = find_('배움', d.id);
    if (!r || r.번호 !== w) fail_('내 기록만 지울 수 있습니다.');
    if (r.상태 === '확인') { r.나눔 = false; touch_('배움'); } else drop_('배움', r);
  } },
  cheer: { who: 'S', write: true, state: true, run: function (w, d) {
    var r = find_('배움', d.id), k = int_(d.k, 1, CHEERS.length);
    if (!r || r.상태 !== '확인' || !r.나눔 || r.번호 === w) fail_('응원할 수 없는 기록입니다.');
    if (!r.응원[w]) count_(student_(w), 'c', 1); else if (r.응원[w] === k) count_(student_(w), 'c', -1);
    if (r.응원[w] === k) delete r.응원[w]; else r.응원[w] = k;
    touch_('배움');
  } },
  writeVoice: { who: 'S', write: true, state: true, run: function (w, d) {
    var x = clip_(d.text, 300), day = today_();
    if (x.length < 5) fail_('의견을 5글자 이상 적으세요.');
    if (rows_('의견').filter(function (r) { return r.번호 === w && r.시각.slice(0, 10) === day; }).length >= 3) fail_('의견은 하루에 세 번까지 보낼 수 있습니다.');
    add_('의견', { ID: uid_(), 시각: now_(), 번호: w, 내용: x, 상태: '새 의견', 공개: false, 답글: '', 공감: {} });
  } },
  agree: { who: 'S', write: true, state: true, run: function (w, d) {
    var r = find_('의견', d.id);
    if (!r || !r.공개) fail_('공개된 의견에만 공감할 수 있습니다.');
    if (r.공감[w]) delete r.공감[w]; else r.공감[w] = 1;
    touch_('의견');
  } },

  /* 담벼락: 선생님과 학생이 함께 씁니다. 바뀐 담벼락을 바로 돌려줍니다. */
  wall: { who: 'any', run: function (w, d) { return wall_(d.id, w); } },
  photos: { who: 'any', run: function (w, d) {
    var ok = {}; rows_('쪽지').forEach(function (p) { if (p.사진 && sees_(p, w)) ok[p.사진] = 1; });
    return readPhotos_((d.ids || []).slice(0, 6).map(String).filter(function (id) { return ok[id]; }));
  } },
  upload: { who: 'any', run: function (w, d) {
    var c = CacheService.getScriptCache(), k = 'u_' + w, n = Number(c.get(k) || 0);
    openWall_(d.wall, w); if (w !== 'T' && n >= 40) fail_('사진을 너무 많이 올렸습니다. 나중에 다시 올려 주세요.');
    c.put(k, String(n + 1), SESSION_SEC);
    return savePhoto_(w === 'T' ? 0 : w, d.data);
  } },
  post: { who: 'any', write: true, run: function (w, d) {
    var me = w === 'T' ? 0 : w, b = openWall_(d.wall, w), p = d.ID ? post_(d.ID, w) : null, u = clip_(d.link, 500), pic = p ? p.사진 : '';
    if (p && (p.번호 !== me || p.담 !== b.ID)) fail_('내가 붙인 쪽지만 고칠 수 있습니다.');
    if (!p && me && todayCount_('쪽지', me) >= 30) fail_('쪽지는 하루에 30장까지 붙일 수 있습니다.');
    if (u && !/^https:\/\/[^\s"'<>]+$/.test(u)) fail_('링크는 https://로 시작해야 합니다.');
    if (d.photo === '') pic = '';
    else if (d.photo) { if (!photoIds_(photoSheet_(false)).some(function (r) { return String(r[0]) === d.photo && Number(r[2]) === me; })) fail_('사진을 다시 올려 주세요.'); pic = d.photo; }
    var o = { 칸: int_(d.col, 0, Math.max(0, cols_(b).length - 1)), 제목: clip_(d.title, 60), 내용: clip_(d.text, 1000), 링크: u, 사진: pic, 색: int_(d.color, 0, 5) };
    if (!o.제목 && !o.내용 && !u && !pic) fail_('글, 사진, 링크 가운데 하나는 넣어 주세요.');
    if (p) { if (p.사진 && p.사진 !== pic) dropPhotos_([p.사진]); Object.keys(o).forEach(function (k) { p[k] = o[k]; }); if (me && b.확인) p.상태 = '대기'; touch_('쪽지'); }
    else { o.ID = uid_(); o.시각 = now_(); o.담 = b.ID; o.번호 = me; o.상태 = me && b.확인 ? '대기' : '공개'; o.하트 = {}; add_('쪽지', o); b.최근 = now_(); }
    recount_(b); return wall_(b.ID, w);
  } },
  dropPost: { who: 'any', write: true, run: function (w, d) {
    var p = post_(d.id, w), b = find_('담벼락', p.담); if (w !== 'T' && p.번호 !== w) fail_('내가 붙인 쪽지만 지울 수 있습니다.');
    if (p.사진) dropPhotos_([p.사진]);
    rows_('댓글').filter(function (c) { return c.쪽지 === p.ID; }).forEach(function (c) { drop_('댓글', c); });
    drop_('쪽지', p); recount_(b); return wall_(b.ID, w);
  } },
  heart: { who: 'any', write: true, run: function (w, d) {
    var p = post_(d.id, w), me = w === 'T' ? 0 : w; openWall_(p.담, w);
    if (p.하트[me]) delete p.하트[me]; else p.하트[me] = 1;
    touch_('쪽지'); return wall_(p.담, w);
  } },
  talk: { who: 'any', write: true, run: function (w, d) {
    var p = post_(d.id, w), b = openWall_(p.담, w), me = w === 'T' ? 0 : w, x = clip_(d.text, 200);
    if (!x) fail_('댓글을 적어 주세요.');
    if (me && !b.댓글) fail_('댓글을 쉬는 담벼락입니다.');
    if (me && todayCount_('댓글', me) >= 100) fail_('댓글은 하루에 100개까지 쓸 수 있습니다.');
    add_('댓글', { ID: uid_(), 시각: now_(), 쪽지: p.ID, 번호: me, 내용: x }); b.최근 = now_(); touch_('담벼락');
    return wall_(b.ID, w);
  } },
  dropTalk: { who: 'any', write: true, run: function (w, d) {
    var c = find_('댓글', d.id) || fail_('이미 지워진 댓글입니다.'); if (w !== 'T' && c.번호 !== w) fail_('내가 쓴 댓글만 지울 수 있습니다.');
    drop_('댓글', c); return wall_(post_(c.쪽지, w).담, w);
  } },

  /* 선생님 */
  showPost: { who: 'T', write: true, run: function (w, d) {
    var p = post_(d.id, w); p.상태 = d.on ? '공개' : '숨김'; touch_('쪽지'); recount_(find_('담벼락', p.담)); return wall_(p.담, w);
  } },
  saveWall: { who: 'T', write: true, state: true, run: function (w, d) {
    var t = clip_(d.제목, 40), old = d.ID && find_('담벼락', d.ID); if (!t) fail_('담벼락 이름을 적으세요.');
    photoSheet_(true);                // 사진첩은 여기서 한 번만 만듦 (학생들이 동시에 올릴 때 둘이 생기지 않게)
    editRow_('담벼락', d, function () {
      var o = { 제목: t, 설명: clip_(d.설명, 200), 칸: String(d.칸 || '').split(',').map(function (x) { return clip_(x, 16); }).filter(Boolean).slice(0, 12).join(','), 색: pick_(d.색, WALL_COLORS), 댓글: !!d.댓글, 확인: !!d.확인, 열림: !!d.열림 };
      if (!old) { o.날짜 = today_(); o.수 = 0; o.대기 = 0; o.최근 = ''; }
      return o;
    });
  } },
  dropWall: { who: 'T', write: true, state: true, run: function (w, d) {
    var b = find_('담벼락', d.id); if (!b) return;
    var gone = {}, pics = [];
    rows_('쪽지').filter(function (p) { return p.담 === b.ID; }).forEach(function (p) { gone[p.ID] = 1; if (p.사진) pics.push(p.사진); drop_('쪽지', p); });
    rows_('댓글').filter(function (c) { return gone[c.쪽지]; }).forEach(function (c) { drop_('댓글', c); });
    drop_('담벼락', b); dropPhotos_(pics, true);
  } },
  judgeLearn: { who: 'T', write: true, state: true, run: function (w, d) {
    var n = 0;
    (d.ids || []).slice(0, 300).forEach(function (id) {
      var r = find_('배움', id), s = r && find_('모험가', r.번호);
      if (!s || r.상태 !== '대기') return;
      r.답글 = clip_(d.reply, 100); r.상태 = d.ok ? '확인' : '다시'; n++;
      if (d.ok) { grant_(s, LEARN_XP, LEARN_GOLD, SUBJECTS[r.과목] || '지혜', '배움 기록(' + r.과목 + '): ' + r.제목); count_(s, 'l', 1); if (r.과목 === '이야기') count_(s, 's', 1); }
    });
    touch_('배움');
    return { n: n };
  } },
  hideLearn: { who: 'T', write: true, state: true, run: function (w, d) {
    var r = find_('배움', d.id); if (!r) fail_('기록을 찾을 수 없습니다.');
    r.나눔 = !r.나눔; touch_('배움');
  } },
  answer: { who: 'T', write: true, state: true, run: function (w, d) {
    var r = find_('의견', d.id); if (!r) fail_('의견을 찾을 수 없습니다.');
    var s = find_('모험가', r.번호), was = r.상태 === '반영했어요';
    r.상태 = pick_(d.status, VOICE); if (s && was !== (r.상태 === '반영했어요')) count_(s, 'v', was ? -1 : 1);
    r.답글 = clip_(d.reply, 300); r.공개 = !!d.open; touch_('의견');
  } },
  payRoles: { who: 'T', write: true, state: true, run: function (w, d) {
    var wk = monday_(today_()), gold = int_(d.gold, 1, 200), n = 0;
    if (get_('주급주', '') === wk) fail_('이번 주 주급은 이미 주었습니다.');
    rows_('모험가').forEach(function (s) { if (s.사용 && s.역할) { grant_(s, 0, gold, '', '1인 1역 주급: ' + s.역할); n++; } });
    if (!n) fail_('역할이 있는 학생이 없습니다. [모험가]에서 먼저 정하세요.');
    set_('주급주', wk);
    return { n: n };
  } },
  judge: { who: 'T', write: true, state: true, run: function (w, d) {
    var n = 0;
    (d.ids || []).slice(0, 500).forEach(function (id) {
      var r = find_('신청', id);
      if (!r || r.상태 !== '대기') return;
      var s = find_('모험가', r.번호), q = find_('퀘스트', r.퀘스트);
      if (!s) return;
      if (d.ok) {
        r.상태 = '승인';
        grant_(s, q ? q.경험치 : 10, q ? q.골드 : 5, q ? q.능력 : '', r.제목 + ': ' + r.한줄); count_(s, 'q', 1);
      } else {
        r.상태 = '다시'; r.답글 = clip_(d.reply, 60);
        delete s.진행[r.퀘스트];
        if (s.진행.__d && s.진행.__d.d === r.시각.slice(0, 10)) s.진행.__d.n = Math.max(0, s.진행.__d.n - 1);
        touch_('모험가');
      }
      n++;
    });
    touch_('신청');
    return { n: n };
  } },
  gift: { who: 'T', write: true, state: true, run: function (w, d) {
    var xp = int_(d.xp, 0, 500), gold = int_(d.gold, 0, 500), text = clip_(d.text, 60) || '선생님의 칭찬';
    if (!xp && !gold) fail_('경험치나 골드를 정하세요.');
    if (!(d.nos || []).length) fail_('모험가를 고르세요.');
    d.nos.forEach(function (no) { grant_(student_(no), xp, gold, STATS.indexOf(d.stat) >= 0 ? d.stat : '', text); });
  } },
  undo: { who: 'T', write: true, state: true, run: function (w, d) {
    var r = find_('기록', d.id);
    if (!r || r.취소) fail_('이미 취소한 기록입니다.');
    var s = student_(r.번호), b = activeBoss_();
    s.경험치 = Math.max(0, s.경험치 - r.경험치); s.골드 = Math.max(0, s.골드 - r.골드); s.확인 = Math.min(s.확인, s.경험치);
    if (r.능력) s.능력치[r.능력] = Math.max(0, (s.능력치[r.능력] || 0) - r.경험치);
    var wk = week_(s), day = r.시각.slice(0, 10), slot = day >= wk.k ? 'n' : day >= shift_(wk.k, -7) ? 'p' : day >= shift_(wk.k, -14) ? 'q' : '';
    if (slot) { wk[slot] = Math.max(0, wk[slot] - r.경험치); s.업적.w = wk; }
    if (b) { b.남은체력 = Math.min(b.체력, b.남은체력 + r.경험치); touch_('보스'); }
    else set_('모은힘', Math.max(0, Number(get_('모은힘', 0)) - r.경험치));
    r.취소 = true; touch_('기록'); touch_('모험가');
  } },
  coupon: { who: 'T', write: true, state: true, run: function (w, d) {
    var c = find_('쿠폰', d.id);
    if (!c || c.상태 !== '사용신청') fail_('이미 처리한 쿠폰입니다.');
    if (d.to === 'refund') { var s = student_(c.번호); s.골드 += c.가격; touch_('모험가'); }
    c.상태 = d.to === 'done' ? '사용완료' : d.to === 'refund' ? '환불' : '보유';
    c.처리 = now_(); touch_('쿠폰');
  } },
  saveQuest: { who: 'T', write: true, state: true, run: function (w, d) {
    editRow_('퀘스트', d, function () {
      var t = clip_(d.제목, 30); if (!t) fail_('퀘스트 이름을 적으세요.');
      return { 제목: t, 설명: clip_(d.설명, 120), 주기: pick_(d.주기, PERIODS), 능력: pick_(d.능력, STATS), 경험치: int_(d.경험치, 0, 500), 골드: int_(d.골드, 0, 500), 자동: !!d.자동, 사용: !!d.사용 };
    });
  } },
  saveGoods: { who: 'T', write: true, state: true, run: function (w, d) {
    editRow_('상점', d, function () {
      var t = clip_(d.이름, 30); if (!t) fail_('상품 이름을 적으세요.');
      return { 이름: t, 설명: clip_(d.설명, 120), 가격: int_(d.가격, 1, 9999), 재고: d.재고 === '' || d.재고 === undefined ? -1 : int_(d.재고, -1, 999), 주간제한: int_(d.주간제한, 0, 20), 사용: !!d.사용, 그림: PICS.indexOf(d.그림) >= 0 ? d.그림 : '' };
    });
  } },
  saveNotice: { who: 'T', write: true, state: true, run: function (w, d) {
    editRow_('알림장', d, function () {
      var t = clip_(d.제목, 60); if (!t) fail_('제목을 적으세요.');
      return { 날짜: isDay_(d.날짜) ? d.날짜 : today_(), 종류: pick_(d.종류, NOTICE_KINDS), 제목: t, 내용: clip_(d.내용, 2000), 고정: !!d.고정 };
    });
  } },
  saveFile: { who: 'T', write: true, state: true, run: function (w, d) {
    editRow_('자료', d, function () {
      var t = clip_(d.제목, 60), u = clip_(d.링크, 500); if (!t) fail_('자료 이름을 적으세요.');
      if (!/^https:\/\/[^\s"'<>]+$/.test(u)) fail_('https://로 시작하는 링크를 넣으세요.');
      return { 날짜: isDay_(d.날짜) ? d.날짜 : today_(), 종류: pick_(d.종류, FILE_KINDS), 제목: t, 링크: u };
    });
  } },
  setQuotes: { who: 'T', write: true, state: true, run: function (w, d) {
    if (!investOn_()) fail_('투자를 먼저 켜세요.');
    FUNDS.forEach(function (f) { var v = Number((d.v || {})[f[0]]), x = fund_(f[0]); if (x && isFinite(v) && v > 0 && v < 1e7) quote_(x, v); });
  } },
  saveEvent: { who: 'T', write: true, state: true, run: function (w, d) {
    editRow_('일정', d, function () {
      var t = clip_(d.제목, 40); if (!t || !isDay_(d.날짜)) fail_('날짜와 일정 이름을 적으세요.');
      return { 날짜: d.날짜, 제목: t };
    });
  } },
  remove: { who: 'T', write: true, state: true, run: function (w, d) {
    if (['퀘스트', '상점', '알림장', '일정', '배움', '의견', '자료'].indexOf(d.table) < 0) fail_('지울 수 없는 항목입니다.');
    var o = find_(d.table, d.id); if (o) drop_(d.table, o);
  } },
  boss: { who: 'T', write: true, state: true, run: function (w, d) {
    var b = find_('보스', d.ID); if (!b) fail_('보스를 찾을 수 없습니다.');
    if (d.to === 'start') {
      if (activeBoss_()) fail_('이미 싸우고 있는 보스가 있습니다.');
      if (b.상태 !== '대기') fail_('이미 물리친 보스입니다.');
      var stored = Number(get_('모은힘', 0));
      b.체력 = int_(d.체력, 50, 999999);
      b.남은체력 = Math.max(Math.ceil(b.체력 / 2), b.체력 - stored);   // 모아 둔 힘은 절반까지만 선제공격
      b.상태 = '전투'; set_('모은힘', 0);
    } else if (d.to === 'paid') { if (b.상태 !== '격파') fail_('아직 물리치지 못했습니다.'); b.상태 = '보상완료'; }
    b.보상 = clip_(d.보상, 40) || b.보상;
    touch_('보스');
  } },
  saveStudent: { who: 'T', write: true, state: true, run: function (w, d) {
    var s = student_(d.no), nick = clip_(d.nick, 8);
    if (nick && rows_('모험가').some(function (x) { return x !== s && x.별명 === nick; })) fail_('이미 쓰고 있는 별명입니다.');
    s.별명 = nick; s.역할 = clip_(d.role, 20); s.사용 = !!d.on; touch_('모험가');
  } },
  newPin: { who: 'T', write: true, state: true, run: function (w, d) {
    student_(d.no).PIN = newPin_(); touch_('모험가');
    CacheService.getScriptCache().remove('f_n' + int_(d.no, 0, 999));
  } },
  addStudents: { who: 'T', write: true, state: true, run: function (w, d) { addStudents_(int_(d.n, 1, 40)); } },
  settings: { who: 'T', write: true, state: true, run: function (w, d) {
    if (d.menu) {
      if (menuOn_('bank') && d.menu.indexOf('bank') < 0) {   // 은행을 닫으면 맡긴 골드를 모두 주머니로 돌려줌
        quotes_();
        rows_('모험가').forEach(function (s) { interest_(s); s.골드 += s.저금 + allWorth_(s); s.저금 = 0; s.저금기준 = 0; s.투자 = {}; s.목표 = {}; });
        touch_('모험가');
      }
      set_('메뉴', JSON.stringify(MENUS.map(function (m) { return m[0]; }).filter(function (k) { return d.menu.indexOf(k) >= 0; })));
    }
    if (d.invest) quoteSheet_();       // 시트를 먼저 만들고 저장하므로 맨 앞에 둠
    if (d.invest !== undefined) set_('투자사용', d.invest ? 'O' : 'X');
    if (d.investMax !== undefined) set_('투자한도', int_(d.investMax, 10, 9999));
    if (d.starOn !== undefined) set_('빛나는사용', d.starOn ? 'O' : 'X');
    if (d.ddayName !== undefined) set_('디데이이름', clip_(d.ddayName, 20));
    if (d.ddayDate !== undefined) set_('디데이날짜', isDay_(d.ddayDate) ? d.ddayDate : '');
    if (d.roles) set_('역할표', JSON.stringify(d.roles.slice(0, 40).map(function (x) { return [clip_(x[0], 20), clip_(x[1], 60)]; }).filter(function (x) { return x[0]; })));
    if (d.cls !== undefined) set_('학급명', clip_(d.cls, 20) || '우리 반 모험가 길드');
    if (d.hello !== undefined) set_('인사말', clip_(d.hello, 60));
    if (d.daily !== undefined) set_('하루한도', int_(d.daily, 1, 20));
    if (d.shopOpen !== undefined) set_('상점열림', d.shopOpen ? 'O' : 'X');
    if (d.rate !== undefined) set_('이자율', int_(d.rate, 0, 20));
    if (d.cap !== undefined) set_('이자한도', int_(d.cap, 0, 100));
    if (d.market !== undefined) set_('물가사용', d.market ? 'O' : 'X');
    if (d.base !== undefined) set_('기준골드', int_(d.base, 10, 9999));
    if (d.topic !== undefined) set_('상상주제', clip_(d.topic, 80));
    if (d.timetable) set_('시간표', JSON.stringify(d.timetable.slice(0, 7).map(function (r) { return r.slice(0, 5).map(function (c) { return clip_(c, 8); }); })));
    if (d.links) set_('링크', JSON.stringify(d.links.slice(0, 12).map(function (l) { return [clip_(l[0], 20), clip_(l[1], 300)]; })
      .filter(function (l) { return l[0] && /^https:\/\/[^\s"'<>]+$/.test(l[1]); })));
  } },
  history: { who: 'T', run: function (w, d) {
    MEMO['기록'] = load_('기록');
    return rows_('기록').filter(function (r) { return r.번호 === Number(d.no) && !r.취소; }).reverse();
  } }
};

function look_(l) { l = l || {}; return { hair: int_(l.hair, 0, 7), hc: int_(l.hc, 0, 7), skin: int_(l.skin, 0, 3), cloth: int_(l.cloth, 0, 7) }; }
function addStudents_(n) {
  var top = rows_('모험가').reduce(function (m, s) { return Math.max(m, s.번호); }, 0);
  for (var i = 1; i <= n; i++) add_('모험가', { 번호: top + i, 별명: '', PIN: newPin_(), 직업: '', 모습: {}, 경험치: 0, 골드: 0, 능력치: {}, 장착: {}, 보유: {}, 진행: {}, 확인: 0, 역할: '', 사용: true, 저금: 0, 저금기준: 0, 저금주: '', 목표: {}, 투자: {}, 업적: {} });
}

/* ───────── 처음 설정 (구글 시트 메뉴) ───────── */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('길드 관리')
    .addItem('1. 처음 설정', 'menuSetup')
    .addItem('2. 선생님 비밀번호 바꾸기', 'menuPassword')
    .addSeparator()
    .addItem('새 학년 시작 (학생 기록 비우기)', 'menuNewYear')
    .addToUi();
}
function menuSetup() {
  var ui = SpreadsheetApp.getUi();
  if (PropertiesService.getScriptProperties().getProperty('PASS')) { ui.alert('이미 설정을 마쳤습니다.'); return; }
  var a = ui.prompt('처음 설정 (1/2)', '학생 수를 숫자로 입력하세요. 예: 24', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var n = Math.round(Number(a.getResponseText()));
  if (!(n >= 1 && n <= 40)) { ui.alert('1에서 40 사이의 숫자를 입력하세요.'); return; }
  var pass = askPassword_(ui, '처음 설정 (2/2)');
  if (!pass) return;
  setup_(n, pass);
  ui.alert('설정이 끝났습니다. 이제 Apps Script에서 [배포]를 진행하세요.');
}
function menuPassword() {
  var ui = SpreadsheetApp.getUi(), pass = askPassword_(ui, '선생님 비밀번호 바꾸기');
  if (pass) { savePass_(pass); ui.alert('비밀번호를 바꾸었습니다.'); }
}
function menuNewYear() {
  var ui = SpreadsheetApp.getUi();
  var a = ui.prompt('새 학년 시작', '학생, 신청, 쿠폰, 기록, 알림장, 일정, 담벼락과 사진이 모두 지워집니다. 먼저 [파일 > 사본 만들기]로 보관하세요.\n계속하려면 새 학생 수를 숫자로 입력하세요.', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var n = Math.round(Number(a.getResponseText()));
  if (!(n >= 1 && n <= 40)) { ui.alert('1에서 40 사이의 숫자를 입력하세요. 지운 내용은 없습니다.'); return; }
  newYear_(n);
  ui.alert('새 학년 준비가 끝났습니다.');
}
function askPassword_(ui, title) {
  var a = ui.prompt(title, '선생님 비밀번호를 8글자 이상으로 정하세요. 학교 업무 비밀번호와 다르게 정하는 것이 안전합니다.', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return '';
  var p = a.getResponseText().trim();
  if (p.length < 8 || p.length > 60) { ui.alert('비밀번호는 8~60글자로 정하세요.'); return ''; }
  return p;
}
function savePass_(pass) {
  var p = PropertiesService.getScriptProperties();
  p.setProperty('SALT', Utilities.getUuid());
  p.setProperty('PASS', hash_(pass));
}
function setup_(n, pass) {
  var book = book_();
  PropertiesService.getScriptProperties().setProperty('BOOK', book.getId());
  Object.keys(SCHEMA).forEach(function (name) {
    if (!book.getSheetByName(name)) makeSheet_(book, name);
  });
  MEMO = {};
  if (!rows_('퀘스트').length) DEFAULTS['퀘스트'].forEach(function (q) { add_('퀘스트', { ID: uid_(), 제목: q[0], 설명: q[1], 주기: q[2], 능력: q[3], 경험치: q[4], 골드: q[5], 자동: q[6], 사용: true }); });
  if (!rows_('상점').length) DEFAULTS['상점'].forEach(function (g) { add_('상점', { ID: uid_(), 이름: g[0], 설명: g[1], 가격: g[2], 재고: g[3], 주간제한: g[4], 사용: true, 그림: '' }); });
  if (!rows_('보스').length) addBosses_();
  if (!rows_('모험가').length) addStudents_(n);
  flush_();
  savePass_(pass);
}
function makeSheet_(book, name) {
  var s = book.insertSheet(name), cols = Object.keys(SCHEMA[name]);
  cols.forEach(function (c, i) { if (SCHEMA[name][c] !== 'n' && SCHEMA[name][c] !== 'b') s.getRange(1, i + 1, s.getMaxRows(), 1).setNumberFormat('@'); });
  s.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#ffe08a');
  s.setFrozenRows(1);
  return s;
}
function addBosses_() {
  DEFAULTS['보스'].forEach(function (b) { add_('보스', { ID: uid_(), 이름: b[0], 그림: b[1], 설명: b[2], 체력: 0, 남은체력: 0, 보상: b[3], 상태: '대기', 처리: '' }); });
}
function newYear_(n) {
  ['모험가', '신청', '쿠폰', '기록', '알림장', '일정', '보스', '배움', '의견', '담벼락', '쪽지', '댓글'].forEach(function (name) {
    var s = book_().getSheetByName(name), last = s ? s.getLastRow() : 0;
    if (last >= 2) s.getRange(2, 1, last - 1, s.getLastColumn()).clearContent();
  });
  MEMO = {};
  var pics = photoSheet_(false), end = pics ? pics.getLastRow() : 0;
  if (end >= 2) pics.getRange(2, 1, end - 1, 6).clearContent();
  set_('모은힘', 0); set_('물가', ''); set_('주급주', ''); set_('상상주제', ''); set_('메뉴', ''); set_('디데이날짜', ''); addBosses_(); addStudents_(n);
  flush_();
}
