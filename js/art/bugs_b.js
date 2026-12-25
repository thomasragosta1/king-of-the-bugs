'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_b.js — bug sprites, second set: Lilyport, Mushroom Hollow,
// High High High and the Hive Meadow (raft spider … desert locust).
// Each species: draw() 64×64 facing left, mini() 16×16 facing left.
// The first block holds the anatomy helpers; every sprite below uses
// them differently on purpose, so a full team never looks samey.
// ─────────────────────────────────────────────────────────────
(()=>{
const TAU=Math.PI*2;

// ── geometry ──
/** Smooth curve (Catmull-Rom) through pts → dense polyline. closed=true for outlines. */
function spline(pts,closed=false,n=8){
  const L=pts.length,out=[],at=i=>closed?pts[(i+L)%L]:pts[clamp(i,0,L-1)];
  for(let i=0;i<(closed?L:L-1);i++){
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);out.push([f(0),f(1)]);}
  }
  if(!closed)out.push(pts[L-1]);
  return out;
}
/** Point at t (0..1) along a polyline, by index. */
const along=(q,t)=>{const f=clamp(t,0,1)*(q.length-1),i=Math.min(q.length-2,Math.floor(f)),u=f-i;return[lerp(q[i][0],q[i+1][0],u),lerp(q[i][1],q[i+1][1],u)];};
/** Move a list of points. */
const off=(pts,dx,dy)=>pts.map(q=>[q[0]+dx,q[1]+dy]);

// ── painting ──
/** Paint fn(q) on its own layer, then lay it over p with a dark seam wherever it overlaps earlier parts. */
function part(p,fn,k=.42){
  const q=new Px(p.w,p.h);fn(q);q.unclip();const body=q.d.slice();q.outline('auto',{k});
  for(let i=0;i<p.d.length;i++)if(body[i]>>>24)p.set(i%p.w,Math.floor(i/p.w),body[i]);else if(q.d[i]>>>24&&p.d[i]>>>24)p.d[i]=q.d[i];
}
/** Any smooth closed shape, shaded as if inflated. o:{round:rim depth in px, sharp:keep corners, lift:-1..1 brighter/darker} */
function blob(p,pts,r,o={}){
  if(typeof r==='string')r=ramp(r);
  const q=o.sharp?pts:spline(pts,true),n=q.length,xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),cells=[];let deep=1;
  for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++){
    if(!p._inPoly(q,x+.01,y+.01))continue;
    let best=1e9,bx=0,by=0;
    for(let i=0;i<n;i++){const[ax,ay]=q[i],[cx,cy]=q[(i+1)%n],ex=cx-ax,ey=cy-ay,l=ex*ex+ey*ey||1,t=clamp(((x-ax)*ex+(y-ay)*ey)/l,0,1),dx=x-ax-ex*t,dy=y-ay-ey*t,d=dx*dx+dy*dy;if(d<best){best=d;bx=dx;by=dy;}}
    const d=Math.sqrt(best)||.001;deep=Math.max(deep,d);cells.push([x,y,bx/d,by/d,d]);
  }
  const D=o.round||deep;
  for(const[x,y,ix,iy,d]of cells){
    const s=clamp(1-d/D,0,1),nz=Math.sqrt(1-s*s*.96),v=(ix*s*.5+iy*s*.7+nz*.51)*.5+.5+(o.lift||0)*.2;
    p.set(x,y,r[clamp(Math.floor(clamp((v-.18)/.8,0,.999)*r.length),0,r.length-1)]);
  }
}
/** Swap one ramp for another where test(x,y) is true: patterns that keep the shading underneath. */
function repaint(p,from,to,test){
  if(typeof from==='string')from=ramp(from);if(typeof to==='string')to=ramp(to);
  const m=new Map(from.map((c,i)=>[c32(c),c32(to[Math.min(i,to.length-1)])]));
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=y*p.w+x,v=m.get(p.d[i]);if(v!==undefined&&test(x,y))p.d[i]=v;}
}
/** Bands across an axis from a to b. bands:[[from,to],…] in 0..1; bend curves them round the body. */
const banding=(a,b,bands,bend=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return(x,y)=>{const s=((y-a[1])*dx-(x-a[0])*dy)/l,t=((x-a[0])*dx+(y-a[1])*dy)/(l*l)+bend*s*s/l;return bands.some(q=>t>=q[0]&&t<q[1]);};};

