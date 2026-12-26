'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_e.js — bug sprites you can only meet at the end of a line:
// Murky Pond, Mossy Woods and Lilyport: water scorpion, glassworm, diving bell spider, hellgrammite.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── kit (the same tools as bugs_a.js) ────────────────────────
/** Smooth closed outline through a few points (Catmull-Rom). */
const loop=(pts,n=6)=>{const o=[],N=pts.length;for(let i=0;i<N;i++){const a=pts[(i+N-1)%N],b=pts[i],c=pts[(i+1)%N],d=pts[(i+2)%N];
  for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}return o;};
/** Smooth open line through a few points. */
const flow=(pts,n=6)=>{const e=[pts[0],...pts,pts[pts.length-1]],o=[];for(let i=1;i<e.length-2;i++){const[a,b,c,d]=[e[i-1],e[i],e[i+1],e[i+2]];
  for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}o.push(pts[pts.length-1]);return o;};
/** Fill any outline as a softly inflated volume, lit from the top left. o:{depth: px until it is flat, bias: darker overall}.
 *  Returns the mask, for within(). */
function puff(p,pts,r,o={}){
  if(typeof r==='string')r=ramp(r);
  const W=p.w,H=p.h,m=new Uint8Array(W*H),d=new Float32Array(W*H),n=pts.length;let D=0;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const X=x-p.ox,Y=y-p.oy;if(!p._inPoly(pts,X+.01,Y+.01))continue;let best=1e9;
    for(let i=0,j=n-1;i<n;j=i++){const[ax,ay]=pts[j],bx=pts[i][0]-ax,by=pts[i][1]-ay,t=clamp(((X-ax)*bx+(Y-ay)*by)/(bx*bx+by*by||1),0,1),ex=X-ax-bx*t,ey=Y-ay-by*t;best=Math.min(best,ex*ex+ey*ey);}
    best=Math.sqrt(best)+.3;m[y*W+x]=1;d[y*W+x]=best;if(best>D)D=best;}
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);
  for(let k=0;k<2;k++){const g=h.slice();for(let i=W;i<W*(H-1);i++)if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;h=g;}
  const lx=-.5,ly=-.7,lz=.51;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i])continue;const gx=(h[i-1]-h[i+1])/2,gy=(h[i-W]-h[i+W])/2,v=((gx*lx+gy*ly+lz)/Math.sqrt(gx*gx+gy*gy+1))*.5+.5;
    p.set(x-p.ox,y-p.oy,p._tone(r,clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1)*.98,x,y,0));}
  return m;}
/** Paint only inside a mask returned by puff(). */
const within=(p,m,fn)=>{p.clipTo=m;fn();p.clipTo=null;};
/** Draw a part on its own layer; it gets a dark edge only where it overlaps what is already there. */
function over(p,fn,k=.38){const q=new Px(p.w,p.h);q.ox=p.ox;q.oy=p.oy;fn(q);const a=q.d.slice();q.outline('auto',{k});
  for(let i=0;i<a.length;i++){if(a[i]>>>24)p.d[i]=a[i];else if((q.d[i]>>>24)&&(p.d[i]>>>24))p.d[i]=q.d[i];}}
/** Jointed leg: pts hip→foot, w = radius at each joint. */
const leg=(p,pts,r,w=[2,1.4,.8,.5])=>over(p,q=>{for(let i=pts.length-1;i>0;i--)q.limb([pts[i-1],pts[i]],w[Math.min(i-1,w.length-1)],w[Math.min(i,w.length-1)],r);});
/** Glossy bead eye with a glint and a little bounced light at the bottom. */
const eye=(p,x,y,rx,ry,o={})=>{if(o.rim)p.ell(x,y,rx+1,ry+1,o.rim);p.ell(x,y,rx,ry,o.c||'#1c1626');if(rx>1.6)p.ell(x+rx*.3,y+ry*.55,rx*.5,ry*.35,o.lo||'#4a3c66');
  const gx=Math.round(x-rx*.45),gy=Math.round(y-ry*.5);p.set(gx,gy,'#ffffff');if(rx>=2){p.set(gx+1,gy,'#ffffff');p.set(gx,gy+1,'#ffffff');}if(rx>=3)p.set(gx+1,gy+1,'#ffffff');};
