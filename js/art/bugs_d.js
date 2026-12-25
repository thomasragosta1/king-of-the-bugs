'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_d.js — bugs 76–100: the Undergrass, the Underroot, the Ship,
// the Quiet, the Depot, and the King. Each species has a 64×64
// battle drawing, a hand-made 16×16 walker, and its Bugdex facts.
// See docs/ART.md. Everything faces LEFT, feet near y=58.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── shared tools ──────────────────────────────────────────────
/** Draw one body part on its own layer with its own outline, then stamp it on top.
 *  This is what gives the crisp inner lines between overlapping parts. */
function part(p,fn,o={}){const q=new Px(64,64);fn(q);q.unclip();if(o.line!==null)q.outline(o.line||'auto',{k:o.k||.3});p.stamp(q,0,0);return q;}
/** Jointed leg: hip, knee, ankle, toe. */
function leg(p,pts,r,w0=1.5,w1=.7,o={}){part(p,q=>q.limb(pts,w0,w1,r),o);}
/** Hair-thin line without an outline: antennae, feet, bristles. */
function hair(p,pts,c){p.path(pts,c);}
/** Glossy compound eye with a bright glint. */
function eye(p,x,y,rx,ry,c,o={}){part(p,q=>{q.ball(x,y,rx,ry,c,{light:[-.4,-.6]});if(o.pupil)q.ell(x+(o.px||-1),y+(o.py||0),o.pr||.8,(o.pr||.8)*1.3,o.pupil);},{line:o.line||'#1a1018'});
  p.rect(Math.round(x-rx*.45),Math.round(y-ry*.6),o.g||2,o.g||2,'#ffffff');if(o.glow)p.set(x+rx*.45,y+ry*.5,o.glow);}
/** A wing as its own coordinate system. at(t,s): t runs 0..1 from root to tip, s from -1 (upper edge) to 1 (lower edge). */
function wing(x0,y0,x1,y1,up,down,o={}){
  const pk=o.peak||1.6,fl=o.full||.6,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,bend=o.bend||0;
  const prof=t=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(t,pk))),fl);
  const at=(t,s)=>{const w=(s<0?s*up:s*down)*prof(t)+bend*Math.sin(Math.PI*t);return[x0+dx*t+nx*w,y0+dy*t+ny*w];};
  const pts=[];for(let i=0;i<=24;i++)pts.push(at(i/24,-1));for(let i=24;i>=0;i--)pts.push(at(i/24,1));
  return{at,pts,
    vein(p,s,c,t0=0,t1=.97){let a=at(t0,s*.4);for(let i=1;i<=12;i++){const t=t0+(t1-t0)*i/12,b=at(t,s*Math.min(1,.4+t));p.line(a[0],a[1],b[0],b[1],c);a=b;}},
    cross(p,t,c,s0=-1,s1=1,lean=.05){const a=at(t,s0),b=at(clamp(t+lean,0,1),s1);p.line(a[0],a[1],b[0],b[1],c);},
    edge(p,c,side=-1,t0=0,t1=1){let a=at(t0,side*.94);for(let i=1;i<=16;i++){const b=at(t0+(t1-t0)*i/16,side*.94);p.line(a[0],a[1],b[0],b[1],c);a=b;}}};}
/** Round off a polygon (Catmull-Rom), for wings and petals. */
function soft(P,n=5){const o=[],N=P.length;for(let i=0;i<N;i++){const a=P[(i+N-1)%N],b=P[i],c=P[(i+1)%N],d=P[(i+2)%N];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)]);}}return o;}
/** Smooth open line through a few points: seams, veins, creases. */
function flow(P,n=6){const e=[P[0],...P,P[P.length-1]],o=[];for(let i=1;i<e.length-2;i++){const a=e[i-1],b=e[i],c=e[i+1],d=e[i+2];for(let k=0;k<n;k++){const t=k/n,F=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([F(0),F(1)]);}}o.push(P[P.length-1]);return o;}
/** Fill any outline as one softly inflated, lit volume, so a body is a shape and not a stack of balls.
 *  o:{depth: px from the edge until it is flat, bias: darker overall, amb, light, dither}. Then paints detail() inside it only. */
function puff(q,P,r,o={},detail){
  if(typeof r==='string')r=ramp(r);
  const W=q.w,H=q.h,m=new Uint8Array(W*H),d=new Float32Array(W*H),n=P.length;let D=0;
  const xs=P.map(v=>v[0]),ys=P.map(v=>v[1]),x0=Math.max(1,Math.floor(Math.min(...xs))-1),x1=Math.min(W-2,Math.ceil(Math.max(...xs))+1),y0=Math.max(1,Math.floor(Math.min(...ys))-1),y1=Math.min(H-2,Math.ceil(Math.max(...ys))+1);
  // how far is every inside pixel from the edge?
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!q._inPoly(P,x+.01,y+.01))continue;let best=1e9;
    for(let i=0,j=n-1;i<n;j=i++){const ax=P[j][0],ay=P[j][1],bx=P[i][0]-ax,by=P[i][1]-ay,t=clamp(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1),0,1),ex=x-ax-bx*t,ey=y-ay-by*t,e=ex*ex+ey*ey;if(e<best)best=e;}
    best=Math.sqrt(best)+.3;m[y*W+x]=1;d[y*W+x]=best;if(best>D)D=best;}
  // distance becomes height, height becomes slope, slope becomes light
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);
  for(let k=0;k<2;k++){const g=h.slice();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=g;}
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!m[i])continue;const gx=(h[i-1]-h[i+1])/2,gy=(h[i-W]-h[i+W])/2,N=Math.sqrt(gx*gx+gy*gy+1);
    let v=((gx*lx+gy*ly+lz)/N)*.5+.5;v=clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1);v=v*(1-(o.amb||0))+(o.amb||0);q.set(x,y,q._tone(typeof r==='function'?r(x,y):r,v*.98,x,y,o.dither||0));}
  if(detail){const was=q.clipTo;q.clipTo=m;detail(q);q.clipTo=was;}
  return m;}
/** A puff on its own layer with its own outline: the usual way to add a body part. */
function lump(p,P,r,o={},detail){return part(p,q=>puff(q,o.sharp?P:soft(P),r,o,detail),o);}
/** A moth's feather antenna along P, w wide: vane colour, barbs, rib, outline. */
function plume(p,P,w,vane,barb,rib,line){part(p,q=>{const S=flow(P,8),n=S.length,L=[],R=[];
  S.forEach(([x,y],i)=>{const A=S[Math.max(0,i-1)],B=S[Math.min(n-1,i+1)],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,k=w*Math.pow(Math.sin(Math.PI*Math.min(1,.12+i/(n-1)*.9)),.7),nx=(B[1]-A[1])/l*k,ny=(B[0]-A[0])/l*k;L.push([x-nx,y+ny]);R.unshift([x+nx,y-ny]);});
  q.poly([...L,...R],vane);q.clip();for(let i=3;i<n;i+=4){const[x,y]=S[i];q.line(x,y,x-6,y-4,barb);q.line(x,y,x+6,y-4,barb);}q.path(S,rib);},{line});}
/** Four-point sparkles. */
function twinkle(p,P,c,s=1){for(const[x,y]of P){p.line(x-s,y,x+s,y,c);p.line(x,y-s,x,y+s,c);p.set(x,y,'#ffffff');}}
/** Shrink a polygon toward a point. */
const inset=(P,cx,cy,k)=>P.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k]);
/** 16×16 walker: hand-placed rows, then an outline. Thin legs and feelers go on afterwards so they stay one pixel wide. */
function mini(p,rows,pal,o={}){p.sprite(o.x||0,(o.y||0),rows,pal);if(o.line!==null)p.outline(o.line||'auto',{k:o.k||.32});}
/** Stepping feet for a walker: alternate feet lift on the other frame. */
function steps(p,xs,y,f,c='#1c1418',len=2){xs.forEach((x,i)=>{const up=(i+f)%2;p.line(x,y,x-(up?1:0),y+len-(up?1:0),c);});}

// ═══ THE UNDERGRASS ═══════════════════════════════════════════

// Green lacewing: gold eyes, thread antennae, and four sheets of netted glass.
defBug('lacewing',{latin:'Chrysoperla carnea',size:'12–20 mm',
  fact:'Its young eat aphids by the hundred. Its eggs hang on long silk stalks, partly so the first to hatch does not eat the rest.',
  draw(p,f){
    const d=f?4:0,g=['#3c6a24','#5f9a2c','#8ecc44','#bcec74','#ecffb8'],dk=['#2c5420','#44782a','#68a436','#8cc850','#b4e070'],ant='#33591f';
    // glass: pearl at the tip, mint at the root, pink and blue where the light slides off, veins laid like brickwork
    const lace=(w,far)=>part(p,q=>{q.gpoly(w.pts,far?['#8cccb0','#a8dcc0','#c4ecd0','#d8f4e0']:['#a8e0c4','#cdf2da','#ecfbec','#ffffff'],{from:w.at(1,-.6),to:w.at(.05,.8)});q.clip();
      if(!far){w.vein(q,-.62,'#f8d4ec',.5,.9);w.vein(q,-.5,'#f8d4ec',.55,.86);w.vein(q,.52,'#c4e2fa',.45,.9);w.vein(q,.62,'#c4e2fa',.5,.86);}
      const v=far?'#68ac8c':'#6cbc84',R=[-1,-.36,.28,1];for(const s of[-.36,.28])w.vein(q,s,v);
      for(let r=0;r<3;r++)for(let i=0;i<4;i++)w.cross(q,.3+i*.17+(r%2?.085:0),v,R[r],R[r+1],.03);
      w.edge(q,far?'#88c868':'#a4dc60',-1);},{line:'#2c6444'});
    lace(wing(29,37,37,3+d,8,8,{peak:1.6}),1);                    // far forewing
    lace(wing(31,41,60,42+d*.6,7,8,{peak:1.5}),1);                // near hindwing
    lace(wing(27,38,59.5,8+d,9,11,{peak:1.7}));                     // near forewing
    for(const L of[[[21,45],[15,50],[14,57]],[[27,46],[28,52],[26,58]],[[31,46],[42,52],[45,58]]])leg(p,L,dk,.8,.4);
    // slim abdomen, thorax, head
    lump(p,[[27,40],[36,42],[47,45],[56,50],[57,53],[52,54],[40,51],[28,47]],g,{bias:.05},q=>{for(const x of[35,40,45,50])q.line(x+1,40,x-2,56,g[1]);q.path(flow([[29,42],[40,45],[53,50]]),'#f4ffc8');});
    lump(p,[[19,39],[23,35],[29,35],[32,40],[30,46],[24,48],[19,45]],g,{bias:.04},q=>{q.path(flow([[24,35],[22,40],[24,47]]),g[1]);q.ell(27,38,1.6,1,'#f4ffc8');});
    for(const L of[[[20,46],[12,50],[7,58]],[[24,47],[20,53],[20,59]],[[30,47],[36,53],[37,59]]])leg(p,L,g,1.1,.5);
    hair(p,flow([[14,35],[13,24],[17,12],[27,4+(f?1:0)]]),ant);hair(p,flow([[10,35],[6,25],[5,13],[10,2+(f?1:0)]]),ant);
    eye(p,6.5,39.5,2.4,3.4,'#e8a018',{line:'#4c3010',g:1});
    lump(p,[[8,36],[13,33],[19,36],[20,42],[16,47],[9,47],[6,43]],g,{bias:.02},q=>{q.path([[7,45],[9,46],[12,45]],'#2c5420');});
    eye(p,13,39.5,4,4.4,'#f8b81c',{line:'#4c3010',glow:'#fff4a0'});p.set(15,42,'#fff4a0');p.line(11,43,14,43,'#c87818');
  },
  mini(p,f){
    mini(p,f?['','','.......ww.....','......wvwwww..','.....wwvwvwww.','.gg.wvwwvwwwv.','ehegwwvwwwvww.','eegGgwwwww....','.gggGgggggg...','...G..G.GGgg..']
      :['.......ww.....','......wvw.www.','......wwvwwvww','.....wvwvwvwww','.....wwvwwvww.','.gg..wwwvwww..','ehegwwvwww....','eegGgwwwww....','.gggGgggggg...','...G..G.GGgg..'],
      {w:'#f4fff0',v:'#88cca0',g:'#b0e860',G:'#5c9a30',e:'#f8b820',h:'#fffbe0'},{x:1,y:2});
    p.path([[4,6],[4,4],[6,1]],'#33591f');p.path([[2,6],[1,3],[2,1]],'#33591f');
  }});

// Springtail: a round, spotted, globular one, its forked spring cocked underneath.
defBug('springtail',{latin:'Dicyrtomina minuta',size:'1–2.5 mm',
  fact:'A relative of this one was filmed backflipping at 368 spins a second. It cannot seem to do it forwards.',
  draw(p,f){
    const y=f?1:0,r=['#a05c50','#dc9a5c','#f8c884','#fde0a8','#fff6d4'],h=['#8a4058','#c86a74','#ee9c88','#fac0a4','#ffe4cc'],plum=['#4c1c4c','#7c2c70','#a44490','#cc70b0','#f0a8d0'],sp=['#a07860','#d8b48c','#f4dcb4','#fff0d4','#fffbf0'],lf=['#6c3048','#a05060','#c87870','#e09c88','#f4c0a8'];
    // the furcula: one arm, then a fork, hinged under the tail and ready to go
    part(p,q=>{q.limb([[51,44],[55,51]],3,2.4,sp);q.limb(flow([[55,51],[52,55],[51+y,60]]),1.8,.8,sp);q.limb(flow([[55,51],[60,54],[61-y,60]]),1.8,.8,sp);});
    for(const[a,b,c]of[[26,20,17],[33,35,34],[39,45,46]])leg(p,[[a,42+y],[b,49],[c,56]],lf,1.3,.7);
    p.at(0,y);
    // big round abdomen, painted like an egg somebody cared about
    lump(p,[[27,30],[27,19],[34,10],[46,8],[56,14],[61,26],[60,38],[53,46],[41,47],[31,42]],r,{depth:15,bias:.02,dither:.35},q=>{
      const spot=(x,yy,a,b)=>{q.ell(x,yy,a,b,plum[1]);q.ell(x-.5,yy-.7,a-1,b-1,plum[2]);};
      spot(44,10,7,3);spot(35,20,3,4.4);spot(46,23,4,4);spot(57,24,3.2,7);spot(38,33,3.6,2.8);spot(50,36,4.4,3);q.ell(41,15,2.4,1.2,'#fffbe8');q.ell(33,14,1.4,1,'#fffbe8');});
    lump(p,[[52,38],[57,37],[61,41],[60,46],[54,47],[51,43]],r,{bias:0});                     // little round tail
    // far antenna, head, near antenna: four joints each, bent like a drinking straw
    const ant=(P)=>{part(p,q=>{q.limb([P[0],P[1]],1.7,1.5,h);});part(p,q=>{q.limb([P[1],P[2],P[3]],1.5,.9,plum);});};
    ant([[14,24],[12,16],[8,11+y],[4,10+y]]);
    lump(p,[[7,30],[11,23],[19,21],[27,25],[29,33],[26,40],[18,44],[10,42],[6,37]],h,{bias:.02,dither:.3},q=>{q.ell(25,41,7,3,h[1]);});
    ant([[21,23],[21,13],[16,7+y],[10,5+y]]);
    p.at(0,0);
    for(const[a,b,c]of[[22,12,8],[30,27,26],[36,41,42]])leg(p,[[a,43+y],[b,49],[c,58]],h,1.7,.8);
    p.at(0,y);
    p.ell(8.6,31,1.8,3.4,'#38143c');p.set(8,29,'#ffffff');p.ell(17.5,31.5,4.2,4.8,'#38143c');p.rect(15,28,2,3,'#ffffff');p.set(17,28,'#ffffff');p.ell(19,34.5,2,1,'#8c3c80');p.set(20,33,'#c878b0');
    p.ell(23.5,37,2,1.2,'#ff9c98');p.path([[10,38],[11,39],[13,39],[14,38]],'#7c2c48');
  },
  mini(p,f){const y=f?0:3;
    mini(p,['.PP...ooPPo...','P.P..oooPPooo.','..h.oPoooooPo.','.hhhoPooPPooPo','hhhhhoooPPooPo','kwhkwhoooooooo','kkhkkhoPooPoo.','hhhhhhoooooo..','.hhh...ooo....'],
      {P:'#94408a',o:'#fdd8a0',h:'#f4a890',k:'#38143c',w:'#ffffff'},{x:1,y});
    if(f){p.path([[11,9],[12,12],[9,15]],'#6a3048');p.path([[12,12],[14,15]],'#6a3048');}else steps(p,[4,7,10],12,f,'#6a3048');      // frame 1: sprung
  }});

