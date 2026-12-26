'use strict';
// ─────────────────────────────────────────────────────────────
// objects_city.js — MUSHI CITY and SWATCO: towers, shops, neon, street
// furniture, cars, and the cold clean insides of SWATCO Tower.
// Everything asks cityLight() what time it is: by day the glass is blue,
// at dusk half the windows are on, at night the city glows.
// Order inside every building: masses → openings → signs → finish() → neon.
// Common options: color (walls), trim (second colour), sign (lettering),
// lit:0|1|2 to force day / dusk / night.
// ─────────────────────────────────────────────────────────────
(()=>{
// ══ 1. TIME OF DAY ════════════════════════════════════════════
/** 0 day, 1 dusk, 2 night. Taken from the map's light unless the object says lit:n */
function cityLight(o){
  if(o&&o.lit!==undefined)return o.lit;
  const m=typeof World!=='undefined'&&World.map;if(!m)return 0;
  const l=typeof m.light==='function'?m.light():m.light;
  if(l==='dusk')return 1;
  if(m.theme==='neon'||['night','neon','dark','cave'].includes(l))return 2;
  if(l&&l[0]==='#'){const c=hexRGB(l);return c[0]+c[1]+c[2]<480?2:1;}
  return 0;
}
/** defObj plus: art gets the time of day as a 5th argument, and each time of day has its own picture cache.
 *  glow:(o,seed)=>[lights] gives lights that depend on the options (a pink sign glows pink). */
function city(id,d){
  const art=d.art,caches=[new Map(),new Map(),new Map()];
  d.art=(p,o,s,f)=>art(p,o||{},s||0,f||0,cityLight(o));
  Object.defineProperty(d,'_c',{get:()=>caches[cityLight(null)],set(){}});
  if(d.light)d.light=duskLights(d.light);
  if(d.glow){const over=d.over;d.over=(g,x,y,t,o)=>{
    const q=o.o,k=''+q.off+q.open+q.free;                     // worked out again when a story switches something off
    if(!Object.keys(q).includes('light')&&q._lk!==k){Object.defineProperty(q,'light',{value:duskLights(d.glow(q,o.seed)),configurable:true});Object.defineProperty(q,'_lk',{value:k,configurable:true});} // both hidden from the cache key
    if(over)over(g,x,y,t,o);};}
  return defObj(id,d);
}
/** At dusk the air is already bright, so lamps only add a little warmth instead of bleaching everything. */
function duskLights(a){return(Array.isArray(a)?a:[a]).map(q=>{const c=q.c||'#ffd890',v=q.a||.9;return Object.defineProperties(q,{c:{get:()=>cityLight(null)===1?'#2c1a18':c},a:{get:()=>cityLight(null)===1?v*.9:v}});});}
const EMIT=new Set();
/** Register a colour that shines: the night pass leaves it alone. */
function E(h){const[r,g,b]=hexRGB(h),v=rgbHex(r|1,g&254,b|1);EMIT.add(c32(v));return v;}
/** Last step for solid art: outline, then sink everything that doesn't shine into the night. */
function finish(p,L,o={}){
  if(!o.noOutline)p.outline('auto',{k:o.k||.34});
  const kr=o.soft?.88:.74,kg=o.soft?.84:.7; // soft: small street things that stand in lamplight
  if(L===2)for(let i=0;i<p.d.length;i++){const v=p.d[i];if(!(v>>>24)||EMIT.has(v))continue;
    const r=v&255,g=(v>>8)&255,b=(v>>16)&255;p.d[i]=(((v>>>24)<<24)|((b*.9+10|0)<<16)|((g*kg|0)<<8)|(r*kr|0))>>>0;}
}

// ══ 2. LETTERING ══════════════════════════════════════════════
// Two hand-made fonts. Each glyph: [width, row bits…]
const TINY={A:[3,2,5,7,5,5],B:[3,6,5,6,5,6],C:[3,3,4,4,4,3],D:[3,6,5,5,5,6],E:[3,7,4,6,4,7],F:[3,7,4,6,4,4],G:[3,3,4,5,5,3],H:[3,5,5,7,5,5],I:[1,1,1,1,1,1],J:[3,1,1,1,5,2],K:[3,5,5,6,5,5],L:[3,4,4,4,4,7],M:[5,17,27,21,17,17],N:[4,9,13,11,9,9],O:[3,2,5,5,5,2],P:[3,6,5,6,4,4],Q:[3,2,5,5,6,3],R:[3,6,5,6,5,5],S:[3,3,4,2,1,6],T:[3,7,2,2,2,2],U:[3,5,5,5,5,7],V:[3,5,5,5,5,2],W:[5,17,17,21,27,17],X:[3,5,5,2,5,5],Y:[3,5,5,2,2,2],Z:[3,7,1,2,4,7],
  0:[3,7,5,5,5,7],1:[2,1,3,1,1,1],2:[3,6,1,2,4,7],3:[3,6,1,2,1,6],4:[3,5,5,7,1,1],5:[3,7,4,6,1,6],6:[3,3,4,7,5,7],7:[3,7,1,2,2,2],8:[3,7,5,7,5,7],9:[3,7,5,7,1,6],'!':[1,1,1,1,0,1],'.':[1,0,0,0,0,1],'-':[2,0,0,3,0,0],"'":[1,1,1,0,0,0],'%':[3,5,1,2,4,5],'+':[3,0,2,7,2,0],' ':[2,0,0,0,0,0]};
const BOLD={A:[5,14,17,17,31,17,17,17],B:[5,30,17,17,30,17,17,30],C:[5,14,17,16,16,16,17,14],D:[5,30,17,17,17,17,17,30],E:[4,15,8,8,14,8,8,15],F:[4,15,8,8,14,8,8,8],G:[5,14,17,16,23,17,17,14],H:[5,17,17,17,31,17,17,17],I:[3,7,2,2,2,2,2,7],J:[4,3,1,1,1,1,9,6],K:[5,17,18,20,24,20,18,17],L:[4,8,8,8,8,8,8,15],M:[5,17,27,21,21,17,17,17],N:[5,17,25,21,19,17,17,17],O:[5,14,17,17,17,17,17,14],P:[5,30,17,17,30,16,16,16],Q:[5,14,17,17,17,21,18,13],R:[5,30,17,17,30,20,18,17],S:[5,15,16,16,14,1,1,30],T:[5,31,4,4,4,4,4,4],U:[5,17,17,17,17,17,17,14],V:[5,17,17,17,17,17,10,4],W:[5,17,17,17,21,21,27,17],X:[5,17,17,10,4,10,17,17],Y:[5,17,17,10,4,4,4,4],Z:[5,31,1,2,4,8,16,31],
  0:[4,6,9,9,9,9,9,6],1:[3,2,6,2,2,2,2,7],2:[4,6,9,1,2,4,8,15],3:[4,14,1,1,6,1,1,14],4:[4,9,9,9,15,1,1,1],5:[4,15,8,14,1,1,9,6],6:[4,6,8,8,14,9,9,6],7:[4,15,1,2,2,4,4,4],8:[4,6,9,9,6,9,9,6],9:[4,6,9,9,7,1,1,6],'!':[1,1,1,1,1,1,0,1],'.':[1,0,0,0,0,0,0,1],"'":[1,1,1,0,0,0,0,0],'-':[3,0,0,0,7,0,0,0],'&':[5,12,18,20,8,21,18,13],'%':[5,24,25,2,4,8,19,3],' ':[3,0,0,0,0,0,0,0]};
const txtW=(s,f=TINY)=>[...s].reduce((a,c)=>a+(f[c]||f[' '])[0]+1,-1);
/** Draw lettering. align 0 left, .5 centred on x, 1 right */
function txt(p,s,x,y,c,f=TINY,align=.5){x=Math.round(x-txtW(s,f)*align);for(const ch of s){const g=f[ch]||f[' '],w=g[0];for(let j=1;j<g.length;j++)for(let i=0;i<w;i++)if(g[j]>>(w-1-i)&1)p.set(x+i,y+j-1,c);x+=w+1;}}

// ══ 3. SURFACES ═══════════════════════════════════════════════
/** Masonry ramp: shadows sink to plum, highlights rise to cream, so every wall in town belongs together. */
const _wr=new Map();
function W(c){if(typeof c!=='string')return c;let r=_wr.get(c);if(!r)_wr.set(c,r=[mixHex(c,'#33204c',.66),mixHex(c,'#5a3a70',.34),c,mixHex(c,'#fff0cc',.36),mixHex(c,'#fffaf0',.7)]);return r;}
/** Soft see-through shadow */
const shade=(p,x,y,w,h,a='48')=>p.rect(x,y,w,h,'#1c1440'+a);
const lite=(p,x,y,w,h,a='50')=>p.rect(x,y,w,h,'#ffffff'+a);
/** Small bevelled box */
function box(p,x,y,w,h,r){p.rect(x,y,w,h,r[2]);p.rect(x+w-1,y,1,h,r[1]);p.rect(x,y+h-1,w,1,r[1]);p.rect(x,y,1,h,r[3]);p.rect(x,y,w,1,r[4]);}
/** Box seen from the front and slightly above: a lit lid over a front face */
function crate(p,x,y,w,top,h,r){p.rect(x,y,w,top,r[3]);p.rect(x,y,w,1,r[4]);p.rect(x,y+top,w,h,r[2]);p.rect(x,y+top,w,1,r[4]);p.rect(x+w-2,y+top+1,2,h-1,r[1]);p.rect(x,y+top+h-1,w,1,r[1]);}
/** Upright cylinder */
function cyl(p,x,y,w,h,r){for(let i=0;i<w;i++){const u=(i+.5)/w,k=u<.12?2:u<.24?3:u<.42?4:u<.6?3:u<.82?2:1;p.rect(x+i,y,1,h,r[k]);}}
/** Wall with a lit left edge, a shaded right edge and an optional texture */
function wall(p,x,y,w,h,r,tex){
  p.rect(x,y,w,h,r[2]);
  if(tex==='brick'){const m=mixHex(r[2],r[1],.55),l=mixHex(r[2],r[3],.5);for(let j=3;j<h;j+=4){p.rect(x,y+j,w,1,m);for(let i=(j>>2&1)?3:7;i<w;i+=8)p.rect(x+i,y+j-3,1,3,m);}
    for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=8)if(i>4&&i<w-12&&j<h-3&&hash2(i,j,x)<.07)p.rect(x+i+((j>>2&1)?0:4)-4,y+j,7,3,l);}
  if(tex==='panel')for(let i=16;i<w-4;i+=16){p.rect(x+i,y,1,h,r[1]);p.rect(x+i+1,y,1,h,r[3]);}
  if(tex==='board')for(let j=4;j<h;j+=5)p.rect(x,y+j,w,1,mixHex(r[2],r[1],.7));
  if(tex==='tile')for(let j=0;j<h;j+=6)for(let i=0;i<w;i+=6)if((i+j)%12===0)p.rect(x+i,y+j,Math.min(6,w-i),Math.min(6,h-j),mixHex(r[2],r[3],.35));
  p.rect(x,y,2,h,r[3]);p.rect(x+w-3,y,3,h,mixHex(r[2],r[1],.6));p.rect(x+w-1,y,1,h,r[1]);
}
/** Cornice: a bright lip that throws a shadow on the wall below */
function lip(p,x,y,w,r,h=4){p.rect(x,y,w,h,r[3]);p.rect(x,y,w,1,r[4]);p.rect(x,y+h-1,w,1,r[1]);shade(p,x+1,y+h,w-2,2,'50');}
/** Flat roof seen from above: rim, inner wall, floor. y is the back edge, d the visible depth. */
function flatRoof(p,x,y,w,d,r,fl){
  p.rect(x,y,w,d,r[3]);p.rect(x,y,w,1,r[4]);p.rect(x,y,1,d,r[4]);p.rect(x+w-1,y,1,d,r[2]);
  p.rect(x+3,y+3,w-6,d-4,fl[2]);p.rect(x+3,y+2,w-6,3,r[1]);p.rect(x+3,y+5,w-6,1,fl[0]);p.rect(x+3,y+5,2,d-6,fl[1]);
  for(let i=22;i<w-8;i+=22)p.rect(x+i,y+6,1,d-7,fl[1]);
  for(let i=0;i<w/18;i++){const h=hash2(i,w,d);p.rect(x+8+h*(w-20),y+8+hash2(d,i,w)*(d-13),4,1,fl[3]);}
}
/** One whole building block: roof plane above y, wall below it, cornice between. */
function mass(p,x,y,w,h,r,o={}){const d=o.d===undefined?20:o.d;if(d)flatRoof(p,x,y-d,w,d,o.rim||r,o.fl||ramp('#8a8ea6'));wall(p,x,y,w,h,r,o.tex);lip(p,x-(o.out===undefined?1:o.out),y,w+2*(o.out===undefined?1:o.out),o.rim||r,o.lip||4);}

// ══ 4. GLASS, SHOPS, DOORS ════════════════════════════════════
const DAY=['#3f76b8','#62a4dc','#93d0f4','#d8f4ff'],DUSK=['#6a5aa0','#a878b4','#f0a8a0','#ffe4c8'],DARK=['#20244c','#2e3664','#47528c','#6474b0'];
const LIT=[['#f0a840','#ffd670','#fff4c0'],['#f0a840','#ffd670','#fff4c0'],['#f08858','#ffb880','#ffe8c0'],['#40a8d8','#88e4f4','#e0ffff'],['#c070d8','#f0a8f0','#ffe4ff'],['#e8c050','#fff0a0','#ffffe0']].map(a=>a.map(E));
/** A pane of glass. k in 0..1 decides whether somebody is home and which lamp they own. */
function glass(p,x,y,w,h,L,k,o={}){
  const on=o.on!==undefined?o.on:L===2?k<.6:L===1?k<.42:false;
  if(on&&L){const c=LIT[Math.floor(k*97)%LIT.length];p.rect(x,y,w,h,c[1]);p.rect(x,y,w,1,c[2]);if(h>5)p.rect(x,y+h-2,w,2,c[0]);
    const q=Math.floor(k*53)%6;                       // little lives: curtain, plant, cat, person, blind
    if(h>=8&&w>=7){if(q===0){p.rect(x,y,2,h,c[0]);p.rect(x+w-2,y,2,h,c[0]);}else if(q===1){p.rect(x+w-4,y+h-4,2,4,'#3a5a48');p.rect(x+w-5,y+h-5,4,2,'#4a8058');}else if(q===2){p.rect(x+2,y+h-3,4,3,'#4a3050');p.set(x+2,y+h-4,'#4a3050');p.set(x+4,y+h-4,'#4a3050');}else if(q===3){p.rect(x+2,y+h-4,4,4,'#5a3858');p.rect(x+3,y+h-7,2,3,'#5a3858');}else if(q===4)for(let j=1;j<h*.6;j+=2)p.rect(x,y+j,w,1,c[0]);}
    return;}
  const g=L===2?DARK:L===1?DUSK:DAY;p.rect(x,y,w,h,g[1]);p.rect(x,y,w,Math.max(1,Math.round(h*.3)),g[2]);p.rect(x,y+h-1,w,1,g[0]);
  if((k*31)%1>.4){p.rect(x+1,y+1,2,1,g[3]);p.set(x+1,y+2,g[3]);return;}
  const s=Math.round(w*.35+k*w*.3);for(let j=0;j<h;j++)for(let i=0;i<(w>7?2:1);i++){const u=s+i-j+Math.round(h/2);if(u>=0&&u<w)p.set(x+u,y+j,g[3]);}
}
/** Window with recess, frame and sill. o.bar 1 = upright bar, 2 = cross, 0 none; o.fr frame ramp */
function win(p,x,y,w,h,r,L,k,o={}){const f=o.fr||r;
  p.rect(x-1,y-1,w+2,h+2,r[0]);glass(p,x,y,w,h,L,k,o);
  const bar=o.bar===undefined?1:o.bar;if(bar)p.rect(x+(w>>1),y,1,h,f[4]);if(bar===2)p.rect(x,y+Math.floor(h*.45),w,1,f[4]);
  if(!o.noSill){p.rect(x-2,y+h+1,w+4,1,f[4]);p.rect(x-1,y+h+2,w+2,1,r[1]);}
  if(o.arch){p.set(x,y,r[0]);p.set(x+w-1,y,r[0]);p.rect(x+1,y-2,w-2,1,r[0]);p.rect(x+1,y-1,w-2,1,L===2?DARK[2]:DAY[2]);}
  if(o.box&&k>.35){p.rect(x-1,y+h-1,w+2,3,'#8a4a38');p.rect(x-1,y+h-1,w+2,1,'#b86848');for(let i=0;i<w+2;i+=2)p.set(x-1+i,y+h-2-(i%4?1:0),['#58a850','#f07890','#58a850','#f8d860'][(i+Math.floor(k*9))%4]);for(let i=1;i<w+2;i+=2)p.set(x-1+i,y+h-2,'#489048');}
}
/** Even grid of windows filling an area. */
function bays(p,x,y,w,h,cols,rows,ww,wh,r,L,seed,o={}){const px=w/cols,py=h/rows;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(o.skip&&o.skip(i,j))continue;win(p,Math.round(x+(i+.5)*px-ww/2),Math.round(y+(j+.5)*py-wh/2),ww,wh,r,L,hash2(i+3,j+7,seed+11),o);}}
/** Striped awning with a scalloped hem and the shade it throws */
function awning(p,x,y,w,h,a,b='#fff4e0',st=4){const A=ramp(a),B=ramp(b);shade(p,x+1,y+h,w-1,4,'58');
  for(let i=0;i<w;i++){const r=Math.floor(i/st)&1?B:A,e=i%st===0||i%st===st-1;for(let j=0;j<h-(e?1:0);j++)p.set(x+i,y+j,r[j===0?4:j<h*.45?3:j<h-2?2:1]);}}
/** Shop window. kind chooses what is on show. */
function shop(p,x,y,w,h,r,L,k,kind){
  p.rect(x-1,y-1,w+2,h+2,r[0]);const c=L?[E('#f8c068'),E('#ffe498'),E('#fff8d8')]:['#5890c0','#90c8e8','#d0f0fc'];
  p.rect(x,y,w,h,c[1]);p.rect(x,y,w,2,c[2]);p.rect(x,y+h-3,w,3,c[0]);
  const P=['#e85868','#f8c840','#58b070','#6878d8','#e888c0','#f0f0f0'];const base=y+h-3;
  for(let i=2;i<w-4;i+=6){const q=Math.floor(hash2(i,x,k*99|0)*6),a=P[q],b=P[(q+2)%6];
    if(kind==='books'){for(let u=0;u<5;u++){const hh=4+((q+u*3)%3);p.rect(x+i+u,base-hh,1,hh,P[(q+u)%5]);p.rect(x+i+u,y+3,1,3+(u*q)%2,P[(q+u*2)%5]);}p.rect(x+i,y+7,5,1,r[1]);}
    else if(kind==='cakes'){p.rect(x+i,base-3,5,3,b);p.rect(x+i,base-4,5,1,'#fff8f0');p.set(x+i+2,base-5,'#e84858');}
    else if(kind==='clothes'){p.rect(x+i+1,base-7,3,5,a);p.set(x+i,base-6,a);p.set(x+i+4,base-6,a);p.rect(x+i+2,base-9,1,2,'#e8b890');p.rect(x+i+2,base-2,1,2,'#605068');}
    else if(kind==='tv'){p.rect(x+i,base-6,5,5,'#303048');p.rect(x+i+1,base-5,3,3,E(['#70e8f8','#f890d8','#a0f8a0'][q%3]));p.rect(x+i+1,base-1,3,1,'#303048');}
    else if(kind==='plants'){p.rect(x+i+1,base-2,3,2,'#c06848');p.rect(x+i,base-5,5,3,'#48a058');p.set(x+i+2,base-6,'#80d070');p.set(x+i+1,base-4,a);}
    else if(kind==='jars'){p.rect(x+i,base-5,3,5,a);p.rect(x+i,base-6,3,1,'#f8f8f8');p.set(x+i,base-4,'#ffffff');p.rect(x+i,y+3,3,3,b);p.rect(x+i-1,y+6,6,1,r[1]);}
    else{p.rect(x+i,base-4,4,4,a);p.rect(x+i,base-4,4,1,b);}}
  if(!L)for(let j=0;j<h-3;j++){p.set(x+w-5-j*.6,y+j,'#ffffffa0');p.set(x+w-6-j*.6,y+j,'#ffffffa0');}
  for(let i=Math.round(w/Math.max(1,Math.round(w/18)));i<w-6;i+=Math.round(w/Math.max(1,Math.round(w/18))))p.rect(x+i,y,1,h,r[3]);
  p.rect(x-1,y+h+1,w+2,1,r[4]);
}
/** Doors. cx = middle, b = ground line. kind: glass (double), wood, single, grand */
function door(p,cx,b,L,o={}){const w=o.w||18,h=o.h||22,x=Math.round(cx-w/2),y=b-h,r=o.r||ramp('#7a5068'),kind=o.kind||'glass';
  p.rect(x-2,y-2,w+4,h+2,r[0]);p.rect(x-1,y-1,w+2,h+1,r[3]);p.rect(x-1,y-1,w+2,1,r[4]);
  if(kind==='glass'){const g=L?[E('#f8c068'),E('#ffe498'),E('#fff8d8')]:['#4078a8','#78b8e0','#c8ecfc'];p.rect(x,y,w,h,r[1]);for(const u of w>12?[0,1]:[0]){const pw=w>12?(w>>1)-2:w-2,q=x+1+u*(w>>1);p.rect(q,y+1,pw,h-3,g[1]);p.rect(q,y+1,pw,3,g[2]);p.rect(q,y+h-6,pw,4,g[0]);if(!L)for(let j=0;j<8;j++)p.set(q+pw-1-j*.5,y+3+j,g[2]);p.rect(u?q:q+pw-1,y+10,1,5,r[4]);}
    p.rect(x+(w>>1)-1,y,1,h,r[2]);}
  else{p.rect(x,y,w,h,r[2]);const two=kind==='grand';for(const u of two?[0,1]:[0]){const pw=two?(w>>1):w,q=x+u*pw;p.rect(q,y,1,h,r[1]);box(p,q+2,y+3,pw-4,7,ramp(o.pane||(L?'#ffe498':'#78b8e0')));if(L)p.rect(q+2,y+3,pw-4,7,E('#ffe498'));p.rect(q+2,y+13,pw-4,h-16,r[1]);p.rect(q+3,y+14,pw-5,h-17,r[3]);p.set(two?(u?q+2:q+pw-2):q+pw-3,y+12,'#f8e080');p.set(two?(u?q+2:q+pw-2):q+pw-3,y+11,'#fff8c0');}}
  p.rect(x-3,b-1,w+6,1,'#d8d4d8');p.rect(x-3,b,w+6,1,'#908c9c'); // doorstep
}
/** Painted sign board with lettering */
function board(p,x,y,w,h,s,c,ink,L,f=TINY){const r=ramp(c);shade(p,x+1,y+h,w,2);if(L){const g=E(mixHex(c,'#ffffff',.08));p.rect(x,y,w,h,g);p.rect(x,y,w,1,E(mixHex(c,'#ffffff',.45)));p.rect(x,y+h-1,w,1,r[1]);}else box(p,x,y,w,h,r);
  const fh=f===BOLD?7:5;txt(p,s,x+w/2,y+Math.round((h-fh)/2),L?E(ink):ink,f);}

// ══ 5. THINGS THAT LIVE ON ROOFS ══════════════════════════════
// each one stands on ground line y (its foot)
function acUnit(p,x,y,w=14){const r=ramp('#c4c8d4');shade(p,x+2,y-1,w,2);crate(p,x,y-11,w,4,7,r);for(let i=2;i<w-3;i+=2)p.rect(x+i,y-5,1,4,r[1]);p.ell(x+w/2,y-9.5,3,.8,r[1]);}
function vent(p,x,y,h=9){const r=ramp('#a8aec0');cyl(p,x,y-h,4,h,r);p.rect(x-1,y-h-2,6,2,r[3]);p.rect(x-1,y-h-2,6,1,r[4]);p.rect(x-1,y-h,6,1,r[0]);}
function tank(p,x,y,s=1,c='#a8683c'){const r=ramp(c),w=Math.round(20*s),h=Math.round(17*s),leg=Math.round(8*s);for(const u of[1,w-3])p.rect(x+u,y-leg,2,leg,'#5a4858');p.line(x+2,y-leg,x+w-3,y-1,'#6c5868');p.line(x+w-3,y-leg,x+2,y-1,'#6c5868');
  cyl(p,x,y-leg-h,w,h,r);for(let i=3;i<w;i+=4)p.rect(x+i,y-leg-h,1,h,r[1]);p.rect(x,y-leg-h+4,w,1,'#5c4c60');p.rect(x,y-leg-4,w,1,'#5c4c60');
  const t=ramp('#7c86a4'),hh=Math.round(8*s);for(let j=0;j<=hh;j++){const ww=(w/2+1.5)*(j/hh);for(let i=-ww;i<=ww;i++)p.set(x+w/2-.5+i,y-leg-h-hh+j,t[i<-ww*.35?4:i<ww*.2?3:i<ww*.65?2:1]);}p.set(x+w/2,y-leg-h-hh-1,t[1]);}
function hut(p,x,y,r,w=20,h=15){shade(p,x+2,y-1,w+2,2);crate(p,x,y-h-5,w,5,h,r);p.rect(x+4,y-11,7,11,r[0]);p.rect(x+5,y-10,5,10,ramp('#5c7898')[2]);p.set(x+9,y-5,'#f8e080');}
function mast(p,x,y,h,L){p.rect(x,y-h,1,h,'#8088a0');p.rect(x+1,y-h+3,1,h-3,'#505870');for(const[j,w]of[[.2,4],[.36,3],[.52,2]])p.rect(x-w,y-h+h*j,w*2+1,1,'#8088a0');p.rect(x,y-h-1,2,2,L?E('#ff5058'):'#e04050');}
function dish(p,x,y){p.rect(x,y-4,2,4,'#606880');p.ell(x,y-7,4,4,'#98a0b8');p.ell(x-.5,y-7.5,3,3,'#e8ecf4');p.line(x,y-8,x-4,y-10,'#606880');p.set(x-4,y-10,'#e04050');}
function shrubs(p,x,y,w){const r=ramp('#4ca058');for(let i=0;i<w;i+=7)p.ball(x+3+i,y-4-(hash2(i,x)*2),4.4,4.2,r,{dither:.4});for(let i=0;i<w;i+=9)p.set(x+2+i,y-5,'#f8a0b8');}
/** Zigzag fire escape over `n` floors of height fh, top at y */
function fireEscape(p,x,y,w,n,fh){const a='#4a4460',b='#746c8c';for(let i=0;i<n;i++){const v=y+i*fh;shade(p,x+1,v+2,w,3,'40');p.rect(x,v,w,2,a);p.rect(x,v,w,1,b);p.rect(x,v-5,w,1,b);for(let u=0;u<w;u+=3)p.rect(x+u,v-4,1,4,a);if(i<n-1){const l=i&1;for(let j=0;j<fh-2;j++){const u=l?w-3-j*(w-7)/(fh-2):2+j*(w-7)/(fh-2);p.rect(x+u,v+2+j,2,1,j%3?a:b);}}}}

