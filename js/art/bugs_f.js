'use strict';
// ─────────────────────────────────────────────────────────────
// bugs_f.js — bug sprites you can only meet at the end of a line:
// dobsonfly, rat-tailed maggot, drone fly, money spider.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── shared tools ──────────────────────────────────────────────
/** Smooth open line through a few points: tusks, veins, threads. */
function flow(P,n=6){const e=[P[0],...P,P[P.length-1]],o=[];for(let i=1;i<e.length-2;i++){const a=e[i-1],b=e[i],c=e[i+1],d=e[i+2];for(let k=0;k<n;k++){const t=k/n,F=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([F(0),F(1)]);}}o.push(P[P.length-1]);return o;}
/** The same, closed: bodies and wings. */
function soft(P,n=6){const o=[],N=P.length;for(let i=0;i<N;i++){const a=P[(i+N-1)%N],b=P[i],c=P[(i+1)%N],d=P[(i+2)%N];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)]);}}return o;}
/** One body part on its own layer with its own outline, stamped on top: crisp lines where parts overlap. */
function part(p,fn,o={}){const q=new Px(64,64);fn(q);q.unclip();if(o.line!==null)q.outline(o.line||'auto',{k:o.k||.32});p.stamp(q,0,0);return q;}
/** Jointed leg: hip, knee, ankle, toe. */
function leg(p,P,r,w0=1.5,w1=.7,o={}){part(p,q=>q.limb(P,w0,w1,r),o);}
/** Fill any outline as one softly inflated, lit volume. r = ramp or (x,y)=>ramp. detail() paints inside it only. */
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
function lump(p,P,r,o={},detail){return part(p,q=>puff(q,soft(P),r,o,detail),o);}
/** Add a part to a body on the same layer, with a soft seam only where it overlaps what is there: folds and segments. */
function fold(p,fn,line){const q=new Px(64,64);fn(q);q.unclip();const body=q.d.slice();q.outline(line);for(let i=0;i<p.d.length;i++)if(body[i]>>>24||(q.d[i]>>>24&&p.d[i]>>>24))p.d[i]=q.d[i];}
/** A wing blade: rounded membrane, strong front edge, veins along L and small white dots at S. */
function blade(p,P,r,vein,L,o={}){return part(p,q=>{puff(q,soft(P),r,{depth:4,bias:o.bias===undefined?-.02:o.bias},z=>{for(const v of L)z.path(flow(v),vein);for(const[x,y]of o.dots||[])z.set(x,y,'#fffaf0');if(o.paint)o.paint(z);});},{line:o.line,k:o.k});}
/** Dark lively eye with a glint. */
function eye(p,x,y,rx,ry,o={}){p.ell(x,y,rx,ry,'#1c1220');p.rect(Math.round(x-rx*.5),Math.round(y-ry*.6),o.g||2,o.g||2,'#ffffff');}
/** 16×16 walker: hand-placed rows, then an outline. */
function mini(p,rows,pal,o={}){p.sprite(o.x||0,o.y||0,rows,pal);p.outline('auto',{k:o.k||.32});}

// ═══ AT THE END OF A LINE ═════════════════════════════════════

