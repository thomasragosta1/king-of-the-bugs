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
function flame(p,x,y,f,s=1){const w=[0,1,0,-1][f&3],h=(6+[0,1,2,1][f&3])*s,F=(k,c,m)=>{for(let j=0;j<h*m;j++){const t=j/(h*m),a=(t<.3?.55+t*1.5:1-(t-.3)*1.42)*k*s,q=x+w*t*t*1.4,l=Math.round(q-a),r=Math.round(q+a);p.rect(l,y-j,Math.max(1,r-l+1),1,c);}};F(2.3,'#ff9020',1);F(1.5,'#ffd840',.78);F(.8,'#ffffff',.5);}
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
    const g=f<6?f/5:0,len=S+(f<6?g*9:[4,1,-1,0][f-6]),w=y=>{const t=y/len;return t<.3?5*(1-t/.3)**1.8+1.4:1.4-t*.7;};
    layer(p,p=>{p.rect(4,0,16,2,L[2]);p.rect(6,2,12,1,L[2]);p.set(4,1,L[1]);for(let y=0;y<=len;y++){const q=w(y),x0=Math.round(12-q),x1=Math.round(12+q);p.rect(x0,y,Math.max(1,x1-x0),1,L[2]);p.set(x1-1,y,L[1]);if(x1-x0>2)p.set(x0,y,L[3]);}
      p.rect(5,0,7,1,L[4]);p.rect(8,1,2,3,L[4]);p.set(11,Math.round(len*.45),L[4]);p.set(11,Math.round(len*.45)+1,L[4]);const B=f<6?1.2+g*1.7:1;p.ell(12,len,B,B*1.25,L[2]);p.ell(12-B*.3,len-B*.3,B*.5,B*.6,L[3]);p.set(12-B*.5,len-B*.5,L[4]);p.set(12+B*.6,len+B*.6,L[1]);
      if(f>=6&&f<8){const y=lerp(S+12,y1-4,(f-5)/2.4);p.poly([[12.5,y-5],[15,y],[10,y]],L[2]);p.ell(12,y+1,2.4,2.4,L[2]);p.set(11,y,L[4]);p.set(11,y+1,L[4]);p.set(14,y+2,L[1]);}},.45);}});
// Column of the hall. v0 has lit cells all the way up, v1 a rope of honey; o.h sets the height in pixels (default 74)
thing('wax_pillar',{w:1,h:1,variants:2,size:o=>[30,o.h||74],frames:4,fps:4,light:o=>0,paint(p,o,s){const H=o.h||74,x=15;
    layer(p,p=>{slab(p,x,H-7,26,5,CREAM);slab(p,x,H-11,22,4,CREAM);hexcol(p,x,12,H-11,16,CREAM);slab(p,x,4,22,5,CREAM);slab(p,x,9,19,3,CREAM);dim(p,x-8,12,16,3,'50','#7c3010');dim(p,x-8,H-13,16,2,'30','#7c3010');
      p.rect(x-9,1,18,3,HONEY[2]);p.rect(x-8,1,8,1,HONEY[4]);drips(p,5,24,4,HONEY,o.seed||s+2,s?6:4);
      if(s){for(let y=8;y<H-12;y++){const q=Math.round(Math.sin(y*.17)*3);p.rect(x-3+q,y,5,1,HONEY[2]);p.set(x-3+q,y,HONEY[4]);p.set(x-2+q,y,HONEY[3]);p.set(x+1+q,y,HONEY[1]);}p.ell(x-1,H-11,6,2.4,HONEY[1]);p.ell(x-1,H-11.6,5.4,1.8,HONEY[2]);p.rect(x-4,H-13,3,1,HONEY[4]);}});
    shade(p,x,H-3,15,3);},
  live(p,o,f,s){const H=o.h||74;if(s===0)for(let y=22,i=0;y<H-18;y+=12,i++){const on=(i+f)%4;hexlet(p,14,y,on?'#f8a828':'#c87010',on?'#ffdc68':'#e89820','#ffffff',CREAM[0]);}
    else for(let y=10+f*3;y<H-14;y+=12){const q=Math.round(Math.sin(y*.17)*3);p.rect(13+q,y,2,3,HONEY[4]);}}});
OBJ.wax_pillar.light={x:8,y:-36,r:26,c:'#ffd070',a:.5};
/** A fat white bee grub, curled up. */
function grub(p,x,y,s=1,o={}){const G=['#a87c74','#dcc0a8','#f8ecd8','#fffaf0','#ffffff'],b=o.b||0;p.ball(x+4*s,y-2.4*s-b,3.4*s,3.6*s,G);p.ball(x+4.4*s,y+2*s,3.8*s,3.6*s,G);p.ball(x+.6*s,y+4*s,4*s,3.4*s,G);p.ball(x-3*s,y+1.6*s-b*.5,4*s,3.8*s,G);
  p.curve(x+7*s,y-.6*s,x+4*s,y,x+1.6*s,y-.4*s,G[1]);p.line(x+2*s,y+7*s,x+1.4*s,y+3*s,G[1]);}