// ── anatomy ──
/** Jointed leg: [hip, knee, ankle, toe…]. th = thigh radius, sh = shin radius. o:{foot:colour of the toe part, spines:colour} */
function leg(p,pts,r,th=1.6,sh=.9,o={}){
  if(typeof r==='string')r=ramp(r);
  part(p,q=>{
    if(pts.length>3)q.path(pts.slice(2),o.foot||r[1]);
    q.limb([pts[1],pts[2]],sh,Math.max(.4,sh*.6),r);
    q.limb([pts[0],pts[1]],th*.85,th*.75,r);
    if(th>1.4)q.ell(lerp(pts[0][0],pts[1][0],.45),lerp(pts[0][1],pts[1][1],.45),0,0,r[3]);
    if(o.spines){const[a,b]=[pts[1],pts[2]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);for(const t of[.3,.6,.9])q.set(a[0]+dx*t+dy/l*(sh+1),a[1]+dy*t-dx/l*(sh+1),o.spines);}
  });
}
/** Lively eye: dark ball, coloured lower glow, white glint. o:{rim, glow, glint:[dx,dy]} */
function eye(p,x,y,rx,ry=rx,o={}){
  p.ell(x,y,rx,ry,o.rim||'#1c1220');
  if(o.glow)for(let i=-Math.floor(rx);i<=rx;i++)for(let j=0;j<=ry;j++)if((i/(rx+.2))**2+(j/(ry+.2))**2<=.72&&j>=ry*.3)p.set(x+i,y+j,o.glow);
  const[gx,gy]=o.glint||[-Math.max(.6,rx*.45),-Math.max(.6,ry*.45)];
  p.set(x+gx,y+gy,'#fff');if(rx>=2){p.set(x+gx+1,y+gy,'#fff');if(rx>=3){p.set(x+gx,y+gy+1,'#fff');p.set(x+gx+1,y+gy+1,'#fff');}}
}
/** Faceted compound eye: shaded coloured ball with a dark watching spot. */
function bugEye(p,x,y,rx,ry,col,o={}){
  p.ball(x,y,rx,ry,col,{amb:.12,rot:o.rot||0});
  if(o.pupil!==false)p.ell(x+(o.px===undefined?-rx*.25:o.px),y+(o.py||0),Math.max(.5,rx*.34),Math.max(.6,ry*.4),o.pupil||'#1c1220');
  p.set(x-rx*.45,y-ry*.55,'#fff');if(rx>=2.5)p.set(x-rx*.45+1,y-ry*.55,'#fff');
}
/** Insect wing: filled membrane (may be translucent), coloured veins and a firm edge. */
function wing(p,pts,o={}){
  const q=spline(pts,true,6),w=new Px(p.w,p.h);w.poly(q,o.fill||'#e8f4ffb0');
  w.clip();for(const s of o.sheen||[])w.poly(spline(s,true,5),o.sheenCol||'#ffffffc0');
  for(const v of o.veins||[])w.path(spline(v,false,6),o.vein||'#8aa0b8');w.unclip();
  if(o.edge)w.path([...q,q[0]],o.edge);
  p.stamp(w,0,0);
}
/** Antenna: thin curve, optional club at the tip. */
function feeler(p,pts,c,o={}){const q=spline(pts);p.path(q,c);if(o.club){const e=q[q.length-1];p.ball(e[0],e[1],o.club,o.club*(o.squash||1),o.clubCol||c);}if(o.beads)for(let i=2;i<q.length;i+=o.every||4)p.set(q[i][0],q[i][1],o.beads);}
/** Feathery moth antenna: a curved stem with combs on both sides that get shorter toward the tip. */
function plume(p,pts,stem,comb,len){const q=spline(pts,false,6),n=q.length-1;for(let i=1;i<n;i+=2){const a=q[i-1],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,s=len*Math.sin(Math.PI*(.18+.8*i/n));p.line(q[i][0]-nx*s,q[i][1]-ny*s,q[i][0]+nx*s,q[i][1]+ny*s,comb);}p.path(q,stem);}
/** Short fur tufts poking out of a body edge: [[x,y,dx,dy],…] */
const tufts=(p,list,c)=>{for(const[x,y,dx,dy]of list)p.line(x,y,x+dx,y+dy,c);};

