'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 6 · SORRY WE MISSED YOU
// The mystics turn out to be a delivery company. One parcel, 419 million
// years late, and nobody down there will admit to being in charge.
// Clues planted: the dusty chair and the bunk of somebody who loves coffee,
// rain and crosswords; "ten years ago, that's when nothing"; the hold door
// that says YOUR MAJESTY; the Returns Department on the answering machine.
// ─────────────────────────────────────────────────────────────
(()=>{
const{TAU,mix,thing,shade,done,halo,drum,box,plate,port,badge,txt,txtW,TINY,BOLD,scrawl,HULL,NAVY,GOLD,MINT,WOOD}=window.WEIRD_KIT;
const step=(...q)=>q.includes(G.quest),after=q=>questReached(q),onShip=()=>!flag('c6_done');

// ── colours ─────────────────────────────────────────────────
// The hold is the ship with a forest in it. The quarters are the ship with the lights turned down.
THEMES.ch06_hold=Object.assign({},THEMES.ship,{ground:['plate','#66748f'],tall:'#3d9a58',moss:'#58a858',water:'#3f98c8',floor:'#7a86a2',floor2:'#5c6a92',rug:'#a8503c',metal:'#d0a848',wall:['#56648a','#2e3658'],flower:['#f8d860','#f0a0c0']});delete THEMES.ch06_hold._r;
THEMES.ch06_bunks=Object.assign({},THEMES.ship,{floor:'#8a84a8',floor2:'#6c7296',rug:'#c06848',wall:['#64629a','#34325c']});delete THEMES.ch06_bunks._r;

// ── things ──────────────────────────────────────────────────
const PC=['#c8935a','#e0b880','#88a8dc','#b87848','#e8a0a8','#90c098','#d8c070'];
/** One parcel, seen from the front and a little above. */
const pack=(p,x,y,w,d,h,c,s=0)=>{const r=ramp(c);box(p,x,y,w,d,h,r);if(s%3===1){p.rect(x+(w>>1)-1,y,2,d+h-1,'#d84c48');p.rect(x,y+d+(h>>1),w,1,'#b03840');}else{p.rect(x+(w>>1)-1,y,3,d+Math.min(4,h>>1),'#f0dcb0');p.rect(x+(w>>1)+1,y+d,1,Math.min(4,h>>1),'#c8b080');}if(w>10&&h>7){p.rect(x+1,y+d+h-5,5,3,'#fbf4e0');p.rect(x+2,y+d+h-4,3,1,'#8c7c84');p.rect(x+w-4,y+d+1,3,3,s%2?'#58a0d8':'#e05850');}};
// Three shelves of undelivered post. Every variant is packed differently.
thing('ch06_rack',{w:3,h:1,variants:5,size:[52,66],paint(p,o,s){
  const I=ramp('#5c6890'),R=k=>hash2(k,s*7+3,11);p.rect(2,6,48,56,'#1e2444');
  for(let q=0;q<3;q++){const y=8+q*18;let x=5+Math.floor(R(q)*2),n=0;while(x<45){const w=8+Math.floor(R(q*9+n+1)*9),h=7+Math.floor(R(q*7+n+20)*5);if(x+w>48)break;if(R(q*5+n+40)>.1)pack(p,x,y+15-h-3,w,3,h,PC[Math.floor(R(q*3+n+60)*7)],Math.floor(R(q+n+80)*6));x+=w+1;n++;}
    p.rect(2,y+15,48,3,I[3]);p.rect(2,y+15,48,1,I[4]);p.rect(2,y+17,48,1,I[1]);}
  for(const x of[1,48]){p.rect(x,4,3,60,I[3]);p.rect(x,4,1,60,I[4]);p.rect(x+2,4,1,60,I[1]);for(let y=8;y<62;y+=6)p.set(x+1,y,I[0]);}
  p.rect(1,3,50,2,I[4]);done(p,26,63,25,2.6);}});
// A sign made of light. o.t is what it says (capitals), o.c the colour.
thing('ch06_sign',{w:1,h:1,size:[72,46],frames:6,fps:5,light:{x:8,y:-28,r:34,c:'#58d8f0',a:.8},paint(p){drum(p,36,40,42,6,2,HULL);p.ell(36,39.6,4,1.2,'#a0f8ff');done(p,36,42,7,2);},
  live(p,o,f){const s=o.t||'?',L=s.split('|'),w=Math.max(...L.map(l=>txtW(l)))+9,h=L.length*8+5,x=36-(w>>1),y=26-h+(f%6<3?0:1),c=o.c||'#70e8ff';p.behind=true;p.poly([[34,39],[38,39],[36+w*.42,y+h],[36-w*.42,y+h]],c+'30');p.behind=false;
    p.rect(x,y,w,h,'#0c2850e8');p.rect(x,y,w,1,c);p.rect(x,y+h-1,w,1,c);p.rect(x,y,1,h,c);p.rect(x+w-1,y,1,h,c);L.forEach((l,i)=>txt(p,l,36.5,y+3+i*8,'#eaffff'));p.rect(x+1,y+1+(f*4)%(h-2),w-2,1,'#ffffff40');}});
// Trees from a parcel labelled ONE FERN.
thing('ch06_fern',{w:1,h:1,variants:3,size:[76,88],paint(p,o,s){
  const T=ramp('#7c5a3c'),Fg=[ramp('#3f9650'),ramp('#4ca458'),ramp('#2f8458')][s],cx=38,top=[24,30,20][s],lean=[-3,2,4][s];
  for(let y=84;y>top;y--){const u=(84-y)/(84-top),x=cx+lean*u*u,w=4.6-u*1.8;for(let i=-w;i<=w;i++)p.set(x+i,y,T[i<-w*.4?3:i>w*.45?1:2]);if(y%5===0)p.rect(Math.round(x-w),y,Math.round(w*2)+1,1,T[0]);if(y%5===1)p.set(x-w+1,y,T[4]);}
  const hx=cx+lean,hy=top,N=[[-34,12],[34,14],[-30,-2],[30,0],[-22,-14],[23,-13],[-10,-20],[11,-21],[-24,24],[25,25]];
  N.forEach(([dx,dy],k)=>{const n=26,mx=dx*.55,my=dy*.5-13;for(let i=2;i<=n;i++){const u=i/n,x=2*u*(1-u)*mx+u*u*dx,y=2*u*(1-u)*my+u*u*dy,L=(1-Math.abs(u-.45)*1.5)*8+1.5;const q=k<2||k>7?1:2;
      for(let j=0;j<L;j++){p.set(hx+x+(dx>0?-.25:.25)*j,hy+y+j,Fg[i%3===0?q-1:j<1?4:j<L*.45?q+1:q]);if(j<L*.55)p.set(hx+x+(dx>0?.3:-.3)*j,hy+y-j*.7,Fg[i%3===0?q:3]);}}});
  p.ball(hx,hy,4,3,ramp('#a8743c'));for(const[a,b]of[[-5,-6],[5,-7],[0,-9]]){p.line(hx,hy,hx+a,hy+b,Fg[3]);p.ell(hx+a,hy+b,1.4,1.4,Fg[4]);}
  done(p,cx,84,12,3);}});
// Horsetails: the straws of the Carboniferous
thing('ch06_horsetail',{w:1,h:1,variants:2,size:[34,56],paint(p,o,s){const G1=ramp('#58a860'),D=ramp('#3a8450');
  for(const[x,h,k]of s?[[9,34,0],[24,28,1],[17,46,0]]:[[12,44,0],[23,36,1]]){const r=k?D:G1;for(let y=52;y>52-h;y--){const u=(52-y)/h;p.rect(x-1,y,3,1,r[2]);p.set(x-1,y,r[3]);p.set(x+1,y,r[1]);if(y%7===0){p.rect(x-1,y,3,1,'#2c3828');p.rect(x-1,y+1,3,1,'#e8dca0');const L=(1-u)*9+2;for(let i=1;i<L;i++){p.set(x-1-i,y-i*.7,r[i>L*.6?4:3]);p.set(x+1+i,y-i*.7,r[2]);}}}p.ell(x,52-h,1.8,3.4,ramp('#c89858')[2]);p.set(x-1,51-h,'#f0d090');}
  done(p,17,52,11,2.4);}});
// The parcel it all came out of. One corner of the lid is still trying.
thing('ch06_onefern',{w:3,h:2,size:[84,76],paint(p){const W=ramp('#b8844c'),Fg=ramp('#48a058');
  for(const[x0,y0,x1,y1]of[[40,34,6,18],[44,32,78,14],[38,32,20,4],[46,32,62,3],[42,32,42,0],[36,36,2,34],[48,36,82,32]])for(let i=0;i<30;i++){const u=i/30,x=lerp(x0,x1,u),y=lerp(y0,y1,u)-Math.sin(u*Math.PI)*8,L=(1-Math.abs(u-.5)*1.4)*7+1;for(let j=0;j<L;j++){p.set(x-j*.3,y+j,Fg[i%3?j<1?4:2:1]);p.set(x+j*.3,y-j*.6,Fg[i%3?3:2]);}}
  p.rect(12,38,60,8,'#2c1c1c');p.rect(12,46,60,24,W[2]);p.rect(12,46,60,1,W[4]);for(let y=52;y<70;y+=6)p.rect(12,y,60,1,W[1]);for(const x of[12,40,68]){p.rect(x,44,4,26,W[3]);p.rect(x,44,1,26,W[4]);p.rect(x+3,44,1,26,W[1]);p.set(x+1,48,W[0]);p.set(x+1,66,W[0]);}
  p.poly([[4,44],[14,30],[18,34],[14,48]],W[3]);p.poly([[70,46],[80,36],[83,42],[74,52]],W[1]);
  for(const x of[22,34,52,62]){const L=6+hash2(x,3)*12;for(let y=0;y<L;y++){p.set(x+Math.sin(y*.5)*1.5,44+y,Fg[2]);p.set(x+1+Math.sin(y*.5)*1.5,44+y,Fg[3]);}}
  p.rect(18,54,21,12,'#fbf4e0');p.rect(18,54,21,1,'#ffffff');p.rect(18,65,21,1,'#c8b8a0');txt(p,'ONE',28.5,55.5,'#c03028');txt(p,'FERN',28.5,60.5,'#c03028');
  done(p,42,69,33,3.4);}});
// Where the belts come from, and go
thing('ch06_chute',{w:1,h:1,size:[22,34],frames:2,fps:2,paint(p){box(p,1,4,20,6,22,HULL);p.rect(3,14,16,15,'#0c1030');for(let i=0;i<5;i++){p.rect(3+i*3+(i>2?1:0),14,3,8+(i%2)*2,NAVY[i%2?2:3]);}for(let i=0;i<20;i++)p.rect(1+i,11,1,2,((i+1)>>2)&1?'#2c2c48':'#f0c040');done(p,11,31,10,2);},live(p,o,f){p.rect(15,6,3,2,f?'#58f0b8':'#208060');}});
// The sacred tablet
thing('ch06_clip',{w:1,h:1,flat:true,solid:false,size:[18,18],paint(p){p.poly([[4,4],[14,2],[16,14],[6,17]],'#8a5a34');p.poly([[4,4],[13,2],[15,13],[6,16]],'#b07c48');p.poly([[5,5],[13,4],[14,13],[7,15]],'#fbf6e6');for(let i=0;i<4;i++)p.line(7+i*.3,7+i*2,12+i*.3,6+i*2,i%2?'#a8a0b0':'#6c7898');p.line(6,3,11,2,'#d8dce8',2);p.outline('#2c1c20');}});
// A lamp with a small sun in it
thing('ch06_lamp',{w:1,h:1,size:[24,52],frames:4,fps:3,light:{x:8,y:-36,r:46,c:'#ffe8b0',a:.9},paint(p){drum(p,12,46,48,6,2,HULL);p.rect(11,18,3,28,HULL[2]);p.rect(11,18,1,28,HULL[4]);p.rect(13,18,1,28,HULL[1]);p.rect(10,32,5,2,GOLD[2]);drum(p,12,17,19,5,1.8,GOLD);p.ring(12,10,8,8,HULL[2],1);p.outline();shade(p,12,48,8,2.2);},live(p,o,f){p.ball(12,10,5+(f===1?.6:0),5+(f===1?.6:0),['#e88820','#f8b840','#fce078','#fff6c8','#ffffff']);p.set(9,6,'#ffffff');p.behind=true;p.ell(12,10,7.4,7.4,'#ffe8a050');p.behind=false;}});
// The tractor beam's controls: a stick, a red button, a screen with a cross on it.
thing('ch06_rig',{w:2,h:1,size:[42,48],frames:4,fps:4,light:{x:16,y:-26,r:36,c:'#60e8b0',a:.7},paint(p){p.rect(4,30,34,14,HULL[2]);p.rect(4,30,34,1,HULL[4]);p.rect(4,43,34,1,HULL[1]);p.rect(36,30,2,14,HULL[1]);for(let i=0;i<34;i++)p.rect(4+i,40,1,3,((i+1)>>2)&1?'#2c2c48':'#f0c040');
  p.poly([[2,32],[6,24],[36,24],[40,32]],NAVY[2]);p.rect(6,24,30,1,NAVY[4]);plate(p,9,3,24,20,NAVY);p.rect(11,5,20,15,'#0c4038');
  p.rect(11,26,2,5,'#c8d0e0');p.ball(12,24,2.6,2.6,ramp('#e8b038'));p.ell(29,28,4,2.2,'#701818');done(p,21,44,19,2.6);},
  live(p,o,f){p.line(21,6,21,18,'#28a070');p.line(12,12,30,12,'#28a070');p.ring(21,12,5,4,'#58f0a8',1);p.set(15+f*3,9+(f&1)*5,'#ffffff');const on=flag('ch06_fuse');p.ell(29,27,3,1.6,on?(f<2?'#ff5848':'#c83028'):'#6a2828');if(on&&f<2)p.set(28,26,'#ffd0c0');}});
thing('ch06_fuse',{w:1,h:1,size:[24,34],frames:6,fps:6,light:{x:8,y:-12,r:44,c:'#ffb850',a:1},paint(p){drum(p,12,26,30,5,1.8,HULL);p.rect(9,12,7,14,'#fff4c8');p.rect(9,12,1,14,'#ffffff');p.rect(15,12,1,14,'#d8b878');drum(p,12,9,12,5,1.8,HULL);p.set(16,20,'#806040');p.set(15,21,'#806040');p.set(16,22,'#806040');done(p,12,31,7,2);},live(p,o,f){for(let y=13;y<26;y++)p.rect(12+Math.round(Math.sin(y*1.1+f*2)*1.6),y,1,1,f%3?'#ff9830':'#ff5020');halo(p,12,19,9+f%2,11,'#ffb850',[['40',.7],['20',1]]);}});
// Somebody's holiday: a deck chair and a very hopeful umbrella
thing('ch06_deckchair',{w:1,h:1,variants:3,size:[26,34],paint(p,o,s){const C=[['#e85848','#fbf4e4'],['#3890c8','#fbf4e4'],['#48a868','#f8e080']][s],W=ramp('#b07c48');p.line(5,30,20,10,W[2],2);p.line(21,30,7,14,W[1],2);p.line(5,24,5,31,W[2],2);p.line(20,24,20,31,W[1],2);for(let y=6;y<24;y++)for(let x=5;x<21;x++)p.set(x,y+Math.round(y>17?2:0),(x-5)%5<3?C[0]:C[1]);p.rect(4,5,18,2,W[3]);p.rect(4,24,18,3,W[3]);p.rect(4,26,18,1,W[1]);done(p,13,31,11,2.4);}});
thing('ch06_umbrella',{w:1,h:1,size:[52,58],paint(p){p.rect(25,14,2,40,'#d8c8a8');p.rect(26,14,1,40,'#a89878');for(let x=2;x<50;x++){const u=(x-26)/24,t=Math.round(20-Math.sqrt(1-u*u)*17),b=21+Math.round(Math.abs(Math.sin((x-2)/48*Math.PI*4))*3),k=Math.floor((x-2)/8);for(let y=t;y<=b;y++)p.set(x,y,(k%2?['#fbf4e4','#ffffff','#d8ccc0']:['#e85848','#f88068','#b83840'])[y<t+3?1:y>b-2?2:0]);}p.ell(26,3,1.6,1.6,'#f8d048');p.ell(26,54,6,2,'#e8d8a8');done(p,26,55,12,2.6);}});
thing('ch06_suitcase',{w:1,h:1,size:[26,28],paint(p){const r=ramp('#a04860');box(p,3,9,20,4,12,r);p.rect(3,16,20,2,'#e0a860');p.ring(13,8,4,3,'#6a4028',2);p.rect(9,14,2,6,'#e8c060');p.rect(16,14,2,6,'#e8c060');p.rect(5,13,5,3,'#f8f0d8');p.set(20,20,'#58a0d8');p.set(19,21,'#58a0d8');done(p,13,24,11,2.2);}});
// The oldest slip they still have the master of. It is carved, because paper had not happened yet.
thing('ch06_slab',{w:2,h:1,size:[54,56],light:{x:16,y:-26,r:36,c:'#ffe0a0',a:.7},paint(p){const S=ramp('#b8a890');p.rect(10,42,34,9,HULL[2]);p.rect(10,42,34,1,HULL[4]);p.rect(10,50,34,1,HULL[1]);p.rect(22,45,10,3,GOLD[2]);
  p.poly([[3,12],[9,5],[30,3],[45,6],[51,12],[50,22],[51,34],[44,41],[12,42],[4,36],[2,24]],S[1]);p.poly([[3,12],[9,5],[30,3],[45,6],[50,12],[48,22],[49,33],[42,39],[12,40],[5,34],[3,24]],S[3]);p.path([[4,24],[4,13],[10,6],[30,4],[44,7]],S[4]);for(let i=0;i<40;i++)p.set(6+hash2(i,1)*40,8+hash2(i,2)*30,S[i%2?2:4]);
  txt(p,'SORRY',27,9,S[0],BOLD);txt(p,'WE MISSED',27,20,S[0]);txt(p,'YOU',27,28,S[0]);p.rect(10,34,3,3,S[1]);p.line(10,34,13,37,S[0]);p.rect(15,35,20,1,S[1]);
  p.outline();shade(p,27,51,20,2.6);}});
// Four mugs with rings under them, and a crossword nobody has touched for ten years
thing('ch06_docdesk',{w:2,h:1,size:[38,40],paint(p){const W=ramp('#8c7c8c');box(p,2,14,34,9,13,W);p.rect(5,27,3,9,W[1]);p.rect(30,27,3,9,W[1]);p.rect(12,26,14,7,W[3]);p.rect(18,29,3,1,GOLD[2]);
  p.poly([[11,16],[22,15],[23,21],[12,22]],'#f4ecd8');for(let j=0;j<4;j++)for(let i=0;i<8;i++)if((i*3+j*5)%4)p.set(13+i,17+j,(i+j)%3?'#403848':'#c8b8a8');
  for(const[x,y,c]of[[6,12,'#e8e0d0'],[27,11,'#88a8d8'],[32,14,'#d87868'],[6,17,'#90b890']]){p.rect(x-2,y,5,5,c);p.rect(x-2,y,1,5,'#ffffff');p.ell(x,y,2,1,'#5c3820');p.set(x+3,y+1,c);p.set(x+4,y+2,c);p.set(x+3,y+3,c);}
  p.ring(18,14,2,1,'#a07858',1);for(const[x,y]of[[3,15],[28,20],[34,22]])p.rect(x,y,3,1,'#d8d0d8');done(p,19,36,17,2.4);}});

// She walks, she chews, she sits for her portrait.
{const D=Chars.draw,PT=Chars.portrait;
  Chars.draw=function(g,id,x,y,dir,fr,o={}){if(id!=='ch06_cow')return D.apply(this,arguments);const e=o.ent||{},t=o.t||0;if(dir==='left')e.flip=true;else if(dir==='right')e.flip=false;const im=cowArt(e.moving?1+Math.floor(e.anim)%2:0,!e.moving&&(t>>4)%5<3&&(t>>3)&1);x=Math.round(x);y=Math.round(y);g.save();if(e.flip){g.translate(x*2,0);g.scale(-1,1);}g.drawImage(im,x-17,y-22);g.restore();};
  Chars.portrait=function(id,o={}){if(id!=='ch06_cow')return PT.apply(this,arguments);return art('cowface'+(o.talk?1:0)+(o.blink?1:0),76,76,p=>{const W=ramp('#f4f0e8'),K=ramp('#5a4a50'),N=ramp('#f0a8a0'),m=o.talk?4:0;
    p.rect(0,0,76,76,'#88c8f0');for(let i=0;i<76;i++){const h=44+Math.sin(i*.09)*5;p.rect(i,h,1,76-h,'#78c060');if(i%4===0)p.rect(i,h-2,1,3,'#58a048');}for(let i=0;i<30;i++)p.set(hash2(i,1)*76,52+hash2(i,2)*24,'#a0e078');
    p.ball(38,82,30,22,W);for(const s of[-1,1]){p.poly([[38+s*17,24],[38+s*37,22],[38+s*36,32],[38+s*22,34]],s<0?K[2]:W[2]);p.poly([[38+s*21,26],[38+s*33,25],[38+s*32,30],[38+s*23,31]],N[2]);p.line(38+s*10,15,38+s*15,7,'#e8d8b0',4);p.line(38+s*15,7,38+s*13,4,'#c8b088',3);}
    p.ball(38,32,19,21,W);p.clip();p.ell(25,27,10,14,K[2]);p.ell(23,24,7,9,K[3]);p.unclip();p.ell(38,12,8,4,W[4]);
    if(m){p.ell(38,60+m,13,7,'#7a3038');p.ell(38,63+m,8,3,'#e87888');}p.ball(38,53,18,11,N);for(const s of[-1,1]){p.ell(38+s*8,50,2.4,3,N[0]);p.ell(38+s*11.5,30,4.6,5,'#201820');if(o.blink){p.ell(38+s*11.5,30,4.6,5,s<0?K[2]:W[3]);p.line(38+s*7,32,38+s*16,32,'#201820',2);}else{p.rect(38+s*11.5-2,27,2,3,'#ffffff');p.line(38+s*6.5,26,38+s*17,25,s<0?K[1]:W[1],3);}for(let k=0;k<3;k++)p.line(38+s*(13+k*2),25,38+s*(15+k*2.4),21,'#201820');}
    if(!m)p.curve(27,57,38,62,49,57,N[0],2);p.line(47,58+m,60,54+m,'#58a048',2);p.line(58,54+m,64,50+m,'#8cd068',2);});};}

// ── voices ──────────────────────────────────────────────────
Object.assign(CAST,{
  ch06_ship:{name:'THE SHIP',v:.5},ch06_dark1:{name:'A VOICE',v:.55},ch06_dark2:{name:'ANOTHER VOICE',v:1.3},ch06_dark3:{name:'A THIRD VOICE',v:1},
  ch06_orin:{name:'ORIN, WHO KNEW IT',sprite:'camper',v:1.2},ch06_brisk:{name:'MR. BRISK, ON HOLD',sprite:'business',v:.95},ch06_noll:{name:'ANGLER NOLL',sprite:'fisher',v:.7},ch06_dot:{name:'MAVIS, ON A CRUISE',sprite:'old1',v:.9},ch06_cat:{name:'THE CAT',sprite:'cat',v:1.5},ch06_returns:{name:'RETURNS DEPT.',v:.35},ch06_cow:{name:'A COW',sprite:'ch06_cow',v:.4},
});

// ── the road through the chapter ────────────────────────────
defQuest('c6',{text:'Find out where you are',map:'ship',at:[16,14]});
defQuest('c6_bridge',{text:'Go to the presentation on the bridge',map:'ship',at:[16,3]});
defQuest('c6_seat',{text:'Sit on the stool',map:'shipbridge',at:'ch06_stool'});
defQuest('c6_desk',{text:'Get a stamp at Customer Service',map:'ship',at:'nav'});
defQuest('c6_hold',{text:'Help ENG down in the hold',map:'shiphold',at:'eng'});
defQuest('c6_fuse',{text:'Get the fuse by the ONE FERN crate',map:'shiphold',at:'ch06_fuse'});
defQuest('c6_beam',{text:'Take ENG the fuse',map:'shiphold',at:'eng'});
defQuest('c6_cmd',{text:'Cheer up CMD in his bunk',map:'shipquarters',at:'cmd'});
defQuest('c6_pencil',{text:"Borrow the pencil from DOC's desk",map:'shipquarters',at:'ch06_desk'});
defQuest('c6_note',{text:'Write CMD a review',map:'shipquarters',at:'cmd'});
defQuest('c6_shift',{text:()=>waiting()?'Answer the phone at the front desk':'Get NAV from the front desk',map:'ship',at:()=>waiting()?'ch06_phone':'nav'});
defQuest('c6_trio',{text:'Go to your interview on the bridge',map:'shipbridge',at:'cmd'});
defQuest('c6_form',{text:'Fill out the customs form',map:'shipbridge',at:'ch06_console'});
defQuest('c6_home',{text:()=>stay()?`Get everybody off the ship (${gone()} of 6)`:'Talk to ENG',map:'shiphold',at:()=>stay()?'ch06_'+stay():'eng'});

// ═════════════ SCENES DRAWN BY HAND ═════════════
const lo2=(im,x,y,k=2)=>X.drawImage(im,Math.round(x),Math.round(y),im.width*k,im.height*k);
const still=new Map(),art=(k,w,h,fn)=>{let c=still.get(k);if(!c)still.set(k,c=pxCanvas(w,h,fn));return c;};
/** The ship as you'd see it from a field, if you were a cow. */
const craft=()=>art('craft',74,48,p=>{
  p.ell(37,30,34,9,HULL[1]);p.ell(37,28.4,34,8.4,HULL[3]);p.ell(36,26.6,30,6.4,HULL[4]);p.ell(37,33,20,5,NAVY[2]);p.ell(37,34.4,13,3.4,MINT[1]);p.ell(37,34.8,9,2.2,MINT[3]);
  for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;p.ell(37-Math.cos(a)*30,29+Math.sin(a)*6.4,1.5,1.2,i%2?GOLD[2]:'#ff8068');}
  p.ell(37,20,15,12,'#3c8cb0');p.ell(37,20,13.6,10.6,'#8ce0e8');p.ell(34,17,8,6,'#c4f8f4');for(const[x,c]of[[29,'#68b8e8'],[36,'#2c3f80'],[45,'#f08828']]){p.ell(x,21,3,3.4,'#a4bc9c');p.rect(x-3,16,6,2,c);p.rect(x-2,20,2,2,'#1a1830');p.rect(x+1,20,2,2,'#1a1830');}p.rect(20,24,34,4,HULL[3]);p.rect(20,24,34,1,HULL[4]);
  p.line(26,13,31,9,'#ffffff');pack(p,28,2,10,3,6,'#c8935a',0);pack(p,39,4,8,2,5,'#88a8dc',1);pack(p,48,8,7,2,5,'#e0b880',1);p.rect(22,3,1,12,HULL[1]);p.rect(23,3,6,4,'#e04838');p.outline('#1c1c3c');});

// ── the presentation: slides change when the script says so ──
const SW=200,SH=132;
const slideBase=(p,t,n)=>{p.rect(0,0,SW,SH,'#f2f4fb');p.rect(0,0,SW,17,NAVY[2]);p.rect(0,17,SW,1,GOLD[2]);txt(p,t,8,5,'#ffffff',BOLD,0);badge(p,184,9,9,'#ffffff',NAVY[2],GOLD[2]);txt(p,'SLIDE '+n+' OF 214',SW-6,SH-8,'#a0a8c4',TINY,1);};
const globe=(p,x,y,r,sea,land,s)=>{const q=Math.max(6,r/4.2),W=ramp(sea),L=ramp(land),D=ramp('#d8c080');
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j);if(d>r)continue;const sh=(i+j*.8)/r*.5+(d/r)**4*.45+(hash2(i&1,j&1)-.5)*.12,n=vnoise((i+q*9)/q,(j+q*7)/q,s)*.72+vnoise(i/q*2.6,j/q*2.6,s+3)*.28,k=sh<-.3?4:sh<.12?3:sh<.45?2:sh<.68?1:0;
    let c=n>.6?(n>.71?D:L)[k]:n>.572?mix(W[k],L[Math.min(4,k+1)],.5):W[k];const cl=vnoise((i+j*.35)/(q*1.5),(j-i*.12)/(q*.42),s+5)*.75+vnoise(i/q*1.8,j/q*3,s+8)*.25;if(cl>.655)c=mix(c,['#6c84c0','#a8bce4','#dce8f8','#ffffff','#ffffff'][k],cl>.7?.95:.5);const ic=(vnoise(i/3+40,j/3+40,s+11)-.5)*.7;if(Math.hypot(i/(r*.5),(j+r*.99)/(r*.2))+ic<1||Math.hypot(i/(r*.42),(j-r*1.01)/(r*.15))+ic<1)c=['#88a0d0','#b8cce8','#e4eefa','#ffffff','#ffffff'][k];p.set(x+i,y+j,c);}};
