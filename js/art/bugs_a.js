'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_a.js — bug sprites, part 1: Mossy Woods, the fruit and mulberry trees, Murky Pond.
// Every bug: draw(p,f) 64×64 facing LEFT, mini(p,f) 16×16 facing LEFT, plus true facts for the dex.
// The shared kit below only knows about shading and layering. Anatomy is drawn per species,
// so that no two bugs end up as the same ball with different paint.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── kit ──────────────────────────────────────────────────────
/** Smooth closed outline through a few points (Catmull-Rom). */
const loop=(pts,n=6)=>{const o=[],N=pts.length;for(let i=0;i<N;i++){const a=pts[(i+N-1)%N],b=pts[i],c=pts[(i+1)%N],d=pts[(i+2)%N];
  for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}return o;};
/** Smooth open line through a few points. */
const flow=(pts,n=6)=>{const e=[pts[0],...pts,pts[pts.length-1]],o=[];for(let i=1;i<e.length-2;i++){const[a,b,c,d]=[e[i-1],e[i],e[i+1],e[i+2]];
  for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}o.push(pts[pts.length-1]);return o;};
/** Rotated oval as a point list. */
const oval=(cx,cy,rx,ry,rot=0,n=28)=>{const c=Math.cos(rot),s=Math.sin(rot),o=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry;o.push([cx+x*c-y*s,cy+x*s+y*c]);}return o;};
/** Fill any outline as a softly inflated, lit volume. r = ramp, hex, or (x,y)=>ramp for patterns that keep the shading.
 *  o:{depth: px until it is flat, bias: darker overall, light, amb, dither}. Returns the mask, for within(). */
function puff(p,pts,r,o={}){
  if(typeof r==='string')r=ramp(r);
  const W=p.w,H=p.h,m=new Uint8Array(W*H),d=new Float32Array(W*H);let D=0;
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.max(0,Math.floor(Math.min(...xs)+p.ox)-1),x1=Math.min(W-1,Math.ceil(Math.max(...xs)+p.ox)+1),y0=Math.max(0,Math.floor(Math.min(...ys)+p.oy)-1),y1=Math.min(H-1,Math.ceil(Math.max(...ys)+p.oy)+1);
  // 1. which pixels are inside, and how far each is from the edge (edges are unpacked first: this is the hot loop)
  const n=pts.length,E=new Float64Array(n*5);for(let i=0,j=n-1;i<n;j=i++){const bx=pts[i][0]-pts[j][0],by=pts[i][1]-pts[j][1];E.set([pts[j][0],pts[j][1],bx,by,1/(bx*bx+by*by||1)],i*5);}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x-p.ox,Y=y-p.oy;let best=1e9,inside=false;
    for(let i=0;i<n*5;i+=5){const ay=E[i+1],cy=ay+E[i+3];if((cy>Y+.01)!==(ay>Y+.01)&&X+.01<E[i]+(Y+.01-ay)*E[i+2]/E[i+3])inside=!inside;}
    if(!inside)continue;
    for(let i=0;i<n*5;i+=5){const ux=X-E[i],uy=Y-E[i+1],bx=E[i+2],by=E[i+3];let t=(ux*bx+uy*by)*E[i+4];t=t<0?0:t>1?1:t;const ex=ux-bx*t,ey=uy-by*t,q=ex*ex+ey*ey;if(q<best)best=q;}
    best=Math.sqrt(best)+.3;m[y*W+x]=1;d[y*W+x]=best;if(best>D)D=best;}
  // 2. distance → a rounded height, smoothed a little
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);
  for(let k=0;k<2;k++){const g=h.slice();for(let y=Math.max(1,y0);y<Math.min(H-1,y1+1);y++)for(let x=Math.max(1,x0);x<Math.min(W-1,x1+1);x++){const i=y*W+x;if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=g;}
  // 3. slope of the height → light
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!m[i])continue;
    const gx=((x>0?h[i-1]:0)-(x<W-1?h[i+1]:0))/2,gy=((y>0?h[i-W]:0)-(y<H-1?h[i+W]:0))/2,N=Math.sqrt(gx*gx+gy*gy+1);
    let v=((gx*lx+gy*ly+lz)/N)*.5+.5;v=clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1);v=v*(1-(o.amb||0))+(o.amb||0);
    const R=typeof r==='function'?r(x-p.ox,y-p.oy):r;p.set(x-p.ox,y-p.oy,p._tone(R,v*.98,x,y,o.dither||0));}
  return m;}
/** Paint only inside a mask returned by puff(). */
const within=(p,m,fn)=>{p.clipTo=m;fn();p.clipTo=null;};
/** Draw a part on its own layer; it gets a dark edge only where it overlaps what is already there. */
function over(p,fn,k=.38){const q=new Px(p.w,p.h);q.ox=p.ox;q.oy=p.oy;fn(q);const a=q.d.slice();q.outline('auto',{k});
  for(let i=0;i<a.length;i++){if(a[i]>>>24)p.d[i]=a[i];else if((q.d[i]>>>24)&&(p.d[i]>>>24))p.d[i]=q.d[i];}}
/** Jointed leg: pts hip→foot, w = radius at each joint. */
const leg=(p,pts,r,w=[2,1.4,.8,.5])=>{for(let i=pts.length-1;i>0;i--)p.limb([pts[i-1],pts[i]],w[Math.min(i-1,w.length-1)],w[Math.min(i,w.length-1)],r);};
/** Glossy bead eye with a glint and a little bounced light at the bottom. */
const eye=(p,x,y,rx,ry,o={})=>{if(o.rim)p.ell(x,y,rx+1,ry+1,o.rim);p.ell(x,y,rx,ry,o.c||'#1c1626');if(rx>1.6){p.ell(x+rx*.3,y+ry*.55,rx*.5,ry*.35,o.lo||'#4a3c66');}
  const gx=Math.round(x-rx*.45),gy=Math.round(y-ry*.5);p.set(gx,gy,'#ffffff');if(rx>=2){p.set(gx+1,gy,'#ffffff');p.set(gx,gy+1,'#ffffff');}if(rx>=3)p.set(gx+1,gy+1,'#ffffff');};
/** Fur: short tufts standing off an outline. r = ramp or (x,y)=>ramp. */
const fuzz=(p,pts,r,o={})=>{let cx=0,cy=0;pts.forEach(q=>{cx+=q[0]/pts.length;cy+=q[1]/pts.length;});let acc=0;const step=o.step||3;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=l;if(acc<step)continue;acc=0;
    let nx=b[1]-a[1],ny=a[0]-b[0];const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny;}
    const R=typeof r==='function'?r(a[0]-nx*2,a[1]-ny*2):r,v=clamp(.5-(nx*.5+ny*.7)*.6,0,.99),c=R[v*R.length|0];
    for(let k=0;k<(o.len||2);k++)p.set(a[0]+nx*k+k*(o.lean||0),a[1]+ny*k,c);}};
