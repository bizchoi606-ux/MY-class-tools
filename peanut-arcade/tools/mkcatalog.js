// 순위판이 쓰는 게임 이름표(js18/catalog.js)를 다시 만든다. 게임을 더하거나 단계를 바꾼 다음 실행한다.
// peanut-arcade 폴더를 8123 포트로 연 다음: node tools/mkcatalog.js
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch(), C = {};
  for (const [site, f] of ["index.html", "study.html"].entries()) {
    const p = await b.newPage(); await p.goto("http://localhost:8123/" + f);
    const L = await p.evaluate(() => GAMES.filter(d => !d.duo && !d.free && !d.moved).map(d => ({id: d.id, name: d.name, kind: KINDS[d.kind][0], a: d.fmt(1234567), b: d.fmt(1234.56), low: d.low ? 1 : 0, lv: d.levels || 0, rk: d.rk || "", ord: SHOW.indexOf(d.kind)})));
    L.sort((x, y) => x.ord - y.ord);
    for (const g of L) {
      /* 단위: [뒤에 붙는 말, 나눌 수, 소수 자리] */
      const m = /^([\d,.]+)(.+)$/.exec(g.a), n = +m[1].replace(/,/g, ""), div = Math.round(1234567 / n) === 1000 ? 1000 : 1, d = (/\.(\d+)/.exec(/^([\d,.]+)/.exec(g.b)[1]) || ["", ""])[1].length, dec = div > 1 || m[1].includes(".") ? d : 0;
      C[g.id] = [g.name, site, g.kind, m[2], div, dec, g.low, g.lv, g.rk];
    }
  }
  await b.close();
  fs.writeFileSync(path.join(__dirname, "../js18/catalog.js"), `"use strict";\n/* tools/mkcatalog.js가 만든 파일. 이름, 0 오락실·1 공부방, 갈래, 단위, 나눌 수, 소수 자리, 낮을수록 좋은지, 단계, 기록 번호의 앞 글자 */\nconst CATALOG = {\n${Object.entries(C).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(",\n")}\n};\n`);
  console.log(Object.keys(C).length);
})();
