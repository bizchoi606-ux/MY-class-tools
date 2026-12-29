"use strict";
/* 공통 도구: 색, 도트 그림, 기록, 효과 (소리는 sound.js) */
const $ = s => document.querySelector(s);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = "#2a1b2e", PAPER = "#fff8e7", CORAL = "#ff5a4e", NUT = "#ffc55c";

/* 도트 그림: 글자 하나가 점 하나 */
const PAL = {k:INK, w:"#fff8e7", p:"#e8b365", P:"#c4853a", l:"#f9dca2", r:"#ff5a4e", R:"#c2323a", b:"#2f7de1", B:"#1c4fa0", t:"#25c9ba", T:"#128a86",
  y:"#ffd23f", Y:"#e79a1c", g:"#6fcf52", G:"#2f8a3a", n:"#96603a", N:"#5f3620", s:"#c6d0e0", S:"#7b88a3", v:"#9a72e0", V:"#6340b0", o:"#ff9a3c", q:"#ff9ec1", c:"#9be7ea"};
const ART = {
 cap:["......wwww......","....wwwwwwww....","....kbbbbbbk....","...kkkkkkkkkk...","...kllppppppk...","...klpppppppk...","...kpkppppkpk...","...kpkppppkpk...",
      "...kqpprrppqk...","....kppppppk....","....kPppppPk....","...kllppppppk...","...klppPppPpk...","...kpppppppPk...","....kPPPPPPk....",".....kk..kk....."],
 octo:["................",".....kkkkkk.....","....kwwwwwwk....","...kkkkkkkkkk...","...krrrrrrrrk...","..krrrrrrrrrrk..","..krwwrrrrwwrk..","..krwkrrrrkwrk..",
      "..krrrrrrrrrrk..","..krrrkkkkrrrk..","...krrrrrrrrk...","..krrRrrrrRrrk..",".krrkrrkkrrkrrk.",".krk.krkkrk.krk.","..k..krkkrk..k..",".....kk..kk....."],
 nut:["......kkkk......",".....kllppk.....","....kllpPppk....","....klpppppk....","....kpPppPpk....","....kppppppk....",".....kppPpk.....",".....klpppk.....",
      "....kllppppk....","...kllpPppPpk...","...klpppppppk...","...kpPppPppPk...","...kppppppppk...","...kPppPppPPk...","....kPPPPPPk....",".....kkkkkk....."],
 coin:["................","................",".....kkkkkk.....","....kyyyyyyk....","...kywyyyyyYk...","..kywyyYYyyyYk..","..kyyyYyyyyyYk..","..kyyyYyyyyyYk..",
      "..kyyyYyyyyyYk..","..kyyyYyyyyyYk..","..kyyyyYYyyyYk..","...kyyyyyyyYk...","....kYYYYYYk....",".....kkkkkk.....","................","................"],
 gem:["................","................","...kkkkkkkkkk...","..kctttttttTTk..",".kcctttttttTTTk.",".kkkkkkkkkkkkkk.",".kctkttttttkTTk.","..kctkttttkTTk..",
      "...kctkttkTTk...","....kctkkTTk....",".....kctTTk.....","......kcTk......",".......kk.......","................","................","................"],
 bomb:["..........oy....",".........nyoy...","........n..o....",".......kk.......",".....kkSSkk.....","....kSSkkkkk....","...kSwSkkkkkk...","...kSSkkkkkkk...",
      "..kSkkkkkkkkkk..","..kkkkkkkkkkkk..","..kkkkkkkkkkkk..","...kkkkkkkkkk...","...kkkkkkkkkk...","....kkkkkkkk....",".....kkkkkk.....","................"],
 gull:["................","................","................","..kk........kk..",".kwwkk....kkwwk.",".kswwwk..kwwwsk.","..ksswwkkwwssk..","...kkwwwwwwkk...",
      "....kwkwwkwk....","....kwwoowwk....",".....kwwwwk.....","......kwwk......",".......kk.......","................","................","................"],
 shark:["................","........kk......",".......kSk......","......kSSk......",".....kSSSk......","....kSSSSk......","..kkkSSSSkkkk...",".kSSSSSSSSSSSkk.",
      "kSkSSSSSSSSSSSSk","kSSSSSkSSSSSSSSk",".kwwwwkwwwwwwkk.","..kkwwwwwwwkk...","....kkkkkkk.....","................","................","................"],
 rock:["................","................","................",".......kkk......","......ksSSk.....",".....ksSSSSk....","....kssSSSSk....","....ksSSkSSSk...",
      "...kssSSkSSSk...","...ksSSSSkSSSk..","..kssSSSSkSSSk..","..ksSSkSSSSSSSk.",".kssSSkSSSSSSSk.",".ksSSSSkSSSkSSSk","kssSSSSSSSSkSSSk","kkkkkkkkkkkkkkkk"],
 fish:["................","................","......kkk.......",".....koook......","..kkkooooookk...",".kwoooowooooook.","kwkoooowoooookok","koooooowooooooook".slice(0,16),
      "kooooowoooooooYk",".koooowooooookYk","..kkYYwYYYkkk.kk","....kkkkkk......","................","................","................","................"],
 box:["................","................","..kkkkkkkkkkkk..",".knnnnnnnnnnnnk.",".kNnnnnnnnnnnNk.",".kNyyyyyyyyyyNk.",".kNnnnnyynnnnNk.",".kkkkkkyykkkkkk.",
      ".kNnnnykkynnnNk.",".knnnnykkynnnnk.",".knnnnnyynnnnnk.",".knnnnnnnnnnnnk.",".kNNNNNNNNNNNNk.",".kkkkkkkkkkkkkk.","................","................"],
 heart:["................","................","...kkk....kkk...","..krrrk..krrrk..",".krwwrrkkrrrrrk.",".krwrrrrrrrrrRk.",".krrrrrrrrrrrRk.",".krrrrrrrrrrrRk.",
      "..krrrrrrrrrRk..","...krrrrrrrRk...","....krrrrrRk....",".....krrrRk.....","......krRk......",".......kk.......","................","................"],
 star:["................",".......kk.......","......kyyk......","......kyyk......",".....kywyyk.....",".kkkkkywyykkkkk.",".kyywwyyyyyyyyk.","..kyyyyyyyyyYk..",
      "...kyyyyyyyYk...","....kyyyyyYk....","...kyyyyyyyYk...","...kyyyYYyyYk...","..kyyYk..kYyYk..","..kYk......kYk..","...k........k...","................"],
 crab:["................","..kk........kk..",".krrk......krrk.",".kr.k......k.rk.",".krrkk....kkrrk.","..krrk.kk.krrk..","...kkkwkkwkkk...","...krrkrrkrrk...",
      "..krrrrrrrrrrk..",".krrrrrrrrrrrrk.",".krrrkkkkkkrrrk.","..kRRRRRRRRRRk..",".kkkkkkkkkkkkkk.",".k.k.k....k.k.k.","................","................"],
 bot:[".......kk.......",".......rr.......",".......kk.......","...kkkkkkkkkk...","..kssssssssssk..","..kskkkkkkkksk..","..kskttkkttksk..","..kskttkkttksk..",
      "..kskkkkkkkksk..","..ksssrrrrsssk..","...kkkkkkkkkk...","....kSssssSk....","...kSssyyssSk...","...kSssssssSk...","....kkkkkkkk....",".....kk..kk....."],
};
/* 큰 게임에서 쓰는 그림 */
Object.assign(ART, {
 plane:[".......kk.......","......kyyk......","......krrk......","......krrk......",".....krrrrk.....",".....krllrk.....",".kkkkkrpprkkkkk.","kwwrrrrpprrrrwwk",
      "krrrrrrpprrrrrrk","kRRRRRrrrrRRRRRk",".kkkkkRrrRkkkkk.","......krrk......","......krrk......","....kkrrrrkk....","....kRRRRRRk....",".....kkkkkk....."],
 palm:["......ggg.ggg...","....gggGgggGgg..","...ggGggGggggGg.","..ggg.ggggGg.gg.","..gg.ggGnnggg.g.","..g..gg.nN.gg...",".....g..nN..g...","........nN......",
      ".......nN.......",".......nN.......","......nnN.......","......nN........","......nN........","......nN........",".....nnNN.......","....nnnNNN......"],
 balloon:["................","......kkkk......","....kkttttkk....","...kttwwttttk...","..kttwwttttttk..","..ktwwtttttttk..",".kttwtttttttttk.",".ktttttttttttTk.",
      ".ktttttttttttTk.",".ktttttttttttTk.","..ktttttttttTk..","..kTtttttttTTk..","...kTTtttTTTk...","....kkTTTTkk....","......kkkk......","................"],
 cup:["................","..kkkkkkkkkkkk..",".kkywyyyyyyYkk..","k.kywyyyyyyYk.k.","k.kywyyyyyyYk.k.","k.kywyyyyyyYk.k.",".kkywyyyyyyYkk..","..kkywyyyyYkk...",
      "....kywyyYk.....",".....kyyYk......","......kYk.......","......kYk.......",".....kyyYk......","....knnnnnk.....","....kNNNNNk.....","....kkkkkkk....."],
 shoe:["................","................","................","...kkkkk........","...krrrk........","...krrrk........","...krrrkk.......","...krwrrkkk.....",
      "...krrwrrrrkk...","...krrrwrrrrrk..","...krrrrrrrrrrk.","...kwwwwwwwwwwk.","...kkkkkkkkkkkk.","................","................","................"],
 drop:["................",".......kk.......","......kbbk......","......kbbk......",".....kbbbbk.....",".....kbwbbk.....","....kbwbbbbk....","....kbwbbbbk....",
      "...kbwbbbbbbk...","...kbwbbbbbBk...","...kbbbbbbbBk...","...kbbbbbbBBk...","....kbbbbBBk....",".....kkkkkk.....","................","................"]
});
/* 색만 바꾼 비행기와 뒷모습 */
const dye = (n, m) => ART[n].map(r => [...r].map(c => m[c] || c).join("")), swap = (n, m) => ART[n].map((r, i) => m[i] || r);
ART.foe = dye("plane", {r: "v", R: "V", l: "s", p: "s", y: "s"}).reverse(); ART.foe2 = dye("plane", {r: "g", R: "G", l: "y", p: "y"}).reverse();
ART.capB = swap("cap", {6: "...kppppppppk...", 7: "...kppppppppk...", 8: "...kppppppppk..."}); ART.octoB = swap("octo", {6: "..krrrrrrrrrrk..", 7: "..krrrrrrrrrrk..", 9: "..krrrrrrrrrrk.."});
ART.botB = swap("bot", {5: "..kssssssssssk..", 6: "..kssSSSSSSssk..", 7: "..kssSSSSSSssk..", 8: "..kssssssssssk..", 9: "..kssssssssssk.."}); ART.crabB = swap("crab", {10: ".krrrrrrrrrrrrk."});
const SPR = {};
for (const n in ART) {
  const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d");
  ART[n].forEach((row, j) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }));
  SPR[n] = c;
}
/* 가운데(x,y)에 크기 s(한 변)로 그리기 */
function spr(ctx, n, x, y, s, o = {}) {
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); if (o.a != null) ctx.globalAlpha *= o.a;
  ctx.drawImage(SPR[n], -s / 2, -s / 2, s, s); ctx.restore();
}
function box(ctx, x, y, w, h, c, line) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); if (line) { ctx.strokeStyle = INK; ctx.lineWidth = line; ctx.strokeRect(x + line / 2, y + line / 2, w - line, h - line); } }
function disc(ctx, x, y, r, c, line) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (line) { ctx.strokeStyle = INK; ctx.lineWidth = line; ctx.stroke(); } }
function txt(ctx, s, x, y, size, c = INK, edge) {
  ctx.font = `${size}px Gal,"Malgun Gothic",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(3, size / 5); ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = c; ctx.fillText(s, x, y);
}
/* 띄어쓰기에서 줄을 바꿔 가운데에 쓰기 */
function wrap(ctx, s, x, y, w, size, c = INK) {
  ctx.font = `${size}px Gal,"Malgun Gothic",sans-serif`; const out = [""]; s.replace(/\( +\)/g, m => m.replace(/ /g, "\u00a0")).split(" ").forEach(q => { const l = out.at(-1), n = l ? l + " " + q : q; if (l && ctx.measureText(n).width > w) out.push(q); else out[out.length - 1] = n; });
  out.forEach((l, i) => txt(ctx, l, x, y + (i - (out.length - 1) / 2) * size * 1.4, size, c));
}
/* 하늘과 물결 */
const SEA = ["#39d0c8", "#27b3c9", "#1f93c4", "#2374b4", "#29579f"];
function sea(ctx, W, H, y0, t, step = 26) {
  let y = y0; SEA.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, y);
    for (let x = 0; x < W + 12; x += 12) ctx.lineTo(x, y + (Math.floor(x / 24 + t * (1 + i * .3) + i) % 2 ? 3 : 0)); ctx.lineTo(W + 12, H); ctx.fill(); y += step + i * 8; });
}
function cloud(ctx, x, y, s) { ctx.fillStyle = "#fff"; [[0, 6, 34, 6], [6, 0, 14, 6], [16, 2, 12, 4]].forEach(r => ctx.fillRect(x + r[0] * s, y + r[1] * s, r[2] * s, r[3] * s)); }

/* 기록 (이 기기에만) */
/* 같은 코드로 두 곳을 연다. html 태그에 data-site="study"가 있으면 공부방, 없으면 오락실 */
const STUDY = document.documentElement.dataset.site === "study", SITE = STUDY ? "땅콩 공부방" : "땅콩 오락실", KEY = STUDY ? "peanut-study:v1" : "peanut-arcade:v1";
let DB = {best: {}, bgm: true, sfx: true, log: [], lv: {}, g: 0};
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === "object") DB = {best: d.best && typeof d.best === "object" ? d.best : {}, bgm: d.bgm !== false, sfx: d.sfx !== false, g: Number.isInteger(d.g) && d.g > 0 && d.g < 7 ? d.g : 0, lv: d.lv && typeof d.lv === "object" ? d.lv : {}, log: Array.isArray(d.log) ? d.log.filter(p => p && typeof p.g === "string" && typeof p.t === "number") : []}; } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }

/* 효과: 튀는 조각, 떠오르는 글자, 흔들림 */
const fx = {
  p: [], f: [], s: 0,
  clear() { this.p = []; this.f = []; this.s = 0; },
  burst(x, y, c, n = 10) { if (RM) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(40, 200); this.p.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: rnd(.3, .7), c, s: rnd(3, 7)}); } },
  pop(s, x, y, c = "#fff", size = 22) { this.f.push({s, x, y, c, size, t: .8}); },
  shake(n = 6) { if (!RM) this.s = n; },
  update(dt) {
    this.p = this.p.filter(q => (q.t -= dt) > 0); this.p.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; });
    this.f = this.f.filter(q => (q.t -= dt) > 0); this.f.forEach(q => q.y -= 46 * dt); this.s = Math.max(0, this.s - 30 * dt);
  },
  draw(ctx) { this.p.forEach(q => { ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }); this.f.forEach(q => txt(ctx, q.s, q.x, q.y, q.size, q.c, INK)); }
};

/* 게임 등록
   id 주소에 쓰는 영어 이름 · kind 아래 KINDS의 순서 · how 한 줄 설명 · keys 글자판 조작
   size(너비,높이) → [너비,높이] · low 낮을수록 좋은 기록 · fmt 기록 표시 · icon(ctx) 96×56 그림
   start(A) → {update(dt), draw(ctx), down(x,y,id,ev), move(x,y,id), up(id), key(code), keyup(code)}
   A.stat = {ok, no, miss} 를 두면 정답률과 틀린 말이 보고서에 나온다. 별을 받는 점수는 report.js의 GOAL
   A: W, H, vs("friend"|"bot"), port(세로), hud(왼쪽,오른쪽), end(점수,덧붙일 말,쓴 글), win(이긴쪽,글,[그림,이름]) · music 배경음악 이름(sound.js의 TUNES), null이면 조용히
   levels: ["3학년", …] 이면 시작하기 전에 단계를 고르고 A.lv에 번호가 온다
   lr: true 면 둘이서 게임을 세로 화면에서도 왼쪽과 오른쪽으로 나눈다
   free: true 면 점수도 별도 없는 놀이 (life.js). tag()는 목록에 기록 대신 보이는 글
   write: true 면 글쓰기 게임 (write.js 설명 참고). slim: true 면 위쪽 그림 띠를 얇게. A.ui 에 글 쓰는 칸을 만들고 focus()를 돌려준다 */
const KINDS = [["순발력", "#17a79f"], ["집중력", "#1796a6"], ["두뇌 회전", "#1b86ad"], [STUDY ? "국어" : "어휘력", "#1f75ac"], ["글쓰기", "#2463a6"], ["고전 아케이드", "#265398"], ["둘이서", "#26438a"], ["꾸미기·키우기", "#17a79f"], ["영어"], ["한자"], ["수학"], ["사회"], ["과학"]];
const SONG = ["quick", "focus", "brain", "words", "write", "arcade", "duel", "cozy", "words", "focus", "brain", "menu", "quick"]; // KINDS 순서대로 배경음악
const SHOW = STUDY ? [3, 10, 11, 12, 8, 9] : [7, 0, 1, 2, 5, 6]; // 메뉴에 보이는 순서. 배경색은 위에서부터 KINDS의 색을 차례로 쓴다
const TINT = {3: "#b8433a", 8: "#2f6fc0", 9: "#7a4fb0", 10: "#1b8577", 11: "#94661f", 12: "#2b7a4b"}; // 공부방의 과목 색
/* ───── 공부방의 영역과 학년 ─────
   AREAS 과목(KINDS 순서) 안의 영역. SPOT 게임마다 [몇 번째 영역, 1~6학년이 할 단계].
   단계 글자는 levels의 번호(0부터)이고, -는 그 학년에 안 보이는 게임이다. 예: "--0123"은 3학년부터 한 단계씩 */
const AREAS = {
  3: ["어휘", "문법", "듣기·읽기", "쓰기", "문학"], 10: ["수와 연산", "변화와 관계", "도형과 측정", "자료와 가능성"],
  12: ["운동과 에너지", "물질", "생명", "지구와 우주", "여러 영역"], 8: ["낱말", "듣기", "대화와 문장"], 9: ["뜻과 소리", "쓰기", "낱말 만들기", "사자성어"]
};
const SPOT = {
  duo: [0, "012---"], initial: [0, "001122"], chain: [0, "001122"], rain: [0, "001122"], proverb: [0, "001122"], idiom: [0, "001122"], phrase: [0, "001122"], spell: [1, "001122"], spacing: [1, "001122"], read: [2, "012345"], dict: [2, "000000"], trio: [3, "001122"], sink: [3, "000000"], story: [3, "000000"], letter: [3, "000000"], quote: [4, "000000"], copy: [4, "--0000"],
  shell: [0, "0-----"], line: [0, "03-2--"], shop3: [0, "--0---"], pack: [0, "--02--"], brick: [0, "---02-"], order: [0, "----0-"], hunt: [0, "----0-"], point: [0, "---012"], flipdiv: [0, "----02"], ratio: [1, "-----0"], mean: [3, "----0-"],
  worm: [2, "-02---"], tower: [2, "012---"], juice: [2, "--0---"], turn: [2, "---0--"], gate: [2, "--01--"], range: [2, "----0-"], mirror: [2, "----0-"], net: [2, "----01"], cube: [2, "-----0"], wheel: [2, "--0--1"],
  calc: [0, "012345"], meteor: [0, "013456"], target: [0, "012233"], frac: [0, "--0123"], pattern: [1, "012345"], magicbox: [1, "012345"], shape: [2, "012345"], clock: [2, "012---"], angle: [2, "---0--"], area: [2, "----03"], graph: [3, "012345"], luckybag: [3, "----01"],
  compare: [2, "0-----"], tidy: [3, "-0----"], cal: [2, "-0----"], share: [0, "--0---"], rail: [2, "---0--"], fence: [2, "----0-"], gift: [2, "-----0"],
  crop: [4, "--0011"], power: [0, "--0123"], slab: [1, "--0123"], bio: [2, "--0123"], skynet: [3, "--0123"], sorter: [4, "--0123"], steps: [4, "--0123"], sciox: [4, "--0123"], toss: [4, "---012"],
  abcdoku: [0, "--01--"], phonics: [1, "--01--"], ecatch: [0, "--0123"], epair: [0, "--0123"], espell: [0, "--0123"], elisten: [1, "--0123"], etalk: [2, "--0123"], eorder: [2, "--0123"],
  hcatch: [0, "012234"], hpair: [0, "012234"], hwrite: [1, "012222"], hbuild: [2, "001123"], saja: [3, "001122"], sajaq: [3, "001122"]
};
/* ───── 사회는 교과서 단원으로 나눈다 ─────
   UNITS 단원 이름. "312"는 3학년 1학기 2단원. 교과서가 바뀌면 여기 이름과 아래 SOC만 고친다
   SOC   게임마다 단계가 어느 단원인지 단계 차례대로. 단원이 여럿인 게임은 단원마다 알맞은 단계로 열린다 */
const UNITS = {
  311: "우리가 사는 곳", 312: "일상에서 만나는 과거", 321: "사회 변화와 다양한 문화", 322: "옛날과 오늘날의 생활 모습",
  411: "지도로 만나는 우리 지역", 412: "우리 지역의 국가유산", 413: "경제활동과 지역 간 교류", 421: "민주주의와 자치", 422: "지역문제를 해결하고 지역을 알리는 노력", 423: "다양한 환경과 삶의 모습",
  511: "우리나라 국토 여행", 512: "우리나라 지리 탐구", 513: "법과 인권의 보장", 521: "유적과 유물로 살펴본 옛 사람들의 생활", 522: "달라지는 시대, 변화하는 생활 모습", 523: "식민 통치와 저항, 전쟁이 바꾼 사회와 생활",
  611: "평화 통일을 위한 노력, 민주화와 산업화", 612: "민주주의와 시민 참여", 613: "지구, 대륙 그리고 국가들", 621: "세계의 자연환경", 622: "시장경제와 국가 간 거래", 623: "지구촌 사람들"
};
const SOC = {
  town: [311, 311, 311], dig: [312, 312], timeword: [312, 312, 322], change: [321, 321], culture: [321], beacon: [322, 322, 322], season: [322, 322],
  climb: [411, 411, 411], museum: [412, 412], choice: [413, 413, 413], truck: [413, 413, 422], talk: [421, 421], solve: [422, 422], land: [423, 423],
  terrain: [511, 511, 511], dokdo: [511, 511], weather: [512, 512, 512], hundred: [512, 623], rescue: [513, 513],
  prehist: [521, 521], flag: [521, 522, 523, 611], joseon: [522, 522], hanyang: [522], indep: [523, 523],
  train: [611, 611], factory: [611], elect: [612, 612, 612], media: [612, 612], world: [613, 613, 613], zone: [621, 621], landform: [621], market: [622, 622], trade: [622, 622], earth: [623],
  mapread: [411, 411, 613, 613], kmap: [411, 511], capital: [613, 613, 613], relic: [312, 412, 522, 523], history: [521, 522, 523, 611], civic: [321, 421, 513, 612, 413], ssort: [322, 423, 511, 622, 513, 522, 311], cropk: [412, 613]
};
const unitName = u => `${u / 10 % 10 | 0}학기 ${u % 10}. ${UNITS[u]}`;
/* 고른 학년이 할 단계 (0부터). 그 학년에 없는 게임이면 -1. 학년을 안 골랐으면 0 */
const gradeLv = (d, g = DB.g) => { if (!STUDY || !g) return 0; if (SOC[d.id]) return SOC[d.id].findIndex(u => (u / 100 | 0) === g); if (!SPOT[d.id]) return 0; const c = SPOT[d.id][1][g - 1]; return c === "-" ? -1 : +c; };
/* 과목 k의 게임 L을 영역(사회는 단원)으로 나눈다. [{a 이름, i 번호, l: [[게임, 그 영역에서 열 단계]…]}…] */
function areasOf(k, L, g = DB.g) {
  if (k !== 11) return AREAS[k].map((a, i) => ({a, i, l: L.filter(d => SPOT[d.id][0] === i).map(d => [d])}));
  if (!g) return [3, 4, 5, 6].map(n => ({a: `${n}학년`, i: n, l: L.map(d => [d, gradeLv(d, n)]).filter(([, i]) => i >= 0)}));
  return Object.keys(UNITS).map(Number).filter(u => (u / 100 | 0) === g).map(u => ({a: unitName(u), i: u, l: L.map(d => [d, SOC[d.id].indexOf(u)]).filter(([, i]) => i >= 0)}));
}
/* 단계별 기록을 적는 이름. 단계의 내용이 바뀐 게임은 rk를 붙여 옛 기록과 섞이지 않게 한다 */
const lvKey = (d, i) => `${d.id}:${d.rk || ""}${i}`;
const GAMES = [];
/* 공부방에는 공부 게임만, 오락실에는 놀이만 보인다. 오락실의 국어 게임과 번개 셈은 공부방으로 이사했지만, 예전에 쓴 글과 그림을 볼 수 있게 moved로 남겨 둔다 */
function game(g) { const k = g.kind; if (STUDY && k === 4) g.kind = 3; if (STUDY && !SHOW.includes(g.kind)) return; if (!STUDY && (g.kind === 3 || g.kind === 4 || g.id === "calc")) g.moved = true; GAMES.push(Object.assign({music: SONG[k], size: () => [360, 480], fmt: v => v + "점"}, g)); }

/* 화면 위 버튼 (손가락으로 할 때만 보인다). list: {k 이름, x, y, r, t 글자 또는 방향 "←→↓"} */
let TOUCH = matchMedia("(pointer: coarse)").matches; addEventListener("pointerdown", e => { if (e.pointerType === "touch") TOUCH = true; }, true);
function pads(list) {
  const f = new Map(), near = (x, y) => { let b = null, m = 1.45; for (const q of list) { const d = Math.hypot(x - q.x, y - q.y) / q.r; if (d < m) { m = d; b = q.k; } } return b; };
  return {list, on: k => [...f.values()].includes(k), down(x, y, id) { const k = near(x, y); if (k) f.set(id, k); return k; }, move(x, y, id) { if (f.has(id)) { const k = near(x, y); if (k) f.set(id, k); } }, up(id) { f.delete(id); }, clear() { f.clear(); },
    draw(c) { if (!TOUCH) return; for (const q of list) { const on = this.on(q.k); c.globalAlpha = on ? .95 : .72; disc(c, q.x, q.y + (on ? 2 : 0), q.r, on ? "#ffd23f" : PAPER, 3); const i = "←↑→↓".indexOf(q.t); if (i >= 0) { c.save(); c.translate(q.x, q.y + (on ? 2 : 0)); c.rotate((i - 2) * Math.PI / 2); c.fillStyle = INK; c.beginPath(); c.moveTo(q.r * .5, 0); c.lineTo(-q.r * .3, -q.r * .5); c.lineTo(-q.r * .3, q.r * .5); c.fill(); c.restore(); } else txt(c, q.t, q.x, q.y + (on ? 3 : 1), q.r * (q.t.length > 2 ? .54 : .66)); c.globalAlpha = 1; } }};
}

/* 땅콩 선장이 탄 배 */
function boat(c, x, y, s) { const u = s / 28; spr(c, "cap", x, y - 9 * u, 20 * u); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 20 * u, y - 2 * u); c.lineTo(x + 20 * u, y - 2 * u); c.lineTo(x + 14 * u, y + 10 * u); c.lineTo(x - 14 * u, y + 10 * u); c.fill(); c.fillStyle = "#ff5a4e"; c.beginPath(); c.moveTo(x - 17 * u, y); c.lineTo(x + 17 * u, y); c.lineTo(x + 12.5 * u, y + 8 * u); c.lineTo(x - 12.5 * u, y + 8 * u); c.fill(); c.fillStyle = PAPER; c.fillRect(x - 16.5 * u, y, 33 * u, 2.4 * u); }
/* 받침에 맞는 조사 (숫자도 읽는 소리대로) */
const josa = (s, a, b) => { const e = s.at(-1), k = /\d/.test(e) ? [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][e] : (e.charCodeAt(0) - 44032) % 28; return s + (k > 0 && !(a === "으로" && k === 8) ? a : b); };