// Nursery. v0 a grub asleep, v1 sealed for the big change, v2 almost a bee
thing('brood_cell',{w:1,h:1,variants:3,size:[28,40],frames:6,fps:3,light:{x:8,y:-16,r:26,c:'#ffd890',a:.7},paint(p,o,s){layer(p,p=>{slab(p,14,33,22,5,CREAM);p.poly([[7,28],[21,28],[24,34],[4,34]],CREAM[1]);p.poly([[7,28],[12,28],[10,34],[4,34]],CREAM[2]);cell(p,13.5,18,13.4,s===1?'cap':'dark',{w:2.6,rim:COMB.slice(1)});
      if(s===1){p.ell(12,15,6,5,FILL.cap[3]+'80');for(const[x,y]of[[13,18],[9,20],[17,21],[13,24]])p.set(x,y,FILL.cap[1]);p.curve(8,13,12,9,17,11,'#ffffff');}});shade(p,14,36,13,2.6);},
  live(p,o,f,s){const b=f<3?0:.8;
    if(s===1){const h=f===4?-1:0;p.sprite(9,16+h,['kk...kk'],{k:'#a86838'});p.sprite(11,19+h,['k.k','.k.'],{k:'#a86838'});p.set(8,18+h,'#f8a890');p.set(16,18+h,'#f8a890');}
    else if(s===0){p.clip();grub(p,13,17,1,{b});p.unclip();const y=Math.round(17-b*.5);p.rect(8,y,2,1,'#8c4c3c');p.rect(12,y,2,1,'#8c4c3c');p.set(10,y+2,'#8c4c3c');p.set(7,y+2,'#ffa898');p.set(14,y+2,'#ffa898');}
    else{p.ball(13.5,23,6,5,['#8c5c10','#d89820','#fcd048','#ffec98','#fff8d0']);p.clip();p.rect(7,22,14,2,'#5c2810');p.rect(7,26,14,2,'#5c2810');p.unclip();p.ball(13.5,15-b,6.6,5.6,['#8c4c18','#d08c2c','#f8c860','#ffe8a8','#fff8dc']);const y=Math.round(15-b),o2=f===5;for(const x of[8,15]){if(o2)p.rect(x,y+1,3,1,'#2c1018');else{p.rect(x,y-1,3,4,'#2c1018');p.set(x,y-1,'#ffffff');p.set(x+1,y-1,'#ffffff');}}p.set(13,y+3,'#8c4c18');p.set(12,y+2,'#8c4c18');p.line(10,y-5,8,y-8,'#5c2810');p.line(17,y-5,19,y-8,'#5c2810');p.ell(6,24,2,3,'#ffffffb0');p.ell(21,24,2,3,'#ffffffb0');}
    if(s!==2){const k=f%6,x=20+Math.round(Math.sin(k)*1),y=8-k;if(k<5){p.rect(x,y,3,1,'#ffffff');p.set(x+1,y+1,'#ffffff');p.rect(x,y+2,3,1,'#ffffff');}}}});
// Honey deep enough to lose a shoe in
thing('honey_pool',{w:3,h:2,flat:true,oy:2,size:[66,50],frames:6,fps:4,light:[{x:24,y:-14,r:44,c:'#ffc040',a:.7}],paint(p){const P=[[18,20,16,13],[38,18,18,13],[30,27,24,12]],at=(d,c,dy=0)=>{for(const[x,y,a,b]of P)p.ell(x,y+dy,a+d,b+d*.8,c);};
    p.at(3,2);layer(p,p=>{p.at(3,2);at(3,CREAM[1],1.6);at(3,CREAM[3]);at(2,CREAM[2],.8);at(.6,COMB[0],-.4);at(0,HONEY[1]);at(-1.4,HONEY[2],1.4);
      for(const[x,y,a,b]of[[4,31,5,3.4],[10,37,4,2.4],[56,13,4,3],[50,37,5,3],[41,40,3,1.8]]){p.ell(x,y+.8,a,b,CREAM[1]);p.ell(x,y,a,b,CREAM[2]);p.ell(x-.6,y-.6,a-1.2,b-1,CREAM[4]);}});
  },
  live(p,o,f){p.at(3,2);const t=f/6*TAU,s=Math.round(Math.sin(t));
    // broad soft lights that slide a little
    p.ell(20+s,16,9,4,HONEY[3]);p.ell(19+s,15,6,2.2,HONEY[4]);p.ell(41-s,28,11,3.4,HONEY[3]);p.ell(42-s,28.6,7,1.6,mix(HONEY[3],HONEY[4],.6));p.curve(30+s,12,40+s,8,50,15,HONEY[3]);p.curve(10,28-s,18,35,30,35+s,HONEY[3]);p.curve(12,28-s,18,33,27,34+s,HONEY[4]);
    [[33,20,0],[14,26,3],[48,20,2],[26,32,5]].forEach(([x,y,o2])=>{const k=(f+o2)%6;if(k<3){p.ell(x,y-k*.4,1.2+k*.6,.8+k*.5,HONEY[1]);p.ell(x,y-k*.4-.4,.6+k*.6,.4+k*.4,HONEY[3]);p.set(x-1,y-1-k*.4,'#ffffff');}else if(k===3){p.ring(x,y,3.4,1.8,HONEY[4],1);}});}});
