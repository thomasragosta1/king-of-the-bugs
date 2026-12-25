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
 *   title,sub            strings for the how-to page
 *   music                song while playing (null = silence, the game makes its own)
 *   how()                → up to 4 rows {art(x,y,t),text}; art gets a 64×48 box at x,y
 *   reset(args)          fresh state on `this`; this.easy is already set
 *   tick()               one 1/60 s of play. Call this.finish({win,score,max,stars,lines,quote}) when over
 *   paint()              draw everything except pause and results (also runs behind the how-to page)
 *   rest()               optional: animation while a menu covers the game
 *  B or the corner button pauses. After a loss the next go is played with this.easy = true. */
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

  const starArt=[0,1].map(on=>pxCanvas(22,22,p=>{const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4.4:9.6;pts.push([10.5+Math.cos(a)*r,11+Math.sin(a)*r]);}p.gpoly(pts,ramp(on?'#f8c028':'#4a5070'),{from:[5,3],to:[15,19]});if(on){p.clip();p.rect(7,7,2,2,'#fff8d0');p.unclip();}p.outline();}));
  /** A key cap: arrows for directions, the device's own label otherwise. Returns its width. */
  function cap(b,x,y){if(!DIRS[b])return UI.hint(x,y,b,'');cutRect(x,y-11,24,22,'#12141f',4);cutRect(x+1,y-10,22,18,'#f8f6e8',3);const[dx,dy]=DIRS[b];X.fillStyle=INK;for(let i=0;i<6;i++){const w=2*i+2;if(dx)X.fillRect(x+12-dx*(i-3)-(dx<0?1:0),y-1-w/2,1.5,w);else X.fillRect(x+12-w/2,y-1-dy*(i-3)-(dy<0?1:0),w,1.5);}return 28;}

  function define(name,game){
    Scenes.register(name,{
      enter(a){this.args=a;this.key=name+(a.level||'');this.best=(G.stats.scores||{})[this.key]||0;this.top=0;Music(null);this.fresh('how');},
      leave(){if(typeof World!=='undefined'&&World.map)S.mapMusic();},
      fresh(st){this.go=game&&Object.create(game);this.go.easy=!!losses[name];this.go.finish=r=>this.finish(r);this.go.reset(this.args);this.to(st);if(st==='play')Music(game.music||null);},
      to(st){this.st=st;this.n=0;const f={how:'start',pause:'resume',done:'one'}[st];if(f)UI.setFocus(f,name);},
      finish(r){this.r=r;this.isBest=r.score>Math.max(this.best,this.top);this.top=Math.max(this.top,r.score);if(r.win)losses[name]=0;else losses[name]=(losses[name]||0)+1;Sfx(r.win?'fanfare':'lose');this.to('done');},
      quit(r){Scenes.pop(Object.assign({win:false,score:0,max:1},r));},
      update(){this.n++;
        if(typeof Test!=='undefined'&&Test.fast){if(this.n>2)this.quit({win:true,score:1});return;}
        const back=Input.pressed('b');
        if(this.st==='play'){if(back||Input.pressed('start')){Sfx('tick');this.to('pause');}else this.go.tick();}
        else{if(this.go.rest&&this.st!=='pause')this.go.rest();
          if(back){if(this.st==='pause')this.to('play');else if(this.st==='how')this.quit();else if(this.n>40)this.leaveWith();}}},
      /** What the caller gets: the best run of this visit */
      leaveWith(o){this.quit(Object.assign({},this.r,{score:this.top},o));},
      draw(){this.go.paint();
        if(this.st==='play'){X.globalAlpha=.8;cutRect(440,4,34,32,'#12141f',4);X.globalAlpha=1;X.fillStyle='#f8f6e8';X.fillRect(451,12,4,16);X.fillRect(459,12,4,16);if(UI.hit('pause',434,0,46,42,{nofocus:true,sfx:'tick'}))this.to('pause');return;}
        X.fillStyle='rgba(10,12,26,.62)';X.fillRect(0,0,GW,GH);this[this.st+'Page']();},
      howPage(){const rows=game.how.call(this.go);
        TO(game.title,GW/2,50,game.title.length>14?20:26,'#ffe070','center','head','#1a1c2c',3);TO(game.sub,GW/2,78,20,'#f8f6e8','center');
        const h=rows.length*58+22,y=92;UI.panel(20,y,440,h,'box');
        rows.forEach((r,i)=>{const ry=y+13+i*58;if(i){X.fillStyle='rgba(43,48,68,.12)';X.fillRect(40,ry-3,400,2);}r.art(34,ry,this.n);const ls=wrap(r.text,330,20);TW_(ls,110,ry+(ls.length>1?21:32),22,20);});
        if(this.go.easy){const t='EASY MODE: '+game.easyNote;const w=textW(t,20)+28;cutRect((GW-w)/2,y+h-6,w,26,'#3c7a48',4);T(t,GW/2,y+h+13,20,'#e8ffd8','center');}
        if(UI.btn('start',150,364,180,42,'START',{color:'#f8d058',size:26,font:'bold'})){Sfx('select');this.fresh('play');}
        if(this.best)TO('Best '+this.best,GW-14,424,18,'#f8f6e8','right');UI.hint(12,418,'b','Back');if(UI.hit('back',4,404,90,28,{nofocus:true}))Input.edge.b=true;},
      pausePage(){UI.panel(130,112,220,186,'box');H('PAUSED',GW/2,150,16,INK,'center');
        if(UI.btn('resume',154,170,172,46,'Resume',{color:'#a8e0a0'}))this.to('play');if(UI.btn('quit',154,230,172,46,'Quit'))this.quit();},
      donePage(){const r=this.r,q=wrap(r.quote||'',330,20),y=58,h=300;UI.panel(50,y,380,h,'box');
        H(r.title||(r.win?'YOU DID IT!':'SO CLOSE!'),GW/2,y+42,16,r.win?'#c8372c':INK,'center');
        for(let i=0;i<5;i++){const on=i<(r.stars||0)&&this.n>14+i*9,z=on&&this.n<24+i*9?6:0;X.drawImage(starArt[on?1:0],GW/2-115+i*46-z/2,y+54-z/2,44+z,44+z);if(on&&this.n===15+i*9)Sfx('tick',{r:1+i*.12});}
        r.lines.forEach(([a,b],i)=>{T(a,92,y+124+i*24,20,'#5a6078');T(b,388,y+124+i*24,20,INK,'right','bold');});
        const ly=y+124+r.lines.length*24;if(this.isBest&&r.win&&(this.n>>3)%3)T('NEW BEST!',GW/2,ly,20,'#c8372c','center','bold');else T('Best  '+Math.max(this.best,this.top),GW/2,ly,20,'#5a6078','center');
        TW_(q,GW/2,ly+24,21,20,'#3a4468','center');
        if(this.n<40)return; // so a player still hammering A doesn't skip the page
        const by=y+h+10,retry=r.win?'Again!':'Try again';
        const [one,two]=r.win?['Continue',retry]:[retry,this.args.must&&losses[name]>1?'Good enough':'Stop'];
        const a=UI.btn('one',62,by,170,44,one,{color:'#f8d058'}),b=UI.btn('two',248,by,170,44,two);
        if(r.win?a:b)this.leaveWith(two==='Good enough'?{win:true,skipped:true}:null);else if(r.win?b:a)this.fresh('play');},
    });
  }
  return{define,view,canvas,show,Parts,ring,disc,cap,W,H:Hh};
})();

