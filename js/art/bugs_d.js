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
  mini(p,f){}});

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
  mini(p,f){}});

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
  mini(p,f){}});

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
    p.line(20,19,23,19,d[0]);p.set(22,20,d[0]);
  },
  mini(p,f){}});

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
  mini(p,f){}});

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
  mini(p,f){}});

// ═══ THE UNDERROOT ═══════════════════════════════════════════

// Deathwatch beetle: a little hooded monk, knocking on an oak beam.
defBug('watchbeetle',{latin:'Xestobium rufovillosum',size:'5–9 mm',
  fact:'It finds a mate by banging its head on old roof beams. People sitting up with the dying heard the knocking and blamed Death.',
  draw(p,f){
    const b=ramp('#8a5a3c'),h=ramp('#7a4a34'),k=ramp('#5a3a30'),hair_='#d8b468',w=['#5c3a26','#7c5434','#a07446','#bc9058','#d4ac70'],n=f?4:0;
    // a chunk of roof beam with two of the round holes this beetle is hated for
    part(p,q=>{q.poly([[3,54],[8,51],[61,51],[60,60],[5,60]],w[2]);q.rect(6,51,54,2,w[4]);q.rect(5,53,55,1,w[3]);for(const[x,y,l]of[[9,56,14],[28,55,10],[41,57,15],[14,58,20]])q.line(x,y,x+l,y,w[1]);q.line(5,60,60,60,w[0]);
      q.ell(52,55,1.8,1.6,w[0]);q.ell(26,58,1.6,1.3,w[0]);});
    for(const[a,b2,c]of[[21,18,15],[34,33,31],[47,56,58]])leg(p,[[a,42],[b2,46],[c,51]],k,1.4,.8);
    part(p,q=>{q.ball(41,33,18,13.5,b,{rot:.1,dither:.3});q.clip();q.line(24,22,58,30,b[0]);q.line(25,21,58,29,b[3]);           // wing cases
      for(const[x,y,s]of[[31,21,3],[39,20,2],[34,28,3],[43,27,3],[52,30,3],[38,35,3],[47,36,3],[55,37,2],[31,36,2],[42,42,3],[51,42,2]]){q.ell(x,y,s,s*.45,hair_);q.set(x-1,y-1,'#f0d898');}});
    for(const[a,b2,c]of[[25,26,22],[37,39,37],[48,51,48]])leg(p,[[a,43],[b2,48],[c,53]],k,1.7,.9);
    // head nods down to knock on frame 1
    p.at(f?1:0,n);
    part(p,q=>{q.ball(12,37,6,5.6,k);q.ell(9,41,2.4,1.6,h[1]);});
    hair(p,[[10,33],[5,31],[2,34]],k[0]);p.rect(1,34,2,4,h[2]);
    eye(p,9.5,36,2.4,2.8,'#f0b050',{pupil:'#28181c',pr:.8,px:-.4,g:1});
    p.at(0,f?1:0);
    part(p,q=>{q.ball(21,33,11.5,12,h,{rot:.3,dither:.3});q.clip();q.ell(12,42,6,4,h[0]);for(const[x,y]of[[17,25],[23,24],[28,31],[20,31],[25,38]])q.ell(x,y,2.4,1.1,hair_);q.ell(17,24.5,1.4,.6,'#f0d898');});   // the hood
    p.at(0,0);
    if(f){p.line(2,46,4,48,'#fff4c0');p.line(1,50,3,50,'#fff4c0');p.line(18,49,20,47,'#fff4c0');}else{p.line(4,24,7,26,'#5a3a30');}
  },
  mini(p,f){}});

