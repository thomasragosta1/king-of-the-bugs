'use strict';
// ─────────────────────────────────────────────────────────────
// objects_nature.js — outdoor scenery: trees, flowers, mushrooms, rocks,
// water things, desert things, and the giant garden of chapter 10.
//
// Everything is drawn once with PixelForge (core/px.js) and cached.
//   themed({...})  recolours by World.map.theme
//   linked({...})  joins up with its neighbours (fences, hedges, walls)
// Shadows are painted last, behind the outlined sprite.
// ─────────────────────────────────────────────────────────────
(()=>{
const TAU=Math.PI*2;
/** Current map theme, or 'meadow' when drawn on a contact sheet. */
const theme=()=>World.map?World.map.theme:'meadow';
/** A themed object's art and size may read theme(). (Getter: sheets have no map.) */
const themed=d=>Object.defineProperty(d,'byTheme',{get:()=>!!World.map,enumerable:true});

// ── shared drawing helpers ───────────────────────────────────
const SHADOW='#1410324a';
/** Soft ground shadow, painted behind the finished sprite. */
const shade=(p,cx,cy,rx,ry)=>{p.behind=true;p.ell(cx,cy,rx,ry,SHADOW);p.behind=false;};
/** Outline, then shadow: the last call of every standing sprite. */
const done=(p,cx,cy,rx,ry)=>{p.outline();if(cx!==undefined)shade(p,cx,cy,rx,ry);};
/** Foliage ramp: cool deep shadows, fresh yellow-green lights (more hue shift than ramp()). */
const _leaf=new Map();
function leaves(hex){
  if(_leaf.has(hex))return _leaf.get(hex);const[h,s,l]=rgb2hsl(...hexRGB(hex));
  const to=(t,k)=>h+(((t-h+540)%360)-180)*k;
  const pale=l>.7?.5:0,glow=l<.45?.9:1.2; // pastels get gentle shadows; dark leaves get muted lights
  const r=[hslHex(to(230,.2),s*(1-pale),l*(.44+pale*.4)),hslHex(to(230,.1),s*(1-pale*.6),l*(.7+pale*.36)),hex,hslHex(to(62,.2),Math.min(1,s*glow),l+(1-l)*(l<.45?.16:.24)),hslHex(to(60,.36),Math.min(1,s*glow),l+(1-l)*(l<.45?.38:.55))];
  _leaf.set(hex,r);return r;
}
/** Filled ellipse with a leafy, scalloped edge. */
function scallop(p,x,y,rx,ry,c,rnd,bump=2){
  p.ell(x,y,rx-1,ry-1,c);const n=Math.max(5,Math.round((rx+ry)*Math.PI/(bump*3))),off=rnd()*TAU;
  for(let i=0;i<n;i++){const a=off+i/n*TAU;p.ell(x+Math.cos(a)*(rx-bump*.6),y+Math.sin(a)*(ry-bump*.6),bump,bump,c);}
}
/** A clump of leaves in 4 flat tones with leafy borders between them. lift 0..1 = how lit. */
function clump(p,x,y,rx,ry,r,rnd,lift=1){
  scallop(p,x,y,rx,ry,r[1],rnd);
  scallop(p,x-rx*.06,y-ry*.16,rx*.86,ry*.8,r[2],rnd,1.8);
  // light falls on separate tufts, not one shiny blob
  const tuft=(u,v,k,c)=>p.ell(x+rx*u,y+ry*v,rx*k,ry*k*.72,c);
  if(lift>.3){tuft(-.42,-.36,.27,r[3]);tuft(-.02,-.56,.25,r[3]);if(lift>.5){tuft(-.12,-.18,.2,r[3]);tuft(.34,-.36,.16,r[3]);}}
  if(lift>.7){tuft(-.46,-.44,.12,r[4]);tuft(-.06,-.64,.13,r[4]);}
}
/** Little leaf ticks: the few deliberate marks that say "leaves". */
function ticks(p,pts,c){p.clip();for(const[x,y]of pts){p.set(x,y,c);p.set(x+1,y+1,c);p.set(x+2,y,c);}p.unclip();}
/** Tree trunk with flared roots, bark lines and a shadow under the leaves. */
function trunk(p,x,y0,y1,w,r){
  const h=y1-y0;
  p.gpoly([[x-w,y0],[x+w,y0],[x+w*.9,y1-h*.35],[x+w*1.7,y1],[x-w*1.7,y1],[x-w*.9,y1-h*.35]],[r[0],r[1],r[2],r[2],r[3]],{from:[x-w,0],to:[x+w,0]});
  p.line(x-w*.2,y0+3,x-w*.3,y1-2,r[1]);p.line(x+w*.5,y0+4,x+w*.6,y1-3,r[0]);
  p.clip();p.rect(x-w*2,y0,w*4+1,3,r[0]);p.unclip();
}

/** A cushion of moss with ragged drips, painted only on what is already there. */
function moss(p,x,y,w,L){
  p.clip();for(let i=0;i<=w;i++){const u=i/w*2-1,t=Math.round((1-u*u)*1.6),d=1+Math.floor(hash2(x+i>>1,y,6)*3)+(Math.abs(u)>.75?-1:0);
    p.rect(x+i,y-t,1,t+d,L[2]);p.set(x+i,y-t,L[u<.4?3:2]);p.set(x+i,y+d,L[1]);if(i%5===2&&u<.3)p.set(x+i,y-t,L[4]);}p.unclip();
}
/** Shade between two edges as if it were round: left and right are [[x,y],…] from top to bottom. */
function tube(p,left,right,r,cuts=[.1,.36,.7,.9]){
  const at=(e,y)=>{for(let i=1;i<e.length;i++)if(y<=e[i][1])return lerp(e[i-1][0],e[i][0],(y-e[i-1][1])/((e[i][1]-e[i-1][1])||1));return e[e.length-1][0];};
  const y0=Math.max(left[0][1],right[0][1]),y1=Math.min(left[left.length-1][1],right[right.length-1][1]);
  for(let y=Math.ceil(y0);y<=y1;y++){const a=at(left,y),b=at(right,y);for(let x=Math.round(a);x<=Math.round(b);x++){const u=(x-a)/((b-a)||1);p.set(x,y,u<cuts[0]?r[2]:u<cuts[1]?r[3]:u<cuts[2]?r[2]:u<cuts[3]?r[1]:r[0]);}}
}

// ── foliage ──────────────────────────────────────────────────
/** Hand-drawn sprays of leaves. Digits are tones: 1 shade, 2 body, 3 lit, 4 shine. */
const SPRAY={
  L:[['....33.33....','..333433332..','.33443333222.','.34433332232.','3343333222222','3333323222221','2332222222212','2222212221121','.22122211211.','.11.121.11.1.','....1....1...'],
     ['...333.......','.33443333....','.344333333322','3443333323222','3333332222222','2333222222221','2222221222121','.221222111211','.1122.121.11.','..1....1.....']],
  M:[['...333....','.3344332..','334433322.','3433322222','2332222221','2222122211','.212211211','.1.121.1..','....1.....'],
     ['..33.33...','.34333332.','3443333222','3333322222','2332222212','.222212221','.121211211','..1..11.1.'],
     ['.333......','34433.33..','3433333322','3333322222','2322222221','2222122121','.221211211','..11.1.1..']],
  S:[['..33...','.34332.','3433222','2332221','.222121','.1.11..'],['...33..','.33432.','3443222','2333221','1222211','.11.1..']]};
/** Which ramp step each digit becomes, for a spray in: 0 deep shade, 1 shade, 2 light, 3 sun. */
const SUN=[[0,0,1,1,2],[0,1,1,2,3],[0,1,2,2,3],[0,1,2,3,4]];
/** One spray centred on (x,y), with the shade it throws on the leaves behind it. */
function spray(p,size,k,x,y,sun,L){
  const all=SPRAY[size],g=all[k%all.length],w=g[0].length,x0=Math.round(x-w/2),y0=Math.round(y-g.length/2),tone=SUN[sun],dark=L[sun?1:0];
  const stamp=(dx,dy,c)=>g.forEach((row,j)=>{for(let i=0;i<w;i++)if(row[i]!=='.')p.set(x0+i+dx,y0+j+dy,c||L[tone[+row[i]]]);});
  for(const[a,b]of[[1,0],[1,1],[0,2],[-1,1]])stamp(a,b,dark);stamp(0,0);
}
/** Daylight must not show through the middle of a crown: fill enclosed gaps. */
function plug(p,c){
  const n=p.w*p.h,out=new Uint8Array(n),q=[];const go=i=>{if(!out[i]&&!(p.d[i]>>>24)){out[i]=1;q.push(i);}};
  for(let x=0;x<p.w;x++){go(x);go(n-p.w+x);}for(let y=0;y<p.h;y++){go(y*p.w);go(y*p.w+p.w-1);}
  while(q.length){const i=q.pop(),x=i%p.w;if(x)go(i-1);if(x<p.w-1)go(i+1);if(i>=p.w)go(i-p.w);if(i<n-p.w)go(i+p.w);}
  const v=c32(c);for(let i=0;i<n;i++)if(!out[i]&&!(p.d[i]>>>24))p.d[i]=v;
}
/** A crown: [size,x,y,sun] from the lowest boughs up, so each row hangs over the one below. */
function boughs(p,list,L){list.forEach(([s,x,y,sun],i)=>spray(p,s,i,x,y,sun,L));plug(p,L[1]);}
/** Paint a list of clumps [x,y,rx,ry,lift] back to front. */
const canopy=(p,list,L,rnd)=>{for(const[x,y,rx,ry,l]of list)clump(p,x,y,rx,ry,L,rnd,l);};

// ── trees ────────────────────────────────────────────────────
/** Bark, then three leaf colours that mix in a wood, by theme. */
const TREE={
  meadow:['#97633a','#4db24a','#62bb48','#3da456'],forest:['#7a4e34','#2f8a4c','#42964a','#287c5a'],pond:['#8a6a48','#6fae58','#86b452','#589f62'],
  spore:['#8d7a9c','#4f8f98','#8468bc','#5c78bc'],sky:['#c89890','#ffa8d0','#b4ccff','#ffd4b4'],honey:['#a8601c','#f0a828','#e48a24','#f4c040'],
  desert:['#a86c40','#9aa848','#a8a044','#88a04c'],city:['#8a6450','#4aa860','#60b056','#3c986c'],neon:['#5c4a6c','#2f7a78','#3a6494','#3c8468'],
  micro:['#6cbc48','#4aa83c','#62b43c','#3a9c4c'],ant:['#7a4c30','#a8944c','#a8944c','#a8944c'],root:['#5a4a78','#58e0cc','#58e0cc','#58e0cc'],moon:['#8088a8','#a8b0e0','#c0b0e8','#98c0e8'],
};
/** [leaf ramp, bark ramp] of this theme. c:'#hex' repaints the leaves (autumn, blossom). */
const treeRamps=(c,tint=0)=>{const t=TREE[kinTheme()]||TREE.city;return[leaves(c||t[1+tint]),ramp(t[0])];};

/** Crowns for a 38px wide canvas, from the lowest boughs up. */
const CROWN={
  round:[
    [['L',13,29,1],['L',25,29,0],['M',19,31,0],['L',8,22,2],['L',30,22,1],['L',19,24,1],['M',13,19,2],['L',26,15,2],['L',12,13,3],['L',20,8,3]],
    [['L',11,29,1],['L',27,29,0],['L',19,30,1],['L',8,21,2],['L',30,21,1],['L',19,22,2],['L',12,14,3],['L',26,14,2],['M',19,8,3]],
    [['M',10,30,1],['M',28,30,0],['L',19,30,1],['M',7,23,2],['M',31,23,1],['L',14,24,2],['L',24,24,1],['M',10,16,3],['M',28,16,2],['L',19,17,2],['M',14,10,3],['M',23,10,3]],
    [['L',12,28,1],['L',26,30,0],['L',19,30,1],['L',30,23,1],['L',8,20,2],['L',20,23,2],['L',28,15,2],['M',11,13,3],['L',19,14,2],['L',23,8,3]]],
  tall:[
    [['L',13,36,1],['L',25,36,0],['M',19,38,0],['L',8,29,2],['L',30,29,0],['L',19,31,1],['M',12,25,2],['L',28,21,1],['L',10,20,2],['L',19,22,2],['L',25,14,2],['M',13,13,3],['L',19,8,3]],
    [['L',12,36,1],['L',26,36,0],['L',19,38,0],['M',7,30,2],['M',31,29,1],['L',18,30,1],['L',27,23,1],['L',10,22,2],['L',19,24,2],['L',14,15,3],['M',25,15,2],['M',18,9,3]],
    [['M',11,37,1],['M',27,37,0],['L',19,38,1],['L',9,30,2],['L',29,30,0],['L',19,31,1],['L',11,22,2],['L',27,22,1],['L',19,24,2],['M',12,15,3],['L',24,15,2],['M',19,9,3]],
    [['L',13,37,1],['L',26,36,0],['L',29,29,1],['M',8,31,2],['L',18,31,1],['L',9,23,2],['L',24,22,2],['M',30,20,1],['M',10,16,3],['L',18,16,2],['L',23,9,3]]],
};
/** Paint a crown whose sprays come in two colours, split at height y. */
const twoTone=(p,list,y,U,D)=>list.forEach(([s,x,q,sun],i)=>spray(p,s,i,x,q,sun,q<y?U:D));
/** Little lights caught in the leaves. */
const twinkles=(p,pts,a,b)=>{p.clip();for(const[x,y]of pts){p.set(x,y,a);if(b){p.set(x+1,y,b);p.set(x,y+1,b);}}p.unclip();};

/** Honey running off a branch. */
const drips=(p,l)=>{for(const[x,y,n]of l){p.rect(x,y,2,n,'#f8c838');p.set(x,y+n,'#f8c838');p.set(x+1,y+n,'#e09018');p.set(x,y+1,'#fff0a0');}};
/** One heart-shaped clover leaflet pointing along angle a, with its pale chevron. */
function leaflet(p,x,y,a,s,r,lit){
  const c=Math.cos(a),n=Math.sin(a),at=(u,v)=>[x+c*u-n*v,y+n*u+c*v],[tone,edge]=lit?[r[3],r[2]]:[r[2],r[1]];
  for(const v of[-.42,.42]){const[q,w]=at(s*1.05,s*v);p.ell(q,w,s*.62,s*.62,edge);}
  p.poly([at(0,0),at(s*.8,-s*.95),at(s*1.35,0),at(s*.8,s*.95)],edge);
  for(const v of[-.4,.4]){const[q,w]=at(s*1.02,s*v);p.ell(q,w,s*.42,s*.42,tone);}
  p.poly([at(s*.25,0),at(s*.8,-s*.7),at(s*1.2,0),at(s*.8,s*.7)],tone);
  const m=at(s*.95,0),l=at(s*.66,-s*.72),k=at(s*.66,s*.72);p.line(l[0],l[1],m[0],m[1],r[4]);p.line(k[0],k[1],m[0],m[1],r[4]);
  const e=at(s*1.35,0);p.line(x,y,e[0],e[1],edge);
}
/** A clover head seen at a tilt: n leaflets round a centre. */
function cloverHead(p,x,y,s,r,n=3,turn=-Math.PI/2){for(let i=0;i<n;i++){const a=turn+TAU*(i+.5)/n;leaflet(p,x,y,a,s,r,Math.sin(a)<.2);}p.ell(x,y,1,1,r[1]);}

/** One jagged skirt of a pine: dark hem, lit left slope, a few needles picked out. */
function pineTier(p,cx,y,w,h,r){
  const pts=[[cx,y]],n=5;for(let i=0;i<=n;i++){const u=1-2*i/n;pts.push([cx+w*u,y+h-Math.abs(u)*2.5]);if(i<n)pts.push([cx+w*(u-1/n),y+h-4.5]);}
  p.poly(pts,r[1]);const lit=pts.map(([a,b])=>[cx-1+(a-cx)*.82,b-2.4]);p.poly(lit,r[2]);
  p.poly([[cx-1,y+1],[cx-w*.72,y+h-4],[cx-w*.42,y+h-6],[cx-w*.3,y+h-3.5],[cx-1,y+h*.45]],r[3]);
  p.line(cx-w*.3,y+h*.5,cx-w*.62,y+h-5,r[4]);p.line(cx+w*.2,y+h*.55,cx+w*.42,y+h-5,r[1]);p.line(cx+w*.05,y+h*.4,cx+w*.1,y+h*.7,r[1]);
}
/** The pine itself, foot at (cx,base). */
function pineArt(p,cx,base,v,r,B,bare){
  if(!bare)trunk(p,cx,base-10,base,2.4,B);const k=[1,.92,1.05][v%3],d=v%3===1?2:0;
  for(const[y,w,h]of[[22,13.5,16],[31,12,15],[40,9.5,13],[48,6.5,11]])pineTier(p,cx,base-y+d,w*k,h,r);p.set(cx-1,base-46+d,r[4]);
}
const pineRamp=()=>leaves({forest:'#2c7a54',pond:'#4a8f64',spore:'#6a68a8',sky:'#80d0c8',honey:'#d08a2c',desert:'#7c9050',city:'#3a8a64',neon:'#2c6a78',root:'#48b8b0'}[theme()]||'#3a9258');

/** How each kind of tree is painted: (p, variant, leaf ramp, bark ramp, {bare: no trunk, dim: in the shade}).
 *  Leafy ones are 38 wide with the foot of the trunk 3px above the bottom edge. */
const TREE_FORMS={
  /** Round and lush: the everyday tree. */
  round(p,v,L,B,o){if(!o.bare)trunk(p,19,31,44,3.2,B);boughs(p,CROWN.round[v],L);},
  /** Taller and closer, for deep woods. */
  tall(p,v,L,B,o){if(!o.bare)trunk(p,19,39,52,3.7,B);boughs(p,CROWN.tall[v],L);},
  /** Weeping willow: a dome of leaves with curtains hanging from it. */
  willow(p,v,L,B,o){
    if(v&1||o.bare){TREE_FORMS.round(p.at(3,3),v,L,B,o);p.at();return;}
    const c=22;trunk(p,c,24,47,3.8,B);p.limb([[c,29],[c-8,21]],2,1.4,B);p.limb([[c+1,28],[c+8,20]],2,1.4,B);
    // one frond: leaves in pairs down a cord, lit on the left, ending in a point
    const frond=(x,y,n,sun)=>{const T=SUN[sun];for(let j=0;j<n;j++){const e=j>n-3;p.rect(x+1,y+j,e?1:3,1,L[T[2]]);if(e)continue;p.set(x+3,y+j,L[T[1]]);if(j%4===1){p.set(x,y+j,L[T[3]]);p.set(x,y+j+1,L[T[2]]);p.set(x+1,y+j,L[T[3]]);}if(j%4===3){p.set(x+4,y+j,L[T[1]]);p.set(x+3,y+j,L[T[2]]);}}};
    for(const[x,n,s]of[[12,9,0],[29,9,0],[8,16,1],[33,15,0],[16,6,0],[25,7,0],[4,21,2],[37,18,1],[0,15,2],[39,11,0],[10,12,1],[30,12,1]])frond(x,17,n+(v>1?(x*3)%4-1:0),s);
    boughs(p,[['L',8,19,1],['L',35,19,0],['L',16,20,1],['L',27,20,1],['M',5,15,2],['M',38,15,1],['L',21,17,2],['L',12,12,3],['L',31,12,2],['L',v>1?24:19,8,3]],L);
  },
  /** Something between a tree and a toadstool, dusted with glowing spores. */
  spore(p,v,L,B,o){
    const P=leaves(['#9a6cc8','#5c78bc','#b070b8','#7f66b8'][v]);if(!o.bare){trunk(p,19,31,44,3.4,B);p.rect(15,36,4,1,B[4]);p.rect(20,40,3,1,B[4]);}
    twoTone(p,CROWN.round[v].map(([s,x,y,sun])=>[s,x,y,Math.max(0,sun-(o.dim||0))]),18,L,P);twinkles(p,[[9,25],[23,28],[30,20],[15,17],[22,9],[7,20],[27,13]],'#e8fff4','#9ff0d8');
  },
  /** Blossom on a stick of candy. */
  cloud(p,v,L,B,o){TREE_FORMS.round(p,v,L,B,o);twinkles(p,[[11,11],[25,17],[14,25],[29,24],[20,20]],'#ffffff');},
  /** Amber leaves, dripping. */
  honey(p,v,L,B,o){TREE_FORMS.round(p,v,L,B,o);if(o.bare)return;drips(p,[[9,31,4],[14,34,5],[25,33,4],[30,31,3]]);},
  /** Flat-topped acacia: a tray of leaves on a wishbone. */
  acacia(p,v,L,B){
    const d=v&1?-1:1,x=q=>21+(q-21)*d;p.limb([[x(21),45],[x(19),34],[x(24),24],[x(22),16]],2.8,1.8,B);p.limb([[x(20),32],[x(30),21]],1.9,1.2,B);p.limb([[x(20),31],[x(11),23]],1.7,1.1,B);p.limb([[21,45],[17,46]],1.2,.9,B);p.limb([[21,45],[25,46]],1.2,.9,B);
    boughs(p,[['M',x(10),23,d>0?1:0],['M',x(33),20,d>0?0:1],['S',x(16),22,1],['L',x(8)+(d<0?-1:1),17,d>0?2:1],['L',x(33),14,d>0?1:2],['L',x(18),16,1],['L',x(26),15,1],...(v>1?[['M',x(14),11,3],['L',x(24),9,3]]:[['L',x(15),10,3],['M',x(26),9,2]])],L);
  },
  /** A tidy lollipop in a stone planter. */
  trimmed(p,v,L,B){
    p.grect(17,26,4,14,[B[1],B[2],B[2],B[3]],{horiz:true});p.rect(17,26,4,3,B[0]);
    const S=ramp('#c4bfc8');p.grect(11,38,17,7,[S[1],S[2],S[2],S[3]]);p.rect(10,37,19,2,S[4]);p.rect(10,39,19,1,S[1]);p.rect(13,36,13,1,'#5a4038');
    boughs(p,v&1?[['M',14,25,1],['M',24,25,0],['M',19,27,0],['L',19,21,2],['S',14,15,1],['M',21,14,1],['M',18,10,3]]:[['M',14,24,0],['M',24,24,0],['M',19,26,0],['M',11,18,2],['M',27,18,1],['M',19,20,1],['M',14,12,3],['M',24,12,2],['M',19,9,3]],L);
  },
  /** Bug-sized chapter: clover and grass as tall as oaks. */
  stalk(p,v,L,B){
    const lean=[1,-2,2,-1][v];p.limb([[19,63],[18+lean,44],[19-lean,20]],2.4,1.7,B);p.line(18,60,17+lean,44,B[4]);
    if(v===1){p.limb([[20,60],[26,50],[29,44]],1.5,.9,B);cloverHead(p,28,42,5,L,3,-1.1);}
    if(v===2){p.poly([[17,62],[6,44],[3,28],[10,42],[19,58]],L[2]);p.line(5,33,16,58,L[4]);}
    if(v===3){p.poly([[21,62],[30,46],[35,28],[33,46],[23,62]],L[2]);p.line(33,36,22,60,L[3]);}
    cloverHead(p,19-lean,17,9.5,L,v===3?4:3,v===3?0:-Math.PI/2+[0,.25,-.2,0][v]);
  },
  /** Grass from below, for the thick of the lawn. */
  lawn(p,v,L){
    const D=leaves(mixHex(L[2],'#1c6c3c',.35));
    for(const[x,bx,tx,ty,w,d]of[[[8,4,2,20,3.4,1],[30,35,36,26,3.4,1],[24,26,31,10,3.6,1],[15,14,9,4,4.2,0],[23,22,24,24,3,0]],[[10,12,5,8,3.8,1],[29,30,34,16,3.6,1],[19,18,22,2,4.4,0],[8,4,2,30,3,0],[30,34,35,34,3,0]],[[12,8,2,14,3.6,1],[26,28,24,6,4,1],[31,35,36,22,3.4,0],[17,17,13,18,3.8,0]],[[9,6,10,12,3.8,1],[28,34,33,8,4,0],[19,20,17,20,3.6,1],[13,10,3,28,3.2,0],[25,25,27,30,3,0]]][v])giantBlade(p,x,63,bx,38,tx,ty,w,d?D:L);
  },
  /** A root pillar in the nest, wrapped in rootlets. */
  root(p,v,L,B){
    p.limb([[16,1],[17-v,14],[13+v,28],[15,42]],6,5,B);for(const l of[[[12,32],[7,39],[2,43]],[[18,34],[23,40],[28,43]],[[18,8],[23,4],[27,1]],[[13,7],[8,3],[4,1]]])p.limb(l,2.8,1.2,B);
    p.clip();for(const y of[6,13,20,27,34])p.curve(8,y,15,y+4,23,y-1,B[1]);p.line(12,6,11,28,B[4]);p.unclip();
    const R=ramp('#c09058');for(const l of[[[21,12],[25,14],[25,20],[27,24]],[[10,9],[6,12],[7,17],[4,21]],[[10,23],[6,25],[5,30]]].slice(0,2+(v&1)))p.path(l,R[2]).path(l.map(([x,y])=>[x+1,y]),R[1]);
  },
  /** Coral of light: Mother's threads standing up into the air. */
  mycelium(p,v,L,B){
    const rnd=seeded(20+v*3),r=[B[2],L[1],L[2],L[3],L[4]];
    const grow=(x,y,a,n,w)=>{const x1=x+Math.cos(a)*n,y1=y+Math.sin(a)*n;p.limb([[x,y],[x1,y1]],w,w*.7,r);if(n<5.5){p.ell(Math.round(x1),Math.round(y1),.9,.9,'#f0fff8');return;}grow(x1,y1,a-.35-rnd()*.3,n*.74,w*.7);grow(x1,y1,a+.35+rnd()*.3,n*.74,w*.7);};
    grow(16,43,-Math.PI/2+(v-1.5)*.06,12.5,2.8);p.limb([[16,42],[8,43]],1.8,1,r);p.limb([[16,42],[24,43]],1.8,1,r);
  },
  /** Needles of moon rock; some have a crystal heart. */
  spire(p,v,L){
    const r=ramp('#a4a8c0');
    /** A shard with its foot at (x,y), leaning l, lit face and shaded face meeting on a ridge. */
    const shard=(x,y,w,h,l)=>{const t=[x+l,y-h],a=[x-w,y],b=[x+w,y],m=[x+w*.15,y+1],s1=[x-w*.72+l*.5,y-h*.55],s2=[x+w*.78+l*.5,y-h*.45];
      p.poly([a,s1,t,s2,b,m],r[1]);p.poly([a,s1,t,[x+l*.6+w*.1,y-h*.5],m],r[3]);p.poly([[x+w*.55,y],[x+w*.6+l*.5,y-h*.4],s2,b],r[0]);p.line(t[0],t[1]+1,x+l*.6+w*.1,y-h*.5,r[4]);p.line(s1[0]+1,s1[1],t[0]-1,t[1]+3,r[4]);p.line(a[0]+w*.4,y-2,s1[0]+w*.4,s1[1]+4,r[2]);};
    const heart=(x,y,s)=>{p.poly([[x-s,y+s*.3],[x,y-s*1.5],[x+s,y+s*.3],[x,y+s*2.2]],L[2]);p.poly([[x-s,y+s*.3],[x,y-s*1.5],[x,y+s*2.2]],L[3]);p.line(x-s*.4,y,x,y-s,'#ffffff');};
    for(const q of[[[23,42,5,21,2],[9,42,4.5,15,-1],[16,43,7,38,1]],[[10,42,6,33,-2],[21,43,6.5,24,2]],[[24,42,4,14,2],[8,42,5,22,-2],[16,43,7.5,30,0]],[[20,42,6.5,40,1],[10,43,6,20,-2],[26,43,3.4,10,1]]][v])shard(...q);
    if(v===0)heart(15,30,2.6);if(v===2)heart(15,32,3);if(v===3)heart(19,26,2.4);
  },
};
/** theme → [form, width, height, shadow half-width] */
const TREE_FORM={meadow:['round',38,47,12],forest:['tall',38,55,13],pond:['willow',44,50,14],spore:['spore',38,47,12],sky:['cloud',38,47,12],honey:['honey',38,47,12],desert:['acacia',42,48,13],city:['trimmed',38,47,11],
  neon:['trimmed',38,47,11],micro:['stalk',38,66,7],ant:['root',31,45,13],root:['mycelium',32,46,10],moon:['spire',32,45,13]};
/** Which theme's trees grow here. A map with its own theme can borrow them by name: THEMES.mine.tree='forest'; one tree
 *  can ask for them with like:'forest'. A theme nobody told us about gets meadow trees on grass, city ones anywhere else. */
let _like=null;
const kinTheme=()=>{const n=_like||theme(),T=THEMES[n]||0;return TREE_FORM[n]?n:TREE_FORM[T.tree]?T.tree:T.ground&&T.ground[0]==='grass'?'meadow':'city';};
const treeForm=()=>TREE_FORM[kinTheme()];
/** Finish a tree: soft outline (its own colour, darkened) and its shadow. */
const rooted=(p,cx,half)=>{p.outline('auto',{k:.4});shade(p,cx,p.h-3,half,3);};

/** Trees that stand shoulder to shoulder become a wood. A tall crown on every other tile, staggered row by row like
 *  bricks, with undergrowth on the tiles between, so each crown can be seen whole. Every tile still blocks the way. */
const WOODS={meadow:1,forest:1,pond:1,spore:1,sky:1,honey:1,city:1,neon:1,micro:1};
/** Tiles with something to pick up or read: a tree in front of one stays low, so it can be seen. */
const _loot=new WeakMap();
const lootAt=(x,y)=>{const O=World.objs;let s=_loot.get(O);if(!s)_loot.set(O,s=new Set(O.filter(o=>o.w===1&&o.h===1&&(o.o.item||o.o.talk||o.o.text)).map(o=>o.x+','+o.y)));return s.has(x+','+y);};
/** 'tree' or 'under' for this tile of trees, and how deep inside the wood it stands (0 = front row). */
function woodRole(o){
  if(o._role)return o._role;const m=sides(o),L=m&LEFT,R=m&RIGHT,ix=_near.get(World.objs);
  let d=0,y=o.y+1;while(World.inside(o.x,y)&&ix.has(o.type+o.x+','+y)){d++;y++;}
  const crown=!(d&1)&&((o.x+(d>>1))&1),hid=(L&&R)||(m&UP&&m&DOWN);
  return o._role=[lootAt(o.x,o.y-1)||lootAt(o.x-1,o.y-1)||lootAt(o.x+1,o.y-1)||hid&&!crown?'under':'tree',d,m];
}
/** How bright a colour is, 0..1. */
const lum=c=>{const[r,g,b]=hexRGB(c);return(r*.3+g*.6+b*.1)/255;};
/** Undergrowth for a tile between two trunks: 26 wide, tile in the middle. It runs on into its neighbours, and is a
 *  rounded shrub on the sides where the wood ends. Deep inside it is only shade and a few leaves. */
function underArt(p,L,k,m,front){
  const D=lum(L[2])>.55?mixHex(L[0],L[1],.45):mixHex(L[0],'#141830',front?.25:.08),l=m&LEFT,r=m&RIGHT,open=!l||!r,b=front?p.h-4:p.h-1,q=front||open?L:[mixHex(L[0],'#141830',.3),L[0],mixHex(L[0],L[1],.6),L[1],L[2]],x0=l?2:7,x1=r?24:19;
  for(let x=x0;x<x1;x++)p.rect(x,12,1,b-11-((x-x0<2&&!l)||(x1-x<3&&!r)?2:0)+(front&&hash2(x>>1,k,8)<.4?1:0),D);
  const S=[[['M',8,18,0],['M',19,19,0],['S',13,20,0],['M',12,12,2],['S',20,12,1],['S',6,11,1]],[['M',19,18,0],['M',8,19,0],['M',17,12,1],['M',8,13,2],['S',12,9,2]],[['S',6,18,0],['M',14,18,0],['S',21,17,0],['M',18,12,1],['S',12,11,2],['S',6,12,1]]][k%3];
  S.forEach(([s,x,y,sun],i)=>spray(p,s,i+k,l||x>8?r||x<18?x:x-3:x+2,y,front||open?sun:Math.min(sun,1),q));
  if(front&&k===3)for(const x of[11,14]){p.set(x,15,'#ffe890');p.set(x,16,'#e0a840');} // somebody is watching
  if(front||open)p.outline('auto',{k:.4});
  if(l)p.rect(0,0,2,p.h,null);if(r)p.rect(24,0,2,p.h,null); // no seam where it runs on
  if(front)shade(p,13,p.h-3,open?9:12,2);
}
const _wood=new Map();
function woodDraw(g,x,y,t,o){_like=o.o.like||null;try{woodPaint(g,x,y,t,o);}finally{_like=null;}}
function woodPaint(g,x,y,t,o){
  const kin=kinTheme(),s=o.seed,f0=treeForm();
  if(!WOODS[kin]){const im=objArt(PLAIN_TREE,o,t);g.drawImage(im,Math.round(x+(16-im.width)/2),Math.round(y-im.height));return;}
  const[role,d,m]=woodRole(o),mass=!!(m&(LEFT|RIGHT))&&!!(m&(UP|DOWN)),deep=d>0&&m===15,th=kin;
  let form=f0,kind=form[0],v=s%4;
  if(mass&&kind==='trimmed'){form=TREE_FORM.meadow;kind='round';}      // parks, not a hundred flowerpots
  if(mass&&kind==='willow'&&(s%3||d)){form=TREE_FORM.meadow;kind='round';} // willows stand at the water's edge
  const tint=mass&&(role==='tree'||d<1)?(s>>2)%3:0,front=d===0,k=role==='under'?(front&&kin==='forest'&&s%11===0?3:s%3):0;
  const key=role==='under'?[th,'u',kind==='stalk'?v:k,tint,front?1:0,m&(LEFT|RIGHT),o.o.c].join('|'):[th,kind,v,tint,o.o.c].join('|');
  let im=_wood.get(key);
  if(!im){
    const[L,B]=treeRamps(o.o.c,tint);let p;
    if(role==='under'&&kind==='stalk'){p=new Px(38,66);TREE_FORMS.lawn(p,v,L);p.outline('auto',{k:.4});}
    else if(role==='under'&&front&&!(m&(LEFT|RIGHT))){p=new Px(26,23);OBJ.bush.art(p,{c:o.o.c||TREE[kin][1+tint]},k%3);}
    else if(role==='under'){p=new Px(26,front?26:28);underArt(p,L,k,m,front);}
    else{p=new Px(form[1],form[2]);TREE_FORMS[kind](p,v,L,B,{});rooted(p,kind==='tall'||kind==='round'?19:p.w/2,form[3]);}
    _wood.set(key,im=p.canvas());
  }
  // deep inside, nobody stands exactly in line
  const dx=deep&&role==='tree'?(s>>3)%5-2:0,dy=deep&&role==='tree'?-((s>>5)%5):role==='under'&&!front?4:0,shake=o.hurt?Math.sin(t)*2:0;
  g.drawImage(im,Math.round(x+(16-im.width)/2+dx+shake),Math.round(y-im.height+dy));
}
/** c:'#hex' repaints the leaves. */
const TREE_DEF=themed({w:1,h:1,variants:4,joins:true,size:()=>{const f=treeForm();return[f[1],f[2]];},
  art(p,o,v){const[L,B]=treeRamps(o.c),f=treeForm();
    if(p.w<f[1]&&CROWN[f[0]==='honey'?'round':f[0]]){ // somebody asked for the small 32×44 tree
      trunk(p,16,28,41,3,B);boughs(p,CROWN.round[v].map(([s,x,y,q])=>[s,16+(x-19)*.66,35-(36-y)*.88,q]),L);
      if(f[0]==='honey')drips(p,[[8,28,4],[13,31,5],[22,30,4]]);
    }else TREE_FORMS[f[0]](p,v,L,B,{});
    rooted(p,p.w/2,Math.min(f[3],p.w/2-4));}});
const PLAIN_TREE=themed(Object.assign({},TREE_DEF));
Object.defineProperty(TREE_DEF,'draw',{get:()=>World.map?woodDraw:undefined,enumerable:true});
/** Mother's threads give a little light. */
Object.defineProperty(TREE_DEF,'light',{get:()=>theme()==='root'?{y:-26,r:30,c:'#48b8a8',a:.7}:undefined,enumerable:true});
defObj('tree',TREE_DEF);
/** The same leaves for other artists: OBJ.tree.crown(p,[[size 'S'|'M'|'L',x,y,sun 0-3],…] lowest first,'#leaf'); OBJ.tree.crowns = ready-made ones, 38 wide. */
OBJ.tree.crown=(p,list,hex)=>boughs(p,list,leaves(hex));OBJ.tree.crowns=CROWN;

/** The landmark oak: huge roots, a knot hole, a rope swing (swing:false to leave it off). */
defObj('bigtree',themed({w:3,h:2,size:[80,90],art(p,o){
  const[L,B]=treeRamps(),rnd=seeded(77);
  for(const[a,b]of[[[[30,66],[20,78],[10,86]],[[34,70],[28,82],[24,88]]],[[[50,66],[60,78],[70,86]],[[46,70],[52,82],[56,88]]]])for(const l of[a,b])p.limb(l,5,2.2,B);
  tube(p,[[27,40],[29,60],[24,76],[17,86]],[[53,40],[51,60],[56,76],[63,86]],B,[.08,.3,.66,.86]);
  for(const[x,w,h]of[[27,2.4,7],[37,2.6,5],[48,3,8]])p.poly([[x-w,88],[x,87-h],[x+w,88]],null);
  p.limb([[33,50],[18,40]],4,3,B);p.limb([[48,50],[64,42]],4,3,B);
  p.clip();for(const[x,y,q,z]of[[32,50,31,80],[37,62,36,84],[44,50,45,66],[49,54,50,80]])p.line(x,y,q,z,B[1]);p.line(34,68,33,82,B[4]);p.unclip();
  p.ell(41,61,4.5,5.5,B[1]);p.ell(41,61.5,3.2,4.2,B[0]);p.curve(37,57,41,53,45,57,B[4]);p.rect(39,61,1,2,'#ffe890');p.rect(43,61,1,2,'#ffe890');
  if(o.swing!==false){p.line(62,46,62,72,'#c8a060');p.line(70,46,70,72,'#c8a060');p.rect(59,72,14,2,'#d89850');p.rect(59,74,14,1,'#8a5428');}
  canopy(p,[[40,36,34,14,.3],[13,33,12,12,.5],[67,33,12,12,.2],[25,25,17,14,.6],[56,24,17,14,.4],[40,30,14,10,.6],[40,14,19,13,1]],L,rnd);
  ticks(p,[[20,41],[34,44],[50,43],[64,40],[60,28],[33,20],[47,24],[12,38]],L[1]);ticks(p,[[8,28],[20,31],[38,34],[53,33],[63,20],[48,9],[28,12]],L[3]);
  p.outline();shade(p,40,86,33,4);
}}));

/** Pine: 3 heights. */
defObj('pine',themed({w:1,h:1,variants:3,size:[30,54],art(p,o,v){pineArt(p,15,52,v,o.c?leaves(o.c):pineRamp(),treeRamps()[1]);done(p,15,51,10,2.6);}}));

/** Round fruit with a leaf and a shine. */
function fruit(p,x,y,r,c){const R=ramp(c);p.ell(x,y+.6,r+.8,r+.6,R[0]);p.ball(x,y,r,r,R);p.set(x-r*.4,y-r*.5,'#ffffff');p.set(x,y-r-.4,'#5a3a20');p.set(x+1,y-r-.4,'#a8e860');}
/** The monarch's jade lantern: thread, gold seam, gold dots. */
function cocoonArt(p,x,y){
  p.line(x,y-5,x,y,'#f4f4e8');const J=ramp('#5ccb9c');p.ball(x,y+4,3.4,4.4,J);p.ball(x,y+7.5,2.2,3,J);p.rect(x-3,y+2,7,1,'#f8d850');p.set(x-1,y+6,'#f8d850');p.set(x+1,y+7,'#f8d850');p.set(x-1,y+9,'#f8d850');p.set(x-2,y+4,'#d8fff0');p.set(x-1,y-1,'#3a2a20');p.set(x,y-1,'#3a2a20');}
/** Wide crown shared by the fruit tree and the bees' tree, for a 48px wide canvas. */
const WIDE=[['L',12,33,0],['L',36,33,0],['L',24,35,0],['L',7,26,1],['L',41,26,0],['L',18,28,1],['L',30,28,1],['L',8,18,2],['L',40,19,1],['L',24,21,2],['L',15,12,3],['L',33,12,2],['L',24,7,3]];
/** fruit:'#hex', cocoon:true, c:'#hex' leaves. The world shakes it while o.hurt is set. */
defObj('fruittree',themed({w:2,h:1,variants:2,label:'Shake',size:[50,56],art(p,o,v){
  const[L,B]=treeRamps(o.c);p.at(1,0);trunk(p,23,36,53,4,B);p.limb([[24,42],[36,36]],2.4,1.6,B);
  boughs(p,v?WIDE.map(([s,x,y,q],i)=>[s,x+(i%3)-1,y+(i&1),q]):WIDE,L);
  for(const[x,y]of v?[[9,30],[22,32],[37,31],[31,20],[14,18]]:[[11,29],[23,33],[36,29],[31,17],[16,19]])fruit(p,x,y,2.7,o.fruit||'#e8485c');
  if(o.cocoon)cocoonArt(p,37,43);p.at();
  p.outline('auto',{k:.38});shade(p,24,52,16,3);
}}));


// ── dead wood ────────────────────────────────────────────────
/** Cut wood seen end on. */
function rings(p,cx,cy,rx,ry,r){p.ell(cx,cy,rx,ry,r[3]);p.ring(cx,cy,rx,ry,r[4]);p.ring(cx,cy,rx*.62,ry*.62,r[2]);p.ell(cx,cy,rx*.22,ry*.22,r[2]);}
const WOOD='#8f5f3a',PALE='#d9a765';
defObj('stump',themed({w:1,h:1,variants:3,size:[24,22],art(p,o,v){
  const B=ramp(theme()==='meadow'?WOOD:mixHex(WOOD,treeRamps()[1][2],.5)),W=ramp(PALE);
  p.limb([[7,14],[3,18]],2.4,1.4,B);p.limb([[17,14],[21,18]],2.4,1.4,B);p.limb([[12,15],[13,19]],2.6,1.6,B);
  p.gpoly([[4,8],[20,8],[19,17],[5,17]],[B[0],B[1],B[2],B[2],B[3]],{from:[4,0],to:[20,0]});p.line(9,11,9,17,B[1]);p.line(15,11,15,17,B[0]);
  rings(p,12,7.5,8,4.2,W);p.line(12,7,18,5,W[1]);
  if(v===1){p.limb([[8,7],[7,3]],.6,.5,'#58b048');p.ell(5,2.5,2,1,'#6cc850');p.ell(9,2,2,1,'#8ce060');}
  if(v===2)toadstool(p,19,17,3.4,'#e8703c');
  done(p,12,18,11,3);
}}));
/** A log lying left to right; moss 0..1. */
function logArt(p,moss){
  const B=ramp(WOOD),W=ramp(PALE);
  p.limb([[31,9],[36,3]],2.2,1.8,B);p.ell(36.5,2.6,1.8,1.4,W[3]);
  p.limb([[8,13],[46,13]],7,6.6,[B[0],B[1],B[2],B[2],B[3]]);
  p.clip();for(const[x,y,n]of[[14,9,9],[27,8,7],[38,10,9],[18,14,10],[33,15,8],[12,18,8],[25,18,10],[41,16,6]]){p.line(x,y,x+n,y,B[1]);p.set(x+1,y-1,B[4]);}p.unclip();
  if(moss){const G=leaves('#5cae44');for(const[x,w]of[[17,7],[28,8],[41,5]]){scallop(p,x,7.5,w,3,G[1],seeded(x),1.5);scallop(p,x-1,6.4,w-1.5,1.8,G[2],seeded(x+1),1.2);p.rect(x-4,5,3,1,G[4]);}for(const[x,n]of[[14,4],[21,6],[30,5],[43,4]])p.line(x,9,x,9+n,G[1]);
    p.ell(8,13,3.8,6.6,W[2]);p.ell(8,13,2.6,5.2,B[0]);p.ell(7.6,14.5,1.8,3.2,'#241418');}
  else rings(p,8,13,3.8,6.6,W);
}
defObj('log',{w:3,h:1,size:[54,24],art(p){logArt(p,0);done(p,27,20,24,3);}});
defObj('log_mossy',{w:3,h:1,size:[54,28],art(p){p.at(0,4);logArt(p,1);toadstool(p,34,19,4,'#f09a48');toadstool(p,39,21,3,'#f09a48');toadstool(p,22,8,3,'#e8dcc0');p.at();done(p,27,24,24,3);}});
/** A small toadstool standing at (x,y). */
function toadstool(p,x,y,s,c,spots){
  const r=ramp(c),S=ramp('#f0e4cc');p.limb([[x,y],[x,y-s*1.2]],Math.max(.9,s*.34),Math.max(.8,s*.28),[S[1],S[2],S[3],S[3],S[4]]);
  p.rect(x-s*.6,y-s*1.15,s*1.2+1,1,S[1]);
  const top=y-s*1.35;for(let j=0;j<=s;j++){const w=Math.sqrt(Math.max(0,1-(j/s)*(j/s)))*(s+.2);p.rect(Math.round(x-w),Math.round(top-j),Math.round(x+w)-Math.round(x-w)+1,1,j<s*.3?r[1]:j<s*.65?r[2]:r[3]);}
  p.rect(x-s*.5,top-s*.7,Math.max(1,s*.4),1,r[4]);
  if(spots){p.clip();for(const[u,v]of[[-.6,.25],[.25,.6],[.7,.15],[-.1,.1]]){p.set(x+u*s,top-v*s,'#fff8ec');if(s>4)p.rect(x+u*s,top-v*s,2,1,'#fff8ec');}p.unclip();}
}

// ── bushes, rocks ────────────────────────────────────────────
/** berry:true or '#hex', flower:'#hex' dots it with blossom. */
defObj('bush',themed({w:1,h:1,variants:3,size:[26,23],art(p,o,v){
  const L=treeRamps(o.c)[0];p.ell(13,14,9,4,L[0]);
  boughs(p,[[['M',7,15,1],['M',18,15,0],['S',13,17,0],['L',12,10,2],['S',7,9,3],['S',14,6,3]],
    [['S',19,16,0],['M',11,16,0],['M',18,12,1],['L',9,11,2],['M',9,7,3]],
    [['M',6,16,1],['S',12,17,0],['M',19,14,1],['M',9,11,2],['L',16,9,2],['S',14,6,3]]][v],L);
  if(o.berry){const c=o.berry===true?'#e84858':o.berry;for(const[x,y]of[[6,13],[11,15],[17,14],[15,8],[9,8]]){const r=ramp(c);p.rect(x,y,2,2,r[2]);p.set(x+1,y+1,r[1]);p.set(x,y,r[4]);}}
  if(o.flower)for(const[x,y]of[[6,13],[12,15],[18,13],[15,7],[9,9]]){const r=ramp(o.flower);p.rect(x-1,y,3,1,r[3]);p.rect(x,y-1,1,3,r[3]);p.set(x,y,'#ffe070');}
  p.outline('auto',{k:.4});shade(p,13,19,10,2.4);
}}));
/** Stone colour by theme. */
const STONE={meadow:'#a8a19c',forest:'#8e958e',pond:'#929c98',spore:'#8f84ac',sky:'#dcd4f4',honey:'#d49c44',desert:'#c88c5c',city:'#a2a6b4',neon:'#6c6a94',micro:'#aca498',ant:'#a07454',root:'#62588a',moon:'#b4b6cc'};
/** Moss grows on stones only where there is weather. */
const MOSSY=()=>!/moon|desert|root|ant|honey|neon|sky/.test(theme());
const stone=()=>ramp(STONE[theme()]||'#a4a4ac');
/** A chiselled stone filling the box (x,y,w,h): top plane lit, right side dark. */
function chisel(p,x,y,w,h,r,k=0){
  const P=pts=>pts.map(([u,v])=>[x+u*w,y+v*h]);
  const S=k?[[0,1],[.02,.55],[.2,.16],[.52,0],[.84,.12],[1,.5],[.98,1]]:[[0,1],[0,.6],[.12,.25],[.4,.02],[.7,0],[.95,.35],[1,1]];
  p.poly(P(S),r[2]);
  p.poly(P(k?[[.02,.55],[.2,.16],[.52,0],[.84,.12],[.62,.4],[.3,.52]]:[[0,.6],[.12,.25],[.4,.02],[.7,0],[.6,.36],[.22,.5]]),r[3]);
  p.poly(P(k?[[.84,.12],[1,.5],[.98,1],[.66,1],[.62,.4]]:[[.7,0],[.95,.35],[1,1],[.62,1],[.6,.36]]),r[1]);
  const a=P(k?[[.2,.18],[.5,.04],[.62,.4],[.3,.52]]:[[.14,.27],[.4,.05],[.6,.36],[.22,.5]]);p.line(a[0][0],a[0][1],a[1][0],a[1][1],r[4]);
  p.clip();p.rect(x+w*.1,y+h-2,w*.52,1,r[1]);p.rect(x+w*.62,y+h-2,w*.38,2,r[0]);p.unclip();for(const q of[x,x+w-1])p.set(q,y+h-1,null);
}
defObj('rock',themed({w:1,h:1,variants:3,size:[22,20],art(p,o,v){
  const r=stone();
  if(v===0){chisel(p,3,4,16,13,r);p.line(8,11,10,14,r[1]);}
  if(v===1){chisel(p,8,3,12,14,r,1);chisel(p,2,10,9,7,r);}
  if(v===2){chisel(p,2,6,17,11,r,1);if(MOSSY())p.clip();const G=leaves('#6cb84c');if(MOSSY())for(const[x,y,w]of[[4,8,5],[8,6,6],[13,7,4]]){p.rect(x,y,w,2,G[2]);p.rect(x,y,w-2,1,G[3]);p.rect(x+1,y+2,w-2,1,G[1]);}p.unclip();}
  done(p,11,17,10,2.4);
}}));
defObj('boulder',themed({w:2,h:2,variants:2,size:[40,40],art(p,o,v){
  const r=stone();chisel(p,4,5,31,31,r,v);
  p.path([[13,20],[16,25],[14,31]],r[1]);p.path([[26,18],[29,24],[27,29]],r[0]);p.path([[16,25],[20,27]],r[1]);p.rect(9,24,3,1,r[3]);p.rect(20,31,4,1,r[3]);
  if(MOSSY()){const G=leaves('#66b04a');p.clip();for(const[x,y,w]of v?[[18,5,7],[14,7,9],[12,9,5]]:[[16,5,8],[12,7,10],[10,9,5]]){p.rect(x,y,w,2,G[2]);p.rect(x+1,y-1,w-3,1,G[3]);p.rect(x+1,y+2,w-3,1,G[1]);}p.line(14,10,14,13,G[1]);p.unclip();}
  chisel(p,28,28,9,9,r,1);done(p,20,36,18,3.2);
}}));

// ── fences and hedges: they look at their neighbours ─────────
const UP=1,RIGHT=2,DOWN=4,LEFT=8,_near=new WeakMap();
/** Which sides touch another object of the same kind (or the edge of the map). */
function sides(o){
  if(o._sides!==undefined)return o._sides;let ix=_near.get(World.objs);
  if(!ix){ix=new Set();for(const q of World.objs)if(q.def.joins)for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)ix.add(q.type+(q.x+i)+','+(q.y+j));_near.set(World.objs,ix);}
  const has=(x,y)=>!World.inside(x,y)||ix.has(o.type+x+','+y);
  return o._sides=(has(o.x,o.y-1)?UP:0)|(has(o.x+1,o.y)?RIGHT:0)|(has(o.x,o.y+1)?DOWN:0)|(has(o.x-1,o.y)?LEFT:0);
}
/** Register an object that joins up: tile(p,o,seed,frame,sides). On contact sheets it shows a middle piece. */
function defLinked(id,d){
  const C=new Map();d.joins=true;d.art=(p,o,s,f)=>d.tile(p,o,s,f,o.v?UP|DOWN:LEFT|RIGHT);
  const draw=(g,x,y,t,o)=>{
    const n=d.frames||1,f=n>1?Math.floor(t/(60/(d.fps||4))+o.seed)%n:0,v=d.variants?o.seed%d.variants:0,m=sides(o),k=[theme(),m,v,f,o.o.c,o.o.v,o.o.picket,o.o.flower].join('|');
    let im=C.get(k);if(!im){const p=new Px(d.size[0],d.size[1]);d.tile(p,o.o,v,f,m);C.set(k,im=p.canvas());}
    g.drawImage(im,Math.round(x+(o.w*TS-im.width)/2),Math.round(y-im.height));};
  Object.defineProperty(d,'draw',{get:()=>World.map?draw:undefined,enumerable:true});return defObj(id,d);
}
/** c:'#hex' paint, picket:true pointed white boards, v:true forces a vertical run. */
defLinked('fence',{w:1,h:1,size:[16,24],tile(p,o,s,f,m){
  const r=ramp(o.c||(o.picket?'#ece6d8':mixHex(THEMES[theme()].planks,'#e8b070',.35)));if(o.v)m|=UP|DOWN;
  const rail=(x,w)=>{for(const y of[11,16]){p.rect(x,y,w,1,r[3]);p.rect(x,y+1,w,1,r[2]);p.rect(x,y+2,w,1,r[1]);}};
  if(m&UP){p.rect(6,0,4,12,r[2]);p.rect(6,0,1,12,r[3]);p.rect(9,0,1,12,r[1]);}
  if(m&DOWN){p.rect(6,12,4,12,r[2]);p.rect(6,12,1,12,r[3]);p.rect(9,12,1,12,r[1]);}
  if(m&LEFT)rail(0,7);if(m&RIGHT)rail(9,7);
  const board=(x,y,w)=>{p.rect(x,y+2,w,21-y,r[2]);p.rect(x,y+2,1,21-y,r[4]);p.rect(x+w-1,y+2,1,21-y,r[1]);p.rect(x+1,y,w-2,2,r[3]);p.rect(x,y+1,1,1,r[3]);p.rect(x,22,w,1,r[0]);};
  if(o.picket){if(m&LEFT)board(1,9,3);if(m&RIGHT)board(12,9,3);board(6,7,4);}
  else{board(5,6,6);p.rect(6,12,1,1,r[0]);p.rect(6,17,1,1,r[0]);p.rect(8,14,1,3,r[1]);}
  p.outline();p.behind=true;p.rect(m&LEFT?0:3,22,(m&RIGHT?16:14)-(m&LEFT?0:3),2,SHADOW);p.behind=false;
}});
/** flower:'#hex' dots it with blooms. */
defLinked('hedge',{w:1,h:1,variants:4,size:[16,25],tile(p,o,v,f,m){
  const L=treeRamps(o.c)[0],l=m&LEFT,r=m&RIGHT,x0=l?0:1,x1=r?16:15,y0=m&UP?0:3,y1=m&DOWN?25:23;
  p.rect(x0+(l?0:1),y0,x1-x0-(l?0:1)-(r?0:1),y1-y0,L[1]);
  // clipped into rows of little cushions, 8px apart and staggered, so the pattern runs on from tile to tile
  const front=m&DOWN?99:12;
  for(let k=-1;k<7;k++)for(let x=(k&1)*4;x<=16;x+=8){
    const y=k*4+1,cx=x,low=y>front;if(y<y0-1||y>y1-1||(!l&&cx<3)||(!r&&cx>13))continue;
    const top=!(m&UP)&&y<y0+4,[a,b,c,d]=low?[L[0],L[1],L[1],L[2]]:top?[L[1],L[2],L[3],L[4]]:[L[1],L[2],L[2],L[3]],h=hash2(cx&15?cx:0,k&1,v&1?5:9);
    p.ell(cx+.5,y+.8,4,3,a);p.ell(cx,y,3.4,2.4,b);p.ell(cx-.8,y-.7,2.2,1.4,c);
    p.set(cx-2,y-1,d);p.set(cx-1,y-2,d);if(h<.5)p.set(cx+1,y,d);p.set(cx+2,y+1,a);
  }
  if(!(m&DOWN)){p.clip();p.rect(0,21,16,2,L[0]);for(const x of[1,5,9,13])p.set(x+(v&1),21,L[1]);p.unclip();}
  if(!l)p.clip().rect(x0,y0,1,y1-y0,L[3]).unclip();
  if(o.flower)for(const[x,y]of[[3,6],[11,4],[7,12],[13,14]].slice(v&1)){const q=ramp(o.flower);p.rect(x-1,y,3,1,q[3]);p.rect(x,y-1,1,3,q[2]);p.set(x,y,'#fff4b0');}
  // whatever leaned over the edge of a side that carries on belongs to the neighbour
  p.outline('auto',{k:.4});if(!(m&DOWN)){p.behind=true;p.rect(x0,23,x1-x0,2,SHADOW);p.behind=false;}
}});

// ── water's edge ─────────────────────────────────────────────
/** Sway offset for a 4-frame breeze loop. */
const SWAY=[0,1,0,-1];
/** A single grass blade, curved to its tip, 2px at the base. */
function blade(p,x,y,h,lean,r,lit){const c=lit?r[3]:r[2];p.curve(x+1,y,x+1+lean*.2,y-h*.6,x+lean,y-h+1,r[1]);p.curve(x,y,x+lean*.2,y-h*.6,x+lean,y-h,c);p.rect(x,y-h*.35,2,h*.35,c);p.rect(x+1,y-h*.35,1,h*.35,r[1]);}
defObj('reeds',themed({w:1,h:1,variants:3,frames:4,fps:2,size:[24,34],art(p,o,v,f){
  const r=leaves(mixHex(THEMES[theme()].tall,'#a8c850',.45)),w=SWAY[f];
  for(const[x,h,l,k]of[[[5,20,-4,0],[9,28,-1,1],[17,22,4,0],[13,30,2,0],[7,14,-3,1],[15,17,3,1],[11,20,0,1]],[[6,25,-3,1],[11,31,1,0],[16,25,4,0],[9,18,-3,0],[14,20,2,1],[18,14,3,1]],[[4,16,-3,0],[8,24,-3,1],[12,29,-1,0],[16,30,3,0],[10,17,0,1],[18,18,3,1],[14,13,1,1]]][v])blade(p,x,32,h,l+w,r,k);
  done(p,12,31,9,2.2);
}}));
defObj('cattail',themed({w:1,h:1,variants:2,frames:4,fps:2,size:[24,40],art(p,o,v,f){
  const r=leaves(mixHex(THEMES[theme()].tall,'#a8c850',.4)),b=ramp('#8a4f2c'),w=SWAY[f];
  for(const[x,h,l,k]of[[4,20,-3,0],[18,22,4,0],[8,16,-3,1],[15,15,3,1]])blade(p,v?22-x:x,38,h,(v?-l:l)+w,r,k);
  for(const[x,h,l]of v?[[8,30,-2],[14,25,2]]:[[11,33,0],[16,27,2],[6,24,-2]]){const tx=x+l+w,ty=38-h;p.curve(x,38,x+l*.3,38-h*.5,tx,ty,r[2]);p.line(tx,ty-3,tx,ty,r[3]);p.ball(tx,ty+4,1.6,4.2,b);p.set(tx-1,ty+2,b[4]);p.set(tx-1,ty+3,b[4]);}
  done(p,12,37,9,2.2);
}}));
/** A lily pad with its notch at angle a. */
function pad(p,x,y,rx,ry,a,r){
  p.ell(x,y+1,rx,ry,r[0]);p.ell(x,y,rx,ry,r[2]);p.ell(x-1,y-.6,rx*.72,ry*.66,r[3]);
  const c=Math.cos(a),n=Math.sin(a)*ry/rx;for(let i=0;i<6;i++){const b=a+.9+i*.88;p.line(x,y,x+Math.cos(b)*rx*.8,y+Math.sin(b)*ry*.8,r[2]);}
  p.poly([[x-c,y-n],[x+Math.cos(a-.28)*rx*1.4,y+Math.sin(a-.28)*ry*1.5],[x+Math.cos(a+.28)*rx*1.4,y+Math.sin(a+.28)*ry*1.5]],null);
}
const padRamp=()=>leaves({spore:'#5a9c88',sky:'#80d8b8',neon:'#3a8c78',root:'#48b8a0'}[theme()]||'#52b050');
defObj('lilypad',themed({w:1,h:1,flat:true,solid:false,variants:4,size:[20,16],art(p,o,v){const r=padRamp();
  if(v===0)pad(p,10,8,7.5,5,.6,r);if(v===1)pad(p,10,8,7,4.6,2.5,r);if(v===2){pad(p,6,6,4.6,3.2,.3,r);pad(p,14,11,4,2.8,3.6,r);}if(v===3){pad(p,11,9,6.5,4.4,5.4,r);pad(p,4,4,2.6,1.8,1,r);}
  p.outline();}}));
defObj('lilyflower',themed({w:1,h:1,flat:true,solid:false,variants:2,size:[20,18],art(p,o,v){
  const r=padRamp(),c=ramp(o.color||(v?'#f8f0f8':'#f48cb8'));pad(p,10,11,7.5,5,v?2.6:.5,r);
  const x=9,y=8,pt=(u,h,w,t)=>p.poly([[x,y+3],[x+u-w,y-h*.45],[x+u,y-h],[x+u+w,y-h*.45],[x+1,y+3]],t);
  pt(-6,1.5,1.5,c[1]);pt(6,1.5,1.5,c[1]);pt(-3.6,5,1.8,c[2]);pt(4,5,1.8,c[2]);pt(0,7,2.2,c[3]);p.rect(x-3,y+1,8,2,c[2]);p.rect(x-2,y,5,2,c[3]);p.line(x,y-5,x,y-1,c[4]);p.rect(x,y,2,1,'#f8d048');p.outline();
}}));

// ── flowers ──────────────────────────────────────────────────
/** A stem with a pair of leaves. */
function stem(p,x,y0,y1,lean,r){p.curve(x,y1,x,(y0+y1)/2,x+lean,y0,r[2]);p.curve(x+1,y1,x+1,(y0+y1)/2,x+1+lean,y0,r[1]);const y=lerp(y0,y1,.6);p.poly([[x,y+2],[x-6,y-2],[x-3,y-3],[x,y]],r[3]);p.poly([[x+1,y+4],[x+7,y],[x+5,y-1],[x+1,y+2]],r[2]);}
/** A daisy face: n petals round a disc, worked out pixel by pixel so the petals stay separate. */
function daisy(p,x,y,R,n,c,disc,d0=.4){
  for(let j=-Math.ceil(R);j<=R;j++)for(let i=-Math.ceil(R);i<=R;i++){
    const d=Math.hypot(i,j),k=Math.abs(Math.cos(n*(Math.atan2(j,i)+Math.PI/2)/2)),edge=R*(.7+.32*Math.sqrt(k));if(d>edge)continue;
    p.set(x+i,y+j,k<.34&&d>R*.4?c[1]:d>edge-1.2&&i+j<0?c[4]:i+j>R*.55?c[2]:c[3]);}
  p.ball(x,y,R*d0,R*d0,disc);
}
const STEM=leaves('#4ca048');
/** color:'#hex' */
defObj('bigflower',{w:1,h:1,variants:4,frames:4,fps:2,size:[22,32],art(p,o,v,f){
  const c=ramp(o.color||['#f0708c','#f8f4ec','#f0a030','#a878e8'][v]);stem(p,10,11,29,SWAY[f],STEM);daisy(p,10+SWAY[f],10,9,6,c,v===2?'#8a4828':'#f8c838');done(p,11,29,7,2);}});
defObj('sunflower',{w:1,h:1,variants:2,frames:4,fps:2,size:[24,42],art(p,o,v,f){
  const c=ramp(o.color||'#f8c020'),w=SWAY[f],x=11+w,y=v?13:11;stem(p,11,y,39,w,STEM);daisy(p,x,y,10.5,10,c,'#7a4424',.46);p.set(x-2,y-1,'#c88848');p.set(x,y-2,'#c88848');p.set(x+1,y+1,'#4c2818');p.set(x-1,y+2,'#4c2818');done(p,12,39,7,2);}});
/** One tulip head. */
function tulipHead(p,x,y,c){p.poly([[x-3,y-3],[x-1.5,y-1],[x,y-4],[x+2.5,y-1],[x+4,y-3],[x+4,y+2],[x+2,y+4],[x-1,y+4],[x-3,y+2]],c[2]);p.rect(x-3,y-2,1,4,c[3]);p.rect(x-1,y-2,2,5,c[3]);p.set(x-1,y-2,c[4]);p.rect(x+3,y-1,1,3,c[1]);p.rect(x-1,y+3,3,1,c[1]);}
function tulipPlant(p,u,w,c){p.poly([[7,u+24],[1,u+15],[2,u+11],[6,u+17],[8,u+24]],STEM[2]);p.line(2,u+13,6,u+21,STEM[3]);p.poly([[8,u+24],[13,u+17],[14,u+13],[11,u+18],[8,u+23]],STEM[1]);p.curve(7,u+24,7,u+16,7+w,u+10,STEM[2]);p.curve(8,u+24,8,u+16,8+w,u+10,STEM[1]);tulipHead(p,7+w,u+6,c);}
/** color:'#hex' */
defObj('tulip',{w:1,h:1,variants:4,frames:4,fps:2,size:[16,26],art(p,o,v,f){
  tulipPlant(p,0,SWAY[f],ramp(o.color||['#f05068','#f8c838','#f088c0','#a468e0'][v]));done(p,8,23,6,1.8);}});
/** Somebody hiding as a tulip. For three quarters of a second out of two and a half she gives herself away. k: 0 peeks out of the flower · 1 shifts her feet · 2 only blinks, but stands half a tile out of line. color */
defObj('tulip_shy',{w:1,h:1,frames:40,fps:4,size:[16,34],note:'k: 0 peeks, 1 has feet, 2 stands out of line',art(p,o,v,f){
  const k=o.k|0,w=SWAY[(f>>1)%4],now=f%10>(k===2?8:6),up=k===2?0:k===1&&now?5:8,x=7+w,y=up+6;tulipPlant(p,up,w,ramp(o.color));
  if(k===1&&now){const q=f%2;p.rect(5,up+25,1,2+q,'#2a1c18');p.rect(10,up+25,1,3-q,'#2a1c18');p.rect(3,up+26+q,3,1,'#2a1c18');p.rect(10,up+27-q,3,1,'#2a1c18');}
  if(k!==1&&now)for(const d of[-2,1]){p.rect(x+d,y-2,2,3,'#ffffff');p.rect(x+d+(f%10===8?0:1),y-1,1,2,'#201428');}
  done(p,8,k===2?23:31,6,1.8);}});
/** A little stone-edged garden bed. color:'#hex' plants it all one colour. */
defObj('flowerbed',{w:2,h:1,variants:3,size:[36,24],art(p,o,v){
  const S=ramp('#b8b0a8');p.rect(3,10,30,8,'#7a5238');
  const C=o.color?[o.color,mixHex(o.color,'#ffffff',.35)]:[['#f05868','#f8d048'],['#f090c8','#f8f4ec'],['#8c78f0','#f8a040']][v];
  const bloom=(x,y,c)=>{const r=ramp(c);p.rect(x,y+3,1,3,STEM[1]);p.set(x-1,y+4,STEM[2]);p.set(x+1,y+3,STEM[3]);p.rect(x-1,y,3,1,r[3]);p.rect(x-1,y+1,3,1,r[2]);p.rect(x,y-1,1,1,r[4]);p.rect(x,y+2,1,1,r[1]);p.set(x,y+1,'#fff2a0');};
  for(let i=0;i<7;i++){p.ell(4+i*4.6,11,2.2,1.6,STEM[1]);bloom(4+i*4.6,5+(i&1),C[(i+1)&1]);}for(let i=0;i<6;i++){p.ell(6+i*4.8,15,2.4,1.6,STEM[2]);bloom(6+i*4.8,10+(i&1),C[i&1]);}
  for(let i=0;i<8;i++){const x=2+i*4;p.rect(x,17,4,4,S[2]);p.rect(x,17,3,1,S[4]);p.rect(x+3,18,1,3,S[0]);p.rect(x,20,3,1,S[1]);}
  done(p,18,21,16,2);
}});

// ── mushrooms ────────────────────────────────────────────────
/** Mushroom colours that suit the theme. */
const caps=()=>({spore:['#a868d0','#58b8c0','#e078b0','#7f78d8'],root:['#58e0cc','#c078f0','#f0c860','#58a8f0'],micro:['#e0503c','#c88848','#e8b048','#d87048']}[theme()]||['#e0503c','#c08048','#e8a840','#b070c0']);
/** Little clusters. c:'#hex' */
defObj('mushroom_s',themed({w:1,h:1,variants:4,size:[20,18],art(p,o,v){
  const c=o.c||caps()[v];
  for(const[x,y,s]of[[[6,14,4],[14,15,3]],[[10,14,5]],[[5,13,3],[13,13,4.4],[8,16,2.6]],[[7,15,3.6],[14,13,3]]][v])toadstool(p,x,y,s,c,v!==1&&s>3.5);
  done(p,10,15,8,1.8);}}));
/** A big mushroom seen slightly from below, so the gills show. glow:'#hex' lights them. */
function mushroom(p,cx,base,s,c,gill,o={}){
  const r=ramp(c),g=ramp(gill),S=ramp(o.stem||'#f0e2c8'),top=base-s*1.5,rx=s,ry=s*.3;
  // stem with a swollen foot and a skirt
  p.gpoly([[cx-s*.2,top],[cx+s*.2,top],[cx+s*.24,base-s*.5],[cx+s*.34,base],[cx-s*.34,base],[cx-s*.24,base-s*.5]],[S[1],S[2],S[3],S[3],S[4]],{from:[cx-s*.3,0],to:[cx+s*.35,0]});
  p.ell(cx,base-1,s*.33,Math.max(1,s*.09),S[2]);p.rect(cx-s*.28,base-1,s*.2,1,S[4]);
  // cap
  for(let y=Math.floor(top-s*.92);y<=top;y++){const k=(top-y)/(s*.92),w=Math.sqrt(Math.max(0,1-Math.pow(k,2.1)))*(rx+.4);for(let x=Math.ceil(cx-w);x<=cx+w;x++){const u=(x-cx)/rx,l=k*.62-u*.5+Math.sqrt(Math.max(0,1-u*u-k*k))*.5;p.set(x,y,l<.06?r[0]:l<.36?r[1]:l<.72?r[2]:l<.93?r[3]:r[4]);}}
  // gills
  p.ell(cx,top,rx,ry,r[1]);p.ell(cx,top+.6,rx*.93,ry*.86,g[2]);
  p.clip();const n=Math.round(s*.9);for(let i=0;i<=n;i++){const a=TAU*i/n;p.line(cx+Math.cos(a)*s*.26,top+Math.sin(a)*ry*.3,cx+Math.cos(a)*rx*.88,top+.6+Math.sin(a)*ry*.8,g[i&1?3:1]);}p.unclip();
  p.ell(cx,top+.5,s*.24,ry*.34,S[1]);p.gpoly([[cx-s*.2,top+1],[cx+s*.2,top+1],[cx+s*.21,top+s*.4],[cx-s*.21,top+s*.4]],[S[1],S[2],S[3],S[3],S[4]],{from:[cx-s*.25,0],to:[cx+s*.3,0]});
  if(s>8){const y=top+s*.52;p.poly([[cx-s*.2,y-s*.12],[cx+s*.2,y-s*.12],[cx+s*.36,y+s*.12],[cx-s*.36,y+s*.12]],S[3]);p.line(cx-s*.34,y+s*.12,cx+s*.34,y+s*.12,S[1]);}
  // spots
  if(o.spots!==false){p.clip();for(const[u,v,q]of[[-.45,.42,.15],[.1,.62,.17],[.55,.36,.13],[-.1,.26,.1],[-.72,.2,.08],[.3,.84,.08]]){const x=cx+u*s,y=top-v*s*.92;if(s<11&&q<.12)continue;p.ell(x,y,q*s,q*s*.72,o.spot||'#fff6e6');if(s>16)p.rect(x-q*s*.4,y+q*s*.6,q*s*.9,1,'#d8c4b8');}p.unclip();}
}
/** c, gill:'#hex' */
defObj('mushroom_m',themed({w:1,h:1,variants:3,size:[30,34],art(p,o,v){
  const c=o.c||caps()[v];mushroom(p,14.5,30,12.5,c,o.gill||'#f0d8b8',{spots:v!==1});if(v===2)toadstool(p,24,31,3.4,c);done(p,15,30,9,2.4);}}));
/** The village giants. c, gill:'#hex' (the light follows gill if you also pass light). */
defObj('mushroom_giant',themed({w:2,h:2,variants:2,size:[68,90],light:{y:-46,r:62,c:'#b8f0d8'},art(p,o,v){
  const c=o.c||caps()[v*2],g=o.gill||'#8cf4d4';mushroom(p,33.5,84,32,c,g,{stem:theme()==='spore'?'#e4d8ec':'#f0e2c8'});
  p.clip();for(const[x,y,n]of[[28,62,7],[37,68,9],[31,73,6]])p.line(x,y,x,y+n,'#c8b4a8');p.unclip();
  toadstool(p,14,85,5,c,true);toadstool(p,53,86,4,c);
  for(const[x,y]of[[18,46],[27,49],[43,50],[51,45],[34,53]]){p.set(x,y,'#f4fff8');p.set(x,y+3,g);}
  done(p,34,84,20,3.4);}}));
/** A ring you could step through. Lies flat; walkable. */
defObj('fairyring',themed({w:3,h:3,flat:true,solid:false,size:[52,54],art(p){
  const C=caps(),G=ramp(THEMES[theme()].ground[1]);
  const spots=[];for(let i=0;i<13;i++){const a=TAU*i/13+.2;spots.push([26+Math.cos(a)*21,30+Math.sin(a)*18,i]);}
  spots.sort((a,b)=>a[1]-b[1]);for(const[x,y,i]of spots)toadstool(p,x,y+2,[3.2,2.4,3.8][i%3],C[(i%3)&1?1:0],i%3===2);
  p.outline();p.behind=true;for(let y=6;y<54;y++)for(let x=0;x<52;x++){const d=Math.hypot((x-26)/24,(y-30)/21)+(vnoise(x/3,y/3,5)-.5)*.12;if(d<1&&d>.62)p.set(x,y,G[1]+'c0');else if(d<=.62&&hash2(x,y,3)<.05)p.set(x,y,G[3]);}p.behind=false;
}}));
/** Pulsing cave light. c:'#hex' (pass light:{…} too if you change it) */
defObj('glowshroom',{w:1,h:1,variants:3,frames:4,fps:2.5,size:[28,32],light:{y:-14,r:46,c:'#70f0d8',flicker:true},art(p,o,v,f){
  const k=[0,.5,1,.5][f],c=mixHex(o.c||'#38c8b8','#f0fff8',k*.35),r=ramp(c);
  const cap=(x,y,s)=>{p.limb([[x,y],[x-1,y-s*.9],[x,y-s*1.7]],1.1,.9,['#5a7890','#7ca8b0','#b8dcd8','#d8f4ec','#f0fff8']);const t=y-s*1.7;p.ell(x,t,s,s*.3,mixHex(c,'#ffffff',.55+k*.3));for(let j=0;j<=s*1.1;j++){const w=Math.sqrt(1-Math.pow(j/(s*1.12),2))*s;p.rect(Math.round(x-w),t-j,Math.round(x+w)-Math.round(x-w)+1,1,r[j<s*.25?1:j<s*.65?2:3]);}p.rect(x-s*.4,t-s*.7,2,1,'#ffffff');p.set(x+s*.4,t-s*.35,r[4]);};
  for(const[x,y,s]of[[[8,26,4],[20,27,3.4],[14,28,6]],[[18,25,5.5],[8,28,4.4]],[[13,26,6.5],[21,28,3],[6,28,3]]][v])cap(x,y,s);
  p.outline();p.behind=true;const h=o.c||'#50f0d8';p.ell(14,17,11+k*1.5,11+k*1.5,h+(k>.7?'34':'28'));p.behind=false;shade(p,14,28,9,2);
}});

// ── crystals and caves ───────────────────────────────────────
/** One six-sided prism leaning by l. */
function prism(p,x,y,w,h,l,r){const t=y-h;
  p.poly([[x-w,y],[x-w+l,t+w*1.2],[x+l,t],[x+w+l,t+w*1.2],[x+w,y]],r[2]);
  p.poly([[x-w,y],[x-w+l,t+w*1.2],[x+l,t],[x-w*.2+l,t+w*1.5],[x-w*.2,y]],r[3]);
  p.poly([[x+w*.45,y],[x+w*.45+l,t+w*1.4],[x+l,t],[x+w+l,t+w*1.2],[x+w,y]],r[1]);
  p.line(x-w*.2+l,t+w*1.5,x-w*.2,y,r[4]);p.line(x-w+l+1,t+w*1.2+1,x-w+1,y-3,'#ffffff');}
/** c:'#hex' */
defObj('crystal',{w:1,h:1,variants:3,frames:4,fps:2,size:[28,36],light:{y:-14,r:42,c:'#90c8ff'},art(p,o,v,f){
  const r=ramp(o.c||'#5cb0f0'),A=[[[8,30,3,14,-3],[19,30,3.4,17,3],[13,32,4.4,26,0]],[[19,29,3,20,2],[7,31,3,12,-2],[12,32,4.2,22,-2]],[[8,30,3.4,20,-3],[17,32,4.6,24,2],[23,32,2.4,9,2]]][v];
  for(const[x,y,w,h,l]of A)prism(p,x,y,w,h,l,r);
  const[x,y,w,h,l]=A[f%3];p.outline();if(f<3){const sx=x+l-1,sy=y-h+6;p.rect(sx-2,sy,5,1,'#ffffff');p.rect(sx,sy-2,1,5,'#ffffff');}shade(p,14,32,11,2.6);
}});
defObj('stalagmite',themed({w:1,h:1,variants:3,size:[22,38],art(p,o,v){
  const r=stone(),one=(x,y,w,h)=>{p.gpoly([[x-w,y],[x-w*.6,y-h*.4],[x-w*.3,y-h*.75],[x,y-h],[x+w*.35,y-h*.7],[x+w*.6,y-h*.35],[x+w,y]],[r[0],r[1],r[2],r[2],r[3]],{from:[x-w*.8,0],to:[x+w,0]});p.clip();for(const k of[.18,.4,.62])p.curve(x-w,y-h*k,x,y-h*k+3,x+w,y-h*k,r[1]);p.line(x-w*.3,y-h*.7,x-w*.55,y-h*.3,r[4]);p.unclip();};
  if(v===0){one(15,33,5,16);one(9,34,6.5,30);}if(v===1){one(6,33,4.5,18);one(13,34,6.5,25);}if(v===2){one(11,34,7,33);}
  done(p,11,34,10,2.4);}}));
/** Hangs over a cliff edge (the default 22px reaches the lip) or anything taller: len:px. c:'#hex' flowers. */
defObj('vine',themed({w:1,h:1,variants:3,solid:false,size:o=>[18,o.len||22],art(p,o,v){
  const L=treeRamps()[0],rnd=seeded(9+v),H=p.h-4,leaf=(x,y,d,k)=>{x=Math.round(x);p.rect(x+d*2-1,y,3,2,k?L[3]:L[2]);p.set(x+d*3,y+1,L[1]);p.set(x+d*2,y+2,L[1]);if(k)p.set(x+d*2-1,y,L[4]);};
  for(const[x,k]of[[[4,1],[13,.6]],[[4,.55],[12,1]],[[3,.7],[9,1],[15,.5]]][v]){const n=Math.round(H*k);let px=x;for(let y=2;y<n;y++){px=x+Math.sin(y*.3+x)*1.2;p.set(px,y,L[0]);if(y%6===4){leaf(px,y,-1,rnd()<.8);leaf(px,y+3,1,rnd()<.3);}}leaf(px,n,0,1);if(o.c&&k>.5)for(let y=9;y<n;y+=11){p.rect(px-1,y,3,1,o.c);p.rect(px,y-1,1,3,o.c);p.set(px,y,'#fff4b0');}}
  for(let i=0;i<5;i++)p.ell(2+i*3.4,2+(i&1),1.8,1.3,i<3?L[3]:L[2]);p.outline();}}));

// ── desert ───────────────────────────────────────────────────
const CACT='#4c9c58';
/** Rib lines and spines on a cactus limb. */
function spines(p,pts){for(const[x,y]of pts){p.set(x,y,'#f8f4d8');}}
defObj('cactus',{w:1,h:1,variants:3,size:[30,40],art(p,o,v){
  const r=ramp(CACT);
  if(v===0){p.limb([[8,14],[8,21],[14,24]],2.8,2.6,r);p.limb([[23,10],[23,17],[16,20]],2.8,2.6,r);p.limb([[15,6],[15,35]],4.4,4.8,r);p.clip();p.line(14,6,14,34,r[1]);p.line(17,6,17,34,r[1]);p.line(8,13,8,20,r[1]);p.line(23,9,23,16,r[1]);p.unclip();
    spines(p,[[12,10],[15,14],[18,11],[12,20],[15,25],[18,29],[12,30],[7,16],[9,19],[22,12],[24,15]]);p.rect(14,1,3,2,'#f07090');p.set(15,0,'#f8a8c0');p.set(15,2,'#f8d048');}
  if(v===1){p.ball(9,28,7,7.5,r);p.ball(20,29,6,6.5,r);p.ball(14,17,6,7.5,r);p.clip();for(const[x,y,h]of[[9,28,7],[20,29,6],[14,17,7]])for(const k of[-3,0,3])p.curve(x+k*.6,y-h,x+k*1.6,y,x+k*.6,y+h,r[1]);p.unclip();spines(p,[[6,25],[11,24],[8,31],[18,27],[23,30],[12,14],[16,18],[13,21]]);p.rect(13,8,3,2,'#f0a040');p.set(14,7,'#f8d048');}
  if(v===2){const pd=(x,y,w,h,a)=>{p.ball(x,y,w,h,r,{rot:a});};pd(15,29,6.5,7.5,0);pd(8,18,4.6,6.4,-.3);pd(21,17,4.8,6.6,.35);pd(14,10,3.8,5.4,0);pd(26,8,2.8,4,.3);spines(p,[[12,26],[17,28],[14,32],[7,15],[9,20],[20,14],[22,19],[13,8],[15,12],[26,7]]);for(const[x,y]of[[6,11],[23,10],[14,4],[28,4]]){p.rect(x,y,2,2,'#e84870');p.set(x,y,'#f898b0');}}
  done(p,15,35,10,2.6);}});
/** Round cactus in bloom. c:'#hex' */
defObj('cactus_flower',{w:1,h:1,variants:2,size:[24,26],art(p,o,v){
  const r=ramp('#58a860'),c=ramp(o.c||(v?'#f8c840':'#f0609c'));p.ball(12,16,8.5,7.5,r);p.clip();for(const k of[-5,-2,1,4])p.curve(12+k*.5,8,12+k*1.7,16,12+k*.6,24,r[1]);p.unclip();spines(p,[[6,14],[9,19],[13,13],[16,18],[19,14],[11,22]]);
  p.poly([[12,10],[5,6],[7,3],[10,5],[11,1],[14,1],[14,5],[18,3],[20,6],[13,10]],c[2]);p.poly([[12,9],[8,5],[11,3],[13,3],[16,5]],c[3]);p.set(11,2,c[4]);p.rect(11,6,3,2,'#fff0a0');done(p,12,22,9,2.4);}});
defObj('palm',{w:1,h:1,variants:2,size:[56,62],art(p,o,v){
  const B=ramp('#b07c4c'),L=leaves('#4cac4c'),d=v?-1:1,x=q=>27+q*d,hx=x(4),hy=19;
  // a frond is a feather on a bow: lit along the spine, a fringe hanging under it
  const frond=(dx,rise,dy,w,k)=>{
    const c=[[L[1],L[1],L[0]],[L[3],L[2],L[1]],[L[4],L[3],L[2]]][k],n=Math.abs(dx),s=Math.sign(dx),at=u=>hy-rise*4*u*(1-u)*.9+dy*u*u;
    for(let i=0;i<=n;i++){const u=i/n,y=Math.round(at(u)),t=Math.sin(Math.min(1,u*1.05+.12)*Math.PI)**.7*w,cut=i%3===2?t*.5:t,X1=Math.round(hx+s*i);
      for(let j=0;j<=cut;j++)p.set(X1,y+j,j<1?c[0]:j<cut*.55?c[1]:c[2]);if(i%3===1&&t>2)p.set(X1+s,y+Math.round(t)+1,c[2]);}};
  p.limb([[x(-3),58],[x(-4),45],[x(-1),31],[hx,20]],3.6,2.2,B);p.clip();for(let y=25;y<58;y+=4){p.curve(x(-9),y,x(-1),y+3,x(8),y,B[1]);p.curve(x(-9),y+1,x(-1),y+4,x(8),y+1,B[3]);}p.unclip();
  p.limb([[x(-3),56],[x(-7),59]],1.6,1.2,B);p.limb([[x(-3),56],[x(1),59]],1.6,1.2,B);
  frond(-15*d,2,20,5,0);frond(16*d,2,19,5,0);frond(-24*d,10,3,6,1);frond(22*d,10,4,6,1);
  frond(-19*d,5,14,6,1);frond(19*d,6,15,6,1);frond(-13*d,13,-7,6,2);frond(14*d,13,-6,6,2);
  p.ell(hx,hy,3,2,L[2]);p.set(hx-1,hy-1,L[4]);for(const[a,b]of[[-4,4],[3,5],[-1,7]])p.ball(hx+a,hy+b,2.6,2.6,'#8a5430',{spec:'#e8c090'});
  p.outline('auto',{k:.4});shade(p,x(-3),58,10,2.6);}});
/** roll:n makes it blow back and forth over n tiles (in the world only). */
const TUMBLE={w:1,h:1,solid:false,variants:1,frames:8,fps:8,size:[22,24],art(p,o,v,f){
  const r=ramp('#b08a4c'),a0=f/8*TAU,cx=11,cy=12,rnd=seeded(5);
  p.ell(cx,cy,7,7,r[1]);for(let i=0;i<15;i++){const a=a0+rnd()*TAU,b=a+1.4+rnd()*1.6,R=4+rnd()*5,k=2+rnd()*3;p.curve(cx+Math.cos(a)*R,cy+Math.sin(a)*R,cx+Math.cos((a+b)/2)*(R+k)*1.1,cy+Math.sin((a+b)/2)*(R+k)*1.1,cx+Math.cos(b)*R*.8,cy+Math.sin(b)*R*.8,r[i%3===0?4:i%3===1?3:2]);}
  for(let i=0;i<6;i++){const a=a0+i*1.05,R=3+i%3;p.set(cx+Math.cos(a)*R,cy+Math.sin(a)*R,r[0]);}p.outline();}};
const tumbleDraw=(g,x,y,t,o)=>{const n=(o.o.roll||0)*TS,c=n?((t*.7+o.seed*31)%(n*2+160)):0,go=Math.min(c,n),back=c>n+80?Math.min(c-n-80,n):0,off=go-back,move=n&&(c<n||(c>n+80&&c<n*2+80)),im=objArt(o.def,o,move?(back?-1:1)*0+t:0),hop=move?Math.abs(Math.sin(t*.11))*5:0;
  g.fillStyle='rgba(20,16,50,.24)';g.beginPath();g.ellipse(x+8+off,y-3,7-hop*.4,2,0,0,7);g.fill();g.drawImage(im,Math.round(x-3+off),Math.round(y-22-hop));};
Object.defineProperty(TUMBLE,'draw',{get:()=>World.map?tumbleDraw:undefined,enumerable:true});
defObj('tumbleweed',TUMBLE);
defObj('bones',{w:1,h:1,variants:3,size:[30,24],art(p,o,v){
  const r=['#8a7868','#c0b098','#e8dcc4','#f8f2e2','#ffffff'];
  if(v===0){p.limb([[9,8],[3,6],[2,1]],1.6,.7,r);p.limb([[20,8],[26,6],[27,1]],1.6,.7,r);p.poly([[8,5],[21,5],[21,11],[18,14],[17,20],[12,20],[11,14],[8,11]],r[3]);p.poly([[17,6],[21,6],[21,11],[18,14],[17,20],[15,20],[16,13]],r[1]);p.ell(11,10,1.6,1.8,'#4a3a40');p.ell(18,10,1.4,1.8,'#4a3a40');p.rect(13,17,1,2,'#6a5850');p.rect(15,17,1,2,'#6a5850');p.rect(9,5,7,1,r[4]);}
  if(v===1){for(let i=0;i<4;i++){const x=7+i*5.4,y=[8,5.5,5.5,8][i];p.curve(x,y,x-5+i*.6,13,x+1,19,r[3],2);p.curve(x+1,y+1,x-3.6+i*.6,13,x+2,19,r[1]);}p.limb([[2,12],[7,7],[15,4],[24,7],[28,13]],2,1.2,r);p.clip();for(let x=5;x<27;x+=3)p.line(x,3,x,8,r[1]);p.unclip();}
  if(v===2){p.limb([[6,16],[23,9]],1.8,1.8,r);for(const[x,y]of[[4,14],[6,18],[22,6],[25,10]])p.ball(x,y,2.2,2.2,r);p.ball(18,16,4,3.4,r);p.rect(16,18,5,2,r[2]);p.rect(15,16,2,2,'#4a3a40');p.rect(19,16,2,2,'#4a3a40');p.set(17,19,r[0]);p.set(19,19,r[0]);}
  done(p,15,v===1?18:19,11,2);}});
defObj('dune_grass',{w:1,h:1,solid:false,variants:3,frames:4,fps:2,size:[26,24],art(p,o,v,f){
  const r=leaves(o.c||'#b8b050'),w=SWAY[f];
  // thin blades that lean out of one tuft and nod at the tip; two carry a seed head
  const B=[[[-9,9,0],[8,10,0],[-6,14,1],[6,15,1],[-2,18,2],[2,13,2],[11,6,1]],[[-10,7,1],[9,9,0],[-7,12,0],[4,18,2],[-3,15,2],[8,13,1],[0,11,1]],[[-8,12,1],[10,8,0],[-11,6,0],[-1,17,2],[5,14,1],[-4,10,2],[8,11,2]]][v];
  const D=mixHex(r[0],'#3a3020',.4);for(const[l,h,k]of B){const x=13+l*.22,tx=13+l*1.05+w*(h>11?1:0),ty=22-h,a=[r[1],r[2],r[3]][k];p.curve(x+1,22,x+l*.2+1,ty+1,tx+1,ty+1,D);p.curve(x,22,x+l*.2,ty,tx,ty,a);p.set(tx,ty,r[4]);if(h>14){const s=ramp('#e8cc84');p.rect(tx-1,ty-3,2,4,s[3]);p.set(tx,ty-1,s[1]);p.set(tx-1,ty-3,s[4]);}}
  p.rect(10,21,7,1,r[0]);shade(p,13,21,8,1.6);}});

// ── bees and webs ────────────────────────────────────────────
/** A papery wild hive, hanging from (x,y). */
function hive(p,x,y,s){
  const H=ramp('#e0a040');p.rect(x-1,y,2,4,'#7a4c2c');
  for(const[dy,w,h]of[[4.5,.55,.3],[8,.85,.36],[12.5,1,.4],[17,.86,.36],[20.5,.5,.28]])p.ball(x,y+dy*s/10,w*s,h*s,H);
  p.clip();for(const[dy,w]of[[6.4,.7],[10.4,.95],[14.8,.95],[18.8,.7]])p.curve(x-w*s,y+dy*s/10-1,x,y+dy*s/10+1.5,x+w*s,y+dy*s/10-1,H[0]);p.unclip();
  p.ell(x+1,y+13*s/10,s*.24,s*.22,'#3a2018');p.set(x+1,y+15.4*s/10,H[4]);
}
/** Two-frame honeybee, 4px of it. */
function tinyBee(p,x,y,f){p.set(x-1,y-1,f&1?'#e8f8ff':'#e8f8ffa0');p.set(x,y-(f&1?2:1),'#e8f8ff');p.rect(x-1,y,3,2,'#f8c828');p.rect(x,y,1,2,'#3a2418');p.set(x-2,y,'#3a2418');}
defObj('beehive_tree',themed({w:2,h:1,label:'Look',frames:4,fps:6,size:[52,58],art(p,o,s,f){
  const[L,B]=treeRamps();trunk(p,21,36,56,4.4,B);p.limb([[22,40],[32,34],[43,33]],3,1.8,B);
  boughs(p,WIDE.map(([s,x,y,q])=>[s,x+1,y-1,q]),L);
  hive(p,39,33,8);p.outline();
  const at=[[31,45],[47,40],[43,54]];for(let i=0;i<3;i++){const a=f/4*TAU+i*2;tinyBee(p,at[i][0]+Math.round(Math.cos(a)*2),at[i][1]+Math.round(Math.sin(a)*2),f+i);}
  shade(p,21,55,15,3);
}}));
/** Wall of wax cells; joins up in every direction. Some cells hold honey, some hold somebody asleep. */
defLinked('honeycomb_wall',{w:1,h:1,variants:4,size:[16,28],tile(p,o,v,f,m){
  const r=ramp(o.c||'#e8a428'),y0=m&UP?0:3,cells=[];
  for(let i=0;i<3;i++)for(let j=-1;j<5;j++)cells.push([i*8,j*8+(i&1?4:0)+2,i===1&&j>=0&&j<3?[0,1,2,0,2,1,0,0,1,0,0,2][v*3+j]:(j+4)%2?0:1]);
  const FILL=[['#9a5418','#7c3f10','#b46c28'],['#f8c030','#e8a01c','#ffe890'],['#f4e8c8','#dcc498','#ffffff']]; // empty, honey, sealed
  for(let y=y0;y<28;y++)for(let x=0;x<16;x++){let a=1e9,b=1e9,q=cells[0];for(const c of cells){const d=Math.hypot(x-c[0],(y-c[1])*1.08);if(d<a){b=a;a=d;q=c;}else if(d<b)b=d;}
    const e=b-a,k=FILL[q[2]];p.set(x,y,e<1.7?r[3]:e<2.6&&y>q[1]?r[2]:y<q[1]-1.5&&q[2]===0?k[1]:x===q[0]-1&&y===q[1]-1?k[2]:k[0]);}
  if(!(m&UP)){p.rect(0,3,16,2,r[4]);p.rect(0,5,16,1,r[1]);}
  if(!(m&DOWN)){p.rect(0,25,16,3,r[1]);p.rect(0,27,16,1,r[0]);const x=3+v*3;p.rect(x,22,2,5,'#f8c838');p.set(x,23,'#fff0a0');}
  if(!(m&LEFT))p.rect(0,y0,1,28-y0,r[3]);if(!(m&RIGHT))p.rect(15,y0,1,28-y0,r[1]);p.outline();
}});
/** Orb web that hangs in front of things. s = size in px (default 32). */
defObj('web',{w:1,h:1,solid:false,zoff:-24,size:o=>[o.s||32,o.s||32],art(p,o){
  const n=p.w,c=n/2-.5,R=c,W='#ffffffd8',D='#e8f0ffa0',k=9,A=i=>TAU*i/k+.3,L=i=>R*(.82+hash2(i,3)*.18);
  for(let q=1;q<=4;q++)for(let i=0;i<k;i++){const u=q/4.6,a=A(i),b=A(i+1),ra=L(i%k)*u,rb=L((i+1)%k)*u,m=(a+b)/2,rm=(ra+rb)/2*.86;p.curve(c+Math.cos(a)*ra,c+Math.sin(a)*ra,c+Math.cos(m)*rm*.94,c+Math.sin(m)*rm*.94,c+Math.cos(b)*rb,c+Math.sin(b)*rb,D);}
  for(let i=0;i<k;i++)p.line(c,c,c+Math.cos(A(i))*L(i),c+Math.sin(A(i))*L(i),W);
  for(let i=0;i<6;i++){const a=A(i*2%k),u=[.65,.43,.87][i%3];p.set(c+Math.cos(a)*L(i*2%k)*u,c+Math.sin(a)*L(i*2%k)*u,'#a8e8ff');}
}});
/** Corner web, top left; flip:true for the top right. */
defObj('cobweb',{w:1,h:1,solid:false,zoff:-16,size:[24,24],art(p,o){
  const put=(x,y,c)=>p.set(o.flip?23-x:x,y,c),seg=(a,b,c,d,k)=>{const n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let i=0;i<=n;i++)put(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),k);};
  const A=[[23,0],[19,8],[14,14],[8,19],[0,23]],W='#ffffff',D='#c8d4ec';
  // rings, each sagging back towards the corner, then the spokes over them
  for(const u of[.36,.66,.96])for(let i=0;i<4;i++){const[a,b]=A[i],[c,d]=A[i+1],mx=Math.round((a+c)*.43*u),my=Math.round((b+d)*.43*u);seg(Math.round(a*u),Math.round(b*u),mx,my,D);seg(mx,my,Math.round(c*u),Math.round(d*u),D);}
  for(const[a,b]of A)seg(0,0,a,b,W);
  // a small tenant on a thread
  seg(12,13,12,18,W);for(const[x,y]of[[11,19],[12,19],[13,19],[12,20],[11,20],[13,20]])put(x,y,'#3a2c48');put(10,18,'#3a2c48');put(14,18,'#3a2c48');put(10,21,'#3a2c48');put(14,21,'#3a2c48');put(12,19,'#f87070');
}});

