'use strict';
// ─────────────────────────────────────────────────────────────
// cicada.js — THE GIG (chapter 4). A four-lane rhythm game on a stage in the clouds.
//   Scenes.push('cicada',{must:true}) → {win,score,max}
//
// The file has two parts:
//   MiniFrame  the frame around a minigame: how-to page, pause, results, easy mode, pixel
//              view and particles. Also used by strider.js and sorting.js, so it loads first.
//   the gig    song data, performers, highway, crowd, THE HUM.
// ─────────────────────────────────────────────────────────────

/** MiniFrame.define(name,game) registers a scene. `game` provides:
 *   title,sub            strings for the how-to page. sub is the one line that says what to do; the rest is for finding out
 *   music                song while playing (null = silence, the game makes its own)
 *   how                  the buttons, up to 3 rows {pic(g,t),name,keys:[..],touch}; pic paints a 50×32 pixel box
 *   reset(args)          fresh state on `this`; this.easy is already set, and this.again after a lost go (get going quickly)
 *   strict               true: losing changes nothing. this.easy is then only for whoever switched "Timing hits" off
 *   tick()               one 1/60 s of play. Call this.finish({win,score,max,stars,title,lines,quote}) when over
 *   paint(hud)           draw everything except pause and results; hud is false behind the how-to page and the results
 *   rest()               optional: animation while a menu covers the game
 *   resume()             optional: called when play goes on after a pause (a count-in, for instance)
 *   patience, give       lost goes until `must` offers to call it good enough (2), and what is said then instead of the quote
 *  B or the corner button pauses. Without `strict` the go after a lost one is played with this.easy = true. */
const MiniFrame=(()=>{
  const W=240,Hh=216,losses={};
  const canvas=makeCanvas(W,Hh),view=canvas.getContext('2d');

  /** Pixel particles in 240×216 space. k: dot · spark (plus) · bit (tumbling confetti) · ring · note · drop */
  class Parts{
    constructor(max=420){this.a=[];this.max=max;}
    add(x,y,o){if(this.a.length>=this.max)this.a.shift();this.a.push(Object.assign({x,y,vx:0,vy:0,g:0,drag:1,life:30,t:0,c:'#fff',s:1,k:'dot'},o));}
    burst(x,y,n,v,o={}){for(let i=0;i<n;i++){const a=rnd(Math.PI*2),q=v*rnd(.35,1);this.add(x,y,Object.assign({},o,{vx:Math.cos(a)*q+(o.vx||0),vy:Math.sin(a)*q*(o.flat||1)+(o.vy||0),c:Array.isArray(o.c)?pick(o.c):o.c||'#fff',life:Math.round((o.life||26)*rnd(.6,1.2))}));}}
    tick(){for(const p of this.a){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=p.drag;p.vy*=p.drag;}this.a=this.a.filter(p=>p.t<p.life);}
    draw(g,ox=0,oy=0){for(const p of this.a){const x=Math.round(p.x-ox),y=Math.round(p.y-oy),u=p.t/p.life;if(x<-20||y<-20||x>W+20||y>Hh+20)continue;g.fillStyle=p.c;
      if(p.k==='ring'){ring(g,x,y,p.s*ease.out(u),p.s*ease.out(u)*(p.flat||1),p.c,1-u);continue;}
      if(u>.7&&(p.t&1))continue; // flicker out instead of fading: keeps the pixels hard
      if(p.k==='spark'&&u<.6){g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);}
      else if(p.k==='bit'){const w=(p.t>>2)%3;g.fillRect(x,y,w===1?1:2,w===2?1:2);}
      else if(p.k==='note'){g.fillRect(x,y,2,2);g.fillRect(x+2,y-4,1,5);g.fillRect(x+3,y-4,1,2);}
      else if(p.k==='drop')g.fillRect(x,y,1,u<.5?2:1);
      else g.fillRect(x,y,p.s,p.s);}}
  }
  /** Hard-edged ellipse outline made of 1px dots */
  function ring(g,cx,cy,rx,ry,c,a=1){if(rx<1)return;g.globalAlpha=clamp(a,0,1);g.fillStyle=c;const n=Math.max(8,Math.ceil((rx+ry)*3.2));let lx=1e9,ly=1e9;for(let i=0;i<n;i++){const q=i/n*Math.PI*2,x=Math.round(cx+Math.cos(q)*rx),y=Math.round(cy+Math.sin(q)*ry);if(x===lx&&y===ly)continue;lx=x;ly=y;g.fillRect(x,y,1,1);}g.globalAlpha=1;}
  /** Filled hard-edged ellipse */
  function disc(g,cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));if(w>0)g.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2,1);}}
  /** Blit the pixel view to the screen (1 pixel = 2 units) */
  function show(dy=0){X.drawImage(canvas,0,dy,GW,GH);}

  const starArt=[0,1].map(on=>pxCanvas(25,24,p=>{const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5.2:11.6;pts.push([12.5+Math.cos(a)*r,12.8+Math.sin(a)*r]);}p.gpoly(pts,on?'#f8c028':'#4a5070');if(on)p.sprite(8,8,['ww','w.'],{w:'#fffbe0'});p.outline(on?'#6a3a08':'#23283a');}));
  /** A scrap of music as a sound effect: Sfx(tune('id',{bpm,key,beats,vol,tracks,A})) (song format: audio.js). Games that need
   *  music locked to their frame counter chop it into bars and start one every so many frames. */
  const tuned=new Set();
  function tune(id,def){if(!tuned.has(id)){tuned.add(id);defJingle(id,Object.assign({form:['A']},def),{band:true});}return id;}

  /** Key cap: directions get an arrow, anything else the device's own label. Returns its width. */
  function cap(x,y,b){if(!DIRS[b])return UI.hint(x,y,b,'');cutRect(x,y-10,20,20,'#12141f',3);cutRect(x+1,y-9,18,17,'#f8f6e8',3);const[dx,dy]=DIRS[b];X.fillStyle=INK;for(let i=0;i<5;i++){const w=2*i+2;if(dx)X.fillRect(x+10+dx*(4-i*1.8)-1,y-1-w/2,2,w);else X.fillRect(x+10-w/2,y-2+dy*(4-i*1.8),w,2);}return 24;}
  /** One line of controls: caps, then words */
  function controls(r,x,y){for(const k of r.keys)x+=cap(x,y-6,k);T((r.keys.length&&r.touch?'or ':'')+(r.touch||''),x+4,y,20,'#3a5a90');}

  function define(name,game){
    const easyNow=()=>game.strict?Opts.timing===false:!!losses[name],enough=()=>(losses[name]||0)>=(game.patience||2);
    Scenes.register(name,{
      enter(a){this.args=a;this.best=(G.stats.scores||{})[name+(a.level||'')]||0;this.top=0;Music(null);this.fresh('how');
        this._hide=()=>{if(document.hidden&&this.st==='play')this.to('pause');};document.addEventListener('visibilitychange',this._hide);},   // a phone call pauses the game
      leave(){document.removeEventListener('visibilitychange',this._hide);if(World.map)S.mapMusic();},
      /** Start over, on the how-to page or straight into play */
      fresh(st){const go=this.go=Object.create(game);go.easy=easyNow()||!!this.args.easy;go.again=!!losses[name];go.finish=r=>this.finish(r);go.reset(this.args);this.to(st);if(st==='play'){Sfx('go');Music(game.music||null);}},
      to(st){this.st=st;this.n=0;const f={how:'go',pause:'resume',done:'one'}[st];if(f)UI.setFocus(f,name);},
      finish(r){this.r=r;this.record=r.win&&r.score>Math.max(this.best,this.top);this.top=Math.max(this.top,r.score);if(r.win)this.won=true;losses[name]=r.win?0:(losses[name]||0)+1;Sfx(r.win?'win':'lose');this.to('done');},
      resume(){this.to('play');if(this.go.resume)this.go.resume();},
      /** Leave with the best run of this visit (a win stays won, even if you stop halfway through an encore) */
      quit(o){Scenes.pop(Object.assign({win:!!this.won,score:this.top,max:this.r?this.r.max:1},o));},
      update(){this.n++;
        if(typeof Test!=='undefined'&&Test.fast){if(this.n>2)this.quit({win:true,score:1});return;}
        const back=Input.pressed('b')||Input.pressed('start');
        if(this.st==='play'){if(back){Sfx('open');this.to('pause');}else this.go.tick();return;}
        if(this.st!=='pause'&&this.go.rest)this.go.rest();
        if(!back)return;Sfx('back');
        if(this.st==='pause')this.resume();else if(this.st==='how')this.quit();else if(this.n>40)this.quit();},
      draw(){this.go.paint(this.st==='play'||this.st==='pause');
        if(this.st==='play'){UI.panel(438,6,34,32,'glass');X.fillStyle='#f8f6e8';X.fillRect(448,14,5,16);X.fillRect(457,14,5,16);if(UI.hit('pause',434,0,46,44,{nofocus:true,sfx:'open'}))this.to('pause');return;}
        X.fillStyle='rgba(12,10,28,.58)';X.fillRect(0,0,GW,GH);this[this.st+'Page']();},
      howPage(){const rows=game.how,rh=78,top=70+Math.max(0,3-rows.length)*32;H(game.title,GW/2,34,16,'#12101f','center');H(game.title,GW/2,32,16,'#fff','center');T(this.best?'Best '+this.best:game.sub,GW/2,56,20,'#f8e8b0','center');
        UI.panel(20,top,440,rows.length*rh+18,'box');
        rows.forEach((r,i)=>{const y=top+12+i*rh;cutRect(34,y,104,68,'#262a3c',3);X.save();X.beginPath();X.rect(36,y+2,100,64);X.clip();X.translate(36,y+2);X.scale(2,2);r.pic.call(this.go,X,this.n);X.restore();
          T(r.name,152,y+24,26,INK,'left','bold');controls(r,152,y+52);});
        if(UI.btn('go',150,GH-72,180,48,'Start',{color:'#a8e0a0',size:24}))this.fresh('play');
        if(UI.hit('back',8,GH-64,110,40,{nofocus:true}))this.quit();else UI.hint(20,GH-44,'b','Back');},
      pausePage(){UI.panel(110,86,260,250,'box');H('PAUSED',GW/2,122,16,INK,'center');
        game.how.slice(0,3).forEach((r,i)=>{let x=132;for(const k of r.keys.slice(0,4))x+=cap(x,148+i*26,k);T(r.name,Math.max(x+6,170),154+i*26,20,INK);});
        if(UI.btn('resume',134,224,212,46,'Resume',{color:'#a8e0a0'}))this.resume();if(UI.btn('quit',134,278,212,42,'Stop playing',{color:'#f0b0a8'}))this.quit();},
      donePage(){const r=this.r,q=wrap(!r.win&&this.args.must&&enough()&&game.give||r.quote||'',300,20),h=168+r.lines.length*24+q.length*22,y=Math.max(8,(GH-h-62)/2),z=ease.back(this.n/24);
        X.globalAlpha=clamp(this.n/10,0,1);UI.panel(66,y+(1-z)*50,348,h,'box');X.globalAlpha=1;if(z<.9&&this.n<14)return;
        H(r.title,GW/2,y+38,14,INK,'center');
        for(let i=0;i<3;i++){const t=this.n-24-i*16,on=i<r.stars&&t>0,k=on?ease.back(t/14):1;if(on&&t===1)Sfx('star',{r:1+i*.15,tune:1});X.drawImage(starArt[on?1:0],GW/2-74+i*74-25*k,y+78-24*k-(i===1?6:0),50*k,48*k);}
        TW_(q,GW/2,y+126,22,20,'#3a5a90','center');const ly=y+134+q.length*22;
        r.lines.forEach(([a,b],i)=>{T(a,94,ly+i*24,20,'#5a5e74');T(b,386,ly+i*24,20,INK,'right','bold');});
        const by=ly+r.lines.length*24;X.fillStyle='#d8d0b8';X.fillRect(90,by-14,300,2);T('Score',94,by+14,24,INK,'left','bold');T(r.score,386,by+14,26,ACCENT,'right','bold');
        const rec=this.record;T(rec?'New best!':'Best '+Math.max(this.best,this.top),GW/2+10,by+14,20,rec&&this.n%30<18?'#2a9a50':'#8a8e98','center');
        if(this.n<40)return; // a player still hammering A should not skip the page
        const by2=y+h+12,again=r.win?'Play again':'Try again',out=r.win?'Continue':this.args.must&&enough()?'Good enough':'Stop';
        const a=UI.btn('one',68,by2,166,46,r.win?out:again,{color:'#f8e08a'}),b=UI.btn('two',246,by2,166,46,r.win?again:out);
        if(r.win?a:b)this.quit(out==='Good enough'?{win:true,skipped:true}:{});else if(a||b)this.fresh('play');},
    });
  }
  return{define,view,canvas,show,Parts,ring,disc,cap,tune,W,H:Hh};
})();