// Walking stick: a twig that has thought of everything, including bringing its own leaf.
defBug('stickbug',{latin:'Carausius morosus',size:'70–85 mm',
  fact:'A female can have hundreds of daughters without ever meeting a male. Most keepers never see a male at all.',
  draw(p,f){
    const b=['#4c2c24','#80502c','#b87c3c','#dcac60','#f8dc98'],d=['#3c2420','#60402a','#8c6034','#ac8048','#cca468'],lf=['#7c2024','#b83c24','#e87028','#f8a840','#fcd878'],s=f?1:0,node=(q,x,y)=>{q.line(x+1,y-3,x-1,y+3,b[1]);q.line(x+2,y-3,x,y+3,b[4]);};
    // far legs, knees well above the body like any respectable twig
    leg(p,[[33,33],[42,17],[50,57]],d,1.2,.6);leg(p,[[43,39],[54,26],[60,57]],d,1.2,.6);
    // far foreleg: holding up the disguise
    leg(p,[[19,27],[22,13],[14,9-s]],d,1.2,.8);
    lump(p,[[15,10-s],[21,3-s],[31,1-s],[42,5-s],[33,11-s],[23,13-s]],lf,{bias:.02,depth:5},q=>{q.path(flow([[14,10-s],[25,7-s],[41,5-s]]),lf[1]);for(const x of[21,26,31,36])q.line(x,7-s,x+3,3-s,lf[1]);for(const x of[22,27,32])q.line(x,8-s,x+3,11-s,lf[1]);});
    // the body: one long knobbly stem
    part(p,q=>{q.limb([[15,24],[24,28],[37,35],[50,42],[60,47]],2.3,1.3,b);for(const[x,y,r]of[[23,28,3],[35,34,3],[45,39.5,2.7],[53,43.6,2.1]])q.ball(x,y,r,r*.9,b);
      q.poly([[28,29],[30,25],[32,31]],b[2]);q.poly([[47,39],[50,35],[51,41]],b[2]);                       // thorns that are not thorns
      q.clip();for(const[x,y]of[[24,28.5],[36,34.5],[45,39.5],[54,44]])node(q,x,y);
      q.line(38,35,42,37,'#a8d070');q.line(39,36,42,38,'#7ca44c');});         // lichen
    leg(p,[[35,36],[25,45],[27,58]],b,1.6,.7);leg(p,[[45,41],[37,50],[41,58]],b,1.6,.7);
    // near foreleg with the red armpit it flashes when frightened
    leg(p,[[22,29],[15,42],[8,58]],b,1.7,.7);part(p,q=>q.limb([[21.6,30],[19.6,35]],1.4,1.2,['#8c1c28','#c83038','#f05848']),{line:null});
    // small serious head, feelers held out in front
    hair(p,flow([[9,18],[5,10],[7,3+s]]),d[0]);hair(p,flow([[7,20],[2,14],[1,6+s]]),d[0]);
    lump(p,[[4,23],[6,19],[11,17],[16,19],[19,24],[15,27],[8,28],[4,26]],b,{bias:.02},q=>{q.path([[14,17],[17,22],[15,28]],b[1]);});
    p.ell(9.5,21.5,2,2.4,'#201018');p.set(9,20,'#ffffff');p.set(8,20,'#ffffff');p.set(8,21,'#ffffff');p.set(10,23,'#8c6048');p.set(4,22,'#201018');p.path([[5,26],[7,26],[8,25]],b[0]);
  },
  mini(p,f){const b='#c48c48',d='#4a2c20',s=f?1:0;
    p.path([[3,6],[6,8],[10,10],[14,13]],b);p.path([[3,7],[6,9],[10,11],[13,13]],'#8c5c30');p.rect(1,5,3,3,'#dcac60');p.sprite(5,1-s+1,['.oOOo','oOoo.','.oo..'],{o:'#e87028',O:'#fcc050'});p.outline('auto',{k:.3});
    p.line(1,4,0,2+s,d);p.set(2,6,'#201018');p.set(1,5,'#ffffff');p.path([[6,7],[7,5]],d);
    p.path([[5,9],[3+s,11],[2+s,15]],d);p.path([[9,9],[12,6],[13,9+s]],d);p.path([[8,11],[7-s,13],[8-s,15]],d);p.path([[11,12],[12+s,15]],d);
  }});

// Praying mantis: up on its hind four, both hooks out, wings fanned. The full "do you know who I am".
defBug('mantis',{latin:'Mantis religiosa',size:'50–75 mm',
  fact:'Scientists proved mantises see in 3D by fitting them with tiny 3D glasses, stuck on with beeswax.',
  draw(p,f){
    const g=['#1c4a2c','#36802e','#62b838','#9cdc54','#dcf898'],l=['#2c6430','#58a034','#90d44c','#c4f07c','#f2ffc0'],d=['#1c4030','#2c6434','#4c9038','#74b448','#a8d870'],k='#17301c',a=f?1:0;
    // a raptorial arm: slim coxa, fat spined femur, and a tibia that shuts on it like a clasp knife. side: where the spines point
    const arm=(S,E,W,T,r,side)=>{part(p,q=>q.limb([S,E],2.6,2,r));
      const L=Math.hypot(W[0]-E[0],W[1]-E[1]),ux=(W[0]-E[0])/L,uy=(W[1]-E[1])/L,nx=-uy*side,ny=ux*side,at=(t,s)=>[E[0]+(W[0]-E[0])*t+nx*s,E[1]+(W[1]-E[1])*t+ny*s];
      for(let i=0;i<5;i++){const u=at(.2+i*.15,3),v=at(.26+i*.15,6);p.line(u[0],u[1],v[0],v[1],k);}
      part(p,q=>{q.limb([W,[lerp(W[0],T[0],.55)+nx*.6,lerp(W[1],T[1],.55)+ny*.6],T],1.9,.5,r);});
      lump(p,[at(-.08,0),at(.05,3),at(.4,3.8),at(.85,2.4),at(1.06,0),at(.85,-2),at(.4,-3.8),at(.05,-3)],r,{bias:0},q=>{const u=at(.15,1.8),v=at(.8,1.4);q.line(u[0],u[1],v[0],v[1],r[1]);});};
    // hind wings fanned out behind: amber glass on green ribs
    lump(p,[[36,41],[39,27],[46,14+a],[54,10+a],[60,15+a],[62,27],[59,39],[48,45]],['#b86c34','#e09c48','#f4c868','#fce8a0'],{bias:-.1,line:'#5c3424'},q=>{for(const[x,y]of[[43,10],[50,6],[58,8],[64,18],[66,30],[64,41]])q.line(36,42,x,y+a,'#b87434');q.path(flow([[44,26],[51,24],[57,31]]),'#d89848');q.path(flow([[46,18],[54,17],[61,26]]),'#d89848');});
    leg(p,[[36,45],[31,43],[22,57]],d,1.3,.6);leg(p,[[42,46],[54,41],[61,57]],d,1.3,.6);
    lump(p,[[34,42],[44,43],[54,47],[61,52],[61,57],[54,58],[44,55],[35,50]],l,{bias:.04},q=>{for(const x of[41,46,51,56])q.path(flow([[x+2,40],[x+1,50],[x-2,60]]),l[1]);});         // abdomen
    lump(p,[[33,39],[42,36],[53,39],[62,47],[53,49],[41,48],[34,45]],g,{bias:.02,depth:5},q=>{q.path(flow([[34,42],[46,42],[60,47]]),g[1]);q.path(flow([[35,40],[45,39],[55,43]]),g[4]);});    // folded forewing
    leg(p,[[34,46],[25,49],[26,58]],g,1.6,.7);leg(p,[[40,48],[47,51],[44,58]],g,1.6,.7);
    p.at(0,-a);arm([28,27],[17,33],[6,18],[8,5],d,1);p.at(0,0);                                                        // far arm, held high
    lump(p,[[26,19],[31,18],[35,26],[39,36],[40,46],[33,47],[30,38],[26,27]],g,{bias:.02},q=>{q.path(flow([[29,20],[33,30],[36,45]]),g[4]);q.path([[30,28],[34,27]],g[1]);});              // the long neck
    p.at(0,a);arm([33,30],[27,43],[10,35],[7,47],l,-1);p.ell(29,37,1.8,2,'#201830');p.set(29,37,'#ffffff');p.at(0,0);        // near arm, with the eyespot of the real thing
    hair(p,flow([[23,7],[20,3],[11,1+a]]),k);hair(p,flow([[30,7],[35,3],[44,2+a]]),k);
    // the face: a triangle that is mostly opinion
    lump(p,[[15,9],[22,5],[31,5],[38,9],[36,16],[29,23],[25,24],[18,17]],l,{bias:0,depth:6},q=>{q.path(flow([[20,14],[26,12],[33,14]]),l[1]);});
    eye(p,15.5,11,3.8,5.2,'#d4f094',{pupil:'#1c2c1c',pr:1.1,px:-.4,py:1,line:k});eye(p,36.5,11,3.6,5,'#d4f094',{pupil:'#1c2c1c',pr:1.1,px:-.6,py:1,line:k});
    p.path([[11,4],[15,5],[20,9]],k);p.path([[41,4],[37,5],[32,9]],k);p.path([[24,21],[26,20],[28,21]],k);p.set(25,8,l[1]);p.set(27,8,l[1]);p.set(26,7,l[1]);
  },
  mini(p,f){
    p.path([[4,1],[3,0]],'#1f4020');p.path([[7,1],[9,0]],'#1f4020');
    mini(p,f?['.ewllew.......','.ekllke..oo...','..llll..oooo..','...ll..oOooo..','g.ggl..oOoo...','gggGl.ggOo....','g..Ggggggggg..','.ggGGggGGGgggg','...GGGGllllll.','..........ll..']
      :['.ewllew..oo...','.ekllke.oooo..','..llll.oOoooo.','g..ll..oOooo..','gg.gl..oOoo...','gggGl.ggOo....','...Ggggggggg..','.ggGGggGGGgggg','g..GGGGllllll.','..........ll..'],
      {l:'#c0f078',g:'#7ccc48',G:'#3f8a34',e:'#f4ffcc',w:'#ffffff',k:'#1c3018',o:'#f8cc70',O:'#c88440'},{x:1,y:2,k:.26});steps(p,[5,8,11],12,f,'#1f4020');
  }});

// Giraffe weevil: a red lacquer box with a crane on the front.
defBug('weevil',{latin:'Trachelophorus giraffa',size:'15–25 mm',
  fact:'Males settle arguments by neck-wrestling. The female rolls a leaf into a tidy tube and puts exactly one egg in it.',
  draw(p,f){
    const k=['#1a162c','#322a4c','#504674','#7c70a0','#c0b6dc'],d=['#161224','#262038','#3c3458','#5c507c','#887ca4'],r=['#6c0c30','#a81430','#e42c30','#fc6448','#ffb48c'],n=f?1:0;
    leg(p,[[36,46],[28,45],[21,57]],d,1.4,.7);leg(p,[[44,47],[40,51],[37,57]],d,1.4,.7);leg(p,[[51,46],[59,46],[61,57]],d,1.4,.7);
    lump(p,[[31,42],[44,42],[57,42],[58,48],[50,53],[38,52],[31,48]],d,{});                                        // belly
    // the lacquer: square shoulders, one seam, neat rows of pinpricks, a window reflected in it
    lump(p,[[28,40],[29,31],[36,26],[48,25],[57,30],[61,38],[60,46],[51,49],[38,49],[30,46]],r,{depth:12,bias:.03},q=>{
      q.path(flow([[29,33],[42,32],[60,40]]),r[0]);q.path(flow([[30,34],[42,33],[60,41]]),r[3]);
      for(let j=0;j<3;j++)for(let i=0;i<6;i++)q.set(34+i*4.4+j*1.5,37+j*3.6+i*.8,r[j?0:1]);
      q.poly([[36,28],[42,27.4],[41,30],[35,30.6]],'#ffe8d8');q.poly([[43.4,27.2],[45.4,27.2],[44.4,30],[42.4,30]],'#ffd0b8');});
    leg(p,[[33,46],[21,48],[14,58]],k,1.8,.8);leg(p,[[41,49],[32,52],[29,59]],k,1.8,.8);leg(p,[[49,48],[54,52],[50,59]],k,1.8,.8);
    // the crane: long tapering collar, a hinge, then a head nearly as long again
    lump(p,[[27,47],[25,37],[23,24],[22,11],[27,10],[29,22],[34,33],[39,42],[37,48],[31,50]],k,{bias:.02},q=>{q.path(flow([[25,13],[26,26],[30,40]]),k[4]);});
    p.at(0,n);
    hair(p,flow([[8,17],[3,16],[2,10]]),k[0]);part(p,q=>q.limb([[2,9],[3,5]],1,1.2,k),{line:null});                          // clubbed feelers
    hair(p,flow([[9,19],[6,23],[7,27]]),k[0]);part(p,q=>q.limb([[7,28],[8,31]],1.2,1,k),{line:null});
    lump(p,[[2,18],[8,13],[13,7],[19,5],[26,6],[28,10],[25,13],[18,14],[12,18],[6,22],[3,22]],k,{bias:-.02,depth:5},q=>{q.path(flow([[20,6],[24,7],[27,9]]),k[4]);q.path([[22,4],[23,9],[22,14]],k[0]);q.line(3,21,6,20,k[0]);});
    eye(p,14.5,10.5,2.7,3,'#ffbe48',{pupil:'#2c1420',pr:1,px:-.4,g:1,line:'#141020'});
  },
  mini(p,f){
    p.path([[2,5],[1,3]],'#241c34');p.path([[3,4],[3,2]],'#241c34');
    mini(p,f?['...kKKk.......','.kekkkKk......','kkkk..kK......','k.....kK......','......kK.rrr..','......kkrRrrr.','......kkrrwRrr','......kkkrrrRr','......kkkRRRRR','.......kkkkkk.']
      :['..kKKKk.......','kkekkkKk......','kkk...kK......','......kK......','......kK.rrr..','......kkrRrrr.','......kkrrwRrr','......kkkrrrRr','......kkkRRRRR','.......kkkkkk.'],
      {k:'#5c5080',K:'#a094c0',e:'#ffc860',r:'#f43c34',R:'#a81430',w:'#ffc8b0'},{x:1,y:2,k:.26});steps(p,[8,11,14],12,f,'#1c1428');
  }});

