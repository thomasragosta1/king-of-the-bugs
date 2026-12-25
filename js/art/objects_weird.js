'use strict';
// ─────────────────────────────────────────────────────────────
// objects_weird.js — everything that isn't normal: the cloud country, the
// desert camp and its crashed ship, and the ship itself. The Hive and the ant
// city are in objects_hive_ant.js; the underworld, the Moon, the Universal
// Depot and the courtroom in objects_cosmos.js.
//
// Register with thing(id,{paint,live,…}):
//   paint(p,o,seed)     the still picture, painted once and remembered
//   live(p,o,f,seed)    optional: what moves, painted over the still per frame
//   seat:[dx,dy]        a tile inside the footprint where somebody can sit or
//                       stand: people inside the footprint are drawn in front
//   rail:[y0,y1]        rows of the picture drawn again over those people
//                       (a desk edge, a balcony), so they stand behind it
// Things that shine have a `light`; their brightest pixels are near-white so
// they still read as glowing after the map's darkness is multiplied on top.
// ─────────────────────────────────────────────────────────────
(()=>{
// ══ 1. TOOLKIT ════════════════════════════════════════════════
const TAU=Math.PI*2,SHADOW='#1410324a';
const mix=(a,b,t)=>mix32(a,b,t);
const artKey=o=>JSON.stringify(o,(k,v)=>k==='door'||k==='text'||k==='if'||k==='talk'||typeof v==='function'?undefined:v);
/** defObj with a remembered still picture, plus seats and rails (see the header). */
function thing(id,d){
  const def=Object.assign({},d),stills=new Map();
  if(d.paint)def.art=(p,o,seed,f)=>{o=o||{};const s=d.variants?(o.v===undefined?seed||0:o.v)%d.variants:0;
    const k=s+'|'+artKey(o);let still=stills.get(k);
    if(still)p.d.set(still);else{d.paint(p,o,s);p.at().unclip();p.behind=false;if(d.live)stills.set(k,p.d.slice());}
    if(d.live){d.live(p,o,f||0,s);p.at().unclip();p.behind=false;}};
  if(d.seat&&d.zoff===undefined)def.zoff=d.h*16+(d.seat[1]<0?-d.seat[1]*16:0);
  if(d.rail)def.over=(g,x,y,t,o)=>{const c=World.cam;if(x>c.x+VW+90||x+d.w*16<c.x-90||y>c.y+VH+60||y+d.h*16<c.y-200)return;
    const im=objArt(def,o,t),[a,b]=d.rail;g.drawImage(im,0,a,im.width,b-a,Math.round(x+(o.w*16-im.width)/2+(def.ox||0)),Math.round(y+o.h*16-im.height+(def.oy||0))+a,im.width,b-a);};
  return defObj(id,def);
}
/** Soft ground shadow behind the finished sprite. */
const shade=(p,cx,cy,rx,ry)=>{p.behind=true;p.ell(cx,cy,rx,ry,SHADOW);p.behind=false;};
/** Outline, then shadow: the last call of most standing things. */
const done=(p,cx,cy,rx,ry,k)=>{p.outline('auto',k?{k}:{});if(cx!==undefined)shade(p,cx,cy,rx,ry);};
/** Stepped see-through halo painted behind what is there: strongest ring first. */
function halo(p,cx,cy,rx,ry,c,steps=[['50',.55],['34',.78],['1c',1]]){p.behind=true;for(const[a,k]of steps)p.ell(cx,cy,rx*k,ry*k,c+a);p.behind=false;}
/** Darken (or tint) what is already painted in a rectangle. */
const dim=(p,x,y,w,h,a='40',c='#1c1440')=>{p.clip();p.rect(x,y,w,h,c+a);p.unclip();};
/** Hexagon points. rot=0 has a point at the top, rot=.5 has a flat top. sy squashes it. */
const hex=(cx,cy,r,rot=0,sy=1)=>[0,1,2,3,4,5].map(i=>{const a=(i+rot)*TAU/6;return[cx+Math.sin(a)*r,cy-Math.cos(a)*r*sy];});
/** Four-point twinkle. */
function twinkle(p,x,y,n=2,c='#ffffff',c2){p.set(x,y,c);for(let i=1;i<=n;i++){const q=i===n&&c2?c2:c;p.set(x-i,y,q);p.set(x+i,y,q);p.set(x,y-i,q);p.set(x,y+i,q);}}
/** Heaped round shapes (clouds, foam, fluff, smoke) painted as one mass: shadow, body, lit tops.
 *  list: [[x,y,rx,ry],…], r: 5-tone ramp. The lumps share their light instead of looking like marbles. */
function heap(p,list,r,o={}){
  const d=o.depth||1;
  for(const[x,y,a,b]of list)p.ell(x,y,a,b,r[1]);
  for(const[x,y,a,b]of list)p.ell(x-.5*d,y-1.4*d,a-.8,b-1.4*d,r[2]);
  for(const[x,y,a,b]of list)if(a>2.5)p.ell(x-a*.14,y-b*.3,a*.74,b*.58,r[3]);
  for(const[x,y,a,b]of list)if(a>3.5)p.ell(x-a*.24,y-b*.44,a*.46,b*.34,r[4]);
}
/** Round lumps along a line, for the edge of a cloud. */
function lumps(x0,x1,y,n,rx,ry,seed=1,wob=2){const a=[];for(let i=0;i<n;i++){const h=hash2(i,seed,5),k=.8+h*.45;a.push([lerp(x0,x1,n>1?i/(n-1):.5),y+(hash2(seed,i,9)-.5)*wob*2,rx*k,ry*k]);}return a;}
/** Upright cylinder with an oval lid. */
function drum(p,cx,y0,y1,rx,ry,r,o={}){
  for(let x=-Math.round(rx);x<=Math.round(rx);x++){const u=(x+rx)/(rx*2),e=Math.sqrt(Math.max(0,1-(x/(rx+.35))**2))*ry,k=u<.1?2:u<.22?3:u<.38?4:u<.6?3:u<.82?2:1;p.rect(cx+x,Math.round(y0),1,Math.round(y1+e)-Math.round(y0)+1,r[o.flat?Math.min(3,k):k]);}
  p.ell(cx,y0,rx,ry,(o.top||r)[3]);if(rx>3)p.ell(cx,y0+.6,rx-1.4,Math.max(.4,ry-1),(o.top||r)[o.hollow?0:2]);
}
/** Box seen from the front and slightly above: lit lid (d tall) over a front face (h tall). */
function box(p,x,y,w,d,h,r,top){const t=top||r;
  p.rect(x,y,w,d,t[3]);p.rect(x,y,w,1,t[4]);p.rect(x,y,1,d,t[4]);
  p.rect(x,y+d,w,h,r[2]);p.rect(x,y+d,w,1,r[3]);p.rect(x,y+d+1,1,h-1,r[3]);p.rect(x+w-2,y+d+1,2,h-1,r[1]);p.rect(x,y+d+h-1,w,1,r[1]);}
/** Flat bevelled plate */
function plate(p,x,y,w,h,r){p.rect(x,y,w,h,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y,1,h,r[3]);p.rect(x+w-1,y,1,h,r[1]);p.rect(x,y+h-1,w,1,r[1]);}
/** Runny drips hanging from y between x0 and x1 (honey, slime, wax). */
function drips(p,x0,x1,y,r,seed=1,max=9){for(let x=x0;x<=x1;x++){const u=(x-x0)/5,i=Math.floor(u),f=u-i,L=Math.round((hash2(i,seed,3)*max)*(1-Math.abs(f-.45)*1.7));p.rect(x,y,1,Math.max(1,L+2),r[2]);p.set(x,y,r[4]);if(L>1){if(f<.3)p.rect(x,y+1,1,L,r[4]);else if(f>.6)p.rect(x,y+1,1,L,r[1]);p.set(x,y+L+1,r[1]);}}}
/** Round window or lamp: ring, glass, glint. */
function port(p,x,y,r,ring,g,ry=r){p.ell(x,y,r,ry,ring[1]);p.ell(x-.4,y-.5,r-.6,ry-.6,ring[3]);p.ell(x,y,r-1.6,ry-1.6,g[1]);p.ell(x+.3,y+.5,r-2.2,ry-2.2,g[2]);if(r>4){p.line(x-r*.42,y-ry*.05,x-r*.05,y-ry*.45,g[4]);p.set(x-r*.42,y-ry*.05-1,g[4]);}else p.set(x-1,y-1,g[4]);}
/** Corrugated tin patch with rivets. */
function tin(p,pts,c='#c0745c'){const r=ramp(c),q=new Px(p.w,p.h);q.poly(pts,'#fff');for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(q.d[y*p.w+x]){const u=(x+(y>>2)*0)%4;p.set(x,y,[r[1],r[2],r[4],r[3]][u]);}
  for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c2,d]=pts[(i+1)%pts.length];p.line(a,b,c2,d,r[0]);}
  const mx=pts.reduce((s,q)=>s+q[0],0)/pts.length,my=pts.reduce((s,q)=>s+q[1],0)/pts.length;for(const[a,b]of pts){p.set(lerp(a,mx,.2),lerp(b,my,.2),'#f8f0e0');}}
/** Puffs of smoke rising from (x,y): frame f of n. o:{k puffs, H height, s start size, g growth, drift, r ramp} */
function smoke(p,x,y,f,n,o={}){const r=o.r||['#5c5870','#8c889c','#b4b0c0','#d4d0dc','#f0eff5'],k=o.k||3,H=o.h||o.H||34;
  for(let i=k-1;i>=0;i--){const u=(f/n+i)/k;if(u>.95)continue;const yy=y-u*H,xx=x+Math.sin(u*5+1)*2.4+u*(o.drift||6),s=(o.s||2)+u*(o.g||5),a=u<.5?'':u<.74?'b8':'70',L=[[0,0,1],[-.72,.3,.66],[.7,.36,.6],[.2,-.6,.6]];
    if(a){const q=new Px(p.w,p.h);for(const[e,g,m]of L)q.ell(xx+e*s,yy+g*s,s*m,s*m*.9,'#fff');p.behind=true;for(let j=0;j<q.d.length;j++)if(q.d[j])p.set(j%p.w-p.ox,(j/p.w|0)-p.oy,r[2]+a);p.behind=false;}
    else heap(p,L.map(([e,g,m])=>[xx+e*s,yy+g*s,s*m,s*m*.9]),r);}}
/** Mix a colour into one painted pixel. */
function tint(p,x,y,c,t){const v=p.get(x,y);if(v>>>24===255)p.set(x,y,mixHex(rgbHex(v&255,(v>>8)&255,(v>>16)&255),c,t));}
/** Soot: a ragged burnt patch on what is already painted. */
function scorch(p,x,y,rx,ry,c='#2c203c'){for(let j=-ry-2;j<=ry+2;j++)for(let i=-rx-2;i<=rx+2;i++){const d=Math.hypot(i/rx,j/ry)+(vnoise((x+i)/3,(y+j)/3,4)-.5)*.9;if(d<.92)tint(p,Math.round(x+i),Math.round(y+j),c,d<.45?.62:.3);}}
/** Ramp for cloth and plaster: shadows go to plum instead of orange. */
const _cl=new Map();
function cloth(h){let r=_cl.get(h);if(!r)_cl.set(h,r=[mixHex(h,'#4a2850',.62),mixHex(h,'#6c4470',.32),h,mixHex(h,'#ffffff',.3),mixHex(h,'#ffffff',.62)]);return r;}

// ── lettering ── [width, row bits…]
const TINY={A:[3,2,5,7,5,5],B:[3,6,5,6,5,6],C:[3,3,4,4,4,3],D:[3,6,5,5,5,6],E:[3,7,4,6,4,7],F:[3,7,4,6,4,4],G:[3,3,4,5,5,3],H:[3,5,5,7,5,5],I:[1,1,1,1,1,1],J:[3,1,1,1,5,2],K:[3,5,5,6,5,5],L:[3,4,4,4,4,7],M:[5,17,27,21,17,17],N:[4,9,13,11,9,9],O:[3,2,5,5,5,2],P:[3,6,5,6,4,4],Q:[3,2,5,5,6,3],R:[3,6,5,6,5,5],S:[3,3,4,2,1,6],T:[3,7,2,2,2,2],U:[3,5,5,5,5,7],V:[3,5,5,5,5,2],W:[5,17,17,21,27,17],X:[3,5,5,2,5,5],Y:[3,5,5,2,2,2],Z:[3,7,1,2,4,7],
  0:[3,7,5,5,5,7],1:[2,1,3,1,1,1],2:[3,6,1,2,4,7],3:[3,6,1,2,1,6],4:[3,5,5,7,1,1],5:[3,7,4,6,1,6],6:[3,3,4,7,5,7],7:[3,7,1,2,2,2],8:[3,7,5,7,5,7],9:[3,7,5,7,1,6],'!':[1,1,1,1,0,1],'.':[1,0,0,0,0,1],'-':[2,0,0,3,0,0],"'":[1,1,1,0,0,0],'?':[3,6,1,2,0,2],' ':[2,0,0,0,0,0]};
const BOLD={A:[5,14,17,17,31,17,17,17],B:[5,30,17,17,30,17,17,30],C:[5,14,17,16,16,16,17,14],D:[5,30,17,17,17,17,17,30],E:[4,15,8,8,14,8,8,15],F:[4,15,8,8,14,8,8,8],G:[5,14,17,16,23,17,17,14],H:[5,17,17,17,31,17,17,17],I:[1,1,1,1,1,1,1,1],J:[4,1,1,1,1,1,9,6],K:[5,17,18,20,24,20,18,17],L:[4,8,8,8,8,8,8,15],M:[7,65,99,85,73,65,65,65],N:[5,17,25,21,19,17,17,17],O:[5,14,17,17,17,17,17,14],P:[5,30,17,17,30,16,16,16],Q:[5,14,17,17,17,21,18,13],R:[5,30,17,17,30,20,18,17],S:[5,15,16,16,14,1,1,30],T:[5,31,4,4,4,4,4,4],U:[5,17,17,17,17,17,17,14],V:[5,17,17,17,17,17,10,4],W:[7,65,65,65,73,85,99,65],X:[5,17,17,10,4,10,17,17],Y:[5,17,17,10,4,4,4,4],Z:[5,31,1,2,4,8,16,31],
  0:[5,14,17,19,21,25,17,14],1:[3,2,6,2,2,2,2,7],2:[5,14,17,1,2,4,8,31],3:[5,30,1,1,14,1,1,30],4:[5,18,18,18,31,2,2,2],5:[5,31,16,30,1,1,17,14],6:[5,14,16,16,30,17,17,14],7:[5,31,1,2,2,4,4,4],8:[5,14,17,17,14,17,17,14],9:[5,14,17,17,15,1,1,14],'-':[3,0,0,0,7,0,0,0],'!':[1,1,1,1,1,1,0,1],'.':[1,0,0,0,0,0,0,1],"'":[1,1,1,0,0,0,0,0],' ':[3,0,0,0,0,0,0,0]};
const txtW=(s,f=TINY)=>[...s].reduce((a,c)=>a+(f[c]||f[' '])[0]+1,-1);
/** Draw lettering. align 0 left, .5 centred on x, 1 right. o.x2 makes every dot 2×2. */
function txt(p,s,x,y,c,f=TINY,align=.5,k=1){x=Math.round(x-txtW(s,f)*k*align);for(const ch of String(s)){const g=f[ch]||f[' '],w=g[0];for(let j=1;j<g.length;j++)for(let i=0;i<w;i++)if(g[j]>>(w-1-i)&1)p.rect(x+i*k,y+(j-1)*k,k,k,c);x+=(w+1)*k;}}
/** Rows of grey "writing" that nobody can read. */
function scrawl(p,x,y,w,n,c,gap=3,seed=1){for(let j=0;j<n;j++){let i=0,q=0;while(i<w-1){const L=2+Math.floor(hash2(j,q++,seed)*5);p.rect(x+i,y+j*gap,Math.min(L,w-i),1,c);i+=L+1+(q%3===2?1:0);if(j===n-1&&i>w*.55)break;}}}
/** The courier service's badge: an envelope with wings. w is the envelope's width. */
function badge(p,cx,cy,w,c='#ffffff',line='#2c3f80',wing=c){const h=Math.round(w*.64),x=Math.round(cx-w/2),y=Math.round(cy-h/2);
  for(const s of[-1,1])for(let i=0;i<3;i++){const L=Math.round(w*(.62-i*.17)),yy=y+i*Math.max(1.6,h*.24);for(let q=0;q<L;q++){const t=Math.max(1,Math.round(h*.24*(1-q/L*.8)));p.rect(s<0?x-2-q:x+w+1+q,yy-Math.round(q*.42)+1,1,t,wing);}}
  p.rect(x,y,w,h,c);const m=x+(w-1)/2;p.line(x,y,m,y+h*.55,line);p.line(x+w-1,y,m,y+h*.55,line);}

