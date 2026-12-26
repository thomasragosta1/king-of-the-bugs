'use strict';
// ─────────────────────────────────────────────────────────────
// finds_water.js: odd things to discover in Murky Pond, Lilyport, the palace and the safari park.
// None of it has to do with the story. See world/finds.js for how they work.
//   fi_stones  murkypond    flat stones to skip, and somebody out there who skips one back
//   fi_sea     fi_seaside   the smallest seaside in the world, behind a gap in the trees southeast of the pond
//   fi_boat    fi_seaside   a paper boat that needs a lot of time
//   fi_frogs   lilyport     eight frogs that can be played like a piano
//   fi_switch  lily_tackle  a light switch that does something, only not in here
//   fi_shadow  lily_light   shadow animals as big as a hill
//   fi_hat     lily_inn     a lost hat: a poster in Lilyport, the hat by the pond, a man at the inn
//   fi_bucket  lily_boats   a bucket with a glass bottom
//   fi_orange  safaripark   the tree that is made of butterflies
//   fi_hedge   safaripark   a bush that is never where you left it
//   fi_mirror  salpalace    a mirror from the fair
//   and two that come by: an island that is not an island, and a very small house
// ─────────────────────────────────────────────────────────────
{
const TAU=Math.PI*2,SH='#14103242';
const put=(g,im,x,y)=>g.drawImage(im,Math.round(x),Math.round(y));
/** Little pictures in a few frames, painted when first seen: const DUCK=frames(2,24,20,(p,f)=>{...}); DUCK(0) is a canvas */
const frames=(n,w,h,paint)=>{const c=[];return(i=0)=>{i=((Math.floor(i)%n)+n)%n;return c[i]||(c[i]=pxCanvas(w,h,p=>paint(p,i)));};};
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
const steps=()=>G.stats.steps;
/** Draw in world pixels on top of the world, from a scene that lies over it */
/** A finger that has just come down on the picture (above the hints), or null. Input.tap only comes when the finger is lifted, and that is too late for stones and songs. */
const thumb=o=>{const h=Input.hold,q=Input.tap,was=o._f;o._f=!!h;if(q&&q.y<GH-30)Input.tap=null;const p=was===undefined||was?null:h||q;return p&&p.y<GH-30?p:null;};
/** The same for playing: which key was just touched. Sliding on to the next key counts, and so does a second finger. at(p): the key under that spot, or null. */
const keyed=(o,at)=>{const h=Input.hold,q=Input.tap,c=h&&!h.back?at(h):null,old=o._c,had=o._h;o._c=c;o._h=!!h;if(q&&q.y<GH-30)Input.tap=null;return old===undefined?null:c!==null?(c===old?null:c):q&&!h&&!had?at(q):null;};
const inWorld=f=>{const c=World.cam;X.save();X.scale(2,2);X.translate(-Math.round(c.x*2)/2,-Math.round(c.y*2)/2);f(X);X.restore();X.globalAlpha=1;};
/** What to do, along the bottom of a toy */
const tip=(t,y=GH-40)=>{const w=textW(t,20)+28;X.globalAlpha=.8;cutRect((GW-w)/2,y-22,w,30,'#12141f',4);X.globalAlpha=1;T(t,GW/2,y-1,20,'#f8f6e8','center');};
/** Hold something up to look at while the words are read: await show(s,g=>{...},async()=>{ await s.read(...) }) */
Scenes.register('fi_show',{modal:true,enter(a){this.a=a;this.f0=Main.frame;},update(){World.update();},draw(){this.a.draw(Main.frame-this.f0);}});
const show=async(s,draw,fn)=>{Scenes.push('fi_show',{draw});try{await fn();}finally{if(Scenes.is('fi_show'))Scenes.pop();}};
/** A canvas, big and in the middle of the top half */
const bigPic=(c,k=4,cy=160)=>t=>{const u=1-Math.pow(1-clamp(t/14,0,1),3),w=c.width*k,h=c.height*k,y=Math.round(cy-h/2+(1-u)*30);X.globalAlpha=u;X.fillStyle='rgba(16,20,40,.4)';X.fillRect(0,0,GW,GH);X.drawImage(c,Math.round(GW/2-w/2),y,w,h);X.globalAlpha=1;};
const lilySky=()=>{const l=MAPS.lilyport.light;return typeof l==='function'?l():l;};

// ═════════════ 1. SKIPPING STONES ═════════════
const PILE=findArt('fi_stones',24,20,p=>{const g=ramp('#a8a8b0'),b=ramp('#8a9cb0'),w=ramp('#b8a898');p.ell(12,17,11,2.4,SH);
  p.ball(7,15,4.6,2,b);p.ball(17,15.4,5,2.1,w);p.ball(12,14,5.6,2.2,g);p.ball(12.5,11,4.6,1.9,w);p.ball(11.6,8.4,3.8,1.6,b);p.ball(12.4,6.2,2.8,1.3,g);p.ball(12,4.4,1.9,1,ramp('#d8d0c0'));p.outline();
  p.set(3,18,'#c8c0b0');p.set(21,18,'#8a9cb0');});
const FLAT=frames(4,9,6,(p,f)=>{p.ball(4,2.6,[3.4,3,2.6,3][f],1.6,ramp('#b0b0bc'));p.set(f===1?5:3,2,'#ffffff');p.outline();});
/** One throw. Press A (or tap) each time the stone touches the water. o.back: n = the pond throws one to you. Gives back how often it skipped. */
const SKIPHOW=()=>Input.mode==='touch'?'Tap each time the stone touches the water':`Press ${Input.label('a')} each time the stone touches the water`;
Scenes.register('fi_skip',{modal:true,
  enter(a){const p=World.player;this.home=[p.px+14,p.py+11];this.n=0;this.rings=[];this.back=a.back||0;this.best=a.best||0;World.cam.follow=false;this.hops=[];this.done=0;this.far=false;this.msg='';
    let[x,y]=this.home;const len=i=>i?Math.max(11,30*Math.pow(.955,i)):58;
    for(let i=0;i<40;i++){const L=len(i),q=[x+L,y+L*(i?.05:.1)];this.hops.push({a:[x,y],b:q,d:Math.max(13,Math.round((i?25:(flag('fi_stn')||0)<3?42:30)*Math.pow(.955,i))),h:Math.max(5,(i?13:10)*Math.pow(.94,i))});[x,y]=q;}
    this.k=0;this.i=0;this.ok=null;if(this.back){this.i=this.back;Sfx('splash',{v:.3});}else Sfx('swing');},
  /** How early you may press, in frames. It gets harder. */
  room(){return Math.max(4,9-this.n*.35)+(Input.mode==='touch'?2:0);},
  at(){if(!this.hops[this.i])return[...this.home,0];const h=this.hops[this.i],u=Math.min(1,this.k/h.d),v=this.back?1-u:u;return[lerp(h.a[0],h.b[0],v),lerp(h.a[1],h.b[1],v),Math.sin(v*Math.PI)*h.h+(this.i||this.back?0:(1-v)*9)];},
  touch(x,y,big){this.rings.push({x,y,t:0,big});World.burst(x,y,'drop',big?12:6,{c:'#d8f4ff',v:big?1:.7,g:.12});},
  update(){World.update();for(const r of this.rings)r.t++;this.rings=this.rings.filter(r=>r.t<46);const c=World.cam,[x,y]=this.at();
    if(Test.fast){Scenes.pop(this.back||3);return;}
    const tx=clamp(x-VW*.45,this.home[0]-VW/2-6,1e9),ty=y-VH*.5;c.x+=(tx-c.x)*.09;c.y+=(ty-c.y)*.09;World.clampCam();
    if(this.done){if(++this.done>(this.back?30:58))Scenes.pop(this.back||this.n);return;}
    const h=this.hops[this.i];this.k++;
    if(this.back){if(this.k>=h.d){this.k=0;const q=h.a;if(this.i>0){this.n++;this.touch(q[0],q[1]);Sfx('drip',{r:.8+this.n*.07});this.pop=0;this.i--;}else{Sfx('knock');this.i=-1;World.burst(this.home[0],this.home[1]+2,'dust',5,{c:'#c8b890'});this.done=1;}}this.pop=(this.pop||0)+1;return;}
    this.pop=(this.pop||0)+1;
    const down=thumb(this);if(this.ok===null&&(Input.pressed('a')||down)){this.ok=h.d-this.k<=this.room();if(!this.ok){this.msg='Too soon!';}}
    if(Input.pressed('b')&&this.ok===null)this.ok=false;
    if(this.k>=h.d&&this.ok){this.n++;this.pop=0;this.touch(h.b[0],h.b[1]);Sfx('drip',{r:.9+this.n*.06});Input.buzz();this.k=0;this.i++;this.ok=null;if(this.hops[this.i].b[0]>33.6*TS){this.far=true;this.done=1;Sfx('knock');}}
    else if(this.k>=h.d+(this.ok===null?5:0)){if(this.ok===null)this.msg=this.n?'':'Too late!';this.touch(h.b[0],h.b[1],1);Sfx('bubble',{r:.7});this.sunk=true;this.done=1;}},
  draw(){const[x,y,z]=this.at(),h=this.hops[this.i];inWorld(g=>{
      for(const r of this.rings)for(const q of r.big?[0,10]:[0]){const t=r.t-q;if(t<0||t>34)continue;g.globalAlpha=(1-t/34)*.9;g.strokeStyle='#e8fbff';g.lineWidth=1;g.beginPath();g.ellipse(r.x,r.y,2+t*.42,1+t*.19,0,0,7);g.stroke();}g.globalAlpha=1;
      if(!this.sunk&&!(this.back&&this.done)){g.fillStyle='rgba(16,40,80,.35)';g.beginPath();g.ellipse(x,y,3.4,1.4,0,0,7);g.fill();
        // where it comes down, and when: the ring closes as it falls
        if(!this.back&&!this.done&&this.ok!==false){const u=clamp((h.d-this.k)/h.d,0,1),near=h.d-this.k<=this.room();g.globalAlpha=near?1:.6;g.strokeStyle=near?'#fff080':'#d8f4ff';g.beginPath();g.ellipse(h.b[0],h.b[1],3+u*13,1.5+u*6.5,0,0,7);g.stroke();g.globalAlpha=1;}
        put(g,FLAT(this.t/3),x-4,y-z-4);}});
    const c=World.cam,sx=(x-c.x)*2,sy=(y-c.y)*2;if(this.n&&!this.sunk||this.done&&this.n){const k=clamp((this.pop||0)/8,0,1),s=Math.round(34-10*k);TO(String(this.n),this.back&&this.done?(this.home[0]-c.x)*2+20:sx,sy-34,s,'#fff8d0','center','bold');}
    if(this.done&&this.msg)TO(this.msg,sx,sy-(this.n?64:30),22,'#ffd8a0','center');
    if(!this.back&&!this.done&&this.n<3)tip(SKIPHOW(),GH-14);}});
/** As far as the pond goes */
const FAR=14;
const skipSay=(n,far)=>n<1?'*Plop.* Straight down.':far?'It gets *all the way* across the pond. It hits the pier. *Tok.*':n===1?'One skip. The first one is the hardest.':n<5?`*${n} skips.* The frogs look up.`:n<9?`*${n} skips.* Your arm is getting good at this.`:`*${n} skips!* You look around to see if anybody saw that.`;
async function skipStones(s){const old=flag('fi_stn')||0;let i=await s.choose(null,old?`There are still a lot of *flat stones*. Your best throw so far: *${flag('fi_stb')||0}* skip${flag('fi_stb')===1?'':'s'}.`:['A little pile of stones in the shallow water. All of them are *flat*.','Somebody spent a whole afternoon picking out the good ones.'],['Skip one','Leave them'],{cancel:1});if(i===1)return;
  if(!old)await s.read(SKIPHOW()+'.');World.player.dir='right';
  for(;;){const n=await s.scene('fi_skip',{});await s.wait(4);await s.camBack(18);setFlag('fi_stn',(flag('fi_stn')||0)+1);if(n>(flag('fi_stb')||0))setFlag('fi_stb',n);const tries=flag('fi_stn'),pond=flag('fi_stp')||0;
    // the third throw, and every time you beat the pond after that, it answers
    if(pond&&n>=FAR&&pond<99){await s.read(skipSay(n,true));await s.wait(40);s.sfx('applause',{v:.5});for(let k=0;k<3;k++){World.burst(World.player.px+60+k*24,World.player.py+8+k*9,'drop',12,{c:'#d8f4ff',g:.12});await s.wait(14);}setFlag('fi_stp',99);await s.read('The little waves go *clap, clap, clap*. The pond gives up. You are the best at this.');}
    else if(!pond&&tries>=3||pond&&n>pond){const m=pond?n+1:9;if(!pond)await s.read(skipSay(n,n>=FAR));await s.wait(50);await s.emote('player','?',50);await s.scene('fi_skip',{back:m});await s.camBack(18);setFlag('fi_stp',m);
      if(!pond){await s.read(['A stone comes skipping *back*. Nine skips. It stops right next to your shoe.','You look out over the pond for a long time. There is *nobody there*.','It is a very good stone. You put it in your pocket.']);await s.give('shinyrock',1);await s.found('fi_stones');return;}
      await s.read([`You: *${n}*. The pond: *${m}*.`,'It always does exactly one more than you.']);}
    else await s.read(skipSay(n,n>=FAR));
    i=await s.choose(null,'Another one?',['One more','Enough'],{cancel:1});if(i===1)return;}}
defFind('fi_stones',{map:'murkypond',at:[11,33],times:3,name:'THE POND SKIPS BACK',pic:PILE,note:'You skipped stones at Murky Pond. After the third one, the pond skipped one back. It was better at it than you.'});
extendMap('murkypond',{objects:[[null,12,33,{id:'fi_stones',art:PILE,solid:true,label:'Look',talk:skipStones}]]});

// ═════════════ 2. THE SMALLEST SEA ═════════════
// Past the bush at the very end of the grass southeast of the pond, the trees don't quite close.
const GAP=findArt('fi_gap',46,40,p=>{const d=ramp('#2c5a3c'),l=ramp('#5a9a4c'),s=ramp('#ecd9a0');
  p.ell(19,25,10.5,14,'#17301f');p.clip();p.ell(20,27,8,11.5,'#2f6a58');p.ell(21,28,6,9,'#8fd4d8');p.ell(21,29,4.4,7,'#d8f6ee');p.rect(8,34,24,6,s[3]);p.unclip();
  p.poly([[2,40],[6,35],[28,35],[29,40]],s[2]);p.rect(3,38,25,2,s[3]);for(const[x,y]of[[8,37],[14,38],[22,37],[17,36]])p.set(x,y,s[1]);
  for(const[x,y,a,b,c]of[[8,12,6,5,l],[17,8,7,5.4,d],[27,12,6.4,5.4,l],[5,20,4.4,5,d],[31,20,4,6,d],[7,29,3,4,l],[32,30,3,5,l],[13,9,4,3.4,l]])p.ball(x,y,a,b,c,{dither:.4});
  for(const[x,y]of[[12,13],[14,16],[24,16],[27,18],[11,18]]){p.line(x,y,x+(x<18?1:-1),y+4,l[1]);p.set(x,y+4,l[3]);}
  p.outline();});
const SHELL=findArt('fi_shell',16,16,p=>{const s=ramp('#ecd9a0');for(let i=0;i<34;i++){const a=hash2(i,3)*TAU,r=Math.sqrt(hash2(i,4))*7;p.rect(Math.round(8+Math.cos(a)*r),Math.round(11+Math.sin(a)*r*.5),2,1,s[2+(i%2)]);}
  const c=ramp('#f4a8b0');p.poly([[5,12],[4,8],[8,5],[12,8],[11,12]],c[3]);for(const x of[6,8,10])p.line(8,12,x,6,c[1]);p.rect(6,12,4,1,c[2]);p.set(6,7,'#ffffff');p.outline();});
const SAND=findArt('fi_sand',16,16,p=>{const s=ramp('#ecd9a0');for(let i=0;i<46;i++){const a=hash2(i,5)*TAU,r=Math.sqrt(hash2(i,6))*8;p.rect(Math.round(8+Math.cos(a)*r),Math.round(9+Math.sin(a)*r*.6),hash2(i,7)<.4?3:2,1,s[1+(i%3)]);}});
extendMap('murkypond',{gates:{fi_gap:[44,46]},exits:[{x:45,y:46,to:'fi_seaside',at:'way',dir:'right'}],
  objects:[[null,45,46,{id:'fi_gap',art:GAP,solid:true,z:48.4,ox:9,oy:0}],[null,44,46,{art:SAND,flat:true,solid:false}],[null,44,45,{art:SAND,flat:true,solid:false,seed:3}],
    [null,43,43,{id:'fi_shell',art:SHELL,flat:true,solid:false,text:'A *seashell*. The nearest sea is a two-day drive from here.'}]]});

// The sea itself: one picture, painted in twelve steps so the waves come in
const SW=144,SEAH=112,shore=(x,y)=>(Math.hypot((x-74)/46,(y-52)/24)-1)*25+(vnoise(x/9,y/9,4)-.5)*7,beach=(x,y)=>(Math.hypot((x-72)/68,(y-58)/47)-1)*42+(vnoise(x/8,y/8,9)-.5)*6;
const SEA={still:null,tide:0};
function hut(p,x,y,c){const r=ramp(c);p.rect(x,y+6,13,12,'#fff8ee');for(let i=0;i<13;i+=4){p.rect(x+i,y+6,2,12,r[2]);}p.rect(x,y+17,13,1,r[0]);p.poly([[x-2,y+7],[x+6.5,y],[x+15,y+7]],r[3]);p.line(x-2,y+7,x+6,y,r[4]);p.rect(x-1,y+6,15,1,r[1]);p.rect(x+4,y+10,5,8,'#6a4a3c');p.rect(x+5,y+11,3,7,'#8a6048');p.set(x+7,y+14,'#f8d848');}
const isSand=c=>(isSand.l||(isSand.l=ramp('#ecd9a0').map(h=>c32(h)&0xffffff))).includes(c&0xffffff);
function seaStill(){if(SEA.still)return SEA.still;const p=SEA.still=new Px(SW,SEAH),s=ramp('#ecd9a0');
  for(let y=0;y<SEAH;y++)for(let x=0;x<SW;x++){const b=beach(x,y);if(b>0)continue;const h=hash2(x,y,2),w=Math.sin((y+Math.sin(x/13)*3)/2.7);p.set(x,y,b>-1.4?s[1]:b>-3&&(x+y)%2?s[1]:h<.02?s[1]:h>.985?s[4]:w>.86?s[3]:s[2]);}
  // beach huts, a pier, a rock with a lighthouse on it
  hut(p,17,15,'#f07890');hut(p,34,9,'#58b0e0');hut(p,51,6,'#f0b838');
  const w=ramp('#b07848');for(const[x,y]of[[27,70],[35,66],[43,62]]){p.rect(x,y,2,6,w[0]);p.rect(x+4,y+3,2,6,w[0]);}p.poly([[21,69],[25,75],[50,63],[46,57]],w[2]);for(let i=0;i<7;i++)p.line(24+i*3.7,68-i*1.75,28+i*3.7,74-i*1.75,w[1]);p.line(21,69,46,57,w[4]);
  const k=ramp('#8a8c9c');p.ball(114,36,13,8,k,{dither:.5});p.ball(105,40,6,4,k);p.ball(124,40,5,3.6,k);
  const L=ramp('#f4f0e8'),R=ramp('#e04848');for(let j=0;j<24;j++){const hw=3.4+j*.1;for(let i=-4;i<=4;i++)if(Math.abs(i)<=hw)p.set(114+i,11+j,(Math.floor(j/5)%2?R:L)[i<-2?3:i>1?1:2]);}p.rect(109,10,11,2,'#4a5068');p.rect(111,5,7,5,'#fff0a0');p.rect(111,5,1,5,'#4a5068');p.rect(117,5,1,5,'#4a5068');p.poly([[109,5],[114,0],[120,5]],R[2]);p.rect(113,28,3,5,'#5a4048');
  // for lying on, and for lying under
  const t=(x,y,c)=>{p.poly([[x,y],[x+13,y],[x+11,y+7],[x-2,y+7]],c);p.line(x+3,y,x+1,y+7,'#ffffff');p.line(x+9,y,x+7,y+7,'#ffffff');};t(60,93,'#f07890');t(108,84,'#58b0e0');
  p.outline();return p;}
/** Sand castle. While it is being built again there is only a lump. */
const CASTLE=frames(2,20,18,(p,f)=>{const s=ramp('#e0c080');p.ell(10,15,9,2.4,SH);if(f){p.ball(9,14,7,2.6,s);p.ball(13,13.4,3,2,s);p.outline();return;}
  p.rect(3,8,14,7,s[2]);for(const x of[2,8,14]){p.rect(x,5,4,10,s[3]);p.rect(x+3,5,1,10,s[1]);p.set(x,4,s[3]);p.set(x+2,4,s[3]);}p.rect(9,11,2,4,s[0]);p.line(10,4,10,0,'#7a4a30');p.poly([[11,0],[15,1],[11,3]],'#e04848');p.outline();});
const PARASOL=findArt('fi_parasol',28,30,p=>{p.line(14,8,16,28,'#8a5a38',1.6);p.ell(14,9,12,7,'#ffffff');p.clip();for(const x of[2,12,22])p.poly([[14,1],[x,17],[x+5,17]],'#f08048');p.unclip();p.rect(0,11,28,6,null);p.line(14,10,16,28,'#8a5a38',1.6);for(let x=2;x<27;x+=5)p.ell(x+1,11,2,1.4,(x/5|0)%2?'#ffffff':'#f08048');p.outline();});
const SAIL=frames(2,14,14,(p,f)=>{p.poly([[2,9],[12,9],[10,12],[4,12]],'#c05838');p.line(6,9,6,1,'#7a4a30');p.poly([[7,1],[12-f,7],[7,8]],'#fffdf4');p.poly([[5,2],[5,8],[2,8]],'#f0e0c8');p.outline();});
const castleUp=()=>flag('fi_cas')===undefined||steps()-flag('fi_cas')>150;
defObj('fi_smallsea',{w:8,h:6,size:[SW,SEAH],oy:4,frames:12,fps:7,solid:['.######.','########','########','########','########','.######.'],
  art(p,o,s,f){p.d.set(seaStill().d);const w=ramp('#46acd4'),ph=f/12;
    for(let y=20;y<86;y++)for(let x=20;x<128;x++){const d=-shore(x,y);if(d<-3)continue;const was=p.d[y*SW+x],top=x>92&&y<46||x>18&&x<54&&y>54;   // the rock and the pier stay on top
      const wet=1.6+Math.sin(ph*TAU+x*.05)*1.5;if(top&&!isSand(was))continue;
      if(d<0){if(d>-2.4)p.set(x,y,ramp('#ecd9a0')[1]);continue;}
      let c=d<3?'#9ce8e0':d<7?'#6cd0dc':d<13?w[3]:d<19?w[2]:'#3490c8';if((d>6.6&&d<7.4||d>12.6&&d<13.4)&&(x+y)%2)c=d<8?'#6cd0dc':w[3];
      if(d<wet)c='#f6fffc';else if(d<wet+1&&(x+y)%2)c='#d8faf4';
      const cr=(d+ph*10)%10;if(d>4&&d<20&&cr<1.1&&vnoise(x/6,(d+ph*10)/10|0,7)>.5&&y>40)c=cr<.6?'#f6fffc':'#c8f4f0';
      if(d>15&&hash2(x>>1,y,f>>2)<.012)c='#ffffff';p.set(x,y,c);}},
  over(g,wx,wy,t){const X0=wx-8,Y0=wy+6*TS-SEAH+4,at=(x,y)=>[X0+x,Y0+y];
    // sail there, sail back
    const u=(t*.0022)%1,sx=u<.5?lerp(58,100,u*2):lerp(100,58,u*2-1);g.save();const[ax,ay]=at(sx,38+Math.sin(t*.05)*.8);if(u>=.5){g.translate(Math.round(ax)*2,0);g.scale(-1,1);}put(g,SAIL(t/30),ax-7,ay-9);g.restore();
    // surfers: wait for a wave, ride it in, walk out again
    for(const[i,x0,go]of[[0,64,0],[1,84,150]]){const q=((t+go)%300)/300,ride=q<.45?q/.45:1-(q-.45)/.55,y=48+ride*20,x=x0+Math.sin(q*TAU)*7+i*3,im=BugArt.mini('strider',Math.cos(q*TAU)>0?'right':'left',(t>>3)&1);if(q<.45){g.globalAlpha=.85;px(g,X0+x-7,Y0+y+4,15,1,'#ffffff');px(g,X0+x-9,Y0+y+5,19,1,'#c8f4f0');g.globalAlpha=1;}put(g,im,X0+x-8,Y0+y-9+Math.sin(t*.1+i));}
    // on the sand
    const pb=BugArt.mini('pillbug',flag('fi_roll')?'right':'left',(t>>6)&1),[bx,by]=at(106,75);put(g,pb,bx,by);put(g,PARASOL(),...at(90,58));put(g,BugArt.mini('ladybug','right',0),...at(58,84));
    const cu=castleUp();put(g,CASTLE(cu?0:1),...at(82,81));if(!cu)put(g,BugArt.mini('worm','right',(t>>4)&1),...at(70,85));
    // gulls, or what counts as gulls here
    for(let i=0;i<3;i++){const a=t*.012+i*2.1,[mx,my]=at(74+Math.cos(a)*(38+i*6),20+Math.sin(a*1.3)*9-i*4),f=(t>>2)+i&1;px(g,mx-2,my-(f?1:0),2,1,'#ffffff');px(g,mx+1,my-(f?1:0),2,1,'#ffffff');px(g,mx,my,1,1,'#5a6078');}
    // the light goes round
    const l=(Math.sin(t*.05)+1)/2;g.globalAlpha=.25+l*.5;g.fillStyle='#fff8c0';const[lx,ly]=at(114.5,7.5);g.beginPath();g.arc(lx,ly,3+l*5,0,7);g.fill();g.globalAlpha=.13;g.beginPath();const la=t*.03;g.moveTo(lx,ly);g.lineTo(lx+Math.cos(la)*50,ly+Math.sin(la)*18-5);g.lineTo(lx+Math.cos(la)*50,ly+Math.sin(la)*18+6);g.fill();g.globalAlpha=1;
    if(SEA.tide>0){const k=Math.sin(Math.min(1,(Main.frame-SEA.tide)/110)*Math.PI);if(Main.frame-SEA.tide>=110)SEA.tide=0;else put(g,tideArt(Math.round(k*9)),X0,Y0);}}});
/** The water, some way up the beach */
const TIDE=[];
function tideArt(k){if(TIDE[k])return TIDE[k];const up=k*2.2,base=seaStill();return TIDE[k]=pxCanvas(SW,SEAH,p=>{for(let y=0;y<SEAH;y++)for(let x=0;x<SW;x++){const d=-shore(x,y)+up;if(d<0||beach(x,y)>-1||y<32||-shore(x,y)>4||!isSand(base.d[y*SW+x]))continue;p.set(x,y,d<1.8?'#f6fffc':d<3&&(x+y)%2?'#d8faf4':'#7cd8e0d8');}});}

THEMES.fi_sea=Object.assign({},THEMES.pond,{ground:['grass','#7cc466']});delete THEMES.fi_sea._r;
defMap('fi_seaside',{name:'THE SMALLEST SEA',region:'murkypond',theme:'fi_sea',music:'pond',light:'day',weather:'rays motes',nofollow:false,start:[1,7],startDir:'right',gates:{way:[1,7]},rows:[
'TTTTTTTTTTTTTTTTT',
'TTTTTTTTTTTTTTTTT',
'TTTTT.*....TTTTTT',
'TTT.*.......*.TTT',
'TT.............TT',
'TT.............TT',
'TT.............TT',
's..............TT',
'TT.............TT',
'TT.............TT',
'TT*............TT',
'TTT..........*TTT',
'TTTT.*.....*TTTTT',
'TTTTTTTTTTTTTTTTT',
'TTTTTTTTTTTTTTTTT'],
  exits:[{x:0,y:7,to:'murkypond',at:'fi_gap',dir:'left'}],
  objects:[['fi_smallsea',4,4,{id:'fi_smallsea',label:'Look',talk:toeDip}]]});
async function toeDip(s){if(foundIt('fi_sea')){const i=await s.choose(null,castleUp()?'The sea. It is still here, and it is still *very small*.':'They are building a new *sand castle*. You watch your feet.',castleUp()?['Dip a toe','Just look']:['Good idea'],{cancel:1});if(i||!castleUp())return;}
  else{await s.read(['It is the *sea*. All of it. You can walk around it.','It has waves, a pier, a lighthouse and three beach houses. All of it is just the right size for *bugs*.']);
    const i=await s.choose(null,'Take off a shoe and dip a toe in?',['Dip a toe','Better not'],{cancel:1});if(i===1){await s.read('Two water striders wait for a good wave. You sit and watch for a while. It is the *best beach* you have ever been to.');await s.found('fi_sea');return;}}
  s.sfx('splash',{r:1.4});World.burst(World.player.px+8,World.player.py-4,'drop',8,{c:'#d8f8ff',g:.12});await s.wait(26);SEA.tide=Main.frame;s.sfx('whoosh',{v:.6,r:.8});await s.wait(44);s.sfx('splash');const had=castleUp();setFlag('fi_cas',steps());setFlag('fi_roll',!flag('fi_roll'));await s.wait(70);
  if(!foundIt('fi_sea')){await s.read(['One toe, and the *tide comes in*.','It goes right over the sand castle.']);s.sfx('whistle',{r:2,v:.5});await s.wait(30);await s.read(['Somewhere down there, a very small *whistle* blows.','A pillbug looks at you. Then it turns over, to get a *tan* on the other side.']);await s.found('fi_sea');}
  else{s.sfx('whistle',{r:2,v:.5});await s.wait(24);await s.read('The tide comes in, and the very small *whistle* blows. You say sorry.');}}
defFind('fi_sea',{map:'fi_seaside',at:[8,10],name:'THE SMALLEST SEA',pic:()=>SEAPIC(),note:'You found a sea so small that you can walk around it. Watch your feet!'});
const SEAPIC=()=>SEAPIC.c||(SEAPIC.c=(()=>{const k=makeCanvas(76,76),g=k.getContext('2d'),d=OBJ.fi_smallsea,p=new Px(SW,SEAH);d.art(p,{},0,2);g.drawImage(p.canvas(),-62,2);g.drawImage(p.canvas(),-62,2);return k;})());

// ═════════════ 3. THE UNSINKABLE ═════════════
// A paper boat at the pier. It sails while you walk, wherever you walk. fi_bn: trips done, fi_bs: steps when it left.
const BOAT=frames(3,20,17,(p,f)=>{const w=ramp('#e4e8f2');p.ell(10,14,8,1.8,'#14406a55');p.poly([[1,8],[19,8],[15,14],[5,14]],w[3]);p.poly([[1,8],[10,8],[6,14],[5,14]],w[4]);p.poly([[5,8],[10,1],[15,8]],w[3]);p.poly([[5,8],[10,1],[10,8]],w[4]);p.line(10,2,10,8,w[2]);
  p.line(4,10,16,10,'#8ab0dc');p.line(5,12,15,12,'#8ab0dc');p.set(12,5,'#e04848');p.rect(12,6,2,1,'#e04848');p.outline();});
const TRIP=[100,200,300],CARD=findArt('fi_card',92,60,p=>{p.rect(2,2,88,56,'#fffdf4');p.rect(2,55,88,3,'#e8e0cc');p.rect(6,6,46,48,'#8ad8e4');p.clip();const c=ramp('#7cc8e0'),s=ramp('#ecd9a0');p.unclip();
  for(let y=6;y<28;y++)for(let x=6;x<52;x++)p.set(x,y,y<13?'#6cc4e4':y<20?(y<15&&(x+y)%2?'#6cc4e4':'#8ad8ec'):y<22&&(x+y)%2?'#8ad8ec':'#b0ecf0');p.ball(16,14,5,5,ramp('#f8d048'));p.rect(6,28,46,8,'#46acd4');for(const[x,y]of[[10,30],[22,32],[34,30],[44,33]])p.rect(x,y,5,1,'#b0ecf4');
  for(let y=36;y<54;y++)for(let x=6;x<52;x++)p.set(x,y,y<38?(x+y)%2?'#f6fffc':s[3]:hash2(x,y)>.93?s[1]:s[3]);const h=ramp('#f07890');p.rect(30,30,14,14,'#fff8ee');for(let x=30;x<44;x+=4)p.rect(x,30,2,14,h[2]);p.poly([[28,31],[37,23],[46,31]],h[3]);p.line(28,31,37,23,h[4]);p.rect(35,35,5,9,'#8a6048');p.set(38,40,'#f8d848');
  p.poly([[12,48],[14,41],[17,45],[19,40],[22,45],[24,41],[26,48]],s[1]);p.rect(13,46,13,3,s[2]);p.line(19,40,19,36,'#7a4a30');p.poly([[20,36],[24,37],[20,39]],'#e04848');
  p.line(56,8,56,52,'#d8d0bc');p.rect(74,7,12,14,'#e04848');p.rect(75,8,10,12,'#fbe0d0');p.ball(80,14,3.4,3.8,ramp('#5a7848'));p.set(79,12,'#fff');p.ring(70,17,6,6,'#7a88a8');p.line(62,15,76,18,'#7a88a8');for(const[y,w]of[[30,24],[36,20],[42,22],[48,12]]){for(let x=60;x<60+w;x++)if((x*7+y)%9)p.set(x,y+(x%3===0?-1:0),'#4a5878');}p.outline();});
const boatAt=()=>{const n=flag('fi_bn')||0,b=flag('fi_bs');if(b===undefined||b===null)return null;return clamp((steps()-b)/TRIP[Math.min(n,2)],0,1);};
/** Where it is on the picture of the sea: around the rock with the lighthouse and home again */
const boatSpot=u=>{const P=[[17,84],[40,80],[62,71],[84,66],[102,60],[96,52],[80,44],[60,46],[44,54],[34,78],[17,84]],k=clamp(u,0,1)*(P.length-1),i=Math.min(P.length-2,k|0),f=k-i;return[lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f)];};
function drawBoat(g,X0,Y0,t){const n=flag('fi_bn')||0,u=boatAt();if(n>=3){const a=t*.004,im=BugArt.mini('boatman',Math.sin(a)<0?'right':'left',(t>>3)&1);if(!foundIt('fi_boat'))return;put(g,BOAT(0),X0+5,Y0+70+Math.sin(t*.05));put(g,im,X0+66+Math.cos(a)*18-8,Y0+60+Math.sin(a*2)*4-9);return;}
  const[x,y]=boatSpot(u===null?0:u),bob=Math.sin(t*.06)*.8,home=u===null||u>=1;if(!home){g.globalAlpha=.7;px(g,X0+x-9,Y0+y+2,6,1,'#f6fffc');px(g,X0+x-13,Y0+y+4,4,1,'#f6fffc');g.globalAlpha=1;}
  if(home&&u!==null){if(n===0){put(g,ItemArt.get('berry'),X0+x-8,Y0+y-22+bob);}if(n===1)put(g,CARDMINI(),X0+x-6,Y0+y-15+bob);if(n===2)put(g,BugArt.mini('boatman','left',(t>>4)&1),X0+x-8,Y0+y-19+bob);}
  put(g,BOAT(0),X0+x-10,Y0+y-13+bob);}
