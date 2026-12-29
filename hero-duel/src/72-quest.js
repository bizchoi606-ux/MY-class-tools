/* ============ 퀘스트 모드: 대진표를 따라 열한 상대를 차례로 이겨요 ============
   시대마다 둘씩 뽑고 마지막은 AGI예요. 내 위인의 숙적은 꼭 나와요.
   G.quest = { id 내 위인, lv 어려움, foes 뽑힌 상대 순서, st 몇 번째 상대, lose 이 상대에게 진 횟수 }. 상대를 이길 때마다 저장돼요 */
const QUEST = AGES.length * 2 + 1, crowns = () => store.get("crown", {}), saveQuest = () => store.set("quest", { ...G.quest, v: 3 });
const SAVE1 = ["sy", "ck", "hd", "it", "iw", "ht", "tj", "ag"], SAVE2 = ["sy", "dt", "sb", "ck", "hd", "hj", "it", "iw", "ht", "tj", "ag"]; // 상대가 여덟, 열하나로 정해져 있던 때의 순서
let deal = {}; const shuffleFoes = () => { for (const v of VIL) deal[v] = Math.random(); };
const drawFoes = id => [...AGES.flatMap(([, L]) => { const k = v => deal[v] - (isRival(id, v) ? 9 : 0), two = [...L].sort((a, b) => k(a) - k(b)).slice(0, 2); return L.filter(v => two.includes(v)); }), "ag"];
const okFoes = L => Array.isArray(L) && L.length === QUEST && L.every(v => VIL.includes(v)) && L[QUEST - 1] === "ag";
function loadQuest() { const q = store.get("quest", null); if (q && !(q.v >= 3)) { if (!q.v && SAVE1[q.st]) q.st = SAVE2.indexOf(SAVE1[q.st]); q.foes = SAVE2; } return q && okFoes(q.foes) && IDS.includes(q.id) && q.st >= 0 && q.st < QUEST && [1, 2, 3].includes(q.lv) ? { id: q.id, lv: q.lv, foes: [...q.foes], st: q.st | 0, lose: q.lose | 0 } : null; }
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
/* 뒤로 갈수록 상대가 똑똑하고 세져요. 같은 상대에게 거듭 지면 조금씩 쉬워져요 */
const WEAK = { re: 44, gd: 0.05, ag: 0.36, sk: 0.16, cb: 0.2 };
function questAI() { const Q = G.quest, s = clamp(Q.lv - 0.65 + Q.st / (QUEST - 1) * 0.75 - Math.min(3, Q.lose) * 0.22, 0.3, 3), L = [WEAK, ...AIP.slice(1)], i = Math.min(2, Math.floor(s)), k = s - i, o = {}; for (const n in WEAK) o[n] = lerp(L[i][n], L[i + 1][n], k); return o; }
function questHurt(e, dmg) {
  const Q = G.quest, k = Q.st / (QUEST - 1), ease = Math.min(3, Q.lose) * 0.07; if (e.side === 0) return dmg * ([0.95, 0.95, 0.98][Q.lv - 1] + k * 0.08 - ease);
  dmg *= [1.2, 1.12, 1.08][Q.lv - 1] - k * 0.1 + ease; if (e.id === "ag" && !e.ph) { dmg = Math.min(dmg, Math.max(0, e.hp - 50)); if (e.hp - dmg <= 50.01) e.wake = 1; } return dmg;
}
/* AGI: 체력이 절반이 되면 모습이 바뀌고, 같은 공격을 거듭하면 외워서 막아요 */
function bossTick(b, a) {
  if (b.id !== "ag") return; if (b.wake && !b.ph && !G.ult && G.phase === "fight") {
    b.ph = 1; b.alt = 1; b.at = b.sk = null; b.frozen = 0; b.inv = 90; b.sp = Math.max(b.sp, 60); b.cd = [0, 0, 0]; b.y = 0; b.vy = 0; setSt(b, "idle"); b.rot = 0; b.hold = null; b.pow = 600; a.vx = -a.face * 0.2; if (grounded(a) && !a.sk) { a.vy = 0.12; a.y = 0.02; a.vx = b.x > a.x ? -0.12 : 0.12; setSt(a, "jump"); }
    stage.hot = 1; post.flash = 1; post.fc = hex("#ff5a5a"); post.shake = 2.4; post.ca = 0.03; G.stop = 16; sfx.glitch(); sfx.boom(1.2); sfx.gong(); big("학습 완료!", "ko"); burst(b.x, 1.2, 120, 0.3, [WHITE, HOTP, GOLD], HOTP, { life: 50 }); for (const s of [2, 3.4, 5]) ringFx(b.x, s, HOTP, 40); look(b.x, 7.4, 50, 0.14);
  }
}
function learnMove(f, e, a) {
  const k = e.at && e.st === 1 ? e.at.k : e.sk && e.sk.n < 3 && e.sk.t === 1 ? "s" + (e.sk.n + 1) : null; if (!k) return; const m = f.mem || (f.mem = []); m.push(k); if (m.length > 6) m.shift();
  if (m.filter(q => q === k).length >= 4 && Math.random() < 0.5 + G.quest.lv * 0.1) { a.m = "guard"; a.t = 30; m.length = 0; if (f.know !== k) { f.know = k; popText(f.x, f.y + 2.8, "같은 공격은 외웠습니다", "warn"); sfx.zap(); } }
}
function questSay() { const Q = G.quest, H = HERO[Q.foes[Q.st]], e = $("fact"); e.className = "show say s1"; e.innerHTML = `<b style="--c:${H.c}">${H.name}</b><p>“${H.say}”</p>`; coT = 96; }
/* ---- 대진표 ---- */
function drawQuest(how) {
  const Q = G.quest, st = Math.min(Q.st, QUEST - 1), me = HERO[Q.id], id = Q.foes[st], H = HERO[id], P = st ? HERO[Q.foes[st - 1]] : null;
  $("lad-t").textContent = how === "win" ? `${josa(P.name, "을", "를")} 이겼어요!` : how === "lose" ? "아쉬워요. 다시 일어나요!" : st === QUEST - 1 ? "마지막 상대가 기다려요" : "우리나라를 지켜라"; $("s-quest").dataset.how = how || "";
  $("lad").innerHTML = Q.foes.map((v, i) => `<li class="${i < Q.st ? "won" : i === Q.st ? "now" : ""}${i === QUEST - 1 ? " boss" : ""}" style="--c:${HERO[v].c}"><canvas width="32" height="32" data-face="${v}"></canvas><b>${nick(v)}</b><small>${HERO[v].when}</small></li>`).join("");
  $("lad-m").innerHTML = how === "win" ? `<b>기억할 한 줄</b> ${P.need}` : how === "lose" ? (Q.lose > 1 ? "이번에는 상대가 조금 약해져요. " : "") + "뒤쪽 화살표를 누르고 있으면 공격을 막을 수 있어요." : id === "ag" ? "AGI는 같은 공격을 외워요. 여러 가지 공격을 섞어서 써 봐요." : "";
  $("lad-a").style.setProperty("--c", me.c); $("lad-a").innerHTML = `<canvas width="${CW}" height="${CH}" data-pic="${Q.id}" data-alt="0" ${how === "win" ? 'data-pose="win"' : ""}></canvas><div><em>${LEVELS[Q.lv].n}</em><h3>${me.name}</h3><ul>${SKILL[Q.id].map((d, n) => `<li class="${n === 3 ? "u" : ""}">${d.name}<i>${CMDT[n]}</i></li>`).join("")}</ul></div>`;
  $("lad-b").style.setProperty("--c", H.c); $("lad-b").innerHTML = `<canvas width="${CW}" height="${CH}" data-pic="${id}" data-alt="0" class="mir"></canvas><div><em>${H.era} · ${H.years}</em><h3>${H.name}${isRival(Q.id, id) ? "<mark>숙적</mark>" : ""}</h3><p class="t">${H.title}</p><q>${H.say}</q><p>${H.bio}</p></div>`;
  $("lad-go").textContent = how === "lose" ? "다시 도전" : st === QUEST - 1 ? "끝판왕에게 도전" : "대결하러 가기"; show("quest"); paintFaces(); paintPics(); const c = document.querySelector("#lad .now"); if (c) $("lad").scrollLeft = c.offsetLeft - $("lad").clientWidth / 2 + 40;
}
function questStart() { const id = ALL[G.pick[0]]; G.quest = { id, lv: Math.max(1, G.lv), foes: drawFoes(id), st: 0, lose: 0 }; saveQuest(); demo(true); drawQuest(); }
function questDone() {
  const Q = G.quest, win = G.f[0].wins > G.f[1].wins; if (!win) { Q.lose++; saveQuest(); demo(true); sfx.no(); drawQuest("lose"); return; }
  Q.st++; Q.lose = 0; if (Q.st < QUEST) { saveQuest(); demo(true); drawQuest("win"); return; }
  const c = crowns(); c[Q.id] = Math.max(c[Q.id] || 0, Q.lv); store.set("crown", c); store.set("quest", null); demo(true); drawEnd(); G.quest = null;
}
function drawEnd() {
  const Q = G.quest, H = HERO[Q.id]; $("e-pic").dataset.pic = Q.id; $("e-t").textContent = `${H.name}, 퀘스트 완료!`; $("e-m").textContent = `‘${LEVELS[Q.lv].n}’ 왕관을 받았어요. AGI는 사라진 것이 아니라 꺼졌어요. 다시 켤지, 어디에 쓸지는 사람이 정해요.`;
  $("e-l").innerHTML = Q.foes.map(v => `<li style="--c:${HERO[v].c}"><canvas width="32" height="32" data-face="${v}"></canvas><div><b>${HERO[v].name}</b><p>${HERO[v].need}</p></div></li>`).join(""); show("end"); paintFaces(); paintPics(); [5, 7, 9, 10, 12].forEach((n, k) => gaya(PENTA[n], 0.3, k * 0.12));
}
