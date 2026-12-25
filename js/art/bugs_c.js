'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_c.js — desert, city and ant species (dex 51–75):
// velvet ant … aphid. 64×64 battle sprites facing LEFT, feet
// near y=58, plus 16×16 minis. f is the idle frame (0 or 1).
// ─────────────────────────────────────────────────────────────
(()=>{
// ── shape helpers ────────────────────────────────────────────
/** Smooth closed curve through pts (Catmull-Rom), as a dense polygon. */
function spline(pts,k=7){const n=pts.length,o=[];
  for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],d=pts[(i+2)%n];
    for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t,g=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(3*b[m]-a[m]-3*c[m]+d[m])*t3);o.push([g(0),g(1)]);}}
  return o;}
/** Points of a rotated ellipse. */
const oval=(cx,cy,rx,ry,rot=0,n=28)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry,c=Math.cos(rot),s=Math.sin(rot);return[cx+x*c-y*s,cy+x*s+y*c];});
/** Dark contour, but only on top of what is already drawn: separates overlapping parts. */
function contour(p,mask,c){const w=p.w,s=[];for(let i=0;i<mask.length;i++){if(mask[i]||!(p.d[i]>>>24))continue;const x=i%w;if((x>0&&mask[i-1])||(x<w-1&&mask[i+1])||mask[i-w]||mask[i+w])s.push(i);}for(const i of s)p.d[i]=c32(c);}
/** An inflated, shaded body part of any outline, lit from the top left.
 *  o:{round: bevel depth, sharp: don't smooth, edge: contour colour, dither, amb, light,
 *     k: contrast (1 = soft and pale, 2 = mostly shadow with a tight highlight)}  Returns its mask for on(). */