// Bombardier beetle, firing over its own back.
defBug('bombardier',{latin:'Brachinus crepitans',size:'6–10 mm',
  fact:'Mixes two chemicals in its rear and fires them at 100 °C, with an audible pop. It can aim.',
  draw(p,f){
    const o=['#7c2c1c','#b84c1c','#ec7c24','#fcac4c','#ffdc94'],od=['#5c2420','#8c3c20','#bc5c24','#d88438','#f0b064'],b=['#0c2c50','#145070','#20849c','#4cb8c0','#a4f0e4'],n=f?1:0;
    // boiling jet: thin and orange at the nozzle, a fat white cloud by the time it gets to you
    const puffs=[[55,20,3],[52,14,4],[46,10,5],[39,8,5.5],[33,13,4],[30,7,6],[21,10,7],[25,16,4],[12,10-n,6],[15,17,4],[7,14+n,4]];
    part(p,q=>{q.limb([[54,34],[55,20]],1.2,3,['#e07828','#f0a038']);for(const[x,y,r]of puffs)q.ell(x,y,r,r*.85,'#f0a840');
      q.clip();q.line(54,34,55,20,'#fff0a0');for(const[x,y,r]of puffs){q.ell(x-.8,y-1,r*.86,r*.7,'#fbe08c');}for(const[x,y,r]of puffs)q.ell(x-1.2,y-1.8,r*.66,r*.5,'#ffffff');},{line:'#b0602c'});
    for(const[x,y]of[[3,22-n],[20,22],[60,12+n]])p.rect(x,y,2,2,'#fff0a8');
    for(const L of[[[22,45],[13,44],[7,56]],[[32,46],[30,51],[24,57]],[[42,43],[55,46],[60,57]]])leg(p,L,od,1.4,.7);
    lump(p,[[40,34],[49,30],[55,31],[57,36],[53,43],[44,46]],['#3c2028','#643438','#94504c','#b87864','#d8a488'],{},q=>{for(const x of[50,54])q.path(flow([[x-2,28],[x+1,36],[x-2,46]]),'#643438');});      // abdomen tip, blunt and swivelling
    part(p,q=>q.limb([[53,33],[54.5,30]],2.2,1.6,['#643438','#b87864','#d8a488']));                                                                                     // nozzle
    // blue steel wing cases, cut off square at the back
    lump(p,[[22,42],[23,34],[31,27],[42,23],[49,25],[53,31],[53,39],[46,47],[34,50],[25,48]],b,{depth:12,bias:.02},q=>{
      q.path(flow([[23,37],[36,30],[52,28]]),b[0]);q.path(flow([[24,38],[37,31],[52,29]]),b[3]);
      for(const s of[5,9,13])q.path(flow([[25,38+s],[38,33+s],[54,30+s]]),b[s>9?0:1]);
      q.poly([[31,29.5],[38,26],[39,28],[33,31.4]],'#e8fffa');q.set(41,26,'#e8fffa');q.set(42,26,'#e8fffa');});
    lump(p,[[15,37],[20,33],[26,35],[28,41],[25,48],[19,49],[15,45]],o,{bias:0},q=>{q.path(flow([[21,34],[20,41],[22,48]]),o[1]);});
    for(const L of[[[22,47],[15,50],[12,59]],[[31,49],[37,53],[33,59]],[[41,47],[49,51],[51,59]]])leg(p,L,o,1.7,.8);
    hair(p,flow([[10,39],[6,33],[1,33]]),o[0]);hair(p,flow([[12,38],[10,31],[3,26+n]]),o[0]);
    p.at(0,n);
    part(p,q=>q.limb([[8,47],[3,49]],1.6,.8,o));
    lump(p,[[6,43],[9,39],[14,38],[18,41],[19,46],[15,50],[9,50],[6,47]],o,{bias:-.02});
    eye(p,11.5,43,2.8,3,'#40284c',{g:2,glow:'#a87cc0'});
  },
  mini(p,f){
    mini(p,[f?'......ww..www.':'..........ww..',f?'.......wwwyw..':'.......ww.wy..','.........bbyy.','......bbbcbb..','....obccbbbbb.','.oooooBbbBbbb.','okwoooobBbbB..','oooooo.bbbb...'],
      {o:'#f08838',b:'#3898b0',c:'#80e0e0',B:'#1c5870',k:'#281828',w:'#ffffff',y:'#f8c848'},{x:1,y:4});steps(p,[4,8,11],12,f);
  }});

// ═══ THE UNDERROOT ═══════════════════════════════════════════

// Deathwatch beetle: a little hooded monk, knocking on an oak beam.
defBug('watchbeetle',{latin:'Xestobium rufovillosum',size:'5–9 mm',
  fact:'It finds a mate by banging its head on old roof beams. People sitting up with the dying heard the knocking and blamed Death.',
  draw(p,f){
    const b=['#34161c','#663024','#9c5430','#cc8448','#f0bc80'],h=['#28121c','#4c2424','#74402c','#a4683c','#d49c60'],k=['#24121c','#442428','#6c3c30','#946040','#bc8c5c'],
      gold=['#b87c34','#e8bc58','#fff0a8'],w=['#4c4048','#78685c','#a4947c','#c8b898','#e8dcb8'],a=f?1:0;
    const tuft=(q,x,y,s)=>{q.ell(x+.6,y+.6,s,s*.5,gold[0]);q.ell(x,y,s,s*.45,gold[1]);q.line(x-s+1,y-1,x,y-1,gold[2]);};              // patch of yellow hair
    // a silvered chunk of roof beam with the round holes this beetle is hated for
    part(p,q=>{q.poly([[3,53],[9,49],[62,49],[61,61],[4,61]],w[2]);q.clip();q.poly([[3,53],[9,49],[62,49],[62,53]],w[4]);q.rect(3,53,59,1,w[3]);
      for(const[x,y,l]of[[8,56,12],[26,55,11],[43,57,15],[12,59,22],[40,60,10]])q.line(x,y,x+l,y,w[1]);q.rect(60,49,3,12,w[1]);
      for(const[x,y]of[[38,57.5],[23,57.5],[56,56]]){q.ell(x,y,2,1.8,w[0]);q.set(x-1,y-1,'#241c28');}},{line:'#342c38'});
    for(const L of[[[25,42],[21,45],[17,51]],[[38,43],[37,47],[34,51]],[[51,42],[58,45],[60,51]]])leg(p,L,k,1.6,.9);
    // wing cases: a long barrel, patched with gold fur
    lump(p,[[24,34],[25,20],[32,12],[44,9],[54,14],[61,25],[61,38],[55,45],[40,47],[28,45]],b,{depth:15,bias:.03},q=>{
      q.path(flow([[27,17],[40,14],[52,19],[62,33]]),b[0]);q.path(flow([[28,18],[40,15],[52,20],[61,33]]),b[4]);
      for(const[x,y,s]of[[45,12,3],[54,17,2],[38,20,3],[47,23,3],[57,30,2],[42,29,3],[52,33,3],[38,38,3],[47,41,3]])tuft(q,x,y,s);});
    for(const L of[[[28,44],[28,49],[23,54]],[[40,46],[42,50],[39,55]],[[51,45],[55,49],[52,55]]])leg(p,L,k,1.9,1.1);
    // the hood, pulled well down over the face
    p.at(0,a);
    lump(p,[[8,34],[10,26],[16,19],[24,16],[31,20],[34,30],[32,41],[25,47],[17,44],[10,39]],h,{depth:13,bias:.02},q=>{
      for(const[x,y,s]of[[22,20,3],[29,24,2],[21,28,3],[29,35,3]])tuft(q,x,y,s);
      q.path(flow([[8,33],[14,28],[21,32],[23,43]]),h[4]);});
    // the head in its shadow. On frame 1 it knocks.
    p.at(a?-1:0,a?7:0);
    lump(p,[[7,34],[11,31],[17,32],[21,37],[19,43],[14,46],[8,44],[6,39]],h,{bias:.12},q=>{q.path([[7,43],[9,44],[12,43]],'#1c0c20');});
    hair(p,flow([[8,34],[4,32],[2,36]]),k[0]);part(p,q=>q.limb([[2,37],[2,41]],1,1.2,h),{line:null});                               // three-jointed club
    eye(p,8,38,1.7,2.6,'#ffc040',{line:'#1c0c20',g:1});eye(p,14.6,38.4,3.4,3.7,'#ffb430',{pupil:'#2c1018',pr:1.2,px:-.5,py:.4,line:'#1c0c20'});
    p.at(0,0);
    if(f)for(const[x,y,X2,Y2]of[[3,53,1,51],[22,51,25,49],[19,55,22,57]])p.line(x,y,X2,Y2,'#ffd040');
  },
  mini(p,f){
    mini(p,['.....hhhh.....','...hhyhhhbbb..','..hhhhhhbybbb.','..hyhhhybbbybb','..hhhhhhbybbbb','.hhhhhyhbbbybb','..HhhhhhbbbbbB','...HHHHHBBBBB.'],
      {h:'#8a5030',H:'#4c2824',b:'#b87440',B:'#6c3828',y:'#f0c868'},{x:1,y:3});
    const y=f?1:0;p.rect(1,9+y,4,3,'#5c3028');p.line(0,9+y,0,11+y,'#24102c');p.line(1,12+y,4,12+y,'#24102c');p.rect(2,9+y,2,2,'#ffb430');p.set(2,10+y,'#2c1018');p.set(3,9+y,'#fff0a8');steps(p,[5,8,11],11,f,'#24102c',3);
  }});

// Trapdoor spider, caught answering the door.
defBug('trapdoor',{latin:'Bothriocyrtum californicum',size:'18–33 mm',
  fact:'The oldest spider ever recorded was a trapdoor spider called Number 16. She lived 43 years, all of them in the same burrow.',
  draw(p,f){
    const c=['#2c1420','#5c2828','#94482c','#c87840','#f8c080'],d=['#20101c','#3c1c24','#642e28','#8c4c34','#b47850'],e=['#4c3428','#74503a','#a07850','#c8a070','#e8cc98'],ms=['#2c4c24','#4c7c2c','#7cac3c','#acd458','#dcf08c'],silk=['#a89ca8','#d4c8c8','#f0e8dc','#fffaf0'],a=f?0:-1;
    // the lid, held up from inside: moss on the roof, cork at the edge, silk on the ceiling
    lump(p,[[4,14-a],[10,6-a],[24,2-a],[42,4-a],[56,12],[62,24],[61,33],[50,31],[34,25-a],[16,21-a]],e,{bias:.1},q=>{
      q.poly(soft([[8,14-a],[20,10-a],[38,12-a],[52,20],[58,31],[48,29],[30,24-a],[14,19-a]]),silk[1]);q.poly(soft([[12,14-a],[22,11.5-a],[37,14-a],[48,21],[52,28],[42,25],[30,21-a],[18,17-a]]),silk[2]);
      q.path(flow([[18,14-a],[30,15-a],[42,20],[48,25]]),silk[0]);q.path(flow([[24,13-a],[36,15.5-a],[46,21]]),silk[3]);});
    lump(p,[[3,12-a],[6,6-a],[14,2-a],[26,1-a],[42,3],[55,9],[62,20],[62,27],[56,16],[44,9],[28,6-a],[12,9-a]],ms,{bias:0,depth:4},q=>{for(const[x,y]of[[14,5-a],[25,3-a],[38,5],[49,10],[57,18]])q.ell(x,y,1.6,1,ms[4]);});
    // burrow mouth: dark, and silk-lined
    lump(p,[[3,50],[9,41],[22,36],[42,35],[55,40],[61,50],[61,57],[48,61],[16,61],[3,57]],e,{depth:9,bias:.02},q=>{for(const[x,y]of[[10,56],[24,59],[50,57],[56,52]]){q.ell(x,y,2,1.2,e[1]);q.set(x-1,y-1,e[4]);}});
    part(p,q=>{q.ell(33,45,24,8.6,silk[1]);q.ell(33,44.4,24,8,silk[3]);q.ell(33,45.6,22,7,'#1a0c18');},{line:'#5c4a4c'});
    // two far legs shoving the lid, two more feeling round the back
    leg(p,[[24,34],[13,30],[11,17-a]],d,2.2,1.2);leg(p,[[31,32],[26,24],[24,13-a]],d,2.2,1.2);
    leg(p,[[38,33],[47,27],[55,37]],d,2.2,1.1);leg(p,[[41,36],[54,34],[60,45]],d,2.2,1.1);
    lump(p,[[34,34],[44,31],[52,36],[53,45],[45,49],[35,47]],['#4c3038','#785058','#a47c78','#c8a498','#e8d0c0'],{dither:.4});            // abdomen, still indoors
    // jaws like two boxing gloves, folded fangs
    lump(p,[[11,43],[16,39],[21,42],[21,50],[16,53],[11,50]],d,{});
    lump(p,[[17,43],[23,38],[29,42],[30,50],[24,55],[18,52]],c,{bias:.02});part(p,q=>{q.limb([[26,53],[20,56]],1.3,.5,['#1a0c18','#3c1c28','#7c4850']);q.limb([[17,52],[13,55]],1.1,.5,['#1a0c18','#3c1c28','#7c4850']);});
    // the carapace, polished like a conker
    lump(p,[[14,36],[17,28],[25,24],[35,25],[42,32],[43,40],[36,46],[25,46],[17,42]],c,{depth:9,bias:-.02},q=>{q.path(flow([[27,25],[33,34],[42,37]]),c[1]);q.path([[33,34],[37,45]],c[1]);q.path([[34,33],[41,29]],c[1]);q.ell(23,27,3,1.2,'#ffe8c8');});
    // four near feet on the doorstep
    for(const L of[[[20,45],[7,40],[5,51],[3,57]],[[28,47],[24,48],[20,55],[15,59]],[[35,46],[42,46],[41,54],[37,59]],[[41,43],[54,43],[56,51],[58,57]]])part(p,q=>{q.limb(L.slice(0,2),2.4,2.6,c);q.limb(L.slice(1),2.6,1.1,c);q.line(L[1][0]-1,L[1][1]-2,L[2][0]-2,L[2][1]-1,c[4]);});
    // eight eyes huddled on one little bump: two that matter
    p.ell(18.6,33.4,2,2.6,'#180814');p.ell(26.4,34,3.2,3.4,'#180814');p.rect(25,32,2,2,'#ffffff');p.set(24,33,'#ffffff');p.set(18,32,'#ffffff');p.set(17,32,'#ffffff');p.set(28,36,'#8c4c5c');for(const[x,y]of[[22,30],[24,29],[22,36],[31,33],[31,36],[15,35]])p.set(x,y,'#180814');
  },
  mini(p,f){const k='#3c1c24',c='#a85834',a=f?1:0;
    // wearing the front door as a hat
    mini(p,['....mmmmmm....','..mmMmmMmmmm..','.mmmmmmmmmMmm.','.eeeeeeeeeeee.'],{m:'#7cac3c',M:'#c4e070',e:'#c8a070'},{x:1,y:1-a+1,k:.3});
    mini(p,['...cCCccaaa...','..cCCcccaaaa..','..wkcwkcaaaA..','..kkckkcaAA...','...dcdc.......'],{c,C:'#e09058',d:'#642e28',a:'#c0988c',A:'#8c6460',k:'#180814',w:'#ffffff'},{x:1,y:7,k:.28});
    for(const P of[[[2,9],[0,8],[0,11]],[[3,11],[1,12],[1-0,14+a-1]],[[5,12],[4,14-a+1]],[[8,12],[9,15-a]],[[11,12],[12,14+a]],[[13,11],[14,12],[14,15-a]],[[13,9],[15,9],[15,12]]])p.path(P,k);
    p.line(12,7,14,6-a,k);
  }});