// ── water, camp and caves ────────────────────────────────────
/** Falls from a cliff. w,h in tiles (default 3×2). */
defObj('waterfall',themed({w:3,h:2,frames:4,fps:8,size:o=>[(o.w||3)*TS+12,(o.h||2)*TS+16],art(p,o,s,f){
  const W=p.w,H=p.h,r=ramp(THEMES[theme()].water),x0=8,x1=W-8,hot='#ffffff';
  for(let x=x0;x<x1;x++){const e=Math.min(x-x0,x1-1-x),off=Math.floor(hash2(x>>1,1,4)*32),n=5+Math.floor(hash2(x>>1,3,2)*9),k=hash2(x>>1,2,9),top=5+(e<3?3-e:0);
    for(let y=top;y<H-7;y++){const q=(((y-f*8+off)%32)+32)%32;let c=q<n?r[3]:q<n+2?r[4]:r[2];if(k>.78)c=q<n+4?hot:r[4];else if(k<.24)c=q<n?r[2]:r[1];if(e<2)c=q<n?r[2]:r[1];if(y<top+2)c=r[4];else if(y<top+5&&k<.6)c=r[3];p.set(x,y,c);}}
  const S=stone();for(const[x,y,w,h,k]of[[1,2,9,11,0],[W-10,3,9,10,1],[0,H-17,10,13,1],[W-10,H-16,10,12,0]])chisel(p,x,y,w,h,S,k);
  p.outline();
  for(let i=0;i<Math.round(W/5);i++){const x=6+i*(W-12)/Math.round(W/5)+2,b=(i+f)%3;p.ell(x,H-6-b*.7,3.6-b*.5,2.6,'#ffffff');p.ell(x+1,H-4.5,3,1.4,r[4]);}
  for(let i=0;i<6;i++){const x=8+hash2(i,f,2)*(W-16);p.rect(x,H-12-hash2(i,f,5)*8,1,1,hot);}
  p.behind=true;p.ell(W/2,H-4,W/2-2,3.6,'#ffffff70');p.behind=false;
}}));
defObj('dock_post',{w:1,h:1,size:[16,28],art(p){
  const B=ramp('#a0744a');p.gpoly([[4,5],[11,5],[11,25],[4,25]],[B[0],B[1],B[2],B[3],B[3]],{from:[4,0],to:[11,0]});p.ell(7.5,5,3.6,1.8,B[4]);p.ell(7.5,5,1.6,.7,B[2]);
  const R=ramp('#e0c890');for(const y of[10,12,14]){p.rect(3,y,9,2,R[2]);p.rect(3,y,8,1,R[4]);}p.limb([[11,14],[13,18],[11,21]],1,.8,R);p.rect(4,22,7,3,'#5a8a58');p.rect(4,22,4,1,'#7ab068');
  p.outline();p.behind=true;p.ell(7.5,25,7,2,'#ffffff60');p.behind=false;}});
