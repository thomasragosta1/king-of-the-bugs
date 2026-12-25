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
defSong('mother',{bpm:60,key:'F',vol:.71,echo:{t:1,fb:.45,lp:2200},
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
  C:{bars:8,ch:'F | C/E | Dm7 | C | Bbmaj7 | Dm7 | Gm7 F/A | C7sus4',harp:'x1 x2 x3 x4 x5 x6 x7 x8 x7 x6 x5 x4 x5 x4 x3 x2',vol:{voice:1.1,choir:1.2},
    voice:'F3:8 | ~C4:8 | ~D4:8 | ~G3:8 | F3:8 | ~C4:8 | ~D4:4 ~A3:4 | ~G3:8',choir:'[A4 C5]:8 | [G4 C5]:8 | F4:8 | ~C5:8 | ~D5:8 | ~A4:8 | ~G4:8 | -:8',
    strings:'F5:3 G5 A5 - C6 - | G5:6 E5 G5 | A5:4 F5:4 | E5:3 F5 G5:4 | F5:4 A5:4 | F5:3 G5 A5 - C6 - | Bb5:4 F5:4 | F5:8',
    box:'.:8 *6 | . . D6 - C6 - A5 - | . . C5 F5 G5 - . .',drums:{l:'x.........x.....',r:'x...x...x...x...',C:'x...............|................*7'}},
  form:['A','B','C']});

// ═════════════ the end of the world ═════════════

// THE AUDITOR. Seven eighths to the bar (2+2+3), because the machine was assembled without the last screw. Typewriters,
// rubber stamps, a riff that only knows its neighbours. Section B is the polite part: the same three notes on glass,
// one floor lower every bar. Section C goes up again in exact, joyless steps of three. There is no Hum in it. Listen.
defSong('finalboss',{bpm:164,key:'E phrygian',beats:3.5,cut:true,vol:.8,echo:{t:.5,fb:.25,lp:2400},
  tracks:{
    lead:{inst:'saw',vol:.3,echo:.14,verb:.12},
    brass:{inst:'brass',vol:.24,pan:.22,verb:.25},
    glass:{inst:'bell',vol:.26,pan:-.2,verb:.4,echo:.25},
    organ:{inst:'organ',vol:.13,pan:-.3,at:'E3',verb:.25},
    gears:{inst:'pulse12',vol:.13,pan:.4,at:'E4',step:16,pat:'x1 x2 x3 x2 x1 x2 x3 x2 x1 x2 x3 x4 x3 x2'},
    bass:{inst:'bass',vol:.42,at:'E1',pat:'b b 8 b b b 8'},
    low:{inst:'tri',vol:.2,at:'E2',pat:'b:4 b:3'},
    drums:{kit:1,vol:.42,pat:{K:'x...x.........',S:'........x.....',h:'x.x.x.x.x.x.x.',i:'..xx..x...xx.o'}},
  },
  I:{bars:4,ch:'Em | Em | F | B7',lead:'.:7 | .:7 | .:7 | D#5 F#5 A5 B5 D#6 F#6 A6',gears:'. . x3 . . . x3 . . . x3 x4 . . | x1 . x3 . x1 . x3 . x1 . x3 x4 x3 . | x1 x2 x3 x2 x1 x2 x3 x2 x1 x2 x3 x4 x3 x2 | %',bass:"b' .:3 b' .:2 | b' .:3 b' .:2 | b' . b' . b' b b | b' b' b' b' b' b' b'",
    drums:{K:'x...x.........|x...x.........|x...x...x.....|x.x.x.x.xxxxxx',S:'..............|........x.....|........x.....|....x...x.x.x.',i:'x.xx.xx.x.xx.x',C:'x.............|..............*3'}},
  A:{bars:8,ch:'Em | Em | F | F | Em | Em | Bb | B7',
    lead:'E5:2 E5:2 F5 E5 D#5 | E5:2 B4:2 Bb4:3 | F5:2 F5:2 Gb5 F5 E5 | F5:2 C5:2 B4:3 | E5:2 G5:2 Bb5 A5 G5 | B5:2 G5:2 E5:3 | D5:2 F5:2 Bb5:3 | A5 F#5 D#5 B4 D#5 F#5 A5',
    drums:{C:'x.............|..............*7',K:'x...x.........',S:'........x.....',h:'x.x.x.x.x.x.x.',i:'..xx..x...xx.o'}},
  A2:{like:'A',vol:{lead:.9},
    brass:"[E4 G4 B4]' . . . [E4 G4 B4]:3 | . . [E4 G4]' . [E4 G4 Bb4]:3 | [F4 A4 C5]' . . . [F4 A4 C5]:3 | . . [F4 A4]' . [F4 G#4 B4]:3 | [E4 G4 B4]' . . . [G4 B4 E5]:3 | [G4 B4 E5]:4 [E4 G4 B4]:3 | [F4 Bb4 D5]:4 [F4 Bb4 D5]:3 | [F#4 A4 B4]:4 [A4 B4 D#5]:3",
    drums:{K:'x...x.....x...',S:'....x...x.....',h:'x.x.x.x.x.x.x.',i:'..xx..x...xx.o',C:'x.............|..............*3'}},
  B:{bars:8,ch:'Em | Eb | D | Db | C | B | Bb | B7',lead:'',organ:'x:7',gears:'',bass:'b:4 b:3',low:'',
    glass:'G5:2 B5:2 E6:3 | G5:2 Bb5:2 Eb6:3 | F#5:2 A5:2 D6:3 | F5:2 Ab5:2 Db6:3 | E5:2 G5:2 C6:3 | D#5:2 F#5:2 B5:3 | D5:2 F5:2 Bb5:3 | D#5 F#5 A5 B5 D#6 B5 A5',
    drums:{i:'x.xx.xx.x.xx.x',K:'x.............',W:'........x.....'}},
  C:{bars:8,ch:'Em | Gm | Bbm | C#m | Em | Gm | Bbm | B7',vol:{gears:1.4},organ:'x:7',
    lead:'B4:2 G4:2 E4 F#4 G4 | D5:2 Bb4:2 G4 A4 Bb4 | F5:2 Db5:2 Bb4 C5 Db5 | G#5:2 E5:2 C#5 D#5 E5 | B5:2 G5:2 E5 F#5 G5 | D6:2 Bb5:2 G5 A5 Bb5 | F6:2 Db6:2 Bb5 C6 Db6 | D#6 B5 A5 F#5 D#5 F#5 A5',
    brass:'G3:4 B3:3 | Bb3:4 D4:3 | Db4:4 F4:3 | E4:4 G#4:3 | G4:4 B4:3 | Bb4:4 D5:3 | Db5:4 F5:3 | D#5:7',
    drums:{K:'x...x...x...x.|%|%|%|%|%|%|x.x.x.x.x.x.x.',S:'....x.......x.|%|%|%|%|%|%|xxxxxxxxxxxxxx',H:'..x...x...x...',C:'x.............|..............*3'}},
  form:['I','A','A2','B','C','A2'],loop:1});