const CARDMINI=findArt('fi_cardmini',12,10,p=>{p.rect(1,1,10,8,'#fffdf4');p.rect(2,2,5,6,'#8ad8e4');p.rect(2,6,5,2,'#ecd9a0');p.rect(8,2,2,2,'#e04848');p.outline();});
async function boatTalk(s){const n=flag('fi_bn')||0,u=boatAt();
  if(n>=3){await s.read('*THE UNSINKABLE*, back from three trips around the world. It is a very small world.');return;}
  if(u===null){if(!n)await s.read(['A *paper boat*. It is folded out of a math test. Somebody got a D.','On the side it says *THE UNSINKABLE*.']);
    const i=await s.choose(null,n?'THE UNSINKABLE is ready to sail again.':'Give it a push?',['Push it off','Leave it here'],{cancel:1});if(i===1)return;
    setFlag('fi_bs',steps());s.sfx('splash',{r:1.6,v:.6});World.burst(World.player.px+22,World.player.py+8,'drop',6,{c:'#d8f8ff',g:.12});await s.wait(20);
    await s.read(n===2?'Off it goes, on its *longest trip* yet. This could take a while. You could go for a walk.':n?'Off it goes. It knows the way now. You could go for a *walk* until it comes back.':'Off it goes, very slowly. This will take a while. You could go for a *walk* and come back later.');return;}
  if(u<1){await s.read(u<.45?'THE UNSINKABLE is out at sea. It is *very slow*. You could go for a walk.':u<.6?'THE UNSINKABLE has reached the *other side*. You can see it from here. You can see everything from here.':'THE UNSINKABLE is *on its way back*.');return;}
  setFlag('fi_bs',null);
  if(n===0){setFlag('fi_bn',1);await s.read(['THE UNSINKABLE is *back*. There is something in it.','It is a berry. It is bigger than the boat. Nobody knows how it got in there.']);await s.give('berry',1);}
  else if(n===1){setFlag('fi_bn',2);await s.read('THE UNSINKABLE is *back*. This time it brings a very small *postcard*.');await show(s,bigPic(CARD(),3,150),()=>s.read('"THE OTHER SIDE IS NICE. WE HAVE SAND."'));}
  else{setFlag('fi_bn',3);s.sfx('chirp');await s.read(['THE UNSINKABLE is *back*. And this time somebody is in it.','It is a *water boatman*. In a boat. Well, that makes sense.','He looks at the sea. He looks at you. You are the biggest thing he has ever seen. He wants to come with you.']);await s.bug('boatman',clamp(partyLevel()-4,12,40));await s.found('fi_boat');}}