// The Queen's seat, grown rather than built. Step up on the carpet (bottom middle) and stand at the seat.
// queen:true paints her in, life size, looking left (left out: put her there as a person at the seat).
const TQ={W:112,H:128,cx:55.5,cy:50,r:8.8};TQ.cells=[];for(let j=-2;j<=2;j++){const n=5-Math.abs(j);for(let i=0;i<n;i++)TQ.cells.push([(i-(n-1)/2)*TQ.r*1.732,j*TQ.r*1.5,Math.max(Math.abs(j),Math.round(Math.abs(i-(n-1)/2)+Math.abs(j)/2)),i===0||i===n-1]);}
thing('throne_queen',{w:5,h:3,seat:[2,1],solid:['#####','##.##','##.##'],size:[TQ.W,TQ.H],frames:6,fps:6,
  light:[{x:40,y:-78,r:58,c:'#ffd070',a:1},{x:4,y:-30,r:24,c:'#ffc050',a:.6},{x:76,y:-30,r:24,c:'#ffc050',a:.6}],
  paint(p){const{cx,cy}=TQ;
    // sunburst of gold spikes
    layer(p,p=>{for(let i=-8;i<=8;i+=2){const a=i*.2,R=50,c=Math.sin(a),d=-Math.cos(a),n=3.4;p.poly([[cx+c*20-d*n,cy+d*20+c*n],[cx+c*R,cy+d*R],[cx+c*20,cy+d*20]],GOLD[i<4?3:2]);p.poly([[cx+c*20+d*n,cy+d*20-c*n],[cx+c*R,cy+d*R],[cx+c*20,cy+d*20]],GOLD[i<-3?2:1]);}for(let i=-8;i<=8;i+=2){const a=i*.2;p.ball(cx+Math.sin(a)*49,cy-Math.cos(a)*49+1,1.8,1.8,GOLD);}});
    // platform of pale wax, bowls either side
    layer(p,p=>{slab(p,cx+.5,118,96,8,CREAM);slab(p,cx+.5,110,86,8,CREAM);for(let x=17;x<96;x+=9)if(Math.abs(x-cx)>17)hexlet(p,x,114.5,'#e89820','#fcc850','#ffffff',CREAM[0],0);});
    // back of the throne: the comb itself
    layer(p,p=>{for(const[x,y]of TQ.cells)p.poly(hex(cx+x,cy+y,TQ.r+2),COMB[2]);for(const[x,y]of TQ.cells)if(x<0||y<0)p.poly(hex(cx+x-.6,cy+y-.6,TQ.r+1.4),COMB[4]);});
    // seat block, arms, cushions
    layer(p,p=>{p.rect(32,84,48,28,CREAM[1]);p.rect(32,84,46,27,CREAM[2]);
      p.poly(hex(cx,75,20),GOLD[1]);p.poly(hex(cx-.5,74.5,19),GOLD[3]);p.poly(hex(cx,75,17.4),PLUM[0]);p.poly(hex(cx,75.4,16.6),PLUM[2]);p.poly(hex(cx-2,73,12),PLUM[3]);for(const[x,y]of[[0,64],[-8,70],[8,70],[0,77],[-8,83],[8,83]]){p.set(cx+x,y,GOLD[3]);p.set(cx+x+1,y+1,PLUM[1]);p.set(cx+x,y+1,PLUM[1]);}
      p.rect(38,94,36,8,PLUM[2]);p.rect(37,95,38,5,PLUM[2]);p.rect(39,94,34,2,PLUM[4]);p.rect(38,96,30,2,PLUM[3]);p.rect(37,100,38,3,PLUM[1]);p.rect(36,103,40,2,GOLD[3]);p.rect(36,105,40,1,GOLD[1]);p.rect(36,106,40,6,PLUM[2]);for(let x=36;x<76;x+=5){p.rect(x+4,106,1,6,PLUM[1]);p.set(x+2,111,GOLD[3]);}
      for(const s of[-1,1]){const x=cx+.5+s*25;hexcol(p,x,84,112,12,CREAM);slab(p,x,80,16,5,CREAM);p.ball(x,75,6.6,6,GOLD);p.ell(x-3,75,1.8,2.6,'#3c1420');p.ell(x+2.6,75,1.8,2.6,'#3c1420');p.set(x-4,74,'#ffffff');p.set(x+2,74,'#ffffff');p.line(x-2,70,x-4,66,GOLD[1]);p.line(x+2,70,x+4,66,GOLD[1]);p.set(x,79,GOLD[0]);}});
    // steps and carpet
    layer(p,p=>{for(const[y,w]of[[111,20],[116,24],[121,28]]){p.rect(cx-w+.5,y,w*2,5,CREAM[2]);p.rect(cx-w+.5,y,w*2,1,CREAM[4]);p.rect(cx-w+.5,y+4,w*2,1,CREAM[1]);p.rect(46,y,20,5,PLUM[2]);p.rect(46,y,20,1,PLUM[4]);p.rect(46,y+4,20,1,PLUM[1]);p.rect(46,y,1,5,GOLD[3]);p.rect(65,y,1,5,GOLD[2]);}});
    for(const s of[-1,1])layer(p,p=>{const x=cx+.5+s*39;p.rect(x-2,108,5,8,GOLD[1]);p.rect(x-2,108,2,8,GOLD[3]);p.ell(x,115,6,2,GOLD[2]);p.ball(x,103,9,6,GOLD);p.rect(x-10,95,21,5,null);p.ell(x,100,9.4,3,GOLD[3]);p.ell(x,100,8,2,HONEY[2]);});
    // a little crown where the rays meet
    layer(p,p=>{const y=cy-30;p.poly([[cx-9,y+3],[cx-12,y-8],[cx-5,y-3],[cx+.5,y-13],[cx+6,y-3],[cx+13,y-8],[cx+10,y+3]],GOLD[2]);p.poly([[cx-9,y+3],[cx-12,y-8],[cx-5,y-3],[cx+.5,y-13],[cx+.5,y+3]],GOLD[3]);p.rect(cx-8.5,y+1,18,3,GOLD[1]);p.rect(cx-8.5,y+1,18,1,GOLD[4]);for(const[a,b]of[[-12,-9],[0,-14],[12,-9]])p.ball(cx+a+.5,y+b,1.6,1.6,GOLD,{spec:true});hexlet(p,cx+.5,y-1,PLUM[2],PLUM[3],'#ffffff',PLUM[0],0);});
    shade(p,cx,124,54,3.4);},
  live(p,o,f){const{cx,cy,cells}=TQ,t=f/6*TAU,keep=p.d.slice();
    for(const[x,y,d,e]of cells){if(y>10&&Math.abs(x)<17)continue;const v=Math.sin(t-d*1.7);cell(p,cx+x,cy+y,TQ.r-.2,d===0?'lit':d===2&&e&&y!==0&&Math.abs(y)>20?'royal':v>-.1?'lit':'honey',{rim:CREAM,w:1.7});}
    p.ell(cx,cy+1,3+(f%3===0?.6:0),3.6,'#fffbd4');p.ell(cx,cy+1,1.6,2.2,'#ffffff');
    // the crown sits over the top cells
    for(let y=4;y<cy-24;y++)for(let x=40;x<72;x++){const i=y*p.w+x;if(y<cy-25&&keep[i]>>>24&&Math.abs(x-cx)<10&&y>cy-32)p.d[i]=keep[i];}
    for(const s of[-1,1]){const x=Math.round(cx+.5+s*39);for(let y=60;y<100;y++){const k=(y-f*4+(s>0?11:0)+48)%24;p.rect(x-1,y,3,1,HONEY[2]);p.set(x-1,y,k<10?HONEY[4]:HONEY[3]);p.set(x+1,y,HONEY[1]);}p.ell(x,100,3+(f%3),1.2,HONEY[4]);p.ell(x,100,1.4,.6,HONEY[3]);}
    if(o.queen){const q=bugPx('queenbee',f<3?0:1);p.behind=false;p.stamp(q,Math.round(cx-30),48);}
    const T=[[20,18],[90,24],[55,3],[12,40],[99,44]][f%5];if(f<5)twinkle(p,T[0],T[1],2,'#ffffff');}});