/** Little air bubbles, the same ones the diving beetle leaves behind. */
const fizz=(p,list)=>{for(const[x,y,big]of list)p.sprite(x,y,big?['.aa.','abba','a..a','.aa.']:['.a.','a.a','.a.'],{a:'#a4dcf8',b:'#ffffff'});};
/** 16×16 walker. rows = text pixels; `thin` letters go on after the outline so they stay one pixel wide; alt = {row: text} for frame 1. */
const mini=(p,x,y,rows,pal,thin,alt)=>{const R=alt?rows.map((r,i)=>alt[i]||r):rows,cut=(r,keep)=>[...r].map(c=>thin.includes(c)===keep?c:'.').join('');
  p.sprite(x,y,R.map(r=>cut(r,false)),pal);p.outline('auto',{k:.3});p.sprite(x,y,R.map(r=>cut(r,true)),pal);};

// ── water scorpion: a dead leaf with a snorkel and opinions ──
defBug('waterscorpion',{draw(p,f){
  const b=ramp('#8c6c4c'),dk=ramp('#64463a'),lg=ramp('#c49a58'),sh=ramp('#7e5c40'),cl=ramp('#a0482c'),o=f?2:0;
  // A(along, across): along runs from the shoulders to the tail, across from the far edge (-) to the near edge (+)
  const A=(a,c)=>[19+a*.8+c*.42,38-a*.6+c*.82],P=l=>l.map(q=>A(q[0],q[1]));
  // far walking legs, kept short and out of the way of the snorkel
  leg(p,[A(9,-8),[21,13],[16,7]],dk,[1.2,.8,.4]);leg(p,[A(17,-8),[34,9],[30,2]],dk,[1.2,.8,.4]);
  // far arm: thigh like a pocketknife handle, shin like the blade
  over(p,q=>q.limb(flow([[10,17],[5,14.6],[2,18],[2,24],[5,30-o]]),1.7,.3,cl));over(p,q=>{q.limb([[17,33],[9.6,17]],3.3,2.3,lg);q.line(9,17,14,28,lg[4]);q.line(11.6,16.6,17,27,lg[1]);});
  // the snorkel: two half-pipes held together, one light, one dark
  over(p,q=>{const[x,y]=A(27,0),[X,Y]=[62,3];q.line(x,y-1,X,Y-1,lg[4]);q.line(x,y,X,Y,lg[2]);q.line(x,y+1,X,Y+1,dk[1]);},.3);
  // the red back, then the folded wings on top of it: flat as a leaf, and pointed like one
  const leaf=(k,t)=>P([[3,-8*k],[9,-11*k],[17,-10.6*k],[24,-6*k],[t,-.8],[t,.8],[24,5*k],[17,10.4*k],[9,12*k],[3,9*k]]);
  puff(p,loop(leaf(1.1,30)),['#8c2c20','#b83c24','#d85428','#ec7c48','#f8a878'],{depth:3,bias:0});
  over(p,q=>{const m=puff(q,loop(leaf(.92,28.4)),b,{depth:4,bias:.04});within(q,m,()=>{
    for(const s of[-1,1])for(const[a,c]of[[14,7],[20,5]])q.line(...A(a,s*1.4),...A(a+5,s*c),b[1]);
    q.path(P([[13,0],[29,0]]),b[0]);q.path(P([[14,-1],[28,-1]]),b[4]);
    q.gpoly(P([[3,-5],[3,5],[13.5,0]]),dk,{from:A(3,-6),to:A(13,6)});q.path(P([[3,-5],[13.5,0],[3,5]]),b[0]);});});
  leg(p,[A(8,10),[38,47],[34,58]],sh,[1.6,1.2,.5]);leg(p,[A(15,10),[50,40],[55,56]],sh,[1.6,1.2,.5]);
  // shoulder plate
  over(p,q=>{const m=puff(q,loop(P([[-4,-5],[-1,-7.4],[5,-8.4],[6,0],[5,8.4],[-1,7.4],[-4,5]])),b,{depth:5});within(q,m,()=>{q.path(flow(P([[-3,-2.4],[4,-3]])),b[1]);q.path(flow(P([[-3,3],[4,3.4]])),b[1]);});});
  // near arm
  over(p,q=>q.limb(flow([[12,55],[6,58],[2.6,54],[3,48],[6.6,43+o]]),1.8,.3,cl));over(p,q=>{q.limb([[27,46],[20,51]],2.8,4,lg);q.limb([[20,51],[11,54.6]],4,2,lg);q.line(12,53,20,48.4,lg[4]);q.line(14,57,22,53,lg[0]);});
  // head and beak
  p.limb([[11,43],[8,47]],1.2,.4,dk);over(p,q=>q.ball(15,38.4,6.2,5.8,b));
  eye(p,11.6,34.6,1.8,2,{c:'#2a161c'});eye(p,17,38.4,2.8,3,{rim:'#f0c878',c:'#2a161c',lo:'#8a4a48'});
  p.outline();
  // where the snorkel meets the sky
  for(const[x,w]of[[47,6],[59,4]])p.curve(x,8+(x>50?-1:0),x+w/2,5.6+f,x+w,7.4,'#8cd4f8');
},mini(p,f){mini(p,0,0,['..............st','.............st.','..ccl...t...st..','.c..l....t.st...','c...ll...bst....','c....l.bBbb.....','.....BBbdbr.....','....BBbdbb......','...wkbbbbr.t....','...kkbbbb...t...','c...bbll..t.t...','c....ll...t.....','.c..ll....t.....','..ccl...........'],
  {b:'#8c6c4c',B:'#b89468',d:'#5c4034',r:'#e05c30',l:'#d8b068',c:'#943c24',k:'#2a161c',w:'#ffffff',s:'#e0c088',t:'#3a2420'},'tcls',f&&{2:'...cl...t...st..',3:'..c.l....t.st...',4:'.c..ll...bst....',5:'.c...l.bBbb.....',10:'.c..bbll..t.t...',11:'.c...ll...t.....',12:'..c.ll.....t....',13:'...cl...........'});},
  latin:'Nepa cinerea',size:'17–23 mm',
  fact:'That tail cannot sting. It is a snorkel, made of two half-pipes that fit together, so it can breathe with its head underwater.'});