const bugMini=(p,x,y,c)=>{p.rect(x,y,3,2,c);p.set(x-1,y+2,c);p.set(x+1,y+2,c);p.set(x+3,y+2,c);};
const SLIDES=[
  p=>{p.rect(0,0,SW,SH,NAVY[2]);for(let i=0;i<60;i++)p.set(hash2(i,1)*SW,hash2(i,2)*SH,i%4?'#5870b8':'#ffffff');badge(p,100,44,44,'#ffffff',NAVY[2],GOLD[2]);txt(p,'WE ARE SO SORRY',100,78,'#ffffff',BOLD,.5,2-1);p.rect(40,92,120,1,GOLD[2]);txt(p,'A PRESENTATION FOR',100,98,'#a8b8e8');txt(p,'EVERYONE ON EARTH',100,106,'#a8b8e8');},
  p=>{slideBase(p,'THE JOB',2);pack(p,34,48,54,16,42,'#c8935a',0);p.rect(26,46,2,60,'#d8dcec');p.rect(26,106,72,2,'#d8dcec');txt(p,'PARCELS: 1',148,40,NAVY[1],BOLD);txt(p,'SPEED: EARLY!',148,58,'#28a070');txt(p,'MOOD: GREAT',148,68,'#28a070');p.ring(148,92,16,13,'#e05848',2);txt(p,'EASY',148.5,88.5,'#e05848',BOLD);},
  p=>{slideBase(p,'THE ADDRESS',3);globe(p,52,62,26,'#9860c8','#e8a0c8',3);for(let i=-38;i<=38;i++){const y=62+i*.28;if(Math.abs(i)>24||i*.28>0)p.rect(52+i,y,1,2,'#f0d088');}globe(p,146,62,26,'#3f88d8','#58a858',9);txt(p,'URTH',52,98,NAVY[1],BOLD);txt(p,'EARTH',146,98,NAVY[1],BOLD);txt(p,'WHERE IT WAS GOING',52,111,'#7078a0');txt(p,'WHERE IT WENT',146,111,'#d04838');for(let i=0;i<4;i++){p.line(134+i,42,158+i,82,'#e04838');p.line(158+i,42,134+i,82,'#e04838');}},
  p=>{slideBase(p,'DELIVERED!',4);p.rect(8,24,184,96,'#a8dcf0');for(let y=24;y<60;y++)p.rect(8,y,184,1,mix('#78b8e8','#e0f0e8',(y-24)/36));p.ball(162,40,8,8,ramp('#f8d860'));p.rect(8,60,184,26,'#3f98c8');for(let i=0;i<30;i++)p.rect(10+hash2(i,4)*174,62+hash2(i,5)*22,6,1,'#a0dcf0');p.rect(8,84,184,36,'#ecd49c');for(let x=8;x<192;x++)p.rect(x,82+Math.round(Math.sin(x*.12)*1.6),1,3,'#ffffff');for(let i=0;i<50;i++)p.set(10+hash2(i,7)*180,90+hash2(i,8)*28,'#c8a868');
    pack(p,92,82,20,6,16,'#c8935a',0);for(let i=0;i<9;i++){p.ball(48+i*3.6,107-Math.abs(Math.sin(i*.7))*1.4,2.6,2.4,ramp(i%2?'#7a4a38':'#9a6048'));p.set(47+i*3.6,110,'#3a2420');p.set(49+i*3.6,111,'#3a2420');}p.line(81,104,85,101,'#3a2420');p.set(80,105,'#ffffff');txt(p,'NEIGHBOR',62,114,'#8a6038');p.line(62,113,62,112,'#8a6038');},
  p=>{slideBase(p,'A SMALL PROBLEM',5);p.rect(8,24,184,96,'#788cb0');for(let y=24;y<92;y++)p.rect(8,y,184,1,mix('#50608c','#98acc4',(y-24)/68));p.rect(8,90,184,30,'#8c9458');for(let x=8;x<192;x++)p.rect(x,88+Math.round(Math.sin(x*.09)*1.5),1,3,'#a8b068');for(let i=0;i<70;i++){const x=10+hash2(i,2)*178,y=26+hash2(i,3)*70;p.line(x,y,x-2,y+6,'#c0d4ec');}
    pack(p,86,92,22,6,16,'#a87850',0);const F=ramp('#e0c8a0');for(const[x,h,w]of[[40,50,5],[66,34,4],[97,64,7],[126,42,5],[152,56,6],[176,28,4]]){for(let y=0;y<h;y++){const q=w*(1-.35*y/h);p.rect(x-q,94-y,q*2,1,F[2]);p.rect(x-q,94-y,q*.6,1,F[4]);p.rect(x+q*.4,94-y,q*.6,1,F[1]);}p.ell(x,94-h,w*.65,2.6,F[4]);}
    p.rect(122,100,66,16,'#fbf4e0');txt(p,'KEEP DRY!',155,105,'#c03028');},
  p=>{slideBase(p,'SIGNATURES SO FAR',6);[['TRILOBITES','WENT EXTINCT','ON PAGE TWO'],['T. REX','DROPPED','THE PEN'],['HUMANS','ALL OF THEM','SAID ME!']].forEach(([a,b,c],i)=>{const x=8+i*63;p.rect(x,24,58,78,'#ffffff');p.rect(x,24,58,1,'#c8d0e4');p.rect(x,101,58,1,'#c8d0e4');p.rect(x,24,1,78,'#c8d0e4');p.rect(x+57,24,1,78,'#c8d0e4');txt(p,a,x+29,28,NAVY[1]);txt(p,b,x+29,86,'#8088a8');txt(p,c,x+29,94,'#8088a8');for(let q=0;q<3;q++){p.line(x+44+q,104,x+54+q,114,'#e04838');p.line(x+54+q,104,x+44+q,114,'#e04838');}});
    const T=ramp('#8a7460');for(let i=0;i<8;i++){const w=[8,11,12,11,10,8,6,4][i];p.ball(37,48+i*4,w,3,T);p.set(37-w-1,49+i*4,T[1]);p.set(37+w+1,49+i*4,T[1]);}p.rect(32,46,3,2,'#ffffff');p.rect(40,46,3,2,'#ffffff');p.rect(47,74,10,1,NAVY[2]);
    const R=ramp('#5c9850');p.limb([[88,72],[96,62],[102,52],[104,44]],8,5,R);p.limb([[88,72],[78,76]],5,1.4,R);p.ball(107,42,8,5,R);p.rect(104,45,12,2,'#ffffff');p.set(105,40,'#1a1830');p.set(106,40,'#ffffff');p.limb([[94,74],[96,82]],3,2,R);p.limb([[88,76],[89,82]],3,2,R);p.limb([[105,54],[110,56]],1.4,1,R);p.line(112,66,118,78,NAVY[2],2);p.set(111,65,GOLD[2]);
    for(const[x,c,h]of[[148,'#e05848','#5a3420'],[163,'#4890d8','#e0a040'],[178,'#58a858','#2a2030']]){p.ball(x,52,5,5,ramp('#eeb890'));p.rect(x-5,46,11,4,h);p.set(x-2,53,'#201820');p.set(x+2,53,'#201820');p.rect(x-1,55,3,1,'#a04030');p.rect(x-5,58,11,14,c);p.line(x+5,60,x+2,65,'#eeb890',2);p.rect(x-4,72,3,8,'#404868');p.rect(x+2,72,3,8,'#404868');}},
  p=>{slideBase(p,'WE LEFT A NOTE',7);p.rect(8,24,184,96,'#d8b850');for(let y=24;y<120;y+=1)for(let x=8;x<192;x++)if((x+y*3)%5===0)p.set(x,y,'#e8cc70');else if((x*2+y)%7===0)p.set(x,y,'#c0a040');for(const x of[60,140])p.rect(x-1,24,2,96,'#b89840');
    p.ring(100,70,44,38,'#a08030',3);p.ell(100,70,38,32,'#c8a848');txt(p,'SORRY',100.5,52,'#806020',BOLD);txt(p,'WE MISSED',100.5,64,'#806020',BOLD);txt(p,'YOU',100.5,76,'#806020',BOLD);for(const[x,y,r]of[[34,42,8],[166,98,8],[170,42,5],[30,100,5]]){p.ring(x,y,r,r*.9,'#a08030',2);p.ell(x,y,r*.4,r*.4,'#a08030');}
    p.ball(148,112,2.6,2.6,ramp('#eeb890'));p.rect(145,108,7,2,'#a87840');p.rect(146,115,5,5,'#4870b8');txt(p,'?',156,106,'#403020');},
  p=>{p.rect(0,0,SW,SH,'#f8f4e8');p.rect(8,8,184,104,'#f0b890');for(let y=8;y<72;y++)p.rect(8,y,184,1,mix('#e89870','#fcdcb0',(y-8)/64));for(let x=8;x<192;x++){const h=Math.round(8+Math.sin(x*.05)*5+Math.sin(x*.13)*3);p.rect(x,72-h,1,40+h,'#c86848');p.rect(x,84+Math.round(Math.sin(x*.08)*3),1,28-Math.round(Math.sin(x*.08)*3),'#b05038');}for(const[x,y,r]of[[40,98,9],[158,92,12]]){p.ell(x,y,r,r*.4,'#8c3c2c');p.ell(x,y+1,r-2,r*.3,'#c86848');}p.ball(166,24,5,5,ramp('#fff0c0'));
    const A=ramp('#9cc0b0');p.limb([[92,97],[92,84]],10,9,ramp('#68b8e8'));p.ball(92,62,17,16,A);p.ell(85,62,6,5,'#1a1830');p.ell(99,62,6,5,'#1a1830');p.rect(76,57,34,3,'#2a2834');p.ell(84,62,7,5.4,'#e04868');p.ell(100,62,7,5.4,'#e04868');p.line(81,60,84,58,'#ffc0d0');p.line(97,60,100,58,'#ffc0d0');p.curve(87,72,92,76,98,72,'#40584c',1);p.limb([[102,92],[118,82],[122,72]],3.4,2.6,A);p.poly([[118,70],[127,70],[122,84]],'#e0a860');p.ball(122,65,6,5,ramp('#ffc8dc'));p.ball(122,59,4.4,4,ramp('#fbf4e0'));p.ell(122,55,1.6,1.6,'#e04040');txt(p,'ME AT THE BEACH',100,118,'#5870a8',BOLD);},
  p=>{slideBase(p,'WHO IS IN CHARGE?',8);p.rect(24,28,1,86,'#8890b0');p.rect(24,113,160,1,'#8890b0');for(let y=34;y<113;y+=13)p.rect(25,y,158,1,'#dce0ee');p.rect(52,111,28,2,'#4890d8');txt(p,'HUMANS',66,117,NAVY[1]);txt(p,'8 BILLION',66,102,'#6878a0');p.rect(116,18,40,95,'#e08838');p.rect(116,18,4,95,'#f8b060');p.rect(152,18,4,95,'#b86020');txt(p,'BUGS',136,117,NAVY[1]);for(let i=0;i<34;i++)bugMini(p,122+hash2(i,1)*26,22+hash2(i,2)*86,i%3?'#7a3c14':'#5a2810');},
  p=>{p.rect(0,0,SW,SH,'#3c3e46');for(let y=0;y<SH;y+=2)p.rect(0,y,SW,1,'#383a42');p.ell(100,54,58,32,'#6c6e78');p.ell(100,54,54,28,'#d8d8dc');p.ell(100,54,24,24,'#70727c');p.ell(100,54,11,20,'#101014');p.ell(94,44,4,3,'#ffffff');p.poly([[36,54],[100,18],[164,54],[164,20],[100,6],[36,20]],'#3c3e46');p.rect(22,96,156,20,'#2c2e34');for(const y of[96,115])p.rect(22,y,156,1,'#c83838');for(const x of[22,177])p.rect(x,96,1,20,'#c83838');txt(p,'RETURN TO SENDER',100,102,'#e04848',BOLD);},
];
Scenes.register('ch06_slides',{
  enter(){this.n=0;this.was=-1;this.sw=0;this.down=0;this.want=null;},
  go(n){this.was=this.n;this.n=n;this.sw=18;Sfx('back');Sfx('type');},
  /** Somebody in the front row has to press the button. Guess who. */
  click(){return new Promise(res=>{this.want=res;this.since=0;});},
  update(){if(this.sw>0)this.sw--;if(this.down>0)this.down--;if(!this.want||Dialog.active)return;if(++this.since>8&&(Test.fast||Input.pressed('a')||Input.tap)){Input.eat('a');Input.tap=null;this.down=14;Sfx('click');const r=this.want;this.want=null;r();}},
  draw(){const sl=n=>art('sl'+n,SW,SH,SLIDES[n]),x=40,y=14,w=SW*2,h=SH*2;
    X.fillStyle='#0c1026';X.fillRect(0,0,GW,GH);
    // the wall, the screen's frame, the light
    X.fillStyle='#141a3a';X.fillRect(0,0,GW,300);for(let i=0;i<9;i++){X.fillStyle='#1a2248';X.fillRect(i*56,0,2,300);}
    cutRect(x-8,y-8,w+16,h+16,'#262e58',4);cutRect(x-4,y-4,w+8,h+8,'#05060e',2);
    const im=sl(this.n),k=ease.out?ease.out(1-this.sw/18):1-this.sw/18;X.save();X.beginPath();X.rect(x,y,w,h);X.clip();
    if(this.sw>0&&this.was>=0){lo2(sl(this.was),x-w*k,y);lo2(im,x+w*(1-k),y);}else lo2(im,x,y);
    X.globalAlpha=.05+Math.random()*.02;X.fillStyle='#fff8d8';X.fillRect(x,y,w,h);X.restore();
    // ten quintillion does not fit on a slide
    if(this.n===8&&!this.sw){const u=Math.min(1,(this.bar=(this.bar||0)+.02));const top=y+36-u*(y+36);X.fillStyle='#e08838';X.fillRect(x+232,top,80,y+38-top);X.fillStyle='#f8b060';X.fillRect(x+232,top,8,y+38-top);X.fillStyle='#b86020';X.fillRect(x+304,top,8,y+38-top);for(let i=0;i<14;i++){const by=y+34-i*4;if(by>top){X.fillStyle='#5a2810';X.fillRect(x+242+hash2(i,9)*54,by,6,4);}}}
    // dust in the projector's beam, and the backs of some heads
    X.globalAlpha=.07;X.fillStyle='#fff4c8';X.beginPath();X.moveTo(GW/2-6,GH);X.lineTo(x,y+h);X.lineTo(x+w,y+h);X.lineTo(GW/2+6,GH);X.fill();X.globalAlpha=1;
    for(let i=0;i<14;i++){const a=(this.t*.4+i*37)%180;X.fillStyle='rgba(255,248,220,'+(.35*Math.sin(a/180*Math.PI))+')';X.fillRect(120+hash2(i,3)*240,300-a,2,2);}
    X.fillStyle='#060814';for(const[hx,hw]of[[78,46],[352,58]]){X.beginPath();X.ellipse(hx+20,318,hw*.62,40,0,0,TAU);X.fill();}X.fillRect(70,268,56,14);X.beginPath();X.ellipse(372,284,40,9,0,0,TAU);X.fill();X.beginPath();X.ellipse(225,320,26,34,0,0,TAU);X.fill();for(let i=0;i<5;i++){X.beginPath();X.moveTo(203+i*9,300);X.lineTo(200+i*11,278+(i%2)*4);X.lineTo(214+i*9,298);X.fill();}
    if(this.want||this.down){ // the clicker, in your hand
      const up=Math.min(1,(this.want?this.since:14)/8),y1=GH-92+(1-up)*120+(this.down?3:0),lit=this.want&&(this.t>>4)%2;cutRect(196,y1,88,120,'#0a0e22',8);cutRect(199,y1+3,82,114,'#4a5a88',7);cutRect(203,y1+3,74,5,'#7888b8',3);cutRect(212,y1+16,56,42,'#141a34',6);cutRect(215,y1+(this.down?22:17),50,36,this.down?'#a82c30':lit?'#ff6a58':'#d84840',5);if(!this.down)cutRect(219,y1+20,42,6,'#ffb0a0',3);H('NEXT',240,y1+78,8,'#c8d4f8','center');
      if(this.want)UI.hint(296,GH-40,'a','Next slide');}}
});

