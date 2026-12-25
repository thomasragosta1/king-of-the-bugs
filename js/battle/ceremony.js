'use strict';
// ─────────────────────────────────────────────────────────────
// ceremony.js — the two moments that must feel enormous.
//
//   await Scenes.push('evolve',{bug,into})                    metamorphosis. Changes the bug itself (Rules.evolve).
//   await Scenes.push('evolve',{hatch:true,from:itemId,bug})  something hatches. The caller hands the bug over (gainBug).
//   await Scenes.push('crest',{id})                           a Court gives its crest. The caller has already added it to G.crests.
//
// Both are timed to their jingles in audio/songs_a.js, end on A or a tap, and can't be cancelled.
// Holding B plays them three times as fast. With Test.fast they finish at once.
// Same fat pixels as movefx.js: pictures are on a 240×216 grid drawn ×2, words are in normal 480×432 units.
// ─────────────────────────────────────────────────────────────
(function(){
  const W=240,HT=216,TAU=Math.PI*2;
  const fast=()=>typeof Test!=='undefined'&&Test.fast;
  const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);

  /** Draw on the fat grid, whole screen */
  function fat(fn){X.save();X.scale(2,2);X.imageSmoothingEnabled=false;fn(X);X.restore();}
  function veil(g,a,c){if(a<=0)return;g.globalAlpha=clamp(a,0,1);g.fillStyle=c;g.fillRect(-8,-8,W+16,HT+16);g.globalAlpha=1;}
  /** White-out, gentler for players who turned flashes off */
  const flash=(g,a,c='#fff')=>veil(g,a*(Opts.flash?1:.35),c);
  /** Slowly turning beams behind something wonderful */
  function rays(g,x,y,t,n,c,a0,r=170){g.globalAlpha=a0;for(let i=0;i<n;i++){const a=i/n*TAU+t*.006,w=.5/n*TAU;Ras.poly(g,[[x,y],[x+Math.cos(a-w/2)*r,y+Math.sin(a-w/2)*r],[x+Math.cos(a+w/2)*r,y+Math.sin(a+w/2)*r]],c);}g.globalAlpha=1;}
  /** The biggest size of text that fits */
  function fit(s,w,sizes,font){return sizes.find(z=>textW(s,z,font)<=w)||sizes[sizes.length-1];}

  /** Word wrap without a lonely last word: narrow the column for as long as it costs no extra line */
  function neat(s,w,size){const n=wrap(s,w,size).length;while(n>1&&wrap(s,w-8,size).length===n)w-=8;return wrap(s,w,size);}

  /** Little squares and stars that fly, fall and fade */
  class Sparks{
    constructor(){this.a=[];}
    add(o){this.a.push(Object.assign({vx:0,vy:0,g:0,drag:1,t:0,life:40,s:2,c:'#fff'},o));}
    burst(n,x,y,v,cols,o={}){for(let i=0;i<n;i++){const a=rnd(TAU),q=v*rnd(.35,1);this.add(Object.assign({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,drag:.95,life:rint(30,60),s:rint(1,3),c:pick(cols)},o));}}
    update(){for(const p of this.a){p.t++;p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;p.x+=p.vx+(p.sway?Math.sin(p.t*.08+p.sway)*.5:0);p.y+=p.vy;}this.a=this.a.filter(p=>p.t<p.life);}
    draw(g){for(const p of this.a){const k=1-p.t/p.life;if(k<.3&&p.t%4<2)continue;if(p.star)Ras.star(g,p.x,p.y,p.s*2.4*Math.min(1,k*2),p.s*.6,4,0,p.c);else Ras.rect(g,p.x,p.y,p.s,p.s,p.c);}}
  }

  /** What the two scenes share: fast mode, holding B, the press that ends it, fading in and out.
   *  `now` is the frame of the show (the engine's own scene.t can't be sped up). */
  const ceremony={
    begin(end){this.now=0;this.end=end;this.out=0;this.sp=new Sparks();},
    update(){
      if(fast()){this.settle();Scenes.pop();return;}
      if(this.out){if(++this.out>14)Scenes.pop();return;}
      const n=Input.held('b')&&this.now<this.end?3:1;
      for(let i=0;i<n;i++){this.now++;this.tick(this.now);this.sp.update();}
      if(this.now>this.end+10&&(Input.pressed('a')||Input.tap)){Sfx('select');this.out=1;}
    },
    /** Whatever must be true afterwards, however the scene ended */
    settle(){},
    leave(){this.settle();},
    /** "Press A", once there's nothing left to wait for */
    prompt(x,y,label){if(this.now>this.end+10&&!this.out){const w=UI.hint(-999,-99,'a',label);UI.hint(x-w,y+Math.round(Math.sin(this.now*.1)),'a',label);}},
    curtain(){fat(g=>{veil(g,1-seg(this.now,0,16),'#0c0a18');veil(g,this.out/13,'#0c0a18');});},
  };

  // ═══ METAMORPHOSIS ═══════════════════════════════════════════
  // Frames. The jingle starts at SONG and bursts open four bars later, at BLOOM.
  const SONG=10,SILK=[46,176],GLOW=186,CRACK=318,WINGS=352,BLOOM=394,CARD=462;
  const CX=120,CY=84,HALF=44;                           // middle of the cocoon and half its height, on the fat grid
  const SILKS=['#8c84a4','#b8b0cc','#dcd6e8','#f4f0fa','#ffffff'];
  /** Half the width of the cocoon at height v (−1 top … 1 bottom): pointed on top, heavy below */
  const girth=v=>31*Math.pow(Math.max(0,1-Math.pow(Math.abs(v+(v<0?.02:0)),v<0?1.7:2.6)),v<0?.8:.55);

  Scenes.register('evolve',Object.assign({},ceremony,{
    enter(o){
      this.begin(CARD+26);this.bug=o.bug;this.hatch=!!o.hatch;this.item=o.from;this.lit=null;this.done=false;
      this.from=o.bug.id;this.into=o.hatch?o.bug.id:o.into||o.to;                   // (the bag says `to`)
      this.fresh=!G.caught[this.into];this.was=bugName(o.bug);
      this.pal=ramp(TYPES[BUGS[this.into].type].col);
      this.info=this.card();
    },
    /** The words on the species card, measured once */
    card(){
      const b=BUGS[this.into],art=typeof BUGART!=='undefined'&&BUGART[this.into]||{},fact=art.fact||`${b.type.toLowerCase()} type: ${TYPES[b.type].blurb}.`;
      return{b,fact:neat(fact.match(/^.*?[.!?](?=\s|$)/)?.[0]||fact,412,20),title:this.hatch?`Hello, ${b.name}!`:`${this.was} became ${b.name}!`};
    },
    settle(){if(this.done)return;this.done=true;if(!this.hatch)Rules.evolve(this.bug,this.into);},
    tick(t){
      const sp=this.sp,P=this.pal;
      // paint every picture the show needs while the curtain is still opening, one per frame
      if(t>1&&t<18&&t%2===0){const[id,o]=[[this.from,{}],[this.into,{sil:P[1]}],[this.into,{}],[this.from,{sil:P[1]}]][(t-2)>>2],n=(t>>1)&1;BugArt.get(id,Object.assign({gold:this.bug.gold,frame:n},o));if(id===this.into&&!o.sil)BugArt.get(id,{gold:this.bug.gold,frame:n,sil:'#ffffff'});}
      if(t===SONG)Sfx('evolve');
      if(this.hatch){if([40,92,144,170].includes(t)){this.jolt=14;Sfx('wobble');}}
      else if(t>=SILK[0]&&t<SILK[1]&&t%18===0)Sfx('web');
      if(this.jolt)this.jolt--;
      // heartbeats, faster and faster
      if(t>=GLOW&&t<BLOOM){this.beat=(this.beat||0)+1/lerp(44,9,seg(t,GLOW,BLOOM-20));if(this.beat>=1){this.beat-=1;this.odd=!this.odd;Sfx('heart');if(t>CRACK-60)Fx.shake(2,5);}}
      if(t>=GLOW&&t<BLOOM&&t%3===0){const a=rnd(TAU),d=rnd(70,110);sp.add({x:CX+Math.cos(a)*d,y:CY+Math.sin(a)*d,vx:-Math.cos(a)*d/26,vy:-Math.sin(a)*d/26,life:24,s:rint(1,2),c:P[4]});}
      if(t===CRACK||t===CRACK+22){Sfx('crunch');Fx.shake(4,10);sp.burst(10,CX,CY,2,SILKS,{g:.06});}
      if(t===WINGS)Sfx('light');
      if(t===BLOOM){this.settle();Sfx('burst');Fx.shake(9,26);Input.buzz(60);
        for(let i=0;i<44;i++){const a=rnd(TAU);sp.add({x:CX+Math.cos(a)*18,y:CY+Math.sin(a)*24,vx:Math.cos(a)*rnd(1.5,5),vy:Math.sin(a)*rnd(1.5,4)-1,g:.07,drag:.96,s:rint(2,4),life:rint(40,70),c:pick(this.hatch?[P[2],P[3],'#fff8e0']:SILKS)});}
        sp.burst(46,CX,CY,6,[P[3],P[4],'#fff','#ffe890'],{star:1});}
      if(t>BLOOM&&t%(this.bug.gold?3:6)===0)sp.add({x:rnd(W),y:-6,vy:rnd(.5,1.1),sway:rnd(1,6),life:170,s:rint(1,2),star:t%4===0,c:this.bug.gold?pick(['#ffe860','#fff4b0','#fff']):pick([P[3],P[4],'#fff','#ffe890'])});
    },
    draw(){
      const t=this.now;
      fat(g=>{
        this.sky(g,t);
        if(t>=BLOOM)rays(g,CX,CY,t,12,this.pal[4],.2);
        this.wings(g,t);
        if(t<BLOOM)this.pupa(g,t);else this.reveal(g,t);
        this.sp.draw(g);
        flash(g,t>=BLOOM?1-seg(t,BLOOM+4,BLOOM+34):ease.in(seg(t,BLOOM-16,BLOOM)));
      });
      this.words(t);this.curtain();
    },
    /** Night that slowly fills with the colour of what's coming */
    sky(g,t){
      const P=this.pal,k=seg(t,GLOW,BLOOM),c=t<BLOOM?n=>mixHex(['#0c0a18','#141024','#1c1632','#261e42'][n],P[0],k*.55*(n+1)/4):n=>mixHex(['#141024',P[0],P[1],P[1]][n],P[2],n*.12);
      veil(g,1,c(0));[104,76,50].forEach((r,i)=>Ras.disc(g,CX,CY,r+Math.sin(t*.03+i)*2,c(i+1)));
      for(let i=0;i<34;i++)if((t+i*23)%120>12)Ras.rect(g,hash2(i,1)*W,hash2(i,2)*HT,1,1,i%3?'#5c5480':'#a89cd0');
      Ras.ell(g,CX,CY+48,46,8,c(3));Ras.ell(g,CX,CY+47,34,5,mixHex(c(3),'#ffffff',.18));
    },
    /** A sprite with its feet on the ground at the middle. s = size of one art pixel on the fat grid. */
    put(g,id,s,o={},dy=0){const w=64*s,im=BugArt.get(id,Object.assign({gold:this.bug.gold,frame:(this.now>>5)&1},o));g.drawImage(im,Math.round(CX-w/2),Math.round(CY+48-58*s+dy),w,w);},
    /** From bug (or egg) to a cocoon that can barely contain itself */
    pupa(g,t){
      const P=this.pal,wound=seg(t,SILK[0],SILK[1]),pulse=t>=GLOW?Math.pow(1-(this.beat||0),2):0,shake=t>CRACK?(t&1?1:-1)*(t>WINGS?2:1):0;
      g.save();g.translate(shake,0);
      if(pulse>0){Ras.glow(g,CX,CY,54+pulse*26,P[2]);Ras.disc(g,CX,CY,42+pulse*10,Ras.pat(P[3],6+pulse*6));}
      if(this.hatch)this.egg(g,t,pulse);
      else{
        if(wound<1)this.put(g,this.from,1.5-Math.round(wound*14)*.05,{},Math.abs(Math.sin(t*.12))*-3*(1-wound));   // it curls up as the silk rises
        this.silk(g,t,wound,pulse);
      }
      if(t>=CRACK)this.cracks(g,t);
      g.restore();
    },
    /** Threads laid row by row by a bright spinning point, wound from the ground up */
    silk(g,t,wound,pulse){
      const P=this.pal,rows=30,lit=pulse>.28,at=wound*rows;
      for(let i=0;i<Math.ceil(at);i++){
        const v=1-(i+.5)/rows*2,w=girth(v),y=CY+v*HALF,part=Math.min(1,at-i),h=HALF*2/rows+1;if(w<1)continue;
        const x0=i&1?CX-w:CX+w-w*2*part,len=w*2*part,tone=[1,2,3,2,3][i%5];
        Ras.rect(g,x0,y,len,h,lit?mixHex(SILKS[tone],P[4],.6):SILKS[tone]);
        if(part===1){const dark=lit?P[2]:SILKS[0];Ras.rect(g,CX+w*.55,y,w*.45,h,Ras.pat(dark,9));Ras.rect(g,CX+w-2,y,2,h,dark);Ras.rect(g,CX-w,y,1,h,dark);Ras.rect(g,CX-w*.62,y,w*.26,1,SILKS[4]);}
      }
      if(wound>0&&wound<1){const v=1-at/rows*2,w=girth(v)+4,a=t*.55,x=CX+Math.cos(a)*w,y=CY+v*HALF+Math.sin(a)*4;Ras.line(g,x,y,CX+Math.cos(a)*8,-4,1,SILKS[3]);for(let j=1;j<9;j++){const b=a-j*.17;Ras.rect(g,CX+Math.cos(b)*w,y-Math.sin(a)*4+Math.sin(b)*4,3-(j>>2),3-(j>>2),j<4?'#fff':P[4]);}Ras.star(g,x,y,7,1.6,4,0,'#fff');}
      else if(wound===1){Ras.line(g,CX,CY-HALF,CX,-4,2,SILKS[2]);
        // light from inside, and in it two shapes taking turns: what it was, what it will be
        if(lit){g.save();g.beginPath();for(let i=0;i<=24;i++){const v=-1+i/12;g.lineTo(CX+girth(v)-3,CY+v*HALF);}for(let i=24;i>=0;i--){const v=-1+i/12;g.lineTo(CX-girth(v)+3,CY+v*HALF);}g.clip();Ras.disc(g,CX,CY+4,30,Ras.pat('#fff',10));this.put(g,this.odd?this.into:this.from,1,{sil:P[1]},-10);g.restore();}}
    },
    egg(g,t,pulse){
      const j=this.jolt||0,hop=j?Math.sin(j/14*Math.PI)*7:0,im=ItemArt.get(this.item),s=3,tilt=j?Math.round(Math.sin(j*.9)*3):0;
      g.save();g.translate(CX+tilt,CY+46-hop);g.transform(1,0,-tilt*.05,1,0,0);
      if(pulse>.28){let c=this.lit;if(!c){c=this.lit=makeCanvas(24,24);const q=c.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.75;q.fillStyle=this.pal[4];q.fillRect(0,0,24,24);}g.drawImage(c,-12*s,-23*s,24*s,24*s);}
      else g.drawImage(im,-12*s,-23*s,24*s,24*s);
      g.restore();
    },
    /** Splits with light pouring out of them */
    cracks(g,t){
      const k=seg(t,CRACK,CRACK+8),k2=seg(t,CRACK+22,CRACK+30),u=seg(t,CRACK,BLOOM);
      for(let i=0;i<9;i++){const a=i*2.4+.5,on=i<4?k:k2;if(!on)continue;const L=on*(24+u*70),w=(2+u*7)*(.7+.3*Math.sin(t*.7+i));Ras.blade(g,CX+Math.cos(a)*6,CY+Math.sin(a)*9,CX+Math.cos(a)*L,CY+Math.sin(a)*L,0,w+2,this.pal[4]);Ras.blade(g,CX,CY,CX+Math.cos(a)*L*.8,CY+Math.sin(a)*L*.8,0,w*.6,'#fff');}
      Ras.path(g,[[CX-3,CY-HALF+6],[CX+5,CY-24],[CX-5,CY-10],[CX+6,CY+6],[CX-3,CY+20],[CX+2,CY+20+16*k2]],2,'#fff');
    },
    /** Four wings of light. They open behind the shell and stay a while behind whoever comes out. */
    wings(g,t){
      const open=ease.back(seg(t,WINGS,BLOOM-4)),fade=1-seg(t,CARD-30,CARD+50);if(open<=0||fade<=0)return;
      const P=this.pal,flap=t<BLOOM?0:Math.sin((t-BLOOM)*.13)*.16;g.save();g.globalAlpha=fade;
      for(const s of[-1,1])for(const[a,L,w]of[[-.62,104,44],[.42,76,36]]){
        const b=lerp(1.35*Math.sign(a),a,open)+flap*Math.sign(a),ex=CX+s*Math.cos(b)*L*open,ey=CY+Math.sin(b)*L*open,q=-s*Math.sign(a);
        for(const[z,c]of[[1,P[1]],[.88,P[2]],[.72,P[3]],[.46,P[4]]])Ras.blade(g,CX+s*4,CY,lerp(CX,ex,.12+z*.88),lerp(CY,ey,.12+z*.88),q*L*.12,w*z*open,c);
      }
      g.restore();
    },
    reveal(g,t){
      const k=t-BLOOM,pop=k<16?1+.35*Math.sin(k/16*Math.PI):1,hop=k>40&&k<62?Math.sin((k-40)/22*Math.PI)*8:0,s=1.75*pop;
      const u=seg(k,0,34);if(u<1)for(const r of[150,96])Ras.ring(g,CX,CY,8+u*r,8+u*r*.8,6*(1-u)+1,this.pal[4]);
      this.put(g,this.into,s,{},-hop);if(k<44){g.globalAlpha=1-seg(k,16,44);this.put(g,this.into,s,{sil:'#ffffff'},-hop);g.globalAlpha=1;}
    },
    words(t){
      const say=(s,a)=>{const z=fit(s,440,[26,24,22,20],'bold');X.globalAlpha=a;TO(s,GW/2,340,z,'#fff','center','bold');X.globalAlpha=1;};
      if(t<BLOOM-20){
        const lines=this.hatch?[[20,'Something is moving in there…'],[GLOW+10,'It wants to come out!']]:[[20,`${this.was} is humming…`],[SILK[0]+36,`${this.was} is spinning itself in.`],[GLOW+10,'Something wonderful is going on in there.']];
        lines.forEach(([a,s],i)=>{const b=lines[i+1]?lines[i+1][0]:BLOOM-20;if(t>=a&&t<b)say(s,Math.min(seg(t,a,a+8),1-seg(t,b-8,b)));});
      }
      if(t<BLOOM+30)return;
      const{b,fact,title}=this.info,k=ease.back(seg(t,BLOOM+30,BLOOM+44));TO(title,GW/2,Math.round(-20+k*52),fit(title,452,[28,26,24,22,20],'bold'),'#fff','center','bold');
      if(t<CARD)return;
      const h=88+fact.length*21,y=Math.round(lerp(GH+10,GH-8-h,ease.back(seg(t,CARD,CARD+18)))),col=TYPES[b.type].col;UI.panel(16,y,448,h);
      H(b.name,34,y+34,16);const cw=textW(b.type,18,'bold')+16;cutRect(34,y+44,cw,22,'#1c2030',4);cutRect(35,y+45,cw-2,20,col,4);T(b.type,34+cw/2,y+61,18,'#fff','center','bold');
      T('No. '+String(b.no).padStart(3,'0'),44+cw,y+61,20,'#6a6e80');if(this.fresh){const x=126+cw;cutRect(x,y+44,48,22,'#c83c30',4);T('NEW!',x+24,y+61,18,'#fff','center','bold');}
      TW_(fact,34,y+88,21);this.prompt(448,y+56,'Continue');
    },
  }));

  // ═══ A CREST ═════════════════════════════════════════════════
  // The jingle starts at FANFARE and everybody stands up two bars later, at LAND.
  const FANFARE=14,ENTER=[70,150],LAND=281,TITLE=300,SLOTS=348,FLY=[362,392],READY=404;
  const BX=120,BY=64,BIG=3;                             // the crest: middle and size of one art pixel on the fat grid
  /** Who comes to watch: each Court brings its own */
  const COURTS={
    moss:['stag','ladybug','firefly','bee','cricket','stinkbug','weevil','monarch'],
    ripple:['strider','waterbug','whirligig','dragonfly','diver','backswim','caddis','mosquito'],
    spore:['pillbug','slug','fungus','carrion','millipede','shroomfly','glowworm','mayfly'],
    cloud:['cicada','tentcat','luna','elephant','atlas','orchid','treehopper','cricket'],
    honey:['honeybee','queenbee','hornet','yellowjacket','hawkmoth','crabspider','bee','honeybee'],
    dune:['scorpion','antlion','velvetant','scarab','camelspider','darkbeetle','jewel','antlionfly'],
    neon:['cockroach','silverfish','housefly','jumper','termite','bedbug','drainfly','clothesmoth'],
    colony:['leafcutter','armyant','antqueen','bullet','weaver','aphid','springtail','lacewing'],
  };
  const crestTint=(id,c,a=1)=>{const k=makeCanvas(32,32),g=k.getContext('2d');g.drawImage(CrestArt.get(id),0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,32,32);return k;};

  Scenes.register('crest',Object.assign({},ceremony,{
    enter({id}){
      this.begin(READY);this.id=id;this.c=CRESTS[id];this.ids=Object.keys(CRESTS);this.slot=this.ids.indexOf(id);
      this.pal=ramp(this.c.col);this.face=CrestArt.get(id);this.back=crestTint(id,this.pal[1],.72);this.edge=crestTint(id,this.pal[0]);this.white=crestTint(id,'#fff');
      this.empty=this.ids.map(i=>crestTint(i,'#2a2844'));
      this.n=G.crests.length;this.all=this.n>=this.ids.length;
      this.crowd=COURTS[id].map((b,i,a)=>({b,x:BX+(i-(a.length-1)/2)*29,d:Math.abs(i-(a.length-1)/2)*6,left:i>=a.length/2}));
    },
    tick(t){
      const sp=this.sp,P=this.pal,cols=[P[3],P[4],'#fff','#ffe890'];
      if(t===6)Sfx('click');if(t===FANFARE)Sfx('crest');
      if(t>ENTER[0]&&t<LAND&&t%4===0)sp.add({x:BX+rnd(-40,40),y:this.height(t)+rnd(-30,30),vy:.3,life:26,s:2,star:1,c:pick(cols)});
      if(t===LAND){Fx.shake(6,16);Input.buzz(60);sp.burst(60,BX,BY,5.5,cols,{star:1});sp.burst(30,BX,BY,3,cols,{g:.05});}
      if(t===FLY[1]){Sfx('ding');const s=this.slotAt(this.slot);sp.burst(18,s[0],s[1],2.4,cols);}
      if(this.all&&t>FLY[1]&&t<FLY[1]+50&&t%6===0){const s=this.slotAt((t-FLY[1])/6%8|0);Sfx('star');sp.burst(8,s[0],s[1],2,['#fff','#ffe890'],{star:1});}
      if(t>LAND&&t%5===0)sp.add({x:rnd(W),y:-6,vy:rnd(.6,1.3),sway:rnd(1,6),life:190,s:rint(1,3),c:pick([P[2],P[3],P[4],'#ffe890','#fff'])});
    },
    slotAt:i=>[BX+(i-3.5)*23,165],
    /** Where the crest hangs: it comes down slowly, then drops the last bit */
    height:t=>t<LAND-16?lerp(-54,BY-14,ease.out(seg(t,ENTER[0],LAND-16))):lerp(BY-14,BY,ease.bounce(seg(t,LAND-16,LAND+6))),
    draw(){
      const t=this.now,P=this.pal;
      fat(g=>{
        const on=seg(t,6,8),won=seg(t,LAND,LAND+20);
        // a dark hall, one light
        veil(g,1,'#0a0914');for(let i=0;i<12;i++){const x=i*21-6;Ras.rect(g,x,0,12,HT,'#100e1e');Ras.rect(g,x+2,0,3,HT,'#15122a');}
        if(won>0)rays(g,BX,BY,t,14,P[2],won*.32,220);
        if(on){g.globalAlpha=.13;for(const[a,b]of[[13,92],[9,66],[6,42]])Ras.poly(g,[[BX-a,-2],[BX+a,-2],[BX+b,194],[BX-b,194]],'#fff4d0');g.globalAlpha=1;}
        Ras.rect(g,0,184,W,32,'#1c1830');Ras.rect(g,0,184,W,1,'#3c3458');if(on){Ras.ell(g,BX,197,94,12,mixHex('#1c1830',P[2],.4));Ras.ell(g,BX,197,66,8,mixHex('#1c1830',P[3],.55));}
        if(won>0){g.globalAlpha=won*.3;for(const r of[74,58])Ras.disc(g,BX,BY,r+Math.sin(t*.05)*3,P[3]);g.globalAlpha=1;}
        this.badge(g,t);this.audience(g,t);this.row(g,t);this.sp.draw(g);
        if(t>=LAND)flash(g,.8*(1-seg(t,LAND,LAND+14)),P[4]);
      });
      this.words(t);this.curtain();
    },
    /** The crest as a thick coin: a stack of edges with a face on whichever side is showing */
    badge(g,t){
      if(t<ENTER[0])return;
      const y=this.height(t),u=seg(t,ENTER[0],LAND),a=(1-u)*(1-u)*Math.PI*10,c=Math.cos(a),s=Math.sin(a),w=Math.max(4,Math.round(32*BIG*Math.abs(c))),h=32*BIG,top=Math.round(y-h/2);
      const land=t>LAND?1-seg(t,LAND,LAND+12):0,ww=Math.round(w*(1+land*.12)),hh=Math.round(h*(1-land*.1)),put=(im,dx)=>g.drawImage(im,Math.round(BX-ww/2+dx),top+h-hh,ww,hh);
      const thick=6;for(let i=0;i<=thick;i++)put(this.edge,(i/thick-.5)*thick*2*s);put(c>=0?this.face:this.back,-thick*s*Math.sign(c));
      // the gleam, now and again
      const gl=t>LAND+16?((t-LAND-16)%130)/22:2;if(gl<1){const k=makeCanvas(32,32),q=k.getContext('2d');q.drawImage(this.white,0,0);q.globalCompositeOperation='destination-in';const x=-14+gl*56;Ras.poly(q,[[x,0],[x+7,0],[x-7,32],[x-14,32]],'#fff');put(k,0);}
      if(t>LAND){const r=seg(t,LAND,LAND+26);if(r<1)Ras.ring(g,BX,BY,30+r*110,30+r*90,6*(1-r)+1,this.pal[4]);}
    },
    /** The Court, along the bottom. They hop in, then can't hold still. */
    audience(g,t){
      for(const q of this.crowd){
        const u=ease.out(seg(t,18+q.d,62+q.d)),x=lerp(q.left?W+30:-30,q.x,u),joy=t>LAND,hop=u<1?Math.abs(Math.sin(t*.28+q.d))*6:joy?Math.abs(Math.sin(t*.16+q.x))*7:t%90<10&&(t/90|0)%8===(q.x|0)%8?3:0;
        Ras.ell(g,x,209,11,2.5,'#0e0c1a');g.drawImage(BugArt.mini(q.b,q.left?'left':'right',(t>>3)&1),Math.round(x-12),Math.round(186-hop),24,24);
      }
    },
    /** Eight places. The new crest flies down into its own. */
    row(g,t){
      const k=seg(t,SLOTS-14,SLOTS);if(k<=0)return;
      this.ids.forEach((id,i)=>{const[x,y]=this.slotAt(i),dy=Math.round((1-ease.back(seg(t,SLOTS-14+i,SLOTS+i)))*30),mine=id===this.id,have=hasCrest(id)&&(!mine||t>=FLY[1]);g.globalAlpha=k;
        cutRect(x-11,y-11+dy,22,22,mine?this.pal[3]:'#3c3860',2,g);cutRect(x-10,y-10+dy,20,20,'#17142a',2,g);const pop=mine&&t>=FLY[1]?1+.5*(1-seg(t,FLY[1],FLY[1]+12)):1,z=Math.round(16*pop);g.drawImage(have?CrestArt.get(id):this.empty[i],Math.round(x-z/2),Math.round(y-z/2)+dy,z,z);g.globalAlpha=1;});
      const f=seg(t,FLY[0],FLY[1]);if(f>0&&f<1){const[x,y]=this.slotAt(this.slot),u=ease.in(f),z=Math.round(lerp(96,16,ease.out(f)));g.drawImage(this.face,Math.round(lerp(BX,x,u)-z/2),Math.round(lerp(BY,y,u)-z/2),z,z);}
    },
    words(t){
      const k=ease.back(seg(t,TITLE,TITLE+12));if(k>0){X.save();X.translate(GW/2,252);X.scale(Math.max(.01,k),Math.max(.01,k));TO(this.c.name,0,0,24,'#fff','center','head','#1a1428',3);X.restore();}
      const a=seg(t,TITLE+14,TITLE+26);if(a>0){X.globalAlpha=a;TO(this.c.court,GW/2,280,24,mixHex(this.pal[4],'#ffffff',.55),'center','bold');X.globalAlpha=1;}
      if(t>=FLY[1])TO(`${this.n} of ${this.ids.length}`,GW/2,303,22,this.all?'#ffe860':'#d8d4f0','center','bold');
      this.prompt(468,24,'Continue');
    },
  }));
})();