/** c:'#hex' paint */
defObj('rowboat',{w:2,h:1,variants:1,frames:2,fps:1,size:[50,28],art(p,o,s,f){
  const c=ramp(o.c||'#d85848'),W=ramp('#c08a54'),y=f;p.at(0,y);
  p.poly([[2,9],[48,9],[44,18],[38,22],[12,22],[6,18]],c[2]);p.poly([[6,17],[44,17],[38,22],[12,22]],c[1]);p.ell(25,9,23,5.4,W[4]);p.ell(25,9.4,20.5,3.8,W[0]);
  p.clip();p.ell(25,11.5,18,3,W[1]);for(const x of[13,24,34]){p.rect(x,5,5,9,W[3]);p.rect(x,5,1,9,W[4]);p.rect(x+4,5,1,9,W[1]);}p.unclip();
  p.path([[4,13],[8,15],[42,15],[46,13]],'#f8f0e0');p.rect(12,17,8,1,c[3]);
  p.limb([[16,7],[30,3],[46,1]],.9,.8,W);p.limb([[31,9],[40,14],[47,20]],.9,.8,W);p.poly([[44,17],[49,20],[47,24],[43,20]],W[3]);
  p.outline();p.at();p.behind=true;p.ell(25,22,22,4,'#ffffff50');p.behind=false;}});