// ══ 2. SHARED COLOURS ═════════════════════════════════════════
const WOOD=ramp('#a8703c'),DARKWOOD=ramp('#7a4a34'),IRON=ramp('#5c6078'),BRASS=ramp('#e0a838'),STONE=ramp('#a8a4b0'),PAPER_R=['#8c7c84','#c0ae9c','#ece0c4','#fbf4e0','#ffffff'],ROPE=ramp('#c89858');
const CLOUD=['#8c8cd0','#c4c4f4','#ece9ff','#fbf9ff','#ffffff'];
const HONEY=['#8c3c08','#c86a10','#f0a018','#fcd048','#fff4b0'],WAX=['#a0621c','#d09438','#f4c868','#fce49c','#fff8d8'];
const HULL=['#59628e','#98a4ca','#cdd6ea','#eef2fa','#ffffff'],NAVY=['#141a44','#1e2a60','#2c3f80','#4a64b0','#7c98dc'],GOLD=['#8c4c14','#c88020','#f0c040','#fce078','#fffcd0'],GLASS=['#1c5c78','#3498a8','#70d8d0','#b0f4e4','#ffffff'];
const MINT=['#0c5c68','#20a090','#58e0b8','#b0ffe0','#f4fffa'],CREW_LAMP='#f0a830';

// ══ HIGH, HIGH, HIGH ══════════════════════════════════════════
const PASTEL={pink:['#a85c9c','#e08cc4','#ffb8dc','#ffd8ec','#fff4fa'],mint:['#3c8c94','#68c4a8','#a0ecc4','#ccfadc','#f4fff6'],lilac:['#6860b4','#a08ce4','#ccb8fc','#e6dcff','#fbf8ff'],peach:['#b46478','#f0987c','#ffc49c','#ffe2c0','#fff8ec'],sky:['#4870b8','#78b0f0','#a8dcff','#d4f2ff','#f6fdff'],gold:['#b87030','#f0ac40','#ffdc78','#fff0b0','#fffce8']};
const PK=Object.keys(PASTEL),BARK=['#6c5498','#9478bc','#c0a4d8','#dcc8ec','#f4ecfc'];
/** Cloud: heaped puffs with a lavender underside. */
const cloud=(p,list)=>heap(p,list,CLOUD,{depth:1.6});
/** Leafy pastel crown with blossom flecks. */
function crown(p,list,r,seed=1){for(const[x,y,a,b]of list)p.ell(x,y+2,a,b,r[0]);heap(p,list,r,{depth:1.8});p.clip();list.forEach(([x,y,a,b],i)=>{for(let k=0;k<3;k++){const u=hash2(i,k,seed)-.5,v=hash2(k,i,seed+3)-.4,q=x+u*a*1.3,w=y+v*b*1.2;p.set(q,w,r[1]);p.set(q+1,w+1,r[1]);p.set(q+2,w,r[1]);}});p.unclip();}

// Clouds you can bump into. Three shapes.
thing('cloud_puff',{w:1,h:1,variants:3,size:[34,28],paint(p,o,s){cloud(p,[[[9,19,7,6],[24,19,7.4,6],[17,13,9,9],[17,21,12,5]],[[8,20,6,5],[17,16,8,8],[26,18,6,6.4],[17,22,13,4]],[[7,19,5.6,5.4],[14,13,7,7],[24,15,8,7.4],[18,21,13,5]]][s]);done(p,17,24,14,3,.62);}});
thing('cloud_big',{w:3,h:2,variants:2,size:[66,50],paint(p,o,s){const L=[[12,36,11,10],[54,36,11,10],[24,24,14,13],[42,20,15,15],[33,36,24,11]];cloud(p,s?L.map(([x,y,a,b])=>[66-x,y,a,b]):L);done(p,33,45,29,4,.62);}});
// The bed at the end of the dream: moon headboard, cloud mattress, quilt turned down for you.
thing('cloud_bed',{w:4,h:2,size:[82,74],light:{x:32,y:-52,r:40,c:'#ffe8a0',a:.6},paint(p){
    // headboard: a crescent moon asleep in a cloud, stars on strings
    cloud(p,[[12,36,10,12],[70,36,10,12],[24,26,12,13],[58,26,12,13],[41,20,17,16],[41,38,30,14]]);p.outline('auto',{k:.62});
    p.ball(41,18,12,12,PASTEL.gold);p.clip();p.ell(47,14.5,10,10,CLOUD[2]);p.ell(46.4,13.4,9,8.6,CLOUD[3]);p.unclip();p.line(33,20,35,21,'#a86030');p.set(32,19,'#a86030');p.set(36,20,'#a86030');p.set(35,25,'#a86030');p.set(36,25,'#a86030');p.set(32,23,'#ff9ca8');
    // pillows
    for(const[x,r]of[[26,PASTEL.pink],[56,PASTEL.sky]]){p.ell(x,41,13,7,r[1]);p.ell(x-.4,40,12.4,6,r[3]);p.ell(x-2,38.6,8,3.4,r[4]);p.set(x-12,37,r[2]);p.set(x+12,37,r[2]);p.line(x-3,42,x+4,43,r[2]);}
    // mattress, then the quilt with its corner turned back
    p.rect(6,45,70,17,CLOUD[1]);p.rect(6,45,70,9,CLOUD[3]);p.rect(6,45,70,2,CLOUD[4]);
    const Q=[PASTEL.pink,PASTEL.lilac,PASTEL.sky,PASTEL.mint,PASTEL.peach];for(let y=50;y<68;y++)for(let x=5;x<77;x++){if(y<58&&x+y*1.6<98)continue;const u=(x-5)/72,sag=y>57?1:0,i=Math.floor((x-5)/9),j=Math.floor((y-50)/6),r=Q[(i+j*2)%5];let v=sag?1:2;if((x-5)%9===0||(y-50)%6===0)v=sag?0:1;if(u<.1&&v===2)v=3;p.set(x,y,r[v+(sag&&v===1&&y<62?1:0)]);}
    p.poly([[18,50],[5,58],[5,51]],PASTEL.gold[3]);p.line(18,50,5,58,PASTEL.gold[1]);
    for(const[x,y]of[[27,60],[45,54],[63,60],[54,64],[36,65]]){p.set(x,y,'#fff');p.set(x-1,y,'#fff8d0');p.set(x+1,y,'#fff8d0');p.set(x,y-1,'#fff8d0');p.set(x,y+1,'#fff8d0');}
    for(let x=5;x<77;x+=6)p.ell(x+3,68,3,2,PASTEL.pink[x%12<6?3:4]);p.outline('auto',{k:.5});
    const q=new Px(82,74);cloud(q,[[7,66,7,6],[74,66,7,6],[17,69,7,4],[64,69,7,4]]);q.outline('auto',{k:.62});p.stamp(q,0,0);
    for(const[x,y]of[[10,16],[72,16]]){p.line(x,2,x,y-4,'#e0b860');p.poly(star(x,y,4.6,2),PASTEL.gold[2]);p.poly(star(x-.4,y-.6,3,1.2),PASTEL.gold[4]);}
    shade(p,41,70,37,3);}});
/** Five-pointed star */
function star(cx,cy,R,r=R*.45,rot=0){const a=[];for(let i=0;i<10;i++){const q=rot+i*TAU/10,k=i&1?r:R;a.push([cx+Math.sin(q)*k,cy-Math.cos(q)*k]);}return a;}
// Rainbow with its feet in two clouds. Walk under it.
thing('rainbow_arch',{w:8,h:2,solid:['##....##','##....##'],size:[156,122],frames:6,fps:4,light:[{x:14,y:-16,r:34,c:'#fff0c8',a:.4},{x:114,y:-16,r:34,c:'#fff0c8',a:.4}],paint(p){
    const C=['#ff7890','#ffa868','#ffe078','#90e8a0','#80c8ff','#b898ff'],cx=77.5,cy=104;
    for(let y=4;y<112;y++)for(let x=0;x<156;x++){const dx=x-cx,dy=y>cy?0:y-cy,a=Math.hypot(dx/68,dy/98),b=Math.hypot(dx/38,dy/66);if(a>1||b<1)continue;const t=(1-a)/((1-a)+(b-1)*.56),i=clamp(Math.floor(t*6),0,5),f=t*6-i;let c=C[i];if(f<.2)c=mix(c,'#ffffff',.5);else if(f>.84)c=mix(c,'#8060c0',.22);if(dx>30&&dy>-60)c=mix(c,'#a090e0',.16);if(t<.03||t>.975)c='#ffffff';p.set(x,y,c);}
    const q=new Px(156,122);cloud(q,[[14,104,13,11],[42,106,12,9],[28,98,15,13],[28,111,25,7]]);cloud(q,[[141,104,13,11],[113,106,12,9],[127,98,15,13],[127,111,25,7]]);q.outline('auto',{k:.62});p.stamp(q,0,0);shade(p,28,116,24,3.4);shade(p,127,116,24,3.4);},
  live(p,o,f){const S=[[24,60],[46,24],[78,10],[110,26],[133,62],[60,38],[98,40]];S.forEach(([x,y],i)=>{const k=(f+i*2)%6;if(k<3)twinkle(p,x,y,k===1?3:1,'#ffffff');});}});
// Candy-floss tree. o.c: pink mint lilac peach sky gold
thing('sky_tree',{w:3,h:2,variants:3,size:[70,86],paint(p,o,s){const r=PASTEL[o.c]||PASTEL[PK[s]];p.limb([[35,80],[34,62],[36,44]],6,4,BARK);p.limb([[35,58],[24,44]],3,2,BARK);p.limb([[35,60],[48,44]],3,2,BARK);p.poly([[26,81],[31,72],[39,72],[45,81]],BARK[1]);p.poly([[26,81],[31,72],[34,72],[33,81]],BARK[3]);
    p.curve(34,70,32,66,35,64,BARK[0]);crown(p,[[16,42,14,12],[54,42,14,12],[35,46,20,11],[22,26,15,14],[48,24,16,15],[35,15,15,13],[35,32,18,14]],r,s+2);
    const g=PASTEL[s===1?'pink':'gold'];for(const[x,y]of[[18,36],[47,30],[33,18],[56,44],[28,48]]){p.set(x,y,g[4]);p.set(x-1,y,g[2]);p.set(x+1,y,g[2]);p.set(x,y-1,g[2]);p.set(x,y+1,g[1]);}
    done(p,35,81,20,4,.55);cloud(p,[[24,82,5,3],[46,83,6,3]]);}});
// A cottage in the top of a cloud tree. o.roof / o.door colours. Way in: doorX 2.
thing('sky_house',{w:5,h:3,variants:3,size:[116,130],doorX:2,frames:4,fps:3,light:[{x:40,y:-20,r:36,c:'#ffe0a0',a:.6},{x:62,y:-34,r:20,c:'#ffe0a0',a:.6}],paint(p,o,s){
    const r=PASTEL[o.c]||PASTEL[['mint','pink','lilac'][s]],R=o.roof?cloth(o.roof):[['#8c2c5c','#cc4c78','#f87898','#ffa8b8','#ffd8dc'],['#3c5cac','#5888dc','#80b4f8','#b0d8ff','#e0f4ff'],['#a85c20','#e08c30','#fcb850','#ffd888','#fff0c8']][s];
    crown(p,[[16,84,15,16],[100,84,15,16],[24,60,17,18],[92,58,17,18],[40,44,18,16],[78,42,18,16],[14,106,13,12],[102,106,13,12]],r,s);
    p.outline('auto',{k:.55});
    // round plaster walls
    const W=['#a890b8','#d8c4d8','#fff4e4','#fffcf4','#ffffff'];drum(p,58,66,119,31,5,W,{flat:true});p.rect(27,114,63,8,W[1]);for(let x=-31;x<=31;x++){const e=Math.sqrt(1-(x/31.4)**2)*5;p.rect(58+x,117+e,1,3,'#b0a0c8');p.set(58+x,117+e,'#dcd0ec');}
    // cone roof with scalloped shingles
    for(let y=14;y<74;y++){const t=(y-14)/60,hw=3+t*36+t*t*5;for(let x=Math.ceil(-hw);x<=hw;x++){const u=x/hw,e=Math.sqrt(Math.max(0,1-u*u))*6*t,yy=y+e,j=Math.floor(y/8),f=y%8,q=(Math.asin(clamp(u,-1,1))/Math.PI+.5)*(5+j*1.4)+(j&1)*.5,fr=q-Math.floor(q);let v=u<-.6?2:u<-.05?3:u<.5?2:1;if(f>=7||(f>4&&(fr<.12||fr>.88)))v=Math.max(0,v-1);else if(f<2&&v<4&&u<.3)v++;p.set(58+x,yy,R[v]);}}
    for(let x=-43;x<=43;x++){const e=Math.sqrt(Math.max(0,1-(x/43.4)**2))*6;p.rect(58+x,73+e,1,3,R[x<0?1:0]);p.set(58+x,73+e,'#fff4e4');}dim(p,28,79,61,4,'30');
    p.limb([[58,16],[58,8]],1.4,1,GOLD);p.poly(star(58,6,6,2.6),GOLD[2]);p.poly(star(57.4,5.2,4,1.6),GOLD[4]);
    // chimney
    p.poly([[80,44],[80,26],[88,26],[88,54]],W[2]);p.rect(86,26,2,26,W[1]);p.rect(78,24,12,4,R[2]);p.rect(78,24,12,1,R[4]);
    // door, heart window, porthole, flower box
    p.poly([[48,121],[48,98],[52,91],[64,91],[68,98],[68,121]],'#c8a8d0');const D=cloth(o.doorCol||['#58a0d8','#e87898','#8c78d8'][s]);p.poly([[50,121],[50,99],[53,93],[63,93],[66,99],[66,121]],D[2]);p.poly([[50,121],[50,99],[53,93],[57,93],[57,121]],D[3]);p.rect(58,94,1,27,D[1]);p.poly(star(58,102,4,1.8),'#fff4b0');p.ell(63,109,1,1,GOLD[2]);p.rect(46,121,24,3,'#e8dcf4');p.rect(46,121,24,1,'#fff');
    for(const x of[37,80]){p.ell(x,100,6.4,6.4,'#c8a8d0');p.ell(x,100,5,5,'#ffe8a8');p.ell(x-.6,99.4,3.6,3.6,'#fff8dc');p.line(x,95,x,105,'#c8a8d0');p.line(x-5,100,x+5,100,'#c8a8d0');p.rect(x-6,107,13,3,BARK[1]);for(let i=0;i<4;i++)p.ell(x-5+i*3.4,106,1.4,1.4,['#ff90b8','#ffe078','#fff','#b8a0ff'][i]);}
    p.outline('auto',{k:.42});
    const q=new Px(116,130);cloud(q,[[14,120,13,7],[34,122,9,5],[102,120,13,7],[82,122,9,5]]);crown(q,[[20,110,9,8],[97,111,9,8]],r,s+4);q.outline('auto',{k:.55});p.stamp(q,0,0);shade(p,58,125,52,4);},
  live(p,o,f){smoke(p,84,22,f,4,{k:2,H:20,g:3,s:2,drift:4,r:CLOUD});}});

// ── the band ──
/** Speaker cabinet with n cones; pump>0 pushes the cones out. */
function cab(p,x,y,w,h,n,pump=0,c='#e87848'){const r=ramp(c);p.rect(x,y,w,h,r[1]);p.rect(x,y,w-1,h-1,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y,1,h,r[3]);p.rect(x+2,y+2,w-4,h-4,'#3c2850');const H=(h-4)/n;for(let i=0;i<n;i++){const cx=x+w/2-.5,cy=y+2+H*(i+.5)-.5,R=Math.min(w,H+4)/2-3;p.ell(cx,cy,R,R,'#1c1030');p.ell(cx,cy,R-1,R-1,'#6c5888');p.ell(cx-.4,cy-.4,R-2-pump*.4,R-2-pump*.4,'#8c78ac');p.ell(cx,cy,R*.42+pump*.7,R*.42+pump*.7,pump?'#fff0b0':'#d8c8f0');p.set(cx-R*.4,cy-R*.5,'#c0b0dc');}}
// Amplifier. o.c cabinet colour, o.stack: head on a cab
thing('amp',{w:1,h:1,size:[24,42],frames:2,fps:4,paint(p,o){const c=o.c||'#e87848',r=ramp(c),h=o.stack?0:14;
    p.rect(3,h+2,18,10,r[2]);p.rect(3,h+2,18,1,r[4]);p.rect(3,h+2,1,10,r[3]);p.rect(20,h+2,1,10,r[1]);p.rect(5,h+4,14,6,GOLD[2]);p.rect(5,h+4,14,1,GOLD[4]);for(let i=0;i<4;i++){p.set(7+i*3,h+6,'#3c2850');p.set(7+i*3,h+7,'#8c5010');}p.rect(17,h+8,1,1,'#ff4848');p.rect(9,h,7,2,'#3c2850');
    if(o.stack)cab(p,2,h+12,20,26,2,0,c);else cab(p,2,h+12,20,12,1,0,c);p.rect(3,38,3,2,'#3c2850');p.rect(18,38,3,2,'#3c2850');done(p,12,39,10,2);},
  live(p,o,f){if(f){if(o.stack)cab(p,2,12,20,26,2,1,o.c);else cab(p,2,26,20,12,1,1,o.c);}p.rect(17,(o.stack?0:14)+8,2,1,f?'#ff9090':'#ff4848');}});