// Marble guard of the Hive, twice life size, resting on a sword shaped like a sting. The eyes follow you.
thing('bee_guard_statue',{w:1,h:1,size:[46,64],frames:8,fps:3,light:{x:8,y:-44,r:18,c:'#ffc850',a:.5},paint(p,o){const S=['#8c6458','#bc9c88','#e6d2b8','#faf0dc','#ffffff'],cx=22.5;
    for(const s of[-1,1])layer(p,p=>{const r=s<0?[S[1],S[2],S[3],S[4]]:[S[0],S[1],S[2],S[3]],X=x=>cx+s*x;p.poly([[X(3),32],[X(15),33],[X(18),39],[X(13),45],[X(4),41]],r[1]);p.line(X(5),35,X(14),40,r[0]);
      p.poly([[X(3),29],[X(9),18],[X(17),9],[X(21),10],[X(21),19],[X(16),29],[X(6),35]],r[2]);p.line(X(5),30,X(19),12,r[1]);p.line(X(8),29,X(19),18,r[1]);p.line(X(10),30,X(16),26,r[1]);p.line(X(9),18,X(17),9,r[3]);});
    layer(p,p=>{for(const s of[-1,1]){p.limb([[cx+s*4,42],[cx+s*7.5,46],[cx+s*6.5,53]],2.2,2,S);p.rect(cx+s*7-2.5,52,5,2,S[s<0?3:1]);}
      p.ball(cx,41,7,8,S);p.clip();for(const y of[37,42,47]){p.rect(15,y,15,2,GOLD[2]);p.rect(15,y,5,2,GOLD[3]);p.rect(26,y,4,2,GOLD[1]);}p.unclip();
      p.ball(cx,30,8.4,6,S);for(let i=-3;i<=3;i++)p.rect(cx+i*2-.5,25.5+Math.abs(i)*.5,1,2,S[i<1?4:2]);
      for(const s of[-1,1])p.curve(cx+s*4,12,cx+s*6,7,cx+s*12,7,S[s<0?3:1],1.4);p.ball(cx,18,8.6,6.8,S);
      for(const s of[-1,1]){p.ell(cx+s*5,19,2.4,3.2,'#6c2c10');p.ell(cx+s*5,19.4,1.5,2.4,'#c87010');}p.rect(cx-1.5,23,4,1,S[0]);
      p.rect(cx-7,12,15,3,GOLD[2]);p.rect(cx-7,12,15,1,GOLD[4]);p.rect(cx+4,13,4,2,GOLD[1]);p.poly([[cx-3,12],[cx-3,5],[cx+1,2],[cx+5,5],[cx+4,12]],PLUM[2]);p.poly([[cx-3,12],[cx-3,5],[cx+1,2],[cx+.5,12]],PLUM[3]);p.set(cx-1,6,PLUM[4]);});
    layer(p,p=>{p.poly([[cx-2.5,35],[cx+3.5,35],[cx+3,49],[cx+.5,55],[cx-2,49]],'#e8d8c8');p.poly([[cx-2.5,35],[cx+.5,35],[cx+.5,55],[cx-2,49]],'#ffffff');p.rect(cx+2,35,1,14,'#b49c98');p.rect(cx-5.5,33,12,2,GOLD[2]);p.rect(cx-5.5,33,12,1,GOLD[4]);p.rect(cx-.5,29,2,4,PLUM[1]);p.ball(cx+.3,28,1.8,1.8,GOLD);
      p.limb([[cx-8,28],[cx-8,33],[cx-2,32]],1.7,1.6,S);p.limb([[cx+8,28],[cx+8,33],[cx+3,32]],1.7,1.6,S.map((c,i)=>S[Math.max(0,i-1)]));});
    layer(p,p=>{slab(p,cx+.5,53,24,3,S);p.rect(cx-10,56,21,3,S[2]);p.rect(cx-10,56,6,3,S[3]);p.rect(cx+5,56,6,3,S[1]);slab(p,cx+.5,58,28,5,S);hexlet(p,cx+.5,60,'#f8a828','#ffd860','#fff',S[0],0);});shade(p,cx,61,18,2.6);},
  live(p,o,f){if(f===6)return;const d=o.flip?1:0;for(const x of[17,27]){p.rect(x+d,18,2,3,'#ffc040');p.set(x+d,18,'#fff4b0');}}});
/** One candle: cream wax with runs down the side. x = middle, y = foot. */
function candle(p,x,y,w,h,sd=1){for(let i=0;i<w;i++)p.rect(x-w/2+i,y-h,1,h,CREAM[i<w*.3?4:i<w*.68?3:2]);p.rect(x-w/2,y-h,w,1,HONEY[3]);p.rect(x-w/2+1,y-h,w-2,1,HONEY[2]);for(let i=0;i<w;i+=2){const L=2+Math.floor(hash2(i,sd,7)*h*.45);p.rect(x-w/2+i,y-h,1,L,CREAM[4]);p.set(x-w/2+i,y-h+L,CREAM[1]);}p.rect(x-w/2+w-1,y-h+1,1,h-1,CREAM[1]);p.rect(x-.5,y-h-2,1,2,'#5c2c24');}
const CANDLES=[[[13,28,6,14]],[[8,28,5,8],[18,29,5,6],[13,28,6,13]],[[13,28,10,6]]];
thing('wax_candle',{w:1,h:1,variants:3,size:[26,36],frames:4,fps:8,light:{x:8,y:-20,r:48,c:'#ffcc70',a:1,flicker:1},paint(p,o,s){layer(p,p=>{p.ell(13,29.6,10,3.4,GOLD[1]);p.ell(13,28.6,10,3.2,GOLD[2]);p.ell(12.6,28.2,8.6,2.2,GOLD[3]);p.ell(13,28.6,7,1.6,HONEY[2]);if(s===0){p.ring(23,28,2,2.4,GOLD[2],1);}for(const[x,y,w,h]of CANDLES[s])candle(p,x,y,w,h,x+s);});shade(p,13,31,12,2.4);},
  live(p,o,f,s){CANDLES[s].forEach(([x,y,w,h],i)=>{const S=s===2?1.25:i===0&&s===0?1.15:.9;halo(p,x,y-h-5,9,10,'#ffe080',[['30',.6],['1c',1]]);flame(p,x-.5,y-h-3,f+i,S);});}});
