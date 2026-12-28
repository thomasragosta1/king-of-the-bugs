'use strict';
// ─────────────────────────────────────────────────────────────
// runner.js — two things live here:
//   1. Arcade: the shell shared by runner, dragonfly and flight (how-to
//      screen, pause, hearts, combo, checkpoints, score card). Each game
//      only supplies its own rules and pictures.
//   2. 'runner' (chapter 3→4), THE TRUFFLE DREAM.
// ─────────────────────────────────────────────────────────────

/** Arcade.register(name,def) makes a minigame scene. The picture is painted on a
 *  240×216 canvas and shown at ×2, so every rotation and zoom stays chunky pixels.
 *  def supplies:
 *    title, music, max (score for three stars), good (score for two), par text etc.
 *    howto:[{pic(g,clk),name,keys:[..],touch}]   the buttons, two rows if you can. `sub` is the one line that says what to do; the rest is for finding out
 *    setup()            fresh run            retry()   carry on from just before the faint
 *    step()             one frame of play    outro(n)  win cinematic, true when over
 *    paint(g)           the 240×216 picture  hud()     extras in 480×432 units
 *    per                combo links per multiplier step
 *    progress()         0..1                 stats()   [[label,value],..] for the score card
 *    capBox:[x,width]  where the caption sits, if not the full width
 *    warm()             optional list of functions that pre-build art, one per frame
 *    sect()             name of the part being played   again()  back to its start after a lost go
 *    lost:{title,who,lines}  what somebody has to say when a go is lost
 *    strict             true: out of hearts is out of the go, and the next one is exactly as hard. Only "Timing hits" off makes it kinder
 *    patience:n         lost goes until a story race may be waved through (2). With lost.give, lost.giveBtn: what is said then
 *    giveIn()           what happens when it is, if not just the end
 *  Fainting once carries on from just before. Fainting twice (strict: once) loses the go: try again from
 *  this part (slower, more hearts; strict: exactly as it was), or stop. Nobody touching anything for a while pauses the game. The score card
 *  offers another go; the win you already have stays won (encore).
 *  and calls  this.hurt() gain() link() burst() pop() say() banner() win(). */
