'use strict';
// ─────────────────────────────────────────────────────────────
// objects_village.js — buildings and street furniture for the small towns:
// Mosswick (meadow), Lilyport (stilts over water), Sporeham (giant
// mushrooms) and the hive meadow. Everything is built from one painter's
// toolkit: roofs, walls, windows, doors, chimneys, signs.
//
// Options every building takes: roof, wall, doorCol, trim ('#hex'), v (0-2,
// picks flowers/ivy/details; otherwise chosen from the map position) and
// lit (true/false forces the windows on or off).
// Windows light up by themselves on dusk/night/neon/cave maps.
// `door:` is always the exit; the paint colour of the door is `doorCol`.
// doorX is Math.floor(w/2) for every building.
// ─────────────────────────────────────────────────────────────
(function(){

// ══ 1. COLOUR ═════════════════════════════════════════════════
const mix=(a,b,t)=>mix32(a,b,t);
/** Gentle ramp for walls: shadows stay readable instead of going black. Near-whites shade to cool grey. */
const soft=(h,c=.5)=>{const[r,g,b]=hexRGB(h);return Math.min(r,g,b)>214?[mix(h,'#6c6090',.3+c*.4),mix(h,'#8c80a8',.18+c*.24),h,mix(h,'#ffffff',.6),'#ffffff']:Math.max(r,g,b)<190?ramp(h,{contrast:c}):ramp(h,{contrast:c}).map((q,i)=>i<2?mix(q,mix(h,'#5c4878',(i?.55:1)*c),.55):q);};
/** Painted woodwork (frames, barge boards): white-ish on top, warm brown line round it. */
const trimR=h=>[mix(h,'#5c3a34',.8),mix(h,'#a07c70',.55),mix(h,'#c8aca0',.3),h,mix(h,'#ffffff',.6)];
const SHADE='#2a2050';                       // colour that shadows lean toward
const WOOD='#a8703c',IRON='#4a4a64',STONE='#b8b0b0',LEAF='#4f9e48';
const BLOOMS=['#f06078','#f8d048','#c088f0','#f8f8f0','#f89850','#68a8f0'];

// ══ 2. REGISTERING ════════════════════════════════════════════
/** Is the current map dark enough for lamps and windows to be on? */
function lampsOn(){
  const m=typeof World!=='undefined'&&World.map;if(!m)return false;
  const l=typeof m.light==='function'?m.light():m.light;
  if(!l||l==='day'||l==='dream'||l==='ship')return false;
  if(l[0]==='#'){const[r,g,b]=hexRGB(l);return r+g+b<580;}
  return true;
}
let probing=null;                            // while set, glow() collects light positions
const glow=(x,y,r=26,c='#ffcf80',a=.8)=>{if(probing)probing.push({x,y,r,c,a});};
const artKey=o=>JSON.stringify(o,(k,v)=>k==='door'||k==='text'||k==='if'||k==='talk'||typeof v==='function'?undefined:v);

/** Register a sprite with
 *   paint(p,o,{lit,v})   the still picture (painted once and remembered)
 *   live(p,o,f,lit)      optional: what moves, painted on top for each frame
 *  Lamps call glow() while painting, and those spots become the object's light. */
function thing(id,d){
  const def=Object.assign({variants:3},d),[W,H]=d.size,stills=new Map(),pics=[new Map(),new Map()];
  const still=(p,o,lit,v)=>{const k=lit+'|'+v+'|'+artKey(o);let s=stills.get(k);if(!s){d.paint(p,o,{lit,v});p.at().unclip();p.behind=false;s=p.d.slice();if(d.live)stills.set(k,s);}else p.d.set(s);};
  def.art=(p,o,seed,f)=>{const lit=o.lit===undefined?lampsOn():!!o.lit,v=(o.v===undefined?seed:o.v)%3;still(p,o,lit,v);if(d.live){d.live(p,o,f,lit,v);p.at().unclip();p.behind=false;}};
  // the engine keeps finished pictures in def._c: hand it one shelf for day and one for lamplight
  Object.defineProperty(def,'_c',{get:()=>pics[lampsOn()?1:0]});
  if(!d.light&&d.glows!==false)Object.defineProperty(def,'light',{get(){
    if(!def._l){probing=[];d.paint(new Px(W,H),{},{lit:true,v:0});const ox=(d.w*TS-W)/2+(d.ox||0);def._l=probing.map(q=>Object.assign(q,{x:q.x+ox,y:q.y-H+(d.oy||0)}));probing=null;}
    if(!def._l.length)return null;
    // at dusk the world is still bright, so the same lamps would burn white: turn them down
    const m=World.map,l=m&&(typeof m.light==='function'?m.light():m.light);if(l==='dusk')return def._dusk||(def._dusk=def._l.map(q=>Object.assign({},q,{a:q.a*.35})));return def._l;}});
  return defObj(id,def);
}
/** A building: same as thing(), door in the middle column. */
const building=(id,d)=>thing(id,Object.assign({doorX:Math.floor(d.w/2),oy:3},d));

// ══ 3. TOOLKIT ════════════════════════════════════════════════
/** Darken what is already painted in a rectangle (shadows on walls and roofs). */
function dim(p,x,y,w,h,t=.3){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const v=p.get(i,j);if(v>>>24===255)p.set(i,j,mixPx(v,t));}}
const mixPx=(v,t)=>rgbHex(lerp(v&255,42,t),lerp((v>>8)&255,32,t),lerp((v>>16)&255,80,t));
/** Soft see-through shadow on the ground, painted behind the finished sprite. */
function ground(p,cx,cy,rx,ry){p.behind=true;p.ell(cx,cy,rx,ry,'#1c164050');p.behind=false;}
/** The shadow a building throws to its right, plus a contact line under it. */
function castShadow(p,x0,x1,yb,h=22){p.behind=true;for(let j=0;j<h;j++)for(let i=0;i<5-(j>h-4?j-(h-4):0);i++)p.set(x1+i,yb-j+1,'#1c164048');p.rect(x0+1,yb+1,x1-x0+3,2,'#1c164058');p.behind=false;}

// ── wall materials: (column, row, ramp, x, y) → colour ──
const MAT={
  plaster(i,j,r){const h=hash2(i>>2,j>>1,3);return h<.035?r[3]:h>.975?mix(r[2],r[1],.3):r[2];},
  plank(i,j,r){const v=j%5,row=(j/5)|0;if(v===4)return r[1];if((i+row*17)%31===0)return r[1];return v===0?r[3]:r[2];},
  vplank(i,j,r){const u=i%6;return u===5?r[1]:u===0?r[3]:hash2(i/6|0,j>>2,2)<.08?mix(r[2],r[1],.4):r[2];},
  brick(i,j,r){const v=j%4,row=(j/4)|0,u=(i+(row&1)*4)%8;if(v===3||u===7)return mix(r[1],r[2],.3);const h=hash2(((i+(row&1)*4)/8)|0,row,7);return h<.16?r[3]:h>.86?mix(r[2],r[1],.5):v===0?mix(r[2],r[3],.5):r[2];},
  stone(i,j,r){const row=(j/6)|0,v=j%6,s=9+Math.floor(hash2(row,2)*3),c=Math.floor((i+row*5)/s),u=(i+row*5)%s;if(v===5||u===s-1)return r[1];if(v===0||u===0)return r[3];return hash2(c,row,9)>.7?mix(r[2],r[1],.35):r[2];},
  log(i,j,r){const v=j%7;return[r[3],r[4],r[3],r[2],r[2],r[1],r[0]][v];},
};
/** Front wall. (x,y) top-left, yb = first row below the wall. kind = MAT name */
function wall(p,x,y,w,yb,col,kind='plaster',o={}){
  const r=soft(col,kind==='log'?.75:.5),h=yb-y;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let c=MAT[kind](i,j,r);
    if(j<(o.eave===undefined?5:o.eave))c=mix(c,SHADE,j<3?.42:.22);else if(i>=w-2)c=mix(c,SHADE,.16);
    p.set(x+i,y+j,c);}
}
/** Low stone footing along the bottom of a wall. */
function footing(p,x,yb,w,h=5,col=STONE){const r=soft(col,.7);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+(j>2?5:0))%9;p.set(x+i,yb-h+j,j===0?r[4]:j===h-1?r[1]:(u===8||(j===2&&h>4))?r[1]:r[2]);}}
/** Wooden beam (upright, level or diagonal). */
function beam(p,x0,y0,x1,y1,t=3,col='#8a5636'){const r=ramp(col);if(x0===x1){p.rect(x0,y0,t,y1-y0,r[2]);p.rect(x0,y0,1,y1-y0,r[3]);p.rect(x0+t-1,y0,1,y1-y0,r[1]);}else if(y0===y1){p.rect(x0,y0,x1-x0,t,r[2]);p.rect(x0,y0,x1-x0,1,r[3]);p.rect(x0,y0+t-1,x1-x0,1,r[1]);}else{for(let k=0;k<t;k++)p.line(x0+k,y0,x1+k,y1,k===0?r[3]:k===t-1?r[1]:r[2]);}}

// ── roofs ──
/** Colour of one roof tile pixel. Rows of rounded shingles, a few lighter and darker ones. */
function shingle(x,y,r,row=6,tile=8){
  const j=Math.floor(y/row),v=((y%row)+row)%row,sx=x+(j&1)*(tile>>1)+800,i=Math.floor(sx/tile),u=sx%tile;
  if(v===0)return r[1];
  if(v===row-1)return u===0||u===tile-1?r[0]:u<3?r[3]:r[2];
  if(u===0&&v>=row-3)return r[1];
  const h=hash2(i,j,21),b=h<.13?r[3]:h>.88?mix(r[2],r[1],.5):r[2];
  return v===1?mix(b,r[1],.35):u===1||u===2?mix(b,r[3],.55):b;
}
const ROWS={
  shingle,
  /** Straw in thick layers with ragged edges. */
  thatch(x,y,r){const e=y+Math.floor(hash2(x>>1,0,5)*3),j=Math.floor(e/11),v=((e%11)+11)%11;if(v===0)return r[0];if(v===10)return r[4];const h=hash2(x,j,6);return h<.16?r[1]:h>.8?r[3]:v<3?r[1]:v>7?mix(r[2],r[3],.6):r[2];},
  /** Long boards running down the slope. */
  board(x,y,r){const u=((x%7)+7)%7,i=Math.floor(x/7);if(u===0)return r[1];if(((y+i*13)%26+26)%26===0)return r[0];return u===1?r[3]:hash2(i,y>>3,4)<.12?mix(r[2],r[1],.5):r[2];},
};
/** Roof slope facing us. Edges run from (xl0,xr0) at y0 to (xl1,xr1) at y1 with a storybook flare. */
function slope(p,{y0,y1,xl0,xr0,xl1,xr1,r,kind='shingle',flare=.45}){
  const f=ROWS[kind],n=y1-y0;
  for(let y=y0;y<y1;y++){const t=(y-y0)/n,k=t*(1-flare)+t*t*flare,a=Math.round(lerp(xl0,xl1,k)),b=Math.round(lerp(xr0,xr1,k));
    for(let x=a;x<=b;x++){let c=f(x-46,y-y1,r);if(x-a<2)c=mix(c,r[4],.55);else if(b-x<3)c=mix(c,r[0],.4);else if(t<.2&&kind!=='thatch')c=mix(c,r[4],.18);p.set(x,y,c);}}
}
/** Ridge tiles along the top of a slope. */
function ridge(p,x0,x1,y,r){for(let x=x0;x<=x1;x++){const u=(x-x0)%7;p.set(x,y,r[4]);p.set(x,y+1,u===6?r[1]:r[3]);p.set(x,y+2,u===6?r[1]:r[2]);p.set(x,y+3,r[0]);}}
/** The thick lower edge of a roof: a trim board and a dark line under it. */
function eave(p,x0,x1,y,r,trim){const t=trim?trimR(trim):r;for(let x=x0;x<=x1;x++){p.set(x,y,t[4]);p.set(x,y+1,t[2]);p.set(x,y+2,r[0]);}}
/** Gable end facing us, with its own little roof running back into the house.
 *  cx,apex: peak of the front edge · eaveY,hw: where the edges end · back: how far the ridge runs back */
function gable(p,{cx,apex,eaveY,hw,back=14,r,kind='shingle',trim='#fff4dc',face}){
  const h=eaveY-apex,edge=x=>{const t=Math.min(1,Math.abs(x-cx)/hw);return apex+h*(t*.86+t*t*.14);};
  if(face)for(let x=cx-hw+3;x<=cx+hw-3;x++)for(let y=Math.ceil(edge(x));y<eaveY;y++)p.set(x,y,face(x,y));
  // the two planes, seen running back up to the ridge
  for(let x=cx-hw;x<=cx+hw;x++){const t=Math.abs(x-cx)/hw,yb=Math.round(edge(x)),yt=Math.round(yb-back*(1-t*.92)-2),left=x<cx;
    for(let y=yt;y<=yb;y++){const u=(hw-Math.abs(x-cx))%6,j=Math.floor((hw-Math.abs(x-cx))/6);let c;
      if(kind==='thatch')c=ROWS.thatch(y-yb,Math.abs(x-cx)-hw,r);else c=u===5?r[1]:u===0?r[3]:(y-yb+j*4+80)%9===0?r[1]:r[2];
      c=mix(c,left?r[3]:r[0],left?.25:.36);if(x===cx)c=r[4];else if(y===yt)c=r[1];p.set(x,y,c);}}
  // barge boards
  const t=trimR(trim);for(let x=cx-hw;x<=cx+hw;x++){const yb=Math.round(edge(x)),l=x<=cx;p.set(x,yb,t[4]);p.set(x,yb+1,l?t[3]:t[2]);p.set(x,yb+2,t[1]);p.set(x,yb+3,face?mix(t[0],SHADE,.5):r[0]);}
}

// ── windows, doors, trimmings ──
/** Glass that is sky blue by day and lamp-lit at night. */
function glass(p,x,y,w,h,lit){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let c;
    if(lit)c=j<h*.35?'#ffe898':j<h*.75?'#ffd468':'#f8b048';
    else{c=j<h*.4?'#9cd4f4':j<h*.75?'#78b8e8':'#5c98d4';const d=(i+j-Math.floor(w*.45));if(d===0||d===1)c='#d8f2ff';}
    p.set(x+i,y+j,c);}
}
/** Window. o:{frame,box:flower colour,shutter:'#hex',curtain:'#hex',round,cross:false,lit,sill,noglow} */
function win(p,x,y,w,h,o={}){
  const f=trimR(o.frame||'#fff4dc');
  if(o.shutter){const s=ramp(o.shutter);for(const sx of[x-5,x+w+1])for(let j=-1;j<h+1;j++)for(let i=0;i<4;i++)p.set(sx+i,y+j,i===0?s[3]:i===3?s[1]:j%2?s[1]:s[2]);}
  if(o.round){p.ell(x+w/2-.5,y+h/2-.5,w/2+1.4,h/2+1.4,f[0]);p.ell(x+w/2-.5,y+h/2-.5,w/2+.6,h/2+.6,f[3]);const q=new Px(w,h);q.ell(w/2-.5,h/2-.5,w/2-.6,h/2-.6,'#000');const g=new Px(w,h);glass(g,0,0,w,h,o.lit);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(q.d[j*w+i])p.set(x+i,y+j,g.d[j*w+i]);}
  else{p.rect(x-2,y-2,w+4,h+4,f[0]);p.rect(x-1,y-1,w+2,h+2,f[3]);p.rect(x-1,y-1,w+2,1,f[4]);p.rect(x+w,y,1,h+1,f[1]);glass(p,x,y,w,h,o.lit);p.rect(x,y,w,1,mix(o.lit?'#ffe898':'#78b8e8',SHADE,.35));}
  if(o.curtain){const c=soft(o.curtain,.6);for(let j=0;j<h-1;j++){const n=Math.max(1,Math.round((w*.3)*(1-j/h*.7)));for(let i=0;i<n;i++){p.set(x+i,y+j,i===n-1?c[1]:c[3]);p.set(x+w-1-i,y+j,i===n-1?c[1]:c[2]);}}}
  if(o.cross!==false){const m=f[2],cx=x+(w>>1)-(w%2?0:1),cy=y+(h>>1)-1;p.rect(cx,y,w%2?1:2,h,m);p.rect(x,cy,w,1,m);p.set(cx,cy,f[4]);}
  if(o.sill!==false&&!o.round){p.rect(x-3,y+h+1,w+6,1,f[4]);p.rect(x-3,y+h+2,w+6,1,f[1]);}
  if(o.box)flowerBox(p,x-2,y+h+1,w+4,o.box);
  if(!o.noglow)glow(x+w/2,y+h/2,Math.max(18,w*1.6+8));
}
/** Row of flowers in a wooden box. */
function flowerBox(p,x,y,w,col,wood=WOOD){
  const r=ramp(wood),g=ramp(LEAF),c=ramp(col);p.rect(x,y+1,w,4,r[2]);p.rect(x,y+1,w,1,r[3]);p.rect(x,y+4,w,1,r[1]);
  for(let i=0;i<w;i++){const h=hash2(i,w,4);p.set(x+i,y,g[h<.5?2:3]);if(h<.7)p.set(x+i,y-1,g[h<.3?3:2]);p.set(x+i,y+1,h<.45?g[1]:h<.6?g[2]:r[3]);}
  for(let i=1;i<w-1;i+=3){const u=i+(hash2(i,3)<.5?0:1),d=hash2(i,9)<.5?-1:-2;p.set(x+u,y+d,c[4]);p.set(x+u+1,y+d,c[2]);p.set(x+u,y+d+1,c[3]);p.set(x+u+1,y+d+1,c[2]);}
}
/** Front door. cx = centre column, yb = first row below the wall. o:{w,h,col,arch,glass,lit,step} */
function door(p,cx,yb,o={}){
  const w=o.w||12,h=o.h||20,x=cx-(w>>1),y=yb-h,f=trimR(o.frame||'#fff0d4'),r=ramp(o.col||'#b8503c'),cut=o.arch===false?0:3;
  const inArch=(i,j,W)=>!cut||j>=cut||Math.abs(i-(W-1)/2)<=(W/2-cut)+Math.sqrt(Math.max(0,cut*cut-(cut-j-.5)*(cut-j-.5)));
  for(let j=-3;j<h;j++)for(let i=-3;i<w+3;i++){if(!inArch(i+3,j+3,w+6))continue;p.set(x+i,y+j,i===-3||i===w+2||j===-3?f[0]:i===-2||j===-2?f[4]:i>=w?f[1]:f[2]);}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!inArch(i,j,w)){p.set(x+i,y+j,f[1]);continue;}let c=i===0?r[3]:i===w-1?r[1]:r[2];if(j===0)c=r[1];p.set(x+i,y+j,c);}
  if(o.glass!==false){const gw=w-6,gh=o.glassH||6;p.rect(x+2,y+3,w-4,gh+2,r[0]);glass(p,x+3,y+4,gw,gh,o.lit);p.rect(x+(w>>1)-(w%2?0:1),y+4,w%2?1:2,gh,r[1]);}
  for(const j of[13]){p.rect(x+2,y+j,w-4,h-j-2,r[1]);p.rect(x+3,y+j+1,w-5,h-j-3,r[2]);p.rect(x+3,y+j+1,w-5,1,r[3]);}
  p.rect(x+w-3,y+11,2,2,'#f8d860');p.set(x+w-3,y+11,'#fffbd0');p.set(x+w-2,y+13,r[0]);
  if(o.step!==false){const s=soft(o.stepCol||STONE,.8);p.rect(x-3,yb-1,w+6,1,s[4]);p.rect(x-4,yb,w+8,2,s[3]);p.rect(x-4,yb+1,w+8,1,s[1]);}
  if(o.lit!==undefined&&o.glass!==false)glow(cx,yb-6,24);
}
/** Little iron wall lantern. */
function lantern(p,x,y,lit){const r=ramp(IRON);p.rect(x,y,4,1,r[1]);p.rect(x+1,y-1,2,1,r[2]);p.rect(x,y+1,4,4,lit?'#ffe890':'#f0e0b0');p.set(x+1,y+2,'#ffffff');p.rect(x+3,y+1,1,4,lit?'#f8b048':'#c8b890');p.rect(x,y+5,4,1,r[1]);if(lit){p.set(x-1,y+3,'#ffe89080');p.set(x+4,y+3,'#ffe89080');}glow(x+2,y+3,30,'#ffc870',.8);}
/** Brick chimney. Top-left at (x,y); smoke comes out of (x+w/2,y). */
function chimney(p,x,y,w,h,col='#b86850'){const r=soft(col,.75);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let c=MAT.brick(i,j,r);if(i>=w-3)c=mix(c,SHADE,.28);p.set(x+i,y+j,c);}
  const s=soft('#cfc4bc',.8);p.rect(x-1,y,w+2,3,s[3]);p.rect(x-1,y,w+2,1,s[4]);p.rect(x-1,y+2,w+2,1,s[1]);p.rect(x+1,y,w-2,1,s[0]);}
/** Smoke for live(): f of n frames. */
function smoke(p,x,y,f,n=8,tint='#ffffff'){for(let k=0;k<3;k++){const t=((f/n+k)/3),yy=y-2-t*Math.min(22,y-6),xx=x+Math.sin(t*5+1)*3*t+t*5,s=1.3+t*3,a=['f0','d8','b0','80','48'][Math.min(4,Math.floor(t*5))];p.ell(xx+.6,yy+.8,s,s*.85,mix(tint,'#8878a8',.35)+a);p.ell(xx,yy,s*.8,s*.7,tint+a);}}
/** Striped, scalloped shop awning. */
function awning(p,x,y,w,h,col,col2='#fff8ec',s=6){const a=soft(col,.8),b=soft(col2,.6);
  for(let j=0;j<h+2;j++)for(let i=0;i<w;i++){const k=Math.floor(i/s),u=i%s,r=k&1?b:a;if(j>=h&&(u===0||u===s-1)||(j===h+1&&(u<2||u>s-3)))continue;p.set(x+i,y+j,j===0?r[4]:j<h-3?r[3-(j>h*.55?1:0)]:j===h-3?r[1]:r[2]);}
  for(let i=0;i<w;i++)p.set(x+i,y-1,a[0]);}
/** Creeper climbing a wall: a few leafy clumps. */
function ivy(p,pts,flower){const g=ramp(LEAF);for(const[x,y,s]of pts){p.ball(x,y,s,s*.85,g,{dither:.5});}for(const[x,y,s]of pts){p.set(x-1,y-1,g[4]);p.set(x+1,y+1,g[1]);if(flower&&hash2(x,y)<.7){p.set(x+(s>3?1:0),y-1,flower);p.set(x-1,y+1,flower);}}}
/** Rounded garden shrub at the foot of a wall. */
function shrub(p,x,y,rx,ry,flower,col=LEAF){const g=ramp(col);p.ball(x,y,rx,ry,g,{dither:.55});p.ball(x-rx*.45,y+ry*.25,rx*.6,ry*.7,g,{dither:.55});p.ball(x+rx*.5,y+ry*.3,rx*.55,ry*.65,g,{dither:.55});
  if(flower)for(const[a,b]of[[-.5,-.2],[.15,-.55],[.6,.1],[-.1,.35]]){const X=Math.round(x+a*rx),Y=Math.round(y+b*ry);p.set(X,Y,flower);p.set(X+1,Y,flower);p.set(X,Y-1,mix(flower,'#ffffff',.5));}}

/** Oak barrel standing on (cx,yb). */
function cask(p,cx,yb,o={}){const w=o.w||5,h=o.h||13,r=ramp(o.col||'#a8703c'),i=soft(IRON,.8);
  for(let y=0;y<h;y++){const b=Math.round(w-1+Math.sin(y/(h-1)*Math.PI)*1.4);for(let x=-b;x<=b;x++){const u=(x+b)/(2*b);p.set(cx+x,yb-h+y,(x+40)%3===0?r[1]:r[u<.3?3:u<.7?2:1]);}if(y===2||y===h-4)for(let x=-b;x<=b;x++)p.set(cx+x,yb-h+y,i[x<-b*.3?3:x<b*.4?2:1]);}
  p.ell(cx,yb-h,w-1,1.8,r[0]);p.ell(cx,yb-h,w-2,1,o.fill||r[3]);}