// ── the certificate, and the satisfying thump ──
const STAMPS=[['EXISTS','#3880d0',-.16],['DID NOT','#e07820',.12],['NICE','#28a070',-.08]];
Scenes.register('ch06_cert',{modal:true,
  enter(a){this.n=a.n||0;this.hit=false;Sfx('paper');},
  update(){if(this.n&&this.t===34){this.hit=true;Sfx('stamp');Sfx('slam');Fx.shake(5,12);}if(Test.fast?this.t>3:(this.t>(this.n?56:30)&&(Input.pressed('a')||Input.pressed('b')||Input.tap))||this.t>240)Scenes.pop();},
  draw(){const k=Math.min(1,this.t/14),y0=36+(1-k)*(1-k)*400;X.fillStyle='rgba(8,10,28,.62)';X.fillRect(0,0,GW,GH);X.save();X.translate(0,y0);
    cutRect(44,6,400,330,'rgba(0,0,0,.4)',4);cutRect(38,0,404,330,'#c8a860',4);cutRect(42,4,396,322,'#fbf4e0',3);X.strokeStyle='#d8b868';X.lineWidth=2;X.strokeRect(54,16,372,298);X.strokeRect(59,21,362,288);
    lo2(art('certbadge',64,26,p=>badge(p,32,13,26,'#ffffff',NAVY[2],GOLD[2])),176,26);H('CERTIFICATE',240,104,24,'#2c3f80','center');T('of',240,126,20,'#8c7850','center');H('BEING IN CHARGE',240,152,16,'#2c3f80','center');T('(temporary)',240,174,20,'#8c7850','center');T('The bearer speaks for Earth until somebody better',240,198,18,'#6a5c48','center');T('comes along. Not valid on Tuesdays.',240,216,18,'#6a5c48','center');
    for(let i=0;i<3;i++){const cx=116+i*124,cy=268;X.save();X.translate(cx,cy);X.globalAlpha=.35;X.strokeStyle='#a89878';X.setLineDash([5,5]);X.beginPath();X.arc(0,0,38,0,TAU);X.stroke();X.setLineDash([]);X.globalAlpha=1;T(String(i+1),0,8,28,'#d8cab0','center','bold');X.restore();if(i<this.n-1||(i===this.n-1&&this.t>=26))this.stamp(cx,cy,i,i===this.n-1?Math.max(0,(34-this.t)/8):0);}
    X.restore();if(this.t>(this.n?56:30))UI.hint(206,GH-22,'a','Lovely');},
  stamp(cx,cy,i,up){const[w,c,a]=STAMPS[i];X.save();X.translate(cx,cy-up*60);X.scale(1+up*.7,1+up*.7);X.rotate(a);X.globalAlpha=up?.7:.9;X.strokeStyle=c;X.lineWidth=5;X.beginPath();X.arc(0,0,41,0,TAU);X.stroke();X.lineWidth=2;X.beginPath();X.arc(0,0,34,0,TAU);X.stroke();X.fillStyle='#fbf4e0';X.fillRect(-46,-13,92,26);X.fillStyle=c;X.fillRect(-46,-13,92,2);X.fillRect(-46,11,92,2);if(i===1){H('DID NOT',0,-1,8,c,'center');H('TOUCH IT',0,9,8,c,'center');}else H(w,0,8,16,c,'center');X.restore();},
});

// ── the tractor beam. Everything is a claw machine, and somebody down there sleeps lightly. ──
// Two rules. (1) What lies in the light goes up and comes along. In the dark it comes down again: a parcel slowly, on its own little parachute, everything else at once.
// (2) Light calls the farmer, and in the dark he can't see a thing. When the pool of his lamp touches the pool of your light he takes a picture, and tomorrow you are on the front page.
// So: how near do you let him come, and where do you send him first? All of it is in beamNight() and beamStep(), in art pixels (half a unit) and frames. tools/beam.js plays it.
const BEAM={W:240,FLOOR:184,UP:92,         // the field, the grass, how high the hatch is
  GRAB:13,COWR:17,TOP:6,SLIP:3,GROW:8,     // half the width of the light on the grass, for a cow, at the hatch; how far past the edge something hangs on; frames until it reaches the grass
  RISE:1,COWUP:.8,EDGE:.5,                 // how fast things rise, and how much slower at the edge of the light
  PULL:.012,CALM:.06,COWPULL:.75,          // what hangs in the light swings: the pull to the middle, what quiets it, a cow swings slower
  ANTS:.08,KICK:2.4,EVERY:62,LEAN:26,     // the ants row for home (the farm!). The pink one leans, then jumps
  ACC:.16,FAST:2.6,LOADED:.9,DRAG:.93,     // the ship: thrust, top speed dark and lit, glide
  FALL:.16,CHUTE:.12,                      // things fall, parcels sail
  LAMP:16,RUN:1.35,MORE:.15,WALK:1,         // his lamp, his legs (faster with every parcel you have)
  BED:80,NAP:55,OH:16,LOOK:50,ON:60,HUG:130,PAT:36,BONK:60,CAM:18,LOWER:.33,   // up and out of the house (after the first night he sleeps lighter), "!", looking round, how long he goes on in the dark, hugging a cow (and patting her before he goes), a parcel on the head, raising the camera, and how slowly it sinks again
  NIGHT:2820,DOOR:25,STAY:12};               // when it gets light, his front door, how long a finger stays before the light goes on
const BEAM_AT={spots:[84,134,207],low:58,big:172};     // where parcels lie: by the house, in the middle, far out. What else stands there goes in between
/** How wide the light is, z above the grass */
const beamWide=z=>lerp(BEAM.GRAB,BEAM.TOP,clamp(z/BEAM.UP,0,1));
/** A new night. The first one is always the same: brown by the house, pink under the cow, blue far out, the gnome and the hay. After that everything is dealt anew: who lies where, and on whom she stands. */
function beamNight(dealt=false,calm=false){const j=q=>Math.round(rnd(-q,q)),at=BEAM_AT.spots.map((x,i)=>x+j(i===1?8:5)),who=[0,2,1],c=dealt?rint(0,2):1;if(dealt)for(let i=2;i>0;i--){const k=rint(0,i);[who[i],who[k]]=[who[k],who[i]];}
  const P=i=>{const q=who.indexOf(i);return{k:'p'+i,p:true,i,x:at[q]-(q===c?9:0)};};                       // under her, but a corner looks out behind
  return{t:0,calm,bed:dealt?BEAM.NAP:BEAM.BED,x:at[1],v:0,lit:0,held:null,had:null,wait:true,got:0,pulls:0,over:'',ev:[],
    man:{x:BEAM.DOOR,s:'bed',t:0,cam:0,to:0,at:null,d:1},
    things:[P(0),P(1),P(2),{k:dealt?pick(['gnome','mail','flower']):'gnome',x:BEAM_AT.low+j(3)},{k:dealt?pick(['hay','tent']):'hay',x:BEAM_AT.big+j(4)},{k:'cow',x:at[c]}].map(o=>Object.assign(o,{z:0,vx:0,vz:0,moved:false,lean:0,kt:0}))};}
/** The cow is standing over it */
const beamHid=(w,o)=>o.k!=='cow'&&o.z<4&&w.things.some(q=>q.k==='cow'&&q!==w.held&&q.z<4&&Math.abs(q.x-o.x)<BEAM.COWR);
/** One frame of it. ax: -1 to 1, on: the button is down. What happened is in w.ev, for the ears. */
function beamStep(w,ax,on){
  if(w.over)return;const B=BEAM,m=w.man,say=e=>w.ev.push(e);w.t++;
  if(!on)w.wait=false;if(w.wait)on=false;                              // the night has just begun, a parcel is in, or (calm) the light went out by itself: let go first
  // the ship
  const top=w.lit?B.LOADED:B.FAST;w.v=clamp(w.v+ax*B.ACC,-B.FAST,B.FAST);if(Math.abs(ax)<.1)w.v*=B.DRAG;if(Math.abs(w.v)>top)w.v+=(Math.sign(w.v)*top-w.v)*.3;
  w.x+=w.v;if(w.x<16||w.x>B.W-20){w.x=clamp(w.x,16,B.W-20);w.v=0;}
  // the light
  const drop=()=>{if(w.held){w.held.vz=0;w.held.lean=0;w.held=null;}};
  if(on){if(!w.lit)say('on');w.lit++;}else{if(w.lit)say('off');drop();w.lit=0;w.had=null;}
  let L=w.lit>=B.GROW;
  if(L&&!w.held){let best=null,bd=99;for(const o of w.things){if(o.gone||w.had&&w.had!==o||m.s==='hug'&&m.at===o||beamHid(w,o))continue;const d=Math.abs(o.x-w.x);if(d<=beamWide(o.z)+(o.k==='cow'?B.COWR-B.GRAB:0)&&d<bd){bd=d;best=o;}}   // one thing for each time the light goes on. What slips out can be caught again on the way down
    if(best){if(best.p&&w.had!==best)w.pulls++;w.had=w.held=best;best.vz=0;best.vx*=.5;best.kt=0;best.hat=false;say(best.z>2?'again':'grab');}}
  const h=w.held;
  if(h){const cow=h.k==='cow',wide=beamWide(h.z)+(cow?B.COWR-B.GRAB:0);
    if(h.k==='p1'&&!w.calm)h.vx-=B.ANTS;
    if(h.k==='p2'&&!w.calm&&h.z>6){h.kt++;if(h.kt===B.EVERY-B.LEAN){h.lean=chance(.5)?1:-1;say('lean');}if(h.kt>=B.EVERY){h.vx+=h.lean*B.KICK;h.kt=h.lean=0;say('kick');}}
    h.vx+=(w.x-h.x)*B.PULL*(cow?B.COWPULL:1)-(h.vx-w.v)*B.CALM;h.x=clamp(h.x+h.vx,10,B.W-8);
    let d=Math.abs(h.x-w.x);if(w.calm&&d>wide){h.x=w.x+Math.sign(h.x-w.x)*wide;d=wide;}
    if(d>wide+B.SLIP){drop();say('slip');}
    else{h.z=Math.min(B.UP,h.z+(cow?B.COWUP:B.RISE)*(1-(1-B.EDGE)*Math.min(1,d/wide)));if(!h.p&&h.z>14&&!h.moved){h.moved=true;say('joke');}
      if(h.p&&h.z>=B.UP){h.gone=true;w.held=null;w.got++;w.last=h.i;w.lit=0;w.had=null;w.wait=true;L=false;say('got');if(w.got===3){w.over='win';return;}}}}
  // what comes down
  for(const o of w.things){if(o===w.held||o.gone||o.z<=0||m.s==='bonk'&&m.at===o)continue;if(w.calm&&o.p){o.x+=(clamp(o.x,16,B.W-20)-o.x)*.1;continue;}o.vx*=.94;o.x=clamp(o.x+o.vx*(o.p?.3:1),14,B.W-12);o.vz=o.p?Math.min(B.CHUTE,o.vz+.05):o.vz+B.FALL;o.z-=o.vz;
    if(o.p&&!o.hat&&o.z<24&&o.z>12&&Math.abs(o.x-m.x)<9&&/^(look|walk|on|run|see)$/.test(m.s)){m.s='bonk';m.t=0;m.cam=0;m.at=o;o.hat=true;o.x=m.x;o.z=20;say('bonk');}   // right on his nightcap, where it stays for a moment
    if(o.z<=0){say(o.vz>1?'thud':'land');o.z=o.vz=o.vx=0;o.sq=10;}}
  // the farmer. He runs to the light, not through the dark, and he can't leave a thing where it doesn't belong
  const run=(B.RUN+B.MORE*w.got)*(w.calm?.5:1),go=(s,t=0)=>{m.s=s;m.t=t;},walk=(to,v)=>{const d=to-m.x;if(Math.abs(d)>.5)m.d=Math.sign(d);m.x+=Math.sign(d)*Math.min(v,Math.abs(d));};
  if(!w.calm||L){m.t++;                                                // calm: he only moves while it is light
    if(m.s==='bed'){if(L){go('up');say('up');}}
    else if(m.s==='up'){if(m.t>w.bed){go(L?'see':'look');if(L)say('see');}}
    else if(m.s==='bonk'||m.s==='hug'){if(m.s==='hug'&&m.t===B.HUG-B.PAT)say('pat');if(m.t>(m.s==='hug'?B.HUG:B.BONK)){m.at=null;go(L?'see':'look',L?0:20);if(L)say('see');}}
    else{const near=L&&m.s!=='see'&&Math.abs(w.x-m.x)<B.LAMP+B.GRAB;    // first "!", then the camera
      if(near){m.d=Math.sign(w.x-m.x)||1;if(!m.cam)say('cam');m.cam++;}else if(m.cam){m.cam=Math.max(0,m.cam-B.LOWER);if(!m.cam)say('phew');}
      if(m.cam>=B.CAM&&w.calm){w.lit=0;w.had=null;w.wait=true;drop();say('shy');return;}   // calm: the light is quicker than he is, always
      if(m.cam>=B.CAM){w.over='seen';w.shot=w.held?w.held.k:'';say('photo');return;}
      if(L){m.to=w.x;if(m.s==='look'||m.s==='walk'){go('see');say('see');}else if(m.s==='on')m.s='run';else if(m.s==='see'&&m.t>B.OH)go('run');}
      else if(m.s==='see'||m.s==='run')go('on');else if(m.s==='on'&&(m.t>B.ON||Math.abs(m.to-m.x)<2))go('look');else if(m.s==='look'&&m.t>B.LOOK)go('walk');
      if((m.s==='run'||m.s==='on')&&!near)walk(m.to,run);else if(m.s==='walk')walk(B.DOOR,B.WALK);
      const o=w.things.find(o=>o.moved&&o.z<14&&o!==w.held&&Math.abs(o.x-m.x)<9);if(o){o.moved=false;m.cam=0;m.at=o;m.d=Math.sign(o.x-m.x)||m.d;if(o.k==='cow')o.d=-m.d;go('hug');say(o.k==='cow'?'hug':'fix');}}}
  else if(m.cam)m.cam=Math.max(0,m.cam-B.LOWER);
  if(!w.calm&&w.t>=B.NIGHT){w.over='dawn';w.shot='';say('dawn');}
}
const cowArt=(f=0,chew=0,st=flag('ch06_cow'),on=0)=>art('cow'+f+chew+(st?1:0)+(on?'o':''),34,24,p=>{const W=ramp('#f4f0e8');p.limb([[9,10],[24,10]],7,7,W);[8,12,21,25].forEach((x,i)=>{const d=f?((i&1)===(f&1)?1:-1):0,u=f&&d>0?1:0;p.rect(x+d,16,2,7-u,W[1]);p.rect(x+d,21-u,2,2,'#4a3a34');});p.ell(13,8,3.4,3,'#4a3c40');p.ell(22,12,3,2.4,'#4a3c40');p.ell(19,5,2,1.4,'#4a3c40');p.ball(29,8,4,3.6,W);p.rect(30,9,4,3,'#f0a8a0');p.set(29,7,'#201820');p.set(31,10,'#a05858');if(chew)p.rect(29,12,5,2,'#d88880');p.rect(26,4,2,2,'#4a3c40');p.rect(31,4,1,2,'#d8c8a0');p.line(3,8,1,16,W[1]);if(!on)p.rect(15,17,5,2,'#f8dcc8');p.outline();if(st){p.ring(16,11,4.4,4,'#3880d0',1);p.rect(11,10,11,3,'#f4f0e8');p.rect(12,11,9,1,'#3880d0');}});
const parcelArt=i=>art('pcl'+i,24,24,p=>{pack(p,3,4,17,6,12,['#c8935a','#88a8dc','#e8a0a8'][i],i);p.outline();});
/** What else stands in that field. Everything is a little smaller than in the village: we are high up */
const FARM={
  hay:()=>art('hay',30,24,p=>{p.ball(15,15,13,9,ramp('#e0b848'));for(let i=0;i<40;i++)p.line(4+hash2(i,1)*22,8+hash2(i,2)*14,4+hash2(i,1)*22+3,8+hash2(i,2)*14-2,i%2?'#f8dc80':'#b08828');p.outline();}),
  gnome:()=>art('bgnome',18,26,p=>{const R=ramp('#e04838'),B=ramp('#4078d0'),S=ramp('#eeb890');p.ball(9,18,5.4,5,B);p.rect(5,22,3,3,'#5a4030');p.rect(10,22,3,3,'#5a4030');p.rect(4,19,10,1,'#3a2c30');p.set(9,19,'#f8d048');p.ball(9,12,4,3.4,S);p.poly([[4.5,12],[13.5,12],[9,20]],'#fbf8f0');p.ell(9,13.4,4,2.4,'#fbf8f0');p.poly([[4,11],[14,11],[10,1]],R[2]);p.line(5,10,9,2,R[4]);p.set(7,11,'#201820');p.set(11,11,'#201820');p.rect(8,12,2,2,S[2]);p.line(7,15,11,15,'#c05048');p.outline();}),
  tent:()=>art('btent',34,24,p=>{p.poly([[2,22],[17,3],[32,22]],'#e08838');p.poly([[2,22],[17,3],[13,22]],'#f8b060');p.poly([[24,22],[17,3],[32,22]],'#b86020');p.poly([[13,22],[17,9],[21,22]],'#3a2840');p.line(17,1,17,4,'#f4f0e8');p.rect(14,20,6,2,'#eeb890');p.rect(13,19,2,3,'#c86848');p.rect(19,19,2,3,'#c86848');p.outline();}),   // the feet are the man in it
  mail:()=>art('bmail',18,26,p=>{const M=ramp('#4878c8');p.rect(8,14,3,11,'#8a5a34');p.rect(8,14,1,11,'#b07848');p.ball(9,9,7,5,M);p.rect(2,9,14,6,M[2]);p.rect(2,9,14,1,M[4]);p.rect(2,14,14,1,M[1]);p.rect(4,10,5,3,'#f4f0e8');p.rect(5,11,3,1,'#8088a8');p.rect(14,3,1,6,'#e04838');p.rect(12,3,3,3,'#e04838');p.outline();}),
  flower:()=>art('bflower',20,32,p=>{const G=ramp('#4c9c50');p.limb([[10,31],[10,20],[9,11]],1.6,1.2,G);p.ell(14,22,4,2,G[3]);p.ell(6,25,4,2,G[2]);for(let i=0;i<12;i++){const a=i/12*TAU;p.ell(9+Math.cos(a)*6,9+Math.sin(a)*6,2.4,2.4,i%2?'#f8c830':'#f8e070');}p.ball(9,9,4,4,ramp('#8a5430'));p.set(8,8,'#201820');p.set(11,8,'#201820');p.outline();}),
  house:lit=>art('bhouse'+lit,62,84,p=>{const W=ramp('#d8c8b0'),R=ramp('#a84848'),D=ramp('#8a5a34');
    p.rect(2,40,46,42,W[2]);for(let y=44;y<82;y+=5)p.rect(2,y,46,1,W[1]);p.rect(44,40,4,42,W[1]);p.rect(2,40,46,3,W[0]);p.rect(30,12,8,14,'#94686c');p.rect(30,12,3,14,'#b88488');p.rect(29,10,10,3,'#745054');
    p.poly([[-2,42],[10,18],[42,18],[54,42]],R[2]);for(let y=22;y<42;y+=5){const e=(y-18)/24*12;p.rect(10-e,y,33+e*2,1,R[1]);for(let x=8;x<48;x+=6)p.rect(x+(y%2)*3,y-3,1,3,R[1]);}p.poly([[10,18],[42,18],[43,20],[9,20]],R[4]);p.rect(-2,41,56,2,R[0]);
    const win=(x,y)=>{p.rect(x-1,y-1,13,13,'#f4ecdc');p.rect(x,y,11,11,lit?'#ffe88c':'#2c3860');if(lit)p.rect(x,y,11,4,'#fff8d0');else p.line(x+2,y+7,x+6,y+3,'#5870a8');p.rect(x+5,y,1,11,'#f4ecdc');p.rect(x,y+5,11,1,'#f4ecdc');p.rect(x-2,y+12,15,2,'#fbf8f0');};win(12,50);
    p.rect(31,56,13,26,'#f4ecdc');p.rect(33,58,9,24,lit>1?'#ffe08c':D[2]);if(lit<2){p.rect(33,58,9,1,D[3]);p.rect(35,61,5,7,D[1]);p.rect(35,71,5,8,D[1]);p.rect(40,69,1,2,'#f8d048');}else p.rect(33,58,3,24,D[1]);p.rect(29,81,17,2,'#a8a0a8');p.outline();}),
  cock:f=>art('bcock'+f,18,18,p=>{const W=ramp('#f8f4ec');p.limb([[4,7],[6,11]],2.6,3,ramp('#3c5c8c'));p.limb([[3,5],[5,11]],1.4,2,ramp('#50a078'));p.ball(9,11,4.6,3.6,W);p.limb([[11,10],[13,f?4:7]],2.6,2,W);p.ball(13.4,f?4:7,2,2,W);p.rect(12,f?1:4,3,2,'#e04038');p.poly(f?[[15,2],[17.5,1],[15,4]]:[[15,7],[17.5,8],[15,9]],'#f8b838');p.set(14,f?3:6,'#201820');p.rect(13,f?6:9,2,2,'#e04038');p.rect(8,14,1,3,'#f8b838');p.rect(11,14,1,3,'#f8b838');p.outline();}),
  chute:()=>art('bchute',28,22,p=>{for(const[a,b]of[[2,7],[12,12],[17,17],[26,21]])p.line(a,11,b,21,'#e8ecf4');for(let i=0;i<5;i++)p.poly([[2+i*5,11],[7+i*5,11],[14+(i-1.5)*2,2],[14+(i-2.5)*2,2]],i%2?'#fbf8f0':'#3cc0a0');p.clip();p.ell(14,2,12,3,'#ffffff50');p.unclip();for(let i=0;i<6;i++)p.ell(2+i*5,11,1.4,1,i%2?'#d8dce8':'#2c9880');})};
/** The farmer: nightcap, nightshirt, rubber boots, a mustache that is already awake. Facing right, feet at y=31, middle at x=14 */
const farmerArt=(pose,f=0)=>art('farmer'+pose+f,34,34,p=>{
  const S=ramp('#eeb890'),N=ramp('#a8c4f0'),C=ramp('#d84c48'),B=ramp('#4c8c50'),run=pose==='run',low=pose==='bonk'?2:f&&run?-1:0,y=low;
  const leg=(x,d)=>{p.rect(x,26,2,3,S[1]);p.rect(x-1+d,28-(d?1:0),4,4,B[2]);p.rect(x-1+d,28-(d?1:0),1,4,B[3]);p.rect(x+d,31-(d?1:0),4,1,B[1]);};leg(run?(f?8:12):10,run?(f?-1:0):0);leg(run?(f?17:14):15,run&&f?1:0);
  const arm=(a,c=N[1])=>{p.limb(a,2,1.6,ramp('#a8c4f0'));const e=a[a.length-1];p.ell(e[0],e[1],1.6,1.6,S[3]);},lamp=(x,q)=>{p.rect(x-2,q,5,6,'#5c4838');p.rect(x-1,q+1,3,4,'#fff0a0');p.rect(x,q+2,1,2,'#ffffff');p.ring(x+.5,q-1,2,2,'#5c4838',1);};
  if(pose==='look')arm([[10,18+y],[5,14+y],[8,7+y]]);if(pose==='oh')arm([[10,18+y],[5,14],[4,9]]);
  p.poly([[9,15+y],[19,15+y],[21,28],[7,28]],N[2]);p.poly([[9,15+y],[12,15+y],[10,28],[7,28]],N[3]);for(const x of[11,14,17])p.line(x,16+y,x+(x-14)*.3,27,N[1]);p.rect(7,27,14,1,N[4]);
  p.ball(14,11+y,5,4.6,S);p.ell(18.6,11.6+y,1.6,1.4,S[3]);
  if(pose==='bonk'){p.line(14,9+y,16,11+y,'#201820');p.line(16,9+y,14,11+y,'#201820');}else if(pose==='hug'||pose==='yawn')p.rect(14,10+y,3,1,'#201820');else{p.rect(15,9+y,2,3,'#ffffff');p.rect(16,10+y,1,2,'#201820');}
  if(pose==='oh'||pose==='yawn')p.ell(17,15.4+y,1.6,1.8,'#80303c');p.limb([[14,13.6+y],[17,13.4+y],[20,14+y]],1.5,.8,ramp('#f4f0e8'));
  p.poly([[8.6,9+y],[19,7+y],[15,1+y],[11,2+y]],C[2]);p.limb([[13,2.6+y],[8,3+y],[5,run?4+y+f*2:7+y]],2.2,1.2,C);p.rect(9,7+y,10,2,'#fbf8f0');p.rect(9,8+y,10,1,'#d8d0d0');p.ell(4.6,run?6+y+f*2:9.5+y,1.9,1.9,'#fbf8f0');
  if(run){arm([[14,18+y],[19,18],[23,16+f]]);lamp(24,17+f);}else if(pose==='look'){arm([[14,18],[18,21],[21,20]]);lamp(22,21);}else if(pose==='oh'){arm([[14,18],[20,15],[23,11]]);lamp(24,12);}else if(pose==='yawn'){arm([[14,18],[18,22],[20,21]]);lamp(21,22);}
  else if(pose==='cam'){lamp(28,25);p.rect(18,8,9,6,'#30343c');p.rect(18,8,9,1,'#707888');p.rect(20,6,4,2,'#30343c');p.ell(25.6,11,2,2,'#88c8f0');p.set(25,10,'#ffffff');p.rect(24,5,3,2,'#e8f4ff');arm([[14,18],[18,17],[19,13]]);}
  else if(pose==='hug'){lamp(3,25);arm([[14,17],[20,15],[25,14]]);arm([[14,20],[20,20],[25,19]]);}else if(pose==='pat'){lamp(3,25);arm([[14,20],[20,20],[25,19]]);arm(f?[[14,17],[19,12],[24,9]]:[[14,17],[20,15],[25,14]]);}else if(pose==='bonk'){lamp(28,25);arm([[11,18+y],[5,18],[3,21]]);arm([[16,18+y],[22,18],[24,21]]);}
  p.outline();});
