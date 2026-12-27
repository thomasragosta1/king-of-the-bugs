'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_b.js — bug sprites, second set: Lilyport, Mushroom Hollow,
// High High High and the Hive Meadow (raft spider … desert locust).
// Each species: draw() 64×64 facing left, mini() 16×16 facing left.
// The first block holds the anatomy helpers; every sprite below uses
// them differently on purpose, so a full team never looks samey.
// ─────────────────────────────────────────────────────────────
(()=>{
/** Glossy near-black with violet shine: most 'black' bugs use this so their shape still reads. */
const INK=['#0f0c18','#1c1929','#2e2a42','#4b4766','#8d8ab0'];
/** Flatter black for stripes, so bands stay dark even in full light. */
const BAND=['#0f0c18','#17141f','#221e2c','#332f40','#544f66'];
/** The honeybee family's softer brown stripe. */
const UMBER=['#2a1418','#331a1a','#45231e','#5c3222','#7c4a30'];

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
  const q=new Px(p.w,p.h);q.at(p.ox,p.oy);fn(q);q.at(0,0).unclip();const body=q.d.slice();q.outline('auto',{k});
  for(let i=0;i<p.d.length;i++)if(body[i]>>>24)p.set(i%p.w-p.ox,Math.floor(i/p.w)-p.oy,body[i]);else if(q.d[i]>>>24&&p.d[i]>>>24)p.d[i]=q.d[i];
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
    if(th>1.4)q.ell(lerp(pts[0][0],pts[1][0],.45),lerp(pts[0][1],pts[1][1],.45),0,0,r[Math.min(3,r.length-1)]);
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
    L([[30,30],[37,11+d],[45,23],[47,25]],1);L([[33,31],[49,14+d],[59,27],[61,30]],1);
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
  mini(p,f){const c=ramp('#8a4a26'),d=f?1:0;p.ball(10.5,8,3.2,2.4,c);p.ball(5.5,8.5,2.8,2.2,c);p.line(9,6,13,7,'#f8e4a4');p.line(4,7,6,7,'#f8e4a4');p.set(3,8,'#1c1220');p.set(5,9,'#1c1220');p.set(3,9,'#1c1220');p.set(4,8,'#fff');p.set(6,8,'#fff');p.outline();
    // legs are drawn fine and behind, eight outlines would be soup
    p.behind=true;for(const q of[[[4,8],[2,4+d],[0,7]],[[6,7],[5,3-d+1],[4,5]],[[8,7],[10,3+d],[11,5]],[[10,8],[14,4-d+1],[15,7]],[[4,9],[1,10],[0,13-d]],[[6,10],[4,12],[4,15-d]],[[8,10],[10,12],[10,14+d]],[[9,9],[14,11],[15,14-d]]])p.path(q,'#54280f');p.behind=false;},
  latin:'Dolomedes fimbriatus',size:'9–22 mm',
  fact:'Fishes with its feet: it rests them on the water, feels for ripples, then sprints across the surface. Big ones eat actual fish.',
});

// Caddisfly larva: a small worried face looking out of a mobile home it built from pebbles.
defBug('caddis',{
  draw(p,f){
    const d=f?1:0,h=ramp('#d08c34'),L=ramp('#a8621e'),S=['#c4b08c','#8f98a4','#e0cc9c','#a87454','#7c8c76','#ccd4d4','#94604a','#8494bc'];
    // far legs
    for(const[a,k,b]of[[[19,43],[12,39],[6,49]],[[23,44],[20,42],[17,52]]])leg(p,[[a[0]+d,a[1]],[k[0]+d,k[1]],b,[b[0]-2,b[1]+2]],ramp('#8a5220'),1.2,.8);
    // the case: a tapering tube, stones laid from the tail forward so they overlap like roof tiles
    p.limb([[29,41],[43,34],[54,26]],12.5,5,ramp('#5a4c42'));p.at(-2,0);
    [[60,20,2.8,3,1],[60,26,2.8,3,3],[54,19,3.4,3.2,2],[56,25,3.4,3.4,0],[55,31,3.4,3.4,5],
     [48,20,3.8,3.4,3],[50,27,3.8,3.6,7],[49,34,3.8,3.8,2],[51,38,3.4,2.8,6],
     [42,23,4,3.6,0],[43,31,3.8,3.8,4],[43,39,4.2,3.8,1],[45,44,4,3.2,2],
     [35,27,4.6,4.2,5],[36,35,4,3.8,6],[35,43,4.4,4,0],[38,50,4.6,3.2,3],
     [28,32,4,4.6,2],[29,50,4.6,3.8,7]].forEach(([x,y,rx,ry,c],i)=>part(p,q=>q.ball(x,y,rx,ry,S[c],{rot:(i%3-1)*.35-.3}),.38));
    part(p,q=>q.ball(30,42,4,4.4,'#e08c6c',{rot:.2}),.38);
    // treasures: a tiny ramshorn shell, a flake of gold and a splinter of blue glass
    part(p,q=>{q.ball(41,18,5.4,5.4,'#c07a48');q.sprite(38,15,['.aaa..','a...a.','a.a.a.','a.aa.a','.a....'],{a:'#6b3a24'});q.set(37,14,'#fff');});
    part(p,q=>{q.gpoly([[48,31],[53,29],[55,33],[50,37]],['#8a5a10','#e8a818','#ffd84a','#fff4a8']);});
    part(p,q=>{q.gpoly([[32,43],[37,41],[39,47],[34,48]],['#1f5a9a','#38a0d8','#7ad8f4','#e0fbff']);});p.at(0,0);
    // chest and head peeking out of the doorway
    part(p,q=>{q.ell(24,43,3,6.5,'#33241f');});
    part(p,q=>{q.ball(21+d,43,5.4,6,h);q.clip();q.ell(22+d,38,4,2.4,'#5a3014');q.unclip();});
    part(p,q=>{q.ball(12+d,40,8,7.4,h);q.clip();q.curve(6+d,33,15+d,31,21+d,41,'#5a3014',2.4);q.unclip();q.set(7+d,36,'#ffe8b0');q.set(8+d,36,'#ffe8b0');},.38);
    for(const[a,k,b]of[[[16,46],[8,47],[3,56]],[[20,48],[16,49],[12,57]],[[24,47],[26,51],[21,58]]])leg(p,[[a[0]+d,a[1]],[k[0]+d,k[1]],b,[b[0]-2,b[1]+1]],L,1.7,1);
    // face: big hopeful eyes and tiny jaws
    eye(p,8+d,40,2.8,3.2);eye(p,16+d,41,1.6,2.4);
    p.line(9+d,45,12+d,45,'#5a3014');p.set(8+d,46,'#5a3014');p.set(13+d,44,'#5a3014');
    p.outline();
  },
  mini(p,f){p.sprite(0,1,['...........aAg..','.........tTaagG.','.......gGttkgg..','......bgggkyYk..','..hhh.bBkttTk...','.hdddhkkaatk....','.hwehhdkAaak....','.heehhdkakgG....','.hhhhhdbBkgg....','..lhllkbbkk.....'],
      {a:'#94604a',A:'#c89078',g:'#8f98a4',G:'#ccd4d4',t:'#c4b08c',T:'#f0e0b8',b:'#5c78b0',B:'#a0c0ec',y:'#e8a818',Y:'#fff0a0',k:'#4a3c34',h:'#d8963c',d:'#7a4a1c',w:'#ffffff',e:'#1c1220',l:'#a8621e'});
    for(const x of f?[2,4,6]:[1,3,5])p.line(x,11,x,13,'#a8621e');p.outline();},
  latin:'Limnephilus flavicornis',size:'case up to 25 mm',
  fact:'Builds its house out of whatever is lying about. An artist once gave some caddisfly larvae gold flakes and pearls, and they built jewellery.',
});