// ══ 6. NEON ═══════════════════════════════════════════════════
/** Draw glass-tube neon: fn paints strokes on a scratch layer, then they get a hot core and a coloured halo. */
function neon(p,c,L,fn,o={}){
  const q=new Px(p.w,p.h);q.ox=p.ox;q.oy=p.oy;fn(q);const on=L>0&&!o.off,core=on?E(mixHex(c,'#ffffff',o.core===undefined?.45:o.core)):mixHex(c,o.off?'#403858':'#ffffff',o.off?.65:.1);const ox=p.ox,oy=p.oy;p.at(0,0);
  if(on)for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){if(q.d[y*p.w+x]>>>24)continue;let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X2=x+i,Y2=y+j;if(X2<0||Y2<0||X2>=p.w||Y2>=p.h||!(q.d[Y2*p.w+X2]>>>24))continue;n=Math.max(n,Math.abs(i)+Math.abs(j)<=1?2:Math.abs(i)+Math.abs(j)<=2?1:0);}
    if(n)p.set(x,y,c+(n===2?'a0':'4c'));}
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(q.d[y*p.w+x]>>>24)p.set(x,y,core);
  p.at(ox,oy);
}
/** Neon pictures, about 20×20, centred on cx,cy. Each returns nothing and draws in one colour. */
const ICON={
  beetle(q,x,y){q.ring(x,y+3,6,6,'#fff');q.line(x,y-2,x,y+9,'#fff');q.ring(x,y-4,3,2,'#fff');q.path([[x-2,y-6],[x-5,y-9],[x-3,y-11]],'#fff');q.path([[x+2,y-6],[x+5,y-9],[x+3,y-11]],'#fff');for(const s of[-1,1]){q.path([[x+s*6,y],[x+s*9,y-2]],'#fff');q.line(x+s*7,y+4,x+s*10,y+4,'#fff');q.path([[x+s*6,y+7],[x+s*9,y+10]],'#fff');}},
  noodle(q,x,y){q.line(x-9,y,x+9,y,'#fff');q.curve(x-9,y,x-8,y+9,x,y+9,'#fff');q.curve(x+9,y,x+8,y+9,x,y+9,'#fff');q.line(x-4,y+10,x+4,y+10,'#fff');q.line(x+1,y-2,x+9,y-9,'#fff');q.line(x+4,y-2,x+11,y-7,'#fff');for(const u of[-6,-2])q.path([[x+u,y-3],[x+u+1,y-5],[x+u-1,y-7],[x+u,y-9]],'#fff');},
  heart(q,x,y){q.path([[x,y+8],[x-8,y],[x-8,y-4],[x-5,y-7],[x-2,y-6],[x,y-3],[x+2,y-6],[x+5,y-7],[x+8,y-4],[x+8,y],[x,y+8]],'#fff');q.path([[x-5,y-2],[x-4,y-4]],'#fff');},
  moth(q,x,y){q.rect(x,y-4,1,11,'#fff');for(const s of[-1,1]){q.path([[x+s,y-3],[x+s*6,y-8],[x+s*10,y-7],[x+s*9,y-1],[x+s*2,y+1]],'#fff');q.path([[x+s*2,y+2],[x+s*7,y+3],[x+s*6,y+8],[x+s*2,y+5]],'#fff');q.path([[x+s,y-5],[x+s*3,y-10]],'#fff');q.rect(x+s*6-(s<0?1:0),y-5,2,2,'#fff');}},
  arrow(q,x,y){q.path([[x-4,y-9],[x+3,y-9],[x+3,y],[x+7,y],[x,y+8],[x-8,y],[x-4,y],[x-4,y-9]],'#fff');},
  cup(q,x,y){q.path([[x-7,y-2],[x+4,y-2],[x+3,y+6],[x-5,y+6],[x-7,y-2]],'#fff');q.path([[x+4,y],[x+8,y],[x+7,y+4],[x+4,y+4]],'#fff');q.path([[x-4,y-5],[x-3,y-7],[x-4,y-9]],'#fff');q.path([[x,y-5],[x+1,y-7],[x,y-9]],'#fff');q.line(x-8,y+8,x+6,y+8,'#fff');},
  star(q,x,y){const a=[];for(let i=0;i<=10;i++){const r=i&1?4:9,t=-Math.PI/2+i*Math.PI/5;a.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}q.path(a,'#fff');},
};
/** Tall sign hung off a facade: dark box, neon border, stacked letters */
function blade(p,x,y,s,c,L,o={}){const h=s.length*8+5,w=11;p.rect(x-3,y+4,3,1,'#4a4460');p.rect(x-3,y+h-5,3,1,'#4a4460');box(p,x,y,w,h,ramp(L===2?'#2c2850':mixHex(c,'#302858',.55)));
  neon(p,c,L,q=>{q.rect(x+1,y+1,w-2,1,'#fff');q.rect(x+1,y+h-2,w-2,1,'#fff');q.rect(x+1,y+1,1,h-2,'#fff');q.rect(x+w-2,y+1,1,h-2,'#fff');},{off:o.off});
  [...s].forEach((ch,i)=>txt(p,ch,x+w/2,y+3+i*8,L?E('#fffdf0'):'#ffffff',BOLD));}

// ══ 7. TOWERS ═════════════════════════════════════════════════
/** Street level shared by the towers: stone base, shops either side of a glass door */
function street(p,x,b,w,h,r,L,cx,shops,seed){const s=W('#c4bcc0');wall(p,x,b-h,w,h,s);p.rect(x,b-h,w,2,s[4]);p.rect(x,b-h+2,w,1,s[1]);p.rect(x,b-3,w,3,s[1]);p.rect(x,b-3,w,1,s[0]);
  const dl=cx-13,dr=cx+13;const put=(a,z,sh,i)=>{if(z-a<12)return;shop(p,a,b-h+10,z-a,h-15,s,L,hash2(i,seed),sh[0]);awning(p,a-2,b-h+4,z-a+4,8,sh[1],sh[2]);};
  put(x+5,dl-2,shops[0],1);put(dr+2,x+w-5,shops[1],2);door(p,cx,b,L,{r:ramp('#58607c')});}

const TA=[['#e8b478','#c05848'],['#e89484','#8c4870'],['#8cb4c8','#3c5c98'],['#b8a4d8','#5c4890']];
/** tower_a: stepped art-deco block, pilasters, crown and spire */
city('tower_a',{w:6,h:4,doorX:2,size:[104,198],variants:4,
  light:[{x:40,y:2,r:46,c:'#ffd890'},{x:78,y:-10,r:34},{x:48,y:-62,r:52,c:'#c8a070',a:.6},{x:48,y:-122,r:46,c:'#c8a888',a:.55},{x:50,y:-180,r:22,c:'#ff7080',a:.8}],
  art(p,o,s,f,L){const pal=TA[s%4],r=W(o.color||pal[0]),t=W(o.trim||pal[1]),b=196,fl=W('#a49cb0');
    mass(p,6,100,92,68,r,{d:18,rim:t,fl});                                   // lower block
    for(let i=0;i<=5;i++){const x=6+Math.round(i*17.6);p.rect(x,104,4,64,r[3]);p.rect(x,104,1,64,r[4]);p.rect(x+3,104,1,64,r[1]);}
    bays(p,8,106,88,60,5,4,10,9,r,L,s,{fr:t});
    shade(p,82,86,12,12);mass(p,20,48,64,46,r,{d:14,rim:t,fl});             // upper block on the terrace
    for(let i=0;i<=4;i++){const x=20+i*15;p.rect(x,52,4,42,r[3]);p.rect(x,52,1,42,r[4]);p.rect(x+3,52,1,42,r[1]);}
    bays(p,22,53,60,40,4,3,9,8,r,L,s+5,{fr:t});
    mass(p,34,24,36,18,r,{d:8,rim:t,fl});for(let i=0;i<4;i++)glass(p,39+i*7,30,4,9,L,.1+i*.13,{on:L>0});
    p.poly([[42,18],[62,18],[56,8],[48,8]],t[2]);p.poly([[42,18],[50,18],[50,8],[48,8]],t[4]);p.rect(48,7,8,1,t[4]);p.rect(51,0,2,8,'#e8d8a0');p.rect(52,0,1,8,'#a88858');
    acUnit(p,8,99);vent(p,90,96);
    street(p,6,b,92,28,r,L,44,[['cakes','#e85868'],[['clothes','tv','plants','books'][s%4],'#3c90b0']],s);
    finish(p,L);if(L)p.rect(51,0,2,2,E('#ff6070'));}});

const TB=[['#4aa8a0','#f0d8a0','BUG'],['#e07868','#f8e0b0','HUM'],['#6878c8','#f0c8d8','MUSHI'],['#e0b048','#8c4858','SPA']];
/** tower_b: slim tiled tower, rounded glass corner, vertical neon and a billboard on legs */
city('tower_b',{w:5,h:4,doorX:3,size:[92,214],variants:4,
  glow:(o,s)=>[{x:55,y:2,r:44},{x:22,y:-12,r:34},{x:78,y:-74,r:44,c:o.sign2||['#ff70c0','#60e8ff','#ffd050','#80ffb0'][s%4],a:.9},{x:30,y:-70,r:46,c:'#c8a070',a:.6},{x:34,y:-130,r:44,c:'#c8a888',a:.55},{x:40,y:-188,r:44,c:'#ffe0a0',a:.9}],
  art(p,o,s,f,L){s%=4;const pal=TB[s],r=W(o.color||pal[0]),t=W(o.trim||pal[1]),b=212,c=['#ff58b8','#40dcff','#ffb830','#58f8a0'][s];
    // billboard first: it stands at the back of the roof
    const bx=12,by=2;for(const u of[8,30,52])p.rect(bx+u,by+30,2,16,'#5c5470');p.line(bx+9,by+44,bx+30,by+31,'#746c8c');p.line(bx+31,by+44,bx+52,by+31,'#746c8c');
    poster(p,bx,by,62,32,o.art||['moth','noodle','star','beetle'][s],L,s);
    mass(p,6,56,80,130,r,{d:18,rim:t,fl:W('#a49cb0'),tex:'tile'});acUnit(p,68,54,13);vent(p,10,52,8);
    // glass corner bay, full height
    const gx=8,gw=24;for(let j=0;j<120;j++){const q=j%15;for(let i=0;i<gw;i++){const u=i/gw;if(q>=12)p.set(gx+i,62+j,t[q===12?4:q===13?3:1]);}}
    for(let j=0;j<8;j++){p.rect(gx,62+j*15,gw,12,r[0]);for(let i=0;i<3;i++)glass(p,gx+1+i*8,62+j*15,7-(i===2?1:0),12,L,hash2(j,s,i>>1));}
    p.rect(gx-1,60,1,122,t[1]);p.rect(gx+gw,60,1,122,t[1]);p.rect(gx+gw+1,60,1,122,r[3]);
    bays(p,35,62,44,120,2,8,15,9,r,L,s+3,{fr:t,bar:1});
    street(p,6,b,80,28,r,L,60,[[['tv','clothes','cakes','jars'][s],['#7858b0','#e86048','#3c8cc0','#b04870'][s]],['plants','#48a070']],s);
    finish(p,L);blade(p,78,112,o.sign||pal[2],o.neon||c,L);}});

const TC=[['#b86850','#e8d4b0','#58a8a8'],['#7888b0','#f0e0c8','#e88858'],['#a86878','#d8e0d0','#7888d0']];
/** tower_c: two buildings grown together: a tall brick half with a water tank, a low half with a roof garden */
city('tower_c',{w:7,h:4,doorX:3,size:[120,196],variants:3,
  light:[{x:56,y:2,r:46,c:'#ffd890'},{x:22,y:-14,r:36},{x:92,y:-14,r:36},{x:30,y:-80,r:54,c:'#c8a070',a:.6},{x:88,y:-70,r:46,c:'#c8a070',a:.6},{x:86,y:-112,r:34,c:'#ffd898',a:.8}],
  art(p,o,s,f,L){s%=3;const pal=TC[s],r=W(o.color||pal[0]),q=W(o.trim||pal[1]),t=W(pal[2]),b=194;
    // low half
    mass(p,58,88,58,80,q,{d:26,rim:t,fl:W('#b0a49c')});
    p.rect(66,72,46,3,'#8a5c48');shrubs(p,66,73,46);                       // roof garden: hedge, parasol, deck chairs
    for(const u of[70,96]){p.rect(u,79,9,3,'#f4ecd8');p.rect(u,79,9,1,'#ffffff');p.rect(u,76,2,3,'#58a8c8');p.rect(u+1,82,1,2,'#6c5868');p.rect(u+7,82,1,2,'#6c5868');}
    p.rect(87,72,1,13,'#605878');p.poly([[79,74],[96,74],[92,66],[83,66]],'#e86858');p.poly([[85,74],[90,74],[89,66],[86,66]],'#fff4e0');p.rect(83,66,9,1,'#fff0d0');
    bays(p,60,94,52,54,2,3,19,10,q,L,s+40,{fr:t,bar:2});
    const nm=o.sign||['HOTEL COCOON','GRUB GYM','LARVA LOANS'][s],nw=txtW(nm)+8;board(p,Math.round(86-nw/2),150,nw,11,nm,['#c84860','#3868a8','#58884c'][s],'#fff8e0',L);
    // tall half
    mass(p,4,58,58,110,r,{d:18,rim:q,fl:W('#8c88a4'),tex:'brick'});tank(p,12,56,1,'#b07844');hut(p,38,54,r,18,12);
    shade(p,62,88,5,80,'40');
    bays(p,6,64,54,102,3,6,10,11,r,L,s,{fr:q,box:true});
    fireEscape(p,23,79,20,5,17);
    street(p,4,b,112,28,r,L,60,[['jars',['#d8a030','#d85070','#50a070'][s]],[['clothes','books','cakes'][s],['#3c90b0','#e08038','#9060b8'][s]]],s);
    finish(p,L);}});

/** Poster art for billboards: mini scenes drawn inside a frame */
function poster(p,x,y,w,h,art,L,s=0,f=0){
  box(p,x,y,w,h,W('#c8ccdc'));const X0=x+3,Y0=y+3,w2=w-6,h2=h-6,cx=x+w/2,cy=y+h/2;const e=c=>L?E(c):c;
  const bg={moth:['#38306c','#5848a0'],noodle:['#d84838','#f07848'],star:['#f0b030','#f8d868'],beetle:['#2c8078','#48b098'],hum:['#f090b0','#f8c0c8'],soda:['#3088d0','#68c0f0'],honey:['#e89020','#f8c848'],swatco:['#e4eef4','#ffffff']}[art]||['#58688c','#7888b0'];
  p.rect(X0,Y0,w2,h2,e(bg[0]));for(let j=0;j<h2;j++)for(let i=0;i<w2;i++)if((i+j*1.4)%26<11)p.set(X0+i,Y0+j,e(bg[1]));
  const big=w>50,huge=w>70,ax=huge?cx-(art==='moth'?26:24):big?cx-15:cx,tx=huge?cx+(art==='moth'?16:14):cx+14;
  const word=(t,y,c,sh)=>huge?txt2(p,t,tx,cy+y*1.5-3,e(c),BOLD,.5,sh&&e(sh)):txt(p,t,tx,cy+y,e(c),BOLD);
  if(art==='moth'){for(const d of[-1,1]){p.poly([[ax+1,cy],[ax+1+d*(huge?15:13),cy-(huge?14:9)],[ax+1+d*(huge?13:11),cy+2]],e('#f8e8a8'));p.poly([[ax+1,cy],[ax+1+d*(huge?11:9),cy+3],[ax+1+d*(huge?8:6),cy+(huge?14:10)]],e('#e8b0d8'));p.rect(ax+1+d*8-(d<0?1:0),cy-(huge?8:5),huge?3:2,huge?3:2,e('#d84878'));p.line(ax+1,cy-5,ax+1+d*4,cy-(huge?14:10),e('#fff8e0'));}p.rect(ax,cy-5,2,huge?14:11,e('#fff8e0'));if(big){word('MOTH',-6,'#ffffff','#e05898');txt(p,'FM 98.7',tx,cy+(huge?9:4),e('#ffd870'));}}
  else if(art==='noodle'){const nx=ax,q=huge?1:0;p.ell(nx,cy+2,11+q*2,4,e('#f8e0a0'));for(let i=-8-q;i<9;i+=3)p.curve(nx+i,cy,nx+i+2,cy+3,nx+i+3,cy+1,e('#e8a840'));p.poly([[nx-12-q*2,cy+2],[nx+13+q*2,cy+2],[nx+7+q,cy+11+q*3],[nx-6-q,cy+11+q*3]],e('#3868b0'));p.rect(nx-12-q*2,cy+3,25+q*4,1+q,e('#ffffff'));p.line(nx-1,cy,nx+7,cy-11-q*3,e('#7c3820'));p.line(nx+6,cy+1,nx+16,cy-8-q*2,e('#7c3820'));if(big){word(huge?'YUM!':'SLURP',-6,'#ffffff','#a82838');txt(p,huge?'OPEN 24 HRS':'24 HRS',tx,cy+(huge?9:5),e('#ffe890'));}}
  else if(art==='star'){if(huge){txt2(p,'KING',cx-10,cy-16,e('#c83838'));txt2(p,'COLA',cx-6,cy+1,e('#ffffff'),BOLD,.5,e('#c87818'));}else{txt(p,'KING',big?cx-4:cx,cy-9,e('#a83838'),BOLD);txt(p,'COLA',big?cx+4:cx,cy+1,e('#ffffff'),BOLD);}const q=huge?1.6:1,qx=cx+(huge?22:17),qh=Math.round(17*q);p.rect(qx,cy-qh/2,7*q,qh,e('#c83838'));p.rect(qx+1,cy-qh/2,2,qh,e('#f07868'));p.rect(qx+1,cy-qh/2-1,7*q-2,1,e('#f0f0f0'));p.rect(qx,cy-3,7*q,5*q,e('#fff4e0'));p.ell(qx+3.5*q-.5,cy,1.4*q,1.4*q,e('#c83838'));}
  else if(art==='beetle'){const q=huge?1.45:1,bx=ax;p.ball(bx,cy+3*q,8*q,7*q,L?['#7c2828','#c03c38','#e85848','#ff8868','#ffc0a0'].map(E):ramp('#e04840'));p.rect(bx,cy-3*q,1,13*q,e('#702030'));p.ell(bx,cy-6*q,4*q,2*q,e('#382038'));for(const d of[-1,1])p.path([[bx+d*2*q,cy-7*q],[bx+d*6*q,cy-9*q],[bx+d*5*q,cy-12*q]],e('#382038'),huge?2:1);if(huge){txt2(p,'BUG',cx+15,cy-16,e('#f8f0c0'),BOLD,.5,e('#185850'));txt2(p,'DOME',cx+15,cy+1,e('#f8f0c0'),BOLD,.5,e('#185850'));}else if(big){txt(p,'BUG',cx+13,cy-8,e('#f8f0c0'),BOLD);txt(p,'DOME',cx+13,cy+1,e('#f8f0c0'),BOLD);}}
  else if(art==='hum'){for(let i=0;i<w2-6;i++){const v=Math.sin(i*.45+f*1.6)*(huge?8:5)*Math.sin(i/(w2-6)*Math.PI);p.rect(X0+3+i,cy-v-(big?-5:0),1,2+(huge?1:0),e('#c03068'));}if(big)txt(p,'FEEL THE HUM',cx,Y0+3,e('#a02858'),TINY);}
  else if(art==='soda'){for(let i=0;i<(huge?22:12);i++)p.ell(X0+4+hash2(i,1)*w2*.9,Y0+2+((hash2(1,i)*h2*.9-f*2+h2)%h2)*.9,i%5?0:1,i%5?0:1,e('#d0f0ff'));if(huge){txt2(p,'NECTAR',cx,cy-13,e('#ffffff'),BOLD,.5,e('#1858a8'));txt(p,'ICE COLD!',cx,cy+7,e('#fff080'),BOLD);}else{txt(p,'NECTAR',cx,cy-6,e('#ffffff'),big?BOLD:TINY);txt(p,'ICE COLD',cx,cy+4,e('#fff080'));}}
  else if(art==='honey'){const q=huge?1.4:1,nx=ax;p.poly([[nx-7*q,cy-6*q],[nx+8*q,cy-6*q],[nx+10*q,cy],[nx+8*q,cy+10*q],[nx-7*q,cy+10*q],[nx-9*q,cy]],e('#e88810'));p.poly([[nx-6*q,cy-5*q],[nx+3*q,cy-5*q],[nx+4*q,cy+9*q],[nx-6*q,cy+9*q],[nx-8*q,cy]],e('#ffb828'));p.rect(nx-7*q,cy-9*q,15*q,3*q,e('#fff4d8'));p.rect(nx-6*q,cy,13*q,6*q,e('#fff4d8'));p.ell(nx,cy+3*q,2*q,1.5*q,e('#583020'));p.rect(nx-6*q,cy-4*q,2,3*q,e('#fff0b0'));if(big){word(huge?'BUZZ':'HONEY',-6,'#7c3810');txt(p,huge?'QUEEN HONEY':'QUEEN',tx,cy+(huge?9:4),e('#7c3810'));}}
  if(!L){for(let j=0;j<h2;j++)p.set(X0+w2-4-j*.5,Y0+j,'#ffffff60');}
}

// ══ 8. HOMES AND SHOPS ════════════════════════════════════════
/** Balcony with a sliding door: k picks what the neighbours keep out there */
function balcony(p,x,y,w,r,L,k,rail){
  p.rect(x+1,y,w-2,15,r[0]);glass(p,x+2,y+1,w-4,14,L,k);p.rect(x+(w>>1)-1,y+1,2,14,r[4]);
  const q=Math.floor(k*29)%5;if(q===0){p.ball(x+4,y+8,3,3,'#50a860');p.rect(x+3,y+10,3,2,'#b86048');}if(q===1){p.rect(x+w-8,y+5,5,7,'#6888b8');p.rect(x+w-8,y+5,5,1,'#a8c8e8');}if(q===2){p.ell(x+w-6,y+6,2,2,'#f0c8a0');p.rect(x+w-8,y+8,5,4,'#e07858');p.rect(x+w-8,y+3,5,2,'#5a3848');}
  p.rect(x,y+8,w,1,rail[3]);for(let i=0;i<w;i+=2)p.rect(x+i,y+9,1,5,rail[2]);p.rect(x,y+8,1,7,rail[3]);p.rect(x+w-1,y+8,1,7,rail[1]);
  p.rect(x-1,y+14,w+2,3,r[3]);p.rect(x-1,y+14,w+2,1,r[4]);p.rect(x-1,y+16,w+2,1,r[1]);shade(p,x,y+17,w,2,'50');
}
/** Washing on a line between two points */
function laundry(p,x0,y0,x1,y1,seed){const sag=3;p.curve(x0,y0,(x0+x1)/2,(y0+y1)/2+sag*2,x1,y1,'#f0ece0');const n=Math.floor((x1-x0)/8),P=['#f06878','#f8f4e8','#58a8d8','#f8c848','#88c878','#b088d8'];
  for(let i=0;i<n;i++){const t=(i+.6)/n,x=Math.round(lerp(x0,x1,t)),y=Math.round(lerp(y0,y1,t)+Math.sin(t*Math.PI)*sag),c=ramp(P[Math.floor(hash2(i,seed)*6)]),k=Math.floor(hash2(seed,i)*3);
    if(k===0){p.rect(x-3,y+1,7,2,c[3]);p.rect(x-2,y+3,5,4,c[2]);p.rect(x-2,y+6,5,1,c[1]);}else if(k===1){p.rect(x-2,y+1,5,2,c[3]);p.rect(x-2,y+3,2,5,c[2]);p.rect(x+1,y+3,2,5,c[1]);}else{p.rect(x-2,y+1,5,7,c[3]);p.rect(x-2,y+3,5,1,c[1]);p.rect(x-2,y+7,5,1,c[2]);}}}
/** Puffs of steam climbing from x,y. f = frame of n */
function steam(p,x,y,f,n=4,h=14){for(let i=0;i<4;i++){const t=((i+f/n)%4)/4,yy=y-t*h,xx=x+Math.sin(t*7+i)*2.4,a=t<.25?'b0':t<.6?'90':'48';p.ell(xx,yy,1+t*1.6,1+t,'#ffffff'+a);}}
/** Round paper lantern hanging from y */
function lantern(p,x,y,c,L){p.rect(x,y,1,2,'#4a3848');if(L){p.ell(x,y+5,3,3,E(c));p.rect(x-2,y+4,2,2,E(mixHex(c,'#ffffff',.6)));}else p.ball(x,y+5,3,3,c);p.rect(x-1,y+2,3,1,'#38283c');p.rect(x-1,y+9,3,1,'#38283c');p.set(x,y+10,'#e8c050');}