// Acorn-cap drums and leaf cymbals, waiting for somebody big enough to play them
thing('drumkit',{w:2,h:1,size:[60,46],zoff:12,paint(p){const S=ramp('#e05878'),skin='#fff8e4';
    for(const[x,y,d]of[[9,10,-1],[50,9,1]]){p.limb([[x,42],[x,y]],1,.8,IRON);p.poly([[x-9,y+d],[x,y-2],[x+9,y-d],[x,y+2]],PASTEL.mint[2]);p.line(x-8,y+d,x+8,y-d,PASTEL.mint[4]);p.line(x-7,y+d+1,x+7,y-d+1,PASTEL.mint[0]);p.set(x,y-2,GOLD[2]);}
    drum(p,20,18,26,7.4,2.8,S);p.ell(20,18,6.4,2,skin);drum(p,39,18,26,7.4,2.8,S);p.ell(39,18,6.4,2,skin);
    drum(p,8,29,40,7,2.6,ramp('#b88858'));p.ell(8,29,6,1.9,skin);drum(p,51,28,41,7.4,2.8,ramp('#b88858'));p.ell(51,28,6.4,2,skin);
    p.ell(30,33,12.6,11,S[0]);p.ell(29.6,32.6,12,10.4,S[2]);p.ell(30,33,10,8.8,skin);p.ell(29,31.6,8,6.4,'#ffffff');p.ring(30,33,10.4,9.2,GOLD[2],1);txt(p,'17',30.5,29.5,'#d83860',BOLD);
    p.rect(20,42,2,2,IRON[2]);p.rect(38,42,2,2,IRON[2]);done(p,30,43,27,2.6);}});
// Dandelion microphone
thing('mic',{w:1,h:1,size:[20,38],paint(p){p.limb([[10,34],[10,14]],1,.9,IRON);p.limb([[4,35],[10,31],[16,35]],1.1,1.1,IRON);p.limb([[10,16],[8,11]],1.2,1.2,GOLD);p.ball(7.6,7.6,4.6,4.6,CLOUD);for(let i=0;i<8;i++){const a=i*TAU/8;p.set(7.6+Math.sin(a)*3,7.6+Math.cos(a)*3,PASTEL.pink[1]);}p.set(7,7,PASTEL.pink[1]);p.curve(8,13,18,22,14,35,'#4c3868');done(p,10,35,7,1.8);}});
// A star in a jar on a crooked stalk. o.c glass colour
thing('star_lantern',{w:1,h:1,size:[30,58],frames:4,fps:3,light:{x:11,y:-40,r:50,c:'#ffe890',a:.9},paint(p){p.limb([[18,54],[17,34],[20,16],[13,7]],2,1.3,BARK);p.curve(18,36,24,34,26,28,BARK[2]);p.ell(26,27,2.6,1.6,PASTEL.mint[2]);p.line(13,7,12,11,BARK[1]);cloud(p,[[14,54,5,3],[22,55,6,3]]);p.outline('auto',{k:.5});shade(p,18,56,9,1.8);},
  live(p,o,f){const x=12,y=21+[0,1,1,0][f],q=new Px(30,58);halo(p,x,y,12,13,'#ffe890',[['60',.7],['30',1]]);q.rect(x-2,y-11,5,2,GOLD[1]);q.rect(x-2,y-11,5,1,GOLD[4]);q.poly(star(x,y,8.4,3.8,(f-1.5)*.03),PASTEL.gold[2]);q.poly(star(x-.4,y-.6,5.6,2.6),PASTEL.gold[3]);q.poly(star(x-.4,y-.6,3.4,1.6),'#ffffff');q.outline('auto',{k:.55});p.stamp(q,0,0);if(f%2)twinkle(p,x+8,y-8,2,'#ffffff');}});
// The bass player has rolled himself up. o.open: an empty, unrolled leaf.
thing('leaf_roll',{w:2,h:1,size:[44,32],frames:4,fps:2,paint(p,o){if(o.open){p.poly([[3,24],[12,17],[30,16],[41,20],[32,27],[14,29]],'#58b048');p.poly([[6,24],[13,19],[30,18],[38,20],[30,25],[14,27]],'#84d468');p.line(5,24,38,20,'#3c8c3c');for(let i=0;i<4;i++){p.line(12+i*7,23-i,15+i*7,19,'#3c8c3c');p.line(12+i*7,23-i,16+i*7,26-i*.4,'#3c8c3c');}for(const x of[14,26])p.rect(x,20,1,6,'#fffcf0');done(p,22,27,19,2.4);}},
  live(p,o,f){if(o.open)return;const b=[0,0,1,1][f],L=['#2c6c38','#489c40','#74c850','#a8ec78','#e0ffb0'];
    // tail end with stubby feet, sticking out
    p.limb([[34,22],[41,23-b]],5,3.4,['#2c4870','#3c70a0','#68a8d0','#a0d8f0','#e0f8ff']);for(const x of[36,39])p.rect(x,26,2,3,'#3c2850');p.set(43,19-b,'#f0a040');p.set(42,18-b,'#f0a040');
    p.limb([[7,20-b*.5],[34,20-b*.5]],8.6+b*.6,8+b*.6,L);
    p.ell(6,20,5,8+b*.6,L[1]);p.ell(6,20,3.6,6,L[3]);p.ell(6.4,20.4,2.4,4,L[0]);p.ell(6.6,20.6,1.2,2.4,L[2]);
    p.line(10,14,34,15,L[4]);p.line(11,20,35,20,L[1]);for(let i=0;i<4;i++)p.line(14+i*6,20,18+i*6,14,L[1]);
    for(const x of[14,24]){for(let y=-9;y<=9;y++)p.set(x+Math.round(Math.sqrt(1-(y/9.6)**2)*2),20+y,'#fffcf0');p.set(x+1,12,'#fff');}
    p.poly([[33,12],[42,6],[39,14]],L[2]);p.line(33,12,42,6,L[4]);done(p,22,28,19,2.4);}});
// Party balloon tied to a very small cloud. o.c colour name; variants change the shape
thing('balloon',{w:1,h:1,variants:4,size:[28,56],frames:6,fps:4,paint(p){cloud(p,[[10,50,4,3],[18,50,4.4,3],[14,48,5,4]]);p.outline('auto',{k:.62});shade(p,14,53,8,1.8);},
  live(p,o,f,s){const r=PASTEL[o.c]||[['#8c1c48','#d03860','#f86880','#ffa0a8','#ffe8e8'],PASTEL.gold,PASTEL.sky,PASTEL.lilac][s],b=Math.round(Math.sin(f/6*TAU)*2),x=14+Math.round(Math.sin(f/6*TAU+1)),y=15+b,q=new Px(28,56);
    p.curve(14,46,10+b,36,x,y+13,'#7c6ca8');if(s===1){q.poly(star(x,y,13,6.6),r[1]);q.poly(star(x-.4,y-.8,11.6,5.6),r[2]);q.poly(star(x-1.6,y-2,6.6,3.6),r[3]);}
    else if(s===3){q.ball(x-4.4,y-3,6.4,6.4,r);q.ball(x+4.4,y-3,6.4,6.4,r);q.poly([[x-10,y],[x+11,y],[x+.5,y+12]],r[2]);q.poly([[x-9.6,y-1],[x,y-2],[x,y+9]],r[3]);q.poly([[x+5,y],[x+11,y],[x+1,y+12]],r[1]);}
    else{q.ball(x,y,9.6,11,r);}
    q.poly([[x-2,y+14],[x+3,y+14],[x+.5,y+11]],r[1]);q.line(x-5,y-6,x-6,y-2,'#ffffff');q.set(x-4,y-7,'#fff');q.outline('auto',{k:.5});p.stamp(q,0,0);}});

// The Seventeen's stage: a cicada the size of a church with stained-glass wings, and everything turned up to 17.
// People can climb the steps (middle front tile) and stand on the deck; whoever stands on it is drawn in front.
const STG={W:200,H:178,x0:28,cx:100,back:110,front:158,bot:174};
let WINGPIX=null;
/** Pixels of the right wing, grouped into panes between the veins. */
function wingPanes(){if(WINGPIX)return WINGPIX;const q=new Px(STG.W,STG.H),A=[[108,64],[124,42],[146,28],[168,22],[184,26],[190,38],[184,56],[168,74],[146,90],[124,100],[110,96]],B=[[108,86],[126,96],[150,96],[166,104],[160,118],[138,122],[114,116]];
  const out=[];for(const[P,rx,ry,k]of[[B,104,84,1],[A,104,72,0]]){const m=new Px(STG.W,STG.H);m.poly(P,'#fff');for(let y=0;y<STG.H;y++)for(let x=0;x<STG.W;x++){if(!m.d[y*STG.W+x])continue;const a=Math.atan2(y-ry,x-rx),d=Math.hypot(x-rx,y-ry),n=(a+1.1)*4.6,i=Math.floor(n),j=Math.floor((d+hash2(i,k,3)*9)/(15+hash2(i,k,6)*5));
      const edge=!m.get(x-1,y)||!m.get(x+1,y)||!m.get(x,y-1)||!m.get(x,y+1),a2=(Math.atan2(y-ry,x+1-rx)+1.1)*4.6,a3=(Math.atan2(y+1-ry,x-rx)+1.1)*4.6,d2=Math.hypot(x+1-rx,y-ry),d3=Math.hypot(x-rx,y+1-ry),J=v=>Math.floor((v+hash2(i,k,3)*9)/(15+hash2(i,k,6)*5));
      const vein=edge||Math.floor(a2)!==i||Math.floor(a3)!==i||J(d2)!==j||J(d3)!==j;out.push([x,y,vein?-1:Math.floor(hash2(i+k*20,j,8)*5),d+k*20,edge,(x+y)%9<2]);}}
  return WINGPIX=out;}
const PANE=[['#c83878','#ff70a8','#ffb8d8'],['#d88020','#ffc048','#fff0a0'],['#1c9c88','#50e0b8','#c0ffe8'],['#3868d8','#70b0ff','#d0ecff'],['#8848d0','#c088ff','#ecd4ff']];
thing('stage_cicada',{w:9,h:4,solid:['#########','##.....##','##.....##','####.####'],size:[STG.W,STG.H],zoff:64,frames:8,fps:7,
  light:[{x:72,y:-60,r:90,c:'#ffc8f0',a:.8},{x:16,y:-40,r:40,c:'#80d8ff',a:.6},{x:128,y:-40,r:40,c:'#ffd070',a:.6},{x:72,y:-126,r:40,c:'#fff0b0',a:.8}],
  paint(p){const{cx,x0,back,front,bot}=STG,T=['#40386c','#6c60a0','#9c90d0','#ccc4f4','#f4f0ff'];
    // lighting towers and top truss
    const truss=(x,y0,y1)=>{p.rect(x,y0,10,y1-y0,'#2c2450');p.rect(x,y0,2,y1-y0,T[3]);p.rect(x+8,y0,2,y1-y0,T[1]);for(let y=y0;y<y1-4;y+=10){p.line(x+1,y,x+8,y+9,T[2]);p.line(x+8,y,x+1,y+9,T[2]);p.rect(x,y,10,1,T[3]);}};
    truss(6,16,front);truss(184,16,front);p.rect(4,8,192,9,'#2c2450');p.rect(4,8,192,2,T[4]);p.rect(4,15,192,2,T[1]);for(let x=6;x<192;x+=8){p.line(x,15,x+4,9,T[2]);p.line(x+4,9,x+8,15,T[2]);}
    // deck: warm boards, darker towards the back
    for(let y=back;y<front;y++)for(let x=x0;x<172;x++){const j=(y-back)/(front-back),b=Math.floor((x-cx)/(5+j*2)+60),f=(x-cx)/(5+j*2)+60-b;p.set(x,y,mix(f<.16?'#8c4c5c':b%3?'#e09878':'#e8a888','#5c3070',j<.12?.45:j<.3?.2:0));}
    p.rect(x0,back,144,2,'#5c3060');p.rect(x0,front-2,144,2,'#ffd0b0');
    // front face with foot lights, steps in the middle
    p.rect(x0,front,144,bot-front,'#8c4870');p.rect(x0,front,144,2,'#fff0d8');for(let x=x0;x<172;x+=9)p.rect(x,front+2,1,bot-front-2,'#6c3460');p.rect(x0,bot-2,144,2,'#542850');
    p.rect(cx-9,front-2,18,18,'#6c3460');for(let i=0;i<4;i++){p.rect(cx-9,front-1+i*4,18,2,'#ffe4c8');p.rect(cx-9,front+1+i*4,18,2,'#c07888');}
    p.outline();
    // the great cicada: abdomen, thorax, broad head
    const G=['#1c3c48','#2c6c5c','#4ca070','#88d890','#d8ffc0'],K=['#1c1838','#2c2850','#483c74','#6c5ca0','#a898d8'];
    p.ball(cx,96,15,30,G);p.clip();for(let i=0;i<5;i++){for(let x=-16;x<=16;x++)p.rect(cx+x,82+i*8+Math.sqrt(1-(x/17)**2)*4,1,3,K[x<-4?2:1]);}p.unclip();
    p.ball(cx,66,23,17,G);p.clip();p.path([[cx-14,56],[cx-7,68],[cx,58],[cx+7,68],[cx+14,56]],K[1],4);p.path([[cx-14,55],[cx-7,67],[cx,57],[cx+7,67],[cx+14,55]],K[3],1);p.ell(cx,76,5,4,GOLD[2]);p.ell(cx-.6,75,3.4,2.6,GOLD[4]);p.unclip();
    p.ball(cx,46,22,12,G);p.poly([[cx-6,50],[cx+7,50],[cx+3,62],[cx-2,62]],G[1]);for(let i=0;i<4;i++)p.line(cx-5+i,51+i*3,cx+5-i,51+i*3,G[3]);
    for(const s of[-1,1]){p.limb([[cx+s*8,38],[cx+s*14,28]],1.2,.8,K);p.limb([[cx+s*16,74],[cx+s*26,88],[cx+s*22,106]],2.6,1.6,G);}
    p.outline();
    // drum riser
    drum(p,cx,112,120,30,6,['#5c2c6c','#8c48a0','#c070d0','#e8a8f0','#ffe0ff']);p.ell(cx,111.6,27,4.6,'#a058b8');
    // speaker walls
    for(const x of[x0+1,142]){cab(p,x,80,29,24,1,0,'#f07858');cab(p,x,104,29,22,2,0,'#f0a048');cab(p,x,126,29,26,1,0,'#e85888');}
    // bulb sign
    p.poly([[cx-20,18],[cx-16,1],[cx+16,1],[cx+20,18],[cx+16,26],[cx-16,26]],'#a82c5c');p.poly([[cx-17,18],[cx-14,3],[cx+14,3],[cx+17,18],[cx+14,24],[cx-14,24]],'#e84878');txt(p,'17',cx+.5,5,'#fff8d0',BOLD,.5,2);
    // cloud skirts, because this is the sky
    const q=new Px(p.w,p.h);cloud(q,[[14,166,14,9],[34,170,12,6],[4,160,9,8],[186,166,14,9],[166,170,12,6],[196,160,9,8]]);q.outline('auto',{k:.62});p.stamp(q,0,0);shade(p,cx,bot,92,4);},
  live(p,o,f){const{cx,x0,front}=STG,t=f/8*TAU;
    // wings: a wave of light runs outwards through the panes. Painted behind the body.
    p.behind=true;for(const[x,y,k,d,edge,glint]of wingPanes()){const w=Math.sin(d*.075-t),v=k<0?0:w>.35?2:w>-.45?1:0,c=k<0?(edge?'#4c2c18':'#8c4c20'):(glint&&v===2?'#ffffff':PANE[k][v]);p.set(x,y,c);p.set(2*cx-x,y,c);}
    // spot beams from the truss
    const B=['#ff90d0','#90e0ff','#fff0a0','#b0ffb8'];[24,60,140,176].forEach((x,i)=>{const a=Math.sin(t+i*1.7)*.32+(x<cx?.24:-.24),L=100,ex=x+Math.sin(a)*L,ey=18+Math.cos(a)*L;p.poly([[x-2,18],[x+3,18],[ex+15,ey],[ex-15,ey]],B[(i+(f>>2))%4]+'50');});p.behind=false;
    [24,60,140,176].forEach((x,i)=>{p.rect(x-4,14,9,6,'#2c2450');p.rect(x-3,19,7,2,B[(i+(f>>2))%4]);p.rect(x-2,20,5,1,'#ffffff');});
    // eyes, bulbs, foot lights, pumping speakers
    const e=f%4<2;for(const s of[-1,1]){p.ball(cx+s*20,43,7,7,e?['#8c1030','#e02848','#ff6068','#ffb0a0','#ffffff']:['#701030','#b81c40','#e84050','#ff8880','#ffe0d0']);}for(const[x,y]of[[-4,39],[4,39],[0,35]])p.ball(cx+x,y,1.6,1.6,GOLD);
    const ring=[];for(let i=0;i<7;i++){ring.push([cx-14+i*4.8,2]);ring.push([cx-14+i*4.8,24]);}ring.push([cx-18,10],[cx+18,10],[cx-19,17],[cx+19,17]);ring.forEach(([x,y],i)=>{const on=(i+f)%3!==0;p.rect(x-1,y-1,2,2,on?'#fff8c0':'#c07030');});
    for(let i=0;i<15;i++){const x=x0+5+i*9.6;if(Math.abs(x-cx)<11)continue;const c=B[(i+f)%4];p.rect(x-1,front+5,4,4,c);p.rect(x,front+5,2,2,'#ffffff');}
    if(f%2===0)for(const x of[x0+1,142]){cab(p,x,80,29,24,1,1,'#f07858');cab(p,x,126,29,26,1,1,'#e85888');}}});