/** The same picture in one color, for the light around whatever hangs in it */
const rims=new Map(),rim=(im,c)=>{let m=rims.get(im);if(!m)rims.set(im,m=makeCanvas(im.width,im.height));if(m._c!==c){const g=m.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,im.width,im.height);g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,im.width,im.height);m._c=c;}return m;};
const hillArt=()=>art('bhills',240,60,p=>{for(let x=0;x<240;x++){const a=30+Math.sin(x*.026+1)*12+Math.sin(x*.06)*4,b=20+Math.sin(x*.035+2.4)*8,c=9+Math.sin(x*.05)*3;for(let y=0;y<60;y++){if(y>60-a)p.set(x,y,y<62-a?'#5470a8':'#40588c');if(y>60-b)p.set(x,y,y<62-b?'#3c5488':'#304474');if(y>60-c)p.set(x,y,'#24385c');}}
  for(const[x,y]of[[92,37],[104,39],[186,29],[214,38]]){p.rect(x,y,9,7,'#283c68');p.rect(x+6,y,3,7,'#20325a');p.poly([[x-2,y],[x+2,y-5],[x+7,y-5],[x+11,y]],'#1c2c50');p.rect(x+2,y+2,2,3,'#f8d878');}
  for(let i=0;i<26;i++){const x=hash2(i,4)*240,h=5+hash2(i,5)*6,y=60-10-hash2(i,6)*4;p.poly([[x-3,y+4],[x,y-h],[x+3,y+4]],i%2?'#1c3050':'#20385c');}});
/** The field itself, and in the front the beets everybody is so proud of */
const landArt=()=>art('bland',240,56,p=>{for(let x=0;x<240;x++){const h=3+Math.sin(x*.03)*1.6;for(let y=0;y<56;y++){if(y<h)continue;const d=y-h,n=hash2(x,y);p.set(x,y,d<1.4?'#7cc488':d<10?(n<.1?'#3f8068':n>.94?'#64aa80':'#4c906c'):d<30?(n<.1?'#3a7864':n>.95?'#5ca07c':'#44866a'):(n<.1?'#5a4048':'#6c4c50'));}}
  p.ring(154,20,42,8,'#7cb878',2);p.ring(154,20,25,4.6,'#7cb878',1.4);p.ell(154,20,9,1.7,'#7cb878');p.poly([[20,17],[34,17],[70,32],[44,32]],'#8c8068');p.poly([[22,17],[28,17],[54,32],[46,32]],'#a09478');
  for(let x=62;x<240;x+=15){p.rect(x,2,2,8,'#94785c');p.rect(x,2,1,8,'#b89870');}for(const y of[4,7])p.rect(62,y,178,1,'#94785c');
  for(let r=0;r<2;r++)for(let i=0;i<20;i++){const x=6+i*12.4+r*6+hash2(i,r)*3,y=34+r*9;p.ell(x,y+2,4,1.4,'#4c343c');p.ball(x,y,2.8,2.4,ramp('#b03c68'));for(const d of[-3,0,3])p.line(x,y-2,x+d,y-7+Math.abs(d)*.5,d?'#4ca058':'#70c070',1.6);p.line(x,y-2,x,y-5,'#d06088');}});
// What ENG says over the radio: once each, one line, 38 letters
const RADIO={start:'Three parcels. And nobody saw us.',cow:['Cow. Again.','Same cow. She does it on purpose.'],gnome:"It's smiling. Put it back.",mail:"That's a colleague. Put it down.",flower:'It was using that field.',hay:"Hay. It's hay.",tent:"There's a man in it. Down.",
  p0:'Slightly dented. Like me.',p1:'The ants had it. Nearly home.',p2:'Why is that one bouncing?',up:"Oh. He's up.",hug:'He missed her.',bonk:'Special delivery.',cock:'Is that a chicken?'};
/** The front page: what hung in the light when he took the picture. In this order, so never the same one twice running */
const PAGES={cow:['COW FINE, SAYS COW','COW UP AGAIN'],gnome:['GNOME LEAVES HOME','GNOME BACK, SAYS LITTLE'],mail:['MAIL EARLY FOR ONCE','MAILBOX MAILED'],flower:['SUNFLOWER WAS UP LATE','SUNFLOWER FOUND NO SUN'],hay:['HAY NOT FROM HERE','HAY MAKES HEADLINES'],tent:['CAMPER MOVES UP IN LIFE','CAMPER WANTS HIS MONEY'],p:['PARCEL GOES WRONG WAY','PARCEL LEFT NO NOTE'],'':['MAN SEES LAMP','MAN SEES LAMP. AGAIN.','MOON SEEN TWICE'],dawn:['SHIP FORGETS THE TIME','SHIP LATE FOR WORK'],
  won:['COW SAW NOTHING'],close:['SHIP WAS JUST HERE'],hug:['HUGS COW, MISSES SHIP']},SEEN={},headline=k=>{const l=PAGES[k],n=SEEN[k]||0;SEEN[k]=n+1;return l[n%l.length];};
/** What ENG says to that. The first one is for the first time, the ones after the colon for the picture they fit */
const PRESS={any:['My mother gets that paper.',"That's my bad side.",'We made page one. Again.','They never print my name.'],cow:'Good picture. Of the cow.',p:'We still have to deliver that.',dawn:'I told them. Night shift.'};
const HEAR={on:['beam',{v:.45}],grab:['spot',0,12],again:['get',0,20],slip:['wobble',0,30],lean:['squeak',{v:.6}],kick:['hop',{r:.8},12],got:['coin',0,20],land:['land',{v:.6}],thud:['thud',0,16],up:['door'],see:['emote'],cam:['powerup',{r:1.7,v:.5},20],phew:['whoosh',{v:.5},8],photo:['click',0,70],hug:['heart'],fix:['rustle'],bonk:['knock',0,30],shy:['powerdown',{v:.5}],pat:['rustle',{v:.5}],dawn:['whistle']};
Scenes.register('ch06_crane',{
  rules:BEAM,
  enter(a){Object.assign(this,{must:!!(a&&a.must),n:0,said:{},line:'',lt:999,lit:flag('ch06_crane')?99:0});Music('night');this.begin();this.say('start');},
  leave(){S.mapMusic();},
  /** A new night */
  begin(){Object.assign(this,{w:beamNight(!!this.n++||!this.must,Opts.timing===false),mode:'fly',mt:0,fx:[],paper:null,snap:false,live:false,sway:0,sink:0});this.anew();},
  /** Whatever is down now was meant for something else: it has to come up before it counts */
  anew(){this.w.wait=true;Object.assign(this,{stay:0,finger:false,old:true});},
  async pause(){Sfx('open');const c=await Dialog.choose('eng','Giving up? Then the parcels will have to *walk*.',['Keep going','Stop'],{cancel:0});if(c===1)Scenes.pop({win:false,score:0});else this.anew();},
  say(k){let l=RADIO[k];const n=this.said[k]||0;if(!l||n>=(Array.isArray(l)?l.length:1))return;this.said[k]=n+1;this.line=Array.isArray(l)?l[n]:l;this.lt=0;},
  /** The thumbs: left and right, and the button held. Or one finger on the picture: the ship flies there in the dark, and if the finger stays, the light goes on until it lifts */
  hands(){const w=this.w;if(!Input.hold)this.old=false;const h=Input.hold&&!this.old&&Input.hold.y<GH-28?Input.hold:null,k=b=>Input.held(b)||Input.pressed(b);let ax=(k('right')?1:0)-(k('left')?1:0),on=k('a');
    if(!h)this.finger=false;if(!h||ax||on){this.stay=0;return[ax,on||this.finger];}
    const d=clamp(h.x/2,16,BEAM.W-20)-w.x;ax=clamp((Math.sign(d)*Math.min(BEAM.FAST,Math.sqrt(Math.abs(d)*.26))-w.v)*3,-1,1);if(Math.abs(d)<2)ax=0;if(Math.abs(d)<6&&Math.abs(w.v)<.7)this.stay++;else this.stay=0;if(this.stay>=BEAM.STAY)this.finger=true;return[ax,this.finger];},
  score(){const w=this.w;return clamp(Math.round(100-Math.max(0,w.t/60-20)*1.5-Math.max(0,w.pulls-3)*3),20,100);},
  update(){
    if(Test.fast&&this.t>4){Scenes.pop({win:true,score:100});return;}
    if(Dialog.active)return;this.mt++;this.lt++;const w=this.w;
    // The buttons come when nothing is held any more: a thumb that was still flying the ship doesn't choose one
    if(this.mode==='page'){if(this.mt>30&&!this.live&&!Input.hold&&!Input.tap&&!Input.held('a')&&!DIRN.some(d=>Input.held(d)))this.live=true;if(this.mt>30&&Input.pressed('b'))this.pause();return;}
    if(Input.pressed('b')&&this.mode==='fly'){this.pause();return;}
    for(const q of this.fx){q.t++;q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;}this.fx=this.fx.filter(q=>q.t<q.l);
    if(this.mode==='won'){this.late();return;}
    if(this.mode==='lost'){if(w.over==='dawn'&&this.mt===44){Sfx('click');Fx.flash('#ffffff',18);this.snap=true;}if(this.mt===(w.over==='dawn'?70:34)){this.mode='page';this.mt=0;const k=w.over==='dawn'?'dawn':w.shot[0]==='p'?'p':w.shot;this.head=headline(k);this.press=this.quip(k);Sfx('paper');Sfx('whoosh');UI.setFocus('again','ch06_crane');}return;}
    for(const o of w.things)if(o.sq>0)o.sq--;const[ax,on]=this.hands();w.ev=[];beamStep(w,ax,on);if(w.lit)this.lit++;
    const h=w.held||w.had;if(w.held&&h.z>0&&w.t%14===0)Sfx('tick',{r:.8+h.z/BEAM.UP*.9,v:.45});if(w.man.s==='bed'&&w.t%200===60)Sfx('snore',{v:.35});if(!w.calm&&w.t===BEAM.NIGHT-600){Sfx('whistle');this.say('cock');}
    for(const e of w.ev){const q=HEAR[e];if(q){Sfx(q[0],q[1]||{});if(q[2])Input.buzz(q[2]);}
      if(e==='joke')this.say(h?h.k:'');if(e==='joke'&&h&&h.k==='cow'||e==='thud'&&w.things[5].sq===10)Sfx('honk',{r:.6,v:.7});if(e==='up'||e==='hug'||e==='bonk')this.say(e);
      if(e==='got'){this.say('p'+w.last);Sfx('pop');this.puff('star',w.x,82,12,{w:8,v:1.4,u:1.6,g:.05,c:'#ffe880'});}if(h&&(e==='grab'||e==='again'))this.puff('star',h.x,BEAM.FLOOR-h.z-6,7,{w:9,v:.9,u:1,c:'#b0ffe8'});if(e==='slip'||e==='kick')this.puff('star',w.had?w.had.x:w.x,BEAM.FLOOR-(w.had?w.had.z:0)-10,6,{w:8,v:1.2,u:.7,c:'#fff0a0'});
      if(e==='land'||e==='thud')for(const o of w.things)if(o.sq===10)this.puff('dust',o.x,BEAM.FLOOR+3,8,{w:9,v:.9,u:.5,c:'#a8c890',l:22});if(e==='photo'){Fx.flash('#ffffff',18);Fx.shake(3,8);}}
    if(w.man.s==='hug'&&w.man.at&&w.man.at.k==='cow'&&w.man.t<BEAM.HUG-BEAM.PAT&&w.t%14===0)this.puff('heart',w.man.x+w.man.d*8,BEAM.FLOOR-26,1,{w:8,v:.2,u:.7,l:44});
    if(w.over==='win'){this.mode='won';this.mt=0;this.pts=this.score();Sfx('win');}else if(w.over){this.mode='lost';this.mt=0;this.snap=w.over==='seen';}
  },
  quip(k){const own=PRESS[k],q=k=>{const n=this.said[k]||0;this.said[k]=n+1;return n;};return own&&this.n>1&&!q('/'+k)?own:PRESS.any[q('/')%PRESS.any.length];},
  /** Won. He raises his camera, but by the time it clicks there is no ship any more, and tomorrow's front page is what was left. If he is with his cow he misses even that */
  late(){const w=this.w,m=w.man,t=this.mt,hug=m.s==='hug'&&m.at&&m.at.k==='cow';
    if(t===1)this.left=hug?'hug':m.cam>0?'close':'won';if(hug&&t%14===0&&t<150)this.puff('heart',m.x+m.d*8,BEAM.FLOOR-26,1,{w:8,v:.2,u:.7,l:44});
    if(t===20&&!hug){if(m.s==='bed'||m.s==='up')m.x=BEAM.DOOR;if(m.s==='hug')m.x=m.at.x-m.d*14;m.s='look';m.t=0;m.at=null;m.d=Math.sign(w.x-m.x)||1;}if(!hug&&t>34&&t<88)m.cam=Math.max(m.cam,(t-34)/54*(BEAM.CAM-1));
    if(t===88){m.cam=0;Sfx('click');Fx.flash('#ffffff',14);this.snap=true;}if(t===106){this.head=headline(this.left);Sfx('paper');Sfx('whoosh');}
    if(t>240||t>136&&(Input.pressed('a')||Input.tap))Scenes.pop({win:true,score:this.pts,pulls:w.pulls});},
  /** Little things that fly: k is the picture, c a color */
  puff(k,x,y,n=1,o={}){for(let i=0;i<n;i++)this.fx.push(Object.assign({k,x:x+rnd(-1,1)*(o.w||3),y,vx:rnd(-1,1)*(o.v||.5),vy:-rnd(.2,1)*(o.u||.6),g:o.g||0,t:0,l:(o.l||30)*rnd(.7,1.2)},o.c?{c:o.c}:{}));},
  sky(){const w=this.w,u=w.calm?.3:w.t/BEAM.NIGHT,a=clamp((u-.5)/.25,0,1),b=clamp((u-.77)/.2,0,1),S0=[['#101844','#30488c','#7088b8'],['#2c2464','#6c5098','#c890b8'],['#6470b8','#f098a0','#ffdc9c']],c=[0,1,2].map(i=>mixHex(mixHex(S0[0][i],S0[1][i],a),S0[2][i],b)),g=X.createLinearGradient(0,0,0,172);
    g.addColorStop(0,c[0]);g.addColorStop(.6,c[1]);g.addColorStop(1,c[2]);X.fillStyle=g;X.fillRect(0,0,240,216);
    for(let i=0;i<64;i++){X.globalAlpha=(.4+hash2(i,3)*.6)*(1-b);X.fillStyle=(i+(this.t>>4))%9?'#c8d8ff':'#ffffff';X.fillRect(hash2(i,1)*240|0,hash2(i,2)*118|0,1,1);}X.globalAlpha=1;
    const mx=44+u*176,my=26+Math.pow(Math.abs(u-.3)/.7,2)*132;X.fillStyle='rgba(240,236,208,.10)';X.beginPath();X.arc(mx,my,25,0,TAU);X.fill();    // the moon is the clock
    X.drawImage(art('moon2',44,44,p=>{p.ball(22,22,19,19,'#f0ecd0',{dither:.6,amb:.4});p.clip();for(const[x,y,r]of[[15,16,4],[27,13,3],[28,27,5],[17,29,3]])p.ell(x,y,r,r*.9,'#d8d4b4');p.unclip();}),Math.round(mx-16),Math.round(my-16),32,32);
    X.drawImage(hillArt(),0,114);if(b){X.globalAlpha=b*.35;X.fillStyle='#ffb0a0';X.fillRect(0,114,240,60);X.globalAlpha=1;}
    X.drawImage(landArt(),0,166);X.globalAlpha=.3*(1-b);X.fillStyle='#142050';X.fillRect(0,166,240,50);X.globalAlpha=1;},
  /** One thing at its place, feet at the grass. What hangs in the light swings, and leans before it jumps */
  thing(o){const w=this.w,B=BEAM,h=o===w.held,t=this.t,cow=o.k==='cow',under=cow&&o.z<4?w.things.find(q=>q.p&&!q.gone&&q.z<4&&Math.abs(q.x-o.x)<B.COWR):null,f=cow?(h||o.z>4?1+((t>>2)&1):0):0,im=o.p?parcelArt(o.i):cow?cowArt(f,!h&&(t>>5)%3===0,flag('ch06_cow'),!!under):FARM[o.k](),x=o.x,y=B.FLOOR+5-o.z;
    X.fillStyle='rgba(12,20,48,'+(.38-o.z*.0025)+')';X.beginPath();X.ellipse(x,B.FLOOR+4,im.width*.38*(1-o.z*.004),2.6,0,0,TAU);X.fill();
    let hop=0;if(o.k==='p2'||under&&under.k==='p2')hop=o.z>0?0:Math.max(0,Math.sin(t*.16))*Math.max(0,Math.sin(t*.031))*3;                                  // it bounces, even under a cow
    const q=o.sq>0?o.sq/10:0;const lean=o.lean*(.26+Math.sin(t*1.1)*.05),rot=h?clamp((o.x-w.x)*.022+o.vx*.12,-.5,.5)+lean:o.z>0&&o.p&&!o.hat?Math.sin(t*.07)*.12:0;
    X.save();X.translate(Math.round(x),Math.round(y-hop));if(o.z>0&&!h&&o.p&&!(w.man.at===o))X.drawImage(FARM.chute(),-14,-im.height-17);X.translate(0,-im.height/2);X.rotate(rot);X.scale((1+q*.25)*(cow&&o.d<0?-1:1),(1-q*.25)*(o.lean?.86+Math.sin(t*.9)*.05:1));X.translate(-Math.round(im.width/2),-Math.round(im.height/2)+(o.p?1:0));
    if(h){const m=rim(im,o.lean?'#fff0a0':'#90ffe0');for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])X.drawImage(m,a,b);}X.drawImage(im,0,0);
    if(o.k==='p1')for(let i=0;i<4;i++){const a=1+i*6-((t>>3)%2),g=im.height-(h?0:1);X.fillStyle='#7a2c18';X.fillRect(a,g,3,2);X.fillRect(a-1,g-1,1,2);X.fillStyle='#3a1410';X.fillRect(a+((t>>2)+i)%3,g+2,1,1);}                      // the ants are still walking
    if(cow&&w.man.at===o&&w.man.s==='hug'){X.fillStyle='#ff90a8';X.fillRect(26,11,2,1);}X.restore();},
  /** The pool of his lamp is as wide as he can see: where it touches the pool of the light, he takes his picture */
  farmer(){const m=this.w.man,B=BEAM,t=this.t,y=B.FLOOR+6;if(m.s==='bed'||m.s==='up'&&m.t<this.w.bed-14)return;const cam=m.cam>0,home=m.s==='walk'&&Math.abs(m.x-B.DOOR)<1.5,still=this.w.calm&&!this.w.lit,mv=!cam&&!still&&(m.s==='run'||m.s==='on'||m.s==='walk')&&!home&&this.mode==='fly',pat=m.s==='hug'&&m.t>=B.HUG-B.PAT,pose=pat?'pat':m.s==='bonk'||m.s==='hug'?m.s:cam||this.w.over==='seen'?'cam':still?'look':m.s==='see'||m.s==='up'?'oh':mv?'run':home?'yawn':'look',f=mv?(t>>(m.s==='walk'?3:2))&1:pat?(t>>3)&1:0,im=farmerArt(pose,f);
    const hx=m.s==='hug'&&m.at?m.at.x-m.d*(m.at.k==='cow'?20:14):m.x;
    const G=X.createRadialGradient(hx,y,2,hx,y,B.LAMP);G.addColorStop(0,'rgba(255,232,140,.55)');G.addColorStop(1,'rgba(255,200,90,.30)');X.save();X.translate(0,y*.72);X.scale(1,.28);X.fillStyle=G;X.beginPath();X.arc(hx,y,B.LAMP,0,TAU);X.fill();X.restore();X.strokeStyle='rgba(255,232,150,.75)';X.lineWidth=1;X.beginPath();X.ellipse(hx,y,B.LAMP-.5,B.LAMP*.28,0,0,TAU);X.stroke();
    const d=m.s==='look'&&!cam?((m.t>>4)%3===1?-m.d:m.d):m.d,jump=m.s==='see'?Math.max(0,Math.sin(Math.min(1,m.t/B.OH)*Math.PI))*5:0;X.fillStyle='rgba(12,20,48,.35)';X.beginPath();X.ellipse(hx,y-1,8,2.2,0,0,TAU);X.fill();X.save();X.translate(Math.round(hx),Math.round(y-jump));X.scale(d<0?-1:1,1);X.drawImage(im,-14,-32);
    if(cam&&this.w.over!=='seen'){const k=m.cam/B.CAM,r=1+k*7;X.fillStyle='#ffffff';X.globalAlpha=.5+k*.5;for(let i=0;i<4;i++){X.save();X.translate(11,-26);X.rotate(i*Math.PI/4+t*.1);X.fillRect(-r*(i%2?.5:1),-.7,r*2*(i%2?.5:1),1.4);X.restore();}X.globalAlpha=1;}X.restore();                  // the flash is loading
    const up=y-41-jump;if(m.s==='see'){X.fillStyle='#ffffff';X.fillRect(m.x-4,up-4,8,13);X.fillStyle='#e04038';X.fillRect(m.x-1,up-2,3,6);X.fillRect(m.x-1,up+5,3,2);}if(m.s==='look'&&!cam&&m.t>6)for(let i=0;i<3;i++){X.fillStyle='#ffffff';if((m.t>>3)%4>i)X.fillRect(m.x-6+i*5,up+5,3,3);}if(m.s==='bonk')for(let i=0;i<3-Math.floor(m.t/B.BONK*3);i++){const a=t*.12+i*TAU/3;X.fillStyle='#ffe060';X.fillRect(m.x+Math.cos(a)*11-1,y-27+Math.sin(a)*3,3,3);}},
  beam(sy){const w=this.w,B=BEAM,t=this.t;if(!w.lit)return;const k=Math.min(1,w.lit/B.GROW),y0=sy,y1=lerp(y0,B.FLOOR+5,k),h=w.held,side=h?clamp((h.x-w.x)/beamWide(h.z),-1.2,1.2):0,wd=y=>beamWide(B.FLOOR+5-y);
    for(let y=y0;y<y1;y++){const q=wd(y),band=(((y+t*1.4)%16)+16)%16/16;X.fillStyle='rgba(120,255,214,'+(.26+band*.13)+')';X.fillRect(w.x-q,y,q*2,1);X.fillStyle='rgba(200,255,240,'+(.35+Math.max(0,-side-.4))+')';X.fillRect(w.x-q,y,1,1);X.fillStyle='rgba(200,255,240,'+(.35+Math.max(0,side-.4))+')';X.fillRect(w.x+q-1,y,1,1);}
    if(k===1){X.fillStyle='rgba(150,255,224,.42)';X.beginPath();X.ellipse(w.x,B.FLOOR+6,B.GRAB,B.GRAB*.28,0,0,TAU);X.fill();X.strokeStyle='rgba(224,255,246,.9)';X.lineWidth=1;X.stroke();if(t%5===0)this.puff('dot',w.x,B.FLOOR+4,1,{w:9,v:.1,u:1.6,l:50,c:'#c8fff0'});}},
  draw(){const w=this.w,B=BEAM,t=this.t,m=w.man,page=this.mode==='page';if(page&&this.paper){this.front();return;}
    const over=this.mode==='won'?this.mt:0,go=over>46?(over-46)*(over-46)*.05:0,h=w.held,sx=w.x+go*1.4+(over&&!go?Math.sin(over*.5)*3:0),load=h?(h.k==='cow'?3:1.4):0;this.sink=lerp(this.sink||0,load,.1);this.sway=lerp(this.sway||0,w.v*.05+(h?(h.x-w.x)*.012:0),.2);const sy=49+Math.sin(t*.05)*1.6+this.sink-go*1.1;
    X.save();X.scale(2,2);this.sky();
    // the house: Zzz, a light in the window, an open door. Later on, somebody on the roof who knows what time it is
    const up=m.s==='bed'?0:m.s==='up'?(m.t>w.bed-16?2:m.t>14?1:0):2;X.drawImage(FARM.house(up),-13,B.FLOOR-78);if(up){X.fillStyle='rgba(255,224,130,.16)';X.fillRect(-1,B.FLOOR-28,13,13);}if(!up)for(let i=0;i<3;i++){const q=((t*.4+i*26)%78)/78;X.globalAlpha=Math.sin(q*Math.PI);X.fillStyle='#ffffff';const z=2+i%2,x=17+q*14+Math.sin(q*6)*2,y=B.FLOOR-40-q*28,s=2+q*3;X.fillRect(x,y,s+1,1);X.fillRect(x,y+s,s+1,1);for(let j=0;j<s;j++)X.fillRect(x+s-j,y+j,1,1);X.globalAlpha=1;}
    if(!w.calm&&w.t>B.NIGHT-600)X.drawImage(FARM.cock(w.over==='dawn'||(t>>4)%5===0?1:0),6,B.FLOOR-76);
    this.beam(sy+27);const on=w.things.filter(o=>!o.gone&&o!==h),low=on.filter(o=>o.z<14&&o!==m.at);for(const o of low)this.thing(o);const hug=m.at&&m.s==='hug';if(hug&&!m.at.gone)this.thing(m.at);this.farmer();if(m.at&&!hug&&!m.at.gone&&m.at!==h)this.thing(m.at);for(const o of on)if(!low.includes(o)&&o!==m.at)this.thing(o);if(h)this.thing(h);
    for(const q of this.fx){const u=q.t/q.l;X.globalAlpha=1-u*u;if(q.k==='heart'){X.fillStyle='#ff6888';X.fillRect(q.x-2,q.y,2,2);X.fillRect(q.x+1,q.y,2,2);X.fillRect(q.x-2,q.y+1,5,2);X.fillRect(q.x-1,q.y+3,3,1);X.fillRect(q.x,q.y+4,1,1);}else{X.fillStyle=q.c||'#fff';const z=q.k==='dot'?1:2;X.fillRect(q.x,q.y,z,z);}}X.globalAlpha=1;
    if(!over||go<200){X.save();X.translate(Math.round(sx),Math.round(sy+9));X.rotate(this.sway+(go?.2:0));X.drawImage(craft(),-37,-24);X.restore();}
    if(w.over==='seen'&&this.mt<8&&!this.snap){X.globalAlpha=(8-this.mt)/8;X.fillStyle='#fff';X.beginPath();X.arc(m.x+m.d*11,B.FLOOR-20,30,0,TAU);X.fill();X.globalAlpha=1;}X.restore();
    if(this.snap&&!this.paper){this.snap=false;const won=this.mode==='won',near=this.left==='close',W=won?(near?120:64):240,cx=won?clamp(near?w.x:w.things[5].x+(m.at?m.d*-4:0),W/2,240-W/2):120,H0=W*(won?.55:.625),y=won?(near?14:B.FLOOR+9-H0):42,c=makeCanvas(won?200:240,won?110:150),g=c.getContext('2d'),k=X.canvas.width/240,all=q=>{g.fillStyle=q;g.fillRect(0,0,c.width,c.height);};g.imageSmoothingEnabled=!won;
      g.drawImage(X.canvas,(cx-W/2)*k,y*k,W*k,H0*k,0,0,c.width,c.height);g.globalCompositeOperation='saturation';all('#808080');g.globalCompositeOperation='multiply';all('#f0e8d4');this.paper=c;if(w.over!=='dawn'){g.globalCompositeOperation='lighter';all('#302c26');if(!won){const F=g.createRadialGradient(m.x,110,4,m.x,110,90);F.addColorStop(0,'rgba(255,250,230,.24)');F.addColorStop(1,'rgba(255,250,230,0)');all(F);}}}
    // ENG, over the radio: one line, above everything that matters
    if(this.lt<130&&this.line){const k=Math.min(1,this.lt/8,(130-this.lt)/8),y=-40+46*k;UI.panel(10,y,GW-20,38,'dark');X.save();X.beginPath();X.rect(16,y+3,40,32);X.clip();X.drawImage(Chars.portrait('alien_eng',{talk:this.lt<50&&(this.lt>>3)%2,mood:'angry'}),12,y+1,46,46);X.restore();T(this.line,66,y+26,20,'#eef4ff');}
    if(this.mode==='fly'&&this.lit<30&&t>24)UI.hint(GW/2-72,222,'a','Hold for light');
    UI.footer([['b','Stop']]);for(let i=0;i<3;i++){const g=w.things[i].gone;X.globalAlpha=g?1:.28;lo2(parcelArt(i),GW-104+i*32,GH-26,1);X.globalAlpha=1;}
    if(over>105&&this.paper)this.small();if(over>30)TO(this.pts+' POINTS',GW/2,over>105?298:210,28,'#ffe880','center');},
  /** Tomorrow's paper when you have won: smaller, there is not much in it */
  small(){const k=ease.out(Math.min(1,(this.mt-105)/22));X.save();X.translate(GW/2,156);X.rotate(.03+(1-k)*6);X.scale(.15+.85*k,.15+.85*k);X.translate(-162,-110);cutRect(6,8,324,220,'rgba(0,0,0,.45)',3);cutRect(0,0,324,220,'#e8dfc8',2);X.fillStyle='#f6efdc';X.fillRect(3,3,318,214);
    H('THE DAILY BEET',162,28,14,'#2c2830','center');X.fillStyle='#2c2830';X.fillRect(14,36,296,2);H(this.head,162,60,14,'#2c2830','center');this.photo(62,72,200,110);X.fillStyle='#b8b0a4';for(let c=0;c<2;c++)for(let i=0;i<3;i++)X.fillRect(14+c*152,192+i*8,i===2?90:144,3);X.restore();},
  photo(x,y,w,h){X.imageSmoothingEnabled=this.mode!=='won';X.drawImage(this.paper,x,y,w,h);X.imageSmoothingEnabled=false;X.fillStyle='rgba(40,34,40,.16)';for(let j=y;j<y+h;j+=4)for(let i=x+(j-y&4?2:0);i<x+w;i+=4)X.fillRect(i,j,2,2);X.strokeStyle='#2c2830';X.lineWidth=2;X.strokeRect(x,y,w,h);},
  /** The front page, thrown on the doormat */
  front(){const k=ease.out(Math.min(1,this.mt/26));UI.backdrop();
    X.save();X.translate(GW/2,180);X.rotate(-.035+(1-k)*7);X.scale(.15+.85*k,.15+.85*k);X.translate(-190,-170);cutRect(6,8,380,340,'rgba(0,0,0,.45)',3);cutRect(0,0,380,340,'#e8dfc8',2);X.fillStyle='#f6efdc';X.fillRect(3,3,374,334);
    H('THE DAILY BEET',190,34,20,'#2c2830','center');X.fillStyle='#2c2830';X.fillRect(16,44,348,2);X.fillRect(16,48,348,1);H(this.head,190,72,14,'#2c2830','center');this.photo(30,82,320,200);
    X.fillStyle='#b8b0a4';for(let c=0;c<3;c++)for(let i=0;i<5;i++)X.fillRect(30+c*110,292+i*8,i===4?60:100,3);X.restore();
    if(this.mt<30)return;T(this.press,GW/2,370,20,'#eef4ff','center');if(!this.live)return;const ok=this.must&&this.n>=3,two=!this.must||ok;
    if(UI.btn('again',two?32:130,380,two?200:220,44,'Again',{color:'#a8e0a0'})){Sfx('beam',{v:.4});this.begin();return;}
    if(two&&UI.btn('enough',248,380,200,44,ok?'Good enough':'Stop'))Scenes.pop(ok?{win:true,skipped:true,score:0,pulls:99}:{win:false,score:0});},
});

