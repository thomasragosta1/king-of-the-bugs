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
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x-p.ox,Y=y-p.oy;if(!p._inPoly(pts,X+.01,Y+.01))continue;let best=1e9;
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){const ax=pts[j][0],ay=pts[j][1],bx=pts[i][0]-ax,by=pts[i][1]-ay,t=clamp(((X-ax)*bx+(Y-ay)*by)/(bx*bx+by*by||1),0,1);best=Math.min(best,Math.hypot(X-ax-bx*t,Y-ay-by*t));}
    m[y*W+x]=1;d[y*W+x]=best+.3;D=Math.max(D,best+.3);}
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);
  for(let k=0;k<2;k++){const g=h.slice();for(let y=Math.max(1,y0);y<Math.min(H-1,y1+1);y++)for(let x=Math.max(1,x0);x<Math.min(W-1,x1+1);x++){const i=y*W+x;if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=g;}
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!m[i])continue;const at=(a,b)=>a<0||b<0||a>=W||b>=H?0:h[b*W+a];
    const gx=(at(x-1,y)-at(x+1,y))/2,gy=(at(x,y-1)-at(x,y+1))/2,n=Math.hypot(gx,gy,1);
    let v=((gx*lx+gy*ly+lz)/n)*.5+.5;v=clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1);v=v*(1-(o.amb||0))+(o.amb||0);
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
  const near=(x,y)=>{let d=1e9,t=0;for(let i=0;i<c.length;i++){const q=Math.hypot(x-c[i][0],y-c[i][1]);if(q<d){d=q;t=L[i]/T;}}return t;};
  return{out:[...a,...cap(c.length-1,1),...b,...cap(0,-1)],at,near,len:T};};
/** Segment rings across a tube at each t. bow>0 bulges them toward the end. */
const rings=(p,m,tb,ts,c,bow=1)=>within(p,m,()=>ts.forEach(t=>{const q=tb.at(t),dx=q.ny*bow,dy=-q.nx*bow;p.curve(q.x+q.nx*q.r*1.1,q.y+q.ny*q.r*1.1,q.x+dx*2,q.y+dy*2,q.x-q.nx*q.r*1.1,q.y-q.ny*q.r*1.1,c);}));
/** Hand-picked ramps where the automatic one would go muddy. */
const WHITE=['#86809a','#b4aec0','#dad6de','#f2f0f0','#ffffff'],WING=['#8fa6c0','#b4c8dc','#d4e4f0','#e8f2fa','#f8fcff'];
/** 16×16 minis: text rows placed at x,y, then one outline. */
const mini=(p,x,y,rows,pal)=>{p.sprite(x,y,rows,pal);p.outline('auto',{k:.3});};

// ── pillbug ──────────────────────────────────────────────────
/** The roly-poly, shared so other forms of him keep the same body and face.
 *  o:{plate, rim, skin, leg} colours. deco(p) runs before the outline. Leaves the sprite un-outlined. */
function pillbugBody(p,f,o={}){
  const plate=ramp(o.plate||'#6b7f9e'),rim=o.rim||'#b4c2d4',skin=ramp(o.skin||'#93a2b8'),lg=ramp(o.leg||'#a8a4a8');
  p.at(0,f);
  // far legs, then the seven little legs on this side
  for(let i=0;i<6;i++)leg(p,[[22.5+i*5,49],[21.5+i*5,56-f]],ramp(mixHex(o.leg||'#a8a4a8','#40384c',.55)),[.6,.5]);
  for(let i=0;i<7;i++){const x=20+i*5,s=i%2?f:0;leg(p,[[x,50],[x-2+s,54],[x-2+s,58-f]],lg,[1,.7,.4]);}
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
  p.set(9,48,skin[4]);p.line(8,50,11,51,skin[0]);
  return{m,plate,rim,skin};
}
defBug('pillbug',{draw(p,f){pillbugBody(p,f);p.outline();},latin:'Armadillidium vulgare',size:'10–18 mm',fact:'x'});

// ── stag beetle: reared up, antlers open ─────────────────────
defBug('stag',{draw(p,f){
  const dk=ramp('#3a2a34'),ely=ramp('#8a3a1e'),jaw=ramp('#a04420'),lg=ramp('#33262c');
  p.at(0,f);
  // far legs
  leg(p,[[24,38],[12,38],[7,46],[5,49]],lg,[1.8,1.2,.7,.5]);leg(p,[[36,46],[27,50],[22,57-f]],lg,[1.8,1.1,.6]);leg(p,[[46,50],[44,56],[40,58-f]],lg,[1.6,1,.6]);
  // far antler
  const o=f?1:0;
  over(p,q=>{q.limb(flow([[20,24],[27,18],[29-o,10],[22-o,3]]),2.7,1,jaw);q.limb([[27,16],[21,13]],1.4,.5,jaw);q.limb([[27-o,7],[31-o,3]],1.1,.5,jaw);});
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
},latin:'Lucanus cervus',size:'35–75 mm',fact:'x'});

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
},latin:'Coccinella septempunctata',size:'5–8 mm',fact:'x'});

