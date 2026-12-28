/* ============ 화면 글자와 메뉴 ============ */
const G = { screen: "title", phase: "idle", mode: "solo", lv: store.get("lv", 1), pick: [0, 1], f: null, t: 0, stop: 0, slow: 0, time: 80, round: 1, ult: null, train: false, over: false };
const IDS = ["yi", "se"], seen = { };
function set(el, k, v) { const m = seen[el] || (seen[el] = {}); if (m[k] === v) return; m[k] = v; const e = $(el); if (k === "text") e.textContent = v; else if (k[0] === "-") e.style.setProperty(k, v); else e.classList.toggle(k, v); }
function buildHud() { for (const s of [0, 1]) $("h" + s).innerHTML = `<div class="who"><canvas id="pf${s}" width="26" height="26"></canvas><div><b id="nm${s}"></b><span class="dots"><i id="w${s}0"></i><i id="w${s}1"></i></span></div></div><div class="hp" id="hp${s}"><u></u><i></i></div><div class="gd" id="gd${s}"><i></i></div><div class="sp" id="sp${s}"><i></i><em>필살기 준비!</em></div><div class="cb" id="cb${s}"></div>`; }
function portrait(cvs, id, alt) { const b = new Pix(26, 26), P0 = pals[id][alt]; b.map(HEAD[id], P0, 1, id === "yi" ? 1 : -1); eyes(b, 1, id === "yi" ? 1 : -1, "open", P0); const g = cvs.getContext("2d"); g.putImageData(b.img, 0, 0); }
function hudStart() { for (const s of [0, 1]) { const f = G.f[s]; portrait($("pf" + s), f.id, f.alt); set("nm" + s, "text", HERO[f.id].name + (G.mode === "duo" ? ` · ${s + 1}번` : s ? ` · ${LEVELS[G.lv].n}` : "")); } labelPads(); }
function drawHud() {
  for (const s of [0, 1]) { const f = G.f[s]; f.show = lerp(f.show, f.hp, f.hurtT > 0 ? (f.hurtT--, 0.01) : 0.1); set("hp" + s, "--v", (f.hp / 100).toFixed(3)); set("hp" + s, "--w", (f.show / 100).toFixed(3)); set("hp" + s, "low", f.hp < 25); set("gd" + s, "--v", (f.guard / 100).toFixed(2)); set("sp" + s, "--v", (f.sp / 100).toFixed(2)); set("sp" + s, "full", f.sp >= 100); set("w" + s + "0", "on", f.wins > 0); set("w" + s + "1", "on", f.wins > 1); set("cb" + s, "text", f.combo > 1 ? f.combo + "번 연속!" : ""); set("cb" + s, "on", f.combo > 1);
    if (!padOff[s]) { const p = $("pad" + s); ["s1", "s2", "s3", "ult"].forEach((k, n) => { const v = n < 3 ? (f.cd[n] / (SKILL[f.id][n].cd * 60)).toFixed(2) : (1 - f.sp / 100).toFixed(2), key = "pc" + s + n; if (seen[key] !== v) { seen[key] = v; const b = p.querySelector(`[data-k=${k}]`); b.style.setProperty("--c", v); b.classList.toggle("ready", +v <= 0); } }); }
    else { const L = $("kh" + s); if (L) for (let n = 0; n < 4; n++) { const v = n < 3 ? (f.cd[n] / (SKILL[f.id][n].cd * 60)).toFixed(2) : (1 - f.sp / 100).toFixed(2), key = "kc" + s + n; if (seen[key] !== v) { seen[key] = v; const b = L.children[n]; b.style.setProperty("--c", v); b.classList.toggle("ready", +v <= 0); } } }
  }
  set("time", "text", G.train ? "∞" : String(Math.ceil(G.time))); set("time", "hurry", !G.train && G.time < 11);
  for (const s of [0, 1]) set("kh" + s, "show", G.screen === "play" && padOff[s] && (s === 0 || G.mode === "duo"));
}
const KN = [["G", "H", "T", "R"], ["K", "J", "I", "O"]];
function keyHints() { for (const s of [0, 1]) { $("kh" + s).innerHTML = SKILL[G.f[s].id].map((d, n) => `<span class="${n === 3 ? "u" : ""}"><kbd>${KN[s][n]}</kbd>${d.ult ? SHORT[G.f[s].id][3].replace("\n", "") : d.name}</span>`).join(""); for (let n = 0; n < 4; n++) delete seen["kc" + s + n]; } }
let coT = 0; function callout(f, d, n) { const e = $("fact"); e.className = "show s" + f.side; e.innerHTML = `<b style="--c:${HERO[f.id].c}">${d.name}</b><p>${d.fact}</p>`; coT = n === 3 ? 330 : 170; if (n === 3) { const u = $("ultname"); u.className = "s" + f.side; u.style.setProperty("--c", HERO[f.id].c); u.textContent = d.name; } }
function tickCall() { if (coT > 0 && --coT === 0) $("fact").classList.remove("show"); const U = G.ult; $("ultname").classList.toggle("show", !!U && U.t > 10 && U.t < 50); $("hud").classList.toggle("cine", !!U); document.body.classList.toggle("ultnow", !!U); }
function big(s, cls = "") { const e = $("big"); e.className = ""; e.textContent = s; void e.offsetWidth; e.className = "show " + cls; }
/* ---- 메뉴 화면 ---- */
function show(n) { G.screen = n; for (const s of document.querySelectorAll(".scr")) s.hidden = s.id !== "s-" + n; $("hud").hidden = n !== "play" && n !== "pause"; padShow(); letGo(); const b = document.querySelector("#s-" + n + " [data-first]"); if (b && !touchy) b.focus({ preventScroll: true }); setMusic(n === "play" || n === "pause" ? "fight" : "calm"); }
function heroCard(id, s) { const H = HERO[id]; return `<button class="hero ${id}" data-hero="${id}" data-side="${s}" aria-pressed="${IDS[G.pick[s]] === id}"><canvas width="${CW}" height="${CH}" data-pic="${id}" data-alt="${s && IDS[G.pick[0]] === id && IDS[G.pick[1]] === id ? 1 : 0}"></canvas><b>${H.name}</b><small>${H.title}</small></button>`; }
function drawPick() {
  const duo = G.mode === "duo"; $("s-pick").querySelector("h2").textContent = duo ? "두 사람의 위인을 골라요" : "위인을 골라요";
  for (const s of [0, 1]) { const id = IDS[G.pick[s]]; $("p" + s).innerHTML = `<h3>${duo ? (s + 1) + "번 선수" : s ? "컴퓨터" : "나"}</h3><div class="heroes">${IDS.map(i => heroCard(i, s)).join("")}</div><ul>${SKILL[id].map((d, n) => `<li class="${n === 3 ? "u" : ""}"><b>${d.name}</b><span>${d.tip}</span></li>`).join("")}</ul>`; }
  $("levels").hidden = duo; $("levels").innerHTML = LEVELS.map((l, i) => `<button data-lv="${i}" aria-pressed="${G.lv === i}"><b>${l.n}</b><small>${l.d}</small></button>`).join(""); paintPics();
}
const picF = {}; function paintPics() { for (const c of document.querySelectorAll("[data-pic]")) { if (!c.offsetParent) continue; const id = c.dataset.pic, alt = +c.dataset.alt || 0, f = picF[id + alt] || (picF[id + alt] = { id, alt, t: 0, pose: newPose(), flow: 0.45, lift: 0.1, eye: "open", calm: true, pix: new Pix(CW, CH) }); f.t = G.t; const on = c.closest("[aria-pressed=true]"); f.eye = (G.t % 190) < 6 ? "shut" : "open"; easePose(f.pose, c.dataset.pose ? POSE[c.dataset.pose] : POSE.idle, 1); drawHero(f.pix, f); c.getContext("2d").putImageData(f.pix.img, 0, 0); c.classList.toggle("dim", !!c.closest("[aria-pressed=false]") && !on); } }
function result() {
  const w = G.f[0].wins > G.f[1].wins ? 0 : 1, f = G.f[w]; $("r-title").textContent = G.mode === "duo" ? `${w + 1}번 ${HERO[f.id].name} 승리!` : w === 0 ? `${HERO[f.id].name} 승리!` : "아쉬워요, 다시 도전!"; $("r-pic").dataset.pic = f.id; $("r-pic").dataset.alt = f.alt;
  const used = [...new Set([...G.f[0].used, ...G.f[1].used])].sort(); $("r-facts").innerHTML = used.map(u => { const id = u.slice(0, 2), d = SKILL[id][+u[2]]; return `<li style="--c:${HERO[id].c}"><b>${d.name}</b><span>${HERO[id].name}</span><p>${d.fact}</p></li>`; }).join("") || "<li><p>기술을 쓰면 여기에 실제 이야기가 모여요.</p></li>"; show("result"); paintPics();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go],[data-hero],[data-lv]"); if (!b) return; audioOn(); sfx.ui();
  if (b.dataset.hero) { G.pick[+b.dataset.side] = IDS.indexOf(b.dataset.hero); drawPick(); return; } if (b.dataset.lv) { G.lv = +b.dataset.lv; store.set("lv", G.lv); drawPick(); return; } go(b.dataset.go);
});
function go(k) {
  if (k === "solo" || k === "duo") { G.mode = k; drawPick(); show("pick"); } else if (k === "start" || k === "again") startMatch(); else if (k === "title") { demo(); show("title"); } else if (k === "how") show("how"); else if (k === "pick") { demo(); drawPick(); show("pick"); }
  else if (k === "pause") pause(true); else if (k === "resume") pause(false); else if (k === "mute") setMute(!muted); else if (k === "full") { const d = document, r = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const q = r.requestFullscreen || r.webkitRequestFullscreen; if (q) { const p = q.call(r); p && p.catch && p.catch(() => { }); } } }
}
function pause(on) { if (on && G.screen !== "play") return; show(on ? "pause" : "play"); }
function menuKey(c, e) {
  if (G.screen === "pause" && (c === "Escape" || c === "KeyP")) { e.preventDefault(); pause(false); return; } if (c === "Escape" && (G.screen === "pick" || G.screen === "how")) { go("title"); return; }
  const L = [...document.querySelectorAll(`#s-${G.screen} button`)].filter(b => b.offsetParent), i = L.indexOf(document.activeElement), st = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[c]; if (st && L.length) { e.preventDefault(); L[(i + st + L.length) % L.length].focus(); } else if ((c === "Enter" || c === "Space") && i < 0) { const f = document.querySelector(`#s-${G.screen} [data-first]`); if (f) { e.preventDefault(); f.click(); } }
}