// Trapdoor spider, caught answering the door.
defBug('trapdoor',{latin:'Bothriocyrtum californicum',size:'18–33 mm',
  fact:'The oldest spider ever recorded was a trapdoor spider called Number 16. She lived 43 years, all of them in the same burrow.',
  draw(p,f){
    const c=ramp('#6a3a34'),d=ramp('#4e2c30'),ab=ramp('#9a7468'),earth=ramp('#8a6844'),a=f?1:0;
    // the lid: moss outside, silk inside, cork-thick rim
    part(p,q=>{q.ell(45,19+a,16,17,'#5c4630');q.ring(45,19+a,16,17,'#6f9a3c',2);q.ell(44,20+a,13,14,'#d8ccb4');q.ell(43.5,19+a,12,12.6,'#efe8d8');q.ring(43.5,20+a,8.5,9,'#d8ccb4');q.ring(43.5,20+a,4.5,5,'#d8ccb4');
      for(const[x,y]of[[33,8],[38,4],[50,4],[57,11],[60,20]])q.ell(x,y+a,2,1.6,'#88b848');});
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
    part(p,q=>{q.ball(21,36,5.4,4,c);});
    p.ell(18.5,35.5,1.7,1.9,'#140c14');p.set(18,35,'#ffffff');p.ell(23,35,1.4,1.6,'#140c14');p.set(23,34,'#ffffff');for(const[x,y]of[[21,33],[21,38],[25,37]])p.set(x,y,'#140c14');
  },
  mini(p,f){}});

// Mole cricket: a cricket from the neck back, a mole from the neck forward.
defBug('molecricket',{latin:'Gryllotalpa gryllotalpa',size:'35–46 mm',
  fact:'Digs a burrow shaped like a trumpet, then sings inside it. The ground does the amplifying.',
  draw(p,f){
    const b=ramp('#a8743c'),d=ramp('#80522e'),l=ramp('#c89858'),cl=ramp('#5a3626'),a=f?1:0;
    // a digging hand: broad palm and four black claws
    const spade=(x,y,r,s)=>{part(p,q=>{for(const[dx,dy,ex,ey]of[[-3,-5,-9,-8],[-5,-1,-12,-2],[-4,3,-10,5],[-1,6,-4,10]])q.limb([[x+dx*s,y+dy*s],[x+ex*s,y+ey*s]],2*s,.8,cl);});
      part(p,q=>{q.ball(x,y,6.6*s,7*s,r,{spec:'#fff0c8'});});};
    hair(p,[[55,41],[61,34],[63,28]],d[0]);hair(p,[[55,44],[61,46],[63,51]],d[0]);        // tail feelers
    leg(p,[[41,40],[50,28],[57,57]],d,2,.7);leg(p,[[30,44],[27,51],[24,58]],d,1.4,.7);
    part(p,q=>{q.limb([[24,28],[15,24]],3.6,3.4,d);});spade(11,21+a,d,.85);                 // far hand, raised
    part(p,q=>{q.limb([[36,40],[47,43],[57,43]],8,3.4,l);q.clip();for(const x of[41,45,49,53])q.line(x,32,x-2,54,l[1]);});   // soft abdomen
    part(p,q=>{const w=wing(32,33,58,37,3,6,{peak:1.1});q.gpoly(w.pts,['#7a4a28','#a87440','#cc9c5c','#e8c488']);q.clip();for(const s of[-.4,.1,.6])w.vein(q,s,'#7a4a28');});
    leg(p,[[38,45],[47,50],[52,58]],b,1.8,.7);
    part(p,q=>{q.limb([[42,42],[48,33],[43,46]],3.4,1.6,b);q.limb([[43,46],[46,52],[41,58]],1.5,.8,b);});                       // hopping leg it hardly uses
    part(p,q=>{q.ball(27,36,12.5,12,b,{rot:.15,dither:.5});q.clip();q.curve(18,28,25,24,33,27,b[4]);q.curve(35,28,39,36,34,46,b[1]);});   // big velvet collar
    hair(p,[[11,35],[5,31],[1,33]],d[0]);hair(p,[[12,34],[8,28],[3,27]],d[0]);
    part(p,q=>{q.ball(14,39,6.6,6,d);q.limb([[9,42],[6,46]],1.2,.8,l);q.limb([[12,44],[10,48]],1.2,.8,l);});
    eye(p,12.5,37,2.4,2.7,'#2c1c28',{g:1});p.set(16,34,'#f8d890');
    part(p,q=>{q.limb([[26,44],[21,50]],4.4,4,b);});spade(17,51-a,b,1);                     // near hand, planted
  },
  mini(p,f){}});

