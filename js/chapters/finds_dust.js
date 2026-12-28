'use strict';
// ─────────────────────────────────────────────────────────────
// finds_dust.js — odd things to discover in Hive Meadow, the Hive, the ship, the desert and the Pit.
// None of it has to do with the story. See world/finds.js for how they work.
// ─────────────────────────────────────────────────────────────
{
const day5=()=>!c5Night();                                   // the one night in the meadow belongs to the story
const once=(k,f)=>()=>once[k]||(once[k]=f());                // paint a picture the first time somebody looks at it
const TAU=Math.PI*2;
const pitch=n=>2**(n/12);
const rot=(x,y,a,cx=0,cy=0)=>[cx+(x-cx)*Math.cos(a)-(y-cy)*Math.sin(a),cy+(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a)];
const bugpic=(g,id,x,y,dir,f,k=1,gold)=>{const im=BugArt.mini(id,dir,f,{gold});g.drawImage(im,Math.round(x-im.width*k/2),Math.round(y-im.height*k),im.width*k,im.height*k);};
const wear=(slot,id,g,look,hint)=>{GEAR[slot][id]=g;Chars.looks[slot][id]=look;const W=Scenes.defs.wardrobe;if(W&&W.HINTS)W.HINTS[id]=hint;};

/** A close look at something small: fills the screen until you have seen enough. a:{draw(g,t) in 240×216, life, update(scene), any: any button ends it with `false`} */
Scenes.register('fi_look',{
  enter(a){this.a=a;this.k=0;},
  update(){this.k++;const a=this.a;if(Test.fast){Scenes.pop(true);return;}if(a.update)a.update(this.k);
    if(a.any){if(this.k>a.any&&(Input.tap||Object.keys(Input.edge).length)){Scenes.pop(false);return;}}
    else if(this.k>30&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Scenes.pop(true);return;}
    if(this.k>=a.life)Scenes.pop(true);},
  draw(){const a=this.a,k=this.k;X.save();X.fillStyle='#0c0a14';X.fillRect(0,0,GW,GH);X.scale(2,2);a.draw(X,k);X.restore();
    const f=Math.max(1-k/14,1-(a.life-k)/14,0);if(f>0){X.globalAlpha=Math.min(1,f);X.fillStyle='#0c0a14';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    if(!a.any&&a.life>400&&k>60&&k<300){X.globalAlpha=Math.min(1,(k-60)/20,(300-k)/20);TO(Input.mode==='touch'?'Tap to stop':`${Input.label('a')}: stop`,GW-14,GH-12,20,'#e8e0f0','right');X.globalAlpha=1;}},
});

// ═════════════ THE SMALLEST DRIVE-IN ═════════════
// Follow the popcorn. Behind the trees on top of the cliff, bugs in toy cars watch films on a handkerchief.
const FW=176,FH=100,FILM={paper:'#ece0c6',pale:'#d6c8aa',mid:'#a8967f',dark:'#64525a',ink:'#261c2c'};
const LET={T:[31,4,4,4,4,4,4],H:[17,17,17,31,17,17,17],E:[31,16,16,30,16,16,31],S:[15,16,16,14,1,1,30],O:[14,17,17,17,17,17,14],N:[17,25,21,21,19,17,17],L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],F:[31,16,16,30,16,16,16],W:[17,17,17,21,21,27,17],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],B:[30,17,17,30,17,17,30],I:[14,4,4,4,4,4,14],G:[15,16,16,19,17,17,15],V:[17,17,17,17,17,10,4]};
const letters=(p,s,cx,y,k,c)=>{let x=Math.round(cx-(s.length*6-1)*k/2);for(const ch of s){const L=LET[ch];if(L)L.forEach((r,j)=>{for(let i=0;i<5;i++)if(r>>(4-i)&1)p.rect(x+i*k,y+j*k,k,k,c);});x+=6*k;}};
const heart=(p,x,y,r,c)=>{p.ell(x-r*.5,y-r*.3,r*.52,r*.5,c);p.ell(x+r*.5,y-r*.3,r*.52,r*.5,c);p.poly([[x-r*1.02,y-r*.1],[x+r*1.06,y-r*.1],[x+.4,y+r]],c);};
const card=(p,a,b)=>{const C=FILM;p.rect(0,0,FW,FH,C.ink);p.rect(8,8,FW-16,1,C.mid);p.rect(8,FH-9,FW-16,1,C.mid);p.rect(8,8,1,FH-16,C.mid);p.rect(FW-9,8,1,FH-16,C.mid);for(const[x,y]of[[12,12],[FW-15,12],[12,FH-15],[FW-15,FH-15]]){p.rect(x,y,3,3,C.pale);p.set(x+1,y+1,C.ink);}letters(p,a,FW/2,b?26:40,3,C.paper);if(b)letters(p,b,FW/2,54,3,C.paper);};
const beetle=(p,x,y,d,f,o={})=>{const C=FILM,s=Math.sin(f*1.3);for(let i=-1;i<=1;i++){const q=o.still?0:Math.sin(f*1.3+i*2)*2.2;p.line(x+i*4,y-4,x+i*5+q,y-1,C.ink);}
  p.ell(x,y-7,7.5,5,C.ink);p.ell(x-1,y-9,5,2,C.dark);p.line(x-6,y-8,x+5,y-10,C.mid);p.ell(x+d*8,y-6,3,3,C.ink);p.set(x+d*9,y-7,C.paper);p.line(x+d*9,y-9,x+d*13,y-13+(o.up?-3:s>0?1:0),C.ink);p.line(x+d*7,y-9,x+d*8,y-14+(s>0?0:1),C.ink);};
const shoe=(p,x,y)=>{const C=FILM;p.rect(x-30,y-140,24,96,C.mid);p.rect(x-30,y-140,5,96,C.pale);p.rect(x-13,y-140,7,96,C.dark);for(let i=0;i<7;i++)p.rect(x-30,y-62-i*14,24,4,C.dark);
  p.poly([[x-35,y-8],[x-36,y-50],[x-32,y-55],[x-6,y-55],[x-3,y-40],[x+12,y-30],[x+34,y-24],[x+43,y-15],[x+44,y-8]],C.ink);p.poly([[x-32,y-12],[x-33,y-48],[x-24,y-50],[x-24,y-12]],C.dark);p.poly([[x+20,y-10],[x+22,y-26],[x+34,y-23],[x+42,y-14],[x+42,y-10]],C.dark);
  for(let i=0;i<4;i++){p.line(x-4+i*6,y-38+i*3,x+2+i*6,y-30+i*2,C.paper);p.line(x+1+i*6,y-40+i*4,x-5+i*6,y-31+i*2,C.paper);}p.rect(x-36,y-9,81,5,C.paper);p.rect(x-36,y-5,81,2,C.mid);for(let i=0;i<11;i++)p.rect(x-36+i*7.4,y-3,5,3,C.ink);};
const flower=(p,x,y,h,c)=>{p.line(x,y,x+1,y-h,FILM.dark);p.ell(x+1,y-h-1,3,3,c);p.set(x+1,y-h-1,FILM.ink);};
const pillar=(p,x,y,d,n,f,o={})=>{ // a caterpillar, from its mouth backwards
  const C=FILM;for(let i=n;i>=1;i--){const w=Math.sin(f*.5+i*1.1),r=5.4-i*.24;p.line(x-d*(4+i*6.4),y+3,x-d*(4+i*6.4)+w,y+9-w*.6,C.ink);p.ell(x-d*(4+i*6.4),y-1-Math.max(0,w)*2.4,r,r,C.ink);p.ell(x-d*(4+i*6.4)-1,y-3-Math.max(0,w)*2.4,r*.5,r*.4,i&1?C.mid:C.dark);}
  p.ell(x-d*4,y-2,6.6,6.4,C.ink);p.ell(x-d*4-2,y-5,2.4,1.6,C.dark);const e=x-d*1.6;if(o.shut){p.line(e-2,y-3,e+1,y-3,C.paper);}else{p.ell(e,y-4,1.7,2.2,C.paper);p.set(e+d,y-4,C.ink);}
  p.line(x-d*5,y-8,x-d*3,y-13,C.ink);p.line(x-d*7,y-8,x-d*8,y-12,C.ink);if(o.bow){p.poly([[x-d*7,y-8],[x-d*12,y-12],[x-d*12,y-5]],C.paper);p.poly([[x-d*7,y-8],[x-d*3,y-12],[x-d*3,y-5]],C.paper);p.set(x-d*7,y-8,C.mid);}if(o.hat){p.rect(x-d*4-5,y-9,10,1,C.ink);p.rect(x-d*4-3,y-15,7,6,C.ink);p.rect(x-d*4-3,y-11,7,1,C.paper);}};
const snail=(p,x,y,f,o={})=>{const C=FILM,s=Math.sin(f*.35);p.poly([[x-17,y],[x-12,y-4],[x+8,y-5],[x+13,y-12],[x+19,y-12],[x+20,y-5],[x+16,y]],C.ink);p.line(x+15,y-11,x+13+s,y-18,C.ink);p.line(x+18,y-11,x+20+s,y-18,C.ink);p.ell(x+13+s,y-19,1.2,1.2,C.ink);p.ell(x+20+s,y-19,1.2,1.2,C.ink);
  p.ell(x-3,y-11,10,9,C.ink);p.ring(x-3,y-11,7,6.4,C.pale);p.ring(x-2,y-10,3.6,3.2,C.pale);p.set(x-2,y-10,C.pale);if(o.mask){p.rect(x+12,y-10,8,3,C.paper);p.set(x+17,y-9,C.ink);p.set(x+14,y-9,C.ink);p.ball(x-14,y-19,6,6,[C.dark,C.mid,C.mid,C.pale,C.paper]);p.ring(x-14,y-19,6,6,C.ink);p.rect(x-12,y-26,3,3,C.ink);}
  if(o.cop){p.rect(x+11,y-13,10,2,C.ink);p.rect(x+12,y-16,8,3,C.dark);p.set(x+16,y-15,C.paper);const b=(f>>2)&1;p.rect(x-6,y-24,3,4,b?C.paper:C.dark);p.rect(x-3,y-24,3,4,b?C.dark:C.paper);if(b)for(const[i,j]of[[-10,-26],[-8,-29],[-12,-22]])p.set(x+i,y+j,C.paper);else for(const[i,j]of[[4,-26],[2,-29],[6,-22]])p.set(x+i,y+j,C.paper);}
  if(o.drop&&f%16<10)p.rect(x+22,y-16+(f%16>>1),1,2,C.dark);};
