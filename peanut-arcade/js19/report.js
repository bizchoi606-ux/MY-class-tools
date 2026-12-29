"use strict";
/* ───── 기록과 보고서 ─────
   DB.log 한 판에 한 줄: g 게임, v 점수, t 끝난 때, s 논 시간(초), n 최고 기록이면 1, e 중간에 나갔으면 1,
   ok·no 맞힌·틀린 수, m 틀린 말. 대결은 w 땅콩이 이기면 1, b 로봇과 했으면 1 */

/* 별 하나, 둘, 셋을 받는 점수. 숫자만 바꾸면 기준이 바뀐다 (낮을수록 좋은 게임은 큰 수부터) */
const GOAL = {
  stair: [40, 100, 200], dict: [50, 75, 95], stack: [10, 20, 35], catch: [25, 45, 65], bite: [450, 350, 280],
  count: [60000, 45000, 33000], cups: [3, 6, 9], color: [12, 20, 28],
  merge: [1000, 3000, 8000], signal: [5, 8, 11], odd: [10, 16, 22], calc: [8, 14, 20], pair: [20, 15, 12], lamp: [4, 8, 12],
  initial: [6, 10, 15], spell: [10, 16, 22], proverb: [7, 11, 15],
  story: [50, 150, 300], trio: [2, 4, 6], sink: [60, 120, 200],
  surf: [100, 300, 600], ice: [500, 1200, 2500], snake: [100, 200, 350],
  find: [5, 9, 14], sudoku: [700, 2400, 5000],
  rhythm: [5000, 9000, 14000], chain: [8, 18, 30], rain: [250, 800, 1600],
  ecatch: [12, 22, 32], epair: [24, 17, 13], espell: [6, 11, 16], elisten: [8, 14, 20], eorder: [4, 8, 12],
  hcatch: [12, 22, 32], hpair: [24, 17, 13], hwrite: [60, 80, 95], hbuild: [5, 10, 15],
  idiom: [8, 14, 20], phrase: [24, 17, 13], saja: [4, 8, 13], sajaq: [6, 11, 16],
  meteor: [10, 25, 45], frac: [8, 15, 22], target: [3, 6, 10], area: [5, 10, 15],
  kmap: [120000, 75000, 45000], history: [3, 6, 9], capital: [8, 14, 20],
  read: [5, 9, 13], spacing: [4, 8, 13], etalk: [6, 12, 18], shape: [6, 12, 18], clock: [6, 11, 16], angle: [70, 85, 95], pattern: [6, 11, 17], magicbox: [4, 8, 13], graph: [6, 11, 16], luckybag: [6, 11, 16],
  mapread: [6, 12, 18], relic: [24, 17, 13], civic: [5, 9, 13], ssort: [15, 28, 40], slab: [5, 9, 13], bio: [24, 17, 13], skynet: [10, 18, 27], power: [6, 12, 18],
  shell: [6, 11, 17], line: [3, 6, 10], shop3: [4, 7, 11], pack: [4, 7, 11], brick: [4, 8, 13], order: [4, 8, 12], hunt: [2, 4, 7], point: [7, 13, 19], flipdiv: [4, 8, 12], ratio: [4, 7, 11], mean: [4, 7, 11],
  worm: [65, 80, 92], tower: [5, 9, 14], juice: [5, 9, 14], turn: [5, 10, 16], gate: [15, 28, 40], range: [15, 28, 40], mirror: [2, 4, 7], net: [6, 11, 16], cube: [4, 7, 11], wheel: [65, 80, 92],
  crop: [6, 11, 16], cropk: [6, 11, 16], duo: [5, 9, 14], abcdoku: [10, 22, 36], phonics: [9, 17, 26],
  sorter: [15, 28, 40], steps: [3, 6, 9], sciox: [6, 11, 16], toss: [60, 78, 90],
  town: [7, 13, 19], dig: [6, 11, 16], timeword: [3, 6, 9], change: [12, 20, 28], culture: [24, 17, 13], beacon: [5, 9, 13], season: [12, 20, 28], climb: [6, 11, 17], museum: [12, 20, 28], choice: [5, 9, 14], truck: [4, 7, 11], talk: [6, 10, 14], solve: [3, 5, 8], land: [7, 13, 19],
  terrain: [8, 15, 22], dokdo: [6, 11, 16], weather: [7, 13, 19], hundred: [60, 80, 92], rescue: [6, 11, 16], prehist: [12, 20, 28], flag: [7, 13, 19], joseon: [12, 20, 28], hanyang: [7, 13, 19], indep: [5, 9, 14],
  train: [2, 4, 7], factory: [11, 18, 26], elect: [6, 10, 15], media: [5, 9, 13], world: [7, 13, 19], zone: [6, 11, 16], landform: [11, 18, 26], market: [65, 82, 95], trade: [7, 13, 19], earth: [35, 50, 65],
  compare: [10, 18, 27], tidy: [4, 7, 11], cal: [8, 15, 23], share: [5, 9, 14], rail: [9, 16, 24], fence: [4, 7, 11], gift: [3, 5, 8],
  shop: [12000, 25000, 42000], kart: [65, 56, 49], sky: [500, 2000, 5000], dash: [1500, 3000, 4500]
};
const isNum = v => typeof v === "number" && isFinite(v);
const starsOf = (d, v) => isNum(v) && GOAL[d.id] ? GOAL[d.id].filter(x => d.low ? v <= x : v >= x).length : 0;
const nextGoal = (d, v) => (GOAL[d.id] || [])[starsOf(d, v)];
const starRow = n => `<span class="stars" role="img" aria-label="별 ${n}개">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
/* 받침에 맞는 조사: josa("18층", "으로", "로") */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
{ /* 별 그림을 CSS에서 쓰게 한다 */ document.documentElement.style.setProperty("--star", `url(${SPR.star.toDataURL()})`); }

/* 기록에서 보고서에 쓸 사실만 뽑는다 */
/* 단계가 있는 게임은 단계별 기록을 늘어놓는다 */
const bests = o => o.d.levels ? o.d.levels.map((s, i) => [s, DB.best[lvKey(o.d, i)]]).filter(x => isNum(x[1])).map(([s, v]) => `${s} ${o.d.fmt(v)}`).join(", ") || o.d.fmt(o.best) : o.d.fmt(o.best);
function analyze() {
  const solo = GAMES.filter(d => !d.duo && !d.free && (!d.moved && gradeLv(d) >= 0 || DB.log.some(p => p.g === d.id) || isNum(DB.best[d.id]))), log = DB.log.filter(p => GAMES.some(d => d.id === p.g)), R = {log, plays: log.length, min: Math.round(log.reduce((a, p) => a + (p.s || 0), 0) / 60)};
  const day = t => new Date(t).toDateString(), md = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  R.days = new Set(log.map(p => day(p.t))).size; R.period = log.length ? day(log[0].t) === day(log.at(-1).t) ? md(log[0].t) : `${md(log[0].t)}부터 ${md(log.at(-1).t)}까지` : ""; R.news = log.filter(p => p.n).length;
  const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
  R.games = solo.map(d => {
    const all = log.filter(p => p.g === d.id), l = all.filter(p => !p.e && isNum(p.v)).map(p => p.v), b = STUDY && DB.g && d.levels && gradeLv(d) >= 0 ? DB.best[lvKey(d, DB.lv[d.id] ?? gradeLv(d))] : DB.best[d.id], o = {d, n: all.length, l, best: isNum(b) ? b : null, stars: starsOf(d, b)};
    /* 네 판이 넘어야 앞뒤를 견준다 */
    if (l.length >= 4) { o.k = l.length >= 6 ? 3 : 2; o.from = avg(l.slice(0, o.k)); o.to = avg(l.slice(-o.k)); if (o.from > 0) o.up = Math.round((d.low ? o.from - o.to : o.to - o.from) / o.from * 100); }
    const q = all.filter(p => isNum(p.ok)); o.ok = q.reduce((a, p) => a + p.ok, 0); o.no = q.reduce((a, p) => a + (p.no || 0), 0); if (o.ok + o.no >= 10) o.acc = Math.round(o.ok / (o.ok + o.no) * 100);
    const m = {}; all.forEach(p => (Array.isArray(p.m) ? p.m : []).forEach(s => m[s] = (m[s] || 0) + 1)); o.miss = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8); return o;
  });
  R.stars = R.games.reduce((a, o) => a + o.stars, 0); R.max = solo.length * 3;
  R.kinds = KINDS.map(([name], k) => { const l = R.games.filter(o => o.d.kind === k), did = l.filter(o => o.best !== null); return {name, k, l, did: did.length, stars: l.reduce((a, o) => a + o.stars, 0), max: l.length * 3, avg: did.length ? avg(did.map(o => o.stars)) : 0}; }).filter(x => x.l.length); if (STUDY) R.kinds.sort((a, b) => SHOW.indexOf(a.k) - SHOW.indexOf(b.k));
  if (STUDY) R.kinds.forEach(x => x.areas = areasOf(x.k, x.l.map(o => o.d)).map(r => { const name = r.a, l = x.l.filter(o => r.l.some(e => e[0] === o.d)); return {name, l, stars: l.reduce((a, o) => a + o.stars, 0), max: l.length * 3}; }).filter(a => a.l.length));
  /* 강한 영역: 두 게임 이상 해 보고, 한 게임에 별이 평균 1개는 넘은 곳 */
  const can = R.kinds.filter(x => x.did >= 2 && x.avg >= 1).sort((a, b) => b.avg - a.avg); R.strong = can.filter(x => x.avg === can[0].avg).slice(0, 2);
  R.grow = R.games.filter(o => o.up >= 5).sort((a, b) => b.up - a.up).slice(0, 3); R.fresh = R.kinds.filter(x => !x.did); R.weak = R.kinds.filter(x => x.did >= 2 && !R.strong.includes(x)).sort((a, b) => a.avg - b.avg)[0];
  R.most = R.games.filter(o => o.n).sort((a, b) => b.n - a.n)[0]; R.acc = R.games.filter(o => o.acc != null).sort((a, b) => b.acc - a.acc); const vs = log.filter(p => p.b); R.bot = {n: vs.length, w: vs.filter(p => p.w).length};
  /* 다음 도전: 별에 가장 가까운 게임, 많이 틀린 게임, 안 해 본 게임 */
  const near = R.games.filter(o => o.best !== null && o.stars < 3).map(o => { const g = nextGoal(o.d, o.best); return {o, g, r: o.d.low ? g / o.best : o.best / g}; }).sort((a, b) => b.r - a.r), todo = [], put = (o, why) => { if (o && todo.length < 3 && !todo.some(q => q.o === o)) todo.push({o, why}); };
  if (near[0]) put(near[0].o, `${josa(near[0].o.d.fmt(near[0].g), "이면", "면")} 별 하나를 더 받음`); const bad = R.acc.at(-1); if (bad && bad.acc < 80) put(bad, `정답률 ${bad.acc}%, 다시 하면 오를 수 있음`); const nw = R.fresh.length ? pick(R.fresh).l : R.games.filter(o => o.best === null); if (nw.length) put(pick(nw), "아직 안 해 본 게임"); near.slice(1).forEach(q => put(q.o, `${josa(q.o.d.fmt(q.g), "이면", "면")} 별 하나를 더 받음`));
  R.todo = todo; R.head = R.plays < 3 ? "기록을 모으는 중" : R.strong.length ? `${R.strong.map(x => x.name).join(", ")} 게임에 강함` : R.grow.length ? `${R.grow[0].d.name} 기록이 ${R.grow[0].up}% 좋아짐` : "여러 게임에 도전하는 중"; return R;
}
/* 분석 문장. [제목, [내용…]] 화면과 복사하기가 같은 글을 쓴다 */
function findings(R) {
  if (R.plays < 3) return [["분석 준비", [`세 판부터 분석을 시작함. 지금은 ${R.plays}판을 함.`]]]; const F = [], f = (o, v) => o.d.fmt(o.d.fmt(1.5).includes("1.5") ? Math.round(v * 10) / 10 : v);
  F.push(["잘하는 영역", R.strong.length ? R.strong.map(x => `${x.name}: ${x.did}개 게임에서 한 게임에 별을 평균 ${(+x.avg.toFixed(1))}개 받음.`) : ["아직 뚜렷하지 않음. 한 영역에서 두 게임 이상 하고 별을 모으면 나타남."]]);
  F.push(["좋아진 게임", R.grow.length ? R.grow.map(o => `${o.d.name}: 처음 ${o.k}판 평균 ${f(o, o.from)}에서 최근 ${o.k}판 평균 ${josa(f(o, o.to), "으로", "로")} ${o.up}% 좋아짐.`) : [R.games.some(o => o.up != null) ? "처음과 최근 기록이 비슷함." : "같은 게임을 네 판 이상 하면 처음과 최근을 견줄 수 있음."]]);
  if (R.acc.length) F.push([R.acc.length > 8 ? "정답률이 낮은 게임부터" : "정답률", (R.acc.length > 8 ? R.acc.slice(-8).reverse() : R.acc).map(o => `${o.d.name}: ${o.acc}% (${o.ok + o.no}번 가운데 ${o.ok}번 맞힘).${o.acc < 70 ? " 조금 천천히 고르면 좋음." : o.acc >= 90 && o.stars < 3 ? " 정확하므로 속도를 올려 볼 만함." : ""}`)]);
  F.push(["더 해 볼 영역", R.fresh.length ? [`${R.fresh.map(x => x.name).join(", ")}: 아직 해 본 게임이 없음.`] : R.weak ? [`${R.weak.name}: 별 ${R.weak.max}개 가운데 ${R.weak.stars}개를 모음.`] : ["모든 영역에 도전함."]]);
  const h = [`${R.most ? `가장 많이 한 게임은 ${R.most.d.name}(${R.most.n}판)임.` : "대결이나 꾸미기 놀이를 주로 함."}`]; if (R.bot.n) h.push(`로봇과 ${R.bot.n}판 겨루어 ${R.bot.w}판 이김.`); F.push(["놀이 습관", h]); return F;
}
/* 최근 12판 흐름. 낮을수록 좋은 게임은 뒤집어서 위쪽이 늘 좋은 기록 */
function spark(o) {
  const l = o.l.slice(-12); if (l.length < 2) return `<span class="none">${l.length ? "두 판부터 보임" : ""}</span>`; const a = Math.min(...l), b = Math.max(...l), P = l.map((v, i) => { const k = b === a ? .5 : (v - a) / (b - a); return [6 + i * 118 / (l.length - 1), 6 + (o.d.low ? k : 1 - k) * 28, v]; }), e = P.at(-1);
  return `<svg viewBox="0 0 130 40" width="130" height="40" role="img" aria-label="${o.d.name} 최근 ${l.length}판: ${l.map(o.d.fmt).join(", ")}"><path d="M${P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")}" fill="none" stroke="#1b7fa6" stroke-width="2" stroke-linejoin="round"/><circle cx="${e[0]}" cy="${e[1]}" r="4.5" fill="#1b7fa6" stroke="#fff8e7" stroke-width="2"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="transparent"><title>${i + 1 === P.length ? "가장 최근" : P.length - 1 - i + "판 전"}: ${o.d.fmt(p[2])}</title></circle>`).join("")}</svg>`;
}
let REP = null;
function renderReport() {
  const R = REP = analyze(), H = $("#rp"), any = R.plays || R.games.some(o => o.best !== null);
  if (!any) { H.innerHTML = `<h2 class="head">아직 기록이 없어요</h2><p>게임을 한 판 하고 오면 최고 기록과 분석 보고서가 생겨요.</p><div class="row"><a class="btn main" href="#${STUDY ? "ecatch" : "stack"}">${STUDY ? "영어 낱말 낚시" : "보물상자 쌓기"} 하러 가기</a></div>`; return; }
  const miss = R.games.filter(o => o.miss.length); let n = 0; const sec = (t, h) => `<section><h2>${++n}. ${t}</h2>${h}</section>`;
  H.innerHTML = `<p class="when">${R.period ? `${R.period}의 기록` : "보고서가 생기기 전의 최고 기록"}${STUDY && DB.g ? ` · ${DB.g}학년 문제 기준` : ""}</p><p class="head">${R.head}</p>
  <dl class="figs">${[[R.plays + "판", "논 횟수"], [`${R.stars}개`, `모은 별 (모두 ${R.max}개)`], [R.news + "번", "최고 기록을 세운 횟수"], [R.min ? R.min + "분" : "1분 미만", `논 시간 (${R.days}일 동안)`]].map(([a, b]) => `<div><dd>${a}</dd><dt>${b}</dt></div>`).join("")}</dl>`
  + sec(STUDY ? "과목·영역별 결과" : "영역별 결과", `<ul class="bars">${R.kinds.map(x => `<li><b>${x.name}</b><span class="bar2"><i style="width:${x.stars / x.max * 100}%"></i></span><span class="num">별 ${x.stars} / ${x.max}</span>${x.areas ? `<p class="areas">${x.areas.map(a => `<span>${a.name} <b>${a.stars}</b>/${a.max}</span>`).join("")}</p>` : ""}</li>`).join("")}</ul>`)
  + sec("분석", `<div class="find">${findings(R).map(([t, l]) => `<div><h3>○ ${t}</h3><ul class="dash">${l.map(s => `<li>${s}</li>`).join("")}</ul></div>`).join("")}</div>`)
  + (miss.length ? sec("다시 볼 문제", miss.map(o => `<h3>○ ${o.d.name}</h3><p class="tags">${o.miss.map(([s, c]) => `<span>${esc(s)}${c > 1 ? ` <em>${c}번</em>` : ""}</span>`).join("")}</p>`).join("")) : "")
  + (R.todo.length ? sec("다음 도전", `<div class="todo">${R.todo.map(({o, why}) => `<a href="#${o.d.id}"><canvas width="288" height="168" data-i="${o.d.id}" aria-hidden="true"></canvas><span><b>${o.d.name}</b>${why}</span></a>`).join("")}</div>`) : "")
  + sec("게임별 최고 기록", `<p class="note">흐름은 최근 12판이며, 위로 갈수록 좋은 기록임.</p>${R.kinds.map(x => `<h3>${x.name}</h3><ul class="recs">${x.l.map(o => `<li><a href="#${o.d.id}">${o.d.name}</a><b>${o.best === null ? "기록 없음" : esc(bests(o))}</b><span class="s">${starRow(o.stars)}<small>${o.stars < 3 ? `다음 별 ${o.d.fmt(nextGoal(o.d, o.best))}` : "별을 모두 모음"}</small></span><span class="f">${spark(o)}<small>${o.n}판</small></span></li>`).join("")}</ul>`).join("")}`)
  + `<p class="note">놀이 기록을 정리한 것이며, 능력을 재는 검사가 아님. 별을 받는 점수는 ${SITE}에서 정한 목표임.</p><div class="row"><button class="btn main" id="repCopy" type="button">보고서 복사하기</button><button class="btn reset" type="button">내 기록 모두 지우기</button></div><textarea id="repTxt" class="mine" readonly hidden aria-label="보고서 글"></textarea>`;
  $("#repCopy").onclick = e => { const b = e.currentTarget, s = reportText(R), old = () => { const m = $("#repTxt"); m.hidden = false; m.value = s; m.focus(); m.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} b.textContent = ok ? "복사했어요" : "아래 글을 길게 눌러 복사해요"; }; try { navigator.clipboard.writeText(s).then(() => { b.textContent = "복사했어요"; setTimeout(() => b.textContent = "보고서 복사하기", 1800); }, old); } catch (x) { old(); } };
}
function reportText(R) {
  let n = 0; const o = [`${SITE} 기록 분석 보고서`, `기간: ${R.period || "보고서가 생기기 전"}`, `요약: ${R.head}`, "", `${++n}. 한눈에 보기`, `  - 논 횟수 ${R.plays}판, 논 시간 ${R.min || "1 미만"}분, 최고 기록을 세운 횟수 ${R.news}번`, `  - 모은 별 ${R.stars}개 (모두 ${R.max}개)`, "", `${++n}. 영역별 결과`, ...R.kinds.map(x => `  - ${x.name}: 별 ${x.stars} / ${x.max}${x.areas ? ` (${x.areas.map(a => `${a.name} ${a.stars}`).join(", ")})` : ""}`), "", `${++n}. 분석`, ...findings(R).flatMap(([t, l]) => [` ○ ${t}`, ...l.map(s => `  - ${s}`)])], m = R.games.filter(q => q.miss.length);
  if (m.length) o.push("", `${++n}. 다시 볼 문제`, ...m.map(q => `  - ${q.d.name}: ${q.miss.map(z => z[0]).join(", ")}`)); if (R.todo.length) o.push("", `${++n}. 다음 도전`, ...R.todo.map(q => `  - ${q.o.d.name}: ${q.why}`));
  o.push("", `${++n}. 게임별 최고 기록`, ...R.games.filter(q => q.best !== null).map(q => `  - ${q.d.name}: ${bests(q)} (별 ${q.stars}개, ${q.n}판)`), "", "※ 놀이 기록을 정리한 것이며, 능력을 재는 검사가 아님."); return o.join("\n");
}