defFind('fi_boat',{map:'fi_seaside',at:[4,8],name:'THE UNSINKABLE',pic:()=>BOAT(0),note:'There is a paper boat on the smallest sea. You pushed it off three times. The third time it came back with a bug in it, a water boatman.',
  tryIt:async()=>{for(let i=0;i<3;i++){World.place(World.player,3,8);World.player.dir='right';Test.picks=[0];World.interact();await Test.settle();G.stats.steps+=150;World.interact();await Test.settle();G.stats.steps+=200;World.interact();await Test.settle();}}});
{const M=MAPS.fi_seaside;M.objects.unshift([null,4,8,{id:'fi_boat',w:2,art:findArt('fi_none',2,2,()=>{}),solid:true,label:'Look',talk:boatTalk}]);const o=OBJ.fi_smallsea.over;OBJ.fi_smallsea.over=function(g,wx,wy,t,ob){o.call(this,g,wx,wy,t,ob);drawBoat(g,wx-8,wy+6*TS-SEAH+4,t);};}

// ═════════════ 4. THE FROG PIANO ═════════════
const FY=39,FX0=31,NOTES=['C4','D4','E4','F4','G4','A4','B4','C5'];
NOTES.forEach((n,i)=>defJingle('fi_frog'+i,{bpm:120,key:'C',vol:1.2,duck:1.6,tracks:{a:{inst:'pulse12',vol:.42,verb:.2},b:{inst:'hum',vol:.5,verb:.25}},A:{bars:1,ch:'C',a:n+"' . /"+n+':4 .:10',b:n+"' . /"+n+':5 .:9'},form:['A']},{duck:1.2}));
const FROGC=['#4a9a4c','#5aa848','#78b048','#94b844','#58b070','#48a888','#60b8a0','#8cc850'];
/** Eight frogs, four pictures each: looking, blinking, singing with a full throat, letting go */
const FROG=NOTES.map((_,i)=>frames(4,30,30,(p,f)=>{const k=1-i*.075,c=ramp(FROGC[i]),b=ramp(mixHex(FROGC[i],'#f4f0c0',.72)),cx=15,by=25,rx=8.6*k,ry=7*k,big=f===2;
  p.ell(cx,by+.6,Math.min(13,11.4*k+2),3.4,'#14406a66');p.ell(cx,by-.4,Math.min(13,11.4*k+2),3.2,'#3e8a4c');p.ell(cx,by-1,Math.min(12,10.6*k+1.6),2.4,'#58a858');p.line(cx+2,by,cx+Math.round(10*k),by-1,'#2f7040');
  for(const s of[-1,1]){p.ball(cx+s*rx*.82,by-3*k,4*k,3*k,c);p.ell(cx+s*rx*.72,by-1,2.6*k,1.1,c[3]);}
  p.ball(cx,by-ry*.95,rx,ry,c,{dither:.4});p.ell(cx,by-ry*.6,rx*.62,ry*.66,b[3]);
  if(big){p.ball(cx,by-ry*.86,rx*.86,ry*.68,b);}
  const ey=by-ry*1.92;for(const s of[-1,1]){const ex=cx+s*rx*.56;p.ball(ex,ey,3*k,2.9*k,c);if(f===1||big)p.line(ex-1.6*k,ey+.4,ex+1.6*k,ey+.4,c[0]);else{p.ell(ex,ey-.1,1.9*k,1.9*k,'#fffbe0');p.rect(Math.round(ex-1),Math.round(ey-.6),2,Math.max(1,Math.round(2*k)),'#20242c');}}
  const my=by-ry*1.35;if(big)p.ell(cx,my,2.6*k,1.6*k,'#7a2838');else p.path([[cx-rx*.5,my-.4],[cx-rx*.2,my+.7],[cx+rx*.2,my+.7],[cx+rx*.5,my-.4]],c[0]);
  if(k>.7){p.set(cx-rx*.2,my-1.6,c[1]);p.set(cx+rx*.2,my-1.6,c[1]);}p.outline();}));
const CHOIR={at:Array(8).fill(-99),t:0,pick:-1};
const frogSing=i=>{CHOIR.at[i]=Main.frame;Sfx('fi_frog'+i);World.parts.push({k:'note',x:(FX0+i)*TS+8+rnd(-3,3),y:FY*TS-6,t:0,life:40,vx:rnd(-.2,.2),vy:-.5});};
defObj('fi_frogs',{w:8,h:1,size:[2,2],solid:true,art(){},
  over(g,wx,wy,t){for(let i=0;i<8;i++){const q=Main.frame-CHOIR.at[i],sing=q>=0&&q<20,bl=(t+i*53)%190<7,hop=q>=0&&q<8?-Math.sin(q/8*Math.PI)*2:0,bob=Math.sin(t*.04+i*.8)*.7;if(q>=0&&q<40){g.globalAlpha=1-q/40;g.strokeStyle='#d8f4ff';g.beginPath();g.ellipse(wx+i*16+8,wy+11,8+q*.3,2.6+q*.12,0,0,7);g.stroke();g.globalAlpha=1;}put(g,FROG[i](sing?2:bl?1:0),wx+i*16-7,wy-15+bob+hop);}}});
// "Frere Jacques", in eighths: [frog, how long]. The second voice comes in two bars later.
const JAC=[[0,2],[1,2],[2,2],[0,2],[0,2],[1,2],[2,2],[0,2],[2,2],[3,2],[4,4],[2,2],[3,2],[4,4],[4,1],[5,1],[4,1],[3,1],[2,2],[0,2],[4,1],[5,1],[4,1],[3,1],[2,2],[0,2],[0,2],[4,2],[7,4],[0,2],[4,2],[7,4]];
const ROUND=(()=>{const L=[];for(const o of[0,16]){let b=o;for(const[n,d]of JAC){L.push([b,n]);b+=d;}}L.push([80,0],[80,2],[80,4],[80,7]);return L.sort((a,b)=>a[0]-b[0]);})();
/** Close up, in two rows: 56 apart, so a thumb gets the frog it means. Where frog i sits: */
const seat=i=>[44+i*56,i%2?224:306];
Scenes.register('fi_choir',{modal:true,
  enter(){this.i=clamp(World.player.x-FX0,0,7);this.demo=-70;this.idle=0;this.song=-1;this.k=0;this.ok=0;const c=World.cam;c.follow=false;this.tx=(FX0+4)*TS-VW/2;this.ty=FY*TS-VH*.52;},
  sing(i){this.i=i;frogSing(i);this.idle=0;this.demo=99;const want=[0,1,2,0];if(i===want[this.ok])this.ok++;else{this.ok=i===0?1:0;}if(this.ok===4){this.song=-46;this.k=0;}},
  /** The frog under a finger: the nearest one */
  at(p){if(p.y<128||p.y>340)return null;let n=0,b=1e9;for(let i=0;i<8;i++){const[x,y]=seat(i),d=Math.hypot(p.x-x,p.y-y+26);if(d<b){b=d;n=i;}}return n;},
  update(){World.update();const c=World.cam;c.x+=(this.tx-c.x)*.12;c.y+=(this.ty-c.y)*.12;World.clampCam();
    if(Test.fast){if(this.t>4)Scenes.pop(1);return;}
    if(this.ok===4){this.song++;const e=this.song/10;if(Input.pressed('b')||this.song>0&&Input.pressed('a')||thumb(this)&&this.song>0){Scenes.pop(1);return;}while(this.k<ROUND.length&&ROUND[this.k][0]<=e&&this.song>=0)frogSing(ROUND[this.k++][1]);if(e>86)Scenes.pop(1);return;}
    // they show you: do, re, mi, do
    if(this.demo<99){this.demo++;const n=this.demo/22;if(this.demo>=0&&this.demo%22===0&&n<4)frogSing([0,1,2,0][n]);if(n>=4.4)this.demo=99;}
    else if(++this.idle>420){this.idle=0;this.demo=-1;this.ok=0;}
    if(Input.pressed('b')){Scenes.pop(0);return;}
    const d=Input.repeat('left')?-1:Input.repeat('right')?1:0;if(d){this.i=(this.i+d+8)%8;Sfx('tick');this.idle=0;}
    if(Input.pressed('a')){this.sing(this.i);return;}
    const i=keyed(this,p=>this.at(p));if(i!==null)this.sing(i);},
  draw(){const t=this.t,on=this.ok<4,touch=Input.mode==='touch',show=this.demo<99,k=ease.out(Math.min(1,t/14));X.globalAlpha=k;X.fillStyle='rgba(10,16,38,.55)';X.fillRect(0,0,GW,GH);X.fillStyle='#142c40';X.fillRect(0,122,GW,220);X.fillStyle='#38707e';X.fillRect(0,126,GW,212);X.fillStyle='#30627a';for(let j=0;j<11;j++)X.fillRect(0,128+j*20,GW,8);
    X.fillStyle='#6aa8a8';for(let j=0;j<16;j++){const x=(hash2(j,3)*GW+Math.sin(t*.02+j)*6)|0,y=136+(hash2(j,5)*190|0);X.fillRect(x,y,16,2);X.fillRect(x+16,y-2,8,2);}
    for(const i of[1,3,5,7,0,2,4,6]){const[x,y]=seat(i),q=Main.frame-CHOIR.at[i],sing=q>=0&&q<20,z=1-i*.075,bl=(t+i*53)%190<7,hop=q>=0&&q<8?-Math.sin(q/8*Math.PI)*6:0,bob=Math.round(Math.sin(t*.04+i*.8)*2);
      if(q>=0&&q<40){X.globalAlpha=1-q/40;X.strokeStyle='#d8f4ff';X.lineWidth=3;X.beginPath();X.ellipse(x,y+3,30+q*.8,9+q*.3,0,0,7);X.stroke();X.globalAlpha=k;}
      X.drawImage(FROG[i](sing?2:bl?1:0),x-45,Math.round(y-75+bob+hop),90,90);
      if(q>=0&&q<46){const nx=Math.round(x+16+Math.sin(q*.14)*5),ny=Math.round(y-54*z-22-q*.8);X.globalAlpha=clamp(2-q/23,0,1);X.fillStyle='#fff6c8';X.fillRect(nx,ny,8,6);X.fillRect(nx+6,ny-14,2,16);X.fillRect(nx+8,ny-14,6,4);X.globalAlpha=k;}
      if(on&&!touch&&i===this.i){const Y=y+15+Math.sin(t*.12)*2;X.fillStyle='#1a1c2c';X.beginPath();X.moveTo(x-12,Y+15);X.lineTo(x+12,Y+15);X.lineTo(x,Y-2);X.fill();X.fillStyle='#ffe070';X.beginPath();X.moveTo(x-7,Y+12);X.lineTo(x+7,Y+12);X.lineTo(x,Y+3);X.fill();}}
    // four notes, and how many of them you have
    const lit=!on?4:show?clamp(Math.floor(this.demo/22)+1,0,4):this.ok;for(let j=0;j<4;j++){const x=GW/2-51+j*28;cutRect(x,134,18,18,'#142c40',4);cutRect(x+3,137,12,12,j<lit?show?'#ffffff':'#ffd850':'#4a7e8c',3);}
    X.globalAlpha=1;if(on)tip(show?'Listen...':touch?'Now you. Tap the same four frogs.':`Now you. Left, right, then ${Input.label('a')}.`,104);
    UI.footer(!on?[['b','Skip']]:touch?[['b','Stop']]:[['a','Sing'],['b','Stop']]);}});