// Stained-glass cell for a back wall: put it on the lower of the two wall rows
thing('honey_wall_window',{w:2,h:1,size:[38,36],oy:-3,frames:6,fps:3,light:[{x:16,y:-16,r:40,c:'#ffd878',a:1}],paint(p){layer(p,p=>{for(const[x,y]of[[5,28],[32,28],[5,6],[32,6]])cell(p,x,y,5,'honey',{rim:COMB.slice(1),w:1.3});cell(p,18.5,17,16,'honey',{rim:CREAM,w:2.6});});},
  live(p,o,f){const cx=18.5,cy=17,C=[['#ffe890','#ffc840'],['#ffb0dc','#d868b0'],['#fff8d8','#ffdc68'],['#ffd060','#f0981c']];for(let y=2;y<33;y++)for(let x=4;x<34;x++){const m=hexm(x-cx,y-cy);if(m>13)continue;const a=((Math.atan2(y-cy,x-cx)/TAU+1.0833)*6)%6,i=Math.floor(a),e=Math.min(a-i,i+1-a)*Math.hypot(x-cx,y-cy);if(m<6.4){p.set(x,y,m>5.4?'#8c4c20':m>3?'#ffdc60':'#fffbd8');continue;}if(e<.62||m>12.2){p.set(x,y,'#8c4c20');continue;}
      const c=C[[0,1,2,0,1,3][i]],g=((x+y*1.4+f*9)%54)<9;p.set(x,y,g?'#ffffff':m>9.6?c[1]:c[0]);}
    p.sprite(16,14,['ww.ww','.wkw.','.yky.','.kyk.','..y..'],{w:'#ffffff',k:'#6c2c10',y:'#f8a828'});}});
// Larder in a comb: honey, pollen, a book, somebody's cup
thing('comb_shelf',{w:2,h:1,size:[44,50],paint(p){const X=[8.5,21.5,34.5],Y=[10,21.3,32.6],R=COMB.slice(1);
    layer(p,p=>{for(const y of[Y[0],Y[2]])for(const x of X)p.poly(hex(x,y,9),COMB[2]);for(const x of[15,28])p.poly(hex(x,Y[1],9),COMB[2]);p.rect(1,38,42,8,COMB[2]);p.rect(1,43,42,4,COMB[1]);slab(p,22,41,42,4,CREAM);
      const C=[[X[0],Y[0]],[X[1],Y[0]],[X[2],Y[0]],[15,Y[1]],[28,Y[1]],[X[0],Y[2]],[X[1],Y[2]],[X[2],Y[2]]];
      C.forEach(([x,y],i)=>{cell(p,x,y,7.6,'dark',{rim:R,w:1.4});const a=Math.round(x-3),b=Math.round(y-2);const jar=(c,d,e)=>p.sprite(a,b-2,['.cccc.','.nnnn.','dwddde','dwddde','ddddde','.ddee.'],{c:'#fffaf0',n:'#c8a078',d:c,e:d,w:e});
        if(i===0||i===4||i===7)jar('#f8b030','#c06c10','#fff4b0');else if(i===2)jar('#d868b0','#8c2c80','#ffd0ec');else if(i===5)jar('#f8d860','#c89020','#ffffff');
        else if(i===1){for(const[q,c]of[[0,'#58a0b8'],[2,'#d85868'],[4,'#78a858']]){p.rect(a+q,b-1+(q===4?1:0),2,q===4?5:6,c);p.set(a+q,b,'#fff4dc');}}
        else if(i===3){for(const[q,w,c]of[[1.5,3,'#f8c840'],[4.5,3,'#f0a030'],[3,1,'#ffe070']])p.ball(a+q,b+w,1.7,1.7,c);}
        else p.sprite(a,b,['wwww..','wvvwww','wvvw.w','wwwwww','.www..'],{w:'#fffaf0',v:'#70b0c8'});});
      p.rect(13,37,3,2,CREAM[3]);});
    shade(p,22,46,21,2.4);}});

// ══ 3. FORMICA, POP. ELEVEN MILLION ═══════════════════════════
const MUD=['#5a2e2c','#94563c','#cc8c5a','#eabb86','#fde4b8'],CLAYM=['#54262c','#8c4236','#c06848','#e29870','#fbcca4'],LEAFR=['#1c4c38','#2f7c3c','#58ac40','#94d458','#d8f490'],RUST=['#3c1018','#7c2420','#b8442c','#e47c4c','#ffc898'],PETAL=['#7c1c44','#b83058','#e85c70','#ff9c94','#ffdccc'],
  LIT=['#e08c28','#ffcc50','#fff2a8'],GLOOM='#4c2630';
/** Ant in the distance, 6×3 plus an optional cut of leaf. d=-1 walks left, f steps the legs. */
const ANTS=[['aa..hn','aatthh','l.l.l.'],['aa..h.','aatthn','.l.l.l']];
function antlet(p,x,y,d=1,f=0,leaf=0,c='#a83c28'){const R=ANTS[f&1],w=6;x=Math.round(x)-3;y=Math.round(y)-2;p.sprite(x,y,R.map(r=>d<0?[...r].reverse().join(''):r),{a:c,t:'#7c2420',h:mix(c,'#ffb080',.25),n:'#3c1018',l:'#3c1018'});
  if(leaf){const G=leaf===2?PETAL:LEAFR,q=x+(d>0?0:1);p.rect(q+1,y-1,4,1,G[1]);p.rect(q,y-3,5,2,G[2]);p.rect(q+1,y-4,3,1,G[3]);p.set(q+2,y-3,G[4]);}}