// Mole cricket: a cricket from the neck back, a mole from the neck forward.
defBug('molecricket',{latin:'Gryllotalpa gryllotalpa',size:'35–46 mm',
  fact:'Digs a burrow shaped like a trumpet, then sings inside it. The ground does the amplifying.',
  draw(p,f){
    const b=['#341a26','#5e3029','#8e5430','#bc803e','#e4b868'],d=['#301824','#54302a','#7c4c2c','#a47038','#cc9c58'],l=['#7c4c34','#b8844c','#e4b870','#f8dc9c','#fff4cc'],sp=['#6c3c34','#a86c40','#dca458','#f8d084','#fff0b8'],cl=['#2c1824','#5c3434','#98605c','#dcb098','#fff4e0'],a=f?1:0;
    // a digging hand: broad palm, four claws like a garden fork. (x,y) wrist, ang = where the fingers point, s = size
    const spade=(x,y,ang,r,s)=>{const cs=Math.cos(ang)*s,sn=Math.sin(ang)*s,P=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs];
      for(const[v,len,lean,w]of[[-6.6,8,-2.5,2],[-2.4,11,-1,2.2],[2.2,10.5,1.2,2.2],[6.2,7,3,1.8]])lump(p,[P(7,v-w),P(7+len*.6,v-w*.8+lean*.5),P(7+len,v+lean),P(7+len*.5,v+w+lean*.3),P(6,v+w)],cl,{sharp:1,bias:-.12});
      lump(p,[P(-3,-3.5),P(3,-7.5),P(8,-9),P(10.5,-4),P(9.4,0),P(10.5,4.4),P(8,8.4),P(3,7),P(-3,3.5)],r,{bias:-.02},q=>{for(const v of[-4.4,0,4.2]){const A=P(9.6,v),B=P(5.4,v*.8);q.line(A[0],A[1],B[0],B[1],r[1]);}});};
    hair(p,flow([[56,38],[61,33],[61,25]]),d[0]);hair(p,flow([[56,44],[61,49],[61,57]]),d[0]);                             // tail feelers
    leg(p,[[41,46],[45,52],[43,58]],d,1.6,.7);leg(p,[[48,43],[58,48],[58,58]],d,2,.7);
    part(p,q=>q.limb([[30,27],[23,20]],4.4,4,d));spade(20.5,18+a,Math.PI*1.22,sp,.88);                                       // far hand, raised
    lump(p,[[38,30],[49,30],[57,35],[59,41],[54,47],[42,49]],l,{bias:.02},q=>{for(const x of[45,49.5,54])q.path(flow([[x,28],[x+2,38],[x-2,50]]),l[1]);});   // soft abdomen
    part(p,q=>q.limb([[46,31],[56,34],[62,37]],2,.6,['#7c4c34','#b8844c','#f0cc94']));                                       // hind wing, furled into a spike
    lump(p,[[38,23],[46,24],[53,29],[55,35],[48,36],[40,34]],d,{bias:-.04,depth:5},q=>{for(const[u,v]of[[27,31],[30,34],[33,37]])q.path(flow([[38,u-2],[46,u],[55,v]]),d[0]);});
    part(p,q=>{q.limb([[43,44],[54,45]],3.6,2.6,b);q.limb([[54,45],[52,52],[48,59]],2,.8,b);for(const[x,y]of[[55,50],[54,53]])q.line(x-1,y,x+1,y+1,d[0]);});    // hopping leg it hardly uses
    lump(p,[[19,36],[21,26],[28,20],[37,20],[45,27],[47,37],[43,46],[34,50],[25,47]],b,{depth:14,dither:.45,bias:.02},q=>{q.path(flow([[23,28],[30,23],[38,25]]),'#fff0b0');q.path(flow([[41,24],[43,35],[38,48]]),b[1]);});   // big velvet collar
    leg(p,[[36,48],[36,53],[32,59]],b,1.8,.8);
    hair(p,flow([[13,32],[8,29],[3,31]]),d[0]);hair(p,flow([[15,31],[12,26],[14,21]]),d[0]);
    lump(p,[[9,38],[11,32],[17,29],[23,32],[25,39],[21,45],[14,46],[10,43]],d,{bias:0});
    part(p,q=>q.limb([[11,43],[8,46]],1.4,1,l));part(p,q=>q.limb([[15,44],[13,48]],1.5,1.1,l));                          // palps
    eye(p,14.6,37,3,3.4,'#4c2440',{g:2,glow:'#c07898'});p.set(20,33,'#ffe8a0');p.set(18,32,'#ffe8a0');
    part(p,q=>q.limb([[30,44],[24,49]],5,4.6,b));spade(22,50-a,Math.PI*.98,sp,1);                                             // near hand, planted
    if(f)for(const[x,y,s]of[[3,40,2],[8,8,1],[26,6,2],[5,19,1]])p.rect(x,y,s,s,'#74503a');                                 // dirt
  },
  mini(p,f){
    mini(p,['....bbbb......','..hbbLLbbb....','.hhbbLbbbbww..','hhhbbbbbbbwwww','hkWhbbbbbBDwwDD','hkkhbbbbbBDdDd.','.hhsssbbBBDdDd','.sssssSBB..dd.','cSsSsSs.......','.cSsSsS.......','c.csss........'],
      {b:'#a86a34',L:'#dca458',B:'#743c2c',h:'#7c4c2c',k:'#1c1018',W:'#ffffff',w:'#8c5830',l:'#f0cc94',D:'#c89458',d:'#a06c40',s:'#e8b468',S:'#a86c40',c:'#f4e0c8'},{x:1,y:f?2:3,k:.28});
    p.path([[3,6],[1,4],[0,5]],'#301824');p.line(14,7,15,4,'#301824');steps(p,[9,12],12,f,'#301824',3);
  }});

// Velvet worm: blue plush on fifteen pairs of stubby legs. Shoots glue from its face.
defBug('velvetworm',{latin:'Euperipatoides rowelli',size:'30–50 mm',
  fact:'It catches dinner by squirting glue from both sides of its face. They hunt in packs, and the bossiest female always eats first.',
  draw(p,f){
    const b=['#24285c','#38509c','#4c7ccc','#74a8ec','#b0d8fc'],o='#f89c58',a=f?1:0;
    // one stretch of worm: legs first, then the ringed, dotted tube
    const tube=(path,r0,r1,rings,nLegs,legLen)=>{
      const seg=[];let L=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(l);L+=l;}
      const pt=t=>{let s=t*L;for(let i=0;i<seg.length;i++){if(s<=seg[i]||i===seg.length-1){const u=s/seg[i],A=path[i],B=path[i+1];return[lerp(A[0],B[0],u),lerp(A[1],B[1],u),(B[0]-A[0])/seg[i],(B[1]-A[1])/seg[i]];}s-=seg[i];}};
      for(let i=0;i<nLegs;i++){const[x,y]=pt((i+.6)/nLegs),r=lerp(r0,r1,(i+.6)/nLegs),s=(i+a)%2;leg(p,[[x,y+r*.5],[x-2+s,y+r+legLen]],['#24285c','#304484','#4068b0','#6090d4','#90b8f0'],2.6,1.5);p.rect(x-3+s,y+r+legLen+1,3,1,'#fce0a8');}
      part(p,q=>{q.limb(path,r0,r1,b);q.clip();
        for(let i=1;i<rings;i++){const t=i/rings,[x,y,dx,dy]=pt(t),r=lerp(r0,r1,t);if(i%2)q.path(flow([[x-dy*r,y+dx*r],[x+dx*1.4,y+dy*1.4],[x+dy*r,y-dx*r]]),b[1]);else for(const k of[-.65,-.1,.5]){q.set(x+dy*r*k,y-dx*r*k,o);q.set(x+dy*r*k-1,y-dx*r*k,'#ffd0a0');}}});};
    tube([[56,34],[52,23],[43,18],[32,20]],6.4,2.6,14,5,3);                                    // the far half, doubling back
    tube([[14,24+a],[19,37],[30,44],[44,44],[55,34]],7.4,7.4,20,7,4);                             // the near half
    // head: ringed feelers, tiny eyes, glue nozzle
    for(const P of[[[17,17],[17,9],[23,3+a]],[[10,17],[7,10],[2,6-a]]]){part(p,q=>{q.limb(P,1.8,1,b);q.clip();for(let y=2;y<17;y+=2)q.line(0,y,30,y,b[1]);});}
    p.at(0,a);
    part(p,q=>{q.ball(13,23,8.4,8.4,b);q.clip();for(const[x,y]of[[18,19],[20,24],[15,17],[18,28]])q.set(x,y,o);});
    p.ell(9.5,22,2.4,2.8,'#141428');p.rect(8,20,2,2,'#ffffff');p.set(10,24,'#6c88c8');p.ell(17,22,1.4,2.2,'#141428');p.set(17,21,'#ffffff');
    p.path([[7,27],[8,28],[10,28],[11,27]],'#1c2450');
    p.rect(16,26,3,1,'#f090a8');
    // glue nozzle on the cheek (there is one on the other side too)
    part(p,q=>q.limb([[14.6,29.6],[13,31.4]],1.5,1.1,b));
    p.at(0,0);
    if(f)part(p,q=>q.limb(flow([[12,34],[9,37],[10,41],[5,43],[6,47],[3,50]]),.9,.5,['#dcecff','#ffffff']),{line:'#7c9cd0'});
  },
  mini(p,f){
    for(const[i,x]of[3,6,9,12].entries()){const u=(i+f)%2;p.rect(x-u,11,2,3-u,'#4668a8');}
    mini(p,['a...a.........','.a.a......bbb.','.bbb.....bboBb','bkwbb.....bbob','bkkbob.....bbb','bbbbbbb...bobb','.bbobbobbobbbB','..bbbbbbbbboB.','...BBoBBoBBB..'],{b:'#6c98dc',a:'#5078c0',B:'#3c5290',o:'#f8a060',k:'#141428',w:'#ffffff'},{x:1,y:2,k:.3});
  }});

// ═══ THE SEA AND THE MOON ═══════════════════════════════════════════

// Giant isopod: a pillbug the size of a loaf, with sunglasses.
defBug('isopod',{latin:'Bathynomus giganteus',size:'190–360 mm',
  fact:'One in a Japanese aquarium went five years without eating. The keepers kept offering.',
  draw(p,f){
    const s=['#54346c','#8c68a0','#c098c4','#e4c4dc','#fff0f8'],l=['#48305e','#75568c','#a884b4','#d0aece','#f4e0ec'],dk=['#3c2854','#5c4078','#846498'],a=f?1:0;
    for(let i=0;i<7;i++){const x=18+i*5.6;leg(p,[[x,46],[x-3,51],[x-2+(i%2?a:-a),57]],dk,1.4,.7);}                          // far legs
    // tail fan, spiked like a comb
    lump(p,[[49,36],[56,36],[61,42],[62,48],[60,52],[59,49],[57,54],[56,50],[53,55],[52,51],[48,50]],l,{sharp:1,bias:0},q=>{q.line(50,42,59,46,l[1]);q.line(50,46,56,51,l[1]);});
    p.at(0,a);
    // one overlapping plate: a tall curved band that ends in a point over each leg
    const plate=(x,top,w,r)=>part(p,q=>{q.ball(x,42,w,42-top,r,{light:[-.35,-.8]});q.rect(0,47,64,17,null);q.poly([[x-w*.92,47],[x+w*.35,47],[x-w*.1,53],[x-w*.45,53]],r[1]);q.line(x-w*.9,47,x-w*.45,53,r[2]);
      q.clip();q.curve(x-w*.2,top-2,x-w*1.05,top+9,x-w*.75,47,r[4]);});
    for(const[x,t]of[[52.5,33],[50.5,30],[48,27.6]])plate(x,t,6,l);                                                                // small tail rings
    for(let i=6;i>=0;i--)plate(17.6+i*4.9,[20,16.4,14.4,14,15.6,18.4,22.6][i],9.6,s);                                          // seven great plates
    p.at(0,0);
    for(let i=0;i<7;i++){const x=17+i*5.6;leg(p,[[x,50+a],[x-3,54],[x-5+(i%2?a:-a),59]],l,1.8,.9);}                          // seven near legs
    p.at(0,a);
    // long feelers, then the head shield, then the shades
    leg(p,flow([[10,45],[3,46],[2,53],[7,59-a]]),l,1.6,.6);
    lump(p,[[4,40],[6,31],[13,26],[21,28],[25,36],[24,44],[18,50],[10,50],[5,46]],s,{bias:.0,depth:9},q=>{q.path(flow([[5,34],[12,31],[23,34]]),s[1]);q.path(flow([[6,33],[13,30],[23,33]]),s[4]);});
    part(p,q=>{q.poly([[9,36],[23,35],[20,43],[12,43]],'#182850');q.clip();q.poly([[10,36],[17,35],[13,41],[11,41]],'#3c74b0');q.line(12,37,16,36,'#e8fcff');q.line(12,38,14,38,'#e8fcff');q.line(19,41,20,38,'#5890c8');},{line:'#241838'});
    part(p,q=>{q.poly([[3,36.6],[7,36.6],[7,43],[4,42]],'#182850');q.set(4,38,'#e8fcff');q.set(5,38,'#8cc8f0');},{line:'#241838'});p.line(7,37,10,37,'#241838');
    part(p,q=>q.limb([[8,45],[4,42.6]],1.2,.7,l));p.path([[10,47],[12,48],[16,47]],s[0]);p.rect(19,45,3,1,'#f0a0c0');
  },
  mini(p,f){
    mini(p,['....wllwll....','..wllwllwllw..','.wLwlLwlLwlLw.','.wLwlLwlLwlLwl','nnnwnLwlLwlLwl','ncnncnlLlLlLlL','lwwwlLlLlLlLlL','LlllLL.LL.LL.L'],{l:'#d8b4d4',w:'#fff4fa',L:'#9874a8',n:'#182850',c:'#a8e8ff'},{x:1,y:4,k:.32});
    p.path([[1,11],[0,12],[0,14]],'#5c4078');steps(p,[3,5,7,9,11,13],12,f,'#4c3464');
  }});

// Water bear: a gummy bear with eight stubby legs and a vacuum-cleaner mouth.
defBug('tardigrade',{latin:'Milnesium tardigradum',size:'up to 1 mm',
  fact:'A lander carrying thousands of dried ones crashed into the Moon in 2019. Nobody has been up to check on them.',
  draw(p,f){
    const r=['#8c4a34','#c47e3c','#ecb254','#f8d484','#fff2c0'],d=['#6c3634','#9c5c34','#c88c44','#dcac60','#ecc888'],a=f?1:0;
    // stubby leg ending in a spray of claws
    const stub=(x,y,x2,y2,c,w)=>{part(p,q=>q.limb([[x,y],[x2,y2]],w,w*.8,c));for(const k of[-3,-.6,1.8]){p.line(x2+k,y2+w*.8,x2+k-1.6,y2+w*.8+2.6,'#fff4dc');p.line(x2+k+1,y2+w*.8,x2+k-.6,y2+w*.8+2.6,'#5a3038');}};
    stub(15,42,11,49,d,4.6);stub(29,44,25,50,d,4.6);stub(41,44,38,50,d,4.6);stub(54,38,59.5,45,d,3.6);
    p.at(0,a);
    part(p,q=>{q.ball(52,38,9,10.5,r);q.ball(44.5,31,13,15.5,r);q.ball(33,27,13.5,16.5,r);q.ball(21,28,11,14,r);
      q.clip();for(const[x,y,h]of[[27,11,33],[40,12,34],[52,18,32]]){q.curve(x,y,x+5,y+h/2,x-1,y+h,r[1]);q.curve(x+1,y,x+6,y+h/2,x,y+h,r[4]);}});
    p.at(0,0);
    stub(22,43,17,52,r,5.4);stub(35,45,32,53,r,5.6);stub(46,44,44,52,r,5);stub(53,43,57,50.5,r,4.4);
    p.at(0,a);
    part(p,q=>{q.ball(16,30,11.5,11.5,r);q.clip();q.curve(24,19,30,30,24,42,r[1]);});
    // round tube mouth, front and centre
    part(p,q=>{q.limb([[13,34],[7,35]],6,5.2,r);});
    part(p,q=>{q.ell(5,35,3,4.6,'#d87868');q.ell(4.6,35,2,3.4,'#8c3448');q.ell(4.4,35.4,1,2,'#3c1428');q.line(3,32,4,31,'#ffc8b0');});
    p.ell(9,25.5,1.7,2,'#241420');p.set(8,24.5,'#ffffff');p.set(9,24.5,'#ffffff');p.ell(19,26,1.9,2.2,'#241420');p.rect(18,25,1,1,'#ffffff');p.rect(18,24.6,2,1,'#ffffff');
    p.ell(20.5,31.5,2.4,1.4,'#f09a68');
  },
  mini(p,f){
    mini(p,['......yyy.....','..yyyyyyoyyy..','.yyyyyyoyyoyy.','.ykykyyoyyoyyy','PPyyyyyoyyoyyy','PDyyyyoooyoyoo','PPyyyooyoooyo.','.yyyooooooooo.'],{y:'#fcdc88',o:'#e0a448',P:'#d87868',D:'#4c1c30',k:'#241420'},{x:1,y:3,k:.32});
    for(const[i,x]of[3,6,9,12].entries()){const u=(i+f)%2;p.rect(x-1,11,3,3-u,'#6c3634');p.rect(x-1,11,2,2-u,'#e0a448');}
  }});

// ═══ THE SHIP (fictional from here on) ═══════════════════════════════════════════