extendMap('lilyport',{objects:[['fi_frogs',FX0,FY,{id:'fi_frogs',label:'Frogs',talk:async s=>{const old=foundIt('fi_frogs');
  const i=await s.choose(null,old?'The *frogs* sit up straight. They know you.':'Eight *frogs* in a row, from big to small. All of them look at you.',[old?'Sing with them':'Say hello','Not now'],{cancel:1});if(i===1)return;
  const r=await s.scene('fi_choir',{});await s.camBack(16);if(!r){if(!old)await s.read('You stop. The smallest frog looks *disappointed*.');return;}
  s.sfx('applause',{v:.6});World.burst(World.player.px+8,World.player.py,'heart',5,{});await s.wait(40);
  if(!old){await s.read(['You get the first four notes right, and the frogs sing the *rest of the song*.','Behind you, somebody in a window claps.','The frogs look very proud. The smallest one falls off its leaf.']);s.sfx('splash',{r:1.8});World.burst((FX0+7)*TS+8,FY*TS+8,'drop',10,{c:'#d8f4ff',g:.12});await s.wait(20);await s.found('fi_frogs');}}}]]});
defFind('fi_frogs',{map:'lilyport',at:[33,38],name:'EIGHT FROGS',pic:()=>FROG[0](2),note:'There are eight frogs in the water, and every one is a note. You played four notes on them. They knew the rest of the song.',tryIt:async()=>{World.place(World.player,33,38);World.player.dir='down';await Test.run(2);Test.picks=[0];World.interact();await Test.settle();}});

// ═════════════ 5. THE SWITCH ═════════════
const SWITCH=[0,1].map(on=>findArt('fi_switch'+on,16,24,p=>{p.rect(4,5,8,12,'#f4ecd8');p.rect(4,5,8,1,'#fffdf4');p.rect(11,6,1,11,'#cfc4a8');p.rect(4,16,8,1,'#cfc4a8');p.set(5,6,'#8a8c9c');p.set(10,15,'#8a8c9c');p.rect(7,8,2,6,'#b8ac90');if(on)p.rect(7,7,2,4,'#fffef8');else p.rect(7,11,2,4,'#fffef8');p.set(7,on?10:14,'#9a8c70');
  // tape, stuck on once and torn off a few times
  if(on){p.poly([[12,3],[15,5],[15,13],[13,12]],'#e8d890');p.line(13,6,14,11,'#c8b468');}else{p.poly([[1,8],[15,10],[15,14],[1,12]],'#f0e09c');p.line(1,12,15,14,'#c8b468');for(const x of[3,5,6,8,10,12])p.line(x,10+(x>>3),x+(x%2),11+(x>>3),'#6a5a40');}p.outline();}));
defJingle('fi_fish',{bpm:112,key:'C',vol:1.15,beats:4,tracks:{a:{inst:'reed',vol:.5,verb:.3},b:{inst:'tri',vol:.55,at:'C2'},c:{inst:'pick',vol:.2,at:'C4'}},
  A:{bars:4,ch:'C | C | C | G C',a:'(C4 - -):2 (C4 - -):2 (C4 - D4):2 (E4 - -):2 | (E4 - D4):2 (E4 - F4):2 G4:3 . | (C5 C5 C5):2 (G4 G4 G4):2 (E4 E4 E4):2 (C4 C4 C4):2 | (G4 - F4):2 (E4 - D4):2 C4:3 .',b:'b - 5, - b - 5, -',c:'. x . x . x . x'},form:['A']},{duck:8.6});
// the fish on the roof of the tackle shop, in world pixels
const FISH={eye:[568.3,216.6],mouth:[565.5,224.4],bulbs:[[561,217],[566,211],[573,208],[580,206],[587,203],[593,207],[600,211],[606,216],[611,212],[616,208],[614,218],[616,228]],sing:0};
const fishOver=(g,wx,wy,t)=>{const on=flag('fi_sw'),q=FISH.sing?Main.frame-FISH.sing:1e9,sing=q<520,open=on&&(sing?Math.sin(q*.42)>-.2:(t%240)<60),[mx,my]=FISH.mouth;
  g.strokeStyle='#20242c';g.lineWidth=1;g.beginPath();FISH.bulbs.forEach(([x,y],i)=>i?g.lineTo(x+.5,y+.5):g.moveTo(x+.5,y+.5));g.stroke();
  FISH.bulbs.forEach(([x,y],i)=>{const lit=on&&(!sing||q>i*8)&&((t>>4)+i)%3!==0,c=['#ff7060','#ffd850','#70e0a0','#70b8ff'][i%4];if(lit){g.globalAlpha=.3;g.fillStyle=c;g.beginPath();g.arc(x+.5,y+.5,5,0,7);g.fill();g.globalAlpha=1;}px(g,x-1,y,3,2,'#20242c');px(g,x-1,y-1,3,2,lit?c:mixHex(c,'#3a4654',.6));px(g,x-1,y-1,1,1,lit?'#ffffff':'#8a96a0');});
  if(on){const[ex,ey]=FISH.eye;g.globalAlpha=.4+.2*Math.sin(t*.1);g.fillStyle='#fff080';g.beginPath();g.arc(ex,ey,5,0,7);g.fill();g.globalAlpha=1;px(g,ex-1,ey-1,3,3,'#20242c');px(g,ex-1,ey-1,1,1,'#ffffff');}
  if(open){g.fillStyle='#20242c';g.beginPath();g.ellipse(mx,my,4.6,3.6,0,0,7);g.fill();g.fillStyle='#b03848';g.beginPath();g.ellipse(mx,my,3.4,2.5,0,0,7);g.fill();px(g,mx-2,my+1,4,1,'#f08890');}
  // bubbles, and notes while it sings
  if(on)for(let i=0;i<(sing?7:3);i++){const n=sing?70:120,k=((t+i*(n/(sing?7:3)))%n)/n,x=mx-5-k*12+Math.sin(k*10+i*2)*3,y=my-3-k*36,r=1.2+(i%3)*.8;if(k>.93){px(g,x-3,y,1,1,'#e8fbff');px(g,x+3,y,1,1,'#e8fbff');px(g,x,y-3,1,1,'#e8fbff');continue;}g.strokeStyle='#d8f4ff';g.lineWidth=1;g.beginPath();g.arc(x,y,r+1,0,7);g.stroke();px(g,x-r*.5,y-r*.5,1,1,'#ffffff');}
  if(sing&&t%22===0&&World.parts.length<60)World.parts.push({k:'note',x:mx-6,y:my-6,vx:-.35,vy:-.6,t:0,life:50});};
const switchTalk=async s=>{const on=flag('fi_sw');
  const i=await s.choose(null,on?'The switch from before. It is *on*.':foundIt('fi_switch')?'The switch from before. It is *off*.':['A light switch with *tape* over it.','Somebody wrote on the tape: WHAT DOES THIS DO?'],[on?'Turn it off':'Turn it on','Leave it alone'],{cancel:1});if(i===1)return;
  s.sfx('lever');setFlag('fi_sw',on?0:1);s.refresh();await s.wait(24);if(!on){s.sfx('rumble',{v:.5,r:.7});s.shake(1.5,24);for(let x=2;x<11;x+=2)World.burst(x*TS+8,2*TS,'dust',2,{c:'#d8ccb0'});await s.wait(30);}
  if(on)await s.read('*Click.* Up on the roof, it goes quiet.');else{setFlag('fi_swn',1);await s.read(foundIt('fi_switch')?'*Click.* Up on the roof, somebody clears their throat.':['*Click.* The light in here stays the same.','But something very heavy just moved. *Up on the roof.*']);}};
extendMap('lily_tackle',{objects:[0,1].map(on=>[null,11,1,{id:'fi_switch'+on,if:on?'fi_sw':'!fi_sw',art:SWITCH[on],solid:true,oy:-4,label:'Look',talk:switchTalk}])});
extendMap('lilyport',{objects:[[null,34,17,{id:'fi_fish',art:findArt('fi_none2',2,2,()=>{}),solid:true,usable:false,over:fishOver}]],
  enter:{if:()=>flag('fi_swn')&&flag('fi_sw')&&Math.abs(World.player.x-36)<5&&Math.abs(World.player.y-20)<4,run:async s=>{setFlag('fi_swn',0);await s.wait(20);FISH.sing=Main.frame;s.sfx('fi_fish');if(foundIt('fi_switch'))return;
    s.face('player','up');await s.emote('player','?',30);await s.pan(36,14,50);await s.wait(330);await s.read(['The big fish on the roof is *singing*. It only knows one song.','Nobody in town looks up. So this has happened before.']);await s.camBack(30);await s.found('fi_switch');}}});
defFind('fi_switch',{map:'lily_tackle',at:[11,2],name:'WHAT DOES THIS DO?',pic:()=>SWITCH[0](),note:'You found a light switch in the tackle shop. It makes the fish on the roof sing.',
  tryIt:async()=>{World.place(World.player,11,2);World.player.dir='up';Test.picks=[0];World.interact();await Test.settle();Script.run(s=>s.warp('lilyport',36,20,'down'));await Test.settle();await Test.settle();}});

// ═════════════ 6. THE BIGGEST RABBIT IN THE WORLD ═════════════
const STOOL=findArt('fi_stool',22,20,p=>{const w=ramp('#a86c40');p.ell(11,17,9,2.4,SH);for(const x of[4,16])p.rect(x,11,2,6,w[1]);p.ball(11,9,9,4.4,w);p.ell(11,8,7.6,3.2,w[3]);const f='#f4ead0';p.ell(8,7.6,1.5,2,f);p.ell(14,7.6,1.5,2,f);p.rect(7,5,1,1,f);p.rect(9,5,1,1,f);p.rect(13,5,1,1,f);p.rect(15,5,1,1,f);p.outline();});
const HOWTO=findArt('fi_howto',16,14,p=>{p.poly([[1,3],[13,1],[15,11],[3,13]],'#fffdf4');const c='#4a5070';p.ell(8,8,2.6,2,c);p.line(7,7,6,3,c);p.line(9,7,10,3,c);p.line(11,8,13,10,c);p.outline();});
const FLATC=c=>[c,c,c,c,c],HAND='#262a58',H5=FLATC(HAND);
/** Shadow animals, made of two hands. Six of them, two pictures each. */
const SHADES=[
  ['A rabbit',(p,f)=>{p.limb([[150,130],[84,80]],12,11,H5);p.ell(68,68,22,17,HAND);p.ell(47,71,11,8,HAND);p.limb([[62,58],[54,18]],7.5,5,H5);if(f)p.limb([[76,58],[84,32],[102,30]],7.5,4.6,H5);else p.limb([[76,58],[86,17]],7.5,5,H5);p.limb([[56,82],[f?36:40,94]],5.4,4,H5);p.ell(59,63,3,3,null);p.line(70,54,72,46,null);}],
  ['A dog',(p,f)=>{p.limb([[156,132],[88,70]],14,14,H5);p.ell(78,58,22,17,HAND);p.limb([[68,52],[26,f?46:50]],10,7,H5);if(f)p.limb([[72,68],[36,84]],7.5,5,H5);else p.limb([[72,66],[34,65]],7,5,H5);p.limb([[80,44],[74,20]],6.6,4,H5);p.limb([[92,46],[98,26]],6,4,H5);p.ell(66,47,2.8,2.8,null);}],
  ['A bird',(p,f)=>{p.ell(65,64,9,12,HAND);p.limb([[62,56],[60,40]],6,5,H5);p.limb([[69,56],[71,42]],6,4.6,H5);for(const s of[-1,1]){const b=[65+s*30,f?70:50];p.limb([[65,64],b],11,10,H5);(f?[[58,78],[52,90],[42,98],[30,100]]:[[56,22],[60,33],[61,45],[56,58]]).forEach(([x,y])=>p.limb([b,[65+s*x,y]],5.4,3.2,H5));}}],
  ['A snail',(p,f)=>{p.ell(78,54,28,26,HAND);for(let i=0;i<56;i++){const a=i*.2,r=3+i*.33;p.rect(Math.round(78+Math.cos(a)*r),Math.round(54+Math.sin(a)*r*.95),1,1,null);}p.limb([[156,102],[84,90],[32,90]],10,8,H5);p.limb([[34,90],[22,72]],8,6.5,H5);p.limb([[21,72],[f?14:8,f?56:46]],3.8,2.6,H5);p.limb([[24,72],[f?28:32,f?56:46]],3.8,2.6,H5);}],
  ['A spider',(p,f)=>{p.ell(65,56,17,14,HAND);p.ell(65,74,9,8,HAND);for(const s of[-1,1])for(let i=0;i<4;i++){const k=(f?1:-1)*(i%2?5:-5);p.limb([[65+s*12,54+i*4],[65+s*(36+i*2),24+i*15+k],[65+s*(56-i*4),46+i*17-k]],5.4,3,H5);}p.ell(61,75,1.8,1.8,null);p.ell(69,75,1.8,1.8,null);}],
  ['Just wave',(p,f)=>{const k=f?9:-9;p.limb([[65,130],[65,88]],13,14,H5);p.ell(65+k*.2,74,19,19,HAND);[[-15,30],[-5,20],[6,21],[16,31]].forEach(([x,y],i)=>p.limb([[65+x*.9+k*.3,64],[65+x*1.35+k,y]],5.6,4.4,H5));p.limb([[78+k*.2,82],[100+k*.6,62]],6.4,4.8,H5);}],
].map(([n,fn],i)=>({n,art:frames(2,150,126,(p,f)=>fn(p,f))}));
const NW=[];   // lit windows of the town: x, y
const NIGHT=findArt('fi_nightsky',240,216,p=>{const sky=['#10163a','#161e48','#1e2a58','#283868','#344878'];
  for(let y=0;y<170;y++)for(let x=0;x<240;x++){const v=y/170*4.6,i=Math.min(4,Math.floor(v+(((x+y*2)%4)/4-.4)*.5));p.set(x,y,sky[Math.max(0,i)]);}
  for(let i=0;i<70;i++){const x=hash2(i,1)*240|0,y=hash2(i,2)*120|0;p.set(x,y,hash2(i,3)<.3?'#fff8d8':'#8a9cd0');}
  // the clouds the light falls on
  const c=ramp('#5a6a9c');for(const[x,y,a,b]of[[30,96,34,20],[208,98,34,22],[60,60,30,20],[182,56,32,22],[120,40,42,24],[86,92,36,26],[156,92,38,26],[120,70,46,34],[14,112,24,12],[226,116,22,12],[120,112,60,14]])p.ball(x,y,a,b,c,{dither:.7,spec:false});
  // the town
  const t='#141a34',t2='#1c2444';let x=-6,i=0;while(x<244){const w=20+hash2(i,7)*16|0,h=16+hash2(i,8)*20|0,y=166-h;p.rect(x,y,w,h+4,i%2?t:t2);p.poly([[x-2,y+1],[x+w/2,y-11-hash2(i,9)*6],[x+w+2,y+1]],i%2?t2:t);for(let k=0;k<2;k++)if(w>22||!k)NW.push([x+4+k*11,y+6+hash2(i,k,4)*5|0]);x+=w+3;i++;}
  const wa=ramp('#2a4a7c');p.rect(0,168,240,48,wa[1]);for(let k=0;k<90;k++){const x=hash2(k,20)*240|0,y=170+hash2(k,21)*15|0;p.rect(x,y,3+hash2(k,22)*7|0,1,k%3?wa[2]:wa[0]);}
  const w=ramp('#6a4a48');p.rect(0,186,240,30,w[1]);p.rect(0,185,240,1,w[0]);for(let x=0;x<240;x+=9){p.rect(x,186,8,30,(x/9|0)%3?w[2]:w[1]);p.rect(x+8,186,1,30,w[0]);}p.rect(0,186,240,1,w[3]);});