/** Round-headed doorway in a lip of mud, warm inside. x = middle, y = threshold. */
function hole(p,x,y,w,h,R=MUD,lamp=1){const H=w/2,arch=(k,c)=>{for(let j=0;j<h+k;j++){const t=j<H+k?Math.sqrt(Math.max(0,1-((H+k-j)/(H+k))**2)):1,q=(H+k)*t;const l=Math.round(x-q),r=Math.round(x+q);p.rect(l,y-h-k+j,r-l,1,typeof c==='function'?c(j):c);}};
  arch(2.4,R[1]);for(let j=0;j<h+2;j++){const t=j<H+2?Math.sqrt(Math.max(0,1-((H+2-j)/(H+2))**2)):1,q=(H+2)*t,l=Math.round(x-q),r=Math.round(x+q);p.rect(l,y-h-2+j,r-l,1,R[2]);p.rect(l,y-h-2+j,Math.min(2,r-l),1,R[4]);if(j<2)p.rect(l,y-h-2+j,r-l,1,R[4]);}
  arch(0,'#3c1a24');if(lamp){const k=w*.5;p.poly([[x-k*.62,y],[x-k*.62,y-h*.45],[x,y-h*.78],[x+k*.62,y-h*.45],[x+k*.62,y]],'#8c4024');p.poly([[x-k*.34,y],[x-k*.34,y-h*.32],[x,y-h*.55],[x+k*.34,y-h*.32],[x+k*.34,y]],'#f0a040');}}
/** Leaf seen from the side or as an awning, tip to the right: base (x,y), length L, half-width w, angle a. */
function leafy(p,x,y,L,w,a=0,R=LEAFR,sag=0){const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u-s*v,y+s*u+c*v+sag*(u/L)**2*L];for(let u=0;u<=L;u+=.5){const t=u/L,q=w*Math.sin(Math.PI*Math.pow(t,.72))*(t<.98?1:0);for(let v=-q;v<=q;v+=.5){const[X,Y]=at(u,v);const side=v*c-(0)*s<0;p.set(X,Y,v<-q+.9?R[4]:side?R[3]:R[2]);}}
  for(let u=L*.16;u<L*.86;u+=Math.max(3.4,L*.17)){const q=w*Math.sin(Math.PI*Math.pow(u/L,.72))*.8;for(const k of[-1,1]){const[A,B]=at(u,0),[C,D]=at(u+q*.7,k*q);p.line(A,B,C,D,k<0?R[2]:R[1]);}}const[E,F]=at(L*.97,0);let px=x,py=y;for(let u=0;u<=L*.97;u+=2){const[X,Y]=at(u,0);p.line(px,py,X,Y,R[1]);px=X;py=Y;}}
/** Lumpy round mud wall between y0 and y1; prof(y) is the half-width. */
function mudwall(p,cx,y0,y1,prof,R=MUD,sd=1){for(let y=Math.round(y0);y<=y1;y++){const w=prof(y)+(vnoise(y/7,sd,3)-.5)*2.4;for(let x=Math.ceil(cx-w);x<=cx+w;x++){const u=(x-cx)/w,z=Math.sqrt(Math.max(0,1-u*u)),l=.18+z*.52-u*.3;p.set(x,y,R[clamp(Math.floor(l*5.3),0,4)]);}}}
/** Tiny window: lit or not. */
const pane=(p,x,y,on,w=3,h=4)=>{x=Math.round(x);y=Math.round(y);p.rect(x-1,y-1,w+2,h+2,on?MUD[1]:MUD[0]);p.rect(x-1,y+h,w+2,1,MUD[4]);p.rect(x,y,w,h,on?LIT[1]:GLOOM);if(on){p.rect(x,y,w,1,LIT[0]);p.set(x,y+1,LIT[2]);p.set(x,y+2,LIT[2]);}else p.set(x,y,'#7c4a48');};
/** Leaf pennant on a twig */
function leafflag(p,x,y,f,R=PETAL,H=12){p.rect(x,y-H,1,H,WOOD[1]);const k=[0,1,2,1][f&3];for(let i=0;i<11;i++){const w=3-Math.abs(i-4)*.42,yy=y-H+3+Math.round(Math.sin(i*.6-k*1.1)*1.1*(i/10));p.rect(x+1+i,yy-w*.8,1,Math.max(1,Math.round(w*1.7)),R[i<4?3:2]);p.set(x+1+i,yy-w*.8,R[4]);}}