// Radio cockroach: chrome shell, tuning dial on its back, two aerials always searching.
defBug('radiocockroach',{latin:'Periplaneta frequentia',size:'one AM wavelength',
  fact:'Survives everything, including jazz. If one is playing your song, it has already read your post.',
  draw(p,f){
    const c=['#1c2048','#3c4c80','#7494c0','#b8d4ec','#ffffff'],k=['#12162c','#28305c','#485888','#7c90b8','#b8cce8'],mg='#ff4fb0',cy='#48f0e0',gr='#a8ff60',wood=['#5c2430','#98442c','#d07c3c','#f4b45c','#ffe09c'],a=f?1:0;
    // radio waves off the aerial tips
    const wave=(x,y,dir,big)=>{const n=big?4:2;for(let t=-n;t<=n;t++)p.set(x+dir*((big?8:5)-Math.round(t*t/(big?6:3))),y+t,big?'#2ab8b8':cy);};
    for(const big of f?[0,1]:[0]){wave(10,7,-1,big);wave(37,6,1,big);}
    // tail feelers and the far legs, spiny as only a cockroach's can be
    part(p,q=>{q.limb([[56,42],[62,37]],1.5,.6,k);q.limb([[57,45],[62,45]],1.5,.6,k);});
    const spiny=(L,r)=>{for(let i=1;i<4;i++){const u=i/4,x=lerp(L[1][0],L[2][0],u),y=lerp(L[1][1],L[2][1],u);p.line(x-2,y-1,x+2,y+1,k[0]);}leg(p,L,r,2,.7);};
    spiny([[22,46],[12,46],[5,56]],k);spiny([[34,48],[30,52],[23,58]],k);spiny([[48,47],[57,49],[61,58]],k);
    // telescopic aerials: three stages and a red bobble
    for(const[P,T]of[[[17,30],[10,7]],[[24,28],[37,6]]]){const m=u=>[lerp(P[0],T[0],u),lerp(P[1],T[1],u)];part(p,q=>{q.limb([m(0),m(.45)],1.5,1.5,k);q.limb([m(.45),m(1)],.6,.6,['#7494c0','#b8d4ec','#ffffff']);});part(p,q=>q.ball(T[0],T[1],2.4,2.4,'#ff4048',{spec:true}));}
    // wing cases: polished chrome round a walnut cabinet, with a speaker grille and two knobs
    lump(p,[[22,40],[25,31],[36,25],[49,27],[58,34],[62,43],[56,49],[42,52],[27,50]],c,{depth:9,bias:-.02},q=>{
      q.path(flow([[24,34],[38,28],[52,31],[62,42]]),k[0]);q.path(flow([[24,35],[38,29],[52,32],[61,43]]),mg);
      q.poly([[32,35],[50,35],[57,41],[54,47],[34,47]],k[0]);q.gpoly([[33,36],[50,36],[56,41],[53,46],[35,46]],wood,{from:[33,34],to:[52,50]});
      for(let y=0;y<4;y++)for(let x=0;x<5;x++)q.rect(35+x*2.6+(y&1),37+y*2.4,1.4,1.4,k[0]);
      q.ell(51.4,39.6,1.6,1.6,'#ffe8a0');q.ell(51.6,44,1.4,1.4,gr);q.set(51,39,'#8c4c2c');});
    for(const L of[[[25,48],[16,51],[10,59]],[[37,51],[38,55],[32,60]],[[49,50],[56,53],[53,60]]]){spiny(L,c);p.rect(L[1][0]-1,L[1][1]-1,2,2,cy);}
    // head, tucked under the dashboard
    lump(p,[[5,41],[9,38],[15,40],[17,47],[14,53],[9,53],[5,48]],k,{bias:-.04});part(p,q=>q.limb([[9,52],[6,55]],1.3,.8,k));
    eye(p,9.4,44,2.8,3.2,'#a8ff60',{line:'#10281c',glow:'#f0ffd0'});
    // the collar shield is a tuning dial
    lump(p,[[9,38],[11,30],[18,25],[27,26],[33,32],[33,41],[27,47],[17,47],[11,44]],c,{depth:5,bias:-.02});
    p.ell(21.5,36,8,7.4,k[0]);p.ell(21.5,36,7,6.4,'#145054');p.ell(21.5,35.6,6,5.4,'#1c8c84');p.ell(20.6,34,4,3,'#30b8a4');
    for(let i=0;i<9;i++){const u=Math.PI*(1+i/8);p.set(21.5+Math.cos(u)*5.8,38+Math.sin(u)*6.2,i%2?'#a8f0d8':'#ffffff');}
    p.line(21.5,39,f?25:17.6,f?33:32.6,'#ffec60');p.rect(20.5,38,3,2,'#ff4048');p.rect(17,41,9,1,'#145054');
  },
  mini(p,f){
    mini(p,['r......r......','.c....c.......','..c..c........','..cwwwcwww....','.cDDDccmmmcc..','.DDyDDccccmmc.','.cDyDCWkWkWcmc','GCDDDCkWkWkWcc','GGCCCCWkWkWkC.','.CC..CCCCCC...'],
      {r:'#ff4048',c:'#b8d4ec',w:'#ffffff',C:'#50689c',D:'#1ca090',y:'#ffec60',m:'#ff4fb0',G:'#a8ff60',k:'#28182c',W:'#d8843c'},{x:1,y:2,k:.3});steps(p,[4,8,12],12,f,'#1c2048');
    if(f){p.set(0,1,'#48f0e0');p.set(10,1,'#48f0e0');}
  }});

// Cyber ant: gunmetal, hinges and one long glowing visor. Lifts fifty times its own hard drive.
defBug('cyberant',{latin:'Formica processor',size:'8 mm, 64 GB',
  fact:'Every colony is one computer, and every ant thinks it is the mouse.',
  draw(p,f){
    const c=['#1c1840','#48407c','#8880bc','#c8c4f0','#ffffff'],j=['#141430','#2c2c5c','#4c4c90','#8080c0','#b8b8e8'],mg='#ff3fa8',mg2='#ffb0e0',cy='#40f0ff',a=f?1:0;
    // a jointed strut: thin rod, glowing hinge, blade foot
    const strut=(L,r,lit)=>{part(p,q=>{q.limb([L[0],L[1]],1.6,1.4,r);q.limb([L[1],L[2]],2.4,.5,r);});p.rect(L[1][0]-1,L[1][1]-1,2,2,lit);};
    strut([[30,39],[21,43],[19,57]],j,'#2090a8');strut([[35,38],[42,20],[45,57]],j,'#2090a8');strut([[38,38],[56,32],[61,57]],j,'#2090a8');
    // tail section with reactor rings and an exhaust
    part(p,q=>{q.limb([[57,16+a],[61,10+a]],2,1,j);});p.rect(60,8+a,3,2,f?mg2:mg);
    lump(p,[[37,30],[38,20],[45,12],[54,11],[61,18],[62,28],[57,37],[48,40],[40,37]].map(([x,y])=>[x,y+a]),c,{depth:12,bias:.02},q=>{for(const[x,k]of[[43,0],[49.5,1],[56,2]]){const S=flow([[x+1,8+a],[x+5,25+a],[x-1,43+a]]);q.path(S,j[0],3);q.path(S,k===a?mg2:mg);}});
    part(p,q=>q.ball(39,38,3.8,4.4,j));p.rect(38,36,2,2,mg);
    lump(p,[[23,38],[25,32],[31,30],[37,33],[38,39],[34,44],[27,44]],c,{bias:0},q=>{q.path(flow([[28,29],[28,37],[30,46]]),c[0]);q.path(flow([[33,30],[34,37],[34,46]]),c[0]);});
    strut([[27,42],[15,47],[9,59]],c,cy);strut([[32,43],[29,51],[25,60]],c,cy);strut([[36,42],[48,46],[51,60]],c,cy);
    // elbowed aerials
    hair(p,[[12,16],[13,7],[5,3]],j[1]);hair(p,[[18,15],[23,6],[31,3-a]],j[1]);for(const[x,y]of[[5,3],[31,3-a]]){p.ell(x,y,1.4,1.4,cy);p.set(x-1,y-1,'#ffffff');}
    // jaws like bolt cutters
    part(p,q=>{q.limb([[8,35],[2.6,39],[4,46]],2.4,.7,j);});
    lump(p,[[4,28],[6,20],[13,15],[21,16],[27,22],[28,30],[23,37],[14,39],[7,36]],c,{depth:9,bias:0},q=>{q.path(flow([[8,18],[15,19],[23,18]]),c[1]);q.line(20,33,25,30,c[0]);});
    part(p,q=>{q.limb([[17,37],[10,42-a],[8,50-a]],3,.8,c);});for(const[x,y]of[[12,44],[11,47]])p.set(x-1,y-a,j[0]);p.rect(16,36,2,2,mg);
    // visor
    part(p,q=>{q.poly([[3,24],[12,21],[27,24],[26,31],[13,30],[4,31]],'#0c5c80');q.clip();q.poly([[4,25],[12,22.4],[25,25],[24,30],[13,28.6],[5,30]],'#20c8f0');q.poly([[4,25],[12,22.4],[25,25],[25,26.6],[12,24.6],[4,27]],'#a0fcff');q.poly([[f?17:9,20],[f?21:13,20],[f?19:11,32],[f?15:7,32]],'#ffffff');},{line:'#141030'});
  },
  mini(p,f){
    mini(p,['c....c........','.k..k.....www.','.wwww....wmlm.','wllllw..wlmlml','CNNCCl..llmlml','cNNNCl.lkLmLmL','kllllkllkLLmL.','l.kkkkLLk.....','l.............'],
      {c:'#40f0ff',k:'#2c2858',w:'#ffffff',l:'#b0acdc',L:'#6860a0',C:'#18b0e0',N:'#c8ffff',m:'#ff3fa8'},{x:1,y:3,k:.3});steps(p,[5,8,11],11,f,'#24204c',3);
  }});

// Void fruit fly: a fly-shaped hole with the night sky showing through.
defBug('fruitfly',{latin:'Drosophila vacui',size:'2.5 mm (outside)',
  fact:'Time flies like an arrow. Void fruit flies like an entropic banana.',
  draw(p,f){
    const v=['#120c30','#1c1444','#2c1c60','#442880'],rim='#9a7cf8',up=f?5:0;
    const sky=(q,stars,neb)=>{q.clip();for(const[x,y,rx,ry,c]of neb)q.ell(x,y,rx,ry,c);for(const[x,y,b]of stars){q.set(x,y,'#ffffff');if(b){q.set(x-1,y,'#a0b8ff');q.set(x+1,y,'#a0b8ff');q.set(x,y-1,'#a0b8ff');q.set(x,y+1,'#a0b8ff');}}};
    const pane=(w,al)=>part(p,q=>{q.gpoly(w.pts,al?['#6858c0','#8c80dc','#b0a8f0']:['#8878dc','#b0a4f4','#d0ccff','#f0f0ff'],{from:w.at(1,-1),to:w.at(0,1)});q.clip();for(const s of[-.75,-.35,.1,.55])w.vein(q,s,al?'#5040a0':'#7060c8');w.cross(q,.45,al?'#5040a0':'#7060c8',-.4,.2);w.cross(q,.65,al?'#5040a0':'#7060c8',0,.6);},{line:'#382878'});
    pane(wing(31,27,39+up,2+up,8,8,{peak:1.5}),true);
    for(const L of[[[23,40],[17,46],[19,53]],[[28,41],[27,49],[31,55]],[[33,40],[40,49],[38,57]]])hair(p,L,'#4c3890');
    part(p,q=>{q.limb([[34,36],[44,42],[52,47]],8.4,5,v);sky(q,[[44,38,1],[50,45],[38,43],[48,50],[55,46]],[[46,45,8,3,'#5c2c90'],[49,43,4,1.4,'#a84cb0']]);for(const[x,y]of[[39,30],[44,33],[49,36.5],[54,40]])q.curve(x,y,x+2,y+9,x-5,y+17,'#7858e0');},{line:rim});
    part(p,q=>{q.ball(29,33,9.6,9,v);sky(q,[[28,28,1],[34,34],[25,35],[31,39]],[[30,35,7,2.6,'#5c2c90'],[27,36,3,1.2,'#a84cb0']]);},{line:rim});
    pane(wing(31,29,61,9+up*1.6,8,9,{peak:1.6}),false);
    for(const L of[[[22,40],[13,44],[11,53]],[[27,42],[21,50],[22,58]],[[33,41],[35,49],[30,57]]])part(p,q=>{q.limb(L,1.1,.5,v);},{line:rim});
    for(const[x,y,x2,y2]of[[24,25,21,20],[29,23,28,18],[34,25,36,20]])p.line(x,y,x2,y2,rim);                     // bristles
    // head: two huge ember-red eyes
    part(p,q=>{q.ball(16,33,7.6,8,v);},{line:rim});
    part(p,q=>{q.limb([[13,40],[11,45]],1.6,2.2,v);},{line:rim});hair(p,[[9,30],[5,27],[4,23]],rim);hair(p,[[10,29],[8,24],[9,20]],rim);
    eye(p,9.5,33,3,5,'#d02038',{line:'#401040',g:1});eye(p,17.5,32,5.6,6.4,'#e02840',{line:'#401040',glow:'#ffb090'});
    p.set(20,35,'#ff9080');p.set(18,37,'#ff9080');p.set(21,31,'#ff9080');
  },
  mini(p,f){
    mini(p,f?['','','','.......VVVvv..','.rrr..VVvvvvv.','rwrrrnnVVvvvv.','rrrrrnsnnn....','.rrrnnnnMnnn..','..n..n.nnnsn..','.........nn...']
      :['......VV......','.....VvvV.VVv.','.....VvvVVvvv.','.....VvVVvvvv.','.rrr..VVvvvv..','rwrrrnnVVv....','rrrrrnsnnn....','.rrrnnnnMnnn..','..n..n.nnnsn..','.........nn...'],
      {r:'#e83048',w:'#ffffff',v:'#d8d4ff',V:'#9488e0',n:'#30206c',s:'#ffffff',M:'#b050c0'},{x:1,y:f?2:3,line:'#5c40b0'});
  }});

// Intergalactic jumping bean: a bean, a slit of light, and somebody looking out.
defBug('igbean',{latin:'Sebastiania intergalactica',size:'60 mm, 9 kg',
  fact:'It jumps because something inside it wants to be somewhere else. We all have days like that.',
  draw(p,f){
    const r=['#4c2434','#7c3c38','#b0643c','#d8944c','#f4c878'],y=f?-5:0,tl='#38d8c8',wh='#f4fff4',glow='#a0ffe8';
    if(f){for(const[x,x2]of[[14,10],[30,30],[46,50]])p.line(x,57,x2,60,'#5c4a3a');}else{p.line(4,52,2,49,'#5c4a3a');p.line(59,52,62,49,'#5c4a3a');}
    p.at(0,y);
    part(p,q=>{q.ball(22,39,18,18.5,r,{rot:-.2});q.ball(42,37,18.5,19.5,r,{rot:.2});q.poly([[22,20],[42,17],[42,56],[22,57]],r[2]);
      q.clip();q.ball(33,38,31,20.5,r);                                           // one smooth bean under both lobes
      q.curve(24,14,33,24,42,14,null,3);
      // constellation etched into the shell
      const S=[[41,25],[48,29],[53,37],[47,43],[51,50]];q.path(S,r[1]);for(const[x,yy]of S){q.rect(x-1,yy,3,1,'#ffe8a0');q.rect(x,yy-1,1,3,'#ffe8a0');}
      q.ell(17,25,5,2,'#ffe4a4');q.ell(16,24.4,3,1,'#fffbe0');});
    // the slit, with light leaking out of it
    part(p,q=>{q.poly([[6,40],[14,33],[24,32],[35,36],[39,40],[30,45],[19,47],[11,45]],tl);q.clip();q.poly([[9,40],[15,35],[24,34],[32,37],[35,40],[28,43],[19,45],[12,43]],glow);q.poly([[13,40],[17,37],[24,36],[30,39],[27,41],[19,43]],wh);},{line:'#3c1c30'});
    p.line(3,38,1,36,glow);p.line(4,43,2,45,glow);
    // whoever is in there
    p.ell(20.5,39.6,4,4,'#143c4c');p.ell(20.5,39.6,2.6,2.8,'#0c1424');p.rect(18,37,2,2,'#ffffff');p.set(22,41,tl);
    p.line(12,32,25,30.5,r[1]);
  },
  mini(p,f){
    mini(p,['..yyy..yyy....','.ybbbyybbbbb..','ybbbbbbbbsbbb.','bbtttttbbbbbbB','btwkwwttbbsbBB','bbtttttbbbbbBB','.bbbbbbbbsbBB.','..BBBBBBBBBB..'],{y:'#f8d088',b:'#d08c4c',B:'#8c4a3c',t:'#30d0c0',w:'#e8fff4',k:'#101828',s:'#ffe8a0'},{x:1,y:f?3:6,k:.3});if(f){p.line(4,13,2,15,'#4c2434');p.line(12,13,14,15,'#4c2434');}
  }});