/** A tube along a path (worms, caterpillars, tails). rad(t) = radius at 0..1. Gives the outline and a way to ask "where along it am I". */
const tube=(pts,rad,n=8)=>{const c=flow(pts,n),L=[0];for(let i=1;i<c.length;i++)L.push(L[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));const T=L[L.length-1],a=[],b=[],N=[];
  for(let i=0;i<c.length;i++){const u=c[Math.max(0,i-1)],v=c[Math.min(c.length-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,nx=-(v[1]-u[1])/l,ny=(v[0]-u[0])/l,r=rad(L[i]/T);N.push([nx,ny,r]);a.push([c[i][0]+nx*r,c[i][1]+ny*r]);b.unshift([c[i][0]-nx*r,c[i][1]-ny*r]);}
  const cap=(i,s)=>{const[nx,ny,r]=N[i],[x,y]=c[i];return[[x+nx*r*.7*s+ny*r*.6*s,y+ny*r*.7*s-nx*r*.6*s],[x+ny*r*.9*s,y-nx*r*.9*s],[x-nx*r*.7*s+ny*r*.6*s,y-ny*r*.7*s-nx*r*.6*s]];};
  const at=t=>{const l=t*T;let i=1;while(i<L.length-1&&L[i]<l)i++;const k=(l-L[i-1])/((L[i]-L[i-1])||1);return{x:lerp(c[i-1][0],c[i][0],k),y:lerp(c[i-1][1],c[i][1],k),nx:N[i][0],ny:N[i][1],r:rad(t)};};
  const near=(x,y)=>{let d=1e9,t=0;for(let i=0;i<c.length;i++){const a=x-c[i][0],b=y-c[i][1],q=a*a+b*b;if(q<d){d=q;t=L[i]/T;}}return t;};
  return{out:[...a,...cap(c.length-1,1),...b,...cap(0,-1)],at,near,len:T};};
/** Segment rings across a tube at each t. bow>0 bulges them toward the end. */
const rings=(p,m,tb,ts,c,bow=1)=>within(p,m,()=>ts.forEach(t=>{const q=tb.at(t),dx=q.ny*bow,dy=-q.nx*bow;p.curve(q.x+q.nx*q.r*1.1,q.y+q.ny*q.r*1.1,q.x+dx*2,q.y+dy*2,q.x-q.nx*q.r*1.1,q.y-q.ny*q.r*1.1,c);}));
/** Hand-picked ramps where the automatic one would go muddy. */
const CREAM=['#9088a0','#c2b8bc','#e8e0d4','#faf6ea','#ffffff'],WING=['#8fa6c0','#b4c8dc','#d4e4f0','#e8f2fa','#f8fcff'];
/** A swimming leg: the last stretch wears a comb of hairs, like the blade of an oar. */
const oar=(p,pts,r,hair,w=[2.4,1.7,1.2],len=4)=>{const a=pts[pts.length-2],b=pts[pts.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;
  for(let i=2;i<L;i++){const k=Math.sin(Math.min(1,i/L*.95+.1)*3.1)*len+.6;for(const s of[1,-1]){p.line(a[0]+dx*i,a[1]+dy*i,a[0]+dx*(i+1.5)-dy*k*s,a[1]+dy*(i+1.5)+dx*k*s,hair[i%2]);}}
  leg(p,pts,r,w);};
/** 16×16 minis. rows = text pixels; alt = {row: text} swaps the rows that move in frame 1; `thin` letters (legs, feelers)
 *  go on after the outline, so they stay one pixel wide. */
const mini=(p,x,y,rows,pal,thin,alt)=>{const R=alt?rows.map((r,i)=>alt[i]||r):rows,cut=(r,keep)=>[...r].map(c=>thin.includes(c)===keep?c:'.').join('');
  p.sprite(x,y,R.map(r=>cut(r,false)),pal);p.outline('auto',{k:.3});p.sprite(x,y,R.map(r=>cut(r,true)),pal);};

// ── ambush bug: a boxer in a flower ──────────────────────────
defBug('ambush',{draw(p,f){
  const yl=ramp('#ecd038'),gn=ramp('#b4be3c'),br=ramp('#7a4422');
  p.at(0,f);
  // far hugging arm, thrown up and hooked
  over(p,q=>{q.limb([[22,28],[15,20]],2,3.6,gn);q.limb([[15,20],[8,15-f]],4,2.6,gn);q.limb(flow([[8,14-f],[4,18-f],[7,24-f]]),1.6,.5,br);});
  leg(p,[[36,46],[31,52],[29,57-f]],gn,[1.4,1,.6]);leg(p,[[48,46],[52,52],[50,57-f]],gn,[1.4,1,.6]);
  // broad jagged abdomen with its dark sash
  const ab=[[30,30],[37,22],[43,21],[45,18],[52,20],[54,18],[60,25],[59,29],[62,34],[58,40],[58,45],[51,47],[47,51],[40,49],[32,48],[28,40]];
  const m=puff(p,ab,(x,y)=>{const t=x*.95+y*.1;return t>46&&t<55?br:yl;},{depth:10});
  within(p,m,()=>{p.path(flow([[33,30],[42,31],[50,36],[56,38]]),br[1]);p.path(flow([[34,31],[42,38],[50,41],[56,39]]),br[1]);p.poly([[36,31],[43,32],[50,36.5],[54,38.5],[50,40],[42,37]],br[2]);p.line(39,33,47,36,br[3]);
    for(const[x,y]of[[44,46],[38,45],[57,30]])p.set(x,y,br[1]);});
  // carved, winged shoulder plate
  over(p,q=>{const t=puff(q,[[17,31],[21,24],[27,20],[30,15],[35,19],[41,24],[42,31],[39,38],[40,45],[33,43],[27,45],[20,41]],yl,{depth:9});
    within(q,t,()=>{q.path([[25,23],[29,30],[27,41]],br[2]);q.path([[34,22],[36,30],[34,41]],br[2]);q.line(26,23,30,30,yl[4]);for(const[x,y]of[[31,26],[32,34],[23,30],[22,36],[38,28]]){q.set(x,y,yl[1]);q.set(x+1,y,yl[1]);}});});
  // near legs
  over(p,q=>{leg(q,[[33,45],[37,51],[36,58-f]],gn,[1.8,1.3,.7]);leg(q,[[43,47],[48,51],[56,58-f]],gn,[1.8,1.3,.7]);});
  // narrow head, short beak
  over(p,q=>{puff(q,loop([[8,33],[11,28],[17,27],[21,31],[20,38],[14,40],[9,38]]),gn);});
  p.path([[11,38],[13,43]],br[1]);
  p.path([[12,28],[9,24+f],[5,25+f]],br[2]);p.ell(3.5,26+f,1.6,1,br[2]);p.path([[15,27],[17,22+f],[13,20+f]],br[2]);
  eye(p,12,33,2.4,2.6,{rim:'#8a2a18',c:'#3a1018',lo:'#a03828'});
  // near arm: enormous thigh, sickle for a hand
  over(p,q=>{q.limb([[25,40],[20,46]],2.6,3.6,gn);q.limb([[20,47],[9,51]],5.2,3.2,gn);q.limb(flow([[9,51],[4,46-f],[7,39-f]]),2,.5,br);for(const x of[11,14,17])q.set(x,47,br[1]);q.line(12,46.5,17,44,gn[4]);});
  p.outline();
},mini(p,f){mini(p,1,4,['.gg','bGgg..Yy..yy','b.gG.YYyybbyy','...gGYyyybbyyy','..gwkgyyybbyyy',
    '..gkkgyyybbyyy','b.gggGyyybbyy','bGGggyyyyybyy','.gggg..y.yy','.....t...t..t','....t...t....t'],
    {g:'#a8b43c',G:'#d0d868',y:'#ecd038',Y:'#fff0a0',b:'#8a4a20',k:'#3a1018',w:'#ffffff',t:'#4a4818'},'t',f&&{5:'b.gkkgyyybbyyy',7:'.GGggyyyyybyy',8:'..ggg..y.yy',9:'......t.t...t',10:'......t..t..t'});},
  latin:'Phymata americana',size:'8–12 mm',
  fact:'Can catch prey ten times its own size, by sitting in a flower and being very, very patient.'});

// ── firefly: hovering upright, lantern first ─────────────────
defBug('firefly',{draw(p,f){
  const br=ramp('#4a3230'),pk=ramp('#f08a6a'),yl=ramp('#f0c848'),lg=ramp('#3a2a2c'),lit=f?['#c8d828','#ecf850','#fbffa0','#ffffd8','#ffffff']:['#8aa018','#b8d028','#e2f048','#f6ff90','#ffffd8'];
  p.at(0,f?-1:0);
  const u=f?3:0;
  const case_=(q,pts)=>{const m=puff(q,loop(pts),br);const e=loop(pts);within(q,m,()=>q.path([...e,e[0]],yl[3]));return m;};
  // far side: wing case and wing
  over(p,q=>{const m=puff(q,loop([[29,22],[29,11+u],[36,3+u],[42,5+u],[42,14+u],[35,23]]),WING);case_(q,[[25,20],[17,11+u],[16,3+u],[23,2+u],[30,10+u],[31,20]]);});
  // near wing, then the abdomen in front of it
  over(p,q=>{const m=puff(q,loop([[31,25],[43,18+u],[55,18+u],[60,24+u],[53,30+u],[40,31]]),WING,{depth:4});within(q,m,()=>{q.path(flow([[33,26],[46,23+u],[58,23+u]]),WING[0]);q.line(44,24+u,54,28+u,WING[0]);});});
  over(p,q=>case_(q,[[29,22],[35,11+u],[46,4+u],[56,4+u],[56,10+u],[48,18+u],[36,26]]));
  const ab=tube([[27,27],[36,33],[40,43],[35,53]],t=>6.5+Math.sin(t*2.6)*2.2-t*1.6);
  over(p,q=>{const m=puff(q,ab.out,(x,y)=>ab.near(x,y)>.52?lit:br,{depth:7});rings(q,m,ab,[.2,.36],br[0]);rings(q,m,ab,[.52],'#5a5010');rings(q,m,ab,[.68,.84],lit[1]);});
  // legs
  over(p,q=>{leg(q,[[22,33],[15,39],[17,45]],lg,[1.5,1,.5]);leg(q,[[25,35],[20,43],[24,48]],lg,[1.5,1,.5]);leg(q,[[29,37],[27,46],[31,51]],lg,[1.5,1,.5]);});
  // head hiding under its pink shield
  over(p,q=>puff(q,oval(14,29,6,5.6),br));
  over(p,q=>{const e=loop([[9,24],[13,16],[22,13],[31,17],[33,25],[27,30],[17,27]]);const m=puff(q,e,(x,y)=>Math.hypot((x-22)/5,(y-21)/5)<1?br:pk,{depth:8});within(q,m,()=>q.path([...e,e[0]],yl[3]));});
  p.path(flow([[10,27],[6,21+f],[5,13+f]]),br[2]);p.path(flow([[8,29],[4,26+f],[2,19+f]]),br[1]);
  eye(p,12,30,3.4,3.6,{rim:br[3]});
  p.outline();
  // glow: little sparks drifting off the lantern
  const sp=(x,y,n)=>{if(p.get(x,y)>>>24)return;p.set(x,y,'#fcffc0');if(n)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!(p.get(x+a,y+b)>>>24))p.set(x+a,y+b,'#e8f860');};
  if(f){sp(20,57,1);sp(54,44,1);sp(55,55,1);sp(49,60);sp(19,49);sp(59,49);}else{sp(22,54,1);sp(52,48,1);sp(50,58,1);sp(27,60);sp(57,42);}
},mini(p,f){mini(p,1,4,['......dd..dd','.t....eydd','t..t..yddaaa','.t.typpydaaaa','...pppdpyaaa',
    '..wkppppdd','..kkddddde','...t.t.ddll','..t.t..dlLLl','.......dlLLl','.........ll'],
    {d:'#4a3230',e:'#7a5a50',p:'#f08a6a',y:'#f0c848',a:'#dceaf4',l:'#e2f048',L:'#ffffc0',k:'#1c1626',w:'#ffffff',t:'#2a1c20'},'t',f&&{0:'.',1:'.t',2:'t..t..dddd',3:'.t.typpyddde',4:'...pppdpyddaa',5:'..wkppppdaaaaa',6:'..kkdddddeaaa',8:'..t.t..dLLLl',9:'.......dLLLl'});},
  latin:'Photinus pyralis',size:'10–14 mm',
  fact:'Flirts in flashes, with a different code for every species. A bigger firefly fakes the code, then eats whoever turns up.'});

// ── water strider: six long excuses not to swim ──────────────
defBug('strider',{draw(p,f){
  const bd=ramp('#6a5248'),sv=['#7c88a8','#a8b8d0','#d0dcea','#f0f6fc','#ffffff'],lg=ramp('#7a4a34'),dl=ramp('#543a38'),o=f?2:0;
  p.at(0,f);
  // the four rowing legs, far pair first
  const g=-f;
  leg(p,[[28,31],[20,10],[4+o,15+g]],dl,[1.2,.8,.5]);leg(p,[[34,31],[46,10],[60-o,19+g]],dl,[1.2,.8,.5]);
  // body: dark roof, silver waterproof belly
  const m=puff(p,loop([[12,31],[18,27],[25,26],[34,28],[45,32],[57,37],[50,41],[40,43],[28,43],[17,40]]),(x,y)=>y>33+x*.09?sv:bd,{depth:8});
  within(p,m,()=>{p.path(flow([[22,29],[32,30],[44,34],[54,37]]),bd[0]);p.path(flow([[20,31],[30,32],[42,35.5]]),bd[4]);for(let i=0;i<4;i++)p.line(38+i*4,37+i*.7,37+i*4,44,sv[1]);p.line(19,34,32,35,'#c89050');});
  over(p,q=>{leg(q,[[29,41],[19,48],[4+o,58+g]],lg,[1.6,1.1,.6]);leg(q,[[36,42],[49,46],[59-o,59+g]],lg,[1.6,1.1,.6]);});
  // short front arms, for grabbing dinner
  over(p,q=>{leg(q,[[20,40],[14,45],[8,43-f]],lg,[1.8,1.3,.8]);});leg(p,[[13,38],[8,41],[4,38-f]],dl,[1.2,.9,.6]);
  // head: mostly eye
  over(p,q=>puff(q,loop([[6,33],[9,28],[15,27],[20,31],[19,37],[13,40],[8,38]]),bd));
  p.line(8,38,6,43,dl[1]);p.line(9,39,7,44,dl[2]);
  p.path(flow([[9,30],[6,25+f],[2,24+f]]),lg[2]);p.path(flow([[13,28],[12,22+f],[8,19+f]]),lg[2]);
  p.ell(8,31,1.8,2,'#5a1c28');eye(p,14,33,3.4,3.6,{c:'#4a1826',lo:'#a04058',rim:'#8a3040'});
  p.outline();
  // dimples where the feet press on the water
  p.at(0,0);for(const[x,y,r]of[[5+o,60,4],[58-o,60,4],[5+o,17,3],[59-o,21,3]]){for(let a=0;a<24;a++){const X=x+Math.cos(a/24*6.28)*r,Y=y+Math.sin(a/24*6.28)*1.4;if(!(p.get(X,Y)>>>24))p.set(X,Y,a%6<4?'#bfe8ff':'#5aa8d8');}}
},mini(p,f){mini(p,1,2,['.tt.......tt','o..t.....t..oo','....t...t','.t..t..t','..t..ccccc','..bbbbbbbbbbb',
    '.wkbbsssssbb','.kkbssssss','..tt.t..t','....t....tt','..tt.......t','ot..........to','oo..........oo'],
    {b:'#6a5248',c:'#a88a78',s:'#c8dcf0',k:'#5a1a28',w:'#ffffff',t:'#4a2a20',o:'#e4f6ff'},'to',f&&{0:'..tt.....tt',1:'.o..t...t..oo',9:'....t....t',10:'...t......t',11:'.ot.......to',12:'.oo.......oo'});},
  latin:'Aquarius remigis',size:'11–16 mm',
  fact:'Stands on water thanks to very hairy feet. A single leg could hold up fifteen of it.'});

// ── stag beetle: reared up, antlers open ─────────────────────
defBug('stag',{draw(p,f){
  const dk=ramp('#3a2a34'),ely=ramp('#8a3a1e'),jaw=ramp('#a04420'),lg=ramp('#33262c');
  p.at(0,f);
  // far legs
  leg(p,[[24,38],[12,38],[7,46],[5,49]],lg,[1.8,1.2,.7,.5]);leg(p,[[36,46],[27,50],[22,57-f]],lg,[1.8,1.1,.6]);leg(p,[[46,50],[44,56],[40,58-f]],lg,[1.6,1,.6]);
  // far antler
  const o=f?1:0;
  over(p,q=>{q.limb(flow([[19,24],[25,19],[27-o,11],[20-o,4]]),2.7,1,jaw);q.limb([[26,16],[20,13]],1.4,.5,jaw);q.limb([[25-o,8],[29-o,4]],1.1,.5,jaw);});
  // wing cases
  const m=puff(p,loop([[28,34],[33,25],[43,25],[53,33],[58,44],[57,53],[49,55],[38,52],[30,45]]),ely,{depth:14});
  within(p,m,()=>{p.path(flow([[31,28],[42,31],[52,40],[58,52]]),ely[0]);p.path(flow([[31,29],[42,32],[52,41],[57,52]]),ely[3]);p.path(flow([[34,40],[42,45],[50,51]]),ely[1]);
    p.line(37,29,41,29,'#f0b088');p.line(36,34,40,36,ely[4]);p.set(35,33,'#fff0e0');p.set(36,33,'#fff0e0');});
  // shield
  over(p,q=>{const t=puff(q,loop([[20,31],[24,22],[32,20],[36,25],[36,34],[32,42],[25,44],[20,39]]),dk);within(q,t,()=>{q.line(26,25,30,24,dk[4]);q.set(25,27,'#c8b8c8');});});
  // near legs
  over(p,q=>{leg(q,[[27,42],[19,46],[16,54],[13,58-f]],lg,[2.2,1.6,.9,.6]);leg(q,[[37,49],[33,54],[30,58-f]],lg,[2.2,1.4,.7]);leg(q,[[48,52],[54,53],[58,58-f]],lg,[2.2,1.5,.7]);
    q.set(17,50,lg[3]);q.set(55,56,lg[3]);});
  // head
  over(p,q=>{const h=puff(q,loop([[12,27],[17,20],[24,20],[27,27],[25,35],[18,37],[13,33]]),dk);within(q,h,()=>{q.line(17,23,21,22,dk[4]);});});
  // near antler: out, up and forked, one inner tooth
  over(p,q=>{q.limb(flow([[15,29],[7,27],[4+o,18],[11+o,8]]),2.9,1.1,jaw);q.limb([[5+o,18],[12,18]],1.5,.5,jaw);q.limb([[7+o,12],[3+o,7]],1.1,.5,jaw);q.path(flow([[8,25],[5+o,19],[8+o,12]]),jaw[4]);});
  // elbowed, comb-tipped antennae
  p.path([[17,34],[11,36],[6,34]],dk[2]);p.line(5,33,5,36,dk[3]);p.line(3,33,4,36,dk[3]);
  eye(p,18,30,2,2,{rim:'#d8904a'});
  p.outline();
},mini(p,f){mini(p,1,3,['.J.....jj','JJ......j','J......jj','JJ......j','.Jj....jj','..jeeddj.RRr',
    '..edddddRRrrr','..dwkddDRrrrrr','...dkddDrrrrrr','....dddDrrrrD','....t.t..t.t','...t..t..t..t'],
    {j:'#c05a28',J:'#e88a48',d:'#3a2a34',e:'#6a5060',r:'#9a4020',R:'#d06a38',D:'#6a2414',k:'#1a1016',w:'#ffffff',t:'#1e141c'},'t',f&&{0:'..J...jj',1:'.JJ....j',2:'.J....jj',3:'.JJ....j',10:'....t.t.t..t',11:'....t..t..t.t'});},
  latin:'Lucanus cervus',size:'35–75 mm',
  fact:'Spends years underground as a grub, eating rotten wood. Then it gets one summer as a beetle, and uses it for wrestling.'});

// ── bumblebee ────────────────────────────────────────────────
defBug('bee',{draw(p,f){
  const bk=ramp('#3a3240'),yl=ramp('#f4b81c'),wt=['#a8a0bc','#d4cede','#f2eef2','#ffffff','#ffffff'],lg=ramp('#2c2430'),w=WING;
  p.at(0,f?1:0);
  const up=f?0:1;
  // far wing
  const wing=(q,a,b)=>{const m=puff(q,loop(a),w,{depth:4,bias:-.05});within(q,m,()=>b.forEach(v=>q.path(v,'#7f93ac')));};
  over(p,q=>up?wing(q,[[27,21],[24,10],[28,3],[35,5],[36,15],[33,22]],[[[29,20],[29,8]],[[29,14],[34,8]]]):wing(q,[[27,21],[17,14],[11,8],[13,4],[24,8],[33,18]],[[[28,19],[15,7]]]));
  // abdomen, tail first
  const ab=loop([[30,28],[38,22],[49,25],[57,34],[59,44],[53,50],[43,51],[33,46],[29,38]]);
  const band=(x,y)=>{const t=(x-30)*.82+(y-32)*.57;return t>25?wt:t>7&&t<13.5?yl:bk;};
  puff(p,ab,band,{depth:12});fuzz(p,ab,band,{step:2.6});
  // dangling legs; the hind one carries a full pollen basket
  over(p,q=>{leg(q,[[24,41],[19,47],[21,53]],lg,[1.8,1.2,.6]);leg(q,[[30,43],[27,51],[30,57]],lg,[1.8,1.2,.6]);leg(q,[[36,46],[36,53],[41,59]],lg,[2,2,.7]);q.ball(38,54,3.4,3.8,'#f08020',{spec:'#ffe0a0'});});
  // thorax with the yellow collar
  const th=loop([[15,28],[20,19],[29,17],[37,22],[38,32],[33,41],[24,43],[16,38]]);
  over(p,q=>{const c=(x,y)=>(x-15)*.94+(y-30)*-.1<9?yl:bk;puff(q,th,c,{depth:11});fuzz(q,th,c,{step:2.6});});
  // near wings, smoky and slightly too small for the job
  over(p,q=>{if(up){wing(q,[[31,24],[37,11],[47,3],[56,3],[57,10],[48,19],[37,25]],[[[34,22],[53,6]],[[42,15],[54,11]],[[46,11],[48,5]]]);wing(q,[[35,26],[44,19],[53,18],[54,23],[45,28]],[[[37,25],[51,21]]]);}
    else{wing(q,[[30,23],[42,17],[56,18],[61,24],[56,29],[42,29],[32,28]],[[[33,25],[58,24]],[[44,25],[54,20]]]);wing(q,[[33,27],[42,29],[50,34],[48,38],[39,35]],[[[36,29],[47,35]]]);}});
  // face
  over(p,q=>{const h=loop([[6,32],[10,25],[17,24],[21,30],[20,40],[15,46],[9,45],[5,39]]);puff(q,h,bk);});
  p.path([[9,27],[6,21+f],[2,23+f]],bk[3],1);p.path([[14,25],[12,18+f],[7,16+f]],bk[3],1);
  eye(p,14,34,3,4.4,{rim:'#6a5a78',lo:'#5a4a80'});p.set(7,38,bk[4]);p.line(8,43,11,43,'#c8a0a8');
  p.outline();
},mini(p,f){mini(p,1,3,['......aaa.aa','.......avaaa','.t.t.YYkava','..t.kYYkkYk','..eekYykkYYkk','.eekkyykkyykkc',
    '.ewqkyykkyykcc','.eqqkyykkyykcc','..kkkyykkyykc','.....kkkyykk','....t.to','...t..t'],
    {k:'#3a3240',e:'#6a5a78',y:'#f4b81c',Y:'#ffdc60',a:'#e8f2fa',v:'#b4c8dc',c:'#f2f0f0',w:'#ffffff',o:'#f08020',q:'#14101c',t:'#1c1626'},'t',f&&{0:'.',1:'.',2:'.t.t.YY.aaaa',3:'..t.kYYkavvaa',4:'..eekYykaaaaa',10:'.....tt.o',11:'....t..t'});},
  latin:'Bombus terrestris',size:'11–22 mm',
  fact:'Scientists gave bumblebees tiny wooden balls. The bees rolled them around again and again, for no reward, apparently for fun.'});

// ── green stink bug: a walking heraldic shield ───────────────
defBug('stinkbug',{draw(p,f){
  const gn=ramp('#4aa83c'),dg=ramp('#2f8a48'),mb=ramp('#b89058'),yl=ramp('#f0c030'),lg=ramp('#5a9a3a');
  p.at(0,f);
  // far legs
  leg(p,[[18,28],[11,20],[5,21]],lg,[1.5,1,.6]);leg(p,[[30,20],[29,12],[23,8]],lg,[1.5,1,.6]);leg(p,[[42,22],[48,14],[54,13]],lg,[1.5,1,.6]);
  // near legs
  leg(p,[[17,46],[9,51],[7,58-f]],lg,[1.8,1.2,.7]);leg(p,[[29,50],[25,56],[21,59-f]],lg,[1.8,1.2,.7]);leg(p,[[43,48],[49,54],[55,58-f]],lg,[1.8,1.2,.7]);
  // striped rim showing past the wings, then the shield itself
  const sh=[[13,33],[17,26],[24,17],[29,16],[36,18],[46,22],[55,29],[60,36],[57,43],[48,49],[36,52],[27,54],[21,52],[17,46],[13,41]];
  const m=puff(p,loop(sh,4),(x,y)=>x>30&&(((x/4|0)+(y<34?1:0))%2)?ramp('#2a3a30'):yl,{depth:8});
  const inn=loop([[14,34],[18,27],[25,19],[30,18],[37,20.5],[46,24.5],[54,30.5],[58,36],[55,41.5],[47,46.5],[36,49.5],[27,51.5],[21,49.5],[17,44],[14,40]],4);
  const n=puff(p,inn,(x,y)=>x+Math.abs(y-36)*.35>49?mb:gn,{depth:9});
  within(p,n,()=>{ // shoulder line, scutellum, wing seams
    p.path(flow([[27,18],[30,27],[30.5,36],[29,44],[27,52]]),gn[0]);p.path(flow([[26,19],[29,27],[29.5,36],[28,44],[26,51]]),gn[4]);
    p.gpoly([[31,25],[38,29],[48,36],[38,43],[31,47]],dg,{from:[31,24],to:[42,48]});p.path([[31,25],[39,29],[49,36],[38,44],[31,48]],gn[0]);p.line(33,27,45,35,dg[4]);
    p.set(32,29,yl[4]);p.set(33,36,yl[4]);p.set(32,43,yl[4]);
    p.path(flow([[49,36],[54,35],[58,37]]),mb[0]);for(const[x,y]of[[20,28],[23,34],[20,42],[25,26],[25,44],[41,25],[42,46]])p.set(x,y,gn[1]);p.line(18,30,23,23,'#d8f8a8');});
  // head
  over(p,q=>{puff(q,loop([[5,36],[8,31],[14,30],[17,36],[15,43],[9,43],[6,40]]),gn);});
  p.path([[8,32],[4,27+f],[4,21+f]],lg[2]);p.set(4,24+f,yl[3]);p.path([[7,42],[2,45+f],[2,50+f]],lg[2]);p.set(2,47+f,yl[3]);
  p.ell(14,30,1.6,1.4,'#5a1c20');eye(p,11,39,2.3,2.6,{rim:gn[4]});p.set(6,39,gn[0]);
  p.outline();
  // two little clouds of opinion
  const s=ramp('#cfd858');const g=new Px(64,64);g.ball(55-f,8+f,3.6,2.8,s);g.ball(59-f,7+f,2.4,2,s);g.ball(48+f,4,1.8,1.4,s);g.outline('auto',{k:.55});for(let i=0;i<g.d.length;i++)if((g.d[i]>>>24)&&!(p.d[i]>>>24))p.d[i]=g.d[i];
},mini(p,f){mini(p,1,3,['...t....t','....t..t','....yGGgy','.t.yGGggggy','..tgGgggdgggy','.ggggGgddddgbb',
    '.wkgggggdddgbb','.kkggggggdggy','...yggggggyy','....yyyyyy','...t..t...t','..t..t.....t'],
    {g:'#4aa83c',G:'#8ad868',d:'#2f7a44',y:'#f0c030',b:'#b8885a',k:'#1c1626',w:'#ffffff',t:'#1c4a24'},'t',f&&{0:'....t..t',10:'....t..t.t',11:'....t..t..t'});},
  latin:'Chinavia hilaris',size:'13–18 mm',
  fact:'Its stink shares its chemistry with coriander leaves. Some people pay extra for that.'});

// ── earthworm: up out of the soil to see what is going on ────
defBug('worm',{draw(p,f){
  const pk=ramp('#d8786a'),sd=ramp('#f0a070'),so=ramp('#7a4e30');
  p.at(0,0);
  // tail end, already back underground on the other side
  const tl=tube([[10,53],[10,48+f],[15,45+f],[21,48],[23,53]],t=>2.2+t*1.6);
  over(p,q=>{const m=puff(q,tl.out,pk);rings(q,m,tl,[.2,.35,.5,.65,.8],pk[1]);});
  const b=tube([[47,52],[53,45],[52,35+f],[42,31+f],[31,33+f],[24,27+f],[22,17+f],[13,11+f]],t=>t>.93?5.6-(t-.93)*26:5.7);
  over(p,q=>{const m=puff(q,b.out,(x,y)=>{const t=b.near(x,y);return t>.5&&t<.66?sd:pk;},{depth:6});
    rings(q,m,b,[.06,.12,.18,.24,.3,.36,.42,.72,.78,.84],pk[1],.8);rings(q,m,b,[.495,.665],pk[0],.8);});
  // face at the pointed end
  eye(p,17,11+f,2.2,2.4);p.path([[9,14+f],[11,16+f],[14,16+f],[15,15+f]],pk[0]);p.set(20,15+f,'#f8c0b0');p.set(21,15+f,'#f8c0b0');
  // soil
  over(p,q=>{puff(q,loop([[3,57],[8,53],[15,54],[24,51],[34,53],[43,49],[53,50],[59,53],[60,57],[46,58.5],[18,58.5]]),so,{depth:6,amb:.15});
    for(const[x,y]of[[12,55],[20,55],[29,55],[38,54],[47,53],[55,55]]){q.set(x,y,so[4]);q.set(x+1,y,so[3]);q.set(x+1,y+1,so[1]);}});
  p.ball(33,46+f,1.6,1.2,so);
  p.outline();
},mini(p,f){mini(p,1,8,['........PPp','..PPp..Pppdpp','.PwkppPod..dpp',
    '.ppkppood...dp','..ppppoo.....p','...dpdd'],
    {p:'#d8786a',P:'#f0a898',d:'#a84a48',o:'#f0a070',k:'#1c1626',w:'#ffffff'},'',f&&{0:'.',1:'.',2:'..PPp',3:'.PwkpPoPpPppp',4:'.ppkppooppdppp',5:'..ppdpoodppd'});},
  latin:'Lumbricus terrestris',size:'10–25 cm',
  fact:'Has five pairs of hearts, no lungs and no eyes. The eyes in this picture are a courtesy.'});

// ── field cricket: all thigh ─────────────────────────────────
defBug('cricket',{draw(p,f){
  const bk=ramp('#5a3a2c'),dk=ramp('#3c2a2c'),wg=ramp('#8a5a30'),lg=ramp('#6a4430');
  p.at(0,f);
  // far legs
  leg(p,[[36,42],[44,20],[50,40],[50,57-f]],dk,[2.6,1.6,1,.6]);leg(p,[[22,46],[14,49],[10,57-f]],dk,[1.4,1,.6]);leg(p,[[31,48],[27,53],[25,57-f]],dk,[1.4,1,.6]);
  // tail feelers
  p.path(flow([[49,46],[54,45],[57,41]]),bk[3]);p.path(flow([[49,48],[54,49],[57,47]]),bk[2]);
  // belly, then wings folded over it (lifted when it sings)
  const m=puff(p,loop([[26,36],[37,36],[46,40],[51,46],[48,51],[39,53],[27,51]]),dk);within(p,m,()=>{for(let i=0;i<4;i++)p.curve(34+i*4,44,37+i*4,48,34+i*4,54,dk[3]);});
  over(p,q=>{const w=puff(q,loop(f?[[26,30],[33,24],[43,23],[51,26],[52,31],[46,37],[36,42],[27,43]]:[[26,30],[34,27],[44,30],[51,37],[53,43],[46,45],[37,45],[27,45]]),wg);
    within(q,w,()=>{if(f){q.path(flow([[28,38],[40,33],[51,30]]),wg[0]);q.line(35,28,40,35,wg[1]);q.line(41,26,45,33,wg[1]);}else{q.path(flow([[28,39],[40,38],[52,42]]),wg[0]);q.line(35,30,40,37,wg[1]);q.line(41,31,45,38,wg[1]);}q.ell(29,33,2,3,'#f0c060');});});
  // near front legs
  over(p,q=>{leg(q,[[23,47],[17,52],[16,58-f]],lg,[1.9,1.4,.7]);leg(q,[[30,49],[34,54],[31,58-f]],lg,[1.9,1.3,.7]);});
  // collar and big round head
  over(p,q=>{const c=puff(q,loop([[19,32],[24,26],[31,27],[33,36],[31,46],[23,49],[19,42]]),bk);within(q,c,()=>q.line(25,29,29,29,bk[4]));});
  over(p,q=>{const h=puff(q,loop([[5,38],[7,30],[14,26],[21,29],[24,37],[22,46],[15,51],[9,48]]),dk,{bias:.04});within(q,h,()=>{q.path(flow([[8,34],[13,30],[19,31]]),'#c89060');q.ell(9,47,2.4,2.4,bk[3]);q.line(7,44,12,45,dk[0]);});q.ell(11,51,1,1.4,bk[3]);});
  // antennae longer than the bug
  p.path(flow([[10,30],[9,16+f],[19,6+f],[32,4+f],[42,9+f]],10),bk[2]);p.path(flow([[8,33],[2,20+f],[6,9+f],[16,3+f]],10),bk[3]);
  eye(p,15,37,3,3.6,{rim:bk[3]});
  // the leg
  over(p,q=>{const t=puff(q,loop([[34,49],[34,41],[40,28],[50,13],[54,12],[54,18],[48,34],[41,48]]),lg);within(q,t,()=>{for(let i=0;i<6;i++)q.line(38+i*2.3,43-i*5,42+i*2.3,42-i*5,lg[1]);});leg(q,[[53,14],[58,36],[59,56-f]],lg,[1.8,1.3,.9]);q.limb([[59,58-f],[55,58-f]],.8,.5,lg);
    for(const y of[28,34,40,46])q.line(58+(y-28)/16,y,60+(y-28)/16,y-1,lg[4]);});
  p.outline();
},mini(p,f){mini(p,1,3,['...tttttttt','..t........t','.t........L','.t.BBB...LL','..BbbbBggLl','.Bbbbbbbglll',
    '.bwkbbBbgllgb','.bkkbbbbbllgbb','..bbbbbddllddb','...bb..dd.ll.t','....t..t...l','...t..t....ll'],
    {b:'#5a3a2c',B:'#8a6450',d:'#3c2a2c',g:'#d09848',l:'#a07048',L:'#c89868',k:'#14101c',w:'#ffffff',t:'#2a1a1c'},'t',f&&{1:'..t.......gg',2:'.t......ggL',3:'.t.BBB.ggLL',5:'.Bbbbbbbblll',6:'.bwkbbBbbllbb',7:'.bkkbbbbbllbbb',10:'.....t..t..l',11:'.....t..t..ll'});},
  latin:'Gryllus pennsylvanicus',size:'15–25 mm',
  fact:'Hears with its front legs. The ears are just below the knees.'});

// ── ladybug larva: a very small alligator ────────────────────
defBug('ladylarva',{draw(p,f){
  const b=ramp('#4c566e'),or=ramp('#f08020'),bk=ramp('#30303e');
  p.at(0,f);
  leg(p,[[18,46],[10,44],[5,51]],bk,[1.4,1,.6]);leg(p,[[25,46],[18,48],[13,57-f]],bk,[1.4,1,.6]);
  const t=tube([[51,56],[52,47],[47,39],[39,36],[29,37],[18,40]],t=>2.5+Math.sin(Math.min(1,t*1.12)*2.7)*7);
  const segs=[.1,.19,.28,.37,.46,.55,.65,.76,.87];
  const m=puff(p,t.out,(x,y)=>{const u=t.near(x,y);return (u>.55&&u<.65)||(u>.19&&u<.28)?or:b;},{depth:9});
  rings(p,m,t,segs,b[0],-1);
  // rows of bristly warts
  segs.forEach((s,i)=>{const u=s+.045,q=t.at(u),k=u>.55&&u<.65||u>.19&&u<.28?or:bk;for(const side of[1,.35,-.35]){const x=q.x+q.nx*q.r*side,y=q.y+q.ny*q.r*side;p.ell(x,y,1,1,k[2]);p.set(x-.5,y-1,k[4]);}
    p.set(q.x+q.nx*(q.r+2.4),q.y+q.ny*(q.r+2.4),bk[1]);p.set(q.x+q.nx*(q.r+1.4),q.y+q.ny*(q.r+1.4),bk[1]);});
  // three pairs of long legs, all at the front
  over(p,q=>{leg(q,[[19,46],[14,52],[8,58-f]],bk,[1.8,1.3,.7]);leg(q,[[27,46],[25,53],[21,58-f]],bk,[1.8,1.3,.7]);leg(q,[[34,45],[37,52],[34,58-f]],bk,[1.8,1.3,.7]);});
  // head
  over(p,q=>{puff(q,loop([[5,37],[9,32],[16,32],[20,37],[18,44],[11,46],[6,43]]),bk,{bias:.02});});
  p.path([[6,43],[3,45],[5,47]],'#c08048');p.path([[9,45],[8,48],[6,48]],'#c08048');p.line(9,33,6,29+f,bk[3]);
  eye(p,11,39,2.6,3,{rim:'#8a94ac'});
  p.outline();
},mini(p,f){mini(p,1,5,['....t.t.t.t','.....t.t.t.t','.....BBBBBb','..eeBBBOObbb','.eeddbbOObbbo',
    '.dwkdbbooobboo','.dkkddboobbbbb','..ddddd.dd..bb','.t.t.t.....bb','t..t..t'],
    {b:'#4c566e',B:'#8a98b0',o:'#f08020',O:'#ffb050',d:'#2e3040',k:'#14141e',w:'#ffffff',e:'#6a6a80',t:'#1a1a26'},'t',f&&{0:'.....t.t.t.t',1:'....t.t.t.t',8:'..tt.t.....bb',9:'..t.t.t'});},
  latin:'Coccinella septempunctata',size:'up to 8 mm',
  fact:'Eats a few hundred aphids on its way to growing up. People only call it cute afterwards.'});

// ── ladybug ──────────────────────────────────────────────────
defBug('ladybug',{draw(p,f){
  const red=ramp('#e02c20'),bk=ramp('#2e2838'),lg=ramp('#2c2634');
  p.at(0,f);
  leg(p,[[24,48],[18,52],[15,57-f]],lg,[1.6,1.2,.6]);leg(p,[[38,50],[36,55],[33,57-f]],lg,[1.6,1.2,.6]);leg(p,[[50,48],[55,52],[59,57-f]],lg,[1.6,1.2,.6]);
  p.ell(38,49,17,4,bk[0]);
  // wing cases: seven spots, one of them shared across the seam
  const spots=[[25,25,3.4,3.6],[38,33,5,4.6],[31,45,4,3.4],[51,42,4,4.4],[43,20,4,2.2],[56,31,2,3.4]];
  const m=puff(p,loop([[17,42],[20,29],[29,20],[41,17],[52,22],[59,33],[60,44],[55,50],[40,52.5],[24,50]]),red,{depth:19,bias:.08});
  within(p,m,()=>{p.path(flow([[21,28],[33,22],[47,25],[57,36],[61,47]]),red[0]);p.path(flow([[21,29],[33,23],[47,26],[56,37],[60,47]]),red[3]);
    for(const[x,y,a,b]of spots){p.ell(x,y,a,b,bk[1]);p.ell(x-a*.3,y-b*.35,a*.35,b*.25,bk[2]);}
    p.ell(33,27,2.4,1.2,'#ffd8c8');p.line(32,27,34,27,'#ffffff');});
  // near legs, the front one waving hello
  over(p,q=>{leg(q,[[20,48],[12,51],[8,57-f]],lg,[2,1.4,.7]);leg(q,[[33,51],[28,54],[26,58-f]],lg,[2,1.4,.7]);leg(q,[[46,51],[48,55],[53,58-f]],lg,[2,1.4,.7]);});
  // shield with white corners, then the face
  over(p,q=>{const t=puff(q,loop([[11,36],[16,27],[23,26],[26,33],[25,43],[20,49],[14,47]]),bk);within(q,t,()=>{q.ell(20,45,3.4,3.4,'#f6f0e4');q.ell(17,29,2.6,2,'#f6f0e4');});});
  over(p,q=>{puff(q,loop([[7,38],[11,33],[17,35],[19,42],[16,48],[10,48],[6,44]]),bk);});
  p.path([[10,34],[7,29+f],[4,28+f]],bk[3]);p.ell(3,28+f,1,1,bk[3]);p.path([[15,33],[14,27+f],[11,24+f]],bk[3]);p.ell(10,24+f,1,1,bk[3]);
  p.ell(12,41,3.4,3.6,'#f6f0e4');eye(p,12,41,2.4,2.8);p.line(8,46,11,47,'#d8a090');
  p.outline();
},mini(p,f){mini(p,1,4,['......RRRr','.t..RRRrkkrr','..tkRrkkkkrrr','..tcrrkkrrrkkr','.eekkrrrrrrkkr',
    '.wqkrkkrrrrrrr','.qqkrkkrrkkrr','..kcrrrrrkkDD','....DDDDDDD','....t..t...t','...t...t....t'],
    {r:'#e02c20',R:'#ff7a60',D:'#a01418',k:'#2a2434',e:'#5a5068',c:'#f6f0e4',q:'#14101c',w:'#ffffff',t:'#1c1626'},'t',f&&{1:'t...RRRrkkrr',2:'.t.kRrkkkkrrr',9:'.....t.t..t',10:'.....t..t..t'});},
  latin:'Coccinella septempunctata',size:'5–8 mm',
  fact:'When upset it bleeds smelly yellow blood out of its knees. On purpose.'});

// ── monarch chrysalis: jade lantern with gold studs ──────────
defBug('cocoon',{draw(p,f){
  const jd=ramp('#62c98a'),tw=ramp('#8a6038'),lf=ramp('#58a840'),gd='#ffd84a',sw=y=>f?(y-14)/44*2.2:0;
  // twig and leaf
  p.limb(flow([[4,12],[20,8],[38,9],[59,5]]),1.8,1.4,tw);p.limb([[46,8],[52,13]],1,.7,tw);
  over(p,q=>{const m=puff(q,loop([[50,12],[56,12],[61,18],[60,27],[53,24],[49,18]]),lf);within(q,m,()=>q.line(51,13,60,26,lf[0]));});
  p.ell(31,11,3,1.6,'#f0ece4');p.rect(30,12,2,4,'#2a2430');
  const P=[[31,15],[38,17],[43,22],[45.5,29],[44.5,37],[43,46],[39,53],[33,57],[26,54],[21,47],[18.5,38],[17.5,29],[19,22],[24,17]].map(([x,y])=>[x+sw(y),y]),b=loop(P);
  const m=puff(p,b,jd,{depth:13,bias:.06});
  within(p,m,()=>{
    // folded wing and leg panels showing through the skin
    p.path(flow([[22,31],[26,40],[33,50],[37,55]].map(([x,y])=>[x+sw(y),y])),jd[1]);p.path(flow([[44,33],[38,38],[33,46],[31,50]].map(([x,y])=>[x+sw(y),y])),jd[1]);
    for(const[a,c]of[[36,41],[41,42],[46,40]])p.line(35+sw(a),a,c+sw(a),a-3,jd[1]);
    p.path(flow([[22,20],[31,23],[41,20]].map(([x,y])=>[x+sw(y),y])),jd[1]);
    // the crown band: gold beads on black
    const band=flow([[16,26],[24,29],[32,30],[40,29],[47,26]].map(([x,y])=>[x+sw(y),y]),8);p.path(band.map(([x,y])=>[x,y+1]),'#2a2a30');p.path(band,gd);p.path(band.map(([x,y])=>[x,y-1]),'#fff0a0');
    for(const[x,y]of[[24,35],[41,51],[29,53],[36,34]]){p.set(x+sw(y),y,gd);p.set(x+1+sw(y),y,'#fff4b0');}
    p.line(23,20,26,18,'#e8fff0');p.line(22+sw(24),24,22+sw(22),22,'#e8fff0');});
  // one sleepy eye behind the shell
  const x=26+sw(43),y=43;p.ell(x,y,3.6,3.4,jd[4]);eye(p,x,y+.6,2.6,2.4,{lo:'#3a5a68'});p.line(x-4,y-2,x+4,y-1.6,jd[1]);p.line(x-3,y-3,x+3,y-3,jd[3]);p.path([[23+sw(49),48],[25+sw(49),49.5],[28+sw(49),49]],jd[0]);
  p.outline();
},mini(p,f){mini(p,1,1,['.lllllllllll','......t','.....Ggg','....GGggg','....Gggggg','...yyyyyyyy',
    '...Gggggggd','...Gwkggggd','...ggkgggdd','....gggggd','....ygggdd','.....gydd','......dd'],
    {g:'#62c98a',G:'#a8f0b8',d:'#3a9a70',y:'#ffd84a',l:'#8a6038',k:'#1c2626',w:'#ffffff',t:'#1c1626'},'t',f&&{7:'...GGwkggggd',8:'...gggkgggdd',9:'....gggggggd',10:'.....ygggdd',11:'......gydd',12:'.......dd'});},
  latin:'Danaus plexippus',size:'25–30 mm',
  fact:'The word chrysalis comes from the Greek for gold. Monarchs clearly took this personally.'});

// ── monarch ──────────────────────────────────────────────────
defBug('monarch',{draw(p,f){
  const or=['#a83c10','#dc6414','#f58a1c','#ffae3c','#ffd078'],dim=ramp('#c86820'),bk=ramp('#2c2430');
  // wing: black pane, orange cells split by veins, white beads along the rim
  const wing=(q,root,pts,tips,o)=>{const L=loop(pts,5),m=puff(q,L,bk,{depth:3});const inn=L.map(([x,y])=>{const dx=root[0]-x,dy=root[1]-y,l=Math.hypot(dx,dy)||1,k=Math.min(.34,5.6/l);return[x+dx*k,y+dy*k];});
    const n=puff(q,inn,o,{depth:9});within(q,n,()=>tips.forEach(t=>q.curve(root[0],root[1],(root[0]+t[0])/2+t[2],(root[1]+t[1])/2+(t[3]||0),t[0],t[1],bk[1])));
    let acc=2;for(let i=1;i<L.length;i++){acc+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const dx=root[0]-L[i][0],dy=root[1]-L[i][1],l=Math.hypot(dx,dy);if(acc<3.6||l<17)continue;acc=0;q.set(L[i][0]+dx/l*2.4,L[i][1]+dy/l*2.4,'#ffffff');}};
  const up=!f;p.at(0,f?-1:0);
  over(p,q=>up?wing(q,[26,31],[[27,31],[17,21],[9,9],[12,3],[21,5],[30,13],[34,24]],[[14,8,0],[22,9,0],[29,17,0]],dim):wing(q,[26,31],[[27,30],[20,23],[13,14],[13,7],[20,6],[29,12],[34,22]],[[15,12,0],[22,12,0],[29,17,0]],dim));
  over(p,q=>up?wing(q,[29,35],[[29,33],[42,29],[54,30],[60,38],[58,48],[50,54],[40,50],[32,42]],[[55,34,0,-2],[57,42,0],[52,50,0],[44,48,0]],or):wing(q,[29,35],[[29,34],[42,34],[52,39],[56,48],[52,57],[43,58],[35,52],[29,42]],[[50,41,0],[53,50,0],[47,56,0],[39,52,0]],or));
  over(p,q=>up?wing(q,[27,32],[[27,33],[30,19],[39,8],[51,3],[58,5],[58,14],[51,25],[40,33]],[[44,7,-2],[53,8,0],[53,17,0],[46,27,0]],or):wing(q,[27,32],[[27,33],[35,21],[48,15],[60,17],[61,24],[54,32],[42,37]],[[50,18,-1],[58,22,0],[52,30,0],[43,34,0]],or));
  // body
  const ab=tube([[27,36],[34,43],[40,50]],t=>3.6-t*1.4);over(p,q=>{const m=puff(q,ab.out,bk);rings(q,m,ab,[.3,.5,.7],bk[3]);});
  over(p,q=>{leg(q,[[22,40],[18,46],[21,51]],bk,[1.2,.9,.5]);leg(q,[[26,42],[24,48],[27,53]],bk,[1.2,.9,.5]);});
  over(p,q=>{const m=puff(q,loop([[16,31],[21,27],[28,28],[32,34],[31,41],[25,42],[18,38]]),bk);within(q,m,()=>{for(const[x,y]of[[21,30],[26,31],[22,35],[27,37],[29,33]]){q.set(x,y,'#ffffff');q.set(x+1,y,'#ffffff');}});});
  over(p,q=>puff(q,loop([[8,30],[11,25],[17,25],[20,30],[18,36],[12,37]]),bk));
  p.path(flow([[10,27],[6,20+f],[3,16+f]]),bk[3]);p.ell(3,15+f,1.2,1,bk[4]);p.path(flow([[13,25],[10,17+f],[6,11+f]]),bk[3]);p.ell(5.5,10+f,1.2,1,bk[4]);
  p.path(flow([[9,35],[6,39],[8,42],[10,40]]),bk[2]);
  p.set(16,27,'#fff');p.set(18,33,'#fff');eye(p,12,31,2.5,3,{rim:'#e8e0e8'});
  p.outline();
},mini(p,f){mini(p,1,4,['.kkk.....kkkk','.kOok..kkOOock','.kOkok.kOOkook','..kookkOOkooko','...kokkOkooook',
    '.t.kkkkkkkkkk','t.ekkkkkOoook','.wqkkkkkoOkook','.qqk.kkkkookck','......t.kokkk','.....t...kk'],
    {o:'#f58a1c',O:'#ffc060',k:'#2c2430',c:'#ffffff',q:'#0e0a14',w:'#ffffff',e:'#5a4a60',t:'#1c1626'},'t',f&&{0:'.',1:'..........kkk',2:'..kkk..kkkOock',3:'.kOook.kOOkook',4:'t.kOokkOOkooko',5:'.tkkkkkkkkkkk',6:'..ekkkkkOokook',7:'.wqkkkkkkoOook',8:'.qqk.kkkkkookk',9:'.....t..kookck',10:'....t....kkkk'});},
  latin:'Danaus plexippus',size:'wingspan 9–10 cm',
  fact:'Flies thousands of kilometres to a few Mexican mountaintops it has never seen. The last one to go was its great-grandparent.'});

// ── silkworm: professional eater ─────────────────────────────
defBug('silkworm',{draw(p,f){
  const tan=ramp('#c89058'),lf=ramp('#58ac40');
  p.at(0,f);
  // stubby prolegs
  for(const x of[31,38,45,54])over(p,q=>q.limb([[x,49],[x-1,56-f]],2.6,2.2,CREAM));
  const t=tube([[55,47],[47,46],[37,47],[29,43],[24,34],[20,25],[14,21]],t=>6.4+Math.sin(t*3)*1.6);
  // tail horn
  p.limb([[54,43],[58,34]],1.6,.6,tan);
  const m=puff(p,t.out,CREAM,{depth:9});rings(p,m,t,[.1,.2,.3,.4,.5,.6,.7,.82],CREAM[1],-1);
  // two pairs of smudgy half-moons along the back
  within(p,m,()=>{for(const u of[.45,.76]){const q=t.at(u);p.ring(q.x+q.nx*q.r*.35,q.y+q.ny*q.r*.35,2.6,2,'#a08088');p.rect(q.x+q.nx*q.r*.35-3,q.y+q.ny*q.r*.35+1,7,2,CREAM[3]);}
    for(const u of[.15,.25,.35,.55,.66]){const q=t.at(u);p.set(q.x-q.nx*q.r*.35,q.y-q.ny*q.r*.35,'#a08088');}});
  // the leaf in its hands, already bitten
  over(p,q=>{const n=puff(q,[[3,33],[6,30],[7,33],[10,32],[11,35],[14,34],[18,39],[19,46],[14,52],[10,56],[5,49],[3,41]],lf,{depth:7});within(q,n,()=>{q.line(9,55,10,36,lf[0]);q.line(10,48,16,42,lf[0]);q.line(9,48,4,42,lf[0]);q.line(10,42,14,38,lf[0]);});});
  over(p,q=>{leg(q,[[20,32],[15,34],[11,37]],tan,[1.4,1,.7]);leg(q,[[23,37],[18,39],[15,42]],tan,[1.4,1,.7]);leg(q,[[25,42],[20,45],[17,48]],tan,[1.4,1,.7]);});
  // head
  over(p,q=>{puff(q,loop([[5,22+f],[8,16+f],[14,14+f],[19,18+f],[19,25+f],[14,29+f],[8,28+f]]),['#96685c','#c09070','#e0bc90','#f4dcb0','#fff4d4']);});
  eye(p,11,21+f,2.3,2.8);p.path([[7,26+f],[9,27+f],[11,26+f]],tan[0]);p.set(15,25+f,'#f0a090');p.set(16,25+f,'#f0a090');
  p.outline();
},mini(p,f){mini(p,1,5,['..hh.......H','.hhhhcc....H','.wkhccC.CC.c','.kkhccsCCCCcc','..hHccsccscccc',
    '...H.csccsccsc','....sscsscsscs','.....sssssssss','.....cc.cc.cc','.....cc.cc.cc'],
    {c:'#f6f2e8',C:'#ffffff',s:'#c8bcc8',h:'#e0bc90',H:'#b8845a',k:'#1c1626',w:'#ffffff'},'',f&&{0:'.',1:'..hh.......H',2:'.hhhhcc.CC.H',3:'.wkhccCCCcCc',4:'.kkhccscccscc',5:'..hHccscscccsc',6:'...Hsscsscsscs',7:'....ssss.sssss',8:'....cc..cc.cc',9:'....cc...ccc'});},
  latin:'Bombyx mori',size:'up to 8 cm',
  fact:'Gets about 10,000 times heavier in under a month, eating nothing but mulberry leaves. No regrets.'});

// ── silk cocoon: do not disturb ──────────────────────────────
defBug('silkcocoon',{draw(p,f){
  const sk=['#a89498','#d0c0b0','#ece0c8','#fbf5e4','#ffffff'],tw=ramp('#8a6040'),lf=ramp('#5aa844'),r=f?.05:-.06;
  // forked twig behind, with a leaf
  p.limb(flow([[58,55],[52,44],[46,30],[47,10]]),2.4,1.4,tw);p.limb(flow([[50,38],[34,20],[16,12]]),1.8,1,tw);
  over(p,q=>{const m=puff(q,loop([[46,14],[41,8],[43,3],[51,2],[58,7],[59,14],[53,17]]),lf);within(q,m,()=>q.path(flow([[47,13],[52,9],[58,9]]),lf[0]));});
  // guy lines
  for(const[a,b,c,d]of[[14,30,18,13],[24,26,30,17],[52,32,47,20],[53,44,57,50],[12,44,5,54],[36,24,39,24]])p.line(a,b,c,d,'#f4eee0');
  // the cocoon: a faint waist and a lot of thread
  const c=(x,y)=>{const X=x-31,Y=y-38;return[31+X*Math.cos(r)-Y*Math.sin(r),38+X*Math.sin(r)+Y*Math.cos(r)];};
  const o=loop([[5,38],[9,28],[18,23],[30,24.5],[43,23.5],[53,29],[57,38],[53,48],[43,53],[31,52],[18,53],[9,48]].map(([x,y])=>c(x,y)));
  const m=puff(p,o,sk,{depth:15,bias:.05});fuzz(p,o,sk,{step:4,len:2});
  within(p,m,()=>{for(const[a,b,x,y,e,g]of[[10,32,24,20,44,30],[8,42,28,30,56,38],[12,50,30,40,54,46],[24,54,24,38,38,24],[38,53,50,40,44,25],[16,25,14,40,24,53],[30,25,44,38,34,52]]){const A=c(a,b),C=c(x,y),E=c(e,g);p.curve(A[0],A[1],C[0],C[1],E[0],E[1],sk[1]);p.curve(A[0],A[1]-1,C[0],C[1]-1,E[0],E[1]-1,sk[4]);}});
  // a peephole
  const[ex,ey]=c(18,38);p.ell(ex,ey,5.6,5,sk[1]);p.ell(ex,ey+.3,4.6,4,'#3a2c3c');eye(p,ex-(f?.4:-.4),ey+.4,2.8,3,{c:'#16101c',rim:'#8a6a58',lo:'#6a4a50'});
  p.line(ex-5,ey-4,ex+2,ey-5,sk[4]);p.line(ex-3,ey+5,ex+4,ey+4,sk[4]);p.line(ex-4,ey+2,ex-1,ey+5,sk[2]);
  p.outline();
},mini(p,f){mini(p,1,3,['.........GGg','.l......Gggg','..ll....lgg','...cCCCCcl','..cCCCCsCCcs','.cCdddCCsCCcs',
    '.CdwkdCCCsCcs','.CdkkdCCCsCcss','.ccdddCCsCccs','..cccCCsCcss','...ssccccss.l','.....ssss...l'],
    {c:'#f4ecd8',C:'#ffffff',s:'#cfc0b4',d:'#4a3848',l:'#8a6040',g:'#5aa844',G:'#88d060',k:'#16101c',w:'#ffffff'},'',f&&{6:'.CdkkdCCCsCcs'});},
  latin:'Bombyx mori',size:'30–40 mm',
  fact:'One single thread, up to about a kilometre long, spun in roughly three days by somebody with no hands.'});

// ── silk moth: a pom-pom with feelings ───────────────────────
defBug('silkmoth',{draw(p,f){
  const an=ramp('#6a5a60'),u=f?-2:0;
  p.at(0,0);
  const vein='#cbb8a8',edge='#b09488';
  const wing=(q,pts,lines)=>{const m=puff(q,loop(pts),CREAM,{depth:6});within(q,m,()=>lines.forEach(([c,...l])=>q.path(flow(l),c)));};
  // far wing
  over(p,q=>wing(q,[[28,30],[25,18+u],[30,9+u],[42,5+u],[49,8+u],[46,17+u],[38,28]],[[vein,[31,27],[34,16+u],[45,8+u]],[edge,[27,14+u],[36,16+u],[45,16+u]]]));
  // near hind wing, abdomen, near forewing
  over(p,q=>wing(q,[[33,38],[46,36+u*.5],[58,39+u],[60,48+u],[52,54+u*.5],[40,51]],[[vein,[36,41],[57,45+u]],[edge,[50,37+u],[53,45+u],[49,54+u*.4]]]));
  const ab=tube([[28,42],[36,49],[45,54]],t=>7-t*2.6);over(p,q=>{const m=puff(q,ab.out,CREAM);rings(q,m,ab,[.3,.5,.7,.86],CREAM[1]);});
  over(p,q=>wing(q,[[27,33],[36,22+u],[50,16+u],[61,18+u],[58,27+u],[57,35+u],[46,41+u*.4],[34,42]],[[vein,[31,34],[46,25+u],[60,20+u]],[vein,[34,37],[56,32+u]],[edge,[43,20+u],[45,29+u],[42,41+u*.4]],[vein,[52,17+u],[53,26+u],[51,38+u*.6]]]));
  // woolly legs
  over(p,q=>{leg(q,[[20,42],[14,48],[11,57]],CREAM,[2.6,2.2,1.4]);leg(q,[[26,44],[22,51],[21,58]],CREAM,[2.6,2.2,1.4]);leg(q,[[32,46],[32,53],[31,58]],CREAM,[2.4,2,1.4]);});
  // ruff
  const th=loop([[14,34],[17,27],[25,24],[33,28],[36,36],[32,44],[23,46],[16,42]]);over(p,q=>{puff(q,th,CREAM,{depth:10});fuzz(q,th,CREAM,{step:2.4,len:3});});
  // combed antennae, one behind and one in front
  const comb=(q,pts,s)=>{const l=flow(pts,8);l.forEach(([x,y],i)=>{if(i%2)return;const k=Math.sin(Math.min(1,i/l.length*1.1)*3)*4.2;q.line(x,y,x-k*.9,y+k*.35*s,an[1]);q.line(x,y,x+k*.8,y+k*.5*s,an[2]);});q.path(l,an[4]);};
  over(p,q=>comb(q,[[17,27],[21,16],[16,5]],1));
  // face
  const h=loop([[5,34],[8,28],[14,26],[20,29],[21,36],[17,42],[10,42],[6,39]]);over(p,q=>{puff(q,h,CREAM);fuzz(q,h,CREAM,{step:3});});
  over(p,q=>comb(q,[[11,28],[9,19-f],[4,11-f]],1));
  eye(p,12,34,3.2,3.6,{lo:'#54486e'});p.set(17,38,'#f0b0b0');p.set(18,38,'#f0b0b0');p.line(8,39,9,39,'#b08890');
  p.outline();
},mini(p,f){mini(p,1,3,['.t...t','t.t.t.t..CCC','.tt..tt.CCccC','..t..t.CCccncc','..CCCCCsccnccc','.CCCCCCsccnccs',
    '.CwkcCCcsccncs','.CkkcCCccsscs','..ccccccsscs','...ccccccss','...t.t.t','..t..t..t'],
    {c:'#f4eee2',C:'#ffffff',s:'#c8bcc8',n:'#c0a898',k:'#1c1626',w:'#ffffff',t:'#4a3c48'},'t',f&&{1:'t.t.t.t',2:'.tt..tt',3:'..t..t.CCCCC',4:'..CCCCCsccnCCc',5:'.CCCCCCsccnccc',6:'.CwkcCCcsccncc',7:'.CkkcCCccssccs',8:'..ccccccsscss',11:'...t..t..t'});},
  latin:'Bombyx mori',size:'wingspan 30–50 mm',
  fact:'After 5,000 years of being looked after, it can no longer fly. Or eat. It is classed as FLYING out of respect.'});

// ── pillbug ──────────────────────────────────────────────────
/** The roly-poly, shared so other forms of him keep the same body and face.
 *  o:{plate, rim, skin, leg} colours. Draws everything except the outline, so extras can be added first.
 *  Returns {m: mask of the dome, plate, rim, skin}. Also reachable as BUGART.pillbug.body(p,f,o). */
function pillbugBody(p,f,o={}){
  const plate=ramp(o.plate||'#6b7f9e'),rim=o.rim||'#b4c2d4',skin=ramp(o.skin||'#93a2b8'),lg=ramp(o.leg||'#a8a4a8');
  p.at(0,f);
  // seven little legs on this side (seven more behind them, but he is shy about it)
  for(let i=0;i<7;i++){const x=20+i*5,s=i%2?f:0;p.line(x,50,x-1+s,55,lg[2]);p.line(x-1,50,x-2+s,55,lg[1]);p.line(x-2+s,55,x-3+s,58-f,lg[2]);}
  // tail plate, then the armoured dome with a lobed skirt
  puff(p,loop([[50,42],[56,46],[59,51],[57,54],[50,54],[47,48]]),plate,{bias:.2,amb:.12});
  const top=flow([[15,43],[18,35],[24,29],[32,26],[40,26.5],[48,31],[53,39],[55,48]],8),skirt=[];
  for(let i=0;i<=14;i++)skirt.push([55-i*2.7,i%2?51:54]);
  const m=puff(p,[...top,...skirt],plate,{depth:15,amb:.16});
  // plate edges: a dark gap with a pale worn rim in front of it
  within(p,m,()=>{for(let i=0;i<6;i++){const u=i/5,a=22+u*29,b=20.5+u*31.5,ya=30-Math.sin(u*2.6+.35)*5+u*u*7;
    const c=flow([[a,ya-3],[a+2.5+u*1.5,ya+9-u*3],[b+1.2,54]],10);p.path(c.map(q=>[q[0]-1,q[1]]),rim);p.path(c,plate[0]);}});
  // head: small, tucked under the first plate, looking up at you
  over(p,q=>{puff(q,loop([[17,37],[12,39],[8.5,43.5],[9,49],[13,52.5],[18,52],[21,47],[21,40]]),skin);
    q.ell(10,50,1.4,.6,skin[1]);});
  // elbowed antennae
  p.path([[12,40],[8,36-f],[6,37-f]],skin[1],1);p.path([[6,37-f],[3,42]],skin[2],1);
  p.path([[16,37],[13,31+f],[10,30+f],[6,33]],skin[1],1);
  eye(p,13,45,2.5,3);
  p.path([[9,48],[10,49],[12,49],[13,48.5]],skin[0]);p.set(15,49,'#e8a8a8');p.set(16,49,'#e8a8a8');
  return{m,plate,rim,skin};
}
defBug('pillbug',{draw(p,f){pillbugBody(p,f);p.outline();
},mini(p,f){mini(p,1,5,['.t.tt..PPp','t.t..PdPPdpp','..t.PPdPPdppd','.HHHhPdPpdppdp','.hwkhPdppdppdp',
    '.hkkhpdppdpddp','.hhhhpdppdpddd','..hh.ddddddddd','....t.t.t.t','...t.t.t.t'],
    {p:'#6b7f9e',P:'#a4bcc8',d:'#465470',h:'#93a2b8',H:'#c0d0dc',k:'#1c1626',w:'#ffffff',t:'#3a425c'},'t',f&&{0:'..t.t..PPp',1:'.t.t.PdPPdpp',9:'....t.t.t.t'});},
  latin:'Armadillidium vulgare',size:'10–18 mm',
  fact:'Breathes through gills, so it has to keep them damp. When life gets too much, it becomes a ball.'});
BUGART.pillbug.body=pillbugBody;

// ── giant water bug: come here and say that ──────────────────
defBug('waterbug',{draw(p,f){
  const br=ramp('#8e5e34'),dk=ramp('#6a4028'),lg=ramp('#c09450'),mb=ramp('#7a5a40'),o=f?-2:0;
  p.at(0,f);
  // far legs and the far arm
  leg(p,[[40,22],[49,13],[57,14]],dk,[2,1.6,.8]);leg(p,[[48,30],[57,24],[60,30]],dk,[2,1.6,.8]);
  over(p,q=>{q.limb([[26,23],[21,12]],3.4,5,lg);q.limb([[20,11],[9,8+o]],4.6,2.4,lg);q.limb(flow([[9,8+o],[4,12+o],[7,17+o]]),1.8,.6,dk);});
  // tail straps (his snorkel)
  p.line(52,53,57,58,dk[2],2);
  // the leaf-flat body
  const m=puff(p,loop([[20,30],[27,20],[37,19],[48,27],[56,40],[57,51],[51,56],[41,55],[29,49],[21,40]]),br,{depth:9});
  within(p,m,()=>{ // shoulder plate, triangle, crossed wings
    p.path(flow([[22,42],[29,38],[35,29],[37,18]]),br[0]);p.path(flow([[21,41],[28,37],[34,28],[36,18]]),br[4]);
    p.gpoly([[31,39],[37,29],[45,40]],dk,{from:[30,28],to:[46,42]});p.path([[37,29],[45,40],[31,39]],br[0]);
    p.path(flow([[45,40],[51,44],[56,50]]),br[0]);p.path(flow([[46,40],[44,48],[39,54]]),br[0]);p.poly([[46,41],[56,49],[52,56],[41,55]],mb[1]);p.path(flow([[47,42],[49,49],[47,55]]),mb[3]);p.path(flow([[48,43],[53,48],[53,53]]),mb[3]);
    for(const[a,b,c,d]of[[31,43,37,50],[34,43,40,49],[42,26,50,36],[41,30,48,38]])p.line(a,b,c,d,br[1]);p.line(24,34,28,26,br[4]);p.line(25,34,29,26,'#f8e0a8');});
  // near legs: flat paddles with fringe
  over(p,q=>{oar(q,[[34,50],[27,53],[20,58]],lg,[dk[1],dk[2]],[2.4,2,1],2);oar(q,[[44,53],[51,54],[59,57]],lg,[dk[1],dk[2]],[2.4,2,1],2);});
  // wedge head, big eyes, stabbing beak
  over(p,q=>{puff(q,loop([[10,31],[14,24],[21,21],[28,26],[28,35],[22,42],[15,41],[11,37]]),br);});
  p.line(12,37,9,43,dk[1],1.6);p.line(9,43,8,46,dk[0]);
  p.ell(17,25,2.6,2.2,'#2a1a20');p.set(16,24,'#fff');eye(p,18,35,3.2,3.6,{rim:'#e8b868',c:'#2a161c',lo:'#8a4a48'});p.line(13,31,21,31,br[0]);p.line(12,30,14,31,br[0]);
  // near arm: a forearm Popeye would respect
  over(p,q=>{q.limb([[26,42],[20,47]],3.2,4.6,lg);q.limb([[20,47],[9,49+o*.5]],5,2.8,lg);q.limb(flow([[9,49+o*.5],[3.5,45+o],[6,38+o]]),2,.6,dk);q.line(11,46,19,43.5,lg[4]);q.line(9,52+o*.4,18,51,lg[0]);});
  p.outline();
},mini(p,f){mini(p,1,3,['..LLl','.lL.Ll','.l...l.BBb..tt','...BBBBbbdbt','..BkbBBbdbbb.t','..Bbbbbdddbbt',
    '..wkbbbbdbddb','..kkbbbbbdbdbb','...LLlbbdbbbb','lLLLLll.dbbbb','l.Lll..t..tbb','.l....t....t'],
    {b:'#8e5e34',B:'#c08a54',d:'#5a3420',l:'#c09450',L:'#e8c480',k:'#2a161c',w:'#ffffff',t:'#3a2018'},'t',f&&{0:'.LLLl',1:'lL..Ll',2:'.....l.BBb..tt',8:'l..LLlbbdbbbb',10:'..Lll..t..tbb',11:'.......t...t'});},
  latin:'Lethocerus americanus',size:'45–60 mm',
  fact:'Also known as the toe-biter, for reasons you can work out. The dads stay home and guard the eggs.'});

// ── backswimmer: belly up on purpose ─────────────────────────
defBug('backswim',{draw(p,f){
  const be=ramp('#54483c'),iv=['#8088b0','#b4bcd4','#e0dcd4','#f8f2e0','#ffffff'],rs=ramp('#c07038'),lg=ramp('#b89050'),hr=['#e8d8a0','#c8a868'],o=f?4:0;
  p.at(0,f?1:-1);
  // far oar
  over(p,q=>oar(q,[[31,28],[36,17+o*.6],[56,7+o]],ramp('#907040'),['#b8a070','#98805a'],[2,1.6,1]));
  // far little legs, waving at the ceiling
  leg(p,[[20,28],[17,20],[20,14]],ramp('#907040'),[1.3,1,.5]);leg(p,[[27,27],[27,18],[31,13]],ramp('#907040'),[1.3,1,.5]);
  // keel-shaped back (underneath) and hairy belly (on top)
  const line=x=>33+Math.sin((x-8)/52*3.14)*3;
  const m=puff(p,loop([[7,34],[13,28],[24,25],[38,26],[51,31],[61,38],[52,43],[40,48],[26,49],[14,45],[8,40]]),(x,y)=>y<line(x)?be:y<line(x)+2.2?rs:iv,{depth:11,bias:.05});
  within(p,m,()=>{p.poly([[25,49],[29,42],[37,41],[36,50]],be[1]);p.path([[25,49],[29,42],[37,41],[36,50]],be[0]);p.path(flow([[37,41],[46,42],[56,40]]),iv[1]);p.line(17,46,22,39,iv[1]);
    for(let i=0;i<10;i++)p.line(18+i*4,30+Math.sin(i/9*3)*-1.5+i*.4,20+i*4,33+i*.4,be[3]);for(const x of[42,46,50])p.set(x,45-(x-42)*.3,rs[2]);p.path(flow([[17,42],[22,44],[26,44]]),iv[4]);});
  // near little legs
  over(p,q=>{leg(q,[[17,32],[11,23],[13,16+f]],lg,[1.7,1.2,.6]);leg(q,[[25,32],[22,22],[25,15+f]],lg,[1.7,1.2,.6]);});
  // near oar, mid-stroke
  over(p,q=>oar(q,[[33,34],[29,44],[9,57-o]],lg,hr,[2.6,1.9,1.2],4.5));
  // head, upside down and happy about it
  over(p,q=>puff(q,loop([[3,37],[6,31],[12,30],[17,34],[16,42],[10,45],[5,42]]),ramp('#c8a868')));
  p.line(7,31,9,26,rs[1],1.6);eye(p,11,38,4,4.6,{c:'#6a1826',lo:'#d05850'});p.line(3,34,5,33,rs[0]);p.set(4,39,rs[0]);
  p.outline();
  p.at(0,0);for(const[x,y,r]of[[56,20,2],[60,14,1],[52,25+f,1]]){p.ring(x,y-f*2,r,r,'#a8dcf8');p.set(x-1,y-1-f*2,'#ffffff');}
},mini(p,f){mini(p,1,3,['..........LL','..t.t....LlL','..t..t..lLL','...t..t.l','...BBBlBBBb','.yyBbbbbbbbbb',
    '.wkyooooooooo','.kkyiilsiiiss','.yyyilbbiss','..LLlLbbs','.LlLL','.LL'],
    {b:'#54483c',B:'#8a7a64',i:'#f0ece0',s:'#b4bcd4',o:'#c07038',l:'#b89050',L:'#f0e0b0',y:'#d0b070',k:'#6a1826',w:'#ffffff',t:'#4a3820'},'t',f&&{0:'.',1:'..t.t......LL',2:'..t..t...lLlL',3:'...t..t.lLLL',9:'LLLLl.bbs',10:'LllL'});},
  latin:'Notonecta glauca',size:'13–16 mm',
  fact:'Always swims upside down. Even its colours are upside down: dark tummy, pale back.'});

// ── dragonfly nymph: the jaw is not a joke ───────────────────
defBug('larva',{draw(p,f){
  const ol=ramp('#8c9a44'),dk=ramp('#5c6a34'),lg=ramp('#a0a050'),pd=ramp('#6a5a30'),o=f?0:4;
  p.at(0,f);
  leg(p,[[24,42],[14,38],[9,47],[7,52]],dk,[1.6,1.2,.8,.5]);leg(p,[[36,46],[43,48],[47,57-f]],dk,[1.6,1.2,.6]);
  // tail spikes, abdomen carried high
  p.line(54,26,55,17,dk[2],2);p.line(55,27,60,20,dk[2],1.6);p.line(52,26,50,19,dk[2],1.6);
  const t=tube([[54,26],[53,35],[46,42],[34,43]],t=>3.2+Math.sin(t*2.7)*4.6);
  over(p,q=>{const m=puff(q,t.out,ol);rings(q,m,t,[.14,.27,.4,.53,.66,.79],ol[0],-1);within(q,m,()=>[.2,.33,.46,.6,.72].forEach(u=>{const a=t.at(u);q.ell(a.x-a.nx*a.r*.25,a.y-a.ny*a.r*.25,1.2,1,ol[1]);q.set(a.x+a.nx*a.r*.5,a.y+a.ny*a.r*.5,ol[4]);}));});
  // thorax and wing buds
  over(p,q=>puff(q,loop([[20,38],[24,31],[33,30],[39,36],[37,45],[29,49],[22,46]]),ol));
  over(p,q=>{const m=puff(q,loop([[28,31],[36,30],[46,35],[50,41],[44,42],[34,39]]),pd);within(q,m,()=>q.path(flow([[31,34],[39,36],[48,40]]),pd[4]));});
  over(p,q=>{leg(q,[[25,45],[18,49],[17,55],[14,58-f]],lg,[2,1.5,.9,.6]);leg(q,[[31,47],[31,53],[27,58-f]],lg,[2,1.5,.7]);leg(q,[[36,46],[42,52],[39,58-f]],lg,[2,1.5,.7]);for(const[x,y]of[[21,47],[31,51],[40,50]]){q.set(x,y,dk[1]);q.set(x+1,y,dk[1]);}});
  // the folding lower lip, fired forward
  over(p,q=>{q.limb([[17,41],[20,48]],2,2,pd);q.limb([[20,48],[9+o,51]],2.2,2.6,ol);q.limb(flow([[9+o,51],[4+o,49],[4+o,44]]),1.6,.5,pd);q.limb(flow([[9+o,52],[4+o,56],[2+o,51]]),1.5,.5,pd);q.line(10+o,50,18,46.5,ol[4]);});
  // head with wraparound eyes
  over(p,q=>{const m=puff(q,loop([[6,34],[9,28],[17,25],[25,28],[27,35],[23,42],[14,43],[8,40]]),ol);within(q,m,()=>{q.line(12,30,22,29,ol[1]);q.path([[8,39],[12,41],[18,40.5]],ol[0]);});});
  p.line(12,27,9,22+f,lg[3]);p.line(17,26,17,20+f,lg[3]);
  p.ell(9,31,2.4,3,'#3a2a20');p.set(8,30,'#fff');eye(p,19,33,4.4,4.6,{c:'#33241e',lo:'#8a6a30',rim:'#c8b048'});
  p.outline();
},mini(p,f){mini(p,1,3,['..........t.tt','..t.t......tt','..t.t......Gg','.GGGGG.....Ggg','.kGeeegBBb.dgd','.kGwkegbBBbggg',
    '.gGkkegggbbdgd','..gggggggdggg','b...dggdggdg','BbGGgg.dgd','b...t.t.t.t','...t.t..t..t'],
    {g:'#8c9a44',G:'#c0cc70',d:'#5c6a34',b:'#6a5a30',B:'#a08a48',e:'#d8c050',k:'#33241e',w:'#ffffff',t:'#2e3418'},'t',f&&{8:'.b..dggdggdg',9:'.BbGgg.dgd',10:'.b...tt.t.t',11:'.....t.t...t'});},
  latin:'Anax junius',size:'up to 45 mm',
  fact:'Breathes through its bottom. It can also squirt water out of it, for a short burst of jet propulsion.'});

// ── green darner ─────────────────────────────────────────────
defBug('dragonfly',{draw(p,f){
  const gn=ramp('#58b83c'),bl=ramp('#2f86d8'),dk=ramp('#3a3448'),wg=['#8fb4c4','#b8d8e0','#d8eef0','#eefaf4','#ffffff'];
  p.at(0,f?1:0);
  const u=f?1:0;
  // a long glassy blade: dark leading edge, cross-veins, a little stained window near the tip
  const wing=(q,a,b,w,side)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*side,ny=ux*side,P=(t,n)=>[a[0]+dx*t+nx*n,a[1]+dy*t+ny*n];
    const m=puff(q,loop([P(0,-1),P(.35,-1.4),P(.8,-1.8),P(.97,-.2),P(.99,w*.45),P(.85,w*.92),P(.55,w),P(.2,w*.62),P(0,1.6)]),wg,{depth:4,bias:-.04});
    within(q,m,()=>{const vn='#a8c4cc';q.path([P(0,.6),P(.5,w*.28),P(.96,w*.3)],vn);q.path([P(.1,1),P(.5,w*.62),P(.8,w*.75)],vn);for(const t of[.35,.55,.72,.86])q.line(...P(t,-1),...P(t-.05,w),vn);q.path([P(0,-.6),P(.35,-1),P(.8,-1.3),P(.97,0)],'#6a5a48');q.path([P(.74,-.6),P(.86,-.4)],'#a8501c',2);});};
  over(p,q=>wing(q,[30,26],[56-u*2,3+u*3],8.5,1));over(p,q=>wing(q,[24,24],[29-u*4,2+u*2],8,1));
  // abdomen: blue, black-backed, green at the root
  const t=tube([[31,31],[40,36],[49,41],[57,49]],t=>t<.12?4.4:2.8+Math.sin(t*3)*.5);
  over(p,q=>{const m=puff(q,t.out,(x,y)=>t.near(x,y)<.1?gn:bl);rings(q,m,t,[.1,.24,.38,.52,.66,.8,.92],bl[0],.4);within(q,m,()=>{for(let u=.14;u<1;u+=.03){const a=t.at(u);q.set(a.x+a.ny*0+.6,a.y-a.r*.35,dk[1]);}});});
  p.line(57,50,59,54,dk[2]);p.line(59,49,61,52,dk[2]);
  // legs held like a basket
  over(p,q=>{leg(q,[[19,33],[12,38],[15,43]],dk,[1.4,1,.5]);leg(q,[[22,35],[18,42],[22,46]],dk,[1.4,1,.5]);leg(q,[[26,36],[25,43],[29,46]],dk,[1.4,1,.5]);});
  // thorax
  over(p,q=>{const m=puff(q,loop([[16,28],[20,21],[29,20],[36,26],[36,34],[29,38],[20,36]]),gn);within(q,m,()=>{q.line(23,22,21,34,gn[1]);q.line(29,21,27,36,gn[1]);q.line(24,24,27,23,'#e8ffc0');});});
  // near wings
  over(p,q=>wing(q,[30,31],[38+u*3,60-u*2],8.5,-1));over(p,q=>wing(q,[23,31],[7+u*3,60-u*3],8,-1));
  // head: two giant eyes and a small nose
  over(p,q=>puff(q,loop([[5,28],[8,22],[14,20],[18,25],[17,32],[12,35],[7,33]]),ramp('#c8c850')));
  p.ball(9,22,3.4,3.2,'#5a8a70');over(p,q=>{q.ball(14,25,4.8,5.4,ramp('#4a7888'));});p.ell(14.6,26.5,2.2,2.8,'#1c2030');p.set(12,22,'#fff');p.set(13,22,'#fff');p.set(12,23,'#fff');p.set(13,25,'#fff');p.set(8,21,'#fff');
  p.set(7,30,'#2a2430');p.path([[7,32],[9,33],[11,32]],'#6a5a20');
  p.outline();
},mini(p,f){mini(p,1,3,['....aa...aa','....aa..aaa','....av.aav','....avaav','.EeeGGgg','.wkeGgggb',
    '.kkeggggBb','.yyyagagbBb','..t.av.avbBb','...aa..aa.bBb','..aa...aa..bb','..a.....a'],
    {g:'#58b83c',G:'#9ae870',b:'#2f86d8',B:'#6ab8f8',a:'#e4f6f4',v:'#b0d0d8',e:'#4a7888',E:'#90c8c8',y:'#c8c850',k:'#1c2030',w:'#ffffff',t:'#1c1626'},'t',f&&{0:'.',1:'.',2:'...aa.....aaa',3:'....aa.aaavv',4:'.EeeGGggv',7:'.yyygaggbBb',8:'..taav.aabBb',9:'.aaa....aabBb',10:'...........bb',11:'.'});},
  latin:'Anax junius',size:'68–84 mm',
  fact:'Dragonflies catch up to 95 of every 100 things they chase. Lions manage about 25.'});

// ── mosquito larva: hanging from its own snorkel ─────────────
defBug('mosquito',{draw(p,f){
  const am=ramp('#c09a68'),dk=ramp('#7a5438'),br='#5a4038',o=f?3:0;
  p.at(0,0);
  // snorkel and tail fan
  const pts=[[44,16],[51-o,25],[46+o*.5,35],[36+o*.5,40-o*.4],[25,41]],t=tube(pts,t=>3.4+t*2.6);
  p.limb([[45,17],[39,5]],2.4,1.4,dk);for(const[x,y]of[[53,8],[56,11],[57,15]])p.limb([[47,16],[x,y+o*.4]],1.2,.7,'#e8d8c0');
  // whiskery tufts
  [.12,.3,.46,.62,.8].forEach(u=>{const a=t.at(u);for(const s of[1,-1])for(const k of s>0?(u>.2&&u<.7?[]:[-.3,.3]):[-.3,.3]){const L=a.r+(s>0?5:3.4);p.line(a.x+a.nx*s*a.r,a.y+a.ny*s*a.r,a.x+a.nx*s*L+a.ny*k*5,a.y+a.ny*s*L-a.nx*k*5,br);}});
  over(p,q=>{const m=puff(q,t.out,am);rings(q,m,t,[.14,.28,.42,.56,.7,.84],am[0],.6);within(q,m,()=>{for(let u=.04;u<1;u+=.02){const a=t.at(u);q.set(a.x,a.y,dk[1]);q.set(a.x+1,a.y,dk[2]);}});});
  // barrel chest
  for(const[a,b,c,d]of[[24,51,20,59],[28,52,28,60],[32,51,36,58],[22,33,18,26],[28,32,27,24],[33,34,37,28]])p.line(a,b,c,d,br);
  over(p,q=>{const m=puff(q,loop([[16,42],[19,35],[27,32],[35,36],[36,45],[30,52],[21,51]]),am);within(q,m,()=>{q.path(flow([[24,35],[27,42],[25,50]]),am[1]);q.ell(30,43,2,3,dk[2]);});});
  // head and its two busy moustaches
  for(const[x,y]of[[3,45],[3,49],[5,53]])p.line(9,49,x-(f&&y===49?1:0),y,'#e8c078');for(const[x,y]of[[8,57],[11,58],[5,56]])p.line(12,51,x,y+(f?-1:0),'#d0a058');
  over(p,q=>puff(q,loop([[7,45],[10,39],[17,38],[21,43],[20,50],[14,53],[8,50]]),ramp('#a87848')));
  p.line(10,40,5,36,br);p.line(12,39,9,33,br);
  eye(p,14,45,3.2,3.4,{rim:'#e8c890'});p.set(9,48,dk[0]);
  p.outline();
  for(let x=24;x<58;x++)if(x%9!==(f?3:0)&&!(p.get(x,3)>>>24))p.set(x,x>34&&x<43?4:3,x%9<5?'#bfe8ff':'#78bce4');
},mini(p,f){mini(p,1,3,['...qqqqqdqqqq','.......dd..ff','.........daf','..t.t...taad.t','..t.t.t..dAad','..AAAA.t.aad.t',
    '.AAAaaA.dAad','tAwkadadaad.t','.akkadaaad','t.aaaadad.t','...t.t..t','..t..t...t'],
    {a:'#c09a68',A:'#e8cc98',d:'#7a5438',f:'#f0e0c8',k:'#1c1626',w:'#ffffff',q:'#c8ecff',t:'#3a2820'},'tq',f&&{2:'........daf',3:'..t.t..taad.t',4:'..t.t.t.dAad',5:'..AAAA..aad.t',8:'takkadaaad',9:'..aaaadad.t',10:'..t..t..t'});},
  latin:'Aedes aegypti',size:'up to 8 mm',
  fact:'Hangs upside down under the surface, breathing through a snorkel on its tail. If your shadow passes over, it dives.'});

// ── mosquito: all legs, no manners ───────────────────────────
defBug('mosquitoad',{draw(p,f){
  const bk=ramp('#463c50'),rd=ramp('#cc2434'),wt='#f4f0f4',u=f?-3:0;
  // hair-thin black legs with white stockings
  const L=(q,pts,far)=>{leg(q,pts,bk,far?[.7,.4,.4]:[1.1,.6,.5,.4]);let n=0;for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<l;k++){if(i>1&&n++%8<3){const x=lerp(a[0],b[0],k/l),y=lerp(a[1],b[1],k/l);q.set(x,y,wt);}}}};
  p.at(0,f);
  L(p,[[24,27],[12,11],[3,33],[2,46-f]],1);L(p,[[29,30],[41,41],[41,57-f]],1);L(p,[[31,25],[41,6],[51,12],[56,3+u*.4]],1);
  // far wing
  over(p,q=>{const m=puff(q,loop([[30,20],[38,13+u],[49,11+u],[57,15+u],[54,20+u],[42,24]]),WING,{depth:3});within(q,m,()=>q.path(flow([[32,20],[44,16+u],[56,16+u]]),WING[0]));});
  // full tank
  const t=tube([[31,28],[39,34],[45,42],[47,51]],t=>3.4+Math.sin(Math.min(1,t*1.02)*2.9)*4.4);
  over(p,q=>{const S=(x,y)=>{const a=t.near(x,y),b=t.at(a);return[a,((x-b.x)*b.nx+(y-b.y)*b.ny)/b.r];},m=puff(q,t.out,(x,y)=>{const[a,s]=S(x,y);return a>.9||s<-.5?bk:rd;});
    within(q,m,()=>{[.2,.36,.52,.68,.84].forEach(u=>{const a=t.at(u),P=k=>[a.x+a.nx*a.r*k,a.y+a.ny*a.r*k];q.line(...P(-1.1),...P(-.55),wt);q.line(...P(-.4),...P(1),rd[1]);});q.line(37,38,39,42,rd[4]);q.set(38,38,'#ffe0d8');});});
  // near wing
  over(p,q=>{const m=puff(q,loop([[30,23],[40,20+u*.6],[52,22+u],[60,28+u],[57,32+u],[45,30+u*.4],[34,28]]),WING,{depth:3});within(q,m,()=>{q.path(flow([[32,24],[46,24+u*.8],[59,28+u]]),WING[0]);q.path(flow([[34,26],[46,28+u*.6],[56,30+u]]),WING[0]);});});
  // near legs behind the chest
  L(p,[[25,31],[16,41],[13,57-f]]);L(p,[[28,33],[31,45],[26,58-f]]);
  // hunched chest with a silver lyre on it
  over(p,q=>{const m=puff(q,loop([[19,22],[23,16],[30,16],[35,21],[35,28],[30,33],[23,32],[19,28]]),bk);within(q,m,()=>{q.path(flow([[25,16],[28,20],[27,26]]),wt);q.path(flow([[32,18],[31,22],[32,27]]),wt);q.rect(22,28,2,1,wt);q.rect(26,30,2,1,wt);});});
  over(p,q=>L(q,[[31,29],[47,9],[57,18],[60,7+u*.4]]));
  // needle and feelers
  over(p,q=>{q.limb([[14,32],[6,51]],1,.5,bk);q.line(6,52,5,54,rd[3]);});p.line(12,32,8,36,bk[3]);
  p.path(flow([[12,23],[7,19+f],[2,21+f]]),bk[3]);p.path(flow([[15,22],[12,15+f],[7,13+f]]),bk[3]);
  over(p,q=>puff(q,oval(15,27,5.6,5.4),bk));
  eye(p,14,27,3.8,4.2,{c:'#3a1424',lo:'#c03050',rim:'#8a3050'});p.set(19,23,wt);p.set(20,24,wt);
  p.outline();
},mini(p,f){mini(p,1,2,['...t...t...tt','..t.t.t.t.t..t','..t.t.t..tt..c','.tt.BBb..aaa','.cbbBbbbavvaa','.bbbbbbbaaaa',
    '.wkbbbbrr','.kkb.bRrrb','.tt.t.tRrrb','.t.t...trrb','tt.c...crbb','.t.t...t.bb','...t...t'],
    {b:'#463c50',B:'#8a7a98',r:'#cc2434',R:'#f06058',a:'#e8f2fa',v:'#b4c8dc',k:'#7a1c38',w:'#ffffff',t:'#1c1626',c:'#ffffff'},'tc',f&&{3:'.tt.BBb',4:'.cbbBbbbaaaaa',5:'.bbbbbbbavvvaa',6:'.wkbbbbrraaaa',11:'.t..t..t.bb',12:'....t.t'});},
  latin:'Aedes aegypti',size:'4–7 mm',
  fact:'Only the females bite. The name Aedes comes from the Greek for “unpleasant”.'});