// ── a form gets processed for the first time in the history of forms ──
const WORK=['READING THE FORM','THERE IS NO PAGE FOR THIS','DUSTING THE BIG STAMP','READY'],WORKT=170; // WORKT: frames the bar takes. The big stamp hangs there from 190 on, until a press brings it down
/** The big stamp itself: a wooden handle on a red slab */
const bigStamp=()=>art('bigstamp',120,62,p=>{p.ball(60,11,14,11,'#b8743c',{spec:true});p.grect(53,18,14,22,'#a8642c');p.rect(53,18,3,22,'#cc8c50');p.ell(60,40,20,5,'#8a4c20');p.grect(8,40,104,13,'#c08048');p.rect(8,40,104,2,'#e8b880');p.rect(8,51,104,2,'#8a4c20');p.rect(12,53,96,6,'#d83848');p.rect(12,57,96,2,'#941c30');p.outline();});
Scenes.register('ch06_process',{
  enter(){this.bits=[];this.v=0;this.stamp=0;},
  update(){if(Test.fast&&this.t>3){Scenes.pop();return;}const k=Math.min(1,this.t/WORKT),go=Input.pressed('a')||Input.tap;this.v=Math.floor(k*WORK.length)/WORK.length*.7+k*.3;if(this.t%42===1&&this.t<WORKT)Sfx('type');if(this.t===130)Music('victory');if(this.t===190)Sfx('swing');
    if(this.t>130&&this.t%3===0&&this.bits.length<160)this.bits.push({x:rnd(0,GW),y:-10,vx:rnd(-.6,.6),vy:rnd(1.4,3.2),c:pick(['#f05870','#f8d048','#58d8b8','#68a8f8','#f0f4ff']),w:rint(4,9),s:rnd(0,6)});for(const b of this.bits){b.x+=b.vx+Math.sin(this.t*.05+b.s)*.6;b.y+=b.vy;if(b.y>GH)b.y=-10;}
    if(!this.stamp){if(this.t>=190&&go||this.t>=280){this.stamp=this.t;Sfx('stamp');Sfx('slam');Fx.shake(9,20);Input.buzz(40);Sfx('fanfare');}}
    else if(this.t>this.stamp+60&&go||this.t>this.stamp+200)Scenes.pop();},
  draw(){const t=this.t;X.fillStyle='#141c48';X.fillRect(0,0,GW,GH);if(t>130){X.save();X.translate(GW/2,210);for(let i=0;i<12;i++){X.rotate(TAU/12);X.fillStyle=i%2?'#1c285c':'#24347c';X.beginPath();X.moveTo(0,0);X.lineTo(-90,-420);X.lineTo(90,-420);X.fill();}X.restore();}
    cutRect(36,44,408,196,'#0a1030',5);cutRect(42,50,396,184,'#0e2c48',4);cutRect(46,54,388,176,'#0c1c40',3);
    H('PROCESSING',240,96,24,'#70f0d8','center');const i=Math.min(WORK.length-1,Math.floor(Math.min(1,t/WORKT)*WORK.length));T(WORK[i]+'.'.repeat((t>>4)%4),240,130,20,'#a8d8f0','center');
    UI.bar(76,150,328,22,this.v,'#58e0b8','#1c2c58');T(Math.floor(this.v*100)+'%',240,167,18,'#fff','center','bold');T(this.stamp?'Forms processed so far: 1':'Forms processed so far: 0',240,204,20,'#8098c8','center');
    // the crew, who have never danced
    X.save();X.scale(2,2);['alien_cmd','alien_nav','player','alien_eng'].forEach((id,k)=>{const x=54+k*44,go=t>130,h=go?Math.abs(Math.sin(t*.13+k*.8))*9:0,d=go?['down','left','down','right'][((t>>4)+k)%4]:'up';X.fillStyle='rgba(6,8,24,.4)';X.beginPath();X.ellipse(x,186,9,3,0,0,TAU);X.fill();Chars.draw(X,id,x,184-h,d,go?((t>>3)+k)%2+1:0,{t});});X.restore();
    for(const b of this.bits){X.fillStyle=b.c;X.fillRect(b.x,b.y,b.w,Math.abs(Math.sin(t*.1+b.s))*6+2);}
    if(this.stamp){const u=clamp((t-this.stamp)/8,0,1),k=2.2-1.2*u;X.save();X.translate(240,140);X.scale(k,k);X.rotate(-.09);X.fillStyle='rgba(12,16,40,.82)';X.fillRect(-196,-38,392,76);X.strokeStyle='#f04858';X.lineWidth=5;X.strokeRect(-190,-32,380,64);H('DELIVERY',0,-6,16,'#f04858','center');H('IN PROGRESS',0,20,24,'#f04858','center');X.restore();}
    const up=this.stamp?-ease.in(clamp((t-this.stamp-10)/16,0,1))*260:t<190?0:1;if(t>=190&&up>-250){const f=this.stamp?1:ease.out((t-190)/14),hang=this.stamp?0:1;lo2(bigStamp(),Math.round(240-120+(hang?Math.sin(t*1.7)*2.5:0)),Math.round((this.stamp?62+up:-130+118*f)+(hang?Math.sin(t*1.1)*1.5:0)));}},
});

// ── down ──
Scenes.register('ch06_fall',{
  enter(){this.a=0;this.to=.12;this.card=0;this.fx=[];Sfx('rumble');},
  update(){this.a+=(this.to-this.a)*.02+(this.to>this.a?.0006:0);if(this.t%2===0)this.fx.push({x:rnd(-46,46),y:rnd(-20,16),vy:rnd(-5,-2.6),vx:rnd(-.6,.6),l:rint(14,30),t:0,k:chance(.09)?1:0,s:rnd(0,6)});this.fx=this.fx.filter(f=>{f.t++;f.x+=f.vx;f.y+=f.vy*(f.k?.55:1);return f.t<f.l*(f.k?3:1);});if(this.t%90===0&&!this.card)Sfx('rumble');if(this.card)this.card++;},
  draw(){const a=clamp(this.a,0,1),t=this.t;
    if(this.card){X.fillStyle='#000';X.fillRect(0,0,GW,GH);const k=clamp((this.card-20)/16,0,1);if(!k)return;X.save();X.translate(240,190+(1-k)*300);X.rotate(-.05);cutRect(-172,-112,344,226,'#e8d8a8',3);cutRect(-168,-108,336,218,'#fffbec',3);X.fillStyle='#2c3f80';X.fillRect(-168,-104,336,30);lo2(art('slipb',40,14,p=>badge(p,20,7,14,'#ffffff',NAVY[2],GOLD[2])),-40,-102);
      H('SORRY WE',0,-34,24,'#2c3f80','center');H('MISSED',0,2,24,'#2c3f80','center');H('YOU',0,66,24,'#2c3f80','center');if(this.card>64){const u=clamp((this.card-64)/10,0,1);X.strokeStyle='#e04038';X.lineWidth=5;X.beginPath();X.moveTo(-78,-4);X.lineTo(-78+160*u,-12);X.stroke();}if(this.card>84){X.save();X.rotate(-.05);H('HIT',0,32,24,'#e04038','center');X.restore();}
      T('We tried to deliver at:',-150,82,18,'#6a6478');T('about four hundred miles an hour',-150,100,18,'#e04038');X.restore();return;}
    // the sky changes its mind about being space
    const S0=['#080a20','#101850','#3068c8','#80c0f0','#f0c890'],s=a*3.2,i=Math.min(3,Math.floor(s)),f=s-i,top=mixHex(S0[Math.max(0,i-0)],S0[Math.min(4,i+1)],f*.6),bot=mixHex(S0[i],S0[Math.min(4,i+1)],f);const g=X.createLinearGradient(0,0,0,GH);g.addColorStop(0,top);g.addColorStop(1,mixHex(bot,S0[Math.min(4,i+1)],.45));X.fillStyle=g;X.fillRect(0,0,GW,GH);
    X.save();X.scale(2,2);
    if(a<.45){X.globalAlpha=1-a/.45;for(let k=0;k<70;k++){const sp=1+hash2(k,7)*2,y=216-((hash2(k,2)*216+t*sp*(1+a*8))%216),L=1+a*26*sp;X.fillStyle=k%3?'#a8c0ff':'#ffffff';X.fillRect(hash2(k,1)*240|0,y,1,L);}X.globalAlpha=1;}
    const E=art('earthbig',240,120,p=>{globe(p,120,150,146,'#3f88d8','#58a858',9);});if(a<.5){const k=1+a*3;X.globalAlpha=clamp((.5-a)*5,0,1);X.drawImage(E,120-120*k,216-60*k-a*60,240*k,120*k);X.globalAlpha=1;}
    if(a>.25){const cl=art('puff',90,34,p=>{const r=ramp('#eef4ff');for(const[x,y,q]of[[20,22,11],[38,15,14],[56,18,13],[72,23,9]])p.ball(x,y,q,q*.8,r);p.rect(12,24,68,6,r[3]);});for(let k=0;k<9;k++){const sp=2.4+hash2(k,5)*3,y=250-((hash2(k,3)*300+t*sp)%310);X.globalAlpha=clamp((a-.25)*3,0,.9);X.drawImage(cl,(hash2(k,4)*300-60)|0,y|0);}X.globalAlpha=1;}
    if(a>.7){const h=(a-.7)/.3,y0=216-h*h*120;X.fillStyle='#e0a860';for(let x=0;x<240;x+=2)X.fillRect(x,y0+Math.sin(x*.04)*6+Math.sin(x*.013+1)*9,2,220);X.fillStyle='#f4cc88';for(let x=0;x<240;x+=2)X.fillRect(x,y0+Math.sin(x*.04)*6+Math.sin(x*.013+1)*9,2,2+h*3);}
    // the ship, not flying
    const sx=120+Math.sin(t*.045)*16+rnd(-1,1)*(1+a),sy=72+Math.sin(t*.07)*7+rnd(-1,1)*(1+a);X.translate(sx,sy);
    for(const q of this.fx){if(q.k){X.save();X.translate(q.x,q.y);X.rotate(q.t*.12+q.s);X.drawImage(parcelArt(Math.floor(q.s)%3),-9,-9,18,18);X.restore();continue;}const u=q.t/q.l,z=(1-u)*9+2;X.fillStyle=u<.25?'#fff4c0':u<.5?'#ffb040':u<.75?'#f05830':'#6c5870';X.globalAlpha=u<.75?.9:.5;X.fillRect(q.x-z/2|0,q.y-z/2|0,z|0,z|0);}X.globalAlpha=1;
    X.rotate(Math.sin(t*.06)*.35+Math.sin(t*.021)*.3);X.scale(1.5,1.5);X.drawImage(craft(),-37,-24);X.restore();},
});

// ═════════════ THE SKY OUTSIDE ═════════════
const earth=r=>art('earth'+r,r*2+16,r*2+16,p=>{const c=r+8;p.ell(c,c,r+6,r+6,'#2050a030');p.ell(c,c,r+4,r+4,'#3878d048');p.ell(c,c,r+2,r+2,'#68b0f070');globe(p,c,c,r,'#3f88d8','#58a858',9);});
const stars=(cx,cy,t)=>{X.fillStyle='#080c24';X.fillRect(0,0,VW,VH);for(let i=0;i<90;i++){const d=.04+hash2(i,8)*.12,x=((hash2(i,1)*300-cx*d-t*.02*d*8)%300+300)%300-30,y=((hash2(i,2)*260-cy*d)%260+260)%260-20,tw=(i+(t>>5))%11===0;X.fillStyle=tw?'#ffffff':i%5?'#8098d8':'#f8e0b0';X.globalAlpha=tw?1:.35+hash2(i,3)*.5;X.fillRect(x|0,y|0,i%13?1:2,i%13?1:2);}X.globalAlpha=1;};
const alarm=()=>step('c6_home')?mixHex('#ffc4b8','#c87888',.5+Math.sin(World.t*.09)*.5):'ship';
const CH={beam:0,bean:null,sit:false};
/** The edge of the deck: a lit lip where it faces us, a hull under it, a thin rail everywhere else. */
function lip(id){const m=MAPS[id];if(!m._lip){m._lip=[];const K=(x,y)=>x<0||y<0||x>=m.w||y>=m.h?' ':m.rows[y][x];for(let y=0;y<=m.h;y++)for(let x=-1;x<=m.w;x++)if(K(x,y)===' '){const f=c=>c!==' ';if(f(K(x,y-1))&&K(x,y-1)!=='#')m._lip.push([x,y,0,f(K(x-1,y))||!f(K(x-1,y-1)),f(K(x+1,y))||!f(K(x+1,y-1))]);if(f(K(x+1,y)))m._lip.push([x,y,1]);if(f(K(x-1,y)))m._lip.push([x,y,2]);if(f(K(x,y+1)))m._lip.push([x,y,3]);}}
  const c=World.cam;for(const[x,y,k]of m._lip){const px=x*16,py=y*16;if(px<c.x-16||px>c.x+VW||py<c.y-16||py>c.y+VH)continue;const R=(a,b,w,h,q)=>{X.fillStyle=q;X.fillRect(px+a,py+b,w,h);};
    if(k===0){R(0,0,16,2,HULL[4]);R(0,2,16,4,HULL[2]);R(0,6,16,2,GOLD[2]);R(0,8,16,3,NAVY[3]);R(0,11,16,2,NAVY[1]);if((x&1)===0){R(6,8,4,2,(x+(World.t>>5))%6?'#58e0b8':'#ffffff');}}
    if(k===1){R(14,0,2,16,HULL[2]);R(13,0,1,16,NAVY[2]);}if(k===2){R(0,0,2,16,HULL[2]);R(2,0,1,16,NAVY[2]);}if(k===3){R(0,14,16,2,HULL[2]);R(0,13,16,1,NAVY[3]);}}}