const CROWD=[['woman3',26],['man2',54],['kid2',78],['old1',104],['dog',136],['kid4',158],['man5',186],['woman1',214]];
Scenes.register('fi_shade',{
  enter(){this.i=0;this.act=0;this.what=-1;this.in=0;this.seen=new Set();this.k=0;},
  pickOne(d){this.i=(this.i+d+6)%6;this.in=0;Sfx('tick');},
  go(){if(this.what>=0)return;this.what=this.i;this.k=0;this.seen.add(this.i);Sfx(['hop','honk','gust','squeak','rustle','pop'][this.i],{r:[1,.7,1,.5,.6,.8][this.i]});},
  len(){return[90,120,150,150,330,170][this.what];},
  update(){this.in=Math.min(1,this.in+.09);if(Test.fast){if(this.t>3)Scenes.pop(9);return;}
    if(this.what>=0){const k=++this.k,w=this.what;if(w===0&&k%22===1&&k<70)Sfx('hop');if(w===1&&(k===50||k===70))Sfx('honk',{r:1.5,v:.7});if(w===2&&k===30)Sfx('rustle');if(w===4){if(k===16)Sfx('crowd',{r:1.4});if(k>24&&k<120&&k%9===0)Sfx('click',{r:.8});if(k>240&&k%14===0&&k<300)Sfx('click',{r:1.2});}if(w===5&&k===30)Sfx('applause');if(k>this.len())this.what=-1;}
    if(Input.pressed('b')){Scenes.pop(this.seen.size);return;}
    if(this.what<0){if(Input.repeat('left'))this.pickOne(-1);if(Input.repeat('right'))this.pickOne(1);}
    if(Input.pressed('a'))this.go();const q=Input.tap;if(q&&q.y<GH-30){Input.tap=null;if(q.x<100&&this.what<0)this.pickOne(-1);else if(q.x>GW-100&&this.what<0)this.pickOne(1);else this.go();}},
  draw(){const t=this.t,w=this.what,k=this.k;X.save();X.scale(2,2);X.drawImage(NIGHT(),0,0);
    // windows: they go dark when something scary comes by
    NW.forEach(([x,y],i)=>{let on=true;if(w===4)on=!(k>24+i*5&&k<240+i*3);if(w===5)on=(k>>4)%2===0||k>120;if(!on)return;px(X,x,y,5,6,'#f8c860');px(X,x+2,y,1,6,'#6a4a30');px(X,x,y+3,5,1,'#6a4a30');X.globalAlpha=.25;px(X,x-1,171+(y%6),6,1,'#f8d880');px(X,x,175+(y%8),4,1,'#f8d880');X.globalAlpha=1;});
    // the light on the clouds
    const cx=120,cy=70,fl=Math.sin(t*.07)*.03;for(const[r,a]of[[74,.12],[69,.2],[65,.62+fl]]){X.globalAlpha=a;X.fillStyle='#ffeeb0';X.beginPath();X.ellipse(cx,cy,r*1.16,r*.98,0,0,7);X.fill();}X.globalAlpha=1;
    X.save();X.beginPath();X.ellipse(cx,cy,66*1.16,65*.98,0,0,7);X.clip();const mv=w>=0&&k<this.len()-20,f=mv?(k>>(w===3?5:w===4?2:3))&1:0,d=ease.out(this.in),jump=w===0&&mv?-Math.abs(Math.sin(k*.14))*12:0,slide=w===3&&mv?-k*.12:w===2&&mv?Math.sin(k*.04)*14:0;X.globalAlpha=.9;put(X,SHADES[this.i].art(f),cx-65+slide,cy-56+(1-d)*110+jump);X.restore();
    // ducks, off to join the big one
    if(w===2&&k>24)for(let i=0;i<7;i++){const u=k-24-i*5;if(u<0)continue;const x=20+i*26+u*.9,y=182-u*1.35-Math.sin(u*.06+i)*3,q=(u>>2)&1;px(X,x-3,y-(q?2:0),3,1,'#f4f0e8');px(X,x+1,y-(q?2:0),3,1,'#f4f0e8');px(X,x-1,y,3,2,'#ffffff');px(X,x+2,y,2,1,'#f0a030');}
    // everybody on the pier
    CROWD.forEach(([s,x0],i)=>{let x=x0,y=200,dir='up',fr=0;if(w===0&&k>14+i*2&&k<86)y-=Math.abs(Math.sin((k-i*2)*.14))*9;if(w===1&&s==='dog'&&k>46&&k<84)y-=Math.abs(Math.sin(k*.3))*5;
      if(w===4){const o=x0<120?-1:1,u=k<250?clamp((k-14-i)/60,0,1):1-clamp((k-262-i*3)/50,0,1);x+=o*u*150;if(u>0&&u<1){dir=(k<250)===(o<0)?'left':'right';fr=(k>>2)%4;}}
      if(w===5&&k>22&&k<150){dir='down';y-=Math.abs(Math.sin((k+i*7)*.16))*4;}Chars.draw(X,s,x,y,dir,fr,{t:t+i*30,ent:{}});});
    X.restore();
    if(w===1&&k<46)TO('WOOF!',340,96,34,'#ffffff','center');if(w===1&&k>=48&&k<96)TO('Woof!',272,322,24,'#ffffff','center');if(w===3&&k>50)TO('...',(CROWD[Math.floor(k/50)*2%8][1])*2,326,28,'#ffffff','center');
    if(w===4&&k>14&&k<50)TO('AAAH!',240,316,34,'#ffd8d0','center');if(w===5&&k>26)for(let i=0;i<8;i++){const u=((k-26+i*13)%60)/60;TO('♥',CROWD[i][1]*2+Math.sin(u*6)*6,326-u*50,20,'rgba(255,140,170,'+(1-u)+')','center');}
    if(w<0){TO('<',26,150+Math.sin(t*.1)*2,40,'#fff8d0','center');TO('>',GW-26,150+Math.sin(t*.1)*2,40,'#fff8d0','center');TO(SHADES[this.i].n,GW/2,302,26,'#fff8d0','center');}
    UI.footer([['a',this.i===5?'Wave':'Move it'],['b','Stop']]);}});
extendMap('lily_light',{objects:[[null,8,8,{id:'fi_shadow',art:STOOL,flat:true,solid:false,label:'Look',over(g,x,y){put(g,HOWTO(),x+12,y+4);},talk:async s=>{
  if(lilySky()==='day'){await s.read(['A small stool, with two feet painted on it, right in front of the big light.','It is too *bright* outside for this. Come back in the *evening*.']);return;}
  const i=await s.choose(null,foundIt('fi_shadow')?'The stool in front of the big light. Your *hands* are ready.':['A small *stool*, right in front of the big light. Two feet are painted on it.','Next to it is a drawing: how to make a rabbit with your hands.'],['Step up','Not now'],{cancel:1});if(i===1)return;
  s.sfx('hop');await s.fadeOut(12);const p=s.scene('fi_shade',{});await s.fadeIn(12);const n=await p;s.refresh();
  if(!foundIt('fi_shadow')){if(n<2){await s.read('You step down. You can make *more animals* than that.');return;}await s.read(['Down in town, everybody is still *looking up* at the clouds.','Somebody shouts: "Do the *rabbit* again!"']);await s.found('fi_shadow');}}}]]});
defFind('fi_shadow',{map:'lily_light',at:[8,8],name:'A RABBIT AS BIG AS A HILL',pic:()=>SHADES[0].art(0),note:'You made animals out of shadows, with your hands in front of the big light. The whole town saw them on the clouds.'});

// ═════════════ 7. A TALE OF A HAT ═════════════
// Three spots: a poster in Lilyport, a hat by the pond, a man at the inn. In any order.
defChar('fi_leo',{skin:'#e8b890',hair:'#8a8078',hairStyle:'side',beard:'stache',beardC:'#8a8078',top:'vest',topC:'#5a7a68',innerC:'#f0e8d8',sleeveC:'#f0e8d8',bottomC:'#5a4a40',shoes:'#4a3428',build:'round',age:1,eyeC:'#5a4a3a',backdrop:['#c8b088','plain']});
CAST.fi_leo={name:'LEOPOLD',sprite:'fi_leo',v:.7};
// what he wears on his head is a lampshade
const shade=(p,x0,y0,w0,w1,h,fr)=>{const c=ramp('#f4c050');for(let j=0;j<h;j++){const hw=(w0+(w1-w0)*Math.pow(j/h,.8))/2;for(let x=Math.round(x0-hw);x<=Math.round(x0+hw);x++){const u=(x-x0)/hw,n=u<-.72?2:u<-.1?4:u<.45?3:u<.8?2:1;p.set(x,y0+j,c[n]);}}const a=Math.round(x0-w0/2),b=Math.round(x0-w1/2);p.rect(a,y0,Math.round(w0)+1,Math.max(1,h>>4),'#c06830');p.rect(b,y0+h-Math.max(1,h>>3),Math.round(w1)+1,Math.max(1,h>>3),'#c06830');for(let x=b;x<=b+w1;x+=fr)p.rect(x,y0+h,Math.max(1,fr>>1),Math.max(1,h>>3),'#e8a040');};
const SHADE_S=findArt('fi_shade_s',22,17,p=>{shade(p,10.5,2,7,17,10,2);p.rect(10,0,2,2,'#d0a030');p.outline();p.line(17,13,17,15,'#f4e8c0');p.set(17,16,'#d0a030');}),SHADE_L=findArt('fi_shade_l',76,48,p=>{shade(p,37,6,28,62,27,4);p.rect(35,2,5,4,'#d0a030');p.outline();p.line(61,37,61,43,'#f4e8c0');p.ell(61,45,1.6,1.6,'#d0a030');});
{const draw=Chars.draw,face=Chars.portrait;Chars.draw=function(g,id,x,y,...o){draw.call(this,g,id,x,y,...o);if(id==='fi_leo')put(g,SHADE_S(),x-11,y-27);};
  Chars.portrait=function(id,o){const c=face.call(this,id,o);if(id!=='fi_leo')return c;const k=makeCanvas(c.width,c.height),g=k.getContext('2d');g.drawImage(c,0,0);g.drawImage(SHADE_L(),0,-2);return k;};}
const hatBees=(p,x,y)=>{p.ell(x,y,2.4,2,'#f8c830');p.rect(x,y-2,1,4,'#2a2430');p.set(x-1,y-2,'#e8f4ff');p.set(x+1,y-3,'#e8f4ff');};
const POSTER=[0,1].map(f=>findArt('fi_poster'+f,20,38,p=>{const w=ramp('#8a5c3c');p.ell(10,36,6,1.8,'#10304a88');p.rect(8,4,4,32,w[2]);p.rect(8,4,1,32,w[3]);p.rect(11,4,1,32,w[1]);p.rect(7,3,6,2,w[3]);p.rect(8,31,4,5,w[0]);
  p.poly([[2,7],[18,6],[18,24],[3,25]],f?'#fffbe8':'#f8eed0');p.rect(4,9,12,2,f?'#4a9a5a':'#c84040');const h=ramp('#9a6a40');if(f){p.poly([[5,16],[15,16],[13,21],[7,21]],h[2]);hatBees(p,8,14);hatBees(p,13,14);}else{p.ball(10,16,4,3.6,h);p.rect(4,18,13,2,h[2]);p.rect(6,16,8,1,'#5a3a28');}p.rect(5,22,10,1,'#a89878');p.set(10,7,'#e04848');p.outline();}));
const BIGPOST=[0,1].map(f=>findArt('fi_bigpost'+f,96,110,p=>{const h=ramp('#9a6a40');p.poly([[3,4],[92,2],[94,106],[5,108]],f?'#fffbe8':'#f8eed0');p.poly([[84,107],[94,97],[94,106]],'#d8caa0');p.ell(48,7,2.4,2.4,'#e04848');p.set(47,6,'#ffb0a0');
  if(f){p.ball(48,66,22,14,h,{dither:.4});p.rect(20,46,56,8,null);p.rect(20,46,56,7,'#fffbe8');p.ell(48,55,29,5,h[3]);p.ell(48,55,22,3.4,h[0]);for(const[x,y]of[[30,40],[62,36],[48,47],[72,48]]){p.ball(x,y,5,4,ramp('#f8c830'));p.rect(x-1,y-4,2,8,'#2a2430');p.rect(x+3,y-3,1,6,'#2a2430');p.ell(x-2,y-6,2.6,2.6,'#dcecf8');p.ell(x+2,y-6.4,2.6,2.6,'#dcecf8');}}
  else{p.ell(48,65,31,6,h[1]);p.ball(48,54,20,16,h,{dither:.5});p.ell(48,65,31,5,h[3]);p.ell(48,63,20,4,h[2]);p.rect(28,55,41,6,'#5a3a28');p.poly([[62,46],[72,30],[68,50]],'#d84848');p.line(64,48,71,33,'#f08880');}
  const t='#8a7a5c';for(const[y,w]of[[82,60],[89,68],[96,44]])for(let x=0;x<w;x++)if((x*5+y)%8>1)p.rect(48-w/2+x,y,1,2,t);p.outline();}));
const posterTalk=async s=>{const f=foundIt('fi_hat')?1:0;if(!f)setFlag('fi_hp1',1);s.sfx('paper');await show(s,g=>{bigPic(BIGPOST[f](),2,150)(g);if(g>10){H(f?'FOUND':'LOST',GW/2,82,30,f?'#3a8a4c':'#c03838','center');}},()=>s.read(f?['FOUND: *MY HAT*. It has bees in it now.','It is their house. Please *knock*. Thank you. LEOPOLD']:['LOST: *MY HAT*. Brown. Warm. A good listener.','I had it at the pond. If you find it, tell LEOPOLD at the *inn*.']));};
extendMap('lilyport',{objects:[0,1].map(f=>[null,15,44,{id:'fi_poster'+f,if:()=>!!foundIt('fi_hat')===!!f,art:POSTER[f],solid:true,label:'Read',talk:posterTalk}])});
// the hat
const HATNEST=[0,1].map(f=>findArt('fi_hatnest'+f,26,24,p=>{const h=ramp('#9a6a40');p.ell(13,20,10,2.6,SH);p.ball(13,14.5,8,6.4,h,{dither:.4});p.rect(3,5,20,4,null);p.ell(13,10,11,3,h[3]);p.ell(13,10,8,2,h[0]);p.line(5,15,21,15,'#5a3a28',2);p.poly([[19,14],[24,7],[22,15]],'#d84848');p.ell(11,9.6,2,1.4,'#f8c830');p.set(11,9,'#2a2430');
  if(f){p.rect(2,12,1,8,'#8a5c3c');p.rect(0,11,7,5,'#f8eed0');p.rect(1,13,5,1,'#5a4a3a');}p.outline();}));
