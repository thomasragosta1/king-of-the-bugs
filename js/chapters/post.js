'use strict';
// ─────────────────────────────────────────────────────────────
// post.js — AFTER THE STORY. Free roam, once flag('gameDone') is set.
//   The King's to-do list (menu > QUEST), eight bugs who missed the hearing,
//   a golden bug that moves every day, Dr. Marshall's Bugdex shelf, Jesse,
//   Pip's homework, the second parcel, the Hall of Memories, CMD's slips,
//   and a lot of small unfinished business.
// Nothing in here shows before gameDone. Everything goes through PO().
// Loaded last, so it may lean on every other chapter's maps and people.
// ─────────────────────────────────────────────────────────────
(()=>{
const has=k=>!!G.flags[k],num=k=>+G.flags[k]||0,set=(k,v=true)=>setFlag(k,v);
/** The list has been handed over, so the after-story is on. */
const PO=()=>!!(G&&G.flags.gameDone&&G.flags.po_on);
Object.assign(CAST,{
  po_miss:{name:'MISS HOLLOWAY',sprite:'teacher',v:1},po_jo:{name:'JOAD',sprite:'joad',v:.6},po_mama:{name:'HIS MAMÁ, ON THE PHONE',sprite:'old2',v:1.35},
  po_sea:{name:'THE SEA',sprite:'bug:isopod',v:.4},po_monster:{name:'THE MONSTER',sprite:'bug:bedbug',v:.5},po_mite:{name:'LAST QUIET MITE',sprite:'bug:quietmite',v:.35},po_duck:{name:'THE DUCK',sprite:null,v:2},
  po_titan:{name:'TITAN BEETLE',sprite:'bug:titan',v:.45},po_triops:{name:'TRIOPS',sprite:'bug:triops',v:1.3},po_rail:{name:'THE 7:04',sprite:'bug:railworm',v:.9},po_death:{name:"DEATH'S-HEAD MOTH",sprite:'bug:deathhawk',v:.7},
  po_wallace:{name:"WALLACE'S GIANT BEE",sprite:'bug:giantbee',v:.65},po_hawk:{name:'TARANTULA HAWK',sprite:'bug:tarhawk',v:1},po_silbo:{name:'EL SILBIDO',sprite:'bug:hisser',v:.8},po_ant:{name:'ANT, HONEST',sprite:'bug:antmimic',v:1.25},
});

// ═════════════ THE EIGHT: SPECIES ═════════════
// Eight real animals that are not in the hundred. They get extra pages at the back of the Bugdex.
const LATE=['titan','triops','railworm','deathhawk','giantbee','tarhawk','hisser','antmimic'];
{ const D={
    titan:['TITAN BEETLE','BEETLE',120,120,115,40,'Mossy Woods, near a light'],
    triops:['TRIOPS','AQUATIC',95,95,110,95,'A puddle that was not there'],
    railworm:['RAILROAD WORM','MOLD',105,105,90,85,'Mushroom Hollow, running late'],
    deathhawk:["DEATH'S-HEAD MOTH",'FLYING',95,115,80,120,'High, High, High, singing'],
    giantbee:["WALLACE'S GIANT BEE",'FLYING',115,110,105,75,'Missing'],
    tarhawk:['TARANTULA HAWK','VENOM',90,135,80,110,'The dunes. Lie down.'],
    hisser:['HISSING COCKROACH','BEETLE',110,100,120,70,'Behind the scenes'],
    antmimic:['ANT-MIMIC SPIDER','COSMIC',85,120,85,125,'Formica. Everybody knows.'],
  },L={
    titan:'1 Bite|1 Headbutt|1 Wing Case|20 Jaw Lock|30 Mighty Lift|40 Champion Throw|50 Stampede|58 Titan Press',
    triops:'1 Splash|1 Pebble Armour|1 Ripple|20 Tun Mode|30 Undertow|40 Tidal Slam|50 Deep Pressure|58 Monsoon',
    railworm:'1 Silk Shot|1 Flicker|1 Slime Trail|20 Dig|30 Hundred Feet|40 Jewel Flash|50 Zombie Spores|58 Landslide',
    deathhawk:'1 Gust|1 Scale Dust|1 Lullaby|20 Buzz Saw|30 Moonbeam|40 Loud Hour|50 Bad Mood|58 Hurricane',
    giantbee:'1 Sting|1 Gust|1 Jaw Lock|20 Buzz Saw|30 Glue Cannon|40 Dive Bomb|50 Royal Decree|58 Stampede',
    tarhawk:'1 Sting|1 Pounce|1 Numbing Jab|20 Barbed Tail|30 Bad Mood|40 Deep Sting|50 Last Nerve|58 Twenty-Four Hours',
    hisser:'1 Headbutt|1 Curl Up|1 Stink Cloud|20 Knock Knock|30 Shell Slam|40 Champion Throw|50 Boiling Spray|58 Titan Press',
    antmimic:'1 Bite|1 Pounce|1 Blend In|20 Paper Cut|30 Express Delivery|40 Surprise Inside|50 Fang Rush|58 Death Ray (Mild)',
  };
  LATE.forEach((id,i)=>{const[name,type,hp,atk,def,spd,home]=D[id];BUGS[id]={id,no:101+i,name,type,base:{hp,atk,def,spd},evo:null,home,rare:2};LEARN[id]=L[id].split('|').map(e=>{const j=e.indexOf(' ');return[+e.slice(0,j),e.slice(j+1)];});});}
/** The dex only grows once the list is yours. Before that it is a hundred, and says so. */
function dexPages(){const on=PO();for(const id of LATE){const i=DEX.indexOf(id);if(on&&i<0)DEX.push(id);else if(!on&&i>=0)DEX.splice(i,1);}}

// ═════════════ THE EIGHT: PICTURES ═════════════
function part(p,fn,o={}){const q=new Px(64,64);fn(q);q.unclip();if(o.line!==null)q.outline(o.line||'auto',{k:o.k||.3});p.stamp(q,0,0);return q;}
const leg=(p,pts,r,w0=1.5,w1=.7,o={})=>part(p,q=>q.limb(pts,w0,w1,r),o),hair=(p,pts,c)=>p.path(pts,c);
function eye(p,x,y,rx,ry,c,o={}){part(p,q=>q.ball(x,y,rx,ry,c,{light:[-.4,-.6]}),{line:o.line||'#1a1018'});p.rect(Math.round(x-rx*.45),Math.round(y-ry*.6),o.g||2,o.g||2,'#ffffff');if(o.glow)p.set(x+rx*.45,y+ry*.5,o.glow);}
function soft(P,n=5){const o=[],N=P.length;for(let i=0;i<N;i++){const a=P[(i+N-1)%N],b=P[i],c=P[(i+1)%N],d=P[(i+2)%N];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)]);}}return o;}
function flow(P,n=6){const e=[P[0],...P,P[P.length-1]],o=[];for(let i=1;i<e.length-2;i++){const a=e[i-1],b=e[i],c=e[i+1],d=e[i+2];for(let k=0;k<n;k++){const t=k/n,F=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([F(0),F(1)]);}}o.push(P[P.length-1]);return o;}
/** Any outline as one softly inflated, lit volume */
function puff(q,P,r,o={},detail){if(typeof r==='string')r=ramp(r);const W=q.w,H=q.h,m=new Uint8Array(W*H),d=new Float32Array(W*H),n=P.length;let D=0;const xs=P.map(v=>v[0]),ys=P.map(v=>v[1]),x0=Math.max(1,Math.floor(Math.min(...xs))-1),x1=Math.min(W-2,Math.ceil(Math.max(...xs))+1),y0=Math.max(1,Math.floor(Math.min(...ys))-1),y1=Math.min(H-2,Math.ceil(Math.max(...ys))+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!q._inPoly(P,x+.01,y+.01))continue;let best=1e9;for(let i=0,j=n-1;i<n;j=i++){const ax=P[j][0],ay=P[j][1],bx=P[i][0]-ax,by=P[i][1]-ay,t=clamp(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1),0,1),ex=x-ax-bx*t,ey=y-ay-by*t,e=ex*ex+ey*ey;if(e<best)best=e;}best=Math.sqrt(best)+.3;m[y*W+x]=1;d[y*W+x]=best;if(best>D)D=best;}
  D=Math.min(D,o.depth||99);let h=d.map((v,i)=>m[i]?Math.sqrt(Math.max(0,D*D-(D-Math.min(v,D))**2)):0);for(let k=0;k<2;k++){const g=h.slice();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(m[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=g;}
  const[lx,ly]=o.light||[-.5,-.7],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!m[i])continue;const gx=(h[i-1]-h[i+1])/2,gy=(h[i-W]-h[i+W])/2,N=Math.sqrt(gx*gx+gy*gy+1);let v=((gx*lx+gy*ly+lz)/N)*.5+.5;v=clamp((v-.18)/.8-(o.bias===undefined?.13:o.bias),0,1);q.set(x,y,q._tone(r,v*.98,x,y,o.dither||0));}
  if(detail){const was=q.clipTo;q.clipTo=m;detail(q);q.clipTo=was;}}
const lump=(p,P,r,o={},detail)=>part(p,q=>puff(q,o.sharp?P:soft(P),r,o,detail),o);
function mini(p,rows,pal,o={}){p.sprite(o.x||0,o.y||0,rows,pal);if(o.line!==null)p.outline(o.line||'auto',{k:o.k||.32});}
const steps=(p,xs,y,f,c='#1c1418',len=2)=>xs.forEach((x,i)=>{const up=(i+f)%2;p.line(x,y,x-(up?1:0),y+len-(up?1:0),c);});

// Titan beetle. As long as your hand, and it has found a pencil.
defBug('titan',{latin:'Titanus giganteus',size:'up to 167 mm',
  fact:'One of the longest beetles alive. It can snap a pencil in half. The grown-ups never eat. Nobody has ever found one of its young.',
  draw(p,f){const w=['#2a1214','#54241c','#8a4426','#c07838','#eeb468'],d=['#1c0c12','#3a181a','#5e2c22','#8a4c2c','#b87c44'],n=f?1:0;
    for(const L of[[[27,42],[21,47],[14,58]],[[38,44],[41,50],[36,59]],[[49,44],[58,48],[62,58]]])leg(p,L,d,1.8,.9);
    hair(p,flow([[18,28],[24,14],[40,7],[60,10+n]]),d[0]);
    lump(p,[[24,40],[26,31],[36,25],[50,25],[60,31],[63,39],[56,46],[40,49],[28,47]],w,{depth:11,bias:.04},q=>{
      q.path(flow([[25,38],[42,33],[62,37]]),w[0]);q.path(flow([[25,39],[42,34],[62,38]]),w[3]);for(const s of[-5,5,9])q.path(flow([[27,40+s],[42,35+s],[61,39+s]]),w[1]);
      q.poly([[34,28],[42,26.4],[43,28],[36,30]],'#fff0c4');q.set(46,27,'#fff0c4');});
    for(const L of[[[26,45],[18,50],[16,61]],[[37,47],[43,54],[41,61]],[[48,46],[55,53],[59,61]]])leg(p,L,w,2.1,1,{});
    lump(p,[[17,38],[18,30],[24,28],[29,32],[30,41],[27,47],[20,46]],d,{bias:-.04},q=>{q.path(flow([[23,29],[22,37],[24,47]]),d[0]);});
    for(const[x,y]of[[17,33],[16,38],[18,43]])part(p,q=>q.poly([[x+2,y-2],[x-2,y],[x+2,y+1.6]],w[3]));
    p.at(0,n);
    lump(p,[[6,38],[9,33],[15,32],[20,36],[20,43],[15,46],[9,45]],w,{bias:-.05},q=>{q.path(flow([[8,42],[13,41],[18,43]]),w[1]);});
    part(p,q=>q.limb([[11,44],[5,46],[6,51]],2.2,1,d));part(p,q=>q.limb([[15,45],[12,48],[9,52]],2.2,1,d));
    part(p,q=>{q.poly([[0,47],[17,51],[16,55],[0,51]],'#f8c838');q.line(0,48,16,52,'#fff0a0');q.poly([[15.6,50.6],[18,51.2],[17,55.2],[14.6,54.6]],'#c8d0d8');q.poly([[17.6,51],[21.6,52],[20.6,56],[16.6,55.2]],'#f08c98');},{line:'#5c3818'});part(p,q=>q.limb([[8,46],[4,49],[7,53]],1.5,.9,d));eye(p,12,37.5,2.9,3.1,'#241018',{g:2,glow:'#a86a50'});hair(p,flow([[11,33],[9,18],[20,6],[36,2+n]]),d[0]);hair(p,flow([[12,33],[10,18],[21,7],[36,3+n]]),w[2]);},
  mini(p,f){mini(p,['.........bbbb..','.......bbBBBBb.','.nnnohhBBbbbbbb','.knnohhbbbbbbbd','nnnn.hhdddddd..'],{o:'#c07838',b:'#a85c30',B:'#e8a860',h:'#5e2c22',d:'#6a3420',n:'#c88444',k:'#180c10'},{x:0,y:6});hair(p,[[3,6],[5,3+f],[9,2],[13,3]],'#3a181a');steps(p,[5,8,12],11,f,'#1c1418',3);}});

// Triops: three eyes, a hundred feet, and no idea it is a different century.
defBug('triops',{latin:'Triops longicaudatus',size:'20–75 mm',
  fact:'A living fossil with three eyes. Its eggs can lie in dry mud for 27 years, then hatch the day after it rains.',
  draw(p,f){const s=['#2c3a24','#4a6434','#789048','#aec468','#e4eca4'],k=['#8c3c48','#c86470','#f09890','#fcc4b0','#ffe8d8'],n=f?1:0;
    p.ell(30,59,28,3.4,'#4898d8');p.ell(28,58.4,24,2.2,'#8cd0f4');
    for(const[a,b]of[[[[50,40],[58,36],[62,25+n*2]],1],[[[50,42],[59,42],[63,34+n*2]],1]])part(p,q=>q.limb(flow(a,3),1.2,.6,['#6c3440','#b86068','#e89088']));
    lump(p,[[36,38],[45,37],[53,39],[53,44],[45,47],[36,48]],k,{},q=>{for(const x of[40,43.5,47,50])q.path([[x,36],[x+1,42],[x,49]],k[0]);});
    for(let i=0;i<9;i++){const x=12+i*3.6,u=(i+f)%2;part(p,q=>q.limb([[x,46],[x-2+u,51],[x-4+u*2,56-u]],1.7,.9,k),{line:'#6c2c3c'});}
    lump(p,[[4,40],[7,29],[17,21],[30,20],[41,27],[46,38],[44,47],[35,44],[28,49],[17,50],[8,48]],s,{depth:14,bias:.02},q=>{
      q.path(flow([[22,21],[30,30],[36,45]]),s[1]);q.path(flow([[23,21],[31,30],[37,45]]),s[3]);for(const[x,y]of[[33,28],[38,34],[27,40],[33,38],[39,41],[30,33]]){q.ell(x,y,1.4,1.1,s[1]);q.set(x-1,y-1,s[4]);}q.path(flow([[6,45],[17,47],[28,46]]),s[0]);
      q.poly([[14,25],[21,22.6],[22,25],[15,28]],'#f8fcd8');});
    eye(p,12,34,4,4.4,'#1c1a2c',{g:3,glow:'#7c90d8'});eye(p,22.5,33.5,3.6,4.2,'#1c1a2c',{g:2,glow:'#7c90d8'});part(p,q=>q.ball(17,26.4,2,2,'#e85848'),{line:'#4c1820'});p.set(16,25,'#ffffff');
    hair(p,flow([[15,42],[17,43.6],[19,42]]),s[0]);hair(p,flow([[6,46],[2,50],[1,56-n]]),k[1]);hair(p,flow([[9,48],[6,53],[6,58-n]]),k[1]);
    for(const[x,y]of[[52,12],[57,17],[48,19-n]])p.ring(x,y-n,2,2,'#c8ecfc');},
  mini(p,f){mini(p,['...ssss........','..sSSsss.......','.ekSkesss......','.ssssssssttt...','..pppppppp..tt.'],{s:'#8aa450',S:'#c8dc88',e:'#1c1a2c',k:'#e85848',t:'#e89088',p:'#d06c74'},{x:0,y:6});hair(p,[[12,10],[15,8+f]],'#b86068');steps(p,[3,5,7,9],11,f,'#a84858',2);}});

// Railroad worm. Red light at the front, green lights down the side. Mind the doors.
defBug('railworm',{latin:'Phrixothrix hirtus',size:'up to 65 mm',
  fact:'Not a worm, but a beetle that never grows up. It has a red headlamp and green lights down each side, like a night train.',
  draw(p,f){const b=['#2c1420','#58283a','#8c4a4c','#bc7c68','#e8b894'],hd=['#5c0c1c','#a81c24','#ec4838','#ff9870','#ffe8c8'],n=f?1:0,C=[[53,41],[56,32],[52,23],[44,18],[36,20],[31,28],[29,36],[24,43],[17,45]];
    p.ell(8,46,8,9,'#ff705038');p.ell(6,46,6,6,'#ffb07048');
    C.forEach(([x,y],i)=>{if(i<8)for(const s of[0,3])leg(p,[[x-1+s,y+4],[x-3+s,y+9],[x-4+s-((i+f)%2),y+12]],b,1.1,.6);});
    C.forEach(([x,y],i)=>{const r=i>6?6.8:7.6-(i?0:1.4);part(p,q=>{q.ball(x,y,r,r*.9,b,{light:[-.4,-.75]});q.clip();q.path(flow([[x+r*.5,y-r],[x+r*.9,y],[x+r*.5,y+r]]),b[1]);q.unclip();});
      const on=(i+f*2)%4<3,g=on?'#a8ff70':'#5cb850';p.ell(x-1,y+2,2.6,2.2,on?'#58c84870':'#2c602c60');p.ell(x-1,y+2,1.6,1.4,g);if(on)p.set(x-1,y+1,'#ffffff');});
    lump(p,[[7,46],[9,39],[15,37],[20,40],[21,48],[16,53],[10,52]],hd,{bias:-.08},q=>{q.path(flow([[17,38],[18,45],[16,53]]),hd[1]);});
    p.ell(9.5,46,3.4,3.6,'#fff4c8');p.ell(9.5,46,2,2.2,'#ffffff');eye(p,15,43,1.9,2.2,'#240c14',{g:1});
    part(p,q=>q.limb([[11,51],[7,53],[6,51]],1.3,.7,b));hair(p,[[12,38],[9,33-n],[6,33-n]],b[1]);
    p.poly([[0,42],[6,44],[6,48],[0,51]],'#ffd89060');p.rect(24,59,36,1,'#4c4458');for(let i=0;i<6;i++)p.rect(26+i*6,60,3,1,'#7c6048');},
  mini(p,f){mini(p,['.......bbb.....','......bgbgb....','.rr..bbb.bgb...','rWrrbgb...bb...','rrkrbb....bg...','.rrbb....bb....'],{r:'#ec4838',W:'#fff4c8',k:'#240c14',b:'#a86058',g:f?'#b8ff80':'#60c050'},{x:0,y:6});steps(p,[4,6,10,12],12,f);}});

