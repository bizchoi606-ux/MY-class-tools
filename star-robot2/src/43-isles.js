/* ============ 과학, 영어, 수학, 사회, 도덕, 국어 섬의 자료 ============ */
Object.assign(WEAPONS, {
  sci: { name: "상태 변화", O: "#3fd8c4", o: "#0b7371", desc: "얼음으로 찌르고 증기로 퍼져요" },
  eng: { name: "메아리", O: "#ff5a5a", o: "#c9252b", desc: "한 번 외치면 세 번 울려요" },
  math: { name: "반으로 나누기", O: "#a87aff", o: "#5a2fb4", desc: "하나가 둘, 둘이 넷으로!" },
  soc: { name: "산맥 솟기", O: "#6fce6a", o: "#2f7d46", desc: "앞으로 산이 줄지어 솟아요" },
  moral: { name: "거울 방패", O: "#cfe0ff", o: "#7f94c8", desc: "잠깐 동안 공격을 되돌려 줘요" },
  kor: { name: "먹물 붓", O: "#8a94c8", o: "#2a2f55", desc: "큰 붓질로 앞을 싹 지워요" },
});
WORDER.push("kor", "eng", "math", "soc", "sci", "moral");
const opn = (id, o) => Object.assign(BOSSES.find(b => b.id === id), { theme: id }, o);
opn("sci", { w: 22, h: 40, tip: "파란 단추는 얼음, 빨간 단추는 증기예요",
  pattern: ["flask", "tongue", "jump", "cloak", "flask+dash"], rage: ["cloak", "flask+tongue", "bigjump", "flask+dash", "tongue+tongue"], fury: ["cloak+tongue", "flask+flask", "bigjump+tongue", "cloak+dash", "flask+tongue"],
  segs: ["start", "sIce", "stars1", "sHot", "wave", "check", "sSteam", "flat", "sMix", "vaultD", "golem", "check", "sHot2", "beams2", "sMix2", "corridor", "flat2", "room"] });
opn("eng", { w: 26, h: 34, fly: true, tip: "점프할 때마다 IN과 OUT 발판이 바뀌어요",
  pattern: ["hover", "abc", "swoop", "shout", "hover", "mimic"], rage: ["shout+swoop", "abc", "mimic", "hover", "swoop+shout"], fury: ["swoop+swoop", "shout+abc", "mimic+swoop", "abc+shout"],
  segs: ["start", "eSwap", "stars1", "eSwap2", "wave", "check", "eTower", "springs", "divers", "vaultD", "golem", "check", "eSwap3", "mines", "eSwap4", "corridor", "flat2", "room"] });
opn("math", { w: 40, h: 30, tip: "발판이 1, 1/2, 1/4로 줄었다 늘어나요",
  pattern: ["circle", "jump", "ray", "stab", "bigjump"], rage: ["circle+stab", "ray", "quakeJump", "ray+jump", "circle"], fury: ["ray+ray", "circle+stab", "quakeJump+circle", "stab+ray"],
  segs: ["start", "fBridge", "steps", "fStairs", "stars1", "check", "fTower", "wave", "fBridge2", "vaultD", "golem", "check", "beams", "fBridge3", "blinks4", "corridor", "flat2", "room"] });
opn("soc", { w: 40, h: 34, tip: "밀물이면 배가, 썰물이면 바위가 길이에요",
  pattern: ["mount", "roll", "flags", "jump", "mount+roll"], rage: ["roll+mount", "flags", "quakeJump", "mount+mount", "roll"], fury: ["roll+roll", "flags+mount", "quakeJump+mount", "roll+flags"],
  segs: ["start", "tBay", "steps", "tBay2", "wave", "check", "tTower", "stars1", "breakwall", "vaultD", "golem", "check", "tBay3", "mover", "tBay4", "corridor", "flat2", "room"] });
opn("moral", { w: 22, h: 46, tip: "저울 발판은 한쪽이 내려가면 한쪽이 올라가요",
  pattern: ["beams", "jump", "mirror", "horn", "lightfan"], rage: ["mirror", "beams", "horn+lightfan", "bigjump", "beams+horn"], fury: ["beams+horn", "mirror+lightfan", "horn+horn", "bigjump+lightfan", "beams"],
  segs: ["start", "jScale", "stars1", "jScale2", "wave", "check", "jTower", "flat", "beams2", "vaultD", "golem", "check", "jScale3", "conveyor", "jScale4", "corridor", "flat2", "room"] });