// Bean moth: what was in the bean. Wings like split bean shells with galaxies inside.
defBug('beanmoth',{latin:'Cydia intergalactica',size:'2 light-seconds, folded',
  fact:'Its wings show the stars of the place it was trying to jump to. It has still not mentioned this to anyone.',
  draw(p,f){
    const sh=['#5c2c38','#90482e','#c47c40','#e8b060','#fce0a0'],sp=['#1c1450','#2c2c80','#2c60a8','#30a0b8','#60e0d0'],fz=['#8c5a48','#c08c60','#e8c48c','#fce8bc','#fffbe8'],d=f?4:0;
    // a wing: bean-shell rim, night sky inside, and an eyespot with a slit of light
    const sail=(P,cx,cy,k,ex,ey,er,stars)=>part(p,q=>{const S=soft(P);q.gpoly(S,sh);q.poly(inset(S,cx,cy,k+.07),sh[0]);q.gpoly(inset(S,cx,cy,k),sp);for(const[x,y]of stars)q.set(x,y,'#ffffff');
      q.ell(ex,ey,er+1.6,er+1.6,'#1c1450');q.ell(ex,ey,er+.8,er+.8,'#f4c868');q.ell(ex,ey,er-.2,er-.2,'#2cb8b8');q.ell(ex,ey,er*.42,er-.6,'#f0fff8');});
    sail([[28,30],[18,20+d],[17,8+d],[24,2+d],[33,6+d],[36,18+d]],26,14+d*.8,.66,25,10+d,3,[[27,19+d],[24,17+d]]);                  // far forewing
    sail([[32,36],[46,37],[58,43-d],[60,52-d],[50,59-d],[38,53-d*.5]],46,47-d*.7,.68,50,49-d*.8,3.4,[[42,44],[44,50],[47,42]]);     // near hindwing
    sail([[31,33],[38,16+d],[49,4+d],[60,4+d],[61,17+d],[50,33]],48,18+d*.8,.72,52,13+d,4.2,[[44,25],[41,28],[46,29],[43,19],[52,24]]);   // near forewing
    for(const L of[[[20,42],[14,47],[15,53]],[[24,44],[21,51],[23,57]],[[29,46],[30,52],[34,58]]])hair(p,L,'#7c4838');
    part(p,q=>{q.limb([[27,38],[33,47],[37,55]],7,3,sh);q.clip();for(const y of[43,47,51,55])q.line(20,y+4,44,y-4,sh[1]);});
    for(const L of[[[18,42],[11,44],[8,50]],[[21,44],[16,51],[16,57]],[[26,45],[25,52],[28,58]]])leg(p,L,sh,1,.5);
    // feathered antennae
    plume(p,[[11,29],[6,23],[4,13+(f?1:0)]],2.8,'#fce4b0','#d8a060','#8c4030','#5c2c38');plume(p,[[17,28],[14,19],[17,8+(f?1:0)]],3,'#fce4b0','#d8a060','#8c4030','#5c2c38');
    part(p,q=>{q.ball(25,36,8.6,8,fz);q.clip();for(const[x,y]of[[21,31],[25,30],[29,32],[22,36],[27,36],[25,41],[30,40]])q.line(x,y,x+1,y+2,fz[1]);});
    part(p,q=>{q.ball(15,34,6.8,6.4,fz);q.ell(10,39,2.4,1.4,fz[1]);});
    eye(p,12.5,33,3.6,4.2,'#30c8c0',{pupil:'#0c2838',pr:1.2,px:-.6,py:.6});
  },
  mini(p,f){
    mini(p,f?['','','a.a...........','.a.a...ooooo..','.a..a.obttbboo','..ffoobtwtbbbo','.efffoobttbbo.','.eeffooooooo..','.ffffbbtto....','...oobtwto....','....o.ooo.....']
      :['......oo..ooo.','.a.a.obo.obbbo','..a.aobooobtbo','..a..abobbtwto','..ffaoobbbbto.','.effffobbbbo..','.eeffoooooo...','.ffffbbtto....','...oobtwto....','....o.ooo.....'],
      {a:'#fce8bc',o:'#cc8444',b:'#30389c',t:'#40d8d0',w:'#ffffff',f:'#f8dca8',e:'#0c4850'},{x:1,y:f?1:2,k:.3});
  }});

// ═══ THE QUIET ═══════════════════════════════════════════

/** Torn paper: a polygon with ragged edges, a pale torn rim and flat grey fill. seed keeps the tear still between frames. */
const PAPER_G=['#44464e','#62656e','#868992','#a9acb3','#cdd0d4'],PAPER_E='#f0f0ec',VOICE='#a4f0f4';
function torn(q,P,seed,rim=1.6){
  const rnd=i=>{const s=Math.sin(seed*91.7+i*47.3)*43758.5;return s-Math.floor(s);},rag=(A,k,amp)=>{const o=[];let n=k;for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/2.6));for(let j=0;j<m;j++){const t=j/m,w=(rnd(n++)-.5)*amp;o.push([lerp(a[0],b[0],t)-(b[1]-a[1])/L*w,lerp(a[1],b[1],t)+(b[0]-a[0])/L*w]);}}return o;};
  let cx=0,cy=0,R=0;for(const[x,y]of P){cx+=x/P.length;cy+=y/P.length;}for(const[x,y]of P)R+=Math.hypot(x-cx,y-cy)/P.length;
  q.poly(rag(P,0,2.6),PAPER_E);q.gpoly(rag(inset(P,cx,cy,1-rim/R),500,2),PAPER_G.slice(1));return[cx,cy];}

// Quiet mite: a crumpled scrap of grey paper that has learned to walk. Lit from the inside, mouth taped shut.
defBug('quietmite',{latin:'Silentium acarus',size:'the size of a pause',
  fact:'It eats sound. A small one can get through a whole birdsong and still look at you as if you owed it something.',
  draw(p,f){
    const g=PAPER_G,ink='#26282e',a=f?1:0;
    // eight folded paper legs: a pale fold, a dark fold, a torn point
    const strip=(q,A,B,w0,w1,c)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;q.poly([[A[0]+nx*w0,A[1]+ny*w0],[B[0]+nx*w1,B[1]+ny*w1],[B[0]-nx*w1,B[1]-ny*w1],[A[0]-nx*w0,A[1]-ny*w0]],c);};
    const fold=(L,c)=>part(p,q=>{strip(q,L[1],L[2],3,.8,g[c]);strip(q,[L[1][0]-.8,L[1][1]],[L[2][0]-.8,L[2][1]],1,.4,g[c+1]);strip(q,L[0],L[1],1.8,2.8,g[c+2]);strip(q,[L[0][0],L[0][1]+1],[L[1][0],L[1][1]+1],.6,.8,g[c+1]);},{line:ink});
    for(const L of[[[23,30],[12,17],[3,27+a]],[[29,20],[21,6],[12,6+a]],[[43,20],[51,5],[60,9-a]],[[50,30],[59,22],[61,36]]])fold(L,0);
    // the ball itself: ragged white rim, flat facets, light from the top left
    const T=[[17,24],[24,14],[35,10],[47,13],[55,23],[56,36],[49,47],[37,52],[24,48],[16,37]],P=[30,22],Q=[44,24],R=[39,39],V=[23,36];
    part(p,q=>{torn(q,T,3,2.4);const I=inset(T,36,31,.9),F=(c,...v)=>q.poly(v,c);
      F(g[3],I[0],I[1],P,V);F('#e4e6e6',I[1],I[2],P);F(g[4],I[2],I[3],Q,P);F(g[3],I[3],I[4],Q);F(g[2],I[4],I[5],Q);F(g[1],Q,I[5],R);F(g[0],I[5],I[6],I[7],R);F(g[1],I[7],I[8],V,R);F(g[2],I[8],I[9],V);F(g[3],I[9],I[0],V);F('#bcbfc6',P,Q,R,V);
      q.clip();for(const[A,B,c]of[[P,Q,PAPER_E],[P,V,PAPER_E],[Q,R,g[1]],[P,I[1],PAPER_E],[P,I[2],PAPER_E],[Q,I[3],PAPER_E],[Q,I[5],g[3]],[R,I[7],g[2]],[R,V,g[1]],[V,I[8],g[1]]])q.line(A[0],A[1],B[0],B[1],c);},{line:ink});
    p.poly([[45,17],[50,19],[49,23],[52,27],[47,26],[44,21]],PAPER_E);p.poly([[46,18],[49,20],[48,23],[50,25],[47,25],[45,21]],'#16181e');                  // a rip with nothing in it
    for(const L of[[[21,43],[11,40],[4,54]],[[28,48],[20,50],[16,60]],[[40,49],[45,52],[42,60]],[[49,44],[58,46],[59,58]]])fold(L,2);
    // two holes where the light gets out
    const hole=(x,y,rx,ry)=>part(p,q=>{q.ell(x,y,rx,ry,'#16181e');q.ell(x,y,rx-1.2,ry-1.4,'#4ca0ac');q.ell(x,y+.4,rx-2,ry-2.4,VOICE);q.rect(Math.round(x-1),Math.round(y-1),2,2,'#ffffff');},{line:PAPER_E});
    hole(20,29,3.4,5);hole(32.4,30.4,5.4,6);
    // shh
    part(p,q=>{q.poly([[15,39],[31,41],[31,45],[15,43]],PAPER_E);q.poly([[15,42],[31,44],[31,45],[15,43]],g[4]);},{line:ink});part(p,q=>{q.poly([[20,37],[24,37.4],[26,47],[22,47]],PAPER_E);},{line:ink});p.rect(22,40,2,4,PAPER_E);
    // scraps coming loose
    for(const[x,y,s]of[[59,16-a*2,2],[33,4-a,2],[5,14+a,1],[57,3-a,1]])p.rect(x,y,s,s,g[3]);
  },
  mini(p,f){const k='#2c2e34',s=f?1:0;
    mini(p,['...wwwww....','..wwwggGw...','.wggggGGGw..','wCCgCCCGGGw.','wcCgcwCgkGw.','wCCgCCCggGw.','.wggggggGw..','.wTTTTGGw...','..wgTggw....'],{w:'#f0f0ec',g:'#b4b7be',G:'#868992',k:'#16181e',C:'#16181e',c:'#a4f0f4',T:'#ffffff'},{x:2,y:3,line:k});
    for(const P of[[[2,6],[1,4],[0,7-s]],[[5,2],[4,0],[2,1+s]],[[10,2],[11,0],[13,1+s]],[[13,6],[14,4],[15,7-s]],[[3,10],[1,11],[1+s,14]],[[6,12],[5,14],[4-s,15]],[[9,12],[10,14],[9+s,15]],[[12,10],[14,11],[14-s,14]]])p.path(P,k);
  }});

// Null moth: a moth torn out of a blank form. The lines are still on it.
defBug('nullmoth',{latin:'Nihil nocturna',size:'whatever was there before',
  fact:'It is drawn to lamps, but only the ones that are off. If you can remember seeing one, it was probably something else.',
  draw(p,f){
    const g=PAPER_G,d=f?3:0;
    // one ragged wing with ruled lines, and holes you can see straight through
    const page=(P,seed,holes,tilt)=>part(p,q=>{const[cx,cy]=torn(q,P,seed,2);q.clip();for(let i=-6;i<7;i++){const y=cy+i*4;q.line(cx-26,y+tilt*26,cx+26,y-tilt*26,i%3?g[1]:g[0]);}
      q.unclip();for(const[x,y,r]of holes){q.ell(x,y,r+1,r+.6,PAPER_E);q.ell(x,y,r,r-.4,null);q.set(x-r,y+1,PAPER_E);}},{line:'#26282e'});
    page([[33,30],[28,17],[14,4+d],[4,3+d],[2,14+d],[7,26+d],[20,35]],5,[[12,21+d,2.2]],.12);                       // far forewing
    page([[30,34],[16,37],[7,45-d],[10,55-d],[21,57-d],[31,46]],9,[],.1);                                      // far hindwing
    page([[38,35],[52,38],[60,46-d],[58,56-d],[46,59-d],[35,47]],2,[[52,51-d,1.8]],-.1);                           // near hindwing
    page([[34,31],[40,15],[50,3+d],[60,2+d],[62,14+d],[58,28+d*.6],[46,37]],7,[[56,23+d*.7,2.4]],-.16);              // near forewing
    // the one eyespot
    p.ell(50,14+d,5.4,5,'#26282e');p.ell(50,14+d,4,3.6,'#5cb4bc');p.ell(50,14+d,3,2.6,VOICE);p.ell(50,14+d,1.1,1.8,'#26282e');
    for(const L of[[[27,36],[17,39],[12,47]],[[29,39],[21,45],[18,54]],[[31,41],[27,48],[27,57]]])leg(p,L,['#26282e','#50525c','#868992'],1,.5,{line:'#1c1e24'});
    leg(p,[[37,41],[45,46],[48,56]],['#26282e','#50525c','#868992'],1,.5,{line:'#1c1e24'});
    // cold ash-furred body
    part(p,q=>{q.limb([[33,36],[35,46],[37,56]],5.6,2,g);q.clip();for(const y of[42,46,50,54])q.line(26,y+1,46,y-1,g[0]);},{line:'#26282e'});
    part(p,q=>{q.ball(32,32,7.4,7,g);q.clip();for(const[x,y]of[[28,28],[32,27],[36,30],[29,33],[34,34],[31,37]])q.line(x,y,x+1,y+2,PAPER_E);},{line:'#26282e'});
    // antennae like torn margins
    plume(p,[[22,23],[17,16],[15,6+d]],2.8,PAPER_E,g[2],g[0],'#26282e');plume(p,[[27,22],[28,14],[33,5+d]],2.8,PAPER_E,g[2],g[0],'#26282e');
    lump(p,[[17,28],[19,22],[25,20],[31,24],[32,30],[28,35],[21,35],[17,32]],g,{line:'#26282e',bias:.02},q=>{q.path([[17,32],[20,33],[22,33]],g[0]);});
    part(p,q=>{q.ell(18.4,27.5,1.6,3,'#1c1e26');q.ell(18.2,27.5,.8,1.8,VOICE);},{line:null});
    part(p,q=>{q.ell(24.4,27.5,3.4,4,'#1c1e26');q.ell(24.2,27.5,2.4,2.9,'#5cb4bc');q.ell(24,27.4,1.8,2.2,VOICE);q.rect(23,26,2,2,'#ffffff');},{line:'#16181e'});
  },
  mini(p,f){
    mini(p,f?['.w........w.','.gw......wg.','.ggw....wgg.','.gkgw..wgkg.','.wggcGGcggw.','..gggGGggg..','..wggGGggw..','..ggwGGwgg..','..gkgGGgkg..','...ww.G.ww..']
      :['ww........ww','gggw....wggg','gkkgw..wgkkg','wgkggGGggkgw','.ggwcGGcwgg.','..wggGGggw..','..gggGGggg..','.ggkgGGgkgg.','.wggw.G.wggw','...w..G..w..'],
      {w:'#f4f4f0',g:'#a9acb4',G:'#74777f',k:'#404249',c:'#a4f0f4'},{x:2,y:4,line:'#26282e'});
    p.path([[7,6],[6,3],[4,2]],'#26282e');p.path([[8,6],[9,3],[11,2]],'#26282e');
  }});

// ═══ THE DEPOT, THE MOON, THE RETURNS DEPARTMENT ═══════════════════════════════════════════

