/* ============ 무기와 보스 ============
   보스 행동은 pattern(처음), rage(체력 58%), fury(25%)에 순서대로 적어요. "a+b"는 이어지는 연속기예요 */
const CH_MID = 26, CH_BIG0 = 62; let CH_BIG = CH_BIG0;
const WEAPONS = {
  buster: { name: "별빛 버스터", O: "#ff8a2a", o: "#c4460c", desc: "꾹 눌러 모아 쏘기" },
  fire:   { name: "불꽃 파도",   O: "#ff5a48", o: "#a81a1a", desc: "불길 세 줄기가 땅을 타고 달려요" },
  ice:    { name: "얼음 칼날",   O: "#5fc8ff", o: "#1c62d8", desc: "얼음 칼날 다섯 개가 쫙 퍼져요" },
  bolt:   { name: "벼락 부르기",   O: "#ffd52e", o: "#b8780c", desc: "번개 구슬에 벼락 세 줄기까지!" },
  wind:   { name: "쌍둥이 회오리",      O: "#5fe0a0", o: "#168a5c", desc: "회오리 두 개가 적을 휘감아요" },
  water:  { name: "물방울 폭탄", O: "#5f86ff", o: "#2434b8", desc: "물방울 다섯 개가 통통 튀어요" },
  leaf:   { name: "나뭇잎 방패", O: "#9fe04a", o: "#2f8a2c", desc: "몸을 지키고, 다시 누르면 발사!" },
  rock:   { name: "바위 떨구기", O: "#d8a070", o: "#7a3a24", desc: "큰 바위가 쾅! 조각이 튀어요" },
  shadow: { name: "그림자 메아리",      O: "#c08cff", o: "#5a2ed0", desc: "벽을 뚫는 소리가 세 겹으로!" },
};
const WORDER = ["buster", "fire", "ice", "bolt", "wind", "water", "leaf", "rock", "shadow"];

