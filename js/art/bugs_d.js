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
/** Shrink a polygon toward a point. */
const inset=(P,cx,cy,k)=>P.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k]);
/** 16×16 walker: hand-placed rows, outline, then little dark legs that swap on frame 1. legs:[[x,y,len]…] */
function mini(p,rows,pal,o={}){p.sprite(o.x||0,(o.y||0),rows,pal);if(o.line!==null)p.outline(o.line||'auto',{k:o.k||.32});}
/** Stepping feet for a walker: alternate feet lift on the other frame. */
function steps(p,xs,y,f,c='#1c1418',len=2){xs.forEach((x,i)=>{const up=(i+f)%2;p.line(x,y,x-(up?1:0),y+len-(up?1:0),c);});}

// ═══ THE UNDERGRASS ═══════════════════════════════════════════

// Green lacewing: gold eyes, thread antennae, and a fan of netted glass wings.
defBug('lacewing',{latin:'Chrysoperla carnea',size:'12–20 mm',
  fact:'Its young eat aphids by the hundred. Its eggs hang on long silk stalks, mostly so the first one to hatch does not eat the rest.',
  draw(p,f){
    const lift=f?3:0,glass=['#8fcfa0','#b4e4bc','#d2f4d4','#eafce6'],vein='#4f9a52',g=ramp('#8ed046');
    const lace=(w,c)=>part(p,q=>{q.gpoly(w.pts,glass,{from:w.at(1,-1),to:w.at(0,1)});q.clip();
      for(let i=1;i<10;i++)w.cross(q,i/10,c,-1,1,i%2?.05:.02);for(const s of[-.55,-.1,.4])w.vein(q,s,c);w.edge(q,'#7cc060',-1);},{line:'#2f6b3c'});
    lace(wing(28,36,39,3+lift,8,8,{peak:1.5}),'#7ab88a');           // far forewing
    lace(wing(30,40,61,41+lift,6,8,{peak:1.4}),'#7ab88a');          // near hindwing
    lace(wing(27,37,60,12+lift,9,10,{peak:1.6}),vein);              // near forewing
    for(const[a,b,c]of[[21,14,10],[27,22,19],[31,40,46]])hair(p,[[a,42],[b,47],[c,57]],'#4e7c26');
    part(p,q=>{q.limb([[26,40],[38,45],[54,45]],3.6,1.6,g);q.clip();for(const x of[34,39,44,49])q.line(x,40,x-1,50,'#5f9e2c');});
    for(const[a,b,c]of[[19,8,4],[25,24,27],[29,36,38]])leg(p,[[a,43],[b,49],[c,57]],ramp('#a4dc58'),1,.4);
    part(p,q=>q.ball(24,39,5.5,5,g,{spec:'#e8ffc0'}));
    hair(p,[[14,34],[10,24],[12,12],[21,2+(f?1:0)]],'#4e7c26');hair(p,[[11,35],[5,26],[3,15],[7,3-(f?1:0)]],'#4e7c26');
    part(p,q=>{q.ball(14,39,5.4,5,g);q.ell(10,43,2,1.4,'#6fae30');});
    eye(p,11.5,37.5,3.8,4,'#f0b020',{glow:'#fff0a0'});
  },
  mini(p,f){
    mini(p,f?['','','......vww.....','.....vwwwwwww.','....vwvwwvwwww','.hegvvwwwwwww.','.eegggvwwvww..','..gggGggggg...','...G..G..GGgg.']
      :['......vww.....','.....vwwwv.ww.','.....vwwvvwwww','.....vwvwwwvww','....vwvwwvwww.','.hegvvwwwwww..','.eegggvww.....','..gggGggggg...','...G..G..GGgg.'],
      {w:'#ecfce8',v:'#7cc48c',g:'#a4e058',G:'#5fa030',e:'#f8b820',h:'#fff8d0'},{x:1,y:2});
  }});

// Springtail: a round, spotted, globular one, its forked spring cocked underneath.
defBug('springtail',{latin:'Dicyrtomina minuta',size:'1–2.5 mm',
  fact:'Escapes by backflipping at up to 368 spins a second. It cannot seem to do it forwards.',
  draw(p,f){
    const y=f?1:0,r=['#9a5a50','#d49064','#f2bc84','#fcd8a4','#fff0cc'],h=['#8a4454','#c46e68','#e89c80','#f6bc9c','#ffdcc0'],plum='#8a3a78',pl='#b45a94',sp=ramp('#f0dcb8');
    for(const[a,b,c]of[[24,16,14],[33,33,35],[40,48,51]])leg(p,[[a,42+y],[b,48],[c,57]],ramp('#c47860'),1.3,.6);
    // the furcula: hinged at the tail, folded forward, forked at the tip
    part(p,q=>{const s=f?1:0;q.limb([[50,44],[45,53+s]],2.6,2,sp);q.limb([[45,53+s],[33,52],[24,54]],1.7,.6,sp);q.limb([[45,54+s],[34,57],[25,59]],1.7,.6,sp);});
    p.at(0,y);
    part(p,q=>{q.ball(41,28,17,16.5,r,{dither:.4});q.clip();                             // big round abdomen
      q.ell(54,29,4.6,8,plum);q.ell(54,26,2,3,pl);q.ell(42,13.5,7,2.6,plum);q.ell(33,24,2.8,4,plum);q.ell(43,27,3.4,3,plum);q.ell(43,26,1.4,1,pl);q.ell(36,37,4,2.2,plum);q.ell(48,38,4,2.2,plum);
      q.ell(34,17,2.4,1.6,'#fff4d8');q.set(37,20,'#fff4d8');});
    part(p,q=>q.ball(54,41,4.6,4,r));
    part(p,q=>{q.limb([[14,24],[12,15]],1.6,1.4,h);q.limb([[12,15],[4,6+(f?1:0)]],1.5,.8,ramp(plum));});
    part(p,q=>{q.ball(18,32,10,10,h,{dither:.4});q.clip();q.ell(24,40,7,3,h[1]);});
    part(p,q=>{q.limb([[22,24],[23,14]],1.7,1.5,h);q.limb([[23,14],[15,4+(f?1:0)]],1.6,.8,ramp(plum));});
    p.at(0,0);
    for(const[a,b,c]of[[21,10,7],[30,25,24],[37,40,41]])leg(p,[[a,42+y],[b,48],[c,57]],h,1.6,.7);
    p.at(0,y);p.ell(14.5,31,4.2,4.8,'#3a1838');p.rect(12,28,2,3,'#ffffff');p.set(16,34,'#d88cb8');p.ell(20.5,36.5,2,1.2,'#ffc0a8');p.path([[10,38],[12,39],[14,38]],'#8a3a40');
  },
  mini(p,f){const y=f?1:3;
    if(f){p.line(11,12,6,14,'#6a3048');p.line(6,14,4,14,'#6a3048');}
    mini(p,['p..p..........','.p..p.ppoo....','.h..hoooooop..','hhhhhopooopop.','hkwhhooooooopp','hkkhhoopooooop','hhhhhooooopoo.','.hhh..oooooo..'],
      {p:'#94408a',o:'#fcd8a4',h:'#f0a488',k:'#3a1838',w:'#ffffff'},{x:1,y});
    if(!f)steps(p,[4,7,10],12,f,'#6a3048');
  }});

// Walking stick: all elbows, pretending very hard to be a twig.
defBug('stickbug',{latin:'Carausius morosus',size:'70–85 mm',
  fact:'A female can have hundreds of daughters without ever meeting a male. Most keepers never see a male at all.',
  draw(p,f){
    const b=ramp('#a88448'),d=ramp('#7c6238'),s=f?1:0;
    leg(p,[[20,24],[9,32],[6,57]],d,1.1,.5);leg(p,[[33,32],[42,18],[51,57]],d,1.1,.5);leg(p,[[42,38],[52,24],[60,57]],d,1.1,.5);
    p.at(s,0);leg(p,[[17,21],[10,10],[2,3]],d,1.4,.6);p.at(0,0);                       // far foreleg held out like a bare twig
    part(p,q=>{q.limb([[12+s,16],[20+s,23],[31,31],[45,40],[59,46]],2.8,1.8,b);
      for(const[x,y]of[[21+s,24],[31,31],[38,35.5],[45,40],[52,43]]){q.ell(x,y,1.2,3.2,b[1]);q.line(x+2,y-1.6,x+5,y,b[4]);}
      q.poly([[36,33],[39,26],[42,36]],b[2]);q.poly([[49,40],[53,34],[54,43]],b[2]);     // bark thorns
      q.ell(59,47,1.6,1.6,b[1]);
      q.clip();q.line(24,28,30,33,'#7e9a48');q.line(24,29,30,34,'#7e9a48');q.line(39,38,44,41,'#7e9a48');});   // a little moss
    part(p,q=>{q.ball(11.5+s,15,4.8,3.8,b,{rot:.6});q.ell(7.5+s,17,1.6,1.2,b[1]);});
    hair(p,[[9+s,12],[7+s,6],[13+s,0]],d[0]);hair(p,[[13+s,11],[16+s,5],[25+s,2-s]],d[0]);
    leg(p,[[20+s,25],[25,39],[15,57]],b,1.5,.6);leg(p,[[33,34],[25,45],[28,57]],b,1.5,.6);leg(p,[[41,39],[50,46],[42,57]],b,1.5,.6);
    p.set(20+s,26,'#e04840');p.set(21+s,27,'#e04840');p.set(20+s,27,'#e04840');p.set(21+s,28,'#b83030');   // red armpits, true to life
    p.ell(9.5+s,14,1.6,1.9,'#181018');p.rect(9+s,13,1,2,'#ffffff');
  },
  mini(p,f){const b='#a88448',d='#4a3420',s=f?1:0;
    p.path([[2,4],[5,6],[9,9],[13,11]],b);p.path([[2,5],[5,7],[9,10],[13,12]],'#7c6238');p.rect(1,3,3,3,'#c09c5c');p.outline('auto',{k:.3});
    p.line(1,2,0,0,d);p.line(3,2,5,0,d);p.set(2,4,'#181018');p.set(1,3,'#ffffff');
    p.path([[5,8],[3+s,10],[2+s,14]],d);p.path([[8,9],[10,5],[12,4+s]],d);p.path([[8,11],[7-s,14]],d);p.path([[11,12],[11+s,14]],d);p.path([[11,10],[14,8],[15,13]],d);p.path([[5,6],[7,3],[9-s,2]],d);
  }});