const MOVIES=[
  {title:['THE','SHOE'],n:168,at:{56:'thud'},draw(p,a){const C=FILM,G=86;const sh=a>=56&&a<62?(a&1?2:-2):0;p.rect(0,0,FW,FH,C.paper);p.ell(140,24,11,11,C.pale);for(let i=0;i<5;i++)p.ell(24+i*38,G+2,30,12+i%2*5,C.pale);p.rect(0,G,FW,20,C.mid);p.rect(0,G,FW,1,C.dark);for(let i=0;i<30;i++){const x=i*6+(i%3),h=3+i*7%5;p.line(x,G,x+(i&1?1:-1),G-h,C.dark);}flower(p,20,G,14,C.dark);flower(p,158,G,18,C.dark);flower(p,150,G,11,C.mid);
    const y=a<38?-60:a<56?lerp(-60,G+4,((a-38)/18)**2):a<74?G+4:a<92?lerp(G+4,-60,((a-74)/18)**1.6):-60,sw=clamp((a-20)/36,0,1)*(a<74?1:clamp(1-(a-74)/14,0,1));if(sw>0)p.ell(88,G+5,6+sw*38,1+sw*3,C.dark);
    const bx=a<30?lerp(-10,84,a/30):a<40?84:a<56?lerp(84,152,(a-40)/15):a<88?152:a<108?lerp(152,96,(a-88)/20):96,d=a>=88?-1:1,still=a>=30&&a<40||a>=56&&a<88||a>=108;if(a<56||y<30||bx>130)beetle(p,bx,G+1-(a>=112?Math.abs(Math.sin(a*.45))*9:0),d,a,{still,up:a>=30&&a<40});if(a>=30&&a<40){p.rect(bx+3,G-34,3,10,C.ink);p.rect(bx+3,G-22,3,3,C.ink);}
    if(y>-59)shoe(p,88+sh,y);if(a>=56&&a<70)for(let i=0;i<8;i++){const q=(a-56)*2.2;p.ell(88+(i<4?-1:1)*(40+i%4*6+q),G-2-(i*5%9)-q*.3,3.4-(a-56)*.2,2.6-(a-56)*.15,C.pale);}if(a>=112)for(let i=0;i<9;i++){const x=20+i*17,q=(a*2+i*23)%80;p.rect(x+Math.sin(q*.1+i)*3,q+4,3,2,i&1?C.mid:C.dark);}}},
  {title:['ONE','LEAF'],n:168,at:{70:'kiss'},draw(p,a){const C=FILM;p.rect(0,0,FW,FH,C.dark);for(let i=0;i<26;i++){const x=hash2(i,3)*FW,y=hash2(i,9)*60;p.set(x,y,(i+(a>>2))%5?C.mid:C.paper);}p.ell(88,38,30,30,C.mid);p.ell(88,38,27,27,C.paper);p.ell(80,30,5,4,C.pale);p.ell(98,46,7,5,C.pale);p.ell(92,24,3,2.4,C.pale);
    const L=a<70?lerp(34,86,a/70):86,R=a<70?lerp(142,90,a/70):90,Y=x=>70+Math.sin(x*.06)*2;p.rect(0,86,FW,14,C.ink);for(let i=0;i<30;i++)p.line(i*6,86,i*6+(i&1?2:-1),82-i*5%4,C.ink);
    for(let x=Math.round(L);x<=R;x++){const h=3.5+Math.sin((x-30)/116*Math.PI)*3.5;p.rect(x,Y(x)-h,1,h*2,C.ink);p.rect(x,Y(x)-h+1,1,h*2-2,x%9<2?C.mid:C.pale);p.set(x,Y(x),C.dark);}if(a<70){p.set(L,66,C.paper);p.set(L+1,73,C.paper);for(let i=0;i<3;i++){p.set(L-2-i*2,78+(a*2+i*3)%8,C.pale);p.set(R+2+i*2,78+(a*2+i*5)%8,C.pale);}}
    const m=a<70?Math.abs(Math.sin(a*.9))*1.4:0,kiss=a>=70;pillar(p,L+1-m,72,1,6,kiss?0:a,{hat:true,shut:kiss&&a>74});pillar(p,R-1+m,72,-1,6,kiss?2:a+3,{bow:true,shut:kiss&&a>74});
    if(a>78){const q=clamp((a-78)/14,0,1),r=(a>=92?1+Math.sin(a*.4)*.08:q)*15;heart(p,88,36-q*3,r+1.6,C.ink);heart(p,88,36-q*3,r,C.paper);if(r>8)p.ell(82,31-q*3,2.4,1.8,'#ffffff');}
    if(a>86)for(let i=0;i<5;i++){const q=(a*1.2+i*17)%60;heart(p,40+i*24+Math.sin(q*.12+i)*4,74-q,2.6,i&1?C.pale:C.paper);}}},
  {title:['SLOW','CHASE'],n:196,at:{10:'siren',52:'siren',96:'siren',138:'jail'},draw(p,a){const C=FILM,G=84,s=a*.5;p.rect(0,0,FW,FH,C.paper);for(let i=0;i<4;i++)p.ell(((i*62-s*.15)%240+240)%240-30,24+i%2*9,14,4,C.pale);for(let i=0;i<7;i++)p.ell(((i*46-s*.4)%280+280)%280-50,G,30,20+i*9%16,C.pale);p.rect(0,G,FW,20,C.mid);p.rect(0,G,FW,1,C.dark);for(let i=0;i<8;i++)p.rect(((i*26-s)%208+208)%208-20,G+8,12,2,C.paper);
    {const x=((150-s)%260+260)%260-30;p.rect(x,G-26,2,26,C.dark);p.rect(x-15,G-38,33,14,C.ink);p.rect(x-14,G-37,31,12,C.paper);letters(p,'SLOW',x+2,G-35,1,C.ink);}
    const gap=a<134?lerp(76,37,a/134):37,x2=52+Math.sin(a*.06)*3,x1=x2+gap;snail(p,x1,G+1,a+5,{mask:true,drop:a>60&&a<134});snail(p,x2,G+1,a,{cop:true,drop:a>60&&a<134});
    if(a>62&&a<126){const x=(a-62)*3.4-14,y=G+7,w=Math.sin(a*1.2);p.ell(x-5,y-5,4,3,C.ink);p.ell(x,y-5,2.4,2,C.ink);p.ell(x+5,y-6,3,2.8,C.ink);p.set(x+6,y-7,C.paper);p.line(x+6,y-9,x+9,y-12,C.ink);for(let i=-1;i<2;i++)p.line(x+i*3,y-4,x+i*4+w*(i&1?2:-2),y,C.ink);p.rect(x-3,y-13,7,5,C.dark);p.rect(x-1,y-14,3,1,C.ink);}
    if(a>=136){const q=clamp((a-136)/6,0,1);p.line(x2+20,G-6,x1-17,G-6,C.ink);p.ring(x2+21,G-6,2.4,2.4,C.ink);p.ring(x1-18,G-6,2.4,2.4,C.ink);if(q<1||a%20<10)for(const[i,j]of[[0,-20],[-6,-17],[6,-17]])p.line((x1+x2)/2+i,G-6+j,(x1+x2)/2+i*1.5,G-10+j,C.ink);}}},
];
/** One picture of the film. k: which film, f: which picture (15 a second, like in the old days) */
function film(k,f){const M=MOVIES[k],N=M.n;f=((f%N)+N)%N;const key=k*1000+f,S=film;if(S.key===key)return S.c;if(!S.c){S.c=makeCanvas(FW,FH);S.g=S.c.getContext('2d');S.im=S.g.createImageData(FW,FH);S.p=new Px(FW,FH);}
  const p=S.p,C=FILM;S.key=key;p.d.fill(c32(C.paper));if(f<14){const n=f<7?2:1,a=(f%7)/7*TAU;p.rect(0,0,FW,FH,C.pale);p.rect(0,FH/2,FW,1,C.dark);p.rect(FW/2,0,1,FH,C.dark);for(let q=0;q<a;q+=.04)p.line(88,50,88+Math.sin(q)*36,50-Math.cos(q)*36,C.mid);p.ring(88,50,37,37,C.ink,2);p.ring(88,50,31,31,C.dark);const T2=n===2?['.###.','#...#','....#','..##.','.#...','#....','#####']:['..#..','.##..','..#..','..#..','..#..','..#..','.###.'];T2.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')p.rect(73+i*6,29+j*6,6,6,C.ink);});}
  else if(f<32)card(p,...M.title);else if(f>=N-16)card(p,'THE','END');else M.draw(p,f-32);
  // dust, scratches and a frame that never sits still
  const r=hash2(f,k+7);if(r<.4){const x=Math.floor(hash2(f,3)*FW);p.rect(x,0,1,FH,'#fffaf060');}for(let i=0;i<3;i++)p.rect(hash2(f,i+11)*FW,hash2(f,i+31)*FH,1+(i&1),1,i?'#261c2c90':'#fffaf0c0');
  new Uint32Array(S.im.data.buffer).set(p.d);S.g.putImageData(S.im,0,0);return S.c;}
const reel={k:0,t0:0};const reelF=()=>Math.floor((World.t-reel.t0)/4);
/** The crowd's view of it, with the crowd in front */
const crowdPic=once('crowd',()=>pxCanvas(240,216,p=>{const N=['#0e1024','#151833','#1d2242','#2a3158'];p.rect(0,0,240,216,N[0]);for(let i=0;i<40;i++)p.set(hash2(i,1)*240,hash2(i,2)*40,N[3]);
  for(let i=0;i<13;i++){const x=i*20-4,h=30+hash2(i,5)*20;p.ball(x,h-6,17,22,[N[0],N[1],N[1],N[2],N[2]]);}for(let i=0;i<9;i++)for(const s of[0,1]){const x=s?226+hash2(i,8)*14:hash2(i,8)*14;p.ball(x,30+i*14,14,12,[N[0],N[1],N[1],N[2],N[2]]);}p.rect(0,132,240,84,N[1]);for(let i=0;i<60;i++){const x=hash2(i,21)*240,y=132+hash2(i,22)*8;p.line(x,y,x+1,y-4,N[1]);}
  // two sticks, a string, a handkerchief, four clothespins
  p.limb([[24,136],[27,12]],2.6,2,'#6a5068');p.limb([[216,136],[213,14]],2.6,2,'#6a5068');p.line(27,15,213,16,'#8a80a0');p.poly([[30,16],[210,17],[212,124],[204,128],[196,124],[180,128],[160,124],[140,128],[120,124],[96,128],[72,124],[50,128],[38,124],[29,126]],'#c8bcae');p.rect(31,17,179,4,'#e8dcc6');
  for(const x of[40,92,146,200]){p.rect(x,11,4,10,'#b88858');p.rect(x,11,1,10,'#e0b078');p.rect(x+3,11,1,10,'#7a5438');}}));
const CROWD=[['ladybug',30,1],['cricket',86,0],['slug',146,1],['monarch',204,0]];
async function showFilm(s,k){let f0=0;const M=MOVIES[k];reel.k=k;reel.t0=World.t;const hush=Test.fast;s.music(null);
  await Scenes.push('fi_look',{life:M.n*4,update(t){const f=t>>2;if(t%4===0){if(f%2===0)Sfx('tick',{v:.1,r:.7});const e=M.at[f-32];if(e==='thud'){Sfx('thud');Fx.shake(4,12);}else if(e==='kiss'){Sfx('pop',{r:1.5});Sfx('heart',{in:.25});}else if(e==='siren'){Sfx('siren',{v:.3});}else if(e==='jail')Sfx('clang',{v:.6});if(f===M.n-16)Sfx('applause',{v:.7});}},
    draw(g,t){const f=t>>2,j=hash2(f,1)<.3?1:0;g.drawImage(crowdPic(),0,0);g.drawImage(film(k,f),32,21+j);g.globalAlpha=.05;g.fillStyle='#201830';for(const x of[52,90,131,170])g.fillRect(x,18,5,106);
      // the light comes from behind you, and there is dust in it
      g.globalCompositeOperation='lighter';g.globalAlpha=.07+hash2(f,4)*.03;g.fillStyle='#fff0c8';g.beginPath();g.moveTo(120,240);g.lineTo(32,21);g.lineTo(208,21);g.fill();g.globalAlpha=.5;for(let i=0;i<14;i++){const y=(i*31+t*.12*(1+i%3))%190,w=(216-y)/216*76;g.fillRect(Math.round(120+Math.sin(i*2.4+t*.004)*w),Math.round(20+y),1,1);}g.globalCompositeOperation='source-over';g.globalAlpha=1;
      const scare=k===0&&f>=88&&f<98,joy=f>=M.n-16;for(const[id,x,v]of CROWD){const y=212-(scare?6*Math.abs(Math.sin(f*.9+x)):joy?Math.abs(Math.sin(t*.12+x))*8:Math.sin(t*.02+x)*1.2),im=BugArt.get(id,{frame:joy?(t>>3)&1:(t>>5)&1,sil:'#090a18',flip:!!v}),li=BugArt.get(id,{frame:joy?(t>>3)&1:(t>>5)&1,sil:'#8a86a8',flip:!!v});g.drawImage(li,Math.round(x-32),Math.round(y-51));g.drawImage(im,Math.round(x-32),Math.round(y-50));}
      if(joy)for(let i=0;i<10;i++){const q=((t-(M.n-16)*4)+i*7)%50;g.fillStyle=i&1?'#f8ecc8':'#e8d090';g.fillRect(Math.round(20+i*22+Math.sin(i+q*.1)*6),Math.round(190-q*3.2+q*q*.06),3,3);}
      g.fillStyle='#090a18';g.fillRect(0,206,240,10);}});
  s.mapMusic();}
const PAINT=['#d8483c','#3f9cb8','#e8b030','#8a58b0'];
/** Toy cars, seen from the side. v 0 tin roadster, 1 matchbox on buttons, 2 sardine can, 3 half a walnut */
const carArt=(p,v,front,col=0)=>{const wheel=(x,y,c)=>{p.ell(x,y,3.4,3.4,'#2a2430');p.ell(x,y,1.8,1.8,c);p.set(x-1,y-1,'#ffffff');};
  if(v===0){const r=ramp(PAINT[col]);if(!front){p.line(8,12,6,5,'#c8e8f4');p.line(9,12,7,5,'#8cc0dc');p.poly([[22,13],[22,8],[25,8],[26,13]],r[1]);}else{p.poly([[1,19],[2,14],[7,12],[9,14],[22,14],[24,12],[29,13],[31,17],[31,20],[1,20]],r[2]);p.line(2,14,7,12,r[4]);p.line(9,14,22,14,r[4]);p.line(24,12,28,13,r[4]);p.rect(1,18,30,2,r[1]);p.rect(3,16,25,1,'#f8ecd0');p.ell(2,16,1.6,1.6,'#fff0a0');p.rect(29,15,2,2,'#ffb070');wheel(8,20,'#d8dce8');wheel(24,20,'#d8dce8');}}
  if(v===1){if(!front){p.rect(6,8,21,5,'#d8c090');}else{p.rect(3,12,26,8,'#e8d4a4');p.rect(3,12,26,1,'#fff4d0');p.rect(3,17,26,3,'#7a4a3c');for(let i=0;i<13;i++)p.set(4+i*2,18,'#a86a50');p.rect(9,13,13,4,'#3f8ab0');p.rect(9,13,13,1,'#78c0dc');p.rect(14,14,3,2,'#f8d048');for(const[x,c]of[[8,'#e86a80'],[24,'#58b078']]){p.ell(x,20,3.6,3.6,ramp(c)[1]);p.ell(x-.4,19.6,2.6,2.6,c);p.set(x-1,19,'#2a2430');p.set(x+1,19,'#2a2430');p.set(x-1,21,'#2a2430');p.set(x+1,21,'#2a2430');}}}
  if(v===2){const r=ramp('#a8b4c8');if(!front){p.curve(27,12,33,2,24,3,r[3],2);p.curve(27,12,32,3,24,4,r[4]);}else{p.rect(2,12,28,8,r[2]);p.rect(2,12,28,2,r[4]);p.rect(2,18,28,2,r[1]);p.rect(6,14,18,4,'#e0b030');p.poly([[8,16],[12,14],[17,15],[20,16],[22,14],[22,18],[20,16],[17,17],[12,18]],'#3a78a8');p.set(11,15,'#ffffff');wheel(8,20,'#c89858');wheel(24,20,'#c89858');}}};
defObj('fi_car',{w:2,h:1,size:[34,24],draw(g,x,y,t,o){const q=o.o,v=q.v||0,L=q.left,k='fic'+v+(q.c||0)+(L?'l':''),C=once;for(const f of[0,1])if(!C[k+f])C[k+f]=(()=>{const c=pxCanvas(34,25,p=>{carArt(p,v,!!f,q.c);p.outline('auto');});if(L)return c;const d=makeCanvas(34,25),h=d.getContext('2d');h.translate(34,0);h.scale(-1,1);h.drawImage(c,0,0);return d;})();
    X.fillStyle='rgba(16,12,40,.3)';X.beginPath();X.ellipse(x+16,y-1,16,3.4,0,0,7);X.fill();const X0=x-1,Y0=y-24;g.drawImage(C[k+0],X0,Y0);const jump=reel.k===0&&(()=>{const f=reelF()%MOVIES[0].n;return f>=88&&f<98;})()?Math.abs(Math.sin(t*.4))*4:0;(q.who||[]).forEach((w,i)=>bugpic(g,w,x+(q.who.length>1?11+i*9:16)+(L?-1:1),y-5-jump*(1-i*.4)-(Math.sin(t*.05+i*2)>.6?1:0),L?'left':'right',(t+i*9>>5)&1));g.drawImage(C[k+1],X0,Y0);}});
defObj('fi_sheet',{w:6,h:1,light:{x:48,y:-28,r:92,c:'#f0e4c8',a:1,flicker:1},draw(g,x,y,t){y+=6;const im=once.sheet||(once.sheet=pxCanvas(116,82,p=>{p.limb([[7,80],[9,5]],2.6,2,'#8a6a4c');p.limb([[108,80],[106,7]],2.6,2,'#8a6a4c');p.poly([[2,14],[8,10],[9,13],[4,17]],'#58a050');p.poly([[113,24],[107,20],[107,24],[111,28]],'#58a050');p.outline('auto');p.curve(9,7,58,11,106,8,'#e8e0d0');
      const pts=[[11,9],[104,10],[105,70],[99,72],[93,69],[84,72],[74,69],[64,72],[54,69],[44,72],[34,69],[24,72],[16,69],[10,71]];p.poly(pts,'#fbf4e2');p.poly([[11,64],[105,64],[105,70],[99,72],[93,69],[84,72],[74,69],[64,72],[54,69],[44,72],[34,69],[24,72],[16,69],[10,71]],'#dccfb8');p.rect(11,10,94,2,'#ffffff');for(const x of[24,44,64,84,99])p.line(x,66,x,71,'#b8a890');
      for(const x of[16,42,70,97]){p.rect(x,5,3,8,'#c89058');p.rect(x,5,1,8,'#f0c088');p.rect(x+2,6,1,7,'#80583a');}p.rect(12,66,4,1,'#e06a70');p.rect(12,68,2,1,'#e06a70');}));
    g.fillStyle='rgba(16,12,40,.28)';g.fillRect(x+2,y-3,92,3);g.drawImage(im,x-10,y-82);g.drawImage(film(reel.k,reelF()),0,0,FW,FH,x+4,y-69,88,50);g.globalAlpha=.09;g.fillStyle='#504060';for(const q of[22,43,64,79])g.fillRect(x+q,y-70,2,54);g.globalAlpha=1;}});
// a firefly, a pill box and a glass bead: that is the whole projector
defObj('fi_projector',{w:1,h:1,light:{x:8,y:-10,r:34,c:'#ffe8a0',flicker:1},draw(g,x,y,t){const im=once.proj||(once.proj=pxCanvas(26,24,p=>{p.rect(4,11,18,11,'#c8a070');p.rect(4,11,18,2,'#ecc898');p.rect(4,20,18,2,'#8a6444');p.rect(20,13,2,9,'#a07a50');p.rect(6,14,8,5,'#f4ecd8');p.rect(7,15,6,1,'#d86a60');p.rect(7,17,4,1,'#8a7a68');p.ell(13,9.5,4,2.6,'#6a5040');p.outline('auto');p.ell(13,8.4,3.4,2.4,'#a8e0f0');p.set(12,7,'#ffffff');p.set(11,8,'#ffffff');p.set(15,9,'#5898b8');}));
    g.fillStyle='rgba(16,12,40,.3)';g.beginPath();g.ellipse(x+8,y-1,11,3,0,0,7);g.fill();g.drawImage(im,x-5,y-24);const b=Math.sin(t*.09)*1.2;bugpic(g,'firefly',x+8,y-15+b,'left',(t>>3)&1);},
  over(g,x,y,t){const a=.1+hash2(t>>2,5)*.045;g.save();g.globalCompositeOperation='lighter';g.fillStyle='#ffedb8';g.globalAlpha=a;g.beginPath();g.moveTo(x+7,y-17);g.lineTo(84,17);g.lineTo(172,17);g.lineTo(x+10,y-17);g.fill();
    g.globalAlpha=.5;for(let i=0;i<9;i++){const q=((t*.14+i*21)%90)/90,cx=lerp(x+8,128,q),cy=lerp(y-18,42,q);g.fillStyle='#fff4d0';g.fillRect(Math.round(cx+Math.sin(i*2.1+t*.006)*q*34),Math.round(cy+Math.cos(i*1.7+t*.005)*q*16),1,1);}g.restore();}});
// people-sized popcorn, which in here makes it a mountain
const cornBit=(p,x,y,s=1)=>{const c=['#fffbe8','#fbeec0','#e8cc80'];p.ell(x-1.5*s,y,1.9*s,1.7*s,c[1]);p.ell(x+1.6*s,y+.4*s,1.9*s,1.7*s,c[1]);p.ell(x,y-1.4*s,2*s,1.7*s,c[0]);p.ell(x+.2*s,y+1.4*s,1.6*s,1.2*s,c[2]);p.set(x,y,'#d89838');};
defObj('fi_corn',{w:1,h:1,flat:true,solid:false,variants:4,size:[12,12],oy:-3,art(p,o,v){cornBit(p,5+v%2,6,1+v%3*.12);p.outline('auto');}});
defObj('fi_cornbox',{w:2,h:1,size:[48,40],oy:2,art(p){const r='#d8443c',w='#fff6e4';p.poly([[12,14],[34,6],[44,28],[20,36]],w);for(let i=0;i<4;i++)p.poly([[12+i*5.8,14-i*2.1],[14.8+i*5.8,13-i*2.1],[23+i*6.2,35-i*2],[20+i*6.2,36-i*2.1]],r);p.poly([[34,6],[37,6],[46,27],[44,28]],'#a83038');p.poly([[20,36],[44,28],[45,30],[21,38]],'#b8aa98');p.ell(13,22,4,9,'#b8303a');p.ell(12.4,22,3,7.6,'#5a2430');
    for(const[x,y,s]of[[12,20,1.2],[14,25,1.2],[9,28,1.3],[5,33,1.2],[12,33,1.3],[18,35,1.1],[7,24,1],[2.6,36,.9],[23,37,1]])cornBit(p,x,y,s);p.outline('auto');}});
// the way in: a dark place between two trunks, with a light in it that will not hold still
defObj('fi_gap',{w:1,h:1,z:0,draw(g,x,y,t){const im=once.gap||(once.gap=pxCanvas(40,40,p=>{const L=['#17472f','#1f5f38','#2f7f42','#46a04c','#63bc58'];p.ell(20,24,10,13,'#101c30');p.rect(10,24,21,15,'#101c30');p.ell(20,27,7,10,'#080e1e');p.rect(13,27,15,12,'#080e1e');
      p.limb([[9,39],[8,30],[10,22]],2.4,1.6,'#6a4630');p.limb([[31,39],[32,29],[30,21]],2.2,1.6,'#5a3a2a');for(let i=0;i<15;i++){const a=Math.PI*.96+i/14*Math.PI*1.08,h=hash2(i,6),x=20+Math.cos(a)*(12+h*2.6),y=23+Math.sin(a)*(13.4+h*2);p.ball(x,y,4+h*2,3.4+h*1.4,L);p.set(x-1,y-2,L[4]);}
      for(const[x,h]of[[10,6],[12,4],[15,3],[25,3],[28,5],[30,6],[20,2]]){p.line(x,39,x-1,39-h,L[2]);p.line(x+1,39,x+2,40-h,L[3]);}p.outline('auto');}));
    g.drawImage(im,x-12,y-38);const n=Math.floor(t/4),b=hash2(n,2);g.save();g.globalCompositeOperation='lighter';g.fillStyle='#8fa6e0';g.globalAlpha=.12+b*.2;g.beginPath();g.ellipse(x+8,y-10,4.6+b,8,0,0,7);g.fill();g.globalAlpha=.3+b*.45;g.fillStyle='#fff0cc';g.beginPath();g.ellipse(x+8,y-13,2.2,3.2,0,0,7);g.fill();for(let i=0;i<4;i++){g.globalAlpha=(.05+b*.06)*(1-i*.2);g.fillRect(x+3-i*2,y+i*3,10+i*4,3);}g.restore();}});
const AFTER=[['fi_m1',"The shoe *missed!* Four cars full of bugs breathe out."],['fi_m2',"Somebody in the back row is crying. It's the slug."],['fi_m3','"*Too fast*," says the cricket. "I couldn\'t follow it."']];
async function pickFilm(s){const F='firefly',o={pic:'bug:firefly',name:'FIREFLY'};
  const met=flag('fi_m0');setFlag('fi_m0');const k=await s.choose(F,met?'':"*Shhh!* You're late. ...Fine, *you* pick the movie.",['The scary one','The love story','The car chase','Nothing right now'],o);if(k<0||k>2)return;
  await showFilm(s,k);setFlag(AFTER[k][0]);await s.read(AFTER[k][1]);
  if(!foundIt('fi_movie'))await s.found('fi_movie');
  else if(AFTER.every(a=>flag(a[0]))&&!flag('fi_m4')){setFlag('fi_m4');await s.say(F,"That's all three. Take a *snack* for the walk home.",o);await s.give('berry',2);}}
const carTalk=(id,name,L)=>async s=>s.say(id,L,{pic:'bug:'+id,name});
defMap('fi_drivein',{name:'THE SMALLEST DRIVE-IN',theme:'forest',music:'night',bg:'forest',start:[7,12],startDir:'up',gates:{in:[7,12]},light:'#6a70b0',weather:'fireflies',nocompanion:true,
  rows:['TTTTTTTTTTTTTTTT','TTTTTTTTTTTTTTTT','TTTTTTTTTTTTTTTT','TTTTTTTTTTTTTTTT','TT............TT','TT............TT','TT............TT','TT............TT','TT............TT','TT............TT','TTTT........TTTT','TTTTTT....TTTTTT','TTTTTTT..TTTTTTT','TTTTTTTTTTTTTTTT'],
  objects:[['fi_sheet',5,4,{}],['fi_projector',7,8,{label:'Talk',talk:pickFilm}],
    ['fi_car',3,6,{v:0,who:['ladybug','ladylarva'],label:'Talk',talk:carTalk('ladybug','LADYBUG','The baby thinks the shoe is a *bird*. Don\'t tell him.')}],
    ['fi_car',11,6,{v:1,left:true,who:['cricket'],label:'Talk',talk:carTalk('cricket','CRICKET',"I've seen the scary one *nine* times. I still jump. ...I'm a cricket.")}],
    ['fi_car',4,8,{v:2,who:['slug'],label:'Talk',talk:carTalk('slug','SLUG',"I came for the car chase. It's a little *fast* for me.")}],
    ['fi_car',10,8,{v:0,c:3,left:true,who:['monarch'],label:'Talk',talk:carTalk('monarch','MONARCH',"I'm not crying. I have something in one of my *twelve thousand* eyes.")}],
    ['fi_cornbox',12,4,{label:'Look',talk:async s=>{await s.read('You take one piece. A tiny voice says *"Hey! I live in there!"*');}}],
    ['fi_corn',11,5,{}],['fi_corn',9,6,{n:1}],['fi_corn',8,9,{n:2}],['fi_corn',6,10,{}],['fi_corn',8,11,{n:3}],['mushroom_s',2,4,{}]],
  exits:[{x:7,y:13,w:2,h:1,to:'hivemeadow',at:[50,2],dir:'down',fixed:true}]});
extendMap('hivemeadow',{objects:[['fi_gap',50,1,{if:day5}],...[[48,14],[51,12],[50,10],[51,8],[50,6],[51,4],[50,3]].map((q,i)=>['fi_corn',q[0],q[1],{n:i,if:day5,label:'Look',text:i<5?'*Popcorn*. Out here?':'More *popcorn*. It goes in between the trees.'}])],
  exits:[{x:50,y:1,to:'fi_drivein',at:'in',dir:'up',if:day5}]});
defFind('fi_movie',{map:'fi_drivein',at:[7,8],name:'THE SMALLEST DRIVE-IN',pic:once('pmovie',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#1c2448');for(let i=0;i<9;i++)p.set(hash2(i,4)*38,hash2(i,5)*10,'#8890c0');p.limb([[4,30],[5,5]],1,1,'#8a6a4c');p.limb([[33,30],[32,5]],1,1,'#8a6a4c');p.rect(5,6,28,19,'#fbf0d8');p.rect(5,24,28,1,'#c8b898');p.ell(14,20,4,3,'#261c2c');p.ell(18,20,2,2,'#261c2c');p.poly([[19,6],[27,6],[27,11],[32,13],[32,16],[19,16]],'#64525a');p.rect(0,30,38,8,'#121830');p.ell(9,32,6,5,'#0a0c1c');p.ell(28,33,7,5,'#0a0c1c');p.line(6,28,4,24,'#0a0c1c');p.line(11,28,13,24,'#0a0c1c');})),
  note:"You followed a trail of popcorn and found bugs in toy cars, watching a movie on a handkerchief. You weren't allowed to talk."});

// ═════════════ THE DROP ═════════════
// In the coat room of the Hive a bee sits in front of one drop of honey. It has been about to fall for a long time.
const drip={fall:-1,look:0,splat:-99,push:0};
/** How long the drop hangs, in pixels. After it fell the next one starts, and it grows a little while you walk about. */
const dripLen=()=>foundIt('fi_drip')?clamp(3+(G.stats.steps-(+G.flags.fi_dripat||0))/90,3,17):19+drip.push;
defObj('fi_drip',{w:1,h:1,solid:true,size:[30,54],draw(g,x,y,t){const X=x+8,im=once.dripstand||(once.dripstand=pxCanvas(44,62,p=>{const W=ramp('#a8703c'),H=ramp('#f0b030');p.limb([[9,58],[9,8]],2.4,1.8,W);p.limb([[9,9],[24,7]],1.9,1.6,W);p.limb([[9,18],[16,9]],1.1,1.1,W);p.rect(3,57,14,3,W[2]);p.rect(3,57,14,1,W[4]);
      p.ball(25,11,9,6.4,H);p.clip();for(const[a,b]of[[19,8],[25,8],[31,8],[22,13],[28,13]]){p.ell(a,b,2.4,2.2,H[0]);p.ell(a,b,1.6,1.4,'#8a4a14');p.set(a-1,b-1,'#fff0a0');}p.unclip();p.outline('auto');p.rect(6,26,8,11,'#fff8e8');p.rect(6,26,8,1,'#c8483c');for(let i=0;i<4;i++)p.rect(7,29+i*2,i===3?3:6,1,'#a89cb0');p.set(10,25,'#c8a040');}));
    g.fillStyle='rgba(90,40,10,.28)';g.beginPath();g.ellipse(x+12,y-1,17,3.4,0,0,7);g.fill();g.drawImage(im,x-10,y-61);
    const cx=x+15,top=y-45,L=dripLen(),on=drip.fall>=0,f=on?drip.fall:0,len=on?Math.max(2,5-f*.2):L+Math.sin(t*.04)*.7;
    // the thread, and the fat end of it
    const w=i=>{const u=i/len;return Math.max(1,Math.round(lerp(4,1,Math.min(1,u*2.2))+(u>.55?Math.sin((u-.55)/.45*Math.PI*.86)*4.4:0)));};for(let i=0;i<=len;i++){const q=w(i);g.fillStyle='#8a4a10';g.fillRect(cx-(q>>1)-1,top+i,q+2,1);}g.fillStyle='#8a4a10';if(!on)g.fillRect(cx-1,Math.round(top+len+1),2,1);for(let i=0;i<=len;i++){const q=w(i);g.fillStyle='#f0a820';g.fillRect(cx-(q>>1),top+i,q,1);g.fillStyle='#ffe070';g.fillRect(cx-(q>>1),top+i,1,1);}
    if(!on&&t%80<40){g.fillStyle='#fffbe0';g.fillRect(cx-1,Math.round(top+len-3),1,2);}
    if(on&&f<13){const Y=top+19+f*f*.12;g.fillStyle='#8a4a10';g.fillRect(cx-4,Y-4,8,9);g.fillRect(cx-3,Y-6,6,12);g.fillStyle='#f0a820';g.fillRect(cx-3,Y-4,6,8);g.fillStyle='#ffe888';g.fillRect(cx-2,Y-3,2,3);}
    const jar=once['dripjar'+(on&&f>12||foundIt('fi_drip')?1:0)]||(once['dripjar'+(on&&f>12||foundIt('fi_drip')?1:0)]=pxCanvas(24,16,p=>{p.ell(12,11,8.6,3.6,'#a8d0e0');p.rect(3,5,18,6,'#c8e8f0');p.ell(12,10.6,7.6,2.8,'#e0f6fa');if(on&&f>12||foundIt('fi_drip')){p.ell(12,10,5,2.2,'#d88818');p.ell(11.4,9.4,3.8,1.4,'#f8c040');p.set(10,9,'#fff4b0');}p.ell(12,5,9,2.4,'#f4fcff');p.ell(12,5.2,7.4,1.5,'#b8dcea');p.rect(5,7,1,4,'#ffffff');p.outline('auto');}));g.drawImage(jar,x+3,y-15);}});
/** Her chair is a thimble. She brought sandwiches. */
defObj('fi_dripseat',{w:1,h:1,solid:false,draw(g,x,y){g.drawImage(once.dseat||(once.dseat=pxCanvas(34,18,p=>{const S=ramp('#a8b4c8');p.poly([[13,5],[25,5],[27,15],[11,15]],S[2]);p.poly([[13,5],[16,5],[14,15],[11,15]],S[4]);p.poly([[23,5],[25,5],[27,15],[24,15]],S[1]);for(let j=0;j<3;j++)for(let i=0;i<4;i++)p.set(14+i*3+(j&1),8+j*2.4,S[1]);p.ell(19,5,6,1.8,S[3]);p.rect(2,8,6,8,'#d8483c');p.rect(2,8,2,8,'#f08070');p.rect(2,6,6,3,'#f0e8dc');p.rect(2,11,6,1,'#fff4e0');p.outline('auto');})),x-11,y-22);}});
const DB={pic:'bug:honeybee',name:'A VERY PATIENT BEE'};
const dripTalk=async s=>{const say=t=>s.say('fi_dripbee',t,DB),me=World.ent('fi_dripbee'),wt=async(a,b)=>{await s.wait(a);if(b)drip.push=b;};
  if(foundIt('fi_drip')){await say(+G.flags.fi_dripsaid?pick(["Can't talk. I am *not* looking away. Not ever again.",'*Shh.* I think it moved.','I blinked an hour ago. I *regret* it.']):"There's already a new one! Only *six* more years.");setFlag('fi_dripsaid');return;}
  const met=flag('fi_dripmet');setFlag('fi_dripmet');if(await s.choose('fi_dripbee',met?'*Shh.* It\'s about to *fall*.':'*Shh!* I have been watching this drop for *six years*. It\'s about to *fall*.',['Watch it with her','Leave her alone'],Object.assign({cancel:1},DB))!==0)return;
  s.music(null);await wt(90,1);s.sfx('tick',{v:.3});await wt(60,2);s.sfx('tick',{v:.3});await s.emote('fi_dripbee','!',50);await wt(40,3);
  await say('Hold on. My foot is asleep. No, the *other* one. No, the other *other* one.');if(me)me.dir='left';drip.look=1;await wt(36,4);for(drip.fall=0;drip.fall<40;drip.fall++){if(drip.fall===12){s.sfx('drip');s.sfx('bubble',{v:.5});World.burst(8*TS+15,36*TS+6,'drop',10,{c:'#f8c040'});}await s.wait(1);}
  await wt(30);await s.emote('fi_dripbee','?',40);if(me)me.dir='right';await wt(30);await say('What was that *noise?*');await wt(50);await say('It *fell?* ...Was it *good?*');
  setFlag('fi_dripat',G.stats.steps);drip.fall=-1;drip.push=0;s.mapMusic();await s.found('fi_drip');await s.give('honey',1);};
extendMap('hive',{objects:[['fi_drip',9,36,{if:c5Awake,label:'Look',talk:dripTalk}],['fi_dripseat',7,36,{if:c5Awake,solid:true}]],npcs:[{id:'fi_dripbee',name:DB.name,sprite:'x',bugSprite:'honeybee',x:7,y:35,dir:'right',noturn:true,if:c5Awake,talk:dripTalk}]});
defFind('fi_drip',{map:'hive',at:[9,36],name:'THE DROP',pic:once('pdrip',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#fbe2a0');for(const[x,y]of[[4,30],[14,34],[30,32],[36,22],[2,18]])p.ring(x,y,7,6,'#f0c468');const H=ramp('#f0a820');p.ball(19,2,17,8,H);for(const[a,b]of[[8,2],[15,4],[23,4],[30,2]]){p.ell(a,b,2.6,2.2,'#8a4a14');}p.limb([[19,9],[19,20]],2.6,1,H);p.ball(19,25,4.6,5.4,H,{spec:true});p.set(17,22,'#fffbe0');p.set(17,23,'#fffbe0');p.outline('auto');})),
  note:'A bee waited six years to see one drop of honey fall. It fell. You saw it. She was looking at her foot.'});

// ═════════════ A SLICE OF BIRTHDAY CAKE ═════════════
// An ant sets out with it from the picnic. The desert is a long way off, and the cake smells very good.
const cakePic=n=>once['cake'+n]||(once['cake'+n]=pxCanvas(24,22,p=>{const S=ramp('#e8b868'),I=['#e8a0b8','#f4c0d0','#fbdce6','#ffffff'];
  if(n===0){p.poly([[2,9],[14,3],[22,8],[22,18],[8,20]],S[2]);p.poly([[2,9],[8,12],[8,20],[2,16]],S[3]);p.poly([[8,12],[22,8],[22,18],[8,20]],S[2]);p.poly([[8,15],[22,11],[22,13],[8,17]],'#fff4e8');p.poly([[2,12],[8,15],[8,17],[2,14]],'#ffffff');p.poly([[2,8],[14,2],[22,7],[8,11]],I[2]);p.poly([[8,11],[22,7],[22,10],[8,14]],I[1]);p.poly([[2,8],[8,11],[8,14],[2,11]],I[2]);for(const x of[10,14,18])p.rect(x,12-(x-8)*.3,2,3,I[1]);p.line(4,8,13,3.6,I[3]);p.ball(13,4,2.6,2.6,'#e03848');p.set(12,3,'#ffd0d0');p.set(13,1,'#58a848');p.set(14,1,'#58a848');}
  else if(n===1){p.poly([[6,11],[14,7],[20,10],[20,18],[10,20],[7,17]],S[2]);p.poly([[10,14],[20,11],[20,13],[10,16]],'#fff4e8');p.poly([[6,10],[14,6],[20,9],[10,12]],I[2]);p.poly([[10,12],[20,9],[20,11],[10,14]],I[1]);p.ell(7,13,2.4,2.6,null);p.ell(6,17,2.6,2.2,null);p.ball(14,7,2.6,2.6,'#e03848');p.set(13,6,'#ffd0d0');p.set(14,4,'#58a848');}
  else{p.ball(12,18,3.4,2.4,S);p.rect(10,16,4,1,I[2]);p.rect(12,8,1,7,'#5ab0e0');p.set(12,10,'#ffffff');p.set(12,13,'#ffffff');}p.outline('auto');}));
const walkOff={k:0,from:null};
/** An ant with something too big on its back. n: how much cake is left */
defObj('fi_cakeant',{w:1,h:1,solid:false,draw(g,x,y,t,o){const n=o.o.n,off=walkOff.from===n?walkOff.k:0,sway=off?0:Math.round(Math.sin(t*.03)*3),L=o.o.dir==='left'?-1:1,cx=x+8+sway+off*L,step=off?(t>>2)&1:(t>>4)&1,b=off?(t>>2)&1:0;
    g.fillStyle='rgba(20,16,50,.22)';g.beginPath();g.ellipse(cx,y-2,6,2.2,0,0,7);g.fill();bugpic(g,'desertant',cx,y-1,L>0?'right':'left',step);if(n<2)g.drawImage(cakePic(n),Math.round(cx-12-L*2),Math.round(y-30+b+(off?0:Math.sin(t*.06)>.7?1:0)));}});
async function carryOn(s,n,far=90){walkOff.from=n;walkOff.k=0;for(let i=0;i<far;i++){walkOff.k+=.7;if(i%14===0)s.sfx('step',{v:.25,r:1.8});await s.wait(1);}}
const ANT={pic:'bug:desertant',name:'ANT'},A1='desertant';
extendMap('hivemeadow',{objects:[['fi_cakeant',35,48,{n:0,label:'Talk',if:()=>day5()&&!flag('fi_cake1')&&!flag('fi_cake2')&&!flag('fi_cake3'),talk:async s=>{
  await s.say(A1,"It's my sister's *birthday!* She lives in the desert. ...I'm not even *hungry*.",ANT);await carryOn(s,0);setFlag('fi_cake1');walkOff.from=null;}}]]});
extendMap('wreckage',{objects:[['fi_cakeant',27,45,{n:1,label:'Talk',if:()=>!flag('fi_cake2')&&!flag('fi_cake3'),talk:async s=>{
  await s.say(A1,flag('fi_cake1')?"The cake? It's fine. It's a *travel size* now.":'This cake is for my sister. It was *bigger* this morning.',ANT);await carryOn(s,1);setFlag('fi_cake2');walkOff.from=null;}}]]});
const flame=(g,x,y,t)=>{const h=2+((t>>3)%3);g.fillStyle='#f89030';g.fillRect(x-1,y-h,3,h+1);g.fillStyle='#fff0a0';g.fillRect(x,y-h+1,1,h);if((t>>3)&1){g.fillStyle='#f8c040';g.fillRect(x,y-h-1,1,1);}};
defObj('fi_party',{w:2,h:1,solid:false,light:{x:16,y:-12,r:36,c:'#ffd890',flicker:1},draw(g,x,y,t){const im=once.party||(once.party=pxCanvas(48,40,p=>{p.line(5,36,5,12,'#a87848');p.line(43,36,43,12,'#a87848');p.curve(5,12,24,20,43,12,'#f4ecd8');[[10,'#e8604c'],[17,'#f0c840'],[24,'#58b8a0'],[31,'#6a90e8'],[38,'#d868b0']].forEach(([a,c],i)=>{const y0=[14,16,16,16,14][i];p.poly([[a-2.6,y0],[a+3,y0],[a,y0+6]],c);p.set(a-1,y0+1,'#ffffff');});p.outline('auto');
      p.ell(24,35,9,3.4,'#7a4c34');p.ell(24,34,9,3,'#e8e4f0');p.ell(24,33.6,6.6,2,'#ffffff');}));
    g.fillStyle='rgba(20,16,50,.2)';g.beginPath();g.ellipse(x+16,y-1,20,3,0,0,7);g.fill();g.drawImage(im,x-8,y-40);if(!flag('fi_cakeout')){g.drawImage(cakePic(2),x+4,y-25);flame(g,x+16,y-17,t);}
    for(const[q,id,d,f]of[[2,'desertant','right',0],[30,'desertant','left',5]]){const j=Math.max(0,Math.sin(t*.1+f))*2.4;bugpic(g,id,x+q,y-1-j,d,(t+f*3>>4)&1);g.fillStyle=q<9?'#e8604c':'#f0c840';const hx=Math.round(x+q+(d==='right'?4:-5)),hy=Math.round(y-12-j);for(let w=0;w<3;w++)g.fillRect(hx-2+w,hy-w*2,5-w*2,2);g.fillStyle='#fff';g.fillRect(hx,hy-5,1,1);g.fillRect(hx-1,hy,1,1);g.fillRect(hx+1,hy-2,1,1);}}});
extendMap('joadsrest',{objects:[['fi_party',9,42,{label:'Look',if:()=>flag('fi_cake1')||flag('fi_cake2'),talk:async s=>{
  if(flag('fi_cake3'))return s.say(A1,'Next year I\'m bringing her a *rock*. Nobody eats a rock.',ANT);
  const S_=Object.assign({},ANT,{name:'SISTER'}),c=await s.choose(A1,"It's so *small!* Was it always this small?",['It was always that small','It was HUGE'],S_);
  if(c===0)await s.say(A1,'Then it came a *long* way for its size. I love it.',S_);else{await s.say(A1,'...It was a really long *walk*.',ANT);s.sfx('squeak');}
  s.sfx('gust',{v:.4});setFlag('fi_cakeout');s.burst([9,41],'star',12);await s.wait(20);setFlag('fi_cake3');await s.give('berry',1);await s.found('fi_cake');}}]]});
defFind('fi_cake',{map:'joadsrest',at:[9,42],flags:{fi_cake1:1,fi_cake2:1},name:'THE LONG WALK OF THE CAKE',pic:once('pcake',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#f0d8a0');p.ell(30,6,5,5,'#fff4c8');p.rect(0,29,38,9,'#dcb878');for(let i=0;i<5;i++)p.rect(2+i*7,33+i%2,2,1,'#b08850');p.poly([[7,16],[21,8],[31,14],[31,24],[14,27]],'#e8b868');p.poly([[7,16],[14,19],[14,27],[7,23]],'#f4d090');p.poly([[14,21],[31,17],[31,19],[14,23]],'#fff8f0');p.poly([[7,15],[21,7],[31,13],[14,18]],'#fbdce6');p.poly([[14,18],[31,13],[31,16],[14,21]],'#f4b8cc');p.ball(20,9,3.4,3.2,'#e03848');p.set(19,8,'#ffffff');p.rect(20,5,2,1,'#58a848');p.ell(14,31,3,2.4,'#8a3c24');p.ell(19,30,2.4,2,'#8a3c24');p.ell(24,30,3,2.8,'#a04c2c');p.set(25,29,'#ffffff');p.line(26,27,29,25,'#6a2c1c');for(const x of[13,18,22])p.line(x,32,x-1,35,'#6a2c1c');})),
  note:"An ant carried a slice of birthday cake to its sister in the desert. It got hungry on the way. By the end the cake was a crumb. She liked it anyway."});

// ═════════════ BUG RADIO ═════════════
// Somebody in the beekeepers' house built it into a matchbox. It only gets stations for bugs.
const STATIONS=[
  {at:.06,n:'ANT TRAFFIC',t:'"There is a *leaf* on the main road. Go around the leaf. I repeat: go *around* the leaf."',s:'chirp'},
  {at:.24,n:'MOTH SONGS',t:'"Oh, *lamp.* Oh, oh, *lamp.* Lamp, lamp, lamp." It is number one again.',s:'bell'},
  {at:.42,n:'MAYFLY NEWS',t:'"Good morning! Here is the news. ...That is all we had time for. *Good night, everybody.*"',s:'ding'},
  {at:.6,n:'PILLBUG BOWLING',t:'"He curls up. He rolls. It is a *STRIKE!* And he is... yes! He is getting up! He is *fine!*"',s:'crowd'},
  {at:.78,n:'SLEEP WITH A SLUG',t:'"Hello. This... is... the... *slow*..." You wait. That is the whole show.',s:'snore'},
  {at:.97,n:'THE BIG PRIZE',win:1,s:'fanfare'}];
const radioPic=once('radio',()=>pxCanvas(176,112,p=>{const W=ramp('#b8703c'),R=ramp('#d8483c');p.gpoly([[14,26],[162,26],[166,30],[166,100],[162,104],[14,104],[10,100],[10,30]],W);p.rect(12,28,152,2,W[4]);p.rect(12,100,152,3,W[0]);for(let i=0;i<7;i++)p.curve(14,38+i*10,80,35+i*10+(i&1)*3,162,39+i*10,W[1]);
  p.ell(48,66,31,31,W[0]);p.ell(48,66,29,29,'#3c2430');p.ell(48,66,27,27,'#e8cc98');p.clip();for(let y=38;y<95;y+=3)for(let x=20;x<78;x+=3)if((x-48)**2+(y-66)**2<700)p.rect(x+((y/3)&1),y,1,1,'#a07c50');p.unclip();p.ring(48,66,29,29,'#f0b838',2);
  p.rect(88,38,68,26,'#3c2430');p.rect(90,40,64,22,'#fff0c0');p.rect(90,40,64,3,'#fffbe4');for(let i=0;i<=16;i++)p.rect(93+i*3.6,54,1,i%4?3:6,'#8a5430');for(let i=0;i<6;i++)p.rect(95+i*10.6,46,4,3,['#e05848','#f0b030','#58a858','#4890d8','#9068c8','#e070a8'][i]);
  // buttons and pins from a sewing box
  p.ball(104,83,11,11,R);p.ell(104,83,7.6,7.6,R[1]);p.ell(103.4,82.4,7,7,R[2]);for(const[x,y]of[[101,80],[107,80],[101,86],[107,86]])p.ell(x,y,1.4,1.4,'#5c1c24');p.ball(138,83,11,11,'#4c90c8');p.ell(138,83,7.6,7.6,'#2c6098');p.ell(137.4,82.4,7,7,'#5ca4dc');for(const[x,y]of[[135,80],[141,80],[135,86],[141,86]])p.ell(x,y,1.4,1.4,'#1c3860');
  p.limb([[140,27],[156,4]],1,.8,'#c8d0dc');p.ball(157,3,2.6,2.6,'#f04858');p.rect(24,104,10,4,W[0]);p.rect(142,104,10,4,W[0]);p.outline('auto');}));
/** The dial. Left and right turn it, and so does a finger. Ends when the last station has said what it has to say. */
Scenes.register('fi_radio',{modal:true,enter(){this.v=.15;this.k=0;this.on=null;this.since=0;this.heard=new Set();},
  near(){return STATIONS.find(q=>Math.abs(q.at-this.v)<.035)||null;},
  update(){this.k++;if(Test.fast){Scenes.pop(true);return;}let d=(Input.held('right')?1:0)-(Input.held('left')?1:0);const h=Input.hold;for(const[b,n]of[['left',-1],['right',1]])if(Input.pressed(b)&&!Input.held(b))this.v=clamp(this.v+n*.05,0,1);if(h&&h.y<330){const u=clamp((h.x/2-32-90)/64,0,1);if(Math.abs(u-this.v)>.012)d=Math.sign(u-this.v);}
    if(d){this.v=clamp(this.v+d*.0055,0,1);if(this.k%7===0)Sfx('tick',{v:.3,r:1.6});}const q=this.near();if(q!==this.on){this.on=q;this.since=0;if(q)Sfx(q.s,{v:.5,r:q.s==='chirp'?1.4:1});else Sfx('static',{v:.2});}else this.since++;
    if(!q&&this.k%50===0)Sfx('static',{v:.12});if(q&&this.since===40){this.heard.add(q);}
    if(q&&q.win&&!d&&this.since>30){Scenes.pop(true);return;}if(Input.pressed('b')){Sfx('click');Scenes.pop(false);}},
  draw(){X.fillStyle='rgba(20,12,24,.78)';X.fillRect(0,0,GW,GH);const q=this.on,sh=q?Math.round(Math.sin(this.k*1.1)*.8):0;X.save();X.scale(2,2);X.translate(32,8+sh*.5);X.drawImage(radioPic(),0,0);X.fillStyle='#d82838';X.fillRect(Math.round(92+this.v*58),41,2,20);X.fillStyle='#ffb0a8';X.fillRect(Math.round(92+this.v*58),41,1,20);
    X.save();X.translate(138,83);X.rotate(this.v*7);X.fillStyle='#fff';X.fillRect(-1,-10,2,5);X.restore();if(q){for(let i=0;i<3;i++){const u=((this.k*.014)+i/3)%1;X.globalAlpha=1-u;X.fillStyle=['#fff0a0','#ffb0c0','#a0e8f0'][i];const nx=48+Math.sin(u*7+i*2)*9+i*9-9,ny=58-u*48;X.fillRect(nx,ny-4,1,5);X.fillRect(nx-2,ny,3,2);X.fillRect(nx+1,ny-4,2,1);}X.globalAlpha=1;}X.restore();
    UI.panel(18,252,GW-36,136,'box');if(q){H(q.n,GW/2,282,15,'#b83c30','center');if(!q.win)TW_(wrap(q.t.replace(/\*/g,''),GW-90,22),42,310,26,22,INK);else T('...',GW/2,320,24,INK,'center');}else T(this.k%60<30?'kssshhhh':'kssh... kssshhh',GW/2,322,22,'#8a7a90','center');UI.footer([['b','Turn it off']]);T(Input.mode==='touch'?'Slide a finger over the dial':'Left, right: turn the dial',GW-12,GH-7,20,'#d8dcec','right');}});
defObj('fi_radiobox',{w:1,h:1,size:[24,24],light:{x:8,y:-8,r:14,c:'#ffd070',a:.4},draw(g,x,y,t){const im=once.rbox||(once.rbox=pxCanvas(28,26,p=>{const W=ramp('#b8703c');p.rect(3,10,21,13,W[2]);p.rect(3,10,21,2,W[4]);p.rect(3,21,21,2,W[0]);p.rect(3,10,1,13,W[3]);p.ell(9.6,16.4,4.6,4.4,'#3c2430');p.ell(9.6,16.4,3.6,3.4,'#e8cc98');for(const[a,b]of[[8,15],[11,15],[8,18],[11,18]])p.set(a,b,'#a07c50');p.rect(15,12,8,4,'#fff0c0');p.rect(18,12,1,4,'#d82838');p.ball(17,19,1.6,1.4,'#d8483c');p.ball(21,19,1.6,1.4,'#4c90c8');p.line(21,10,25,3,'#c8d0dc');p.ball(25,2.4,1.2,1.2,'#f04858');p.outline('auto');}));
    g.fillStyle='rgba(60,30,20,.25)';g.beginPath();g.ellipse(x+8,y-1,12,2.6,0,0,7);g.fill();g.drawImage(im,x-6,y-24+(t%46<8?-1:0));for(let i=0;i<2;i++){const u=((t+i*60)%120)/120;g.globalAlpha=Math.min(1,(1-u)*1.5);g.fillStyle=i?'#e86a9c':'#4878d8';const X0=Math.round(x+4+Math.sin(u*7+i*2)*4),Y0=Math.round(y-20-u*22);g.fillRect(X0,Y0-4,1,5);g.fillRect(X0-2,Y0,3,2);g.fillRect(X0+1,Y0-4,2,1);}g.globalAlpha=1;}});
extendMap('beehouse',{objects:[['fi_radiobox',8,2,{label:'Listen',talk:async s=>{const old=foundIt('fi_radio'),V={pic:null,name:'THE RADIO'};if(!old&&!flag('fi_radio')){await s.read('A radio, made out of a *matchbox*. You put your ear on the floor.');setFlag('fi_radio');}s.sfx('click');
  const win=await s.scene('fi_radio');if(!win)return;if(old)return s.say('fi_radio',pick(['And the winner is... *not you!* You already won. *Hang up.*','Our next prize is a *crumb.* It is a big one. Call now!']),V);
  await s.say('fi_radio','And the winner is... the *GIANT ON THE KITCHEN FLOOR!*',V);await s.emote('player','!',40);s.sfx('applause');s.burst([8,2],'star',14);await s.wait(30);s.sfx('roll');await s.wait(20);await s.give('berry',1);await s.found('fi_radio');}}]]});
defFind('fi_radio',{map:'beehouse',at:[8,2],name:'BUG RADIO',pic:once('pradio',()=>{const c=makeCanvas(76,76),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#f4dca8';g.fillRect(0,0,76,76);g.fillStyle='#d8a868';g.fillRect(0,56,76,20);g.drawImage(radioPic(),6,14,82,52);return c;}),
  note:'There is a radio in a matchbox at the beekeepers\' house. All the shows are for bugs. The bowling is good. You won a berry.'});

// ═════════════ BUBBLE WRAP ═════════════
// Somebody in the hold rolled out a sheet of it. You have feet.
const WX=3,WY=6,WW=5,WH=2,popped=new Set();let wrapDone=false;
defObj('fi_wrap',{w:1,h:1,flat:true,solid:false,draw(g,x,y,t,o){const k=o.x+','+o.y,p0=popped.has(k),v=(p0?1:0)+(o.o.e||''),im=once['bw'+v]||(once['bw'+v]=pxCanvas(16,16,p=>{p.rect(0,0,16,16,'#a8cfe4');p.rect(0,0,16,16,'#9cc4dc');if(o.o.e==='l')p.rect(0,0,1,16,'#e8f8ff');if(o.o.e==='r')p.rect(15,0,1,16,'#6890b0');
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const cx=2.6+i*5.3+(j&1?1:0)-.4,cy=2.8+j*5.2;if(p0){p.ell(cx,cy,2,1.9,'#88b0cc');p.line(cx-1.6,cy-.6,cx+1.4,cy+.8,'#b8dcec');p.line(cx-1,cy+1.2,cx+1.2,cy-1,'#7098b8');}else{p.ell(cx,cy,2.2,2.1,'#7aa4c4');p.ell(cx-.2,cy-.3,1.8,1.7,'#c8e8f6');p.set(cx-1,cy-1,'#ffffff');p.set(cx,cy-1,'#ffffff');p.set(cx+1,cy+1,'#a4cce0');}}}));
    g.drawImage(im,x,y-16);if(o.y===WY+WH-1){g.fillStyle='rgba(16,20,48,.35)';g.fillRect(x,y,16,1);}}});
defObj('fi_wraproll',{w:1,h:2,size:[20,44],solid:true,oy:2,art(p){const r=['#5c84a8','#84b0cc','#a8d0e4','#cceaf6','#f0fbff'];p.ell(10,39,8.4,4,'#4c7090');p.grect(1,8,18,31,r.slice().reverse(),{horiz:true});p.ell(10,39,9,3.6,r[1]);for(let j=0;j<6;j++)for(let i=0;i<4;i++){const x=3.4+i*4.4,y=13+j*4.8+(i&1)*1.6;p.ell(x,y,1.6,1.5,r[i>2?1:i>1?2:3]);p.set(x-.6,y-.8,'#ffffff');}p.ell(10,8,9,4,'#e8f8ff');p.ell(10,8,7.4,3,'#b8d8e8');p.ell(10,8,5,2,'#8cb4cc');p.ell(10,8,3.2,1.4,'#c89060');p.ell(10,8.2,2,.9,'#5a3a28');p.outline('auto');}});
{const m=MAPS.shiphold,u=m.onStep;m.onStep=function(x,y){if(u)u.call(this,x,y);const k=x+','+y;if(x<WX||y<WY||x>=WX+WW||y>=WY+WH||popped.has(k))return;popped.add(k);for(let i=0;i<3;i++)Sfx('pop',{v:.8,r:1+hash2(x*3+i,y)*.9,in:i*.055});World.burst(x*TS+8,y*TS+12,'star',3,{c:'#e8f8ff',v:.7,life:16});
  if(popped.size===WW*WH&&!Script.running){popped.add('x');Script.run(async s=>{await s.wait(20);if(foundIt('fi_wrap')){s.sfx('win',{v:.5});return;}await s.read('*All* of it. You feel better than you have all day.');await s.found('fi_wrap');});}};
  m.enter.push({run:async()=>{popped.clear();}});}
extendMap('shiphold',{objects:[...Array.from({length:WW*WH},(_,i)=>['fi_wrap',WX+i%WW,WY+Math.floor(i/WW),{e:i%WW===0?'l':i%WW===WW-1?'r':''}]),['fi_wraproll',WX+WW,WY,{label:'Unroll',talk:async s=>{if(popped.size<WW*WH)return s.read('A roll of *bubble wrap*, as tall as you.');s.sfx('paper');s.sfx('roll');await s.wait(16);popped.clear();s.burst([WX+2,WY+1],'star',14,{c:'#e8f8ff'});await s.read('*Nobody* saw that.');}}]]});
defFind('fi_wrap',{map:'shiphold',at:[WX,WY],quest:'c6_hold',flags:{ch06_door:1},name:'ALL OF THE BUBBLE WRAP',pic:once('pwrap',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#9cc4dc');for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=5+i*9.4+(j&1?2:0),y=5+j*9.4,d=(i*3+j*5)%4===0;if(d){p.ell(x,y,3.6,3.4,'#88b0cc');p.line(x-3,y-1,x+2,y+2,'#c0e0ee');p.line(x-1,y+2,x+2,y-2,'#6890b0');}else{p.ell(x,y,4,3.8,'#6c98ba');p.ell(x-.4,y-.6,3.4,3.2,'#c0e2f2');p.ell(x-1.4,y-1.8,1.4,1.1,'#ffffff');p.set(x+2,y+2,'#90bcd4');}}})),
  note:'You found a sheet of bubble wrap on the floor of a spaceship. You stepped on every single bubble. No regrets.',
  tryIt:async()=>{popped.clear();for(let i=0;i<WW*WH;i++){World.place(World.player,WX+i%WW,WY+Math.floor(i/WW));World.map.onStep(WX+i%WW,WY+Math.floor(i/WW));await Test.run(1,false);}await Test.settle();}});

// ═════════════ THE ROCK THAT GOES FOR WALKS ═════════════
// It never moves while anybody looks. Come back later and it is farther along, with a longer line behind it.
const RX=[36,38,40,42],RY=51,rocky={k:0};
const stoneAt=()=>flag('fi_rock')?Math.min(3,(flag('fi_rock')||1)-1):0;
/** If you were away long enough, it has been for a walk */
function rockWalk(){if(!flag('fi_rock')||stoneAt()>=3||G.stats.steps-(flag('fi_rockN')||0)<220)return;setFlag('fi_rock',flag('fi_rock')+1);setFlag('fi_rockN',G.stats.steps);}
defObj('fi_stone',{w:1,h:1,size:[24,22],solid:true,oy:1,draw(g,x,y,t,o){const im=once.stone||(once.stone=pxCanvas(24,22,p=>{const r=ramp('#8c7c88');p.gpoly([[2,19],[3,11],[8,5],[15,4],[20,9],[22,18],[20,20],[4,20]],r,{from:[4,4],to:[20,20]});p.poly([[8,5],[15,4],[17,9],[9,10]],r[4]);p.poly([[3,11],[8,5],[9,10],[6,16],[2,18]],r[3]);p.poly([[17,9],[20,9],[22,18],[18,19]],r[1]);p.line(9,10,11,15,r[1]);p.line(11,15,9,19,r[1]);p.line(17,9,16,14,r[1]);p.set(12,7,'#ffffff');p.set(13,6,'#ffffff');p.rect(5,19,14,1,r[0]);p.outline('auto');}));
    g.fillStyle='rgba(60,30,40,.25)';g.beginPath();g.ellipse(x+9,y-1,12,3,0,0,7);g.fill();g.drawImage(im,Math.round(x-4+(stoneAt()===o.o.i?rocky.k:0)),y-21);}});
defObj('fi_trail',{w:1,h:1,flat:true,solid:false,draw(g,x,y,t,o){const im=once['trail'+(o.o.s||0)]||(once['trail'+(o.o.s||0)]=pxCanvas(16,16,p=>{const n=o.o.s;for(let i=n?4:0;i<16;i++){const w=Math.round(Math.sin((i+x)*.39));p.rect(i,7+w,1,6,'#d08a4c');p.set(i,6+w,'#f4bc7c');p.set(i,7+w,'#b06c38');p.set(i,8+w,'#c07a40');p.set(i,13+w,'#f8cc90');}}));g.drawImage(im,x,y-16);}});
const pebble=pxCanvas(12,10,p=>{p.ball(6,6,3.6,3,ramp('#a890a0'));p.set(5,4,'#ffffff');p.outline('auto');});
defObj('fi_rockwife',{w:2,h:1,solid:true,draw(g,x,y){const im=once.wife||(once.wife=pxCanvas(24,24,p=>{const r=ramp('#b88468');p.gpoly([[3,21],[4,12],[9,4],[15,3],[20,10],[21,20],[18,22],[5,22]],r,{from:[4,4],to:[20,20]});p.poly([[9,4],[15,3],[16,9],[10,10]],r[4]);p.poly([[4,12],[9,4],[10,10],[7,17],[3,20]],r[3]);p.poly([[16,9],[20,10],[21,20],[17,21]],r[1]);p.line(10,10,12,16,r[1]);p.ell(18,4,2,2,'#f0a0c0');p.ell(15.6,3,1.6,1.6,'#f8c8d8');p.set(17,4,'#f8d048');p.outline('auto');}));
    g.fillStyle='rgba(60,30,40,.25)';g.beginPath();g.ellipse(x+21,y-1,12,3,0,0,7);g.fill();g.drawImage(im,x+10,y-22);if(flag('fi_rock')>=4)g.drawImage(pebble,x-1,y-9);}});
extendMap('wreckage',{enter:{run:async()=>{rocky.k=0;rockWalk();}},objects:[...[32,33,34,35].map((x,i)=>['fi_trail',x,RY,{s:i===0?1:0}]),...[36,37,38,39,40,41].map(x=>['fi_trail',x,RY,{if:()=>RX[stoneAt()]>x}]),
  ...RX.map((x,i)=>['fi_stone',x,RY,{i,label:'Look',if:()=>stoneAt()===i,talk:async s=>{
    if(!flag('fi_rock')){setFlag('fi_rock',1);setFlag('fi_rockN',G.stats.steps);const c=await s.choose(null,'A *rock*. The line in the sand looks as if it *walked* here.',['Stare at it','Look away']);if(c===0){await s.wait(70);await s.read('It is very *good* at not moving.');}
      else{s.face('player','down');await s.wait(40);s.sfx('dig',{v:.4,r:.6});for(let k=0;k<5;k++){rocky.k=k;await s.wait(5);}await s.wait(10);s.face('player',dirTo(World.player.x,World.player.y,x,RY));await s.read('Was it *there* before?');}return;}
    if(i===0)return s.read('It won\'t move while you are *looking*.');
    if(i<3){await s.read(i===1?'It is *not* where you left it.':'It\'s heading for that other rock. The one with the *flower*.');return void await s.found('fi_rock');}
    if(flag('fi_rockend'))return s.read('Two rocks and a pebble. You tell them they have a nice *family*.');
    setFlag('fi_rockend');await s.found('fi_rock');await s.read('Two rocks. And one very small *pebble*.');s.burst([x+1,RY],'heart',8);s.sfx('heart');await s.wait(30);await s.give('shinyrock',1);}}]),
  ['fi_rockwife',43,RY,{label:'Look',text:()=>flag('fi_rock')>=4?'The pebble is *asleep*. With a pebble, it is hard to tell.':'A rock with a *flower* on top. It has a nice view of the road.'}]]});
defFind('fi_rock',{map:'wreckage',at:[RX[1],RY],flags:{fi_rock:2,fi_rockN:-999},name:'A ROCK THAT GOES FOR WALKS',pic:once('procky',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#e8a868');p.rect(0,0,38,12,'#f8d8a0');p.rect(0,12,38,1,'#c88850');for(let i=0;i<24;i++){const w=Math.round(Math.sin(i*.4));p.rect(i,24+w,1,5,'#c07a40');p.set(i,23+w,'#f4bc7c');p.set(i,29+w,'#f8cc90');}const r=ramp('#8c7c88');p.poly([[17,32],[18,21],[23,13],[30,13],[35,20],[36,31],[34,33],[19,33]],r[2]);p.poly([[23,13],[30,13],[31,19],[24,20]],r[4]);p.poly([[18,21],[23,13],[24,20],[21,28],[17,31]],r[3]);p.poly([[31,19],[35,20],[36,31],[32,32]],r[1]);p.line(24,20,26,27,r[1]);})),
  note:"A rock in the desert keeps moving when nobody is looking. You turned around fast eleven times. It's faster."});

// ═════════════ THE CAMEL RIDE ═════════════
// The kind that stands outside a supermarket. One coin. There is a lever, and the top setting is a bad idea.
const ride={on:0,t:0,a:0,z:0,me:false};
const TILT=[-.34,-.17,0,.17,.34,.5];
const camelPart=(i,front)=>once['cam'+i+front]||(once['cam'+i+front]=pxCanvas(72,64,p=>{const a=TILT[i],R=(x,y)=>rot(x,y,a,34,46),C=ramp('#d8a058'),B=(x,y,rx,ry,c,o)=>{const[u,v]=R(x,y);p.ball(u,v,rx,ry,c,Object.assign({rot:a},o));},L=(pts,r0,r1,c)=>p.limb(pts.map(q=>R(q[0],q[1])),r0,r1,c),P=(pts,c)=>p.poly(pts.map(q=>R(q[0],q[1])),c);
  if(!front){L([[20,34],[17,44],[19,50]],2.6,1.8,ramp('#b88040'));L([[42,34],[46,43],[43,50]],2.6,1.8,ramp('#b88040'));L([[14,28],[9,33],[10,39]],1.2,.9,C);{const[u,v]=R(10,40);p.ball(u,v,2,2.4,ramp('#7a4a2c'));}B(30,31,17,9,C);B(21,22,7,7.4,C);B(39,22,7,7.4,C);B(21,17,3,2.4,ramp('#8a5830'));B(39,17,3,2.4,ramp('#8a5830'));p.outline('auto');}
  else{L([[45,32],[54,30],[57,20],[56,14]],4.4,3,C);L([[24,36],[24,45],[21,50]],2.8,2,C);L([[38,36],[38,45],[41,50]],2.8,2,C);for(const q of[[21,51],[42,51]]){const[u,v]=R(q[0],q[1]);p.ball(u,v,2.8,1.8,ramp('#7a4a2c'));}
    B(60,12,7,4.6,C);B(65,14,4,3.4,ramp('#ecc088'));P([[53,9],[51,3],[55,6]],C[2]);P([[56,8],[56,2],[59,6]],C[3]);
    P([[23,25],[37,25],[40,38],[30,42],[20,38]],'#c83848');P([[25,26],[35,26],[37,36],[30,39],[23,36]],'#e85a58');P([[28,28],[32,28],[33,34],[30,36],[27,34]],'#f8d048');for(let k=0;k<6;k++){const[u,v]=R(20+k*4,39+(k<3?k:5-k)*1.3);p.rect(u,v,2,3,k&1?'#f8d048':'#48b0a8');}
    P([[51,18],[60,20],[60,22],[51,20]],'#c83848');{const[u,v]=R(56,24);p.ball(u,v,1.8,1.8,ramp('#f8d048'));}p.outline('auto');
    {const[u,v]=R(61,10);p.rect(u-1,v-1,3,3,'#ffffff');p.rect(u,v,2,2,'#2a1c20');p.line(u-2,v-3,u+2,v-2,'#7a4a2c');}{const[u,v]=R(66,13);p.set(u,v,'#7a4a2c');}{const q=[[61,16],[64,17],[67,16]].map(q=>R(q[0],q[1]));p.path(q,'#7a3c2c');}const[c,d]=R(60,14);p.set(c,d,'#f0887c');p.set(c+1,d,'#f0887c');}}));
const rideBase=once('ridebase',()=>pxCanvas(60,34,p=>{for(let i=0;i<4;i++)p.ell(30,14-i*2.6,5-i*.3,2,i&1?'#8890a8':'#c8d0e0');p.rect(6,16,46,14,'#b83040');p.rect(6,16,46,3,'#e8605c');p.rect(6,27,46,3,'#7a1c34');p.rect(6,16,2,14,'#e8605c');p.rect(50,16,2,14,'#7a1c34');p.ell(29,16,21,3,'#f07868');p.ell(29,15.6,19,2.4,'#d84850');for(let i=0;i<9;i++){p.rect(9+i*5,19,2,2,'#f8d850');p.set(9+i*5,19,'#fff8d0');}p.rect(13,22,18,5,'#f8ecd0');for(const[x,c]of[[15,1],[18,1],[21,1],[24,1],[27,1]])p.rect(x,23,2,3,'#b83040');p.rect(35,21,12,8,'#a8b0c4');p.rect(35,21,12,1,'#e4e8f4');p.rect(37,23,2,4,'#20202c');p.rect(42,22,1,6,'#20202c');p.outline('auto');}));
defObj('fi_ride',{w:2,h:1,solid:true,draw(g,x,y,t){const w=ride.on===2,a=ride.on?Math.sin(ride.t*(w?.42:.1))*(w?1.9:1):0,i=clamp(Math.round(2+a),0,5),z=Math.round(ride.on?(w?Math.abs(Math.sin(ride.t*.31))*9:Math.sin(ride.t*.1+1.4)*2+2):0),sh=w?Math.round(Math.sin(ride.t*1.7)*1.4):0,X0=x-20+sh,Y0=y-78-z,lx=x-13+43+Math.round(sh/2),ly=y-32+(ride.on===2||ride.set===2?22:26);
    g.fillStyle='rgba(60,30,40,.28)';g.beginPath();g.ellipse(x+16,y-1,28,5,0,0,7);g.fill();g.drawImage(rideBase(),x-13+Math.round(sh/2),y-32);g.fillStyle='#4a1020';g.fillRect(lx-1,ly-2,4,4);g.fillStyle='#e83040';g.fillRect(lx-1,ly-2,3,3);g.fillStyle='#ffb0a8';g.fillRect(lx-1,ly-2,1,1);g.drawImage(camelPart(i,0),X0,Y0);
    if(ride.me){const[u,v]=rot(30,24,TILT[i],34,46);Chars.draw(g,'player',Math.round(X0+u),Math.round(Y0+v+11),'right',ride.on===2?1:0,{t});}g.drawImage(camelPart(i,1),X0,Y0);
    if(ride.on&&(ride.t>>2)&1){g.fillStyle='#fff8c0';for(let k=0;k<9;k+=2)g.fillRect(x-4+k*5+((ride.t>>4)&1)*5,y-13,2,2);}}});
const RTUNE=[0,4,7,4,9,7,4,2,0,4,7,12,11,9,7];
async function goRide(s,mode,n){ride.on=mode;for(ride.t=0;ride.t<n;ride.t++){const q=mode===2?6:14;if(ride.t%q===0)Sfx('ding',{v:.4,r:pitch(RTUNE[Math.floor(ride.t/q)%RTUNE.length]-(mode===2?5:12)),tune:1});if(mode===2&&ride.t%9===0){Fx.shake(2,6);World.burst((38+rnd(4))*TS,43*TS,'dust',2,{c:'#f0c890'});}await s.wait(1);}}
const CX=39,CY=42;
extendMap('joadsrest',{objects:[['fi_ride',CX,CY,{label:'Look',talk:async s=>{const p=World.player,wild=flag('fi_red');
  const c=await s.choose(null,wild?'':'A coin camel. It is *smiling*.',wild?['Ride (1 coin)','Ride on ASK YOUR MOM','No thanks']:['Ride (1 coin)','No thanks']);if(c<0||c===(wild?2:1))return;
  if(G.money<1)return s.read("You don't have *one coin*. The camel keeps smiling. That makes it worse.");
  await s.money(-1);s.sfx('coin');const back=[p.x,p.y,p.dir];await s.wait(20);let mode=wild&&c===1?2:1;try{ride.me=true;p.hidden=true;s.sfx('engine',{v:.3});if(mode===1)await goRide(s,1,Test.fast?4:200);
    if(!wild){ride.on=0;const b=await s.choose(null,'There\'s a lever. It says SLOW, FAST, and *ASK YOUR MOM*.',['Pull it to ASK YOUR MOM','Leave it on SLOW']);if(b===0)mode=2;}
    if(mode===2){setFlag('fi_red');ride.set=2;s.sfx('lever');await s.wait(26);s.sfx('powerup');await goRide(s,2,Test.fast?4:210);}}
  finally{ride.on=0;ride.set=0;ride.me=false;p.hidden=false;s.place('player',back[0],back[1],back[2]);}
  if(mode===2){p.z=1;p.vz=8;s.sfx('bounce');s.sfx('whoosh');s.shake(4,14);for(let i=0;i<150&&(i<4||p.z>0);i++){p.dir=['down','left','up','right'][(i>>2)&3];await s.wait(1);}p.dir='down';s.sfx('thud');World.burst(p.px+8,p.py+14,'dust',10,{c:'#f0c890'});await s.wait(16);
    if(!foundIt('fi_camel')){await s.read('You can taste *sand*. The camel wants you to go again.');await s.money(2);await s.found('fi_camel');}else await s.read(pick(['That was *worse*. You loved it.','A part of you is still going *up and down*.','The camel winks. You are almost *sure* it winked.']));}
  else await s.read(wild?'It goes up. It goes down. It\'s *wonderful*.':'It goes up. It goes down. The camel looks *disappointed*.');}}]]});
defFind('fi_camel',{map:'joadsrest',at:[CX,CY],name:'THE COIN CAMEL',pic:once('pcamel',()=>{const c=makeCanvas(38,38),g=c.getContext('2d');g.fillStyle='#f4d8a0';g.fillRect(0,0,38,38);g.fillStyle='#e0b070';g.fillRect(0,31,38,7);g.drawImage(camelPart(3,0),33,2,38,38,0,0,38,38);g.drawImage(camelPart(3,1),33,2,38,38,0,0,38,38);return c;}),
  note:'It costs one coin and it goes up and down. The lever says SLOW, FAST, and ASK YOUR MOM. You did not ask your mom.'});

// ═════════════ WHERE THE LIGHTNING WENT IN ═════════════
// Lightning that hits sand melts it into glass. This one came down in the bottom of the Pit and stayed.
const BOLT=[];{const grow=(x,y,a,l,r,d,s)=>{const j=(hash2(s,d)-.5)*.7,mx=x+Math.cos(a+j)*l*.5,my=y+Math.sin(a+j)*l*.5,x1=mx+Math.cos(a-j*.8)*l*.5,y1=my+Math.sin(a-j*.8)*l*.5;BOLT.push([[[x,y],[mx,my],[x1,y1]],r,r*.7,d]);if(d>=5||r<.55)return;const f=.36+hash2(s,d+9)*.3;grow(x1,y1,a-f,l*(.7+hash2(s,2)*.14),r*.68,d+1,s*2+1);grow(x1,y1,a+f*.95,l*(.68+hash2(s,3)*.16),r*.66,d+1,s*2+2);if(d===1||d===2&&s%2)grow(mx,my,a+(s%2?1:-1)*.95,l*.5,r*.5,d+2,s*2+5);};grow(48,90,-Math.PI/2,20,5.2,0,3);}
const bolt={p:-1,hum:0};
const glassPic=once('glass',()=>pxCanvas(96,98,p=>{const S=ramp('#c8905c'),G=['#2c5c80','#4f9cb4','#86d4d6','#c4f2ea','#ffffff'],V=['#50408c','#8068b8','#b89ce0','#e4d0f8','#ffffff'];
  for(const[x,y,rx,ry]of[[36,93,8,3.4],[60,93,9,3.6],[48,94,15,3.6]])p.ball(x,y,rx,ry,S);for(let i=BOLT.length-1;i>=0;i--){const[q,a,b,d]=BOLT[i];p.limb(q,a+.3,b+.2,d>=3?V:G);}for(const[q,a,,d]of BOLT)if(d<4){p.path(q.map(([x,y])=>[x-a*.35,y]),d<3?'#f4fffc':'#f8f0ff');if(a>2)p.path(q.map(([x,y])=>[x+a*.5,y]),'#3c7c9c');}
  p.ball(41,90,5,3.6,G);p.ball(54,91,6,3.4,G);p.ball(48,92,5,2.6,V);for(const[x,y]of[[33,91],[64,91],[27,94],[70,94]])p.rect(x,y,2,1,S[4]);p.outline('auto',{k:.42});}));
defObj('fi_glass',{w:2,h:1,solid:true,light:{x:16,y:-40,r:76,c:'#a8e8e8',a:.7,flicker:1},draw(g,x,y,t){const X0=x-32,Y0=y-96;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){g.globalAlpha=.05+Math.sin(t*.03+i)*.02;g.fillStyle=i&1?'#d0b0ff':'#90f0f0';g.beginPath();g.ellipse(x+16,y-46,46-i*9,46-i*8,0,0,7);g.fill();}g.restore();
    g.fillStyle='rgba(60,30,60,.25)';g.beginPath();g.ellipse(x+16,y-2,26,5,0,0,7);g.fill();g.drawImage(glassPic(),X0,Y0);g.save();g.globalCompositeOperation='lighter';
    // the light that is still running up it
    const w=bolt.p>=0?bolt.p:(t%260)/40;for(const[q,a,,d]of BOLT){const k=1-Math.abs(d-w)*(bolt.p>=0?.55:.9);if(k<=0)continue;g.globalAlpha=k*(bolt.p>=0?.95:.5);g.fillStyle=d>=3?'#e8c8ff':'#c8fff8';for(let i=1;i<q.length;i++)for(let n=0;n<=6;n++){const u=lerp(q[i-1][0],q[i][0],n/6),v=lerp(q[i-1][1],q[i][1],n/6),s=Math.max(1,Math.round(a*.8));g.fillRect(Math.round(X0+u-s/2),Math.round(Y0+v-s/2),s,s);}}
    g.globalAlpha=1;g.fillStyle='#ffffff';for(let i=0;i<5;i++){const c=(t+i*47)%150;if(c>16)continue;const[q]=BOLT[(Math.floor((t+i*47)/150)*7+i*5)%BOLT.length],u=Math.round(X0+q[2][0]),v=Math.round(Y0+q[2][1]),s=c<5||c>11?1:2;g.fillRect(u-s,v,s*2+1,1);g.fillRect(u,v-s,1,s*2+1);}g.restore();}});
async function ringOut(s,notes,gap){for(let i=0;i<notes.length;i++)s.sfx('bell',{v:.55,r:pitch(notes[i]),in:i*gap,tune:1});for(bolt.p=0;bolt.p<7;bolt.p+=Test.fast?3:.07)await s.wait(1);bolt.p=-1;}
extendMap('antlionpit',{objects:[['fi_glass',25,41,{label:'Look',talk:async s=>{const c=await s.choose(null,foundIt('fi_glass')?'':'A tree of *glass*. Lightning hit the sand here and *melted* it.',['Tap it','Say hello','Just look']);
  if(c===0){await ringOut(s,[-5,0,4,7,11,12,16,19],.12);World.burst(26*TS,38*TS,'star',14,{c:'#d8fff8'});await s.read('It *rings*. Every branch is a different note.');}
  else if(c===1){await ringOut(s,[7,3,19,15],.34);await s.read('It says hello *back*. It sounds better when the glass does it.');}
  else if(c===2){await s.wait(130);}
  if(c>=0)await s.found('fi_glass');}}]]});
defFind('fi_glass',{map:'antlionpit',at:[25,41],
  // the shortest way there is down a sand slide, and that throws you off. The checker takes the long way around the edge
  tryIt:async()=>{const p=World.player,by=(x,y)=>Math.abs(x-25)+Math.abs(y-41)===1,slide=(x,y)=>World.map.triggers.some(t=>cond(t.if)&&x>=t.x&&x<t.x+(t.w||1)&&y>=t.y&&y<t.y+(t.h||1)),q=[[p.x,p.y,[]]],seen=new Set([p.x+','+p.y]);
    for(let i=0;i<q.length;i++){const[x,y,pa]=q[i];if(by(x,y)){await walk(pa);p.dir=dirTo(p.x,p.y,25,41);if(by(p.x,p.y))World.interact();return;}for(const d of DIRN){const u=x+DIRS[d][0],v=y+DIRS[d][1],k=u+','+v;if(!seen.has(k)&&World.free(u,v)&&!slide(u,v)){seen.add(k);q.push([u,v,[...pa,d]]);}}}},
  name:'THE GLASS LIGHTNING',pic:once('pglass',()=>{const c=makeCanvas(38,38),g=c.getContext('2d');g.fillStyle='#3c2c58';g.fillRect(0,0,38,38);g.fillStyle='#50386c';g.fillRect(0,24,38,14);g.imageSmoothingEnabled=false;g.drawImage(glassPic(),10,16,76,76,0,0,38,38);return c;}),
  note:'Lightning hit the sand at the bottom of the Pit and turned it into a glass tree. It rings when you tap it.'});

// ═════════════ THE CACTUS WITH THE COWBOY HAT ═════════════
// Two yellow eyes in a hole. Elf owls really do live in there. It only asks one question.
wear('hat','fi_cowboy',{name:'COWBOY HAT'},{hat:'brim',hatC:'#c08448',hatC2:'#7a3426'},'Somebody small in the desert wears it. Ask her who she is.');
const cowhat=(p,x,y,k)=>{const H=ramp('#b87840');p.ell(x,y+5*k,15*k,3.4*k,H[0]);p.ell(x,y+4*k,15*k,3*k,H[2]);p.ell(x-2*k,y+3.4*k,11*k,1.6*k,H[3]);p.poly([[x-14*k,y+4*k],[x-16*k,y],[x-11*k,y+3*k]],H[3]);p.poly([[x+14*k,y+4*k],[x+16*k,y],[x+11*k,y+3*k]],H[1]);p.gpoly([[x-8*k,y+3*k],[x-7*k,y-6*k],[x-3*k,y-8*k],[x,y-6*k],[x+3*k,y-8*k],[x+7*k,y-6*k],[x+8*k,y+3*k]],H,{from:[x-6*k,y-8*k],to:[x+9*k,y+4*k]});p.rect(x-8*k,y+.4*k,16*k+1,2.6*k,'#7a3426');p.rect(x-8*k,y+.4*k,16*k+1,Math.max(1,.8*k),'#a85038');if(k>1.4){p.ell(x,y+1.6*k,1.6*k,1.6*k,'#f8d048');p.ell(x-.4*k,y+1.2*k,.6*k,.6*k,'#fff8c8');}};
defObj('fi_saguaro',{w:1,h:1,solid:true,draw(g,x,y,t){const hat=!flag('fi_owl'),K='sag'+(hat?1:0),im=once[K]||(once[K]=pxCanvas(56,84,p=>{const G=ramp('#4c9c58'),col=(x0,y0,y1,w)=>{for(let xx=0;xx<w;xx++){const u=xx/(w-1),c=G[clamp(Math.round(3.4-u*3+((xx%5)===0?-1:(xx%5)===2?.6:0)),0,4)];const cap=Math.round((Math.abs(u-.5)*2)**3*w*.3);p.rect(x0+xx,y0+cap,1,y1-y0-cap,c);}for(let j=y0+5;j<y1-2;j+=6)for(let xx=2;xx<w;xx+=5){p.set(x0+xx,j+(xx%2)*3,'#f8f4d8');}};
      p.limb([[20,54],[9,53],[8,46]],4.6,4.4,G);col(4,33,50,9);p.limb([[36,46],[47,45],[48,38]],4.6,4.4,G);col(44,24,42,9);col(18,20,82,20);p.ell(48,23,2.6,2,'#f078a8');p.set(48,22,'#ffe070');p.ell(8,32,2.4,1.8,'#f8f0f8');p.set(8,31,'#f8d048');
      p.ell(28,42,7.4,6.6,'#a88850');p.ell(27.6,41.6,7,6,'#caa868');p.ell(28,42,5.8,5.2,'#1c1218');p.outline('auto');if(hat){const q=new Px(56,84);cowhat(q,28,15,1.05);q.outline('auto');p.stamp(q,0,0);}}));
    g.fillStyle='rgba(60,30,40,.28)';g.beginPath();g.ellipse(x+10,y-1,16,4,0,0,7);g.fill();g.drawImage(im,x-20,y-82);if((t%290)>7||Script.running){g.fillStyle='#f8d030';g.fillRect(x+4,y-43,3,3);g.fillRect(x+9,y-43,3,3);g.fillStyle='#1c1218';const p=World.player,d=p.x<48?0:p.x>48?2:1;g.fillRect(x+4+d,y-42,1,2);g.fillRect(x+9+d,y-42,1,2);}}});
const owlPic=once('owl',()=>pxCanvas(240,216,p=>{const G=ramp('#4c9c58');for(let x=0;x<240;x++){const u=((x+6)%34)/34,b=Math.cos((u-.42)*TAU),side=Math.abs(x-110)/130;const k=clamp(Math.round(2.3+b*1.5-side*side*1.4),0,4);p.rect(x,0,1,216,G[k]);}
  for(let j=0;j<12;j++)for(let i=0;i<7;i++){const x=8+i*34,y=8+j*20+(i&1)*10;p.ell(x,y,2.2,1.8,'#e8dcb0');for(const[a,b]of[[-7,-4],[-8,2],[7,-4],[8,2],[0,-8],[-4,6],[4,6]]){p.line(x,y,x+a,y+b,'#fffbe8');}p.set(x,y,'#a89060');}
  p.ell(120,122,80,76,'#6c5430');p.ell(119,121,78,74,'#b8965a');p.ell(117,118,75,71,'#d8b878');p.ell(120,122,71,67,'#8a6a3c');p.ell(120,123,68,64,'#140c14');
  const B=ramp('#96705a'),W=ramp('#efe4d2');p.clip();p.unclip();p.ball(120,172,54,46,B);for(let j=0;j<6;j++)for(let i=0;i<9;i++){const x=78+i*11+(j&1)*5,y=150+j*9;if((x-120)**2/2500+(y-172)**2/1700<.9){p.curve(x-4,y,x,y+5,x+4,y,W[1]);p.curve(x-4,y-1,x,y+4,x+4,y-1,B[3]);}}
  p.ball(120,112,52,44,B);for(let i=0;i<40;i++){const a=hash2(i,1)*TAU,r=30+hash2(i,2)*18;p.rect(120+Math.cos(a)*r,104+Math.sin(a)*r*.7,2,1,W[2]);}for(const s of[-1,1]){p.ball(120+s*22,116,25,25,ramp('#c49a78'));p.ell(120+s*22,117,21,21,'#e4c8a8');p.poly([[120+s*4,104],[120+s*30,86],[120+s*48,86],[120+s*32,95],[120+s*8,112]],W[3]);p.poly([[120+s*8,104],[120+s*30,88],[120+s*42,87],[120+s*26,96]],W[4]);}
  p.poly([[113,124],[127,124],[121,140],[119,140]],'#8a7848');p.poly([[114,123],[125,123],[120,137]],'#d8c070');p.line(117,125,119,132,'#fff0b0');for(const s of[-1,1])for(let i=0;i<4;i++)p.line(120+s*8,132+i*2,120+s*(20+i*2),134+i*4,W[3]);
  // whatever is outside the hole is in front of the owl
  p.each((x,y)=>{const a=((x-120)/68)**2+((y-123)/64)**2;if(a>1&&y>123&&Math.abs(x-120)<58){const b=((x-117)/75)**2+((y-118)/71)**2,c=((x-120)/80)**2+((y-122)/76)**2;if(a<1.09)return'#8a6a3c';if(b<1)return'#d8b878';if(c<1)return'#b8965a';const u=((x+6)%34)/34,k=clamp(Math.round(2.3+Math.cos((u-.42)*TAU)*1.5-(Math.abs(x-110)/130)**2*1.4),0,4);return G[k];}});
  const q=new Px(240,216);cowhat(q,120,54,4.3);q.outline('auto');p.stamp(q,0,0);}));
/** One eye. dx,dy: where it looks, lid 0..1, red: how much it hurts */
const eyePic=(dx,dy,lid,red)=>once['eye'+[dx,dy,lid,red]]||(once['eye'+[dx,dy,lid,red]]=pxCanvas(42,42,p=>{p.ell(20,20,18,18,'#4a2e28');p.ell(20,20,16.6,16.6,red>1?'#f8b850':'#f8cc28');p.ell(18,17,12,11,red>1?'#fcd070':'#fce060');if(red)for(let i=0;i<(red>1?9:4);i++){const a=i*TAU/9+.3;p.line(20+Math.cos(a)*16,20+Math.sin(a)*16,20+Math.cos(a+.2)*11,20+Math.sin(a+.2)*11,'#e85040');}p.ell(20+dx,20+dy,8.4,8.4,'#1a1018');p.ell(17+dx,16+dy,2.6,2.6,'#ffffff');p.set(23+dx,24+dy,'#8a7a90');
  if(lid>=1){p.clip();p.rect(0,0,42,42,'#b48a6c');p.rect(0,0,42,12,'#c8a080');for(const w of[0,1])p.curve(4,20+w,20,29+w,36,20+w,'#4a2e28');for(const x of[8,14,20,26,32])p.line(x,24,x+(x-20)*.25,29,'#4a2e28');p.unclip();}
  else if(lid>0){const h=Math.round(lid*37);p.clip();p.rect(0,0,42,h/2+1,'#b48a6c');p.rect(0,h/2,42,1,'#5a3a30');p.rect(0,41-h/2,42,h/2+2,'#b48a6c');p.rect(0,41-h/2,42,1,'#5a3a30');p.unclip();}}));
/** It comes out of the dark, looks left, looks right, and then looks at you. */
const whoDraw=(g,t)=>{g.drawImage(owlPic(),0,0);const dark=clamp(1-(t-50)/40,0,1),blink=t%118<7||t>70&&t<78,dx=t<110?0:t<140?-5:t<176?5:0,dy=t>190?-1:0,big=t>200?1:0;if(dark>0){g.save();g.beginPath();g.ellipse(120,123,68,64,0,0,7);g.clip();g.globalAlpha=dark*.96;g.fillStyle='#140c14';g.fillRect(50,56,140,132);g.restore();}
  for(const s of[-1,1]){const im=eyePic(dx,dy,blink?1:0,0),k=1+(big?Math.min(.14,(t-200)*.01):0);g.drawImage(im,Math.round(120+s*22-20*k),Math.round(116-20*k),Math.round(42*k),Math.round(42*k));}};
const WHOS=[['Me','Who do you think?','Nobody'],['It\'s me!','I asked first','A friend'],['*Me!* Out here!','The cactus','Never mind']];
extendMap('wreckage',{objects:[['fi_saguaro',45,22,{label:'Look',talk:async s=>{const O={pic:null,name:'THE EYES'},E={pic:null,name:'BEVERLY'},hoot=()=>{s.sfx('honk',{v:.35,r:1.5});};
  if(flag('fi_owl')){hoot();const c=await s.choose('fi_owl','Who?',['"Beverly!"','"The cactus."'],Object.assign({cancel:1},E));if(c===0){s.burst([45,21],'heart',5);return s.say('fi_owl',"That's *me!*",E);}return s.say('fi_owl','*Ha!* Good one.',E);}
  setFlag('fi_owlt');for(let i=0;;i++){hoot();const L=WHOS[i%3],c=await s.choose('fi_owl',['Who?','*Who?*','WHO?'][i%3],i?[...L.slice(0,2),'"*Who?*"','Walk away']:[...L.slice(0,2),'Walk away'],Object.assign({cancel:i?3:2},O));
    if(c===(i?3:2)){hoot();return;}if(i&&c===2)break;}
  await s.wait(60);await s.emote('player','...',40);await Scenes.push('fi_look',{life:300,draw:whoDraw,update(t){if(t===50)Sfx('rustle',{v:.4});if(t===200)Sfx('heart',{v:.6});}});
  await s.say('fi_owl',"*Me?* Nobody ever asked who *I* am. ...I'm *Beverly*. Here. Have my hat.",E);
  setFlag('fi_owl');await s.gear('hat','fi_cowboy',true);await s.found('fi_owl');}}]]});
defFind('fi_owl',{map:'wreckage',at:[45,22],tryIt:async()=>{Test.picks=[0,0,2];const pa=await reach(45,22);await walk(pa);const p=World.player;p.dir=dirTo(p.x,p.y,45,22);World.interact();},name:'THE CACTUS WITH THE COWBOY HAT',pic:once('powl',()=>{const c=makeCanvas(38,38),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(owlPic(),44,20,152,152,0,0,38,38);g.drawImage(eyePic(0,0,0,0),(98-20-44)/4,(116-20-20)/4,10.5,10.5);g.drawImage(eyePic(0,0,0,0),(142-20-44)/4,(116-20-20)/4,10.5,10.5);return c;}),
  note:'You talked to a cactus for a long time. It only said "Who?" It was an owl named Beverly. She gave you her hat.'});

// ═════════════ THE PAINTED TUNNEL ═════════════
// On the back wall of Honest Abel's. It is only paint. Your bug has not been told.
const hole={k:0,id:null,jar:false};
defObj('fi_tunnel',{w:1,h:1,z:1.2,draw(g,x,y,t){const im=once.tunnel||(once.tunnel=pxCanvas(34,34,p=>{p.poly([[3,33],[3,14],[7,6],[13,2],[20,2],[26,6],[30,14],[30,33]],'#8a7a6c');for(const[a,b]of[[3,20],[3,27],[5,10],[10,4],[17,1],[23,4],[28,10],[29,20],[29,27]]){p.rect(a,b,3,1,'#5c4e48');}for(const[a,b]of[[4,15],[4,22],[7,8],[13,3],[20,3]])p.rect(a,b,2,2,'#b4a490');
      p.poly([[7,33],[7,15],[11,8],[16.5,6],[22,8],[26,15],[26,33]],'#2c2438');p.poly([[10,30],[10,17],[13,12],[16.5,10.4],[20,12],[23,17],[23,30]],'#3e3450');p.poly([[13,26],[13,19],[14.6,16],[16.5,15],[18.4,16],[20,19],[20,26]],'#6a5878');p.ell(16.5,20.5,1.8,3,'#ffe8a8');p.set(16,19,'#ffffff');
      p.poly([[7,33],[15,22],[18,22],[26,33]],'#a87850');p.poly([[9,33],[15.6,22],[17,22],[19,33]],'#c89868');for(const[a,b,w]of[[12,31,8],[13,28,6],[14,26,5],[15,24,3]])p.rect(a,b,w,1,'#7a5438');p.outline('auto');p.rect(8,33,1,1,'#2c2438');p.rect(24,31,1,3,'#2c2438');}));g.drawImage(im,x-9,y-33);
    if(hole.k>0&&hole.id){const k=Math.min(1,hole.k),q=(1-k)**1.5,sz=lerp(.18,1,q),px=x+8+Math.sin(hole.k*22)*q*1.5,py=lerp(y-12,y+1,q);g.globalAlpha=k>.94?(1-k)/.06:1;bugpic(g,hole.id,px,py-Math.abs(Math.sin(hole.k*40))*2*q,'left',Math.floor(hole.k*24)&1,sz,hole.gold);if(hole.jar&&sz>.3){g.drawImage(ItemArt.get('honey'),px-5*sz,py-29*sz,11*sz,11*sz);}g.globalAlpha=1;}}});
defObj('fi_paintpot',{w:1,h:1,solid:false,size:[16,14],art(p){p.rect(3,5,8,8,'#a8b0c0');p.rect(3,5,2,8,'#d8dce8');p.rect(9,5,2,8,'#707888');p.ell(6.5,5,4,1.6,'#6a5878');p.rect(4,6,1,4,'#6a5878');p.rect(7,6,1,2,'#6a5878');p.line(8,5,13,0,'#c08848');p.line(6,5,9,3,'#3e3450');p.outline('auto');}});
/** Walk at the wall like you mean it */
async function bonk(s){const p=World.player;p.dir='up';await s.wait(10);for(let i=0;i<4;i++){p.py-=1.5;await s.wait(1);}s.sfx('bump');s.sfx('thud');s.shake(3,10);World.burst(p.px+8,p.py-4,'star',8);for(let i=0;i<6;i++){p.py+=1;await s.wait(1);}p.py=p.y*TS;await s.wait(20);}
extendMap('abeltent',{objects:[['fi_tunnel',2,1,{label:'Look',talk:async s=>{const done=foundIt('fi_door'),b=G.party.find(b=>b.hp>0)||G.party[0];
  const c=await s.choose(null,done?'':'A *tunnel*, in the wall of a tent. You can see a light at the end.',['Walk in','Leave it alone']);if(c!==0)return;await bonk(s);
  if(done)return s.read(pick(['Still *paint*.','You had a *feeling* about it this time. It was wrong.','*Bonk.*']));
  await s.read("*Bonk.* It's only *paint*.");if(!b)return void await s.found('fi_door');
  const p=World.player,n=bugName(b);await s.walk('player',[2,3]);p.dir='up';const f=World.ent('follower'),seen=f&&!f.hidden;if(seen)f.hidden=true;s.spawn({id:'fi_pal',sprite:'x',bugSprite:b.id,gold:b.gold,name:n,x:seen?f.x:3,y:seen?f.y:3,dir:'left',solid:false});s.sfx('pop');s.burst('fi_pal','dust',5);await s.wait(24);
  s.jump('fi_pal');await s.wait(16);await s.walk('fi_pal',[3,2]);await s.walk('fi_pal',[2,2]);s.despawn('fi_pal');hole.id=b.id;hole.gold=b.gold;hole.jar=false;for(hole.k=.01;hole.k<1;hole.k+=Test.fast?.4:.011){if(Math.floor(hole.k*90)%9===0)s.sfx('step',{v:.3,r:1.6});await s.wait(1);}hole.k=0;await s.wait(50);
  await s.read(`*${n}* went *in*.`);await s.wait(50);hole.jar=true;for(hole.k=.99;hole.k>0;hole.k-=Test.fast?.4:.013){if(Math.floor(hole.k*90)%9===0)s.sfx('step',{v:.3,r:1.6});await s.wait(1);}hole.k=0;hole.jar=false;if(seen){World.place(f,2,2);f.dir='down';f.hidden=false;}s.burst([2,2],'star',8);s.sfx('chirp');
  await s.give('honey',1);if(await s.yes(null,'','Try again','No')){await s.walk('player',[2,2]);await bonk(s);}
  if(World.ent('abel')){s.emote('abel','?');await s.wait(20);await s.say('abel','I painted that on *Monday*. ...Where did the *honey* come from?');}await s.found('fi_door');}}],['fi_paintpot',3,3,{}]]});
defFind('fi_door',{map:'abeltent',at:[2,1],name:'THE PAINTED TUNNEL',pic:once('ptunnel',()=>pxCanvas(38,38,p=>{for(let i=0;i<10;i++)p.rect(i*4,0,4,38,i&1?'#b04858':'#c85c68');p.poly([[4,37],[4,16],[9,7],[16,3],[22,3],[29,7],[34,16],[34,37]],'#8a7a6c');p.poly([[8,37],[8,17],[13,9],[19,7],[25,9],[30,17],[30,37]],'#2c2438');p.poly([[12,33],[12,19],[15,14],[19,12],[23,14],[26,19],[26,33]],'#3e3450');p.ell(19,21,2.4,4,'#ffe8a8');p.poly([[8,37],[17,25],[21,25],[30,37]],'#b88858');for(const[a,b,w]of[[14,35,10],[15,32,8],[16,29,6],[17,27,4]])p.rect(a,b,w,1,'#7a5438');for(const[x,y]of[[10,12],[27,13]]){p.set(x,y,'#fff080');p.set(x-1,y,'#f8d048');p.set(x+1,y,'#f8d048');p.set(x,y-1,'#f8d048');p.set(x,y+1,'#f8d048');}})),
  note:"There's a tunnel painted on the wall of a tent. You walked into it. Your bug walked into it better."});

// ═════════════ THE FOURTH JUDGE ═════════════
// Water striders figure skating on the pond. Three judges, four seats.
const CXP=25.5*TS,CYP=47*TS,skate={t:-1,cards:null,mine:null,flee:0};
/** Where a skater is at time t of the program: [x,y,height,facing,frame] */
function skater(n,t){if(skate.flee)return null;const show=skate.t>=0,q=show?skate.t:t;if(!show){const u=t*.018+n*Math.PI,x=CXP+Math.sin(u)*30,y=CYP+Math.sin(u*2)*8;return[x,y,0,Math.cos(u)>0?'right':'left',(t>>4)&1];}
  if(q<150){const u=q*(.03+q*.00012)+n*Math.PI;return[CXP+Math.sin(u)*34,CYP+Math.sin(u*2)*9,0,Math.cos(u)>0?'right':'left',(q>>3)&1];}
  if(q<230){const k=(q-150)/80,a=k*k*26+n*Math.PI,r=lerp(18,5,k);return[CXP+Math.cos(a)*r,CYP+Math.sin(a)*r*.45,0,Math.sin(a)>0?'left':'right',(q>>2)&1];}
  if(q<300){const k=(q-230)/70,s=n?-1:1;return[CXP+s*lerp(5,34,k),CYP,Math.sin(k*Math.PI)*(n?15:22),(q>>1)&1?'left':'right',1];}
  const fell=n===1&&q<380;return[CXP+(n?-34:34)*(q<380?1:lerp(1,.35,Math.min(1,(q-380)/40))),CYP,fell?-3:0,n?'right':'left',fell?0:(q>>4)&1,fell];}
defObj('fi_rink',{w:1,h:1,flat:true,solid:false,draw(g,x,y,t){const show=skate.t>=0;if(skate.flee){const k=skate.flee;for(const n of[0,1]){const px=CXP+(n?-1:1)*(14+k*1.6),py=CYP+k*.5;g.globalAlpha=clamp(1.4-k/60,0,1);bugpic(g,'strider',px,py,n?'left':'right',(k>>1)&1);g.globalAlpha=1;}return;}
    // the lines they leave behind
    for(const n of[0,1])for(let k=1;k<16;k++){const q=show?skate.t-k*4:t-k*6,sv=skate.t;if(show){if(q<0)continue;skate.t=q;}const s=skater(n,q);if(show)skate.t=sv;if(!s||s[2]>1)continue;g.globalAlpha=(1-k/16)*.75;g.fillStyle='#d8f4ff';g.fillRect(Math.round(s[0]-1),Math.round(s[1]-1),k<7?3:2,1);}g.globalAlpha=1;
    for(const n of[0,1]){const s=skater(n,t);g.strokeStyle='rgba(226,248,255,.7)';g.lineWidth=1;g.beginPath();g.ellipse(Math.round(s[0])+.5,Math.round(s[1])+.5,7+((t>>3)%3),2.6,0,0,7);g.stroke();bugpic(g,'strider',s[0],s[1]+2-s[2],s[3],s[4]);if(n===0&&!s[5]){g.fillStyle='#f06a9c';g.fillRect(Math.round(s[0]-2),Math.round(s[1]-11-s[2]),2,2);g.fillRect(Math.round(s[0]+1),Math.round(s[1]-11-s[2]),2,2);g.fillStyle='#fff';g.fillRect(Math.round(s[0]),Math.round(s[1]-10-s[2]),1,1);}
      if(s[5]){g.fillStyle='#fff8a0';for(let k=0;k<3;k++){const a=t*.12+k*2.1;g.fillRect(Math.round(s[0]+Math.cos(a)*7),Math.round(s[1]-9+Math.sin(a)*2),2,2);}}if(show&&s[2]>2&&t%3===0)World.parts.push({k:'spark',x:s[0]+rnd(-3,3),y:s[1]-s[2]-4,vx:0,vy:.2,g:0,t:0,life:18,c:'#ffffff'});}}});
const DIG={1:['.#.','##.','.#.','.#.','###'],0:['###','#.#','#.#','#.#','###'],9:['###','#.#','###','..#','###'],8:['###','#.#','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],3:['###','..#','.##','..#','###']};
const cardPic=v=>once['card'+v]||(once['card'+v]=pxCanvas(16,20,p=>{p.rect(7,12,2,8,'#b08050');p.rect(1,1,14,12,'#fffdf4');p.rect(1,12,14,1,'#c8bca0');if(v==='duck'){p.ell(9,9,4,2.4,'#f0c030');p.ell(5.6,5.4,2.2,2.2,'#f0c030');p.rect(2,6,2,1,'#e87830');p.set(5,5,'#2a1c20');p.line(8,8,11,9,'#c89020');}else{const s=String(v);[...s].forEach((c,i)=>{const w=s.length>1?4:0;DIG[c].forEach((r,j)=>{for(let k=0;k<3;k++)if(r[k]==='#')p.rect(s.length>1?2+i*6+k*(k?1.7:1):5+k*2,2+j*2,2,2,i||s.length<2?'#d03848':'#d03848');});});}p.outline('auto');}));
defObj('fi_judges',{w:4,h:1,solid:true,draw(g,x,y,t){const im=once.jtable||(once.jtable=pxCanvas(72,20,p=>{p.ball(12,15,4,3.4,ramp('#9a94a8'));p.ball(60,15,4,3.4,ramp('#9a94a8'));p.poly([[4,8],[7,5],[65,5],[68,8],[68,11],[65,13],[7,13],[4,11]],'#d8a868');p.rect(6,6,60,2,'#f0cc94');p.rect(5,11,62,2,'#a87440');p.ell(9,8.6,1.4,1.2,'#a87440');p.outline('auto');p.rect(22,7,9,5,'#fff8e8');p.rect(23,8,7,1,'#8a98b0');p.rect(23,10,5,1,'#8a98b0');p.rect(43,4,4,5,'#f8f4ec');p.rect(43,4,4,1,'#7a4428');}));
    g.fillStyle='rgba(20,40,20,.25)';g.beginPath();g.ellipse(x+32,y-1,32,4,0,0,7);g.fill();[['ladybug',10],['pillbug',32],['mantis',53]].forEach(([id,a],i)=>{const c=skate.cards&&skate.cards[i];if(c!==undefined&&c!==null)g.drawImage(cardPic(c),x+a-8,y-37-(Math.sin(t*.12+i)>0?1:0));bugpic(g,id,x+a,y-8-(skate.t>=0&&Math.sin(t*.07+i*2)>.7?1:0),i===2?'left':'right',(t+i*11>>5)&1);});g.drawImage(im,x-4,y-18);}});
defObj('fi_capseat',{w:1,h:1,solid:false,size:[18,12],oy:-1,flat:true,art(p){const r=ramp('#58a8d8');for(let i=0;i<14;i++){const a=i/14*TAU;p.ell(8.5+Math.cos(a)*7.4,6.4+Math.sin(a)*3.8,1.2,1.2,i&1?r[1]:r[3]);}p.ell(8.5,6,7,3.6,r[2]);p.ell(8.5,5.6,5.4,2.6,r[3]);p.ell(8,5.2,3,1.2,r[4]);p.outline('auto');},over(g,x,y,t){if(skate.mine)g.drawImage(cardPic(skate.mine),x+0,y-26);}});
const WALTZ=[0,7,7,4,7,7,5,9,9,-1,5,5,0,7,7,4,12,12,11,7,9,12,12,12];
/** Did somebody just press A or B, or touch the picture? Scripts run after the presses of a frame are gone, so this looks at what is down. */
const nudge=o=>{const n=!!(Input.held('a')||Input.held('b')||Input.hold),r=n&&o.was===false;o.was=n;return r;};
async function judge(s){const J=(id,n,t)=>s.say(id,t,{pic:'bug:'+id,name:n}),first=!foundIt('fi_skate');
  if(first)await J('ladybug','LADYBUG JUDGE',"*Finally!* The fourth judge. You're late. *Sit.*");
  s.place('player',28,43,'down');s.music(null);await s.wait(20);const N=Test.fast?8:430,hand={};for(skate.t=0;skate.t<N;skate.t++){if(nudge(hand)&&skate.t!==300)skate.t=skate.t<300?300:N-1;const q=skate.t;if(q%15===0&&q<380)Sfx('bell',{v:.35,r:pitch(WALTZ[(q/15)%24]-5),tune:1});if(q===230)Sfx('whoosh');if(q===300){Sfx('splash');Sfx('bump',{in:.05});World.burst(CXP-34,CYP,'drop',14,{c:'#c8f0ff'});}if(q===384)Sfx('applause');await s.wait(1);}
  skate.t=429;skate.cards=[9,7,8];s.sfx('ding');await s.wait(30);const c=await s.choose(null,first?'One of them *fell*. What do you hold up?':'',['A *10*','A *3*','A drawing of a duck']);skate.mine=[10,3,'duck'][c]||10;s.sfx('paper');await s.wait(40);
  if(c===1){await J('mantis','MANTIS JUDGE','A *three?* I like you. You are *mean*.');}
  else if(c===2){await J('pillbug','PILLBUG JUDGE','Is that a *DUCK?!*');s.sfx('splash');s.sfx('escape');for(skate.flee=1;skate.flee<80;skate.flee+=Test.fast?40:1)await s.wait(1);if(first)await s.read('Ducks *eat* skaters.');}
  else{s.sfx('heart');World.burst(CXP,CYP-8,'heart',10);await J('ladybug','LADYBUG JUDGE','A *ten?* For *that?* ...It did have *feeling*.');}
  skate.t=-1;skate.cards=skate.mine=null;s.mapMusic();await s.found('fi_skate');}
extendMap('hivemeadow',{enter:{run:async()=>{Object.assign(skate,{t:-1,cards:null,mine:null,flee:0});}},objects:[['fi_rink',25,46,{if:day5}],['fi_judges',24,43,{if:day5,label:'Look',talk:async s=>World.player.x===28&&World.player.y===43?judge(s):s.read('Three judges. The seat at the end is *empty*.')}],['fi_capseat',28,43,{if:day5,label:'Sit down',talk:judge}]]});
defFind('fi_skate',{map:'hivemeadow',at:[28,43],name:'THE FOURTH JUDGE',pic:once('pskate',()=>{const c=pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#4aa4e4');p.rect(0,0,38,8,'#b4cc58');p.rect(0,8,38,1,'#4a3020');for(const[x,y,w]of[[4,16,6],[26,14,7],[8,33,8],[28,31,6]])p.rect(x,y,w,1,'#a8e0fc');p.ring(19,29,13,4,'#d8f4ff');p.ring(19,29,8,2.2,'#8cd0f4');}),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(BugArt.mini('strider','left',0),7,10,20,20);g.drawImage(cardPic(9),22,2);return c;}),
  note:"Two water striders were figure skating on the pond and the judges had an empty seat. You took it very seriously."});

// not on the night at Joad's
const hotDay=()=>!(questReached('c7_rest')&&!questReached('c7_pit'));

// ═════════════ SOMEBODY WHO HEARD SOMETHING ═════════════
extendMap('joadsrest',{npcs:[{id:'fi_teller',name:'OLD WOMAN WITH A THEORY',sprite:'old1',x:33,y:44,dir:'left',if:hotDay,talk:async s=>{if(foundIt('fi_rock'))return s.say('fi_teller','The rock *moved?* You *saw* it? ...They have been laughing at me for forty *years*.');
  await s.say('fi_teller',"There's a rock in that desert that goes for *walks*. My husband says it's the *sun*.");}}]});

// ═════════════ BY CHANCE ═════════════
// ── a lemonade stand that isn't there. Most of it. ──
defObj('fi_mirage',{w:2,h:1,solid:false,draw(g,x,y,t,o){const im=once.stand||(once.stand=pxCanvas(48,52,p=>{p.rect(6,14,2,36,'#c89058');p.rect(40,14,2,36,'#a87040');for(let i=0;i<6;i++){p.poly([[4+i*7,6],[11+i*7,6],[11+i*7,14],[7.6+i*7,18],[4+i*7,14]],i&1?'#fff8e0':'#f8d048');}p.rect(4,5,42,2,'#fffbe8');p.rect(5,32,38,18,'#e8b878');p.rect(5,32,38,3,'#fff0c8');p.rect(5,36,38,1,'#b88048');p.rect(17,32,1,18,'#c89058');p.rect(30,32,1,18,'#c89058');p.rect(5,48,38,2,'#a87040');
      p.ell(24,41,6,5,'#f8e058');p.ell(24,41,4.6,3.8,'#fff4a0');p.line(24,37,24,45,'#f8e058');p.line(20,41,28,41,'#f8e058');p.rect(11,22,7,10,'#d8f4f8');p.rect(12,24,5,8,'#f8e468');p.rect(12,23,5,2,'#ffffff');p.rect(18,24,2,1,'#d8f4f8');p.rect(19,24,1,5,'#d8f4f8');p.rect(18,29,2,1,'#d8f4f8');p.rect(27,25,5,7,'#d8f4f8');p.rect(28,27,3,5,'#f8e468');p.line(30,27,33,20,'#e84858');p.outline('auto');}));
    const k=o.o.st?o.o.st.k:1;for(let j=0;j<52;j++){const w=Math.sin(t*.11+j*.32)*(1.6+(1-k)*7)+Math.sin(t*.05+j*.11)*1.2;g.globalAlpha=k*(.62+Math.sin(t*.07+j*.2)*.14);g.drawImage(im,0,j,48,1,Math.round((x-8+w)*2)/2,y-51+j,48,1);}g.globalAlpha=k*.35;g.fillStyle='#fff8e0';for(let i=0;i<4;i++){const q=(t*.4+i*14)%56;g.fillRect(x-10+Math.sin(t*.06+i)*3,Math.round(y-q),52,1);}g.globalAlpha=1;}});
defObj('fi_lemonade',{w:1,h:1,solid:false,draw(){},over(g,x,y,t){const im=once.lemon||(once.lemon=pxCanvas(14,18,p=>{p.poly([[2,5],[11,5],[10,16],[3,16]],'#d8f4f8');p.poly([[3,8],[10,8],[9.4,15],[3.6,15]],'#f8dc50');p.rect(3,8,7,1,'#fff8b0');p.rect(4,10,2,2,'#ffffff');p.rect(7,12,2,2,'#fffbe0');p.line(7,12,10,1,'#e84858');p.outline('auto');}));g.drawImage(im,x+1,y-32+Math.round(Math.sin(t*.1)));}});
defHappening('fi_mirage',{maps:['wreckage','joadsrest'],if:hotDay,name:'THE LEMONADE THAT WAS NOT THERE',pic:once('pmir',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#f4c888');p.rect(0,26,38,12,'#e0a060');for(const y of[6,13,20])for(let i=0;i<38;i++)p.set(i,y+Math.round(Math.sin(i*.5+y)*1.4),'#fbe0b0');p.poly([[11,9],[27,9],[25,33],[13,33]],'#d8f4f8');p.poly([[12.6,14],[25.4,14],[24,32],[14,32]],'#f8e058');p.rect(13,15,12,2,'#fff8b0');p.rect(15,18,4,4,'#ffffff');p.rect(20,22,3,3,'#fffbe0');p.line(21,20,28,3,'#e84858',2);p.ell(12,10,4,4,'#f8d030');p.ell(12,10,2.6,2.6,'#fff4a0');p.outline('auto');})),
  note:'You saw a lemonade stand in the middle of the desert. It was a mirage. The lemonade was very good.',
  run(h){const a=h.spot({min:4,max:8,open:true,ok:(x,y)=>World.free(x+1,y)});if(!a)return false;const st={k:1},t=h.thing('fi_mirage',a[0],a[1],{st,label:'Order',talk:async s=>{await s.read('Your hand goes right *through* it.');
    for(;st.k>0;st.k-=Test.fast?.5:.018)await s.wait(1);st.k=0;h.unthing(t);await s.wait(60);const p=World.player,cup=h.thing('fi_lemonade',p.x,p.y,{});s.sfx('ding');p.dir='down';await s.wait(30);
    if(await s.yes(null,'...You are holding a glass of *lemonade*.','Drink it','Put it back')){h.unthing(cup);s.sfx('drip');s.sfx('eat',{in:.15});await s.wait(20);s.heal();await s.read("It's the *best* lemonade you ever had.");}else{h.unthing(cup);p.dir='up';await s.read('A voice says *"Thank you."*');}await h.seen(s,'fi_mirage');}});}});

// ── the bees have been working on this ──
// One very big bee, made of a hundred small ones. Y and B are its body (the stripes go by column), W its wings, H its head, e the eye, f the feelers, p the leg it waves with.
const BIGBEE=['......WWW.WWW........','.....WW.W.W.WW...f..f','.....WW..WW..W...f..f','......WWWWWWW....f.f.','.....YYBBYYBBYY.HHHH.','...YYBBYYBBYYBBHHHHHH','..BBYYBBYYBBYYBHHHeeH','.sBBYYBBYYBBYYBHHHeeH','...YYBBYYBBYYBBHHHHH.','.....YYBBYYBBYY.HHH..','......l...l...l..p...','.....l...l...l....p..','...................p.'];
const SWARM=(()=>{const L=[];BIGBEE.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')L.push({c:'YB'.includes(c)?'BY'[Math.floor((x+1)/3)&1]:c,x:(x-10)*6+(y&1),y:(y-6)*5.4,n:L.length});}));const paw=L.filter(q=>q.c==='p');paw.forEach((q,i)=>q.paw=i);return L;})();
const beePic=(c,w)=>once['mb'+c+w]||(once['mb'+c+w]=pxCanvas(9,9,p=>{const W=c==='W'||c==='f',b=c==='W'?'#fff8e0':c==='B'||c==='s'||c==='l'||c==='f'||c==='p'?'#5c3a2c':c==='e'?'#ffffff':c==='H'?'#e8a020':'#f8c830';p.rect(1,3,7,5,'#2c1c20');p.rect(2,2,5,1,'#2c1c20');p.rect(2,3,5,4,b);p.rect(2,3,5,1,c==='W'?'#ffffff':c==='Y'?'#fff0a0':c==='H'?'#f8c850':b);if(c==='Y'||c==='H')p.rect(4,3,1,4,'#8a5420');if(c==='e')p.rect(4,4,2,2,'#20182c');p.rect(3,w?0:1,3,w?2:1,W?'#ffffff':'#d8ecfc');}));
const airshow={hi:0};
defHappening('fi_beeshow',{maps:['hivemeadow'],if:()=>day5()&&c5Past('c5_queen'),name:'ONE VERY BIG BEE',pic:once('pbees',()=>pxCanvas(38,38,p=>{p.rect(0,0,38,38,'#8cc8f0');p.ell(8,32,9,4,'#d8f0fc');p.ell(30,6,8,3,'#d8f0fc');for(const q of SWARM)p.rect(Math.round(19+q.x*.27),Math.round(19+q.y*.36),2,2,{W:'#ffffff',Y:'#f8c830',H:'#e8a020',e:'#20182c'}[q.c]||'#4a2c20');})),
  note:'A hundred bees flew over in the shape of one very big bee. You waved, and the big bee waved back.',
  run(h){const T0=620;airshow.hi=0;Sfx('buzz',{v:.4});h.show({life:T0,draw(g,t){const X0=lerp(-90,120,ease.out(Math.min(1,t/90))),off=t>T0-90?((t-(T0-90))/90)**2*210:0,seq=[['cloud',0],['bee',80],['oops',400],['cloud',470]];if(airshow.hi)seq.push(['bee',airshow.hi],['cloud',airshow.hi+290]);let cur=seq[0],prev=seq[0];for(const q of seq)if(t>=q[1]&&q[1]>=cur[1]){prev=cur;cur=q;}
      const k=ease.inOut(clamp((t-cur[1])/50,0,1)),wv=airshow.hi?clamp((t-airshow.hi-40)/20,0,1):0,at=(q,n)=>{if(n==='cloud')return[(hash2(q.n,5)-.5)*150,(hash2(q.n,6)-.5)*50];if(n==='oops')return[(hash2(q.n,1)-.5)*60,(hash2(q.n,2)-.5)*44+20];let x=q.x,y=q.y;if(q.c==='W')y+=Math.sin(t*.4)*Math.max(0,-14-y)*.35;if(q.c==='f')x+=Math.sin(t*.1+y)*1.5;if(q.paw!==undefined){const a=lerp(.75,-1.05+Math.sin(t*.24)*.4,wv),r=8+q.paw*7;x=42+wv*22+Math.cos(a)*r;y=20-wv*8+Math.sin(a)*r;}return[x,y];};
      const m=Math.sin(k*Math.PI)*8,pos=SWARM.map((q,i)=>{const a=at(q,prev[0]),b=at(q,cur[0]);return[Math.round(X0+off+lerp(a[0],b[0],k)+Math.sin(t*.2+i*1.7)*(.7+m*.4)),Math.round(56+lerp(a[1],b[1],k)+Math.cos(t*.23+i*2.3)*(.7+m*.5)-off*.2+Math.sin(t*.05)*2),q.c,(t+i*3)>>1&1];});
      g.globalAlpha=.13;g.fillStyle='#182038';for(const[x,y]of pos)g.fillRect(x-1,y+26,5,2);g.globalAlpha=1;for(const[x,y,c,w]of pos)g.drawImage(beePic(c,w),x-4,y-5);
      if(t===405){Sfx('bump');Sfx('squeak',{in:.1});}if(t===130)Sfx('chime',{v:.35});if(airshow.hi&&t===airshow.hi+60)Sfx('buzz',{v:.5,r:.6});},
    wish:async s=>{const sky=Happen.sky;if(sky){airshow.hi=sky.t+1;sky.life=Math.max(sky.life,sky.t+420);}Sfx('buzz',{v:.6});await s.wait(110);await s.read('You wave. The big bee *waves back*.');await h.seen(s,'fi_beeshow');},end(){airshow.hi=0;}});}});
}