const BUZZ={t:-999};
const nestOver=(g,wx,wy,t)=>{const q=Main.frame-BUZZ.t,out=q>=0&&q<170,n=out?26:4;for(let i=0;i<n;i++){const a=t*(.05+(i%5)*.011)+i*2.3,k=out?Math.min(1,q/24)*(q>130?(170-q)/40:1):1,r=out?6+(i%6)*7*k:5+i*2.4,x=wx+8+Math.cos(a)*r,y=wy+(out?-4:1)+Math.sin(a*1.3+i)*r*.55-(out?k*8:3);px(g,x-1,y,3,2,'#f8c830');px(g,x,y,1,2,'#2a2430');if((t+i)&2)px(g,x-1,y-1,2,1,'#f0f8ff');else px(g,x,y-2,1,2,'#f0f8ff');}};
extendMap('murkypond',{objects:[0,1].map(f=>[null,24,7,{id:'fi_hatnest'+f,if:()=>!!foundIt('fi_hat')===!!f,art:HATNEST[f],over:nestOver,solid:true,label:'Look',talk:async s=>{
  if(f){await s.read('There is a tiny sign now. It says: *PLEASE KNOCK*.');const i=await s.choose(null,'Knock?',['Knock','Tiptoe away'],{cancel:1});if(i===0){s.sfx('knock',{r:1.5});await s.wait(40);s.sfx('buzz',{v:.5});await s.read('Bzz. That was a *friendly* one.');}return;}
  setFlag('fi_hp2',1);await s.read(['A brown *hat*, upside down in the grass. It is full of *bumblebees*.','One of them looks up at you, like you forgot to knock.']);
  const i=await s.choose(null,'Pick up the hat?',['Pick it up','Leave it'],{cancel:1});if(i===1)return;
  s.sfx('swarm');BUZZ.t=Main.frame;await s.wait(90);await s.emote('player','!',30);await s.wait(40);await s.read('You put it back. *Very* gently. They go inside again.');}}])});
// and the man
const leoTalk=async s=>{const L='fi_leo';if(foundIt('fi_hat')){await s.say(L,pick(["I went to visit them. I knocked. They let me look inside. It's *much* neater in there than when it was mine.",'Last night somebody turned me *off*, to save power. I don\'t mind. It\'s a good lamp.','I sent them a card. They *ate* it.']));return;}
  if(!flag('fi_hp2')){await s.say(L,flag('fi_leo1')?'No news of my *hat*? Okay. I\'ll be here, next to the good chair.':['I lost my *hat*. It blew off, over at the pond.',"This? This isn't my hat. This is a *lamp*."]);setFlag('fi_leo1',1);return;}
  await s.say(L,flag('fi_leo1')||flag('fi_hp1')?'You have a face like somebody who *found a hat*.':['I lost my hat, over at the pond. A brown one. This is just a *lamp*.','Wait. You have a face like somebody who *found* it.']);
  const i=await s.choose(L,'Is my hat *okay?*',["It's full of bees",'I didn\'t find it'],{cancel:1});if(i===1){await s.say(L,'Ah. My mistake. You just have *that kind* of face.');return;}
  await s.emote(L,'!',40);await s.say(L,'*Bees?* In my hat?');await s.wait(50);const k=await s.choose(L,'...Do they look happy?',['Very happy','They look busy'],{cancel:0});
  await s.say(L,[k?'Busy is how a bee looks *when* it is happy.':'Good. That is good. It was always a happy hat.',"Then it's *their* hat. I couldn't just throw somebody out of a hat.",'Here, take my *honey*. I was going to put it on toast. Now it would feel like stealing from the neighbors.']);
  await s.give('honey',1);await s.found('fi_hat');s.refresh();};
extendMap('lily_inn',{npcs:[{id:'fi_leo',x:13,y:4,dir:'right',noturn:false,if:()=>!flag('c2_night')&&G.quest!=='c2_inn',talk:leoTalk}]});
defFind('fi_hat',{map:'lily_inn',at:[13,5],name:'THE HAPPY HAT',pic:HATNEST[0],note:'You found Leopold\'s lost hat at the pond. Bumblebees live in it now. He let them keep it.',
  tryIt:async()=>{Script.run(s=>s.warp('lilyport',15,43,'down'));await Test.settle();World.player.dir='down';World.interact();await Test.settle();Script.run(s=>s.warp('murkypond',24,8,'up'));await Test.settle();World.player.dir='up';Test.picks=[0];World.interact();await Test.settle();Script.run(s=>s.warp('lily_inn',13,5,'up'));await Test.settle();World.player.dir='up';Test.picks=[0,0];World.interact();await Test.settle();}});

// ═════════════ 8. THE BUCKET WITH A WINDOW ═════════════
const BUCKET=findArt('fi_bucket',22,24,p=>{const c=ramp('#8a9cb4');p.ell(11,21,9,2.2,SH);p.poly([[3,8],[19,8],[16,21],[6,21]],c[2]);p.poly([[3,8],[7,8],[8,21],[6,21]],c[3]);p.poly([[16,8],[19,8],[16,21],[14,21]],c[1]);p.line(4,13,18,13,c[1]);p.ell(11,8,8,3,c[4]);p.ell(11,8,6.6,2.2,'#3a78a0');p.ell(10,7.6,3.4,1,'#8ad8e8');p.path([[3,8],[5,1],[17,1],[19,8]],c[1]);p.rect(8,0,6,2,'#a86c40');p.outline();});
const PW=650,PH=156;
/** What you see through the glass: the bottom of the harbor */
const DEEP=findArt('fi_deep',PW,PH,p=>{const w=['#2f8a9c','#287c94','#226c88','#1c5c7a','#184e6c'];for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const v=y/PH*4.4+Math.sin(x*.03)*.2,i=clamp(Math.floor(v+((x+y*3)%4)/4-.4),0,4);p.set(x,y,w[i]);}
  const g=ramp('#b89c70');for(let x=0;x<PW;x++){const h=116+Math.sin(x*.045)*4+Math.sin(x*.013)*4;for(let y=Math.round(h);y<PH;y++){const n=hash2(x>>1,y>>1,3);p.set(x,y,y-h<1.5?g[3]:n<.1?g[1]:n>.9?g[4]:y-h>20&&(x+y)%2?g[1]:g[2]);}}
  for(let i=0;i<46;i++){const x=hash2(i,31)*PW,y=124+hash2(i,32)*26,r=2+hash2(i,33)*4;p.ball(x,y,r*1.3,r*.8,ramp(['#8a8c9c','#9a8468','#6a8478'][i%3]));}
  for(const x of[14,300,588]){const c=ramp('#6a5040');p.rect(x-9,0,18,128,c[2]);p.rect(x-9,0,4,128,c[3]);p.rect(x+5,0,4,128,c[1]);for(let y=6;y<124;y+=11)p.line(x-6,y,x+3,y+4,c[1]);p.ball(x-4,100,5,4,ramp('#5a9a5c'));p.ball(x+5,84,4,3,ramp('#5a9a5c'));p.ball(x+1,118,8,5,ramp('#5a9a5c'));}});
const weed=(g,x,y,h,t,c)=>{for(let j=0;j<h;j+=3){const o=Math.sin(t*.03+j*.09+x)*j*.09;px(g,x+o,y-j,3,4,c);if(j%9===6)px(g,x+o+(j%18<9?3:-4),y-j,4,2,c);}};
const TEACUP=findArt('fi_teacup',66,44,p=>{const c=ramp('#f0ece4');p.ell(30,40,28,3.4,'#12384a66');p.poly([[6,8],[54,8],[46,34],[40,40],[20,40],[14,34]],c[3]);p.poly([[40,8],[54,8],[46,34],[40,40],[34,40]],c[2]);p.ring(56,18,8,8,c[2],3);p.ell(30,8,24,5,c[4]);p.ell(30,8,21,3.6,'#1c5c7a');for(const[x,y]of[[16,22],[29,26],[42,22]]){p.ell(x,y,3.4,3,'#5890d0');p.set(x,y,'#f8d848');}p.line(9,14,51,14,'#5890d0');p.line(48,8,44,15,'#8a8c9c');p.outline();});
const BUTTONS=findArt('fi_buttons',56,26,p=>{for(let i=0;i<7;i++){const c=ramp(['#e06068','#58a8d8','#f0c048','#7ab860','#c078c0','#f08848','#58b8a8'][i]);p.ball(7+i*7,13+(i%2),6.4,8.4-i*.4,c);p.set(6+i*7,12,'#2a2430');p.set(8+i*7,12,'#2a2430');p.set(6+i*7,14,'#2a2430');p.set(8+i*7,14,'#2a2430');}p.line(20,4,44,3,'#d8c070',2);p.ring(18,4,3.4,3.4,'#d8c070',1.6);p.rect(40,4,2,4,'#d8c070');p.rect(44,4,2,3,'#d8c070');p.outline();});
const COINS=findArt('fi_coins',30,14,p=>{const c=ramp('#f0c040');for(const[x,y]of[[8,10],[19,10],[13,7],[24,8],[5,7]]){p.ball(x,y,4.6,2.8,c);p.set(x-1,y-1,'#ffffff');}p.outline();});
const LEAF=frames(2,70,40,(p,f)=>{const c=ramp('#8a6a3c');p.poly([[2,22],[14,8],[34,3],[54,9],[68,20],[54,32],[32,37],[13,33]],c[2]);p.poly([[2,22],[14,8],[34,3],[54,9],[68,20]],c[3]);p.line(2,22,68,20,c[1]);for(const x of[14,24,34,44,54]){p.line(x,21,x+6,10,c[1]);p.line(x,22,x+6,32,c[1]);}if(f){for(const y of[17,25]){p.ell(9,y,2.6,2.6,'#fff8d8');p.rect(8,y-1,2,2,'#20242c');}}p.outline();});
const FISHY=frames(2,92,60,(p,f)=>{const c=ramp('#e08848');p.poly([[66,30],[88,12],[84,30],[89,50]],c[2]);p.poly([[34,14],[50,2],[60,16]],c[2]);p.ball(40,31,33,20,c,{dither:.5});p.ell(34,39,24,9,'#f8dcb0');p.poly([[42,34],[58,30],[58,44]],c[1]);p.path([[26,18],[23,30],[27,44]],c[1]);for(const[x,y]of[[40,20],[50,24],[46,30],[58,28],[54,20]])p.path([[x,y-2],[x-2,y],[x,y+2]],c[1]);
  for(const x of[13,27])p.ell(x,18,7,7,'#fffbe8');p.ring(13,18,7,7,c[0]);p.ring(27,18,7,7,c[0]);if(f){p.line(8,18,18,18,c[0]);p.line(22,18,32,18,c[0]);}else{p.ell(13,14.6,3,3,'#20242c');p.ell(27,14.6,3,3,'#20242c');p.set(12,13,'#fff');p.set(26,13,'#fff');}p.ell(12,36,5,2.6,'#7a3828');p.ell(12,35.4,3.4,1.4,'#f8b0a0');p.outline();});
const RIM=findArt('fi_rim',240,216,p=>{const w=ramp('#7a4e38'),c=ramp('#8a9cb4');for(let y=0;y<216;y++)for(let x=0;x<240;x++){const b=x/30|0,n=hash2(b,y>>3,8);p.set(x,y,x%30===0?w[0]:n<.12&&y%8>3?w[1]:w[2]);}
  for(let y=0;y<216;y++)for(let x=0;x<240;x++){const d=Math.hypot(x-120,y-82);if(d<76)p.set(x,y,null);else if(d<92){const a=Math.atan2(y-82,x-120),l=Math.cos(a+2.3),k=clamp(Math.round(2+l*1.8),0,4);p.set(x,y,d<77.4?c[0]:d>90.6?'#20242c':d>87?c[Math.min(4,k+1)]:d<80?c[Math.max(0,k-1)]:c[k]);}else if(d<98)p.set(x,y,w[0]);}
  for(let i=0;i<12;i++){const a=i/12*TAU;p.ell(120+Math.cos(a)*84,82+Math.sin(a)*84,1.6,1.6,c[4]);}});
const THINGS=[
  {x:88,n:'A small house',say:['A *caddisfly larva*. It builds its house out of anything it can find.','This one found seven *buttons* and a key.']},
  {x:190,n:'A teacup',say:['A *diving beetle* lives in the teacup. It brings its own air, in a bubble.','You wonder who dropped the tea.']},
  {x:258,n:'Something shiny',coin:1},
  {x:372,n:'A strong swimmer',say:['A *backswimmer*. It swims on its back, all its life.','It must think that *you* are upside down.']},
  {x:458,n:'A dead leaf',say:['An old brown leaf. Nothing special.','...The leaf is *looking* at you. It is a giant water bug.']},
  {x:540,n:'A fish',say:['A fish looks up at you. It has been looking at you *the whole time*.','To the fish, you are the one in the bucket.']}];
Scenes.register('fi_glass',{
  enter(){this.x=20+75;this.seen=new Set();this.leaf=0;this.f0=Main.frame;this.busy=false;},
  near(){const o=THINGS.find(o=>Math.abs(o.x-this.x)<26&&!(o.coin&&flag('fi_coins')));return o||null;},
  look(){const o=this.near();if(!o||this.busy)return;this.busy=true;Script.run(async s=>{if(o.coin){const i=await s.choose(null,'Something down there is *shiny*.',['Reach in','Leave it'],{cancel:1});if(i===0){s.sfx('splash');setFlag('fi_coins',1);await s.read('Your sleeve is wet, all the way up to your shoulder.');await s.money(60);}}else{Sfx('bubble');if(o===THINGS[4]&&this.leaf)await s.read('It is still looking at you. You are *still* looking at it.');else if(o===THINGS[4]){await s.read(o.say[0]);this.leaf=1;Sfx('pop',{r:.7});await s.read(o.say[1]);}else await s.read(o.say);}this.seen.add(o.x);this.busy=false;});},
  update(){if(Test.fast){if(this.t>3)Scenes.pop(9);return;}if(this.busy)return;if(Input.pressed('b')){Scenes.pop(this.seen.size);return;}
    const h=Input.hold,l=Input.held('left')||h&&h.x<150&&h.y<GH-30,r=Input.held('right')||h&&h.x>330&&h.y<GH-30;if(l||r){this.x=clamp(this.x+(r?1.7:-1.7),84,PW-82);if(this.t%26===0)Sfx('drip',{v:.3,r:.7});}
    if(Input.pressed('a')||Input.tap&&Input.tap.y<GH-30&&Input.tap.x>=150&&Input.tap.x<=330){Input.tap=null;this.look();}},
  draw(){const t=Main.frame-this.f0,o=this.near();X.save();X.scale(2,2);X.save();X.beginPath();X.arc(120,82,78,0,7);X.clip();const sx=Math.round(120-this.x),Y=6;X.translate(sx,Y);X.drawImage(DEEP(),0,0);
    X.globalAlpha=.12;X.fillStyle='#e8fff0';for(let i=0;i<9;i++){const x=i*70+Math.sin(t*.008+i)*12;X.beginPath();X.moveTo(x,0);X.lineTo(x+18,0);X.lineTo(x-14,124);X.lineTo(x-50,124);X.fill();}X.globalAlpha=1;
    for(const[x,h,c]of[[46,54,'#3a8a58'],[52,40,'#4aa060'],[136,46,'#3a8a58'],[226,66,'#4aa060'],[232,50,'#3a8a58'],[322,58,'#3a8a58'],[412,44,'#4aa060'],[418,60,'#3a8a58'],[494,50,'#3a8a58'],[584,64,'#4aa060']])weed(X,x,120,h,t,c);
    const f=(t>>4)&1,bug=(id,x,y,s=1,fl)=>{const im=BugArt.get(id,{frame:f});X.save();X.translate(Math.round(x),Math.round(y));if(fl)X.scale(-1,1);X.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);X.restore();};
    {const x=88+Math.sin(t*.01)*4;const im=BugArt.get('caddis',{frame:f});X.drawImage(im,0,0,30,im.height,Math.round(x-52),72,24,im.height*.8);put(X,BUTTONS(),x-30,95);}
    bug('diver',190,72+Math.sin(t*.03)*2,.85);put(X,TEACUP(),160,82);X.strokeStyle='#d8f8ff';X.lineWidth=1;X.beginPath();X.arc(212,64+Math.sin(t*.03)*2,8,0,7);X.stroke();px(X,208,60+Math.sin(t*.03)*2,2,2,'#ffffff');
    if(!flag('fi_coins')){put(X,COINS(),244,112);if((t>>4)%4===0){px(X,256,106,1,7,'#ffffff');px(X,253,109,7,1,'#ffffff');}}
    {const u=t*.02;bug('backswim',372+Math.sin(u)*16,62+Math.sin(u*1.7)*6,.95,Math.cos(u)>0);}
    if(this.leaf)bug('waterbug',458,96+Math.sin(t*.05),1);else put(X,LEAF(t%150<6?1:0),423,84);
    put(X,FISHY(t%170<7?1:0),498,58+Math.sin(t*.025)*3);
    for(let i=0;i<12;i++){const u=((t*.5+i*37)%150)/150,x=(i*53+20)%PW+Math.sin(u*9+i)*3;X.globalAlpha=.7;X.strokeStyle='#c8f0f8';X.beginPath();X.arc(x,120-u*120,1.5+i%3,0,7);X.stroke();}X.globalAlpha=1;
    X.restore();X.drawImage(RIM(),0,0);X.globalAlpha=.16;X.fillStyle='#ffffff';X.beginPath();X.ellipse(88,42,30,12,-.7,0,7);X.fill();X.globalAlpha=1;X.restore();
    if(!Dialog.active){if(this.x>86)TO('<',24,176+Math.sin(t*.1)*2,40,'#fff8d0','center');if(this.x<PW-84)TO('>',GW-24,176+Math.sin(t*.1)*2,40,'#fff8d0','center');if(o)TO(o===THINGS[4]&&this.leaf?'Not a leaf':o.n,GW/2,372,24,'#fff8d0','center');UI.footer(o?[['a','Look'],['b','Stop']]:[['b','Stop']]);T(Input.mode==='touch'?'Hold < or > to move':'Left, right: move',GW-12,GH-7,20,'#d8dcec','right');}}});