// Praying mantis: up on its hind four, hooks cocked, wings flared.
defBug('mantis',{latin:'Mantis religiosa',size:'50–75 mm',
  fact:'Scientists proved mantises see in 3D by fitting them with tiny 3D glasses, stuck on with beeswax.',
  draw(p,f){
    const g=ramp('#6cbf3c'),l=ramp('#96d858'),d=ramp('#4c9434'),a=f?1:0;
    // one raptorial arm: shoulder, elbow, wrist, hook tip, with spines along the closing edge
    const arm=(S,E,W,T,r)=>{part(p,q=>q.limb([S,E],2.4,2.4,r));
      part(p,q=>{q.limb([E,W],3.6,2.2,r);q.limb([W,T],1.8,.8,r);});
      const L=Math.hypot(W[0]-E[0],W[1]-E[1]),nx=(W[1]-E[1])/L,ny=(E[0]-W[0])/L;
      for(let i=1;i<6;i++){const x=lerp(E[0],W[0],i/6)+nx*4,y=lerp(E[1],W[1],i/6)+ny*4;p.line(x,y,x+nx*2-1,y+ny*2,'#1f3a18');}};
    part(p,q=>{const w=wing(36,38,59,15+a,7,9,{peak:1.5});q.gpoly(w.pts,['#8a5a38','#c08a50','#e8bc78','#f8dca0'],{from:[60,12],to:[36,42]});q.clip();for(const s of[-.6,-.2,.2,.6])w.vein(q,s,'#a06a3c');});
    leg(p,[[34,42],[26,40],[20,57]],d,1.3,.6);leg(p,[[41,44],[52,40],[60,57]],d,1.3,.6);
    part(p,q=>{q.limb([[35,41],[45,48],[58,52]],5.6,3,l);q.clip();for(const x of[41,46,51,56])q.line(x,40,x-3,58,l[1]);});   // abdomen
    part(p,q=>{const w=wing(32,36,61,40+a,5,8,{peak:1.2});q.gpoly(w.pts,g,{from:[36,32],to:[58,52]});q.clip();w.vein(q,-.3,g[4]);w.vein(q,.3,g[1]);w.vein(q,.7,g[1]);});
    leg(p,[[33,44],[26,49],[28,57]],g,1.5,.6);leg(p,[[39,47],[47,50],[45,57]],g,1.5,.6);
    p.at(0,a);arm([28,26],[17,33],[7,18],[2,30],d);p.at(0,0);
    part(p,q=>{q.limb([[36,41],[31,28],[27,17]],4.6,2.8,g);q.clip();q.line(36,36,29,17,g[4]);});                            // long neck
    p.at(0,-a);arm([32,29],[23,43],[9,33],[5,46],l);
    p.ell(28,36,1.6,1.8,'#20182c');p.set(28,36,'#ffffff');p.at(0,0);                                                       // eyespot of the real thing
    hair(p,[[22,8],[19,3],[11,0]],d[0]);hair(p,[[26,8],[29,3],[38,1+a]],d[0]);
    part(p,q=>{q.poly([[13,8],[21,5.5],[33,8],[31,14],[24,22],[21,22],[14,14]],l[2]);q.clip();q.ell(21,8,6,2,l[4]);q.line(31,13,24,22,l[1]);q.line(30,12,24,20,l[1]);});
    eye(p,14,11,3.4,4.6,'#c4e880',{pupil:'#20301c',pr:1,px:-.5,py:1});eye(p,31,11,3,4.2,'#c4e880',{pupil:'#20301c',pr:1,px:-.5,py:1});
    p.path([[10,5],[14,6],[18,9]],d[0]);p.path([[35,5],[31,6],[28,9]],d[0]);p.line(20,19,23,19,d[0]);p.set(22,20,d[0]);   // a hard stare
  },
  mini(p,f){
    mini(p,['.e.ll.e.......','.kllllk.......','..llll........',f?'g..ll.........':'...ll.........',f?'gg.gl.........':'gg.gl.........',f?'.ggggl...GGG..':'g.gggl...GGG..','..g.glGGGGGGG.','....glGGgGGG..','.....gggggg...'],
      {l:'#b4ec70',g:'#74c840',G:'#3f8a34',e:'#e8ffb0',k:'#1c3018'},{x:1,y:2,k:.26});steps(p,[7,10,12],12,f,'#1f4020');
  }});

// Giraffe weevil: a red lacquer box with a crane on the front.
defBug('weevil',{latin:'Trachelophorus giraffa',size:'15–25 mm',
  fact:'Males settle arguments by neck-wrestling. The female rolls a leaf into a tidy tube and puts exactly one egg in it.',
  draw(p,f){
    const k=ramp('#4e485e'),r=ramp('#e03028'),n=f?1:0;
    leg(p,[[34,45],[26,44],[21,57]],k,1.2,.6);leg(p,[[42,46],[38,51],[35,57]],k,1.2,.6);leg(p,[[49,45],[58,47],[60,57]],k,1.2,.6);
    part(p,q=>q.ball(43,46,12,5,k));                                                   // belly
    part(p,q=>{q.poly([[30,33],[36,28],[50,28],[57,34],[58,43],[51,48],[34,48],[29,41]],r[2]);q.clip();q.ball(43,38,16,12,r,{spec:true,rot:.12});q.line(30,32,58,38,r[0]);
      for(const[a,b]of[[36,38],[41,39],[46,40],[51,41],[35,42],[40,43],[45,44],[50,45]])q.set(a,b,r[0]);q.ell(35,30.5,3,1.2,'#ffa890');});
    leg(p,[[33,44],[20,48],[13,57]],k,1.6,.7);leg(p,[[40,48],[30,51],[28,58]],k,1.6,.7);leg(p,[[49,47],[52,52],[49,58]],k,1.6,.7);
    // the crane: long pronotum, hinge, longer head
    part(p,q=>{q.limb([[33,40],[28,25],[25,10]],5.4,2.1,k);q.clip();q.line(27,36,22,12,k[4]);q.line(28,37,23,12,k[3]);});
    part(p,q=>q.ball(25,8.5,3.4,3.4,k));
    p.at(0,n);
    hair(p,[[7,16],[2,12],[3,6]],k[0]);hair(p,[[9,18],[4,23],[5,29]],k[0]);p.rect(2,4,2,3,k[0]);p.rect(5,29,2,3,k[0]);
    part(p,q=>{q.limb([[24,8.5],[17,11]],2.2,2.8,k);q.ball(14.5,12.5,4.4,3.6,k,{rot:-.3});q.limb([[12,13.5],[5,18]],2.3,1.7,k);q.clip();q.line(23,6,17,8.5,k[4]);});
    eye(p,14,11.5,2.3,2.5,'#f0b048',{g:1});
  },
  mini(p,f){
    mini(p,['.kkkkk........','kekkkkk.......','k...kkk.......','....kkk.......','....kk..rrr...','....kkrrRrrrr.','....kkkrrrrrRr','....kkkrrRrrrR','.....kkkkkkkk.'],
      {k:'#584f6c',e:'#ffc860',r:'#ec3c30',R:'#a81c28'},{x:1,y:2+(f?0:0),k:.28});steps(p,[5,8,12],12,f);
  }});