/** apartment: brick walk-up with balconies, washing and a stoop */
city('apartment',{w:6,h:4,doorX:2,size:[104,152],variants:4,
  light:[{x:40,y:0,r:36},{x:26,y:-60,r:46,c:'#c89860',a:.7},{x:72,y:-60,r:46,c:'#c89860',a:.7},{x:84,y:-14,r:26}],
  art(p,o,s,f,L){s%=4;const r=W(o.color||['#c06850','#a87860','#8c6888','#c89060'][s]),t=W(o.trim||['#f0e0c0','#e8dcc8','#e8d0d8','#f0e4c8'][s]),rail=ramp(['#486878','#58786c','#5c5878','#705060'][s]),b=150;
    mass(p,4,38,96,110,r,{d:20,rim:t,fl:W('#988ca0'),tex:'brick'});
    tank(p,74,34,.8,'#9c7050');hut(p,46,33,t,18,12);dish(p,14,33);p.rect(24,20,1,14,'#6c6080');p.rect(42,20,1,14,'#6c6080');laundry(p,24,21,42,21,s+3);
    for(let j=0;j<4;j++){const y=45+j*20;for(let i=0;i<2;i++){win(p,8+i*47+(i?1:0),y,9,12,r,L,hash2(i,j,s+60),{fr:t,arch:j===0,box:true});balcony(p,24+i*47,y-1,24,r,L,hash2(j,i,s+70),rail);}}
    laundry(p,48,65+(s&1)*20,71,65+(s&1)*20,s+9);
    p.rect(4,124,96,3,t[3]);p.rect(4,124,96,1,t[4]);p.rect(4,126,96,1,t[1]);shade(p,5,127,94,2);
    // street level: stone, stoop, letterboxes
    wall(p,4,128,96,21,W('#b8a8a4'),'board');win(p,9,131,14,10,r,L,.12+s*.1,{fr:t,on:L>0,box:true});win(p,66,131,12,10,r,L,.7,{fr:t,box:true});win(p,83,131,12,10,r,L,.3,{fr:t,on:L>0});
    p.rect(30,124,30,5,t[2]);p.rect(30,124,30,1,t[4]);p.rect(30,128,30,1,t[1]);shade(p,31,129,28,2);door(p,44,b-2,L,{kind:'wood',w:14,h:19,r:W(['#3c7878','#a84848','#486898','#58784c'][s])});
    p.rect(33,b-3,23,2,t[3]);p.rect(31,b-1,27,2,t[2]);p.rect(31,b-1,27,1,t[4]);
    for(let i=0;i<3;i++){p.rect(56,133+i*4,5,3,'#c0a860');p.set(58,134+i*4,'#5c4a38');}
    finish(p,L);}});

/** Glass curtain wall: sky and cloud reflections by day, lit offices by night */
function curtain(p,x,y,w,h,cw,ch,L,seed,tint){
  const T=tint||'#4c94d0',day=[mixHex(T,'#182858',.35),T,mixHex(T,'#c8f0ff',.38),mixHex(T,'#f0fcff',.7)],dusk=['#58488c','#9868a8','#e89490','#ffd0a8'],nig=['#181c40','#242c58','#323e72','#4c5c98'],g=L===2?nig:L===1?dusk:day;
  const cols=Math.round(w/cw),rows=Math.round(h/ch);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=1-j/h+(vnoise((i+seed*9)/22,j/11,seed)-.5)*.9;let k=v>1.02?3:v>.62?2:v>.2?1:0;const u=(i+j*.8+seed*17)%74;if(u<9||(u>13&&u<16))k=Math.min(3,k+1);p.set(x+i,y+j,g[k]);}
  if(L)for(let j=0;j<rows;j++){const party=hash2(j,seed,5)<.3;for(let i=0;i<cols;i++){const k=hash2(i>>1,j,seed+40);if(k<(L===2?(party?.85:.42):.22)){const c=LIT[Math.floor(hash2(j,seed,8)*3.4)];const X0=x+Math.round(i*w/cols),X1=x+Math.round((i+1)*w/cols);p.rect(X0,y+j*ch,X1-X0,ch,c[1]);p.rect(X0,y+j*ch,X1-X0,3,c[2]);if(hash2(i,j,seed)<.4)p.rect(X0+2,y+j*ch+ch-6,3,4,'#5a4868');}}}
  const m=L===2?'#38406c':mixHex(T,'#eef6ff',.62),m2=L===2?'#1c2048':mixHex(T,'#141c48',.5);
  for(let j=0;j<=rows;j++){p.rect(x,y+j*ch-1,w,1,m);p.rect(x,y+j*ch,w,1,m2);}for(let i=0;i<=cols;i++)p.rect(x+Math.min(w-1,Math.round(i*w/cols)),y,1,h,i===cols?m2:m);
}
/** office: glass slab with a service core and a canopy */
city('office',{w:7,h:4,doorX:3,size:[120,186],variants:3,
  light:[{x:36,y:-172,r:36,c:'#a0e0ff',a:.8},{x:56,y:2,r:48,c:'#d8ecff'},{x:28,y:-70,r:54,c:'#a8b8c8',a:.6},{x:78,y:-70,r:54,c:'#a8b8c8',a:.6},{x:60,y:-126,r:50,c:'#a8b8c8',a:.5}],
  art(p,o,s,f,L){s%=3;const T=o.color||['#4a90d0','#38a0a0','#7080d0'][s],r=W(o.trim||['#d8dce8','#e0dcd8','#c8cce0'][s]),b=184,nm=o.sign||['PUPA CO','ANT & SONS','EXO INC'][s];
    const nw=txtW(nm,BOLD)+12;for(const u of[6,nw-8])p.rect(12+u,18,2,14,'#6c6480');box(p,12,6,nw,15,ramp('#38406c')); // rooftop name
    mass(p,4,44,112,112,r,{d:22,fl:W('#8c90a8')});acUnit(p,78,40,14);acUnit(p,95,40,14);vent(p,68,38);
    curtain(p,6,50,84,104,10,13,L,s+2,T);
    // service core with a stripe of small windows
    wall(p,92,48,22,108,r,'panel');for(let j=0;j<8;j++)win(p,98,54+j*13,10,6,r,L,hash2(j,s,90),{bar:0,noSill:true});shade(p,90,50,3,104,'40');
    // lobby
    wall(p,4,156,112,29,W('#8890a8'));curtain(p,8,160,40,21,10,21,L?1:0,3,T);curtain(p,76,160,34,21,9,21,L?1:0,5,T);if(L){for(const[a,w]of[[9,38],[77,32]]){p.rect(a,162,w,18,E('#ffe8b0'));p.rect(a,176,w,4,E('#f0b868'));for(let i=6;i<w;i+=10)p.rect(a+i,162,1,18,'#8890a8');}}
    p.rect(14,174,10,6,'#6c5870');p.rect(17,170,4,4,'#58a868');
    door(p,60,b,L,{w:22,h:22,r:W('#a8b0c8')});p.rect(42,154,37,6,r[3]);p.rect(42,154,37,1,r[4]);p.rect(42,159,37,1,r[1]);shade(p,43,160,35,3);
    for(const u of[34,79])shrubs(p,u,b-2,8),crate(p,u-2,b-5,17,1,4,W('#a89cac'));
    finish(p,L);neon(p,['#50e0ff','#60f8a0','#ff90d8'][s],L,q=>txt(q,nm,18,10,'#fff',BOLD,0),{core:.6});}});

/** Rooftop Ferris wheel */
function ferris(p,cx,cy,R,f,n,L){p.line(cx,cy,cx-9,cy+R+4,'#8c84a4',2);p.line(cx,cy,cx+9,cy+R+4,'#6c6484',2);p.ring(cx,cy,R,R,'#e8e4f0');p.ring(cx,cy,R-3,R-3,'#a8a0bc');const P=['#f05868','#f8c840','#58b0e8','#70c870'];
  for(let i=0;i<8;i++){const a=(i+f/n)*Math.PI/4,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;p.line(cx,cy,x,y,'#c0b8d0');}
  for(let i=0;i<8;i++){const a=(i+f/n)*Math.PI/4,x=Math.round(cx+Math.cos(a)*R),y=Math.round(cy+Math.sin(a)*R),c=ramp(P[i%4]);p.rect(x-2,y,5,5,c[2]);p.rect(x-2,y,5,1,c[4]);p.rect(x-2,y+1,5,2,L?E('#fff0a8'):'#d0f0fc');p.rect(x-2,y+4,5,1,c[1]);}
  p.ell(cx,cy,2,2,'#f8d860');}
/** department_store: five floors, SALE banners, glass atrium, and a fairground on the roof */
city('department_store',{w:9,h:4,doorX:4,size:[156,214],frames:4,fps:3,
  light:[{x:72,y:2,r:60},{x:24,y:-16,r:40},{x:120,y:-16,r:40},{x:72,y:-80,r:60,c:'#ffd8a0',a:.8},{x:22,y:-80,r:44,c:'#c8a070',a:.6},{x:122,y:-80,r:44,c:'#c8a070',a:.6},{x:44,y:-172,r:34,c:'#ffd0a0',a:.8}],
  art(p,o,s,f,L){const r=W(o.color||'#f0dcb4'),t=W(o.trim||'#d85860'),b=212,cx=78;
    mass(p,6,72,144,112,r,{d:26,rim:t,fl:W('#a8c0a0'),lip:6});
    ferris(p,46,34,24,f,4,L);p.rect(32,60,30,4,t[2]);p.rect(32,60,30,1,t[4]);
    // carousel tent and advertising balloon
    p.rect(84,54,24,9,L?E('#ffe8a8'):'#f8ecd0');for(let i=0;i<4;i++)p.rect(84+i*7+1,54,2,9,['#58a8d8','#f07880'][i&1]);for(let i=0;i<30;i++){const c=ramp((i>>2)&1?'#fff0d8':'#58a8c8'),h=11-Math.abs(i-14.5)*.7;p.rect(81+i,55-h,1,h,c[i<9?4:i<17?3:i<24?2:1]);}p.rect(95,40,2,4,'#f8d060');p.poly([[97,39],[103,41],[97,43]],'#f05868');
    p.line(128,58,134,34,'#8c84a4');p.ball(135,22,12,11,'#f06878',{spec:true});p.rect(133,33,5,2,'#a83848');p.rect(124,21,23,6,'#fff4e0');txt(p,'SALE',136,21,'#c83850');
    // facade: window bands either side of the atrium
    for(const x0 of[10,102]){for(let j=0;j<5;j++)for(let i=0;i<3;i++)win(p,x0+i*15+1,84+j*20,12,11,r,L,hash2(i+x0,j,4),{fr:t,bar:1});}
    for(let j=1;j<5;j++)for(const x0 of[8,100]){p.rect(x0,78+j*20-1,47,2,r[1]);p.rect(x0,78+j*20-2,47,1,r[4]);}
    p.rect(55,76,46,108,r[3]);p.rect(55,76,1,108,r[4]);p.rect(100,76,1,108,r[1]);p.rect(60,98,36,86,r[0]);p.ell(cx,98,17.6,14,r[0]);
    const g=L?[E('#f8b858'),E('#ffdc88'),E('#fff4cc')]:['#4888c8','#78bcec','#c0ecfc'];
    for(let y=86;y<184;y++){const hw=y<98?Math.sqrt(1-((98-y)/13)**2)*16.4:16;for(let x=-hw;x<hw;x++){const u=(x+16+y*.7)%30;p.set(cx+x,y,u<8?g[2]:y>160?g[0]:g[1]);}}
    for(const u of[-9,0,9])p.rect(cx+u,86,1,98,r[4]);for(let y=100;y<184;y+=17){p.rect(62,y,32,3,r[3]);p.rect(62,y,32,1,r[4]);p.rect(62,y+2,32,1,r[1]);for(let i=0;i<3;i++){const q=hash2(i,y);p.rect(65+i*10+q*4,y-5,2,5,['#d85868','#4888b8','#58a068','#9068b0'][Math.floor(q*4)]);p.rect(65+i*10+q*4,y-7,2,2,'#e8b890');}}
    for(const[x,c]of[[56,'#e04858'],[96,'#e04858']]){const q=ramp(c);p.rect(x,108,8,46,q[2]);p.rect(x,108,1,46,q[3]);p.rect(x+7,108,1,46,q[1]);p.poly([[x,154],[x+4,158],[x+8,154]],q[2]);p.rect(x-1,107,10,1,'#f8d860');'SALE'.split('').forEach((ch,i)=>txt(p,ch,x+4,112+i*9,'#fff4d8',BOLD));}
    // street level
    const st=W('#c8bcc0');wall(p,6,184,144,28,st);p.rect(6,184,144,2,st[4]);p.rect(6,186,144,1,st[1]);p.rect(6,209,144,3,st[1]);
    shop(p,12,193,40,14,st,L,.3,'clothes');shop(p,104,193,40,14,st,L,.6,'tv');awning(p,9,187,46,9,t[2]);awning(p,101,187,46,9,t[2]);
    door(p,cx,b,L,{w:26,h:22,r:W('#c8a050')});awning(p,56,182,44,9,t[2],'#f8e0a0',5);
    finish(p,L);board(p,38,64,80,15,o.sign||'MUSHI STORE',o.signColor||'#c83c50','#fff4d8',L,BOLD);p.rect(37,63,82,1,'#5c1c34');p.rect(37,79,82,1,'#5c1c34');}});

/** Sloped (mansard) roof with shingle rows; narrows by `inset` at the top */
function mansard(p,x,y,w,h,r,inset=6){for(let j=0;j<h;j++){const k=Math.round(inset*(1-j/h)),row=j%5;for(let i=k;i<w-k;i++){let c=row===4?r[1]:row===0?r[3]:r[2];if(row!==4&&(i+((j/5|0)&1?3:0))%6===0)c=r[1];if(i<k+2)c=r[4];if(i>w-k-4)c=r[row===4?0:1];p.set(x+i,y+j,c);}}p.rect(x+inset,y-1,w-2*inset,2,r[4]);p.rect(x-1,y+h,w+2,2,r[1]);p.rect(x-1,y+h,w+2,1,r[3]);shade(p,x+1,y+h+2,w-2,2);}
/** Dormer window poking out of a mansard */
function dormer(p,x,y,r,t,L,k){p.poly([[x-2,y],[x+7,y-7],[x+16,y]],r[1]);p.line(x-2,y-1,x+6,y-7,r[4]);p.rect(x,y,14,12,t[3]);p.rect(x,y,1,12,t[4]);p.rect(x+13,y,1,12,t[1]);win(p,x+3,y+2,8,8,t,L,k,{fr:t,noSill:true});}

/** cafe: green shopfront, mansard, and a coffee cup you can see from the station */
city('cafe',{w:5,h:3,doorX:3,size:[92,124],frames:4,fps:4,
  light:[{x:56,y:2,r:40},{x:26,y:-14,r:38},{x:40,y:-56,r:40,c:'#d8a068',a:.7},{x:28,y:-100,r:30,c:'#ffe0b0',a:.8}],
  art(p,o,s,f,L){const g=W(o.color||'#3c8468'),r=W(o.trim||'#f0dcb8'),rf=W(o.roof||'#58709c'),b=122;
    p.rect(66,30,9,20,W('#b86850')[2]);p.rect(66,30,2,20,W('#b86850')[3]);p.rect(73,30,2,20,W('#b86850')[1]);p.rect(65,28,11,3,r[3]);   // chimney
    mansard(p,6,42,80,24,rf,7);dormer(p,54,50,rf,r,L,.2);
    wall(p,6,68,80,54,r);bays(p,10,70,72,22,4,1,9,13,r,L,s+2,{fr:g,box:true});
    // the cup, on its own little stage
    p.rect(14,45,34,3,g[1]);p.rect(14,44,34,2,g[3]);const c=ramp('#f4ecdc');p.ell(30,42,17,2.4,c[1]);p.ell(30,41,16,2,c[3]);
    for(let j=0;j<20;j++){const hw=13-(j>12?(j-12)*.8:0);for(let i=-hw;i<=hw;i++){const u=(i+hw)/(2*hw);p.set(29+i,21+j,c[u<.14?3:u<.4?4:u<.7?3:u<.88?2:1]);}}p.ring(44,30,5,5.5,c[2],2);p.ell(29,21,13,2.6,c[4]);p.ell(29,21.4,11,1.8,'#7a4428');p.ell(26,21,4,.8,'#b07850');
    p.ball(29,32,4,4,'#e86868');for(const q of[-1,1]){p.set(29+q*5,30,'#803040');p.set(29+q*5,33,'#803040');}p.rect(29,29,1,7,'#803040'); // ladybird stamp
    // green timber shopfront
    wall(p,6,94,80,28,g);lip(p,5,92,82,g,3);p.rect(6,119,80,3,g[1]);
    shop(p,12,104,36,13,g,L,.4,'cakes');door(p,60,b,L,{kind:'wood',w:14,h:20,r:W('#a85848')});win(p,73,103,8,13,g,L,.12,{fr:g,on:L>0,noSill:true});
    awning(p,8,96,44,8,'#3c8468','#fff4e0');
    p.poly([[79,121],[81,110],[88,110],[90,121]],'#7c5038');p.poly([[81,119],[82,112],[87,112],[88,119]],'#30483c');p.rect(83,113,4,1,'#f8f4e0');p.rect(83,115,3,1,'#f8c0c8');p.rect(83,117,4,1,'#f8f4e0'); // chalkboard
    finish(p,L);board(p,52,86,32,10,o.sign||'CAFE',o.signColor||'#c85848','#fff8e0',L,BOLD);steam(p,24,17,f);steam(p,32,16,(f+2)%4);}});

/** noodle_bar: timber front, noren, lanterns, and a giant bowl on the roof */
city('noodle_bar',{w:4,h:3,doorX:1,size:[80,116],frames:4,fps:4,
  light:[{x:28,y:2,r:40,c:'#ffb870'},{x:48,y:-16,r:34,c:'#ffb870'},{x:34,y:-34,r:42,c:'#ff9060',a:.8},{x:34,y:-74,r:36,c:'#ffd0a0',a:.9},{x:66,y:-50,r:34,c:'#ff6050',a:.8}],
  art(p,o,s,f,L){const r=W(o.color||'#a8683c'),t=W(o.trim||'#5c4058'),b=114,cr=ramp('#f0dcb8');
    // bowl
    const B=ramp(o.bowl||'#d84848');for(const i of[-9,-4,1,6,11])p.curve(38+i-4,26,38+i,18,38+i+4,26,'#f8d880',2);p.ell(38,26,22,4,'#f0b850');for(let i=-18;i<18;i+=5)p.curve(38+i,25,38+i+3,28,38+i+6,25,'#fff0b0');
    p.ell(28,24,5,3,'#fff8f0');p.ell(28,24,2,1.4,'#f8b030');p.ell(47,24,4,2.4,'#f0a0a8');p.ell(47,24,2,1,'#fff0f0');for(const[a,c]of[[36,22],[40,26],[33,27]])p.rect(a,c,2,1,'#58a850');
    p.limb([[46,24],[70,4]],1.2,1,'#a8583c');p.limb([[50,25],[75,9]],1.2,1,'#a8583c');
    for(let j=0;j<18;j++){const hw=23*Math.sqrt(1-(j/19)**2);for(let i=-hw;i<=hw;i++){const u=(i+hw)/(2*hw);let c=B[u<.12?2:u<.35?4:u<.6?3:u<.84?2:1];if(j<2)c=cr[4];if(j===5||j===9)c=cr[3];if(j>5&&j<9&&((i+40)%8<4)!==(j%4<2))c=cr[4];p.set(38+i,27+j,c);}}p.rect(29,45,19,3,B[1]);p.rect(29,45,19,1,B[3]);
    // roof of dark tiles
    for(let j=0;j<16;j++)for(let i=0;i<72;i++){const q=(i+(j>7?3:0))%6;p.set(2+i,48+j,t[j===0?4:q===0?1:q<3?3:j%8===7?1:2]);}p.rect(0,62,76,3,t[1]);p.rect(0,62,76,1,t[3]);p.rect(1,46,74,3,t[3]);p.rect(1,46,74,1,t[4]);
    // front
    wall(p,5,65,66,49,r,'board');shade(p,5,65,66,3);for(const x of[5,43,68]){p.rect(x,65,3,49,r[1]);p.rect(x,65,1,49,r[3]);}
    board(p,10,68,56,11,o.sign||'NOODLES',o.signColor||'#f0e0b8','#a83030',L,BOLD);
    // long counter window with stools
    const x0=47;p.rect(x0-1,83,22,17,r[0]);p.rect(x0,84,20,15,L?E('#ffdc90'):'#c89868');p.rect(x0,84,20,3,L?E('#fff4c8'):'#a87850');p.rect(x0+2,87,16,1,r[1]);for(let i=0;i<4;i++)p.rect(x0+2+i*4,88,3,3,['#e8f0f0','#d85848','#4878a8','#e8f0f0'][i]);p.ball(x0+9,95,4,4,'#f0c098');p.rect(x0+5,90,9,3,'#ffffff');p.rect(x0-2,99,24,3,r[4]);p.rect(x0-2,101,24,1,r[0]);
    for(const u of[52,62]){p.rect(u-2,106,6,2,'#d85848');p.rect(u-2,106,6,1,'#f8a080');p.rect(u,108,2,6,'#5a4858');}
    // doorway with noren curtain
    const cx=28;p.rect(cx-12,83,24,31,r[0]);p.rect(cx-10,85,20,29,L?E('#ffcc78'):'#5c3c48');if(L)p.rect(cx-10,106,20,8,E('#f0a050'));p.rect(cx-10,85,20,1,'#3c2838');p.rect(cx+1,86,1,28,r[1]);
    const N=ramp('#3858a8');for(let i=0;i<4;i++){const x=cx-11+i*6-(i>1?1:0)+(i>1?1:0),sw=(f===1&&i&1)||(f===3&&!(i&1))?1:0;p.rect(x,84,5,13+sw,N[2]);p.rect(x,84,1,13+sw,N[3]);p.rect(x,96+sw,5,1,N[1]);}p.rect(cx-13,83,26,2,r[4]);p.ell(cx,90,4,4,'#fff4e0');p.ell(cx,90,2,2,'#d84848');
    p.rect(5,111,14,3,r[1]);p.rect(cx-12,112,24,2,'#a89cac');p.rect(cx-12,112,24,1,'#d8d0dc');
    finish(p,L);for(const x of[9,42])lantern(p,x,81,'#ff6848',L);blade(p,68,60,'RAMEN','#ff5048',L,{off:f===2&&s%3===0});steam(p,30,18,f,4,16);steam(p,42,17,(f+2)%4,4,16);}});

/** pharmacy: clean white tile and an animated green cross */
city('pharmacy',{w:4,h:3,doorX:2,size:[76,112],frames:4,fps:3,
  light:[{x:40,y:2,r:42,c:'#e8fff0'},{x:14,y:-14,r:28,c:'#e8fff0'},{x:22,y:-66,r:46,c:'#60ffa0',a:.9},{x:52,y:-60,r:34,c:'#c8a070',a:.6}],
  art(p,o,s,f,L){const r=W(o.color||'#e8eef0'),t=W(o.trim||'#48a878'),b=110;
    mass(p,5,34,66,48,r,{d:18,rim:t,fl:W('#a0acb4'),tex:'tile'});acUnit(p,50,31,13);vent(p,14,30,8);
    bays(p,36,42,32,36,2,2,10,10,r,L,s+7,{fr:t});
    p.rect(8,42,27,30,mixHex(r[2],r[1],.5));p.rect(9,43,25,28,L?'#143c34':'#286850');
    wall(p,5,82,66,28,r);p.rect(5,82,66,3,t[2]);p.rect(5,82,66,1,t[4]);p.rect(5,107,66,3,t[1]);
    shop(p,10,94,20,12,r,L,.55,'jars');win(p,61,93,6,12,r,L,.13,{fr:t,on:L>0,bar:0});door(p,45,b,L,{w:18,h:20,r:t});
    awning(p,8,86,24,7,t[2]);
    finish(p,L);board(p,18,76,42,9,o.sign||'PHARMACY','#2c8860','#ffffff',L);
    const c='#48ff90',cx=21,cy=57;neon(p,c,L,q=>{const pl=(n,x)=>{q.path([[x-n,cy-9+(4-n)],[x+n,cy-9+(4-n)],[x+n,cy-n],[x+9-(4-n),cy-n],[x+9-(4-n),cy+n],[x+n,cy+n],[x+n,cy+9-(4-n)],[x-n,cy+9-(4-n)],[x-n,cy+n],[x-9+(4-n),cy+n],[x-9+(4-n),cy-n],[x-n,cy-n],[x-n,cy-9+(4-n)]],'#fff');};pl(4,cx);if(f!==3)pl(f===0?2:f===1?1:2,cx);if(f===2)q.rect(cx-1,cy-6,3,13,'#fff'),q.rect(cx-6,cy-1,13,3,'#fff');});}});

/** bookshop: narrow navy front under a giant open book */
city('bookshop',{w:4,h:3,doorX:1,size:[76,122],
  light:[{x:24,y:2,r:40},{x:50,y:-14,r:34},{x:34,y:-50,r:40,c:'#d8a068',a:.7},{x:34,y:-96,r:34,c:'#fff0c8',a:.8}],
  art(p,o,s,f,L){const r=W(o.color||'#d89878'),n=W(o.trim||'#405088'),b=120,pg=ramp('#f4e8cc');
    // the book: two swelling pages on a red cover
    p.poly([[4,38],[4,12],[37,16],[71,12],[71,38],[37,44]],'#a83848');p.poly([[4,38],[37,44],[71,38],[71,41],[37,47],[4,41]],'#782840');
    for(let i=0;i<31;i++){const c=Math.sin(i/30*Math.PI*.9)*6,tn=i<4?2:i<20?4:i<27?3:2;p.rect(7+i,14-c+i*.1,1,25,pg[tn]);const u=68-i;p.rect(u,14-c+i*.1,1,25,pg[i<4?1:i<20?3:i<27?2:1]);}
    p.rect(37,16,1,27,pg[0]);for(let j=0;j<5;j++){for(let i=0;i<20-(j===4?8:0);i++){const c=Math.sin((i+5)/30*Math.PI*.9)*6;p.set(12+i,20-c+j*4,'#8c7c88');}}
    p.ball(53,24,5,5,'#e8a838');p.ball(53,20,3,3,'#583848');for(const q of[-1,1])p.line(53+q*5,24,53+q*8,22+q,'#583848'),p.line(53+q*5,27,53+q*7,30,'#583848');p.rect(53,20,1,10,'#583848');
    mass(p,5,48,66,44,r,{d:8,rim:n,fl:W('#988ca0'),tex:'brick'});
    p.rect(36,40,4,15,'#58a8c8');p.rect(36,40,1,15,'#90d8e8');p.rect(36,55,1,2,'#58a8c8');p.rect(39,55,1,2,'#58a8c8');
    win(p,12,58,14,17,r,L,.33,{fr:n,arch:true,bar:2,on:L>0});win(p,31,58,14,17,r,L,.72,{fr:n,arch:true,bar:2});win(p,50,58,14,17,r,L,.12,{fr:n,arch:true,bar:2,on:L>0});
    p.rect(52,71,10,3,'#d85858');p.rect(53,68,8,3,'#58a870');p.rect(51,74,11,1,'#e8c050');
    wall(p,5,91,66,29,n);lip(p,4,90,68,n,3);p.rect(5,117,66,3,n[1]);
    shop(p,40,103,26,13,n,L,.7,'books');door(p,26,b,L,{kind:'wood',w:14,h:19,r:W('#c85848')});win(p,9,103,5,12,n,L,.13,{fr:n,on:L>0,bar:0,noSill:true});awning(p,37,95,32,8,'#d8a030','#fff4e0');
    // book cart
    crate(p,60,111,14,2,6,W('#a86c44'));for(let i=0;i<6;i++)p.rect(61+i*2,106+(i%3===1?1:0),2,6-(i%3===1?1:0),['#d85868','#4888b8','#58a068','#e8c050','#9068b0','#f0f0e8'][i]);p.set(62,119,'#302838');p.set(71,119,'#302838');
    finish(p,L);board(p,12,81,52,10,o.sign||'BOOKWORM',o.signColor||'#f0dca8','#40386c',L,BOLD);}});