// Dobsonfly: a smoky tent of wings, and out in front the most impractical jaws in the river.
defBug('dobsonfly',{latin:'Corydalus cornutus',size:'100–140 mm with wings',
  fact:'His tusks are too long to give a good bite. He shows them off and wrestles rivals with them. Hers are short, and those do hurt.',
  draw(p,f){
    const d=f?1:0,b=['#32242a','#5e463e','#8e7058','#c09c74','#ecd4a4'],dk=['#2a1e24','#46342f','#644c40','#846850'],
      tk=['#48180e','#8a3a12','#c8661a','#f4a03c','#ffe49c'],wn=['#6c6870','#928c90','#b8b2ae','#d8d0c4','#f2ece0'],wf=['#56525c','#746e76','#928c90','#aea8a6'],v='#645a60',l='#2e262e';
    // the far slope of the tent: forewing, then hindwing
    blade(p,[[35,29],[41,21-d],[49,15-d*2],[55.6,12.6-d*2],[60,14.6-d*2],[59,19-d*2],[52,25-d],[42,31]],wf,'#5a545e',[[[38,28],[46,20-d],[57,14-d*2]],[[41,29],[50,23-d],[58,18-d*2]]],{line:l,dots:[[45,24],[52,19-d*2],[55,20-d*2]]});
    blade(p,[[40,31],[49,25-d],[57,22-d],[61.4,24-d],[61,29-d],[55,32],[47,34]],wf,'#5a545e',[[[43,31],[51,28-d],[60,26-d]]],{line:l,bias:.22});
    // far legs
    for(const L of[[[28,40],[22,44],[19,50],[15,54]],[[35,42],[36,49],[34,56]],[[40,44],[46,51],[49,58]]])leg(p,L,dk,1.2,.6);
    // the long belly, hanging out under the canvas
    lump(p,[[36,40],[44,43],[52,47],[58,52],[59.4,56],[55,58],[47,56.6],[39,52],[35,46]],b,{bias:.02},q=>{for(const[x,y]of[[42,40],[46.5,43],[51,45.6],[55,48.6]]){q.curve(x+3,y,x+1.5,y+7,x-4,y+13,b[0]);q.curve(x+4,y,x+2.5,y+7,x-3,y+13,b[3]);}});
    // near slope: hindwing, then the big forewing laid over it
    blade(p,[[38,38],[46,40],[55,42],[60.2,45.6],[59.4,49.4],[53,50],[44,46.6],[38,43]],wf,'#5a545e',[[[42,41],[51,44],[59,47]],[[43,44],[52,48]]],{line:l,bias:-.02});
    blade(p,[[33.6,31],[40,27-d],[48,27.6-d],[57,32-d],[61.4,37-d],[60,42-d],[52,42.6],[43,41],[36,37]],wn,v,
      [[[36,32],[46,31-d],[59,38-d]],[[38,34],[48,36-d],[58,40-d]],[[42,27-d],[42,30]],[[47,28-d],[46,30]],[[52,30-d],[51,33]],[[56,32-d],[55,35]],[[44,38],[43,41]],[[49,38],[48,42]]],{line:l,dots:[[41,33],[49,34],[55,38],[45,37],[53,33]]});
    p.at(0,d);
    // thorax and the long square neck plate
    lump(p,[[31,28],[35,27],[38,31],[38,38],[35,43],[30,42]],b);
    lump(p,[[26,27],[31,26],[34,30],[33,37],[29,42],[24,40]],b,{},q=>{q.path(flow([[30,27],[28.6,34],[29.6,42]]),b[1]);});
    p.at(0,0);
    for(const L of[[[28,41+d],[19,44+d],[14,52],[9,57]],[[31,43+d],[27,49],[25,54],[21,58]],[[35,42+d],[39,49],[37,54],[40,59]]])leg(p,L,b,1.6,.8);
    p.at(0,d);
    // antennae sweep back over the shoulders
    p.path(flow([[27,24],[29,14],[35,7],[44,4+d]]),l);p.path(flow([[23,24],[23,14],[27,7],[34,2+d]]),l);
    // tusks: they part, they cross, and the points end up nowhere useful
    part(p,q=>q.limb(flow([[23,27],[17,19],[9,16-d],[3,11-d],[2,4-d]]),2.4,.1,tk));
    lump(p,[[16,29],[19,24],[25,23],[31,26],[32,33],[28,39],[21,39],[16,35]],b,{},q=>{q.path([[26,37],[29,35],[30,31]],b[1]);});
    part(p,q=>q.limb(flow([[20,36],[11,34],[6.3,26],[7,14+d],[16,4+d]]),2.6,.1,tk));
    eye(p,25,30,2.6,3);eye(p,18,29,1.4,2.2,{g:1});
    p.at(0,0);
  },
  mini(p,f){
    mini(p,['.............w..','...........www..','..........wwvww.','.....hhb.wwvwww.','.....hhhbWWWWWW.','.....hhkbWvvWWWW','.....hhkbWWWvvW.','......bbbwwWWWW.','........aabwww..','..........aaba..'],
      {h:'#dcb888',k:'#1c1220',b:'#8a6a50',a:'#b08c68',w:'#8c868c',W:'#e0dad0',v:'#746a72'},{y:f?3:2});
    // tusks and legs go on after the outline, so there is daylight between them
    const y=f?1:0,t='#e07820';p.path([[5,5+y],[4,4+y],[3,4+y],[1,2+y],[0,0+y]],'#a84a16');p.path([[5,9+y],[4,10+y],[2,10+y],[1,9+y],[1,5+y],[2,3+y],[4,1+y]],t);p.path([[1,7+y],[1,8+y]],'#ffb850');
    p.behind=true;for(const[a,b]of[[6,3],[8,6],[9,9]])p.path([[a,10],[b,13],[b-1,14]],'#4c3630');p.behind=false;}});

