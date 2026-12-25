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
defSong('dome',{bpm:144,key:'D harmonic',cut:true,vol:.78,echo:{t:.5,fb:.25,lp:2600},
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
    voice:{inst:'hum',vol:.34,pan:.1,glide:.15,verb:.55,echo:.2},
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