// ═════════════════════════════ LILYPORT ═════════════════════════════

// Raft spider: low and wide on the water, chocolate brown with a cream go-faster stripe down each side.
defBug('raft',{
  draw(p,f){
    const c=ramp('#8a4a26'),cream='#f8e4a4',d=f?1:0;
    const L=(pts,far)=>{leg(p,pts,far?ramp('#6e3a24'):c,far?1.3:1.7,far?.8:1.1,{foot:far?'#54301f':'#6b3a20'});};
    // four far legs, arching behind the body
    L([[19,33],[10,19+d],[4,33],[2,35]],1);L([[24,31],[20,12+d],[13,25],[11,27]],1);
    L([[31,30],[39,12+d],[49,23],[52,24]],1);L([[33,32],[51,17+d],[59,32],[62,34]],1);
    // abdomen: long oval, cream side stripes, two rows of white dots
    part(p,q=>{blob(q,[[31,33+d],[38,26+d],[48,25+d],[57,30+d],[60,36+d],[55,42+d],[45,44+d],[35,42+d]],c);q.clip();
      q.curve(31,34+d,43,22+d,60,33+d,cream,2);q.curve(33,43+d,46,49+d,61,36+d,cream,2);
      for(const[x,y]of[[38,32],[43,31],[48,31.5],[53,33]])q.set(x,y+d,'#fff4d8');for(const[x,y]of[[39,38],[44,38.5],[49,38],[54,37]])q.set(x,y+d,'#fff4d8');
      q.curve(36,35+d,45,34+d,55,35+d,c[1]);});
    // head and chest in one piece
    part(p,q=>{blob(q,[[11,38+d],[13,33+d],[20,29+d],[29,29+d],[35,34+d],[34,41+d],[27,46+d],[18,46+d],[12,43+d]],c);q.clip();
      q.curve(13,34+d,24,26+d,36,33+d,cream,2);q.curve(16,46+d,27,50+d,36,40+d,cream,2);q.curve(24,38+d,29,37+d,33,37+d,c[1]);});
    // near legs
    L([[29,43+d],[43,36+d],[53,54],[57,57]]);L([[25,45+d],[34,43+d],[36,56],[39,58]]);
    L([[20,45+d],[15,40+d],[12,55],[9,58]]);L([[16,43+d],[7,34+d],[3,48],[1,51]]);
    // feelers (palps) and fangs
    part(p,q=>{q.limb([[13,43+d],[8,45+d],[8,49+d]],1.2,.9,cream);});part(p,q=>{q.limb([[17,45+d],[14,48+d],[15,51+d]],1.2,.9,cream);});
    // eight eyes, two of them very interested in you
    eye(p,13,38+d,2,2,{rim:'#241018'});eye(p,19,39+d,2,2,{rim:'#241018'});
    for(const[x,y]of[[13,34],[20,34]]){p.set(x,y+d,'#241018');p.set(x+1,y+d,'#241018');}for(const x of[12,15,17,20])p.set(x,42+d,'#241018');
    p.outline();
    // the water dimples under its feet, but never breaks
    for(const[x,y]of[[2,53],[9,60],[39,60],[57,59]])p.curve(x-4,y,x,y+2.6-d,x+4,y,'#bfe8ff');
  },
  mini(p,f){const c=ramp('#8a4a26');for(const[a,b,d]of[[5,2,-3],[7,3,-1],[9,3,2],[11,3,4]]){p.path([[a,8],[a+d*.6,4-(f?1:0)],[a+d,6]],c[1]);}
    p.ball(10,8.5,3.6,2.6,c);p.ball(5,9,2.8,2.4,c);p.line(8,7,13,8,'#f8e4a4');p.line(4,7,6,7,'#f8e4a4');
    for(const[a,d]of[[4,-3],[6,-1],[8,2],[10,4]])p.path([[a,10],[a+d*.6,9],[a+d+(f?1:0),13]],c[1]);p.set(3,9,'#fff');p.set(5,10,'#fff');p.set(4,9,'#1c1220');p.outline();},
  latin:'Dolomedes fimbriatus',size:'9–22 mm',
  fact:'Fishes with its feet: it rests them on the water, feels for ripples, then sprints across the surface. Big ones eat actual fish.',
});