// ── bumblebee ────────────────────────────────────────────────
defBug('bee',{draw(p,f){
  const bk=ramp('#3a3240'),yl=ramp('#f4b81c'),wt=WHITE,lg=ramp('#2c2430'),w=WING;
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
  p.path([[9,27],[5,21+f],[1,23+f]],bk[3],1);p.path([[14,25],[12,18+f],[7,16+f]],bk[3],1);
  eye(p,14,34,3,4.4,{rim:'#6a5a78',lo:'#5a4a80'});p.set(7,38,bk[4]);p.line(8,43,11,43,'#c8a0a8');
  p.outline();
},latin:'Bombus terrestris',size:'11–22 mm',fact:'x'});

// ── firefly: hovering upright, lantern first ─────────────────
defBug('firefly',{draw(p,f){
  const br=ramp('#4a3230'),pk=ramp('#f08a6a'),yl=ramp('#f0c848'),lg=ramp('#3a2a2c'),lit=f?['#c8d828','#ecf850','#fbffa0','#ffffd8','#ffffff']:['#8aa018','#b8d028','#e2f048','#f6ff90','#ffffd8'];
  p.at(0,f?-1:0);
  const u=f?3:0;
  const case_=(q,pts)=>{const m=puff(q,loop(pts),br);const e=loop(pts);within(q,m,()=>q.path([...e,e[0]],yl[3]));return m;};
  // far side: wing case and wing
  over(p,q=>{const m=puff(q,loop([[29,22],[29,11+u],[36,3+u],[42,5+u],[42,14+u],[35,23]]),WING);case_(q,[[25,20],[17,11+u],[16,3+u],[23,2+u],[30,10+u],[31,20]]);});
  // near wing, then the abdomen in front of it
  over(p,q=>{const m=puff(q,loop([[31,25],[43,18+u],[57,18+u],[62,24+u],[54,30+u],[40,31]]),WING,{depth:4});within(q,m,()=>{q.path(flow([[33,26],[46,23+u],[59,23+u]]),WING[0]);q.line(44,24+u,54,28+u,WING[0]);});});
  over(p,q=>case_(q,[[29,22],[35,11+u],[46,4+u],[56,4+u],[56,10+u],[48,18+u],[36,26]]));
  const ab=tube([[27,27],[36,33],[40,43],[35,53]],t=>6.5+Math.sin(t*2.6)*2.2-t*1.6);
  over(p,q=>{const m=puff(q,ab.out,(x,y)=>ab.near(x,y)>.52?lit:br,{depth:7});rings(q,m,ab,[.2,.36],br[0]);rings(q,m,ab,[.52],'#5a5010');rings(q,m,ab,[.68,.84],lit[1]);});
  // legs
  over(p,q=>{leg(q,[[22,33],[15,39],[17,45]],lg,[1.5,1,.5]);leg(q,[[25,35],[20,43],[24,48]],lg,[1.5,1,.5]);leg(q,[[29,37],[27,46],[31,51]],lg,[1.5,1,.5]);});
  // head hiding under its pink shield
  over(p,q=>puff(q,oval(14,29,6,5.6),br));
  over(p,q=>{const e=loop([[9,24],[13,16],[22,13],[31,17],[33,25],[27,30],[17,27]]);const m=puff(q,e,(x,y)=>Math.hypot((x-22)/5,(y-21)/5)<1?br:pk,{depth:8});within(q,m,()=>q.path([...e,e[0]],yl[3]));});
  p.path(flow([[10,27],[5,21+f],[4,13+f]]),br[2]);p.path(flow([[8,29],[3,26+f],[1,19+f]]),br[1]);
  eye(p,12,30,3.4,3.6,{rim:br[3]});
  p.outline();
  // glow: a loose ring of sparks around the lantern
  p.at(0,f?-1:0);const R=f?13:11;for(let i=0;i<16;i++){const a=i/16*Math.PI*2+(f?.2:0),r=R+(i%2?2:0),x=37+Math.cos(a)*r,y=48+Math.sin(a)*r*.9;if(y<60&&!(p.get(x,y)>>>24))p.set(x,y,i%2?'#e8f860':'#fcffc0');}
},latin:'Photinus pyralis',size:'9–15 mm',fact:'x'});