const Arcade=(()=>{
  const PW=GW/2,PH=GH/2,lo=makeCanvas(PW,PH),g=lo.getContext('2d'),memo=new Map();
  /** Cached pixel art: art('bed',44,26,p=>{…}) → canvas */
  function art(key,w,h,fn){let c=memo.get(key);if(!c)memo.set(key,c=pxCanvas(w,h,fn));return c;}
  const heart=on=>art('heart'+on,11,10,p=>p.sprite(0,0,['.aaa...aaa.','abbba.abbba','abwbbabbbca','abbbbbbbbca','abbbbbbbbca','.abbbbbbca.','..abbbbca..','...abbca...','....aca....','.....a.....'],on?{a:'#5a1030',b:'#f04860',c:'#b02850',w:'#ffd8e0'}:{a:'#1a1c2c',b:'#3a3e58',c:'#2c3048',w:'#4a5070'}));
  const star=on=>art('star'+on,25,24,p=>{const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5.2:11.6;pts.push([12.5+Math.cos(a)*r,12.8+Math.sin(a)*r]);}p.gpoly(pts,on?'#f8c028':'#4a5070',{});if(on)p.sprite(8,8,['ww','w.'],{w:'#fffbe0'});p.outline(on?'#6a3a08':'#23283a');});
  /** Rows of the 8×8 heading font as booleans, so letters can be rebuilt out of clouds or neon. */
  function glyphs(str){const c=makeCanvas(str.length*8,8),q=c.getContext('2d',{willReadFrequently:true});q.font='8px "Press Start 2P"';q.textBaseline='alphabetic';q.fillStyle='#fff';q.fillText(str,0,8);const d=q.getImageData(0,0,c.width,8).data,out=[];for(let y=0;y<8;y++){out.push([]);for(let x=0;x<c.width;x++)out[y].push(d[(y*c.width+x)*4+3]>127);}return out;}
  const fullMoon=()=>art('fullmoon',126,126,p=>{p.ball(62.5,62.5,61,61,'#e8ecd8',{dither:.7,amb:.35});p.clip();for(const[x,y,r]of[[40,44,13],[74,34,8],[84,72,15],[46,86,10],[66,60,6],[24,68,6],[92,46,5],[70,100,7]]){p.ell(x,y,r,r*.9,'#cdd4c8');p.ell(x+1,y+1,r-1.5,r*.9-1.5,'#d8dece');}p.unclip();});
  /** Key cap for any button; directions get an arrow so no key names are ever written out. Returns its width. */
  function cap(x,y,b){if(!DIRS[b])return UI.hint(x,y,b,'');cutRect(x,y-10,20,20,'#12141f',3);cutRect(x+1,y-9,18,17,'#f8f6e8',3);const[dx,dy]=DIRS[b];X.fillStyle=INK;X.beginPath();X.moveTo(x+10+dx*5,y-1+dy*5);X.lineTo(x+10-dx*3-dy*5,y-1-dy*3-dx*5);X.lineTo(x+10-dx*3+dy*5,y-1-dy*3+dx*5);X.fill();return 24;}

  const PAUSE=[434,4,42,40],AWAY=660,losses={}; // AWAY: frames without any input before the game asks if you are there
  const Shell={
    per:12,capBox:[30,420],
    // ── life of a run ──
    enter(a){this.kept=0;this.best=G.stats.scores[this.name+(a.level||'')]||0;this._fresh(a);this.jobs=this.warm?this.warm():[];UI.setFocus('go',this.name);Music(this.music);
      this._hide=()=>{if(document.hidden)this.pause(true);};document.addEventListener('visibilitychange',this._hide);
    },
    _fresh(a){
      Object.assign(this,{a,mode:'howto',mt:0,clk:0,fails:this.strict?+!!(a.easy||Opts.timing===false):Math.min(2,(a.easy?1:0)+(losses[this.name]||0)),overs:0,acts:0,still:0,away:false,score:0,shown:0,chain:0,topChain:0,inv:0,ready:0,paused:false,parts:[],pops:[],ban:null,line:null,ptr:{down:false,held:false,up:false,x:0,y:0,x0:0,y0:0,n:0},aim:null});
      this.cap=this.fails+(this.strict?1:2);this.heal();this.setup();
    },
    /** Once more from the top for the missing stars. The win you already have stays won. */
    encore(){this.kept=Math.max(this.kept,this.score,1);this.best=Math.max(this.best,this.score);losses[this.name]=0;this._fresh(this.a);this.mode='play';Sfx('go');this.start();},
    leave(){document.removeEventListener('visibilitychange',this._hide);if(World.map)S.mapMusic();},
    /** 1 at first, then a little slower after each time the hearts ran out. */
    get slow(){return[1,.9,.76,.68][Math.min(3,this.fails)];},
    heal(){this.maxH=[3,4,6][Math.min(2,this.fails)];this.hearts=this.maxH;},
    pause(on){if(on&&this.mode!=='play'&&this.mode!=='howto')return;if(on===this.paused)return;this.paused=on;this.still=0;if(!on)this.away=false;Sfx(on?'open':'close');if(on)UI.setFocus('resume',this.name);else{this.ready=this.mode==='play'?50:0;UI.setFocus('go',this.name);}},
    win(){if(this.mode==='play'){this.mode='outro';this.mt=0;this.inv=0;}},
    finish(win,o){if(win)losses[this.name]=0;Scenes.pop(Object.assign({win:win||!!this.kept,score:win?Math.max(1,this.score,this.kept):this.kept||this.score,max:this.max},o));},
    /** Another go after a lost one: from the start of this part, or from the very beginning if nobody pressed anything. */
    another(){const asleep=this.acts<4;if(!this.strict)this.cap=this.fails+2;this.acts=0;this.heal();this.parts=[];this.pops=[];this.line=null;this.ban=null;this.chain=0;if(asleep){this.score=0;this.setup();this.mode='play';this.mt=0;this.start();}
      else{this.again();this.mode='play';this.mt=0;this.inv=90;this.ready=50;this.banner(this.sect(),this.strict?'':'More hearts. Slower world.');}Sfx('go');},

    update(){
      if(typeof Test!=='undefined'&&Test.fast){if(this.t>2)Scenes.pop({win:true,score:1,max:this.max});return;}
      if(this.jobs.length)this.jobs.shift()();
      this._pointer();
      const back=Input.pressed('b')||Input.pressed('start');this._buttons();
      if(this.paused){if(back)this.pause(false);return;}
      if(back&&(this.mode==='play'||this.mode==='howto')){this.pause(true);return;}
      if(back&&this.mode==='over'&&this.mt>30){this.finish(false);return;}
      if(this.ready>0){if(--this.ready%16===1)Sfx('tick');return;}
      this.clk++;this.mt++;this._decor();
      if(this.mode==='play'){if(this._busy())this.still=0;else if(++this.still>AWAY){this.pause(true);this.away=true;return;}if(this.inv>0)this.inv--;this.step();}
      else if(this.mode==='outro'){let over=this.outro(this.mt);if(this.mt>40&&(Input.held('a')||this.ptr.held))for(let i=0;i<2&&!over;i++)over=this.outro(++this.mt); // hold to hurry the ending along
        if(over&&this.gave)this.finish(true,{skipped:true});else if(over){this.mode='tally';this.mt=0;this.stars=Math.min(this.overs?2:3,1+(this.score>=this.good)+(this.score>=this.max));this.record=this.score>this.best;UI.setFocus('done',this.name);Sfx('fanfare');}}
      else if(this.mode==='swoon'){ // out of hearts: the iris closes, we go back a little, everything is kinder
        if(this.mt===34){if(this.strict||++this.fails>=this.cap){this.mode='over';this.mt=0;this.overs++;losses[this.name]=(losses[this.name]||0)+1;this.quip=this.lost.give&&this._enough()?this.lost.give:this.acts<4?null:this.lost.lines[(losses[this.name]-1)%this.lost.lines.length];this.line=null;UI.setFocus('again',this.name);Sfx('lose');return;}
          this.heal();this.parts=[];this.retry();this.inv=90;}
        if(this.mt>70){this.mode='play';this.banner('ONCE MORE, GENTLY','More hearts. Slower world.');}}
      else if(this.mode==='tally'){if(this.mt<150&&this.mt%7===0)this.burst(rnd(PW),-4,3,{v:1.2,g:.03,life:160,c:['#f8d048','#f06080','#70d0f8','#90e060'],s:2});
        if(this.mt>20&&this.shown<this.score){const go=Input.pressed('a')||Input.tap;this.shown=go?this.score:Math.min(this.score,this.shown+Math.ceil(this.score/70));if(go){Input.eat('a');Input.tap=null;}else if(this.mt%4===0)Sfx('tick');}}
    },
    /** Buttons are answered here rather than where they are drawn, so a slow frame can never swallow a press. */
    _buttons(){const f=UI.fire,on=id=>f===id&&(UI.fire=null,Sfx('select'),Input.buzz(),true);
      if(this.paused){if(on('resume'))this.pause(false);else if(on('quit'))this.finish(false);}
      else if(this.mode==='howto'){if(on('go')){this.mode='play';this.mt=0;Sfx('go');this.start();}else if(on('pause'))this.pause(true);}
      else if(this.mode==='play'){if(on('pause'))this.pause(true);}
      else if(this.mode==='over'&&this.mt>30){if(on('again'))this.another();else if(on('stop')){const e=this._enough();if(e&&this.giveIn){this.gave=true;this.mode='outro';this.mt=0;this.giveIn();}else this.finish(e,e?{skipped:true}:{});}}
      else if(this.mode==='tally'&&this.mt>30){if(on('done')){if(this.shown<this.score)this.shown=this.score;else this.finish(true);}else if(on('more'))this.encore();}},
    /** After two lost goes (patience) a story race may be waved through. */
    _enough(){return !!this.a.must&&(losses[this.name]||0)>=(this.patience||2);},
    /** Is anybody there? Counts what they do, too. */
    _busy(){const e=Input.edge,n=DIRN.some(d=>e[d])||e.a||this.ptr.down;if(n)this.acts++;const h=Input.hover,mv=h&&(h.x!==this._bx||h.y!==this._by);if(h){this._bx=h.x;this._by=h.y;}if(mv&&this.clk%20===0)this.acts++;return n||mv||this.ptr.held||Input.held('a')||DIRN.some(d=>Input.held(d));},
    /** One finger or the mouse, in picture coordinates. down = first frame, held, up = released this frame.
     *  aim = where to steer: a held pointer, or a mouse that is moving about, until a direction key is used. */
    _pointer(){const p=this.ptr,h=Input.hold,was=p.held,tap=!h&&!was&&Input.tap,at=h||tap,hop=h&&was&&!h.back&&Math.hypot(h.x-p.x*2,h.y-p.y*2)>110;p.down=!!((h&&!was)||tap||hop); // hop: a second finger came down somewhere else
      const lift=h&&h.back&&p.two;if(hop)p.two=true;else if(!h||lift)p.two=false; // lift: it let go again, and the first one is still there (h.back)
      p.up=!!((was&&!h)||tap||lift);
      if(at){p.x=at.x/2;p.y=at.y/2;if(p.down){p.x0=p.x;p.y0=p.y;p.n=0;}}
      if(p.down&&at.x>PAUSE[0]-4&&at.y<PAUSE[3]+8)p.down=p.up=false;
      p.held=!!h;p.n++;if(h&&h.back&&!lift)p.n=Math.max(p.n,60);
      if(h)this.aim={x:p.x,y:p.y};else if(Input.mode==='touch'||DIRN.some(d=>Input.held(d)))this.aim=null;
      else if(Input.hover&&this._hx!==undefined&&Math.hypot(Input.hover.x-this._hx,Input.hover.y-this._hy)>1)this.aim={x:Input.hover.x/2,y:Input.hover.y/2};
      if(Input.hover){this._hx=Input.hover.x;this._hy=Input.hover.y;}},
    _decor(){for(const q of this.parts){q.l++;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;}this.parts=this.parts.filter(q=>q.l<q.n);if(this.parts.length>260)this.parts.splice(0,this.parts.length-260);
      for(const q of this.pops)q.l++;this.pops=this.pops.filter(q=>q.l<46);if(this.ban&&++this.ban.l>130)this.ban=null;if(this.line&&++this.line.l>this.line.n)this.line=null;},

    // ── things games call ──
    /** Lose a heart. Returns false while still blinking from the last one. */
    hurt(x,y,word='OUCH!'){if(this.inv>0||this.mode!=='play')return false;this.hearts--;this.chain=0;this.inv=this.fails?120:90;Sfx('hit');Fx.shake(6,16);this.pop(x,y-14,word,'#ff8a90');this.burst(x,y,14,{c:['#fff','#ffd048','#ff6070']});if(this.hearts<=0){this.mode='swoon';this.mt=0;this.sx=x;this.sy=y;Sfx('faint');}return true;},
    /** Another link in the combo. Every few links (`per`) raise the multiplier, up to ×5. */
    link(){this.chain++;this.topChain=Math.max(this.topChain,this.chain);if(this.chain%this.per===0&&this.chain<=this.per*4){Sfx('powerup',{r:1+this.mult*.1});this.comboT=20;}},
    get mult(){return Math.min(5,1+Math.floor(this.chain/this.per));},
    /** Score n × the multiplier, with a floating number when x is given. */
    gain(n,x,y,c='#fff8c0',word=''){const v=n*this.mult;this.score+=v;if(x!==undefined)this.pop(x,y,word||'+'+v,c);return v;},
    pop(x,y,text,c='#fff',size=20){this.pops.push({x,y,text,c,size,l:0});if(this.pops.length>10)this.pops.shift();},
    /** Pixel particles. o:{v,vx,vy,ang,fan,g,life,c:[..],s,k:'ring'|'spark'} */
    burst(x,y,n,o={}){for(let i=0;i<n;i++){const an=o.ang===undefined?rnd(6.283):o.ang+rnd(-(o.fan||0),o.fan||0),v=rnd(.3,1)*(o.v===undefined?2:o.v);this.parts.push({x,y,vx:Math.cos(an)*v+(o.vx||0),vy:Math.sin(an)*v+(o.vy||0),g:o.g===undefined?.05:o.g,l:0,n:(o.life||28)*rnd(.6,1.2),c:pick(o.c||['#fff']),s:o.s||2,k:o.k});}},
    banner(text,sub){this.ban={text,sub,l:0};},
    /** Somebody shouts a line at the bottom of the screen while you keep playing. who = character id, or a 48×40 canvas. */
    say(who,text,n=170,y=GH-66){this.line={who,text,n,y,l:0};Sfx('blip');},

    // ── drawing ──
    draw(){
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
      this.paint(g);this._parts();
      if(this.mode==='swoon')this._iris(this.mt<34?1-this.mt/30:(this.mt-36)/30);else if(this.mode==='over')this._iris(0);
      X.drawImage(lo,0,0,GW,GH);
      if(this.mode==='howto')this._howto();else if(this.mode==='over')this._over();
      else{for(const q of this.pops){const a=q.l<6?ease.back(q.l/6):1;X.globalAlpha=clamp((46-q.l)/12,0,1);TO(q.text,clamp(q.x*2,40,GW-40),clamp(q.y*2-ease.out(q.l/40)*26,60,GH-10),Math.round(q.size*a)||1,q.c,'center','bold');X.globalAlpha=1;}
        if(this.mode!=='tally'){if(this.hud)this.hud();this._hud();}
        this._banner();this._caption();if(this.mode==='tally')this._tally();}
      if(this.ready>0&&!this.paused){const n=Math.ceil(this.ready/17);X.globalAlpha=.4;X.fillStyle='#101020';X.fillRect(0,0,GW,GH);X.globalAlpha=1;TO(n,GW/2,GH/2+16,48,'#f8e070','center','head');}
      if(this.paused)this._pause();
    },
    _parts(){for(const q of this.parts){const k=1-q.l/q.n;g.fillStyle=q.c;if(q.k==='ring'){g.globalAlpha=k;const r=q.s*(1.2-k);for(let i=0;i<16;i++)g.fillRect(Math.round(q.x+Math.cos(i*.3927)*r),Math.round(q.y+Math.sin(i*.3927)*r),1,1);g.globalAlpha=1;}
        else if(q.k==='spark'){const r=k>.5?2:1,x=Math.round(q.x),y=Math.round(q.y);g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);}
        else{const s=Math.max(1,Math.round(q.s*Math.min(1,k*2)));g.fillRect(Math.round(q.x),Math.round(q.y),s,s);}}},
    _iris(v){const R=Math.hypot(PW,PH)*clamp(v,0,1);g.fillStyle='#0c0a18';g.beginPath();g.rect(0,0,PW,PH);g.moveTo(this.sx+R,this.sy);g.arc(this.sx,this.sy,R,0,Math.PI*2,true);g.fill('evenodd');},
    _hud(){
      TO(this.score,426,27,24,'#fff','right','bold');if(this.mode==='outro')return; // nothing else in front of the endings
      for(let i=0;i<this.maxH;i++){const b=this.hearts===1&&i===0&&this.clk%30<8?2:0;X.drawImage(heart(i<this.hearts?1:0),10+i*24-b/2,8-b/2,22+b,20+b);}
      if(this.progress){const v=clamp(this.progress(),0,1),x=178,w=126;cutRect(x-3,15,w+6,8,'#12141f',2);X.fillStyle='#4a5070';X.fillRect(x,17,w,4);X.fillStyle='#f8d048';X.fillRect(x,17,Math.round(w*v),4);cutRect(x+Math.round(w*v)-5,13,10,12,'#12141f',3);cutRect(x+Math.round(w*v)-3,15,6,8,'#fff',2);}
      if(this.chain>=this.per){if(this.comboT>0)this.comboT--;const s=16+(this.comboT||0)/2|0,c=['#fff','#fff','#90f0a0','#70d8ff','#ffb0f0','#ffd048'][this.mult];TO('×'+this.mult,12,56,s,c,'left','head');X.fillStyle='#12141f';X.fillRect(12,62,40,5);X.fillStyle=c;X.fillRect(13,63,Math.round(38*(this.mult>=5?1:this.chain%this.per/this.per)),3);}
      const[x,y,w,h]=PAUSE;UI.panel(x+4,y+2,34,32,'glass');X.fillStyle='#f8f6e8';X.fillRect(x+14,y+10,5,16);X.fillRect(x+23,y+10,5,16);
      if(this.mode==='play'&&!this.paused)UI.hit('pause',x,y,w,h,{nofocus:true});
    },
    _banner(){const b=this.ban;if(!b)return;const a=ease.out(b.l/18)*(1-ease.in((b.l-108)/22)),y=92;X.globalAlpha=.72*a;X.fillStyle='#14122a';X.fillRect(0,y-26,GW,b.sub?62:42);X.globalAlpha=a;X.fillStyle='#f8d048';X.fillRect(0,y-26,GW*a,2);X.fillRect(GW-GW*a,y+(b.sub?34:14),GW*a,2);const dx=(1-ease.out(b.l/22))*120;TO(b.text,GW/2-dx,y+3,16,'#fff','center','head');if(b.sub)T(b.sub,GW/2+dx,y+26,20,'#f8e8b0','center');X.globalAlpha=1;},
    _caption(){const c=this.line;if(!c)return;const a=Math.min(ease.out(c.l/12),clamp((c.n-c.l)/12,0,1)),[x,w]=this.capBox,lines=wrap(c.text,w-84,20),h=54,y=c.y+(1-a)*20;X.globalAlpha=a*.94;UI.panel(x,y,w,h,'dark');X.globalAlpha=a;
      cutRect(x+8,y+7,48,40,'#b8d0e8',3);const im=typeof c.who==='string'?Chars.portrait(c.who,{talk:c.l<60&&Math.floor(c.l/5)%2}):null;if(typeof c.who!=='string')X.drawImage(c.who,x+8,y+7,48,40);else if(im)X.drawImage(im,14,8,48,40,x+8,y+7,48,40);else{X.save();X.beginPath();X.rect(x+8,y+7,48,40);X.clip();X.translate(x+32,y+52);X.scale(2,2);Chars.draw(X,c.who,0,0,'down',0,{t:0});X.restore();}
      lines.slice(0,2).forEach((l,i)=>T(l,x+68,y+(lines.length>1?24:33)+i*20,20,'#f8f6e8'));X.globalAlpha=1;},
    _howto(){
      X.globalAlpha=.45;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=1;
      const n=this.howto.length,rh=78,top=70+Math.max(0,3-n)*32;H(this.title,GW/2,34,16,'#12101f','center');H(this.title,GW/2,32,16,'#fff','center');T(this.best?'Best '+this.best:this.sub,GW/2,56,20,'#f8e8b0','center');
      UI.panel(20,top,440,n*rh+18,'box');
      this.howto.forEach((r,i)=>{const y=top+12+i*rh;cutRect(34,y,104,68,'#262a3c',3);X.save();X.beginPath();X.rect(36,y+2,100,64);X.clip();X.translate(36,y+2);r.pic.call(this,X,this.t);X.restore();
        T(r.name,152,y+24,26,INK,'left','bold');
        let x=152;for(const k of r.keys)x+=cap(x,y+46,k);T((r.keys.length?'or ':'')+r.touch,x+(r.keys.length?4:0),y+52,20,'#3a5a90');});
      UI.btn('go',150,GH-72,180,48,'Start',{color:'#a8e0a0',size:24});UI.hit('pause',8,GH-68,110,44,{nofocus:true});UI.hint(20,GH-46,'b','Back');
    },
    _pause(){X.globalAlpha=.6;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=1;UI.items=[];UI.panel(110,86,260,250,'box');H(this.away?'STILL THERE?':'PAUSED',GW/2,122,16,INK,'center');
      let y=142;for(const r of this.howto){let x=132;for(const k of r.keys.slice(0,4))x+=cap(x,y+8,k);T(r.name,Math.max(x+6,170),y+14,20,INK);y+=26;}
      UI.btn('resume',134,224,212,46,'Resume',{color:'#a8e0a0'});
      UI.btn('quit',134,278,212,42,'Stop playing',{color:'#f0b0a8'});},
    /** A lost go. Somebody makes a remark, and the next go is kinder. */
    _over(){const L=this.lost,n=this.mt,a=ease.back(n/24),y=70+(1-a)*50,v=clamp(this.progress(),0,1);for(let i=0;i<26;i++){X.fillStyle=i%4?'#3a3560':'#8a80c0';X.fillRect(hash2(i,1)*GW|0,(hash2(i,2)*GH+this.t*(.1+hash2(i,3)*.25))%GH|0,2,2);}
      X.globalAlpha=clamp(n/10,0,1);UI.panel(66,y,348,206,'box');H(L.title,GW/2,y+38,14,INK,'center');
      const q=this.quip||'It helps to press things.',ls=wrap(q,236,20);cutRect(88,y+58,68,60,'#b8d0e8',3);if(typeof L.who==='string'){const im=Chars.portrait(L.who,{talk:n>20&&n<90&&Math.floor(n/5)%2});if(im)X.drawImage(im,12,8,54,48,90,y+60,64,56);}else X.drawImage(L.who(),90,y+60,64,56);
      ls.slice(0,3).forEach((l,i)=>T(l,168,y+(ls.length>2?72:82)+i*22,20,'#3a5a90'));
      const x0=94,w=292,by=y+150,k=v*ease.out((n-20)/50);cutRect(x0-3,by-6,w+6,12,'#12141f',3);X.fillStyle='#4a5070';X.fillRect(x0,by-3,w,6);X.fillStyle='#f8d048';X.fillRect(x0,by-3,Math.round(w*k),6);cutRect(x0+Math.round(w*k)-6,by-8,12,16,'#12141f',3);cutRect(x0+Math.round(w*k)-4,by-6,8,12,'#fff',2);
      T(this.acts<4?'From the top, then.':'You got to '+this.sect()+'.',GW/2,y+184,20,INK,'center');
      X.globalAlpha=1;if(n<=30)return;UI.btn('again',66,y+220,190,48,'Try again',{color:'#a8e0a0',size:24});UI.btn('stop',268,y+220,146,48,this._enough()?this.lost.giveBtn||'Good enough':'Stop',{color:'#f0d8a8'});},
    _tally(){const goal=this.score<this.good?this.good:this.score<this.max?this.max:0,rows=this.stats().concat(this.stars>2?[]:[goal&&!(this.overs&&this.stars===2)?['Next star at',goal]:['Third star','in one go']]),a=ease.back(this.mt/24),h=214+rows.length*26,y=(GH-h)/2+(1-a)*60;X.globalAlpha=clamp(this.mt/10,0,1);UI.panel(76,y,328,h,'box');H(this.won,GW/2,y+36,14,INK,'center');
      for(let i=0;i<3;i++){const on=i<this.stars&&this.mt>24+i*16,k=on?ease.back((this.mt-24-i*16)/14):1,w=50*k,hh=48*k;if(this.mt===25+i*16&&on)Sfx('star',{r:1+i*.15,tune:1});X.drawImage(star(on?1:0),GW/2-74+i*74-w/2+0,y+78-hh/2-(i===1?6:0),w,hh);}
      rows.forEach(([l,v],i)=>{T(l,104,y+130+i*26,20,'#5a5e74');T(v,376,y+130+i*26,20,INK,'right','bold');});
      const by=y+126+rows.length*26;X.fillStyle='#d8d0b8';X.fillRect(100,by-10,280,2);T('Score',104,by+16,24,INK,'left','bold');T(this.shown,376,by+16,26,ACCENT,'right','bold');
      const rec=this.record&&this.shown>=this.score;const top=Math.max(this.best,this.record?0:this.score);if(rec||top)T(rec?'New best!':'Best '+top,GW/2,by+16,20,rec&&this.t%30<18?'#2a9a50':'#8a8e98','center');
      X.globalAlpha=1;UI.btn('done',102,y+h-62,140,46,'Continue',{color:'#f8e08a'});UI.btn('more',252,y+h-62,132,46,'Play again');},
  };
  return{PW,PH,art,glyphs,fullMoon,cap,register(name,def){Scenes.register(name,Object.defineProperties(Object.create(Shell),Object.getOwnPropertyDescriptors(def)));}};
})();