// ── signs ──
const FONT={A:'.#./#.#/###/#.#/#.#',B:'##./#.#/##./#.#/##.',C:'.##/#../#../#../.##',D:'##./#.#/#.#/#.#/##.',E:'###/#../##./#../###',F:'###/#../##./#../#..',G:'.##/#../#.#/#.#/.##',H:'#.#/#.#/###/#.#/#.#',
  I:'#/#/#/#/#',J:'..#/..#/..#/#.#/.#.',K:'#.#/#.#/##./#.#/#.#',L:'#../#../#../#../###',M:'#...#/##.##/#.#.#/#...#/#...#',N:'#..#/##.#/#.##/#..#/#..#',O:'.#./#.#/#.#/#.#/.#.',P:'##./#.#/##./#../#..',Q:'.#./#.#/#.#/.#./..#',R:'##./#.#/##./#.#/#.#',
  S:'.##/#../.#./..#/##.',T:'###/.#./.#./.#./.#.',U:'#.#/#.#/#.#/#.#/###',V:'#.#/#.#/#.#/#.#/.#.',W:'#...#/#...#/#.#.#/#.#.#/.#.#.',X:'#.#/#.#/.#./#.#/#.#',Y:'#.#/#.#/.#./.#./.#.',Z:'###/..#/.#./#../###',
  0:'###/#.#/#.#/#.#/###',1:'.#/##/.#/.#/.#',2:'##./..#/.#./#../###',3:'##./..#/.#./..#/##.','!':'#/#/#/./#','-':'../../##/../..',"'":'#/#/././.',' ':'../../../../..'};
/** Tiny 5-pixel-high lettering (k = pixel size). Returns the x after the last letter. */
function word(p,x,y,s,c,k=1){for(const ch of s){const g=(FONT[ch]||FONT[' ']).split('/');g.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')p.rect(x+i*k,y+j*k,k,k,c);});x+=(g[0].length+1)*k;}return x-k;}
const wordW=(s,k=1)=>[...s].reduce((a,c)=>a+((FONT[c]||FONT[' ']).indexOf('/')+1)*k,0)-k;
/** The same, centred on cx. */
const label=(p,cx,y,s,c,k=1)=>word(p,Math.round(cx-wordW(s,k)/2),y,s,c,k);
/** 9×8 pictures for hanging signs. a=ink, b=second colour, w=white */
const ICON={
  bread:['..aaaaa..','.abbbbba.','abwbwbwba','abbbbbbba','abbbbbbba','.aaaaaaa.'],
  net:['..aaa....','.awwwa...','awawawa..','.awawa...','..aaaa...','.....ab..','......ab.','.......ab'],
  bag:['...aaa...','..a...a..','.aaaaaaa.','abbbbbbba','abbwwbbba','abbbbbbba','.aaaaaaa.'],
  fish:['.........','..aaaa..a','.abbbbaba','awbbbbbba','.abbbbaba','..aaaa..a'],
  bed:['a........','a.ww.....','awwwbbbba','abbbbbbba','aaaaaaaaa','a.......a'],
  honey:['.aaaaaaa.','..bbbbb..','.bwbbbbb.','.bwbbbbb.','.bbbbbbb.','..bbbbb..'],
  shroom:['..aaaaa..','.abwbbba.','abbbbwbba','aaaaaaaaa','...www...','...www...'],
  book:['.........','aaaa.aaaa','awwwawwwa','awwwawwwa','awwwawwwa','aaaaaaaaa'],
  bug:['.a.....a.','..aaaaa..','a.abababa','.abbabba.','aabbabbaa','.abbabba.','a.aaaaa.a'],
  cup:['.........','.aaaaaaa.','.abbbbbaa','.abbbbb.a','.abbbbbaa','..aaaaa..'],
  star:['....b....','...bbb...','bbbbbbbbb','.bbbbbbb.','..bbbbb..','.bbb.bbb.'],
};
/** Board on an iron bracket. (x,y) = top-left of the 15×13 board. */
function hangSign(p,x,y,icon,o={}){const r=soft(o.col||'#f0d8a0',.8),i=ramp(IRON);p.rect(x-1,y-3,17,1,i[1]);p.rect(x+2,y-2,1,2,i[2]);p.rect(x+12,y-2,1,2,i[2]);p.rect(x,y,15,13,'#5a3424');p.rect(x+1,y+1,13,11,r[3]);p.rect(x+1,y+11,13,1,r[1]);p.rect(x+13,y+1,1,11,r[1]);p.sprite(x+3,y+3,ICON[icon],{a:o.a||'#7a4828',b:o.b||'#d88838',w:'#fffdf0'});}

window.VILLAGE_KIT={wall,slope,ridge,eave,gable,win,door,lantern,chimney,smoke,awning,ivy,shrub,hangSign,word,wordW,footing,beam,thing,building};

// ══ 4. HOUSES ═════════════════════════════════════════════════
/** Default colours for v 0-2, so a street of plain 'house' entries is already varied. */
const LOOKS=[
  {roof:'#d8503c',wall:'#f6e6c4',doorCol:'#3c78b8',shutter:'#4c8c60',bloom:'#f06078'},
  {roof:'#4878c8',wall:'#f4f0e6',doorCol:'#c85040',shutter:'#c85040',bloom:'#f8d048'},
  {roof:'#4c9c60',wall:'#f8dcb4',doorCol:'#a8683c',shutter:'#a8683c',bloom:'#c088f0'}];
/** Merge the map's options over a default look. */
const pickLook=(o,base,more)=>{const r=Object.assign({trim:'#fff4dc'},base,more);for(const k in o)if(o[k]!==undefined)r[k]=o[k];return r;};
const look=(o,v,more)=>pickLook(o,LOOKS[v],more);

/** Family house: wide roof with a gable wing on the left, door in the middle, smoking chimney.
 *  extra option style: 'plaster' | 'brick' | 'plank' | 'stone' */
building('house',{w:5,h:3,size:[92,116],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=look(o,v,{style:'plaster'}),r=ramp(c.roof),yb=113,wr=soft(c.wall);
    chimney(p,66,17,10,20);
    wall(p,8,74,76,yb,c.wall,c.style);footing(p,8,yb,76);
    slope(p,{y0:24,y1:74,xl0:14,xr0:78,xl1:3,xr1:89,r});ridge(p,13,79,22,r);eave(p,3,89,74,r,c.trim);
    // the wing stands a little forward and drops a shadow on the main wall
    wall(p,7,80,28,yb+1,c.wall,c.style,{eave:0});footing(p,7,yb+1,28);dim(p,35,80,3,yb-80,.3);
    gable(p,{cx:21,apex:48,eaveY:78,hw:19,back:20,r,trim:c.trim,face:()=>wr[2]});
    beam(p,8,78,35,78,3);win(p,17,62,8,8,{round:true,lit,frame:c.trim});
    win(p,14,87,14,11,{lit,box:c.bloom,shutter:c.shutter,frame:c.trim});
    door(p,46,yb,{col:c.doorCol,lit});lantern(p,56,91,lit);
    win(p,66,86,12,12,{lit,shutter:c.shutter,frame:c.trim,curtain:'#f8c8b0'});
    if(v===1)ivy(p,[[82,80,3],[80,86,3.4],[83,93,3],[81,99,3.6]],c.bloom);
    shrub(p,77,110,7,4.5,c.bloom);if(v===2)shrub(p,63,111,4,3,'#f8f8f0');
    p.outline();castShadow(p,8,84,yb);},
  live(p,o,f){smoke(p,71,16,f);}});

/** Small house: one big timbered gable facing the street. */
building('house_small',{w:4,h:3,size:[78,106],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=look(o,(v+1)%3,{style:'plaster'}),r=ramp(c.roof),yb=103,wr=soft(c.wall),wood=c.beam||'#8a5636';
    chimney(p,10,20,9,30);
    wall(p,9,66,60,yb,c.wall,c.style,{eave:0});
    gable(p,{cx:39,apex:32,eaveY:70,hw:36,back:26,r,trim:c.trim,face:()=>wr[2]});
    dim(p,9,70,3,4,.3);dim(p,66,70,3,4,.3);
    // timber frame
    beam(p,9,69,69,69,3,wood);beam(p,39,46,39,50,2,wood);beam(p,28,69,20,61,2,wood);beam(p,49,69,57,61,2,wood);
    for(const x of[9,33,66])beam(p,x,72,x,yb-5,3,wood);beam(p,12,84,33,84,2,wood);
    footing(p,9,yb,60);
    win(p,35,52,9,9,{lit,frame:c.trim});
    win(p,16,78,12,11,{lit,box:c.bloom,frame:c.trim,curtain:'#fff0f0'});
    door(p,47,yb,{col:c.doorCol,lit});lantern(p,58,82,lit);
    if(v!==1)shrub(p,63,100,6,4,c.bloom);else ivy(p,[[66,75,3],[64,81,3.2],[67,88,3],[65,95,3.6]],c.bloom);
    p.outline();castShadow(p,9,69,yb);},
  live(p,o,f){smoke(p,14.5,19,f);}});

/** Town house: brick below, overhanging timbered upper floor with a long flower box. */
building('house_tall',{w:4,h:3,size:[80,136],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=look(o,(v+2)%3,{base:'#c88468'}),r=ramp(c.roof),yb=133,wood=c.beam||'#7c4c34',wr=soft(c.wall);
    chimney(p,56,15,10,20);
    wall(p,11,98,58,yb,c.base,'brick');footing(p,11,yb,58);
    // upper floor juts out over the street on wooden brackets
    wall(p,8,64,64,96,c.wall,'plaster');
    for(const x of[8,29,49,69])beam(p,x,64,x,94,3,wood);beam(p,11,86,20,94,2,wood);beam(p,60,94,69,86,2,wood);beam(p,8,93,72,93,3,wood);
    for(const x of[12,64]){beam(p,x,96,x,101,4,wood);}dim(p,11,96,58,3,.35);
    slope(p,{y0:24,y1:64,xl0:15,xr0:64,xl1:3,xr1:76,r});ridge(p,14,65,22,r);eave(p,3,76,64,r,c.trim);
    // dormer window in the roof
    p.rect(22,40,14,14,wr[2]);win(p,25,45,8,8,{lit,frame:c.trim,sill:false});gable(p,{cx:29,apex:33,eaveY:43,hw:11,back:9,r,trim:c.trim,face:()=>wr[2]});
    win(p,15,73,10,12,{lit,frame:c.trim,curtain:'#f8c8c0'});win(p,55,73,10,12,{lit,frame:c.trim,curtain:'#f8c8c0'});
    win(p,35,73,11,12,{lit,frame:c.trim,sill:false});flowerBox(p,31,86,19,c.bloom);
    win(p,18,107,13,12,{lit,frame:c.trim,shutter:c.shutter});
    door(p,48,yb,{col:c.doorCol,lit});lantern(p,59,111,lit);
    shrub(p,16,130,5,3.6,c.bloom);
    p.outline();castShadow(p,11,69,yb,30);},
  live(p,o,f){smoke(p,61,14,f);}});

/** Column-by-column thatch: rounded top, shaggy lower edge that arches over the `brows` [[cx,halfWidth,height]] */
function thatch(p,x0,x1,yTop,yBot,r,brows=[]){
  const cx=(x0+x1)/2,hw=(x1-x0)/2;
  for(let x=x0;x<=x1;x++){const u=Math.abs(x-cx)/hw,top=yTop+(yBot-yTop)*Math.pow(u,5.5)*.8+u*u*5;let lift=0;for(const[bx,bw,bh]of brows){const d=Math.abs(x-bx)/bw;if(d<1)lift=Math.max(lift,bh*(Math.cos(d*Math.PI)*.5+.5));}
    const bot=yBot-lift+(hash2(x>>1,3)<.5?1:0)-(u>.94?2:0);
    for(let y=Math.round(top);y<=bot;y++){const e=bot-y;let c=ROWS.thatch(x,y+Math.round(lift*(1-e/(bot-top)))+3,r);const lx=(x-cx)/hw,ly=(y-top)/(bot-top);
      if(lx<-.55&&ly<.6)c=mix(c,r[4],.35);if(lx>.7)c=mix(c,r[0],.3);if(e<1)c=r[0];else if(e<3)c=x%3?r[3]:r[1];else if(e<4)c=r[1];p.set(x,y,c);}
    const b0=Math.round(yBot-lift);dim(p,x,bot+1,1,Math.max(1,b0+3-bot),.22);}
}
/** Cob cottage under a thick thatched roof, roses round the door. */
building('cottage_thatch',{w:5,h:3,size:[98,104],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=look(o,v,{roof:'#d8a850',wall:'#f8f0e0'}),r=ramp(c.roof,{contrast:.85}),yb=101;
    const s=soft(STONE,.8);p.rect(71,10,12,24,s[2]);for(let j=0;j<24;j++)for(let i=0;i<12;i++){let q=MAT.stone(i,j,s);if(i>8)q=mix(q,SHADE,.28);p.set(71+i,10+j,q);}p.rect(70,9,14,3,s[4]);p.rect(70,11,14,1,s[1]);
    wall(p,11,48,76,yb,c.wall,'plaster',{eave:0});footing(p,11,yb,76,6,'#b8aca0');
    for(const x of[11,36,59,84])beam(p,x,50,x,yb-6,3,'#9a6844');
    thatch(p,4,93,20,68,r,[[24,17,15],[73,17,15]]);
    // plaited ridge
    for(let x=18;x<=79;x++){const y=17+Math.round(Math.pow(Math.abs(x-48.5)/31,2)*2);const z=(x-18)%8;p.rect(x,y,1,5,z<4?r[4]:r[3]);p.set(x,y+5,z===0||z===7?r[0]:r[2]);p.set(x,y+6,z>1&&z<6?r[1]:r[0]);if(z===3)p.set(x,y+3,r[1]);}
    win(p,18,63,13,14,{lit,frame:c.trim,box:c.bloom,curtain:'#fff4f4'});win(p,67,63,13,14,{lit,frame:c.trim,box:c.bloom,curtain:'#fff4f4'});
    door(p,49,yb,{col:c.doorCol,lit,w:13,h:22,frame:'#c89868'});lantern(p,61,79,lit);
    ivy(p,[[39,98,3],[38,91,3],[39,84,3],[41,78,3],[46,75,2.6],[52,75,2.6],[57,77,3],[58,97,2.6]],c.bloom);
    shrub(p,21,98,7,4.5,'#f8f8f0');shrub(p,77,98,8,5,c.bloom);
    p.outline();castShadow(p,11,87,yb);},
  live(p,o,f){smoke(p,77,8,f);}});

// ══ 5. PUBLIC BUILDINGS ═══════════════════════════════════════
/** Red beetle with a white cross on its back: the Entomology Department's emblem. */
function beetleEmblem(p,cx,cy){
  p.ell(cx,cy,14,14,'#2c6c50');p.ell(cx,cy,12.6,12.6,'#f8d868');p.ell(cx,cy,11.4,11.4,'#fdfdf6');p.ring(cx,cy,11.4,11.4,'#d4e4dc');
  for(const s of[-1,1])for(const[a,b,c,d]of[[4,-3,9,-6],[5,1,10,1],[4,5,8,8]])p.path([[cx+s*a,cy+b],[cx+s*(c-1),cy+(b+d)/2],[cx+s*c,cy+d]],'#6c2438');
  for(const s of[-1,1])p.path([[cx+s*1,cy-7],[cx+s*3,cy-10],[cx+s*5,cy-9]],'#6c2438');
  p.ball(cx,cy-5.5,3.6,2.6,'#8c3048');p.ball(cx,cy+2,6,7,'#e4485c',{spec:true});p.line(cx,cy-4,cx,cy+8,'#a82c44');
  p.rect(cx-1,cy-1,3,7,'#ffffff');p.rect(cx-3,cy+1,7,3,'#ffffff');
}
/** Glass double doors with a warm lobby behind them. */
function glassDoors(p,cx,yb,w,h,lit,frame='#f4faf6'){const f=trimR(frame),x=cx-(w>>1);p.rect(x-2,yb-h-2,w+4,h+2,f[0]);p.rect(x-1,yb-h-1,w+2,h+1,f[3]);
  for(const s of[0,1]){const X=x+s*(w>>1),W=(w>>1);glass(p,X+1,yb-h+1,W-2,h-2,lit);p.rect(X,yb-1,W,1,f[2]);p.rect(X+(s?0:W-1),yb-h,1,h,f[1]);p.rect(X+1,yb-6,W-2,1,f[3]);p.rect(X+(s?2:W-3),yb-13,1,5,'#d8a838');}
  glow(cx,yb-10,44,'#fff0c0',.8);}

/** ENTOMOLOGY DEPARTMENT: white clinic, green roofs, a beetle where the red cross should be,
 *  one window with a greenish glow, and a dish on the roof that nobody will explain. */
building('hospital_dept',{w:9,h:4,size:[156,142],frames:8,fps:4,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#3f9e6c',wall:'#f2f6f2',trim:'#ffffff'}),r=ramp(c.roof),yb=139,teal='#58b8a8';
    // wings
    for(const x of[8,102]){wall(p,x,90,46,yb,c.wall,'plaster');p.rect(x,120,46,2,teal);p.rect(x,122,46,1,mix(teal,SHADE,.4));footing(p,x,yb,46,6,'#a8b8b4');}
    slope(p,{y0:62,y1:92,xl0:16,xr0:60,xl1:3,xr1:60,r});slope(p,{y0:62,y1:92,xl0:96,xr0:140,xl1:96,xr1:152,r});
    ridge(p,15,60,60,r);ridge(p,96,141,60,r);eave(p,3,58,92,r,c.trim);eave(p,98,152,92,r,c.trim);
    win(p,14,102,13,14,{lit,frame:c.trim,curtain:'#d8f0e8'});win(p,34,102,13,14,{lit,frame:c.trim,curtain:'#d8f0e8'});win(p,109,102,13,14,{lit,frame:c.trim,curtain:'#d8f0e8'});
    // the odd window: something large and leafy sleeping in green light
    win(p,129,102,13,14,{lit:false,frame:c.trim,cross:false,noglow:true});p.rect(129,103,13,13,lit?'#7cf0c0':'#58b890');p.rect(129,103,13,4,lit?'#b8ffdc':'#84d4ac');p.ell(135.5,110.5,3,5,lit?'#2c8c68':'#2f7c5c');p.line(134,107,134,112,lit?'#50c090':'#4ca07c');p.line(136,106,137,109,lit?'#50c090':'#4ca07c');glow(135,109,34,'#50ffb0',.9);
    // centre block
    wall(p,49,50,58,yb+1,c.wall,'plaster');dim(p,107,96,3,yb-96,.25);footing(p,49,yb+1,58,6,'#a8b8b4');p.rect(49,97,58,2,teal);p.rect(49,99,58,1,mix(teal,SHADE,.4));
    for(const x of[49,104]){p.rect(x,55,3,79,'#ffffff');p.rect(x+2,55,1,79,'#c4d4d0');}
    slope(p,{y0:24,y1:51,xl0:56,xr0:99,xl1:44,xr1:111,r});ridge(p,55,100,22,r);eave(p,44,111,51,r,c.trim);
    win(p,54,72,8,15,{lit,frame:c.trim});win(p,94,72,8,15,{lit,frame:c.trim});
    p.ell(78,69,16,16,'#ffffff');beetleEmblem(p,78,69);
    p.rect(55,88,47,9,'#1f5c44');p.rect(56,89,45,7,'#2f8c64');label(p,78.5,90,'ENTOMOLOGY','#ffffff');
    // portico and glass doors
    glassDoors(p,78,yb,24,27,lit);
    p.rect(58,102,40,6,r[2]);p.rect(58,102,40,1,r[4]);p.rect(58,103,40,1,r[3]);p.rect(58,107,40,1,r[0]);p.rect(57,108,42,2,'#ffffff');p.rect(57,110,42,1,'#a8bcb8');dim(p,62,111,32,3,.35);
    for(const x of[59,93]){p.rect(x,111,4,yb-111,'#ffffff');p.rect(x+3,111,1,yb-111,'#b4c8c4');p.rect(x-1,yb-3,6,3,'#dce8e4');}
    const s=soft(STONE,.8);p.rect(62,yb,32,1,s[4]);p.rect(60,yb+1,36,2,s[2]);
    for(const x of[12,30,112,130]){shrub(p,x,yb-3,6,4,x%4?'#ffffff':'#f890a8');}
    // rooftop vent and dish mast
    p.rect(24,52,8,9,'#c8d4d4');p.rect(24,52,8,1,'#ffffff');p.rect(23,49,10,3,'#e4ecec');p.rect(30,52,2,9,'#98a8ac');
    p.rect(124,46,2,15,'#8898a4');p.rect(121,58,8,3,'#a8b4bc');
    p.outline();castShadow(p,8,148,yb,30);},
  // the dish turns slowly and its little lamp blinks green
  live(p,o,f){const k=[0,1,2,3,4,3,2,1][f]/4,lean=(k-.5)*2,cx=125,w=9-Math.abs(lean)*3,q=new Px(34,24),x=17,y=12,X=x+lean*8,Y=y-7;
    q.ell(x-lean*1.6,y+1,w,7.6,'#78889c');q.ell(x,y,w,7.6,'#f0f6f8');q.ell(x+lean*.6,y+.4,w-1.6,6,'#a8b8c8');q.ell(x+lean*1.4+.8,y+1.4,w-3,4.2,'#c4d2dc');
    for(const[a,b]of[[-w+2,0],[w-2,0],[0,5]])q.line(x+a,y+b,X,Y,'#5c6c84');q.ell(X,Y,1.4,1.4,f%4<2?'#90ffc0':'#3c8c6c');q.outline();p.stamp(q,cx-x,31);}});

/** YOUR OLD HOUSE, now THE WORLD'S SECOND-LONGEST NAP museum. */
building('museum',{w:7,h:4,size:[128,126],frames:8,fps:5,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#d8503c',wall:'#f6e6c4',doorCol:'#3c78b8',shutter:'#4c8c60',trim:'#fff4dc'}),r=ramp(c.roof),yb=122,wr=soft(c.wall);
    chimney(p,84,15,11,20);
    wall(p,11,74,106,yb,c.wall);footing(p,11,yb,106);
    slope(p,{y0:24,y1:74,xl0:20,xr0:108,xl1:5,xr1:122,r});ridge(p,19,109,22,r);eave(p,5,122,74,r,c.trim);
    // your bedroom gable, exactly as you left it
    wall(p,10,81,32,yb+1,c.wall,'plaster',{eave:0});footing(p,10,yb+1,32);dim(p,42,80,3,yb-80,.3);
    gable(p,{cx:26,apex:44,eaveY:79,hw:21,back:21,r,trim:c.trim,face:()=>wr[2]});beam(p,11,79,42,79,3);
    win(p,21,59,10,11,{lit,frame:c.trim,curtain:'#a8d0f8'});
    win(p,18,89,15,12,{lit,frame:c.trim,shutter:c.shutter,box:'#f8d048'});
    door(p,64,yb,{col:c.doorCol,lit,w:13,h:22});
    // the banner, tied to the roof with string
    for(const[x,y]of[[50,34],[110,34]])p.line(x,y,x+(x<80?4:-4),y+6,'#fff4dc');
    for(let x=53;x<=107;x++){const s=Math.round(Math.sin((x-53)/54*Math.PI)*3);for(let y=0;y<21;y++){let q=y<1?'#ffffff':y>19?'#d8c8b8':(x-53)%18===0?'#efe4d8':'#fff8ec';if(y===2||y===18)q='#5878d0';p.set(x,37+s+y,q);}dim(p,x,58+s,1,2,.35);}
    label(p,80.5,43,"WORLD'S 2ND",'#c83c50');label(p,80.5,50,'LONGEST NAP','#3450a0');
    // ticket booth
    p.rect(88,88,28,36,'#7c4030');const b=soft('#e4584c',.7);for(let y=89;y<yb+1;y++)for(let x=89;x<115;x++)p.set(x,y,(x-89)%8<4?(x>111?b[1]:b[2]):(x>111?'#d8c8b8':'#fff4e4'));
    p.rect(92,95,20,12,'#5a3040');p.rect(93,96,18,11,lit?'#ffd878':'#8c5c68');p.rect(93,96,18,2,lit?'#fff0b0':'#6c4454');
    p.sprite(97,97,['...ccccc..','..ccccccc.','..kkkkkkk.','..fffffff.','..fefffef.','..fffffff.','...fffff..','.cccwwccc.','cccccwcccc','cccccwcccc'],{c:'#4860b8',k:'#2c3878',f:'#f8d0a8',e:'#302030',w:'#fff4dc'});glow(102,102,26);
    p.rect(90,107,24,3,'#c08850');p.rect(90,107,24,1,'#f0c890');p.rect(90,110,24,1,'#7c4c34');
    p.rect(88,112,28,9,'#40284c');p.rect(89,113,26,7,'#f8d868');label(p,102,114,'TICKET','#a83048');
    awning(p,86,85,32,7,'#e4584c','#fff8ec',4);p.ball(102,81,3,3,'#f8d048',{spec:true});
    lantern(p,75,98,lit);
    // brass posts and velvet rope along the way in
    rope(p,[[45,yb+2],[55,yb+2]],14);rope(p,[[74,yb+2],[85,yb+2]],14);
    shrub(p,14,yb-3,5,4,'#f06078');
    p.outline();castShadow(p,11,117,yb);},
  live(p,o,f){smoke(p,89.5,14,f);}});