// Rat-tailed maggot: a pudding with a snorkel. Give it time.
defBug('rattail',{latin:'Eristalis tenax',size:'20 mm, snorkel up to 150 mm',
  fact:'Its tail is a snorkel. It can stretch up to 15 cm, so the grub breathes fresh air from the bottom of a very dirty puddle.',
  draw(p,f){
    const d=f?1:0,c=['#aa928c','#c6ae9e','#e4d2b6','#f8ecd0','#fffbe8'],t=['#8a7674','#b49e92','#d8c6ac','#f0e4ca','#fffbe8'],h='#5c4650',ln={line:'#4c3c42'};
    // the snorkel, three lengths that slide into one another, thinnest first, ending in a little star of hairs
    const e=f?[36,18]:[37,15];
    part(p,q=>q.limb(flow([[52,11],[43,4],[32,4],[25,10],[28,18],e]),.7,.4,t.slice(1)),ln);
    part(p,q=>q.limb(flow([[59,30],[58,20],[51,10]]),1.1,.9,t),ln);part(p,q=>q.limb([[53,12.5],[51.5,11]],1.5,1.4,t),ln);
    part(p,q=>{q.limb(flow([[43,48],[51,50.6],[57.4,44],[59,31]]),2.9,1.6,t);q.clip();for(const[a,b]of[[[48,45],[50,55]],[[52,44],[57,50]],[[54,40],[62,43]]])q.line(...a,...b,t[1]);},ln);part(p,q=>q.limb([[59,31.5],[59,30]],2,2,t),ln);
    for(const[x,y]of[[1,-3],[3,-1],[3,2],[0,3]])p.line(e[0],e[1],e[0]+x,e[1]+y,h);
    // seven stubby pairs of feet, hooked at the toes
    for(let i=0;i<7;i++){const x=12+i*5,u=d&&i%2?1:0;leg(p,[[x+.4,50],[x-.4,55-u]],c,1.4,1,ln);p.rect(x-1.4,57-u,2,1,h);}
    // six fat folds, tail end first, face last
    part(p,q=>{const N=6;for(let i=0;i<N;i++){const u=i/(N-1),s=Math.sin(u*2.2);fold(q,z=>z.ball(lerp(42,15.5,u),lerp(46.5,40.5,u)-Math.sin(u*3.14)*2+d,lerp(6.4,10.4,s),lerp(6.4,12,s),c),c[0]);}},ln);
    p.at(0,d);
    p.sprite(7,37,['.kk','wkk','kkk','kkk','kkk','.k.'],{k:'#1c1220',w:'#ffffff'});eye(p,16,39.5,2.4,3);
    p.path([[9,45],[10,46],[12,46],[13,45]],'#8a4a54');p.rect(18,44,3,2,'#f4b4a8');
    p.at(0,0);
  },
  mini(p,f){mini(p,['..ccc......','.CCCcscc...','CkCCkcscc..','CkCCkcsccc.','CCCCcccscct','.ccccccsctt','..ssssssst.'],{t:'#cabca4',c:'#ecdfc6',C:'#fff6d8',s:'#bcac9c',k:'#1c1220'},{x:1,y:6});
    // the snorkel is a single pixel wide, as it would insist
    p.path(f?[[13,10],[14,9],[14,3],[12,1],[9,1],[8,2],[8,3],[10,3]]:[[13,10],[14,9],[14,3],[12,1],[8,1],[7,2],[7,3],[9,3]],'#6c5a5c');
    p.behind=true;for(let i=0;i<4;i++)p.line(3+i*2+(f?1:0),13,3+i*2,14,'#6c5a5c');p.behind=false;}});