// Bombardier beetle, firing over its own back.
defBug('bombardier',{latin:'Brachinus crepitans',size:'6–10 mm',
  fact:'Mixes two chemicals in its rear and fires them at 100 °C, with an audible pop. It can aim.',
  draw(p,f){
    const o=ramp('#e87830'),b=ramp('#2f7f98'),n=f?1:0;
    // boiling jet: thin and orange at the nozzle, a fat white cloud by the time it gets to you
    const puffs=[[54,20,3],[51,15,4],[46,11,5],[39,9,5.5],[33,13,4],[30,7,6],[21,11,7],[25,16,4],[12,10-n,6],[15,17,4],[7,14+n,4]];
    part(p,q=>{q.limb([[52,31],[54,20]],1,3,['#e07828','#f0a038']);for(const[x,y,r]of puffs)q.ell(x,y,r,r*.85,'#f0a840');
      q.clip();q.line(52,31,54,20,'#fff0a0');for(const[x,y,r]of puffs){q.ell(x-.8,y-1,r*.86,r*.7,'#fbe08c');}for(const[x,y,r]of puffs)q.ell(x-1.2,y-1.8,r*.66,r*.5,'#ffffff');},{line:'#b0602c'});
    for(const[x,y]of[[3,22-n],[20,22],[60,12+n]])p.rect(x,y,2,2,'#fff0a8');
    leg(p,[[22,45],[13,44],[7,56]],o,1.3,.6);leg(p,[[32,45],[30,51],[24,57]],o,1.3,.6);leg(p,[[42,42],[54,45],[60,57]],o,1.3,.6);
    part(p,q=>{q.ball(45,35,9,7.5,ramp('#5a3a34'),{rot:-.4});q.limb([[50,32],[53,28]],2.4,1.8,ramp('#8a5a40'));});            // abdomen tip and nozzle
    part(p,q=>{q.poly([[23,33],[33,24],[45,23],[51,31],[50,40],[41,48],[27,48],[22,42]],b[2]);q.clip();q.ball(36,36,17,13,b,{rot:-.35});
      q.line(25,34,49,27,b[0]);for(const d of[4,8,12])q.line(27,36+d,51,28+d,b[1]);q.line(31,29,40,25.5,'#9ce8e0');q.line(32,28,37,26,'#e0fff8');});
    part(p,q=>{q.ball(21,41,6,6.6,o,{rot:-.4});q.clip();q.line(17,37,24,45,o[1]);});
    leg(p,[[23,47],[16,50],[13,58]],o,1.6,.7);leg(p,[[31,48],[37,53],[33,58]],o,1.6,.7);leg(p,[[41,46],[48,50],[50,58]],o,1.6,.7);
    hair(p,[[10,39],[5,33],[1,34]],o[0]);hair(p,[[12,38],[9,30],[3,26+n]],o[0]);
    p.at(0,n);
    part(p,q=>{q.ball(13,44,5.6,5,o,{spec:'#ffe0a0'});q.limb([[9,46],[5,48]],1.4,.8,o);});
    eye(p,11.5,42.5,2.6,2.8,'#3a3048',{g:1});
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
    const b=['#40241f','#6a3f2c','#94603c','#b98450','#d8ac78'],h=['#3a1e20','#5e3329','#865036','#aa7048','#cc9868'],k=ramp('#5a3a30'),gold='#e0bc6c',w=['#5c3a26','#7c5434','#a07446','#bc9058','#d4ac70'];
    const tuft=(q,x,y,s)=>{q.ell(x,y,s,s*.45,gold);q.line(x-s+1,y-1,x,y-1,'#f8e4a8');};                                  // patch of yellow hair
    // a chunk of roof beam with the round holes this beetle is hated for
    part(p,q=>{q.poly([[3,54],[8,51],[61,51],[60,60],[5,60]],w[2]);q.rect(6,51,54,2,w[4]);q.rect(5,53,55,1,w[3]);for(const[x,y,l]of[[9,56,14],[28,55,10],[41,57,15],[14,58,20]])q.line(x,y,x+l,y,w[1]);q.line(5,60,60,60,w[0]);
      q.ell(54,55,1.8,1.6,w[0]);q.ell(27,58,1.6,1.3,w[0]);});
    for(const[a,b2,c]of[[23,20,17],[36,35,33],[49,58,60]])leg(p,[[a,42],[b2,46],[c,51]],k,1.4,.8);
    part(p,q=>{q.ball(42,29,18.5,16,b,{rot:.1});q.clip();q.line(26,16,60,27,b[0]);q.line(27,15,60,26,b[3]);              // wing cases
      for(const[x,y,s]of[[34,15,3],[43,16,2],[36,23,3],[45,22,3],[54,26,3],[40,30,3],[49,31,3],[57,33,2],[34,34,2],[44,38,3],[53,39,2]])tuft(q,x,y,s);});
    for(const[a,b2,c]of[[27,28,24],[39,41,39],[50,53,50]])leg(p,[[a,43],[b2,48],[c,53]],k,1.7,.9);
    // the hood, then the head nodding out from under it (it knocks on frame 1)
    p.at(0,f?1:0);
    part(p,q=>{q.ball(23,29,13,14,h,{rot:.3});q.clip();q.ell(12,38,7,6,h[0]);for(const[x,y,s]of[[19,19,3],[27,18,2],[31,26,3],[22,27,3],[28,36,3]])tuft(q,x,y,s);});
    p.at(f?1:0,f?6:0);
    hair(p,[[11,34],[6,30],[2,32]],k[0]);p.rect(1,32,2,5,h[2]);
    part(p,q=>{q.ball(12,38,6.6,6,h);q.ell(8,42,2.6,1.6,h[1]);});
    eye(p,9.8,37,2.6,3,'#f0b050',{pupil:'#28181c',pr:.9,px:-.4,g:1});
    p.at(0,0);
    if(f)for(const[x,y,X2,Y2]of[[1,43,3,45],[0,48,2,48],[20,50,22,48]])p.line(x,y,X2,Y2,'#fff4c0');
  },
  mini(p,f){
    mini(p,['.....hhhh.....','...hhhyhhbbb..','..hhhhhhbbybb.','..hhyhhhbbbbbb','..hhhhhhybbbyb','.hhhhyhhbbbbbb','..HHHhhbbybbb.','.....HHBBBBB..'],
      {h:'#8a5238',H:'#4a2824',b:'#b07c4c',B:'#6a3f2c',y:'#f0cc78'},{x:1,y:3});
    const y=f?1:0;p.rect(1,9+y,3,3,'#6a3a30');p.line(0,9+y,0,11+y,'#2a1418');p.line(1,12+y,3,12+y,'#2a1418');p.rect(1,9+y,2,2,'#f8b850');p.set(1,10+y,'#28181c');steps(p,[5,8,11],11,f,'#2a1418',3);
  }});

// Trapdoor spider, caught answering the door.
defBug('trapdoor',{latin:'Bothriocyrtum californicum',size:'18–33 mm',
  fact:'The oldest spider ever recorded was a trapdoor spider called Number 16. She lived 43 years, all of them in the same burrow.',
  draw(p,f){
    const c=ramp('#6a3a34'),d=ramp('#4e2c30'),ab=ramp('#9a7468'),earth=ramp('#8a6844'),a=f?1:0;
    // the lid: moss outside, silk inside, cork-thick rim
    part(p,q=>{q.ell(44,19+a,16,17,'#5c4630');q.ring(44,19+a,16,17,'#6f9a3c',2);q.ell(43,20+a,13,14,'#d8ccb4');q.ell(42.5,19+a,12,12.6,'#efe8d8');q.ring(42.5,20+a,8.5,9,'#d8ccb4');q.ring(42.5,20+a,4.5,5,'#d8ccb4');
      for(const[x,y]of[[32,8],[37,4],[49,4],[56,11],[59,20]])q.ell(x,y+a,2,1.6,'#88b848');});
    // burrow mouth
    part(p,q=>{q.ell(44,50,18,8.5,earth[2]);q.ell(43,48,17,7,earth[3]);q.ell(44,49,14.5,5.6,'#e4dccc');q.ell(44,49.4,13,4.6,'#1c1218');for(const[x,y]of[[29,54],[36,57],[52,56],[59,51]])q.ell(x,y,1.6,1.1,earth[1]);});
    // four far legs
    for(const L of[[[23,38],[17,25],[8,29],[4,38]],[[27,37],[26,22],[17,19],[12,22]],[[31,37],[35,23],[29,16],[24,14]],[[34,38],[47,28],[54,34],[57,44]]])leg(p,L,d,2,1);
    part(p,q=>q.ball(43,41,10,9,ab,{dither:.5}));                                       // velvety abdomen, still half indoors
    part(p,q=>{q.ball(28,41,10.5,8.5,c,{spec:'#ffd8c0'});q.clip();q.ell(33,40,1.6,2.4,c[0]);q.line(30,36,33,39,c[1]);q.line(30,45,33,42,c[1]);});
    // jaws and fangs
    part(p,q=>{q.ball(14,42,5,4.6,d);q.limb([[11,45],[9,50],[12,53]],1.2,.5,ramp('#3a2428'));});
    part(p,q=>{q.ball(18.5,44,6,5.4,c,{spec:'#e8a890'});q.limb([[15,48],[13,53],[16,56]],1.5,.6,ramp('#3a2428'));});
    // four near legs, thick as furniture
    for(const L of[[[23,46],[12,37],[5,45],[2,55]],[[27,48],[20,50],[14,57],[9,58]],[[32,48],[34,53],[28,58],[22,60]],[[36,46],[48,46],[53,53],[59,59]]])leg(p,L,c,2.6,1.2);
    // eight eyes huddled on one little bump: two that matter
    part(p,q=>{q.ball(20.5,36,6,4.6,c,{spec:'#ffd8c0'});});
    p.ell(18,36,1.9,2.1,'#140c14');p.rect(17,34.6,1,2,'#ffffff');p.ell(23,35.5,1.6,1.9,'#140c14');p.set(22.6,34.5,'#ffffff');for(const[x,y]of[[20,32],[21,39],[26,38]])p.set(x,y,'#140c14');
  },
  mini(p,f){const k='#3a1c24',c='#8a4a3c',s=f?1:0;
    mini(p,['.......cc.....','......ccaaaa..','..ccccccaAaaa.','.kwkcccCaaaaa.','.kkkccCCaaaA..','.ccccCC.AAA...'],{c:'#a05a48',C:'#6c3430',a:'#b89484',A:'#8a6458',k:'#180c14',w:'#ffffff'},{x:1,y:6,k:.28});
    for(const P of[[[5,7],[4,4],[1+s,4]],[[7,6],[7,3],[4-s,1]],[[9,6],[11,2],[13-s,2]],[[11,7],[14,5],[15,8+s]]])p.path(P,k);
    for(const P of[[[3,11],[1,11],[0+s,14]],[[5,12],[4,13],[3-s,15]],[[8,12],[9,13],[8+s,15]],[[10,11],[13,12],[13-s,14]]]){p.path(P,k);p.set(P[1][0],P[1][1]-1,c);}
  }});