/** Velvet rope between brass posts: pts = post feet, h = post height. */
function rope(p,pts,h=14){for(let k=1;k<pts.length;k++){const[a,y0]=pts[k-1],[b]=pts[k];for(let x=a;x<=b;x++){const s=Math.round(Math.sin((x-a)/(b-a)*Math.PI)*4);p.rect(x,y0-h+4+s,1,2,'#d03050');p.set(x,y0-h+3+s,'#f06878');}}
  for(const[x,y]of pts){p.rect(x-1,y-h+2,2,h-2,'#e8b840');p.rect(x,y-h+2,1,h-2,'#a87420');p.rect(x-2,y-1,4,2,'#c89030');p.rect(x-2,y-h,3,3,'#f8dc70');p.set(x-2,y-h,'#ffffff');}}

/** Display window full of goods. kind: 'goods' | 'bread' | 'fish' | 'honey' | 'shroom' */
const GOODS={goods:['#e85060','#58a8e0','#f8d048','#78c060','#f8f0e0','#c080e0'],bread:['#e0a050','#c87838','#f0c878','#d88840','#fff0d8','#f090a8'],fish:['#88b8d8','#e8a088','#b8d0e0','#f0c0a0'],honey:['#f8b830','#f8d068','#e89820','#fff0a0'],shroom:['#e85868','#d8b8f0','#f8f0e0','#80e0c8','#f0a860']};
function display(p,x,y,w,h,kind,lit,frame='#fff4dc'){const f=trimR(frame),g=GOODS[kind],sh=y+(h>>1);p.rect(x-2,y-2,w+4,h+4,f[0]);p.rect(x-1,y-1,w+2,h+2,f[3]);p.rect(x-1,y-1,w+2,1,f[4]);
  p.rect(x,y,w,h,lit?'#ffd880':'#7c5868');p.rect(x,y,w,2,lit?'#fff0b0':'#5c4054');
  for(const[row,base]of[[0,sh],[1,y+h]]){p.rect(x,base-1,w,1,lit?'#a86838':'#a87850');for(let i=0,k=0;i<w-3;k++){const s=2+Math.floor(hash2(k,row,8)*3),q=g[Math.floor(hash2(row,k,x)*g.length)],hh=Math.min(3+Math.floor(hash2(k,x,row)*3),(h>>1)-3);p.rect(x+1+i,base-1-hh,s,hh,q);p.rect(x+1+i,base-1-hh,s,1,mix(q,'#ffffff',.45));p.rect(x+i+s,base-1-hh,1,hh,mix(q,SHADE,.35));i+=s+1;}}
  if(!lit)for(let j=0;j<h;j++){const i=w-4-j;for(const k of[0,1,5])if(i-k>=0&&i-k<w)p.set(x+i-k,y+j,'#ffffff50');}
  p.rect(x-3,y+h+1,w+6,1,f[4]);p.rect(x-3,y+h+2,w+6,1,f[1]);glow(x+w/2,y+h/2,w+14);}
/** Wooden crate heaped with fruit. */
function fruitCrate(p,x,y,w,cols){for(let i=0;i<w-1;i+=3){const c=cols[(i/3|0)%cols.length];p.ball(x+i+1.5,y-1-(i/3&1),1.7,1.7,c);}p.rect(x,y,w,6,'#c08848');p.rect(x,y,w,1,'#e8b878');p.rect(x,y+3,w,1,'#8a5830');p.rect(x,y+5,w,1,'#8a5830');p.rect(x,y,1,6,'#e0a868');p.rect(x+w-1,y,1,6,'#8a5830');}

/** General store: shingled roof with a big painted board, striped awning, crates outside. */
building('shop_general',{w:5,h:3,size:[94,104],paint(p,o,{lit}){const c=pickLook(o,{roof:'#3c94a0',wall:'#f0d49c',doorCol:'#4c8c50',trim:'#fff4dc',awning:'#48a860'}),r=ramp(c.roof),yb=101;
    wall(p,9,60,76,yb,c.wall,'plank');footing(p,9,yb,76);for(const x of[9,82])beam(p,x,60,x,yb-5,3,'#8a5636');
    slope(p,{y0:20,y1:58,xl0:14,xr0:79,xl1:4,xr1:90,r});ridge(p,13,80,18,r);eave(p,4,90,58,r,c.trim);
    display(p,15,78,21,14,'goods',lit);display(p,59,78,21,14,'goods',lit);
    door(p,47,yb,{col:c.doorCol,lit,glassH:7});
    awning(p,7,64,80,9,c.awning,'#fff8ec',5);dim(p,12,75,70,2,.3);
    // the painted board on the roof
    p.rect(19,26,56,25,'#5a3424');p.rect(20,27,54,23,'#f8e0a8');p.rect(20,27,54,1,'#fff8dc');p.rect(20,49,54,1,'#c89858');p.rect(73,27,1,23,'#c89858');p.rect(22,29,50,19,'#e8785c');p.rect(23,30,48,17,'#f8e0a8');
    p.sprite(26,35,ICON.bag,{a:'#7a3c28',b:'#e06848',w:'#fffdf0'});word(p,38,34,'SHOP','#4a3460',2);
    for(const x of[30,62])p.rect(x,51,3,5,'#6a4230');
    fruitCrate(p,12,yb-5,12,['#e84858','#f06050']);fruitCrate(p,25,yb-5,11,['#78c050','#98d868']);fruitCrate(p,62,yb-5,12,['#f8a838','#f8c050']);
    cask(p,81,yb+1);
    p.outline();castShadow(p,9,85,yb);}});

/** Bakery: pink roof with icing running off the edge and a giant loaf on top. */
building('shop_bakery',{w:5,h:3,size:[94,116],frames:8,fps:5,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#e87c90',wall:'#fcecd0',doorCol:'#a8603c',trim:'#fffaf0',awning:'#c87850'}),r=ramp(c.roof),yb=113,w=trimR('#fffaf4');
    chimney(p,69,18,11,22);
    wall(p,9,70,76,yb,c.wall);footing(p,9,yb,76,5,'#c8a898');for(const x of[9,37,54,82])beam(p,x,70,x,yb-5,3,'#a86c48');
    slope(p,{y0:30,y1:69,xl0:16,xr0:77,xl1:4,xr1:90,r});ridge(p,15,78,28,r);
    // icing
    for(let x=3;x<=91;x++){const d=3+Math.round((Math.sin(x*.52)+Math.sin(x*.23+1)*.8)*1.9+1.6);for(let y=0;y<d;y++)p.set(x,67+y,y===0?w[4]:y===d-1?w[2]:w[3]);p.set(x,67+d,mix(w[0],SHADE,.3));}
    for(const[x,y]of[[24,50],[36,42],[62,48],[76,56],[50,58],[30,60],[68,38]]){p.rect(x,y,3,1,['#fff0a0','#a0e0f8','#c8f0a0'][x%3]);}
    display(p,14,86,21,14,'bread',lit);display(p,60,86,20,14,'bread',lit);door(p,47,yb,{col:c.doorCol,lit,glassH:7});
    awning(p,11,77,27,6,c.awning,'#fff8ec',5);awning(p,56,77,28,6,c.awning,'#fff8ec',5);
    // the loaf
    p.rect(38,24,3,8,'#7c4c34');p.rect(52,24,3,8,'#7c4c34');p.ball(46,17,19,9.5,'#dc9444',{dither:.5});for(const x of[34,42,50,58]){p.clip();p.curve(x-2,8,x+4,14,x+1,22,'#fbe0a8',2);p.curve(x,8,x+6,14,x+3,22,'#a86028');p.unclip();}
    // basket of baguettes by the door
    for(const[x,t]of[[20,12],[29,11],[24,14]]){const dx=(x-24)*.35;p.line(x,yb-7,x+dx,yb-7-t,'#8c5024',4.4);p.line(x,yb-7,x+dx,yb-7-t,'#e8a850',2.6);p.line(x-.6,yb-7,x+dx-.6,yb-7-t,'#f8d088');for(let k=3;k<t;k+=4)p.rect(x+dx*k/t-.5,yb-7-k,2,1,'#a86028');}
    for(let j=0;j<8;j++)for(let i=0;i<16-(j>5?2:0);i++)p.set(17+i+(j>5?1:0),yb-7+j,j===0?'#f0c888':((i>>1)+j)%2?'#c08848':'#96602c');
    p.outline();castShadow(p,9,85,yb);},
  live(p,o,f){smoke(p,74.5,17,f);}});

/** Schoolhouse: brick, slate roof, bell tower with a clock and a bell that really swings. */
building('school',{w:7,h:3,size:[126,132],frames:8,fps:6,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#5870a8',wall:'#d4785c',doorCol:'#3c8c70',trim:'#fff8ec'}),r=ramp(c.roof),yb=129,t=trimR(c.trim);
    wall(p,10,84,106,yb,c.wall,'brick');footing(p,10,yb,106,6);
    slope(p,{y0:48,y1:84,xl0:18,xr0:107,xl1:4,xr1:121,r});ridge(p,17,108,46,r);eave(p,4,121,84,r,c.trim);
    for(const x of[16,33,81,98]){p.rect(x-1,92,14,1,t[1]);win(p,x,95,12,17,{lit,frame:c.trim});}
    // paper stars and suns that the class taped to the glass
    p.set(20,99,'#f8d048');p.rect(19,100,3,1,'#f8d048');p.set(20,101,'#f8d048');p.rect(37,106,3,2,'#f06078');p.rect(86,99,2,3,'#78c060');p.rect(102,106,3,2,'#c088f0');
    // tower
    wall(p,48,44,30,yb+1,c.wall,'brick',{eave:4});dim(p,78,88,3,yb-88,.3);footing(p,48,yb+1,30,6);for(const x of[48,75]){p.rect(x,44,3,86,t[3]);p.rect(x+2,44,1,86,t[1]);}
    slope(p,{y0:12,y1:44,xl0:61,xr0:65,xl1:43,xr1:82,r,flare:.7});eave(p,43,82,44,r,c.trim);p.rect(62,4,2,9,'#e8b840');p.ball(62.5,4,2,2,'#f8d868',{spec:true});
    p.rect(54,52,18,17,t[0]);p.rect(55,53,16,16,'#38304c');p.rect(55,53,16,2,'#241c34');p.rect(53,69,20,2,t[4]);p.rect(53,71,20,1,t[1]);
    p.ell(63,81,8,8,t[0]);p.ell(63,81,7,7,'#fffdf4');p.ring(63,81,7,7,'#d8d0c0');for(const[x,y]of[[63,75],[69,81],[63,87],[57,81]])p.set(x,y,'#604848');p.line(63,81,63,77,'#383048');p.line(63,81,66,82,'#c84050');
    // double door
    p.rect(52,103,22,27,t[0]);p.rect(53,104,20,26,t[3]);const d=ramp(c.doorCol);for(const x of[55,63]){p.rect(x,106,8,24,d[2]);p.rect(x,106,1,24,d[3]);p.rect(x+7,106,1,24,d[0]);glass(p,x+2,108,4,8,lit);p.rect(x+2,119,4,7,d[1]);p.rect(x+3,120,3,6,d[3]);}p.set(61,118,'#f8e070');p.set(64,118,'#f8e070');glow(63,112,34);
    p.rect(50,yb,26,2,'#d8d0cc');p.rect(50,yb+1,26,1,'#98909c');
    shrub(p,20,yb-3,8,5,'#f8d048');shrub(p,104,yb-3,8,5,'#f06078');
    p.outline();castShadow(p,10,116,yb);},
  live(p,o,f){const a=[0,.35,.55,.35,0,-.35,-.55,-.35][f],cx=63,cy=54,b=ramp('#e8b030');for(let y=0;y<11;y++){const w=y<2?1.5:y<8?2+y*.45:5.4;for(let x=-w;x<=w;x+=.5){const X=cx+x*Math.cos(a)-y*Math.sin(a),Y=cy+y*Math.cos(a)+x*Math.sin(a);p.set(X,Y,b[y>8?1:x<-w*.4?4:x<w*.4?3:1]);}}const X=cx-12*Math.sin(a),Y=cy+12*Math.cos(a);p.rect(Math.round(X)-1,Math.round(Y)-1,2,2,'#7c5020');}});

// ══ 6. COUNTRY BUILDINGS ══════════════════════════════════════
/** Windmill: whitewashed tower, thatch-coloured cap, four turning sails. */
building('windmill',{w:3,h:3,size:[112,140],frames:12,fps:9,
  paint(p,o,{lit,v}){const c=look(o,v,{wall:'#f6f0e2',roof:o.roof||'#c86848',doorCol:o.doorCol||'#4878b8'}),r=ramp(c.roof),yb=137,cx=56,w=soft(c.wall);
    const half=y=>14+(y-52)/(yb-52)*11;
    for(let y=52;y<yb;y++){const h=half(y);for(let x=Math.round(cx-h);x<=cx+h;x++){const u=(x-cx)/h;let q=u<-.55?w[3]:u<.35?w[2]:u<.75?mix(w[2],w[1],.45):w[1];if((y-52)%21===20)q=mix(q,w[0],.35);else if(hash2(x>>2,y>>1,4)<.03)q=w[1];p.set(x,y,q);}}
    for(let y=yb-8;y<yb;y++){const h=half(y)+1;for(let x=Math.round(cx-h);x<=cx+h;x++){const j=y-yb+8;p.set(x,y,j===0?'#d8d0cc':j===7?'#7c7484':((x+(j>4?4:0))%8===0||j===4)?'#8c8490':'#b0a8b0');}}
    // cap
    for(let y=30;y<54;y++){const t=(y-30)/24,h=3+16*Math.pow(t,.62);for(let x=Math.round(cx-h);x<=cx+h;x++){let q=shingle(x-46,y-54,r,5,7);const u=(x-cx)/h;if(u<-.6)q=mix(q,r[4],.45);else if(u>.55)q=mix(q,r[0],.4);p.set(x,y,q);}}
    p.rect(37,54,39,2,trimR(c.trim)[4]);p.rect(37,56,39,1,r[0]);dim(p,42,57,29,4,.3);p.rect(55,24,2,7,'#8a5636');p.ball(55.5,24,1.8,1.8,'#f8d860');
    win(p,51,78,9,10,{lit,frame:c.trim,cross:true});win(p,51,99,9,9,{lit,frame:c.trim,box:c.bloom});
    door(p,56,yb,{col:c.doorCol,lit,h:19});
    // flour sacks and a shrub
    for(const[x,s]of[[76,5],[83,4]]){p.ball(x,yb-4,s,5,'#e8d8b0');p.rect(x-1,yb-10,3,2,'#c8a868');}shrub(p,34,yb-3,7,5,c.bloom);
    p.outline();castShadow(p,32,80,yb,26);
    p.ball(56,50,4,4,'#a8703c');},
  live(p,o,f){sails(p,56,50,46,f/12*Math.PI/2+.25);}});
/** Four lattice sails, radius R, turned by a. */
function sails(p,cx,cy,R,a){const q=new Px(p.w,p.h),w=ramp('#a87444'),cl=soft('#fff6e4',.6);
  for(let k=0;k<4;k++){const c=Math.cos(a+k*Math.PI/2),s=Math.sin(a+k*Math.PI/2);
    for(let y=Math.max(0,cy-R-2);y<cy+R+3&&y<p.h;y++)for(let x=cx-R-2;x<cx+R+3;x++){const u=(x-cx)*c+(y-cy)*s,v=-(x-cx)*s+(y-cy)*c;if(u<0||u>R)continue;
      if(Math.abs(v)<1.4)q.set(x,y,v<0?w[3]:w[1]);
      else if(u>9&&v>0&&v<11){const m=(u-9)%9,e=v>9.4||u>R-1.4||m<1.3;q.set(x,y,e?w[2]:v<5?cl[2]:cl[3]);}}}
  q.ball(cx,cy,4,4,'#8a5636');q.ball(cx-.5,cy-.5,2,2,'#e8b840',{spec:true});q.outline();p.stamp(q,0,0);}

/** Red barn: gambrel roof, cross-braced doors, hayloft, beetle weathervane that swings. */
building('barn',{w:6,h:4,size:[116,132],frames:8,fps:3,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#64708c',wall:'#cc4c40',trim:'#fff4e4'}),r=ramp(c.roof),yb=129,cx=58,t=trimR(c.trim),w=soft(c.wall,.7);
    // half-width of the front at height y (gambrel profile), with `up` = how far the roof sits above
    const prof=y=>y<34?0:y<52?(y-34)*1.45:y<76?26+(y-52)*.85:46.4;
    for(let y=37;y<yb;y++){const h=Math.min(43,prof(y)-3);for(let x=Math.round(cx-h);x<=cx+h;x++){const i=x-cx+60;p.set(x,y,MAT.vplank(i,y,w));}}
    // the two roof planes on each side, running back
    for(let y=12;y<82;y++)for(let x=2;x<114;x++){const s=x<cx?-1:1,d=Math.abs(x-cx);
      let yf=d<26?34+d/1.45:52+(d-26)/.85;if(d>50)continue;const yt=yf-22+(d>26?(d-26)*.42:0);if(y<yt||y>yf)continue;
      const u=Math.floor(d<26?d:d*1.15)%6,j=Math.floor(d/6);let q=u===5?r[1]:u===0?r[3]:Math.floor(y-yf+j*4+80)%10===0?r[1]:r[2];
      if(s<0)q=mix(q,r[4],d<26?.45:.16);else q=mix(q,r[0],d<26?.15:.4);if(y-yt<1)q=r[1];if(d<1)q=r[4];if(Math.abs(d-26)<1)q=s<0?r[4]:r[1];p.set(x,y,q);}
    for(let d=0;d<=50;d+=.5){const yf=Math.round(d<26?34+d/1.45:52+(d-26)/.85);for(const s of[-1,1]){const x=Math.round(cx+s*d);p.set(x,yf,t[4]);p.set(x,yf+1,t[3]);p.set(x,yf+2,s<0?t[3]:t[2]);if(d<44)p.set(x,yf+3,mix(w[0],SHADE,.4));}}
    footing(p,15,yb,87,6);for(const x of[15,99]){p.rect(x,80,3,yb-86,t[3]);p.rect(x+2,80,1,yb-86,t[1]);}
    // hayloft
    p.rect(47,55,23,19,t[0]);p.rect(48,56,21,17,t[3]);p.rect(50,58,17,14,lit?'#c87830':'#4c2c34');for(let i=0;i<17;i++){const h=5+Math.round(Math.sin(i*.5)*1.5+hash2(i,1)*2);for(let y=0;y<h;y++)p.set(50+i,71-y,y===h-1?'#f8e080':(i+y)%3?'#e8b848':'#c08828');}for(const[x,y]of[[52,74],[56,75],[61,74],[64,76]])p.line(x,72,x,y,'#e8b848');glow(58,64,28);
    p.rect(57,40,3,11,t[3]);p.rect(59,40,1,11,t[1]);
    // big doors (the middle column is the way in)
    p.rect(30,84,57,46,t[0]);p.rect(31,85,55,45,t[3]);for(const x of[34,60]){for(let y=88;y<yb;y++)for(let i=0;i<23;i++)p.set(x+i,y,MAT.vplank(i,y,w));dim(p,x,88,23,2,.3);p.rect(x,107,23,2,t[3]);p.rect(x,109,23,1,t[1]);
      for(const[a,b]of[[88,106],[110,128]]){for(let k=0;k<2;k++){p.line(x+k,a,x+21+k,b,k?t[1]:t[4]);p.line(x+21+k,a,x+k,b,k?t[1]:t[3]);}}}
    p.rect(57,85,3,45,t[2]);p.rect(54,104,2,6,'#5c5c74');p.rect(61,104,2,6,'#5c5c74');
    win(p,20,96,7,9,{lit,frame:c.trim,sill:false});win(p,91,96,7,9,{lit,frame:c.trim,sill:false});
    // hay by the wall
    for(let y=0;y<11;y++)for(let x=0;x<15;x++)p.set(91+x,yb-10+y,y===0?'#f8e898':x===4||x===10?'#a86830':(x*3+y*5)%7===0?'#c89030':y>8?'#c89030':'#ecc458');
    p.rect(57,10,2,6,'#5c5c74');
    p.outline();castShadow(p,15,102,yb,34);},
  live(p,o,f){const s=[1,.85,.55,.85,1,1,.7,1][f],q=new Px(30,16),x=15,rows=['b....bb..........','bb..b............','.bbbb.aaaaaaaa...','.baabaaabaaaaaaa.','..aaaaaabaaaaaaaa','...b.b..b...b..b.'];
    for(let i=0;i<rows[0].length*s;i++)for(let j=0;j<6;j++){const ch=rows[j][Math.floor(i/s)];if(ch!=='.')q.set(x-Math.round(8.5*s)+i,3+j,ch==='a'?(j===2?'#fff0a0':'#f0bc40'):'#a87420');}
    q.rect(x-10*s,11,20*s,1,'#c89030');q.poly([[x-9*s,9],[x-13*s,11.5],[x-9*s,14]],'#f0bc40');q.rect(x,9,1,5,'#5c5c74');q.outline();p.stamp(q,43,0);}});

/** Greenhouse: white iron frame, curved glass roof, jungle inside. Glows green-gold at night. */
building('greenhouse',{w:5,h:3,size:[90,92],paint(p,o,{lit}){const c=pickLook(o,{trim:'#f4fcf4',roof:'#58a878'}),f=trimR(c.trim),yb=89,x0=8,x1=81,cx=45;
    const top=x=>{const u=(x-cx)/37;return 46-Math.sqrt(Math.max(0,1-u*u))*30;};
    // air inside
    for(let x=x0;x<=x1;x++)for(let y=Math.round(top(x));y<yb;y++){const g=y<46;p.set(x,y,lit?(g?'#f8f0a0':'#ffe890'):(g?'#b8ecec':'#a0dce0'));}
    // plants
    p.clip();const G=ramp('#48a050'),D=ramp('#2f8058');
    p.limb([[24,84],[25,60],[27,40]],1.4,1,'#8a6038');for(const[a,b]of[[-12,4],[-9,-6],[9,-7],[13,3],[1,-10]])p.limb([[27,41],[27+a*.6,38+b*.7],[27+a,44+b]],2.2,.8,D);
    for(const[x,y,s]of[[13,62,6],[70,56,6],[31,66,7],[12,74,8],[34,76,9],[58,70,9],[74,73,9],[65,62,6],[50,60,5],[20,80,6]])p.ball(x,y,s,s*.9,s%2?G:D,{dither:.5});p.curve(9,20,30,34,40,24,D[2],2);for(const[x,y]of[[14,26],[22,31],[32,30]])p.ball(x,y,2.4,3,G);
    p.limb([[62,80],[63,56],[60,44]],1.2,.8,D);for(const[x,y]of[[56,45],[63,42],[66,50],[58,53]])p.ball(x,y,3.4,2.4,G);
    for(const[x,y,k]of[[12,72,0],[35,69,3],[60,66,1],[74,71,4],[52,59,2],[66,60,0],[31,76,1]]){const b=BLOOMS[k];p.ell(x,y,1.6,1.6,b);p.set(x,y,'#fff4a0');}
    for(const[x,y]of[[69,70],[64,74]])p.ball(x,y,2,2.2,'#e84838',{spec:true});
    p.unclip();
    // glass sheen
    for(let y=16;y<yb-12;y++)for(const k of[0,1,2,7])for(const s of[18,52]){const x=s+k+Math.round((yb-y)*.35);if(x>x0&&x<x1&&y>top(x)+1)p.set(x,y,lit?'#ffffff30':'#ffffff58');}
    // frame
    for(const x of[x0,20,33,56,69,x1-1]){for(let y=Math.round(top(x));y<yb;y++){p.set(x,y,f[4]);p.set(x+1,y,f[1]);}}
    for(let x=x0;x<=x1;x++){const y=Math.round(top(x));p.rect(x,y-1,1,2,f[4]);p.set(x,y+1,f[1]);p.set(x,Math.round(46-(46-y)*.52),f[3]);p.rect(x,46,1,2,f[4]);p.set(x,48,f[1]);}
    // brick base and door
    const b=soft('#c87860');for(const[a,z]of[[x0,36],[54,x1+1]])for(let x=a;x<z;x++)for(let y=yb-13;y<yb;y++)p.set(x,y,y<yb-11?f[y<yb-12?4:2]:MAT.brick(x-a,y-yb+11,b));
    p.rect(36,53,18,37,f[0]);p.rect(37,54,16,35,f[3]);glass(p,40,57,10,16,lit);p.rect(44,57,2,16,f[2]);p.rect(39,76,12,13,c.roof);p.rect(39,76,12,1,ramp(c.roof)[3]);p.rect(50,76,1,13,ramp(c.roof)[1]);p.rect(49,72,2,3,'#e8b840');
    p.rect(34,yb,22,2,'#d0c8c8');
    // finials, pots
    p.rect(44,10,2,6,f[3]);p.ball(44.5,9,2,2,c.roof);
    for(const[x,k]of[[14,0],[26,1],[66,2],[76,4]]){p.rect(x-3,yb-5,7,5,'#c86c44');p.rect(x-3,yb-5,7,1,'#e89868');p.rect(x+3,yb-4,1,4,'#94482c');shrub(p,x,yb-8,4,3,BLOOMS[k]);}
    glow(cx,yb-34,62,'#f0ffa0',.9);glow(cx,yb-10,40,'#ffe890',.6);
    p.outline();castShadow(p,x0,x1,yb);}});