// Death's-head hawkmoth: stage fright, but the stage has it.
defBug('deathhawk',{latin:'Acherontia atropos',size:'up to 130 mm wingspan',
  fact:'The skull on its back is real. So is the voice: it squeaks through its tongue. It smells of bees, so it can walk into hives and drink.',
  draw(p,f){const w=['#1c1420','#3a2830','#5c4440','#8c6c54','#c0a078'],y=['#7c4810','#c07c18','#f0b030','#fcd868','#fff4b0'],h=['#241820','#44302c','#6c5040','#9c7c5c','#d0b48c'],n=f?3:0;
    // far wing, then the yellow under-wing
    lump(p,[[30,30],[34,14+n],[45,3+n],[58,2+n],[60,9+n],[50,21],[38,33]],['#140e18','#2a1e28','#443430','#6c5444','#907458'],{bias:.08},q=>{for(const[a,b]of[[38,14],[45,8]])q.path(flow([[a,b+n],[a+6,b+8+n],[a+13,b+10+n]]),'#8c7058');});
    lump(p,[[33,34],[42,24+n],[55,22+n],[60,29],[52,39],[40,41]],y,{bias:.02},q=>{for(const s of[0,5])q.path(flow([[45+s,22+n],[52+s,30],[46+s,42]]),w[1]);});
    // abdomen: yellow with a blue stripe
    lump(p,[[32,36],[42,34],[52,39],[59,47],[58,52],[49,50],[38,47]],y,{bias:0},q=>{for(let i=0;i<5;i++)q.line(37+i*5,33+i*2.4,34+i*5,49+i*2,w[1],2);q.path(flow([[33,37],[46,38],[58,49]]),'#5c78b8');q.path(flow([[33,38],[46,39],[58,50]]),'#3a4c84');});
    for(const L of[[[24,45],[19,51],[13,55]],[[29,47],[29,53],[24,58]],[[34,47],[38,53],[36,59]]])leg(p,L,y,1.3,.7,{line:'#4c3010'});
    // near wing
    lump(p,[[25,31],[31,18+n],[43,8+n],[57,10+n],[63,17+n],[55,28+n],[41,36],[30,38]],w,{depth:9,bias:.02},q=>{q.path(flow([[33,18+n],[41,26],[42,38]]),w[4]);q.path(flow([[34,18+n],[42,26],[43,38]]),w[0]);q.path(flow([[46,9+n],[51,19+n],[53,31]]),w[3]);q.path(flow([[50,9+n],[55,19+n],[56,30]]),w[0]);q.ell(43,20+n,1.8,1.6,'#fff0c0');for(let i=0;i<14;i++)q.set(32+i*2.1,30-i+((i*7)%5)+n,'#c8b0a0');});
    // the hairy front, and the skull
    lump(p,[[14,37],[16,29],[23,25],[32,27],[36,35],[34,44],[25,48],[17,46]],h,{bias:-.02},q=>{for(let i=0;i<16;i++)q.line(15+i*1.3,46-(i*5)%7,16+i*1.3,48-(i*5)%7,h[1]);});
    part(p,q=>{q.ell(27,32.6,5,4.8,'#fcecc0');q.rect(24,35,6,4,'#fcecc0');},{line:'#5c4028'});p.ell(25.2,32.6,1.5,1.7,'#1c1218');p.ell(29,32.6,1.5,1.7,'#1c1218');p.set(27,35,'#1c1218');for(const x of[25,27,29])p.rect(x,37,1,2,'#8c6c48');
    lump(p,[[6,38],[8,32],[13,30],[18,33],[19,40],[15,44],[9,43]],h,{bias:-.06});eye(p,11.5,36,3.2,3.4,'#2c1420',{g:2,glow:'#d06858'});
    part(p,q=>q.limb([[9,42],[5,45],[3,43]],1.3,.9,y),{line:'#4c3010'});part(p,q=>q.limb([[12,31],[11,24],[6,19+n/3]],1.3,1.1,h));part(p,q=>q.limb([[15,31],[17,23],[14,17+n/3]],1.3,1.1,h));
    // it is singing
    for(const[x,yy,c]of[[4,30-n,'#f8d060'],[1,22+n/2,'#f090b0']]){p.ell(x+1,yy+4,1.6,1.2,c);p.line(x+2,yy,x+2,yy+4,c);p.line(x+2,yy,x+4,yy+1,c);}},
  mini(p,f){mini(p,f?['.......www.....','.....wwWWw.....','.hhhwwwWww.....','hkhsswwwwyy....','hhhssyayay.....','..hh..ayaya....']:['...............','....hh.........','.hhhsswwww.....','hkhsswWWwwww...','hhhhwwwwWwwyy..','..h..ayayay....'],{h:'#7c5c48',k:'#1c1218',s:'#fcecc0',w:'#44303a',W:'#8c6c54',y:'#f0b030',a:'#4c3828'},{x:0,y:4});hair(p,[[2,6],[1,4]],'#44302c');}});

// Wallace's giant bee: four times a honeybee, with a stag beetle's face.
defBug('giantbee',{latin:'Megachile pluto',size:'38 mm, wings 63 mm',
  fact:'The largest bee there is. Found in 1858, then nobody saw one for 123 years. It was at home, inside a termite nest, minding its own business.',
  draw(p,f){const b=['#0c0c18','#20202e','#3a3a4c','#606478','#a0a8b8'],m=['#1c0c10','#4a1c1c','#80342c','#b86044','#e8a070'],n=f?1:0,W=f?-7:0;
    for(const L of[[[30,45],[25,51],[20,58]],[[38,46],[40,52],[35,59]],[[44,45],[52,51],[52,59]]])leg(p,L,b,2,1);
    lump(p,[[30,24],[35,10+W+7],[48,2+W+7],[60,6+W+7],[58,16+W+7],[44,27]],['#5c4c50','#84706c','#ac9488','#d0bca8','#f0e4d0'],{bias:.06},q=>{q.path(flow([[33,22],[44,12+W+7],[58,9+W+7]]),'#4c3c40');q.path(flow([[42,14+W+7],[48,20+W/2+5],[52,20+W/2+5]]),'#6c5858');});
    lump(p,[[37,34],[43,27],[54,28],[62,36],[62,46],[55,52],[43,49],[37,42]],b,{depth:11,bias:-.02},q=>{q.poly([[42,25],[47,25],[45,51],[40,51]],'#f4f0e4');q.line(47,26,45,50,'#b8b4b0');for(const x of[51,56])q.path(flow([[x,27],[x+3,39],[x-1,52]]),b[0]);q.poly([[50,30],[56,31],[55,33],[50,32]],'#d8e4f0');});
    lump(p,[[20,36],[23,27],[32,24],[40,28],[41,38],[37,46],[27,47],[21,43]],b,{bias:-.02},q=>{for(let i=0;i<18;i++){const a=i*2.4;q.line(24+(a*1.7)%15,28+(a*1.1)%16,25+(a*1.7)%15,30+(a*1.1)%16,i%3?b[3]:b[4]);}});
    lump(p,[[25,27],[27,13+W+7],[37,4+W+7],[49,5+W+7],[50,14+W+7],[37,28]],['#6c5858','#988480','#c0aca0','#e4d4c0','#ffffff'],{bias:.02},q=>{q.path(flow([[27,26],[36,13+W+7],[48,8+W+7]]),'#5c484c');q.path(flow([[33,17+W+7],[39,20+W/2+5],[45,17+W/2+7]]),'#7c6868');});
    // carrying a ball of sticky resin
    part(p,q=>q.ball(9,54,5.6,5.2,['#6c3808','#b0680c','#f0a020','#ffd060','#fff8c8']),{line:'#5c3008'});p.rect(6,51,2,2,'#ffffff');
    p.at(0,n);
    lump(p,[[5,37],[8,29],[15,26],[22,30],[23,40],[18,46],[10,45]],b,{bias:-.06},q=>{q.path(flow([[8,43],[14,41],[20,44]]),b[1]);});
    part(p,q=>q.limb(flow([[9,43],[3,45],[1,51],[5,54]],3),2.4,1.1,m));part(p,q=>q.limb(flow([[16,45],[17,50],[14,55]],3),2.4,1.1,m));
    eye(p,11,35.6,2.8,4.6,'#4c1c24',{g:2,glow:'#d87060'});eye(p,19,36,1.8,3.8,'#4c1c24',{g:1});part(p,q=>q.limb([[12,27],[9,20],[3,18]],1.1,.8,b));part(p,q=>q.limb([[17,27],[18,19],[13,15]],1.1,.8,b));},
  mini(p,f){mini(p,[f?'......WWWW.....':'...............',f?'.....WWWW......':'......WWWWWW...','..bbbbbbvbbb...','.bkbbBbbvbBbb..','.bbbbbbbvbbbb..','mm.m....vbbb...','.mm............'],{b:'#2c2c3c',B:'#7c8498',v:'#f4f0e4',W:'#d8c8b8',k:'#c85c50',m:'#80342c'},{x:0,y:4});steps(p,[5,8,10],10,f);}});

// Tarantula hawk. Blue as a beetle, wings like a fire. Nobody ever stays to say so.
defBug('tarhawk',{latin:'Pepsis grossa',size:'up to 50 mm',
  fact:'It hunts tarantulas. The sting lasts three minutes. The scientist who rated it wrote that the best thing to do is lie down and scream.',
  draw(p,f){const b=['#080c24','#141c4c','#24388c','#3c68c8','#90c4f8'],o=['#8c2408','#c84410','#f47c18','#ffb040','#ffe890'],n=f?1:0,u=f?-6:0;
    for(const L of[[[27,40],[33,48],[30,59]],[[33,40],[47,42],[55,58]]])leg(p,L,b,1.4,.7);
    lump(p,[[28,28],[34,12-u/2],[48,3-u],[61,3-u],[58,14-u/2],[42,28]],['#742008','#a83810','#d86418','#f49838','#ffd078'],{bias:.08},q=>{q.path(flow([[30,26],[44,12-u],[60,5-u]]),'#6c1c08');q.path(flow([[40,16-u/2],[48,18],[54,16]]),'#8c2c0c');});
    lump(p,[[36,34],[42,31],[52,34],[60,42],[62,49],[54,49],[43,43],[37,39]],b,{bias:-.04},q=>{for(let i=0;i<4;i++)q.path(flow([[45+i*4.4,30+i*2.4],[46+i*4.2,38+i*2],[42+i*4.4,46+i*1.6]]),b[0]);});part(p,q=>q.limb([[60,48],[64,54]],1,.4,b));
    part(p,q=>q.limb([[31,35],[37,36.4]],2,2,b));
    lump(p,[[17,33],[20,26],[27,24],[33,28],[34,36],[28,41],[20,40]],b,{bias:-.04},q=>{q.path(flow([[27,24],[28,32],[27,41]]),b[0]);q.poly([[20,28],[24,26],[25,28],[21,30]],'#e8f8ff');});
    lump(p,[[24,29],[27,14+u/3],[38,2+u/3+2],[52,3+u/3],[54,13],[40,27],[30,32]],o,{depth:9,bias:-.02},q=>{q.path(flow([[26,28],[37,14+u/3],[53,6+u/3]]),o[0]);q.path(flow([[35,17+u/3],[42,20],[49,16]]),o[1]);q.path(flow([[30,23],[37,26],[42,24]]),o[1]);q.path(flow([[50,2+u/3],[56,8],[49,19]]),'#5c1c10');});
    leg(p,[[20,39],[12,44],[8,56],[4,58]],b,1.6,.7);leg(p,[[25,40],[22,49],[24,60],[20,61]],b,1.6,.7);leg(p,[[31,40],[43,47],[46,60],[42,61]],b,1.7,.7);
    p.at(0,n);lump(p,[[7,33],[9,27],[14,25],[19,28],[19,35],[14,39],[9,38]],b,{bias:-.06});eye(p,12,31.4,2.8,3.6,'#0c0818',{g:2,glow:'#f08030'});
    part(p,q=>q.limb([[10,38],[6,40]],1.3,.7,b));
    for(const[a,b2]of[[flow([[11,26],[8,14],[13,7],[18,10],[15,14]]),0],[flow([[14,25],[15,12],[22,7],[25,12],[21,14]]),0]])part(p,q=>q.limb(a,1.1,.8,o),{line:'#5c1c08'});},
  mini(p,f){mini(p,f?['......ooOoo....','.....oOooo.....','.bbbbooob......','bkbbbbbb.bbb...','.bbb.bb..bbbb..']:['...............','..........ooo..','.bbbbooooOoo...','bkbbBboooobbb..','.bbb.bb..bbbb..'],{b:'#24388c',B:'#90c4f8',k:'#f08030',o:'#f47c18',O:'#ffd070'},{x:0,y:5});hair(p,[[2,7],[2,4],[4,4]],'#f47c18');p.line(4,10,2,13+f,'#141c4c');p.line(6,10,7,14-f,'#141c4c');p.line(8,10,12,13+f,'#141c4c');}});

// Madagascar hissing cockroach. Horns, no wings, and the best entrance in wrestling.
defBug('hisser',{latin:'Gromphadorhina portentosa',size:'50–100 mm',
  fact:'It hisses by blowing air out of its sides, not its mouth. The horned ones are males. They fight by shoving, and the loudest usually wins.',
  draw(p,f){const h=['#14080c','#34141a','#5c2420','#8c4030','#d08860'],a=['#3c1410','#783014','#b8601c','#e89838','#ffd080'],n=f?1:0;
    for(const L of[[[24,45],[17,49],[12,57]],[[38,48],[42,53],[36,60]],[[50,46],[59,50],[62,59]]])leg(p,L,a,1.7,.8);
    lump(p,[[26,36],[30,26],[41,21],[53,24],[62,33],[62,42],[54,49],[40,51],[29,47]],a,{depth:12,bias:.02},q=>{
      for(let i=0;i<5;i++){const x=33+i*6.6;q.path(flow([[x+1,19],[x+4,34],[x-1,53]]),h[1]);q.path(flow([[x+2,19],[x+5,34],[x,53]]),h[2]);q.path(flow([[x+3,19],[x+6,34],[x+1,53]]),a[3]);}q.poly([[38,25],[48,24],[49,26],[39,27.4]],'#fff0c8');});
    for(const L of[[[25,46],[21,53],[24,61]],[[35,49],[32,55],[34,62]],[[46,49],[50,56],[56,62]]]){leg(p,L,h,2,1);}
    p.at(0,n);
    lump(p,[[10,37],[12,27],[19,22],[28,24],[33,34],[31,45],[22,48],[13,45]],h,{bias:-.04},q=>{q.path(flow([[27,24],[27,35],[25,47]]),h[0]);q.poly([[15,28],[21,25],[22,27],[16,30]],'#f8d8c0');});
    for(const[x,y]of[[13.6,29],[22,25.4]])part(p,q=>{q.ball(x,y,3.6,3,['#14080c','#2c1016','#4c1c1c','#74302a','#a85c44']);});p.rect(12,27,2,1,'#f8d8c0');p.rect(20,23,2,1,'#f8d8c0');
    lump(p,[[6,41],[8,36],[13,35],[18,38],[18,45],[13,49],[8,47]],a,{bias:-.04});eye(p,11.4,40.6,2.4,2.9,'#14080c',{g:2,glow:'#c86838'});part(p,q=>q.limb([[10,47],[6,50]],1.3,.7,h));
    hair(p,flow([[9,36],[3,26],[1,13+n]]),h[1]);hair(p,flow([[12,35],[9,22],[13,9+n]]),h[1]);
    // SSSSSS
    p.at(0,0);const j=f?2:0;for(const[x,y,r]of[[56,17-j,3.4],[60,12-j,2.6],[51,13-j,2.4]]){p.ell(x,y,r,r*.8,'#c8d8e8');p.ell(x-.6,y-.6,r*.7,r*.5,'#ffffff');}
    if(f)for(const x of[42,46])p.line(x,18,x+2,12,'#e8f0f8');},
  mini(p,f){mini(p,['....h..........','.hhhhhaaaa.....','.hhHhhbabab....','akahhhababab...','aaahh.bababa...'],{h:'#4c1c1c',H:'#d08860',a:'#c87024',b:'#7c3818',k:'#14080c'},{x:1,y:6});hair(p,[[2,8],[0,4+f]],'#34141a');if(f){p.set(13,5,'#ffffff');p.set(14,4,'#c8d8e8');}steps(p,[4,8,11],11,f);}});

// Ant-mimic jumping spider. The feelers are legs. It thinks you have not noticed.
defBug('antmimic',{latin:'Myrmarachne formicaria',size:'5–8 mm',
  fact:'A spider that pretends to be an ant. It walks on six legs and waves the front two like feelers. The ants have never said anything.',
  draw(p,f){const r=['#30101c','#6c241c','#a84824','#dc8038','#fcc878'],k=['#141020','#2c2234','#4c3c50','#7c6880','#b8a8b8'],n=f?1:0;
    for(const L of[[[28,42],[35,36],[36,58]],[[24,43],[20,50],[13,59]],[[33,42],[47,37],[57,59]]])leg(p,L,k,1.4,.7);
    lump(p,[[41,38],[46,31],[55,31],[62,37],[62,45],[55,50],[46,47]],k,{bias:-.04},q=>{q.path(flow([[49,29],[52,39],[48,50]]),'#e8dcc8');q.path(flow([[50,29],[53,39],[49,50]]),k[0]);q.poly([[53,33],[58,35],[57,37],[53,35]],'#f0e8f0');});
    part(p,q=>q.limb([[35,41],[42,41]],1.7,1.7,r));
    lump(p,[[22,40],[25,34],[32,34],[37,38],[36,44],[29,47],[24,45]],r,{bias:-.02});
    leg(p,[[27,45],[29,51],[25,61]],r,1.6,.7);leg(p,[[31,45],[40,48],[43,61]],r,1.6,.7);leg(p,[[24,44],[17,48],[18,60]],r,1.6,.7);
    p.at(0,n);
    lump(p,[[4,36],[6,27],[13,22],[21,24],[25,32],[23,41],[14,45],[7,43]],r,{bias:-.04},q=>{q.path(flow([[5,38],[13,40],[22,38]]),r[1]);q.poly([[10,25],[15,23.6],[16,25],[11,27]],'#ffecc4');});
    // the front legs, held up like feelers. It is concentrating.
    part(p,q=>q.limb(flow([[10,25],[4,14],[9,4+n]],3),1.7,1.1,r));part(p,q=>q.limb(flow([[17,24],[18,12],[26,4+n]],3),1.7,1.1,r));p.ell(9,4+n,1.6,1.4,k[2]);p.ell(26,4+n,1.6,1.4,k[2]);
    eye(p,9.5,33.6,3.7,4.2,'#0c1418',{g:2,glow:'#48c8a0'});eye(p,17.6,33.8,3.4,4,'#0c1418',{g:2,glow:'#48c8a0'});eye(p,21.8,30.4,1.5,1.7,'#0c1418',{g:1});p.set(23,34,'#0c1418');
    part(p,q=>q.limb([[8,43],[5,47],[8,50]],1.7,.9,k));part(p,q=>q.limb([[14,44],[14,48],[11,50]],1.7,.9,k));
    // name badge
    part(p,q=>{q.rect(26,37,9,6,'#fffbec');q.rect(26,37,9,2,'#4878c8');},{line:'#3c3040'});p.rect(27,40,1,2,'#3c3040');p.rect(29,40,1,2,'#3c3040');p.rect(31,40,3,1,'#3c3040');},
  mini(p,f){mini(p,['..r...r........','..r..r.........','.rrrr..........','ekrekr.rr.kkkk.','rrrrrrrwwkkKkk.','.rrr..rr..kkk..'],{r:'#c06030',e:'#0c1418',k:'#3c2e44',K:'#a898b0',w:'#fffbec'},{x:0,y:5});p.set(1,8,'#ffffff');steps(p,[4,7,9,12],11,f,'#30101c',3);}});