(()=>{
  const {view:V,W,H:HH}=MiniFrame;
  // ── time ── everything is counted in frames so sound, notes and lights can't drift apart
  const STEP=14,BEAT=28,BAR=112;            // an eighth note = 14 frames → 128.6 BPM
  const LEAD=3;                             // speakers need a moment, so the band is asked to play this many frames early
  /** Seconds a sound asked for LEAD frames early still has to wait. When a slow phone runs several updates in one go
   *  they are all a little late, each by a different amount; taking that off here keeps the drums dead level. */
  const wait=()=>clamp(LEAD/60-.01-(typeof Main!=='undefined'&&Main.acc>0?Math.max(0,Main.acc/1000-1/60):0),0,LEAD/60);
  const LANES=['left','down','up','right'],COL=['#f0587c','#4aa8f4','#58d070','#f8c038'];

  // ── the song ── E minor / G major. One entry per bar: eight eighth-notes ('.' rest, '-' keep ringing), then their lanes.
  // The chorus is THE HUM (1 5 6 3 2, see audio.js) turned into a stadium singalong; its chords hum it too.
  const VERSE=[
    ['E4 . G4 . A4 . G4 .','0 . 1 . 2 . 1 .'],['B4 . A4 . G4 . E4 .','3 . 2 . 1 . 0 .'],
    ['E4 . G4 . C5 . B4 .','0 . 1 . 3 . 2 .'],['A4 - - . F#4 . A4 .','2 - - . 1 . 2 .'],
    ['E4 . G4 G4 A4 . G4 .','0 . 1 1 2 . 1 .'],['B4 . A4 . G4 A4 B4 .','3 . 2 . 1 2 3 .'],
    ['C5 . B4 . A4 . G4 .','3 . 2 . 1 . 0 .'],['A4 . B4 . D5 - - .','1 . 2 . 3 - - .']];
  const CHORUS=[
    ['G4 . D5 . E5 . B4 .','0 . 2 . 3 . 1 .'],['A4 - - . G4 . A4 .','0 - - . 1 . 2 .'],
    ['B4 . B4 A4 G4 - - .','2 . 2 1 0 - - .'],['A4 . B4 . D5 - - .','1 . 2 . 3 - - .'],
    ['G4 . D5 . E5 . B4 .','0 . 2 . 3 . 1 .'],['A4 - - . B4 . A4 .','0 - - . 2 . 1 .'],
    ['G4 . A4 B4 E5 . D5 .','0 . 1 2 3 . 2 .'],['D5 . C5 . B4 . A4 .','3 . 2 . 1 . 0 .']];
  const FINALE=[...CHORUS.slice(0,7),['D5 . E5 . F#5 . A5 .','0 . 1 . 2 . 3 .'],['G5 - - - - - - -','2 - - - - - - -']];
  const CH_VERSE='Em Em C D Em Em C D',CH_CHORUS='G D Em Bm G D C D',CH_SOLO='Em C G D Em C Am B7';
  /** [name, first bar, chart, one chord per bar, what Old Seventeen shouts] */
  const PARTS=[['intro',0,null,'Em Em Em','EVENING, WAY UP HIGH!'],['verse',3,VERSE,CH_VERSE,'Nice and easy, kid.'],
    ['chorus',11,CHORUS,CH_CHORUS,'CHORUS! EVERYBODY JUMP!'],['solo',19,null,CH_SOLO,''],
    ['hum',27,null,'',''],['finale',31,FINALE,CH_CHORUS+' G','ONE MORE! ALL OF IT!'],['end',40,null,'','']];
  let boos=0;const LAST=41*BAR+30,CAN_FAIL=11*BAR;      // the crowd is polite until the first chorus, and not a beat longer
  /** The solo: he plays a bar, you play it back. Four times, a note longer each time. When the notes fall, in eighths. */
  const CALLS=[[0,2,4],[0,2,4,6],[0,2,4,5,6],[0,1,2,4,5,6]],TUNE=['E4','G4','B4','D5'],SOLO=19*BAR;
  /** A phrase nobody can know beforehand: never the same ring three times, and rarely the same one twice */
  const phrase=n=>{const o=[];while(o.length<n){const l=rint(0,3);if(l===o[o.length-1]&&(l===o[o.length-2]||Math.random()<.7))continue;o.push(l);}return o;};
  const partAt=f=>{let p=PARTS[0];for(const q of PARTS)if(f>=q[1]*BAR)p=q;return p;};

  /** Turn the charts into notes: {f frame, lane, m pitch, len frames it rings (0 = short), auto}.
   *  Easy keeps the notes on the beat; the band plays the others (auto). */
  function buildNotes(easy){const out=[];
    for(const[name,bar,chart]of PARTS)if(chart)chart.forEach(([ns,ls],b)=>{const n=ns.split(' '),l=ls.split(' ');
      n.forEach((v,i)=>{if(v==='.'||v==='-')return;let len=1;while(n[i+len]==='-')len++;
        out.push({f:(bar+b)*BAR+i*STEP,lane:+l[i],m:v,len:len>1?len*STEP-4:0,auto:easy&&i%2===1,st:0});});});
    return out;}

  // ── sound ── The band is chopped into one-beat jingles started by the frame counter, so the music, the notes
  // and the lights share one clock, and pausing the game pauses the song. Your own notes are jingles too.
  const jingle=(id,vol,beats,tracks,part)=>MiniFrame.tune(id,{bpm:3600/BEAT,key:'Em',beats,vol,tracks,A:Object.assign({bars:1},part)});
  const KIT={ // sixteenths of one bar per drum, see DRUMS in audio.js
    intro:{k:'x.......x.......',i:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},verse:{k:'x.......x.x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},
    chorus:{k:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',j:'x.x.x.x.x.x.x.x.'},solo:{k:'x..x..x.x..x..x.',S:'....x.......x..o',r:'x.x.x.x.x.x.x.x.'}};
  KIT.finale=KIT.chorus;
  const FILL={t:'xx..............',m:'....xx..........',l:'........xx......',S:'............x.xx'};
  const BASS={intro:'b b|b b|b b|b 5',verse:'b b|b b|b b|5 b',chorus:'b b|b 8|b b|5 8',solo:'b 8|b 8|b 8|5 8',finale:'b b|b 8|b b|5 8'};
  const CROWD={G:"[B4 D5]' . [B4 D5]' . [B4 E5]' . . .",D:'[F#4 A4]:3 . .:4',Em:"[G4 B4]' . [G4 B4]' . [E4 G4]' . . .",Bm:'[D4 F#4]:3 . .:4',C:"[G4 C5]' . [G4 C5]' . [G4 C5]' . . ."};
  const Band={
    /** One beat of the backing. b: beats since the part began */
    beat(part,b,joy=1){const Sfx=(n,o)=>window.Sfx(n,Object.assign({in:wait()},o)),[name,,,chords]=part,ch=chords.split(' ')[b>>2];if(name==='hum'){if(b===4)this.hum();else if(b>=12)Sfx('gig sticks',{v:.5+(b-12)*.15});}if(!ch)return;   // (four clicks count the finale in)
      const q=b&3,bars=chords.split(' ').length,last=(b>>2)===bars-1,big=name==='chorus'||name==='finale';
      if(name==='intro'&&b<4){Sfx(jingle('gig sticks',.8,1,{d:{kit:1,vol:.7}},{d:{i:'x...'}}));return;}
      if(name==='finale'&&last){if(!q)Sfx(jingle('gig end',1,4,{d:{kit:1,vol:.7},o:{inst:'organ',at:'D4',vol:.4,verb:.3},g:{inst:'saw',at:'G3',vol:.3,chorus:.4},b:{inst:'bass',at:'E1',vol:.6}},{ch:'G',d:{K:'X...............',C:'X...............',S:'X...........x.x.',t:'....x.x.........',l:'........x.x.....'},o:'x:8',g:'x:8',b:'b:8'}));return;}
      const cut=d=>{const o={};for(const k in d){const s=d[k].slice(q*4,q*4+4);if(/[xXo]/.test(s))o[k]=s;}return o;};
      const fill=last&&q>1&&name!=='intro',crash=!q&&(b>>2)%4===0&&name!=='intro'&&(name!=='verse'||!b);
      const drums=fill?Object.assign(cut(FILL),{k:'x...'}):cut(KIT[name]);if(crash)drums.C='X...';
      Sfx(jingle(['gig',name,ch,q,fill,crash].join(' '),.85,1,{d:{kit:1,vol:.62},b:{inst:'bass',at:'E1',vol:.55},g:{inst:'pick',at:'E3',vol:big?.3:.22,chorus:.3}},
        {ch,d:drums,b:BASS[name].split('|')[q],g:big||name==='solo'?(q&1?'. x':'x .'):q===3?'. x':'x x'}));
      if(!q&&name!=='intro')Sfx(jingle('gig pad '+ch+big,1,4,{o:{inst:big?'organ':'pad',at:'D4',vol:big?.2:.16,verb:.25}},{ch,o:'x:8'}));
      if(!q&&big&&CROWD[ch])Sfx(jingle('gig crowd '+ch,1,4,{c:{inst:'choir',vol:.42,verb:.4}},{c:CROWD[ch]}),{v:.25+.75*joy});},      // they sing along, and louder the happier they are
    /** A melody note. Perfect hits ring an octave higher as well. */
    lead(m,frames,perfect,v=1,late=0){const n=Math.max(2,Math.round(frames/STEP));Sfx(jingle('gig lead '+m+' '+n+perfect,1,n/2,{l:{inst:'saw',vol:.62,verb:.22,chorus:.35},s:{inst:'box',vol:.3,verb:.3}},{l:`${m}:${n}`,s:perfect?`${m.slice(0,-1)}${+m.slice(-1)+1}:${n}`:''}),{v,in:late});},
    /** Five notes, very slowly, and nothing else in the whole world */
    hum(){Sfx(jingle('gig hum',1,8,{h:{inst:'hum',vol:.6,verb:.6},g:{inst:'glass',vol:.22,verb:.6},d:{inst:'drone',vol:.16}},{h:'. . G4:2 D5:2 E5:2 B4:2 A4:6',g:'. . G5:2 D6:2 E6:2 B5:2 A5:6',d:'[G2 D3]:16'}));},
  };

  // ── art ── all in 240×216 pixels, drawn once and kept
  const cache={};const once=(k,fn)=>cache[k]||(cache[k]=fn());
  const mir=(cx,pts)=>pts.map(([x,y])=>[2*cx-x,y]);   // mirrored copy of a point list

  /** Old Seventeen: a cicada in a leather vest who has been asleep for 17 years. pose 0 rest · 1 sing · 2 arms up · 3 what was that */
  const seventeen=pose=>once('s17'+pose,()=>pxCanvas(60,64,p=>{const cx=30,hide=ramp('#5d7038'),dark=ramp('#38402c'),gold=ramp('#e8b048'),eye=ramp('#e83428'),wing=ramp('#a8dcd8'),vest=ramp('#6a2840'),up=pose===2;
    // clear wings hang behind like a coat
    for(const s of[0,1]){const w=[[24,24],[13,34],[9,48],[12,58],[20,55],[27,34]];p.gpoly(s?mir(cx,w):w,wing,{from:[cx,20],to:[s?51:9,60]});for(const e of[[12,46],[14,55],[19,53]]){const q=s?mir(cx,[[25,28],e]):[[25,28],e];p.line(q[0][0],q[0][1],q[1][0],q[1][1],wing[1]);}}
    for(const s of[0,1]){const l=[[26,48],[23,55],[20,61]];p.limb(s?mir(cx,l):l,2,1.4,dark);p.rect(s?39:17,61,5,2,dark[1]);}
    p.ball(cx,42,8,12,gold);p.clip();for(let y=36;y<56;y+=4)p.rect(20,y,20,1,gold[1]);p.unclip();
    p.ball(cx,30,11,8,hide);
    p.gpoly([[19,26],[27,26],[26,42],[20,40]],vest,{from:[19,26],to:[27,42]});p.gpoly([[34,26],[41,26],[40,40],[35,42]],vest,{from:[33,24],to:[42,42]});p.set(24,31,gold[4]);p.set(36,34,gold[4]);p.set(25,35,gold[4]);
    p.ball(cx,17,13,8,hide);p.clip();p.rect(22,10,2,6,dark[1]);p.rect(36,10,2,6,dark[1]);p.rect(28,9,4,4,dark[1]);p.unclip();
    p.ball(16,16,5.5,6,eye,{spec:true});p.ball(44,16,5.5,6,eye,{spec:true});for(const x of[27,30,33])p.set(x,x===30?11:13,'#ff8060');
    p.ball(cx,20,5.5,5,gold);p.clip();for(const y of[18,20,22])p.rect(26,y,9,1,gold[1]);p.unclip();       // the ridged "nose" of a cicada
    p.path([[20,11],[25,13]],'#d8dcd0');p.path([[40,11],[35,13]],'#d8dcd0');                              // eyebrows gone grey
    if(pose===3){for(const x of[16,44]){p.ell(x,13,5,3,hide[1]);p.rect(x-5,15,11,1,dark[0]);}p.path([[25,27],[28,25],[31,27],[34,25],[36,27]],'#401018');}else if(pose)p.ell(cx,26,3,pose===1?2:3,'#401018');else p.rect(27,26,7,1,'#2a1418');
    p.line(25,9,21,3,dark[1]);p.line(35,9,39,3,dark[1]);
    p.rect(17,8,26,2,'#c83848');p.rect(17,8,26,1,'#f06070');p.poly([[42,8],[49,5],[48,10]],'#c83848');       // bandana
    if(up){p.limb([[21,29],[12,22],[8,11]],2.4,1.6,hide);p.limb([[39,29],[48,22],[52,11]],2.4,1.6,hide);for(const x of[7,52]){p.rect(x-1,7,1,4,hide[3]);p.rect(x+1,7,1,4,hide[3]);}}
    else{p.limb([[21,30],[15,36],[24,33]],2.2,1.6,hide);p.limb([[39,30],[46,37],[52,31]],2.2,1.6,hide);}
    p.limb([[22,36],[16,43],[18,49]],1.6,1.2,dark);p.limb([[38,36],[44,43],[42,49]],1.6,1.2,dark);
    p.outline();}));
  const starIcon=on=>once('si'+on,()=>pxCanvas(12,12,p=>{const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?2.2:5;pts.push([5.5+Math.cos(a)*r,6+Math.sin(a)*r]);}p.poly(pts,on?'#60f0e0':'#ffd048');p.set(5,3,'#ffffff');p.outline('#12141f');}));
  const micStand=()=>once('mic',()=>pxCanvas(16,44,p=>{p.rect(7,8,2,32,'#9098b0');p.rect(7,8,1,32,'#d8dce8');p.rect(2,40,12,2,'#707890');p.ball(8,5,3.4,3.6,'#505868',{spec:true});p.outline();}));

  /** The drummer: an elephant beetle, very big, very shy. arm: 0 both up · 1 left down · 2 right down */
  const drummer=arm=>once('dr'+arm,()=>pxCanvas(72,62,p=>{const cx=36,fur=ramp('#c08438'),shell=ramp('#8a4c20'),horn=ramp('#4a3020');
    p.ball(cx,46,17,13,shell);p.ball(cx,37,16,11,fur,{dither:.5});
    p.limb([[24,33],[18,27]],3,.8,horn);p.limb([[48,33],[54,27]],3,.8,horn);
    p.ball(cx,29,9,7,fur,{dither:.4});p.limb([[36,26],[36,15],[38,7]],3.2,1.8,horn);p.limb([[38,8],[34,2]],1.8,.8,horn);p.limb([[38,8],[44,4]],1.8,.8,horn);
    for(const x of[30,42]){p.ell(x,28,1.8,2.2,'#181020');p.set(x-1,27,'#fff');}p.rect(33,33,7,1,horn[0]);p.set(27,31,'#f0a080');p.set(45,31,'#f0a080');
    const L=arm===1?[[23,41],[13,43],[12,47]]:[[23,40],[13,36],[13,28]],R=arm===2?[[49,41],[59,43],[60,47]]:[[49,40],[59,36],[59,28]];
    p.limb(L,3,2,fur);p.limb(R,3,2,fur);
    const sl=arm===1?[12,47,22,53]:[13,28,5,18],sr=arm===2?[60,47,50,53]:[59,28,67,18];p.line(...sl,'#f8e8c0',2);p.line(...sr,'#f8e8c0',2);
    p.outline();}));
  /** Drum kit made of acorns, a hollow log and two brass leaves */
  const kit=hit=>once('kit'+hit,()=>pxCanvas(84,44,p=>{const wood=ramp('#d86848'),skin=ramp('#f8ecd0'),brass=ramp('#f0c040'),tom=ramp('#48a8a0');
    p.rect(9,12,1,30,'#8890a8');p.rect(74,12,1,30,'#8890a8');const t=hit?1:0;
    p.poly([[0,11+t*3],[9,8],[19,10-t*2],[10,13]],brass[3]);p.line(1,11+t*3,18,10-t*2,brass[4]);p.poly([[65,10-t*2],[74,8],[83,11+t*3],[74,13]],brass[3]);p.line(66,10-t*2,82,11+t*3,brass[4]);
    for(const x of[25,58]){p.ball(x,17,10,8,tom);p.ball(x,12,10,3.4,skin);p.ring(x,12,10,3.4,brass[2]);}
    p.ball(42,28,17,15,wood);p.ball(42,28,13.5,12,skin,{amb:.35});p.ring(42,28,14,12.4,brass[2]);
    p.sprite(35,23,['.aa..aaaa','aaa.....a','.aa....a.','.aa...a..','.aa...a..','.aa..a...','aaaa.a...'],{a:'#c83848'});p.outline();}));

  /** The bassist: a tent caterpillar still wearing the leaf he was hiding in. f: 0/1 plucking */
  const bassist=f=>once('ba'+f,()=>pxCanvas(60,64,p=>{const blue=ramp('#3c5c98'),fuzz='#f0a040',leaf=ramp('#5cb048'),wood=ramp('#e07830');
    const seg=[[28,58,8,6],[30,51,9,6.5],[30,43,9.5,7],[28,35,9.5,7],[28,27,9,6.5]];
    for(const[x,y,r]of seg)for(const s of[-1,1]){p.line(x+s*r,y,x+s*(r+4),y-2,fuzz);p.line(x+s*r,y+2,x+s*(r+3),y+3,fuzz);}
    for(const[x,y,rx,ry]of seg){p.ball(x,y,rx,ry,blue);p.rect(x-1,y-2,3,3,'#f0f4ff');p.set(x,y+1,'#f0f4ff');p.rect(x-5,y-1,1,2,'#f8c848');p.rect(x+5,y-1,1,2,'#f8c848');}
    p.gpoly([[14,31],[28,36],[43,29],[46,36],[30,42],[12,38]],leaf,{from:[14,28],to:[40,44]});p.line(15,34,29,39,leaf[1]);p.line(29,39,44,33,leaf[1]);
    p.ball(28,17,10,9,blue);for(const x of[20,24,28,32,36])p.line(x,10,x+(x-28)*.3,5+Math.abs(x-28)*.3,fuzz);
    for(const x of[24,32]){p.ell(x,17,2.2,2.6,'#f8f8ff');p.rect(x,17,1,2,'#181428');p.rect(x-2,14,5,2,blue[2]);}p.rect(26,22,5,1,'#181428');  // half-closed eyes: he's a bassist
    p.line(20,51,50,30,'#5a3820',3);p.line(20,50,50,29,'#c89858',1);p.rect(49,26,5,4,wood[1]);p.set(48,26,'#fff');p.set(53,25,'#fff');
    p.ball(20,51,8,6,wood);p.ball(15,55,4,4,wood);p.rect(18,50,4,2,'#402010');p.outline();
    p.limb([[36,40],[44,40],[43,34]],2,1.6,blue);p.limb([[20,40],[13,43],[f?21:17,f?50:47]],2,1.6,blue);}));

  /** A crowd bug seen from behind. s: size in pixels across, up: arms in the air */
  const fan=(kind,s,up,lit)=>once('fan'+kind+'_'+s+up+lit,()=>pxCanvas(s*2,s*2,p=>{const k=s/18,cx=s-.5,by=s*2,B=(x,y,rx,ry,c,o)=>p.ball(cx+x*k,by+y*k,rx*k,ry*k,c,o),Ln=(a,b,c,d,col)=>p.line(cx+a*k,by+b*k,cx+c*k,by+d*k,col,Math.max(1,1.6*k));
    const c=['#d84838','#5878c8','#e8a830','#48a060','#8a58b8','#a86838'][kind];
    const arms=()=>{for(const q of[-1,1])if(up){Ln(q*7,-8,q*11,-19,'#3a3048');B(q*11,-20,1.6,1.6,'#ffe080');}else Ln(q*7,-6,q*11,-3,'#3a3048');};
    if(kind===2){for(const q of[-1,1])B(q*9,-10,6,8,'#f8e0a0');}           // moth wings
    arms();B(0,-5,9,9,c);p.clip();if(kind===0){for(const[x,y]of[[-4,-8],[4,-8],[-5,-3],[5,-3]])B(x,y,1.8,1.8,'#281820');}
    if(kind===2||kind===5)for(const y of[-9,-5,-1])p.rect(0,by+y*k,s*2,Math.max(1,1.6*k),'#4a3020');else p.rect(cx,0,1,s*2,'#281820');p.unclip();
    B(0,-15,5.5,4.6,kind===1?'#5878c8':'#4a3c50');
    if(kind===1||kind===5){Ln(-3,-18,-6,-24,'#3a3048');Ln(3,-18,6,-24,'#3a3048');Ln(-6,-24,-3,-25,'#3a3048');Ln(6,-24,3,-25,'#3a3048');}   // horns
    else{Ln(-2,-19,-5,-24,'#3a3048');Ln(2,-19,5,-24,'#3a3048');}
    p.outline();
    // backlit: mostly shadow, a rim of stage colour on top
    const src=p.d.slice();p.each((x,y,[r,g,b])=>{const edge=y>0&&!(src[(y-1)*p.w+x]>>>24)&&(r+g+b)>60;return edge?mixHex(SHADE[lit],LIT[lit],.62):mixHex(rgbHex(r,g,b),SHADE[lit],.7);});}));
  const LIT=['#ffb0a0','#ff90d8','#90c8ff','#ffe890'],SHADE=['#2a1c48','#3a1450','#101c50','#5a2848'];

  /** Which light the stage is in: 0 dusk · 1 chorus · 2 solo · 3 finale */
  const SKIES=[['#241c50','#43286e','#7c3a86','#c4587c','#f49468'],['#2c1258','#6a1e86','#c03894','#f46c80','#ffc070'],['#0a1038','#142460','#24489c','#4880cc','#98ccf0'],['#5a2070','#b03c80','#f07858','#ffb850','#fff0a8']];
  const sky=m=>once('sky'+m,()=>pxCanvas(W,HH,p=>{const c=SKIES[m];
    for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const v=clamp(y/112,0,1)*4,i=Math.floor(v),f=v-i;p.d[y*W+x]=c32(c[Math.min(4,i+((f-.5)*2.4+.5>BAYER[((y&3)<<2)|(x&3)]?1:0))]);}
    const r=seeded(17+m);for(let i=0;i<(m===3?14:46);i++){const x=r()*W,y=r()*62;p.set(x,y,r()>.7?'#ffffff':'#d8c8f0');if(r()>.86){p.set(x-1,y,'#a890d0');p.set(x+1,y,'#a890d0');p.set(x,y-1,'#a890d0');p.set(x,y+1,'#a890d0');}}
    p.ball(194,40,17,17,ramp(m===3?'#fff0b0':'#e8e0f8'),{amb:.35});p.clip();for(const[x,y,s]of[[188,36,3.5],[199,45,2.6],[198,31,1.8]])p.ell(x,y,s,s,m===3?'#f8dc90':'#c8bce4');p.unclip();
    // cloud banks: far ones take the sky's colour, near ones catch the light
    for(const[base,mix,n,size]of[[64,.6,11,14],[80,.3,9,19]]){const rr=ramp(mixHex(['#d890b0','#e878b8','#5c88d8','#ffd890'][m],c[2],mix));for(let i=0;i<n;i++){const x=(i+.5)*W/n+r()*10-5,s=size*(.6+r()*.6);p.ball(x,base+4+r()*6,s*1.25,s*.8,rr,{dither:.5});}}
    // the cloud floor the crowd stands on
    const fl=ramp(mixHex(SHADE[m],c[2],.35));for(let y=108;y<HH;y++)for(let x=0;x<W;x++)p.d[y*W+x]=c32(fl[1]);
    for(let i=0;i<34;i++){const y=112+i*3.2,x=r()*W;p.ball(x,y+6,16+r()*16,7+r()*4,[fl[0],fl[0],fl[1],fl[1],fl[2]]);}
  }));

  /** Deck, speaker stacks (mushrooms on top, obviously) and the lamp branch */
  const stage=()=>once('stage',()=>pxCanvas(W,HH,p=>{const wood=ramp('#a86a48'),lip=ramp('#6a3c44'),bark=ramp('#5c4038');
    p.gpoly([[22,80],[218,80],[239,103],[1,103]],[wood[1],wood[2],wood[3]],{from:[120,104],to:[120,78]});
    for(let i=-9;i<=9;i++)p.line(120+i*11,80,120+i*13.4,102,wood[1]);p.rect(22,80,197,1,wood[4]);
    p.grect(0,103,W,8,lip);p.rect(0,103,W,1,'#f0b080');for(let x=5;x<W;x+=12){p.rect(x,106,3,3,'#f8d860');p.set(x,106,'#ffffff');}
    p.limb([[-4,20],[40,25],[90,22],[150,25],[200,21],[244,26]],3.4,3,bark);p.limb([[60,24],[70,17],[82,14]],2,1,bark);p.limb([[170,24],[160,18],[150,16]],2,1,bark);
    for(const[x,y,a]of[[84,13,-.5],[78,17,.6],[148,15,.4],[156,19,-.6],[10,18,.3],[232,22,-.3],[120,20,.2]])p.ball(x,y,6,3,ramp('#58a050'),{rot:a});
    p.outline('#241428');}));
  const speaker=k=>once('spk'+k,()=>pxCanvas(34,60,p=>{const box=ramp('#4a4060'),cap=ramp('#e05058');p.grect(3,18,28,40,box);p.rect(3,18,28,1,box[4]);p.rect(3,38,28,1,box[0]);
    for(const y of[28,48]){p.ell(17,y,8.5,8.5,'#1a1628');p.ball(17,y,6.5+k,6.5+k,ramp('#7868a0'));p.ell(17,y,2.4+k*.5,2.4+k*.5,'#d8c8f0');}
    p.ball(17,14,14,9,cap);p.clip();p.rect(0,17,34,1,cap[0]);for(const[x,y,s]of[[11,9,2.4],[21,8,1.8],[25,13,2],[15,14,1.4]])p.ell(x,y,s,s,'#fff4e0');p.unclip();p.rect(5,18,24,2,'#f8e8d0');p.outline();}));
  const LAMPS=[[34,26],[84,24],[156,26],[208,24]];
  const firefly=c=>once('ff'+c,()=>pxCanvas(16,16,p=>{p.ball(4,4,4,2.4,'#c8e0f0',{rot:.5});p.ball(11,4,4,2.4,'#c8e0f0',{rot:-.5});p.ball(7.5,5,3,3,'#503040');p.ball(7.5,10,3.6,4,ramp(c),{amb:.45});p.rect(6,9,2,2,'#ffffff');p.outline();}));

  // ── the highway: lanes seen in perspective, vanishing behind the singer ──
  const VPY=66,TOPY=101,HW=.76,HISY=132;let HITY=174,DMAX=(HITY-VPY)/(TOPY-VPY);
  /** On touch the rings move up a little, so that the thumb pads never cover them. */
  const aim=y=>{if(y!==HITY){HITY=y;DMAX=(HITY-VPY)/(TOPY-VPY);}};
  const half=y=>(y-VPY)*HW,laneX=(l,y)=>120+(l-1.5)*half(y)/2;
  /** t: 0 at the hit line, 1 as a note appears, <0 after passing → screen y (true perspective) */
  const roadY=t=>VPY+(HITY-VPY)/(1+(DMAX-1)*Math.max(-.32,t));
  const road=k=>once('road'+k,()=>pxCanvas(W,HH,p=>{const[a,b,e,g]=[['#1c1438','#2a1e50','#8068d8','#d0b8ff'],['#183848','#1c5060','#40e0d0','#e0fff8']][k];
    for(let y=TOPY;y<HH;y++){const h=half(y);for(let l=0;l<4;l++){const x0=Math.round(120-h+l*h/2),x1=Math.round(120-h+(l+1)*h/2);p.rect(x0,y,x1-x0,1,(l&1?a:b)+'ee');}
      for(let l=1;l<4;l++)p.set(120-h+l*h/2,y,e+'88');const w=1+(y-TOPY)/34;p.rect(120-h-w,y,w,1,e);p.rect(120+h,y,w,1,e);p.set(120-h-w,y,g);p.set(120+h+w-1,y,g);}}));
  const ARROW={left:[[-6,0],[1,-4],[1,-1.5],[6,-1.5],[6,1.5],[1,1.5],[1,4]],right:[[6,0],[-1,-4],[-1,-1.5],[-6,-1.5],[-6,1.5],[-1,1.5],[-1,4]],up:[[0,-4.6],[7,.2],[2.4,.2],[2.4,4.4],[-2.4,4.4],[-2.4,.2],[-7,.2]],down:[[0,4.6],[7,-.2],[2.4,-.2],[2.4,-4.4],[-2.4,-4.4],[-2.4,-.2],[-7,-.2]]};
  /** A note gem at size step 0…12 (12 = on the hit line) */
  const gem=(l,z,star)=>once('gem'+l+'_'+z+star,()=>{const k=.3+z*.7/12,w=Math.ceil(38*k),h=Math.ceil(25*k);return pxCanvas(w+2,h+2,p=>{const c=ramp(star?'#40d8d8':COL[l]),cx=w/2+.5,cy=h/2;
    p.ball(cx,cy+3*k,17*k,8.5*k,[c[0],c[0],c[1]]);p.ball(cx,cy,17*k,8.5*k,[c[1],c[2],c[2],c[3]]);p.ring(cx,cy,17*k,8.5*k,c[4]);if(z>2)p.poly(ARROW[LANES[l]].map(([x,y])=>[cx+x*k*1.25,cy+y*k*1.25]),'#ffffff');p.outline('#140c24');});});
  /** The four targets on the hit line. s: 0 idle · 1 pressed · 2 hit */
  const target=(l,s)=>once('tg'+l+s,()=>pxCanvas(44,26,p=>{const c=ramp(COL[l]);p.ball(22,14,19,9.5,s===2?[c[3],c[4],'#ffffff']:[c[0],c[1]]);p.ball(22,s?14:12,16,7.5,s===2?['#ffffff',c[4]]:s?[c[2],c[3]]:['#201838','#30264c']);p.ring(22,s?14:12,16,7.5,c[s?4:3]);
    p.poly(ARROW[LANES[l]].map(([x,y])=>[22+x*1.2,(s?14:12)+y*1.2]),s===1?'#ffffff':s===2?c[1]:c[3]);p.outline('#140c24');}));
  /** Thumb-sized pads along the bottom on touch screens */
  const padArt=(l,s)=>once('pad'+l+s,()=>pxCanvas(60,38,p=>{const c=ramp(COL[l]);p.grect(1,1,58,36,[c[0],c[0]]);p.grect(1,s?4:1,58,s?33:31,s?[c[3],c[4]]:[c[1],c[2],c[3]]);p.rect(3,s?4:1,54,1,c[4]);p.poly(ARROW[LANES[l]].map(([x,y])=>[30+x*1.9,(s?20:17)+y*1.9]),'#ffffff');p.outline('#140c24');}));

  /** You, on guitar. The guitar is a red beetle wing with a neck. */
  const guitar=f=>once('gt'+f,()=>pxCanvas(28,18,p=>{const r=ramp('#e03848');p.line(12,11,25,3,'#6a4428',2);p.line(12,10,25,2,'#d8a868');p.rect(23,0,4,4,'#40283c');p.ball(7,12,6,4.6,r,{spec:true});p.ball(13,10,3.5,3.4,r);p.line(5,12,12,10,'#fff0d0');p.outline();p.ball(f?10:9,f?13:9,1.8,1.8,'#f4c8a0');p.ball(19,6,1.8,1.8,'#f4c8a0');}));
  const riser=()=>once('riser',()=>pxCanvas(34,16,p=>{p.ball(17,11,7,5,'#f0e0c8');p.ball(17,6,15,5.5,ramp('#48a0c0'));p.clip();p.ell(9,5,2.4,1.4,'#d8f4f8');p.ell(23,4,2,1.2,'#d8f4f8');p.ell(17,9,2.4,1.2,'#d8f4f8');p.unclip();p.outline();}));

  // ── THE HUM ── the camera falls through the cloud: the sleeping world below, and what holds it up
  const EARTH=112;                                     // y of the ground line in the picture
  const earth=()=>once('earth',()=>pxCanvas(W,HH,p=>{const r=seeded(4);
    for(let y=0;y<HH;y++)for(let x=0;x<W;x++){const v=clamp(y/EARTH,0,1)*3,i=Math.floor(v);p.d[y*W+x]=c32(['#0a0c26','#0c1230','#101a3c','#16264a'][Math.min(3,i+((v-i)*2.2-.6>BAYER[((y&3)<<2)|(x&3)]?1:0))]);}
    for(let i=0;i<40;i++)p.set(r()*W,r()*80,r()>.6?'#c8d8ff':'#5868a0');
    const hill=(b,a,f,q,c)=>{for(let x=0;x<W;x++){const h=b+Math.sin(x*f+q)*a+Math.sin(x*f*2.3+q)*a*.4;for(let y=Math.round(h);y<HH;y++)p.set(x,y,c);}};
    hill(84,9,.021,1,'#121d3a');hill(97,6,.03,4,'#0f1830');
    const dk='#0a1024',tree=(x,s)=>{p.rect(x-1,EARTH-s*1.2,3,s*1.3,dk);p.ell(x,EARTH-s*1.7,s*.75,s*.7,dk);p.ell(x-s*.5,EARTH-s*1.3,s*.5,s*.45,dk);p.ell(x+s*.5,EARTH-s*1.35,s*.5,s*.45,dk);};
    const house=(x,w,h)=>{p.rect(x,EARTH-h,w,h+2,dk);p.poly([[x-4,EARTH-h+1],[x+w/2,EARTH-h-w*.55],[x+w+4,EARTH-h+1]],dk);p.rect(x+w-6,EARTH-h-w*.5,3,8,dk);p.rect(x+w/2-2,EARTH-h+4,4,4,'#f8c860');};
    const shroom=(x,s)=>{p.rect(x-s*.15,EARTH-s,s*.35,s+2,dk);p.ell(x,EARTH-s,s*.7,s*.42,dk);p.rect(x-s*.7,EARTH-s+1,s*1.4,s*.2,dk);};
    for(const[x,s]of[[14,17],[40,12],[118,13],[134,20],[214,16],[232,22]])tree(x,s);house(60,18,12);house(88,16,10);house(158,20,13);for(const[x,s]of[[186,24],[200,13],[106,8]])shroom(x,s);
    for(let y=EARTH;y<HH;y++)for(let x=0;x<W;x++){const d=(y-EARTH)/(HH-EARTH);p.d[y*W+x]=c32(['#101020','#0d0d1c','#0a0a18','#080814'][clamp(Math.floor(d*4+(BAYER[((y&3)<<2)|(x&3)]-.5)*.5),0,3)]);}
    for(let i=0;i<26;i++)p.ell(r()*W,EARTH+10+r()*92,2+r()*3,1+r()*2,'#15152c');p.rect(0,EARTH,W,1,'#223058');
    for(let i=0;i<15;i++)p.ball(i*17+r()*6,-3+r()*4,15,8+r()*5,['#080a20','#0a0c26','#0e1230']);}));   // the underside of our cloud
  /** Everything alive that the threads tie together: [x, y of its middle, how far it spreads] */
  const LIVES=[[14,88,8],[40,96,6],[69,104,0],[96,105,0],[106,105,3],[118,94,6],[134,80,10],[168,103,0],[186,90,8],[200,100,4],[214,90,7],[232,78,9]];
  /** Threads of mycelium as single pixels in the order they grow: [x,y,birth 0…1,tone] */
  const threads=()=>once('threads',()=>{const r=seeded(23),out=[],rand=(a,b)=>a+(b-a)*r(),turn=(a,to,k)=>a+Math.atan2(Math.sin(to-a),Math.cos(to-a))*k;
    const walk=(x,y,a,t,w,goal,len=170)=>{while(len-->0&&t<1){a+=(r()-.5)*.5;if(goal)a=turn(a,Math.atan2(goal[1]-y,goal[0]-x),.1);
        x+=Math.cos(a);y+=Math.sin(a);if(x<-6||x>W+6||y<EARTH+2||y>HH+4)break;out.push([x|0,y|0,t,w]);if(w>1)out.push([(x|0)+1,y|0,t,w]);t+=.0044;
        if(goal&&Math.hypot(goal[0]-x,goal[1]-y)<3)break;if(w>0&&r()<.03)walk(x,y,a+(r()<.5?-1:1)*rand(.6,1.1),t,w-1,null,rand(16,60));}return Math.min(.8,t);};
    for(const[x,top,wide]of LIVES){const t=walk(120+(x-120)*.55+rand(-8,8),HH+2,-Math.PI/2,rand(0,.06),2,[x,EARTH+2]);
      for(let y=EARTH+2;y>top;y--)out.push([x,y,t+(EARTH-y)*.004,1]);                               // up the stem…
      for(let k=0;k<wide;k++){const a=-Math.PI/2+(k/(wide-1)-.5)*2.6,y0=top+rand(0,(EARTH-top)*.3);let px=x,py=y0,q=a;for(let i=0;i<wide*1.1;i++){q+=(r()-.5)*.5;px+=Math.cos(q);py+=Math.sin(q);out.push([px|0,py|0,t+(EARTH-top)*.004+i*.008,i%5===4?2:0]);}}}   // …and out into the leaves
    for(let i=0;i<7;i++)walk(rand(0,W),HH+2,-Math.PI/2+rand(-.6,.6),rand(0,.2),1);
    return out.map(q=>[q[0],q[1],Math.min(.999,q[2]),q[3]]).sort((a,b)=>a[2]-b[2]);});
  const TONE=['#1c6a72','#3cc4ac','#c8fff0'];

  // ── the game ──
  const PADY=372;                                       // touch pads start here (screen units)
  const EMO={PERFECT:'#ffe070',GOOD:'#90f0a0',EARLY:'#80d8ff',LATE:'#ffb070',MISS:'#a8a8c0'};
  MiniFrame.define('cicada',{
    title:'THE GIG',strict:true,sub:'Hit every note as it lands on its ring.',
    how:[
      {name:'Play',keys:LANES,touch:'tap the lanes',pic(g,t){g.drawImage(sky(1),-60,-50);g.drawImage(road(0),-95,-158);const k=(t%50)/50;for(const[l,o]of[[1,0],[2,.5]]){const z=(k+o)%1;g.drawImage(target(l,z>.84?2:0),4+(l-1)*20-10,14);if(z<.84)g.drawImage(gem(l,Math.round(4+z*9),''),4+(l-1)*20-8+(1-z)*(l===1?8:-6),-14+z*32);}}},
      {name:'Star power',keys:['a'],touch:'tap the star',pic(g,t){g.drawImage(sky(2),-20,-40);g.drawImage(seventeen(t%40<20?2:1),-5,-4+(t%40<20?-2:0));}},
    ],
    /** What the crowd makes of it from the first chorus on: a share of every gain, more than every loss; a phrase of the solo right, or wrong
     *  (for every note that was still to come, and one more: five right and one wrong is not the end); and how full the place is when a lost gig picks up again at the chorus */
    TOUGH:{hit:.2,miss:1.5,right:10,wrong:19,again:78},
    reset(){
      this.f=-70;this.clock=this.clock||0;this.notes=buildNotes(this.easy);this.next=0;this.pops=[];this.parts=new MiniFrame.Parts();
      this.score=0;this.combo=0;this.best=0;this.crowd=55;this.star=0;this.starT=0;this.hits=0;this.perfects=0;
      this.mood=0;this.was=0;this.moodT=0;this.press=[0,0,0,0];this.glow=[0,0,0,0];this.finger=-1;this.drum=0;this.lag=0;this.count=0;this.strum=0;this.sing=0;this.say=null;this.over=null;this.boo=0;
      this.calls=CALLS.map((at,i)=>({at,bar:i*2,seq:phrase(at.length),n:0,st:0}));this.his=[0,0,0,0];
      if(this.again){this.f=11*BAR-LEAD-1;this.count=BEAT*3;this.part=PARTS[1];this.crowd=this.TOUGH.again;this.notes=this.notes.filter(n=>n.f>=11*BAR);}   // a lost gig picks up where it got serious
      this.total=this.notes.filter(n=>!n.auto).length+CALLS.join().split(',').length;this.max=0;for(let i=0;i<this.total;i++)this.max+=100*Math.min(4,1+Math.floor(i/10));
      const r=seeded(9);this.fans=[];for(const[y,s]of[[123,10],[137,13],[156,16],[181,19],[213,23]])for(const side of[-1,1])for(let x=120+side*(half(y-s)+s*.55);x>-s&&x<W+s;x+=side*s*1.5)this.fans.push({x:x+r()*3-1,y:y+r()*4,s,k:Math.floor(r()*6),o:r(),hop:r()});
    },
    rest(){this.clock++;this.parts.tick();if(this.over)this.fireworks();},

    // ── one frame ──
    tick(){this.clock++;this.parts.tick();if(this.count>0)return this.countIn();const f=++this.f;this.moodT++;
      for(const k of['drum','strum','sing','boo'])if(this[k])this[k]--;for(let i=0;i<4;i++){if(this.press[i])this.press[i]--;if(this.glow[i])this.glow[i]--;if(this.his[i])this.his[i]--;}
      for(const p of this.pops)p.t++;this.pops=this.pops.filter(p=>p.t<34);if(this.say&&--this.say.n<=0)this.say=null;
      if(this.over)return this.ending();
      const part=partAt(Math.max(0,f));if(part!==this.part)this.enterPart(part);
      const s=f+LEAD;if(s>=0&&s%BEAT===0){const q=partAt(s);Band.beat(q,s/BEAT-q[1]*4,this.crowd/100);}
      if(f>=0&&f%BEAT===0)this.onBeat(f/BEAT-part[1]*4,part);
      this.readInput(f);this.runNotes(f);if(part[0]==='solo')this.solo(f-SOLO);
      if(this.starT>0)this.starT--;else if(this.easy&&this.star>=1)this.unleash();
      if(f>LAST-BAR+20)this.fireworks();
      if(f>CAN_FAIL&&this.crowd<=0){this.over={win:false,n:0};this.shout("Seventeen years I waited. I can wait four more minutes.",112);Sfx('deny');}
      else if(f>=LAST)this.over={win:true,n:0};},
    onBeat(b,part){const n=part[0];
      if(b&1)this.drum=12;else if(n!=='hum')this.drum=6;if((n==='chorus'||n==='finale')&&b%8===0)Sfx('crowd',{v:.5*this.crowd/100});},
    /** After a pause the road rolls back three beats, and the sticks count you in again. */
    resume(){const n=this.notes.find(n=>!n.st&&!n.auto&&n.f>=this.f-9);if(!this.over&&(n&&n.f-this.f<BEAT*4||this.part&&this.part[0]==='solo')){this.pops=[];this.count=BEAT*3+(this.f+BEAT*99)%BEAT;}},
    countIn(){const v=this.f-this.count+1+LEAD;if((v+BEAT*99)%BEAT===0&&this.count>LEAD)Sfx('gig sticks',{in:wait()});this.count--;for(let i=0;i<4;i++)if(Input.pressed(LANES[i]))this.press[i]=8;},
    enterPart(p){this.part=p;const m={intro:0,verse:0,chorus:1,solo:2,hum:2,finale:3,end:3}[p[0]];if(m!==this.mood){this.was=this.mood;this.mood=m;this.moodT=0;}
      if(p[4])this.shout(p[4],110);
      if(p[0]==='chorus'||p[0]==='finale'){Fx.flash(p[0]==='finale'?'#fff8d0':'#ffd0f0',p[0]==='finale'?34:16);Fx.shake(5,16);for(let i=0;i<70;i++)this.confetti();}
      if(this.easy&&p[0]==='finale'&&this.hits>this.total*.12)this.crowd=Math.max(this.crowd,45);},     // the Hum brings everybody back (if there ever was anybody)
    shout(t,n){this.say={t,n};this.sing=n>60?40:20;},
    confetti(){this.parts.add(rnd(W),rnd(-30,20),{vx:rnd(-.5,.5),vy:rnd(.5,1.5),g:.006,life:rint(90,170),k:'bit',c:pick(['#f05878','#4aa8f4','#58d070','#f8d048','#ffffff'])});},
    fireworks(){if(this.over&&!this.over.win)return;if(this.clock%16===0){const x=rnd(24,W-24),y=rnd(22,70),c=pick([['#ffe070','#fff8d0'],['#ff80b0','#ffd0e8'],['#80e0ff','#e0f8ff'],['#90f0a0','#e8ffe0']]);this.parts.burst(x,y,26,2,{c,g:.025,drag:.96,life:44,k:'spark'});}if(this.clock%3===0)this.confetti();},
    ending(){const o=this.over;o.n++;if(o.win){if(o.n===1){Sfx('crowd');Sfx('applause');}this.crowd=100;}
      if(o.n<(o.win?70:110))return;
      const acc=Math.round(this.hits/this.total*100),stars=o.win?acc>=90?3:acc>=70?2:1:0;
      this.finish({win:o.win,score:this.score,max:this.max,stars,title:o.win?['','THEY CLAPPED!','WHAT A SHOW!','LEGENDARY!'][stars]:'TOUGH CROWD',
        quote:o.win?['','"Not bad for somebody who was asleep."','"Kid. The moon was nodding along."','"Seventeen years\' sleep. Worth it."'][stars]:['"Even I need a second go. Mine takes seventeen years."','"Kid. I have been booed by moss. You get up again."','"Listen with the knees. Then play with the knees."'][boos++%3],
        lines:[['Notes hit',acc+'%'],['Perfect',this.perfects],['Longest combo',this.best]]});},

    // ── playing ──
    gain(n){this.crowd=Math.min(100,this.crowd+n*(this.easy||this.f<CAN_FAIL?1:this.TOUGH.hit));},
    lose(n){const hard=this.f>=CAN_FAIL;this.crowd=Math.max(hard?0:Math.min(this.crowd,14),this.crowd-n*(hard&&!this.easy?this.TOUGH.miss:1));},
    /** His bar, your bar, his bar. t: frames since the solo began. The turn is yours from the last note he plays until his next bar. */
    solo(t){const c=this.calls[t/BAR>>1],u=t-c.bar*BAR;if(c.st)return;
      if(u===0){this.shout('Mine.',c.at[c.at.length-1]*STEP+6);this.turn=null;}
      for(let i=0;i<c.at.length;i++)if(u===c.at[i]*STEP){const l=c.seq[i],x=laneX(l,HITY);this.his[l]=13;this.sing=12;Band.lead(TUNE[l],STEP*1.4,false,.9);this.parts.add(x,HISY,{k:'ring',s:26,flat:.5,c:COL[l],life:16});this.parts.burst(x,HISY-3,5,1.4,{c:[COL[l],'#fff'],vy:-.8,g:.08,life:20,k:'spark',flat:.7});}
      if(u===c.at[c.at.length-1]*STEP+8){this.turn=c;this.shout('Yours.',2*BAR-u);Input.buzz(8);}
      if(u===2*BAR-1)this.judge(c,false);},
    reply(l){const c=this.turn,x=laneX(l,HITY);if(c.seq[c.n]!==l)return this.judge(c,false);
      c.n++;this.hits++;this.combo++;this.best=Math.max(this.best,this.combo);this.score+=60*this.mult*(this.starT?2:1);this.glow[l]=14;Band.lead(TUNE[l],STEP*1.4,true);Input.buzz(6);this.parts.burst(x,HITY-3,8,1.8,{c:[COL[l],'#fff'],vy:-1.1,g:.09,life:24,k:'spark',flat:.7});this.parts.add(x,HITY-2,{k:'ring',s:24,flat:.5,c:COL[l],life:16});
      if(c.n===c.seq.length)this.judge(c,true);},
    judge(c,ok){c.st=ok?1:2;this.turn=null;this.say=null;this.pops=[];
      if(ok){this.crowd=Math.min(100,this.crowd+this.TOUGH.right);this.sing=26;Sfx('crowd',{v:.7});this.pops.push({w:'YEAH!',x:240,y:250,c:'#ffe070',t:0,big:1});for(let i=0;i<30;i++)this.confetti();}
      else{this.crowd=Math.max(0,this.crowd-(this.easy?10:this.TOUGH.wrong*Math.min(c.seq.length,c.seq.length-c.n+1)));this.combo=0;this.boo=44;Sfx('deny');Fx.shake(3,10);this.pops.push({w:'NOPE.',x:240,y:250,c:EMO.MISS,t:0,big:1});}},
    get mult(){return Math.min(4,1+Math.floor(this.combo/10));},
    laneAt(x,y){return y>=PADY?clamp(Math.floor(x/120),0,3):clamp(Math.floor((x/2-120)/(half(Math.max(y/2,140))/2)+2),0,3);},
    /** Buttons, pads and up to two thumbs all become "lane l was struck". */
    readInput(f){const struck=[],h=Input.hold,p=h||Input.tap;
      for(let i=0;i<4;i++)if(Input.pressed(LANES[i]))struck.push(i);
      if(h){const l=h.y>236?this.laneAt(h.x,h.y):-1,jump=this.at&&Math.hypot(h.x-this.at.x,h.y-this.at.y)>24;if(l>=0&&(l!==this.finger||jump))struck.push(l);this.finger=l;this.at={x:h.x,y:h.y};}
      else{if(Input.tap&&!this.at&&p.y>236)struck.push(this.laneAt(p.x,p.y));this.finger=-1;this.at=null;}
      if(Input.pressed('a'))this.unleash();
      for(const l of struck)this.strike(l,f);},
    down(l){return Input.held(LANES[l])||this.finger===l;},
    /** How far off a hit may be, in frames: early and late. `lag` is how late this player usually is, because of a slow
     *  screen, wireless headphones or simply waiting to see the note land. The judge learns it and allows for it. */
    get early(){return this.easy?14:9;},
    get late(){return(this.easy?15:13)+this.lag*.5;},
    near(f,ok){let b=null;for(let i=this.next;i<this.notes.length;i++){const n=this.notes[i],late=f-n.f;if(-late>this.early)break;if(!n.st&&!n.auto&&late<=this.late&&ok(n.lane)&&(!b||Math.abs(late-this.lag)<Math.abs(f-b.f-this.lag)))b=n;}return b;},
    strike(l,f){this.press[l]=8;this.strum=6;if(this.turn)return this.reply(l);const n=this.near(f,q=>q===l);
      if(!n){if(this.part&&this.part[2]&&this.near(f,()=>true)){this.lose(this.easy?.4:.9);Sfx('click');}return;}
      const raw=f-n.f,off=raw-this.lag,perfect=Math.min(Math.abs(raw),Math.abs(off))<=(this.easy?6:4),word=perfect?'PERFECT':raw<-6?'EARLY':off>6?'LATE':'GOOD';n.st=1;n.ring=n.len;this.lag=clamp(this.lag+off*.14,-1,8);
      this.combo++;this.best=Math.max(this.best,this.combo);this.hits++;if(perfect)this.perfects++;
      this.score+=(perfect?100:60)*this.mult*(this.starT?2:1);this.gain((perfect?2:1.4)*(this.starT?1.6:1));
      if(!this.starT&&this.star<1){this.star=Math.min(1,this.star+(perfect?.034:.022));if(this.star>=1&&!this.easy)Sfx('star');}
      Band.lead(n.m,n.len||STEP*1.6,perfect);this.sing=Math.max(this.sing,8);this.glow[l]=14;this.pop(word,l);
      const x=laneX(l,HITY),c=[COL[l],'#ffffff',COL[l]];this.parts.burst(x,HITY-3,perfect?16:8,perfect?2.6:1.8,{c,vy:-1.1,g:.09,life:24,k:'spark',flat:.7});this.parts.add(x,HITY-2,{k:'ring',s:perfect?30:20,flat:.5,c:perfect?'#ffffff':COL[l],life:16});
      if(perfect)this.parts.add(x+rnd(-8,8),HITY-10,{k:'note',vy:-.9,vx:rnd(-.3,.3),life:40,c:COL[l]});Input.buzz(perfect?10:5);
      if(this.combo%25===0){this.pops.push({w:this.combo+' COMBO!',x:240,y:270,c:'#ffe070',t:0,big:1});Sfx('timing_perfect');for(let i=0;i<24;i++)this.confetti();}},
    pop(w,l){this.pops=this.pops.filter(p=>p.big||p.l!==l);this.pops.push({w,l,x:laneX(l,HITY)*2,y:300,c:EMO[w],t:0});},
    runNotes(f){if(this.easy)for(let i=this.next;i<this.notes.length&&this.notes[i].f<=f+LEAD;i++){const n=this.notes[i];if(n.auto&&n.f===f+LEAD)Band.lead(n.m,n.len||STEP*1.6,false,.45,wait());}   // the band plays the notes you were spared
      while(this.next<this.notes.length&&this.notes[this.next].f+this.notes[this.next].len<f-40)this.next++;
      for(let i=this.next;i<this.notes.length;i++){const n=this.notes[i];if(n.f>f)break;
        if(n.auto){if(n.f===f)this.sing=8;continue;}
        if(!n.st&&f-n.f>this.late){n.st=2;if(!this.starT)this.combo=0;this.lose(this.starT?0:this.easy?1.4:3.4);this.pop('MISS',n.lane);}
        else if(n.ring&&f<n.f+n.len){if(this.down(n.lane)){this.glow[n.lane]=6;if(f%6===0){this.score+=10*this.mult*(this.starT?2:1);this.star=Math.min(1,this.star+(this.starT?0:.003));this.parts.burst(laneX(n.lane,HITY),HITY-3,2,1.6,{c:['#fff',COL[n.lane]],vy:-1.2,g:.08,life:20,k:'spark'});}}else{n.ring=0;}}}},
    unleash(){if(this.star<1||this.starT)return;this.star=0;this.starT=BAR*3;Sfx('powerup');Fx.flash('#b0fff0',18);for(const s of[-1,1])for(let y=110;y<HH;y+=5)this.parts.add(120+s*half(y),y,{vx:s*rnd(.3,1.4),vy:-rnd(.5,1.8),life:40,k:'spark',c:pick(['#40e0d0','#ffffff','#a0fff0'])});},

    // ── painting ──
    paint(hud){this.padsOn=hud;const f=this.f-this.count,g=V,hum=this.part&&this.part[0]==='hum'&&!this.over?f-this.part[1]*BAR:-1;
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
      // how far the camera has fallen (0 stage … 1 roots) during THE HUM
      const fall=hum<0?0:smooth((hum-14)/70)-smooth((hum-3*BAR+20)/50);
      if(fall<.99){g.save();g.translate(0,-Math.round(fall*HH));this.paintStage(g,f,hum);if(hum>=0){g.globalAlpha=smooth(hum/16)*.62;g.fillStyle='#080a20';g.fillRect(0,0,W,HH);g.globalAlpha=1;}g.restore();}
      if(fall>.01){g.save();g.translate(0,Math.round((1-fall)*HH));this.paintRoots(g,hum);g.restore();}
      if(hum<0||hum>3*BAR+20)this.paintRoad(g,f,hum<0?1:smooth((hum-3*BAR-20)/40));
      this.parts.draw(g);MiniFrame.show();
      if(hum<0){if(hud)this.hud(f);}else if(hum>150&&hum<3*BAR-30){X.globalAlpha=smooth((hum-150)/40)*(1-smooth((hum-3*BAR+70)/36));const s='hello, up there.';let x=GW/2-textW(s,28)/2;for(let i=0;i<s.length;i++){TO(s[i],x,74+Math.sin(hum*.07+i*.5)*3,28,'#c8fff0');x+=textW(s[i],28);}X.globalAlpha=1;}},

    paintStage(g,f,hum){const c=this.clock,beat=f<0||this.over?c/BEAT%1:f/BEAT%1,quiet=hum>=0||(this.over&&!this.over.win),jump=quiet?0:1,hop=k=>-Math.round(Math.abs(Math.sin(Math.PI*beat))*k*jump),m=this.mood;
      const big=this.part&&(this.part[0]==='chorus'||this.part[0]==='finale'||this.part[0]==='end');
      g.drawImage(sky(m),0,0);if(this.moodT<24&&this.was!==m){g.globalAlpha=1-this.moodT/24;g.drawImage(sky(this.was),0,0);g.globalAlpha=1;}
      // firefly spotlights
      if(!quiet){g.globalCompositeOperation='lighter';LAMPS.forEach(([x,y],i)=>{const col=['#ff6090','#50b0ff','#60f090','#ffd050'][(i+(big?Math.floor(f/BEAT):0))&3],tx=[48,92,146,196][i]+Math.sin(c*.03+i*1.7)*(big?34:9);g.fillStyle=col;g.globalAlpha=(big?.2:.13)+(1-beat)*.08;for(let yy=y+8;yy<100;yy++){const u=(yy-y)/(100-y),w=3+u*(big?13:16);g.fillRect(Math.round(lerp(x,tx,u)-w),yy,Math.round(w*2),1);}});g.globalAlpha=1;g.globalCompositeOperation='source-over';}
      const sp=!quiet&&beat<.3?1:0;g.drawImage(speaker(sp),-5,43);g.drawImage(speaker(sp),W-29,43);
      g.drawImage(stage(),0,0);
      g.drawImage(drummer(this.drum>7?1:this.drum>0?2:0),110,27+hop(2));g.drawImage(kit(this.drum>8?1:0),104,51);
      g.drawImage(bassist(c%BEAT<14?1:0),172+Math.round(Math.sin(c*Math.PI/BEAT)*jump),39+hop(1));
      const px=46,py=88+hop(big?5:2);g.drawImage(riser(),px-17,85);Chars.draw(g,'player',px,py,'down',0,{});g.drawImage(guitar(this.strum>3?1:0),px-11,py-14);
      g.drawImage(seventeen(this.boo||this.over&&!this.over.win?3:this.over&&this.over.win||(big&&beat<.5)||this.sing>14&&m===2&&!this.say?2:this.sing>2?1:0),62,40+hop(big?4:2));g.drawImage(micStand(),98,58);
      LAMPS.forEach(([x,y],i)=>{const on=!quiet||hum>3*BAR+20+i*BEAT*.7,col=!on?'#58506c':['#ff6090','#50b0ff','#60f090','#ffd050'][(i+(big?Math.floor(f/BEAT):0))&3];g.globalAlpha=on?.3:0;MiniFrame.disc(g,x,y+3,9+(1-beat)*3,9+(1-beat)*3,col);g.globalAlpha=1;g.drawImage(firefly(col),x-8,y-8+Math.round(Math.sin(c*.08+i)));});
      // the crowd: the happier they are, the more of them jump
      if(m===3&&this.web){g.globalCompositeOperation='lighter';g.globalAlpha=.55+.25*Math.sin(c*.08);g.drawImage(this.web,0,EARTH,W,HH-EARTH,0,EARTH,W,HH-EARTH);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
      const joy=this.crowd/100;for(const q of this.fans){const on=q.hop<joy*1.15,up=on&&(big||q.hop<joy*.4),h=quiet?0:Math.abs(Math.sin(Math.PI*((beat+q.o*.22)%1)))*(on?(big?q.s*.62:q.s*.22):0);g.drawImage(fan(q.k,q.s,up&&!quiet?1:0,m),Math.round(q.x-q.s),Math.round(q.y-q.s*2-h));}
    },

    paintRoots(g,n){const th=threads(),grow=clamp((n-40)/110,0,1);g.drawImage(earth(),0,0);
      if(!this.web){this.web=makeCanvas(W,HH);this.webN=0;}const w=this.web.getContext('2d');
      while(this.webN<th.length&&th[this.webN][2]<=grow){const[x,y,,t]=th[this.webN++];w.fillStyle=TONE[t]||TONE[0];w.fillRect(x,y,1,1);}
      g.globalCompositeOperation='lighter';const lit=smooth((n-130)/50),breath=.75+.25*Math.sin(n*.08);
      g.globalAlpha=.35*lit*breath;for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(this.web,dx,dy);g.globalAlpha=1;g.drawImage(this.web,0,0);
      // light runs along the threads and up into everybody
      g.fillStyle='#f0fff8';for(let i=0;i<150;i++){const k=Math.floor((n*1.3+i*th.length/150)%this.webN||0),q=th[k];if(q&&k<this.webN)g.fillRect(q[0],q[1],q[3]>1?2:1,1);}
      LIVES.forEach(([x,y],i)=>{const a=clamp((n-120-i*5)/40,0,1)*breath;if(a<=0)return;for(const[k,o]of[[20,.07],[14,.08],[8,.1]]){g.globalAlpha=a*o;MiniFrame.disc(g,x,y,k,k,'#60f0d0');}
        if(n>150&&(n+i*7)%22===0)this.parts.add(x+rnd(-5,5),y,{vy:-rnd(.3,.8),vx:rnd(-.1,.1),life:90,c:pick(['#a0fff0','#ffe890','#f0b0ff']),k:'spark'});});
      g.globalAlpha=1;g.globalCompositeOperation='source-over';},

    /** The highway slides out from under the singer's feet; `out` 0…1. */
    paintRoad(g,f,out){const star=this.starT>0,look=this.easy?120:100,edge=TOPY+(HH-TOPY)*ease.out(out),touch=Input.mode==='touch';aim(touch?163:174);g.save();g.beginPath();g.rect(0,TOPY,W,edge-TOPY);g.clip();
      g.drawImage(road(star?1:0),0,0);
      // beat lines
      for(let b=Math.ceil((f-8)/BEAT)*BEAT;b<f+look;b+=BEAT){const y=roadY((b-f)/look),h=half(y);if(y>HH)continue;g.fillStyle=b%BAR===0?'#c8b0ff':'#6a58a8';g.globalAlpha=b%BAR===0?.8:.55;g.fillRect(Math.round(120-h),Math.round(y),Math.round(h*2),y>150&&b%BAR===0?2:1);}g.globalAlpha=1;
      // a struck lane lights up
      for(let l=0;l<4;l++){const a=Math.max(this.glow[l]/14*.55,this.press[l]/8*.22);if(a<=0)continue;g.fillStyle=COL[l];for(let y=112;y<HITY+8;y++){const h=half(y);g.globalAlpha=a*(y-112)/70;g.fillRect(Math.round(120-h+l*h/2),y,Math.round(h/2),1);}}g.globalAlpha=1;
      const so=f-SOLO;if(so>=0&&so<7.4*BAR&&!this.turn)g.globalAlpha=.4;   // his turn: the light is on his rings, not on yours
      for(let l=0;l<4;l++)g.drawImage(target(l,this.glow[l]>7?2:this.press[l]>0||this.down(l)?1:0),Math.round(laneX(l,HITY)-22),HITY-12);g.globalAlpha=1;
      if(so>-BEAT*2&&so<8*BAR){const k=ease.out(clamp((so+BEAT*2)/20,0,1))*(1-clamp((so-7.4*BAR)/20,0,1)),mine=!this.turn&&so>=0;for(let l=0;l<4;l++){g.globalAlpha=k*(mine||this.his[l]?1:.4);g.drawImage(target(l,this.his[l]>6?2:this.his[l]?1:0),Math.round(laneX(l,HITY)-22),HISY-12-Math.round((1-k)*24));}g.globalAlpha=1;}
      // notes, far to near
      const st=star?'s':'';for(let i=this.notes.length-1;i>=this.next;i--){const n=this.notes[i];if(n.auto||n.f-f>look||(n.st===1&&!n.ring))continue;const t=(n.f-f)/look;
        if(n.len){const a=n.st===1?0:t,b=Math.min(1,(n.f+n.len-f)/look);if(b>a){const y0=Math.round(roadY(b)),y1=Math.round(roadY(a)),on=n.st===1;for(let y=y0;y<Math.min(y1,HH);y++){const k=half(y)/half(HITY),w=Math.max(1,Math.round((on?11+Math.sin(y*.5+this.clock*.6)*2.5:9)*k)),x=Math.round(laneX(n.lane,y));g.fillStyle=n.st===2?'#5a5670':ramp(COL[n.lane])[on?3:1];g.fillRect(x-w,y,w*2,1);g.fillStyle=n.st===2?'#76728c':on?'#ffffff':COL[n.lane];g.fillRect(x-(w>>1),y,Math.max(1,w),1);}}}
        if(n.st===1)continue;const y=roadY(t);if(y>HH+14)continue;const z=clamp(Math.round((half(y)/half(HITY)-.3)*12/.7),0,12),im=gem(n.lane,z,st);if(n.st===2)g.globalAlpha=.35;g.drawImage(im,Math.round(laneX(n.lane,y)-im.width/2),Math.round(y-im.height/2));g.globalAlpha=1;}
      if(touch&&this.padsOn)for(let l=0;l<4;l++)g.drawImage(padArt(l,this.press[l]>0||this.down(l)?1:0),l*60,PADY/2-6);
      g.restore();},

    hud(f){
      const lowly=this.crowd<25&&f>CAN_FAIL*.8;UI.panel(8,6,152,32,'glass');T('CROWD',18,28,20,lowly&&this.clock%20<10?'#ff9090':'#f8f6e8','left','bold');UI.bar(78,17,72,10,this.crowd/100,this.crowd>66?'#58d070':this.crowd>30?'#f8c038':'#f05858');
      const v=clamp(f/LAST,0,1);cutRect(175,15,130,8,'#12141f',2);X.fillStyle='#4a5070';X.fillRect(177,17,126,4);X.fillStyle='#f8d048';X.fillRect(177,17,Math.round(126*v),4);for(const p of PARTS.slice(1,6)){X.fillStyle=f>p[1]*BAR?'#fff8c0':'#8a90b0';X.fillRect(177+Math.round(126*p[1]*BAR/LAST),15,2,8);}
      TO(this.score,426,30,24,'#fff','right','bold');
      const m=this.mult,mc=['','#ffffff','#90f0a0','#70d8ff','#ffd048'][m];
      if(this.combo>4){TO(this.combo,468,196,26,'#fff','right','bold');TO('combo',468,214,18,'#c8c0e8','right');}
      if(m>1||this.starT)TO('×'+m*(this.starT?2:1),468,246,20,this.starT?'#60f0e0':mc,'right','head');
      // star power
      const full=this.star>=1,sx=12,sy=184;const pw=this.starT?this.starT/(BAR*3):this.star;
      if(full&&!this.easy){const z=Math.round(Math.sin(this.clock*.2)*2);cutRect(sx-6-z,sy-z,86+z*2,46+z*2,'#12141f',5);cutRect(sx-4-z,sy+2-z,82+z*2,42+z*2,this.clock%16<8?'#40e0d0':'#a0fff0',4);T('STAR!',sx+4,sy+30,22,INK,'left','bold');UI.hint(sx+52,sy+22,'a','');if(UI.hit('star',0,sy-10,104,66,{nofocus:true}))this.unleash();}
      else{UI.panel(sx-6,sy+4,110,32,'glass');X.drawImage(starIcon(this.starT?1:0),sx-3,sy+8,24,24);UI.bar(sx+26,sy+16,68,8,pw,this.starT?'#60f0e0':'#ffd048');}
      if(this.say){const w=Math.min(330,textW(this.say.t,20))+28,ls=wrap(this.say.t,w-20,20),h=14+ls.length*22,x=184-Math.min(150,w*.4),y=72-h+(this.sing&1);UI.panel(x,y,w,h,'card');X.fillStyle=INK;X.fillRect(188,y+h-2,14,4);X.fillRect(192,y+h+2,8,3);X.fillStyle=PAPER;X.fillRect(190,y+h-4,10,5);X.fillRect(193,y+h+1,5,2);TW_(ls,x+w/2,y+23,22,20,INK,'center');}
      for(const p of this.pops){const a=p.t<5?ease.back(p.t/5):1;X.globalAlpha=clamp((34-p.t)/10,0,1);TO(p.w,p.x,p.y-ease.out(p.t/34)*(p.big?14:26),Math.max(1,Math.round((p.big?16:20)*a)),p.c,'center',p.big?'head':'bold');X.globalAlpha=1;}
      if(this.count){const k=(this.count%BEAT)/BEAT,z=Math.round(56+k*k*28);T(Math.min(3,Math.ceil(this.count/BEAT)),GW/2+3,286+z*.36+3,z,'#140c24','center','head');TO(Math.min(3,Math.ceil(this.count/BEAT)),GW/2,286+z*.36,z,'#ffe070','center','head');}
      if(f<0)TO(f<-30?'Ready?':'ROCK!',GW/2,300,f<-30?28:36,'#ffe070','center','bold');},
  });
})();
