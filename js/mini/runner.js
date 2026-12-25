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
 *    howto:[{pic(g,clk),name,keys:[..],touch,note}]   three rows at most
 *    setup()            fresh run            retry()   back to the last checkpoint
 *    step()             one frame of play    outro(n)  win cinematic, true when over
 *    paint(g)           the 240×216 picture  hud()     extras in 480×432 units
 *    progress()         0..1                 stats()   [[label,value],..] for the score card
 *    warm()             optional list of functions that pre-build art, one per frame
 *  and calls  this.hurt() gain() link() burst() pop() say() banner() win(). */
const Arcade=(()=>{
  const W=GW/2,H=GH/2,lo=makeCanvas(W,H),g=lo.getContext('2d'),memo=new Map();
  /** Cached pixel art: art('bed',44,26,p=>{…}) → canvas */
  function art(key,w,h,fn){let c=memo.get(key);if(!c)memo.set(key,c=pxCanvas(w,h,fn));return c;}
  const heart=on=>art('heart'+on,11,10,p=>p.sprite(0,0,['.aaa...aaa.','abbba.abbba','abwbbabbbca','abbbbbbbbca','abbbbbbbbca','.abbbbbbca.','..abbbbca..','...abbca...','....aca....','.....a.....'],on?{a:'#5a1030',b:'#f04860',c:'#b02850',w:'#ffd8e0'}:{a:'#1a1c2c',b:'#3a3e58',c:'#2c3048',w:'#4a5070'}));
  const star=on=>art('star'+on,25,24,p=>{const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5.2:11.6;pts.push([12.5+Math.cos(a)*r,12.8+Math.sin(a)*r]);}p.gpoly(pts,on?'#f8c028':'#4a5070',{});if(on)p.sprite(8,8,['ww','w.'],{w:'#fffbe0'});p.outline(on?'#6a3a08':'#23283a');});
  /** Rows of the 8×8 heading font as booleans, so letters can be rebuilt out of clouds or neon. */
  function glyphs(str){const c=makeCanvas(str.length*8,8),q=c.getContext('2d',{willReadFrequently:true});q.font='8px "Press Start 2P"';q.textBaseline='alphabetic';q.fillStyle='#fff';q.fillText(str,0,8);const d=q.getImageData(0,0,c.width,8).data,out=[];for(let y=0;y<8;y++){out.push([]);for(let x=0;x<c.width;x++)out[y].push(d[(y*c.width+x)*4+3]>127);}return out;}
  /** Key cap for any button; directions get an arrow so no key names are ever written out. Returns its width. */
  function cap(x,y,b){if(!DIRS[b])return UI.hint(x,y,b,'');cutRect(x,y-10,20,20,'#12141f',3);cutRect(x+1,y-9,18,17,'#f8f6e8',3);const[dx,dy]=DIRS[b];X.fillStyle=INK;X.beginPath();X.moveTo(x+10+dx*5,y-1+dy*5);X.lineTo(x+10-dx*3-dy*5,y-1-dy*3-dx*5);X.lineTo(x+10-dx*3+dy*5,y-1-dy*3+dx*5);X.fill();return 24;}

  const PAUSE=[434,4,42,40];
  const Shell={
    // ── life of a run ──
    enter(a){
      Object.assign(this,{a,mode:'howto',mt:0,clk:0,fails:a.easy?1:0,score:0,shown:0,chain:0,topChain:0,inv:0,ready:0,paused:false,parts:[],pops:[],ban:null,cap:null,
        best:G.stats.scores[this.name+(a.level||'')]||0,ptr:{down:false,held:false,up:false,x:0,y:0,x0:0,y0:0,n:0},aim:null});
      this.heal();this.setup();this.jobs=this.warm?this.warm():[];UI.setFocus('go',this.name);Music(this.music);
      this._hide=()=>{if(document.hidden)this.pause(true);};document.addEventListener('visibilitychange',this._hide);
    },
    leave(){document.removeEventListener('visibilitychange',this._hide);if(World.map)S.mapMusic();},
    /** 1 at first, then a little slower after each time the hearts ran out. */
    get slow(){return[1,.87,.77][Math.min(2,this.fails)];},
    heal(){this.maxH=this.fails?5:3;this.hearts=this.maxH;},
    pause(on){if(on&&this.mode!=='play'&&this.mode!=='howto')return;if(on===this.paused)return;this.paused=on;Sfx(on?'pause':'back');if(on)UI.setFocus('resume',this.name);else{this.ready=this.mode==='play'?50:0;UI.setFocus('go',this.name);}},
    win(){if(this.mode==='play'){this.mode='outro';this.mt=0;this.inv=0;}},
    finish(win){Scenes.pop({win,score:win?Math.max(1,this.score):this.score,max:this.max});},

    update(){
      if(typeof Test!=='undefined'&&Test.fast){if(this.t>2)Scenes.pop({win:true,score:1,max:this.max});return;}
      if(this.jobs.length)this.jobs.shift()();
      this._pointer();
      const back=Input.pressed('b')||Input.pressed('start');
      if(this.paused){if(back)this.pause(false);return;}
      if(back&&(this.mode==='play'||this.mode==='howto')){this.pause(true);return;}
      if(this.ready>0){if(--this.ready%16===1)Sfx('tick');return;}
      this.clk++;this.mt++;this._decor();
      if(this.mode==='play'){if(this.inv>0)this.inv--;this.step();}
      else if(this.mode==='outro'){if(this.outro(this.mt)){this.mode='tally';this.mt=0;this.stars=1+(this.score>=this.good)+(this.score>=this.max);this.record=this.score>this.best;UI.setFocus('done',this.name);Sfx('fanfare');}}
      else if(this.mode==='swoon'){ // out of hearts: the iris closes, we go back a little, everything is kinder
        if(this.mt===34){this.fails++;this.heal();this.parts=[];this.retry();this.inv=90;}
        if(this.mt>70){this.mode='play';this.banner('ONCE MORE, GENTLY','More hearts. Slower world.');}}
      else if(this.mode==='tally'){if(this.mt<150&&this.mt%7===0)this.burst(rnd(W),-4,3,{v:1.2,g:.03,life:160,c:['#f8d048','#f06080','#70d0f8','#90e060'],s:2});
        if(this.mt>20&&this.shown<this.score){const go=Input.pressed('a')||Input.tap;this.shown=go?this.score:Math.min(this.score,this.shown+Math.ceil(this.score/70));if(go){Input.eat('a');Input.tap=null;}else if(this.mt%4===0)Sfx('tick');}}
    },
    /** One finger or the mouse, in picture coordinates. down = first frame, held, up = released this frame.
     *  aim = where to steer: a held pointer, or a mouse that is moving about, until a direction key is used. */
    _pointer(){const p=this.ptr,h=Input.hold,was=p.held,tap=!h&&!was&&Input.tap,at=h||tap;p.down=!!((h&&!was)||tap);p.up=!!((was&&!h)||tap);
      if(at){p.x=at.x/2;p.y=at.y/2;if(p.down){p.x0=p.x;p.y0=p.y;p.n=0;}}
      if(p.down&&at.x>PAUSE[0]-4&&at.y<PAUSE[3]+8)p.down=p.up=false;
      p.held=!!h;p.n++;
      if(h)this.aim={x:p.x,y:p.y};else if(Input.mode==='touch'||DIRN.some(d=>Input.held(d)))this.aim=null;
      else if(Input.hover&&this._hx!==undefined&&Math.hypot(Input.hover.x-this._hx,Input.hover.y-this._hy)>1)this.aim={x:Input.hover.x/2,y:Input.hover.y/2};
      if(Input.hover){this._hx=Input.hover.x;this._hy=Input.hover.y;}},
    _decor(){for(const q of this.parts){q.l++;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;}this.parts=this.parts.filter(q=>q.l<q.n);if(this.parts.length>260)this.parts.splice(0,this.parts.length-260);
      for(const q of this.pops)q.l++;this.pops=this.pops.filter(q=>q.l<46);if(this.ban&&++this.ban.l>130)this.ban=null;if(this.cap&&++this.cap.l>this.cap.n)this.cap=null;},

    // ── things games call ──
    /** Lose a heart. Returns false while still blinking from the last one. */
    hurt(x,y,word='OUCH!'){if(this.inv>0||this.mode!=='play')return false;this.hearts--;this.chain=0;this.inv=this.fails?120:90;Sfx('hit');Fx.shake(6,16);this.pop(x,y-14,word,'#ff8a90');this.burst(x,y,14,{c:['#fff','#ffd048','#ff6070']});if(this.hearts<=0){this.mode='swoon';this.mt=0;this.sx=x;this.sy=y;Sfx('faint');}return true;},
    /** Another link in the combo. Every 8 links raise the multiplier, up to ×5. */
    link(){this.chain++;this.topChain=Math.max(this.topChain,this.chain);if(this.chain%8===0&&this.chain<=32){Sfx('combo',{r:1+this.mult*.1});this.comboT=20;}},
    get mult(){return Math.min(5,1+Math.floor(this.chain/8));},
    /** Score n × the multiplier, with a floating number when x is given. */
    gain(n,x,y,c='#fff8c0',word=''){const v=n*this.mult;this.score+=v;if(x!==undefined)this.pop(x,y,word||'+'+v,c);return v;},
    pop(x,y,text,c='#fff',size=20){this.pops.push({x,y,text,c,size,l:0});if(this.pops.length>10)this.pops.shift();},
    /** Pixel particles. o:{v,vx,vy,ang,fan,g,life,c:[..],s,k:'ring'|'spark'} */
    burst(x,y,n,o={}){for(let i=0;i<n;i++){const an=o.ang===undefined?rnd(6.283):o.ang+rnd(-(o.fan||0),o.fan||0),v=rnd(.3,1)*(o.v===undefined?2:o.v);this.parts.push({x,y,vx:Math.cos(an)*v+(o.vx||0),vy:Math.sin(an)*v+(o.vy||0),g:o.g===undefined?.05:o.g,l:0,n:(o.life||28)*rnd(.6,1.2),c:pick(o.c||['#fff']),s:o.s||2,k:o.k});}},
    banner(text,sub){this.ban={text,sub,l:0};},
    /** Somebody shouts a line at the bottom of the screen while you keep playing. */
    say(sprite,name,text,n=170,y=GH-66){this.cap={sprite,name,text,n,y,l:0};Sfx('blip');},

    // ── drawing ──
    draw(){
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
      this.paint(g);this._parts();
      if(this.mode==='swoon')this._iris(this.mt<34?1-this.mt/30:(this.mt-36)/30);
      X.drawImage(lo,0,0,GW,GH);
      if(this.mode==='howto')this._howto();
      else{for(const q of this.pops){const a=q.l<6?ease.back(q.l/6):1;X.globalAlpha=clamp((46-q.l)/12,0,1);TO(q.text,clamp(q.x*2,40,GW-40),clamp(q.y*2-ease.out(q.l/40)*26,60,GH-10),Math.round(q.size*a)||1,q.c,'center','bold');X.globalAlpha=1;}
        if(this.mode!=='tally'){if(this.hud)this.hud();this._hud();}
        this._banner();this._caption();if(this.mode==='tally')this._tally();}
      if(this.ready>0&&!this.paused){const n=Math.ceil(this.ready/17);X.globalAlpha=.4;X.fillStyle='#101020';X.fillRect(0,0,GW,GH);X.globalAlpha=1;TO(n,GW/2,GH/2+16,48,'#f8e070','center','head');}
      if(this.paused)this._pause();
    },
    _parts(){for(const q of this.parts){const k=1-q.l/q.n;g.fillStyle=q.c;if(q.k==='ring'){g.globalAlpha=k;const r=q.s*(1.2-k);for(let i=0;i<16;i++)g.fillRect(Math.round(q.x+Math.cos(i*.3927)*r),Math.round(q.y+Math.sin(i*.3927)*r),1,1);g.globalAlpha=1;}
        else if(q.k==='spark'){const r=k>.5?2:1,x=Math.round(q.x),y=Math.round(q.y);g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);}
        else{const s=Math.max(1,Math.round(q.s*Math.min(1,k*2)));g.fillRect(Math.round(q.x),Math.round(q.y),s,s);}}},
    _iris(v){const R=Math.hypot(W,H)*clamp(v,0,1);g.fillStyle='#0c0a18';g.beginPath();g.rect(0,0,W,H);g.arc(this.sx||W/2,this.sy||H/2,R,0,7,true);g.fill('evenodd');},
    _hud(){
      for(let i=0;i<this.maxH;i++){const b=this.hearts===1&&i===0&&this.clk%30<8?2:0;X.drawImage(heart(i<this.hearts?1:0),10+i*24-b/2,8-b/2,22+b,20+b);}
      if(this.progress){const v=clamp(this.progress(),0,1),x=178,w=126;cutRect(x-3,15,w+6,8,'#12141f',2);X.fillStyle='#4a5070';X.fillRect(x,17,w,4);X.fillStyle='#f8d048';X.fillRect(x,17,Math.round(w*v),4);cutRect(x+Math.round(w*v)-5,13,10,12,'#12141f',3);cutRect(x+Math.round(w*v)-3,15,6,8,'#fff',2);}
      TO(this.score,426,27,24,'#fff','right','bold');
      if(this.chain>=8){if(this.comboT>0)this.comboT--;const s=16+(this.comboT||0)/2|0,c=['#fff','#fff','#90f0a0','#70d8ff','#ffb0f0','#ffd048'][this.mult];TO('×'+this.mult,12,56,s,c,'left','head');X.fillStyle='#12141f';X.fillRect(12,62,40,5);X.fillStyle=c;X.fillRect(13,63,Math.round(38*(this.mult>=5?1:this.chain%8/8)),3);}
      const[x,y,w,h]=PAUSE;UI.panel(x+4,y+2,34,32,'glass');X.fillStyle='#f8f6e8';X.fillRect(x+14,y+10,5,16);X.fillRect(x+23,y+10,5,16);
      if(this.mode==='play'&&!this.paused&&UI.hit('pause',x,y,w,h,{nofocus:true}))this.pause(true);
    },
    _banner(){const b=this.ban;if(!b)return;const a=ease.out(b.l/18)*(1-ease.in((b.l-108)/22)),y=92;X.globalAlpha=.72*a;X.fillStyle='#14122a';X.fillRect(0,y-26,GW,b.sub?62:42);X.globalAlpha=a;X.fillStyle='#f8d048';X.fillRect(0,y-26,GW*a,2);X.fillRect(GW-GW*a,y+(b.sub?34:14),GW*a,2);const dx=(1-ease.out(b.l/22))*120;TO(b.text,GW/2-dx,y+3,16,'#fff','center','head');if(b.sub)T(b.sub,GW/2+dx,y+26,20,'#f8e8b0','center');X.globalAlpha=1;},
    _caption(){const c=this.cap;if(!c)return;const a=Math.min(ease.out(c.l/12),clamp((c.n-c.l)/12,0,1)),lines=wrap(c.text,336,20),h=54,x=30,w=420,y=c.y+(1-a)*20;X.globalAlpha=a*.94;UI.panel(x,y,w,h,'dark');X.globalAlpha=a;
      cutRect(x+8,y+7,48,40,'#b8d0e8',3);const im=Chars.portrait(c.sprite,{talk:c.l<60&&Math.floor(c.l/5)%2});if(im)X.drawImage(im,14,8,48,40,x+8,y+7,48,40);else{X.save();X.beginPath();X.rect(x+8,y+7,48,40);X.clip();X.translate(x+32,y+52);X.scale(2,2);Chars.draw(X,c.sprite,0,0,'down',0,{t:0});X.restore();}
      lines.slice(0,2).forEach((l,i)=>T(l,x+68,y+(lines.length>1?24:33)+i*20,20,'#f8f6e8'));X.globalAlpha=1;},
    _howto(){
      X.globalAlpha=.45;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=1;
      const n=this.howto.length,rh=78,top=70;H(this.title,GW/2,34,16,'#12101f','center');H(this.title,GW/2,32,16,'#fff','center');T(this.best?'Best '+this.best:this.sub,GW/2,56,20,'#f8e8b0','center');
      UI.panel(20,top,440,n*rh+18,'box');
      this.howto.forEach((r,i)=>{const y=top+12+i*rh;cutRect(34,y,104,68,'#262a3c',3);X.save();X.beginPath();X.rect(36,y+2,100,64);X.clip();X.translate(36,y+2);X.scale(2,2);r.pic.call(this,X,this.t);X.restore();
        T(r.name,152,y+20,24,INK,'left','bold');if(r.note)T(r.note,152+textW(r.name,24,'bold')+10,y+20,18,'#6a6e80');
        let x=152;for(const k of r.keys)x+=cap(x,y+46,k);T((r.keys.length?'or ':'')+r.touch,x+4,y+52,20,'#3a5a90');});
      if(UI.btn('go',150,GH-72,180,48,'Start',{color:'#a8e0a0',size:24})&&!this.paused){this.mode='play';this.mt=0;this.ready=0;Sfx('start');this.start();}
      if(!this.paused&&UI.hit('hpause',8,GH-64,110,40,{nofocus:true}))this.pause(true);UI.hint(20,GH-44,'b','Back');
    },
    _pause(){X.globalAlpha=.6;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=1;UI.items=[];UI.panel(110,86,260,250,'box');H('PAUSED',GW/2,122,16,INK,'center');
      let y=142;for(const r of this.howto){let x=132;for(const k of r.keys.slice(0,4))x+=cap(x,y+8,k);T(r.name,Math.max(x+6,170),y+14,20,INK);y+=26;}
      if(UI.btn('resume',134,224,212,46,'Resume',{color:'#a8e0a0'}))this.pause(false);
      if(UI.btn('quit',134,278,212,42,'Stop playing',{color:'#f0b0a8'}))this.finish(false);},
    _tally(){const a=ease.back(this.mt/24),rows=this.stats(),h=214+rows.length*26,y=(GH-h)/2+(1-a)*60;X.globalAlpha=clamp(this.mt/10,0,1);UI.panel(76,y,328,h,'box');H(this.won,GW/2,y+36,14,INK,'center');
      for(let i=0;i<3;i++){const on=i<this.stars&&this.mt>24+i*16,k=on?ease.back((this.mt-24-i*16)/14):1,w=50*k,hh=48*k;if(this.mt===25+i*16&&on)Sfx('star',{r:1+i*.15});X.drawImage(star(on?1:0),GW/2-74+i*74-w/2+0,y+78-hh/2-(i===1?6:0),w,hh);}
      rows.forEach(([l,v],i)=>{T(l,104,y+130+i*26,20,'#5a5e74');T(v,376,y+130+i*26,20,INK,'right','bold');});
      const by=y+126+rows.length*26;X.fillStyle='#d8d0b8';X.fillRect(100,by-10,280,2);T('Score',104,by+16,24,INK,'left','bold');T(this.shown,376,by+16,26,ACCENT,'right','bold');
      const rec=this.record&&this.shown>=this.score;T(rec?'New best!':'Best '+Math.max(this.best,this.record?0:this.score),GW/2,by+16,20,rec&&this.t%30<18?'#2a9a50':'#8a8e98','center');
      X.globalAlpha=1;if(UI.btn('done',150,y+h-62,180,46,'Continue',{color:'#f8e08a'})&&this.mt>30){if(this.shown<this.score)this.shown=this.score;else this.finish(true);}},
  };
  return{W,H,g,art,glyphs,cap,register(name,def){Scenes.register(name,Object.defineProperties(Object.create(Shell),Object.getOwnPropertyDescriptors(def)));}};
})();
