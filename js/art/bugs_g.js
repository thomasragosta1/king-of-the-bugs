'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_g.js — bug sprites you can only meet at the end of a line:
// tiger beetle, fairy shrimp, water flea, horseshoe crab.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── tools (the same ones the other bug files use) ─────────────
/** Draw a body part on its own layer with its own dark edge, then lay it on the bug. o:{k: how dark, line: fixed colour or null} */
function part(p,fn,o={}){const q=new Px(64,64);fn(q);q.at(0,0).unclip();if(o.line!==null)q.outline(o.line||'auto',{k:o.k||.3});p.stamp(q,0,0);return q;}
/** Round off a polygon (Catmull-Rom). */
function soft(P,n=5){const o=[],N=P.length;for(let i=0;i<N;i++){const a=P[(i+N-1)%N],b=P[i],c=P[(i+1)%N],d=P[(i+2)%N];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)]);}}return o;}
/** Smooth open line through a few points: seams, guts, feelers. */
function flow(P,n=6){const e=[P[0],...P,P[P.length-1]],o=[];for(let i=1;i<e.length-2;i++){const a=e[i-1],b=e[i],c=e[i+1],d=e[i+2];for(let k=0;k<n;k++){const t=k/n,F=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([F(0),F(1)]);}}o.push(P[P.length-1]);return o;}
/** Point at t (0..1) along a dense line. */
const along=(q,t)=>{const f=clamp(t,0,1)*(q.length-1),i=Math.min(q.length-2,Math.floor(f)),u=f-i;return[lerp(q[i][0],q[i+1][0],u),lerp(q[i][1],q[i+1][1],u)];};
/** Fill any outline as one softly inflated, lit volume. o:{depth: px from the edge until it is flat, bias: darker overall, amb, light, dither}. detail() paints inside it only. */
function puff(q,P,r,o={},detail){
  if(typeof r==='string')r=ramp(r);
  const W=q.w,H=q.h,m=new Uint8Array(W*H),d=new Float32Array(W*H),n=P.length;let D=0;
  const xs=P.map(v=>v[0]),ys=P.map(v=>v[1]),x0=Math.max(1,Math.floor(Math.min(...xs))-1),x1=Math.min(W-2,Math.ceil(Math.max(...xs))+1),y0=Math.max(1,Math.floor(Math.min(...ys))-1),y1=Math.min(H-2,Math.ceil(Math.max(...ys))+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!q._inPoly(P,x+.01,y+.01))continue;let best=1e9;
    for(let i=0,j=n-1;i<n;j=i++){const ax=P[j][0],ay=P[j][1],bx=P[i][0]-ax,by=P[i][1]-ay,t=clamp(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1),0,1),ex=x-ax-bx*t,ey=y-ay-by*t,e=ex*ex+ey*ey;if(e<best)best=e;}
    best=Math.sqrt(best)+.3;m[y*W+x]=1;d[y*W+x]=best;if(best>D)D=best;}
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);
  for(let k=0;k<2;k++){const g=h.slice();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=g;}
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!m[i])continue;const gx=(h[i-1]-h[i+1])/2,gy=(h[i-W]-h[i+W])/2,N=Math.sqrt(gx*gx+gy*gy+1);
    let v=((gx*lx+gy*ly+lz)/N)*.5+.5;v=clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1);v=v*(1-(o.amb||0))+(o.amb||0);q.set(x,y,q._tone(typeof r==='function'?r(x,y):r,v*.98,x,y,o.dither||0));}
  if(detail){const was=q.clipTo;q.clipTo=m;detail(q);q.clipTo=was;}
  return m;}
/** A puff on its own layer with its own outline: the usual way to add a body part. */
function lump(p,P,r,o={},detail){return part(p,q=>puff(q,o.sharp?P:soft(P),r,o,detail),o);}
/** Jointed leg. pts hip to toe, w = radius at each joint. */
function leg(p,pts,r,w=[1.6,1.1,.6,.4],o={}){part(p,q=>{for(let i=pts.length-1;i>0;i--)q.limb([pts[i-1],pts[i]],w[Math.min(i-1,w.length-1)],w[Math.min(i,w.length-1)],r);},o);}
/** 16×16 walker: hand-placed rows, then an outline. */
function mini(p,rows,pal,o={}){p.sprite(o.x||0,o.y||0,rows,pal);p.outline(o.line||'auto',{k:o.k||.32});}