// ── glassworm: mostly water, partly appetite ─────────────────
defBug('glassworm',{draw(p,f){
  const e=f?1:0,rim='#8cd0f6',hair='#2c64a4',claw='#16305c',V=['#345890','#7ca8d4','#c0e0f4','#f0faff','#ffffff'];p.at(0,f?1:0);
  /** One clear piece of him: whatever shape(q) covers becomes see-through, with a firm pale rim, light on top and deep water below. */
  const glass=(shape,mid,fn)=>{const q=new Px(64,64),m=new Px(64,64);shape(m);const on=(x,y)=>x>=0&&y>=0&&x<64&&y<64&&m.d[y*64+x]>>>24;
    for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(on(x,y))q.set(x,y,!(on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1))?rim:y<mid(x)-1.6?'#dcf6ffb0':y<mid(x)+2?'#bce8ff78':'#7cc4f090');
    q.clip();if(fn)fn(q);q.unclip();p.stamp(q,0,0);};
  // the line he hangs along: level, with a lazy bend
  const mid=x=>31-Math.sin(clamp((x-14)/46,0,1)*3.14)*1.6-e*Math.max(0,x-48)*.18;
  // tail fan: the sail is glass, the ribs go on last
  const F=[[45,41],[46.6,45],[49.6,48],[53.4,49.4],[57.4,48.6],[60.4,46]].map(([x,y])=>[x-e*2,y]);
  p.poly([[53,33],[58,33],...F.slice().reverse()],'#d4f2ff');
  // body: swollen shoulders, then a long splinter of glass in eight rings
  glass(q=>{q.ell(23,31.4,7.6,6.2,rim);for(let i=0;i<9;i++){const x=29+i*3.7;q.ell(x,mid(x),3.6,5.2-i*.26,rim);}},mid,q=>{
    for(let i=0;i<8;i++){const x=30.4+i*3.7,y=mid(x);q.curve(x,y-6,x+1.6,y,x,y+6,'#74c0ee');}
    q.path(flow([[15,33.4],[25,33.6],[37,32],[48,32],[60,32]]),'#f0a458');
    q.path(flow([[18,28],[22,26.6],[27,27]]),'#ffffff');for(let i=0;i<7;i++){const x=32.6+i*3.7;q.line(x,mid(x)-3.4+i*.2,x+1,mid(x)-3.4+i*.2,'#ffffff');}});
  // lunch: one water flea, still looking surprised
  p.sprite(34,28,['a.ooo..','.aOOoo.','.kOooo.','..oooda','...d...'],{o:'#f08840',O:'#ffd098',d:'#b84c24',k:'#3c1420',a:'#d06428'});
  // four air sacs, two and two, bright as mercury: his whole swimming technique
  for(const[x,y,a,b,k]of[[22.6,28.4,3,1.3,0],[48.4,28.6,2.4,1,0],[24.4,31.4,4.4,2.2,1],[50.2,31.2,3.6,1.7,1]]){p.ell(x,y,a+1,b+1,k?'#2c5c98':'#5c98cc');p.ball(x,y,a,b,V);if(k){p.line(x-a+1,y+.6,x+a-1,y+.6,'#5484bc');p.line(x-a*.5,y+b,x+a*.4,y+b,'#e8f8ff');}p.line(x-a*.6,y-b*.6,x+a*.3,y-b*.6,'#ffffff');}
  // head: a long wedge, bent down at the front like the end of a crowbar
  glass(q=>q.poly(loop([[17.6,27.4],[13,25.6],[8,26.6],[4,30],[1.8,35.6],[2.6,38.6],[5.4,37.4],[8.4,35.6],[13,35.8],[17.6,35.6]]),rim),()=>31,q=>{q.path(flow([[4.6,32],[6.6,29],[10,27.4]]),'#ffffff');});
  // grabbing antennae: a short arm each
  p.limb([[7,36.6],[10,42]],1,.9,['#285890','#3c7cbc','#4c98d4','#74bcec','#bce8ff']);p.limb([[2.8,38.4],[3.4,44-e]],1,.9,['#4088c0','#5ca8dc','#7cc4f0','#a8dcfa','#e0f6ff']);
  p.sprite(8,28,['.kkk.','kwwkk','kwkkk','kkkll','.kll.'],{k:'#1c1626',w:'#ffffff',l:'#5a6cb0'});
  p.outline();
  // everything bristly goes on after the outline, one hair wide: the rakes on the antennae, the ribs of the fan, the fingers at the end
  for(const[x,y]of[[10-e,43],[3,45-e]])p.sprite(x,y,['h.......','hhhhh...','h...hh..','hh...h..','.hhh.h..','.h.hh...','.hh.h...','..hhh...','....h...'],{h:claw});
  for(const[x,y]of F)p.curve(55.4,34,(x+55)/2-.6,(y+34)/2+1.4,x,y+1,hair);
  for(const[x,y]of[[62,26],[63,30],[63,34]])p.line(61,31-e*2,x,y-e*2,claw);
  // a glint, because glass
  p.line(38,16,38,20,'#ffffff');p.line(36,18,40,18,'#ffffff');
},mini(p,f){mini(p,0,f?1:0,['','','','','','..gWWigWWiggg..h','gkgSsooSsooggghh','gg.............h','h.h.......FfF...','hhhh.....FfFfF..','.h.h.....F.F.F..'],
  {g:'#a4dcf8',i:'#d8f2ff',W:'#ffffff',s:'#e0f6ff',S:'#6c98c8',k:'#1c1626',o:'#f0a868',h:'#1e4274',f:'#e0f6ff',F:'#3c78b4'},'hfF',f&&{5:'..gWWigWWiggghh.',7:'gg............h.',8:'.h.h.....FfF....',9:'.hhhh...FfFfF...',10:'..h.h...F.F.F...'});},
  latin:'Chaoborus crystallinus, larva',size:'10–15 mm',
  fact:'So clear that you can see its lunch. It floats level by swelling and shrinking four tiny air bags, like a submarine.'});