/** Margo's log cabin: round logs, mossy board roof, stone chimney, stag-beetle jaws over the door. */
building('log_cabin',{w:6,h:3,size:[114,112],frames:8,fps:5,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#6c8a4c',wall:'#b07840',doorCol:'#8c3c34',trim:'#d8b080'}),r=ramp(c.roof),yb=109,l=soft(c.wall,.8);
    // chimney of river stones
    const s=soft('#b0acb0',.8);for(let j=0;j<44;j++)for(let i=0;i<15;i++){let q=MAT.stone(i,j,s);if(i>11)q=mix(q,SHADE,.28);p.set(82+i,15+j,q);}p.rect(80,14,19,3,s[4]);p.rect(80,16,19,1,s[1]);
    wall(p,12,65,90,yb,c.wall,'log',{eave:6});
    // log ends poking out at the corners
    for(let k=0;k<6;k++)for(const x of[11,102]){p.ell(x,71+k*7,3.4,3.2,l[0]);p.ell(x,71+k*7,2.6,2.4,'#e8c088');p.ell(x,71+k*7,1,1,'#b88850');}
    slope(p,{y0:24,y1:66,xl0:16,xr0:97,xl1:3,xr1:110,r,kind:'board',flare:.2});
    // moss
    p.clip();const ms=ramp('#8cc050');for(const[x,y,n]of[[8,62,4],[33,28,3],[84,60,5],[66,30,2]]){for(let k=0;k<n;k++){const a=x+k*6,b=y+(k&1)*2;p.ell(a,b,4.6,2.8,ms[1]);p.rect(a-2+(k%3),b+2,2,3+(k%2)*2,ms[1]);}for(let k=0;k<n;k++){const a=x+k*6,b=y+(k&1)*2;p.ell(a,b-.6,4.2,2.1,ms[2]);p.rect(a-2,b-2,3,1,ms[3]);}}p.unclip();
    for(let x=14;x<=99;x++){const k=(x-14)%14;p.rect(x,20,1,5,k===13?l[0]:[l[3],l[4]][+(k<4)]);p.set(x,21,k===13?l[0]:l[4]);p.set(x,24,l[1]);p.set(x,25,r[0]);}eave(p,3,110,66,r,c.trim);
    // porch roof on two posts
    for(const x of[39,72]){beam(p,x,80,x,yb,4,'#8a5636');}
    slope(p,{y0:71,y1:81,xl0:39,xr0:75,xl1:34,xr1:80,r,kind:'board',flare:0});eave(p,34,80,81,r,c.trim);dim(p,43,84,29,4,.3);
    door(p,57,yb,{col:c.doorCol,lit,w:14,h:21,frame:'#d8a868'});
    // jaws
    for(const s of[-1,1])p.limb([[57+s*2,75],[57+s*7,72],[57+s*8,66],[57+s*4,63]],1.7,.8,'#6c2c30');for(const s of[-1,1])p.line(57+s*8,69,57+s*5,69,'#6c2c30');p.ball(57,76,4,2.6,'#7c3438',{spec:true});
    win(p,19,84,13,11,{lit,frame:c.trim,box:'#f06078',curtain:'#f8d8a0'});win(p,83,84,13,11,{lit,frame:c.trim,curtain:'#f8d8a0'});
    // wood pile and boots
    for(let k=0;k<3;k++)for(let i=0;i<4-k;i++){const x=84+i*5+k*2.5,y=yb-2-k*4;p.ell(x,y,2.6,2.3,l[0]);p.ell(x,y,1.9,1.6,'#ecc890');p.set(x,y,'#b88850');}
    lantern(p,46,88,lit);
    shrub(p,20,yb-2,7,4,'#f8f8f0');
    p.outline();castShadow(p,10,104,yb);},
  live(p,o,f){smoke(p,89,12,f);}});

/** Watchtower on braced legs, with a ladder and a lamp. */
building('watchtower',{w:3,h:2,size:[62,138],paint(p,o,{lit,v}){const c=look(o,v,{wall:'#c08c50',roof:o.roof||'#c85444'}),r=ramp(c.roof),yb=135,w='#96643c',b=ramp(w);
    // back legs and braces
    for(const x of[17,42])beam(p,x,66,x,yb-7,3,'#6c4634');
    for(const[y0,y1]of[[70,98],[100,128]]){beam(p,13,y0,46,y1,2,'#7c5038');beam(p,46,y0,13,y1,2,'#7c5038');}
    for(const y of[98,127])beam(p,9,y,53,y,3,w);
    for(const x of[8,50])beam(p,x,64,x,yb,4,w);
    // ladder
    for(const x of[26,35])beam(p,x,60,x,yb,2,'#c89860');for(let y=65;y<yb;y+=6)p.rect(28,y,7,2,'#e0b478');
    // platform, rail, cabin
    p.rect(3,58,56,3,b[3]);p.rect(3,58,56,1,b[4]);p.rect(3,61,56,3,b[1]);dim(p,8,64,46,3,.35);
    for(let y=26;y<58;y++)for(let x=12;x<50;x++)p.set(x,y,y>46?MAT.plank(x,y-46,soft(c.wall,.6)):(lit?'#c88848':'#5c4450'));
    p.rect(12,26,38,5,lit?'#a86838':'#40304c');for(const x of[11,29,48])beam(p,x,26,x,58,3,w);p.rect(12,45,38,2,b[4]);
    lantern(p,20,32,lit);p.sprite(33,34,['...hhhhh...','..hhhhhhh..','..hfffffh..','..ffffffff.','..fkffkkff.','.bbffffffb.','bbbbffffbbb','bbbbbbbbbbb'],{h:'#7c4c34',f:'#f8d0a8',k:'#403048',b:'#4878b8'}); // the watchman, asleep on his arms
    for(let x=4;x<58;x+=6)beam(p,x,48,x,58,2,'#c89860');p.rect(3,47,56,2,'#e0b478');p.rect(3,49,56,1,b[1]);
    slope(p,{y0:8,y1:28,xl0:26,xr0:36,xl1:4,xr1:57,r,flare:.5});ridge(p,25,37,6,r);eave(p,4,57,28,r,c.trim);
    p.rect(30,0,1,7,'#5c5c74');p.poly([[31,0],[42,2.5],[31,5]],'#f8d048');
    glow(31,40,56,'#ffd078',.9);
    p.outline();ground(p,33,yb,27,4);}});

/** Octagonal garden gazebo with a teal roof and a bench inside. */
building('gazebo',{w:3,h:3,doorX:1,size:[64,90],paint(p,o,{lit}){const c=pickLook(o,{roof:'#3ca0a0',trim:'#fffaf0'}),r=ramp(c.roof),t=trimR(c.trim),yb=87,cx=31.5;
    // floor
    const fl=soft('#d8b080',.7);p.ell(cx,yb-8,29,8,'#988c94');p.ell(cx,yb-10,29,8,'#c8bcb8');p.ell(cx,yb-11,27,7,fl[2]);for(let y=-6;y<7;y+=3)p.line(cx-26*Math.sqrt(1-y*y/52),yb-11+y,cx+26*Math.sqrt(1-y*y/52),yb-11+y,fl[1]);
    // back rail and bench
    for(const x of[14,47]){p.rect(x,38,2,34,t[2]);}p.rect(10,58,43,1,t[3]);p.rect(10,67,43,1,t[2]);for(let x=12;x<52;x+=4)p.rect(x,59,1,8,t[2]);
    p.rect(19,66,26,3,'#c08048');p.rect(19,66,26,1,'#e8b070');p.rect(20,69,2,4,'#7c4c34');p.rect(42,69,2,4,'#7c4c34');
    // front rail, leaving the middle open
    for(const s of[0,1]){const x=s?44:5;p.rect(x,62,14,2,t[4]);p.rect(x,64,14,1,t[1]);p.rect(x,74,14,1,t[3]);for(let i=1;i<14;i+=3)p.rect(x+i,65,1,9,t[3]);}
    for(const x of[4,18,43,57]){p.rect(x,36,3,44,t[3]);p.rect(x,36,1,44,t[4]);p.rect(x+2,36,1,44,t[1]);p.rect(x-1,78,5,2,t[2]);}
    // fretwork
    for(let x=4;x<60;x++){const k=(x-4)%14;p.set(x,38+Math.round(Math.abs(k-7)<5?0:(Math.abs(k-7)-4)),t[4]);p.set(x,39+Math.round(Math.abs(k-7)<5?0:(Math.abs(k-7)-4)),t[1]);}
    p.rect(14,82,36,3,'#d8ccc8');p.rect(14,85,36,2,'#988c94');
    // tent-shaped roof with panels
    for(let y=8;y<37;y++){const u=(y-8)/29,h=1.5+29*Math.pow(u,1.25);for(let x=Math.round(cx-h);x<=cx+h;x++){const q=(x-cx)/h,pan=q<-.5?0:q<.5?1:2;let k=shingle(x,y-37,r,5,7);k=mix(k,pan===0?r[4]:pan===1?r[3]:r[0],pan===0?.4:pan===1?.12:.36);if(Math.abs(Math.abs(q)-.5)*h<.8)k=r[4];p.set(x,y,k);}}
    for(let x=1;x<63;x++){const s=Math.round(Math.pow(Math.abs(x-cx)/31,2)*-2);p.rect(x,36+s,1,2,t[4]);p.set(x,38+s,t[1]);if((x%6)<4)p.set(x,39+s,t[3]);}
    p.rect(31,2,2,6,'#e8b840');p.ball(31.5,3,2.4,2.4,'#f8d860',{spec:true});
    if(lit)p.ball(31.5,45,3,3,'#fff0a0');else p.ball(31.5,45,3,3,'#f0e0b8');p.rect(31,40,1,3,'#5c5c74');glow(31.5,46,56,'#ffd890',.9);
    p.outline();ground(p,33,yb-6,31,8);}});

/** Bandstand: striped canopy, bunting, a drum and a music stand waiting for a band. */
building('bandstand',{w:4,h:3,size:[80,96],frames:4,fps:3,paint(p,o,{lit}){const c=pickLook(o,{roof:'#e05868',col2:'#fff8ec',trim:'#fffaf0'}),t=trimR(c.trim),yb=93,cx=40;
    const a=ramp(c.roof),b=soft(c.col2,.6);
    // round stage
    for(let y=0;y<15;y++)for(let x=3;x<77;x++){const u=(x-cx)/37,e=Math.sqrt(1-u*u)*8;if(y>e+7)continue;p.set(x,yb-15+y,'#8a5a40');}
    for(let x=3;x<77;x++){const u=(x-cx)/37,e=Math.round(Math.sqrt(1-u*u)*8);for(let y=0;y<9;y++)p.set(x,yb-17+e+y,y===0?t[4]:y===1?t[2]:y===8?t[0]:(x%5===0)?'#4c80b8':'#6ca4d8');}
    p.ell(cx,yb-18,36,8,'#d8a868');for(let y=-6;y<8;y+=3){const w=35*Math.sqrt(1-y*y/72);p.line(cx-w,yb-18+y,cx+w,yb-18+y,'#b8844c');}
    // back posts, instruments
    for(const x of[17,60])p.rect(x,40,3,30,t[2]);
    p.rect(20,58,40,1,t[3]);for(let x=22;x<60;x+=5)p.rect(x,59,1,10,t[2]);
    p.ell(51,70,7,3,'#f8f0e0');p.rect(44,70,15,7,'#d84858');p.rect(44,70,3,7,'#f07080');p.rect(56,70,3,7,'#a02c40');p.ell(51,77,7,2.4,'#a02c40');p.rect(44,76,15,1,'#f8d860');p.ell(51,70,7,2.6,'#fff8ec');p.ring(51,70,7,2.6,'#e8b840');for(let i=0;i<4;i++)p.line(45+i*4,72,47+i*4,76,'#f8d860');p.line(46,66,54,69,'#c08848');p.line(56,65,49,69,'#c08848');
    p.rect(29,66,1,13,'#4a4a64');p.line(26,80,29,77,'#4a4a64');p.line(33,80,30,77,'#4a4a64');p.rect(24,58,12,8,'#383850');p.rect(25,59,10,6,'#fffdf0');p.rect(26,60,3,1,'#7880a0');p.rect(26,62,3,1,'#7880a0');p.rect(31,60,3,1,'#7880a0');p.rect(31,62,2,1,'#7880a0');
    for(const x of[5,71]){p.rect(x,38,4,42,t[3]);p.rect(x,38,1,42,t[4]);p.rect(x+3,38,1,42,t[1]);p.rect(x-1,78,6,3,t[2]);}
    // striped canopy
    for(let y=10;y<38;y++){const u=(y-10)/28,h=3+36*Math.pow(u,.8);for(let x=Math.round(cx-h);x<=cx+h;x++){const q=(x-cx)/h,k=Math.floor((Math.asin(clamp(q,-1,1))/Math.PI+.5)*9),z=k&1?b:a;p.set(x,y,z[q<-.45?3:q<.4?2:1]);}}
    for(let x=1;x<79;x++){const k=Math.floor(x/6);const z=k&1?b:a,m=x%6;p.rect(x,38,1,(m===0||m===5)?4:6,z[2]);p.set(x,38,z[0]);p.set(x,37,'#f8d860');}
    dim(p,9,44,62,2,.2);p.rect(39,1,2,10,'#e8b840');
    p.rect(31,yb-4,18,2,'#e8c898');p.rect(31,yb-2,18,3,'#b8844c');
    for(const x of[14,27,52,65]){p.set(x,45,'#4a4a64');p.ell(x,47,1.4,1.6,lit?'#fff0a0':'#f0e4c0');}glow(40,48,58,'#ffd890',.9);
    p.outline();ground(p,42,yb-7,38,9);},
  live(p,o,f){const s=[0,1,0,-1][f],q=new Px(16,10);q.poly([[2,2],[8,2+s],[13,4+s],[8,6+s],[2,7]],'#58a8e0');q.poly([[2,2],[8,2+s],[8,4+s],[2,4]],'#90d0f8');q.outline();p.stamp(q,38,0);}});

// ══ 7. LILYPORT: THE TOWN ON STILTS ═══════════════════════════
const PORT=[
  {roof:'#e87458',wall:'#8cd0c8',doorCol:'#f0c050',shutter:'#f8f4e8',bloom:'#f06078'},
  {roof:'#4c7cc0',wall:'#f8dc98',doorCol:'#d85848',shutter:'#4c7cc0',bloom:'#f89850'},
  {roof:'#4ca088',wall:'#f4b4a0',doorCol:'#4878b0',shutter:'#4ca088',bloom:'#f8d048'}];
/** Deck beam on posts standing in water, with plank steps down at stepX. yd = deck, yb = water line. */
function stilts(p,x0,x1,yd,yb,stepX){const w=ramp('#94683f'),d=ramp('#6c4c3c');
  for(let x=x0+3;x<x1-3;x+=15){p.rect(x,yd+4,4,yb-yd-4,d[2]);p.rect(x,yd+4,1,yb-yd-4,d[3]);p.rect(x+3,yd+4,1,yb-yd-4,d[1]);p.rect(x,yb-3,4,3,'#4c7c5c');}
  p.rect(x0,yd,x1-x0,2,w[4]);p.rect(x0,yd+2,x1-x0,3,w[2]);p.rect(x0,yd+4,x1-x0,1,w[0]);for(let x=x0+6;x<x1;x+=9)p.rect(x,yd,1,4,w[1]);
  if(stepX!==undefined)for(let y=yd+1,k=0;y<yb+2;y+=4,k++){p.rect(stepX-9,y,18,3,w[3]);p.rect(stepX-9,y,18,1,w[4]);p.rect(stepX-9,y+3,18,1,w[0]);}}
/** Dark water and ripples under the deck: call after outline(). */
function waterLine(p,x0,x1,yd,yb,stepX){p.behind=true;p.rect(x0+2,yd+4,x1-x0-4,yb-yd-3,'#12285088');p.behind=false;
  for(let x=x0+3;x<x1-3;x+=15)if(stepX===undefined||Math.abs(x+2-stepX)>9){p.rect(x-2,yb-1,8,1,'#d8f4ff');p.rect(x-3,yb+1,3,1,'#d8f4ffa0');p.rect(x+4,yb+1,3,1,'#d8f4ffa0');}}
/** Red and white life ring. */
function lifeRing(p,x,y,r=4.5){p.ell(x,y,r+1,r+1,'#5c3048');p.ring(x,y,r,r,'#f8f8f8',2.6);p.clip();for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.hypot(i,j);if(d<=r+.3&&d>r-2.3&&((Math.floor((Math.atan2(j,i)+Math.PI+.4)/(Math.PI/2)))&1))p.set(x+i,y+j,'#e85050');}p.unclip();}
/** Draped fishing net between two points, sagging by s. */
function drape(p,x0,y0,x1,y1,h,s=4,c='#c8b888'){const d=mix(c,SHADE,.35);for(let x=x0;x<=x1;x++){const t=(x-x0)/(x1-x0),y=Math.round(lerp(y0,y1,t)+Math.sin(t*Math.PI)*s),hh=h+Math.round(Math.sin(t*9)*1.5);for(let j=0;j<hh;j++){const a=(x+j)%4===0,b=(x-j+400)%4===0;if(j===0||a||b||j===hh-1)p.set(x,y+j,j===0||a?c:d);}}}

/** Stilt house: weatherboard gable, side porch, tin stovepipe. */
building('stilt_house',{w:5,h:3,size:[96,122],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=pickLook(o,PORT[v]),r=ramp(c.roof),yb=119,yd=105,wr=soft(c.wall,.6),t=trimR(c.trim);
    p.rect(66,18,5,44,'#8890a0');p.rect(66,18,1,44,'#c0c8d4');p.rect(70,18,1,44,'#5c6478');p.rect(65,40,7,2,'#a8b0bc');p.rect(64,15,9,3,'#a8b0bc');p.rect(64,15,9,1,'#d8e0e8');
    // side porch
    slope(p,{y0:58,y1:76,xl0:60,xr0:80,xl1:60,xr1:91,r,flare:.1});eave(p,60,91,76,r,c.trim);
    p.rect(67,79,21,yd-79,mix(wr[1],SHADE,.35));p.rect(67,79,21,4,mix(wr[0],SHADE,.5));
    win(p,71,85,10,9,{lit,frame:c.trim,sill:false});
    beam(p,85,79,85,yd,3,'#a8784c');p.rect(67,95,21,2,t[4]);p.rect(67,97,21,1,t[1]);for(let x=68;x<86;x+=4)p.rect(x,98,2,yd-98,t[3]);
    // front
    wall(p,9,72,58,yd,c.wall,'plank',{eave:0});for(const x of[9,64]){p.rect(x,72,3,yd-72,t[3]);p.rect(x+2,72,1,yd-72,t[1]);}
    gable(p,{cx:38,apex:36,eaveY:74,hw:34,back:22,r,trim:c.trim,face:(x,y)=>MAT.plank(x,y-34,wr)});dim(p,12,74,52,3,.28);
    win(p,33,52,10,10,{round:true,lit,frame:c.trim});
    win(p,17,82,13,11,{lit,frame:c.trim,shutter:c.shutter,box:c.bloom});
    stilts(p,4,92,yd,yb,48);
    door(p,48,yd,{col:c.doorCol,lit,step:false,h:20});
    lifeRing(p,78,100,5);lantern(p,58,84,lit);
    p.outline();waterLine(p,4,92,yd,yb,48);},
  live(p,o,f){smoke(p,68.5,14,f);}});

/** Shop on stilts with a fish the size of a sofa on the roof. */
building('stilt_shop',{w:5,h:3,size:[96,122],paint(p,o,{lit}){const c=pickLook(o,{roof:'#4878b8',wall:'#f4ead0',doorCol:'#e07050',awning:'#e86858'}),r=ramp(c.roof),yb=119,yd=105,t=trimR(c.trim);
    wall(p,9,66,78,yd,c.wall,'plank');for(const x of[9,84]){p.rect(x,66,3,yd-66,t[3]);p.rect(x+2,66,1,yd-66,t[1]);}
    slope(p,{y0:32,y1:66,xl0:18,xr0:77,xl1:4,xr1:91,r});ridge(p,17,78,30,r);eave(p,4,91,66,r,c.trim);
    // the fish
    p.rect(34,24,3,8,'#7c5c44');p.rect(58,24,3,8,'#7c5c44');
    const f=ramp('#58b0c8');p.poly([[66,18],[80,8],[77,18],[80,28]],f[1]);p.poly([[66,18],[78,10],[75,17]],f[3]);p.poly([[40,8],[52,2],[58,9]],f[1]);p.ball(47,18,22,10,f,{dither:.5});p.clip();p.ball(46,25,17,5,'#f0f4e8');p.unclip();
    for(const[x,y]of[[44,14],[50,17],[56,14],[50,11],[56,20],[62,17]])p.curve(x,y-2,x+3,y,x,y+3,f[1]);p.curve(37,9,41,17,37,26,f[1],1.4);p.ell(32,15,3,3,'#ffffff');p.ell(31.4,15,1.6,1.8,'#283048');p.set(31,14,'#ffffff');p.curve(26,21,30,23,33,21,'#305868');p.poly([[46,20],[55,24],[46,26]],f[1]);
    display(p,15,84,20,12,'fish',lit);display(p,62,84,19,12,'goods',lit);
    awning(p,8,72,30,8,c.awning,'#fff8ec',5);awning(p,58,72,30,8,c.awning,'#fff8ec',5);
    stilts(p,4,92,yd,yb,48);door(p,48,yd,{col:c.doorCol,lit,step:false,glassH:7});
    lantern(p,39,84,lit);cask(p,88,yd+1,{w:4,h:11});p.ball(88,yd-11,2,1.6,'#a8d8e8');lifeRing(p,48,78,4);
    p.outline();waterLine(p,4,92,yd,yb,48);}});

/** Fishmonger's counter: ice, the catch of the day, blue awning. Talk across it. */
thing('fish_stall',{w:3,h:1,counter:true,oy:2,size:[54,50],paint(p,o,{lit}){stall(p,o.color||'#4c90d0',lit,(X,Y)=>{
    for(let i=0;i<43;i++)for(let j=0;j<6;j++)p.set(X+i,Y+j,hash2(i>>1,j>>1,3)<.4?'#ffffff':hash2(i,j,4)<.3?'#b8dcf0':'#dcf2fc');
    for(const[x,c]of[[4,'#6ca8d0'],[15,'#e88870'],[26,'#80b8a0'],[36,'#6ca8d0']]){p.ball(x+1,Y+2,4,1.9,c);p.poly([[x+4,Y+2],[x+8,Y-1],[x+8,Y+5]],ramp(c)[1]);p.set(x-1,Y+1,'#202840');p.set(x+1,Y+1,ramp(c)[4]);}},'fish');}});
/** Shared market-stall frame: posts, awning, counter. goods(x,y) paints what's on the counter. */
function stall(p,col,lit,goods,icon){const W=p.w,yb=p.h-4,b=ramp('#a8743c');
  for(const x of[4,W-7])beam(p,x,14,x,yb,3,'#8a5636');p.rect(7,16,W-14,yb-30,lit?'#a87048':'#6c5064');
  p.rect(3,yb-15,W-6,15,b[2]);for(let x=3;x<W-3;x+=7){p.rect(x,yb-13,1,13,b[1]);p.rect(x+1,yb-13,1,13,b[3]);}p.rect(3,yb-1,W-6,1,b[0]);
  p.rect(2,yb-17,W-4,2,b[4]);p.rect(2,yb-15,W-4,1,b[0]);goods(6,yb-22);
  awning(p,1,5,W-2,11,col,'#fff8ec',6);p.rect(1,3,W-2,2,b[3]);p.rect(1,2,W-2,1,b[4]);dim(p,7,18,W-14,2,.3);
  if(icon){p.rect((W>>1)-7,yb-12,15,11,'#5a3424');p.rect((W>>1)-6,yb-11,13,9,'#f8e4b0');p.sprite((W>>1)-4,yb-10,ICON[icon],{a:'#6c4a78',b:'#e08850',w:'#fffdf0'});}
  lantern(p,W-13,18,lit);p.outline();ground(p,W/2+1,yb-1,W/2-1,4);}