// ══ DUST ══════════════════════════════════════════════════════
const SAND=['#8c5c48','#cc9c64','#efcf8e','#f7e0ac','#fff2cc'],SANDSH='#c8965a',CLAY=ramp('#c87848'),ADOBE=ramp('#dca870');
/** Sand banked up against something: lit crest, body in the ground's own colour so it melts into the map.
 *  pts: crest from left to right; base: bottom row. Paint after the outline. */
function bank(p,pts,base,o={}){const top=x=>{for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i],t=smooth((x-a)/(c-a||1));return lerp(b,d,t);}return pts[pts.length-1][1];};
  const x0=pts[0][0],x1=pts[pts.length-1][0],bs=typeof base==='function'?base:()=>base;
  for(let x=x0;x<=x1;x++){const t=Math.round(top(x)),slope=top(x+2)-top(x-2),e=Math.round(bs(x));for(let y=t;y<=e;y++){const j=y-t;let c=SAND[2];if(j===0)c=SAND[4];else if(j===1)c=slope>.6?SAND[2]:SAND[3];else if(slope>1.4&&j<9)c=mix(SAND[2],SAND[1],.4);if(j>4&&(y+Math.round(Math.sin(x/9)*2))%7===0&&hash2(x>>3,y,3)>.45)c=mix(SAND[2],SAND[1],.45);p.set(x,y,c);}}}
// The courier ship, having delivered itself. Same hull as ship_exterior, nose down in a dune, still smoking.
const WRECK={cx:86,cy:92,rx:78,ry:43,rot:.24,bulge:12,band:[-5,9],lats:[-24,22],mers:[-.86,-.5,.5,.86]};
thing('wreck_hull',{w:8,h:5,size:[178,164],doorX:3,frames:8,fps:5,light:[{x:28,y:-52,r:40,c:'#ff9040',a:.8,flicker:1},{x:56,y:-16,r:34,c:'#ffc878',a:.7}],
  paint(p){const S=WRECK,cs=Math.cos(S.rot),sn=Math.sin(S.rot),to=(a,b)=>[S.cx+a*cs-b*sn,S.cy+a*sn+b*cs];
    // a leg in the air
    p.limb([to(-60,-14),to(-76,-40)],6,4.6,HULL);p.limb([to(-76,-40),to(-66,-64)],3.6,3,HULL);p.limb([to(-72,-52),to(-67,-62)],4,3.6,NAVY);const k=to(-76,-40);p.ball(k[0],k[1],4.6,4.6,GOLD,{spec:true});const ft=to(-65,-68);p.ball(ft[0],ft[1],11,3.8,HULL,{rot:.5});
    hull(p,S);
    // glass dome in local coordinates, starred with cracks and open at the top
    const cl=(x,y)=>[(x-S.cx)*cs+(y-S.cy)*sn,-(x-S.cx)*sn+(y-S.cy)*cs],R=['#2a7c90','#48b4b8','#78dcd2','#a4ece0','#d4fbf2'];
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const[a,b]=cl(x,y),u=a/44;if(Math.abs(u)<1&&Math.abs(b+30-Math.sqrt(1-u*u)*-1)<13*Math.sqrt(1-u*u))p.set(x,y,b>-30?(b>-22+8*Math.sqrt(1-u*u)-6?GOLD[1]:GOLD[3]):GOLD[1]);
      const e=a/37,f=(b+36)/37,q=e*e+f*f;if(q<1&&b<-32+7*Math.sqrt(Math.max(0,1-e*e))){const nz=Math.sqrt(1-q),nx=e*cs-f*sn,ny=e*sn+f*cs,v=clamp(((nx*-.5+ny*-.7+nz*.51)*.5+.5-.18)/.8,0,.99);p.set(x,y,q>.93?'#3498a8':R[Math.floor(v*5)]);if(b>-32)p.set(x,y,'#24508c');}}
    const D=(a,b)=>to(a,b-36);
    p.poly([D(4,-39),D(10,-26),D(3,-20),D(12,-10),D(20,-15),D(26,-8),D(33,-18),D(24,-33),D(14,-40)],NAVY[0]);p.poly([D(8,-34),D(13,-24),D(8,-19),D(14,-13),D(20,-18),D(26,-13),D(30,-19),D(22,-31)],'#1c3860');
    p.path([D(10,-26),D(-2,-24),D(-6,-14),D(-16,-12)],'#f0ffff');p.path([D(12,-10),D(6,-2),D(-4,-4)],'#f0ffff');p.path([D(20,-15),D(24,-4)],'#f0ffff');p.path([D(-6,-14),D(-10,-26)],'#d4fbf2');
    // a parachute-sized plaster would not be enough: the gash in the side, ribs and wiring showing
    const G=[[-70,-2],[-56,-20],[-44,-16],[-34,-24],[-22,-10],[-28,2],[-20,14],[-36,18],[-46,30],[-62,16]].map(([a,b])=>to(a,b));p.poly(G,NAVY[0]);p.clip();
    p.poly([[-60,2],[-48,-10],[-36,-12],[-30,0],[-40,14],[-54,12]].map(([a,b])=>to(a,b)),'#5c2430');p.poly([[-54,2],[-46,-5],[-38,-5],[-36,2],[-46,9]].map(([a,b])=>to(a,b)),'#c85028');const g=to(-45,2);p.ell(g[0],g[1],5,4,'#ffb050');
    for(const a of[-58,-46,-34]){const A=to(a,-24),B=to(a+4,26);p.line(A[0],A[1],B[0],B[1],HULL[1],2);p.line(A[0]-1,A[1],B[0]-1,B[1],HULL[3]);}p.unclip();
    for(let i=0;i<G.length;i++){const a=G[i],b=G[(i+1)%G.length];p.line(a[0],a[1],b[0],b[1],HULL[4]);}
    p.curve(...to(-30,-6),...to(-26,8),...to(-16,6),'#e84840');p.curve(...to(-36,12),...to(-30,22),...to(-20,18),'#f8d048');
    // windows: one lit, one cracked, one missing; crew badge hanging on
    for(const[u,m]of[[-.12,0],[.32,1],[.6,2]]){const[x,y]=hullAt(S,u,-15);port(p,x,y,6.2,GOLD,m===0?['#a85810','#f0a838','#ffd878','#fff','#fffbe0']:[NAVY[0],NAVY[1],NAVY[0],NAVY[2],m===1?'#d0f0ff':NAVY[1]]);if(m===1)p.path([[x-3,y+3],[x,y],[x+1,y-4]],'#d0f0ff');}
    const[bx,by]=hullAt(S,.14,1);p.ell(bx,by,19,10,GOLD[1]);p.ell(bx,by-.6,18.4,9.6,GOLD[3]);p.ell(bx,by,17,8.6,NAVY[2]);badge(p,bx,by,12,'#fffcf0','#2c3f80','#ffffff');
    for(const[a,b,x,y]of[[50,-12,16,8],[-66,8,10,8],[8,18,16,5],[-18,-20,9,5]]){const q=to(a,b);scorch(p,q[0],q[1],x,y);}
    // escape hatch, pushed open: the way in is under the crew badge
    p.poly([[44,158],[44,132],[50,124],[66,124],[72,132],[72,158]],GOLD[1]);p.poly([[46,158],[46,133],[51,126],[65,126],[70,133],[70,158]],GOLD[3]);p.poly([[48,158],[48,134],[52,128],[64,128],[68,134],[68,158]],NAVY[0]);p.poly([[50,158],[50,142],[54,136],[62,136],[66,142],[66,158]],'#7c4420');p.poly([[53,158],[53,148],[57,143],[61,143],[64,148],[64,158]],'#ffb860');
    p.poly([[73,128],[88,132],[88,158],[73,156]],HULL[2]);p.poly([[75,131],[86,134],[86,155],[75,154]],NAVY[2]);p.ell(80,140,3,4,GLASS[2]);p.rect(75,148,11,2,GOLD[2]);
    p.outline();
    // sand: banked up round everything
    bank(p,[[2,156],[20,142],[36,146],[49,158]],x=>159-Math.sin(x/9)*1);bank(p,[[70,158],[90,144],[114,128],[138,121],[158,130],[177,156]],x=>160-Math.max(0,(x-160)*.4));
    p.poly([[40,163],[46,157],[72,157],[78,163]],SAND[3]);p.rect(48,157,21,1,SAND[1]);
    // luggage
    p.at();parcel(p,110,138,15,5,9,{c:'#c8935a'});parcel(p,126,132,12,4,8,{c:'#88a8dc',tape:'#fff4d8'});p.poly([[12,152],[26,148],[29,157],[15,160]],HULL[2]);p.line(12,152,26,148,HULL[4]);p.poly([[14,154],[17,153],[20,159],[17,159]],NAVY[2]);
    for(const[x,y,w]of[[108,151,20],[124,143,16]]){p.rect(x,y,w,2,SAND[2]);p.rect(x+2,y-1,w-6,1,SAND[3]);}
    p.behind=true;p.ell(88,158,84,6,'#a0683c60');p.behind=false;},
  live(p,o,f){smoke(p,34,72,f,8,{k:7,H:74,g:9,s:4,drift:14});smoke(p,122,34,(f+3)%8,8,{k:3,H:34,g:4,s:1.6,drift:10});
    const s=[[36,84],[44,92],[30,88],[40,76]][f%4];if(f%3!==2)twinkle(p,s[0],s[1],f%2+1,'#fff8c0','#ffb040');
    const e=[1,0,2,1][f%4];p.clip();p.ell(41,84,3+e,2.4+e*.6,'#ffd880');p.unclip();}});

// A tail fin, standing up like a gravestone for good parking
thing('wreck_fin',{w:2,h:1,size:[42,58],paint(p){
    p.gpoly([[8,54],[12,18],[24,3],[34,1],[35,12],[33,54]],HULL,{from:[4,6],to:[44,46]});p.poly([[10,40],[11,29],[34,24],[34,35]],NAVY[2]);p.line(11,28,34,23,GOLD[3]);p.line(10,41,34,36,GOLD[2]);badge(p,23,32,8,'#fffcf0','#2c3f80','#ffffff');
    p.line(19,10,17,24,HULL[1]);p.line(28,3,28,20,HULL[1]);for(const[x,y]of[[13,48],[20,46],[27,44]])p.set(x,y,HULL[0]);p.poly([[34,14],[30,18],[34,21]],null);scorch(p,16,48,9,8);p.outline();
    bank(p,[[0,54],[8,49],[18,46],[30,49],[41,54]],55);p.behind=true;p.ell(24,55,17,2.4,'#a0683c60');p.behind=false;}});
// The main engine. It is still trying.
thing('wreck_engine',{w:3,h:2,size:[66,60],frames:8,fps:5,light:{x:41,y:-24,r:32,c:'#58e0c8',a:.8,flicker:1},paint(p){p.at(5,0);
    p.limb([[8,34],[26,32]],11,12,HULL);p.rect(14,20,4,27,GOLD[2]);p.rect(14,20,1,27,GOLD[4]);p.rect(24,19,4,28,NAVY[2]);
    p.gpoly([[28,20],[46,12],[48,50],[28,46]],['#3c4468','#59628e','#98a4ca','#cdd6ea','#eef2fa'],{from:[28,10],to:[36,52]});for(const x of[33,39])p.line(x,18-(x-33)*.4,x,48+(x-33)*.2,HULL[0]);
    p.ell(47,31,8,20,GOLD[1]);p.ell(46.4,30.6,7,19,HULL[3]);p.ell(47.6,31,6,17,NAVY[0]);p.ell(48,32,4.4,13,'#145060');
    p.curve(10,22,14,6,24,18,'#e84840',2);p.curve(6,26,0,40,8,46,'#f8d048',2);p.rect(5,28,6,6,HULL[1]);p.rect(6,29,4,4,NAVY[1]);p.at();p.outline();
    bank(p,[[0,53],[12,44],[30,41],[48,47],[65,54]],56);},
  live(p,o,f){const s=[5,3,6,2,5,1,4,3][f];p.at(5,0);p.clip();p.ell(48.4,33,2+s*.4,5+s,'#40d0c0');p.ell(48.6,33.6,1+s*.24,2+s*.7,'#c8fff0');p.unclip();smoke(p,46,14,f,8,{k:2,H:14,g:3,s:1.8,drift:4});}});
// Bits of ship. 0 plate and gear · 1 pipes · 2 television and spring · 3 half a control panel
thing('scrap_pile',{w:1,h:1,variants:4,size:[28,26],paint(p,o,s){
    if(s===0){p.poly([[4,20],[8,6],[18,4],[17,19]],HULL[2]);p.line(8,6,18,4,HULL[4]);p.poly([[5,16],[6,11],[18,9],[17,14]],NAVY[2]);const g=[19,17];for(let i=0;i<8;i++){const a=i*TAU/8;p.rect(g[0]-1+Math.sin(a)*6,g[1]-1+Math.cos(a)*6,3,3,BRASS[2]);}p.ball(g[0],g[1],5.4,5.4,BRASS);p.ell(g[0],g[1],1.6,1.6,BRASS[0]);}
    if(s===1){p.limb([[4,20],[12,8],[22,9]],2.6,2.6,HULL);p.limb([[8,21],[20,17],[25,20]],2.2,2.2,ramp('#c87048'));p.ell(23,9,2,3,HULL[4]);p.ell(23.4,9,1,2,NAVY[0]);p.rect(11,6,3,6,GOLD[2]);p.rect(15,15,3,5,NAVY[2]);}
    if(s===2){plate(p,3,8,15,12,HULL);p.rect(5,10,9,8,NAVY[0]);p.path([[6,16],[8,12],[10,15],[12,11]],'#58e0b8');p.rect(15,11,2,2,BTN[0]);p.rect(15,14,2,2,BTN[1]);for(let i=0;i<6;i++){const y=20-i*2.6;p.line(19,y,25,y-1,IRON[3]);p.line(25,y-1,19,y-2.4,IRON[1]);}p.ell(22,4,3,1.4,IRON[3]);}
    if(s===3){p.poly([[3,20],[5,9],[23,5],[24,19]],NAVY[2]);p.line(5,9,23,5,NAVY[4]);blinkStill(p,8,11);p.curve(20,7,27,4,25,13,'#e84840');p.limb([[16,10],[18,3]],1,1,IRON);p.ball(18,3,2,2,'#e04840',{spec:true});}
    p.outline();bank(p,[[0,23],[7,19],[14,20],[21,18],[27,23]],24);}});
function blinkStill(p,x,y){for(let j=0;j<3;j++)for(let i=0;i<4;i++)p.rect(x+i*3.4,y+j*3-i*.7,2,2,(i+j)%3?BTN[(i+j)%5]:'#4c5478');}
// Dig here. Something glints.
thing('dig_spot',{w:1,h:1,flat:true,solid:false,size:[20,16],frames:8,fps:6,paint(p){p.ell(10,10,8,4.6,SAND[1]);p.ell(10,9,7.6,4.2,SAND[3]);p.ell(9,8,5,2.4,SAND[4]);p.path([[5,11],[9,9],[12,11],[16,9]],SANDSH);p.path([[9,9],[10,6]],SANDSH);p.set(4,13,SAND[1]);p.set(17,13,SAND[1]);},
  live(p,o,f){if(f<5)twinkle(p,11,6,[1,2,3,2,1][f],'#ffffff','#fff0a0');if(f>3&&f<7)twinkle(p,5,8,[1,2,1][f-4],'#ffffff','#fff0a0');}});
thing('dug_hole',{w:1,h:1,flat:true,solid:false,size:[24,18],paint(p){for(const[x,y,a,b]of[[4,12,4,2.6],[20,11,4,2.6],[12,15,8,2.6],[19,6,3,2],[4,6,3,2]]){p.ell(x,y+1,a,b,SAND[1]);p.ell(x,y,a,b,SAND[3]);}p.ell(12,9,8,5,SAND[1]);p.ell(12,9.6,7,4,'#8a5c38');p.ell(12,10.4,6,3,'#5c3828');p.ell(12,11,4,1.8,'#3c2420');}});

// ── Joad's Rest ──
/** Cloth hanging from a peak: vertical stripes that fan out, with folds. edge(x) = bottom row. */
function canopy(p,cx,top,yb,wt,wb,cols,n,o={}){const R=cols.map(cloth);for(let y=top;y<=yb;y++){const t=(y-top)/(yb-top),k=o.sag===undefined?Math.pow(t,1.35):Math.pow(t,o.sag),hw=lerp(wt,wb,k);for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){const u=(x-cx)/(hw||1),a=(Math.asin(clamp(u,-1,1))/Math.PI+.5)*n,i=Math.min(n-1,Math.floor(a)),f=a-i,r=R[i%R.length];let v=u<-.72?2:u<-.1?3:u<.55?2:1;if(f>.82)v=Math.max(0,v-1);if(t<.1)v=Math.max(1,v-1);p.set(x,y,r[v]);}}}
/** Scalloped valance along the bottom of an awning, in the same stripes. */
function valance(p,x0,x1,y,cols,n,h=6){const R=cols.map(cloth),w=(x1-x0)/n;for(let x=x0;x<=x1;x++){const i=Math.min(n-1,Math.floor((x-x0)/w)),f=(x-x0)/w-i,L=Math.round(h*(.45+.55*Math.sqrt(Math.max(0,1-(f*2-1)**2)))),r=R[i%R.length];p.rect(x,y,1,L,f>.75?r[1]:r[2]);p.set(x,y,r[4]);p.set(x,y+L-1,r[1]);}}
/** Paper-and-brass lantern. */
function lampion(p,x,y,c='#f08038',s=1){const r=ramp(c);p.rect(x-1,y-5*s,3,1,BRASS[2]);p.ell(x,y,3.4*s,4*s,r[2]);p.ell(x-.4,y-.6,2.6*s,3*s,r[3]);p.ell(x-.4,y,1.4*s,2*s,'#fff4c0');p.rect(x-1,y+4*s,3,1,BRASS[1]);}