// ─────────────────────────────────────────────────────────────
// THE TRUFFLE DREAM. A side-on run in four stretches and one climb.
// Heights (h) are measured away from whichever surface you are standing
// on, so when gravity flips the same rules simply hang from the ceiling.
// ─────────────────────────────────────────────────────────────
(()=>{
  const{PW,PH,art,glyphs}=Arcade;
  const FLOOR=172,CEIL=50,PX=62;          // surface lines and the player's column, in picture pixels
  const JUMP=4.4,BOUNCE=5.5,UP=.22,CUT=.5,DOWN=.3; // take-off speeds and gravity: rising, button let go, falling
  const HIT={bed:[18,17],clock:[8,17],cap:[18,15]}; // half width, height of things you can land on
  const PIG=[
    '“Two roads diverged in a wood, and I… I ate both of them.”',
    '“Shall I compare thee to a summer’s ham? Poor choice. Withdrawn.”',
    '“Do not go gentle into that good soup.”',
    '“Hope is the thing with trotters.”',
    'Bravo! Don’t look down, dear.',
  ];
  // Each stretch: name, line under it, speed, colours, and its layout.
  // Layout words: _n move on n px · oN row of spores · b bed · c clock · s spoon · m bouncy cap · gN gap ·
  // a jump arc · * after b/c/g adds the arc over it · D R E A M letters (D+ = high up) · pN the pig · F gravity flips
  const STRETCH=[
    {name:'LIGHTS OUT',sub:'Somebody has left the hospital running.',v:1.9,
      sky:['#1a1446','#2a1c66','#44288a','#6a34a0','#9a44b0','#d060b8','#f890b8'],far:'#4a2c8c',cap:'#d83c84',spot:'#ffd8e8',stem:'#b8a4ec',turf:'#46c8b0',body:'#34307c',glow:'#a0fff0',moon:'sleep',
      lay:'_150 o5 _70 b* _150 c* _120 o4 _50 b* _120 c _62 c* _110 p0 o8 _40 b*D _150 c* _60 o5 _50'},
    {name:'PILLOW WEATHER',sub:'Duck the cutlery.',v:2,
      sky:['#ff86b8','#ff9cba','#ffb4b8','#ffccb4','#ffe0b4','#fff0c4','#fffbe0'],far:'#f58cb0',cap:'#f8643c',spot:'#ffffff',stem:'#ffe8d0',turf:'#fff4f8',body:'#e07ab0',glow:'#fff27a',moon:'smile',
      lay:'_110 o4 _40 s _140 b* _130 m _170 s _120 c* _110 mR _170 s _130 b* _120 s _120 g44* _120 m _160 o4 _40'},
    {name:'THE OTHER WAY UP',sub:'Down has been moved. We apologize.',v:2.1,
      sky:['#062e3c','#08484c','#0c685c','#1c8a64','#58b060','#a4d458','#e8f470'],far:'#0c5a58',cap:'#f8d83c',spot:'#2a7a58',stem:'#d8f4a8',turf:'#ff70d4',body:'#5a2480',glow:'#ffffff',moon:'odd',
      lay:'_70 F _190 o5 _50 b* _130 c* _120 s _130 p1 o7 _40 m _165 s _100 b*E _140 g50* _120 c _66 c* _110 F _170'},
    {name:'SOUP',sub:'It is always soup in the end.',v:2.3,
      sky:['#122462','#1c3e8e','#2c62b4','#5088c8','#90a8c0','#e8bc78','#ffd458'],far:'#2c4c9c',cap:'#ff9428',spot:'#fff0b0',stem:'#9cd0ff',turf:'#ffd84c',body:'#b85024',glow:'#ffffff',moon:'melt',
      lay:'_110 o4 _50 g56* _130 b* _125 s _130 g60* _120 c* _105 s _120 m _190 p2 g64* _130 bA _95 c* _120 s _120 c _68 b* _110 g60* _130 m _180 o5 _60'},
  ];
  // The climb, bottom to top: each pair is left side, right side. o spore · x clock on a branch · s spoon · M letter
  const CLIMB=('o. o. o. .o .o .o xo .o .. o. o. ox o. o. .. .o .o so .o .. .. o. ox o. .. .o xo .o .. o. o. os o. .. .o .o xo .o .. .M .. .. o. ox o. .. .o so .o .. '
    +'o. os o. .. .o xo .o .. o. ox o. .. .o so .o .. .o .o oo oo oo oo oo oo .. .. .. ..').split(' ');
  const ROW=24;

  // ── pictures ──────────────────────────────────────────────
  const PJ=ramp('#7cb8ec'),SKINS={guy:ramp('#f2c096'),girl:ramp('#e8b088')},HAIRS={guy:ramp('#6a4226'),girl:ramp('#383a66')},HAT=ramp('#4a70c8');
  /** The dreamer (you): hospital pajamas, nightcap, bunny slippers. 34×38, feet at y=35, facing right. */
  const kid=pose=>art('kid_'+Chars.whoIs()+pose,34,38,p=>{const her=Chars.whoIs()==='girl',SKIN=SKINS[Chars.whoIs()],HAIR=HAIRS[Chars.whoIs()];
    const slipper=(x,y,a=0)=>{p.ball(x+1,y,3.2,2,'#fff0f4');p.set(x-1,y-2-(a?1:0),'#ff9ab8');p.set(x-1,y-3-(a?1:0),'#fff');p.set(x+3,y-1,'#402838');};
    const leg=(hx,hy,kx,ky,fx,fy)=>{p.limb([[hx,hy],[kx,ky],[fx,fy-1]],2.6,1.9,PJ);slipper(fx,fy);};
    const arm=(sx,sy,ex,ey,x,y)=>{p.limb([[sx,sy],[ex,ey],[x,y]],2,1.6,PJ);p.ball(x,y,1.6,1.6,SKIN);};
    const torso=(x,y,rot=0)=>{p.ball(x,y,4.6,6,PJ,{rot});p.clip();for(let i=-8;i<9;i+=4)p.line(x-6,y+i-2,x+6,y+i+rot*4,'#d8f0ff');p.unclip();};
    const head=(x,y,face,tail=0)=>{if(her){const low=y>18,s=tail*1.6;   // her tail streams out behind
        p.limb(low?[[x-5,y+1],[x-8,y+3],[x-9,y+7]]:[[x-5,y+1],[x-10,y+2+s*.5],[x-13,y+6+s],[x-13.5,y+11+s*.5]],3,1.2,HAIR);}
      p.ball(x-1,y,6,5.6,HAIR);if(her)p.rect(x-7,y,2,3,'#f8c838');p.ball(x+1,y+1,5,4.8,SKIN);p.poly([[x-7,y-2],[x+7,y-2],[x+6,y-5],[x+1,y-8],[x-4,y-8],[x-8,y-7+tail]],HAT[2]);p.limb([[x-1,y-6],[x-7,y-7+tail],[x-11,y-4+tail*2]],2.6,1,HAT);p.ball(x-11,y-3+tail*2,2,2,'#fff6c0');
      p.rect(x-6,y-3,13,2,'#e8f0ff');if(face==='x'){p.sprite(x+1,y,['a.a.a','.a...','a.a.a'].map(r=>r.slice(0,3)),{a:'#402030'});p.rect(x+3,y+4,2,1,'#a03848');}
      else if(face==='joy'){p.sprite(x+1,y,['.a..a','a.aa.'].map(r=>r.slice(0,5)),{a:'#402030'});p.rect(x+2,y+3,3,2,'#a03848');}
      else{p.rect(x+3,y,2,3,'#302030');p.set(x+3,y,'#fff');p.set(x+1,y+3,'#f09080');p.rect(x+4,y+4,2,1,'#a03848');}};
    const k=pose.slice(0,3);
    if(k==='run'){const f=+pose[3]*Math.PI/3,L=(ph)=>{const c=Math.cos(ph),s=Math.sin(ph),fx=16+c*8,fy=35-Math.max(0,s)*7;leg(15,25,16+c*4+2,30-Math.max(0,s)*3,fx,fy);},b=Math.abs(Math.sin(f))*1.6;
      arm(14,18-b,18-Math.cos(f)*5,23-b,20-Math.cos(f)*7,20-b);L(f+Math.PI);torso(15,20-b,.15);L(f);head(18,10-b,'',Math.sin(f)*1.5);arm(15,18-b,13+Math.cos(f)*5,23-b,16+Math.cos(f)*7,20-b);}
    else if(pose==='up'){arm(14,17,20,13,23,8);leg(14,25,19,26,17,31);torso(15,20,.1);leg(16,25,21,27,23,31);head(18,10,'',2);arm(15,18,10,22,7,25);}
    else if(pose==='down'){arm(14,17,9,12,6,8);leg(14,25,11,29,8,33);torso(15,20);leg(16,25,20,28,22,33);head(18,11,'',-2);arm(16,17,22,12,26,9);}
    else if(k==='sli'){arm(9,28,5,31,3,33);leg(16,31,22,31,29,34);torso(14,29,1.2);leg(16,32,21,33,26,35);head(11,22,'joy',+pose[5]?1:0);arm(12,28,17,25,20,22);}
    else if(pose==='bonk'){arm(13,18,7,15,4,18);leg(14,25,9,27,6,31);torso(15,20);leg(16,25,22,27,25,30);head(16,11,'x',1);arm(17,18,23,15,27,17);}
    else if(k==='cli'){const u=+pose[5];arm(16,18,21,u?13:18,26,u?9:15);leg(14,26,20,u?30:26,24,u?33:29);torso(14,21,.1);leg(14,26,19,u?26:31,23,u?29:34);head(16,11,'',u?1:0);arm(15,18,20,u?18:13,25,u?16:9);}
    else{arm(13,18,7,14,5,8);arm(18,18,24,14,26,8);leg(13,26,12,30,11,35);leg(18,26,19,30,19,35);torso(16,21);head(16,11,'joy',1);}
    p.outline();});

  const clock=f=>art('clock'+f,24,26,p=>{p.limb([[8,20],[6,24]],1.4,1.2,'#8a5a20');p.limb([[16,20],[18,24]],1.4,1.2,'#8a5a20');p.ball(6,5,3.6,3,'#f0b830',{rot:-.6});p.ball(18,5,3.6,3,'#f0b830',{rot:.6});p.limb([[12,5],[12+(f?2:-2),2]],1,1.4,'#8a5a20');p.ball(12,14,8.6,8.2,'#e84a50');p.ell(12,14,6.2,6,'#fffbe8');
    p.line(12,14,12,10,'#403050');p.line(12,14,15,15,'#403050');p.rect(8,12,2,2,'#403050');p.rect(15,12,2,2,'#403050');p.rect(10,17,5,f?2:1,'#c04050');p.set(12,9,'#c0a890');p.outline();});
  const bed=()=>art('bed',48,32,p=>{for(const x of[6,40]){p.rect(x,20,2,7,'#8a98b8');p.ball(x+.5,28,2,2,'#4a4e68');}p.rect(3,7,3,17,'#c8d4ec');p.rect(3,7,1,17,'#fff');p.rect(42,12,3,12,'#c8d4ec');p.rect(4,20,40,3,'#8a98b8');p.rect(5,14,38,6,'#f4f8ff');p.rect(5,18,38,2,'#c4d0e8');
    p.ball(11,12,5.5,3,'#ffffff');p.ball(29,14,14,5.5,'#58a8e8');p.rect(15,14,28,5,ramp('#58a8e8')[2]);p.rect(15,18,28,2,ramp('#58a8e8')[1]);p.rect(15,13,4,7,'#e8f4ff');for(const[x,y]of[[24,13],[31,11],[37,15],[28,17]]){p.set(x,y,'#d8f0ff');p.set(x+1,y,'#d8f0ff');}p.outline();});
  /** Giant spoon hanging from the sky, handle long enough to leave the picture. */
  const spoon=()=>art('spoon',34,176,p=>{p.limb([[17,0],[17,60],[16,130]],3,2,'#b8c4dc');p.line(16,0,15,130,'#ffffff');p.ball(17,152,12,17,'#b8c4dc');p.ball(17,154,9,13,ramp('#94a0c0'),{light:[.5,.6]});p.ball(17,160,8.4,8,'#ffb040');p.ell(14,156,2,1,'#ffe8a0');p.limb([[21,165],[22,172]],1.4,1.8,'#ffb040');p.sprite(8,142,['w..','ww.','w..','w..'],{w:'#ffffff'});p.outline();});
  const lid=(p,cx,cy,r,ry,cap,spot,o={})=>{ // a mushroom cap: gills underneath, a dome, spots, and it is melting a little
    const q=new Px(p.w,p.h),c=typeof cap==='string'?ramp(cap):cap;q.ball(cx,cy,r,ry,c,{dither:.35});for(let y=Math.floor(cy+ry*.25);y<p.h;y++)for(let x=0;x<p.w;x++)q.d[y*p.w+x]=0;
    p.ell(cx,cy+ry*.2,r*.94,ry*.26,mixHex(c[0],'#200830',.35));for(let x=-r*.8;x<r*.85;x+=3)p.line(cx+x*.4,cy+ry*.1,cx+x,cy+ry*.36,c[1]);
    q.clip();for(const[x,y,s]of o.spots||[[-.55,-.2,.15],[-.05,-.6,.18],[.45,-.3,.14],[.1,-.05,.1],[-.85,.1,.1],[.8,.05,.1]])q.ell(cx+x*r,cy+y*ry,s*r,s*r*.7,spot);q.unclip();p.stamp(q,0,0);
    for(const[x,l]of o.drips||[]){p.limb([[cx+x*r,cy+ry*.1],[cx+x*r,cy+ry*.25+l]],2.2,1.6,c);p.ell(cx+x*r,cy+ry*.25+l+1,2,2,c[2]);p.set(cx+x*r-1,cy+ry*.2+l,c[4]);}};
  const bouncer=(i,sq)=>art('bouncer'+i+sq,46,30,p=>{const s=STRETCH[i];p.limb([[23,14],[23,29]],6,7.5,s.stem);lid(p,23,sq?17:14,20+sq*2,13-sq*4,s.cap,s.spot);p.outline();});
  const spore=(i,f)=>art('spore'+i+f,13,13,p=>{const c=STRETCH[i].glow;p.ring(6,6,5,5,c+'66');if(f===1)p.ring(6,6,6,6,c+'44');p.ball(6,6,3.4,3.4,i===1?'#ffd030':i===3?'#fff0a0':'#90f8e8',{amb:.35});p.set(5,4,'#fff');p.set(4,5,'#fff');if(i===1)p.outline('#c0503c');});
  const letter=ch=>art('letter'+ch,21,21,p=>{p.ball(10,10,9,9,'#ffd048',{amb:.2});p.ring(10,10,9,9,'#fff4b0');glyphs(ch).forEach((r,y)=>r.forEach((v,x)=>v&&p.set(x+7,y+6,'#5a2080')));p.outline('#5a2080');});
  /** The Truffle Pig, airborne and entirely unembarrassed. Faces left. */
  const pig=f=>art('pig'+f,46,36,p=>{const pk=ramp('#f49cb0');p.limb([[36,14],[41,11],[42,15],[39,16]],1.2,.8,pk);p.limb([[15,25],[13,31]],2.2,1.8,pk);p.limb([[31,25],[34,31]],2.2,1.8,pk);p.ball(25,18,13,9.5,pk);p.ball(13,15,8.5,8,pk);p.limb([[21,25],[20,32]],2.2,1.8,pk);p.limb([[28,25],[29,32]],2.2,1.8,pk);
    p.poly([[10,9],[13,2],[17,8]],pk[1]);p.ball(6,17,4,3.4,'#ffb8c8');p.rect(4,16,1,2,'#a04060');p.rect(7,16,1,2,'#a04060');p.rect(10,12,2,3,'#302030');p.set(10,12,'#fff');p.ring(11,13,3.2,3.2,'#f8d048');p.line(14,15,16,21,'#f8d048');p.poly([[13,23],[9,20],[9,26]],'#6040a0');p.poly([[13,23],[17,20],[17,26]],'#6040a0');p.rect(12,22,2,2,'#f8d048');
    if(f)p.gpoly([[22,13],[20,-1],[27,2],[33,1],[31,13]],'#f0f4ff');else p.gpoly([[22,14],[22,29],[28,26],[35,28],[32,14]],'#dfe6ff');p.outline();});
  /** The moon starts asleep and gets steadily less so. */
  const moon=k=>art('moon_'+k,70,84,p=>{const c=k==='odd'?'#b8f0a0':k==='smile'?'#fff0a0':'#fff2c8';p.ball(35,38,27,27,c,{dither:.6,amb:.3});p.clip();for(const[x,y,r]of[[20,26,5],[50,52,6],[46,22,3],[24,56,4]])p.ell(x,y,r,r*.8,ramp(c)[2]);p.unclip();
    if(k==='melt')for(const[x,l]of[[18,10],[26,18],[37,14],[47,20],[54,8]]){p.limb([[x,54],[x,62+l]],3.4,2.2,ramp(c));p.ball(x,63+l,2.6,2.6,ramp(c));}
    const e='#5a4070';if(k==='sleep'){p.curve(20,36,26,42,31,36,e,1);p.curve(41,36,46,42,52,36,e,1);p.curve(31,50,36,54,41,50,e,1);}
    else if(k==='smile'){p.curve(20,38,26,31,31,38,e,2);p.curve(41,38,46,31,52,38,e,2);p.curve(27,47,36,58,46,47,e,2);p.ell(19,46,3,2,'#ffa8a0');p.ell(53,46,3,2,'#ffa8a0');}
    else{for(const x of[25,46]){p.ell(x,36,6,k==='odd'?6:7,'#fff');p.ell(x+(k==='odd'?0:1),k==='odd'?36:39,2.4,2.4,e);p.ring(x,36,6,k==='odd'?6:7,e);}p.ell(36,53,k==='odd'?3:5,k==='odd'?3:4,e);}
    if(k==='sleep'){p.poly([[14,22],[56,18],[44,6],[30,4]],HAT[2]);p.limb([[36,8],[58,6],[64,16]],5,1.6,HAT);p.ball(64,18,3.4,3.4,'#fff');p.limb([[14,23],[34,16],[56,19]],2.6,2.6,'#ffffff');}});

  // ── backdrops, one set per stretch ──
  const TAU=Math.PI*2;
  const sky=i=>art('sky'+i,256,PH,p=>{const c=STRETCH[i].sky.map(c32);for(let y=0;y<PH;y++)for(let x=0;x<256;x++){const v=y/PH*6.6-.1+.55*Math.sin(TAU*x/128+y*.045)+.3*Math.sin(TAU*x/64-y*.07),n=clamp(v+(BAYER[(y&3)*4+(x&3)]-.5)*.5,0,6.99);p.d[y*256+x]=c[n|0];}});
  /** Marbled contour lines on a tile that wraps both ways. Drawn in wobbling strips over the sky. */
  const swirl=i=>art('swirl'+i,128,128,p=>{const c=STRETCH[i].sky,a=c32(c[6]+(i===1?'78':'48')),b=c32(c[0]+'38');for(let y=0;y<128;y++)for(let x=0;x<128;x++){const X_=TAU*x/128,Y=TAU*y/128,v=(Math.sin(X_*2+Math.sin(Y)*1.6)+Math.sin(Y*2+Math.cos(X_)*1.8)+2)*1.5,f=v-Math.floor(v);if(f<.16)p.d[y*128+x]=a;else if(f>.5&&f<.62)p.d[y*128+x]=b;}});
  const far=i=>art('far'+i,240,130,p=>{const s=STRETCH[i],c=ramp(s.far,{contrast:.55});for(const[x,h,r]of[[24,92,22],[70,58,15],[112,104,26],[158,66,17],[204,84,21]]){p.limb([[x,130],[x+4,130-h*.5],[x,134-h]],5,3,[c[1],c[1],c[2],c[2],c[2]]);lid(p,x,134-h,r,r*.72,[c[1],c[2],c[2],c[3],c[3]],c[3],{drips:[[-.5,8],[.35,14]]});}});
  const mid=i=>art('mid'+i,340,150,p=>{const s=STRETCH[i];for(const[x,h,r,l]of[[44,96,30,6],[112,56,18,-4],[182,122,36,-8],[246,66,21,5],[302,98,27,-5]]){p.limb([[x,152],[x+l,152-h*.5],[x,152-h]],r*.3,r*.2,s.stem);lid(p,x,152-h,r,r*.74,s.cap,s.spot,{drips:[[-.62,r*.35],[-.2,r*.7],[.5,r*.5]]});}});
  const turf=i=>art('turf'+i,160,70,p=>{const s=STRETCH[i],t=ramp(s.turf),b=ramp(s.body);for(let y=8;y<70;y++)for(let x=0;x<160;x++){const v=Math.sin(TAU*x/80+y*.12)+Math.sin(TAU*x/160-y*.2)*1.2,q=clamp(3.1-y/26+(Math.abs(v)<.22?1:0),0,4);p.d[y*160+x]=c32(b[q|0]);}
    for(let x=0;x<160;x++){const d=13+Math.round(3*Math.sin(TAU*x/40)+3*Math.sin(TAU*x/160*3+1));for(let y=6;y<d;y++)p.set(x,y,t[y<8?4:y>d-3?1:y>d-6?2:3]);}
    for(const[x,l]of[[12,11],[47,18],[82,9],[109,21],[143,13]]){p.limb([[x,12],[x,14+l]],2.6,1.8,t);p.ell(x,15+l,2,2,t[2]);p.set(x-1,13+l,t[4]);}
    for(let x=2;x<160;x+=9){const h=2+Math.round(hash2(x,i)*3);p.line(x,7,x+1,7-h,t[4]);p.line(x+2,7,x+2,8-h,t[3]);}});
  const cloud=(w,c)=>art('cloud'+w+c,w,w*.55|0,p=>{const n=w/14|0,r=ramp(c,{contrast:.5});for(let i=0;i<n;i++){const x=w*(.14+.72*i/(n-1)),k=Math.sin(Math.PI*(i+.6)/(n+.2));p.ball(x,w*.38-k*w*.12,w*(.1+k*.09),w*(.08+k*.08),r,{amb:.4});}});
  const puffy=(str,c)=>art('puffy'+str+c,str.length*52,52,p=>{const r=ramp(c,{contrast:.6});glyphs(str).forEach((row,y)=>row.forEach((v,x)=>v&&p.ball(x*6.5+3,y*6.5+4,4.6,4.4,r,{amb:.35})));});
  const bark=()=>art('bark',72,96,p=>{const r=ramp('#8a5a90');for(let y=0;y<96;y++)for(let x=0;x<72;x++){const u=Math.abs(x-34)/36,v=Math.sin(x*.55+Math.sin(TAU*y/96+x*.1)*2.2),q=clamp((1-u)*3.6+(v>.75?-1.3:v<-.8?.9:0)+(x<30?.5:0),0,4);p.d[y*72+x]=c32(r[q|0]);}for(const[x,y]of[[20,24],[50,66]]){p.ell(x,y,5,7,r[0]);p.ring(x,y,6,8,r[3]);p.rect(x-2,y-1,2,3,'#ffe890');p.rect(x+2,y-1,2,3,'#ffe890');}});
  const branch=()=>art('branch',44,20,p=>{p.limb([[0,12],[20,14],[42,9]],4,1.8,'#8a5a90');p.ball(34,6,5,3,'#f070a8');p.ball(14,8,4,2.6,'#ff98c0');p.outline();});
  /** Sky above the climb, one long strip from midnight to noon. */
  const dawn=()=>art('dawn',64,1100,p=>{const c=['#241650','#3c2070','#6a2c8c','#a83c98','#e05c94','#ff8c84','#ffb884','#ffdc9c','#d8f0f0','#a0e0ff','#78ccff'].map(c32);for(let y=0;y<1100;y++)for(let x=0;x<64;x++)p.d[y*64+x]=c[clamp((1-y/1100)*11+(BAYER[(y&3)*4+(x&3)]-.5)*.9,0,10.99)|0];for(let i=0;i<60;i++)p.set(hash2(i,1)*64,1100-hash2(i,2)*330,'#fff8d8');});

  // ── layout ────────────────────────────────────────────────
  /** Where a leap with take-off speed v from height h passes, one point per frame: spores are laid on it. */
  function leap(v,h,speed){const out=[];for(let x=0;h>=0&&out.length<90;x+=speed){out.push([x,h]);h+=v;v-=v>0?UP:DOWN;}return out;}
  function layout(){
    const it=[];let x=0;const zones=[],flips=[];
    STRETCH.forEach((s,i)=>{const from=x,add=(k,dx,h,o)=>it.push(Object.assign({k,x:x+dx,h,i},o));
      const arc=()=>{const L=leap(JUMP,0,s.v),half=L[L.length-1][0]/2;for(let n=6;n<L.length-4;n+=5)add('o',L[n][0]-half,L[n][1]+9);};
      for(const w of s.lay.split(' ')){const n=parseInt(w.slice(1))||0,star=w.includes('*'),ch=w.match(/[DREAM]/);
        if(w[0]==='_'){x+=n;continue;}
        if(w[0]==='o')for(let j=0;j<n;j++){add('o',0,11);x+=15;}
        else if(w[0]==='p')add('pig',0,0,{n});
        else if(w==='F'){add('flip',0,0);flips.push(x);}
        else if(w[0]==='g'){add('gap',0,0,{w:n});}
        else if(w[0]==='s'){add('spoon',0,17);for(let j=-1;j<2;j++)add('o',j*15,6);}
        else if(w[0]==='m'){add('cap',0,0,{sq:0});const L=leap(BOUNCE,HIT.cap[1],s.v);for(let j=8;j<L.length-8;j+=6)add('o',L[j][0]-9,L[j][1]+9);if(ch)add('letter',L[24][0]-9,L[24][1]+30,{ch:ch[0]});}
        else add(w[0]==='b'?'bed':'clock',0,0);
        if(star)arc();if(ch&&w[0]!=='m')add('letter',0,w[0]==='b'&&!star?46:64,{ch:ch[0]});}
      zones.push({from,to:x});});
    return{it,zones,flips,end:x};
  }
  const MAP=layout(),SPORES=MAP.it.filter(o=>o.k==='o').length+CLIMB.join('').split('o').length-1;

  /** Draw a wrapping strip. up=true hangs it from the top edge instead. */
  function strip(g,im,scroll,y,up){const w=im.width;let x=-(((scroll%w)+w)%w);for(;x<PW;x+=w){if(up){g.save();g.translate(0,im.height+y);g.scale(1,-1);g.drawImage(im,Math.round(x),0);g.restore();}else g.drawImage(im,Math.round(x),Math.round(y));}}

  /** Little stage behind the how-to pictures. */
  function demo(g,z){g.drawImage(sky(z),40,70,100,64,0,0,100,64);g.drawImage(turf(z),0,0,100,16,0,46,100,16);g.fillStyle=ramp(STRETCH[z].body)[2];g.fillRect(0,62,100,4);}

  Arcade.register('runner',{
    title:'THE TRUFFLE DREAM',strict:true,sub:'Run to the tree at the end.',won:'WAY UP HIGH',music:'dream',good:8000,max:15000,
    howto:[
      {name:'Jump',keys:['a'],touch:'tap',pic(g,t){const u=(t%80)/42,h=u<1?Math.sin(u*Math.PI)*24:0;demo(g,0);g.drawImage(bed(),Math.round(92-(t%80)*1.7),26);g.drawImage(kid(h?u<.5?'up':'down':'run'+((t>>2)%6)),18,Math.round(18-h));}},
      {name:'Slide',keys:['down'],touch:'swipe down, or hold low',pic(g,t){const x=Math.round(120-(t%100)*1.5);demo(g,1);g.drawImage(spoon(),x-17,-134);g.drawImage(kid(x<66&&x>8?'slide'+(t>>3&1):'run'+((t>>2)%6)),18,18);}},
    ],
    warm(){const j=[];for(let i=0;i<4;i++)for(const f of[sky,swirl,far,mid,turf])j.push(()=>f(i));j.push(dawn,bark,spoon,()=>puffy('HI','#fff4e0'),()=>puffy('GH','#fff4e0'));return j;},

    HEART:[2,3,4],   // a heart back when down is moved, in the soup, and at the tree (4). None with the pillows
    setup(){this.items=MAP.it.map(o=>Object.assign({},o));this.x=0;this.zone=0;this.old=0;this.bloom=99;this.flip=0;this.flipTo=0;this.letters={};this.snoozed=0;this.got=0;this.climb=null;this.pigT=999;this.stand();},
    start(){this.enterZone(0);},
    /** Back on your feet: everything about the body, nothing about the course. */
    stand(){Object.assign(this,{h:0,vh:0,air:false,coyote:6,buf:0,slide:0,bounced:false,bubble:0,flew:0,holdA:false,diving:false});},
    enterZone(n){this.old=this.zone;this.zone=n;this.bloom=0;this.zoneT=0;const s=STRETCH[n];if(this.HEART.includes(n))this.hearts=Math.min(this.maxH,this.hearts+1);this.banner(s.name,s.sub);Sfx('bloom');},
    /** Carry on from a clear bit of ground just before the place where you fainted. */
    retry(){
      const c=this.climb;if(c){c.d=Math.max(0,c.d-60);c.hop=1;for(const o of c.rows)if((o.k==='x'||o.k==='s')&&o.d>c.d-40&&o.d<c.d+130)o.hit=true;return;}
      const from=MAP.zones[this.zone].from,busy=()=>this.items.some(o=>(HIT[o.k]||o.k==='gap'||o.k==='spoon'||o.k==='flip')&&Math.abs(o.x-this.x-25)<(o.w||36)/2+45);
      this.x-=90;for(let i=0;i<15&&busy();i++)this.x-=12;this.x=Math.max(from,this.x);this.stand();
      for(const o of this.items){o.bumped=false;if(o.k==='flip')o.done=o.x<this.x;}
      this.flip=this.flipTo=this.items.filter(o=>o.k==='flip'&&o.x<this.x).length%2;},
    lost:{title:'YOU WOKE UP',who:'pig',lines:['“To sleep, perchance to dream. Perchance to trip over a bed.”','“Once more unto the breach, dear friend. Mind the breach.”','“If at first you don’t succeed, have a cookie.”']},
    sect(){return this.climb?'THE ENDLESS TREE':STRETCH[this.zone].name;},
    again(){if(this.climb){this.climb.d=0;this.retry();return;}this.x=MAP.zones[this.zone].from;this.stand();for(const o of this.items){o.bumped=false;if(o.k==='flip')o.done=o.x<this.x;}this.flip=this.flipTo=0;this.zoneT=0;},
    progress(){return this.climb?.78+.22*this.climb.d/(CLIMB.length*ROW):.78*this.x/MAP.end;},
    stats(){const n=Object.keys(this.letters).length;return[['Spores',this.got+' of '+SPORES],['Clocks snoozed',this.snoozed],['Letters','DREAM'.split('').map(c=>this.letters[c]?c:'·').join(' ')+(n===5?'  +1000':'')],['Best combo',this.topChain]];},

    hud(){
      'DREAM'.split('').forEach((c,i)=>TO(c,197+i*22,46,18,this.letters[c]?'#ffd048':'#6a6488','center','bold','#1a1430',1));
      if(this.mode!=='play'||this.air)return;
      if(this.climb&&!this.climb.hops){const x=PW-(this.climb.side>0?150:-80);Arcade.cap(x,CY*2-24,'left');Arcade.cap(x+26,CY*2-24,'right');}
    },
    // ── running ──
    step(){
      if(this.climb){this.stepClimb();return;}
      const k=this.slow,s=STRETCH[this.zone],p=this.ptr;this.bloom++;this.zoneT++;if(++this.pigT%5===0&&this.pigT<200){const[px,py]=this.pigAt();this.burst(px+16,py,1,{c:['#ffd0e0','#fff'],v:.4,g:.01,life:40,k:'spark'});}
      this.x+=s.v*k*(this.inv>70?.55:1);
      if(this.zone<3&&this.x>=MAP.zones[this.zone].to)this.enterZone(this.zone+1);
      if(this.x>=MAP.end){this.startClimb();return;}
      // what the player wants: a quick press low on the screen is still a jump, a longer one is a slide
      const low=p.y0>PH*.55,swiped=p.held&&p.y-p.y0>9;
      if(Input.pressed('a')||Input.pressed('up')||(p.down&&!low)||(p.up&&low&&p.n<8&&!swiped))this.buf=9;
      const duck=Input.held('down')||swiped||(p.held&&low&&p.n>=8);
      this.holdA=Input.held('a')||Input.held('up')||(p.held&&!swiped&&!low);
      // gravity changing its mind
      if(this.flip!==this.flipTo){this.flip=clamp(this.flip+(this.flipTo-this.flip>0?1:-1)*k/42,0,1);this.h=0;this.vh=0;this.air=true;this.slide=0;if(this.flip===this.flipTo){this.air=false;this.burstAt(0,10);Sfx('land');}this.collide(k);return;}
      if(this.bubble>0){this.bubble-=k;this.h=lerp(this.h,30,.1);if(this.bubble<=0&&!this.overGap(12)){this.bubble=0;this.vh=0;this.air=true;Sfx('pop');this.burstAt(14,10,{c:['#c8f0ff','#fff'],k:'ring',s:6});}else this.bubble=Math.max(this.bubble,.01);this.collide(k);return;}
      const ground=!this.overGap(0);
      if(!this.air){if(ground)this.coyote=6;else if(--this.coyote<=0){this.air=true;this.vh=0;}}
      if(this.buf>0){this.buf--;if(this.coyote>0&&(!this.air||this.coyote<6)&&!this.underSpoon()){this.vh=JUMP;this.air=true;this.coyote=0;this.buf=0;this.slide=0;this.bounced=false;Sfx('hop');this.burstAt(0,5,{c:['#fff',s.turf],v:1});}}
      if(this.air){
        if(duck&&!this.diving){this.diving=true;if(this.vh>0)this.vh=0;}else if(!duck)this.diving=false;
        const gr=this.vh>0?(this.bounced||this.holdA?UP:CUT):this.diving?.75:DOWN;this.h+=this.vh*k;this.vh-=gr*k;
        if(this.h<=0){if(ground&&this.h>-9){this.h=0;this.vh=0;this.air=false;this.coyote=6;this.bounced=false;this.burstAt(0,4,{c:[s.turf],v:1});if(duck)this.slide=24;}
          else if(this.h<-60){this.fell();}}}
      if(!this.air){if(duck)this.slide=Math.max(this.slide,10);if(this.slide>0){if(this.slide===10&&!this.sliding)Sfx('dash');if(!(this.slide<2&&this.underSpoon()))this.slide--;if(this.clk%4===0)this.burstAt(1,1,{c:['#fff'],v:1,vx:-1});}}
      this.sliding=this.slide>0;
      this.collide(k);
    },
    overGap(pad){return this.items.some(o=>o.k==='gap'&&this.x>o.x-o.w/2+3-pad&&this.x<o.x+o.w/2-3+pad);},
    underSpoon(){return this.items.some(o=>o.k==='spoon'&&Math.abs(o.x-this.x)<20);},
    fell(){this.hurt(PX,this.yAt(20),this.flip?'FELL UP!':'SPLASH!');this.bubble=20;this.h=-30;this.vh=0;this.air=true;Sfx('splash');},
    /** Picture y of height h above the current surface, at the player's column. */
    yAt(h){const b=this.bump(this.x);return lerp(FLOOR-b-h,CEIL+b+h,smooth(this.flip));},
    /** The ground breathes. */
    bump(x){return 5*Math.sin(x*.017)+2*Math.sin(x*.045+this.clk*.045);},
    burstAt(h,n,o={}){this.burst(PX-2,this.yAt(h),n,Object.assign({c:['#fff'],vx:-1.4,ang:this.flip>.5?Math.PI/2:-Math.PI/2,fan:1.3,g:this.flip>.5?-.05:.05},o));},
    collide(k){
      const body=this.sliding?13:25,x=this.x;
      for(const o of this.items){const dx=o.x-x;if(dx>30)break;if(dx<-40||o.hit)continue;const dist=Math.abs(dx);
        if(o.sq>0)o.sq-=.08;
        if(o.k==='o'||o.k==='letter'){const r=o.k==='o'?13:17,mid_=this.h+body/2;if(dist<r&&Math.abs(o.h-mid_)<r+body/2-4){o.hit=true;const y=this.yAt(o.h);
            if(o.k==='o'){this.got++;this.link();this.gain(10);Sfx('coin',{r:1+Math.min(24,this.chain)*.035});this.burst(PX+dx,y,5,{c:[STRETCH[o.i].glow,'#fff'],v:1.4,life:18,k:'spark'});}
            else this.spell(o.ch,PX+dx,y);}
          continue;}
        if(o.k==='pig'){if(!o.done&&dx<=0){o.done=true;this.pigT=0;this.say('pig',PIG[o.n],230);Sfx('honk',{r:.7});}continue;}
        if(o.k==='flip'){if(!o.done&&dx<=0){o.done=true;this.flipTo=1-this.flipTo;this.stand();Sfx('bounce');Sfx('warp');Fx.flash('#fff',10);this.burst(PX,this.yAt(10),24,{c:['#fff','#ff70d4','#f8d83c'],v:3});}continue;}
        if(this.bubble>0||o.k==='gap')continue;
        if(o.k==='spoon'){if(dist<12&&this.h+body>o.h&&this.hurt(PX+8,this.yAt(20),'CLONK!')){this.slide=20;}continue;}
        const[w,top]=HIT[o.k];if(dist>w+4||o.bumped)continue;
        if(o.k==='cap'&&!this.air&&dx>9){this.h=top*clamp((w+4-dx)/12,0,1);continue;} // trot up the side of the cap, then off it goes
        if(o.k==='cap'||(this.vh<=0&&this.air&&this.h>top-8-Math.abs(this.vh))){if(this.h<=top+1){ // landed on it
              const big=o.k==='cap';this.h=top;this.vh=big?BOUNCE:o.k==='bed'?4.1:3.9;this.air=true;this.bounced=true;this.slide=0;this.diving=false;o.sq=1;const y=this.yAt(top);
              Sfx(big||o.k==='bed'?'bounce':'bell',{r:big?1:1.2});this.burst(PX,y,10,{c:['#fff',STRETCH[this.zone].cap],v:2});
              if(o.k==='clock'){o.hit=true;o.flat=true;this.snoozed++;this.link();this.gain(50,PX+10,y-14,'#ffe060','SNOOZE!');}else if(!big){this.link();this.gain(20,PX+8,y-14,'#c0e8ff','BOING');}}}
        else if(this.h<top-3&&dist<w&&this.hurt(PX+6,this.yAt(14),o.k==='clock'?'RRRING!':'BONK!')){this.vh=2.6;this.air=true;this.bounced=true;this.h=Math.max(this.h,1);o.bumped=true;}
      }
    },
    spell(ch,x,y){this.letters[ch]=true;this.link();const n=Object.keys(this.letters).length;Sfx('star',{r:1+n*.12});this.burst(x,y,18,{c:['#ffd048','#fff','#ff90d0'],v:2.6,k:'spark'});if(n===5){this.score+=1000;this.pop(x,y,'D R E A M !','#ffd048',28);Sfx('fanfare');}else this.gain(150,x,y,'#ffe890');},

    // ── climbing ──
    startClimb(){const rows=[];CLIMB.forEach((r,n)=>{for(const side of[0,1])if(r[side]!=='.')rows.push({k:r[side],side:side?1:-1,d:160+n*ROW,hit:this.climb&&r[side]==='M'&&this.letters.M});});
      if(!this.climb){this.bloom=0;this.old=3;if(this.HEART.includes(4))this.hearts=Math.min(this.maxH,this.hearts+1);this.banner('THE ENDLESS TREE');Sfx('bloom');}
      this.climb={d:0,side:-1,hop:1,rows,words:0};this.flip=this.flipTo=0;this.stand();},
    get cx(){const c=this.climb;return PW/2+c.side*42*(c.hop<1?-Math.cos(smooth(c.hop)*Math.PI):1);},
    stepClimb(){
      const c=this.climb,k=this.slow,p=this.ptr;this.bloom++;const end=CLIMB.length*ROW,v=lerp(1.9,2.9,smooth(c.d/end));c.d+=v*k*(this.inv>70?.5:1);
      let to=0;if(Input.pressed('left'))to=-1;else if(Input.pressed('right'))to=1;else if(Input.pressed('a')||Input.pressed('up'))to=-c.side;else if(p.down)to=p.x<PW/2?-1:1;
      if(to&&to!==c.side&&c.hop>=1){c.side=to;c.hop=0;c.hops=1;Sfx('hop');this.burst(PW/2-to*42,CY,5,{v:1});}if(c.hop<1)c.hop=Math.min(1,c.hop+.1);
      const n=Math.floor(clamp((c.d/end-.12)/.27,-1,2.99));if(n>=c.words){c.words++;Sfx('grow',{r:1+n*.2});Fx.shake(2,14);}
      for(const o of c.rows){if(o.hit)continue;const y=CY-(o.d-c.d)-6;if(y<CY-30||y>CY+24)continue;const x=PW/2+o.side*42;if(Math.abs(x-this.cx)>26)continue;
        if(o.k==='o'){if(Math.abs(y-CY)<20){o.hit=true;this.got++;this.link();this.gain(10);Sfx('coin',{r:1+Math.min(24,this.chain)*.035});this.burst(x,y,5,{c:['#fff','#ffe890'],v:1.4,life:18,k:'spark'});}}
        else if(o.k==='M'){o.hit=true;this.spell('M',x,y);}
        else if(Math.abs(y-CY)<17&&c.hop>.55)this.hurt(x,CY,o.k==='x'?'RRRING!':'CLONK!');}
      if(c.d>=end+40)this.win();
    },
    /** Up through the clouds, into the light. */
    outro(n){
      const c=this.climb;if(n<70){c.d+=3+n*.16;if(n%3===0)this.burst(rnd(PW),-4,2,{ang:Math.PI/2,fan:.1,v:7+n*.05,g:0,life:40,s:2});if(n===1){Sfx('whoosh');if(Object.keys(this.letters).length===5)this.pop(PW/2,90,'EVERY LETTER!','#ffd048',24);}if(n===62)Fx.flash('#fff',26);return false;}
      if(n===74){Sfx('bloom');this.gain(this.hearts*20,PW/2,60,'#fff','HEARTS +'+this.hearts*20*this.mult);}
      if(n===120)this.say('pig',PIG[4],200);
      if(n<230&&n%16===0)this.burst(rnd(20,PW-20),rnd(10,80),8,{c:['#ffd048','#ff80b0','#80e0ff','#a0f090','#fff'],v:2,k:'spark',g:.03,life:50});
      return n>290;
    },

    // ── painting ──
    paint(g){
      if(this.mode!=='howto'&&this.climb){const top=this.mode==='tally'||(this.mode==='outro'&&this.mt>=68);const draw=()=>top?this.paintTop(g):this.paintClimb(g);this.reveal(g,()=>{this.climbing=false;this.paintRun(g,3);},draw);}
      else this.reveal(g,()=>this.paintRun(g,this.old),()=>this.paintRun(g,this.zone));
    },
    /** New colours spread out from the dreamer in a wobbling circle. */
    reveal(g,before,after){const t=this.bloom;if(t>=44){after();return;}before();const y=this.climb?CY:this.yAt(14),x=this.climb?this.cx:PX,r=ease.in(t/44)*270+t;g.save();g.beginPath();for(let i=0;i<=40;i++){const a=i*TAU/40,q=r*(1+.07*Math.sin(a*7+t*.3));g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.clip();after();g.restore();
      for(let i=0;i<60;i++){const a=i*TAU/60,q=r*(1+.07*Math.sin(a*7+t*.3));g.fillStyle=i%2?'#fff':'#ffe890';g.fillRect(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q),2,2);}},
    paintRun(g,z){
      const s=STRETCH[z],t=this.clk,cam=this.x-PX,f=smooth(this.flip);
      strip(g,sky(z),cam*.04,0);
      const sw=swirl(z);for(let y=0;y<PH;y+=3){const sy=((y+t*.35)%128+128)%128|0,dx=Math.round(Math.sin(y*.05+t*.035)*9+cam*.05)%128;for(let x=-(((dx%128)+128)%128);x<PW;x+=128)g.drawImage(sw,0,sy,128,Math.min(3,128-sy),x,y,128,Math.min(3,128-sy));}
      const m=moon(s.moon);g.save();g.translate(178,58+Math.sin(t*.02)*3);if(f>0)g.rotate(f*Math.PI);g.drawImage(m,-35,-38);g.restore();
      for(const[im,par,h]of[[far(z),.22,118],[mid(z),.5,132]]){if(f<1)strip(g,im,cam*par,PH-h+f*160);if(f>0)strip(g,im,cam*par,-(1-f)*160-im.height+h,true);}
      this.paintGround(g,z,cam);
      const vis=this.items.filter(o=>o.x>cam-60&&o.x<cam+PW+60);
      for(const o of vis)if(o.k!=='o')this.paintItem(g,o,z,cam,t);for(const o of vis)if(o.k==='o'&&!o.hit)this.paintItem(g,o,z,cam,t);
      this.paintPig(g);this.paintKid(g,t);
    },
    /** Ceiling-side things live between the two flips. */
    upAt(x){return x>MAP.flips[0]+20&&x<MAP.flips[1]+20;},
    paintGround(g,z,cam){const im=turf(z),F=MAP.flips,gaps=this.items.filter(o=>o.k==='gap'&&o.x>cam-60&&o.x<cam+PW+60);
      if(z===3)for(let x=0;x<PW;x+=6){const y=Math.round(198+Math.sin((x+cam)*.06+this.clk*.08)*2);g.fillStyle='#e85a24';g.fillRect(x,y,6,PH-y);g.fillStyle='#ffb050';g.fillRect(x,y,6,2);g.fillStyle='#c83c18';if((x+cam|0)%5<2)g.fillRect(x,y+6,4,1);}
      for(let sx=-(Math.floor(cam)%4+4)%4;sx<PW;sx+=4){const wx=Math.floor(cam)+sx,b=this.bump(wx),gap=gaps.find(o=>Math.abs(wx+2-o.x)<o.w/2);
        const slice=(up,cut)=>{const u=((wx%160)+160)%160;if(gap)return;if(cut){const y=Math.round(up?CEIL+b-cut:FLOOR-b+cut);g.save();g.translate(0,y);if(up)g.scale(1,-1);g.drawImage(im,u,0,4,70,sx,-7,4,70);g.restore();return;}const near=gaps.some(o=>Math.abs(Math.abs(wx+2-o.x)-o.w/2)<4);const y=Math.round(up?CEIL+b:FLOOR-b);if(up){g.save();g.translate(0,y);g.scale(1,-1);g.drawImage(im,u,0,4,70,sx,-7,4,70);g.restore();}else g.drawImage(im,u,0,4,70,sx,y-7,4,70);if(near){g.fillStyle=ramp(STRETCH[z].body)[0];g.fillRect(sx,up?y-60:y+3,4,60);g.fillStyle=ramp(STRETCH[z].turf)[1];g.fillRect(sx,up?y-9:y,4,9);}};
        const end=n=>n<0?n:n<34?Math.round(26*Math.pow(1-n/34,2)):0; // where floor or ceiling stops it tapers off, dripping
        for(const[up,n]of[[false,F[0]+46-wx],[false,wx-F[1]-30],[true,Math.min(wx-F[0]+30,F[1]+46-wx)]])if(n>0)slice(up,end(n));}},
    paintItem(g,o,z,cam,t){const up=this.upAt(o.x),x=Math.round(o.x-cam),b=this.bump(o.x),base=Math.round(up?CEIL+b:FLOOR-b);if(o.hit&&!o.flat)return;
      const put=(im,ax,ay,h=0,sx=1,sy=1,rot=0)=>{g.save();g.translate(x,Math.round(base+(up?h:-h)));if(up)g.scale(1,-1);if(rot)g.rotate(rot);if(sx!==1||sy!==1)g.scale(sx,sy);g.drawImage(im,-ax,-ay);g.restore();};
      const q=Math.max(0,o.sq||0);
      if(o.k==='bed')put(bed(),24,30,-1,1+q*.12,1-q*.25);
      else if(o.k==='clock'){if(o.flat)put(clock(0),12,24,0,1.35,.35);else put(clock(t>>3&1),12,24,Math.abs(Math.sin(t*.12+o.x))*3);}
      else if(o.k==='spoon')put(spoon(),17,172,o.h,1,1,Math.sin(t*.04+o.x)*.03);
      else if(o.k==='cap'||o.k==='flip')put(bouncer(z,q>.4?1:0),23,28,-1,1+q*.1,1-q*.15);
      else if(o.k==='o')put(spore(z,(t>>3)%2),6,6,o.h+Math.round(Math.sin(t*.08+o.x*.05)*1.5));
      else if(o.k==='letter'){g.drawImage(letter(o.ch),x-10,Math.round((up?base+o.h:base-o.h)-10+Math.sin(t*.07)*2));}},
    pigAt(){const t=this.pigT;return[PW+30-t*1.45,(this.flip>.5?150:78)+Math.sin(t*.06)*12];},
    paintPig(g){if(this.pigT>200)return;const[x,y]=this.pigAt();g.drawImage(pig(this.pigT>>3&1),Math.round(x-23),Math.round(y-18));},
    paintKid(g,t){
      if(this.inv>0&&this.inv<72&&(this.inv>>2)&1)return;
      const f=smooth(this.flip),fl=this.flip!==this.flipTo,y=this.yAt(Math.max(-70,this.h));let pose=this.bubble>0?'down':fl?'up':this.inv>72?'bonk':this.air?(this.vh>0?'up':'down'):this.sliding?'slide'+(t>>3&1):'run'+(Math.floor(this.x/7)%6);
      if(this.mode==='howto')pose='run'+((t>>2)%6);
      g.save();g.translate(PX,Math.round(y));if(fl){g.translate(0,f>.5?18:-18);g.rotate((this.flipTo?f:1-f)*Math.PI*(this.flipTo?1:-1)+(this.flipTo?0:Math.PI));g.translate(0,18);}else if(this.flip===1)g.scale(1,-1);
      g.drawImage(kid(pose),-17,-36);if(this.bubble>0){g.strokeStyle='#c8f0ff';g.lineWidth=2;g.beginPath();g.arc(0,-17,22,0,7);g.stroke();g.fillStyle='#fff';g.fillRect(-13,-31,4,2);g.fillRect(-15,-29,2,3);}g.restore();},

    paintClimb(g){
      const c=this.climb,end=CLIMB.length*ROW,t=this.clk,v=clamp(c.d/(end+300),0,1),im=dawn(),sy=(1100-PH)*(1-v)|0;for(let x=0;x<PW;x+=64)g.drawImage(im,0,sy,64,PH,x,0,64,PH);
      if(v<.6){g.drawImage(moon('sleep'),168,Math.round(20+v*300));}
      for(let i=0;i<9;i++){const s=.25+hash2(i,7)*.3,y=((hash2(i,3)*300+c.d*s)%310)-50,col=v<.35?'#9a58b0':v<.7?'#ffc8b8':'#ffffff';g.drawImage(cloud(i%2?56:84,col),Math.round(hash2(i,5)*260-40),Math.round(y));}
      // HIGH… HIGH… HIGH… in cloud, one either side of the trunk
      for(let i=0;i<3;i++){const y=Math.round(-40+(c.d-(end*(.12+i*.27))+60)*.8);if(y<-60||y>PH)continue;const wob=Math.sin(t*.05+i)*3;g.globalAlpha=.92;g.drawImage(puffy('HI','#fff4e0'),-6,Math.round(y+wob));g.drawImage(puffy('GH','#fff4e0'),142,Math.round(y-wob));g.globalAlpha=1;}
      const bk=bark(),o=Math.round(c.d%96);for(let y=o-96;y<PH;y+=96)g.drawImage(bk,PW/2-36,y);
      for(const r of c.rows){const y=Math.round(CY-(r.d-c.d)-6);if(y<-40||y>PH+30||(r.hit&&r.k!=='x'))continue;const x=PW/2+r.side*42;
        if(r.k==='o')g.drawImage(spore(1,t>>3&1),x-6,y-6);else if(r.k==='M')g.drawImage(letter('M'),x-10,y-10);
        else{g.save();g.translate(PW/2+r.side*32,y);if(r.side<0)g.scale(-1,1);if(r.k==='x'){g.drawImage(branch(),0,2);g.drawImage(clock(t>>3&1),4,-13);}else{g.translate(0,4);g.rotate(Math.PI/2+.15);g.drawImage(spoon(),0,126,34,50,-16,-48,34,50);}g.restore();}}
      if(!(this.inv>0&&(this.inv>>2)&1)){const side=c.hop<1?(c.hop<.5?-c.side:c.side):c.side,bob=c.hop<1?-Math.sin(c.hop*Math.PI)*12:0;g.save();g.translate(Math.round(this.cx),Math.round(CY+bob));if(side>0)g.scale(-1,1);if(c.hop<1)g.rotate((c.side*side)*c.hop*.0);g.drawImage(kid(c.hop<1?'up':this.inv>72?'bonk':'climb'+(Math.floor(c.d/11)%2)),-17,-20);g.restore();}
    },
    /** The top of the world: sun, rainbow, a sea of cloud and the crown of the tree. */
    paintTop(g){
      const t=this.clk,im=art('topsky',PW,PH,p=>{const c=['#4cb4ff','#6cc4ff','#90d4ff','#b8e6ff','#dcf4ff','#fff4dc','#ffe8b0'].map(c32);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)p.d[y*PW+x]=c[clamp(y/PH*8+(BAYER[(y&3)*4+(x&3)]-.5)*.8,0,6.99)|0];['#ff6a78','#ffa850','#ffe460','#7ce088','#60b8ff','#a888f0'].forEach((q,i)=>p.ring(120,190,128-i*5,150-i*5,q+'b0',5));});g.drawImage(im,0,0);
      g.save();g.translate(196,40);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=i%2?'#fff0a0':'#ffffff';g.fillRect(24,-2,8+Math.sin(t*.1+i)*3,4);}g.restore();g.drawImage(moon('smile'),161,2);
      const n=this.mode==='tally'?99:this.mt-68;['H','I','G','H'].forEach((ch,i)=>{const a=ease.back((n-14-i*9)/18);if(a>0)g.drawImage(puffy(ch,'#ffffff'),0,0,52,52,Math.round(10+i*44),Math.round(74-a*44+Math.sin(t*.06+i)*2),44,44);});
      for(let l=0;l<3;l++)for(let i=0;i<5;i++)g.drawImage(cloud(84,l?'#ffffff':'#ffe0d0'),Math.round(((i*66+t*(.1+l*.12))%330)-60),Math.round(136+l*20+Math.sin(t*.03+i*2+l)*2));g.fillStyle='#fff';g.fillRect(0,196,PW,PH-196);
      const cr=art('crown',150,90,p=>{p.limb([[75,90],[75,50]],16,13,'#8a5a90');const f=ramp('#f070b0');for(const[x,y,r]of[[30,54,22],[118,54,22],[52,36,24],[98,36,24],[75,30,26],[75,54,24]])p.ball(x,y,r,r*.72,f,{dither:.5});p.clip();for(let i=0;i<22;i++)p.ell(14+hash2(i,1)*122,14+hash2(i,2)*56,2.4,1.8,i%3?'#ffc0e0':'#fff4b0');p.unclip();p.outline();});
      g.drawImage(cr,45,122);const hop=Math.abs(Math.sin(t*.12))*7;g.drawImage(kid('cheer'),103,Math.round(94-hop));
    },
  });
  const CY=138; // the climber's fixed height in the picture
})();