extendMap('lily_boats',{objects:[[null,9,8,{id:'fi_bucket',art:BUCKET,solid:false,label:'Look',talk:async s=>{
  const i=await s.choose(null,foundIt('fi_bucket')?'The bucket with the *window* in it.':'A bucket with a hole in the bottom. Somebody put *glass* in the hole.',['Look through it','Leave it'],{cancel:1});if(i===1)return;
  s.sfx('splash',{r:.8,v:.6});await s.fadeOut(12);const p=s.scene('fi_glass',{});await s.fadeIn(12);const n=await p;s.refresh();
  if(!foundIt('fi_bucket')){if(n<3){await s.read('You pull the bucket out. There was *more* down there.');return;}await s.read('Your face has a round red mark from the bucket. It was *worth it*.');await s.found('fi_bucket');}}}]]});
defFind('fi_bucket',{map:'lily_boats',at:[9,8],name:'A BUCKET WITH A WINDOW',pic:BUCKET,note:'The bucket in the boathouse has a glass bottom. You looked at the harbor through it. Everybody down there was busy, except the fish.'});

// ═════════════ 9. THE ORANGE TREE ═════════════
const parkFree=()=>!MAPS.safaripark.nocompanion&&!flag('saf_on');
const MONR=[['ddd.....ddd','dwood.doowd','.dooodoood.','..doodood..','.dowdddwod.','..dd.d.dd..'],['..dd...dd..','..dod.dod..','..dwodowd..','..doodood..','...dodod...','....ddd....'],['.....dd....','....doowd..','....doood..','....dooowd.','.....dood..','......dd...']];
const MON=frames(3,11,7,(p,f)=>p.sprite(0,0,MONR[f],{d:'#3c1e18',o:'#fc9434',w:'#fff4e0'}));
const PERCH=[];for(let i=0;i<190;i++){const L=[[32,17,19,13],[17,26,13,10],[47,26,14,10],[32,30,20,9],[25,10,9,7]][i%5],a=hash2(i,51)*TAU,r=Math.sqrt(hash2(i,52));PERCH.push([L[0]+Math.cos(a)*r*L[2],L[1]+Math.sin(a)*r*L[3],i]);}PERCH.sort((a,b)=>a[1]-b[1]);
const BARE=findArt('fi_bare',64,64,p=>{const w=ramp('#7a5238');p.ell(32,60,14,3,SH);p.limb([[32,60],[31,44],[32,34]],5,3.6,w);p.limb([[31,42],[20,30],[13,22]],2.6,1,w);p.limb([[33,40],[44,30],[52,20]],2.6,1,w);p.limb([[32,36],[30,20],[25,8]],2.4,.8,w);p.limb([[31,28],[40,14]],1.6,.7,w);p.limb([[20,30],[10,32]],1.3,.6,w);p.limb([[44,30],[55,32]],1.3,.6,w);p.limb([[26,60],[22,62]],2,1,w);p.limb([[38,60],[42,62]],2,1,w);p.outline();});
const CROWN=frames(6,64,64,(p,f)=>{const c=ramp('#d86c1c');for(const[x,y,a,b]of[[32,17,18,12],[17,26,12,9],[47,26,13,9],[32,30,19,8],[25,10,8,6]])p.ell(x,y,a,b,c[0]);
  for(const[x,y,i]of PERCH){const X=Math.round(x),Y=Math.round(y),open=hash2(i,f,60)<.3,lit=clamp((x-32)/22+(y-20)/16,-1,1),o=lit<-.35?'#ffa838':lit<.35?'#f08828':'#cc6418',h=lit<0?'#ffd070':'#f8a848',d='#3a2020';
    if(open){p.poly([[X-4,Y-2],[X,Y],[X+4,Y-2],[X+3,Y+3],[X-3,Y+3]],o);p.set(X-3,Y-1,h);p.set(X+3,Y-1,h);p.set(X-4,Y-2,'#fff4e0');p.set(X+4,Y-2,'#fff4e0');p.line(X,Y-1,X,Y+3,d);p.set(X-4,Y,d);p.set(X+4,Y,d);p.set(X-3,Y+3,d);p.set(X+3,Y+3,d);}
    else{p.poly([[X,Y-3],[X+2,Y],[X+1,Y+3],[X-1,Y+2]],o);p.line(X+2,Y,X+1,Y+3,d);p.set(X,Y-2,h);p.set(X+1,Y+1,'#fff4e0');}}p.outline();});
const TREEPIC=()=>TREEPIC.c||(TREEPIC.c=(()=>{const k=makeCanvas(64,64),g=k.getContext('2d');g.drawImage(BARE(),0,0);g.drawImage(CROWN(0),0,0);return k;})());
const FLY={t:-9999,head:-1},FLYT=430;
const treeOver=(g,wx,wy,t)=>{const q=Main.frame-FLY.t,X0=wx-24,Y0=wy-46,fly=q>=0&&q<FLYT;if(!fly)put(g,CROWN(((t/22)|0)%6),X0,Y0);
  else for(const[x,y,i]of PERCH){if(i%2)continue;const w=hash2(i,70)*40,up=ease.inOut(clamp((q-w)/70,0,1))*(1-ease.inOut(clamp((q-330-w)/70,0,1))),a=i*2.399+q*(.018+hash2(i,71)*.014)*(i%4?1:-1),R=26+hash2(i,72)*92,ox=32+Math.cos(a)*R,oy=14+Math.sin(a)*R*.62+Math.sin(q*.07+i)*6;put(g,MON(up<.02?2:[0,1,0,1,2,1][((q>>2)+i)%6]),X0+lerp(x,ox,up)-5,Y0+lerp(y,oy,up)-3);}
  if(FLY.head>=0){const p=World.player;if(steps()-FLY.head>14||World.map.id!=='safaripark'){FLY.head=-1;for(let i=0;i<4;i++)World.burst(p.px+8,p.py-8,'spark',1,{c:'#f8a848'});}else put(g,MON(t%90<20?1:t%90<30?2:0),p.px+3,p.py-13-(p.z||0));}};
extendMap('safaripark',{objects:[[null,18,45,{id:'fi_orange',if:parkFree,art:BARE,over:treeOver,solid:true,label:'Look',talk:async s=>{if(Main.frame-FLY.t<FLYT)return;const old=foundIt('fi_orange');
  const i=await s.choose(null,old?'The orange tree. The leaves are *breathing*.':['A tree with *orange* leaves.','The leaves are breathing.'],['Clap your hands','Stand very still','Walk on'],{cancel:2});if(i===2)return;
  if(i===0){s.sfx('knock',{r:1.8});await s.wait(12);FLY.t=Main.frame;s.sfx('rustle');s.sfx('whoosh',{v:.7});await s.wait(110);s.sfx('swarm',{v:.35});if(!old)await s.read('They are not leaves. They are *monarch butterflies*. All of them.');await s.wait(300);s.sfx('rustle',{v:.6});await s.wait(26);}
  else{await s.wait(120);if(!old)await s.read('You stand very still. One leaf opens. It is a *butterfly*. They all are.');await s.wait(60);}
  FLY.head=steps();s.sfx('land',{r:1.6,v:.5});await s.wait(24);if(!old){await s.read(i===0?'They come back and sit down again. One of them picks *your head*.':'One of them flies over and sits down on *your head*. It thinks you are a tree. You are proud.');await s.found('fi_orange');}}}]]});
defFind('fi_orange',{map:'safaripark',at:[18,46],name:'THE ORANGE TREE',pic:()=>TREEPIC(),note:'You found a tree full of orange leaves in the safari park. The leaves were butterflies.'});

// ═════════════ 10. THE SNAIL BUSH ═════════════
// It is somewhere else each time you come back. fi_sp: which spot, fi_sn: how often you met it, fi_ss: you have seen it here.
const SPOTS=[[34,10],[18,32],[46,31],[25,10],[9,32]],spotNow=()=>(flag('fi_sp')||0)%SPOTS.length;
const SNAIL=(p,f)=>{const c=ramp('#4c9c40'),l=ramp('#6cb84c'),k=ramp('#3a8440');p.ell(26,33,21,2.8,SH);
  p.limb([[45,31],[30,30],[10,30]],3.4,4.2,l);const up=f<2?0:f===2?5:0;p.limb([[10,30],[7,24],[7,19]],4.4,3.8,l);
  p.limb([[5,18],[3,10+up]],1.4,1.2,c);p.limb([[9,18],[11,9+up]],1.4,1.2,c);
  p.ball(29,18,15,13.4,c,{dither:.7});for(let i=0;i<64;i++){const a=i*.16,r=1.5+i*.19,x=29+Math.cos(a)*r,y=18+Math.sin(a)*r*.9;p.rect(Math.round(x),Math.round(y),2,1,k[1]);if(i%4===0)p.set(Math.round(x-1),Math.round(y-1),l[4]);}
  for(let i=0;i<34;i++){const a=hash2(i,81)*TAU,r=Math.sqrt(hash2(i,82)),x=Math.round(29+Math.cos(a)*r*13),y=Math.round(17+Math.sin(a)*r*11);p.set(x,y,l[x<29?4:3]);p.set(x+1,y+1,k[1]);}
  for(let x=8;x<44;x+=5){p.set(x,28,l[4]);p.set(x+2,31,k[1]);}
  for(const[x,y]of[[3,8+up],[11,7+up]]){for(const[u,v]of[[-1,0],[1,0],[0,-1],[0,1]])p.set(x+u,y+v,'#ffffff');p.set(x,y,f===1?'#fff':'#f8c830');}
  if(f===1){p.set(4,23,'#1c3a20');p.set(5,24,'#1c3a20');p.rect(1,26,3,2,l[3]);}else p.line(3,23,6,24,'#1c3a20');
  p.outline();};
const MOWN=(p)=>{for(let y=0;y<9;y++)for(let x=0;x<56;x++){const e=y===0||y===8||x>50;if(e&&(x+y)%2)continue;if(hash2(x,y,5)<.12)continue;p.set(x,y+3,(x>>2)%2?'#b4e484c0':'#a0d874c0');}for(let i=0;i<9;i++)p.set(3+i*6,5+(i*5)%5,'#f0fff0');};
const SNAILF=frames(3,48,37,SNAIL),SHY={t:-999};
SPOTS.forEach(([x,y],i)=>{const here=()=>parkFree()&&spotNow()===i;extendMap('safaripark',{objects:[[null,x+2,y,{if:here,art:MOWN,size:[56,14],w:3,flat:true,solid:false,usable:false}],
  [null,x,y,{id:'fi_snail'+i,if:here,w:2,size:[48,37],art:p=>SNAIL(p,0),draw:(g,x,y,t)=>{const q=Main.frame-SHY.t;put(g,SNAILF(q>=0&&q<70?2:t%170<9||t%170>20&&t%170<27?1:0),x-8,y-36);},solid:true,label:'Look',talk:snailTalk}]]});});
async function snailTalk(s){let n=flag('fi_sn')||0;if(!flag('fi_ss')){n++;setFlag('fi_sn',n);setFlag('fi_ss',1);}
  if(foundIt('fi_hedge')){await s.read(pick(['The bush looks away. It is trying very hard to be a *bush*.','The bush is standing here today. It was *not here* before.']));return;}
  if(n<2){await s.read(['A bush, cut into the shape of a *snail*. It has two flowers for eyes.','Somebody here is very good with scissors.']);return;}
  if(n===2){await s.read(['The snail bush. Wasn\'t it *somewhere else* last time?','The grass behind it is very short. In a line.']);return;}
  s.sfx('crunch');await s.wait(30);const i=await s.choose(null,['*Crunch.* That was the bush.','It is eating the lawn. There is no gardener.'],['Pat it','Let it eat'],{cancel:1});if(i===1)return;
  s.sfx('rustle');World.burst(World.player.px+8,World.player.py-4,'leaf',8,{});SHY.t=Main.frame;await s.wait(80);
  await s.read(['It pulls in its eyes. Then, very slowly, it puts them out again.','It shakes itself, and some *leaves* fall off. You think they are for you.']);await s.give('leafwrap',2);await s.found('fi_hedge');}
extendMap('safaripark',{enter:{if:()=>flag('fi_ss'),run:async s=>{setFlag('fi_ss',0);setFlag('fi_sp',(spotNow()+1+(steps()%3))%SPOTS.length);s.refresh();}}});
defFind('fi_hedge',{map:'safaripark',at:[34,11],name:'THE BUSH THAT EATS',pic:findArt('fi_snailpic',48,37,p=>SNAIL(p,0)),note:'There is a bush in the park that is never where you left it. You patted it, and it gave you some leaves.',
  tryIt:async()=>{for(let i=0;i<3;i++){const[x,y]=SPOTS[spotNow()];World.place(World.player,x,y+1);World.player.dir='up';Test.picks=[0];World.interact();await Test.settle();if(i<2){Script.run(s=>s.warp('safaripark',30,46,'up'));await Test.settle();await Test.settle();}}}});

// ═════════════ 11. THE MIRROR FROM THE FAIR ═════════════
const GLASS=[52,204,24,29];
const MIRROR=findArt('fi_mirror',34,46,p=>{const r=ramp('#c8404c'),g=ramp('#f0c040');p.ell(17,43,15,2.4,SH);p.rect(6,40,5,4,r[1]);p.rect(23,40,5,4,r[1]);p.rect(1,8,32,34,r[2]);p.rect(1,8,2,34,r[3]);p.rect(31,8,2,34,r[1]);p.poly([[1,9],[5,3],[17,0],[29,3],[33,9]],g[2]);p.poly([[1,9],[5,3],[17,0],[17,9]],g[3]);p.ell(17,5,3,2.4,r[3]);p.rect(5,10,24,29,'#a8d8e8');for(let y=10;y<39;y++)for(let x=5;x<29;x++){const d=(x+y)%22;if(d<3||d===5)p.set(x,y,'#d8f4fc');}for(let y=11;y<41;y+=6){p.set(2,y,'#fff8c0');p.set(31,y,'#fff8c0');}p.rect(4,9,26,1,g[1]);p.rect(4,39,26,1,g[1]);p.rect(4,9,1,31,g[1]);p.rect(29,9,1,31,g[1]);p.outline();});
const OPP={up:'down',down:'up',left:'left',right:'right'};
const meSmall=(()=>{let c;return(dir,fr)=>{c=c||makeCanvas(32,36);const g=c.getContext('2d');g.clearRect(0,0,32,36);Chars.draw(g,'player',16,33,dir,fr,{t:0,ent:{}});return c;};})();
const mirrorOver=(g,wx,wy,t)=>{const p=World.player,dx=(p.px+8-(wx+16))/16,dy=p.py/16-wy/16;if(dy<.4||dy>3||Math.abs(dx)>2)return;const im=meSmall(OPP[p.dir],p.moving?(t>>3)%4:0),[x,y,w,h]=GLASS;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=.92;const cx=x+w/2+dx*9,k=clamp(dx,-1,1),W=lerp(44,15,(k+1)/2),H=lerp(24,46,(k+1)/2),b=y+h+4-(dy-1)*5;
  for(let j=0;j<H;j++){const o=Math.sin(j*.22+t*.05)*1.4;g.drawImage(im,0,j/H*36,32,36/H+.01,Math.round(cx-W/2+o),Math.round(b-H+j),Math.round(W),1);}g.globalAlpha=.35;g.fillStyle='#ffffff';g.beginPath();g.moveTo(x+3,y);g.lineTo(x+8,y);g.lineTo(x,y+12);g.lineTo(x,y+5);g.fill();g.restore();};