// Caddisfly larva: a small worried face looking out of a mobile home it built from pebbles.
defBug('caddis',{
  draw(p,f){
    const d=f?1:0,h=ramp('#c8842c'),L=ramp('#a8621e');
    // far legs
    for(const[a,k,b]of[[[20,42],[14,37],[8,47]],[[24,43],[21,40],[17,50]]])leg(p,[[a[0]+d,a[1]],[k[0]+d,k[1]],b,[b[0]-2,b[1]+2]],ramp('#8a5220'),1.2,.8);
    // the case: a tapering tube, stones laid from the tail forward so they overlap like roof tiles
    p.limb([[27,42],[44,38],[59,35]],13,6.5,ramp('#6a5a4c'));
    const S=['#b8a888','#8f98a4','#d8c49a','#a87858','#7c8a78','#c8d0d0','#9a6a50','#8898b8'];
    const rock=(x,y,rx,ry,c,rot=0)=>part(p,q=>q.ball(x,y,rx,ry,c,{rot}),.38);
    [[62,31,3,3.4,1],[62,37,3,3.4,3],[57,28,3.6,3,2],[58,34,3.4,3.4,0],[58,41,3.6,3,5],
     [51,26,4,3.2,3],[52,32,3.8,3.6,7],[51,39,4,3.8,2],[53,45,4,3,6],
     [44,26,4.2,3.4,0],[45,33,3.8,3.8,4],[44,40.5,4.2,3.8,1],[46,48,4.4,3,2],
     [36,27,4.6,4,5],[38,35,4,3.8,6],[36,43,4.4,4,0],[38,51,4.6,3.2,3],
     [29,33,3.8,4.4,2],[30,51,4.4,3.4,7]].forEach(([x,y,rx,ry,c],i)=>rock(x,y,rx,ry,S[c],(i%3-1)*.3));
    rock(31,42,4,4.4,'#d88868',.2);
    // treasures: a tiny ramshorn snail shell, a flake of gold and a splinter of blue glass
    part(p,q=>{q.ball(46,24,5,5,'#b06838');q.ring(46,24,2.6,2.6,'#6b3a24');q.set(46,24,'#e8b078');q.set(44,20,'#ffe8c0');q.set(43,21,'#ffe8c0');});
    part(p,q=>{q.gpoly([[51,37],[56,35],[57,39],[53,42]],['#8a5a10','#e8a818','#ffd84a','#fff4a8']);});
    part(p,q=>{q.gpoly([[32,45],[37,43],[38,49],[33,49]],['#1f5a9a','#38a0d8','#7ad8f4','#e0fbff']);});
    // the doorway
    part(p,q=>{q.ell(24.5,41,3.6,9.5,'#33241f');});
    // chest and head peeking out
    part(p,q=>{q.ball(21+d,42,5,6,h);q.clip();q.ell(22+d,37,3,2.4,'#5a3014');q.unclip();});
    part(p,q=>{q.ball(13+d,41,7,6.6,h);q.clip();q.curve(9+d,35,15+d,36,20+d,42,'#5a3014',2.6);q.unclip();},.38);
    for(const[a,k,b]of[[[16,46],[9,46],[4,56]],[[20,47],[17,49],[13,57]],[[23,47],[25,51],[21,58]]])leg(p,[[a[0]+d,a[1]],[k[0]+d,k[1]],b,[b[0]-2,b[1]+1]],L,1.6,1);
    // face: big hopeful eyes and tiny jaws
    eye(p,9+d,40,2.4,2.8);p.ell(16+d,42,1,1.6,'#1c1220');p.set(16+d,41,'#fff');
    p.line(8+d,45,11+d,46,'#5a3014');p.set(7+d,46,'#5a3014');
    p.outline();
  },
  mini(p,f){const d=f?1:0;const s=['#b8a888','#8f98a4','#d8c49a','#a87858'];
    [[13,8,0],[13,11,1],[10,7,3],[10,10,2],[10,12,1],[7,8,1],[7,11,0]].forEach(([x,y,c])=>part(p,q=>q.ball(x,y,1.8,1.6,s[c]),.4));
    p.ball(3.5+d,10,2.3,2.3,'#d08a30');p.set(2+d,10,'#1c1220');p.set(3+d,10,'#1c1220');p.set(2+d,9,'#fff');for(const x of[3,5,7])p.line(x+d,12,x-1,14,'#8a5220');p.outline();},
  latin:'Limnephilus flavicornis',size:'case up to 25 mm',
  fact:'Builds its house out of whatever is lying about. An artist once gave some caddisfly larvae gold flakes and pearls, and they built jewellery.',
});