/** A hard shell seen from above and in front: a height map, walked column by column from the near side to the far side.
 *  z(u,v) = height, or null outside; u runs from nose (-1) to tail, v from the far side (-1) to the near side (1).
 *  o:{x,y: where the middle sits, S: size, bias: darker overall, lift(u,v): extra light} */
const VIEW={c:Math.cos(.54),s:Math.sin(.54),t:Math.sin(.88),k:Math.cos(.88)};
const seen=(o,u,v,z)=>[o.x+o.S*(u*VIEW.c+v*VIEW.s),o.y+o.S*(-(u*VIEW.s-v*VIEW.c)*VIEW.t-z*VIEW.k)];
function shell(p,o,z,r){const{c,s,t,k}=VIEW,e=.02,T=new Int8Array(4096).fill(-1);
  for(let x=0;x<64;x++){let top=99,was=false;const X=(x-o.x)/o.S;
    for(let v=1.3;v>-1.3;v-=.012){const u=(X-v*s)/c,h=z(u,v);if(h===null){was=false;continue;}
      const y=Math.round(seen(o,u,v,h)[1]);if(!was){was=true;if(top>y+1)top=y+1;}
      const zu=((z(u+e,v)??h)-(z(u-e,v)??h))/e/2,zv=((z(u,v+e)??h)-(z(u,v-e)??h))/e/2,n=Math.hypot(zu,zv,1),dp=-zu*s+zv*c,
        nx=(-zu*c-zv*s)/n,ny=(k+dp*t)/n,nz=(t-dp*k)/n,q=clamp(((nx*-.5+ny*.7+nz*.51)*.5+.5-.18-(o.bias||0)+(o.lift?o.lift(u,v):0))/.8,0,.98);
      while(top>y)if(--top>=0&&top<64)T[top*64+x]=Math.floor(q*r.length);}}
  T.slice().forEach((v,i,A)=>{if(v<0)return;const n=[-65,-64,-63,-1,1,63,64,65].map(j=>A[i+j]).filter(w=>w>=0),same=n.filter(w=>w===v).length;
    if(same<3){n.sort((a,b)=>a-b);v=n[n.length>>1];}p.set(i%64,i>>6,r[v]);});}