/** One flame tongue: red, orange, yellow, white. */
function flame(p,x,y,w,h,l){[['#e04828',1],['#f88a28',.76],['#f8d048',.52],['#fffbd8',.26]].forEach(([c,k])=>{const W=w*k,H=h*k;p.poly([[x-W,y-H*.18],[x-W*.7,y-H*.5],[x+l*k*.6-W*.2,y-H*.72],[x+l*k,y-H],[x+l*k*.7+W*.4,y-H*.66],[x+W*.9,y-H*.42],[x+W,y-H*.16],[x+W*.5,y+1],[x-W*.5,y+1]],c);});}
defObj('campfire',{w:1,h:1,frames:4,fps:7,size:[28,34],light:{y:-12,r:74,c:'#ffb868',flicker:true},art(p,o,s,f){
  const B=ramp('#8a5a38'),S=ramp('#a09aa0');for(const[x,y]of[[8,23],[14,22],[20,23]])p.ball(x,y,3,2.4,S);
  p.limb([[5,28],[21,22]],2,1.8,B);p.limb([[23,28],[7,22]],2,1.8,B);
  const F=[[7,20,-1,4,12,3],[6.4,22,1,4.4,10,2],[7,19,2,3.6,13,-1],[6.6,21,0,4.4,11,-3]][f];flame(p,10,24,F[3],F[4],F[5]);flame(p,18.5,24,4,F[4]-1,-F[5]);flame(p,14,26,F[0],F[1],F[2]);
  for(const[x,y]of[[4,27],[9,30],[14.5,31],[20,30],[24.5,27]])p.ball(x,y,3,2.5,S);
  p.outline();p.set(9+f*3,6-f,'#f8d048');p.set(18-f*2,3+f,'#f8a038');p.behind=true;p.ell(14,29,13,4,'#f8a04850');p.behind=false;shade(p,14,30,13,3);}});
