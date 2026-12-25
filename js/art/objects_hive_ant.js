'use strict';
// ─────────────────────────────────────────────────────────────
// objects_hive_ant.js — the great Hive (theme honey) and Formica, the ant
// city of eleven million (theme ant). Same toolkit and same rules as
// objects_weird.js: thing(id,{paint,live,seat,…}), light from the top left.
//
// Hive things are cream wax and deep amber with a little royal plum, so they
// stand out from the golden floor. Ant things are sunbaked mud, a shade lighter
// than the ground, with green leaf, red ant and small yellow windows.
// ─────────────────────────────────────────────────────────────
(()=>{
const{TAU,mix,thing,shade,done,halo,dim,hex,twinkle,heap,drips,smoke,tint,cloth,TINY,BOLD,txtW,txt,scrawl,SHADOW,WOOD,PAPER_R,HONEY,WAX,GOLD}=window.WEIRD_KIT;

// ══ 1. SHARED BITS ════════════════════════════════════════════
const COMB=['#5c2410','#944414','#c87018','#eca02c','#fccc5c','#fff0b0'],CREAM=['#8c4c20','#c88c40','#f0cc88','#fdecc0','#fffdf0'],PLUM=['#381440','#642460','#983880','#d068ac','#ffc4e4'],
  AMBER=['#a03c08','#e07c10','#ffb028','#ffdc68','#fffbd4'];
/** Distance from the middle of a pointy-topped hexagon, measured in "radius". */
const hexm=(dx,dy)=>Math.max(Math.abs(dx)*1.1547,Math.abs(dx)*.57735+Math.abs(dy));
const FILL={lit:['#c86410','#f8a828','#ffd860','#fffbd4'],honey:['#8c3c08','#cc7010','#eca020','#ffeca0'],dark:['#3c1410','#5c2410','#7c3814','#a85c20'],cap:['#b87c38','#e4bc70','#f8e0a8','#fffdf0'],royal:['#4c1450','#8c2c80','#d060b0','#ffd0ec']};
/** One honeycomb cell seen from the front: raised wax rim round a pocket. kind: a FILL name. */
function cell(p,cx,cy,r,kind='honey',o={}){const R=o.rim||CREAM,F=FILL[kind],w=o.w||Math.max(1.3,r*.2),q=r-w;
  for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){const dx=x-cx,dy=y-cy,m=hexm(dx,dy);if(m>r)continue;
    if(m>q){const l=-dx*.5-dy*.75;p.set(x,y,l>r*.3?R[4]:l>-r*.25?R[3]:l>-r*.7?R[2]:R[1]);continue;}
    if(kind==='cap'){const l=-dx*.5-dy*.75;p.set(x,y,l>r*.28?F[3]:l>-r*.2?F[2]:F[1]);continue;}
    p.set(x,y,m>q-1.1&&dy<dx*.4?F[0]:dy>q*.3?F[2]:F[1]);}
  if(kind!=='cap'&&kind!=='dark'&&r>3.4){p.set(cx-q*.38,cy-q*.3,F[3]);if(r>5){p.set(cx-q*.38,cy-q*.3+1,F[3]);p.set(cx-q*.38+1,cy-q*.3,F[3]);}}}
/** Hexagonal column: three visible faces. */
function hexcol(p,cx,y0,y1,w,r){const h=w/2,a=Math.round(w*.27);for(let x=0;x<w;x++){const k=x<a?4:x<w-a?3:1;p.rect(cx-h+x,y0,1,y1-y0,r[k===3&&x===w-a-1?2:k]);}}
/** Flat hexagonal slab for column tops and bottoms. */
function slab(p,cx,y,w,h,r){const x=cx-w/2;p.rect(x,y,w,h,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y+1,Math.round(w*.3),h-1,r[3]);p.rect(x+w-Math.round(w*.27),y+1,Math.round(w*.27),h-1,r[1]);}
/** Paint on a fresh sheet, outline it on its own, then lay it on the picture: no double outlines. */
function layer(p,fn,k){const q=new Px(p.w,p.h);fn(q);q.unclip();q.outline('auto',k?{k}:{});p.stamp(q,0,0);}
/** Little hexagon windows and badges, hand placed. Drawn from their middle. */
const HEXS=['..kkk..','.kaaak.','kaaaaak','kabwbak','kabbbak','kbbbbbk','.kbbbk.','..kkk..'],HEXT=['..k..','.kak.','kawbk','kabbk','.kbk.','..k..'];
const hexlet=(p,x,y,a,b,w,k='#5c2410',big=1)=>p.sprite(Math.round(x)-(big?3:2),Math.round(y)-(big?4:3),big?HEXS:HEXT,{a,b,w,k});
/** Tiny bee on the wing, 7×6, painted from its middle. d=-1 flies left. */
const BEE=[['...w...','..vww..','.kykhh.','sykykhe','.kykh..'],['.......','.vwwww.','.kykhh.','sykykhe','.kykh..']];
function beelet(p,x,y,d,f){p.sprite(Math.round(x)-3,Math.round(y)-3,BEE[f&1].map(r=>d<0?[...r].reverse().join(''):r),{w:'#ffffff',v:'#dcecff',k:'#5c2810',y:'#ffd848',s:'#5c2810',h:'#8c4c18',e:'#2c1010'});}
/** A candle flame, frame f of 4 */
function flame(p,x,y,f,s=1){const w=[0,1,0,-1][f&3],h=(5+[0,1,2,1][f&3])*s;for(let j=0;j<h;j++){const t=j/h,a=(t<.35?.6+t*1.1:1-(t-.35)*1.45)*2.1*s,q=x+w*t*t*1.4;p.ell(q,y-j,Math.max(.2,a),.4,t>.75?'#ff9828':'#ffc83c');}for(let j=0;j<h*.6;j++)p.ell(x+w*.2,y-j,Math.max(.1,(.9-j/h)*s),.3,j<h*.35?'#ffffff':'#fff4b0');p.set(x,y+1,'#f07820');}
/** A bug's big portrait as pixels, for sitters that are painted in. */
const _bp={};
function bugPx(id,f){const k=id+f;if(_bp[k])return _bp[k];const c=BugArt.get(id,{frame:f}),q=new Px(c.width,c.height);q.d.set(new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer));return _bp[k]=q;}