// Tiger beetle: an emerald on copper stilts, already late for something.
defBug('tigerbeetle',{latin:'Cicindela campestris',size:'12–15 mm',
  fact:'Runs so fast that its eyes cannot keep up. It goes blind for a moment, stops to look around, then sprints again.',
  draw(p,f){
    const g=['#06343c','#0a5a4a','#109058','#2cc874','#a8ffc0'],c=['#5a201c','#a0482a','#dc7c38','#ffbc68'],far=['#3c1a26','#743428','#a4583a'],jw=['#a87444','#f4d8a0','#fff8dc'],cr='#fff2c4',d=f?1:0,W=[1.3,.8,.4,.2];
    // six legs, three down and three in the air, then the other way around
    for(const q of f?[[[25,34],[16,44],[8,54],[3,56]],[[35,33],[42,42],[41,49],[45,51]],[[46,29],[55,36],[59,49],[62,57]]]
              :[[[27,34],[23,44],[29,49],[33,48]],[[36,33],[34,45],[31,55],[28,57]],[[46,29],[53,38],[49,47],[53,50]]])leg(p,q,far,W);
    p.at(0,d);
    leg(p,flow([[13,25],[10,15],[4,9]]),far,[.5,.3]);                                    // far feeler
    // wing cases: seam, shine, cream spots
    lump(p,[[26,22],[36,14],[47,9],[56,9],[61,12],[59,20],[52,28],[42,33],[32,35],[26,31]],g,{depth:9,bias:.17},q=>{
      q.path(flow([[25,27],[38,18.5],[61,11]]),g[0]);q.path(flow([[27,27],[39,19.5],[59,13]]),g[3]);q.path(flow([[31,19],[38,14.5],[46,11]]),g[4]);q.path(flow([[33,25.4],[40,21.4],[47,18.6]]),'#ffffff');
      for(const[x,y]of[[29,31],[36,31],[43,28],[50,24],[55,18],[43,23],[33,20],[42,14],[52,10]])q.sprite(x,y,['.aa','aaa'],{a:cr});});
    // neck shield with a copper hem
    lump(p,[[18,27],[22,22],[28,22],[31,28],[29,35],[24,37],[19,34]],g,{bias:.1},q=>{q.path(flow([[27,21],[30,28],[27,37]]),c[2]);q.path(flow([[20,26],[23,24],[26,24]]),g[4]);});
    // jaws like two sickles with teeth, open to the left
    const jaw=(P,n,T)=>part(p,q=>{q.poly([...flow(P.slice(0,n)),...flow(P.slice(n))],jw[1]);for(const[x,y]of T)q.sprite(x,y,['aa'],{a:jw[1]});q.clip();q.path(flow(P.slice(0,n).map(([x,y])=>[x+.8,y+.8])),jw[2]);const e=P[n-1];q.set(e[0],e[1],'#8a4a2c');q.set(e[0]+(e[1]>40?0:1),e[1]-(e[1]>40?1:-1),'#b8783c');},{line:'#3a1c20'});
    jaw([[13,31],[8,29],[4,30],[1.4,34],[2,38],[4,41],[4,37],[6,34],[12,36]],6,[]);
    // head: mostly eyes
    part(p,q=>q.ball(9,28,3.6,4.2,['#2c1010','#6a2418','#b04c22','#f09848']));
    lump(p,[[8,34],[10,28],[16,25],[22,28],[23,34],[19,39],[12,40],[8,38]],g,{bias:.08},q=>{q.line(9,37,13,39,cr,2);});
    p.rect(7,26,2,2,'#fff');
    jaw([[13,39],[10,42.4],[7,42.8],[5,41.4],[3,38.6],[1.6,42.6],[4,46],[8,47],[13,45.4],[17,40]],5,[[8,42]]);
    part(p,q=>{q.ball(18,30,5.4,5.8,['#2c1010','#6a2418','#b04c22','#f09848']);q.ell(17,30,2.8,3.4,'#1c0c14');});p.rect(15,27,2,2,'#fff');p.set(19,32,'#7a3c50');
    leg(p,flow([[14,26],[9,20],[1,18]]),c,[.5,.3]);                                     // near feeler
    p.at(0,0);
    for(const q of f?[[[25,35],[20,46],[27,52],[31,51]],[[35,34],[32,45],[27,56],[24,58]],[[45,31],[52,41],[47,50],[51,53]]]
              :[[[25,35],[17,46],[9,55],[3,57]],[[35,34],[43,43],[40,51],[44,53]],[[45,31],[56,38],[60,51],[62,58]]])leg(p,q,c,W);
    // dust from the last step
    for(const[x,y,R]of f?[[51,54,['.aaa..','aaaaab','.bbab.']],[42,55,['.aa.','aaab','.bb.']]]:[[46,53,['..aaa...','.aaaaaa.','aaabaabb','.bb.bbb.']],[40,56,['.aa','aab','.b.']]])part(p,q=>q.sprite(x,y,R,{a:'#fff6dc',b:'#e8d4a4'}),{line:'#b09468'});
  },
  mini(p,f){
    mini(p,['.........gg.','.......ggwgg','.kk..gGgggwg','khkkgGgwggg.','kkkkggggg...','.ggg........'],{g:'#16a064',G:'#a0f0b0',w:'#fff2c4',k:'#5a201c',h:'#ffffff',j:'#f4d8a0'},{x:2,y:3});
    for(const q of f?[[[6,10],[3,11],[1,14]],[[8,9],[8,12],[7,14]],[[11,8],[13,10],[15,13]]]:[[[6,10],[5,12],[4,14]],[[8,9],[10,11],[10,14]],[[11,8],[14,10],[13,13]]])p.path(q,'#a84c24');
    p.path([[4,4],[2,2],[0,2]],'#a84c24');p.path([[2,8],[1,9],[1,10]],'#f4d8a0');p.path([[4,9],[4,10],[2,11]],'#f4d8a0');},
});

