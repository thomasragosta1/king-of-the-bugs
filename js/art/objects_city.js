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
    if(!o.o.light)Object.defineProperty(o.o,'light',{value:duskLights(d.glow(o.o,o.seed)),configurable:true}); // hidden from the cache key
    if(over)over(g,x,y,t,o);};}
  return defObj(id,d);
}
/** At dusk the air is already bright, so lamps only add a little gold instead of bleaching everything. */
function duskLights(a){return(Array.isArray(a)?a:[a]).map(q=>{const c=q.c||'#ffd890',v=q.a||.9;return Object.defineProperties(q,{c:{get:()=>cityLight(null)===1?'#5c3a12':c},a:{get:()=>cityLight(null)===1?v*.9:v}});});}
const EMIT=new Set();
/** Register a colour that shines: the night pass leaves it alone. */
function E(h){const[r,g,b]=hexRGB(h),v=rgbHex(r|1,g&254,b|1);EMIT.add(c32(v));return v;}
/** Last step for solid art: outline, then sink everything that doesn't shine into the night. */
function finish(p,L,o={}){
  if(!o.noOutline)p.outline('auto',{k:o.k||.34});
  if(L===2)for(let i=0;i<p.d.length;i++){const v=p.d[i];if(!(v>>>24)||EMIT.has(v))continue;
    const r=v&255,g=(v>>8)&255,b=(v>>16)&255;p.d[i]=(((v>>>24)<<24)|((b*.9+10|0)<<16)|((g*.7|0)<<8)|(r*.74|0))>>>0;}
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
    board(p,64,150,46,11,o.sign||['HOTEL COCOON','GRUB GYM','LARVA LOANS'][s],['#c84860','#3868a8','#58884c'][s],'#fff8e0',L);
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
  const big=w>50;
  if(art==='moth'){for(const d of[-1,1]){p.poly([[cx-14,cy],[cx-14+d*13,cy-9],[cx-14+d*11,cy+2]],e('#f8e8a8'));p.poly([[cx-14,cy],[cx-14+d*9,cy+3],[cx-14+d*6,cy+10]],e('#e8b0d8'));p.rect(cx-14+d*8,cy-5,2,2,e('#d84878'));}p.rect(cx-15,cy-5,2,11,e('#fff8e0'));if(big){txt(p,'MOTH',cx+14,cy-6,e('#ffffff'),BOLD);txt(p,'FM 98.7',cx+14,cy+4,e('#ffd870'));}}
  else if(art==='noodle'){const nx=big?cx-15:cx;p.ell(nx,cy+2,11,4,e('#f8e0a0'));for(let i=-8;i<9;i+=3)p.curve(nx+i,cy,nx+i+2,cy+3,nx+i+3,cy+1,e('#e8a840'));p.poly([[nx-12,cy+2],[nx+13,cy+2],[nx+7,cy+11],[nx-6,cy+11]],e('#3868b0'));p.rect(nx-12,cy+3,25,1,e('#ffffff'));p.line(nx+2,cy,nx+11,cy-10,e('#7c3820'));p.line(nx+5,cy,nx+14,cy-9,e('#7c3820'));if(big){txt(p,'SLURP',cx+14,cy-5,e('#ffffff'),BOLD);txt(p,'24 HRS',cx+14,cy+5,e('#ffe890'));}}
  else if(art==='star'){txt(p,'KING',big?cx-4:cx,cy-9,e('#a83838'),BOLD);txt(p,'COLA',big?cx+4:cx,cy+1,e('#ffffff'),BOLD);p.rect(cx+17,cy-9,7,17,e('#c83838'));p.rect(cx+18,cy-9,2,17,e('#f07868'));p.rect(cx+17,cy-10,7,1,e('#f0f0f0'));p.rect(cx+17,cy-3,7,4,e('#fff4e0'));}
  else if(art==='beetle'){const bx=big?cx-15:cx;p.ball(bx,cy+3,8,7,L?['#7c2828','#c03c38','#e85848','#ff8868','#ffc0a0'].map(E):ramp('#e04840'));p.rect(bx,cy-3,1,14,e('#702030'));p.ell(bx,cy-6,4,2,e('#382038'));p.path([[bx-2,cy-8],[bx-5,cy-10]],e('#382038'));p.path([[bx+2,cy-8],[bx+5,cy-10]],e('#382038'));if(big){txt(p,'BUG',cx+13,cy-8,e('#f8f0c0'),BOLD);txt(p,'DOME',cx+13,cy+1,e('#f8f0c0'),BOLD);}}
  else if(art==='hum'){for(let i=0;i<w2-6;i++){const v=Math.sin(i*.45+f*1.6)*5*Math.sin(i/(w2-6)*Math.PI);p.rect(X0+3+i,cy-v-(big?-4:0),1,2,e('#c03068'));}if(big)txt(p,'FEEL THE HUM',cx,Y0+3,e('#a02858'));}
  else if(art==='soda'){for(let i=0;i<12;i++)p.set(X0+4+hash2(i,1)*w2*.9,Y0+2+hash2(1,i)*h2*.9,e('#d0f0ff'));txt(p,'NECTAR',cx,cy-6,e('#ffffff'),big?BOLD:TINY);txt(p,'ICE COLD',cx,cy+4,e('#fff080'));}
  else if(art==='honey'){const nx=big?cx-15:cx;p.poly([[nx-7,cy-6],[nx+8,cy-6],[nx+10,cy],[nx+8,cy+10],[nx-7,cy+10],[nx-9,cy]],e('#f8a818'));p.rect(nx-7,cy-9,15,3,e('#fff4d8'));p.rect(nx-6,cy,13,6,e('#fff4d8'));p.rect(nx-6,cy-4,2,3,e('#ffe890'));if(big){txt(p,'HONEY',cx+14,cy-6,e('#7c3810'),BOLD);txt(p,'QUEEN',cx+14,cy+4,e('#7c3810'));}}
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
  art(p,o,s,f,L){s%=3;const T=o.color||['#4a90d0','#38a0a0','#7080d0'][s],r=W(o.trim||['#d8dce8','#e0dcd8','#c8cce0'][s]),b=184,nm=o.sign||['PUPA CO','ANT & SONS','EXO PLC'][s];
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
    for(let j=0;j<16;j++)for(let i=0;i<72;i++){const q=(i+(j>7?3:0))%6;p.set(2+i+(j<3?0:0),48+j,t[j===0?4:q===0?1:q<3?3:j%8===7?1:2]);}p.rect(0,62,76,3,t[1]);p.rect(0,62,76,1,t[3]);p.rect(1,46,74,3,t[3]);p.rect(1,46,74,1,t[4]);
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
    finish(p,L);for(const x of[9,42])lantern(p,x,81,'#ff6848',L);blade(p,68,60,'RAMEN'.slice(0,5),'#ff5048',L,{off:f===2&&s%3===0});steam(p,30,18,f,4,16);steam(p,42,17,(f+2)%4,4,16);}});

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
    mass(p,10,74,112,96,r,{d:20,rim:t,fl:W('#a89ca8')});p.rect(cx-24,54,49,18,'#00000000');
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
    const tube=(pts,ph)=>{let L0=0;const q=[];for(let i=1;i<pts.length;i++){const[a,c]=pts[i-1],[d,e]=pts[i],n=Math.max(Math.abs(d-a),Math.abs(e-c));for(let k=0;k<n;k++)q.push([a+(d-a)*k/n,c+(e-c)*k/n]);}
      q.forEach(([x,y])=>p.ell(x,y,2.6,2.6,'#78a8b8'));q.forEach(([x,y])=>p.ell(x,y,1.6,1.6,L?E('#a0e8f0'):'#c0ecf4'));q.forEach(([x,y])=>p.set(x-1,y-1,'#ffffff'));void L0;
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
    invader(p,37,8+(f&1?0:2),3,f>>1,L?E('#60f8a0'):'#48c880');for(const u of[49,58])p.rect(u,17+(f&1?0:2),0,0,ink);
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
    for(const x of[34,107])for(let i=0;i<1;i++){win(p,x,92,14,9,r,L,hash2(x,1),{fr:t,arch:false});win(p,x,109,14,10,r,L,hash2(x,2),{fr:t});}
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
  over(g,x,y,t){const L=cityLight(null);if(!L)return;const px=x+72+Math.sin(t*.008)*150,py=y+66+Math.sin(t*.013)*26,sx=x+72,sy=y-228;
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
    for(const x of[26,56-8+4,108,130]){void x;}for(const x of[20,43,115,138]){crate(p,x,232,11,3,9,ramp('#3c7c64'));crate(p,x+1,243,9,1,5,r);}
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
city('car',{w:3,h:2,size:[52,36],variants:8,glow:beams(48),art(p,o,s,f,L){car(p,ramp(o.color||PAINT[s%8]),L,34);if(o.dir==='right')flip(p);finish(p,L);}});
/** taxi: chequered, with a roof light. NAV drives one of these, somewhere */
city('taxi',{w:3,h:2,size:[52,42],glow:o=>beams(48)(o).concat({x:24,y:-34,r:20,c:'#fff0a0'}),art(p,o,s,f,L){const b=40;p.rect(17,3,21,8,'#403850');car(p,ramp(o.color||'#f8c030'),L,b,{driver:'#58b088'});
  for(let i=0;i<46;i++)for(let j=0;j<4;j++)if((i>>1)+(j>>1)&1)p.set(3+i,b-13+j,'#38304c');else p.set(3+i,b-13+j,'#fff4e0');p.ell(12,b-5,6,6,ramp('#f8c030')[0]);p.ell(39,b-5,6,6,ramp('#f8c030')[0]);wheel(p,12,b-5);wheel(p,39,b-5);if(o.dir==='right')flip(p);finish(p,L);
  const x=o.dir==='right'?14:17;p.rect(x+1,4,19,7,L?E('#fff0a8'):'#fff4d8');txt(p,'TAXI',x+10.5,5,'#a03850');}});
/** swatco_van: spotless, with a bug detector on the roof */
city('swatco_van',{w:3,h:2,size:[56,48],glow:beams(48),frames:4,fps:3,art(p,o,s,f,L){const b=46,r=COLD,g=carGlass(L);
  p.poly([[3,28],[10,15],[52,15],[52,40],[1,40],[1,31]],r[3]);p.rect(11,14,41,3,r[4]);p.rect(49,17,3,23,r[1]);p.rect(1,36,51,5,r[2]);p.rect(1,33,51,2,RED);p.rect(1,35,51,1,'#902848');
  p.poly([[5,27],[11,18],[18,18],[18,27]],g[1]);p.line(11,19,7,26,g[2]);p.line(13,19,9,26,g[2]);p.ell(14,24,1.8,2.4,'#5a4060');p.rect(12,20,5,2,'#e8eef4');p.rect(20,17,1,22,r[1]);p.rect(22,28,3,1,r[1]);
  p.rect(0,38,53,3,'#8894ac');p.rect(0,41,53,1,'#4c4860');p.rect(1,29,3,4,L?E('#fff4b0'):'#fff4c8');p.rect(51,28,2,5,L?E('#ff5058'):'#d83848');p.ell(12,40,6.4,6.4,r[0]);p.ell(41,40,6.4,6.4,r[0]);wheel(p,12,41);wheel(p,41,41);
  p.rect(28,9,12,5,'#5c6880');p.rect(28,9,12,1,'#a8b4c8');p.rect(33,5,2,4,'#5c6880');const w=[5,3,1,3][f];p.ell(34,4,w,3,r[2]);p.ell(34,4,Math.max(.5,w-1),2,INKC); // detector dish turns
  if(o.dir==='right')flip(p);finish(p,L);swatLogo(p,o.dir==='right'?20:35,24,8);p.rect(o.dir==='right'?18:36,10,2,2,E(f&1?'#ff5060':'#802840'));}});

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
})();
