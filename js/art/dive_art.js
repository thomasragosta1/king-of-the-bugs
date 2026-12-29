'use strict';
// ─────────────────────────────────────────────────────────────
// dive_art.js — what it looks like under water (js/world/dive.js). Everything here is painted once and kept.
//   LOOKS.pond={…}         one kind of water: how deep, its colors from top to bottom, what grows in it, who guards it, who sits on it
//   DiveArt.sky(L) back(L) far(L) floor(L)    the big pictures, 240 pixels wide, drawn at double size
//   DiveArt.plant(kind,h,seed)                one plant, swayed in slices by DiveArt.sway
// A look is a dozen colors and a list. New water = new entry, no new code.
// ─────────────────────────────────────────────────────────────
/** deep: pixels from the surface to the bottom · tones: top to bottom · murk: how dark the edges get down there · weeds: [kind, how many] · mud: ramp of the bottom · bank: ramp of the earth on your side · guard, boss of the surface: who lives there (js/world/divelife.js) */
const LOOKS={
  pond:{deep:760,sky:['#6cc4ec','#9cdcf4','#ccf0f4'],hills:['#5ca890','#3c8868','#2c6c50'],tones:['#a4ecd8','#5cc8c0','#38a4a8','#2a8490','#206678','#184c62','#123850','#0c2640','#081830'],murk:.62,weeds:[['ribbon',5],['feather',4],['lily',3]],mud:'#6a5a44',bank:'#8a6040',grass:'#5cb050',guard:'stickle',top:'duck'},
  dark:{deep:780,sky:['#443470','#684c8c','#b088b8'],hills:['#584078','#3c2c60','#281c48'],tones:['#a894d0','#7864b0','#584894','#443878','#342c62','#28224e','#1e1a3e','#16122e','#0e0a20'],murk:.7,weeds:[['feather',5],['lily',3],['ribbon',2]],mud:'#584868',bank:'#5c4468',grass:'#7c6890',guard:'stickle',top:null},
  salt:{deep:880,sky:['#5cb8f0','#94d8f8','#d0f4f8'],hills:['#78b4c8','#4c90b0','#3c7898'],tones:['#98f0f0','#48c8e8','#2ca0dc','#247cc4','#1e5ea4','#184684','#123264','#0c2048','#081430'],murk:.6,weeds:[['kelp',5],['feather',2]],mud:'#a08c60',bank:'#a07850',grass:'#68b468',guard:'stickle',top:'duck'},
  clear:{deep:760,sky:['#6cc4ec','#9cdcf4','#ccf0f4'],hills:['#6cb898','#489868','#307850'],tones:['#b4f4ec','#70dce0','#48bcd0','#349cbc','#287ca4','#206088','#18486c','#123450','#0c2238'],murk:.5,weeds:[['ribbon',7],['lily',2]],mud:'#8c7c5c',bank:'#8a6040',grass:'#5cb050',guard:'stickle',top:'duck'},
};
for(const k in LOOKS)LOOKS[k].id=k;
const DiveArt={
  _c:{},im(k,w,h,f){return this._c[k]||(this._c[k]=pxCanvas(w,h,f));},
  UP:150,   // canvas pixels of air above the surface
  /** One big sheet of water: bands of color with a dithered seam, darker and darker */
  back(L){return this.im('back'+L.id,240,L.deep/2+40,p=>{const C=L.tones.map(c32),n=C.length-1;for(let y=0;y<p.h;y++){const t=Math.pow(y/p.h,.82)*n,i=Math.min(n-1,t|0);for(let x=0;x<p.w;x++){const w=t-i+(vnoise(x/34,y/12,3)-.5)*.5,f=clamp((w-.5)/.34+.5,0,1);p.d[y*p.w+x]=f>BAYER[((y&3)<<2)|(x&3)]?C[i+1]:C[i];}}});},
  /** The far side of the pond, and air. The surface is its lower edge */
  sky(L){return this.im('sky'+L.id,240,this.UP/2,p=>{const h=p.h;L.sky.forEach((c,i)=>p.rect(0,Math.round(h*i/3.4),240,h,c));for(const[x,y,r]of[[40,14,9],[52,16,7],[30,18,7],[170,9,8],[184,11,10],[198,14,7]])p.ell(x,y,r*1.7,r*.6,'#ffffff');
      L.hills.forEach((c,i)=>{for(let x=0;x<240;x++){const a=h-24+i*8-vnoise(x/(26-i*6),i,7)*16-(i===1?Math.abs(Math.sin(x*.16))*4:0)-(i===2?Math.abs(Math.sin(x*.27+1))*3:0);p.rect(x,Math.round(a),1,h,c);}});p.rect(0,h-4,240,4,mixHex(L.tones[1],'#ffffff',.35));for(let i=0;i<26;i++)p.rect(hash2(i,3)*240,h-4+(i%3),6+hash2(i,4)*12,1,i&1?'#ffffff':L.tones[1]);});},
  /** What stands in the distance: only shapes, a little darker than the water behind them */
  far(L){return this.im('far'+L.id,240,L.deep/2+40,p=>{const R=seeded(5),H_=p.h,c=mixHex(L.tones[5],'#000000',.12),d=mixHex(L.tones[6],'#000000',.15);
      for(let i=0;i<15;i++){const x=R()*240,h=60+R()*190,w=2+R()*2.4,b=(R()-.5)*50;for(let k=0;k<3;k++)p.curve(x+k*7,H_,x+k*7+b*.3,H_-h*.5,x+k*9+b,H_-h*(.7+k*.14),i&1?c:d,w);}
      for(const[x,w,h]of[[20,46,40],[120,70,26],[215,50,56]]){p.ell(x,H_-6,w,h,d);p.ell(x+w*.4,H_-4,w*.6,h*.6,c);}
      // somebody's rowboat, a long time ago
      p.poly([[132,H_-44],[214,H_-58],[205,H_-32],[150,H_-22]],d);p.poly([[136,H_-46],[212,H_-60],[213,H_-57],[136,H_-43]],c);for(let i=0;i<4;i++)p.line(150+i*15,H_-46-i*2.6,154+i*14,H_-24-i*2,c,1.6);});},
  /** The bottom, and the earth of the bank on the left. Transparent everywhere else */
  floor(L){return this.im('floor'+L.id,240,L.deep/2+40,p=>{const H_=L.deep/2,m=ramp(L.mud),b=ramp(L.bank),k=c=>mixHex(c,L.tones[8],.42);
      for(let x=0;x<240;x++){const a=H_-3-vnoise(x/30,1,2)*9-(x<60?(60-x)*.24:0)-(x>190?(x-190)*.3:0);p.rect(x,Math.round(a),1,60,k(m[2]));p.rect(x,Math.round(a),1,2,k(m[4]));p.rect(x,Math.round(a)+2,1,2,k(m[3]));if(x%7===3)p.rect(x,Math.round(a)+7+x%5,3,1,k(m[1]));}
      const R=seeded(9);for(let i=0;i<9;i++){const x=12+i*27+R()*8,r=3+R()*7;p.ball(x,H_-1-vnoise(x/30,1,2)*4+R()*5,r*1.4,r,ramp(k(i&1?'#8a8c98':'#7c7868')),{dither:.3});}
      // your bank: earth with roots in it, and it falls away
      for(let y=0;y<H_;y++){const w=Math.max(0,26*Math.pow(1-y/(H_*.62),1.5))+vnoise(y/9,3,4)*6-2;if(y>H_*.62)break;const t=clamp(y/150,0,.5),c=i=>mixHex(b[i],L.tones[5],t);p.rect(0,y,Math.round(w),1,c(y%11<2?1:2));p.rect(Math.round(w)-2,y,2,1,c(3));if(y%17===4)p.rect(2,y,4,3,c(1));}
      for(const[x,y,l,s]of[[22,3,26,1],[20,14,34,-1],[16,40,22,1],[24,22,14,1]]){p.curve(x,y,x+l*.7,y+4,x+l,y+l*.8*Math.abs(s)+6,mixHex(b[1],L.tones[3],.2),2);p.curve(x+l*.5,y+6,x+l*.7,y+12,x+l*.5,y+20,mixHex(b[1],L.tones[3],.2),1);}});},
  /** The top of the bank with grass on it, where you stand: 100 wide, 26 high, its grass line at y=8 */
  bank(L){return this.im('bank'+L.id,96,34,p=>{const b=ramp(L.bank),g=ramp(L.grass);for(let x=0;x<92;x++){const y=x>78?(x-78)*(x-78)*.09:0;p.rect(x,8+y,1,26,b[2]);p.rect(x,8+y+5,1,3,b[1]);p.rect(x,8+y,1,5,g[2]);p.rect(x,8+y,1,2,g[3]);}for(let i=0;i<34;i++){const x=hash2(i,1)*88,y=8+(x>78?(x-78)*(x-78)*.09:0);p.line(x,y,x+hash2(i,2)*3-1.5,y-2-hash2(i,3)*5,g[i%3+2]);}for(let i=0;i<9;i++)p.rect(hash2(i,5)*84,18+hash2(i,6)*12,2,1,b[3]);p.ell(12,7,2,2,'#f8d048');p.ell(66,6,1.6,1.6,'#ffffff');});},

  // ── what grows ──
  plant(kind,h,s){return this.im(kind+h+'.'+s,kind==='lily'?56:30,h,p=>{const R=seeded(s*7+h),H_=h-1;
      if(kind==='ribbon'){for(let i=0;i<5;i++){const x=6+i*4.4,k=h*(.62+R()*.38),b=(R()-.5)*15,g=ramp(['#3c9850','#58b058','#2c8058'][i%3]);p.limb([[x,H_],[x+b*.2,H_-k*.35],[x+b*.8,H_-k*.7],[x+b,H_-k+2]],2.1,.7,g);}}
      else if(kind==='kelp'){const g=ramp('#a08430');p.limb([[15,H_],[13,h*.6],[17,h*.3],[15,3]],1.3,.8,g);for(let y=6;y<h-6;y+=9){const d=(y/9|0)&1?1:-1,x=15+Math.sin(y*.04)*2;p.limb([[x,y],[x+d*6,y-3],[x+d*12,y+3]],2.4,.6,g);p.ball(x+d*2,y,1.8,1.8,ramp('#c8a848'));}}
      else if(kind==='feather'){const g=ramp(['#4c9860','#6c9848','#3c8870'][s%3]);const X_=y=>15+Math.sin(y*.05+s)*3;for(let y=h-1;y>2;y--)p.rect(X_(y),y,1,1,g[1]);for(let y=4;y<h;y+=5){const w=Math.min(11,3+y*.14)*(.85+R()*.3),x=X_(y);for(const d of[-1,1]){p.line(x,y,x+d*w,y-w*.5,g[3]);p.line(x,y+1,x+d*w*.8,y+1-w*.24,g[2]);}}}
      else{// a water lily: the pad from below, and a stem all the way down
        const g=ramp('#6cbc50');p.curve(28,6,22+s*4%14,h*.5,28,H_,mixHex(g[2],'#7c5040',.35),2);p.ell(28,5,26,4.4,'#a8506c');p.ell(28,3.6,26,3.4,g[2]);p.ell(26,3,22,2,g[3]);for(const a of[-20,-11,0,11,20])p.line(28,5,28+a,8,'#c87088');}});},
  /** Sways a plant whose foot is at x,y: in slices, and the top moves most */
  sway(g,im,x,y,t,amp=6,z=2){const n=Math.ceil(im.height/14),w=im.width*z;for(let i=0;i<n;i++){const v=i*14,h=Math.min(14,im.height-v),k=1-v/im.height;g.drawImage(im,0,v,im.width,h,Math.round(x-w/2+Math.sin(t*.022+v*.03)*amp*k*k),Math.round(y-(im.height-v)*z),w,h*z);}},

  // ── the crumb: 5 a whole one … 1 the last bite ──
  crumb(k){return this.im('crumb'+k,24,24,p=>{p.ball(12,12,9.6,9,ramp('#d8944c'),{dither:.4});p.ell(9.4,8.6,5,3.4,'#f0bc7c');for(const[x,y,r]of[[8,9,1.7],[15,8,1.5],[11,15,1.8],[17,14,1.5],[6.5,14,1.2],[13,11,1]]){p.ell(x,y,r,r,'#5a3018');p.set(x-.5,y-.6,'#8c5430');}
      for(const[x,y,r]of[[21,6,5],[20,18,6],[4,20,6],[3,7,5]].slice(0,5-k))p.ell(x,y,r,r,null);if(k<2)p.ell(18,12,3.6,5,null);p.outline();});},

  // ── who doesn't want you here ──
  /** A stickleback father in spring: blue eye, red belly, and a nest to guard. 60×40, facing left. pose 0, 1: swimming · 2: he has seen you · 3: here he comes */
  stickle(f){return this.im('stickle'+f,64,44,p=>{const up=f>1,b=ramp('#5c9cb4'),r=ramp('#e84c38'),y=23,w=f===1||f===3?1:-1,fin=ramp('#88c8c8');
      p.poly([[52,y],[62,y-8+w*2],[59,y+w],[62,y+9+w*2]],fin[2]);p.line(53,y,61,y-6+w*2,fin[1]);p.line(53,y,61,y+7+w*2,fin[1]);p.line(53,y,59,y+w,fin[3]);   // tail
      p.poly([[34,y-9],[46,y-14],[48,y-4]],fin[2]);p.poly([[36,y+8],[46,y+13],[48,y+4]],fin[2]);p.line(37,y-10,45,y-13,fin[4]);
      p.gpoly([[46,y-4],[55,y-1.6],[55,y+1.6],[46,y+5]],b);
      p.ball(27,y,21,up?12.5:10.5,b,{dither:.4});p.ball(17,y+.5,13.5,up?11.5:10,b,{dither:.4});
      p.clip();p.ell(16,y+10,19,up?9:7,r[2]);p.ell(12,y+8,11,5,r[3]);p.ell(30,y+12,14,4,'#f4c8a8');for(let i=0;i<7;i++)p.line(28+i*4,y-9,27+i*4,y+5,i&1?'#4888a4':'#8cc4d0');p.ell(26,y-9,20,2.6,'#3c7088');p.unclip();
      p.curve(24,y-6,28,y,24,y+7,'#3c6c84');   // gill
      p.poly(w>0?[[27,y+1],[37,y+7],[30,y+8]]:[[27,y+1],[38,y+2],[32,y+7]],fin[3]);p.line(27,y+1,w>0?35:36,w>0?y+6:y+3,fin[1]);
      for(const[x,k]of[[19,1],[26,1.15],[33,.9]]){const h=(up?10:4)*k,q=up?0:4;p.line(x+1,y-(up?11.5:9.5),x+q+1,y-(up?11.5:9.5)-h,'#28485c',2);p.line(x,y-(up?11.5:9.5),x+q,y-(up?11.5:9.5)-h,'#d8f0f0');}   // three spikes
      p.ell(11.5,y-3,4.6,4.8,'#ffffff');p.ell(10.6,y-2.6,3.4,3.6,'#30a0f0');p.ell(10,y-2.4,1.9,2.2,'#101828');p.set(9,y-4,'#ffffff');p.set(10,y-4,'#ffffff');
      if(up){p.line(6,y-9.4,16,y-6.4,'#101828',2);}else p.line(7,y-8.4,15,y-8.2,'#28485c');   // eyebrow
      if(f===3){p.ell(4.6,y+4.6,3,3.4,'#7c1c28');p.ell(4.2,y+5,1.6,2,'#f08080');}else if(up){p.line(3,y+4,10,y+6,'#7c1c28',2);}else{p.curve(3,y+3,6,y+5.4,10,y+3.4,'#7c1c28');}
      p.outline();});},
  /** His nest: a tunnel of bits of plants, and he is very proud of it */
  nest(){return this.im('nest',44,26,p=>{const g=ramp('#7c8c40');p.ell(22,18,20,8,g[1]);p.ball(22,15,18,10,g,{dither:.6});for(let i=0;i<34;i++){const x=5+hash2(i,1)*34,y=7+hash2(i,2)*16;p.line(x,y,x+hash2(i,3)*9-4,y+hash2(i,4)*5-3,[g[0],g[3],g[4],'#a08c48'][i%4]);}p.ell(13,17,5.4,5,'#20281c');for(const[x,y]of[[12,18],[15,19],[13,16]])p.ell(x,y,1.3,1.3,'#f8c878');p.outline();});},
  /** A shelf of earth and stone that sticks out of the left side: his nest stands on it */
  ledge(L){return this.im('ledge'+L.id,76,34,p=>{const k=(c,q=.38)=>mixHex(c,L.tones[6],q),m=ramp(L.bank),s=ramp('#7c7868');p.gpoly([[0,8],[52,8],[70,12],[60,22],[34,30],[0,33]],m.map(c=>k(c)),{dither:.5});for(const[x,y,r]of[[14,20,7],[34,18,6],[50,15,5],[24,27,4]])p.ball(x,y,r*1.3,r,s.map(c=>k(c)));for(let x=0;x<70;x++){const y=x>52?8+(x-52)*.22:8;p.rect(x,y-1,1,3+(x*7%4),k('#5c9848',.2));p.set(x,y-2,k('#8cc860',.15));}p.outline();});},
  /** A duck, seen from where the bugs are. The hull, 96×44, its belly at the bottom */
  duck(){return this.im('duck',104,46,p=>{const b=ramp('#c8c0b4'),c=ramp('#8c5434');p.poly([[82,8],[103,0],[99,14],[84,20]],ramp('#5c5048')[2]);p.line(86,12,101,3,'#f8f4e8',2);p.ball(52,8,42,28,b,{dither:.4});p.ball(24,8,21,24,c,{dither:.4});p.clip();for(let i=0;i<16;i++){const x=34+i%6*9+(i/6|0)*4,y=12+(i/6|0)*7;p.curve(x,y,x+3,y+3,x+6,y,'#a49c90');}p.rect(0,0,104,3,'#ffffff60');p.unclip();p.outline();});},
  /** The same duck above the water: a back, a wing, and the head when it isn't down below */
  back_(h){return this.im('dback'+h,112,60,p=>{const b=ramp('#c8c0b4'),c=ramp('#8c5434'),g=ramp('#208860'),y=ramp('#f0b428');p.poly([[84,50],[110,36],[106,58],[84,60]],ramp('#5c5048')[2]);p.ball(56,60,44,20,b,{dither:.4});p.ball(28,60,20,17,c,{dither:.4});p.ell(64,52,24,9,b[3]);p.ell(66,50,20,6,b[4]);p.line(50,57,84,54,'#5870b8',3);p.line(50,59,84,56,'#ffffff',1);
      if(h){p.limb([[26,54],[22,40],[24,26]],7,6,g);p.rect(17,40,13,3,'#f8f8f0');p.ball(24,20,11,10.6,g,{dither:.4});p.poly([[15,18],[2,21],[2,25],[15,26]],y[3]);p.line(3,23,15,22,y[1]);p.ell(20,16,3,3,'#ffffff');p.ell(19.4,16.2,1.7,1.9,'#101828');p.set(19,15,'#ffffff');}p.outline();p.poly([[0,58],[112,58],[112,60],[0,60]],null);});},
  foot(f){return this.im('foot'+f,24,24,p=>{const o=ramp('#f08c28');if(f){p.limb([[4,2],[8,8],[13,11]],1.6,1.3,o);p.poly([[11,8],[23,8],[22,14],[19,19],[13,14]],o[2]);p.line(12,10,22,9,o[4]);p.line(12,11,21,14,o[3]);p.line(12,12,19,18,o[3]);}else{p.limb([[4,2],[5,8],[4,13]],1.6,1.3,o);p.poly([[3,11],[6,11],[9,21],[4,22],[0,19]],o[2]);p.line(4,12,1,19,o[4]);p.line(5,12,4,21,o[3]);p.line(5,12,8,20,o[3]);}p.outline();});},
  /** Its head, upside down, bill to the lower left. 0 shut, 1 open, 2 full and surprised */
  head(f){return this.im('head'+f,46,44,p=>{const g=ramp('#208860'),y=ramp('#f0b428');p.ball(28,14,12.6,12.6,g,{dither:.4});p.rect(20,0,18,4,'#f8f8f0');p.rect(20,0,18,1,'#c8c8bc');
      if(f===1){p.poly([[20,16],[7,22],[1,27],[4,30],[13,29],[25,24]],y[3]);p.poly([[25,24],[17,31],[13,39],[18,42],[25,36],[31,25]],y[2]);p.poly([[20,24],[13,29],[16,32],[22,28]],'#a83c40');p.line(20,17,6,24,y[4]);}
      else{p.poly([[19,18],[7,27],[2,34],[6,38],[14,36],[29,26]],y[2]);p.line(19,19,5,33,y[4],2);p.line(24,26,8,36,y[0]);}
      p.ell(9,f===1?25:31,1,1,'#7c5010');const e=f===2?4.4:3.4;p.ell(24,15,e,e,'#ffffff');p.ell(23.4,15.6,e-1.6,e-1.4,'#101828');p.set(22,14,'#ffffff');if(f===2)p.ell(15,25,3,2.6,'#e8b070');p.outline();});},
  /** The bubble that a diving bell spider lives in */
  bell(){return this.im('bell',56,50,p=>{p.ell(28,26,26,23,'#c8f0f840');p.ring(28,26,26,23,'#e8fcffc0',1.6);p.ring(28,26,24,21,'#a0dcf080',1.4);p.ell(16,14,6,4,'#ffffffd0');p.ell(12,22,2,2.6,'#ffffffa0');p.curve(38,43,48,38,50,26,'#ffffff90',1.6);for(let i=0;i<5;i++)p.line(8+i*10,3+Math.abs(i-2)*3,28+(i-2)*2,-4,'#f0f8f880');});},
  bubble(r){return this.im('bub'+r,r*2+2,r*2+2,p=>{p.ring(r+.5,r+.5,r,r,'#d8f8ffd0');p.ell(r-.6,r-.6,r*.3,r*.26,'#ffffff');});},
  /** Darker toward the edges, for down there. One picture, 120×108, blown up */
  murk(L){return this.im('murk'+L.id,120,108,p=>{const[r,g,b]=hexRGB(L.tones[8]);for(let y=0;y<108;y++)for(let x=0;x<120;x++){const d=Math.hypot((x-60)/74,(y-50)/64),a=clamp((d-.42)*1.5,0,1),q=Math.floor(a*9+BAYER[((y&3)<<2)|(x&3)]*.9)/9;p.d[y*120+x]=((clamp(q,0,1)*255<<24)|(b<<16)|(g<<8)|r)>>>0;}});},
  /** The thumb that shows how, until you have done it once */
  thumb(){return this.im('thumb',22,26,p=>{const s=ramp('#ffd8b8');p.ball(11,10,8.6,9,s);p.rect(4,12,15,14,s[3]);p.rect(3,14,2,12,s[1]);p.ell(11,7,5.4,4.4,'#fff4ec');p.ring(11,7,5.4,4.4,'#f0b8a0');p.outline('#38304c');});},
};