// Fairy shrimp: does the backstroke with twenty-two feathers.
defBug('fairyshrimp',{latin:'Branchinecta',size:'10–25 mm',
  fact:'Swims on its back and breathes with its legs. Its eggs can wait in dry dust for many years until it finally rains.',
  draw(p,f){
    const b=['#a8688c','#d898b0','#f4c4c8','#ffe6e0','#ffffff'],t=['#8c1c20','#cc3818','#f46c20','#ffb050','#ffe0a0'],d=f?1:0,ln='#5c2c50',ey=['#1c1226','#2c1c3c','#4c3868'];
    const spine=flow([[15,40+d],[23,36+d],[31,35+d],[38,38+d],[43,44+d],[47,48],[51,49-d],[55,47-d]]);
    p.at(0,-3);
    // eleven pairs of legs: a wave runs along them from the tail to the head
    const L=(far,i)=>{const u=i/10,[x,y]=along(spine,.03+u*.5),w=Math.sin(i*1.05+(f?2.6:0)),a=lerp(-.78,.46,u)+w*.08+(far?.08:0),n=(far?22:19)*(.72+.3*Math.sin(Math.PI*(.08+u*.84)))+w*1.4,
        q=(s,k)=>{const A=a+s*.22;return[x+Math.sin(A)*n*s+Math.cos(A)*k,y-1-Math.cos(A)*n*s+Math.sin(A)*k];},c=far?['#9c74b4','#b894cc','#d4b8e0']:['#dca4cc','#f4cce4','#fff0fa'];
      part(p,z=>{z.poly(soft([q(0,-.9),q(.5,-1.5),q(.84,-1.7),q(1.06,.2),q(.84,1.9),q(.5,1.6),q(0,1)]),c[1]);z.clip();z.path([q(0,.9),q(.5,1.3),q(.8,1.5)],c[0]);z.path([q(.55,-.9),q(.8,-1),q(1,0)],c[2]);},{line:far?'#64447c':'#94588c'});};
    for(let i=10;i>=0;i--)L(true,i);for(let i=10;i>=0;i--)L(false,i);
    // forked tail
    for(const P of[[[54,48-d],[59,44-d],[61,38-d],[60,32-d]],[[54,48-d],[59,50-d],[61.5,55-d],[61,61-d]]])leg(p,flow(P),t,[1.5,2.1,1.6,.5],{line:'#6c1828'});
    // body: a glass tube with lunch running through it
    part(p,q=>{q.limb(spine,4.4,1.7,b);q.clip();q.path(spine,'#e8985c');for(const s of[.6,.67,.74,.81,.88,.95]){const[x,y]=along(spine,s);q.line(x+1.5,y-3,x-1,y+3,b[1]);}},{line:ln});
    // egg pouch
    part(p,q=>{q.poly(soft([[35,36+d],[39,32+d],[45,34+d],[49,40+d],[46,43+d],[40,41+d]]),'#ffdcc0');for(const[x,y]of[[38,35],[41,33],[44,36],[40,38],[43,39],[46,39]])q.sprite(x,y+d,['ab','bc'],{a:'#ffc060',b:'#f07c28',c:'#c84818'});},{line:ln});
    // head, upside down like the rest of it: two feelers, and eyes on stalks
    leg(p,[[12,37+d],[7,29+d]],b,[1.8,1.4],{line:ln});part(p,q=>q.ball(6,26+d,3.6,3.8,ey));p.rect(4,24+d,2,2,'#fff');p.set(8,28+d,'#7860a0');
    leg(p,flow([[8,40+d],[4,38+d],[1,33]]),b.slice(1),[.5,.3],{line:ln});leg(p,flow([[8,43+d],[4,44+d],[1,49]]),b.slice(1),[.5,.3],{line:ln});
    part(p,q=>{q.limb([[14,44+d],[12,51+d]],2.2,1.6,b);puff(q,soft([[6,40],[8,35],[14,33],[20,36],[20,43],[14,47],[8,46]].map(([x,y])=>[x,y+d])),b,{bias:.12});q.line(12,43+d,14,43+d,'#f090a8');q.path([[7,41+d],[8,42+d],[10,42+d],[11,41+d]],'#7c3054');},{line:ln});
    part(p,q=>q.ball(11,55+d,4.6,4.4,ey));p.rect(8,52+d,3,2,'#fff');p.set(8,54+d,'#fff');p.set(13,58+d,'#7860a0');p.at(0,0);
  },
  mini(p,f){const d=f?1:0;
    mini(p,['kk............','wk............','.hhhhhhhh....o','hhhhbbbehh..o.','hhb.....hhhoo.','kk.......bb.o.','wk...........o'],{h:'#ffe6e0',b:'#e8a8bc',e:'#f8a040',o:'#f04c18',k:'#1c1226',w:'#fff'},{x:1,y:6+d,line:'#6c3860'});
    p.behind=true;p.sprite(1,1,f?['.....pq.......','..pq.pq.pq....','..pq.pq.pq.pq.','...pqpq.pq.pq.','...pqpqpq.pq..','...pqpqpqpq...','...pqpqpqpq...']:['........pq....','.pq.pq..pq....','.pq.pq.pq.pq..','..pqpq.pq.pq..','..pqpqpqpq....','...pqpqpqpq...'],{p:'#fbdcf0',q:'#a870bc'});p.behind=false;},
});