// Mole cricket: a cricket from the neck back, a mole from the neck forward.
defBug('molecricket',{latin:'Gryllotalpa gryllotalpa',size:'35–46 mm',
  fact:'Digs a burrow shaped like a trumpet, then sings inside it. The ground does the amplifying.',
  draw(p,f){
    const b=['#5a3324','#8a5530','#b88040','#d8a860','#f0d090'],d=['#40241e','#623a28','#8a5832','#ac7a44','#cc9c60'],l=['#7a4a34','#b07c4c','#dcae70','#f0cc94','#fff0c8'],cl=['#2c1a20','#4c2e2c','#7a4c38','#b08058','#e8c8a0'],a=f?1:0;
    // a digging hand: square palm, four big claws. (x,y) wrist, ang = where the fingers point
    const spade=(x,y,ang,r,s)=>{const cs=Math.cos(ang)*s,sn=Math.sin(ang)*s,P=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs];
      part(p,q=>{for(const[v,len,sp]of[[-6,9,-3],[-2,11,-1],[2,10.5,1.4],[5.6,8,4]])q.limb([P(7,v),P(11,v+sp*.4),P(7+len,v+sp*1.6)],2.3*s,.5,cl);});
      part(p,q=>{q.poly([P(-3,-4),P(4,-7.5),P(10,-8),P(11,0),P(10,7.5),P(4,7),P(-3,4)],r[2]);q.clip();const c=P(4,0);q.ball(c[0],c[1],10*s,9*s,r);});};
    hair(p,[[57,39],[61,32],[62,25]],d[0]);hair(p,[[57,42],[61,45],[62,51]],d[0]);        // tail feelers
    leg(p,[[44,40],[53,31],[58,57]],d,1.8,.6);leg(p,[[33,44],[31,51],[29,58]],d,1.4,.6);
    part(p,q=>q.limb([[28,26],[22,20]],4,3.6,d));spade(18,17+a,Math.PI*1.08,d,.8);           // far hand, raised
    part(p,q=>{q.limb([[39,40],[49,43],[57,42]],7.6,3,l);q.clip();for(const x of[44,48,52,56])q.line(x,32,x-2,54,l[1]);});   // soft abdomen
    part(p,q=>{const w=wing(35,32,59,36,3,6,{peak:1.1});q.gpoly(w.pts,['#6a4024','#94602f','#bc8a4c','#dcb478']);q.clip();for(const s of[-.4,.1,.6])w.vein(q,s,'#6a4024');});
    leg(p,[[40,45],[50,50],[54,58]],b,1.6,.6);
    part(p,q=>{q.limb([[44,42],[51,32],[46,46]],3.2,1.5,b);q.limb([[46,46],[49,52],[44,58]],1.4,.7,b);});                       // hopping leg it hardly uses
    part(p,q=>{q.ball(30,35,12.5,12,b,{rot:.15});q.clip();q.curve(21,27,28,23,36,26,b[4]);q.curve(38,27,42,35,37,45,b[1]);});   // big velvet collar
    hair(p,[[14,33],[8,30],[2,33]],d[0]);hair(p,[[15,32],[10,27],[4,27]],d[0]);
    part(p,q=>{q.ball(17,37,7,6.2,d);q.limb([[11,40],[8,43]],1.2,.8,l);});
    eye(p,15.5,35.5,2.6,2.9,'#3a2430',{g:1});p.set(20,32,'#f8d890');
    part(p,q=>q.limb([[29,42],[23,46]],4.6,4.2,b));spade(20,47-a,Math.PI*.94,b,1);             // near hand, planted
  },
  mini(p,f){
    mini(p,[f?'.dd...........':'..............',f?'d.dd..........':'.dd...........','.dddbllb......','.d..blbbbdddd.','..hhbbbbbdDDdd','.hkwhbbbblllll','.hkkhbbbBlLlL.','.ddhhbbB.lll..','dBBBbb........',f?'.BbBb.........':'.BBBb.........','dBBb..........'],
      {b:'#c08848',l:'#e8c080',L:'#b07c4c',B:'#8a5530',d:'#7a4a2c',D:'#a07040',h:'#94603c',k:'#281820',w:'#ffffff'},{x:1,y:2,k:.28});steps(p,[8,10,12],12,f);p.line(14,8,15,6,'#4a2c20');
  }});

// Velvet worm: blue plush on fifteen pairs of stubby legs. Shoots glue from its face.
defBug('velvetworm',{latin:'Euperipatoides rowelli',size:'30–50 mm',
  fact:'It catches dinner by squirting glue from both sides of its face. They hunt in packs, and the bossiest female always eats first.',
  draw(p,f){
    const b=['#28305e','#3c5290','#5078c0','#74a0dc','#a4c8f0'],o='#f89c58',a=f?1:0;
    // one stretch of worm: legs first, then the ringed, dotted tube
    const tube=(path,r0,r1,rings,nLegs,legLen)=>{
      const seg=[];let L=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(l);L+=l;}
      const pt=t=>{let s=t*L;for(let i=0;i<seg.length;i++){if(s<=seg[i]||i===seg.length-1){const u=s/seg[i],A=path[i],B=path[i+1];return[lerp(A[0],B[0],u),lerp(A[1],B[1],u),(B[0]-A[0])/seg[i],(B[1]-A[1])/seg[i]];}s-=seg[i];}};
      for(let i=0;i<nLegs;i++){const[x,y]=pt((i+.6)/nLegs),r=lerp(r0,r1,(i+.6)/nLegs),s=(i+a)%2;leg(p,[[x,y+r*.5],[x-2+s,y+r+legLen]],['#28305e','#344880','#4668a8','#6890cc','#90b8e8'],2.4,1.7);p.rect(x-3+s,y+r+legLen+1,3,1,'#f0d0a0');}
      part(p,q=>{q.limb(path,r0,r1,b);q.clip();
        for(let i=1;i<rings;i++){const t=i/rings,[x,y,dx,dy]=pt(t),r=lerp(r0,r1,t);q.line(x-dy*r,y+dx*r,x+dy*r,y-dx*r,b[i%2?1:2]);if(i%2)for(const k of[-.6,-.1,.45])q.rect(x+dy*r*k,y-dx*r*k,1,1,o);}});};
    tube([[56,34],[52,23],[43,18],[32,20]],6.4,2.6,11,4,3);                                    // the far half, doubling back
    tube([[14,24+a],[19,37],[30,44],[44,44],[55,34]],7,7,19,6,4);                             // the near half
    // head: ringed feelers, tiny eyes, glue nozzle
    for(const P of[[[17,17],[17,9],[23,3+a]],[[10,17],[7,10],[2,6-a]]]){part(p,q=>{q.limb(P,1.8,1,b);q.clip();for(let y=2;y<17;y+=2)q.line(0,y,30,y,b[1]);});}
    p.at(0,a);
    part(p,q=>{q.ball(13,23,8.4,8.4,b);q.clip();for(const[x,y]of[[18,19],[20,24],[15,17],[18,28]])q.set(x,y,o);});
    p.ell(9.5,22,2.4,2.8,'#141428');p.rect(8,20,2,2,'#ffffff');p.set(10,24,'#6c88c8');p.ell(17,22,1.4,2.2,'#141428');p.set(17,21,'#ffffff');
    p.path([[7,28],[9,29],[12,28]],'#1c2450');p.set(15,26,o);p.set(6,26,o);
    // glue nozzle on the cheek
    part(p,q=>q.limb([[17,28],[14,32]],2.2,1.5,['#3c5290','#6488cc','#8cb0e8','#b4d0f8','#e0f0ff']));
    p.at(0,0);
    if(f)p.path([[12,34],[9,35],[8,37],[5,37],[4,39],[1,39]],'#ffffff');else p.path([[13,34],[12,36]],'#ffffff');
  },
  mini(p,f){
    mini(p,['b...b.........','.b.b..........','.bbbb....bbb..','bkwbbb..bbobb.','bkkbob.bbbBBbb','bbbbbbobbbo.Bb','.bbbobbbobbb..','..BBbbobbbB...'],{b:'#5c88d0',B:'#34509a',o:'#f8a060',k:'#141428',w:'#ffffff'},{x:1,y:3,k:.3});
    for(const[i,x]of[3,6,9,12].entries())p.rect(x-((i+f)%2),11,2,(i+f)%2?2:3,'#28386c');
  }});

// ═══ THE SEA AND THE MOON ═══════════════════════════════════════════