// ── diving bell spider: brought its own weather ──────────────
defBug('bellspider',{draw(p,f){
  const d=f?1:0,b=ramp('#93694a'),dk=ramp('#64493f'),ab=['#46343a','#5e4a48','#7c6658','#9c8670','#bca88c'],pl=ramp('#c08452');
  // four far legs
  for(const L of[[[17,38],[9,25+d],[3,34]],[[21,35],[17,16+d],[8,18]],[[26,34],[29,9+d],[20,4]],[[36,30],[52,8],[61,12]]])leg(p,L,dk,[1.6,1.2,.4]);
  // the spider's own behind, and round it the air: a mirror that bends the whole pond into itself
  over(p,q=>{const R=18.6,X=43.4,Y=32.8;q.ball(X,Y,R,R,['#3c6ca8','#64a0d4','#98ccec','#c4e6f8','#e8f8ff']);q.clip();
    q.ball(X+.8,Y+3.6,12,10.8,ab);q.path(flow([[37,34],[39.4,30.4],[43,28.4]]),ab[4]);for(const[x,y]of[[44,31],[50,31],[43,36],[51,36]])q.rect(x,y,2,1,ab[1]);
    // what a mirror sees: a bright window of sky on the near side, a dark far bank, and light bounced up from below
    for(let y=12;y<53;y++)for(let x=23;x<64;x++){const r=Math.hypot(x-X,y-Y)/R,a=((X-x)*.58+(Y-y)*.81)/R;if(r>1.03)continue;
      if(r>.94)q.set(x,y,a>.1?'#b4e0f8':'#4c84c0');else if(r>.85&&a<-.3)q.set(x,y,'#e8f8ff');else if(r>.77&&a<-.42)q.set(x,y,'#3464a0');else if(r>.6&&r<.86&&a>.42)q.set(x,y,'#ffffff');else if(r<.6&&r>.5&&a>.4)q.set(x,y,'#f4fcff90');}
    q.line(55,25,57.6,30,'#ffffff',1.6);q.unclip();});
  // chest
  over(p,q=>{const m=puff(q,loop([[7,41],[9,34],[16,29.5],[24,30],[31,36],[30,43],[23,48],[13,47.5]]),b,{depth:8});within(q,m,()=>{q.path(flow([[22,31],[25,36],[25,41]]),b[1]);q.line(26,36,30,35,b[1]);q.line(26,39,30,41,b[1]);});});
  // near legs; the last one holds on to the luggage
  for(const L of[[[29,43],[47,41+d],[55,57]],[[25,46],[35,45+d],[39,58]],[[20,47],[24,51+d],[20,59]],[[12,45],[4,43+d],[3,56]]])leg(p,L,b,[1.8,1.4,.5]);
  over(p,q=>q.limb([[11,45],[9,48],[10,51]],1.5,.9,pl));over(p,q=>q.limb([[15,46],[14,49],[15,52]],1.5,.9,pl));
  eye(p,9.6,39,1.8,2);eye(p,16,40,2.6,2.8);for(const[x,y]of[[10,35],[12,34],[17,35],[20,36],[21,40],[7,38]])p.set(x,y,'#1c1626');
  p.outline();fizz(p,[[57,3-d,1],[52,1+d]]);
},mini(p,f){mini(p,0,0,['','.........SSS....','..tt...SWWSSs...','.t..t..SWWSSSs..','.t..t.SWWaaaSs..','t...t.SWaaaaSs..','t....tSaaaaASs..','..BBBBbaaaAAs...','.wkBwkbbAAAss...','.kkBkkbbtsss....','..bbbbt..t.tt...','.t.pp.t..t...t..','.t.p..t...t..t..','t....t....t...t.'],
  {b:'#8a6044',B:'#b88860',a:'#94806c',A:'#6c5850',S:'#c4e6f8',s:'#6ca8d8',W:'#ffffff',p:'#c08452',k:'#1c1626',w:'#ffffff',t:'#4a3028'},'t',f&&{2:'.tt....SWWSSs...',3:'t..tt..SWWSSSs..',4:'t...t.SWWaaaSs..',12:'.t.p..t..t...t..',13:'.t...t...t...t..'});},
  latin:'Argyroneta aquatica',size:'8–15 mm',
  fact:'The only spider that lives underwater. It carries air home on its hairy belly, one bubble at a time, to fill a bell made of silk.'});