// Burying beetle: a small undertaker in black and orange, rearing up to announce the arrangements.
defBug('carrion',{
  draw(p,f){
    const d=f?1:0,k=INK,o=ramp('#f47a18'),g='#e8b048';
    const L=(pts,far)=>leg(p,pts,far?INK.slice(0,3):k,far?1.5:2.1,far?1.1:1.5,{foot:'#1e1a2a',spines:far?0:g});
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
  mini(p,f){const k=INK;for(const x of[5,8,11])p.line(x,11,x-1+(f?1:0),14,'#2c283c');p.ball(9.5,8.5,4.4,3.6,k);
    repaint(p,k,ramp('#f47a18'),(x,y)=>(x>=7&&x<=8)||(x>=11&&x<=12));p.ball(4,8.5,2.4,2.6,k);p.line(3,6,2,3,'#1e1a2a');p.set(2,3,'#f47a18');p.set(3,3,'#f47a18');p.set(3,8,'#fff');p.outline();},
  latin:'Nicrophorus vespillo',size:'12–25 mm',
  fact:'Buries dead mice to feed the family. Both parents stay home, and the grubs beg for dinner like baby birds.',
});

// Garden slug: one long curious S, blue-black with an orange hem and eyes on stalks.
defBug('slug',{
  draw(p,f){
    const d=f?1:0,b=['#20244a','#38406e','#586494','#808eba','#b2c0de'],or=['#a83c10','#d85c14','#f4842a','#ffa848','#ffd080'];
    // far stalk
    stalk(p,[[18,23],[21,15],[23,8-d]],b,1.6);
    // the long body: head up, tail out
    part(p,q=>{
      blob(q,[[62,57],[59,51],[53,45],[44,41],[34,40],[28,37],[25,31],[23,24],[16,18],[9,20],[5,26],[6,32],[10,37],[11,43],[9,50],[10,57],[14,59],[30,59],[48,59]],b,{round:10});
      // saddle (mantle): a flat leathery cape, part of the back, with fingerprint whorls
      const cape=spline([[22,33],[27,35],[35,38],[43,41],[47,46],[42,50],[32,49],[23,43]],true);
      repaint(q,b,['#1a1d3c','#2c325c','#444e80','#626e9e','#8c98c2'],(x,y)=>q._inPoly(cape,x,y));q.clip();
      q.path([...cape,cape[0]].slice(30),'#2c325c');q.curve(27,39,35,40,42,46,'#7a82ac');q.curve(28,44,33,43,38,47,'#7a82ac');
      // rows of soft wrinkles down the flank
      for(const[x,y]of[[51,48],[56,52],[49,52],[53,55],[45,53],[37,53],[29,52],[42,56],[33,56],[24,55],[22,49],[17,47],[17,53],[15,42]])q.line(x,y,x+2,y+1,b[4]);
      // orange foot
      repaint(q,b,or,(x,y)=>y>=57||(x<12&&y>=47&&y-47>(x-9)*2.6));q.unclip();
    });
    // near stalk, lower feelers, a small contented smile
    stalk(p,[[10,23],[7,15],[4,9+d]],b,1.9);
    part(p,q=>q.limb([[6,30],[3,32],[2,35]],1.3,.8,b));
    p.path([[7,33],[9,34],[12,33],[14,31]],'#23254a');p.set(15,30,'#23254a');
    for(const[x,y]of[[13,20],[14,20],[13,21],[30,39],[31,39]])p.set(x,y,'#fff');
    p.outline();
    // slime, fresh
    p.line(50,60,62,60,'#e8fbffb0');p.line(30,60,40,60,'#e8fbffb0');
  },
  mini(p,f){const b=ramp('#5c6484'),d=f?1:0;p.line(4,7,3,3+d,b[2]);p.line(6,7,7,3,b[2]);p.set(3,2+d,'#1c1220');p.set(7,2,'#1c1220');p.set(2,2+d,'#fff');
    p.limb([[14+d,13],[10,11],[7,10],[4,8]],1.2,2.6,b);p.ball(8.5,10,3.2,2.4,'#4a4e6e');for(let x=3;x<15;x++)if(p.get(x,13)||p.get(x,12))p.set(x,13,'#f08a30');p.outline();},
  latin:'Arion hortensis',size:'25–40 mm',
  fact:'Its tongue carries thousands of tiny teeth. They wear out constantly, so it never stops growing new ones.',
});
/** A slug's eye stalk: soft tube with a round eye on the end. */
function stalk(p,pts,r,w){const e=pts[pts.length-1];part(p,q=>{q.limb(spline(pts),w,w*.75,r);q.ball(e[0],e[1],3,3,r);});eye(p,e[0],e[1],2,2);}

// Fungus gnat: a humpbacked wisp hovering on smoky wings, all knees and good intentions.
defBug('shroomfly',{
  draw(p,f){
    const d=f?1:0,b=ramp('#7a4a5e'),y=ramp('#e8a848'),W={fill:'#c8b4e8b0',vein:'#7c5c98',edge:'#6a4a86',sheenCol:'#f0e4ffc0'};
    // far wing
    wing(p,f?[[30,24],[20,12],[14,4],[22,3],[31,10],[35,20]]:[[31,22],[27,10],[27,2],[35,2],[39,11],[37,20]],W);
    // far legs
    for(const q of[[[22,34],[13,36],[9,46],[8,53]],[[28,36],[24,44],[22,53],[20,59]],[[34,35],[44,41],[46,52],[49,58]]])leg(p,q,ramp('#b87c38'),1.2,.6,{foot:'#7a4a2c'});
    // abdomen: slim, striped, curling under
    part(p,q=>{q.limb(spline([[34,31],[43,34],[51,41],[55,50]]),4.6,2,b);repaint(q,b,y,banding([33,29],[58,52],[[.22,.32],[.44,.54],[.66,.76],[.88,.96]],.03));});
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

// ═════════════════════════════ MUSHROOM HOLLOW ═════════════════════════════

// Pleasing fungus beetle: a glossy periwinkle dome peppered with black, off to find a mushroom.
defBug('fungus',{
  draw(p,f){
    const d=f?1:0,v=['#2c2a7c','#4648b4','#6a76dc','#94a8f2','#c4d8ff'],L=(pts,far)=>leg(p,pts,far?INK.slice(0,3):INK,far?1.4:1.9,far?.9:1.2,{foot:'#1c1929'});
    L([[20,46],[12,46],[6,54],[4,56]],1);L([[32,47],[27,51],[24,57]].concat([[22,58]]),1);L([[50,46],[57,49],[60,56],[58,57]],1);
    // domed wing cases
    part(p,q=>{
      blob(q,[[24,44+d],[23,33+d],[29,23+d],[39,17+d],[50,19+d],[58,28+d],[61,39+d],[58,47+d],[46,50+d],[32,49+d]],v);q.clip();
      // spots in crooked rows, squashed toward the edges so the dome feels round
      for(const[x,y,a,b]of[[30,30,1.6,2],[37,24,2,1.6],[46,22,2,1.2],[54,27,1.4,1.6],[29,38,1.4,2],[36,33,2.2,2.2],[44,30,2.2,2],[52,34,1.8,2],[58,36,1,1.8],[34,43,1.8,2],[42,39,2.4,2.2],[50,42,2,2],[57,44,1,1.4],[40,47,1.8,1],[47,47.5,1.8,.8]])q.ell(x,y+d,a,b,'#1c1929');
      q.path(spline([[27,28+d],[37,20+d],[50,22+d],[59,33+d],[61,40+d]]),v[0]);
      q.curve(31,26+d,34,21+d,39,20+d,'#fff');q.set(42,19+d,'#fff');
      q.unclip();
    });
    // chest
    part(p,q=>{blob(q,[[13,41+d],[14,33+d],[20,28+d],[27,29+d],[30,37+d],[28,45+d],[20,48+d],[14,46+d]],INK);q.line(19,31+d,22,31+d,'#c8c8f0');q.set(19,32+d,'#c8c8f0');});
    L([[51,47+d],[56,51],[53,57],[50,58]]);L([[39,48+d],[42,53],[37,57],[34,58]]);L([[24,46+d],[21,52],[15,57],[12,58]]);
    // clubbed antennae
    for(const q of[[[9,36],[6,28],[9,22]],[[12,36],[14,28],[19,24]]])feeler(p,off(q,0,d),'#1c1929',{club:2.2,squash:1.3,clubCol:'#4b4766'});
    // head
    part(p,q=>{q.limb([[7,44+d],[4,46+d],[5,48+d]],1.1,.7,'#8a4a50');q.ball(10,40+d,6.4,6,INK);});
    eye(p,8,39+d,2.4,2.8,{glow:'#6a74d8'});eye(p,14,40+d,1.2,2);
    p.outline();
  },
  mini(p,f){const d=f?1:0;for(const x of[5,8,11])p.line(x,12,x-1+d,14,'#1c1929');p.ball(9.5,8.5,5,4.2,'#7484ec');
    for(const[x,y]of[[8,6],[11,6],[7,9],[10,9],[13,8],[9,12],[12,11]])p.set(x,y,'#1c1929');p.ball(4,10,2.6,2.6,INK);p.line(3,7,2,5,'#1c1929');p.set(3,10,'#fff');p.set(8,5,'#fff');p.outline();},
  latin:'Gibbifer californicus',size:'up to 20 mm',
  fact:'Its official English name is the pleasing fungus beetle. Science has never recorded who was pleased.',
});

// Mayfly: glass sails up, three tails streaming, front legs reaching for the only evening it gets.
defBug('mayfly',{
  draw(p,f){
    const d=f?1:0,b=ramp('#ecd8a4'),br='#7a4a2a',W={fill:'#f4ecc4b8',edge:'#8a6a34',vein:'#b08c4c',sheenCol:'#ffd8ecb0'};
    // far wing
    wing(p,f?[[22,27],[12,14],[8,4],[18,3],[28,11],[31,24]]:[[24,27],[20,14],[22,2],[31,4],[37,14],[34,26]],Object.assign({},W,{fill:'#dcd0a4b0'}));
    // far legs
    leg(p,[[17,33],[8,27+d],[3,17+d],[4,13+d]],ramp('#b8864a'),1.2,.8);leg(p,[[25,36],[20,44],[21,54],[18,58]],ramp('#b8864a'),1.1,.6);leg(p,[[29,36],[38,42],[40,54],[43,57]],ramp('#b8864a'),1.1,.6);
    // abdomen: curved up, cream with chocolate chevrons
    part(p,q=>{const path=spline([[29,33],[38,38],[46,38],[53,32]]);for(let i=0;i<10;i++){const[x,y]=along(path,1-i/9.5);part(q,z=>{z.ball(x,y,lerp(4.6,2.6,1-i/9.5),lerp(4.6,2.6,1-i/9.5),b);},.62);q.set(x,y-1,br);q.set(x-1,y-2,br);q.set(x+1,y-2,br);q.set(x,y,br);}});
    // chest
    part(p,q=>{blob(q,[[16,30],[18,25],[25,23],[32,26],[34,32],[30,37],[22,38],[17,35]],ramp('#c89452'));q.clip();q.curve(18,30,25,25,33,31,br,2);q.curve(20,36,26,33,33,35,br);q.unclip();});
    // near legs; the front pair is held out like somebody asking for a dance
    leg(p,[[28,37],[33,45],[32,55],[34,58]],ramp('#d8a45c'),1.3,.7);leg(p,[[23,37],[15,43],[13,54],[10,58]],ramp('#d8a45c'),1.3,.7);leg(p,[[17,34],[8,35+d],[2,26+d],[1,21+d]],ramp('#d8a45c'),1.4,.8);
    // head: mostly eyes
    part(p,q=>{q.ball(13,32,4.6,4.6,'#c89452');q.line(9,35,10,36,br);});
    p.line(9,28,5,24,br);p.line(12,27,10,22,br);
    bugEye(p,11,30,3.8,4,'#4c9c8c',{px:-1.2,py:.4});bugEye(p,17,29,2,2.6,'#4c9c8c',{px:-.6});
    // near wing: a tall triangular sail with a small jib behind it
    wing(p,f?[[27,28],[40,26],[50,26],[48,31],[36,33],[29,32]]:[[28,28],[40,20],[49,18],[47,26],[38,31],[30,31]],W);
    wing(p,f?[[25,27],[34,13],[46,7],[57,7],[59,12],[51,21],[38,27],[28,30]]:[[25,27],[28,13],[36,4],[47,1],[51,5],[49,15],[41,24],[29,29]],
      Object.assign({veins:f?[[[27,27],[38,15],[58,9]],[[28,28],[42,20],[57,14]],[[29,28],[42,24],[51,20]],[[37,16],[41,26]],[[46,11],[50,20]]]:[[[27,26],[33,12],[48,3]],[[28,27],[37,15],[50,8]],[[29,28],[39,20],[49,14]],[[31,14],[38,26]],[[37,7],[46,18]]],
        sheen:f?[[[43,12],[54,9],[56,11],[46,16]]]:[[[36,9],[44,4],[46,7],[38,14]]]},W));
    p.outline();
    // three tails, fine as thread
    for(const e of[[62,5+d],[63,15+d*2],[62,27+d]])p.curve(54,32,59,e[1]+8,e[0],e[1],'#5e3a1c');
  },
  mini(p,f){p.poly(f?[[6,8],[12,2],[15,4],[10,9]]:[[6,8],[7,1],[12,0],[11,6],[8,9]],'#f8f0cc');p.line(7,7,f?13:10,f?4:2,'#c8a45c');p.limb([[7,9],[10,11],[12,10]],1.4,1,'#ecd8a4');p.line(13,9,15,5,'#8a6238');p.line(13,10,15,9,'#8a6238');p.ball(6,9,2,1.8,'#c89452');p.ball(4,9,1.4,1.4,'#4c9c8c');p.set(3,9,'#fff');p.line(3,11,1,8,'#a87838');for(const x of[6,9])p.line(x,11,x-1,14,'#a87838');p.outline();},
  latin:'Ephemera danica',size:'15–25 mm',
  fact:'The adult has no working mouth. It lives for a few days at most and never once has lunch.',
});

// Giant millipede: a coil of maroon-and-red rings with its front end politely raised.
defBug('millipede',{
  draw(p,f){
    const g=ramp('#6a4458'),red='#e0503c',lg=ramp('#c85a44');
    const path=spline([[31,36],[42,32],[52,35],[56,43],[49,49],[36,51],[25,48],[23,39],[27,29],[23,20],[15,19]],false,16),N=27;
    for(let i=0;i<N;i++){
      const t=i/(N-1),[x,y]=along(path,t),[u,v]=along(path,Math.min(1,t+.02)),[s,w]=along(path,Math.max(0,t-.02)),a=Math.atan2(v-w,u-s),dx=Math.cos(a),dy=Math.sin(a),r=t<.12?lerp(3,6,t/.12):6;
      // legs under this ring: two pairs each, rippling in waves
      const wave=Math.sin(i*1.05+(f?2.2:0))*1.6,front=t>.36,nx=front?dy:0,ny=front?-dx:1;
      if(i>2)for(const k of[-.9,1])part(p,q=>q.limb([[x+nx*r*.7+dx*k,y+ny*r*.7+dy*k],[x+nx*(r+3)+dx*(k+wave),y+ny*(r+3)+dy*(k+wave)]],.7,.4,lg),.5);
      part(p,q=>{q.ball(x,y,3.1,r,g,{rot:a});const ex=x-dx*1.5,ey=y-dy*1.5;q.clip();q.line(ex-dy*r,ey+dx*r,ex+dy*r,ey-dx*r,red);q.unclip();},.5);
    }
    // head: a smooth round helmet
    for(const q of[[[11,16],[6,10+(f?1:0)],[2,13]],[[15,13],[11,5+(f?1:0)],[6,5]]])part(p,z=>{z.limb(spline(q),1.1,.8,lg);});
    part(p,q=>{q.ball(13,19,7.6,7.2,g);q.clip();q.curve(18,11,23,18,18,27,red,1.6);q.unclip();q.set(10,14,'#fff');q.set(11,14,'#fff');q.set(10,15,'#e8c0c8');});
    eye(p,9.5,19,2.6,3,{glow:'#8a4a68'});eye(p,16,20,1.4,2.2);
    p.curve(6,23,8,25,12,24,'#2a1420');
    p.outline();
  },
  mini(p,f){const d=f?1:0;for(let i=0;i<7;i++)p.line(14-i*1.6,12,14-i*1.6+((i+d)%2?1:-1),14,'#c85a44');
    [[14,11],[12,10],[10,10],[8,10],[6,9],[5,7]].forEach(([x,y],i)=>part(p,q=>{q.ball(x,y,1.4,2.6,'#6a4458');q.line(x+1,y-2,x+1,y+1,'#e0503c');},.5));
    p.ball(4,6,2.4,2.4,'#6a4458');p.line(2,4,1,2+d,'#c85a44');p.line(5,3,4,1,'#c85a44');p.rect(3,6,1,2,'#1c1220');p.set(3,5,'#fff');p.outline();},
  latin:'Narceus americanus',size:'up to 10 cm',
  fact:'"Millipede" means a thousand feet, and for centuries that was a lie. In 2021 somebody finally found one with 1,306.',
});

// Hercules beetle grub: a very fat, very content letter C.
defBug('grub',{
  draw(p,f){
    const c=['#a87c5c','#d4ac80','#ecd2a4','#f9eaca','#fffaea'],or=ramp('#e0822c'),d=f?1:0;
    const path=spline([[21,51],[32,52],[44,48],[49,37],[43,26],[32,21],[23,25+d]],false,14),N=11;
    for(let i=0;i<N;i++){
      const t=i/(N-1),[x,y]=along(path,t),r=[7,8,8.8,9.6,10,10,9.8,9.4,9,8.6,8][i],hx=x+(35-x)*.3,hy=y+(38-y)*.3;
      part(p,q=>{q.ball(x,y,r,r,i<2?['#76685e','#988a7c','#b8aa98','#d4c8b4','#eee6d8']:c);
        // one breathing hole per ring along the flank
        if(i>1&&i<N-1){q.ell(hx,hy,1,1.2,'#d87c28');q.set(hx,hy,'#6b3414');}},.6);
    }
    // soft hairs on the back
    for(const[x,y,dx,dy]of[[40,16,1,-3],[49,21,2,-2],[56,30,3,-1],[58,41,3,0],[53,52,2,2],[31,12,0,-3]])p.line(x,y,x+dx,y+dy,'#e0a860');
    // three pairs of little legs, folded in as if waiting for tea
    for(const q of[[[22,35],[15,39],[11,44]],[[27,37],[21,43],[17,47]]])leg(p,off(q,0,d),['#6b2c14','#8a4418','#a85a1c','#c87428'],1.2,.8);
    for(const q of[[[25,36],[19,41],[15,47]],[[30,37],[26,44],[21,49]],[[35,36],[33,44],[28,48]]])leg(p,off(q,0,d),or,1.7,1.1);
    // head: polished toffee, with short dark jaws
    part(p,q=>{q.limb([[11,34+d],[8,37+d],[11,40+d]],1.8,.8,'#7a3218');q.limb([[17,35+d],[17,38+d],[13,40+d]],1.8,.8,'#7a3218');q.ball(16,26+d,9.4,9.2,or);q.set(12,19+d,'#fff');q.set(13,19+d,'#fff');q.set(12,20+d,'#fff');q.set(11,21+d,'#ffe8b0');},.36);
    part(p,q=>q.limb([[8,31+d],[4,32+d],[2,36+d]],1,.6,or));
    eye(p,11,26+d,2.6,3.2);eye(p,19,27+d,2,3);p.set(14,32+d,'#7a3414');p.set(15,33+d,'#7a3414');p.set(16,32+d,'#7a3414');
    p.rect(7,30+d,2,1,'#ff9c84');p.rect(20,31+d,2,1,'#ff9c84');
    p.outline();
  },
  mini(p,f){const d=f?1:0,c=['#a87c5c','#d4ac80','#ecd2a4','#f9eaca','#fffaea'];[[6,13],[9,13],[12,12],[13,9],[11,6],[8,5]].forEach(([x,y],i)=>part(p,q=>q.ball(x,y,2.4,2.4,i?c:ramp('#c8bca4')),.62));p.line(6,9,4,11+d,'#b8641c');p.line(8,9,7,11+d,'#b8641c');p.ball(5,6,2.8,2.8,'#e0822c');p.rect(3,6,1,2,'#1c1220');p.rect(6,6,1,2,'#1c1220');p.set(3,5,'#fff');p.set(6,5,'#fff');p.outline();},
  latin:'Dynastes hercules, larva',size:'up to 12 cm',
  fact:'Can weigh over 100 grams, a good deal more than the beetle it turns into. It is all downhill from here.',
});

// Hercules beetle: a black lance of a horn over a second one, and gold-olive armour behind it.
defBug('hercules',{
  draw(p,f){
    const d=f?1:0,o=ramp('#b4a042'),L=(pts,far)=>leg(p,pts,far?INK.slice(0,3):INK,far?1.7:2.5,far?1.2:1.7,{foot:'#1c1929',spines:'#1c1929'});
    L([[26,40],[17,43],[10,51],[7,52]],1);L([[38,46],[35,51],[31,56],[29,57]],1);L([[52,46],[58,49],[60,55],[58,57]],1);
    // wing cases
    part(p,q=>{
      blob(q,[[33,24+d],[41,19+d],[51,22+d],[59,31+d],[62,42+d],[58,50+d],[47,51+d],[36,45+d]],o);q.clip();
      for(const[x,y,a,b]of[[43,28,2,1.6],[52,31,1.6,2.2],[48,38,2.4,1.8],[57,40,1.4,2],[43,42,1.6,1.6],[53,46,2,1.4],[39,34,1.2,1.8],[47,23,1.4,1]])q.ell(x,y+d,a,b,'#2a2428');
      q.path(spline([[36,22+d],[48,24+d],[58,34+d],[61,46+d]]),o[0]);q.line(41,22+d,45,22+d,'#fffbd0');q.set(40,23+d,'#fffbd0');q.unclip();
    });
    // the great horn grows out of the chest: one unbroken black sweep
    part(p,q=>{
      blob(q,[[23,29+d],[28,19+d],[36,18+d],[41,26+d],[41,37+d],[35,44+d],[27,42+d],[22,36+d]],INK);
      q.limb(spline([[33,24+d],[24,15+d],[15,9+d],[7,8+d],[2.6,12+d]]),6.6,1.3,INK);
      q.poly([[17,15+d],[19,20+d],[21,16+d]],INK[1]);
      q.path(spline([[30,18+d],[22,11+d],[14,7+d],[8,6+d]]),INK[4]);q.set(28,20+d,'#fff');q.set(29,21+d,'#fff');
      q.unclip();
    });
    // golden bristles under the horn
    tufts(p,[[24,21,-1,3],[22,20,-1,3],[20,18,-1,3],[17,16,-1,3],[14,14,-1,3],[11,13,-1,2],[8,12,-1,2]].map(t=>[t[0],t[1]+d,t[2],t[3]]),'#f0a83c');
    tufts(p,[[24,40,-1,4],[27,42,0,4],[30,43,0,4],[33,43,1,4],[36,42,1,4]].map(t=>[t[0],t[1]+d,t[2],t[3]]),'#f0a83c');
    // near legs
    L([[52,48+d],[56,53],[51,58],[48,59]]);L([[38,45+d],[41,52],[36,58],[33,59]]);L([[27,42+d],[20,49],[16,57],[12,58]]);
    // head with the lower horn hooking up to meet the upper one
    part(p,q=>{q.limb([[14,41+d],[11,45+d]],1,.6,'#8a4a20');q.ball(19,37+d,6,5.6,INK);q.limb(spline([[17,35+d],[10,34+d],[5,29+d],[4,21+d]]),3,1.1,INK);q.poly([[8,32+d],[9,28+d],[11,32+d]],INK[2]);q.path(spline([[13,33+d],[8,31+d],[5,26+d]]),INK[4]);});
    eye(p,18,37+d,2.2,2.4,{rim:'#0f0c18',glow:'#e8903c'});p.line(15,34+d,20,35+d,INK[4]);
    feeler(p,[[14,40+d],[9,42+d],[6,40+d]],'#6a2c18',{club:1.4,clubCol:'#c8642c'});
    p.outline();
  },
  mini(p,f){const d=f?1:0;for(const x of[6,9,12])p.line(x,11,x-1+d,14,'#1c1929');p.ball(11,8.5,4,3.4,'#b4a042');for(const[x,y]of[[11,7],[13,9],[10,10]])p.set(x,y,'#2a2428');p.ball(6.5,8,2.8,3,INK);
    p.path([[7,5],[5,3],[2,2],[1,3]],INK[2]);p.path([[7,6],[5,4]],INK[1]);p.path([[5,10],[3,10],[1,9],[1,8]],INK[2]);p.set(4,8,'#e8903c');p.set(5,8,'#fff');p.set(6,5,INK[4]);p.outline();},
  latin:'Dynastes hercules',size:'50–180 mm, horn included',
  fact:'Its armour tells the weather: olive gold on a dry day, black when the air is damp.',
});

// Glowworm (the New Zealand kind): slung in its silk hammock, lantern lit, sticky fishing lines hung out.
defBug('glowworm',{
  draw(p,f){
    const d=f?1:0,b=['#7a4c50','#a87468','#d0a088','#eccab0','#fce8d4'],t=['#1c6c7c','#2ca4a4','#54dcc8','#a4fce4','#f0fff8'];
    const path=spline([[57,14-d],[52,22],[43,27],[33,27],[24,23],[14,24+d]],false,12),N=13;
    for(let i=0;i<N;i++){
      const u=i/(N-1),[x,y]=along(path,u),r=lerp(5.4,8.2,Math.sin(Math.min(1,u*1.5)*Math.PI/2));
      part(p,q=>{q.ball(x,y,r*.8,r,i<3?t:i<5?['#3c7c7c','#6cac9c','#a0d4bc','#ccf0dc','#ecfcf0']:b,{rot:Math.atan2(along(path,u+.05)[1]-y,x-along(path,u+.05)[0]||.01)*-.6});if(i>=5&&i<N-1){q.set(x-1,y+r*.55,'#ffd8b0');q.clip();q.line(x-1,y-r,x-1,y-r*.6,'#a87468');q.unclip();}},.68);
    }
    // little hooked feet tucked under the chin
    part(p,q=>q.limb([[20,30+d],[18,34+d],[15,34+d]],1.4,.8,b));
    // head: a shiny brown cap and a hopeful look
    part(p,q=>{q.ball(12,25+d,7.6,7.2,ramp('#a05428'));q.clip();q.curve(4,22+d,11,16+d,19,20+d,'#6a2f18',2);q.unclip();q.set(9,20+d,'#fff');q.set(10,20+d,'#fff');q.limb([[6,31+d],[4,33+d]],1,.7,'#6a2f18');q.limb([[11,32+d],[10,34+d]],1,.7,'#6a2f18');});
    eye(p,8,25+d,2.6,3);eye(p,15,26+d,1.8,2.8);
    p.outline();
    // silk hammock and fishing lines strung with sticky beads (drawn after the outline so they stay fine)
    const silk='#4a9098';p.behind=true;p.line(0,12,20,33,silk);p.curve(16,31,38,40,63,22,silk);p.line(57,24,63,8,silk);p.behind=false;
    [[4,17,44],[22,34,56],[29,36,48],[36,36,61],[43,35,52],[50,32,58],[57,27,46]].forEach(([x,y0,y1],i)=>{const s=(f&&i%2)?1:0;p.behind=true;p.line(x,y0,x+s,y1,silk);p.behind=false;
      for(let y=y0+5+(i*3%4);y<=y1;y+=6){p.rect(x-1+s,y,2,3,'#7cecdc');p.set(x-1+s,y,'#fff');p.set(x+s,y+2,'#2c8490');p.set(x-1+s,y+3,'#2c8490');}});
    // lantern light, in dots because the screen is small
    p.behind=true;for(let y=0;y<34;y++)for(let x=38;x<64;x++){const r=Math.hypot(x-55,y-17);if(r<(f?15:13)&&(r<10?(x+y)%2===0:(x%2===0&&y%2===0)))p.set(x,y,'#9cf8e4');}p.behind=false;
  },
  mini(p,f){const d=f?1:0,b=ramp('#b88c6c');for(const[x,y]of[[5,13],[8,14],[11,12]]){p.line(x,9,x,y,'#4a9098');p.set(x,y,'#a4fce4');p.set(x,y-2,'#a4fce4');}
    [[13,4,1],[11,6,0],[9,7,0],[7,7,0]].forEach(([x,y,g])=>part(p,q=>q.ball(x,y,2.2,2.2,g?['#2ca4a4','#54dcc8','#a4fce4','#f0fff8']:b),.6));p.ball(4,7+d,2.6,2.4,'#a05428');p.rect(2,7+d,1,2,'#1c1220');p.set(5,7+d,'#1c1220');p.set(2,6+d,'#fff');p.outline();
    p.behind=true;for(const[x,y]of[[15,1],[10,2],[15,7],[12,1]])p.set(x,y,'#9cf8e4');p.behind=false;},
  latin:'Arachnocampa luminosa',size:'up to 40 mm',
  fact:'Hangs sticky fishing lines from cave ceilings and glows to bring in dinner. The hungrier it gets, the brighter it shines.',
});

// ═════════════════════════════ HIGH, HIGH, HIGH ═════════════════════════════

// Periodical cicada: seventeen years of patience, then red eyes, orange-veined glass wings and VOLUME.
defBug('cicada',{
  draw(p,f){
    const d=f?1:0,or=ramp('#f07a1c'),W={fill:'#f8ecc87c',edge:'#e8741c',vein:'#d8641c',sheenCol:'#ffffffb0'};
    const L=(pts,far)=>leg(p,pts,far?ramp('#b0501c'):or,far?1.4:2,far?.9:1.2,{foot:'#7a2c14',spines:far?0:'#7a2c14'});
    // far wing, peeking over the back
    wing(p,off([[30,22],[42,14],[54,17],[61,28],[58,36],[46,36],[34,31]],0,f?-3:0),Object.assign({veins:[off([[32,24],[46,19],[58,28]],0,f?-3:0)]},W,{fill:'#e8d8a8b0'}));
    L([[18,40],[9,41],[4,49],[3,52]],1);L([[27,43],[22,48],[19,55],[17,57]],1);L([[36,45],[43,49],[46,55],[45,57]],1);
    // abdomen, ringed in orange
    part(p,q=>{blob(q,[[32,28+d],[42,31+d],[51,39+d],[56,48+d],[51,52+d],[40,49+d],[31,43+d]],INK);repaint(q,INK,or,banding([30,33+d],[57,53+d],[[.3,.36],[.48,.54],[.66,.72],[.84,.9]],.02));});
    // chest: broad, black, with an orange collar
    part(p,q=>{blob(q,[[17,24+d],[22,16+d],[31,17+d],[39,25+d],[40,36+d],[34,43+d],[23,43+d],[16,36+d]],INK);q.clip();q.curve(33,17+d,41,27+d,36,42+d,'#f07a1c',1.6);q.curve(24,23+d,29,22+d,32,27+d,INK[4]);q.unclip();q.set(24,20+d,'#fff');q.set(25,20+d,'#fff');q.set(24,21+d,'#d8d4f0');});
    L([[33,42+d],[37,50],[33,56],[30,58]]);L([[26,42+d],[26,50],[19,56],[16,58]]);L([[19,40+d],[12,46],[9,55],[6,57]]);
    // head: wide and blunt, striped muzzle, eyes like brake lights
    bugEye(p,11,19+d,4,4,'#e8203c',{px:-1.4});
    part(p,q=>{blob(q,[[7,24+d],[11,19+d],[18,19+d],[22,26+d],[21,36+d],[15,40+d],[9,37+d],[6,31+d]],INK);for(let i=0;i<4;i++)q.line(8+i*.4,28+i*2.4+d,12+i*.2,29+i*2.4+d,'#f07a1c');});
    part(p,q=>bugEye(q,17.5,28+d,5.4,5.8,'#e8203c',{px:-1.6,py:.4}));
    p.line(8,21+d,4,16+d,INK[1]);p.line(12,37+d,13,43+d,INK[2]);
    // near wing: clear glass, orange leading
    const w=f?-4:0;
    wing(p,[[30,27],[42,24+w],[54,31+w],[61,43+w],[59,51+w],[47,49+w*.6],[35,41]],Object.assign({veins:[[[32,30],[46,30+w*.6],[59,42+w]],[[32,33],[46,38+w*.6],[58,48+w]],[[38,30],[42,36+w*.4],[41,44+w*.4]],[[48,31+w*.7],[50,38+w*.7],[49,47+w*.7]],[[55,36+w],[56,42+w],[55,48+w]]],sheen:[[[40,27+w*.6],[48,28+w*.6],[51,32+w*.7],[43,31+w*.6]]]},W));
    p.curve(31,38,46,48+w*.6,58,51+w,'#a83c10');
    p.outline();
    // the first chord
    if(f)for(const[x,y]of[[50,8],[54,4],[58,9]]){p.line(x,y,x+2,y-2,'#f8c840');}
  },
  mini(p,f){const d=f?1:0;for(const x of[5,8,10])p.line(x,11,x-1+d,14,'#f07a1c');p.ball(9,9,4,2.8,INK);p.ball(5,8,3,3,INK);
    p.poly(f?[[7,6],[12,2],[15,4],[12,8]]:[[7,6],[12,6],[15,10],[14,12],[9,10]],'#f8ecc8');p.path(f?[[7,6],[12,2],[15,4],[12,8],[7,7]]:[[7,6],[12,6],[15,10],[14,12],[9,10],[7,7]],'#e8741c');p.ball(3.5,7,1.6,1.6,'#e8203c');p.set(3,6,'#fff');p.ball(7,5,1,1,'#e8203c');p.outline();},
  latin:'Magicicada septendecim',size:'24–33 mm',
  fact:'Sits underground for 17 years, counting. Then the whole generation comes up within a few weeks of each other, and they are loud about it.',
});

// Eastern tent caterpillar: crawling out of the picture at you, white racing stripe, blue portholes, terrible hair.
defBug('tentcat',{
  draw(p,f){
    const b=['#14142a','#26263f','#3a3a58','#565680','#8c8cb4'],wave=i=>Math.sin(i*1.1+(f?1.6:0))*1.1,hairs=[];
    const path=spline([[55,24],[49,23],[42,28],[35,36],[25,42],[15,43]],false,12),N=11;
    for(let i=0;i<N;i++){
      const t=i/(N-1),[x,y0]=along(path,t),y=y0+wave(i),r=lerp(5,10,Math.pow(t,.8));
      // stubby gripping feet: soft prolegs behind, three hooked true legs in front
      if(i>1&&i!==5&&i!==6)part(p,q=>q.limb([[x+1,y+r*.6],[x-1,y+r+2.4+(i<5?0:1)]],i<6?2.2:1.8,i<6?1.8:.8,i<6?ramp('#7a5050'):INK));
      for(const[a,l]of[[-2.5,6],[-1.9,7],[-1.3,7],[-.6,6],[.2,5],[.9,5]])hairs.push([x,y,r,a,l]);
      part(p,q=>{q.ball(x,y,r*.86,r,b);q.clip();
        // white stripe over the spine
        q.ell(x-r*.12,y-r*.7,r*.5,r*.24,'#fff8e8');
        // amber line and a blue porthole on the flank
        q.line(x-r,y-r*.1,x+r,y-r*.18,'#f09a30');q.ell(x+r*.5,y+r*.3,1.2,Math.max(1,r*.22),'#3c9cf4');q.set(x+r*.5,y+r*.3-1,'#c8ecff');q.unclip();},.5);
    }
    // head: round, black, freshly combed (it did not help)
    const hy=44+wave(N);
    for(const[a,l]of[[-2.8,5],[-2.4,7],[-2,7],[-1.6,8],[-1.2,7],[-.8,7],[-.4,5]])hairs.push([14,hy,10,a,l]);
    part(p,q=>{q.ball(14,hy,10.4,10,b);q.clip();q.curve(14,hy-10,13,hy-5,14,hy-2,'#14142a');q.unclip();q.line(8,hy-7,10,hy-8,'#d8d8f8');q.set(8,hy-6,'#d8d8f8');});
    // wide-awake eyes with a pale ring so they shine out of a black face
    for(const[x,rx]of[[8.5,3.4],[18.5,3]]){p.ell(x,hy+.5,rx,3.8,'#fff4d8');eye(p,x-.4,hy+.7,rx-1,2.8);}
    p.path([[11,hy+6],[12,hy+7],[14,hy+7],[15,hy+6]],'#f8c8a0');p.rect(5,hy+5,2,1,'#f08080');p.rect(20,hy+5,2,1,'#f08080');
    p.outline();
    // hair last and behind everything, so it stays wispy
    p.behind=true;for(const[x,y,r,a,l]of hairs){const c=Math.cos(a),n=Math.sin(a);p.line(x+c*r,y+n*r,x+c*(r+l-1),y+n*(r+l-1),'#a8642c');p.set(x+c*(r+l),y+n*(r+l),'#f0b860');}p.behind=false;
  },
  mini(p,f){const b=['#14142a','#26263f','#3a3a58','#565680','#8c8cb4'],d=f?1:0;
    [[13,8],[10.5,8.5],[8,9.5]].forEach(([x,y0],i)=>{const y=y0+((i+d)%2?-1:0),r=2.4+i*.3;p.line(x,y+r,x-1,y+r+2,'#7a5050');part(p,q=>{q.ball(x,y,r*.9,r,b);q.rect(x-1,y-r,2,1,'#fff8e8');q.rect(x-1,y+.5,2,1,'#3c9cf4');},.6);});
    part(p,q=>q.ball(4.5,9.5,3.4,3.4,b));for(const ex of[1,5]){p.rect(ex,8,3,3,'#fff4d8');p.rect(ex+(ex<3?1:0),9,2,2,'#14142a');}p.set(4,12,'#f8c8a0');p.outline();
    p.behind=true;for(const[x,y]of[[14,3],[11,3],[8,4],[5,4],[2,5]])p.line(x,y,x-1,y-1,'#c87c34');p.behind=false;},
  latin:'Malacosoma americanum',size:'up to 55 mm',
  fact:'Lives with a couple of hundred brothers and sisters in a silk tent they enlarge together. They leave scent trails so nobody misses dinner.',
});

// Elephant beetle: a velvet boulder with a trunk. Shy, enormous, plays the drums.
defBug('elephant',{
  draw(p,f){
    const d=f?1:0,v=['#5a3820','#8c5c30','#b88448','#d8a868','#f0cc94'],k=INK;
    const L=(pts,far)=>leg(p,pts,far?INK.slice(0,3):INK,far?2.2:3,far?1.6:2.1,{foot:'#1c1929',spines:far?0:'#d8a868'});
    L([[14,44],[7,48],[4,56],[2,58]],1);L([[52,46],[60,49],[61,56],[59,58]],1);
    // wing cases: a wide barrel seen from the front corner
    part(p,q=>{blob(q,[[22,24+d],[30,13+d],[43,11+d],[55,18+d],[61,31+d],[60,44+d],[50,51+d],[34,51+d],[24,42+d]],v,{round:16});q.clip();
      q.path(spline([[36,11+d],[48,17+d],[56,28+d],[58,42+d]]),v[0]);
      for(const[x,y]of[[44,22],[50,30],[42,31],[53,38],[46,39],[40,44],[51,46],[35,18],[56,33],[47,14],[54,23]])q.line(x,y+d,x-1,y+2+d,v[1]);q.unclip();});
    // chest: a second boulder, with two short shoulder horns
    part(p,q=>{q.limb([[30,22+d],[27,13+d],[22,8+d]],4.4,1,k);});
    part(p,q=>{blob(q,[[10,33+d],[14,22+d],[24,17+d],[35,20+d],[41,31+d],[38,43+d],[27,49+d],[15,46+d]],v,{round:14});
      for(const[x,y]of[[20,26],[27,24],[33,30],[25,33],[31,38],[36,36],[22,41],[29,44]])q.line(x,y+d,x-1,y+2+d,v[1]);q.set(20,21+d,'#fff4d8');q.set(21,21+d,'#fff4d8');q.set(20,22+d,'#fff4d8');});
    part(p,q=>{q.limb([[20,28+d],[16,20+d],[11,15+d]],4.2,1,k);q.line(15,19+d,12,16+d,k[4]);});
    // near legs, thick as fence posts
    L([[48,48+d],[53,52],[49,57],[46,59]]);L([[36,48+d],[39,52],[34,57],[31,59]]);L([[25,46+d],[24,51],[17,57],[13,59]]);
    // head and the trunk: up, over, and forked at the tip
    part(p,q=>{q.ball(16,40+d,7.4,6.6,k);q.limb(spline([[12,38+d],[6,34+d],[4.4,24+d],[6,14+d],[9,6+d]]),4,1.5,k);q.limb([[8,8+d],[6,3+d]],1.3,.8,k);q.limb([[8,8+d],[13,4+d]],1.3,.8,k);q.poly([[4,28+d],[9,24+d],[6,31+d]],k[2]);
      q.path(spline([[9,34+d],[5,29+d],[4,21+d],[6,12+d]]),k[4]);q.set(4,24+d,'#fff');q.set(4,25+d,'#fff');});
    // face: gentle amber eye, worried brow, moustache of bristles
    eye(p,15,40+d,2.6,2.8,{glow:'#e09038'});p.line(12,36+d,18,38+d,k[4]);eye(p,9,41+d,1,1.8);
    for(const x of[10,12,14,16,18])p.line(x,46+d,x-1,48+d,'#e8b868');
    feeler(p,[[20,43+d],[23,47+d],[20,50+d]],k[1],{club:1.6,clubCol:'#d88838'});
    p.outline();
  },
  mini(p,f){const d=f?1:0,v=['#5a3820','#8c5c30','#b88448','#d8a868','#f0cc94'];for(const x of[5,8,12])p.rect(x-(d&&x%2?1:0),12,2,3,'#1c1929');p.ball(10,8,5,4.6,v);part(p,q=>q.ball(6.5,9,3.4,3.6,v));p.line(8,5,5,3,INK[1]);
    p.ball(4,10,2,2,INK);p.path([[3,10],[1,8],[1,4],[2,2]],INK[2]);p.set(0,2,INK[2]);p.set(3,1,INK[2]);p.set(4,9,'#fff');p.set(4,10,'#e09038');p.outline();},
  latin:'Megasoma elephas',size:'7–13 cm',
  fact:'Wears a coat of fine golden velvet that rubs off with age. If you meet a bald black one, call him sir.',
});

// Luna moth: moonlight on its way somewhere, seen from above, two long silk tails trailing out behind.
defBug('luna',{
  draw(p,f){
    const g=['#3f8f6c','#74c492','#a8e6b4','#ccf6ca','#f0ffe4'],m='#94304c',fur=['#b8a8a0','#dcd0c4','#f4ecdc','#fffaf0','#ffffff'],k=f?.84:1;
    // plan of one side of the moth: u = out along the wing, v = back along the body
    const N=q=>[25.5+q[0]*.72*k+q[1]*.42,26-q[0]*.42*k+q[1]*.5],F=q=>[25.5-q[0]*.5*k+q[1]*.42,26+q[0]*.44*k+q[1]*.5];
    const side=(T,t)=>{
      const S=(pts,c)=>spline(pts.map(T),c,7);
      const hind=[[2,2],[12,-1],[22,3],[25,10],[20,17],[16,23],[16,32],[18.5+t,41],[21+t,49],[17+t,52],[12.5+t*.5,42],[10,31],[8,21],[4,13]],fore=[[2,-4],[9,-13],[20,-20],[33,-22],[32,-13],[28,-4],[21,5],[10,7],[2,5]];
      part(p,q=>{q.gpoly(S(hind,true),g,{from:T([14,-2]),to:T([16,48])});q.clip();q.path(S([[24,3],[25,11],[19,18],[16,25]]),'#fff4b0');q.path(S([[4,5],[10,14],[13,28],[17+t,48]]),g[1]);q.unclip();},.5);
      part(p,q=>{q.gpoly(S(fore,true),g,{from:T([28,-22]),to:T([4,10])});q.clip();for(const v of[[[3,-3],[16,-10],[31,-16]],[[3,0],[15,-3],[29,-6]],[[3,3],[12,3],[23,3]]])q.path(S(v),g[1]);q.path(S([[33,-21],[31,-12],[27,-3],[20,6]]),'#fff4b0');q.unclip();q.path(S([[1,-5],[9,-13],[20,-20],[33,-22]]),m,2);q.path([T([19,-18]),T([18,-11])],m);},.5);
      // sleepy eyespots
      const e={m,y:'#ffe48c',k:'#3c1c38',w:'#ffffff'},a=T([17.5,-9]),b=T([14,8]);
      p.sprite(a[0]-2,a[1]-2,['.mmm.','mywym','mykkm','myyym','.mmm.'],e);p.sprite(b[0]-2,b[1]-1.5,['.mm.','mwkm','mykm','.mm.'],e);
    };
    side(N,f?-3:0);side(F,f?3:0);
    // body: a white fur coat
    part(p,q=>{[[36,39,2],[33.5,36,3],[31,33,3.8],[28.5,30,4.4]].forEach(([x,y,r])=>part(q,z=>z.ball(x,y,r,r,fur),.78));});
    part(p,q=>{q.ball(25.5,26,5.8,5.8,fur);tufts(q,[[30,29,2,1],[28,31,1,2],[31,26,1,0]],'#fffaf0');q.clip();q.curve(19,27,21,21,27,19,m,1.6);q.unclip();});
    // head, turned to look where it is going
    part(p,q=>{q.ball(18.5,19.5,5.2,5,fur);});
    eye(p,16,21,2,2,{glint:[-1,-1]});eye(p,20.5,16.5,1.4,1.4);p.set(13,19,'#d890a4');p.set(14,18,'#d890a4');
    p.outline();
    plume(p,[[15,16],[9,13],[3,14]],'#7a4a18','#dca040',2.8);plume(p,[[18,14],[15,8],[9,4]],'#7a4a18','#dca040',2.8);
  },
  mini(p,f){const up=['mmm..a....a..mmm','llmm..a..a..mmll','lellm.wwww.mllel','.llllmkwwkmllll.'],down=['.....a....a.....','..mmm.a..a.mmm..','mmlll.wwww.lllmm','lelllmkwwkmlllel'];
    p.sprite(0,1,[...(f?down:up),'.lllllwwwwlllll.','..ggglwwwwlggg..','...lllwwwwlll...','..lleglwwlgell..','..llll.ww.llll..','...lg......gl...','...gl......lg...','....g......g....'].concat(f?['...gg......gg...']:['....gg....gg....','.....g....g.....']),
      {m:'#94304c',l:'#b8f0c0',g:'#6cc08c',e:'#94304c',w:'#fffaf0',k:'#1c1220',a:'#c8902c'});p.outline();},
  latin:'Actias luna',size:'wingspan 8–11 cm',
  fact:'Those long tails spin as it flies and scramble bat sonar. The bat gets a mouthful of tail, the moth gets away.',
});

// Atlas moth: a rust-red cathedral window in flight, with a snake painted on each wingtip.
defBug('atlas',{
  draw(p,f){
    const r=['#5c1c1c','#8c3020','#bc4c28','#dc7038','#f09c58'],cream='#fbe4b4',ink='#4a1418',w=f?4:0;
    const W=(pts,from,to,paint)=>part(p,q=>{q.gpoly(spline(pts,true,7),r,{from,to});q.clip();paint(q);q.unclip();},.4);
    // white-edged band with a dark inner line, like the real wing
    const band=(q,pts,s=1)=>{q.path(spline(off(pts,-s,0)),ink);q.path(spline(pts),cream,1.5);};
    // a transparent wing window: the famous scaleless triangle
    const pane=(q,a,b,c)=>{q.poly([a,b,c],ink);const m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],k=v=>[lerp(v[0],m[0],.32),lerp(v[1],m[1],.32)];q.poly([k(a),k(b),k(c)],'#e4f8f0');};
    // hind wings
    W([[25,37],[14,36],[6,41],[3,49],[7,58],[17,57],[25,46]],[14,34],[10,62],q=>{q.path(spline([[1,46],[5,57],[19,60]]),'#f0a850',4);q.path(spline([[4,44],[7,54],[19,56]]),ink);band(q,[[11,36],[11,47],[21,51]]);pane(q,[14,45],[20,39],[20,46]);});
    W([[32,37],[46,35],[58,40],[62,49],[56,59],[43,58],[32,46]],[40,32],[56,62],q=>{q.path(spline([[64,46],[59,58],[42,61]]),'#f0a850',4);q.path(spline([[60,43],[57,54],[42,57]]),ink);band(q,[[52,35],[52,47],[39,53]],-1);pane(q,[41,40],[49,46],[40,48]);});
    // forewings: the tips hook over into cobra heads
    W([[24,29],[18,18+w],[11,9+w],[6,3+w],[2,3+w],[1,8+w],[3,13+w],[2,20+w],[4,31+w*.6],[13,38],[24,40]],[14,2],[14,46],q=>{q.path(spline([[2,14+w],[0,23+w],[5,34+w*.5],[14,40]]),'#f0a850',3.4);q.path(spline([[5,14+w],[4,24+w],[8,33+w*.5],[17,38]]),ink);band(q,[[8,7+w],[8,20+w],[17,38]]);band(q,[[18,18+w],[19,28],[22,38]]);pane(q,[11,27+w*.5],[16,19+w*.6],[17,29+w*.4]);});
    W([[32,29],[41,16+w],[50,7+w],[57,2+w],[61,2+w],[62,8+w],[60,13+w],[62,21+w],[59,33+w*.6],[47,39],[32,40]],[38,0],[56,48],q=>{q.path(spline([[62,14+w],[64,24+w],[58,36+w*.5],[46,41]]),'#f0a850',3.4);q.path(spline([[58,14+w],[59,24+w],[54,34+w*.5],[43,38]]),ink);band(q,[[53,6+w],[54,21+w],[42,38]],-1);band(q,[[40,18+w],[39,28],[35,38]],-1);pane(q,[42,20+w*.6],[51,27+w*.5],[43,31+w*.4]);});
    // the snakes: pale cheek, slit mouth, one dark eye each, looking outward
    p.ell(3.5,6+w,2.6,3,'#ffd890');p.rect(2,5+w,2,2,'#1c1220');p.set(2,5+w,'#fff');p.line(1,9+w,5,9+w,ink);p.line(6,3+w,8,7+w,'#e0402c');
    p.ell(59.5,5.5+w,2.8,3,'#ffd890');p.rect(59,4+w,2,2,'#1c1220');p.set(59,4+w,'#fff');p.line(58,9+w,62,8+w,ink);p.line(56,3+w,54,7+w,'#e0402c');
    // fat striped body and small rusty legs
    for(const q of[[[24,40],[19,44],[19,49]],[[26,43],[22,49],[23,54]],[[32,42],[37,46],[36,52]]])part(p,z=>z.limb(q,1.2,.8,'#8c3020'));
    part(p,q=>{blob(q,[[24,38],[30,36],[35,41],[34,50],[29,57],[25,51],[23,44]],['#8c3c1c','#c0602c','#e88840','#f8b468','#fcdc9c']);q.clip();for(const y of[42,46,50])q.curve(22,y,29,y+3,36,y-1,'#fff0d0',1.4);q.unclip();});
    part(p,q=>{blob(q,[[20,33],[22,26],[28,24],[34,27],[36,34],[32,41],[24,41]],r);tufts(q,[[23,40,-1,2],[27,41,0,2],[31,40,1,2]],'#dc7038');q.clip();q.curve(19,31,27,29,36,31,cream,1.6);q.unclip();});
    // head: small, old and unimpressed
    part(p,q=>{q.ball(24,24,6,5.6,r);tufts(q,[[21,19,-1,-1],[24,18,0,-1],[27,19,1,-1]],'#f09c58');});
    eye(p,20.5,24,2,2.6);eye(p,27.5,24.5,1.6,2.4);p.line(18,21,22,22,ink);p.line(26,22,29,21,ink);p.set(24,28,ink);p.set(25,28,ink);
    p.outline();
    plume(p,[[21,18],[18,13],[13,11]],'#6a3a14','#e8a840',2.6);plume(p,[[28,18],[32,12],[38,10]],'#6a3a14','#e8a840',2.6);
  },
  mini(p,f){const r=['#5c1c1c','#8c3020','#bc4c28','#dc7038'],w=f?2:0;
    p.poly([[7,9],[3,3+w],[0,1+w],[0,8],[3,12],[7,12]],r[2]);p.poly([[8,9],[12,3+w],[16,1+w],[16,8],[13,12],[8,12]],r[2]);p.poly([[7,11],[2,11],[3,15],[7,14]],r[1]);p.poly([[8,11],[14,11],[13,15],[8,14]],r[1]);
    p.path([[6,10],[3,8],[2,4+w]],'#fbe4b4');p.path([[9,10],[12,8],[13,4+w]],'#fbe4b4');p.set(0,2+w,'#f8c878');p.set(1,2+w,'#1c1220');p.set(15,2+w,'#f8c878');p.set(14,2+w,'#1c1220');p.set(4,11,'#d8eee8');p.set(11,11,'#d8eee8');
    p.ball(7.5,11,1.6,3,'#e88840');p.ball(7,7,1.8,1.8,r);p.set(6,7,'#1c1220');p.set(8,7,'#1c1220');p.set(6,6,'#fff');p.outline();},
  latin:'Attacus atlas',size:'wingspan up to 25 cm',
  fact:'Each wingtip carries a painting of a snake\'s head. When frightened it flaps slowly on the ground so that both snakes appear to be looking for you.',
});

// Orchid mantis: a pink and white blossom that has started paying attention.
defBug('orchid',{
  draw(p,f){
    const d=f?1:0,w=['#b4608c','#e898c0','#fccce0','#fff0f6','#ffffff'],pk=['#8c3478','#c0549c','#e884bc','#f8b0d4','#ffd8ea'],gr='#88b858';
    // a leg: slim shin, and a thigh hidden inside a petal
    const petal=(hip,knee,toe,far)=>{const r=far?pk:w,dx=knee[0]-hip[0],dy=knee[1]-hip[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,sg=ny>0?1:-1,at=(t,h)=>[hip[0]+dx*t+nx*h*sg,hip[1]+dy*t+ny*h*sg];
      part(p,q=>q.limb([knee,[lerp(knee[0],toe[0],.6),lerp(knee[1],toe[1],.55)],toe],1.3,.8,r));p.set(toe[0]-1,toe[1],r[1]);
      part(p,q=>{blob(q,[at(0,-1.4),at(.55,-2.4),at(1,-1.2),at(1.02,3),at(.72,8),at(.36,7.6),at(.06,2.6)],r,{round:7});q.path([at(.08,0),at(.95,0)],r[1]);});};
    petal([31,38+d],[15,43],[6,54],1);petal([38,37+d],[53,35],[61,47],1);
    // abdomen curled up like an opening bud
    part(p,q=>{const path=spline([[34,35+d],[43,34+d],[49,27+d],[50,18+d],[46,11+d]],false,12);for(let i=0;i<9;i++){const t=i/8,[x,y]=along(path,t),r=[5,7,8,8.4,8,7.2,6,4.6,3][i];part(q,z=>z.ball(x,y,r,r,w),.66);}q.set(47,20+d,'#e884bc');q.set(48,25+d,'#e884bc');q.set(44,30+d,'#e884bc');q.set(46,15+d,'#e884bc');});
    // slim neck-chest with a leaf-green collar
    part(p,q=>{q.limb([[36,37+d],[28,30+d],[20,24+d]],4.4,3,w);q.clip();q.line(21,27+d,24,22+d,gr,2);q.unclip();});
    // far arm
    part(p,q=>{q.limb([[21,25+d],[15,34+d]],2,1.6,pk);q.limb([[15,34+d],[7,29+d]],2,1.2,pk);});
    petal([32,40+d],[21,46],[17,57]);petal([38,40+d],[51,47],[55,57]);
    // near arm, folded as if deciding which guest to seat first
    part(p,q=>{q.limb([[24,27+d],[23,39+d]],2.4,2,w);});
    part(p,q=>{q.limb([[23,39+d],[15,36+d],[9,28+d]],3.6,1.8,w);for(const[x,y]of[[11,34],[13,37],[16,39]])q.set(x-1,y+d,'#c0549c');});
    part(p,q=>{q.limb([[9,28+d],[12,33+d],[17,35+d]],1.4,.8,pk);});
    // head: a neat triangle with pointed eyes and a tiny horn
    p.curve(12,12+d,7,4,2,5+d,'#c0549c');p.curve(16,11+d,16,3,11,1+d,'#c0549c');
    part(p,q=>{blob(q,[[8,13+d],[14,11+d],[21,13+d],[20,18+d],[14,24+d],[11,23+d],[8,18+d]],w);q.limb([[14,12+d],[14,8+d]],1.4,.6,w);});
    part(p,q=>{q.ball(8,14+d,3.2,4,pk,{rot:-.35});});part(p,q=>{q.ball(20.5,14+d,3,4.2,pk,{rot:.4});});
    p.rect(7,13+d,2,3,'#3c1438');p.set(7,13+d,'#fff');p.rect(20,14+d,2,3,'#3c1438');p.set(20,14+d,'#fff');
    p.line(12,21+d,14,21+d,'#c0549c');
    p.outline();
  },
  mini(p,f){const d=f?1:0,w=['#e898c0','#fcc4dc','#fff0f6','#ffffff'],pt=['#c05c98','#e884b4','#f8a8cc','#ffd0e4'];
    for(const[x,y,r]of[[11.5,9,2.4],[13,6.5,2.1],[12.5,4,1.6]])part(p,q=>q.ball(x,y+d,r,r,w),.55);
    p.path([[12,12],[14,13],[14-d,15]],'#e884b4');p.path([[5,12],[3,13],[3+d,15]],'#e884b4');
    part(p,q=>q.limb([[10,10+d],[6,8+d]],2,1.5,w),.55);
    part(p,q=>q.ball(6.5,12,2.3,1.8,pt),.5);part(p,q=>q.ball(11,12.5,2.3,1.7,pt),.5);
    p.path([[5,9+d],[3,11],[1,9]],'#f8a8cc');
    part(p,q=>{q.poly([[1,3+d],[8,3+d],[5,8+d],[4,8+d]],'#fff0f6');q.rect(1,3+d,2,2,'#a03c80');q.rect(6,3+d,2,2,'#a03c80');q.set(1,3+d,'#fff');q.set(6,3+d,'#fff');},.55);
    p.line(3,2+d,2,1+d,'#a03c80');p.line(5,2+d,6,1+d,'#a03c80');p.outline();},
  latin:'Hymenopus coronatus',size:'females 6–7 cm, males 2.5 cm',
  fact:'It does not hide in a flower, it is the flower. In one study it drew more insects than the real blooms nearby.',
});

// Thorn treehopper: ninety percent spike, ten percent insect, entirely convinced it is a rose bush.
defBug('treehopper',{
  draw(p,f){
    const d=f?1:0,g=['#4a7a20','#86b02c','#c0dc3c','#eaf46c','#fcffc4'],rd='#e0442c',or=ramp('#e8683c');
    const L=(pts,far)=>leg(p,pts,far?ramp('#a8442c'):or,far?1.4:1.9,far?.9:1.2,{foot:'#7a2418'});
    L([[21,48],[13,48],[7,54],[4,56]],1);L([[33,49],[29,53],[26,58],[24,59]],1);
    // folded wings poking out under the armour
    wing(p,off([[30,42],[44,40],[56,45],[61,51],[56,54],[44,53],[32,50]],0,d),{fill:'#e8c890d0',edge:'#8a5428',vein:'#a86c34',veins:[off([[34,46],[48,45],[60,50]],0,d),off([[34,49],[46,50],[57,52]],0,d)]});
    L([[42,50+d],[50,51],[52,57],[49,58]]);
    // the thorn: one continuous helmet from forehead to tail
    part(p,q=>{
      blob(q,[[9,39+d],[13,33+d],[20,29+d],[26,20+d],[30,9+d],[34,1+d],[36,3+d],[37,13+d],[40,26+d],[48,38+d],[60,47+d],[62,49+d],[54,49+d],[40,48+d],[26,48+d],[14,46+d]],g,{round:13});
      q.clip();
      // red pinstripes all run to the tip
      for(const l of[[[13,40],[22,31],[30,14],[35,1]],[[20,46],[28,35],[33,18],[35,2]],[[33,48],[35,36],[36,20],[35,4]],[[49,48],[41,37],[37,21],[36,5]]])q.path(spline(off(l,0,d)),rd,1.2);
      q.path(spline(off([[36,2],[38,14],[43,29],[61,48]],0,d)),'#e8902c',1.6);q.unclip();
      q.line(25,23+d,28,16+d,'#ffffff');q.set(31,6+d,'#fff');
    });
    // shoulder spur
    part(p,q=>q.limb([[24,38+d],[18,33+d],[14,30+d]],3,.7,g));
    L([[31,49+d],[35,53],[31,58],[28,59]]);L([[21,48+d],[16,53],[13,58],[10,59]]);
    // face peering out from under the hat
    part(p,q=>{blob(q,[[7,42+d],[12,39+d],[20,41+d],[22,47+d],[17,53+d],[11,53+d],[7,48+d]],['#6c9430','#9cc048','#cce470','#ecf8a4','#fcffdc']);q.line(12,51+d,15,51+d,rd);q.set(13,45+d,rd);q.set(13,47+d,rd);});
    part(p,q=>bugEye(q,8,44+d,3.4,3.8,'#e8442c',{px:-1}));part(p,q=>bugEye(q,19,45+d,3,3.6,'#e8442c',{px:-.8}));
    p.outline();
  },
  mini(p,f){const d=f?1:0,g=['#4a7a20','#86b02c','#c0dc3c','#eaf46c','#fcffc4'];for(const x of[5,8,11])p.line(x,12,x-1+d,14,'#c8502c');p.gpoly([[2,11],[5,7],[8,0],[10,0],[11,6],[15,12],[8,13]],g,{from:[3,4],to:[13,14]});p.path([[4,11],[7,6],[9,1]],'#e0442c');p.path([[9,12],[10,7],[9,2]],'#e0442c');
    p.ball(4,11.5,2.4,1.8,'#cce470');p.rect(2,11,2,1,'#e8442c');p.set(2,11,'#1c1220');p.set(5,11,'#1c1220');p.outline();},
  latin:'Umbonia crassicornis',size:'10–12 mm',
  fact:'Mom guards the nursery. If a wasp comes near, all the babies shake the branch at once and she storms over to deal with it.',
});

// ═════════════════════════════ HIVE MEADOW ═════════════════════════════

/** Bee/wasp abdomen: smooth cone from a to b through m, banded. o:{r:[r0,rm,r1], base, band, at:[[from,to]…], bend, sting} */
function gaster(p,path,radii,base,band,at,o={}){
  part(p,q=>{const P=spline(path,false,10),n=P.length-1;if(o.sting){const[a,b]=[P[n-3],P[n]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);q.limb([b,[b[0]+(b[0]-a[0])/l*o.sting,b[1]+(b[1]-a[1])/l*o.sting]],1.4,.4,o.stingCol||INK);}
    for(let i=0;i<=n;i++){const t=i/n,k=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(k)),r=lerp(radii[j],radii[j+1],k-j);q.ball(P[i][0],P[i][1],r,r,base);}
    // repaint band by nearest point on the spine, so stripes wrap round the curve
    const near=(x,y)=>{let b=1e9,bi=0;for(let i=0;i<=n;i++){const d=(x-P[i][0])**2+(y-P[i][1])**2;if(d<b){b=d;bi=i;}}return[bi/n,Math.sqrt(b)];};
    repaint(q,base,band,(x,y)=>{const[t,d]=near(x,y);const u=t+(o.bend||0)*d*d/100;return at.some(s=>u>=s[0]&&u<s[1]);});
    if(o.paint)o.paint(q);},.4);
}
/** A pair of clear bee wings on the near side. b = base, tip lists for frame 0/1. */
function glassWings(p,big,small,o={}){const W=Object.assign({fill:'#e4f4ffb0',edge:'#7c98b4',vein:'#94b0c8',sheenCol:'#ffffffd0'},o);if(small)wing(p,small.pts,Object.assign({},W,{veins:small.veins||[]}));wing(p,big.pts,Object.assign({},W,{veins:big.veins||[],sheen:big.sheen||[]}));}

// Honeybee: amber and brown, airborne, saddlebags stuffed with pollen.
defBug('honeybee',{
  draw(p,f){
    const d=f?1:0,a=ramp('#f0a02c'),k=['#2a1418','#3c1e1c','#582c20','#784428','#a06a3c'],fz=['#7a4a1c','#b87828','#e4a840','#f8d078','#fff0b8'];
    // far wings
    wing(p,f?[[30,24],[21,16],[10,13],[5,17],[11,24],[24,28]]:[[31,23],[23,12],[21,2],[28,1],[35,10],[36,20]],{fill:'#d0e4f0b0',edge:'#7c98b4'});
    for(const q of[[[23,39],[15,41],[12,49],[10,51]],[[29,41],[25,48],[25,55],[22,57]],[[37,40],[44,45],[45,53],[43,56]]])leg(p,off(q,0,d),k.slice(0,3),1.3,.9,{foot:'#2a1418'});
    // abdomen, five bands
    gaster(p,off([[37,33],[46,37],[52,45],[54,53]],0,d),[7,9.4,8.4,5,1.6],a,UMBER,[[.2,.3],[.42,.54],[.65,.78],[.88,1.1]],{bend:.04,sting:2});
    // near legs; the hind one carries a fat ball of pollen
    leg(p,off([[26,42],[21,49],[17,56],[14,58]],0,d),k,1.6,1,{foot:'#2a1418'});leg(p,off([[32,42],[31,51],[28,58],[25,60]],0,d),k,1.6,1,{foot:'#2a1418'});
    leg(p,off([[38,41],[42,50],[38,58],[35,60]],0,d),k,1.9,1.3,{foot:'#2a1418'});part(p,q=>q.ball(41,53+d,3.6,4,['#c06410','#f08c18','#ffb830','#ffdc60','#fff4a8']));
    // fuzzy chest
    part(p,q=>{q.ball(30,32+d,11,10.4,fz);tufts(q,[[22,24,-1,-2],[26,21,-1,-2],[31,20,0,-2],[36,22,1,-2],[40,27,2,-1],[40,38,2,2],[34,42,0,2],[27,42,-1,2],[21,39,-2,2]].map(t=>[t[0],t[1]+d,t[2],t[3]]),'#e4a840');
      for(const[x,y]of[[27,27],[32,26],[36,31],[30,33],[25,34],[34,37],[29,39]]){q.set(x,y+d,fz[4]);q.set(x+1,y+1+d,fz[1]);}q.ball(33,28+d,4,3,k);});
    // antennae and head
    p.path(off([[13,27],[8,20],[4,21]],0,d),k[1],1.4);p.path(off([[18,25],[16,17],[11,15]],0,d),k[1],1.4);
    part(p,q=>{blob(q,off([[8,33],[11,27],[17,24],[23,28],[24,36],[20,42],[13,43],[9,39]],0,d),k);tufts(q,[[14,25+d,-1,-2],[18,24+d,0,-2],[21,26+d,1,-2]],'#e4a840');q.ell(14,29+d,2,1.4,'#c89040');q.ell(12,39+d,2.4,1.6,'#e4a840');q.limb([[11,42+d],[10,45+d]],1,.6,'#a84c28');});
    eye(p,17.5,33+d,3.4,4.6);eye(p,9.5,32+d,1.8,3.2);
    // near wings
    glassWings(p,f?{pts:[[34,26],[44,17],[55,15],[62,20],[57,27],[44,31]],veins:[[[36,26],[46,21],[60,20]],[[37,28],[47,26],[56,25]]],sheen:[[[44,20],[52,17],[55,19],[46,23]]]}:{pts:[[34,26],[38,14],[48,4],[56,3],[57,10],[49,20],[39,28]],veins:[[[36,25],[44,14],[55,5]],[[37,27],[46,18],[54,11]]],sheen:[[[41,14],[48,7],[51,8],[44,16]]]},
      {pts:f?[[38,29],[48,28],[55,31],[50,35],[41,34]]:[[39,28],[48,21],[55,20],[53,26],[43,32]]});
    p.outline();
  },
  mini(p,f){const k='#45241f';p.poly(f?[[8,7],[13,4],[15,6],[10,9]]:[[7,7],[9,1],[12,0],[12,4],[10,8]],'#e4f4ff');for(const x of[6,9])p.line(x,11,x-1,14,k);p.ball(11.5,10,3.4,2.8,'#f0a02c');p.rect(11,8,1,5,k);p.rect(13,8,1,5,k);p.ball(7.5,8.5,2.8,2.8,'#e4a840');p.ball(4,9,2.2,2.4,k);p.set(3,9,'#fff');p.line(3,6,1,5,k);p.set(9,13,'#ffb830');p.set(8,13,'#ffb830');p.outline();},
  latin:'Apis mellifera',size:'12–15 mm',
  fact:'Gives directions by dancing. In experiments it has also grasped the idea of zero, which took people a surprisingly long time.',
});

// Yellow jacket: airborne, furious, business end first.
defBug('yellowjacket',{
  draw(p,f){
    const d=f?1:0,y=['#a86410','#e8a010','#ffcc1c','#ffe860','#fffcc0'],k=INK,lg=ramp('#f0b020');
    // far wing
    wing(p,f?[[30,18],[21,11],[8,7],[4,10],[10,16],[24,23]]:[[31,18],[25,8],[24,1],[30,0],[35,7],[36,16]],{fill:'#e8d0a0b0',edge:'#8a6434'});
    // far legs, claws out
    for(const q of[[[20,28],[11,30],[5,36],[3,40]],[[26,31],[22,39],[16,43],[14,46]],[[33,31],[38,41],[34,49],[35,52]]])leg(p,off(q,0,d),ramp('#b87c18'),1.3,.8,{foot:'#7a4a14'});
    // abdomen whips round underneath to point the sting at you
    gaster(p,off([[37,25],[46,29],[52,38],[48,49],[37,54],[27,55]],0,d),[2,7,9.4,8.8,6,2.4],y,BAND,[[-1,.13],[.24,.33],[.42,.51],[.6,.69],[.78,.86]],{bend:-.03,sting:9+(f?1:0),stingCol:['#5a3a30','#8a5a48','#d8b8a0','#fff0e0','#ffffff'],
      paint:q=>{for(const[x,Y]of[[47,30],[50,36.5],[49,43],[44,48.5]]){q.ell(x,Y+d,.9,.9,'#1c1929');}}});
    // chest: black with yellow shoulder flashes
    part(p,q=>{q.ball(29,23+d,9.4,8.4,k);q.clip();q.curve(20,18+d,25,15+d,31,14+d,'#ffcc1c',2);q.ell(37,21+d,1.6,2.4,'#ffcc1c');q.ell(33,28+d,2,1.2,'#ffcc1c');q.unclip();q.set(26,19+d,'#fff');q.set(27,19+d,'#c8c8e8');});
    // near legs
    for(const q of[[[24,30],[15,35],[9,43],[6,46]],[[29,31],[28,41],[21,47],[19,50]],[[34,30],[43,37],[41,46],[43,49]]])leg(p,off(q,0,d),lg,1.6,1,{foot:'#7a4a14'});
    // antennae
    p.path(spline(off([[12,15],[8,8],[2,7]],0,d)),k[1],1.6);p.path(spline(off([[17,13],[15,5],[9,2]],0,d)),k[1],1.6);
    // head: yellow mask, black crown, a brow that has heard your excuse
    part(p,q=>{blob(q,off([[7,20],[10,14],[17,12],[22,16],[23,23],[19,29],[13,31],[8,27]],0,d),y);q.clip();q.poly(off([[5,10],[24,8],[25,16],[15,18],[12,22],[10,17],[6,17]],0,d),k[1]);q.unclip();q.set(17,14+d,k[4]);q.set(18,14+d,k[4]);});
    eye(p,17.5,22+d,3,4);eye(p,8.5,22+d,1.4,2.8);p.line(13,17+d,20,18+d,'#ffcc1c');p.line(14,18+d,17,19+d,'#ffcc1c');p.set(12,25+d,k[1]);p.set(13,26+d,k[1]);
    part(p,q=>{q.limb([[14,30+d],[10,32+d],[8,30+d]],1.3,.7,'#8a4a14');q.limb([[17,30+d],[14,33+d],[11,33+d]],1.3,.7,'#8a4a14');});
    // near wing, narrow and quick
    glassWings(p,f?{pts:[[31,20],[42,10],[54,7],[62,10],[58,16],[44,23]],veins:[[[33,20],[44,14],[60,11]],[[34,22],[46,18],[57,15]]],sheen:[[[42,13],[52,9],[55,11],[44,16]]]}:{pts:[[31,20],[39,9],[50,2],[60,1],[59,7],[49,15],[38,22]],veins:[[[33,19],[44,10],[58,3]],[[35,21],[46,13],[57,7]]],sheen:[[[42,10],[51,4],[54,5],[45,12]]]},
      null,{fill:'#f4dca4b8',edge:'#a06c2c',vein:'#c08c44'});
    p.outline();
  },
  mini(p,f){const k='#1c1929';p.poly(f?[[7,6],[12,3],[14,5],[9,8]]:[[7,6],[10,0],[13,0],[12,4],[9,7]],'#f4e4b8');p.path([[6,9],[4,12]],'#f0b020');p.path([[8,9],[7,13]],'#f0b020');p.limb([[10,7],[13,9],[13,12],[10,14]],2.2,1.6,'#ffcc1c');p.rect(11,7,1,3,k);p.line(12,11,15,10,k);p.line(11,12,13,14,k);p.set(8,14,'#fff0e0');p.set(7,14,'#fff0e0');
    p.ball(8,7,2.4,2.2,INK);p.ball(4,7,2.4,2.4,'#ffcc1c');p.rect(3,4,3,1,k);p.rect(3,7,1,2,k);p.set(5,7,k);p.line(3,4,1,3,k);p.outline();},
  latin:'Vespula germanica',size:'12–17 mm',
  fact:'Chews wood into pulp and builds its nest out of paper. Wasps were in the paper business millions of years before we were.',
});

// Hornet: twice the wasp, half the temper. Planted on six rust-red legs, jaws like garden shears.
defBug('hornet',{
  draw(p,f){
    const d=f?1:0,y=['#a8580c','#e89410','#fcc028','#ffe068','#fff8b8'],c=['#2c0c10','#541c18','#843020','#b4502c','#dc8850'],lg=ramp('#a84420');
    const L=(pts,far)=>leg(p,pts,far?ramp('#743018'):lg,far?1.6:2.2,far?1.1:1.4,{foot:far?'#54200f':'#d88838',spines:far?0:'#541c18'});
    L([[21,38],[11,38],[5,50],[2,53]],1);L([[31,42],[30,49],[25,55],[23,57]],1);L([[37,40],[50,44],[55,54],[59,57]],1);
    // abdomen: chestnut first ring, then yellow with dripping brown bands
    gaster(p,off([[36,35],[43,33],[50,37],[55,45],[57,52]],0,d),[2.4,9,10,7.6,2.4],y,['#2c0c10','#421418','#5c1e1c','#7c2c20','#a04428'],[[-1,.22],[.36,.43],[.54,.6],[.7,.76],[.86,.92]],{bend:.03,sting:2,
      paint:q=>{for(const[x,Y]of[[47,33],[44,40],[52,36],[50,44],[56,42],[54,49]]){q.ell(x,Y+d,1,1.3,'#541c18');}}});
    // chest, armoured and brown
    part(p,q=>{q.ball(30,32+d,11,10.4,c);q.clip();q.curve(24,24+d,31,22+d,39,28+d,'#dc8850',1.4);q.curve(26,30+d,31,28+d,37,32+d,'#541c18');q.unclip();q.set(26,26+d,'#ffe8d0');q.set(27,26+d,'#ffe8d0');q.set(26,27+d,'#ffe8d0');});
    // amber wings folded down the back
    glassWings(p,{pts:off([[31,23],[41,15],[52,16],[61,25],[59,31],[49,32],[37,30]],0,f?-2:0),veins:[off([[33,24],[46,19],[59,26]],0,f?-2:0),off([[34,27],[48,24],[58,30]],0,f?-2:0),off([[43,17],[45,24],[44,30]],0,f?-2:0),off([[52,17],[53,25],[52,31]],0,f?-2:0)],sheen:[off([[39,19],[48,17],[52,19],[42,22]],0,f?-2:0)]},null,{fill:'#f0b45cb8',edge:'#94501c',vein:'#b06c28'});
    L([[36,41+d],[45,46],[46,55],[50,58]]);L([[29,42+d],[31,49],[34,56],[31,59]]);L([[23,40+d],[17,46],[15,56],[11,59]]);
    // elbowed antennae
    p.path(off([[14,17],[12,8],[3,6]],0,d),'#843020',2.2);p.path(off([[20,16],[21,6],[13,2]],0,d),'#843020',2.2);p.path(off([[10,8],[3,6]],0,d),'#541c18',1);
    // head: broad orange mask
    part(p,q=>{blob(q,off([[4,26],[7,19],[14,16],[22,18],[26,25],[24,33],[18,39],[10,39],[5,34]],0,d),y);q.clip();q.poly(off([[2,14],[28,12],[29,26],[25,30],[21,22],[15,21],[11,22],[7,21],[3,24]],0,d),'#b4502c');q.poly(off([[14,17],[18,17],[17,23],[13,23]],0,d),'#843020');q.unclip();q.set(12,18+d,'#ffe0c0');q.set(13,18+d,'#ffe0c0');});
    // comma-shaped eyes, thoughtful rather than cross
    eye(p,20,28+d,3.2,4.8,{rim:'#2c0c18'});eye(p,8,28+d,2.2,4,{rim:'#2c0c18'});
    p.line(15,23+d,22,21+d,'#541c18');p.line(16,24+d,20,23+d,'#541c18');p.line(5,23+d,10,24+d,'#541c18');p.set(12,31+d,'#a8580c');p.set(14,31+d,'#a8580c');
    // jaws like garden shears
    part(p,q=>{q.limb([[9,37+d],[6,40+d],[9,43+d]],1.6,.5,c);});part(p,q=>{q.limb([[16,37+d],[17,41+d],[12,43+d]],1.7,.5,c);});
    p.outline();
  },
  mini(p,f){const d=f?1:0;for(const x of[5,8,11])p.path([[x,10],[x-1,12],[x-2+d,14]],'#a84420');p.ball(12,9,3.4,3,'#fcc028');p.rect(11,7,1,5,'#541c18');p.rect(13,7,1,5,'#541c18');p.ball(8,8.5,2.8,2.8,'#843020');p.poly([[7,6],[11,3-d],[15,5-d],[15,7-d],[9,8]],'#f0c078');p.ball(4,8.5,3,3,'#fcc028');p.rect(2,5,5,2,'#b4502c');p.rect(2,8,1,2,'#2c0c18');p.rect(5,8,1,2,'#2c0c18');p.set(2,8,'#fff');p.line(4,4,1,2,'#843020');p.set(2,12,'#843020');p.outline();},
  latin:'Vespa crabro',size:'18–35 mm',
  fact:'One of the few wasps that works nights. Up close it is a good deal calmer than its reputation, provided you leave its nest alone.',
});

// Queen bee: longer, calmer and shinier than her daughters, in a fur ruff, wearing the beekeeper's blue dot like a sapphire.
defBug('queenbee',{
  draw(p,f){
    const d=f?1:0,a=['#7c300c','#b85c10','#ec941c','#ffbc40','#ffe48c'],k=['#2a1418','#3c1e1c','#582c20','#784428','#a06a3c'],fz=['#8a5418','#cc8c28','#f4bc48','#ffe088','#fffad0'],lg=ramp('#d8761c');
    const L=(pts,far)=>leg(p,pts,far?ramp('#944814'):lg,far?1.4:1.9,far?.9:1.2,{foot:far?'#5a2c10':'#7a3c14'});
    L([[19,34],[10,36],[6,48],[3,52]],1);L([[28,38],[26,47],[22,54],[20,56]],1);L([[36,37],[47,44],[45,54],[48,57]],1);
    // the long golden train
    gaster(p,off([[34,31],[41,30],[48,35],[54,44],[58,56]],0,d),[6,9.4,9.8,7.6,2],a,UMBER,[[.13,.19],[.33,.39],[.53,.59],[.73,.79],[.91,1.1]],{bend:.05,
      paint:q=>{q.path(spline(off([[41,24],[48,27],[53,33],[57,41]],0,d)),'#fff4c0');}});
    // short wings, folded like a cape: they only reach halfway
    glassWings(p,{pts:off([[29,20],[38,13],[49,15],[55,23],[52,28],[42,28],[33,27]],0,f?-1:0),veins:[off([[31,21],[42,17],[53,23]],0,f?-1:0),off([[32,24],[43,22],[51,27]],0,f?-1:0),off([[42,14],[43,21],[42,27]],0,f?-1:0)],sheen:[off([[36,17],[44,15],[48,17],[39,20]],0,f?-1:0)]},{pts:off([[33,27],[43,27],[49,31],[45,35],[36,33]],0,f?-1:0)},{fill:'#f8f0d0b8',edge:'#b88830',vein:'#cca850'});
    L([[34,37+d],[41,47],[37,56],[40,58]]);L([[28,38+d],[31,48],[28,57],[25,59]]);L([[22,36+d],[17,45],[15,56],[11,58]]);
    // chest and ruff
    part(p,q=>{q.ball(28,28+d,9.4,9,k);q.ell(34,24+d,2.8,2.6,'#1c50a8');q.ell(33.6,23.6+d,1.8,1.6,'#4ca8ff');q.set(33,23+d,'#ffffff');});
    part(p,q=>{const R=[[25,17],[28,21],[27,26],[29,30],[27,33],[28,38],[24,37],[22,40],[19,37],[16,37],[16,32],[15,27],[18,20],[22,17]];blob(q,off(R,0,d),fz);for(const[x,Y]of[[26,21],[27,27],[26,33],[21,36]]){q.set(x,Y+d,fz[1]);q.set(x-1,Y+1+d,fz[1]);}});
    // antennae held high
    p.path(spline(off([[12,13],[9,6],[3,5]],0,d)),k[1],1.5);p.path(spline(off([[18,11],[17,4],[11,1]],0,d)),k[1],1.5);
    // head: dark, heart-shaped, gold brow
    part(p,q=>{blob(q,off([[6,19],[9,12],[15,9],[21,11],[25,17],[23,25],[17,31],[12,30],[8,26]],0,d),k);q.clip();q.ell(14,11+d,5,2.6,'#f4bc48');q.ell(13,28+d,3,2.4,'#f4bc48');q.unclip();tufts(q,[[11,10+d,-1,-2],[14,9+d,0,-3],[17,9+d,1,-2]],'#ffe088');q.set(12,10+d,'#fffad0');q.set(13,10+d,'#fffad0');});
    // half-lidded: she has already forgiven you
    eye(p,18.5,20+d,3.4,4.4);eye(p,9.5,20+d,2,3.6);p.line(15,16+d,21,17+d,'#a06a3c');p.line(8,16+d,11,16+d,'#a06a3c');p.line(22,17+d,24,15+d,'#1c1220');
    p.set(12,27+d,'#a84c28');p.set(13,28+d,'#a84c28');p.set(14,27+d,'#a84c28');
    p.outline();
  },
  mini(p,f){const d=f?1:0,k='#45241f';for(const x of[5,8,10])p.line(x,11,x-1+d,14,'#d8761c');p.limb([[9,7],[12,9],[14,13]],3,1.4,['#cc6c10','#f4a020','#ffcc50','#fff0a8']);p.line(11,6,10,11,k);p.line(14,8,12,12,k);p.poly([[8,5],[12,3-d],[14,6-d],[10,7]],'#fff8dc');p.ball(7,8,2.6,3,'#f4bc48');p.set(8,5,'#4ca8ff');p.ball(4,6,2.6,2.6,k);p.rect(3,3,3,1,'#ffe088');p.set(4,2,'#ffe088');p.set(3,6,'#fff');p.set(5,6,'#1c1220');p.outline();},
  latin:'Apis mellifera, queen',size:'18–22 mm',
  fact:'Can lay 1,500 eggs a day, more than her own weight. Beekeepers mark her with a dab of paint so they can find her in the crowd.',
});

// Crab spider: lemon yellow, arms flung wide. It is either a hug or it isn't.
defBug('crabspider',{
  draw(p,f){
    const y=['#a8700c','#e0a410','#fcd020','#ffe95c','#fff8ac'],pk='#e43c64',d=f?1:0,up=f?-2:0;
    const L=(pts,th,sh)=>leg(p,pts,y,th,sh,{foot:'#c88c10'});
    // back legs: short, for holding on
    L([[24,44],[17,46],[15,55],[12,57]],1.5,1);L([[40,44],[48,46],[50,55],[53,57]],1.5,1);
    L([[27,47],[23,51],[23,57],[20,59]],1.6,1);L([[37,47],[42,51],[42,57],[45,59]],1.6,1);
    // abdomen: a fat flower bud with two raspberry stripes
    part(p,q=>{blob(q,off([[32,9],[42,11],[52,19],[54,28],[47,36],[34,39],[22,36],[15,28],[17,18],[24,11]],0,d),y);q.clip();
      q.path(spline(off([[21,13],[17,22],[21,31],[28,36]],0,d)),pk,2.6);q.path(spline(off([[46,13],[51,22],[47,32],[41,36]],0,d)),pk,2.6);
      for(const[x,Y]of[[30,17],[38,17],[29,24],[39,24],[34,29]])q.ell(x,Y+d,1,1,'#e4ac14');q.unclip();q.rect(25,14+d,3,2,'#fff');q.set(24,16+d,'#fff');});
    // chest and face, tilted toward the enemy
    part(p,q=>{blob(q,off([[19,38],[24,32],[32,30],[40,33],[43,40],[39,47],[31,50],[23,48],[19,43]],0,d),y);q.clip();q.curve(19,42,22,34,28,30,'#a8c038',1.6);q.curve(43,42,41,35,36,31,'#a8c038',1.6);q.unclip();});
    // the great arms, opened like a crab's
    L(off([[38,36],[50,24],[59,17],[62,11]],0,up),2.4,1.7);L([[40,41],[54,33+up],[61,45+up],[60,49+up]],2.4,1.6);
    L(off([[24,36],[12,23],[4,15],[1,9]],0,up),2.4,1.7);L([[22,41],[9,32+up],[3,44+up],[4,48+up]],2.4,1.6);
    // eight eyes on a pale bandit mask
    p.ell(28.5,38+d,7,2.8,'#fffdf0');
    eye(p,25,38.5+d,2.2,2.4,{rim:'#3c1020'});eye(p,32,38.5+d,2.2,2.4,{rim:'#3c1020'});
    for(const[x,Y]of[[22,35],[27,34],[31,34],[36,35],[21,39],[36,39]]){p.set(x,Y+d,'#3c1020');}
    // fangs, politely folded, and stubby palps
    part(p,q=>q.limb([[23,44+d],[20,47+d],[21,50+d]],1.5,1,y));part(p,q=>q.limb([[34,45+d],[36,48+d],[34,51+d]],1.5,1,y));
    part(p,q=>{q.limb([[27,44+d],[26,48+d]],1.6,.7,pk);q.limb([[31,44+d],[31,48+d]],1.6,.7,pk);});
    p.outline();
  },
  mini(p,f){const y='#fcd82c',u=f?-1:0;p.path([[6,9],[3,6+u],[1,3+u]],y);p.path([[6,10],[2,9+u],[1,12+u]],y);p.path([[10,9],[13,6+u],[15,3+u]],y);p.path([[10,10],[14,9+u],[15,12+u]],y);p.path([[6,12],[5,14]],'#e4ac14');p.path([[10,12],[11,14]],'#e4ac14');
    p.ball(8,6,3.6,3.2,['#e4ac14','#fcd82c','#fff078','#fffdd4']);p.line(5,5,6,8,'#e43c64');p.line(11,5,10,8,'#e43c64');part(p,q=>q.ball(8,10.5,2.8,2.2,['#e4ac14','#fcd82c','#fff078']));p.set(7,10,'#3c1020');p.set(9,10,'#3c1020');p.set(7,12,'#e43c64');p.set(8,12,'#e43c64');p.outline();},
  latin:'Misumena vatia',size:'4–10 mm',
  fact:'Turns white on white flowers and yellow on yellow ones. Going yellow can take her a couple of weeks, so she thinks hard before moving house.',
});

// Hummingbird hawk-moth: stands still in mid-air while everything else about it is a blur.
defBug('hawkmoth',{
  draw(p,f){
    const d=f?1:0,b=['#3c302c','#64524a','#8c7868','#b4a08c','#dcccb4'],o=['#a83c10','#dc6418','#f88c28','#ffb450','#ffdc90'],wht='#fffaf0';
    const fore=(pts,from,to,lines)=>part(p,q=>{q.gpoly(spline(pts,true,7),b,{from,to});q.clip();for(const l of lines)q.path(spline(l),'#3c302c');q.unclip();},.45);
    const hind=(pts,from,to)=>part(p,q=>q.gpoly(spline(pts,true,7),o,{from,to}),.45);
    // far wings
    if(f){fore([[24,28],[16,35],[10,45],[8,54],[13,55],[21,46],[29,34]],[10,30],[22,54],[[[13,40],[16,44],[22,44]]]);}
    else{hind([[30,20],[26,12],[29,7],[35,10],[36,18]],[26,8],[36,20]);fore([[27,20],[19,11],[12,2],[17,0],[25,4],[32,11],[34,19]],[14,0],[32,20],[[[17,7],[21,7],[25,3]],[[24,14],[28,12],[31,9]]]);}
    // tail fan: black and white like a badminton shuttlecock
    part(p,q=>{q.poly([[48,36+d],[62,40+d],[61,46+d],[56,51+d],[51,52+d],[44,43+d]],'#2c2428');q.poly([[53,37+d],[62,40+d],[61,43+d],[52,40+d]],wht);q.poly([[46,44+d],[52,46+d],[54,52+d],[50,52+d]],wht);q.line(54,43+d,59,47+d,'#64524a');});
    // body: plush, white underneath, chequered flank
    part(p,q=>{blob(q,off([[19,20],[26,16],[35,19],[45,28],[52,37],[51,43],[45,45],[35,41],[25,35],[18,28]],0,d),b);
      repaint(q,b,['#a89c98','#ccc0b8','#ece4d8','#fffaf0','#ffffff'],(x,y)=>(y-d-28)>(x-18)*.42+1.5-Math.abs(((x+y)%4)-2)*.3);
      q.clip();for(const[x,y]of[[39,36],[44,40]]){q.ell(x,y+d,2.2,2,'#2c2428');}q.ell(41.5,38.5+d,1.2,1.6,wht);q.unclip();tufts(q,[[29,17+d,1,-2],[33,18+d,1,-1],[24,36+d,-1,2],[28,38+d,0,2]],'#b4a08c');});
    // tucked-up legs
    for(const q of[[[24,34],[21,39],[24,42]],[[28,36],[26,42],[29,45]],[[32,38],[32,44],[35,46]]])p.path(off(q,0,d),'#8c7868',1.4);
    // head: big shiny eye, white bib
    part(p,q=>{q.ball(16,22+d,7,6.4,b);q.clip();q.ell(15,28+d,6,2.6,wht);q.unclip();});
    eye(p,14,22+d,3.2,3.2,{glint:[-2,-2]});
    p.path(spline(off([[15,16],[11,9],[4,5]],0,d)),'#3c302c',1.6);p.path(spline(off([[19,16],[17,9],[11,3]],0,d)),'#3c302c',1.6);
    // near wings
    if(f){hind([[34,28],[42,37],[46,46],[41,50],[34,44],[30,34]],[38,30],[38,50]);fore([[28,25],[33,38],[33,50],[29,61],[23,58],[21,46],[22,34]],[34,26],[22,60],[[[33,36],[28,38],[22,37]],[[33,45],[28,49],[21,47]],[[32,53],[28,56]]]);}
    else{hind([[33,24],[39,13],[47,9],[51,14],[48,22],[39,29]],[38,10],[46,28]);fore([[27,24],[31,13],[42,4],[55,0],[61,2],[56,10],[46,17],[35,26]],[36,2],[52,20],[[[37,8],[40,13],[45,17]],[[44,4],[48,9],[53,12]],[[51,2],[54,5],[58,7]]]);}
    p.outline();
    // the famous tongue, longer than the rest of it, drawn fine
    p.path(spline(off([[10,25],[5,27],[2,33],[4,41],[9,44]],0,d)),'#5a3a20');p.path(spline(off([[9,25],[4,27],[1,33],[3,41],[9,45]],0,d)),'#d89848');
    // hum
    p.behind=true;const H=(q)=>p.path(spline(q),'#fffaf0');if(f){H([[14,50],[18,56],[24,60]]);H([[38,52],[40,56],[38,61]]);}else{H([[62,8],[60,15],[54,20]]);H([[9,8],[13,13],[18,16]]);}p.behind=false;
  },
  mini(p,f){const b=['#64524a','#8c7868','#b4a08c','#dcccb4'];if(f)p.poly([[7,9],[10,10],[9,15],[6,14]],b[1]);else{p.poly([[8,7],[12,3],[14,5],[11,8]],'#f88c28');p.poly([[6,7],[8,2],[13,0],[13,2],[9,8]],b[1]);}
    p.poly([[12,9],[16,10],[15,14],[11,12]],'#2c2428');p.set(14,11,'#fffaf0');p.set(13,13,'#fffaf0');p.limb([[6,7],[9,9],[12,11]],2.6,1.8,b);p.line(7,10,10,12,'#fffaf0');if(f){p.poly([[8,9],[11,10],[10,15],[7,15]],b[1]);p.line(11,11,11,13,'#f88c28');}p.ball(4,7,2.2,2.2,b);p.rect(3,7,2,1,'#1c1220');p.set(3,6,'#fff');p.outline();p.path([[1,8],[0,10],[1,13]],'#8a5a2c');p.line(3,4,1,2,'#64524a');},
  latin:'Macroglossum stellatarum',size:'wingspan 40–45 mm',
  fact:'Hovers so well that people all over Europe report seeing hummingbirds. There are no wild hummingbirds in Europe.',
});

// Desert locust: a coiled spring in swarm yellow, knees higher than its head.
defBug('dlocust',{
  draw(p,f){
    const d=f?1:0,y=['#985410','#d8901c','#f8c030','#ffe070','#fffac0'],br='#5c3018',L=(pts,far,th=1.5)=>leg(p,pts,far?ramp('#b8781c'):y,far?th*.8:th,far?.8:1.1,{foot:br});
    const jump=(hip,knee,foot,far)=>{const r=far?ramp('#b8781c'):y,dx=knee[0]-hip[0],dy=knee[1]-hip[1],at=(t,h)=>[hip[0]+dx*t-dy*h,hip[1]+dy*t+dx*h];
      // shin with its row of spines, then the drumstick thigh with a herringbone
      part(p,q=>{q.limb([knee,foot],1.5,1,far?ramp('#a84c24'):ramp('#e0643c'));q.line(foot[0],foot[1],foot[0]+4,foot[1]+1,br);for(const t of[.3,.45,.6,.75,.9])q.set(lerp(knee[0],foot[0],t)+2,lerp(knee[1],foot[1],t),br);});
      part(p,q=>{blob(q,[at(-.04,0),at(.15,-.15),at(.4,-.17),at(.75,-.08),at(1,-.05),at(1.04,.03),at(.8,.08),at(.4,.17),at(.12,.14)],r);for(const t of[.18,.32,.46,.6,.74]){const a=at(t,-.08),m=at(t+.08,0),b=at(t,.08);q.line(a[0],a[1],m[0],m[1],r[1]);q.line(m[0],m[1],b[0],b[1],r[1]);}q.ell(knee[0],knee[1],1.6,1.6,br);});};
    // far side
    jump([39,40+d],[46,14+d],[53,56],1);L([[19,40],[10,42],[8,53],[4,56]],1);L([[28,42],[23,48],[23,56],[19,58]],1);
    // abdomen, ringed
    part(p,q=>{q.limb(spline(off([[28,37],[42,40],[56,43]],0,d)),7.4,3.4,y);repaint(q,y,['#3c1c10','#5c3018','#7c4a24','#a06c38','#c49458'],banding([28,37+d],[58,44+d],[[.24,.28],[.4,.44],[.56,.6],[.72,.76],[.88,.92]],.02));});
    // long spotted wing cases laid along the back
    part(p,q=>{q.gpoly(spline(off([[24,28],[32,23],[46,24],[57,28],[61,33],[59,36],[46,38],[30,37]],0,d),true),['#a8845c','#ccac7c','#e8d0a0','#f8ecc8'],{from:[40,22],to:[46,42]});q.clip();q.path(spline(off([[25,31],[42,30],[62,34]],0,d)),'#a8845c');
      for(const[x,Y,a]of[[31,27,1.6],[36,33,1.4],[41,26,1.6],[46,33,1.8],[51,28,1.4],[56,33,1.2],[33,35,1],[41,35,1]])q.ell(x,Y+d,a,a*.8,br);q.unclip();});
    // chest and saddle
    part(p,q=>q.ball(24,37+d,7.4,7,y));
    part(p,q=>{blob(q,off([[16,26],[22,22],[31,24],[36,30],[33,37],[25,38],[17,36]],0,d),y);q.clip();q.curve(17,31+d,25,28+d,35,31+d,br,1.6);q.curve(26,23+d,24,31+d,27,38+d,'#985410');q.unclip();q.rect(21,24+d,3,1,'#fff');});
    L([[27,42+d],[31,48],[30,57],[26,59]]);L([[21,41+d],[15,47],[15,57],[11,59]]);
    jump([40,44+d],[54,15+d],[57,57]);
    // short stout antennae
    p.path(spline(off([[11,20],[8,13],[2,11]],0,d+(f?-1:0))),br,1.4);p.path(spline(off([[15,19],[14,11],[9,6]],0,d+(f?-1:0))),br,1.4);
    // long face with a tear stripe under a striped eye
    part(p,q=>{blob(q,off([[8,24],[12,19],[18,20],[21,27],[20,36],[15,43],[9,43],[6,37],[7,30]],0,d),y);q.clip();q.path(off([[15,29],[14,35],[15,41]],0,d),br,1.6);q.path(off([[6,38],[12,38],[17,40]],0,d),'#985410');q.unclip();q.limb([[11,42+d],[9,46+d]],1.2,.7,'#985410');q.limb([[14,42+d],[13,46+d]],1.2,.7,'#985410');});
    part(p,q=>{q.ball(14.5,25+d,3.8,4.8,'#a85c34');q.clip();for(const x of[13,16])q.line(x,20+d,x,31+d,'#5c2818');q.unclip();q.ell(13.5,25+d,1.2,1.8,'#1c1220');q.set(13,23+d,'#fff');q.set(12,23+d,'#fff');});
    p.ell(8.5,25+d,.8,2,'#5c2818');
    p.outline();
  },
  mini(p,f){const d=f?1:0,y='#f8c030';p.path([[9,9],[11,3+d],[14,14]],'#b8781c');p.limb([[8,9],[13,10]],2,1.2,y);p.poly([[7,6],[15,8],[14,10],[7,10]],'#e8d0a0');for(const[x,Y]of[[9,8],[12,8],[11,9]])p.set(x,Y,'#5c3018');p.ball(6.5,8,2.2,2.2,y);part(p,q=>q.limb([[9,11],[13,4+d]],1.4,.8,y));p.path([[13,4+d],[15,14]],'#e0643c');p.line(5,10,4,14,y);p.line(7,10,7,14,y);p.ball(3.5,8,2,2.8,y);p.rect(3,6,1,2,'#5c2818');p.set(2,6,'#fff');p.line(3,4,1,2+d,'#5c3018');p.outline();},
  latin:'Schistocerca gregaria',size:'50–90 mm',
  fact:'Starts life as a loner. Tickle its back legs for a few hours, as a crowd would, and it turns into a party animal.',
});
})();