// ══ 2. THE HIVE ═══════════════════════════════════════════════
// The front door of eighty thousand bees. Two tiles wide at the bottom: use door:{…,w:2}.
const HG={W:140,H:178,cx:69.5,top:34,bh:14.8,bot:168};
HG.hw=y=>{const u=(y-HG.top)/HG.bh,i=Math.floor(u),f=u-i,m=HG.top+(i+.5)*HG.bh;return(m<132?60*Math.sqrt(1-((132-m)/104)**2):60-(m-132)*.05)+Math.sin(f*Math.PI)*3.6-2;};
HG.win=[[46,64],[93,64],[34,82],[48,87],[91,87],[105,82],[37,103],[102,103]];
HG.rose=[[0,0],[7,-12],[14,0],[7,12],[-7,12],[-14,0],[-7,-12]];
const arch=(x,y,yc)=>{const a=Math.abs(x-HG.cx);return y<yc?Math.max(a,a*.5+(yc-y)*.866):a;};
thing('hive_gate',{w:6,h:5,size:[HG.W,HG.H],doorX:2,solid:['######','######','######','######','##..##'],frames:6,fps:8,
  light:[{x:48,y:-26,r:66,c:'#ffc860',a:1},{x:48,y:-114,r:44,c:'#ffd070',a:.9},{x:-5,y:-96,r:30,c:'#ffd070',a:.8,flicker:1},{x:100,y:-96,r:30,c:'#ffd070',a:.8,flicker:1}],
  paint(p){const{cx,top,bh,bot,hw}=HG;
    // the skep: rolled tiers of comb, sagging towards us
    layer(p,p=>{for(let y=top;y<=bot;y++){const w=hw(y);for(let x=Math.ceil(cx-w);x<=cx+w;x++){const u=(x-cx)/w,z=Math.sqrt(Math.max(0,1-u*u)),v=(y-top-z*6)/bh,f=v-Math.floor(v),l=.24+z*.4-u*.24+(.45-f)*.55;
        p.set(x,y,f<.08?COMB[u>.3?0:1]:COMB[clamp(Math.floor(l*5.4),1,5)]);}}});
    // crown: she is home
    layer(p,p=>{const T=[[-20,15],[-11,9],[0,4],[11,9],[20,15]].map(([x,y])=>[cx+x,y]),P=[[cx-17,36]];T.forEach(([x,y],i)=>{P.push([x,y]);if(i<4)P.push([(x+T[i+1][0])/2,24]);});P.push([cx+18,36]);
      p.gpoly(P,GOLD,{from:[cx-22,8],to:[cx+30,38]});p.rect(cx-17,31,35,7,GOLD[2]);p.rect(cx-17,31,35,1,GOLD[4]);p.rect(cx-17,37,35,1,GOLD[0]);p.rect(cx+8,32,10,5,GOLD[1]);
      for(const[i,k]of[[-12,0],[0,1],[12,0]])hexlet(p,cx+i+.5,35,k?'#f8a828':PLUM[2],k?'#ffd860':PLUM[3],'#ffffff',k?COMB[1]:PLUM[0],0);for(const[x,y]of T)p.ball(x,y-1,2,2,GOLD,{spec:true});});
    // lantern columns with the royal banner
    for(const s of[-1,1])layer(p,p=>{const x=cx+s*53.5;hexcol(p,x+.5,82,bot-2,18,CREAM);slab(p,x+.5,78,22,4,CREAM);slab(p,x+.5,bot-7,22,4,CREAM);slab(p,x+.5,bot-3,26,6,CREAM);dim(p,x-9,82,19,3,'48','#7c3010');
      const X=Math.round(x-4);p.rect(X-1,88,11,2,GOLD[2]);p.rect(X-1,88,11,1,GOLD[4]);for(let i=0;i<9;i++)p.rect(X+i,90,1,42-Math.abs(4-i)*-1.4-6,PLUM[i<2?3:i>7?1:2]);p.rect(X,90,9,2,PLUM[1]);hexlet(p,X+4,105,'#f8a828','#ffd860','#ffffff',GOLD[1]);for(const y of[114,117,120])p.set(X+4,y,GOLD[3]);p.rect(X+2,124,5,1,GOLD[2]);
      p.rect(x-2.5,74,6,4,GOLD[1]);p.rect(x-2.5,74,2,4,GOLD[3]);p.poly([[x-7,61],[x+.5,52],[x+8,61]],GOLD[1]);p.poly([[x-7,61],[x+.5,52],[x+.5,61]],GOLD[3]);p.ball(x+.5,52,1.5,1.5,GOLD);});
    // great door: nested hexagons of wax, then the long golden corridor
    for(let y=80;y<=bot;y++)for(let x=36;x<104;x++){const m=arch(x,y,122);if(m>32)continue;const l=(cx-x)*.5+(122-y)*.55;let c;
      if(m>31)c=COMB[0];else if(m>26)c=m>30?(l>0?CREAM[4]:CREAM[2]):m<27?CREAM[1]:l>6?CREAM[3]:l>-14?CREAM[2]:mix(CREAM[2],CREAM[1],.5);else if(m>25)c=COMB[0];else if(m>21)c=m>24?(l>0?GOLD[4]:GOLD[2]):l>0?GOLD[2]:GOLD[1];else c=COMB[0];p.set(x,y,c);}
    for(const s of[-1,1]){for(const y of[132,144,156])p.rect(cx+s*28.5-2,y,4,1,CREAM[1]);for(const[a,b]of[[15,112],[28.5,120]])p.line(cx+s*a-s*1,b-3,cx+s*a+s*2,b-7,CREAM[1]);}
    [['#7c3410',20,168,122],['#a85010',16.6,163,123.4],['#d87c18',13.4,158,125],['#f4a828',10.4,153,127],['#ffd050',7.6,149,129.5],['#fff0a0',5,146,132]].forEach(([c,r,b,yc],i,L)=>{for(let y=90;y<b;y++)for(let x=40;x<100;x++)if(arch(x,y,yc)<=r)p.set(x,y,c);
      const n=L[i+1];if(n)for(let y=n[2];y<b;y++)for(let x=40;x<100;x++){const t=(y-n[2])/(b-n[2]),w=lerp(n[1],r,t);if(Math.abs(x-cx)<=w)p.set(x,y,mix(c,'#ffe890',.42));}});
    p.ell(cx,139,2.6,5,'#ffffff');
    // keystone with a bee in it
    cell(p,69.5,87.5,9,'royal',{rim:GOLD,w:1.8});p.sprite(66,83,['.w....w.','.ww..ww.','.wwkkww.','..yyyy..','..kkkk..','..yyyy..','...kk...'],{w:'#ffffff',k:'#381420',y:'#ffd848'});
    // doorstep
    layer(p,p=>{for(const[y,w,h]of[[bot-2,24,4],[bot+2,29,4],[bot+6,34,4]]){p.rect(cx-w+.5,y,w*2,h,CREAM[2]);p.rect(cx-w+.5,y,w*2,1,CREAM[4]);p.rect(cx-w+.5,y+h-1,w*2,1,CREAM[1]);p.rect(cx+w*.5,y+1,w*.5,h-2,mix(CREAM[2],CREAM[1],.45));}
      p.rect(60,bot-2,20,12,PLUM[2]);for(let i=0;i<3;i++){p.rect(60,bot-2+i*4,20,1,PLUM[3]);p.rect(60,bot+1+i*4,20,1,PLUM[1]);}p.rect(60,bot-2,1,12,GOLD[3]);p.rect(79,bot-2,1,12,GOLD[2]);});
    shade(p,cx,bot+5,68,4);},
  live(p,o,f){const{cx,win,rose,bot}=HG,t=f/6*TAU;
    win.forEach(([x,y],i)=>{const on=(i*5+f)%6>1;hexlet(p,x,y,on?'#f8a828':'#b0600c',on?'#ffdc68':'#dc8c18',on?'#ffffff':'#ffd860');});
    rose.forEach(([x,y],i)=>cell(p,cx+x,60.5+y,8.2,i===0||(i+f)%6>1?'lit':'honey',{rim:CREAM,w:1.7}));
    for(const s of[-1,1]){const x=cx+s*53.5+.5;cell(p,x,68,7.4,'lit',{rim:GOLD,w:1.4});p.ell(x,69,2.4+(f%2)*.6,3,'#fff4b0');p.ell(x,69,1.2,2,'#ffffff');halo(p,x,68,17,17,'#ffe080',[['38',.6],['20',1]]);
      // honey running down beside the door
      const a=s<0?32:104;for(let y=112;y<bot-5;y++){const w=Math.sin(y*.22+s)>.2?6:5,x0=y<115?a+1:a,k=(y-f*4+(s>0?9:0))%24;p.rect(x0,y,y<115?3:w,1,HONEY[2]);p.set(x0,y,HONEY[3]);p.set(x0+(y<115?2:w-1),y,HONEY[1]);if(k<9)p.set(x0+1,y,'#fffbd0');if(k>12&&k<17)p.set(x0+3,y,HONEY[3]);}
      p.rect(a-1,111,7,2,CREAM[3]);p.rect(a-1,113,7,1,CREAM[1]);p.ell(a+2.5,bot-3,7,3,HONEY[0]);p.ell(a+2.5,bot-3.4,6,2.2,HONEY[2]);p.rect(a-1+(f%3)*2,bot-5,3,1,HONEY[4]);}
    // bees coming home; the far half of the ring passes behind
    for(let k=0;k<8;k++){const u=(k+f/6)/8,a=u*TAU,x=cx+Math.sin(a)*64,y=44-Math.cos(a)*15+Math.sin(a*3)*5,back=Math.cos(a)>0;p.behind=back;beelet(p,x,y,back?1:-1,f+k);p.behind=false;}
    for(let k=0;k<3;k++){const u=(k+f/6)/3;beelet(p,3+u*62,146-Math.sin(u*3)*22-u*8,1,f+k);}
    if(f%3===0)twinkle(p,58,8,2,'#ffffff');if(f%3===1)twinkle(p,86,27,1,'#ffffff');}});

