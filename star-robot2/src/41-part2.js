/* ============ 2편 자료: 열 섬, 열 대빵, 새 기술, 새 스테이지 조각 ============
   segs가 있는 섬만 들어갈 수 있어요. 새 섬은 theme, pattern, segs를 채우면 열려요 */
Object.assign(WEAPONS, {
  music: { name: "박자 파동", O: "#4f9aff", o: "#1f4fb8", desc: "박자에 딱 맞춰 쓰면 힘이 두 배!" },
});
WORDER.length = 0; WORDER.push("buster", "music");
const isle = (id, sub, name, kind, art, weak, col, o) => Object.assign({ id, sub, name, kind, art, weak, col, theme: "wind", tip: "아직 준비 중인 섬이에요. 곧 열려요!" }, o);
BOSSES.length = 0; BOSSES.push(
  isle("kor", "국어", "묵두루", "먹물 학자 두루미", "crane", "prac", "#5a6a9a"),
  isle("eng", "영어", "앵글리", "따라쟁이 앵무새", "parrot", "moral", "#e8404a"),
  isle("math", "수학", "각도칸", "컴퍼스 거미", "spider", "soc", "#7a4fd8"),
  isle("soc", "사회", "지구르", "지구를 진 거북", "turtle", "pe", "#4fae5a"),
  isle("sci", "과학", "플라스콘", "실험광 카멜레온", "chameleon", "music", "#1fa89a"),
  isle("moral", "도덕", "양심록", "저울 뿔 사슴", "deer", "art", "#a8c0e8"),
  isle("prac", "실과", "뚝딱쿤", "살림꾼 너구리", "raccoon", "math", "#c07a3a"),
  isle("art", "미술", "팔레트핀", "물감 꼬리 공작", "peacock", "kor", "#ff7ac0"),
  isle("pe", "체육", "캥코치", "호루라기 캥거루", "kangaroo", "sci", "#ff8a1f"),
  isle("music", "음악", "마에스고래", "오르간 지휘자", "whale", "eng", "#4f8aff", {
    theme: "music", fly: true, beat: true, w: 32, h: 46, tip: "발판이 박자에 맞춰 나타나요. 음악을 들어 봐요!",
    pattern: ["hover", "staff", "swoop", "baton", "hover", "notes+baton"], rage: ["staff+baton", "encore", "hover", "swoop+notes", "restkeys"], fury: ["encore+baton", "restkeys", "staff+notes", "swoop+swoop", "encore+restkeys"],
    segs: ["start", "mPad", "stars1", "mBeam", "wave", "mPit", "check", "mStairs", "mTower", "flat", "mDrum", "vaultD", "golem", "check", "mFast", "mBeam", "mCross", "corridor", "flat2", "room"] }),
);
ALL.length = 0; ALL.push(...BOSSES, FINAL);
const FLYK = { bat: 1, eagle: 1, whale: 1 };
const TALK2 = {

  music: [["b", "쉿! 박자를 세는데 누가 발소리를 내는가!"], ["h", "시간표를 돌려줘. 음악 시간이 사라졌잖아!"], ["b", "좋다. 내 지휘를 끝까지 따라올 수 있겠나?"]],
};
THEMES.music = { beat: true, keys: true, sky: ["#0a0e3a", "#1c2a78", "#4a5ab8"], far: ["#2a2a6a", "#1c1c50", "#12123a"], blk: ["#8a84b0", "#565078", "#2c2a48"], top: ["#ffe9a8", "#c89a3c"], style: "brick", bg: "castle", amb: "note", en: { a: "#e0a030", b: "#2a2a5a", c: "#8fd8ff" } };

/* 박자 발판: x 앞 네 박, y 뒤 네 박 / q 앞 두 박, w 뒤 두 박 */
Object.assign(SEG, {
  mPad:    floor(20, { 6: "............***.....", 7: "............xxx.....", 9: ".......**...........", 10: "...xxx.yyy..........", 11: ".s..............e..." }),
  mPit:    { w: 24, r: { 8: "........**....**........", 10: "...xxx..yyy..xxx..yyy...", 12: "###..................###", 13: "###..................###" } },
  mBeam:   floor(20, { 0: ".....z....z....z....", 9: ".......*....*.......", 11: ".s.............p...." }),
  mStairs: floor(26, { 4: "................*.........", 5: "...............===........", 6: "..........................", 7: "............xx............", 8: "............**......##....", 9: ".........##.........##....", 10: ".....##..##....##...##..e.", 11: ".....##..##.u..##...##...." }),
  mTower:  floor(20, { 1: "..............S.....", 3: "............######..", 4: "............######..", 5: ".......yyy..######..", 6: "............######..", 7: "...xxx......######..", 8: "............######..", 9: "........yyy.........", 10: "....................", 11: ".s.xxx.............." }),
  mDrum:   { w: 22, r: { 4: ".......***....***.....", 6: ".......xxx....yyy.....", 11: "..j........h..........", 12: "#####....#####...#####", 13: "#####....#####...#####" } },
  mFast:   { w: 28, r: { 6: "............f...............", 8: "....**.......***.......**...", 10: "...qqq..www..===..qqq..www..", 12: "##..........................", 13: "##.........................." } },
  mCross:  { w: 26, r: { 5: "............***...........", 7: "............qqq...........", 8: "........www......www......", 10: "...qqq..............qqq...", 11: "..........................", 12: "###....................###", 13: "###....................###" } },
  evKeys:  Object.assign(floor(18, {}), { ev: "keys" }),
});
SEG.mFast.r[12] = "##..........................".slice(0, 26) + "##"; SEG.mFast.r[13] = SEG.mFast.r[12];
Object.assign(SIGNS, { mPad: "박자에 맞춰 발판이 나타나요. 위쪽 불빛을 봐요!", mBeam: "소리 기둥이 멈추는 박자에 지나가요!", mTower: "발판을 타고 올라가면 교과서 조각이!" });
