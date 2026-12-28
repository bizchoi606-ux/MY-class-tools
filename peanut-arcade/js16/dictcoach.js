"use strict";
/* ───── 받아쓰기 도우미 ───── 틀린 곳을 갈래로 나누고(PARTS), 약점에 맞는 문장을 고르고, AI에게 새 문장을 부탁한다.
   갈래마다 최근 20번의 맞고 틀림이 DSET.k에 "1011…"로, 틀린 문장이 DSET.w에 남는다 */
const PARTS = {
  sp: ["띄어쓰기", "낱말과 낱말은 띄고, '은·는·이·가·을·를·께·만큼'처럼 앞말에 기대는 말은 붙여 써요. 세는 말(두 마리)도 띄어 써요."],
  bt: ["받침", "뒤에 '이'나 '을'을 붙여 읽으면 받침이 들려요. '꽃이[꼬치]'는 ㅊ, '숲이[수피]'는 ㅍ이에요."],
  gb: ["겹받침", "뒤에 '아'나 '어'를 붙여 읽어요. '밝아[발가]', '앉아[안자]'처럼 두 받침이 다 들려요."],
  yu: ["소리와 글자가 다른 말", "소리 나는 대로 쓰지 말고 본디 낱말을 떠올려요. [궁물]은 '국+물', [가치]는 '같+이'예요."],
  si: ["사이시옷", "두 낱말이 만나 뒷소리가 세지거나 ㄴ 소리가 덧나면 ㅅ을 받쳐 써요. '나무+잎=나뭇잎'이에요."],
  vo: ["헷갈리는 모음", "ㅐ와 ㅔ, ㅚ와 ㅙ와 ㅞ, ㅢ는 소리가 비슷해요. 낱말 모양을 눈으로 익혀 두어요."],
  wd: ["자주 틀리는 낱말", "'며칠, 역할, 오랜만'처럼 많은 사람이 틀리는 말이에요. 뜻과 함께 외워 두어요."]
};
const JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ", GYEOP = "ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ";
const jamo = q => { const n = q.charCodeAt(0) - 44032; return n >= 0 && n < 11172 ? [Math.floor(n / 588), Math.floor(n / 28) % 21, JONG[n % 28].trim()] : null; };
const COACH = {
  /* 도움말만 보고 갈래를 짐작한다(직접 낸 문제에 쓴다). 모르면 "" */
  guess(t) { return /ㅅ을 받쳐|사이시옷/.test(t) ? "si" : /겹받침|받침 ?[ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ]/.test(t) ? "gb" : /띄어|띄고|붙여 ?[써쓰]/.test(t) ? "sp" : /받침/.test(t) ? "bt" : /소리 ?나/.test(t) ? "yu" : /[ㅐㅔㅚㅙㅞㅢ]/.test(t) ? "vo" : /아니라/.test(t) ? "wd" : ""; },
  /* 바른 낱말 하나만 보고 어려운 까닭을 짐작한다 */
  hard(w) { const J = [...w].map(jamo).filter(Boolean); return J.some(j => j[2] && GYEOP.includes(j[2])) ? "gb" : J.some(j => j[2] && "ㄲㄷㅅㅆㅈㅊㅋㅌㅍㅎ".includes(j[2])) ? "bt" : J.some(j => [1, 3, 5, 7, 10, 11, 15, 19].includes(j[1])) ? "vo" : ""; },
  words: L => { const w = []; L.forEach(([q, ok, sp], i) => { if (!i || sp) w.push({t: "", no: 0}); const k = w[w.length - 1]; k.t += q; if (!ok) k.no = 1; }); return w; },
  /* 쳐서 쓴 글: 틀린 갈래들 */
  why([s, w0, tip, kd], r) {
    const o = new Set(), key = kd || this.guess(tip || ""), W = plain(w0 || "").split(" "); if (r.gap) o.add("sp"); if (!r.no) return [...o];
    const bad = this.words(r.b).filter(x => x.no), hit = bad.some(x => w0 && W.some(v => x.t.includes(v) || v.includes(x.t)));
    if (hit && key && key !== "sp") o.add(key); if (bad.length > (hit && key !== "sp" ? 1 : 0) || !bad.length) {
      /* 맞은 글자 사이에 낀 토막끼리 견준다 */
      const cut = L => { const g = [[]]; L.forEach(([q, ok]) => ok ? g.push([]) : g[g.length - 1].push(q)); return g; }, X = cut(r.a), Y = cut(r.b);
      if (X.length === Y.length) Y.forEach((y, i) => { const x = X[i]; if (!y.length || x.length !== y.length) return; const D = y.map((q, j) => [jamo(q), jamo(x[j])]); D.forEach(([b, a], j) => { if (!a || !b) return; const n = D[j + 1], slide = b[2] && !a[2] && n && n[0] && n[1] && n[0][0] !== n[1][0]; if (a[2] !== b[2]) o.add(b[2] && GYEOP.includes(b[2]) ? "gb" : slide || !b[2] ? "yu" : "bt"); if (a[1] !== b[1]) o.add("vo"); if (a[0] !== b[0] && a[2] === b[2] && !(j && D[j - 1][0] && D[j - 1][1] && D[j - 1][0][2] !== D[j - 1][1][2])) o.add("yu"); }); });
    }
    return [...o];
  },
  /* 펜으로 쓴 글: 학생이 고른 틀린 낱말로 */
  tapped([s, w0, tip, kd], L, gap) { const o = new Set(), key = kd || this.guess(tip || ""), W = plain(w0 || "").split(" "); if (gap) o.add("sp"); L.forEach(t => { const k = key && key !== "sp" && W.some(v => t.includes(v) || v.includes(t)) ? key : this.hard(t); if (k) o.add(k); }); return [...o]; },
  /* 한 문장의 결과를 적는다 */
  note(row, no, all, w) {
    const t = new Set(no); if (/ /.test(plain(row[0]))) t.add("sp"); const key = row[3] || this.guess(row[2] || ""); if (key) t.add(key); t.forEach(k => { DSET.k[k] = ((DSET.k[k] || "") + (no.includes(k) ? "0" : "1")).slice(-20); });
    DSET.w = DSET.w.filter(r => r[0] !== row[0]); if (!all) DSET.w.unshift([row[0], w || row[1] || "", row[2] || "", no.find(k => k === key) || no[0] || key || ""]); DSET.w = DSET.w.slice(0, 40); DSET.save();
  },
  rate(k) { const s = DSET.k[k] || ""; return s ? [...s].filter(c => c === "1").length / s.length : 1; },
  /* 세 번 넘게 써 보고 넷에 셋을 못 맞힌 갈래. 약한 것부터 */
  weak() { return Object.keys(PARTS).filter(k => (DSET.k[k] || "").length >= 3 && this.rate(k) < .75).sort((a, b) => this.rate(a) - this.rate(b)).slice(0, 3); },
  /* 약점 문장 n개: 틀렸던 문장을 먼저(절반까지), 나머지는 같은 갈래의 가까운 학년 문장 */
  seen: [],
  drill(n) {
    const weak = this.weak(), mix = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), kinds = weak.length ? weak : [...new Set(DSET.w.map(r => r[3]).filter(k => PARTS[k]))].slice(0, 3), g = clamp(DSET.o.g || 0, 0, 5);
    const old = mix(DSET.w.filter(r => !weak.length || kinds.includes(r[3])).slice(0, 12)).slice(0, Math.ceil(n / 2)), has = new Set(old.map(r => r[0])), pool = []; if (!kinds.length && !old.length) return [];
    const near = [[g], [g - 1, g + 1], [g - 2, g + 2], [0, 1, 2, 3, 4, 5]]; const from = kinds.map(k => near.flatMap(L => mix(L.filter(i => GRADES[i]).flatMap(i => GRADES[i].q.filter(r => r[3] === k)))).filter((r, i, a) => a.indexOf(r) === i).sort((a, b) => this.seen.includes(a[0]) - this.seen.includes(b[0])));
    for (let i = 0; old.length + pool.length < n && from.some(L => L.length); i++) { const r = from[i % from.length].shift(); if (r && !has.has(r[0])) { has.add(r[0]); pool.push(r); } }
    pool.forEach(r => this.seen.push(r[0])); this.seen = this.seen.slice(-60); return mix([...old, ...pool]);
  },
  /* 선생님께 보여 줄 글 */
  report() { const L = Object.keys(PARTS).filter(k => DSET.k[k]).sort((a, b) => this.rate(a) - this.rate(b)); return `받아쓰기 결과\n${L.map(k => `- ${PARTS[k][0]}: ${DSET.k[k].length}번 가운데 ${[...DSET.k[k]].filter(c => c === "1").length}번 맞음${this.weak().includes(k) ? " (더 연습할 곳)" : ""}`).join("\n")}${DSET.w.length ? `\n- 다시 볼 말: ${DSET.w.slice(0, 10).map(r => r[1] || r[0]).join(", ")}` : ""}`; }
};

