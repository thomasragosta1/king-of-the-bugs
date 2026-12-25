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
    let v=((nx*lx+ny*ly)*k+.75*k*lz)*.5+.5;v=Math.pow(clamp((v-.18)/.8,0,1),(o.k||1.25)*1.3)*(1-(o.amb||0))+(o.amb||0);p.d[i]=c32(p._tone(r,v*.98,x,y,o.dither||0));}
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
    p.curve(9,31,13,30,16,31,BLK[4]);eye(p,11,36.5,3,3.3,'#c84868');
    p.at(0,0);
    p.limb([[9,31+f],[4,25+f],[2,30+f*2],[3,36+f*2]],1,.5,BLK);p.limb([[13,30+f],[10,21+f],[5,18+f*2],[2,20+f*2]],1,.5,BLK);
    for(const[a,b,c,d]of[[[23,43],[15,47],[17,55],[12,58]],[[28,44],[27,51],[29,56],[25,58]],[[33,42],[43,46],[45,55],[50,58]]])leg(p,[a,b,c,d],2,BLK,{dip:f,edge:'#0a0610'});
    p.outline();},
  mini(p,f){mini16(p,f,['','...........kr...','...kk....rrkkr..','.k..k...rrkkrr..','..k.krrrrkkkrr..','...rrrrrrkkrrr..','..krrrrrrkrrr...','..kwkrrrrrrr....','..kkkkrrkk......'],['','','','','','','','','','.....k.k.k......','....k..k..k.....'],['','','','','','','','','','.....k.k.k......','.....k..k.k.....'],{r:'#e04a26',k:'#2a2234',w:'#fff'});},
  latin:'Dasymutilla occidentalis',size:'15–25 mm',
  fact:'Not an ant but a wasp that forgot its wings. The sting earned it the nickname "cow killer". No cow has ever actually been killed.'});