// Mud skyscraper. v0 the ramp tower, v1 the organ pipes, v2 the stack with the dew tank. Door in the second column.
const AT={W:98,H:172,b:166};
AT.p0=y=>lerp(12,33,Math.pow(clamp((y-30)/136,0,1),.8));
AT.ramp=(k,u)=>{const P=27,y=AT.b-4-P*k-(Math.asin(clamp(u,-1,1))/Math.PI+.5)*P*.62;return y+Math.sqrt(Math.max(0,1-u*u))*3;};
AT.spot=(k,u,ex=2)=>{let y=AT.ramp(k,u);const w=AT.p0(y)+ex;return[48.5+u*w,y,w];};
AT.pipes=[[-17,66,13,CLAYM],[21,84,12,MUD],[13,44,12,CLAYM],[-3,16,15,MUD],[30,116,9,CLAYM],[-29,112,10,MUD]];
AT.stack=[[0,132,166,33,MUD],[-3,104,132,27,CLAYM],[4,80,104,24,MUD],[-2,56,80,19,CLAYM],[2,40,56,14,MUD]];
AT.w=[[],[],[]];
for(let k=0;k<5;k++)for(let a=-1.05;a<1.1;a+=.42){const u=Math.sin(a),[x,y]=AT.spot(k,u,-1);if(y-13<34)continue;if(k===0&&Math.abs(x-40)<13)continue;AT.w[0].push([x-1.5,y-13,Math.abs(a)>.8?2:3]);if(k<3&&Math.abs(a)<.9)AT.w[0].push([x-1.5,y-20+0,Math.abs(a)>.8?2:3]);}
AT.pipes.forEach(([dx,t,w],i)=>{for(let y=t+(i===3?20:12);y<(i>3?146:i===3?138:132);y+=9)for(const q of w>11?[-5,1.5]:[-2])AT.w[1].push([48.5+dx+q,y,3]);});
AT.stack.forEach(([dx,a,b,w],i)=>{for(let y=a+9;y<b-5;y+=9)for(let x=-w+6;x<w-5;x+=6.4)if(!(i===0&&Math.abs(dx+x+8.5)<12&&y>140))AT.w[2].push([48.5+dx+x,y,3]);});
thing('ant_tower',{w:4,h:4,variants:3,size:[AT.W,AT.H],doorX:1,frames:6,fps:5,light:[{x:24,y:-12,r:26,c:'#ffb860',a:.8},{x:32,y:-60,r:46,c:'#ffd070',a:.7},{x:32,y:-112,r:32,c:'#ffd070',a:.6}],
  paint(p,o,s){const cx=48.5,b=AT.b;
    if(s===0){layer(p,p=>{leafy(p,cx,24,22,7,-1.2);leafy(p,cx,24,20,6,-2);leafy(p,cx,26,18,5.4,-.35,LEAFR,.2);leafy(p,cx,26,18,5.4,-2.8,LEAFR,.2);});
      layer(p,p=>{mudwall(p,cx,30,b,AT.p0,MUD,3);p.ell(cx,31,13,4,MUD[3]);p.ell(cx,31,10,2.6,'#5c2c28');
        for(let k=4;k>=0;k--)for(let i=-60;i<=60;i++){const u=i/60,[x,y,w]=AT.spot(k,u,4);if(y<36)continue;p.rect(x,y+3,1,5,MUD[u>.35?0:1]);p.rect(x,y,1,3,MUD[u>.5?2:u>.1?3:4]);p.rect(x,y+3,1,2,MUD[u>.4?1:2]);}});}
    else if(s===1){layer(p,p=>{for(const[dx,t,w,R]of AT.pipes)layer(p,p=>mudwall(p,cx+dx,t,b-4,y=>{const j=(y-t);return w*(j<w?Math.sqrt(1-((w-j)/w)**2)*.8+.05:lerp(.8,1.1,clamp((y-t-w)/110,0,1)));},R,dx));});
      layer(p,p=>{mudwall(p,cx,138,b,y=>lerp(27,40,Math.pow((y-138)/(b-138),.6)),MUD,8);for(const[x,y]of[[20,150],[62,146],[76,156],[58,158]]){p.curve(x-4,y+2,x,y-3,x+5,y+2,MUD[1]);p.curve(x-4,y+1,x,y-4,x+5,y+1,MUD[4]);}});
      for(const[dx,t]of AT.pipes){p.ell(cx+dx-1,t+4,2.4,1.4,MUD[0]);p.set(cx+dx+1,t+5,MUD[4]);}}
    else{layer(p,p=>{for(const x of[-9,-3,5,10])p.limb([[cx+2+x,40],[cx+2+x*.6,28]],1,1,WOOD);p.ball(cx+2,18,11,11.4,['#2c70a8','#4c9cd0','#84ccf0','#c0ecff','#ffffff']);p.ell(cx-2,13,3,3.6,'#f4fdff');p.set(cx+7,24,'#e0f8ff');p.set(cx+6,25,'#e0f8ff');});
      [...AT.stack].reverse().forEach(([dx,a,y1,w,R],i)=>layer(p,p=>{mudwall(p,cx+dx,a,y1,y=>w-(y-a<3?3-(y-a):0)*.5,R,i+4);p.ell(cx+dx,a+1,w-1,3.4,R[4]);p.ell(cx+dx+.5,a+1.6,w-3,2.4,R[3]);p.clip();p.rect(cx+dx-w,y1-2,w*2,2,R[0]+'70');p.unclip();}));
      for(const[x,y,L,w,a]of[[20,130,22,6,.35],[76,131,22,6,2.78],[27,102,17,5,.3],[70,101,16,5,2.8],[36,78,14,4,.3]])layer(p,p=>leafy(p,x-Math.cos(a)*6,y-3,L,w,a+Math.PI*(a>1?0:0)+(a>1?0:0)));}
    // front door: leaf canopy, warm light
    layer(p,p=>{hole(p,40.5,b,13,16);});layer(p,p=>{leafy(p,30,147,23,6,-.06,o.c?ramp(o.c):s===1?PETAL:LEAFR,.12);});
    layer(p,p=>{for(const[x,r]of[[14,4],[82,5],[88,3]]){p.ball(x,b-r*.6,r,r*.8,MUD);}});
    p.rect(33,b,15,2,MUD[4]);p.rect(33,b+2,15,1,MUD[1]);shade(p,cx,b+1,42,4);},
  live(p,o,f,s){const cx=48.5,b=AT.b;AT.w[s].forEach(([x,y,w],i)=>{const h=hash2(i,s,11);pane(p,x,y,h<.62||(h<.8&&(Math.floor(h*97)+f)%6<4),w);});
    if(s===0){for(let k=0;k<5;k++)for(let i=0;i<4;i++){const u=-1+((i+f/6)/4)*2,[x,y]=AT.spot(k,u,3);if(y<38||Math.abs(u)>.97)continue;if(k===0&&Math.abs(x-40)<9&&y>146)continue;antlet(p,x,y,1,f,(i+k)%3===0?0:(i+k)%3);}leafflag(p,48,12,f,PETAL,11);}
    else if(s===1){for(let i=0;i<5;i++){const u=(i+f/6)/5,x=44+Math.sin(u*9)*2,y=136-u*100;p.rect(x,y,2,1,'#7c2420');p.rect(x,y+1,2,1,'#a83c28');p.rect(x,y+2,2,2,'#8c2c20');p.set(x-1,y+1+(f&1),'#3c1018');p.set(x+2,y+2-(f&1),'#3c1018');}for(let i=0;i<4;i++){const u=(i+f/6)/4;antlet(p,14+u*70,141+Math.sin(u*3.1)*-4,1,f,i%3);}leafflag(p,45,17,f,LEAFR,12);leafflag(p,61,45,f+2,PETAL,10);}
    else{for(const[dx,a,,w]of AT.stack.slice(0,4)){for(let i=0;i<3;i++){const u=((i+f/6)/3)*2-1,d=a%8?1:-1;antlet(p,cx+dx+d*u*(w-2),a+2,d,f,(i+a)%3);}}p.rect(cx+7,34+f*1.4,1,2,'#c0ecff');}}});
