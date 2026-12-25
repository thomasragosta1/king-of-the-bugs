'use strict';
// ─────────────────────────────────────────────────────────────
// songs_b.js — the music of acts two to five: the ship, the desert, the city, the small world, the heart,
// the Depot and the end of everything (and the start of it again).
// The format is explained at the top of audio.js. Every song says where it hides THE HUM (1 5 6 3 2), except
// finalboss, which is the only tune in the world that doesn't have it, and finalking, which finally ANSWERS it.
// ─────────────────────────────────────────────────────────────

// ═════════════ the city ═════════════

// Mushi City at noon: slap bass, brass on the off-beats and a tune that crosses the road in threes (3+3+2).
// Section B: the church bells up on the skyline play the Hum over the traffic, one note a bar.
defSong('city',{bpm:124,key:'D',vol:.9,echo:{t:.75,fb:.28,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.3,pan:-.06,chorus:.25,echo:.2,verb:.12},
    alto:{inst:'pulse50',vol:.14,pan:.34,echo:.15,verb:.12},
    brass:{inst:'brass',vol:.19,pan:.2,at:'A3',verb:.2,pat:". . . x' . x' . ."},
    bells:{inst:'bell',vol:.26,pan:.42,verb:.45,echo:.25},
    keys:{inst:'soft',vol:.18,pan:-.35,at:'F#3',chorus:.6,verb:.15,pat:'x:3 x:3 x:2'},
    pick:{inst:'pluck',vol:.14,pan:.4,at:'D4',step:16,echo:.15,pat:'x1 . x3 x2 . x4 x3 . x1 . x3 x2 . x4 x5 x4'},
    bass:{inst:'bass',vol:.42,at:'E2',step:16,pat:'b . . b . . 8 . . b . . 5 . 8 .'},
    drums:{kit:1,vol:.38,pat:{k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',j:'....x.......x...'}},
  },
  A:{bars:8,ch:'Gmaj7 | A/G | F#m7 | Bm7 | Em7 | A7 | Dmaj7 | Am7 D7',
    lead:'F#5:3 D5:3 B4 D5 | E5:3 C#5:3 A4 C#5 | A5:3 G5 F#5 - E5 C#5 | D5:5 . F#5 A5 | B5:3 G5:3 E5 G5 | A5:3 E5:3 C#5 E5 | F#5 - A5 - D6:3 C#6 | A5:4 . F#5 A5 C6',
    alto:'.:8 | .:8 | .:8 | . . F#4 B4 D5 - . . | .:8 | .:8 | .:8 | . . E5 C5 A4 - . .'},
  A2:{like:'A',ch:'Gmaj7 | A/G | F#m7 | Bm7 | Em7 | A7 | D | D',
    lead:'F#5:3 D5:3 B4 D5 | E5:3 C#5:3 A4 C#5 | A5:3 G5 F#5 - E5 C#5 | D5:5 . F#5 A5 | B5:3 G5:3 E5 G5 | A5:3 C#6:3 E6 C#6 | D6:6 . . | .:8',
    alto:'D5:3 B4:3 G4 B4 | C#5:3 A4:3 E4 A4 | E5:3 E5 C#5 - A4 - | B4:5 . D5 F#5 | G5:3 E5:3 B4 E5 | E5:3 A5:3 G5 A5 | F#5 D5 A4 D5 F#5 A5 F#5 D5 | A4 - . . . . . .',
    drums:{C:'x...............|................*7',k:'x.....x...x.....|%|%|%|%|%|%|x...x...x.x.x.x.',s:'....x.......x...|%|%|%|%|%|%|....x..xx.x.xxxx',h:'x.xxx.xxx.xxx.xx',j:'....x.......x...'}},
  B:{bars:8,ch:'D | A/C# | Bm7 | F#m7 | Em7 | G/A A7 | Gmaj7 | A7sus4 A7',inst:{lead:'reed'},vol:{lead:.8},brass:'x:8',alto:'',
    bells:'D5:8 | A5:8 | B5:8 | F#5:8 | E5:8 | -:4 .:4 | .:8 | .:8',
    lead:'. A4 D5 E5 F#5:3 E5 | E5:3 C#5 A4:4 | . B4 D5 F#5 A5:3 F#5 | E5:3 C#5 A4 - C#5 - | . B4 E5 G5 B5:3 A5 | B5:3 G5 E5 - C#5 - | D5:3 F#5 B5 - A5 F#5 | D5:4 C#5 E5 G5 A5',
    drums:{k:'x...x...x...x...',c:'....x.......x...',H:'..x...x...x...x.',a:'x.xxx.xxx.xxx.xx'}},
  C:{bars:8,ch:'Bbmaj7 | C | Dmaj7 | Bm7 | Bbmaj7 | C | A7sus4 | A7',inst:{lead:'brass'},vol:{lead:1.05,pick:1.4},brass:'x:8',bass:'b:6 . b b:6 5 .',
    lead:'D5:3 F5 A5:4 | G5:3 E5 C5:4 | F#5:3 A5 C#6:4 | D6:3 B5 A5:4 | D5:3 F5 A5 - C6 - | G5:3 C6 E6:4 | D6:4 A5:4 | C#6 - A5 - G5 - E5 -',
    alto:'F4:4 D5:4 | E4:4 G4:4 | A4:4 F#4:4 | F#4:4 D5:4 | F4:4 D5:4 | E4:4 C5:4 | E4:4 D5:4 | E4:4 C#5:4',
    drums:{K:'x.......x.......',S:'....x.......x...',r:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  form:['A','A2','B','A2','C']});

// ═════════════ the desert ═════════════

// Nothing for forty miles and then more of it. A whistler, a guitar with a lot of road behind it, and Steinbeck
// the camel keeping time on two woodblocks. Section B: a far-off bell tolls the Hum (A E F C B) while the guitar talks.
defSong('desert',{bpm:92,key:'A harmonic',swing:.06,vol:1.1,echo:{t:1,fb:.42,lp:2100},
  tracks:{
    whistle:{inst:'whistle',vol:.36,glide:.13,echo:.35,verb:.4},
    guitar:{inst:'guitar',vol:.34,pan:-.25,echo:.3,verb:.3,at:'E3'},
    strings:{inst:'strings',vol:.18,pan:.2,verb:.45},
    bell:{inst:'bell',vol:.3,pan:.45,verb:.55,echo:.3},
    strum:{inst:'harp',vol:.16,pan:.35,at:'E3',verb:.25,pat:'. . x . . . x x'},
    pad:{inst:'pad',vol:.09,at:'E3',verb:.4,pat:'x:8'},
    bass:{inst:'tri',vol:.36,at:'E2',pat:'b:3 5 b:3 .'},
    drums:{kit:1,vol:.3,verb:.12,pat:{w:'x.....x.........',W:'........x.....x.',a:'x.o.x.o.x.o.x.o.',l:'x...............'}},
  },
  A:{bars:8,ch:'Am | Am | F | C | Dm | Am | F | E7sus4 E7',
    whistle:'A4 - ~E5:5 D5 | C5:3 B4 A4:4 | F4 - ~C5:5 B4 | G4:6 . . | D5 - F5 - /A5:3 G5 | E5:6 C5 D5 | A4:3 C5 F5 - E5 - | B4:4 G#4:4',
    guitar:"A3 . E3 A3 . C4 E3 . | A3 . E3 A3 . C4 B3 A3 | F3 . . A3 . C4 A3 . | G3 . C4 E4 . G4 E4 C4 | D3 . A3 D4 . F4 A3 . | A3 . E3 A3 . C4 E3 . | F3 . . A3 . C4 A3 . | E3 . B3 E4 D4 B3 G#3 E3"},
  B:{bars:8,ch:'Am | E/G# | F | C/E | Bm7b5/D | E7 | Am | E7',whistle:'',strum:"x' . . . x' . . .",
    bell:'A4:8 | E5:8 | F5:8 | C5:8 | B4:8 | -:4 .:4 | .:8 | .:8',vol:{guitar:1.25},
    guitar:". . A3 C4 /E4:3 D4 | B3:3 G#3 E3:4 | . . F3 A3 /C4:3 A3 | G3:3 C4 E4:4 | . . D4 F4 /A4:3 F4 | E4:3 D4 B3 - G#3 - | A3 - C4 - E4 - A4 - | /G#4:3 E4 B3:4\\"},
  A2:{like:'A',strings:'C4:8 | E4:8 | A4:8 | E4:4 G4:4 | F4:4 D4:4 | C4:4 E4:4 | F4:4 A4:4 | A4:4 G#4:4',
    drums:{w:'x.....x.........',W:'........x.....x.',a:'x.o.x.o.x.o.x.o.',K:'x...............',b:'........x.......'}},
  C:{bars:8,ch:'F | G | Em7 | Am | F | G | Am | Am',strum:'x:3 x:3 x:2',
    whistle:'A5:5 G5 F5 E5 | D5:4 ~G5:4 | B5:5 A5 G5 E5 | C5:4 ~E5:4 | F5:5 G5 A5 F5 | G5:4 ~D5:4 | ~A5:8 | -:4 .:4',
    strings:'C5:8 | B4:8 | G4:8 | E4:4 C5:4 | A4:4 C5:4 | B4:8 | C5:4 B4:4 | A4:6 . .',
    guitar:'.:8 | .:8 | .:8 | .:8 | .:8 | .:8 | . . E3 A3 C4 E4 A4 - | /G4:3 E4 C4 - A3 -',
    drums:{K:'x.........x.....',b:'....x.......x...',a:'x.o.x.o.x.o.x.o.',w:'x.....x.........',W:'........x.....x.',C:'x...............|................*7'}},
  form:['A','B','A2','C']});

// ═════════════ the ship ═════════════

// Section A: ancient, holy, unknowable. Each note of the Hum (C G A E D) floats as the third of a chord from
// a different planet (Ab, Eb, F, C, Bb). Then somebody presses a button, and it turns out to have been
// hold music all along: the same five notes as a bossa nova, and please stay on the line.
defSong('ship',{bpm:104,key:'C',vol:1.05,echo:{t:.75,fb:.5,lp:2400},
  tracks:{
    glass:{inst:'glass',vol:.34,pan:.15,echo:.4,verb:.6},
    choir:{inst:'choir',vol:.24,at:'D3',verb:.55,chorus:.3},
    theremin:{inst:'whistle',vol:.24,pan:-.2,glide:.3,echo:.35,verb:.5},
    harp:{inst:'harp',vol:.16,pan:-.35,at:'G3',verb:.35,echo:.25},
    flute:{inst:'flute',vol:.36,pan:-.08,echo:.12,verb:.15},
    keys:{inst:'organ',vol:.13,pan:.28,at:'E3',verb:.1},
    chime:{inst:'box',vol:.26,pan:.4,verb:.3},
    bass:{inst:'sub',vol:.38,at:'D2',pat:'b:8'},
    drums:{kit:1,vol:.3,verb:.1},
  },
  A:{bars:8,ch:'Abmaj7 | Ebmaj7 | Fmaj7 | Cmaj7 | Bbmaj7 | Bbmaj7 | Dm7 | G7sus4',choir:'x:8',
    glass:'C5:8 | G5:8 | A5:8 | E5:8 | D5:8 | -:8 | .:8 | .:8',harp:'.:8 | .:8 | .:8 | .:8 | .:8 | . . x1 x2 x3 x4 x5 x6 | x7:2 .:6 | .:8',
    drums:{z:'x...............',y:'................|x...............',i:'............o.o.'}},
  A2:{like:'A',harp:'x1 x2 x3 x4 x5 x4 x3 x2',
    theremin:'Eb5:4 ~G5:4 | ~D5:6 . . | ~E5:4 ~C5:4 | ~B4:6 . . | ~F5:4 ~A5:4 | ~Bb5:6 . . | ~A5:4 ~F5:4 | ~G5:4 .:4',
    chime:'.:8 *7 | .:4 G5 E5 C5 .',drums:{z:'x...............|................*6|x...............',i:'............o.o.|%|%|%|%|%|%|................'}},
  H:{bars:8,ch:'Cmaj7 | G/B | Am7 | Em7 | Dm7 | G7 | Em7 A7 | Dm7 G7',keys:". x' . x' . . x' .",bass:'b:3 5 5:3 b',
    flute:'C5:3 D5 E5 - C5 - | G5:3 A5 G5 - D5 - | A5:3 B5 C6 - A5 - | E5:3 D5 B4 - G4 - | D5:3 E5 F5 - A5 - | B5:3 A5 G5 - F5 - | E5 G5 B5 G5 C#5 E5 G5 A5 | F5 - D5 - B4 - . .',
    drums:{k:'x..x....x..x....',i:'x..x..x...x..x..',a:'x.oox.oox.oox.oo'}},
  H2:{like:'H',ch:'Fmaj7 | Fm6 | Em7 | A7 | Dm7 | G7 | C6 | C6',
    keys:". x' . x' . . x' . *6 | . x' . x' . . x' . | .:8",bass:'b:3 5 5:3 b *6 | b:3 5 5:3 b | .:8',
    flute:'A5:3 C6 A5 - E5 - | Ab5:3 C6 Ab5 - F5 - | G5:3 B5 G5 - D5 - | E5:3 C#5 E5 - G5 - | F5 E5 D5 C5 D5 - F5 A5 | B5 A5 G5 F5 D5 - B4 D5 | C5:5 . . . | .:8',
    chime:'.:8 *7 | . . G5 E5 G5 . . .',drums:{k:'x..x....x..x....|%|%|%|%|%|%|................',i:'x..x..x...x..x..|%|%|%|%|%|%|............x...',a:'x.oox.oox.oox.oo|%|%|%|%|%|%|................'}},
  form:['A','A2','H','H2']});

// ═════════════ under everything ═════════════

// Down through the glowing roots. The bass walks the Hum in minor (Eb Bb B Gb F): you are inside it now.
// Section C is what the mycelium remembers: scraps of home, the woods, Lilyport and the city go by in the dark,
// every one of them in the same key, because they always were.
defSong('underroot',{bpm:78,key:'Ebm',vol:1.02,echo:{t:.75,fb:.52,lp:2000},
  tracks:{
    glow:{inst:'glass',vol:.34,pan:.05,echo:.32,verb:.5},
    choir:{inst:'choir',vol:.26,verb:.55,chorus:.4},
    echoes:{inst:'box',vol:.3,pan:-.3,echo:.45,verb:.5},
    mar:{inst:'marimba',vol:.3,pan:.36,at:'Bb3',step:16,echo:.3,verb:.3,pat:'x1 . . x3 . . x2 . x4 . . x3 . . x5 .'},
    pad:{inst:'pad',vol:.13,at:'Gb3',verb:.45,pat:'x:8'},
    bass:{inst:'sub',vol:.42,at:'Eb2',verb:.08,pat:'b:5 b 5 .'},
    drums:{kit:1,vol:.28,verb:.3,echo:.15,pat:{l:'x.....x.........',i:'........o.....o.',a:'....o.......o...'}},
  },
  A:{bars:8,ch:'Ebm7 | Bbm7 | Bmaj7 | Gbmaj7 | Fm7b5 | Bb7sus4 | Ebm7 | Ebm7',
    glow:'Bb4 - Eb5 - Gb5:3 F5 | Db5:6 . . | Eb5 - Gb5 - Bb5:3 Ab5 | F5:6 . . | Ab5:3 Gb5 F5 - B4 - | Eb5:4 F5:4 | Gb5:6 F5 Eb5 | Bb4:6 . .'},
  A2:{like:'A',ch:'Ebm7 | Bbm7 | Bmaj7 | Gbmaj7 | Fm7b5 | Bb7 | Ebm7 | Ebm7',
    glow:'Bb4 - Eb5 - Gb5:3 F5 | Db5:6 . . | Eb5 - Gb5 - Bb5:3 Ab5 | F5:6 . . | Ab5:3 Gb5 F5 - B4 - | D5:4 F5:4 | Eb5:6 . . | .:8',
    choir:'Gb4:8 | F4:8 | Eb4:8 | F4:8 | Eb4:8 | F4:4 D4:4 | Gb4:8 | F4:6 . .',
    drums:{l:'x.....x...x.....',i:'....o...o.....o.',a:'o.x.o.x.o.x.o.x.'}},
  B:{bars:8,ch:'Bmaj7 | Db | Ebm | Ebm7/Db | Bmaj7 | Db | Gb | Bb7',inst:{mar:'harp'},vol:{mar:.8},mar:'x1 x2 x3 x4 x5 x6 x7 x8 x7 x6 x5 x4 x5 x4 x3 x2',
    choir:'Gb4:4 Bb4:4 | Ab4:3 Bb4 Db5:4 | Eb5:6 Db5 Bb4 | Gb4:8 | Bb4:4 Eb5:4 | Db5:3 Eb5 F5:4 | Bb4:4 Gb4:4 | F4:4 D4:4',
    glow:'.:4 . . Bb5 Eb6 | Db6:4 .:4 | .:4 . . Gb5 Bb5 | Db6:4 .:4 | .:4 . . Bb5 Gb5 | Ab5:4 .:4 | F5:3 Gb5 F5 - Db5 - | D5:4 F5:4',
    drums:{l:'x.........x.....',a:'x.o.x.o.x.o.x.o.',i:'....o.......o...'}},
  C:{bars:8,ch:'Gb | Ebm | Gb/Bb | Bmaj7 | Gb/Db | Abm7 | Bmaj7 | Bb7sus4 Bb7',glow:'',bass:'b:8',drums:{l:'x...............',i:'............o...'},
    echoes:'Gb4 - Bb4 - Db5 - Eb5 Db5 | Eb5:3 Bb4 Eb5 F5 Gb5 - | Db5:3 Bb4 Db5 - Eb5 - | Bb5:3 Gb5:3 Eb5 Gb5 | Gb4 - Db5 - Eb5 - Bb4 - | Ab4:6 . . | .:8 | .:8',
    choir:'.:8 *5 | .:4 Eb5:4 | Bb4:4 Gb4:4 | F4:4 D4:4'},
  form:['A','A2','B','C']});

// MOTHER. The Hum in full, sung by the thing that has been singing it for four hundred million years.
// First alone; then the whole world joins in under it; then she sings it as a round with herself, the second voice
// two notes behind the first. It still stops on the fifth note. She is waiting for you to finish it.
defSong('mother',{bpm:60,key:'F',vol:1.2,echo:{t:1,fb:.45,lp:2200},
  tracks:{
    voice:{inst:'hum',vol:.44,glide:.2,echo:.22,verb:.6},
    choir:{inst:'choir',vol:.3,pan:.18,glide:.2,verb:.6,chorus:.3},
    strings:{inst:'strings',vol:.26,pan:-.15,verb:.5},
    box:{inst:'box',vol:.24,pan:.35,echo:.3,verb:.5},
    harp:{inst:'harp',vol:.17,pan:-.35,at:'A3',step:16,verb:.4,echo:.15},
    pad:{inst:'pad',vol:.13,at:'F3',verb:.5,pat:'x:8'},
    bass:{inst:'sub',vol:.42,at:'F1',pat:'b:8',verb:.1},
    drums:{kit:1,vol:.2,verb:.4},
  },
  A:{bars:8,ch:'F C/E | Dm7 | Am7 Gm7 | Gm7 | F/A | Bbmaj7 | Gm7 | C7sus4',
    voice:'F3:4 ~C4:4 | ~D4:8 | ~A3:4 ~G3:4 | -:6 . . | .:8 *4',
    box:'.:8 *4 | . . C5 F5 G5 - A5 - | F5:3 D5 C5:4 | . . Bb4 D5 F5 - A5 - | G5:6 . .',strings:'.:8 *4 | C4:8 | D4:8 | Bb3:4 D4:4 | C4:8',drums:{l:'x...............|................*7'}},
  B:{bars:8,ch:'F | C/E | Dm7 | Am/C | Gm7 | Gm7 | Bbmaj7 | C7sus4 C7',harp:'x1:2 x2:2 x3:2 x4:2 x5:2 x4:2 x3:2 x2:2',
    voice:'F3:8 | ~C4:8 | ~D4:8 | ~A3:8 | ~G3:8 | -:8 | .:8 | .:8',choir:'.:8 | .:8 | F4:8 | E4:8 | D4:8 | Bb4:8 | D5:8 | C5:4 Bb4:4',
    strings:'A4:4 C5:4 | G4:3 A4 C5:4 | F5:6 E5 D5 | C5:6 A4 C5 | Bb4:3 C5 D5 - F5 - | G5:6 F5 D5 | A5:4 F5:4 | G5:4 E5:4',
    drums:{l:'x.........x.....',r:'x.......x.......'}},
  C:{bars:8,ch:'F | C/E | Dm7 | C | Bbmaj7 | Dm7 | Gm7 | C7sus4',harp:'x1 x2 x3 x4 x5 x6 x7 x8 x7 x6 x5 x4 x5 x4 x3 x2',vol:{voice:1.1,choir:1.2},
    voice:'F3:8 | ~C4:8 | ~D4:8 | ~G3:8 | F3:8 | ~C4:8 | ~D4:4 ~A3:4 | ~G3:8',choir:'[A4 C5]:8 | [G4 C5]:8 | F4:8 | ~C5:8 | ~D5:8 | ~A4:8 | ~G4:8 | -:8',
    strings:'F5:3 G5 A5 - C6 - | G5:6 E5 G5 | A5:4 F5:4 | E5:3 F5 G5:4 | F5:4 A5:4 | F5:3 G5 A5 - C6 - | Bb5:4 F5:4 | F5:8',
    box:'.:8 *6 | . . D6 - Bb5 - G5 - | . . C5 F5 G5 - . .',drums:{l:'x.........x.....',r:'x...x...x...x...',C:'x...............|................*7'}},
  form:['A','B','C']});