// ══ 9. LANDMARKS ══════════════════════════════════════════════
/** Lettering at double size */
function txt2(p,s,x,y,c,f=BOLD,align=.5,sh){const w=txtW(s,f)*2;x=Math.round(x-w*align);for(const ch of s){const g=f[ch]||f[' '],gw=g[0];for(let j=1;j<g.length;j++)for(let i=0;i<gw;i++)if(g[j]>>(gw-1-i)&1){if(sh)p.rect(x+i*2+1,y+j*2-1,2,2,sh);}for(let j=1;j<g.length;j++)for(let i=0;i<gw;i++)if(g[j]>>(gw-1-i)&1)p.rect(x+i*2,y+j*2-2,2,2,c);x+=(gw+1)*2;}}
/** Border of light bulbs running round a sign; every third one is lit and the light walks */
function bulbs(p,x,y,w,h,f,L,c='#ffe070'){const pts=[];for(let i=0;i<w;i+=4)pts.push([x+i,y]);for(let j=4;j<h;j+=4)pts.push([x+w-1,y+j]);for(let i=w-4;i>=0;i-=4)pts.push([x+i,y+h-1]);for(let j=h-5;j>2;j-=4)pts.push([x,y+j]);pts.forEach(([a,b],i)=>p.set(a,b,(i+f)%4<2?(L?E(c):c):(L?E('#fffbe8'):'#fffbe8')));}
/** Half-dome, lit from the left, o.ribs lines */
function dome(p,cx,by,rx,ry,r,o={}){for(let y=0;y<=ry;y++){const hw=rx*Math.sqrt(Math.max(0,1-(y/ry)**2));for(let x=-hw;x<=hw;x++){const nx=x/rx,ny=y/ry,v=.5-nx*.52+ny*.34;let k=v>(o.hi||.98)?4:v>.68?3:v>.36?2:v>.1?1:0;p.set(cx+x,by-y,r[k]);}}
  for(let i=1;i<=(o.ribs||0);i++){const u=(i/(o.ribs+1))*2-1;for(let y=0;y<ry;y++){const hw=rx*Math.sqrt(1-(y/ry)**2);p.set(cx+u*hw,by-y,r[1]);p.set(cx+u*hw+1,by-y,r[3]);}}}
/** Clock face */
function clock(p,cx,cy,R,L){p.ell(cx,cy,R+1.5,R+1.5,'#5c4a5c');p.ell(cx,cy,R,R,L?E('#fff4c8'):'#fff8e8');for(let i=0;i<4;i++){const a=i*Math.PI/2;p.set(cx+Math.cos(a)*(R-1),cy+Math.sin(a)*(R-1),'#5c4a5c');}p.line(cx,cy,cx,cy-R+2,'#38283c');p.line(cx,cy,cx+R*.55,cy+1,'#38283c');}
/** Stone column from y down to b */
function column(p,x,y,b,w,r){cyl(p,x,y+4,w,b-y-8,r);p.rect(x-1,y,w+2,2,r[4]);p.rect(x-1,y+2,w+2,2,r[2]);p.rect(x-2,b-4,w+4,2,r[3]);p.rect(x-2,b-2,w+4,2,r[1]);shade(p,x+w,y+4,2,b-y-8,'38');}

/** post_office: columns, stamp pediment, copper dome, and pneumatic tubes with parcels whizzing through */
city('post_office',{w:7,h:4,doorX:3,size:[132,178],frames:6,fps:6,
  light:[{x:56,y:2,r:52},{x:20,y:-20,r:34},{x:92,y:-20,r:34},{x:56,y:-58,r:46,c:'#ffd8a0',a:.8},{x:56,y:-126,r:36,c:'#ffe8b0',a:.8}],
  art(p,o,s,f,L){const r=W(o.color||'#dccaa8'),t=W(o.trim||'#c04c48'),cu=W('#58a890'),b=176,cx=66;
    // dome on a drum, flag on top
    p.rect(cx,2,1,14,'#8c84a0');for(let i=0;i<13;i++){const w=Math.round(Math.sin(i*.7+f*1.05)*1);p.rect(cx+1+i,3+w,1,7,i%13<4?'#f8f0e0':'#d84848');}
    dome(p,cx,46,24,28,cu,{ribs:5});p.rect(cx-3,15,7,4,cu[3]);p.rect(cx-3,15,7,1,cu[4]);wall(p,cx-26,46,53,18,r);lip(p,cx-28,45,57,t,3);clock(p,cx,34,7,L);
    for(const u of[-20,-10,10,20])win(p,cx+u-3,51,6,9,r,L,.13,{fr:t,bar:0,on:L>0});
    mass(p,10,74,112,96,r,{d:20,rim:t,fl:W('#a89ca8')});
    // wings
    for(const x of[16,102]){win(p,x,90,14,20,r,L,x===16?.3:.12,{fr:t,arch:true,bar:2});win(p,x,126,14,20,r,L,x===16?.14:.5,{fr:t,arch:true,bar:2});p.rect(x-3,116,20,2,r[1]);p.rect(x-3,115,20,1,r[4]);}
    // portico: dark hall, columns, frieze, pediment with the stamp
    p.rect(35,100,62,72,r[1]);p.rect(35,100,62,72,'#3a2850'+(L?'60':'80'));win(p,43,112,10,30,r,L,.12,{fr:t,bar:2,on:L>0});win(p,80,112,10,30,r,L,.13,{fr:t,bar:2,on:L>0});door(p,cx,168,L,{kind:'grand',w:20,h:32,r:t});
    lip(p,30,88,72,r,13);p.poly([[28,88],[104,88],[66,62]],r[1]);p.poly([[34,86],[98,86],[66,65]],r[3]);p.line(28,87,66,61,r[4],2);p.line(66,61,104,87,r[2],2);p.rect(28,87,76,2,r[4]);
    for(const x of[34,46,80,92])column(p,x,101,168,6,r);
    p.rect(30,168,72,3,r[3]);p.rect(30,168,72,1,r[4]);p.rect(27,171,78,3,r[2]);p.rect(27,171,78,1,r[4]);p.rect(24,174,84,3,r[1]);p.rect(24,174,84,1,r[3]); // steps
    p.rect(10,170,14,6,r[1]);p.rect(108,170,14,6,r[1]);
    // the stamp
    for(let i=0;i<8;i++){p.rect(58+i*2,68,1,1,'#fff8ec');}p.rect(58,69,16,15,'#fff8ec');p.rect(60,71,12,11,'#48a0c8');p.ball(66,77,3.4,3.4,'#e85048');p.rect(66,74,1,6,'#702838');p.rect(65,73,3,1,'#38283c');
    // pillar box
    p.rect(110,156,10,18,'#d84040');p.rect(110,156,2,18,'#f07860');p.rect(118,156,2,18,'#982c40');p.ell(115,155,5.4,3,'#e85850');p.rect(112,160,6,1,'#38182c');p.rect(112,163,6,4,'#fff4e0');p.rect(109,173,12,3,'#782838');
    // pneumatic tubes: glass with brass rings, from the roof to the pavement
    const tube=(pts,ph)=>{const q=[];for(let i=1;i<pts.length;i++){const[a,c]=pts[i-1],[d,e]=pts[i],n=Math.max(Math.abs(d-a),Math.abs(e-c));for(let k=0;k<n;k++)q.push([a+(d-a)*k/n,c+(e-c)*k/n]);}
      q.forEach(([x,y])=>p.ell(x,y,2.6,2.6,'#78a8b8'));q.forEach(([x,y])=>p.ell(x,y,1.6,1.6,L?E('#a0e8f0'):'#c0ecf4'));q.forEach(([x,y])=>p.set(x-1,y-1,'#ffffff'));
      for(let i=6;i<q.length;i+=18){const[x,y]=q[i],v=Math.abs((q[i+1]||q[i])[0]-x)<.5;if(v)p.rect(x-3,y,7,2,'#d8a848'),p.rect(x-3,y+1,7,1,'#8c6030');else p.rect(x,y-3,2,7,'#d8a848'),p.rect(x+1,y-3,1,7,'#8c6030');}
      for(let n=0;n<2;n++){const[x,y]=q[Math.floor(((f/6+ph+n*.5)%1)*(q.length-1))];p.ell(x,y,1.8,2.4,'#e85048');p.set(x-1,y-1,'#fff0d0');}};
    tube([[30,60],[30,40],[24,34],[10,34],[4,40],[4,172]],0);tube([[102,60],[102,48],[108,42],[122,42],[128,48],[128,120],[122,126],[118,126]],.3);
    p.rect(0,170,9,6,'#b88840');p.rect(0,170,9,2,'#e8c070');
    finish(p,L);txt(p,o.sign||'POST OFFICE',cx,91,L?E('#fff0b0'):t[1],BOLD);}});

/** felix_lab: half garage, half observatory, all joy. Patchwork tin, a brass telescope and rockets made of bins */
city('felix_lab',{w:7,h:4,doorX:5,size:[136,168],frames:4,fps:4,
  light:[{x:34,y:-6,r:50},{x:88,y:2,r:36},{x:34,y:-28,r:40,c:'#a0e8ff',a:.7},{x:88,y:-104,r:46,c:'#ffe0a0',a:.9},{x:40,y:-60,r:36,c:'#ffd090',a:.7}],
  art(p,o,s,f,L){const b=166,tin=W('#a8bcc4'),y=W(o.color||'#f0b848'),te=W('#3c9c98'),br=ramp('#d8983c');
    const corr=(x,yy,w,h,r)=>{for(let i=0;i<w;i++){const k=i%4;p.rect(x+i,yy,1,h,r[k===0?1:k===1?3:2]);}p.rect(x,yy,w,1,r[4]);p.rect(x,yy+h-1,w,1,r[1]);};
    // rocket no. 7 on the roof, built from a boiler, a colander and hope
    p.rect(20,30,2,44,'#8c5c4c');p.line(21,36,28,42,'#8c5c4c');p.line(21,50,28,56,'#8c5c4c');
    p.poly([[25,64],[30,54],[30,70],[23,72]],'#d84848');p.poly([[48,64],[43,54],[43,70],[50,72]],'#983048');cyl(p,30,28,14,42,ramp('#e8e4dc'));for(let j=0;j<14;j++){const hw=7*Math.sqrt(j/14);for(let i=-hw;i<hw;i++)p.set(37+i,14+j,ramp('#e05048')[i<-hw*.3?4:i<hw*.3?3:i<hw*.7?2:1]);}
    p.rect(30,44,14,3,'#e0a030');p.rect(30,58,14,2,'#58606c');p.ell(37,36,4,4,'#7c6c5c');p.ell(37,36,2.6,2.6,L?E('#ffe890'):'#88d0f0');p.set(36,35,'#ffffff');p.rect(34,48,6,8,te[2]);p.rect(34,48,6,1,te[4]);for(const u of[34,39])p.set(u,49,'#fff');p.rect(33,70,9,3,'#484058');
    // observatory dome and telescope
    p.poly([[74,14],[80,8],[104,36],[96,44]],br[2]);for(let i=0;i<27;i++){p.set(80+i*.86,8+i,br[4]);p.set(79+i*.86,9+i,br[3]);p.set(74+i*.82,15+i,br[0]);p.set(75+i*.82,14+i,br[1]);}p.poly([[70,14],[79,5],[83,9],[74,18]],'#5c4868');p.poly([[71,14],[79,6],[81,8],[73,16]],L?E('#b8f0ff'):'#a8e0f8');p.line(84,22,92,16,'#f8e0a0');p.line(88,28,96,21,'#f8e0a0');
    dome(p,102,66,26,29,tin,{ribs:4});p.poly([[84,64],[80,50],[92,38],[104,37],[106,64]],'#3c3458');p.poly([[88,64],[86,52],[94,44],[100,44],[102,64]],L?E('#ffdc88'):'#58547c');p.poly([[82,24],[90,18],[106,40],[98,50]],br[2]);for(let i=0;i<20;i++){p.set(90+i*.8,18+i*1.1,br[4]);p.set(89+i*.8,19+i*1.1,br[3]);p.set(83+i*.8,24+i*1.25,br[1]);}
    // tower
    wall(p,78,66,48,100,y);lip(p,76,64,52,te,5);for(let j=0;j<3;j++)p.rect(78,86+j*26,48,1,y[1]);
    p.ell(102,86,9,9,te[1]);p.ell(102,86,8,8,te[3]);glass(p,96,80,13,13,L,.12,{on:L>0});p.rect(102,79,1,15,te[4]);p.rect(95,86,15,1,te[4]);for(const[a,c]of[[95,79],[109,79],[95,93],[109,93],[96,79],[95,80],[108,79],[109,80]])p.set(a,c,te[2]);
    p.rect(82,112,18,10,te[2]);p.rect(82,112,18,1,te[4]);for(const u of[83,98])p.set(u,113,'#fff');corr(108,104,14,18,W('#d87850'));                                   // patches
    door(p,98,b,L,{kind:'wood',w:16,h:24,r:W('#d85848')});p.rect(86,138,25,3,te[3]);p.rect(86,138,25,1,te[4]);shade(p,87,141,24,2);p.rect(116,142,6,9,'#e8e0f0');p.rect(116,142,6,3,'#d84848');
    // barrel-roofed garage
    for(let i=0;i<72;i++){const u=(i-35.5)/36,h=Math.sqrt(1-u*u)*18,k=i%5;p.rect(8+i,92-h,1,h+4,tin[(k===0?1:k===1?3:2)+(i<20&&k>1?1:0)]);p.set(8+i,92-h,tin[4]);}
    p.rect(50,79,14,9,'#38548c');for(let i=0;i<14;i+=4)p.rect(50+i,79,1,9,'#88b0e0');p.rect(50,83,14,1,'#88b0e0');
    corr(8,94,34,72,te);corr(42,94,20,72,y);corr(62,94,18,72,W('#d87850'));p.rect(8,94,72,2,tin[4]);p.rect(8,96,72,2,tin[1]);
    // the garage mouth: door stuck halfway since spring
    p.rect(12,116,60,50,'#38284c');p.rect(14,118,56,48,L?E('#ffd890'):'#6c5474');p.rect(14,150,56,16,L?E('#f0b060'):'#54425c');
    p.rect(18,140,24,3,'#a8683c');p.rect(18,140,24,1,'#d89858');p.rect(20,143,2,14,'#7c4c34');p.rect(38,143,2,14,'#7c4c34');p.rect(20,135,4,5,'#d84848');p.rect(26,133,6,7,'#58606c');p.rect(27,134,4,3,E(f%2?'#80ffb0':'#48e0a0'));p.rect(34,136,5,4,'#e8c050');
    p.ball(56,148,9,9,'#8890a8');p.ell(56,148,4,4,'#38405c');p.ell(56,148,2,2,L||f%2?E('#60f8ff'):'#40b8d8');p.rect(48,157,16,4,'#c06848');p.rect(50,161,3,4,'#38283c');p.rect(60,161,3,4,'#38283c');
    if(f===1||f===2){for(const[a,c]of[[44,146],[46,142],[43,150],[41,144],[47,150]])p.set(a+(f-1),c-(f-1)*2,E('#fff8c0'));}
    for(let j=0;j<4;j++){p.rect(14,118+j*4,56,4,tin[j&1?2:3]);p.rect(14,121+j*4,56,1,tin[1]);}for(let i=0;i<56;i++)for(let j=0;j<3;j++)p.set(14+i,134+j,(i+j)%8<4?'#f8c838':'#38304c');
    p.rect(8,163,4,3,te[0]);p.rect(72,163,8,3,te[0]);
    // clutter outside: tyres, a gas bottle
    p.ell(9,160,5,5,'#383050');p.ell(9,160,2,2,'#7c7494');p.ell(8,152,5,4,'#48405c');p.ell(8,152,2,1.4,'#7c7494');cyl(p,70,148,6,16,ramp('#e07848'));p.rect(72,145,2,3,'#58606c');
    finish(p,L);board(p,18,101,46,11,o.sign||'OKAFOR LAB','#fff4d8','#c04848',L);
    p.curve(22,58,48,92,77,70,'#4a4060');for(let i=1;i<9;i++){const u=i/9,x=(1-u)**2*22+2*u*(1-u)*48+u*u*77,yy=(1-u)**2*58+2*u*(1-u)*92+u*u*70;p.rect(x,yy+1,2,2,(L?E:c=>c)(['#ffd860','#ff7888','#70e0ff','#a0f088'][(i+f)%4]));}
    if(L)p.set(37,12,E('#ff6060'));}});

/** One wrestling poster */
function wrestler(p,x,y,c,i,L){const r=ramp(c);p.rect(x,y,15,22,'#fff4dc');p.rect(x+1,y+1,13,15,r[3]);for(let k=0;k<13;k+=3)p.line(x+7,y+15,x+1+k,y+1,r[4]);const d='#48283c';p.ell(x+7,y+11,4,3.4,d);p.ell(x+7,y+7,2,2,d);
  if(i%3===0){p.line(x+7,y+6,x+7,y+2,d);p.set(x+6,y+2,d);p.set(x+8,y+2,d);}else if(i%3===1){p.line(x+6,y+6,x+4,y+3,d);p.line(x+8,y+6,x+10,y+3,d);p.set(x+5,y+2,d);p.set(x+9,y+2,d);}else{p.line(x+4,y+10,x+2,y+5,d);p.line(x+10,y+10,x+12,y+5,d);}p.set(x+6,y+7,'#f8d050');p.set(x+8,y+7,'#f8d050');p.rect(x+2,y+18,11,2,r[1]);p.rect(x+4,y+21,7,1,r[2]);}
/** bug_dome: a wrestling arena shaped like a rhinoceros beetle. You go in through its mouth. */
city('bug_dome',{w:11,h:6,doorX:5,size:[200,206],frames:4,fps:4,
  light:[{x:88,y:4,r:64,c:'#ffd080'},{x:40,y:-20,r:48},{x:136,y:-20,r:48},{x:88,y:-46,r:60,c:'#ffb060'},{x:52,y:-74,r:34,c:'#ffc040'},{x:124,y:-74,r:34,c:'#ffc040'},{x:88,y:-130,r:60,c:'#d08070',a:.6}],
  art(p,o,s,f,L){const b=204,cx=100,shell=ramp(o.color||'#a83c38'),dk=ramp('#6c2c40'),gold=ramp('#e8b040'),st=W('#e0cca8');
    // legs hug the ground like buttresses
    for(const d of[-1,1])for(const[a,c,e]of[[62,120,94],[70,140,96],[74,160,92]])p.limb([[cx+d*a,c],[cx+d*(a+18),c-6],[cx+d*e,c+22],[cx+d*(e-2),b-4]],4.6,3,dk);
    // wing cases
    dome(p,cx,150,84,96,shell,{hi:9});p.clip();for(let y=0;y<96;y++){const hw=84*Math.sqrt(1-(y/96)**2);for(const u of[.34,.67]){for(const d of[-1,1]){p.set(cx+d*u*hw,150-y,shell[1]);p.set(cx+d*u*hw+1,150-y,shell[3]);}}}
    p.rect(cx-1,40,2,112,shell[0]);p.rect(cx+1,40,1,112,shell[3]);for(let i=0;i<22;i++)p.rect(cx-61+i*.9-(i*i*-.018),104-i*1.5,4-Math.abs(i-11)*.25,2,shell[4]);p.ell(cx-34,68,2,2,shell[4]);p.unclip();
    // thorax and head
    p.ball(cx,132,50,38,dk,{dither:.5});p.ell(cx-24,112,8,4,dk[4]);p.ell(cx-23,113,7,3.4,dk[3]);p.curve(cx-46,122,cx,98,cx+46,122,gold[2],2);p.curve(cx-46,121,cx,97,cx+46,121,gold[4]);
    // the horn: one great fork, then forked again
    const H=ramp('#8c3a4c');p.limb([[cx,136],[cx,96],[cx,56]],9,6.6,H);
    for(const d of[-1,1]){const q=[];for(let i=0;i<=8;i++){const a=i/8*1.45;q.push([cx+d*Math.sin(a)*34,52-(1-Math.cos(a))*36]);}p.limb(q,6.4,3.6,H);
      p.limb([[cx+d*32,26],[cx+d*36,17],[cx+d*33,7]],3.4,1.4,H);p.limb([[cx+d*32,24],[cx+d*42,20],[cx+d*50,21]],3.2,1.2,H);p.ell(cx+d*33,7,1.6,2.4,gold[3]);p.ell(cx+d*50,21,2.4,1.6,gold[3]);p.set(cx+d*33-1,6,gold[4]);p.set(cx+d*50-1,20,gold[4]);}
    p.rect(cx-5,60,2,60,H[4]);p.rect(cx-3,58,1,64,H[3]);
    for(const y of[68,94])p.rect(cx-9,y,18,4,gold[2]),p.rect(cx-9,y,18,1,gold[4]),p.rect(cx-9,y+3,18,1,gold[0]),p.rect(cx+6,y+1,3,2,gold[1]);
    // eyes are windows
    for(const d of[-1,1]){const x=cx+d*36;p.ell(x,129,10,10,gold[1]);p.ell(x,129,9,9,gold[3]);if(L){p.ell(x,129,7,7,E('#ffa820'));p.ell(x,128,5,5,E('#ffe070'));p.ell(x-2,126,1.6,1.6,E('#ffffff'));}else p.ball(x,129,7,7,'#f0a028',{spec:true});p.rect(x,122,1,15,gold[1]);p.rect(x-7,129,15,1,gold[1]);}
    // ring wall
    wall(p,16,152,168,52,st);p.rect(16,152,168,4,shell[3]);p.rect(16,152,168,1,shell[4]);p.rect(16,156,168,2,shell[1]);p.rect(16,199,168,5,st[1]);p.rect(16,199,168,1,st[3]);
    for(const x of[16,54,142,180])p.rect(x,158,4,41,st[4]),p.rect(x+3,158,1,41,st[1]);
    [[22,'#e85848'],[38,'#48a0c8'],[146,'#58b070'],[163,'#b068c8']].forEach(([x,c],i)=>{shade(p,x+1,169,16,22,'50');wrestler(p,x,168,c,i,L);});
    // ticket windows
    for(const x of[61,123]){p.rect(x-1,168,18,19,shell[0]);p.rect(x,169,16,12,L?E('#ffe0a0'):'#a8d8e8');p.ell(x+8,176,3,3,'#f0c098');p.rect(x+5,178,7,3,'#4878a8');p.rect(x+4,171,8,3,'#d84848');p.rect(x-2,181,20,3,gold[3]);p.rect(x-2,184,20,1,gold[0]);awning(p,x-2,163,20,7,'#d84848','#fff4e0');}
    // doors in the mouth, red carpet
    p.rect(cx-19,168,38,36,dk[0]);p.poly([[cx-19,168],[cx-10,168],[cx-15,178]],gold[2]);p.poly([[cx+10,168],[cx+19,168],[cx+15,178]],gold[1]);door(p,cx,b-1,L,{kind:'grand',w:26,h:25,r:shell});p.rect(cx-13,b-2,26,3,'#d83848');
    finish(p,L);
    // marquee
    p.rect(cx-52,140,104,25,'#2c1838');p.rect(cx-51,141,102,23,shell[1]);p.rect(cx-47,145,94,15,L?E('#40184c'):'#48204c');bulbs(p,cx-49,143,98,19,f,L);txt2(p,o.sign||'BUG DOME',cx,146,L?E(f%4===3?'#fff0a0':'#ffd040'):'#f8d048',BOLD,.5,'#a82c40');
    for(let i=0;i<21;i++)if(i<4||i>16)p.rect(18+i*8,154,2,2,(i+f)%3?(L?E('#ffe890'):'#f8e8a0'):(L?E('#ff8858'):'#e87848'));}});

/** Chunky pixel creature, two poses. Drawn with 3px squares, so it reads as a screen character */
const INVADER=[['..#.....#..','...#...#...','..#######..','.##.###.##.','###########','#.#######.#','#.#.....#.#','...##.##...'],['..#.....#..','#..#...#..#','#.#######.#','###.###.###','###########','.#########.','..#.....#..','.#.......#.']];
function invader(p,x,y,s,f,c){INVADER[f&1].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.rect(x+i*s,y+j*s,s,s,c);});}
/** Arcade cabinet, front view 9×17 */
function cabinet(p,x,b,c,f,L,i){const r=ramp(c);p.rect(x,b-17,9,17,r[2]);p.rect(x,b-17,1,17,r[3]);p.rect(x+8,b-17,1,17,r[1]);p.rect(x,b-17,9,3,E(['#ffe060','#ff80c0','#70f0ff'][i%3]));p.rect(x+1,b-13,7,6,'#181430');const k=E(['#70ffb0','#ff70a0','#70d0ff','#ffe060'][(i+f)%4]);p.set(x+2+(f+i)%4,b-12,k);p.rect(x+2+((f*2+i)%3),b-9,3,1,k);p.set(x+4,b-11,k);p.rect(x,b-6,9,2,r[4]);p.set(x+2,b-7,'#f05050');p.set(x+5,b-6,'#f8e060');p.set(x+7,b-6,'#60d0f8');}

