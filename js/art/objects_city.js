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
  if(d.glow){const over=d.over;d.over=(g,x,y,t,o)=>{
    if(!o.o.light)Object.defineProperty(o.o,'light',{value:d.glow(o.o,o.seed),configurable:true}); // hidden from the cache key
    if(over)over(g,x,y,t,o);};}
  return defObj(id,d);
}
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
    for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=8)if(i>4&&i<w-12&&hash2(i,j,x)<.07)p.rect(x+i+((j>>2&1)?0:4)-4,y+j,7,3,l);}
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
  light:[{x:40,y:-14,r:44,c:'#ffd890'},{x:48,y:-62,r:52,c:'#c8a070',a:.6},{x:48,y:-122,r:46,c:'#c8a888',a:.55},{x:50,y:-180,r:22,c:'#ff7080',a:.8}],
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
  glow:(o,s)=>[{x:52,y:-14,r:42,c:'#ffd890'},{x:78,y:-84,r:44,c:o.sign2||['#ff70c0','#60e8ff','#ffd050','#80ffb0'][s%4],a:.9},{x:30,y:-70,r:46,c:'#c8a070',a:.6},{x:34,y:-130,r:44,c:'#c8a888',a:.55},{x:40,y:-188,r:44,c:'#ffe0a0',a:.9}],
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
    finish(p,L);blade(p,78,64,o.sign||pal[2],o.neon||c,L);}});

const TC=[['#b86850','#e8d4b0','#58a8a8'],['#7888b0','#f0e0c8','#e88858'],['#a86878','#d8e0d0','#7888d0']];
/** tower_c: two buildings grown together: a tall brick half with a water tank, a low half with a roof garden */
city('tower_c',{w:7,h:4,doorX:3,size:[120,196],variants:3,
  light:[{x:22,y:-14,r:36,c:'#ffd890'},{x:90,y:-14,r:40,c:'#ffd890'},{x:30,y:-80,r:54,c:'#c8a070',a:.6},{x:88,y:-70,r:46,c:'#c8a070',a:.6},{x:86,y:-112,r:34,c:'#ffd898',a:.8}],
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
})();