// Water flea: one eye, two arms up, nothing to hide.
defBug('waterflea',{latin:'Daphnia magna',size:'2–5 mm',
  fact:'Its one big eye started as two that grew together before birth. You can watch its heart beat right through its shell.',
  draw(p,f){
    const s=['#3c7088','#78b0bc','#b0dcd8','#dcf4ea','#ffffff'],a=['#386480','#68a0b4','#a4d4d4','#e0f8f0'],fa=['#345870','#5488a0','#84b4c0'],gu=['#2c6c28','#4ca434','#98dc58'],d=f?3:1,ln='#1c3c54';
    // an arm: one trunk, two branches, long hairs to row with
    const arm=(root,elbow,tips,r)=>{for(const[m,e]of tips){leg(p,flow([elbow,m,e]),r,[1.2,1,.7,.4],{line:ln});const h=(x,y)=>{const ux=e[0]-elbow[0],uy=e[1]-elbow[1],l=Math.hypot(ux,uy);for(const w of[-.8,0,.8])p.line(x,y,x+(ux/l-uy/l*w)*4,y+(uy/l+ux/l*w)*4,r[1]);};h(e[0],e[1]);}
      leg(p,[root,elbow],r,[2.4,1.7],{line:ln});};
    arm([22,17],[14,12+d],[[[9,9+d],[5,8+d]],[[15,7+d],[15,4+d]]],fa);
    // spike at the back
    leg(p,[[48,46],[54,52],[62,58]],s,[2.6,1.4,.1],{line:ln});
    lump(p,[[14,19],[19,12],[28,11],[37,17],[47,26],[53,38],[51,50],[43,57],[32,57],[24,51],[21,43],[20,36],[17,33],[11,34],[12,27]],s,{depth:12,bias:.1,line:ln},q=>{
      // gut, heart, eggs, and five pairs of legs that never leave the house
      q.path(flow([[21,31],[25,27],[31,27],[34,34],[33,45],[37,53],[33,57]]),gu[1],3);q.path(flow([[22,29],[25,26],[31,26],[33.6,34],[32.6,45]]),gu[2]);
      for(let i=0;i<5;i++)q.path(flow([[30,34+i*3.6],[26,36+i*3.6],[23,40+i*3.4]]),s[1]);
      q.sprite(37,22,f?['.aab.','aabbc','abbbc','.bcc.']:['.....','.aab.','.abc.','.bcc.'],{a:'#ffb8b8',b:'#f07888',c:'#c03c58'});
      for(const[x,y]of[[38,29],[44,32],[38,35],[44,38],[39,41],[45,44]])q.sprite(x,y,['.abb.','aabbb','abbbc','bbbcc','.bcc.'],{a:'#fff0a8',b:'#f8b840',c:'#c87820'});q.path(flow([[40,20],[46,26],[50,34]]),'#ffffff');
    });
    // the eye
    part(p,q=>q.ball(20,21,5,5.2,['#0c0814','#181024','#2c2040','#4c3c68']),{line:'#f8fffc'});p.rect(17,18,3,3,'#fff');p.set(22,24,'#7c68a8');p.set(17,30,'#181024');
    arm([30,21],[38,11+d],[[[41,8+d],[43.6,5+d]],[[45,10+d],[52,9+d]]],a);
  },
  mini(p,f){const d=f?1:0,a='#4c84a0';
    mini(p,['..sSSs...','.sSSSss..','kwkgssss.','kkkgsesss','skkgsssea','ss.gsesss','..sgsssea','..ssgseaa','...sggaa.','....aaa..'],{s:'#dcf4ea',S:'#ffffff',a:'#8cc4cc',k:'#181024',w:'#fff',g:'#4ca434',e:'#f0a830'},{x:4,y:4,line:'#1c3c54'});p.path([[13,13],[15,15]],'#1c3c54');p.path([[12,13],[14,15]],'#8cc4cc');
    for(const q of[[[5,5],[3,3+d]],[[3,3+d],[1,3+d]],[[3,3+d],[3,1+d]],[[10,5],[12,3+d]],[[12,3+d],[12,1+d]],[[12,3+d],[14,3+d]]])p.path(q,a);},
});