// ── ambush bug: a boxer in a flower ──────────────────────────
defBug('ambush',{draw(p,f){
  const yl=ramp('#ecd038'),gn=ramp('#b4be3c'),br=ramp('#7a4422');
  p.at(0,f);
  // far hugging arm, thrown up and hooked
  over(p,q=>{q.limb([[22,28],[15,20]],2,3.6,gn);q.limb([[15,20],[8,15-f]],4,2.6,gn);q.limb(flow([[8,14-f],[3,18-f],[6,24-f]]),1.6,.5,br);});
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
  over(p,q=>{q.limb([[25,40],[20,46]],2.6,3.6,gn);q.limb([[20,47],[9,51]],5.2,3.2,gn);q.limb(flow([[8,51],[2,46-f],[5,39-f]]),2,.5,br);for(const x of[11,14,17])q.set(x,47,br[1]);q.line(12,46.5,17,44,gn[4]);});
  p.outline();
},latin:'Phymata americana',size:'8–12 mm',fact:'x'});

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
},latin:'Chinavia hilaris',size:'13–19 mm',fact:'x'});

// ── earthworm: up out of the soil to see what is going on ────
defBug('worm',{draw(p,f){
  const pk=ramp('#d8786a'),sd=ramp('#f0a070'),so=ramp('#7a4e30');
  p.at(0,0);
  // tail end, already back underground on the other side
  const tl=tube([[10,57],[9,49+f],[14,45+f],[21,48],[24,57]],t=>2.2+t*2);
  over(p,q=>{const m=puff(q,tl.out,pk);rings(q,m,tl,[.2,.35,.5,.65,.8],pk[1]);});
  const b=tube([[47,56],[55,46],[53,35+f],[42,31+f],[31,33+f],[24,27+f],[22,17+f],[13,11+f]],t=>t>.93?5.6-(t-.93)*26:5.7);
  over(p,q=>{const m=puff(q,b.out,(x,y)=>{const t=b.near(x,y);return t>.5&&t<.66?sd:pk;},{depth:6});
    rings(q,m,b,[.06,.12,.18,.24,.3,.36,.42,.72,.78,.84],pk[1],.8);rings(q,m,b,[.495,.665],pk[0],.8);});
  // face at the pointed end
  eye(p,16,11+f,1.7,2);p.path([[8,14+f],[11,16+f],[14,15+f]],pk[0]);p.set(19,14+f,'#f8b0a0');p.set(20,14+f,'#f8b0a0');
  // soil
  over(p,q=>{puff(q,loop([[3,58],[8,54],[15,55],[24,52],[34,54],[43,50],[53,51],[60,55],[62,59],[32,60]]),so,{depth:6});
    for(const[x,y]of[[12,57],[20,56],[29,57],[38,55],[47,54],[55,56]]){q.set(x,y,so[4]);q.set(x+1,y,so[3]);q.set(x+1,y+1,so[1]);}});
  p.ball(33,48+f,1.6,1.2,so);p.ball(61,48,1.4,1.2,so);
  p.outline();
},latin:'Lumbricus terrestris',size:'9–30 cm',fact:'x'});