const WARPS=['Very tall','Very wide','Made of jelly','Very small','Upside down','A whole team','Just you'];
const BIGFRAME=findArt('fi_mirframe',240,216,p=>{const r=ramp('#c8404c'),g=ramp('#f0c040');p.rect(46,14,148,184,r[2]);p.rect(46,14,5,184,r[3]);p.rect(189,14,5,184,r[1]);p.rect(46,192,148,6,r[1]);for(let y=20;y<196;y+=16)for(const x of[48,186])p.poly([[x,y],[x+6,y],[x+6,y+8],[x,y+8]],r[1]);p.poly([[42,18],[60,6],[120,0],[180,6],[198,18],[198,24],[42,24]],g[2]);p.poly([[42,18],[60,6],[120,0],[120,3],[62,9],[44,20]],g[4]);p.rect(42,22,156,3,g[1]);p.ball(120,12,9,8,r);p.ell(117,9,2.6,2,'#ffd8d0');p.rect(56,28,128,160,g[1]);p.rect(57,29,126,158,g[3]);p.rect(60,32,120,152,null);p.outline();});
Scenes.register('fi_warp',{modal:true,
  enter(){this.i=0;this.turn=0;this.seen=new Set([0]);this.hop=0;this.wait=0;this.im=Chars.preview(G.gear);},
  step(d){this.i=(this.i+d+WARPS.length)%WARPS.length;this.turn=1;this.wait=0;this.seen.add(this.i);Sfx('squeak',{r:.7+this.i*.12});},
  update(){World.update();this.turn*=.88;if(this.hop>0)this.hop--;if(Test.fast){if(this.t>3)Scenes.pop(9);return;}if(this.i===6&&++this.wait===110){this.hop=34;this.ghost=true;Sfx('hop',{r:.8});}
    if(Input.pressed('b')){Scenes.pop(this.ghost?99:this.seen.size);return;}const q=Input.tap;if(Input.repeat('left')||q&&q.y<GH-30&&q.x<150)this.step(-1);else if(Input.repeat('right')||q&&q.y<GH-30&&q.x>330)this.step(1);else if((Input.pressed('a')||q&&q.y<GH-30)&&!this.hop&&this.i!==6){this.hop=34;Sfx('hop');}if(q&&q.y<GH-30)Input.tap=null;},
  me(cx,by,w,h,wob,flip){const im=this.im,t=this.t,z=this.hop>0?Math.sin(this.hop/34*Math.PI)*14*(h/110):0;for(let j=0;j<h;j++){const u=j/h,o=Math.sin(u*9+t*.09)*wob+Math.sin(u*14-t*.2)*this.turn*14,ww=w*(1+Math.sin(u*7+t*.07)*wob*.012),y=flip?by-h+j:by-h+j;X.drawImage(im,0,(flip?1-u:u)*(im.height-1),im.width,Math.max(.2,im.height/h),Math.round(cx-ww/2+o),Math.round(y-(flip?-z:z)),Math.round(ww),1);}},
  draw(){const t=this.t;X.fillStyle='rgba(16,16,40,.62)';X.fillRect(0,0,GW,GH);X.save();X.scale(2,2);X.translate(0,-3);X.save();X.beginPath();X.rect(60,32,120,152);X.clip();
    const bg=X.createLinearGradient(60,32,180,184);bg.addColorStop(0,'#cfeef6');bg.addColorStop(1,'#7cb4d0');X.fillStyle=bg;X.fillRect(60,32,120,152);X.fillStyle='#a87850';X.fillRect(60,158,120,26);X.fillStyle='#c09060';for(let i=0;i<5;i++)X.fillRect(60,160+i*6,120,4);
    const B=178,w=this.i;if(w===0)this.me(120,B,44,142,1.2);if(w===1)this.me(120,B,150,82,1.5);if(w===2)this.me(120,B,78,104,9);if(w===3){this.me(120,B,20,26,.3);}if(w===4)this.me(120,B-28,76,98,.6,true);if(w===5)for(let r=0;r<2;r++)for(let i=0;i<4+r;i++)this.me(120+(i-(3+r)/2)*30,B-(1-r)*34,36,46,.6);if(w===6)this.me(120,B,82,104,0);
    X.globalAlpha=.3;X.fillStyle='#ffffff';X.beginPath();X.moveTo(76,32);X.lineTo(104,32);X.lineTo(60,92);X.lineTo(60,56);X.fill();X.beginPath();X.moveTo(110,32);X.lineTo(116,32);X.lineTo(60,110);X.lineTo(60,100);X.fill();X.globalAlpha=1;X.restore();
    X.drawImage(BIGFRAME(),0,0);for(let i=0;i<11;i++)for(const x of[53,185]){const on=((t>>3)+i)%3===0;px(X,x,34+i*14,3,3,on?'#fffbe0':'#e8a848');}X.restore();
    TO('<',46,206+Math.sin(t*.1)*2,40,'#fff8d0','center');TO('>',GW-46,206+Math.sin(t*.1)*2,40,'#fff8d0','center');const s=WARPS[w];cutRect(GW/2-90,364,180,34,'#fff6d8',4);T(s,GW/2,388,24,'#5a2030','center');UI.footer([['a',w===6?'Look':'Jump'],['b','Stop']]);}});
extendMap('salpalace',{objects:[[null,3,14,{id:'fi_mirror',w:2,art:MIRROR,over:mirrorOver,solid:true,label:'Look',talk:async s=>{const old=foundIt('fi_mirror');
  const i=await s.choose(null,old?'The funny mirror. It has a *knob* on the side.':['A mirror from a *carnival*. Something is wrong with you in it.','There is a *knob* on the side.'],['Turn the knob','Walk away'],{cancel:1});if(i===1)return;
  const n=await s.scene('fi_warp',{});if(old)return;if(n<4){await s.read('The knob can turn *more* than that.');return;}
  await s.read(n>=9?['The last one was just you. Then the you in the mirror *jumped*.','You did not jump.']:'You check your arms and your legs. All of them are *normal* again. Probably.');await s.found('fi_mirror');}}]]});
defFind('fi_mirror',{map:'salpalace',at:[3,15],name:'TOO MANY YOUS',pic:MIRROR,note:'There is a carnival mirror in the palace. You turned the knob on it. After that, you counted your arms and legs.'});

// ═════════════ SOMEBODY WHO HEARD SOMETHING ═════════════
extendMap('lilyport',{npcs:[{id:'fi_sis',sprite:'woman1',name:'MARLA',x:25,y:14,dir:'left',if:()=>lilySky()!=='day',talk:async s=>{await s.say('fi_sis',foundIt('fi_sea')?'You have *sand* in your hair. ...Wait. My sister was telling the *truth?*':['My sister says she found a *sea* so small, you can walk around it. She won\'t say where.','Last week she said our cat can count. So I don\'t know.']);}}]});

// ═════════════ THEY COME BY: A VERY SMALL ISLAND ═════════════
// A bush, a mailbox, a sign. The sign is telling the truth.
const ISLE=frames(2,72,50,(p,f)=>{const S=ramp('#5c8a4c'),E=ramp('#b89058'),G=ramp('#6cc050');p.ell(36,44,34,5,'#123a5a66');
  p.ball(36,38,30,14,E);p.clip();for(const[x,y]of[[12,36],[26,40],[42,41],[57,37]]){p.ring(x,y,7,5,E[1]);p.ring(x,y-1,6,4,E[3]);}p.rect(4,44,64,8,E[0]);p.unclip();
  // grass on top, with a wet edge below it
  p.gpoly([[6,33],[12,26],[24,22],[40,21],[54,24],[64,31],[60,35],[52,33],[44,36],[34,33],[24,37],[16,33]],G);for(const[x,y]of[[12,29],[20,26],[30,30],[45,27],[52,30],[58,30],[37,25]]){p.line(x,y,x,y-2,G[4]);p.line(x+1,y,x+2,y-1,G[1]);}for(const[x,y,c]of[[17,30,'#ffffff'],[41,31,'#f8d048'],[55,27,'#f490b8']]){p.rect(x-1,y,3,1,c);p.rect(x,y-1,1,3,c);p.set(x,y,'#e08830');}
  // the bush, the mailbox and the sign
  for(const[x,y,r]of[[17,20,6],[25,18,7],[21,14,6]])p.ball(x,y,r,r*.86,S);for(const[x,y]of[[15,18],[23,13],[27,18],[20,20]])p.ball(x,y,1.2,1.2,ramp('#e04858'));
  p.rect(37,17,2,9,'#8a5a38');p.rect(32,9,12,8,'#4888d0');p.rect(32,9,12,2,'#88bcf0');p.ell(33,12,2,4,'#3068a8');p.rect(41,14,3,3,'#2c5890');p.rect(43,5,1,5,'#c83040');p.rect(43,4,4,3,'#f05060');
  p.rect(54,15,2,11,'#8a5a38');p.rect(47,6,17,11,'#f0dcb0');p.rect(47,6,17,1,'#fff4d8');p.rect(47,16,17,1,'#b89868');p.rect(49,9,13,1,'#6a4a38');p.rect(49,11,9,1,'#6a4a38');p.rect(49,13,11,1,'#6a4a38');
  if(f)p.rect(64,38,4,2,E[1]);p.outline();});
const TURT=frames(4,26,24,(p,f)=>{const T=ramp('#88a85c');p.limb([[25,20],[14,15],[11,10]],4.4,4,T);p.ball(9,8,7,5.4,T);p.clip();for(const[x,y]of[[12,5],[15,10],[19,15],[13,13]])p.ell(x,y,1.6,1.3,T[1]);p.unclip();p.curve(2,10,5,12,9,11,'#3c5030',1);if(f===0||f===3){p.rect(5,6,4,1,'#2a3424');if(f===3)p.rect(5,5,4,1,T[1]);}else{p.ell(7,6,2.4,2.4,'#fffbe8');p.rect(f===2?7:6,6,2,2,'#20242c');}p.rect(1,7,1,1,'#3c5030');for(let i=0;i<3;i++)p.line(14+i*3,17+i,16+i*3,17+i,T[1]);p.outline();});
const FLIP=frames(1,20,12,p=>{const T=ramp('#88a85c');p.gpoly([[18,9],[12,2],[5,1],[1,4],[6,9],[13,11]],T);for(const[x,y]of[[6,4],[10,5],[13,8]])p.ell(x,y,1.4,1,T[1]);p.outline();});
/** A long free stretch of water next to where you are: [y, from, to] in tiles */
function lane(p){const W=World,top=new Map(W.objs.map(o=>[o,o.def.flat?999:o.y+o.h-(o.def.art?objArt(o.def,o,0).height:16)/TS])),wet=(x,y)=>['water','deep'].includes(W.kind(x,y))&&!W.objs.some(o=>x>=o.x-1&&x<=o.x+o.w&&y>=top.get(o)-.5&&y<=o.y+o.h);let best=null;for(const dy of[2,3,4,-2,-3,-4,5,-5]){const y=p.y+dy;let a=null;for(let x=p.x-9;x<=p.x+10;x++){const ok=wet(x,y)&&wet(x,y-1);if(ok&&a===null)a=x;if((!ok||x===p.x+10)&&a!==null){const b=ok?x:x-1;if(b-a>=7&&(!best||b-a>best[2]-best[1]))best=[y,a,b];a=null;}}if(best&&best[2]-best[1]>=11)break;}return best;}
defHappening('fi_isle',{maps:['murkypond','lilyport'],weight:8,name:'I AM NOT AN ISLAND',pic:()=>ISLE(0),note:'A small island floated by. It had a bush, a mailbox and a sign. The sign said I AM NOT AN ISLAND.',
  run(h){const L=lane(World.player);if(!L)return false;const[y,a,b]=L,x0=a*TS+22,x1=b*TS-50,life=900,v={up:0,go:0,eye:0,fl:0};
    h.show({life,label:'Look',draw(g,t,k){if(v.go)v.up=Math.min(1,v.up+.03);else v.up=Math.max(0,v.up-.03);const c=World.cam,x=lerp(x1,x0,k)-c.x,yy=y*TS+10-c.y+Math.sin(t*.05)*.8,al=clamp(Math.min(1,t/50,(life-t)/50),0,1);g.globalAlpha=al;
      for(let i=0;i<3;i++){const q=(t*.5+i*20)%60;px(g,x+68+q,yy+2+i*3-(q>>4),8-(q>>3),1,'#d8f0ff');}
      if(v.up>0){const q=ease.out(v.up);g.save();g.beginPath();g.rect(x-30,yy-60,60,62);g.clip();put(g,TURT(!v.eye?0:t%130<7?3:v.fl?2:1),x-19+(1-q)*14,yy-20+(1-q)*20);g.restore();}
      g.drawImage(ISLE((t>>5)%2),0,0,72,45,Math.round(x-4),Math.round(yy-42),72,45);if(v.fl){g.save();g.translate(Math.round(x+20),Math.round(yy+1));g.rotate(1.15+Math.sin(t*.2)*.4);g.drawImage(FLIP(0),-18,-9);g.restore();}
      px(g,x-2,yy+2,66,1,'#d8f0ff');g.globalAlpha=1;},
    wish:async s=>{await s.read('A small *island* floats by. It has a bush, a mailbox and a sign.');const i=await s.choose(null,'You can almost read the sign.',['Lean over and read it','Let it float'],{cancel:1});if(i){await s.read('The island floats on. The little flag is up. Somebody has *mail*.');return;}
      await s.read('*"I AM NOT AN ISLAND."*');await s.wait(30);v.go=1;s.sfx('bubble');await s.wait(50);v.eye=1;s.sfx('pop',{r:.6});await s.wait(40);
      const j=await s.choose(null,'It looks at you.',['Wave','Say sorry']);if(j===0){v.fl=1;s.sfx('splash',{v:.5});await s.wait(60);await s.read('The island *waves back*.');}else await s.read('It nods. This happens to it a *lot*.');
      await h.seen(s,'fi_isle');v.fl=0;v.eye=0;v.go=0;}});}});

// ═════════════ AND A VERY SMALL HOUSE ═════════════
defHappening('fi_caddis',{maps:['murkypond','lilyport'],weight:8,name:'A HOUSE GOES FOR A WALK',pic:'bug:caddis',note:'You met a caddisfly larva that carries its house around. It is always home.',
  run(h){const at=h.spot({min:3,max:7,wet:true,ok:(x,y)=>World.kind(x,y)!=='water'});if(!at)return false;
    h.guest({id:'fi_cad',bugSprite:'caddis',name:'CADDISFLY LARVA',x:at[0],y:at[1],go:'wander',speed:46,life:3600,talk:async(s,e)=>{
      await s.read(['A very small *house* is walking by. A caddisfly larva lives in it. It built the house itself.','The house has pebbles, a shell and half a pencil. It has no *doorbell*.']);
      const i=await s.choose(null,'It looks at your pockets.',['Give it a coin','Empty your pockets','Wish it a nice walk'],{cancel:2});
      if(i===0){if(G.money<1){await s.read('You have no coins. It pats your shoe. It knows how that is.');}else{await s.money(-1);s.sfx('bell',{r:1.5});await s.wait(30);await s.read('It glues the coin next to the front door, and knocks on it. *Ding.* Now it has a doorbell.');}}
      else if(i===1){await s.read('You find some string and a *button*. It takes the button, and gives back the string.');s.sfx('bell',{r:1.8});await s.wait(20);await s.read('The button goes next to the front door. The larva pushes it. *Ding.* It does that all the way down the path.');}
      else await s.read('It walks on. It is home already, so it is in no hurry.');
      await h.seen(s,'fi_caddis');}});}});
}
