'use strict';
// ─────────────────────────────────────────────────────────────
// songs_a.js — the title song, then the music of acts one and two: places, battles and moods, plus the short jingles.
// The format is explained at the top of audio.js. Every song says where it hides THE HUM (1 5 6 3 2).
// ─────────────────────────────────────────────────────────────

// ═════════════ the title ═════════════

// THE TITLE, the first thing anybody hears. Two bands call to each other across a field, and what they call is the Hum at
// the double (Bb F G D C), while the music box plays it plain and the crickets answer whoever holds a note. The march
// borrows those five notes for its first bar and then goes looking for adventure. Halfway the trio hums it upside down
// (1 4 3 6 7), the bands stare each other down, and the tune comes back a step higher with everybody along. After the
// last tutti the music box has the Hum once more, unanswered, as it should be on page one. Then round again from the march.
defSong('title',{bpm:138,key:'Bb',vol:.8,echo:{t:.75,fb:.25,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.36,pan:-.05,chorus:.25,echo:.2,verb:.14},
    alto:{inst:'pulse50',vol:.18,pan:.28,echo:.12,verb:.12},
    left:{inst:'brass',vol:.26,pan:-.45,step:16,echo:.12,verb:.2},
    right:{inst:'reed',vol:.25,pan:.45,step:16,echo:.12,verb:.2},
    chip:{inst:'pulse12',vol:.2,pan:.14,at:'D4',arp:27,step:16,echo:.1},
    bell:{inst:'box',vol:.2,pan:.4,verb:.35,echo:.2},
    bug:{inst:'pulse12',vol:.11,pan:-.6,step:16,echo:.3,verb:.3},
    pad:{inst:'strings',vol:.12,pan:.1,at:'F3',verb:.3},
    bass:{inst:'bass',vol:.44,step:16},
    drums:{kit:1,vol:.31},
  },
  I:{bars:6,ch:'Bb | Bb | Gb | Ab | F7sus4 | F7',vol:{lead:.95,left:.88,right:1.1,alto:1,chip:.8,bass:.85,drums:.9,bell:1.4},
    lead:'@16 Bb4:2 F5 G5 D5:3 C5 F5:8 | -:4 .:12 | Bb4:2 Gb5 Ab5 Eb5:3 Db5 Gb5:8 | C5:2 Ab5 Bb5 F5:4 Ab5:8 | Bb5:2 .:4 Bb5:2 .:4 C6:4 | -:8 .:4 F4:2 A4:2',
    left:'Bb4:2 F5 G5 D5:3 C5 F5:8 | -:4 .:12 | Bb4:2 Gb5 Ab5 Eb5:3 Db5 Gb5:8 | C5:2 Ab5 Bb5 F5:4 Ab5:8 | Bb4:2 .:4 Bb4:2 .:4 Bb4:4 | A4:8 .:8',
    right:'.:16 | D5:2 Bb5 C6 G5:3 F5 Bb5:8 | .:8 Gb4:2 Db5 Eb5 Bb4:4 | .:8 Ab4:2 Eb5 F5 C5:4 | F5:2 .:4 F5:2 .:4 F5:4 | Eb5:8 .:8',
    alto:'@16 .:16 | D4:2 Bb4 C5 G4:3 F4 Bb4:8 | .:8 Db5:8 | .:8 Eb5:8 | Eb5:2 .:4 Eb5:2 .:4 Eb5:4 | C5:8 .:8',
    bell:'Bb5 - F6 - G6 - D6 - | C6:8 | .:8 *4',
    bug:'.:8 F6 G6 F6 G6 F6 .:3 | .:8 F6 G6 F6 G6 F6 .:3 | .:16 *4',
    chip:'x:2 x x x:3 x x:8 *4 | x:2 .:4 x:2 .:4 x:4 | x:8 .:8',
    bass:'[Bb2 Bb3]:12 F3:4 | [Bb2 Bb3]:8 Bb3:2 Bb Bb F3:2 Ab3 Bb3 | Gb2:2 Gb Gb Bb2:2 Gb2 Gb Db3:2 Bb2 Gb2 Db3:2 Gb3 Db3 | Ab2:2 Ab Ab C3:2 Ab2 Ab Eb3:2 C3 Ab2 Eb3:2 G3 Gb3 | [F2 F3]:2 .:4 [F2 F3]:2 .:4 [F2 F3]:4 | [F2 F3]:4 .:4 F3:2 F F A3:2 A A',
    drums:{g:32,C:'x...............................|................................|x...............................|................................|x...............................|................................',
      k:'o...............................*2|x.......x.......x.......x.......*2|o...........o...........o.......|x...............................',
      z:'x...............................*4|x...........x...........x.......|x...............................',
      s:'................oooooooooooooooo|................ooooooooxxxxxxxx|x...o.o.x...o...x...o.o.x...o...|x...o.o.x...o...ooooooooxxxxxxxx|x...oooooooox...oooooooox.......|x.......oooooooooooooooox.x.x.x.'}},
  A:{bars:8,ch:'Bb | F/A | Gm7 | Dm7/F | Eb | Bb/D | Cm7 | F7',vol:{lead:1.05,chip:1.55},
    lead:'Bb4! - F5 G5 D5:3 C5 | F5:6 . . | Bb4! - F5 G5 Bb5:3 A5 | F5 - D5 - C5:4 | Eb5! - Bb5 C6 G5:3 F5 | D5 - F5 - Bb5:4 | G5:3 F5 Eb5 - D5 - | F5 A5 C6:4 C5 A4',
    left:'v.6 Bb3:16 | C4:4 v1 F4:2 C5 D5 A4:3 G4 C5:4 | v.6 Bb3:16 | C4:16 | Bb3:16 | D4:16 | Eb4:8 G4:8 | A4:16',
    right:'.:16 *3 | .:8 F4:2 C5 D5 A4:4 | .:16 | .:8 Bb4:2 F5 G5 D5:4 | .:16 | .:4 F4:2 C5 D5 A4:4 .:4',
    chip:'. . x:2 . . x:2 . . x:2 . . x:2',
    bass:'Bb2:2 Bb Bb D3:2 Bb2 Bb F3:2 D3 Bb2 F2:2 C3 Bb2 | A2:2 A A C3:2 A2 A F3:2 C3 A2 F2:2 Bb2 A2 | G2:2 G G Bb2:2 G2 G D3:2 Bb2 G2 D3:2 A2 G2 | F2:2 F F A2:2 F2 F D3:2 A2 F2 A2:2 C3 D3 | Eb3:2 Eb Eb G3:2 Eb3 Eb Bb3:2 G3 Eb3 Bb2:2 F3 Eb3 | D3:2 D D F3:2 D3 D Bb3:2 F3 D3 Bb2:2 Eb3 D3 | C3:2 C C Eb3:2 C3 C G3:2 Eb3 C3 G2:2 A2 G2 | F2:2 F F A2:2 F2 F C3:2 A2 F2 Eb3:2 D3 C3',
    drums:{C:'x...............|................*7',k:'x.......x.x.....',s:'o.oox.o.o.oox.oo|%|%|o.oox.o.x.oxx.xx|o.oox.o.o.oox.oo|%|%|x.xxo.oox.xx....',t:'................*7|............oo..',m:'................*7|..............o.',l:'................*7|...............x',h:'x.x.x.x.x.x.x.x.'}},
  A2:{like:'A',ch:'Bb | F/A | Gm7 | Dm7/F | Eb | Bb/D | Gb Ab | Bb',vol:{alto:1.35,chip:.95},
    lead:'Bb4! - F5 G5 D5:3 C5 | F5:6 . . | Bb4! - F5 G5 Bb5:3 A5 | F5 - D5 - C5:4 | Eb5! - Bb5 C6 G5:3 F5 | D5:3 F5 Bb5:4 | Bb5 - Gb5 Ab5 C6:3 Bb5 | D6:7 .',
    alto:'F4 - D5 Eb5 Bb4:3 A4 | C5:6 . . | G4 - D5 Eb5 G5:3 F5 | A4 - F4 - .:4 | Bb4 - G5 Ab5 Eb5:3 D5 | Bb4:3 D5 F5:4 | Gb5 - Eb5 F5 Ab5:3 Gb5 | Bb5:7 .',
    left:'v.6 Bb3:16 | C4:4 v1 F4:2 C5 D5 A4:3 G4 C5:4 | v.6 Bb3:16 | C4:16 | Bb3:16 | D4:16 | Gb4:8 Ab4:8 | v1 Bb4:2 F5 G5 D5:3 C5 F5:8',
    right:'.:16 *3 | .:8 F4:2 C5 D5 A4:4 | .:16 | .:8 Bb4:2 F5 G5 D5:4 | v.8 Db5:8 Eb5:8 | F4:16',
    chip:'x4 x3 x2 x4 x3 x2 x4 x3 x2 x4 x3 x2 x4 x3 x4 x5',
    bass:'Bb2:2 Bb Bb D3:2 Bb2 Bb F3:2 D3 Bb2 F2:2 C3 Bb2 | A2:2 A A C3:2 A2 A F3:2 C3 A2 F2:2 Bb2 A2 | G2:2 G G Bb2:2 G2 G D3:2 Bb2 G2 D3:2 A2 G2 | F2:2 F F A2:2 F2 F D3:2 A2 F2 A2:2 C3 D3 | Eb3:2 Eb Eb G3:2 Eb3 Eb Bb3:2 G3 Eb3 Bb2:2 F3 Eb3 | D3:2 D D F3:2 D3 D Bb3:2 F3 D3 Bb2:2 Eb3 D3 | Gb2:2 Gb Gb Db3:2 Gb2 Gb Ab2:2 Ab Ab Eb3:2 C3 Ab2 | Bb2:2 Bb Bb D3:2 Bb2 Bb F3:2 D3 Bb2 F2:2 C3 D3',
    drums:{C:'x...............|................*6|x...............',k:'x.....x.x.x.....',s:'o.oox.o.o.oox.oo|%|%|o.oox.o.x.oxx.xx|o.oox.o.o.oox.oo|%|x.xxx.x.x.xxx.x.|x...o...x.x.xxxx',h:'x.x.x.x.x.x.x.x.',j:'....x.......x...'}},
  B:{bars:8,ch:'Eb | F | Gm | Cm7 | Ab | Gm/Bb | Cm7 | D7',inst:{lead:'pulse50',alto:'soft'},vol:{lead:1.22,alto:1.5,chip:.85,bell:1},chip:'x:16',
    lead:'Bb4:4 (Eb5 D5 G5):4 | A5:3 G5 F5 - C5 - | D5:4 (G5 F5 Bb5):4 | C6:3 Bb5 G5 - Eb5 - | Eb5:4 (Ab5 G5 C6):4 | D6:3 Bb5 G5 - D5 - | Eb5:4 (G5 Bb5 C6):4 | A5:4 (F#5 A5 C6):4',
    alto:'G4:4 Bb4:4 | C5:6 A4 - | Bb4:4 D5:4 | Eb5:4 Bb4:4 | C5:4 Eb5:4 | G5:4 D5:4 | C5:4 Eb5:4 | F#5:4 D5:4',
    bell:'.:8 | .:4 . C6 F6 - | .:8 | .:4 . Bb5 Eb6 - | .:8 | .:4 . D6 G6 - | .:8 | .:8',
    bug:'.:16 | .:8 F6 G6 F6 G6 F6 .:3 | .:16 *5 | .:16',
    bass:'Eb3:12 Bb2:4 | F3:12 C3:4 | G3:12 D3:4 | C3:12 G2:4 | Ab2:12 Eb3:4 | Bb2:12 D3:4 | C3:12 Bb2:4 | D3:2 D D D:2 D D D:2 D D D:2 D D',
    drums:{k:'x.........x.....',i:'....x.......x...',r:'x...x...x...x...',s:'................*3|............o.oo|................*2|........o.o.o.oo|o.o.x.x.xxxxxxxx'}},
  C:{bars:6,ch:'Gm | Gm | Ab | Bdim7/D | G7sus4 | G7',vol:{left:1.15,right:1.2},
    lead:"v.6 .:8 | .:8 | Ab5:3 Ab5:3 C6:2 | B5:3 B5:3 D6:2 | v1 C6 . . C6 . . D6 - | B5:4 . . G4 B4",
    left:'G4:2 D5 Eb5 Bb4:3 A4 D5:8 | -:4 .:12 | Ab4:2 Eb5 F5 C5:4 .:8 | D5:2 Ab5 B5 F5:4 .:8 | G4:2 .:4 C5:2 .:4 D5:4 | D5:8 .:8',
    right:'.:16 | Bb4:2 G5 A5 Eb5:3 D5 G5:8 | .:8 C5:2 Ab5 Bb5 Eb5:4 | .:8 F5:2 B5 D6 Ab5:4 | D5:2 .:4 G5:2 .:4 G5:4 | G5:8 .:8',
    bug:'.:8 D6 Eb6 D6 Eb6 D6 .:3 | .:8 D6 Eb6 D6 Eb6 D6 .:3 | .:16 *4',
    chip:'x:2 .:6 x:2 .:6 *2 | x:2 x x x:4 x:2 x x x:4 *2 | x:2 .:4 x:2 .:4 x:4 | x:8 .:8',
    bass:'G2:2 G G G:2 G G G:2 G G G:2 G G | % | Ab2:2 Ab Ab Ab:2 Ab Ab C3:2 C3 Ab2 Eb3:2 Eb Eb | D3:2 D D D:2 D D D:2 D D D:2 D D | G2:2 .:4 G2:2 .:4 G2:4 | G2:2 G G G:2 G G A2:2 A A B2:2 B B',
    drums:{g:32,C:'x...............................|................................|x...............................|................................*3',
      k:'x.......x.......x.......x.......*4|o...........o...........o.......|x.......x.......x...x...x.x.x.x.',
      s:'x...............oooooooooooooooo|x...............ooooooooxxxxxxxx|x...o.o.x...o...x...o.o.x...o...|%|x...oooooooox...oooooooox.......|x.......ooooooooxxxxxxxxx.x.x.x.'}},
  A3:{like:'A2',vol:{lead:1.08,alto:1.45,chip:.92,bass:1.03},pad:'x:8',
    left:'Bb3:4 F4:2 G4:2 D4:6 C4:2 | F4:4 F4:2 C5 D5 A4:3 G4 C5:4 | Bb3:4 F4:2 G4:2 Bb4:6 A4:2 | F4:4 D4:4 C4:8 | Eb4:4 Bb4:2 C5:2 G4:6 F4:2 | D4:6 F4:2 Bb4:8 | Bb4:4 Gb4:2 Ab4:2 C5:6 Bb4:2 | Bb4:2 F5 G5 D5:3 C5 F5:8',
    right:'v.7 F4:4 D4:2 Eb4:2 Bb3:6 A3:2 | .:16 | G3:4 D4:2 Eb4:2 G4:6 F4:2 | .:8 v1 F4:2 C5 D5 A4:4 | v.7 Bb3:4 G4:2 Ab4:2 Eb4:6 D4:2 | .:8 v1 Bb4:2 F5 G5 D5:4 | v.8 Db5:8 Eb5:8 | v1 .:8 D5:2 Bb5 C6 F5:4',
    bell:'.:8 *7 | .:4 F6 Bb6 D7 -',
    drums:{C:'x...............|................|x...............|................|x...............|................|................|x...............',k:'x...x...x...x...',s:'o.oox.o.o.oox.oo|%|%|o.oox.o.x.oxx.xx|o.oox.o.o.oox.oo|%|x.xxx.x.x.xxx.x.|x...o...x.x.xxxx',h:'x.x.x.x.x.x.x.x.',H:'..o...o...o...o.',j:'o...x...o...x...'}},
  T:{bars:8,ch:'C | G/B | Am7 | Em7/G | Dm7/F | Dm7/F | Eb/F | F7',vol:{lead:1.08,alto:1.4,left:1.05,chip:.95,bell:2},pad:'x:8 *8',
    lead:'E6:8 | D6:4 G5 - B5 - | C6:8 | B5:4 E5 - G5 - | A5:6 . . | D5! - A5 Bb5 F5:3 E5 | Eb5! - Bb5 C6 G5:3 F5 | F5! - C6 D6 A5 - F4 A4',
    bell:'C6:8 | G6:8 | A6:8 | E6:8 | D6:8 | .:8 *3',
    alto:'C5:4 G5:4 | B4:4 D5:4 | E5:8 | G4:4 B4:4 | F5:4 D5:4 | A4 - F5 G5 D5:3 C5 | Bb4 - G5 Ab5 Eb5:3 D5 | C5 - A5 Bb5 F5 - .:2',
    left:'C4:4 G4:2 A4:2 E4:6 D4:2 | G4:12 .:4 | A3:4 E4:2 F4:2 C4:6 B3:2 | E4:12 .:4 | D4:4 A4:2 Bb4:2 F4:6 E4:2 | F4:16 | Eb4:4 Bb4:2 C5:2 G4:6 F4:2 | F4:4 C5:2 D5:2 A4:4 .:4',
    right:'.:16 | .:4 G4:2 D5 E5 B4:3 A4 D5:4 | .:16 | .:4 G4:2 D5 E5 B4:3 A4 D5:4 | .:16 *4',
    chip:'x4 x3 x2 x4 x3 x2 x4 x3 x2 x4 x3 x2 x4 x3 x4 x5',
    bass:'C3:2 C C E3:2 C3 C G3:2 E3 C3 G2:2 D3 C3 | B2:2 B B D3:2 B2 B G3:2 D3 B2 G2:2 C3 B2 | A2:2 A A C3:2 A2 A E3:2 C3 A2 E3:2 B2 A2 | G2:2 G G B2:2 G2 G E3:2 B2 G2 B2:2 A2 G2 | F2:2 F F A2:2 F2 F D3:2 A2 F2 D3:2 A2 G2 | F2:2 F F F:2 F F F:2 F F F:2 F F *2 | F2:2 F F A2:2 F2 F C3:2 A2 F2 Eb3:2 D3 C3',
    drums:{C:'x...............|................|x...............|................|x...............|................*3',K:'x.....x...x.....*5|x...............*2|x...x...x...x...',S:'....x.......x...*5|................*3',H:'..o...o...o...o.',j:'o.o.x.o.o.o.x.o.',s:'..oo..oo..oo..oo*5|o.oox.o.o.oox.oo|x.oox.oox.oox.oo|x.xxo.oox.xx....',t:'................*7|............oo..',m:'................*7|..............o.',l:'................*7|...............x'}},
  form:['I','A','A2','B','C','A3+2','T'],loop:1});

