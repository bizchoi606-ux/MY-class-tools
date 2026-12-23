/* ============ 실과, 미술, 체육 섬의 자료 ============ */
Object.assign(WEAPONS, {
  prac: { name: "바늘 한 땀", O: "#f0b060", o: "#8a5020", desc: "큰 바늘이 나갔다가 돌아와요" },
  art: { name: "물감 폭탄", O: "#ff8ad0", o: "#a82a8a", desc: "톡 터져서 바닥에 물감이 남아요" },
  pe: { name: "통통 공", O: "#ff9a3a", o: "#c0480f", desc: "바닥과 벽에 튕기며 굴러가요" },
});
WORDER.splice(WORDER.indexOf("music"), 1); WORDER.push("prac", "art", "pe", "music");
opn("prac", { w: 24, h: 40, tip: "프라이팬이 덜컹거리면 곧 위로 던져 줘요",
  pattern: ["panhit", "jump", "bigbtn", "needle", "stitch"], rage: ["needle+panhit", "stitch", "bigjump", "bigbtn+needle", "panhit+panhit"], fury: ["stitch+needle", "panhit+bigbtn", "bigjump+panhit", "needle+needle"],
  segs: ["start", "cPan", "stars1", "cSew", "wave", "check", "cTower", "flat", "cPan2", "vaultD", "golem", "check", "cSew2", "beams2", "cPan3", "corridor", "flat2", "room"] });
opn("art", { w: 22, h: 46, tip: "흰 발판은 쏘아서 색칠해야 밟을 수 있어요",
  pattern: ["splat", "jump", "tailfan", "mixcol", "splat+dash"], rage: ["tailfan", "mixcol", "bigjump+splat", "splat+tailfan", "dash"], fury: ["mixcol", "tailfan+dash", "splat+splat", "bigjump+tailfan"],
  segs: ["start", "aPaint", "stars1", "aPaint2", "wave", "check", "aTower", "springs", "aPaint3", "vaultD", "golem", "check", "flat", "divers", "aPaint4", "corridor", "flat2", "room"] });
opn("pe", { w: 22, h: 46, tip: "주황 트랙에서 달리다 뛰면 멀리뛰기!",
  pattern: ["jump+jump", "hoops", "kickfly", "hurdles", "whistle"], rage: ["kickfly+jump", "whistle", "hoops+hurdles", "quakeJump", "jump+kickfly"], fury: ["kickfly+kickfly", "quakeJump+hoops", "whistle", "hurdles+kickfly"],
  segs: ["start", "rRun", "stars1", "rTramp", "wave", "check", "rTower", "steps", "rRun2", "vaultD", "golem", "check", "rTramp2", "mover", "rRun3", "corridor", "flat2", "room"] });
