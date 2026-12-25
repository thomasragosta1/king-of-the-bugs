'use strict';
// ─────────────────────────────────────────────────────────────
// objects_weird.js — everything that isn't normal: the cloud country, the
// great Hive, the desert camp and its crashed ship, the ship itself, the ant
// city, the underworld, the Moon, the Universal Depot and the courtroom.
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
/** Puffs of smoke rising from (x,y): frame f of n. drift: sideways lean. */
function smoke(p,x,y,f,n,o={}){const r=o.r||['#5c5870','#8c889c','#b0acbc','#d0ccd8','#ecebf2'],k=o.k||3,H=o.h||34;for(let i=k-1;i>=0;i--){const u=((f/n+i)/k),yy=y-u*H,xx=x+Math.sin(u*5+i*0)*2.4+u*(o.drift||6),s=(o.s||2)+u*(o.g||5);if(u>.93)continue;const a=u<.55?'':u<.78?'b0':'60';if(a){p.behind=true;p.ell(xx,yy,s,s*.86,r[2]+a);p.behind=false;}else{p.ell(xx,yy,s,s*.86,r[1]);p.ell(xx-s*.2,yy-s*.22,s*.72,s*.6,r[3]);}}}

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
})();