// Six-sided pot of honey with the lid off, warm to stand beside. v1 is brimming over; royal:true holds royal jelly
thing('honey_cell',{w:1,h:1,variants:2,size:[28,30],frames:6,fps:5,light:{x:8,y:-14,r:40,c:'#ffc850',a:.9},paint(p,o,s){const L=o.royal?['#4c1450','#983880','#d868b8','#ffb0e4','#fff0fa']:['#a04808','#e08818','#fcb830','#ffe070','#fffbd8'],cx=13.5,cy=11,T=hex(cx,cy,11.4,.5,.62),y1=26;
    layer(p,p=>{for(let x=2;x<=25;x++){const u=(x-cx)/11.4,q=Math.abs(u)<=.5?0:(Math.abs(u)-.5)*2,yb=y1-q*6.1;p.rect(x,cy,1,Math.max(1,yb-cy),u<-.5?CREAM[3]:u<.5?CREAM[2]:CREAM[1]);p.set(x,yb-1,u<.5?CREAM[1]:CREAM[0]);p.set(x,yb-2,u<-.5?CREAM[2]:u<.5?mix(CREAM[2],CREAM[1],.5):CREAM[1]);}
      p.line(8,cy+7,8,y1-2,CREAM[4]);p.line(19,cy+7,19,y1-2,CREAM[0]+'90');
      p.poly(T,CREAM[4]);p.poly(hex(cx+.4,cy+.4,10.4,.5,.62),CREAM[3]);p.poly(hex(cx,cy,9,.5,.62),L[0]);p.poly(hex(cx,cy+1,8.6,.5,.56),L[2]);p.poly(hex(cx-1,cy+2,6,.5,.46),L[3]);
      // carved cell on the front
      if(s===0){p.sprite(10,18,['..aa..','.abba.','abccba','.abba.','..aa..'],{a:CREAM[1],b:L[2],c:L[4]});}
      else{for(const[x,y,h]of[[10,16,8],[11,16,10],[12,16,10],[13,16,6],[14,16,4],[21,13,5],[22,12,6],[4,12,3],[5,13,3]]){p.rect(x,y,1,h,L[x%3===1?3:2]);p.set(x,y+h-1,L[1]);}p.set(10,18,L[4]);p.set(10,19,L[4]);}});
    shade(p,cx,25,13,3);},
  live(p,o,f){const L=o.royal?['#ffb0e4','#fff0fa']:['#ffe070','#ffffff'],a=f/6*TAU;p.rect(8+Math.round(Math.sin(a)*1),9,5,1,L[1]);p.rect(7+Math.round(Math.sin(a)*1),10,2,1,L[1]);
    const b=[[17,13],[12,14],[19,10]];b.forEach(([x,y],i)=>{const k=(f+i*2)%6;if(k===0)p.set(x,y,L[1]);if(k===1){p.ell(x,y,1,.6,L[1]);}if(k===2){p.set(x-1,y,L[0]);p.set(x+1,y,L[0]);}});
    halo(p,13.5,12,14,12,o.royal?'#ff90d8':'#ffe070',[['40',.85],['24',1]]);}});