const lost=()=>pick(['Is *this* the bridge?','I left my map on the map.',"Don't tell me. ...Tell me."]);

// ═════════════ MAPS ═════════════
defMap('ship',{name:'THE SHIP',theme:'ship',weather:'none',start:[16,14],startDir:'up',open:new Set(['16,3','5,8','24,8']),
  music:()=>step('c6_home')?'boss':flag('ch06_lights')?'ship':'memory',light:()=>flag('ch06_lights')?alarm():'dark',
  backdrop(g,cx,cy,t){stars(cx,cy,t);const im=earth(170);X.drawImage(im,Math.round(132-cx*.45-im.width/2+90),Math.round(262-cy*.95));},
  gates:{start:[16,14],bridge:[16,4],quarters:[5,9],hold:[24,9]},
  rows:/*R:ship*/[
    '                                 ',
    '                                 ',
    '          #############          ',
    '          #############          ',
    '          .....___.....          ',
    '          .....___.....          ',
    '          .....___.....          ',
    '  ########.....___.....########  ',
    '  ########.....___.....########  ',
    '  e..........."""""...........e  ',
    '  e........."""ccc""".........e  ',
    '  e........""ccccccc""........e  ',
    '  e........"ccc"""ccc"........e  ',
    '  e......."ccc"""""ccc".......e  ',
    '  e......."cc"""""""cc".......e  ',
    '  e.eeeeeeeccc"""""ccceeeeeee.e  ',
    '  e.e     e"ccc"""ccc"e     e.e  ',
    '  e.e     e""ccccccc""e     e.e  ',
    '   ee     e."""ccc""".e     ee   ',
    '    eeeeeee..."""""...eeeeeee    ',
    '      ee.......___.......ee      ',
    '        eee....___....eee        ',
    '           eeeeeeeeeee           ',
    '                                 ',
    '                                 ',
    '                                 ',
  ]/*E*/,
  drawUnder(){lip('ship');},
  objects:[
    ['door_ship',16,2,{door:{to:'shipbridge',at:'start',dir:'up',need:()=>after('c6_bridge')}}],
    ['door_ship',5,7,{door:{to:'shipquarters',at:'start',dir:'up',need:()=>after('c6_desk'),no:s=>s.say('eng',"Crew only. That's where we keep the *crew*.",off)}}],
    ['door_ship',24,7,{locked:true,if:()=>!after('c6_hold'),text:'*STAFF ONLY. NO HAT, NO ENTRY.* And underneath, smaller: *NAV, THIS IS NOT THE BRIDGE.*'}],
    ['door_ship',24,7,{if:()=>after('c6_hold'),door:{to:'shiphold',at:'start',dir:'down'}}],
    ['teleporter',15,13,{}],
    ['ch06_lamp',10,10,{}],['ch06_lamp',22,10,{}],['ch06_lamp',10,18,{}],['ch06_lamp',22,18,{}],
    ['desk_reception',10,6,{counter:true,label:'Ring',talk:async s=>{if(step('c6_desk'))return desk(s);if(waiting())return lineOne(s);if(step('c6_shift'))return shift(s);Sfx('click');if(step('c6_bridge','c6_trio')){await s.say('eng',"We're all on the *bridge*. The big door, *north*.",off);return;}if(step('c6_hold','c6_fuse','c6_beam','c6_home')){await s.say('eng',"I'm in the *hold*. The *east* door.",off);return;}await s.read('*RING FOR SERVICE.* It has been rung so many times that it is *flat*.');}}],['filing_cabinet',10,4,{text:'Drawer one: *COMPLAINTS*. Drawer two: *COMPLAINTS*. Drawer three: cookies.'}],['phone_switchboard',13,4,{id:'ch06_phone',talk:phone}],
    ['ch06_sign',15,7,{t:'CUSTOMER|SERVICE',solid:false}],
    ['machine_heal',19,3,{label:'Rest',talk:async s=>{s.heal();s.rest('ship',19,5,'up');await s.read('It gives each of your bugs a tiny *blanket*, and hums until they feel better.');}}],
    ['vending',21,4,{label:'Buy',talk:vending}],['vending',22,4,{seed:3,label:'Buy',talk:vending}],
    ['sofa_corp',2,12,{text:'This sofa has been waiting longer than you have.'}],['table',3,14,{text:'Magazines. *WHICH SPIRAL ARM ARE YOU?* Somebody has filled out the quiz.'}],['plant_corp',2,9,{}],['plant_corp',9,9,{}],
    ['clock_wall',8,8,{text:'It has far too many hands. All of them say *LATE*.',solid:false}],
    ['reactor',28,10,{text:'The engine. *IF THIS STOPS, SO DO WE.* It hums the same note as your *pillbug*.'}],['blue_thing',26,13,{id:'ch06_blue',label:'Touch it',talk:blueThing}],['console',23,9,{solid:false,if:()=>false}],
    ['cable',27,12,{}],['cable',27,13,{seed:1}],['cable',29,14,{seed:2}],['crate',30,15,{}],
    ['bench',14,21,{label:'Sit',talk:viewBench}],['bench',17,21,{label:'Sit',talk:viewBench}],['plant_pot',12,21,{}],['plant_pot',20,21,{}],
    ['parcel',9,16,{v:4,size:'s',text:'*TO: THE MOON. PLEASE KNOCK.* Nobody has. *"It felt rude."*'}],
    ['pickup',30,17,{item:{id:'nectar',n:1,flag:'ch06_pk1'},if:'!ch06_pk1'}],['pickup',2,17,{item:{id:'honeynet',n:2,flag:'ch06_pk2'},if:'!ch06_pk2'}],
    ['ch06_clip',16,12,{if:'ch06_clip'}],
  ],
  npcs:[
    {id:'cmd',sprite:'alien_cmd',x:16,y:10,dir:'down',light:{r:30,c:'#a0b8ff'},if:()=>!flag('ch06_in')},{id:'nav',sprite:'alien_nav',x:12,y:14,dir:'right',light:{r:30,c:'#a0b8ff'},if:()=>!flag('ch06_in')},{id:'eng',sprite:'alien_eng',x:20,y:14,dir:'left',light:{r:30,c:'#a0b8ff'},if:()=>!flag('ch06_in')},
    {id:'nav',sprite:'alien_nav',x:11,y:5,dir:'down',if:()=>step('c6_desk')||step('c6_shift')&&!flag('ch06_cow'),talk:s=>step('c6_shift')?shift(s):desk(s)},
    {id:'ch06_cow',sprite:'ch06_cow',x:11,y:7,dir:'up',noturn:true,if:()=>waiting(),talk:cowTalk},
    {id:'ch06_cow',sprite:'ch06_cow',x:16,y:20,dir:'left',noturn:true,if:()=>flag('ch06_cow')&&step('c6_trio','c6_form'),talk:cowTalk},
    {id:'nav',sprite:'alien_nav',x:18,y:6,dir:'left',move:'look',if:()=>step('c6_cmd','c6_pencil','c6_note'),talk:s=>s.say('nav',step('c6_cmd')?"CMD's in his *bunk*. The *east* door. No. The other one. *West*.":'DOC used to tell me where the bridge was. He was really *good* at it.')},
  ],
  exits:[],
  onLoad(){if(!flag('ch06_in'))Script.run(arrive);},
  async onEnter(s){if(!flag('ch06_in'))await arrive(s);},
  update(){if(step('c6_home')&&World.t%80===0)Fx.shake(2,14);if(!Script.running&&World.t%130===0&&waiting()){Sfx('phone');World.burst(14*16,4*16,'note',4);}},
});

defMap('shipbridge',{name:'THE BRIDGE',theme:'ship',weather:'none',light:alarm,start:[11,15],startDir:'up',nofollow:false,
  music:()=>step('c6_home')?'boss':'ship',
  backdrop(g,cx,cy,t){stars(cx,cy,t);const r=step('c6_home')?120:88,im=earth(r);X.drawImage(im,Math.round(184-cx*.9-im.width/2+8),Math.round((r>100?20:26)-cy*.9));},
  gates:{start:[11,15]},
  rows:/*R:shipbridge*/[
    '                       ',
    '                       ',
    '                       ',
    '                       ',
    '                       ',
    '    e_____________e    ',
    '  ee_____ccccc_____ee  ',
    '  e___ccccccccccc___e  ',
    ' e___ccccccccccccc___e ',
    ' e___ccccccccccccc___e ',
    ' e___ccccccccccccc___e ',
    '  e___ccccccccccc___e  ',
    '  ee_____ccccc_____ee  ',
    '    e_____________e    ',
    '     eee_e___e_eee     ',
    '        ee___ee        ',
    '         e___e         ',
  ]/*E*/,
  drawUnder(){lip('shipbridge');},
  objects:[
    ['console_big',9,5,{id:'ch06_console',label:'Look',talk:consoleTalk}],
    ['chair_crew',5,9,{label:'NAV',text:'*NAV.* There is a map behind the cushion. It is of a *shopping mall*.'}],
    ['chair_crew',9,9,{label:'CMD',text:'*CMD.* There is a cushion. The cushion has a smaller cushion.'}],
    ['chair_crew',13,9,{label:'DOC',dusty:true,id:'ch06_doc',talk:docChair}],
    ['chair_crew',17,9,{label:'ENG',text:"*ENG.* Taped to the arm: *MINE. ALSO THIS ARM.*"}],
    ['stool',11,11,{id:'ch06_stool',label:'Sit',solid:true,talk:slides}],
    ['console',3,7,{text:'A map of everywhere. *YOU ARE HERE* has been crossed out four times.'}],['console',17,7,{seed:2,text:'Dials. One is labeled *SPEED*, one is labeled *OTHER SPEED*, and one is a clock.'}],
    ['ch06_lamp',2,10,{}],['ch06_lamp',20,10,{}],['plant_corp',7,13,{text:'The only thing on board that has never died. It is plastic.'}],['clipboard_holo',15,12,{text:'Form 419-M. It scrolls. It has been scrolling since you came in.'}],
  ],
  npcs:[
    {id:'cmd',sprite:'alien_cmd',x:9,y:9,dir:'down',if:()=>step('c6_bridge','c6_seat','c6_desk','c6_hold','c6_fuse','c6_beam'),talk:cmdIdle},
    {id:'nav',sprite:'alien_nav',x:5,y:9,dir:'down',if:()=>step('c6_bridge','c6_seat'),talk:s=>s.say('nav',"I've seen it. There's a *twist*.")},
    {id:'eng',sprite:'alien_eng',x:17,y:9,dir:'down',if:()=>step('c6_bridge','c6_seat','c6_desk'),talk:s=>s.say('eng',step('c6_desk')?"NAV's at *Customer Service*. Out the door, then *west*. Don't think about it.":"The *stool*. Don't lean on anything.")},
    {id:'cmd',sprite:'alien_cmd',x:11,y:8,dir:'down',if:()=>step('c6_shift','c6_trio','c6_form','c6_home'),talk:s=>step('c6_trio')?interview(s):cmdIdle(s)},
    {id:'nav',sprite:'alien_nav',x:7,y:8,dir:'down',if:()=>step('c6_trio','c6_form','c6_home')||waiting(),talk:s=>s.say('nav',step('c6_home')?"I'm *steering!* It isn't doing anything! But I'm doing it *very well!*":waiting()?"Who's watching the *phone?* You! *You're* watching the phone!":step('c6_trio')?"I'm not nervous. Are you nervous? I'm not. *I'm* not.":'The form? I once got a whole row. It was the wrong row.')},
    {id:'eng',sprite:'alien_eng',x:15,y:8,dir:'down',if:()=>step('c6_trio','c6_form')||waiting()||step('c6_home')&&!flag('ch06_run'),talk:s=>s.say('eng',step('c6_home')?'The *HOLD!* Out the door, then *east!* *Go!*':waiting()?"The *phone*. At the *front desk*. You've got the hat.":step('c6_trio')?"Tell *CMD* you're ready. I've been waiting for this part.":"The form's on the *big screen*. Nobody's ever finished it. You won't either.")},
  ],
  exits:[{x:10,y:16,w:3,h:1,to:'ship',at:'bridge',dir:'down',fixed:true,need:()=>!step('c6_seat'),who:'cmd',no:"We haven't done the *slides!* Take the *stool!*"}],
  async onEnter(s){if(step('c6_bridge'))await bridgeIn(s);},
  drawOver(g,cx,cy,t){ // ribs of the glass bubble, and a bean when there is one
    X.save();X.globalAlpha=.16;X.strokeStyle='#d8f4ff';X.lineWidth=2;for(const w of[186,126,58]){X.beginPath();X.ellipse(184,150,w,146,0,Math.PI,TAU);X.stroke();}X.globalAlpha=.1;X.lineWidth=6;X.beginPath();X.ellipse(184,150,172,134,0,Math.PI*1.12,Math.PI*1.34);X.stroke();X.restore();
    const b=CH.bean;if(b){X.fillStyle='rgba(10,14,40,.35)';X.beginPath();X.ellipse(b.x,b.y+1,5,2,0,0,TAU);X.fill();const im=ItemArt.get('igbean');X.save();X.translate(b.x,b.y-b.z);X.rotate(b.r||0);X.drawImage(im,-10,-18,20,20);X.restore();}},
  onLoad(){CH.sit=false;CH.bean=null;if(step('c6_bridge'))Script.run(bridgeIn);},
  update(){if(step('c6_home')&&World.t%64===0)Fx.shake(3,16);if(CH.sit){const p=World.player;p.z=Math.max(5,p.z-.9);p.vz=0;}const b=CH.bean;if(b&&b.go){b.k+=1/b.n;const k=Math.min(1,b.k);b.x=lerp(b.x0,b.x1,k);b.y=lerp(b.y0,b.y1,k);b.z=lerp(b.z0,b.z1,k)+Math.sin(k*Math.PI)*b.h;b.r+=.35;if(k>=1){b.go=false;b.r=0;b.z=b.z1;}}},
});

defMap('shipquarters',{name:'CREW QUARTERS',theme:'ch06_bunks',weather:'none',light:()=>step('c6_home')?alarm():'#b8a8d8',start:[13,15],startDir:'up',
  music:()=>step('c6_home')?'boss':'ship',
  drawUnder(){[['CMD',64],['NAV',168],['ENG',264],['DOC',368]].forEach(([l,x])=>X.drawImage(art('pl'+l,26,11,p=>{plate(p,0,0,26,11,l==='DOC'?ramp('#a89c80'):GOLD);txt(p,l,13.5,2,NAVY[1],BOLD);if(l==='DOC')for(let i=0;i<16;i++)p.rect(hash2(i,1)*24,hash2(i,2)*10,3,1,'#d8d0c0');}),x-13,8));},
  gates:{start:[13,15]},
  rows:/*R:shipquarters*/[
    '###########################',
    '###########################',
    '#______#_____#_____#______#',
    '#______#_____#_____#______#',
    '#______#_____#_____#______#',
    '#______#_____#_____#______#',
    '#_________________________#',
    '#_________________________#',
    '#"""""""""""""""""""""""""#',
    '#""""""""ccccccccc""""""""#',
    '#""""""""ccccccccc""""""""#',
    '#""""""""ccccccccc""""""""#',
    '#""""""""ccccccccc""""""""#',
    '#""""""""ccccccccc""""""""#',
    '#"""""""""""""""""""""""""#',
    '#"""""""""""""""""""""""""#',
    '############___############',
    '############___############',
  ]/*E*/,
  objects:[
    // CMD
    ['bed',2,3,{text:'A very neat bed. A teddy bear in a small blue cap.'}],['porthole',4,1,{view:'earth',solid:false,text:'CMD can see the front door from his bed. The front door is *Earth*.'}],['filing_cabinet',6,3,{text:'*EMPLOYEE OF THE CENTURY.* Four million certificates. There are three employees.'}],['plant_pot',5,5,{}],
    // NAV
    ['bed',9,3,{text:'The bed is facing the wall. NAV says it was like that when he got in.'}],['blackboard',10,2,{seed:0,text:['*E = MC² + BUG.* NAV says these are *directions*.']}],['crate',12,5,{text:'Souvenirs. A snow globe of the wrong planet. Another one. Another one.'}],
    // ENG
    ['bed',14,3,{text:'*DO NOT SIT.* On the pillow: *DO NOT SLEEP. (YOU: FINE.)*'}],['shelf_jars',16,3,{text:'Spare screws, sorted by how annoying they are.'}],['crate_stack',18,4,{text:'A toaster, in ninety pieces, each one labeled *IMPROVED*.'}],
    // DOC
    ['bed',20,3,{text:'Neatly made, ten years ago. There is one small dent, where a cat sleeps.'}],['shelf_books',21,3,{text:'*HUMANS: A BEGINNER\'S GUIDE.* Underlined: "They have two arms. They are *very* attached to them."'}],['ch06_docdesk',23,3,{id:'ch06_desk',label:'Look',talk:docDesk}],['coffee_cup',25,5,{text:'The bottom has gone *hard*.'}],
    // the galley
    ['kitchen_counter',2,8,{text:'Breakfast: gray. Lunch: gray. Dinner: *surprise* (gray).'}],['kitchen_counter',4,8,{seed:1,text:'Whose turn it is to do the dishes. Every fourth line still says *DOC*.'}],['table_round',11,10,{text:'Three spoons, and a bent *fork* with a tag on it. *PICKED UP BY MISTAKE. TEN YEARS AGO.*'}],['stool',10,10,{}],['stool',10,11,{}],['stool',13,10,{}],['stool',13,11,{}],
    ['stool',20,11,{}],['stool',22,11,{}],['sofa_corp',1,11,{text:'There are three dents in it, and one very smooth spot.'}],['ch06_lamp',9,14,{}],['ch06_lamp',17,14,{}],['tv',21,9,{text:'It gets one channel. It is just *Earth*, all day. NAV has *theories*.'}],
    ['bug_hotel',23,9,{label:'Bug Hotel',talk:s=>s.scene('hotel')}],['vending',7,8,{label:'Buy',talk:vending}],
    ['ch06_slab',5,14,{id:'ch06_slab',label:'Read',talk:slab}],['plant_corp',25,14,{}],['plant_corp',3,11,{}],
    ['pickup',25,2,{item:{id:'coffee',n:2,flag:'ch06_pk3'},if:'!ch06_pk3'}],['pickup',1,2,{item:{id:'jelly',n:1,flag:'ch06_pk4'},if:'!ch06_pk4'}],
  ],
  npcs:[{id:'cmd',sprite:'alien_cmd',x:3,y:5,dir:'up',if:()=>step('c6_cmd','c6_pencil','c6_note'),talk:cmdBunk}],
  exits:[{x:12,y:17,w:3,h:1,to:'ship',at:'quarters',dir:'down',fixed:true}],
});

