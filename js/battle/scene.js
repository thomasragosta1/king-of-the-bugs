'use strict';
// ─────────────────────────────────────────────────────────────
// scene.js — what a battle looks and feels like.
//
//   const r = await Scenes.push('battle',{…})        options: docs/BATTLE.md → {win|lost|caught|ran, bug}
//   const i = await Scenes.push('learnmove',{bug,move})   the "which move goes?" screen → 0…3, or −1 to keep the old ones (quiet:true = no toast, you announce it)
//
// The rules (js/battle/rules.js) run the fight and call the methods in the
// "WHAT THE RULES ASK FOR" section below; each one plays its little scene and
// resolves when the fight may go on. Everything is counted in ticks: tick()
// runs once per update, or several times while A, B or a finger is held.
// Nothing here waits for a press unless there is something to decide: the cards go away by themselves too (`auto`).
//
// Menus are immediate-mode UI buttons, but the answers are collected in
// update() (see take()), so no press is lost when the display runs slower
// than the game.
// ─────────────────────────────────────────────────────────────
(function(){
  // ── where things stand ──
  const SCENE_H=300,FOE={x:352,y:176,s:2.5},BOSS_S=3,MINE={x:126,y:292,s:3},ALLY={x:64,y:192,s:2};
  /** Contact moves: the attacker throws itself at the foe. */
  const CONTACT=new Set(['bite','slash','horn','slam','dash','sting','drain','dig']);
  // Timing ring: frames from the start of the attack to the blow, and the windows around it.
  const LEAD=34,LEAD_SLOW=60,PERFECT=[-4,3],GOOD=[-10,7];
  const STATUS={poison:['POISON','#9a4ab8'],sleep:['ASLEEP','#5a6a98'],stun:['STUNNED','#c89a18'],sticky:['STUCK','#7a8a50'],dizzy:['DIZZY','#c8609a']};
  const STAT={atk:'ATK',def:'DEF',spd:'SPD'};
  const STRONG='#2c9a48',WEAK='#c8483c',GOLD='#f8c838';
  /** Letters per tick and how long a finished line hangs around, for the three text speeds in Options. */
  const PACE=[[2,1.6],[4,1],[8,.5]],pace=()=>PACE[Opts.textSpeed]||PACE[1];
  const fast=()=>typeof Test!=='undefined'&&Test.fast;
  const typeCol=t=>TYPES[t].col,soft=t=>mixHex(typeCol(t),'#fff8e8',.62);
  const bugImg=(b,o={})=>BugArt.get(b.id,Object.assign({gold:b.gold,frame:(UI.t>>5)&1},o));

  // ── small things drawn once ──
  const once=fn=>{let c;return()=>c||(c=fn());};
  /** The net after it lands on a bug: a bulging bag of mesh with its rim on the ground. */
  const netBag=once(()=>pxCanvas(40,32,p=>{
    p.limb([[30,27],[39,30]],1.4,1.4,'#a86a38');p.ball(18,16,14,13,'#e8f0f4',{dither:.4});p.rect(2,24,33,8,null);
    p.clip();for(let i=-20;i<40;i+=5){p.line(i,30,i+22,2,'#a8c0d0');p.line(i+22,30,i,2,'#a8c0d0');}p.unclip();
    p.ell(18,25,16,3,'#c83a30');p.ell(18,24,14,1.6,'#f08070');p.outline();}));
  const jar=once(()=>pxCanvas(16,18,p=>{p.grect(3,4,10,12,'#a8d8e8');p.rect(3,1,10,3,'#d8a040');p.rect(5,6,2,7,'#ffffff');p.ball(9,12,3,2.4,'#70b050');p.outline();}));

  /** Where the eyes are in a 64×64 sprite: the whitest glint with the most dark around it. Used for the burst cut-in. */
  const eyeCache={};
  function eyeOf(id){
    if(eyeCache[id])return eyeCache[id];const d=BugArt.get(id).getContext('2d').getImageData(0,0,64,64).data;let best=[20,28],score=0;
    const lum=(x,y)=>{const i=(y*64+x)*4;return x<0||y<0||x>63||y>63||d[i+3]<200?-1:(d[i]+d[i+1]+d[i+2])/3;};
    for(let y=6;y<54;y++)for(let x=3;x<46;x++){if(lum(x,y)<225)continue;let n=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const l=lum(x+i,y+j);if(l>=0&&l<70)n++;}n-=x*.08;if(n>score){score=n;best=[x,y];}}
    return eyeCache[id]=best;
  }

  // ── shared bits of interface ──
  function chip(x,y,label,col,w){w=w||textW(label,18,'bold')+12;cutRect(x,y,w,20,'#1c2030',3);cutRect(x+1,y+1,w-2,18,col,3);T(label,x+w/2,y+16,18,'#fff','center','bold');return w;}
  function arrow(x,y,up,s=7){const c=up?STRONG:WEAK;X.fillStyle='#fff';tri(x,y,up,s+3);X.fillStyle=c;tri(x,y,up,s);}
  function tri(x,y,up,s){X.beginPath();X.moveTo(x-s,y+(up?s*.7:-s*.7));X.lineTo(x+s,y+(up?s*.7:-s*.7));X.lineTo(x,y+(up?-s*.8:s*.8));X.fill();}
  /** How a fighter's type fares against another's: above 1 is good news. */
  const matchup=(f,foe)=>typeMult(f.type,foe.type)/typeMult(foe.type,f.type);
  /** How well would f do against foe: blows it can take over blows it needs. A type you haven't met yet counts as neutral. */
  const best=(u,t,blind)=>Math.max(1,...u.moves.map(m=>m.p?Rules.power(u,t,m)*Rules.hits(m)/(blind?typeMult(m.t,t.type):1):0));
  const outlook=(f,foe)=>{const b=!foe.known;return f.hp/best(foe,f,b)*(best(f,foe,b)/Math.max(1,foe.hp));};
  /** 1–5 for damaging moves, by expected power. */
  const pips=m=>clamp(Math.ceil((m.p*Rules.hits(m)-32)/14),1,5);
  const effectWord=m=>{const f=m.fxt;return f.heal&&!f.shield?'HEAL':f.shield?'GUARD':f.status?'TRICK':f.side==='foe'?'HEX':'BOOST';};
  /** A move as a big button. o.foe: the fighter it would hit (arrows appear once its type is known). */
  function moveBtn(id,x,y,w,h,m,o={}){
    const on=UI.isFocus(id);UI.btn(id,x,y,w,h,'',{color:o.color||soft(m.t)});const dy=on?-1+Math.round(Math.sin(UI.t*.12)):0;
    X.fillStyle=typeCol(m.t);X.fillRect(x+4,y+6+dy,6,h-14);T(m.name,x+17,y+20+dy,textW(m.name,22)>w-34?19:22,INK);
    T(m.t,x+17,y+h-9+dy,18,mixHex(typeCol(m.t),'#201828',.35),'left','bold');const px=x+17+textW('AQUATIC',18,'bold')+10,py=y+h-19+dy;
    if(m.p)for(let i=0;i<5;i++){cutRect(px+i*11,py,9,10,'#2b3044',2);X.fillStyle=i<pips(m)?(i>3?'#e8483c':'#f89030'):'#a8a090';X.fillRect(px+1+i*11,py+1,7,8);}
    else T(effectWord(m),px,y+h-9+dy,18,'#5a4a78','left','bold');
    if(o.foe&&o.foe.known&&m.p){const k=typeMult(m.t,o.foe.type);if(k!==1)arrow(x+w-20,y+h/2+dy,k>1,10);}
  }
  /** A word that stamps itself on the screen, hangs there and drifts off. Same interface as a MoveFx effect. */
  function wordFx(text,x,y,col,size){
    const w=textW(text,size,'bold')/2+8;x=clamp(x,w,GW-w);
    return{t:0,done:false,text:true,update(){if(++this.t>=46)this.done=true;},draw(X){
      const t=this.t,k=t<5?1.7-t*.16:t<8?.9+(t-5)*.033:1,up=Math.max(0,t-26)*.7;X.save();X.translate(Math.round(x),Math.round(Math.max(size+4,y)-up));X.scale(k,k*Math.min(1,(46-t)/6));TO(text,0,0,size,t<4?'#fff':col,'center','bold','#1a1428',3);X.restore();}};}
  /** Fit a name into w units, shrinking it a little if it must. */
  function fitName(s,x,y,w,size=20,col=INK){while(size>18&&textW(s,size,'bold')>w)size--;T(s,x,y,size,col,'left','bold');}
  function shade(a=.6){X.globalAlpha=a;X.fillStyle='#0c1020';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}

  // ═════════════════════════════════════════════════════════════
  const Battle={
    // ── life of the scene ──
    enter(o){
      this.o=o;this.waits=[];this.tweens=[];this.fx=[];this.parts=[];this.clock=0;this.stop=0;this.msg=null;this.menu=null;this.ring=null;this.atk=null;
      this.people=[];this.trap=null;this.cut=null;this.card=null;this.banner=null;this.thrown=null;this.wipe=null;this.cmd='fight';this.paints=null;this.warming=null;this.rest=0;
      this.bg=o.bg||this.mapBg();this.quietLv=0;this.quietTo=0;if(o.quiet!==undefined)this.quietTo=this.quietLv=+o.quiet;else if(typeof World!=='undefined'&&World.map&&World.quietTo>.5)this.quietTo=this.quietLv=.9;
      this.song=o.music||(o.boss?'boss':o.kind==='wild'?'battle':'trainer');
      this.sp={mine:this.newSprite(MINE,true),foe:this.newSprite(FOE,false),ally:this.newSprite(ALLY,true)};
      this.slow=G.stats.battles<3;
      this.snap=makeCanvas(GW,GH);this.snap.getContext('2d').drawImage(SCREEN,0,0,GW,GH);
      this.F=new Fight(o);if(o.boss)this.sp.foe.s=BOSS_S;
      this.F.run(this).then(r=>this.leaveWith(r)).catch(e=>{Main.errs++;console.error('battle',e);UI.toast('The battle tripped over itself. Calling it a win.');this.leaveWith({win:true});});
    },
    mapBg(){const m=typeof World!=='undefined'&&World.map,b=m&&(typeof m.bg==='function'?m.bg():m.bg);return b||(m&&m.theme)||'meadow';},
    newSprite(p,flip){return{x0:p.x,y0:p.y,s:p.s,flip,x:0,y:0,sx:1,sy:1,a:1,white:0,sink:0,f:null,on:false,plate:0,hp:1,hpTo:1,ghost:1,ghostT:0,lv:1,xp:0};},
    async leaveWith(r){
      if(!fast())await Fx.to(1,r.lost?26:12,'#000');Scenes.pop(r);
      if(r.win&&'songAfter' in this.o)Music(this.o.songAfter);   // a scene goes on with its own song, or none
      else if(typeof World!=='undefined'&&World.map){if(World.quietTo>.5)Music('quiet');else S.mapMusic();}
      Fx.to(0,fast()?0:14,'#000');
    },

    // ── time ──
    /** Wait n ticks (nothing at all when the test bot is in a hurry). */
    w(n){return n<=0||fast()?Promise.resolve():new Promise(res=>this.waits.push({n,res}));},
    tw(obj,to,n,fn=ease.out){if(fast()||n<=0){Object.assign(obj,to);return Promise.resolve();}const from={};for(const k in to)from[k]=obj[k];return new Promise(res=>this.tweens.push({obj,from,to,n,t:0,fn,res}));},
    update(){
      const m=this.menu,grip=Dialog.hold();
      if(m){const id=this.take();if(id)this.menuPick(m,id);else if((this.tappedBack||Input.pressed('b'))&&m.back!==undefined){Sfx('back');this.answer(m.back);}}
      else if(this.card&&this.card.t>8&&(Input.pressed('a')||Input.pressed('b')||Input.tap||grip>20)){Input.tap=null;this.shut();}
      else if(this.msg&&!this.ring&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.msg.skip=true;}
      if(this.stop>0){this.stop--;return;}
      const n=!this.menu&&!this.ring&&!this.card&&(Input.held('b')||grip>14)?4:1;for(let i=0;i<n;i++)this.tick();
    },
    tick(){
      this.clock++;
      for(const l of[this.waits,this.tweens])for(let i=l.length-1;i>=0;i--){const q=l[i];
        if(q.fn){q.t++;const k=q.fn(q.t/q.n);for(const p in q.to)q.obj[p]=q.t>=q.n?q.to[p]:lerp(q.from[p],q.to[p],k);if(q.t<q.n)continue;}else if(--q.n>0)continue;
        l.splice(i,1);q.res();}
      const g=this.msg;if(g){g.n+=pace()[0];if(g.n>=g.len||g.skip){if(g.skip)g.n=g.len;g.hold--;if((g.hold<=0||g.skip)&&g.res){const r=g.res;g.res=null;r();}}}
      this.fx=this.fx.filter(f=>{f.update();if(f.cues&&f.cues[f.t]&&!f.played)Sfx(f.cues[f.t]);return !f.done;});
      for(const p of this.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.t++;}this.parts=this.parts.filter(p=>p.t<p.life);
      if(this.atk)this.tickAttack();if(this.card&&++this.card.t>this.card.auto)this.shut();
      if(!fast())this.rehearse();
      this.quietLv+=clamp(this.quietTo-this.quietLv,-.03,.03);
      for(const s of[this.sp.mine,this.sp.foe]){
        if(s.white>0)s.white--;const d=s.hpTo-s.hp;if(d)s.hp=Math.abs(d)<.012?s.hpTo:s.hp+clamp(d*.12,-.03,.03)+Math.sign(d)*.004;
        if(s.ghostT>0)s.ghostT--;else if(s.ghost>s.hp)s.ghost=Math.max(s.hp,s.ghost-.014);else s.ghost=s.hp;
        if(s.f&&s.on){this.tickStatus(s);if(s.f.bug.gold&&this.clock%16===0)this.spark(s,'#ffe860',1);}
      }
      if(this.wipe&&++this.wipe.t>=this.wipe.n*2)this.wipe=null;
    },
    /** What an effect needs to know: who, whom, which way, how hard. */
    shot(u,t,m,power=m.p){return{from:this.mid(u),to:this.mid(t),dir:u.side==='foe'?-1:1,type:m.t,power};},
    /** While you're thinking (or the drum roll plays), get what's coming ready: the bugs still on the bench, then every
     *  effect these two can use. One small job at a time, and after a slow one it rests, so the menus stay quick. */
    rehearse(){
      if(this.rest>0){this.rest--;return;}
      const F=this.F,w=this.warming,t0=performance.now();
      if(w){if(!MoveFx.warm(...w))this.warming=null;}
      else if(this.menu&&F&&F.a&&F.d&&this.sp.mine.f&&this.sp.foe.f){
        if(!this.paints)this.paints=[...F.foes.map(f=>[f,false]),...F.mine.map(f=>[f,true])].flatMap(([f,flip])=>[0,1].flatMap(frame=>[undefined,'#ffffff'].map(sil=>[f.bug.id,{gold:f.bug.gold,flip,frame,sil}])));
        const p=this.paints.shift(),go=(u,t,m)=>MoveFx.warm(m.fx,this.shot(u,t,m,m.p||60));
        if(p)BugArt.get(...p);else if(!(F.hum>=70&&go(F.a,F.d,Fight.burstOf(F.a))))F.a.moves.some(m=>go(F.a,F.d,m))||F.d.moves.some(m=>go(F.d,F.a,m));
      }
      this.rest=w?0:Math.min(20,Math.floor((performance.now()-t0)/3));
    },
    /** The button pressed this frame, or null. Disabled ones just complain; a HUM meter that isn't full says what it is. */
    take(){const id=UI.fire;this.tappedBack=id==='_f_b';if(!id)return null;UI.fire=null;if(id.startsWith('_f_'))return null;const b=UI.prev.find(i=>i.id===id);if(b&&b.dis){Sfx('deny');return null;}if(id==='hum'&&this.F.hum<100){this.humNote=UI.t+300;Sfx('select');return null;}Sfx('select');Input.buzz();return id;},
    /** Open a menu and wait for the answer. o.focus = the button to start on, o.back = the answer B gives. Opening FIGHT costs nothing, so a quick thumb may go straight on to a move. */
    ask(kind,o={}){return new Promise(res=>{this.menu=Object.assign({kind,res,t:0},o);UI.items=[];UI.fresh(/cmd|moves/.test(kind)?10:kind==='offer'||o.forced?14:26,kind==='moves'?11:30);if(o.focus)UI.setFocus(o.focus,'battle');});},
    answer(v){const m=this.menu;this.menu=null;UI.items=[];UI.fire=null;m.res(v);},

    // ── words ──
    /** Say something in the bottom panel and wait until it's been read. A skips, B hurries.
     *  What comes of an attack goes under the line that said who used what (see act), so one attack is one message. */
    async say(text,hold){
      const L=wrap(plain(text),424,24);if(L.length>3){for(let i=0;i<L.length;i+=3)await this.say(L.slice(i,i+3).join('\n'),hold);return;}   // more than the box holds: next page
      const g=this.msg,len=L.join('').length;if(g&&g.act&&g.lines.length+L.length<=3){if(g.res){const r=g.res;g.res=null;r();}g.lines.push(...L);g.len+=len;g.skip=false;}else this.show(text);await this.read(hold===undefined?16+len*.32:hold);},
    /** Wait until what is there has been read */
    async read(hold){const g=this.msg;if(!g||fast())return;g.hold=hold*pace()[1];await new Promise(res=>{g.res=res;});},
    /** Say it and go on at once */
    show(text){if(this.msg&&this.msg.res)this.msg.res();const lines=wrap(plain(text),424,24);this.msg={lines,len:lines.join('').length,n:0,hold:0};},
    /** The first line of something that happens. Whatever is said about it next is added below */
    act(text){this.show(text);this.msg.act=true;},
    /** A word that pops over a bug. */
    pop(text,at,col='#fff',size=30,dy=0){const p=this.mid(at);if(!fast())this.fx.push(wordFx(text,p.x,p.y+dy,col,size));},
    /** c.auto: how long it stays when nobody presses anything */
    showCard(c){if(fast())return Promise.resolve();return new Promise(res=>{this.card=Object.assign(c,{t:0,res});});},
    shut(){const c=this.card;this.card=null;Sfx('next');c.res();},

    // ── bodies ──
    sprite(f){return f.side==='foe'?this.sp.foe:f.side==='ally'?this.sp.ally:this.sp.mine;},
    /** Middle of a bug on screen: where effects start and land. */
    mid(f){const s=f.side?this.sprite(f):f;return{x:s.x0,y:Math.round(s.y0-26*s.s)};},
    /** Put a fighter on a sprite with its bars already where they should be. */
    seat(s,f){Object.assign(s,{f,x:0,y:0,sx:1,sy:1,a:1,white:0,sink:0,hp:f.hp/f.max,hpTo:f.hp/f.max,ghost:f.hp/f.max,lv:f.lv,xp:f.bug.xp/xpNext(f.lv)});},
    burstParts(x,y,n,cols,v=4,o={}){if(!fast())for(let i=0;i<n;i++){const a=rnd(Math.PI*2),k=rnd(v*.3,v);this.parts.push(Object.assign({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k-1,g:.12,t:0,life:rint(18,38),s:rint(2,3)*2,c:pick(cols)},o));}},
    spark(s,c,n){const p=this.mid(s);for(let i=0;i<n;i++)this.parts.push({x:p.x+rnd(-60,60),y:p.y+rnd(-56,50),vx:0,vy:-.3,g:0,t:0,life:26,s:4,c,star:true});},
    /** Little reminders of what a bug is suffering from. */
    tickStatus(s){
      const st=s.f.status,p=this.mid(s);if(!st||s.a<.5)return;
      if(st==='sleep'&&this.clock%34===0)this.parts.push({x:p.x+(s.flip?34:-34),y:p.y-40,vx:s.flip?.35:-.35,vy:-.7,g:0,t:0,life:54,z:'Z',c:'#d8e4ff'});
      if(st==='poison'&&this.clock%14===0)this.parts.push({x:p.x+rnd(-44,44),y:p.y+rnd(-10,46),vx:0,vy:-.8,g:0,t:0,life:32,s:6,c:pick(['#b060d8','#7a3aa0'])});
      if(st==='stun'&&this.clock%10===0)this.parts.push({x:p.x+rnd(-50,50),y:p.y+rnd(-50,40),vx:rnd(-.5,.5),vy:rnd(-.5,.5),g:0,t:0,life:9,s:4,c:'#ffe860',star:true});
      if(st==='sticky'&&this.clock%20===0)this.parts.push({x:p.x+rnd(-46,46),y:s.y0-8,vx:0,vy:.1,g:.02,t:0,life:26,s:6,c:'#d8e0a8'});
      if(st==='dizzy'){const a=this.clock*.11;if(this.clock%4===0)this.parts.push({x:p.x+Math.cos(a)*44,y:p.y-50+Math.sin(a)*10,vx:0,vy:0,g:0,t:0,life:12,s:4,c:'#ffe860',star:true});}
    },

    // ═══ WHAT THE RULES ASK FOR ═══════════════════════════════
    async intro(F){
      const o=this.o,kind=this.quietLv>.5?'quiet':o.boss?'boss':F.trainer?'trainer':'wild',foe=this.sp.foe,mine=this.sp.mine;
      Music(this.quietLv>.5&&!o.music?'quiet':this.song);Sfx('spot');this.seat(foe,F.d);this.seat(mine,F.a);foe.known=F.d.known;
      if(!fast()){this.wipe={kind,t:0,n:26};await this.w(26);this.snap=null;}
      const you={img:Chars.battlerBack('player',{gear:this.o.wade?World.waders():G.gear}),x:560,y:304,s:3};this.people.push(you);const enter=this.tw(you,{x:126},24);
      if(F.trainer&&o.sprite){
        // They walk on, their name goes up in lights, they say their piece, they throw.
        const them=[o.sprite,o.sprite2].filter(Boolean).map((id,i,a)=>({img:this.portraitOf(id),x:-120-i*70,to:a.length>1?300+i*96:352,y:180,s:2,foe:true}));this.people.push(...them);
        await Promise.all([enter,...them.map((p,i)=>this.tw(p,{x:p.to},26+i*6))]);
        this.banner={text:o.name2?`${o.name} & ${o.name2}`:o.name||'CHALLENGER',boss:o.boss,x:-GW};Sfx(o.boss?'roar':'emote');await this.tw(this.banner,{x:0},14);
        if(o.intro)await this.talk(o,o.intro);else await this.w(24);
        this.tw(this.banner,{x:GW},12,ease.in);for(const p of them)this.tw(p,{x:620},22,ease.in);await this.w(8);this.banner=null;
        await this.send(F.d,'start');this.people=this.people.filter(p=>!p.foe);
      }else{
        this.show(o.hello?o.hello:o.first?`You caught ${F.label(F.d).replace('Wild','the wild')} by surprise!`:F.d.bug.gold?`A *golden* ${F.d.name}! Look at it shine!`:`A wild ${F.d.name}!`);
        foe.on=true;foe.x=-430;foe.dark=true;await Promise.all([enter,this.tw(foe,{x:0},26)]);foe.dark=false;foe.white=6;this.tw(foe,{plate:1},14);
        if(F.d.bug.gold){Sfx('star');this.spark(foe,'#ffe860',14);}
        await this.read(o.hello||o.first||F.d.bug.gold?34:10);
      }
      this.tw(you,{x:-150},18,ease.in);this.thrown={x:120,y:200,t:0};this.tw(this.thrown,{x:126},12).then(()=>{this.thrown=null;});await this.w(12);
      if(F.ally){const s=this.sp.ally;this.seat(s,F.ally);s.on=true;s.x=-160;this.tw(s,{x:0},22);}
      await this.send(F.a,'start');this.people=[];
    },
    portraitOf(id){return id.startsWith('bug:')?BugArt.get(id.slice(4)):Chars.battler(id);},
    /** A trainer's line, in the ordinary dialogue box with their portrait. */
    talk(o,text){return Dialog.say(CAST[o.who]?o.who:Object.keys(CAST).find(k=>CAST[k].sprite===o.sprite)||null,text,{name:o.name,pic:o.sprite});},

    async send(f,why){
      const s=this.sprite(f),big=why==='swap',mine=f.side==='mine';this.seat(s,f);s.on=true;s.sx=s.sy=.1;s.white=14;
      const p=this.mid(s);this.burstParts(p.x,p.y+30,big?40:18,['#fff','#ffe890',typeCol(f.type)],big?7:4.5);Sfx(big?'powerup':'pop');if(big){Fx.flash('#fff8d8',16);Fx.shake(4,14);}
      if(f.bug.gold){Sfx('star');this.spark(s,'#ffe860',12);}
      this.show(mine?pick([`Go, ${f.name}!`,`You're up, ${f.name}!`,`${f.name}, show them!`]):this.F.trainer?`${this.o.name||'The foe'} sends out ${f.name}!`:`${f.name} appears!`);
      await this.tw(s,{sx:1.12,sy:.9},8);await this.tw(s,{sx:1,sy:1},7);this.tw(s,{plate:1},12);await this.w(mine?6:14);
    },
    async recall(old,next,why){
      const s=this.sprite(old);let said;this.tw(s,{plate:0},8);if(old.hp<=0)return;
      if(why==='swap'){Sfx('hum5');for(let i=0;i<4;i++){s.white=5;await this.w(9-i*2);}}else{this.show(`Good work, ${old.name}!`);said=this.read(6);}
      s.white=16;Sfx('close');await this.tw(s,{sx:.05,sy:.05,y:-30},10,ease.in);s.on=false;await said;await this.w(4);
    },

    // ── the player's turn ──
    async choose(F){
      if(fast()){await new Promise(r=>Script.waits.push({n:1,res:r}));   // one real frame per turn keeps the page alive
        return Test.winAll||F.turn>200?{k:'win'}:Fight.hums&&F.hum>=100?{k:'burst'}:{k:'move',m:Rules.best(F.a,F.d)};}
      if(!(F.hum>=100))F.humSaid=false;else if(Fight.hums&&!F.humSaid){F.humSaid=true;Sfx('buff');}   // the button is a rainbow now and says HUM FULL!
      this.msg=null;this.humNote=0;
      for(;;){
        const c=await this.ask('cmd',{focus:this.cmd});this.cmd=c;   // backing out lands on the button you came from
        if(c==='fight'){const i=await this.ask('moves',{focus:'m'+(F.a.last||0),back:null});if(i===null)continue;F.a.last=i;return{k:'move',m:F.a.moves[i]};}
        if(c==='hum'){if(await this.ask('hum',{focus:'use',back:null})!=='use')continue;this.cmd='fight';return{k:'burst'};}
        if(c==='run'){if(F.d.bug.gold&&!F.leaving&&await this.ask('leave',{focus:'stay',back:'stay'})!=='go')continue;F.leaving=true;return{k:'run'};}
        if(c==='bugs'){const f=await this.pickBug({title:'WHO GOES IN?',ok:f=>f.usable&&f!==F.a});if(f){this.cmd='fight';return{k:'switch',f};}}
        if(c==='net'){const n=await this.pickNet(F);if(n!==null){setFlag('tipNet');return{k:'net',item:n};}}
        if(c==='bag'){const a=await this.pickItem(F);if(a){this.cmd='fight';return a;}}
      }
    },
    /** Straight to the throw if there's only the old net. Returns an item id, '' for the old net, or null. */
    pickNet(F){const own=['silknet','honeynet'].filter(id=>hasItem(id));return own.length?this.ask('nets',{nets:['',...own],focus:'n0',back:null}):Promise.resolve('');},
    async pickItem(F){
      for(;;){
        const ids=Object.keys(G.bag).filter(id=>ITEMS[id]&&(ITEMS[id].kind==='heal'||ITEMS[id].kind==='boost'));
        const id=await this.ask('bag',{ids,focus:ids.length?'bag:'+Math.min(UI.sel('bag'),ids.length-1):'back',back:null});if(!id)return null;const it=ITEMS[id];
        if(it.kind==='boost')return{k:'item',item:id,f:F.a};if(it.party)return{k:'item',item:id,f:F.a};
        const ok=f=>it.revive?f.hp<=0:f.hp>0&&(f.hp<f.max||(it.cure&&f.status));
        const f=await this.pickBug({title:it.name+': WHO FOR?',ok,item:id});if(f)return{k:'item',item:id,f};
      }
    },
    /** Pick from the party. o:{title, ok(fighter), forced, item} */
    async pickBug(o){
      const F=this.F,foe=o.foe||F.d,fit=f=>!o.ok(f)?-1:o.item?1:outlook(f,foe),first=F.mine.reduce((b,f,i)=>fit(f)>fit(F.mine[b])?i:b,0),i=await this.ask('party',Object.assign({focus:'c'+(o.item&&o.ok(F.a)?F.a.index:first),back:o.forced?undefined:null},o));
      return i===null?null:F.mine[i];
    },
    /** One of yours went down (or went quiet): who's next? */
    async next(F){if(fast())return F.bench.sort((a,b)=>typeMult(b.type,F.d.type)*b.hp-typeMult(a.type,F.d.type)*a.hp)[0];return this.pickBug({title:'WHO GOES IN?',ok:f=>f!==F.a&&f.usable,forced:true});},
    /** Their next bug is coming: swap for free? Only asked when somebody on the bench would clearly do better. */
    async offer(F,next){
      if(fast())return null;next.known=next.known||!!G.seen[next.id];if(Math.max(...F.bench.map(f=>outlook(f,next)))<outlook(F.a,next)*1.5)return null;
      for(;;){if(await this.ask('offer',{next,focus:'keep',back:'keep'})!=='swap')return null;const f=await this.pickBug({title:'WHO GOES IN?',ok:f=>f!==F.a&&f.usable,foe:next});if(f)return f;}
    },

    // ── attacks ──
    /** Play an attack up to the blow. Resolves with the timing grade: 'good' | 'perfect' | null. */
    async strike({u,t,mv,ally}){
      const F=this.F,mine=u.side==='mine',ring=Opts.timing&&!ally&&!fast();this.act(`${F.label(u)} used ${mv.name}!`);if(fast())return'good';
      if(ring&&mine&&Opts.help&&!flag('tipRing')){await this.w(10);await this.showCard({kind:'tip'});setFlag('tipRing');}
      const run=MoveFx.play(mv.fx,this.shot(u,t,mv));
      const hit=Math.max(run.hit+10,ring?(this.slow?LEAD_SLOW:LEAD):0),a=this.atk={t:0,hit,start:hit-run.hit,run,u,s:this.sprite(u),mv,ring,mine,grade:ring||ally?null:'good',to:this.mid(t)};
      if(ring)this.ring=a;
      const grade=await new Promise(res=>{a.res=res;});
      if(ring){this.ring=null;if(grade){Sfx(!mine?'guard':grade==='perfect'?'timing_perfect':'timing_good');this.pop(mine?(grade==='perfect'?'PERFECT!':'GOOD!'):(grade==='perfect'?'PERFECT GUARD!':'GUARD!'),mine?t:u===t?t:F.a,mine?(grade==='perfect'?'#ffe860':'#a8f0a0'):'#a0d8ff',24,mine?-70:-78);}}
      return grade;
    },
    tickAttack(){
      const a=this.atk,s=a.s;a.t++;if(a.t===a.start){this.fx.push(a.run);if(!a.run.cues)Sfx(a.mv.fx);}
      // The body language: lean back, throw yourself at it, drift home.
      const dx=a.to.x-s.x0,dy=a.to.y-(s.y0-26*s.s),L=Math.hypot(dx,dy)||1,reach=CONTACT.has(a.mv.fx)?.42*L:18,k=a.t-a.hit;let q;
      if(k<-9)q=-.12*smooth((a.t)/Math.max(8,a.hit-9));else if(k<0)q=lerp(-.12,1,ease.in((k+9)/9));else q=1-smooth(k/16);
      s.x=dx/L*reach*q;s.y=dy/L*reach*q;s.sx=1+(k<-9?-.05*-q*4:k<2?.12:0);s.sy=1-(k<-9?.06:k<2?.08:0);
      if(a.ring&&a.grade===null&&!a.missed&&(Input.pressed('a')||Input.tap)){
        if(k>=PERFECT[0]&&k<=PERFECT[1])a.grade='perfect';else if(k>=GOOD[0]&&k<=GOOD[1])a.grade='good';
        else if(k>-26&&k<0){a.missed=true;Sfx('deny');this.pop('EARLY',a.mine?this.F.d:this.F.a,'#c8ccd8',22,-50);}   // anything earlier is just leftover button mashing
      }
      if(k>=0&&a.res&&(!a.ring||a.grade||a.missed||k>=GOOD[1])){const r=a.res;a.res=null;r(a.grade);}
      if(k>=17&&!a.res){s.x=s.y=0;s.sx=s.sy=1;if(this.atk===a)this.atk=null;}
    },
    async hurt(t,from,dmg,info){
      const s=this.sprite(t);s.hpTo=t.hp/t.max;s.ghostT=16;const o=info.out||{},p=this.mid(t);if(fast()){s.hp=s.hpTo;return;}
      if(info.out&&!info.burst){this.fx.push(MoveFx.impact(p.x,p.y,{crit:o.crit,mult:o.mult}));Sfx(o.crit?'crit':o.mult>1?'super':o.mult<1?'weak':'hit');}else if(!info.burst)Sfx(info.poison?'poison':'hit');
      this.fx.push(MoveFx.num(p.x+(info.n>1?(info.i%2?28:-28):0),p.y-14,dmg,info.poison?'#d8a0f8':o.crit?'#ffe040':o.mult>1?'#ff9058':'#ffffff',{size:o.crit||info.burst?52:o.mult>1?46:38}));
      const heavy=o.crit||o.mult>1||dmg>t.max*.4;s.white=heavy?8:5;if(info.out)this.stop=info.burst?6:heavy?7:3;
      if(info.out)Fx.shake(info.burst?10:heavy?6:3,info.burst?26:heavy?14:8);if(t.side==='mine'&&dmg>t.max*.25)Fx.flash('#f86050',6);
      const back=(s.flip?-1:1)*(heavy?20:11);s.x=back;s.sx=.86;s.sy=1.1;this.tw(s,{x:0,sx:1,sy:1},14,ease.back);await this.w(info.n>1?9:12);
    },
    /** After the blow: what mattered about it, under the line that is there already. The first time each match-up comes up, the game says why. After that you know. */
    async landed({t,mv,out,n}){
      if(fast())return;const w=[],why=out.mult>1&&TYPES[mv.t].why[t.type],k='why_'+mv.t+'_'+t.type,first=why&&!flag(k);
      if(out.crit)w.push('Critical hit!');if(out.mult>1)w.push(first?'Extra hard! '+why:'It hits extra hard!');if(out.mult<1)w.push(`${this.F.label(t)} barely noticed.`);if(n>1)w.push(`Hit ${n} times!`);if(first)setFlag(k);
      if(w.length)await this.say(w.join(' '),first?44:10+w.length*5);else await this.w(6);
      while(this.fx.some(f=>f.def&&f.def.burst))await this.w(2);
    },
    async miss(u,t,text){const s=this.sprite(t);Sfx('whoosh');this.pop('MISS',t,'#d8dce8',28,-20);const d=s.flip?-34:34;await this.tw(s,{x:d},6);await this.tw(s,{x:0},10);await this.say(text,10);},
    async blocked(u,t,text){const p=this.mid(t);if(!fast())this.fx.push(MoveFx.play('shield',{from:p,to:p,type:t.type}));Sfx('guard');Fx.shake(2,8);await this.say(text);},
    async effect({u,t,mv}){this.act(`${this.F.label(u)} used ${mv.name}!`);if(fast())return;const run=MoveFx.play(mv.fx,this.shot(u,t,mv,60));
      const s=this.sprite(u);await this.tw(s,{sx:.94,sy:1.08},8);Sfx(mv.fx);this.fx.push(run);this.tw(s,{sx:1,sy:1},10,ease.back);await this.w(run.hit+6);},
    async charge(u,mv,text){const s=this.sprite(u);this.act(text);Sfx('buff');for(let i=0;i<16;i++)this.burstParts(this.mid(s).x,this.mid(s).y,1,['#fff',typeCol(mv.t)],3,{g:-.06});await this.read(14);},
    async shield(u,text){await this.say(text);},
    async idle(u,why,text){const s=this.sprite(u);this.act(text);if(why==='stun'){Sfx('zap');this.tw(s,{x:5},3).then(()=>this.tw(s,{x:0},5));}else if(why==='sleep')Sfx('sleep');else if(why==='dizzy')this.tw(s,{sx:-1},8).then(()=>this.tw(s,{sx:1},8));await this.read(why==='poison'?6:20);},
    async status(t,s,text){Sfx({poison:'poison',sleep:'sleep',stun:'zap',sticky:'web',dizzy:'debuff'}[s]);this.sprite(t).white=5;await this.say(text);},
    async cured(t,s,text){await this.say(text);},
    async shift(t,k,d,text){
      if(d&&!fast()){Sfx(d>0?'buff':'debuff');const p=this.mid(t),c=d>0?'#ffb040':'#6888e0';for(let i=0;i<14;i++)this.parts.push({x:p.x+rnd(-54,54),y:p.y+(d>0?46:-46)+rnd(-10,10),vx:0,vy:d>0?-2.2:2.2,g:0,t:-i,life:34,s:8,c,up:d>0});}
      await this.say(text);
    },
    async heal(t,from,o={}){const s=this.sprite(t);s.hpTo=t.hp/t.max;if(fast())return;Sfx('mend');const p=this.mid(t);this.pop('+'+(t.hp-from),t,'#90f090');for(let i=0;i<12;i++)this.parts.push({x:p.x+rnd(-50,50),y:p.y+rnd(-20,50),vx:0,vy:-1.4,g:0,t:-i,life:30,s:6,c:'#90f090',plus:true});await this.w(o.small?16:30);},
    async faint(f){
      const s=this.sprite(f);
      // o.vanish: whoever it was just isn't there any more. No tumble, no words, and the colour comes back.
      if(this.o.vanish&&f.side==='foe'){Music(null);this.msg=null;this.quietTo=0;if(!fast()){await this.w(50);this.tw(s,{plate:0},40);await this.tw(s,{a:0},90,k=>k);Sfx('bell');await this.w(80);}s.on=false;return;}if(!fast()){await this.w(4);Sfx('faint');this.act(`${this.F.label(f)} is worn out!`);this.stop=6;s.white=4;await this.tw(s,{sx:1.08,sy:.9},8);await this.tw(s,{sink:1,sy:.8},18,ease.in);this.burstParts(s.x0,s.y0-6,10,['#e8e0d0','#c8b8a0'],3,{g:-.02});}
      s.on=false;this.tw(s,{plate:0},10);await this.w(10);
    },

    // ── the big one ──
    async burst(u,t,m){
      if(fast())return;const s=this.sprite(u);this.warming=[m.fx,this.shot(u,t,m)];Sfx('burst');this.act(`${this.F.label(u)} is humming… louder… LOUDER…`);
      for(let i=0;i<4;i++){this.burstParts(s.x0,s.y0-70,8,['#80ffe0','#ffe890','#f0a0ff'],3,{g:-.08});s.white=4;await this.w(7);}
      this.cut={f:u,m,t:0};this.tw(this.cut,{t:1},78,k=>k);await this.w(70);Fx.flash('#fff',14);await this.w(8);this.cut=null;
      const run=MoveFx.play(m.fx,this.shot(u,t,m));this.fx.push(run);await this.w(run.hit);
    },

    // ── the bag and the net ──
    async item(id,f){const n=ITEMS[id].name;Sfx('item');this.msg=null;if(f===this.F.a&&!fast()){const p=this.mid(f);this.thrown={x:60,y:300,item:id};await this.tw(this.thrown,{x:p.x,y:p.y-40},14);this.thrown=null;}await this.say(`${G.name||'You'} used ${/'|NECTAR|JELLY|OIL/.test(n)?'':/^[AEIOU]/.test(n)?'an ':'a '}${n}.`,12);},
    async net({item,ok,wobbles,f}){
      this.act(`${G.name||'You'} swung the ${item?ITEMS[item].name:'net'}!`);if(fast())return;
      const s=this.sprite(f),p=this.mid(f),n=this.trap={x:60,y:310,k:0,item:item||'bugnet',bag:false,tilt:0};Sfx('swing');
      await this.tw(n,{k:1},26,k=>k);                       // the arc is worked out from k in drawNet()
      Sfx('net');Fx.shake(2,6);s.white=20;this.burstParts(p.x,p.y,14,['#fff','#cfe8f8']);await this.tw(s,{sx:.12,sy:.12,y:-s.s*8},10,ease.in);s.on=false;
      Object.assign(n,{bag:true,x:s.x0,y:p.y});await this.tw(n,{y:s.y0},14,ease.bounce);await this.w(12);
      for(let i=0;i<wobbles;i++){Sfx('wobble',{r:1+i*.12});for(const d of[-1,1,0])await this.tw(n,{tilt:d},d?6:5);await this.w(16);}
      if(ok){this.stop=5;Sfx('caught');n.done=true;Fx.flash('#fff8d8',12);this.burstParts(s.x0,s.y0-30,34,['#ffe860','#fff','#f8a030'],6,{star:true,s:6,life:44});await this.w(34);this.trap=null;return;}
      this.trap=null;Sfx('escape');s.on=true;s.white=10;this.burstParts(p.x,p.y,16,['#fff','#cfe8f8']);await this.tw(s,{sx:1.15,sy:.9,y:0},8);await this.tw(s,{sx:1,sy:1},6);
      await this.say([`${f.name} hopped straight out.`,`${f.name} wriggled free!`,'Argh! Nearly!'][wobbles]);
    },
    async caught({f,where,isNew}){
      Music('victory');await this.showCard({kind:'caught',f,where,isNew,auto:isNew||where!=='party'?170:100});this.msg=null;if(fast())return;
    },
    async ran(){Sfx('escape');this.tw(this.sp.mine,{x:-300},18,ease.in);await this.say('You got away!',14);},

    // ── growing ──
    async xp(list,active){
      if(fast())return;const me=list.find(e=>e.f===active&&e.f.hp>0),rest=list.filter(e=>e!==me&&e.r.levels),s=this.sp.mine;
      // the fight is won: its song is over with the last foe, or when a new level has been celebrated (one after the other, never both)
      const F=this.F,won=!this.o.vanish&&(F.over||!F.foes.some(f=>f.hp>0&&!f.out)),up=me&&me.r.levels;if(won&&!up)Music('victory');
      if(me){
        this.say(`+${me.n} XP!`,0);let{lv,xp}=me.before;s.lv=lv;s.xp=xp/xpNext(lv);await this.w(8);const old=statsOf(Object.assign({},me.f.bug,{lv}));
        for(;lv<me.f.lv;lv++){
          Sfx('xp');await this.tw(s,{xp:1},Math.max(8,26*(1-s.xp)),k=>k);
          Sfx('levelup');if(won)Music('victory');s.lv=lv+1;s.xp=0;s.white=8;s.hpTo=me.f.hp/me.f.max;const p=this.mid(s);this.burstParts(p.x,p.y,18,['#ffe860','#fff','#90e8ff'],5,{star:true,s:6});
        }
        if(me.r.levels)await this.showCard({kind:'level',f:me.f,lv,old,now:statsOf(me.f.bug),auto:90});
        Sfx('xp');await this.tw(s,{xp:me.f.bug.xp/xpNext(me.f.lv)},16,k=>k);
        if(me.r.moult){Sfx('powerup');for(let i=0;i<3;i++){s.white=6;await this.tw(s,{sx:1.08,sy:1.08},6);await this.tw(s,{sx:1,sy:1},6);}this.act(`${me.f.name} molted! A bigger one climbed out.`);await this.read(26);}
        await this.w(6);
      }else await this.say(`The team gained ${list.length?list[0].n:0} XP!`,10);
      if(rest.length){Sfx(up||won?'get':'levelup');await this.showCard({kind:'team',list:rest,auto:66+rest.length*12});}
    },
    async learned(f,m){Sfx('fanfare');this.msg=null;await this.say(`${f.name} learned ${m}!`,26);},
    async learn(bug,m){if(fast())return Test.winAll?-1:bug.moves.map((n,i)=>[MOVES[n].p,i]).sort((a,b)=>a[0]-b[0]).map(e=>MOVES[m].p>e[0]?e[1]:-1)[0];const i=await Scenes.push('learnmove',{bug,move:m,quiet:true});Sfx(i<0?'back':'fanfare');this.msg=null;if(i>=0)await this.say(`${bugName(bug)} learned ${m}!`,16);return i;},
    async evolve(bug,into){Music(null);if(Scenes.defs.evolve)await Scenes.push('evolve',{bug,into});},
    async outro(F){
      const r=F.over,o=this.o;if(r.caught||r.ran||(r.win&&o.vanish))return;
      if(r.lost){Music(null);this.msg=null;await this.say('Everyone is worn out…',30);return;}
      Music('victory');this.tw(this.sp.mine,{y:-10},8).then(()=>this.tw(this.sp.mine,{y:0},8,ease.bounce));
      if(!F.trainer){await this.w(14);return;}
      const who=o.name2?`${o.name} & ${o.name2}`:o.name||'the challenger';this.show(`You beat ${who}!${F.prize?` +${F.prize} coins!`:''}`);
      this.sp.foe.on=false;const them=o.sprite?[o.sprite,o.sprite2].filter(Boolean).map((id,i,a)=>({img:this.portraitOf(id),x:620,to:a.length>1?300+i*96:352,y:180,s:2,foe:true})):[];this.people.push(...them);
      await Promise.all(them.map(p=>this.tw(p,{x:p.to},22)));if(F.prize)Sfx('coin');if(!fast())for(let i=0;i<30;i++)this.parts.push({x:rnd(GW),y:rnd(-60,0),vx:rnd(-.4,.4),vy:rnd(1,2.4),g:.01,t:-i,life:130,s:6,c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#fff'])});
      await this.read(22);if(o.lose)await this.talk(o,o.lose);
    },

    // ── scripted moments ──
    async silence(f){Sfx('powerdown');const s=this.sprite(f);if(f===this.F.a){s.white=10;Fx.shake(2,20);}await this.say(`${f.name} went quiet.`);},
    async unsilence(){Sfx('bloom');Fx.flash('#fff8d8',20);this.burstParts(240,180,40,['#f8d048','#f06080','#70d0f8','#90e060'],7);await this.w(20);},
    /** Added to the rules' own api() for `events`. */
    api(){const B=this;return{
      say:(who,text,o)=>Dialog.say(who,text,o),msg:t=>B.say(t),wait:n=>B.w(n),shake:(m,n)=>Fx.shake(m,n),flash:(c,n)=>Fx.flash(c,n),sfx:(n,o)=>Sfx(n,o),music:(n,o)=>{B.song=n;Music(n,o);},
      bg:n=>{B.bg=n;},
      /** 0 = the world as it should be, 1 = grey and silent. */
      quiet(v=1){B.quietTo=+v;Music(v>.5?'quiet':B.song);},
      burst(side,cols=['#ffe860','#fff'],n=30){const p=B.mid(B.sp[side]);B.burstParts(p.x,p.y,n,cols,6);},
    };},

    // ═══ DRAWING ══════════════════════════════════════════════
    draw(){
      const w=this.wipe;if(w&&w.t<w.n&&this.snap){X.drawImage(this.snap,0,0);MoveFx.transition(w.kind,w.t,w.n);return;}
      this.drawStage();this.drawPlates();this.drawRing();this.drawPanel();
      const m=this.menu;if(m){m.t++;if(m.kind==='party')this.drawParty(m);else if(m.kind==='bag')this.drawBag(m);}
      if(this.banner)this.drawBanner();if(this.card)this.drawCard(this.card);if(this.cut)this.drawCut(this.cut);
      if(w)MoveFx.transition(w.kind,w.t,w.n);
    },
    drawStage(){
      X.save();X.beginPath();X.rect(-20,-20,GW+40,SCENE_H+20);X.clip();
      if(typeof Backdrop!=='undefined')Backdrop.draw(X,this.bg,UI.t);else{X.fillStyle='#a8d8f0';X.fillRect(-20,-20,GW+40,150);X.fillStyle='#8cc868';X.fillRect(-20,130,GW+40,190);}
      for(const f of this.fx)if(f.drawBack)f.drawBack(X);
      const s=this.sp;this.drawBug(s.foe);for(const p of this.people)if(p.foe)this.drawPerson(p);this.drawBug(s.ally);this.drawBug(s.mine);for(const p of this.people)if(!p.foe)this.drawPerson(p);
      this.drawNet();for(const f of this.fx)if(!f.text)f.draw(X);this.drawParts();for(const f of this.fx)if(f.text)f.draw(X);   // words and numbers always on top of the fireworks
      if(this.quietLv>0){X.globalCompositeOperation='saturation';X.globalAlpha=this.quietLv;X.fillStyle='#808080';X.fillRect(-20,-20,GW+40,SCENE_H+20);X.globalCompositeOperation='source-over';X.globalAlpha=this.quietLv*.14;X.fillStyle='#c8c8d0';X.fillRect(-20,-20,GW+40,SCENE_H+20);X.globalAlpha=1;}
      X.restore();
    },
    drawPerson(p){const w=p.img.width*p.s,h=p.img.height*p.s;X.drawImage(p.img,Math.round(p.x-w/2),Math.round(p.y-h),w,h);},
    drawBug(s){
      if(!s.on||!s.f||s.a<=0)return;const b=s.f.bug,z=s.s*(b.giant?1.2:1),W=64*z*Math.abs(s.sx),Hh=64*z*s.sy,feet=s.y0+4;   // a giant from the bottom of a pond stays one
      // a soft shadow keeps feet on the ground while the body jumps about
      const r=Math.round(24*z*Math.min(1,Math.abs(s.sx))*(1-s.sink));X.globalAlpha=s.a;X.fillStyle='rgba(16,20,40,.26)';for(let j=-3;j<=3;j++){const w=Math.round(r*Math.sqrt(1-j*j/12));X.fillRect(Math.round(s.x0+s.x-w),Math.round(s.y0+j*2-2),w*2,2);}X.globalAlpha=1;
      X.save();if(s.sink){X.beginPath();X.rect(0,0,GW,feet);X.clip();}X.globalAlpha=s.a;
      const x=Math.round(s.x0+s.x-W/2),y=Math.round(s.y0+s.y-58*z*s.sy+s.sink*56*z),put=o=>X.drawImage(bugImg(b,Object.assign({flip:s.flip!==s.sx<0},o)),x,y,W,Hh);
      if(s.white>0&&(s.white>8||s.white%4>1))put({sil:'#ffffff'});else if(s.dark)put({sil:'#182038'});else{put({});if(s.f.silent){X.globalAlpha=.75;put({sil:'#8c909c'});}}
      X.restore();
      if(s.f.shield){const p=this.mid(s),k=.5+Math.sin(UI.t*.1)*.15;X.globalAlpha=k;for(const[d,c]of[[0,'#fff'],[4,'#88d0ff']]){X.strokeStyle=c;X.lineWidth=2;X.beginPath();X.ellipse(p.x+s.x,p.y+s.y,30*s.s-d,30*s.s-d,0,0,Math.PI*2);X.stroke();}X.globalAlpha=1;}
    },
    drawParts(){for(const p of this.parts){if(p.t<0)continue;const x=Math.round(p.x),y=Math.round(p.y),k=1-p.t/p.life,s=Math.max(2,Math.round(p.s*(k<.4?k/.4:1)));X.fillStyle=p.c;
      if(p.z)TO(p.z,x,y,18+(p.t/8|0),p.c,'center','bold');
      else if(p.plus){X.fillRect(x-s/2,y-1,s,2);X.fillRect(x-1,y-s/2,2,s);}
      else if(p.up!==undefined)tri(x,y,p.up,p.s);
      else if(p.star){X.fillRect(x-s,y-1,s*2,2);X.fillRect(x-1,y-s,2,s*2);X.fillStyle='#fff';X.fillRect(x-1,y-1,2,2);}
      else X.fillRect(x-s/2,y-s/2,s,s);}},
    drawNet(){
      const t=this.thrown;if(t){const im=t.item?ItemArt.get(t.item):jar();X.drawImage(im,Math.round(t.x-im.width),Math.round(t.y-im.height),im.width*2,im.height*2);}
      const n=this.trap;if(!n)return;
      if(n.bag){const im=netBag(),x=Math.round(n.x-44+n.tilt*7),y=Math.round(n.y-68);X.save();X.translate(x+40,y+68);X.transform(1,0,-n.tilt*.12,1,0,0);X.drawImage(im,-40,-68,80,64);X.restore();if(n.done)for(let i=0;i<3;i++){const a=UI.t*.06+i*2.1;X.fillStyle='#ffe860';const sx=Math.round(n.x+Math.cos(a)*50),sy=Math.round(n.y-40+Math.sin(a)*18);X.fillRect(sx-6,sy-1,12,3);X.fillRect(sx-1,sy-6,3,12);}return;}
      const f=this.sp.foe,k=n.k,x=lerp(60,f.x0,k),y=lerp(310,f.y0-60,k)-Math.sin(k*Math.PI)*110,im=ItemArt.get(n.item);X.save();X.translate(Math.round(x),Math.round(y));X.rotate(Math.floor(k*12)*Math.PI/2);X.drawImage(im,-30,-30,60,60);X.restore();
    },

    // ── name plates ──
    drawPlates(){
      const s=this.sp;if(this.cut||this.fx.some(f=>f.def&&f.def.burst))return;
      if(s.foe.f&&s.foe.plate>0)this.plate(s.foe,Math.round(8-250*(1-s.foe.plate)),10,232,54);
      if(s.mine.f&&s.mine.plate>0)this.plate(s.mine,Math.round(244+250*(1-s.mine.plate)),216,228,76);
      const F=this.F;if(F.trainer&&F.foes.length>1&&s.foe.plate>0)F.foes.forEach((f,i)=>{const x=GW-20-i*17,y=14;cutRect(x-7,y-7,14,14,'#1c2030',4);cutRect(x-5,y-5,10,10,f.hp<=0?'#70748a':f===F.d?GOLD:'#f0604c',3);});
    },
    plate(s,x,y,w,h){
      const f=s.f,mine=s===this.sp.mine;UI.panel(x,y,w,h,'card',{bg:s.f.silent?'#c4c6cc':PAPER});
      const lv='Lv'+s.lv,lw=textW(lv,20);T(lv,x+w-10,y+21,20,INK,'right');fitName(f.name,x+10,y+21,w-28-lw,20);if(!mine&&G.caught[f.id])this.star(x+w-lw-20,y+14);
      const known=mine||f.known,cw=chip(x+8,y+28,known?f.type:'? ? ?',known?typeCol(f.type):'#70748a',74);
      const bx=x+18+cw,bw=w-cw-30,by=y+33;UI.hp(bx,by,bw,s.hp,10);if(s.ghost>s.hp){const g0=Math.round(bw*s.hp);X.fillStyle='#fff0c0';X.fillRect(bx+g0,by,Math.max(1,Math.round(bw*s.ghost)-g0),10);}
      if(mine){T('HP',x+10,y+65,18,'#6a6e80');T(`${Math.round(s.hp*f.max)}/${f.max}`,x+34,y+65,20,INK,'left','bold');UI.bar(x+118,y+58,w-130,5,s.xp,'#48a8f0');T('XP',x+112,y+65,18,'#6a6e80','right');}
      // what's going on with it: hangs below the foe's plate, above yours
      const wide=(f.status?Math.max(60,textW(STATUS[f.status][0],18,'bold')+20):0)+Object.keys(f.stage).reduce((n,k)=>n+(f.stage[k]?textW(STAT[k],18,'bold')+18+Math.abs(f.stage[k])*9:0),0);
      let tx=Math.max(6,Math.min(x+8,GW-6-Math.round(wide)));const ty=mine?y-23:y+h+3;if(f.status)tx+=chip(tx,ty,STATUS[f.status][0],STATUS[f.status][1])+4;
      for(const k in f.stage){const v=f.stage[k];if(v){const n=Math.abs(v),lw=textW(STAT[k],18,'bold'),tw=chip(tx,ty,'',v>0?'#c87820':'#5068a8',lw+14+n*9);T(STAT[k],tx+6,ty+16,18,'#fff','left','bold');X.fillStyle='#fff';for(let i=0;i<n;i++)tri(tx+lw+13+i*9,ty+10,v>0,4);tx+=tw+4;}}
    },
    star(x,y){X.fillStyle='#1c2030';X.fillRect(x-7,y-2,15,5);X.fillRect(x-2,y-7,5,15);X.fillStyle=GOLD;X.fillRect(x-6,y-1,13,3);X.fillRect(x-1,y-6,3,13);X.fillRect(x-3,y-3,7,7);},

    // ── the timing ring ──
    drawRing(){
      const a=this.ring;if(!a||a.t<2)return;const p=a.mine?this.mid(this.F.d):this.mid(this.F.a),k=a.hit-a.t,lit=k<=-GOOD[0]&&k>=-GOOD[1],hot=k<=-PERFECT[0]&&k>=-PERFECT[1],base=a.mine?'#ffb030':'#58b8ff',R=30,r=R+Math.max(0,k)*(this.slow?1.9:2.7);
      const ring=(r,w,c)=>{X.lineWidth=w;X.strokeStyle=c;X.beginPath();X.arc(p.x,p.y,r,0,Math.PI*2);X.stroke();};
      if(a.grade)return;
      X.globalAlpha=a.missed?.3:1;ring(R,7,'#1c2030');ring(R,3,lit?'#fff':'#e8e8f0');ring(r,hot?10:8,'#1c2030');ring(r,hot?6:4,a.missed?'#9098a8':hot?'#fff':lit?'#a8f890':base);X.globalAlpha=1;
      if(!a.missed){const label=Input.label('a'),kw=Math.max(26,textW(label,20,'bold')+14);cutRect(p.x-kw/2,p.y-13,kw,27,'#12141f',4);cutRect(p.x-kw/2+2,p.y-11+(lit?2:0),kw-4,lit?21:20,lit?'#a8f890':'#f8f6e8',3);T(label,p.x,p.y+6+(lit?2:0),20,INK,'center','bold');}
      if(this.slow&&!a.missed)TO(a.mine?'NOW!':'GUARD!',p.x,p.y-R-34,24,lit?'#a8f890':'rgba(255,255,255,0)','center','bold',lit?'#1a1c2c':'rgba(0,0,0,0)');
    },

    // ── bottom panel ──
    drawPanel(){
      const m=this.menu;X.fillStyle='#12141f';X.fillRect(-20,SCENE_H,GW+40,GH-SCENE_H+20);
      if(m&&this['menu_'+m.kind]){X.fillStyle='#2a3350';X.fillRect(-20,SCENE_H+2,GW+40,GH);X.fillStyle='#34406a';X.fillRect(-20,SCENE_H+2,GW+40,3);this['menu_'+m.kind](m);return;}
      if(Dialog.active)return;UI.panel(2,SCENE_H+2,GW-4,GH-SCENE_H-4,'box');const g=this.msg;if(!g)return;let n=Math.floor(g.n);g.lines.forEach((l,i)=>{if(n>0)T(l.slice(0,n),28,SCENE_H+44+i*30,24,INK);n-=l.length;});
    },
    /** What a press in a menu means. */
    menuPick(m,id){
      const n=+id.slice(id.includes(':')?id.indexOf(':')+1:1);
      if(id==='back')this.answer(m.back);else if(m.kind==='moves')this.answer(n);else if(m.kind==='nets')this.answer(m.nets[n]);else if(m.kind==='bag')this.answer(m.ids[n]);
      else if(m.kind==='party'){if(m.ok(this.F.mine[n]))this.answer(n);else Sfx('deny');}else this.answer(id);
    },
    menu_cmd(){
      // Two rows sharing the same columns, so the d-pad always moves the way you'd expect.
      const F=this.F,wild=F.canCatch,three=wild||!(F.trainer||F.o.noRun),hums=Fight.hums,y1=308,h1=58,y2=373,h2=50,hum=F.hum,L=14,W=452,cw=three?145.5:222,cx=i=>Math.round(L+i*(cw+8)),w=Math.round(cw),big={size:24,font:'bold'};
      UI.btn('fight',cx(0),y1,!hums?wild?cx(1)+w-L:W:wild||!three?w:cx(1)+w-L,h1,'FIGHT',{color:'#f07860',text:'#fff8e8',size:30,font:'bold'});
      const nx=cx(hums?1:2);if(wild){UI.btn('net',nx,y1,w,h1,'',{color:'#78c8e8'});X.drawImage(ItemArt.get('bugnet'),nx+8,y1+2,34,34);T('NET',nx+w/2+12,y1+30,28,INK,'center','bold');T(Rules.odds(F.catchChance())+' odds',nx+w/2,y1+49,18,'#20405a','center');}
      if(hums)this.humBtn(L+W-w,y1,w,h1,hum,hum>=100);
      UI.btn('bag',cx(0),y2,w,h2,'BAG',Object.assign({color:'#f0c868',disabled:!!F.o.noItems,icon:(x,y)=>X.drawImage(ItemArt.get('picnic'),x-10,y-14,28,28)},big));
      UI.btn('bugs',cx(1),y2,w,h2,'BUGS',Object.assign({color:'#a0d888',disabled:!F.canSwitch||!F.bench.length,icon:(x,y)=>X.drawImage(BugArt.mini(F.a.id,'right',(UI.t>>4)&1,{gold:F.a.bug.gold}),x-10,y-16,32,32)},big));
      if(three)UI.btn('run',cx(2),y2,w,h2,'RUN',Object.assign({color:'#c8c4dc',disabled:!F.canRun},big));
      if(wild&&Opts.help&&!flag('tipNet')&&F.d.hp<F.d.max*.75)this.tip('Tired bugs are easier to catch.',nx+w/2,y1);
    },
    /** The HUM meter, and the button for the giant attack once it is full. */
    humBtn(x,y,w,h,hum,full){
      const t=UI.t;if(full){const g=Math.sin(t*.12)*.5+.5;X.globalAlpha=.35+g*.4;cutRect(x-6,y-6,w+12,h+13,pick2(t),8);X.globalAlpha=1;}
      UI.btn('hum',x,y,w,h,'',{color:full?pick2(t):'#46507a'});if(!full){cutRect(x+2,y+2,w-4,h-4,UI.isFocus('hum')?'#4c5a8c':'#3a4468',3);if(UI.t<(this.humNote||0))this.tip('Hits fill it: yours and theirs. Full means one giant attack.',0,y);}
      const bx=x+12,by=y+h-20,bw=w-24;cutRect(bx-2,by-2,bw+4,12,'#1c2030',3);const n=Math.round(bw*hum/100);for(let i=0;i<n;i+=2){X.fillStyle=hslHex((i*2.2+t*2)%360,.75,.66);X.fillRect(bx+i,by+(full?Math.round(Math.sin(t*.2+i*.15)):0),2,8);}
      if(full)TO('HUM FULL!',x+w/2,y+30,26,'#fff','center','bold');else{T('HUM',bx,y+29,24,'#c8d0f0','left','bold');T(Math.floor(hum)+'%',x+w-12,y+29,22,'#c8d0f0','right');}
    },
    /** What the giant attack is, before you spend the meter on it. */
    menu_hum(){
      const F=this.F,m=Fight.burstOf(F.a),k=F.d.known?typeMult(m.t,F.d.type):1;let z=16;while(z>10&&textW(m.name,z,'head')>440)z--;H(m.name,GW/2,330,z,'#fff8d0','center');
      const words=`Power ${m.p}. Never misses. Empties the meter.`,w=textW(words,20),x=Math.round((GW-w-92)/2);chip(x,340,m.t,typeCol(m.t),82);T(words,x+92,357,20,'#e8ecff');
      const g=Math.sin(UI.t*.12)*.5+.5;X.globalAlpha=.35+g*.4;cutRect(104,370,250,56,pick2(UI.t),8);X.globalAlpha=1;UI.btn('use',110,374,238,46,'USE IT!',{size:26,font:'bold',color:pick2(UI.t)});if(k!==1)arrow(326,397,k>1,10);
      UI.btn('back',376,374,90,46,'BACK',{size:22,font:'bold',color:'#c8c4dc'});
    },
    menu_moves(m){
      const F=this.F,ms=F.a.moves,foc=ms.findIndex((_,i)=>UI.isFocus('m'+i)),cur=ms[foc]||ms[0];X.fillStyle='#1c2340';X.fillRect(-20,302,GW+40,24);T(cur.desc,16,320,textW(cur.desc,19)>456?18:19,'#f0f0ff');if(cur.acc<100)T(`Hits ${cur.acc}%`,GW-14,320,18,'#f8d870','right');
      ms.forEach((mv,i)=>moveBtn('m'+i,14+(i%2)*202,330+(i>>1)*51,195,47,mv,{foe:F.d}));
      UI.btn('back',420,330,52,98,'BACK',{size:19,font:'bold',color:'#c8c4dc',nofocus:true});
    },
    menu_nets(m){
      const F=this.F,w=404/m.nets.length;T('Which net?',16,321,20,'#f0f0ff');
      m.nets.forEach((id,i)=>{const it=id&&ITEMS[id];UI.btn('n'+i,14+i*w,330,w-6,96,'',{color:id==='honeynet'?'#f8d070':id?'#d8e4f8':'#f0ead6'});const cx=14+i*w+(w-6)/2;X.drawImage(ItemArt.get(id||'bugnet'),cx-18,334,36,36);T(it?`${it.name} ×${G.bag[id]}`:'OLD NET',cx,384,18,INK,'center','bold');const p=F.catchChance(id),bw=Math.min(110,w-30);T(Rules.odds(p),cx,403,20,'#3a6a9a','center');cutRect(cx-bw/2,409,bw,10,'#2b3044',3);X.fillStyle='#58b868';X.fillRect(cx-bw/2+2,411,Math.max(3,(bw-4)*p),6);});   // the bar: which net is the better one here
      UI.btn('back',420,330,52,96,'BACK',{size:19,font:'bold',color:'#c8c4dc',nofocus:true});
    },
    menu_offer(m){
      const n=m.next,F=this.F;X.drawImage(BugArt.mini(n.id,'left',(UI.t>>4)&1),14,305,36,36);let who=`${F.o.name||'The foe'} is about to send ${n.name}.`;if(textW(who,18)>410)who=`Next up: ${n.name}.`;T(who,60,332,textW(who,22)>410?18:22,'#fff');
      const k=n.known?matchup(F.a,n):1;UI.btn('keep',14,358,254,66,`Keep ${F.a.name}`,{size:textW(`Keep ${F.a.name}`,22)>200?18:22,font:'bold',color:'#f0c868'});if(k!==1)arrow(248,391,k>1,9);
      UI.btn('swap',276,358,196,66,'Swap',{size:24,font:'bold',color:'#a0d888'});   // free, and before it comes
    },
    /** RUN from a golden bug: asked once. No is where RUN and BACK were, so a thumb that hurries stays. */
    menu_leave(){
      T('Leave a golden bug?',GW/2,336,26,'#ffe068','center','bold');
      UI.btn('go',14,358,196,66,'Yes, run',{size:24,font:'bold',color:'#c8c4dc'});UI.btn('stay',218,358,254,66,'No',{size:24,font:'bold',color:'#f0c868'});
    },
    /** A yellow note pointing at something on the panel (x = 0: just a note). It keeps left of your bug's plate. */
    tip(text,x,y){
      const lines=wrap(text,202,20),w=Math.ceil(Math.max(...lines.map(l=>textW(l,20))))+28,h=lines.length*22+16,yy=y-h-16+Math.round(Math.sin(UI.t*.08)*2),xx=clamp(x-w/2,6,238-w),ax=clamp(x,xx+22,xx+w-22);
      if(x){X.fillStyle='#2b3044';tri(ax,yy+h+6,false,13);}UI.panel(xx,yy,w,h,'card',{bg:'#fff0a8'});if(x){X.fillStyle='#fff0a8';tri(ax,yy+h+1,false,10);}lines.forEach((l,i)=>T(l,xx+14,yy+24+i*22,20,INK));
    },

    // ── party and bag pages ──
    drawParty(m){
      const F=this.F,foe=m.foe||F.d;UI.backdrop();UI.header(m.title,m.item?`×${G.bag[m.item]}`:'');
      F.mine.forEach((f,i)=>{
        const x=14+(i%2)*232,y=46+(i>>1)*118,w=224,h=110,ok=m.ok(f),id='c'+i,on=UI.isFocus(id);
        cutRect(x,y+3,w,h-1,'#0c1020',5);cutRect(x,y,w,h,on?GOLD:'#2b3044',5);cutRect(x+3,y+3,w-6,h-6,ok?(f===F.a?'#fff0b8':PAPER):'#b8bac4',4);
        X.globalAlpha=f.hp>0&&!f.silent?1:.45;X.drawImage(bugImg(f.bug,{frame:on?(UI.t>>4)&1:0}),x+4,y+34,64,64);X.globalAlpha=1;
        fitName(f.name,x+10,y+22,w-62);T('Lv'+f.lv,x+w-10,y+22,20,INK,'right');chip(x+72,y+30,f.type,typeCol(f.type),74);
        const k=foe.known?matchup(f,foe):1;if(!m.item&&k!==1&&f.hp>0)arrow(x+164,y+40,k>1,8);
        UI.hp(x+74,y+60,w-88,f.hp/f.max,10);T(`${f.hp}/${f.max}`,x+74,y+93,20,INK,'left','bold');
        const tag=f.hp<=0?'WORN OUT':f.silent?'QUIET':f.status?STATUS[f.status][0]:f===F.a?'IN BATTLE':'';if(tag)T(tag,x+w-12,y+93,18,f.hp<=0||f.silent?'#7a3030':'#5a6a98','right','bold');
        if(on)UI.cursor(x-1,y+h/2);UI.hit(id,x,y,w,h,{disabled:!ok});
      });
      if(m.back!==undefined)UI.footer([['a','Choose'],['b','Back']]);else UI.footer([['a','Choose']]);
    },
    drawBag(m){
      UI.backdrop();UI.header('BAG');
      UI.list('bag',18,50,440,350,m.ids.length,(i,x,y,w,h,on)=>{const it=ITEMS[m.ids[i]];cutRect(x,y,w,h,on?GOLD:'#2b3044',5);cutRect(x+2,y+2,w-4,h-4,PAPER,4);X.drawImage(ItemArt.get(m.ids[i]),x+10,y+6,42,42);T(it.name,x+62,y+24,22,INK,'left','bold');T(it.desc,x+62,y+44,18,'#5a5e72');T('×'+G.bag[m.ids[i]],x+w-14,y+25,22,INK,'right');if(on)UI.cursor(x-2,y+h/2);},{rowH:54});
      if(!m.ids.length){UI.panel(60,160,360,64,'box');T('Nothing in here helps in a fight.',240,199,22,INK,'center');}
      UI.footer(m.ids.length?[['a','Use'],['b','Back']]:[['b','Back']]);
    },

    // ── cards and spectacle ──
    drawBanner(){
      const b=this.banner,c=b.boss?'#b8283c':'#2c4a90',y=206;let z=24;while(z>12&&textW(b.text,z,'head')>430)z-=2;X.save();X.translate(Math.round(b.x),0);
      for(const[o,col]of[[0,'#12141f'],[4,'#f8f6e8'],[7,c]]){X.fillStyle=col;X.beginPath();X.moveTo(-40,y+14+o);X.lineTo(GW+40,y-10+o);X.lineTo(GW+40,y+54-o);X.lineTo(-40,y+78-o);X.fill();}
      for(let i=0;i<14;i++){X.fillStyle='rgba(255,255,255,.16)';const q=(i*61+UI.t*7)%(GW+120)-60;X.fillRect(q,y+18+(i*29%42),46,2);}
      if(b.boss)TO('BOSS',40,y+10,22,'#ffe860','left','bold');for(const[dx,dy,k]of[[3,3,'#12141f'],[0,0,'#fff']])H(b.text,GW/2+dx,y+42+z*.1+dy,z,k,'center');X.restore();
    },
    drawCard(c){
      const a=ease.back(Math.min(1,c.t/10)),more=c.t>14&&(c.t>>4)&1;
      if(c.kind==='level'){
        const w=208,x=264,y=Math.round(lerp(-180,20,a)),S=[['HP','hp'],['ATTACK','atk'],['DEFENSE','def'],['SPEED','spd']];UI.panel(x,y,w,164,'box');T(`LEVEL ${c.lv}!`,x+w/2,y+36,28,'#d85020','center','bold');
        S.forEach(([l,k],i)=>{const yy=y+64+i*25;T(l,x+20,yy,20,'#5a5e72');T(c.now[k],x+w-62,yy,22,INK,'right','bold');if(c.t>10+i*5)T('+'+(c.now[k]-c.old[k]),x+w-20,yy,20,STRONG,'right','bold');});this.nextMark(x+w-22,y+148,more);
      }else if(c.kind==='team'){
        const L=c.list,h=64+L.length*38,w=330,x=75,y=Math.round(lerp(-h,Math.max(12,(SCENE_H-h)/2),a));UI.panel(x,y,w,h,'box');T('THE REST GREW TOO',x+w/2,y+32,22,'#d85020','center','bold');
        L.forEach((e,i)=>{const yy=y+46+i*38;X.drawImage(BugArt.mini(e.f.id,'right',(UI.t>>4)&1,{gold:e.f.bug.gold}),x+16,yy,32,32);fitName(e.f.name,x+56,yy+22,170);T('Lv'+e.f.lv,x+w-20,yy+22,22,STRONG,'right','bold');});this.nextMark(x+w-22,y+h-14,more);
      }else if(c.kind==='caught'){
        const w=340,h=226,x=70,y=Math.round(lerp(-240,30,a)),b=c.f.bug;UI.panel(x,y,w,h,'box');
        for(let i=0;i<10;i++){const q=i/10*Math.PI*2+UI.t*.01;X.fillStyle=i&1?'#fff0b0':'#ffe48c';X.beginPath();X.moveTo(x+90,y+112);X.lineTo(x+90+Math.cos(q)*78,y+112+Math.sin(q)*78);X.lineTo(x+90+Math.cos(q+.32)*78,y+112+Math.sin(q+.32)*78);X.fill();}
        X.drawImage(bugImg(b),x+26,y+46,128,128);T('CAUGHT!',x+w/2,y+34,26,'#d85020','center','bold');let z=22;while(z>18&&textW(BUGS[b.id].name,z,'bold')>w-186)z--;const nm=wrap(BUGS[b.id].name,w-184,z,'bold');nm.forEach((l,i)=>T(l,x+168,y+68+i*22,z,INK,'left','bold'));const yy=y+68+nm.length*22;
        chip(x+168,yy-14,BUGS[b.id].type,typeCol(BUGS[b.id].type),78);T('Lv'+b.lv,x+254,yy+3,20,INK);if(c.isNew)chip(x+168,yy+12,'NEW!','#e8483c');if(b.gold)chip(x+(c.isNew?224:168),yy+12,'GOLDEN','#c89018');
        T(c.where==='party'?'It joined your team.':'Team full. It took a hotel room.',x+w/2,y+h-22,20,'#4a5068','center');this.nextMark(x+w-22,y+h-14,more);
      }else if(c.kind==='tip'){
        const w=384,h=196,x=48,y=Math.round(lerp(-200,48,a)),k=(c.t%80)/60,r=k<1?lerp(62,20,k):20,lit=k>.88;shade(.4);UI.panel(x,y,w,h,'box',{bg:'#fff6cc'});const cx=x+90,cy=y+98;
        for(const[q,lw,col]of[[20,6,'#1c2030'],[20,3,'#fff'],[r,7,'#1c2030'],[r,4,lit?'#58c858':'#ffb030']]){X.lineWidth=lw;X.strokeStyle=col;X.beginPath();X.arc(cx,cy,q,0,Math.PI*2);X.stroke();}
        const L=Input.label('a');cutRect(cx-14,cy-12,28,25,'#12141f',4);cutRect(cx-12,cy-10+(lit?2:0),24,20,lit?'#a8f890':'#fff',3);T(L,cx,cy+7+(lit?2:0),20,INK,'center','bold');
        T('TIMING!',x+180,y+42,26,'#d85020','left','bold');[Input.mode==='touch'?'Tap when the':`Press ${L} when the`,'ring closes. Hitting','or getting hit.'].forEach((l,i)=>T(l,x+180,y+78+i*28,22,INK));this.nextMark(x+w-22,y+h-14,more);
      }
    },
    nextMark(x,y,on){if(on){X.fillStyle='#e8483c';tri(x,y,false,7);}},
    /** The cut-in before the giant attack: a slash across the screen and a very determined pair of eyes. */
    drawCut(c){
      const t=c.t,open=smooth(t/.14)*(1-smooth((t-.9)/.1)),h=Math.round(140*open),y=Math.round(150-h/2),col=typeCol(c.m.t);shade(.55*open);if(h<4)return;
      X.save();X.beginPath();X.moveTo(-10,y+18);X.lineTo(GW+10,y-18);X.lineTo(GW+10,y+h-18);X.lineTo(-10,y+h+18);X.clip();X.fillStyle=mixHex(col,'#100818',.55);X.fillRect(0,0,GW,300);
      for(let i=0;i<26;i++){const q=(i*97-UI.t*(14+i%5*5))%(GW+200);X.fillStyle=i%3?mixHex(col,'#ffffff',.25):'#fff';X.fillRect(q<-200?q+GW+200:q,y-10+(i*37)%(h+20),60+i%4*30,i%3?3:2);}
      const mine=c.f.side==='mine',[ex,ey]=eyeOf(c.f.id),z=10,cw=48,ch=16,sx=clamp(ex-18,0,64-cw),sy=clamp(ey-7,0,64-ch),im=bugImg(c.f.bug,{frame:0,flip:mine}),slide=lerp(120,-20,ease.out(t/.35))-t*24;
      X.drawImage(im,mine?64-sx-cw:sx,sy,cw,ch,Math.round((GW-cw*z)/2+(mine?-slide:slide)),Math.round(150-ch*z/2),cw*z,ch*z);X.restore();
      X.strokeStyle='#fff';X.lineWidth=4;for(const d of[0,h]){X.beginPath();X.moveTo(-10,y+18+d);X.lineTo(GW+10,y-18+d);X.stroke();}
      const nk=ease.out((t-.2)/.2);if(nk>0){let q=26;while(q>12&&textW(c.m.name,q,'head')>452)q-=2;const nx=Math.round(lerp(GW+300,GW/2,nk));for(const[dx,dy,k]of[[-3,0,'#12141f'],[3,0,'#12141f'],[0,-3,'#12141f'],[0,4,'#12141f'],[0,0,'#fff8d0']])H(c.m.name,nx+dx,252+dy,q,k,'center');}
    },
  };
  /** A colour that never sits still, for the full HUM meter. */
  const pick2=t=>hslHex(t*2.4%360,.62,.7);
  Scenes.register('battle',Battle);

  // ═════════════════════════════════════════════════════════════
  // "Which move goes?" Used after battles, and by the bag for scrolls and Grow Jelly.
  // A move that is gone is gone, and people press A quickly through the end of a battle. So nothing here happens by a press:
  // A, or a finger on the button, has to stay down for HOLD frames, and one that was already down when this opened doesn't count. B held keeps the old ones.
  const HOLD=42;
  Scenes.register('learnmove',{
    enter(a){this.quiet=!!a.quiet;this.bug=a.bug;this.mv=MOVES[a.move];Object.assign(this,{at:null,n:0,armed:false,got:null,end:0,nudge:0});UI.setFocus('k0','learnmove');Sfx('emote');if(fast())Scenes.pop(-1);},
    update(){
      const id=UI.fire,b=Input.held('b'),down=Input.held('a')||b||!!Input.hold;UI.fire=null;
      if(this.got!==null){Input.tap=null;this.end++;if(this.end>26&&(!down||this.end>150))this.done(this.got);return;}   // the finger comes up here, not in the next screen
      if(id==='_f_b'||Input.pressed('b')){Sfx('back');UI.setFocus('keep','learnmove');if(id)this.nudge=40;}
      if(this.nudge)this.nudge--;if(!down)this.armed=true;let at=null;
      if(this.armed&&Input.hold){const b=UI.tapped(Input.hold,UI.items);if(b&&!b.nofocus){at=b.id;UI.setFocus(at,'learnmove');}}
      else if(this.armed&&down)at=b?'keep':['k0','k1','k2','k3','keep'].find(k=>UI.isFocus(k))||null;
      if(at&&at!==this.at){this.at=at;this.n=0;}
      if(!at){if(this.n>0&&!this.nudge)this.nudge=40;this.n=Math.max(0,this.n-5);if(!this.n)this.at=null;return;}
      if(this.n%7===0)Sfx('tick',{r:.8+this.n/HOLD*.8});
      if(++this.n>=HOLD){this.got=at==='keep'?-1:+at.slice(1);Sfx(at==='keep'?'select':'stamp');Input.buzz(30);}
    },
    done(i){if(this.quiet)return Scenes.pop(i);if(i>=0)Sfx('fanfare');UI.toast(i<0?`${bugName(this.bug)} kept its old moves.`:`${bugName(this.bug)} forgot ${this.bug.moves[i]} and learned ${this.mv.name}!`);Scenes.pop(i);},
    draw(){
      const b=this.bug,m=this.mv;UI.backdrop('#3a3560','#332e58');UI.header('NEW MOVE',`${bugName(b)}  Lv${b.lv}`);
      UI.panel(10,46,460,112,'box');X.drawImage(bugImg(b),18,56,92,92);T(m.name,116,80,28,'#d85020','left','bold');this.facts(m,116,92,344);T(m.desc,116,144,textW(m.desc,20)>344?18:20,INK);
      T(this.got===null?'Hold down the one to forget':this.got<0?'Nothing changes':'Learned!',16,184,22,this.nudge>>2&1?'#f8d048':'#fff','left','bold');
      const fill=(k,x,y,w,h)=>{if(this.at!==k||!this.n)return;const u=Math.min(1,this.n/HOLD);X.globalAlpha=.42;X.fillStyle=k==='keep'?'#4a78d8':'#e8483c';X.fillRect(x+3,y+3,Math.round((w-6)*u),h-6);X.globalAlpha=1;X.fillRect(x+3,y+h-8,Math.round((w-6)*u),5);};
      b.moves.forEach((n,i)=>{const x=12+(i%2)*232,y=192+(i>>1)*60,mine=this.got===i,sh=this.at==='k'+i&&this.n>HOLD*.5&&!mine?(this.n>>1&1)*2-1:0;moveBtn('k'+i,x+sh,y,224,54,mine?m:MOVES[n]);if(!mine)fill('k'+i,x+sh,y,224,54);else if(this.end<12){X.globalAlpha=1-this.end/12;X.fillStyle='#fff';X.fillRect(x+2,y+2,220,50);X.globalAlpha=1;}});
      const i=b.moves.findIndex((_,i)=>UI.isFocus('k'+i)),old=i>=0&&this.got===i?m:MOVES[b.moves[i]];UI.panel(10,314,460,46,'dark');
      if(old){T(old.desc,24,343,textW(old.desc,20)>432?18:20,'#e8ecff');}else T(`${bugName(b)} is happy with what it knows.`,24,343,20,'#e8ecff');
      UI.btn('keep',110,364,260,40,'Keep the old moves',{size:20,color:'#c8c4dc'});fill('keep',110,364,260,40);UI.footer([['a',UI.isFocus('keep')?'Keep':'Swap'],['b','Keep']]);
    },
    /** Type, power and accuracy in one line. */
    facts(m,x,y){const w=chip(x,y,m.t,typeCol(m.t));let px=x+w+12;if(m.p){T('POWER',px,y+16,18,'#5a5e72');px+=54;for(let i=0;i<5;i++){cutRect(px+i*13,y+4,11,12,'#2b3044',2);X.fillStyle=i<pips(m)?(i>3?'#e8483c':'#f89030'):'#c0b8a8';X.fillRect(px+1+i*13,y+5,9,10);}px+=76;}else{T(effectWord(m),px,y+16,18,'#5a4a78','left','bold');px+=70;}if(m.acc<100)T(`Hits ${m.acc}%`,px,y+16,18,'#5a5e72');else if(m.p)T('Never misses',px,y+16,18,'#5a5e72');},
  });
})();
