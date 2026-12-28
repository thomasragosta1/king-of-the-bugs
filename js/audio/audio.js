'use strict';
// ─────────────────────────────────────────────────────────────
// audio.js — the sound engine: a small chiptune synth on Web Audio.
//
//   Audio2.music('mosswick',{fade:.35})  the old song goes, a breath, then this one (null = silence, same name =
//                                        nothing happens, {restart:true} = from the top and at once). A song you
//                                        come back to within three minutes carries on from the phrase it was in.
//   Audio2.sfx('coin',{v:1,r:1})         v volume, r pitch/speed, in seconds from now. Unknown names are ignored.
//        {tune:1}                        a note of a tune that a scene plays: never left out, softened or moved
//        {must:1}                        it says something in a game (a bite, a warning): never left out or cut off
//        {duck:0}                        a jingle or note with this lets the song play on
//   Audio2.volumes()                     apply Opts.music / Opts.sfx (also happens by itself within a frame or four)
//   Audio2.beat()                        beats since the current song started, as a float, corrected for speaker
//                                        delay. Never wraps. With the sound off it follows the game's frames.
//   Audio2.song()                        {name,bpm,beats,bars,loopStart,loopBeats} of the current song, or null
//   Audio2.mix('lead',0,.2)              fade one track of the current song (rhythm game, story moments)
//   Audio2.render(name,seconds,{solo})   → Promise<AudioBuffer>, faster than real time. 'sfx:coin' works too.
//   Audio2.measure(name,seconds?)        → Promise<{lufs,peak,seconds,tracks:{name:lufs}}> for balancing a mix
//   Audio2.notes(name)                   the compiled notes and chords, for checking a tune on paper
//
// ── MANNERS ──────────────────────────────────────────────────
// At any moment one tune is in front, and no caller has to think about it.
//   Jingles     (tunes on the effects bus: defJingle(name,def,{duck,rank})) come one at a time. rank: 1 healed, 2 level-up, item,
//               new move (what you get if you say nothing), 3 caught, the Hum, 4 chapter, crest, evolution, bloom. Until its last note
//               has begun only an equal or greater one takes over from it; a lesser one is left out, or waits if that is
//               under .7 seconds away. The song is silent meanwhile and comes back softly, from the bar it was in.
//   Songs       wait for the end of a jingle, and for the old song to be gone. One that is wanted for a moment only (somebody
//               runs through a room) never starts. cut:true starts at once and ends a jingle (battles; a rank 4 that has only just begun is heard first); with waits:true it doesn't
//               (victory lets the level-up finish).
//   Effects     three at most, the newest in front; the oldest fades. The same one again and again gets softer. The song's melody makes room
//               for a loud one, and an effect with a melody moves by a semitone if that puts it into the song's key (not if r is given).
//   Own tunes   defJingle(…,{tune:true,duck:1.3}): single notes that a scene plays (the Hum's five, the frogs). They may overlap, a jingle
//               gives way to them, and the song is silent for `duck` seconds. {band:true}: a minigame's own backing, in time and never cut.
// tools/sound.js plays the worst moments through all this and says whether it holds.
//
// In ?test nothing is played unless Audio2.allowInTest() is called; render() always works.
//
// ── THE HUM ──────────────────────────────────────────────────
// Five notes that hide in every song in the game:   1  5  6  3  2     (in C:  C G A E D)
//   up a fifth, up a step, down a fourth, down a step. In minor: 1 5 b6 b3 2 (in A:  A E F C B).
// It ends on the second note of the scale: a question that never gets its answer. The sixth note, HOME, is only
// for the end of the story. Relatives: upside down 1 4 3 6 7 (C F E A B), backwards 2 3 6 5 1 (comes home).
// Its own harmony is I V vi iii ii, so the roots of a chord progression can hum it as well.
//
// ── WRITING A SONG ───────────────────────────────────────────
// defSong('mosswick',{
//   bpm:112, key:'G',            // 'G', 'Em', or a mode: 'D dorian|lydian|mixolydian|phrygian|harmonic'
//   beats:4, swing:.1,           // beats per bar; swing = how late the off-beat eighths are, in beats (1/6 = triplets)
//   vol:1,                       // overall gain; set it with Audio2.measure so every song lands near -16 LUFS
//   echo:{t:.75,fb:.35,lp:2500}, // delay in beats, feedback, darkness
//   cut:true,                    // starts at once instead of waiting for the old song to fade (battles, jingles)
//   tracks:{ lead:{inst:'pulse25',vol:.5,pan:-.2,echo:.3,verb:.2,chorus:.4}, bass:{inst:'tri',at:'E1',pat:'b . 5 .'}, drums:{kit:1,vol:.5} },
//   A:{ bars:8, ch:'G | D/F# | Em7 | C D', lead:'G4 - B4 - D5 - E5 D5 | …', bass:'b - 5 -', drums:{k:'x.......',h:'x.'} },
//   A2:{ like:'A', lead:'…', inst:{lead:'flute'}, vol:{lead:.8} },      // a section can start from another one
//   form:['A','A2','B','A+2'], loop:1                                    // '+2' = up two semitones; loop = index in form to return to, -1 = play once
// });
// Any capitalised key is a section. Inside it every key is a track name.
// A track's `pat` is what it plays in sections that don't mention it ('' = silent there).
// Other track options: step (16 = parts in sixteenths), gate (0–1 how long notes ring), lp (low-pass Hz), vib, glide (seconds),
// arp (notes of a chord cycle this many times a second, the classic one-voice chip chord).
//
// Parts are steps separated by spaces, eighth notes unless the part starts with @16 (or the track says step:16).
//   C5 F#4 Bb3   notes. Leave the octave out to stay in the last one written
//   C5:3         three steps long        -   hold the last note one more step      .   rest   (-:4 and .:4 work)
//   (A B C)      squeezed into one step;  (A B C):2  a triplet over two steps
//   [C4 E4 G4]   chord                   ~C5  slide in from the note before        /C5  scoop up from just below
//   C5!  C5?     loud, quiet             C5'  short       C5\  falls away          (length first: C5:3!)
//   v.6          volume from here on     |    bar line (checked!)   % the last bar again   … *3 |  that bar three times
// Following the chords (ch: one or more per bar, 'C:3 D:1' gives beats):
//   1 3 5 7 8 10 chord tones, 2 4 6 scale steps between, 5, = an octave down.   b  the bass note (after the / if any)
//   x            the whole chord, voiced close above the track's `at`.          x1 x2 x3 x4  its notes from the bottom up
//   The track's `at` is the lowest pitch its roots may have. Parts shorter than the section repeat.
// Drums: one character per sixteenth, x hit, X accent, o soft, . rest. A number, {g:12}, makes them triplets
// (g:'..x.' is a conga like any other letter). Letters: see DRUMS.
// ─────────────────────────────────────────────────────────────
const Audio2=(function(){
const inTest=/[?&]test/.test(location.search);
const SONGS={},SFX={},compiled={};

// ═════════════ notes, chords, scales ═════════════
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const accidental=s=>[...s||''].reduce((n,c)=>n+(c==='#'?1:-1),0);
const pitch=s=>{const m=/^([A-G])([#b]*)(\d)$/.exec(s);if(!m)throw new Error('bad pitch '+s);return 12*(+m[3]+1)+PC[m[1]]+accidental(m[2]);};
const hz=m=>440*Math.pow(2,(m-69)/12);
const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],phrygian:[0,1,3,5,7,8,10],harmonic:[0,2,3,5,7,8,11]};
/** 'Em' | 'D dorian' → root and pitch classes of the scale */
function parseKey(k){const m=/^([A-G])([#b]*)(m?)\s*(\w*)$/.exec(k||'C');if(!m)throw new Error('bad key '+k);const root=(PC[m[1]]+accidental(m[2])+12)%12;return{root,pcs:(SCALES[m[4]]||SCALES[m[3]?'minor':'major']).map(i=>(root+i)%12)};}
// [root, third, fifth, seventh, ninth]
const CHORDS={'':[0,4,7],m:[0,3,7],5:[0,7,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],mM7:[0,3,7,11],6:[0,4,7,9],m6:[0,3,7,9],9:[0,4,7,10,14],m9:[0,3,7,10,14],maj9:[0,4,7,11,14],
  add9:[0,4,7,null,14],madd9:[0,3,7,null,14],sus4:[0,5,7],sus2:[0,2,7],'7sus4':[0,5,7,10],dim:[0,3,6],dim7:[0,3,6,9],m7b5:[0,3,6,10],aug:[0,4,8],'7b9':[0,4,7,10,13],'7#5':[0,4,8,10]};
function parseChord(s,where){const m=/^([A-G])([#b]*)([^/]*)(?:\/([A-G])([#b]*))?$/.exec(s);if(!m||!CHORDS[m[3]])throw new Error(`${where}: unknown chord "${s}"`);const root=(PC[m[1]]+accidental(m[2])+12)%12;return{name:s,root,iv:CHORDS[m[3]],bass:m[4]?(PC[m[4]]+accidental(m[5])+12)%12:root};}
const lift=(pc,at)=>at+((pc-at)%12+12)%12;             // lowest pitch ≥ at with this pitch class
/** Semitones above the chord's root for "degree" n: 1 3 5 7 are the chord's, 2 4 6 come from the key. */
function degree(ch,key,n){const oct=Math.floor((n-1)/7)*12,iv=ch.iv,fromKey=c=>{const i=c.find(i=>key.pcs.includes((ch.root+i)%12));return i===undefined?c[0]:i;};
  return oct+[0,iv[4]?iv[4]-12:fromKey([2,1]),iv[1],fromKey([5,6]),iv[2],fromKey([9,8]),iv[3]||fromKey([10,11])][(n-1)%7];}
/** A chord's notes stacked close above `at`: neighbouring chords move smoothly without any extra work.
 *  The root of a maj7 or 7b9 stays with the bass, or it would grind against the note next door. */
const voicing=(ch,at)=>[...new Set(ch.iv.filter((i,n)=>i!==null&&(n||(ch.iv[3]!==11&&ch.iv[4]!==13))).map(i=>lift((ch.root+i)%12,at)))].sort((a,b)=>a-b);

// ═════════════ reading parts ═════════════
/** Split at bar lines and unfold % and *3. */
function bars(src){const out=[];for(let b of src.split('|')){b=b.trim();if(!b)continue;let n=1;const m=/^([^]*?)\s*\*(\d+)$/.exec(b);if(m){b=m[1];n=+m[2];}if(b==='%')b=out[out.length-1];while(n--)out.push(b);}return out;}
const TOKEN=/^([~/]?)(?:([A-G])([#b]*)(\d?)|(\d+)(,*)|(x\d?)|(b)|\[([^\]]+)\]|([.-]))(?::([\d.]+))?([!?'\\]*)$/;
/** Text → [{t,d,v,...}] in beats. What a token means in notes is decided later, when the chord is known. */
function readPart(src,step,barLen,where){
  const out=[];let t=0,vel=1,oct=4,last=null;
  const one=(tok,unit)=>{const m=TOKEN.exec(tok);if(!m)throw new Error(`${where}: can't read "${tok}"`);const d=unit*(m[11]?+m[11]:1);
    if(m[10]==='.')last=null;else if(m[10]==='-'){if(last)last.d+=d;}
    else{const e={t,d,v:vel,how:m[1],mark:m[12]};
      if(m[2]){if(m[4])oct=+m[4];e.n=[12*(oct+1)+PC[m[2]]+accidental(m[3])];}else if(m[5]){e.deg=+m[5];e.down=m[6].length*12;}else if(m[7])e.voice=m[7].length>1?+m[7][1]:0;else if(m[8])e.bass=true;
      else e.n=m[9].trim().split(/\s+/).map(p=>pitch(p));
      out.push(e);last=e;}
    t+=d;};
  const weight=tok=>{const m=TOKEN.exec(tok);return m&&m[11]?+m[11]:1;};
  bars(src).forEach((bar,bi)=>{const t0=t,toks=bar.replace(/\(/g,' ( ').replace(/\)(:[\d.]+)?/g,' )$1 ').trim().split(/\s+(?![^[]*\])/);
    for(let i=0;i<toks.length;i++){const tok=toks[i];
      if(tok[0]==='@')step=4/+tok.slice(1);else if(tok[0]==='v')vel=+tok.slice(1);
      else if(tok==='('){let j=i+1;while(j<toks.length&&toks[j][0]!==')')j++;const inner=toks.slice(i+1,j),n=toks[j]&&toks[j][1]===':'?+toks[j].slice(2):1,sum=inner.reduce((s,q)=>s+weight(q),0);inner.forEach(q=>one(q,step*n/sum));i=j;}
      else one(tok,step);}
    const len=(t-t0)/barLen;if(Math.abs(len-Math.round(len))>1e-4||len<.5)throw new Error(`${where}, bar ${bi+1}: ${+(t-t0).toFixed(3)} beats instead of ${barLen} in "${bar}"`);});
  return{ev:out,len:t};}
/** {k:'x...x...',h:'x.'} → hits. Every line repeats on its own. */
function readDrums(lanes,total,barLen,where){const grid=typeof lanes.g==='number'?lanes.g:0,step=4/(grid||16),out=[];for(const k in lanes){if(k==='g'&&grid)continue;if(!DRUMS[k])throw new Error(`${where}: no drum "${k}"`);const s=bars(lanes[k]).join('').replace(/\s/g,'');if(s.length*step>barLen&&s.length*step%barLen)throw new Error(`${where}.${k}: ${s.length} characters don't fill whole bars`);for(let i=0;i*step<total-1e-6;i++){const c=s[i%s.length];if('xXo'.includes(c))out.push({t:i*step,d:step,drum:k,v:c==='X'?1.25:c==='o'?.45:1});}}return out;}

/** Song text → flat, sorted list of notes with times in beats. Done once, when the song is first needed. */
function compile(name){
  if(compiled[name])return compiled[name];const s=SONGS[name],bar=s.beats||4,key=parseKey(s.key),swing=s.swing||0,secs={};
  // Swing bends time inside every beat: the first half gets longer, the second shorter.
  const bend=t=>{if(!swing)return t;const b=Math.floor(t+1e-6),p=t-b;return b+(p<.5?p*(.5+swing)*2:.5+swing+(p-.5)*(.5-swing)*2);};
  const inherit=id=>{const d=s[id];if(!d)throw new Error(`${name}: no section ${id}`);return d.like?Object.assign({},inherit(d.like),d):d;};
  const section=id=>{if(secs[id])return secs[id];const d=inherit(id),total=d.bars*bar,at=`${name}.${id}`;
    const ch=[];if(d.ch){let t=0;const list=bars(d.ch);for(let i=0;t<total-1e-6;i++){const c=list[i%list.length].split(/\s+/);for(const one of c){const[n,b]=one.split(':');const len=b?+b:bar/c.length;ch.push(Object.assign({t,d:len},parseChord(n,at)));t+=len;}}}
    const chordAt=t=>{for(let i=ch.length-1;i>=0;i--)if(ch[i].t<=t+1e-6)return ch[i];throw new Error(`${at}: this part follows the chords, but there are none`);};
    const ev=[];
    for(const tr in s.tracks){const T=s.tracks[tr],part=d[tr]!==undefined?d[tr]:T.pat;if(!part)continue;const where=`${at}.${tr}`,inst=d.inst&&d.inst[tr],vol=d.vol&&d.vol[tr]!==undefined?d.vol[tr]:1;
      if(T.kit){for(const e of readDrums(part,total,bar,where))ev.push(Object.assign(e,{tr,v:e.v*vol}));continue;}
      const p=readPart(part,4/(T.step||8),bar,where),low=pitch(T.at||'C4');let prev=null;
      const add=(e,t,d)=>{let n=e.n;
        if(!n){const c=chordAt(t);
          if(e.bass)n=[lift(c.bass,low)];else if(e.deg)n=[lift(c.root,low)+degree(c,key,e.deg)-e.down];else{const v=voicing(c,low);n=e.voice?[v[(e.voice-1)%v.length]+12*Math.floor((e.voice-1)/v.length)]:v;}
          if(e.bass||e.voice===0){const next=ch.find(q=>q.t>t+1e-6&&q.t<t+d-.2);if(next){add(e,next.t,t+d-next.t);d=next.t-t;}}}       // a held chord moves on when the harmony does
        const m=e.mark;ev.push({t,d:d*(m.includes("'")?.45:1),tr,n,inst,v:e.v*vol*(m.includes('!')?1.3:m.includes('?')?.55:1),from:e.how==='~'&&prev!==null?prev:e.how==='/'?n[0]-1:undefined,fall:m.includes('\\')});prev=n[n.length-1];};
      for(let off=0;off<total-1e-6;off+=p.len)for(const e of p.ev)if(e.t+off<total-1e-6)add(e,e.t+off,Math.min(e.d,total-e.t-off));}
    return secs[id]={len:total,ev,ch};};
  const ev=[],marks=[],ups=[],chords=[];let t0=0;
  for(const f of s.form){const[,id,up]=/^(\w+)([+-]\d+)?$/.exec(f),sec=section(id),shift=+up||0;marks.push(t0);ups.push(shift);
    for(const e of sec.ev){const a=bend(t0+e.t),b=bend(t0+e.t+e.d);ev.push(Object.assign({},e,{t:a,d:b-a,n:e.n&&e.n.map(n=>n+shift),from:e.from===undefined?undefined:e.from+shift}));}
    for(const c of sec.ch)chords.push({name:c.name,t:c.t+t0,d:c.d,root:(c.root+shift+12)%12,iv:c.iv});t0+=sec.len;}
  ev.sort((a,b)=>a.t-b.t);const loop=s.loop===undefined?0:s.loop;
  return compiled[name]={name,ev,marks,ups,chords,len:t0,loopFrom:loop<0?null:marks[loop],bar,spb:60/s.bpm};}
const secondsOf=name=>{const c=compile(name);return c.len*c.spb;};
/** A jingle's two moments, in seconds: `said`, when its last note begins and everybody has understood it, and `end`, when that note is over. */
function shape(name){const c=compile(name);if(!c.shape){const n=c.ev.filter(e=>e.n),end=Math.max(0,...n.map(e=>e.t+e.d))*c.spb;c.shape={said:Math.min(end,...n.filter(e=>(e.t+e.d)*c.spb>end-.4).map(e=>e.t*c.spb)),end};}return c.shape;}

// ═════════════ instruments ═════════════
// Each wave is a list of harmonics; every one is scaled to the same loudness, so a track's vol means the same whatever it plays.
const HARM=48,series=f=>Array.from({length:HARM},(_,i)=>f(i+1)),soften=n=>1/(1+Math.pow(n/22,2)),pulse=d=>series(n=>Math.sin(Math.PI*n*d)/n*soften(n));
const WAVES={
  p12:pulse(.125),p25:pulse(.25),p50:pulse(.5),saw:series(n=>soften(n)/n),sine:[1],
  tri:(()=>{// the NES triangle: 32 steps of 4 bits, with the little buzz those steps give it
    const S=512,v=Array.from({length:S},(_,i)=>{const p=Math.floor(i*32/S);return(p<16?15-p:p-16)/7.5-1;});return series(n=>v.reduce((a,y,i)=>a+y*Math.cos(2*Math.PI*n*i/S),0));})(),
  soft:[1,.34,.22,.1,.06,.03],flute:[1,.22,.1,.03],reed:[1,.55,.62,.4,.42,.28,.24,.16,.12,.08,.06],brass:[1,.85,.75,.6,.46,.34,.24,.17,.12,.08,.05,.03],
  organ:[1,.7,.45,.4,0,.22,0,.3,0,0,0,.08],hum:[1,.62,.2,.06,.09,.05,.02],ooh:[1,.3,.06,.1,.03],string:series(n=>(n%2?1:.8)/Math.pow(n,1.25)*soften(n)),
  broken:series(n=>(hash2(n,7)-.4)/Math.sqrt(n)*soften(n)),
};
// a d s r: attack, decay, sustain level, release (seconds). vib:[Hz,cents,delay]. fat: a second oscillator this many cents away.
// lp:[from,to,seconds] a filter that moves, in multiples of the note's own frequency. over:[[ratio,level,decay],…] sine partials for bells.
const INST={
  pulse12:{w:'p12',a:.004,d:.35,s:.6,r:.05,vib:[5.5,14,.22]},pulse25:{w:'p25',a:.004,d:.35,s:.62,r:.05,vib:[5.5,14,.22]},pulse50:{w:'p50',a:.006,d:.4,s:.65,r:.06,vib:[5.2,12,.25]},
  lead:{w:'p25',a:.006,d:.4,s:.72,r:.07,fat:9,vib:[5.6,18,.2]},saw:{w:'saw',a:.008,d:.3,s:.7,r:.08,fat:12,lp:[9,5,.25],vib:[5.4,14,.25]},
  tri:{w:'tri',a:.003,d:.6,s:.85,r:.04},sub:{w:'sine',a:.01,d:.5,s:.85,r:.08},bass:{w:'p25',a:.003,d:.25,s:.55,r:.04,lp:[14,4,.12]},pick:{w:'saw',a:.002,d:.32,s:.2,r:.05,lp:[16,3,.1]},
  soft:{w:'soft',a:.015,d:.5,s:.75,r:.1,vib:[4.8,12,.3]},flute:{w:'flute',a:.03,d:.4,s:.85,r:.1,vib:[5,16,.25],breath:.05},whistle:{w:'sine',a:.03,d:.4,s:.9,r:.09,vib:[5.6,24,.2],breath:.04},
  reed:{w:'reed',a:.025,d:.3,s:.8,r:.07,fat:14},organ:{w:'organ',a:.008,d:.3,s:.8,r:.06},brass:{w:'brass',a:.03,d:.3,s:.75,r:.08,fat:7,lp:[4,9,.09],vib:[5.2,10,.3]},
  strings:{w:'string',a:.09,d:.6,s:.85,r:.22,fat:11,vib:[5,8,.3]},pad:{w:'string',a:.35,d:1,s:.85,r:.7,fat:14,lp:[4,3,1]},choir:{w:'ooh',a:.18,d:.8,s:.85,r:.5,fat:12,vib:[4.6,12,.4]},hum:{w:'hum',a:.09,d:.6,s:.85,r:.3,fat:6,vib:[4.8,16,.35]},
  pluck:{w:'p25',a:.002,d:.22,s:0,r:.1},pizz:{w:'soft',a:.002,d:.24,s:0,r:.08},harp:{w:'soft',a:.002,d:1.1,s:0,r:.5},guitar:{w:'saw',a:.002,d:.9,s:0,r:.15,lp:[10,2,.3]},
  marimba:{w:'sine',a:.002,d:.4,s:0,r:.2,over:[[4,.28,.09],[9.9,.08,.04]]},box:{w:'sine',a:.001,d:1.3,s:0,r:.9,over:[[3,.22,.5],[6.1,.12,.16]]},bell:{w:'sine',a:.001,d:2,s:0,r:1.4,over:[[2.76,.36,.8],[5.4,.2,.3],[2,.16,1.4]]},glass:{w:'sine',a:.03,d:2.6,s:0,r:1.6,over:[[2.01,.2,1.6],[3.98,.1,.8]]},
  drone:{w:'string',a:1.6,d:3,s:.9,r:2.5,fat:17,lp:[3,2,4]},broken:{w:'broken',a:.05,d:1.2,s:.35,r:.9,fat:23,lp:[6,2,1.2],vib:[.7,40,.1]},
};

// Drum sounds are worked out sample by sample once, then replayed. f(t,n): t seconds, n fresh noise −1…1. hp: thin it out.
const TAU=Math.PI*2,fall=(t,d)=>Math.exp(-t/d);
const DRUMS={
  k:{len:.28,f:(t,n)=>Math.sin(TAU*(48*t+9*(1-fall(t,.03))))*fall(t,.09)*1.1+n*fall(t,.004)*.4},          // kick
  K:{len:.5,f:(t,n)=>Math.tanh(1.6*Math.sin(TAU*(40*t+13*(1-fall(t,.04))))*fall(t,.17))+n*fall(t,.008)*.4},  // big kick
  s:{len:.24,f:(t,n)=>n*fall(t,.055)*.75+Math.sin(TAU*(185*t+3*(1-fall(t,.02))))*fall(t,.05)*.6},           // snare
  S:{len:.4,f:(t,n)=>n*(fall(t,.09)*.7+fall(t,.012)*.4)+Math.sin(TAU*(165*t+4*(1-fall(t,.03))))*fall(t,.07)*.7},// big snare
  c:{len:.25,f:(t,n)=>n*(t<.032?fall(t%.011,.004):fall(t-.032,.05))*.8,hp:.5},                               // clap
  h:{len:.06,f:(t,n)=>n*fall(t,.014)*.5,hp:.9},H:{len:.32,f:(t,n)=>n*fall(t,.09)*.5,hp:.9},                  // hat, open hat
  a:{len:.1,f:(t,n)=>n*Math.min(1,t/.025)*fall(Math.max(0,t-.025),.02)*.5,hp:.8},                            // shaker
  j:{len:.22,f:(t,n)=>(n*.6+Math.sin(TAU*7300*t)*.25+Math.sin(TAU*9100*t)*.2)*fall(t,.045)*.6,hp:.8},        // tambourine
  b:{len:.3,f:(t,n)=>n*Math.min(1,t/.05)*fall(Math.max(0,t-.05),.06)*.45,hp:.3},                             // brush
  r:{len:.5,f:(t,n)=>(Math.sin(TAU*5170*t)*.3+Math.sin(TAU*7430*t)*.25+n*.3)*fall(t,.12)*.45,hp:.8},         // ride
  C:{len:1.6,f:(t,n)=>(n*.8+Math.sin(TAU*4310*t)*.12)*fall(t,.42)*.6,hp:.7},                                 // crash
  i:{len:.06,f:(t,n)=>(Math.sin(TAU*1720*t)*.7+Math.sin(TAU*2600*t)*.3+n*.2)*fall(t,.009)},                  // rim
  w:{len:.12,f:t=>Math.sin(TAU*1050*t)*fall(t,.022)},W:{len:.14,f:t=>Math.sin(TAU*780*t)*fall(t,.026)},      // woodblocks
  t:{len:.34,f:(t,n)=>Math.sin(TAU*(180*t+4*(1-fall(t,.05))))*fall(t,.1)+n*fall(t,.01)*.15},                 // toms, high to low
  m:{len:.4,f:(t,n)=>Math.sin(TAU*(125*t+4*(1-fall(t,.05))))*fall(t,.12)+n*fall(t,.01)*.15},
  l:{len:.5,f:(t,n)=>Math.sin(TAU*(84*t+4*(1-fall(t,.06))))*fall(t,.15)+n*fall(t,.01)*.15},
  g:{len:.2,f:t=>Math.sin(TAU*(330*t+1.2*(1-fall(t,.02))))*fall(t,.05)},G:{len:.3,f:t=>Math.sin(TAU*(215*t+1.5*(1-fall(t,.03))))*fall(t,.08)}, // congas
  z:{len:1.1,f:(t,n)=>(Math.sin(TAU*(73*t+1.5*(1-fall(t,.05))))+Math.sin(TAU*110*t)*.35)*fall(t,.32)+n*fall(t,.01)*.2},                        // timpani
  y:{len:1.2,f:(t,n)=>n*Math.pow(t/1.2,2.5)*.6,hp:.7},                                                       // swell into the next bar
};
function drumSamples(d,sr){const out=new Float32Array(Math.ceil(d.len*sr)),rand=seeded(77),tail=out.length-sr*.006;let prev=0,hp=0;for(let i=0;i<out.length;i++){let v=d.f(i/sr,rand()*2-1);if(d.hp){hp=d.hp*(hp+v-prev);prev=v;v=hp;}out[i]=v*(i>tail?(out.length-i)/(sr*.006):1);}return out;}

// ═════════════ sound effects ═════════════
// A sound is a list of layers mixed into one buffer the first time it is needed. A layer:
//   w  sine tri sq p25 p12 saw noise     f  Hz, or [from,to] sliding     n:'C5 E5 G5' + st (seconds apart) for little tunes
//   at start · a attack · h hold · d decay (seconds) · v level · vib:[Hz,semitones] · trem:[Hz,depth]
//   lp / hp / bp: filter Hz, or [from,to]    bits: crunch
// snd(level,...layers) builds one. ducked(seconds,sound) also makes the music step back that long.
const snd=(v,...l)=>({v,l}),ducked=(sec,s)=>Object.assign(s,{duck:sec});
const WF={sine:p=>Math.sin(TAU*p),tri:p=>4*Math.abs(p-.5)-1,sq:p=>p<.5?1:-1,p25:p=>p<.25?1.2:-.4,p12:p=>p<.125?1.4:-.2,saw:p=>1-2*p};
const EDGE={sq:[0,.5],p25:[0,.25],p12:[0,.125],saw:[0]};   // where a wave jumps, so the jump can be smoothed (no digital whistle)
function layerSamples(L,out,sr){
  const at=L.at||0,a=L.a||.002,h=L.h||0,d=L.d||.1,v=L.v===undefined?1:L.v,len=a+h+d,i0=Math.floor(at*sr),N=Math.floor(len*sr),two=x=>Array.isArray(x)?x:[x,x];
  const[f0,f1]=two(L.f||440),wave=WF[L.w],edges=EDGE[L.w],jump=(L.w==='p25'||L.w==='p12'?1.6:2)/2,kind=L.lp?'lp':L.bp?'bp':L.hp?'hp':null,cut=kind&&two(L[kind]),rand=seeded(i0+N+Math.floor(f0));let ph=0,lo=0,band=0;
  for(let i=0;i<N;i++){const t=i/sr,k=t/len;let y;
    if(wave){let f=f0*Math.pow(f1/f0,k);if(L.vib)f*=Math.pow(2,Math.sin(TAU*L.vib[0]*t)*L.vib[1]/12);const dt=f/sr;ph+=dt;ph-=Math.floor(ph);y=wave(ph);
      if(edges)for(let n=0;n<edges.length;n++){let x=ph-edges[n];x-=Math.floor(x);const up=n?-jump:jump;if(x<dt){x/=dt;y+=up*(x+x-x*x-1);}else if(x>1-dt){x=(x-1)/dt;y+=up*(x*x+x+x+1);}}}
    else y=rand()*2-1;
    if(kind){const g=2*Math.sin(Math.PI*Math.min(.16,cut[0]*Math.pow(cut[1]/cut[0],k)/sr));lo+=g*band;const hi=y-lo-.9*band;band+=g*hi;y=kind==='lp'?lo:kind==='bp'?band:hi;}
    if(L.bits)y=Math.round(y*L.bits)/L.bits;
    let g=t<a?t/a:t<a+h?1:Math.pow(1-(t-a-h)/d,2.2);if(L.trem)g*=1-L.trem[1]*(.5+.5*Math.sin(TAU*L.trem[0]*t));
    out[i0+i]+=y*g*v;}}
/** One effect, a layer at a time: the longest one takes a phone several pictures. */
function* sfxLayers(def,sr){const layers=[];for(const L of def.l){if(L.n)L.n.split(/\s+/).forEach((p,i)=>{if(p!=='.')layers.push(Object.assign({},L,{at:(L.at||0)+i*L.st,f:hz(pitch(p))}));});else layers.push(L);}
  const len=Math.max(...layers.map(L=>(L.at||0)+(L.a||.002)+(L.h||0)+(L.d||.1)))+.01,out=new Float32Array(Math.ceil(len*sr));for(const L of layers){layerSamples(L,out,sr);yield;}
  let pk=0;for(const y of out)pk=Math.max(pk,Math.abs(y));for(let i=0;i<out.length;i++)out[i]/=pk||1;return out;}
const kWeight=x=>{const biquad=(x,b,a)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=b[0]*x[i]+b[1]*x1+b[2]*x2-a[0]*y1-a[1]*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v;}return y;};
  return biquad(biquad(x,[1.53512485958697,-2.69169618940638,1.19839281085285],[-1.69065929318241,.73248077421585]),[1,-2,1],[-1.99004745483398,.99007225036621]);};
/** Loudness (LUFS) of the loudest tenth of a second. */
function loudest(y,sr){const k=kWeight(y),W=Math.floor(sr*.02);let top=0,sum=0;const q=[];for(let i=0;i<k.length;i+=W){let e=0;for(let j=i;j<i+W&&j<k.length;j++)e+=k[j]*k[j];q.push(e);sum+=e;if(q.length>5)sum-=q.shift();top=Math.max(top,sum);}return-.691+10*Math.log10(2*top/(W*5)+1e-12);}
function sfxSamples(def,sr){const g=sfxLayers(def,sr);let q;do q=g.next();while(!q.done);return q.value;}

Object.assign(SFX,{
  // ── menus and talking ──
  tick:snd(.22,{w:'p25',f:1320,d:.03}),
  select:snd(.34,{w:'p25',n:'E5 B5',st:.05,d:.1}),
  back:snd(.3,{w:'p25',n:'B4 E4',st:.05,d:.09}),
  open:snd(.32,{w:'tri',n:'G4 C5 G5',st:.035,d:.12},{w:'noise',bp:[900,3600],d:.1,v:.25}),
  close:snd(.3,{w:'tri',n:'G5 C5 G4',st:.035,d:.1}),
  deny:snd(.36,{w:'sq',f:165,h:.05,d:.05},{w:'sq',f:147,at:.12,h:.08,d:.08}),
  blip:snd(.2,{w:'p25',f:[470,430],h:.012,d:.035}),
  next:snd(.26,{w:'tri',f:[760,1080],d:.07}),
  pop:snd(.4,{w:'sine',f:[380,1150],d:.07}),
  type:snd(.24,{w:'noise',bp:2600,d:.02},{w:'sq',f:190,d:.015,v:.4}),
  save:snd(.36,{w:'tri',n:'C5 G5 C6 E6',st:.07,d:.25},{w:'sine',n:'C6 G6',at:.14,st:.09,d:.3,v:.35}),
  count:snd(.4,{w:'sq',f:660,h:.05,d:.08}),go:snd(.42,{w:'p25',f:1320,h:.18,d:.22},{w:'p25',f:990,h:.18,d:.22,v:.6}),
  win:snd(.42,{w:'p25',n:'G4 C5 E5 G5 . E5 G5',st:.075,d:.24},{w:'tri',n:'C4 . G4 . . C5 .',st:.075,d:.3,v:.8}),
  lose:snd(.4,{w:'p25',n:'E5 D#5 D5 C#5',st:.15,d:.24,vib:[7,.3]},{w:'tri',n:'C4 B3 A#3 A3',st:.15,d:.24}),
  star:snd(.32,{w:'sine',n:'E6 B6 E7',st:.045,d:.3},{w:'p12',n:'E6 B6 E7',st:.045,d:.06,v:.3}),
  // ── walking about ──
  bump:snd(.38,{w:'sq',f:[130,85],d:.07},{w:'noise',lp:700,d:.04,v:.5}),
  hop:snd(.3,{w:'p25',f:[260,620],d:.13}),land:snd(.3,{w:'noise',lp:[900,200],d:.09},{w:'sine',f:[120,60],d:.08}),
  step:snd(.14,{w:'noise',lp:[1400,500],d:.045}),
  grass:snd(.2,{w:'noise',bp:[3200,5200],a:.02,d:.09},{w:'noise',bp:[5200,3000],at:.05,a:.02,d:.08,v:.7}),
  splash:snd(.44,{w:'noise',bp:[700,2600],a:.01,d:.28},{w:'sine',f:[300,900],at:.05,d:.08,v:.4},{w:'sine',f:[420,1200],at:.13,d:.07,v:.3},{w:'sine',f:[350,1000],at:.2,d:.07,v:.2}),
  door:snd(.42,{w:'noise',lp:[500,1400],a:.03,d:.13,v:.7},{w:'sq',f:[95,150],h:.03,d:.1,v:.5},{w:'noise',lp:600,at:.17,d:.07}),
  squeak:snd(.42,{w:'p12',f:[900,1500],a:.03,h:.05,d:.12,vib:[31,.9]},{w:'p12',f:[1450,800],at:.2,a:.02,d:.14,vib:[27,.8],v:.8}),
  dig:snd(.42,{w:'noise',bp:[1700,600],d:.1},{w:'noise',bp:[2100,700],at:.13,d:.1},{w:'sine',f:[150,70],at:.02,d:.09,v:.6},{w:'sine',f:[150,70],at:.15,d:.09,v:.6}),
  roll:snd(.26,{w:'noise',lp:480,a:.05,h:.18,d:.15,trem:[17,.8]}),
  bounce:snd(.4,{w:'sine',f:[190,520],d:.16,vib:[22,1]}),
  drop:snd(.36,{w:'sine',f:[1500,320],d:.26}),drip:snd(.26,{w:'sine',f:[900,1900],d:.05},{w:'sine',f:[1300,2300],at:.09,d:.04,v:.4}),
  crunch:snd(.4,{w:'noise',bp:2300,d:.045,bits:3},{w:'noise',bp:1700,at:.07,d:.05,bits:3},{w:'noise',bp:2100,at:.14,d:.06,bits:3}),
  eat:snd(.36,{w:'noise',bp:1500,d:.05,bits:4},{w:'noise',bp:1200,at:.12,d:.05,bits:4},{w:'sine',f:[200,420],at:.24,d:.09}),
  // ── getting things ──
  coin:snd(.32,{w:'p25',f:hz(83),h:.055,d:.03},{w:'p25',f:hz(88),at:.075,h:.03,d:.3}),
  item:ducked(.7,snd(.42,{w:'p25',n:'G4 C5 E5 G5 C6',st:.07,d:.28},{w:'tri',n:'C4 . E4 . G4',st:.07,d:.3,v:.9},{w:'sine',n:'G6 C7',at:.28,st:.06,d:.4,v:.25})),
  quest:ducked(.5,snd(.36,{w:'tri',n:'D5 A5 B5',st:.09,d:.32},{w:'p12',n:'D5 A5 B5',st:.09,d:.1,v:.3},{w:'sine',n:'D6 A6 B6',at:.09,st:.09,d:.4,v:.25})),
  xp:snd(.16,{w:'p25',f:[520,860],d:.05}),
  gotcha:snd(.44,{w:'p25',n:'C5 F5 A5',st:.045,d:.15},{w:'noise',hp:3000,d:.06,v:.4}),
  net:snd(.42,{w:'noise',bp:[500,3800],a:.05,d:.16},{w:'noise',lp:500,at:.2,d:.07}),
  swing:snd(.36,{w:'noise',bp:[700,3600],a:.06,d:.11}),
  wobble:snd(.42,{w:'sine',f:[230,340],d:.1},{w:'noise',bp:1400,d:.035,v:.4},{w:'sine',f:[330,220],at:.12,d:.11}),
  escape:snd(.42,{w:'noise',bp:[900,4200],d:.16},{w:'p25',f:[500,1400],at:.03,d:.16,v:.6}),
  // ── feelings ──
  emote:snd(.4,{w:'p25',n:'B5 F#6',st:.055,d:.14}),
  spot:snd(.5,{w:'p25',f:[620,1400],h:.05,d:.12},{w:'p25',f:[930,2100],h:.05,d:.12,v:.5},{w:'noise',hp:4000,d:.05,v:.3}),
  heart:snd(.38,{w:'sine',n:'G5 E6',st:.09,d:.26,vib:[6,.2]}),snore:snd(.36,{w:'saw',f:[68,92],a:.25,h:.15,d:.3,lp:[300,700]},{w:'sine',f:[900,520],at:.85,a:.1,d:.35,v:.25}),
  heartbeat:snd(.6,{w:'sine',f:[80,42],d:.13},{w:'sine',f:[66,38],at:.2,d:.15,v:.7}),
  // ── battle ──
  hit:snd(.55,{w:'noise',lp:[4200,500],d:.12},{w:'sq',f:[210,70],d:.09,v:.6}),
  crit:snd(.62,{w:'noise',lp:[7000,400],d:.22},{w:'sq',f:[320,50],d:.16,v:.7},{w:'p12',f:[2400,900],d:.1,v:.4}),
  weak:snd(.36,{w:'noise',lp:[1500,400],d:.07},{w:'sine',f:[180,120],d:.08,v:.7}),
  super:snd(.6,{w:'noise',lp:[8000,300],d:.3},{w:'saw',f:[240,45],d:.25,v:.7},{w:'p25',n:'E5 B5',at:.04,st:.05,d:.13,v:.4}),
  faint:snd(.5,{w:'p25',f:[620,70],h:.05,d:.5,vib:[13,.6]},{w:'noise',lp:[900,150],at:.42,d:.16,v:.6}),
  burst:ducked(.8,snd(.66,{w:'saw',f:[70,640],a:.25,d:.25,v:.6},{w:'p25',f:[140,1280],a:.25,d:.22,v:.4},{w:'noise',lp:[600,9000],a:.3,d:.12,v:.5},{w:'noise',lp:[9000,200],at:.45,d:.6},{w:'sine',f:[150,32],at:.45,d:.5,v:1.1})),
  timing_good:snd(.36,{w:'p25',f:hz(84),h:.02,d:.1},{w:'noise',hp:5000,d:.03,v:.3}),
  timing_perfect:snd(.42,{w:'p25',n:'G6 C7',st:.04,d:.22},{w:'sine',n:'G5 C6',st:.04,d:.3,v:.7},{w:'noise',hp:6000,d:.08,v:.25}),
  guard:snd(.46,{w:'sq',f:[520,470],d:.08},{w:'p12',f:1570,d:.16,v:.5},{w:'noise',bp:3000,d:.05,v:.6}),
  buff:snd(.36,{w:'p25',n:'C5 E5 G5 C6',st:.045,d:.11},{w:'tri',f:[260,1040],d:.26,v:.5}),
  debuff:snd(.36,{w:'p25',n:'C5 A4 F4 D4',st:.055,d:.11},{w:'tri',f:[620,150],d:.28,v:.5}),
  poison:snd(.36,{w:'sq',f:[300,240],d:.09,vib:[30,1.2],lp:1800},{w:'sine',f:[260,640],at:.09,d:.07},{w:'sine',f:[220,560],at:.18,d:.08}),
  sleep:snd(.34,{w:'sine',n:'G5 E5 C5',st:.16,a:.03,d:.34,vib:[4,.25]}),
  bite:snd(.52,{w:'noise',bp:[3500,1600],d:.04},{w:'sq',f:[420,160],d:.05},{w:'noise',bp:[2600,900],at:.075,d:.07},{w:'sq',f:[260,80],at:.075,d:.08}),
  slash:snd(.46,{w:'noise',bp:[6500,1500],d:.13},{w:'p12',f:[2600,600],d:.09,v:.35}),
  horn:snd(.55,{w:'saw',f:[110,420],a:.07,d:.07,v:.5},{w:'noise',lp:[5000,400],at:.12,d:.15},{w:'sq',f:[190,60],at:.12,d:.14,v:.7}),
  slam:snd(.66,{w:'sine',f:[140,34],d:.32},{w:'noise',lp:[2600,150],d:.24,v:.8}),
  sting:snd(.42,{w:'p12',f:[1500,3400],d:.05},{w:'p12',f:[3200,700],at:.05,d:.1},{w:'noise',hp:5000,at:.05,d:.04,v:.4}),
  spray:snd(.36,{w:'noise',hp:[3500,6500],a:.04,h:.15,d:.2}),
  web:snd(.4,{w:'noise',bp:[4000,900],a:.02,d:.17},{w:'sine',f:[1200,260],d:.16,v:.5,vib:[24,1]},{w:'noise',lp:700,at:.17,d:.07}),
  gust:snd(.42,{w:'noise',bp:[500,1900],a:.22,h:.1,d:.36,trem:[7,.4]}),
  whoosh:snd(.42,{w:'noise',bp:[400,2800],a:.13,d:.26}),
  spores:snd(.3,{w:'noise',hp:3800,a:.1,d:.3,v:.5},{w:'sine',n:'E6 C6 G5 D6 A5',st:.06,d:.12,v:.5}),
  bubble:snd(.36,{w:'sine',f:[320,820],d:.07},{w:'sine',f:[430,1080],at:.08,d:.06},{w:'sine',f:[360,940],at:.15,d:.07},{w:'sine',f:[520,1400],at:.23,d:.06}),
  beam:snd(.44,{w:'saw',f:[880,700],h:.32,d:.16,vib:[38,.6],v:.6},{w:'p25',f:[1760,1400],h:.32,d:.14,vib:[31,.6],v:.4},{w:'noise',hp:5000,h:.3,d:.12,v:.15}),
  laser:snd(.4,{w:'p25',f:[2600,180],d:.21},{w:'sq',f:[1300,90],d:.18,v:.4}),
  orbit:snd(.36,{w:'tri',f:[420,840],h:.3,d:.25,vib:[9,3]}),
  quake:snd(.62,{w:'noise',lp:[260,120],a:.05,h:.3,d:.45,trem:[15,.6]},{w:'sine',f:[58,36],h:.3,d:.4,trem:[11,.5]}),
  rumble:snd(.5,{w:'noise',lp:180,a:.2,h:.5,d:.6,trem:[9,.4]},{w:'sine',f:[46,38],a:.2,h:.5,d:.5,v:.7}),
  roar:snd(.55,{w:'saw',f:[190,75],a:.05,h:.15,d:.45,vib:[27,2.4],lp:[1900,500]},{w:'noise',bp:[900,350],a:.05,h:.15,d:.4,v:.6}),
  buzz:snd(.36,{w:'saw',f:[210,235],a:.03,h:.25,d:.14,vib:[24,1.6],lp:2600},{w:'saw',f:[213,239],a:.03,h:.25,d:.14,vib:[19,1.6],lp:2600}),
  chirp:snd(.3,{w:'p12',f:4300,h:.012,d:.02},{w:'p12',f:4300,at:.045,h:.012,d:.02},{w:'p12',f:4400,at:.09,h:.015,d:.03}),
  light:snd(.36,{w:'sine',n:'C6 E6 G6 B6 E7',st:.04,d:.32},{w:'noise',hp:7000,a:.1,d:.3,v:.12}),
  shield:snd(.38,{w:'tri',f:[300,900],a:.06,d:.3},{w:'sine',n:'A5 E6',at:.08,st:.07,d:.34,v:.6}),
  drain:snd(.4,{w:'sine',f:[900,200],h:.1,d:.35,vib:[14,2]},{w:'noise',bp:[1800,500],a:.1,d:.3,v:.35}),
  swarm:snd(.4,{w:'saw',f:[320,520],a:.08,h:.2,d:.2,vib:[31,2.5],lp:3500},{w:'saw',f:[260,410],at:.05,a:.08,h:.2,d:.2,vib:[23,2.5],lp:3000}),
  dash:snd(.4,{w:'noise',bp:[900,5200],d:.14},{w:'p25',f:[300,1300],d:.11,v:.35}),
  meteor:snd(.6,{w:'sine',f:[2100,240],d:.5,v:.5},{w:'noise',bp:[4000,700],a:.2,d:.3,v:.4},{w:'noise',lp:[5000,120],at:.48,d:.5},{w:'sine',f:[130,30],at:.48,d:.45}),
  blackhole:snd(.55,{w:'saw',f:[520,38],h:.1,d:.75,vib:[6,1.5],lp:[2600,200]},{w:'noise',bp:[3000,120],a:.35,d:.5,v:.6}),
  song:snd(.38,{w:'tri',n:'A5 E6 F6 C6 B5',st:.085,d:.22,vib:[6,.3]},{w:'p12',n:'A5 E6 F6 C6 B5',st:.085,d:.1,v:.25}),
  hail:snd(.4,...[0,.05,.09,.15,.2,.27].map((at,i)=>({w:'p12',f:[2900+i*170,1500],at,d:.05,v:.7})),{w:'noise',hp:5000,d:.35,v:.25}),
  boost:snd(.38,{w:'p25',f:[260,1040],h:.05,d:.24,vib:[18,.8]},{w:'sine',n:'C6 G6',at:.16,st:.06,d:.22,v:.5}),
  lower:snd(.38,{w:'p25',f:[840,180],h:.04,d:.28,vib:[16,.8]}),
  // ── things and machines ──
  stamp:ducked(.9,snd(.85,{w:'sine',f:[125,28],d:.6},{w:'noise',lp:[3400,90],d:.38},{w:'sq',f:[90,45],d:.12,v:.5},{w:'noise',bp:900,at:.42,a:.03,d:.12,v:.12})),
  paper:snd(.32,{w:'noise',hp:[2600,5200],a:.02,d:.09,trem:[47,.7]},{w:'noise',hp:[5200,2600],at:.12,a:.02,d:.12,trem:[39,.7]}),
  glass:snd(.42,{w:'noise',hp:5200,d:.09},{w:'sine',n:'D7 A6 F#7 C#7 G#6 E7',st:.028,d:.26,v:.55}),
  jar:snd(.36,{w:'sine',f:2350,d:.22},{w:'sine',f:3890,d:.12,v:.5},{w:'noise',bp:3000,d:.02,v:.5}),
  phone:snd(.36,...[0,.5].flatMap(at=>[{w:'sq',f:1180,at,h:.34,d:.04,trem:[21,1]},{w:'sq',f:1410,at,h:.34,d:.04,trem:[21,1],v:.7}])),
  bell:snd(.44,{w:'sine',f:880,d:1.3},{w:'sine',f:880*2.76,d:.6,v:.4},{w:'sine',f:880*5.4,d:.2,v:.2}),
  ding:snd(.36,{w:'sine',f:1568,d:.6},{w:'sine',f:1568*2.76,d:.2,v:.3}),
  alarm:snd(.42,...[0,.36,.72].flatMap(at=>[{w:'p25',f:880,at,h:.13,d:.03},{w:'p25',f:660,at:at+.17,h:.13,d:.03}])),
  siren:snd(.36,{w:'p25',f:[520,1040],h:.35,d:.05},{w:'p25',f:[1040,520],at:.4,h:.35,d:.08}),
  engine:snd(.46,{w:'saw',f:[52,88],a:.12,h:.5,d:.35,vib:[17,.7],lp:[380,1100]},{w:'sq',f:[26,44],a:.12,h:.5,d:.35,v:.5,lp:700},{w:'noise',lp:600,a:.12,h:.5,d:.3,v:.3}),
  powerup:snd(.44,{w:'saw',f:[70,900],a:.3,h:.1,d:.4,lp:[500,5000],v:.6},{w:'tri',f:[140,1800],a:.3,h:.1,d:.4}),
  powerdown:snd(.46,{w:'saw',f:[620,35],h:.2,d:.75,lp:[4000,200]},{w:'tri',f:[310,20],h:.2,d:.75}),
  click:snd(.3,{w:'noise',bp:3200,d:.014},{w:'sq',f:900,d:.01,v:.5}),lever:snd(.44,{w:'noise',bp:1500,d:.03},{w:'sq',f:[120,90],at:.08,d:.05},{w:'noise',bp:800,at:.08,d:.07}),
  honk:snd(.4,...[0,.27].flatMap(at=>[311,392].map(f=>({w:'saw',f,at,h:at?.24:.16,d:.05,lp:2400})))),
  zap:snd(.42,{w:'saw',f:[1500,120],d:.17,vib:[73,6]},{w:'noise',hp:4000,d:.12,v:.5,trem:[60,.9]}),
  static:snd(.3,{w:'noise',hp:1800,h:.22,d:.12,bits:3,trem:[33,.6]}),
  warp:snd(.44,{w:'sine',f:[180,2400],a:.1,h:.2,d:.4,vib:[12,1.5]},{w:'noise',bp:[400,5000],a:.3,d:.3,v:.35}),
  shrink:snd(.42,{w:'p25',n:'C6 G5 C6 E5 A5 C5 F5 A4',st:.07,d:.09},{w:'sine',f:[300,2400],h:.2,d:.4,v:.5}),grow:snd(.42,{w:'p25',n:'A4 F5 C5 A5 E5 C6 G5 C6',st:.07,d:.09},{w:'sine',f:[2000,120],h:.2,d:.4,v:.5}),
  thunder:snd(.72,{w:'noise',lp:[7000,200],d:.22,v:.8},{w:'noise',lp:[420,70],at:.05,h:.25,d:1.5,trem:[5,.6]},{w:'sine',f:[60,30],at:.05,d:.9,v:.6}),
  explode:snd(.72,{w:'noise',lp:[5200,90],d:.8},{w:'sine',f:[150,28],d:.6}),
  wind:snd(.3,{w:'noise',bp:[380,760],a:.6,h:.3,d:.8,trem:[1.3,.5]}),fire:snd(.34,{w:'noise',lp:[900,1500],a:.1,h:.3,d:.4,trem:[13,.6]},{w:'noise',bp:3400,at:.2,d:.02},{w:'noise',bp:2700,at:.41,d:.02}),
  crowd:snd(.42,...[0,.05,.11].map((at,i)=>({w:'noise',bp:[700+i*350,1100+i*420],at,a:.25,h:.5,d:.9,trem:[6+i*2.3,.35]})),...[330,392,494,587].map((f,i)=>({w:'saw',f:[f,f*1.25],at:.1+i*.05,a:.2,h:.35,d:.6,vib:[5+i,.6],lp:1400,v:.16}))),
  applause:snd(.36,...[0,1,2,3].map(i=>({w:'noise',bp:1500+i*420,at:i*.02,a:.12,h:.5,d:.7,trem:[11+i*3.7,.95],v:.7}))),
  // ── the reel ──
  reel:snd(.3,{w:'noise',bp:2700,d:.012},{w:'sq',f:[1500,1150],d:.011,v:.4},{w:'sine',f:430,d:.02,v:.35}),   // one notch of it, dry and short: it comes twenty times a second
  creak:snd(.26,{w:'saw',f:[118,150],a:.012,d:.09,lp:[1100,1700],vib:[43,1.4]},{w:'p12',f:[620,760],a:.01,d:.05,v:.2}),
  zing:snd(.3,{w:'p12',f:[1900,1250],a:.004,d:.13,vib:[58,1.1],v:.5},{w:'noise',bp:[5200,3000],d:.12,v:.7}),   // string running out
  fray:snd(.5,{w:'p25',f:[1500,360],d:.09},{w:'noise',hp:3200,d:.05,v:.8},{w:'sine',f:[210,90],at:.02,d:.12,v:.6}),
  // ── knocks, bangs and small talk ──
  rustle:snd(.26,...[0,.09,.16,.29,.36].map((at,i)=>({w:'noise',bp:[3000+i%2*1400,4600-i%3*900],at,a:.015,d:.07,v:i%2?.6:1}))),
  knock:snd(.5,...[0,.15,.3].flatMap(at=>[{w:'sine',f:[330,190],at,d:.06},{w:'noise',bp:1100,at,d:.035,v:.7}])),
  thud:snd(.6,{w:'sine',f:[115,42],d:.2},{w:'noise',lp:[900,120],d:.12,v:.7}),
  clang:snd(.44,{w:'sine',f:523,d:.7},{w:'sine',f:523*1.51,d:.5,v:.7},{w:'sine',f:523*2.76,d:.35,v:.6},{w:'sine',f:523*4.1,d:.18,v:.5},{w:'noise',bp:3600,d:.03}),
  crash:snd(.66,{w:'noise',lp:[8000,300],d:.4},{w:'sine',f:[130,38],d:.25,v:.8},...[.13,.21,.34,.46,.55].map((at,i)=>({w:'p12',f:[1900-i*230,900-i*90],at,d:.06,v:.4-i*.05})),...[.17,.3,.41].map(at=>({w:'noise',bp:[2600,1100],at,d:.09,v:.5}))),
  fall:snd(.3,{w:'sine',f:[2300,330],a:.04,h:.1,d:.55,vib:[7,.4]},{w:'noise',bp:[2400,500],a:.2,d:.4,v:.15}),
  whistle:snd(.24,{w:'sine',f:[2050,2350],a:.02,h:.3,d:.12,vib:[34,.9]},{w:'noise',bp:2300,a:.02,h:.3,d:.1,v:.3}),
  chomp:snd(.5,{w:'noise',bp:[2800,1100],d:.06,bits:4},{w:'sine',f:[260,90],d:.09,v:.8},{w:'noise',bp:[1700,700],at:.15,d:.06,bits:4,v:.6}),
  chatter:snd(.3,...[0,.07,.13,.24,.3,.41,.47,.53,.66,.72].map((at,i)=>({w:'p25',f:[[310,420,260,500,350,450,290,390,540,330][i],[360,380,300,430,410,380,330,350,460,250][i]],at,h:.02,d:.045,lp:2200,v:.6+(i%3)*.2}))),
  chime:snd(.36,{w:'sine',n:'G5 D6 E6 B6',st:.09,d:.7},{w:'sine',n:'G6 D7 E7 B7',st:.09,d:.25,v:.2}),
  mend:snd(.3,{w:'sine',n:'C5 G5 C6',st:.07,d:.26},{w:'tri',n:'E5 . E6',st:.07,d:.2,v:.35}),              // a little better: hearts, honey, a drain ('heal' is the whole tune)
  hum5:snd(.3,{w:'tri',n:'C4 G4 A4 E4 D4',st:.09,d:.24},{w:'sine',n:'C5 G5 A5 E5 D5',st:.09,d:.2,v:.25}), // the Hum's five notes in passing ('hum' is the whole tune)
  get:snd(.4,{w:'p25',n:'E5 A5 C#6',st:.06,d:.18},{w:'tri',n:'A4 . E5',st:.06,d:.22,v:.7}),
  quiet:ducked(1.4,snd(.5,{w:'noise',lp:[5000,90],a:.5,h:.05,d:.6},{w:'sine',f:[420,40],a:.4,d:.8,v:.5})), // all the sound in the room, going down a plughole
});
SFX.spotted=SFX.spot;

// ═════════════ the rig: buses and shared sounds of one AudioContext ═════════════
const LOUD={music:.95,sfx:.8},gainOf=v=>Math.pow(clamp(v,0,1),1.6);   // sliders feel even when loudness follows a curve
function makeRig(ctx){
  const G_=(v,to)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g;};
  // Soft ceiling: a straight line up to .7, then it bends. Signals are halved going in and doubled by the curve,
  // so anything up to ±2 is rounded off instead of clipping.
  const lim=ctx.createWaveShaper(),N=2049,curve=new Float32Array(N);for(let i=0;i<N;i++){const x=(i/(N-1)*2-1)*2,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28));}lim.curve=curve;lim.connect(ctx.destination);
  const master=G_(.5,lim),r={ctx,out:lim,G:G_,sfx:G_(1,master),music:G_(1,master),waves:{},buffers:{},verbs:new Map()};r.duck=G_(1,r.music);r.band=G_(1,r.sfx);
  r.wave=k=>{if(!r.waves[k]){const h=WAVES[k],rms=Math.sqrt(h.reduce((s,a)=>s+a*a,0)/2),im=new Float32Array(h.length+1);h.forEach((a,i)=>{im[i+1]=a*.25/rms;});r.waves[k]=ctx.createPeriodicWave(new Float32Array(im.length),im,{disableNormalization:true});}return r.waves[k];};
  r.buffer=(k,make)=>{if(!r.buffers[k]){const s=make(ctx.sampleRate),b=ctx.createBuffer(1,s.length,ctx.sampleRate);b.getChannelData(0).set(s);r.buffers[k]=b;}return r.buffers[k];};
  /** A small bright hall made of fading noise, one for the music bus and one for jingles. */
  r.verb=bus=>{if(!r.verbs.has(bus)){const sr=ctx.sampleRate,L=Math.floor(sr*1.4),b=ctx.createBuffer(2,L,sr);
    for(let c=0;c<2;c++){const d=b.getChannelData(c),rand=seeded(c+5);let lp=0;for(let i=0;i<L;i++){const t=i/sr;lp+=(rand()*2-1-lp)*(.55*Math.exp(-t*1.6)+.06);d[i]=lp*Math.exp(-t*3.4)*Math.min(1,t/.012,(1.4-t)*5);}}
    const v=ctx.createConvolver();v.buffer=b;v.connect(bus);r.verbs.set(bus,v);}return r.verbs.get(bus);};
  return r;}

// ═════════════ playing a song ═════════════
const LOW=/^(bass|low|sub|drone|pedal|tuba|foot|tone)$/;             // tracks that stay when the melody steps back
class Player{
  /** @param o {bus: 'duck' music or 'sfx' jingle, v:volume, at:start time, from:beat to start on, solo:track name} */
  constructor(rig,name,o={}){
    const s=SONGS[name],c=compile(name),ctx=rig.ctx,bus=rig[o.bus||'duck'],vol=(s.vol===undefined?1:s.vol)*(o.v===undefined?1:o.v);
    Object.assign(this,{rig,ctx,name,c,solo:o.solo,at:o.at===undefined?ctx.currentTime+.05:o.at,from:o.from||0,lap:0,lfos:[],ch:{}});
    this.i=c.ev.findIndex(e=>e.t>=this.from-1e-6);if(this.i<0)this.i=c.ev.length;
    this.dry=rig.G(vol,bus);this.wet=null;                            // everything this song sends out goes through these two
    this.top=o.bus?this.dry:rig.G(1,this.dry);                        // the melody and what goes with it, without bass and drums: an effect makes room here
    const lfo=(f,depth)=>{const l=ctx.createOscillator(),g=rig.G(depth);l.frequency.value=f;l.connect(g);l.start();this.lfos.push(l);return g;};
    if(s.echo){// left-right echo that gets darker every time round
      const e=Object.assign({t:.75,fb:.35,lp:2600},s.echo),a=ctx.createDelay(2),b=ctx.createDelay(2),f=ctx.createBiquadFilter(),pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner();a.delayTime.value=b.delayTime.value=Math.min(1.9,e.t*c.spb);f.frequency.value=e.lp;pl.pan.value=-.6;pr.pan.value=.6;
      this.echo=f;f.connect(a);a.connect(pl);a.connect(b);b.connect(pr);b.connect(rig.G(e.fb,f));pl.connect(this.dry);pr.connect(this.dry);}
    let cho=null;const chorus=()=>{if(!cho){cho=rig.G(1);for(const[p,d,f]of[[-.8,.013,.63],[.8,.019,.47]]){const dl=ctx.createDelay(.1),pn=ctx.createStereoPanner();dl.delayTime.value=d;lfo(f,.0032).connect(dl.delayTime);pn.pan.value=p;cho.connect(dl);dl.connect(pn);pn.connect(this.dry);}}return cho;};
    for(const k in s.tracks){const T=s.tracks[k],out=ctx.createStereoPanner(),level=rig.G(T.vol===undefined?.5:T.vol,out);out.pan.value=T.pan||0;out.connect(T.kit||LOW.test(k)||/[12]$/.test(T.at||'')?this.dry:this.top);let into=level;
      if(T.lp){into=ctx.createBiquadFilter();into.frequency.value=T.lp;into.connect(level);}
      if(T.echo&&this.echo)level.connect(rig.G(T.echo,this.echo));if(T.chorus)level.connect(rig.G(T.chorus,chorus()));
      if(T.verb){if(!this.wet)this.wet=rig.G(vol,rig.verb(bus));level.connect(rig.G(T.verb,this.wet));}
      const vib=T.vib||(INST[T.inst]||{}).vib||[5.2,12,.25];this.ch[k]={T,into,level,vib,lfo:T.kit?null:lfo(vib[0],vib[1])};}
    this.vol=vol;this.glide={v0:1,v1:1,t0:0,t1:0};if(o.soft){this.glide.v0=this.glide.v1=0;this.to(1,this.at,o.soft);}}
  /** Make every note that starts before `until` (context time). */
  schedule(until){const c=this.c,now=this.ctx.currentTime;
    for(;;){const e=c.ev[this.i];
      if(!e){if(c.loopFrom===null){this.done=this.time(c.len);return;}if(this.time(c.len)>=until)return;this.lap+=c.len-c.loopFrom;this.i=c.ev.findIndex(q=>q.t>=c.loopFrom-1e-6);continue;}
      const t=this.time(e.t);if(t>=until)return;this.i++;
      if(t<now-.06)continue;               // the page was busy: skip what is already over instead of rushing it
      if(!this.solo||this.solo===e.tr)this.play(e,Math.max(t,now));}}
  time(b){return this.at+(b+this.lap-this.from)*this.c.spb;}
  play(e,t){const ch=this.ch[e.tr],rig=this.rig,ctx=this.ctx;
    if(e.drum){const s=ctx.createBufferSource();s.buffer=rig.buffer('drum:'+e.drum,sr=>drumSamples(DRUMS[e.drum],sr));s.connect(rig.G(e.v,ch.into));s.start(t);return;}
    const I=INST[e.inst||ch.T.inst],dur=Math.max(.03,e.d*this.c.spb*(ch.T.gate||.96)),end=t+dur+I.r,arp=ch.T.arp&&e.n.length>1;
    const v=e.v*(arp?1:1/Math.sqrt(e.n.length))*(.94+.12*hash2(this.i,3));     // no two notes weigh exactly the same
    for(const m of arp?[e.n[0]]:e.n){const f=hz(m),env=rig.G(0,ch.into),top=t+Math.min(I.a,dur*.8);let into=env,vibrato=null;
      env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(v,top);if(I.s<1)env.gain.setTargetAtTime(v*I.s,top,I.d/3);env.gain.setTargetAtTime(0,t+dur,I.r/4);
      if(I.lp){const q=ctx.createBiquadFilter(),lim=x=>clamp(f*x,120,16000);q.frequency.setValueAtTime(lim(I.lp[0]),t);q.frequency.exponentialRampToValueAtTime(lim(I.lp[1]),t+I.lp[2]);q.connect(env);into=q;}
      if(I.vib&&dur>ch.vib[2]+.12){vibrato=rig.G(0);ch.lfo.connect(vibrato);vibrato.gain.setValueAtTime(0,t+ch.vib[2]);vibrato.gain.linearRampToValueAtTime(1,t+ch.vib[2]+.25);}
      const voice=det=>{const o=ctx.createOscillator();o.setPeriodicWave(rig.wave(I.w));o.detune.value=det;
        if(arp)for(let i=0,q=t;q<t+dur;i++,q+=1/ch.T.arp)o.frequency.setValueAtTime(hz(e.n[i%e.n.length]),q);
        else if(e.from!==undefined){o.frequency.setValueAtTime(hz(e.from),t);o.frequency.exponentialRampToValueAtTime(f,t+Math.min(dur*.5,ch.T.glide||.07));}else o.frequency.setValueAtTime(f,t);
        if(e.fall){o.frequency.setValueAtTime(f,t+dur*.6);o.frequency.exponentialRampToValueAtTime(f*.6,end);}
        if(vibrato)vibrato.connect(o.detune);o.connect(into);o.start(t);o.stop(end+.02);return o;};
      const first=voice(I.fat?-I.fat/2:0);if(I.fat)voice(I.fat/2);
      if(vibrato)first.onended=()=>ch.lfo.disconnect(vibrato);      // or old notes would pile up on the track's LFO
      if(I.over)for(const[ratio,lv,d]of I.over){if(f*ratio>15000)continue;const g=rig.G(0,ch.into),o=ctx.createOscillator();o.frequency.value=f*ratio;g.gain.setValueAtTime(v*lv*.35,t);g.gain.setTargetAtTime(0,t+.001,d/3);o.connect(g);o.start(t);o.stop(t+d*2);}
      if(I.breath){const n=ctx.createBufferSource(),g=rig.G(0,ch.into),q=ctx.createBiquadFilter();n.buffer=rig.buffer('noise',sr=>{const r=seeded(9);return Float32Array.from({length:sr},()=>r()*2-1);});n.loop=true;q.type='bandpass';q.frequency.value=f*2;q.Q.value=1.5;n.connect(q);q.connect(g);g.gain.setValueAtTime(v*I.breath*3,t);g.gain.setTargetAtTime(v*I.breath,t,.05);g.gain.setTargetAtTime(0,t+dur,.03);n.start(t,hash2(this.i)*.5);n.stop(end);}}}
  /** From wherever its loudness is at time t to v (1 = its own) in so many seconds. */
  to(v,t,sec){const q=this.glide,is=q.t1>q.t0?q.v0+(q.v1-q.v0)*clamp((t-q.t0)/(q.t1-q.t0),0,1):q.v1;this.glide={v0:is,v1:v,t0:t,t1:t+sec};
    for(const g of[this.dry,this.wet])if(g){g.gain.cancelScheduledValues(t);if(t>q.t0&&t<q.t1)g.gain.linearRampToValueAtTime(this.vol*is,t);else g.gain.setValueAtTime(this.vol*is,t);g.gain.linearRampToValueAtTime(this.vol*v,t+sec);}}
  fade(t,sec){this.to(0,t,sec);this.gone=t+sec;}
  /** Beats since the song began, never wrapping. */
  beat(t){return this.from+Math.max(0,(t-this.at)/this.c.spb);}
  /** The place in the song, in beats, at time t; the start of the bar it is in; the start of the section. */
  place(t){const c=this.c,b=this.beat(t);return b<c.len||c.loopFrom===null?b:c.loopFrom+(b-c.len)%(c.len-c.loopFrom);}
  bar(t){return Math.floor(this.place(t)/this.c.bar+.01)*this.c.bar;}
  phrase(t){const at=this.place(t);return[...this.c.marks].reverse().find(m=>m<=at+.01)||0;}
  free(){for(const l of this.lfos)l.stop();this.dry.disconnect();if(this.wet)this.wet.disconnect();}
}

// ═════════════ live playback ═════════════
// Manners: one tune in front, as on the old handhelds, which had too few channels for a mess.
//   songs     cur={name,at,from,soft,player} is the song we want; without a player it is waiting (for the old song to be gone, or for a jingle to end)
//   jingles   jin is the one that plays. While it does, the song is away, not just quiet, and then goes on from the bar it was in
//   effects   voices: three at most (and two of the tiny ones), the newest in front
let rig=null,timer=0,clock={t:-1,at:0},enabled=!inTest,want=null,wantFrame=0,cur=null,old=[],places={},voices=[],lastSfx={},duckEnd=0,vols='',tries=0,again=0,jin=null,notesEnd=0,changed=-9,trims={},fits={};
const frameNow=()=>typeof Main!=='undefined'?Main.frame:0;
const running=()=>!!rig&&rig.ctx.state==='running';
/** Is this a sound system one can work with? When a phone has no sound for a moment (seen after a crash), iPhones make one whose "now" is not a number, and every call with it throws. */
const works=c=>c.sampleRate>0&&Number.isFinite(c.currentTime);
/** iPhones can say the sound is running while its clock stands still (after a call, or another app). Nothing is heard then. */
const stuck=()=>!!rig&&!works(rig.ctx)||running()&&rig.ctx.currentTime===clock.t&&performance.now()-clock.at>1500;
/** A new sound system, or null: then we ask again by ourselves for ten seconds, and after that with every tap. */
function system(AC){let c=null;try{c=new AC({latencyHint:'interactive'});if(works(c)){tries=0;return c;}}catch(e){}
  try{if(c)c.close().catch(()=>{});}catch(e){}
  if(!again&&tries<20){tries++;again=setTimeout(()=>{again=0;wake();},500);}return null;}
/** Throw the sound system away. The next wake() makes a new one and the song starts again. */
function drop(){const c=rig.ctx;clearInterval(timer);c.onstatechange=null;try{rig.out.disconnect();}catch(e){}rig=cur=jin=null;old=[];voices=[];places={};lastSfx={};duckEnd=notesEnd=0;changed=-9;clock={t:-1,at:0};try{c.close().catch(()=>{});}catch(e){}}
/** iPhone: 'playback' is heard with the phone on silent, but stops music from other apps. 'ambient' follows the silent switch and mixes. */
function session(){try{const s=navigator.audioSession,k=Opts.onSilent&&(Opts.music>0||Opts.sfx>0)?'playback':'ambient';if(s&&s.type!==k)s.type=k;}catch(e){}}
/** Create or wake the audio context. Browsers only allow it from a real tap or key press, so this is called on every one. */
function wake(){if(!enabled||document.hidden)return;if(stuck())drop();
  if(!rig){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    session();const s=system(AC);if(!s)return;
    rig=makeRig(s);volumes();timer=setInterval(tick,60);
    const c=rig.ctx,b=c.createBufferSource();b.buffer=c.createBuffer(1,1,c.sampleRate);b.connect(c.destination);b.start();   // the silent sample older iPhones insist on
    // Asked once more when it runs: WebKit only notes that it holds the iPhone's sound for a context that plays already. Without the note it doesn't hand the
    // sound back the next time the game is left, and music from another app never hears that it may go on.
    c.onstatechange=()=>{clock.at=performance.now();if(!running())return;if(document.hidden)return sleep();c.resume().catch(()=>{});begin();prepare();};}
  if(!running()&&rig.ctx.state!=='closed')rig.ctx.resume().catch(()=>{});
  begin();}
/** The game was left: silent at once. Left while the sound was still waking up, it hears of that when it runs (onstatechange). Back before it is asleep: wake it again. */
const sleep=()=>{if(running())rig.ctx.suspend().then(()=>{if(!document.hidden&&rig)wake();},()=>{});};
const sfxBuffer=(r,k)=>r.buffer('sfx:'+k,sr=>sfxSamples(SFX[k],sr));
/** Work out the effects in the background, a layer at a time, so neither the first hit nor the working out stutters. */
function prepare(){const r=rig,todo=Object.keys(SFX).filter(k=>SFX[k].l&&!r.buffers['sfx:'+k]);let k,g=null;
  const next=()=>{if(rig!==r||!running())return;if(!g){do k=todo.shift();while(k&&r.buffers['sfx:'+k]);if(!k)return;g=sfxLayers(SFX[k],r.ctx.sampleRate);}
    const q=g.next();if(q.done){const n=k;r.buffer('sfx:'+n,()=>q.value);g=null;setTimeout(()=>{if(rig===r)levelOf(n);next();},25);}else setTimeout(next,8);};setTimeout(next,400);}
/** Until when there is no music because of a jingle, or of a tune that a scene plays. 0 = there is. */
const hush=now=>{const t=Math.max(jin&&!jin.faint?jin.end:0,notesEnd);return t>now?t:0;};
/** Is the song we want also the one playing? If not (and sound is awake), see to it. The old one goes first, then the new one starts: at once
 *  if it has `cut` (battles) or `restart`, else after a breath, so that a room somebody only runs through stays quiet. */
function begin(o={}){if(!running()||((cur?cur.name:null)===want&&!o.restart))return;
  const now=rig.ctx.currentTime,was=cur,song=SONGS[want],cut=!!song&&(song.cut||o.restart),fade=o.fade===undefined?(cut?.06:song?.35:.8):Math.max(.02,song?Math.min(.6,o.fade):o.fade);
  const run=now-changed<2.5;changed=now;let at=now+(cut?.03:.3);
  if(was&&was.player&&was.player.at<=now){const p=was.player;if(!was.mute)places[was.name]={at:now,from:p.phrase(now)};p.fade(now,fade);old.push(p);at=now+fade+(cut?.01:run?.8:.35);}
  else if(was){if(was.player)was.player.free();                                        // it never got to play
    if(was.soft)places[was.name]={at:now,from:was.from};else if(!cut)at=now+(run?1:.6);}
  if(song)for(const p of old)if(p.song&&p.gone>now&&p!==(was&&was.player)){if(cut||p.gone>now+.3)p.fade(now,cut?.05:.3);at=Math.max(at,p.gone+(cut?.01:.05));}
  if(song&&song.cut&&!song.waits&&!(jin&&jin.rank>3&&now<jin.p.at+1)){quit(now,.07);jin=null;notesEnd=0;for(const p of old)if(p.own&&p.gone===undefined&&p.at<=now)p.fade(now,.3);}   // a fight begins, whatever was being celebrated (unless somebody asked for both at once: then that comes first)
  cur=song?{name:want,at,from:0,soft:false,ease:!cut&&run}:null;if(!song)return;   // somebody runs in and out of doors: songs come up slowly, so that a scrap of one is never loud
  // back where we were before the old song had even gone? Then it just stays
  const back=places[want],stay=!cut&&!hush(now)&&old.find(p=>p.song&&p.name===want&&p.gone>now+.02);
  if(stay){old=old.filter(p=>p!==stay);stay.gone=undefined;stay.to(1,now,.2);cur.player=stay;}
  else if(back&&!cut&&now-back.at<180)cur.from=back.from;
  tick();}
/** The song that is waiting starts as soon as nothing is in its way. */
function enter(now){const q=cur,h=hush(now);if(q.due===undefined)q.due=q.at;if(h)q.at=Math.max(q.due,h+.45);if(q.bad||q.at>now+.13)return;
  try{q.player=new Player(rig,q.name,{at:Math.max(q.at,now+.02),from:q.from,soft:q.ease?1.2:q.soft?.6:0});q.player.song=true;for(const k in q.mix)mix(k,...q.mix[k]);}catch(e){q.bad=true;console.error(e);}}
/** Every jingle that sounds ends, also one that another is waiting behind. */
const quit=(t,sec)=>{for(const p of old)if(p.jingle&&(p.gone===undefined||p.gone>t+sec))p.fade(t,sec);};
/** Are the sounds loud enough, next to the music, to take its place? Somebody may have turned them down: then the song plays on and only makes room. */
const front=()=>gainOf(Opts.sfx)*LOUD.sfx>.25*gainOf(Opts.music)*LOUD.music;
/** The music stops for a jingle and will go on from the bar it was in. A song whose beat() or mix() somebody uses keeps running, unheard, so that a game stays in time. */
function hold(now){for(const p of old)if(p.song&&p.gone>now+.06)p.fade(now,.05);
  const q=cur,p=q&&q.player;if(!p)return;if(q.timed){if(!q.mute){q.mute=true;p.to(0,now,.05);}return;}
  if(p.at>now){p.free();q.player=null;return;}
  cur={name:q.name,at:now,from:p.bar(now),soft:true};p.fade(now,.05);old.push(p);}
/** Runs about 16 times a second and always works half a second ahead, so a slow frame can't be heard. */
function tick(){if(!running()){clock.at=performance.now();return;}const now=rig.ctx.currentTime;if(now!==clock.t)clock={t:now,at:performance.now()};if(vols!==volKey())volumes();
  if(cur){if(!cur.player)enter(now);else if(cur.mute&&!hush(now+.06)){cur.mute=false;cur.player.to(1,now+.1,.6);}if(cur.player&&Opts.music>0)cur.player.schedule(now+.5);}
  old=old.filter(p=>{const end=p.gone===undefined?p.done===undefined?Infinity:p.done+2:p.gone+.3;if(now>end){p.free();return false;}p.schedule(Math.min(now+.5,p.gone===undefined?Infinity:p.gone));return true;});}
const volKey=()=>Opts.music+'|'+Opts.sfx+'|'+Opts.onSilent;
function volumes(){vols=volKey();if(rig){session();const t=rig.ctx.currentTime;rig.music.gain.setTargetAtTime(gainOf(Opts.music)*LOUD.music,t,.03);rig.sfx.gain.setTargetAtTime(gainOf(Opts.sfx)*LOUD.sfx,t,.03);}}
/** The music steps back for an effect that needs the room, then returns. */
function duck(sec){const g=rig.duck.gain,t=rig.ctx.currentTime;if(t+sec<duckEnd)return;duckEnd=t+sec;g.cancelScheduledValues(t);g.setTargetAtTime(.16,t,.03);g.setTargetAtTime(1,t+sec,.22);}

function music(name,o={}){name=name||null;if((name===want&&!o.restart)||(name!==null&&!SONGS[name]))return;want=name;wantFrame=frameNow();if(!enabled)return;if(running())begin(o);else wake();}

// Tiny sounds stay out of everybody's way. Signals mean something in a game: nothing makes them step back.
const TINY=new Set(['tick','blip','step','grass','type','xp','click','next','reel']),SIGNAL=new Set(['spot','spotted','alarm','siren','snore','count','go','horn','deny','phone','whistle']);
/** Every effect louder than most songs (-17) is brought half the way back to that: the loud ones stay louder, but don't bury the music. */
const levelOf=n=>trims[n]||(()=>{const d=SFX[n],is=loudest(sfxBuffer(rig,n).getChannelData(0),rig.ctx.sampleRate)+20*Math.log10(d.v),g=is>-17?Math.pow(10,-(is+17)/40):1;return trims[n]={g,is:is+20*Math.log10(g)};})();
/** The notes of an effect that has a tune or rings on one pitch. */
const pitchesOf=n=>{const d=SFX[n];if(!d.pc){d.pc=[];for(const L of d.l)if(L.w!=='noise'){if(L.n)for(const p of L.n.split(/\s+/))p!=='.'&&d.pc.push(pitch(p)%12);else if(!Array.isArray(L.f)&&!L.trem&&(L.d||.1)>=.2){const m=69+12*Math.log2((L.f||440)/440);if(Math.abs(m-Math.round(m))<.2)d.pc.push(Math.round(m)%12);}}}return d.pc;};
/** By how many semitones (two at most) its notes fit best into the key of what is being played. */
function fit(n,now){const pc=pitchesOf(n);let name=null,up=0;if(!pc.length)return 0;if(jin&&now<jin.end)name=jin.p.name;else if(cur&&cur.player){const c=cur.player.c;name=cur.name;up=c.ups[Math.max(0,c.marks.lastIndexOf(cur.player.phrase(now)))]||0;}if(!name)return 0;
  const id=[n,name,up].join('|');if(fits[id]===undefined){const key=parseKey(SONGS[name].key).pcs.map(p=>(p+up+12)%12),bad=s=>pc.filter(p=>!key.includes((p+s+12)%12)).length;fits[id]=[0,-1,1,-2,2].sort((a,b)=>bad(a)-bad(b))[0];}return fits[id];}
/** A jingle. One at a time: until the last note of the one that plays has begun, only an equal or greater one takes over. A lesser one waits if that is less than .7 seconds away, otherwise it is left out. */
function jingle(name,d,v,at,sec){const now=rig.ctx.currentTime,rank=d.rank||2,m=shape(d.song);let behind=0;
  if(jin&&at<jin.end){if(at<jin.said){if(name===jin.name)return;if(rank<jin.rank){if(jin.said-at>.7)return;behind=Math.max(jin.rank,jin.behind);at=jin.said;}else if(rank<jin.behind){behind=jin.behind;at=Math.max(at,jin.p.at);}}
    if(jin.p.at>now)jin.p.free(),old=old.filter(p=>p!==jin.p);jin=null;}
  quit(at,.07);for(const p of old)if(p.own&&p.gone===undefined&&p.at<at)p.fade(at,.5);
  for(const q of voices)if(!q.own&&q.tuned&&q.end>at)q.g.gain.setTargetAtTime(q.v*.35,at,.02);
  const p=new Player(rig,d.song,{bus:'sfx',v:v*.75,at});old.push(p);p.schedule(now+.5);if(sec===0)return;
  p.jingle=true;jin={name,rank,p,behind,said:at+m.said,end:at+m.end,faint:!front()};if(jin.faint)room(at,m.end);else hold(now);const b=rig.band.gain;b.cancelScheduledValues(at);b.setTargetAtTime(.2,at,.02);b.setTargetAtTime(1,jin.end,.1);}
/** The song's melody makes room while something else rings. */
function room(at,sec){if(cur&&cur.player&&!cur.mute){const t=cur.player.top.gain;t.cancelScheduledValues(at);t.setTargetAtTime(.4,at,.012);t.setTargetAtTime(1,at+sec,.08);}}
/** Sfx(name,{v,r,in,tune,must,duck}): see the head of this file. */
function sfx(name,o={}){const d=SFX[name];if(!d||!enabled||!running()||!(Opts.sfx>0))return;const now=rig.ctx.currentTime,v=o.v===undefined?1:o.v,at=now+(o.in||0);
  if(now===clock.t&&performance.now()-clock.at>400)return;                             // the clock stands still: everything would come at once when it moves again
  const own=!!(o.tune||d.tune||d.band),last=lastSfx[name],gap=last?Math.abs(at-last.at):9;
  if(gap<(own?.015:.03)&&(!own||last.r===o.r))return;                                  // the same sound twice in one frame would only be louder
  const many=!own&&gap<.45?last.n+1:0,sec=o.duck===undefined?d.duck:o.duck;lastSfx[name]={at,r:o.r,n:many};
  if(d.song){if(!own)return jingle(name,d,v,at+.02,sec);
    if(sec){if(jin&&at<jin.end){quit(at,.1);jin=null;}if(front()){notesEnd=Math.max(notesEnd,at+sec);hold(now);}else room(at,sec);}else if(!d.band)room(at,shape(d.song).end*.7);
    const p=new Player(rig,d.song,{bus:d.band?'band':'sfx',v,at:at+.02});p.own=!d.band;old.push(p);p.schedule(now+.5);return;}
  if(sec&&!hush(now))duck(sec);
  const L=levelOf(name),tiny=TINY.has(name),must=own||o.must||SIGNAL.has(name),tuned=pitchesOf(name).length>1,often=name==='blip'||name==='step'||name==='grass',b=sfxBuffer(rig,name);
  const r=clamp(o.r||(own||must?1:Math.pow(2,fit(name,at)/12)),.25,4)*(often?rnd(.96,1.04):1),len=b.duration/r*.75,under=jin&&at<jin.end&&!must&&!tiny?(tuned?.35:.75):1;
  let w=d.v*v*L.g*under*(must?1:Math.max(tiny?.7:.5,Math.pow(.93,many)));const is=L.is+20*Math.log10(v*under+1e-6),q={at,end:at+len,own,must,tiny,tuned,is};
  // the newest is in front, and of two that come together the louder one; the third oldest and the ones before go
  voices=voices.filter(p=>p.end>now);if(!own){let n=0;for(let i=voices.length-1;i>=0;i--){const p=voices[i];if(p.own||p.tiny!==tiny||p.at>at+.2||p.end<=at)continue;
    if(++n>=(tiny?2:3)&&!(p.must&&n<5)){p.g.gain.cancelScheduledValues(at);p.g.gain.setTargetAtTime(0,at,.008);p.s.stop(at+.06);p.end=at;}
    else if(!tiny&&!p.must&&!p.back&&is>-24){if(at-p.at<.04&&p.is>is){if(!must&&!q.back){q.back=true;w*=.5;}}else{p.back=true;p.g.gain.setTargetAtTime(p.v*.5,at,.012);}}}}
  const s=rig.ctx.createBufferSource(),g=rig.G(w,rig.sfx);s.buffer=b;s.playbackRate.value=r;s.connect(g);s.start(o.in?at:0);s.onended=()=>g.disconnect();voices.push(Object.assign(q,{s,g,v:w}));
  if(!tiny&&(is>-19||tuned))room(at,Math.min(len,tuned?1.5:.8));}
function mix(track,v,sec=.1){if(!cur)return;cur.timed=true;if(!cur.player){(cur.mix=cur.mix||{})[track]=[v,sec];return;}const c=cur.player.ch[track];if(c)c.level.gain.setTargetAtTime((c.T.vol===undefined?.5:c.T.vol)*v,rig.ctx.currentTime,Math.max(.005,sec/3));}
function beat(){if(running()&&cur&&cur.name===want){cur.timed=true;if(!cur.player)return cur.from;const x=rig.ctx;return cur.player.beat(x.currentTime-(x.outputLatency||x.baseLatency||0));}
  return(frameNow()-wantFrame)/60/(want&&SONGS[want]?compile(want).spb:.5);}

if(!inTest){
  // Phones only count some events as a real gesture, and which ones differ, so listen to them all. Kept for good:
  // a phone call or another app can put the sound back to sleep at any time.
  for(const ev of['pointerdown','pointerup','touchend','mousedown','click','keydown'])window.addEventListener(ev,()=>{if(!running()||stuck())wake();},{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else if(rig)wake();});
  window.addEventListener('pagehide',sleep);window.addEventListener('pageshow',()=>{if(rig)wake();});
}

// ═════════════ listening without speakers ═════════════
async function render(name,seconds,o={}){const fx=name.startsWith('sfx:')&&SFX[name.slice(4)],song=fx?fx.song:name;if(!fx&&!SONGS[name])throw new Error('nothing called '+name);
  const sec=seconds||(song?secondsOf(song)+2:sfxSamples(fx,44100).length/44100),r=makeRig(new OfflineAudioContext(2,Math.ceil(sec*44100),44100));
  if(song){const p=new Player(r,song,{at:0,solo:o.solo,from:o.from,bus:fx?'sfx':'duck'}),ctx=r.ctx;p.schedule(ctx.suspend?1.5:sec);
    // Work in slices like the live player does: thousands of waiting notes would make it crawl. (Firefox can't pause, so it gets them all.)
    if(ctx.suspend)for(let t=1;t<sec;t++)ctx.suspend(t).then(()=>{p.schedule(t+1.5);return ctx.resume();});}
  else{const s=r.ctx.createBufferSource();s.buffer=sfxBuffer(r,name.slice(4));s.connect(r.G(fx.v,r.sfx));s.start();}
  return r.ctx.startRendering();}
/** Loudness the way broadcasters count it (ITU-R BS.1770, gated), close enough to balance songs against each other. */
function lufs(buf){const ch=[0,1].map(c=>kWeight(buf.getChannelData(c))),W=Math.floor(buf.sampleRate*.4),blocks=[];
  for(let i=0;i+W<=buf.length;i+=W>>1){let e=0;for(const y of ch)for(let j=i;j<i+W;j++)e+=y[j]*y[j];blocks.push(e/W);}
  const db=e=>-.691+10*Math.log10(e+1e-12),mean=a=>a.reduce((s,e)=>s+e,0)/a.length,loud=blocks.filter(e=>db(e)>-70);if(!loud.length)return -99;const gate=db(mean(loud))-10;return db(mean(loud.filter(e=>db(e)>gate)));}
const peakOf=b=>{let p=0;for(let c=0;c<b.numberOfChannels;c++)for(const y of b.getChannelData(c))p=Math.max(p,Math.abs(y));return p;};
async function measure(name,seconds){const all=await render(name,seconds),out={lufs:+lufs(all).toFixed(1),peak:+peakOf(all).toFixed(2),seconds:+all.duration.toFixed(1)};if(SONGS[name]){out.tracks={};for(const k in SONGS[name].tracks)out.tracks[k]=+lufs(await render(name,seconds,{solo:k})).toFixed(1);}return out;}

return{music,sfx,volumes,wake,beat,render,measure,mix,
  notes:name=>compile(name),songs:()=>Object.keys(SONGS),sounds:()=>Object.keys(SFX),
  song(){if(!want||!SONGS[want])return null;const c=compile(want);return{name:want,bpm:SONGS[want].bpm,beats:c.len,bars:c.len/c.bar,loopStart:c.loopFrom,loopBeats:c.loopFrom===null?0:c.len-c.loopFrom};},
  allowInTest(){enabled=true;wake();},
  defSong(name,def){SONGS[name]=def;},
  defJingle(name,def,o={}){SONGS['~'+name]=Object.assign({loop:-1},def);SFX[name]=Object.assign({song:'~'+name},o);}};
})();
/** Register a song. The format is described at the top of this file. */
const defSong=Audio2.defSong;
/** Register a short tune that plays as a sound effect: defJingle('caught',{…song…},{duck:2}) → Sfx('caught'), with the music stepping back for 2 seconds. */
const defJingle=Audio2.defJingle;