function form(p,pts,r,o={}){if(typeof r==='string')r=ramp(r);const q=o.sharp?pts:spline(pts),w=p.w,h=p.h,m=new Uint8Array(w*h),H=new Float32Array(w*h),L=[];let R=0;
  const X=q.map(a=>a[0]+p.ox),Y=q.map(a=>a[1]+p.oy),lo=(a,n)=>clamp(Math.floor(Math.min(...a)),1,n-2),hi=(a,n)=>clamp(Math.ceil(Math.max(...a)),1,n-2);
  for(let y=lo(Y,h),y1=hi(Y,h);y<=y1;y++)for(let x=lo(X,w),x1=hi(X,w);x<=x1;x++){if(!p._inPoly(q,x-p.ox+.01,y-p.oy+.01))continue;let b=1e9;
    for(let i=0,j=q.length-1;i<q.length;j=i++){const ax=q[j][0],ay=q[j][1],dx=q[i][0]-ax,dy=q[i][1]-ay,t=clamp(((x-p.ox-ax)*dx+(y-p.oy-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-p.ox-ax-dx*t,y-p.oy-ay-dy*t);if(d<b)b=d;}
    const i=y*w+x;m[i]=1;H[i]=b+.5;R=Math.max(R,b+.5);L.push(i);}
  R=Math.min(R,o.round||99);for(const i of L){const u=1-Math.min(H[i],R)/R;H[i]=R*Math.sqrt(1-u*u);}
  for(let k=0;k<2;k++){const s=H.slice();for(const i of L)H[i]=(s[i]*4+s[i-1]+s[i+1]+(s[i-w]||0)+(s[i+w]||0))/8;}
  if(o.edge)contour(p,m,o.edge);
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
  for(const i of L){const x=i%w,y=i/w|0;if(p.clipTo&&!p.clipTo[i])continue;if(p.behind&&p.d[i]>>>24){m[i]=0;continue;}
    let nx=-(H[i+1]-H[i-1])/2,ny=-((H[i+w]||0)-(H[i-w]||0))/2,k=1/Math.hypot(nx,ny,.75);
    let v=((nx*lx+ny*ly)*k+.75*k*lz)*.5+.5;v=Math.pow(clamp((v-.18)/.8,0,1),o.k||1.25)*(1-(o.amb||0))+(o.amb||0);p.d[i]=c32(p._tone(r,v*.98,x,y,o.dither||0));}
  return m;}
/** Shaded ellipse part. Same options as form(). */
const orb=(p,cx,cy,rx,ry,r,o={})=>form(p,oval(cx,cy,rx,ry,o.rot||0),r,Object.assign({sharp:true},o));
/** Paint only inside a mask returned by form()/orb(). */
function on(p,mask,fn){const c=p.clipTo;p.clipTo=mask;fn();p.clipTo=c;}
/** Tapered tube with a contour where it crosses the body. */
function tube(p,pts,r0,r1,r,edge){if(edge&&!p.behind){p.clip();p.limb(pts,r0+1,r1+1,[edge]);p.unclip();}p.limb(pts,r0,r1,r);}
/** Jointed insect leg: hip, knee, ankle, toe. w = thigh radius. o:{edge,shin,toe,spines,dip: how far the hip sinks} */
function leg(p,pts,w,r,o={}){if(typeof r==='string')r=ramp(r);const[a,b,c,d]=pts,h=[a[0],a[1]+(o.dip||0)],k=[b[0],b[1]+(o.dip||0)*.6],s=o.shin===undefined?w*.55:o.shin;
  if(d)tube(p,[c,d],s*.6,.1,r,o.edge);tube(p,[k,c],s,s*.7,r,o.edge);
  for(const t of o.spines||[]){const x=lerp(k[0],c[0],t),y=lerp(k[1],c[1],t);p.line(x,y,x+(o.sx||2),y+1,r[1]);}
  tube(p,[h,k],w,w*.75,r,o.edge);p.set(k[0]-.5,k[1]-.5,r[r.length-1]);}
/** Glossy bug eye with a glint and a soft lit rim at the lower right. */
function eye(p,x,y,rx,ry=rx,rim='#6a5a88',dark='#140f1e'){p.ell(x,y,rx,ry,dark);on(p,maskOf(p,x,y,rx,ry),()=>p.ell(x+rx*.55,y+ry*.6,rx*.5,ry*.42,rim));p.ell(x+rx*.1,y+ry*.1,rx*.55,ry*.55,dark);
  p.set(x-rx*.45,y-ry*.5,'#fff');if(rx>=2){p.set(x-rx*.45+1,y-ry*.5,'#fff');p.set(x-rx*.45,y-ry*.5+1,'#fff');}}
function maskOf(p,cx,cy,rx,ry){const m=new Uint8Array(p.d.length);for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const dx=(x-p.ox-cx)/(rx+.35),dy=(y-p.oy-cy)/(ry+.35);if(dx*dx+dy*dy<=1)m[y*p.w+x]=1;}return m;}
/** Fur tufts around an ellipse, coloured by whatever is under their roots. a0..a1 = part of the rim (turns). */
function fur(p,cx,cy,rx,ry,n,len,o={}){const c=Math.cos(o.rot||0),s=Math.sin(o.rot||0),w=o.wind||[.6,.2],a0=o.a0||0,a1=o.a1===undefined?1:o.a1,src=p.d.slice();
  for(let i=0;i<n;i++){const a=(a0+(a1-a0)*(i+.5)/n)*Math.PI*2,ex=Math.cos(a),ey=Math.sin(a),at=k=>[cx+ex*rx*k*c-ey*ry*k*s,cy+ex*rx*k*s+ey*ry*k*c],[bx,by]=at(1),[ix,iy]=at(.84);
    const v=src[(Math.round(iy+p.oy)*p.w)+Math.round(ix+p.ox)];if(!(v>>>24))continue;let dx=ex*ry*c-ey*rx*s,dy=ex*ry*s+ey*rx*c,q=Math.hypot(dx,dy);dx=dx/q+w[0];dy=dy/q+w[1];q=Math.hypot(dx,dy);const l=len*(i%2?1:.7);p.line(bx,by,bx+dx/q*l,by+dy/q*l,v);}}
/** Membranous wing: root→tip axis, a = bulge of the leading (left-hand) side, b = trailing side.
 *  c:{fill,light,vein,edge} · o:{peak, veins, cross, edge} */
function wing(p,root,tip,a,b,c,o={}){const dx=tip[0]-root[0],dy=tip[1]-root[1],l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l,k=o.peak||.62,at=(t,s)=>[root[0]+dx*t+nx*s,root[1]+dy*t+ny*s];
  const pts=[at(0,0),at(k*.45,a*.62),at(k,a),at(k+(1-k)*.66,a*.78),at(1,a*.1),at(k+(1-k)*.55,-b*.86),at(k*.9,-b),at(k*.4,-b*.55)];
  const m=form(p,pts,[c.fill],{edge:o.edge});
  on(p,m,()=>{p.path([at(.05,a*.25),at(k*.6,a*.5),at(k+(1-k)*.4,a*.55)],c.light,o.shine||2);
    const n=o.veins||3;for(let i=0;i<n;i++){const s=lerp(a*.62,-b*.72,n>1?i/(n-1):.5);p.path([at(.04,s*.1),at(k*.6,s*.72),at(k+(1-k)*.45,s),at(1,s*.55)],c.vein);}
    for(const t of o.cross||[])p.line(...at(t,a),...at(t+.05,-b),c.vein);
    const e=[at(0,0),at(k*.45,a*.62),at(k,a),at(k+(1-k)*.66,a*.78),at(1,a*.1)];p.path(e,c.edge||c.vein);});
  return{m,at};}
/** Text mini: body rows plus two sets of leg/wing rows laid over it, then outlined. */
function mini16(p,f,rows,a,b,pal,o={}){p.sprite(0,(o.bob&&f)?1:0,rows,pal);p.behind=!o.over;p.sprite(0,0,f?b:a,pal);p.behind=false;p.outline('auto',{k:.3});}
// Shared deep tones for black chitin: a plain ramp of near-black turns to grey plastic.
const JET=['#0d0b15','#191725','#2a283c','#474a66','#8d98b8'];

// ── DESERT ───────────────────────────────────────────────────

// Velvet ant: a wingless wasp in a red-and-black fur coat, sting curled over and ready.
defBug('velvetant',{
  draw(p,f){const RED=['#5a1018','#96201c','#d23a20','#f0602c','#ffa050'],BLK=['#0f0b14','#1c1622','#2e2636','#4a4058','#786c88'];
    for(const[a,b,c,d]of[[[24,42],[17,43],[13,51],[9,54]],[[30,42],[37,45],[37,53],[34,56]],[[34,41],[46,43],[50,51],[54,55]]])leg(p,[a,b,c,d],1.5,BLK.map(x=>mixHex(x,'#0f0b14',.35)),{dip:f});
    p.at(0,f);
    // sting: long, thin, whipped forward over the back
    p.limb([[53,14],[58,8],[55,3],[46,2],[40,5]],1.1,.2,['#3a1a14','#7a3820','#c07038']);
    const ab=orb(p,45,27,16,11.5,RED,{rot:-.75,dither:.5,k:1.5});
    on(p,ab,()=>{p.path([[37,14],[45,21],[54,33]],BLK[1],7);p.path([[37,12],[44,18]],BLK[3],2);p.path([[45,20],[50,25]],BLK[2],3);p.ell(56,14,6,6,BLK[1]);p.path([[50,10],[53,12]],BLK[3],2);});
    fur(p,45,27,16,11.5,30,3.5,{rot:-.75,wind:[.5,-.5]});
    const th=orb(p,27,35,9.5,9,RED,{dither:.5,edge:'#2a0a14'});on(p,th,()=>p.ell(28,43,9,4.5,BLK[1]));fur(p,27,35,9.5,9,20,3,{wind:[.7,-.1]});
    const hd=orb(p,14,37,8,8,BLK,{edge:'#0a0610'});on(p,hd,()=>{p.ell(16,30,8,4,RED[2]);p.ell(14,29,4,2,RED[4]);p.ell(20,33,3,3,RED[1]);});
    fur(p,14,37,8,8,12,2.5,{a0:.55,a1:1.05,wind:[.6,-.3]});
    form(p,[[7,41],[13,43],[12,47],[7,49],[5,45]],BLK,{edge:'#0a0610',k:1});
    eye(p,10.5,36.5,2.6,3,'#a8385a');
    p.at(0,0);
    p.limb([[9,31+f],[4,25+f],[2,30+f*2],[3,36+f*2]],1,.5,BLK);p.limb([[13,30+f],[10,21+f],[5,18+f*2],[2,20+f*2]],1,.5,BLK);
    for(const[a,b,c,d]of[[[23,43],[15,47],[17,55],[12,58]],[[28,44],[27,51],[29,56],[25,58]],[[33,42],[43,46],[45,55],[50,58]]])leg(p,[a,b,c,d],2,BLK,{dip:f,edge:'#0a0610'});
    p.outline();},
  mini(p,f){mini16(p,f,['','...........kr...','...kk....rrkkr..','.k..k...rrkkrr..','..k.krrrrkkkrr..','...rrrrrrkkrrr..','..krrrrrrkrrr...','..kwkrrrrrrr....','..kkkkrrkk......'],['','','','','','','','','','.....k.k.k......','....k..k..k.....'],['','','','','','','','','','.....k.k.k......','.....k..k.k.....'],{r:'#e04a26',k:'#2a2234',w:'#fff'});},
  latin:'Dasymutilla occidentalis',size:'15–25 mm',
  fact:'Not an ant but a wasp that forgot its wings. The sting earned it the nickname "cow killer". No cow has ever actually been killed.'});

// Darkling beetle: the famous headstand, business end to the sky.
defBug('darkbeetle',{
  draw(p,f){const E=['#0c0a16','#1a1730','#2c2a48','#48507a','#9cb0d8'],L=JET;
    leg(p,[[22,44],[15,41],[8,50],[4,56]],1.5,L,{dip:f});leg(p,[[30,40],[26,49],[30,55],[27,58]],1.5,L,{dip:f});leg(p,[[36,36],[50,38],[53,50],[58,56]],1.7,L,{dip:f});
    p.at(f*.5,-f);
    // elytra: one long tear-drop pointing at the sky
    const el=form(p,[[24,34],[27,24],[36,13],[47,6],[55,5],[57,11],[53,22],[46,33],[36,42],[28,42]],E,{dither:.4,k:2.4});
    on(p,el,()=>{for(const[a,b,c]of[[[30,30],[38,18],[53,8]],[[33,34],[42,23],[54,10]],[[36,38],[46,27],[55,13]]])p.curve(...a,...b,...c,E[0]);p.curve(29,26,35,16,46,9,E[4],1);p.curve(30,26,36,17,45,10,E[3],1);p.curve(27,40,40,40,52,24,'#584a78',1);});
    p.at(0,0);
    const pr=orb(p,23,40+f,8.5,7.5,E,{rot:-.8,edge:'#07060c',k:2.2});on(p,pr,()=>{p.line(18,36+f,21,33+f,E[4]);p.curve(17,46+f,26,48+f,30,41+f,'#584a78');});
    const hd=orb(p,14,47+f,6.5,6,E,{rot:-.6,edge:'#07060c',k:1.8});
    form(p,[[7,49+f],[13,52+f],[11,56+f],[7,55+f]],E,{edge:'#07060c',k:1});
    p.ell(12.5,45.5+f,3.2,3.2,E[3]);eye(p,12.5,45.5+f,2.4,2.6,'#8a78d0');
    // beaded antennae
    for(const q of[[[11,44],[8,39],[4,37],[1,39]],[[9,47],[5,45],[2,47],[1,51]]]){p.path(q.map(a=>[a[0],a[1]+f]),L[2]);for(const a of q.slice(1))p.ell(a[0],a[1]+f,.6,.6,L[3]);}
    leg(p,[[20,45],[17,51],[20,56],[15,58]],2,L,{dip:f,edge:'#07060c'});leg(p,[[28,43],[35,47],[35,55],[40,58]],2,L,{dip:f,edge:'#07060c'});leg(p,[[35,38],[46,42],[47,54],[53,58]],2.1,L,{dip:f,edge:'#07060c',shin:1.2});
    p.outline('auto',{k:.45});},
  mini(p,f){mini16(p,f,['','...........dd...','.........dldd...','........dldd....','.......dldd.....','......dldd......','.....ddddd......','....ddddd.......','...ddddd........','..kddkd.........','..wkkd..........','..kkk...........'],['','','','','','','','','.......k........','........kk......','.....k....k.....','.....k....k.....','....k......k....'],['','','','','','','','','.......k........','.......k.k......','......k...k.....','.....k....k.....','.....k.....k....'],{d:'#34344e',l:'#9aa8cc',k:'#1c1a28',w:'#fff'});},
  latin:'Eleodes obscura',size:'20–35 mm',
  fact:'When threatened it stands on its head and aims a foul spray from the other end. Grasshopper mice jam that end into the sand and eat it from the front.'});

// Desert ant: all stilts and hurry, gaster cocked straight up.
defBug('desertant',{
  draw(p,f){const R=['#5c1a1c','#94301e','#cc5426','#ec8440','#ffc27c'],G=['#120e18','#241c2a','#3c3040','#66586a','#b8a8b4'],D=['#3a141c','#5e2220','#8a3a22'];
    leg(p,[[25,36],[17,17],[9,38],[5,56]],1.3,D,{dip:f,shin:.6});leg(p,[[29,36],[33,18],[33,42],[31,56]],1.3,D,{dip:f,shin:.6});leg(p,[[33,36],[47,24],[53,42],[59,56]],1.3,D,{dip:f,shin:.6});
    p.at(0,f);
    const gs=form(p,[[43,31],[37,24],[36,14],[41,6],[49,4],[55,10],[55,20],[50,29]],G,{dither:.4,k:2.2});
    on(p,gs,()=>{p.curve(36,22,45,27,55,20,G[0]);p.curve(37,14,46,18,55,12,G[0]);p.curve(37,23,45,28,55,21,G[3]);p.curve(37,15,46,19,55,13,G[3]);p.ell(42,10,1.5,2,'#e8dce4');});
    orb(p,41,33,3,3.4,R,{edge:'#2c0c14'});
    form(p,[[21,33],[26,27],[33,29],[39,33],[38,38],[30,39],[23,39]],R,{dither:.4,edge:'#2c0c14'});p.curve(29,28,31,33,29,38,R[1]);
    const hd=form(p,[[4,35],[8,27],[16,24],[23,28],[23,36],[17,42],[9,42]],R,{dither:.4,edge:'#2c0c14'});on(p,hd,()=>p.ell(11,29,2,1,'#ffe0b0'));
    // jaws
    p.limb([[8,40],[4,43],[1,41]],1.6,.4,R);p.limb([[11,41],[8,46],[3,46]],1.7,.4,R);
    eye(p,13,32.5,2.8,3.2,'#b85a78');p.at(0,0);
    p.path([[8,28+f],[7,15+f],[1,20+f*3]],D[1]);p.path([[12,26+f],[13,13+f],[5,9+f*2]],D[1]);p.set(7,15+f,R[3]);p.set(13,13+f,R[3]);
    leg(p,[[25,37],[20,22],[17,44],[13,58]],1.5,R,{dip:f,shin:.8,edge:'#2c0c14'});leg(p,[[29,38],[36,24],[38,44],[37,58]],1.5,R,{dip:f,shin:.8,edge:'#2c0c14'});leg(p,[[33,37],[48,31],[48,46],[53,58]],1.5,R,{dip:f,shin:.8,edge:'#2c0c14'});
    p.outline();},
  mini(p,f){mini16(p,f,['...........kkk..','..........kgkk..','...o......kkkk..','..o.......kkkk..','..o.oo....kkk...','...oooo...rk....','..oowoorrrr.....','..ooooorrr......','...ooo..........'],['','','','.......r.r......','......r...r..r..','......r...r.r.r.','.....r....rr..r.','.....r...r....r.','.....r....r...r.','....r.....r....r','....r.....r....r','...r......r....r'],['','','','.......r.r......','......r...r..r..','......r...r.r.r.','......r...rr..r.','......r..r....r.','......r..r....r.','.....r...r...r..','.....r...r...r..','.....r..r....r..'],{o:'#e07030',r:'#a83c20',k:'#2c2230',g:'#a898a8',w:'#200c14'});},
  latin:'Cataglyphis bicolor',size:'5–12 mm',
  fact:'Desert ants find home by counting their steps. Scientists put a close cousin on stilts, and it marched right past its own front door.'});

// Antlion larva: a sack of bristles behind a bear trap, bursting out of its pit.
defBug('antlion',{
  draw(p,f){const B=['#34262e','#5c463a','#8a6c4e','#b4946a','#e4cc98'],S=['#a8784a','#cc9c60','#e8c484','#f8e0a8'],J=['#2c1014','#5a2018','#94401e','#d07830','#f8c070'];
    // pit rim behind
    p.ell(40,51,23,7,S[1]);p.ell(40,49,20,5,S[0]);
    p.at(0,-f);
    const bd=form(p,[[31,38],[33,27],[41,20],[51,20],[59,28],[61,40],[56,52],[43,54],[33,49]],B,{dither:.5});
    on(p,bd,()=>{for(const a of[37,44,51,57])p.curve(a-1,17,a+(a-37)*.3+3,36,a-1,56,B[1]);
      for(const[x,y]of[[41,27],[48,26],[55,30],[41,37],[49,37],[57,40],[43,46],[51,46]]){p.ell(x,y,1.8,1.4,B[1]);p.line(x-1,y-2,x,y-2,B[4]);}});
    // bristles along the back
    for(const[x,y,u,v]of[[35,24,-2,-4],[40,20,-1,-5],[45,18,0,-5],[50,19,2,-5],[55,22,3,-4],[59,28,3,-3],[61,34,2,-1]]){p.line(x,y,x+u,y+v,B[1]);p.set(x+u,y+v,B[3]);}
    orb(p,31,38,4.5,6,B,{edge:'#241820'});
    // sickle jaws with teeth: the far one behind the head, the near one in front
    const o=f*1.5,jaw=(q,t)=>{tube(p,q,2.7,.5,J,'#2a0c10');for(const[x,y,u,v]of t)p.limb([[x,y],[x+u,y+v]],1.1,.2,J);};
    jaw([[21,31],[16,21-o],[9,16-o],[3,19-o],[1,25-o]],[[14,19-o,-1,5],[9,17-o,0,5]]);
    // flat square head
    const hd=form(p,[[13,37],[16,31],[23,28],[30,30],[32,39],[28,46],[18,47],[14,43]],B,{dither:.5,edge:'#241820',round:6});
    on(p,hd,()=>{p.curve(17,32,23,36,30,32,B[1]);p.ell(27,42,2.4,1.6,B[1]);p.ell(21,44,1.4,1,B[1]);});
    jaw([[18,43],[13,48+o],[6,47+o],[2,41+o],[4,34+o]],[[11,47+o,-1,-5],[5,45+o,3,-4]]);
    eye(p,20.5,36,2.8,3,'#c88848');p.ell(14.8,38,.6,1,'#140f1e');
    p.path([[16,33],[13,30],[11,30]],B[1]);
    p.at(0,0);
    leg(p,[[31,46],[26,47],[23,52],[19,55]],1.5,B,{edge:'#241820',shin:.9});leg(p,[[38,48],[34,48],[32,53],[28,57]],1.5,B,{edge:'#241820',shin:.9});
    // sand piled over its rear, and a flick of grit
    form(p,[[20,58],[29,56],[38,55],[48,52],[58,49],[63,53],[57,59],[40,61],[26,61]],S,{edge:'#6a4430',round:4,k:1});
    p.clip();for(const[x,y]of[[28,59],[37,58],[46,56],[53,57],[59,53]])p.line(x,y,x+2,y,S[0]);p.unclip();
    for(const[x,y]of f?[[24,20],[29,12],[20,10]]:[[26,24],[29,17],[8,53]])p.rect(x,y,2,2,S[2]);
    p.outline();},
  mini(p,f){mini16(p,f,['','','','..jj....b.b.b...','.j..j..bbbbbb...','.j...jbbdbbdbb..','j....bbbbdbbdb..','j...bwbbbbdbbb..','.j.jbbbdbbdbbb..','..jj.bbbbbbbb...','...ssbssbbsssss.','..ssssssssssss..'],[],[],{j:'#a04420',b:'#b89868',d:'#7a5c44',w:'#1a101c',s:'#e8c484'},{bob:1});},
  latin:'Myrmeleon formicarius',size:'10–17 mm',
  fact:'It digs a pit, waits at the bottom and throws sand at whatever slips in. It has no working back exit, so it saves up all its poo until it is a grown-up.'});

// Antlion lacewing: long lace wings, clubbed antennae, flies like a dropped receipt.
defBug('antlionfly',{
  draw(p,f){const B=['#2e2630','#54443e','#84705a','#b49c78','#e6d4a8'],W={fill:'#d4e4e4',light:'#f8fcf4',vein:'#90a4a8',edge:'#6c7c80'},F={fill:'#a8c0c8',light:'#c8dce0',vein:'#7890a0',edge:'#586c80'};
    const u=f?9:0,spots=(w,l)=>on(p,w.m,()=>{for(const[t,s,r]of l)p.ell(...w.at(t,s),r,r*.8,'#6a5244');});
    // far pair
    spots(wing(p,[20,28],[4,4+u*1.2],5,5,F,{veins:3,cross:[.4,.6,.8]}),[[.8,3,1.4]]);
    spots(wing(p,[24,29],[30,2+u*1.1],5,5,F,{veins:3,cross:[.4,.6,.8]}),[[.8,-2,1.4]]);
    // abdomen: long, ringed, trailing
    const ab=[[26,33],[36,38],[47,45],[57,54-f]];p.limb(ab,2.8,1.4,B);
    p.clip();for(let i=1;i<9;i++){const t=i/9,x=lerp(27,57,t),y=lerp(33,54-f,t)+Math.sin(t*3)*1;p.line(x+1.5,y-3,x-1.5,y+3,i%2?B[0]:B[4]);}p.unclip();
    // near pair
    spots(wing(p,[27,31],[62,34+u*.9],6,5,W,{veins:4,cross:[.3,.45,.6,.75,.88],edge:'#48505c'}),[[.55,1,1.3],[.84,3,1.7]]);
    spots(wing(p,[24,29],[60,10+u*1.4],6.5,6,W,{veins:4,cross:[.3,.45,.6,.75,.88],edge:'#48505c'}),[[.4,-1,1.2],[.6,2,1.4],[.84,3.5,1.9]]);
    // legs tucked under the chest
    for(const[x,y]of[[17,36],[21,38],[25,38]])p.path([[x,y],[x-3,y+5],[x+1,y+9],[x-1,y+11]],B[1]);
    const th=orb(p,22,32,6,5.5,B,{rot:.3,dither:.5,edge:'#201820'});on(p,th,()=>p.curve(18,30,23,31,27,34,B[1]));fur(p,22,32,6,5.5,9,2,{a0:.6,a1:1});
    orb(p,13,30,5,5,B,{dither:.4,edge:'#201820'});eye(p,10.5,29.5,3,3.2,'#70b8b0');
    p.poly([[9,33],[13,35],[10,37]],B[3]);
    for(const q of[[[13,25],[12,18],[7,13+f]],[[11,26],[7,21],[2,19+f]]]){p.path(q,B[0]);p.ell(q[2][0],q[2][1],1.3,1.1,B[1]);}
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','','','.kk..k..........','...kbb..........','..bebbb.........','..bbbbbb........','....kk.bbd......','.........dbb....','...........dbd..'],['','......ww..ww....','.......ww.wwv...','.......wwvwwww..','........wwwwvw..','.......wwwvww...','.......wwww.....'],['','','','','','','.......wwwvwww..','.......wwwwvwww.','.......wvwwwwv..','........wwvww...'],{b:'#a08a68',d:'#4a3c3c',k:'#3a3034',e:'#1a141c',w:'#e4f0ec',v:'#7a6a5c'},{over:1});},
  latin:'Myrmeleon formicarius',size:'65–85 mm wingspan',
  fact:'Up to three years as a pit monster, then about a month as a delicate night flier. It flutters so badly that people feel sorry for it.'});

/** Pincer: a swollen hand and two curved fingers. a = pointing angle, s = size, gap = how far it opens. */
function claw(p,x,y,a,s,r,edge,gap=1){const c=Math.cos(a)*s,n=Math.sin(a)*s,at=(u,v)=>[x+u*c-v*n,y+u*n+v*c];
  tube(p,[at(3,-2.2),at(8,-4.6-gap),at(13,-1.5-gap*.6)],1.9*s,.3,r,edge);tube(p,[at(3,2.2),at(8,4.2+gap),at(12.5,1.6+gap*.6)],1.7*s,.3,r,edge);
  form(p,[at(-5,0),at(-3,-4.4),at(2,-5),at(5.5,-2.5),at(5.5,2.5),at(2,5),at(-3,4.2)],r,{edge});}
/** Overlapping body rings from the back to the front: [[x,y,rx,ry],…], tail first. */
function rings(p,list,r,edge,rot,o={}){for(const[x,y,rx,ry,a]of list)orb(p,x,y,rx,ry,r,Object.assign({edge,rot:a===undefined?rot:a},o));}

// Giant desert hairy scorpion: dark back, honey-coloured limbs, tail coiled like a question you don't want answered.
defBug('scorpion',{
  draw(p,f){const Y=['#5a3018','#94581e','#cc8c30','#f0be58','#fff0a8'],K=['#141018','#26202c','#403844','#685c62','#aca094'],FY=Y.map(c=>mixHex(c,'#3a1c20',.45)),ed='#2c1410';
    for(const[k,a,t]of[[20,[24,46],[17,57]],[27,[31,47],[28,57]],[36,[41,46],[43,57]],[42,[51,46],[58,56]]])leg(p,[[k+2,38],[a[0],a[1]-13],[a[0]+(t[0]-a[0])*.4,a[1]+1],t],1.2,FY,{dip:f});
    // far pincer, held high
    tube(p,[[21,39+f],[17,31+f],[21,25+f]],2,1.6,FY);claw(p,20,19+f,-1.75,.82,FY,ed,f*.7+.6);
    p.at(0,f);
    // back plates
    rings(p,[[50,37,5.5,5.5],[45,37,6,7],[39,37,6.5,8],[33,38,6.5,8.5]],K,'#0c0810',.1,{k:1.6});
    p.at(0,0);
    // tail: five beads and the sting
    const g=f?1:0;rings(p,[[55,34+f,4.6,4,.8],[59,27+f,3.8,4.6,0],[59,18+g,3.7,4.7,-.2],[54,10+g,4.7,3.8,.6],[45,6.5+g,5,3.7,.05]],Y,ed);
    orb(p,36,9+g,4.8,4.2,Y,{rot:-.4,edge:ed});tube(p,[[33,11+g],[29,14+g],[29,19+g]],1.6,.2,['#4a1810','#8a3818','#c86028'],ed);
    p.at(0,f);
    const hd=form(p,[[14,40],[17,34],[24,31],[31,33],[31,45],[24,48],[16,46]],K,{edge:'#0c0810',k:1.5});on(p,hd,()=>{p.curve(16,45,23,48,31,45,Y[2]);p.curve(19,35,24,38,30,37,K[0]);});
    for(const y of[42,45])p.limb([[17,y],[12,y+1]],1.8,.8,Y);p.line(11,43,13,43,K[0]);
    eye(p,20,38,2.7,2.7,'#c89040');p.set(26,35,'#0c0810');p.set(27,35,'#fff');
    p.at(0,0);
    for(const[h,k,a,t]of[[[21,45],[19,45],[15,52],[13,58]],[[27,46],[29,44],[26,53],[24,59]],[[35,45],[40,43],[39,53],[38,59]],[[42,44],[52,41],[52,52],[52,59]]]){leg(p,[h,k,a,t],1.6,Y,{dip:f,edge:ed,shin:1});p.set(k[0]+1,k[1]-2,Y[1]);}
    tube(p,[[19,45+f],[11,51+f],[7,45+f]],2.4,2,Y,ed);claw(p,8,37+f,-1.75,1.05,Y,ed,f+.6);
    p.outline();},
  mini(p,f){mini16(p,f,['......yyyyy.....','.....yy..oyy....','.....r.....yy...','............y...','.yy.........yy..','.y..y.......yy..','yy.yy......yy...','yyyy..kkkkkyy...','.yy..kkkkkkkk...','.oy.kwkkkkkkk...','..yykkkkkkkk....','....ykkkkkk.....'],['','','','','','','','','','','','','...o..y..y..y...','...o..o..o..o...'],['','','','','','','','','','','','','....y..y..y..y..','....o..o..o..o..'],{y:'#f0b840',o:'#c07828',k:'#3c3440',w:'#fff',r:'#a03018'});},
  latin:'Hadrurus arizonensis',size:'10–14 cm',
  fact:'Every scorpion glows bright blue-green under ultraviolet light. Nobody knows why. The scorpion has declined to comment.'});

// Dung beetle doing its orientation dance on top of the ball, one arm to the stars.
defBug('scarab',{
  draw(p,f){const K=['#0c0a14','#1a1824','#2c2c3e','#4c5470','#a0b4d4'],D=['#3c2420','#604030','#886040','#ac8454','#d0b078'],ed='#06050a';
    for(const q of[[[46,24],[55,24],[58,32],[56,37]],[[36,26],[44,22],[50,30],[49,34]]])leg(p,q,1.4,K,{dip:f});
    // the ball: packed, lumpy, straw sticking out
    const bl=form(p,[[37,26],[48,29],[54,37],[55,46],[49,55],[38,59],[26,57],[18,49],[18,38],[25,29]],D,{dither:.5,k:1.1});
    on(p,bl,()=>{for(const[a,b,c]of[[[22,40],[27,46],[36,45]],[[33,53],[40,55],[47,50]],[[41,36],[47,40],[52,39]],[[24,52],[29,54],[31,51]]]){p.curve(...a,...b,...c,D[1]);p.curve(a[0],a[1]+1,b[0],b[1]+1,c[0],c[1]+1,D[3]);}
      for(const[x,y,u,v]of[[26,37,5,-2],[44,46,4,3],[34,48,-3,4],[47,33,3,3]]){p.line(x,y,x+u,y+v,'#f0d890');p.line(x,y+1,x+u,y+v+1,D[0]);}});
    for(const[x,y,u,v]of[[18,46,-3,2],[53,50,4,2],[30,58,-1,3]])p.line(x,y,x+u,y+v,'#d8bc70');
    // raised far arm
    leg(p,[[22,20],[14,14],[9,5-f],[5,2-f]],1.8,K,{shin:1.4});for(const[x,y]of[[8,9],[7,6]])p.line(x,y-f,x-2,y-f,K[2]);
    p.at(0,f);
    const el=form(p,[[25,19],[29,9],[39,5],[49,8],[55,17],[53,25],[43,29],[30,28]],K,{k:2.1});
    on(p,el,()=>{p.curve(26,12,40,16,55,22,K[0]);p.curve(27,11,40,15,55,21,K[3]);for(const y of[4,8])p.curve(32,20+y*.6,42,21+y,54,22+y*.5,K[1]);p.curve(33,9,38,7,44,8,K[4],1);});
    const pr=form(p,[[16,19],[19,11],[26,7],[32,9],[32,20],[29,28],[20,27]],K,{k:1.9,edge:ed});on(p,pr,()=>p.curve(22,12,25,10,28,10,K[4],1));
    // head: a flat shovel with a rising-sun rim
    for(const[x,y]of[[8,18],[5,22],[4,26],[6,30],[10,32]])p.limb([[13,25],[x,y]],2,.6,K);
    orb(p,13,25,6.5,6.5,K,{k:1.7,edge:ed});eye(p,14.5,22.5,2.6,2.6,'#6878b8');
    p.path([[10,29],[7,33],[4,34]],K[2]);p.ell(3.5,35,1.8,1.2,'#e07828');p.set(3,34,'#ffc870');
    p.at(0,0);
    // toothed near legs gripping the ball
    leg(p,[[22,27],[15,31],[17,39],[20,42]],2,K,{dip:f,edge:ed,shin:1.5});for(const y of[33,36])p.line(14,y,12,y+1,K[2]);
    leg(p,[[33,28],[31,34],[36,39],[33,43]],1.9,K,{dip:f,edge:ed,shin:1.2});leg(p,[[44,27],[50,31],[47,38],[50,43]],2,K,{dip:f,edge:ed,shin:1.3});
    p.outline('auto',{k:.42});},
  mini(p,f){mini16(p,f,['','......kkkk......','....kkkhkkk.....','..okkkhkkkkk....','.okwkkkkkkkk....','..kkkkkkkkkk....','..o.kddddddk....','....dddsdddd....','...ddddddsddd...','...dsdddddddd...','...ddddsdddsd...','...dddddddddd...','....dddsdddd....','.....dddddd.....'],['.k..............','..k.............'],['k...............','.kk.............'],{k:'#2c2c40',h:'#8c9cc4',w:'#fff',o:'#e88838',d:'#9c7048',s:'#d8b878'});},
  latin:'Scarabaeus satyrus',size:'25–35 mm',
  fact:'It climbs on its ball of dung and dances in a circle to look at the sky. On clear nights it steers home by the Milky Way.'});

// Camel spider: all jaws, hair and forward momentum.
defBug('camelspider',{
  draw(p,f){const T=['#5c3420','#94602e','#c89048','#ecc070','#fff0b8'],F=T.map(c=>mixHex(c,'#4a2a2c',.42)),J=['#3c1210','#702414','#b04c20','#e88c40','#ffd890'],G=['#54443c','#80685a','#a88c74','#ccb494','#ecdcc0'],ed='#381a14';
    const hair=q=>{for(let i=1;i<q.length;i++)for(const t of[.35,.75]){const x=lerp(q[i-1][0],q[i][0],t),y=lerp(q[i-1][1],q[i][1],t),dx=q[i][0]-q[i-1][0],dy=q[i][1]-q[i-1][1],l=Math.hypot(dx,dy)||1;p.line(x,y,x-dy/l*3.4,y+dx/l*3.4,T[1]);p.line(x,y,x+dy/l*3.4,y-dx/l*3.4,T[1]);}};
    const lim=(q,w,r,e)=>{q=q.map((a,i)=>[a[0],a[1]+(i<2?f:0)]);hair(q);tube(p,q,w,.6,r,e);};
    lim([[28,32],[24,18],[16,10-f*2],[7,6-f*2]],2,F);lim([[33,32],[36,16],[30,8],[25,4+f]],1.1,F);
    lim([[37,33],[47,20],[52,32],[56,41]],1.5,F);lim([[41,34],[54,24],[60,34],[62,46]],1.6,F);
    p.at(0,f);
    // soft ringed abdomen
    const ab=form(p,[[36,34],[42,26],[52,25],[60,31],[62,40],[57,47],[46,48],[38,44]],G,{dither:.5});
    on(p,ab,()=>{for(const x of[43,48,53,58])p.curve(x-1,23,x+3,36,x-2,50,G[1]);p.curve(38,31,50,24,62,34,G[4],1);});fur(p,49,37,12,11,18,2.6,{a0:.6,a1:1.15,wind:[.6,0]});
    orb(p,37,37,6,7,T,{edge:ed});
    // two pairs of nutcracker jaws, far then near
    const jaws=(x,y,r,o)=>{form(p,[[x+9,y-6],[x+3,y-7],[x-6,y-5-o],[x-13,y-1-o],[x-14,y+1-o],[x-5,y+0],[x+4,y+1]],r,{edge:ed});form(p,[[x+6,y],[x-3,y+2],[x-11,y+4+o],[x-12,y+3+o],[x-8,y+7+o],[x,y+8+o*.5],[x+7,y+6]],r,{edge:ed});
      for(const u of[3,7])p.set(x-u-2,y+1-o*.5,'#fff0c0');};
    jaws(17,30,J,1+f);
    form(p,[[18,31],[22,24],[31,22],[38,27],[39,38],[33,44],[23,43],[18,38]],T,{edge:ed,dither:.4});
    jaws(17,39,J,1.5+f);
    // eyes sit together on a little turret
    eye(p,22,29,2.7,2.9,'#a86838');eye(p,27.5,27.5,2,2.2,'#a86838');
    p.at(0,0);
    lim([[25,42],[20,51],[11,54],[3,51-f*2]],2.3,T,ed);lim([[30,43],[29,53],[22,57],[17,59]],1.2,T,ed);
    lim([[34,43],[39,50],[36,56],[32,59]],1.7,T,ed);lim([[38,42],[49,46],[48,54],[46,59]],1.8,T,ed);lim([[41,40],[57,42],[59,52],[61,59]],1.8,T,ed);
    p.outline();},
  mini(p,f){mini16(p,f,['','','.y..............','..y....y....y...','...y..y.y..y.y..','....yy...yy...y.','.rryyyy.ggggg...','rr.ywyyygggggg..','.rryyyyyggsggg..','rr.yyyyyggsgg...','.rryyyyyyggg....'],['','','','','','','','','','','','..y..y..y..y....','.y...y..y...y...','y....y...y...y..'],['','','','','','','','','','','','.y..y....y..y...','.y..y....y...y..','.y...y..y....y..'],{y:'#dca450',r:'#b04c20',g:'#b89c80',s:'#846c5c',w:'#1a1018'});},
  latin:'Galeodes arabs',size:'up to 15 cm across the legs',
  fact:'Neither a camel nor a spider. If one seems to chase you across the desert, it is only trying to stay in your shadow.'});

// Jewel beetle: a climbing emerald with two strips of sunset.
defBug('jewel',{
  draw(p,f){const G=['#053a48','#08706c','#14b060','#74e858','#f0ffa8'],C=['#7c1438','#d03040','#ff7a3c','#ffd070'],L=['#0a3840','#127858','#38b85c','#b0f080'],ed='#04242e';
    for(const q of[[[25,22],[22,11],[14,8],[9,9]],[[33,27],[41,15],[47,12],[52,13]],[[43,35],[54,29],[59,32],[62,30]]])leg(p,q,1.5,L.map(c=>mixHex(c,'#0a2838',.4)),{dip:f});
    p.at(0,f);
    const el=form(p,[[21,27],[26,17],[36,18],[47,28],[57,43],[60,55],[53,55],[39,49],[26,39]],G,{dither:.4,k:1.5});
    on(p,el,()=>{// copper bands, wing seam, rib shine, blue hem
      p.curve(28,19,45,28,61,56,C[1],3);p.curve(29,18,46,27,61,54,C[2],1);p.curve(20,33,34,45,57,56,C[1],3);p.curve(21,32,35,43,56,54,C[2],1);p.curve(24,24,41,34,60,56,G[0]);p.curve(24,23,41,33,60,55,G[4]);
      p.curve(18,37,34,50,58,59,'#2458c8',2);for(const t of[.25,.4,.55,.7])p.set(lerp(27,54,t)-2,lerp(31,52,t)+1,G[4]);});
    const pr=form(p,[[14,26],[16,18],[23,14],[28,17],[27,30],[24,38],[17,34]],G,{edge:ed,k:1.4,dither:.4});on(p,pr,()=>{p.curve(19,16,26,20,25,28,C[1],2);p.curve(20,16,25,19,25,25,C[3],1);p.curve(15,30,19,35,24,37,C[1],2);});
    orb(p,13,26,5.5,7,G,{edge:ed,rot:.45,k:1.3});p.poly([[8,29],[13,33],[10,36],[7,33]],C[1]);
    eye(p,11.5,24.5,3.2,4,'#c87830');p.at(0,0);
    p.path([[9,20+f],[6,15],[2,13-f]],L[0]);p.path([[8,22+f],[4,20],[1,20+f]],L[0]);p.set(6,15,L[2]);p.set(4,20,L[2]);
    for(const q of[[[18,35],[9,40],[9,47],[5,50]],[[26,41],[21,51],[25,56],[21,59]],[[37,49],[37,57],[42,59],[39,61]]])leg(p,q,1.8,L,{dip:f,edge:ed});
    p.outline();
    // twinkles
    const st=(x,y,n)=>{p.line(x-n,y,x+n,y,'#fff');p.line(x,y-n,x,y+n,'#fff');};if(f){st(42,21,1);st(20,18,2);}else{st(34,20,2);st(52,37,1);}},
  mini(p,f){mini16(p,f,['','','......gg........','....ggggr.......','...ghggrgr......','..gwggrgggr.....','..gghrggrggr....','...rggrgggrgr...','....rggrgggrgg..','.....rgggrgggg..','......rgggrgg...','.......gggggg...'],['','','','','.........d......','..........d.....','...........d....','','..d.............','..dd.d..........','....d...d.......','....d...d.......'],['','','','.........d......','.........d......','...........d....','...........d....','','.d..............','..d..d..........','.....d..d.......','...d.....d......'],{g:'#20b45c',h:'#e0ff90',r:'#e8503c',w:'#1a1020',d:'#106858'});},
  latin:'Chrysochroa fulgidissima',size:'30–41 mm',
  fact:'The green is not paint but paper-thin layers that bend light, so it hardly ever fades. A Japanese shrine was decorated with its wing cases 1,300 years ago.'});
/*MORE*/
})();