/** Boathouse: an open bay with a boat nosing out of it, door beside it. */
building('boathouse',{w:6,h:3,size:[116,118],paint(p,o,{lit}){const c=pickLook(o,{roof:'#6880a0',wall:'#d86c54',doorCol:'#f0e4c8',trim:'#fff8ec'}),r=ramp(c.roof),yb=115,yd=103,t=trimR(c.trim),wr=soft(c.wall,.6);
    wall(p,10,60,96,yd,c.wall,'vplank');
    slope(p,{y0:22,y1:62,xl0:18,xr0:98,xl1:3,xr1:112,r});ridge(p,17,99,20,r);eave(p,3,112,62,r,c.trim);
    // boat bay under its own gable
    wall(p,9,66,50,yd,c.wall,'vplank',{eave:0});
    gable(p,{cx:33,apex:38,eaveY:70,hw:30,back:18,r,trim:c.trim,face:(x,y)=>MAT.vplank(x-9,y,wr)});dim(p,59,72,3,yd-72,.3);
    for(let y=66;y<yb;y++)for(let x=14;x<54;x++){const u=(x-33.5)/20;if(y<86-Math.sqrt(Math.max(0,1-u*u))*18)continue;const e=y<87-Math.sqrt(Math.max(0,1-u*u*1.13))*16.5||x<16||x>51;p.set(x,y,e?t[y<86&&x<33?4:3]:y>yd-1?(y%4===0?'#5088c0':'#2c5c98'):lit?'#c88848':'#3c2c44');}
    for(const x of[22,45])p.line(x,78,x,86,'#c8a868');
    // the boat, bow on
    p.poly([[20,92],[47,92],[41,110],[26,110]],'#f8f4ec');p.poly([[20,92],[33,92],[33,110],[26,110]],'#ffffff');p.poly([[41,92],[47,92],[41,110],[38,110]],'#c8c8d4');p.poly([[24,104],[43,104],[41,110],[26,110]],'#e85848');p.rect(18,90,31,3,'#a8703c');p.rect(18,90,31,1,'#d8a868');p.rect(33,90,1,20,'#a8a0b0');p.rect(22,84,23,6,'#4878b8');p.rect(22,84,23,1,'#78a8e0');p.ell(33.5,98,2.5,2.5,'#f8d048');
    // crossed oars
    for(const s of[-1,1]){p.line(33+s*9,63,33-s*6,50,'#6c2c30',3.4);p.line(33+s*9,63,33-s*6,50,'#f0d090',1.6);p.ell(33+s*9,63,2.4,2.4,'#f8f4e8');}
    stilts(p,56,110,yd,yb,66);door(p,66,yd,{col:c.doorCol,lit,step:false});win(p,84,80,14,11,{lit,frame:c.trim,shutter:'#4c7cc0'});lantern(p,75,82,lit);
    lifeRing(p,103,78,4);p.rect(56,95,2,yb-95,'#8a5636');p.rect(12,96,2,yb-96,'#8a5636');glow(33,84,34);
    p.outline();waterLine(p,56,110,yd,yb,66);for(const x of[16,22,46])p.rect(x,111,6,1,'#d8f4ff');}});

/** Lighthouse on its rock. The lamp turns; at night the beam really sweeps the town. */
(function(){const N=20,ang=f=>f/N*Math.PI*2,cx=64,ly=30;
  const def=building('lighthouse',{w:3,h:3,size:[128,172],frames:N,fps:6,light:{},
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#d84c44',wall:'#f8f6f0',doorCol:'#3c78b0',trim:'#fffaf0'}),r=ramp(c.roof),w=soft(c.wall),t=trimR(c.trim),yb=169;
    // rock
    const s=ramp('#a49ca4');for(const[x,y,a,b]of[[46,160,10,9],[82,160,11,9],[64,158,18,11],[54,164,14,6],[76,165,15,5]])p.ball(x,y,a,b,s,{dither:.4});
    // keeper's lean-to
    wall(p,76,136,17,160,c.wall,'plaster',{eave:4});slope(p,{y0:124,y1:136,xl0:74,xr0:88,xl1:74,xr1:97,r,flare:0});eave(p,74,97,136,r,c.trim);win(p,83,144,6,7,{lit,frame:c.trim,sill:false});
    // tower with painted bands
    for(let y=48;y<yb-6;y++){const h=10.5+(y-48)/115*7.5,band=Math.floor((y-48)/23)&1,z=band?r:w;for(let x=Math.round(cx-h);x<=cx+h;x++){const u=(x-cx)/h;let q=u<-.72?mix(z[3],z[4],.5):u<-.1?z[3]:u<.5?z[2]:u<.8?mix(z[2],z[1],.55):z[1];if((y-48)%23===22)q=mix(q,SHADE,.25);p.set(x,y,q);}}
    for(const y of[66,90,114])win(p,cx-3,y,6,8,{lit,frame:c.trim,sill:false,cross:false});
    door(p,cx,yb-6,{col:c.doorCol,lit,h:20,step:false});const g=soft(STONE,.8);for(let k=0;k<3;k++){p.rect(cx-9-k,yb-6+k*3,18+k*2,3,g[3]);p.rect(cx-9-k,yb-6+k*3,18+k*2,1,g[4]);p.rect(cx-9-k,yb-4+k*3,18+k*2,1,g[1]);}
    // gallery and lamp room
    p.rect(cx-16,46,33,3,t[4]);p.rect(cx-16,48,33,2,'#5c5c74');dim(p,cx-11,50,23,4,.35);
    p.rect(cx-9,20,19,26,'#5c5c74');for(let y=22;y<44;y++)for(let x=cx-8;x<=cx+8;x++)p.set(x,y,lit?(Math.abs(x-cx)<4?'#ffffff':'#fff0a0'):(Math.abs(x-cx)<4?'#fff4b8':x<cx?'#c0e8f8':'#90c4e4'));for(const x of[cx-4,cx+4])p.rect(x,22,1,22,'#5c5c74');
    for(let x=cx-15;x<=cx+15;x+=5)p.rect(x,38,1,8,'#6c6c88');p.rect(cx-16,37,33,1,'#a8a8c0');
    for(let y=6;y<20;y++){const h=2+9.5*Math.sqrt((y-6)/14);for(let x=Math.round(cx-h);x<=cx+h;x++){const u=(x-cx)/h;p.set(x,y,r[u<-.4?3:u<.4?2:1]);}}p.rect(cx-12,19,25,2,t[4]);p.rect(cx-12,21,25,1,r[0]);p.ball(cx,4.5,2,2,'#f8d860',{spec:true});
    p.outline();for(const[x,w1]of[[36,12],[58,16],[82,14]])p.rect(x,yb+1,w1,1,'#e8f8ff');},
  live(p,o,f,lit){const a=ang(f),C=Math.cos(a),S=Math.sin(a),al=lit?['78','50','2c']:['40','28','18'],L=62;
    for(const s of[1,-1]){const dx=C*s,dy=S*s*.22,W=Math.round(L*Math.abs(dx)),g=Math.sign(dx);p.behind=dy<=0; // behind the lamp room while it points away from us
      for(let i=1;i<=W;i++){const t=i/W,h=1.5+t*10*(1-Math.abs(dy)),y=ly+dy*L*t;for(let j=Math.ceil(y-h);j<=y+h;j++)p.set(cx+g*i,j,'#fff6b0'+al[t<.35?0:t<.7?1:2]);}
      p.behind=false;if(S*s>.86){p.ell(cx,ly+2,7,7,'#fffbd8c0');p.rect(cx-11,ly+2,23,1,'#ffffff');p.rect(cx,ly-9,1,23,'#ffffff');}}}});
  // the light that sweeps over roofs and water, in step with the picture
  Object.defineProperty(def,'light',{get(){const o=World.objs.find(q=>q.def===def),a=ang(World.t/(60/6)+(o?o.seed:0)),L=[{x:24,y:-139,r:60,c:'#fff0b0'},{x:24,y:-18,r:34,c:'#ffd080',a:.7},{x:46,y:-24,r:22,c:'#ffd080',a:.7},...[-54,-78,-102].map(y=>({x:24,y,r:18,c:'#ffcf80',a:.7}))];
    for(const s of[1,-1])for(const[d,r]of[[56,30],[104,42],[160,54]])L.push({x:24+Math.cos(a)*s*d,y:-60+Math.sin(a)*s*d*.62,r,c:'#fff0b8',a:.75});return L;}});
})();

/** Nets drying on a rack, corks along the edge. */
thing('net_rack',{w:2,h:1,oy:2,size:[36,36],paint(p){for(const x of[3,30]){beam(p,x,5,x,33,3,'#8a5636');}p.rect(1,6,34,2,'#c89860');p.rect(1,8,34,1,'#7c4c34');drape(p,5,8,30,8,19,4,'#7cb8a8');for(const x of[7,13,19,25])p.ball(x,29+(x%3),2,2,x%2?'#f07050':'#f8f0d8');p.outline();ground(p,18,33,17,2.4);}});
/** Wicker crab pot. The crab prefers the roof. */
thing('crab_pot',{w:1,h:1,oy:1,size:[22,26],paint(p){const w=ramp('#c8965c');for(let y=11;y<23;y++)for(let x=2;x<20;x++){const e=y<16?Math.sqrt(1-Math.pow((16-y)/5.4,2))*9:9;if(Math.abs(x-10.5)>e)continue;p.set(x,y,(x+y)%5===0?w[3]:(x-y+40)%5===0?w[1]:'#5c4450');}
    for(const x of[2,10,18])for(let y=x===10?11:15;y<23;y++){p.set(x,y,w[3]);p.set(x+1,y,w[1]);}p.rect(1,21,20,3,w[2]);p.rect(1,21,20,1,w[4]);p.ell(6.5,18,2,2,'#38283c');
    const c=ramp('#f06048');p.ball(11,8,5,3.2,c,{spec:true});for(const s of[-1,1]){p.line(11+s*4,8,11+s*7,4,c[2]);p.ell(11+s*7,3.4,1.7,1.5,c[3]);p.set(11+s*7,2,'#5c2030');for(const k of[0,2])p.line(11+s*(3+k),10,11+s*(5+k),12,c[1]);p.rect(11+s*2,4,1,2,c[3]);p.set(11+s*2,3,'#302030');}p.outline();ground(p,12,23,9,1.8);}});
/** Channel buoy, rocking on the swell. */
thing('buoy',{w:1,h:1,oy:2,size:[26,38],frames:4,fps:3,paint(p){void p;glow(13,8,26,'#ff8868',.9);},
  live(p,o,f,lit){const s=[0,.12,0,-.12][f],dy=[0,1,1,0][f],q=new Px(26,38),c=ramp(o.color||'#e8503c'),w=soft('#fff8f0');
    for(let y=6;y<32;y++){const h=y<9?1.4:y<20?2+(y-9)*.32:y<30?8-(y-26)*(y-26)*.12:6;for(let x=-h;x<=h;x+=.5){const X=13+x+(26-y)*s,u=x/h,k=y<20?((y-9)%6<3?w:c):c;q.set(X,y+dy,y>28?'#48506c':k[u<-.4?3:u<.4?2:1]);}}
    q.rect(5+s*0,21+dy,17,2,w[2]);q.ball(13+20*s,5+dy,2.4,2.4,lit||f<2?'#fff0a0':'#f07050');q.outline();p.stamp(q,0,0);p.ell(13,33,9-f%2,1.8,'#d8f4ff90');p.ring(13,33,11-(f%2),2.4,'#ecfaff');}});
/** Rowing boat tied to a post, nodding gently. o.color = hull */
thing('rowboat_moored',{w:2,h:1,oy:3,size:[46,32],frames:4,fps:2,paint(){},live(p,o,f){const d=[0,1,1,0][f],q=new Px(46,32),h=ramp(o.color||'#e87050'),w=ramp('#c89058');
    q.poly([[3,12],[43,12],[37,24],[10,24]],h[2]);q.poly([[3,12],[43,12],[42,15],[4,15]],h[3]);q.poly([[7,20],[40,20],[37,24],[10,24]],h[1]);q.rect(5,17,36,1,'#fff4e0');
    q.ell(23,11.6,20,5,w[4]);q.ell(23,12,18.4,3.8,w[1]);q.ell(23,13,16.4,2.6,w[2]);for(let x=8;x<40;x+=5)q.rect(x,11,1,4,w[1]);
    for(const x of[14,27]){q.rect(x,8,5,8,w[3]);q.rect(x,8,5,1,w[4]);q.rect(x+4,8,1,8,w[0]);}q.line(35,16,40,5,'#f0d8a0',1.4);q.ell(40.4,4.4,1.6,2.6,'#fff4e0');q.outline();p.stamp(q,0,d);
    p.rect(1,4,4,24,'#7c5438');p.rect(1,4,1,24,'#a87850');p.rect(0,3,6,2,'#c89860');p.curve(4,8,9,14+d,7,13+d,'#f0e4c0');p.rect(0,29,7,1,'#d8f4ff');
    p.behind=true;p.ell(24,25+d,17,3,'#12285070');p.behind=false;p.rect(12+f%2,27+d,9,1,'#e8f8ff');p.rect(27-f%2,28+d,10,1,'#e8f8ffb0');}});

/** THE PALACE of Pond King Sal: a shed, two turrets made of rubbish, and a bathtub. */
building('palace_sal',{w:7,h:4,size:[136,148],frames:8,fps:5,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#8c6cc0',wall:'#b89878',gold:'#f8cc40'}),yb=145,g=ramp(c.gold),w=soft(c.wall,.8),tin=ramp('#9aa8b0'),r=ramp(c.roof);
    // left turret: a water tank under a beach umbrella
    for(let y=64;y<yb;y++)for(let x=13;x<41;x++){const u=(x-27)/14,q=r[u<-.7?3:u<-.3?4:u<.3?3:u<.7?2:1];p.set(x,y,(y-64)%7===6?mix(q,r[0],.45):q);}
    p.rect(13,92,28,3,g[3]);p.rect(13,95,28,1,g[1]);for(let x=13;x<41;x+=8){p.rect(x,57,5,8,r[3]);p.rect(x,57,5,1,r[4]);p.rect(x+4,57,1,8,r[1]);}
    p.rect(26,30,2,34,'#e8e0d0');for(let y=30;y<48;y++){const h=4+16*Math.pow((y-30)/18,.7);for(let x=Math.round(27-h);x<=27+h;x++){const u=(x-27)/h,k=Math.floor((Math.asin(clamp(u,-1,1))/Math.PI+.5)*7);p.set(x,y,(k&1?soft('#fff4e8'):ramp('#f07848'))[u<-.4?3:u<.45?2:1]);}}for(let x=7;x<=47;x+=6)p.rect(x,47,4,3,'#e8683c');
    win(p,22,72,9,11,{lit,frame:'#fff0c8',cross:true});
    // right turret: a tower of crates with a party-hat roof
    for(const[x,y,W,H,col]of[[95,112,29,33,'#c08c54'],[97,86,26,26,'#d0a068'],[96,62,27,24,'#b88048']]){const z=soft(col,.8);for(let j=0;j<H;j++)for(let i=0;i<W;i++)p.set(x+i,y+j,i<3||i>W-4||j<3||j>H-4?(i===0||j===0?z[4]:i===W-1||j===H-1?z[0]:z[3]):MAT.plank(i,j,z));for(let k=0;k<2;k++)p.line(x+3+k,y+H-4,x+W-5+k,y+3,k?z[1]:z[4]);}
    for(let y=26;y<62;y++){const h=1+15*(y-26)/36;for(let x=Math.round(109.5-h);x<=109.5+h;x++){const u=(x-109.5)/h,s=((y+Math.round(x*.5))%10)<4,z=s?g:ramp('#e85878');p.set(x,y,z[u<-.4?3:u<.4?2:1]);}}for(let x=93;x<127;x+=4)p.ball(x+1.5,62,2,2,'#fff4e0');
    win(p,105,69,9,10,{lit,frame:'#fff0c8'});p.rect(104,92,12,14,'#5a3424');p.rect(105,93,10,12,'#fff4d8');p.ball(110,98,2.4,2.4,'#f0b088');p.rect(107,94,6,2,g[3]);p.set(107,93,g[3]);p.set(110,93,g[3]);p.set(112,93,g[3]);p.rect(107,101,7,4,'#8c6cc0'); // the royal portrait
    // the shed itself
    for(let y=84;y<yb;y++)for(let x=39;x<97;x++)p.set(x,y,MAT.vplank(x-39,y,w));dim(p,39,84,58,5,.35);dim(p,93,84,4,yb-84,.2);
    for(const[x,y,W,col]of[[41,100,14,'#d0b088'],[80,122,15,'#98b0a0'],[43,128,12,'#c8a078']]){const z=soft(col);p.rect(x,y,W,5,z[2]);p.rect(x,y,W,1,z[3]);p.rect(x,y+4,W,1,z[0]);p.set(x+1,y+2,'#504860');p.set(x+W-2,y+2,'#504860');}
    // rusty tin roof
    for(let x=33;x<103;x++){const d=Math.abs(x-68),yt=66+Math.round(d*.18),ye=85+Math.round(d*.1);for(let y=yt;y<ye;y++){const u=x%5;let q=tin[u===0?1:u<3?3:2];if(vnoise(x/7,y/5,3)>.68)q=mix(q,'#c87040',.6);if(y===yt)q=tin[4];p.set(x,y,q);}p.rect(x,ye,1,2,tin[1]);p.set(x,ye+2,mix(w[0],SHADE,.5));}
    // cardboard crown over the door
    p.rect(52,70,3,6,'#7c4c34');p.rect(82,70,3,6,'#7c4c34');
    p.poly([[48,72],[46,48],[56,59],[62,44],[68.5,57],[75,44],[81,59],[91,48],[89,72]],g[2]);p.poly([[48,72],[46,48],[56,59],[62,44],[66,54],[56,72]],g[3]);p.rect(48,66,41,6,g[2]);p.rect(48,66,41,1,g[4]);p.rect(48,71,41,1,g[1]);for(const[x,k]of[[53,'#e85060'],[61,'#58b8e0'],[68,'#e85060'],[75,'#78c860'],[83,'#58b8e0']])p.ball(x,69,1.8,1.6,k,{spec:true});for(const[x,y]of[[46,47],[62,43],[75,43],[91,47]])p.ball(x,y,2,2,'#e85060',{spec:true});
    // sign, painted by the king himself
    p.rect(47,90,43,10,'#5a3424');p.rect(48,91,41,8,'#f8f0d8');p.rect(48,98,41,1,'#c8b898');word(p,51,92,'PALACE','#7848a8');p.sprite(81,92,['b.b.b','bbbbb','bbbbb','.....','.....'],{b:'#e0a020'});
    // curtain door
    p.rect(58,103,20,yb-103,'#5a3424');p.rect(60,105,16,yb-105,lit?'#f0a850':'#40284c');for(let y=105;y<yb;y++)for(const s of[-1,1]){const h=7-Math.round(Math.sin((y-105)/40*Math.PI)*3.4);for(let i=0;i<h;i++){const x=s<0?60+i:75-i;p.set(x,y,['#e05870','#c83c58','#a02848'][i%3]);}}p.rect(57,101,22,4,g[2]);p.rect(57,101,22,1,g[4]);for(let x=57;x<79;x+=3)p.rect(x,105,2,2,g[3]);glow(68,126,40);
    // red carpet, more or less
    for(let y=yb-2;y<yb+3;y++)for(let x=58;x<78;x++)p.set(x,y,x===59||x===76?g[3]:(x+y)%7===0?'#a82848':'#d03c58');
    // the bathtub, with duck
    const b=soft('#fbfaf6');for(let y=0;y<15;y++){const h=y<3?16:15.5-Math.pow((y-3)/12,2)*4;for(let x=-h;x<=h;x++){const u=x/h;p.set(29+x,yb-19+y,y<2?'#ffffff':b[u<-.5?3:u<.35?2:u<.75?1:0]);}}p.ell(29,yb-19,14,2.4,'#78c0e0');for(const x of[18,40]){p.ball(x,yb-3,2.4,3,g);}
    for(const[x,y,s]of[[20,-20,3],[25,-21,3.4],[37,-20,3.4],[41,-21,2.6],[33,-19,2.6]])p.ball(x,yb+y,s,s*.9,'#f0f8ff',{amb:.4});p.ball(31,yb-24,3.4,2.6,'#f8d840');p.ball(29,yb-28,2.2,2.2,'#f8d840');p.rect(25,yb-28,2,1,'#f07828');p.set(28,yb-29,'#302030');p.rect(42,yb-27,2,8,g[2]);p.rect(39,yb-27,5,2,g[3]);
    // garden gnome on guard
    p.poly([[89,yb-12],[92.5,yb-22],[96,yb-12]],'#4878c0');p.ball(92.5,yb-10,2.6,2.6,'#f8d0a8');p.ball(92.5,yb-6.5,3,2.6,'#ffffff');p.ball(92.5,yb-3,3.6,3,'#c84848');
    p.outline();castShadow(p,14,123,yb,30);},
  live(p,o,f){// flags on both turrets, and bunting between them
    const flagAt=(x,y,c,k)=>{const q=new Px(26,18),r=ramp(c);q.rect(3,1,1,17,'#6c5040');for(let i=0;i<16;i++){const s=Math.round(Math.sin(i*.5-(f+k)/8*Math.PI*2)*(i/9)),h=9-Math.floor(i*.42);for(let j=0;j<h;j++)q.set(4+i,2+s+j+Math.floor(i*.21),r[Math.sin(i*.5-(f+k)/8*Math.PI*2)>.2?3:2]);}q.outline();p.stamp(q,x-3,y);};
    flagAt(27,14,'#58a8e0',0);flagAt(109,10,'#f8c840',3);
}});

// ══ 8. SPOREHAM: LIVING IN MUSHROOMS ══════════════════════════
const CAPS=['#e0506c','#9c6cd8','#e8924c'];
/** Mushroom cap seen from the front: a dome with a softly drooping rim, freckles and shine.
 *  cx,cy = middle of the rim. o:{rim:droop, spots:[[x,y,r]..] in units of rx/ry, spot:'#hex', lit} */