// A slow drip from the ceiling. o.len: how long the picture is (default 58). Nothing to bump into.
thing('honey_drip',{w:1,h:1,solid:false,size:o=>[24,o.len||58],frames:10,fps:8,zoff:2,light:{x:8,y:-8,r:18,c:'#ffc850',a:.45},paint(){},live(p,o,f){const H=o.len||58,y1=H-7,L=['#a04808','#d87c14','#f8ac28','#ffd860','#fffbd8'],S=Math.round((y1-8)*.42);
    // the puddle and its rings
    const r=f>=8?f-7:f<2?f+3:0;layer(p,p=>{p.ell(12,y1,9,3.6,L[1]);p.ell(12,y1-.6,8.2,2.8,L[2]);p.ell(9.5,y1-1.6,3.4,.8,L[4]);if(r){p.ring(12,y1-.4,1.6+r*1.4,.7+r*.45,L[3],1);if(r===1){p.set(9,y1-4,L[3]);p.set(15,y1-5,L[3]);}}},.45);
    // thread and drop: it swells, lets go, and springs back
    const g=f<6?f/5:0,len=S+(f<6?g*9:[4,1,-1,0][f-6]),w=y=>{const t=y/len;return t<.22?4.6*(1-t/.22)**1.6+1.5:1.5-t*.5+(t>.86?(t-.86)/.14*(f<6?1+g*1.8:.9):0);};
    layer(p,p=>{p.rect(4,0,16,2,L[2]);p.rect(6,2,12,1,L[2]);p.set(4,1,L[1]);for(let y=0;y<=len;y++){const q=w(y),x0=Math.round(12-q),x1=Math.round(12+q);p.rect(x0,y,Math.max(1,x1-x0),1,L[2]);p.set(x1-1,y,L[1]);if(x1-x0>2)p.set(x0,y,L[3]);}
      p.rect(5,0,7,1,L[4]);p.rect(8,1,2,3,L[4]);p.set(11,Math.round(len*.45),L[4]);p.set(11,Math.round(len*.45)+1,L[4]);if(f<6&&g>.3)p.set(11,Math.round(len)-1,L[4]);
      if(f>=6&&f<8){const y=lerp(S+12,y1-4,(f-5)/2.4);p.poly([[12.5,y-5],[15,y],[10,y]],L[2]);p.ell(12,y+1,2.4,2.4,L[2]);p.set(11,y,L[4]);p.set(11,y+1,L[4]);p.set(14,y+2,L[1]);}},.45);}});