// Burying beetle: a small undertaker in black and orange, rearing up to announce the arrangements.
defBug('carrion',{
  draw(p,f){
    const d=f?1:0,k=ramp('#3c3650',{contrast:1.15}),o=ramp('#f47a18'),g='#e8b048';
    const L=(pts,far)=>leg(p,pts,far?ramp('#2c283c'):k,far?1.5:2.1,far?1.1:1.5,{foot:'#1e1a2a',spines:far?0:g});
    L([[24,40],[17,36-d],[9,40-d],[5,38-d]],1);L([[34,46],[29,50],[27,56],[24,58]],1);L([[46,46],[52,48],[54,56],[51,58]],1);
    // tail end sticking out past the short wing cases
    part(p,q=>{blob(q,[[44,28+d],[54,33+d],[60,42+d],[60,48+d],[54,51+d],[44,48+d]],k);q.clip();q.curve(53,30+d,56,40+d,50,52+d,g);q.curve(58,36+d,60,44+d,55,53+d,g);q.unclip();});
    // wing cases with two torn-looking orange bands
    part(p,q=>{blob(q,[[24,22+d],[33,17+d],[44,21+d],[53,30+d],[55,38+d],[50,47+d],[38,48+d],[28,42+d],[23,33+d]],k);
      const zig=(a,b)=>(x,y)=>{const t=(x-24)*.86+(y-24-d)*.5,w=Math.abs(((x-y+90)%8)-4)*.8;return t>a+w&&t<b+w*.5;};
      repaint(q,k,o,zig(5,11));repaint(q,k,o,zig(19.5,25));
      q.clip();q.curve(27,26+d,40,24+d,53,38+d,'#1c1828');q.line(33,20+d,38,22+d,'#9890b8');q.set(31,20+d,'#fff');q.set(32,20+d,'#fff');q.unclip();});
    // chest shield with a golden mourning ruff
    part(p,q=>{tufts(q,[[24,38,2,4],[22,39,0,4],[19,39,-1,4],[27,36,3,3],[16,37,-2,3]],g);blob(q,[[13,28+d],[18,20+d],[25,19+d],[30,25+d],[29,35+d],[22,39+d],[15,36+d]],k);q.set(19,23+d,'#fff');q.set(20,23+d,'#c8c0e8');q.set(19,24+d,'#c8c0e8');});
    // near legs, one shovel raised
    L([[40,46+d],[46,49],[44,56],[40,58]]);L([[30,43+d],[30,50],[22,55],[18,58]]);L([[20,38+d],[14,46],[7,49-d*2],[3,46-d*2]]);
    // antennae with orange clubs
    feeler(p,[[12,26+d],[10,18+d],[13,12]],'#1e1a2a',{club:2.4,clubCol:'#f47a18',squash:1.1});feeler(p,[[9,28+d],[4,21+d],[4,15]],'#1e1a2a',{club:2.4,clubCol:'#f47a18',squash:1.1});
    // head
    part(p,q=>{q.limb([[7,34+d],[3,36+d],[4,39+d]],1.2,.6,'#8a4a20');q.limb([[11,36+d],[9,39+d],[7,39+d]],1.2,.6,'#8a4a20');q.ball(11,30+d,6,6,k);q.ell(10,25.5+d,2,1,'#f47a18');});
    eye(p,8.5,30+d,2,2.4,{glow:'#7a4a68'});eye(p,14.5,31+d,1,1.8);
    p.outline();
  },
  mini(p,f){const k=ramp('#3c3650');for(const x of[5,8,11])p.line(x,11,x-1+(f?1:0),14,'#2c283c');p.ball(9.5,8.5,4.4,3.6,k);
    repaint(p,k,ramp('#f47a18'),(x,y)=>(x>=7&&x<=8)||(x>=11&&x<=12));p.ball(4,8.5,2.4,2.6,k);p.line(3,6,2,3,'#1e1a2a');p.set(2,3,'#f47a18');p.set(3,3,'#f47a18');p.set(3,8,'#fff');p.outline();},
  latin:'Nicrophorus vespillo',size:'12–25 mm',
  fact:'Buries dead mice to feed the family. Both parents stay home, and the grubs beg for dinner like baby birds.',
});