// Nomad tent. o.c, o.c2 stripe colours. Way in: doorX 2.
thing('tent_nomad',{w:5,h:3,size:[96,96],doorX:2,frames:2,fps:2,light:[{x:40,y:-14,r:40,c:'#ffc070',a:.95},{x:14,y:-26,r:20,c:'#ffb060',a:.6}],paint(p,o){const c=[o.c||'#d85848',o.c2||'#fff0d0'];
    // walls, then the roof over them
    for(let x=8;x<=87;x++){const u=(x-8)/80,i=Math.floor(u*14),f=u*14-i,r=cloth(c[i%2]),v=u<.12?2:u<.5?3:u<.8?2:1,yb=90+Math.round(Math.sin(u*Math.PI)*2);p.rect(x,48,1,yb-48,r[Math.max(0,v-(f>.8?1:0))]);}
    dim(p,8,48,80,5,'60');
    // open flap, lamplight, cushions inside
    p.poly([[36,92],[36,62],[42,52],[54,52],[60,62],[60,92]],'#5c2c28');p.poly([[39,92],[39,64],[44,56],[52,56],[57,64],[57,92]],'#b86030');p.poly([[41,92],[41,70],[46,62],[51,62],[55,70],[55,92]],'#f8b860');p.ell(45,89,4,2.4,'#8c3050');p.ell(52,89.5,4,2.4,'#407c90');
    const f=cloth(c[0]);p.poly([[35,92],[35,60],[41,51],[44,51],[38,66],[33,92]],f[3]);p.poly([[61,92],[61,60],[55,51],[52,51],[58,66],[64,92]],f[1]);p.rect(33,74,5,2,BRASS[3]);p.rect(59,74,5,2,BRASS[2]);
    canopy(p,48,12,49,3,45,c,12);valance(p,3,93,49,c,15,7);
    p.limb([[48,12],[48,2]],1.2,1,WOOD);p.ball(48,11,3,2.6,BRASS,{spec:true});
    // rug on the step, water jar, lantern hook
    p.poly([[38,92],[58,92],[62,95],[34,95]],'#a83850');p.rect(37,93,22,1,'#f0c860');
    p.ball(78,86,6,6.6,CLAY);p.rect(75,78,7,3,CLAY[1]);p.rect(74,77,9,2,CLAY[3]);p.path([[73,85],[76,87],[79,85],[82,87]],'#fff0d0');
    p.limb([[16,60],[20,58]],.8,.8,IRON);lampion(p,20,66,'#f09040');done(p,48,92,45,3);},
  live(p,o,f){const r=ramp(o.c2||'#fff0d0'),q=ramp(o.c||'#d85848');p.poly(f?[[49,2],[60,3],[66,6],[58,6],[49,8]]:[[49,2],[58,1],[66,3],[59,6],[49,8]],q[2]);p.line(49,3,f?60:58,f?4:2,q[4]);}});
// The big meeting tent: two peaks, a long ridge, lanterns along the front. Way in: doorX 3.
thing('tent_big',{w:7,h:4,size:[134,128],doorX:3,frames:2,fps:2,light:[{x:56,y:-16,r:54,c:'#ffc070',a:1},{x:14,y:-34,r:26,c:'#ffa050',a:.7},{x:98,y:-34,r:26,c:'#ffa050',a:.7}],paint(p,o){const c=[o.c||'#3878a8',o.c2||'#fff0d0'],T=o.trim||'#e8a838';
    for(let x=8;x<=125;x++){const u=(x-8)/118,i=Math.floor(u*20),f=u*20-i,r=cloth(c[i%2]),v=u<.08?2:u<.5?3:u<.8?2:1;p.rect(x,70,1,52,r[Math.max(0,v-(f>.8?1:0))]);}
    dim(p,8,70,118,7,'60');
    // ridge cloth between the peaks, then the two cones, then the grand middle one
    canopy(p,34,30,70,3,32,c,8,{sag:1.15});canopy(p,100,30,70,3,32,c,8,{sag:1.15});canopy(p,67,12,72,4,50,c,14,{sag:1.3});
    valance(p,3,131,70,[T,'#fff0d0'],22,7);
    // entrance porch: gathered curtains and a view of cushions and lamps
    p.poly([[48,124],[48,86],[56,76],[78,76],[86,86],[86,124]],'#4c2434');p.poly([[52,124],[52,90],[59,81],[75,81],[82,90],[82,124]],'#a85030');p.poly([[56,124],[56,98],[62,90],[72,90],[78,98],[78,124]],'#f8b058');p.poly([[60,124],[60,106],[64,100],[70,100],[74,106],[74,124]],'#ffe0a0');
    for(const[x,q]of[[58,'#b03858'],[76,'#3c8c98'],[64,'#e8a030'],[71,'#7848a0']])p.ball(x,121,4.6,3,q);lampion(p,67,86,'#f8a040');p.rect(67,78,1,3,BRASS[1]);
    for(const s of[-1,1]){const r=cloth(T),X=x=>67+s*x;p.poly([[X(20),124],[X(21),82],[X(12),76],[X(2),76],[X(12),88],[X(14),102],[X(17),124]],r[s<0?3:1]);p.line(X(16),86,X(17),122,r[s<0?2:0]);p.rect(Math.min(X(12),X(20)),101,9,3,'#a83850');}
    for(const[x,y]of[[34,30],[100,30],[67,12]]){p.limb([[x,y],[x,y-9]],1.2,1,WOOD);p.ball(x,y,3.4,2.8,BRASS,{spec:true});}
    for(const x of[20,114]){p.line(x,77,x,82,BRASS[1]);lampion(p,x,88,'#f08038',1.2);}
    p.poly([[50,123],[84,123],[90,127],[44,127]],'#a83850');p.rect(48,124,38,1,'#f0c860');for(let x=46;x<90;x+=4)p.set(x,126,'#f0c860');
    // guy ropes and pegs
    p.line(9,72,1,120,ROPE[1]);p.line(125,72,132,120,ROPE[1]);p.rect(0,119,3,4,WOOD[1]);p.rect(131,119,3,4,WOOD[1]);done(p,67,123,62,4);},
  live(p,o,f){const q=ramp(o.trim||'#e8a838');for(const[x,y,g]of[[34,21,0],[100,21,1],[67,3,0]]){const k=(f+g)%2;p.poly(k?[[x+1,y],[x+10,y+1],[x+15,y+4],[x+8,y+4],[x+1,y+6]]:[[x+1,y],[x+8,y-1],[x+15,y+1],[x+9,y+4],[x+1,y+6]],q[2]);p.line(x+1,y,x+(k?10:8),y+(k?1:-1),q[4]);}}});
// Rug laid out with goods. o.c rug colour; v0 pots, v1 lamps and fruit, v2 scrap and curios
thing('rug_market',{w:2,h:1,variants:3,flat:true,size:[38,24],paint(p,o,s){const r=ramp(o.c||['#b03850','#3c7898','#8c5098'][s]);p.rect(2,4,34,18,r[1]);p.rect(3,4,32,17,r[2]);p.rect(5,6,28,13,r[3]);p.rect(6,7,26,11,r[2]);for(let i=0;i<4;i++)p.poly(hex(9.5+i*6.4,12.5,3,0),i%2?'#f0c860':'#fff0d0');for(let y=5;y<21;y+=2){p.rect(0,y,2,1,'#f8ecc8');p.rect(36,y,2,1,'#f8ecc8');}
    const pot=(x,y,c,k=1)=>{p.ball(x,y,3.4*k,3.4*k,c);p.rect(x-2,y-4*k,4,1,ramp(c)[4]);p.rect(x-1,y-4*k+1,3,1,ramp(c)[0]);};
    if(s===0){pot(9,9,'#c87848');pot(18,8,'#3c90a0',1.2);pot(28,10,'#d8a048');pot(13,16,'#8c5098',.8);pot(24,17,'#c87848',.8);}
    if(s===1){lampion(p,9,10,'#e84848');lampion(p,17,9,'#f0a030');for(const[x,y]of[[25,10],[29,10],[27,7]])p.ball(x,y,2.4,2.4,'#f08838',{spec:true});for(const[x,y]of[[13,17],[17,17],[21,17]])p.ball(x,y,2.2,2,'#78b040',{spec:true});p.rect(26,15,7,4,'#8c5030');p.rect(26,15,7,1,'#c88850');}
    if(s===2){p.ball(10,10,3.6,3.6,BRASS,{spec:true});p.rect(16,7,6,6,HULL[2]);p.rect(17,8,4,3,NAVY[1]);p.limb([[26,12],[31,7]],1.4,1.4,HULL);p.rect(9,16,7,3,NAVY[2]);p.rect(9,16,7,1,GOLD[3]);twinkle(p,24,16,2,'#80f0ff');p.set(30,16,'#ff7060');p.set(31,17,'#ff7060');}
    shade(p,19,22,18,1.6);}});
// Mud-brick well with a bucket
thing('well_desert',{w:2,h:2,size:[42,58],paint(p){for(const x of[6,33]){p.limb([[x,44],[x,12]],1.8,1.6,WOOD);}p.limb([[3,13],[39,13]],1.8,1.8,WOOD);p.ball(21,13,4.4,3,DARKWOOD);p.rect(18,11,7,1,ROPE[3]);p.rect(18,13,7,1,ROPE[3]);p.rect(18,15,7,1,ROPE[2]);p.line(21,15,21,30,ROPE[2]);
    p.poly([[2,12],[8,3],[34,3],[40,12]],'#d85848');for(let i=0;i<6;i++)if(i%2)p.poly([[2+i*6.4,12],[8+i*4.4,3],[12.4+i*4.4,3],[8.4+i*6.4,12]],'#fff0d0');p.rect(2,11,39,1,'#a03030');
    drum(p,21,38,50,18,5.4,ADOBE);for(let j=0;j<3;j++)for(let i=0;i<7;i++){const u=(i+(j&1)*.5-3)/3.6;if(Math.abs(u)<1)p.rect(21+Math.sin(u*1.4)*18,41+j*4.4+Math.cos(u*1.4)*5,1,4,ADOBE[1]);}for(let j=1;j<3;j++)for(let x=-17;x<18;x++)p.set(21+x,39+j*4.6+Math.sqrt(1-(x/18.4)**2)*5.4,ADOBE[1]);
    p.ell(21,37.6,18,5.6,ADOBE[4]);p.ell(21,38,15,4.4,ADOBE[1]);p.ell(21,38.6,14,3.6,'#2c3c58');p.ell(20,39.6,9,1.8,'#4c98c0');
    p.poly([[17,28],[26,28],[25,36],[18,36]],WOOD[2]);p.rect(17,28,9,1,WOOD[4]);p.rect(18,32,8,1,IRON[2]);p.curve(17,28,21,22,26,28,IRON[3]);done(p,21,51,20,3.6);}});
// Water trough. Steinbeck has opinions about the water.
thing('camel_trough',{w:2,h:1,size:[38,24],paint(p){p.rect(2,6,34,7,WOOD[3]);p.rect(4,7,30,5,'#2c6c98');p.rect(4,8,30,3,'#58b0d8');p.rect(8,8,7,1,'#d0f4ff');p.rect(20,10,6,1,'#a0e0f8');p.rect(2,12,34,8,WOOD[2]);p.rect(2,12,34,1,WOOD[4]);p.rect(2,16,34,1,WOOD[1]);p.rect(8,6,3,15,WOOD[1]);p.rect(8,6,1,15,WOOD[3]);p.rect(28,6,3,15,WOOD[1]);p.rect(28,6,1,15,WOOD[3]);p.rect(4,20,4,2,WOOD[0]);p.rect(30,20,4,2,WOOD[0]);
    for(let i=0;i<6;i++)p.line(31+i%3,6,29+i*1.5,1+i%2,'#d8b850');done(p,19,21,18,2.4);}});
// Lanterns on a rope between two poles. Walk underneath.
const LS=[[22,20,'#e84848'],[36,24,'#f0a030'],[50,25,'#48a8b0'],[64,24,'#e878a0'],[78,20,'#f0c040']];
thing('lantern_string',{w:6,h:1,solid:['#....#'],size:[102,62],frames:4,fps:2,light:LS.map(([x,y,c])=>({x:x-3,y:y-62,r:34,c:mix(c,'#ffd890',.6),a:.8})),paint(p){for(const x of[9,92]){p.limb([[x,58],[x,8]],2,1.5,WOOD);p.ball(x,7,2.6,2.4,BRASS);p.rect(x-3,57,7,3,ADOBE[1]);p.rect(x-3,57,7,1,ADOBE[3]);}p.outline();p.curve(10,10,51,26,92,10,'#5c3a34');p.curve(10,9,51,25,92,9,ROPE[3]);shade(p,10,59,5,1.6);shade(p,93,59,5,1.6);},
  live(p,o,f){LS.forEach(([x,y,c],i)=>{const d=[0,1,0,-1][(f+i*2)%4],q=new Px(102,62);q.line(x,y-7,x,y-4,'#5c3a34');lampion(q,x+(d>0?1:d<0?-0:0),y+1,c);q.outline();p.stamp(q,0,0);});}});
// Big camp fire in a ring of stones
thing('firepit_big',{w:2,h:2,size:[44,62],frames:6,fps:8,light:{x:16,y:-18,r:92,c:'#ffb058',a:1,flicker:1},paint(p){p.ell(22,48,20,10,'#4c3438');p.ell(22,48,16,7.4,'#2c2028');for(let i=0;i<12;i++){const a=i*TAU/12+.2,x=22+Math.sin(a)*18,y=48+Math.cos(a)*8.6;if(Math.cos(a)<.2)p.ball(x,y,3.8,3.2,STONE);}p.limb([[9,53],[33,42]],2.6,2.4,DARKWOOD);p.limb([[35,53],[11,42]],2.6,2.4,DARKWOOD);p.limb([[22,56],[22,42]],2.6,2.2,DARKWOOD);p.ell(35,53,1.6,2,WOOD[3]);p.ell(9,53,1.6,2,WOOD[3]);p.ell(22,48,9,3,'#e85828');p.ell(22,48,6,2,'#ffc040');for(let i=0;i<12;i++){const a=i*TAU/12+.2,x=22+Math.sin(a)*18,y=48+Math.cos(a)*8.6;if(Math.cos(a)>=.2)p.ball(x,y,4.2,3.6,STONE);}p.outline();},
  live(p,o,f){// three nested tongues, each leaning its own way
    const F=[['#d83820',12,34],['#f87828',9.4,27],['#ffc038',6.4,19],['#fff4b8',3.4,11]];F.forEach(([c,w,h],k)=>{for(let i=-1;i<=1;i++){const a=f/6*TAU+i*2.2+k*.5,H=(h-Math.abs(i)*h*.34)*(1+Math.sin(a)*.12),X=22+i*w*.55,l=Math.sin(a+1)*2.6;for(let y=0;y<H;y++){const u=y/H,ww=(w*(i?.52:.72))*Math.sin(Math.PI*Math.pow(1-u,.62))*(1-u*.2)+(1-u)*.8;p.rect(Math.round(X+l*u*u-ww),Math.round(50-y),Math.round(ww*2),1,c);}}});
    for(let i=0;i<4;i++){const u=((f+i*1.7)%6)/6;p.rect(22+Math.sin(i*2.4+u*3)*9,24-u*22,1+(i&1),1+(i&1),u<.5?'#ffe080':'#ff8038');}}});
// Pots. o.c glaze.
thing('pottery',{w:1,h:1,variants:3,size:[26,28],paint(p,o,s){const jar=(x,y,w,h,c,band)=>{const r=ramp(c);p.ball(x,y,w,h,r);p.rect(x-w*.5,y-h-2,w+1,3,r[1]);p.rect(x-w*.6,y-h-3,w*1.2+1,2,r[3]);p.clip();if(band)for(let i=-w;i<w;i+=4){p.set(x+i,y,band);p.set(x+i+1,y-1,band);p.set(x+i+2,y,band);p.set(x+i+3,y+1,band);}p.unclip();};
    if(s===0){jar(9,16,6.4,8,'#c87848','#fff0d0');jar(19,19,5,5.4,o.c||'#3c90a0');}if(s===1){jar(13,15,8.4,9,o.c||'#d8a048','#a03838');}if(s===2){jar(7,19,5,5,'#8c5098');jar(18,15,6.4,8.4,'#c87848','#58c0c0');jar(12,22,3.4,3,o.c||'#e8b050');}done(p,13,24,11,2.4);}});