// ═════════════ PLUMBING ═════════════
/** Take over somebody's (or something's) conversation once the after-story is on. fn(s,e,old): old() is whatever they would have said.
 *  spare: a copy to put on the map if the last chapter left nobody of that name there. */
function own(map,ids,fn,spare){const m=MAPS[map];if(!m)return;const hit=[];
  for(const n of m.npcs)if(ids.includes(n.id)||(n.sprite&&ids.includes('@'+n.sprite))){const was=n.talk||n.text;n.talk=(s,e)=>{const old=async()=>typeof was==='function'?was(s,e):was?s.say(n.id,was):undefined;return PO()?fn(s,e||{id:n.id},old):old();};hit.push(n);}
  if(spare){const w=spare.if;m.npcs.push(Object.assign({},spare,{talk:(s,e)=>fn(s,e,async()=>{}),if:()=>PO()&&cond(w)&&!hit.some(n=>cond(n.if))}));}}
/** The same for a thing on the ground, found by its type and place. */
function ownThing(map,type,x,y,fn){const m=MAPS[map],o=m&&m.objects.find(o=>o[0]===type&&(x===undefined||o[1]===x&&o[2]===y));if(!o)return;const q=o[3]||(o[3]={}),was=q.talk||q.text;q.talk=(s,e)=>{const old=async()=>typeof was==='function'&&q.text!==was?was(s,e):s.read(typeof was==='function'?was():was||'...');return PO()?fn(s,e,old):old();};if(typeof q.text==='function')q.text=()=>null;}
const add=(map,d)=>{if(MAPS[map])extendMap(map,d);};
const inPO=c=>()=>PO()&&cond(c);
const shut=n=>e=>n;
const LV=(d=0,lo=50)=>clamp(partyLevel()+d,lo,96);
const caughtN=()=>DEX.filter(id=>G.caught[id]).length;
const mapName=id=>{const n=MAPS[id]&&MAPS[id].name;return(typeof n==='function'?n():n)||'?';};
const people=(s,L)=>L.reduce((p,[w,t,o])=>p.then(()=>s.say(w,t,o)),Promise.resolve());

// ═════════════ HOW TO GET ANYWHERE ═════════════
// The arrow only knows doors. This knows about naps, nibbles, ferries and bees.
const SMALL=new Set(['undergrass','gnomehall','shoehouse','armycamp','formica','fungusfarm','antcourt','antoffice','aphidbar']),DEEP=new Set(['underroot','heart']);
const SKY=new Set(Object.keys(MAPS).filter(k=>/^high/.test(k))),SPACE=new Set(['moon','depot','sorting','deadletters']);
const VIA={k:'',t:-999,v:[null,null]};
function via(map,at){const here=World.map&&World.map.id;if(!map||!here)return[null,null];const k=here+'>'+map+JSON.stringify(typeof at==='function'?0:at);if(VIA.k===k&&World.t>=VIA.t&&World.t-VIA.t<90)return VIA.v;
  const go=(m,a)=>here===m||routeMaps(here,m)?[m,a]:null,small=SMALL.has(here),r=(()=>{
    if(DEEP.has(map)&&!DEEP.has(here)){if(small)return go('formica',[51,13]);return go('mosswick','iris11');}
    if(small&&!SMALL.has(map))return go('undergrass',(MAPS.undergrass||{}).start);
    const d=go(map,at);if(d)return d;if(SMALL.has(map))return go('mosswick','iris11');if(SKY.has(map))return go('dept',[2,5]);if(SPACE.has(map))return go('ch12_bridge','nav');return null;})()||[null,null];
  VIA.k=k;VIA.t=World.t;VIA.v=r;return r;}
/** One line for the list: how to get to a map from here. */
function howTo(map){const here=World.map&&World.map.id;if(!map)return'';const n=mapName(map);if(here===map)return'You are here.';
  if(DEEP.has(map))return n+': nibble at the ant hole, then down the Deep Stair.';if(SMALL.has(map))return n+': nibble a mushroom with Iris at the ant hole.';if(SKY.has(map))return n+": nap on the cloud in Marshall's Dept.";if(SPACE.has(map))return n+': ask NAV, on the ship in the pond.';
  if(routeMaps(here,map))return n+': follow the arrow.';const f=nearFly(map);return f===map?n+': fly there. Menu, then MAP.':n+': fly to '+mapName(f)+', then walk.';}
function nearFly(map){let b='mosswick',n=99;for(const id in MAPS){if(!MAPS[id].fastTravel)continue;const r=routeMaps(id,map);if(r&&r.length<n){n=r.length;b=id;}}return b;}

// ═════════════ THE KING'S TO-DO LIST ═════════════
const JOBS=[],JOB={};
/** job(id,{tab,name,done(),step():{t,m,at,d}}) : t = the line at the top of the screen, m/at = where, d = what we know so far */
function job(id,d){d.id=id;JOBS.push(d);JOB[id]=d;}
const TABS=['THE LATE','FAVOURS','ANY TIME'];
const track=()=>{const j=JOB[G.flags.po_track];return j&&!j.done()?j:null;};
const cur=()=>{const j=track();return j?j.step():null;};
defQuest('post',{text:()=>{const c=cur();return c?c.t:'Do as you please, Your Majesty';},map:()=>{const c=cur();return c&&c.m?via(c.m,c.at)[0]:null;},at:()=>{const c=cur();return c&&c.m?via(c.m,c.at)[1]:null;}});
/** Point the arrow at something, and say so. */
function follow(s,id){if(JOB[id]&&!JOB[id].done()){set('po_track',id);VIA.k='';if(s)s.toast(JOB[id].step().t,{life:170,color:'#3a4a80'});}}
/** Something is finished. Tick it, and put the arrow on the next loose end of the same sort. */
function tick(s,id,n){const j=JOB[id];s.sfx('quest');s.toast('Ticked off: '+(n||j.name),{life:190,color:'#2f7a4a'});if(G.flags.po_track===id){const o=JOBS.find(q=>q.tab===j.tab&&j.tab<2&&q.id!==id&&!q.done()&&(!q.show||q.show()));if(o)set('po_track',o.id);else set('po_track',null);VIA.k='';}}
Scenes.register('po_list',{
  enter(a){this.tab=a&&a.tab!==undefined?a.tab:(track()||{tab:0}).tab;this.pick();},
  rows(){return JOBS.filter(j=>j.tab===this.tab&&(!j.show||j.show()));},
  pick(){const r=this.rows(),i=Math.max(0,r.findIndex(j=>j.id===G.flags.po_track));for(let t=0;t<3;t++)delete UI._lists['po'+t];UI._lists['po'+this.tab]={s:0,v:0,ts:0,i};UI.setFocus('po'+this.tab+':'+i,'po_list');},
  turn(d){this.tab=(this.tab+d+3)%3;Sfx('paper');this.pick();},
  update(){if(Input.pressed('b')){Sfx('close');Scenes.pop();return;}if(Input.pressed('left'))this.turn(-1);if(Input.pressed('right'))this.turn(1);},
  draw(){const t=this.t,R=this.rows(),done=JOBS.filter(j=>j.tab<2&&j.done()).length,all=JOBS.filter(j=>j.tab<2).length;UI.backdrop('#5a4630','#523f2b');UI.header("THE KING'S LIST",done+' of '+all);
    TABS.forEach((n,i)=>{const on=i===this.tab,x=12+i*116;cutRect(x,on?44:49,112,42,'#2b2018',4);cutRect(x+2,on?46:51,108,42,on?'#f8ecc8':'#c8b088',3);T(n,x+56,on?70:73,20,on?'#a83828':'#5a4630','center',on?'bold':'body');if(UI.hit('pt'+i,x,42,112,42,{nofocus:true,sfx:'paper'})&&!on)this.turn(i-this.tab);});
    if(UI.btn('story',364,46,104,34,'Story',{nofocus:true,size:20})){pushScene('questlog');return;}
    cutRect(8,82,464,202,'#2b2018',4);cutRect(10,84,460,198,'#f8ecc8',3);const L=UI._lists['po'+this.tab],n=L?clamp(L.i,0,R.length-1):0;
    const h=UI.list('po'+this.tab,20,90,434,186,R.length,(i,x,y,w,q,f)=>{const j=R[i],d=j.done(),me=G.flags.po_track===j.id;cutRect(x,y,w,q,f?'#f8c838':'#e4d2a4',4);cutRect(x+2,y+2,w-4,q-4,f?'#fff4cc':me?'#e8f0d8':'#f4e6bc',3);
      cutRect(x+9,y+8,18,18,'#6a4a30',3);cutRect(x+11,y+10,14,14,d?'#78b858':'#fffaea',2);if(d){X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.moveTo(x+13,y+17);X.lineTo(x+17,y+21);X.lineTo(x+23,y+12);X.stroke();}
      if(j.bug)X.drawImage(BugArt.mini(j.bug,'left',f?(t>>4)&1:0,{gold:j.gold}),x+w-40,y+3,28,28);T(j.name,x+36,y+24,MenuKit.fit(j.name,w-(j.bug?90:56),22),d?'#8a7a5c':INK,'left',f?'bold':'body');if(d){X.fillStyle='#8a7a5c';X.fillRect(x+36,y+17,Math.min(w-90,textW(j.name,22)),1);}
      if(me&&!d){X.fillStyle='#d8483c';X.beginPath();X.moveTo(x+w-52,y+10);X.lineTo(x+w-42,y+17);X.lineTo(x+w-52,y+24);X.fill();}if(f)UI.cursor(x-2,y+q/2);},{rowH:34,gap:4});
    const j=R[n];UI.panel(8,290,464,112,'box');if(j){const d=j.done(),st=d?null:j.step();T(d?(j.name):st.t,24,316,MenuKit.fit(d?j.name:st.t,430,22,'bold'),'#c8372c','left','bold');const txt=d?(j.after||'Done.'):st.d,l=wrap(txt,430,20).slice(0,2);l.forEach((q,i)=>T(q,24,338+i*20,20,INK));if(!d){const w=howTo(st.m);T(w,24,338+l.length*20+3,MenuKit.fit(w,430,20),'#5a6078');}}
    if(h>=0&&R[h]){const j=R[h];if(j.done())Sfx('deny');else if(G.flags.po_track===j.id){set('po_track',null);UI.toast('No arrow. Wander about.');}else{follow(null,j.id);UI.toast('The arrow will take you there.');}VIA.k='';}
    UI.footer([['a',j&&G.flags.po_track===j.id?'Stop the arrow':'Point the arrow'],['b','Back']]);T('< >',GW-40,GH-8,20,'#c8d0e8');},
});
const pushScene=Scenes.push.bind(Scenes);
/** The menu's QUEST tile opens the list instead. The storybook is one button further in. */
Scenes.push=function(n,a){return pushScene(n==='questlog'&&PO()?'po_list':n,a);};

// ═════════════ DAYS ═════════════
// A new day comes when you sleep in your own exhibit, or after a good long walk.
const DAY=()=>num('po_day'),DAYSTEPS=1400;
function newDay(){set('po_day',DAY()+1);set('po_st',G.stats.steps);set('po_gd',null);set('po_jd',null);set('po_nb',null);}
const nextTick={map:'',n:0,idle:0};
const worldUpdate=World.update;
World.update=function(...a){const r=worldUpdate.apply(this,a);after(this);return r;};
/** Runs every frame, and does nothing at all until the credits have rolled. */
function after(W){if(!G||!W.map)return;if(!G.flags.gameDone){if(DEX.length>100)dexPages();return;}
  const free=!Script.running&&!Dialog.active&&Scenes.is('world')&&W.player&&!W.player.moving&&Fx.cover<=0;nextTick.idle=free?nextTick.idle+1:0;
  if((++nextTick.n&31)===0)dexPages();
  if(!PO()){if(nextTick.idle>50&&W.map.id==='mosswick')Script.run(begin);return;}
  if(!G.quest)G.quest='post';
  if(!free)return;
  if(G.stats.steps-num('po_st')>DAYSTEPS){newDay();W.refresh();UI.toast('A new day. The noticeboard will have changed.',{life:190,color:'#8a5a28'});}
  if(nextTick.map!==W.map.id){nextTick.map=W.map.id;nextTick.idle=0;}
  if(nextTick.idle===30&&G.companion==='jesse')jesseSays(W.map.id);
  if(nextTick.idle>40&&W.map.id==='mosswick'&&!has('po_party')&&has('po_d100')&&!has('po_partyno'))Script.run(party);}

// ═════════════ ARRIVAL: the post ═════════════
/** Nearest standing room to (x,y), at least a from the player */
function spot(x,y,a=0){const p=World.player;for(let r=0;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const X=x+i,Y=y+j;if(World.free(X,Y,null,'down')&&!World.exitAt(X,Y)&&Math.abs(X-p.x)+Math.abs(Y-p.y)>=a&&!(X===p.x&&Y===p.y))return[X,Y];}return[x,y];}
const beside=()=>{const p=World.player;return spot(p.x,p.y,1);};
async function begin(s){
  const p=World.player;s.bars(true);s.music(null);await s.wait(20);
  const a=spot(p.x+5,p.y+2,3);s.spawn({id:'cmdx',sprite:'alien_cmd',x:a[0],y:a[1],dir:'left'});s.sfx('thud');s.shake(2,10);await s.wait(24);await s.emote('player','?',30);
  await s.walk('cmdx',beside(),{speed:11});s.face('cmdx','player');s.face('player','cmdx');s.mapMusic();
  await s.say('cmd',['Your Majesty. You have *post*.','I have left it by the bandstand. It would not go *through* the bandstand.']);
  await s.pan(24,20,30);s.sfx('paper');await s.wait(30);await s.read('It is a sack. It is about the size of a cow.');await s.camBack();
  const b=spot(p.x-4,p.y+1,3);s.spawn({id:'jx',sprite:'jesse',x:b[0],y:b[1],dir:'right'});await s.walk('jx',beside(),{speed:9});s.face('jx','player');s.face('player','jx');
  await s.say('jesse',["I've been through it. It's all addressed to the *KING*.",'"Dear King. There is something in my jam."','"Dear King. Are you the king of *woodlice?* Yours, a woodlouse."'],{who:'jx'});
  if(kingBug()){s.sfx('hop');await s.read('Something small climbs out of your bag, sits on the top letter, and *stamps* it.');}
  await s.say('jesse','So I made a list. In order of how much they were *shouting*.',{who:'jx'});
  s.face('cmdx','jx');await s.emote('cmdx','...',34);
  await s.say('cmd',['There is also the matter of the *hearing*.','Every bug in the world was called to vote. *Eight* of them did not turn up.','It makes the form look *untidy*.']);
  await s.say('jesse','What did you do?',{who:'jx'});await s.say('cmd','What I always do.');
  s.sfx('paper');await s.read(['He holds up a pad of little cards.','*SORRY WE MISSED YOU.*']);await s.wait(30);
  await s.say('cmd',['Somebody will have to go round. One for each *Court*.','The people who gave you your crests will know who is missing. It is usually the one nobody *mentions*.']);
  s.sfx('fanfare');set('po_on');dexPages();set('po_day',1);set('po_st',G.stats.steps);addItem('po_list');await s.read(["You got the *KING'S LIST*!",'It lives in the menu, under *QUEST*. Pick a line, and the arrow will point at it.']);
  await s.wait(20);await s.say('jesse',["No rush. Nothing's on fire. I checked.",'...'],{who:'jx'});await s.wait(40);await s.say('jesse',["Pip was on fire. Pip's fine. He's *out*."],{who:'jx'});
  s.sfx('boom',{v:.6});await s.wait(16);const q=spot(p.x+6,p.y-3,3);s.spawn({id:'px',sprite:'pip',x:q[0],y:q[1],dir:'left'});await s.wait(10);await s.say('pip',"I'M FINE! IT WAS A *SMALL* ROCKET!",{who:'px'});
  await s.fadeOut(16);for(const e of['cmdx','jx','px'])s.despawn(e);G.quest='post';set('po_track','titan');VIA.k='';s.bars(false);World.refresh();await s.fadeIn(16);
  await s.title(['AFTER THE STORY'],{hold:100});follow(s,'titan');s.save();
}
const kingBug=()=>G.party.concat(G.box).find(b=>b&&(b.key==='king'||b.id==='king'));