// Drone fly: a honeybee costume, worn by a fly, with total confidence.
defBug('dronefly',{latin:'Eristalis tenax',size:'10–15 mm',
  fact:'A fly: two wings, no sting. People once believed that bees were born from dead oxen. They had probably seen drone flies.',
  draw(p,f){
    const d=f?1:0,k=['#1c1018','#33211f','#503626','#745030','#a07c54'],fz=['#6e421c','#a87028','#d49c40','#f0c86c','#ffecb0'],og=['#b84c10','#e87c14','#ffa42c','#ffc860','#ffe8a4'],hm=['#6a4c30','#b08c58','#e4c888','#f8e4b4'],lg=['#1c1018','#3c2620','#64442c','#98703c'],
      E=['#34121a','#54241e','#844026','#b46a38','#e4a868'],wg=['#9cb4c8','#c0d4e0','#dceaf0','#f0f8fc','#ffffff'],v='#9cb4cc',wl='#48608a';
    // two wings. Count them: that is the whole trick
    blade(p,f?[[33,24],[24,19],[14,12],[9,5],[13,3],[21,6],[30,14],[36,21]]:[[32,24],[26,15],[24,6],[27,3],[32,4],[36,11],[37,22]],wg,v,f?[[[33,22],[22,14],[13,6]],[[34,21],[27,12],[19,7]]]:[[[33,22],[29,13],[27,5]],[[35,21],[33,12],[31,6]]],{line:wl,bias:.12});
    for(const L of[[[22,39],[14,43],[10,49],[6,53]],[[29,40],[25,47],[24,53],[20,56]],[[38,40],[48,48],[49,54],[53,57]]])leg(p,L,lg.slice(0,3),1.1,.6);
    // blunt belly: orange either side of a dark hourglass, pale hems, no sting anywhere
    const ax=.76,ay=.65,coat=(x,y)=>{const X=x-38,Y=y-d-36,s=X*ax+Y*ay,t=-X*ay+Y*ax,S=s+t*t*.025,m=Math.abs(t+4);
      if(S>12&&S<13.5||S>19&&S<20.4)return hm;if(t<9&&(S<=12&&m>1.4+Math.abs(S-7)*.35||S>=13.5&&S<18&&m>1.6+(S-13)*.9))return og;return k;};
    part(p,q=>puff(q,soft([[36,31],[45,28],[55,32],[61,41],[60,50],[53,54],[43,51],[36,43]].map(([x,y])=>[x,y+d])),coat,{bias:-.02}));
    for(const L of[[[25,40+d],[19,47],[17,54],[12,58]],[[32,41+d],[31,50],[31,55],[27,59]],[[37,40+d],[41,49],[37,55],[40,59]]])leg(p,L,lg,1.6,.8);
    p.at(0,d);
    // furry chest
    part(p,q=>{puff(q,soft([[21,28],[25,20],[33,17],[41,20],[45,29],[41,38],[32,42],[23,39]]),fz,{});for(const[x,y,a,b]of[[23,22,-1,-2],[28,18,-1,-2],[33,17,0,-2],[38,18,1,-2]])q.line(x,y,x+a,y+b,fz[2]);
      for(const[x,y]of[[27,27],[32,24],[31,31],[36,29],[27,34]]){q.line(x,y,x+1,y-2,fz[1]);q.set(x+1,y,fz[4]);}});
    // head: nearly all eye, with a pale face tucked underneath
    lump(p,[[6,33],[11,29],[20,31],[24,35],[21,41],[14,43],[8,42]],['#6c4830','#a88454','#dcc490','#f4e6c0','#fff6d8'],{bias:-.06},q=>q.path([[10,37],[9,40],[10,43]],k[1],1.6));
    part(p,q=>{q.ball(8,27,4.4,7,E);q.ell(6.6,28,1.4,3,'#1c0a10');});
    part(p,q=>{q.ball(17.5,27,7.2,8.4,E);q.ell(15.5,28,2.6,3.8,'#1c0a10');});
    p.rect(14,24,2,3,'#ffffff');p.set(16,24,'#ffffff');p.rect(6,25,1,2,'#ffffff');
    // two short stubs for antennae, one bristle each
    for(const[x,y]of[[8,34],[13,35]])p.sprite(x-4,y-1,['k.kk.','.kYok','..kok','...k.'],{k:k[0],Y:'#ffc468',o:'#e08028'});
    // near wing
    blade(p,f?[[36,25],[44,19],[53,16],[60,18],[61,24],[55,29],[46,31],[39,30]]:[[35,25],[40,14],[49,6],[56,3.4],[60.6,7],[58,16],[50,24],[42,29]],wg,v,f?[[[39,26],[48,21],[59,21]],[[40,28],[49,26],[57,26]]]:[[[38,24],[46,13],[56,6]],[[41,26],[50,18],[58,11]]],{line:wl});
    p.at(0,0);
  },
  mini(p,f){const w='#ecf6fa';
    if(f){p.poly([[8,8],[3,5],[4,3],[7,4],[10,8]],w);p.poly([[8,8],[12,5],[15.5,5],[15.5,7],[12,9]],w);}else{p.poly([[7,8],[6,2],[7,1],[9,3],[9.6,8]],w);p.poly([[9,8],[12,4],[15,2],[15.6,5],[13,8]],w);}
    for(const x of[6,9])p.line(x,12,x-1,14,'#33211f');
    mini(p,['..RR..TTT.....','.RRRrTTTtkk...','RRwRrTTttkOOk.','RRkRrtttskOokk','rRkRrttsskookO','.rrrrsssskkkoO','..ccc.ss..kkk.'],{R:'#c8743c',r:'#7a3420',w:'#ffffff',k:'#33211f',T:'#ecc478',t:'#c48c40',s:'#8a5a2c',O:'#ffb040',o:'#f08820',c:'#f0dcb0'},{x:1,y:6});}});