// Spice stall: counter with cones of colour under an awning
thing('spice_stall',{w:3,h:1,counter:true,size:[58,58],light:{x:24,y:-30,r:36,c:'#ffb868',a:.8},paint(p,o){const c=[o.c||'#e8883c',o.c2||'#fff0d0'];
    for(const x of[4,51]){p.limb([[x+1,53],[x+1,14]],1.6,1.4,WOOD);}p.rect(5,20,48,14,'#5c3040');for(const[x,q]of[[10,'#c84838'],[16,'#78a040'],[41,'#c84838'],[47,'#e8c040']]){p.line(x,18,x,22,ROPE[2]);for(let i=0;i<4;i++)p.ell(x+(i&1),23+i*2,1.4,1.4,i&1?q:mix(q,'#ffffff',.25));}
    lampion(p,29,24,'#f0a040');
    p.rect(2,33,54,6,WOOD[3]);p.rect(2,33,54,1,WOOD[4]);p.rect(2,39,54,14,WOOD[2]);p.rect(2,39,54,1,WOOD[1]);for(let x=11;x<56;x+=9)p.rect(x,40,1,13,WOOD[1]);p.poly([[5,39],[53,39],[53,47],[46,49],[38,46],[29,50],[20,46],[12,49],[5,47]],'#a83850');p.rect(5,41,48,1,'#f0c860');
    ['#d83c30','#f0a820','#7c9c38','#8c4c2c','#f0d860'].forEach((q,i)=>{const x=8+i*10.4,r=ramp(q);p.ell(x+.5,36,5,2,WAX[1]);p.poly([[x-4,35],[x+.5,27],[x+5,35]],r[2]);p.poly([[x-4,35],[x+.5,27],[x,35]],r[3]);p.set(x,28,r[4]);p.rect(x-3,35,8,1,r[1]);});
    canopy(p,29,3,14,20,28,c,8,{sag:1});valance(p,1,57,14,c,9,6);done(p,29,53,27,2.6);}});
// The Old Antlion's front door
thing('antlion_pit',{w:7,h:5,flat:true,solid:['.......','..###..','.#####.','..###..','.......'],size:[118,86],frames:6,fps:4,paint(p){const T=[SAND[3],mix(SAND[2],SAND[1],.25),mix(SAND[2],SAND[1],.7),SAND[1],mix(SAND[1],SAND[0],.35),mix(SAND[1],SAND[0],.7),'#6c4028','#3c2420'];
    for(let i=0;i<T.length;i++){const k=1-i/T.length;p.ell(59,43+i*1.4,58*k,41*k,T[i]);}
    // the lit far slope and rings where the sand keeps slipping
    for(let i=0;i<5;i++){const k=.92-i*.15;for(let a=0;a<220;a++){const t=a/220*TAU,x=59+Math.sin(t)*58*k,y=43+i*2+Math.cos(t)*41*k,n=hash2(a>>3,i,4);if(n>.36)p.set(x,y,Math.cos(t)>0?SAND[4]:SAND[i<3?1:0]);}}},
  live(p,o,f){for(let i=0;i<20;i++){const a=hash2(i,3)*TAU,u=((f/6+hash2(3,i))%1),k=.86-u*.62;p.rect(59+Math.sin(a)*58*k,46+Math.cos(a)*41*k,2,1,u<.5?SAND[4]:SAND[3]);}
    const o2=[0,0,1,2,1,0][f],M=['#2c1420','#6c3420','#a85c2c','#e09848','#ffd890'];for(const s of[-1,1]){p.limb([[59+s*4,56],[59+s*(10+o2),49],[59+s*(8+o2),41],[59+s*(2+o2),37]],2.6,1,M);p.set(59+s*(7+o2),46,M[4]);}p.ell(59,57,5,2.6,'#2c1420');p.rect(56,56,2,1,'#ffb040');p.rect(61,56,2,1,'#ffb040');}});
// Somebody very large lay down here a long time ago
thing('sand_skull',{w:3,h:2,size:[64,56],paint(p){const B=['#8c6c58','#c0a080','#ecd8b0','#faf0d4','#ffffff'];
    p.limb([[14,24],[2,12],[8,2]],4.6,1,B);p.limb([[50,24],[62,12],[56,2]],4.6,1,B);p.ball(32,25,21,18,B);p.poly([[18,34],[46,34],[43,50],[21,50]],B[2]);p.poly([[18,34],[24,34],[26,50],[21,50]],B[3]);
    p.ball(22,28,6.4,6.8,['#1c1020','#1c1020','#2c1c2c','#3c2838','#3c2838']);p.ball(42,28,6.4,6.8,['#1c1020','#1c1020','#2c1c2c','#3c2838','#3c2838']);p.poly([[32,34],[28,41],[36,41]],'#2c1c2c');p.rect(32,34,1,8,B[2]);
    p.path([[34,8],[32,13],[36,17],[34,21]],B[0]);p.curve(16,20,22,17,27,22,B[1]);p.curve(37,22,42,17,48,20,B[1]);for(let i=0;i<6;i++){p.rect(21+i*4,45,3,6,B[i<3?4:3]);p.rect(24+i*4,45,1,6,B[0]);}
    p.outline();bank(p,[[4,52],[14,46],[24,49],[38,47],[50,44],[62,52]],53);p.sprite(39,40,['.k.','kkk','k.k'],{k:'#5c3828'});p.behind=true;p.ell(34,53,28,3,'#a0683c60');p.behind=false;}});
thing('road_sign_desert',{w:1,h:1,size:[66,48],paint(p,o){p.at(10,0);p.limb([[23,45],[23,4]],1.8,1.5,WOOD);const L=o.lines||['NOWHERE','CITY'];const b=(y,s,d)=>{const w=txtW(s)+7,x=d<0?23-w+8:23-8;p.poly(d<0?[[x-4,y+5],[x,y],[x+w,y],[x+w,y+10],[x,y+10]]:[[x+w+4,y+5],[x+w,y],[x,y],[x,y+10],[x+w,y+10]],WOOD[3]);p.rect(x,y,w,1,WOOD[4]);p.rect(x,y+9,w,1,WOOD[1]);txt(p,s,x+w/2,y+2.5,'#4c2c24');};
    b(7,L[0],-1);if(L[1])b(20,L[1],1);if(L[2])b(32,L[2],-1);p.ell(28,44,3.4,2,STONE[2]);p.ell(27.6,43.4,2,1,STONE[4]);p.at();p.outline();p.at(10,0);bank(p,[[12,46],[20,43],[27,44],[35,46]],46);}});
// Brass telescope on a tripod, a flask of tea, and a chart of where the light fell
thing('telescope_field',{w:1,h:1,size:[40,46],light:{x:8,y:-8,r:22,c:'#ffd080',a:.6},paint(p){p.limb([[20,22],[10,42]],1.4,1.2,WOOD);p.limb([[20,22],[30,42]],1.4,1.2,WOOD);p.limb([[20,22],[20,43]],1.4,1.2,DARKWOOD);p.ball(20,22,3,3,BRASS);
    p.limb([[9,27],[20,20]],2.4,3,BRASS);p.limb([[18,21],[31,11]],3.6,4.4,NAVY);p.limb([[29,13],[33,9]],5,5.2,BRASS);p.ell(35,7.6,3,4.2,'#a0e0f8');p.ell(34.4,6.4,1.4,1.8,'#ffffff');p.limb([[7,28.4],[9,27]],1.6,1.6,IRON);
    p.rect(25,36,10,7,PAPER_R[3]);p.rect(26,38,3,1,'#5878c0');p.set(31,40,'#e05050');p.set(33,38,'#5878c0');p.rect(4,38,5,6,'#58a0a8');p.rect(4,38,1,6,'#a0e0e0');p.rect(5,36,3,2,IRON[3]);done(p,20,43,15,2.4);}});

// ══ THE COURIER SHIP ══════════════════════════════════════════
// Crew colours are navy and gold, the hull is cream-white, the glass is mint.
/** The round hull, computed pixel by pixel so it can lie at any angle.
 *  h:{cx,cy,rx,ry,rot,bulge,band:[from,to]} — "latitude" is pixels below the equator, bent by bulge. */
function hull(p,h,o={}){
  const cs=Math.cos(h.rot||0),sn=Math.sin(h.rot||0),R=Math.max(h.rx,h.ry)+2,B=h.bulge||12,r=o.r||HULL;
  for(let y=Math.floor(h.cy-R);y<=h.cy+R;y++)for(let x=Math.floor(h.cx-R);x<=h.cx+R;x++){
    const ux=x-h.cx,uy=y-h.cy,lx=ux*cs+uy*sn,ly=-ux*sn+uy*cs,ex=lx/(h.rx+.3),ey=ly/(h.ry+.3),q=ex*ex+ey*ey;if(q>1)continue;
    const nz=Math.sqrt(1-q),nx=ex*cs-ey*sn,ny=ex*sn+ey*cs;let v=clamp(((nx*-.45+ny*-.72+nz*.53)*.5+.5-.16)/.8,0,.999);
    const lat=ly-B*Math.sqrt(Math.max(0,1-ex*ex)),mer=X2=>X2/Math.sqrt(Math.max(.05,1-ey*ey)),m0=mer(ex),m1=mer((lx+1)/(h.rx+.3));
    let i=v<.2?0:v<.42?1:v<.66?2:v<.9?3:4,c=r[i];
    const[a,b]=h.band;
    if(lat>=a&&lat<b){const n=o.band||NAVY;c=n[clamp(i,1,3)];if(lat<a+2)c=GOLD[clamp(i,1,4)];else if(lat>=b-2)c=GOLD[clamp(i-1,0,3)];}
    else{for(const L of h.lats||[])if(Math.floor(lat)===L)c=r[Math.max(0,i-1)];
      for(const M of h.mers||[])if((m0<M)!==(m1<M))c=r[Math.max(0,i-1)];
      if(lat>=b)c=mix(c,NAVY[2],.12);}
    p.set(x,y,c);}
}
/** Screen position of a spot on that hull: u = -1..1 across, lat = pixels below the equator. */
function hullAt(h,u,lat){const lx=u*h.rx,ly=lat+(h.bulge||12)*Math.sqrt(1-u*u),cs=Math.cos(h.rot||0),sn=Math.sin(h.rot||0);return[h.cx+lx*cs-ly*sn,h.cy+lx*sn+ly*cs];}
const LAMP_ON=['#a86010','#f0a030','#ffd870','#fff4c0','#ffffff'],LAMP_OFF=['#5c3418','#8c5424','#b87830','#d09848','#e8c080'];
/** One of the ship's stubby legs: thigh, brass knee, shin with a navy sock, round foot. */
function shipLeg(p,x0,y0,x1,y1,far){const r=far?HULL.map(c=>mix(c,'#3a3c70',.4)):HULL,s=far?.8:1,mx=lerp(x0,x1,.42)+(x1>x0?3:-3),my=lerp(y0,y1,.4);
  p.limb([[x0,y0],[mx,my]],7*s,5.4*s,r);p.limb([[mx,my],[x1,y1-5]],4*s,3.4*s,r);p.limb([[lerp(mx,x1,.45),lerp(my,y1-5,.45)],[x1,y1-4]],4.4*s,4*s,NAVY);
  p.ball(mx,my,5*s,5*s,far?GOLD.map(c=>mix(c,'#3a3c70',.4)):GOLD,{spec:!far});drum(p,x1,y1-4,y1,12*s,3.6*s,r);}
/** Parcel: brown paper, tape, stamp, scribbled address. x,y = top-left of the lid. */
function parcel(p,x,y,w,d,h,o={}){const r=ramp(o.c||'#c8935a'),t=o.tape||'#f0dcb0',tr=ramp(t);box(p,x,y,w,d,h,r);
  if(o.string){p.rect(x+(w>>1)-1,y,2,d+h-1,o.string);p.rect(x,y+(d>>1),w,1,o.string);p.rect(x,y+d+(h>>1),w,1,mix(o.string,'#201838',.25));if(o.bow!==false){p.ell(x+(w>>1)-3,y+(d>>1)-1,2,1.4,o.string);p.ell(x+(w>>1)+2,y+(d>>1)-1,2,1.4,o.string);}}
  else{const q=x+(w>>1)-2;p.rect(q,y,4,d,tr[3]);p.rect(q,y+d,4,Math.min(5,h>>1),tr[2]);p.rect(q+3,y+d,1,Math.min(5,h>>1),tr[1]);}
  if(w>=14&&h>=9&&o.label!==false){p.rect(x+2,y+d+h-7,7,5,'#fbf4e0');p.rect(x+3,y+d+h-6,4,1,'#8c7c84');p.rect(x+3,y+d+h-4,5,1,'#8c7c84');p.rect(x+w-6,y+d+2,4,4,o.stamp||'#e05850');p.set(x+w-5,y+d+3,'#fff4e0');}
  if(o.up){const ux=x+w-7,uy=y+d+h-7;p.set(ux+1,uy,'#a03030');p.rect(ux,uy+1,3,1,'#a03030');p.rect(ux+1,uy+2,1,3,'#a03030');}}

// The whole ship, standing on its legs. o.patched (or o.repaired): a patch of tin roof and a sticking plaster.
// The gangway comes down on the door tile (doorX 4). Lights: gangway, engine, windows.
const SHIP={cx:92,cy:88,rx:80,ry:44,bulge:12,band:[-5,9],lats:[-24,22],mers:[-.86,-.5,.5,.86]};
thing('ship_exterior',{w:9,h:6,size:[184,180],doorX:4,frames:8,fps:6,oy:3,
  light:[{x:72,y:-20,r:46,c:'#ffd890',a:.9},{x:72,y:-60,r:80,c:'#50b8a8',a:.5},{x:72,y:-124,r:60,c:'#60c8b8',a:.6}],
  paint(p,o){const S=SHIP,cx=S.cx;
    // far legs, engine glow, then the belly
    shipLeg(p,64,116,56,156,1);shipLeg(p,120,116,128,156,1);
    drum(p,cx,126,137,30,7,HULL.map(c=>mix(c,NAVY[2],.35)));p.ell(cx,141,24,5,NAVY[1]);p.ell(cx,141,20,3.6,MINT[2]);p.ell(cx,141,14,2.2,MINT[4]);
    hull(p,S);
    // collar and glass dome with the bridge inside
    p.ell(cx,59,45,13,GOLD[1]);p.ell(cx,57,44,12,GOLD[3]);p.ell(cx,57,41,10,NAVY[1]);
    const dome=new Px(p.w,p.h);dome.ball(cx,50,38,38,['#2a7c90','#48b4b8','#78dcd2','#a4ece0','#d4fbf2'],{});dome.clip();
    // behind the glass: four chair backs (one is empty and dusty), a console, a pot plant
    for(const[x,c]of[[66,'#2c4c88'],[81,'#2c4c88'],[96,'#2c4c88'],[111,'#8aa4ac']]){dome.ell(x,51,5,8,c);dome.ell(x-.6,49.4,3.6,6,mix(c,'#a4ece0',.3));dome.ell(x,45,2.6,2,mix(c,'#a4ece0',.55));}
    dome.line(122,44,122,56,'#1c7c58');dome.ell(119,42,3.4,3,'#38b070');dome.ell(124,39,3.4,3,'#50c880');dome.set(118,41,'#a0f0a0');
    dome.rect(50,56,90,20,'#24508c');dome.rect(50,56,90,1,'#78dcd2');for(let i=0;i<12;i++)dome.rect(58+i*6,58,3,2,['#f8d048','#ff8878','#fff','#80f0c0'][i%4]);
    // shine on the glass
    dome.poly([[70,24],[82,17],[74,36],[64,46],[60,42]],'#ffffffb8');dome.line(86,16,78,32,'#ffffffb0',2);dome.rect(120,30,3,5,'#ffffff80');dome.unclip();
    dome.ring(cx,50,38,38,'#3498a8',1);
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const v=dome.d[y*p.w+x],u=(x-cx)/41;if(v>>>24&&Math.abs(u)<1&&y<57+Math.sqrt(1-u*u)*7)p.d[y*p.w+x]=v;}
    for(let i=-4;i<=4;i++){const u=i*.27;p.set(cx+Math.sin(u)*42.5,57+Math.cos(u)*11,GOLD[0]);}
    // antenna with a parcel flag, and a mailbox flag, up because there is post
    p.limb([[92,12],[92,5]],1,1,GOLD);p.ell(92,12,6,2.4,GOLD[1]);p.ell(92,11.2,5,1.7,GOLD[3]);
    // roof rack, with things that still need delivering
    parcel(p,20,46,18,5,15,{c:'#c8935a'});parcel(p,37,42,13,4,11,{c:'#e8bc80',string:'#d84c48'});parcel(p,25,36,12,4,7,{c:'#90a8d8',tape:'#f8f0d8'});
    p.limb([[17,68],[52,57]],1.4,1.4,GOLD);p.limb([[19,75],[19,58]],1.2,1.2,GOLD);p.limb([[50,64],[50,50]],1.2,1.2,GOLD);p.limb([[19,60],[50,50]],.9,.9,GOLD);
    // windows round the upper deck
    for(const u of[-.78,-.55,.55,.78]){const[x,y]=hullAt(S,u,-17);port(p,x,y,6.4,GOLD,['#a85810','#f0a838','#ffd878','#fff','#fffbe0'],Math.abs(u)>.7?6:6.4);}
    // crew badge on the band
    const[bx,by]=hullAt(S,0,1);p.ell(bx,by,20,11,GOLD[1]);p.ell(bx,by-.6,19.4,10.4,GOLD[3]);p.ell(bx,by,18,9.4,NAVY[2]);p.ell(bx-1,by-2,15,6,NAVY[3]);badge(p,bx,by,13,'#fffcf0','#2c3f80','#ffffff');
    p.rect(148,44,2,24,IRON[1]);p.rect(148,44,1,24,IRON[3]);p.rect(150,44,12,8,'#d84038');p.rect(150,44,12,2,'#f88070');p.rect(160,46,2,6,'#a02430');
    // near legs
    shipLeg(p,34,112,20,170);shipLeg(p,150,112,164,170);
    // hatch in the belly and the gangway
    p.poly([[76,136],[76,116],[81,110],[103,110],[108,116],[108,136]],NAVY[1]);p.poly([[78,136],[78,117],[82,112],[102,112],[106,117],[106,136]],GOLD[2]);
    p.poly([[80,136],[80,118],[84,114],[100,114],[104,118],[104,136]],'#ffe8a0');p.poly([[84,136],[84,120],[87,117],[97,117],[100,120],[100,136]],'#fffbe0');
    p.gpoly([[80,135],[104,135],[112,174],[72,174]],HULL,{from:[80,130],to:[100,182]});p.poly([[84,136],[100,136],[105,173],[79,173]],mix(HULL[2],'#ffe090',.45));
    for(let i=0;i<8;i++){const y=138+i*4.6,k=(y-135)/40;p.line(lerp(84,79,k),y,lerp(100,105,k),y,HULL[1]);p.line(lerp(84,79,k),y+1,lerp(100,105,k),y+1,'#fff8dc');}
    p.line(80,135,72,174,NAVY[2],2);p.line(104,135,112,174,NAVY[2],2);p.line(80,135,72,174,GOLD[3]);p.line(105,135,113,174,GOLD[1]);
    if(o.patched||o.repaired){// Mosswick's contribution
      tin(p,[[122,90],[146,85],[149,106],[126,111]]);p.clip();
      p.line(132,82,144,75,'#f0c8a0',5);p.line(132,81,144,74,'#f8e0c0',2);p.rect(136,76,4,4,'#e0a880');p.unclip();
      tin(p,[[46,103],[60,106],[58,118],[47,115]],'#7898a8');}
    done(p,92,170,84,9);},
  live(p,o,f){const S=SHIP;
    for(let i=0;i<13;i++){const u=-.9+i*.15;if(Math.abs(u)<.16)continue;const[x,y]=hullAt(S,u,15),on=(i+f)%4===0||(i+f)%4===1&&f%2,r=on?LAMP_ON:LAMP_OFF;p.ell(x,y,2,2,r[1]);p.rect(x-1,y-1,2,2,r[on?4:3]);}
    p.ball(92,4,2.6,2.6,f%4<2?['#a01830','#e03848','#ff7080','#ffc0c0','#fff']:['#501828','#802838','#a84050','#c87078','#e0a0a0']);
    if(f%4>1){p.clip();for(const x of[70,71,72,111,112,113])p.rect(x,140,1,3,MINT[4]);p.unclip();}},
});