// City gate over the main street. o.title (default FORMICA), o.sub (default the population, still counting)
thing('ant_arch',{w:6,h:2,solid:false,size:[116,100],frames:6,fps:5,light:[{x:16,y:-38,r:34,c:'#ffb850',a:.9,flicker:1},{x:80,y:-38,r:34,c:'#ffb850',a:.9,flicker:1},{x:48,y:-66,r:40,c:'#ffe0a0',a:.5}],paint(p,o){const cx=57.5,t=o.title||'FORMICA';
    // two great legs and the span between
    layer(p,p=>{for(const x of[18,97])mudwall(p,x,38,96,y=>lerp(8.6,11.4,clamp((y-50)/46,0,1)),MUD,x);
      for(let x=6;x<=109;x++){const u=(x-cx)/52,top=30-Math.sqrt(Math.max(0,1-u*u))*7,bot=Math.abs(u)>.62?56:56-Math.sqrt(1-(u/.62)**2)*13;for(let y=Math.round(top);y<bot;y++){const j=y-top;p.set(x,y,j<2?MUD[4]:j<5?MUD[3]:y>bot-4?MUD[1]:x>97?MUD[1]:x>78?MUD[2]:j<14?MUD[3]:MUD[2]);}}
      for(const x of[18,97])for(const y of[62,74,86]){p.curve(x-7,y,x,y+3,x+8,y,MUD[1]);p.curve(x-6,y+1,x,y+4,x+7,y+1,MUD[x<50?4:3]);}});
    for(const x of[18,97])layer(p,p=>{slab(p,x+.5,91,28,6,MUD);});
    // name board: a plank of green stalk with the letters inlaid in shell
    const k=txtW(t,BOLD)*2<=84?2:1,W=Math.max(60,txtW(t,BOLD)*k+12);layer(p,p=>{p.rect(cx-W/2,29,W,20,LEAFR[1]);p.rect(cx-W/2,29,W,17,LEAFR[2]);p.rect(cx-W/2,29,W,2,LEAFR[4]);p.rect(cx-W/2,31,W,2,LEAFR[3]);p.rect(cx-W/2-2,31,2,16,LEAFR[2]);p.rect(cx+W/2,31,2,16,LEAFR[1]);txt(p,t,cx+1.5,33,LEAFR[0],BOLD,.5,k);txt(p,t,cx+.5,32,'#fff8dc',BOLD,.5,k);});
    // two proud ants carrying a crumb of sugar home, in clay
    layer(p,p=>{const A=(s,R)=>{const X=x=>cx+s*x;for(const q of[16,22,27])p.limb([[X(q),17],[X(q+(q<20?-2:2)),23]],1,1,R);p.ball(X(30),14,6,4.6,R);p.ball(X(21),15,3.4,3,R);p.ball(X(13),12,4.4,4,R);p.limb([[X(12),9],[X(14),4],[X(19),3]],.8,.6,R);p.rect(X(11.5)-1,11,2,2,'#ffe890');};A(-1,CLAYM);A(1,CLAYM);
      p.poly([[cx-8,18],[cx-7,7],[cx+1,3],[cx+9,7],[cx+8,18],[cx,22]],'#f4ecff');p.poly([[cx-8,18],[cx-7,7],[cx,11],[cx,22]],'#ffffff');p.poly([[cx,11],[cx+9,7],[cx+8,18],[cx,22]],'#d0c4ec');p.set(cx-4,12,'#d0c4ec');p.set(cx+4,15,'#a89cd0');});
    layer(p,p=>{const s=o.sub||'POP 11000000',w=txtW(s)+8;p.rect(cx-w/2,50,w,10,MUD[1]);p.rect(cx-w/2,50,w,9,'#fbeccc');p.rect(cx-w/2,50,w,1,'#ffffff');if(o.sub)txt(p,s,cx+.5,52,'#7c2420');p.rect(cx-w/2+3,47,1,3,WOOD[1]);p.rect(cx+w/2-4,47,1,3,WOOD[1]);});
    p.behind=true;p.ell(18,97,16,2.6,SHADOW);p.ell(97,97,16,2.6,SHADOW);p.behind=false;},
  live(p,o,f){const cx=57.5;if(!o.sub)txt(p,'POP 1100000'+(3+f),cx+.5,52,'#7c2420');
    for(let i=0;i<7;i++){const u=(i+f/6)/7*2-1,x=cx+u*50,y=30-Math.sqrt(Math.max(0,1-(x-cx)**2/2704))*7;if(Math.abs(x-cx)<36&&y>18&&Math.abs(x-cx)<34)continue;antlet(p,x,y,1,f,i%3);}
    for(const[x,q]of[[32,0],[83,3]]){const w=Math.round(Math.sin((f+q)/6*TAU));p.line(x,55,x+w*.5,60,WOOD[0]);halo(p,x+w,65,9,9,'#ffd060',[['40',.6],['20',1]]);p.ell(x+w,65,3.6,4.4,'#7c3c18');p.ell(x+w,65,2.8,3.6,'#ffb838');p.ell(x+w-.4,65,1.6,2.4,'#fff4b8');}
    for(const x of[18,97])for(let i=0;i<2;i++){const u=(i+f/6)/2,y=88-u*32;p.rect(x-1,y,2,4,'#a83c28');p.rect(x-1,y,2,1,'#e47c4c');p.set(x-2,y+1+(f&1),'#3c1018');p.set(x+1,y+2-(f&1),'#3c1018');}}});
})();