/** arcade_hall: a purple box of noise with a giant pixel bug dancing on the roof */
city('arcade_hall',{w:6,h:4,doorX:2,size:[108,170],frames:4,fps:4,
  light:[{x:48,y:4,r:56,c:'#ff90f0'},{x:20,y:-16,r:34,c:'#70e0ff'},{x:80,y:-16,r:36,c:'#ffd070'},{x:48,y:-58,r:54,c:'#ff70d0',a:.95},{x:48,y:-140,r:46,c:'#80ffc0',a:.95}],
  art(p,o,s,f,L){const r=W(o.color||'#6c54b0'),t=W(o.trim||'#f060a8'),b=168,ink='#221840';
    // the dancer on its stand
    p.rect(40,26,3,26,'#5c5478');p.rect(65,26,3,26,'#5c5478');p.line(42,50,65,36,'#5c5478');p.line(65,50,42,36,'#5c5478');
    invader(p,37,8+(f&1?0:2),3,f>>1,L?E('#60f8a0'):'#48c880');
    mass(p,8,70,92,98,r,{d:22,rim:t,fl:W('#7c78a0')});acUnit(p,12,66,13);vent(p,90,64);
    // stepped neon stripes up the front
    p.rect(10,78,88,52,ink);
    // big screens
    for(const[x,q]of[[14,0],[72,1]]){p.rect(x,106,22,18,'#382c5c');p.rect(x+1,107,20,16,'#141030');if(q===0){p.ell(x+5,115,3,3,E('#ffe040'));if(f&1)p.poly([[x+5,115],[x+9,112],[x+9,118]],'#141030');for(let i=0;i<4;i++)p.rect(x+10+i*3-(f&1),115,1,1,E('#ffd0f0'));p.rect(x+2,109,18,1,E('#5070ff'));p.rect(x+2,121,18,1,E('#5070ff'));}
      else{for(let i=0;i<3;i++)for(let j=0;j<2;j++)p.rect(x+3+i*5+(f&1),109+j*4,3,2,E(['#ff6090','#60e0ff'][j]));p.rect(x+8+f,120,4,2,E('#80ff90'));p.rect(x+9+f,115-f,1,2,E('#ffffff'));}}
    p.rect(8,130,92,3,t[3]);p.rect(8,130,92,1,t[4]);p.rect(8,132,92,1,t[1]);
    // open front: rows of cabinets glowing in the dark
    wall(p,8,133,92,35,r);p.rect(12,137,84,29,ink);p.rect(12,137,84,4,'#382c5c');for(let i=0;i<14;i++)p.rect(13+i*6,138,2,2,E(['#ff70c0','#70e8ff','#ffe070'][(i+f)%3]));
    p.rect(12,157,84,9,'#4c3478');for(let i=0;i<84;i+=8)p.rect(12+i+(i>>3&1?0:0),157,4,9,'#5c4090');
    [['#d84868',0],['#3c78c8',1]].forEach(([c],i)=>cabinet(p,14+i*11,160,c,f,L,i));[['#48a868',2],['#e08838',3],['#9058c8',4]].forEach(([c],i)=>cabinet(p,60+i*11,160,c,f,L,i+2));
    // way in, with a chequered mat
    p.rect(37,141,22,25,'#2c1c50');p.rect(38,141,20,25,L?E('#8a5cd8'):'#6c4cb0');p.rect(38,141,20,8,L?E('#c898ff'):'#8c6cd0');for(let j=0;j<3;j++)for(let i=0;i<8;i++)p.rect(34+i*3.5,163+j*2,4,2,(i+j)&1?'#f8f0f8':ink);p.rect(35,137,2,29,t[2]);p.rect(59,137,2,29,t[2]);p.rect(35,137,1,29,t[4]);p.rect(59,137,1,29,t[4]);
    // claw machine on the pavement
    p.rect(80,140,18,27,'#e84878');p.rect(80,140,18,4,E('#ffe060'));p.rect(82,145,14,12,L?E('#c8f4ff'):'#b8ecf8');p.rect(86+f*2-(f===3?4:0),145,1,4,'#5c5478');p.rect(85+f*2-(f===3?4:0),149,3,2,'#8c84a8');for(const[x,c]of[[83,'#f8d050'],[87,'#58c078'],[91,'#d868c8'],[85,'#58a8e8'],[89,'#f07858']])p.ell(x+1,155-(x&1),1.6,1.6,c);p.rect(80,157,18,1,'#ffb0c8');p.rect(83,160,5,4,ink);p.rect(92,160,3,2,'#f8e060');p.rect(80,140,1,27,'#ff90b0');p.rect(97,140,1,27,'#a02858');
    finish(p,L);
    p.rect(12,80,84,23,'#38205c');bulbs(p,13,81,82,21,f,L);txt2(p,o.sign||'ARCADE',54,85,L?E('#ffffff'):'#ffffff',BOLD,.5,L?E('#ff40b0'):'#e84898');
    neon(p,'#40e0ff',L,q=>{q.path([[10,127],[40,127],[46,121],[62,121],[68,127],[97,127]],'#fff');});neon(p,'#ff50b8',L,q=>{q.path([[42,112],[48,106],[60,106],[66,112]],'#fff');q.path([[44,117],[49,112],[59,112],[64,117]],'#fff');});}});

/** train_station: red brick and cream bands, twin slate domes and a great arched window */
city('train_station',{w:9,h:4,doorX:4,size:[156,168],
  light:[{x:72,y:4,r:56},{x:20,y:-14,r:40},{x:124,y:-14,r:40},{x:72,y:-62,r:54,c:'#ffe0a0'},{x:18,y:-70,r:36,c:'#c8a070',a:.7},{x:126,y:-70,r:36,c:'#c8a070',a:.7}],
  art(p,o,s,f,L){const r=W(o.color||'#c0604c'),t=W(o.trim||'#f0e2c4'),sl=W('#6880a0'),b=166,cx=78;
    // glass train shed behind
    for(let i=0;i<100;i++){const u=(i-49.5)/50,h=Math.sqrt(1-u*u)*34;for(let j=0;j<h;j++){const k=(i%10===0)||(j%9===0);p.set(28+i,84-j,k?'#58708c':L?(L===2?'#3c4478':'#c890a8'):u<-.3?'#d0f0fc':u<.3?'#a0d8f4':'#70b0dc');}p.set(28+i,84-h,'#e0e8f0');}
    // wings
    mass(p,6,84,144,82,r,{d:14,rim:t,fl:W('#8c90a8'),tex:'brick'});
    for(const y of[104,122]){p.rect(6,y,144,3,t[2]);p.rect(6,y,144,1,t[4]);p.rect(6,y+2,144,1,t[1]);}
    for(const x of[34,107]){win(p,x,92,14,9,r,L,hash2(x,1),{fr:t,arch:false});win(p,x,109,14,10,r,L,hash2(x,2),{fr:t});}
    // corner pavilions with domes
    for(const x of[4,122]){mass(p,x,70,30,96,r,{d:0,rim:t,tex:'brick'});dome(p,x+15,68,16,24,sl,{ribs:3});p.rect(x-1,67,32,3,t[3]);p.rect(x-1,67,32,1,t[4]);p.rect(x+13,38,5,7,t[2]);p.rect(x+13,38,1,7,t[4]);p.poly([[x+12,38],[x+15.5,31],[x+19,38]],sl[2]);p.rect(x+15,26,1,6,'#e8c050');
      p.ell(x+15,56,4,4,t[2]);p.ell(x+15,56,2.6,2.6,L?E('#ffe498'):'#4878a8');for(const y of[88,104,122]){p.rect(x,y,30,3,t[2]);p.rect(x,y,30,1,t[4]);p.rect(x,y+2,30,1,t[1]);}for(const u of[5,17]){win(p,x+u,76,8,11,r,L,hash2(x,u),{fr:t,arch:true});win(p,x+u,92,8,10,r,L,hash2(x,u+1),{fr:t,noSill:true});win(p,x+u,109,8,11,r,L,hash2(x,u+2),{fr:t,noSill:true});}}
    // central hall
    mass(p,46,56,64,110,r,{d:0,rim:t,tex:'brick',lip:5});p.poly([[44,56],[112,56],[95,42],[61,42]],sl[2]);p.poly([[44,56],[60,56],[70,42],[61,42]],sl[3]);p.poly([[98,56],[112,56],[95,42],[88,42]],sl[1]);p.rect(61,41,34,2,sl[4]);for(let j=46;j<56;j+=4)p.rect(56-(j-46),j,46+(j-46)*2,1,sl[1]);
    p.ell(cx,102,27,30,t[1]);p.ell(cx,102,26,29,t[3]);p.ell(cx,102,23,26,r[0]);const g=L?[E('#f8b858'),E('#ffdc88'),E('#fff4cc')]:['#4080c0','#78bcec','#c8f0fc'];
    for(let y=78;y<=106;y++){const hw=Math.sqrt(Math.max(0,1-((102-Math.min(y,102))/25)**2))*22;for(let x=-hw;x<=hw;x++)p.set(cx+x,y,(x+y*.7+90)%34<8?g[2]:y>98?g[0]:g[1]);}
    for(const a of[-1.05,-.52,0,.52,1.05])p.line(cx,104,cx+Math.sin(a)*22,104-Math.cos(a)*25,t[3]);p.ring(cx,104,11,12,t[3]);p.rect(cx-24,102,48,5,t[2]);p.rect(cx-24,102,48,1,t[4]);clock(p,cx,103,8,L);
    p.rect(50,107,56,59,r[2]);wall(p,50,107,56,59,r,'brick');p.rect(46,122,64,3,t[2]);p.rect(46,122,64,1,t[4]);
    // street level
    const st=W('#b8b0b8');for(const[x,w]of[[6,44],[106,44]]){wall(p,x,140,w,26,st);p.rect(x,140,w,1,st[4]);}
    win(p,9,146,10,13,st,L,.13,{fr:t,on:L>0});win(p,23,146,10,13,st,L,.3,{fr:t});win(p,37,146,10,13,st,L,.13,{fr:t,on:L>0});win(p,109,146,10,13,st,L,.3,{fr:t,on:L>0});win(p,123,146,10,13,st,L,.7,{fr:t});win(p,137,146,10,13,st,L,.12,{fr:t,on:L>0});
    for(const u of[57,99]){p.rect(u-7,137,14,29,r[0]);p.rect(u-6,138,12,28,L?E('#ffdc90'):'#5890c0');p.rect(u-6,138,12,6,L?E('#fff4cc'):'#a0d8f4');p.rect(u,138,1,28,t[3]);p.rect(u-6,150,12,1,t[3]);}
    door(p,cx,b,L,{w:24,h:27,r:W('#486080')});
    // iron and glass canopy
    p.poly([[44,137],[112,137],[106,129],[50,129]],L?'#7c8cc0':'#a8dcf0');for(let i=0;i<=8;i++)p.line(50+i*7,129,44+i*8.5,137,'#48607c');p.rect(43,136,70,3,'#48607c');p.rect(43,136,70,1,'#90a8c4');for(let i=0;i<70;i+=4)p.rect(44+i,139,2,1,'#48607c');shade(p,46,140,64,3);
    finish(p,L);board(p,46,124,64,11,o.sign||'MUSHI CITY',o.signColor||'#304878','#ffffff',L,BOLD);p.ell(41,129,5,5,'#ffffff');p.ell(41,129,4,4,L?E('#e84858'):'#d84050');p.rect(39,128,5,2,'#ffffff');}});

// ══ 10. SWATCO ════════════════════════════════════════════════
const COLD=['#38445c','#8c9cb8','#d0dce8','#ecf4f8','#ffffff'],INKC='#243048',RED='#e03454';
/** The company mark: a fly, crossed out, in a perfect circle. Works from R=5 up to R=24. lit makes it shine. */
function swatLogo(p,cx,cy,R,lit,o={}){const e=c=>lit?E(c):c,ink=e(o.ink||INKC),red=e(o.red||RED),t=Math.max(1,R*.15);
  p.ell(cx,cy,R,R,red);p.ell(cx,cy,R-t,R-t,e(o.bg||'#f4fafc'));const k=R/19;
  if(R>=9){for(const d of[-1,1]){p.poly([[cx+d*2*k,cy-3*k],[cx+d*11*k,cy+3*k],[cx+d*11*k,cy+9*k],[cx+d*6*k,cy+10*k],[cx+d*1*k,cy+1*k]],e('#a8c0d4'));p.line(cx+d*2*k,cy-2*k,cx+d*9*k,cy+8*k,e('#e0ecf4'));p.line(cx+d*3*k,cy-4*k,cx+d*9*k,cy-9*k,ink);p.line(cx+d*4*k,cy-2*k,cx+d*12*k,cy-3*k,ink);p.line(cx+d*3*k,cy+1*k,cx+d*4*k,cy+13*k,ink);}
    p.ell(cx,cy+5*k,3.2*k,6*k,ink);p.ell(cx,cy-3*k,4*k,4*k,ink);p.ell(cx,cy-9*k,3.4*k,2.4*k,ink);p.ell(cx-3*k,cy-9*k,1.3*k,1.6*k,red);p.ell(cx+3*k,cy-9*k,1.3*k,1.6*k,red);}
  else{p.rect(cx-1,cy-R*.5,2,R,ink);for(const d of[-1,1])p.line(cx+d,cy-1,cx+d*R*.55,cy+R*.35,e('#8098b0'));p.rect(cx-1.5,cy-R*.55,3,2,ink);}
  const u=(R-t*.5)*.7071;p.line(cx-u,cy-u,cx+u,cy+u,red,Math.max(1,t*1.1));}
/** Black glass with identical cold windows in perfect rows. Nobody here chooses their own lamp. */
function coldGlass(p,x,y,w,h,L){const g=L===2?['#0c1428','#14203c','#1e3050']:L===1?['#3c3860','#6c5c88','#c890a0']:['#1c3450','#2c5474','#6ca4bc'];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)p.set(x+i,y+j,g[(i+j*.7)%50<7?2:(j%8<6)?1:0]);
  for(let j=2;j<h-5;j+=8)for(let i=3;i<w-4;i+=6)p.rect(x+i,y+j,4,4,L?E(L===2?'#c8f4ff':'#e8f4f0'):'#7cb0c8');}

/** swatco_tower: white fins, black glass, one eye. The searchlight sweeps the streets at dusk and night. */
city('swatco_tower',{w:9,h:5,doorX:4,size:[168,252],frames:4,fps:2,
  light:[{x:72,y:4,r:60,c:'#c8f0ff'},{x:16,y:-20,r:40,c:'#a0d8f0',a:.7},{x:128,y:-20,r:40,c:'#a0d8f0',a:.7},{x:72,y:-86,r:66,c:'#90c8e8',a:.7},{x:72,y:-160,r:52,c:'#d8f4ff',a:.95},{x:72,y:-232,r:26,c:'#ff6078',a:.8},
    {get x(){return 72+Math.sin(World.t*.008)*150;},get y(){return 66+Math.sin(World.t*.013)*26;},r:44,c:'#d8f6ff',a:1}],
  over(g,x,y,t){const L=cityLight(null);if(!L)return;y+=80;const px=x+72+Math.sin(t*.008)*150,py=y+66+Math.sin(t*.013)*26,sx=x+72,sy=y-226; // y was the top of the footprint
    g.save();g.globalCompositeOperation='lighter';for(const[w,a]of[[34,.09],[20,.1]]){g.globalAlpha=a*(L===1?.6:1);g.fillStyle='#c8f0ff';g.beginPath();g.moveTo(sx-2,sy);g.lineTo(px-w,py);g.lineTo(px+w,py);g.lineTo(sx+2,sy);g.fill();g.beginPath();g.ellipse(px,py,w,w*.42,0,0,7);g.fill();}g.restore();},
  art(p,o,s,f,L){const b=250,cx=84,r=COLD;
    // crown: twin blades and the lamp between them
    for(const d of[-1,1]){const x=cx+d*20-(d<0?5:0);p.poly([[x,40],[x,d<0?14:8],[x+5,d<0?8:14],[x+5,40]],r[d<0?3:1]);p.rect(d<0?x:x+4,14,1,26,r[d<0?4:0]);}
    p.rect(cx-9,30,18,10,r[1]);p.rect(cx-9,30,18,1,r[3]);p.ell(cx,24,7,6,INKC);p.ell(cx,24,5,4,L?E('#e8fcff'):'#90c8dc');p.rect(cx-1,2,2,16,r[1]);p.rect(cx-1,2,1,16,r[3]);
    // three tapering sections
    const sec=(x,y,w,h)=>{p.rect(x,y-7,w,8,r[2]);p.rect(x,y-7,w,1,r[4]);p.rect(x+3,y-4,w-6,5,r[1]);p.rect(x,y,w,h,r[2]);coldGlass(p,x+3,y+4,w-6,h-4,L);for(let i=0;i<=w;i+=12){p.rect(x+Math.min(i,w-2),y,2,h,r[i<w/2?3:2]);p.rect(x+Math.min(i,w-2),y,1,h,r[4]);}p.rect(x-1,y,w+2,3,r[3]);p.rect(x-1,y,w+2,1,r[4]);p.rect(x-1,y+2,w+2,1,r[1]);p.rect(x+w-1,y,2,h,r[1]);shade(p,x+2,y+3,w-4,2);};
    sec(56,44,56,28);sec(46,68,76,66);sec(34,130,100,70);
    // the spine: a white blade with a slit of light
    p.poly([[cx-15,40],[cx+15,40],[cx+20,202],[cx-20,202]],r[3]);p.poly([[cx+6,40],[cx+15,40],[cx+20,202],[cx+8,202]],r[2]);p.line(cx-15,40,cx-20,202,r[4]);p.line(cx+15,40,cx+20,202,r[0]);
    for(let y=58;y<200;y+=18)p.rect(cx-18,y,37,1,r[1]);p.rect(cx-2,116,5,82,INKC);p.rect(cx-1,117,3,80,L?E('#58f0e8'):'#58b8c0');if(L){const y=117+((f*20)%80);p.rect(cx-1,y,3,12,E('#e8ffff'));}
    p.ell(cx,84,26,26,r[0]);p.ell(cx,84,25,25,r[2]);p.ell(cx-1,83,24,24,r[4]);swatLogo(p,cx,84,22,L>0);
    // podium
    p.rect(12,192,144,8,r[2]);p.rect(12,192,144,1,r[4]);p.rect(15,195,138,5,r[1]);p.poly([[cx-20,190],[cx+20,190],[cx+22,200],[cx-22,200]],r[3]);p.rect(12,200,144,50,r[3]);p.rect(152,200,4,50,r[1]);p.rect(12,200,2,50,r[4]);p.rect(11,200,146,2,r[4]);p.rect(11,202,146,1,r[1]);
    for(const x of[18,114]){p.rect(x,216,36,26,INKC);coldGlass(p,x+1,217,34,24,L);for(let i=12;i<36;i+=12)p.rect(x+i,216,1,26,r[2]);}
    p.rect(12,246,144,4,r[1]);p.rect(12,246,144,1,r[0]);p.rect(18,206,132,7,r[2]);
    // name band and doors
    p.rect(cx-41,203,82,19,INKC);p.rect(cx-41,203,82,1,'#60708c');p.rect(cx-24,222,48,28,r[1]);p.rect(cx-22,222,44,28,INKC);p.rect(cx-22,222,44,2,L?E('#58f0e8'):'#58b8c0');door(p,cx,b-1,L,{w:26,h:23,r:COLD});if(L){p.rect(cx-12,227,10,19,E('#d8f8ff'));p.rect(cx+2,227,10,19,E('#d8f8ff'));p.rect(cx-12,240,10,6,E('#98d8e8'));p.rect(cx+2,240,10,6,E('#98d8e8'));}
    // clipped cubes of hedge: even the plants obey
    for(const x of[20,43,115,138]){crate(p,x,232,11,3,9,ramp('#3c7c64'));crate(p,x+1,243,9,1,5,r);}
    finish(p,L,{k:.3});txt2(p,'SWATCO',cx,206,L?E('#ffffff'):'#ffffff');
    p.rect(cx-1,1,2,2,(f&1)||!L?E('#ff4058'):'#803048');if(L){for(const d of[-1,1])p.rect(cx+d*20-(d<0?5:0)+(d<0?4:0),8,1,2,E(f&1?'#ff4058':'#ff98a8'));}}});

/** Mirror the whole picture left to right (vehicles are drawn facing left) */
function flip(p){for(let y=0;y<p.h;y++){const a=p.d.subarray(y*p.w,(y+1)*p.w);a.reverse();}}
function wheel(p,x,y,R=5){p.ell(x,y,R,R,'#2c2840');p.ell(x,y,R-2,R-2,'#a8acc4');p.ell(x,y,R-3.4,R-3.4,'#5c5c78');p.set(x-1,y-2,'#f0f4ff');}
const carGlass=L=>L===2?['#283060','#48548c','#8894c8']:['#4c88b8','#90ccec','#e0f8ff'];
/** Head- and tail-lights at night, following o.dir */
const beams=(w,y=-10)=>o=>{const d=o.dir==='right'?1:0;return[{x:d?w+14:-14,y:y+4,r:34,c:'#fff0c0'},{x:d?w-2:2,y,r:20,c:'#fff0c0'},{x:d?2:w-2,y,r:16,c:'#ff5060',a:.8}];};
/** Small rounded car, facing left. r = paint */
function car(p,r,L,b,o={}){const g=carGlass(L),x=o.x||1;p.at(x,b-31);
  p.poly([[13,15],[18,4],[36,4],[44,15]],r[2]);p.rect(18,3,18,3,r[3]);p.rect(18,3,18,1,r[4]);                    // cabin, roof
  p.poly([[15,14],[19,6],[26,6],[26,14]],g[1]);p.poly([[29,14],[29,6],[35,6],[41,14]],g[1]);p.line(19,7,16,13,g[2]);p.line(21,7,18,13,g[2]);p.rect(29,12,12,2,g[0]);p.rect(15,12,11,2,g[0]);p.ell(23,11,1.6,2,o.driver||'#5a4060');
  p.poly([[1,17],[4,14],[46,14],[48,18],[48,27],[1,27]],r[2]);p.rect(4,14,42,2,r[4]);p.rect(2,16,45,1,r[3]);p.rect(1,23,47,4,r[1]);p.rect(1,22,47,1,r[3]);p.rect(27,15,1,10,r[1]);p.rect(29,18,3,1,r[4]);p.rect(0,24,49,2,'#c8ccdc');p.rect(0,26,49,2,'#4c4860');
  p.rect(1,17,3,4,L?E('#fff4b0'):'#fff4c8');p.rect(46,17,3,4,L?E('#ff5058'):'#d83848');p.ell(11,26,6.4,6.4,r[0]);p.ell(38,26,6.4,6.4,r[0]);p.at(0,0);wheel(p,x+11,b-5);wheel(p,x+38,b-5);}
const PAINT=['#e85858','#48a0d8','#f0b840','#68b878','#f0f0f0','#a878c8','#f08850','#486088'];
/** car: color, dir:'left'|'right' */
city('car',{w:3,h:2,size:[52,36],variants:8,glow:beams(48),art(p,o,s,f,L){car(p,ramp(o.color||PAINT[s%8]),L,34);if(o.dir==='right')flip(p);finish(p,L,{soft:true});}});
/** taxi: chequered, with a roof light. NAV drives one of these, somewhere */
city('taxi',{w:3,h:2,size:[52,42],glow:o=>beams(48)(o).concat({x:24,y:-34,r:20,c:'#fff0a0'}),art(p,o,s,f,L){const b=40;p.rect(17,3,21,8,'#403850');car(p,ramp(o.color||'#f8c030'),L,b,{driver:'#58b088'});
  for(let i=0;i<46;i++)for(let j=0;j<4;j++)if((i>>1)+(j>>1)&1)p.set(3+i,b-13+j,'#38304c');else p.set(3+i,b-13+j,'#fff4e0');p.ell(12,b-5,6,6,ramp('#f8c030')[0]);p.ell(39,b-5,6,6,ramp('#f8c030')[0]);wheel(p,12,b-5);wheel(p,39,b-5);if(o.dir==='right')flip(p);finish(p,L,{soft:true});
  const x=o.dir==='right'?14:17;p.rect(x+1,4,19,7,L?E('#fff0a8'):'#fff4d8');txt(p,'TAXI',x+10.5,5,'#a03850');}});
/** swatco_van: spotless, with a bug detector on the roof */
city('swatco_van',{w:3,h:2,size:[56,48],glow:beams(48),frames:4,fps:3,art(p,o,s,f,L){const b=46,r=COLD,g=carGlass(L);
  p.poly([[3,28],[10,15],[52,15],[52,40],[1,40],[1,31]],r[3]);p.rect(11,14,41,3,r[4]);p.rect(49,17,3,23,r[1]);p.rect(1,36,51,5,r[2]);p.rect(1,33,51,2,RED);p.rect(1,35,51,1,'#902848');
  p.poly([[5,27],[11,18],[18,18],[18,27]],g[1]);p.line(11,19,7,26,g[2]);p.line(13,19,9,26,g[2]);p.ell(14,24,1.8,2.4,'#5a4060');p.rect(12,20,5,2,'#e8eef4');p.rect(20,17,1,22,r[1]);p.rect(22,28,3,1,r[1]);
  p.rect(0,38,53,3,'#8894ac');p.rect(0,41,53,1,'#4c4860');p.rect(1,29,3,4,L?E('#fff4b0'):'#fff4c8');p.rect(51,28,2,5,L?E('#ff5058'):'#d83848');p.ell(12,40,6.4,6.4,r[0]);p.ell(41,40,6.4,6.4,r[0]);wheel(p,12,41);wheel(p,41,41);
  p.rect(28,9,12,5,'#5c6880');p.rect(28,9,12,1,'#a8b4c8');p.rect(33,5,2,4,'#5c6880');const w=[5,3,1,3][f];p.ell(34,4,w,3,r[2]);p.ell(34,4,Math.max(.5,w-1),2,INKC); // detector dish turns
  if(o.dir==='right')flip(p);finish(p,L,{soft:true});swatLogo(p,o.dir==='right'?20:35,24,8);p.rect(o.dir==='right'?18:36,10,2,2,E(f&1?'#ff5060':'#802840'));}});

/** The billboard text, with a sound wave that slowly flattens */
function quietAd(p,x,y,w,h,f,n,L){const e=c=>L?E(c):c;p.rect(x,y,w,h,e('#f0f8fc'));for(let j=0;j<h;j++)p.rect(x+w-14-j*.5,y+j,8,1,e('#ffffff'));p.rect(x,y+h-12,w,12,e('#dcecf4'));
  swatLogo(p,x+15,y+15,11,L>0);txt(p,'A QUIETER',x+w-3,y+5,e('#28344c'),BOLD,1);txt(p,'TOMORROW',x+w-3,y+15,e('#28344c'),BOLD,1);
  const amp=[4,4,3.4,2.4,1.4,.6,0,0][f%8];for(let i=0;i<w-8;i++){const v=Math.sin(i*.55+f*2)*amp*Math.sin(i/(w-8)*Math.PI)*(.6+.4*Math.sin(i*.17));p.rect(x+4+i,y+h-6-v,1,1,e(amp?'#38a8b8':RED));}}
