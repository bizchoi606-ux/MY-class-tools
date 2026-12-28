"use strict";
/* ───── 영어: 알파벳 스도쿠, 소리 낚시 ───── */
/* n×n 스도쿠. 한 칸 묶음은 가로 bw × 세로 bh. 빈칸을 뚫어도 답은 하나뿐이다 */
function abcBoard(n, bw, bh, blanks) {
  const base = many(n, r => many(n, k => (r % bh * bw + (r / bh | 0) + k) % n)), rows = shuf(many(n / bh, b => b)).flatMap(b => shuf(many(bh, i => b * bh + i))), cols = shuf(many(n / bw, b => b)).flatMap(b => shuf(many(bw, i => b * bw + i))), mp = shuf(many(n, i => i)), S = rows.flatMap(r => cols.map(k => mp[base[r][k]])), B = [...S];
  const can = (B, i, v) => { const r = i / n | 0, k = i % n; for (let j = 0; j < n; j++) if (B[r * n + j] === v || B[j * n + k] === v || B[((r / bh | 0) * bh + (j / bw | 0)) * n + (k / bw | 0) * bw + j % bw] === v) return false; return true; };
  const count = B => { let b = -1, o = null; for (let i = 0; i < n * n; i++) if (B[i] < 0) { const l = many(n, v => v).filter(v => can(B, i, v)); if (!o || l.length < o.length) { o = l; b = i; } } if (b < 0) return 1; let c = 0; for (const v of o) { B[b] = v; c += count(B); B[b] = -1; if (c > 1) break; } return c; };
  let left = blanks; for (const i of shuf(many(n * n, i => i))) { if (!left) break; const v = B[i]; B[i] = -1; if (count([...B]) === 1) left--; else B[i] = v; } return {S, B};
}
const ABCS = ["ABCDEF", "GHIJKL", "MNOPQR", "STUVWX", "ABDEGH", "QRSTUY", "FGIJLT", "BDPQGR"];
game({id: "abcdoku", kind: 8, name: "알파벳 스도쿠", how: "가로줄, 세로줄, 굵은 네모에 알파벳이 한 번씩만 들어가게 채워요. 칸을 누르고 아래 글자를 눌러요. 틀리면 2초가 줄어요. 150초예요.", keys: "방향키와 스페이스, 글자는 알파벳 키", levels: ["3학년 4×4 대문자", "4학년 4×4 대문자·소문자 짝", "도전 6×6"], fmt: v => v + "칸", size: workSize,
  icon(c) { box(c, 0, 0, 96, 56, "#8fd9f2"); ["A", "B", "", "a"].forEach((s, i) => { box(c, 24 + i % 2 * 24, 5 + (i >> 1) * 24, 24, 24, s ? "#fff" : "#ffd23f", 2.5); txt(c, s || "?", 36 + i % 2 * 24, 18 + (i >> 1) * 24, 15); }); },
  start(A) {
    const n = A.lv === 2 ? 6 : 4, bw = A.lv === 2 ? 3 : 2, bh = 2, Z = 264 / n, X0 = 48, Y0 = 92, cell = i => [X0 + i % n * Z, Y0 + (i / n | 0) * Z, Z, Z], pw = 336 / n, pal = i => [12 + i * pw, 372, pw - 6, 60];
    const G = work(A, {time: 150, u: "칸", bg: "#8fd9f2", title: () => A.lv === 1 ? "대문자의 짝이 되는 소문자를 채워요" : "줄마다, 네모마다 한 번씩만 들어가요", spots: () => [...many(n * n, cell), ...many(n, pal)], btns: () => [],
      make(k) { const L = shuf([...pick(ABCS)]).slice(0, n).sort(), {S, B} = abcBoard(n, bw, bh, n === 6 ? 16 : k < 12 ? 7 : 9); return {L, S, B, k: L.join("") + S.join(""), m: `${L.join(" ")} 스도쿠`, init(q) { q.R = [...B]; q.c = q.R.indexOf(-1); q.x = -1; }}; },
      tap(i, q, W) { if (i < n * n) { if (q.R[i] < 0) { q.c = i; sfx.tap(); } return; } put(i - n * n, q, W); },
      draw(c, q, st) { G.q = q; box(c, X0 - 4, Y0 - 4, 272, 272, INK); many(n * n, i => { const [x, y, w] = cell(i), v = q.R[i], own = q.B[i] < 0, sm = A.lv === 1 && own; const same = q.c >= 0 && st === "ask" && ((i / n | 0) === (q.c / n | 0) || i % n === q.c % n); box(c, x + 1, y + 1, w - 2, w - 2, i === q.c && st === "ask" ? "#ffd23f" : v < 0 ? same ? "#fff0b8" : "#fff" : own ? "#d9f7c9" : "#e9e2f5"); if (v >= 0) txt(c, sm ? q.L[v].toLowerCase() : q.L[v], x + w / 2, y + w / 2 + 2, n === 6 ? 25 : 36, own ? "#1f6a3a" : INK); }); for (let i = 1; i < n / bw; i++) box(c, X0 + i * bw * Z - 2.5, Y0, 5, 264, INK); for (let i = 1; i < n / bh; i++) box(c, X0, Y0 + i * bh * Z - 2.5, 264, 5, INK); q.L.forEach((s, i) => { const [x, y, w, h] = pal(i); box(c, x, y, w, h, PAPER, 4); txt(c, A.lv === 1 ? s.toLowerCase() : s, x + w / 2, y + h / 2 + 2, 30); }); if (st === "ask") txt(c, "노란 칸에 들어갈 글자를 눌러요", 180, 456, 16); }});
    function put(v, q, W) { if (q.c < 0) return; if (q.S[q.c] !== v) { const [x, y] = cell(q.c); W.slip("이 글자는 이미 있거나 안 맞아요", x + Z / 2, y); return; } const [x, y] = cell(q.c); q.R[q.c] = v; fx.burst(x + Z / 2, y + Z / 2, "#ffd23f", 10); const nx = q.R.indexOf(-1); q.c = nx; if (nx < 0) W.win("판을 다 채웠어요! 보너스 3칸", 4); else { W.add(1); sfx.eat(q.R.filter(r => r >= 0).length % 7); } G.W = W; }
    const key = G.key; G.key = (k, e) => { const q = G.q, v = q && /^Key[A-Z]$/.test(k) ? q.L.indexOf(k[3]) : -1; if (v >= 0) { const [x, y, w, h] = pal(v); G.down(x + w / 2, y + h / 2); } else key(k, e); }; return G;
  }});