// Column of the hall. v0 has lit cells all the way up, v1 a rope of honey; o.h sets the height in pixels (default 74)
thing('wax_pillar',{w:1,h:1,variants:2,size:o=>[30,o.h||74],frames:4,fps:4,light:o=>0,paint(p,o,s){const H=o.h||74,x=15;
    layer(p,p=>{slab(p,x,H-7,26,5,CREAM);slab(p,x,H-11,22,4,CREAM);hexcol(p,x,12,H-11,16,CREAM);slab(p,x,4,22,5,CREAM);slab(p,x,9,19,3,CREAM);dim(p,x-8,12,16,3,'50','#7c3010');dim(p,x-8,H-13,16,2,'30','#7c3010');
      p.rect(x-9,1,18,3,HONEY[2]);p.rect(x-8,1,8,1,HONEY[4]);drips(p,5,24,4,HONEY,o.seed||s+2,s?6:4);
      if(s){for(let y=8;y<H-12;y++){const q=Math.round(Math.sin(y*.17)*3);p.rect(x-3+q,y,5,1,HONEY[2]);p.set(x-3+q,y,HONEY[4]);p.set(x-2+q,y,HONEY[3]);p.set(x+1+q,y,HONEY[1]);}p.ell(x-1,H-11,6,2.4,HONEY[1]);p.ell(x-1,H-11.6,5.4,1.8,HONEY[2]);p.rect(x-4,H-13,3,1,HONEY[4]);}});
    shade(p,x,H-3,15,3);},
  live(p,o,f,s){const H=o.h||74;if(s===0)for(let y=22,i=0;y<H-18;y+=12,i++)cell(p,14.5,y,5.4,(i+f)%4?'lit':'honey',{rim:[CREAM[1],CREAM[1],CREAM[1],CREAM[2],CREAM[4]],w:1.1});
    else for(let y=10+f*3;y<H-14;y+=12){const q=Math.round(Math.sin(y*.17)*3);p.rect(13+q,y,2,3,HONEY[4]);}}});