// KING. One very small music box plays the Hum by itself; a voice joins; and then everybody you ever met.
// A  the tune from home, with the whole world humming under it, one note a bar.
// B  Jesse's chorus, the one that always stopped a note short (rival, section C). This time somebody plays the note.
// C  the great city's hook over the bees' trumpets.
// D  G D E B A … and G. The sixth note. Four hundred and nineteen million years, and it was only ever one step away.
defSong('finalking',{bpm:128,key:'G',cut:true,vol:.7,echo:{t:.75,fb:.3,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.36,pan:-.06,chorus:.3,echo:.2,verb:.16},
    alto:{inst:'pulse50',vol:.17,pan:.34,echo:.15,verb:.12},
    brass:{inst:'brass',vol:.22,pan:-.24,at:'B3',verb:.28},
    choir:{inst:'choir',vol:.29,pan:.1,chorus:.4,verb:.5},
    voice:{inst:'hum',vol:.27,glide:.12,verb:.5,echo:.2},
    box:{inst:'box',vol:.34,pan:.3,verb:.4,echo:.25},
    harp:{inst:'pluck',vol:.15,pan:-.4,at:'G4',step:16,echo:.12,pat:'x1 x3 x2 x4 x3 x5 x4 x3 x1 x3 x2 x4 x3 x5 x4 x2'},
    strings:{inst:'strings',vol:.13,at:'D4',verb:.3,pat:'x:8'},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b b 8 b b 8 b 5'},
    drums:{kit:1,vol:.42,pat:{k:'x...x..xx...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  },
  I:{bars:8,ch:'G | D/F# | Em7 | Bm7 | Am7 | Am7 | C | D7',harp:'.:16 *4 | x1 x2 x3 x4 x5 x4 x3 x2 x1 x2 x3 x4 x5 x4 x3 x2',strings:'.:8 *4 | x:8 *4',bass:'.:8 *4 | b:8 *2 | b b b b b b b b | %',
    box:'G5:8 | D6:8 | E6:8 | B5:8 | A5:8 | -:4 .:4 | .:8 | .:8',voice:'.:8 | .:8 | .:8 | .:4 B4:4 | A4:8 | -:4 D4:4 | E4:4 G4:4 | A4:4 F#4:4',brass:'.:8 *6 | [G4 C5 E5]:8 | [A4 D5 F#5]:8',
    drums:{r:'................*4|x...x...x...x...*4',k:'................*4|x.......x.......|%|x...x...x...x...|x.x.x.x.xxxxxxxx',s:'................*6|....x.......x...|x...x.x.xxxxxxxx',y:'................*3|x...............|................*4',z:'................*4|x...............|................*3'}},
  A:{bars:8,ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 | D7',
    lead:'G4 - B4 - D5 - E5 D5 | D5:3 B4 A4:4 | G4 - B4 - E5 - F#5 G5 | F#5:3 E5 D5:4 | E5 - G5 - E5 - D5 C5 | D5:3 C5 B4 - G4 - | A4 - C5 - B4 - A4 G4 | A4:5 . E5 F#5',
    choir:'[G4 B4]:8 | [D4 D5]:8 | [E4 E5]:8 | [B3 B4]:8 | [A3 A4]:8 | -:6 . . | .:8 | .:8',voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:6 . . | .:8 | .:8',
    alto:'.:4 . D5 B4 G4 | .:4 D4 F#4 A4 F#4 | .:4 . E5 B4 G4 | .:4 F#4 A4 B4 A4 | G4:4 C5:4 | B4:4 G4:4 | E4:4 G4:4 | . . F#4 A4 C5 - A4 -',
    drums:{C:'x...............|................*7',k:'x...x..xx...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',j:'....x.......x...'}},
  B:{bars:8,ch:'G | Bm/D | C | G/B | Am7 | D7sus4 | C | D7',brass:"x:3 x:3 x:2",
    lead:'G5:6 A5 B5 | D6:6 C6 D6 | E6:5 D6 C6 G5 | B5:6 . . | .:8 | .:4 . D5 F#5 A5 | G5 - E5 C6:3 B5 A5 | F#5 - A5 - C6 - D6 -',
    box:'.:8 *4 | A5:4 A6:4 | -:4 .:4 | .:8 | .:8',voice:'.:8 *4 | A4:8 | -:4 .:4 | .:8 | .:8',choir:'.:8 *4 | [E4 A4]:8 | [D4 G4]:4 [D4 A4]:4 | [G4 C5]:8 | [F#4 D5]:8',
    alto:'G4 . D5 . E5 . B4 . | A4:3 . F#4 . A4 . | G4 . G4 A4 E4:3 . | D4 . G4 . B4:3 . | .:8 | .:4 . A4 C5 D5 | E5:4 G4:4 | A4:4 F#4:4',
    drums:{C:'x...............|................*3',k:'x...x.x.x...x.x.',s:'....x.......x...',H:'..x...x...x...x.'}},
  C:{bars:8,ch:'Cmaj7 | D/C | Bm7 | Em7 | Am7 | D7 | G/B | C D7',
    lead:'B5:3 G5:3 E5 G5 | A5:3 F#5:3 D5 F#5 | D6:3 C6 B5 - A5 F#5 | G5:5 . B5 D6 | E6:3 C6:3 A5 C6 | D6:3 A5:3 F#5 A5 | B5 - D6 - G5:3 F#5 | E5 - G5 - F#5 - A5 -',
    brass:"[E4 G4]:3 [G4 C5] [G4 C5]' . [G4 C5]' . | [F#4 A4]:3 [A4 D5] [A4 D5]' . [A4 D5]' . | [D4 F#4]:3 [F#4 B4] [F#4 B4]' . [F#4 B4]' . | [E4 G4]:3 [G4 B4] [G4 B4]' . [G4 B4]' . | [E4 A4]:3 [A4 C5] [A4 C5]' . [A4 C5]' . | [F#4 A4]:3 [A4 D5] [A4 D5]' . [A4 D5]' . | [G4 B4]:4 [G4 D5]:4 | [G4 C5]:4 [F#4 C5]:4",
    drums:{k:'x.....x...x.....|%|%|%|%|%|%|x...x...x.x.x.x.',s:'....x.......x...|%|%|%|%|%|%|x.x.x.x.xxxxxxxx',h:'x.xxx.xxx.xxx.xx',j:'x.x.x.x.x.x.x.x.'}},
  D:{bars:8,ch:'G | D/F# | Em7 | Bm7 | Am7 | D7sus4 D7 | G | G',brass:'[B3 G4]:8 | [A3 D4 F#4]:8 | [B3 E4 G4]:8 | [B3 D4 F#4]:8 | [A3 C4 E4]:8 | [A3 D4 G4]:4 [A3 C4 F#4]:4 | [B3 D4 G4]:6 . . | [D4 G4 B4]:4 .:4',strings:'x:8',
    voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:8 | G4:8 | -:4 .:4',choir:'[G4 B4]:8 | [D4 D5]:8 | [E4 E5]:8 | [B3 B4]:8 | [A3 A4]:8 | -:8 | [G4 B4 D5]:8 | -:4 .:4',
    lead:'.:4 . B5 A5 G5 | .:4 . A5 F#5 D5 | .:4 . G5 B5 E6 | D6:4 . F#5 B5 D6 | C6:3 B5 A5 - E5 - | G5:4 F#5 - A5 - | G5:6 D5 G5 | B5 - A5 - G5 - D5 -',
    box:'.:8 *6 | G6:4 D6 G6 B6 D7 | G7:4 .:4',alto:'B4:4 G4:4 | A4:4 F#4:4 | G4:4 B4:4 | F#4:4 D4:4 | E4:4 C5:4 | C5:4 C5:4 | . D4 G4 B4 D5 B4 G4 B4 | . D4 G4 B4 D5 - B4 -',
    drums:{C:'x...............|................*5|x...............|................',k:'x...x...x...x...|%|%|%|%|x.x.x.x.xxxxxxxx|x...x..xx...x...|x...x...x...x...',s:'....x.......x...|%|%|%|%|x...x...x.x.xxxx|....x.......x...|....x..xx.x.xxxx',H:'..x...x...x...x.',z:'................*6|x...x...x...x...|................',j:'x.x.x.x.x.x.x.x.'}},
  form:['I','A','B','C','D'],loop:1});

// Goodbyes, the good kind. It starts as the music box from 'memory' (same notes, same hill), only now every question
// has an answer: G D E B A … G. Section B is the tune from home, taken slowly, so as not to miss any of it.
defSong('ending',{bpm:72,key:'G',vol:1.05,echo:{t:1,fb:.35,lp:2400},
  tracks:{
    box:{inst:'box',vol:.44,pan:-.06,echo:.24,verb:.45},
    flute:{inst:'flute',vol:.34,pan:.15,echo:.2,verb:.4},
    voice:{inst:'hum',vol:.32,pan:-.12,glide:.12,verb:.5,echo:.15},
    strings:{inst:'strings',vol:.24,pan:.12,verb:.45},
    harp:{inst:'harp',vol:.2,pan:-.3,at:'G3',verb:.35,pat:'x1 x2 x3 x4 x5 x4 x3 x2'},
    pad:{inst:'pad',vol:.11,at:'D3',verb:.4,pat:'x:8'},
    bass:{inst:'sub',vol:.38,at:'E2',pat:'b:5 b 5 .'},
    drums:{kit:1,vol:.22,verb:.15},
  },
  A:{bars:8,ch:'G | Em7 | Am7 | G | G/B | Cmaj7 | Am7 D7 | G',pad:'',bass:'b:8',harp:'.:8 | . . G3 B3 D4 E4 G4 - | . . E3 A3 C4 E4 G4 - | . . D4 G4 B4 D5 - - | .:8 | . . E4 G4 B4 - . . | .:8 | . . D4 G4 B4 D5 G5 -',
    box:'G4:3 D5 E5:4 | B4:6 . . | A4:8 | G4:6 . . | G4:3 D5 E5:4 | B4 - D5 - G5 - E5 - | A4:3 B4 C5 - F#4 - | G4:6 . .'},
  B:{bars:8,ch:'C | D/C | Bm7 | Em7 | Am7 | B7/D# | Em7 Cm6 | D7sus4 D7',box:'',
    flute:'E5:3 D5 E5 - G5 - | F#5:3 E5 D5 - A4 - | D5:3 C5 D5 - F#5 - | E5:3 D5 B4 - G4 - | C5:3 B4 C5 - E5 - | D#5:3 C5 B4 - F#5 - | G5:3 F#5 Eb5 - C5 - | A4:4 F#4:4',
    strings:'G4:4 C5:4 | A4:4 F#4:4 | F#4:4 A4:4 | G4:4 E4:4 | A4:4 G4:4 | F#4:4 A4:4 | B4:4 G4:4 | G4:4 C5:4',drums:{a:'x...o...x...o...',b:'........x.......'}},
  A2:{like:'A',ch:'G | D/F# | Em7 | Bm7 | Am7 | D7 | G | G',pad:'x:8',bass:'b:5 b 5 .',harp:'x1 x2 x3 x4 x5 x4 x3 x2',box:'.:8 *6 | . . D6 - G6 - B6 - | G6:6 . .',
    voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:8 | G4:8 | -:6 . .',
    strings:'G4 - B4 - D5 - E5 D5 | D5:3 B4 A4:4 | G4 - B4 - E5 - F#5 G5 | F#5:3 E5 D5:4 | E5 - G5 - E5 - D5 C5 | D5:3 C5 A4 - F#4 - | B4:8 | D5:6 . .',
    drums:{k:'x.........x.....',b:'....x.......x...',a:'x.o.x.o.x.o.x.o.',C:'x...............|................*5|x...............|................'}},
  C:{bars:8,ch:'Cmaj7 | G/B | Am7 | G | Cmaj7 | G/B | Am7 D7 | G',bass:'b:8',strings:'E4:8 | D4:8 | C4:8 | D4:8 | G4:8 | G4:8 | G4:4 F#4:4 | G4:6 . .',
    flute:'.:4 . . E5 G5 | D5:4 .:4 | .:4 . . C5 E5 | B4:4 .:4 | .:4 . . E5 G5 | B5:4 G5:4 | E5:4 D5 - C5 - | B4:6 . .',box:'. . B5 G5 E5 - . . | . . D6 B5 G5 - . . | . . G5 E5 C5 - . . | . . B5 G5 D5 - . . | .:8 | .:8 | .:8 | G5 D6 E6 B5 A5 - G5 -'},
  form:['A','B','A2','C']});

// ═════════════ the Bug Dome ═════════════

// Stomp, stomp, clap. Lucha trumpets, an arena organ, a guitar with its shirt off. In the chorus the horns at the back
// play the Hum (F C D A G), and so, by the third verse, does the crowd. El Rey Hércules believes it is about him.
defSong('dome',{bpm:144,key:'D harmonic',cut:true,vol:.74,echo:{t:.5,fb:.25,lp:2600},
  tracks:{
    trumpet:{inst:'brass',vol:.36,pan:-.1,echo:.14,verb:.22},
    trumpet2:{inst:'brass',vol:.22,pan:.28,verb:.2},
    guitar:{inst:'saw',vol:.28,pan:.05,echo:.16,verb:.15},
    organ:{inst:'organ',vol:.2,pan:.3,at:'A3',verb:.25},
    chug:{inst:'pick',vol:.2,pan:-.38,at:'D3',step:16,pat:'1 1 5 1 1 1 5 1 1 1 5 1 8 1 5 1'},
    horns:{inst:'brass',vol:.26,pan:-.3,verb:.3},
    bass:{inst:'bass',vol:.42,at:'D2',pat:'b . b b . b 5 .'},
    drums:{kit:1,vol:.44,pat:{K:'x...x.......x...',c:'........x.......',S:'........x.......',h:'x.x.x.x.x.x.x.x.'}},
  },
  I:{bars:4,ch:'Dm | Dm | Dm | A7',chug:'',bass:'.:8 | .:8 | b b b b b b b b | %',organ:".:8 | .:8 | D4' F4' A4' D5 - A4 D5:2 | E4' G4' A4' C#5 - A4 C#5 E5",
    drums:{K:'X...X...........|%|X...X.......X...|x...x...x...x...',c:'........X.......|%|%|................',S:'........X.......|%|%|x...x...xxxxxxxx'}},
  A:{bars:8,ch:'Dm | Dm | Gm | A7 | Dm | Bb | Gm A7 | Dm',organ:". x' . . x' . x' .",
    trumpet:"A5:3 G5 F5 E5 F5 D5 | A4:6 . . | Bb5:3 A5 G5 F5 G5 D5 | C#5:4 . A4 C#5 E5 | A5:3 G5 F5 E5 F5 D5 | Bb5:4 D6:4 | Bb5 - G5 - A5 G5 E5 C#5 | D5' . D5' D5' D5 - . .",
    drums:{C:'x...............|................*7',K:'x...x.......x...',S:'........x.......|%|%|%|%|%|%|........x...x.x.',c:'........x.......',h:'x.x.x.x.x.x.x.x.'}},
  A2:{like:'A',trumpet2:"F5:3 E5 D5 C#5 D5 A4 | F4:6 . . | G5:3 F5 D5 C5 D5 Bb4 | A4:4 . E4 A4 C#5 | F5:3 E5 D5 C#5 D5 A4 | F5:4 Bb5:4 | G5 - D5 - E5 E5 C#5 A4 | A4' . A4' A4' A4 - . .",
    drums:{K:'x...x.....x.x...',S:'....x.......x...|%|%|%|%|%|%|....x...x.x.xxxx',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  B:{bars:8,ch:'F | C/E | Dm | Am | Gm | C7 | F | A7',trumpet:'',organ:'x:8',chug:'1 1 1 1 5 5 5 5 8 8 8 8 5 5 5 5',
    horns:'F4:8 | C5:8 | D5:8 | A4:8 | G4:8 | -:4 E4:4 | .:8 | .:8',
    guitar:'C5 - F5 - A5:3 G5 | G5 - E5 - C5:4 | D5 - F5 - A5:3 C6 | A5:3 G5 E5:4 | D5 - G5 - Bb5:3 A5 | G5:3 E5 C5 - E5 - | F5:3 G5 A5 - C6 - | C#6 - A5 - G5 - E5 -',
    drums:{k:'x...x...x...x...',S:'....x.......x...',c:'....x.......x...',H:'..x...x...x...x.',C:'x...............|................*3'}},
  C:{bars:8,ch:'Dm | Dm | C | Dm | Bb | C | Dm | A7',trumpet:'',chug:'',organ:'.:8 *6 | x:8 | x:8',bass:"b' .:3 b' .:3",
    horns:"D4 - F4 G4:3 F4' . | D4 - F4 G4 A4 - . . | C4 - E4 G4:3 E4' . | D4:4 .:4 | D4 - F4 Bb4:3 F4' . | C4 - E4 G4 C5 - . . | D5:4 A4:4 | C#5:4 E5:4",
    trumpet2:'.:4 . . . A5 | . . . . . A5 G5 F5 | .:8 | . F5 E5 D5 A4 - . . | .:8 | . . . . . C5 E5 G5 | F5:4 D5:4 | E5:4 A5:4',
    drums:{K:'X...X...........|%|%|%|%|%|X...X...X...X...|X...X...X.X.X.X.',c:'........X.......',S:'........X.......|%|%|%|%|%|....X.......X...|x...x...xxxxxxxx',j:'x...x...x...x...',C:'x...............|................*3'}},
  form:['I','A','A2','B','C'],loop:1});

// ═════════════ Cordelia Winks ═════════════

// A lullaby that has been awake for ten years. First on a music box, with a clock and the rain, then again with every
// light in the building on. Behind it runs the thing she can't stop hearing: the Hum (C G Ab Eb D), five notes going
// round in a bar of six, so it never lands in the same place twice. In section C it slows down … she is nearly …
defSong('winks',{bpm:168,key:'Cm',beats:3,cut:true,vol:.84,echo:{t:1.5,fb:.35,lp:2200},
  tracks:{
    box:{inst:'box',vol:.44,pan:-.1,echo:.25,verb:.45},
    lead:{inst:'saw',vol:.3,echo:.2,verb:.2},
    strings:{inst:'strings',vol:.28,pan:.18,verb:.3},
    itch:{inst:'pulse12',vol:.15,pan:.42,echo:.2,verb:.1},
    voice:{inst:'hum',vol:.28,pan:.1,glide:.15,verb:.55,echo:.2},
    oom:{inst:'pizz',vol:.26,pan:-.35,at:'G3',verb:.15,pat:'. . x - x -'},
    pad:{inst:'choir',vol:.16,at:'G3',verb:.4,pat:'x:6'},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b - b . 5 .'},
    drums:{kit:1,vol:.42,pat:{K:'x...........',S:'....x...x...',h:'x.x.x.x.x.x.'}},
  },
  I:{bars:16,ch:'Cm | % | Ab | % | Fm | % | G7 | % | Cm | Eb/Bb | Ab | Dm7b5 | Fm | G7 | Cm | G7',itch:'',oom:'',pad:'',bass:'.:6 *8 | b:6 *8',
    box:'G5:4 Eb5:2 | C5:4 D5:2 | Eb5:6 | C5:4 . . | Ab5:4 F5:2 | C5:4 D5:2 | B4:6 | -:4 . . | G5:4 Eb5:2 | Bb5:4 G5:2 | Ab5:4 C6:2 | Ab5:4 F5:2 | F5:4 Ab5:2 | G5:2 F5:2 D5:2 | C5:6 | . . B5 D6 F6 G6',
    voice:'.:6 *8 | C4:6 | G4:6 | Ab4:6 | -:6 | Ab4:6 | .:6 | .:6 | .:6',
    drums:{w:'x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............',W:'............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|x...........|............|............',y:'............*15|x...........',S:'............*15|......xxxxxx'}},
  A:{bars:16,ch:'Cm | % | Ab | % | Fm | % | G7 | % | Cm | Eb/Bb | Ab | Dm7b5 | Fm | G7 | Cm | G7',
    itch:'C5 G5 Ab5 Eb5 D5 C5 | G5 Ab5 Eb5 D5 C5 G5 | Ab5 Eb5 D5 C5 G5 Ab5 | Eb5 D5 C5 G5 Ab5 Eb5 | D5 C5 G5 Ab5 Eb5 D5 | C5 G5 Ab5 Eb5 D5 C5 | G5 Ab5 Eb5 D5 C5 G5 | Ab5 Eb5 D5 C5 G5 Ab5 | Eb5 D5 C5 G5 Ab5 Eb5 | D5 C5 G5 Ab5 Eb5 D5 | C5 G5 Ab5 Eb5 D5 C5 | G5 Ab5 Eb5 D5 C5 G5 | Ab5 Eb5 D5 C5 G5 Ab5 | Eb5 D5 C5 G5 Ab5 Eb5 | D5 C5 G5 Ab5 Eb5 D5 | C5 G5 Ab5 Eb5 D5 G5',
    lead:'G5:4 Eb5:2 | C5:3 D5 Eb5 D5 | Eb5:5 D5 | C5:4 C5 Eb5 | Ab5:4 F5:2 | C5:3 D5 Eb5 D5 | B4:5 D5 | G5:4 . . | G5:4 Eb5:2 | Bb5:4 G5:2 | Ab5:3 Bb5 C6:2 | Ab5:4 F5:2 | F5:3 G5 Ab5:2 | G5:2 F5:2 D5:2 | C5:6 | . . B4 D5 F5 G5',
    drums:{C:'x...........|............*7',K:'x...........|x.........x.',S:'....x...x...',h:'x.x.x.x.x.x.'}},
  B:{bars:16,ch:'Ab | Bb | Gm7 | Cm | Fm7 | Bb7 | Ebmaj7 | Ebmaj7 | Ab | Bb/Ab | Gm7 | Cm7 | Dm7b5 | G7b9 | Cm | G7',itch:'',oom:'x x x x x x',vol:{oom:.7},bass:'b:3 b 5:2',
    strings:'C5:2 Eb5:2 Ab5:2 | D5:2 F5:2 Bb5:2 | Bb5:3 A5 G5:2 | Eb5:6 | C5:2 F5:2 Ab5:2 | D5:2 F5:2 Ab5:2 | G5:3 Ab5 Bb5:2 | G5:6 | C6:4 Ab5:2 | Bb5:4 F5:2 | Bb5:3 A5 G5:2 | Eb5:4 G5:2 | F5:4 Ab5:2 | G5:2 F5:2 B4:2 | C5:4 Eb5:2 | D5:2 F5:2 G5:2',
    lead:'.:6 | .:6 | .:6 | . . G5 Eb5 C5 - | .:6 | .:6 | .:6 | . . G5 Bb5 Eb6 - | .:6 | .:6 | .:6 | . . C5 Eb5 G5 - | .:6 | .:6 | . . G5 F5 Eb5 - | . . B4 D5 F5 G5',
    drums:{K:'x.....x.....',S:'........x...',r:'x...x...x...',h:'..x...x...x.',C:'x...........|............*7'}},
  C:{bars:16,ch:'Cm | % | Ab | % | Abmaj7 | % | Cm/Eb | % | Dm7b5 | % | G7sus4 | % | Ab | Fm | G7 | G7',itch:'',oom:'',bass:'b:6',
    voice:'C4:6 | -:6 | G4:6 | -:6 | Ab4:6 | -:6 | Eb4:6 | -:6 | D4:6 | -:6 | -:6 | .:6 *5',
    box:'.:6 *4 | . . G5:2 Eb5:2 | C5:4 . . | .:6 | .:6 | .:6 | . . F5:2 D5:2 | C5:4 . . | .:6 | Eb5:4 . . | C5:4 . . | .:6 | .:6',lead:'.:6 *14 | B4:2 D5:2 F5:2 | B5 G5 F5 D5 F5 G5',
    drums:{w:'x...........|............',W:'............|x...........',l:'............*12|x...........|x...........|x...x...x...|x.x.x.xxxxxx',S:'............*14|........x...|x.x.x.xxxxxx',y:'............*13|x...........|............|............'}},
  form:['I','A','B','C'],loop:1});

// ═════════════ the small world ═════════════

// FORMICA. Eleven million residents, all of them in step. A march for very small feet. Section B is the trio, where
// marches always go somewhere sunnier: Bb major, and the tune the trombones have been saving is the Hum. Section C is
// a round. One ant, then two, then four, then all of them, each a bar behind the next.
defSong('formica',{bpm:116,key:'F',vol:1.12,echo:{t:.5,fb:.18,lp:3000},
  tracks:{
    pizz:{inst:'pizz',vol:.56,pan:-.1,verb:.16,echo:.1},
    fife:{inst:'whistle',vol:.22,pan:.25,verb:.22,echo:.1},
    horn:{inst:'brass',vol:.21,pan:-.2,verb:.3},
    mar:{inst:'marimba',vol:.34,pan:.38,verb:.16},
    reed:{inst:'reed',vol:.2,pan:.05,verb:.18},
    oom:{inst:'pizz',vol:.26,pan:.3,at:'E3',verb:.12,pat:". x' . x' . x' . x'"},
    bass:{inst:'tri',vol:.4,at:'E2',pat:"b' . 5,' . b' . 5,' ."},
    drums:{kit:1,vol:.34,pat:{s:'o.oxo.o.o.oxo.oo',k:'x.......x.......',a:'x.x.x.x.x.x.x.x.',i:'..o...o...o...o.'}},
  },
  A:{bars:8,ch:'F | C/E | Dm | A7 | Bb | F/A | G7 | C7',
    pizz:"F5' F5' C5' F5' A5 - G5 F5 | E5' E5' C5' E5' G5 - F5 E5 | D5' D5' A4' D5' F5 - E5 D5 | C#5 - E5 - A5:4 | Bb5' Bb5' F5' Bb5' D6 - C6 Bb5 | A5 - F5 - C5 - F5 - | D5 F5 B5 A5 G5 F5 E5 D5 | C5' . C5' D5 E5' F5' G5' ."},
  A2:{like:'A',ch:'F | C/E | Dm | A7 | Bb | F/A | G7 C7 | F',
    pizz:"F5' F5' C5' F5' A5 - G5 F5 | E5' E5' C5' E5' G5 - F5 E5 | D5' D5' A4' D5' F5 - E5 D5 | C#5 - E5 - A5:4 | Bb5' Bb5' F5' Bb5' D6 - C6 Bb5 | A5 - F5 - C5 - F5 - | D5 F5 B5 A5 G5 E5 C5 E5 | F5' . F5' F5' F5' . . .",
    mar:"A4 C5 F5 C5 A4 C5 F5 C5 | G4 C5 E5 C5 G4 C5 E5 C5 | F4 A4 D5 A4 F4 A4 D5 A4 | E4 A4 C#5 A4 E4 A4 C#5 A4 | F4 Bb4 D5 Bb4 F4 Bb4 D5 Bb4 | F4 A4 C5 A4 F4 A4 C5 A4 | F4 B4 D5 B4 E4 Bb4 C5 Bb4 | A4' . A4' A4' A4' . . .",
    fife:'.:4 . . C6 A5 | G5:6 . . | .:4 . . A5 F5 | E5:4 . . (C#6 D6 E6):2 | D6:4 F6:4 | C6:4 A5:4 | B5 - D6 - C6 - Bb5 - | A5\' . A5\' A5\' F6\' . . .',
    drums:{s:'o.oxo.o.o.oxo.oo|%|%|%|%|%|%|x...x.x.x...oooo',k:'x.......x.......',a:'x.x.x.x.x.x.x.x.',i:'..o...o...o...o.',j:'....x.......x...'}},
  B:{bars:8,ch:'Bb | F/A | Gm | Dm | Cm7 | F7 | Eb Edim7 | Bb/F F7',vol:{pizz:.7},
    horn:'Bb3:8 | F4:8 | G4:8 | D4:8 | C4:8 | -:4 . F4 G4 A4 | Bb4:4 Bb4:4 | D5:4 C5:4',
    reed:'D5:3 C5 D5 - F5 - | C5:3 A4 F4:4 | Bb4:3 A4 Bb4 - D5 - | A4:3 F4 D4:4 | Eb4:3 F4 G4 - Bb4 - | A4 - C5 - Eb5:4 | G5:3 F5 G5 - Bb5 - | F5:4 Eb5:4',
    pizz:". . D5' F5' Bb5' . F5' . | . . C5' F5' A5' . F5' . | . . D5' G5' Bb5' . G5' . | . . D5' F5' A5' . F5' . | . . Eb5' G5' Bb5' . G5' . | . . C5' Eb5' A5' . F5' . | . . Eb5' G5' . . G5' Bb5' | . . D5' F5' . . Eb5' A5'",
    drums:{k:'x.......x.......',b:'....x.......x...',s:'..............oo',a:'x.o.x.o.x.o.x.o.',C:'x...............|................*7'}},
  C:{bars:8,ch:'F C7',oom:'',bass:'.:8 *3 | b - . . b - . . *5',vol:{pizz:.9,mar:1.1,fife:1.1},
    pizz:"F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2 | F5:3 F5 E5 D5 C5 Bb4 | C5' . F5' . E5' . C5' . | F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2 | F5:3 F5 E5 D5 C5 Bb4 | C5' . F5' . E5' . C5' .",
    mar:".:8 | F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2 | F5:3 F5 E5 D5 C5 Bb4 | C5' . F5' . E5' . C5' . | F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2 | F5:3 F5 E5 D5 C5 Bb4",
    reed:".:8 | .:8 | F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2 | F5:3 F5 E5 D5 C5 Bb4 | C5' . F5' . E5' . C5' . | F4 A4 C5 A4 E4 G4 C5 G4 | A4:2 C5:2 G4:2 Bb4:2",
    fife:".:8 | .:8 | .:8 | F5 A5 C6 A5 E5 G5 C6 G5 | A5:2 C6:2 G5:2 Bb5:2 | F6:3 F6 E6 D6 C6 Bb5 | C6' . F6' . E6' . C6' . | F5 A5 C6 A5 E5 G5 C6 G5",
    drums:{a:'x...x...x...x...|x.x.x.x.x.x.x.x.*7',i:'................|..o...o...o...o.*7',s:'................*3|o...o...o...o.oo|o.oxo.o.o.oxo.oo|%|%|x.x.x.x.xxxxxxxx',k:'................*4|x.......x.......*4'}},
  form:['A','A2','B','C','A2']});

// ═════════════ off the planet ═════════════

// The Moon. Every phrase jumps the best part of an octave and then takes its time coming down. In section B the Hum
// (C G A E D) drifts past, two slow bars to a note, and there's nobody up here to hear it except the tardigrades.
defSong('moon',{bpm:96,key:'C',beats:3,vol:.86,echo:{t:1.5,fb:.55,lp:2600},
  tracks:{
    lead:{inst:'soft',vol:.4,pan:-.08,glide:.16,chorus:.5,echo:.35,verb:.4},
    voice:{inst:'hum',vol:.3,pan:.12,glide:.3,verb:.6,echo:.25},
    star:{inst:'bell',vol:.17,pan:.45,verb:.55,echo:.45},
    harp:{inst:'harp',vol:.2,pan:-.4,at:'A3',verb:.35,echo:.25,pat:'x1 . x3 . x4 .'},
    hop:{inst:'marimba',vol:.24,pan:.3,at:'E4',verb:.3,echo:.2,pat:". . 5' . 8' ."},
    pad:{inst:'pad',vol:.14,at:'E3',verb:.5,chorus:.4,pat:'x:6'},
    bass:{inst:'sub',vol:.4,at:'E2',pat:'b:4 . .'},
    drums:{kit:1,vol:.2,verb:.35,echo:.2,pat:{l:'x...........',a:'....o...o...'}},
  },
  A:{bars:16,ch:'Fmaj7 | % | G/F | % | Em7 | % | Am7 | % | Dm7 | % | Bbmaj7 | % | Cmaj7 | % | G7sus4 | %',
    lead:'C5:2 ~A5:4 | -:2 G5:2 E5:2 | D5:2 ~B5:4 | -:2 A5:2 G5:2 | B4:2 ~G5:4 | -:2 F5:2 D5:2 | E5:6 | -:4 . . | F5:2 ~C6:4 | -:2 A5:2 F5:2 | D5:2 ~A5:4 | -:2 F5:2 D5:2 | E5:2 ~B5:4 | -:2 G5:2 E5:2 | C5:2 D5:2 F5:2 | G5:4 . .',
    star:'.:6 *7 | . . E6 . B6 . | .:6 *7 | . . D6 . G6 .'},
  B:{bars:16,ch:'C | % | G/B | % | Am7 | % | Em7 | % | Dm7 | % | Fmaj7 | Fm6 | Em7 | Am7 | Dm7 | G7sus4',lead:'.:6 *10 | A5:4 C6:2 | Ab5:4 D5:2 | G5:4 B4:2 | C5:4 E5:2 | F5:4 A5:2 | G5:4 . .',harp:'x1 x2 x3 x4 x5 x4',hop:'',
    voice:'C4:6 | -:6 | ~G4:6 | -:6 | ~A4:6 | -:6 | ~E4:6 | -:6 | ~D4:6 | -:6 | -:4 . . | .:6 *5',
    star:'. . G5 . C6 . | .:6 | . . D6 . G6 . | .:6 | . . C6 . E6 . | .:6 | . . B5 . E6 . | .:6 | . . A5 . D6 . | .:6 *7'},
  A2:{like:'A',ch:'Fmaj7 | % | G/F | % | Em7 | % | Am7 | % | Dm7 | % | Bbmaj7 | % | C | % | Cmaj7 | %',star:'.:6 *14 | . . G5 . B5 . | . . E6 . B6 .',
    lead:'C5:2 ~A5:4 | -:2 G5:2 E5:2 | D5:2 ~B5:4 | -:2 A5:2 G5:2 | B4:2 ~G5:4 | -:2 F5:2 D5:2 | E5:6 | -:4 . . | F5:2 ~C6:4 | -:2 A5:2 F5:2 | D5:2 ~A5:4 | -:2 F5:2 D5:2 | E5:6 | -:6 | .:6 | .:6',
    voice:'A4:6 | -:6 | B4:6 | -:6 | G4:6 | -:6 | C5:6 | -:4 . . | A4:6 | -:6 | F4:6 | -:6 | G4:6 | -:6 | -:4 . . | .:6'},
  form:['A','B','A2']});

// THE UNIVERSAL DEPOT, INTERSTELLAR. Now serving: 7. A bossa nova that has been on its lunch break since the Devonian,
// with rubber stamps where the drum fills should be. In section B the strings hum the Hum (Eb Bb C G F) behind the
// glass, and nobody at any of the windows looks up. Section C: closed for lunch.
defSong('depot',{bpm:118,key:'Eb',vol:1.05,echo:{t:.75,fb:.24,lp:2600},
  tracks:{
    lead:{inst:'reed',vol:.27,pan:-.1,echo:.16,verb:.2},
    flute:{inst:'flute',vol:.34,pan:.12,echo:.16,verb:.22},
    strings:{inst:'strings',vol:.22,pan:.25,verb:.35},
    chime:{inst:'bell',vol:.22,pan:.45,verb:.4},
    guitar:{inst:'harp',vol:.24,pan:-.36,at:'F3',verb:.1,pat:"x' . x' x' . x' . x'"},
    organ:{inst:'organ',vol:.1,pan:.34,at:'F3',verb:.12,pat:'x:3 x:5'},
    bass:{inst:'tri',vol:.4,at:'E2',pat:'b:3 5 5:3 b'},
    drums:{kit:1,vol:.32,pat:{k:'x..x....x..x....',i:'x..x..x...x..x..',a:'x.oox.oox.oox.oo'}},
  },
  A:{bars:8,ch:'Ebmaj7 | Edim7 | Fm7 | Bb7 | Gm7 | C7 | Fm7 Bb7 | Eb6',
    lead:'. G5 Bb5 G5 - D5 - E5 | - G5 Bb5 G5 - E5 - G5 | . Ab5 C6 Ab5 - Eb5 - G5 | F5:4 D5 Bb4 . . | . F5 Bb5 F5 - D5 - E5 | - G5 Bb5 G5 - E5 - . | Ab5 G5 F5 Eb5 D5 F5 Ab5 G5 | - Eb5 - C5 Bb4 - . .',
    chime:'.:8 *3 | . . . . D6 Bb5 - . | .:8 *4',
    drums:{k:'x..x....x..x....|%|%|%|%|%|%|x...............',i:'x..x..x...x..x..|%|%|%|%|%|%|x..x..x.........',a:'x.oox.oox.oox.oo',S:'................*7|............x...',K:'................*7|............x...'}},
  A2:{like:'A',ch:'Ebmaj7 | Edim7 | Fm7 | Bb7 | Gm7 | C7 | Fm7 Bb7 | Eb6',inst:{lead:'flute'},vol:{lead:1.3},
    strings:'Bb4:8 | Bb4:8 | C5:8 | D5:4 Ab4:4 | D5:8 | E5:4 Bb4:4 | C5:4 D5:4 | C5:4 Bb4:4'},
  B:{bars:8,ch:'Eb | Bb/D | Cm7 | Gm7 | Fm7 | Abm6 | Gm7 C7 | Fm7 Bb7',lead:'',organ:'',
    strings:'Eb5:8 | Bb5:8 | C6:8 | G5:8 | F5:8 | -:4 .:4 | .:8 | .:8',
    flute:". Bb4 Eb5 G5 - F5 Eb5 - | D5:3 F5 Bb4:4 | . C5 Eb5 G5 - Bb5 G5 - | F5:3 D5 Bb4:4 | . Ab4 C5 Eb5 - G5 F5 - | Eb5:3 Cb5 Ab4 - Cb5 - | D5 - F5 - E5 - G5 - | Ab5 - F5 - D5 - Bb4 -"},
  C:{bars:8,ch:'Abmaj7 | Abmaj7 | Gm7 | Gm7 | Fm7 | Fm7 | Bb7sus4 | Bb7',lead:'',guitar:". . x' . . . . .",organ:'',bass:'b . . . . . 5 .',
    chime:'.:4 . . Eb6 C6 | .:8 | .:4 . . D6 Bb5 | .:8 | .:4 . . C6 Ab5 | .:8 | . . Bb5 D6 F6 - . . | .:8',
    flute:'.:8 | . . . C5 Eb5 C5 G5 - | .:8 | . . . Bb4 D5 Bb4 F5 - | .:8 | . . . Ab4 C5 Ab4 Eb5 - | .:8 | D5 F5 Ab5 F5 D5 - Bb4 -',
    drums:{i:'x.xx.x.xx.x.xx..|x.x.xx.x..x.....',w:'................|............x...',K:'................*7|x...............',S:'................*7|x...............'}},
  form:['A','A2','B','A2','C']});

// ═════════════ the credits ═════════════

// Everybody takes a bow. S the sky bursts open; then a walk back through the whole trip, eight bars each: home, the
// woods, Lilyport, the gig, the desert, the Moon. Z is the Hum with its sixth note, and it comes when King reaches his
// mark: after 103 seconds, or after 150 for somebody who has caught every bug there is (the bees and the city fill the
// gap). The Dome and the ants are for people who leave the room and come back.
defSong('credits',{bpm:126,key:'G',vol:.76,echo:{t:.75,fb:.28,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.34,pan:-.06,chorus:.25,echo:.2,verb:.16},
    alto:{inst:'pulse50',vol:.16,pan:.34,echo:.15,verb:.14},
    brass:{inst:'brass',vol:.2,pan:-.25,at:'A3',verb:.25},
    voice:{inst:'hum',vol:.38,pan:.08,glide:.12,verb:.5,echo:.15},
    box:{inst:'box',vol:.32,pan:.36,verb:.4,echo:.2},
    arp:{inst:'pluck',vol:.14,pan:-.4,at:'E4',step:16,echo:.12,pat:'x1 . x3 x2 . x4 x3 . x1 . x3 x2 . x4 x5 x4'},
    pad:{inst:'strings',vol:.11,at:'D4',verb:.25,pat:'x:8'},
    bass:{inst:'tri',vol:.4,at:'E2',pat:'b:3 b 5 . 8 5'},
    drums:{kit:1,vol:.4,pat:{k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',a:'x.o.x.o.x.o.x.o.'}},
  },
  S:{bars:4,ch:'G | C D | G | D7sus4 D7',arp:'',bass:'b:8 | b:4 b:4 | b:3 b 5 . 8 5 | b b b b b b b b',brass:'x:8 | x:4 x:4 | x:8 | x:4 x:4',alto:'',
    lead:'@16 G4 D5 E5 B4 A4 G4 D5 E5 B4 A4 G5 D6 E6 B5 A5 . | @8 G5:3 E5 A5 - F#5 - | @16 G5 D6 E6 B5 A5 G5 D6 E6 B5 A5 G5 D5 E5 B4 A4 . | @8 G4 A4 C5 D5 F#5 G5 A5 C6',
    drums:{C:'X...............|x.......x.......|x...............|................',K:'X...............|x.......x.......|x.....x...x.....|x...x...x...x...',s:'................|................|....x.......x...|x...x...x.x.xxxx',j:'x.x.x.x.x.x.x.x.',y:'................*3|x...............'}},
  H:{bars:8,ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 D7 | G',
    lead:'G4 - B4 - D5 - E5 D5 | D5:3 B4 A4:4 | G4 - B4 - E5 - F#5 G5 | F#5:3 E5 D5:4 | E5 - G5 - E5 - D5 C5 | D5:3 C5 B4 - G4 - | A4 B4 C5 E5 D5 - F#4 A4 | G4:6 . .',
    alto:'D4 - G4 - B4 - C5 B4 | A4:3 G4 F#4:4 | E4 - G4 - B4 - D5 E5 | D5:3 C5 B4:4 | C5 - E5 - C5 - B4 G4 | B4:3 A4 G4 - D4 - | E4 G4 A4 C5 A4 - D4 F#4 | . D4 G4 B4 D5 - . .',box:'G5:8 | D6:8 | E6:8 | B5:8 | A5:8 | .:8 *3',
    drums:{C:'x...............|................*7',k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',j:'....x.......x...'}},
  W:{bars:8,ch:'Em7 | A | Em7 | A | C | G/B | Am7 B7 | Em7',inst:{lead:'flute',arp:'marimba'},vol:{lead:1.15,arp:1.9},arp:'1 . 5 . 8 . 5 8 . 5 . 8 10 . 8 .',
    lead:'E5:3 B4 E5 F#5 G5 - | F#5 - E5 C#5:3 A4 - | B4:3 G4 B4 D5 E5 - | C#5:6 A4 B4 | C5 - E5 G5:3 E5 - | D5 - G5 B5:3 A5 G5 | A5 G5 E5 C5 B4 - D#5 F#5 | E5:6 . .',
    alto:'G4:3 E4 G4 A4 B4 - | A4 - C#5 A4:3 E4 - | G4:3 E4 G4 B4 G4 - | A4:6 E4 G4 | E4 - G4 C5:3 G4 - | B4 - D5 G5:3 D5 - | C5 - A4 - F#4 - A4 - | . B4 D5 E5 G5 - . .',
    drums:{k:'x.....x...x.....',i:'....x.......x..o',a:'x.oox.oox.oox.oo',g:'..........o...x.',G:'......o.........'}},
  L:{bars:8,ch:'F | D7 | G7 | C7 | F | D7 | G7 C7 | F D7',inst:{lead:'whistle',alto:'reed'},vol:{alto:1.2},arp:'',bass:'b:3 . 5,:3 .',brass:". . x' . . . x' .",
    lead:'C5:3 A4 C5 - D5 - | C5:3 A4 F#4:4 | B4:3 G4 B4 - D5 - | Bb4:3 G4 E4:4 | F4 G4 A4 C5:2 A4 C5 D5 | /F#5:3 D5 C5 - A4 - | B4 D5 G5 F5 E5 - D5 Bb4 | A4:4 . . . .',
    alto:'.:8 | .:4 . A4 C5 D5 | .:8 | .:4 . G4 Bb4 C5 | .:8 | .:8 | .:8 | . C5 A4 F4 F#4 A4 C5 D5',
    drums:{k:'x.......x.......',w:'....x.......x..o',a:'..x...x...x...x.',b:'x...............'}},
  G:{bars:8,ch:'G | D | Em | Bm | G | D | C | D',inst:{lead:'saw',bass:'bass'},vol:{lead:1.05},brass:'x:8',bass:'b b b b b b 8 b',arp:'',alto:'B4 . B4 . G4 . G4 . | F#4 - - . D4 . F#4 . | G4 . G4 F#4 E4 - - . | F#4 . F#4 . B4 - - . | B4 . B4 . G4 . G4 . | F#4 - - . D4 . F#4 . | E4 . E4 G4 C5 . G4 . | A4 . A4 . F#4 . F#4 .',
    lead:'G4 . D5 . E5 . B4 . | A4 - - . G4 . A4 . | B4 . B4 A4 G4 - - . | A4 . B4 . D5 - - . | G4 . D5 . E5 . B4 . | A4 - - . B4 . A4 . | G4 . A4 B4 E5 . D5 . | D5 . C5 . B4 . A4 .',
    drums:{k:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',j:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  X:{bars:8,ch:'F | G | Em7 | Am | F | G | Am | A7',inst:{lead:'whistle',arp:'guitar'},vol:{arp:1.4,lead:1.1},arp:'x1:2 x1 x2 x3:2 x2 x3 x1:2 x1 x2 x3:2 x4 x3',
    lead:'A5:5 G5 F5 E5 | D5:4 ~G5:4 | B5:5 A5 G5 E5 | C5:4 ~E5:4 | F5:5 G5 A5 F5 | G5:4 ~D5:4 | ~A5:8 | -:4 .:4',alto:'C5:8 | B4:8 | G4:8 | E4:4 C5:4 | A4:4 C5:4 | B4:8 | C5:4 A4:4 | . C#5 E5 G5 A5 G5 E5 C#5',
    drums:{k:'x.....x...x.....',w:'x..xx.x.x..xx.x.',s:'....o.......o...',a:'x.o.x.o.x.o.x.o.',C:'x...............|................*7'}},
  C:{bars:8,ch:'Gmaj7 | A/G | F#m7 | Bm7 | Em7 | A7 | D | D7',inst:{bass:'bass'},bass:'b . b 8 . b 5 8',brass:". . . x' . x' . .",
    lead:'F#5:3 D5:3 B4 D5 | E5:3 C#5:3 A4 C#5 | A5:3 G5 F#5 - E5 C#5 | D5:5 . F#5 A5 | B5:3 G5:3 E5 G5 | A5:3 C#6:3 E6 C#6 | D6:6 . . | .:8',
    alto:'D5:3 B4:3 G4 B4 | C#5:3 A4:3 E4 A4 | E5:3 E5 C#5 - A4 - | B4:5 . D5 F#5 | G5:3 E5:3 B4 E5 | E5:3 A5:3 G5 A5 | F#5 D5 A4 D5 F#5 A5 F#5 D5 | C5 A4 F#4 A4 C5 D5 F#5 A5',
    drums:{k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',j:'....x.......x...',C:'x...............|................*7'}},
  O:{bars:8,ch:'Fmaj7 | G/F | Em7 | Am7 | Dm7 | Bbmaj7 | Cmaj7 | D7sus4 D7',inst:{lead:'soft',arp:'harp'},vol:{lead:1.1,arp:1.4},alto:'',bass:'b:8',arp:'x1:2 x2:2 x3:2 x4:2 x5:2 x4:2 x3:2 x2:2',
    lead:'C5 - ~A5:6 | D5 - ~B5:6 | B4 - ~G5:6 | E5:8 | F5 - ~C6:6 | D5 - ~A5:6 | E5 - ~B5:6 | A5:4 F#5:4',box:'.:4 . . E6 G6 | .:8 | .:4 . . D6 E6 | . . C6 E6 G6 - . . | .:4 . . F6 A6 | .:8 | .:4 . . G6 B6 | . . D6 F#6 A6 C7 D7 -',
    drums:{l:'x...............|%|%|%|%|%|%|................',a:'....o.......o...|%|%|%|%|%|%|x.x.x.x.x.x.x.x.',s:'................*7|x...x...x.x.xxxx',K:'................*7|x...x...x...x...',y:'................*6|x...............|................'}},
  Z:{bars:8,ch:'G | D/F# | Em7 | Bm7 | Am7 | D7sus4 D7 | G | G',brass:'x:8 *5 | x:4 x:4 | x:8 | x:4 .:4',inst:{alto:'choir'},vol:{alto:1.7,voice:1.1},bass:'b b 8 b b b 8 5',
    voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:8 | G4:8 | -:4 .:4',alto:'[G4 B4]:8 | [D4 A4]:8 | [E4 G4]:8 | [D4 F#4]:8 | [C4 E4]:8 | [D4 G4]:4 [C4 F#4]:4 | [G4 B4 D5]:8 | -:4 .:4',
    lead:'.:4 . B5 A5 G5 | .:4 . A5 F#5 D5 | .:4 . G5 B5 E6 | D6:4 . F#5 B5 D6 | C6:3 B5 A5 - E5 - | G5:4 F#5 - A5 - | G5:6 D5 G5 | B5 - A5 - G5:4',box:'.:8 *6 | G6:4 D6 G6 B6 D7 | G7:4 .:4',
    drums:{C:'x...............|................*5|x...............|................',k:'x...x...x...x...|%|%|%|%|x.x.x.x.xxxxxxxx|x...x..xx...x...|%',s:'....x.......x...|%|%|%|%|x...x...x.x.xxxx|....x.......x...|%',H:'..x...x...x...x.',j:'x.x.x.x.x.x.x.x.'}},
  V:{bars:8,ch:'Bb | Bb/D | Eb/Bb | F/A | Gm | D7/F# | Eb F | Bb',inst:{lead:'brass',alto:'brass'},vol:{alto:1.2},arp:'5 6 5 6 5 4 3 4 5 6 5 6 8 6 5 4',bass:'b . 5 . b 5 8 5',
    lead:"Bb4:3 D5 F5 - D5 F5 | Bb5:4 A5 G5 F5 D5 | G5:3 F5 Eb5 - G5 - | F5:4 C5 - F5 - | D5:3 G5 Bb5 - A5 G5 | F#5:3 A5 D5:4 | Eb5 G5 Bb5 - C6 A5 F5 A5 | Bb5:3 (Bb5' Bb5') Bb5 - . .",
    alto:"F4:3 Bb4 D5 - Bb4 D5 | F5:4 F5 D5 Bb4 F4 | Eb5:3 Bb4 G4 - Eb5 - | C5:4 A4 - C5 - | Bb4:3 D5 G5 - D5 Bb4 | A4:3 F#4 A4:4 | G4 Bb4 Eb5 - F5 C5 A4 C5 | D5:3 (D5' D5') D5 - . .",
    drums:{k:'x.......x.......',s:'o..ox.oo..o.x.oo',h:'x.x.x.x.x.x.x.x.',z:'x...............'}},
  D:{bars:8,ch:'Dm | Dm | Gm | A7 | Dm | Bb | Gm A7 | Dm C7',inst:{lead:'brass',alto:'brass',bass:'bass'},vol:{alto:1.2},arp:'',bass:'b . b b . b 5 .',brass:". x' . . x' . x' .",
    lead:"A5:3 G5 F5 E5 F5 D5 | A4:6 . . | Bb5:3 A5 G5 F5 G5 D5 | C#5:4 . A4 C#5 E5 | A5:3 G5 F5 E5 F5 D5 | Bb5:4 D6:4 | Bb5 - G5 - A5 G5 E5 C#5 | D5' . D5' D5' E5 - . .",
    alto:"F5:3 E5 D5 C#5 D5 A4 | F4:6 . . | G5:3 F5 D5 C5 D5 Bb4 | A4:4 . E4 A4 C#5 | F5:3 E5 D5 C#5 D5 A4 | F5:4 Bb5:4 | G5 - D5 - E5 E5 C#5 A4 | A4' . A4' A4' Bb4 - . .",
    drums:{K:'x...x.......x...',S:'........x.......',c:'........x.......',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*7'}},
  F:{bars:8,ch:'F | C/E | Dm | A7 | Bb | F/A | G7 C7 | F D7',inst:{lead:'pizz',alto:'whistle',arp:'marimba'},vol:{lead:1.9,arp:1.7,alto:1.4},arp:'x1:2 x2:2 x3:2 x2:2 x1:2 x2:2 x3:2 x2:2',bass:"b' . 5,' . b' . 5,' .",
    lead:"F5' F5' C5' F5' A5 - G5 F5 | E5' E5' C5' E5' G5 - F5 E5 | D5' D5' A4' D5' F5 - E5 D5 | C#5 - E5 - A5:4 | Bb5' Bb5' F5' Bb5' D6 - C6 Bb5 | A5 - F5 - C5 - F5 - | D5 F5 B5 A5 G5 E5 C5 E5 | F5' . F5' F5' F#5' . A5' .",
    alto:'.:4 . . C6 A5 | G5:6 . . | .:4 . . A5 F5 | E5:4 . . (C#6 D6 E6):2 | D6:4 F6:4 | C6:4 A5:4 | B5 - D6 - C6 - Bb5 - | A5:4 C6:4',
    drums:{s:'o.oxo.o.o.oxo.oo|%|%|%|%|%|%|x...x.x.x.x.xxxx',k:'x.......x.......',a:'x.x.x.x.x.x.x.x.',i:'..o...o...o...o.'}},
  form:['S','H','W','L','G','X','O','Z','V','C','Z','D','F'],loop:1});

// ═════════════ more places ═════════════

// Joad's Rest after dark: lanterns, hand drums, somebody frying something. The tune sits on D and keeps glancing at the
// note next door. In section B the accordion remembers a slower song, and the bass and the hummer share the Hum (G D Eb Bb A).
defSong('oasis',{bpm:102,key:'G harmonic',vol:1,echo:{t:.75,fb:.3,lp:2300},
  tracks:{
    ney:{inst:'flute',vol:.4,pan:-.1,glide:.06,echo:.22,verb:.28},
    oud:{inst:'guitar',vol:.3,pan:.28,echo:.12,verb:.18},
    reed:{inst:'reed',vol:.22,pan:-.05,verb:.22},
    voice:{inst:'hum',vol:.24,pan:.1,verb:.5},
    strum:{inst:'harp',vol:.18,pan:-.4,at:'F#3',step:16,verb:.15,pat:"x1 . x2 x3 . x2 x3 . x1 . x2 x3 . x4 x3 x2"},
    bass:{inst:'tri',vol:.4,at:'D2',pat:'b . . b 5 . b .'},
    drums:{kit:1,vol:.36,verb:.08,pat:{G:'x.......x...x...',g:'..x...x....x..xo',j:'....o.......o...',a:'x.oox.oox.oox.oo'}},
  },
  A:{bars:8,ch:'D | D | Eb | D | D | Cm | Eb | D7',
    ney:'A4:3 Bb4 A4 G4 F#4 - | G4 F#4 Eb4 F#4 D4:4 | Bb4:3 C5 Bb4 A4 G4 - | A4 G4 F#4 G4 A4:4 | D5:3 Eb5 D5 C5 Bb4 A4 | C5 Bb4 A4 Bb4 G4:4 | G4 A4 Bb4 C5 Bb4 - G4 - | F#4:3 G4 A4 - C5 -',
    oud:". . D4' . D4 Eb4 F#4 D4 | .:8 | . . Eb4' . Eb4 G4 Bb4 G4 | .:8 | . . D4' . D4 F#4 A4 F#4 | .:8 | . . Eb4' . G4 Bb4 Eb5 Bb4 | .:8"},
  A2:{like:'A',ch:'D | D | Eb | D | D | Cm | Eb D7 | Gm',
    ney:'A4:3 Bb4 A4 G4 F#4 - | G4 F#4 Eb4 F#4 D4:4 | Bb4:3 C5 Bb4 A4 G4 - | A4 G4 F#4 G4 A4:4 | D5:3 Eb5 D5 C5 Bb4 A4 | C5 Bb4 A4 Bb4 G4:4 | G4 Bb4 Eb5 G5 F#5 - D5 C5 | Bb4 A4 G4:6',
    reed:'F#4:3 G4 F#4 Eb4 D4 - | .:8 | G4:3 A4 G4 F#4 Eb4 - | .:8 | A4:3 C5 A4 A4 F#4 - | .:8 | Eb4 G4 Bb4 Eb5 D5 - A4 A4 | G4 F#4 G4:6'},
  B:{bars:8,ch:'Gm | D/F# | Eb | Bb | Am7b5 | D7 | Gm Cm | D7',ney:'',strum:'x1:2 x2 x3:2 x2 x3:2 x1:2 x2 x3:2 x4 x3 x2',
    reed:'Bb4:3 A4 G4 - D5 - | C5:3 Bb4 A4:4 | G4 - Bb4 - Eb5:3 D5 | D5:3 C5 Bb4 - F4 - | Eb5:3 D5 C5 - A4 - | F#4 - A4 - C5 - Eb5 - | D5:3 Bb4 C5 - Eb5 - | D5:3 C5 A4 - F#4 -',
    voice:'G4:8 | D4:8 | Eb4:8 | Bb3:8 | A3:8 | -:6 . . | .:8 | .:8',oud:'.:4 . G4 Bb4 D5 | .:4 . F#4 A4 D5 | .:8 | .:4 . F4 Bb4 D5 | .:8 | .:8 | .:8 | .:8',
    drums:{G:'x.....x.x.......',g:'..x.x.....x.x..o',a:'x.o.x.o.x.o.x.o.',b:'....x.......x...'}},
  form:['A','A2','B','A2']});

// Neon Row, two in the morning. Everything is pink and turquoise and slightly wet. A machine bass, a lead with a lot of
// hairspray; in section C the signs go out one by one until only a choir of them is left, buzzing the Hum (F# C# D A G#).
defSong('neon',{bpm:106,key:'F#m',vol:.8,echo:{t:.75,fb:.4,lp:3000},
  tracks:{
    lead:{inst:'saw',vol:.3,pan:-.05,chorus:.4,echo:.3,verb:.2,glide:.05},
    choir:{inst:'choir',vol:.26,pan:.1,chorus:.5,verb:.5},
    stab:{inst:'pulse50',vol:.14,pan:.3,at:'C#4',chorus:.4,verb:.2,pat:". . x . . x . ."},
    arp:{inst:'pluck',vol:.18,pan:-.36,at:'A4',step:16,echo:.3,pat:'x1 x2 x3 x2 x4 x3 x2 x3 x1 x2 x3 x2 x5 x3 x2 x3'},
    pad:{inst:'pad',vol:.12,at:'E3',verb:.35,chorus:.5,pat:'x:8'},
    bass:{inst:'bass',vol:.44,at:'D1',step:16,pat:'b . b b 8 . b b b . b b 8 . 8 b'},
    drums:{kit:1,vol:.4,pat:{K:'x.......x.......',S:'....x.......x...',h:'x.xxx.xxx.xxx.xx',H:'..............x.'}},
  },
  A:{bars:8,ch:'F#m7 | Dmaj7 | A | E/G# | F#m7 | Dmaj7 | Bm7 | C#7sus4 C#7',
    lead:'C#5:3 E5 F#5:3 E5 | F#5 E5 C#5 A4:5 | C#5:3 E5 A5:3 G#5 | G#5 F#5 E5 B4:5 | C#5:3 E5 F#5:3 A5 | C#6:3 A5 F#5:4 | D5 - F#5 A5:3 F#5 - | F#5:4 E#5:4'},
  B:{bars:8,ch:'Dmaj7 | E | C#m7 | F#m7 | Dmaj7 | E | A | C#7',vol:{arp:1.3},
    lead:'A5:3 F#5 D5 - F#5 A5 | B5:4 G#5:4 | G#5:3 E5 C#5 - E5 G#5 | A5:4 F#5:4 | F#5:3 A5 D6 - C#6 A5 | B5:3 G#5 E5 - G#5 B5 | C#6:6 B5 A5 | G#5 - E#5 - C#5 - G#4 -',
    drums:{K:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',a:'x.xxx.xxx.xxx.xx',C:'x...............|................*7'}},
  C:{bars:8,ch:'F#m7 | C#m7 | Dmaj7 | A | G#m7b5 | C#7 | F#m7 | C#7',lead:'',bass:'b:16',stab:'',
    choir:'F#4:8 | C#5:8 | D5:8 | A4:8 | G#4:8 | -:4 .:4 | .:8 | .:8',
    drums:{K:'x...............',i:'....x..x....x...',h:'..x...x...x...x.'}},
  form:['A','A','B','C','B']});

// Dr. Felix Okafor's workshop. Something is whirring, something is ticking, something has just worked for the first time.
// Swinging marimbas, a melody that keeps having ideas. The gadget on the shelf beeps the Hum (A E F# C# B); he hasn't noticed.
defSong('lab',{bpm:134,key:'A',swing:.1,vol:1.08,echo:{t:.5,fb:.22,lp:3200},
  tracks:{
    lead:{inst:'marimba',vol:.5,pan:-.1,echo:.12,verb:.16},
    flute:{inst:'flute',vol:.34,pan:.18,echo:.15,verb:.2},
    beep:{inst:'pulse12',vol:.11,pan:.5,echo:.4,verb:.2},
    pluck:{inst:'pluck',vol:.2,pan:-.38,at:'C#4',pat:"x1 x3 x2 x4 x1 x3 x2 x4"},
    chords:{inst:'pulse50',vol:.1,pan:.34,at:'E3',pat:". x' . x' . x' . x'"},
    bass:{inst:'pizz',vol:.62,at:'E2',pat:'b . 5 . b 3 5 .'},
    drums:{kit:1,vol:.34,pat:{k:'x.......x.......',i:'..x...x...x..xx.',w:'x..x......x.....',s:'....o.......o...',h:'x...x...x...x...'}},
  },
  A:{bars:8,ch:'A | C#m/G# | F#m7 | D | A/C# | F#7 | Bm7 | E7',
    lead:"A4 C#5 E5 A5' . E5 A5 . | G#5 - E5 C#5:3 . . | F#4 A4 C#5 F#5' . C#5 F#5 . | A5 - F#5 D5:3 . . | A4 C#5 E5 A5' . E5 C#6 . | A#5 - F#5 E5:3 C#5 E5 | D5 F#5 A5 B5' . A5 F#5 D5 | G#5 - B5 - E5 F#5 G#5 B5",
    beep:"A5' E6' F#6' C#6' B5' . . . | .:8 *3 | A5' E6' F#6' C#6' B5' . . . | .:8 *3"},
  A2:{like:'A',ch:'A | C#m/G# | F#m7 | D | A/C# | F#7 | Bm7 E7 | A',
    lead:"A4 C#5 E5 A5' . E5 A5 . | G#5 - E5 C#5:3 . . | F#4 A4 C#5 F#5' . C#5 F#5 . | A5 - F#5 D5:3 . . | A4 C#5 E5 A5' . E5 C#6 . | A#5 - F#5 E5:3 C#5 E5 | D5 F#5 A5 D6 B5 G#5 E5 G#5 | A5' . A5' C#6' E6' . . .",
    flute:'.:8 | .:4 . E5 G#5 B5 | .:8 | .:4 . D5 F#5 A5 | .:8 | .:4 . F#5 A#5 C#6 | B5:4 G#5:4 | A5:4 . . . .'},
  B:{bars:8,ch:'D | E/D | C#m7 | F#m7 | Bm7 | E7 | A | A7',vol:{pluck:1.4},beep:'',
    flute:'F#5:3 A5 D6 - C#6 A5 | B5:3 G#5 E5:4 | E5:3 G#5 B5 - A5 G#5 | A5:3 F#5 C#5:4 | D5:3 F#5 B5 - A5 F#5 | G#5:3 A5 B5 - D6 - | C#6:3 B5 A5 - E5 - | G5:3 A5 C#6:4',
    lead:".:4 . . F#5' A5' | .:4 . . E5' G#5' | .:4 . . G#5' B5' | .:4 . . F#5' A5' | .:4 . . D5' F#5' | .:4 . . E5' B5' | .:4 . C#5 E5 A5 | .:4 G5 E5 C#5 A4",
    drums:{k:'x.....x.x.......',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',j:'....x.......x...'}},
  form:['A','A2','B','A2']});

// SWATCO: A QUIETER TOMORROW. Clean, pleasant, room temperature. The company jingle (three notes and a tick) every other bar,
// exactly on time. The Hum is in here too, right down in the air conditioning, turned as low as it will go. Not off, though.
defSong('swatco',{bpm:88,key:'E',vol:1.45,echo:{t:1,fb:.4,lp:3200},
  tracks:{
    logo:{inst:'glass',vol:.32,pan:.12,echo:.3,verb:.45},
    keys:{inst:'soft',vol:.22,pan:-.2,at:'D#4',verb:.3,pat:"x' . . . x' . . ."},
    tone:{inst:'sub',vol:.13,pan:.4,verb:.35,echo:.3,pat:". . B5' . . . B5' ."},
    air:{inst:'choir',vol:.17,verb:.6},
    pad:{inst:'pad',vol:.14,at:'D#3',verb:.45,pat:'x:8'},
    bass:{inst:'sub',vol:.42,at:'E2',pat:'b:3 . . . b .'},
    drums:{kit:1,vol:.26,pat:{i:'x.......x.......',h:'....o.......o...',k:'x...............'}},
  },
  A:{bars:8,ch:'Emaj7 | Emaj7 | Amaj7 | Amaj7 | C#m7 | C#m7 | F#m7 | B7sus4',
    logo:'G#5 - B5 - D#5:4 | .:8 | G#5 - B5 - E5:4 | .:8 | G#5 - B5 - E5:4 | .:8 | A5 - C#6 - E5:4 | .:8'},
  B:{bars:8,ch:'E | B/D# | C#m7 | G#m7 | F#m7 | F#m7 | Cmaj7 | B7sus4',logo:'.:8 *5 | .:4 E5 - C#5 - | B4 - E5 - G5:4 | F#5:6 . .',
    air:'E3:8 | B3:8 | C#4:8 | G#3:8 | F#3:8 | -:6 . . | .:8 | .:8',tone:". . B5' . . . B5' . | % | % | % | . . A5' . . . A5' . | % | . . G5' . . . G5' . | . . F#5' . . . F#5' ."},
  C:{bars:8,ch:'Amaj7 | Am6 | G#m7 | C#m7 | Amaj7 | Am6 | Emaj7 | Emaj7',
    logo:'E5:3 C#5 G#5:4 | F#5:3 E5 C5:4 | D#5:3 B4 F#5:4 | E5:6 . . | E5:3 C#5 G#5:4 | A5:3 F#5 C5:4 | B4 - D#5 - G#5:4 | -:4 .:4',drums:{i:'x...x...x...x...',h:'..o...o...o...o.',k:'x.........x.....'}},
  form:['A','B','C']});

// Walking on squeaky floors past sleeping guards. Everybody hold your breath on the rests. The bass is tiptoeing
// down the Hum (G D Eb Bb A). In section B a guard rolls over.
defSong('sneaking',{bpm:108,key:'G harmonic',swing:.08,vol:1.75,echo:{t:.5,fb:.25,lp:2400},
  tracks:{
    pizz:{inst:'pizz',vol:.55,pan:-.12,verb:.2,echo:.12},
    clar:{inst:'soft',vol:.2,pan:.22,verb:.25},
    mar:{inst:'marimba',vol:.3,pan:.4,verb:.2,echo:.2},
    creak:{inst:'whistle',vol:.09,pan:-.5,glide:.25,verb:.4},
    snore:{inst:'bass',vol:.16,pan:.45,lp:500,verb:.2},
    bass:{inst:'pizz',vol:.66,at:'F#2',verb:.08},
    drums:{kit:1,vol:.24,pat:{w:'x...............',i:'....o.......o...',a:'..o...o...o...o.'}},
  },
  A:{bars:8,ch:'Gm | D/F# | Eb | Bb | Am7b5 | D7 | Gm | D7',
    bass:"G2' . . . G2' . . . | D3' . . . D3' . . . | Eb3' . . . Eb3' . . . | Bb2' . . . Bb2' . . . | A2' . . . A2' . . . | D3' . C3' . A2' . F#2' . | G2' . . . D3' . . . | D2' . . . . . . .",
    pizz:"G4' . Bb4' . D5' . Bb4' . | F#4' . A4' . D5 C5 A4' . | G4' . Bb4' . Eb5' . Bb4' . | F4' . Bb4' . D5 C5 Bb4' . | C5' . . Eb5' . . C5' . | F#4' . A4' . C5' . Eb5' . | D5' . . . Bb4' . G4' . | .:8",
    clar:'.:8 *6 | .:8 | . . F#4 G4 A4 - . .',creak:'.:8 *7 | . . . . . ~D6 ~F6 .'},
  A2:{like:'A',ch:'Gm | D/F# | Eb | Bb | Am7b5 | D7 | Eb D7 | Gm',
    bass:"G2' . . . G2' . . . | D3' . . . D3' . . . | Eb3' . . . Eb3' . . . | Bb2' . . . Bb2' . . . | A2' . . . A2' . . . | D3' . C3' . A2' . F#2' . | Eb3' . . . D3' . D2' . | G2' . . . G2' . . .",
    pizz:"G4' . Bb4' . D5' . Bb4' . | F#4' . A4' . D5 C5 A4' . | G4' . Bb4' . Eb5' . Bb4' . | F4' . Bb4' . D5 C5 Bb4' . | C5' . . Eb5' . . C5' . | F#4' . A4' . C5' . Eb5' . | G5' . Eb5' . F#5' . C5' . | Bb4' . G4' . G4' . . .",
    clar:'.:4 . . G4 A4 | Bb4:3 A4 F#4:4 | .:4 . . G4 Bb4 | D5:3 C5 Bb4:4 | A4 - C5 - Eb5 - D5 C5 | A4 - . . . . . . | Bb4 - G4 - A4 - F#4 - | G4 - . . . . . .',creak:'',
    mar:".:8 *5 | . . F#5' . A5' . C6' . | .:8 | . . D5' . G5' . . ."},
  B:{bars:8,ch:'Cm | Cm | Gm | Gm | Eb | Eb | D7 | D7',clar:'',creak:'.:8 *7 | . . ~A5 ~C6 . . . .',
    snore:'C2:4 .:4 | .:8 | G1:4 .:4 | .:8 | Eb2:4 .:4 | .:8 | D2:4 .:4 | .:8',bass:". . . . . . . . | C3' . . . Eb3' . . . | . . . . . . . . | G2' . . . Bb2' . . . | . . . . . . . . | Eb3' . . . G2' . . . | . . . . . . . . | .:8",
    pizz:".:8 | Eb5' . C5' . G4' . C5' . | .:8 | D5' . Bb4' . G4' . Bb4' . | .:8 | G5' . Eb5' . Bb4' . Eb5' . | .:8 | F#5' . . . . . . .",
    mar:".:4 . . G5' C6' | .:8 | .:4 . . D5' G5' | .:8 | .:4 . . Bb5' Eb6' | .:8 | .:4 . . . F#5' | .:8",
    drums:{w:'................|x...............|................|x...............|................|x...............|................|................',i:'................|....o.......o...|................|....o.......o...|................|....o.......o...|................|................'}},
  form:['A','A2','B','A2']});

// ═════════════ more battles ═════════════

// The ALIEN TRIO: three voices, left, middle and right, passing one tune along. CMD states it, ENG corrects it, and in
// section C NAV comes in with great confidence in the wrong key (F#), alone, until the other two come and get him.
// In section B they hold the Hum between them: C, G, A, E, D, one alien to a note, each on a chord from another planet.
defSong('aliens',{bpm:158,key:'Cm',cut:true,vol:.78,echo:{t:.75,fb:.3,lp:2800},
  tracks:{
    cmd:{inst:'saw',vol:.27,pan:-.45,echo:.18,verb:.15},
    nav:{inst:'pulse25',vol:.29,echo:.2,verb:.15,chorus:.3},
    eng:{inst:'pulse50',vol:.3,pan:.45,echo:.18,verb:.15},
    choir:{inst:'choir',vol:.17,at:'C4',verb:.45},
    arp:{inst:'pulse12',vol:.12,pan:.2,at:'G4',step:16,echo:.2,pat:'x1 x3 x2 x4 x3 x5 x4 x3 x5 x4 x6 x5 x4 x3 x2 x3'},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b . b 8 . b 5 8'},
    drums:{kit:1,vol:.42,pat:{k:'x.....x.x.x.....',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',i:'...x......x..x..'}},
  },
  I:{bars:4,ch:'Abmaj7 | Ebmaj7 | Fmaj7 | G7',arp:'',bass:"b:8 | b:8 | b:8 | b' . b' . b b b b",choir:'x:8',cmd:'C5:8 | .:8 | .:8 | G5 F5 D5 B4 D5 F5 G5 B5',nav:'.:8 | G5:8 | .:8 | B4 D5 F5 G5 F5 D5 F5 G5',eng:'.:8 | .:8 | A5:8 | D5 F5 G5 B5 G5 F5 B5 D6',
    drums:{C:'x...............|x...............|x...............|................',K:'x...............|x...............|x...............|x...x...x.x.x.x.',s:'................*3|x...x...xxxxxxxx',i:'........x.x.x.x.'}},
  A:{bars:8,ch:'Cm | Ab | Eb | Bb | Fm | Db | G7sus4 | G7',
    cmd:'C5:2 G4 C5 Eb5:2 D5 C5 | Eb5:3 D5 C5 - Ab4 - | .:8 | .:8 | .:8 | .:8 | C5:3 D5 F5:4 | B4:4 D5:4',
    eng:'.:8 | .:4 . Eb4 Ab4 C5 | Bb4:2 G4 Bb4 Eb5:2 F5 G5 | F5:3 Eb5 D5 - Bb4 - | .:8 | .:8 | G5:3 F5 D5:4 | F5:4 G5:4',
    nav:'.:8 | .:8 | .:8 | .:4 . Bb4 D5 F5 | Ab5:2 F5 Ab5 C6:2 Bb5 Ab5 | Ab5:3 F5 Db5 - F5 - | C6:3 Bb5 G5:4 | B5:4 D6:4',
    drums:{C:'x...............|................*7',k:'x.....x.x.x.....',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',i:'...x......x..x..'}},
  B:{bars:8,ch:'Abmaj7 | Ebmaj7 | Fmaj7 | Cmaj7 | Bbmaj7 | Bbmaj7 | Dm7b5 | G7',choir:'x:8',vol:{arp:1.4},
    cmd:'C5:8 | . . Bb4 D5 G5 - . . | C5:4 E5:4 | E5:8 | D5:8 | -:8 | F5:4 Ab5:4 | G5:3 F5 D5 - B4 -',
    nav:'. . Eb5 G5 Ab5 - . . | G5:8 | . . A4 C5 E5 - . . | G5:4 B5:4 | F5:8 | -:4 A5:4 | C6:3 Ab5 F5:4 | B5:3 G5 F5 - D5 -',
    eng:'Ab4:4 C5:4 | D5:4 Bb4:4 | A5:8 | . . B4 E5 G5 - . . | A5:8 | -:4 F5:4 | D5:4 F5:4 | D5:4 G5:4',
    drums:{K:'x.......x.......',s:'....x.......x...',r:'x...x...x...x...',C:'x...............|................*3'}},
  C:{bars:8,ch:'Cm | Cm | F#m | F#m | F#m | F#m | Cm | Db G7',arp:'',
    cmd:"C5:2 G4 C5 Eb5:2 D5 C5 | G5' . Eb5' . C5' . . . | .:8 | .:8 | .:8 | F#4' .:7 | C5:2 G4 C5 Eb5:2 D5 C5 | F5 Ab5 Db6 Ab5 G5 F5 D5 B4",
    nav:"C5:2 G4 C5 Eb5:2 D5 C5 | G5' . Eb5' . C5' . . . | F#5:2 C#5 F#5 A5:2 G#5 F#5 | C#6:3 A5 F#5:4 | F#5:2 C#5 F#5 A5:2 G#5 F#5 | A5' . . . . . . . | Eb5:2 C5 Eb5 G5:2 F5 Eb5 | Ab5 Db6 F6 Db6 B5 G5 F5 D5",
    eng:"C5:2 G4 C5 Eb5:2 D5 C5 | G5' . Eb5' . C5' . . . | .:8 | .:8 | .:8 | . . . . . B4' C5' D5' | G4:2 Eb4 G4 C5:2 Bb4 G4 | Db5 F5 Ab5 F5 D5 B4 G4 F4",
    bass:"b' . b' . b' . b b | b' . b' . b' . . . | .:8 | .:8 | . . . . b' . . . | b' . . . . . . . | b . b 8 . b 5 8 | b b b b b b b b",
    drums:{k:'x...x...x...x.x.|x...x...x.......|................|................|................|x...............|x.....x.x.x.....|x...x...x...x...',s:'x...x...x...x...|x...x...x.......|................|................|................|..........x.x.x.|....x.......x..o|x.x.x.x.xxxxxxxx',i:'................|................|x.......x.......|%|x...x...x...x...|x...............|...x......x..x..|................',C:'................*6|x...............|................'}},
  form:['I','A','B','A','C'],loop:1});

// DEET & NELLA. A tango for two people who both think they are leading. He is the accordion, she is the violin, and they
// interrupt each other all the way through; the tuba falls over once every eight bars. In section B they forget to argue
// and, for eight whole bars, play the Hum together (A E F C B). Then somebody treads on somebody's foot.
defSong('swatbattle',{bpm:138,key:'A harmonic',cut:true,vol:.84,echo:{t:.5,fb:.2,lp:2600},
  tracks:{
    reed:{inst:'reed',vol:.3,pan:-.35,echo:.1,verb:.15},
    violin:{inst:'strings',vol:.38,pan:.35,glide:.06,echo:.1,verb:.2},
    tuba:{inst:'brass',vol:.26,pan:.1,verb:.12},
    chop:{inst:'pulse50',vol:.15,pan:-.15,at:'E3',pat:"x' . . x' x' . x' ."},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b - . b 5 - b -'},
    drums:{kit:1,vol:.4,pat:{k:'x.....x.x...x...',s:'......o.....x.oo',j:'x...x...x...x...',h:'..x...x...x...x.'}},
  },
  I:{bars:2,ch:'E7 | E7',chop:"x' . . x' x' . x' . | x' . . . . . . .",bass:"b' . . b' b' . b' . | b' . . . . . . .",reed:"E4 F4 G#4 B4 D5' . B4' . | G#4' .:7",violin:".:8 | . . E5 G#5 B5 D6 E6' .",tuba:'',drums:{k:'x.....x.x...x...|x...............',s:'x.....x.x...x...|x.......xxxxxxxx'}},
  A:{bars:8,ch:'Am | Am | E7 | E7 | Dm | Am | B7 | E7',
    reed:"A4' . C5' . E5:3 D#5 | E5' . . . . . . . | D5' . B4' . G#4:3 A4 | B4' . . . . . . . | F5:3 E5 D5' . A4' . | . . . . . . . . | A5 F#5 D#5 B4 . . . . | .:8",
    violin:". . . . . . . . | . . A5 G#5 A5 C6 E6' . | . . . . . . . . | . . G#5 F5 E5 D5 B4' . | . . . . . . . A5 | C6:3 B5 A5' . E5' . | . . . . B5 A5 F#5 D#5 | E5' . G#5' . B5 D6 G#5 B5",
    tuba:".:8 *7 | . . . . . . E3 E2\\",
    drums:{C:'x...............|................*7',k:'x.....x.x...x...',s:'......o.....x.oo|%|%|%|%|%|%|x.....x.....x.x.',j:'x...x...x...x...',h:'..x...x...x...x.'}},
  A2:{like:'A',ch:'Am | Am | E7 | E7 | Dm | Am | F E7 | Am',
    reed:"A4' . C5' . E5:3 D#5 | E5' . . . C5:3 A4 | D5' . B4' . G#4:3 A4 | B4' . . . G#4:3 E4 | F5:3 E5 D5' . A4' . | E4:3 A4 C5' . A4' . | A4 - C5 - B4 - D5 - | C5' . A4' A4' A4' . . .",
    violin:"A5:3 G#5 A5' . E5' . | . . A5 G#5 A5 C6 E6' . | B5:3 A5 G#5' . E5' . | . . G#5 F5 E5 D5 B4' . | A5:3 G5 F5' . D5' . | C6:3 B5 A5' . E5' . | F5 A5 C6 A5 G#5 E5 G#5 B5 | A5' . A5' A5' A5' . . .",
    tuba:".:8 *6 | .:8 | . . . . . A2' E2' A1'"},
  B:{bars:8,ch:'Am | E/G# | F | C | Bm7b5 | E7 | Am | E7',chop:"x' . x' x' x' . x' .",
    reed:'A4:8 | E5:8 | F5:8 | C5:8 | B4:8 | -:4 .:4 | C5 B4 A4 G#4 A4 C5 E5 A5 | G#5 E5 D5 B4 G#4 E4 . .',
    violin:'.:4 E5 A5 C6 A5 | .:4 B4 E5 G#5 B5 | .:4 A5 C6 F6 C6 | .:4 G5 C6 E6 C6 | D6:4 F6:4 | E6:3 D6 B5 - G#5 - | A5:6 B5 C6 | B5 G#5 E5 D5 B4 G#4 . .',
    tuba:".:8 *7 | . . . . . . E3' E2\\",
    drums:{C:'x...............|................*7',K:'x.......x.......',S:'....x.......x...',h:'x.x.x.x.x.x.x.x.',j:'....x.......x...'}},
  C:{bars:8,ch:'F | F | C/E | C/E | Dm | Dm | B7/D# | E7',chop:"x' . . . x' . . .",bass:"b . . . 5 . . .",
    reed:"C5' F5' C5' A4' . . . . | C5' F5' C5' A4' . . . . | C5' E5' C5' G4' . . . . | C5' E5' C5' G4' . . . . | A4' D5' A4' F4' . . A4' D5' | A4' F4' . . A4' D5' A4' F4' | B4' D#5' F#5' A5' B4' D#5' F#5' A5' | [E4 G#4 D5]' . [E4 G#4 D5]' . [E4 G#4 D5]:2 . .",
    violin:". . . . A5' C6' A5' F5' | . . . . A5' C6' F6' C6' | . . . . G5' C6' G5' E5' | . . . . G5' C6' E6' C6' | . . F5' A5' F5' D5' . . | . . F5' A5' . . F5' A5' | D#5' F#5' A5' B5' D#5' F#5' A5' B5' | [B4 E5 G#5]' . [B4 E5 G#5]' . [D5 G#5 B5]:2 . .",
    tuba:".:8 *7 | . . . . . . . E2'",
    drums:{k:'x...............',i:'x.x.x.x.x.x.x.x.',s:'................*6|x.x.x.x.x.x.x.x.|x...x...x.......',w:'......x.......x.'}},
  form:['I','A','A2','B','C','A2'],loop:1});

// ARMY ANTS at the bridge. One riff, one drum, no pauses, and every time round it comes back two steps higher. Far below,
// so low you would take it for footsteps, the brass are marching to the Hum (E B C G F#): they forgot it, their feet didn't.
defSong('armyants',{bpm:152,key:'Em',cut:true,vol:.63,echo:{t:.5,fb:.2,lp:2200},
  tracks:{
    lead:{inst:'saw',vol:.3,pan:-.05,echo:.15,verb:.14},
    brass:{inst:'brass',vol:.28,pan:.2,verb:.25},
    low:{inst:'brass',vol:.27,pan:-.2,verb:.3},
    riff:{inst:'pick',vol:.36,pan:-.1,step:16},
    bass:{inst:'bass',vol:.42,at:'E1',pat:'b b b b b b b b'},
    drums:{kit:1,vol:.42,pat:{K:'x...x...x...x...',s:'x.xxx.xxx.xxx.xx',S:'....x.......x...'}},
  },
  A:{bars:8,ch:'Em | Em | Em | Em | C | C | Am | B7',
    riff:"@16 E3 . E3 E3 . E3 F3 E3 . E3 E3 . G3 . F3 . *4 | C3 . C3 C3 . C3 D3 C3 . C3 C3 . E3 . D3 . *2 | A2 . A2 A2 . A2 B2 A2 . A2 A2 . C3 . B2 . | B2 . B2 B2 . B2 C3 B2 . B2 B2 . D#3 . F#3 .",
    lead:'.:8 | .:8 | E5:3 B4 E5 F5 E5 - | G5:3 F5 E5 - B4 - | E5:3 C5 E5 F#5 G5 - | A5:3 G5 E5 - C5 - | C6:3 B5 A5 - E5 - | D#5 - F#5 - A5 - B5 -',
    drums:{C:'x...............|................*7',K:'x...x...x...x...',s:'x.oox.oox.oox.oo|%|x.xxx.xxx.xxx.xx|%|%|%|%|%',S:'................|................|....x.......x...*6'}},
  B:{bars:8,ch:'Em | Bm | C | G | F#m7b5 | B7 | Em | B7',
    low:'E3:8 | B3:8 | C4:8 | G3:8 | F#3:8 | -:8 | .:8 | .:8',riff:"@16 E3 . E3 E3 . E3 F3 E3 . E3 E3 . G3 . F3 . | B2 . B2 B2 . B2 C3 B2 . B2 B2 . D3 . C3 . | C3 . C3 C3 . C3 D3 C3 . C3 C3 . E3 . D3 . | G2 . G2 G2 . G2 A2 G2 . G2 G2 . B2 . A2 . | F#2 . F#2 F#2 . F#2 G2 F#2 . F#2 F#2 . A2 . C3 . | B2 . B2 B2 . B2 C3 B2 . B2 B2 . D#3 . F#3 . | E3 . E3 E3 . E3 F3 E3 . E3 E3 . G3 . F3 . | B2 . D#3 . F#3 . A3 . B3 . A3 . F#3 . D#3 .",
    brass:'.:4 [G4 B4]:4 | .:4 [F#4 B4]:4 | .:4 [G4 C5]:4 | .:4 [G4 B4]:4 | [A4 C5]:4 [C5 E5]:4 | [B4 D#5]:4 [A4 D#5]:4 | [G4 B4 E5]:3 [G4 B4 E5]:3 [G4 B4 E5]:2 | [A4 B4 D#5]:4 [B4 D#5 F#5]:4',
    lead:". . B5' . G5' . E5' . | . . B5' . F#5' . D5' . | . . C6' . G5' . E5' . | . . B5' . G5' . D5' . | A5:3 G5 F#5 - C5 - | B4 - D#5 - F#5 - A5 - | G5:3 F#5 E5 - B4 - | D#5 F#5 A5 B5 D#6 B5 A5 F#5",
    drums:{K:'x...x...x...x...',s:'x.xxx.xxx.xxx.xx|%|%|%|%|%|%|xxxxxxxxxxxxxxxx',S:'....x.......x...',C:'x...............|................*3'}},
  form:['A','B','A+2','B+2','A+4','B+4']});

// ═════════════ going places ═════════════

// The green darner, off the roof and over the whole lit-up city. Rain, wind, no hands. Horns that jump an octave and stay
// up there; when the clouds open (section B) the high strings are flying the Hum: D A B F# E.
defSong('dragonfly',{bpm:164,key:'D',vol:.8,echo:{t:.75,fb:.32,lp:3200},
  tracks:{
    horn:{inst:'brass',vol:.36,pan:-.08,echo:.18,verb:.28},
    strings:{inst:'strings',vol:.3,pan:.15,verb:.35,chorus:.3},
    lead:{inst:'lead',vol:.26,pan:.1,echo:.22,verb:.16},
    wing:{inst:'pluck',vol:.2,pan:.38,at:'F#4',step:16,echo:.18,pat:'x1 x2 x3 x4 x3 x2 x3 x4 x5 x4 x3 x4 x3 x2 x3 x2'},
    pad:{inst:'pad',vol:.12,at:'F#3',verb:.35,pat:'x:8'},
    bass:{inst:'bass',vol:.42,at:'D2',pat:'b . b b . b b 8'},
    drums:{kit:1,vol:.38,pat:{k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  },
  A:{bars:8,ch:'D | C/D | G/D | D | Bm7 | A/C# | G | A',
    horn:'D5:3 A4 D5 E5 F#5 A5 | G5:6 E5 C5 | B4:3 D5 G5 A5 B5 G5 | A5:8 | B5:3 A5 F#5 - D5 - | E5:6 C#5 E5 | D5:3 E5 G5 - B5 - | A5:6 . .',
    drums:{C:'x...............|................*7',k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  A2:{like:'A',ch:'D | C/D | G/D | D | Bm7 | A/C# | G A | D',
    horn:'D5:3 A4 D5 E5 F#5 A5 | G5:6 E5 C5 | B4:3 D5 G5 A5 B5 G5 | A5:8 | B5:3 A5 F#5 - D5 - | E5:6 C#5 E5 | D5 - G5 - C#5 - E5 - | D5:6 . .',
    strings:'F#5:8 | E5:4 G5:4 | G5:4 D5:4 | F#5:4 A5:4 | F#5:8 | A5:8 | B5:4 A5:4 | A5:6 . .'},
  B:{bars:8,ch:'D | A/C# | Bm7 | F#m7 | Em7 | Em7/A A7 | Gmaj7 | A7sus4 A7',horn:'',vol:{wing:1.3},
    strings:'D5:8 | A5:8 | B5:8 | F#5:8 | E5:8 | -:4 G5:4 | B5:4 F#5:4 | E5:4 C#5:4',
    lead:'.:4 . A5 D6 A5 | .:4 . E5 A5 C#6 | .:4 . F#5 B5 D6 | C#6:4 . A5 F#5 C#5 | .:4 . B4 E5 G5 | B5:3 A5 G5 - E5 - | D6:3 B5 F#5 - D5 - | D5:4 C#5 E5 G5 A5',
    drums:{k:'x...x...x...x...',s:'....x.......x...',H:'..x...x...x...x.',C:'x...............|................*3'}},
  C:{bars:8,ch:'Bbmaj7 | C | Am7 | Dm7 | Bbmaj7 | C | D | A7',strings:'D5:8 | E5:8 | C5:8 | F5:8 | D5:4 F5:4 | E5:4 G5:4 | F#5:8 | E5:8',
    horn:'F5:3 D5 F5 - A5 - | G5:3 E5 C5:4 | E5:3 C5 E5 - G5 - | F5:3 E5 D5:4 | F5:3 A5 D6 - C6 - | E6:3 D6 C6 - G5 - | A5:6 F#5 A5 | C#6:4 E6:4',
    drums:{K:'x.......x.......|%|%|%|x.......x.......|%|x...x...x...x...|x.x.x.x.x.x.x.x.',S:'....x.......x...|%|%|%|%|%|%|x...x...xxxxxxxx',r:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  form:['A','A2','B','C','B']});

// Launch day. One pulse, then two, and every eight bars somebody else you know joins in: strings, a drum, a brass band,
// the whole village. The little engine at the front is running on the Hum in eighth notes (Bb F G D C) from the first bar.
defSong('launch',{bpm:104,key:'Bb',vol:.9,echo:{t:.75,fb:.3,lp:2800},
  tracks:{
    engine:{inst:'pluck',vol:.34,pan:-.2,echo:.25,verb:.15,pat:'Bb4 F5 G5 D5 C5 F5 G5 D5'},
    strings:{inst:'strings',vol:.27,pan:.12,verb:.35},
    brass:{inst:'brass',vol:.28,pan:-.1,verb:.3},
    lead:{inst:'lead',vol:.25,pan:.05,echo:.2,verb:.18},
    choir:{inst:'choir',vol:.22,pan:.2,verb:.5},
    pad:{inst:'pad',vol:.13,at:'D3',verb:.4,pat:'x:8'},
    bass:{inst:'tri',vol:.42,at:'Eb2',pat:'b b b b b b b b'},
    drums:{kit:1,vol:.38},
  },
  A:{bars:8,ch:'Bb | Bb | Gm7 | Gm7 | Eb | Eb | F7sus4 | F7sus4',pad:'.:8 *2 | x:8 *6',bass:'.:8 *4 | b . . . b . . . *4',drums:{l:'................*4|x...............*4',i:'................*6|x...x...x...x...*2'},
    lead:'.:8 *8'},
  B:{bars:8,ch:'Bb | F/A | Gm7 | Dm7 | Eb | Bb/D | Cm7 | F7sus4 F7',bass:'b . b . b . b .',
    strings:'D5:3 C5 D5 - F5 - | C5:6 A4 C5 | Bb4:3 C5 D5 - G5 - | F5:6 D5 F5 | G5:3 F5 Eb5 - Bb4 - | D5:6 Bb4 D5 | Eb5:3 F5 G5 - Bb5 - | Bb5:4 A5:4',
    drums:{k:'x.......x.......',a:'x.o.x.o.x.o.x.o.',i:'....x.......x...',s:'................*7|........x...x.xx'}},
  C:{bars:8,ch:'Bb | F/A | Gm7 | Dm7 | Eb | Bb/D | Cm7 F7 | Bb',vol:{engine:.9},
    brass:'D5:3 C5 D5 - F5 - | C5:6 A4 C5 | Bb4:3 C5 D5 - G5 - | F5:6 D5 F5 | G5:3 F5 Eb5 - Bb4 - | D5:6 Bb4 D5 | Eb5 - G5 - Bb5 - A5 - | Bb5:6 . .',
    strings:'Bb4:8 | F4:8 | G4:8 | D4:8 | G4:8 | F4:8 | G4:4 A4:4 | Bb4:6 . .',lead:'.:4 . F5 Bb5 F5 | .:4 . F5 A5 F5 | .:4 . G5 Bb5 D6 | .:4 . A5 D6 A5 | .:4 . Bb5 G5 Eb5 | .:4 . F5 Bb5 F5 | .:8 | . F5 Bb5 D6 F6 - . .',
    drums:{k:'x.....x.x.......',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*7'}},
  D:{bars:8,ch:'Eb | F/Eb | Dm7 | Gm7 | Cm7 | Eb/F | Gb | F7',choir:'x:8',
    strings:'G5:4 Bb5:4 | A5:3 G5 F5:4 | F5:4 A5:4 | G5:3 F5 D5:4 | Eb5:4 G5:4 | G5:3 Bb5 Eb6:4 | Db6:4 Bb5:4 | A5:4 C6:4',brass:"Bb4:4 G4:4 | C5:4 A4:4 | A4:4 F4:4 | Bb4:4 D5:4 | G4:4 C5:4 | Bb4:4 G4:4 | Bb4:3 Bb4 Db5 - Bb4 - | C5 - A4 - C5 - Eb5 -",
    drums:{K:'x...x...x...x...',s:'....x.......x...|%|%|%|%|%|x...x...x...x...|x.x.x.x.xxxxxxxx',H:'..x...x...x...x.',j:'x.x.x.x.x.x.x.x.',y:'................*6|x...............|................',C:'x...............|................*7'}},
  form:['A','B','C','D','C'],loop:1});

// TO THE MOON. One careful owner, several careless ones, and somebody has left a surf record in the glovebox: a twangy
// guitar, tumbling toms, no brakes. In section B the theremin (naturally there is a theremin) wobbles out the Hum: G D E B A.
defSong('flight',{bpm:172,key:'Em',vol:.84,echo:{t:.5,fb:.3,lp:3200},
  tracks:{
    surf:{inst:'pick',vol:.52,pan:-.12,echo:.28,verb:.3},
    thrm:{inst:'hum',vol:.4,pan:.12,glide:.2,echo:.25,verb:.4},
    organ:{inst:'organ',vol:.14,pan:.32,at:'G3',verb:.15,pat:". . x' . . . x' ."},
    chug:{inst:'pick',vol:.22,pan:.4,at:'E3',pat:"b' b' 5' b' b' b' 5' b'"},
    stars:{inst:'pulse12',vol:.1,pan:-.4,at:'E5',step:16,echo:.35,pat:'. . . . . . . . . . x4 . x3 . x2 .'},
    bass:{inst:'bass',vol:.42,at:'E1',pat:'b . b 5 8 . 5 b'},
    drums:{kit:1,vol:.4,pat:{k:'x.....x.x.......',s:'....x..x....x...',r:'x.x.x.x.x.x.x.x.'}},
  },
  A:{bars:8,ch:'Em | Em | G | G | C | C | B7 | B7',
    surf:"E4' E4' G4' G4' A4' A4' B4' B4' | D5' D5' B4' B4' A4 G4 E4 - | G4' G4' B4' B4' D5' D5' E5' E5' | D5:3 B4 G4 - . . | C5' C5' E5' E5' G5' G5' E5' E5' | A5:3 G5 E5 - C5 - | B4' B4' D#5' D#5' F#5' F#5' A5' A5' | B5:3 A5 F#5 D#5 B4 A4",
    drums:{C:'x...............|................*7',k:'x.....x.x.......|%|%|%|%|%|%|x...x...x...x...',s:'....x..x....x...|%|%|%|%|%|%|x..x..x.........',r:'x.x.x.x.x.x.x.x.|%|%|%|%|%|%|................',t:'................*7|..........xx....',m:'................*7|............xx..',l:'................*7|..............xx'}},
  A2:{like:'A',ch:'Em | Em | G | G | C | C | B7 | Em',
    surf:"E4' E4' G4' G4' A4' A4' B4' B4' | D5' D5' B4' B4' A4 G4 E4 - | G4' G4' B4' B4' D5' D5' E5' E5' | D5:3 B4 G4 - . . | C5' C5' E5' E5' G5' G5' E5' E5' | A5:3 G5 E5 - C5 - | B4' B4' D#5' D#5' F#5 A5 F#5 D#5 | E5' . E5' G5' E5' . . .",
    thrm:'.:8 | .:4 . . ~B4:2 | ~G5:6 F#5:2 | G5:4 D5:4 | ~E5:6 G5:2 | ~E5:4 C5:4 | ~B4:4 D#5:4 | E5:6 . .'},
  B:{bars:8,ch:'G | D/F# | Em | Bm | Am | Am7 D7 | C | B7',chug:'',organ:'x:8',
    thrm:'~G4:8 | ~D5:8 | ~E5:8 | ~B4:8 | ~A4:8 | -:6 . . | .:8 | .:8',
    surf:". . B4' D5' G5' D5' B4' . | . . A4' D5' F#5' D5' A4' . | . . B4' E5' G5' E5' B4' . | . . B4' D5' F#5' D5' B4' . | . . C5' E5' A5' E5' C5' . | E5' G5' C6' A5' F#5' A5' D6' C6' | C6:3 B5 G5 - E5 - | D#5' F#5' A5' B5' D#6' B5' A5' F#5'",
    drums:{k:'x...x...x...x...',s:'....x.......x...',H:'..x...x...x...x.',C:'x...............|................*3'}},
  form:['A','A2','B','A2']});

// ═════════════ minigames and side streets ═════════════

// Two millimetres tall. Everything is plucked, everything is close, and the only slow thing in the song is the giants:
// a bassoon a long way up, and underneath, one footstep to a bar, the ground itself walking the Hum (D A B F# E).
defSong('small',{bpm:126,key:'D',swing:.07,vol:1.5,echo:{t:.5,fb:.24,lp:3400},
  tracks:{
    pluck:{inst:'pluck',vol:.46,pan:-.12,echo:.18,verb:.14},
    pizz:{inst:'pizz',vol:.4,pan:.3,verb:.16},
    drip:{inst:'bell',vol:.13,pan:.5,echo:.4,verb:.4},
    giant:{inst:'reed',vol:.17,pan:-.2,verb:.4},
    tick:{inst:'marimba',vol:.22,pan:-.42,at:'D4',pat:"x1' x3' x2' x3' x1' x3' x2' x3'"},
    bass:{inst:'pizz',vol:.6,at:'D2',pat:"b' . . 5' . . b' ."},
    foot:{inst:'sub',vol:.34,at:'D2',verb:.2},
    drums:{kit:1,vol:.28,pat:{w:'x.....x...x.....',i:'....x.......x...',a:'x.oox.oox.oox.oo'}},
  },
  A:{bars:8,ch:'D | A/C# | Bm7 | F#m | G | D/F# | Em7 | A7',
    pluck:"D5' F#5' A5' F#5' D5' . A5 . | C#5' E5' A5' E5' C#5' . A5 . | D5' F#5' B5' F#5' D5' . B5 A5 | F#5:3 E5 C#5 - . . | B4' D5' G5' D5' B5 - A5 G5 | F#5' D5' A5' F#5' D5' . F#5 . | G5' E5' B5' G5' E5' . G5 B5 | A5:3 G5 E5 - C#5 -",
    drip:'.:8 *3 | . . . . . F#6 C#6 . | .:8 *3 | . . . . . . A6 .'},
  A2:{like:'A',ch:'D | A/C# | Bm7 | F#m | G | D/F# | Em7 A7 | D',
    pluck:"D5' F#5' A5' F#5' D5' . A5 . | C#5' E5' A5' E5' C#5' . A5 . | D5' F#5' B5' F#5' D5' . B5 A5 | F#5:3 E5 C#5 - . . | B4' D5' G5' D5' B5 - A5 G5 | F#5' D5' A5' F#5' D5' . F#5 . | G5' E5' B5' G5' A5' E5' C#5' E5' | D5' . D5' F#5' D6' . . .",
    pizz:". . . . . . F#4' A4' | E4' . . . . . E4' A4' | F#4' . . . . . . . | . . . . C#5' A4' F#4' C#4' | D4' . . . G4' . . . | A4' . . . A4' . . . | B4' . G4' . C#5' . A4' . | A4' . F#4' A4' D5' . . ."},
  B:{bars:8,ch:'D | A/C# | Bm7 | F#m7 | Em7 | A7 | G | A7sus4 A7',bass:". . . . b' . 5' .",foot:'D3:4 .:4 | A2:4 .:4 | B2:4 .:4 | F#2:4 .:4 | E2:4 .:4 | -:4 .:4 | .:8 | .:8',
    giant:'F#3:6 E3 F#3 | A3:4 E3:4 | D4:6 C#4 B3 | A3:8 | G3:4 B3:4 | C#4:4 A3:4 | B3:3 D4 G4 - F#4 - | E4:8',
    pluck:". . A5' . F#5' . . . | . . A5' . E5' . . . | . . B5' . F#5' . . . | . . A5' . E5' . C#5' . | . . G5' . E5' . . . | . . G5' . E5' . C#5' . | D5' G5' B5' G5' D5' . B5 . | D5' E5' A5' E5' C#5' E5' G5' A5'",
    drums:{l:'x...............',i:'....x...x...x...',a:'x.o.x.o.x.o.x.o.'}},
  form:['A','A2','B','A2']});

// SORTING. Factory funk. The belt runs at one speed; the work does not. A is the tune in its overalls. In B it goes past
// twice as fast. In C, twice as fast again, in half the bars, until something jams, everything stops, and the shift bell
// starts it over. The three clanks and the whistle in bar 8 are the plant's own. The Hum (C G A E D) is stamped on the bass.
defSong('sorting',{bpm:112,key:'C',vol:.86,echo:{t:.5,fb:.2,lp:2800},
  tracks:{
    lead:{inst:'marimba',vol:.55,pan:-.1,verb:.12,echo:.1},
    clav:{inst:'pick',vol:.26,pan:.34,at:'G3',step:16,pat:"x' . . x' . . x' . . x' . . x' . x' ."},
    brass:{inst:'brass',vol:.24,pan:-.25,verb:.18},
    wire:{inst:'pulse25',vol:.11,pan:.45,echo:.2},
    bass:{inst:'bass',vol:.48,at:'E1',step:16,pat:"b - . b' . . 5' . b - . 8' . 8' 5' ."},
    drums:{kit:1,vol:.42,pat:{k:'x..x..x...x.....',s:'....x.......x..o',h:'x.xxx.xxx.xxx.xx',w:'..x...x...x...x.'}},
  },
  A:{bars:8,ch:'Cmaj7 | Am7 | Dm7 | G7 | Em7 | A7 | Dm7 | G7',
    lead:". E5 . G5 B5 - G5 . | A5 - . E5 . C5 . . | . F5 . A5 C6 - A5 . | B5 - . F5 . D5 . . | . G5 . B5 D6 - B5 . | C#6 - . G5 . E5 . . | . F5 A5 . E5 G5 . D5 | F5 - D5 B4 G4 . . .",
    brass:".:8 | . . . . . . [E4 G4 C5]' . | .:8 | . . . . . . [F4 B4 D5]' . | .:8 | . . . . . . [G4 C#5 E5]' . | .:8 | [F4 B4 D5]' . . [F4 B4 D5]' . . [F4 B4 D5]' ."},
  B:{bars:8,ch:'Cmaj7 Am7 | Dm7 G7 | Em7 A7 | Dm7 G7 | Cmaj7 Am7 | Dm7 G7 | Em7 A7 | Dm7 G7',
    lead:"@16 . E5 . G5 B5 - G5 . A5 - . E5 . C5 . . | . F5 . A5 C6 - A5 . B5 - . F5 . D5 . . | . G5 . B5 D6 - B5 . C#6 - . G5 . E5 . . | . F5 A5 . E5 G5 . D5 F5 - D5 B4 G4 . . . | . E5 . G5 B5 - G5 . A5 - . E5 . C5 . . | . F5 . A5 C6 - A5 . B5 - . F5 . D5 . . | . G5 . B5 D6 - B5 . C#6 - . G5 . E5 . . | F5 A5 C6 A5 F5 D5 E5 F5 G5 B5 D6 B5 G5 F5 D5 B4",
    brass:"[E4 G4 B4]' . . [E4 G4 B4]' . . [E4 G4 C5]' . | [F4 A4 C5]' . . [F4 A4 C5]' . . [F4 B4 D5]' . | [G4 B4 D5]' . . [G4 B4 D5]' . . [G4 C#5 E5]' . | [F4 A4 C5]' . . [F4 A4 C5]' [F4 B4 D5]:4 | [E4 G4 B4]' . . [E4 G4 B4]' . . [E4 G4 C5]' . | [F4 A4 C5]' . . [F4 A4 C5]' . . [F4 B4 D5]' . | [G4 B4 D5]' . . [G4 B4 D5]' . . [G4 C#5 E5]' . | [F4 A4 C5]:4 [F4 B4 D5]:4",
    drums:{k:'x..x..x.x.x...x.',s:'....x..o....x.oo',h:'xxxxxxxxxxxxxxxx',w:'..x...x...x...x.',C:'x...............|................*3'}},
  H:{bars:6,ch:'C | G/B | Am7 | Em7 | Dm7 | Dm7',lead:'',clav:"@16 x' . . . x' . . . x' . . . x' . . .",bass:"@8 C3:2 . C3' . . C3 . | G2:2 . G2' . . G2 . | A2:2 . A2' . . A2 . | E2:2 . E2' . . E2 . | D2:2 . D2' . . D2 . | D2:2 . D2' . . D2 .",
    wire:"C5' E5' G5' C6' G5' E5' C5' E5' | B4' D5' G5' B5' G5' D5' B4' D5' | C5' E5' A5' C6' A5' E5' C5' E5' | B4' E5' G5' B5' G5' E5' B4' E5' | A4' D5' F5' A5' F5' D5' A4' D5' | F5' A5' C6' F6' C6' A5' F5' D5'",
    brass:'E4:3 G4 C5:4 | D4:3 G4 B4:4 | E4:3 A4 C5:4 | E4:3 G4 B4:4 | F4:3 A4 D5:4 | F4:4 A4:4',drums:{K:'x...x...x...x...',w:'x.xx..x.x.xx..x.',i:'....x.......x..x',S:'............x...'}},
  C:{bars:6,ch:'Cmaj7 Am7 Dm7 G7 | Em7 A7 Dm7 G7 | Cmaj7 Am7 Dm7 G7 | Em7 A7 Dm7 G7 | G7 | G7',clav:"@16 x' . x' . x' . x' . x' . x' . x' . x' . *4 | .:16 *2",bass:"@16 b' b' 8' b' b' b' 8' b' b' b' 8' b' b' b' 8' b' *4 | G2' . . . . . . . . . . . . . . . | .:16",
    lead:"@16 E5 G5 B5 G5 A5 E5 C5 E5 F5 A5 C6 A5 B5 F5 D5 F5 | G5 B5 D6 B5 C#6 G5 E5 G5 F5 A5 C6 A5 B5 G5 F5 D5 | E5 G5 B5 G5 A5 E5 C5 E5 F5 A5 C6 A5 B5 F5 D5 F5 | G5 B5 D6 B5 C#6 G5 E5 G5 F5 A5 C6 A5 B5 D6 F6 D6 | G5' . . . . . . . . . . . . . . . | .:16",
    brass:". . [E4 G4]' . . . [F4 B4]' . | . . [E4 G4]' . . . [F4 B4]' . | . . [E4 G4]' . . . [F4 B4]' . | . . [E4 G4]' . [F4 A4]' . [F4 B4]' . | [F4 B4 D5 G5]' .:7 | . . . . . . . G3\\",
    drums:{K:'x...x...x...x...|%|%|x.x.x.x.x.x.x.x.|X...............|................',S:'....x.......x...|%|%|x...x...x.x.xxxx|X...............|................',h:'xxxxxxxxxxxxxxxx|%|%|%|................|................',C:'x...............|................*3|x...............|................',w:'................*4|........x..x..x.|........x...x...'}},
  form:['A','B','H','A','C']});

// DEAD LETTERS. Four hundred million years of things that never arrived. A music box that was in a parcel, still going;
// it skips. The harp under section B is the Hum (G D E B A), one note to a bar, addressed by hand, and at the bottom, where
// the next note ought to go, there's just the space for it.
defSong('deadletters',{bpm:72,key:'G',beats:3,vol:1.55,echo:{t:1.5,fb:.45,lp:1900},
  tracks:{
    box:{inst:'box',vol:.34,pan:-.15,echo:.3,verb:.45},
    keys:{inst:'soft',vol:.26,pan:.15,echo:.15,verb:.35},
    harp:{inst:'harp',vol:.3,pan:.05,verb:.5,echo:.2},
    pad:{inst:'pad',vol:.14,at:'D3',verb:.5,pat:'x:6'},
    left:{inst:'harp',vol:.17,pan:-.4,at:'B3',verb:.3,pat:'. . x:2 x:2'},
    bass:{inst:'sub',vol:.34,at:'E2',pat:'b:5 .'},
    dust:{kit:1,vol:.24,lp:3500,verb:.4,echo:.2,pat:{a:'o.....o.....|....o.......'}},
  },
  A:{bars:8,ch:'Em | Bm7/D | Cmaj7 | G/B | Am7 | Em7 | Fmaj7 | B7sus4 B7 B7',
    box:'B5:3 G5 E5 G5 | F#5:4 D5:2 | E5:3 G5 B5 G5 | D5:4 . . | C5:3 E5 A5 G5 | . . . G5 B4:2 | A5:3 G5 E5 C5 | E5:2 D#5:4'},
  A2:{like:'A',ch:'Em | Bm7/D | Cmaj7 | G/B | Am7 | Em7 | F#m7b5 B7 B7 | Em',
    box:'B5:3 G5 E5 G5 | F#5:4 D5:2 | E5:3 G5 B5 G5 | D5:4 . . | C5:3 E5 A5 G5 | . . . G5 B4:2 | A5:2 F#5:2 D#5:2 | E5:4 . .',
    keys:'G4:6 | A4:4 F#4:2 | G4:4 B4:2 | B4:6 | A4:4 C5:2 | B4:6 | C5:2 B4:2 A4:2 | G4:4 . .'},
  B:{bars:8,ch:'G | D/F# | Em7 | Bm7 | Am7 | Am7 | Cm6 | B7sus4 B7 B7',box:'',harp:'G4:6 | D5:6 | E5:6 | B4:6 | A4:6 | -:6 | .:6 | .:6',
    keys:'D5:3 B4 G4 B4 | A4:4 D4:2 | G4:3 B4 E5 D5 | D5:4 F#4:2 | E4:3 G4 C5 E5 | E5:6 | Eb5:3 D5 C5 A4 | A4:2 F#4:4'},
  form:['A','A2','B','A2']});

// The WARD. A perfectly nice tune. Nothing is wrong with it. The chords underneath are the Hum's own chords (I V vi iii ii),
// and the tune politely stops, twice every eight bars, to let somebody come in. Nobody does. After a moment it goes on.
// Section B is that gap by itself, with the accompaniment waiting. The one place in the game that knows it's missing something.
defSong('ward',{bpm:84,key:'F',vol:1.35,echo:{t:.5,fb:.12,lp:2600},
  tracks:{
    keys:{inst:'soft',vol:.42,pan:-.05,verb:.22},
    under:{inst:'soft',vol:.17,pan:-.25,at:'F3',verb:.2,pat:"x1 x3 x2 x3 x1 x3 x2 x3"},
    box:{inst:'box',vol:.13,pan:.3,verb:.35},
    pad:{inst:'strings',vol:.09,at:'C4',verb:.3,pat:'x:8'},
    bass:{inst:'sub',vol:.38,at:'F2',pat:'b:4 5:4'},
    clock:{kit:1,vol:.2,verb:.15,pat:{i:'x.......o.......'}},
  },
  A:{bars:8,ch:'F | C/E | Dm7 | Am7 | Gm7 | C7 | F | C7sus4',
    keys:'A4:3 C5 F5 - E5 D5 | C5:6 . . | .:8 | .:8 | Bb4:3 D5 G5 - F5 D5 | E5:4 C5:4 | F5:6 . . | .:8',box:'.:8 *7 | . . . . G5:4'},
  A2:{like:'A',ch:'F | C/E | Dm7 | Am7 | Gm7 | C7 | F | F',
    keys:'A4:3 C5 F5 - E5 D5 | C5:6 . . | .:8 | .:8 | Bb4:3 D5 G5 - A5 G5 | E5:4 G5:4 | F5:6 . . | .:8',box:'.:8 *7 | . . . . A5:4'},
  B:{bars:8,ch:'F | C/E | Dm7 | Am7 | Gm7 | Gm7 | Bbm6 | C7sus4 C7',keys:'.:8 | .:8 | .:8 | .:8 | .:8 | . . . . D5 - Bb4 - | Db5:4 G4:4 | F4:4 E4:4',pad:'x:8',box:''},
  form:['A','A2','B','A2']});

// The HEARING. All rise. An organ the size of a mountain and the Auditor's own five notes (E F E D# E, the ones that come
// back with teeth in `finalboss`). Section B is for the witnesses: one after another, very quietly, on the wrong
// instruments for a courtroom, they give evidence. Read their first notes in order: E B C G F#. It's the Hum.
defSong('hearing',{bpm:66,key:'E phrygian',vol:1.02,echo:{t:1,fb:.3,lp:1800},
  tracks:{
    organ:{inst:'organ',vol:.32,pan:-.05,verb:.5},
    inner:{inst:'organ',vol:.15,pan:.15,at:'G3',verb:.5,pat:'x:8'},
    pedal:{inst:'organ',vol:.27,at:'E2',verb:.35,pat:'b:8'},
    sub:{inst:'sub',vol:.24,at:'E2',pat:'b:8'},
    wit1:{inst:'hum',vol:.3,pan:-.3,verb:.45,echo:.15},
    wit2:{inst:'soft',vol:.32,pan:.3,verb:.45,echo:.15},
    gavel:{kit:1,vol:.36,verb:.5},
  },
  A:{bars:8,ch:'Em | F | Em | B7 | C | Am | F#m7b5 | B7',
    organ:'E5:3 F5 E5 - D#5 - | F5:4 C5:4 | E5:3 F5 G5 - E5 - | D#5:6 . . | E5:3 F5 G5 - C6 - | B5:3 A5 E5:4 | C5:3 E5 A5 - F#5 - | F#5:4 D#5:4',
    gavel:{K:'x...............|................*7',S:'x...............|................*7'}},
  B:{bars:8,ch:'Em | Bm7 | Cmaj7 | G | F#m7b5 | B7 | Em | B7',organ:'',pedal:'b:8',inner:'x:8',vol:{inner:.8,pedal:.75},
    wit1:'E4:4 G4:2 F#4:2 | .:8 | C5:4 E5:2 D5:2 | .:8 | F#4:4 A4:2 C5:2 | B4:6 . . | .:8 | .:8',
    wit2:'.:8 | B4:4 D5:2 F#5:2 | .:8 | G4:4 B4:2 D5:2 | .:8 | .:8 | G5:4 E5:2 B4:2 | F#5:4 D#5:4',gavel:''},
  C:{bars:8,ch:'Em | F | G | Am | F | Em/G | F#m7b5 B7 | E',
    organ:'[B4 E5]:3 F5 E5 - D#5 - | [A4 F5]:4 [C5 A5]:4 | [B4 G5]:3 A5 G5 - D5 - | [C5 E5]:4 [E5 A5]:4 | [C5 F5]:3 G5 A5 - C6 - | [E5 B5]:4 [B4 G5]:4 | [A4 C5 E5]:4 [A4 D#5 F#5]:4 | [G#4 B4 E5]:6 . .',
    gavel:{K:'................*7|............x.x.',S:'................*7|............x.x.'}},
  form:['A','B','C']});

// The last of the fight, when the colour has gone and the music with it. A heart, still going. A cold wind. And something
// small, a long way down, that has only managed one note so far. Listen: every fourth bar there's another. (E B C G F#.)
defSong('finalquiet',{bpm:56,key:'Em',vol:1.5,echo:{t:1.5,fb:.5,lp:1500},
  tracks:{
    heart:{kit:1,vol:.5,lp:900,pat:{l:'x..o............'}},
    drone:{inst:'drone',vol:.13,verb:.4},
    wind:{kit:1,vol:.07,lp:1300,verb:.4},
    spark:{inst:'glass',vol:.12,pan:.15,verb:.6,echo:.4},
    small:{inst:'hum',vol:.1,pan:.1,verb:.6,echo:.2},
  },
  A:{bars:20,ch:'Em',drone:'.:16 [E1 B1]:30 .:18 [E1 B1]:30 .:18 [E1 C2]:30 .:18',
    spark:'.:8 *2 | E5:6 . . | .:8 *3 | B5:6 . . | .:8 *3 | C6:6 . . | .:8 *3 | G5:6 . . | .:8 *3 | F#5:6 . . | .:8',
    small:'.:8 *10 | C4:6 . . | .:8 *3 | G3:6 . . | .:8 *3 | F#3:7 . | .:8',wind:{y:'................*4|x...............|................*7|x...............|................*7'}},
  form:['A']});

// ═════════════ dreams, races, parties ═════════════

// THE TRUFFLE DREAM. A gallop, a harp going round and round, and dream logic: every time you go through a door the whole
// song is in a different key and nobody mentions it. F, then A, then C sharp, and one more door brings you out where you
// started. In section B the strings sing the Hum (F C D A G) over the hooves. Registered twice: the minigame calls it `dream`.
{const dream={bpm:152,key:'F',vol:.72,echo:{t:.75,fb:.36,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.3,pan:-.08,chorus:.4,echo:.28,verb:.25,glide:.04},
    strings:{inst:'strings',vol:.33,pan:.12,chorus:.4,verb:.4},
    harp:{inst:'harp',vol:.26,pan:-.36,at:'F4',step:16,echo:.2,verb:.25,pat:'x1 x2 x3 x4 x5 x4 x3 x2 x1 x2 x3 x4 x5 x4 x3 x2'},
    star:{inst:'bell',vol:.14,pan:.45,verb:.5,echo:.4},
    pad:{inst:'pad',vol:.13,at:'E3',verb:.4,chorus:.4,pat:'x:8'},
    bass:{inst:'tri',vol:.42,at:'F2',pat:"b - 5' b' b - 5' 8'"},
    drums:{kit:1,vol:.36,pat:{k:'x.......x.......',i:'x.xxx.xxx.xxx.xx',a:'..x...x...x...x.'}},
  },
  A:{bars:8,ch:'F | G/F | Em7 | Am7 | Dm7 | G | Bbmaj7 | C7sus4 C7',strings:'',
    lead:'C5:3 A4 F4 A4 C5 F5 | E5 - D5 - B4:4 | G4:3 B4 E5 - D5 B4 | C5:6 . . | D5:3 A4 D5 F5 E5 D5 | B4:3 D5 G5:4 | F5 D5 Bb4 D5 F5 - A5 - | G5:3 F5 E5 - C5 -',
    star:'.:8 | . . . . . . D6 G6 | .:8 | . . . . E6 C6 A5 . | .:8 | . . . . . . B5 D6 | .:8 | .:8'},
  B:{bars:8,ch:'F | C/E | Dm7 | Am7 | Gm7 | Bm7b5 | E7sus4 | E7',
    strings:'F4:8 | C5:8 | D5:8 | A4:8 | G4:8 | -:4 .:4 | A4:4 B4:4 | G#4:8',
    lead:'.:4 . A5 F5 C5 | .:4 . G5 E5 C5 | .:4 . F5 A5 D5 | .:4 . E5 C5 A4 | D5:3 F5 Bb5 - A5 G5 | A5:3 F5 D5 - B4 - | E5:4 D5:4 | E5 B4 G#4 B4 E5 G#5 B5 .',
    star:'.:8 *7 | . . . . . B5 E6 G#6',
    drums:{k:'x.......x.......',i:'x.xxx.xxx.xxx.xx',a:'..x...x...x...x.',b:'....x.......x...',s:'................*7|x.xxx.xxx.xxxxxx',y:'................*7|x...............'}},
  form:['A','B','A+4','B+4','A+8','B+8']};
defSong('runner',dream);defSong('dream',dream);}

// The LILYPORT REGATTA. A jig, because it is a pond and there are oars. Squeezebox, tin whistle, somebody hitting a bucket.
// Section B is the last buoy: the foghorn on the Light has been leaning on the Hum (F C D A G) and everyone rows to it.
defSong('regatta',{bpm:198,key:'F',beats:3,vol:.88,echo:{t:.75,fb:.2,lp:3000},
  tracks:{
    whistle:{inst:'whistle',vol:.27,pan:.18,echo:.14,verb:.18},
    box:{inst:'reed',vol:.3,pan:-.18,echo:.08,verb:.14},
    horn:{inst:'brass',vol:.3,pan:-.05,verb:.4},
    strum:{inst:'guitar',vol:.3,pan:.36,at:'F3',verb:.1,pat:"x' . x' x' . x'"},
    bass:{inst:'pizz',vol:.66,at:'F2',pat:"b - . 5 - ."},
    drums:{kit:1,vol:.36,pat:{k:'x.....x.....',i:'x...x.x...x.',j:'..x...x...x.',b:'......x.....'}},
  },
  A:{bars:16,ch:'F | F | Bb | F | C | F | Gm7 | C7 | F | F | Bb | F | Bb | C7 | F | F',
    box:'F4 A4 C5 F5:2 C5 | A4 C5 A4 F4:3 | G4 Bb4 D5 F5:2 D5 | C5:2 A4 F4:3 | E4 G4 C5 E5:2 D5 | C5:2 A4 F4:3 | G4 Bb4 D5 F5 D5 Bb4 | C5:3 G4 A4 Bb4 | F4 A4 C5 F5:2 C5 | A4 C5 A4 F4:3 | G4 Bb4 D5 F5:2 D5 | C5:2 A4 F4:3 | D5:2 F5 Bb5 A5 G5 | E5 G5 E5 C5:2 E5 | F5:3 C5 A4 C5 | F5:3 . . .'},
  A2:{like:'A',ch:'F | F | Bb | F | C | F | Gm7 | C7 | F | F | Bb | F | Bb | C7 | F | F',inst:{strum:'pick'},vol:{box:.7},
    whistle:'F5 A5 C6 F6:2 C6 | A5 C6 A5 F5:3 | G5 Bb5 D6 F6:2 D6 | C6:2 A5 F5:3 | E5 G5 C6 E6:2 D6 | C6:2 A5 F5:3 | G5 Bb5 D6 F6 D6 Bb5 | C6:3 G5 A5 Bb5 | F5 A5 C6 F6:2 C6 | A5 C6 A5 F5:3 | G5 Bb5 D6 F6:2 D6 | C6:2 A5 F5:3 | D6:2 F6 D6 C6 Bb5 | E5 G5 E5 C5:2 E5 | F5:3 C6 A5 C6 | F6:3 . . .',
    box:'A4:3 C5:3 | C5:3 A4:3 | Bb4:3 D5:3 | A4:3 C5:3 | G4:3 C5:3 | A4:3 C5:3 | Bb4:3 D5:3 | E5:3 C5:3 | A4:3 C5:3 | C5:3 A4:3 | Bb4:3 D5:3 | A4:3 C5:3 | F5:3 D5:3 | G4:3 Bb4:3 | A4:3 C5:3 | A4:3 . . .'},
  B:{bars:16,ch:'F | F | C/E | C/E | Dm | Dm | Am | Am | Gm7 | Gm7 | Bb | C | Dm | Bb | C | C7',box:'',
    horn:'F3:6 | -:3 . . . | C4:6 | -:3 . . . | D4:6 | -:3 . . . | A3:6 | -:3 . . . | G3:6 | -:3 . . . | .:6 *6',
    whistle:'. . . F5 A5 C6 | A5:3 C6:3 | . . . E5 G5 C6 | G5:3 E5:3 | . . . D5 F5 A5 | D6:3 A5:3 | . . . C5 E5 A5 | E5:3 C5:3 | . . . Bb4 D5 G5 | F5:3 D5:3 | D5 F5 Bb5 D6:2 Bb5 | C6 G5 E5 C5:3 | D5 F5 A5 D6:2 A5 | Bb5 D6 Bb5 F5:3 | G5 E5 C5 E5 G5 C6 | Bb5 G5 E5 C5 D5 E5',
    drums:{K:'x.....x.....',k:'x.....x...x.',h:'x.x.x.x.x.x.',s:'......x.....|%|%|%|%|%|%|%|%|%|%|%|%|%|......x...x.|x.x.x.xxxxxx',C:'x...........|............*7|x...........|............*7'}},
  form:['A','A2','B']});

// OLD SEVENTEEN AND THE LONG WAIT: the record. The gig in js/mini/cicada.js plays this live, a beat at a time, on its own
// clock; this is the same tune at the same tempo (a beat is 28 frames) with the whole band on it. The chorus is the Hum
// (G D E B A) as a stadium singalong, and in the middle, just before the last chorus, everyone shuts up and hears it.
defSong('cicada',{bpm:128.57,key:'Em',vol:.72,echo:{t:.5,fb:.22,lp:2800},
  tracks:{
    lead:{inst:'saw',vol:.34,pan:-.05,echo:.2,verb:.16,glide:.02},
    gtr:{inst:'pick',vol:.36,pan:-.45,at:'E3',pat:"5' 5' 5' 5' 5' 5' 5' 5'"},
    gtr2:{inst:'pick',vol:.36,pan:.45,at:'B2',pat:"b' b' b' b' b' b' b' b'"},
    organ:{inst:'organ',vol:.13,pan:.2,at:'G3',verb:.2,pat:'x:8'},
    crowd:{inst:'choir',vol:.3,pan:.05,verb:.4},
    hum:{inst:'hum',vol:.34,glide:.1,verb:.6,echo:.2},
    bass:{inst:'bass',vol:.46,at:'E1',pat:'b b b b b b 8 b'},
    drums:{kit:1,vol:.44,pat:{k:'x.....x.x.......',S:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}},
  },
  I:{bars:3,ch:'Em | Em | Em',organ:'',gtr:". . . . . . . . | %| 5' 5' 5' 5' 5' 5' 5' 5'",gtr2:"b' . b' b' . b' b' . | % | b' b' b' b' b' b' b' b'",bass:'.:8 | b . b b . b b . | b b b b b b b b',
    drums:{i:'x...x...x...x...|%|................',k:'................|x.....x.x.......|x...x...x...x...',S:'................*2|x...x...x.x.xxxx'}},
  A:{bars:8,ch:'Em | Em | C | D | Em | Em | C | D',organ:'',
    lead:'E4 . G4 . A4 . G4 . | B4 . A4 . G4 . E4 . | E4 . G4 . C5 . B4 . | A4 - - . F#4 . A4 . | E4 . G4 G4 A4 . G4 . | B4 . A4 . G4 A4 B4 . | C5 . B4 . A4 . G4 . | A4 . B4 . D5 - - .',
    drums:{k:'x.....x.x.......',S:'....x.......x...|%|%|%|%|%|%|....x...x.x.xxxx',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*7'}},
  B:{bars:8,ch:'G | D | Em | Bm | G | D | C | D',
    lead:'G4 . D5 . E5 . B4 . | A4 - - . G4 . A4 . | B4 . B4 A4 G4 - - . | A4 . B4 . D5 - - . | G4 . D5 . E5 . B4 . | A4 - - . B4 . A4 . | G4 . A4 B4 E5 . D5 . | D5 . C5 . B4 . A4 .',
    crowd:"[B4 D5]' . [B4 D5]' . [B4 E5]' . . . | [F#4 A4]:3 . .:4 | [G4 B4]' . [G4 B4]' . [E4 G4]' . . . | [D4 F#4]:3 . .:4 | [B4 D5]' . [B4 D5]' . [B4 E5]' . . . | [F#4 A4]:3 . .:4 | [G4 C5]' . [G4 C5]' . [G4 C5]' . . . | [F#4 A4]:3 . .:4",
    drums:{K:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',j:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  S:{bars:8,ch:'Em | C | G | D | Em | C | Am | B7',vol:{lead:1.1},
    lead:"@16 E4 . G4 . A4 . B4 . ~D5 D5 . . B4 . . . | E5 . D5 . C5 . . . B4 . C5 . G4 . . . | D5 . B4 . G4 . B4 . D5 - - - - - . . | A4 . B4 . D5 . E5 . F#5 - - . D5 . . . | E5 - . . D5 . B4 . A4 . G4 . E4 . . . | G4 . A4 . C5 - . . E5 - . . D5 - . . | A4 . C5 . E5 . C5 . A5 - - . G5 - . . | F#5 . E5 . D#5 . C5 . B4 - - - - - - -",
    drums:{k:'x..x..x.x..x....',S:'....x.......x...|%|%|%|%|%|%|x...x...x.x.xxxx',c:'x...x...x...x...',C:'x...............|................*3'}},
  H:{bars:4,ch:'Em | Em | Em | D7',lead:'',gtr:'',gtr2:'',bass:'.:8 *4',organ:'.:8 *3 | x:8',hum:'G4:4 D5:4 | E5:4 B4:4 | A4:8 | -:4 .:4',drums:{l:'x...............|................*3',i:'................*3|........x...x...',s:'................*3|........o.o.xxxx'}},
  F:{like:'B',bars:9,ch:'G | D | Em | Bm | G | D | C | D | G',gtr:"5' 5' 5' 5' 5' 5' 5' 5' *8 | 5:8",gtr2:"b' b' b' b' b' b' b' b' *8 | b:8",bass:'b b b b b b 8 b *8 | b:8',organ:'x:8',
    lead:'G4 . D5 . E5 . B4 . | A4 - - . G4 . A4 . | B4 . B4 A4 G4 - - . | A4 . B4 . D5 - - . | G4 . D5 . E5 . B4 . | A4 - - . B4 . A4 . | G4 . A4 B4 E5 . D5 . | D5 . E5 . F#5 . A5 . | G5:8',
    crowd:'[G4 B4] . [B4 D5] . [B4 E5] . [G4 B4] . | [F#4 A4]:3 . [E4 G4] . [F#4 A4] . | [G4 B4] . [G4 B4] [F#4 A4] [E4 G4]:3 . | [F#4 A4] . [F#4 B4] . [B4 D5]:3 . | [G4 B4] . [B4 D5] . [B4 E5] . [G4 B4] . | [F#4 A4]:3 . [G4 B4] . [F#4 A4] . | [E4 G4] . [E4 A4] [G4 B4] [C5 E5] . [B4 D5] . | [A4 D5] . [C5 E5] . [D5 F#5] . [F#5 A5] . | [B4 D5 G5]:8',
    drums:{K:'x...x...x...x...*8|x...............',S:'....x.......x...*7|x...x...x.x.xxxx|x...............',H:'..x...x...x...x.*8|................',j:'x.x.x.x.x.x.x.x.*8|................',C:'x...............|................*3|x...............|................*3|x...............'}},
  form:['I','A','B','S','H','F'],loop:1});

// THE BUGDEX PARTY. Everyone came. A samba with too many people playing it, trumpets, whistles, and a conga line that goes
// right round the village green. In section B the whole room sings the Hum (Bb F G D C), badly, with its arms round itself.
defSong('party',{bpm:126,key:'Bb',vol:.67,echo:{t:.5,fb:.2,lp:3200},
  tracks:{
    trumpet:{inst:'brass',vol:.34,pan:-.12,verb:.18,echo:.08},
    trumpet2:{inst:'brass',vol:.2,pan:.28,verb:.18},
    crowd:{inst:'choir',vol:.36,pan:.05,verb:.3},
    whistle:{inst:'whistle',vol:.14,pan:.45,verb:.2,echo:.15},
    guitar:{inst:'guitar',vol:.26,pan:.38,at:'F3',step:16,pat:"x' . x' x' . x' . x' x' . x' . x' x' . x'"},
    keys:{inst:'pulse50',vol:.11,pan:-.4,at:'D4',pat:". x' . x' x' . x' ."},
    bass:{inst:'bass',vol:.46,at:'F1',pat:'b . . 5 8 . 5 .'},
    drums:{kit:1,vol:.4,pat:{k:'x..xx..xx..xx..x',s:'..o...o.x..o..o.',a:'xoxxxoxxxoxxxoxx',g:'x..x..x...x.x...',G:'......x.......xx',i:'x..x..x...x..x..'}},
  },
  A:{bars:8,ch:'Bb | G7 | Cm7 | F7 | Dm7 | G7 | Cm7 F7 | Bb',
    trumpet:"D5' F5' . Bb5 - F5 D5' . | B4' D5' . G5 - F5 D5' . | Eb5' G5' . Bb5 - G5 Eb5' . | C5 - . A4 C5 Eb5 F5 . | A5' F5' . D5 - F5 A5' . | B5:3 G5 F5 - D5 - | Eb5 - G5 - A5 - F5 - | Bb5' . Bb5' Bb5' . . F5' Bb5'",
    trumpet2:"Bb4' D5' . F5 - D5 Bb4' . | .:8 | C5' Eb5' . G5 - Eb5 C5' . | .:8 | F5' D5' . A4 - D5 F5' . | .:8 | C5 - Eb5 - F5 - C5 - | D5' . D5' D5' . . D5' F5'",
    whistle:". . . . . . . . | . . . . . . F6' F6' | . . . . . . . . | . . . . F6' . F6' F6'",
    drums:{k:'x..xx..xx..xx..x',s:'..o...o.x..o..o.',a:'xoxxxoxxxoxxxoxx',g:'x..x..x...x.x...',G:'......x.......xx',i:'x..x..x...x..x..',C:'x...............|................*7'}},
  B:{bars:8,ch:'Bb | F/A | Gm7 | Dm7 | Cm7 | F7sus4 F7 | Ebmaj7 Dm7 | Cm7 F7',vol:{guitar:1.1},whistle:'',trumpet2:'',
    crowd:'[F4 Bb4]:8 | [C5 F5]:8 | [Bb4 G5]:8 | [A4 D5]:8 | [G4 C5]:8 | -:4 .:4 | .:8 | .:8',
    trumpet:". . . . D5' F5' Bb5 . | . . . . C5' F5' A5 . | . . . . D5' G5' Bb5 . | . . . . D5' F5' A5 . | . . . . Eb5' G5' Bb5 . | Bb5 - G5 - A5 - F5 - | G5 - Bb5 - A5 - F5 - | Eb5 G5 Bb5 G5 F5 A5 C6 A5",
    drums:{K:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',a:'xoxxxoxxxoxxxoxx',g:'x..x..x...x.x...',j:'x.x.x.x.x.x.x.x.',C:'x...............|................*7',s:'................*7|..x.x.xxx.x.xxxx'}},
  C:{bars:8,ch:'Bb7 | Bb7 | Bb7 | Bb7 | Eb | Ebm6 | Bb/F | F7',guitar:'',keys:'',trumpet:'',trumpet2:'',bass:"b . . b' . b' . . *4 | b . . 5 8 . 5 . *4",
    whistle:". . F6' . F6' F6' . . | . . F6' . F6' F6' F6' . | . . F6' . F6' F6' . . | . F6' . F6' . F6' F6' F6' | .:8 *4",crowd:".:4 [D4 F4 Ab4 D5]' . [D4 F4 Ab4 D5]' . | .:4 [D4 F4 Ab4 D5]' . [D4 F4 Ab4 D5]' . | .:4 [D4 F4 Ab4 D5]' . [D4 F4 Ab4 D5]' . | [D4 F4]' [D4 F4]' [F4 Ab4]' [F4 Ab4]' [Ab4 D5]' [Ab4 D5]' [D5 F5]' . | [G4 Bb4 Eb5]:8 | [Gb4 Bb4 C5]:8 | [F4 Bb4 D5]:8 | [Eb4 A4 C5]:6 . .",
    drums:{k:'x...x...x...x...',g:'x..x..xx..x.x.x.',G:'..x..x......x..x',a:'x.x.x.x.x.x.x.x.',i:'x..x..x...x..x..',S:'................*4|....x.......x...|%|%|x...x...x.x.xxxx'}},
  form:['A','A','B','C','A','B']});

// The ARCADE on Neon Row. Three square waves, one triangle and some hiss, the way it was done before anybody could afford a
// reverb. The tune is an attract mode: PLEASE put a coin in. Section B is the high-score table, and the initials at the top,
// held for a bar each while the machine runs up and down them, spell the Hum: C G A E D.
defSong('arcade',{bpm:150,key:'C',vol:.82,echo:{t:.75,fb:.22,lp:4000},
  tracks:{
    p1:{inst:'pulse25',vol:.32,pan:-.14,echo:.14},
    p2:{inst:'pulse50',vol:.17,pan:.3},
    blip:{inst:'pulse12',vol:.16,pan:-.35,at:'C5',step:16,pat:'x1 x2 x3 x4 x1 x2 x3 x4 x1 x2 x3 x4 x1 x2 x3 x4'},
    bass:{inst:'tri',vol:.46,at:'C2',pat:"b b' 8 b' b b' 8 b'"},
    drums:{kit:1,vol:.34,pat:{k:'x...x...x...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  },
  A:{bars:8,ch:'C | C | Ab | Bb | C | C | Ab | Bb G7',
    p1:"C5' C5' G5 E5 C6 - G5 E5 | D5 E5 F5 D5 E5 - C5 - | C5' C5' Ab5 Eb5 C6 - Ab5 Eb5 | D5 F5 Bb5 F5 D6 - Bb5 - | C5' C5' G5 E5 C6 - G5 E5 | D5 E5 F5 D5 E5 - G5 - | Ab5 - C6 - Eb6 - C6 Ab5 | Bb5 - F5 - G5 B5 D6 G6",
    p2:"G4' G4' E5 C5 G5 - E5 C5 | B4 C5 D5 B4 C5 - G4 - | Ab4' Ab4' Eb5 C5 Ab5 - Eb5 C5 | Bb4 D5 F5 D5 Bb5 - F5 - | G4' G4' E5 C5 G5 - E5 C5 | B4 C5 D5 B4 C5 - E5 - | C5 - Eb5 - Ab5 - Eb5 C5 | D5 - Bb4 - B4 D5 G5 B5",
    drums:{k:'x...x...x...x...',s:'....x.......x...|%|%|%|%|%|%|x.x.x.x.xxxxxxxx',h:'x.xxx.xxx.xxx.xx'}},
  B:{bars:8,ch:'C | G/B | Am | Em | Dm | G | F Fm | G7',blip:'',
    p2:'C5:8 | G5:8 | A5:8 | E5:8 | D5:8 | -:4 .:4 | A4:4 Ab4:4 | B4:4 D5:4',
    p1:"@16 . . E5 G5 C6 G5 E5 G5 C6 G5 E5 G5 C6 G5 E5 G5 | . . D5 G5 B5 G5 D5 G5 B5 G5 D5 G5 B5 G5 D5 G5 | . . E5 A5 C6 A5 E5 A5 C6 A5 E5 A5 C6 A5 E5 A5 | . . E5 G5 B5 G5 E5 G5 B5 G5 E5 G5 B5 G5 E5 G5 | . . F5 A5 D6 A5 F5 A5 D6 A5 F5 A5 D6 A5 F5 A5 | . . D5 G5 B5 G5 D5 G5 B5 D6 G6 D6 B5 G5 D5 B4 | C5 F5 A5 C6 F6 C6 A5 F5 C5 F5 Ab5 C6 F6 C6 Ab5 F5 | B4 D5 F5 G5 B5 D6 F6 G6 F6 D6 B5 G5 F5 D5 B4 G4",
    drums:{k:'x..x..x.x..x..x.',s:'....x.......x...|%|%|%|%|%|%|x...x...x.x.xxxx',h:'x.x.x.x.x.x.x.x.',H:'..x...x...x...x.'}},
  C:{bars:8,ch:'Am | F | C | G | Am | F | G | G',
    p1:"A5' . E5' . A5 B5 C6 - | A5' . F5' . C5 F5 A5 - | G5' . E5' . G5 A5 B5 C6 | B5:3 A5 G5 - . . | A5' . E5' . A5 B5 C6 - | F6:3 E6 C6 - A5 - | G5 B5 D6 B5 G5 B5 D6 F6 | G6' . D6' . B5' . G5' .",
    p2:"C5' . C5' . E5 G5 A5 - | F5' . C5' . A4 C5 F5 - | E5' . C5' . E5 F5 G5 E5 | D5:3 C5 B4 - . . | C5' . C5' . E5 G5 A5 - | A5:3 G5 F5 - C5 - | B4 D5 G5 D5 B4 D5 G5 B5 | B5' . G5' . D5' . B4' .",
    drums:{k:'x...x...x...x...',s:'....x.......x..x|%|%|%|%|%|x.x.x.x.x.x.x.x.|x...x...x...x...',h:'x.xxx.xxx.xxx.xx'}},
  form:['A','B','A','C']});

// A gentle one for the menu, after the tape has stopped. A guitar on a porch, crickets, no hurry whatever. Take the first
// note of every bar of the tune and you have the Hum: G, D, E, B, A.
defSong('title2',{bpm:84,key:'G',vol:1.05,echo:{t:.75,fb:.3,lp:2400},
  tracks:{
    tune:{inst:'soft',vol:.4,pan:-.06,echo:.18,verb:.28},
    fl:{inst:'flute',vol:.27,pan:.2,echo:.2,verb:.32},
    guitar:{inst:'guitar',vol:.33,pan:-.28,at:'B3',verb:.18,pat:'x1 x3 x2 x4 x3 x2 x4 x3'},
    bell:{inst:'box',vol:.14,pan:.42,verb:.45,echo:.3},
    pad:{inst:'pad',vol:.1,at:'D3',verb:.4,pat:'x:8'},
    bass:{inst:'tri',vol:.32,at:'G2',pat:'b:3 5 b:4'},
    night:{kit:1,vol:.13,lp:6000,verb:.2,pat:{a:'o.....oo........'}},
  },
  A:{bars:8,ch:'G | D/F# | Em7 | Bm7 | Am7 | Am7/D D7 | Cmaj7 D | G',
    tune:'G4:3 A4 B4 - D5 - | D5:3 C5 A4 - F#4 - | E5:3 D5 B4 - G4 - | B4:3 A4 F#4:4 | A4:3 C5 E5 - G5 - | F#5:3 E5 D5 - C5 - | B4 - E5 - D5:3 C5 | B4:6 . .',
    bell:'.:8 | .:8 | .:4 . . G5 B5 | D6:4 . . . . | .:8 | .:8 | .:8 | . . D6 - G6 - . .'},
  A2:{like:'A',ch:'G | D/F# | Em7 | Bm7 | Am7 | Am7/D D7 | Cmaj7 D | G',
    tune:'G4:3 A4 B4 - D5 - | D5:3 C5 A4 - F#4 - | E5:3 D5 B4 - G4 - | B4:3 A4 F#4:4 | A4:3 C5 E5 - G5 - | F#5:3 E5 D5 - C5 - | B4 - E5 - D5 - F#5 - | G5:6 . .',
    fl:'.:4 . . B5 A5 | A5:6 . . | .:4 . . D5 E5 | F#5:4 D5:4 | E5:8 | .:4 A5:4 | G5:4 A5:4 | B5:6 . .'},
  B:{bars:8,ch:'Cmaj7 | G/B | Am7 | Em7 | Cmaj7 | Bm7 | Am7 | D7sus4 D7',tune:'',
    fl:'E5:3 G5 B5 - A5 G5 | D5:6 B4 D5 | C5:3 E5 G5 - F#5 E5 | B4:6 . . | E5:3 G5 B5 - C6 B5 | A5:3 F#5 D5 - F#5 - | E5:3 G5 A5 - C6 - | A5:4 F#5:4',
    bell:". . . . G5 E5 . . | .:8 | . . . . E5 C5 . . | .:4 . . G5 B5 | .:8 | .:8 | .:8 | .:8"},
  form:['A','A2','B']});

// PROLOGUE. The grass, very late. Hold your breath, and the whole dark hums: A E F C B, the Hum on a cold night, sung a
// long way off in section B. The rest is one guitar and the crickets, waiting ten years.
defSong('prologue',{bpm:66,key:'Am',vol:1.3,echo:{t:1.5,fb:.5,lp:1900},
  tracks:{
    guitar:{inst:'guitar',vol:.36,pan:-.15,at:'A3',verb:.35,echo:.2,pat:'x1 . x3 x4 . x3 x2 .'},
    keys:{inst:'soft',vol:.32,pan:.12,verb:.4,echo:.25},
    hum:{inst:'hum',vol:.24,pan:.05,glide:.16,verb:.65,echo:.25},
    glass:{inst:'glass',vol:.13,pan:.4,verb:.55,echo:.4},
    pad:{inst:'pad',vol:.13,at:'E3',verb:.5,pat:'x:8'},
    bass:{inst:'sub',vol:.34,at:'E2',pat:'b:7 .'},
    night:{kit:1,vol:.34,lp:7000,verb:.3,echo:.15,pat:{a:'oo..........oo..|................'}},
  },
  A:{bars:8,ch:'Am9 | Fmaj7 | C | G/B | Am9 | Fmaj7 | Dm7 | E7sus4 E7',bass:'.:8 *4 | b:7 . *4',
    keys:'.:8 | .:4 E5 - C5 - | G5:6 . . | D5:6 . . | .:4 B4 C5 E5 - | A5:4 G5 - E5 - | F5:6 D5 - | B4:4 G#4:4'},
  B:{bars:8,ch:'Am | E/G# | F | C | Bm7b5 | E7 | Am7 | E7sus4 E7',keys:'.:8 *5 | .:4 . . D5 B4 | C5:6 E5 - | A4:4 G#4:4',
    hum:'A3:8 | ~E4:8 | ~F4:8 | ~C4:8 | ~B3:8 | -:6 . . | .:8 | .:8',glass:'.:4 . . E6 - | .:8 | .:4 . . C6 - | .:8 | .:4 . . A5 - | .:8 | .:4 B5:4 | .:8'},
  form:['A','B']});

// The dung beetles' game. Push it up the hill. Every phrase climbs one step at a time, puffing, and then rolls all the way
// back down; it's not sad about it. In section B the ball itself gets a solo: the tuba, rolling along the Hum (Bb F G D C).
defSong('dungball',{bpm:104,key:'Bb',swing:.1,vol:1.2,echo:{t:.5,fb:.18,lp:2600},
  tracks:{
    reed:{inst:'reed',vol:.31,pan:-.12,verb:.15,echo:.08},
    pizz:{inst:'pizz',vol:.46,pan:.25,verb:.16},
    whistle:{inst:'whistle',vol:.17,pan:.4,verb:.25,echo:.15},
    tuba:{inst:'brass',vol:.33,pan:0,verb:.15},
    chop:{inst:'harp',vol:.24,pan:-.35,at:'F3',verb:.1,pat:". x' . x' . x' . x'"},
    bass:{inst:'pizz',vol:.66,at:'F2',pat:"b' . 5' . b' . 5' ."},
    drums:{kit:1,vol:.3,pat:{k:'x.......x.......',w:'....x.......x..o',a:'x.x.x.x.x.x.x.x.'}},
  },
  A:{bars:8,ch:'Bb | Eb | F7 | Bb | Gm | C7 | F7 | Bb',
    reed:"Bb3' . D4' . F4' . Bb4' . | (C5 Bb4 A4):2 G4 F4 Eb4 - . . | A3' . C4' . Eb4' . F4' . | (G4 F4 Eb4):2 D4 C4 Bb3 - . . | G4' . Bb4' . D5' . F5' . | (G5 F5 E5):2 D5 C5 Bb4 - G4 - | F4' . A4' . C5' . Eb5' . | D5 F5 D5 Bb4' . F4' Bb4' .",
    whistle:'.:8 | .:4 . . . Bb5 | .:8 | .:4 . . . F6 | .:8 | .:8 | .:8 | .:8'},
  A2:{like:'A',ch:'Bb | Eb | F7 | Bb | Gm | C7 | F7 | Bb',
    reed:"Bb3' . D4' . F4' . Bb4' . | (C5 Bb4 A4):2 G4 F4 Eb4 - . . | A3' . C4' . Eb4' . F4' . | (G4 F4 Eb4):2 D4 C4 Bb3 - . . | G4' . Bb4' . D5' . F5' . | (G5 F5 E5):2 D5 C5 Bb4 - G4 - | F4' . A4' . C5' . Eb5' . | D5 F5 D5 Bb4' . F4' Bb4' .",
    pizz:"D5' . F5' . D5' . F5' . | G5' . Eb5' . Bb4' . . . | C5' . Eb5' . C5' . A4' . | Bb4' . F4' . D4' . . . | Bb4' . D5' . G5' . Bb5' . | Bb5' . G5' . E5' . C5' . | A5' . F5' . Eb5' . C5' . | Bb4' . D5' F5' . D5' Bb4' ."},
  B:{bars:8,ch:'Bb | F/A | Gm | Dm | Cm7 | F7 | Eb Edim7 | Bb/F F7',reed:'',bass:"b' . . . b' . . .",
    tuba:'Bb2:6 A2 Bb2 | F3:4 C3:4 | G3:6 F3 G3 | D3:4 A2:4 | C3:4 Eb3:4 | F3:4 A2:4 | Eb3:3 G3 E3:3 G3 | F3:4 F2:4',
    pizz:". . F5' D5' . . Bb4' D5' | . . C5' A4' . . F4' A4' | . . D5' Bb4' . . G4' Bb4' | . . F5' D5' . . A4' D5' | . . G5' Eb5' . . C5' Eb5' | . . A5' F5' . . C5' Eb5' | . . Bb5' G5' . . Bb5' G5' | . . F5' D5' . . Eb5' A4'",
    whistle:'.:4 D6:3 C6 | Bb5:4 A5:4 | .:4 D6:3 C6 | A5:6 . . | .:4 Eb6:3 D6 | C6:4 A5:4 | Bb5:4 Db6:4 | D6:4 C6:4'},
  form:['A','A2','B','A2']});

// SUDOKU, fiendish. Thinking music: brushes, vibes, a double bass going round and round the problem. The theme is a puzzle too.
// It has nine notes (C Eb G Bb, A F, D Ab B) and uses each one exactly once. The bass has solved it: it walks the Hum in B.
defSong('sudoku',{bpm:92,key:'C harmonic',swing:.14,vol:1.45,echo:{t:.75,fb:.28,lp:2200},
  tracks:{
    vibes:{inst:'bell',vol:.34,pan:-.15,verb:.3,echo:.18},
    clar:{inst:'soft',vol:.31,pan:.18,verb:.28,echo:.12},
    comp:{inst:'guitar',vol:.24,pan:.36,at:'Eb3',verb:.15,pat:". . x' . . x' . ."},
    pad:{inst:'pad',vol:.1,at:'Eb3',verb:.4,pat:'x:8'},
    bass:{inst:'pizz',vol:.74,at:'E2',pat:"b - 3 - 5 - 3 -"},
    drums:{kit:1,vol:.27,verb:.1,pat:{a:'x...x..ox...x..o',i:'....x.......x...',k:'o...............'}},
  },
  A:{bars:8,ch:'Cm7 | F7 | Dm7b5 | G7 | Cm7 | F7 | Dm7b5 G7 | Cm6',
    vibes:'C5 - Eb5 G5 - Bb5 - . | A5 - - F5 - - . . | D5:3 Ab5:5 | B4:6 . . | C5 - Eb5 G5 - Bb5 - . | A5 - - F5 - - . . | D5 - Ab5 - B4 - D5 - | C5:6 . .',
    clar:'.:8 | . . . . . . C5 Eb5 | .:8 | . . . . G4 Ab4 B4 D5 | Eb5:4 . . . . | . . . . . . C5 Eb5 | .:8 | . . G4 Eb4 C4 - . .'},
  B:{bars:8,ch:'Cm | G/B | Ab | Eb | Dm7b5 | G7 | Ab7 | G7sus4 G7',vibes:'',
    bass:'C3:4 G2 - C3 - | G2:4 D3 - G2 - | Ab2:4 Eb3 - Ab2 - | Eb3:4 Bb2 - Eb3 - | D3:4 Ab2 - D3 - | G2 - B2 - D3 - F3 - | Ab2 - C3 - Eb3 - Gb3 - | G2 - D3 - G2 - B2 -',
    clar:'G4:3 C5 Eb5 - D5 C5 | D5:3 B4 G4:4 | Eb5:3 C5 Ab4 - C5 Eb5 | G5:4 Eb5 - . . | F5:3 D5 Ab4 - D5 F5 | Eb5 D5 B4:6 | C5:3 Eb5 Gb5 - Eb5 - | D5:4 B4:4',
    comp:"x' . . x' . . x' ."},
  form:['A','A','B']});

// Everyone in Sporeham, asleep in a ring, breathing. This one is only a bed: it's in C and it leaves the middle empty, so the
// real Hum (the sound `hum`, s.hum()) can be sung over the top of it. The bass knows the way: C G A E D.
defSong('hum',{bpm:60,key:'C',vol:1.05,echo:{t:1.5,fb:.5,lp:2000},
  tracks:{
    choir:{inst:'choir',vol:.2,pan:.05,at:'E3',verb:.6,pat:'x:8'},
    pad:{inst:'pad',vol:.14,at:'E4',verb:.5,chorus:.4,pat:'x:8'},
    harp:{inst:'harp',vol:.2,pan:-.3,at:'C4',verb:.4,echo:.3,pat:'x1 . x2 . x3 . x4 .'},
    glass:{inst:'glass',vol:.12,pan:.4,verb:.6,echo:.4},
    bass:{inst:'sub',vol:.32,at:'E2',pat:'b:8'},
    breath:{kit:1,vol:.05,lp:1200,verb:.4,pat:{y:'x...............|................'}},
  },
  A:{bars:16,ch:'C | G/B | Am7 | Em7 | Dm7 | Dm7 | Fmaj7 | G7sus4 | C | G/B | Am7 | Em7 | Dm7 | Dm7 | Fm6 | C',bass:'C2:8 | G2:8 | A2:8 | E2:8 | D2:8 | -:8 | F2:8 | G2:8 | C2:8 | G2:8 | A2:8 | E2:8 | D2:8 | -:8 | F2:8 | C2:8',
    glass:'.:8 *7 | . . . . G5 - C6 - | .:8 *7 | . . . . G5:4'},
  form:['A']});