// Giant isopod: a pillbug the size of a loaf, with sunglasses.
defBug('isopod',{latin:'Bathynomus giganteus',size:'190–360 mm',
  fact:'One in a Japanese aquarium went five years without eating. The keepers kept offering.',
  draw(p,f){
    const s=['#6c5478','#9a80a0','#c8aec0','#e4d0d8','#faf0f0'],l=['#5c4668','#8c7090','#b89cb0','#d8c0cc','#f0e0e8'],a=f?1:0;
    hair(p,[[12,44],[5,50],[2,58]],s[0]);
    for(let i=0;i<7;i++){const x=16+i*5.6;leg(p,[[x,46],[x-4,50],[x-3+(i%2?a:-a),56]],['#4c3a5c','#6c5478','#8c7090'],1.3,.7);}   // far legs
    // tail fan
    part(p,q=>{for(const[x,y]of[[62,47],[61,41],[57,35]])q.poly([[50,38],[x,y],[x-1,y+5],[50,49]],l[2]);q.ball(54,43,6,6.4,l);q.clip();q.line(50,42,61,44,l[1]);});
    p.at(0,a);
    const cut=q=>q.rect(0,49,64,16,null);
    for(const[x,r]of[[52,10],[49.5,11],[47,12]])part(p,q=>{q.ball(x,42,6,r,l);cut(q);});                                  // small tail rings
    for(let i=6;i>=0;i--)part(p,q=>{const r=[13,15,16.4,17,16.8,16,14.4][i];q.ball(16+i*4.8,40-(i?0:-1),10,r+3,s,{light:[-.35,-.8]});cut(q);q.clip();q.line(18+i*4.8,24,24+i*4.8,31,s[4]);});   // seven great plates
    p.at(0,0);
    for(let i=0;i<7;i++){const x=15+i*5.8;leg(p,[[x,47+a],[x-3,52],[x-5+(i%2?a:-a),58]],l,1.8,.9);}                          // seven near legs
    p.at(0,a);
    part(p,q=>{q.ball(14,38,10,10,s,{light:[-.4,-.75]});q.clip();q.curve(5,33,14,27,24,33,s[1]);q.ell(8,46,4,2.6,s[1]);});    // head shield
    part(p,q=>{q.poly([[10,36],[22,34],[18,43],[12,42]],'#2c3a5c');q.clip();q.line(12,37,19,36,'#88b8e0');q.line(12,38,16,37,'#d8f4ff');q.set(17,41,'#5c80b0');},{line:'#2a2038'});
    part(p,q=>{q.poly([[4,36],[7,36],[7,41],[5,41]],'#2c3a5c');q.set(5,37,'#d8f4ff');},{line:'#2a2038'});
    leg(p,[[10,46],[4,47],[1,54],[3,59-a]],l,1.4,.5);part(p,q=>{q.limb([[7,43],[2,40]],1.2,.7,l);});
    p.line(9,46,12,47,s[0]);
  },
  mini(p,f){
    mini(p,['.....llwlwl...','...lwllwllwll.','..lwllwllwllwl','.llwllwllwllwl','lnnllwllwllwll','lncnlLwLlwLlLl','lllllLLwLLwLLL','LLLL......LLL.'],{l:'#d4bccc',w:'#fbf2f4',L:'#8c7090',n:'#24304c',c:'#a8e0ff'},{x:1,y:4,k:.32});steps(p,[2,4,6,8,10,12],12,f,'#4c3a5c');
  }});

// Water bear: a gummy bear with eight stubby legs and a vacuum-cleaner mouth.
defBug('tardigrade',{latin:'Milnesium tardigradum',size:'up to 1 mm',
  fact:'A lander carrying thousands of dried ones crashed into the Moon in 2019. Nobody has been up to check on them.',
  draw(p,f){
    const r=['#8c4a34','#c47e3c','#ecb254','#f8d484','#fff2c0'],d=['#6c3634','#9c5c34','#c88c44','#dcac60','#ecc888'],a=f?1:0;
    // stubby leg ending in a spray of claws
    const stub=(x,y,x2,y2,c,w)=>{part(p,q=>q.limb([[x,y],[x2,y2]],w,w*.8,c));for(const k of[-3,-.6,1.8]){p.line(x2+k,y2+w*.8,x2+k-1.6,y2+w*.8+2.6,'#fff4dc');p.line(x2+k+1,y2+w*.8,x2+k-.6,y2+w*.8+2.6,'#5a3038');}};
    stub(15,42,11,49,d,4.6);stub(29,44,25,50,d,4.6);stub(41,44,38,50,d,4.6);stub(53,42,57,49,d,4);
    p.at(0,a);
    part(p,q=>{q.ball(52,38,9,10.5,r);q.ball(44.5,31,13,15.5,r);q.ball(33,27,13.5,16.5,r);q.ball(21,28,11,14,r);
      q.clip();for(const[x,y,h]of[[27,11,33],[40,12,34],[52,18,32]]){q.curve(x,y,x+5,y+h/2,x-1,y+h,r[1]);q.curve(x+1,y,x+6,y+h/2,x,y+h,r[4]);}});
    p.at(0,0);
    stub(22,43,17,52,r,5.4);stub(35,45,32,53,r,5.6);stub(48,44,47,52,r,5.2);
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
    const c=['#1e2244','#46527e','#2c3560','#7c94bc','#b8d0e4','#f4fcff'],k=['#141830','#2c3558','#4a5884','#7c90b8','#b4c8e0'],mg='#ff4fb0',cy='#48f0e0',gr='#a8ff60',a=f?1:0;
    // radio waves off the aerial tips
    for(const s of f?[5,10]:[7.5])for(let t=-12;t<=12;t++){const u=t/12*.55;p.set(9-Math.cos(u)*s,11+Math.sin(u)*s,s>8?'#2ab8b8':cy);p.set(33+Math.cos(u)*s,8+Math.sin(u)*s,s>8?'#2ab8b8':cy);}
    for(const L of[[[20,46],[10,46],[4,55]],[[32,48],[27,53],[20,57]],[[46,46],[56,48],[61,57]]])leg(p,L,k,1.5,.6);
    // telescopic aerials: three stages and a red bobble
    for(const[P,T]of[[[17,32],[9,11]],[[22,30],[33,8]]]){const m=u=>[lerp(P[0],T[0],u),lerp(P[1],T[1],u)];part(p,q=>{q.limb([m(0),m(.4)],1.4,1.4,k);q.limb([m(.4),m(1)],.6,.6,['#7c94bc','#b8d0e4','#f4fcff']);});part(p,q=>q.ball(T[0],T[1],2.2,2.2,'#ff5048',{spec:true}));}
    // wing cases: polished chrome with a neon seam and a speaker grille
    part(p,q=>{q.ball(40,40,21.5,12,c,{rot:.1,light:[-.3,-.85]});q.clip();q.curve(22,34,42,30,62,42,'#141830');q.curve(22,35,42,31,62,43,mg);q.line(56,34,56,52,'#46527e');
      for(let y=0;y<4;y++)for(let x=0;x<5-(y>2?1:0);x++)q.rect(36+x*3+(y&1),40+y*2.4,1.6,1.2,'#141830');q.line(27,45,33,47,gr);q.line(27,48,31,49,mg);});
    for(const L of[[[24,47],[16,50],[9,58]],[[36,50],[36,54],[31,59]],[[48,49],[55,52],[52,59]]]){leg(p,L,c,1.9,.8);p.rect(L[1][0]-1,L[1][1]-1,2,2,cy);}
    // head, tucked under the dashboard
    part(p,q=>{q.ball(11,44,5.6,6,k);q.limb([[8,48],[6,52]],1.2,.7,k);});
    eye(p,9.5,42.5,2.6,3,'#a8ff60',{line:'#10281c',g:1});
    // the collar shield is a tuning dial
    p.at(0,a?0:0);
    part(p,q=>{q.ball(21,38,10.5,10,c,{light:[-.3,-.85]});});
    p.ell(20.5,37,6.6,6.2,'#141830');p.ell(20.5,37,5.6,5.2,'#1c5a5c');p.ell(20.5,36.5,4.6,4,'#28988c');
    for(let i=0;i<7;i++){const u=Math.PI*(1+i/6);p.set(20.5+Math.cos(u)*4.6,38.4+Math.sin(u)*4.6,'#d8ffe8');}
    p.line(20.5,39,f?24:17,f?34.5:34,'#ffec60');p.rect(20,39,2,2,'#ff5048');
  },
  mini(p,f){
    mini(p,['r.....r.......','.c...c........','..c.c.........','..cwwcwwww....','.cDDDcccmmcww.','.cDyDCcCcCcmmc','GGCDCCCkCkCkCc','GGCCCCCCCCCCC.','.CC...........'],
      {r:'#ff5048',c:'#b0c4dc',w:'#f4fcff',C:'#566890',D:'#28988c',y:'#ffec60',m:'#ff4fb0',G:'#a8ff60',k:'#1e2244'},{x:1,y:3,k:.3});steps(p,[4,8,12],12,f,'#1e2244');
    if(f){p.set(0,2,'#48f0e0');p.set(9,2,'#48f0e0');}
  }});