const BOSSES = [
  { id: "fire", name: "파이로온", kind: "불꽃 사자", art: "lion", weak: "water", theme: "fire", w: 22, h: 33,
    tip: "용암 위에서는 침착하게!", col: "#ff7a1f",
    pattern: ["wait", "fireball+fireball", "slamFire", "dash", "wait", "fireWave+fireball"], rage: ["pillars", "slamFire+fireball", "dash+fireWave", "wait", "fireball+fireball+slamFire"],
    fury: ["pillars+dash", "slamFire+slamFire", "fireball+fireball+fireWave", "pillars+slamFire"],
    segs: ["start", "flat", "lavapit", "stars1", "wave", "lavapit2", "tunnel", "check", "vaultA", "tower", "lavapit", "golem", "check", "plats", "breakwall", "lavapit2", "corridor", "flat2", "room"] },
  { id: "ice", name: "프로스티", kind: "얼음 펭귄", art: "penguin", weak: "fire", theme: "ice", w: 22, h: 30,
    tip: "얼음 바닥은 미끄러워요. 고드름도 조심!", col: "#3f9fe8",
    pattern: ["wait", "ice3", "slide", "slamIce", "wait", "ice3+ice3"], rage: ["icicles", "slide+ice3", "slamIce", "ice3+slide", "wait"],
    fury: ["icicles+slide", "slamIce+slamIce", "ice3+ice3+slide", "icicles+slamIce"],
    segs: ["start", "flat", "icicle", "pit", "steps", "tunnel", "wave", "check", "vaultB", "spikes", "icicle", "golem", "check", "wallclimb", "gapbig", "plats", "icicle", "corridor", "flat2", "room"] },
  { id: "bolt", name: "볼트리", kind: "번개 여우", art: "fox", weak: "rock", theme: "bolt", w: 18, h: 32,
    tip: "번쩍이는 전기 기둥을 기다렸다 지나가요.", col: "#ffc92e",
    pattern: ["wait", "strike+boltOrb", "dash", "slamBolt", "strikeRun"], rage: ["strikeRun", "dash+boltOrb", "slamBolt+strike", "dash+dash", "strike3"],
    fury: ["strikeRun+dash", "slamBolt+slamBolt", "boltOrb+boltOrb+dash", "strike3+dash"],
    segs: ["start", "flat", "beams", "conveyor", "pit", "wave", "beams", "check", "vaultC", "tunnel", "conveyor2", "tower", "golem", "check", "beams2", "plats", "corridor", "flat2", "room"] },
  { id: "wind", name: "게일", kind: "폭풍 독수리", art: "eagle", weak: "ice", theme: "wind", fly: true, w: 24, h: 30,
    tip: "용수철을 밟고 높이높이! 바람도 살펴요.", col: "#4fd68a",
    pattern: ["hover", "tornado", "swoop", "feathers", "hover", "gust+feathers"], rage: ["featherRain", "swoop+feathers", "hover", "tornado+swoop", "gust+feathers"],
    fury: ["featherRain+swoop", "swoop+swoop", "feathers+feathers+tornado", "gust+featherRain"],
    segs: ["start", "flat", "springs", "pit", "plats", "steps", "springs2", "check", "vaultD", "wave", "gapbig", "tower", "golem", "check", "springs", "crumble", "wallclimb", "flat2", "room"] },
  { id: "water", name: "타코라", kind: "심해 문어", art: "octo", weak: "bolt", theme: "water", w: 24, h: 32,
    tip: "물속이라 높이 뛰어요. 기뢰에 닿지 마세요!", col: "#e05cc8",
    pattern: ["wait", "slamWater", "bubbles", "arms", "wait", "dash"], rage: ["arms", "homing", "slamWater+bubbles", "dash", "arms+homing"],
    fury: ["arms+bubbles", "slamWater+slamWater", "homing+dash", "arms+slamWater"],
    segs: ["start", "flat", "mines", "pit", "tower", "wave", "mines", "check", "vaultA", "spikes", "tunnel", "plats", "golem", "check", "gapbig", "mines", "breakwall", "corridor", "flat2", "room"] },
  { id: "leaf", name: "리프로", kind: "쌍칼 사마귀", art: "mantis", weak: "fire", theme: "leaf", w: 20, h: 33,
    tip: "발판이 움직이고 무너져요. 멈추지 말고!", col: "#6fd03e",
    pattern: ["wait", "leafBoom", "slamLeaf", "leafRain", "dash+leafBoom"], rage: ["scythes+dash", "leafBoom+slamLeaf", "leafRain+leafBoom", "wait", "dash+scythes"],
    fury: ["slamLeaf+slamLeaf", "scythes+scythes+dash", "leafRain+slamLeaf", "leafBoom+leafBoom+dash"],
    segs: ["start", "flat", "mover", "crumble", "steps", "wave", "mover", "check", "vaultB", "tower", "stars1", "crumble", "golem", "check", "plats", "mover", "spikes", "tunnel", "flat2", "room"] },
  { id: "rock", name: "고르락", kind: "바위 고릴라", art: "gorilla", weak: "leaf", theme: "rock", w: 28, h: 35,
    tip: "금 간 벽은 모아 쏘기로 부숴요!", col: "#8a86a4",
    pattern: ["wait", "rockThrow", "quakeJump", "dash", "wait", "slamRock"], rage: ["shock", "rockThrow+quakeJump", "slamRock", "dash+shock", "rockThrow"],
    fury: ["slamRock+slamRock", "rockThrow+rockThrow+dash", "quakeJump+shock", "dash+slamRock"],
    segs: ["start", "flat", "breakwall", "steps", "wave", "pit", "corridor", "check", "vaultC", "breakwall", "wallclimb", "gapbig", "golem", "check", "wave", "tunnel", "steps", "breakwall", "flat2", "room"] },
  { id: "shadow", name: "녹터", kind: "그림자 박쥐", art: "bat", weak: "bolt", theme: "shadow", fly: true, w: 20, h: 32,
    tip: "깜빡이는 발판은 박자를 세며 건너요.", col: "#a45cff",
    pattern: ["hover", "sonic", "dive", "hover", "sonic+sonic", "dive+sonic"], rage: ["darkRing+dive", "echo", "hover", "dive+dive", "sonic+darkRing"],
    fury: ["echo+dive", "dive+dive+darkRing", "sonic+echo", "darkRing+darkRing"],
    segs: ["start", "flat", "divers", "pit", "blinks", "steps", "corridor", "check", "vaultD", "wave", "blinks", "tunnel", "golem", "check", "divers", "spikes", "tower", "stars1", "flat2", "room"] },
];
const FINAL = { id: "final", name: "딩동T", kind: "칠흑의 선생님", art: "emperor", theme: "final", final: true, w: 20, h: 38, col: "#d81e4a",
  tip: "마지막 시험이 기다려요. 준비됐나요?",
  pattern: ["wait", "chalk+dash", "stamp", "jump", "check+chalk", "teleport+books"], rage: ["stamp3", "teleport+chalk+dash", "papers", "check+check", "teleport+stamp", "books+dash"],
  fury: ["stamp3+dash", "teleport+check+check", "books+chalk", "dash+dash+stamp"],
  pattern2: ["hover", "quiz", "laser", "check+books", "hover", "stamp3+check"], rage2: ["laser+books", "spiral", "quiz", "stamp3+laser", "papers", "hover", "check+check+books"],
  segs: ["start", "wave", "mover", "beams", "lavapit2", "tunnel", "check", "blinks", "conveyor2", "wallclimb", "golem", "check", "spikes", "crumble", "beams2", "breakwall", "springs2", "check", "golem", "corridor", "flat2", "room"] };