// Garden slug: one long curious S, blue-black with an orange hem and eyes on stalks.
defBug('slug',{
  draw(p,f){
    const d=f?1:0,b=ramp('#5c6484'),m=ramp('#4a4e6e'),or=ramp('#f08a30');
    // slime trail
    p.curve(40,59,54,58,63,59,'#e8fbff');
    // far stalks
    feelerStalk(p,[[17,24],[20,15],[21,9-d]],b,1.5);
    // the long body
    part(p,q=>{blob(q,[[62,58],[56,53],[48,46],[40,39],[33,35],[27,32],[23,24],[16,20],[9,22],[6,28],[8,34],[12,39],[13,46],[11,53],[14,58],[26,59],[46,59]],b,{round:9});
      q.clip();
      // orange foot fringe
      repaint(q,b,or,(x,y)=>y>=56||(x<14.5&&y>=48&&y-48>(x-12)*1.6));
      // pale flank and a dark racing stripe, then rows of soft wrinkles
      q.path(spline([[13,31],[19,38],[27,46],[42,49],[57,56]]),'#34385a',1.8);
      for(const[x,y]of[[44,45],[49,49],[54,53],[40,54],[47,54],[33,53],[26,53],[20,50],[19,55],[52,56]])q.line(x,y,x+2,y+1,b[4]);
      q.unclip();});
    // saddle (mantle) with fingerprint whorls
    part(p,q=>{blob(q,[[22,30],[27,28],[36,30],[43,37],[43,44],[36,46],[27,43],[21,37]],m,{round:8});q.clip();q.curve(25,34,33,32,40,40,m[4]);q.curve(26,39,32,37,38,42,m[4]);q.unclip();q.set(28,31,'#fff');q.set(29,31,'#fff');q.set(30,32,'#d8e0ff');});
    // near stalk, lower feelers, mouth
    feelerStalk(p,[[10,24],[6,16],[4,10+d]],b,1.8);
    part(p,q=>q.limb([[8,31],[4,33],[3,36]],1.2,.9,b));part(p,q=>q.limb([[12,33],[10,36],[10,38]],1.2,.9,b));
    p.curve(8,28,11,31,15,29,'#2a2c48');p.set(18,23,'#fff');p.set(12,21,'#e8f0ff');p.set(13,21,'#e8f0ff');
    p.outline();
  },
  mini(p,f){const b=ramp('#5c6484'),d=f?1:0;p.line(4,7,3,3+d,b[2]);p.line(6,7,7,3,b[2]);p.set(3,2+d,'#1c1220');p.set(7,2,'#1c1220');p.set(2,2+d,'#fff');
    p.limb([[14+d,13],[10,11],[7,10],[4,8]],1.2,2.6,b);p.ball(8.5,10,3.2,2.4,'#4a4e6e');for(let x=3;x<15;x++)if(p.get(x,13)||p.get(x,12))p.set(x,13,'#f08a30');p.outline();},
  latin:'Arion hortensis',size:'25–40 mm',
  fact:'Its tongue carries thousands of tiny teeth. When it runs low on water it folds itself into a ball and waits for rain.',
});
/** A slug's eye stalk: soft tube with a round eye on the end. */
function feelerStalk(p,pts,r,w){const e=pts[pts.length-1];part(p,q=>{q.limb(spline(pts),w,w*.75,r);q.ball(e[0],e[1],3,3,r);});eye(p,e[0],e[1],2,2);}

