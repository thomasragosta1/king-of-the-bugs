'use strict';
// ─────────────────────────────────────────────────────────────
// dragonfly.js — 'dragonfly' (chapter 9): off the roof of SWATCO on a green
// darner, down a canyon of neon and out through the clouds.
// A small software 3D view: walls are textured one screen column at a time,
// the street one row at a time, everything else is a scaled sprite. The whole
// view is painted slightly oversize so it can bank when you turn.
//
// World units: x across the street (walls at ±WALL), y up, z ahead.
// You fly DP units in front of the camera. alt(z) is the height of the lane.
// ─────────────────────────────────────────────────────────────
(()=>{
  const{PW,PH,art,glyphs}=Arcade;
  const BW=272,BH=250,buf=makeCanvas(BW,BH),bg=buf.getContext('2d');
  const WALL=72,DP=60,FAR=960,SPEED=7.4,TAU=Math.PI*2;
  const COL=[-36,-18,0,18,36],ROW=[22,41,60,79],ROOF=310,EDGE=-620;
  // Weather per section: haze the city fades into, sky from top to horizon, neon tubes.
  const SETS=[
    {haze:'#7c2a80',sky:['#0c0a28','#181044','#341862','#6a267a','#c04688','#ff8878'],neon:['#ff5ca8','#40e8ff','#ffd048']},
    {haze:'#1c6480',sky:['#050c22','#0a1a3e','#103456','#186078','#38a498','#a0ecb8'],neon:['#50ffc8','#ffb040','#58b0ff']},
    {haze:'#7c2438',sky:['#100818','#220c2a','#441438','#7c2438','#d04c40','#ffa058'],neon:['#ff4848','#ffffff','#ff9030']},
    {haze:'#34468c',sky:['#080c28','#101848','#203070','#34468c','#6888cc','#b8d4ff'],neon:['#80c0ff','#d8b0ff','#ffffff']},
  ];
  // Layout words: _n fly on n×10 · rCR ring at column 0–4, row 0–3 · mCR mosquito · L R a board filling the left / right ·
  // T B across the top / bottom · P a sign down the middle · tL tM tH a train low, middle, high · bN searchlight (N = where in its swing) · nN volley of N nets · cN cloud
  const SECTION=[
    {name:'NEON ROW',sub:'Through the lights. Around the signs.',
      lay:'_40 r22 _24 r12 _24 r02 _26 r03 _26 r13 _30 r22 _34 R r11 _34 r21 m31 _34 L r32 _30 r33 _34 T r21 _30 r20 _34 B r12 _28 m02 _30 P r31 _30 r30 _34 P r10 _40'},
    {name:'THE 11:52 EXPRESS',sub:'Under it or over it. Not into it.',
      lay:'_34 r21 _30 r20 _34 tM r20 _34 r11 _32 r02 _34 tM r13 _34 r23 m33 _34 tL r32 _30 r31 _34 R tH r10 _32 r00 _30 r11 _34 L _30 r41 m42 _34 tM r23 _34 tL r12 _32 r11 _40'},
    {name:'SWATCO WANTS A WORD',sub:'Lights bad. Nets worse. Roll!',
      lay:'_30 r12 _30 b0 _30 r32 _26 n2 _40 r21 b2 _34 r11 _30 m01 b1 b4 _36 n3 _50 r31 _30 R r12 _34 b0 b3 _30 r22 _26 n3 _44 T r21 _34 r20 m30 _34 b2 b5 _30 L r31 _30 n4 _60'},
    {name:'UP',sub:'All the way up.',
      lay:'_26 r21 _26 c0 r22 _26 r12 c1 _26 r13 _26 c2 r03 _24 r13 c3 _24 r23 _24 m33 c4 _22 r32 _22 c5 r22 _22 c6 c7 r12 _20 c8 c9 _20 c1 c2 c3 _20 c4 c5 c6 _40'},
  ];

  // ── the course ────────────────────────────────────────────
  const COURSE=(()=>{let z=160;const it=[],from=[];
    SECTION.forEach((s,i)=>{from.push(z);for(const w of s.lay.split(' ')){const a=+w[1],q=+w[2],add=(k,o)=>it.push(Object.assign({k,z,s:i},o));
      if(w[0]==='_')z+=parseInt(w.slice(1))*10;
      else if(w[0]==='r')add('ring',{x:COL[a],y:ROW[q]});else if(w[0]==='m')add('mos',{x:COL[a],y:ROW[q]});
      else if(w==='L')add('sign',{x0:-WALL,x1:-1,y0:8,y1:94,art:it.length%3});else if(w==='R')add('sign',{x0:1,x1:WALL,y0:8,y1:94,art:it.length%3});
      else if(w==='T')add('sign',{x0:-WALL,x1:WALL,y0:52,y1:96,art:3});else if(w==='B')add('sign',{x0:-WALL,x1:WALL,y0:8,y1:49,art:4});
      else if(w==='P')add('sign',{x0:-13,x1:13,y0:4,y1:100,art:5+it.length%2});
      else if(w[0]==='t'){const y={L:16,M:39,H:58}[w[1]];add('train',{x0:-WALL,x1:WALL,y0:y,y1:y+24});}
      else if(w[0]==='b')add('beam',{ph:a*TAU/6});else if(w[0]==='n')add('nets',{n:a});
      else if(w[0]==='c')add('cloud',{x:(hash2(a,3)-.5)*150,y:20+hash2(a,4)*60});}});
    return{it,from,end:z};})();
  const RINGS=COURSE.it.filter(o=>o.k==='ring').length,UPZ=COURSE.from[3];
  /** Height of the lane above the street: down off the roof at the start, up into the clouds at the end. */
  function alt(z){return z<UPZ?ROOF*(1-smooth((z-EDGE)/(-EDGE))):600*Math.pow(clamp((z-UPZ)/(COURSE.end-UPZ),0,1.2),1.5);}
  /** Both sides of the street: {z0,z1,h,k(ind)}, near to far, with the odd side street between blocks. */
  const CITY=[-1,1].map(side=>{const r=seeded(side+40),out=[];let z=-1000;while(z<COURSE.end+1400){if(r()<.16)z+=34;const len=90+r()*90;out.push({z0:z,z1:z+len,h:130+Math.pow(r(),1.4)*300,k:r()*6|0});z+=len;}return out;});

  // ── pictures ──────────────────────────────────────────────
  /** A 64×160 slice of street front: kind 0–5, fog level 0–5. Row 0 is the roof line. */
  const facade=(set,k,lv)=>art(`fac${set}${k}${lv}`,64,160,p=>{
    const S=SETS[set],f=lv/5.4,mix=(c,q=1)=>mixHex(c,S.haze,clamp(f*q,0,1)),base=['#1c1a3a','#2a1836','#14283c','#30202c','#1a1c2e','#241c44'][k],wall=c32(mix(base)),dark=c32(mix(mixHex(base,'#000008',.45))),lite=c32(mix(mixHex(base,'#8088c0',.35)));
    const lit=['#ffd880','#ffb060','#90f0ff','#fff4c8'].map(c=>c32(mix(c,.62))),neon=S.neon.map(c=>c32(mix(c,.5)));
    p.d.fill(wall);const[w,h,gx,gy]=[[4,5,3,4],[6,4,2,5],[7,3,1,1],[3,6,5,4],[10,3,2,3],[4,4,4,3]][k];
    for(let y=6;y<140;y+=h+gy)for(let x=3;x+w<63;x+=w+gx){const q=hash2(x,y,k*7+set),c=q<.42?dark:q<.5?neon[1]:lit[(q*40|0)%4];if(k===2){p.rect(x,y,w,h,q<.7?dark:c);}else{p.rect(x,y,w,h,c);if(c!==dark&&q>.8)p.rect(x,y+h-2,w,2,dark);}}
    if(k===0||k===3){for(const x of[0,63])p.rect(x,2,1,140,neon[k?0:1]);}
    if(k===1)for(let y=20;y<140;y+=36)p.rect(0,y,64,1,neon[0]);
    if(k===5){const n=neon[2];p.rect(24,18,16,54,dark);p.rect(24,18,16,1,n);p.rect(24,71,16,1,n);p.rect(24,18,1,54,n);p.rect(39,18,1,54,n);for(let i=0;i<4;i++)p.ring(32,26+i*13,4,4,neon[i%2]);}
    p.rect(0,0,64,2,lite);p.rect(0,2,64,1,dark);
    p.rect(0,142,64,18,dark);for(let x=2;x<62;x+=15){p.rect(x,146,12,12,lit[(x+k)%4]);p.rect(x,143,12,2,neon[(x+k)%3]);p.rect(x+5,148,2,10,dark);}});
  let walls=[];                       // walls[kind][fog level] for the current section, looked up hundreds of times a frame
  const pickWalls=set=>{walls=[0,1,2,3,4,5].map(k=>[0,1,2,3,4,5].map(l=>facade(set,k,l)));};
  /** Wet asphalt, 128 across × 64 along, with the neon lying on it in streaks. */
  const road=(set,lv)=>art(`road${set}${lv}`,128,64,p=>{const S=SETS[set],m=(c,q=1)=>c32(mixHex(c,S.haze,clamp(lv/3.6*q,0,1)));for(let y=0;y<64;y++)for(let x=0;x<128;x++){const v=vnoise(x*.35,y*.1+(y>48?-6.4+.0:0),set),u=Math.abs(x-64)/64;let c=v>.72&&u>.35?m(S.neon[(x>>4)%3],.5):v>.6&&u>.2?m(mixHex(S.neon[(x>>4)%3],'#181a30',.62),.7):m('#181a30');if(u>.82)c=m(v>.5?'#4a4668':'#3c3858');p.d[y*128+x]=c;}
    for(const x of[42,85])p.rect(x,0,2,30,m('#c8c8e0',.6));for(const x of[62,65])for(const y of[0,32])p.rect(x,y,1,20,m('#ffc850',.6));for(let x=20;x<108;x+=6)if(set===0||set===2)p.rect(x,54,3,8,m('#8a88a8',.7));});
  const skyline=set=>art('skyline'+set,340,210,p=>{const S=SETS[set],c=S.sky.map(c32);for(let y=0;y<210;y++)for(let x=0;x<340;x++){const v=Math.pow(y/190,1.6)*5.2+(vnoise(x*.025,y*.06,set)-.5)*1.5;p.d[y*340+x]=c[clamp(v+(BAYER[(y&3)*4+(x&3)]-.5)*.7,0,5)|0];}
    for(let l=0;l<2;l++){const col=mixHex(S.haze,S.sky[l?1:3],l?.35:.5);for(let x=0;x<340;){const w=9+hash2(x,l,set)*16|0,d=1-Math.min(1,Math.abs(x+w/2-170)/170),h=(l?14:26)+hash2(x,l+4,set)*(34+d*36);p.rect(x,190-h,w,h+20,col);if(hash2(x,9)>.6)p.rect(x+w/2,190-h-7,1,7,col);for(let y=190-h+4;y<200;y+=5)for(let i=2;i<w-2;i+=4)if(hash2(x+i,y,l)>.55)p.set(x+i,y,hash2(i,y)>.5?'#ffd890':S.neon[1]);x+=w+(l?2:0);}}});
  /** A neon board, drawn at 2 pixels per unit. lines of text in tubes, and something to look at. */
  const BOARDS=[
    {w:142,h:172,c:'#40e8ff',c2:'#ff5ca8',text:['HOT','NOODLES'],pic:'bowl'},{w:142,h:172,c:'#ffd048',c2:'#50ffc8',text:['QUIETER','TOMORROW'],pic:'eye'},{w:142,h:172,c:'#ff5ca8',c2:'#ffd048',text:['HOTEL','ONE STAR'],pic:'moon'},
    {w:288,h:88,c:'#ff4848',c2:'#ffffff',text:['SWATCO'],pic:'no'},{w:288,h:82,c:'#ffb040',c2:'#40e8ff',text:['KARAOKE','OPEN TILL OPEN'],pic:'note'},
    {w:52,h:192,c:'#50ffc8',c2:'#ff5ca8',down:'ARCADE'},{w:52,h:192,c:'#ffd048',c2:'#40e8ff',down:'DUMPLING'}];
  const board=i=>art('board'+i,BOARDS[i].w,BOARDS[i].h,p=>{const B=BOARDS[i],{w,h}=B,tube=(rows,x,y,s,c)=>{const hi=mixHex(c,'#ffffff',.65);rows.forEach((r,j)=>r.forEach((v,k)=>{if(v){p.rect(x+k*s-1,y+j*s-1,s+2,s+2,c+'50');}}));rows.forEach((r,j)=>r.forEach((v,k)=>v&&p.rect(x+k*s,y+j*s,s,s,j%8<3?hi:c)));};
    p.rect(0,0,w,h,'#0e0e20');p.rect(2,2,w-4,h-4,'#1c1a3a');for(let y=6;y<h-4;y+=6)p.rect(4,y,w-8,1,'#262448');for(const[a,b,c,d]of[[3,3,w-6,2],[3,h-5,w-6,2],[3,3,2,h-6],[w-5,3,2,h-6]])p.rect(a,b,c,d,B.c);for(const[a,b,c,d]of[[7,7,w-14,1],[7,h-8,w-14,1],[7,7,1,h-14],[w-8,7,1,h-14]])p.rect(a,b,c,d,B.c2);
    for(const x of[1,w-3])for(const y of[1,h-3])p.rect(x,y,2,2,'#8088a8');
    if(B.down){const n=B.down.length,s=n>6?2:3,st=(h-24)/n;for(let j=0;j<n;j++)tube(glyphs(B.down[j]),(w-8*s)/2+1,14+j*st,s,j%2?B.c2:B.c);return;}
    const wide=w>200,cx=wide?48:w/2,cy=wide?h/2:62;
    if(B.pic==='bowl'){for(const x of[-18,-6,6,18])p.curve(cx+x,cy-14,cx+x+8,cy-26,cx+x-2,cy-38,'#ffffff',2);p.ell(cx,cy-6,34,7,B.c2);p.ell(cx,cy-7,29,4,'#ffe0a0');p.poly([[cx-34,cy-5],[cx+34,cy-5],[cx+20,cy+22],[cx-20,cy+22]],B.c2);p.poly([[cx-28,cy+1],[cx+28,cy+1],[cx+16,cy+18],[cx-16,cy+18]],'#1c1a3a');p.line(cx+8,cy-10,cx+40,cy-36,B.c,3);}
    else if(B.pic==='eye'){p.ell(cx,cy,42,23,B.c);p.ell(cx,cy,39,20,'#1c1a3a');p.ell(cx,cy,15,15,B.c2);p.ell(cx,cy,7,7,'#1c1a3a');p.rect(cx-46,cy-26,92,16,'#1c1a3a');p.rect(cx-40,cy-11,80,3,B.c);for(const x of[-30,-10,10,30])p.line(cx+x,cy-10,cx+x*1.2,cy-20,B.c,2);}
    else if(B.pic==='moon'){p.ell(cx,cy-4,28,28,B.c2);p.ell(cx+13,cy-12,25,25,'#1c1a3a');tube(glyphs('Z'),cx+4,cy-16,2,B.c);tube(glyphs('Z'),cx+24,cy-34,1,B.c);}
    else if(B.pic==='no'){p.ring(cx,cy,30,30,B.c,4);p.ball(cx,cy+2,11,14,'#ffffff');p.ell(cx,cy-14,6,5,'#ffffff');for(const s of[-1,1])for(const y of[-8,2,11])p.line(cx+s*8,cy+y,cx+s*21,cy+y+(y>0?7:-5),'#ffffff',2);p.line(cx-21,cy-21,cx+21,cy+21,B.c,5);}
    else{p.ell(cx-12,cy+18,11,8,B.c2);p.ell(cx+20,cy+12,11,8,B.c2);p.line(cx-3,cy+16,cx-3,cy-22,B.c2,3);p.line(cx+29,cy+10,cx+29,cy-28,B.c2,3);p.line(cx-3,cy-22,cx+29,cy-28,B.c2,6);}
    B.text.forEach((t,j)=>{const s=wide?(j?1:t.length<7?4:3):2,tw=t.length*8*s,x=wide?92+(w-100-tw)/2:(w-tw)/2,y=wide?(B.text.length>1?18+j*32:h/2-4*s):112+j*26;tube(glyphs(t),x,y,s,j?B.c2:B.c);});});
  const ring=(s,hot)=>art('ring'+s+hot,s,s,p=>{const c=s/2-.5,R=s*.4,t=Math.max(1.5,s*.06);p.ring(c,c,R+t*1.6,R+t*1.6,'#ffb84055',t*1.7);p.ring(c,c,R+t*.7,R+t*.7,hot?'#ffffff':'#ffc850',t*1.5);p.ring(c,c,R,R,'#fff4c0',Math.max(1,t*.5));for(let i=0;i<8;i++){const a=i*TAU/8+.39,x=c+Math.cos(a)*(R+t*.3),y=c+Math.sin(a)*(R+t*.3);p.ell(x,y,t*1.25,t*1.25,'#fff');p.ell(x,y,t*.6,t*.6,'#ffe070');}});
  const carriage=()=>art('carriage',176,52,p=>{p.grect(0,4,176,40,'#c8d4e8');p.rect(0,26,176,6,'#e85060');p.rect(0,33,176,2,'#8090b0');p.rect(0,2,176,3,'#7080a0');for(let x=6;x<170;x+=21){p.rect(x,10,16,13,'#2a2440');p.rect(x+1,11,14,11,x%3?'#ffe898':'#fff4c8');const q=hash2(x,2);if(q>.35){p.ell(x+7,19,3,3,'#5a4060');p.rect(x+4,21,7,1,'#5a4060');}}p.rect(172,0,4,48,'#1a1828');for(let x=14;x<170;x+=36){p.ell(x,47,4,4,'#303048');p.ell(x,47,1.5,1.5,'#9098b0');}p.rect(0,44,176,2,'#404860');});
  const drone=f=>art('drone'+f,52,30,p=>{p.limb([[14,10],[38,10]],1.6,1.6,'#8890a8');for(const x of[9,43]){p.ell(x,5,f?9:5,1.4,'#e8f0ff90');p.rect(x-1,5,2,6,'#606880');}p.ball(26,14,11,8,'#e8ecf4',{spec:true});p.rect(16,16,20,2,'#e84848');p.ell(26,13,4,4,'#301018');p.ell(26,13,2.4,2.4,f?'#ff5050':'#ffa0a0');p.limb([[26,20],[26,26]],2.4,3,'#606880');p.outline();});
  const net=()=>art('net',48,48,p=>{const c='#e8f4ff';for(let i=0;i<8;i++){const a=i*TAU/8;p.line(23.5,23.5,23.5+Math.cos(a)*21,23.5+Math.sin(a)*21,c);p.ell(23.5+Math.cos(a)*21,23.5+Math.sin(a)*21,2,2,'#ff5050');}for(const r of[7,14,21])for(let i=0;i<8;i++){const a=i*TAU/8,q=a+TAU/8;p.line(23.5+Math.cos(a)*r,23.5+Math.sin(a)*r,23.5+Math.cos(q)*r,23.5+Math.sin(q)*r,c);}});
  const puff=n=>art('puff'+n,96,56,p=>{const r=ramp(n?'#a8bce8':'#8094cc',{contrast:.55});for(let i=0;i<7;i++){const x=14+i*11.5,k=Math.sin(Math.PI*(i+.6)/7.2);p.ball(x,36-k*12+hash2(i,n)*5,10+k*9,8+k*7,r,{amb:.3});}});
  /** The green darner from behind and a little above, wings in frame 0 up, 1 level, 2 down. */
  const darner=f=>art('darner'+f,74,50,p=>{
    const up=[-12,-2,8][f],wing=(s,x,y,dx,dy,w)=>{const tip=[36.5+s*(x+dx),y+dy],a=[36.5+s*x,y-1.5],b=[36.5+s*x,y+2.5],m=[36.5+s*(x+dx*.6),y+dy*.55];p.poly([a,[m[0],m[1]-w],[tip[0],tip[1]-w*.5],[tip[0]+s*2,tip[1]+w*.3],[m[0],m[1]+w],b],'#d8f4ffd8');p.line(...a,...tip,'#6a90b0');p.line(b[0],b[1],m[0],m[1]+w-1,'#9cc4dc');for(let q=.25;q<.95;q+=.2)p.line(a[0]+(tip[0]-a[0])*q,a[1]+(tip[1]-a[1])*q-w*.7,a[0]+(tip[0]-a[0])*q,a[1]+(tip[1]-a[1])*q+w*.7,'#a8d0e4');p.rect(tip[0]-(s>0?5:-2),tip[1]-w*.5,3,2,'#a05828');};
    for(const s of[-1,1]){wing(s,4,18,28,up,3.4);wing(s,4,22,25,up*.45+6,3.8);}
    p.ball(31,11,5,4.4,'#58b8a8',{spec:true});p.ball(42,11,5,4.4,'#58b8a8',{spec:true});p.ball(36.5,12,3,3,'#a8c850');p.ball(36.5,20,8,7.6,'#4cae44',{spec:'#d8ffb0'});for(const x of[32,41])p.line(x,15,x,25,'#c8f078');
    const bl=ramp('#3a80d8');for(let i=0;i<6;i++){p.ball(36.5,27+i*3.3,4.6-i*.4,3,i===5?ramp('#6a5038'):bl);p.rect(36,26+i*3.3,2,1,'#a8e0ff');}for(const s of[-1,1])p.line(36.5+s*1.5,46,36.5+s*2.5,49,'#403020');p.outline();});
  // The freed bugs, seen from behind: body, wing colour
  const FREED=[['#e04838','#ffb0a0'],['#f0b828','#e8f4ff'],['#58c850','#d8ffe0'],['#f08030','#ffc860'],['#8860d8','#e0c8ff'],['#40b8d8','#e0fbff']];
  const bugling=(n,f)=>art('bugling'+n+f,15,11,p=>{const[b,w]=FREED[n];for(const s of[-1,1]){if(n===3||n===4)p.poly([[7,5],[7+s*7,f?0:4],[7+s*6,f?7:9],[7,7]],w);else p.ell(7+s*4,f?3:6,3,1.6,w);}p.ball(7,6,2.6,3,b);if(n===0){p.set(6,5,'#301018');p.set(8,7,'#301018');}if(n===1)p.rect(5,6,5,1,'#403010');if(n===2)p.ell(7,8,1,1,'#fffbb0');p.outline();});
  const lens=k=>({ring:32,mos:18,cloud:110,net:26,drone:42}[k]);

  /** One pixel wide line, no blur. */
  function pline(c,x0,y0,x1,y1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2));for(let i=0;i<n;i++)c.fillRect(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),1,2);}

  Arcade.register('dragonfly',{
    title:'THE GREEN DARNER',sub:'Hold on to her thorax.',won:'MOONLIGHT',music:'dragonfly',per:5,good:5500,max:10500,
    howto:[
      {name:'Steer',keys:['up','down','left','right'],touch:'hold and drag',pic(g,t){g.drawImage(skyline(0),120,100,100,64,0,0,100,64);const x=50+Math.sin(t*.05)*22,y=34+Math.sin(t*.1)*8;g.save();g.translate(x,y);g.rotate(Math.cos(t*.05)*.35);g.drawImage(darner((t>>1)%3),-37,-25);g.restore();}},
      {name:'Barrel roll',note:'Nothing can touch you.',keys:['a'],touch:'a quick tap',pic(g,t){g.drawImage(skyline(2),120,100,100,64,0,0,100,64);const u=(t%80)/80,n=26+u*40;g.save();g.translate(50,36);g.rotate(u>.45&&u<.85?(u-.45)/.4*TAU:0);g.drawImage(darner((t>>1)%3),-37,-25);g.restore();g.globalAlpha=u<.5?1:.4;g.drawImage(net(),50-n/2,34-n/2,n,n);g.globalAlpha=1;}},
      {name:'Fly through the rings',keys:[],touch:'Each frees a bug. Mosquitoes are fuel.',pic(g,t){g.drawImage(skyline(1),120,100,100,64,0,0,100,64);const u=(t%60)/60,n=10+u*u*90;g.drawImage(ring(96,0),50-n/2,32-n/2,n,n);const im=BugArt.mini('mosquitoad','left',t>>2&1);g.drawImage(im,76,8+Math.sin(t*.1)*4);for(let i=0;i<4;i++)g.drawImage(bugling(i,(t>>2)+i&1),18+i*18,48+Math.sin(t*.1+i)*4);}},
    ],
    warm(){const j=[()=>pickWalls(0)];for(let s=0;s<4;s++){j.push(()=>skyline(s));for(let l=0;l<4;l++)j.push(()=>road(s,l));for(let k=0;k<6;k++)j.push(()=>{for(let l=0;l<6;l++)facade(s,k,l);});}for(let i=0;i<7;i++)j.push(()=>board(i));for(const s of[24,48,96])j.push(()=>ring(s,0),()=>ring(s,1));j.push(carriage,net);return j;},

    setup(){
      Object.assign(this,{z:EDGE-110,sec:0,set:0,px:0,py:60,vx:0,vy:0,bank:0,roll:0,cool:0,boost:0,fov:150,wait:70,ringsGot:0,snacks:0,rolls:0,rolled:false,nets:[],shooter:null,thunder:0,topSwarm:0});
      this.items=COURSE.it.map(o=>Object.assign({},o));this.swarm=[];for(let i=0;i<3;i++)this.join();pickWalls(0);
      this.rain=Array.from({length:70},()=>({x:rnd(-70,70),y:rnd(-50,70),z:rnd(10,320)}));this.cars=Array.from({length:16},(_,i)=>({x:[-34,-14,14,34][i%4],z:i*66+rnd(40),v:i%4<2?-3:4.6}));
    },
    start(){this.wait=74;this.banner('HOLD ON','She has never had a passenger.');Sfx('siren');},
    /** Back up to a clear piece of street just before the place where you fainted. */
    retry(){const from=COURSE.from[this.sec]-DP-140,hard=o=>o.k!=='ring'&&o.k!=='mos'&&o.k!=='cloud',busy=()=>this.items.some(o=>hard(o)&&o.z>this.z+DP-20&&o.z<this.z+DP+330);
      this.z-=260;while(this.z>from&&busy())this.z-=40;this.z=Math.max(from,this.z);this.px=0;this.py=60;this.vx=this.vy=0;this.nets=[];this.shooter=null;this.boost=0;for(const o of this.items)if(hard(o)&&o.z>this.z+DP)o.done=false;},
    lost:{title:'CAUGHT',who:()=>drone2(),lines:['THANK YOU FOR FLYING QUIETLY. PLEASE STOP DOING IT.','YOUR SWARM HAS BEEN FILED UNDER S.','YOU HAVE THE RIGHT TO REMAIN SEATED.']},
    sect(){return SECTION[this.sec].name;},
    again(){this.z=(this.sec?COURSE.from[this.sec]:0)-DP-140;this.px=0;this.py=60;this.vx=this.vy=0;this.nets=[];this.shooter=null;this.boost=0;for(const o of this.items)if(o.z>this.z+DP)o.done=o.lit=false;},
    progress(){return(this.z-EDGE)/(COURSE.end-EDGE);},
    stats(){return[['Rings',this.ringsGot+' of '+RINGS],['Bugs in the swarm',this.topSwarm],['Mosquitoes eaten',this.snacks],['Best combo',this.topChain]];},
    join(){const i=this.swarm.length,a=i*2.4,r=26+(i%8)*4;this.swarm.push({n:i%FREED.length,dx:Math.cos(a)*r*1.35,dy:Math.abs(Math.sin(a))*r*.62+8,x:rnd(PW),y:PH+20,ph:rnd(9)});this.topSwarm=Math.max(this.topSwarm,this.swarm.length);},

    // ── flying ──
    step(){
      if(this.wait>0){this.wait--;if(this.wait===46)Sfx('buzz');if(this.wait===0){Sfx('whoosh');Fx.shake(4,16);}else return;}
      const p=this.ptr,sp=SPEED*this.slow*(this.boost>0?1.75:1);this.z+=sp;this.travel(sp);
      if(this.sec<3&&this.z+DP>COURSE.from[this.sec+1]-120)this.enterSection(this.sec+1);
      if(this.z+DP>=COURSE.end){this.win();return;}
      // steer: keys push, a held finger is chased
      let wx=(Input.held('right')?1:0)-(Input.held('left')?1:0),wy=(Input.held('up')?1:0)-(Input.held('down')?1:0);if(wx&&wy){wx*=.8;wy*=.8;}
      if(this.aim&&(!p.held||p.n>5)){const[sx,sy]=this.screen(this.px,this.py);wx=clamp((this.aim.x-sx)/14,-1,1);wy=clamp((sy-this.aim.y)/14,-1,1);}
      this.vx+=(wx*2.5-this.vx)*.2;this.vy+=(wy*2.2-this.vy)*.2;this.px=clamp(this.px+this.vx,-50,50);this.py=clamp(this.py+this.vy,12,92);
      if((Input.pressed('a')||(p.up&&p.n<=9))&&this.cool<=0){this.roll=26;this.cool=54;this.rolled=true;this.rollDir=this.vx<-.4?-1:1;this.vx+=this.rollDir*(Math.abs(this.vx)>.4?2.2:0);Sfx('swing');}
      if(this.roll>0)this.roll--;if(this.cool>0)this.cool--;if(this.boost>0)this.boost--;
      this.bank+=(this.vx*.045-this.bank)*.12;
      for(const o of this.items){if(o.done)continue;const d=o.z-this.z;if(d>FAR)break;if(o.k==='nets'){if(d<700){o.done=true;this.shooter={n:o.n,t:0,x:rnd(-30,30),y:84};Sfx('alarm');this.say(drone2(),pick(['FOR A QUIETER TOMORROW, PLEASE HOLD STILL.','THIS NET IS FOR YOUR COMFORT.','YOU ARE FLYING LOUDLY.']),130);}continue;}if(d<=DP)this.meet(o);}
      this.fight(sp);
      for(const s of this.swarm){const[x,y]=this.screen(this.px,this.py);s.x+=(x+s.dx+Math.sin(this.clk*.07+s.ph)*5-s.x)*.09;s.y+=(y+s.dy+Math.cos(this.clk*.09+s.ph)*4-s.y)*.09;}
    },
    /** Things that move whether or not anybody is steering. */
    travel(sp){this.fov+=((this.boost>0?112:150)-this.fov)*.1;if(this.thunder>0)this.thunder--;else if(this.set!==2&&chance(.003)){this.thunder=9;Sfx('thunder',{v:.5});}
      for(const r of this.rain){r.z-=sp+3;r.y-=1.6;if(r.z<6){r.z=rnd(220,330);r.x=rnd(-80,80);r.y=rnd(-40,80);}}for(const c of this.cars){c.z+=c.v-sp;if(c.z<20)c.z+=FAR+60;else if(c.z>FAR+90)c.z=30;}},
    enterSection(n){this.sec=n;this.set=n;pickWalls(n);this.hearts=Math.min(this.maxH,this.hearts+1);this.thunder=14;Fx.flash('#e8f0ff',16);Sfx('thunder');this.banner(SECTION[n].name,SECTION[n].sub);this.shooter=null;},
    /** Something has just drawn level with the darner. */
    meet(o){
      o.done=true;const[sx,sy]=this.screen(this.px,this.py),dx=this.px-(o.x||0),dy=this.py-(o.y||0);
      if(o.k==='ring'){if(Math.hypot(dx,dy)<20){o.lit=true;this.ringsGot++;this.link();this.gain(50,sx,sy-26);this.join();Sfx('coin',{r:1+Math.min(20,this.chain)*.04});this.burst(sx,sy,14,{c:['#ffd048','#fff8c0','#fff'],v:3.4,g:0,life:22});this.burst(sx,sy,1,{k:'ring',s:34,v:0,g:0,life:20,c:['#fff0a0']});}return;}
      if(o.k==='mos'){if(Math.hypot(dx,dy)<19){this.boost=62;this.inv=Math.max(this.inv,0);this.snacks++;this.link();this.gain(80,sx,sy-26,'#a0ffb0','CRUNCH!');Sfx('eat');Sfx('boost');this.burst(sx,sy,12,{c:['#a0ffb0','#fff'],v:4,g:0});}return;}
      if(o.k==='cloud')return;
      if(o.k==='beam'){const off=Math.abs(this.px-this.beamX(o));if(off<15)this.struck(sx,sy,'SPOTTED!');else if(off<26)this.close(sx,sy);return;}
      const inX=this.px+6>o.x0&&this.px-6<o.x1,inY=this.py+4>o.y0&&this.py-4<o.y1;
      if(inX&&inY)this.struck(sx,sy,o.k==='train'?'MIND THE GAP!':'BZZZT!');else if(this.px+17>o.x0&&this.px-17<o.x1&&this.py+13>o.y0&&this.py-13<o.y1)this.close(sx,sy);
    },
    get safe(){return this.roll>0||this.boost>0;},
    struck(x,y,word){if(this.safe){if(this.roll>0){this.rolls++;this.link();this.gain(60,x,y-24,'#90e8ff','ROLLED IT!');Sfx('timing_perfect');}return;}if(this.hurt(x,y,word)){Sfx('zap');for(let i=0;i<3&&this.swarm.length>4;i++){const s=this.swarm.pop();this.burst(s.x,s.y,3,{c:[FREED[s.n][0]],v:2,g:0});}}},
    close(x,y){if(this.inv>0||this.safe)return;this.gain(20,x,y-24,'#c8d8ff','CLOSE!');Sfx('whoosh',{r:1.4});},
    beamX(o){return Math.sin(this.clk*.026*this.slow+o.ph)*42;},
    /** A SWATCO drone hangs ahead and lobs nets at wherever you were. */
    fight(sp){
      const s=this.shooter;if(s){s.t++;s.x+=(Math.sin(s.t*.03)*34-s.x)*.05;if(s.t>34&&(s.t-34)%Math.round(42/this.slow)===0&&s.n>0){s.n--;this.nets.push({x:s.x,y:s.y,tx:this.px,ty:this.py,z:420,z0:420});Sfx('net');}if(s.n<=0&&s.t%34===33)s.off=true;if(s.off){s.y+=2;if(s.y>190)this.shooter=null;}}
      for(const n of this.nets){n.z-=sp*.8+1.4*this.slow;const u=clamp((n.z0-n.z)/(n.z0-DP),0,1);n.cx=lerp(n.x,n.tx,u);n.cy=lerp(n.y,n.ty,u)+Math.sin(u*Math.PI)*10;if(!n.done&&n.z<=DP){n.done=true;const[sx,sy]=this.screen(this.px,this.py),d=Math.hypot(this.px-n.tx,(this.py-n.ty)*1.1);if(d<15)this.struck(sx,sy,'NETTED!');else if(d<27)this.close(sx,sy);}}
      this.nets=this.nets.filter(n=>n.z>12);
    },
    /** Would the darner hit this if nothing changed? Used for the warning flash. */
    threat(o,d){if(d>470||d<DP||this.safe)return false;if(o.k==='beam')return Math.abs(this.px-this.beamX(o))<16;return this.px+6>o.x0&&this.px-6<o.x1&&this.py+4>o.y0&&this.py-4<o.y1;},
    hud(){
      const n=this.swarm.length;X.imageSmoothingEnabled=false;TO('×'+n,426,54,22,'#fff','right','bold');X.drawImage(bugling(0,this.clk>>3&1),424-textW('×'+n,22,'bold')-34,36,30,22);
      if(this.mode!=='play')return;const[sx,sy]=this.screen(this.px,this.py),r=this.cool/54;if(r>0&&!this.boost){X.fillStyle='#12141f';X.fillRect(sx*2-20,sy*2+50,40,6);X.fillStyle='#90e8ff';X.fillRect(sx*2-19,sy*2+51,38*(1-r),4);}
      if(Opts.help&&!this.rolled&&this.sec>0&&(this.warn||this.nets.some(n=>n.z<300))){const y=Math.min(GH-24,sy*2+78);if(Input.mode==='touch')TO('Quick tap: roll!',sx*2,y+6,22,'#90e8ff','center','bold');else{const w=Arcade.cap(sx*2-34,y,'a');TO('Roll!',sx*2-30+w,y+6,22,'#90e8ff','left','bold');}}
      if(this.warn&&(this.clk>>2)&1){H('!',sx*2,sy*2-58,24,'#1a1c2c','center');H('!',sx*2-2,sy*2-60,24,'#ff5058','center');}
    },
    outro(n){
      this.moonT=n;if(n===1){Fx.flash('#ffffff',34);Sfx('bloom');}if(n===8)this.banner('NOBODY FOLLOWED','Nobody could.');
      if(n===150){const v=this.swarm.length*20;this.score+=v;this.pop(PW/2,120,'SWARM +'+v,'#c8f0ff',24);Sfx('swarm');}
      if(n===240){this.score+=this.hearts*100;this.pop(PW/2,120,'HEARTS +'+this.hearts*100,'#ff9ab0',24);Sfx('heart');}
      if(n%9===0)this.burst(rnd(PW),rnd(70),1,{v:.1,g:0,life:40,k:'spark',c:['#fff','#c8e0ff']});return n>330;},

    // ── painting ──
    /** Where a spot in the darner's plane appears on the picture (bank ignored: she steers it). */
    screen(x,y){return[PW/2+x*1.05,132-(y-55)*1.0];},
    paint(g){
      if(this.moonT&&(this.mode==='outro'||this.mode==='tally')){this.paintMoon(g);return;}
      const b=bg,z=this.z,f=this.fov,lane=alt(z+DP),slope=(alt(z+DP+40)-alt(z+DP-40))/80,V={cx:BW/2,x:this.px*.58,y:lane+55+(this.py-55)*.6+11,hy:BH/2-16+slope*64,z,f};this.V=V;b.imageSmoothingEnabled=false;
      const S=SETS[this.set];b.globalAlpha=1;b.fillStyle=S.sky[0];b.fillRect(0,0,BW,BH);b.fillStyle=S.haze;b.fillRect(0,V.hy|0,BW,BH);
      b.drawImage(skyline(this.set),Math.round(V.cx-170-V.x*.3),Math.round(V.hy-190));
      this.paintRoad(b,V);this.paintCars(b,V);for(const s of[0,1])this.paintWalls(b,V,s);
      if(z<EDGE+60)this.paintRoof(b,V);
      const seen=this.items.filter(o=>!(o.k==='mos'&&o.done)&&o.z-z<FAR&&o.z-z>14);this.warn=false;
      for(let i=seen.length-1;i>=0;i--)if(seen[i].z-z>=DP)this.paintThing(b,seen[i],V);
      if(this.shooter){const s=this.shooter;this.spr(b,drone(this.clk>>1&1),s.x,s.y+Math.sin(this.clk*.1)*2,330,42,V);}
      for(const n of this.nets)if(n.z>=DP)this.paintNet(b,n,V);
      if(this.mode==='play'&&this.wait<=0&&lane<200){const k=f/230,x=Math.round(V.cx+(this.px-V.x)*k),y=Math.round(V.hy-(this.py+lane-V.y)*k),q=7;b.fillStyle=this.warn?'#ff5058':'#b0ffe0';for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){b.fillRect(x+sx*q-(sx>0?2:0),y+sy*q,3,1);b.fillRect(x+sx*q,y+sy*q-(sy>0?2:0),1,3);}} // where you are heading
      if(this.thunder>6){b.globalAlpha=.35;b.fillStyle='#e8f0ff';b.fillRect(0,0,BW,V.hy);b.globalAlpha=1;}
      this.paintRain(b,V);
      const tilt=()=>{g.translate(PW/2,PH/2);g.rotate(this.bank);g.translate(-BW/2,-BH/2);};
      g.save();tilt();g.drawImage(buf,0,0);g.restore();
      this.paintSelf(g);
      g.save();tilt();for(let i=seen.length-1;i>=0;i--)if(seen[i].z-z<DP&&seen[i].k!=='beam')this.paintThing(g,seen[i],V);for(const n of this.nets)if(n.z<DP)this.paintNet(g,n,V);g.restore();
      if(this.boost>0)for(let i=0;i<26;i++){const a=hash2(i,this.clk>>1)*TAU,r=60+hash2(i,this.clk>>1,2)*70;g.fillStyle=i%3?'#ffffff':'#a0ffd0';pline(g,PW/2+Math.cos(a)*r,PH/2+Math.sin(a)*r,PW/2+Math.cos(a)*(r+22),PH/2+Math.sin(a)*(r+22));}
      const fog=clamp((lane-400)/170,0,1);if(fog>0){g.globalAlpha=fog*.92;g.fillStyle='#b8c8ee';g.fillRect(0,0,PW,PH);g.globalAlpha=1;}
    },
    spr(c,im,x,y,d,w,V,lift=0){const k=V.f/d,ww=w*k,hh=ww*im.height/im.width;c.drawImage(im,Math.round(V.cx+(x-V.x)*k-ww/2),Math.round(V.hy-(y+lift-V.y)*k-hh/2),Math.max(1,Math.round(ww)),Math.max(1,Math.round(hh)));},
    paintRoad(b,V){for(let y=Math.max(0,Math.ceil(V.hy+V.y*V.f/FAR));y<BH;y++){const d=V.y*V.f/(y+.5-V.hy),k=V.f/d,lv=clamp(d/240|0,0,3),v=Math.floor((V.z+d)*.4);b.drawImage(road(this.set,lv),0,((v%64)+64)%64,128,1,V.cx+(-WALL-V.x)*k,y,WALL*2*k,1);}},
    paintCars(b,V){for(const c of this.cars){const k=V.f/c.z,x=V.cx+(c.x-V.x)*k,y=V.hy+(V.y-3)*k,s=Math.max(1,Math.round(k*2.4)),w=k*5;b.fillStyle=c.v<0?'#fff8d8':'#ff4050';b.fillRect(Math.round(x-w),Math.round(y),s,s);b.fillRect(Math.round(x+w),Math.round(y),s,s);b.globalAlpha=.35;b.fillRect(Math.round(x-w),Math.round(y+s),s,s*4);b.fillRect(Math.round(x+w),Math.round(y+s),s,s*4);b.globalAlpha=1;}},
    paintWalls(b,V,i){
      const W=(i?WALL:-WALL)-V.x,list=CITY[i],WF=W*V.f;let n=list.length-1;while(n>0&&list[n].z0>V.z+FAR)n--;
      for(;n>=0;n--){const B=list[n],d0=Math.max(5,B.z0-V.z),d1=Math.min(FAR+200,B.z1-V.z);if(d1<=5)break;const src=Math.min(160,B.h/2.7),tex=walls[B.k],xa=V.cx+WF/d0,xb=V.cx+WF/d1,span=64/(B.z1-B.z0);
        if(B.h<V.y){ // looking down on it: fill in the roof
          const ya=V.hy+(V.y-B.h)*V.f/d0,yb=V.hy+(V.y-B.h)*V.f/d1,o=(i?150:-150)*V.f;b.fillStyle=mixHex('#24223c',SETS[this.set].haze,clamp(d0/FAR,0,.9));b.beginPath();b.moveTo(xa,ya);b.lineTo(xb,yb);b.lineTo(xb+o/d1,yb);b.lineTo(xa+o/d0,ya);b.fill();}
        const from=Math.max(0,Math.floor(Math.min(xa,xb))),to=Math.min(BW,Math.ceil(Math.max(xa,xb)));
        for(let x=from;x<to;){const w=Math.abs(x-V.cx)>90?2:1,inv=(x+w/2-V.cx)/WF;if(inv<=0){x+=w;continue;}const d=1/inv,u=clamp((V.z+d-B.z0)*span,0,63.9)|0,top=V.hy-(B.h-V.y)*V.f*inv,bot=V.hy+V.y*V.f*inv;b.drawImage(tex[d>870?5:d/174|0],u,0,1,src,x,top,w,bot-top);x+=w;}
        const near=list[n-1];if(B.z0-V.z>5&&(!near||near.h<B.h||near.z1<B.z0-1)){const k=V.f/d0,w=110*k,top=V.hy-(B.h-V.y)*k,lv=Math.min(5,(d0/174|0)+1);b.drawImage(tex[lv],0,0,64,src,i?xa:xa-w,top,w,B.h*k);}}
    },
    /** The edge of the SWATCO roof you jump from, alarm lamps going round. */
    paintRoof(b,V){const pt=(x,y,d)=>[V.cx+(x-V.x)*V.f/d,V.hy-(y-V.y)*V.f/d],d1=EDGE-V.z,y=ROOF+14;if(d1<8)return;const q=(a,c)=>{b.fillStyle=c;b.beginPath();a.forEach(([x,y])=>b.lineTo(Math.round(x),Math.round(y)));b.fill();};
      q([pt(-90,y,9),pt(90,y,9),pt(90,y,d1),pt(-90,y,d1)],'#3a3a54');for(let i=-4;i<=4;i++)q([pt(i*20-1,y,9),pt(i*20+1,y,9),pt(i*20+1,y,d1),pt(i*20-1,y,d1)],'#4a4a68');for(let d=20;d<d1;d+=26)q([pt(-90,y,d),pt(90,y,d),pt(90,y,d+2),pt(-90,y,d+2)],'#4a4a68');
      q([pt(-90,y,d1),pt(90,y,d1),pt(90,y+7,d1),pt(-90,y+7,d1)],'#6a6a88');q([pt(-90,y+6,d1),pt(90,y+6,d1),pt(90,y+8,d1),pt(-90,y+8,d1)],'#c8d0e8');
      const on=(this.clk>>3)&1;for(const x of[-44,44]){const[a,c]=pt(x,y+13,d1),k=V.f/d1;b.fillStyle=on?'#ff4040':'#801828';b.fillRect(Math.round(a-3*k),Math.round(c-3*k),Math.round(6*k),Math.round(8*k));if(on){b.globalAlpha=.3;b.fillStyle='#ff4040';b.beginPath();b.arc(a,c,22*k,0,7);b.fill();b.globalAlpha=1;}}},
    paintThing(c,o,V){
      const d=o.z-V.z,k=V.f/d,ly=alt(o.z),y=o.y===undefined?0:o.y+ly;c.globalAlpha=clamp((FAR-d)/220,0,1)*(d<30?clamp((d-12)/18,0,1):1);
      if(o.k==='ring'){if(o.lit){c.globalAlpha=1;return;}const px=32*k,im=ring(px<20?24:px<44?48:96,(this.clk>>3)%4===0?1:0);this.spr(c,im,o.x,y,d,38,V);}
      else if(o.k==='mos')this.spr(c,BugArt.mini('mosquitoad','left',this.clk>>1&1),o.x+Math.sin(this.clk*.1)*3,y+Math.sin(this.clk*.17)*3,d,19,V);
      else if(o.k==='cloud')this.spr(c,puff((o.z|0)%2),o.x,y-10,d,110,V);
      else if(o.k==='beam'){const x=this.beamX(o),hot=this.threat(o,d);if(hot)this.warn=true;const at=(xx,yy)=>[V.cx+(xx-V.x)*k,V.hy-(yy-V.y)*k],[ax,ay]=at(x*.55,118),[lx,by]=at(x-15,0),[rx]=at(x+15,0);c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=hot?.5:.34;c.fillStyle='#fff0b0';c.beginPath();c.moveTo(ax-3*k,ay);c.lineTo(ax+3*k,ay);c.lineTo(rx,by);c.lineTo(lx,by);c.fill();c.globalAlpha*=.8;c.beginPath();c.moveTo(ax-k,ay);c.lineTo(ax+k,ay);c.lineTo((rx*2+lx)/3+3*k,by);c.lineTo((lx*2+rx)/3-3*k,by);c.fill();c.restore();this.spr(c,drone(this.clk>>1&1),x*.55,122,d,40,V);}
      else if(o.k==='sign'||o.k==='train'){
        const x0=Math.round(V.cx+(o.x0-V.x)*k),x1=Math.round(V.cx+(o.x1-V.x)*k),y0=Math.round(V.hy-(o.y1+ly-V.y)*k),y1=Math.round(V.hy-(o.y0+ly-V.y)*k),w=x1-x0,h=y1-y0,hot=this.threat(o,d);if(hot)this.warn=true;
        if(o.k==='train'){c.fillStyle='#2a2a44';for(const x of[-58,58]){const q=V.cx+(x-V.x)*k;c.fillRect(Math.round(q-4*k),y1,Math.round(8*k),Math.round((o.y0+ly)*k));}
          c.save();c.beginPath();c.rect(x0,y0-2,w,h+4);c.clip();const cw=88*k,off=((this.clk*2.6)%88)*k;for(let x=x0-cw+off;x<x1;x+=cw)c.drawImage(carriage(),Math.round(x),y0,Math.ceil(cw),Math.round(h*.94));c.restore();c.fillStyle='#4a4a6c';c.fillRect(x0,y1-Math.ceil(2*k),w,Math.ceil(5*k));c.fillStyle='#8890b8';c.fillRect(x0,y1-Math.ceil(2*k),w,Math.ceil(k));}
        else{c.fillStyle='#3a3a58';if(o.x1-o.x0<40)c.fillRect(Math.round((x0+x1)/2-k),y0-Math.round(60*k),Math.max(1,Math.round(2*k)),Math.round(60*k));c.drawImage(board(o.art),x0,y0,w,h);if((this.clk+(o.z|0))%97<5){c.globalAlpha=.4;c.fillStyle='#0e0e20';c.fillRect(x0,y0,w,h);}}
        if(hot&&(this.clk>>2)&1){c.globalAlpha=1;c.fillStyle='#ff4050';const t=Math.max(1,Math.round(k*1.6));c.fillRect(x0,y0,w,t);c.fillRect(x0,y1-t,w,t);c.fillRect(x0,y0,t,h);c.fillRect(x1-t,y0,t,h);}}
      c.globalAlpha=1;
    },
    paintNet(c,n,V){const u=clamp((n.z0-n.z)/(n.z0-DP),0,1),ly=alt(V.z+DP);if(n.z>DP&&!this.safe){const k=V.f/DP,x=V.cx+(n.tx-V.x)*k,y=V.hy-(n.ty+ly-V.y)*k,r=(26-u*12)*(1+.08*Math.sin(this.clk*.5));c.fillStyle=(this.clk>>2)&1?'#ff5058':'#ffd0d0';for(let i=0;i<4;i++){const a=this.clk*.06+i*TAU/4;for(let j=0;j<6;j++)c.fillRect(Math.round(x+Math.cos(a+j*.1)*r),Math.round(y+Math.sin(a+j*.1)*r),2,2);}}
      this.spr(c,net(),n.cx,n.cy+ly,n.z,14+u*16,V);},
    paintRain(b,V){if(V.y>560)return;b.fillStyle=this.set===2?'#ffc8c0':'#a8c8ff';b.globalAlpha=.75;const fast=this.boost>0?30:16;for(const r of this.rain){const k=V.f/r.z,q=V.f/(r.z+fast),x=V.cx+r.x*k,y=V.hy-r.y*k;pline(b,x,y,V.cx+r.x*q,V.hy-(r.y+3)*q);}b.globalAlpha=1;},
    paintSelf(g){
      const t=this.clk,still=this.mode==='howto'||this.wait>0,[x,y]=this.screen(this.px,this.py);
      this.swarm.forEach((s,i)=>{if(i%2)g.drawImage(bugling(s.n,(t>>2)+i&1),Math.round(s.x-7),Math.round(s.y-5));});
      if(!(this.inv>0&&(this.inv>>2)&1)){const r=this.roll>0?this.rollDir*ease.inOut(1-this.roll/26)*TAU:0;g.save();g.translate(Math.round(x),Math.round(y+(still?0:Math.sin(t*.12)*1.5)));g.rotate(this.bank*2.2+r);const fr=[0,1,2,1][(t>>(still&&this.wait>46?3:1))%4];g.drawImage(darner(fr),-37,-25);Chars.draw(g,'player',0,4,'up',0,{t});g.drawImage(darner(fr),31,27,12,23,-6,2,12,23);if(this.roll>0){g.globalAlpha=.4;g.drawImage(darner((fr+1)%3),-37,-25);g.globalAlpha=1;}g.restore();}
      this.swarm.forEach((s,i)=>{if(!(i%2))g.drawImage(bugling(s.n,(t>>2)+i&1),Math.round(s.x-7),Math.round(s.y-5));});},
    /** Above the weather. The moon, the cloud sea, and everybody you let out. */
    paintMoon(g){
      const n=this.moonT+(this.mode==='tally'?this.mt:0),rise=1-ease.out(n/90);
      g.drawImage(art('nightsky',PW,PH,p=>{const c=['#060822','#0a1034','#122048','#1e3464','#345088','#587cb4'].map(c32);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)p.d[y*PW+x]=c[clamp(y/PH*7+(BAYER[(y&3)*4+(x&3)]-.5)*.8,0,5.99)|0];for(let i=0;i<90;i++){const x=hash2(i,1)*PW,y=hash2(i,2)*150;p.set(x,y,i%5?'#a8c0f0':'#fff');if(i%17===0){p.set(x-1,y,'#a8c0f0');p.set(x+1,y,'#a8c0f0');p.set(x,y-1,'#a8c0f0');p.set(x,y+1,'#a8c0f0');}}}),0,0);
      const mx=126,my=Math.round(82+rise*70);g.globalAlpha=.16;g.fillStyle='#c8dcff';for(const r of[86,74]){g.beginPath();g.arc(mx,my,r,0,7);g.fill();}g.globalAlpha=1;
      g.drawImage(Arcade.fullMoon(),mx-63,my-63);
      const cloud=(l,i)=>{const s=[.25,.5,.95][l],x=((i*78-n*s*1.6)%390+390)%390-90,y=150+l*19+rise*60*(l+1)+Math.sin(n*.02+i)*2;g.drawImage(puff(l===2?1:0),Math.round(x),Math.round(y-20));};
      g.fillStyle='#8094cc';g.fillRect(0,Math.round(176+rise*60),PW,PH);for(let i=0;i<5;i++)cloud(0,i);
      // the whole parade crosses the moon from right to left
      const X0=PW+60-n*1.05,at=(d,o=0)=>[Math.max(X0+d,104+d*.55-o),88+Math.sin((n-d*.6)*.035)*12+rise*60],tmp=this.shade||(this.shade=makeCanvas(80,72)),q=tmp.getContext('2d');
      const show=(x,y,w,h,paint)=>{q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,80,72);q.imageSmoothingEnabled=false;paint(q);const over=Math.hypot(x-mx,y-my)<56;if(over){q.globalCompositeOperation='source-atop';q.globalAlpha=.78;q.fillStyle='#141c40';q.fillRect(0,0,80,72);q.globalAlpha=1;}g.drawImage(tmp,0,0,w,h,Math.round(x-w/2),Math.round(y-h/2),w,h);};
      for(let i=this.swarm.length-1;i>=0;i--){const s=this.swarm[i],row=1+(i>>1),[x,y]=at(26+row*11),yy=y+(i%2?-1:1)*(6+row*4.2)+Math.sin(n*.12+i)*3;if(x<PW+20)show(x,yy,16,16,c=>c.drawImage(BugArt.mini(SPECIES[s.n%SPECIES.length],'left',(n>>2)+i&1),0,0));}
      const[x,y]=at(0);show(x,y,80,72,c=>{c.drawImage(BugArt.get('dragonfly',{frame:(n>>2)&1}),8,8);c.save();c.beginPath();c.rect(0,0,80,33);c.clip();Chars.draw(c,'player',39,37,'left',0,{t:n});c.restore();});
      for(let i=0;i<5;i++)cloud(1,i);for(let i=0;i<5;i++)cloud(2,i);g.fillStyle='#a8bce8';g.fillRect(0,Math.round(204+rise*60),PW,PH);
    },
  });
  const SPECIES=['ladybug','bee','firefly','monarch','luna','stag','honeybee','cicada'];
  /** The drone's face for the caption box. */
  const drone2=()=>{const c=art('dronecap',48,40,p=>{p.rect(0,0,48,40,'#48143a');});if(!c.done){c.getContext('2d').drawImage(drone(1),-2,5);c.done=true;}return c;};
})();
