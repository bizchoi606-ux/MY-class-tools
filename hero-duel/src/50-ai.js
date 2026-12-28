/* ============ 컴퓨터 상대 ============ */
const LEVELS = [{ n: "연습", d: "상대가 가만히 서 있어요" }, { n: "쉬움", d: "처음 해 보는 친구에게" }, { n: "보통", d: "막기를 써야 이겨요" }, { n: "어려움", d: "빈틈을 놓치지 않아요" }];
const AIP = [null, { re: 34, gd: 0.12, ag: 0.45, sk: 0.25, cb: 0.4 }, { re: 19, gd: 0.42, ag: 0.7, sk: 0.5, cb: 0.75 }, { re: 9, gd: 0.74, ag: 0.88, sk: 0.75, cb: 1 }];
function think(f, lv) {
  const P0 = G.quest ? questAI() : AIP[lv], e = foe(f), a = f.ai || (f.ai = { t: 40, m: "wait" }), i = f.in; i.l = i.r = i.u = i.d = 0; if (!P0) return;
  const dx = Math.abs(e.x - f.x), to = e.x > f.x ? "r" : "l", away = to === "r" ? "l" : "r";
  if (f.id === "ag" && G.quest) learnMove(f, e, a);
  if (e.at && e.st === 2 && dx < 2.3 && Math.random() < P0.gd) { a.m = "guard"; a.t = 26; }
  if (e.sk && e.sk.n === 3 && e.sk.t === 6 && Math.random() < P0.gd) { a.m = "guard"; a.t = 40; }
  if (a.m !== "guard" && fx.some(o => o.h && Math.abs(o.x - f.x) < 2.2 && Math.sign(o.vx) === Math.sign(f.x - o.x)) && a.fx !== G.t >> 5) { a.fx = G.t >> 5; if (Math.random() < P0.gd) { a.m = Math.random() < 0.6 ? "guard" : "jump"; a.t = 20; } }
  if (--a.t <= 0) {
    a.t = P0.re * rnd(0.7, 1.4) | 0; const r = Math.random();
    if (e.state === "down" || e.inv > 10) a.m = r < 0.5 ? "wait" : "back";
    else if (f.sp >= 100 && r < P0.sk) { press(f, "ult"); a.m = "wait"; a.t = 30; }
    else if (r < P0.sk) { const S = SKILL[f.id], o = ["s1", "s2", "s3"].filter((k, i) => S[i].any ? f.hp < 82 || f.pow <= 0 && dx > 2 : dx > 2.7 ? S[i].far : S[i].near).sort(() => Math.random() - 0.5), k = o.find(k => f.cd[+k[1] - 1] <= 0); if (k) { press(f, k); a.m = "wait"; a.t = 24; } else a.m = "go"; }
    else a.m = dx < 1.7 ? (Math.random() < P0.ag ? "hit" : pick(["guard", "back", "wait"])) : Math.random() < P0.ag ? "go" : pick(["wait", "back", "hop"]);
    if (a.m === "go" && dx > 3.4 && lv > 1 && Math.random() < 0.4) tapDir(f, to === "r" ? 1 : -1), tapDir(f, to === "r" ? 1 : -1);
  }
  if (a.m === "go") { i[to] = 1; if (dx < 1.4) { a.m = "hit"; a.t = P0.re; } } else if (a.m === "back") i[away] = 1; else if (a.m === "guard") i.d = 1; else if (a.m === "jump" || a.m === "hop") { i.u = grounded(f) ? 1 : 0; if (a.m === "hop") i[to] = 1; if (!grounded(f) && f.vy < 0.02 && dx < 1.8) press(f, pick(["lp", "hp", "lk", "hk"]), 1); }
  else if (a.m === "hit") { if (dx > 1.5) i[to] = 1; if (f.state !== "atk") { if (!f.buf) press(f, Math.random() < 0.68 ? pick(["lp", "lp", "lk"]) : pick(["hp", "hk", "sw"]), 1); } else if (f.at.hit && f.st === f.at.m.s + 3 && Math.random() < P0.cb) press(f, f.at.n < 1 ? pick(["lp", "lk"]) : pick(["hp", "hp", "hk", "sw"]), 1); }
}