// Cyber ant: gunmetal, hinges and one long glowing visor. Lifts fifty times its own hard drive.
defBug('cyberant',{latin:'Formica processor',size:'8 mm, 64 GB',
  fact:'Every colony is one computer, and every ant thinks it is the mouse.',
  draw(p,f){
    const c=['#1c1c3c','#4a4a78','#2c2c54','#8484b8','#c0c4ec','#f8f8ff'],j=['#181830','#30305c','#50508c','#8080b8','#b0b0dc'],mg='#ff3fa8',mg2='#ff9cd4',cy='#40f0ff',a=f?1:0;
    // a jointed strut: thin rod, glowing hinge, blade foot
    const strut=(L,r,lit)=>{part(p,q=>{q.limb([L[0],L[1]],1.5,1.3,r);q.limb([L[1],L[2]],2,.5,r);});p.rect(L[1][0]-1,L[1][1]-1,2,2,lit);};
    strut([[28,38],[20,44],[17,57]],j,'#2090a8');strut([[33,38],[40,23],[42,57]],j,'#2090a8');strut([[36,38],[54,34],[61,57]],j,'#2090a8');
    // tail section with reactor rings
    part(p,q=>{q.ball(49,27+a,12.5,11,c,{rot:-.3,light:[-.4,-.8]});q.clip();for(const[x,k]of[[45,0],[51,1],[57,2]]){q.curve(x,12+a,x+5,26+a,x-1,42+a,'#181830',2);q.curve(x,12+a,x+5,26+a,x-1,42+a,k===(f?1:0)?mg2:mg);}});
    part(p,q=>q.limb([[58,23+a],[61,17+a]],1.2,.4,['#c02878','#ff3fa8','#ffc0e4']));
    part(p,q=>q.ball(38,35,3.6,4,j));p.rect(37,34,2,2,mg);
    part(p,q=>{q.ball(30,37,8.5,6.8,c,{rot:.2,light:[-.4,-.8]});q.clip();q.line(26,31,29,43,'#1c1c3c');q.line(32,32,35,42,'#1c1c3c');});
    strut([[26,41],[14,46],[8,58]],c,cy);strut([[31,42],[28,50],[24,59]],c,cy);strut([[35,41],[46,46],[49,59]],c,cy);
    // elbowed aerials
    hair(p,[[13,22],[14,12],[6,5]],'#30305c');hair(p,[[18,21],[23,10],[31,6-a]],'#30305c');p.ell(6,5,1.3,1.3,cy);p.ell(31,6-a,1.3,1.3,cy);
    // head, jaws like bolt cutters
    part(p,q=>q.limb([[12,36],[4,38],[4,45]],2,.8,j));
    part(p,q=>{q.ball(16,29,10,9,c,{rot:.25,light:[-.4,-.8]});});
    part(p,q=>q.limb([[17,37],[9,41-a],[8,49-a]],2.6,.9,c));p.rect(16,36,2,2,mg);
    // visor
    part(p,q=>{q.poly([[6,26],[13,23],[25,26],[24,31],[13,30],[7,31]],'#0c6c88');q.clip();q.poly([[7,27],[13,24.6],[23,27],[22,30],[13,29],[8,30]],cy);q.rect(f?15:10,25,3,5,'#ffffff');q.line(8,27,12,26,'#e0ffff');},{line:'#101028'});
  },
  mini(p,f){
    mini(p,['c....c........','.k..k.....www.','.wwww....wlmll','wllllk..wllmlm','CCNCCl..llmllm','cNNNCl.lkLmLLm','kllllkllkLLmL.','l.kkkkLLk.....','l.............'],
      {c:'#40f0ff',k:'#2c2c54',w:'#f0f0ff',l:'#a8a8d8',L:'#62629c',C:'#18a8d0',N:'#a0ffff',m:'#ff3fa8'},{x:1,y:3,k:.3});steps(p,[5,8,11],11,f,'#24244a',3);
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
  mini(p,f){if(f){p.line(4,14,3,15,'#4c2434');p.line(11,14,12,15,'#4c2434');}
    mini(p,['..yyy..yyy....','.ybbbyybbbbb..','ybbbbbbbbsbbb.','bbtttttbbbbbbB','btwkwwttbbsbBB','bbtttttbbbbbBB','.bbbbbbbbsbBB.','..BBBBBBBBBB..'],{y:'#f8d088',b:'#d08c4c',B:'#8c4a3c',t:'#30d0c0',w:'#e8fff4',k:'#101828',s:'#ffe8a0'},{x:1,y:f?3:6,k:.3});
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
    const plume=(x,y,mx,my,tx,ty)=>part(p,q=>{for(let i=2;i<=10;i++){const u=i/10,v=1-u,X_=v*v*x+2*v*u*mx+u*u*tx,Y_=v*v*y+2*v*u*my+u*u*ty,l=1+3*Math.sin(Math.PI*u);q.line(X_-l,Y_+l*.4,X_+l,Y_-l*.4,i%2?'#e8c48c':'#fce8bc');}q.curve(x,y,mx,my,tx,ty,'#90482e');});
    plume(12,29,4,22,5,12+(f?1:0));plume(18,28,15,18,17,9+(f?1:0));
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

// Quiet mite: a scrap of torn grey paper that has learned to walk. One pale eye.
defBug('quietmite',{latin:'Silentium acarus',size:'the size of a pause',
  fact:'It eats sound. A small one can get through a whole birdsong and still look at you as if you owed it something.',
  draw(p,f){
    const g=PAPER_G,a=f?1:0;
    // eight folded paper legs
    const strip=(q,A,B,w0,w1,c)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;q.poly([[A[0]+nx*w0,A[1]+ny*w0],[B[0]+nx*w1,B[1]+ny*w1],[B[0]-nx*w1,B[1]-ny*w1],[A[0]-nx*w0,A[1]-ny*w0]],c);};
    const fold=(L,c)=>part(p,q=>{strip(q,L[0],L[1],1.6,2.4,g[c+1]);strip(q,L[1],L[2],2.8,.9,g[c]);},{line:'#26282e'});
    for(const L of[[[24,34],[13,22],[4,33+a]],[[30,30],[25,13],[15,7+a]],[[40,30],[47,12],[57,15-a]],[[46,34],[57,29],[61,43]]])fold(L,1);
    part(p,q=>{torn(q,[[16,34],[22,22],[33,17],[45,19],[54,29],[53,41],[44,50],[30,52],[19,46]],3);
      q.clip();q.poly([[33,17],[45,19],[54,29],[53,41],[38,35]],g[3]);q.poly([[38,35],[53,41],[44,50],[30,52]],g[1]);q.line(33,18,38,35,g[4]);q.line(38,35,53,41,g[4]);q.line(38,35,30,52,g[0]);      // creases
      q.ring(35,34,19,17,PAPER_E,1);},{line:'#26282e'});
    // a rip right through it
    p.poly([[42,24],[45,27],[43,29],[47,33],[44,32],[41,28]],'#26282e');p.line(43,26,43,28,'#50545e');
    for(const L of[[[22,42],[11,41],[5,54]],[[30,47],[23,50],[19,59]],[[39,47],[42,52],[37,59]],[[46,44],[55,48],[54,58]]])fold(L,2);
    // the eye: a hole with a light on inside
    part(p,q=>{q.ell(23,35,6.4,6.6,'#1c1e26');q.ell(23,35,4,4.2,'#5cb4bc');q.ell(23,35,3,3.2,VOICE);q.ell(22.4,35,1.2,1.4,'#ffffff');},{line:PAPER_E});
    
    // scraps coming loose
    for(const[x,y,s]of[[54,20-a*2,2],[58,8-a*2,1],[48,8-a,2],[8,14+a,1]])p.rect(x,y,s,s,g[3]);
  },
  mini(p,f){const k='#2c2e34',s=f?1:0;
    mini(p,['....w.ww......','...wgggGww....','..wgggGGGw....','.wgggwGGGGw...','.CCggwGGkGw...','CcCgwgggkGw...','CCgwgGGGgw....','.w.wGGGGww....','....w.w.......'],{w:'#f0f0ec',g:'#a9acb3',G:'#868992',k:'#44464e',C:'#1c2a30',c:'#a4f0f4'},{x:2,y:4,line:k});
    for(const P of[[[4,6],[2,4],[0,6+s]],[[7,4],[6,1],[4-s,1]],[[10,4],[11,1],[13+s,2]],[[12,7],[14,6],[15,9-s]],[[4,11],[1,11],[1+s,14]],[[6,12],[5,14],[4-s,15]],[[9,12],[10,14],[9+s,15]],[[11,10],[14,11],[14-s,14]]])p.path(P,k);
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
    for(const L of[[[28,42],[22,47],[23,53]],[[32,45],[30,52],[32,59]],[[36,43],[41,49],[40,56]]])hair(p,L,g[0]);
    // cold ash-furred body
    part(p,q=>{q.limb([[33,36],[35,46],[37,56]],5.6,2,g);q.clip();for(const y of[42,46,50,54])q.line(26,y+1,46,y-1,g[0]);},{line:'#26282e'});
    part(p,q=>{q.ball(32,32,7.4,7,g);q.clip();for(const[x,y]of[[28,28],[32,27],[36,30],[29,33],[34,34],[31,37]])q.line(x,y,x+1,y+2,PAPER_E);},{line:'#26282e'});
    // antennae like torn margins
    for(const[x,y,tx,ty]of[[23,23,15,8+d],[29,22,32,6+d]]){part(p,q=>{for(let i=2;i<9;i++){const u=i/8,X_=lerp(x,tx,u),Y_=lerp(y,ty,u);q.line(X_-2,Y_+1,X_+2,Y_-1,i%2?g[3]:PAPER_E);}q.line(x,y,tx,ty,g[0]);},{line:'#26282e'});}
    part(p,q=>{q.ball(25,28,6.4,6,g);q.ell(20.5,32,2,1.4,g[1]);},{line:'#26282e'});
    part(p,q=>{q.ell(22.5,27.5,3,3.6,'#1c1e26');q.ell(22.5,27.5,1.8,2.4,VOICE);q.set(22,26,'#ffffff');},{line:'#16181e'});
  },
  mini(p,f){
    mini(p,f?['','','.g..g.....wgw.','wgg.g.g.wggggw','gkggg.gggkkggg','wggcCggkgcCggw','.wgkkgggkkkgw.','..ggggGGggg...','..wgkGGkggkw..','..ggggGGggw...','...w..GG.w....','......G.......']
      :['w..g..g...w.w.','gwg.g.g..wggg.','gkgg.g..wgkkgw','ggkcCg.ggcCkgg','wgg.kggkgkkggw','.wgggggggggg..','..gwggGGggw...','.wgkgGGGgkgw..','.gggwGGGwggg..','..w.wGG..gw...','.....GG.......'],
      {w:'#f0f0ec',g:'#a0a3ab',G:'#6c6f78',k:'#3c3e46',c:'#a4f0f4',C:'#ffffff'},{x:1,y:2,line:'#26282e'});
  }});

// ═══ THE DEPOT, THE MOON, THE RETURNS DEPARTMENT ═══════════════════════════════════════════

// Postage tick: hangs on to parcels and swells until it is worth more.
defBug('stamptick',{latin:'Ixodes philatelicus',size:'24 × 30 mm, perforated',
  fact:'Once attached it can only be removed with steam. Collectors pay extra for one that has not been licked.',
  draw(p,f){
    const b=['#4a2430','#7c3a34','#a85c3c','#cc8850','#f0bc80'],d=['#3c1e2c','#5c2c30','#7c4234','#9c6040','#bc8454'],cr='#fbf2dc',a=f?1:0;
    for(const L of[[[20,36],[13,27],[4,30+a]],[[23,34],[20,22],[11,16+a]],[[30,46],[33,54],[29,59]],[[34,46],[43,54],[47,59]]])leg(p,L,d,1.7,.7);
    // the abdomen is a stamp: tilted sheet, bitten all the way round, bulging in the middle
    const C=[[21,13-a],[55,6-a],[62,43],[29,52]],at=(u,v)=>[lerp(lerp(C[0][0],C[1][0],u),lerp(C[3][0],C[2][0],u),v),lerp(lerp(C[0][1],C[1][1],u),lerp(C[3][1],C[2][1],u),v)];
    const quad=(q,u0,v0,u1,v1,c)=>q.poly([at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],c);
    part(p,q=>{quad(q,0,0,1,1,cr);for(let i=0;i<8;i++){const u=(i+.5)/8;for(const e of[at(u,0),at(u,1),at(0,u),at(1,u)])q.ell(e[0],e[1],1.2,1.2,null);}
      q.clip();quad(q,.02,.93,1,1,'#d8c6a8');quad(q,.93,.02,1,1,'#e4d6bc');
      quad(q,.13,.11,.88,.88,'#c83848');quad(q,.13,.11,.88,.5,'#e05058');quad(q,.13,.11,.6,.3,'#f07870');               // red ink
      const[x,y]=at(.52,.52);q.ball(x,y,8,8,['#30408c','#3c68b8','#58a0d8','#98d8e8','#e8fcf4']);                       // portrait of a planet, wrong one
      q.ell(x-2,y-2,3,1.6,'#78c070');q.ell(x+3,y+3,2.6,1.6,'#78c070');q.curve(x-12,y+4,x,y+10,x+12,y-5,'#f8d060');q.curve(x-12,y+3,x,y+9,x+12,y-6,'#f8d060');
      for(let k=0;k<3;k++){const[X0,Y0]=at(.62,.12+k*.09);for(let i=0;i<20;i++)q.set(X0+i,Y0-i*.2+Math.round(Math.sin(i*.9)),'#3c2840');}     // postmark
      const n=at(.2,.68);q.sprite(n[0],n[1],['.w','ww','.w','.w'],{w:cr});});
    // tick front end: scutum, legs, mouthparts
    part(p,q=>q.limb([[11,41],[4,44]],2,1,d));part(p,q=>q.limb([[12,44],[7,48]],1.6,.9,d));
    part(p,q=>{q.ball(21,39,11.5,9.4,b,{rot:.2,spec:'#fff0d0'});q.clip();q.curve(27,31,33,39,28,48,b[1]);q.ell(30,37,1.4,1,b[1]);q.ell(29,42,1.4,1,b[1]);});
    for(const L of[[[15,45],[7,49],[4,58]],[[20,46],[16,51],[13,59]],[[25,46],[25,52],[21,59]],[[29,45],[37,50],[37,59]]])leg(p,L,b,1.9,.8);
    p.ell(14,37.5,2.2,2.6,'#201018');p.rect(13,36,2,2,'#ffffff');p.ell(22,36.5,2,2.4,'#201018');p.rect(21,35,2,2,'#ffffff');p.line(15,42.5,18,42.5,'#4a2430');p.set(14,41.5,'#4a2430');
  },
  mini(p,f){
    mini(p,['......w.w.w.w.','.....wwwwwwwww','......wrrrrrw.','.bbb.wwrbbyrww','bbbbb.wybtbrw.','bkbkbbwrbbrrww','bbbbbbwrrrrrw.','.bbbB.wwwwwwww','......w.w.w.w.'],{w:'#fbf2dc',r:'#dc4450',b:'#c07c4c',B:'#7c3a34',k:'#180c14',y:'#f8d060',t:'#58b0e0'},{x:1,y:3,k:.32});
    p.set(9,6,'#4888d0');p.set(10,6,'#78c0e8');p.set(9,7,'#3868b0');p.set(9,8,'#4888d0');p.set(10,8,'#3868b0');steps(p,[2,4,6,8],11,f,'#3c1e2c',3);p.line(1,6,0,4+(f?1:0),'#3c1e2c');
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
    p.sprite(1,3-o,['...s.s.s......','.LLLsssLLLLL..','LLLsLsLsLLLLL.','LLLLLLLLLLLLLL','tkttktttkktkt.'],{L:'#f0cc90',s:'#e84050',t:'#fff8e8',k:'#201028'});
    p.sprite(1,7,['kkkkkkkkkkkkkk','kyYkkyYkkkkkkk'],{k:'#201028',y:'#ffe040',Y:'#b06010'});
    p.sprite(1,9,['BBtBtBBtBCCCC.','BsBBBBBBBCCCCC','BsBwwwBBBCCCCC','BsBwwwBBBCCCC.'],{B:'#d4a064',C:'#a87048',s:'#e84050',t:'#fff8e8',w:'#fbf2dc'});p.outline('auto',{k:.3});
    steps(p,[3,7,11,13],13,f,'#2c1a2c',2);
  }});

// Comet fly: a housefly on a very long orbit. Two tails, like a proper comet: blue gas, gold dust.
defBug('cometfly',{latin:'Musca halleyi',size:'5 mm, tail 40 million km',
  fact:'Comes round once every 76 years, bumps into the same window, and leaves.',
  draw(p,f){
    const w=f?2:0,ice=['#2c4488','#4478c8','#78b8f0','#c0ecfc','#ffffff'],bd=['#1c2454','#30428c','#4c70c0','#80acec','#c8ecff'];
    const tongue=(P,c)=>p.poly(soft(P),c);
    // gold dust tail, curving
    part(p,q=>{q.poly(soft([[24,44],[40,47-w],[52,41+w],[63,30-w],[60,42],[46,55],[28,56]]),'#e88830');q.clip();q.poly(soft([[24,46],[40,49-w],[52,44+w],[60,36],[46,53],[28,53]]),'#f8c050');q.poly(soft([[24,47],[40,50],[50,47],[42,52],[28,52]]),'#fff0a0');},{line:'#a84c28'});
    // blue gas tail, dead straight
    part(p,q=>{q.poly([[14,28],[36,12+w],[46,10-w],[63,0],[56,12+w],[63,9],[54,22-w],[62,21],[40,40],[24,46]],'#3c78e0');q.clip();q.poly([[16,30],[36,17+w],[44,16],[58,4],[50,17+w],[57,14],[48,25],[36,38],[24,44]],'#68b8f8');q.poly([[18,32],[34,21],[50,11],[42,23],[30,37]],'#c8f4ff');q.line(30,27,46,14,'#ffffff');},{line:'#1c3c90'});
    for(const[x,y]of[[58,27],[50,4+w],[40,5],[62,52-w],[52,58]]){p.set(x,y,'#ffffff');p.set(x+1,y,'#a0e0ff');p.set(x-1,y,'#a0e0ff');p.set(x,y-1,'#a0e0ff');p.set(x,y+1,'#a0e0ff');}
    // two swept-back wings of frost
    const pane=(W)=>part(p,q=>{q.gpoly(W.pts,['#90b8e8','#b8dcf8','#dcf4ff','#ffffff'],{from:W.at(1,-1),to:W.at(0,1)});q.clip();for(const s of[-.6,-.1,.5])W.vein(q,s,'#6c98d8');W.cross(q,.55,'#6c98d8',-.3,.4);},{line:'#28488c'});
    pane(wing(26,30,40,5+w*2,6,6,{peak:1.6}));
    part(p,q=>{q.limb([[28,37],[35,34],[43,29]],7.6,3.6,bd);q.clip();for(const x of[34,38,42])q.curve(x-3,26,x+3,33,x,44,bd[4]);});                                      // abdomen melting into the tail
    for(const L of[[[20,43],[25,50],[33,53]],[[25,43],[32,48],[39,50]]])leg(p,L,bd,1.1,.5);
    part(p,q=>{q.ball(24,35,8.6,8,bd,{spec:true});q.clip();q.line(20,29,27,41,bd[4]);q.line(24,28,31,39,bd[4]);});
    pane(wing(27,33,58,20+w*2,6,7,{peak:1.6}));
    for(const L of[[[16,42],[11,49],[15,55]],[[21,43],[19,51],[25,57]]])leg(p,L,bd,1.4,.6);leg(p,[[14,40],[6,45],[5,51]],bd,1.2,.5);
    // white-hot head
    part(p,q=>{q.ball(13,35,8.4,8.4,ice);},{line:'#1c3c90'});
    p.line(3,28-w*.5,6,30,'#ffffff');p.line(1,35,3,35,'#ffffff');p.line(6,24,8,27,'#ffffff');
    eye(p,6.8,35,2.6,4.6,'#f09820',{line:'#5c2418',g:1});eye(p,14.8,33.8,5,5.8,'#f8ac28',{line:'#5c2418',glow:'#fff0a0'});
    part(p,q=>q.limb([[9,42],[7,46]],1.4,1.8,ice),{line:'#1c3c90'});
  },
  mini(p,f){
    mini(p,['.........cc..c','......vv.cCCc.','.....vwwvCCc..',f?'.....vwwCCc.c.':'.....vwwCCCc..',f?'.eee.vwvwwwCc.':'.eee..vvwwwwc.','ewee##vwwwwv..','eeee#i#vvv..y.','.ee###b##.yYy.','..b#b.b#yYYy..','.....b.yyy....'],
      {c:'#3c78e0',C:'#88d0ff',v:'#90b8e8',w:'#ffffff',e:'#f8ac28','#':'#4470c4',i:'#b8e8ff',b:'#1c2c68',y:'#e88830',Y:'#ffe070'},{x:1,y:f?3:2,line:'#1c2c68'});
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
    mini(p,['......ooooo...','.....oyyyyyo..','....oykkkkkyo.','....yKkkkkkkyR','.hhhykkkkkkooo','hhHhykkkooyyR.','eEhhhoyyykkyo.','hhhHykkkkkyo..','.HH.oyyyyyo...'],{o:'#f07028',y:'#ffe48c',R:'#c02c28',k:'#07050f',K:'#30285c',h:'#5c4c98',H:'#342860',e:'#ffc040',E:'#ffffff'},{x:1,y:3,line:'#180c24'});steps(p,[4,7,10],12,f,'#180c24');
    if(f)p.set(1,3,'#ffe48c');else p.set(14,2,'#ffe48c');
  }});

// Red tapeworm: twelve miles of office tape, still on the roll, with a mouth at the front.
defBug('redtape',{latin:'Taenia administrativa',size:'as long as necessary',
  fact:'Cut it in half and you have two, and both of them need stamping. Nobody has ever found the start of the roll.',
  draw(p,f){
    const A=['#8c142c','#b41e34','#e03840','#f86458','#ffb0a0'],B=['#5c1028','#7c182c','#982434','#b43840','#d06058'],ln='#4c0c20',a=f?1:0;
    /** Flat tape along a path. The width always points down-screen, so every turn shows the darker sticky side. */
    const tape=(P,w0,w1,o={})=>{const S=[],n=P.length;for(let i=0;i<n-1;i++){const g=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<14;k++){const t=k/14,F=j=>.5*(2*b[j]+(c[j]-g[j])*t+(2*g[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-g[j]-3*c[j]+d[j])*t*t*t);S.push([F(0),F(1)]);}}S.push(P[n-1]);
      let i=1,acc=0,m=0;while(i<S.length){const left=S[i][0]<=S[i-1][0],r=left?A:B;                      // one pass, one layer
        part(p,q=>{for(;i<S.length&&(S[i][0]<=S[i-1][0])===left;i++){const[x0,y0]=S[i-1],[x1,y1]=S[i],l=Math.hypot(x1-x0,y1-y0)||1,flat=Math.abs(x1-x0)/l,w=lerp(w0,w1,i/S.length),k=1.5;
            q.poly([[x0-k,y0-w],[x1-k,y1-w],[x1+k,y1+w],[x0+k,y0+w]],r[flat<.6?1:2]);q.line(x1-k,y1-w,x1+k,y1+w,r[flat<.6?1:2]);q.line(x0-k,y0-w,x1-k,y1-w,r[3]);q.line(x0+k,y0+w,x1+k,y1+w,r[1]);
            acc+=l;if(acc>6&&flat>.5){acc=0;m++;q.line(x1-k,y1-w,x1+k,y1+w,r[0]);                              // segment lines, with small print
              if(left&&m%2&&x1<50){q.line(x1+2,y1-1,x1+4,y1-1,A[4]);q.line(x1+2,y1+1,x1+3,y1+1,A[4]);}}}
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
  mini(p,f){const y=f?1:0;
    mini(p,['.h.h.h........','.rrrrr..rrrr..','rwkwkrrrrRrrr.','rwwwwrr.....D.','.rttr.DDDDDDD.','.DDDDDDDDD....','.rrRrrrrrrr...','..rrRrrRrrrrr.','.......rrccrrr','r.....rrckkcrr','rrrRrrrrckkcrr','.rrrRrrRrccrr.'],{h:'#f8e0a0',r:'#e84048',R:'#ffb0a0',D:'#942434',w:'#fff0dc',k:'#280818',t:'#ffffff',c:'#d8a868'},{x:1,y:2,k:.26});if(f){p.set(0,12,'#4c0c20');}
  }});

// ═══ LONG LIVE ═══════════════════════════════════════════

// THE KING. Not a new bug: this calls the pillbug's own drawing and only changes what the
// Courts changed, so it is always exactly the same little face.
defBug('king',{latin:'Armadillidium vulgare rex',size:'14 mm',
  fact:'Technically a crustacean. Breathes through gills, eats potato peel, rules ten quintillion subjects.',
  draw(p,f){
    const y=f?1:0,gold=['#a8641c','#e09c28','#ffd040','#ffee90','#fffce0'];
    // a soft sunburst, turning a little with each breath
    for(let i=0;i<9;i++){const u=Math.PI*(1.12+i*.105)+(f?.04:0),r=i%2?26:35,w=.06,A=(t,k)=>[36+Math.cos(t)*k,46+Math.sin(t)*k];p.poly([A(u-w*.5,10),A(u-w,r),A(u,r+5),A(u+w,r),A(u+w*.5,10)],i%2?'#ffe684':'#ffd458');}
    const q=new Px(64,64);if(BUGART.pillbug)BUGART.pillbug.draw(q,f);q.at(0,0).unclip();
    // plates: the same blue-grey, as if the sun had come out. Every worn pale rim is now gold.
    const plate=new Set();
    q.each((x,yy,[r,g,b])=>{const[h,s,l]=rgb2hsl(r,g,b);if(x<22||s<.12||h<170||h>260)return;plate.add(yy*64+x);
      if(l>.7&&l<.82&&h>200)return gold[yy<36?3:yy<44?2:1];
      return hslHex(lerp(h,222,.5),Math.min(1,s*1.75+.08),l*1.07);});
    // gold hem along the skirt
    for(const i of plate){const x=i%64,yy=i/64|0;if(yy>48&&!plate.has(i+64)&&!plate.has(i+128))q.set(x,yy-1,gold[x%5<3?2:3]);}
    p.stamp(q,0,0);
    // the crown: a bent bottlecap, worn teeth-up, one side dented
    const cap=['.L..L..L..L..L.','LGDLGDLGDLGDLGD','GGDGGDGGDGGDGGD','GGDGGDGGDGGDGGD','RRrRRrRRrRRrRRr','RWRRRRWRRRWRRRr','.RRRRRRRRRRRrr.','..GGGGGGGGGGD..'],pal={L:'#fffbd8',G:'#ffd040',D:'#c8801c',R:'#e84448',r:'#a02038',W:'#ffffff'};
    part(p,c=>cap.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pal[ch])c.set(8+i,32+y+j-Math.floor(i*.28)-(i>9?2-(j>4?1:0):0),pal[ch]);})),{k:.26});
    p.line(18,29+y,18,33+y,'#7c4410');p.set(17,30+y,'#fffbd8');
    // a couple of slow glints
    for(const[x,yy]of f?[[57,14],[4,20],[42,10]]:[[60,22],[30,8],[3,28]]){p.line(x-2,yy,x+2,yy,'#fff6c0');p.line(x,yy-2,x,yy+2,'#fff6c0');p.set(x,yy,'#ffffff');}
  },
  mini(p,f){}});

})();