// ── water boatman: right way up, thank you ───────────────────
defBug('boatman',{draw(p,f){
  const br=ramp('#6a4a2c'),ye=ramp('#e0b850'),lg=ramp('#d0a848'),dl=ramp('#a08040'),hr=['#f0e0a8','#c8a860'],o=f?4:0;
  p.at(0,f?1:0);
  over(p,q=>oar(q,[[34,24],[40,14],[29+o,4]],dl,['#c8b078','#a08850'],[2.2,1.7,1],4));
  leg(p,[[42,27],[52,20],[60,23]],dl,[1.5,1,.5]);
  // boat-shaped back with fine pinstripes
  const L=loop([[12,31],[17,24],[27,20],[39,23],[50,31],[59,43],[60,50],[53,51],[40,49],[27,46],[17,41]]);
  const m=puff(p,L,br,{depth:9,bias:.06});
  within(p,m,()=>{const ax=(t,n)=>[14+t*44-n*.42,30+t*20+n*.9];
    for(let i=0;i<6;i++){const t=.06+i*.055;p.path(flow([ax(t,-11),ax(t+.05,-3),ax(t+.05,4),ax(t,12)]),ye[i%2?2:3]);}
    p.path(flow([ax(.42,-13),ax(.47,0),ax(.42,13)]),br[0]);p.path([ax(.44,-5),ax(.6,1.5),ax(.43,8)],br[0]);
    for(let i=0;i<11;i++){const t=.5+i*.045,w=i%2?1:-1;for(const[a,b]of[[-10,-6],[-4,1],[3,8]])p.line(...ax(t+w*.01,a),...ax(t-w*.012,b),ye[2]);}
    p.path(flow([ax(.6,1.5),ax(.8,2.5),ax(1.05,3)]),br[0]);p.path(flow([[15,40],[28,46],[42,49],[54,51]]),'#d8ecf8');p.path(flow([[17,41.5],[28,47],[42,50]]),'#ffffff');});
  over(p,q=>{leg(q,[[40,45],[45,53],[42,59]],lg,[1.8,1.2,.6]);});
  // near oar
  over(p,q=>oar(q,[[31,42],[29,52],[12-o*.6,56-o]],lg,hr,[2.6,1.9,1.2],4.4));
  // wide face, wine-dark eyes, two little scoops for sieving pond soup
  over(p,q=>{const h=puff(q,loop([[4,37],[6,30],[11,25],[17,25],[19,31],[18,39],[13,44],[7,43]]),ye);within(q,h,()=>{for(let i=0;i<3;i++)q.line(7+i*2,41+i,12+i*2,40+i,ye[1]);});});
  p.poly([[10,25],[15,24],[17,28],[12,29]],'#4a1c24');p.set(12,26,'#fff');eye(p,13,35,3.6,4,{c:'#4a1820',lo:'#a84050'});
  over(p,q=>{leg(q,[[15,43],[10,48],[5,46-f]],lg,[1.6,1.6,1.2]);});for(const x of[4,6,8])p.line(x,46-f,x-1,43-f,hr[0]);
  p.outline();
},mini(p,f){mini(p,1,3,['.....LL','.....LlL','..YY..Ll...tt','.YkkYBlBB.t','.YYybBybBb','.wkyybybybyb',
    '.kkyybybybybb','.yyyybybybybbb','.t.yybybybbbb','..t..lbbybbb','.LLLll...t','..LLL...t'],
    {b:'#6a4a2c',B:'#9a7048',y:'#e8c058',Y:'#f8e090',l:'#d0a848',L:'#f0e0a8',k:'#4a1820',w:'#ffffff',t:'#4a3418'},'t',f&&{0:'.',1:'........LL',2:'..YY..lLLL.tt',3:'.YkkYBlLL.t',9:'..t.l.bbybbb',10:'...LlL...t',11:'...LLL...t'});},
  latin:'Corixa punctata',size:'12–14 mm',
  fact:'Its 2 mm cousin is the loudest animal on Earth for its size. Please do not ask what it plays.'});