/** c:'#hex' glass colour (pass light too if you change it) */
defObj('lantern_post',{w:1,h:1,variants:1,frames:2,fps:3,size:[24,44],light:{x:3,y:-27,r:58,c:'#ffd890',flicker:true},art(p,o,s,f){
  const B=ramp('#7c5236'),g=ramp(o.c||'#f8c040');p.limb([[15,41],[15,6]],2,1.6,B);p.limb([[16,7],[6,7]],1.4,1.1,B);p.line(14,13,9,8,B[1]);p.ball(15,4,2.2,2,B);
  p.line(7,9,7,11,'#3a3440');p.poly([[3,14],[7,10.5],[12,14]],'#4a4456');p.rect(2,14,11,1,'#6a6478');p.grect(3,15,9,9,[g[2],g[3],g[4]]);p.rect(6,17,3,5,f?'#fffbe0':'#fff4b8');p.rect(3,15,1,9,'#4a4456');p.rect(11,15,1,9,'#4a4456');p.rect(2,24,11,2,'#4a4456');p.rect(2,24,11,1,'#6a6478');
  p.rect(12,40,7,2,B[1]);done(p,15,41,6,2);}});
/** Way into the dark. glow:'#hex' for something shining inside. The door is the middle bottom tile. */
defObj('cave_mouth',themed({w:3,h:2,doorX:1,size:[64,54],art(p,o){
  const r=stone(),dk=o.glow?['#1c1830',mixHex('#1c1830',o.glow,.3),mixHex('#1c1830',o.glow,.55)]:['#0e0a18','#191426','#262036'];
  p.poly([[1,53],[3,30],[10,14],[22,4],[40,3],[54,12],[61,28],[63,53]],r[1]);
  for(const[x,y,w,h,k]of[[24,1,18,14,1],[11,5,16,15,0],[39,4,16,15,1],[4,17,15,17,1],[47,16,14,18,0],[1,32,17,21,0],[46,33,17,20,1]])chisel(p,x,y,w,h,r,k);
  p.poly([[17,54],[17,32],[20,23],[26,17],[38,17],[44,23],[47,32],[47,54]],dk[0]);p.poly([[20,54],[21,34],[26,25],[38,25],[43,34],[44,54]],dk[1]);p.poly([[23,54],[26,41],[38,41],[41,54]],dk[2]);
  p.line(17,32,17,53,r[0]);p.path([[17,32],[20,23],[26,17],[38,17]],r[0]);for(const[x,h]of[[25,5],[31,8],[37,4]])p.poly([[x-2,17],[x+2,17],[x,17+h]],r[1]);
  if(!/moon|desert|ship/.test(theme())){const G=theme()==='root'?leaves('#58c8b8'):treeRamps()[0];p.clip();for(const[x,y,w]of[[24,1,12],[13,5,9],[42,4,8],[5,17,6]]){p.rect(x,y,w,2,G[2]);p.rect(x+1,y,w-4,1,G[3]);}for(const[x,y,n]of[[27,3,15],[14,7,10],[46,6,9],[35,2,12]])for(let j=0;j<n;j++)p.set(x+(j%4===1?1:0),y+j,j%3?G[2]:G[1]);p.unclip();}
  p.outline();p.behind=true;p.rect(0,51,64,3,SHADOW);p.behind=false;}}));