// Money spider: the size of a comma, standing on tiptoe, about to be somewhere else.
defBug('moneyspider',{latin:'Linyphiidae',size:'2–3 mm',
  fact:'It has no wings, so it flies on threads of silk. Spiders like it have been caught over 4 km up, and have landed on ships far out at sea.',
  draw(p,f){
    const d=f?1:0,k=['#120a10','#24161a','#3e2828','#644438','#a88064'],lg=['#6a3014','#b0601c','#e49a3c','#fcc868','#ffe8ac'],lf=['#3c1c18','#6c3820','#98582a','#b87838'];
    // silk, streaming away on the wind: white with a blue underside, so it shows on grass, on paper and in the sky
    const w=f?1:0,silk=[[[36,12],[36.6,7],[40,3],[45,0+w]],[[37,12],[42,7],[49,4],[56,3-w]],[[38,13],[45,10.4],[53,10],[62,9+w]],[[38,14],[45,14.6],[53,17],[61,20-w]]].map(P=>flow(P,10));
    p.at(0,1-d);for(const L of silk)p.path(L,'#5484cc');p.at(0,-d);for(const L of silk)p.path(L,'#f4faff');
    p.at(0,0);
    // eight legs, straight as a dancer's; only the hips move
    const L=(P,r,w0)=>leg(p,[[P[0][0],P[0][1]-d],[P[1][0],P[1][1]-d],...P.slice(2)],r,w0,.4);
    for(const P of[[[14,36],[10,37],[8,47],[8,57]],[[17,38],[18,45],[21,57]],[[22,37],[31,38],[36,48],[39,57]],[[25,35],[38,32],[48,44],[55,57]]])L(P,lf,.8);
    p.at(0,-d);
    // belly in the air
    lump(p,[[22,28],[21,21],[25,15],[31,12.6],[35.6,13.4],[37.6,18.6],[36.4,25],[32,30],[27,32]],k,{bias:.12},q=>{q.path(flow([[25,21],[27,18],[31,16]]),'#ffffff');q.set(25,22,'#ffffff');});
    lump(p,[[10,33],[13,28.4],[18,26.6],[23,29],[25,35],[21,39],[14,40],[10,37]],k,{bias:.06});
    for(const[x,y,a,b]of[[12.5,33,1.6,2.2],[18.5,33,2.6,2.8]]){p.ell(x,y,a+.9,b+.9,k[4]);eye(p,x,y,a,b,{g:x<13?1:2});}
    for(const[x,y]of[[12,30],[15,29],[19,29],[22,31]])p.set(x,y,'#120a10');
    p.at(0,0);
    for(const P of[[[12,38],[5,35],[2.5,46],[2,58]],[[15,40],[13,42],[13.5,50],[15,58]],[[20,40],[26,42],[29,50],[32,58]],[[23,38],[34,35],[42,46],[47,58]]])L(P,lg,.9);
  },
  mini(p,f){const d=f?1:0;p.sprite(3,3-d,['....bb.','...bwkk','...bbkk','bbbkkkk','bwbwkk.','bbkk...'],{b:'#6c4a3a',k:'#38221f',w:'#ffffff'});p.outline();
    p.behind=true;for(const q of[[[3,8-d],[1,8],[1,11],[0,14]],[[4,9-d],[3,11],[3,14]],[[6,9-d],[7,11],[7,14]],[[7,8-d],[11,8],[12,11],[13,14]]])p.path(q,'#a0541c');for(const q of[[[5,9-d],[5,14]],[[7,9-d],[9,10],[10,14]]])p.path(q,'#6c3820');
    for(const q of[[[10,2-d],[11,1],[13,0]],[[11,4-d],[12,3],[15,2-d]],[[11,6-d],[13,6],[15,5+d]]])p.path(q,'#e4f2ff');p.behind=false;}});
})();