// Fungus gnat: a humpbacked wisp hovering on smoky wings, all knees and good intentions.
defBug('shroomfly',{
  draw(p,f){
    const d=f?1:0,b=ramp('#7a4a5e'),y=ramp('#e8a848'),W={fill:'#c8b4e8b0',vein:'#7c5c98',edge:'#6a4a86',sheenCol:'#f0e4ffc0'};
    // far wing
    wing(p,f?[[30,24],[20,12],[14,4],[22,3],[31,10],[35,20]]:[[31,22],[27,10],[27,2],[35,2],[39,11],[37,20]],W);
    // far legs
    for(const q of[[[22,34],[13,36],[9,46],[8,53]],[[28,36],[24,44],[22,53],[20,59]],[[34,35],[44,41],[46,52],[49,58]]])leg(p,q,ramp('#b87c38'),1.2,.6,{foot:'#7a4a2c'});
    // abdomen: slim, striped, curling under
    part(p,q=>{q.limb(spline([[34,31],[43,34],[51,41],[55,50]]),4.6,2,b);repaint(q,b,y,banding([33,29],[58,52],[[.2,.29],[.42,.5],[.62,.7],[.82,.9]],.3));});
    // near legs with long yellow thighs
    for(const q of[[[24,36],[14,42-d],[13,53],[10,59]],[[29,38],[32,47-d],[30,55],[31,61]],[[34,37],[42,45-d],[39,55],[41,61]]])leg(p,q,y,1.7,.7,{foot:'#7a4a2c'});
    // antennae: strings of beads
    feeler(p,[[13,25],[7,17],[2,14+d]],b[1],{beads:y[3],every:3});feeler(p,[[16,24],[12,14],[8,8+d]],b[1],{beads:y[3],every:3});
    // head tucked low under the hump
    part(p,q=>{q.ball(14,31,6.4,6.4,b);q.limb([[11,36],[10,39]],1,.7,y);});
    part(p,q=>{q.ball(28,27,10.5,9.5,b);q.clip();q.curve(20,22,28,16,37,24,y[2],1);q.curve(20,27,28,21,38,29,y[2],1);q.unclip();tufts(q,[[22,19,-1,-2],[26,17,0,-2],[31,18,1,-2]],b[1]);});
    bugEye(p,12,30,4,4.4,'#c83c50',{px:-1,py:.5});
    // near wing
    wing(p,f?[[31,25],[41,18],[55,19],[62,24],[57,30],[43,31],[33,29]]:[[31,24],[37,12],[49,4],[59,3],[59,10],[48,20],[35,28]],Object.assign({veins:f?[[[32,26],[44,22],[60,25]],[[33,27],[46,26],[57,29]]]:[[[32,24],[43,12],[58,6]],[[33,26],[46,17],[57,11]]],sheen:f?[[[42,20],[53,20],[56,22],[44,23]]]:[[[41,11],[50,5],[53,6],[43,14]]]},W));
    p.outline();
  },
  mini(p,f){const b=ramp('#7a4a5e');p.poly(f?[[7,7],[13,6],[15,8],[9,10]]:[[7,7],[10,1],[14,1],[13,5],[9,9]],'#d8c8f4');for(const x of[5,8,10])p.path([[x,9],[x-1,11],[x-1+(f?1:0),14]],'#c88c38');p.limb([[8,9],[11,10],[13,13]],1.8,1,b);p.ball(7,8,2.6,2.4,b);p.ball(3.5,9.5,1.8,1.8,'#c83c50');p.set(3,9,'#fff');p.line(3,7,1,5,b[1]);p.outline();},
  latin:'Mycetophila fungorum',size:'4–6 mm',
  fact:'Raised on mushrooms, and it shows. Jack-in-the-pulpit flowers smell like mushrooms just to trick fungus gnats into carrying their pollen.',
});
})();