// ── great diving beetle: scuba, going down ───────────────────
defBug('diver',{draw(p,f){
  const el=ramp('#3f5638'),ye=ramp('#e8ac34'),lg=ramp('#d88a30'),dl=ramp('#9a6030'),hr=['#f0d090','#c89850'],o=f?4:0;
  p.at(0,f?1:0);
  over(p,q=>oar(q,[[37,24],[38,12],[24+o,5]],dl,['#c8a468','#a07c48'],[2.4,1.8,1.1],4));
  leg(p,[[22,30],[13,25],[7,27]],dl,[1.8,1.3,.7]);leg(p,[[28,26],[22,17],[15,17]],dl,[1.6,1.2,.6]);
  // streamlined wing cases, gold piping
  const L=loop([[21,35],[27,25],[38,18],[49,13],[57,13],[59,20],[55,32],[48,42],[37,49],[28,48],[22,42]]);
  const m=puff(p,L,el,{depth:13});
  within(p,m,()=>{p.path([...L,L[0]],ye[3],3);p.path(flow([[23,40],[34,31],[47,20],[59,13]]),el[0]);p.path(flow([[23,39],[34,30],[46,19.5],[57,12]]),el[4]);for(const k of[5,10])p.path(flow([[27+k*.4,42+k*.35],[38+k*.6,34+k*.6],[50+k*.4,22+k*.7]]),el[1]);p.path(flow([[29,29],[36,23],[45,18]]),'#d0f0c0');p.path(flow([[30,29],[36,24],[42,20.5]]),'#ffffff');});
  // breath of silver air at the tail
  over(p,q=>{q.ball(58,12,3.2,3.2,['#6a9ac8','#98c8e8','#c8e8f8','#f0fcff','#ffffff']);});
  over(p,q=>{leg(q,[[33,47],[33,54],[27,59]],lg,[1.9,1.4,.7]);});
  over(p,q=>oar(q,[[41,43],[48,49],[58-o*.6,53+o*.6]],lg,hr,[2.9,2.1,1.3],4.6));
  // collar framed in gold
  over(p,q=>{const T=loop([[12,38],[17,30],[23,25],[28,28],[29,38],[27,47],[22,51],[15,46]]);const t=puff(q,T,el);within(q,t,()=>{q.path([...T,T[0]],ye[2],2.4);});});
  over(p,q=>{leg(q,[[22,48],[15,53],[8,52]],lg,[2,1.5,1]);q.ell(8,52,1.8,1.6,lg[3]);});
  over(p,q=>{const h=puff(q,loop([[5,43],[8,37],[14,35],[19,39],[20,46],[15,51],[8,50]]),el);within(q,h,()=>{q.line(6,49,12,50,ye[3],2);q.line(9,39,13,37,el[4]);});});
  p.path(flow([[8,38],[4,33],[4,27+f]]),ye[2]);p.path(flow([[11,36],[10,30],[13,25+f]]),ye[1]);
  eye(p,13,43,3,3.2,{rim:ye[3]});
  p.outline();
  p.at(0,0);for(const[x,y,r]of[[52,5,1.5],[61,4,1]]){p.ring(x,y-f,r,r,'#a8dcf8');p.set(x-1,y-1-f,'#ffffff');}
},mini(p,f){mini(p,1,3,['......LL...qq','.....LlL.yyqq','......lyyGgy','..tt..yGGggy','....tyGggggy','...yygggggy',
    '..gyggggggy','.ygggyggyl','.wkggyyy.lL','.kkgy..t.LlL','.yy.t...t.LL','...t'],
    {g:'#3f5638',G:'#88b068',y:'#e8ac34',l:'#d88a30',L:'#f0d090',k:'#1c1626',w:'#ffffff',q:'#d8f0ff',t:'#4a2c18'},'t',f&&{0:'...........qq',1:'....LL...yyqq',2:'...LLllyyGgy',6:'..gyggggggylL',7:'.ygggyggylLlL',8:'.wkggyyy...L',9:'.kkgy..t',10:'.yy.t..t'});},
  latin:'Dytiscus marginalis',size:'27–35 mm',
  fact:'Goes diving with a bubble of air tucked under its wing cases. Its babies are called water tigers, and they earn it.'});