// ═════════════ JESSE ═════════════
const STAKES=['Loser does the washing up.','Loser tells Wendell he was right.','Loser buys the buns.',"Loser eats Fern's *egg*. All of it.",'Loser feeds the duck. By *hand*.','Loser has to say the other one is good at bugs.',"No stakes. I just want to *win*."];
const WON=["Fine. You wash, I'll... no. You won. *I* wash.","I told him. He made me *write it down*.",'Six buns. I got six. I had two on the way. *Four* buns.','I ate it. I can still feel it. It\'s *looking* at me.','He took the bread and most of the *sleeve*.','You\'re good at bugs. ...I said it. It was in a *normal voice*.','Best of three hundred, then.'];
const LOST=["I'll get you some gloves. *Pink* ones.",'Off you go. He\'s been practising his face.','I\'ll have a *cream* one, please.','She does it with *salt*, if you ask.','Keep your fingers *flat*. That\'s all I know.',"Say it. ...Say it so the *stag beetle* can hear.",'Ha! Ten years! TEN YEARS I waited to win one!'];
const CHAT=[
  ["I finally cleaned out my school bag. It had a sandwich in it. From *that day*.","It has a *personality* now. I put it back."],
  ['I keep waking up at four o\'clock. To go and sit by the bed.','Then I remember you\'re *out* of it. So I go back to sleep. It\'s great.'],
  ['Do you ever miss it? Being asleep?','...Me neither. I just wondered if I should *ask*.'],
  ['Margo says I should get a hobby that isn\'t you.','I got a *plant*. I call it by your name when it won\'t grow.'],
  ['I counted. Three thousand, six hundred and fifty-two chips.','That\'s one chip a day you *owe me*. I\'d like them hot.'],
  ["King keeps getting in my shoe. I think he's *hosting* something in there."],
  ['Dr. Marshall asked me how you make friends.','I said, stand next to somebody for a bit. He went and stood next to the *photocopier*.'],
  ["I wrote you a letter for when you woke up. Then I wrote better ones. There's a *box*.","No, you can't. ...When we're *eighty*."],
];
const TEAMJ=['jumper','luna','stickbug','diver','desertant','mantis'];
async function jesseTalk(s,e){const w={who:e&&e.id},j='jesse',along=G.companion==='jesse',today=num('po_jd')===DAY();
  const c=await s.choose(j,along?'What?':pick(['Hey. Your Majesty.','You\'ve got grass on you. *There*. ...Other there.','I was just leaning. I\'m allowed to lean.']),[along?'Go on home for a bit':'Come with me',today?'How\'s the score?':'Bug fight?','Just talking','Nothing'],{cancel:3,...w});
  if(c===0){if(along){await s.say(j,"All right. I'll be on the green. *Not* waiting. Leaning.",w);s.companion(null);World.refresh();return;}
    await s.say(j,num('po_jc')?'Thought you\'d never ask. Again.':['Yeah. Go on.','I\'ve had a bag packed since about *Tuesday*. Ten years ago Tuesday.'],w);set('po_jc',num('po_jc')+1);if(e)e.hidden=true;s.companion('jesse');World.refresh();s.sfx('item');return;}
  if(c===1){if(today){await s.say(j,scoreLine()+' Come back tomorrow. I need to have a *word* with them.',w);return;}await jesseFight(s,w);return;}
  if(c===2){const n=num('po_jt');set('po_jt',n+1);await s.say(j,CHAT[n%CHAT.length],w);if(n===CHAT.length-1){await s.wait(20);await s.give('honey',3,{text:'Jesse pushes a paper bag at you and looks at a tree. *3× HONEY JAR*.'});}}
}
const scoreLine=()=>`That's *${num('po_jw')}* to you, *${num('po_jl')}* to me.`;
async function jesseFight(s,w){const j='jesse',k=(DAY()+num('po_jw')+num('po_jl'))%STAKES.length;await s.say(j,STAKES[k],w);if(!await s.yes(j,'Well?','You\'re on','Not today',w))return;
  const lv=LV(-1,20),n=clamp(2+Math.floor((num('po_jw')+1)/2),3,6);
  const r=await s.battle({name:'JESSE',sprite:'jesse',team:TEAMJ.slice(6-n).map((id,i)=>[id,lv-(i%2)]),bg:'meadow',music:'rival',money:0,canLose:true,intro:pick(['Jesse has been practising in the mirror.','Jesse cracks their knuckles. One of them doesn\'t crack.','Jesse is already grinning.'])});
  set('po_jd',DAY());if(r==='win'){set('po_jw',num('po_jw')+1);await s.say(j,WON[k],w);const p=[['growjelly',2],['silknet',4],['nectar',2],['honeynet',2],['jelly',1]][num('po_jw')%5];await s.give(...p);if(num('po_jw')===5){await s.say(j,'Five. All right. This is the *good* stuff. I was saving it for if I ever beat you.',w);await s.give('po_yesnet',1);}}
  else{set('po_jl',num('po_jl')+1);await s.jump('player',1);await s.say(j,LOST[k],w);}
  await s.say(j,scoreLine(),w);if(!has('po_j1')){set('po_j1');tick(s,'jesse','a fight with Jesse');}s.save();}
/** What Jesse says the first time you bring them somewhere. Only once each. */
const BESIDE={
  mossywoods:"I used to come up here and shout your name. Not *for* anything. Just so it got used.",murkypond:'Is that bath still in the moat? ...Is there somebody *in* it?',lilyport:"My stomach thinks it's on a boat. The *town* is on a boat. My stomach's right.",
  hollow:'This is where I dropped the *torch*.  I looked for it for about a year. It wasn\'t really the torch.',sporeham:"Everybody's asleep and nobody's *worried*. I didn't know you could do that.",irislab:'Don\'t answer the phone. It\'s never *for* you. It\'s just *about* you.',pigsty:"He's correcting my *posture*. A pig.",
  high:'So this is where you were. When I was holding your *hand*. ...It\'s very pink.',highstage:'Front row. Finally. I *knew* you\'d gone somewhere good without me.',hivemeadow:'One of them just told me to have a *blessed* day.',hive:"I'm bowing at everything. I don't know who's *important*.",
  joadsrest:'Joad said "hello" to me. That\'s the longest talk he\'s had since *spring*.',wreckage:'You fell out of the sky, into *that*, and then you had *lunch*.',antlionpit:'I\'m going to stay on the edge and be *supportive*.',mushicity:'Forty people have walked into me and *I* said sorry to all of them.',
  bugdome:'There\'s a cardboard you in the lobby. It has better *hair*.',arcade:'Give me one coin. One. I won\'t get *weird* about it.',cafe:"They wrote *JESS* on my cup. Ten years. Nobody has ever got the *E*.",postoffice:'That man is wearing a badge that says *COLIN*. It doesn\'t say it very confidently.',
  undergrass:'I am *four millimetres tall* and I have already trodden in something.',formica:'Eleven million people and they\'re *all* walking faster than me.',jessehouse:"Don't look in the... it's just books. They're about *plants*. All of them.",museum:"I came every Sunday. I paid the five coins. He'd say 'still asleep', and I'd say 'ta'.",
  school:'My name\'s still carved under that desk. So is *yours*. I did yours. You were busy.',dept:'That chair\'s mine. You can tell. It\'s got a me-shaped bit.',moon:'It\'s *quiet*. ...The nice sort. Listen. No, *listen*. See? Nice.',safarilodge:"You came *third*, that year. I came fourth. I've had a long time to think about it.",
  lily_light:'All those stairs, and at the top there\'s just a man and a *lamp*. Best thing I\'ve ever seen.',swattop:'She\'s got her mouth open. Should we... no. Leave her. She *earned* it.',po_hall:"They've put my *hat* in a case. I'm still using that hat.",
};
function jesseSays(m){const k='po_b_'+m;if(!BESIDE[m]||has(k)||!World.follower)return;set(k);Script.run(async s=>{const f=World.follower;s.face('player',DIRS[dirTo(World.player.x,World.player.y,f.x,f.y)]?dirTo(World.player.x,World.player.y,f.x,f.y):'down');await s.say('jesse',BESIDE[m]);});}
// Stand still for a moment and you can talk to whoever is walking with you.
const targetWas=World.targetAt;
World.targetAt=function(x,y){const t=targetWas.call(this,x,y);if(t||!PO())return t;const f=this.follower;return f&&G.companion==='jesse'&&nextTick.idle>70&&f.x===x&&f.y===y&&f.sprite==='jesse'?{x,y,ent:Object.assign(f,{def:{id:f.id,talk:jesseTalk,name:'JESSE'}}),label:'Jesse'}:null;};

// ═════════════ THE NOTICEBOARD: today's news ═════════════
const NEWS=[
  ['*KING SEEN IN HEDGE.* "He was very polite," says hedge.','*LOST:* one duck. *FOUND:* one duck. Different duck. Please collect.'],
  ['*SHIP STILL IN POND.* Council says it can stay if it stops *indicating*.','*FOR SALE:* flying saucer photographs, 40 years of. No longer needed. Ask WENDELL.'],
  ['*BAND LEARNS FIFTH SONG.* Doctor on standby.','*CORRECTION:* yesterday we said the King was an insect. We have had *letters*.'],
  ['*TOASTER WALKS OUT ON FAMILY.* "It wanted to see the Moon," says ENG.','*WANTED:* somebody to hold the other end of the World\'s 2nd Longest Nap banner.'],
  ['*WOODS TOO LOUD, SAYS AGNES.* Woods sorry. Woods now doing *requests*.','*LESSONS:* learn the tin can telephone! Beginners. Bring string.'],
  ['*PIG WINS PIE CONTEST.* Pig was the *judge*. Nobody wanted to say anything.','*THANK YOU* to whoever mended the well. It was an ant. It has left an *invoice*.'],
  ['*CEO SLEEPS ELEVENTH DAY RUNNING.* Shares go *up*.','*YOGA:* cancelled. Everybody fell asleep. Class was a *triumph*.'],
  ['*DOCTOR HAS FIRST HOLIDAY.* Spends it in the hospital. Says it was *lovely*.','*REMINDER:* the ant hole is not a letterbox. We do read them, though. - *We*'],
  ['*CAMEL SPEAKS.* Camel denies it.','*RED LEAF FOUND IN GREEN TREE.* It is a moth. It would like some *privacy*.'],
  ['*MOON OPENS SHOP.* It sells mugs. They all sell mugs.','*THE GREAT BUG-OFF* is on again. There is a *KING\'S CUP* now. The duck has entered.'],
  ['*HOPSCOTCH KID REACHES 1,000.* Falls over. Starts again. Has never looked *happier*.','*FREE:* one egg. Slightly hospital.'],
  ['*NOTHING HAPPENED YESTERDAY.* Residents say it was the best one yet.','*BUG DOME:* the belt is up for grabs again. See DOLORES. Bring a *name*.'],
];
async function board(s,e,old){const d=DAY(),n=NEWS[(d-1)%NEWS.length],g=goldToday();await s.read([`*THE MOSSWICK GAZETTE*, day ${d}.`,n[0],n[1]]);
  if(!goldGone())await s.read(['*GOLD!* '+g.news,'Somebody has written underneath, in small neat print: *"I saw it first." - Dr. M.*']);else await s.read('*GOLD!* has been crossed out. Somebody has written *"Got it"* next to it. It\'s your handwriting.');
  if(!has('po_nb')){set('po_nb');set('po_goldtold');}if(!G.flags.po_track&&!goldGone())follow(s,'gold');}
ownThing('mosswick','noticeboard',16,18,board);

// ═════════════ ONE GOLDEN BUG, SOMEWHERE NEW EVERY DAY ═════════════
const GOLDS=[
  {id:'ladybug',m:'mosswick',x:33,y:36,news:'A *golden ladybug* is on the south path in Mosswick. It has been counting its own spots.'},
  {id:'silkmoth',m:'mossywoods',x:9,y:8,news:'A *golden silk moth* is asleep in the giant flowers, Mossy Woods, top left.'},
  {id:'dragonfly',m:'murkypond',x:32,y:9,news:'A *golden green darner* is doing laps of the reed circle at Murky Pond.'},
  {id:'raft',m:'lilyport',x:46,y:57,news:'A *golden raft spider* has finished the ROYAL REGATTA in Lilyport. It was the only one in it.'},
  {id:'mayfly',m:'hollow',x:23,y:16,news:'A *golden mayfly* is in Mushroom Hollow, at the top of the road. It has *one day*. Hurry up.'},
  {id:'shroomfly',m:'sporeham',x:38,y:29,news:'A *golden fungus gnat* is in Sporeham. Everybody there is being very *calm* about it.'},
  {id:'hawkmoth',m:'hivemeadow',x:12,y:29,news:'A *golden hawkmoth* is having the big sunflower in Hive Meadow, all by itself.'},
  {id:'luna',m:'high',x:33,y:52,news:'A *golden luna moth* is High, High, High, by the bottom gate. Have a nap and see.'},
  {id:'scarab',m:'joadsrest',x:21,y:40,news:"A *golden scarab* is rolling something past the fire at Joad's Rest. Nobody has asked what."},
  {id:'jewel',m:'mushicity',x:50,y:44,news:'A *golden jewel beetle* is in Mushi City, on the plaza. Six people have tried to *wear* it.'},
  {id:'bombardier',m:'wreckage',x:35,y:33,news:'A *golden bombardier* is in the dunes by the wreck. Do not stand *behind* it.'},
  {id:'atlas',m:'safaripark',x:30,y:40,news:'A *golden atlas moth* has got into the bug park without a ticket. It is as big as the *ticket office*.'},
];
const goldToday=()=>GOLDS[(DAY()*5+1)%GOLDS.length],goldGone=()=>num('po_gd')===DAY()&&DAY()>0;
async function goldTalk(s,e){const g=goldToday(),n=BUGS[g.id].name;s.sfx('spot');s.burst([g.x,g.y],'spark',16,{c:'#f8d048'});await s.read(`It's *gold*. All of it. Even the *feet*.`);
  const r=await s.wild(g.id,LV(-3,15),{gold:true});if(r==='ran'){await s.read(`The golden ${n} waits. It looks a bit *hurt*.`);return;}
  set('po_gd',DAY());set('po_gn',num('po_gn')+1);World.refresh();if(r==='win')await s.read('It shakes itself, gives you a look you can only call *respectful*, and goes. There will be another one tomorrow.');
  else if(num('po_gn')===1)await s.read('It sits in the net and *glows*. Your bugs have all started standing up straighter.');
  if(num('po_gn')===3&&!has('po_g3')){set('po_g3');await s.read('Three gold ones. There\'s a card tucked under the last one: *"Well done. I counted too. - Dr. M."*');await s.give('po_yesnet',2);}if(!has('po_g1')){set('po_g1');}s.save();}
for(const g of new Set(GOLDS.map(g=>g.m)))add(g,{npcs:[{id:'po_gold',name:'SOMETHING GOLD',bugSprite:'ladybug',gold:true,x:()=>goldToday().x,y:()=>goldToday().y,label:'Net',light:{r:46,c:'#ffd860'},if:()=>PO()&&!goldGone()&&goldToday().m===g,talk:goldTalk}]});
// one body, twelve species
{const mk=World.mk;World.mk=function(o){const r=mk.call(this,o);if(r.id==='po_gold'){r.bugSprite=goldToday().id;r.gold=true;}return r;};}

// ═════════════ BED ═════════════
const SLEPT=['You do it *beautifully*. A small crowd gathers. Somebody whispers "that\'s how it\'s *done*".','You are asleep before the pillow. The dummy looks *jealous*.','You dream about nothing at all. It\'s *lovely* in there.','A visitor asks if you\'re real. Mr. Pettibone says "very nearly".','You sleep for one night. For you, that\'s barely a *blink*.','Somebody has put the spoon under the pillow. You decide not to ask.','You wake up ten years la... no. It\'s Wednesday. It\'s *fine*.'];
ownThing('museum','exhibit_bed',3,4,async(s,e,old)=>{const c=await s.choose(null,'*EXHIBIT A: THE BED.* It is, after all, *your* bed.',['Sleep until tomorrow','Read the sign','Leave it'],{cancel:2});if(c===1)return old();if(c!==0)return;
  await s.read('You push the dummy over a bit.');await s.fadeOut(40);s.music(null);await s.wait(60);newDay();s.heal();s.rest('museum',8,8,'left');await s.read(SLEPT[DAY()%SLEPT.length]);World.refresh();await s.fadeIn(40);s.mapMusic();await s.read(`Good morning. It's *day ${DAY()}*. The noticeboard on the green will have changed.`);s.save();});
async function party(){}
async function slipWall(s){}
async function photoTalk(s){}

// ═════════════ THINGS ═════════════
const item=(id,d,art)=>{ITEMS[id]=Object.assign({id},d);defItemArt(id,p=>{art(p);p.at();p.outline();});};
const paper=(p,c='#fbf6e4')=>{p.poly([[5,2],[18,2],[20,5],[20,22],[4,22]],c);p.rect(5,2,13,1,'#ffffff');p.rect(18,5,2,17,'#d8cca4');p.poly([[17,2],[20,5],[17,5]],'#c8b888');};
item('po_list',{name:"THE KING'S LIST",kind:'key',desc:'To the King, from everybody. It lives in the menu, under QUEST.'},p=>{paper(p);for(let i=0;i<4;i++){p.rect(6,8+i*3.5,2,2,i<2?'#58a848':'#c8b888');p.rect(10,8+i*3.5,8-(i%2)*2,1,'#7a6a58');}p.poly([[8,6],[7,2],[10,4],[12,1],[14,4],[17,2],[16,6]],'#f0b428');});
item('po_vote',{name:'LATE VOTE',kind:'key',desc:'One missing vote, in handwriting with too many legs. It goes in the box in the Hall of Naps.'},p=>{p.poly([[3,7],[20,4],[22,17],[5,20]],'#fbf0cc');p.poly([[3,7],[13,14],[20,4]],'#ecd898');p.line(3,7,13,14,'#b89858');p.line(20,4,13,14,'#b89858');p.ball(13,13,3.6,3.4,ramp('#c83c38'),{spec:true});p.rect(12,12,1,2,'#ffe0c0');p.rect(14,12,1,2,'#ffe0c0');});
item('po_yesnet',{name:'YES NET',kind:'net',rate:255,desc:'It never misses. Dr. Marshall wove it himself, out of his own... it is a very good net.'},p=>{p.limb([[4,21],[12,13]],1.4,1.2,ramp('#a86830'));p.ring(15,9,7.6,6.8,'#f8d048',1.8);p.ell(15,9,6,5.2,'#e8fff0');for(let i=-2;i<3;i++){p.line(15+i*2.6,4,13+i*2.6,14,'#58c890');p.line(9,9+i*2.4,21,8+i*2.4,'#58c890');}p.rect(11,3,3,1,'#ffffff');});
item('po_dust',{name:'VERY OLD DUST',kind:'key',desc:'From the bottom of the palace. Sal says it was a pond once. Sal says a lot of things.'},p=>{p.poly([[6,8],[18,8],[20,21],[4,21]],'#c89858');p.rect(5,17,14,3,'#a87840');p.poly([[8,8],[16,8],[14,4],[10,4]],'#d8b070');p.rect(8,7,8,2,'#c83c38');p.rect(8,12,3,2,'#e8c888');p.rect(13,14,3,2,'#e8c888');});
item('po_scroll',{name:'ROYAL SCROLL',kind:'key',teach:'All Hail',desc:'Teaches any bug ALL HAIL. As often as you like. Even the duck stands up straighter.'},p=>{p.grect(6,5,12,14,ramp('#f0dca0'));p.ball(12,4,8,2.6,ramp('#e0b850'));p.ball(12,20,8,2.6,ramp('#e0b850'));p.poly([[8,14],[7,9],[10,11],[12,8],[14,11],[17,9],[16,14]],'#d8483c');});
item('po_parcel',{name:'THE SECOND PARCEL',kind:'key',desc:'"TO: THE SEA. ALL OF IT." It ticks. It is ticking *now*.'},p=>{p.grect(3,7,18,14,ramp('#c89058'));p.rect(3,7,18,3,'#e0b078');p.rect(11,7,2,14,'#58b8e0');p.rect(3,13,18,2,'#58b8e0');p.ball(12,6,4,2.4,ramp('#58b8e0'));p.rect(5,17,4,2,'#fff4d8');});
item('po_notes',{name:"PIP'S CLIPBOARD",kind:'key',desc:'MY PROJECT: WHAT IS A HERO? BY PIP (AND MY RESERCHER).'},p=>{p.rect(4,4,16,18,'#a86830');p.rect(6,6,12,14,'#fbf6e4');p.rect(9,2,6,4,'#98a4b8');for(let i=0;i<4;i++)p.rect(8,9+i*2.6,8-(i%2)*3,1,i===1?'#d8483c':'#5868a8');});
item('po_gum',{name:'EMERGENCY TOFFEE',kind:'key',desc:'Marked: "FOR NORA. SO SOMEBODY ELSE CAN FINISH."'},p=>{p.poly([[2,8],[7,10],[7,15],[2,17]],'#e8a848');p.poly([[22,8],[17,10],[17,15],[22,17]],'#e8a848');p.ball(12,12.5,6,4.6,ramp('#d87838'),{spec:true});p.rect(9,11,6,1,'#ffe0a0');});
item('po_slips',{name:'THE WHOLE SET',kind:'key',desc:'Every slip, in order. If you flick through them, a little van drives across the corner.'},p=>{for(let i=0;i<4;i++){p.poly([[3+i*2,6-i],[17+i*2,5-i],[18+i*1.4,19-i],[4+i*2,20-i]],i%2?'#e8dcb8':'#fbf6e4');}p.rect(11,6,7,2,'#d8483c');p.rect(11,10,9,1,'#8a7a68');p.rect(11,12,8,1,'#8a7a68');p.rect(11,15,4,3,'#5878c8');});
Object.assign(GEAR.hat,{bedhead:{name:'BED HEAD',perk:'catch',perkText:'Easier catches. They feel sorry for you'}});