function cap(p,cx,cy,rx,ry,col,o={}){const r=ramp(col),rim=o.rim||ry*.24;
  for(let y=Math.floor(cy-ry);y<=cy+rim;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const ex=(x-cx)/rx,up=y<cy,ey=up?(y-cy)/ry:(y-cy)/rim,q=ex*ex+ey*ey;if(q>.992)continue;
    const nz=Math.sqrt(1-Math.min(1,ex*ex+(up?ey*ey:0)));let v=.5+(-ex*.42-(up?ey:-.0)*.62+nz*.5)*.5-(up?0:ey*.32);p.set(x,y,p._tone(r,clamp((v-.29)/.78,0,.999),x,y,.55));}
  if(o.edge)for(let x=Math.round(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx;p.set(x,cy-Math.round(ry*Math.sqrt(Math.max(0,1-u*u)))-1,r[0]);}
  const sc=soft(o.spot||'#fff2dc',.9);p.clip();
  for(const[a,b,s]of o.spots||[]){const x=cx+a*rx,y=cy+b*ry,sx=s*Math.sqrt(Math.max(.15,1-a*a)),sy=s*(.55+.4*Math.min(1,-b+.2));p.ell(x+.6,y+1,sx,sy,r[1]);p.ell(x,y,sx,sy,sc[a>.45?1:2]);p.ell(x-sx*.2,y-sy*.25,sx*.6,sy*.5,sc[o.lit?4:3]);}
  // rim light along the lower edge
  for(let x=Math.ceil(cx-rx+2);x<=cx+rx-2;x++){const ex=(x-cx)/rx,y=Math.round(cy+Math.sqrt(1-ex*ex)*rim);p.set(x,y,r[0]);p.set(x,y-1,ex<.2?r[3]:r[2]);}
  p.unclip();}
/** The pale underside of a cap, ribbed with gills, glowing a little at night. */
function gills(p,cx,cy,rx,ry,lit,col='#f0d4c0'){const g=soft(col,.8);for(let y=Math.floor(cy);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const ex=(x-cx)/rx,ey=(y-cy)/ry;if(ex*ex+ey*ey>1)continue;const a=Math.round((x-cx)/(1+(y-cy)*.05));p.set(x,y,(a+300)%4===0?g[0]:lit?mix(g[1],'#ffe8a0',.4):mix(g[1],SHADE,.12));}}
/** Fat mushroom stem as a house wall. Bulges at the foot. */
function stem(p,cx,y0,yb,w0,w1,col='#f6ead6'){const r=soft(col,.7);for(let y=y0;y<yb;y++){const t=(y-y0)/(yb-y0),h=lerp(w0,w1,Math.pow(t,1.6))-(t>.93?(t-.93)*20:0);for(let x=Math.round(cx-h);x<=cx+h;x++){const u=(x-cx)/h;let q=u<-.75?r[3]:u<-.3?mix(r[2],r[3],.6):u<.35?r[2]:u<.72?mix(r[2],r[1],.35):mix(r[1],r[2],.35);const n=hash2(Math.round((u+1)*13),0,3);if(n<.24&&hash2(Math.round((u+1)*13),y>>4,5)<.55)q=mix(q,r[1],.45);if(y-y0<8)q=mix(q,'#7a4a78',y-y0<4?.45:.25);p.set(x,y,q);}}}
/** Little wild mushroom for doorsteps. */
function toadstool(p,x,yb,s,col,lit){p.rect(x-(s>3?1:0),yb-s-1,s>3?3:2,s+1,'#f4e8d8');p.rect(x+1,yb-s-1,1,s+1,'#c8b0b8');cap(p,x+.5,yb-s,s,s*.95,col,{rim:1.6});p.set(x-s*.3,yb-s*1.5,'#fff4e0');p.set(x+s*.4,yb-s*1.3,'#fff4e0');if(lit)glow(x,yb-s,16,col,.5);}
/** Round porthole window set in a wooden ring. */
function port(p,cx,cy,R,lit,wood='#9c6440'){const w=ramp(wood);p.ell(cx,cy,R+2,R+2,w[0]);p.ell(cx,cy,R+1.3,R+1.3,w[2]);p.ring(cx-.3,cy-.4,R+1,R+1,w[3]);for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(x*x+y*y>R*R+R*.4)continue;const d=x+y+2;p.set(cx+x,cy+y,x===0||y===0?w[2]:lit?(y<-1?'#fff0a8':y<2?'#ffd86c':'#f8b448'):d===0||d===1?'#e0f6ff':y<0?'#98d0f0':'#6cacdc');}glow(cx,cy,R*3+12,'#ffd080',.85);}
/** Arched plank door with a ring handle. */
function roundDoor(p,cx,yb,w,h,col,lit){const r=ramp(col),f=ramp('#a87048'),R=w/2;for(let y=-3;y<h;y++)for(let x=-w/2-3;x<=w/2+3;x++){const X=x,yy=y;const out=yy<R?Math.hypot(X,yy-R)<=R+2.6:Math.abs(X)<=R+2.6;if(!out)continue;const inn=yy<R?Math.hypot(X,yy-R)<=R:Math.abs(X)<=R;
    p.set(cx+x,yb-h+y,inn?(Math.abs(Math.round(x)+20)%4===0?r[1]:x<0?r[3]:r[2]):(Math.hypot(X,Math.min(0,yy-R))>R+1.7)?f[0]:f[x<0?4:2]);}
  p.ell(cx,yb-h+R-.5,2.4,2.4,r[0]);p.ell(cx,yb-h+R-.5,1.6,1.6,lit?'#ffe488':'#b0e0f4');p.rect(cx-R,yb-5,w,1,r[0]);p.rect(cx+R-3,yb-h/2+1,2,2,'#f8d860');
  const s=soft('#c8b8c0',.8);p.rect(cx-R-2,yb-1,w+5,1,s[4]);p.rect(cx-R-3,yb,w+7,2,s[2]);p.rect(cx-R-3,yb+1,w+7,1,s[1]);glow(cx,yb-9,24);}
/** Bent clay chimney growing out of a cap. */
function crook(p,x,y,h,col='#a87890'){p.limb([[x,y+h],[x-1,y+h*.55],[x+1,y+3]],3.6,2.8,col);p.rect(x-3,y,8,3,ramp(col)[3]);p.rect(x-3,y,8,1,ramp(col)[4]);p.rect(x-1,y,4,1,ramp(col)[0]);p.rect(x-3,y+3,8,1,ramp(col)[0]);}
const capOf=(o,v)=>o.cap||o.roof||CAPS[v];

/** Family mushroom. options cap (or roof), wall, doorCol, spot */
building('shroom_house',{w:5,h:4,size:[108,126],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=capOf(o,v),yb=123,cx=54;
    crook(p,82,9,24);
    gills(p,cx,64,45,13,lit);stem(p,cx,64,yb,29,38,o.wall);
    cap(p,cx,62,50,46,c,{rim:9,lit,spot:o.spot,spots:[[-.62,-.3,8],[-.18,-.68,9],[.42,-.62,6],[.78,-.26,7],[-.86,.02,5],[-.08,.02,5],[.6,.04,5]]});
    // window in the cap under its own little hood
    p.ell(64,46,10,9,ramp(c)[0]);port(p,64,46,5,lit);cap(p,64,40,11,7,c,{rim:2,edge:true});
    roundDoor(p,cx,yb,15,23,o.doorCol||'#5c9c78',lit);
    port(p,30,93,5,lit);port(p,78,93,5,lit);flowerBox(p,24,101,13,'#f8f0a0','#9c6440');
    lantern(p,65,91,lit);
    toadstool(p,18,yb,6,mix(c,'#f8d048',.35),lit);toadstool(p,25,yb+1,4,'#58c0b0',lit);toadstool(p,91,yb,5,'#58c0b0',lit);shrub(p,83,yb-2,6,4,'#f0a0e0','#4c8c68');
    glow(cx,70,64,mix(c,'#ffffff',.25),.4);
    p.outline();castShadow(p,18,92,yb,18);},
  live(p,o,f){smoke(p,83.5,8,f,8,'#f4e8ff');}});

/** Tall thin mushroom with a crooked wizard's-hat cap and a skirt halfway up. */
building('shroom_house_tall',{w:4,h:3,size:[86,146],frames:8,fps:4,
  paint(p,o,{lit,v}){const c=capOf(o,(v+1)%3),r=ramp(c),yb=143,cx=43;
    gills(p,cx,62,33,11,lit);stem(p,cx,60,yb,16,28,o.wall);
    // hat: widens downward, tip flops to the right
    for(let y=6;y<72;y++){const t=(y-6)/60,h=y<60?2+37*Math.pow(t,1.35)+Math.sin(t*9)*.8:0,bend=Math.pow(1-t,2)*15-Math.sin(t*3)*2;
      if(y<60)for(let x=Math.round(cx+bend-h);x<=cx+bend+h;x++){const u=(x-cx-bend)/h;let v2=.62-u*.42-(t-.5)*.18;p.set(x,y,p._tone(r,clamp(v2,0,.999),x,y,.55));}}
    for(let x=3;x<84;x++){const u=(x-41.5)/40,e=Math.sqrt(Math.max(0,1-u*u))*10;for(let y=58;y<=59+e;y++){const d=59+e-y;p.set(x,y,d<1?r[0]:d<2.4?r[u<.2?3:2]:p._tone(r,clamp(.62-u*.42-(y-58)*.02,0,.999),x,y,.55));}}
    p.clip();for(const[x,y,a,b]of[[24,52,6,4],[42,38,5,5],[56,55,6,4],[47,18,3,3],[36,63,5,2.6],[70,62,4,2.4],[13,61,4,2.4]]){p.ell(x+.6,y+1,a,b,r[1]);p.ell(x,y,a,b,'#fff2dc');p.ell(x-1,y-1,a*.6,b*.5,'#ffffff');}p.unclip();
    // skirt round the stem
    const k=soft('#fff0dc',.9);for(let x=19;x<68;x++){const u=(x-43.5)/24,e=Math.sqrt(Math.max(0,1-u*u))*5;for(let y=96;y<=98+e+((x%6)<3?1:0);y++)p.set(x,y,(x%6===5)?k[1]:u<-.3?k[4]:u<.4?k[3]:k[2]);}dim(p,22,105,42,3,.25);
    port(p,43,82,5,lit);port(p,29,116,4,lit);port(p,60,118,3,lit);
    roundDoor(p,48,yb,13,21,o.doorCol||'#c87848',lit);
    // lantern hanging from the brim
    p.rect(76,66,1,9,'#5c4a5c');p.ball(76.5,79,3.4,4,lit?'#ffe890':'#f0d8a0');p.rect(74,74,6,2,'#6c4a5c');glow(76,79,36,'#ffd080',.9);
    toadstool(p,21,yb,6,'#58c0b0',lit);toadstool(p,14,yb+1,4,c,lit);toadstool(p,72,yb,5,'#e8c050',lit);
    glow(cx,68,56,mix(c,'#ffffff',.25),.4);
    p.outline();castShadow(p,16,70,yb,18);},
  live(p,o,f){const t=['#fff6c0','#ffffff'];for(let i=0;i<3;i++){const a=(f+i*2.7)%8;p.set(58+i*3+Math.round(Math.sin(a)*2),12-a*1.5,t[i&1]+(a<5?'ff':'80'));}}});

/** Shop under one wide flat cap, with a shelf of jars in the window. */
building('shroom_shop',{w:5,h:3,size:[108,112],paint(p,o,{lit}){const c=o.cap||o.roof||'#48b0a0',yb=109,cx=54;
    gills(p,cx,56,46,12,lit);stem(p,cx,54,yb,36,41,o.wall);
    cap(p,cx,54,51,32,c,{rim:9,lit,spot:o.spot,spots:[[-.72,-.22,7],[-.36,-.62,8],[.16,-.76,6],[.58,-.5,8],[.86,-.08,5],[-.5,.06,5],[.36,.04,5]]});
    // board across the front of the cap
    p.rect(31,33,46,18,'#5a3444');p.rect(32,34,44,16,'#f8e8c4');p.rect(32,49,44,1,'#c8a080');p.rect(34,36,40,12,'#e8c8a0');p.rect(35,37,38,10,'#f8e8c4');p.sprite(37,38,ICON.shroom,{a:'#a83c58',b:'#f07088',w:'#fffdf0'});label(p,60,39,'SPORES','#6c3c70');
    display(p,17,80,20,15,'shroom',lit,'#e0b080');display(p,71,80,20,15,'shroom',lit,'#e0b080');
    awning(p,14,71,27,7,o.awning||'#f0a850','#fff8ec',5);awning(p,68,71,27,7,o.awning||'#f0a850','#fff8ec',5);
    roundDoor(p,cx,yb,15,23,o.doorCol||'#8c5cb0',lit);
    fruitCrate(p,17,yb-5,12,['#e8506c','#f8e8d8']);fruitCrate(p,78,yb-5,12,['#9c6cd8','#e8c0f0']);toadstool(p,97,yb,5,'#e8924c',lit);toadstool(p,11,yb,4,'#9c6cd8',lit);
    glow(cx,62,60,mix(c,'#ffffff',.3),.4);
    p.outline();castShadow(p,14,94,yb,18);}});

/** The inn: a big cap and a small cap grown together, a hanging bed sign and many warm windows. */
building('shroom_inn',{w:7,h:4,size:[144,148],frames:8,fps:5,
  paint(p,o,{lit}){const c=o.cap||o.roof||'#d8587c',c2=o.cap2||'#e8a04c',yb=145;
    crook(p,32,12,26);
    // smaller mushroom behind on the right
    gills(p,104,82,33,10,lit);stem(p,104,80,yb,24,29,o.wall);
    cap(p,104,80,37,32,c2,{rim:8,lit,spots:[[-.1,-.68,6],[.5,-.52,6],[.82,-.1,5],[.2,-.06,5],[-.45,-.3,5]]});
    // the big one
    gills(p,54,72,45,13,lit);stem(p,54,70,yb,31,38,o.wall);
    cap(p,54,68,51,52,c,{rim:10,lit,spots:[[-.6,-.34,9],[-.14,-.74,9],[.5,-.68,5],[.8,-.2,7],[-.88,.0,5],[-.22,-.08,7],[.32,.04,5]]});
    p.ell(68,47,10,9,ramp(c)[0]);port(p,68,47,5,lit);cap(p,68,41,11,7,c,{rim:2,edge:true});
    // two floors of windows
    port(p,32,97,5,lit);port(p,54,95,5,lit);port(p,31,122,5,lit);port(p,115,104,5,lit);port(p,110,127,5,lit);flowerBox(p,25,130,13,'#f8d048','#9c6440');flowerBox(p,104,135,13,'#f06078','#9c6440');
    // front door, porch hood and the sign with the bed on it
    cap(p,72,113,18,9,c2,{rim:4,spots:[[-.4,-.35,3],[.4,-.45,3]]});p.rect(57,117,3,yb-117,'#f4e8d8');p.rect(59,117,1,yb-117,'#c8b0b8');p.rect(85,117,3,yb-117,'#f4e8d8');p.rect(87,117,1,yb-117,'#c8b0b8');dim(p,60,117,25,3,.3);
    roundDoor(p,72,yb,15,23,o.doorCol||'#4c80b8',lit);
    hangSign(p,88,95,'bed',{a:'#5c3c6c',b:'#e8607c'});
    lantern(p,51,122,lit);
    toadstool(p,14,yb,6,'#58c0b0',lit);toadstool(p,21,yb+1,4,c2,lit);toadstool(p,134,yb,5,'#9c6cd8',lit);shrub(p,127,yb-2,6,4,'#f0a0e0','#4c8c68');
    glow(54,80,66,mix(c,'#ffffff',.25),.4);glow(104,90,46,mix(c2,'#ffffff',.25),.35);
    p.outline();castShadow(p,17,132,yb,20);},
  live(p,o,f){smoke(p,33.5,11,f,8,'#f4e8ff');}});

/** Street lamp that grew by itself. o.color */
thing('shroom_lamp',{w:1,h:1,oy:2,variants:1,size:[26,42],frames:4,fps:2,paint(p,o,{lit}){const c=o.color||'#70e0c8',r=ramp(c);p.limb([[14,40],[11,30],[12,20],[13,13]],2.8,1.8,'#f0e4d8');p.limb([[14,31],[19,27],[20,24]],1.2,.8,'#f0e4d8');
    if(lit)gills(p,13,13,8,5,true,'#ffffff');cap(p,13,13,10,10,lit?mix(c,'#ffffff',.3):c,{rim:3,lit,spot:'#ffffff',spots:[[-.5,-.35,2.6],[.15,-.65,2.4],[.6,-.15,2]]});cap(p,20.5,24,4,4,lit?mix(c,'#ffffff',.3):c,{rim:1.4});
    for(let x=6;x<21;x+=3)p.set(x,17,r[4]);toadstool(p,6,40,3,c);{const g=mix(c,'#ffffff',.35);glow(13,15,54,g,.95);glow(13,36,26,g,.5);}p.outline();ground(p,14,39,8,2.2);},
  live(p,o,f){const c=mix(o.color||'#70e0c8','#ffffff',.5);for(let i=0;i<3;i++){const t=((f+i*1.4)%4)/4;p.set(6+i*7+(f&1),30-t*12-i*3,c+(t<.6?'e0':'70'));}}});

/** Well of glowing spores under a mushroom roof. */
thing('spore_well',{w:2,h:2,oy:2,variants:1,size:[44,60],frames:8,fps:5,paint(p,o,{lit}){const c=o.cap||'#9c6cd8',s=soft('#b8a8c0',.9),yb=57;
    for(let y=0;y<17;y++)for(let x=-17;x<=17;x++){const e=Math.sqrt(1-x*x/306)*6;if(y>e+11)continue;const X=22+x,Y=yb-17+y;const u=x/17;let q=MAT.stone(x+40,y,s);if(u>.4)q=mix(q,SHADE,.2);if(u<-.6)q=mix(q,'#ffffff',.2);p.set(X,Y,q);}
    p.ell(22,yb-17,18,6.4,s[3]);p.ell(22,yb-17,17,5.6,s[4]);p.ell(22,yb-16.4,14,4.4,'#4c3c78');p.ell(22,yb-15.6,13,3.4,lit?'#a0fff0':'#70d8d0');p.ell(20,yb-16,7,1.6,'#e0fff8');
    for(const x of[6,35])p.limb([[x+1.5,yb-14],[x+(x<20?2:1),30],[x+1.5,20]],1.9,1.6,'#f0e4d8');
    p.rect(8,25,28,2,'#a87048');p.rect(8,25,28,1,'#d8a070');p.rect(21,27,1,9,'#d8c8a8');p.rect(19,35,6,5,'#a87048');p.rect(19,35,6,1,'#e0b080');p.rect(24,36,1,4,'#6c4030');
    cap(p,22,20,20,17,c,{rim:5,lit,spots:[[-.55,-.25,4],[0,-.68,4.4],[.55,-.38,3.6],[.1,0,3]]});
    glow(22,yb-17,44,'#80ffe8',.95);glow(22,24,30,c,.5);p.outline();ground(p,23,yb-1,19,4);},
  live(p,o,f){for(let i=0;i<6;i++){const t=((f/8+i*.29)%1),x=12+((i*13)%21)+Math.sin(t*6+i)*2;p.set(x,40-t*22,(i%2?'#b0fff0':'#f0c8ff')+(t<.7?'f0':'80'));if(i%3===0)p.set(x+1,40-t*22,'#ffffff'+(t<.7?'c0':'50'));}}});

/** Iris's mushroom telephone: dial in the stem, a toadstool at each end of the handset. */
thing('mushroom_telephone',{w:2,h:2,oy:2,variants:1,size:[46,56],frames:8,fps:6,label:'Listen',paint(p,o,{lit}){const c=o.cap||'#e0506c',yb=53;
    gills(p,22,25,15,6,lit);stem(p,22,25,yb,11,15);cap(p,22,24,20,15,c,{rim:5,lit,spots:[[-.6,-.2,3.4],[.62,-.2,3.4],[0,-.02,3]]});
    // rotary dial
    p.ell(22,39,8,8,'#6c4058');p.ell(22,39,7,7,'#f8e0b0');for(let i=0;i<8;i++){const a=-2.4+i*.66,X=Math.round(21.6+Math.cos(a)*5),Y=Math.round(38.6+Math.sin(a)*5);p.rect(X,Y,2,2,lit?'#30b8a0':'#5c3850');}p.ell(22,39,1.8,1.8,'#e0506c');p.set(21,38,'#ffc0c8');p.rect(28,42,2,1,'#c89858');
    // cradle
    p.rect(17,9,3,5,'#d8b080');p.rect(25,9,3,5,'#d8b080');
    toadstool(p,38,yb,5,'#58c0b0',lit);toadstool(p,7,yb+1,3,'#e8c050',lit);glow(22,30,40,'#90ffe0',.8);
    // cord down into the ground
    for(let i=0;i<17;i++)p.set(41-(i>11?0:0)+Math.round(Math.sin(i*1.3)*1.6),14+i*1.5,i&1?'#f8f0e0':'#c8b0c0');
    p.outline();ground(p,23,yb-1,18,3.4);},
  live(p,o,f){const ring=f<4,j=ring?(f&1?1:-1):0,q=new Px(46,24);q.limb([[9,9],[14,5],[22,4],[31,5],[36,9]],2.2,2.2,'#f0e4d8');cap(q,8,10,6,4.6,'#58c0b0',{rim:3});cap(q,37,10,6,4.6,'#58c0b0',{rim:3});q.set(6,8,'#ffffff');q.set(35,8,'#ffffff');q.outline();p.stamp(q,j,ring?1:2);
    if(ring)for(const s of[-1,1])for(const k of[0,1])if(f>k)p.curve(22+s*(18+k*3),2,22+s*(21+k*3),5,22+s*(19+k*3),8+k,'#ffffff');}});

/** The Truffle Pig's residence. Columns. Drapes. A silver trough. */
building('pigsty',{w:5,h:3,size:[94,104],paint(p,o,{lit}){const c=pickLook(o,{roof:'#d87c94',wall:'#faf4ee',trim:'#f4d890'}),r=ramp(c.roof),yb=101,cx=47,w=soft(c.wall),g=ramp('#f0c048');
    wall(p,9,52,76,yb-4,c.wall,'plaster');
    slope(p,{y0:20,y1:42,xl0:16,xr0:77,xl1:5,xr1:89,r});ridge(p,15,78,18,r);
    // entablature and pediment
    p.rect(5,42,85,3,g[4]);p.rect(5,45,85,7,w[2]);p.rect(5,51,85,1,w[0]);p.rect(5,44,85,1,g[1]);for(let x=8;x<88;x+=5)p.rect(x,46,2,3,w[1]);
    for(let y=16;y<43;y++){const h=(y-16)*1.32;for(let x=Math.round(cx-h);x<=cx+h;x++)p.set(x,y,Math.abs(x-cx)>h-2.6||y<18?g[x<cx?4:2]:Math.abs(x-cx)>h-4?w[0]:w[2]);}p.rect(11,42,73,2,g[2]);
    // crest: a pig's snout, crowned with a truffle
    p.ball(cx,34,8,6.6,'#f4a0b4',{dither:.4});for(const s of[-1,1]){p.poly([[cx+s*3,29],[cx+s*9,25],[cx+s*8,32]],'#e07c98');p.set(cx+s*4,32,'#40283c');p.set(cx+s*4,33,'#40283c');}p.ell(cx,36,4,2.8,'#f8b8c8');p.rect(cx-2,35,1,2,'#b04c70');p.rect(cx+2,35,1,2,'#b04c70');p.ball(cx,25,3,2.4,'#6c4838');p.set(cx-1,24,'#c09878');
    // rooms behind the columns
    p.rect(14,56,17,yb-60,lit?'#e8a860':'#8c4c74');p.rect(63,56,17,yb-60,lit?'#e8a860':'#8c4c74');p.rect(37,54,21,yb-54,'#6c4858');p.rect(39,56,17,yb-56,lit?'#f0b868':'#4c2c50');
    for(const[x0,W]of[[14,17],[63,17],[39,17]])for(let y=56;y<(W&&x0===39?yb:yb-5);y++)for(const s of[0,1]){const d=(y-56)/40,h=y<62?W/2:Math.round(6-Math.sin(Math.min(1,d)*Math.PI)*3);for(let i=0;i<h;i++)p.set(s?x0+W-1-i:x0+i,y,['#c85078','#a83860','#e07898'][i%3]);}
    for(const x of[14,63])p.rect(x,56,17,2,g[3]);p.rect(39,56,17,2,g[3]);
    // cushion and portrait
    p.ball(22.5,yb-9,8,3.6,'#7858b8');p.set(15,yb-9,g[3]);p.set(30,yb-9,g[3]);p.rect(67,66,9,11,g[3]);p.rect(68,67,7,9,'#88b8c8');p.ball(71.5,72,2.4,2.2,'#f4a0b4');p.rect(69,74,6,2,'#383850');
    for(const x of[8,31,58,81]){p.rect(x,55,6,yb-58,w[3]);p.rect(x,55,1,yb-58,'#ffffff');p.rect(x+2,55,1,yb-58,w[1]);p.rect(x+4,55,2,yb-58,w[1]);p.rect(x-1,52,8,3,g[3]);p.rect(x-1,54,8,1,g[1]);p.rect(x-1,yb-6,8,3,w[2]);}
    // marble steps
    const s=soft('#e4dce4',.8);p.rect(6,yb-3,84,2,s[4]);p.rect(6,yb-1,84,1,s[1]);p.rect(4,yb,88,2,s[2]);p.rect(36,yb-3,23,5,'#c84068');p.rect(36,yb-3,1,5,g[3]);p.rect(58,yb-3,1,5,g[3]);
    // silver trough under a cloche
    p.rect(62,yb-5,22,5,'#b8c4d0');p.rect(62,yb-5,22,1,'#f4f8fc');p.rect(63,yb-1,20,1,'#78849c');p.ball(73,yb-6,6.6,5.4,'#d0dce8',{spec:true});p.rect(66,yb-6,15,1,'#8894a8');p.ball(73,yb-12,1.4,1.4,g[3]);
    // plaque
    p.rect(33,46,29,7,'#6c4020');p.rect(34,46,27,6,g[3]);label(p,47.5,47,'LE STY','#6c3020');
    for(const x of[4,87]){p.rect(x-1,yb-7,7,7,'#c87850');p.rect(x-1,yb-7,7,1,'#f0a878');p.ball(x+2,yb-13,4.4,4.8,'#4ca058',{dither:.5});p.ball(x+2,yb-20,2.8,3,'#4ca058');}
    glow(22,75,30);glow(71,75,30);glow(47,82,36);
    p.outline();castShadow(p,6,89,yb,20);}});