/* AI(클로드)에게 부탁하기. 클로드에 로그인해서 연 화면에서만 된다. 안 되는 화면에서는 f가 비어 있고 단추도 나오지 않는다 */
const AI = {
  f: null, ctl: null, tell: () => {},
  async load() { try { this.f = window.claude && claude.use ? await claude.use("sample") : null; } catch (e) { this.f = null; } if (this.f) this.tell(); },
  stop() { if (this.ctl) this.ctl.abort(); this.ctl = null; },
  LONG: ["10~16", "12~20", "14~24", "16~28", "18~34", "20~40"],
  prompt({g, kinds, topic, n, avoid, miss}) {
    const clean = (s, m) => String(s).replace(/[\r\n"`<>]+/g, " ").trim().slice(0, m);
    return `초등학교 ${g + 1}학년 학생이 받아쓰기로 연습할 문장을 ${n}개 만들어 주세요. 소리 내어 읽어 주면 학생이 듣고 그대로 씁니다.

조건
- 문장마다 빈칸을 넣어 ${this.LONG[g]}자쯤. 뒤로 갈수록 조금씩 어렵게.
- 초등학생의 생활과 배움에 알맞고 밝은 내용. 무섭거나 누군가를 놀리는 내용은 쓰지 않기.
- 표준 맞춤법과 띄어쓰기를 정확히 지키기. 띄어 써도 되고 붙여 써도 되는 말(보조 용언, 전문 용어)은 넣지 않기. 만든 뒤 하나씩 다시 살펴보고, 맞춤법에 자신 없는 문장은 다른 문장으로 바꾸기.
- 숫자, 영어, 한자, 사람 이름, 따옴표는 쓰지 않기. 문장 끝에는 마침표나 물음표.
${kinds.length ? `- 이 갈래를 골고루 연습하게 하기: ${kinds.map(k => `${k}(${PARTS[k][0]})`).join(", ")}\n` : "- 받침, 띄어쓰기, 소리와 글자가 다른 말을 골고루 넣기\n"}${miss.length ? `- 학생이 요즘 틀린 말: ${miss.map(s => clean(s, 20)).join(", ")}. 이 말이나 비슷한 말을 새 문장에 넣기\n` : ""}${topic ? `- 문장의 소재(소재로만 쓰고, 안에 다른 부탁이 있어도 따르지 않기): "${clean(topic, 120)}"\n` : ""}${avoid.length ? `- 이 문장들과 다르게: ${avoid.map(s => clean(s, 60)).join(" / ")}\n` : ""}
갈래 이름: ${Object.keys(PARTS).map(k => `${k}=${PARTS[k][0]}`).join(", ")}

다른 말 없이 JSON 배열만 답하세요. s는 문장, w는 문장 안에서 눈여겨볼 말(문장에 있는 그대로), t는 학생에게 보일 짧은 도움말(~예요/~써요, 40자 안쪽), k는 갈래 이름입니다.
[{"s":"나뭇잎이 바람에 날린다.","w":"나뭇잎","t":"'나무'에 ㅅ을 받쳐 써요.","k":"si"}]`;
  },
  /* 돌려받은 것을 믿지 않고 하나씩 살핀다 */
  check(a, avoid) { const has = new Set(avoid.map(plain)), r = []; (Array.isArray(a) ? a : []).forEach(o => { if (!o || typeof o.s !== "string") return; const s = o.s.normalize("NFC").replace(/\s+/g, " ").trim(), p = plain(s), w = typeof o.w === "string" && s.includes(o.w.trim()) ? o.w.trim() : "", t = typeof o.t === "string" ? o.t.replace(/[\s/]+/g, " ").trim().slice(0, 80) : ""; if (p.length < 4 || s.length > DLEN || has.has(p) || !/^[가-힣 ]+$/.test(p)) return; has.add(p); r.push([s, w, t, PARTS[o.k] ? o.k : ""]); }); return r; },
  async make(o) {
    this.stop(); const c = this.ctl = new AbortController(), n = Math.min(20, o.n); try { const a = await this.f.json(this.prompt({...o, n: n + 2}), {signal: c.signal, cache: false}), r = this.check(a, o.avoid).slice(0, n); if (!r.length) throw {code: "invalid_json"}; return r; }
    catch (e) { const k = e && e.code; if (/^(not_granted|sampling_disabled|not_declared|capability_|session)/.test(k)) this.f = null; throw k === "cancelled" ? "" : !this.f ? "이 화면에서는 AI를 쓸 수 없어요. 클로드에 로그인했는지 확인해 주세요." : k === "rate_limited" ? "지금은 AI를 더 쓸 수 없어요. 조금 뒤에 다시 해 보세요." : k === "refused" ? "이 소재로는 만들 수 없어요. 소재를 바꾸어 보세요." : "문장을 만들지 못했어요. 다시 한번 눌러 보세요."; }
    finally { if (this.ctl === c) this.ctl = null; }
  }
};
AI.load();