(()=>{
  const {view:V,W,H:HH}=MiniFrame;
  // ── time ── everything is counted in frames so sound, notes and lights can't drift apart
  const STEP=14,BEAT=28,BAR=112;            // an eighth note = 14 frames → 128.6 BPM
  const LANES=['left','down','up','right'],COL=['#f0587c','#4aa8f4','#58d070','#f8c038'];

  // ── the song ── one bar per entry: eight eighth-notes, '.' rest, '-' keep ringing; digits are lanes
  const VERSE=[
    ['E4 . G4 . A4 . G4 .','0 . 1 . 2 . 1 .'],['B4 . A4 . G4 . E4 .','3 . 2 . 1 . 0 .'],
    ['E4 . G4 . C5 . B4 .','0 . 1 . 3 . 2 .'],['A4 - - . F4# . A4 .','2 - - . 1 . 2 .'],
    ['E4 . G4 G4 A4 . G4 .','0 . 1 1 2 . 1 .'],['B4 . A4 . G4 A4 B4 .','3 . 2 . 1 2 3 .'],
    ['C5 . B4 . A4 . G4 .','3 . 2 . 1 . 0 .'],['A4 . B4 . D5 - - .','1 . 2 . 3 - - .']];
  const CHORUS=[
    ['G4 . B4 . D5 - - .','0 . 1 . 3 - - .'],['D5 . E5 . D5 . A4 .','2 . 3 . 2 . 0 .'],
    ['B4 . B4 A4 G4 - - .','2 . 2 1 0 - - .'],['E4 . G4 . C5 . B4 .','0 . 1 . 3 . 2 .'],
    ['G4 . B4 . D5 - - .','0 . 1 . 3 - - .'],['D5 . E5 . F5# . D5 .','1 . 2 . 3 . 1 .'],
    ['E5 . E5 D5 C5 - - .','3 . 3 2 1 - - .'],['D5 . C5 . B4 . A4 .','3 . 2 . 1 . 0 .']];
  const SOLO=[
    ['E4 G4 A4 B4 D5 . B4 .','0 1 2 3 3 . 2 .'],['E5 D5 C5 . B4 C5 G4 .','3 2 1 . 1 2 0 .'],
    ['D5 B4 G4 B4 D5 - - .','3 1 0 1 3 - - .'],['A4 B4 D5 E5 F5# . D5 .','0 1 2 3 3 . 1 .'],
    ['E5 . D5 B4 A4 G4 E4 .','3 . 3 2 1 1 0 .'],['G4 A4 C5 . E5 . D5 .','0 1 2 . 3 . 2 .'],
    ['A4 C5 E5 C5 A5 . G5 .','0 1 2 1 3 . 2 .'],['F5# E5 D5 C5 B4 - - -','3 2 1 0 2 - - -']];
  const FINALE=[...CHORUS.slice(0,7),['D5 . E5 . F5# . A5 .','0 . 1 . 2 . 3 .'],['G5 - - - - - - -','2 - - - - - - -']];
  const ROOTS={verse:'E E C D E E C D',chorus:'G D E C G D C D',solo:'E C G D E C A B',finale:'G D E C G D C D G'};
  /** [name, first bar, chart, chord roots, what Old Seventeen shouts] */
  const PARTS=[['intro',0,null,'E E E','EVENING, HIGH, HIGH, HIGH!'],['verse',3,VERSE,ROOTS.verse,'Nice and easy, kid.'],
    ['chorus',11,CHORUS,ROOTS.chorus,'CHORUS! EVERYBODY JUMP!'],['solo',19,SOLO,ROOTS.solo,'Guitar solo! That\'s you!'],
    ['hum',27,null,'','...shh. Listen.'],['finale',30,FINALE,ROOTS.finale,'ONE MORE! ALL OF IT!'],['end',39,null,'','']];
  const LAST=40*BAR+40,CAN_FAIL=LAST*.6;
  const partAt=f=>{let p=PARTS[0];for(const q of PARTS)if(f>=q[1]*BAR)p=q;return p;};
  const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const midi=n=>SEMI[n[0]]+12*(+n[1]+1)+(n[2]==='#'?1:0);

  /** Turn the charts into notes: {f,lane,m,len,auto}. Easy keeps the notes on the beat; the band plays the rest (auto). */
  function buildNotes(easy){const out=[];
    for(const[name,bar,chart]of PARTS)if(chart)chart.forEach(([ns,ls],b)=>{const n=ns.split(' '),l=ls.split(' ');
      n.forEach((v,i)=>{if(v==='.'||v==='-')return;let len=1;while(n[i+len]==='-')len++;
        out.push({f:(bar+b)*BAR+i*STEP,lane:+l[i],m:midi(v),len:len>1?len*STEP-4:0,auto:easy&&(i%2===1||(name==='solo'&&i%4===2)),st:0,part:name});});});
    return out;}

  // ── sound ── backing band, one eighth at a time
  const Band={
    note(name,m,o={}){Sfx(name,{v:o.v===undefined?1:o.v,r:Math.pow(2,(m-60)/12)});},
  };