// Horseshoe crab: he was here before the lake.
/** Where the moss sits: [x, y, half width, half height]. */
const MOSS=[[20,19,8,3.4],[24.5,20,3.4,3.6],[15,21,3,2.6],[22,22,2.2,4.4],[26,23,1.8,3]];
defBug('horseshoe',{latin:'Limulus polyphemus',size:'up to 60 cm',
  fact:'Its kind is about 200 million years older than the dinosaurs. Its blood is blue, and its cousins are spiders, not crabs.',
  draw(p,f){
    const s=['#2a2218','#5a4822','#8c742c','#bc9c40','#f0dc90'],l=['#2e2020','#643c28','#a06838','#d8a060'],ms=['#1c3c24','#2c5c2c','#4c8830','#7cb43c','#bce46c'],d=f?1:0;
    const o={x:24,y:37+d,S:22,bias:.12,lift:(u,v)=>Math.hypot(Math.min(u,0),v)>.9?.17:.2*clamp((u+.2)/.6,0,1)*clamp((v-.35)/.4,0,1)},at=(u,v,z)=>seen(o,u,v,z||0),B=(x,m,w)=>Math.exp(-(((x-m)/w)**2)),half=u=>.74-.42*Math.pow(clamp((u-.3)/.95,0,1),1.5);
    // helmet: a dome with a flat brim, a keel and two eyebrow ridges, scooped out at the back
    const dome=(u,v)=>{const a=Math.abs(v),R=u<0?Math.hypot(u,v):a*(1+.05*u);if(R>1||u>.34+.62*a**3)return null;const r=clamp(R/.88,0,1);return .06+.72*Math.pow(1-r*r,.6)*(u>0?1-u*.3:1)+(R<.85?(u>-.55?.08*B(a,0,.09):0)+(u>-.5?.12*B(a,.5,.09):0):0);};
    const tail=(u,v)=>{const a=Math.abs(v),w=half(u);if(u<.25||u>1.28||a>w)return null;return .04+.26*Math.pow(1-(a/w)**2,.6)*(1-(u-.3)*.4)+.07*B(a,0,.09);};
    // walking legs under the brim: four with a pincer, the last one with a snowshoe
    [[-.8,.6],[-.52,.86],[-.2,.98],[.12,1],[.5,1]].forEach(([u,v],i)=>{const[x,y]=at(u,v),m=(i+(f?1:0))%2;part(p,q=>q.sprite(x-4,y-1-m-d,i<4?['..bc.','..bc.','.bbcc','.bbcc','bb.cc','b...c','b...c']:['.bbc..','.bbcc.','..bbc.','..bbcc','..b.cc','.bb..c'],{a:l[0],b:l[2],c:l[3]}));});
    // tail spike
    const T=at(1.2,0,.14);leg(p,[T,[lerp(T[0],62,.5),lerp(T[1],3,.46)],[62,3-d]],s,[2.6,1.7,.5]);
    // back half with six spikes down each side (the helmet hides the first two on this one)
    for(const e of[-1,1])for(let i=e>0?2:0;i<6;i++){const u=.46+i*.15,w=half(u),A=at(u,e*w*.9,.06),C=at(u+.12+i*.05,e*(w+.36-i*.02),.06);p.line(A[0],A[1]+1,C[0],C[1]+1,s[0]);p.line(A[0],A[1],C[0],C[1],s[2]);p.set(C[0],C[1],s[4]);}
    part(p,q=>shell(q,{...o,lift:null},tail,s));
    // moss has had time to settle on the crown: same light, other colour
    part(p,q=>{shell(q,o,dome,s);const m=new Map(s.map((c,k)=>[c32(c),c32(ms[k])]));
      const deep=c32(s[0]);for(let y=0;y<64;y++)for(let x=0;x<64;x++){if(q.d[y*64+x]===deep)q.d[y*64+x]=c32(s[1]);const c=m.get(q.d[y*64+x]);if(c!==undefined&&MOSS.some(([a,b,w,h])=>((x-a)/w)**2+((y-d-b)/h)**2<1))q.d[y*64+x]=c;}});
    // barnacles
    for(const[x,y,R]of[[40,23,['..kk..','.wabb.','.wabc.','wababc','wabbbc']],[46,29,['.kk.','wabc','wabc']]])part(p,q=>q.sprite(x,y+d,R,{w:'#f8eccc',a:'#d4c49c',b:'#a49470',c:'#74664c',k:'#38302c'}));
    // the calm eye, heavy lid, seen it all
    const E=at(-.02,.52,.78),X=Math.round(E[0])-5,Y=Math.round(E[1])-3;
    p.sprite(X,Y-1,['...sssss...','..shhhbbs..','.shhbbbbbs.','.shssssshs.','.sskkkkkss.','.skwwkkvks.','.skwwkvvks.','..skkkkks..','...bbbbb...'],{h:s[4],b:s[3],s:s[0],k:'#181420',w:'#fff',v:'#7464a0'});
    // pond weed, hung on the tail like washing
    const w=flow([[53,18-d],[55,23-d],[53+d,28],[55+d,33]]);part(p,q=>{q.path(w,ms[1]);for(const[t,k]of[[.2,1],[.4,-1],[.6,1],[.8,-1],[1,1]]){const[x,y]=along(w,t);q.line(x,y,x+2*k,y+1,ms[2]);q.set(x+2*k,y+1,ms[3]);}});
  },
  mini(p,f){const s={s:'#a88430',h:'#f0dc90',r:'#dcc068',t:'#846628',d:'#2a2218',k:'#181420',w:'#fff',m:'#6ca83c'};
    mini(p,['..hhmm.....','.hssmmss...','hhssssss...','hssswkssd..','sssskkssdtt','rssssssdttt','rrrrrrrrtt.'],s,{x:1,y:6});
    p.line(12,9,15,f?5:4,'#6a4e20');p.line(11,8,13,6,'#84782c');p.line(13,7,15,f?4:2,'#6a4e20');for(const[x,y]of[[13,11],[14,11],[12,12],[13,13],[11,13]])p.set(x,y,'#6a4e20');for(const x of f?[3,6,9]:[2,5,8])p.path([[x+1,13],[x+1,14],[x,15]],'#8c5430');},
});
})();