const ALL = [...BOSSES, FINAL];

const THEMES = {
  fire:   { sky: ["#2a0a24", "#7a1a2a", "#ff7a2e"], far: ["#5a142c", "#3f0e26", "#280a1e"], blk: ["#8a4a42", "#5c2a34", "#341626"], top: ["#ffb52e", "#ff6a1f"], style: "rock", bg: "volcano", amb: "ember", en: { a: "#e8542a", b: "#6a2a4a", c: "#ffd34d" } },
  ice:    { sky: ["#1c3f9a", "#4f9fe8", "#d8f4ff"], far: ["#8fc4f0", "#5f9ade", "#3a6fc0"], blk: ["#a8dcff", "#5fa4e0", "#2f5cae"], top: ["#ffffff", "#d0f0ff"], style: "ice", bg: "peaks", amb: "snow", en: { a: "#5a8af0", b: "#2f3f9a", c: "#ffffff" }, ice: true },
  bolt:   { mech: true, deck: true, sky: ["#1a1450", "#54308e", "#e0709a"], far: ["#2c2460", "#1f1a4a", "#141034"], blk: ["#8fb0f0", "#4a62b4", "#262f70"], top: ["#ffe14a", "#f0a01e"], style: "metal", bg: "city", amb: "spark", en: { a: "#f0b01e", b: "#40446e", c: "#5cf4ff" } },
  wind:   { sky: ["#2a8ae8", "#7fcaff", "#fff3d0"], far: ["#ffffff", "#e4f4ff", "#bfe0f8"], blk: ["#d8b88a", "#a87e56", "#6a4a3e"], top: ["#8fe85a", "#3fae4a"], style: "brick", bg: "clouds", amb: "leaf", en: { a: "#2fae8a", b: "#2a5a7a", c: "#ffffff" }, wind: true },
  water:  { sky: ["#0a2a6e", "#1266a8", "#2fc0c8"], far: ["#125a90", "#0e447a", "#0a305e"], blk: ["#4fa89a", "#2a7480", "#164a60"], top: ["#ff8ac8", "#d84a98"], style: "rock", bg: "sea", amb: "bubble", en: { a: "#f0788a", b: "#5a3a8a", c: "#fff0a0" }, water: true },
  leaf:   { sky: ["#0f4a4a", "#2f9a6a", "#d8f0a0"], far: ["#2f8a62", "#1f6a52", "#134a42"], blk: ["#a87848", "#75492f", "#452a28"], top: ["#a8e84a", "#4fae3a"], style: "brick", bg: "trees", amb: "leaf", en: { a: "#e8982a", b: "#5a4a2a", c: "#d8ff8a" } },
  rock:   { sky: ["#3a1f4a", "#a04a5a", "#ffb87a"], far: ["#8a4a5e", "#66344e", "#44223c"], blk: ["#b89a8a", "#80645e", "#4a383e"], top: ["#e8c89a", "#c0906a"], style: "rock", bg: "mesa", amb: "dust", en: { a: "#b8743a", b: "#4a3a4e", c: "#5fe8b0" }, rocks: true },
  shadow: { sky: ["#0a0620", "#24104e", "#5a2a8a"], far: ["#2f1a62", "#20124a", "#140b32"], blk: ["#6a5a9e", "#40326e", "#221a44"], top: ["#c08cff", "#7a4ae0"], style: "brick", bg: "castle", amb: "wisp", en: { a: "#7a4ae0", b: "#2f2454", c: "#ff8ad8" }, dark: true },
  final:  { deck: true, sky: ["#06030f", "#2a0a2c", "#8a1438"], far: ["#3a1030", "#280a26", "#18061c"], blk: ["#a08ab8", "#5a4878", "#2a2040"], top: ["#ff4a6a", "#a8143a"], style: "metal", bg: "throne", amb: "ember", en: { a: "#b81e44", b: "#3a3050", c: "#ffc93c" } },
};