OBJ.wax_pillar.light={x:8,y:-36,r:26,c:'#ffd070',a:.5};
/** A fat white bee grub, curled up. */
function grub(p,x,y,s=1,o={}){const G=['#a87c74','#dcc0a8','#f8ecd8','#fffaf0','#ffffff'],b=o.b||0;p.ball(x+4*s,y-2.4*s-b,3.4*s,3.6*s,G);p.ball(x+4.4*s,y+2*s,3.8*s,3.6*s,G);p.ball(x+.6*s,y+4*s,4*s,3.4*s,G);p.ball(x-3*s,y+1.6*s-b*.5,4*s,3.8*s,G);
  p.curve(x+7*s,y-.6*s,x+4*s,y,x+1.6*s,y-.4*s,G[1]);p.line(x+2*s,y+7*s,x+1.4*s,y+3*s,G[1]);}
// Nursery. v0 a grub asleep, v1 sealed for the big change, v2 almost a bee
thing('brood_cell',{w:1,h:1,variants:3,size:[28,40],frames:6,fps:3,light:{x:8,y:-16,r:26,c:'#ffd890',a:.7},paint(p,o,s){layer(p,p=>{slab(p,14,33,22,5,CREAM);p.poly([[7,28],[21,28],[24,34],[4,34]],CREAM[1]);p.poly([[7,28],[12,28],[10,34],[4,34]],CREAM[2]);cell(p,13.5,18,13.4,s===1?'cap':'dark',{w:2.4});
      if(s===1){p.ell(12,15,6,5,FILL.cap[3]+'80');for(const[x,y]of[[13,18],[9,20],[17,21],[13,24]])p.set(x,y,FILL.cap[1]);p.curve(8,13,12,9,17,11,'#ffffff');}});shade(p,14,36,13,2.6);},
  live(p,o,f,s){const b=f<3?0:.8;
    if(s===1){const h=f===4?-1:0;p.sprite(9,16+h,['kk...kk'],{k:'#a86838'});p.sprite(11,19+h,['k.k','.k.'],{k:'#a86838'});p.set(8,18+h,'#f8a890');p.set(16,18+h,'#f8a890');}
    else if(s===0){p.clip();grub(p,13,17,1,{b});p.unclip();const y=Math.round(17-b*.5);p.rect(8,y,2,1,'#8c4c3c');p.rect(12,y,2,1,'#8c4c3c');p.set(10,y+2,'#8c4c3c');p.set(7,y+2,'#ffa898');p.set(14,y+2,'#ffa898');}
    else{p.ball(13.5,23,6,5,['#8c5c10','#d89820','#fcd048','#ffec98','#fff8d0']);p.clip();p.rect(7,22,14,2,'#5c2810');p.rect(7,26,14,2,'#5c2810');p.unclip();p.ball(13.5,15-b,6.6,5.6,['#8c4c18','#d08c2c','#f8c860','#ffe8a8','#fff8dc']);const y=Math.round(15-b),o2=f===5;for(const x of[8,15]){if(o2)p.rect(x,y+1,3,1,'#2c1018');else{p.rect(x,y-1,3,4,'#2c1018');p.set(x,y-1,'#ffffff');p.set(x+1,y-1,'#ffffff');}}p.set(13,y+3,'#8c4c18');p.set(12,y+2,'#8c4c18');p.line(10,y-5,8,y-8,'#5c2810');p.line(17,y-5,19,y-8,'#5c2810');p.ell(6,24,2,3,'#ffffffb0');p.ell(21,24,2,3,'#ffffffb0');}
    if(s!==2){const k=f%6,x=20+Math.round(Math.sin(k)*1),y=8-k;if(k<5){p.rect(x,y,3,1,'#ffffff');p.set(x+1,y+1,'#ffffff');p.rect(x,y+2,3,1,'#ffffff');}}}});