// Postage tick: hangs on to parcels and swells until it is worth more.
defBug('stamptick',{latin:'Ixodes philatelicus',size:'24 × 30 mm, perforated',
  fact:'Once attached it can only be removed with steam. Collectors pay extra for one that has not been licked.',
  draw(p,f){
    const b=['#3c1c2c','#743438','#a85a40','#d48c54','#f8c890'],d=['#28142a','#50262e','#7c4234','#a06444','#c48c60'],cr=['#b8a08c','#dcc8a8','#f4e8cc','#fffaec','#ffffff'],rd=['#8c1840','#b82848','#dc3c4c','#ec5454','#fc7c6c'],a=f?1:0;
    for(const L of[[[18,34],[9,30],[3,40-a]],[[21,30],[15,19],[6,18+a]],[[28,47],[27,53],[24,58]],[[44,46],[56,50],[59,59]]])leg(p,L,d,1.8,.8);
    // the swollen back is a stamp. sq(k) = a tilted, plump square, k = how big
    const cx=40,cy=26-a,rot=.13,sq=(k,n=44)=>{const o=[];for(let i=0;i<n;i++){const u=i/n*Math.PI*2,c=Math.cos(u),s=Math.sin(u),x=Math.sign(c)*Math.pow(Math.abs(c),.36)*20*k,y=Math.sign(s)*Math.pow(Math.abs(s),.36)*21*k;o.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]);}return o;};
    part(p,q=>{puff(q,sq(1),cr,{depth:5,bias:.06});
      // bitten all the way round, at even spacing
      const E=sq(1.02,360);let acc=3;for(let i=1;i<E.length;i++){acc+=Math.hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1]);if(acc>5.6){acc=0;q.ell(E[i][0],E[i][1],1.6,1.6,null);}}
      puff(q,sq(.74),rd,{depth:9,bias:.04},()=>{
        q.ell(42,27-a,10.5,10.5,rd[1]);q.ball(42,27-a,8.4,8.4,['#2c3c90','#3c70c4','#58b0e0','#a0e4f0','#f0fffc']);q.ell(39.6,24-a,3,1.7,'#70c868');q.ell(45,30-a,2.6,1.6,'#58b060');                    // portrait of a planet, the wrong one
        q.path(flow([[29,34-a],[37,36-a],[47,29-a],[55,20-a]]),'#ffd868');q.path(flow([[29,33-a],[37,35-a],[47,28-a],[55,19-a]]),'#fff0a8');
        q.sprite(28,13-a,['wwww','w...','www.','...w','www.'],{w:'#fff6dc'});});
      q.clip();
      for(let k=0;k<3;k++)for(let i=0;i<17;i++)q.set(43+i,8-a+k*3+i*.3+Math.round(Math.sin(i*.8)*1.1),'#3c2844');});                                                                                     // postmark
    // tick front end: scutum with an eye on either side, then the business end
    part(p,q=>q.limb([[9,46],[4,50]],1.8,1,d));part(p,q=>q.limb([[14,49],[9,53]],1.8,1,b));
    lump(p,[[7,39],[11,32],[19,28],[27,31],[31,39],[27,47],[18,50],[10,47]],b,{depth:10,bias:-.02},q=>{q.path(flow([[25,29],[25,38],[21,50]]),b[1]);q.ell(16,31.5,2.4,1,'#ffe8c0');for(const[x,y]of[[27,36],[28,41],[25,45]])q.set(x,y,b[0]);});
    for(const L of[[[14,48],[8,52],[4,60]],[[20,49],[16,54],[14,61]],[[26,47],[27,54],[24,61]],[[31,45],[40,50],[41,60]]])leg(p,L,b,2,.9);
    p.ell(10.6,39,1.8,3,'#24101c');p.set(10,37,'#ffffff');p.set(10,38,'#ffffff');p.ell(19,39,3.2,3.6,'#24101c');p.rect(17,37,2,2,'#ffffff');p.set(19,37,'#ffffff');p.set(20,41,'#8c4c5c');p.path([[12,44],[13,45],[15,45],[16,44]],b[0]);p.rect(23,42,2,1,'#fc8c74');
  },
  mini(p,f){
    mini(p,['....w.w.w.w...','...wwwwwwwwww.','....wrrrrrrw..','..bbwwrBBbrww.','.bbbbwBBtGrw..','bbbbbbBGBBrww.','kbkbbwrBBrrw..','bbbbbwwrrrrww.','.bbbwwwwwwwww.','....w.w.w.w...'],
      {w:'#fff6e0',r:'#e84850',b:'#c47c4c',B:'#3c80d0',t:'#a0e4f0',G:'#70c868',k:'#24101c'},{x:1,y:2,k:.3});
    steps(p,[3,5,8,11],12,f,'#3c1e2c',3);p.path([[2,5],[1,3],[0,4+(f?1:0)]],'#3c1e2c');
  }});

// Parcel mimic: brown paper, string, a postcode, and teeth.
defBug('mimic',{latin:'Cista mendax',size:'35 × 25 × 20 cm',
  fact:'Rings the bell, then hides behind a smaller parcel. The arrows on the side say which way up it would like you.',
  draw(p,f){
    const c=['#7a4c34','#a87048','#cc9860','#e4b87c','#f8dca4'],lg=['#2c1a2c','#4a2c3c','#6c4250','#90606a','#b88a88'],y=f?1:0,o=f?2:0;
    for(const L of[[[44,46],[54,45],[60,57]],[[20,46],[9,45],[4,56]]])leg(p,L,lg,1.7,.7);
    p.at(0,y);
    // inside of the box, and who lives there
    part(p,q=>{q.poly([[6,30],[36,35],[58,25],[56,12-o],[30,8-o],[5,16-o]],'#1c1024');});
    // lid, lifted: a flap with a torn cardboard edge for top teeth
    part(p,q=>{q.poly([[4,16-o],[27,3-o],[59,9-o],[37,21-o]],c[3]);q.clip();q.poly([[4,16-o],[27,3-o],[34,4-o],[11,17-o]],c[4]);q.unclip();q.poly([[4,16-o],[37,21-o],[37,24-o],[4,19-o]],c[1]);q.poly([[37,21-o],[59,9-o],[59,12-o],[37,24-o]],c[0]);});
    part(p,q=>{for(let i=0;i<6;i++){const x=6+i*5.4;q.poly([[x,18.6-o+i*.8],[x+4,19.2-o+i*.8],[x+2,22.6-o+i*.8]],'#fff4dc');}for(let i=0;i<3;i++){const x=40+i*6;q.poly([[x,21-o-i*3.2],[x+5,18.4-o-i*3.2],[x+2.6,23.6-o-i*3.2]],'#e0c8a8');}},{line:'#5a3428'});
    // eyes in the dark
    for(const[x,yy]of[[13.5,25],[25.5,27]]){p.ell(x,yy,4.2,3.4,'#f8a820');p.ell(x,yy,3.2,2.6,'#ffe868');p.ell(x-.8,yy,.8,2.2,'#301020');p.set(x+1,yy-1,'#ffffff');}
    // the box
    part(p,q=>{q.poly([[5,29],[37,34],[37,55],[7,49]],c[2]);q.poly([[37,34],[60,24],[58,45],[37,55]],c[1]);q.clip();q.line(5,29,37,34,c[4]);q.line(5,30,37,35,c[3]);q.line(37,34,60,24,c[2]);q.line(37,35,37,55,c[0]);
      for(const[x,yy]of[[52,32],[45,35]]){q.line(x,yy,x,yy+8,'#5a3034');q.line(x-2,yy+6.6,x,yy+8.6,'#5a3034');q.line(x+2,yy+5,x,yy+8.6,'#5a3034');}q.line(42,49,56,42.6,'#5a3034');            // THIS WAY UP, pointing down
      q.poly([[24,38],[34,39.6],[34,47],[24,45]],'#fbf2dc');q.line(26,40.6,31,41.4,'#6c5464');q.line(26,42.6,32,43.6,'#6c5464');q.rect(9,34,5,5,'#fbf2dc');q.rect(10,35,3,3,'#d84050');});
    part(p,q=>{for(let i=0;i<5;i++){const x=8+i*5.8;q.poly([[x,29.8+i*.9],[x+4,30.4+i*.9],[x+2,27+i*.9]],'#fffaf0');}},{line:'#5a3428'});                                                            // bottom teeth
    // red-and-white string and a bow
    const twine=(pts)=>{p.path(pts,'#6c1c30',3);const n=pts.length;for(let i=1;i<n;i++){const[a,b]=pts[i-1],[e,g]=pts[i],m=Math.max(Math.abs(e-a),Math.abs(g-b));for(let k=0;k<=m;k++)p.set(lerp(a,e,k/m),lerp(b,g,k/m),(k>>1)&1?'#ffffff':'#f04858');}};
    twine([[18,31],[19,52]]);twine([[17,10-o],[44,17-o]]);twine([[36,5-o],[18,18-o]]);
    for(const P of[[[28,11-o],[20,4-o],[17,8-o],[27,12-o]],[[29,11-o],[37,3-o],[41,6-o],[30,12-o]]])twine(P);
    twine([[28,12-o],[24,16-o]]);twine([[30,12-o],[35,16-o]]);
    p.at(0,0);
    for(const L of[[[13,49],[8,52],[6,59]],[[25,51],[25,55],[21,60]],[[40,52],[47,54],[47,60]],[[50,47],[57,50],[56,59]]])leg(p,L,lg,2,.9);
  },
  mini(p,f){const o=f?1:0;
    p.sprite(1,2-o,['.ss..ss.......','s..ss..sLLL...','.LsssLLsLLLLL.','LLsLsLLLLLLLLL','LsLLLsLLLLLLLL','tkttktttkktkt.'],{L:'#f0cc90',s:'#e03848',t:'#fff8e8',k:'#201028'});
    p.sprite(1,7,['kkkkkkkkkkkkkk','kyYkkyYkkkkkkk'],{k:'#201028',y:'#ffe040',Y:'#b06010'});
    p.sprite(1,9,['BBtBtBBtBCCCC.','BsBBBBBBBCCCCC','BsBwwwBBBCCCCC','BsBwwwBBBCCCC.'],{B:'#d4a064',C:'#a87048',s:'#e03848',t:'#fff8e8',w:'#fbf2dc'});p.outline('auto',{k:.3});
    steps(p,[3,7,11,13],13,f,'#2c1a2c',2);
  }});

// Comet fly: a housefly on a very long orbit. Two tails, like a proper comet: blue gas, gold dust.
defBug('cometfly',{latin:'Musca halleyi',size:'5 mm, tail 40 million km',
  fact:'Comes round once every 76 years, bumps into the same window, and leaves.',
  draw(p,f){
    const w=f?3:0,ice=['#28408c','#4c80d0','#88c4f8','#d0f4ff','#ffffff'],bd=['#181c50','#2c3c88','#4c6cc4','#84b0f0','#d0f0ff'],flick=f?1:-1;
    // one flame of tail, three layers deep, hottest in the middle
    const flame=(P,cols,line)=>part(p,q=>{q.poly(soft(P,6),cols[0]);q.clip();const[rx,ry]=P[0];q.poly(soft(inset(P,rx+4,ry-1,.8),6),cols[1]);q.poly(soft(inset(P,rx+4,ry-1,.56),6),cols[2]);},{line});
    flame([[27,41],[38,43],[49,38],[58,28+flick],[61,19+flick],[55,24],[59,14],[50,21],[40,28],[30,32]],['#e87828','#fcb838','#fff4a8'],'#9c4020');              // dust: curved, gold
    flame([[26,37],[36,33],[46,22],[54,13],[62,3],[52,8+flick],[55,2],[44,9],[46,3+flick],[35,15],[25,28]],['#3470e4','#5cb8fc','#dcfcff'],'#1c3490');           // gas: dead straight, blue
    twinkle(p,[[61,34],[38,5],[6,15+w],[48,58]],'#a0e0ff');
    // wings of frost, one either side of the fire
    const pane=(W,far)=>part(p,q=>{q.gpoly(W.pts,far?['#88b0e4','#a8ccf0','#c4e4fa']:['#a0c8f0','#c8e8fc','#ecfbff','#ffffff'],{from:W.at(1,-1),to:W.at(0,1)});q.clip();for(const s of[-.55,0,.5])W.vein(q,s,'#6c9cdc');W.cross(q,.5,'#6c9cdc',-.4,.05);W.cross(q,.68,'#6c9cdc',.05,.5);},{line:'#28488c'});
    pane(wing(24,31,16+w,4+w,6,7,{peak:1.6}),1);
    for(const L of[[[17,46],[10,50],[10,58]],[[24,48],[29,54],[36,58]]])leg(p,L,bd,1.1,.5);
    lump(p,[[29,30],[36,28],[42,31],[43,38],[38,44],[30,45]],bd,{bias:-.03},q=>{for(const x of[33,37,41])q.path(flow([[x-1,26],[x+2,35],[x-2,47]]),bd[4]);});             // abdomen, where the ice boils off
    lump(p,[[17,36],[20,29],[27,27],[33,31],[34,39],[30,46],[22,47],[18,43]],bd,{bias:.0},q=>{q.path(flow([[21,30],[24,36],[23,46]]),bd[4]);q.path(flow([[26,28],[29,35],[28,46]]),bd[4]);q.ell(20.5,32,1.6,1.2,'#ffffff');});
    pane(wing(28,36,59,49-w,6,8,{peak:1.6}));
    for(const L of[[[18,46],[14,52],[17,60]],[[23,47],[21,53],[26,60]],[[28,46],[31,51],[38,54]]])leg(p,L,bd,1.5,.6);
    // white-hot head, mostly eyes
    lump(p,[[4,40],[6,32],[13,28],[20,32],[22,40],[18,47],[11,49],[6,46]],ice,{line:'#1c3490',bias:-.05});
    p.line(4,29,8,31,'#ffffff');p.line(9,25,11,28,'#ffffff');
    eye(p,6.4,38,3.4,6,'#f08c18',{line:'#5c2418',g:2});eye(p,15.4,38,5.8,6.6,'#fca820',{line:'#5c2418',g:3,glow:'#fff4a8'});p.set(19,42,'#fff4a8');p.set(18,43,'#fff4a8');
    part(p,q=>q.limb([[10,46],[8.4,51]],1.5,2,ice),{line:'#1c3490'});
  },
  mini(p,f){
    mini(p,f?['.............c','..vv......ccC.','..vwv..cccCC..','...vwvcCCCc...','.eeevcCwCcc.y.','eewee##wCyyYy.','ekkee#i#YYYy..','ekkeebb#ywwwv.','.eee##b#wwwwv.','..#.#.#..vvv..']
      :['.vv..........c','.vwv......ccC.','..vwv..cccCC..','...vwvcCCCc.y.','.eeevcCwCcyyy.','eewee##wCyYy..','ekkee#i#YYy...','ekkeebb#wwv...','.eee##b#wwwwv.','..#.#.#..vwwv.'],
      {c:'#3470e4',C:'#7cd0ff',v:'#88b0e4',w:'#ffffff',e:'#fca820',k:'#7c2c18','#':'#4c6cc4',i:'#d0f0ff',b:'#2c3c88',y:'#e87828',Y:'#ffe070'},{x:1,y:f?4:3,line:'#1c2458'});
  }});