// ══ 9. THE HIVE MEADOW ════════════════════════════════════════
/** Honeycomb roof tiles. */
ROWS.comb=(x,y,r)=>{const s=5,h=s*1.732,q=((x%(s*3))+s*3)%(s*3),w=((y%h)+h)%h,d=hexEdge(q,w,s);if(d<.75)return r[1];const n=hash2(Math.floor(x/(s*1.5)),Math.floor(y/h),3);return d<1.5?r[3]:n<.16?r[3]:n>.86?mix(r[2],r[1],.45):r[2];};
/** Bees on little loops: spots=[[x,y,radius]..], frame f of 8. */
function bees(p,spots,f){spots.forEach(([x,y,R],i)=>{const a=(f/8+i*.37)*Math.PI*2*(i&1?-1:1),X=Math.round(x+Math.cos(a)*R),Y=Math.round(y+Math.sin(a*2)*R*.45),d=Math.sin(a)*(i&1?-1:1)>0?1:-1;p.rect(X-1,Y,4,2,'#f8c828');p.set(X+(d>0?2:-1),Y,'#3c2818');p.set(X+(d>0?2:-1),Y+1,'#3c2818');p.set(X,Y,'#3c2818');p.set(X,Y+1,'#3c2818');const u=(f+i)&1;p.set(X,Y-1,'#ffffff');p.set(X+1,Y-1-u,'#ffffffd0');});}
/** Six-sided window. */
function hexWin(p,cx,cy,R,lit){const H=(k)=>[[-1,0],[-.5,-.87],[.5,-.87],[1,0],[.5,.87],[-.5,.87]].map(([a,b])=>[cx+a*k,cy+b*k]),f=trimR('#fff4dc');p.poly(H(R+3),f[0]);p.poly(H(R+2),f[3]);const q=new Px(p.w,p.h);q.poly(H(R),'#000');const g=new Px(R*2+4,R*2+4);glass(g,0,0,R*2+4,R*2+4,lit);for(let y=0;y<R*2+4;y++)for(let x=0;x<R*2+4;x++)if(q.get(cx-R-2+x,cy-R-2+y))p.set(cx-R-2+x,cy-R-2+y,g.d[y*g.w+x]);p.rect(cx,cy-R+1,1,R*2-1,f[2]);p.rect(cx-R+1,cy,R*2-1,1,f[2]);glow(cx,cy,R*3+10);}
/** Straw bee skep, w half-width, h height, standing on (cx,yb). */
function skep(p,cx,yb,w,h){const r=ramp('#e0ac48');for(let y=0;y<h;y++){const t=y/h,hw=w*Math.sqrt(1-Math.pow(1-t,2.2));for(let x=Math.round(-hw);x<=hw;x++){const u=x/hw,v=y%4;let q=r[u<-.45?3:u<.35?2:1];if(v===3)q=mix(q,r[0],.55);else if(v===0)q=mix(q,r[4],.4);if((x*2+y)%7===0&&v!==3)q=mix(q,r[1],.5);p.set(cx+x,yb-h+y,q);}}p.ell(cx,yb-h*.22,w*.24,h*.13,'#4c2c20');p.ell(cx,yb-h,w*.2,1.4,r[3]);}

/** Nora and August's house: honeycomb roof, six-sided windows, sunflowers, a bee for a weathervane. */
building('beekeeper_house',{w:6,h:3,size:[112,120],frames:8,fps:6,
  paint(p,o,{lit}){const c=pickLook(o,{roof:'#f0a828',wall:'#fcf0d4',doorCol:'#c8683c',trim:'#fff8e8'}),r=ramp(c.roof),yb=117,wr=soft(c.wall),wood='#a86c3c';
    chimney(p,24,20,10,20,'#c88860');
    wall(p,10,74,92,yb,c.wall);for(const x of[10,40,68,99])beam(p,x,74,x,yb-5,3,wood);footing(p,10,yb,92,5,'#c8b098');
    slope(p,{y0:28,y1:74,xl0:18,xr0:94,xl1:4,xr1:108,r,kind:'comb'});ridge(p,17,95,26,r);eave(p,4,108,74,r,c.trim);
    // gable on the right with a big hexagon
    wall(p,72,80,32,yb+1,c.wall,'plaster',{eave:0});footing(p,72,yb+1,32,5,'#c8b098');dim(p,69,80,3,yb-80,.25);
    gable(p,{cx:88,apex:46,eaveY:78,hw:20,back:20,r,trim:c.trim,face:()=>wr[2]});for(const x of[72,101])beam(p,x,80,x,yb-4,3,wood);beam(p,72,78,104,78,3,wood);
    hexWin(p,88,65,5,lit);hexWin(p,88,94,7,lit);flowerBox(p,80,103,17,'#f8d048');
    hexWin(p,25,94,7,lit);flowerBox(p,17,103,17,'#f06078');
    door(p,56,yb,{col:c.doorCol,lit,w:13,h:22});lantern(p,64,90,lit);
    // porch hood with a skep on top
    p.rect(43,90,1,1,wood);slope(p,{y0:83,y1:91,xl0:48,xr0:64,xl1:44,xr1:68,r,kind:'comb',flare:0});eave(p,44,68,91,r,c.trim);{const q=new Px(p.w,p.h);skep(q,56,84,7,12);q.outline();p.stamp(q,0,0);}
    // sunflowers
    for(const[x,h]of[[106,28],[6,23],[12,11]]){p.line(x,yb,x,yb-h,'#4c8c3c',1.6);p.ell(x-2,yb-h*.45,2.4,1.2,'#5ca848');p.ell(x+2,yb-h*.6,2.4,1.2,'#5ca848');p.ell(x,yb-h,4.4,4.4,'#f8c828');p.ring(x,yb-h,4.4,4.4,'#f0a020');p.ell(x,yb-h,2,2,'#7c4424');p.set(x-1,yb-h-1,'#b87840');}
    p.outline();castShadow(p,10,103,yb);},
  live(p,o,f){smoke(p,29.5,19,f);bees(p,[[44,78,7],[70,72,6],[100,52,5]],f);}});

/** Painted hive box on legs. o.color */
thing('hive_box',{w:1,h:1,oy:2,size:[24,34],frames:8,fps:9,paint(p,o,{v}){const c=o.color||['#f8f0dc','#88c8e0','#f8c060'][v],r=soft(c,.8),t=ramp('#98a4b8');
    for(const x of[5,16])p.rect(x,27,3,5,'#8a5a38');
    for(const[y,h]of[[9,8],[17,11]]){p.rect(4,y,16,h,r[2]);p.rect(4,y,16,1,r[4]);p.rect(4,y,2,h,r[3]);p.rect(18,y,2,h,r[1]);p.rect(4,y+h-1,16,1,r[0]);}
    p.rect(10,11,4,2,r[1]);p.rect(10,12,4,1,r[0]);p.rect(8,25,8,2,'#4c3028');p.rect(6,27,12,1,'#d8a868');
    p.rect(2,6,20,3,t[3]);p.rect(2,6,20,1,t[4]);p.rect(2,9,20,1,t[0]);p.sprite(9,18,['.b.b.','bbbbb','.bbb.','..b..'],{b:v===2?'#c86838':'#f0a828'});
    p.outline();ground(p,13,31,10,2.4);},
  live(p,o,f){bees(p,[[6,23,4],[17,14,5]],f);}});

/** Old straw skep on a stand under its own small roof. */
thing('hive_skep',{w:2,h:2,oy:2,variants:1,size:[44,54],frames:8,fps:8,paint(p){const yb=51;for(const x of[6,35])beam(p,x,14,x,yb,3,'#8a5636');beam(p,4,40,40,40,4,'#a8743c');beam(p,8,46,36,46,2,'#8a5636');
    skep(p,22,40,13,23);p.rect(18,40,8,1,'#5c3c28');
    const r=ramp('#d8a048');slope(p,{y0:3,y1:16,xl0:9,xr0:34,xl1:1,xr1:42,r,kind:'thatch',flare:.2});p.rect(8,1,29,3,r[3]);p.rect(8,1,29,1,r[4]);for(let x=1;x<43;x++)p.set(x,16+(x%3?0:1),r[1]);dim(p,9,17,26,3,.3);
    for(const[x,k]of[[4,0],[12,1],[33,3],[40,2]]){p.line(x,yb,x,yb-6,'#4c9040');p.ell(x,yb-7,1.6,1.6,BLOOMS[k]);p.set(x,yb-7,'#fff4a0');}
    p.outline();ground(p,23,yb-1,19,3.4);},
  live(p,o,f){bees(p,[[22,34,6],[10,26,5],[34,30,5]],f);}});

/** Honey stall: jars of gold in the sun. Talk across it. */
thing('honey_stall',{w:3,h:1,counter:true,oy:2,variants:1,size:[54,50],frames:8,fps:7,paint(p,o,{lit}){stall(p,o.color||'#f8b828',lit,(X,Y)=>{
    for(const[i,c]of['#f8b020','#f8d060','#e88c18','#f8b020','#f8d060','#e88c18'].entries()){const x=X+1+i*7,h=i%2?6:8,r=ramp(c);p.rect(x,Y+6-h,5,h,r[2]);p.rect(x,Y+6-h,1,h,r[4]);p.rect(x+4,Y+6-h,1,h,r[1]);p.rect(x,Y+4-h,5,2,['#e85868','#f8f4e8','#58a8d0'][i%3]);p.rect(x+1,Y+8-h,3,2,'#fff8e0');}},'honey');},
  live(p,o,f){bees(p,[[12,16,5],[42,20,6]],f);}});

// ══ 10. STREET FURNITURE ══════════════════════════════════════
const prop=(id,d)=>thing(id,Object.assign({oy:2},d));
/** Round stone basin wall: cx, top rim row, radii, wall height. Leaves the inside to the caller. */
function basin(p,cx,y0,rx,ry,h,col=STONE){const s=soft(col,.9);for(let y=0;y<h+ry;y++)for(let x=-rx;x<=rx;x++){const u=x/(rx+.3),e=Math.sqrt(1-u*u)*ry;if(y>e+h)continue;let q=MAT.stone(x+60,y,s);if(u>.45)q=mix(q,SHADE,.22);else if(u<-.6)q=mix(q,'#ffffff',.22);p.set(cx+x,y0+y,q);}
  p.ell(cx,y0,rx,ry,s[2]);p.ell(cx,y0-.6,rx,ry,s[4]);p.ell(cx,y0-.4,rx-2,ry-1.2,s[1]);}

/** Iron street lamp. */
prop('lamp',{w:1,h:1,variants:1,size:[22,54],paint(p,o,{lit}){const r=ramp(o.color||'#48605c');
  p.rect(10,16,3,34,r[2]);p.rect(10,16,1,34,r[4]);p.rect(12,16,1,34,r[1]);for(const[y,w]of[[48,9],[45,7],[30,5],[17,5]]){p.rect(11-(w>>1),y,w,y===48?3:2,r[2]);p.rect(11-(w>>1),y,w,1,r[4]);}
  p.curve(6,20,7,24,10,25,r[2]);p.curve(16,20,15,24,12,25,r[2]);
  p.poly([[6,5],[17,5],[15,16],[8,16]],lit?'#ffe488':'#f4e8c0');p.rect(9,6,3,8,lit?'#ffffff':'#fffbe8');p.poly([[14,5],[17,5],[15,16],[13,16]],lit?'#ffc458':'#d4c498');p.rect(11,5,1,11,r[1]);p.line(6,5,8,16,r[2]);p.line(16,5,14,16,r[1]);
  p.rect(5,4,13,2,r[2]);p.rect(5,4,13,1,r[4]);p.rect(7,2,9,2,r[3]);p.rect(10,0,3,2,'#e8b840');p.rect(8,16,7,1,r[1]);
  glow(11,10,62,'#ffd890',1);glow(11,46,30,'#ffcf80',.6);p.outline();ground(p,12,50,7,2.2);}});

/** Park bench, facing the camera. o.color paints the slats */
prop('bench',{w:2,h:1,size:[36,24],variants:1,paint(p,o){const w=ramp(o.color||'#c07c44'),i=ramp('#50587c');for(const x of[4,29]){p.rect(x,4,2,17,i[2]);p.rect(x,4,1,17,i[3]);p.rect(x-1,15,4,6,i[1]);p.rect(x-1,15,1,6,i[3]);}
  for(const y of[2,6]){p.rect(2,y,32,3,w[2]);p.rect(2,y,32,1,w[4]);p.rect(2,y+2,32,1,w[1]);}p.rect(1,11,34,4,w[3]);p.rect(1,11,34,1,w[4]);p.rect(1,13,34,1,w[1]);p.rect(1,15,34,2,w[1]);p.outline();ground(p,19,20,16,2.4);}});

/** Wooden notice on a post. o.icon draws a picture instead of writing */
prop('sign',{w:1,h:1,label:'Read',variants:1,size:[22,24],paint(p,o){const w=ramp('#d09a58');p.rect(9,12,4,10,w[1]);p.rect(9,12,1,10,w[2]);p.rect(2,2,18,12,w[2]);p.rect(2,2,18,1,w[4]);p.rect(2,2,1,12,w[3]);p.rect(2,13,18,1,w[0]);p.rect(19,3,1,10,w[1]);
  if(o.icon&&ICON[o.icon])p.sprite(7,4,ICON[o.icon],{a:'#6c4028',b:'#e07848',w:'#fffdf0'});else{p.rect(4,5,13,1,w[0]);p.rect(4,8,11,1,w[0]);p.rect(4,10,7,1,w[0]);}p.set(3,3,w[4]);p.outline();ground(p,12,21,6,1.8);}});

/** Finger post. o.left / o.right / o.up: short words (6 letters) or true for a plain arrow */
prop('signpost',{w:1,h:1,label:'Read',variants:1,size:[62,46],paint(p,o){const w=ramp('#c89050'),any=o.left||o.right||o.up,L=any?o.left:true,R=any?o.right:true,cx=30;
  p.rect(cx-1,4,4,39,w[1]);p.rect(cx-1,4,1,39,w[3]);p.rect(cx+2,4,1,39,w[0]);p.ball(cx+.5,3,2.6,2.2,'#e8b840',{spec:true});
  const arm=(txt,dir,y,col)=>{const c=ramp(col),W=typeof txt==='string'?Math.max(16,wordW(txt)+5):17,x=dir<0?cx+4-W:cx-3;for(let j=0;j<10;j++){const tip=4-Math.abs(j-4.5)*.9;for(let i=-Math.round(dir<0?tip:0);i<W+Math.round(dir>0?tip:0);i++)p.set(x+i,y+j,j===0?c[4]:j===9?c[1]:c[3]);}
    if(typeof txt==='string')word(p,x+(dir<0?2:3),y+3,txt.toUpperCase(),'#5c3424');else{p.rect(x+3,y+3,W-7,1,c[0]);p.rect(x+3,y+6,W-10,1,c[0]);}p.set(cx,y+1,'#5c5c74');};
  let y=8;if(o.up){const s=o.up===true?'':o.up.toUpperCase(),W=Math.max(12,wordW(s)+6),x=cx+1-(W>>1),c=ramp('#f0d8a8');p.rect(x,y,W,10,c[3]);p.rect(x,y,W,1,c[4]);p.rect(x,y+9,W,1,c[1]);word(p,x+3,y+3,s,'#5c3424');y+=12;}
  if(R){arm(R,1,y,'#e8c078');y+=11;}if(L)arm(L,-1,y,'#f0d8a8');p.rect(cx-3,41,8,2,'#8c9468');p.outline();ground(p,cx+2,42,7,2);}});

/** Village noticeboard with a little roof. One of the slips is not from around here. */
prop('noticeboard',{w:2,h:1,label:'Read',variants:1,size:[42,42],paint(p,o){const w='#a06c40';for(const x of[4,34])beam(p,x,8,x,40,4,w);p.rect(5,11,32,21,'#5a3424');p.rect(7,13,28,17,'#d8a468');for(let i=0;i<40;i++){const h=hash2(i,3)*28|0,g=hash2(3,i)*17|0;p.set(7+h,13+g,i&1?'#e8bc84':'#c08c54');}
  const note=(x,y,W,H,c,pin,l=2)=>{p.rect(x,y,W,H,c);p.rect(x+W-1,y+1,1,H-1,mix(c,SHADE,.2));p.rect(x,y+H-1,W,1,mix(c,SHADE,.3));for(let k=0;k<l;k++)p.rect(x+1,y+3+k*2,W-3-(k&1),1,mix(c,SHADE,.5));p.set(x+(W>>1),y,pin);};
  note(9,14,8,10,'#fffdf0','#e84850',3);note(19,15,7,7,'#ffe898','#4878d8');note(27,14,7,9,'#f8c8d8','#e84850',2);note(12,25,9,5,'#c8e8f8','#48a050',1);note(23,23,8,6,'#b8f8c8','#40306c',1);
  const r=ramp(o.roof||'#58a068');slope(p,{y0:2,y1:10,xl0:5,xr0:36,xl1:1,xr1:40,r,flare:0});p.rect(5,1,32,1,r[4]);p.rect(1,10,40,1,r[0]);p.outline();ground(p,22,39,18,2.4);}});

/** Letterbox on a post. o.color, o.mail raises the flag */
prop('mailbox',{w:1,h:1,label:'Look',size:[20,28],paint(p,o,{v}){const c=ramp(o.color||['#e05048','#4c80c8','#50a868'][v]);p.rect(8,14,4,12,'#a87444');p.rect(8,14,1,12,'#d09c64');p.rect(11,14,1,12,'#74482c');
  for(let y=0;y<11;y++)for(let x=0;x<15;x++){if(y<4&&(x-7)*(x-7)+(y-6)*(y-6)>56)continue;p.set(2+x,4+y,y===10?c[0]:x>10?c[1]:y<2?c[4]:x<2?c[3]:c[2]);}p.rect(5,9,6,1,c[0]);p.rect(5,10,6,1,c[3]);
  const up=o.mail!==false;p.rect(17,up?2:9,1,up?8:2,'#f8d048');p.rect(up?17:17,up?2:9,3,3,'#f8d048');if(up){p.rect(6,6,6,3,'#fffdf0');p.set(9,7,'#e84850');}p.outline();ground(p,11,25,5,1.8);}});

/** Stone wishing well with a tiled roof and a bucket. */
prop('well',{w:2,h:2,variants:1,size:[44,58],paint(p,o){const r=ramp(o.roof||'#d8604c'),yb=55;basin(p,21.5,yb-17,17,6,11);p.ell(21.5,yb-16.4,14,4.2,'#3c4478');p.ell(21.5,yb-15.4,12.6,3,'#5490d0');p.ell(18,yb-16,5,1,'#b8e0f8');
  for(const x of[5,34])beam(p,x,16,x,yb-13,4,'#9a6844');p.rect(8,25,27,2,'#c08850');p.rect(8,25,27,1,'#e8b880');p.rect(21,26,1,8,'#e8dcc0');p.rect(17,33,9,7,'#a87048');p.rect(17,33,9,1,'#e0b078');p.rect(17,36,9,1,'#5c6480');p.rect(25,33,1,7,'#6c4030');p.rect(37,24,4,2,'#8890a8');p.rect(40,24,2,5,'#8890a8');
  slope(p,{y0:5,y1:20,xl0:10,xr0:33,xl1:1,xr1:42,r,flare:.3});ridge(p,9,34,3,r);p.rect(1,20,42,1,'#fff4dc');p.rect(1,21,42,1,r[0]);
  shrub(p,6,yb-2,4,3,'#f8f8f0');p.outline();ground(p,23,yb-1,19,4);}});

/** Two-tier fountain. Water leaps in arcs and rings spread in the pool. o.statue:'bug' is on top by default */
prop('fountain',{w:3,h:3,variants:1,size:[58,68],frames:6,fps:8,paint(p,o){const s=soft(o.stone||'#d0c8d0',.85),W=ramp('#58a8e8'),yb=65;basin(p,28.5,yb-19,27,10,9,o.stone||'#d0c8d0');p.ell(28.5,yb-18.5,24,8,W[1]);p.ell(28.5,yb-17.5,23,7,W[2]);p.ell(24,yb-19,14,3.4,W[3]);
  for(let y=26;y<49;y++){const h=y<30?3:y>44?6:4;for(let x=-h;x<=h;x++)p.set(28.5+x,y,s[x<-1?4:x<2?2:1]);}
  for(let y=0;y<7;y++)for(let x=-14;x<=14;x++){const e=Math.sqrt(1-x*x/210);if(y>e*6)continue;p.set(28.5+x,24+y,s[x<-6?4:x<5?2:1]);}p.ell(28.5,24,14.5,3.6,s[4]);p.ell(28.5,24.2,12.6,2.6,W[2]);p.ell(26,23.8,7,1.2,W[4]);
  // a bronze scarab holds up the jet
  p.rect(26,18,6,6,s[2]);p.ball(28.5,14,5,5.4,'#e0a838',{spec:true});p.line(28.5,11,28.5,19,'#a06c20');p.ball(28.5,9,2.6,2,'#b87c28');for(const k of[-1,1]){p.line(28.5+k*4,13,28.5+k*7,11,'#a06c20');p.line(28.5+k*4,16,28.5+k*7,18,'#a06c20');}
  p.outline();ground(p,31,yb-3,28,5);},
  live(p,o,f){const W=['#ffffff','#d0f0ff','#98d4f8'],cx=28.5; // jets, curtains of drops, rings in the pool
    for(const s of[-1,1])for(const[dx,h,y1]of[[10,6,22],[20,8,47]])for(let i=0;i<=26;i++){const t=i/26,x=cx+s*(1+dx*t),y=8-Math.sin(t*Math.PI*.8)*h+(y1-8)*t*t*t,k=(i-f+60)%6;p.set(x,y,k<2?W[0]:k<4?W[1]:W[2]+(t>.4?'90':'e0'));if(k<3)p.set(x,y+1,W[2]+'e0');}
    p.rect(28,1+(f&1),2,6,'#ffffff');
    for(const x of[15,18,39,42])for(let y=27;y<46;y++){const k=(y-f*2+x*2+60)%12;if(k<7)p.set(x,y,W[k<2?2:k<5?1:0]);}
    for(const[x,y,k]of[[16,48,0],[41,48,3]]){const r=(f+k)%6;p.ring(x,y,3+r,1+r*.35,r<4?'#e0f6ff':'#a0d4f8');}p.rect(23+f,53,5,1,'#c0e8ff');p.rect(36-f,51,4,1,'#c0e8ff');}});

/** Bronze of the town's most famous sleeper: a child curled round a bug net. Who it is depends on who you are. */
prop('statue_kid',{w:2,h:2,label:'Read',variants:1,size:[46,60],paint(p){const b=ramp('#b07c44'),g='#70b098',s=soft('#c8c0c8',.9),yb=57;
  // plinth
  p.rect(3,yb-6,38,6,s[2]);p.rect(3,yb-6,38,1,s[4]);p.rect(38,yb-5,3,5,s[1]);p.rect(6,yb-20,32,14,s[2]);p.rect(6,yb-20,3,14,s[3]);p.rect(35,yb-20,3,14,s[1]);p.rect(4,yb-23,36,4,s[3]);p.rect(4,yb-23,36,1,s[4]);p.rect(4,yb-20,36,1,s[0]);p.rect(12,yb-17,20,8,'#7c5828');p.rect(13,yb-16,18,6,'#e8b848');for(const[x,n]of[[14,5],[21,4],[27,3]]){const y=yb-11-n;p.rect(x,y,n,1,'#6c3c18');p.rect(x,y+n-1,n,1,'#6c3c18');for(let i=1;i<n-1;i++)p.set(x+n-1-i,y+i,'#6c3c18');}
  // net, planted upright behind
  const T=yb-23;p.line(36,T,38,14,b[1],1.8);p.ring(38.5,8,6,6.4,b[3],1.6);p.ring(39,8.4,6,6.4,b[1]);p.ring(38.3,7.8,6,6.2,b[3]);
  // lying on one side, knees drawn up, cheek on a folded arm
  p.limb([[27,T-5],[35,T-8],[37,T-3]],3.6,3,b);p.limb([[36,T-2],[31,T-1.5]],2.2,2,b);p.ball(24,T-6,8,6,b);p.limb([[19,T-7],[17,T-3],[12,T-1.5]],2.4,1.8,b);
  p.ball(12,T-7,7,6.4,b);
  p.sprite(5,T-15,['.....34422......','...3344332211...','..334443332221..','.33444333222111.','.33443332222111.','.33333322221111.','444433333322221.','033333322222111.'],{0:b[0],1:b[1],2:b[2],3:b[3],4:b[4]}); // the famous cap
  p.rect(6,T-7,11,6,b[3]);p.rect(7,T-1,8,1,b[2]);p.rect(15,T-6,2,5,b[2]);for(const x of[7,12]){p.rect(x,T-4,3,1,b[0]);p.set(x-1,T-5,b[0]);p.set(x+3,T-5,b[0]);}p.set(11,T-3,b[2]);p.rect(10,T-2,2,1,b[0]);p.line(18,T-10,19,T-2,b[0]);p.line(24,T-11,25,T-6,b[1]);
  if(Chars.whoIs()==='girl')p.sprite(17,T-12,['...0000...','044033320.','0440343320','0440034320','.00.034320','....034320','....034320','...0343210','...0343210','...034320.','...034320.','..0343210.','..034320..','..034320..','..03320...','.03320....','.0320.....','.00.......'],{0:b[0],1:b[1],2:b[2],3:b[3],4:b[4]});   // her ponytail, from behind the cap and over the edge
  p.rect(34,T-3,6,3,b[3]);p.rect(34,T-1,7,1,b[0]);p.rect(38,T-3,2,2,b[4]);
  // verdigris in the folds
  p.clip();for(const[x,y,w]of[[20,T-10,5],[29,T-9,4],[9,T-14,3],[22,T-1,7],[34,3,3],[17,T-9,2]])p.rect(x,y,w,1,g);p.unclip();
  // somebody leaves flowers
  for(const[x,k]of[[7,0],[11,1],[35,5]]){p.line(x,yb-1,x+1,yb-4,'#4c9040');p.ell(x+1,yb-5,1.6,1.6,BLOOMS[k]);p.set(x+1,yb-5,'#fff4a0');}
  p.outline();for(let y=3;y<14;y++)for(let x=33;x<45;x++)if(Math.hypot(x-38.4,(y-8)*.95)<4.4)p.set(x,y,(x+y)%3===0||(x-y+30)%3===0?b[3]+'b0':null);ground(p,24,yb-1,20,3.4);}});