/* 소리 낚시. 소리: 낱말들 */
const PHON = ["b:bag ball bus bed book|c:cat cup car cake cow|d:dog duck desk door doll|f:fish five farm foot fan|g:girl goat game gum gold|h:hat hand house hen horse|j:jam jet juice jump|l:lion leg lamp lemon|m:milk moon map mouse|n:nose nine nut net|p:pig pen pizza pink|r:red rain ring rabbit|s:sun six sock seven|t:ten table tiger toy|v:van vest violin|w:water window wolf wind|y:yes yellow yo-yo|z:zoo zebra zero",
  "t:cat hat pot net foot|n:sun pen ten moon rain|g:dog bag pig leg frog|p:cup map ship jump soup|d:bed red hand bird food|m:ham jam gum farm drum|k:book duck milk desk pink|x:box fox six|l:ball bell doll girl|s:bus dress mouse house",
  "a:cat bag map hat jam fan|e:bed pen red ten leg net|i:pig sit six big fish ship|o:dog box pot fox sock doll|u:cup sun bus duck gum nut"].map(s => s.split("|").flatMap(r => { const [k, l] = r.split(":"), W = l.split(" "); return W.flatMap(w => W.filter(a => a !== w).map(a => ({s: k, w, a}))); }));
game({id: "phonics", kind: 8, name: "소리 낚시", how: "들려주는 낱말과 같은 소리가 들어 있는 물고기를 잡아요. 위쪽 칸을 누르면 다시 들려줘요. 60초예요.", keys: "1 2 3 4 5, 다시 듣기는 스페이스", music: null, levels: ["3학년 첫소리", "4학년 끝소리", "도전 짧은 모음"], fmt: v => v + "개", size: catchSize,
  icon(c) { box(c, 0, 0, 96, 56, "#39d0c8"); picAt(c, "물고기", 60, 32, .62); c.save(); c.translate(20, 26); c.scale(.5, .5); spk(c, 0, 0); c.restore(); },
  start(A) {
    const nm = ["첫소리", "끝소리", "가운데 모음 소리"][A.lv], L = shuf(PHON[A.lv]), snd = q => `${nm} ${q.s}`; let mute = !VOICE.on, now = null, first = true;
    const say = () => { if (!mute && now) { const q = now; SAYEN(q.w, .75, () => { if (now === q) mute = true; }); } };
    const G = catcher(A, {name: "phon" + A.lv, list: L, key: q => q.w + q.s, ask: q => mute ? `${q.w}, ${josa(nm, "이", "가")} 같은 낱말은?` : `${josa(nm, "이", "가")} 같은 낱말은? (다시 듣기)`, askSize: 21, ans: q => q.a, un: snd, miss: q => `${q.w}, ${q.a} (${snd(q)})`, not: (r, q) => r.s !== q.s && r.a !== q.w && !L.some(p => p.s === q.s && p.a === r.a), say: () => {}, fresh(q) { now = q; const f = first; first = false; setTimeout(() => { if (now === q && A.on()) say(); }, f ? 350 : 60); }});
    const dn = G.down, ky = G.key; G.down = (x, y) => { if (y < 88) { say(); return; } dn(x, y); }; G.key = (k, e) => { if (k === "Space") say(); else ky(k, e); }; return G;
  }});
