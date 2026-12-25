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
/** Gentle ramp for walls: shadows stay readable instead of going black. */
const soft=(h,c=.5)=>ramp(h,{contrast:c});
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
    return def._l.length?def._l:null;}});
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
function smoke(p,x,y,f,n=8,tint='#ffffff'){for(let k=0;k<3;k++){const t=((f/n+k)/3),yy=y-2-t*22,xx=x+Math.sin(t*5+1)*3*t+t*5,s=1.3+t*3,a=['f0','d8','b0','80','48'][Math.min(4,Math.floor(t*5))];p.ell(xx+.6,yy+.8,s,s*.85,mix(tint,'#8878a8',.35)+a);p.ell(xx,yy,s*.8,s*.7,tint+a);}}
/** Striped, scalloped shop awning. */
function awning(p,x,y,w,h,col,col2='#fff8ec',s=6){const a=soft(col,.8),b=soft(col2,.6);
  for(let j=0;j<h+2;j++)for(let i=0;i<w;i++){const k=Math.floor(i/s),u=i%s,r=k&1?b:a;if(j>=h&&(u===0||u===s-1)||(j===h+1&&(u<2||u>s-3)))continue;p.set(x+i,y+j,j===0?r[4]:j<h-3?r[3-(j>h*.55?1:0)]:j===h-3?r[1]:r[2]);}
  for(let i=0;i<w;i++)p.set(x+i,y-1,a[0]);}
/** Creeper climbing a wall: a few leafy clumps. */
function ivy(p,pts,flower){const g=ramp(LEAF);for(const[x,y,s]of pts){p.ball(x,y,s,s*.85,g,{dither:.5});}for(const[x,y,s]of pts){p.set(x-1,y-1,g[4]);p.set(x+1,y+1,g[1]);if(flower&&hash2(x,y)<.7){p.set(x+(s>3?1:0),y-1,flower);p.set(x-1,y+1,flower);}}}
/** Rounded garden shrub at the foot of a wall. */
function shrub(p,x,y,rx,ry,flower,col=LEAF){const g=ramp(col);p.ball(x,y,rx,ry,g,{dither:.55});p.ball(x-rx*.45,y+ry*.25,rx*.6,ry*.7,g,{dither:.55});p.ball(x+rx*.5,y+ry*.3,rx*.55,ry*.65,g,{dither:.55});
  if(flower)for(const[a,b]of[[-.5,-.2],[.15,-.55],[.6,.1],[-.1,.35]]){const X=Math.round(x+a*rx),Y=Math.round(y+b*ry);p.set(X,Y,flower);p.set(X+1,Y,flower);p.set(X,Y-1,mix(flower,'#ffffff',.5));}}

// ── signs ──
const FONT={A:'.#.#.####.##.#',B:'##.#.###.#.###.',C:'.###..#..#...##',D:'##.#.##.##.###.',E:'####..##.#..###',F:'####..##.#..#..',G:'.###..#.##.#.##',H:'#.##.#####.##.#',I:'###.#..#..#.###',J:'..#..#..##.#.#.',K:'#.##.###.#.##.#',L:'#..#..#..#..###',M:'#.#####.##.##.#',N:'##.#.##.##.##.#',O:'.#.#.##.##.#.#.',P:'##.#.###.#..#..',Q:'.#.#.##.#.#..##',R:'##.#.###.#.##.#',S:'.###...#...###.',T:'###.#..#..#..#.',U:'#.##.##.##.####',V:'#.##.##.##.#.#.',W:'#.##.##.#####.#',X:'#.##.#.#.#.##.#',Y:'#.##.#.#..#..#.',Z:'###..#.#.#..###','1':'.#.##..#..#.###','2':'##...#.#.#..###','&':'.#.#.#.#.#.#.##','!':'.#..#..#.....#.','-':'......###......','\'':'.#..#..........',' ':'...............','0':'####.##.##.####'};
FONT.A='.#.#.#####.##.#';
/** Tiny 3×5 lettering. Returns the width. */
function word(p,x,y,s,c){for(const ch of s){const g=FONT[ch]||FONT[' '];for(let i=0;i<15;i++)if(g[i]==='#')p.set(x+i%3,y+(i/3|0),c);x+=ch===' '?3:4;}}
const wordW=s=>[...s].reduce((a,c)=>a+(c===' '?3:4),0)-1;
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
      if(lx<-.55&&ly<.6)c=mix(c,r[4],.35);if(lx>.7)c=mix(c,r[0],.3);if(e<1)c=r[0];else if(e<3)c=x%3?r[3]:r[1];else if(e<4)c=r[1];p.set(x,y,c);}}
}
/** Cob cottage under a thick thatched roof, roses round the door. */
building('cottage_thatch',{w:5,h:3,size:[98,104],frames:8,fps:5,
  paint(p,o,{lit,v}){const c=look(o,v,{roof:'#d8a850',wall:'#f8f0e0'}),r=ramp(c.roof,{contrast:.85}),yb=101;
    const s=soft(STONE,.8);p.rect(71,10,12,24,s[2]);for(let j=0;j<24;j++)for(let i=0;i<12;i++){let q=MAT.stone(i,j,s);if(i>8)q=mix(q,SHADE,.28);p.set(71+i,10+j,q);}p.rect(70,9,14,3,s[4]);p.rect(70,11,14,1,s[1]);
    wall(p,11,62,76,yb,c.wall,'plaster',{eave:7});footing(p,11,yb,76,6,'#b8aca0');
    for(const x of[11,36,59,84])beam(p,x,64,x,yb-6,3,'#9a6844');
    thatch(p,4,93,20,68,r,[[24,17,15],[73,17,15]]);
    // plaited ridge
    for(let x=18;x<=79;x++){const y=17+Math.round(Math.pow(Math.abs(x-48.5)/31,2)*2);const z=(x-18)%8;p.rect(x,y,1,5,z<4?r[4]:r[3]);p.set(x,y+5,z===0||z===7?r[0]:r[2]);p.set(x,y+6,z>1&&z<6?r[1]:r[0]);if(z===3)p.set(x,y+3,r[1]);}
    win(p,18,63,13,14,{lit,frame:c.trim,box:c.bloom,curtain:'#fff4f4'});win(p,67,63,13,14,{lit,frame:c.trim,box:c.bloom,curtain:'#fff4f4'});
    door(p,49,yb,{col:c.doorCol,lit,w:13,h:22,frame:'#c89868'});lantern(p,61,79,lit);
    ivy(p,[[39,98,3],[38,91,3],[39,84,3],[41,78,3],[46,75,2.6],[52,75,2.6],[57,77,3],[58,97,2.6]],c.bloom);
    shrub(p,21,98,7,4.5,'#f8f8f0');shrub(p,77,98,8,5,c.bloom);
    p.outline();castShadow(p,11,87,yb);},
  live(p,o,f){smoke(p,77,8,f);}});
})();
