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
const BEE=[['...ww..','..wwv..','.kykyk.','oykykye','.kykyk.'],['.......','.vvww..','.kykyk.','oykykye','.kykyk.']];
function beelet(p,x,y,d,f){p.sprite(Math.round(x)-3,Math.round(y)-3,BEE[f&1].map(r=>d<0?[...r].reverse().join(''):r),{w:'#ffffff',v:'#dcecff',k:'#4c2010',y:'#ffd848',o:'#8c4414',e:'#2c1010'});}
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
        p.set(x,y,f<.08?COMB[u>.3?0:1]:COMB[clamp(Math.floor(l*5.4),1,5)]);
        const a=Math.asin(clamp(u,-1,1))*5.4+Math.floor(v)*.5,e=a-Math.floor(a);if(f>.6&&f<.95&&e<.09)p.set(x,y,COMB[u>.3?0:1]);}}});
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
})();