Object.assign(DASH9, { kangaroo: 1 });
Object.assign(TALK2, {
  prac: [["b", "밥은 먹고 다니냐? 단추는 또 어디다 떨어뜨렸어!"], ["h", "실과 시간에 배워서 단추는 내가 달 수 있어."], ["b", "오호, 살림 솜씨 좀 보자. 앞치마 둘러라!"]],
  art: [["b", "아아, 내 꼬리는 걸작! 너는 아직 흰 도화지로군."], ["h", "흰 도화지니까 뭐든지 그릴 수 있지."], ["b", "멋진 말이야! 그럼 내가 색을 칠해 주마!"]],
  pe: [["b", "삑! 지각이다! 운동장 열 바퀴!"], ["h", "체육 시간이 사라져서 다들 울고 있다고요!"], ["b", "좋아, 몸부터 풀고! 준비 운동 시작!"]],
});
Object.assign(THEMES, {
  prac: { pads: "pan", belt: true, sky: ["#0a1444", "#1c3a8a", "#b06a4a"], far: ["#4a3040", "#33222e", "#1e1420"], blk: ["#b07a4a", "#7a4e34", "#3e261c"], top: ["#ffe0a0", "#c8843c"], style: "brick", bg: "city", amb: "leaf", en: EN("#d8883a", "#5a3a2a", "#ffd34d") },
  art: { pads: "canvas", eraser: true, sky: ["#180a50", "#3a1c9a", "#c86ae0"], far: ["#4a3a8a", "#33286a", "#1e1648"], blk: ["#dcd6ec", "#a098c0", "#5a5080"], top: ["#ffffff", "#ff9ad8"], style: "brick", bg: "castle", amb: "spark", en: EN("#ff6ab0", "#5a2f9a", "#5cf4ff") },
  pe: { pads: "track", lane: true, sky: ["#06103a", "#143070", "#5f8ac8"], far: ["#22406a", "#182c4e", "#0c1830"], blk: ["#c8703c", "#8a4426", "#44201a"], top: ["#ffffff", "#ff9a4a"], style: "brick", bg: "city", amb: "dust", en: EN("#4f8aff", "#2a3a6a", "#ffb04a") },
});
const trk = s => ({ 12: s, 13: s.replace(/q/g, "#") });
Object.assign(SEG, {
  // 실과: x 프라이팬 발판(가끔 위로 던져 줘요), H 재봉틀 단추, y 박음질로 생기는 천 다리
  cPan: sg(25, { 3: "......*.....*.....*", 5: "......*.....*.....*", 10: ".....xxx...xxx...xxx", 11: ".s" }, pit(4, 17, 4)),
  cSew: sg(28, { 9: ".......*...*...*...*", 11: ".sH" }, rpt(4) + rpt(20, "y") + rpt(4)),
  cTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: ".........xxx...######", 6: "...............######", 7: "...............######", 8: "...............######", 9: "...............######", 10: "....xxx........######", 11: ".s.............######" }),
  cPan2: sg(31, { 4: "............**", 6: "...........====", 10: ".....xxx.........xxx..xxx" }, pit(4, 23, 4)),
  cSew2: sg(36, { 8: "....................**....**", 10: "...................yyyy..yyyy", 11: "..H............H" }, rpt(4) + rpt(10, "y") + rpt(4) + rpt(14, ".") + rpt(4)),
  cPan3: sg(30, { 5: "..........*......f", 8: ".........xxx", 10: "....xxx........xxx...xxx" }, pit(3, 24, 3)),
  // 미술: x 흰 발판(쏘면 색칠돼서 밟을 수 있어요)
  aPaint: sg(25, { 7: "...........*", 9: "..........xxx", 10: ".....xxx........xxx", 11: ".s" }, pit(4, 17, 4)),
  aPaint2: sg(28, { 6: "..........**", 8: ".........xxxx", 10: "....xxx.........xxx..xxx" }, pit(3, 22, 3)),
  aTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: ".........xxx...######", 6: "...............######", 7: "....xxx........######", 8: "...............######", 9: ".........xxx...######", 10: "...............######", 11: ".s.............######" }),
  aPaint3: sg(34, { 5: "....................**", 8: ".........===........xxx", 10: "....xxx.......xxxx........===" }, pit(4, 27, 3)),
  aPaint4: sg(30, { 4: "...............**", 6: "..............xxxx", 8: ".........xxx........xxx", 10: "....xxx................xxx" }, pit(3, 24, 3)),
  // 체육: q 가속 트랙, x 트램펄린
  rRun: sg(36, Object.assign({ 7: "............**...........**", 8: "...........*..*.........*..*", 11: ".s" }, trk("###qqqqqqq......####qqqqqq......####"))),
  rTramp: sg(24, { 4: "......*.....*", 6: "......*.....*", 11: ".s...xxx...xxx" }, pit(4, 13, 7)),
  rTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: "...............######", 6: ".........===...######", 7: "...............######", 8: "...............######", 9: "...............######", 10: "...............######", 11: "....xxx........######" }),
  rRun2: sg(40, Object.assign({ 6: "..............f", 7: "............**..............**", 8: "...........*..*............*..*" }, trk("###qqqqqqq......###qqqqqqqq......#######"))),
  rTramp2: sg(32, { 4: "...........*..........*", 7: "...............m", 9: "...........xxx........xxx", 11: ".....xxx........xxx" }, pit(4, 24, 4)),
  rRun3: sg(40, Object.assign({ 7: "...........***", 9: "..................===", 10: "...............................*..*", 11: ".......................e" }, trk("###qqqqqqq......########qqqqqqq......###"))),
});
Object.assign(SIGNS, {
  cPan: "프라이팬이 덜컹거리면 준비! 위로 휙 던져 줘요", cSew: "단추를 밟으면 재봉틀이 천 다리를 박아 줘요!", cTower: "팬이 던져 줄 때 오른쪽 위로!",
  aPaint: "흰 발판을 쏘면 색이 칠해져요. 그때 밟아요!", aTower: "위로 조준해서 발판을 칠하며 올라가요!",
  rRun: "주황 트랙에서 달려요! 끝에서 뛰면 멀리뛰기!", rTramp: "트램펄린! 점프를 누르고 있으면 더 높이 튀어요",
});