/** Seven tiles of very neat handwriting. fill:true also stands the uncut crop up around it. */
defObj('cropcircle',themed({w:7,h:7,flat:true,solid:false,size:[112,112],art(p,o){
  const th=THEMES[theme()],T=ramp(th.tall),C=ramp(mixHex(th.tall,'#f0dc88',.62)),c=55.5;
  if(o.fill)for(let y=0;y<7;y++)for(let x=0;x<7;x++)Terrain.tuft(p,x*16,y*16,T,x,y);
  const moons=[[-90,43,9],[-18,43,7],[54,43,5.5],[126,43,5.5],[198,43,7]].map(([a,d,R])=>[c+Math.cos(a*Math.PI/180)*d,c+Math.sin(a*Math.PI/180)*d,R]);
  const cut=(x,y)=>{const dx=x-c,dy=y-c,d=Math.hypot(dx,dy);if(d>54.5)return 0;if(d>49)return d;for(const[a,b,R]of moons){const q=Math.hypot(x-a,y-b);if(q<R)return q+.01;if(q<R+2.4)return 0;}
    if(d<9)return d+.01;if(d<12)return 0;if(d<24)return d;if(d>28&&d<32)return d;const a=((Math.atan2(dy,dx)/TAU+1.25)*5)%1;if(d>=24&&d<43&&(a<.05||a>.95))return d;return 0;};
  for(let y=0;y<112;y++)for(let x=0;x<112;x++){const d=cut(x,y);if(!d)continue;
    const a=Math.atan2(y-c,x-c),w=Math.sin(a*26+d*1.1)+Math.sin(d*2.1+a*3)*.5;let k=w>.8?C[4]:w<-.85?C[2]:C[3];
    if(!cut(x,y-1))k=T[0];else if(!cut(x,y-2)||!cut(x,y-3))k=C[1];else if(!cut(x-1,y))k=C[1];p.set(x,y,k);if(!cut(x,y+1))p.set(x,y+1,T[3]);}
}}));
/** hot:true still glows in the middle. */
defObj('crater',themed({w:3,h:3,flat:true,solid:false,size:[60,52],art(p,o){
  const g=ramp(THEMES[theme()].mud),m=mixHex(THEMES[theme()].ground[1],g[3],.5),cx=29.5,cy=25.5;
  for(let y=0;y<52;y++)for(let x=0;x<60;x++){
    const a=Math.atan2(y-cy,x-cx),n=(vnoise(Math.cos(a)*2.4+9,Math.sin(a)*2.4+9,3)-.5)*.2,d=Math.hypot((x-cx)/25,(y-cy)/21)+n,l=Math.cos(a)*.5+Math.sin(a)*.8;
    let c=null;if(d<.34)c=o.hot?(d<.13?'#fff4c0':d<.24?'#f8b040':'#d85028'):g[0];else if(d<.74)c=g[clamp(Math.round(1.1+l*1.9+(d-.54)*2.4),0,4)];else if(d<.8)c=l<.2?mixHex(m,'#ffffff',.45):m;else if(d<.93)c=l<-.1?mixHex(m,'#ffffff',.2):l<.5?m:g[2];else if(d<.99&&l>.1)c=SHADOW;
    if(c)p.set(x,y,c);}
  for(let i=0;i<9;i++){const a=i*.7+.3,q=1.02+hash2(i,2)*.12;p.behind=true;p.line(cx+Math.cos(a)*25*q,cy+Math.sin(a)*21*q,cx+Math.cos(a)*25*(q+.1),cy+Math.sin(a)*21*(q+.1),SHADOW);p.behind=false;}
  for(const[x,y]of[[20,30],[33,27],[29,33]]){p.rect(x,y,3,2,g[2]);p.rect(x,y,2,1,g[4]);}
}}));