// ── field cricket: all thigh ─────────────────────────────────
defBug('cricket',{draw(p,f){
  const bk=ramp('#5a3a2c'),dk=ramp('#3c2a2c'),wg=ramp('#8a5a30'),lg=ramp('#6a4430');
  p.at(0,f);
  // far legs
  leg(p,[[38,42],[44,24],[52,40],[54,56-f]],dk,[2.6,1.6,1,.6]);leg(p,[[22,46],[14,49],[10,57-f]],dk,[1.4,1,.6]);leg(p,[[31,48],[27,53],[25,57-f]],dk,[1.4,1,.6]);
  // tail feelers
  p.path(flow([[54,46],[59,42],[62,36]]),bk[2]);p.path(flow([[54,47],[60,46],[62,43]]),bk[3]);
  // belly, then wings folded over it (lifted when it sings)
  const m=puff(p,loop([[26,36],[38,36],[50,41],[57,47],[52,52],[40,53],[27,51]]),dk);within(p,m,()=>{for(let i=0;i<5;i++)p.curve(35+i*4.5,44,38+i*4.5,48,35+i*4.5,54,dk[4]);});
  over(p,q=>{const w=puff(q,loop(f?[[26,30],[34,24],[46,24],[57,28],[59,32],[48,37],[36,42],[27,43]]:[[26,30],[35,27],[47,31],[57,39],[59,45],[50,45],[37,45],[27,45]]),wg);
    within(q,w,()=>{if(f){q.path(flow([[28,38],[40,33],[57,31]]),wg[0]);q.line(36,28,42,35,wg[1]);q.line(43,26,47,33,wg[1]);q.line(49,27,51,32,wg[1]);}else{q.path(flow([[28,39],[42,38],[57,43]]),wg[0]);q.line(36,30,41,37,wg[1]);q.line(42,30,46,38,wg[1]);q.line(48,33,50,40,wg[1]);}q.ell(29,33,2,3,'#f0c060');});});
  // near front legs
  over(p,q=>{leg(q,[[23,47],[17,52],[16,58-f]],lg,[1.9,1.4,.7]);leg(q,[[30,49],[34,54],[31,58-f]],lg,[1.9,1.3,.7]);});
  // collar and big round head
  over(p,q=>{const c=puff(q,loop([[19,32],[24,26],[31,27],[33,36],[31,46],[23,49],[19,42]]),bk);within(q,c,()=>q.line(25,29,29,29,bk[4]));});
  over(p,q=>{const h=puff(q,loop([[5,38],[7,30],[14,26],[21,29],[24,37],[22,46],[15,51],[9,48]]),dk,{bias:.04});within(q,h,()=>{q.path(flow([[8,34],[13,30],[19,31]]),'#c89060');q.ell(9,47,2.4,2.4,bk[3]);q.line(7,44,12,45,dk[0]);});q.ell(11,51,1,1.4,bk[3]);});
  // antennae longer than the bug
  p.path(flow([[10,30],[9,16+f],[22,6+f],[40,5+f],[56,12+f]],10),bk[2]);p.path(flow([[8,33],[2,20+f],[6,9+f],[16,3+f]],10),bk[3]);
  eye(p,15,37,3,3.6,{rim:bk[3]});
  // the leg
  over(p,q=>{const t=puff(q,loop([[37,49],[37,41],[42,29],[49,17],[53,17],[53,24],[48,37],[43,48]]),lg);within(q,t,()=>{for(let i=0;i<5;i++)q.line(41+i*2,42-i*5,44+i*2,41-i*5,lg[1]);});leg(q,[[52,19],[57,40],[59,57-f]],lg,[1.8,1.3,1]);q.limb([[59,58-f],[55,58-f]],.8,.5,lg);
    for(const y of[34,40,46]){q.set(58+(y-34)/8,y,lg[4]);q.set(59+(y-34)/8,y-1,lg[4]);}});
  p.outline();
},latin:'Gryllus pennsylvanicus',size:'15–25 mm',fact:'x'});

// ── ladybug larva: a very small alligator ────────────────────
defBug('ladylarva',{draw(p,f){
  const b=ramp('#4c566e'),or=ramp('#f08020'),bk=ramp('#30303e');
  p.at(0,f);
  leg(p,[[18,46],[10,44],[5,51]],bk,[1.4,1,.6]);leg(p,[[25,46],[18,48],[13,57-f]],bk,[1.4,1,.6]);
  const t=tube([[57,55],[57,46],[50,38],[40,35],[29,37],[18,40]],t=>2.5+Math.sin(Math.min(1,t*1.12)*2.7)*7);
  const segs=[.1,.19,.28,.37,.46,.55,.65,.76,.87];
  const m=puff(p,t.out,(x,y)=>{const u=t.near(x,y);return (u>.55&&u<.65)||(u>.19&&u<.28)?or:b;},{depth:9});
  rings(p,m,t,segs,b[0],-1);
  // rows of bristly warts
  segs.forEach((s,i)=>{const u=s+.045,q=t.at(u),k=u>.55&&u<.65||u>.19&&u<.28?or:bk;for(const side of[1,.35,-.35]){const x=q.x+q.nx*q.r*side*(side===1?1:1),y=q.y+q.ny*q.r*side;if(side===1||side===.35||1){p.ell(x,y,1,1,k[2]);p.set(x-.5,y-1,k[4]);}}
    p.set(q.x+q.nx*(q.r+2.4),q.y+q.ny*(q.r+2.4),bk[1]);p.set(q.x+q.nx*(q.r+1.4),q.y+q.ny*(q.r+1.4),bk[1]);});
  // three pairs of long legs, all at the front
  over(p,q=>{leg(q,[[19,46],[14,52],[8,58-f]],bk,[1.8,1.3,.7]);leg(q,[[27,46],[25,53],[21,58-f]],bk,[1.8,1.3,.7]);leg(q,[[34,45],[37,52],[34,58-f]],bk,[1.8,1.3,.7]);});
  // head
  over(p,q=>{puff(q,loop([[5,37],[9,32],[16,32],[20,37],[18,44],[11,46],[6,43]]),bk,{bias:.02});});
  p.path([[6,43],[3,45],[5,47]],'#c08048');p.path([[9,45],[8,48],[6,48]],'#c08048');p.line(9,33,6,29+f,bk[3]);
  eye(p,11,39,2.6,3,{rim:'#8a94ac'});
  p.outline();
},latin:'Coccinella septempunctata',size:'up to 8 mm',fact:'x'});
})();
