"use strict";
/* ───── 사회 6학년 새 게임 ───── 단원은 core.js의 SOC에서 정한다 */
{
/* 6-1-1 평화 열차: 철길 조각을 돌려 서울에서 평양까지 잇는다 */
const PEACE = [["분단으로 이산가족은 오랫동안 만나지 못했어요.", "비무장 지대는 남과 북이 무기를 두지 않기로 한 땅이에요.", "도라산역은 끊어진 남북 철길을 이으려고 지은 역이에요.", "판문점은 남과 북이 만나 이야기한 곳이에요.", "비무장 지대에는 사람의 발길이 끊겨 여러 동식물이 살아요.", "남과 북은 같은 말을 쓰지만 달라진 낱말도 많아요."], ["1972년 7·4 남북 공동 성명에서 평화 통일의 원칙을 밝혔어요.", "1985년 이산가족이 처음으로 서울과 평양을 오가며 만났어요.", "1991년 남과 북은 국제 연합에 함께 가입했어요.", "2000년 첫 남북 정상 회담이 평양에서 열렸어요.", "2018년 남북 정상이 판문점 선언을 발표했어요.", "올림픽 개회식에서 남북 선수단이 함께 입장한 적이 있어요."]];
const turn4 = b => (b << 1 & 15) | b >> 3, OPP = [4, 8, 1, 2], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
game({id: "train", kind: 11, name: "평화 열차", how: "철길 조각을 눌러 돌려요. 서울역에서 평양역까지 길이 이어지면 열차가 달려요. 120초예요.", keys: "방향키와 스페이스", levels: ["6학년 짧은 철길", "6학년 긴 철길"], fmt: v => v + "번", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#a7dd8f"); box(c, 0, 40, 96, 4, INK); many(8, i => box(c, 4 + i * 12, 38, 5, 9, "#96603a")); box(c, 16, 16, 54, 22, "#5bc4f0", 2.5); [24, 38, 52].forEach(x => box(c, x, 21, 9, 8, "#fff", 1.5)); disc(c, 28, 38, 5, INK); disc(c, 58, 38, 5, INK); spr(c, "heart", 83, 16, 18); },
  start(A) { const [CX, CY] = A.lv ? [6, 5] : [4, 4], Z = A.lv ? 46 : 62, X0 = 180 - CX * Z / 2, Y0 = 252 - CY * Z / 2, fact = deck(PEACE[A.lv]), S = many(CX * CY, i => [X0 + i % CX * Z, Y0 + (i / CX | 0) * Z, Z, Z]);
    /* 들어오는 쪽에서 따라가 본다. 지나간 칸 차례를 돌려준다 */
    const trace = q => { const P = []; let x = 0, y = q.r0, from = 3; for (let i = 0; i < 60; i++) { if (x < 0 || y < 0 || x >= CX || y >= CY) return {P, ok: x === CX && y === q.r1}; const b = q.g[y * CX + x]; if (!(b & 1 << from) || P.some(p => p[0] === x && p[1] === y)) return {P, ok: false}; P.push([x, y, from]); const o = [0, 1, 2, 3].find(d => d !== from && b & 1 << d); x += DX[o]; y += DY[o]; from = (o + 2) % 4; } return {P, ok: false}; };
    return work(A, {time: 120, bg: "#a7dd8f", u: "번", title: () => "철길을 돌려 평양까지 이어 주세요", spots: () => S, make(n) { let g, r0, r1, len; for (;;) { g = Array(CX * CY).fill(0); r0 = ri(0, CY - 1); r1 = ri(0, CY - 1); let x = 0, y = r0, from = 3; len = 0; const seen = new Set(); let ok = false; while (len < CX * CY) { seen.add(y * CX + x); const o = shuf([0, 1, 1, 2]).filter(d => d !== from && (x + DX[d] === CX ? y === r1 : x + DX[d] >= 0 && y + DY[d] >= 0 && y + DY[d] < CY && !seen.has((y + DY[d]) * CX + x + DX[d]))); if (!o.length) break; g[y * CX + x] = 1 << from | 1 << o[0]; len++; x += DX[o[0]]; y += DY[o[0]]; from = (o[0] + 2) % 4; if (x === CX) { ok = true; break; } } if (ok && len >= CX + 1) break; } g = g.map(b => b || pick([5, 3])); return {r0, r1, k: Math.random(), m: "평화 열차", y: fact(), init(q) { do { q.g = g.map(b => { for (let i = ri(0, 3); i > 0; i--) b = turn4(b); return b; }); q.tr = trace(q); } while (q.tr.ok); }}; },
      tap(i, q, W) { q.g[i] = turn4(q.g[i]); sfx.tap(); const n = q.tr.P.length; q.tr = trace(q); if (q.tr.ok) W.win(q.y); else if (q.tr.P.length > n) sfx.eat(Math.min(8, q.tr.P.length)); },
      draw(c, q, st, t, T) { box(c, X0 - 4, Y0 - 4, CX * Z + 8, CY * Z + 8, INK); const on = new Set(q.tr.P.map(p => p[1] * CX + p[0])); S.forEach(([x, y], i) => { box(c, x + 1, y + 1, Z - 2, Z - 2, on.has(i) ? "#ffe884" : "#eaf5d5"); const mx = x + Z / 2, my = y + Z / 2; [[13, "#96603a"], [8, on.has(i) ? "#ff8a4a" : "#6b6577"], [3.5, on.has(i) ? "#fff" : "#d5dae3"]].forEach(([w, k]) => [0, 1, 2, 3].forEach(d => { if (q.g[i] & 1 << d) line2(c, [mx, my, mx + DX[d] * (Z / 2 - 3), my + DY[d] * (Z / 2 - 3)], w, k); })); });
        const L = X0 - 6, R = X0 + CX * Z + 6; [[L, q.r0, "서울", -1], [R, q.r1, "평양", 1]].forEach(([x, r, s, d]) => { const y = Y0 + (r + .5) * Z; c.fillStyle = d < 0 ? CORAL : "#5bc4f0"; box(c, d < 0 ? 4 : R - 2, y - 24, d < 0 ? L - 2 : 358 - R, 48, d < 0 ? "#ffc4bd" : "#bfe6ff", 3); [...s].forEach((k, i) => txt(c, k, d < 0 ? (4 + L) / 2 + 1 : (R + 356) / 2, y - 9 + i * 19, 15)); });
        if (st === "yes" && q.tr.P.length) { const P = q.tr.P, p = Math.min(P.length - .01, t * P.length / 1.5), [x, y] = P[p | 0]; box(c, X0 + x * Z + Z / 2 - 15, Y0 + y * Z + Z / 2 - 11, 30, 21, "#fff", 3); box(c, X0 + x * Z + Z / 2 - 10, Y0 + y * Z + Z / 2 - 7, 20, 8, "#5bc4f0"); } }}); }});

/* 6-1-1 산업 발전 공장 */
const FAC = [`원조받은 밀가루와 설탕으로 식품을 만들어요:1950년대에는 원조 물자로 생활필수품을 만들었어요
가발을 만들어 수출해요:1960년대에는 사람 손이 많이 필요한 가발, 신발, 옷을 수출했어요
섬유 공장에서 옷감을 짜요:1960년대에는 섬유 같은 경공업이 발전했어요
신발을 만들어 외국에 팔아요:1960년대에는 가발, 신발, 옷을 많이 수출했어요
제1차 경제 개발 5개년 계획을 시작해요:1962년에 시작했어요`, `경부 고속 국도가 처음 이어져요:1970년에 서울과 부산이 고속 국도로 이어졌어요
포항에 큰 제철소를 세워요:1973년에 철강을 만들기 시작했어요
바닷가 조선소에서 큰 배를 만들어요:1970년대부터 조선 산업이 크게 자랐어요
우리 자동차 ‘포니’를 만들어요:1975년에 만들기 시작한 우리나라의 자동차예요
컬러텔레비전 방송을 시작해요:1980년에 시작했어요
서울 올림픽이 열려요:1988년에 열렸어요`, `집집마다 초고속 인터넷을 써요:1990년대 후반부터 인터넷이 널리 퍼졌어요
반도체가 으뜸 수출품이 돼요:1990년대부터 반도체 산업이 크게 자랐어요
고속 철도(KTX)가 달려요:2004년에 달리기 시작했어요
스마트폰을 만들고 써요:2000년대 후반부터 널리 썼어요
한류가 세계로 퍼져요:1990년대 후반부터 우리 문화가 널리 알려졌어요
로봇과 우주 항공 산업이 자라요:2000년대부터 첨단 산업이 발전하고 있어요`];
game({id: "factory", kind: 11, name: "산업 발전 공장", how: "우리나라의 산업과 생활 모습 카드를 알맞은 때의 공장으로 보내요. 틀리면 2초가 줄어요. 80초예요.", keys: "1 2 3", levels: ["6학년 산업화와 달라진 생활"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#cfd8e6"); box(c, 14, 26, 68, 26, "#ff8a6b", 2.5); [22, 42, 62].forEach((x, i) => { path2(c, [[x - 8, 26], [x + 8, 12], [x + 8, 26]], "#ffc93c", 2.5); box(c, x - 4, 34, 10, 9, "#fff", 2); }); },
  start: A => doors(A, {name: "fac", sets: FAC, names: ["1950~60년대", "1970~80년대", "1990년대부터"], bg: "#cfd8e6", cols: ["#f0bf78", "#8fd0ff", "#c9a7f5"], title: "언제의 모습일까요?", art: (c, i, x, y) => i ? i > 1 ? (box(c, x - 13, y - 22, 26, 44, "#4d4856", 3), box(c, x - 9, y - 16, 18, 28, "#7ee0d5")) : (box(c, x - 26, y - 4, 52, 16, CORAL, 3), path2(c, [[x - 14, y - 4], [x - 8, y - 17], [x + 10, y - 17], [x + 16, y - 4]], "#bfe6f7", 3), disc(c, x - 14, y + 13, 7, INK), disc(c, x + 14, y + 13, 7, INK)) : spr(c, "shoe", x, y, 44)})});

/* 6-1-2 선거 관리 위원회 */
const VOTE = ["보통 선거", "평등 선거", "직접 선거", "비밀 선거"], VQ = `선거일 기준으로 18세가 된 시민은 누구나 투표해요.|0|일정한 나이가 되면 누구나 투표할 수 있어요.
재산이 적다고 투표를 못 하게 하면 안 돼요.|0|재산, 성별, 학력과 관계없이 투표할 수 있어요.
여자라고 투표를 못 하게 하던 옛 제도를 없앴어요.|0|성별과 관계없이 투표할 권리가 있어요.
회장도 학생도 똑같이 한 표씩 가져요.|1|누구나 한 사람이 한 표씩만 행사해요.
세금을 많이 냈다고 두 표를 주면 안 돼요.|1|재산이 많아도 똑같이 한 표예요.
나이가 많다고 한 표를 더 주지 않아요.|1|모든 표의 수와 가치는 같아요.
바쁜 친구 대신 내가 투표하면 안 돼요.|2|투표는 자기가 직접 해야 해요.
신분증을 확인하고 본인이 투표용지를 받아요.|2|다른 사람이 대신 투표할 수 없어요.
아픈 가족의 표를 내가 대신 찍을 수 없어요.|2|후보를 고르는 일은 본인이 해야 해요.
가림막이 있는 곳에서 투표해요.|3|누구를 뽑았는지 다른 사람이 알 수 없어야 해요.
투표용지를 접어서 투표함에 넣어요.|3|누구를 뽑았는지 보이지 않게 해요.
누구를 뽑았는지 말하라고 시키면 안 돼요.|3|어떤 후보를 뽑았는지 비밀을 지켜 줘요.`.split("\n").map(r => r.split("|"));
const GOV = [`법을 새로 만들거나 고쳐요
나라의 예산안을 살펴 확정해요
나랏일을 잘하는지 국정 감사를 해요
국민이 뽑은 의원들이 모여 일해요
대통령이 국무총리를 임명할 때 동의해요`, `법에 따라 나라의 살림을 맡아 해요
대통령과 국무총리, 여러 부가 있어요
교육부에서 학교 교육을 맡아요
외교부에서 다른 나라와 관계를 맺어요
국방부에서 나라를 지키는 일을 해요
소방청에서 불을 끄고 사람을 구해요`, `법에 따라 재판을 해요
사람들 사이의 다툼을 판결로 풀어요
죄를 지었는지 가려 벌을 정해요
억울하면 세 번까지 재판을 받게 해요:급이 다른 법원에서 세 번까지 재판받는 삼심 제도예요
공정한 재판을 위해 재판을 공개해요`], stamp = (c, x, y) => { disc(c, x, y, 9, "#fff0", 0); c.strokeStyle = "#d8322a"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 8, 0, 7); c.stroke(); line2(c, [x - 1, y - 5, x - 1, y + 5], 2.5, "#d8322a"); line2(c, [x - 1, y - 1, x + 4, y + 2], 2.5, "#d8322a"); };
game({id: "elect", kind: 11, name: "선거 관리 위원회", how: "선거의 네 원칙을 지키고, 투표용지를 정확히 세고, 국가 기관이 하는 일을 나눠요. 90초예요.", keys: "1 2 3 4", levels: ["6학년 민주 선거의 네 원칙", "6학년 투표용지 세기", "6학년 국회·행정부·법원"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#c9d4ff"); box(c, 24, 24, 48, 28, "#fff", 3); box(c, 36, 28, 24, 4, INK); c.save(); c.translate(48, 15); c.rotate(-.15); box(c, -13, -12, 26, 24, PAPER, 2.5); stamp(c, 0, 0); c.restore(); },
  start(A) { if (A.lv === 2) return doors(A, {name: "gov", sets: GOV, names: ["국회", "행정부", "법원"], bg: "#c9d4ff", cols: ["#ffd23f", "#8fd0ff", "#c9a7f5"], title: "어느 국가 기관이 하는 일일까요?", art: (c, i, x, y) => { if (i === 0) { box(c, x - 26, y + 4, 52, 16, "#fff", 3); c.fillStyle = "#5fae8a"; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y + 4, 18, Math.PI, 0); c.fill(); c.stroke(); } else if (i === 1) { path2(c, [[x - 28, y], [x - 16, y - 18], [x + 16, y - 18], [x + 28, y]], "#2f7de1", 3); box(c, x - 22, y, 44, 20, "#fff", 3); [-13, 0, 13].forEach(d => box(c, x + d - 3, y + 4, 6, 16, "#d5dae3", 1.5)); } else { line2(c, [x, y - 20, x, y + 18], 4); line2(c, [x - 20, y - 13, x + 20, y - 13], 4); [-20, 20].forEach(d => { line2(c, [x + d, y - 13, x + d - 8, y + 3], 2); line2(c, [x + d, y - 13, x + d + 8, y + 3], 2); PA(c, x + d, y + 2, 9, 0, Math.PI, INK, 4); }); line2(c, [x - 13, y + 20, x + 13, y + 20], 5); } }});
    if (!A.lv) { const D = BOX.deck("vote", VQ, q => q[0]), R = optR(4).map(r => [r[0], r[1] - 24, r[2], 52]).map((r, i) => i > 1 ? [r[0], r[1] + 10, r[2], r[3]] : r); return work(A, {time: 80, bg: "#c9d4ff", num: true, title: () => "어떤 원칙일까요?", spots: () => R, make() { const d = D.next(); return {d, k: d[0], m: `${d[0]} ${VOTE[d[1]]}`, init(q) { q.p = -1; }}; }, tap(i, q, W) { if (i === +q.d[1]) { D.ok(q.d); W.win(q.d[2]); } else { q.p = i; D.no(q.d); W.lose(`${VOTE[q.d[1]]}! ${q.d[2]}`); } },
      draw(c, q, st, t, T) { box(c, 12, 84, 336, 208, "#eef1ff", 4); [30, 282].forEach((x, i) => { box(c, x, 200, 48, 72, "#fff", 3); box(c, x + 4, 204, 40, 34, ["#ffb199", "#a7dd8f"][i], 2); spr(c, ["octo", "crab"][i], x + 24, 256 - 6, 30); }); box(c, 126, 226, 108, 56, "#fff", 4); box(c, 152, 233, 56, 7, INK); txt(c, "투표함", 180, 262, 18); const p = st === "yes" ? Math.min(1, t * 2) : 0; c.save(); c.beginPath(); c.rect(12, 84, 336, 153); c.clip(); box(c, 162, 184 + p * 60 + Math.sin(T * 3) * 2, 36, 36, PAPER, 2.5); stamp(c, 180, 202 + p * 60 + Math.sin(T * 3) * 2); c.restore(); box(c, 28, 96, 304, 74, PAPER, 4); wrap(c, q.d[0], 180, 134, 286, 19); VOTE.forEach((s, i) => { const r = R[i], ok = st !== "ask" && i === +q.d[1]; box(c, ...r, ok ? "#ffd23f" : st !== "ask" ? i === q.p ? "#ff8a80" : "#e4e0d6" : ["#ffd23f", "#8fd0ff", "#ffb199", "#c9a7f5"][i], 4); txt(c, s, r[0] + r[2] / 2 + 6, r[1] + 27, 21); }); }}); }
    const N = ["땅콩", "꽃게", "문어"], K = ["nut", "crab", "octo"], R = optR(3); return work(A, {time: 100, bg: "#c9d4ff", num: true, title: q => q.s, spots: q => q.at >= q.B.length ? R : [], update(dt, q) { if (q.at < q.B.length) { q.z += dt; if (q.z > .95) { q.z = 0; q.at++; sfx.tap(); } } }, btns: (q, W) => q.at >= q.B.length ? [] : [["다 셌어요, 바로 답하기", () => { q.at = q.B.length; }, PAPER]],
      make(n) { for (;;) { const T = Math.min(14, 7 + n), B = many(T, () => Math.random() < .16 ? [pick([[], [0, 1], [1, 2], [0, 2]])] : [[ri(0, 2)]]).map(b => b[0]), V = [0, 1, 2].map(i => B.filter(b => b.length === 1 && b[0] === i).length), bad = T - V[0] - V[1] - V[2], m = Math.max(...V); if (V.filter(v => v === m).length > 1) continue; const kind = bad && Math.random() < .3 ? 2 : ri(0, 1), i = ri(0, 2); return {B, k: Math.random(), m: "투표용지 세기", ...(kind === 0 ? mix(N[V.indexOf(m)], N.filter((_, i) => V[i] !== m)) : kind === 1 ? mix(V[i] + "표", near(V[i], 2, [1, 2]).map(v => v + "표")) : mix(bad + "표", near(bad, 2, [1, 2]).map(v => v + "표"))), s: kind === 0 ? "가장 표를 많이 받은 후보는?" : kind === 1 ? `${N[i]} 후보는 모두 몇 표일까요?` : "무효표는 모두 몇 표일까요?", y: `땅콩 ${V[0]}표, 꽃게 ${V[1]}표, 문어 ${V[2]}표${bad ? `, 무효 ${bad}표` : ""}예요.`, init(q) { q.at = 0; q.z = 0; q.p = -1; }}; } },
      tap(i, q, W) { if (i === q.a) W.win(q.y); else { q.p = i; W.lose(q.y); } },
      draw(c, q, st) { const end = q.at >= q.B.length || st !== "ask"; box(c, 12, 84, 336, 196, "#eef1ff", 4); if (!end) { const b = q.B[q.at], s = Math.min(1, q.z * 6); c.save(); c.translate(180, 178); c.scale(s, s); box(c, -92, -84, 184, 168, PAPER, 4); N.forEach((v, i) => { const y = -78 + i * 53; box(c, -86, y, 172, 50, "#fff", 2); txt(c, String(i + 1), -72, y + 26, 18); spr(c, K[i], -44, y + 25, 32); txt(c, v, 4, y + 26, 19); box(c, 40, y + 5, 40, 40, "#fff", 2); if (b.includes(i)) { c.save(); c.translate(60, y + 25); c.scale(1.5, 1.5); stamp(c, 0, 0); c.restore(); } }); c.restore(); txt(c, `${q.at + 1} / ${q.B.length}장`, 314, 102, 14); txt(c, "두 곳에 찍거나 안 찍은 표는 무효예요", 180, 312, 16); txt(c, "후보마다 몇 표인지 세어 보세요", 180, 338, 16); } else { if (st !== "ask") { q.B.forEach((b, i) => { const x = 26 + i % 7 * 45, y = 98 + (i / 7 | 0) * 86; box(c, x, y, 40, 74, b.length === 1 ? PAPER : "#d8d3dd", 2.5); if (b.length === 1) spr(c, K[b[0]], x + 20, y + 30, 30); else txt(c, "무효", x + 20, y + 32, 14); txt(c, String(i + 1), x + 20, y + 62, 12); }); } else { box(c, 96, 150, 168, 100, "#fff", 4); box(c, 140, 160, 80, 9, INK); txt(c, "개표 끝!", 180, 208, 26); } optDraw(c, q, R, st); } }}); }});

/* 6-1-2 뉴스 탐정. 제목|찾을 문장|나머지…|풀이 */
const NEWS = [`학교 앞 새 도서관 문 열어|도서관 색깔은 노란색이 가장 예쁘다.|지난 3일 새 도서관이 문을 열었다.|책 2만 권을 갖추었다.|아침 9시부터 저녁 6시까지 연다.|‘예쁘다’는 사람마다 다를 수 있는 의견이에요.
우리 시 자전거 길 넓어져|자전거 길은 더 일찍 만들었어야 한다.|시는 자전거 길 4km를 새로 냈다.|공사는 여섯 달이 걸렸다.|다음 달에 2km를 더 낸다.|‘~했어야 한다’는 글쓴이의 의견이에요.
급식에 채소의 날 생겨|채소의 날은 모두에게 좋은 제도이다.|매달 첫 수요일이 채소의 날이다.|영양 교사가 차림표를 짰다.|학생 300명이 함께 먹었다.|‘좋은 제도이다’는 글쓴이의 판단, 곧 의견이에요.
마을 하천에 수달 나타나|수달보다 귀여운 동물은 없다.|주민이 지난달 수달을 찍었다.|수달은 천연기념물이다.|시는 하천에 안내판을 세웠다.|‘귀엽다’는 확인할 수 없는 의견이에요.
어린이 의회 열려|어린이 의회는 어른 의회보다 훌륭하다.|어린이 의원 25명이 모였다.|안건 세 개를 다루었다.|회의는 두 시간 동안 이어졌다.|‘더 훌륭하다’는 글쓴이의 의견이에요.
버스 요금 바뀐다|요금이 오르는 것은 아쉬운 일이다.|다음 달 1일부터 요금이 바뀐다.|어린이 요금은 그대로이다.|시는 누리집에 새 요금을 알렸다.|‘아쉽다’는 느낌을 나타낸 의견이에요.
운동회에서 새 기록 나와|이어달리기는 가장 신나는 경기이다.|6학년 이어달리기 기록이 3분 12초였다.|네 반이 겨루었다.|지난해보다 5초 빨랐다.|‘가장 신난다’는 사람마다 다른 의견이에요.
공원에 나무 심어|모든 공원에는 숲이 있어야 한다.|주민 120명이 모였다.|느티나무 50그루를 심었다.|행사는 토요일에 열렸다.|‘있어야 한다’는 글쓴이의 주장이에요.`, `[충격] 이 물만 마시면 키가 큰다|일주일이면 누구나 10cm가 자란다.|물은 우리 몸에 꼭 필요하다.|잠을 충분히 자는 것이 좋다.|키는 사람마다 다르게 자란다.|근거 없이 ‘누구나’라고 부풀린 말은 의심해요.
내일 온 나라 학교가 쉰다?|아는 사람이 그러는데 확실하다고 한다.|교육청은 그런 발표를 하지 않았다.|학교 누리집에 알림이 없다.|기자가 교육청에 물어보았다.|누가 말했는지 알 수 없는 정보는 의심해요.
이 운동화를 신으면 1등!|신기만 하면 달리기에서 꼭 이긴다.|운동화의 값은 5만 원이다.|크기는 여섯 가지이다.|이 글은 광고이다.|물건을 팔려고 부풀린 광고 문장이에요.
바다에서 거대 괴물 발견|사진은 몇 년 전 영화의 한 장면이다.|기사는 오늘 올라왔다.|사진을 찍은 사람의 이름이 없다.|글쓴이는 바다에 간 적이 없다고 했다.|사진이 다른 곳에서 가져온 것인지 확인해야 해요.
한 학생 때문에 반 전체가 졌다|경기에서 진 것은 모두 그 학생 탓이다.|점수는 3 대 2였다.|경기는 40분 동안 했다.|두 반이 겨루었다.|한쪽으로 치우쳐 한 사람을 탓하는 문장이에요.
설문: 모두가 새 놀이터에 찬성|친한 친구 세 명에게만 물어본 결과이다.|새 놀이터는 공원 옆에 짓는다.|공사는 봄에 시작한다.|미끄럼틀과 그네가 들어선다.|몇 명에게만 묻고 ‘모두’라고 하면 믿기 어려워요.
이 약초가 모든 병을 고친다|의사도 필요 없고 이것만 먹으면 된다.|약초는 산에서 자란다.|옛날부터 차로 마셨다.|아프면 병원에 가야 한다.|건강에 관한 부풀린 말은 전문가의 말을 확인해요.
지금 안 퍼뜨리면 큰일 난다|열 명에게 보내지 않으면 나쁜 일이 생긴다.|글쓴이의 이름이 없다.|올린 날짜가 적혀 있지 않다.|여러 신문에서 이 내용을 찾을 수 없다.|겁을 주며 퍼뜨리라는 글은 전하지 않아요.`].map(s => s.split("\n").map(r => { const p = r.split("|"); return {h: p[0], L: p.slice(1, 5), y: p[5]}; }));
game({id: "media", kind: 11, name: "뉴스 탐정", how: "기사를 읽고 의견을 쓴 문장이나 의심해 볼 문장을 찾아 돋보기로 눌러요. 100초예요.", keys: "1 2 3 4", levels: ["6학년 사실과 의견 가리기", "6학년 의심해 볼 문장 찾기"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#d5dae3"); box(c, 14, 8, 50, 42, "#fff", 2.5); box(c, 19, 13, 40, 7, INK); [26, 33, 40].forEach(y => box(c, 19, y, 40, 3, "#a9a4b5")); disc(c, 68, 28, 13, "#bfe6f7aa", 3.5); line2(c, [77, 38, 86, 48], 6); },
  start(A) { const D = BOX.deck("news" + A.lv, NEWS[A.lv], q => q.h), R = many(4, i => [24, 172 + i * 62, 312, 56]); return work(A, {time: 100, bg: "#d5dae3", num: true, spots: () => R, title: () => A.lv ? "의심해 볼 문장은 어느 것일까요?" : "의견을 쓴 문장은 어느 것일까요?", make() { const d = D.next(); return {d, ...mix(d.L[0], d.L.slice(1)), k: d.h, m: `${A.lv ? "의심할 문장" : "의견"}: ${d.L[0]}`, init(q) { q.p = -1; }}; }, tap(i, q, W) { if (i === q.a) { D.ok(q.d); W.win(q.d.y); } else { q.p = i; D.no(q.d); W.lose(q.d.y); } },
      draw(c, q, st) { box(c, 12, 84, 336, 342, "#fffdf6", 4); txt(c, "땅콩 신문", 180, 100, 14, "#7a2430"); box(c, 22, 112, 316, 3, INK); fitTxt(c, q.d.h, 180, 141, 306, 24); q.o.forEach((s, i) => { const r = R[i], ok = st !== "ask" && i === q.a; box(c, ...r, ok ? "#ffd23f" : st !== "ask" && i === q.p ? "#ff8a80" : "#f1ecdf", ok ? 4 : 2); wrap(c, s, 186, r[1] + 29, 270, 17); }); }}); }});

/* 6-1-3 세계 지도 탐험. 나라 부호|이름|길잡이 말 */
const CC = ["#ffc93c", "#c9a7f5", "#ff9a5c", "#7ed67e", "#ff9ec1", "#5bd0c4"], CN = ["아시아", "유럽", "아프리카", "북아메리카", "남아메리카", "오세아니아"], ON = ["태평양", "대서양", "인도양", "북극해", "남극해"], OP = [[185, 5], [325, 25], [78, -22], [150, 79], [100, -54]];
const WQ = [`c0|아시아|우리나라가 있는 대륙이에요.
c0|아시아|가장 넓은 대륙이에요.
c1|유럽|아시아의 서쪽에 이어진 대륙이에요.
c2|아프리카|유럽의 남쪽에 있는, 사하라 사막이 있는 대륙이에요.
c3|북아메리카|캐나다와 미국이 있는 대륙이에요.
c4|남아메리카|아마존강이 흐르는 대륙이에요.
c5|오세아니아|가장 작은 대륙이고 오스트레일리아가 있어요.
o0|태평양|가장 넓은 바다예요. 아메리카와 아시아 사이에 있어요.
o1|대서양|유럽, 아프리카와 아메리카 사이의 바다예요.
o2|인도양|아시아의 남쪽, 아프리카와 오세아니아 사이의 바다예요.
o3|북극해|북극 둘레의 바다예요.
o4|남극해|남극 대륙을 둘러싼 바다예요.`, `CHN|중국|황해 건너 우리나라의 서쪽에 있어요.
JPN|일본|동해 건너에 있는 섬나라예요.
MNG|몽골|넓은 초원에서 게르를 짓고 살아요.
IND|인도|세계에서 인구가 가장 많은 나라예요.
VNM|베트남|남북으로 길쭉하고 쌀국수로 이름나요.
THA|타이(태국)|방콕이 수도인 동남아시아의 나라예요.
IDN|인도네시아|적도에 걸친 수많은 섬으로 이루어졌어요.
SAU|사우디아라비아|사막이 넓고 석유가 많이 나요.
KAZ|카자흐스탄|바다와 닿지 않은, 중앙아시아의 넓은 나라예요.
TUR|튀르키예|아시아와 유럽에 걸쳐 있어요.
FRA|프랑스|수도 파리에 에펠탑이 있어요.
DEU|독일|유럽 가운데에 있고 수도는 베를린이에요.
ITA|이탈리아|장화처럼 생긴 반도의 나라예요.
ESP|에스파냐|유럽의 남서쪽 끝, 이베리아반도에 있어요.
GBR|영국|유럽 대륙의 서쪽 바다에 있는 섬나라예요.
NOR|노르웨이|빙하가 깎은 피오르 해안이 길게 이어져요.
FIN|핀란드|호수가 아주 많은 북유럽의 나라예요.
POL|폴란드|독일의 동쪽에 이웃한 나라예요.
GRC|그리스|고대 올림픽이 시작된 나라예요.
UKR|우크라이나|흑해의 북쪽에 있고 밀이 많이 나요.`, `CAN|캐나다|북아메리카에서 가장 넓은 나라예요.
USA|미국|수도는 워싱턴 디시(D.C.)예요.
MEX|멕시코|미국의 남쪽에 있고 타코로 이름나요.
CUB|쿠바|카리브해에 있는 섬나라예요.
BRA|브라질|남아메리카에서 가장 넓고 아마존 열대 우림이 있어요.
ARG|아르헨티나|남아메리카의 남동쪽, 넓은 초원이 있어요.
CHL|칠레|남북으로 아주 길쭉한 나라예요.
PER|페루|잉카의 유적 마추픽추가 있어요.
COL|콜롬비아|남아메리카의 북서쪽 끝, 커피로 이름나요.
EGY|이집트|나일강이 흐르고 피라미드가 있어요.
ZAF|남아프리카 공화국|아프리카의 가장 남쪽에 있어요.
KEN|케냐|적도가 지나고 초원에 야생 동물이 많아요.
ETH|에티오피아|커피의 고향으로 알려진 고원의 나라예요.
NGA|나이지리아|아프리카에서 인구가 가장 많아요.
DZA|알제리|아프리카에서 땅이 가장 넓은 나라예요.
MDG|마다가스카르|아프리카의 동쪽에 있는 큰 섬나라예요.
AUS|오스트레일리아|대륙 하나를 거의 다 차지한 나라예요.
NZL|뉴질랜드|오스트레일리아의 남동쪽에 있는 섬나라예요.
PNG|파푸아 뉴기니|오스트레일리아의 북쪽 섬에 있어요.`].map(s => s.split("\n").map(r => r.split("|")));
const LX = Object.fromEntries(LANDS.map(l => [l[0], l])), VIEW = [[40, 146, -11, 55], [-12, 42, 35, 71], [-19, 53, -36, 38], [190, 308, 7, 74], [277, 327, -56, 14], [111, 181, -48, 2]];
const worldMap = (r, v, st) => { const g = geo(r, ...v, st), P = LANDS.map(l => [l[0], l[1], g.path(l[2], 10)]); return {...g, P, draw(c, col, over) { box(c, ...r, "#a9dcf5"); c.save(); c.beginPath(); c.rect(...r); c.clip(); c.lineJoin = "round"; P.forEach(([k, n, p]) => { c.fillStyle = col(k, n); c.fill(p); if (k === "RUS" && !col(k, n, 1)) { c.save(); c.beginPath(); c.rect(g.X(60), r[1], 9999, r[3]); c.clip(); c.fillStyle = col(k, 0); c.fill(p); c.restore(); } c.strokeStyle = "#2a1b2e"; c.lineWidth = .9; c.stroke(p); }); if (over) over(g); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(r[0] + 2, r[1] + 2, r[2] - 4, r[3] - 4); }, hit(px, x, y) { return P.find(([, , p]) => px.isPointInPath(p, x, y)); }, mid(k) { const G = LX[k][2][0]; let a = 1e9, b = -1e9, l = 1e9, h = -1e9; for (let i = 0; i < G.length; i += 2) { a = Math.min(a, G[i]); b = Math.max(b, G[i]); l = Math.min(l, G[i + 1]); h = Math.max(h, G[i + 1]); } return [g.X((a + b) / 20), g.Y((l + h) / 20)]; }}; };
const seaAt = (lo, la) => la > 66 ? 3 : la < -50 ? 4 : lo > 20 && lo < 120 && la < 28 || lo >= 120 && lo < 146 && la < -10 ? 2 : lo >= 98 && !(lo > 262 && la > 18 || lo > 277 && la > 9 || lo > 291) ? 0 : 1;
const CPOS = [[88, 45], [18, 50], [20, 5], [258, 48], [302, -12], [134, -25]];
game({id: "world", kind: 11, name: "세계 지도 탐험", how: "길잡이 말을 읽고 대륙과 대양, 나라를 진짜 세계 지도에서 찾아 눌러요. 90초예요.", keys: "방향키와 스페이스", levels: ["6학년 대륙과 대양", "6학년 아시아와 유럽의 나라", "6학년 아메리카·아프리카·오세아니아"], fmt: v => v + "개", size: workSize,
  icon(c) { const m = this.m || (this.m = geo([0, 0, 96, 56], -30, 330, -56, 80)); this.p = this.p || LANDS.map(l => [l[1], m.path(l[2], 10)]); box(c, 0, 0, 96, 56, "#a9dcf5"); this.p.forEach(([n, p]) => { c.fillStyle = CC[n]; c.fill(p); c.strokeStyle = INK; c.lineWidth = .3; c.stroke(p); }); },
  start(A) { const lv = A.lv, L = WQ[lv], D = BOX.deck("world" + lv, L, q => q[0] + q[2]), px = document.createElement("canvas").getContext("2d"), MP = {}, map = v => MP[v] || (MP[v] = v < 0 ? worldMap([12, 112, 336, 214], [-30, 330, -58, 84], 1.6) : worldMap(MAPR, VIEW[v])); map(-1);
    const land = (m, x, y) => { const h = m.hit(px, x, y); return h ? h[0] === "RUS" && m.lo(x) > 60 ? 0 : h[1] : -1; };
    const say = (q, W, ok, s) => { if (ok) { D.ok(q.d); W.win(`${q.d[1]}! ${q.d[2]}`); } else { D.no(q.d); W.lose(`${s ? `${josa(s, "을", "를")} 눌렀어요. ` : ""}${josa(q.d[1], "은", "는")} 노란 곳이에요.`); } };
    return work(A, {time: 90, bg: "#7cc4ea", title: q => q.hint ? q.d[2] : `${josa(q.d[1], "을", "를")} 찾아보세요`, spots: q => { const m = map(q.v); return lv ? L.filter(r => LX[r[0]][1] === q.v).map(r => { const [x, y] = m.mid(r[0]); return [x - 13, y - 10, 26, 20]; }) : [...CPOS, ...OP].map(([a, b]) => [m.X(a) - 14, m.Y(b) - 10, 28, 20]); },
      make() { const d = D.next(); return {d, v: lv ? LX[d[0]][1] : -1, hint: Math.random() < .6, k: d[0] + d[2], m: `${d[1]}: ${d[2]}`, init(q) { q.p = null; }}; },
      tap(i, q, W) { if (lv) { const r = L.filter(r => LX[r[0]][1] === q.v)[i]; q.p = r[0]; say(q, W, r === q.d || r[0] === q.d[0], r[1]); } else { q.p = i < 6 ? "c" + i : "o" + (i - 6); say(q, W, q.p === q.d[0], i < 6 ? CN[i] : ON[i - 6]); } },
      down(x, y, q, W) { const m = map(q.v); if (!inBox(m.r, x, y)) return; if (!lv) { let n = land(m, x, y); if (n < 0 && q.d[0][0] === "c") { for (const [a, b] of [[6, 0], [-6, 0], [0, 6], [0, -6], [9, 9], [-9, -9]]) if ((n = land(m, x + a, y + b)) >= 0) break; } q.p = n >= 0 ? "c" + n : "o" + seaAt(m.lo(x), m.la(y)); say(q, W, q.p === q.d[0], n >= 0 ? CN[n] : ON[q.p[1]]); return; } let h = m.hit(px, x, y); if (!h || h[0] !== q.d[0]) for (let i = 0; i < 12; i++) { const a = i * .524, z = m.hit(px, x + Math.cos(a) * 7, y + Math.sin(a) * 7); if (z && z[0] === q.d[0]) { h = z; break; } } if (!h) return; q.p = h[0]; const r = WQ[1].concat(WQ[2]).find(r => r[0] === h[0]); say(q, W, h[0] === q.d[0], r ? r[1] : "다른 나라"); },
      draw(c, q, st, t, T) { const m = map(q.v), end = st !== "ask"; if (lv) { m.draw(c, (k, n, ask) => ask ? 1 : end && k === q.d[0] ? "#ffe53b" : end && k === q.p ? "#ff8a80" : k === "KOR" ? "#5b9bea" : n === q.v ? "#fff3d2" : "#cfd3c4", g => { if (q.v === 0) { const [x, y] = m.mid("KOR"); txt(c, "대한민국", x + 4, y - 16, 11, "#1f4f94", "#fff"); } if (end) { const [x, y] = m.mid(q.d[0]), X = clamp(x, 70, 290); box(c, X - 56, y - 30, 112, 20, "#ffd23f", 2); fitTxt(c, q.d[1], X, y - 19, 104, 15); } }); return; }
        const me = q.d[0], o = +me[1]; m.draw(c, (k, n, ask) => { if (ask) return 0; return end && me[0] === "c" ? n === o ? "#ffe53b" : q.p === "c" + n ? "#ff8a80" : "#e4e0d6" : CC[n]; }, g => { if (end) { CN.forEach((s, i) => txt(c, s, clamp(g.X(CPOS[i][0]), 44, 312), g.Y(CPOS[i][1]), 12, INK, "#fff")); ON.forEach((s, i) => { const x = clamp(g.X(OP[i][0]), 36, 324), y = clamp(g.Y(OP[i][1]), g.r[1] + 14, g.r[1] + g.r[3] - 14); if (me === "o" + i) box(c, x - 24, y - 9, 48, 18, "#ffe53b", 2); txt(c, s, x, y + 1, 12, "#1f4f94"); }); } }); txt(c, "대륙은 땅, 대양은 바다를 눌러요", 180, 352, 16); txt(c, "색이 같은 땅은 같은 대륙이에요", 180, 376, 16); }}); }});

/* 6-2-1 세계 기후 여행 */
const CLI = [["열대 기후", "#7ed67e"], ["건조 기후", "#f0bf78"], ["온대 기후", "#ffd23f"], ["냉대 기후", "#8fd0ff"], ["한대 기후", "#e6f1ff"], ["고산 기후", "#c9a7f5"]], CLQ = `일 년 내내 덥고 비가 많이 와요.|0|적도 둘레에 나타나는 열대 기후예요.
바닥을 땅에서 띄운 집을 지어요.|0|땅의 열기와 습기, 벌레를 피하려고 집을 띄워 지어요.
넓은 농장에서 바나나와 카카오를 길러요.|0|덥고 비가 많은 곳에서 잘 자라요.
울창한 열대 우림에 수많은 동식물이 살아요.|0|아마존강 둘레가 대표적인 곳이에요.
비가 아주 적게 내려 사막이 넓어요.|1|한 해 강수량이 500mm보다 적은 곳이에요.
오아시스 둘레에서 대추야자를 길러요.|1|물을 구할 수 있는 곳에서 농사를 지어요.
흙벽돌로 벽이 두껍고 창이 작은 집을 지어요.|1|나무가 귀하고 낮에 덥기 때문이에요.
물과 풀을 찾아 가축과 함께 옮겨 다녀요.|1|건조한 초원에서는 이동식 집에 살며 유목을 해요.
사계절이 비교적 뚜렷하고 기온이 온화해요.|2|우리나라의 많은 곳도 온대 기후에 속해요.
여름에 덥고 비가 많은 곳에서 벼농사를 지어요.|2|아시아의 온대 지역에서는 벼농사가 발달했어요.
여름에 건조한 지중해 둘레에서 올리브를 길러요.|2|지중해 둘레도 온대 기후예요.
겨울이 길고 춥지만 짧은 여름은 따뜻해요.|3|냉대 기후는 여름과 겨울의 기온 차가 커요.
뾰족한 잎의 나무가 넓은 숲을 이뤄요.|3|침엽수림에서 목재와 종이의 원료를 얻어요.
통나무로 집을 지어요.|3|나무를 구하기 쉬운 냉대 지역의 집이에요.
일 년 내내 몹시 춥고 땅이 얼음과 눈으로 덮여요.|4|가장 따뜻한 달도 평균 기온이 10℃보다 낮아요.
순록을 기르며 살아요.|4|농사를 짓기 어려워 순록을 기르거나 사냥을 했어요.
세종 과학 기지에서 자연환경을 연구해요.|4|세종 과학 기지는 남극에 있는 우리나라의 연구 기지예요.
적도 가까이의 높은 산에 있어 일 년 내내 봄처럼 온화해요.|5|높이 올라갈수록 기온이 낮아져 살기 좋아요.
라마와 알파카를 기르고 감자를 심어요.|5|안데스 산지의 고산 도시에서 볼 수 있어요.`.split("\n").map(r => r.split("|"));
const BAG = [["얇은 옷", "비옷", "벌레 쫓는 약"], ["큰 물통", "햇볕 가리는 천", "모래 막는 안경"], null, ["털장갑", "따뜻한 부츠", "털모자"], ["두꺼운 방한복", "눈부심 막는 안경", "손난로"], ["따뜻한 겉옷", "고산병 약", "햇볕 가리는 모자"]], BAGY = ["덥고 소나기가 잦으니 비옷과 얇은 옷이 필요해요.", "비가 적고 모래바람과 햇볕이 강해요.", "", "겨울이 길고 추워서 따뜻하게 입어야 해요.", "몹시 춥고 눈에 햇빛이 되비쳐 눈이 부셔요.", "높은 곳은 공기가 적고 낮과 밤의 기온 차가 커요."], NOBAG = [["손난로", "털장갑", "스키", "두꺼운 방한복", "털모자"], ["비옷", "스키", "털장갑", "손난로", "털모자"], null, ["부채", "얇은 옷", "벌레 쫓는 약", "수영복", "모래 막는 안경"], ["부채", "수영복", "얇은 옷", "벌레 쫓는 약", "비옷"], ["수영복", "튜브", "부채", "모래 막는 안경", "스키"]], TRIP = [["아마존 열대 우림", "싱가포르"], ["사하라 사막", "몽골 고비 사막"], null, ["겨울의 캐나다 북부 숲", "겨울의 러시아 시베리아"], ["남극 과학 기지", "그린란드 빙하"], ["에콰도르 키토", "페루 쿠스코"]];
game({id: "zone", kind: 11, name: "세계 기후 여행", how: "생활 모습을 읽고 어떤 기후인지 고르고, 여행 가방에 꼭 필요한 물건 두 가지를 챙겨요. 80초예요.", keys: "1부터 6까지", levels: ["6학년 어떤 기후일까", "6학년 여행 가방 싸기"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#8fd9f2"); CLI.slice(0, 5).forEach((k, i) => box(c, 0, 45 - i * 11, 96, 11, k[1])); box(c, 32, 14, 34, 30, CORAL, 3); box(c, 42, 7, 14, 8, "#fff0", 3); box(c, 38, 24, 22, 4, "#ffd23f"); },
  start(A) { const pack = A.lv, R = many(6, i => [14 + (i % 2) * 168, 276 + (i / 2 | 0) * 50, 164, 46]), D = BOX.deck("cli", CLQ, q => q[0]); return work(A, {time: 80, bg: "#8fd9f2", num: true, spots: () => R, title: q => pack ? `${q.g}에 가져갈 것 두 가지는?` : "어떤 기후일까요?",
    make() { if (!pack) { const d = D.next(); return {d, k: d[0], m: `${d[0]} ${CLI[d[1]][0]}`, z: +d[1], init(q) { q.p = -1; }}; } const z = pick([0, 1, 3, 4, 5]), ok = shuf(BAG[z]).slice(0, 2), o = shuf([...ok, ...shuf(NOBAG[z].filter(s => !BAG[z].includes(s))).slice(0, 4)]), g = pick(TRIP[z]); return {z, ok, o, g, k: g + ok, m: `${g}: ${ok.join(", ")}`, init(q) { q.s = []; q.p = -1; }}; },
    tap(i, q, W) { if (!pack) { if (i === q.z) { D.ok(q.d); W.win(q.d[2]); } else { q.p = i; D.no(q.d); W.lose(`${CLI[q.z][0]}예요. ${q.d[2]}`); } return; } if (q.s.includes(i)) return; if (q.ok.includes(q.o[i])) { q.s.push(i); if (q.s.length === 2) W.win(BAGY[q.z]); else sfx.good(); } else { q.p = i; W.lose(`${josa(q.o[i], "은", "는")} 어울리지 않아요. ${BAGY[q.z]}`); } },
    draw(c, q, st, t, T) { const z = q.z, hide = !pack && st === "ask", K = hide ? "#d5dae3" : CLI[z][1]; box(c, 12, 84, 336, 184, hide ? "#eef3f8" : ["#c9f2c0", "#ffe9b8", "#dff3ff", "#dbe9f7", "#eef6ff", "#dcd2f2"][z], 4); if (hide) { [40, 160, 270].forEach((x, i) => cloud(c, x - 14 + Math.sin(T + i) * 6, 96 + i % 2 * 10, 1.1)); } else { disc(c, 306, 114, z < 2 ? 19 : 12, z < 2 ? "#ff9a3c" : "#ffe27a", 3); box(c, 14, 232, 332, 34, K); if (z === 0) [50, 120, 300].forEach(x => spr(c, "palm", x, 206, 62)); if (z === 1) { path2(c, [[14, 236], [90, 196], [170, 236]], "#e8b25e", 3); path2(c, [[180, 236], [260, 188], [346, 236]], "#e8b25e", 3); } if (z === 2) [50, 300].forEach(x => { box(c, x - 4, 204, 8, 30, "#96603a", 2); disc(c, x, 192, 22, "#5fae45", 3); }); if (z === 3) many(8, i => path2(c, [[30 + i * 42, 236], [46 + i * 42, 178 + i % 2 * 10], [62 + i * 42, 236]], "#2f7a5a", 3)); if (z === 4) { path2(c, [[30, 236], [80, 190], [124, 236]], "#fff", 3); path2(c, [[230, 236], [280, 176], [336, 236]], "#fff", 3); } if (z === 5) { path2(c, [[14, 236], [100, 150], [186, 236]], "#8a7aa8", 3); path2(c, [[170, 236], [262, 138], [346, 236]], "#8a7aa8", 3); path2(c, [[262, 138], [284, 162], [240, 162]], "#fff", 2.5); } }
      if (pack) { spr(c, "nut", 116, 214, 44); box(c, 170, 194, 78, 56, CORAL, 4); box(c, 192, 182, 34, 14, "#fff0", 4); q.s.forEach((s, i) => { box(c, 176, 202 + i * 22, 66, 20, "#fff", 2); fitTxt(c, q.o[s], 209, 213 + i * 22, 60, 13); }); txt(c, CLI[z][0], 180, 108, 22); } else { box(c, 30, 118, 300, 82, PAPER, 4); wrap(c, q.d[0], 180, 160, 280, 20); spr(c, "plane", 40 + (T * 30) % 280, 104, 26, {rot: 1.57}); }
      R.forEach((r, i) => { const s = pack ? q.o[i] : CLI[i][0], ok = st !== "ask" && (pack ? q.ok.includes(s) : i === z) || pack && q.s.includes(i); box(c, ...r, ok ? "#ffd23f" : st !== "ask" ? i === q.p ? "#ff8a80" : "#e4e0d6" : pack ? PAPER : CLI[i][1], 4); fitTxt(c, s, r[0] + 88, r[1] + 24, 130, 19); }); }}); }});

/* 6-2-1 세계 지형 여행 */
const FORM = [`알프스에서 눈 덮인 비탈을 이용해 스키장을 열어요
안데스산맥에서 계단처럼 밭을 일궈요
히말라야산맥에서 등산객의 길을 안내해요
스위스에서 여름이면 소를 높은 풀밭으로 데려가요
산비탈의 광산에서 구리를 캐요`, `나일강 둘레의 기름진 땅에서 농사를 지어요
메콩강 하류의 넓은 평야에서 벼를 길러요
라인강에서 배로 화물을 실어 날라요
강에서 배를 타고 물건을 파는 수상 시장이 열려요
이구아수강의 폭포를 보러 사람들이 찾아와요:이구아수 폭포는 하천에서 볼 수 있는 지형이에요
강물을 끌어와 논과 밭에 물을 대요`, `노르웨이의 피오르에서 배를 타고 절벽을 구경해요:피오르는 빙하가 깎은 골짜기에 바닷물이 들어온 해안이에요
큰 항구에서 컨테이너를 싣고 내려요
산호초가 있는 바다에서 물놀이를 즐겨요
갯벌에서 조개를 캐요
모래사장에서 해수욕을 해요
가까운 바다에서 물고기와 김을 길러요`];
game({id: "landform", kind: 11, name: "세계 지형 여행", how: "세계 여러 곳의 생활 모습을 읽고 산지, 하천, 해안 가운데 알맞은 곳으로 보내요. 틀리면 2초가 줄어요. 80초예요.", keys: "1 2 3", levels: ["6학년 산지·하천·해안의 생활"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#cfeefb"); path2(c, [[-6, 56], [26, 12], [60, 56]], "#8a7aa8", 2.5); path2(c, [[26, 12], [34, 23], [18, 23]], "#fff", 2); path2(c, [[44, 26], [54, 26], [74, 56], [46, 56]], "#5bc4f0", 2.5); box(c, 74, 44, 22, 12, "#2f8fd0"); },
  start: A => doors(A, {name: "form", sets: FORM, names: ["산지 지형", "하천 지형", "해안 지형"], bg: "#cfeefb", cols: ["#c9a7f5", "#8fd0ff", "#ffd98a"], title: "어떤 지형에서 볼 수 있을까요?", art: (c, i, x, y) => { if (i === 0) { path2(c, [[x - 30, y + 26], [x, y - 20], [x + 30, y + 26]], "#8a7aa8", 3); path2(c, [[x, y - 20], [x + 8, y - 8], [x - 8, y - 8]], "#fff", 2.5); } else if (i === 1) { box(c, x - 50, y - 30, 100, 62, "#a7dd8f"); path2(c, [[x - 10, y - 28], [x + 2, y - 28], [x + 26, y + 30], [x - 22, y + 30]], "#2f8fd0", 3); } else { box(c, x - 50, y - 30, 100, 62, "#ffe9b8"); path2(c, [[x - 6, y - 32], [x + 52, y - 32], [x + 52, y + 32], [x - 20, y + 32]], "#2f8fd0", 3); boat(c, x + 16, y, 22); } }})});

/* 6-2-2 땅콩 가게 사장님. 값에 따른 손님 수를 보고 가장 많이 남는 값을 정한다 */
game({id: "market", kind: 11, name: "땅콩 가게 사장님", how: "값마다 손님이 몇 명인지 살펴보고, 가장 많이 남을 값을 정해요. 여섯 날 장사를 해요. 돈의 단위는 ‘콩’이에요.", keys: "1부터 5까지", levels: ["6학년 값과 손님", "6학년 시장에서 경쟁하기"], fmt: v => v + "점", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#ffe0b0"); many(6, i => box(c, i * 16, 0, 16, 13, i % 2 ? "#fff" : CORAL)); box(c, 0, 13, 96, 3, INK); box(c, 14, 38, 68, 18, "#d99a52", 3); [30, 48, 66].forEach(x => spr(c, "nut", x, 29, 22)); },
  start(A) { const R = many(5, i => [16 + i * 66, 186, 64, 236]); return work(A, {rounds: 6, bg: "#ffe0b0", num: true, spots: () => R, title: q => "한 봉지를 얼마에 팔까요?", make(n) { for (;;) { const c0 = ri(1, 3), p0 = c0 + ri(1, 2), D = [], d0 = ri(20, 32), s = ri(4, 7); for (let i = 0; i < 5; i++) D.push(Math.max(1, d0 - s * i + ri(-1, 1))); if (D.some((d, i) => i && d >= D[i - 1])) continue; let ev = "", c1 = c0, D1 = D; if (A.lv && n % 3 !== 0) { const e = ri(0, 2); if (e === 0) { c1 = c0 + 1; ev = "소식! 재료값이 올라 한 봉지를 만드는 데 1콩이 더 들어요."; } else if (e === 1) { D1 = D.map((d, i) => i > 1 ? Math.max(0, d - 8) : d); ev = `소식! 옆 가게가 ${p0 + 1}콩에 팔아요. ${p0 + 2}콩부터는 손님이 8명씩 줄어요.`; } else { D1 = D.map(d => d + 5); ev = "소식! 축제가 열려요. 모든 값에서 손님이 5명씩 늘어요."; } } const G = D1.map((d, i) => (p0 + i - c1) * d), m = Math.max(...G); if (G.filter(g => g === m).length > 1 || G.indexOf(m) < 1 || G.indexOf(m) > 3 && Math.random() < .7) continue; return {c0, c1, p0, D, D1, G, b: G.indexOf(m), best: m, ev, k: G.join(), m: `남는 돈 = (값 - 만드는 돈) × 손님 수`, init(q) { q.p = -1; }}; } },
      tap(i, q, W) { q.p = i; const g = q.G[i], v = q.p0 + i; W.shot(clamp(Math.round(100 - (1 - g / q.best) * 160), 0, 100), i === q.b ? `(${v} - ${q.c1}) × ${q.D1[i]} = ${g}콩! 가장 많이 남는 값이에요.` : `${g}콩 남았어요. ${q.p0 + q.b}콩에 팔면 (${q.p0 + q.b} - ${q.c1}) × ${q.D1[q.b]} = ${q.best}콩!`); },
      draw(c, q, st, t) { box(c, 14, 82, 332, 62, PAPER, 4); spr(c, "nut", 40, 113, 38); wrap(c, q.ev || `한 봉지를 만드는 데 ${q.c0}콩이 들어요. 남는 돈이 가장 큰 값은?`, 200, 113, 262, 16); txt(c, `${q.ev ? `처음 만드는 돈 ${q.c0}콩, ` : ""}어제까지 조사한 손님 수`, 180, 163, 15); const e = st !== "ask", M = Math.max(...q.D, ...q.D1); q.D.forEach((d, i) => { const [x, y, w, h] = R[i], v = e ? q.D1[i] : d, H = 104 * v / M; box(c, x, y, w, h, e && i === q.b ? "#ffe884" : e && i === q.p ? "#ffc4bd" : "#fff8e7", 4); box(c, x + 14, y + 156 - H, w - 28, H, e && i === q.b ? "#25c9ba" : "#5b9bea", 2.5); txt(c, v + "명", x + w / 2, y + 146 - H, 15); box(c, x + 6, y + 164, w - 12, 30, INK); txt(c, q.p0 + i + "콩", x + w / 2, y + 180, 18, "#ffd23f"); if (e) txt(c, `+${q.G[i]}`, x + w / 2, y + 214, 17, i === q.b ? "#0f7a70" : INK); else txt(c, "누르기", x + w / 2, y + 214, 14, "#6b5f50"); }); }}); }});

/* 6-2-2 땅콩 무역항 */
const PROD = ["쌀", "생선", "과일", "옷", "배", "로봇"], TR = [`반도체:우리나라가 가장 많이 수출하는 물건 가운데 하나예요
자동차
큰 배(선박)
석유 제품:원유를 들여와 휘발유 같은 제품으로 만들어 수출해요
라면과 김:우리 음식이 외국에서 인기를 끌고 있어요
화장품
가전제품`, `원유:우리나라에서는 거의 나지 않아 들여와요
천연가스:우리나라에서는 거의 나지 않아 들여와요
철광석:제철소에서 쓸 철광석은 대부분 들여와요
커피 원두:우리나라는 기후가 맞지 않아 들여와요
바나나:더운 나라에서 주로 들여와요
밀:국내 생산이 적어 대부분 들여와요
카카오:열대 기후 지역에서 들여와요`];
game({id: "trade", kind: 11, name: "땅콩 무역항", how: "나라마다 하루에 만들 수 있는 양을 견주어 무엇을 사고팔지 정하고, 수출품과 수입품을 나눠요. 80초예요.", keys: "1 2 3", levels: ["6학년 서로 이로운 무역", "6학년 우리나라의 수출과 수입"], fmt: v => v + "개", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#a9e4f7"); box(c, 0, 40, 96, 16, "#2f8fd0"); path2(c, [[14, 34], [82, 34], [74, 48], [22, 48]], CORAL, 2.5); [[24, "#ffd23f"], [38, "#7ed67e"], [52, "#c9a7f5"]].forEach(([x, k]) => box(c, x, 22, 13, 12, k, 2)); box(c, 68, 16, 9, 18, "#fff", 2.5); },
  start(A) { if (A.lv) return doors(A, {name: "trade", sets: TR, names: ["수출을 많이 해요", "수입을 많이 해요"], bg: "#a9e4f7", cols: ["#ffd23f", "#8fd0ff"], title: "우리나라가 주로 하는 것은?", art: (c, i, x, y) => { boat(c, x + (i ? 16 : -10), y + 4, 34); line2(c, i ? [x - 14, y, x - 40, y] : [x + 24, y, x + 50, y], 5); path2(c, i ? [[x - 50, y], [x - 38, y - 9], [x - 38, y + 9]] : [[x + 60, y], [x + 48, y - 9], [x + 48, y + 9]], CORAL, 2.5); }});
    return work(A, {time: 80, bg: "#a9e4f7", num: true, spots: () => optR(3), title: q => q.t, make() { const [g, h] = shuf(PROD), a = ri(2, 4), b = a + ri(3, 6), d = ri(2, 4), e = d + ri(3, 6), flip = Math.random() < .5, me = flip ? [b, d] : [a, e], you = flip ? [a, e] : [b, d], ex = flip ? g : h, im = flip ? h : g, k = ri(0, 2), out = shuf(PROD.filter(p => p !== g && p !== h))[0]; const Q = k === 0 ? {t: "땅콩 나라가 수출하면 좋은 것은?", ...mix(ex, [im, "둘 다 안 팔기"])} : k === 1 ? {t: "땅콩 나라가 수입하면 좋은 것은?", ...mix(im, [ex, out])} : {t: "두 나라가 무역을 하는 까닭은?", ...mix("서로 잘 만드는 것이 달라서", ["만드는 양이 똑같아서", "배가 두 척 있어서"])}; return {g, h, me, you, ...Q, k: g + h + k + flip, m: Q.t.replace("것은?", "것") + " " + Q.o[Q.a], y: `땅콩 나라는 ${josa(ex, "을", "를")}, 꽃게 나라는 ${josa(im, "을", "를")} 더 많이 만들어요. 바꾸면 둘 다 이로워요.`, init(q) { q.p = -1; }}; }, tap(i, q, W) { if (i === q.a) W.win(q.y); else { q.p = i; W.lose(q.y); } },
      draw(c, q, st, t, T) { box(c, 12, 84, 336, 194, "#5bb8e6", 4); [[92, "땅콩 나라", "nut", q.me, "#ffe884"], [268, "꽃게 나라", "crab", q.you, "#ffc4bd"]].forEach(([x, n, s, v, k]) => { PE(c, x, 172, 76, 80, "#a7dd8f", 0, 4); spr(c, s, x, 118, 34); txt(c, n, x, 144, 17); [q.g, q.h].forEach((p, i) => { box(c, x - 58, 156 + i * 38, 116, 33, k, 2.5); fitTxt(c, `${p} ${v[i]}개`, x, 173 + i * 38, 106, 19); }); }); txt(c, "숫자는 하루에", 78, 262, 13, "#fff"); txt(c, "만드는 양이에요", 284, 262, 13, "#fff"); const p = st === "yes" ? Math.sin(t * 3) * 26 : 0; boat(c, 180 + p, 262 + Math.sin(T * 2) * 2, 30); optDraw(c, q, optR(3), st); }}); }});

/* 6-2-3 지속가능한 지구. 상황|왼쪽 선택|환경,경제,삶|오른쪽 선택|환경,경제,삶 */
const EARTH = `전기가 모자라요. 어떤 발전소를 지을까요?|석탄 발전소|-16,12,4|태양광과 풍력|10,-6,4
숲에 큰 공장을 짓자고 해요.|숲을 없애고 짓는다|-18,14,2|빈 공장 터에 짓는다|-3,7,3
플라스틱 쓰레기가 바다로 흘러가요.|일회용품을 줄인다|12,-4,3|그대로 둔다|-15,3,-4
이웃 나라에 가뭄이 들어 식량이 모자라요.|식량과 기술을 나눈다|2,-6,12|모른 척한다|0,2,-14
옷 공장에서 어린이가 일하고 있대요.|공정 무역 옷을 산다|2,-4,13|싼 옷을 많이 산다|-9,6,-13
도시의 공기가 나빠졌어요.|대중교통을 늘린다|12,-6,7|도로만 더 넓힌다|-12,6,-3
전쟁을 피해 온 사람들이 도움을 청해요.|머물 곳과 학교를 마련한다|0,-6,13|돌려보낸다|0,2,-14
물고기가 점점 줄어들어요.|잡는 양을 정한다|13,-5,4|더 큰 그물을 쓴다|-15,9,-4
음식물 쓰레기가 너무 많아요.|먹을 만큼만 사고 나눈다|9,3,6|많이 사서 버린다|-12,4,-4
집마다 에너지를 많이 써요.|단열을 하고 절약한다|10,4,2|마음껏 쓴다|-12,3,2
학교가 없는 마을이 있어요.|학교를 짓도록 돕는다|0,-4,14|일터만 짓는다|-6,9,-6
일자리가 부족해요.|친환경 일자리를 만든다|6,8,8|자원을 마구 캐는 일터를 연다|-15,13,2
가게마다 비닐봉지를 나눠 줘요.|장바구니를 쓴다|9,-1,2|비닐을 계속 준다|-11,2,0
나라끼리 다툼이 생겼어요.|대화로 풀고 힘을 합친다|3,5,12|무기를 더 산다|-6,-10,-12
관광객이 늘어 섬이 몸살을 앓아요.|하루 방문 인원을 정한다|11,-3,5|호텔을 끝없이 짓는다|-16,11,-3
병에 걸려도 약을 못 사는 나라가 있어요.|백신과 약을 함께 나눈다|0,-5,14|돈 있는 나라만 쓴다|0,4,-14`.split("\n").map(r => { const p = r.split("|"), v = s => s.split(",").map(Number); return {q: p[0], o: [[p[1], v(p[2])], [p[3], v(p[4])]]}; }), MET = [["환경", "#5fae45"], ["경제", "#f0a030"], ["사람들의 삶", "#e2557f"]];
game({id: "earth", kind: 11, name: "지속가능한 지구", how: "열두 번의 선택으로 환경, 경제, 사람들의 삶을 고르게 지켜요. 하나라도 바닥나면 끝나요. 가장 낮은 막대가 높을수록 점수가 높아요.", keys: "왼쪽·오른쪽 방향키", levels: ["6학년 지구촌 문제 해결하기"], fmt: v => v + "점", size: () => [360, 500],
  icon(c) { box(c, 0, 0, 96, 56, "#26438a"); disc(c, 48, 28, 21, "#5bc4f0", 2.5); c.save(); c.beginPath(); c.arc(48, 28, 19, 0, 7); c.clip(); [[32, 12, 16, 14], [36, 30, 10, 18], [54, 16, 16, 14], [56, 36, 12, 8]].forEach(r => box(c, ...r, "#7ed67e")); c.restore(); spr(c, "heart", 80, 14, 18); },
  start(A) { const N = 12, L = shuf(EARTH).slice(0, N).map(q => ({q: q.q, o: Math.random() < .5 ? q.o : [q.o[1], q.o[0]]})), V = [45, 45, 45], S = [45, 45, 45], miss = []; let i = 0, t = 0, T = 0, last = null, done = false; A.stat = {ok: 0, no: 0, miss}; const score = () => Math.round(Math.min(...V) * .7 + (V[0] + V[1] + V[2]) / 3 * .3), show = () => A.hud(`${Math.min(N, i + 1)} / ${N}`, score() + "점"); show(); const R = k => [14 + k * 168, 330, 164, 112];
    const go = k => { if (done || last && t < .9) return; if (last) { last = null; if (++i >= N || V.some(v => v <= 0)) { done = true; const m = V.indexOf(Math.min(...V)); A.end(V.some(v => v <= 0) ? Math.round(score() * i / N) : score(), V.some(v => v <= 0) ? `${josa(MET[m][0], "이", "가")} 바닥났어요. 셋을 고르게 살펴요.` : `환경 ${V[0]}, 경제 ${V[1]}, 사람들의 삶 ${V[2]}`); return; } show(); return; } if (k !== 0 && k !== 1) return; const e = L[i].o[k][1], w = L[i].o[1 - k][1], sum = a => a[0] + a[1] + a[2]; e.forEach((d, j) => V[j] = clamp(V[j] + d, 0, 100)); last = {k, e}; t = 0; if (sum(e) >= sum(w)) { A.stat.ok++; sfx.good(); } else { A.stat.no++; miss.push(L[i].q); sfx.bad(); fx.shake(4); } show(); };
    return {update(dt) { t += dt; T += dt; V.forEach((v, j) => S[j] += (v - S[j]) * Math.min(1, dt * 5)); if (last && t > 3) go(); },
      draw(c) { box(c, 0, 0, 360, 500, "#26438a"); many(20, k => box(c, 12 + k * 53 % 340, 130 + k * 37 % 80, 2.5, 2.5, "#fff")); MET.forEach(([n, k], j) => { const y = 14 + j * 34; box(c, 12, y, 96, 28, PAPER, 3); fitTxt(c, n, 60, y + 15, 86, 15); box(c, 112, y, 236, 28, "#16294f", 3); box(c, 115, y + 3, 230 * S[j] / 100, 22, S[j] < 20 ? "#ff5a4e" : k); txt(c, String(V[j]), 326, y + 15, 15, "#fff"); if (last && last.e[j]) txt(c, (last.e[j] > 0 ? "▲" : "▼") + Math.abs(last.e[j]), 278, y + 15, 15, last.e[j] > 0 ? "#fff" : "#ffd23f"); });
        const f = V[0] / 100; disc(c, 180, 182, 56, f > .35 ? "#5bc4f0" : "#a9a4b5", 4); c.save(); c.beginPath(); c.arc(180, 182, 53, 0, 7); c.clip(); const X = (T * 12) % 130; [-130, 0, 130].forEach(o => [[128, 144, 44, 34], [146, 188, 26, 44], [200, 152, 42, 34], [208, 200, 30, 20]].forEach(r => box(c, r[0] + X + o, r[1], r[2], r[3], f > .6 ? "#7ed67e" : f > .35 ? "#b9c86a" : "#b08a5c"))); c.restore(); if (V[2] > 60) spr(c, "heart", 250, 142, 26); if (V[1] > 60) spr(c, "gem", 110, 142, 26);
        if (done) return; box(c, 14, 250, 332, 70, PAPER, 4); wrap(c, L[i].q, 180, 286, 312, 19); L[i].o.forEach(([s], k) => { const r = R(k), me = last && last.k === k; box(c, ...r, me ? "#ffd23f" : last ? "#8f9bc0" : k ? "#8fd0ff" : "#ffb199", 4); wrap(c, s, r[0] + 82, r[1] + 56, 142, 19); }); txt(c, last ? "누르면 다음으로 가요" : "어떻게 할까요?", 180, 466, 17, "#fff"); },
      down(x, y) { go([0, 1].findIndex(k => inBox(R(k), x, y))); }, key(k) { if (k === "ArrowLeft" || k === "Digit1") go(0); else if (k === "ArrowRight" || k === "Digit2") go(1); else if (k === "Space" && last) go(); }}; }});
}