/** billboard_swatco: "A QUIETER TOMORROW" on two posts, with floodlights */
city('billboard_swatco',{w:4,h:1,size:[92,104],frames:8,fps:3,light:[{x:32,y:-76,r:50,c:'#e0f8ff',a:1},{x:4,y:-66,r:34,c:'#e0f8ff'},{x:60,y:-66,r:34,c:'#e0f8ff'}],art(p,o,s,f,L){billboardFrame(p,L,(x,y,w,h)=>quietAd(p,x,y,w,h,f,8,L),COLD);}});
/** billboard_big: art: moth noodle star beetle hum soda honey */
city('billboard_big',{w:4,h:1,size:[92,104],variants:7,frames:4,fps:4,light:[{x:32,y:-76,r:50,c:'#fff0d8',a:1},{x:4,y:-66,r:34},{x:60,y:-66,r:34}],art(p,o,s,f,L){billboardFrame(p,L,(x,y,w,h)=>poster(p,x-3,y-3,w+6,h+6,o.art||['moth','noodle','star','beetle','hum','soda','honey'][s%7],L,s,f),ramp('#8c84a4'));}});
function billboardFrame(p,L,fn,r){for(const x of[18,68]){cyl(p,x,52,6,50,ramp('#7c7898'));p.rect(x-2,99,10,4,'#5c5474');p.rect(x-2,99,10,1,'#a8a0bc');}p.line(23,76,68,56,'#5c5474');p.line(68,76,23,56,'#5c5474');
  shade(p,18,54,6,4);shade(p,68,54,6,4);box(p,2,4,88,50,r);p.rect(4,52,84,4,r[1]);for(let i=6;i<86;i+=6)p.rect(i,53,3,1,r[0]);fn(5,7,82,43);
  finish(p,L);for(const x of[14,46,78]){p.rect(x,52,1,6,'#4c4864');p.rect(x-3,56,7,3,'#4c4864');p.rect(x-2,55,5,1,L?E('#fffbe0'):'#c8c4d8');}}

// ══ 11. ON THE PAVEMENT ═══════════════════════════════════════
const SOFT={soft:true};
/** neon_sign: icon beetle noodle heart moth arrow cup star · color · wall:true hangs it on a bracket instead of a post */
const NEONC={beetle:'#50ff90',noodle:'#ffa030',heart:'#ff4888',moth:'#b878ff',arrow:'#40e0ff',cup:'#ffd050',star:'#fff060'};
city('neon_sign',{w:1,h:1,size:o=>o&&o.wall?[34,64]:[34,56],frames:8,fps:6,
  glow:o=>[{x:8,y:o.wall?-46:-38,r:46,c:o.color||NEONC[o.icon||'beetle'],a:1},{x:8,y:4,r:28,c:o.color||NEONC[o.icon||'beetle'],a:.6}],
  art(p,o,s,f,L){const ic=o.icon||'beetle',c=o.color||NEONC[ic],y0=2;if(o.wall){p.rect(2,y0+6,30,2,'#5c5478');p.rect(6,y0+4,2,6,'#5c5478');p.rect(26,y0+4,2,6,'#5c5478');}else{cyl(p,15,y0+26,4,26,ramp('#605880'));crate(p,11,50,12,2,3,ramp('#605880'));}
    box(p,2,y0,30,30,ramp(mixHex(c,'#281c48',.8)));p.rect(4,y0+2,26,26,L?'#1c1638':'#30284c');finish(p,L,SOFT);const buzz=f===5||(f===3&&s%2);
    neon(p,c,L,q=>{q.path([[6,y0+2],[27,y0+2],[29,y0+4],[29,y0+25],[27,y0+27],[6,y0+27],[4,y0+25],[4,y0+4],[6,y0+2]],'#fff');});neon(p,ic==='arrow'?'#ff60c0':mixHex(c,'#ffffff',.2),L,q=>{ICON[ic](q,17,y0+15+(ic==='arrow'&&f&2?1:0));},{off:buzz&&L>0});}});
/** street_lamp_city: twin globes on an iron post */
city('street_lamp_city',{w:1,h:1,size:[30,60],light:[{x:-1,y:-46,r:30,c:'#ffe8b0'},{x:17,y:-46,r:30,c:'#ffe8b0'},{x:8,y:0,r:50,c:'#ffd898',a:.85}],art(p,o,s,f,L){const r=ramp(o.color||'#3c5870');cyl(p,13,16,4,38,r);p.rect(12,30,6,2,r[3]);p.rect(12,32,6,1,r[1]);crate(p,10,52,10,2,5,r);p.rect(11,49,8,3,r[2]);p.rect(11,49,8,1,r[4]);
  p.curve(15,20,6,20,6,13,r[2],2);p.curve(15,20,24,20,24,13,r[2],2);p.rect(14,8,2,9,r[3]);p.ell(14.5,7,2,2,r[3]);for(const x of[6,24]){p.rect(x-2,12,5,2,r[1]);if(L){p.ell(x,7,4.4,4.6,E('#ffe498'));p.ell(x-1,6,2.4,2.6,E('#fffbe8'));}else p.ball(x,7,4.4,4.6,'#e8ecf4',{spec:true});p.rect(x-1,1,3,1,r[2]);}finish(p,L,SOFT);}});
/** traffic_light: slow green, amber, red */
city('traffic_light',{w:1,h:1,size:[20,54],frames:8,fps:1,light:{x:8,y:-40,r:22,c:'#c0ffc0',a:.6},art(p,o,s,f,L){const r=ramp('#4c5470'),on=f<4?2:f===4?1:0;cyl(p,8,28,4,23,r);crate(p,5,48,10,2,3,r);box(p,4,2,12,27,ramp('#38405c'));p.rect(3,1,14,1,r[4]);
  ['#ff5048','#ffc838','#50f078'].forEach((c,i)=>{const y=7+i*8;p.ell(10,y,3,3,'#1c2038');p.ell(10,y,2.4,2.4,i===on?E(c):mixHex(c,'#1c2038',.72));if(i===on)p.set(9,y-1,E('#ffffff'));p.rect(6,y-4,8,1,'#1c2038');});box(p,5,33,10,8,ramp('#e8b840'));p.rect(8,35,4,4,'#fff4d8');p.rect(9,36,2,2,'#d84848');finish(p,L,SOFT);}});
city('hydrant',{w:1,h:1,size:[18,20],art(p,o,s,f,L){const r=ramp(o.color||'#e05048');p.rect(3,16,12,3,r[1]);p.rect(3,16,12,1,r[3]);cyl(p,5,7,8,9,r);p.ball(8.5,6,4,3.6,r);p.rect(4,7,10,2,r[3]);p.rect(4,8,10,1,r[1]);p.rect(8,1,2,2,r[3]);p.rect(2,10,3,4,r[3]);p.rect(13,10,3,4,r[1]);p.ell(8.5,12,2,2,'#f0d060');p.set(8,11,'#fff8d0');finish(p,L,SOFT);}});
/** bin: lid and a stripe; variant 1 overflows a little */
city('bin',{w:1,h:1,size:[18,24],variants:2,art(p,o,s,f,L){const r=ramp(o.color||'#4c8c78');if(s%2){p.rect(6,2,4,5,'#f0e8d0');p.rect(6,3,4,1,'#d84848');p.ball(12,5,3,2.6,'#c8b088');}cyl(p,3,8,12,14,r);for(let i=0;i<12;i+=3)p.rect(3+i,11,1,9,r[1]);p.rect(2,7,14,3,r[3]);p.rect(2,7,14,1,r[4]);p.rect(2,9,14,1,r[0]);if(!(s%2)){p.ell(8.5,6,6,2.6,r[2]);p.ell(7.5,5.4,4,1.4,r[4]);p.rect(6,5,5,1,r[0]);}p.rect(3,14,12,3,'#f0ece0');p.ell(8.5,15,1,1,r[2]);p.rect(3,21,12,1,r[0]);finish(p,L,SOFT);}});
/** bench_city: slats on cast-iron arms */
city('bench_city',{w:2,h:1,size:[34,22],art(p,o,s,f,L){const r=ramp(o.color||'#b87444'),m=ramp('#4c5470');for(const x of[4,27]){p.rect(x,4,2,16,m[2]);p.rect(x+1,4,1,16,m[1]);p.rect(x-1,19,5,2,m[1]);}for(let j=0;j<3;j++){p.rect(2,3+j*3,30,2,r[3]);p.rect(2,3+j*3,30,1,r[4]);p.rect(2,5+j*3,30,1,r[1]);}p.rect(1,12,32,3,r[3]);p.rect(1,12,32,1,r[4]);p.rect(1,15,32,2,r[2]);p.rect(1,17,32,1,r[0]);p.rect(1,8,2,5,m[3]);p.rect(31,8,2,5,m[2]);finish(p,L,SOFT);}});
/** planter_city: stone trough with flowers, variants change the planting */
city('planter_city',{w:2,h:1,size:[38,31],variants:3,art(p,o,s,f,L){const c=ramp(['#f060a0','#f8b828','#a070f0'][s%3]);
  OBJ.tree.crown(p,[['M',8,14,1],['M',30,14,0],['M',19,15,1],['M',8,10,2],['M',30,10,1],['L',19,9,3]],'#4aa850');
  for(const[x,y]of[[6,9],[12,13],[14,6],[21,4],[20,12],[26,8],[31,7],[30,13],[7,15]]){p.rect(x-1,y,3,1,c[3]);p.rect(x,y-1,1,3,c[3]);p.set(x+1,y+1,c[1]);p.set(x-1,y-1,c[4]);p.set(x,y,'#fff0a0');}
  crate(p,2,17,34,3,10,W('#c0b8c0'));p.rect(5,21,28,1,W('#c0b8c0')[3]);p.rect(5,25,28,1,W('#c0b8c0')[1]);finish(p,L,SOFT);}});
/** tree_city: pavement tree in an iron grate. blossom:true for pink */
city('tree_city',{w:1,h:1,size:[40,60],variants:3,art(p,o,s,f,L){const hex=o.color||(o.blossom?'#f898bc':['#4fae52','#40a068','#6cb448'][s%3]);
  p.rect(11,51,18,7,'#5c5870');p.rect(12,52,16,5,'#7c5c48');for(let i=0;i<16;i+=3)p.rect(12+i,52,1,5,'#5c5870');
  p.limb([[20,54],[19,44],[20,30]],2.8,2,'#94644c');p.limb([[20,42],[27,34]],1.4,1,'#94644c');p.limb([[19,41],[12,33]],1.4,1,'#94644c');
  OBJ.tree.crown(p,OBJ.tree.crowns.round[[0,3,1][s%3]].map(([z,x,y,q])=>[z,x+1,y+2,q]),hex);
  if(o.blossom){p.clip();for(const[x,y]of[[11,14],[21,8],[27,18],[14,24],[24,28],[31,25],[8,26],[19,18]]){p.set(x,y,'#ffffff');p.set(x+1,y,'#fff0f6');p.set(x,y+1,'#ffe0ec');}p.unclip();for(const[x,y]of[[9,57],[31,55],[25,58]])p.rect(x,y,2,1,'#ffc4d8');}
  finish(p,L,SOFT);}});
/** bus_stop: glass shelter with a timetable and a round sign */
city('bus_stop',{w:3,h:1,size:[56,50],light:[{x:20,y:-28,r:36,c:'#e8f4ff'},{x:22,y:0,r:34,c:'#e8f4ff',a:.7}],art(p,o,s,f,L){const r=ramp('#48688c'),y=ramp('#f0b838');
  p.rect(6,14,38,28,L?E('#b8dcec'):'#b8e0f0');for(let j=0;j<28;j++){p.rect(18-j*.5,14+j,5,1,L?E('#e0f4fc'):'#e8f8fc');p.rect(38-j*.5,14+j,2,1,L?E('#e0f4fc'):'#e8f8fc');}for(const x of[5,24,43])p.rect(x,12,2,34,r[2]),p.rect(x,12,1,34,r[4]);p.rect(6,41,38,1,r[2]);
  p.rect(9,33,28,3,ramp('#c07848')[3]);p.rect(9,33,28,1,ramp('#c07848')[4]);p.rect(9,36,28,1,ramp('#c07848')[0]);for(const x of[11,33])p.rect(x,37,2,8,r[1]);
  box(p,27,16,13,15,ramp('#f4f0e8'));p.rect(29,18,9,2,'#e05050');for(let i=0;i<4;i++)p.rect(29,21+i*2,9-(i%2)*3,1,'#8890a8');
  p.rect(2,7,46,3,r[3]);p.rect(2,7,46,1,r[4]);p.rect(1,10,48,3,r[2]);p.rect(1,12,48,1,r[1]);if(L)p.rect(8,13,34,1,E('#ffffff'));
  p.rect(51,12,2,35,r[2]);p.rect(51,12,1,35,r[4]);p.ell(51,8,4.6,4.6,y[2]);p.ell(51,8,3.4,3.4,'#fff8e0');p.rect(49,6,5,4,'#d84848');p.rect(50,7,3,1,'#c8ecfc');p.rect(3,46,42,2,'#8c88a0');finish(p,L,SOFT);}});
/** phone_booth: red, glazed, always slightly mysterious */
city('phone_booth',{w:1,h:1,size:[22,44],light:{x:8,y:-22,r:30,c:'#fff0c0'},art(p,o,s,f,L){const r=ramp(o.color||'#d84848');p.rect(2,8,18,34,r[2]);p.rect(2,8,2,34,r[3]);p.rect(18,8,2,34,r[1]);p.rect(3,3,16,5,r[3]);p.rect(3,3,16,1,r[4]);p.rect(1,8,20,2,r[3]);p.rect(1,10,20,1,r[0]);p.rect(5,5,12,3,L?E('#fff4c8'):'#fff4e0');p.rect(5,13,12,23,L?E('#ffe8a8'):'#a8dcf0');if(!L)for(let j=0;j<22;j++)p.rect(12-j*.4,13+j,3,1,'#e0f6fc');
  p.rect(8,18,6,8,'#38405c');p.rect(9,19,4,2,'#98a8c0');p.rect(7,18,1,6,'#181c30');for(const y of[20,28])p.rect(5,y,12,1,r[2]);p.rect(10,13,1,23,r[2]);p.rect(5,36,12,4,r[1]);p.rect(1,40,20,3,r[1]);p.rect(1,40,20,1,r[3]);finish(p,L,SOFT);}});
/** vending: drinks in rows and a shimmer */
city('vending',{w:1,h:1,size:[22,40],variants:3,frames:4,fps:3,light:[{x:8,y:-22,r:34,c:'#c8f0ff'},{x:8,y:2,r:24,c:'#c8f0ff',a:.7}],art(p,o,s,f,L){const r=ramp(o.color||['#e05058','#4090d0','#58b078'][s%3]);crate(p,1,1,20,3,35,r);p.rect(3,6,12,18,L?E('#d8f6ff'):'#d0eefa');const C=['#e85858','#f8c038','#58b8e8','#68c870','#f088c0','#f08840'];for(let j=0;j<3;j++){for(let i=0;i<4;i++){const c=C[(i*2+j+s)%6];p.rect(3+i*3,8+j*6,2,4,c);p.set(3+i*3,8+j*6,'#ffffff');}p.rect(3,12+j*6,12,1,r[1]);}
  if(f<3)for(let j=0;j<18;j++)p.set(4+f*4+(17-j)*.3,6+j,L?E('#ffffff'):'#ffffff');p.rect(16,7,4,6,'#30384c');p.rect(17,8,2,2,E(f&1?'#80ffb0':'#40c080'));p.rect(17,15,2,1,'#30384c');p.rect(17,17,2,3,'#e8e0f0');p.rect(4,28,12,5,'#30284c');p.rect(4,28,12,1,r[0]);p.rect(1,3,20,2,r[4]);p.rect(2,36,3,2,'#30284c');p.rect(17,36,3,2,'#30284c');finish(p,L,SOFT);}});
/** manhole: flat iron lid. open:true shows the ladder down, lid beside it */
city('manhole',{w:1,h:1,flat:true,solid:false,size:o=>o&&o.open?[34,18]:[16,16],art(p,o,s,f,L){const r=ramp('#7c7c98');const lid=(x,y)=>{p.ell(x,y+1,7,5,r[0]);p.ell(x,y,7,5,r[2]);p.ell(x,y,5.6,3.8,r[1]);p.ell(x,y,4.8,3,r[2]);for(const[a,b]of[[-3,0],[0,-2],[3,0],[0,2],[0,0]])p.rect(x+a-1,y+b,2,1,r[4]);};
  if(!o.open){lid(7.5,8);return;}p.ell(17,10,8,6,r[3]);p.ell(17,10,7,5,'#141024');p.ell(17,12,6,3,'#241c3c');for(const x of[14,19])p.rect(x,7,1,8,'#a8a0c0');for(const y of[9,12])p.rect(14,y,6,1,'#a8a0c0');if(L)p.ell(17,14,3,1,E('#386878'));lid(28,12);p.ell(28,12,1,1,'#141024');}});
/** newsstand: papers, magazines, a striped roof */
city('newsstand',{w:2,h:1,size:[42,44],light:{x:16,y:-20,r:36},art(p,o,s,f,L){const r=W(o.color||'#4c8870');p.rect(4,14,34,28,r[1]);p.rect(6,16,30,12,L?E('#ffe4a0'):'#5c4860');p.ell(21,22,3.4,3.4,'#f0c098');p.rect(17,17,8,3,'#8c6850');p.rect(16,25,10,3,'#5878b0');const C=['#e85868','#48a8d8','#f8c840','#68b870','#b078d0','#f0f0f0'];
  for(const x of[7,30])for(let j=0;j<2;j++){p.rect(x,17+j*6,5,5,C[(x+j*3)%6]);p.rect(x+1,18+j*6,3,1,'#fff8e8');}crate(p,3,28,36,3,11,r);for(let i=0;i<6;i++){p.rect(5+i*5.5,26,5,4,C[i]);p.rect(6+i*5.5,27,3,1,'#fff8e8');}for(let i=0;i<4;i++){p.rect(6+i*8,33,6,5,'#f4ecdc');p.rect(7+i*8,34,4,1,'#38304c');p.rect(7+i*8,36,4,1,'#a8a0b0');}
  awning(p,1,6,40,9,o.awning||'#e08040','#fff4e0',5);p.rect(1,4,40,2,r[4]);p.rect(3,41,36,2,r[0]);finish(p,L,SOFT);board(p,8,1,26,8,'NEWS','#fff4d8','#c03848',L);}});
/** scooter: mint, with a delivery box */
city('scooter',{w:2,h:1,size:[34,30],variants:4,glow:o=>[{x:o.dir==='right'?32:0,y:-14,r:22,c:'#fff0c0',a:.7}],art(p,o,s,f,L){const r=ramp(o.color||['#68c8b0','#f07868','#f8c848','#90a0e0'][s%4]);wheel(p,8,24,4.6);wheel(p,26,24,4.6);p.poly([[6,20],[10,9],[13,9],[12,21],[20,21],[22,15],[30,15],[32,22],[24,22],[21,25],[10,25]],r[2]);p.line(7,19,11,9,r[4],2);p.rect(22,15,9,2,r[3]);p.poly([[17,12],[29,11],[29,14],[18,14]],'#5c4058');p.rect(17,12,12,1,'#8c6880');p.line(10,9,8,5,'#605c7c',2);p.line(8,5,13,4,'#605c7c');p.ell(6.5,10,2,2,L?E('#fff4b0'):'#fff8d8');crate(p,22,2,11,2,7,ramp('#e8e0d0'));p.rect(25,6,5,2,'#d84848');p.ell(8,24,1,1,'#f0f4ff');p.curve(3,20,8,16,13,21,r[1],2);if(o.dir==='right')flip(p);finish(p,L,SOFT);}});
/** truck_felix: a pickup held together by optimism, with a glowing bit of spaceship in the bed */
city('truck_felix',{w:4,h:2,size:[70,54],frames:4,fps:4,glow:o=>beams(64)(o).concat({x:o.dir==='right'?18:46,y:-32,r:44,c:'#60ffe0',a:.9}),art(p,o,s,f,L){const b=52,r=ramp(o.color||'#58a0a8'),g=carGlass(L),rust='#b8643c';
  // ship part: a drive core in a cradle, strapped down
  const al=ramp('#8c98c0');p.ball(48,18,14,11,al,{dither:.4});p.ell(48,18,8.4,7,'#283058');p.ell(48,18,6.6,5.6,E(['#40e8c8','#60ffe0','#a0fff0','#60ffe0'][f]));p.ell(46,16,2.4,2,E('#ffffff'));for(const a of[-1,1]){p.poly([[48+a*12,13],[48+a*19,6],[48+a*17,16]],al[a<0?3:1]);}p.rect(47,5,3,4,al[3]);p.curve(36,30,48,2,60,30,'#e8b848');p.rect(36,16,2,2,'#e8485c');
  // cab
  p.poly([[13,26],[17,12],[31,12],[31,28]],r[2]);p.rect(17,11,15,3,r[3]);p.rect(17,11,15,1,r[4]);p.poly([[15,25],[19,15],[23,15],[23,25]],g[1]);p.rect(25,15,5,10,g[1]);p.line(19,16,17,23,g[2]);p.ell(27,21,2,2.4,'#6c4438');p.rect(25,17,4,2,'#38283c');
  // body and bed
  p.poly([[2,29],[5,26],[32,26],[32,40],[2,40]],r[2]);p.rect(5,26,27,2,r[4]);p.rect(32,28,36,12,r[2]);p.rect(32,27,36,2,r[4]);p.rect(66,27,2,13,r[1]);for(let i=36;i<64;i+=6)p.rect(i,30,1,7,r[1]);p.rect(2,37,66,4,r[1]);p.rect(24,28,1,11,r[1]);p.rect(27,30,3,1,r[4]);
  p.poly([[6,30],[12,29],[14,34],[8,36]],rust);p.rect(50,32,10,5,'#e8c878');p.rect(50,32,10,1,'#fff0c0');p.set(51,33,rust);p.set(58,33,rust);p.rect(38,34,5,4,rust);
  p.rect(0,40,69,2,'#c8ccdc');p.rect(0,42,69,1,'#4c4860');p.ell(5,32,2.6,2.6,L?E('#fff4b0'):'#fff4c8');p.rect(66,31,3,4,L?E('#ff5058'):'#d83848');p.ell(15,42,7.4,7,r[0]);p.ell(54,42,7.4,7,r[0]);wheel(p,15,44,6);wheel(p,54,44,6);if(o.dir==='right')flip(p);finish(p,L,SOFT);}});

/** statue_beetle: the plaza fountain, a bronze Hercules beetle rearing on a plinth */
city('statue_beetle',{w:3,h:3,size:[64,98],frames:4,fps:6,light:[{x:24,y:-14,r:50,c:'#a0e8ff'},{x:24,y:-58,r:40,c:'#ffe8b0',a:.8}],art(p,o,s,f,L){const st=W('#c8c0c8'),br=ramp(o.color||'#c88c3c'),wa=ramp('#58b0e8'),cx=32;
  // basin
  p.ell(cx,79,30,16,st[1]);p.rect(cx-30,72,61,8,st[2]);p.rect(cx-30,72,3,8,st[3]);p.rect(cx+27,72,4,8,st[1]);p.ell(cx,72,30,15.5,st[4]);p.ell(cx,73,30,15,st[3]);p.ell(cx,73,26.5,12.5,wa[0]);p.ell(cx,75,26.5,11.5,wa[2]);
  for(let i=0;i<9;i++){const x=12+((i*13+f*2)%40),y=68+(i*7)%16;if(((x-cx)/24)**2+((y-75)/9)**2<1)p.rect(x,y,4,1,wa[4]);}p.ring(cx,76,14+f*2,6+f,wa[3]);
  for(let x=-27;x<=27;x+=9){const y=79+Math.sqrt(Math.max(0,1-(x/30)**2))*9;p.rect(cx+x,y-1,1,7,st[1]);p.rect(cx+x+1,y-1,1,7,st[4]);}
  // plinth
  p.ell(cx,76,13,5,st[1]);cyl(p,cx-11,58,22,17,st);p.ell(cx,58,13,5,st[1]);p.ell(cx,57,13,5,st[4]);p.rect(cx-6,64,12,6,br[2]);p.rect(cx-6,64,12,1,br[4]);p.rect(cx-4,67,8,1,br[0]);
  // beetle, facing left, rearing
  for(const q of[[[34,46],[27,50],[25,57]],[[40,48],[38,53],[36,57]],[[45,46],[49,51],[47,57]]])p.limb(q,1.8,1,br);
  p.ball(41,38,14,11,br,{rot:-.42,dither:.4,spec:'#fff4c0'});p.curve(31,35,42,30,54,32,br[0]);for(const a of[[38,40],[45,38],[44,43]])p.ell(a[0],a[1],1,1,br[1]);
  p.ball(26,32,8,8,br,{dither:.4,spec:'#fff4c0'});p.ball(19,32,4.4,4,br);p.limb([[25,27],[20,17],[10,10],[3,11]],3.2,1,br);p.limb([[12,11],[11,14]],1.2,.7,br);p.limb([[17,33],[9,31],[6,23]],2.4,.8,br);p.set(18,31,'#38283c');p.set(17,30,'#fff8d8');
  p.limb([[26,38],[17,42],[13,38]],1.7,1,br);p.limb([[30,39],[23,46],[17,47]],1.7,1,br);
  finish(p,L,SOFT);
  // water jets
  for(const d of[-1,1])for(let i=0;i<13;i++){const u=i/12,x=cx+d*(25-u*13),y=74-Math.sin(u*Math.PI*.86)*17;if((i+f)%4)p.rect(x,y,1,2,L?E('#d8f8ff'):'#e8fbff');}for(const d of[-1,1]){p.rect(cx+d*12-1+(f&1),71,3,1,'#ffffff');p.rect(cx+d*24,75,2,2,'#e8fbff');}}});
