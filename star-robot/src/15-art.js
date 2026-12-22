/* ============ 일러스트: 제목·클로즈업·마무리 화면에 쓰는 반짝이 그림 ============
   art 폴더의 그림을 build.py가 넣어 줘요. 주황색 부분은 무기 색으로 물들여요. */
const ART_SRC = /*ART*/{}/*ART*/, ART = {}, ART_C = new Map();
let ART_N = 0;
for (const k in ART_SRC) { const im = new Image(); im.onload = () => { ART[k] = im; ART_N++; }; im.src = ART_SRC[k]; }
const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function tintArt(k, C, lo) {
  const im = ART[k]; if (!im) return null; const key = C ? k + C.join() : k; if (!C) return im; if (ART_C.has(key)) return ART_C.get(key);
  if (ART_C.size > 8) ART_C.delete(ART_C.keys().next().value);
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data, hi = hex3(C[0]), md = hex3(C[1]), lo = hex3(C[2]).map(v => v * 0.35);
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i], gg = a[i + 1], b = a[i + 2]; if (a[i + 3] < 8 || r <= gg || gg < b || r - b < 70) continue;
      const hue = 60 * (gg - b) / (r - b), sat = (r - b) / r; if ((hue > 38 && r < 235) || (lo && hue < lo)) continue; // 금빛 장식은 그대로 둬요
      const v = (r * 0.5 + gg * 0.5) / 255, w = clamp((sat - 0.3) * 4, 0, 1), q = v < 0.58 ? v / 0.58 : (v - 0.58) / 0.42;
      for (let j = 0; j < 3; j++) a[i + j] = lerp(a[i + j], v < 0.58 ? lerp(lo[j], md[j], q) : lerp(md[j], hi[j], q), w);
    }
    g.putImageData(d, 0, 0);
  } catch (e) { return im; }
  ART_C.set(key, c); return c;
}
/* 가운데 x, 아래 y, 높이 h로 그려요. 아직 못 불러왔으면 false */
function drawArt(k, x, y, h, C, flip, white) {
  const im = tintArt(k, C); if (!im) return false; const w = im.width / im.height * h;
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); if (white) ctx.filter = "brightness(3)"; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return true;
}
/* 지금 입은 옷에 맞는 색 (기본 옷이면 원래 그림 그대로) */
const artCol = w => p2(w || "buster"), p2 = w => w === "buster" && (mySkin().id === "comet" || mySkin().rb) ? null : heroCol(w);