// ═════════════ ART ═════════════
const obj=(id,d)=>defObj('po_'+id,d),W1='#1e14324d';
const base=(p,cx,y,rx,ry=2.6)=>p.ell(cx,y,rx,ry,W1);
/** Three by five letters, for signs nobody has to squint at */
const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71122',8:'75757',9:'75716','.':'00002',':':'02020','-':'00700','?':'61202','!':'22202',"'":'22000',',':'00024'};
const txt=(p,s,x,y,c)=>{x=Math.round(x-(s.length*4-1)/2);for(const ch of s){const f=F[ch];if(f)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+f[j]>>(2-i)&1)p.set(x+i,y+j,c);x+=4;}};
const plinthArt=(p,W,label)=>{const m=ramp('#e8dcc0'),H=p.h;base(p,W/2,H-3,W/2-1);p.rect(4,H-18,W-8,14,m[2]);p.rect(4,H-18,2,14,m[4]);p.rect(W-6,H-18,2,14,m[1]);p.rect(2,H-21,W-4,4,m[3]);p.rect(2,H-21,W-4,1,m[4]);p.rect(2,H-6,W-4,3,m[1]);p.rect(8,H-14,W-16,5,'#b8883c');p.rect(8,H-14,W-16,1,'#f0d078');if(label)txt(p,label,W/2,H-13,'#5a3c18');};
// a plinth with a crest on it, and, when its bug has voted, the bug sitting in front
obj('plinth',{w:1,h:1,size:[26,30],art(p,o){plinthArt(p,26);p.outline();},draw(g,x,y,t,o){const q=o.o,im=artOf('plinth');g.drawImage(im,x-5,y-28);const b=Math.round(Math.sin(t*.04+x)*1);g.drawImage(CrestArt.get(q.crest),x-3,y-46+b,22,22);if(has('po_got_'+q.bug)){const f=(t>>4)%24<2?1:0;g.drawImage(BugArt.mini(q.bug,'left',f),x-7,y-9);}}});
obj('ninth',{w:1,h:1,draw(g,x,y,t){const im=artOf('ninthp');g.drawImage(im,x-9,y-32);if(has('po_all')){g.fillStyle='rgba(220,244,255,.4)';g.fillRect(x-1,y-52,18,22);g.fillStyle='#fff';g.fillRect(x-1,y-52,18,1);g.fillRect(x,y-50,1,16);g.save();g.translate(x+8,y-38);g.rotate(-.5);g.fillStyle='#8a5a20';g.fillRect(-6,-2,13,5);g.fillStyle='#f0c040';g.fillRect(-6,-2,13,3);g.fillStyle='#fce890';g.fillRect(-5,-2,10,1);g.restore();}else{g.fillStyle='#2b2018';g.fillRect(x+3,y-32,10,2);if((t>>5)%4===0&&lateN()>=8){g.fillStyle='#fff8c0';g.fillRect(x+6,y-40,4,5);}}}});
const _art={};const artOf=k=>_art[k]||(_art[k]=(()=>{const mk={plinth:()=>{const p=new Px(26,30);plinthArt(p,26);p.outline();return p;},ninthp:()=>{const p=new Px(34,34);plinthArt(p,34,'9');p.outline();return p;}}[k]();return mk.canvas();})());
// wall boards
obj('slipwall',{w:4,h:1,solid:true,draw(g,x,y,t){const n=slipsHad(),W=64;g.fillStyle='#4a2c18';g.fillRect(x-1,y-34,W+2,28);g.fillStyle='#c89860';g.fillRect(x+1,y-32,W-2,24);for(let i=0;i<10;i++){const a=x+4+(i%5)*12,b=y-30+(i/5|0)*11;if(i<n){g.fillStyle='#fbf6e4';g.fillRect(a,b,9,8);g.fillStyle='#d8483c';g.fillRect(a+1,b+1,7,2);g.fillStyle='#8a7a68';g.fillRect(a+1,b+5,5,1);g.fillStyle='#e03c30';g.fillRect(a+4,b-1,1,1);}else{g.fillStyle='#a87c48';g.fillRect(a,b,9,8);}}}});
obj('scores',{w:4,h:1,draw(g,x,y,t){g.fillStyle='#2b2018';g.fillRect(x-1,y-36,66,30);g.fillStyle='#24384c';g.fillRect(x+1,y-34,62,26);for(let i=0;i<8;i++){const k=(i*7+3)%11;g.fillStyle=['#f8d048','#58c8f8','#f87858','#80d868'][i%4];g.fillRect(x+4,y-31+i*2.8|0,10+k*2,1);g.fillStyle='#e8f0f8';g.fillRect(x+50,y-31+i*2.8|0,8,1);}if((t>>4)&1){g.fillStyle='#fff';g.fillRect(x+60,y-11,1,1);}}});
obj('photo',{w:3,h:1,size:[52,40],art(p,o){p.rect(0,0,52,36,'#b8842c');p.rect(1,1,50,2,'#f8dc80');p.rect(3,3,46,30,'#a8d8f0');if(!o.full){p.rect(3,3,46,30,'#e8dcc0');p.rect(3,3,46,2,'#c8b890');txt(p,'SPACE',26,12,'#a89868');txt(p,'RESERVED',26,20,'#a89868');return;}p.rect(3,20,46,13,'#68b858');const c=['#d8483c','#5878c8','#f0b428','#68a850','#c868a8','#f8f0e0','#8a5ac8','#e88838','#48b0a8','#6a5040'];for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=6+i*5+(r?0:2),y=13+r*7;p.rect(x,y+4,4,6,c[(i*3+r*5)%10]);p.rect(x,y,4,4,i%4===3?'#a8d8a0':'#f0c8a0');p.rect(x,y,4,1+(i%2),c[(i*7+r+2)%10]);}p.rect(23,24,6,5,'#6a5848');p.rect(24,22,4,2,'#f8d048');p.rect(3,3,46,1,'#d8f0fc');}});
obj('case',{w:1,h:1,draw(g,x,y,t,o){const q=o.o;g.drawImage(artOf('plinth'),x-5,y-28);if(q.item&&cond(q.on))g.drawImage(ItemArt.get(q.item),x-1,y-46+(q.dy||0),18,18);if(q.bug&&cond(q.on))g.drawImage(BugArt.mini(q.bug,'left',(t>>5)&1,{gold:!!q.gold}),x,y-44);if(q.hat&&cond(q.on)){g.fillStyle='#8a2820';g.fillRect(x+1,y-34,14,2);g.fillStyle='#d8483c';g.fillRect(x+3,y-39,9,5);g.fillStyle='#f08870';g.fillRect(x+4,y-39,4,1);}if(q.jar){g.fillStyle='#8aa0b0';g.fillRect(x+3,y-44,10,3);g.fillStyle='#d0ecf4';g.fillRect(x+2,y-41,12,12);g.fillStyle='#f8ffff';g.fillRect(x+3,y-40,2,9);g.fillStyle='#fffaea';g.fillRect(x+6,y-37,7,5);const c=has('po_party')?'#f0b020':'#3a5060';g.fillStyle=c;g.fillRect(x+10,y-41,1,3);g.fillRect(x+9,y-38,1,2);g.fillRect(x+11,y-31,1,2);}g.fillStyle='rgba(210,240,255,.28)';g.fillRect(x-2,y-48,20,20);g.fillStyle='#ffffff';g.fillRect(x-2,y-48,20,1);g.fillRect(x-2,y-48,1,20);g.fillRect(x+3,y-44,1,8);}});
obj('dummy',{w:1,h:1,size:[20,34],art(p){base(p,10,31,7);p.rect(9,24,2,7,'#8a5a30');p.ball(10,20,6,7,ramp('#6888c8'));p.ball(10,8.5,6,6.4,ramp('#f0cca8'));p.poly([[3,8],[4,2],[8,3],[10,0],[13,3],[17,2],[17,8],[13,5],[7,5]],'#7a4a28');p.rect(6,9,2,1,'#4a3020');p.rect(12,9,2,1,'#4a3020');p.rect(12,12,1,4,'#a8e0f8');p.rect(5,17,10,3,'#f0c040');p.outline();}});
// the hunts
obj('lamp',{w:1,h:1,size:[18,30],light:null,art(p,o){base(p,9,27,6);p.rect(8,14,2,13,'#6a4a30');p.rect(4,3,10,2,'#5a4a5a');p.rect(5,5,8,9,o.lit?'#ffe890':'#8898a8');p.rect(5,5,2,9,o.lit?'#fffbe0':'#a8b8c8');p.rect(4,14,10,2,'#5a4a5a');p.rect(8,1,2,2,'#5a4a5a');p.outline();}});
obj('dish',{w:1,h:1,size:[30,16],flat:false,art(p,o){p.ell(15,9,14,6,'#a87848');p.ell(15,8,13,5.2,'#d8b078');if(o.wet){p.ell(15,8.4,11,4,'#4098d0');p.ell(12,7.4,5,1.4,'#98dcf8');}else{p.ell(15,8.4,11,4,'#c89858');for(const l of[[[8,8],[12,9],[14,7]],[[14,7],[18,9],[23,8]],[[12,9],[13,12]],[[18,9],[17,12]]])p.path(l,'#8a6030');}}});
obj('station',{w:1,h:1,size:[26,34],art(p,o){base(p,13,31,7);p.rect(12,14,2,18,'#7a5a38');p.rect(1,3,24,13,'#2b3c58');p.rect(2,4,22,11,'#f8f0d8');p.rect(2,8,22,3,'#d8483c');txt(p,o.t||'7:04',13,5+(o.late?0:0),'#2b3c58');p.rect(6,12,14,1,'#8a7a68');p.outline();}});
obj('poster',{w:1,h:1,size:[20,30],art(p,o){base(p,10,28,5);p.rect(9,16,2,12,'#7a5a38');const c=['#fbf6e4','#ecdcb0','#d0b880'][o.age||0];p.rect(2,2,16,17,c);p.rect(2,2,16,1,'#ffffff');if(o.age>1){p.poly([[14,19],[18,15],[18,19]],'#7a5a38');p.poly([[2,2],[5,2],[2,5]],'#7a5a38');}p.rect(4,4,12,3,'#c83c30');p.ball(10,12,4,2.6,ramp('#3a3038'));p.rect(5,11,2,2,'#e8a020');if(o.age>1){p.line(4,17,15,8,'#2848a8',1.4);}p.outline();}});
obj('mound',{w:2,h:2,size:[42,52],art(p){base(p,21,48,19,3.6);const m=ramp('#b0703c');p.gpoly([[4,48],[8,34],[12,30],[13,18],[17,10],[20,3],[24,9],[27,22],[31,27],[35,38],[38,48]],m);p.clip();p.line(16,12,13,44,m[1],1.6);p.line(26,20,29,46,m[1],1.6);p.line(20,6,19,30,m[4],1.4);p.unclip();p.ell(21,42,5.4,5.4,'#3a1c14');p.rect(24,41,1,2,'#f8d048');p.outline();}});
obj('sack',{w:2,h:2,size:[42,44],art(p,o){base(p,21,40,19,3.4);const m=ramp('#c8a068');p.ball(21,27,18,14,m);p.ball(21,14,8,4,m);p.rect(15,13,12,2,'#a83828');p.poly([[13,8],[17,13],[25,13],[29,8],[25,10],[21,6],[17,10]],m[3]);p.clip();p.curve(8,24,14,36,12,42,m[1],1.4);p.curve(33,24,30,34,32,42,m[1],1.4);p.unclip();for(const[a,b,r]of[[4,36,0],[30,38,1],[36,33,0],[12,40,1],[22,38,0]]){p.rect(a,b,8,5,r?'#f0e0b0':'#fffaea');p.line(a,b,a+4,b+3,'#b8a878');p.line(a+7,b,a+4,b+3,'#b8a878');p.rect(a+3,b+2,2,2,'#d8483c');}p.sprite(16,22,['a.a.a','aaaaa','aaaaa'],{a:'#a83828'});p.outline();}});
obj('bigparcel',{w:2,h:2,size:[40,40],art(p,o){base(p,20,36,18,3.4);p.grect(3,12,34,23,ramp('#c89058'));p.poly([[3,12],[8,5],[34,5],[37,12]],'#e8bc84');p.rect(18,5,4,30,'#58b8e0');p.rect(3,21,34,3,'#58b8e0');p.rect(6,26,10,6,'#fffaea');p.rect(7,28,8,1,'#8a7a68');p.rect(7,30,5,1,'#8a7a68');p.ball(20,4,6,3,ramp('#58b8e0'));p.outline();}});
obj('clocksea',{w:2,h:2,size:[40,46],frames:2,fps:6,art(p,o,s,f){base(p,20,42,16,3.4);const j=o.off?0:f?1:-1;p.ball(9+j,9,5,5,ramp('#e8b840'));p.ball(31+j,9,5,5,ramp('#e8b840'));p.ball(20+j,24,16,16,ramp('#3888c0'),{spec:true});p.ell(20+j,24,12,12,'#fbf6e4');p.line(20+j,24,20+j,15,'#2b2018',1.6);p.line(20+j,24,26+j,26,'#2b2018',1.6);for(let i=0;i<12;i++)p.set(20+j+Math.cos(i*Math.PI/6)*10.4,24+Math.sin(i*Math.PI/6)*10.4,'#3888c0');p.rect(15+j,3,10,4,'#d8483c');p.rect(15+j,3,10,1,'#f88870');p.outline();}});
obj('note',{w:1,h:1,flat:true,solid:false,size:[16,16],art(p){p.poly([[3,4],[12,3],[13,12],[4,13]],'#fffaea');p.line(3,4,12,3,'#ffffff');p.line(5,6,11,6,'#8a7a68');p.line(5,8,10,8,'#8a7a68');p.line(5,10,11,10,'#8a7a68');p.poly([[3,13],[13,12],[14,13],[4,14]],'#00000030');}});
obj('cake',{w:2,h:1,size:[36,38],art(p){base(p,18,34,16,3);p.rect(2,20,32,13,'#b8844c');p.rect(2,20,32,2,'#e0b078');for(const[y,w,h,c]of[[20,22,8,'#fbf6e4'],[13,15,7,'#f8c8d0'],[7,8,6,'#fbf6e4']]){p.ball(18,y-2,w/2,3,ramp(c));p.rect(18-w/2,y-h+3,w,h-3,c);p.rect(18-w/2,y-1,w,1,'#d8a0a8');}p.rect(16,1,4,4,'#8c8494');p.rect(16,0,1,1,'#f8d048');p.rect(19,0,1,1,'#f8d048');p.outline();}});
obj('sofa',{w:1,h:1,size:[18,18],art(p){p.ball(9,11,8,5,ramp('#d8d0f0'));p.rect(4,8,6,1,'#ffffff');p.outline();}});