/** subway_entrance: stairs going down under a green arch. Walk in at the middle. */
city('subway_entrance',{w:3,h:2,doorX:1,size:[56,60],light:[{x:24,y:-10,r:38,c:'#d8f0ff'},{x:4,y:-42,r:20,c:'#a0ffb0'},{x:44,y:-42,r:20,c:'#a0ffb0'}],art(p,o,s,f,L){const g=ramp(o.color||'#3c9474'),st=W('#c0bcc8');
  p.rect(4,22,48,36,st[2]);p.rect(4,22,48,3,st[4]);p.rect(4,22,3,36,st[3]);p.rect(48,22,4,36,st[1]);p.rect(9,26,38,32,'#181430');
  for(let j=0;j<7;j++){const y=56-j*4,q=mixHex('#a8a4b8','#282040',j/8);p.rect(10+j*.7,y-3,36-j*1.4,3,L?E(mixHex(q,'#e8f4ff',.25)):q);p.rect(10+j*.7,y-3,36-j*1.4,1,mixHex(q,'#ffffff',.4));}
  p.rect(9,26,38,4,'#181430');p.rect(9,30,3,28,'#48406c');p.rect(44,30,3,28,'#38305c');p.line(11,57,17,31,'#d8d4e4');p.line(44,57,38,31,'#d8d4e4');
  for(const x of[4,48]){cyl(p,x,12,4,46,g);p.rect(x-1,55,6,3,g[1]);if(L){p.ell(x+1.5,9,3.4,3.4,E('#90ffa8'));p.ell(x+1,8,1.6,1.6,E('#f0fff4'));}else p.ball(x+1.5,9,3.4,3.4,'#a8e8b0',{spec:true});}
  p.curve(6,18,28,4,50,18,g[1],2);p.curve(6,17,28,3,50,17,g[3]);finish(p,L,SOFT);board(p,11,12,34,11,o.sign||'METRO','#2c7860','#ffffff',L,BOLD);}});
/** food_cart: skewers under a parasol */
city('food_cart',{w:2,h:1,size:[42,56],variants:2,frames:4,fps:4,light:[{x:16,y:-22,r:36,c:'#ffd090'}],art(p,o,s,f,L){const r=ramp(o.color||['#e07048','#4c98c0'][s%2]),t=ramp('#f8ecd0');p.rect(20,10,2,28,'#7c7490');wheel(p,10,49,4.6);wheel(p,32,49,4.6);crate(p,4,32,34,4,12,r);p.rect(4,38,34,3,t[3]);p.rect(4,41,34,1,r[1]);p.rect(7,29,14,4,'#58546c');p.rect(7,29,14,1,'#a8a4bc');for(let i=0;i<4;i++){p.rect(8+i*3,26,2,4,['#b85830','#d88038'][i&1]);p.rect(8+i*3,25,1,1,'#f0e0b8');}p.rect(26,28,3,5,'#d84848');p.rect(26,27,3,1,'#fff');p.rect(30,28,3,5,'#f0c038');p.rect(30,27,3,1,'#fff');p.rect(37,34,4,2,'#7c7490');
  for(let j=0;j<11;j++){const hw=4+j*1.55;for(let i=-hw;i<=hw;i++){const k=Math.floor((i/hw+1)*2.5)&1?r:t;p.set(20.5+i,5+j,k[j===10?1:i<-hw*.4?4:i<hw*.3?3:2]);}}p.rect(20,3,2,2,r[1]);for(let i=-18;i<18;i+=6)p.rect(21+i,16,4,2,t[2]);finish(p,L,SOFT);txt(p,o.sign||'GRUBS',21,43,'#ffffff');steam(p,13,25,f,4,12);}});
/** crate_stack: 3 arrangements, SWATCO-stamped when corp:true */
city('crate_stack',{w:1,h:1,size:[24,36],variants:3,art(p,o,s,f,L){const r=ramp(o.corp?'#98a8c0':'#c08c50');const c=(x,y,w,h)=>{crate(p,x,y,w,4,h,r);p.rect(x+2,y+6,w-4,1,r[1]);p.rect(x+2,y+h+1,w-4,1,r[1]);p.line(x+3,y+7,x+w-4,y+h,r[1]);p.rect(x+1,y+4,1,h-1,r[3]);};s%=3;if(s===0){c(2,17,19,14);c(5,3,14,11);}else if(s===1){c(2,19,20,12);p.rect(5,10,13,10,'#f0e8d8');}else{c(2,17,19,14);c(1,4,12,10);if(!o.corp)p.ball(17,14,3.6,3.6,'#e8a038');}if(s===1){crate(p,5,9,13,4,8,ramp('#d8b078'));p.rect(10,9,3,12,'#f0dcb0');}finish(p,L,SOFT);if(o.corp)swatLogo(p,11,25,5,false);}});
/** pipes: undercity plumbing with a valve wheel and a leak of steam */
city('pipes',{w:2,h:1,size:[36,40],frames:4,fps:4,variants:2,art(p,o,s,f,L){const r=ramp(o.color||['#b07050','#6c88a0'][s%2]),q=ramp('#8088a8');const pv=(x,y,h,w,c)=>{cyl(p,x,y,w,h,c);for(const u of[0,h-3])p.rect(x-1,y+u,w+2,3,c[2]),p.rect(x-1,y+u,w+2,1,c[4]),p.rect(x-1,y+u+2,w+2,1,c[0]);};
  for(let i=0;i<7;i++)p.rect(2,22+i,33,1,q[[4,3,3,2,2,1,0][i]]);pv(5,2,36,7,r);pv(24,6,32,6,q);pv(14,14,24,5,r);p.rect(16,20,1,3,'#4c4460');p.ring(16,22,5,5,'#d84848',2);p.line(12,22,20,22,'#d84848');p.line(16,18,16,26,'#d84848');p.ell(27,30,3,3,'#f0f0e8');p.line(27,30,28,28,'#d84848');finish(p,L,SOFT);steam(p,33,22,f,4,14);}});
/** ac_unit: pavement-size air conditioner with a turning fan */
city('ac_unit',{w:1,h:1,size:[24,28],frames:2,fps:8,art(p,o,s,f,L){const r=ramp('#c8ccd8');crate(p,2,4,20,5,17,r);p.ell(10,17,6.4,6.4,r[0]);p.ell(10,17,5.4,5.4,'#383c58');for(let i=0;i<4;i++){const a=i*Math.PI/2+(f?Math.PI/4:0);p.line(10,17,10+Math.cos(a)*4.6,17+Math.sin(a)*4.6,'#98a0b8',2);}p.ell(10,17,1,1,'#e8ecf4');for(let i=0;i<4;i++)p.rect(18,12+i*3,3,1,r[1]);p.rect(3,26,3,1,r[0]);p.rect(18,26,3,1,r[0]);finish(p,L,SOFT);}});
/** string_lights: hangs across a street above everyone. lanterns:true for paper lanterns. */
city('string_lights',{w:6,h:1,solid:false,zoff:-120,oy:-38,size:o=>[((o&&o.w)||6)*16,26],frames:2,fps:2,light:[{x:16,y:-46,r:28,c:'#ffd890'},{x:48,y:-46,r:28,c:'#ffc0d0'},{x:80,y:-46,r:28,c:'#c0e8ff'}],art(p,o,s,f,L){const C=['#ffd850','#ff7088','#60d8ff','#90f080'];for(let k=0;k*48<p.w;k++){const at=u=>2+Math.sin(u*Math.PI)*9;for(let i=0;i<48;i++)p.set(k*48+i,at(i/48),'#38304c');for(let i=0;i<(o.lanterns?3:6);i++){const u=(i+.5)/(o.lanterns?3:6),x=k*48+u*48,y=at(u);if(o.lanterns){lantern(p,x,y+1,['#ff6848','#ffb840','#ff80b0'][(i+k)%3],L);continue;}const c=C[(i+k)%4],on=(i+f)&1;p.rect(x,y+1,1,1,'#38304c');p.rect(x-1,y+2,3,3,L?E(on?mixHex(c,'#ffffff',.35):c):c);p.set(x-1,y+2,L?E('#ffffff'):'#ffffff');if(L&&on){p.set(x-2,y+3,c+'80');p.set(x+2,y+3,c+'80');p.set(x,y+5,c+'80');}}}if(o.lanterns)finish(p,L,SOFT);}});

// ══ 12. ON THE GROUND ═════════════════════════════════════════
const ROADPAINT=L=>L===2?'#b0acd8':'#e8e8f0';
/** crosswalk: 2×3 for crossing an east-west road. {v:true,w:3,h:2} for a north-south road. */
city('crosswalk',{w:2,h:3,flat:true,solid:false,size:o=>o&&o.v?[(o.w||3)*16,(o.h||2)*16]:[((o&&o.w)||2)*16,((o&&o.h)||3)*16],art(p,o,s,f,L){const c=ROADPAINT(L),n=(o.v?p.w:p.h)/8;for(let i=0;i<n;i++)for(let a=0;a<4;a++)for(let b=1;b<(o.v?p.h:p.w)-1;b++){const x=o.v?i*8+2+a:b,y=o.v?b:i*8+2+a;if(hash2(x>>1,y,7)<.05)continue;p.set(x,y,c+(a===3?'c0':'f0'));}}});
/** road_line: dashes along a road, 3 tiles by default (w to change); {v:true,w:1,h:3} runs north-south */
city('road_line',{w:3,h:1,flat:true,solid:false,size:o=>[((o&&o.w)||(o&&o.v?1:3))*16,((o&&o.h)||(o&&o.v?3:1))*16],art(p,o,s,f,L){const c=o.color||(L===2?'#c8a858':'#f0d068');for(let i=0;i<(o.v?p.h:p.w);i+=16)for(let a=3;a<13;a++)for(let b=0;b<2;b++)if(hash2(i+a,b,3)>.04)o.v?p.set(7+b,i+a,c):p.set(i+a,7+b,c);}});
/** puddle_neon: rain water holding the signs upside down */
city('puddle_neon',{w:2,h:1,flat:true,solid:false,glow:o=>[{x:22,y:-10,r:26,c:o.color||'#c090ff',a:.55}],size:[44,22],variants:3,frames:4,fps:4,art(p,o,s,f,L){const c1=o.color||['#ff58b8','#40e0ff','#ffb040'][s%3],c2=o.color2||['#40e0ff','#b070ff','#ff5088'][s%3],N=L===2;
  // two overlapping ovals make the outline
  const B=[[[16,10,14,8],[30,13,12,7]],[[26,9,16,7],[14,13,12,7]],[[21,11,19,8],[33,8,9,6]]][s%3],inside=(x,y)=>B.some(([a,b,q,r])=>((x-a)/q)**2+((y-b)/r)**2<1);
  const water=N?['#1a1c50','#28307c','#3c4aa0']:['#6884b4','#88a4d0','#a4bee0'],on=N?.05:.35;
  // signs upside down: ladders of light, wide and narrow rungs, that shuffle as the rain lands
  const bars=[[[11,6,c1],[21,4,c2],[31,7,c1],[39,3,c2]],[[8,4,c2],[17,7,c1],[28,4,c2],[36,6,c1]],[[8,5,c1],[16,4,c2],[25,7,c2],[36,5,c1]]][s%3];
  const put=(x,y,c)=>{if(inside(x,y)&&inside(x,y-1))p.set(x,y,c);};
  for(let y=0;y<22;y++)for(let x=0;x<44;x++)if(inside(x,y))p.set(x,y,!inside(x,y-1)?water[0]:!inside(x,y+1)?(N?'#6c7cd0':'#d0e2f8'):y<7||!((x*3+y*5)%17)?water[2]:water[1]);
  bars.forEach(([a,n,c],b)=>{for(let y=3+b%2;y<19-(b*3)%4;y++){const r=(y+b*2+(f>>1))%4;if(r===3)continue;const w=[n,n+2,n-2][(y+f+b)%3]/2,far=y>13?.35:0;
    for(let i=-Math.floor(w);i<=w;i++){const e=Math.abs(i)>w-1.2;put(a+i,y,mixHex(e||w<2?c:mixHex(c,'#ffffff',Math.abs(i)<1.5?.6:.2),water[1],Math.min(.8,on+far+(e?.3:0))));}}});
  // one raindrop ring, spreading
  const q=[[24,9],[17,10],[29,11]][s%3],R=[1,3,5.5,8][f];for(let a=0;a<40;a++){const t=a/40*Math.PI*2;if(f<3||a%3)put(Math.round(q[0]+Math.cos(t)*R),Math.round(q[1]+Math.sin(t)*R*.42),['#ffffff','#e0ecff','#a8b8ec','#6c78c0'][f]);}
}});
/** bridge_city: iron footbridge deck, any size via w,h (default 6×4), rails on the top and bottom rows.
 *  {v:true,w:4,h:6} runs north-south with rails down both sides. The built-in solid mask only fits a 4-high
 *  east-west deck: any other shape needs its own, e.g. solid:['#..#','#..#',…] */
city('bridge_city',{w:6,h:4,flat:true,solid:['################','................','................','################'],size:o=>[((o&&o.w)||6)*16,((o&&o.h)||4)*16+(o&&o.v?0:12)],glow:o=>{const w=(o.w||6)*16,h=(o.h||4)*16;return[{x:4,y:-h-4,r:24},{x:w-4,y:-h-4,r:24}];},art(p,o,s,f,L){const d=ramp('#a89cb0'),r=ramp(o.color||'#c05c54'),W2=p.w,H2=p.h;
  if(o.v){p.rect(0,0,W2,H2,d[2]);for(let y=0;y<H2;y+=8){p.rect(8,y,W2-16,1,d[1]);p.rect(8,y+1,W2-16,1,d[3]);}for(const x of[2,W2-9]){shade(p,x+7,0,3,H2,'50');p.rect(x,0,7,H2,r[2]);p.rect(x,0,2,H2,r[4]);p.rect(x+5,0,2,H2,r[1]);for(let y=0;y<H2;y+=16){p.rect(x-1,y,9,4,r[3]);p.rect(x-1,y,9,1,r[4]);p.rect(x-1,y+4,9,2,r[0]);}}if(L===2)finish(p,L,{noOutline:true,soft:true});return;}
  p.rect(0,12,W2,H2-12,d[2]);for(let x=0;x<W2;x+=8){p.rect(x,20,1,H2-30,d[1]);p.rect(x+1,20,1,H2-30,d[3]);}for(let x=4;x<W2;x+=16)for(let y=26;y<H2-14;y+=12)p.set(x,y,d[1]);
  const rail=y=>{shade(p,0,y+14,W2,3,'50');p.rect(0,y,W2,3,r[3]);p.rect(0,y,W2,1,r[4]);p.rect(0,y+2,W2,1,r[1]);p.rect(0,y+11,W2,3,r[2]);p.rect(0,y+13,W2,1,r[0]);for(let x=0;x<W2;x+=16){p.line(x+2,y+11,x+8,y+3,r[2],1);p.line(x+8,y+3,x+14,y+11,r[2],1);p.rect(x,y,3,14,r[3]);p.rect(x+2,y,1,14,r[1]);}};rail(7);rail(H2-16);p.rect(0,H2-2,W2,2,'#3c3450');
  for(const x of[1,W2-6]){p.rect(x+1,2,3,6,r[1]);if(L)p.ell(x+2,3,2.4,2.4,E('#ffe8a0'));else p.ball(x+2,3,2.4,2.4,'#f0ecd8');}if(L===2)finish(p,L,{noOutline:true,soft:true});}});
/** rooftop_helipad: painted circle and H, corner lamps that blink */
city('rooftop_helipad',{w:6,h:6,flat:true,solid:false,size:[96,96],frames:2,fps:1,light:[{x:8,y:-88,r:16,c:'#ff7080'},{x:88,y:-88,r:16,c:'#ff7080'},{x:8,y:-8,r:16,c:'#ff7080'},{x:88,y:-8,r:16,c:'#ff7080'}],art(p,o,s,f,L){const g=L===2?'#3c4468':'#7c88a4',y=L===2?E('#e8c050'):'#f0c848',w=L===2?'#c8d4f0':'#f4f8fc';p.rect(2,2,92,92,g);p.rect(2,2,92,1,mixHex(g,'#ffffff',.3));p.rect(2,93,92,1,mixHex(g,'#101030',.4));for(let i=0;i<92;i+=23){p.rect(2+i,2,1,92,mixHex(g,'#101030',.18));p.rect(2,2+i,92,1,mixHex(g,'#101030',.18));}p.ring(47.5,47.5,40,40,y,3);p.ring(47.5,47.5,34,34,w,1);p.rect(32,29,7,38,w);p.rect(57,29,7,38,w);p.rect(39,44,18,7,w);for(const[a,b]of[[7,7],[86,7],[7,86],[86,86]]){p.ell(a,b,3,3,'#38304c');p.ell(a,b,2,2,f?E('#ff5060'):'#803048');}}});
/** rooftop_vent: whirling chimney cowl */
city('rooftop_vent',{w:1,h:1,size:[20,28],frames:2,fps:8,art(p,o,s,f,L){const r=ramp('#b0b8cc');crate(p,3,18,14,3,6,ramp('#7c84a0'));cyl(p,6,12,8,8,r);p.ball(9.5,8,7,6.4,r);for(let i=-6;i<=6;i+=3){const x=9.5+i+(f?1.5:0);p.curve(x,3+Math.abs(i)*.4,x+1,8,x,13-Math.abs(i)*.3,r[1]);}p.rect(4,12,12,1,r[0]);p.rect(8,1,3,1,r[4]);finish(p,L,SOFT);}});
/** water_tank: the big timber one for roof maps */
city('water_tank',{w:3,h:3,size:[54,92],art(p,o,s,f,L){for(const x of[10,40])p.rect(x-1,84,6,5,'#6c6480'),p.rect(x-1,84,6,1,'#a8a0bc');tank(p,6,88,2.1,o.color||'#b07040');for(const u of[0,1])p.rect(11+u*30,70,3,17,'#6c5870');p.rect(37,34,1,52,'#5c4c60');p.rect(42,34,1,52,'#5c4c60');for(let y=36;y<86;y+=4)p.rect(37,y,6,1,'#5c4c60');finish(p,L,SOFT);if(o.sign!==false)txt(p,o.sign||'H2O',23,46,'#fff4dc',BOLD);}});
/** antenna_quiet: SWATCO's transmitter. Grey rings roll off the top and take the colour with them. */
city('antenna_quiet',{w:4,h:3,size:[96,158],frames:8,fps:6,glow:o=>o.off?[]:[{x:32,y:-128,r:44,c:'#c8d8f0',a:1},{x:32,y:-16,r:36,c:'#a0d8f0',a:.7}],art(p,o,s,f,L){const r=COLD,cx=48,off=o.off;
  // base block with humming cabinets
  crate(p,18,120,60,12,24,r);p.rect(18,144,60,10,r[1]);p.rect(18,144,60,1,r[3]);p.rect(18,153,60,2,r[0]);for(const x of[23,59]){p.rect(x,136,14,12,INKC);for(let j=0;j<3;j++)for(let i=0;i<4;i++)p.rect(x+2+i*3,138+j*3,2,1,off?'#48587c':((i*3+j*5+f)%4?E('#50e8e0'):E('#ff5068')));}p.rect(41,134,14,20,r[0]);p.rect(42,135,12,18,r[2]);p.rect(47,135,1,18,r[1]);
  // tapering lattice
  const w=y=>5+(y-30)*.13;for(let y=30;y<124;y++){p.rect(cx-w(y),y,2,1,r[3]);p.rect(cx+w(y)-1,y,2,1,r[1]);}for(let y=36;y<120;y+=12){p.line(cx-w(y),y,cx+w(y+12),y+12,'#6c7c9c');p.line(cx+w(y),y,cx-w(y+12),y+12,'#8c9cb8');p.rect(cx-w(y),y,w(y)*2,1,r[2]);}
  // drums and dishes
  for(const[y,a,q]of[[96,12,7],[74,10,6]]){p.rect(cx-a,y,a*2,q,r[2]);p.rect(cx-a,y,a*2,1,r[4]);p.rect(cx-a,y,3,q,r[3]);p.rect(cx+a-3,y,3,q,r[1]);p.rect(cx-a,y+q-1,a*2,1,r[0]);}
  for(const d of[-1,1]){p.ell(cx+d*14,62,5,7,r[d<0?3:1]);p.ell(cx+d*15,62,3.6,5.4,r[d<0?4:2]);p.line(cx+d*14,62,cx+d*20,62,'#48587c');p.set(cx+d*20,62,RED);p.rect(cx+d*6-(d<0?2:0),61,4,2,r[1]);}
  // the emitter: a white eye that opens and shuts
  p.rect(cx-2,14,4,20,r[2]);p.rect(cx-2,14,1,20,r[4]);p.ell(cx,28,9,4,r[1]);p.ell(cx,27,9,4,r[3]);p.ell(cx-.5,16,8,8,r[0]);p.ell(cx-.5,16,7,7,r[4]);p.ell(cx-.5,16,4.6,4.6,INKC);p.ell(cx-.5,16,off?1.4:1.6+(f%4<2?1:0),off?1.4:1.6+(f%4<2?1:0),off?'#58688c':E('#e8ffff'));
  finish(p,L,{k:.3,soft:true});swatLogo(p,cx,110,9,L>0);
  if(!off){p.behind=true;for(let k=0;k<3;k++){const t=((f/8+k/3)%1),R=10+t*36,a=['e0','b0','70','38'][Math.min(3,Math.floor(t*4))];p.ring(cx-.5,18,R,R*.42,'#e8eefc'+a,2);p.ring(cx-.5,18,R-2,R*.42-1,'#8090b0'+a);}p.behind=false;}}});

// ══ 13. INSIDE SWATCO TOWER ═══════════════════════════════════
const IN={soft:true,k:.3},STEEL=ramp('#a8b4c8'),WHITE=COLD;
/** Paste a bug's 16×16 walking picture into the sprite; tint mixes it toward a colour */
function bugIn(p,id,x,y,f,tint,k=.25){let c;try{c=BugArt.mini(id,'left',f&1);}catch(e){return;}const d=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const v=d[j*c.width+i];if(!(v>>>24))continue;const h=rgbHex(v&255,(v>>8)&255,(v>>16)&255);p.set(x+i,y+j,tint?mixHex(h,tint,k):h);}}
const JARBUGS=()=>typeof BUGS==='object'?Object.keys(BUGS):['stag'];
const GLOWS=['#70ffc8','#ffe070','#ff90d8','#80d0ff'];
/** Lidded jar with somebody in it. w,h inner glass; free = lid off, empty */
function jar(p,x,y,w,h,id,f,c,free){
  p.rect(x,y,w,h,free?'#a8c8d8':mixHex(c,'#204858',.55));if(!free){p.rect(x+1,y+h*.3,w-2,h*.7-1,E(mixHex(c,'#18485c',.35)));p.ell(x+w/2-.5,y+h*.62,w*.34,h*.26,E(mixHex(c,'#18485c',.12)));bugIn(p,id,Math.round(x+w/2-8),Math.round(y+h-16),f,c,.18);p.set(x+3+((f*3)%(w-5)),y+h-8-(f*2)%6,E('#ffffff'));}else p.rect(x+1,y+2,w-2,h-3,'#c4dce8');
  p.rect(x,y,1,h,'#d8f4fc');p.rect(x+w-1,y,1,h,'#7898b0');p.rect(x+2,y+2,1,h-6,'#ffffffc0');p.rect(x+3,y+2,1,3,'#ffffffa0');p.rect(x,y+h-1,w,1,'#5c7c98');
  if(free){p.rect(x+w-5,y+h-3,7,2,STEEL[3]);p.rect(x+w-5,y+h-1,7,1,STEEL[0]);}else{p.rect(x-1,y-3,w+2,4,STEEL[2]);p.rect(x-1,y-3,w+2,1,STEEL[4]);p.rect(x-1,y,w+2,1,STEEL[0]);}}
/** glass_jar_wall: a rack of six labelled jars. free:true = all opened. bugs:'stag,bee,…' to choose them */
city('glass_jar_wall',{w:3,h:1,size:[52,58],variants:4,frames:4,fps:3,glow:o=>o.free?[]:[{x:8,y:-36,r:26,c:'#80ffd0',a:1},{x:40,y:-36,r:26,c:'#ffe090',a:1},{x:24,y:-14,r:30,c:'#ffa0e0',a:.9}],art(p,o,s,f,L){const all=JARBUGS(),pick=(o.bugs||'').split(',').filter(Boolean),r=STEEL;
  p.rect(1,1,50,56,r[1]);p.rect(3,3,46,48,'#283450');p.rect(1,1,50,2,r[4]);p.rect(1,1,2,56,r[3]);p.rect(49,1,2,56,r[0]);
  for(let j=0;j<2;j++){for(let i=0;i<3;i++){const n=j*3+i,id=pick[n%Math.max(1,pick.length)]||all[Math.floor(hash2(s+1,n,31)*all.length)];jar(p,4+i*15,6+j*26,14,18,id,f+n,GLOWS[(n+s)%4],o.free);p.rect(6+i*15,26+j*26,10,3,'#f4f8fc');p.rect(7+i*15,27+j*26,6-(n%3),1,'#58688c');}p.rect(1,24+j*26,50,2,r[4]);p.rect(1,29+j*26,50,1,r[0]);}
  p.rect(1,55,50,2,r[0]);p.rect(3,52,46,3,r[2]);for(let j=0;j<2;j++)for(let i=0;i<3;i++){p.rect(6+i*15,26+j*26,10,3,'#f4f8fc');p.rect(7+i*15,27+j*26,6-(i+j)%3,1,'#58688c');}finish(p,L,IN);}});
/** jar_big: containment tube. bug:'stag' (any species), open:true once freed */
city('jar_big',{w:1,h:2,size:[30,62],frames:4,fps:3,glow:o=>o.open?[]:[{x:8,y:-30,r:36,c:o.color||'#80ffd8',a:1}],art(p,o,s,f,L){const r=STEEL,c=o.color||'#70f8d0',cx=15;
  p.rect(3,49,24,11,r[2]);p.ell(cx-.5,49,12.5,4,r[3]);p.rect(3,49,2,11,r[3]);p.rect(24,49,3,11,r[0]);p.rect(3,58,24,2,r[0]);p.rect(8,53,8,4,INKC);p.rect(9,54,2+(f%3)*2,1,E(o.open?'#ff5068':'#60ffb0'));p.rect(19,54,3,2,o.open?'#58688c':E('#ff5068'));
  const e=o.open?(x=>x):E,d=[mixHex(c,'#103850',.6),mixHex(c,'#184860',.4),mixHex(c,'#ffffff',.25)];if(o.open){p.rect(5,40,20,9,'#a8d0dc');p.poly([[5,41],[5,30],[9,37],[12,28],[15,38],[19,33],[21,39],[25,31],[25,41]],'#c8e8f0');p.line(6,31,6,46,'#ffffff');for(const[x,y]of[[2,58],[27,57],[22,60]])p.rect(x,y,2,1,'#d8f4fc');}
  else{for(let y=11;y<49;y++)for(let x=5;x<25;x++)p.set(x,y,e(d[y<15?0:(x<8||x>21)?0:1]));p.ell(cx-.5,33,8,10,e(mixHex(c,'#184860',.22)));bugIn(p,o.bug||'stag',7,24+(f===1||f===2?1:0),f>>1,c,.15);for(let i=0;i<4;i++){const y=46-((f*4+i*9)%32);p.set(8+i*4+(f&1),y,e(d[2]));}p.rect(5,11,1,38,'#c8f4f4');p.rect(24,11,1,38,'#5890a0');p.rect(7,14,2,26,'#ffffffb0');p.rect(10,14,1,14,'#ffffff80');}
  if(!o.open){p.ell(cx-.5,10,11.5,3.4,r[1]);p.rect(3,6,24,4,r[2]);p.rect(3,6,2,4,r[4]);p.rect(24,6,3,4,r[0]);p.ell(cx-.5,6,11.5,3.4,r[3]);p.rect(12,2,6,4,r[1]);p.rect(12,2,6,1,r[4]);}finish(p,L,IN);}});