// Honey deep enough to lose a shoe in
thing('honey_pool',{w:3,h:2,flat:true,size:[60,44],frames:6,fps:4,light:[{x:24,y:-14,r:44,c:'#ffc040',a:.7}],paint(p){const P=[[18,20,16,13],[38,18,18,13],[30,27,24,12]],at=(d,c,dy=0)=>{for(const[x,y,a,b]of P)p.ell(x,y+dy,a+d,b+d*.8,c);};
    layer(p,p=>{at(3,CREAM[1],1.6);at(3,CREAM[3]);at(2,CREAM[2],.8);at(.6,COMB[0],-.4);at(0,HONEY[1]);at(-1.4,HONEY[2],1.4);
      for(const[x,y,a,b]of[[2,24,4,3],[8,34,4,2.6],[56,14,3,3],[53,32,4,3],[22,41,5,2],[44,39,4,2]]){p.ell(x,y+.8,a,b,CREAM[1]);p.ell(x,y,a,b,CREAM[2]);p.ell(x-.6,y-.6,a-1.2,b-1,CREAM[4]);}});
    p.clip();p.unclip();},
  live(p,o,f){const t=f/6*TAU,s=Math.round(Math.sin(t));
    // broad soft lights that slide a little
    p.ell(20+s,16,9,4,HONEY[3]);p.ell(19+s,15,6,2.2,HONEY[4]);p.ell(41-s,28,11,3.4,HONEY[3]);p.ell(42-s,28.6,7,1.6,mix(HONEY[3],HONEY[4],.6));p.curve(30+s,12,40+s,8,50,15,HONEY[3]);p.curve(10,28-s,18,35,30,35+s,HONEY[3]);p.curve(12,28-s,18,33,27,34+s,HONEY[4]);
    [[33,20,0],[14,26,3],[48,20,2],[26,32,5]].forEach(([x,y,o2])=>{const k=(f+o2)%6;if(k<3){p.ell(x,y-k*.4,1.2+k*.6,.8+k*.5,HONEY[1]);p.ell(x,y-k*.4-.4,.6+k*.6,.4+k*.4,HONEY[3]);p.set(x-1,y-1-k*.4,'#ffffff');}else if(k===3){p.ring(x,y,3.4,1.8,HONEY[4],1);}});}});
})();