/* ============ 스테이지 조각 ============
   # 벽  = 통과 발판  B 금 간 벽  ^ 가시  ~ 용암  x/y 깜빡 발판  > < 컨베이어
   e 딱정벌레 f 드론 t 포탑 p 개구리 u 방패병 b 비행선 d 천장박쥐 m 기뢰 i 고드름 G 골렘 l 용암불
   * 별조각  h 회복 g 에너지  S 별씨앗  c 깃발  s 안내판  j 용수철  o 무너지는 발판  M 움직이는 발판  z 전기기둥 */
const G = n => "#".repeat(n), E = n => ".".repeat(n);
const floor = (w, extra) => ({ w, r: Object.assign({ 12: G(w), 13: G(w) }, extra) });
const SEG = {
  start:    floor(12, { 11: ".......s...." }),
  flat:     floor(14, { 9: ".....***......", 11: ".......e..p..." }),
  flat2:    floor(10, { 9: "...***....", 11: ".........g" }),
  stars1:   { w: 14, r: { 7: "......***.....", 8: "......===.....", 10: "..===.....===.", 11: "...*.......*..", 12: "####......####", 13: "####......####" } },
  wave:     floor(16, { 5: "...........f....", 8: "......***.......", 9: "......===.......", 11: "...e......u....." }),
  pit:      { w: 11, r: { 5: ".....b.....", 8: "....***....", 12: "####...####", 13: "####...####" } },
  gapbig:   { w: 14, r: { 5: ".......f......", 8: "......**......", 10: "......##......", 11: "......##......", 12: "###...##...###", 13: "###...##...###" } },
  steps:    floor(14, { 6: ".........*....", 7: "........t.....", 8: "........##....", 9: ".......*##....", 10: "...##...##....", 11: "...##...##.p.." }),
  spikes:   { w: 16, r: { 5: "........f.......", 7: ".......**.......", 10: "..==..===..===..", 12: "#^^^^^^^^^^^^^^#", 13: G(16) } },
  plats:    { w: 18, r: { 5: ".........S........", 6: "........===.......", 7: "...*..........*...", 8: "..===.......===...", 9: "........**........", 10: ".......====.......", 12: "##..............##", 13: "##..............##" } },
  tower:    floor(14, { 3: "....f.........", 5: "..........h.u.", 6: "........######", 7: "........######", 8: "....===.######", 9: "...*....######", 10: ".===....######", 11: "........######" }),
  corridor: { w: 16, r: { 0: G(16), 1: G(16), 2: G(16), 3: G(16), 4: G(16), 5: G(16), 6: G(16), 7: G(16), 8: ".....d.........", 11: "...*..u..*...e.g", 12: G(16), 13: G(16) } },
  check:    floor(7, { 11: "...c..." }),
  lavapit:  { w: 12, r: { 8: ".....**.....", 12: "####..=.####", 13: "####~l~~####" } },
  lavapit2: { w: 18, r: { 7: "........**........", 9: ".......====.......", 11: "...==........==...", 12: "###............###", 13: "###~~l~~~~~~l~~###" } },
  beams:    floor(16, { 0: ".....z.....z....", 10: ".....*.....*....", 11: "........e......." }),
  beams2:   floor(16, { 0: "...z....z....z..", 8: "......***.......", 9: "......===.......", 11: "......p....u...." }),
  mover:    { w: 16, r: { 7: "......***.......", 10: "...M............", 12: "##............##", 13: "##............##" } },
  tunnel:   { w: 16, r: { 5: ".......S........", 6: "....########....", 7: "....########....", 8: "....########....", 9: "....########....", 10: "....########....", 11: ".s...*.*.*.*....", 12: G(16), 13: G(16) } },
  breakwall: floor(13, { 7: "......##.....", 8: "......##.....", 9: "......BB.....", 10: "......BB.....", 11: ".s....BB..**." , 0: "......##.....", 1: "......##.....", 2: "......##.....", 3: "......##.....", 4: "......##.....", 5: "......##.....", 6: "......##....." }),
  wallclimb: floor(16, { 0: ".....##.........", 1: ".....##.........", 2: ".....##...h.....", 3: ".....##..####...", 4: ".....##..####...", 5: ".....##..####...", 6: ".....##.*####...", 7: ".....##..####...", 8: ".....##.*####...", 9: "....................".slice(0, 9) + "####...", 10: ".s.......####...", 11: ".........####.*." }),
  icicle:   { w: 16, r: { 0: G(16), 1: G(16), 2: G(16), 3: "...i..i..i..i...", 9: "....*..*..*.....", 11: "........p.......", 12: G(16), 13: G(16) } },
  conveyor: { w: 14, r: { 8: ".....***......", 11: ".......e......", 12: "##>>>>>>>>####", 13: G(14) } },
  conveyor2: { w: 18, r: { 6: "........t.........", 7: "........===.......", 9: "...**........**...", 12: "##<<<<<..<<<<<####", 13: "#######..#########" } },
  springs:  { w: 14, r: { 3: "........***...", 5: "........====..", 6: "..............", 11: "..j...........", 12: "####......####", 13: "####......####" } },
  springs2: floor(16, { 2: "......**........", 5: "......===....h..", 7: "............####", 8: "............####", 9: "............####", 10: "............####", 11: "...e.....j..####" }),
  crumble:  { w: 18, r: { 6: ".......***........", 8: "......ooo.........", 9: "............ooo...", 10: "...ooo............", 12: "##..............##", 13: "##..............##" } },
  mines:    floor(16, { 4: ".........m......", 7: "...m........m...", 8: ".......***......", 9: ".......===......", 10: ".m...........m..", 11: "................" }),
  blinks:   { w: 20, r: { 7: "........*...........", 8: ".......xxx..........", 9: "..........*.........", 10: "...xxx.....yyy......", 11: "...............xxx..", 12: "##................##", 13: "##................##" } },
  divers:   { w: 16, r: { 0: G(16), 1: G(16), 2: G(16), 3: G(16), 4: "....d...d...d...", 9: "......***.......", 12: G(16), 13: G(16) } },
  golem:    floor(18, { 9: "........***.......", 11: "............G....." }),
  room:     { w: 17, r: {} },
  // 아머 캡슐이 숨은 곳 (A)
  vaultA: floor(20, { 3: ".........########...", 4: ".........B......#...", 5: ".........B......#...", 6: ".........B....A.#...", 7: "....====.########...", 9: ".===................", 11: ".s.................." }),
  vaultB: floor(18, { 0: "....##............", 1: "....##............", 2: "....##.....A......", 3: "....##..#######...", 4: "....##..#######...", 5: "....##..#######...", 6: "....##..#######...", 7: "....##..#######...", 8: "....##..#######...", 11: ".s................" }),
  vaultC: floor(22, { 5: "......############....", 6: "......############....", 7: "...==.#####...####....", 8: "......#####...####....", 9: ".==...#####...####....", 10: "......#####...####....", 11: ".s..........A........." }),
  vaultD: floor(18, { 3: "............A.....", 4: "...........===....", 5: "......===.........", 8: "..........**......", 11: ".s..j............." }),
};
for (let r = 0; r < 12; r++) SEG.room.r[r] = E(16) + "#";
SEG.room.r[12] = SEG.room.r[13] = G(17);
const SIGNS = { start: "", tunnel: "대시로 미끄러져 지나가요!", breakwall: "금 간 벽은 모아 쏘기로 와장창!", wallclimb: "벽 쪽으로 밀어 붙고, 위로 기어오르거나 점프!", vaultA: "금 간 벽 너머에 캡슐이 보여요!", vaultB: "벽차기로 올라가면 캡슐이!", vaultC: "대시로 굴속에 들어가 봐요!", vaultD: "용수철 위에 캡슐이 보여요!" };