// ═════════════ THE HALL OF NAPS ═════════════
THEMES.po_hall=Object.assign({},THEMES.home,{floor:'#c49468',floor2:'#e4cc9c',rug:'#b03848',wall:['#2f6858','#d8a848'],wallstyle:'paper'});delete THEMES.po_hall._r;
const COURT=[['moss','titan'],['ripple','triops'],['spore','railworm'],['cloud','deathhawk'],['honey','giantbee'],['dune','tarhawk'],['neon','hisser'],['colony','antmimic']];
const lateN=()=>COURT.filter(c=>has('po_got_'+c[1])).length;
const slipsHad=()=>typeof slipList==='function'?slipList().filter(x=>x.has).length:0;
const PLAQUE={
  moss:["*THE COURT OF THE WOODS.* Given for making a wood sing again.","The woods have not stopped since. The woods have been *asked* to stop. Twice."],
  ripple:['*THE COURT OF STILL WATER.* Given for winning a race against a man in a paper crown.','The paper crown was not returned. It is *drying*.'],
  spore:['*THE COURT OF ROT.* Given for handing a whole town back its dreams.','Lost property still has *one left*. It is about a horse. Nobody has come forward.'],
  cloud:['*THE COURT OF SONG.* Given for an encore. By a bug who had one song, and spent it on you.','Somebody has left a small foam earplug here, as a joke. It\'s a *good* joke.'],
  honey:['*THE COURT OF HONEY.* Given by a hive that voted on it, by dancing, for *four hours*.','One bee voted for a sandwich.'],
  dune:['*THE COURT OF DUST.* Given for something small you did for a very old insect.','Donated by a camel. It says so. The camel denies it.'],
  neon:['*THE COURT OF WALLS AND DRAINS.* Given for telling forty floors of people to go home.','They did not know the way. Somebody had to draw a *map*.'],
  colony:['*THE COURT OF WE.* Given by eleven million, one hundred and twenty thousand ants. All of them signed.','The visitors\' book has had to be moved to its own *building*.'],
};
const nice=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',');
async function statsBoard(s){const S=G.stats,h=Math.floor(S.time/216000),m=Math.floor(S.time/3600)%60;
  await s.read(["*THE SLEEPER, IN NUMBERS.* Kept up to date by an ant. You can see her pencil going.",`Steps: *${nice(S.steps)}*. That's about ${nice(Math.max(1,S.steps/2200))} miles, most of it round and round one bandstand.`]);
  await s.read([`Asleep: *87,648 hours*. Awake: *${h} hours, ${m} minutes*.`,`So you've been up for *${(S.time/216000/876.48*10).toFixed(2)}* percent of it. It's going really well.`]);
  await s.read([`Bug battles: *${nice(S.battles||S.wins)}*. Won: *${nice(S.wins)}*.`,(S.battles||0)>S.wins?`Lost: *${nice(S.battles-S.wins)}*. The ant has drawn a little heart by that one.`:'Lost: *none*. The ant has underlined "none" and written *"show-off"*.']);
  await s.read([`Bugs caught: *${nice(S.catches||0)}*. Different ones: *${caughtN()} of ${DEX.length}*.`,`Golden: *${nice(Math.max(S.golden||0,Object.keys(G.golden).filter(k=>G.golden[k]).length))}*. The ant would like to know *where you find them*.`]);
  if(S.swats)await s.read(`Machines swatted: *${nice(S.swats)}*. By hand.`);
  await s.read(`Coins: *${nice(G.money)}*. The ant thinks that's a *lot of buns*.`);
}
const GAMES={sudoku:'THE HEARING FORMS',dungball:'ROLLING LICENCE',dragonfly:'DARNER RUN',flight:'TO THE MOON',sorting:'POST HASTE',cicada:'THE BIG HUM',strider:'ROYAL REGATTA',runner:'THE FALLING BIT'};
async function scoreBoard(s){const S=G.stats.scores||{},best={};for(const k in S){const g=Object.keys(GAMES).find(q=>k.startsWith(q));if(g)best[g]=Math.max(best[g]||0,S[k]);}const L=Object.keys(best);
  if(!L.length)return s.read('*HIGH SCORES.* All of them say *AAA*. Nobody has had a go yet.');for(let i=0;i<L.length;i+=2)await s.read(['*YOUR BEST GOES.*',...L.slice(i,i+2).map(k=>`${GAMES[k]}: *${nice(best[k])}*`)].join(' ').replace('GOES.* ','GOES.*  '));
  await s.read('Second place, on every single one: *JES*. By one point. Every single one.');}
async function crestTalk(s,[c,b]){await s.read(PLAQUE[c].slice());if(has('po_got_'+b))await s.read(VOTED[b]);else await s.read(`Underneath: *"This Court had one bug who did not turn up. ${WHO[c]} might know."*`);}
const WHO={moss:'MARGO, in the woods,',ripple:'POND KING SAL',spore:'IRIS',cloud:'Somebody on the *stage*, up in the clouds,',honey:'THE QUEEN',dune:'JOAD',neon:'EL REY',colony:'HER MANYNESS'};
const VOTED={titan:'The titan is asleep on the plaque with its face pressed up against the *spotlight*.',triops:'There is a dish. The triops looks at you with all three eyes, *one at a time*.',railworm:'The railroad worm is parked. It says *THIS SERVICE TERMINATES HERE*, but nicely.',deathhawk:'The hawkmoth squeaks at you. It\'s a hello. It has been *working* on it.',giantbee:'The giant bee is reading the plaque about herself, and correcting it.',tarhawk:'The wasp is facing the wall. It has asked not to be *looked at*.',hisser:'The hissing cockroach bows. He has a little cape now.',antmimic:'An ant! Just an ordinary... she\'s *winking* at you.'};
const P9=[[4,6],[8,5],[4,10],[8,9],[15,5],[19,6],[15,9],[19,10]];
defMap('po_hall',{
  name:'THE HALL OF NAPS',theme:'po_hall',music:'memory',bg:'lab',light:'day',start:[11,15],startDir:'up',gates:{door:[11,15]},
  rows:['########################','########################',
    '#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','###########cc###########'],
  objects:[
    ...COURT.map((c,i)=>['po_plinth',P9[i][0],P9[i][1],{id:'pl_'+c[0],crest:c[0],bug:c[1],label:'Look',talk:s=>crestTalk(s,c),light:{r:34,c:'#fff0c0'}}]),
    ['po_ninth',11,4,{id:'pl_nine',label:'Look',talk:ninth,light:{r:46,c:'#fff0c0'}}],
    ['po_slipwall',2,2,{label:'Look',talk:slipWall}],['po_scores',18,2,{label:'Look',talk:scoreBoard}],
    ['po_photo',7,2,{if:'!po_party',text:['A big empty frame. *"SPACE RESERVED."*','Somebody has pencilled, very neatly: *"at 100 - Dr. M."*']}],['po_photo',7,2,{full:true,if:'po_party',label:'Look',talk:photoTalk}],
    ['po_scores',13,2,{id:'stats',label:'Read',talk:statsBoard}],
    ['po_case',2,13,{hat:true,text:['*JESSE\'S HAT.* "Worn every Sunday for ten years."','Under it, in Jesse\'s writing: *"I NEED THIS BACK BY FOUR."*']}],
    ['po_case',5,13,{item:'bottlecap',text:['*A CROWN.* Made by two children, out of a bottlecap, for a friend.','The real one\'s in your bag. This is the one from *before* they got it right. It\'s got a corner missing.']}],
    ['po_case',18,13,{id:'jar',jar:true,text:()=>has('po_party')?["*THE FOURTH JAR.* It's been mended, with gold in the cracks. There are air holes in the lid. *Dozens*.","The label says *KING*. Under it: *\"Out. Back for tea.\"*"]:['*THE FOURTH JAR.* Cracked. The label says *"-ING"*.','Somebody has written the other half in, on a bit of tape. *"K"*.']}],
    ['po_case',21,13,{id:'goldcase',bug:'ladybug',gold:true,on:()=>num('po_gn')>0||(G.stats.golden||0)>0,label:'Look',talk:async s=>{const L=Object.keys(G.golden).filter(k=>G.golden[k]&&BUGS[k]);if(!L.length)return s.read(['*SOLID GOLD BUGS.* An empty case.','"One golden bug turns up somewhere new *every day*. See the noticeboard on the green."']);await s.read([`*SOLID GOLD BUGS.* ${L.length} so far.`,L.slice(-3).map(k=>'*'+BUGS[k].name+'*').join(', ')+'. They\'re not in here. They\'re only *listed*. They didn\'t want to come.']);}}],
    ['po_dummy',9,14,{label:'Talk',talk:async s=>{const n=num('po_dum');set('po_dum',n+1);await s.read([['The shop dummy from Exhibit A. It has a badge now. *GUIDE*.','It says nothing. A family of four is *hanging on every word*.'],'The dummy has been promoted. It got the job by not *interrupting*.','You both stand there for a bit. It\'s sort of *nice*.'][n%3]);}}],
    ['velvet_rope',2,8,{}],['velvet_rope',20,8,{}],['plant_pot',1,15,{}],['plant_pot',22,15,{}],['door_mat',11,16,{flat:true,solid:false}],['bench',14,12,{text:'"SIT HERE IF YOU ARE TIRED." There\'s a queue for it. It\'s all *grandads*.'}],
  ],
  npcs:[{id:'po_v1',name:'VISITOR',sprite:'man2',x:9,y:10,dir:'left',talk:s=>s.say('po_v1',lateN()>=8?'So the little ones are *real?* I thought they were *plastic*. I\'ve been leaning on one.':'Eight badges, eight little signs. Every one of them says somebody *didn\'t turn up*. Story of my wedding.')},
    {id:'po_v2',name:'SMALL VISITOR',sprite:'kid2',x:17,y:11,dir:'up',move:'look',talk:s=>s.say('po_v2',has('po_all')?"THAT'S A *CHIP*. WHY IS THERE A *CHIP*.":'It\'s good. I still like the *spoon*.')}],
  exits:[{x:11,y:16,w:2,h:1,to:'museum',at:'po_hall',dir:'down',fixed:true}],
});
add('museum',{gates:{po_hall:[4,10]},objects:[['stairs_down',3,8,{if:PO,door:{to:'po_hall',at:'door',dir:'up',if:PO}}],['sign',6,10,{if:PO,text:['*NEW! DOWNSTAIRS: THE HALL OF NAPS.*','"Everything the Sleeper did when they *stopped*. Included in your five coins."']}]]});

// ═════════════ EIGHT BUGS WHO MISSED THE HEARING ═════════════
const got=b=>has('po_got_'+b);
/** The meeting at the end of a hunt. Win, catch or lose your nerve: nobody is ever gone for good. */
async function meet(s,b,o){const r=await s.wild(b,LV(2,54),{must:true,intro:o.intro,...(o.bg?{bg:o.bg}:{})});if(r==='ran'){await s.read(o.wait||'It waits for you to stop being silly.');return false;}
  if(r==='win'){await s.read(o.up);await s.bug(b,LV(0,52),{text:o.join});}
  set('po_got_'+b);World.refresh();await s.give('po_vote',1,{text:o.vote,desc:lateN()===1});tick(s,b,BUGS[b].name);
  if(lateN()===8){await s.wait(30);await s.read(['That\'s all *eight*.','There\'s a box for these in the *HALL OF NAPS*, under the museum. It has been open for a week. A spider has moved in.']);set('po_track','box');VIA.k='';}s.save();return true;}
const LATEJOB=(b,n,step)=>job(b,{tab:0,bug:b,get name(){return got(b)?BUGS[b].name:n;},done:()=>got(b),after:'Voted. A bit late. It is on its plinth in the Hall of Naps, under the museum.',step});

// ── 1. THE WOODS: it likes lamps ──
const LAMPS=[[16,30],[39,20],[22,37]],lit=()=>[1,2,3].filter(i=>has('po_lamp'+i)).length;
LATEJOB('titan','The one who likes lamps',()=>num('po_ti')<1?{t:'Ask MARGO who is missing',m:'mossywoods',at:'margo2',d:'The Court of the Woods had a no-show. Margo camps up there. Margo sees *everything*.'.replace(/\*/g,'')}:lit()<3?{t:`Light the old lamps (${lit()} of 3)`,m:'mossywoods',at:()=>LAMPS[[1,2,3].find(i=>!has('po_lamp'+i))-1],d:'It goes to any light it can see, and then forgets why it came.'}:{t:"Wait by MARGO's fire",m:'mossywoods',at:'margo2',d:'Three lamps lit. It is heading for the fire, one tree at a time.'});
add('mossywoods',{objects:LAMPS.map(([x,y],i)=>i+1).flatMap(i=>{const[x,y]=LAMPS[i-1],on=()=>PO()&&(has('po_lamp'+i)||got('titan'));return[['po_lamp',x,y,{if:()=>PO()&&!on(),label:'Look',talk:s=>lampTalk(s,i)}],['po_lamp',x,y,{lit:true,if:on,light:{r:64,c:'#ffd890',flicker:true},text:'It\'s burning nicely. A moth is telling another moth about it.'}]];})});
async function lampTalk(s,i){if(num('po_ti')<1)return s.read('An old camp lamp. It hasn\'t been lit in *years*. There\'s a very big dent in one side.');
  s.sfx('light');set('po_lamp'+i);World.refresh();await s.wait(30);const n=lit();s.sfx('thud',{v:.4+n*.2});s.shake(n,8);await s.wait(20);
  await s.read([['Lit. Somewhere in the woods, something goes *thunk*.'],['Lit. *Thunk.* Closer.','"*Sorry*," says a very low voice, to a tree.'],['Lit. *Thunk. Thunk. THUNK.* It\'s gone right past you.','It\'s heading up the hill, for *Margo\'s fire*.']][n-1]);}
own('mossywoods',['margo2','margo','@margo'],async(s,e,old)=>{if(got('titan')||num('po_ti')>=1&&lit()<3){if(!got('titan')&&num('po_ti')>=1){await s.say('margo',['Three old lamps. One by the long path, one up the top by the reeds, one down south.'.replace('by the reeds','of the hill'),'Don\'t bother being quiet. It isn\'t.']);return;}return old();}
  if(num('po_ti')<1){await s.say('margo',['A bug that didn\'t vote. Big? *Really* big? Like somebody left a shoe on a tree?','That\'s the *titan*. It\'s been round my tent every night this week, looking for the porch.',"I haven't got a *porch*."]);await s.say('margo',['It goes to lights. Any light. Then it sits and looks at it, and forgets what it came out for.','There are *three old lamps* in these woods. Light them, and it\'ll follow them up to my fire.']);set('po_ti',1);follow(s,'titan');return;}
  await s.say('margo',['Sit. Hold this. It\'s a biscuit. It isn\'t for the bug, it\'s for *you*.']);s.bars(true);s.music(null);await s.wait(70);await s.read('You sit. The fire crackles. Nothing happens, for quite a nice long time.');await s.wait(60);s.sfx('thud');s.shake(3,10);await s.wait(50);s.sfx('thud');s.shake(5,14);await s.wait(20);
  s.spawn({id:'ti',sprite:'big:titan',x:39,y:18,dir:'up'});await s.walk('ti',[39,15],{speed:12,ghost:true});s.sfx('thud');s.shake(6,16);await s.read('It walks into the tent. It walks into the log. It walks into *Margo*.');await s.say('margo','Evening.');
  await s.emote('ti','heart',50);await s.say('po_titan',['Is this the *porch?*'],{who:'ti'});await s.say('margo','It\'s a fire.');await s.say('po_titan',['It\'s *lovely*.','I was on my way to vote. I was very nearly there. Then there was a porch.'],{who:'ti'});
  const c=await s.choose(null,'It is staring at the fire. Every bit of it is staring at the fire.',['How many porches?','Do you still want to vote?']);if(c===0)await s.say('po_titan','...*All* of them.',{who:'ti'});else await s.say('po_titan',['Is it *bright?*','...What\'s that? On your net? There\'s a *shiny bit* on your net.'],{who:'ti'});
  s.bars(false);await meet(s,'titan',{bg:'forest',intro:'It has noticed the shiny bit on your net.',wait:'It goes back to looking at the fire. It isn\'t in a hurry. It was never in a hurry.',up:'It sits down, slowly, like a wardrobe. Then it follows your net round the fire until it\'s standing in your bag.',join:'The *TITAN BEETLE* joined you! It thinks your torch is *its* torch.',vote:'It puts one enormous foot on the card. *LATE VOTE* received! It says: *"YES. IS THERE A LAMP."*'});s.despawn('ti');s.mapMusic();
});

// ── 2. STILL WATER: he was early ──
const DISH=[50,28];
LATEJOB('triops','The one who was early',()=>num('po_tr')<1?{t:'Ask POND KING SAL who is missing',m:'salpalace',at:'sal',d:'The Court of Still Water. Sal has been king of a pond, on and off, for forty years.'}:{t:'Find a dry dish at Murky Pond',m:'murkypond',at:DISH,d:'In the long grass past the old lily boards, on the east side. Tip the dust in.'});
own('salpalace',['sal'],async(s,e,old)=>{if(got('triops')){if(!has('po_salt')){set('po_salt');return s.say('sal',['*Two hundred million years* they\'ve been doing that. Drying up. Waiting. Coming back for tea.','I dried up for one winter and I *never stopped complaining*.']);}return old();}if(num('po_tr')>=1){await s.say('sal',['East side, past the old boards. There\'s a dish. I used to feed the ducks out of it.','Tip him in. Add *wet*.']);return;}
  await s.say('sal',['Everybody in my pond voted. I *stood over them*.',"...Everybody who's *out*."]);await s.wait(30);s.sfx('drop');await s.read('He reaches down behind the throne and comes up with a small bag of dust.');await s.say('sal',['That was a pond once. Before my dad. Before *ducks*.','My grandad\'s grandad left a note on it. It says *"DO NOT WATER HIM, HE WILL WANT TO TALK"*.']);
  await s.give('po_dust');set('po_tr',1);follow(s,'triops');});
add('murkypond',{objects:[['po_dish',...DISH,{if:()=>PO()&&!has('po_wet'),label:'Look',talk:dishTalk}],['po_dish',...DISH,{wet:true,if:()=>PO()&&has('po_wet'),label:'Look',talk:async s=>got('triops')?s.read('A dish of rain. There are more eggs in the bottom. They say *NOT YET* in very small writing.'):triopsMeet(s)}]]});
async function dishTalk(s){if(!G.bag.po_dust)return s.read(['A clay dish in the long grass, dried to a biscuit.','Somebody has scratched *BACK IN A MINUTE* round the edge. The scratches are extremely old.']);
  await s.read('You tip the dust in. It is dust, in a dish.');const c=await s.choose(null,'It needs to be wet.',['Pour in your drink','Wait for rain','Give it a stern look'],{cancel:2});if(c===2)return s.read('It has been looked at sternly by *glaciers*. It isn\'t bothered.');if(c===1){await s.fadeOut(20);await s.wait(30);await s.fadeIn(20);await s.read('You wait. It\'s a lovely day. It goes on being a lovely day *at* you.');}
  s.bars(true);await s.read('You pour in your drink. It fizzes.');s.sfx('splash');addItem('po_dust',-1);set('po_wet');World.refresh();s.music(null);await s.wait(50);
  const age=['A dot. It\'s an *egg*. It has been an egg since before there was grass.','A slightly bigger dot. It has a leg. It has *eleven*.','It has a shell. It has a tail. It has *three eyes*, and it\'s using them.'];for(const a of age){s.burst(DISH,'spark',8,{c:'#98dcf8'});s.sfx('bubble');await s.wait(24);await s.read(a);}
  s.bars(false);await triopsMeet(s);}
async function triopsMeet(s){s.spawn({id:'tr',sprite:'big:triops',x:DISH[0],y:DISH[1],dir:'left',zoff:20});await s.jump('tr');s.mapMusic();
  await s.say('po_triops',['Am I early?','I like to be *early*. Is it the hearing? Is there a *queue?*'],{who:'tr'});await s.say(null,'You tell him it was last week.');await s.wait(50);await s.say('po_triops',['...','What *year* is it?'],{who:'tr'});
  const c=await s.choose(null,'What do you say?',['The normal one','You\'ve been asleep','I did that too']);await s.wait(20);
  if(c===2){await s.say('po_triops',['Did you? How long?'],{who:'tr'});await s.say(null,'*Ten years.*');await s.wait(50);await s.say('po_triops',["That's *good*. For a beginner."],{who:'tr'});}else await s.say('po_triops',[c?'I only shut one eye.':'Oh good. I was worried it\'d be a *strange* one.','I\'ve got three. I shut *one*.'],{who:'tr'});
  await s.say('po_triops',['Right. Up. *Legs*. How many have I got? Seventy. All there.','Let me just have a bit of a *stretch*.'],{who:'tr'});
  if(await meet(s,'triops',{bg:'pond',intro:'He\'s been looking forward to a stretch since the Triassic.',wait:'He does a lap of the dish. He\'s got *time*.',up:'He lies on his back in the dish, waving all seventy legs. That was *lovely*.',join:'The *TRIOPS* joined you! He\'d like to be told when it\'s nearly time to go anywhere.',vote:'He votes *before you\'ve finished asking the question*. *LATE VOTE* received!'})){}s.despawn('tr');}