// ── the garden, seen by somebody the size of an ant ──────────
/** A broad blade of grass from (x,y) up to (tx,ty), bowing through (bx,by), w = half width at the base. */
function giantBlade(p,x,y,bx,by,tx,ty,w,r){
  let last=1e9;for(let i=0;i<=220;i++){const u=i/220,q=1-u,cx=q*q*x+2*q*u*bx+u*u*tx,cy=Math.round(q*q*y+2*q*u*by+u*u*ty);if(cy===last)continue;last=cy;
    const k=w*(u<.12?.82+u*1.5:Math.pow(1-(u-.12)/.88,.62));for(let j=Math.round(cx-k);j<=Math.round(cx+k);j++){const e=(j-cx)/(k||1);p.set(j,cy,e<-.72?r[2]:e<-.12?r[3]:e<.14?r[4]:e<.66?r[2]:r[1]);}}
}
const GRASS=leaves('#4fae3a');
defObj('grassblade_giant',{w:1,h:1,variants:4,size:[34,104],art(p,o,v){
  const f=v&1?x=>33-x:x=>x,b=(x,y,bx,by,tx,ty,w,r=GRASS)=>giantBlade(p,f(x),y,f(bx),by,f(tx),ty,w,r),D=leaves('#3b9440');
  if(v<2){b(21,98,30,60,30,34,4,D);b(12,99,6,72,4,50,3.4,D);b(16,100,12,44,23,3,6);}
  else{b(12,98,2,64,4,26,4.4,D);b(18,100,22,50,13,10,6);b(23,99,30,80,31,62,3.2,D);}
  p.clip();for(const y of[30,52,74])p.line(f(12),y,f(14),y+3,GRASS[1]);p.unclip();
  if(v===0){p.ball(20,46,2.6,3,'#a8e4f8');p.set(19,45,'#ffffff');}
  done(p,16.5,100,11,2.6);}});
defObj('clover_giant',{w:1,h:1,variants:3,size:[48,82],art(p,o,v){
  const L=leaves(['#46a848','#58b048','#3e9c58'][v]),B=ramp('#74c050');
  p.limb([[24,78],[22,52],[25,24]],2.6,1.9,B);p.line(23,74,21,52,B[4]);
  if(v!==1){p.limb([[25,76],[34,58],[37,50]],1.6,1.1,B);cloverHead(p,37,49,6,L,3,-1.2);}
  if(v===1){p.limb([[23,76],[14,58],[12,48]],1.6,1.1,B);for(let i=0;i<14;i++){const a=i*2.4,q=Math.sqrt(i/14)*7;p.ball(12+Math.cos(a)*q,42+Math.sin(a)*q,2.2,2.6,i<6?'#f8eef4':'#f0b0cc');}}
  if(v<2)cloverHead(p,25,21,12,L,3);
  else{ // the lucky one: four hearts, each with daylight round it
    for(const[a,lit]of[[.25,0],[.75,0],[1.25,1],[1.75,1]])leaflet(p,25+Math.cos(a*Math.PI)*2.4,22+Math.sin(a*Math.PI)*2.4,a*Math.PI,9.4,L,lit);
    p.clip();for(const[a,b]of[[25,5],[25,39],[7,22],[43,22]])p.line(25,22,a,b,L[0]);p.unclip();p.ell(25,22,1.4,1.4,L[4]);
    for(const[x,y]of[[38,5],[9,38]]){p.rect(x-1,y,3,1,'#fff8c0');p.rect(x,y-1,1,3,'#fff8c0');}
  }
  done(p,24,79,10,2.6);}});
/** v0 seed clock (seeds drift off in the breeze), v1 yellow flower. */
defObj('dandelion_giant',{w:1,h:1,variants:2,frames:4,fps:3,size:[58,118],art(p,o,v,f){
  const L=leaves('#4ca444'),S=ramp('#9cc46c');
  for(const[d,n]of[[-1,22],[1,20]])for(const[k,q]of[[1,0],[.62,-5]]){const X=x=>27+d*x*k;p.poly([[27,114],[X(6),105+q],[X(9),107+q],[X(12),102+q],[X(14),105+q],[X(n),101+q],[X(17),109+q],[X(13),110+q],[X(8),113]],k===1?L[1]:L[2]);p.line(27,113,X(n-3),103+q,L[3]);}
  p.limb([[27,114],[25,80],[28,50],[27,28]],2.8,2,S);p.line(26,108,24,80,S[4]);
  if(v){for(const[n,R,c]of[[22,17,'#d88c10'],[18,14.5,'#f0b018'],[14,10.5,'#f8d030'],[8,6,'#ffe870']])for(let i=0;i<n;i++){const a=TAU*(i+R)/n;p.line(27+Math.cos(a)*R*.4,24+Math.sin(a)*R*.4,27+Math.cos(a)*R,24+Math.sin(a)*R,c,2.4);}p.ell(27,24,4,3.6,'#f8d030');p.set(25,22,'#fff6b8');p.set(28,24,'#e0a018');p.set(26,26,'#e0a018');p.poly([[21,40],[27,44],[33,40],[30,46],[24,46]],L[1]);p.outline();}
  else{
    p.outline();const cx=27,cy=25,seed=(x,y,a,bold)=>{const c=bold?'#ffffff':'#e6eef4';p.rect(x-1,y,3,1,c);p.rect(x,y-1,1,3,c);p.set(x+Math.round(Math.cos(a)*2),y+Math.round(Math.sin(a)*2),c);};
    p.ell(cx,cy,22,22,'#ffffff40');for(const[n,R]of[[11,11],[17,16.5],[24,21]])for(let i=0;i<n;i++){const a=TAU*(i+R*.3)/n%TAU;if(R>20&&a>5.2&&a<6)continue;const x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;p.line(cx+Math.cos(a)*4,cy+Math.sin(a)*4,x,y,'#f0f4e8b0');seed(Math.round(x),Math.round(y),a,Math.cos(a)*.5+Math.sin(a)*.8<.2);}
    p.ball(cx,cy,4,4,'#b89058');p.set(cx-2,cy-2,'#f0d8a0');p.set(cx+1,cy,'#7a5430');p.set(cx-1,cy+1,'#7a5430');
    for(const[x,y,k]of[[46,10,0],[51,20,2]]){const q=(f+k)%4,X=x+[0,1,2,1][q],Y=y-q;p.line(X-3,Y+6,X,Y,'#f4f4e8');p.rect(X-4,Y+6,2,2,'#a07840');seed(X,Y,-.8,true);}
  }
  shade(p,27,114,16,3);}});
/** One river pebble the size of a van. */
defObj('pebble_giant',{w:3,h:2,variants:2,size:[60,48],art(p,o,v){
  const r=ramp(v?'#b08c78':'#9ca4b0'),q=ramp(v?'#ecd8c4':'#dfe4ec');p.ball(28,25,26,18.5,r);
  p.clip();p.curve(v?8:4,30,24,8,v?50:44,10,q[2],4);p.curve(v?8:4,29,24,7,v?50:44,9,q[4],1);for(const[x,y]of[[14,17],[22,31],[36,26],[43,33],[17,36],[47,21],[33,37]]){p.rect(x,y,2,1,r[1]);p.set(x+1,y+1,r[1]);}p.rect(14,12,7,2,r[4]);p.rect(12,14,4,1,r[4]);p.unclip();
  p.ball(50,38,7.5,5.6,ramp(v?'#8c98a4':'#c09c84'));p.rect(46,34,3,1,'#ffffff');done(p,30,43,28,3.4);}});
defObj('acorn',{w:2,h:2,variants:2,size:[38,46],art(p,o,v){
  const N=ramp('#c8843c'),C=ramp('#8a5c34'),d=v?-1:1,X=x=>19+(x-19)*d;
  p.ball(X(20),28,12,14,N,{rot:-.12*d});p.poly([[X(19),41],[X(25),40],[X(23),45]],N[1]);p.rect(X(12)-(v?1:0),24,2,8,N[4]);
  p.ball(X(18),15,15,8.6,C,{rot:-.12*d});p.clip();for(let i=-3;i<9;i++){p.line(i*5-4,6,i*5+4,23,C[1]);p.line(i*5+4,6,i*5-4,23,C[1]);}p.unclip();
  p.ball(X(20),29,12,13,N,{rot:-.12*d});p.rect(X(12)-(v?1:0),27,2,6,N[4]);p.behind=false;
  p.limb([[X(17),8],[X(15),3],[X(18),1]],1.9,1.5,C);done(p,19,42,14,3);}});