// Darkling beetle: the famous headstand, business end to the sky.
defBug('darkbeetle',{
  draw(p,f){const E=['#13101e','#201c2e','#302c42','#484460','#787694'],L=JET;
    leg(p,[[22,44],[15,41],[8,50],[4,56]],1.5,L,{dip:f});leg(p,[[30,40],[26,49],[30,55],[27,58]],1.5,L,{dip:f});leg(p,[[36,36],[50,38],[53,50],[58,56]],1.7,L,{dip:f});
    p.at(f*.5,-f);
    // elytra: one long tear-drop pointing at the sky
    const el=form(p,[[24,34],[27,24],[36,13],[47,6],[55,5],[57,11],[53,22],[46,33],[36,42],[28,42]],E,{dither:.4,k:2.4});
    on(p,el,()=>{for(const[a,b,c]of[[[30,30],[38,18],[53,8]],[[33,34],[42,23],[54,10]],[[36,38],[46,27],[55,13]]])p.curve(...a,...b,...c,E[0]);p.curve(30,25,36,15,46,9,'#c4c4d8',1);p.curve(27,40,40,40,52,24,'#584a78',1);});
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
  draw(p,f){const R=['#5c1a1c','#94301e','#cc5426','#ec8440','#ffc27c'],G=['#120e18','#221a28','#382c3e','#564860','#8c7c94'],D=['#3a141c','#5e2220','#8a3a22'];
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
    p.ell(41,52,22,6,S[1]);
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
    // loose sand it has half dug itself out of
    const sd=form(p,[[7,60],[17,57],[27,58],[35,54],[46,54],[55,50],[63,53],[63,60],[44,62],[20,62]],S,{edge:'#6a4430',round:5,k:.7});
    on(p,sd,()=>{for(const[x,y]of[[16,60],[25,60],[36,57],[45,59],[53,55],[58,58],[33,60]])p.line(x,y,x+2,y,S[0]);for(const[x,y]of[[40,56],[56,53],[21,59]])p.set(x,y,'#fff4cc');});
    for(const q of[[[33,45],[27,46],[25,52],[20,57]],[[39,47],[37,50],[35,54],[30,58]]]){leg(p,q,1.7,B,{edge:'#241820',shin:1.1});p.line(q[3][0],q[3][1],q[3][0]-2,q[3][1]+1,'#241820');p.line(q[3][0],q[3][1],q[3][0]-2,q[3][1]-1,'#241820');}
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
  draw(p,f){const K=['#0c0a14','#1a1826','#2b2b40','#454c6a','#7c8eb4'],D=['#3c2420','#604030','#886040','#ac8454','#d0b078'],ed='#06050a';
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
    on(p,el,()=>{p.curve(26,12,40,16,55,22,K[0]);p.curve(27,11,40,15,55,21,K[3]);for(const y of[4,8])p.curve(32,20+y*.6,42,21+y,54,22+y*.5,K[1]);p.curve(33,9,38,7,44,8,'#d0e0f4',1);});
    const pr=form(p,[[16,19],[19,11],[26,7],[32,9],[32,20],[29,28],[20,27]],K,{k:1.9,edge:ed});on(p,pr,()=>p.curve(22,12,25,10,28,10,'#d0e0f4',1));
    // head: a flat shovel with a rising-sun rim
    for(const[x,y]of[[8,18],[5,22],[4,26],[6,30],[10,32]])p.limb([[13,25],[x,y]],2,.6,K);
    orb(p,13,25,6.5,6.5,K,{k:1.7,edge:ed});eye(p,14.5,22.5,2.6,2.6,'#6878b8');
    p.path([[10,29],[7,32],[5,33]],K[2]);for(const[x,y,c]of[[1,33,'#ffc060'],[2,35,'#f08830'],[4,36,'#b85020']])p.limb([[5,33],[x,y]],.7,.7,[c]);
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
  draw(p,f){const T=['#5c3420','#94602e','#c89048','#ecc070','#fff0b8'],F=T.map(c=>mixHex(c,'#4a2a2c',.4)),J=['#2c0e12','#5c1a14','#983418','#d86c2c','#ffc070'],G=['#5c4a40','#8a7060','#b49878','#d8c098','#f4e4bc'],ed='#381a14';
    // long limbs with a few stiff hairs on the outside of each joint
    const lim=(q,w,r,e,side=1)=>{q=q.map((a,i)=>[a[0],a[1]+(i<2?f:0)]);for(let i=1;i<q.length-1;i++)for(const t of[.3,.75]){const[ax,ay]=q[i-1],[bx,by]=q[i],l=Math.hypot(bx-ax,by-ay)||1,x=lerp(ax,bx,t),y=lerp(ay,by,t);p.line(x,y,x+(by-ay)/l*3.6*side,y-(bx-ax)/l*3.6*side,r[1]);}tube(p,q,w,.6,r,e);};
    lim([[27,30],[25,17],[17,9-f*2],[8,8-f*2]],2.2,F,0);lim([[33,32],[38,16],[36,6],[31,1+f]],1.1,F);
    lim([[38,32],[48,18],[54,27],[58,37]],1.5,F);lim([[41,34],[55,24],[60,34],[62,44]],1.5,F);
    p.at(0,f);
    // soft ringed abdomen
    const ab=form(p,[[36,34],[42,27],[51,25],[58,30],[60,38],[55,45],[45,47],[38,44]],G,{dither:.5});
    on(p,ab,()=>{for(const x of[43,48,53,58])p.curve(x-1,23,x+3,36,x-2,50,G[1]);});fur(p,48,36,12,10.5,9,2.4,{a0:.62,a1:1.1,wind:[.6,0]});
    orb(p,37,37,6,7,T,{edge:ed});
    // a pair of nutcrackers, side by side: swollen hairy hand, dark toothed pincer
    const jaw=(x,y,r,o)=>{tube(p,[[x-3,y-2],[x-10,y-6-o],[x-17,y-1-o*.5]],2.9,.5,J,ed);tube(p,[[x-3,y+3],[x-9,y+5+o],[x-15,y+3+o*.5]],2.4,.4,J,ed);for(const[a,b,c]of[[8,-3,-1],[11,-3,-1],[9,3,2],[12,3,2]])p.line(x-a,y+b+(b<0?-o:o),x-a,y+c+(b<0?-o:o),'#ffe0a8');
      orb(p,x,y,5.8,6,r,{edge:ed,dither:.4,k:1.5});};
    jaw(19,29,F,1+f);
    form(p,[[18,31],[22,22],[31,20],[39,26],[40,38],[34,44],[23,43],[18,38]],T,{edge:ed,dither:.4,k:1.55});
    jaw(20,40.5,T,1.5+f);
        // eyes sit together on a little turret
    eye(p,23,27.5,3,3.2,'#b87840');eye(p,29,25.5,2.2,2.5,'#b87840');
    p.at(0,0);
    lim([[27,43],[20,51],[11,54],[4,50-f*2]],2.2,T,ed);lim([[31,43],[30,52],[24,56],[19,58]],1.1,T,ed);
    lim([[35,43],[40,49],[37,55],[34,59]],1.6,T,ed);lim([[38,42],[49,45],[48,53],[47,59]],1.7,T,ed);lim([[41,40],[56,42],[58,51],[60,59]],1.7,T,ed);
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
      p.curve(28,19,45,28,61,56,C[1],3);p.curve(29,18,46,27,61,54,C[2],1);p.curve(20,33,34,45,57,56,C[1],3);p.curve(21,32,35,43,56,54,C[2],1);p.curve(25,23,42,33,60,55,G[4],2);p.curve(24,24,41,34,60,56,G[0]);
      p.curve(18,37,34,50,58,59,'#2458c8',2);for(const t of[.25,.4,.55,.7])p.set(lerp(27,54,t)-2,lerp(31,52,t)+1,G[4]);});
    const pr=form(p,[[14,26],[16,18],[23,14],[28,17],[27,30],[24,38],[17,34]],G,{edge:ed,k:1.4,dither:.4});on(p,pr,()=>{p.curve(19,16,26,20,25,28,C[1],2);p.curve(20,16,25,19,25,25,C[3],1);p.curve(15,30,19,35,24,37,C[1],2);});
    orb(p,13,26,5.5,7,G,{edge:ed,rot:.45,k:1.3});p.poly([[8,29],[13,33],[10,36],[7,33]],C[1]);
    eye(p,11.5,24.5,3.2,4,'#c87830');p.at(0,0);
    p.path([[9,20+f],[6,15],[2,13-f]],L[0]);p.path([[8,22+f],[4,20],[1,20+f]],L[0]);p.set(6,15,L[2]);p.set(4,20,L[2]);
    for(const q of[[[18,35],[9,40],[9,47],[5,50]],[[26,41],[21,51],[25,56],[21,59]],[[37,49],[37,57],[42,59],[39,61]]])leg(p,q,1.8,L,{dip:f,edge:ed});
    p.outline();
    // twinkles
    const st=(x,y,n)=>{p.line(x-n,y,x+n,y,'#fff');p.line(x,y-n,x,y+n,'#fff');};if(f){st(42,21,1);st(20,18,2);}else{st(35,21,2);st(49,37,1);}},
  mini(p,f){mini16(p,f,['','','......gg........','....ggggr.......','...ghggrgr......','..gwggrgggr.....','..gghrggrggr....','...rggrgggrgr...','....rggrgggrgg..','.....rgggrgggg..','......rgggrgg...','.......gggggg...'],['','','','','.........d......','..........d.....','...........d....','','..d.............','..dd.d..........','....d...d.......','....d...d.......'],['','','','.........d......','.........d......','...........d....','...........d....','','.d..............','..d..d..........','.....d..d.......','...d.....d......'],{g:'#20b45c',h:'#e0ff90',r:'#e8503c',w:'#1a1020',d:'#106858'});},
  latin:'Chrysochroa fulgidissima',size:'30–41 mm',
  fact:'The green is not paint but paper-thin layers that bend light, so it hardly ever fades. A Japanese shrine was decorated with its wing cases 1,300 years ago.'});

// ── CITY ─────────────────────────────────────────────────────

// Cockroach: mahogany, spiny knees, antennae already in the next room.
defBug('cockroach',{
  draw(p,f){const R=['#34101a','#6c2018','#a43c1c','#d46c30','#ffbc78'],L=['#3c1418','#6c281c','#a04a24','#cc7840','#f0b078'],Y='#f4d08c',ed='#24080e';
    // antennae: enormous, always searching
    p.curve(12,24+f,9,3,33,3+f*2,'#7c2c1c');p.curve(9,26+f,-2,13,5,2+f*2,'#7c2c1c');
    for(const q of[[[22,36],[15,34],[8,42],[5,49]],[[30,38],[42,30],[50,33],[56,36]]])leg(p,q,1.5,L.map(c=>mixHex(c,'#24080e',.4)),{dip:f,spines:[.4,.7],sx:-2});
    p.at(0,f);
    for(const[x,y]of[[61,49],[58,55]])p.limb([[54,49],[x,y]],1.2,.3,R);
    // belly under the wings
    form(p,[[22,38],[34,42],[50,52],[44,54],[28,48]],['#5c2c1c','#8c4c28','#b87038','#dc9c58','#f4c88c'],{k:1});
    // folded wings, one lapped over the other
    const wg=form(p,[[23,30],[29,22],[39,25],[50,34],[60,46],[62,53],[56,54],[44,49],[31,42]],R,{edge:ed,dither:.4,k:1.35});
    on(p,wg,()=>{p.curve(27,25,44,34,61,54,R[0]);for(const[a,b,c]of[[[28,32],[42,40],[56,53]],[[27,36],[38,43],[52,51]],[[34,24],[46,32],[59,47]]])p.curve(...a,...b,...c,R[1]);p.curve(35,26,45,31,53,39,R[4],1);});
    // shield with its pale collar
    const pr=form(p,[[13,29],[17,20],[25,17],[31,22],[31,32],[26,38],[18,37]],R,{edge:ed,k:1.2});on(p,pr,()=>{p.ring(23,28,9.5,11,Y,2);p.ell(22,27,5.5,6.5,R[2]);p.ell(20,28,2.4,4,R[1]);p.ell(26,28,1.8,4,R[1]);p.line(19,22,23,20,R[4]);});
    const hd=orb(p,12.5,31,5.5,6,R,{edge:ed,rot:-.4});p.poly([[7,34],[13,36],[10,41],[6,39]],Y);p.line(7,38,10,38,R[1]);
    eye(p,11.5,29,2.9,3.6,'#9c5a3c');
    p.at(0,0);
    leg(p,[[21,38],[13,45],[13,53],[8,57]],1.9,L,{dip:f,edge:ed,spines:[.3,.6,.85],sx:3});leg(p,[[29,42],[25,52],[31,56],[27,59]],2,L,{dip:f,edge:ed,spines:[.3,.6],sx:2});leg(p,[[37,46],[48,46],[45,56],[50,59]],2.3,L,{dip:f,edge:ed,spines:[.25,.5,.75],sx:3});
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','','','...yyy..........','..yrryrrr.......','.wryryrrrhr.....','.rryyyrrrrhr....','..rrrrrrrrrrr...','.....rrrrrrrrr..','.........rrrr...'],['.....d..........','.ddd..d.........','d...d...........','d....d..........','d....d..........','..d..d..........','...dd...........','','','','','','.d..d..d........','..d..d..d.d.....'],['..ddd...........','.....d..........','d....d..........','.d...d..........','.d...d..........','..d..d..........','...dd...........','','','','','','..d..d...d......','.d..d...d.d.....'],{r:'#a83c20',y:'#f0c880',h:'#f0a060',w:'#1a0c10',d:'#5c2018'});},
  latin:'Periplaneta americana',size:'35–50 mm',
  fact:'A cockroach can live for weeks without its head, because it breathes through holes in its sides. In the end it only dies of thirst.'});

// Silverfish: a comma of liquid metal with three streamers.
defBug('silverfish',{
  draw(p,f){const S=['#343c5c','#5c6c90','#8ca0bc','#c4d4e0','#ffffff'],L=['#4c4c64','#8888a0','#bcbcc8','#e4e4e4'],ed='#252c48';
    // tail streamers
    const w=f?2:0;for(const q of[[[52,17],[57,9],[53,2+w]],[[54,17],[60,11],[63,2+w]],[[55,19],[60,19],[63,25-w]]])p.limb(q,.7,.1,[S[2]]);
    // far legs, just the tips showing
    for(const[x,y]of[[15,33],[24,28],[32,25]])p.limb([[x+1,y+4],[x-1-f,y-1],[x-4-f,y-2]],.8,.3,L.map(c=>mixHex(c,'#343c5c',.4)));
    // body rings, tail first, each lapping over the one behind it
    const N=11,at=t=>[lerp(18,54,t)+Math.sin(t*3.1)*4,43.5-t*26+Math.sin(t*6.3)*4+(t<.4?f*.5:0)],rad=t=>t<.12?lerp(10.5,13,t/.12):lerp(13,2,Math.pow((t-.12)/.88,.72)),L2=[];
    for(let i=N;i>=0;i--){const t=i/N,[x,y]=at(t),[a,b]=at(t+.05);L2.push([x,y,Math.max(2.4,rad(t)*.55+1),rad(t),Math.atan2(b-y,a-x)]);}
    rings(p,L2,S,ed,0,{k:1.5});
    p.clip();for(let i=1;i<N;i++){const[x,y]=at(i/N),r=rad(i/N);p.line(x-r*.45,y-r*.45,x-r*.45+1,y-r*.45,'#ffffff');if(i<8)p.line(x+r*.15,y+r*.6,x+r*.15+1,y+r*.55,'#b0b8f8');}p.unclip();
    // feelers, head with two round eyes and whisker mouthparts
    p.curve(9,42,-2,32,5,17+w,S[1]);p.curve(7,46,-3,44,1,30+w,S[1]);
    orb(p,12,46+f*.5,7,8,S,{edge:ed,rot:.5,k:1.3});
    eye(p,10.5,43.5+f*.5,3,3.4,'#6878c8');p.set(5.5,45.5+f*.5,'#140f1e');p.set(5.5,44.5+f*.5,'#140f1e');for(const[x,y]of[[5,54],[8,57]])p.limb([[10,52],[x,y-f]],.8,.3,L);
    for(const[x,y]of[[18,53],[26,50],[34,45]])tube(p,[[x,y],[x+1+f,y+4],[x-3+f,y+8]],1.2,.5,L,ed);
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','..........sss...','........sdss....','......sdshs.....','....ssdshsd.....','...ssdshsd......','.sssdshsd.......','.wsshssd........','.sssssd.........','..sss...........'],['....t......t....','..t..t.....t..t.','.t....t....t.t..','.t.........tt...','..t..........ttt','..t.............','','','..........t.....','.........t......','........t.......','.......t........','.....tt.........'],['..t.........t...','..t..t......t.t.','..t...t....t.t..','..t........tt.t.','..t..........t..','..t.............','','...........t....','.........t......','.........t......','.......t........','......t.........','.....t..........'],{s:'#a8b8d0',h:'#ffffff',d:'#6878a0',w:'#1c2038',t:'#8898b0'});},
  latin:'Lepisma saccharina',size:'12–25 mm',
  fact:'Silverfish courtship is a dance in three acts that can last half an hour. Afterwards they go back to eating the glue out of your books.'});

// House fly: washing its hands before touching everything you own.
defBug('housefly',{
  draw(p,f){const G=['#23232f','#474a58','#767a86','#a8acb4','#e4e6e4'],B=['#3c3028','#6c5838','#a08850','#ccb87c','#f0e4b4'],E=['#4c0c18','#901c24','#cc3a30','#f07850','#ffd0a8'],L=['#17141e','#2c2836','#484454','#706c7c'],W={fill:'#bccfd8',light:'#f0f8fa',vein:'#7088a0',edge:'#5c7088'},ed='#14121c',q=f*2;
    wing(p,[33,23],[57,5+q],6,8,{fill:'#94a8b8',light:'#b8ccd4',vein:'#5c7490',edge:'#4c6078'},{veins:4,cross:[.6]});
    for(const a of[[[30,40],[23,46],[25,53],[21,57]],[[36,41],[47,42],[53,48],[58,54]]])leg(p,a,1.2,L);
    // abdomen: honey and grey checks
    const ab=form(p,[[34,34],[42,31],[51,35],[57,44],[57,51],[50,53],[40,48],[34,42]],B,{dither:.5,k:1.1});
    on(p,ab,()=>{for(const[a,b,c]of[[[43,29],[46,40],[37,49]],[[50,32],[53,42],[45,53]],[[56,38],[57,47],[52,54]]])p.curve(...a,...b,...c,G[0],2);p.curve(37,34,48,38,56,50,G[1],2);});
    fur(p,47,43,12,9,8,3,{rot:.6,a0:.05,a1:.5,wind:[.3,.5]});
    // thorax with its four stripes
    const th=orb(p,30,31,10.5,10.5,G,{edge:ed,dither:.4,k:1.1});
    on(p,th,()=>{for(const[a,b,c]of[[[24,20],[31,22],[41,30]],[[21,22],[29,26],[40,35]],[[19,26],[27,31],[37,39]]])p.curve(...a,...b,...c,G[0],2);});
    for(const[x,y,u,v]of[[25,21,-1,-4],[31,20,0,-4],[37,23,2,-3],[40,28,3,-3]])p.line(x,y,x+u,y+v,G[0]);
    const nw=wing(p,[36,28],[63,33+q],5,10,W,{veins:4,cross:[.45,.7],edge:'#30384c'});on(p,nw.m,()=>p.ell(38,29,3,2,'#d8c890'));
    // head: two huge brick-red eyes, silver face
    orb(p,16,29,7.5,8.5,G,{edge:ed});orb(p,20,26,4.5,7,E.map(c=>mixHex(c,'#2c0c18',.25)),{edge:ed,rot:.15});
    form(p,[[8,24],[12,22],[13,35],[9,37],[6,32]],['#8c8c94','#c4c4c4','#ececdc'],{edge:ed});
    const e=orb(p,15,27.5,5.5,7.5,E,{rot:.1,edge:ed,dither:.5});p.set(12,23,'#fff');p.set(13,23,'#fff');p.set(12,24,'#fff');p.set(13,22,'#fff');on(p,e,()=>{p.ell(16,30,2,2.6,E[1]);p.set(15,28,'#ffd0a8');});
    for(const x of[8,10])p.path([[x,27],[x-2,30],[x-1,33]],G[0]);p.path([[6,30],[3,28]],G[0]);
    // the famous sponge
    p.limb([[11,37],[10,41],[8,43]],1.7,1.3,L);p.ell(7,44,2.6,1.1,'#d08878');
    // washing hands
    tube(p,[[23,39],[18,47],[10,49-q],[3,46-q]],1.6,.6,L,ed);tube(p,[[25,41],[17,52],[9,47+q],[4,50+q]],1.7,.6,L,ed);p.set(18,46,L[3]);p.set(17,51,L[3]);
    leg(p,[[31,41],[29,49],[34,54],[30,58]],1.7,L,{edge:ed});leg(p,[[36,40],[46,48],[45,55],[50,58]],1.7,L,{edge:ed});
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','.....ggg........','.rr.gdgdg.......','rwrrdgdgdgy.....','rrrrgdgdgyyy....','rrrggggggydyy...','.rrgggggg.ydyy..','.k......g...yy..'],['.......www......','......wwwvw.....','......wvwww.....','.......wwwwww...','........wvwwww..','.........wwwvw..','','','','','..k..k..k..k....','.k..k...k...k...','..k.k..k.....k..'],['','','','.......wwww.....','........wwvwww..','.........wwwvww.','..........wwwwww','...........wwvw.','','','k...k...k..k....','.kk..k...k..k...','.....k..k....k..'],{r:'#cc3a34',w:'#d0e0e8',v:'#8098b0',g:'#8c909c',d:'#383a48',y:'#c0a868',k:'#24202c'});p.set(1,6,'#fff');},
  latin:'Musca domestica',size:'6–8 mm',
  fact:'A house fly tastes with its feet. It has to walk all over your lunch to find out whether it likes it.'});

// Bold jumping spider: hands up, headlights on.
defBug('jumper',{
  draw(p,f){const K=['#100e18','#201e2c','#343244','#504f66','#80829a'],W='#f4f0e8',C=['#0c4c4c','#10907c','#3cd8a0','#c8ffd8'],ed='#08070e',u=f*2;
    const lim=(q,w,e)=>{tube(p,q,w,w*.45,K,e);const n=q.length;for(let i=1;i<n;i++){const x=lerp(q[i-1][0],q[i][0],.55),y=lerp(q[i-1][1],q[i][1],.55);p.ell(x,y,1.1,.8,i%2?'#c8c4cc':K[4]);}};
    // far side
    lim([[12,38],[4,30-u],[4,20-u],[8,12-u]],3);lim([[36,38],[46,24],[54,30],[58,40]],1.9);lim([[38,42],[52,34],[59,44],[61,53]],2);lim([[20,46],[12,50],[8,54],[4,57]],1.9);
    p.at(0,f);
    // abdomen with its bright saddle spots
    const ab=orb(p,47,38,12,11.5,K,{k:1.5,dither:.5});on(p,ab,()=>{form(p,[[44,31],[50,30],[53,35],[48,38],[43,36]],[W],{});p.ell(43,43,2,1.4,W);p.ell(53,42,2.2,1.4,W);p.curve(37,32,42,27,49,27,W,2);});
    fur(p,47,38,12,11.5,18,2.6,{a0:.62,a1:1.25,wind:[.6,.1]});
    // head: a fuzzy box full of eyes
    const hd=form(p,[[4,34],[7,23],[16,18],[28,18],[37,24],[39,36],[34,46],[22,48],[10,46]],K,{edge:ed,k:2.1,dither:.5});
    fur(p,22,33,17,15,14,2.6,{a0:.55,a1:.95,wind:[.5,-.2]});
    on(p,hd,()=>{p.curve(6,41,14,44,30,41,'#c89058',2);p.curve(5,43,14,46,30,43,W);});
    // jade fangs
    for(const[x,y]of[[9,48],[17,49.5]]){const m=form(p,[[x-3,y-5],[x+3,y-5],[x+4,y+1],[x+1,y+6],[x-2,y+5],[x-4,y]],C,{edge:ed});}
    for(const[x,y]of[[7,54],[16,55.5]])p.limb([[x+1,y-1],[x+3,y+1]],.7,.2,[ed]);
    // six visible eyes: two headlights, two side lamps, two up top
    const big=(x,y,r,q)=>{p.ell(x,y,r+1.2,r+1.2,K[3]);p.ell(x,y,r,r*1.05,'#0c0a14');on(p,maskOf(p,x,y,r,r),()=>{p.ell(x+r*.4,y+r*.65,r*.75,r*.45,'#2c8c88');p.ell(x+r*.45,y+r*.8,r*.45,r*.3,'#70e0c0');});p.rect(x-q,y-q,q,q,'#fff');p.set(x+r*.45,y+r*.1,'#fff');};
    big(9.5,33.5,4,2);big(20,34.5,5.2,3);eye(p,28.5,30,2.7,2.7,'#2c8c88');eye(p,33,24,1.8,1.8,'#2c8c88');
    for(const[x,y]of[[5,27],[11,25],[17,26],[23,27]])p.line(x,y+1,x-1,y-3,'#e8b070');
    p.at(0,0);
    // near side
    lim([[34,42],[40,52],[36,56],[32,59]],2.4,ed);lim([[37,42],[49,48],[48,55],[45,59]],2.4,ed);lim([[38,40],[55,46],[56,54],[56,59]],2.4,ed);
    lim([[32,40],[38,28-u*.5],[37,15-u],[33,6-u]],3.4,ed);
    p.outline('auto',{k:.42});},
  mini(p,f){mini16(p,f,['','','','','','...kkkkk........','..kkkkkkkkkk....','..eekeekkkwkk...','..eekeekkwwkkk..','..ookkkkkkkkkk..','...gkgkkk.kkk...'],['','k......k........','k......k........','.k.....k........','.k.....k........','','','','..............k.','..............k.','','..k..k..k..k..k.','.k..k...k...k..k'],['k.....k.........','k.....k.........','.k.....k........','.k.....k........','.k.....k........','','','','..............k.','..............k.','','..k..k..k..k..k.','..k...k..k...k.k'],{k:'#302e40',e:'#0c0a14',w:'#f4f0e8',o:'#c89058',g:'#30c890'});p.set(2,7,'#fff');p.set(5,7,'#fff');},
  latin:'Phidippus audax',size:'8–19 mm',
  fact:'It has no big jumping muscles. It leaps by suddenly raising the blood pressure in its back legs, and always clips on a safety line first.'});

// Dampwood termite soldier: a soft cream body wearing somebody else's enormous head.
defBug('termite',{
  draw(p,f){const C=['#8c6448','#c09468','#dcb884','#f0d8a8','#fff4d4'],H=['#3c1014','#7c2c18','#b85420','#e88c38','#ffd080'],J=['#120810','#2c1018','#50201c','#8c4028'],L=['#94643c','#c89458','#ecc488','#fff0c4'],F=L.map(c=>mixHex(c,'#5c3428',.35)),ed='#3c1c18',a=f*1.5;
    for(const q of[[[27,40],[20,44],[20,51],[15,55]],[[33,42],[34,49],[38,53],[35,57]],[[38,42],[49,42],[53,49],[58,55]]])leg(p,q,1.6,F,{dip:f});
    // antennae like strings of beads
    const bead=q=>{p.path(q,H[1]);for(let i=0;i<q.length-1;i++)for(const t of[0,.33,.66])p.ell(lerp(q[i][0],q[i+1][0],t),lerp(q[i][1],q[i+1][1],t),.8,.8,L[2]);};
    bead([[16,20+f],[14,12],[17,6-f],[24,3+f]]);
    p.at(0,f);
    // abdomen: soft rings, a bit see-through
    const ab=form(p,[[34,38],[40,30],[50,28],[59,34],[61,43],[55,50],[44,51],[36,46]],C,{dither:.5,k:1});
    on(p,ab,()=>{for(const x of[42,47,52,57])p.curve(x-1,26,x+4,39,x-1,53,C[1]);p.ell(51,42,6,4,'#d8b088');p.ell(50,41,5,3,'#e4c094');for(const x of[47,52])p.curve(x-1,26,x+4,39,x-1,53,C[1]);});
    p.limb([[58,47],[61,50]],1,.4,L);
    rings(p,[[38,38,6,7.5],[33,36.5,6,8.5]],['#a06c40','#d0a064','#e8c488','#f8e0b0','#fff4d4'],ed,.15);
    // black, saw-toothed shears
    const jaw=(q,t)=>{tube(p,q,3.2,.6,J,'#120810');for(const[x,y]of t)p.limb([[x,y],[x+1.5,y+2.5]],1.1,.2,J);};
    jaw([[12,28],[6,24-a],[3,17-a],[5,10-a]],[]);for(const[x,y]of[[5,14-a],[5,19-a],[8,23-a]])p.limb([[x,y],[x+3,y+1]],1.1,.2,J);
    // head: a varnished amber crate
    const hd=form(p,[[8,29],[13,21],[23,18],[32,21],[35,31],[33,42],[24,46],[14,43],[8,37]],H,{edge:ed,dither:.4,round:9,k:1.35});
    on(p,hd,()=>{p.curve(20,19,24,27,34,28,H[1]);p.curve(5,34,12,29,12,22,H[1],3);p.curve(15,22,20,20,24,20,H[4],1);});
    tube(p,[[14,37],[7,39+a],[3,34+a],[4,26+a]],3.3,.6,J,'#120810');for(const[x,y]of[[3,30+a],[5,35+a],[8,37+a]])p.limb([[x+1,y],[x+4,y-1.5]],1.1,.2,J);p.limb([[11,36],[6,37+a],[3,35+a]],.8,.3,['#c06838']);
    p.limb([[14,42],[11,46],[8,46]],1,.5,L);
    eye(p,17.5,31,2.5,2.9,'#c87848');
    bead([[17,27],[13,17-f],[8,12+f],[3,3+f]]);
    p.at(0,0);
    for(const q of[[[29,42],[21,47],[22,54],[17,58]],[[34,43],[33,50],[37,55],[33,59]],[[39,43],[49,46],[49,54],[54,58]]])leg(p,q,2,L,{dip:f,edge:ed});
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','.....hhh........','k...hhghhcc.....','k..khhhhhccccc..','.kkkwhhhhccdcdc.','k.kkhhhhhccdcdc.','kk..hhhhccccdcc.','.k...hhh..cccc..'],['','','.b..b...........','..b..b..........','..b...b.........','','','','','','','.....b...b..b...','....b....b...b..'],['','..b..b..........','..b..b..........','..b..b..........','...b..b.........','','','','','','','.....b...b..b...','.....b..b...b...'],{h:'#c46428',g:'#ffc070',k:'#2c1418',c:'#f8e4bc',d:'#c89c70',w:'#140810',b:'#a87040'});},
  latin:'Zootermopsis angusticollis',size:'15–20 mm',
  fact:'Termites are not related to ants. They are cockroaches that gave up partying and went into construction.'});

// Clothes moth: gold dust and guilt, a strand of your jumper still in its feet.
defBug('clothesmoth',{
  draw(p,f){const G=['#7c4c24','#b07c34','#dcb054','#f6dc8c','#fffce0'],H=['#8c3c18','#c8642c','#f09848','#ffd090'],W={fill:'#e4bc60',light:'#fff0b0',vein:'#b48438',edge:'#94642c'},B={fill:'#c49c5c',light:'#dcbc80',vein:'#98703c',edge:'#80582c'},ed='#54301c',u=f*12;
    // a wing with a silky fringe along its trailing edge
    const fw=(r,t,a,b,c,o)=>{const L=Math.hypot(t[0]-r[0],t[1]-r[1]),nx=(t[1]-r[1])/L,ny=-(t[0]-r[0])/L;for(let i=10;i<42;i++){const k=i/40,s=-b*Math.sin(Math.min(1,k*1.25)*Math.PI*.62)*(k>.8?1.3-(k-.8)*2.5:1);const x=lerp(r[0],t[0],k)+nx*s,y=lerp(r[1],t[1],k)+ny*s;const n=i%3?3.2:4.6;p.line(x+nx,y+ny,x-nx*n+(t[0]-r[0])/L*n*.7,y-ny*n+(t[1]-r[1])/L*n*.7,i%6<3?c.light:c.fill);}return wing(p,r,t,a,b,c,o);};
    // stolen wool
    p.curve(24,44,14,50,24,54,'#a81c34',2);p.curve(24,54,36,60,42,52,'#a81c34',2);p.curve(24,43,14,49,24,53,'#f05060');p.curve(24,53,36,59,42,51,'#f05060');
    fw([22,28],[15,7+u*1.2],5,6,B,{veins:2});
    fw([27,31],[56,42-u*.4],4,8,B,{veins:3});
    // abdomen
    const ab=form(p,[[24,32],[33,31],[45,39],[52,48],[48,50],[37,46],[26,40]],G,{edge:ed,dither:.5});on(p,ab,()=>{for(const[x,y]of[[34,38],[39,42],[44,45]])p.line(x+4,y-7,x-3,y+5,G[1]);});fur(p,50,48,3,3,5,3,{a0:-.1,a1:.35,wind:[.5,.4]});
    const w=fw([25,28],[53,8+u*1.6],7,8,W,{veins:4,edge:ed});on(p,w.m,()=>{p.ell(...w.at(.62,0),2,1.5,'#a8742c');p.ell(...w.at(.9,-1),1.6,1.3,'#a8742c');});
    // legs clutching the thread
    for(const q of[[[18,37],[15,42],[20,45]],[[22,39],[21,44],[25,45]],[[27,39],[31,44],[28,48]]])p.limb(q,1,.6,G);
    orb(p,22,32,7.5,7,G,{edge:ed,dither:.5});fur(p,22,32,7.5,7,14,2.5,{a0:.4,a1:1.1,wind:[.6,-.1]});
    // ginger mop of a head
    orb(p,13,29,6.5,6.5,H,{edge:ed});for(const[x,y,u2,v]of[[8,25,-4,-3],[10,23,-2,-5],[13,22,0,-5],[16,23,2,-4],[18,25,3,-2]]){p.limb([[x,y+2],[x+u2*.8,y+v*.7]],1.6,.3,H);}
    eye(p,11,30,3.1,3.5,'#a06030');p.limb([[8,34],[5,36],[3,34]],1,.6,H);
    p.curve(11,24,8,14,1,11+f*2,H[0]);p.curve(14,23,14,12,7,6+f*2,H[0]);
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','','','..hh............','.hhhg...........','.whhggg.........','.hhhggggg.......','..h.gggggg......','.......ggg......'],['a...a.www.......','.a.a.wwwww......','.a.a.wwdww......','..a..wwww.......','.....www.vvv....','.....ww.vvvvv...','.......vvvv.....','','','','','..rr............','....r.r.........','.....r..........'],['','','.a..a...........','.a..a...........','..a.a...........','','.....wwwwww.....','......wwdwwww...','.......wwwwwww..','........wwwww...','','...r............','....r..r........','.....rr.........'],{h:'#e88438',g:'#e8c468',w:'#f0d078',v:'#c89c54',d:'#a8742c',k:'#1a1010',a:'#8c4c20',r:'#e04058'},{over:1});p.set(1,8+(0),'#1c1014');},
  latin:'Tineola bisselliella',size:'9–16 mm wingspan',
  fact:'The moth never touched your jumper. Adults have no working mouth at all. It was the children.'});

// Bed bug: flat, rusty, up past everyone's bedtime.
defBug('bedbug',{
  draw(p,f){const R=['#40101c','#7c2020','#b4402c','#dc7444','#ffc088'],D=['#340a18','#5c1420','#8c2428','#b83c34'],L=['#5c2418','#94482c','#c87848','#f0b880'],F=L.map(c=>mixHex(c,'#34101c',.35)),ed='#28080f';
    for(const q of[[[20,33],[14,24],[8,25],[4,29]],[[28,28],[24,16],[17,14],[13,17]],[[40,27],[46,14],[54,13],[59,16]]])leg(p,q,1.4,F,{dip:f});
    p.at(0,f);
    const ab=form(p,[[24,40],[27,28],[37,22],[49,23],[59,31],[61,41],[55,50],[43,54],[31,52]],R,{dither:.5,k:1.25});
    on(p,ab,()=>{p.ell(44,38,11,9,D[2]);p.ell(42,36,8,6,D[3]);for(const[x,b]of[[35,5],[41,6],[47,6],[53,5],[58,4]]){p.curve(x-3,19,x+b,38,x-3,57,R[0]);p.curve(x-4,19,x+b-1,38,x-4,57,R[3]);}});
    fur(p,43,38,18.5,15.5,22,1.8,{a0:.6,a1:1.2,wind:[.5,0]});
    // stubby wing pads
    const pd=form(p,[[22,28],[29,26],[35,31],[33,38],[36,44],[30,50],[22,49]],R,{edge:ed});on(p,pd,()=>{p.line(23,38,33,38,R[0]);p.line(27,29,30,29,R[4]);});
    // collar that wraps round the head
    const pr=form(p,[[13,27],[20,24],[26,29],[27,39],[25,48],[19,53],[12,50],[16,44],[17,38],[16,32]],R,{edge:ed,k:1.1});on(p,pr,()=>{p.curve(16,27,20,26,23,30,R[4]);});
    const hd=form(p,[[5,38],[9,32],[16,32],[19,39],[16,46],[9,46]],R,{edge:ed,k:1.1});
    p.limb([[7,45],[6,50]],1.3,.5,D);
    eye(p,14.5,33.5,3,3.2,'#e05848');eye(p,8,43.5,2.6,2.6,'#e05848');p.line(10,38,13,38,R[1]);
    p.limb([[8,34],[6,26-f],[1,22+f],[1,18+f]],.8,.4,L);p.limb([[5,39],[2,35],[0,37+f]],.8,.4,L);
    p.at(0,0);
    leg(p,[[19,46],[13,51],[14,56],[9,59]],1.8,L,{dip:f,edge:ed});leg(p,[[28,49],[25,55],[30,58],[26,61]],1.8,L,{dip:f,edge:ed});leg(p,[[40,50],[50,54],[48,58],[53,61]],1.8,L,{dip:f,edge:ed});
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','.......rrrr.....','.....rrhrhrrr...','...rrrrdrdrdrr..','.rrhrrrdrdrdrr..','wrrrrrrdrdrdrr..','rrrrrrrdrdrdrr..','...rrrrrdrdrr...','......rrrrr.....'],['','','','....l...l.......','.l...l...l..l...','..l.............','','','','','','','....l..l...l....','...l..l.....l...'],['','','','...l...l........','l....l...l.l....','.ll.............','','','','','','','.....l.l..l.....','....l...l..l....'],{r:'#bc4830',h:'#ffb888',d:'#6c1c20',w:'#1a0810',l:'#8c4028'});},
  latin:'Cimex lectularius',size:'4–7 mm',
  fact:'It finds you in the dark by your warmth and the breath you let out. If it is cool enough, it can wait more than a year for you to come back.'});

// Drain fly: a tiny flying heart made of dust.
defBug('drainfly',{
  draw(p,f){const G=['#343048','#544e6c','#7c7896','#a8a6ba','#dcdce0'],B=['#4c4658','#7a7084','#aca2ac','#dcd4d4','#fffaf0'],ed='#1e1c30',u=f*2.5;
    // two furry leaves that meet over the back: a heart lying on its side
    const heart=(side,edge)=>{const Y=y=>33+(y-33)*side,q=[[15,30],[19,17],[28,8],[40,4+u*.4],[52,6+u],[62,13+u*1.6],[56,22+u],[46,28],[34,33]].map(a=>[15+(a[0]-15)*.95,Y(33-(33-a[1])*.93)]);
      // soft fringe with a white dot at every vein end
      const e=spline(q,12);e.forEach((a,i)=>{if(a[0]<25)return;const dx=a[0]-38,dy=a[1]-Y(18),d=Math.hypot(dx,dy),n=i%4<2?1.4:2.6;p.line(a[0]-dx/d*2,a[1]-dy/d*2,a[0]+dx/d*n,a[1]+dy/d*n,G[2]);});
      const m=form(p,q,G,{edge,dither:.6,k:1.3});
      on(p,m,()=>{for(const[r,c,w]of[[19,G[1],2.4],[31,G[0],3],[36,G[4],1.6]])for(let a=0;a<1.5;a+=.05)p.ell(17+Math.cos(a)*r*1.05,Y(33-Math.sin(a)*r*.86),w/2,w/2,c);
        for(const a of[.35,.62,.9,1.2])p.line(20+Math.cos(a)*8,Y(33-Math.sin(a)*7),17+Math.cos(a)*42,Y(33-Math.sin(a)*35),G[1]);});
      e.forEach((a,i)=>{if(a[0]<30||i%10)return;p.rect(a[0]-1,a[1]-1,2,2,'#ffffff');});};
    for(const q of[[[15,42],[8,46],[6,53]],[[20,45],[13,52],[13,59]],[[13,24],[7,20],[2,22]]])p.limb(q,1.1,.6,B);
    heart(1,null);heart(-1,ed);
    // woolly body down the middle
    const bd=form(p,[[13,32],[17,25],[26,26],[35,30],[40,34],[34,38],[25,41],[16,41]],B,{edge:ed,dither:.5,k:1.4});on(p,bd,()=>{for(const x of[25,30,35])p.curve(x,24,x+3,33,x-1,42,B[1]);});
    orb(p,12,34,6.5,7,B,{edge:ed,k:1});
    eye(p,10,33,3.3,3.9,'#6c98d8');p.limb([[7,39],[5,43]],1,.5,B);
    // feathery antennae: beads with whorls of hair
    for(const q of[[[12,27],[9,18],[11,10],[17,5+f]],[[7,29],[2,22],[1,14],[4,8+f]]])for(let i=1;i<q.length;i++)for(const t of[.2,.7]){const x=lerp(q[i-1][0],q[i][0],t),y=lerp(q[i-1][1],q[i][1],t);p.line(x-2,y-1,x+2,y-1,B[3]);p.ell(x,y,1,1,B[2]);}
    p.outline();},
  mini(p,f){mini16(p,f,['','','','','','','...bb...........','.bbbbb..........','.wbbbbbb........','.bbbbbbb........','..bb............'],['','.......ggg......','.....gghggg.....','.a..gghglghg....','.a.ggghlghgg....','a..gghglgg......','a..gghgg........','....ggg.........','................','....ggg.........','...ggghgg.......','....gghglgg.....','..k.ggghlghg....','.k...gghglgg....','.......gggg.....'],['','','................','.a....gggg......','.a..gghglghg....','a..ggghlghgg....','a..gghgg........','....ggg.........','................','....ggg.........','...ggghgg.......','....gghglghg....','..k..gghlghg....','..k...ggggg.....'],{g:'#8c8494',h:'#605a6c',l:'#f0e8e0',b:'#c8bcc0',w:'#181420',a:'#6c6478',k:'#484054'});},
  latin:'Clogmia albipunctata',size:'3–5 mm',
  fact:'Its fur coat sheds water so well that it is almost impossible to wash down the plughole. It just floats there, dry and looking at you.'});

// Japanese rhinoceros beetle: lacquered chestnut, and a horn like a small tree.
defBug('rhino',{
  draw(p,f){const R=['#1e0a14','#4a161c','#86301f','#c45c2e','#ffb468'],K=['#170a12','#34141a','#5c2420','#96462c','#e09858'],ed='#12060c';
    for(const q of[[[24,40],[14,40],[10,48],[4,54]],[[36,36],[46,24],[54,28],[58,36]],[[42,42],[56,40],[59,49],[62,56]]])leg(p,q,1.9,K.map(c=>mixHex(c,'#12060c',.35)),{dip:f,shin:1.3});
    p.at(0,f);
    const el=form(p,[[27,24],[37,16],[49,19],[58,29],[61,41],[57,50],[45,50],[32,43]],R,{dither:.4,k:1.7});
    on(p,el,()=>{p.curve(32,20,52,29,60,48,R[0]);p.curve(33,19,53,28,61,46,R[3]);p.curve(30,40,42,47,56,46,R[1]);p.curve(39,19,48,21,54,30,'#ffe0b0');});
    // collar with its own small forked horn
    tube(p,[[27,20],[24,12],[27,7]],2.6,1.2,R,ed);p.limb([[26,8],[23,3]],1,.1,R);p.limb([[27,8],[31,4]],1,.1,R);
    const pr=form(p,[[14,30],[18,20],[27,16],[36,20],[38,32],[34,43],[23,44],[15,39]],R,{edge:ed,k:1.6,dither:.4});on(p,pr,()=>p.curve(20,22,24,18,29,18,'#ffe0b0'));
    // the horn: one trunk, two branches, four points
    const hn=[[14,38],[8,31],[6,22],[9,13]];tube(p,hn,3.2,2,R,ed);
    for(const q of[[[9,14],[5,9],[2,8]],[[5,9],[6,4]],[[9,14],[14,9],[18,9]],[[14,9],[13,4]]])p.limb(q,1.4,.2,R);
    p.line(7,30,5,23,'#ffd8a0');
    orb(p,16,40,6.5,6,R,{edge:ed,k:1.5});
    p.limb([[11,44],[7,46],[6,49]],1.4,.5,['#a85020','#e88c3c']);p.limb([[14,45],[12,49]],1.2,.6,['#a85020','#e88c3c']);
    eye(p,17.5,39,2.7,2.9,'#d08038');
    p.at(0,0);
    for(const[h,k,a,t]of[[[24,43],[15,49],[17,55],[11,59]],[[33,44],[31,52],[38,56],[34,59]],[[43,46],[54,49],[50,56],[56,59]]]){leg(p,[h,k,a,t],2.5,K,{dip:f,edge:ed,shin:1.7,spines:[.4,.8],sx:-3});p.line(t[0],t[1],t[0]-2,t[1]-2,K[1]);}
    p.outline('auto',{k:.4});},
  mini(p,f){mini16(p,f,['','','.r.r..r.........','..rr.rr..rrr....','...rrr.rrrhrr...','....r..rrrrhrr..','....rrrrrdrrrr..','....rrhrrrdrrrr.','...rrwrrrrddrrr.','...rrrrrrrrdrr..','....rrrr.rrrrr..'],['','','','','','','','','','','','....k..k....k...','...k...k...k....'],['','','','','','','','','','','','....k..k...k....','...k..k.....k...'],{r:'#9c3c24',h:'#ffb878',d:'#4a161c',w:'#1a0a10',k:'#3c1418'});p.set(4,8,'#fff');},
  latin:'Trypoxylus dichotomus',size:'40–80 mm',
  fact:'Males settle arguments over tree sap by flipping each other off the branch. In Japan they are such popular pets that vending machines have sold them.'});

// House centipede: thirty legs, zero patience.
defBug('centipede',{
  draw(p,f){const B=['#5c4434','#94744c','#ccac70','#f0d8a0','#fffbe0'],P='#584064',ed='#30202c',N=15;
    const at=t=>[lerp(17,53,t),39-t*13+Math.sin(t*5.2)*2.5+f*.6],r=t=>lerp(6.4,3.4,t);
    for(let i=11;i>=0;i--){const[x,y]=at(i/11);orb(p,x,y,3.6,r(i/11),B,{edge:'#8c6844',rot:-.3,k:1.1});}
    p.clip();for(const[o,c]of[[-.55,P],[.05,P],[.65,P]])for(let i=0;i<40;i++){const[x,y]=at(i/39),k=r(i/39);p.set(x+o*k*.3,y+o*k,c);if(o>0&&o<.5)p.set(x,y+1,c);}for(let i=1;i<11;i++){const[x,y]=at(i/11);p.set(x-1,y-r(i/11)*.75,B[4]);p.set(x+1,y-r(i/11)*.3,B[4]);p.set(x+2,y+r(i/11)*.35,B[4]);}p.unclip();
    const hd=orb(p,13,40+f,6,5.8,B,{edge:ed,k:1.1});on(p,hd,()=>{p.line(13,35+f,17,37+f,P);p.line(14,45+f,18,42+f,P);});
    p.limb([[9,44+f],[6,47+f],[8,50+f]],1.3,.4,B);p.limb([[12,45+f],[11,49+f],[13,51+f]],1.3,.4,B);
    eye(p,10.5,38.5+f,3,3.3,'#7c9848');p.set(6,40+f,'#140f1e');p.set(6,39+f,'#140f1e');
    p.outline();
    // legs and feelers go in after the outline, thin and banded, or they would turn into a hedge
    p.behind=true;const DK='#4a2838',TN='#b47c40';
    for(let i=N-1;i>=0;i--){const t=i/(N-1),[x,y]=at(t),w=Math.sin(i*.85+f*2.6)*1.8,last=i===N-1;
      // far side: up and out
      const fx=lerp(12,58,t)+w,fy=Math.max(4,y-19-t*3);p.path([[x,y-r(t)+1],[lerp(x,fx,.45),y-r(t)-6],[fx,fy]],mixHex(DK,'#8c6858',.3));p.line(lerp(x,fx,.45),y-r(t)-6,lerp(x,fx,.6),lerp(y-r(t)-6,fy,.3),'#c89860');
      // near side: thigh out, then a long whip down to the ground
      const nx=lerp(4,59,t)-w,ny=lerp(58,53,t*t)-(i%2),kx=lerp(x,nx,.55),ky=y+r(t)+5+t*2;p.path([[x,y+r(t)-1],[kx,ky]],TN,2);p.path([[kx,ky],[nx,ny]],DK);p.line(lerp(kx,nx,.35),lerp(ky,ny,.35),lerp(kx,nx,.55),lerp(ky,ny,.55),TN);}
    // last pair: fake antennae. Real antennae: also very long
    p.curve(53,27,61,22,62,3+f*2,DK);p.curve(54,29,63,33,62,48-f*2,DK);
    p.curve(12,35+f,8,10,24,3+f*2,DK);p.curve(8,37+f,-2,20,6,6+f*2,DK);
    p.behind=false;},
  mini(p,f){mini16(p,f,['','','','','','...........bbb..','.......bbbbpp...','...bbbbppppbbb..','.wbbppbbbbb.....','.bbbbbb.........','..b.............'],[],[],{b:'#f0d8a0',p:'#6c4c70',w:'#1a1018'});p.behind=true;for(let i=0;i<7;i++){const x=3+i*1.8,y=9-i*.5,s=(i+f)%2?1:-1;p.line(x,y,x-1+i*.3+s,y-5,'#4c3040');p.line(x,y,x-1+i*.3-s,y+5,'#4c3040');}p.behind=false;},
  latin:'Scutigera coleoptrata',size:'25–35 mm, legs not included',
  fact:'Its last pair of legs looks exactly like its antennae, so attackers cannot tell which end is the front. It eats bed bugs, silverfish and cockroaches, free of charge.'});

// ── THE ANT NATION ───────────────────────────────────────────

// Leafcutter ant: a sail of green, a thorny back, and a tiny bodyguard riding on top.
defBug('leafcutter',{
  draw(p,f){const R=['#4c1418','#8c2c1c','#c45028','#ec8444','#ffcc90'],F=R.map(c=>mixHex(c,'#380c18',.4)),V=['#0c4838','#187048','#30a040','#70cc3c','#c8f468'],ed='#2c0a12',s=f*1.5;
    for(const q of[[[25,42],[18,33],[10,44],[5,57]],[[29,42],[34,32],[36,46],[33,57]],[[33,42],[46,31],[55,44],[60,57]]])leg(p,q,1.3,F,{dip:f,shin:.7});
    // the leaf, cut in a neat arc
    const lf=form(p,[[10,36+f],[6+s,24],[9+s,10],[20+s,2],[35+s,3],[49+s,9],[52+s,16],[44+s,18],[38+s,24],[28+s,25],[20,31+f]],V,{dither:.5,round:9,k:1});
    on(p,lf,()=>{p.curve(11,35,20+s,14,46+s,9,V[0]);p.curve(11,34,20+s,13,46+s,8,V[4]);for(const[a,b,c,d]of[[16,23,10,13],[21,17,18,5],[29,12,30,3],[19,20,31,24],[26,14,40,21],[35,11,48,15]])p.line(a+s,b,c+s,d,V[1]);});
    p.at(0,f);
    // gaster, waist beads, thorny chest
    const gs=form(p,[[40,40],[44,33],[52,32],[59,37],[60,45],[53,50],[45,48]],R,{dither:.5,k:1.4});on(p,gs,()=>{p.curve(48,31,51,41,47,50,R[1]);p.curve(54,32,57,41,53,51,R[1]);});
    rings(p,[[41,42,2.8,3],[37,42,2.8,3.4]],R,ed,0);
    form(p,[[20,42],[23,36],[29,35],[35,39],[35,45],[27,47],[21,47]],R,{edge:ed,dither:.4});
    for(const[x,y,u,v]of[[24,37,-1,-5],[29,36,1,-5],[34,39,3,-4]])tube(p,[[x,y],[x+u,y+v]],1.2,.2,R,ed);
    // heart-shaped head
    const hd=form(p,[[4,46],[5,38],[10,33],[14,35],[19,32],[24,37],[23,45],[17,51],[9,52]],R,{edge:ed,dither:.4,k:1.35});on(p,hd,()=>p.curve(14,34,14,39,13,42,R[1]));
    tube(p,[[8,47],[4,48],[2,44],[5,41]],2,.8,F,ed);tube(p,[[13,49],[8,54],[4,52]],2,.6,F,ed);
    eye(p,15.5,41.5,2.8,3,'#b86050');
    p.path([[7,35],[3,28],[1,31+f]],R[1]);p.path([[20,34],[25,29],[21,24+f]],R[1]);
    p.at(0,0);
    for(const q of[[[24,46],[17,48],[16,54],[12,59]],[[28,46],[30,40],[34,52],[32,59]],[[33,45],[44,40],[48,51],[53,59]]])leg(p,q,1.7,R,{dip:f,edge:ed,shin:.9});
    // the bodyguard
    p.outline();const g=new Px(64,64);g.sprite(33+s,3+f,['o.......','.oo..oo.','owoooooo','.oo.o.oo','..o.o.o.'],{o:'#e07038',w:'#1c0a10'});g.outline();p.stamp(g,0,0);},
  mini(p,f){mini16(p,f,['...gggg.........','..gghggggg......','..ghggggggg.....','..gggghggg......','...gggg.........','...gg...........','.rrgr....rrr....','.rrrrr..rrrrr...','rrwrrrrrrhrrr...','.rrrr.rr.rrr....'],['','','','','','','','','','','....r..r..r.....','...r...r...r....','...r...r...r....'],['','','','','','','','','','','....r..r..r.....','....r.r...r.....','...r..r....r....'],{g:'#3cb048',h:'#c0f078',r:'#c04c28',w:'#1c0a10'});},
  latin:'Atta cephalotes',size:'2–14 mm',
  fact:'It does not eat the leaves. It feeds them to a fungus and eats that. Ants have been farming for some 50 million years; people started about 12,000 years ago.'});

// Army ant soldier: an ivory head built around a pair of ice tongs.
defBug('armyant',{
  draw(p,f){const I=['#7c4420','#c07c34','#ecb85c','#fce4a0','#fffce8'],D=['#1c0c14','#3e181c','#6c2c24','#a45038','#e09870'],F=D.map(c=>mixHex(c,'#14080e',.35)),J=['#30100c','#74300f','#b8641c','#f0a840','#fff0b0'],ed='#1c0a10',o=f*2;
    for(const q of[[[34,36],[24,42],[22,51],[16,56]],[[37,38],[44,28],[50,42],[50,55]],[[40,40],[54,32],[59,46],[62,56]]])leg(p,q,1.4,F,{dip:f,shin:.8});
    p.at(0,f);
    const gs=form(p,[[45,42],[50,35],[57,37],[61,44],[59,53],[52,55],[46,50]],D,{dither:.5,k:1.4});on(p,gs,()=>{p.curve(46,40,54,43,62,41,D[0]);p.curve(44,47,53,49,62,47,D[0]);});
    rings(p,[[46,44,2.6,3],[43,41,2.8,3.2]],D,ed,.5);
    form(p,[[28,29],[32,25],[38,30],[43,36],[42,42],[36,42],[30,37]],D,{edge:ed,dither:.4});p.line(35,28,33,37,D[1]);
    // far tong
    const tong=(q,w)=>{tube(p,q,w,.5,J,ed);const e=q[q.length-1],g=q[q.length-2];p.line(e[0],e[1],e[0]+(e[0]-g[0])*.1,e[1]+1,J[4]);};
    tong([[17,18],[11,8-o],[5,4-o*.5],[1,10-o*.5],[4,16-o*.5]],2.6);
    // head: pale, polished, far too big
    const hd=form(p,[[11,26],[14,16],[22,11],[32,14],[36,24],[33,33],[24,37],[15,34]],I,{edge:ed,dither:.4,k:1.25});on(p,hd,()=>{p.curve(27,12,28,19,36,24,I[1]);p.ell(18,17,2.4,1.2,'#ffffff');p.curve(12,29,17,28,20,33,I[1]);});
    tong([[16,32],[9,37+o],[3,34+o*.5],[2,27+o*.5],[6,23+o*.5]],3);
    p.limb([[13,30],[11,33],[8,33]],1.2,.4,J);
    eye(p,22,23,2.2,2.4,'#b06030');
    p.path([[16,25],[14,20],[7,20+f],[3,22+f]],D[2]);p.path([[24,16],[25,6],[18,3+f*2]],D[2]);
    p.at(0,0);
    // near side, front leg reaching
    leg(p,[[33,38],[25,46],[16,45-o],[10,50-o]],1.8,D,{edge:ed,shin:1});leg(p,[[37,40],[36,50],[31,54],[28,59]],1.8,D,{dip:f,edge:ed,shin:1});leg(p,[[41,41],[49,46],[46,54],[50,59]],1.8,D,{dip:f,edge:ed,shin:1});
    p.outline();},
  mini(p,f){mini16(p,f,['','.jj.............','j...j...........','j..iiii.........','.jiihiii........','..iiwiii........','.jiiiiirr.......','j..iii.rrr......','j.......rr.rrr..','.jj......rrrrrr.','...........rrrr.','............rr..'],['','','','','','','','','.......d..d.....','......d..d.d....','.....d...d..d...','.....d..d....d..','....d...d....d..'],['','','','','','','','','.......d..d.....','......d..d.d....','......d..d..d...','.....d...d..d...','.....d..d....d..'],{j:'#d88830',i:'#f8d888',h:'#fffce8',w:'#1a0a10',r:'#7c3428',d:'#3e181c'});},
  latin:'Eciton burchellii',size:'3–12 mm',
  fact:'Army ants never build a house. Every night hundreds of thousands of them hold on to each other and become one, queen and babies in the middle.'});

// Bullet ant: black iron and rust, tail tucked under, sting to the front.
defBug('bullet',{
  draw(p,f){const B=['#12070c','#2a1016','#4c1c1c','#7c3a2a','#c07c54'],F=B.map(c=>mixHex(c,'#0c0610',.4)),ed='#0c0408',h='#d8964c';
    for(const q of[[[24,28],[12,38],[10,50],[4,57]],[[29,28],[29,12],[41,17],[47,28]],[[33,28],[48,14],[58,32],[62,50]]])leg(p,q,1.8,F,{dip:f,shin:1.1});
    p.at(0,f);
    // gaster curling down and forward to the sting
    tube(p,[[29,51],[23,52],[16,49-f*2]],1.4,.2,['#7c2c18','#e07838','#ffd090'],null);
    const gs=form(p,[[42,24],[50,24],[57,31],[58,41],[52,50],[42,55],[31,55],[29,50],[36,46],[41,39],[40,30]],B,{dither:.5,round:9,k:1.5});
    on(p,gs,()=>{for(const q of[[[40,33],[48,34],[60,29]],[[42,39],[50,42],[60,43]],[[39,44],[45,49],[52,54]],[[33,48],[36,52],[37,58]]])p.curve(...q[0],...q[1],...q[2],B[0]);for(const[x,y]of[[47,29],[53,37],[49,46],[40,50]])p.line(x,y,x+2,y+1,h);});
    fur(p,47,37,11,14,12,2.2,{a0:.72,a1:1.2,wind:[.4,.4]});
    orb(p,39,25,4,5.5,B,{edge:ed,rot:.2});
    const th=form(p,[[18,27],[22,19],[30,17],[37,22],[37,30],[29,34],[21,33]],B,{edge:ed,dither:.4,k:1.35});on(p,th,()=>{p.curve(28,17,27,24,30,33,B[1]);for(const[x,y]of[[24,21],[32,20],[26,26]])p.line(x,y,x+1,y-1,h);});
    fur(p,28,25,10,8.5,9,2.2,{a0:.58,a1:.95,wind:[.3,-.2]});
    // broad blunt head, heavy jaws
    const hd=form(p,[[4,33],[6,24],[12,18],[20,19],[24,27],[22,37],[14,42],[7,40]],B,{edge:ed,dither:.4,k:1.35});on(p,hd,()=>{p.curve(8,27,12,31,10,39,B[1]);p.curve(18,21,21,25,21,30,B[4]);});
    tube(p,[[14,40],[8,45],[2,42-f]],2.6,.6,B,ed);tube(p,[[8,39],[3,40],[0,36-f]],2.2,.5,B,ed);for(const[x,y]of[[4,42],[7,43]])p.set(x,y-f,h);
    eye(p,14.5,28,3.1,3.2,'#d05030');p.line(11,23,17,24,B[0]);
    p.limb([[8,22],[8,12],[2,7+f*2]],.9,.5,B);p.limb([[13,19],[16,8],[10,3+f*2]],.9,.5,B);
    p.at(0,0);
    for(const q of[[[23,32],[19,44],[21,53],[15,59]],[[29,33],[37,37],[35,50],[30,59]],[[35,30],[51,28],[52,46],[55,59]]])leg(p,q,2.4,B,{dip:f,edge:ed,shin:1.4});
    p.outline('auto',{k:.42});},
  mini(p,f){mini16(p,f,['','.k..k...........','..k..k..........','..bbb.bb........','.bbbbbbbbbbb....','bbwbbbbbbbbbb...','bbbbb.bbb.bbhb..','.bbb......bbbb..','.b.......bbhbb..','........bbbbb...','.....obbbbb.....'],['','','','','','','','.....b..b...b...','....b...b....b..','....b....b...b..','....b....b....b.','...b....b.....b.','...b....b.....b.'],['','','','','','','','.....b..b...b...','....b....b...b..','...b.....b....b.','...b.....b....b.','...b....b.....b.','..b.....b....b..'],{b:'#5a221e',h:'#d8885c',k:'#321218',w:'#ff7040',o:'#ffa850'});},
  latin:'Paraponera clavata',size:'18–30 mm',
  fact:'The scientist who ranks insect stings gave it top marks: "like walking over flaming charcoal with a three-inch nail embedded in your heel".'});

// Weaver ant: standing up to work, using a baby as a glue gun.
defBug('weaver',{
  draw(p,f){const O=['#7c2c10','#c05c18','#f09030','#ffc45c','#fff0b8'],F=O.map(c=>mixHex(c,'#5c2018',.4)),V=['#1c5838','#3c9448','#80cc50','#c8f080','#fbffd8'],W=['#a89080','#dccab4','#fdf4e0','#ffffff'],ed='#4c1810',s=f?1.5:0;
    for(const q of[[[30,34],[44,26],[50,40],[57,51]],[[34,40],[47,38],[54,48],[60,57]],[[24,26],[17,22],[13,28],[10,31]]])leg(p,q,1.2,F,{dip:f,shin:.7});
    p.at(0,f);
    // green gaster hanging behind
    const gs=form(p,[[40,45],[45,39],[53,40],[59,46],[59,53],[52,57],[44,54]],V,{dither:.5,k:1.1});on(p,gs,()=>{p.curve(48,38,52,47,46,57,V[1]);p.curve(54,39,58,48,53,58,V[1]);});
    rings(p,[[39,44,3.4,2.6,.8]],O,ed);
    form(p,[[22,26],[26,22],[31,26],[34,32],[39,38],[38,43],[33,42],[28,37],[23,32]],O,{edge:ed,dither:.4});p.line(33,30,27,35,O[1]);
    // head up, proud of its work
    const hd=form(p,[[6,21],[8,12],[16,6],[25,8],[29,16],[26,25],[18,29],[10,28]],O,{edge:ed,dither:.4,k:1.2});on(p,hd,()=>p.ell(13,11,2,1.2,'#ffffff'));
    tube(p,[[16,27],[10,31],[5,29]],1.9,.6,F,ed);tube(p,[[9,25],[4,27],[2,24]],1.8,.5,F,ed);
    eye(p,16,17,3,3.4,'#58a060');
    p.limb([[10,10],[7,3],[1,5+f*2]],.7,.4,O);p.limb([[19,7],[23,1],[31,3+f*2]],.7,.4,O);
    p.at(0,0);
    // the larva and its silk
    const y=36-s;p.path([[4,y+8],[2,y+13],[8,y+16],[3,y+20],[12,y+22]],'#ffffff');
    for(let i=6;i>=0;i--)orb(p,5+i*2.6,y+6-Math.sin(i*.55)*4.5,3,3.6-Math.abs(i-3)*.22,W,{edge:'#a08070',k:.9});
    p.set(3,y+5,'#2c1c1c');p.set(3,y+4,'#2c1c1c');p.line(4,y+8,5,y+8,'#e08080');
    // hands round the baby, feet planted
    leg(p,[[26,31],[24,42],[16,42-s],[13,36-s]],1.6,O,{edge:ed,shin:1});
    leg(p,[[31,38],[24,46],[27,53],[21,59]],1.6,O,{dip:f,edge:ed,shin:.9});leg(p,[[36,42],[37,50],[44,54],[39,59]],1.7,O,{dip:f,edge:ed,shin:.9});
    p.outline();},
  mini(p,f){mini16(p,f,['.o..............','..o.oo..........','..oooo..........','.oohooo.........','.owoooo.........','..ooooo.........','o.ooooo.........','.ll..ooo........','lllll.ooo.......','.llllo.ooovv....','.......oovvvv...','........vvhvv...','.........vvv....'],['','','','','','','','','','','.....o...o......','.....o....o.....','....o.....o.....','....o......o....'],['','','','','','','','','','','.....o...o......','....o.....o.....','....o......o....','...o.......o....'],{o:'#f09030',h:'#fff0b8',w:'#200c10',l:'#fdf4e0',v:'#58b04c'});},
  latin:'Oecophylla smaragdina',size:'5–10 mm',
  fact:'Weaver ants glue leaves together into a house. The glue is silk, and it comes out of a baby that somebody holds and gently squeezes.'});

// Ant queen: eleven million daughters, one posture.
defBug('antqueen',{
  draw(p,f){const Q=['#280a1e','#54162c','#8c2834','#c85038','#f8a870'],F=Q.map(c=>mixHex(c,'#200818',.35)),M='#f8dc9c',ed='#1c0612';
    for(const q of[[[18,36],[9,40],[8,50],[3,56]],[[24,38],[24,48],[29,53],[26,57]],[[29,37],[40,46],[44,53],[48,57]]])leg(p,q,1.8,F,{dip:f});
    // court treasure: a few eggs
    for(const[x,y]of[[61,53],[60,58],[54,58]])orb(p,x,y,3.4,2.3,['#b89c84','#e4d0b4','#fff4dc','#ffffff'],{rot:-.5,edge:'#6c4c44',k:.8});
    p.at(0,f);
    // the great gaster: dark plates sliding apart over cream skin
    const gs=form(p,[[33,30],[37,18],[46,12],[56,16],[62,27],[62,40],[55,50],[44,51],[36,43]],Q,{dither:.5,k:1.35});
    on(p,gs,()=>{for(const[x,b]of[[41,5],[48,6],[55,7]]){p.curve(x-3,9,x+b+3,31,x-4,55,M,3);p.curve(x-4,9,x+b+2,31,x-5,55,Q[0]);p.curve(x-1,9,x+b+5,31,x-2,55,'#c08850');}p.curve(36,24,38,19,40,17,'#ffe8c0');});
    p.limb([[58,46],[62,49]],1.8,.6,Q);
    rings(p,[[34,34,3.2,4.4]],Q,ed);
    // deep chest, humped where the flight muscles were; torn wing stubs
    for(const q of[[[25,21],[30,13],[34,14]],[[27,24],[33,18],[37,20]]])form(p,[q[0],q[1],[q[2][0]+f,q[2][1]],[q[0][0]+4,q[0][1]+4]],['#8898a0','#c0d0d0','#f0f8f0'],{edge:ed,sharp:true});
    const th=form(p,[[15,30],[16,21],[23,16],[31,21],[34,31],[30,40],[21,41]],Q,{edge:ed,dither:.4,k:1.35});on(p,th,()=>{p.curve(17,31,24,29,33,34,Q[1]);p.curve(27,17,24,23,27,29,Q[1]);p.curve(19,22,21,19,24,18,'#ffe8c0');});
    // calm, heavy-lidded head
    const hd=form(p,[[3,32],[4,23],[10,18],[17,20],[20,28],[18,37],[11,41],[5,39]],Q,{edge:ed,dither:.4,k:1.25});
    for(const[x,y]of[[11,20],[14,20],[12,22]])p.set(x,y,'#ffd880');
    tube(p,[[11,39],[6,44],[2,42]],1.9,.6,Q,ed);tube(p,[[6,38],[2,40],[1,37]],1.7,.5,Q,ed);
    eye(p,11.5,28.5,3,3.6,'#e0a048');p.line(8,25,14,25,Q[3]);p.line(8,24,14,24,Q[1]);
    p.limb([[6,22],[4,11],[9,4+f],[15,3+f*2]],1,.5,Q);p.limb([[12,19],[14,9],[21,5+f],[26,8+f*2]],1,.5,Q);
    p.at(0,0);
    for(const q of[[[19,39],[13,48],[17,54],[11,59]],[[25,40],[31,48],[33,54],[29,59]],[[30,39],[44,49],[42,55],[47,59]]])leg(p,q,2.1,Q,{dip:f,edge:ed,shin:1.2});
    p.outline();},
  mini(p,f){mini16(p,f,['...o.o..........','..o.o....qqq....','..o.o...qqhqq...','.qqq.qq.qqmqqm..','qqqqqhqqqqmqqm..','qwqqqqqqqqmqqm..','qqqqqqqqqqmqqm..','.qqq.qq.qqmqqm..','.q......qqmqq...','.........qqq....'],['','','','','','','','','....q.q..q......','...q..q..q......','...q..q...q.....','..q..q....q.....'],['','','','','','','','','....q.q..q......','...q..q...q.....','..q...q...q.....','..q..q.....q....'],{q:'#983228',h:'#ffc080',m:'#f8dc9c',w:'#1c0612',o:'#5c1a28'});},
  latin:'Atta sexdens',size:'20–25 mm',
  fact:'She flies for a single day, snaps off her own wings and never goes out again. One leafcutter queen can have more than a hundred million daughters.'});

// Aphid: a lime-green droplet on stilts, already a grandmother.
defBug('aphid',{
  draw(p,f){const G=['#2c7444','#58ac48','#98d44c','#ccf070','#f4ffc0'],L=['#3c7c3c','#78b848','#c0e470'],F=['#2c6440','#4c8c44','#84b858'],ed='#1c4c34';
    for(const q of[[[22,42],[13,38],[9,47],[4,57]],[[27,44],[25,50],[30,54],[26,58]],[[36,44],[48,40],[50,48],[49,57]]])leg(p,q,1,F,{dip:f,shin:.6});
    p.at(0,f);
    // cornicles
    for(const q of[[[46,24],[50,16],[54,9]],[[53,29],[59,23],[63,17]]]){p.limb(q,1.8,1.1,L);p.ell(q[2][0],q[2][1],1.4,.9,'#2c6440');}
    p.limb([[56,40],[62,43]],2,.8,L);
    // pear-shaped body
    const bd=form(p,[[15,36],[20,28],[30,23],[42,20],[53,24],[59,34],[56,44],[45,50],[30,49],[19,44]],G,{dither:.5,k:1.1});
    on(p,bd,()=>{for(const[x,b]of[[26,3],[33,4],[40,5],[47,6]])p.curve(x-2,18,x+b,35,x-4,52,G[1]);p.curve(28,43,42,47,54,40,'#78c85c',3);for(const[x,y]of[[36,25],[44,24]])p.rect(x,y,3,1,'#ffffff');});
    const hd=orb(p,14,38,7.5,8,G,{edge:ed,k:1.1});on(p,hd,()=>p.ell(17,44,2,1.2,'#f0a878'));
    // tucked straw
    p.limb([[10,44],[11,50],[17,53]],1.2,.4,L);
    eye(p,11,36.5,3.2,3.6,'#d84848','#5c0c20');p.set(6.5,37,'#5c0c20');p.set(6.5,38,'#5c0c20');
    // antennae longer than the bug
    p.curve(12,30,8,2,42,8+f*2,'#4c8c44');p.curve(9,31,-3,14,14,5+f*2,'#4c8c44');
    p.at(0,0);
    for(const q of[[[22,45],[16,46],[17,53],[12,59]],[[29,47],[34,52],[35,55],[32,59]],[[37,47],[44,48],[42,55],[46,59]]])leg(p,q,1.4,L,{dip:f,edge:ed,shin:.8});
    // honeydew
    if(f){p.ell(62,48,1.2,1.6,'#ffd050');p.set(62,47,'#fff');}else{p.ell(62,45,1,1.1,'#ffd050');p.set(62,45,'#fff');}
    p.outline();
    // newborn, trotting along underneath
    const b=new Px(64,64);b.ball(58,56,3.4,2.8,G);b.ell(54,57,1.8,1.8,G[2]);b.set(53,56,'#5c0c20');b.line(54,54,57,51,'#4c8c44');for(const x of[55,58,60])b.line(x,58,x-(f?1:0),61,L[0]);b.outline();p.stamp(b,0,0);},
  mini(p,f){mini16(p,f,['','.......a........','..aaa.a.a...c...','.a...a..a..c.c..','.a......ggg.c...','..a..ggghggg....','...ggghhgggggg..','..gggggggdgggg..','.gwgggggggdggg..','.ggggggggggggg..','..gg.gggggggg...','..k....gggg.....'],['','','','','','','','','','','','....k.k...k.....','...k..k...k.....','...k.k.....k....'],['','','','','','','','','','','','....k.k...k.....','....k..k..k.....','...k...k...k....'],{g:'#a4dc54',h:'#f4ffc0',d:'#5cb048',w:'#7c1428',a:'#3c7c3c',c:'#3c7c3c',k:'#2c6440'});},
  latin:'Acyrthosiphon pisum',size:'2–4 mm',
  fact:'In summer, aphids are born already pregnant. A mother can be carrying her daughters and her granddaughters at the same time, like a very small set of nesting dolls.'});
})();