/** desk_reception: white slab with the mark. Talk across it. */
city('desk_reception',{w:4,h:1,counter:true,size:[66,36],light:{x:32,y:-6,r:30,c:'#a0e8f0',a:.7},art(p,o,s,f,L){const r=WHITE;p.rect(43,2,14,10,INKC);p.rect(44,3,12,8,E('#98e8f0'));p.rect(45,5,7,1,E('#e8ffff'));p.rect(45,7,9,1,E('#e8ffff'));p.rect(48,12,4,2,INKC);
  crate(p,1,12,64,7,15,r);p.rect(1,30,64,4,INKC);p.rect(3,29,60,1,E('#58f0e8'));p.rect(1,19,64,1,r[4]);for(const x of[18,47])p.rect(x,20,1,9,r[1]);p.rect(8,13,9,4,'#f8fcff');p.rect(8,13,9,1,'#ffffff');p.rect(9,15,6,1,'#a8b4c8');p.ell(24,14,2.6,1.6,'#e8b840');p.set(23,13,'#fff8d0');p.rect(58,9,1,5,'#58a868');p.rect(56,8,5,2,'#f0f4f8');finish(p,L,IN);if(o.swat)swatLogo(p,33,24,5,false);}});
/** elevator: stands against a back wall. Doors at its left tile (doorX 0). open:true shows the car */
city('elevator',{w:2,h:2,doorX:0,size:[36,44],frames:4,fps:2,light:[{x:8,y:-14,r:22,c:'#e0f8ff',a:.8},{x:26,y:-30,r:12,c:'#ff8090',a:.6}],art(p,o,s,f,L){const r=STEEL;p.rect(1,1,34,42,WHITE[2]);p.rect(1,1,34,2,WHITE[4]);p.rect(1,1,1,42,WHITE[4]);p.rect(33,1,2,42,WHITE[1]);p.rect(3,10,20,33,r[0]);p.rect(4,11,18,32,r[1]);
  if(o.open){p.rect(5,12,16,31,E('#e8f4f4'));p.rect(5,34,16,9,'#8898b4');p.rect(6,14,14,14,E('#ffffff'));p.rect(5,28,16,1,r[1]);p.rect(4,11,2,32,r[3]);p.rect(20,11,2,32,r[2]);}else{p.rect(5,12,8,31,r[3]);p.rect(13,12,8,31,r[2]);p.rect(5,12,1,31,r[4]);p.rect(12,12,1,31,r[0]);p.rect(20,12,1,31,r[1]);for(let j=0;j<12;j++)p.set(10-j*.3,15+j,r[4]);}
  p.rect(6,4,14,5,INKC);txt(p,o.floor||'40',13,4,E('#ff6078'));p.rect(26,19,6,11,INKC);p.ell(28.5,22,1,1,E(f&1?'#70ffd8':'#40a8a0'));p.ell(28.5,27,1,1,'#8898b4');p.rect(26,33,6,2,WHITE[1]);finish(p,L,IN);}});
city('sofa_corp',{w:2,h:1,size:[36,26],art(p,o,s,f,L){const r=ramp(o.color||'#48587c'),m=STEEL;p.rect(3,2,30,11,r[2]);p.rect(3,2,30,2,r[4]);p.rect(17,4,1,9,r[1]);p.rect(1,8,5,13,r[3]);p.rect(1,8,5,1,r[4]);p.rect(30,8,5,13,r[1]);p.rect(30,8,5,2,r[3]);p.rect(6,13,24,5,r[3]);p.rect(6,13,24,1,r[4]);p.rect(17,13,1,5,r[1]);p.rect(6,18,24,3,r[1]);p.rect(1,21,34,1,m[1]);p.rect(3,22,2,2,m[2]);p.rect(31,22,2,2,m[2]);finish(p,L,IN);}});
/** plant_corp: a plant that has been told to stand up straight */
city('plant_corp',{w:1,h:1,size:[28,44],art(p,o,s,f,L){const g=ramp('#3f9a68'),r=WHITE;
  // long straps from one heart: the back ones dark, the front ones arching over and lit down the middle
  const strap=(tx,ty,h,w,k)=>{const x0=14,y0=30,c=[[g[0],g[1],g[1]],[g[1],g[2],g[3]],[g[2],g[3],g[4]]][k],mx=x0+(tx-x0)*.42,my=h;for(let i=0;i<=26;i++){const u=i/26,q=1-u,x=q*q*x0+2*q*u*mx+u*u*tx,y=q*q*y0+2*q*u*my+u*u*ty,t=(u<.55?w:w*(1-u)/.45)*.5+.4;p.ell(x+.6,y+.4,t,t,c[0]);p.ell(x-.2,y-.2,Math.max(.2,t-.5),Math.max(.2,t-.5),c[1]);if(k&&i&1)p.set(x-.4,y,c[2]);}};
  strap(9,3,14,3,0);strap(19,4,14,3,0);strap(2,12,8,3,0);strap(26,13,8,3,0);strap(14,1,14,3.6,1);strap(1,22,6,3.4,1);strap(27,23,7,3.4,1);strap(6,7,12,3.4,2);strap(22,8,13,3.4,1);strap(5,28,14,3,2);strap(22,28,15,3,2);
  p.poly([[7,30],[21,30],[19,42],[9,42]],r[2]);p.rect(6,29,16,3,r[3]);p.rect(6,29,16,1,r[4]);p.rect(7,32,14,1,r[1]);p.poly([[7,33],[11,33],[11,42],[9,42]],r[3]);p.poly([[17,33],[21,33],[19,42],[17,42]],r[1]);finish(p,L,IN);}});
/** cubicle: grey felt walls, somebody's one small beach postcard */
city('cubicle',{w:3,h:2,size:[52,52],variants:3,frames:2,fps:1,light:{x:18,y:-28,r:20,c:'#a0e0ff',a:.7},art(p,o,s,f,L){const r=ramp('#98a4bc'),d=ramp('#d8d0c4');p.rect(1,2,50,24,r[2]);p.rect(1,2,50,2,r[4]);p.rect(1,4,3,44,r[3]);p.rect(1,2,3,2,r[4]);p.rect(48,4,3,44,r[1]);for(let i=8;i<46;i+=5)p.rect(i,6,1,19,mixHex(r[2],r[1],.4));
  p.rect(33,7,11,8,'#fff8e8');p.rect(34,8,9,3,['#58b8e8','#f8a860','#70c890'][s%3]);p.rect(34,11,9,3,'#f0d890');p.rect(37,9,1,3,'#7c5038');p.rect(36,8,4,1,'#48a058');p.rect(26,8,4,4,'#f8e070');p.rect(27,14,4,4,'#f8a0b8');
  crate(p,4,25,44,9,7,d);p.rect(4,41,3,7,d[1]);p.rect(45,41,3,7,d[1]);p.rect(12,13,16,13,INKC);p.rect(13,14,14,10,E('#80d0f0'));for(let j=0;j<4;j++)p.rect(14,15+j*2,(j*5+s*3+f*(j===3?2:0))%9+3,1,E('#e8fbff'));p.rect(18,26,4,2,INKC);p.rect(13,29,13,3,'#e8ecf4');p.rect(13,31,13,1,'#a8b0c4');p.rect(29,29,3,3,'#48587c');p.rect(37,26,5,5,['#e05858','#58a8c8','#f0c040'][s%3]);p.rect(38,24,1,2,'#ffffff90');p.rect(33,22,1,1,r[1]);
  const c=ramp('#485070');p.ell(20,44,7,3,c[0]);p.rect(14,35,13,8,c[2]);p.rect(14,35,13,1,c[4]);p.rect(25,36,2,7,c[1]);p.rect(19,43,3,4,c[1]);p.rect(14,47,13,2,c[1]);finish(p,L,IN);}});
city('copier',{w:1,h:1,size:[28,34],frames:4,fps:4,art(p,o,s,f,L){const r=ramp('#c8ccd8');crate(p,2,8,22,7,17,r);p.rect(4,4,18,6,r[2]);p.rect(4,4,18,2,r[4]);p.rect(4,9,18,1,E(f===1||f===2?'#a0fff0':'#68b8b0'));p.rect(16,11,6,3,INKC);p.rect(17,12,2,1,E('#60ffa0'));p.rect(4,17,14,3,r[0]);p.rect(22,18,5,2,r[3]);p.rect(22,15+(f&1),4,3,'#ffffff');p.rect(4,23,18,1,r[1]);p.rect(4,27,18,1,r[1]);p.rect(10,25,5,1,r[0]);p.rect(3,32,3,1,INKC);p.rect(20,32,3,1,INKC);finish(p,L,IN);}});
/** server_rack: rows of lights, never two frames alike */
city('server_rack',{w:1,h:1,size:[22,48],variants:3,frames:8,fps:6,light:{x:8,y:-24,r:22,c:'#70e0ff',a:.6},art(p,o,s,f,L){const r=ramp('#404c6c');crate(p,1,1,20,4,42,r);p.rect(3,7,16,36,'#141a30');for(let j=0;j<8;j++){const y=8+j*4.4;p.rect(4,y,14,3,r[2]);p.rect(4,y,14,1,r[3]);for(let i=0;i<4;i++){const h=hash2(i+j*4,f,s);p.rect(5+i*2,y+1,1,1,h<.35?E('#60ffb0'):h<.5?E('#ffd050'):h<.56?E('#ff5068'):'#28344c');}p.rect(14,y+1,3,1,(j+f)%3?r[0]:E('#58d8f8'));}finish(p,L,IN);}});
/** lab_bench: microscope, flasks, clipboard */
city('lab_bench',{w:3,h:1,counter:true,size:[52,40],frames:4,fps:3,light:[{x:14,y:-22,r:18,c:'#80ffc0',a:.7}],art(p,o,s,f,L){const r=WHITE;crate(p,1,18,50,8,12,r);p.rect(1,18,50,1,'#ffffff');for(const x of[17,34])p.rect(x,27,1,11,r[1]);for(const x of[4,21,38]){p.rect(x+4,30,6,1,r[0]);}p.rect(1,36,50,2,r[0]);
  // flasks
  const fl=(x,c,h)=>{p.poly([[x,23],[x+4,14],[x+4,10],[x+7,10],[x+7,14],[x+11,23]],'#c8e8f0');p.poly([[x+1,23],[x+3,18],[x+8,18],[x+10,23]],E(c));p.rect(x+3,9,5,1,'#e8f8fc');p.set(x+4+(f+h)%3,17-((f+h)%4),E('#ffffff'));p.set(x+3,20,'#ffffff');};fl(4,'#60f0a0',0);fl(14,'#f070c8',2);
  // microscope
  const m=ramp('#5c6c90');p.rect(33,22,10,2,m[1]);p.rect(40,12,2,11,m[2]);p.line(34,7,39,15,m[3],3);p.rect(32,5,3,3,INKC);p.rect(33,18,7,2,m[3]);p.rect(38,16,2,2,E('#a0f0ff'));p.rect(44,20,6,5,'#c89858');p.rect(45,20,4,4,'#fff8ec');p.rect(45,21,3,1,'#8890a8');finish(p,L,IN);}});
/** sleeping_guard_chair: do not wake him. He breathes, a bubble swells, the zs drift. */
city('sleeping_guard_chair',{w:1,h:1,size:[30,42],frames:4,fps:2,art(p,o,s,f,L){const c=ramp(o.color||'#a84c50'),u=ramp('#4c6090'),k=[o.skin||'#f0c098'],k1=mixHex(k[0],'#803848',.32),y=f===1||f===2?1:0;
  p.rect(4,15,19,17,c[2]);p.rect(4,15,19,2,c[4]);p.rect(4,15,2,17,c[3]);p.rect(21,15,2,17,c[1]);                                      // chair back
  p.rect(7,20+y,13,11-y,u[2]);p.rect(7,20+y,3,11-y,u[3]);p.rect(17,20+y,3,11-y,u[1]);p.rect(12,20+y,3,3,'#f4f8fc');p.rect(13,21+y,1,5,INKC);p.rect(8,23+y,3,2,'#f0d060'); // tunic, tie, badge
  p.rect(7,29,13,4,u[3]);p.rect(7,29,13,1,u[4]);p.rect(13,29,1,4,u[1]);p.rect(8,33,4,4,u[2]);p.rect(15,33,4,4,u[1]);p.rect(7,37,5,3,INKC);p.rect(15,37,5,3,INKC);        // lap, shins, boots
  p.rect(2,24,5,3,c[3]);p.rect(2,24,5,1,c[4]);p.rect(2,27,3,9,c[1]);p.rect(20,24,5,3,c[2]);p.rect(20,24,5,1,c[4]);p.rect(22,27,3,9,c[0]);                                      // arms of the chair
  p.rect(8,26+y,11,2,u[1]);p.rect(11,26+y,3,2,k[0]);p.rect(14,26+y,3,2,k1);
  p.rect(8,11+y,11,9,k[0]);p.rect(7,13+y,1,4,k[0]);p.rect(19,13+y,1,4,k1);p.rect(9,20+y,9,1,k1);p.rect(18,12+y,1,8,k1);p.rect(9,14+y,3,1,'#603840');p.rect(14,14+y,3,1,'#603840');p.rect(12,17+y,2,f&1?2:1,'#a04850');p.rect(9,16+y,1,1,'#f09088');p.rect(17,16+y,1,1,'#f09088');
  p.rect(7,5+y,12,5,u[2]);p.rect(7,5+y,12,1,u[4]);p.rect(7,8+y,12,2,INKC);p.rect(6,10+y,15,2,u[0]);p.rect(12,5+y,3,3,'#f0d060');
  finish(p,L,IN);const B=[2,3,4,1][f];p.ell(17,16+y,B*.6,B*.6,'#c8f0ff');p.set(17-B*.3,16+y-B*.3,'#ffffff');
  const z=(x,yy,b)=>(b?['###','..#','.#.','#..','###']:['##','.#','##']).forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.set(x+i,yy+j,'#f8fcff');});if(f>0)z(22,11-f,false);if(f>1)z(25,3-(f&1),true);}});
/** laser_gate: two posts and four red threads. off:true (add solid:false) when the power is cut */
city('laser_gate',{w:2,h:1,size:o=>[((o&&o.w)||2)*16+6,38],frames:4,fps:8,glow:o=>o.off?[]:[{x:(o.w||2)*8,y:-14,r:18+(o.w||2)*8,c:'#ff5068',a:.9}],art(p,o,s,f,L){const r=STEEL,W2=p.w;for(const x of[1,W2-7]){crate(p,x,2,6,3,31,r);p.rect(x,33,6,3,r[0]);p.rect(x+1,6,4,2,o.off?'#48587c':E('#ff5068'));for(let j=0;j<4;j++)p.rect(x+(x<4?4:0),12+j*6,2,2,INKC);}finish(p,L,IN);if(o.off)return;for(let j=0;j<4;j++){const y=12+j*6;p.rect(7,y-1,W2-14,1,'#ff406080');p.rect(7,y+2,W2-14,1,'#ff406080');p.rect(7,y,W2-14,2,E('#ff4060'));p.rect(7,y,W2-14,1,E('#ffa0b0'));for(let x=7+((f*5+j*7)%14);x<W2-8;x+=14)p.rect(x,y,3,1,E('#ffffff'));}}});
/** poster_quiet: hangs on a wall (put it on the wall's bottom row). Three corporate kindnesses. */
city('poster_quiet',{w:1,h:1,size:[20,28],variants:3,oy:-4,art(p,o,s,f,L){p.rect(1,1,18,21,'#f4f8fc');p.rect(1,1,18,1,'#ffffff');s%=3;if(s===0){p.rect(2,2,16,13,'#c8dce8');p.ell(9.5,8,4.4,5,'#f0c8a8');p.rect(5,3,10,3,'#6c5058');p.rect(7,8,2,1,INKC);p.rect(11,8,2,1,INKC);p.rect(9,7,1,8,'#e8a888');p.rect(8,11,3,1,'#b05858');p.rect(9,9,1,6,'#d89878');txt(p,'SHH',10,16,RED);}
  else if(s===1){swatLogo(p,9.5,8.5,6.4,false);txt(p,'HUSH',10,16,INKC);}else{p.rect(2,2,16,13,'#38486c');p.ell(9.5,8,3.6,3.6,'#f8f0c8');p.ell(11.5,7,3,3,'#38486c');p.set(4,4,'#fff');p.set(15,11,'#fff');p.set(5,11,'#fff');txt(p,'REST',10,16,'#486890');}finish(p,L,IN);}});
/** squeaky_board: a floor tile that sits a hair too high. The eye can learn to spot it. */
city('squeaky_board',{w:1,h:1,flat:true,solid:false,size:[16,16],variants:2,art(p,o,s,f,L){const r=ramp(o.color||'#b4b8c8');p.rect(1,1,14,14,r[2]);p.rect(1,1,14,1,r[4]);p.rect(1,1,1,14,r[4]);p.rect(1,14,14,1,r[0]);p.rect(14,1,1,14,r[0]);p.rect(2,15,14,1,'#20183850');p.rect(15,2,1,14,'#20183850');p.path(s%2?[[4,3],[6,6],[5,9],[8,12]]:[[11,3],[9,6],[10,8],[7,11]],r[0]);p.path(s%2?[[5,3],[7,6],[6,9]]:[[12,3],[10,6],[11,8]],r[4]);for(const[x,y]of[[3,3],[12,3],[3,12],[12,12]])p.set(x,y,r[1]);}});
/** penthouse_window: floor-to-ceiling glass over a wet neon city. Place it on the back wall's bottom row pair. */
city('penthouse_window',{w:6,h:2,size:[100,54],frames:6,fps:6,light:[{x:16,y:-22,r:40,c:'#ff80d0',a:.8},{x:48,y:-22,r:44,c:'#80c0ff',a:.9},{x:82,y:-22,r:40,c:'#b080ff',a:.8}],art(p,o,s,f,L){
  const sky=['#181440','#2c2064','#4c3088','#8040a0','#c85098'];for(let j=0;j<46;j++)for(let i=0;i<94;i++){const v=j/46*4.6+((i+j)%2?.24:0);p.set(3+i,3+j,E(sky[clamp(v|0,0,4)]));}
  p.ell(76,12,5,5,E('#f8e8d0'));p.ell(78,11,4,4,E('#2c2064'));
  const far='#3c2878',near='#141034';for(let i=0;i<94;i+=7){const h=14+hash2(i,1)*16;p.rect(3+i,49-h,Math.min(7,94-i),h,E(far));}
  for(let i=0;i<94;i+=11){const h=8+hash2(i,2)*20,w=Math.min(9,94-i);p.rect(3+i,49-h,w,h,E(near));for(let y=0;y<h-3;y+=3)for(let x=1;x<w-1;x+=2)if(hash2(i+x,y,5)<.36)p.set(3+i+x,51-h+y,E(['#ffe080','#ff80c0','#70e8ff'][Math.floor(hash2(x,i+y)*3)]));if(hash2(i,9)<.5){p.rect(3+i+w/2,49-h-5,1,5,E(near));p.set(3+i+w/2,49-h-6,E(f%3?'#ff5068':'#702840'));}}
  p.rect(24,28,3,12,E('#ff50b0'));p.rect(25,29,1,10,E('#ffd0f0'));p.rect(58,24,9,4,E(f===4?'#184858':'#40e0ff'));p.rect(59,25,7,1,E('#e0ffff'));
  for(let i=0;i<26;i++){const x=4+Math.floor(hash2(i,3)*92),sp=1+Math.floor(hash2(i,4)*3),y=(hash2(i,5)*46+f*sp*7.67)%46,l=3+hash2(i,6)*5;for(let k=0;k<l;k++)if(y+k<46)p.set(x+(k>l/2?1:0),3+y+k,k>l-2?'#e8f4ffe0':'#c0d8ff70');}
  for(let i=0;i<9;i++)p.set(5+hash2(i,7)*88,5+hash2(i,8)*40,'#e8f4ffd0');for(let j=0;j<46;j++)for(const x of[14,45,78]){p.set(3+x-j*.35,3+j,'#ffffff28');p.set(4+x-j*.35,3+j,'#ffffff28');}
  const r=ramp('#38405c');p.rect(1,1,98,2,r[3]);p.rect(1,1,98,1,r[4]);p.rect(1,49,98,4,r[2]);p.rect(1,49,98,1,r[4]);p.rect(1,52,98,1,r[0]);p.rect(1,1,2,50,r[3]);p.rect(97,1,2,50,r[1]);for(const x of[34,65]){p.rect(x,3,1,46,r[3]);p.rect(x+1,3,1,46,r[0]);}finish(p,L,IN);}});
/** desk_winks: black glass, a clock at 4 a.m. and five cold coffees */
city('desk_winks',{w:4,h:2,size:[68,54],frames:2,fps:1,light:[{x:12,y:-34,r:32,c:'#ffe0a0',a:.9},{x:46,y:-32,r:20,c:'#90e8ff',a:.7}],art(p,o,s,f,L){const d=ramp('#38405c'),g='#e0b050';
  // chair behind
  p.rect(26,2,16,20,'#583048');p.rect(26,2,16,2,'#a06078');p.rect(27,4,2,16,'#7c4860');p.rect(40,4,2,16,'#381c34');for(const[x,y]of[[31,8],[36,8],[31,13],[36,13]])p.set(x,y,'#e0b050');
  crate(p,1,20,66,16,16,d);p.rect(1,20,66,1,'#8894bc');for(let i=0;i<20;i++){p.set(10+i,34-i*.6,'#58648c');p.set(14+i,34-i*.6,'#58648c');}p.rect(1,36,66,1,g);p.rect(1,50,66,2,d[0]);p.rect(6,40,16,9,d[1]);p.rect(46,40,16,9,d[1]);p.rect(13,42,3,1,g);p.rect(53,42,3,1,g);
  // lamp
  p.rect(7,29,7,2,g);p.rect(10,16,1,13,g);p.poly([[4,17],[17,17],[14,9],[7,9]],L?E('#fff0b8'):'#fff0b8');p.rect(4,16,13,1,E('#ffd878'));
  // screen seen from behind the light, papers, clock
  p.rect(42,12,16,12,INKC);p.rect(43,13,14,10,'#485474');p.rect(48,24,4,3,INKC);p.rect(42,12,16,1,E('#90e8ff'));
  p.rect(22,25,9,6,'#f4f8fc');p.rect(20,27,9,6,'#ffffff');p.rect(21,28,6,1,'#a8b4c8');p.rect(21,30,5,1,'#a8b4c8');p.rect(21,31,4,1,RED);
  p.rect(32,29,13,6,INKC);txt(p,f?'4.00':'4 00',39,30,E('#ff5868'));
  for(const[x,y]of[[47,30],[52,28],[56,31],[61,27],[61,32]]){p.rect(x,y,4,4,'#f0f0f0');p.rect(x,y,4,1,'#6c4030');p.set(x+4,y+1,'#c0c4d0');}
  finish(p,L,IN);swatLogo(p,34,44,6,false);}});
/** pill_bottle_pile: orange bottles, all labelled SLEEP, all empty */
city('pill_bottle_pile',{w:1,h:1,size:[28,30],art(p,o,s,f,L){
  // see-through amber, white screw cap, a label with a moon on it
  const b=(x,y,c)=>{const r=ramp(c);p.rect(x,y+4,9,10,r[2]);p.rect(x,y+4,2,10,r[4]);p.rect(x+7,y+4,2,10,r[1]);p.rect(x+1,y+3,7,1,r[1]);p.rect(x,y+13,9,1,r[0]);
    p.rect(x,y+6,9,5,'#fffaf0');p.rect(x+7,y+6,2,5,'#d8d0d8');p.rect(x+5,y+7,2,1,'#98a0c0');p.rect(x+5,y+9,2,1,'#98a0c0');p.rect(x+2,y+7,2,3,'#4858a8');p.set(x+3,y+8,'#fffaf0');
    p.rect(x,y,9,3,'#f4f8ff');p.rect(x,y,9,1,'#ffffff');p.rect(x+6,y,3,3,'#b8c4dc');for(const i of[1,3,5])p.set(x+i,y+2,'#b8c4dc');};
  b(9,0,'#f0943c');b(3,13,'#ec8830');b(14,13,'#f0943c');
  // one tipped over, and what is left of its contents
  for(const[x,y,c]of[[1,27,'#58c0e8'],[5,28,'#f07890'],[24,27,'#58c0e8'],[20,28,'#f8d850']]){p.rect(x,y,2,1,c);p.set(x+2,y,'#ffffff');}
  finish(p,L,IN);}});
/** coffee_mountain: nineteen mugs, one structural */
city('coffee_mountain',{w:1,h:1,size:[34,38],frames:4,fps:4,art(p,o,s,f,L){const C=['#f0f0f0','#e86868','#58a8d0','#f0c050','#78b888','#a888c8'];const mug=(x,y,c)=>{const r=ramp(c);p.rect(x,y,6,6,r[2]);p.rect(x,y,2,6,r[3]);p.rect(x+5,y,1,6,r[1]);p.rect(x,y,6,1,r[4]);p.rect(x+1,y+1,4,1,'#6c4030');p.rect(x+6,y+2,2,3,r[2]);p.set(x+6,y+3,r[0]);p.rect(x,y+5,6,1,r[1]);};
  const rows=[[14,8,1],[10,13,2],[6.5,18,3],[3,23,4],[1,28,4]];let n=0;rows.slice().reverse().forEach(([x,y,k],j)=>{for(let i=0;i<k;i++)mug(Math.round(x+i*7.6+(j%2)),y+2,C[(n++*5+j)%6]);});finish(p,L,IN);steam(p,17,10,f,4,9);}});
})();