// Black hole beetle: wing cases with an event horizon, and a ring of everything it did not mean to swallow.
defBug('holebeetle',{latin:'Coleoptera singularis',size:'20 mm across, no known depth',
  fact:'Please do not tap the shell. The last thing that tapped the shell was a different galaxy.',
  draw(p,f){
    const h=['#141028','#241c44','#3a2e68','#5c4c98','#9484d0'],lit=['#fffbe0','#ffe070','#ffa030','#e85020','#8c2038'],cx=37,cy=31,R=14,rot=-.24;
    // half of the accretion disc: side -1 = far, 1 = near
    const disc=side=>{const cs=Math.cos(rot),sn=Math.sin(rot);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const dx=x-cx,dy=y-cy,u=dx*cs+dy*sn,v=-dx*sn+dy*cs;if(v*side<0)continue;
      const e=Math.hypot(u/25.5,v/8);if(e>1||e<.62)continue;const k=(e-.62)/.38,sw=Math.sin(Math.atan2(v/8,u/25.5)*5+e*16+(f?2.2:0))*.12;let i=clamp((k+sw)*5,0,4)|0;if(u<0&&i>0)i--;p.set(x,y,lit[i]);}};
    for(const L of[[[26,42],[14,46],[7,57]],[[34,45],[31,52],[26,58]],[[46,43],[57,47],[61,57]]])leg(p,L,h,1.7,.7,{line:'#0c0818'});
    // light bent up and over the top
    p.ell(cx,cy-1,R+5,R+5,'#8c2038');p.ell(cx,cy-1,R+4,R+4,'#f07028');p.ell(cx,cy-.6,R+3,R+3,'#ffb040');p.ell(cx,cy-.4,R+1.6,R+1.6,'#ffe89a');
    disc(-1);
    // the shell: nothing, very round
    p.ell(cx,cy,R,R,'#07050f');p.ring(cx,cy,R,R,'#fffbe0',1);p.ell(cx,cy,R-1,R-1,'#07050f');
    p.curve(cx-9,cy-9,cx+2,cy-6,cx+11,cy+4,'#241c44');                                                                                   // only the wing-case seam gives it away
    disc(1);
    for(const L of[[[23,45],[13,50],[10,59]],[[32,46],[25,53],[20,59]],[[42,46],[48,53],[45,59]]])leg(p,L,h,2,.8,{line:'#0c0818'});
    // collar and head, lit from behind
    part(p,q=>{q.ball(20,40,9,8.6,h,{rot:-.3});q.clip();q.curve(22,31,30,38,25,49,'#ffa030');q.curve(21,31,29,38,24,49,'#e85020');q.line(16,34,20,33,'#c0b0f0');},{line:'#0c0818'});
    hair(p,[[8,38],[3,34],[2,28]],h[3]);hair(p,[[11,36],[8,30],[10,24]],h[3]);p.rect(1,26,3,2,h[4]);p.rect(9,22,3,2,h[4]);
    part(p,q=>{q.ball(11,43,6.4,6,h);q.limb([[6,46],[3,50]],1.4,.8,h);q.limb([[10,48],[8,52]],1.4,.8,h);},{line:'#0c0818'});
    eye(p,8.8,41.6,2.6,3,'#ffb838',{line:'#0c0818',g:1});
    // crumbs of light falling in
    for(const[x,y,x2,y2]of f?[[6,12,9,14],[58,8,55,11],[60,38,57,37]]:[[3,9,6,11],[61,5,58,8],[63,40,60,39]]){p.line(x,y,x2,y2,'#ffe89a');p.set(x2,y2,'#ffffff');}
  },
  mini(p,f){
    mini(p,['......ooooo...','....ooyyyyyo..','....oykkkkkyo.','...oykkkkkkkyo','.hhoykkkkkooyR','hhhoykkooyyyR.','eEhhoooyykkyo.','hhHHkkkkkkyo..','.HH.oyyyyyo...'],{o:'#f07028',y:'#ffe48c',R:'#c02c28',k:'#07050f',h:'#6a58ac',H:'#3c2c70',e:'#ffc040',E:'#ffffff'},{x:1,y:3,line:'#180c24'});steps(p,[4,7,10],12,f,'#180c24');
    p.path([[3,6],[2,4],[1,4]],'#6a58ac');if(f)p.set(3,1,'#ffe48c');else p.set(15,2,'#ffe48c');
  }});

// Red tapeworm: twelve miles of office tape, still on the roll, with a mouth at the front.
defBug('redtape',{latin:'Taenia administrativa',size:'as long as necessary',
  fact:'Cut it in half and you have two, and both of them need stamping. Nobody has ever found the start of the roll.',
  draw(p,f){
    const A=['#8c142c','#b41e34','#e03840','#f86458','#ffb0a0'],B=['#5c1028','#7c182c','#982434','#b43840','#d06058'],ln='#4c0c20',a=f?1:0;
    /** Flat tape along a path. The width always points down-screen, so every turn shows the darker sticky side. */
    const tape=(P,w0,w1,o={})=>{const S=[],n=P.length;for(let i=0;i<n-1;i++){const g=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<14;k++){const t=k/14,F=j=>.5*(2*b[j]+(c[j]-g[j])*t+(2*g[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-g[j]-3*c[j]+d[j])*t*t*t);S.push([F(0),F(1)]);}}S.push(P[n-1]);
      let i=1,acc=0,m=0;                                                  // m counts segments
      while(i<S.length){const left=S[i][0]<=S[i-1][0],r=left?A:B;                      // one pass, one layer
        part(p,q=>{const seams=[];for(;i<S.length&&(S[i][0]<=S[i-1][0])===left;i++){const[x0,y0]=S[i-1],[x1,y1]=S[i],l=Math.hypot(x1-x0,y1-y0)||1,flat=Math.abs(x1-x0)/l,w=lerp(w0,w1,i/S.length),k=1.5;
            q.poly([[x0-k,y0-w],[x1-k,y1-w],[x1+k,y1+w],[x0+k,y0+w]],r[flat<.6?1:2]);q.line(x1-k,y1-w,x1+k,y1+w,r[flat<.6?1:2]);q.line(x0-k,y0-w,x1-k,y1-w,r[3]);q.line(x0+k,y0+w,x1+k,y1+w,r[1]);
            acc+=l;if(acc>6&&flat>.5){acc=0;seams.push([x1,y1,w,m++]);}}
          for(const[x,y,w,m]of seams){q.line(x-1.5,y-w+1,x+1.5,y+w,r[0]);if(left&&m%2&&x<50){q.line(x+3,y-1,x+5,y-1,A[4]);q.line(x+3,y+1,x+4,y+1,A[4]);}}     // seams and small print
          if(o.cut&&i>=S.length){const[x,y]=S[S.length-1];for(let k=-w1-1;k<=w1+1;k+=2)q.rect(x-2.5+k*.3,y+k,2,1,null);}},{line:ln});}};
    // loose end across the floor
    tape([[44,54],[30,55],[14,56],[4,51]],3.2,3.2,{cut:1});
    // the roll itself: cardboard core, a few thousand turns
    part(p,q=>{q.ell(46,43,16,16,B[2]);q.ell(43,43,16,16,A[1]);q.ring(43,43,16,16,A[3],1);q.ring(43,43,13.6,13.6,A[2],1);q.ring(43,43,11.4,11.4,A[0],1);q.ring(43,43,9.6,9.6,A[2],1);
      q.ell(43,43,8,8,'#d8a868');q.ring(43,43,8,8,'#f0cc90',1);q.ell(43.6,43.4,5.6,5.6,'#5a3428');q.ell(45,44.4,4,4.4,'#34182c');
      q.curve(31,35,34,30,40,28.4,A[4]);},{line:ln});
    // the worm: off the top of the roll, left, back, and left again
    tape([[50,31.5],[38,32],[22,35.5],[7,34],[7,28],[22,26],[40,24.5],[56,21],[57,13],[44,8.5+a],[27,11+a]],4,4);
    // scolex: suckers for eyes, a crown of hooks, terms and conditions for teeth
    p.at(0,a);
    part(p,q=>{for(const[x,y]of[[12,4],[16,1.5],[21,1],[26,2.5]])q.poly([[x-1.6,y+7],[x+1.8,y+7],[x-1.6,y-1]],'#f8e0a0');},{line:'#5c3020'});
    part(p,q=>{q.ball(19,14,11,9.4,A);q.clip();q.curve(26,5,32,14,27,23,A[1]);});
    for(const[x,y,r]of[[13,13,4],[24,13.5,3.6]]){part(p,q=>q.ell(x,y,r,r,'#fff0dc'),{line:'#5c1028'});p.ell(x-.8,y+.6,r*.42,r*.5,'#280818');p.set(x-2,y-1,'#ffffff');}
    p.path([[8,7.6],[12,9],[17,11.4]],ln);p.path([[8,8.6],[12,10],[17,12.4]],ln);p.path([[29,8.6],[25,10],[21,12]],ln);p.path([[29,7.6],[25,9],[21,11]],ln);
    part(p,q=>{q.poly([[11,19],[25,19],[22,23.6],[14,23.6]],'#3c0818');for(const x of[13,16,19,22])q.poly([[x-1,19],[x+1.8,19],[x+.4,22]],'#fff0dc');},{line:ln});
  },
  mini(p,f){
    mini(p,['.h.h.h........','.rrrrrrrrrr...','rrwrwrrrRrrr..','rwkwkwrr..rrr.','rwwwwwr..DDDD.','.rtttrDDDDDD..','.DDDDDDDD.....','.rrRrrRrrrr...','..rrrrrrrcccr.','r.....rrckkkcr','rrrRrrrrckkkcr','.rrrRrrrrcccr.'],{h:'#f8e0a0',r:'#e84048',R:'#ffb0a0',D:'#942434',w:'#fff0dc',k:'#280818',t:'#fffaf0',c:'#d8a868'},{x:1,y:f?1:2,k:.26});
  }});

// ═══ LONG LIVE ═══════════════════════════════════════════

// THE KING. The same little face as the pillbug you were handed and probably ignored, in the armour the Courts gave him:
// gold on every plate, a stone from each of the eight, and the bottlecap.
const COURT_GEMS=['#5ac848','#38a0f0','#b464e0','#f8a0d8','#ffb428','#e87838','#40f0d0','#f04840'];     // moss ripple spore cloud honey dune neon colony
defBug('king',{latin:'Armadillidium vulgare rex',size:'14 mm',
  fact:'Technically a crustacean. Breathes through gills, eats potato peel, rules ten quintillion subjects.',
  draw(p,f){
    const y=f?1:0,gold=['#7c4414','#c88020','#fcc430','#ffe878','#fffcdc'],pl=['#181c4c','#30428c','#4c74c4','#84b0ec','#d0ecff'],sk=['#3c4460','#62728f','#8698b2','#aabccc','#ccdce6'],lg=['#5c5468','#948c9c','#ccc4cc'];
    // the sun comes up behind him
    const star=(R,r)=>{const o=[];for(let i=0;i<36;i++){const u=i/36*Math.PI*2+(f?.045:0),k=i%2?r:(i%4?R-3.5:R);o.push([35.5+Math.cos(u)*k*.88,32+Math.sin(u)*k]);}return o;};
    part(p,q=>{q.poly(star(31,23),gold[2]);q.clip();q.poly(star(28,21),gold[3]);q.ell(35.5,32,18.5,20.5,gold[4]);q.unclip();q.rect(0,52,64,12,null);},{line:gold[0]});
    part(p,q=>{for(let i=0;i<7;i++){const x=26+i*5,s=i%2?-y:y;q.path([[x,52],[x-1+s,56],[x-3+s,59]],lg[2]);q.path([[x+1,52],[x+s,56],[x-2+s,59]],lg[1]);}},{line:'#282038'});
    p.at(0,y);
    lump(p,[[52,42],[58,45],[62,51],[60,55],[53,56],[49,51]],pl,{bias:.05},q=>q.path(flow([[54,42],[57,49],[55,57]]),gold[2]));                             // tail plate
    // the dome: seven plates, each hemmed in gold, each with its stone
    const top=flow([[18,44],[20,33],[26,23],[35,17],[45,18],[53,25],[58,35],[60,48]],8),hem=[],seam=i=>{const u=i/5;return flow([[27+u*28,17-Math.sin(u*2.7+.3)*5+u*u*12],[30.4+u*28.6,33-Math.sin(u*2.7+.3)*4+u*u*6],[27+u*29,58]],14);};
    for(let i=0;i<=14;i++)hem.push([60-i*3,i%2?52:56]);
    part(p,q=>puff(q,[...top,...hem],pl,{depth:16,bias:.05},()=>{
      for(let i=0;i<6;i++){const c=seam(i);for(let j=1;j<c.length;j++)q.line(...c[j-1],...c[j],c[j][1]<31?pl[2]:c[j][1]<44?pl[1]:pl[0]);q.path(c.map(v=>[v[0]-1,v[1]]),i>3?gold[2]:gold[3]);}
      for(let x=17;x<62;x++){let b=57;while(b>40&&!(q.get(x,b)>>>24))b--;q.set(x,b,gold[1]);q.set(x,b-1,gold[2]);}
      q.path(flow([[25,28],[32,21],[39,19]]),pl[4]);}));
    const mid=i=>{const yy=38+Math.abs(i-2)*.9,at=s=>s.reduce((m,v)=>Math.abs(v[1]-yy)<Math.abs(m[1]-yy)?v:m)[0];return[i?(at(seam(i-1))+(i<6?at(seam(i)):58.6))/2:27.4,yy];};
    for(let i=0;i<7;i++){const X0=Math.round(mid(i)[0]),Y0=Math.round(mid(i)[1]);p.sprite(X0-2,Y0-2,['.gG.','GwcG','GccG','.Gg.'],{g:gold[3],G:gold[0],w:'#ffffff',c:COURT_GEMS[i+1]});}
    // ermine, borrowed from a moth
    lump(p,[[17,33],[23,31],[28,36],[29,44],[27,52],[22,57],[16,56],[19,46]],['#a49cb4','#d0c8d8','#f0ecf0','#ffffff'],{bias:-.02},q=>{for(const[x,yy]of[[24,35],[26,40],[24,45],[26,50],[22,53]])q.rect(x,yy,1,2,'#2c2440');});
    // feelers, head, face
    leg(p,flow([[8,38],[3,35-y],[2,43-y]]),sk,.9,.6);
    lump(p,[[17,36],[11,37],[6.4,41],[4.6,47],[7,53],[13,56],[19,54],[22,48],[21,40]],sk,{bias:.0},q=>{q.ell(8,53,2,.8,sk[1]);});
    p.sprite(9,43,['.kkkk.','kwwkkk','kwwkkk','kwkkkk','kkkkpk','kkkppk','kkpPpk','.kppk.'],{k:'#1c1626',w:'#ffffff',p:'#4a3c78',P:'#8c70c0'});
    p.path([[6,51],[7,52],[9,52]],'#2c3048');p.rect(14,51,3,1,'#f0a0a8');p.rect(15,52,2,1,'#f0a0a8');
    // the crown: a bottlecap worn teeth-up, crimps and all. It fits him now.
    const rd=['#5c1030','#a01c3c','#e03444','#fc7464','#ffc0a0'],zig=[[1.6,31],[3,24.6],[6,29.6],[8.6,24],[11.4,30],[13.8,23.6],[16.4,29.8],[18.8,23.8],[21.4,29.4],[24.4,24.4],[25.4,31]];
    part(p,q=>{q.poly([[3,31],[5,25.4],[8,28],[11,24.4],[14,27],[17,24.4],[20,27.6],[23,25.4],[25,31],[14,34]],'#7c1836');q.path([[3,29],[5,26],[8,28],[11,25],[14,27],[17,25],[20,28],[23,26],[25,29]],'#a86024');},{line:'#48102c'});     // far side
    part(p,q=>{q.poly([...zig,[22.6,38],[13.6,41],[4.6,38]],rd[2]);q.clip();
      for(const[x,x2]of[[3,5.4],[8.6,9.6],[13.8,13.8],[18.8,18],[24.2,21.8]]){q.line(x-1,25,x2-1,38,rd[3]);q.line(x+2,27,x2+1.6,38,rd[1]);q.line(x+3,29,x2+2.2,38,rd[0]);}
      q.path(zig.map(([x,yy])=>[x,yy+1]),gold[2]);q.path(zig,gold[3]);
      const B=flow([[3,35.6],[13.6,38.4],[24.4,35.6]]);for(const[k,c]of[[0,gold[4]],[1,gold[2]],[2,gold[2]],[3,gold[1]]])q.path(B.map(([x,yy])=>[x,yy+k]),c);},{line:'#48102c'});
    for(const[x,yy]of[[3,24],[8.6,23.4],[13.8,23],[18.8,23.2],[24.2,24]])part(p,q=>{q.rect(Math.round(x)-1,Math.round(yy)-1,2,2,gold[3]);q.set(Math.round(x)-1,Math.round(yy)-1,'#ffffff');},{line:gold[0]});
    p.sprite(12,36,['.oo.','owco','occo','.oo.'],{o:'#48102c',w:'#ffffff',c:COURT_GEMS[0]});
    p.at(0,0);
    twinkle(p,f?[[58,8],[4,16],[30,3]]:[[61,16],[8,12],[48,4]],'#fff6c0',2);
  },
  mini(p,f){
    mini(p,['.g.g.g..YYY...','.GgGgG.YbBbYb.','.RwRRRYBYbbYbY','.hHHHhwbYbbYbb','.HkwHhwbbYbbYb','.hkkHhwbbYbbYb','.hhhhhwbbYddYd','..hhh.wddddddd'],
      {g:'#fff0a0',G:'#fcc430',R:'#e03040',w:'#ffffff',Y:'#fcc430',b:'#5c88d4',B:'#a0c8f8',d:'#30428c',h:'#8494b0',H:'#b8c8d8',k:'#1c1626'},{x:1,y:4+(f?1:0),k:.28});
    steps(p,[4,6,8,10,12],13,f,'#4c4458',2);
  }});

})();