// ── 3. ROT: the 7:04 ──
const STOPS=[[19,43,'LOWER HOLLOW'],[37,36,'MIDDLE HOLLOW'],[23,15,'TOP OF THE HOLLOW']],seen704=()=>[1,2,3].filter(i=>has('po_st'+i)).length;
LATEJOB('railworm','The 7:04',()=>num('po_ra')<1?{t:'Ask IRIS about the 7:04',m:'irislab',at:'iris',d:'The Court of Rot. Iris has the only phone in the world that rings when nobody is ringing it.'}:seen704()<3?{t:`Check the station signs (${seen704()} of 3)`,m:'hollow',at:()=>STOPS[[1,2,3].find(i=>!has('po_st'+i))-1].slice(0,2),d:'Three little signs up the Hollow road. The trains have not run for a while. Ten years.'}:{t:'Wait for the 7:04',m:'hollow',at:()=>STOPS[num('po_sl')-1||0].slice(0,2),d:'The sign says DUE. Stand on the platform and look like a passenger.'});
own('irislab',['iris'],async(s,e,old)=>{if(got('railworm')||num('po_ra')>=1){if(!got('railworm')&&num('po_ra')===1){await s.say('iris',['It\'s rung again. It says *"we apologise"*. It didn\'t say what for.','Three signs. All the way up the Hollow road.']);return;}return old();}
  s.sfx('phone');await s.wait(40);await s.say('iris',['It\'s for you. Well. It\'s for *"any passengers"*.']);await s.say('phone','We are sorry to announce that the *7:04* is running approximately *ten years* late.');await s.wait(30);
  await s.say('iris',["There's no railway here. I've *looked*. There are only some very little signs, up the Hollow road.",'Something used to come through at four minutes past seven with all its windows lit. I thought that was the *mushrooms*.']);set('po_ra',1);follow(s,'railworm');});
add('hollow',{objects:STOPS.map(([x,y],i)=>['po_station',x,y,{if:PO,label:'Read',light:()=>null,talk:s=>stopTalk(s,i+1)}])});
{for(const o of MAPS.hollow.objects)if(o[0]==='po_station')delete o[3].light;}
async function stopTalk(s,i){const n=STOPS[i-1][2];if(got('railworm'))return s.read(`*${n}.* "7:04: *ON TIME*." It looks as surprised as you are.`);if(num('po_ra')<1)return s.read([`A tiny station sign. *${n}.*`,'"7:04: *DELAYED.*" It comes up to your knee.']);
  if(!has('po_st'+i)){set('po_st'+i);const k=seen704();set('po_sl',i);if(k<3){s.sfx('tick');await s.read(k===1?[`*${n}.* "7:04: *DELAYED*. This is due to a *leaf*."`,'It goes *clunk*. Now it says "a *LARGE* leaf".']:[`*${n}.* "7:04: *DELAYED*. Same leaf."`,'There is one passenger waiting. He is a woodlouse. He has a *flask*.']);return;}}
  if(num('po_sl')!==i)return s.read(`*${n}.* "7:04: *GO TO THE OTHER ONE.*"`);
  await s.read([`*${n}.* The sign goes *clunk clunk clunk*.`,'"7:04: *DUE.*"']);if(!await s.yes(null,'Wait on the platform?','Wait','Not now'))return;
  s.bars(true);s.music(null);s.face('player','down');await s.wait(90);await s.read('You stand behind an imaginary yellow line.');await s.wait(80);s.sfx('rumble',{v:.4});s.shake(1,60);await s.wait(60);s.sfx('bell');const p=World.player,a=spot(p.x,p.y+7,3);
  s.spawn({id:'rl',sprite:'big:railworm',x:a[0],y:a[1],dir:'up',light:{r:60,c:'#c8ff90'}});await s.wait(20);await s.read('Down the road come eleven small green windows, and one red light at the front.');await s.walk('rl',spot(p.x,p.y+2,2),{speed:10,ghost:true});s.sfx('whistle');s.face('rl','up');await s.wait(30);
  await s.say('po_rail',['*THE 7:04.* Calling at: here.','We apologise for the delay to this service. This was due to a *leaf*.'],{who:'rl'});const c=await s.choose(null,'It has stopped exactly in front of you.',['For ten years?','You\'re not a train']);if(c===0)await s.say('po_rail','It was *my favourite leaf*.',{who:'rl'});else await s.say('po_rail',['I\'m *long*. I\'ve got *windows*. I go along.','What have *you* got?'],{who:'rl'});
  await s.wait(20);await s.say('po_rail',['You were booked on this one. Ten years ago. A child, and a small round *friend*.','We held the *doors*.'],{who:'rl'});await s.wait(70);await s.say('po_rail','Tickets, please.',{who:'rl'});await s.read('You do not have a ticket.');s.bars(false);
  await meet(s,'railworm',{bg:'forest',intro:'Travelling without a ticket!',wait:'It waits, with the doors open. It\'s good at that.',up:'It checks its own watch. It hasn\'t got a watch. It lets you off *just this once*.',join:'The *RAILROAD WORM* joined you! *This service will now run wherever you\'re going.*',vote:'It punches a little hole in the card. *LATE VOTE* received! The hole is shaped like a *yes*.'});s.despawn('rl');s.mapMusic();}
ownThing('museum','clock_wall',11,1,async(s,e,old)=>{if(!got('railworm'))return old();s.sfx('tick');await s.read(has('po_clk')?'It\'s keeping very good time. Nobody has touched it. Nobody *dares*.':['The clock that stopped at 7:04. "The Time Of The Nap."','It\'s going. It says *7:05*.']);set('po_clk');});

// ── 4. SONG: nobody ever stays to the end ──
const FANS=['critic','larva','monster'],fans=()=>FANS.filter(f=>has('po_f_'+f)).length;
LATEJOB('deathhawk','The one who squeaks',()=>num('po_de')<1?{t:'Read the note on the stage',m:'highstage',at:[14,15],d:'The Court of Song. High up, on an empty stage, somebody has left you a note.'}:fans()<3?(()=>{const f=FANS.find(f=>!has('po_f_'+f));return{t:`Find people who won't run (${fans()} of 3)`,m:f==='monster'?'highunder':'high',at:f,d:['A critic. A very small fan. And somebody under a bed, who knows what it is like.'][0]};})():{t:'Sit down, and stay sat',m:'highstage',at:[14,15],d:'You have an audience. Go to the stage. Whatever happens, do not get up.'});
add('highstage',{objects:[['po_note',14,15,{if:()=>PO()&&!got('deathhawk'),label:'Read',talk:stageNote}]],npcs:[
  {id:'po_dh',name:'THE HAWKMOTH',sprite:'big:deathhawk',x:14,y:13,dir:'down',if:()=>PO()&&got('deathhawk')&&DAY()%2===1,talk:s=>s.say('po_death',['Eeee. *Eeee*-ee.','(He says it\'s nice up here. He says the *echo* claps.)'])}]});
async function stageNote(s){if(num('po_de')<1){await s.read(['A folded note, held down with a plectrum.','*"To whoever is up next. There was a big fella used to listen from right at the back. Got a skull on him. Not his fault."*','*"He has got ONE SONG. Every time he starts it, everybody leaves. He has never heard the end."*','*"I know a bit about having one song. Find him some folks who won\'t run. Then SIT DOWN. - 17"*']);set('po_de',1);follow(s,'deathhawk');return;}
  if(fans()<3)return s.read(['*"Folks who won\'t run."* Hm.','There\'s that cricket who walks out of everything. A very small fan. And *somebody under a bed*.']);
  s.bars(true);await s.fadeOut(20);s.music(null);s.place('player',14,18,'up');s.spawn({id:'f1',sprite:'mini:cricket',x:12,y:16,dir:'up'});s.spawn({id:'f2',sprite:'mini:ladylarva',x:14,y:16,dir:'up'});s.spawn({id:'f3',sprite:'big:centipede',x:16,y:16,dir:'up'});await s.fadeIn(30);await s.wait(40);
  await s.say('critic','I\'ve got an aisle seat. I\'m *just saying*.',{who:'f1'});await s.wait(40);s.spawn({id:'dh',sprite:'big:deathhawk',x:14,y:13,dir:'down'});s.sfx('gust');await s.wait(40);await s.emote('dh','sweat',40);await s.say('po_death','...*Eeee?*',{who:'dh'});await s.wait(60);
  await s.emote('f1','!',30);await s.walk('f1','l1');await s.read('The critic stands up. Then he looks at the monster. The monster is sitting *very* politely.');await s.walk('f1','r1');s.face('f1','up');await s.wait(30);await s.say('monster','*Go on, love.*',{who:'f3'});await s.wait(50);
  s.sfx('squeak');await s.read('He starts. It sounds like a gate. It sounds like a gate that has had some *bad news*.');s.music('lullaby17'in(typeof SONGS!=='undefined'?SONGS:{})?'lullaby17':'hum');s.pan(14,13,60);await s.wait(150);await s.read(['About halfway through, it turns into something else.','Nobody has ever heard this part. Including *him*.']);for(let i=0;i<4;i++){s.burst('dh','note',5);await s.wait(44);}s.music(null);await s.camBack();await s.wait(110);
  await s.say('fan','...AGAIN!',{who:'f2'});await s.wait(20);await s.say('critic',['Two stars.'],{who:'f1'});await s.wait(60);await s.say('critic','Out of *two*.',{who:'f1'});s.sfx('applause');await s.jump('dh');await s.emote('dh','heart',50);s.bars(false);s.mapMusic();
  await meet(s,'deathhawk',{bg:'sky',intro:'He\'d like to do an *encore*. The loud kind.',wait:'He waits in the wings. He\'s *got* wings.',up:'He takes a bow, falls off the stage, and lands in your bag.',join:'The *DEATH\'S-HEAD HAWKMOTH* joined you! He\'s warming up. Everyone in your bag is staying *put*.',vote:'In the box marked YES he has written *"EEEEE"*. *LATE VOTE* received!'});for(const f of['f1','f2','f3','dh'])s.despawn(f);}
const invite=async(s,f,L,end)=>{for(const[w,t]of L)await s.say(w,t);set('po_f_'+f);s.sfx('get');await s.read(end);if(fans()===3)await s.read('That\'s *three*. Back to the stage. Bring something to sit on.');};
const needFan=f=>num('po_de')>=1&&!has('po_f_'+f)&&!got('deathhawk');
own('high',['critic'],async(s,e,old)=>{if(!needFan('critic'))return old();await s.say('critic',['I walk out of *everything*. I walked out of my own *birthday*.']);await s.say(null,'You tell him nobody has ever heard the second half.');await s.wait(40);await invite(s,'critic',[['critic',['Nobody? Not *one* review?','...I\'ll get my hat.']]],'*THE CRITIC* will be there. He\'d like it known he\'s *expecting nothing*.');});
own('high',['larva'],async(s,e,old)=>{if(!needFan('larva'))return old();await invite(s,'larva',[['fan',['Is it a *GIG?* Is it LOUD?','Is he SCARY? Has he got a T-SHIRT with himself on it?']],[null,'He *is* a T-shirt with himself on it.'],['fan','I\'M COMING. I\'M COMING *NOW*. I\'M ALREADY THERE.']],'*SMALL FAN* will be there. She has made a sign. It says *EEEE*.');});
own('highunder',['monster'],async(s,e,old)=>{if(!needFan('monster'))return old();await invite(s,'monster',[['monster',['Everyone runs away when he comes in?','...And he *minds?*']],[null,'The dark under the bed goes quiet for a moment.'],['monster',['I\'ll come. I\'ll sit at the *front*. I\'ve got a hundred legs and I won\'t use *one*.']]],'*THE MONSTER UNDER THE BED* will be there. It\'s looking for its good slippers. All of them.');});
own('high',['tiny'],async(s,e,old)=>{if(num('po_de')<1&&!got('deathhawk')){await s.say('tiny',['There\'s a note on the *stage*. Under a plectrum. It\'s for you.','I didn\'t read it.','...It\'s *really sad* in the middle.']);if(!G.flags.po_track)follow(s,'deathhawk');return;}return old();});

// ── 5. HONEY: missing since 1858 ──
const POSTERS=[[24,29],[9,15],[50,13]],posters=()=>[1,2,3].filter(i=>has('po_p'+i)).length,MOUND=[15,49];
LATEJOB('giantbee','The one on the posters',()=>num('po_gb')<1?{t:'Ask THE QUEEN who is missing',m:'sanctum',at:'queen',d:'The Court of Honey. The Queen knows everybody. There are fifty thousand of them and she is their mum.'}:posters()<3?{t:`Read the MISSING posters (${posters()} of 3)`,m:'hivemeadow',at:()=>POSTERS[[1,2,3].find(i=>!has('po_p'+i))-1],d:'Up and down Hive Meadow, and older than the fences. Somebody has been writing on them.'}:{t:'Knock at the mound',m:'hivemeadow',at:'po_mound',d:'Bottom left corner of the meadow. An old termite mound, and a very big front door.'});
own('sanctum',['queen'],async(s,e,old)=>{if(got('giantbee')){if(!has('po_qb')){set('po_qb');await s.say('queen',['She was at *home?*','A hundred and sixty-eight years of *posters*, and she was at home.']);await s.wait(30);await s.say('queen',['...I have a daughter who won\'t leave, either. You\'d *like* her. She could do with some *air*.']);await s.bug('queenbee',LV(-4,30),{text:'A *YOUNG QUEEN* joined you! She has brought eleven suitcases.'});return;}return old();}
  if(num('po_gb')>=1){await s.say('queen','The posters are out in the *meadow*, dear. We never took them down. It would have felt like giving up.');return;}
  await s.say('queen',['Everyone voted. We danced about it until *Tuesday*.','...There was one. Before my mother\'s mother\'s mother. A *giant*. She went out for resin in *1858*.','Nobody has seen her since. We put up posters.']);set('po_gb',1);follow(s,'giantbee');});
add('hivemeadow',{objects:[...POSTERS.map(([x,y],i)=>['po_poster',x,y,{age:i,if:PO,label:'Read',talk:s=>posterTalk(s,i+1)}]),['po_mound',...MOUND,{id:'po_mound',if:PO,label:'Knock',talk:moundTalk}]]});
async function posterTalk(s,i){const first=!has('po_p'+i);if(num('po_gb')>=1)set('po_p'+i);
  await s.read([['*MISSING.* "Large bee. Very large. *How do you lose her.*"','Below, in newer ink: *"Seen! 1981. She was fine."*'],['*MISSING SINCE 1858.* "Black. Big as a thumb. Jaws like a *stag*."','Below, very small: *"Seen again. 2019. STILL FINE. Leave her be."*'],['The oldest one. Somebody has gone over it in *blue pen*, quite hard.','"~MISSING~" is crossed out. It now says: *"NOT MISSING. AT HOME. SAME HOME. BOTTOM LEFT."*'.replace(/~/g,'')]][i-1]);
  if(first&&num('po_gb')>=1&&posters()===3){await s.wait(20);await s.read('Bottom left of the poster? ...Bottom left of the *meadow*.');follow(s,'giantbee');}}
async function moundTalk(s){if(got('giantbee'))return s.read('A note on the door: *"OUT. FOR ONCE."*');if(num('po_gb')<1)return s.read('An old termite mound with a very big, very tidy hole in it. There\'s a *doormat*. It says *OH, IT\'S YOU*.');
  s.sfx('knock');await s.wait(50);if(posters()<3){await s.read('No answer. You hear somebody inside not answering.');return;}
  s.music(null);await s.say('po_wallace',['It\'s *open*.','It\'s been open since *1858*.']);const p=World.player;s.spawn({id:'gb',sprite:'big:giantbee',x:MOUND[0]+1,y:MOUND[1]+2,dir:'left'});const q=spot(MOUND[0]+1,MOUND[1]+2,1);s.place('gb',q[0],q[1],'left');s.sfx('buzz');s.shake(2,14);await s.wait(20);s.face('gb','player');s.face('player','gb');s.mapMusic();
  await s.read('She\'s as long as your thumb. She has to come out *sideways*.');await s.say('po_wallace',['Extinct, they said. It was in the *paper*. I was having my breakfast.','Did anybody knock? In a hundred and sixty-eight years? *Nobody knocked.*'],{who:'gb'});
  await s.say(null,'You ask her about the hearing.');await s.say('po_wallace',['Oh, I got the *card*.'],{who:'gb'});s.sfx('paper');await s.read('She holds it up. *SORRY WE MISSED YOU.*');await s.wait(30);await s.say('po_wallace',['I was *IN*.','I was *stood behind the door*.'],{who:'gb'});
  await meet(s,'giantbee',{bg:'meadow',intro:'Thirty-nine millimetres of nobody asking!',wait:'She goes back in. She leaves the door open. *Very* pointedly.',up:'She dusts herself off. "Well. That\'s more *visitors* than I\'ve had all century."',join:'*WALLACE\'S GIANT BEE* joined you! She\'d like it noted that she was *never lost*.',vote:'"*YES*. And you can tell them I\'d have said so at the time." *LATE VOTE* received!'});s.despawn('gb');}