// ── inside the ship ──────────────────────────────────────────
/** CRT-ish screen: navy bezel, dark glass, a glint. Returns nothing; draw the picture on top. */
function screen(p,x,y,w,h,c='#103848',bezel=HULL){plate(p,x-2,y-2,w+4,h+4,bezel);p.rect(x-1,y-1,w+2,h+2,NAVY[0]);p.rect(x,y,w,h,c);p.rect(x,y,w,1,mix(c,'#ffffff',.16));}
const BTN=['#ff7060','#f8d048','#58e0b8','#70b8ff','#fff8e8'];
/** Row of little lamps; which ones are lit depends on frame f. */
function blink(p,x,y,n,gap,f,seed=1){for(let i=0;i<n;i++){const c=BTN[Math.floor(hash2(i,seed,2)*5)],on=hash2(i,seed+f,8)>.4;p.rect(x+i*gap,y,2,2,on?c:mix(c,NAVY[0],.62));if(on)p.set(x+i*gap,y,'#fff');}}
/** Control desk: sloped top with buttons over a hull-white front with a navy skirt. */
function desk(p,x,y,w,slope,h){
  for(let j=0;j<slope;j++){const e=Math.round((slope-j)*.28);p.rect(x+e,y+j,w-e*2,1,j===0?NAVY[4]:j<2?NAVY[3]:NAVY[2]);}
  p.rect(x,y+slope,w,2,HULL[4]);p.rect(x,y+slope+2,w,h-2,HULL[3]);p.rect(x+w-3,y+slope+2,3,h-2,HULL[2]);p.rect(x,y+slope+h-5,w,2,GOLD[2]);p.rect(x,y+slope+h-3,w,3,NAVY[2]);
  for(let i=16;i<w-6;i+=16){p.rect(x+i,y+slope+3,1,h-8,HULL[1]);p.rect(x+i+1,y+slope+3,1,h-8,HULL[4]);}}

// Standard console: one screen, one wobbling line, lots of buttons nobody is allowed to press.
thing('console',{w:3,h:1,size:[52,40],frames:4,fps:4,light:{x:24,y:-24,r:34,c:'#58d8c0',a:.7},
  paint(p){desk(p,2,17,48,9,13);screen(p,15,4,22,13,'#0c3c48');p.rect(23,17,6,2,HULL[1]);
    p.rect(5,8,6,10,HULL[2]);p.rect(5,8,6,1,HULL[4]);p.rect(6,10,4,3,NAVY[1]);p.rect(6,14,1,2,BTN[0]);p.rect(8,14,1,2,BTN[2]);
    p.limb([[42,19],[42,11]],1.2,1,IRON);p.ball(42,9,2.6,2.6,'#e04840',{spec:true});
    p.rect(20,20,12,4,NAVY[1]);for(let i=0;i<5;i++)p.rect(21+i*2,21,1,1,HULL[2]);for(let i=0;i<5;i++)p.rect(21+i*2,23,1,1,HULL[2]);
    done(p,26,38,25,2);},
  live(p,o,f){for(let i=0;i<22;i++){const y=10+Math.round(Math.sin((i+f*5.5)*.57)*(2+3*Math.sin(i*.15)));p.set(15+i,y,MINT[3]);p.set(15+i,y+1,MINT[1]);}p.rect(16,5,4,1,MINT[2]);
    blink(p,7,20,3,4,f,3);blink(p,7,23,3,4,f,9);blink(p,34,20,2,4,f,5);blink(p,35,23,4,3,f,6);}});

// The bridge: star map in the middle, Earth on the left, "LATE" on the right.
thing('console_big',{w:5,h:2,size:[92,74],frames:8,fps:5,light:[{x:40,y:-40,r:60,c:'#50c8d8',a:.8},{x:12,y:-32,r:26,c:'#58d8c0',a:.5},{x:68,y:-32,r:26,c:'#f0a060',a:.5}],
  paint(p){
    // bulkhead behind the screens
    p.poly([[3,52],[3,24],[20,10],[24,4],[68,4],[72,10],[90,24],[90,52]],HULL[2]);p.poly([[5,52],[5,25],[21,12],[25,6],[67,6],[71,12],[88,25],[88,52]],HULL[3]);
    p.rect(26,2,40,3,GOLD[2]);p.rect(26,2,40,1,GOLD[4]);
    screen(p,27,9,38,26,'#0c1440',NAVY);screen(p,8,26,15,14,'#0c3c48');screen(p,68,26,18,14,'#3c1c28');
    // small Earth with a ring round the wrong address
    p.ball(15,33,4.6,4.6,'#3888d8');p.clip();p.unclip();p.sprite(12,30,['.gg..','ggg.g','.g.gg','...g.'],{g:'#60c860'});
    txt(p,'LATE',77.5,28,'#ff8068');
    desk(p,1,45,90,11,16);
    // the captain's wheel, taken from a much older kind of ship
    p.ring(46,52,9.4,8.4,WOOD[1],2);p.ring(46,51.4,9.2,8.2,WOOD[3],1);for(let i=0;i<8;i++){const a=i*TAU/8;p.line(46,52,46+Math.sin(a)*12,52+Math.cos(a)*10.6,WOOD[i<4?2:3]);p.set(46+Math.sin(a)*12.4,52+Math.cos(a)*11,WOOD[4]);}p.ball(46,52,2.6,2.4,GOLD);
    // mug, and a note that says no
    p.rect(77,49,5,5,'#f8f4e8');p.rect(77,49,5,1,'#7c4a2c');p.rect(82,50,1,3,'#d8d0c8');p.rect(61,48,9,7,'#f8e070');p.rect(62,50,6,1,'#8c6c30');p.rect(62,52,5,1,'#8c6c30');
    done(p,46,71,44,3);},
  live(p,o,f){// star map: a dotted route, very long, ending slightly to the left of the right place
    for(let i=0;i<20;i++)p.set(28+Math.floor(hash2(i,4)*36),10+Math.floor(hash2(4,i)*24),hash2(i,f>>1,7)>.3?'#a8c0ff':'#4058a8');
    p.ell(34,28,3,3,'#c878d8');p.set(33,27,'#f0c0f8');p.ell(56,16,2.4,2.4,'#58a8f0');p.set(55,15,'#c8f0ff');p.ell(61,21,1.6,1.6,'#58c878');
    for(let i=0;i<11;i++){const u=i/10,x=36+u*18,y=27-u*9-Math.sin(u*Math.PI)*5;if((i+f)%4)p.set(x,y,'#ffd860');}
    p.ring(56,16,4+(f%4)*.5,4+(f%4)*.5,f%4<3?'#ff7868':'#a04858',1);
    p.ring(15,33,6.2,6.2,f%4<2?'#ff7868':'#1c5058',1);
    if(f%4<3)txt(p,'419M',77.5,34,'#ffd0b0');
    blink(p,6,49,7,4,f,11);blink(p,6,52,6,4,f,12);blink(p,58+14,57-1,0,4,f,1);blink(p,84,49,1,4,f,3);blink(p,84,52,1,4,f,4);}});

// Crew chair. o.label: 'CMD' 'NAV' 'ENG' 'DOC' · o.dusty: nobody has sat here for ten years.
thing('chair_crew',{w:1,h:1,size:[26,42],zoff:4,paint(p,o){p.at(0,2);
  const d=o.dusty,F=d?ramp('#8c94ac'):NAVY,g=d?ramp('#a89c80'):GOLD,H=d?HULL.map(c=>mix(c,'#8c8478',.35)):HULL;
  drum(p,13,34,36,8,2.6,H);p.rect(11,28,5,7,H[1]);p.rect(12,28,1,7,H[3]);
  // shell, padding, seat, arms
  p.poly([[4,28],[4,12],[7,6],[19,6],[22,12],[22,28]],H[1]);p.poly([[4,28],[4,12],[7,6],[18,6],[20,12],[20,28]],H[3]);
  p.poly([[7,26],[7,13],[9,9],[17,9],[19,13],[19,26]],F[1]);p.poly([[7,25],[7,13],[9,9],[16,9],[18,13],[18,25]],F[2]);p.rect(9,11,2,11,F[3]);p.rect(8,17,10,1,F[1]);
  p.ell(13,27,10,3.6,F[1]);p.ell(13,26,9.4,3,F[3]);p.rect(2,20,4,8,H[2]);p.rect(2,20,4,2,g[3]);p.rect(20,20,4,8,H[1]);p.rect(20,20,4,2,g[2]);
  if(o.label){const w=txtW(o.label)+4;plate(p,13-(w>>1),0,w,7,g);txt(p,o.label,13,1,d?'#5c5040':NAVY[1]);}
  p.at();p.outline();p.at(0,2);
  if(d){p.clip();for(const[x,y,w]of[[5,12,3],[8,24,9],[2,20,4],[20,20,4],[10,9,5]])p.rect(x,y,w,1,'#e8e4dc');p.unclip();
    // cobweb in the corner, and the spider who has the lease
    p.line(19,8,24,2,'#e8ecf8');p.line(21,12,25,8,'#e8ecf8');p.curve(20,6,24,6,24,9,'#e8ecf8');p.curve(20,9,22,9,23,11,'#e8ecf8');p.rect(4,30,1,3,'#e8ecf8');p.rect(3,33,3,2,'#443848');}
  p.at();shade(p,13,39,10,2.2);}});

// Round wall window with stars drifting by. o.view:'earth' shows home.
thing('porthole',{w:2,h:2,size:[34,34],frames:16,fps:5,light:o=>0,paint(p,o){
    p.ell(17,17,16,16,HULL[1]);p.ell(16.6,16.4,15.4,15.4,HULL[3]);p.ell(17,17,13.6,13.6,GOLD[1]);p.ell(16.6,16.6,13,13,GOLD[3]);p.ell(17,17,11.6,11.6,NAVY[0]);
    for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;p.set(17+Math.sin(a)*14.6,17+Math.cos(a)*14.6,HULL[0]);}p.outline();},
  live(p,o,f){const q=new Px(34,34);q.ell(17,17,11,11,'#0c1038');q.clip();
    if(o.view==='earth'){q.ell(17,20,10,10,'#285cb0');q.ball(17,20,9,9,['#1c4890','#2c70c8','#48a0e8','#80c8f4','#c0ecff']);const s=f*2;q.clipTo=q.clipTo.map((v,i)=>{const x=i%34,y=(i/34)|0;return v&&(x-17)**2+(y-20)**2<84?1:0;});
      for(let k=-1;k<2;k++){const x=k*32+s;q.ell(6+x,17,4,3,'#58b850');q.ell(8+x,21,2.4,3.4,'#58b850');q.ell(5+x,16,2,1,'#98d868');q.ell(18+x,24,3,2,'#58b850');q.ell(20+x,15,3,2,'#58b850');q.rect(1+x,13,9,1,'#fff');q.rect(12+x,20,8,1,'#f0faff');q.rect(14+x,21,8,1,'#fff');q.rect(22+x,26,6,1,'#fff');}
      q.unclip();for(const[x,y]of[[9,10],[25,9],[14,7]])if(q.get(x,y)===c32('#0c1038'))q.set(x,y,'#fff');}
    else{q.ell(24,12,6,4,'#1c2468');q.ell(12,23,7,3,'#241c60');for(let i=0;i<16;i++){const v=1+i%3,x=5+((hash2(i,1)*24+24*8-f*v*24/16*(v===1?1:v===2?1:1))%24),y=6+hash2(1,i)*22;q.set(x,y,v===3?'#ffffff':v===2?'#b0c8ff':'#6078c0');if(v===3)q.set(x+1,y,'#8098e0');}}
    q.unclip();p.clip();p.stamp(q,0,0);p.line(10,16,16,9,'#ffffff60',2);p.line(12,18,19,10,'#ffffff30');p.unclip();}});
OBJ.porthole.light={x:16,y:-16,r:26,c:'#6890e0',a:.55};

// A dentist's chair crossed with a hairdryer. Reads minds, mostly wrongly.
thing('brainwave_chair',{w:2,h:2,size:[44,60],frames:6,fps:6,zoff:20,light:{x:16,y:-40,r:36,c:'#c088ff',a:.7},paint(p){
    drum(p,18,53,56,13,3.4,HULL);p.limb([[18,54],[18,44]],3,3,HULL);
    // reclined padding, footrest towards us
    p.gpoly([[9,20],[27,20],[29,44],[7,44]],HULL,{from:[6,16],to:[32,48]});p.poly([[11,22],[25,22],[27,43],[9,43]],'#4c9890');p.poly([[11,22],[21,22],[22,43],[9,43]],'#68c0b0');for(const y of[28,34,40])p.line(10,y,26,y,'#3c8078');
    p.poly([[8,43],[28,43],[30,50],[6,50]],'#68c0b0');p.rect(6,50,25,3,'#3c8078');p.rect(4,34,4,3,HULL[4]);p.rect(28,34,4,3,HULL[2]);p.rect(4,37,3,8,HULL[2]);p.rect(29,37,3,8,HULL[1]);
    // the arm and the helmet
    p.limb([[36,54],[37,30],[34,12],[27,8]],2,1.6,IRON);p.ball(18,13,11,10,HULL,{});p.rect(7,16,23,4,GOLD[2]);p.rect(7,16,23,1,GOLD[4]);p.ell(18,20,9,2.4,NAVY[0]);p.ell(18,20,7,1.4,'#c088ff');
    p.limb([[18,4],[18,1]],1,1,BRASS);
    // readout on the arm
    screen(p,33,24,9,9,'#2c1048');done(p,20,56,18,3);},
  live(p,o,f){for(let i=0;i<9;i++)p.set(33+i,28+Math.round(Math.sin((i*1.4+f*1.05))*((i+f)%3)),'#e8a8ff');
    const c=['#ff70c8','#c088ff','#70c8ff'];for(let i=0;i<4;i++){const on=(i+f)%3;p.ball(9+i*6,11-(i===1||i===2?3:0),1.8,1.8,on===0?'#ffffff':c[on]);}
    if(f%2){p.line(18,1,14,3,'#fff0a0');p.line(18,1,22,2,'#fff0a0');}p.set(18,0,'#fff');}});

