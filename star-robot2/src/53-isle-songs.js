/* 섬마다 다른 노래와 싸움 노래 */
Object.assign(SONGS, {
  sci: M(5203, 128, "dorian", 57, [0, 3, 5, 4], [5, 3, 0, 6], { drum: "trap", bass: "sync", lead: "chip", lead2: "saw", soft: "bell", arp: "jump", arpw: "square" }),
  boss_sci: M(5219, 164, "phryg", 57, [0, 1, 0, 5], [3, 1, 5, 4], { drum: "blast", bass: "octave", lead: "saw", lead2: "chip", soft: "pluck", arp: "up", heavy: true }),
  eng: M(5303, 142, "major", 65, [0, 3, 4, 0], [5, 1, 3, 4], { drum: "samba", bass: "walk", lead: "brass", lead2: "flute", soft: "marimba", arp: "alberti", sw: 0.18 }),
  boss_eng: M(5323, 170, "mixo", 60, [0, 6, 3, 0], [3, 0, 6, 4], { drum: "gallop", bass: "drive", lead: "brass", lead2: "chip", soft: "flute", arp: "jump", heavy: true }),
  math: M(5407, 120, "lydian", 58, [0, 1, 0, 4], [3, 1, 5, 4], { len: 12, drum: "waltz", bass: "waltz", lead: "harp", lead2: "bell", soft: "marimba", arp: "wave", lift: 0 }),
  boss_math: M(5431, 158, "harm", 55, [0, 5, 1, 4], [3, 0, 5, 4], { drum: "four", bass: "gallop", lead: "organ", lead2: "chip", soft: "harp", arp: "up", arpw: "square", heavy: true }),
  soc: M(5503, 124, "dorian", 55, [0, 6, 3, 0], [2, 3, 6, 4], { drum: "taiko", bass: "drive", lead: "flute", lead2: "brass", soft: "harp", arp: "fall" }),
  boss_soc: M(5519, 150, "minor", 52, [0, 6, 5, 4], [3, 5, 6, 0], { drum: "march", bass: "pump", lead: "brass", lead2: "guitar", soft: "voice", arp: "fall", heavy: true }),
  moral: M(5603, 108, "major", 62, [0, 4, 5, 2], [3, 0, 3, 4], { drum: "soft", bass: "long", lead: "string", lead2: "voice", soft: "harp", arp: "wave", arpw: "triangle" }),
  boss_moral: M(5623, 156, "harm", 60, [0, 5, 3, 4], [5, 2, 3, 4], { len: 12, drum: "waltzrock", bass: "drive", lead: "string", lead2: "organ", soft: "voice", arp: "up", heavy: true }),
  kor: M(5701, 116, "dorian", 58, [0, 0, 3, 4], [3, 6, 0, 4], { len: 12, drum: "waltz", bass: "pump", lead: "flute", lead2: "string", soft: "pluck", arp: "alberti", lift: 0 }),
  boss_kor: M(5717, 160, "minor", 57, [0, 3, 6, 0], [5, 6, 3, 4], { drum: "taiko", bass: "gallop", lead: "flute", lead2: "guitar", soft: "pluck", arp: "jump", heavy: true }),
});