// Velvet worm: soft blue plush on fifteen pairs of stubby legs. Shoots glue from its face.
defBug('velvetworm',{latin:'Euperipatoides rowelli',size:'30–50 mm',
  fact:'It catches dinner by squirting glue from both sides of its face. They hunt in packs, and the bossiest female always eats first.',
  draw(p,f){
    const b=['#28305e','#3c5290','#5078c0','#74a0dc','#a4c8f0'],d=ramp('#3c5290'),o='#f09850',a=f?1:0;
    const path=[[14,22+a],[19,33],[29,40],[41,38],[47,28],[42,18],[49,11],[57,15]];
    // point and direction along the body, t 0..1
    const seg=[];let L=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(l);L+=l;}
    const pt=t=>{let s=t*L;for(let i=0;i<seg.length;i++){if(s<=seg[i]||i===seg.length-1){const u=s/seg[i],A=path[i],B=path[i+1];return[lerp(A[0],B[0],u),lerp(A[1],B[1],u),(B[0]-A[0])/seg[i],(B[1]-A[1])/seg[i]];}s-=seg[i];}};
    for(let i=0;i<9;i++){const[x,y]=pt(.08+i*.1);const s=(i+a)%2;leg(p,[[x-1,y+3],[x-3+s,y+12]],d,2.6,1.8);}
    part(p,q=>{q.limb(path,8.6,3.4,b);q.clip();
      for(let i=1;i<20;i++){const t=i/20,[x,y,dx,dy]=pt(t),r=lerp(8.6,3.4,t);q.line(x-dy*r,y+dx*r,x+dy*r,y-dx*r,i%2?b[1]:b[2]);if(i%2)for(const k of[-.55,0,.55])q.rect(x+dy*r*k,y-dx*r*k,1,1,o);}});
  },
  mini(p,f){}});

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
  mini(p,f){}});

// Water bear: eight stubby legs, a vacuum-cleaner mouth, no worries at all.
defBug('tardigrade',{latin:'Milnesium tardigradum',size:'up to 1 mm',
  fact:'A lander carrying thousands of dried ones crashed into the Moon in 2019. Nobody has been up to check on them.',
  draw(p,f){
    const r=['#8a5058','#c08068','#e4b088','#f6d0a8','#fff0d4'],d=['#704454','#a06860','#c89078','#deb090','#f0d0b0'],a=f?1:0;
    // stubby leg with a spray of claws
    const stub=(x,y,x2,y2,c,w)=>{for(const k of[-2.4,-.4,1.6])p.line(x2+k,y2+1,x2+k-1.4,y2+4,'#4c3444');part(p,q=>{q.limb([[x,y],[x2,y2]],w,w*.72,c);});};
    stub(17,36,13,49,d,5);stub(30,40,26,51,d,5);stub(42,40,39,51,d,5);stub(55,40,60,48,d,4.6);
    p.at(0,a);
    part(p,q=>{q.ball(52,37,9.5,10,r);q.ball(43,30,13,14.5,r);q.ball(32,27,13.5,15,r);q.ball(21,26,12.5,13,r);
      q.clip();for(const[x,y,h]of[[27,12,30],[38,12,33],[49,17,32]]){q.curve(x,y,x+5,y+h/2,x-1,y+h,r[1]);q.curve(x+1,y,x+6,y+h/2,x,y+h,r[4]);}
      q.curve(30,17,34,15,37,18,r[4]);q.curve(41,18,45,17,48,21,r[4]);});
    p.at(0,0);
    stub(22,38,18,53-a,r,5.6);stub(35,42,33,54,r,5.8);stub(47,42,47,53-a,r,5.4);
    p.at(0,a);
    // the face
    part(p,q=>{q.limb([[12,30],[5,33]],4.6,3.6,r);q.ell(4,33.5,1.8,3,'#a04860');q.ell(3.6,33.5,.8,1.8,'#50203c');});
    part(p,q=>{q.ball(16,26,10.5,10.5,r);});
    p.ell(11,24,1.6,2.2,'#241420');p.rect(10,23,1,2,'#ffffff');p.ell(19,24,1.6,2.2,'#241420');p.rect(18,23,1,2,'#ffffff');
    p.ell(20.5,29,2.2,1.3,'#f0988c');p.ell(9,28.5,1.2,1,'#f0988c');
  },
  mini(p,f){}});

// ═══ THE SHIP (fictional from here on) ═══════════════════════════════════════════

// ═══ THE QUIET ═══════════════════════════════════════════

// ═══ THE DEPOT, THE MOON, THE RETURNS DEPARTMENT ═══════════════════════════════════════════

// ═══ LONG LIVE ═══════════════════════════════════════════

})();