opn("kor", { w: 22, h: 44, tip: "붓이 지나간 자리만 밟을 수 있어요",
  pattern: ["brush", "jump", "glyphs", "inkwave", "brush+dash"], rage: ["inkwave+brush", "glyphs", "bigjump", "brush+brush", "dash+inkwave"], fury: ["glyphs+brush", "inkwave+inkwave", "bigjump+brush", "brush+dash", "glyphs+inkwave"],
  segs: ["start", "kBrush", "stars1", "kFake", "wave", "check", "kTower", "springs", "kBrush2", "vaultD", "golem", "check", "kFake2", "divers", "kBrush3", "corridor", "flat2", "room"] });
Object.assign(FLYK, { parrot: 1 }); const RUN2 = { chameleon: 1, deer: 1 }, DASH9 = { turtle: 1, deer: 1 }, SHOUT = { whale: 1, parrot: 1 };

Object.assign(TALK2, {
  sci: [["b", "킥킥, 난 지금 어디 있게? 안 보이지?"], ["h", "발자국이 다 찍혔는데? 과학 시간을 돌려줘!"], ["b", "관찰력이 좋군! 그럼 실험 대상이 되어 봐라!"]],
  eng: [["b", "Hello! 헬로! 안녕! 안녕!"], ["h", "따라 하지만 말고 시간표를 돌려줘."], ["b", "No way! 네 기술도 내가 따라 해 주지!"]],
  math: [["b", "넌 이길 확률이 1/4밖에 안 돼."], ["h", "우리 일곱이 도우면 몇 배로 늘거든?"], ["b", "계산이 제법이군. 풀이 과정을 보여라!"]],
  soc: [["b", "느릿… 여긴… 내가… 지키는… 땅이다…"], ["h", "사회 시간엔 모두 함께 지키는 거라고 배웠어."], ["b", "말은… 잘하는군… 굴러가 볼까!"]],
  moral: [["b", "내 거울은 네 마음을 비춘다. 떳떳한가?"], ["h", "숙제 한 번 깜빡했지만, 솔직히 말씀드렸어."], ["b", "솔직하구나. 그럼 공정하게 겨루자!"]],
  kor: [["b", "어허, 글공부를 하러 왔느냐, 싸우러 왔느냐?"], ["h", "국어 시간을 찾으러 왔어요!"], ["b", "그 말, 붓으로 받아 적어 주마!"]],
});

/* 섬마다 색, 발판 규칙(pads), 떠다니는 것(amb) */
const EN = (a, b, c) => ({ a, b, c });
Object.assign(THEMES, {
  sci: { pads: "temp", acid: "#2fe0c0", sky: ["#081a30", "#104a5e", "#3fa8a0"], far: ["#1a4a5e", "#123448", "#0a2030"], blk: ["#7f9aa8", "#4a6474", "#22323e"], top: ["#8ff0e0", "#c8883c"], style: "metal", bg: "city", amb: "bubble", en: EN("#d08a3a", "#2a5a62", "#4fe8d8") },
  eng: { pads: "inout", sky: ["#0c1a5a", "#2a4ab0", "#8fb8ff"], far: ["#4a62b8", "#34489a", "#1e2a6a"], blk: ["#8a9cd8", "#56689e", "#2a3568"], top: ["#ffffff", "#c8d8ff"], style: "brick", bg: "clouds", amb: "leaf", en: EN("#e8404a", "#2a3a8a", "#ffd34d") },
  math: { pads: "frac", sky: ["#0a0630", "#2a1a78", "#6a4ae0"], far: ["#32207a", "#20145a", "#120a3a"], blk: ["#8a78d0", "#54449a", "#2a205a"], top: ["#ffe08a", "#c89a3c"], style: "brick", bg: "castle", amb: "spark", en: EN("#e8b83c", "#4a2f9a", "#5cf4ff") },
  soc: { pads: "tide", globe: true, sky: ["#0a1444", "#1c3f8a", "#5f9ade"], far: ["#2a4a6a", "#1c3450", "#101f36"], blk: ["#a8865e", "#6f5540", "#3a2a26"], top: ["#8fe05a", "#4a9a3a"], style: "rock", bg: "mesa", amb: "dust", en: EN("#4fae5a", "#5a3f2e", "#ffd34d") },
  moral: { scale: true, sky: ["#0c1a4e", "#2a4a9e", "#a8c8ff"], far: ["#5a70b0", "#3f5290", "#22306a"], blk: ["#c8d0ea", "#8a94bc", "#444e7a"], top: ["#ffffff", "#e8c878"], style: "brick", bg: "castle", amb: "snow", en: EN("#e8c878", "#5a6a9a", "#8ff0ff") },
  kor: { pads: "brush", ink: true, sky: ["#0c1030", "#2a2f6a", "#a888a8"], far: ["#3a3a62", "#28284a", "#161630"], blk: ["#a87858", "#6a463a", "#342024"], top: ["#f0dcb0", "#b8905a"], style: "brick", bg: "trees", amb: "leaf", en: EN("#d8c8a0", "#2a2a44", "#ff6a5a") },
});