/** Terracotta pot. o.color = blossom */
prop('flowerpot',{w:1,h:1,size:[22,27],paint(p,o,{v}){const c=ramp('#d07848'),g=ramp('#3f9c48'),b=ramp(o.color||BLOOMS[v]);
  p.poly([[6,16],[16,16],[14,25],[8,25]],c[2]);p.rect(6,17,2,7,c[3]);p.rect(13,17,2,7,c[1]);p.rect(5,14,12,3,c[3]);p.rect(5,14,12,1,c[4]);p.rect(15,15,2,2,c[1]);p.rect(6,17,10,1,c[0]);
  // leaves over the rim, then five proper flowers
  for(const[x,y,r]of[[6,12,3.2],[16,12,3.2],[11,11,4.4],[8,9,3],[14,9,3]]){p.ell(x+.6,y+.8,r,r*.8,g[1]);p.ell(x,y,r*.8,r*.6,g[2]);p.set(x-1,y-1,g[3]);}for(const[x,y]of[[4,14],[8,15],[17,14]]){p.rect(x,y,2,2,g[2]);p.set(x,y,g[3]);}
  for(const[x,y]of[[15,5],[6,6],[17,10],[4,11],[11,9]]){p.rect(x-1,y-2,3,5,b[2]);p.rect(x-2,y-1,5,3,b[2]);p.set(x-1,y-1,b[4]);p.set(x,y-2,b[3]);p.set(x-2,y,b[3]);p.set(x+1,y+1,b[1]);p.set(x+2,y+1,b[1]);p.rect(x,y,1,1,'#ffe060');}
  p.outline();ground(p,12,24,6,1.8);}});
/** Long wooden planter. o.color = blossom */
prop('planter',{w:2,h:1,size:[38,27],paint(p,o,{v}){const w=ramp('#b87c48'),g=ramp('#3f9c48'),cs=o.color?[o.color,'#f8f4ff']:[BLOOMS[v],BLOOMS[(v+1)%6],'#f8f4ff'];
  for(let i=0;i<8;i++){const x=5+i*4,y=12-(i&1)*2;p.ell(x+.6,y+1,3.6,4,g[1]);p.ell(x,y,2.8,2.8,g[2]);p.set(x-1,y-2,g[4]);p.set(x,y-2,g[3]);}
  for(let i=0;i<8;i++){const x=4+i*4.2,y=[6,10,4,9,5,10,4,8][i],c=ramp(cs[i%cs.length]),X=Math.round(x);p.rect(X-1,y-2,3,5,c[2]);p.rect(X-2,y-1,5,3,c[2]);p.set(X-1,y-1,c[4]);p.set(X,y-2,c[3]);p.set(X-2,y,c[3]);p.set(X+1,y+1,c[1]);p.set(X+2,y+1,c[1]);p.set(X,y,'#ffe060');}
  p.rect(2,15,33,9,w[2]);p.rect(2,15,33,1,w[4]);p.rect(2,19,33,1,w[1]);p.rect(2,20,33,1,w[3]);p.rect(2,23,33,1,w[0]);for(const x of[2,32]){p.rect(x,14,3,11,w[3]);p.rect(x+2,14,1,11,w[1]);p.rect(x,14,3,1,w[4]);}
  for(const x of[9,17,25]){p.rect(x,14,3,3,g[2]);p.set(x,14,g[3]);p.set(x+1,17,g[2]);p.set(x+2,16,g[1]);}p.outline();ground(p,20,23,16,2);}});
prop('barrel',{w:1,h:1,variants:1,size:[18,22],paint(p,o){cask(p,8.5,20,{w:6,h:16,col:o.color,fill:o.water?'#68b0e8':undefined});p.outline();ground(p,10,19,7,1.8);}});
/** Slatted crate. o.fill: 'apples' | 'cabbage' | 'oranges' leaves the lid off */
prop('crate',{w:1,h:1,variants:1,size:[20,22],paint(p,o){const w=ramp('#c8925a'),F={apples:'#e84858',cabbage:'#88c860',oranges:'#f8a030'}[o.fill];
  if(F){p.rect(2,6,16,4,w[0]);for(const[x,y]of[[5,6],[10,5],[15,6],[7,8],[13,8]])p.ball(x,y,2.6,2.6,F,{spec:true});}else{p.rect(2,3,16,6,w[3]);p.rect(2,3,16,1,w[4]);for(const x of[6,11,15])p.rect(x,4,1,5,w[1]);}
  p.rect(2,9,16,11,w[2]);for(const y of[9,13,17]){p.rect(2,y,16,1,w[4]);p.rect(2,y+3,16,1,w[1]);}for(const x of[2,15]){p.rect(x,9,3,11,w[3]);p.rect(x+2,9,1,11,w[1]);}if(!F)for(let k=0;k<2;k++)p.line(5+k,18,13+k,11,k?w[1]:w[4]);p.outline();ground(p,11,18,9,2);}});
/** Haystack with a fork stuck in it. */
prop('haystack',{w:2,h:2,variants:1,size:[44,46],paint(p){const r=ramp('#e8b848');p.line(31,4,26,22,'#8a5636',2);for(const k of[-2,0,2])p.line(31+k,3,32+k,-2,'#8890a8');
  for(let y=6;y<42;y++){const t=(y-6)/36,h=19*Math.pow(t,.55)+(y>38?(38-y)*.8:0);for(let x=Math.round(21-h);x<=21+h;x++){const u=(x-21)/h,n=hash2(x,(y+x%3)>>2,4);let q=r[u<-.4?3:u<.4?2:1];if(n<.16)q=mix(q,r[0],.5);else if(n>.82)q=mix(q,r[4],.7);if((y-6)%11===10&&hash2(x,y)<.75)q=mix(q,r[0],.45);p.set(x,y,q);}}
  for(const[x,y]of[[4,38],[8,40],[33,40],[38,37],[14,13],[27,12]])p.line(x,y,x+(x<21?-3:3),y+2,r[3]);p.rect(20,3,2,4,'#a87848');p.outline();ground(p,23,41,20,3);}});

/** Washing on the line. Sheets, a stripy shirt, one odd sock. */
prop('clothesline',{w:3,h:1,variants:1,size:[56,48],frames:6,fps:5,paint(p){for(const x of[2,50]){beam(p,x,6,x,45,3,'#9a6844');p.rect(x-2,8,7,2,'#c89860');}p.outline();ground(p,28,44,22,2);},
  live(p,o,f){const q=new Px(56,48),wave=(x,y)=>Math.round(Math.sin(x*.35+f/6*Math.PI*2)*(y/14)*1.2),sag=x=>9+Math.round(Math.sin((x-4)/48*Math.PI)*3);for(let x=4;x<52;x++)p.set(x,sag(x),'#f4ecd8');
    const cloth=(x0,W,H,fn)=>{for(let x=0;x<W;x++)for(let y=0;y<H;y++){const c=fn(x,y);if(c)q.set(x0+x+wave(x0+x,y),sag(x0+x)+1+y,c);}for(const x of[x0+1,x0+W-2])q.rect(x,sag(x)-1,1,3,'#e8a050');};
    const s=soft('#f8f4f8');cloth(7,14,20,(x,y)=>y>17?s[1]:(x+f)%7<2?s[1]:(x+f)%7<4?s[2]:s[4]);
    cloth(23,13,13,(x,y)=>y<4||(x>2&&x<10)?(y>11?'#a83848':(y%4<2?'#e85868':'#fff4ec')):null);
    cloth(38,3,9,(x,y)=>y>6?'#f8d048':'#58a8d8');cloth(43,6,12,(x,y)=>y<3||x<2||x>3?(x===5||y===11?'#3c5c98':'#5c84c8'):null);q.outline();p.stamp(q,0,0);}});

/** White pickets. Tiles sideways; v:true runs up and down the screen. o.color */
prop('picketfence',{w:1,h:1,variants:1,oy:0,size:[16,22],paint(p,o){const c=soft(o.color||'#fbf6ec',.8),dk=mix(c[0],SHADE,.35);
  if(o.v===true){ // seen end-on: one picket behind the other, the rail showing between them
    p.rect(6,0,4,22,dk);p.rect(7,0,2,22,c[1]);for(const y of[-2,6,14]){p.rect(5,y+1,6,8,dk);p.rect(6,y,4,1,dk);p.rect(6,y+1,4,6,c[2]);p.rect(6,y+1,4,1,c[4]);p.rect(6,y+1,1,6,c[4]);p.rect(9,y+2,1,5,c[1]);p.rect(6,y+7,4,1,c[0]);}return;}
  for(const y of[9,16]){p.rect(0,y-1,16,1,dk);p.rect(0,y,16,1,c[2]);p.rect(0,y+1,16,1,c[1]);p.rect(0,y+2,16,1,dk);}
  for(const x of[2,10]){p.rect(x-1,5,6,17,dk);p.rect(x,4,4,1,dk);p.rect(x+1,3,2,1,dk);p.rect(x,5,4,16,c[2]);p.rect(x+1,4,2,1,c[4]);p.rect(x,5,1,16,c[4]);p.rect(x+3,6,1,15,c[1]);}}});
/** Garden gate between two posts. open:true swings it wide (add solid:false on the map) */
prop('gate',{w:2,h:1,variants:1,oy:1,size:[38,32],paint(p,o){const c=soft(o.color||'#fbf6ec',.8),leaf=(x,W,flip)=>{for(let i=0;i<W;i++){const t=(flip?W-1-i:i)/(W-1),top=8+Math.round(t*t*4),k=i%4;if(k===3){for(const y of[13,23])p.rect(x+i,y,1,3,c[1]);continue;}for(let y=top;y<28;y++)p.set(x+i,y,k===0?c[4]:k===2?c[1]:c[2]);}p.rect(x,13,W,1,c[4]);p.rect(x,23,W,1,c[4]);};
  if(o.open){leaf(5,5,true);leaf(28,5,false);}else{leaf(5,14,true);leaf(19,14,false);p.rect(17,17,4,2,'#5c5c74');p.rect(18,17,1,1,'#f8d860');}
  for(const x of[0,32]){p.rect(x+1,6,4,24,c[2]);p.rect(x+1,6,1,24,c[4]);p.rect(x+4,6,1,24,c[0]);p.rect(x,5,6,2,c[3]);p.ball(x+2.5,3,2,2,c);}p.outline();}});

/** Market stall heaped with fruit. o.color = awning, o.icon = sign */
prop('market_stall',{w:3,h:1,counter:true,size:[54,50],paint(p,o,{lit,v}){stall(p,o.color||['#e85858','#48a860','#e89838'][v],lit,(X,Y)=>{for(const[i,c]of['#e84858','#f8a030','#88c860','#a868c8'].entries()){const x=X+i*11;for(const[a,b]of[[2,4],[5,4],[8,4],[3.5,2],[6.5,2],[5,0]])p.ball(x+a,Y+b,1.8,1.8,c,{spec:'#fff4e0'});p.rect(x,Y+5,10,2,'#d8a868');p.rect(x,Y+6,10,1,'#8a5830');}},o.icon);}});
/** Handcart full of pumpkins and greens. */
prop('cart',{w:2,h:1,variants:1,size:[46,34],paint(p,o){const w=ramp(o.color||'#b87844');for(const[x,y,c,s]of[[13,11,'#f08830',5],[23,9,'#e87820',5.4],[32,12,'#f09838',4.4],[18,13,'#70b850',4],[28,14,'#88c860',4]]){p.ball(x,y,s,s*.85,c);if(c>'#e')for(const k of[-2,1])p.line(x+k,y-s*.6,x+k,y+s*.6,ramp(c)[1]);}p.rect(22,2,2,3,'#5c8c40');
  p.poly([[6,14],[39,14],[36,24],[9,24]],w[2]);p.rect(6,14,33,2,w[4]);p.rect(8,19,29,1,w[1]);p.rect(9,23,27,1,w[0]);p.line(39,16,45,13,w[3],1.6);
  p.ring(17,25,6.4,6.4,'#6c4630',2);p.ring(17,25,6.4,6.4,'#a87850');for(let i=0;i<6;i++)p.line(17,25,17+Math.cos(i*1.047)*5,25+Math.sin(i*1.047)*5,'#8a5c3c');p.ball(17,25,1.6,1.6,'#d8a868');p.rect(35,24,2,7,w[1]);p.outline();ground(p,22,31,17,2);}});
/** Stone birdbath with one very small customer. */
prop('birdbath',{w:1,h:1,variants:1,size:[22,30],frames:6,fps:4,paint(p){const s=soft('#c8c4d0',.9);p.rect(6,25,10,3,s[2]);p.rect(6,25,10,1,s[4]);p.rect(8,14,6,11,s[2]);p.rect(8,14,2,11,s[4]);p.rect(12,14,2,11,s[1]);for(let y=0;y<5;y++)for(let x=-9;x<=9;x++){if(y>Math.sqrt(1-x*x/90)*4.6)continue;p.set(11+x,10+y,s[x<-4?4:x<4?2:1]);}p.ell(11,10,9.4,2.8,s[4]);p.ell(11,10.2,7.6,1.8,'#68b4ec');p.rect(7,10,4,1,'#c8ecff');p.outline();ground(p,12,27,7,1.8);},
  live(p,o,f){const y=f===2?1:0;p.sprite(11,2+y,['..bbb.','oobkbb','.bbbbb','.wwbbt','..ww.t'],{b:'#5c98e0',o:'#f8a030',k:'#202848',w:'#fff4e8',t:'#3c64a8'});if(f===3||f===4){p.set(9,7,'#ffffff');p.set(17,6,'#ffffff');p.set(8,5,'#d8f4ff');}}});
/** Café table under a striped umbrella. o.color */
prop('umbrella_table',{w:2,h:2,size:[50,56],paint(p,o,{v}){const c=o.color||['#e85868','#48a0d0','#58b068'][v],a=ramp(c),b=soft('#fff8ec'),t=soft('#f4f0f4',.8);
  p.rect(24,22,2,24,'#c8a070');for(const x of[7,37]){p.rect(x,39,7,2,'#e8b878');p.rect(x,41,7,1,'#a87444');for(const k of[0,5])p.rect(x+k,42,2,9,'#8a5636');p.rect(x<20?x:x+5,30,2,10,'#c08850');p.rect(x<20?x:x+5,30,1,10,'#e8b878');}
  p.ell(25,38,13,4,t[1]);p.ell(25,37,13,4,t[3]);p.rect(24,41,3,10,t[1]);p.rect(20,50,11,2,t[2]);p.rect(18,33,4,4,'#fff');p.set(22,34,'#fff');p.rect(18,33,4,1,'#8c5a38');p.ball(31,36,2.6,1.8,'#f0b050');p.rect(30,34,3,1,'#f8f0f0');
  for(let y=5;y<24;y++){const h=2+22*Math.pow((y-5)/19,.72);for(let x=Math.round(25-h);x<=25+h;x++){const u=(x-25)/h,k=Math.floor((Math.asin(clamp(u,-1,1))/Math.PI+.5)*8);p.set(x,y,(k&1?b:a)[u<-.4?3:u<.4?2:1]);}}for(let x=1;x<49;x++){const k=Math.floor(x/6);p.rect(x,24,1,x%6===0||x%6===5?1:3,(k&1?b:a)[2]);}p.ball(25,4,1.8,1.8,'#f8d860');dim(p,12,30,1,1,0);
  p.outline();ground(p,27,51,18,3.4);}});

/** String of flags over a path, drawn in front of people. o.colors = list */
prop('banner_bunting',{w:5,h:1,solid:false,zoff:-60,variants:1,size:[88,52],frames:6,fps:5,paint(p){for(const x of[2,83]){beam(p,x,4,x,50,3,'#b88050');p.ball(x+1,3,2.2,2.2,'#f8d048',{spec:true});}p.outline();ground(p,4,49,5,1.6);ground(p,85,49,5,1.6);},
  live(p,o,f){const cs=o.colors||['#e85868','#f8d048','#58a8e0','#68b858','#f8f4ec','#b080e0'],q=new Px(88,30),y=x=>6+Math.sin((x-5)/78*Math.PI)*9;for(let i=0;i<9;i++){const x0=7+i*8.4,c=soft(cs[i%cs.length],.9),s=Math.sin(f/6*Math.PI*2+i*.9);for(let j=0;j<9;j++){const h=3.6*(1-j/9);for(let x=-h;x<=h;x++)q.set(x0+3.6+x+s*j*.14,y(x0+3.6)+1+j,c[x<-.5?3:2]);}}q.outline();p.stamp(q,0,0);for(let x=5;x<84;x++)p.set(x,y(x),'#fff4dc');}});

/** Bicycle leaning on its stand, basket in front. o.color */
prop('bike',{w:2,h:1,size:[38,30],paint(p,o,{v}){const c=ramp(o.color||['#e85058','#48a0d0','#58b068'][v]);for(const x of[9,28]){p.ring(x,20,7,7,'#40405c',1.6);p.ring(x,20,5.4,5.4,'#b8c0d0');for(let i=0;i<3;i++)p.line(x-Math.cos(i*1.05)*5,20-Math.sin(i*1.05)*5,x+Math.cos(i*1.05)*5,20+Math.sin(i*1.05)*5,'#a8b0c4');p.set(x,20,'#f8f8f8');}
  p.path([[9,20],[13,11],[24,11],[18,20],[9,20]],c[2],1.8);p.path([[13,11],[18,20]],c[1],1.8);p.path([[28,20],[25,7]],c[3],1.8);p.rect(10,8,7,2,'#6c4438');p.rect(10,8,7,1,'#a87058');p.rect(21,5,6,2,'#8890a8');p.set(20,6,'#6c4438');p.rect(27,8,7,6,'#d8a868');p.rect(27,8,7,1,'#f0cc90');p.rect(28,11,6,1,'#a87840');p.ell(30,6,1.6,1.6,'#f06078');p.ell(33,7,1.4,1.4,'#f8d048');p.ell(18,20,1.8,1.8,'#c8ccd8');p.rect(16,23,5,1,'#40405c');p.outline();ground(p,20,27,15,1.6);}});
/** Basket with a cat in it, breathing. o.color = cat */
prop('cat_bed',{w:1,h:1,size:[24,20],frames:4,fps:1.5,paint(p,o,{v}){void v;const w=ramp('#c89050');p.ell(12,12,10,6,w[0]);p.ell(12,11,10,5.4,w[2]);p.ell(12,10.6,8.4,4,'#e87888');},
  live(p,o,f,lit,v){const c=ramp(o.color||['#f0a048','#6c6c88','#f4ece0'][v]),b=f===1||f===2?1:0,w=ramp('#c89050');p.ball(13,9-b*.5,7,4.2+b*.5,c);p.clip();for(const x of[11,14,17])p.line(x,4,x+1,7,c[1]);p.unclip();p.curve(19,10,17,14,10,12,c[1],2);p.ball(7,9,3.8,3.4,c);p.poly([[4,7],[4.5,3],[7,6]],c[2]);p.poly([[8,6],[10,3],[11,7]],c[1]);p.set(5,9,c[0]);p.set(6,9,c[0]);p.set(8,9,c[0]);p.set(9,9,c[0]);p.set(7,10,'#f08098');
    for(let x=2;x<23;x++){const u=(x-12)/10.4,e=Math.sqrt(Math.max(0,1-u*u))*5.4;for(let y=0;y<4;y++)p.set(x,11+e+y-2,y===0?w[4]:((x>>1)+y)%2?w[2]:w[1]);}p.outline();ground(p,13,17,10,1.8);}});
/** Rounded old headstone with moss and a flower. o.name = up to 4 letters */
prop('gravestone',{w:1,h:1,label:'Read',size:[22,26],paint(p,o,{v}){const s=soft('#a8a8b8',1);for(let y=3;y<23;y++)for(let x=4;x<18;x++){if(y<9&&(x-10.5)*(x-10.5)+(y-9.5)*(y-9.5)>49)continue;p.set(x,y,x<6?s[3]:x>15?s[1]:y<5?s[4]:s[2]);}
  if(o.name)label(p,11,9,String(o.name).toUpperCase().slice(0,4),s[0]);else{p.sprite(8,7,['a.a.a','.aaa.','aaaaa','.aaa.','a.a.a'],{a:s[0]});}p.rect(7,15,8,1,s[0]);p.rect(8,17,6,1,s[1]);p.rect(2,22,18,2,s[1]);p.rect(2,22,18,1,s[3]);
  p.clip();for(const[x,y,a]of[[5,20,3],[o.name?-9:15,8,2],[16,21,2]])p.ell(x,y,a,a*.6,'#78a858');p.unclip();if(v!==1){p.line(18,23,18,18,'#4c9040');p.ell(18,17,1.6,1.6,BLOOMS[v]);}p.outline();ground(p,12,23,9,1.8);}});
/** Scarecrow in an old suit. A ladybird has moved into the hat. */
prop('scarecrow',{w:1,h:1,variants:1,size:[36,46],paint(p,o){const c=ramp(o.color||'#4c80b8'),h=ramp('#e8b848');p.rect(17,22,3,21,'#8a5636');p.rect(17,22,1,21,'#b87c4c');p.rect(3,20,30,2,'#8a5636');
  p.poly([[8,18],[28,18],[28,23],[24,23],[25,35],[11,35],[12,23],[8,23]],c[2]);p.rect(8,18,20,1,c[4]);p.rect(12,23,2,12,c[3]);p.rect(22,23,2,12,c[1]);p.poly([[15,18],[21,18],[18,25]],'#f8f0e0');p.rect(18,20,1,4,'#e05050');p.rect(13,27,4,4,'#e89848');p.set(18,28,'#f8d860');p.set(18,32,'#f8d860');
  for(const x of[4,6,29,31])p.line(x+1,20,x,25,h[3]);for(const x of[12,15,18,21,24])p.line(x,35,x+(x-18)*.2,38,h[2]);
  p.ball(18,13,6,5.4,'#f0d8a8');p.set(15,12,'#3c2838');p.set(16,13,'#3c2838');p.set(16,11,'#3c2838');p.set(20,12,'#3c2838');p.set(21,13,'#3c2838');p.set(21,11,'#3c2838');p.curve(15,16,18,18,21,16,'#a05030');p.poly([[17,13],[19,13],[17,16]],'#f08030');
  const H=ramp('#a87048');p.ell(18,8,9.4,2.2,H[1]);p.ell(18,7.4,9.4,2,H[3]);p.poly([[12,7],[14,1],[22,1],[24,7]],H[2]);p.rect(14,1,2,6,H[4]);p.rect(12,5,12,2,'#c84850');p.ball(22,3,1.8,1.6,'#e84040');p.set(23,3,'#301820');p.outline();ground(p,19,42,6,1.8);}});
/** Low footbridge deck, laid flat over water or a ditch (walkable; put 'b' ground under it). */
prop('bridge_wood',{w:3,h:2,flat:true,solid:false,variants:1,oy:4,size:[56,44],paint(p){const w=ramp('#c08a54'),d=ramp('#8c5c3c');
  for(let x=3;x<53;x++){const i=(x-3)/6|0,u=(x-3)%6;for(let y=6;y<38;y++)p.set(x,y,u===5?w[0]:u===0?w[4]:hash2(i,y>>2,3)<.13?w[1]:y<8?w[1]:w[2]);p.rect(x,38,1,3,d[u===5?0:1]);}
  for(let x=5;x<53;x+=6){p.set(x,9,w[0]);p.set(x,34,w[0]);}
  for(const y of[4,35]){p.rect(1,y,54,3,d[3]);p.rect(1,y,54,1,d[4]);p.rect(1,y+3,54,1,d[0]);}
  for(const x of[1,51])for(const y of[1,32]){p.rect(x,y,4,9,d[2]);p.rect(x,y,1,9,d[4]);p.rect(x+3,y,1,9,d[1]);p.rect(x-1,y-1,6,2,d[3]);p.rect(x-1,y-1,6,1,d[4]);}p.outline();}});
})();
