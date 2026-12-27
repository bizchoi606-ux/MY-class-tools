/* ============ 미리 만들어 두기 ============
   발판, 졸개, 대빵 그림을 "준비!" 화면과 노는 틈틈이 조금씩 만들어 둬요. 처음 나올 때 덜컥거리지 않아요 */
let warmOf = null, warmQ = []; const warmCv = mk(4, 4), warmG = warmCv.getContext("2d");
function warmDraw(fn) { // 보이지 않는 작은 그림칸에 그려 보면 필요한 그림이 저절로 만들어져요
  const o = [ctx, cam.x, VW, texts, parts.length, OV]; ctx = warmG; ctx.save(); ctx.setTransform(SC, 0, 0, SC, 0, 0); texts = [];
  try { fn(); } catch (e) { } finally { warmG.restore(); ctx = o[0]; cam.x = o[1]; VW = o[2]; texts = o[3]; if (parts.length > o[4]) parts.length = o[4]; OV = o[5]; }
}
const warmSpr = (k, h, o) => () => { const m = SPR[k], m0 = SPR[k.slice(0, k.lastIndexOf("_")) + "_0"]; if (m && m0 && ART[k]) sprPix(k, Math.max(4, Math.round(h * m[1] / m0[1] * SC)), o.C, o.fill, o.rim); };
function warmList() {
  const Q = [], C = enCol(stage.th).A, rim = mix(C[0], "#ffffff", 0.6), x0 = Math.floor(player.x / TILE) - 6, T = new Set(enemies.filter(e => !e.th).map(e => e.type)), keys = Object.keys(SPR);
  const tiles = (a, b) => { for (let x = Math.max(0, a); x < Math.min(b, stage.W); x += 2) Q.push(() => warmDraw(() => { cam.x = x * TILE; VW = 17; drawTiles(); })); };
  tiles(x0, x0 + 40); for (const y of T) if (EH[y]) for (const k of keys) if (k.startsWith("e_" + y + "_") || y === "guard" && k.startsWith("e_guard2_")) Q.push(warmSpr(k, EH[y], { C, rim }));
  tiles(x0 + 40, stage.W); const a = stage.def.art; if (BH[a]) for (const k of keys) if (k.startsWith("b_" + a + "_")) Q.push(warmSpr(k, BH[a], { rim: BRIM[a] }), warmSpr(k, BH[a], { fill: "#ffffff" }));
  return Q;
}
function warmStep(dt) {
  if (badAt) return; // 그림칸을 못 만들 만큼 메모리가 모자라면 쉬어요
  if (!stage || !player || state !== "ready" && state !== "play") return; const id = stage.def.id + SC + "|" + dumpN; if (warmOf !== id) { warmOf = id; warmQ = warmList(); }
  if (!warmQ.length) return;
  if (state === "play" && dt) { if (dt < 19 && frame % 3 === 0) warmQ.shift()(); return; } // 노는 중에는 화면이 제때 나올 때만 하나씩. 바쁜 기기는 건드리지 않아요
  const t0 = performance.now(); do warmQ.shift()(); while (warmQ.length && performance.now() - t0 < 5);
}