// Two metres of Erlenmeyer flask. o.c: colour of whatever that is.
thing('flask_giant',{w:2,h:3,size:[46,82],frames:8,fps:6,light:{x:16,y:-26,r:54,c:'#58f0a0',a:.95},paint(p,o){const r=ramp(o.c||'#48e088');
    const body=[[18,14],[28,14],[28,36],[43,68],[41,75],[5,75],[3,68],[18,36]];
    drum(p,23,76,79,20,2.6,IRON);p.poly(body,'#b8e8e8');p.poly([[19,14],[27,14],[27,36],[42,68],[40,74],[6,74],[4,68],[19,36]],'#88c8d0');
    p.gpoly([[13,48],[33,48],[42,68],[40,74],[6,74],[4,68]],[r[1],r[2],r[2],r[3]],{from:[6,44],to:[40,80]});p.ell(23,48,10,2.6,r[4]);p.ell(23,48.4,8.4,1.8,r[3]);
    // neck, lip, measuring marks, long glint
    p.ell(23,13,7,2.6,'#e8ffff');p.ell(23,13,5,1.4,'#4c88a0');p.rect(20,16,2,18,'#e8ffff');p.line(19,40,9,62,'#ffffff',2);p.set(8,65,'#fff');p.set(8,66,'#fff');
    for(let i=0;i<4;i++)p.rect(29+i*2.4,54+i*5,4,1,'#fff');p.outline('auto',{k:.42});shade(p,23,78,21,3);},
  live(p,o,f){const r=ramp(o.c||'#48e088');p.clip();for(let i=0;i<8;i++){const u=((i*3+f)%8)/8,x=9+((i*37)%28),y=73-u*24,w=(y-48)/26*17+7;if(Math.abs(x-23)<w){const s=i%3===0?2:1;p.ell(x+Math.sin(u*6+i)*1,y,s,s,r[4]);if(s>1){p.ell(x+Math.sin(u*6+i),y,.6,.6,r[2]);p.set(x-1,y-1,'#fff');}}}p.unclip();
    // steam rising out of the neck
    for(let i=0;i<2;i++){const u=((f+i*4)%8)/8;p.behind=true;p.ell(23+Math.sin(u*6+i)*2,10-u*9,2+u*1.6,1.6+u*1.2,r[4]+(u<.5?'c0':'70'));p.behind=false;}}});

// DO NOT TOUCH THE BLUE THING. It hovers, it shimmers, it would very much like to be touched.
thing('blue_thing',{w:1,h:1,size:[34,56],frames:8,fps:7,light:[{x:8,y:-30,r:52,c:'#4090ff',a:1},{x:8,y:-30,r:18,c:'#c0e8ff',a:.9}],paint(p){
    drum(p,17,49,53,10,3,HULL);p.rect(12,38,11,11,HULL[2]);p.rect(12,38,2,11,HULL[4]);p.rect(21,38,2,11,HULL[1]);drum(p,17,35,38,10,3.2,GOLD);p.ell(17,34.6,8,2,NAVY[1]);p.ell(17,34.6,6,1.3,'#58a8ff');
    p.outline();
    // the sign, screwed on by somebody who means it
    plate(p,4,40,27,13,['#8c2424','#d8d0c0','#fff8e8','#ffffff','#ffffff']);p.rect(4,40,27,1,'#d83828');p.rect(4,52,27,1,'#d83828');p.rect(4,40,1,13,'#d83828');p.rect(30,40,1,13,'#a02020');txt(p,'DO NOT',17.5,41.6,'#d02820');txt(p,'TOUCH',17.5,47,'#d02820');
    p.outline();shade(p,17,53,12,2.6);},
  live(p,o,f){const b=Math.round(Math.sin(f/8*TAU)*1.4),cy=19+b,G=['#1838b0','#2868f0','#48a8ff','#a0e0ff','#ffffff'];
    p.behind=true;p.ring(17,20,14,19,'#d8f4ff',1);p.behind=false;halo(p,17,20,13.4,18.4,'#4898ff',[['80',.6],['58',.82],['34',1]]);
    // a many-sided something, turning
    const a=f/8*TAU/2,t=[17,cy-10],bt=[17,cy+10],q=[0,1,2,3].map(i=>[17+Math.sin(a+i*TAU/4)*7.4,cy+Math.cos(a+i*TAU/4)*2.2]).map((v,i)=>[...v,Math.cos(a+i*TAU/4)]);
    for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4];if(A[2]+B[2]<-.2)continue;const m=(A[0]+B[0])/2-17,k=m<-2?3:m<2.4?2:1;p.poly([t,[A[0],A[1]],[B[0],B[1]]],G[Math.min(4,k+1)]);p.poly([bt,[A[0],A[1]],[B[0],B[1]]],G[k]);p.line(t[0],t[1],A[0],A[1],G[4]);p.line(A[0],A[1],B[0],B[1],G[3]);}
    p.ell(17,cy,2,2.6,'#ffffff');p.set(17,cy-11,G[3]);p.set(17,cy+11,G[2]);
    // shine on the glass bell
    p.line(7,10,5,20,'#ffffff');p.line(8,9,7,13,'#ffffff');p.line(28,24,26,30,'#ffffffa0');p.rect(16,0,3,2,GOLD[3]);p.rect(16,1,3,1,GOLD[1]);
    const s=[[8,28,0],[25,12,2],[24,29,4],[10,14,6]];for(const[x,y,k]of s)if((f-k+8)%8<2)twinkle(p,x,y,(f-k+8)%8?1:2,'#e0f8ff');}});

// Teleporter pad. Rings chase inwards.
thing('teleporter',{w:3,h:3,size:[48,48],flat:true,solid:false,frames:6,fps:7,light:{x:24,y:-24,r:54,c:'#50e8d0',a:.9},paint(p){
    p.ell(24,24,23.4,23.4,HULL[0]);p.ell(24,23.4,22.6,22.6,HULL[2]);p.ell(24,23,21.6,21.6,HULL[3]);p.ell(24,24,19,19,NAVY[1]);p.ell(24,24,17.4,17.4,NAVY[0]);
    for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;p.ell(24+Math.sin(a)*21,24+Math.cos(a)*21,1,1,GOLD[2]);}for(let i=0;i<4;i++){const a=i*TAU/4;p.rect(22+Math.round(Math.sin(a)*21),22+Math.round(Math.cos(a)*21),4,4,GOLD[2]);p.rect(22+Math.round(Math.sin(a)*21),22+Math.round(Math.cos(a)*21),4,1,GOLD[4]);}},
  live(p,o,f){const T=['#14687c','#28b0a8','#60f0d8','#d0fff4'];p.ell(24,24,17,17,'#0c2450');for(let i=0;i<3;i++){const u=1-((f/6+i)/3),R=2+u*14;p.ring(24,24,R,R,T[Math.min(3,Math.floor((1-u)*4))],R>9?2:1);}
    p.ell(24,24,2.6,2.6,'#ffffff');p.ring(24,24,4,4,T[2],1);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8,R=15-(f%3)*2;const x=24+Math.sin(a)*R,y=24+Math.cos(a)*R;p.rect(x-1,y-1,2,2,'#ffe890');}}});

// Parcels. Six kinds; o.v picks one, o.size 's' | 'm' | 'l', o.c colours the paper.
const PARCELS=[{c:'#c8935a'},{c:'#e0b880',string:'#d84c48'},{c:'#88a8dc',tape:'#fff4d8',stamp:'#f8d048'},{c:'#b87848',up:true,tape:'#f8e8c0'},{c:'#e8a0a8',string:'#ffffff'},{c:'#90c098',string:'#8c5030',bow:false}];
thing('parcel',{w:1,h:1,variants:6,size:[24,30],paint(p,o,s){const q=Object.assign({},PARCELS[s%6],o.c?{c:o.c}:{}),z=o.size||['m','s','l','m','s','l'][s%6];
    const[w,d,h]=z==='s'?[13,5,8]:z==='l'?[21,7,16]:[17,6,11],x=12-(w>>1),y=28-d-h;parcel(p,x,y,w,d,h,q);if(s%6===3&&z!=='s'){p.rect(x+1,y+d+1,5,3,'#d83828');}done(p,12,27,w*.56,2.4);}});
// A leaning tower of them. Something in the bottom one is breathing.
thing('parcel_stack',{w:2,h:2,variants:3,size:[44,64],frames:4,fps:2,paint(p,o,s){const P=(i,x,y,w,d,h)=>parcel(p,x,y,w,d,h,PARCELS[(i+s*2)%6]);
    P(0,3,34,24,8,19);P(3,26,42,15,6,13);P(5,18,27,18,6,11);if(s!==1)P(1,5,20,15,5,10);else P(4,22,17,13,5,8);if(s===0)P(2,20,14,13,5,9);if(s===2){P(4,9,9,10,4,8);}
    if(s===1){p.rect(4,30,20,5,'#d8c088');p.rect(4,30,20,1,'#f0e0b0');p.rect(4,34,20,1,'#a08050');p.ell(24,32.5,1.6,2.4,'#8c6840');}
    done(p,22,59,20,3.4);},
  live(p,o,f,s){if(s)return;p.rect(6,47,9,4,'#3c2430');if(f!==3){p.rect(8,48,2,2,'#fff8d0');p.rect(12,48,2,2,'#fff8d0');p.set(f===1?8:9,49,'#201020');p.set(f===1?12:13,49,'#201020');}else{p.rect(8,49,2,1,'#c8a080');p.rect(12,49,2,1,'#c8a080');}}});

// Form 1-A, in hologram. Scrolls for ever.
thing('clipboard_holo',{w:1,h:1,size:[26,42],frames:8,fps:5,light:{x:8,y:-24,r:32,c:'#50d8f0',a:.85},paint(p){drum(p,13,35,38,8,2.6,HULL);p.ell(13,34.6,5.4,1.5,NAVY[1]);p.ell(13,34.6,4,1,'#a0f8ff');done(p,13,38,9,2.2);},
  live(p,o,f){const b=f%4<2?0:1,y=3+b;p.behind=true;p.poly([[10,34],[16,34],[23,y+24],[3,y+24]],'#60e0f03c');p.behind=false;
    p.rect(3,y,20,24,'#2890b8d0');p.rect(4,y+1,18,22,'#103c68e0');p.rect(9,y-2,8,4,'#a0f8ff');p.rect(11,y-1,4,2,'#2890b8');
    for(let i=0;i<5;i++){const j=(i*4+20-(f>>1)*2)%20;if(j>17)continue;p.rect(6,y+4+j,2,2,i%2?'#ffb060':'#a0f8ff');p.rect(10,y+4+j,5+((i*5)%7),1,'#70d8f0');if(i%2)p.rect(10,y+6+j-0,3+((i*3)%5),1,'#4098c0');}
    p.rect(3,y+((f*3)%24),20,1,'#e0ffffa0');}});

// Sliding door: the door tile is the left one, the lock panel is on the right. o.locked: red lamp.
thing('door_ship',{w:2,h:2,size:[38,46],doorX:0,frames:4,fps:3,light:{x:26,y:-22,r:18,c:'#58e0b8',a:.6},ox:0,paint(p,o){
    p.poly([[0,45],[0,6],[5,1],[33,1],[37,5],[37,45]],HULL[1]);p.poly([[1,45],[1,7],[6,2],[32,2],[35,6],[35,45]],HULL[3]);p.rect(1,43,35,2,HULL[1]);
    p.poly([[2,45],[2,11],[6,7],[18,7],[22,11],[22,45]],GOLD[2]);p.rect(4,12,17,33,NAVY[0]);p.poly([[4,45],[4,12],[7,9],[17,9],[20,12],[20,45]],NAVY[2]);
    p.rect(4,12,8,33,NAVY[3]);p.rect(12,9,1,36,NAVY[0]);p.rect(4,32,17,3,GOLD[1]);p.rect(4,32,17,1,GOLD[3]);port(p,12,20,5,GOLD,GLASS);p.rect(7,38,4,1,NAVY[1]);p.rect(14,38,4,1,NAVY[1]);
    // hazard step
    for(let i=0;i<20;i++)p.rect(3+i,43,1,2,(i>>2)&1?'#2c2c48':'#f0c040');
    plate(p,25,14,10,15,HULL);p.rect(27,16,6,4,NAVY[0]);for(let j=0;j<2;j++)for(let i=0;i<3;i++)p.rect(27+i*2,22+j*3,1,2,NAVY[2]);p.outline();},
  live(p,o,f){const c=o.locked?'#ff5848':'#58f0b8';p.rect(28,17,4,2,f%4<3?c:mix(c,NAVY[0],.6));p.rect(9,4,7,2,f%4<3?c:mix(c,NAVY[0],.5));p.rect(9,4,2,1,'#fff');}});

// The reactor. It hums. Everybody pretends it always hummed like that.
thing('reactor',{w:3,h:3,size:[60,104],frames:8,fps:8,light:[{x:24,y:-46,r:78,c:'#50e8c0',a:1},{x:24,y:-46,r:30,c:'#d0fff0',a:.7}],paint(p){
    drum(p,30,92,98,27,5.4,HULL);drum(p,30,84,91,22,5,NAVY);p.ell(30,84,19,4,GOLD[2]);p.ell(30,83.6,17,3.4,NAVY[0]);
    p.rect(14,24,33,60,'#0c5068');p.ell(30,84,16.4,3.6,'#0c5068');
    // cap with pipes
    drum(p,30,12,24,20,4.6,HULL);p.rect(10,17,41,3,GOLD[2]);p.rect(10,17,41,1,GOLD[4]);drum(p,30,6,11,11,3,NAVY);p.ell(30,5.6,8,2,NAVY[3]);
    p.limb([[8,22],[4,30],[4,92]],2.6,2.6,HULL);p.limb([[52,22],[56,30],[56,92]],2.6,2.6,HULL);for(const y of[40,62,80]){p.rect(1,y,7,3,GOLD[2]);p.rect(1,y,7,1,GOLD[4]);p.rect(53,y,7,3,GOLD[1]);p.rect(53,y,7,1,GOLD[3]);}
    plate(p,20,91,21,8,HULL);p.rect(22,93,9,4,'#f0c040');p.rect(26,93,1,2,'#40283c');p.set(26,96,'#40283c');done(p,30,99,29,4);},
  live(p,o,f){const T=['#0c6878','#18a090','#48e0b0','#b0ffe0','#ffffff'];
    p.rect(14,24,33,60,T[0]);p.rect(18,24,25,62,T[1]);
    // two braided ribbons of light and the bright core
    for(let y=25;y<86;y++){const a=y*.16-f/8*TAU,x1=30+Math.sin(a)*9,x2=30-Math.sin(a)*9,w=3+Math.cos(a)*1.4,w2=3-Math.cos(a)*1.4;p.rect(x1-w2,y,w2*2,1,Math.cos(a)<0?T[2]:T[2]);p.rect(x2-w,y,w*2,1,T[3]);}
    p.rect(29,24,3,62,T[4]);const c=54+Math.sin(f/8*TAU)*5;p.ell(30,c,6.4,7,T[3]);p.ell(30,c,4.4,5,T[4]);
    for(let i=0;i<6;i++){const y=84-((f/8+hash2(i,2))%1)*58;p.set(17+i*5,y,T[4]);}
    p.rect(14,24,1,60,'#d8fff8');p.rect(16,26,2,40,'#ffffffa0');p.rect(44,24,2,60,'#0c506880');p.rect(12,24,37,1,HULL[0]);
    const on=f%4<2;p.rect(36,93,3,3,on?'#ff6858':'#802c30');}});

// Things on the floor: 0 straight · 1 bend · 2 coil with a plug
thing('cable',{w:1,h:1,variants:3,flat:true,solid:false,size:[18,18],paint(p,o,s){const r=ramp(o.c||['#e07838','#38a0a8','#d04858'][s]);
    const L=[[[-1,10],[5,8],[11,11],[18,9]],[[-1,10],[7,10],[10,14],[9,19]],[[-1,8],[8,5],[14,9],[8,14],[3,10],[8,8]]][s];p.limb(L.map(([x,y])=>[x,y+1]),1.4,1.4,'#1c2040');p.limb(L,1.1,1.1,r);if(s===2){p.rect(8,7,4,4,NAVY[1]);p.rect(12,7,2,1,GOLD[3]);p.rect(12,9,2,1,GOLD[3]);}}});
// Conveyor belt tile. o.dir: 'right' (default) 'left' 'up' 'down'. Tiles join up. Passes under things: flat.
thing('conveyor',{w:1,h:1,flat:true,solid:false,size:[16,16],frames:4,fps:8,paint(p,o){},live(p,o,f){const d=o.dir||'right',v=d==='up'||d==='down',s=d==='right'||d==='down'?1:-1,B=['#26283c','#34384e','#444a64','#5c6480'];
    const at=(a,b,c)=>v?p.set(b,a,c):p.set(a,b,c);for(let a=0;a<16;a++)for(let b=0;b<16;b++){const q=((a-s*f*2)%8+8)%8,k=Math.abs(b-7.5);let c=B[1];
      if(b<2||b>13)c=b===0||b===15?B[0]:b===1?HULL[3]:HULL[1];else if(b===2)c=B[0];else if(q===0)c=B[0];else if(q===1)c=B[2];
      const ch=((a-s*f*2+s*Math.floor(k))%16+16)%16;if(k<4&&ch>=6&&ch<9)c=ch===7?'#f8d058':'#d89828';at(a,b,c);}
    if(!v&&f%4<2){p.set(4,1,HULL[4]);}}});
/** The painting tools above, for objects_hive_ant.js and objects_cosmos.js. */
window.WEIRD_KIT={TAU,mix,artKey,thing,shade,done,halo,dim,hex,twinkle,heap,lumps,drum,box,plate,drips,port,tin,smoke,tint,scorch,cloth,TINY,BOLD,txtW,txt,scrawl,badge,SHADOW,WOOD,DARKWOOD,IRON,BRASS,STONE,PAPER_R,CLOUD,HONEY,WAX,HULL,NAVY,GOLD,MINT,PASTEL,SAND,CLAY,ADOBE};
})();