/** Safety matches laid over a gap: walkable. v:true with w:1,h:4 for north-south. */
defObj('matchstick_bridge',{w:4,h:1,flat:true,solid:false,size:o=>o.v?[18,68]:[68,18],art(p,o){
  const q=new Px(68,18),W=ramp('#e8c888'),R=ramp('#e04838');
  for(const[y,flip]of[[1,0],[7,1],[13,0]]){const x0=flip?1:8,x1=flip?60:67;q.rect(x0,y,x1-x0,1,W[4]);q.rect(x0,y+1,x1-x0,2,W[3]);q.rect(x0,y+3,x1-x0,1,W[1]);for(const x of[18,33,51])q.rect(x+(flip?5:0),y+1,5,1,W[2]);const hx=flip?62:5;q.ball(hx,y+1.5,4.4,2.6,R);q.set(hx-2,y,'#ffd8c8');}
  for(const x of[21,45]){q.rect(x,0,3,18,'#f4f0e4');q.rect(x+2,0,1,18,'#b8b0a4');}
  q.outline();if(o.v)for(let y=0;y<18;y++)for(let x=0;x<68;x++){const c=q.d[y*68+x];if(c>>>24)p.set(y,x,c);}else p.stamp(q,0,0);}});
/** c:'#hex' */
defObj('bottlecap',{w:2,h:2,variants:1,size:[42,34],art(p,o){
  const c=ramp(o.c||'#e04a3c'),M=ramp('#b8bcc8'),cx=20.5;
  for(let i=0;i<22;i++){const a=TAU*i/22,x=cx+Math.cos(a)*18.5,y=16+Math.sin(a)*10.5;p.poly([[x-2.4,y],[x+2.4,y],[x+2,y+7],[x-2,y+7]],i&1?c[1]:c[2]);p.rect(x-2,y+6,4,1,M[i&1?1:3]);}
  p.ell(cx,16,19,11,c[2]);p.ring(cx,16,19,11,c[3]);p.ell(cx,15.4,15.5,8.4,c[1]);p.ell(cx,16,15,8,c[2]);p.curve(8,12,14,7,24,8,c[4]);
  p.poly([[11,21],[9,12],[15,16],[20.5,9],[26,16],[32,12],[30,21]],'#fff2c8');p.rect(12,19,18,2,'#f0c848');p.rect(20,14,2,2,'#f0c848'); // a little crown, of course
  done(p,cx,27,19,4);}});
/** Your own left shoe, ten years on. */
defObj('lost_shoe',{w:6,h:4,label:'Look',size:[112,92],art(p){
  const c=ramp('#dc4a40'),W=ramp('#e8e2d2'),L=leaves('#5cae44');p.at(3,4);
  // sole
  p.poly([[2,70],[4,62],[100,60],[104,66],[103,78],[96,81],[10,81],[3,77]],W[3]);p.rect(3,70,101,3,c[2]);p.rect(3,73,101,1,c[1]);p.clip();p.rect(2,76,103,2,W[2]);p.rect(2,78,103,4,W[1]);for(let x=6;x<102;x+=5)p.rect(x,78,2,4,W[0]);p.unclip();
  // tongue and canvas upper
  p.poly([[50,20],[54,3],[66,1],[72,8],[66,22]],c[3]);p.line(54,5,51,19,c[4]);
  p.poly([[6,64],[8,54],[16,46],[32,40],[44,32],[53,16],[60,12],[96,10],[99,22],[97,40],[101,62]],c[2]);p.poly([[12,49],[32,40],[44,32],[53,16],[60,12],[64,12],[57,26],[50,36],[36,45],[16,54]],c[3]);
  p.clip();p.poly([[84,14],[99,12],[104,62],[60,62],[78,54],[86,40]],c[1]);p.curve(59,14,72,24,96,14,c[1],3);p.rect(33,59,70,3,c[1]);p.unclip();
  p.ell(78,12,19,5,c[1]);p.ell(78,12.5,16.5,3.8,'#3a1c28');p.ell(78,14,13,2.2,'#5c2c34');p.curve(60,12,78,20,96,11,c[4]);
  // rubber toe cap and heel strip
  p.poly([[4,66],[5,56],[11,49],[20,46],[28,50],[32,58],[33,66]],W[3]);p.poly([[4,66],[5,58],[9,53],[14,60],[16,66]],W[4]);p.path([[20,46],[28,50],[32,58],[33,66]],W[1],2);for(let i=0;i<5;i++)p.line(9+i*4.6,62,10+i*4.6,58,W[2]);
  p.poly([[92,24],[98,22],[101,61],[93,61]],W[2]);p.rect(93,30,1,31,W[4]);p.rect(95,38,4,3,c[2]);
  // stitching
  for(let i=0;i<13;i++)p.rect(36+i*4.4,57,2,1,c[4]);for(let i=0;i<8;i++)p.set(60+i*.9,20+i*4.6,c[4]);
  // laces over the tongue
  for(const[x,y]of[[35,44],[41,39],[46,33],[50,26],[54,19]]){p.ell(x+9,y+3,1.4,1.4,W[4]);p.limb([[x+1,y+2],[x+10,y-3]],1.1,1.1,[W[1],W[1],W[2],W[3],W[4]]);p.limb([[x-1,y-2],[x+9,y+3]],1.5,1.5,[W[1],W[2],W[3],W[4],'#ffffff']);}
  p.limb([[57,17],[64,24],[62,34],[67,42]],1.2,1,W);p.limb([[55,18],[47,12],[42,17],[50,20]],1.1,1,W);
  // ankle patch: a star, scuffed
  p.ell(79,34,9.5,9.5,W[3]);p.ring(79,34,9.5,9.5,'#3c64b0',2);p.poly([[79,27],[81,32],[86,32],[82,35],[84,40],[79,37],[74,40],[76,35],[72,32],[77,32]],'#3c64b0');p.set(74,29,W[4]);
  // ten summers: a hole, moss, a sprout and squatters
  p.ell(46,50,3.6,2.6,'#3a1c28');p.line(42,48,50,52,c[0]);for(const[x,y,w]of[[2,68,13],[62,61,11],[88,61,15],[30,79,18]])moss(p,x,y,w,L);
  for(const[x,h,l]of[[72,14,-4],[78,18,2],[85,12,5]])giantBlade(p,x,14,x,14-h*.6,x+l,14-h,1.8,GRASS);
  toadstool(p,14,83,5,'#e8a840',true);toadstool(p,22,84,3.6,'#e8a840');giantBlade(p,100,84,106,74,107,62,2,GRASS);giantBlade(p,97,84,96,76,92,70,1.6,GRASS);
  p.at();done(p,56,86,52,4);}});
/** Seen from down here he is a cathedral. */
defObj('garden_gnome',{w:5,h:3,label:'Look',size:[96,146],art(p){
  const R=ramp('#d84438'),B=ramp('#3e74c4'),S=['#8c4a48','#cc7c62','#f0b48c','#f8d0ac','#ffe8d0'],W=ramp('#e4e0ea'),K=ramp('#6a4630'),G=leaves('#5cae44'),T=ramp('#a49c94');p.at(4,3);
  // plinth
  p.poly([[4,134],[10,128],[78,128],[84,134],[85,141],[3,141]],T[2]);p.poly([[4,134],[10,128],[78,128],[84,134]],T[3]);p.rect(60,135,25,6,T[1]);
  // legs and boots
  p.gpoly([[20,100],[68,100],[70,122],[18,122]],[B[0],B[0],B[1],B[1]],{from:[18,0],to:[70,0]});p.rect(43,108,3,16,B[0]);
  for(const[x,d]of[[25,-1],[63,1]]){p.ball(x,117,11,8,K);p.ball(x+d*4,126,16,9.5,K);p.rect(x+d*4-17,132,35,3,K[0]);p.rect(x-10,109,21,4,K[3]);p.rect(x-10,112,21,1,K[1]);p.ell(x+d*4-6,121,4,2,K[4]);}
  // coat, sleeves, belt
  p.ball(44,92,31,24,B);p.clip();p.line(44,98,44,116,B[0]);p.rect(12,104,64,7,'#4a3024');p.rect(12,104,64,1,'#7a5438');p.unclip();
  p.rect(37,102,15,11,'#f0c040');p.rect(37,102,15,1,'#fff0a0');p.rect(37,112,15,1,'#a87418');p.rect(41,105,7,5,'#4a3024');p.rect(51,102,1,11,'#c08c20');
  p.limb([[20,80],[10,94],[20,104]],8,6.5,B);p.limb([[68,80],[79,94],[70,104]],8,6.5,[B[0],B[1],B[1],B[2],B[3]]);
  p.ball(24,104,6.5,6,S);p.ball(66,104,6.5,6,S);for(const x of[21,25,64,68])p.line(x,104,x+1,108,S[1]);
  // face
  p.ball(44,64,23,16,S);p.ell(29,69,4.5,3,'#f08878');p.ell(59,69,4.5,3,'#e07868');
  // beard, a frozen waterfall
  tube(p,[[21,66],[22,80],[27,89],[33,96],[38,99]],[[67,66],[66,80],[61,89],[55,96],[50,99]],[W[1],W[2],W[3],W[4]],[.12,.5,.78,.94]);for(const[x,y,q]of[[27,87,4],[34,94,4.5],[44,97,5.5],[53,94,4.5],[61,87,4]])p.ball(x,y,q,q,[W[1],W[2],W[3],W[4]]);
  for(const[a,b,d,e]of[[28,76,31,92],[36,78,39,97],[44,80,44,100],[52,78,49,97],[60,76,57,91]])p.curve(a,b,(a+d)/2-2,(b+e)/2,d,e,W[1]);for(const[a,b,d,e]of[[32,78,34,92],[40,80,41,97],[25,74,27,85]])p.line(a,b,d,e,'#ffffff');
  p.ball(33,75,12,5.5,W,{rot:.32});p.ball(55,75,12,5.5,W,{rot:-.32});p.ball(44,68,7,6,['#9c4448','#cc6458','#ee9070','#f8b090','#ffd4b8'],{spec:true});
  // eyes in the shade of the brim
  for(const x of[33,55]){p.ell(x,62.5,3,3,'#ffffff');p.ell(x+.5,63,2,2.2,'#2a3a60');p.set(x,62,'#ffffff');p.path([[x-4,58],[x,57],[x+4,58]],W[4],2);}
  // the hat: nave, spire and a bend at the top
  p.poly([[40,9],[46,3],[53,0],[62,4],[66,12],[59,11],[56,17],[48,20]],R[2]);p.poly([[40,9],[46,3],[53,0],[60,3],[52,5],[46,12]],R[3]);
  tube(p,[[40,9],[30,22],[20,42],[14,58]],[[59,9],[57,17],[62,34],[70,48],[74,58]],R);
  p.curve(16,56,44,64,72,56,R[1],3);p.curve(15,55,44,62,73,55,R[4]);p.curve(28,28,40,34,58,24,R[1]);p.curve(24,38,42,46,64,38,R[1]);p.curve(38,12,46,18,56,16,R[0]);p.line(27,36,38,15,R[4]);p.line(28,36,39,15,R[4]);
  // weather: chips, cracks, moss, ivy
  p.poly([[60,40],[66,44],[64,49],[58,46]],W[3]);p.line(60,41,65,44,'#ffffff');p.path([[52,84],[56,89],[54,94],[59,98]],B[0]);p.path([[34,30],[31,35],[33,39]],R[0]);
  for(const[x,y,w]of[[13,82,10],[12,113,14],[54,115,12],[24,129,14],[56,129,22],[66,79,9],[24,55,13]])moss(p,x,y,w,G);
  for(let i=0;i<16;i++){const y=136-i*4,x=9+Math.sin(i*.8)*4+i*.35;const d=i&1?1:-1;p.rect(x,y,2,4,G[0]);p.poly([[x+(d>0?1:0),y+1],[x+d*2,y-2],[x+d*5,y-2],[x+d*7,y+2],[x+d*4,y+4],[x+d*2,y+3]],i&1?G[2]:G[3]);p.line(x+d*2,y+1,x+d*5,y+1,G[1]);}
  toadstool(p,78,140,5,'#e0503c',true);toadstool(p,70,140,3.5,'#e0503c');giantBlade(p,1,141,-2,128,3,116,2,GRASS);giantBlade(p,87,141,91,130,86,120,2,GRASS);
  p.at();done(p,48,141,46,4);}});
/** A bead of morning. */
defObj('dewdrop',{w:1,h:1,variants:2,frames:4,fps:3,size:[24,24],art(p,o,v,f){
  const drop=(x,y,R)=>{const r=['#3c8cc8','#5cb4e8','#8cd8f8','#b8ecff','#e4faff'];p.ball(x,y,R,R*.94,r,{light:[.35,.6]});p.ell(x-R*.36,y-R*.4,R*.26,R*.2,'#ffffff');p.set(x+R*.1,y-R*.55,'#ffffff');p.curve(x-R*.2,y+R*.7,x+R*.6,y+R*.6,x+R*.7,y-R*.1,'#f4ffff');};
  if(v){drop(8.5,15,6);drop(17.5,17.5,4);}else drop(12,12.5,8);
  p.outline();const[x,y]=v?[6,12]:[9,8];if(f===1||f===2){const n=f===1?2:3;p.rect(x-n,y,n*2+1,1,'#ffffff');p.rect(x,y-n,1,n*2+1,'#ffffff');}shade(p,12,21,9,2);}});
/** A petal, a twig and a leaf: seaworthy enough. color:'#hex' */
defObj('petal_boat',{w:2,h:1,frames:2,fps:1,size:[46,48],art(p,o,s,f){
  const c=leaves(o.color||'#f8a4c4'),L=leaves('#7cc04c');p.at(0,f);
  p.limb([[22,34],[23,4]],1.3,1,'#8a5c38');p.gpoly([[24,5],[32,9],[38,17],[37,25],[25,29]],[L[1],L[2],L[2],L[3]],{from:[26,8],to:[36,28]});p.line(24,7,34,24,L[4]);p.line(29,16,35,15,L[1]);p.line(27,14,27,24,L[1]);
  p.poly([[1,26],[10,31],[36,31],[45,24],[43,34],[34,42],[12,42],[4,35]],c[2]);p.poly([[4,34],[42,34],[34,42],[12,42]],c[1]);p.ell(23,31.5,15,3,c[0]);p.path([[1,26],[10,31],[23,33],[36,31],[45,24]],c[4]);p.path([[2,27],[10,32],[23,34],[36,32],[44,26]],c[3]);for(const x of[14,23,32])p.line(x,35,x+(x-23)*-.2,40,c[2]);
  p.outline();p.at();p.behind=true;p.ell(23,42,20,4,'#ffffff60');p.behind=false;}});
defObj('twig',{w:2,h:1,variants:2,size:[44,24],art(p,o,v){
  const B=ramp('#8c5e3a'),L=leaves('#6cb444'),X=x=>v?43-x:x;p.limb([[X(3),18],[X(16),15],[X(28),16],[X(41),11]],2.8,1.6,B);p.limb([[X(16),14],[X(22),6]],1.5,.9,B);p.limb([[X(29),15],[X(33),20]],1.3,.9,B);p.ell(X(3),18,1.6,2.2,'#e0b478');
  p.poly([[X(22),6],[X(26),1],[X(33),2],[X(30),7]],L[2]);p.line(X(22),6,X(31),3,L[4]);p.clip();for(const x of[10,20,34])p.line(X(x),14,X(x+1),18,B[1]);p.unclip();done(p,22,19,18,2);}});
/** Fallen leaf to walk over. c:'#hex' */
defObj('leaf_fallen',{w:1,h:1,flat:true,solid:false,variants:4,size:[30,20],art(p,o,v){
  const r=ramp(o.c||['#e08838','#d85840','#e8b840','#8cb048'][v]),X=x=>v&1?29-x:x;p.poly([[X(3),12],[X(8),5],[X(16),2],[X(23),5],[X(28),12],[X(21),16],[X(12),17]],r[2]);p.poly([[X(3),12],[X(8),5],[X(16),2],[X(23),5],[X(28),12]],r[3]);
  p.line(X(1),13,X(26),11,r[4]);for(const x of[8,14,20]){p.line(X(x),12,X(x+3),6,r[2]);p.line(X(x),13,X(x+3),16,r[1]);}p.set(X(18),14,r[0]);p.set(X(11),7,r[1]);p.outline();p.behind=true;p.ell(15,14,13,4,SHADOW);p.behind=false;}});
defObj('dungball',{w:1,h:1,size:[26,26],art(p){
  const r=ramp('#8a6038');p.ball(12.5,13,10.5,10,r);p.clip();for(const[a,b,c,d,k]of[[5,9,9,6,3],[14,6,19,9,1],[8,15,13,18,1],[16,14,20,17,0],[6,18,10,21,0],[13,11,17,12,3]])p.line(a,b,c,d,r[k]);for(const[a,b,c,d]of[[9,11,12,8],[17,19,14,21],[18,10,20,13]])p.line(a,b,c,d,'#e0c070');p.unclip();done(p,12.5,23,10,2);}});
/** Village notice. text:[…] */
defObj('sign',{w:1,h:1,label:'Read',size:[22,24],art(p){
  const B=ramp('#8a5a34'),W=ramp('#d8a464');p.grect(9,12,4,10,[B[1],B[2],B[3]],{horiz:true});p.rect(2,3,18,11,W[2]);p.rect(2,3,18,1,W[4]);p.rect(2,4,1,10,W[3]);p.rect(2,13,18,1,W[1]);p.rect(2,8,18,1,W[1]);for(const[x,y,n]of[[5,6,11],[5,10,8]])p.rect(x,y,n,1,'#5a3420');p.set(3,5,W[0]);p.set(18,5,W[0]);done(p,11,21,6,1.8);}});
})();