// ── 6. DUST: do not say hello ──
const H1=[22,24],H2=[36,41];
LATEJOB('tarhawk',"The one you don't say hello to",()=>{const n=num('po_ta');return n<1?{t:'Ask JOAD who is missing',m:'joadsrest',at:'joad',d:'The Court of Dust. Joad will tell you everything he knows. It will not take long.'}:n===2?{t:'Tell JOAD about it. Loudly',m:'joadsrest',at:'joad',d:'It stung you. It was a lot. Joad did have some advice, if you had only waited for it.'}:{t:n===1?'Look for something blue and orange':'Go back. Do exactly what Joad said',m:'wreckage',at:n===1?H1:H2,d:n===1?'"Blue," says Joad. "Orange." He seemed to be about to say something else.':'"Lie down." That was all of it. That was the whole thing.'};});
own('joadsrest',['joad'],async(s,e,old)=>{if(got('tarhawk')){if(!has('po_jd1')){set('po_jd1');await s.say('joad','Well?');await s.say(null,'You tell him about it. It takes ten minutes. You do the voices.');await s.wait(40);await s.say('joad','Mm.');return;}return old();}const n=num('po_ta');
  if(n<1){await s.say(null,'You ask Joad which bug didn\'t vote.');await s.wait(60);await s.say('joad','Blue.');await s.wait(80);await s.say('joad','Orange.');await s.wait(50);await s.read('He breathes in. He is definitely going to say something else.');const c=await s.choose(null,'You could wait for it.',['Wait','That\'s plenty, thanks'],{cancel:1});if(c===0){await s.wait(120);await s.read('A tumbleweed goes past. A second one overtakes it.');await s.wait(60);await s.say('joad','...Where was I.');}
    await s.read('You last saw things that were blue and orange out by the *wreck*.');set('po_ta',1);follow(s,'tarhawk');return;}
  if(n===2){await s.say(null,'"AAAAAA," you explain.');await s.wait(40);await s.say('joad','Said hello, did you.');await s.wait(70);await s.say('joad','*Lie down.*');await s.wait(40);await s.say(null,'That\'s it? That\'s the advice?');await s.say('joad',['Lie down. Scream.','It\'s only four minutes.']);set('po_ta',3);follow(s,'tarhawk');return;}
  if(n===3)return s.say('joad',['Lie down.','...I did *say*.']);await s.say('joad','Blue. Orange.');});
add('wreckage',{npcs:[{id:'po_wasp',name:'SOMETHING BLUE AND ORANGE',sprite:'big:tarhawk',x:()=>num('po_ta')>=2?H2[0]:H1[0],y:()=>num('po_ta')>=2?H2[1]:H1[1],dir:'left',label:'Hello?',if:()=>PO()&&num('po_ta')>=1&&!got('tarhawk'),talk:waspTalk}]});
const lieDown=(s,on)=>{const p=World.player;p.rot=on?1:0;};
async function waspTalk(s,e){const n=num('po_ta');s.face('po_wasp','player');if(n===1){const c=await s.choose(null,'It is blue. It is orange. It is dragging a *whole spider*.',['Say hello','Back away'],{cancel:1});if(c===1)return s.read('You back away. It respects that.');
    await s.say(null,'"Hello," you say.');await s.wait(50);s.sfx('sting');s.flash('#ffffff',30);s.shake(8,40);s.music(null);await s.wait(20);await s.read(['*AAAAAAAAAAAA*','*AAAAAAAAAAAAAAAAAAAAAAA*','(You take a breath.)','*AAAAAAAAAA*']);await s.fadeOut(20);set('po_ta',2);World.refresh();s.mapMusic();await s.wait(30);await s.fadeIn(20);await s.read(['It has moved. It would like to be *over there*, please.','You should probably *talk to Joad*.']);follow(s,'tarhawk');return;}
  if(n===2)return s.read('No. No no no. Not until you have talked to *Joad*.');
  const c=await s.choose(null,'It looks at you. Your arm remembers it.',['Lie down','Say hello again','Back away'],{cancel:2});if(c===2)return;if(c===1){s.sfx('sting');s.flash('#ffffff',30);s.shake(8,30);return s.read(['*AAAAAAAAAAAA*','You\'re not sure what you were hoping for.']);}
  s.bars(true);await s.read('You lie down.');s.music(null);await s.wait(70);await s.read('It walks up your leg. It walks along your arm. It stops at your nose.');await s.wait(60);const d=await s.choose(null,'It is waiting for something.',['Scream','Say nothing']);if(d===0){s.sfx('siren',{v:.4});await s.read('"*Aaaa*," you say. Politely. In advance.');}else await s.read('You say nothing. It is the best conversation it has *ever had*.');
  await s.wait(40);await s.say('po_hawk',['...*Thank you*.','Everybody wants to say *hello*.'],{who:'po_wasp'});await s.say(null,'You ask, from the ground, if it would like to vote.');await s.say('po_hawk',['Is there *talking?*'],{who:'po_wasp'});await s.say(null,'There is no talking.');await s.say('po_hawk','Fine. Get up. *Quietly*.',{who:'po_wasp'});s.bars(false);s.mapMusic();
  await meet(s,'tarhawk',{bg:'desert',intro:'Nobody says hello.',wait:'It turns its back on you. It\'s the friendliest it has been all day.',up:'It considers you. It climbs into your bag, and zips it up *from the inside*.',join:'The *TARANTULA HAWK* joined you! Please do not tell it so.',vote:'It takes the pen, fills in the card, and faces the wall. *LATE VOTE* received! It\'s been folded *very* small.'});}

// ── 7. WALLS AND DRAINS: LOS DOS ──
const BOOTH=[50,45];
LATEJOB('hisser','The one who vanished',()=>{const n=num('po_hi');return n<1?{t:'Ask EL REY who is missing',...elreyAt(),d:'The Court of Walls and Drains. El Rey still puts out two chairs. He says it is for his feet.'}:n===1?{t:'Follow the hissing, on the plaza',m:'mushicity',at:BOOTH,d:'He went to make a quick phone call. That was nine years ago. He hisses when he is nervous.'}:n===2?{t:'Ask SWATCO reception about line two',m:'swatlobby',at:'recep9',d:'EL SILBIDO has been on hold for nine years. He is next. He has been next since the spring.'}:{t:'Back to the phone box',m:'mushicity',at:BOOTH,d:'Somebody has finally picked up.'};});
function elreyAt(){for(const m of['domearena','domelocker'])for(const n of MAPS[m]?MAPS[m].npcs:[])if(n.id==='elrey'&&cond(n.if))return{m,at:'elrey'};return{m:'domelocker',at:'elrey'};}
const reyTalk=async(s,e,old)=>{if(got('hisser')){if(!has('po_rey1')){set('po_rey1');await s.say('elrey',['*EL SILBIDO!* My partner! My *brother!*','NINE YEARS I have been a tag team of *ONE!* I had to tag my own *HAND!*']);await s.say('po_silbo','I got you *milk*.');await s.wait(50);await s.say('elrey','(El Rey has something in his *mask*.)');return;}return old();}const n=num('po_hi');
  if(n<1){await s.say('elrey',['EL REY fears *nothing!* EL REY has *no* secrets!','...Why do you look at the second chair.']);await s.wait(40);await s.say('elrey',['We were *LOS DOS*. El Rey and *EL SILBIDO*. The Whistle! The Hiss! Nobody could *pin* him! He was so *flat!*','One night he says, "I will be quick, I only have to make a *phone call*." On the plaza.','He hisses, when he is nervous. If you hear it... tell him El Rey is not *angry*. El Rey is not. (He is.)']);set('po_hi',1);follow(s,'hisser');return;}
  await s.say('elrey','The plaza. *Hssss.* Like so. You will know it. EL REY knows it in his *sleep*.');};
own('domearena',['elrey'],reyTalk);own('domelocker',['elrey'],reyTalk);
add('mushicity',{objects:[['phone_booth',...BOOTH,{id:'po_booth',if:PO,label:'Listen',talk:boothTalk}]]});
async function boothTalk(s){const n=num('po_hi');if(got('hisser'))return s.read('A phone box. Somebody has left nine years of *coins* in it, in neat little towers.');if(n<1){s.sfx('poison',{v:.4});return s.read(['Somebody\'s in there. You can hear a sort of *hsssss*.','A flat brown hand turns a sign round. *ENGAGED.*']);}
  if(n===1){s.sfx('poison',{v:.5});await s.read('*Hsssssssss.*');await s.say('po_silbo',['Shh! I am on *hold*.','I am *next*. I have been next since the *spring*.']);await s.say(null,'You ask who he\'s ringing.');await s.say('po_silbo',['SWATCO. I have a small complaint. They *swatted* me.','Listen. This is the best bit. *"Your call is important to us."* I think she really *means* it.']);await s.say(null,'You tell him El Rey isn\'t angry.');await s.wait(40);await s.say('po_silbo',['...I cannot hang up *now*. I would lose my *place*.']);set('po_hi',2);follow(s,'hisser');return;}
  if(n===2)return s.say('po_silbo','Shh. *"You are number: one."* You see? Any *minute*.');
  await s.read('The hissing has stopped.');await s.say('po_silbo',['They picked *up*.','She said, "Hello, how can I help." And I... could not remember what I was *cross* about.']);await s.wait(30);const q=spot(BOOTH[0],BOOTH[1]+1,1);s.spawn({id:'hs',sprite:'big:hisser',x:q[0],y:q[1],dir:'down'});s.sfx('door');s.music('luchador'in(typeof SONGS!=='undefined'?SONGS:{})?'luchador':'dome');await s.jump('hs');s.face('hs','player');
  await s.say('po_silbo',['Nine years! My *knees!* I have six!','Is El Rey watching? No? Then we shall *PRACTISE!* *Hsssss!*'],{who:'hs'});if(await meet(s,'hisser',{bg:'city',intro:'From the phone box! Weighing... quite a lot, for a cockroach! *EL SILBIDO!*',wait:'He warms up against a lamp post. The lamp post *taps out*.',up:'He lies flat. He\'s *very* good at flat. "One, two, THREE!" he counts, for you.',join:'The *HISSING COCKROACH* joined you! He\'d like to stop at a shop for some *milk*.',vote:'He signs it with a lipstick kiss and a dent. *LATE VOTE* received!'}))set('po_reyup');s.despawn('hs');s.mapMusic();}
own('swatlobby',['recep9'],async(s,e,old)=>{if(num('po_hi')!==2||got('hisser'))return old();await s.say('recep9',['Line two? Line two is just the *blinky* one.','It\'s been blinking since I *started*. I thought it was decorative.']);await s.wait(30);await s.read('She looks at line two. Line two blinks at her.');await s.say('recep9','...Oh *no*.');s.sfx('click');s.music(null);await s.wait(40);await s.say('recep9',['Hello? Thank you for holding. How can I...','...','He\'s *crying*. He says I\'ve got a lovely *voice*.']);s.mapMusic();set('po_hi',3);await s.give('honey',2,{text:'She gives you *2× HONEY JAR*, "for him, or you, or whoever this has *happened* to".'});follow(s,'hisser');});

// ── 8. WE: the ant who isn't ──
const LINE=[[10,23],[12,23],[14,23],[16,23]];
LATEJOB('antmimic',"The ant who isn't",()=>num('po_an')<1?{t:'Ask HER MANYNESS who is missing',m:'antcourt',at:'antqueen',d:'The Court of We. Eleven million ants, and every one of them voted. She says. She coughed.'}:{t:'Count the legs, in Formica',m:'formica',at:[13,24],d:'Four ants, stood in a line in the west field. Be polite about it. The Queen was very clear.'});
own('antcourt',['antqueen'],async(s,e,old)=>{if(got('antmimic')){if(!has('po_aq')){set('po_aq');await s.say('antqueen',['We have added her to the *sign*. Eleven million, one hundred and twenty thousand and *three*.','She cried. All *eight* eyes. We said nothing. We are very *good* at nothing.']);await s.wait(20);await s.say('antqueen',['We should like you to have one of *Us*. She has asked to see the *sky*. We told her about it. It got out of hand.']);await s.bug('antqueen',LV(-4,30),{text:'A *YOUNG ANT QUEEN* joined you! She has brought a list, and *forty clipboards*.'});return;}return old();}
  if(num('po_an')>=1){await s.say('antqueen','The west field. By the *leaves*. Smile. *Not with the teeth.*');return;}
  await s.say('antqueen',['We *all* voted. Eleven million, one hundred and twenty thousand.','...One of Us said she had to go and wash her legs. She was gone for *hours*. She has rather a lot of legs.']);await s.wait(40);await s.say('antqueen',['We have asked four of Us to stand in the *west field*. One of them is... a very *special* ant.','You will be *polite*.']);set('po_an',1);follow(s,'antmimic');});
add('formica',{npcs:[...[['c10:leafcutter:bowler','AN ANT',['Six. I count them every *morning*. It takes no time at all.','She looks at the ant on the end. She looks at the sky. She *whistles*.']],['c10:leafcutter:cap','ANOTHER ANT',['Six legs. Two antennae. That\'s the *usual*, isn\'t it. That\'s what We\'d all say.','*"SHE DOES THE BINS,"* he adds, quickly. *"She\'s REALLY good at the bins."*']],['c10:leafcutter:bonnet','A THIRD ANT',['Six! Same as *everybody*. Same as... everybody. In this *line*.','Don\'t look at her too hard. She gets *shy*.']]].map(([sprite,name,L],i)=>({id:'po_la'+i,sprite,name,x:LINE[i][0],y:LINE[i][1],dir:'down',label:'Count',if:()=>PO()&&num('po_an')>=1&&(!got('antmimic')),talk:async s=>{await s.read(`You count *${name}*'s legs.`);await s.wait(20);await s.say('po_la'+i,L[0]);await s.read(L[1]);}})),
  {id:'po_mim',name:'ANT, HONEST',sprite:'big:antmimic',x:LINE[3][0],y:LINE[3][1],dir:'down',label:'Count',if:()=>PO()&&num('po_an')>=1&&!got('antmimic'),talk:mimicTalk}]});
async function mimicTalk(s){await s.read('You count. One, two, three, four, five, six...');await s.emote('po_mim','sweat',40);await s.read('...seven. *Eight.*');s.music(null);await s.wait(50);await s.say('po_ant','*Six.*',{who:'po_mim'});await s.read('She puts two of them on her head, and wiggles them.');await s.say('po_ant',['*Antennae.*','I\'m an ant. I do ant things. I love a... *crumb*.'],{who:'po_mim'});
  const c=await s.choose(null,'She has eight eyes, as well. They are all looking at you.',['Nice antennae','You\'re a spider','Everybody knows']);if(c===0)await s.say('po_ant','*Thank you!* They\'re... I grew them. *Myself*. In the usual place.',{who:'po_mim'});if(c===1)await s.say('po_ant',['SHHH! They\'ll *hear* you! They\'ll...'],{who:'po_mim'});if(c===2)await s.say('po_ant',['Knows *what?* There\'s nothing to... who\'s *everybody?*'],{who:'po_mim'});
  await s.wait(30);s.face('po_la0','po_mim');s.face('po_la1','po_mim');s.face('po_la2','po_mim');await s.wait(40);await s.say('po_la2','We know, love.');await s.say('po_la1','We\'ve known for *years*.');await s.say('po_la0','You waved at me with *six* of them. You were standing on the other two.');await s.wait(80);await s.say('po_ant','...And I can still do the *bins?*',{who:'po_mim'});await s.say('po_la1','*Please* keep doing the bins.');await s.wait(40);s.mapMusic();await s.jump('po_mim');
  await s.say('po_ant',['Right! RIGHT! Ants *fight*, don\'t they? I\'ve been practising! In the *bins!*'],{who:'po_mim'});await meet(s,'antmimic',{bg:'forest',intro:'She salutes. With *several* arms.',wait:'She practises marching. She\'s got *extra*.',up:'She jumps up, all eight legs at once. "Was that *ant* enough?" It was very ant.',join:'The *ANT MIMIC* joined you! She\'d like to be introduced as an *ant*, please.',vote:'"*YES*. Signed, an ant." *LATE VOTE* received! There\'s a tiny drawing of a *bin*.'});}

// ── THE NINTH PLINTH: one of them votes no ──
job('box',{tab:0,name:'Post the late votes',show:()=>lateN()>=1,done:()=>has('po_all'),after:'Seven said yes. One said no. It is the best No anybody has ever framed.',step:()=>lateN()<8?{t:`Collect the late votes (${lateN()} of 8)`,m:'po_hall',at:'pl_nine',d:'There is a box for them in the Hall of Naps, downstairs in the museum.'}:{t:'Post all eight in the Hall of Naps',m:'po_hall',at:'pl_nine',d:'Downstairs in the museum. The ninth plinth has a slot in the top.'}});
async function ninth(s){if(has('po_all'))return s.read(['*THE NINTH PLINTH.* One chip. Cold. In a glass case.','*"Number 3,653. I was saving it. - J."*']);const n=lateN();if(n<8)return s.read(['A ninth plinth. It hasn\'t got a crest on it. It\'s got a *slot*.',n?`You\'ve got *${n}* late vote${n>1?'s':''}. The slot looks like it would rather have *eight*.`:'*"LATE VOTES HERE."* There\'s a cobweb over it. There\'s a very hopeful spider.']);
  s.bars(true);s.place('player',11,6,'up');s.music(null);s.spawn({id:'cx',sprite:'alien_cmd',x:9,y:6,dir:'right'});await s.wait(20);await s.say('cmd',['Your Majesty. I was *passing*.','I have been passing since *Monday*.'],{who:'cx'});await s.wait(20);await s.say('cmd','I shall read them *out*.',{who:'cx'});
  const V=[['titan','YES. IS THERE A LAMP.'],['railworm','YES. SUBJECT TO DELAYS.'],['deathhawk','EEEEE.'],['giantbee','YES. I WAS IN.'],['hisser','YES! YES! ONE, TWO, *YES!*'],['antmimic','YES. SIGNED, AN ANT.'],['triops','YES. WHAT WAS THE QUESTION.']];
  for(const[b,t]of V){s.sfx('stamp');s.burst([11,4],'spark',4,{c:'#f8d048'});await s.read(`*${BUGS[b].name}:* "${t}"`);}
  await s.wait(30);await s.read('He opens the last one. It has been folded *very* small.');s.music(null);await s.wait(60);await s.read(`*${BUGS.tarhawk.name}:* "*NO.*"`);await s.wait(90);await s.emote('cx','!',40);
  await s.say('cmd',['*No.*','Ten million votes. We have never had a... may we have a *No?*'],{who:'cx'});await s.wait(30);await s.say(null,'He turns it over. There\'s something on the back.');await s.read('*"NO. (I DIDN\'T READ IT. I JUST DON\'T LIKE FORMS.)"*');await s.wait(40);
  if(kingBug()){s.sfx('hop');s.spawn({id:'kx',sprite:'mini:king',x:11,y:5,dir:'up'});await s.read('Something small climbs out of your bag. He takes the *No*, drags it to the top of the pile, and sits next to it.');await s.emote('kx','heart',50);}
  await s.say('cmd',['I will have it *framed*.'],{who:'cx'});s.sfx('chime');await s.wait(20);await s.read('There\'s a click. The ninth plinth opens. There\'s something in it.');s.music('memory');set('po_all');World.refresh();await s.wait(40);
  await s.read(['It\'s a *chip*.','It\'s cold. It\'s got a little flag in it. *"Number 3,653. I was saving it. - J."*']);await s.wait(60);await s.read('Behind the chip there\'s a scroll, a jar, and rather a lot of money.');s.sfx('fanfare');await s.give('po_scroll');await s.give('growjelly',5);await s.money(8000);addItem('po_vote',-99);tick(s,'box','eight late votes');s.despawn('cx');s.despawn('kx');s.bars(false);s.save();}
})();