/** The beam idles once it has been mended. */
const idle=()=>{CH.beam=step('c6_home')?1:flag('ch06_crane')?.35:0;};
const HOLD_PEOPLE=()=>!step('c6_home'),LEAVING=id=>()=>step('c6_home')&&!flag('ch06_out_'+id);
defMap('shiphold',{name:'THE HOLD',theme:'ch06_hold',weather:'motes',light:alarm,start:[4,2],startDir:'down',open:new Set(['4,1']),
  music:()=>step('c6_home')?'boss':'ship',
  backdrop(g,cx,cy,t){stars(cx,cy,t);const k=step('c6_home')?84:62,im=earth(k);X.drawImage(im,Math.round(168-cx-im.width/2),Math.round(376-cy-im.height/2+Math.sin(t*.01)*2));},
  gates:{start:[4,2]},
  rows:/*R:shiphold*/[
    '########################################',
    '########################################',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________#""""""""""""#',
    '#_________________________####"""#######',
    '#_________________________####"gg#######',
    '#............................gggggg....#',
    '#...........................ggggggg....#',
    '#...........................gggggggg...#',
    '#..........................ggggggggg...#',
    '#..........................ggg,,,gggg..#',
    '#......."""""..............ggg,,,,,gg..#',
    '#.....""eeeee""...........gggg,,,,,,gg.#',
    '#...""eeeeeeeee""........ggg,,,,,,,,,g.#',
    '#..."eeee   eeee".......gggg~,,,,,,,,gg#',
    '#.."eee       eee".....gggg~~~,,,,,,,gg#',
    '#.."ee         ee".....ggggg~g,,,~~~ggg#',
    '#."ee           ee"....ggggggggg~~~~~gg#',
    '#."ee           ee"....gg,,gggggg~~~ggg#',
    '#."ee           ee"....g,,,,,,gggggg,gg#',
    '#.."ee         ee".....gg,,,,,,g,,,,,,g#',
    '#.."eee       eee".....gg,,,,,,,,,,,,,g#',
    '#..."eeee   eeee"......gg,,,,,,g,,,,,,g#',
    '#...""eeeeeeeee"".......g,,,,gggg,,,,,g#',
    '#.....""eeeee"".........gg,,,gggg,,,,,g#',
    '#......."""""............gggggggggg,,gg#',
    '#................................ggggg.#',
    '#......................................#',
    '#......................................#',
    '########################################',
    '########################################',
  ]/*E*/,
  drawUnder(g,cx,cy,t){lip('shiphold');floorPaint();beltPost(t);},
  objects:[
    ['door_ship',4,0,{door:{to:'ship',at:'hold',dir:'down'}}],
    ['ch06_sign',2,3,{t:'LAST|TUESDAY'}],
    ['ch06_rack',7,3,{v:0,text:'Shelf 1. *THINGS PEOPLE ORDERED AND THEN MOVED AWAY.*'}],['ch06_rack',10,3,{v:1,text:'Shelf 2. *SOCKS (LEFT).*'}],['ch06_rack',13,3,{v:2,text:'Shelf 3. A crate marked *BIRTHDAY CARDS, ROMAN*. It ticks.'}],['ch06_rack',16,3,{v:3,text:"Shelf 4. One bicycle, wrapped so well that it still looks *exactly* like a bicycle."}],['ch06_rack',19,3,{v:4,label:'Look',talk:shakeIt}],['ch06_rack',22,3,{v:1,text:'Shelf 6. *ONE NEEDLE. ONE HAYSTACK.* In two separate boxes.'}],
    ['ch06_sign',6,8,{t:'ICE AGE',c:'#a8e0ff'}],
    ['ch06_rack',9,9,{v:3,text:'Shelf 9. *MAMMOTH (1). KEEP FROZEN.* The label is wet. The box is empty.'}],['ch06_rack',12,9,{v:4,text:'Shelf 10. Four thousand identical hand axes. All returned. *"NOT AS PICTURED."*'}],['ch06_rack',15,9,{v:0,text:'Shelf 11. A cheese. It has outlived three kinds of elephant.'}],
    ['ch06_sign',18,9,{t:'JURASSIC',c:'#a0f088'}],['ch06_rack',20,9,{v:2,text:"Shelf 14. A pen, six feet long. *'FOR MR. REX. SHOULD HELP.'*"}],['ch06_rack',23,9,{v:3,text:'Shelf 15. An egg carton. It holds one egg. It *really* holds it.'}],
    ['parcel_stack',1,6,{seed:1}],['parcel',1,9,{v:2}],['parcel',2,9,{v:5}],['parcel_stack',21,12,{seed:2}],
    // the sorting line, and the belt home
    ['ch06_chute',8,11,{}],...Array.from({length:12},(_,i)=>['conveyor',9+i,11,{dir:'right'}]),['ch06_chute',21,11,{}],
    ['ch06_chute',37,32,{}],...Array.from({length:18},(_,i)=>['conveyor',19+i,32,{dir:'left'}]),
    // too big for a shelf
    ['sand_skull',2,26,{text:'*TO: MR. REX.* It came back unopened. Mr. Rex did not come back at all.'}],['crate_stack',6,30,{}],['parcel',8,31,{v:5}],['parcel',5,29,{v:0}],['garden_gnome',13,31,{text:'*"NOT OURS."* Four different planets have sent it back. It is still smiling.'}],['crate_stack',37,10,{if:()=>false}],
    // the bay
    ['ch06_rig',8,15,{id:'ch06_rig',if:'!ch06_fuse',text:"The tractor beam. A stick, a screen, and a big red button that isn't lit. It needs a *fuse*."}],['ch06_rig',8,15,{on:true,if:'ch06_fuse',label:'Use',talk:rigTalk}],
    ['cable',7,16,{}],['cable',6,16,{seed:1}],['crate',5,14,{}],['crate_stack',1,13,{seed:1}],['ch06_sign',16,15,{t:'CAUTION|PLANET',c:'#f8d048'}],
    // the wall of crates, with one way through
    ['crate_stack',21,12,{if:()=>false}],['parcel_stack',21,15,{seed:0,id:'ch06_eyes',talk:async s=>{await s.read('You look at the parcels. The parcels look at you.');}}],['crate_stack',21,20,{}],['crate_stack',21,22,{seed:1}],['parcel_stack',21,24,{seed:1}],['crate_stack',21,26,{}],['parcel_stack',21,28,{seed:2}],
    ['ch06_sign',20,17,{t:'ONE FERN',c:'#a0f088',solid:false,if:()=>true}],
    // the jungle
    ['ch06_onefern',32,12,{id:'ch06_crate',text:'*ONE FERN. WATER ONCE.* Somebody watered it once.'}],['ch06_fuse',33,15,{id:'ch06_fuse',if:()=>!flag('ch06_fuse'),label:'Grab',talk:fuse}],
    ...[[29,13,0],[37,14,1],[27,17,2],[38,18,0],[25,21,1],[31,20,2],[37,23,0],[30,25,1],[34,30,2],[26,30,0],[38,28,1],[29,29,2],[36,11,2],[28,11,1]].map(([x,y,v])=>['ch06_fern',x,y,{v}]),
    ...[[30,15,0],[36,16,1],[26,19,0],[33,23,1],[24,25,0],[36,25,1],[32,28,0],[27,23,1],[38,21,0],[25,28,1],[35,19,0]].map(([x,y,v])=>['ch06_horsetail',x,y,{v}]),
    ['mushroom_giant',35,21,{if:()=>false}],['mushroom_m',28,27,{}],['mushroom_s',31,17,{}],['log_mossy',27,14,{}],
    // the lounge of people who were never supposed to be here
    ['ch06_sign',29,9,{t:'LOST AND|FOUND',c:'#f8b8d8',solid:false}],['ch06_deckchair',35,4,{v:0}],['ch06_deckchair',37,4,{v:1}],['ch06_umbrella',36,3,{}],['table_round',30,4,{text:['A jigsaw puzzle of a field. All the pieces are *field*.']}],['stool',29,5,{}],['stool',32,4,{}],['sofa_corp',28,2,{text:'A cushion embroidered with *HOME IS WHERE THEY PUT YOU BACK DOWN*.'}],['plant_pot',33,2,{}],['ch06_deckchair',34,7,{v:2}],['crate',10,5,{text:"Orin's *shelf*. A jar of moon dust, and a framed photo of a light in the sky."}],
    ['parcel',33,33,{v:3}],['parcel_stack',2,30,{seed:1}],['crate_stack',4,31,{}],
    ['ch06_suitcase',18,29,{if:()=>flag('ch06_dot')&&!flag('ch06_case'),label:'Pick up',talk:suitcase}],['crate',17,29,{}],['crate',19,29,{seed:1}],['parcel',18,28,{v:1}],
    ['pickup',25,3,{item:{id:'growjelly',n:1,flag:'ch06_pk5'},if:'!ch06_pk5'}],['pickup',38,31,{item:{id:'shinyrock',n:1,flag:'ch06_pk6'},if:'!ch06_pk6'}],['pickup',1,33,{item:{id:'scrap',n:3,flag:'ch06_pk7'},if:'!ch06_pk7'}],['pickup',38,13,{item:{id:'jelly',n:1,flag:'ch06_pk8'},if:'!ch06_pk8'}],
  ],
  npcs:[
    {id:'ch06_orin',sprite:'camper',x:9,y:5,dir:'left',if:HOLD_PEOPLE,trainer:{name:'ORIN, WHO KNEW IT',sight:6,bg:'ship',money:420,team:[['firefly',27],['radiocockroach',27]],before:"I KNEW IT! The *hat!* You're one of *THEM!* BATTLE ME, SPACEMAN!",won:'I lost to a *spaceman*. This is the best day of my life.',after:"They offered to take me home. *Home?* I've got a *shelf* here."}},
    {id:'ch06_brisk',sprite:'business',x:12,y:12,dir:'left',if:HOLD_PEOPLE,talk:briskAfter,trainer:{name:'MR. BRISK, ON HOLD',sight:9,bg:'ship',money:520,get before(){return flag('ch06_line')?"They *answered* the phone. Now I've got nothing to wait *for!* *Bugs out.*":this.before1;},team:[['silverfish',27],['housefly',26],['cyberant',27]],before1:"Shh. I'm on *hold*. Eleven years, and now you made me lose my *place!* *Bugs out.*",get won(){return flag('ch06_line')?'Well. That passed the time.':'Fine. *Fine.* From the top, then. Dum, dum, de dum.';}}},
    {id:'ch06_noll',sprite:'fisher',x:17,y:18,dir:'right',if:HOLD_PEOPLE,talk:nollAfter,trainer:{name:'ANGLER NOLL',sight:5,bg:'ship',money:480,team:[['diver',27],['dragonfly',28],['waterbug',28]],before:'Fourteen years on this pier. Not one *bite*. Then *you* come stomping along it.',won:"Well. That's *sort of* a bite."}},
    {id:'ch06_dot',sprite:'old1',x:33,y:5,dir:'down',if:HOLD_PEOPLE,talk:dot},
    {id:'ch06_cat',sprite:'cat',x:31,y:7,dir:'left',move:'wander',range:2,if:HOLD_PEOPLE,talk:cat},
    {id:'ch06_dj',sprite:null,bugSprite:'radiocockroach',x:34,y:15,dir:'left',if:()=>step('c6_hold','c6_fuse')&&!flag('ch06_roach'),talk:s=>fuse(s)},
    {id:'nav',sprite:'alien_nav',x:26,y:16,dir:'down',move:'look',if:()=>step('c6_hold','c6_fuse','c6_beam'),talk:navLost},
    {id:'eng',sprite:'alien_eng',x:10,y:15,dir:'up',if:()=>after('c6_hold')&&!step('c6_trio','c6_form')&&!waiting(),talk:engTalk},
    // on the way out
    {id:'ch06_dot',sprite:'old1',x:7,y:13,dir:'down',if:LEAVING('dot'),talk:s=>offYouGo(s,'dot')},{id:'ch06_orin',sprite:'camper',x:12,y:13,dir:'down',if:LEAVING('orin'),talk:s=>offYouGo(s,'orin')},{id:'ch06_brisk',sprite:'business',x:13,y:16,dir:'left',if:LEAVING('brisk'),talk:s=>offYouGo(s,'brisk')},{id:'ch06_noll',sprite:'fisher',x:6,y:15,dir:'right',if:LEAVING('noll'),talk:s=>offYouGo(s,'noll')},{id:'ch06_cow',sprite:'ch06_cow',x:3,y:16,dir:'right',noturn:true,if:LEAVING('cow'),talk:s=>offYouGo(s,'cow')},{id:'ch06_cat',sprite:'cat',x:14,y:15,dir:'left',if:LEAVING('cat'),talk:s=>offYouGo(s,'cat')},
  ],
  wild:{n:6,terrain:'tall',if:HOLD_PEOPLE,list:[['radiocockroach',25,27,6],['cyberant',26,27,4],['fruitfly',25,27,6],['millipede',25,27,7],['dragonfly',26,27,5],['velvetworm',26,27,3]]},
  onLoad(){idle();if(flag('c6_done')&&step('c7')&&MAPS.wreckage)Script.run(s=>s.warp('wreckage','start','down','none'));},
  async onEnter(s){idle();if(!flag('ch06_door')&&after('c6_hold'))await holdDoor(s);},
  onStep(x,y){belt(x,y);},
  update(){for(const e of World.ents)if(e.def&&e.def.bugSprite)e.bugSprite=e.def.bugSprite;if(step('c6_home')&&World.t%64===0)Fx.shake(3,16);},
  drawOver(g,cx,cy,t){const b=CH.beam;if(b>.01){X.save();X.globalCompositeOperation='lighter';for(let y=170;y<420;y+=2){const u=(y-170)/250,w=78-u*6;X.fillStyle=`rgba(70,190,150,${b*(.12+.2*u+((y+t*3)%26<4?.14:0))})`;X.fillRect(168-w,y,w*2,2);}X.restore();}},
});

// ═════════════ SCENES ═════════════
const off={pic:null};
// ── one: the oldest question ──
async function arrive(s){
  setFlag('noTravel');s.companion(null);s.rest('ship',16,14,'up');s.place('player',16,14,'up');
  await s.fadeOut(0);s.bars(true);s.music('memory');await s.wait(20);
  await s.chapter(6,'SORRY WE MISSED YOU','ACT TWO - THE DELIVERY');
  await s.fadeIn(50);
  await s.all(s.walk('cmd','d1',{speed:20}),s.walk('nav','r1',{speed:20}),s.walk('eng','l1',{speed:20}));
  await s.say('ch06_dark1','*Wake*, child of the green world. For *419 million years* we have waited to ask you this.');
  s.music(null);await s.wait(50);
  await s.say('ch06_dark1','...Is this a good time?');
  await s.wait(20);
  setFlag('ch06_clip');World.refresh();Sfx('slam');s.shake(3,10);s.flash('#a0f8ff',6);
  await s.wait(30);await s.emote('nav','!',24);
  await s.say('ch06_dark1','That is a sacred tablet.');
  await s.say('ch06_dark3',"It's a clipboard.");
  await s.walk('player','u1');
  await s.read('*1.* Say hello. *2.* Ask if this is a good time. *3.* Do *NOT* say how late it is.',off);
  await s.emote('cmd','sweat',40);Sfx('slam');
  setFlag('ch06_lights');s.bars(false);s.flash('#ffffff',14);Sfx('open');World.refresh();s.mapMusic();await s.wait(20);
  await s.say('cmd',"*Hello!* I'm *CMD*. We have a parcel for *Earth*. It's a *tiny* bit late.");
  await s.say('eng',"*ENG.* Don't touch the blue thing.");
  await s.say('cmd',"There's a *presentation!* On the *bridge!* That's the big door, *north*.");
  setFlag('ch06_clip',0);World.refresh();
  await s.all(s.walk('cmd',[17,4],{speed:7}).then(()=>s.hide('cmd')),s.walk('eng',[16,4],{speed:7}).then(()=>s.hide('eng')),(async()=>{await s.walk('nav','l5',{speed:8});await s.emote('nav','?',24);await s.walk('nav',[16,4],{speed:5});s.hide('nav');})());Sfx('door');
  setFlag('ch06_in');await s.quest('c6_bridge');
}

// ── two: the presentation ──
async function bridgeIn(s){
  s.face('cmd','right');s.face('nav','right');s.face('eng','left');
  await s.say('cmd',"Sit *anywhere!* ...Not *there*. We don't talk about *DOC*. Take the *stool*.");for(const id of['cmd','nav','eng'])s.face(id,'down');
  await s.quest('c6_seat');
}
async function docChair(s){
  await s.read('*DOC.* The dust is ten years thick. There is a ring on the arm, the size of a *coffee mug*.');
}
async function slides(s){
  if(!step('c6_seat')){await s.read('A very good stool.');return;}
  await s.walk('player',[11,12]);s.face('player','up');Sfx('hop');s.place('player',11,11,'up');World.player.z=14;CH.sit=true;await s.wait(20);
  await s.fadeOut(16);UI.toasts.length=0;const done6=Scenes.push('ch06_slides',{}),sl=Scenes.top,go=async n=>{await sl.click();await s.wait(4);sl.go(n);await s.wait(20);};
  s.music('shop');await s.fadeIn(16);
  await s.say('cmd',"Good morning, *Earth!* You're closest. *You* push the button.");
  await go(1);
  await s.say('cmd','We had *one* parcel. And we were *early*.');
  await go(2);
  await s.say('eng','It was for a planet called *Urth*. He read it out *loud*.');
  await s.say('nav','It *SOUNDS* THE SAME!');
  await go(3);
  await s.say('cmd','We asked a *millipede* to sign for it. It had *all* those hands.');
  await go(4);
  await s.say('eng','It was *one spore*. It had to stay *dry*. It rained for two million years.');
  await s.say('cmd','So it *grew*. Under everything. The forests, the bugs, *you*. That was us.');
  await go(5);
  await s.say('cmd','We still need a *signature*, from whoever is *in charge*. We asked *everybody*.');
  await go(6);
  await s.say('eng','So we leave a *note*. In a *field*. You people sell *T-shirts* of it.');
  await go(7);
  await s.wait(50);
  await s.say('eng',"NAV. That's *Mars*.");
  await go(8);
  await s.say('cmd','Every human said *"Me!"* Then we *counted*. It has to be the *KING OF THE BUGS*.');
  s.music(null);await go(9);
  await s.wait(50);
  Sfx('slam');await s.fadeOut(3);Scenes.pop();await done6;s.mapMusic();await s.wait(20);await s.fadeIn(20);
  await s.say('cmd',"That last one isn't for *customers*.");
  await Scenes.push('ch06_cert',{n:0});CH.sit=false;Sfx('hop');s.place('player',11,12,'up');await s.wait(10);
  await s.say('cmd','Until we find him, *you* speak for *Earth*. You just need *three stamps*.');
  await s.say('cmd',"The first is at *Customer Service*. Out the door, *west*. Ask for *NAV*.");
  await s.say('nav',"But I'm right *here*.");
  s.face('cmd','left');await s.emote('cmd','...',30);await s.emote('nav','!',24);
  await s.walk('nav',[11,13],{speed:7});await s.walk('nav','d2',{speed:7});Sfx('door');s.hide('nav');
  await s.quest('c6_desk');
}
async function cmdIdle(s){
  await s.say('cmd',step('c6_seat')?'The *stool!* Right here, in the middle.':step('c6_home')?'The *passengers!* In the *hold!* Out the door, then *east!* Go! *Hello! Goodbye!*':waiting()?'Is that the *PHONE?* You have the *hat!* Get the *PHONE!*':step('c6_shift')?"We can't start without *NAV*. He's at the *front desk*, out the door and *west*.":step('c6_form')?"The form is on the *big screen*, right behind me. Nobody has ever reached the end.":step('c6_desk')?'*Customer Service!* Out the door, and *west*. Ask for *NAV*. He is also our *driver*.':"ENG has your next stamp. He's down in the *hold*, through the *east* door.");
}

// ── stamp one: you exist ──
async function desk(s){
  const b=await s.choose('nav','*Customer Service!* For a stamp, you have to *exist*. Any *complaints?*',['I was abducted','My parcel is late']);Sfx('paper');
  await s.say('nav',b===0?'"Was... *picked up*... by... *mistake*."':'"*Slight*... delay."');
  await s.say('nav','The last mistake was ten years ago. That was when we...');await s.wait(20);await s.say('eng','*NAV.*',off);await s.say('nav','...when we *nothing!*');
  await Scenes.push('ch06_cert',{n:1});setFlag('ch06_s1');
  await s.say('nav',"*ENG* has the next one, in the *hold*. *East* door. Take a hat. I'll be on the *bridge!*");
  await s.gear('hat','alien',true,{text:'You got the *COURIER CAP*! You run faster in it.'});
  Sfx('open');World.refresh();
  await s.walk('nav',[14,9],{speed:6});await s.walk('nav',[24,9],{speed:6});Sfx('door');s.hide('nav');await s.wait(16);await s.emote('player','?',30);
  await s.quest('c6_hold');
}

// ── the blue thing ──
async function blueThing(s){
  const n=flag('ch06_blue')||0;
  if(step('c6_home')){await s.read('*This is really not the moment.*');return;}
  if(n>=3){await s.read('It is *very* blue. You put your hands in your pockets.');return;}
  if(await s.choose(null,'It is very blue, and it says *DO NOT TOUCH*.',['Touch it',"Don't touch it"],{cancel:1})){if(!flag('ch06_good')){setFlag('ch06_good');await s.wait(20);await s.say('eng','*Good.*',off);}return;}
  setFlag('ch06_blue',n+1);
  if(n===0){await s.emote('player','!');await s.say('eng','*NO.*',off);await s.read('He is in another *room*.');}
  if(n===1){Sfx('alarm');s.shake(3,14);await s.say('eng',"I don't know what it does. *Nobody* does. It was here when we *got* the ship.",off);}
  if(n===2){await s.say('eng','If I give you something, will you go touch *that* instead?',off);await s.give('thornoil',2);}
}

// ── the phone ──
/** The cow has been seen to, and line one is ringing. */
const waiting=()=>step('c6_shift')&&flag('ch06_cow')&&!flag('ch06_line');
async function phone(s){
  if(waiting())return lineOne(s);
  await s.read(flag('ch06_line')?'*CALLS WAITING: 0.* The zero is on upside down. It has never needed one before.':'One light is blinking. *LINE 1. WAITING: 11 YEARS.*');
}
async function briskAfter(s){
  await s.say('ch06_brisk',flag('ch06_line')?"I'm not on hold anymore. I just like the *tune*.":"If somebody *upstairs* would only pick up the *phone*...");
}

// ── selling machine, sitting down, and other small pleasures ──
async function vending(s){
  if(!flag('ch06_vend')){setFlag('ch06_vend');await s.say('VENDING MACHINE','OH. A CUSTOMER. HELLO. HELLO. I HAVE *EVERYTHING*. PLEASE STAY.',off);}
  await s.shop(['honey','nectar','jelly','leafwrap','picnic','silknet','honeynet','thornoil','waxcoat','coffee'],{title:'VENDING MACHINE',keeper:null});
}
async function viewBench(s){
  s.bars(true);await s.pan(16,24,40);await s.wait(30);
  await s.read(flag('ch06_view')?pick(['It is raining somewhere. From up here you can see where it *stops*.','A very small light blinks near the Hollow. It might be a window.','Everybody you know is down there. So is everybody else.']):'You cover *Mosswick* with one finger. Then you take the finger away again, quickly.',off);setFlag('ch06_view');
  await s.camBack(30);s.bars(false);
}