// ── hellgrammite: a bad mood in armor ────────────────────────
defBug('hellgrammite',{draw(p,f){
  const d=f?1:0,k=['#1a141e','#30262e','#4a3a3a','#665248','#86705a'],h=['#24141e','#4a2622','#6e3a2a','#965a3a','#d09a64'],n=['#1e1218','#3c2628','#5a3c34','#7e5844','#b8906a'],j=['#1c1018','#3c1c1c','#64302a','#98583c','#e0a478'],
    ch=['#1c1218','#38262a','#543a34','#745444','#a07c5c'],fl=['#c09468','#dcb888','#f0d8ac'],ff=['#806650','#a48868','#c0a480'],lg=ramp('#a86c40'),dl=ramp('#6c4234');
  // body line from neck to tail: low along the riverbed, then up like a scorpion, which is pure bluff
  const path=flow([[25,29],[30,37.6],[37,43.6],[45.4,44.4],[51.6,39.6],[53.6,31],[52,21]],10),N=path.length-1,at=t=>path[Math.round(clamp(t,0,1)*N)],
    out=t=>{const a=path[Math.max(0,Math.round(t*N)-3)],b=path[Math.min(N,Math.round(t*N)+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l];};
  // far legs
  leg(p,[[21,34],[11,38],[5,46-d]],dl,[1.6,1.2,.5]);leg(p,[[26,38],[15,45],[11,54]],dl,[1.6,1.2,.5]);leg(p,[[31,42],[24,48],[21,55]],dl,[1.6,1.2,.5]);
  // one soft side feather: leaves the plate straight, then goes limp and trails toward the tail
  const plume=(q,t,L,s,c,w)=>{const[x,y]=at(t),[nx,ny]=out(t),g=(a,b)=>[x+nx*s*a+ny*b,y+ny*s*a-nx*b];q.limb(flow([g(3,0),g(L*.62,.3),g(L*.86,1.6+w),g(L,3.6+w)]),.9,.2,c);};
  for(let i=0;i<6;i++)over(p,q=>plume(q,.4+i*.09,12-i*.5,-1,ff,(i+f)%2*1.2),.42);
  // the two tail legs
  for(const[x,y,c]of[[47.2,15,dl],[54.6,14,lg]])over(p,q=>q.limb([[51.6,22],[x,y]],2.1,1.7,c));
  // armor, tail first: dark plates with a wet shine along the back
  for(let i=8;i>=0;i--){const t=.28+i*.084,[x,y]=at(t),r=lerp(7.2,4.4,i/8),[nx,ny]=out(t);over(p,q=>q.ball(x,y,r,r,k),.3);p.line(x-nx*r*.5-ny*1.4,y-ny*r*.5+nx*1.4,x-ny*2.4,y+nx*2.4,i>5?'#b49c80':'#86705a');}
  // near side feathers, eight of them
  for(let i=7;i>=0;i--){const t=.36+i*.083,[x]=at(t),[nx,ny]=out(t),L=Math.min(15-i*.7,Math.max(6.4,(61-x-Math.max(0,ny)*4.4)/Math.max(.1,nx)));over(p,q=>plume(q,t,L,1,fl,(i+f)%2*1.4),.4);}
  // chest plates, near legs
  over(p,q=>q.ball(32,37.5,8,7.8,ch));leg(p,[[32,43],[35,50],[30,58]],lg,[1.9,1.4,.6]);
  over(p,q=>q.ball(28.5,33.6,8.4,8.4,ch));leg(p,[[27,40],[26,49],[20,58]],lg,[1.9,1.4,.6]);
  over(p,q=>{const m=puff(q,loop([[19,22],[27,19],[34,24],[34,33],[28,38],[20,35]]),n,{depth:6});within(q,m,()=>{q.path(flow([[30,20],[33,26],[31,33],[27,38]]),n[4]);q.line(28,25,29,28,n[0]);q.line(26,31,27,34,n[0]);});});leg(p,[[22,35],[16,43],[10,57-d]],lg,[1.9,1.4,.7]);
  // jaws
  over(p,q=>{q.limb(flow([[14,16],[8,9-d],[3,11-d],[2,19-d]]),2.6,.5,j);q.line(7,13-d,8,15-d,j[1]);});
  over(p,q=>{q.limb(flow([[14,26],[8,32+d],[3,31+d],[1.6,23+d]]),2.6,.5,j);q.line(6,29+d,6,27+d,j[1]);});
  // head: flat, wide and not in the mood
  over(p,q=>{const m=puff(q,loop([[9.6,18],[13,13.6],[21,12.6],[28,16],[29,22],[25,27],[16,29],[10.4,25]]),h,{depth:5});within(q,m,()=>{q.path(flow([[23,14],[25,18],[23,22],[26,26]]),h[1]);});});
  eye(p,13,17.4,1.4,1.6);eye(p,17.4,21.6,2.4,2.4,{rim:'#e0a868'});p.path([[13,19],[17,18.4],[21,20]],h[0]);p.path([[14,18],[17,17.6],[20,19]],h[0]);p.line(11,15,14,16,h[0]);
  p.outline();
  // grappling hooks, two to a leg
  for(const[x,y]of[[46.2,12.6],[54.6,11.6]]){p.path([[x-1,y],[x-3,y-2],[x-5,y-2],[x-6,y]],'#2a161c');p.path([[x+1,y],[x+1,y-3],[x-1,y-5],[x-3,y-5]],'#2a161c');}
},mini(p,f){mini(p,0,1,['...........t..t.','.jj.........tt..','j.j.........kkf.','j..hHHh.....Kk..','...hwkHn....kkf.','...hkkhnn...Kd..','j..hhhhnnKkKkkf.','j.j.hhnnkkdkkd..','.jj..t.t.f.f.f.f','....t.t.t.f.f.f.','...t..t..tf.f...'],
  {k:'#5c4840',K:'#8c745c',d:'#30242a',h:'#80422c',H:'#b87848',n:'#54382e',j:'#8c4428',f:'#f0d4a8',w:'#ffffff',t:'#3e2220'},'tfj',f&&{1:'..j.........tt..',2:'jjj.........kkf.',3:'...hHHh.....Kk..',6:'...hhhhnnKkKkkf.',7:'jjj.hhnnkkdkkd..',8:'..j..t.t.f.f.f..',9:'.....t.t.t.f.f.f',10:'....t..t.t.f.f..'});},
  latin:'Corydalus cornutus, larva',size:'5–9 cm',
  fact:'Two hooked legs at the back hold on to rocks in fast rivers. Big jaws at the front hold on to careless fishermen.'});
})();