// ── whirligig: polished, dizzy, four-eyed ────────────────────
defBug('whirligig',{draw(p,f){
  const bk=['#12121e','#232a44','#3a4a70','#6888b0','#b8dcf0'],lg=ramp('#d8903c'),dl=ramp('#9a6838');
  p.at(0,f);
  leg(p,[[24,30],[12,22],[5,25]],dl,[1.6,1.2,.7]);
  const L=loop([[10,40],[14,31],[23,23],[36,20],[49,25],[58,35],[61,43],[53,49],[39,52],[23,51],[13,47]]);
  const m=puff(p,L,bk,{depth:18,bias:.1});
  within(p,m,()=>{
    p.path(flow([[24,24],[27,34],[26,43],[22,52]]),bk[0]);p.path(flow([[25,24],[28,34],[27,43],[23,52]]),bk[3]);
    p.path(flow([[27,29],[39,27],[51,32],[61,42]]),bk[0]);for(const k of[6,11,16])p.path(flow([[29,30+k],[40,29+k],[50,33+k*.8]]).filter((q,i)=>i%2),bk[1]);
    // oil-on-water sheen
    p.path(flow([[31,40],[42,40],[53,43]]),'#6a50a8',2);p.path(flow([[31,43],[42,43.5],[52,46]]),'#2f8a8a',1.6);p.path(flow([[33,46],[42,46.5],[50,48]]),'#b08038');
    p.ell(36,24,6,1.4,'#ffffff');p.ell(44,25.5,1.6,.6,'#ffffff');p.ell(19,30,2,1.2,'#dff4ff');});
  // stubby outboard paddles
  over(p,q=>{oar(q,[[34,50],[38,54],[45,57]],lg,['#f0c880','#c89048'],[2,1.6,1],2);oar(q,[[45,49],[51,52],[58,53]],lg,['#f0c880','#c89048'],[2,1.6,1],2);});
  // long grabbing arm
  over(p,q=>leg(q,[[22,48],[13,54],[4,52-f],[2,49-f]],lg,[2,1.5,.9,.5]));
  // head with a waterline: one eye for the sky, one for the deep
  over(p,q=>{const h=puff(q,loop([[4,39],[7,33],[13,30],[19,33],[21,41],[17,48],[9,48],[5,45]]),bk,{bias:.05});within(q,h,()=>{q.path(flow([[3,41],[10,41.5],[21,40]]),lg[3]);q.path(flow([[3,42],[10,42.5],[21,41]]),lg[1]);});});
  p.path([[6,35],[3,32],[2,34]],bk[2]);
  eye(p,12,36.5,3.2,2.8,{c:'#1c1626',rim:'#e8e4f0',lo:'#5a4a90'});eye(p,11.5,45.5,2.4,1.7,{c:'#1c1626',rim:'#a8c8e0',lo:'#5a4a90'});
  p.outline();
  // rings on the water
  p.at(0,0);const R=(cx,cy,rx,ry,a0,a1,c)=>{for(let a=a0;a<a1;a+=.03){const x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;if(!(p.get(x,y)>>>24))p.set(x,y,c);}};
  const s=f?.35:0;R(33,45,29,14,.35+s,1.25+s,'#bfe8ff');R(33,45,29,14,1.6+s,2.5+s,'#78bce4');R(33,45,29,14.8,.35+s,1.25+s,'#78bce4');
  R(35,38,26,25,-1.75+s,-.65+s,'#bfe8ff');R(35,38,26,25.8,-1.6+s,-.8+s,'#78bce4');R(33,40,29,33,-2.45+s,-2+s,'#e4f6ff');
},mini(p,f){mini(p,1,3,['...qqqqq','..q','.....HHHBB','...HHBwwwBBb','..cBbBBBBBBBb','.wkcbBpppppBbb',
    '.lllbBggggggbb','.wkcbbbbbbbbb','..bbbbbbbbb..q','.t..t...t...q','t..t...t..qq','.....qqqqq'],
    {b:'#232a44',B:'#4a5e8a',H:'#b8dcf0',p:'#7a5cc0',g:'#34a0a0',l:'#d8903c',k:'#14101c',w:'#ffffff',c:'#e8e4f0',q:'#e4f6ff',t:'#6a4018'},'tq',f&&{0:'.......qqqq',1:'...........q',2:'.....HHHBB..q',8:'..bbbbbbbbb',9:'q.t.t...t',10:'.q.t.....t',11:'..qqqqq'});},
  latin:'Gyrinus natator',size:'5–7 mm',
  fact:'Each eye is split in two: one half watches the sky, the other half watches underwater. Glasses are a nightmare.'});
})();