// ═════════════ places ═════════════

// Home. The tune climbs the same steps as the Hum with a few notes in between (G [B] D E … B … A), the music box
// plays it plain, one note a bar, and in section C somebody finally hums it.
defSong('mosswick',{bpm:112,key:'G',swing:.05,vol:1,echo:{t:.75,fb:.3,lp:2600},
  tracks:{
    lead:{inst:'lead',vol:.3,pan:-.08,echo:.22,verb:.14},
    alto:{inst:'pulse50',vol:.13,pan:.32,echo:.15,verb:.15},
    voice:{inst:'hum',vol:.34,verb:.4,echo:.2},
    box:{inst:'box',vol:.2,pan:.4,verb:.35},
    harp:{inst:'harp',vol:.2,pan:-.38,at:'G3',verb:.2,pat:'x1 x2 x3 x4 x3 x2 x4 x3'},
    pad:{inst:'strings',vol:.1,at:'D3',verb:.2,pat:'x:8'},
    bass:{inst:'tri',vol:.34,at:'D2',pat:'b:3 b 5:2 b 5'},
    drums:{kit:1,vol:.3,pat:{k:'x.......x.......',b:'....x.......x...',a:'o.x.o.x.o.x.o.x.'}},
  },
  A:{bars:8,ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 | D7',
    lead:'G4 - B4 - D5 - E5 D5 | D5:3 B4 A4:4 | G4 - B4 - E5 - F#5 G5 | F#5:3 E5 D5:4 | E5 - G5 - E5 - D5 C5 | D5:3 C5 B4 - G4 - | A4 - C5 - B4 - A4 G4 | A4:5 . E4 F#4',
    alto:'.:8 | .:4 D4 F#4 A4 F#4 | .:8 | .:4 F#4 A4 B4 A4 | G4:4 C5:4 | B4:4 G4:4 | E4:4 G4:4 | .:2 F#4 A4 C5 B4 A4 F#4',
    box:'G5:8 | D6:8 | E6:8 | B5:8 | A5:8 | .:8 *3'},
  A2:{like:'A',ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 D7 | G',box:'',
    lead:'G4 - B4 - D5 - E5 D5 | D5:3 B4 A4:4 | G4 - B4 - E5 - F#5 G5 | F#5:3 E5 D5:4 | E5 - G5 - E5 - D5 C5 | D5:3 C5 B4 - G4 - | A4 B4 C5 E5 D5 - F#4 A4 | G4:6 . .',
    alto:'.:8 | .:4 D4 F#4 A4 F#4 | .:8 | .:4 F#4 A4 B4 A4 | G4:4 C5:4 | B4:4 G4:4 | E4:4 F#4:4 | . D4 G4 B4 D5 - B4 -'},
  B:{bars:8,ch:'C | D/C | Bm7 | Em7 | Am7 | B7/D# | Em7 A7 | D7sus4 D7',inst:{lead:'flute'},vol:{lead:1.1},
    lead:'E5:3 D5 E5 - G5 - | F#5:3 E5 D5 - A4 - | D5:3 C5 D5 - F#5 - | E5:3 D5 B4 - G4 - | C5:3 B4 C5 - E5 - | D#5:3 C5 B4 - F#5 - | G5:3 F#5 E5 - C#5 - | D5:4 . D4 E4 F#4',
    alto:'C5:4 G4:4 | A4:4 F#4:4 | F#4:4 A4:4 | G4:4 E4:4 | A4:4 G4:4 | F#4:4 A4:4 | B4:4 G4:4 | G4:4 F#4:4'},
  A3:{like:'A2',vol:{alto:1.25},box:'G5:8 | D6:8 | E6:8 | B5:8 | A5:8 | .:8 *3',
    alto:'D4 - G4 - B4 - C5 B4 | A4:3 G4 F#4:4 | E4 - G4 - B4 - D5 E5 | D5:3 C5 B4:4 | C5 - E5 - C5 - B4 G4 | B4:3 A4 G4 - D4 - | E4 G4 A4 C5 A4 - D4 F#4 | D4:6 . .',
    drums:{k:'x.......x.x.....',b:'....x.......x...',a:'x.o.x.o.x.o.x.o.',j:'....x.......x...'}},
  C:{bars:8,ch:'Cmaj7 | D | Em7 | G/B | Am7 | D7sus4 | D7 | D7',lead:'',bass:'b:8',drums:{b:'x...............'},
    voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:6 .:2 | .:8 | .:8',alto:'.:8 *5 | .:4 G4 A4 C5 D5 | C5:4 A4:4 | F#4:4 D4:4'},
  form:['A','A2','B','A3','C']});

// The clinic: a polite waltz that keeps stepping on the wrong chord. A heart monitor beeps on every bar.
// The Hum arrives in section C on glass, one note a bar, as if from another room.
defSong('dept',{bpm:138,key:'C',beats:3,vol:1.05,echo:{t:1,fb:.25,lp:3000},
  tracks:{
    lead:{inst:'marimba',vol:.5,pan:-.12,echo:.15,verb:.22},
    reed:{inst:'soft',vol:.26,pan:.2,echo:.15,verb:.2},
    glass:{inst:'glass',vol:.34,pan:.35,verb:.5,echo:.3},
    monitor:{inst:'sub',vol:.07,pan:-.5,verb:.15,pat:"E6' .:5"},
    chords:{inst:'pizz',vol:.24,pan:.25,at:'E3',verb:.15,pat:'. . x - x -'},
    bass:{inst:'pizz',vol:.55,at:'E2',pat:'b:3 . . .'},
    drums:{kit:1,vol:.22,pat:{b:'....x...x...',i:'........o...'}},
  },
  A:{bars:16,ch:'Cmaj7 | % | F#m7b5 | B7 | Em7 | A7 | Dm7 | G7 | Cmaj7 | % | F#m7b5 | B7 | Em7 | Ebdim7 | Dm7:2 G7:1 | C6',
    lead:'E5 - G5 - B5 - | A5 G5 E5 - C5 - | A5:3 E5 C5 - | D#5:4 F#5 A5 | G5:3 F#5 E5 - | C#5:3 D5 E5 G5 | F5:3 E5 D5 - | B4 D5 F5 - . . | E5 - G5 - B5 - | C6 B5 G5 - E5 - | A5:3 E5 C5 - | D#5:4 F#5 B5 | G5:3 B5 G5 - | F#5:3 A5 F#5 - | F5 - D5 - B4 - | C5:3 . . .',
    reed:'.:6 *3 | . . F#4 A4 B4 - | .:6 | . . G4 A4 C#5 - | .:6 | . . . G4 A4 B4 | C5:6 | B4:6 | C5:6 | B4:6 | B4:6 | A4:6 | A4:4 F4:2 | E4 - G4 - C5 -'},
  B:{bars:8,ch:'Fm7 | Bb7 | Ebmaj7 | Abmaj7 | Dm7b5 | G7 | Cmaj7 | G7sus4',monitor:"Eb6' .:5 *4 | F6' .:5 *2 | E6' .:5 | F6' .:5",lead:'.:6 | . . F5 D5 Bb4 - | .:6 | . . Eb5 C5 Ab4 - | .:6 | . . D5 B4 G4 - | .:6 | . . C5 D5 F5 -',vol:{reed:1.35},
    reed:'C5:3 Eb5 G5 F5 | D5:4 Bb4 - | Eb5:3 F5 G5 Bb5 | C6:4 G5 - | F5:3 Ab5 F5 D5 | G5:4 F5 D5 | E5:3 G5 B5 A5 | G5:4 . .'},
  C:{bars:8,ch:'C6 | G/B | Am7 | Em7 | Dm7 | Dm7 | F#m7b5 | G7b9',chords:'x:6',bass:'b:6',drums:'',reed:'',
    glass:'C5:6 | G5:6 | A5:6 | E5:6 | D5:6 | -:6 | .:6 | .:6',lead:'.:6 | . . . . D5 B4 | .:6 | . . . . G4 B4 | .:6 | . . F5 E5 D5 A4 | C5 - E5 - A5 - | Ab5 - F5 - D5 -'},
  form:['A','B','A','C']});

// Mossy Woods: quick, green and curious. Marimba woodpeckers, a flute that leads the way.
// Section C clears the trees: the Hum in the high bells, in minor, while everything holds its breath.
defSong('woods',{bpm:124,key:'E dorian',vol:.95,echo:{t:.75,fb:.35,lp:2400},
  tracks:{
    lead:{inst:'flute',vol:.42,pan:-.05,echo:.28,verb:.2},
    alto:{inst:'pulse25',vol:.12,pan:.35,echo:.25,verb:.15},
    bell:{inst:'bell',vol:.26,pan:.3,verb:.45,echo:.3},
    mar:{inst:'marimba',vol:.28,pan:-.35,at:'E4',step:16,verb:.12,pat:'1 . 5 . 8 . 5 8 . 5 . 8 10 . 8 .'},
    pad:{inst:'strings',vol:.09,at:'E3',verb:.25,pat:'x:8'},
    bass:{inst:'tri',vol:.36,at:'E2',pat:'b:3 b . 5 8 5'},
    drums:{kit:1,vol:.34,pat:{k:'x.....x...x.....',i:'....x.......x..o',a:'x.oox.oox.oox.oo',g:'..........o...x.',G:'......o.........'}},
  },
  A:{bars:8,ch:'Em7 | A | Em7 | A | C | G/B | Am7 | B7',
    lead:'E5:3 B4 E5 F#5 G5 - | F#5 - E5 C#5:3 A4 - | B4:3 G4 B4 D5 E5 - | C#5:6 A4 B4 | C5 - E5 G5:3 E5 - | D5 - G5 B5:3 G5 - | A5 - G5 E5:3 C5 - | D#5:3 F#5 B4:4',
    alto:'.:8 | .:4 A4 C#5 E5 C#5 | .:8 | . . E5 F#5 E5 C#5 A4 - | .:8 | .:8 | .:8 | .:4 B4 D#5 F#5 A5'},
  A2:{like:'A',ch:'Em7 | A | Em7 | A | C | G/B | Am7 B7 | Em7',
    lead:'E5:3 B4 E5 F#5 G5 - | F#5 - E5 C#5:3 A4 - | B4:3 G4 B4 D5 E5 - | C#5:6 A4 B4 | C5 - E5 G5:3 E5 - | D5 - G5 B5:3 A5 G5 | A5 G5 E5 C5 B4 - D#5 F#5 | E5:6 . .',
    alto:'G4:3 E4 G4 A4 B4 - | A4 - C#5 A4:3 E4 - | G4:3 E4 G4 B4 G4 - | A4:6 E4 G4 | E4 - G4 C5:3 G4 - | B4 - D5 G5:3 D5 - | C5 - A4 - F#4 - A4 - | . B4 D5 E5 G5 - . .'},
  B:{bars:8,ch:'C | D | Bm7 | Em | C | D | G | B7',inst:{lead:'pulse25'},vol:{lead:.72},
    lead:'E5:3 G5 C6 - B5 - | A5:3 F#5 D5:4 | D5:3 F#5 B5 - A5 - | G5:3 E5 B4:4 | C5:3 E5 G5 - A5 - | F#5:3 G5 A5:4 | B5:3 A5 G5 - D5 - | D#5 - F#5 - A5 - B5 -',
    alto:'G4:4 E5:4 | F#4:4 . F#4 A4 F#4 | B4:4 D5:4 | B4:4 . G4 B4 G4 | E4:4 C5:4 | A4:4 . A4 D5 A4 | D5:4 B4:4 | F#4:4 D#5:4',
    drums:{k:'x.....x.x.x.....',s:'....x.......x...',a:'x.oox.oox.oox.oo',j:'....x.......x...'}},
  C:{bars:8,ch:'Em | Bm | C | G | D/F# | D/F# | Am7 | B7',lead:'.:8 *6 | E5:3 D5 C5 - A4 - | B4:3 A4 F#4 - D#4 -',alto:'',bass:'b:8',drums:{a:'x...o...x...o...',G:'x.....o.........'},
    bell:'E5:8 | B5:8 | C6:8 | G5:8 | F#5:8 | -:8 | .:8 | .:8'},
  form:['A','A2','B','A2','C','B']});

// Murky Pond: a slow boat song in three. Rings of harp notes, water-drop bells.
// In section B the drops fall on the Hum, one to a bar, over chords that never say so.
defSong('pond',{bpm:126,key:'D',beats:3,vol:1.1,echo:{t:1.5,fb:.4,lp:2200},
  tracks:{
    lead:{inst:'flute',vol:.4,echo:.3,verb:.3},
    alto:{inst:'soft',vol:.2,pan:.3,echo:.2,verb:.3},
    drop:{inst:'bell',vol:.2,pan:.45,verb:.5,echo:.4},
    harp:{inst:'harp',vol:.27,pan:-.3,at:'A3',verb:.25,echo:.12,pat:'x1 x2 x3 x4 x3 x2'},
    pad:{inst:'choir',vol:.11,at:'A3',verb:.35,pat:'x:6'},
    bass:{inst:'sub',vol:.34,at:'E2',pat:'b:4 5:2'},
    drums:{kit:1,vol:.2,pat:{a:'x...o...o...',b:'x...........'}},
  },
  A:{bars:16,ch:'Dmaj7 | % | E/D | % | Gmaj7 | A/G | F#m7 | Bm7 | Em7 | A | F#m7 | Bm7 | Gmaj7 | A7sus4 | D | D',
    lead:'F#5:4 A5:2 | E5:6 | G#5:4 B5:2 | E5:6 | D5:3 E5 F#5 A5 | E5:4 C#5:2 | C#5:3 D5 E5 C#5 | D5:4 B4:2 | G5:4 F#5:2 | E5:4 C#5:2 | A5:4 E5:2 | F#5:4 D5:2 | B5:3 A5 G5 F#5 | E5:3 F#5 G5 E5 | D5:6 | -:4 . .'},
  B:{bars:16,ch:'Bm7 | F#m7 | Gmaj7 | D/F# | Em7 | F#m7 | Gmaj7 | A7sus4 | Bm7 | F#m7 | Gmaj7 | Gm6 | D/F# | Bm7 | Em7 | A7',inst:{lead:'soft'},vol:{lead:.8},
    lead:'B4:2 D5:2 F#5:2 | A5:3 G5 F#5 E5 | D5:2 F#5:2 B5:2 | A5:6 | G5:3 F#5 E5 D5 | C#5:3 E5 A5:2 | B5:4 A5:2 | D5:4 E5:2 | B4:2 D5:2 F#5:2 | A5:3 G5 F#5 E5 | D5:2 G5:2 B5:2 | Bb5:4 G5:2 | A5:4 F#5:2 | D5:4 F#5:2 | G5:3 F#5 E5 D5 | C#5:4 E5:2',
    drop:'D6:6 | A5:6 | B5:6 | F#5:6 | E5:6 | -:6 | .:6 *10'},
  A2:{like:'A',alto:'D5:6 | C#5:6 | B4:6 | -:4 D5:2 | B4:6 | A4:6 | A4:6 | F#4:6 | B4:6 | A4:6 | C#5:6 | D5:4 B4:2 | D5:6 | D5:4 C#5:2 | A4:2 D5:2 F#5:2 | A5:4 . .'},
  form:['A','B','A2','B']});

// Lilyport, a town that has never once hurried. Whistler, accordion, tuba.
// The tuba is humming: played as plain oom-pah, F–C, D–A, G are the Hum's five notes.
defSong('lilyport',{bpm:94,key:'F',swing:.15,vol:1,echo:{t:1,fb:.25,lp:2400},
  tracks:{
    lead:{inst:'whistle',vol:.36,pan:-.1,echo:.2,verb:.25},
    reed:{inst:'reed',vol:.17,pan:.22,verb:.15},
    chords:{inst:'reed',vol:.13,pan:.3,at:'E3',verb:.12,pat:". . x' . . . x' ."},
    guitar:{inst:'guitar',vol:.12,pan:-.4,at:'F3',verb:.1,pat:". . x . . x x ."},
    bass:{inst:'tri',vol:.42,at:'F2',pat:'b:3 . 5,:3 .'},
    drums:{kit:1,vol:.3,pat:{k:'x.......x.......',w:'....x.......x..o',a:'..x...x...x...x.',b:'x...............'}},
  },
  A:{bars:16,ch:'F | D7 | G7 | C7 | F | D7 | G7 C7 | F C7 | F | D7 | G7 | C7 | F F7 | Bb Bbm6 | G7 C7 | F',
    lead:'C5:3 A4 C5 - D5 - | C5:3 A4 F#4:4 | B4:3 G4 B4 - D5 - | Bb4:3 G4 E4:4 | F4 G4 A4 C5:2 A4 C5 D5 | /F#5:3 D5 C5 - A4 - | B4 D5 G5 F5 E5 - D5 Bb4 | A4:4 . C5 C5 C5 | C5:3 A4 C5 - D5 - | C5:3 A4 F#4:4 | B4:3 G4 B4 - D5 - | Bb4:3 D5 C5:4 | /A5:3 G5 F5 - Eb5 - | D5:3 F5 Db5 - F5 - | D5 F5 B4 D5 C5 - E5 G5 | F5:5 . . .',
    reed:'.:8 | .:4 . A4 C5 D5 | .:8 | .:4 . G4 Bb4 C5 | .:8 *3 | . . F4 A4 Bb4 - . . | .:8 | .:4 . A4 C5 D5 | .:8 | .:4 . E4 G4 Bb4 | F5:4 A4:4 | Bb4:4 G4:4 | G4:4 Bb4:4 | A4 C5 D5 C5 A4 - F4 -'},
  B:{bars:8,ch:'Bb | Bdim7 | F/C | D7 | G7 | C7 | F Dm | C7',vol:{reed:1.45},chords:". . x' . . . x' x'",bass:'b:2 . b 5,:2 . 5,',
    reed:'D5 D5 D5 F5 - D5 Bb4 - | D5 D5 D5 F5 - D5 B4 - | C5 A4 C5 F5:3 A5 - | F#5:3 A5 C6 - A5 - | B5:3 G5 F5 - D5 - | E5:3 G5 Bb5 - G5 - | A5 G5 F5 C5 D5 - A4 - | Bb4 - C5 - E5 - G5 -',
    lead:'.:8 | .:8 | .:4 . C6 A5 F5 | .:8 | .:4 . B5 D6 B5 | .:8 | .:8 | .:4 G5 A5 Bb5 G5',
    drums:{k:'x.......x.......',c:'....x.......x...',w:'x..x..x.x..x..x.',a:'..x...x...x...x.'}},
  form:['A','B','A']});

// Mushroom Hollow, where it happened. The Hum is nearly in the open here: a wavering voice, very slow, in minor.
// Section C is the thing counting down underground, and the Hum turned upside down (B E D G A) on glass.
defSong('hollow',{bpm:84,key:'Bm',vol:1.15,echo:{t:.75,fb:.5,lp:1700},
  tracks:{
    lead:{inst:'hum',vol:.4,glide:.22,echo:.35,verb:.55},
    glass:{inst:'glass',vol:.24,pan:.4,echo:.4,verb:.5},
    mar:{inst:'marimba',vol:.34,pan:-.35,at:'B3',echo:.25,verb:.25,pat:'1 . 5 8 . 9 . 5'},
    pad:{inst:'pad',vol:.13,at:'F#3',verb:.4,pat:'x:8'},
    bass:{inst:'sub',vol:.42,at:'F#1',pat:'b:6 . .',verb:.1},
    drums:{kit:1,vol:.26,verb:.3,echo:.2,pat:{l:'x...............',i:'......o.......o.',w:'...........o....'}},
  },
  A:{bars:8,ch:'Bmadd9 | F#m | Gmaj7 | Bm/D | C#m7b5 | F#7b9 | Bmadd9 | Bmadd9',
    lead:'B4:8 | ~F#5:6 . . | ~G5:8 | ~D5:6 . . | ~C#5:8 | -:4 .:4 | .:8 | .:8',glass:'.:8 *5 | .:4 F#5 G5 E5 - | D5:4 F#5:4 | B5:6 . .'},
  B:{bars:8,ch:'Gmaj7 | A | Bbmaj7 | A7 | Gmaj7 | F#7 | Ebmaj7 | F#7b9',lead:'',bass:'b:3 b . b 5 .',vol:{mar:1.2},
    mar:'B4 D5 F#5 D5 . F#5 D5 B4 | C#5 E5 A5 E5 . A5 E5 C#5 | D5 F5 A5 F5 . A5 F5 D5 | C#5 E5 G5 E5 . E5 C#5 A4 | B4 D5 F#5 D5 . D5 B4 G4 | A#4 C#5 F#5 C#5 . E5 C#5 A#4 | G4 Bb4 D5 Bb4 . Eb5 D5 Bb4 | A#4 C#5 E5 - G5 - F#5 -',
    glass:'F#5:8 | E5:8 | F5:8 | E5:8 | D5:8 | C#5:8 | D5:8 | .:8',
    drums:{l:'x.......x.......',i:'....x.......x.o.',a:'x.o.x.o.x.o.x.o.',w:'......o....o....'}},
  A2:{like:'A',lead:'B4:6 C#5:2 | ~F#5:6 E5:2 | ~G5:6 A5:2 | ~D5:6 E5:2 | ~C#5:8 | -:6 . . | .:8 | .:8',glass:'.:8 | .:4 A5 C#6 - . | .:8 | .:4 F#5 A5 - . | .:8 | .:4 G5 E5 C#5 A#4 | B4:4 F#5:4 | D5:6 . .'},
  C:{bars:8,ch:'Bm | Em/B | Bm/D | G/D | A/C# | A/C# | Gmaj7 | F#7',lead:'',mar:"b' b' . b' . . b' .",bass:'b . . b . . . .',
    glass:'B5:8 | E5:8 | D5:8 | G5:8 | A5:8 | -:8 | .:8 | .:4 A#4:4',drums:{K:'x..x............',h:'x...x...x...x...',w:'............o...'}},
  form:['A','B','A2','C']});

// Sporeham sleeps badly. A music box that nods off between phrases; in section B the whole village dreams the
// Hum together, one note a bar.
defSong('sporeham',{bpm:84,key:'Ab',beats:3,vol:1.25,echo:{t:1.5,fb:.35,lp:2600},
  tracks:{
    box:{inst:'box',vol:.42,pan:-.1,echo:.22,verb:.4},
    low:{inst:'box',vol:.2,pan:-.3,at:'Eb4',verb:.35,pat:'x1 . x2 . x3 .'},
    choir:{inst:'choir',vol:.3,pan:.05,verb:.5,echo:.2},
    pad:{inst:'pad',vol:.12,at:'Eb3',verb:.35,pat:'x:6',vib:[.35,14,.1]},
    bass:{inst:'sub',vol:.32,at:'Eb2',pat:'b:5 .'},
  },
  A:{bars:16,ch:'Ab | Eb/G | Fm7 | Ab7/Eb | Dbmaj7 | Dbm6 | Ab/C | Bdim7 | Bbm7 | Eb7 | Cm7 | F7 | Bbm7 | Eb7 | Ab | Eb7sus4',
    box:'C6:2 Eb5:2 Ab5:2 | Bb5:4 G5:2 | Ab5:2 C5:2 F5:2 | Gb5:4 Eb5:2 | F5:2 Ab5:2 C6:2 | Bb5:2 Ab5:2 E5:2 | Eb5:4 Ab5:2 | F5:4 D5:2 | Db5:2 F5:2 Ab5:2 | G5:3 Ab5 Bb5:2 | G5:4 Eb5:2 | A5:4 C6:2 | Bb5:2 Ab5:2 F5:2 | Db5:2 Eb5:2 G5:2 | Ab5:6 | .:6'},
  B:{bars:16,ch:'Ab6 | Eb | Fm7 | Cm7 | Bbm7 | Bbm7 | Dbm6 | Eb7 | Abmaj7 | Eb | Fm7 | Cm7 | Bbm7 | Bbm7 | Dbm6 | Eb7sus4',
    choir:'Ab4:6 | Eb5:6 | F5:6 | C5:6 | Bb4:6 | -:4 . . | .:6 | .:6',low:'x1 x2 x3 x4 x3 x2',
    box:'.:6 *5 | . . F5 Ab5 Db6 - | Bb5:2 Ab5:2 E5:2 | G5:4 . . | Eb6 - . . C6 - | Bb5 - . . G5 - | Ab5 - . . C6 - | G5 - . . Eb5 - | F5 - . . Db5 - | . . F5 Ab5 Db6 - | Bb5:2 Ab5:2 E5:2 | Eb5:4 . .'},
  form:['A','B']});

// Way Up High: a country made of light. Harps run up the inside of every chord; a choir hums the Hum in
// section B while the tune looks the other way.
defSong('high',{bpm:108,key:'E',vol:.95,echo:{t:.75,fb:.45,lp:3400},
  tracks:{
    lead:{inst:'soft',vol:.36,chorus:.5,echo:.35,verb:.3},
    glass:{inst:'bell',vol:.14,pan:.4,echo:.35,verb:.5},
    choir:{inst:'choir',vol:.26,verb:.5,chorus:.3},
    harp:{inst:'harp',vol:.2,pan:-.3,at:'G#3',step:16,echo:.2,verb:.3,pat:'x1 x2 x3 x4 x5 x6 x7 x8 x7 x6 x5 x4 x5 x4 x3 x2'},
    pad:{inst:'pad',vol:.16,at:'G#3',verb:.4,chorus:.5,pat:'x:8'},
    bass:{inst:'sub',vol:.38,at:'E2',pat:'b:5 b 5 b'},
    drums:{kit:1,vol:.26,verb:.15,pat:{k:'x.........x.....',i:'........x.......',r:'x...x...x...x...',a:'o.x.o.x.o.x.o.x.'}},
  },
  A:{bars:8,ch:'Amaj7 | B/A | G#m7 | C#m7 | F#m9 | B7sus4 | Emaj7 | Emaj7',
    lead:'C#5 - E5 - G#5:3 F#5 | F#5 - D#5 - B4:4 | B4 - D#5 - F#5:3 G#5 | E5:6 . . | A5:3 G#5 F#5 - E5 - | E5 - F#5 - B5:4 | G#5:6 F#5 G#5 | D#5:4 B4:2 . .',
    glass:'.:8 | .:4 B5 D#6 F#6 - | .:8 | . . G#5 B5 E6 - . . | .:8 | .:8 | .:8 | .:4 G#5 B5 D#6 -'},
  A2:{like:'A',ch:'Amaj7 | B/A | G#m7 | C#m7 | F#m9 | B7sus4 | E | E7sus4',
    lead:'C#5 - E5 - G#5:3 F#5 | F#5 - D#5 - B4:4 | B4 - D#5 - F#5:3 G#5 | E5:6 . . | A5:3 G#5 F#5 - E5 - | E5 - F#5 - A5 - F#5 - | E5:8 | -:4 . . E5 F#5',
    glass:'.:8 | .:4 B5 D#6 F#6 - | .:8 | . . G#5 B5 E6 - . . | .:8 | .:8 | .:4 G#5 B5 E6 - | . . A5 B5 D6 - . .'},
  B:{bars:8,ch:'C#m7 | G#m7 | Amaj7 | E/G# | F#m7 | G#m7 | Amaj7 | B',
    lead:'E5 - G#5 - C#6:4 | B5:3 G#5 D#5:4 | C#5 - E5 - A5:3 G#5 | G#5:4 E5:4 | F#5 - A5 - C#6 - B5 - | B5:3 G#5 F#5 - D#5 - | E5 - A5 - C#6 - E6 - | D#6:3 B5 F#5:4',
    choir:'E5:8 | B4:8 | C#5:8 | G#4:8 | F#4:8 | -:8 | .:8 | .:8',
    drums:{k:'x.....x...x.....',s:'........o.......',i:'....x.......x...',r:'x.x.x.x.x.x.x.x.',a:'o.x.o.x.o.x.o.x.'}},
  C:{bars:8,ch:'Emaj7 | F#/E | Emaj7 | F#/E | Amaj7 | B | C#m7 | B7sus4',bass:'b:8',drums:{r:'x.......x.......'},
    lead:'.:8 | .:8 | .:8 | .:8 | C#5:4 E5:4 | D#5:4 F#5:4 | E5:4 G#5:4 | F#5:6 . .',glass:'B5 - G#5 - D#6 - B5 - | A#5 - F#5 - C#6 - A#5 - | G#5 - E5 - B5 - G#5 - | F#5 - C#5 - A#5 - F#5 - | .:8 *4',choir:'G#4:8 | A#4:8 | B4:8 | A#4:8 | C#5:8 | B4:8 | G#4:8 | F#4:8'},
  form:['A','A2','B','A2','C','B']});

// The Hive: eleven thousand people late for a coronation. Buzzing strings, trumpets, a march with somewhere to be.
// Section B, the Queen's own tune: low horns carry the Hum under the strings.
defSong('hive',{bpm:138,key:'Bb',vol:.85,echo:{t:.5,fb:.2,lp:2800},
  tracks:{
    lead:{inst:'brass',vol:.34,pan:-.05,echo:.12,verb:.25},
    alto:{inst:'brass',vol:.17,pan:.3,verb:.2},
    horn:{inst:'brass',vol:.24,pan:-.3,verb:.35},
    buzz:{inst:'pulse12',vol:.12,pan:.35,at:'F4',step:16,verb:.12,pat:'5 6 5 6 5 4 3 4 5 6 5 6 8 6 5 4'},
    strings:{inst:'strings',vol:.12,at:'D4',verb:.2,pat:"x' x' . x' x' . x' x'"},
    bass:{inst:'tri',vol:.36,at:'F2',pat:'b . 5 . b 5 8 5'},
    drums:{kit:1,vol:.32,pat:{k:'x.......x.......',s:'o..ox.oo..o.x.oo',h:'x.x.x.x.x.x.x.x.',z:'x...............'}},
  },
  A:{bars:8,ch:'Bb | Bb/D | Eb/Bb | F/A | Gm | D7/F# | Eb | F',
    lead:"Bb4:3 D5 F5 - D5 F5 | Bb5:4 A5 G5 F5 D5 | G5:3 F5 Eb5 - G5 - | F5:4 C5 - F5 - | D5:3 G5 Bb5 - A5 G5 | F#5:3 A5 D5:4 | Eb5 F5 G5 Bb5:2 G5 Eb5 G5 | F5:3 (F5' F5') F5 - F5 -",
    alto:"F4:3 Bb4 D5 - Bb4 D5 | F5:4 F5 D5 Bb4 F4 | Eb5:3 Bb4 G4 - Eb5 - | C5:4 A4 - C5 - | Bb4:3 D5 G5 - D5 Bb4 | A4:3 F#4 A4:4 | G4 Bb4 Eb5 G5:2 Eb5 Bb4 Eb5 | A4:3 (A4' A4') C5 - A4 -"},
  A2:{like:'A',ch:'Bb | Bb/D | Eb/Bb | F/A | Gm | D7/F# | Eb F | Bb',
    lead:"Bb4:3 D5 F5 - D5 F5 | Bb5:4 A5 G5 F5 D5 | G5:3 F5 Eb5 - G5 - | F5:4 C5 - F5 - | D5:3 G5 Bb5 - A5 G5 | F#5:3 A5 D5:4 | Eb5 G5 Bb5 - C6 A5 F5 A5 | Bb5:3 (Bb5' Bb5') Bb5 - . .",
    alto:"F4:3 Bb4 D5 - Bb4 D5 | F5:4 F5 D5 Bb4 F4 | Eb5:3 Bb4 G4 - Eb5 - | C5:4 A4 - C5 - | Bb4:3 D5 G5 - D5 Bb4 | A4:3 F#4 A4:4 | G4 Bb4 Eb5 - F5 C5 A4 C5 | D5:3 (D5' D5') D5 - . ."},
  B:{bars:8,ch:'Gm | Dm | Eb | Bb/D | Cm7 | D7 | Gm C7 | F7',inst:{lead:'strings'},vol:{lead:1.25,buzz:.8},alto:'',
    lead:'D5:3 G5 Bb5:4 | A5:3 F5 D5:4 | G5:3 Bb5 Eb6:4 | D6:3 Bb5 F5:4 | Eb5:3 G5 C6 - Bb5 - | A5:3 F#5 D5:4 | Bb5:3 A5 G5 - E5 - | F5:4 A5 - C6 -',
    horn:'Bb3:8 | F4:8 | G4:8 | D4:8 | C4:8 | -:4 D4:4 | G4:4 E4:4 | F4:6 . .',bass:'b - - - 5 - - -',
    drums:{k:'x.......x.......',h:'x.x.x.x.x.x.x.x.',s:'o...o...o...o.oo',C:'x...............|................*7'}},
  C:{bars:8,ch:'Gm | Gm | Cm | Cm | Eb | Gm/D | A7/C# | D7',buzz:'',alto:'',strings:". . x' . . . x' .",inst:{lead:'pulse12'},vol:{lead:.66},bass:'b . . . 5 . . .',
    lead:'@16 G5 F#5 F5 E5 Eb5 D5 C#5 D5 Eb5 D5 C#5 C5 B4 C5 C#5 D5 | G5 F#5 F5 E5 Eb5 Ab5 G5 F#5 G5 F#5 F5 E5 Eb5 E5 F5 F#5 | G5 F#5 F5 E5 Eb5 D5 C#5 C5 Eb5 D5 C#5 C5 G5 F#5 F5 E5 | Eb5 D5 C#5 C5 B4 C5 D5 Eb5 F5 F#5 G5 G#5 A5 A#5 B5 C6 | Bb5:2 G5:2 Eb5:2 G5:2 Bb5 A5 Ab5 G5 F#5 G5 Ab5 A5 | Bb5:2 G5:2 D5:2 G5:2 Bb5 A5 Ab5 G5 F#5 F5 E5 D5 | C#5 D5 E5 F5 G5 F5 E5 D5 C#5 D5 E5 G5 A5 G5 E5 C#5 | D5 Eb5 F#5 G5 A5 Bb5 C6 A5 F#5:4 D5:4',
    drums:{h:'x.x.x.x.x.x.x.x.',i:'....x.......x...',k:'x...............'}},
  form:['A','A2','B','C','A2','B']});

// Every shop on the planet plays this. A small bossa nova with a door chime, and the chime is the Hum.
defSong('shop',{bpm:122,key:'C',vol:1,echo:{t:.75,fb:.22,lp:3000},
  tracks:{
    lead:{inst:'pulse25',vol:.23,pan:-.1,echo:.2,verb:.12},
    chime:{inst:'box',vol:.24,pan:.4,verb:.35},
    organ:{inst:'organ',vol:.13,pan:.25,at:'E3',verb:.12,pat:". x' . x' . . x' ."},
    pick:{inst:'pluck',vol:.13,pan:-.4,at:'E4',step:16,pat:'x1 . x3 . x2 . x3 x4 . x3 . x2 x3 . x2 .'},
    bass:{inst:'tri',vol:.36,at:'E2',pat:'b:3 5 5:3 b'},
    drums:{kit:1,vol:.32,pat:{k:'x..x....x..x....',i:'x..x..x...x..x..',a:'x.oox.oox.oox.oo'}},
  },
  A:{bars:8,ch:'Cmaj7 | A7 | Dm7 | G7 | Em7 | A7 | Dm7 G7 | C6 G7',
    lead:"E5 G5 . B5 . A5 G5 E5 | C#5 E5 . G5 . E5 C#5 . | D5 F5 . A5 . G5 F5 D5 | B4 D5 . F5 . E5 D5 B4 | D5 E5 . G5:2 E5 D5 B4 | C#5:3 E5 G5 - Bb5 - | A5 F5 D5 . B5 G5 F5 D5 | E5:3 . . . . .",
    chime:'.:8 *7 | . . C6 G6 A6 E6 D6 .'},
  A2:{like:'A',ch:'Cmaj7 | A7 | Dm7 | G7 | Em7 | A7 | Dm7 G7 | C6',chime:'',
    lead:"E5 G5 . B5 . A5 G5 E5 | C#5 E5 . G5 . E5 C#5 . | D5 F5 . A5 . G5 F5 D5 | B4 D5 . F5 . E5 D5 B4 | D5 E5 . G5:2 E5 D5 B4 | C#5:3 E5 G5 - Bb5 - | A5 F5 D5 F5 B4 D5 G5 B5 | C6' . C6' . C6 - . ."},
  B:{bars:8,ch:'Fmaj7 | Fm6 | Em7 | A7 | Dm7 | Fm6 | Em7 Ebdim7 | Dm7 G7',inst:{lead:'flute'},vol:{lead:1.6},
    lead:'A5:3 C6 A5 - E5 - | Ab5:3 C6 Ab5 - D5 - | G5:3 B5 G5 - D5 - | C#5:3 E5 G5:4 | F5:3 A5 F5 - C5 - | Ab5:3 F5 D5:4 | E5 G5 B5 G5 Gb5 - A5 - | F5 A5 C6 A5 B5 - G5 -'},
  form:['A','A2','B','A2']});

// ═════════════ battles ═════════════

// A wild bug! Something scuttles past in threes, then a gallop. In section C the bass line drops to long notes: A E F C B, the Hum.
defSong('battle',{bpm:176,key:'A harmonic',cut:true,vol:.8,echo:{t:.75,fb:.25,lp:2600},
  tracks:{
    lead:{inst:'lead',vol:.34,echo:.18,verb:.08},
    alto:{inst:'pulse50',vol:.17,pan:.35,echo:.12},
    arp:{inst:'pulse12',vol:.11,pan:-.4,at:'E4',step:16,pat:'x1 x2 x3 x4 x3 x2 x1 x2 x3 x4 x3 x2 x4 x3 x2 x1'},
    stab:{inst:'saw',vol:.1,pan:.15,at:'E3',pat:"x' . . x' . . x' ."},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b b 8 b b 8 b 8'},
    drums:{kit:1,vol:.42,pat:{k:'x..x..x...x.x...',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.'}},
  },
  I:{bars:4,ch:'Am | G#dim7 | Am | E7',arp:'',stab:'',
    lead:'@16 A5 C6 B5 A5 C6 E6 D6 C6 B5 C6 A5 E5 G#5 B5 A5 E5 | G#5 B5 A5 G#5 B5 D6 C6 B5 A5 B5 G#5 D5 F5 G#5 B5 D6 | A4 C5 E5 A5 C5 E5 A5 C6 E5 A5 C6 E6 C6 A5 E5 C5 | @8 E5\' . E5\' E5\' . E5 G#5 B5',
    alto:'@16 C5 A4 E4 C5 A4 E4 C5 A4 E4 C5 A4 E4 C5 A4 C5 A4 | B4 G#4 D4 B4 G#4 D4 B4 G#4 D4 B4 G#4 D4 B4 G#4 B4 G#4 | .:16 | .:16',bass:"b . . . b . . . | b . . . b . . . | b b b b b b b b | b' . b' b' . b b b",
    drums:{C:'x...............|................|x...............|................',k:'x...............|x...............|x...x...x...x...|x...x.x...x.x.x.',s:'................|................|x.x.x.x.x.x.x.x.|x...x.x...xxxxxx'}},
  A:{bars:8,ch:'Am | G | F | E7 | Am | G | F G | Am',
    lead:'A4 - C5 E5:3 D5 C5 | D5 - B4 G4:3 B4 D5 | C5 - A4 F5:3 E5 C5 | B4 - G#4 E5:4 (D5 C5) | A4 - C5 E5:3 G5 E5 | D5 - G5 B5:3 A5 G5 | A5 - F5 C6:2 B5:2 G5 | A5:6 . .',
    drums:{C:'x...............|................*7',k:'x..x..x...x.x...',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.'}},
  A2:{like:'A',lead:'A4 - C5 E5:3 D5 C5 | D5 - B4 G4:3 B4 D5 | C5 - A4 F5:3 E5 C5 | B4 - G#4 E5:4 (D5 C5) | A4 - C5 E5:3 G5 E5 | D5 - G5 B5:3 A5 G5 | A5 - F5 C6:2 B5:2 D6 | C6 - A5 E5 - C5 E5 G#5',
    alto:'E4 - A4 C5:3 B4 A4 | B4 - G4 D4:3 G4 B4 | A4 - F4 C5:3 C5 A4 | G#4 - E4 B4:4 (B4 A4) | E4 - A4 C5:3 E5 C5 | B4 - D5 G5:3 F5 D5 | F5 - C5 A5:2 G5:2 G5 | E5 - C5 A4 - A4 C5 E5'},
  B:{bars:8,ch:'Dm | G | C | F | Dm | E7 | F | E7',
    lead:'F5:3 E5 D5 - F5 - | G5:3 F5 D5 - B4 - | E5:3 F5 G5 - C6 - | A5:4 F5 - C5 - | D5:3 F5 A5 - D6 - | B5:3 G#5 E5:4 | C6 A5 F5 C5 - F5 A5 C6 | B5:4 G#5 - (E5 F5 G#5 B5):2',
    alto:'A4:4 F4:4 | B4:4 G4:4 | G4:4 E5:4 | C5:4 A4:4 | F4:4 F5:4 | G#4:4 B4:4 | A4:4 C5:4 | G#4:4 E5:4'},
  C:{bars:8,ch:'Am | Am/E | F | C | Bdim | E7/B | Am | E7',bass:'b:8',stab:'',vol:{arp:1.7},alto:'',
    lead:".:4 E5' E5' . E5' | .:4 C5' C5' . E5' | .:4 F5' F5' . A5' | .:4 E5' G5' . C6' | .:4 D5' F5' . B5' | .:4 D5' E5' . G#5' | A5 G#5 A5 B5 C6 B5 A5 E5 | G#5 - B5 - E6 - D6 B5",
    drums:{K:'x.........x.....',s:'....x..o....x...',H:'..x...x...x...x.',C:'x...............|................*7'}},
  form:['I','A','A2','B','C'],loop:1});

// Somebody with a net and something to prove. Brighter and braver than the wild theme.
// While the tune runs, a second voice plays the Hum in half notes above it (E B C G F#).
defSong('trainer',{bpm:162,key:'Em',cut:true,vol:.8,echo:{t:.75,fb:.28,lp:2800},
  tracks:{
    lead:{inst:'pulse25',vol:.33,chorus:.35,echo:.2,verb:.1},
    hum:{inst:'pulse50',vol:.15,pan:.38,echo:.25,verb:.15},
    arp:{inst:'pluck',vol:.18,pan:-.38,at:'E4',step:16,echo:.1,pat:'1 5 8 5 10 8 5 8 1 5 8 5 10 8 5 3'},
    stab:{inst:'brass',vol:.13,pan:.2,at:'G3',verb:.12,pat:"x' . . x' . . . ."},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b . b b 8 . b 5'},
    drums:{kit:1,vol:.42,pat:{k:'x.....x.x.......',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  },
  I:{bars:4,ch:'Em | F | Em | B7',arp:'',stab:"x' . . x' . . x' . | % | x' . . x' . . x' . | x' . x' . x' x' x' x'",
    lead:"B4 E5 G5 B5 . B5 A5 G5 | C5 F5 A5 C6 . C6 B5 A5 | B4 E5 G5 B5 . G5 B5 E6 | D#6' . B5' . F#5' A5 B5 D#6",
    bass:"b . . b . . b . *3 | b' . b' . b' b b b",drums:{C:'x...............|................|x...............|................',k:'x.....x.....x...',s:'................|............x.xx|................|x...x...xxxxxxxx',h:'x.x.x.x.x.x.x.x.'}},
  A:{bars:8,ch:'Em | C | D | B7 | Em | C | Am D | Em',
    lead:'E5:3 B4 E5 G5:2 F#5 | E5 - C5 G5:3 E5 C5 | D5:3 A4 D5 F#5:2 E5 | D#5 - F#5 B5:5 | E5:3 B4 E5 G5:2 A5 | G5 - E5 C6:3 B5 G5 | A5 - C6 B5 A5 - F#5 D5 | E5:6 . .',
    hum:'E5:4 B5:4 | C6:4 G5:4 | F#5:8 | .:8 | E5:4 B5:4 | C6:4 G5:4 | F#5:8 | . B4 E5 G5 B5 - . .',
    drums:{C:'x...............|................*7',k:'x.....x.x.......',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  B:{bars:8,ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 | B7',inst:{lead:'lead'},stab:'x:4 x:4',
    lead:'B5:3 A5 G5 - D5 - | A5:3 G5 F#5 - D5 - | G5:3 F#5 E5 - B4 - | F#5:3 E5 D5:4 | E5 - G5 C6:3 B5 A5 | B5 - G5 D5:3 E5 G5 | A5 - E5 C5:3 D5 E5 | D#5 - F#5 A5:2 B5:3',
    hum:'D5:4 B4:4 | D5:4 A4:4 | B4:4 G4:4 | B4:4 F#4:4 | G4:4 C5:4 | B4:4 G4:4 | A4:4 C5:4 | F#4:4 D#5:4'},
  C:{bars:8,ch:'Em | Em | F | F | Em | Em | F#m7b5 | B7',arp:'',
    lead:"@16 E5 . E5 . B4 . E5 . G5 . E5 . B5:4 | E5 . E5 . B4 . E5 . G5 F#5 E5 D5 E5:4 | F5 . F5 . C5 . F5 . A5 . F5 . C6:4 | F5 . F5 . C5 . F5 . A5 G5 F5 E5 F5:4 | G5 . G5 . E5 . G5 . B5 . G5 . E6:4 | D6 . B5 . G5 . E5 . G5 F#5 E5 D5 E5:4 | A5:3 C6:3 E6:4 C6:2 A5:2 F#5:2 | D#5 F#5 A5 B5 F#5 A5 B5 D#6 A5 B5 D#6 F#6 D#6 B5 A5 F#5",
    hum:"b' . . . b' . . .",bass:'b b b b b b b b',drums:{k:'x...x...x...x...',s:'....x.......x..x',H:'..x...x...x...x.'}},
  form:['I','A','A','B','C'],loop:1});

// Something large. It opens with the Hum upside down (C F Eb Ab Bb): the same tune, seen by somebody who
// doesn't like it. The choir turns it the right way up in section B.
defSong('boss',{bpm:150,key:'C harmonic',cut:true,vol:.8,echo:{t:.75,fb:.3,lp:2200},
  tracks:{
    lead:{inst:'saw',vol:.3,echo:.18,verb:.18},
    brass:{inst:'brass',vol:.24,pan:.22,verb:.25},
    choir:{inst:'choir',vol:.28,chorus:.5,verb:.5},
    arp:{inst:'pulse12',vol:.12,pan:-.4,at:'G3',step:16,pat:'1 3 5 8 5 3 1 3 5 8 5 3 1 3 5 3'},
    riff:{inst:'bass',vol:.4,at:'C2',step:16,pat:'1 . 1 1 . 1 8 . 1 . 1 1 7 . 5 .'},
    low:{inst:'tri',vol:.24,at:'C2',pat:'b:8'},
    drums:{kit:1,vol:.44,pat:{K:'x.....x...x.....',S:'........x.......',h:'x.x.x.x.x.x.x.x.',m:'..............o.'}},
  },
  I:{bars:4,ch:'Cm Fm/C | Cm Ab/C | Bb/C | Bb/C G7',lead:'',arp:'',choir:'',brass:'C5:4 F4:4 | Eb4:4 Ab4:4 | Bb4:8 | -:4 B4:4',riff:'@16 C2 . C2 C2 . C2 C3 . C2 . C2 C2 Bb2 . G2 .',
    drums:{K:'x...............|x...............|x.......x.......|x...x...x...x...',z:'x.......x.......',S:'................|................|................|........x.x.xxxx'}},
  A:{bars:8,ch:'Cm | Cm | Db | Db | Cm | Cm | Ab | G7',choir:'',
    lead:'G4:3 C5 Eb5 - D5 C5 | G5:5 Eb5 D5 C5 | F5:3 Ab4 Db5 - F5 - | Ab5:4 F5 - Db5 - | Eb5:3 D5 C5 - G4 - | C5:3 Eb5 G5 - C6 - | C6:3 Bb5 Ab5 - Eb5 - | B4 - D5 - F5 - G5 -',
    brass:"[C4 Eb4 G4]' . . [C4 Eb4 G4]' . . . . | .:8 | [Db4 F4 Ab4]' . . [Db4 F4 Ab4]' . . . . | .:8 | [C4 Eb4 G4]' . . [C4 Eb4 G4]' . . . . | .:8 | [C4 Eb4 Ab4]:4 [Eb4 Ab4 C5]:4 | [D4 F4 G4]:4 [F4 G4 B4]:4",
    drums:{C:'x...............|................*7',K:'x.....x...x.....',S:'........x.......',h:'x.x.x.x.x.x.x.x.',m:'..............o.'}},
  A2:{like:'A',lead:'G4:3 C5 Eb5 - D5 C5 | G5:5 Eb5 D5 C5 | F5:3 Ab4 Db5 - F5 - | Ab5:4 F5 - Db5 - | Eb5:3 D5 C5 - G4 - | C5:3 Eb5 G5 - C6 - | Eb6:3 D6 C6 - Ab5 - | B5:3 D6 G5:4',vol:{arp:1.3},
    drums:{K:'x.....x...x...x.',S:'....x.......x...',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*7'}},
  B:{bars:8,ch:'Cm | Cm/G | Ab | Cm/Eb | Dm7b5 | G7 | Cm | G7',brass:'',riff:'@16 b . . b . . b . . . b . 5 . b .',
    choir:'C5:8 | G5:8 | Ab5:8 | Eb5:8 | D5:8 | -:8 | .:8 | .:8',vol:{arp:1.5},
    lead:'.:8 | .:4 . G5 Eb5 C5 | .:8 | .:4 . C6 G5 Eb5 | .:8 | .:4 B4 D5 F5 G5 | Eb5 D5 C5 G4 C5 D5 Eb5 G5 | F5 - D5 - B4 - G4 -',
    drums:{K:'x...............',S:'........x.......',r:'x...x...x...x...',C:'x...............|................*3'}},
  C:{bars:8,ch:'Fm | Cm | Db | Ab | Fm | Cm | Dm7b5 | Bdim7/G',choir:'x:8',
    lead:"C6:3 Ab5 F5 - G5 Ab5 | G5:3 Eb5 C5:4 | F5:3 Ab5 Db6 - C6 Bb5 | C6:4 Ab5 - Eb5 - | C6:3 Ab5 F5 - G5 Ab5 | G5:3 C6 Eb6:4 | D6:3 C6 Ab5 - F5 - | Ab5 G5 F5 D5 B4 D5 F5 Ab5",brass:'Ab4:8 | G4:8 | Ab4:8 | C5:8 | Ab4:8 | G4:8 | F4:4 Ab4:4 | F4:4 B4:4',
    drums:{K:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',t:'............x...',m:'.............x..',l:'..............x.'}},
  form:['I','A','A2','B','C'],loop:1});

// A crest is on the line. The verse is all nerve in D minor, then the sun comes out: the chorus is the Hum
// itself, F C D A G, sung as loudly as this little machine can sing.
defSong('champion',{bpm:172,key:'Dm',cut:true,vol:.78,echo:{t:.75,fb:.3,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.34,chorus:.3,echo:.22,verb:.14},
    alto:{inst:'pulse50',vol:.16,pan:.35,echo:.15,verb:.1},
    brass:{inst:'brass',vol:.18,pan:-.2,at:'A3',verb:.2,pat:"x' . . x' . . x' ."},
    arp:{inst:'pluck',vol:.17,pan:-.4,at:'F4',step:16,echo:.12,pat:'x1 x3 x2 x4 x3 x5 x4 x3 x1 x3 x2 x4 x3 x5 x4 x2'},
    bass:{inst:'bass',vol:.42,at:'D2',pat:'b b 8 b b 8 b 5'},
    drums:{kit:1,vol:.43,pat:{k:'x...x..xx...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  },
  I:{bars:4,ch:'Dm | Bb | C | A7',arp:'',alto:'',brass:"x:2 . x' x' . x - | % | % | x' . x' . x' x' x' x'",
    lead:"D5:2 . D5' D5' . A5 - | F5:2 . F5' F5' . Bb5 - | G5:2 . G5' G5' . C6 - | A5' . C#6' . E6' D6 C#6 A5",bass:"b - . b' b' . b - | % | % | b' . b' . b' b b b",
    drums:{C:'x...............*3|................',k:'x.....x.x...x...',s:'x.....x.x...x...|%|%|x...x...xxxxxxxx',z:'x...............'}},
  A:{bars:8,ch:'Dm | Bb | C | A7 | Dm | Bb | Gm | A7',
    lead:'D5 - A4 D5:2 E5 F5 E5 | D5 - Bb4 F5:3 E5 D5 | C5 - G4 C5:2 D5 E5 G5 | C#5 - E5 A5:5 | D5 - F5 A5:2 G5 F5 E5 | F5 - D5 Bb5:3 A5 F5 | G5 - Bb5 D6:2 C6 Bb5 G5 | A5:3 E5 C#5 - A4 -',
    alto:'A4:4 F4:4 | F4:4 D4:4 | E4:4 G4:4 | E4:4 G4 A4 C#5 E5 | F4:4 A4:4 | D5:4 F4:4 | D5:4 G4:4 | E4:4 C#5:4',
    drums:{C:'x...............|................*7',k:'x...x..xx...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'}},
  P:{bars:4,ch:'Bb | C | Dm | C7',lead:'D5:3 F5 Bb5 - A5 - | G5:3 E5 C5 - E5 - | F5:3 A5 D6 - C6 - | Bb5 - G5 - E5 C5 D5 E5',alto:'F4:4 D5:4 | E4:4 G4:4 | A4:4 F5:4 | E5:4 Bb4:4',brass:'x:8',
    drums:{k:'x...x...x...x...',s:'....x.......x...|%|%|x.x.x.x.xxxxxxxx',H:'..x...x...x...x.'}},
  B:{bars:8,ch:'F | C/E | Dm7 | F/A | Gm7 | C7 | Bb | C7',brass:'x:8',
    lead:'F5:6 G5 A5 | C6:6 Bb5 C6 | D6:5 C6 Bb5 A5 | A5:6 F5 A5 | G5:6 F5 G5 | E5 - G5 - Bb5 - C6 - | D6:3 C6 Bb5 - F5 - | G5 - Bb5 - C6 - E5 -',
    alto:'A4:4 C5:4 | G4:4 E5:4 | F5:4 A4:4 | C5:4 A4:4 | Bb4:4 D5:4 | C5:4 E5:4 | F5:4 D5:4 | E5:4 G4:4',
    drums:{C:'x...............|................*3',k:'x...x.x.x...x.x.',s:'....x.......x...',H:'..x...x...x...x.'}},
  B2:{like:'B',ch:'F | C/E | Dm7 | F/A | Gm7 | C7 | F | A7',lead:'F5:6 G5 A5 | C6:6 Bb5 C6 | D6:5 C6 Bb5 A5 | A5:6 F5 A5 | G5:6 A5 Bb5 | E5 - G5 - C6 - Bb5 - | A5:3 G5 F5 - C5 - | C#5 - E5 - G5 - A5 -',
    alto:'C5:4 A4:4 | E5:4 G4:4 | A4:4 F5:4 | F5:4 C5:4 | D5:4 Bb4:4 | G4:4 E5:4 | C5:4 A4:4 | E4:4 C#5:4'},
  form:['I','A','P','B','B2'],loop:1});

// Jesse. Fast hands, jokes as armour, and a chorus that keeps starting the Hum (D A B F#) and stopping
// one note short. There is a hole where the fifth note should be. That is the point.
defSong('rival',{bpm:156,key:'Bm',cut:true,vol:.8,echo:{t:.75,fb:.3,lp:2600},
  tracks:{
    lead:{inst:'lead',vol:.33,chorus:.25,echo:.24,verb:.14},
    alto:{inst:'pulse25',vol:.13,pan:.36,echo:.25,verb:.15},
    gtr:{inst:'pick',vol:.24,pan:-.3,at:'E3',step:16,pat:"[E3 B3] . "},
    pad:{inst:'strings',vol:.1,at:'F#3',verb:.25,pat:'x:8'},
    bass:{inst:'bass',vol:.42,at:'E2',pat:'b b b b b b b b'},
    drums:{kit:1,vol:.42,pat:{k:'x.....x...x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}},
  },
  I:{bars:4,ch:'Bm | G | A | F#7',pad:'',alto:'',gtr:'1 1 5 1 8 1 5 1 1 1 5 1 9 8 5 1',
    lead:".:8 | .:8 | .:4 B4 C#5 D5 E5 | F#5' . F#5' F#5' . C#5 F#5 A#5",bass:"b . . . b . . . | % | b . b . b . b . | b' . b' b' . b b b",
    drums:{h:'x.x.x.x.x.x.x.x.',k:'x...............|x...............|x...x...x...x...|x...x.x...x.x.x.',s:'................|................|............x.x.|x...x.x...xxxxxx'}},
  A:{bars:8,ch:'Bm | G | D | A | Bm | G | Em7 | F#7',gtr:'1 1 5 1 8 1 5 1 1 1 5 1 9 8 5 1',
    lead:'B4 - D5 F#5:3 E5 D5 | D5 - B4 G5:3 F#5 D5 | F#5 - A5 D5:3 E5 F#5 | E5:4 . C#5 D5 E5 | F#5 - D5 B5:3 A5 F#5 | G5 - D5 B4:3 D5 G5 | G5 F#5 E5 D5 - E5 F#5 G5 | F#5:3 E5 C#5 - A#4 -',
    alto:'.:8 | .:4 . . B4 D5 | .:8 | . . E5 C#5 A4 - . . | .:8 | .:4 . . B4 D5 | B4:4 G4:4 | A#4:4 C#5:4',
    drums:{C:'x...............|................*7',k:'x.....x...x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}},
  B:{bars:8,ch:'G | A | Bm | F#m | G | A | Bm | Bm',gtr:'x1 x2 x3 x2 x4 x3 x2 x3 x1 x2 x3 x2 x4 x3 x2 x3',vol:{gtr:.8},
    lead:'B4 - D5 G5:3 F#5 G5 | A5:3 G5 F#5 - E5 - | F#5 - D5 B5:3 A5 F#5 | A5:3 F#5 C#5:4 | B4 - D5 G5:3 F#5 G5 | A5:3 B5 C#6 - A5 - | B5:8 | -:4 . . . .',
    alto:'G4:4 B4:4 | C#5:4 A4:4 | D5:4 B4:4 | C#5:4 A4:4 | G4:4 B4:4 | C#5:4 E5:4 | . F#4 B4 D5 F#5 D5 B4 F#4 | . F#4 B4 D5 F#5 - . .',
    drums:{k:'x...x...x...x...',s:'....x.......x...',H:'..x...x...x...x.',C:'x...............|................*7'}},
  C:{bars:8,ch:'D | F#m/A | G | D/F# | A7sus4 | A | G | F#7',gtr:'1 1 5 1 8 1 5 1 1 1 5 1 9 8 5 1',
    lead:'D5:6 E5 F#5 | A5:6 G5 A5 | B5:5 A5 G5 D5 | F#5:6 . . | .:8 | .:4 . A4 C#5 E5 | D5 - B4 G5:3 F#5 E5 | F#5:4 A#4:2 C#5:2',
    alto:'F#4:4 A4:4 | A4:4 C#5:4 | D5:4 G4:4 | A4:4 D5:4 | D5 E5 A5 E5 D5 E5 A5 E5 | C#5 E5 A5 E5 C#5 E5 A5 E5 | B4:4 D5:4 | A#4:4 E5:4',
    drums:{k:'x.....x.x.....x.|%|%|%|x...............|................|x.....x.x.....x.|x...x...x.x.x.x.',s:'....x.......x...|%|%|%|................|............xxxx|....x.......x...|x.x.x.x.xxxxxxxx',h:'x.x.x.x.x.x.x.x.',C:'x...............|................*3'}},
  form:['I','A','B','A','C'],loop:1});

// You won! The fanfare is the Hum played backwards (D E A G C), which is the only direction it comes home in.
defSong('victory',{bpm:132,key:'C',swing:.06,cut:true,waits:true,vol:.9,echo:{t:.75,fb:.25,lp:3000},
  tracks:{
    lead:{inst:'lead',vol:.33,echo:.18,verb:.18},
    alto:{inst:'pulse25',vol:.16,pan:.3,echo:.12,verb:.15},
    brass:{inst:'brass',vol:.16,pan:-.25,at:'G3',verb:.22,pat:". x' . x' . x' . x'"},
    bell:{inst:'box',vol:.2,pan:.4,verb:.35},
    bass:{inst:'tri',vol:.38,at:'E2',pat:'b . 5 . b . 5 5'},
    drums:{kit:1,vol:.38,pat:{k:'x.....x.x.......',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.',j:'....x.......x...'}},
  },
  I:{bars:2,ch:'G:1 C:1 F:1 G:1 | G7 C',brass:'[G3 B3 D4]:2 [G3 C4 E4]:2 [A3 C4 F4]:2 [B3 D4 G4]:2 | [B3 D4 F4]:4 [C4 E4 G4]:4',bass:'G2:2 C3:2 F2:2 G2:2 | G2:4 C3 - G2 C2',
    lead:'D5:2 E5:2 A5:2 G5:2 | (G5 G5 G5):2 G5:2 C6:4',alto:'B4:2 C5:2 F5:2 D5:2 | (D5 D5 D5):2 F5:2 E5:4',
    drums:{C:'x...............|........x.......',s:'x...x...x...xxxx|x.x.x.x.x...x.x.',k:'x...x...x...x...|x...x...x...x...',z:'x...x...x...x...'}},
  A:{bars:8,ch:'C | F/C | C | G/B | Am7 | Dm7 | F G | C G7',
    lead:"E5' . G5 E5:2 C5 E5 G5 | A5:3 G5 F5 - A5 - | G5' . E5 C5:2 E5 G5 C6 | B5:3 A5 G5:4 | C6' . B5 A5:2 E5 A5 C6 | D6:3 C6 A5 - F5 - | A5 A5 G5 F5 G5 - B5 - | C6:3 G5 E5 - G5 -",
    alto:"C5' . E5 C5:2 G4 C5 E5 | F5:3 E5 C5 - F5 - | E5' . C5 G4:2 C5 E5 G5 | G5:3 F5 D5:4 | A5' . G5 E5:2 C5 E5 A5 | F5:3 E5 C5 - A4 - | F5 F5 E5 C5 D5 - G5 - | E5:3 E5 C5 - F5 -"},
  B:{bars:8,ch:'F | G | Em7 | Am7 | Dm7 | G7 | Fm6 | G7sus4 G7',brass:'x:8',
    lead:'A5:3 G5 F5 - C5 - | B4 - D5 - G5:4 | G5:3 F5 E5 - B4 - | C5 - E5 - A5:4 | F5 G5 A5 D6:2 C6 A5 F5 | G5:3 F5 D5 - B4 - | Ab5:3 G5 F5 - D5 - | G5:4 F5 D5 E5 F5',alto:'',
    bell:'C6:8 | G6:8 | E6:8 | C6:8 | .:8 | .:8 | .:8 | .:8'},
  form:['I','A','B'],loop:1});

// "Hey! You with the net!" Tiptoe, tiptoe, uh-oh. The bass tiptoes through the Hum (E B C G F#).
defSong('spotted',{bpm:168,key:'Em',cut:true,swing:.1,vol:.95,echo:{t:.5,fb:.2,lp:2600},
  tracks:{
    lead:{inst:'pulse25',vol:.3,echo:.15},
    alto:{inst:'pulse12',vol:.15,pan:.35},
    stab:{inst:'brass',vol:.2,pan:-.25,verb:.15},
    bass:{inst:'pizz',vol:.6,at:'E2'},
    drums:{kit:1,vol:.4,pat:{k:'x.......x.......',i:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}},
  },
  A:{bars:8,
    lead:"E5' . G5' . Bb5 A5 G5' . | E5' . D5' . E5 - . . | E5' . G5' . Bb5 A5 G5' . | B5 - Bb5 - A5 - G5 - | E5' . G5' . Bb5 A5 G5' . | E5' . D5' . E5 - G5 - | A5' . Bb5' . B5' . D6' . | D#6 - B5 - F#5 - B5 -",
    alto:"B4' . E5' . G5 F#5 E5' . | B4' . A4' . B4 - . . | B4' . E5' . G5 F#5 E5' . | G5 - G5 - F#5 - E5 - | B4' . E5' . G5 F#5 E5' . | B4' . A4' . B4 - E5 - | F#5' . G5' . G5' . B5' . | F#5 - D#5 - A4 - D#5 -",
    stab:"[E4 G4 B4]' .:7 | .:6 [E4 G4 B4]' [E4 G4 B4]' | .:8 | .:8 | [E4 G4 B4]' .:7 | .:6 [E4 G4 B4]' [E4 G4 B4]' | .:8 | [D#4 F#4 A4 B4]:6 . .",
    bass:"E2 . . . B2 . . . | C3 . . . G2 . . . | F#2 . . . . . F#2 F#2 | G2 - G#2 - A2 - B2 - | E2 . . . B2 . . . | C3 . . . G2 . . . | F#2 . G2 . G#2 . A2 . | B2 - B2 - B2 - D#3 -"},
  form:['A']});

// ═════════════ moods ═════════════

// The Quiet. Almost nothing: a cold drone, air, and a broken machine that remembers three notes of the Hum
// and then doesn't know how it goes on.
defSong('quiet',{bpm:60,key:'Am',vol:1.5,echo:{t:1.5,fb:.6,lp:1100},
  tracks:{
    drone:{inst:'drone',vol:.2,verb:.3},
    cold:{inst:'glass',vol:.07,pan:.5,echo:.5,verb:.6},
    memory:{inst:'broken',vol:.13,pan:-.3,lp:1400,echo:.45,verb:.4},
    air:{kit:1,vol:.1,lp:1500,verb:.3},
  },
  A:{bars:8,drone:'[A1 E2]:30 .:2 | [A1 Eb2]:30 .:2',memory:'.:8 | . . A3:3 E4:3 | F4:5 . . . | .:8 | .:8 | .:4 A3:4 | ~Eb4:6 . . | .:8',cold:'.:8 *3 | . . . . B5:4 | .:8 *3 | Bb5:6 . .',
    air:{y:'................*2|x...............|................*5'}},
  B:{bars:8,drone:'[A1 E2]:30 .:2 | [Bb1 F2]:30 .:2',memory:'.:8 | .:8 | . A4:3 E4:4 | -:2 .:6 | .:8 | A3:2 . E4:2 . F4 - | -:4 ~E4:4 | .:8',cold:'.:4 E6:4 | .:8 *4 | .:8 | .:4 B5:4 | .:8',
    air:{y:'................*4|x...............|................*3'}},
  form:['A','B']});

// Goodbyes and bad news. A few piano notes with a lot of room; strings join when they can bear it.
// The left hand starts each bar on the next note of the Hum (A E F# C# B); later the cellos take it over.
defSong('sad',{bpm:68,key:'A',vol:1.25,echo:{t:1,fb:.3,lp:2000},
  tracks:{
    lead:{inst:'harp',vol:.5,pan:-.05,echo:.2,verb:.4},
    strings:{inst:'strings',vol:.22,pan:.15,verb:.5},
    left:{inst:'harp',vol:.24,pan:-.2,at:'E3',verb:.35,pat:'1 5 8 10 8 5 8 5'},
    pad:{inst:'pad',vol:.1,at:'E3',verb:.4,pat:'x:8'},
    bass:{inst:'sub',vol:.34,at:'E2',pat:'b:8'},
  },
  A:{bars:8,ch:'A | E/G# | F#m7 | C#m7 | Bm7 | A/C# | Dadd9 | E7sus4 E7',pad:'',
    lead:'C#5:3 B4 C#5 - E5 - | D5:2 B4:6 | A4:3 G#4 A4 - C#5 - | B4:4 G#4:4 | D5:3 C#5 B4 - F#4 - | E4 - A4 - C#5:4 | C#5:3 B4 A4 - F#4 - | A4:4 G#4:4'},
  A2:{like:'A',ch:'A | E/G# | F#m7 | C#m7 | Dadd9 | Dm6 | A/C# F#m7 | Bm7 E7',pad:'x:8',
    lead:'C#5:3 B4 C#5 - E5 - | G#5:2 E5:6 | A5:3 G#5 E5 - C#5 - | E5:4 B4:4 | F#5:3 E5 D5 - C#5 - | F5:3 E5 D5 - B4 - | C#5 - E5 - A4 - C#5 - | B4:4 G#4:4',
    strings:'A3:8 | E4:8 | F#4:8 | C#4:8 | B3:8 | -:8 | E4:4 C#4:4 | D4:4 G#4:4'},
  B:{bars:8,ch:'F#m7 | C#m7 | Dadd9 | A/C# | Bm7 | C#7 | F#m7 B7 | E7sus4 E7',vol:{lead:.8},pad:'x:8',
    strings:'A4:4 C#5:4 | E5:6 B4:2 | F#5:3 E5 D5 - C#5 - | E5:8 | D5:3 E5 F#5 - A5 - | G#5:4 F5:4 | E5:4 D#5:4 | D5:4 B4:4',
    lead:'.:4 . F#5 E5 C#5 | .:8 | .:4 . A5 F#5 D5 | .:4 . C#5 E5 A5 | .:8 | .:4 . B4 C#5 F5 | .:8 | .:4 . E4 G#4 B4'},
  form:['A','A2','B','A2']});

// Night, with the window open. Crickets, a slow electric piano, somebody humming in the next room.
// The hummer has the Hum upside down (Db Gb F Bb C), the way you half remember a tune.
defSong('night',{bpm:72,key:'Db',swing:.08,vol:1.2,echo:{t:.75,fb:.4,lp:1900},
  tracks:{
    keys:{inst:'box',vol:.3,pan:-.12,echo:.25,verb:.4},
    voice:{inst:'hum',vol:.24,pan:.2,verb:.5,echo:.2},
    chords:{inst:'soft',vol:.17,pan:-.25,at:'F3',chorus:.6,verb:.3,pat:'x:3 x:5'},
    pad:{inst:'pad',vol:.11,at:'Ab3',verb:.4,pat:'x:8'},
    bass:{inst:'sub',vol:.38,at:'Db2',pat:'b:3 b 5:3 .'},
    cricket:{inst:'pulse12',vol:.018,pan:.7,step:16,verb:.3,pat:"C8' C8' C8' . .:4 .:8 | .:8 C8' C8' C8' . .:4"},
    drums:{kit:1,vol:.17,pat:{k:'x.........x.....',b:'....x.......x...'}},
  },
  A:{bars:8,ch:'Dbmaj9 | Bbm7 | Gbmaj7 | Ab7sus4 | Fm7 | Bbm7 | Ebm7 | Ab7sus4 Ab7',
    keys:'Ab5 - F5 - Eb5:3 F5 | Db5:6 . . | F5 - Db5 - Bb4:3 Db5 | Eb5:6 . . | Ab5 - C6 - Bb5:3 Ab5 | F5:3 Eb5 Db5:4 | Gb5:3 F5 Eb5 - Bb4 - | Db5:4 C5:4'},
  B:{bars:8,ch:'Db6 | Gb6 | Dbmaj7/F | Gbmaj7/Bb | Ab7sus4 | Ab7 | Bbm7 Eb7 | Ab7sus4',keys:'.:8 | . . Bb5 Db6 F6 - . . | .:8 | . . F5 Gb5 Bb5 - . . | .:8 | . . Eb5 Gb5 Ab5 - . . | Db6:3 Bb5 G5 - F5 - | Eb5:6 . .',
    voice:'Db5:8 | Gb4:8 | F4:8 | Bb4:8 | C5:8 | -:4 . . . . | .:8 | .:8'},
  A2:{like:'A',ch:'Dbmaj9 | Bbm7 | Gbmaj7 | Gbm6 | Fm7 | Bb7b9 | Ebm7 Ab7 | Dbmaj9',
    keys:'Ab5 - F5 - Eb5:3 F5 | Db5:6 . . | F5 - Db5 - Bb4:3 Db5 | Eb5:3 Db5 A4:4 | Ab5 - C6 - Bb5:3 Ab5 | B5:3 Ab5 F5 - D5 - | Gb5:3 F5 Eb5 - C5 - | Db5:6 . .',
    voice:'F4:8 | Ab4:8 | Bb4:8 | A4:8 | C5:8 | Ab4:4 D5:4 | Db5:4 C5:4 | Ab4:6 . .'},
  form:['A','B','A2']});

// The memory of a jar, a hill and a friend. The Hum, plain and whole, on one small music box.
// It asks its question four times and is never answered. (The sixth note belongs to the end of the story.)
defSong('memory',{bpm:66,key:'G',vol:1.45,echo:{t:1,fb:.4,lp:2400},
  tracks:{
    box:{inst:'box',vol:.46,echo:.28,verb:.5},
    low:{inst:'harp',vol:.2,pan:-.25,at:'G3',verb:.45},
    voice:{inst:'hum',vol:.26,pan:.15,verb:.55},
    strings:{inst:'strings',vol:.13,at:'D3',verb:.5},
    bass:{inst:'sub',vol:.3,at:'E2'},
  },
  A:{bars:8,ch:'G | Em7 | Am7 | D7sus4 | G/B | Cmaj7 | Am7 | D7sus4',
    box:'G4:3 D5 E5:4 | B4:3 . . . . . | A4:8 | -:4 . . . . | G4:3 D5 E5:4 | B4 - D5 - G5 - E5 - | A4:3 B4 C5 - E5 - | A4:6 . .',
    low:'.:8 | .:4 G3 B3 D4 E4 | C4 - E4 - G4:4 | . . D4 G4 A4 - . . | .:8 | C4:4 E4:4 | .:8 | D4 G4 A4 D5 - - . .'},
  B:{bars:8,ch:'Em7 | Bm7 | Cmaj7 | G/B | Am7 | B7 | Cmaj7 Cm6 | D7sus4 D7',strings:'x:8',bass:'b:8',low:'x1 x2 x3 x4 x3 x2 x3 x2',
    box:'G5:3 F#5 E5 - B4 - | F#5:3 E5 D5 - A4 - | E5:3 D5 C5 - G4 - | D5:6 . . | C5:3 D5 E5 - A5 - | F#5:3 A5 D#5:4 | G5:3 E5 Eb5 - C5 - | A4:4 F#4 - A4 -'},
  A2:{like:'A',ch:'G | D/F# | Em7 | G/B | Am7 | D7sus4 | Cmaj7 | D7sus4',strings:'x:8',bass:'b:8',low:'x1 x2 x3 x4 x3 x2 x3 x2',
    voice:'G4:8 | D5:8 | E5:8 | B4:8 | A4:8 | -:6 . . | .:8 | .:8',
    box:'.:4 B5 - G5 - | . . F#5 - A5 - . . | .:4 G5 - B5 - | . . D5 - G5 - . . | .:4 E5 - C5 - | . . . . D5 E5 G5 - | G4:3 D5 E5:4 | B4 - . . A4:4'},
  form:['A','B','A2']});

// ═════════════ jingles: Sfx(name), and the music steps back ═════════════
{const kit=(o={})=>Object.assign({lead:{inst:'lead',vol:.42,echo:.15,verb:.2},alto:{inst:'pulse25',vol:.22,pan:.3,verb:.2},bass:{inst:'tri',vol:.42,at:'E2'},bell:{inst:'box',vol:.3,pan:-.2,verb:.4},drums:{kit:1,vol:.4}},o);

defJingle('fanfare',{bpm:150,key:'C',vol:.95,echo:{t:.5,fb:.2},tracks:kit(),
  A:{bars:2,lead:"(G4 C5 E5):2 G5' G5' A5 - B5 - | C6:5 . . .",alto:"(E4 G4 C5):2 E5' E5' F5 - G5 - | G5:5 . . .",bass:"C3:2 C3' C3' F2 - G2 - | C3:5 . . .",bell:'.:8 | C6 E6 G6 C7:2 . . .',drums:{s:'x.xxx.x.x...x...|x...............',C:'................|x...............',k:'x...x...x...x...|x...............'}},form:['A']},{duck:2.4});

// Gotcha for good. (The Hum's first three notes, answered with a grin.)
defJingle('caught',{bpm:138,key:'F',vol:.95,echo:{t:.5,fb:.25},tracks:kit(),
  A:{bars:3,lead:"F4' F4' C5 - D5 - C5 - | F5' F5' G5' A5 - F5 A5 C6 | F6:5 . . .",alto:"A4' A4' A4 - Bb4 - A4 - | C5' C5' D5' F5 - C5 F5 A5 | A5:5 . . .",bass:"F2 - F2 - Bb2 - F2 - | Bb2 - C3 - C3 - C3 - | F2:3 C3 F2 - . .",bell:'.:8 | .:8 | F6 A6 C7 F7:2 . . .',drums:{k:'x...x...x...x...|x...x...x...x...|x...............',s:'....x.......x...|....x...x.x.xxxx|x...............',C:'................|................|x...............',j:'x.x.x.x.x.x.x.x.|%|x...............'}},form:['A']},{duck:4.2,rank:3});

defJingle('levelup',{bpm:160,key:'G',vol:.95,echo:{t:.5,fb:.2},tracks:kit(),
  A:{bars:2,lead:"D5' D5' D5' G5 - F#5 G5 A5 | B5:5 . . .",alto:"B4' B4' B4' D5 - C5 D5 F#5 | G5:5 . . .",bass:"G2 . G2 C3 - D3 - D3 | G2:5 . . .",bell:'.:8 | G5 B5 D6 G6:2 . . .',drums:{k:'x...x.x...x.....|x...............',s:'x.x.x.......xxxx|x...............',C:'................|x...............'}},form:['A']},{duck:2});

// Good as new: up a fifth, a small sigh, and home again.
defJingle('heal',{bpm:126,key:'C',vol:1.05,echo:{t:.75,fb:.3},tracks:kit({lead:{inst:'box',vol:.5,echo:.25,verb:.35},bell:{inst:'bell',vol:.2,verb:.45}}),
  A:{bars:2,lead:'C5 - G5 - F5 A5 - G5 | E5 D5 - B5 C6:2 . .',alto:'E4 - C5 - A4 C5 - C5 | G4 A4 - F5 E5:2 . .',bass:'C3:4 F2:4 | G2:4 C3:2 . .',bell:'.:8 | .:4 G6 C7 - .'},form:['A']},{duck:3.2,rank:1});

// The start of a chapter: a page turns, and the Hum's five notes go by in a hurry.
defJingle('chapter',{bpm:132,key:'C',vol:.95,echo:{t:.75,fb:.3},tracks:kit({harp:{inst:'harp',vol:.34,pan:-.25,step:16,at:'G3',verb:.4,echo:.2},brass:{inst:'brass',vol:.24,pan:-.15,verb:.4},pad:{inst:'strings',vol:.24,at:'E3',verb:.5}}),
  A:{bars:3,ch:'C F | Em7 G | C',lead:"C5 - G5 - A5:4 | E5 - D5:2 G5:2 B5:2 | C6:5 . . .",alto:"G4 - C5 - C5:4 | B4 - B4:2 D5:2 G5:2 | (E5 G5):5 . . .",brass:'.:8 | .:4 [D4 G4 B4]:4 | [E4 G4 C5]:5 . . .',pad:'x:4 x:4 | x:4 x:4 | x:6 . .',harp:'x1 x2 x3 x4 x5 .:3 x1 x2 x3 x4 x5 .:3 | x1 x3 x5 .:5 x1 x2 x3 x4 x5 x6 x7 x8 | x1 x3 x5 x7 x9 .:11',
    bass:'C3:4 F2:4 | E2:4 G2:4 | C3:5 . . .',bell:'.:8 | .:8 | C6 G6 A6 E6 D6 . . .',drums:{k:'x...............|x.......x.......|x...............',s:'................|........x.x.xxxx|x...............',C:'................|................|x...............',j:'x.x.x.x.x.x.x.x.|%|x...............'}},form:['A']},{duck:4.2,rank:4});

// A crest: slow, golden, and everybody stands up. The Hum backwards again, coming home.
defJingle('crest',{bpm:108,key:'D',vol:.95,echo:{t:.75,fb:.3},tracks:kit({brass:{inst:'brass',vol:.3,pan:-.15,verb:.4},choir:{inst:'choir',vol:.26,verb:.5}}),
  A:{bars:4,lead:"(D5 F#5 A5):2 D6 - . (A5 A5) B5 C#6 | E5 - F#5 - B5 - A5 - | D6:7 . | .:8",alto:"(A4 D5 F#5):2 A5 - . (F#5 F#5) G5 A5 | B4 - D5 - G5 - E5 - | F#5:7 . | .:8",brass:"[D4 F#4 A4]:4 .:2 [E4 G4 A4]:2 | [E4 G4 B4]:2 [D4 F#4 B4]:2 [D4 G4 B4]:2 [C#4 E4 A4]:2 | [D4 F#4 A4 D5]:7 . | .:8",
    choir:'.:8 | .:8 | [A4 D5 F#5]:8 | -:3 .:5',bass:'D3:4 .:2 A2:2 | E2:2 B2:2 G2:2 A2:2 | D2:7 . | .:8',bell:'.:8 | .:8 | D6 F#6 A6 D7 A6 F#6 D7 - | -:2 .:6',
    drums:{s:'xxxxx.....x.x.x.|x...x...x...xxxx|x...............|................',C:'x...............|................|x...............|................',z:'x...x.......x...|x...x...x...x...|x...............|................'}},form:['A']},{duck:6.5,rank:4});

// Evolving: everything climbs at once until it bursts open.
defJingle('evolve',{bpm:150,key:'C',vol:.9,echo:{t:.75,fb:.3},tracks:kit({arp:{inst:'pulse12',vol:.17,pan:-.35,step:16,echo:.2,at:'C4'},pad:{inst:'strings',vol:.18,at:'E3',verb:.4}}),
  A:{bars:5,ch:'C | D | E | G7sus4 | C',arp:'x1 x2 x3 x4 x5 x4 x3 x2 x1 x2 x3 x4 x5 x4 x3 x2 *3 | v.8 x1 x2 x3 x4 x2 x3 x4 x5 v1 x3 x4 x5 x6 x4 x5 x6 x7 | x1 x3 x5 x7 .:12',pad:'x:8 *4 | x:6 . .',bass:"b' b' b' b' b' b' b' b' *4 | C2:6 . .",
    lead:'C5:4 G5:4 | A5:4 F#5:4 | G#5:4 B5:4 | C6 - D6 - F6 - D6 - | E6:6 . .',alto:'',bell:'.:8 *4 | C6 E6 G6 C7:3 . .',
    drums:{h:'x.x.x.x.x.x.x.x.*4|................',s:'................*2|x...x...x...x...|x.x.x.x.xxxxxxxx|x...............',C:'................*4|x...............',y:'................*3|x...............|................',K:'................*4|x...............'}},form:['A']},{duck:8,rank:4});

// Colour floods back into the world: the Hum at a run, up through three octaves of bells.
defJingle('bloom',{bpm:138,key:'G',vol:1,echo:{t:.75,fb:.4,lp:4000},tracks:kit({harp:{inst:'harp',vol:.34,pan:-.2,step:16,at:'G3',verb:.4,echo:.25},pad:{inst:'strings',vol:.26,at:'D3',verb:.5},choir:{inst:'choir',vol:.3,verb:.5}}),
  A:{bars:3,ch:'G | C D | G',harp:'x1 x2 x3 x4 x5 x6 x7 x8 x4 x5 x6 x7 x8 x7 x9 x8 | x1 x3 x5 x7 x9 x7 x5 x3 x2 x4 x6 x8 x9 x8 x6 x4 | x1 x3 x5 x7 x9 .:11',pad:'x:8 | x:4 x:4 | x:7 .',lead:'',alto:'',choir:'.:8 | [E4 G4 C5]:4 [F#4 A4 D5]:4 | [G4 B4 D5]:7 .',
    bell:'@16 G5 D6 E6 B5 A5 G5 D6 E6 B5 A5 G6 D7 E7 B6 A6 . | @8 .:8 | G6 B6 D7 G7:3 . .',bass:'G2:8 | C3:4 D3:4 | G2:7 .',drums:{C:'x...............|................|x...............',y:'x...............|................|................',K:'x...............|................|x...............',j:'x.x.x.x.x.x.x.x.|%|x...............'}},form:['A']},{duck:4.5,rank:4});

// The Hum itself: five notes, sung by something very large and very gentle. No sixth.
defJingle('hum',{bpm:96,key:'C',vol:1.1,echo:{t:1,fb:.45,lp:2200},tracks:{voice:{inst:'hum',vol:.42,glide:.12,verb:.6,echo:.3},under:{inst:'choir',vol:.2,verb:.6},glass:{inst:'glass',vol:.2,pan:.3,verb:.6,echo:.4},low:{inst:'sub',vol:.3,verb:.2}},
  A:{bars:3,voice:'C4:2 G4:2 ~A4:4 | E4:2 ~D4:6 | -:4 .:4',under:'[C4 E4 G4]:4 [C4 F4 A4]:4 | [B3 E4 G4]:2 [A3 D4 G4]:6 | -:4 .:4',glass:'.:4 A5:4 | E5 - D5:6 | .:8',low:'C2:4 F2:4 | E2:2 D2:6 | -:4 .:4'},form:['A']},{duck:5,rank:3});
}