// ── the hold ──
async function holdDoor(s){
  await s.wait(10);Sfx('open');await s.say('ch06_ship','*WELCOME ABOARD, YOUR MAJESTY.*',off);
  setFlag('ch06_door');s.face('player','up');await s.emote('player','?');s.face('player','down');
  await s.say('eng','Ignore the door. It said that to a *sandwich* once.',off);
}
/** Everybody shakes the parcel. */
async function shakeIt(s){
  const n=flag('ch06_shook')||0;if(n>=3){await s.read('Shelf 5. One empty box. It *sighs* when you pick it up.');return;}
  if(await s.choose(null,['Shelf 5. *DO NOT SHAKE.*','Shake it again?','It has gone very quiet in there.'][n],['Shake it','Leave it'],{cancel:1}))return;
  for(let i=0;i<4;i++){Sfx('tick');World.player.vz=.9;await s.wait(9);}await s.wait(24);
  if(n===0)await s.read('Somebody inside says *"Do you MIND?"*');
  if(n===1){Sfx('thud');s.shake(6,34);for(let i=0;i<4;i++){World.player.vz=1.1;await s.wait(10);}await s.read('It shook you *back*.');}
  if(n===2){Sfx('open');await s.wait(20);await s.read('A very small hand comes out, with some *coins*. *"For the mailman. Finally."*');await s.money(419);}
  setFlag('ch06_shook',n+1);
}
let riding=false;
const BELTS=[{y:11,x0:9,x1:20,d:'right',to:19},{y:32,x0:19,x1:36,d:'left',to:19}];
function belt(x,y){ // the belts take you to the far end, whether or not you were going there
  const b=BELTS.find(b=>b.y===y&&x>=b.x0&&x<=b.x1);if(!b||riding||Script.running||step('c6_home')||x===b.to)return;
  const p=World.player;if(p.dir===OPP[b.d]&&Input.held(p.dir))return;riding=true;
  Script.run(async s=>{try{const dx=b.d==='right'?1:-1;for(let n=0;n<30&&p.x!==b.to&&p.y===y;n++){if(!World.free(p.x+dx,y,p,b.d))break;World.tryStep(p,b.d,5,true);await s.wait(5);}s.face('player',b.y===32?'up':'down');}finally{riding=false;}});
}
/** Mail, going around. */
function beltPost(t){const c=World.cam;for(const b of BELTS){const w=(b.x1-b.x0+1)*16,x0=b.x0*16,y=b.y*16;if(y<c.y-30||y>c.y+VH+20)continue;for(let i=0;i<Math.floor(w/52);i++){const u=((i*52+t*.55)%w+w)%w,x=b.d==='right'?x0+u:x0+w-u;if(x<c.x-20||x>c.x+VW+20)continue;const k=Math.min(1,u/10,(w-u)/10),im=parcelArt((i*2+b.y)%3);X.save();X.beginPath();X.rect(x0-1,y-20,w+2,40);X.clip();X.drawImage(im,Math.round(x-12),Math.round(y-12+(1-k)*3));X.restore();}}}
/** Painted on the floor by somebody with a stencil and strong opinions. */
function floorPaint(){const im=art('stencil',150,90,p=>{const c='#e0b84c';txt(p,'HOLD',4,4,c,BOLD,0,2);txt(p,'1 OF 1',4,24,c,TINY,0,1);p.poly([[112,10],[126,10],[126,30],[134,30],[119,46],[104,30],[112,30]],c);txt(p,'THIS WAY UP',119,50,c);p.each((x,y)=>hash2(x,y)<.16?null:undefined);});X.globalAlpha=.5;X.drawImage(im,22,170);X.fillStyle='#e0b84c';for(let y=36;y<218;y+=12){X.fillRect(52,y,2,7);X.fillRect(90,y,2,7);}X.globalAlpha=1;}
async function navLost(s){
  if(!flag('ch06_nav')){setFlag('ch06_nav');await s.say('nav',"Is this the *bridge?* It's got more *trees* than I remember.");await s.give('honeynet',2,{text:'You got 2 *HONEY NETS*! They were holding his map together.'});return;}
  await s.say('nav',lost()+(step('c6_fuse')?" Your *fuse* is *east*, by the crate that says *ONE FERN*.":" ENG is *west*, by the hole in the floor."));
}
const FUSE_AT="There's a spare *east* of here, by the crate that says *ONE FERN*.",BUNK="CMD has the last stamp. He's sulking in his *bunk*. Up on deck, the *west* door.";
async function engTalk(s){
  if(step('c6_hold'))return hold1(s);if(step('c6_beam'))return beam(s);if(step('c6_home'))return lastOut(s);
  await s.say('eng',step('c6_fuse')?FUSE_AT+' Space bugs hate *wind*, and *mold*.':step('c6_pencil')?"*DOC's* desk? It's at the *east* end of the bunks. Watch out for the *mugs*.":step('c6_note')?"You got the *pencil?* CMD's in his bunk. *West* end. Write something *nice*.":step('c6_shift')?"The interview? Get *NAV* first. He's at the *front desk*, up on deck.":BUNK);
}
async function hold1(s){
  await s.say('eng',"Nice hat. Hold this. ...You're holding it wrong.");
  await s.say('eng','Picking you up, we dropped three parcels. Then the beam blew a *fuse*.');
  s.face('eng','right');await s.say('eng',FUSE_AT);
  await s.quest('c6_fuse');
}
async function fuse(s){
  if(!step('c6_fuse')){await s.read('Something down there is glowing, and *humming a tune*.');return;}
  if(!flag('ch06_roach')){
    s.music(null);await s.read('The fuse is warm. Somebody is *hugging* it.');await s.emote('player','!',30);s.shake(3,16);
    await s.wild('radiocockroach',29,{must:true,noRun:true,boss:true,bg:'ship',music:'boss'});setFlag('ch06_roach');World.refresh();
    await s.say('RADIO','*...and coming up next: the* weather.',off);}
  setFlag('ch06_fuse');World.refresh();await s.show('gift_fuse','You got the *FUSE*! It is only slightly chewed.');
  await s.quest('c6_beam');
}
async function rigTalk(s){
  if(after('c6_cmd')&&HOLD_PEOPLE()){if(await s.yes('eng','Another turn? There\'s nothing left to pick up. You\'d just be *playing*.')){const r=await s.mini('ch06_crane',{});if(r&&r.win)await s.say('eng','I put them all back while you were enjoying yourself.');}}
  else await s.read('A stick, a screen, a big red button. *Everything* is a claw machine.');
}
async function setBeam(s,to,n=30){const a=CH.beam;if(Test.fast){CH.beam=to;return;}for(let i=1;i<=n;i++){CH.beam=lerp(a,to,i/n);await s.wait(1);}CH.beam=to;}
async function beam(s){
  if(!flag('ch06_crane')){
    Sfx('slam');s.flash('#80ffd8',8);World.refresh();await setBeam(s,1,20);await setBeam(s,.35,20);
    await s.say('eng',"It works. Pull up my three parcels. *Everything* is a claw machine.");
    const r=await s.mini('ch06_crane',{must:true});setFlag('ch06_crane');
    if(r.skipped)await s.say('eng',"He's signing *autographs*. I just walked over and got them.");
    else if(r.pulls===3){await s.say('eng',"Three pulls. I don't like how good you are at this.");await s.give('growjelly',1);}}
  if(!flag('ch06_mimic')){
    await s.say('eng','One. Two. Three. ...*Four*.');
    s.spawn({id:'ch06_four',bugSprite:'mimic',x:12,y:16,dir:'left',solid:false});await s.wait(20);await s.jump('ch06_four');await s.jump('ch06_four');
    await s.wild('mimic',29,{must:true,noRun:true,nocatch:true,bg:'ship',music:'battle'});setFlag('ch06_mimic');s.despawn('ch06_four');World.burst(12*16+8,16*16,'spark',14);
    await s.say('eng',"A *parcel mimic*, from the *Returns* department. What's it doing here *already?*");}
  if(!flag('ch06_sal'))await salUp(s);
  await Scenes.push('ch06_cert',{n:2});setFlag('ch06_s2');
  await s.say('eng',BUNK);
  await s.quest('c6_cmd');
}
// the first king they have caught in four hundred million years
async function salUp(s){
  Sfx('alarm');await s.emote('eng','!',30);await s.say('eng','Something big on the beam. The scanner says... *KING*.');
  s.music('boss');await s.pan(10,20,20);await setBeam(s,1,30);
  s.spawn({id:'sal',sprite:'sal',x:10,y:23,dir:'down',solid:false,light:{r:40,c:'#fff0d0'}});World.burst(168,370,'spark',24);Sfx('spot');
  s.spawn({id:'cmd6',sprite:'alien_cmd',x:4,y:12,dir:'down'});await s.walk('cmd6',[5,18],{speed:4});s.face('cmd6','right');
  await s.say('cmd','*A KING?* A *real* one? Nobody breathe. Where\'s my *PEN?*');
  s.music(null);await s.say('sal','*Hellooo?* I was taking a nap. Is this the *nap?*');
  await s.emote('cmd6','...',30);await s.say('cmd','...Hello, *Sal*. Go on, then. Sign it.');
  Sfx('paper');await s.wait(20);await s.say('ch06_ship','SIGNATURE CHECKED. KING OF: *ONE (1) POND*. *STILL*.',off);Sfx('deny');s.shake(3,10);
  s.face('cmd6','left');await s.walk('cmd6',[5,12],{speed:12});s.despawn('cmd6');
  await s.say('eng','Which pond?');await s.say('sal','The *wet* one.');
  Sfx('drop');s.jump('sal');await s.wait(8);s.despawn('sal');await setBeam(s,.35,20);await s.wait(30);Sfx('splash');await s.wait(20);
  setFlag('ch06_sal');await s.camBack(20);s.mapMusic();
}

// ── lost property ──
async function dot(s){
  if(!flag('ch06_case')){await s.say('ch06_dot',flag('ch06_dot')?"A *red* suitcase, dear. By the *belt*, way down at the *south* end. My moth is in it.":"Best cruise ever, dear. Nineteen years! But my *red suitcase* never came. Is it by the *belt*, at the *south* end?");setFlag('ch06_dot');World.refresh();return;}
  if(!flag('ch06_dotdone')){await s.say('ch06_dot','My good sweater! My bingo pens! My *MOTH!*');await s.give('growjelly',1);setFlag('ch06_dotdone');}
  if(!flag('beat_ch06_dot')){if(await s.yes('ch06_dot',"She hasn't had a battle in nineteen years. Loser does the *dishes?*")){await s.battle({name:'MAVIS, ON A CRUISE',sprite:'old1',who:'ch06_dot',team:[['clothesmoth',28],['luna',29],['atlas',30]],bg:'ship',money:700,lose:'Well! I\'ll need the *big* rubber gloves.'});setFlag('beat_ch06_dot');await s.give('jelly',2);}return;}
  await s.say('ch06_dot',pick(["The view's changed again. It's *stars* now. It was stars yesterday.",'I keep winning at bingo. I\'m the only one *playing*.']));
}
async function suitcase(s){setFlag('ch06_case');World.refresh();await s.show('gift_suitcase','You got *MAVIS\'S SUITCASE*! Something inside it is flapping, very politely.');}
async function cat(s){
  const n=(flag('ch06_cat')||0)+1;setFlag('ch06_cat',n);s.burst('ch06_cat','heart',4);
  if(n===1)await s.read('The tag says *EGYPT, 1 OF 1*. It has refused to be delivered for four thousand years.');
  else if(n===2)await s.read('It lets you pet it exactly *once*.');
  else if(n===3)await s.give('shinyrock',1,{text:'The cat dropped a *SHINY ROCK* on your foot! You are *staff* now.'});
  else await s.say('ch06_cat',pick(['...','Mrrp.','...*No.*']));
}
async function nollAfter(s){
  if(flag('ch06_comet')){await s.say('ch06_noll',"Fourteen years. And *you* do it in one try. I'm not mad. I'm just *quiet*.");return;}
  if(!await s.yes('ch06_noll','Want to try the rod? I\'ll watch your bag.'))return;
  Sfx('drop');await s.wait(40);await s.emote('player','!');s.shake(2,10);
  const r=await s.wild('cometfly',28,{bg:'ship'});if(r==='caught'){setFlag('ch06_comet');await s.say('ch06_noll','...It *glows*. Fourteen years, and it *glows*.');}else await s.say('ch06_noll','Got away. They *do*. Try again. I always do.');
}

// ── quarters ──
async function docDesk(s){
  const want=step('c6_pencil');
  if(!flag('ch06_drawer')){
    await s.read('*DOC\'s* desk. Something is *eating* his crossword.');
    await s.wild('silverfish',28,{must:true,noRun:true,bg:'ship'});
    for(let c=0;c!==1;){c=await s.choose(null,'The last clue. Four letters. *"Falls from the sky, for free."*',['COWS','RAIN','BIRD']);
      if(c===0)await s.read('Somebody has tried *COWS*. The pen went right *through*.');if(c===2)await s.read('Somebody has tried *BIRD*. They erased it, and wrote *sorry* in the margin.');}
    Sfx('open');setFlag('ch06_drawer');await s.read('A drawer pops open. *TO DO: Give back pencil. Feel rain. Meet one of the small gray ones that roll up.*');
    await s.give('growjelly',1,{quiet:true});await s.give('coffee',2,{quiet:want,text:'You got 2 *COFFEES* and a *GROW JELLY*!',desc:false});
    if(want){await s.show('gift_pencil',"You got *DOC'S PENCIL*, 2 *COFFEES* and a *GROW JELLY*!");await s.quest('c6_note');}
    return;
  }else if(!want){await s.read('Four mugs, one crossword, one drawer. *RAIN* fits perfectly.');return;}
  if(!want)return;
  await s.show('gift_pencil',"You got *DOC'S PENCIL*!");
  await s.quest('c6_note');
}
async function slab(s){
  await s.read('An early slip, on a slab of stone. *SORRY WE MISSED YOU.* You were: *A FISH, THINKING ABOUT IT*.');
  if(!flag('ch06_slip')){setFlag('ch06_slip');await s.give('slip',1,{desc:false});}
}
// stamp three: somebody finally leaves a review
const PENCIL="Nobody ever leaves a *review*. DOC took our pencil. It's in his desk, at the *east* end.";
async function cmdBunk(s){
  if(step('c6_pencil')){await s.say('cmd',PENCIL);return;}
  if(step('c6_note'))return review(s);
  await s.say('cmd',"I'm fine. I'm only checking the *wall*.");
  Sfx('select');await s.say('ch06_ship','*BEEP. 419 MILLION* MESSAGES. *"Hi! Just checking on that parcel!"*',off);
  s.quiet(.85);s.music('quiet');await s.wait(36);await s.say('ch06_returns','This is *Returns*. We have *stopped* checking.',off);
  Sfx('deny');s.quiet(0);s.music(null);await s.emote('cmd','sweat',40);s.mapMusic();s.face('cmd','player');
  await s.say('cmd','You knock. They open. You say *hello*. I\'ve practiced since there were *fish*.');
  await s.say('cmd',PENCIL);
  await s.quest('c6_pencil');
}
async function review(s){
  s.face('cmd','player');Sfx('paper');const R=['A very nice hello.','Very good slides.','Worth the wait.'],c=await s.choose(null,'Page 1 of the *REVIEWS*. It is empty. What do you write?',R.map(r=>'"'+r+'"'));setFlag('c6_review',R[c]);
  Sfx('type');s.face('cmd','down');await s.wait(30);await s.emote('cmd','heart',30);
  await s.say('cmd',"I'm having this *framed*. And then I'm having the *frame* framed.");
  await Scenes.push('ch06_cert',{n:3});setFlag('ch06_s3');s.burst('cmd','heart',8);
  await s.say('cmd',"*Three* stamps! Now for your *interview!* Go get *NAV*, at the *front desk!*");
  await s.walk('cmd',[14,16],{speed:4});s.hide('cmd');Sfx('door');
  await s.quest('c6_shift');
}

// ── two minutes behind the desk ──
async function shift(s){
  await s.say('nav',"The *interview!* But who will watch the *desk?* ...*You've* got a hat!");
  await s.walk('nav',[16,4],{speed:5});Sfx('door');s.hide('nav');
  await s.walk('player',[11,5],{speed:8});s.face('player','down');await s.emote('player','...',40);
  // nobody has ever come up of their own accord
  s.music(null);await s.pan(14,10,24);Sfx('beam');s.flash('#80ffd8',8);World.burst(264,230,'spark',26,{c:'#a0ffe0'});s.spawn({id:'ch06_cow',sprite:'ch06_cow',x:16,y:14,dir:'left',solid:false});
  await s.wait(20);s.face('ch06_cow','right');await s.wait(24);s.face('ch06_cow','left');
  await s.walk('ch06_cow','u6',{speed:9});await s.walk('ch06_cow','l5',{speed:9});await s.walk('ch06_cow','u1',{speed:9});await s.camBack(16);
  Sfx('thud');await s.wait(40);Sfx('thud');await s.wait(20);
  const a=await s.choose('eng','Was that the *bell?* Who is it?',["It's a customer","It's a cow"],off);
  if(a===0)await s.say('cmd','A *CUSTOMER?* Do the form! *DO THE FORM!*',off);else await s.say('eng','A cow came up *once*. It was *once*. ...Do the form.',off);
  Sfx('paper');await s.read('*QUESTION ONE.* How many times has this happened to you?');
  const w=World.ent('ch06_cow');for(let i=0;i<9;i++){if(w)w.vz=1;Sfx('click');await s.wait(i<6?11:i<8?20:30);}
  await s.say('eng','*NINE?*',off);
  for(let i=0;i<3;i++){Sfx('chomp');if(w)w.vz=.8;await s.wait(14);}
  await s.read('She has eaten question two. There is nothing left to *stamp*.');await s.emote('player','bulb',30);
  Sfx('stamp');s.shake(5,12);setFlag('ch06_cow');s.despawn('ch06_cow');World.refresh();await s.wait(30);
  await s.give('leafwrap',3,{text:'You stamped the *cow*. She left a *tip*: 3 *LEAF WRAPS*!',desc:false});
  Sfx('phone');await s.emote('player','!',30);s.mapMusic();
  if(Opts.help)UI.toast('The phone is ringing',{life:200,color:'#3a4a80'});
}
// line one
async function lineOne(s){
  s.music(null);const bye=(async()=>{await s.walk('ch06_cow','d1',{speed:8});await s.walk('ch06_cow','r5',{speed:8});await s.walk('ch06_cow','d12',{speed:8});})();
  const c=await s.choose(null,'*LINE 1. WAITING: 11 YEARS.*',['"Customer Service, hello!"','"Moo."']);
  await s.say('ch06_brisk',(c?'*Moo?* I... sorry, I':'*Hello!* Yes! I... I')+' forgot what I was calling about. Could you put the *music* back on?',off);
  Sfx('select');s.music('shop');setFlag('ch06_line');await bye;Sfx('thud');s.shake(3,8);s.jump('player',1.4);
  await s.gear('jacket','courier',false,{text:'A *COURIER JACKET* fell out of the mail tube! *THANK YOU FOR HOLDING.*'});
  await s.say('eng','Interview. The *bridge*. Big door, *north*. ...Is that the *hold* music?',off);
  s.mapMusic();await s.quest('c6_trio');World.refresh();
}
async function cowTalk(s){
  const n=(flag('ch06_cows')||0)+1;setFlag('ch06_cows',n);
  if(n===1)await s.read('She is still wearing your *stamp*. It looks good on her.');else await s.say('ch06_cow',pick(['Moo.','...','Moo?']));
}

// ── the interview ──
async function interview(s){
  setFlag('ch06_told');
  await s.say('cmd','Your *interview!* Part one: *beat up the crew*. I didn\'t write it.');await s.say('eng','*I* wrote it.');
  await s.battle({name:'CMD, NAV AND ENG',sprite:'alien_cmd',who:'cmd',team:[['fruitfly',28],['cometfly',29],['cyberant',29],['radiocockroach',29],['tardigrade',30]],bg:'ship',music:'champion',boss:true,money:1500,lose:'That is... a *very* satisfactory answer.',
    events:[{when:'start',once:true,do:async ui=>{await ui.say('nav','Me first! Which way is *forward?*');}},
      {when:'hp',index:4,below:.5,once:true,do:async ui=>{ui.music('shop');await ui.say('cmd','*Your battle is important to us.* Please hold.');await ui.wait(50);await ui.heal('foe',.2);ui.music('champion');}}]});
  await s.say('cmd','You speak for *Earth!* And here\'s your *free gift!* It\'s... oh. It\'s *awake*.');
  await bean(s);
  s.heal();await s.say('eng',"If it *hatches*, it was like that when we *gave* it to you.");
  await s.say('cmd',"Now there's only the *customs form!* On the *big screen*, behind me!");
  await s.quest('c6_form');
}
/** One hop of the bean, in tiles; z is how high up it lands. */
async function hop(s,x,y,z=0,h=34,n=28){const b=CH.bean;Object.assign(b,{x0:b.x,y0:b.y,z0:b.z,x1:x*16+8,y1:y*16+14,z1:z,h,n,k:0,go:true});Sfx('hop');await s.wait(n+2);b.go=false;b.x=b.x1;b.y=b.y1;b.z=z;b.r=0;Sfx('land');}
async function bean(s){
  CH.bean={x:11*16+8,y:8*16+16,z:14,r:0};Sfx('pop');
  await hop(s,12,6,20,46);Sfx('alarm');s.shake(2,10);s.flash('#ff8060',8);
  await hop(s,15,8,24,50);await s.emote('eng','...',40);
  s.music(null);await hop(s,13,9,12,40,40);World.burst(13*16+8,9*16,'dust',12,{c:'#d8d0c0'});
  s.face('cmd','right');s.face('eng','left');s.face('nav','right');await s.wait(30);
  await s.say('nav',"It's in *DOC's* chair.");
  const p=World.player;await hop(s,p.x,p.y,8,60,44);CH.bean=null;s.mapMusic();
  await s.give('igbean',1,{text:'The *INTERGALACTIC JUMPING BEAN* jumped into your bag!',desc:false});
}

// ── the form nobody has ever finished ──
async function consoleTalk(s){
  if(step('c6_home')){await s.read('*DELIVERY IN PROGRESS. PLEASE STAND BACK.*');return;}
  if(!step('c6_form')){await s.read('A little dot for the ship, a big dot for Earth, and a clock that says *LATE: 419M*.');return;}
  if((!flag('ch06_dotdone')||!flag('ch06_comet'))&&!flag('ch06_sure')){const c=await s.choose('cmd','After this form, everybody in the *hold* goes home. Anyone you still want to *see?*',['In a minute','Give me the pen'],{cancel:0});if(!c)return;}
  setFlag('ch06_sure');
  await s.mini('sudoku',{must:true});
  s.music(null);await s.wait(20);await s.say('ch06_ship','FORM ACCEPTED. ...*REALLY?*',off);
  await s.fadeOut(12);Fx.cover=0;await Scenes.push('ch06_process',{});
  setFlag('ch06_form');World.refresh();s.mapMusic();
  for(const id of['cmd','nav','eng'])s.jump(id);await s.wait(16);for(const id of['cmd','nav','eng'])s.jump(id);
  await s.say('ch06_ship','DELIVERING TO: *THE DOORSTEP*.',off);
  for(const id of['cmd','nav','eng'])s.face(id,'up');s.music(null);await s.pan(11,4,20);await s.wait(20);
  await s.say('eng','That doorstep is getting *bigger*.');
  s.shake(5,40);Sfx('alarm');await s.quest('c6_home');World.refresh();s.mapMusic();await s.camBack(16);
  for(const id of['cmd','nav'])s.face(id,'down');
  await s.say('cmd','NAV! Do we know how to *land?*');await s.say('nav',"We've never *ARRIVED* anywhere!");
  await s.say('eng',"The *passengers!* Hat! You're *staff!* Get them *off!* In the *hold!* *East* door!");
  await s.walk('eng',[12,13],{speed:3});await s.walk('eng','d3',{speed:3});Sfx('door');setFlag('ch06_run');World.refresh();
}

// ── everybody off: you walk up to them, and off they go ──
const GOING=['cow','dot','brisk','orin','noll','cat'],stay=()=>GOING.find(k=>!flag('ch06_out_'+k)),gone=()=>GOING.filter(k=>flag('ch06_out_'+k)).length;
const OUT={
  cow:async s=>{await s.say('ch06_cow','Moo.');},
  dot:async s=>{await s.say('ch06_dot',"Thank you, dear. I'll give it *five stars*. The food was *awful*.");},
  brisk:async s=>{await s.say('ch06_brisk',"*Hello?* Yes! I'm still here! I remember! It was about my...");},
  orin:async s=>{await s.say('ch06_orin',"No! I LIVE here! I've got a *SHELF!*");await s.say('eng',"We'll *mail* you the shelf.");},
  noll:async s=>{await s.say('ch06_noll',"Fourteen years. I'm not leaving without a *bite*.");},
  cat:async s=>{await s.read("It pushes ENG's *mug* off the edge, watches it go, and *follows* it.");},
};
async function offYouGo(s,id){
  const w='ch06_'+id;await OUT[id](s);s.jump(w);Sfx('hop');await s.wait(8);s.place(w,10,23,'down');await s.wait(12);Sfx('drop');s.jump(w);await s.wait(8);setFlag('ch06_out_'+id);World.refresh();
  if(id==='noll'){await s.wait(40);await s.say('ch06_noll','*GOT ONE!*',off);}
}
async function lastOut(s){
  if(stay()){await s.say('eng',"Everybody into the *light!* One at a time. Watch the edge. It's *all* edge.");return;}
  await s.say('eng',"Now you. You can't speak for Earth from up *here*.");
  s.place('player',10,16,'down');s.jump('player');Sfx('hop');await s.wait(10);s.place('player',10,22,'down');await s.wait(30);
  Sfx('alarm');await s.say('ch06_ship','BEAM CLOSED FOR *DELIVERY*. PLEASE STAND ON SOMETHING.',off);
  await setBeam(s,0,14);await s.emote('player','!',30);s.place('player',10,16,'up');Sfx('swing');s.shake(4,16);await s.wait(16);
  await s.say('eng','Got you. Hold on to something *heavy*. ...Not *me*.');
  await falling(s);
}

// ── down ──
async function falling(s){
  await s.fadeOut(14);const end=Scenes.push('ch06_fall',{}),f=Scenes.top;s.music('finalboss');await s.fadeIn(20);await s.wait(10);
  f.to=.3;await s.say('nav',"The *wheel* came off! It's really *light!*");
  f.to=.6;await s.wait(30);await s.say('eng','HOLD ON TO SOMETHING! *NOT THE BLUE THING!*');
  f.to=.86;await s.wait(30);await s.say('nav',"Good news! I know *exactly* where we're going!");
  await s.say('cmd','*WHERE?*');s.music(null);f.to=1.05;await s.wait(50);await s.say('nav','*Down*.');
  Sfx('slam');s.shake(14,30);s.flash('#ffffff',40);f.card=1;await s.wait(20);Sfx('paper');await s.wait(30);Sfx('type');await s.wait(70);
  await s.fadeOut(40);Scenes.pop();await end;CH.beam=0;
  s.heal();setFlag('c6_done');await s.quest('c7');
  if(MAPS.wreckage)await s.warp('wreckage','start',null,'down','none');else await s.fadeIn(20);
}
})();