/* ============ 연구소 (별조각으로 사는 업그레이드) ============ */
const SHOP = [
  { id: "candy", name: "별사탕", cost: 60, max: 4, desc: "메뉴에서 먹고 체력 가득!" },
  { id: "magnet", name: "별 자석", cost: 80, max: 1, desc: "별조각이 저절로 끌려와요" },
  { id: "charger", name: "빠른 충전기", cost: 150, max: 1, desc: "모아 쏘기가 훨씬 빨라져요" },
  { id: "armor", name: "튼튼 갑옷", cost: 200, max: 1, desc: "맞았을 때 덜 아파요" },
  { id: "saver", name: "절약 배터리", cost: 200, max: 1, desc: "기술 마나가 덜 들어요" },
  { id: "double", name: "별빛 날개", cost: 300, max: 1, desc: "공중에서 한 번 더 점프!" },
];
const DIFFS = [
  { name: "쉬움", dmg: 0.5, lives: 6, boss: 0.9, hp: 40, hit: 1, spd: 0.85 }, { name: "보통", dmg: 1, lives: 5, boss: 1.2, hp: 54, hit: 1.2, spd: 1.1 }, { name: "어려움", dmg: 1.4, lives: 3, boss: 1.5, hp: 76, hit: 1.35, spd: 1.28 },
];