/* ---------- 스테이지 조각 (짧은 줄은 빈칸으로 채워요) ---------- */
const sg = (w, rows, ground) => { const r = {}; for (const k in rows) r[k] = rows[k].padEnd(w, ".").slice(0, w); if (!r[12]) r[12] = (ground || G(w)).padEnd(w, "."); if (!r[13]) r[13] = r[12].replace(/[^#.]/g, "."); return { w, r }; };
const rpt = (n, c) => (c || "#").repeat(n), lay = (a, b) => [...a].map((c, i) => b[i] && b[i] !== "." ? b[i] : c).join(""), pit = (a, b, c) => rpt(a) + rpt(b, ".") + rpt(c);
Object.assign(SEG, {
  // 과학: L 파란 단추(얼음), H 빨간 단추(증기) / x 얼음 발판, y 증기 뚜껑, q 증기 구멍
  sIce:   sg(24, { 9: "........*.*.*.*", 11: ".sL.................e." }, rpt(5) + rpt(12, "x") + rpt(7)),
  sHot:   sg(26, { 6: "............**", 8: "...........yyy", 10: "......yyy.......yyy", 11: ".sH" }, pit(5, 16, 5)),
  sSteam: sg(26, { 3: "................S", 5: "............##########", 6: "............##########", 7: ".........*..##########", 8: "............##########", 9: ".........*..##########", 10: "............##########", 11: ".sH.........##########" }, rpt(8) + "qqq" + rpt(15)),
  sMix: sg(32, { 8: "......................**", 9: "..............L", 10: "......yyy...====...xxx.xxx", 11: "..H" }, pit(4, 24, 4)),
  sHot2: sg(30, { 5: "..............f", 6: ".............**", 8: "............yyyy", 10: "......yyy..........yyy..yyy", 11: "..H" }, pit(4, 24, 2)),
  sMix2: sg(34, { 6: "................t", 7: "..............####", 8: "..............####........**", 9: "..........xxx.####", 10: ".....xxx......####......yyy.yyy", 11: "..L...........####..H" }, rpt(4) + rpt(8, ".") + rpt(10) + rpt(9, ".") + rpt(3)),
  // 영어: x IN, y OUT. 점프할 때마다 바뀌어요
  eSwap:  sg(26, { 7: ".........**........**", 9: ".........yyy.......yyy", 10: "....xxx.......xxx", 11: ".s" }, pit(3, 20, 3)),
  eSwap2: sg(24, { 5: "..........**", 7: "..........yyy", 9: ".....xxx", 10: "...............xxx" }, rpt(4) + rpt(5, ".") + rpt(3) + rpt(4, ".") + rpt(8)),
  eTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: ".........xxx...######", 6: "...............######", 7: "....yyy........######", 8: "...............######", 9: ".........xxx...######", 10: "...............######", 11: ".s..yyy" }),
  eSwap3: sg(30, { 6: "..........**", 8: "..........xxx", 9: "...............yyy", 10: ".....yyy............xxx.yyy" }, pit(4, 24, 2)),
  eSwap4: sg(30, { 6: ".............f", 7: "..........**.......**", 9: ".........yyyy......yyy", 10: "....xxx.......xxx......xxx" }, pit(3, 24, 3)),
  // 수학: xyqw 네 칸이 한 덩이. 1 → 1/2 → 1/4
  fBridge: sg(30, { 8: ".....**....**....**", 10: "....xyqw..xyqw..xyqw..xyqw", 11: ".s" }, pit(3, 24, 3)),
  fStairs: sg(26, { 4: "...............**", 6: "..............xyqw", 8: ".........xyqw", 9: "....................##", 10: ".....##.............##", 11: ".....##....e........##" }),
  fTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: "........xyqw...######", 6: "...............######", 7: "...xyqw........######", 8: "...............######", 9: ".........xyqw..######", 10: "...............######", 11: "...............######" }),
  fBridge2: sg(30, { 5: "..............**", 7: "............xyqw", 9: "......xyqw........xyqw", 10: "........................xy" }, pit(4, 23, 3)),
  fBridge3: sg(36, { 6: "...............***.....f", 8: "...........xyqw...xyqw", 9: "........................===", 10: "....xyqw.....................xyqw" }, pit(3, 30, 3)),
  blinks4: sg(26, { 7: "............**", 9: "..........xyqw", 10: "....xyqw........xyqw", 11: "" }, pit(3, 19, 4)),
  // 사회: x 썰물에 드러나는 바위, y 밀물에 뜨는 배
  tBay: sg(28, { 8: "............**.........*", 11: ".s.........yyyy.......yyy" }, lay(pit(4, 21, 3), "......xxx........xxx")),
  tBay2: sg(26, { 6: "..........***", 8: "..........====", 11: "......yyy" }, lay(rpt(4) + rpt(6, ".") + rpt(4) + rpt(6, ".") + rpt(6), "................xxx")),
  tTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: ".........===...######", 6: "...............######", 7: "....===........######", 8: "...............######", 9: ".........===...######", 10: "...............######", 11: "...............######" }),
  tBay3: sg(34, { 6: "..........f.......f", 8: "............**..........**", 11: "...........yyyy.......yyyy" }, lay(pit(4, 27, 3), "......xxx........xxx........xx")),
  tBay4: sg(30, { 8: "............**.........*", 11: ".....yyyy........yyyy" }, lay(pit(3, 24, 3), "...........xxxx........xxx")),
  // 도덕: K 저울 발판 (왼쪽과 오른쪽이 짝)
  jScale: sg(25, { 7: ".......**.....**", 10: "..........K", 11: ".s" }, pit(6, 10, 9)),
  jScale2: sg(33, { 6: "............***", 10: "........K.........K" }, pit(4, 20, 9)),
  jTower: sg(26, { 4: "...................S", 6: ".................######", 7: ".................######", 8: ".................######", 9: "............K....######", 10: ".................######", 11: ".s...............######" }),
  jScale3: sg(33, { 5: "............f", 9: "..................K", 10: "........K" }, pit(4, 20, 9)),
  jScale4: sg(37, { 6: "...............m", 8: "..........*.........*", 10: "..........K.........K" }, pit(6, 20, 11)),
  // 국어: x 붓길(붓이 지나가면 나타나요), y 흐린 먹(가짜 발판), = 진짜 두루마리
  kBrush: sg(34, { 9: "..........*...*...*...*", 11: ".s" }, rpt(4) + rpt(26, "x") + rpt(4)),
  kFake: sg(30, { 6: "............**", 8: "...........===", 9: "................yyy", 10: "......===..yyy..===..===", 11: ".s" }, pit(4, 21, 5)),
  kTower: sg(24, { 1: ".................S", 3: "...............######", 4: "...............######", 5: ".........===...######", 6: "...............######", 7: "....===..yyy...######", 8: "...............######", 9: "....yyy..===...######", 10: "...............######", 11: "...............######" }),
  kBrush2: sg(36, { 6: "...............***", 8: ".............xxxxxxxx", 10: "....xxxxxxxxx........xxxxxxxxxxx", 11: "" }, pit(4, 28, 4)),
  kFake2: sg(32, { 5: "..............f", 8: "...........===..yyy..yyy", 9: "................===", 10: "......===..yyy.......===.===" }, pit(4, 25, 3)),
  kBrush3: sg(40, { 8: "............*.....*.....*", 9: "..................===" }, rpt(4) + rpt(14, "x") + "...." + rpt(14, "x") + rpt(4)),
  evAnswer: Object.assign(floor(18, {}), { ev: "answer" }),
});
Object.assign(SIGNS, {
  sIce: "파란 단추: 물이 얼음으로! 밟고 건너요", sHot: "빨간 단추: 얼음이 증기로! 뚜껑이 떠올라요", sSteam: "증기 위에 서면 몸이 떠올라요!",
  eSwap: "점프할 때마다 IN과 OUT이 바뀌어요!", eTower: "점프 한 번에 발판 하나씩, 꼭대기로!", fBridge: "숫자를 봐요. 1/4이 되면 왼쪽만 남아요!",
  tBay: "바닷물이 들어왔다 나갔다! 바위와 배를 번갈아 타요", jScale: "저울이 내려가기 전에 건너편으로!", jTower: "왼쪽 접시를 눌러 오른쪽을 올려요!", kBrush: "큰 붓을 따라 달려요. 먹은 금방 말라요!", kFake: "흐린 먹 발판은 가짜예요. 진한 것만 밟아요!",
});
