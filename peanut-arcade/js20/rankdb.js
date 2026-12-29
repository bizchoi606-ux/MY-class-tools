"use strict";
/* ───── 반 순위: 저장소와 셈 ─────
   학생 화면(rank.js)과 순위판(board.js)이 함께 쓴다. core.js 없이도 돌아야 한다.
   c/반코드: i 반 정보 {n 이름, nick 별명 허용, pick 도전 게임}, m 번호별 별명, w/주/게임/번호 {v 최고, f 첫 기록, t}, b/게임/번호 {v, t} 전체 최고
   s/반코드/번호: 학생 비밀번호 (아무도 읽지 못함), a/반코드: 선생님 확인용 (아무도 읽지 못함)
   쓸 때는 s(학생)나 a(선생님)를 같은 요청에 함께 보내야 규칙을 지나간다. */
const RDB = (() => {
  const host = location.hostname, home = /(^|\.)github\.io$/.test(host) || host === "localhost" || host === "127.0.0.1", on = home && /^https?:\/\//.test(RANK_DB), TS = {".sv": "timestamp"};
  async function call(path, opt = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(`${RANK_DB}/${path}.json${opt.method ? "?print=silent" : ""}`, {...opt, signal: c.signal, cache: "no-store"}); if (r.status === 401 || r.status === 403) { const e = new Error("denied"); e.denied = true; throw e; } if (!r.ok) throw new Error("status " + r.status); return opt.method ? null : await r.json(); } finally { clearTimeout(t); }
  }
  const get = p => call(p), patch = o => call("", {method: "PATCH", body: JSON.stringify(o)});
  /* 월요일에 시작하는 주. 한국 시각 */
  const week = (back = 0) => { const d = new Date(Date.now() + 324e5 - back * 6048e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
  const span = () => { const a = new Date(week() + "T00:00:00Z"), z = new Date(+a + 5184e5), s = d => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; return `${s(a)}~${s(z)}`; };
  /* 번호만 있는 묶음은 배열로 오기도 한다 */
  const ents = o => o && typeof o === "object" ? Object.entries(o).filter(([, v]) => v != null) : [];
  /* 기록 이름 "town:0" → 게임 정보. 모르는 것은 null */
  const info = slot => {
    const [id, l] = String(slot).split(":"), g = Object.hasOwn(CATALOG, id) ? CATALOG[id] : null; if (!g) return null; const [name, site, kind, unit, div, dec, low, lv, rk] = g; let i = -1;
    if (lv) { if (!l || !l.startsWith(rk)) return null; i = +l.slice(rk.length); if (!Number.isInteger(i) || !lv[i]) return null; } else if (l != null) return null;
    return {id, slot, name, site, kind, low: !!low, lv: i, label: i < 0 ? "" : lv[i], fmt: v => (div > 1 || dec ? (v / div).toFixed(dec) : unit === "원" ? Math.round(v).toLocaleString("ko-KR") : String(Math.round(v * 100) / 100)) + unit, href: `${site ? "study" : "index"}.html#${id}${i < 0 ? "" : "@" + i}`};
  };
  const better = (g, a, b) => g.low ? a < b : a > b;
  /* 순위. 같은 기록은 같은 등수 */
  const stand = (o, g) => { const L = ents(o).map(([n, x]) => ({n: +n, v: x.v, f: x.f, t: +x.t || 0})).filter(x => x.n > 0 && x.n <= 40 && typeof x.v === "number" && isFinite(x.v)).sort((a, b) => a.v === b.v ? a.t - b.t : better(g, a.v, b.v) ? -1 : 1); L.forEach((x, i) => { x.r = i && L[i - 1].v === x.v ? L[i - 1].r : i + 1; }); return L; };
  /* 기록이 있는 게임들. 많이 한 순서 */
  const lists = o => ents(o).map(([s, x]) => { const g = info(s); return g && {g, l: stand(x, g)}; }).filter(x => x && x.l.length).sort((a, b) => b.l.length - a.l.length || (a.g.name < b.g.name ? -1 : 1));
  /* 쑥쑥 오른 사람: 지난주 최고(없으면 이번 주 첫 기록)보다 얼마나 좋아졌나 */
  const grow = (W, P) => { const B = {}; lists(W).forEach(({g, l}) => { const old = new Map(stand((P || {})[g.slot], g).map(x => [x.n, x.v])); l.forEach(x => { const a = old.has(x.n) ? old.get(x.n) : x.f; if (typeof a !== "number" || !better(g, x.v, a)) return; const r = g.low ? (a + 1) / (x.v + 1) : (x.v + 1) / (a + 1); if (!B[x.n] || B[x.n].r < r) B[x.n] = {n: x.n, g, a, v: x.v, r}; }); }); return Object.values(B).sort((a, b) => b.r - a.r); };
  /* 도전왕: 이번 주에 해 본 게임의 가짓수 */
  const busy = W => { const B = {}; lists(W).forEach(({l}) => l.forEach(x => B[x.n] = (B[x.n] || 0) + 1)); return Object.entries(B).map(([n, k]) => ({n: +n, k})).filter(x => x.k > 1).sort((a, b) => b.k - a.k || a.n - b.n); };
  const nick = (M, n) => { const x = M && M[n]; return x && typeof x.n === "string" ? x.n : ""; }, who = (M, n) => `${n}번${nick(M, n) ? " " + nick(M, n) : ""}`;
  const okCode = s => /^[A-HJ-NP-Z2-9]{6}$/.test(s), slotOk = s => !!info(s);
  return {on, home, TS, get, patch, week, span, ents, info, better, stand, lists, grow, busy, nick, who, okCode, slotOk};
})();
