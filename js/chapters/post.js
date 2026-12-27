'use strict';
// ─────────────────────────────────────────────────────────────
// post.js — AFTER THE STORY. Free roam, once flag('gameDone') is set.
//   The King's to-do list (the line at the top of the menu, or Notebook), eight bugs who missed the hearing,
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
  po_mama:{name:'HIS MAMÁ, ON THE PHONE',sprite:'old1',v:1.35},
  po_sea:{name:'THE SEA, FRONT DESK',sprite:'bug:isopod',v:.4},po_monster:{name:'THE MONSTER',sprite:'bug:bedbug',v:.5},po_mite:{name:'LAST QUIET MITE',sprite:'bug:quietmite',v:.35},po_duck:{name:'THE DUCK',sprite:null,v:2},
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
    deathhawk:["DEATH'S-HEAD MOTH",'FLYING',95,115,80,120,'Way Up High, singing'],
    giantbee:["WALLACE'S GIANT BEE",'FLYING',115,110,105,75,'Missing'],
    tarhawk:['TARANTULA HAWK','VENOM',90,135,80,110,'The dunes. Lie down.'],
    hisser:['HISSING COCKROACH','BEETLE',110,100,120,70,'Behind the scenes'],
    antmimic:['ANT-MIMIC SPIDER','COSMIC',85,120,85,125,'Formica. Everybody knows.'],
  },L={
    titan:'1 Bite|1 Headbutt|1 Wing Case|20 Jaw Lock|30 Mighty Lift|40 Champion Throw|50 Trample|58 Titan Press',
    triops:'1 Splash|1 Pebble Armor|1 Ripple|20 Tun Mode|30 Undertow|40 Tidal Slam|50 Deep Pressure|58 Monsoon',
    railworm:'1 Silk Shot|1 Flicker|1 Slime Trail|20 Dig|30 Hundred Feet|40 Jewel Flash|50 Zombie Spores|58 Landslide',
    deathhawk:'1 Gust|1 Scale Dust|1 Lullaby|20 Buzz Saw|30 Moonbeam|40 Loud Hour|50 Bad Mood|58 Hurricane',
    giantbee:'1 Sting|1 Gust|1 Jaw Lock|20 Buzz Saw|30 Glue Cannon|40 Dive Bomb|50 Royal Decree|58 Trample',
    tarhawk:'1 Sting|1 Pounce|1 Numbing Jab|20 Barbed Tail|30 Bad Mood|40 Deep Sting|50 Last Nerve|58 Twenty-Four Hours',
    hisser:'1 Headbutt|1 Curl Up|1 Stink Cloud|20 Knock Knock|30 Shell Slam|40 Champion Throw|50 Boiling Spray|58 Titan Press',
    antmimic:'1 Bite|1 Pounce|1 Blend In|20 Paper Cut|30 Express Delivery|40 Surprise Inside|50 Fang Rush|58 Death Ray (Mild)',
  };
  LATE.forEach((id,i)=>{const[name,type,hp,atk,def,spd,home]=D[id];BUGS[id]={id,no:113+i,name,type,base:{hp,atk,def,spd},evo:null,home,rare:2};LEARN[id]=L[id].split('|').map(e=>{const j=e.indexOf(' ');return[+e.slice(0,j),e.slice(j+1)];});});}
/** The dex only grows once the list is yours. Before that it is a hundred, and says so. */
DEX_EXTRA.push({ids:LATE,when:()=>PO()});const dexPages=dexSync;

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
  fact:'Its jaws can snap a pencil in half. The grown-ups never eat.',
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
  fact:'Its eggs can lie in dry mud for 27 years, then hatch the day after it rains.',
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
  fact:'Not a worm but a beetle that never grows up. Red light in front, green lights down each side.',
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
defBug('deathhawk',{latin:'Acherontia atropos',size:'wings to 130 mm',
  fact:'Smells like a bee, so it can walk into a hive and drink the honey. Nobody mentions the skull.',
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
  fact:'Found in 1858, then not seen for 123 years. It was at home, inside a termite nest.',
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
  fact:'The scientist who rated its sting advised lying down and screaming. It lasts about three minutes.',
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
  fact:'It hisses through holes in its sides, not its mouth. In a fight the loudest male usually wins.',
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
  fact:'Walks on six legs and waves the other two like feelers. The ants have never said anything.',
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
const LV=(d=0,lo=50)=>clamp(partyLevel()+d,lo,96);
const caughtN=()=>DEX.filter(id=>G.caught[id]).length;
const mapName=id=>{const n=MAPS[id]&&MAPS[id].name;return(typeof n==='function'?n():n)||'?';};

// ═════════════ HOW TO GET ANYWHERE ═════════════
// The arrow only knows doors. This knows about naps, nibbles, ferries and bees.
const SMALL=new Set(['undergrass','gnomehall','shoehouse','armycamp','formica','fungusfarm','antcourt','antoffice','aphidbar']),DEEP=new Set(['underroot','heart']);
const SKY=new Set(Object.keys(MAPS).filter(k=>/^high/.test(k))),SPACE=new Set(['moon','depot','sorting','deadletters']);
const VIA={k:'',t:-999,v:[null,null]};
function via(map,at){const here=World.map&&World.map.id;if(!map||!here)return[null,null];const k=here+'>'+map+JSON.stringify(typeof at==='function'?0:at);if(VIA.k===k&&World.t>=VIA.t&&World.t-VIA.t<90)return VIA.v;
  const go=(m,a)=>here===m||routeMaps(here,m)?[m,a]:null,small=SMALL.has(here),r=(()=>{
    if(map==='highunder'&&here!==map)return go('highroom','kidbed')||go('dept',[2,5])||['highroom','kidbed'];
    if(DEEP.has(map)&&!DEEP.has(here)){if(small)return go('formica',[51,13]);return go('mosswick','iris11');}
    if(small&&!SMALL.has(map))return go('undergrass',[14,35]);
    const d=go(map,at);if(d)return d;if(SMALL.has(map))return go('mosswick','iris11');if(SKY.has(map))return go('dept',[2,5]);if(SPACE.has(map))return go('ch12_bridge','nav')||['ch12_bridge','nav'];return null;})()||[map,at]; // nowhere to walk to: the line at the top says to use the map
  VIA.k=k;VIA.t=World.t;VIA.v=r;VIA.open=here===r[0]||!!routeMaps(here,r[0]);return r;}
/** Never point at a door that will not open: no road there means no arrow, and the line at the top says to use the map. */
const guideWas=World.guideTarget;
World.guideTarget=function(){const g=guideWas.call(this);return g&&g.exit&&G.quest==='post'&&PO()&&!VIA.open?null:g;};
/** The map opens with a finger already on the right town. */
{const T=Scenes.defs.travel;if(T){const en=T.enter;T.enter=function(a){en.call(this,a);const q=G.quest==='post'&&PO()&&QUESTS.post.map();if(!q||q===World.map.id||VIA.open)return;const f=nearFly(q);if(this.stops&&this.stops.includes(f)){this.sel=f;UI.setFocus('pin_'+f,'travel');}};}}
/** Which way (x,y) is from where you stand, in a word. */
const wayTo=(x,y)=>{const p=World.player,dx=x-p.x,dy=y-p.y,A=Math.abs(dx),B=Math.abs(dy);return(B*2>A?(dy<0?'north':'south'):'')+(A*2>B?(dx<0?'west':'east'):'')||'right here';};
const spotOf=at=>{const a=typeof at==='function'?at():at;if(!a)return null;if(typeof a!=='string')return{x:a[0],y:a[1]};return World.ent(a)||World.objs.find(o=>o.o.id===a)||null;};
/** One line for the list: how to get to a map from here. Without the tutorials there is no arrow, so it says which way to walk. */
function howTo(map,at){const here=World.map&&World.map.id;if(!map)return'';const n=mapName(map);if(here===map){const q=Opts.help?null:spotOf(at);return!q?'You are here.':Math.abs(q.x-World.player.x)+Math.abs(q.y-World.player.y)<4?'It is right next to you.':'You are here. Look to the '+wayTo(q.x,q.y)+'.';}
  const r=routeMaps(here,map);if(r&&r.length){const e=r[0];return Opts.help?n+': follow the arrow.':n+': go '+wayTo(e.x+((e.w||1)>>1),e.y+((e.h||1)>>1))+(r.length>1?', through '+mapName(e.to):'')+'.';}
  if(DEEP.has(map))return n+': Iris, at the ant hole in Mosswick. Then the Deep Stair.';if(SMALL.has(map))return n+': see Iris, at the ant hole in Mosswick.';if(SKY.has(map))return n+': nap on the cloud, in the hospital in Mosswick.';if(SPACE.has(map))return n+': ask NAV, on the ship in Mosswick\'s pond.';
  const f=nearFly(map);return f===map?n+': fly there. Menu, then MAP.':n+': fly to '+mapName(f)+', then walk.';}
function nearFly(map){let b='mosswick',n=99;for(const id in MAPS){if(!MAPS[id].fastTravel)continue;const r=routeMaps(id,map);if(r&&r.length<n){n=r.length;b=id;}}return b;}

// ═════════════ THE KING'S TO-DO LIST ═════════════
const JOBS=[],JOB={};
/** job(id,{tab,name,done(),step():{t,m,at,d}}) : t = the line at the top of the screen, m/at = where, d = what we know so far */
function job(id,d){d.id=id;JOBS.push(d);JOB[id]=d;}
const TABS=['LATE VOTES','FAVORS','ANY TIME'];
const track=()=>{const j=JOB[G.flags.po_track];return j&&!j.done()?j:null;};
const cur=()=>{if(!PO())return{t:'See what has arrived on the green',m:'mosswick',at:[SACK[0],SACK[1]+2],d:''};const j=track(),c=j?j.step():null;if(c&&typeof c.at==='function')c.at=c.at();return c;};
defQuest('post',{text:()=>{const c=cur();return c?c.t:'Do as you please, Your Majesty';},map:()=>{const c=cur();return c&&c.m?via(c.m,c.at)[0]:null;},at:()=>{const c=cur();return c&&c.m?via(c.m,c.at)[1]:null;}});
/** Point the arrow at something, and say so. */
function follow(s,id){if(JOB[id]&&!JOB[id].done()){set('po_track',id);VIA.k='';if(s&&Opts.help)s.toast(JOB[id].step().t,{life:170,color:'#3a4a80'});}}
/** Something is finished. Tick it, and put the arrow on the next loose end of the same sort. */
function tick(s,id,n){const j=JOB[id];s.sfx('quest');s.toast('Checked off: '+(n||j.name),{life:190,color:'#2f7a4a'});if(G.flags.po_track===id){const o=JOBS.find(q=>q.tab===j.tab&&j.tab<2&&q.id!==id&&!q.done()&&(!q.show||q.show()));if(o)set('po_track',o.id);else set('po_track',null);VIA.k='';}}
Scenes.register('po_list',{
  enter(a){this.tab=a&&a.tab!==undefined?a.tab:(track()||{tab:0}).tab;this.pick();},
  rows(){return JOBS.filter(j=>j.tab===this.tab&&(!j.show||j.show()));},
  pick(){const r=this.rows(),i=Math.max(0,r.findIndex(j=>j.id===G.flags.po_track));for(let t=0;t<3;t++)delete UI._lists['po'+t];UI._lists['po'+this.tab]={s:0,v:0,ts:0,i};UI.setFocus('po'+this.tab+':'+i,'po_list');},
  turn(d){this.tab=(this.tab+d+3)%3;Sfx('paper');this.pick();},
  update(){if(Input.pressed('b')){Sfx('close');Scenes.pop();return;}if(Input.pressed('left'))this.turn(-1);if(Input.pressed('right'))this.turn(1);},
  draw(){const t=this.t,R=this.rows(),done=JOBS.filter(j=>j.tab<2&&j.done()).length,all=JOBS.filter(j=>j.tab<2).length;UI.backdrop('#5a4630','#523f2b');UI.header("THE KING'S LIST",done+' of '+all);
    TABS.forEach((n,i)=>{const on=i===this.tab,x=12+i*154;cutRect(x,on?44:49,148,42,'#2b2018',4);cutRect(x+2,on?46:51,144,42,on?'#f8ecc8':'#c8b088',3);T(n,x+74,on?70:73,20,on?'#a83828':'#5a4630','center',on?'bold':'body');if(UI.hit('pt'+i,x,42,148,42,{nofocus:true,sfx:'paper'})&&!on)this.turn(i-this.tab);});
    cutRect(8,82,464,202,'#2b2018',4);cutRect(10,84,460,198,'#f8ecc8',3);const L=UI._lists['po'+this.tab],n=L?clamp(L.i,0,R.length-1):0;
    const h=UI.list('po'+this.tab,20,90,434,186,R.length,(i,x,y,w,q,f)=>{const j=R[i],d=j.done(),me=G.flags.po_track===j.id;cutRect(x,y,w,q,f?'#f8c838':'#e4d2a4',4);cutRect(x+2,y+2,w-4,q-4,f?'#fff4cc':me?'#e8f0d8':'#f4e6bc',3);
      cutRect(x+9,y+8,18,18,'#6a4a30',3);cutRect(x+11,y+10,14,14,d?'#78b858':'#fffaea',2);if(d){X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.moveTo(x+13,y+17);X.lineTo(x+17,y+21);X.lineTo(x+23,y+12);X.stroke();}
      if(j.bug)X.drawImage(BugArt.mini(j.bug,'left',f?(t>>4)&1:0,{gold:j.gold}),x+w-40,y+3,28,28);T(j.name,x+36,y+24,MenuKit.fit(j.name,w-(j.bug?90:56),22),d?'#8a7a5c':INK,'left',f?'bold':'body');if(d){X.fillStyle='#8a7a5c';X.fillRect(x+36,y+17,Math.min(w-90,textW(j.name,22)),1);}
      if(me&&!d){X.fillStyle='#d8483c';X.beginPath();X.moveTo(x+w-52,y+10);X.lineTo(x+w-42,y+17);X.lineTo(x+w-52,y+24);X.fill();}if(f)UI.cursor(x-2,y+q/2);},{rowH:34,gap:4});
    const j=R[n];UI.panel(8,290,464,112,'box');if(j){const d=j.done(),st=d?null:j.step();T(d?(j.name):st.t,24,316,MenuKit.fit(d?j.name:st.t,430,22,'bold'),'#c8372c','left','bold');const txt=d?(j.after||'Done.'):st.d,l=wrap(txt,430,20).slice(0,2);l.forEach((q,i)=>T(q,24,338+i*20,20,INK));if(!d){const w=howTo(st.m,st.at);T(w,24,338+l.length*20+3,MenuKit.fit(w,430,20),'#5a6078');}}
    if(h>=0&&R[h]){const j=R[h];if(j.done())Sfx('deny');else if(G.flags.po_track===j.id){set('po_track',null);UI.toast(Opts.help?'No arrow. Wander around.':'Okay. Nothing in particular.');}else{follow(null,j.id);UI.toast(Opts.help?'The arrow will take you there.':'Okay. That one\'s next.');}VIA.k='';}
    UI.footer([['a',j&&G.flags.po_track===j.id?(Opts.help?'Stop the arrow':'Not now'):(Opts.help?'Point the arrow':'Do this next')],['b','Back']]);T('< >',GW-40,GH-8,20,'#c8d0e8');},
});

// ═════════════ DAYS ═════════════
// A new day comes when you sleep in your own exhibit, or after a good long walk.
const DAY=()=>num('po_day'),DAYSTEPS=1400;
function newDay(){set('po_day',DAY()+1);set('po_st',G.stats.steps);set('po_gd',null);set('po_jd',null);set('po_nb',null);}
const nextTick={map:'',n:0,idle:0,wait:0};
const worldUpdate=World.update;
World.update=function(...a){const r=worldUpdate.apply(this,a);after(this);return r;};
/** Lying down: World.player.flat = true. It is cleared as soon as nothing is going on. */
const drawEntWas=World.drawEnt;
World.drawEnt=function(e){if(!e.flat)return drawEntWas.call(this,e);X.save();X.translate(e.px+12,e.py+10);X.rotate(-Math.PI/2);X.translate(-e.px-8,-e.py-8);drawEntWas.call(this,e);X.restore();};
/** Runs every frame, and does nothing at all until the credits have rolled. */
function after(W){if(!G||!W.map)return;if(!G.flags.gameDone){if(DEX.length>100&&DEX.some(id=>LATE.includes(id)))dexPages();return;}
  if(!Script.running)EVE.to=0;if(EVE.k!==EVE.to)EVE.k=clamp(EVE.k+Math.sign(EVE.to-EVE.k)*.011,0,1);
  const free=!Script.running&&!Dialog.active&&Scenes.is('world')&&W.player&&!W.player.moving&&Fx.cover<=0;nextTick.idle=free?nextTick.idle+1:0;
  if((++nextTick.n&31)===0)dexPages();
  if(!PO()){if(!G.quest)G.quest='post';if(W.map.id==='mosswick'&&free&&(nextTick.idle>50||++nextTick.wait>500))Script.run(begin);return;}
  if(!G.quest)G.quest='post';if(W.player&&W.player.flat&&!Script.running)W.player.flat=false;
  if(!free)return;
  if(G.flags.noTravel&&!G.flags.saf_on&&!G.flags.c11_visit&&!SMALL.has(W.map.id)&&!DEEP.has(W.map.id))set('noTravel',0); // the tower and the wishing well both forget to give the bees back
  if(G.stats.steps-num('po_st')>DAYSTEPS){newDay();W.refresh();UI.toast('A new day! Fresh news on the notice board.',{life:190,color:'#8a5a28'});}
  if(nextTick.map!==W.map.id){nextTick.map=W.map.id;nextTick.idle=0;}
  if(nextTick.idle===30&&G.companion==='jesse')jesseSays(W.map.id);
  if(nextTick.idle>40&&W.map.id==='mosswick'&&!has('po_party')&&has('po_d100'))Script.run(party);}

// ═════════════ ARRIVAL: the post ═════════════
/** Nearest standing room to (x,y), at least a from the player */
function spot(x,y,a=0){const p=World.player;for(let r=0;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const X=x+i,Y=y+j;if(World.free(X,Y,null,'down')&&!World.exitAt(X,Y)&&Math.abs(X-p.x)+Math.abs(Y-p.y)>=a&&!(X===p.x&&Y===p.y))return[X,Y];}return[x,y];}
const beside=()=>{const p=World.player;for(const[i,j]of[[-1,0],[1,0],[-2,0],[2,0],[-1,1],[1,1],[0,1]]){const X=p.x+i,Y=p.y+j;if(World.free(X,Y,null,'down')&&!World.exitAt(X,Y))return[X,Y];}return spot(p.x,p.y,1);};
const SACK=[19,20];
async function begin(s){
  const p=World.player;s.bars(true);s.music(null);
  const a=spot(p.x+5,p.y+2,3);s.spawn({id:'cmdx',sprite:'alien_cmd',x:a[0],y:a[1],dir:'left'});s.sfx('thud');s.shake(2,10);await s.emote('player','?',30);
  await s.walk('cmdx',beside(),{speed:11});s.face('cmdx','player');s.face('player','cmdx');s.mapMusic();
  await s.say('cmd','Your Majesty. You have *mail*.');
  await s.pan(22,21,30);s.sfx('paper');await s.read('It is a sack. It is about the size of a cow.');
  if(kingBug()){s.sfx('hop');s.spawn({id:'kx0',sprite:'mini:king',x:SACK[0]+1,y:SACK[1]+2,dir:'up',solid:false});await s.jump('kx0');s.sfx('stamp');s.burst('kx0','dust',8,{c:'#f8ecc8'});await s.read('King got out of your bag. He found the top letter, and he *stamped* it.');}
  await s.camBack();s.despawn('kx0');
  const b=spot(p.x-4,p.y+1,3);s.spawn({id:'jx',sprite:'jesse',x:b[0],y:b[1],dir:'right'});await s.walk('jx',beside(),{speed:9});s.face('jx','player');s.face('player','jx');
  await s.say('jesse','It\'s all for the *KING*. "Are you the king of *roly-polies?* Yours, a roly-poly."',{who:'jx'});
  s.face('player','cmdx');await s.say('cmd',['There is also the *vote*. It was unanimous among everybody who *showed up*.','*Eight* of them did not. It makes the form look *messy*.']);
  s.sfx('paper');await s.read('He holds up a little card. *SORRY WE MISSED YOU.*');
  set('po_on');dexPages();set('po_day',1);if(kingBug())G.caught.pillbug=true;set('po_st',G.stats.steps);await s.give('po_list',1,{desc:false,text:"You got the *KING'S LIST*! It lives at the top of your *menu*."});
  s.sfx('explode',{v:.6});await s.wait(16);const q=spot(p.x+6,p.y-3,3);s.spawn({id:'px',sprite:'pip',x:q[0],y:q[1],dir:'left'});s.burst(q,'dust',22,{c:'#6a6470',v:1.6});s.shake(3,10);await s.wait(10);await s.jump('px');await s.say('pip',"I'M FINE! IT WAS A *SMALL* ROCKET!",{who:'px'});
  s.face('player','jx');await s.say('jesse','Start with *Margo*. She\'s at her camp in the *woods*. Take the road *north*.',{who:'jx'});
  await s.fadeOut(16);for(const e of['cmdx','jx','px'])s.despawn(e);G.quest='post';set('po_track','titan');VIA.k='';s.bars(false);World.refresh();await s.fadeIn(16);
  await s.title(['AFTER THE STORY'],{hold:100});follow(s,'titan');s.save();
}
// ── The royal post: it never runs out ──
const LETTERS=[['"Dear King. There is something in my *jam*. P.S. It has a little *towel*."'],['"Dear King. My husband says you are a *crustacean*. I say you are a *king*. We are not *speaking*."'],['"Dear King. I am a stick. I am *actually* a stick. People keep *asking*."'],['"Dear Sir. Your subscription to *DAMP MONTHLY* is about to run out."'],['It\'s a drawing of King, holding hands with a *house*. They drew all *fourteen* of his feet.'],['"Dear King. Thank you for saving the world. Could you do it *quieter* next time? Yours, a *dormouse*."'],['"Dear King. *YOU HAVE WON A CRUISE!*" It\'s from a wasp. It\'s *always* a wasp.'],['"Dear King. I am the leaf that stopped the *train*. I am so *sorry*."'],['"Dear King. What do you *eat?* Asking for a *compost pile*."'],['"Dear King. Send this to ten bugs or have ten years of *bad luck*." You\'ve already *had* ten years.'],['"Dear King. We were here *first*. Yours, some *sharks*." It\'s soaking wet.'],['"Dear King. Is it true you have *seven pairs* of legs and no *pants?* My daughter knits."'],['"Dear King. I have been a caterpillar *forever*. When does the *good part* start?"'],['"Dear King. I am a flea. I have written this *very big*." You hold it up to the light. It says *HI*.']];
const STAMPS=[['Somewhere, somebody is going to be *very* pleased.','*YES.* Twice. The second one is for luck.','He does it so hard that the letter underneath is a yes, too.'],['*NO.* He pats it, afterwards.','*NO.* He draws a little *flower* next to it.','*NO.* It takes him *seven* feet.'],['*DAMP.* It isn\'t an answer. He\'s very proud of it.','*DAMP.* From King, that\'s about the nicest thing you can get.','*DAMP.* They\'ll *frame* that.']];
async function sackTalk(s){if(!PO())return begin(s);const n=num('po_ltr');set('po_ltr',n+1);s.sfx('paper');await s.read(n?LETTERS[n%LETTERS.length]:[...LETTERS[0]]);if(!kingBug())return s.read('Somebody ought to *answer* these.');const c=await s.choose(null,'King has the *stamp*.',['YES','NO','DAMP']);s.sfx('stamp');await s.read(STAMPS[c][n%3]);
  if(num('po_ltr')>=LETTERS.length&&!has('po_ibean')){s.shake(2,12);s.sfx('step');await s.read(['The sack *jumps*. At the bottom there\'s a bean, addressed to *YOUR MOUTH*. "*RETURN TO SENDER. IT TICKLES.*"']);await s.bug('igbean',LV(-6,28),{text:'An *I.G. BEAN* joined you! It has been *mailed* six times. It *loves* it.'});set('po_ibean');s.save();return;}
  if(num('po_sd')!==DAY()){set('po_sd',DAY());await s.give(...[['sugarwater',2],['silknet',2],['picnic',1],['shinyrock',1],['honeynet',2]][DAY()%5]);}}
add('mosswick',{objects:[['po_sack',...SACK,{if:()=>!!(G&&G.flags.gameDone),label:'Open one',talk:sackTalk}]]});
const kingBug=()=>G.party.concat(G.box).find(b=>b&&(b.key==='king'||b.id==='king'));

// ═════════════ JESSE ═════════════
const STAKES=['Loser does the *dishes*.','Loser tells Wendell he was right.','Loser buys the buns.',"Loser eats Fern's *egg*. All of it.",'Loser feeds the duck. By *hand*.','Loser has to say the other one is good at bugs.',"No stakes. I just want to *win*."];
const WON=["Fine. You wash, I'll... no. You won. *I* wash.","I told him. He made me *write it down*.",'I got six. I had two on the way. *Four* buns.','I ate it. I can still feel it *looking* at me.','He took the bread and most of the *sleeve*.','You\'re good at bugs. ...I said it. It was in a *normal voice*.','Best of three hundred, then.'];
const LOST=["I'll get you some gloves. *Pink* ones.",'Go tell him. He\'s been practicing his *face*.','I want one with *jelly* in it, please.','She puts *salt* on it, if you ask.','Keep your fingers *flat*. That\'s all I know.',"Say it. ...Say it so the *stag beetle* can hear.",'Ha! Ten years! TEN YEARS I waited to win one!'];
const CHAT=[
  ['I cleaned out my backpack. It had a sandwich in it, from *that day*.',"It has a *personality* now. I put it back."],
  ['I still wake up early on *Sundays*, to go sit by your bed.','Then I remember you\'re *out* of it. So I go back to sleep.'],
  ['Do you ever miss it? Being asleep?','...Me neither. I just wondered if I should *ask*.'],
  ['Margo says I should get a hobby that isn\'t you. So I got a *plant*.','I call it by your name when it won\'t grow.'],
  ['Fern made you toast every single morning. For nine years. In case it was *that* one.','Who do you think *ate* it all? I don\'t even *like* toast.'],
  ["King keeps getting in my shoe. I think he's *hosting* something in there."],
  ['Dr. Marshall asked me how you make friends. I said, stand next to somebody for a while.','He went and stood next to the *copier*.'],
  ["I wrote you a letter for when you woke up. Then I wrote better ones. There's a *box*.","No, you can't *read* them. ...When we're *eighty*."],
];
const TEAMJ=['jumper','luna','stickbug','diver','desertant','mantis'];
async function jesseTalk(s,e){const w={who:e&&e.id},j='jesse',along=G.companion==='jesse',today=num('po_jd')===DAY();if(needAsk('jesse'))return jesseAsk(s,w);
  const c=await s.choose(j,along?'What?':pick(['Hey. Your Majesty.','You\'ve got grass on you. *There*. ...No, the *other* there.','I was just leaning. I\'m allowed to lean.']),[along?'Head home for now':'Come with me',today?'How\'s the score?':'Bug fight?','Just talking','Nothing'],{cancel:3,...w});

  if(c===0){if(along){await s.say(j,"All right. I'll be on the green. *Not* waiting. Leaning.",w);s.companion(null);World.refresh();return;}
    await s.say(j,num('po_jc')?'Thought you\'d never ask. Again.':['*Okay*. I\'ve had a bag packed since *Tuesday*. Ten years ago Tuesday.'],w);set('po_jc',num('po_jc')+1);if(e)e.hidden=true;s.companion('jesse');World.refresh();s.sfx('item');return;}
  if(c===1){if(today){await s.say(j,scoreLine()+' Tomorrow. I need to have a *talk* with my bugs.',w);return;}await jesseFight(s,w);return;}
  if(c===2){const n=num('po_jt');set('po_jt',n+1);await s.say(j,CHAT[n%CHAT.length],w);if(n===CHAT.length-1){await s.wait(20);await s.give('honey',3,{text:'Jesse pushes a paper bag at you and looks at a tree. *3× HONEY JAR*.'});}}
}
const scoreLine=()=>`That's *${num('po_jw')}* for you, *${num('po_jl')}* for me.`;
async function jesseFight(s,w){const j='jesse',k=(DAY()+num('po_jw')+num('po_jl'))%STAKES.length;if(!await s.yes(j,STAKES[k],'You\'re on','Not today',w))return;
  const lv=LV(-1,20),n=clamp(2+Math.floor((num('po_jw')+1)/2),3,6);
  const r=await s.battle({name:'JESSE',sprite:'jesse',team:TEAMJ.slice(6-n).map((id,i)=>[id,lv-(i%2)]),bg:'meadow',music:'rival',money:0,canLose:true,intro:pick(['Jesse has been practicing in the mirror.','Jesse cracks their knuckles. One of them doesn\'t crack.','Jesse is already grinning.'])});
  set('po_jd',DAY());if(r==='win'){set('po_jw',num('po_jw')+1);await s.say(j,WON[k],w);const p=[['growjelly',2],['silknet',4],['nectar',2],['honeynet',2],['jelly',1]][num('po_jw')%5];await s.give(...p);if(num('po_jw')===5){await s.say(j,'Five. Here. This is the *good* stuff. I was saving it for if I ever beat you.',w);await s.give('po_yesnet',1);}}
  else{set('po_jl',num('po_jl')+1);await s.jump('player',1);await s.say(j,LOST[k],w);}
  if(!has('po_j1')){set('po_j1');tick(s,'jesse','a fight with Jesse');}s.save();}
/** What Jesse says the first time you bring them somewhere. Only once each. */
const BESIDE={
  mossywoods:"I used to come up here and shout your name. Not *for* anything. Just so it got used.",murkypond:'Is that bathtub still in the moat? ...Is there somebody *in* it?',lilyport:"My stomach thinks it's on a boat. The *town* is on a boat. My stomach's right.",
  hollow:'I dropped the *flashlight* here. I looked for it for about a year. It wasn\'t really the flashlight.',sporeham:"Everybody's asleep and nobody's *worried*. I didn't know you could do that.",irislab:'Don\'t answer the phone. It\'s never *for* you. It\'s just *about* you.',pigsty:"He's correcting my *posture*. A pig.",
  high:'So this is where you were. When I was holding your *hand*. ...It\'s very pink.',highstage:'Front row. Finally. I *knew* you\'d gone somewhere good without me.',hivemeadow:'One of them just told me to have a *blessed* day.',hive:"I'm bowing at everything. I don't know who's *important*.",
  joadsrest:'Joad said "hello" to me. That\'s the longest talk he\'s had since *spring*.',wreckage:'You fell out of the sky, into *that*, and then you had *lunch*.',antlionpit:'I\'m going to stay on the edge and be *supportive*.',mushicity:'Forty people have walked into me and *I* said sorry to all of them.',
  bugdome:'There\'s a cardboard you in the lobby. It has better *hair*.',arcade:'Give me one coin. One. I won\'t get *weird* about it.',cafe:"They wrote *JESS* on my cup. My whole life. Nobody *ever* puts the *E*.",postoffice:'That man\'s badge says *COLIN*. It doesn\'t say it very confidently.',
  undergrass:'I am the size of a *crumb* and I have already *stepped* in something.',formica:'Eleven million people and they\'re *all* walking faster than me.',jessehouse:"Don't look in the... it's just books. They're about *plants*. All of them.",museum:"I came every Sunday. I paid the five coins. He'd say 'still asleep', and I'd say 'thanks'.",
  school:'My name\'s still carved under that desk. So is *yours*. I did yours. You were busy.',dept:'That chair\'s mine. You can tell. It\'s got a me-shaped *dent*.',moon:'It\'s *quiet*. ...The nice kind. Listen. No, *listen*. See? Nice.',safarilodge:"You came *third*, that year. I came fourth. I've had a long time to think about it.",
  lily_light:'All those stairs, and at the top there\'s just a man and a *lamp*. Best thing I\'ve ever seen.',swattop:'She\'s got her mouth open. Should we... no. Leave her. She *earned* it.',po_hall:"They've put my *hat* in a case. I'm still using that hat.",
};
function jesseSays(m){const k='po_b_'+m;if(!BESIDE[m]||has(k)||!World.follower)return;set(k);Script.run(async s=>{const f=World.follower;s.face('player',DIRS[dirTo(World.player.x,World.player.y,f.x,f.y)]?dirTo(World.player.x,World.player.y,f.x,f.y):'down');await s.say('jesse',BESIDE[m]);});}
// Stand still for a moment and you can talk to whoever is walking with you.
const targetWas=World.targetAt;
World.targetAt=function(x,y){const t=targetWas.call(this,x,y);if(t||!PO())return t;const f=this.follower;return f&&G.companion==='jesse'&&nextTick.idle>70&&f.x===x&&f.y===y&&f.sprite==='jesse'?{x,y,ent:Object.assign(f,{def:{id:f.id,talk:jesseTalk,name:'JESSE'}}),label:'Jesse'}:null;};

// ═════════════ THE NOTICEBOARD: today's news ═════════════
const NEWS=[
  ['*KING SEEN IN HEDGE.* "He was very polite," says hedge.','*LOST:* one duck. *FOUND:* one duck. Different duck.'],
  ['*SHIP STILL IN POND.* Council says it can stay if it turns off its *blinker*.','*FOR SALE:* 40 years of flying saucer photos. No longer needed. Ask WENDELL.'],
  ['*BAND LEARNS FIFTH SONG.* Doctor on standby.','*CORRECTION:* yesterday we said the King was an insect. We have had *letters*.'],
  ['*TOASTER WALKS OUT ON FAMILY.* "It wanted to see the Moon," says ENG.','*WANTED:* somebody to hold the other end of the World\'s 2nd Longest Nap banner.'],
  ['*WOODS TOO LOUD, SAYS AGNES.* Woods sorry. Woods now doing *requests*.','*LESSONS:* learn the tin can telephone! Bring string.'],
  ['*PIG WINS PIE CONTEST.* Pig was the *judge*.','*THANK YOU* to whoever fixed the well. It was an ant. It has left a *bill*.'],
  ['*CEO SLEEPS FOR ELEVENTH DAY IN A ROW.* The stock goes *up*.','*YOGA:* canceled. Everybody fell asleep. Class was a *triumph*.'],
  ['*DOCTOR TAKES FIRST DAY OFF.* Spends it in the hospital.','*REMINDER:* the ant hole is not a mailbox. We do read them, though. - *We*'],
  ['*CAMEL SPEAKS.* Camel denies it.','*RED LEAF FOUND IN GREEN TREE.* It is a moth. It would like some *privacy*.'],
  ['*MOON OPENS GIFT SHOP.* It sells mugs. They *all* sell mugs.','*THE GREAT BUG-OFF* is on again. There is a *KING\'S CUP* now. The duck has entered.'],
  ['*HOPSCOTCH KID REACHES 1,000.* Falls over. Starts again.','*FREE:* one egg. Smells a little like a hospital.'],
  ['*NOTHING HAPPENED YESTERDAY.* Residents say it was the best one yet.','*BUG DOME:* the belt is up for grabs. See DOLORES. Bring a *wrestling name*.'],
].flat();
async function board(s,e,old){const g=goldToday();await s.read([NEWS[(DAY()-1)%NEWS.length],goldGone()?'*GOLD!* has been crossed out. *"Got it."* It\'s your handwriting.':'*GOLD!* '+g.news]);
  if(!has('po_nb')){set('po_nb');set('po_goldtold');}if(!G.flags.po_track&&!goldGone())follow(s,'gold');}
ownThing('mosswick','noticeboard',16,18,board);

// ═════════════ ONE GOLDEN BUG, SOMEWHERE NEW EVERY DAY ═════════════
const GOLDS=[
  {id:'ladybug',m:'mosswick',x:33,y:36,news:'A *golden ladybug* is on the south path in Mosswick, counting its own spots.'},
  {id:'silkmoth',m:'mossywoods',x:9,y:9,news:'A *golden silk moth* is asleep in the giant flowers, in the northwest of Mossy Woods.'},
  {id:'dragonfly',m:'murkypond',x:32,y:9,news:'A *golden green darner* is doing laps of the reeds, at the north end of Murky Pond.'},
  {id:'raft',m:'lilyport',x:46,y:51,news:'A *golden raft spider* has won the ROYAL REGATTA in Lilyport, by the long pier. Nobody else entered.'},
  {id:'mayfly',m:'hollow',x:22,y:14,news:'A *golden mayfly* is at the top of the road in Mushroom Hollow. It has *one day*.'},
  {id:'shroomfly',m:'sporeham',x:41,y:37,news:'A *golden fungus gnat* is by the shop in Sporeham. Everybody is being very *calm* about it.'},
  {id:'hawkmoth',m:'hivemeadow',x:12,y:29,news:'A *golden hawkmoth* is at the big sunflower in the west of Hive Meadow. It is not sharing.'},
  {id:'luna',m:'high',x:33,y:52,news:'A *golden luna moth* is by the bottom gate of Way Up High. Nap on the cloud in the Dept. and see.'},
  {id:'scarab',m:'joadsrest',x:21,y:40,news:"A *golden scarab* is rolling something past the fire at Joad's Rest. Nobody has asked what."},
  {id:'jewel',m:'mushicity',x:48,y:53,news:'A *golden jewel beetle* is on the plaza in Mushi City. Six people have tried to *wear* it.'},
  {id:'bombardier',m:'wreckage',x:35,y:33,news:'A *golden bombardier* is in the dunes by the wreck. Do not stand *behind* it.'},
  {id:'atlas',m:'safaripark',x:34,y:41,news:'A *golden atlas moth* has snuck into the bug park without a ticket.'},
];
const goldToday=()=>GOLDS[(DAY()*5+1)%GOLDS.length],goldGone=()=>num('po_gd')===DAY()&&DAY()>0;
async function goldTalk(s,e){const g=goldToday(),n=BUGS[g.id].name;s.sfx('spot');s.burst([g.x,g.y],'spark',16,{c:'#f8d048'});await s.read(`It's *gold*. All of it. Even the *feet*.`);
  const r=await s.wild(g.id,LV(-3,15),{gold:true});if(r==='ran'){await s.read(`The golden ${n} waits. It looks a little *hurt*.`);return;}
  set('po_gd',DAY());set('po_gn',num('po_gn')+1);World.refresh();if(r==='win')await s.read('It gives you a look you can only call *respectful*, and goes.');
  else if(num('po_gn')===1)await s.read('It sits in the net and *glows*. Your other bugs are standing up straighter.');
  if(num('po_gn')===3&&!has('po_g3')){set('po_g3');await s.read('There\'s a card tucked under it: *"Three gold ones. I counted too. - Dr. M."*');await s.give('po_yesnet',2);}if(!has('po_g1')){set('po_g1');}s.save();}
for(const g of new Set(GOLDS.map(g=>g.m)))add(g,{npcs:[{id:'po_gold',name:'SOMETHING GOLD',bugSprite:'ladybug',gold:true,x:()=>goldToday().x,y:()=>goldToday().y,label:'Net',light:{r:46,c:'#ffd860'},if:()=>PO()&&!goldGone()&&goldToday().m===g&&(!G.flags.saf_on||G.flags.saf_on==='safari'),talk:goldTalk}]});
// one body, twelve species
{const mk=World.mk;World.mk=function(o){const r=mk.call(this,o);if(r.id==='po_gold'){r.bugSprite=goldToday().id;r.gold=true;}return r;};}

// ═════════════ BED ═════════════
const SLEPT=['A small crowd gathers. Somebody whispers "that\'s how it\'s *done*".','You are asleep before the pillow. The dummy looks *jealous*.','You dream about nothing at all. It\'s *nice* in there.','A visitor asks if you\'re real. Mr. Pettibone says "almost".','You sleep for one night. For you, that\'s barely a *blink*.','Somebody has put a spoon under the pillow. You decide not to ask.','You wake up ten years la... no. It\'s Wednesday. It\'s *fine*.'];
ownThing('museum','exhibit_bed',3,4,async(s,e,old)=>{const c=await s.choose(null,'*EXHIBIT A: THE BED.* It is, after all, *your* bed.',['Sleep until tomorrow','Read the sign','Leave it'],{cancel:2});if(c===1)return old();if(c!==0)return;
  await s.read('You scoot the dummy over.');await s.fadeOut(40);s.music(null);await s.wait(60);newDay();s.heal();s.rest('museum',8,8,'left');await s.read(SLEPT[DAY()%SLEPT.length]);World.refresh();await s.fadeIn(40);s.mapMusic();await s.read(`Good morning. It's *day ${DAY()}*.`);s.save();});

// ═════════════ THINGS ═════════════
const item=(id,d,art)=>{ITEMS[id]=Object.assign({id},d);defItemArt(id,p=>{art(p);p.at();p.outline();});};
const paper=(p,c='#fbf6e4')=>{p.poly([[5,2],[18,2],[20,5],[20,22],[4,22]],c);p.rect(5,2,13,1,'#ffffff');p.rect(18,5,2,17,'#d8cca4');p.poly([[17,2],[20,5],[17,5]],'#c8b888');};
item('po_list',{name:"THE KING'S LIST",kind:'key',desc:'What people want from the King. Top of your menu.'},p=>{paper(p);for(let i=0;i<4;i++){p.rect(6,8+i*3.5,2,2,i<2?'#58a848':'#c8b888');p.rect(10,8+i*3.5,8-(i%2)*2,1,'#7a6a58');}p.poly([[8,6],[7,2],[10,4],[12,1],[14,4],[17,2],[16,6]],'#f0b428');});
item('po_vote',{name:'LATE VOTE',kind:'key',desc:'It goes in the Hall of Naps, under your house.'},p=>{p.poly([[3,7],[20,4],[22,17],[5,20]],'#fbf0cc');p.poly([[3,7],[13,14],[20,4]],'#ecd898');p.line(3,7,13,14,'#b89858');p.line(20,4,13,14,'#b89858');p.ball(13,13,3.6,3.4,ramp('#c83c38'),{spec:true});p.rect(12,12,1,2,'#ffe0c0');p.rect(14,12,1,2,'#ffe0c0');});
item('po_yesnet',{name:'YES NET',kind:'net',rate:255,desc:'It never misses. Do not ask what it is made of.'},p=>{p.limb([[4,21],[12,13]],1.4,1.2,ramp('#a86830'));p.ring(15,9,7.6,6.8,'#f8d048',1.8);p.ell(15,9,6,5.2,'#e8fff0');for(let i=-2;i<3;i++){p.line(15+i*2.6,4,13+i*2.6,14,'#58c890');p.line(9,9+i*2.4,21,8+i*2.4,'#58c890');}p.rect(11,3,3,1,'#ffffff');});
item('po_dust',{name:'VERY OLD DUST',kind:'key',desc:'Sal says it was a pond once.'},p=>{p.poly([[6,8],[18,8],[20,21],[4,21]],'#c89858');p.rect(5,17,14,3,'#a87840');p.poly([[8,8],[16,8],[14,4],[10,4]],'#d8b070');p.rect(8,7,8,2,'#c83c38');p.rect(8,12,3,2,'#e8c888');p.rect(13,14,3,2,'#e8c888');});
item('po_scroll',{name:'ROYAL SCROLL',kind:'key',teach:'All Hail',desc:'Teaches any bug ALL HAIL, as often as you like.'},p=>{p.grect(6,5,12,14,ramp('#f0dca0'));p.ball(12,4,8,2.6,ramp('#e0b850'));p.ball(12,20,8,2.6,ramp('#e0b850'));p.poly([[8,14],[7,9],[10,11],[12,8],[14,11],[17,9],[16,14]],'#d8483c');});
item('po_parcel',{name:'THE SECOND PARCEL',kind:'key',desc:'"TO: THE SEA. ALL OF IT." It ticks.'},p=>{p.grect(3,7,18,14,ramp('#c89058'));p.rect(3,7,18,3,'#e0b078');p.rect(11,7,2,14,'#58b8e0');p.rect(3,13,18,2,'#58b8e0');p.ball(12,6,4,2.4,ramp('#58b8e0'));p.rect(5,17,4,2,'#fff4d8');});
item('po_notes',{name:"PIP'S CLIPBOARD",kind:'key',desc:'"WHAT IS A HERO? BY PIP (AND MY RESERCHER)."'},p=>{p.rect(4,4,16,18,'#a86830');p.rect(6,6,12,14,'#fbf6e4');p.rect(9,2,6,4,'#98a4b8');for(let i=0;i<4;i++)p.rect(8,9+i*2.6,8-(i%2)*3,1,i===1?'#d8483c':'#5868a8');});
item('po_gum',{name:'EMERGENCY TOFFEE',kind:'key',desc:'"FOR NORA. SO SOMEBODY ELSE CAN FINISH."'},p=>{p.poly([[2,8],[7,10],[7,15],[2,17]],'#e8a848');p.poly([[22,8],[17,10],[17,15],[22,17]],'#e8a848');p.ball(12,12.5,6,4.6,ramp('#d87838'),{spec:true});p.rect(9,11,6,1,'#ffe0a0');});
item('po_slips',{name:'THE WHOLE SET',kind:'key',desc:'Flip through it, and a little ship flies across the corner.'},p=>{for(let i=0;i<4;i++){p.poly([[3+i*2,6-i],[17+i*2,5-i],[18+i*1.4,19-i],[4+i*2,20-i]],i%2?'#e8dcb8':'#fbf6e4');}p.rect(11,6,7,2,'#d8483c');p.rect(11,10,9,1,'#8a7a68');p.rect(11,12,8,1,'#8a7a68');p.rect(11,15,4,3,'#5878c8');});
Object.assign(GEAR.hat,{bedhead:{name:'BED HEAD',perk:'catch',perkText:'Easier catches. They feel sorry for you'}});

// ═════════════ ART ═════════════
const obj=(id,d)=>defObj('po_'+id,d),W1='#1e14324d';
const base=(p,cx,y,rx,ry=2.6)=>p.ell(cx,y,rx,ry,W1);
/** Three by five letters, for signs nobody has to squint at */
const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71122',8:'75757',9:'75716','.':'00002',':':'02020','-':'00700','?':'61202','!':'22202',"'":'22000',',':'00024'};
const txt=(p,s,x,y,c)=>{x=Math.round(x-(s.length*4-1)/2);for(const ch of s){const f=F[ch];if(f)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+f[j]>>(2-i)&1)p.set(x+i,y+j,c);x+=4;}};
const plinthArt=(p,W,label)=>{const m=ramp('#e8dcc0'),H=p.h;base(p,W/2,H-3,W/2-1);p.rect(4,H-18,W-8,14,m[2]);p.rect(4,H-18,2,14,m[4]);p.rect(W-6,H-18,2,14,m[1]);p.rect(2,H-21,W-4,4,m[3]);p.rect(2,H-21,W-4,1,m[4]);p.rect(2,H-6,W-4,3,m[1]);p.rect(8,H-14,W-16,5,'#b8883c');p.rect(8,H-14,W-16,1,'#f0d078');if(label)txt(p,label,W/2,H-13,'#5a3c18');};
const ROLL=new Set(); // voters who have hopped off their plinths to hear the count
// a plinth with a crest on it, and, when its bug has voted, the bug sitting in front
obj('plinth',{w:1,h:1,size:[26,30],art(p,o){plinthArt(p,26);p.outline();},draw(g,x,y,t,o){const q=o.o,im=artOf('plinth');g.drawImage(im,x-5,y-28);const b=Math.round(Math.sin(t*.04+x)*1);g.drawImage(CrestArt.get(q.crest),x-3,y-46+b,22,22);if(has('po_got_'+q.bug)&&!ROLL.has(q.bug)){const f=(t>>4)%24<2?1:0;g.drawImage(BugArt.mini(q.bug,'left',f),x-7,y-9);}}});
obj('ninth',{w:1,h:1,draw(g,x,y,t){const im=artOf('ninthp');g.drawImage(im,x-9,y-32);if(has('po_all')){g.fillStyle='rgba(220,244,255,.4)';g.fillRect(x-1,y-40,18,21);g.fillStyle='#fff';g.fillRect(x-1,y-40,18,1);g.fillRect(x,y-38,1,16);g.fillStyle='#8a5020';g.fillRect(x+2,y-35,12,13);g.fillStyle='#e8b468';g.fillRect(x+3,y-34,10,11);g.fillStyle='#f8d898';g.fillRect(x+4,y-33,8,9);g.fillStyle='#dcf4ff';g.fillRect(x+10,y-35,4,4);g.fillRect(x+9,y-34,1,2);}else{g.fillStyle='#2b2018';g.fillRect(x+3,y-18,10,2);if((t>>5)%4===0&&lateN()>=8){g.fillStyle='#fff8c0';g.fillRect(x+6,y-26,4,5);}}}});
const _art={};const artOf=k=>_art[k]||(_art[k]=(()=>{const mk={plinth:()=>{const p=new Px(26,30);plinthArt(p,26);p.outline();return p;},ninthp:()=>{const p=new Px(34,34);plinthArt(p,34,'9');p.outline();return p;}}[k]();return mk.canvas();})());
// wall boards
obj('slipwall',{w:4,h:1,solid:true,draw(g,x,y,t){const n=slipsHad(),W=64;g.fillStyle='#4a2c18';g.fillRect(x-1,y-34,W+2,28);g.fillStyle='#c89860';g.fillRect(x+1,y-32,W-2,24);for(let i=0;i<12;i++){const a=x+3+(i%6)*10,b=y-30+(i/6|0)*11;if(i<n){g.fillStyle='#fbf6e4';g.fillRect(a,b,8,8);g.fillStyle='#d8483c';g.fillRect(a+1,b+1,6,2);g.fillStyle='#8a7a68';g.fillRect(a+1,b+5,5,1);g.fillStyle='#e03c30';g.fillRect(a+4,b-1,1,1);}else{g.fillStyle='#a87c48';g.fillRect(a,b,8,8);}}}});
obj('scores',{w:4,h:1,draw(g,x,y,t){g.fillStyle='#2b2018';g.fillRect(x-1,y-36,66,30);g.fillStyle='#24384c';g.fillRect(x+1,y-34,62,26);for(let i=0;i<8;i++){const k=(i*7+3)%11;g.fillStyle=['#f8d048','#58c8f8','#f87858','#80d868'][i%4];g.fillRect(x+4,y-31+i*2.8|0,10+k*2,1);g.fillStyle='#e8f0f8';g.fillRect(x+50,y-31+i*2.8|0,8,1);}if((t>>4)&1){g.fillStyle='#fff';g.fillRect(x+60,y-11,1,1);}}});
obj('photo',{w:3,h:1,size:[52,40],art(p,o){p.rect(0,0,52,36,'#b8842c');p.rect(1,1,50,2,'#f8dc80');p.rect(3,3,46,30,'#a8d8f0');if(!o.full){p.rect(3,3,46,30,'#e8dcc0');p.rect(3,3,46,2,'#c8b890');txt(p,'SPACE',26,12,'#a89868');txt(p,'RESERVED',26,20,'#a89868');return;}p.rect(3,20,46,13,'#68b858');const c=['#d8483c','#5878c8','#f0b428','#68a850','#c868a8','#f8f0e0','#8a5ac8','#e88838','#48b0a8','#6a5040'];for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=6+i*5+(r?0:2),y=13+r*7;p.rect(x,y+4,4,6,c[(i*3+r*5)%10]);p.rect(x,y,4,4,i%4===3?'#a8d8a0':'#f0c8a0');p.rect(x,y,4,1+(i%2),c[(i*7+r+2)%10]);}p.rect(23,24,6,5,'#6a5848');p.rect(24,22,4,2,'#f8d048');p.rect(3,3,46,1,'#d8f0fc');}});
obj('case',{w:1,h:1,draw(g,x,y,t,o){const q=o.o;g.drawImage(artOf('plinth'),x-5,y-28);y+=8;if(q.show&&cond(q.on))g.drawImage(ItemArt.get(q.show),x-1,y-46+(q.dy||0),18,18);if(q.bug&&cond(q.on))g.drawImage(BugArt.mini(q.bug,'left',(t>>5)&1,{gold:!!q.gold}),x,y-44);if(q.hat&&cond(q.on)){g.fillStyle='#8a2820';g.fillRect(x+1,y-34,14,2);g.fillStyle='#d8483c';g.fillRect(x+3,y-39,9,5);g.fillStyle='#f08870';g.fillRect(x+4,y-39,4,1);}if(q.jar){g.fillStyle='#8aa0b0';g.fillRect(x+3,y-44,10,3);g.fillStyle='#d0ecf4';g.fillRect(x+2,y-41,12,12);g.fillStyle='#f8ffff';g.fillRect(x+3,y-40,2,9);g.fillStyle='#fffaea';g.fillRect(x+6,y-37,7,5);const c=has('po_party')?'#f0b020':'#3a5060';g.fillStyle=c;g.fillRect(x+10,y-41,1,3);g.fillRect(x+9,y-38,1,2);g.fillRect(x+11,y-31,1,2);}g.fillStyle='rgba(210,240,255,.28)';g.fillRect(x-2,y-48,20,20);g.fillStyle='#ffffff';g.fillRect(x-2,y-48,20,1);g.fillRect(x-2,y-48,1,20);g.fillRect(x+3,y-44,1,8);}});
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
obj('slide',{w:3,h:2,size:[52,74],doorX:1,art(p){base(p,26,70,22,3.6);const m=ramp('#e04c40'),y=ramp('#f8c838');p.grect(17,10,18,58,ramp('#f4ecd8'));p.rect(17,24,18,3,'#58a8e0');p.rect(17,42,18,3,'#58a8e0');p.poly([[14,12],[26,0],[38,12]],m[2]);p.poly([[14,12],[26,0],[22,12]],m[3]);p.rect(25,0,2,1,'#fff');for(const[a,b,c,d]of[[34,16,46,26],[46,28,6,38],[6,40,46,52],[46,54,8,66]]){p.limb([[a,b],[(a+c)/2,(b+d)/2+1],[c,d]],3.4,3.4,y);}p.rect(22,56,8,12,'#4a3040');p.rect(23,57,6,11,'#2b1c28');p.outline();}});
obj('shoutshelf',{w:3,h:1,size:[52,42],art(p){base(p,26,39,24,3);p.grect(2,4,48,34,ramp('#a86c40'));const c=['#d8483c','#5878c8','#f0b428','#68a850','#c868a8','#48b0a8'];for(let r=0;r<3;r++){p.rect(5,7+r*10,42,8,'#5a3420');for(let i=0;i<10;i++){const h=5+((i*7+r*3)%3);p.rect(6+i*4,15+r*10-h,3,h,c[(i*5+r*2)%6]);}}p.rect(12,0,28,6,'#fffaea');txt(p,'LOUDER',26,0,'#d8483c');p.outline();}});
obj('chalk',{w:1,h:1,size:[22,30],art(p,o){base(p,11,27,7);p.line(5,26,9,4,'#8a5a30',1.6);p.line(17,26,13,4,'#8a5a30',1.6);p.rect(3,5,16,14,'#8a5a30');p.rect(4,6,14,12,'#2c4438');p.rect(6,8,9,1,'#f0f0e0');p.rect(6,11,7,1,'#f8d048');p.rect(6,14,10,1,'#f0f0e0');p.outline();}});
obj('sofa',{w:1,h:1,size:[18,18],art(p){p.ball(9,11,8,5,ramp('#d8d0f0'));p.rect(4,8,6,1,'#ffffff');p.outline();}});

// ═════════════ THE HALL OF NAPS ═════════════
THEMES.po_hall=Object.assign({},THEMES.home,{floor:'#c49468',floor2:'#e4cc9c',rug:'#b03848',wall:['#2f6858','#d8a848'],wallstyle:'paper'});delete THEMES.po_hall._r;
const COURT=[['moss','titan'],['ripple','triops'],['spore','railworm'],['cloud','deathhawk'],['honey','giantbee'],['dune','tarhawk'],['neon','hisser'],['colony','antmimic']];
const lateN=()=>COURT.filter(c=>has('po_got_'+c[1])).length;
const slipsHad=()=>typeof slipList==='function'?slipList().filter(x=>x.has).length:0;
const PLAQUE={
  moss:['*THE COURT OF THE WOODS.* Given for making the woods sing again. The woods have been *asked* to stop. Twice.'],
  ripple:['*THE COURT OF STILL WATER.* Given for winning a race against a man in a paper crown. The crown is still *drying*.'],
  spore:['*THE COURT OF ROT.* Given for handing a whole town back its dreams. *One* is still in the lost and found. It is about a horse.'],
  cloud:['*THE COURT OF SONG.* Given for an encore. Somebody has left an *earplug* here, as a joke. It\'s a good joke.'],
  honey:['*THE COURT OF HONEY.* A hive voted on it, by dancing, for *four hours*. One bee voted for a sandwich.'],
  dune:['*THE COURT OF DUST.* Given for something small you did for a very old insect. Donated by a *camel*. The camel denies it.'],
  neon:['*THE COURT OF WALLS AND DRAINS.* Given for telling forty floors of people to go home. Somebody had to draw a *map*.'],
  colony:['*THE COURT OF WE.* Eleven million, twenty thousand ants signed it. The guest book has its own *building*.'],
};
const nice=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',');
async function statsBoard(s){const S=G.stats,h=Math.floor(S.time/216000),m=Math.floor(S.time/3600)%60,n=(S.battles||0)-S.wins;
  await s.read([`*THE SLEEPER, IN NUMBERS*\nSteps: *${nice(S.steps)}*\nAsleep: *87,648 hours*`,`Awake: *${h} hours, ${m} minutes*\nFights won: *${nice(S.wins)}*. Lost: *${n>0?nice(n):'none'}*\nMachines swatted, by hand: *${nice(S.swats||0)}*`,n>0?'An ant keeps this up to date. She has drawn a little *heart* next to "Lost".':'An ant keeps this up to date. Next to "none" she has written *"show-off"*.']);
}
const GAMES={sudoku:'THE HEARING FORMS',dungball:'ROLLING LICENSE',dragonfly:'DARNER RUN',flight:'TO THE MOON',sorting:'POST HASTE',cicada:'THE BIG HUM',strider:'ROYAL REGATTA',runner:'THE FALLING PART',po_ride:'FORTY FLOORS'};
async function scoreBoard(s){const S=G.stats.scores||{},best={};for(const k in S){const g=Object.keys(GAMES).find(q=>k.startsWith(q));if(g)best[g]=Math.max(best[g]||0,S[k]);}const L=Object.keys(best);
  if(!L.length)return s.read('*HIGH SCORES.* All of them say *AAA*. Nobody has played yet.');const R=['*YOUR BEST SCORES*',...L.map(k=>`${GAMES[k]}: *${nice(best[k])}*`)];for(let i=0;i<R.length;i+=3)await s.read(R.slice(i,i+3).join('\n'));
  await s.read('Second place, on every single one: *JES*. By one point.');}
async function crestTalk(s,[c,b]){await s.read(PLAQUE[c].slice());if(has('po_got_'+b))await s.read(VOTED[b]);else await s.read(`One bug from this Court never *voted*. ${WHO[c]} might know who.`);}
const WHO={moss:'MARGO, in the woods,',ripple:'POND KING SAL',spore:'IRIS',cloud:'Somebody on the *stage*, up in the clouds,',honey:'THE QUEEN',dune:'JOAD',neon:'EL REY',colony:'HER MANYNESS'};
const VOTED={titan:'The titan is asleep on the plaque with its face pressed up against the *spotlight*.',triops:'There is a dish. The triops looks at you with all three eyes, *one at a time*.',railworm:'The railroad worm is parked. It says *LAST STOP. EVERYBODY OFF*, but nicely.',deathhawk:'The hawkmoth squeaks at you. It\'s a hello. He has been *working* on it.',giantbee:'The giant bee is reading the plaque about herself, and correcting it.',tarhawk:'The wasp is facing the wall. It has asked not to be *looked at*.',hisser:'The hissing cockroach bows. He has a little cape now.',antmimic:'An ant! Just an ordinary... she\'s *winking* at you.'};
const P9=[[4,6],[8,6],[4,10],[8,10],[15,6],[19,6],[15,10],[19,10]];
defMap('po_hall',{
  name:'THE HALL OF NAPS',theme:'po_hall',music:'memory',bg:'lab',light:'day',start:[11,15],startDir:'up',gates:{door:[11,15]},
  rows:['########################','########################',
    '#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#"_________cc_________"#','#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','#""""""""""cc""""""""""#','###########cc###########'],
  objects:[
    ...COURT.map((c,i)=>['po_plinth',P9[i][0],P9[i][1],{id:'pl_'+c[0],crest:c[0],bug:c[1],label:'Look',talk:s=>crestTalk(s,c),light:{r:34,c:'#fff0c0'}}]),
    ['po_ninth',11,4,{id:'pl_nine',label:'Look',talk:ninth,light:{r:46,c:'#fff0c0'}}],
    ['po_slipwall',2,2,{label:'Look',talk:slipWall}],['po_scores',18,2,{label:'Look',talk:scoreBoard}],
    ['po_photo',7,2,{if:'!po_party',text:'A big empty frame. *"SPACE RESERVED, at 100. - Dr. M."*'}],['po_photo',7,2,{full:true,if:'po_party',label:'Look',talk:photoTalk}],
    ['po_scores',13,2,{id:'stats',label:'Read',talk:statsBoard}],
    ['po_case',2,13,{hat:true,text:'*JESSE\'S HAT.* Worn every Sunday for ten years. There\'s a note: *"I NEED THIS BACK BY FOUR."*'}],
    ['po_case',5,13,{show:'bottlecap',text:'*A CROWN.* Made by two children, out of a bottlecap, for a friend. It\'s got a corner missing.'}],
    ['po_case',18,13,{id:'jar',jar:true,label:'Look',talk:s=>s.read(has('po_party')?'*THE FOURTH JAR.* It\'s been fixed, with gold in the cracks. The label says *KING*. Under it: *"Out. Back for dinner."*':'*THE FOURTH JAR.* It\'s in two pieces. The label says *KING*. There\'s a card: *"PLEASE DO NOT CORRECT."*')}],
    ['po_case',21,13,{id:'goldcase',bug:'ladybug',gold:true,on:()=>Object.keys(goldDex()).some(k=>BUGS[k]),label:'Look',talk:async s=>{const L=Object.keys(goldDex()).filter(k=>BUGS[k]);if(!L.length)return s.read('*SOLID GOLD BUGS.* Empty. *"One turns up somewhere new every day. See the notice board."*');await s.read(`*SOLID GOLD BUGS.* ${L.length} so far. They\'re only *listed*. They didn\'t want to come.`);}}],
    ['po_dummy',9,14,{label:'Talk',talk:async s=>{const n=num('po_dum');set('po_dum',n+1);await s.read([['The dummy from Exhibit A has a badge now. *GUIDE*. A family of four is *hanging on every word*.'],'The dummy has been promoted, for not *interrupting*.','You both stand there for a while. It\'s sort of *nice*.'][n%3]);}}],
    ['velvet_rope',2,8,{}],['velvet_rope',20,8,{}],['plant_pot',1,15,{}],['plant_pot',22,15,{}],['door_mat',11,16,{flat:true,solid:false}],['bench',14,12,{text:'"SIT HERE IF YOU ARE TIRED." There\'s a line for it. It\'s all *grandpas*.'}],
  ],
  npcs:[{id:'po_v1',name:'VISITOR',sprite:'man2',x:9,y:10,dir:'left',talk:s=>s.say('po_v1',lateN()>=8?'So the little ones are *real?* I\'ve been leaning on one.':'Eight badges, and every one says somebody *didn\'t show up*. Story of my wedding.')},
    {id:'po_v2',name:'SMALL VISITOR',sprite:'kid2',x:17,y:11,dir:'up',move:'look',talk:s=>s.say('po_v2',has('po_all')?"IT'S *TOAST*. WHY IS IT *TOAST*.":'It\'s good. I still like the *spoon*.')}],
  exits:[{x:11,y:16,w:2,h:1,to:'museum',at:'po_hall',dir:'down',fixed:true}],
});
add('museum',{gates:{po_hall:[5,10]},objects:[['stairs_down',4,8,{if:PO,door:{to:'po_hall',at:'door',dir:'up',if:PO}}],['sign',3,10,{if:PO,text:'*NEW! DOWNSTAIRS: THE HALL OF NAPS.* Included in your five coins.'}]]});

// ═════════════ EIGHT BUGS WHO MISSED THE HEARING ═════════════
const got=b=>has('po_got_'+b);
/** The meeting at the end of a hunt. Win, catch or lose your nerve: nobody is ever gone for good. */
const MEET={titan:'ti',triops:'tr',railworm:'rl',deathhawk:'dh',giantbee:'gb',tarhawk:'po_wasp',hisser:'hs',antmimic:'po_mim'};
async function meet(s,b,o){const r=await s.wild(b,LV(2,54),{must:true,intro:o.intro,...(o.bg?{bg:o.bg}:{})});if(r==='ran'){await s.read(o.wait||'It waits for you to stop being silly.');return false;}
  if(r==='win'){await s.read(o.up);await s.bug(b,LV(0,52),{text:o.join});}
  await s.give('po_vote',1,{text:o.vote,desc:lateN()===0});set('po_got_'+b);const e=World.ent(MEET[b]);if(e){World.burst(e.px+8,e.py-8,'spark',16,{c:'#f8e8a0'});Sfx('hop');e.hidden=true;}World.refresh();tick(s,b,BUGS[b].name);
  if(lateN()===8){await s.read('That\'s all *eight*. There\'s a slot for them in the *HALL OF NAPS*, downstairs at your house.');set('po_track','box');VIA.k='';}else if(track())follow(s,G.flags.po_track);s.save();return true;}
const LATEJOB=(b,n,step)=>job(b,{tab:0,bug:b,get name(){return got(b)?BUGS[b].name:n;},done:()=>got(b),after:'It has its own stand in the Hall of Naps, under your house.',step});

// ── Evening, on request ── the light goes while a scene is on, and comes back by itself when the scene is over.
const NIGHT='#5058a8',EVE={k:0,to:0,c:NIGHT};
const NAMED={day:'#ffffff',dusk:'#f0b89c',night:'#5a68b8'},call=v=>typeof v==='function'?v():v;
// some maps keep their light in a getter, so wrap whichever kind is there, and leave a map alone rather than break it
const retint=(M,k,f)=>{const d=Object.getOwnPropertyDescriptor(M,k);if(d&&!d.configurable)return;const was=d&&d.get?()=>call(d.get.call(M)):()=>call(d&&d.value),now=()=>f(was());Object.defineProperty(M,k,d&&d.get?{configurable:true,enumerable:true,get:now,set:d.set}:{configurable:true,enumerable:true,writable:true,value:now});};
/** A golden bug joins, and its picture is golden too. */
const goldBug=async(s,id,lv,o)=>{const g=BugArt.get;BugArt.get=function(i,q){return g.call(this,i,i===id?{...q,gold:true}:q);};try{return await s.bug(id,lv,{gold:true,...o});}finally{BugArt.get=g;}};
/** Look at a tile and keep it clear of the text box. The room's edge doesn't stop it. `s.camBack()` afterwards. */
const sight=(s,x,y,n=18)=>new Promise(res=>{const c=World.cam,W=World.map.w*TS;c.follow=false;c.pan={x0:c.x,y0:c.y,x1:W<=VW?(W-VW)/2:clamp(x*TS+8-VW/2,0,W-VW),y1:y*TS-72,t:0,n:Math.max(1,n),res};});
// the receptionist has been awake for days, so the bubble over her desk can go
{const L=MAPS.swatlobby,d=L&&L.drawOver;if(d)L.drawOver=(X,cx,cy,t)=>d.call(L,X,cx,cy,PO()&&t%200<130?t-t%200+150:t);}
for(const id of['mossywoods','hollow','lilyport'])if(MAPS[id]){
  retint(MAPS[id],'light',l=>EVE.k<=0?l||'day':mixHex(NAMED[l||'day']||l,EVE.c,Math.round(EVE.k*40)/40));
  retint(MAPS[id],'weather',w=>EVE.k>.55&&EVE.c===NIGHT?'fireflies':w);}
const evening=async(s,c=NIGHT)=>{EVE.c=c;EVE.to=1;await s.wait(Test.fast?2:110);};

// ── 1. THE WOODS: it likes lamps ──
const LAMPS=[[16,30],[39,20],[22,37]],lit=()=>[1,2,3].filter(i=>has('po_lamp'+i)).length;
/** The old lamps: which are left, and where. */
const LAMPW=['over on the *west* side of the woods','just down the hill from *Margo\'s* fire','down *south*, near the village'],lampsLeft=()=>{const L=LAMPW.filter((w,i)=>!has('po_lamp'+(i+1)));return`${['No','One','Two','Three'][L.length]} old lamp${L.length>1?'s':''} to light. ${L.slice(0,2).map(w=>'One\'s '+w).join('. ')}.`;};
LATEJOB('titan','The one who likes lamps',()=>num('po_ti')<1?{t:'Ask MARGO who is missing',m:'mossywoods',at:'margo2',d:'Margo camps in the woods. Margo sees everything.'}:lit()<3?{t:`Light the old lamps (${lit()} of 3)`,m:'mossywoods',at:()=>LAMPS[[1,2,3].find(i=>!has('po_lamp'+i))-1],d:'It goes to any light it sees, and then forgets why it came.'}:{t:"Wait by MARGO's fire",m:'mossywoods',at:'margo2',d:'The titan is on its way to the fire, one tree at a time.'});
add('mossywoods',{objects:LAMPS.map(([x,y],i)=>i+1).flatMap(i=>{const[x,y]=LAMPS[i-1],on=()=>PO()&&(has('po_lamp'+i)||got('titan'));return[['po_lamp',x,y,{if:()=>PO()&&!on(),label:'Look',talk:s=>lampTalk(s,i)}],['po_lamp',x,y,{lit:true,if:on,light:{r:64,c:'#ffd890',flicker:true},text:'It\'s burning nicely. A moth is telling another moth about it.'}]];})});
async function lampTalk(s,i){if(num('po_ti')<1)return s.read('An old camp lamp. There\'s a very big dent in one side.');
  s.sfx('light');set('po_lamp'+i);World.refresh();const n=lit();s.sfx('thud',{v:.4+n*.2});s.shake(n,8);await s.wait(20);
  await s.read([['Lit. Somewhere in the woods, something goes *thunk*.'],['Lit. *Thunk.* "*Sorry*," says a very low voice, to a tree.'],['*Thunk. Thunk. THUNK.* It\'s gone right past you, up the hill, to *Margo\'s fire*.']][n-1]);}
own('mossywoods',['margo2','margo','@margo'],async(s,e,old)=>{if(got('titan')||num('po_ti')>=1&&lit()<3){if(!got('titan')&&num('po_ti')>=1){await s.say('margo',[lampsLeft().replace('*Margo\'s* fire','*my* fire')]);return;}return old();}
  if(num('po_ti')<1){await s.say('margo',['A bug that didn\'t vote? Big? Like somebody left a shoe on a tree? That\'s the *titan*.','It bumps around my tent every night, looking for the porch. I don\'t have a *porch*.','It goes to lights. There are *three old lamps* in these woods. Light them, and it\'ll follow them to my fire.']);set('po_ti',1);follow(s,'titan');return;}
  await s.say('margo',['Sit. Have a cookie. It isn\'t for the *bug*.']);s.bars(true);s.music(null);await s.walk('player',[36,14]);s.face('player','right');s.face(e?e.id:'margo2','right');await s.read('You sit. The fire crackles. Nothing happens, for a nice long time.');await evening(s);s.sfx('thud');s.shake(3,10);await s.wait(40);s.sfx('thud');s.shake(5,14);await s.wait(20);
  s.spawn({id:'ti',sprite:'big:titan',x:39,y:18,dir:'up'});await s.walk('ti',[39,15],{speed:12,ghost:true});s.sfx('thud');s.shake(6,16);await s.read('It walks into the tent. It walks into the log. It walks into *Margo*.');await s.say('margo','Evening.');
  await s.emote('ti','heart',40);await s.say('po_titan',['Is this the *porch?*'],{who:'ti'});await s.say('margo','It\'s a fire.');await s.say('po_titan',['It\'s *beautiful*.','I was on my way to vote. Then there was a porch. Then there was *another* porch.'],{who:'ti'});

  s.bars(false);await meet(s,'titan',{bg:'night',intro:'It has noticed the shiny bit on your net.',wait:'It goes back to looking at the fire. It was never in a hurry.',up:'It sits down, slowly, like a refrigerator. Then it follows your net all the way into your bag.',join:'The *TITAN BEETLE* joined you! It thinks your flashlight is *its* flashlight.',vote:'It puts one enormous foot on the card. *LATE VOTE* received! It says: *"YES. IS THERE A LAMP."*'});s.despawn('ti');s.mapMusic();
});

// ── 2. STILL WATER: he was early ──
const DISH=[50,26];
LATEJOB('triops','The one who was early',()=>num('po_tr')<1?{t:'Ask POND KING SAL who is missing',m:'salpalace',at:'sal',d:'Sal has been king of that pond, on and off, for forty years.'}:{t:'Find a dry dish at Murky Pond',m:'murkypond',at:DISH,d:'In the long grass, on the east side. Pour the dust in.'});
own('salpalace',['sal'],async(s,e,old)=>{if(got('triops')){if(!has('po_salt')){set('po_salt');return s.say('sal',['*Two hundred million years* they\'ve been doing that. Drying up. Coming back for dinner.','I dried up for one winter, and I *never stopped complaining*.']);}return old();}if(num('po_tr')>=1){await s.say('sal','There\'s a dish in the long grass, on the *east* side of the pond. Pour him in. Add *water*.');return;}
  await s.say('sal','Everybody in my pond voted. I *stood over them*. ...Everybody who\'s *awake*, anyway.');s.sfx('drop');await s.read('He takes a small bag of dust out from behind the throne.');await s.say('sal','My grandpa\'s grandpa left a note on it. *"DO NOT WATER HIM. HE WILL WANT TO TALK."*');
  await s.give('po_dust',1,{desc:false});await s.say('sal','There\'s a dish in the long grass, on the *east* side of the pond. Pour him in. Add *water*.');set('po_tr',1);follow(s,'triops');});
add('murkypond',{objects:[['po_dish',...DISH,{if:()=>PO()&&!has('po_wet'),label:'Look',talk:dishTalk}],['po_dish',...DISH,{wet:true,if:()=>PO()&&has('po_wet'),label:'Look',talk:async s=>got('triops')?s.read('A dish of rain. The eggs at the bottom say *NOT YET*, in very small writing.'):triopsMeet(s)}]]});
async function dishTalk(s){if(!G.bag.po_dust)return s.read('A clay dish, as dry as a cracker. Somebody has scratched *BACK IN A MINUTE* around the edge.');
  s.bars(true);await s.walk('player',[DISH[0]-1,DISH[1]]);s.face('player','right');s.sfx('splash');addItem('po_dust',-1);set('po_wet');World.refresh();s.music(null);
  for(const a of['You pour in the dust, and then your drink. There\'s a dot. It has been an *egg* since before there was grass.','It has a leg. It has *eleven*. It has three eyes, and it\'s using them.']){s.burst(DISH,'spark',8,{c:'#98dcf8'});s.sfx('bubble');await s.wait(24);await s.read(a);}
  s.bars(false);await triopsMeet(s);}
async function triopsMeet(s){await s.walk('player',[DISH[0]-1,DISH[1]]);s.face('player','right');s.spawn({id:'tr',sprite:'mini:triops',x:DISH[0],y:DISH[1],dir:'left',solid:false,zoff:6});await s.jump('tr');s.mapMusic();
  await s.say('po_triops','Am I early? I like to be *early*. Is it the vote?',{who:'tr'});await s.read('You tell him it was last week.');await s.say('po_triops','...What *year* is it?',{who:'tr'});
  await s.read('You tell him. You tell him you slept through ten of them yourself.');await s.say('po_triops',["That's *good*. For a beginner.",'Okay. Up. *Legs*. Seventy. All here.'],{who:'tr'});
  s.sfx('grow');s.shake(3,20);s.despawn('tr');s.spawn({id:'tr',sprite:'big:triops',x:DISH[0]+1,y:DISH[1],dir:'left',solid:false});s.burst('tr','spark',18,{c:'#98dcf8'});await s.wait(40);
  if(await meet(s,'triops',{bg:'pond',intro:'He\'s been looking forward to a stretch since the Triassic.',wait:'He does a lap of the dish. He\'s got *time*.',up:'He lies on his back in the dish, waving all seventy legs. He had a *great* time.',join:'The *TRIOPS* joined you! He\'d like some *warning* before you go anywhere.',vote:'He votes *before you\'ve finished asking*. *LATE VOTE* received!'})){}s.despawn('tr');}

// ── 3. ROT: the 7:04 ──
const STOPS=[[24,41,'LOWER HOLLOW'],[37,36,'MIDDLE HOLLOW'],[24,17,'TOP OF THE HOLLOW']],seen704=()=>[1,2,3].filter(i=>has('po_st'+i)).length;
LATEJOB('railworm','The 7:04',()=>num('po_ra')<1?{t:'Ask IRIS about the 7:04',m:'irislab',at:'iris',d:'Iris has the only phone in the world that rings when nobody is calling.'}:seen704()<3?{t:`Check the station signs (${seen704()} of 3)`,m:'hollow',at:()=>STOPS[[1,2,3].find(i=>!has('po_st'+i))-1].slice(0,2),d:'Three little signs, all the way up the Hollow road.'}:{t:'Wait for the 7:04',m:'hollow',at:()=>STOPS[num('po_sl')-1||0].slice(0,2),d:'The sign says DUE. Look like a passenger.'});
own('irislab',['iris'],async(s,e,old)=>{if(got('railworm')||num('po_ra')>=1){if(!got('railworm')&&num('po_ra')===1){await s.say('iris',['Three little signs, all the way up the *Hollow* road. That\'s *east* of here.']);return;}return old();}
  s.sfx('phone');await s.wait(24);await s.say('iris',['It\'s for you. Well. It\'s for *"any passengers"*.']);await s.say('phone','We are sorry to announce that the *7:04* is running approximately *ten years* late.');
  await s.say('iris',['There\'s no train here. There are only three very little signs, all the way up the *Hollow* road. That\'s *east*.','Something used to come through at 7:04, with all its windows lit. I thought that was the *mushrooms*.']);set('po_ra',1);follow(s,'railworm');});
add('hollow',{objects:STOPS.map(([x,y],i)=>['po_station',x,y,{if:PO,label:'Read',light:()=>null,talk:s=>stopTalk(s,i+1)}])});
{for(const o of MAPS.hollow.objects)if(o[0]==='po_station')delete o[3].light;
 const was=MAPS.hollow.lights;MAPS.hollow.lights=(glow,t)=>{if(was)was(glow,t);const e=World.ent('rl');if(!e)return;const d=e.dir==='right'?1:-1;glow(e.px+8+d*22,e.py+10,54,'#ff7048',.95);for(let i=0;i<4;i++)if((t>>3)%5!==i)glow(e.px+8-d*(i*12-10),e.py-(i<3?i*8:4),24,'#a8ff70',.9);};}
async function stopTalk(s,i){const n=STOPS[i-1][2];if(got('railworm'))return s.read(`*${n}.* "7:04: *ON TIME*." It looks as surprised as you are.`);if(num('po_ra')<1)return s.read(`A station sign. It comes up to your knee. *${n}.* "7:04: *DELAYED.*"`);

  if(!has('po_st'+i)){set('po_st'+i);const k=seen704();set('po_sl',i);if(k<3){s.sfx('tick');await s.read(k===1?`*${n}.* "7:04: *DELAYED*, due to a leaf." It goes *clunk*. "A *LARGE* leaf."`:`*${n}.* "7:04: *DELAYED*. Same leaf." One passenger is waiting. He's a roly-poly, with a *thermos*.`);return;}}
  if(seen704()<3)return s.read(`*${n}.* "7:04: *DELAYED.*"`);
  if(num('po_sl')!==i)return s.read(`*${n}.* "7:04: *NOT HERE. PLEASE GO TO ${STOPS[(num('po_sl')||1)-1][2]}.*"`);
  if(!await s.yes(null,`*${n}.* The sign goes *clunk clunk clunk*. "7:04: *DUE.*"`,'Wait for it','Not now'))return;
  s.bars(true);s.music(null);s.face('player','down');await s.read('You stand behind an imaginary yellow line.');await evening(s);s.sfx('rumble',{v:.4});s.shake(1,60);await s.wait(40);s.sfx('bell');const p=World.player,a=[p.x-3,p.y+9];
  s.spawn({id:'rl',sprite:'big:railworm',x:a[0],y:a[1],dir:'up',light:{r:60,c:'#c8ff90'}});await s.wait(20);await s.read('Down the road come eleven small green windows, and one red light at the front.');await s.walk('rl',[p.x-3,p.y+1],{speed:8,ghost:true});s.sfx('whistle');s.face('rl','right');s.face('player','left');
  await s.say('po_rail',['*THE 7:04.* We apologize for the delay. It was because of a *leaf*.','It was my *favorite* leaf.','You had *seats* on this one, ten years ago. You and a small round *friend*. We held the *doors*.'],{who:'rl'});await s.wait(50);await s.say('po_rail','...Tickets, please.',{who:'rl'});s.bars(false);
  await meet(s,'railworm',{bg:'hollow',intro:'Traveling without a ticket!',wait:'It waits, with the doors open. It\'s good at that.',up:'It checks its watch. It doesn\'t have a watch. It lets you off *just this once*.',join:'The *RAILROAD WORM* joined you! *This train now goes wherever you\'re going.*',vote:'It punches a hole in the card, in the shape of a *yes*. *LATE VOTE* received!'});s.despawn('rl');s.mapMusic();}
ownThing('museum','clock_wall',11,1,async(s,e,old)=>{if(!got('railworm'))return old();s.sfx('tick');await s.read(has('po_clk')?'It\'s keeping very good time. Nobody has touched it. Nobody *dares*.':['The clock that stopped at 7:04. It\'s going. It says *7:05*.']);set('po_clk');});

// ── 4. SONG: nobody ever stays to the end ──
const FANW={critic:'That *cricket* who walks out of everything',larva:'That very *small fan*',monster:'*Somebody under a bed*'},fansLeft=()=>{const L=FANS.filter(f=>!has('po_f_'+f)).map(f=>FANW[f]);return`Who won't run? ${L.join('. ')}. All down in the clouds.`;};
const FANS=['critic','larva','monster'],fans=()=>FANS.filter(f=>has('po_f_'+f)).length;
LATEJOB('deathhawk','The one who squeaks',()=>num('po_de')<1?{t:'Read the note on the stage',m:'highstage',at:[14,15],d:'On an empty stage, high up, somebody has left you a note.'}:fans()<3?(()=>{const f=FANS.find(f=>!has('po_f_'+f));return{t:`Find people who won't run (${fans()} of 3)`,m:f==='monster'?'highunder':'high',at:f,d:['A critic. A very small fan. And somebody under a bed, who knows what it is like.'][0]};})():{t:'Sit down, and stay there',m:'highstage',at:[14,15],d:'You have an audience. Whatever happens, do not get up.'});
add('highstage',{objects:[['po_note',14,15,{if:()=>PO()&&!got('deathhawk'),label:'Read',talk:stageNote}]],npcs:[
  {id:'po_dh',name:'THE HAWKMOTH',sprite:'big:deathhawk',x:14,y:13,dir:'down',if:()=>PO()&&got('deathhawk')&&DAY()%2===1,talk:s=>s.say('po_death',['Eeee. *Eeee*-ee.','(He says it\'s nice up here. He says the *echo* claps.)'])}]});
async function stageNote(s){if(num('po_de')<1){await s.read(['*"To whoever is up next. A big fella with a skull on his back has ONE SONG. Everybody always leaves before the end."*','*"Find him three folks who won\'t run. Then come back up here, and SIT DOWN. - 17"*',fansLeft()]);set('po_de',1);follow(s,'deathhawk');return;}
  if(fans()<3)return s.read(fansLeft());
  s.bars(true);await s.fadeOut(20);s.music(null);s.place('player',14,17,'up');s.spawn({id:'f1',sprite:'mini:cricket',x:10,y:15,dir:'up'});s.spawn({id:'f2',sprite:'mini:ladylarva',x:12,y:16,dir:'up'});s.spawn({id:'f3',sprite:'big:centipede',x:19,y:16,dir:'left'});await s.pan(14,14,1);await s.fadeIn(30);await s.wait(40);
  s.spawn({id:'dh',sprite:'big:deathhawk',x:14,y:13,dir:'down'});s.sfx('gust');await s.wait(30);await s.emote('dh','sweat',40);await s.say('po_death','...*Eeee?*',{who:'dh'});await s.wait(40);
  await s.emote('f1','!',30);await s.walk('f1','l1');await s.read('The critic stands up. The monster looks at him, *very* politely. He sits down.');await s.walk('f1','r1');s.face('f1','up');await s.say('monster','*Go on, dear.*',{who:'f3'});await s.wait(40);
  s.sfx('squeak');await s.read('He starts. It sounds like a rusty gate that just got some *bad news*.');s.music('dream');await s.wait(120);await s.read('About halfway through, it turns into something else. Nobody has ever heard this part. Including *him*.');for(let i=0;i<4;i++){s.burst('dh','note',5);await s.wait(36);}s.music(null);await s.wait(80);
  await s.say('fan','...AGAIN!',{who:'f2'});await s.say('critic','Two stars.',{who:'f1'});await s.wait(40);await s.say('critic','Out of *two*.',{who:'f1'});s.sfx('applause');await s.jump('dh');await s.emote('dh','heart',50);await s.camBack();s.bars(false);s.mapMusic();
  await meet(s,'deathhawk',{bg:'sky',intro:'He\'d like to do an *encore*. The loud kind.',wait:'He waits in the wings. He\'s *got* wings.',up:'He takes a bow, falls off the stage, and lands in your bag.',join:'The *DEATH\'S-HEAD HAWKMOTH* joined you! He\'s warming up. Everyone in your bag is staying *put*.',vote:'In the box marked YES he has written *"EEEEE"*. *LATE VOTE* received!'});for(const f of['f1','f2','f3','dh'])s.despawn(f);}
const invite=async(s,f,L)=>{for(const[w,t]of L)await s.say(w,t);set('po_f_'+f);s.sfx('get');if(fans()===3)follow(s,'deathhawk');};
const needFan=f=>num('po_de')>=1&&!has('po_f_'+f)&&!got('deathhawk');
own('high',['critic'],async(s,e,old)=>{if(!needFan('critic'))return old();await invite(s,'critic',[['critic','I walk out of *everything*. I walked out of my own *birthday*.'],[null,'You tell him about a moth with one song. Nobody has ever heard the *second half*.'],['critic','Nobody? Not *one* review? ...I\'ll get my hat.']]);});
own('high',['larva'],async(s,e,old)=>{if(!needFan('larva'))return old();await invite(s,'larva',[[null,'You tell her about a big moth with only *one song*.'],['fan','Is it LOUD? Is he SCARY? Does he have a T-SHIRT with himself on it?'],[null,'He *is* a T-shirt with himself on it.'],['fan','I\'M COMING *NOW*. I\'M ALREADY THERE.']]);});
own('highunder',['monster'],async(s,e,old)=>{if(!needFan('monster'))return old();await invite(s,'monster',[[null,'You tell it about a big moth with a *skull* on his back, and only one song.'],['monster','Everyone runs away when he comes in? ...And he *minds?*'],['monster','I\'ll sit at the *front*. I\'ve got a hundred legs and I won\'t use *one*.']]);});
own('high',['tiny'],async(s,e,old)=>{if(num('po_de')<1&&!got('deathhawk')){await s.say('tiny',['There\'s a note for you on the *stage*, up at the top. I didn\'t read it.','...It\'s *really sad* in the middle.']);if(!G.flags.po_track)follow(s,'deathhawk');return;}return old();});

// ── 5. HONEY: missing since 1858 ──

const POSTERS=[[24,29],[9,15],[50,13]],posters=()=>[1,2,3].filter(i=>has('po_p'+i)).length,MOUND=[15,49];
LATEJOB('giantbee','The one on the posters',()=>num('po_gb')<1?{t:'Ask THE QUEEN who is missing',m:'sanctum',at:'queen',d:'The Queen knows everybody. There are fifty thousand of them, and she is their mom.'}:posters()<3?{t:`Read the MISSING posters (${posters()} of 3)`,m:'hivemeadow',at:()=>POSTERS[[1,2,3].find(i=>!has('po_p'+i))-1],d:'Up and down Hive Meadow, and older than the fences. Somebody keeps writing on them.'}:{t:'Knock at the mound',m:'hivemeadow',at:'po_mound',d:'In the bottom left corner of the meadow. It has a very big front door.'});
own('sanctum',['queen'],async(s,e,old)=>{if(got('giantbee')){if(!has('po_qb')){set('po_qb');await s.say('queenbee',['She was at *home?* A hundred and sixty-eight years of *posters*, and she was at home.']);await s.say('queenbee',['...I have a daughter who won\'t leave, either. She could use some *air*.']);await s.bug('queenbee',LV(-4,30),{text:'A *YOUNG QUEEN* joined you! She has brought eleven suitcases.'});return;}return old();}
  if(num('po_gb')>=1){await s.say('queenbee','There are *three* posters, out in the *meadow*. Do read them, dear. Somebody keeps *writing* on them.');return;}
  await s.say('queenbee',['Everyone voted. We danced about it until *Tuesday*.','...There was one. A *giant*. She went out for resin in *1858*, and nobody has seen her since.','We put up *three posters*, out in the *meadow*. Do read them, dear. Somebody keeps *writing* on them.']);set('po_gb',1);follow(s,'giantbee');});
add('hivemeadow',{objects:[...POSTERS.map(([x,y],i)=>['po_poster',x,y,{age:i,if:PO,label:'Read',talk:s=>posterTalk(s,i+1)}]),['po_mound',...MOUND,{id:'po_mound',if:PO,label:'Knock',talk:moundTalk}]]});
async function posterTalk(s,i){const first=!has('po_p'+i);if(num('po_gb')>=1)set('po_p'+i);
  await s.read(['*MISSING.* "Large bee. Very large. *How do you lose her.*" Below, in newer ink: *"Seen! 1981. She was fine."*','*MISSING SINCE 1858.* "Jaws like a *stag beetle*." Below, very small: *"Seen again. 2019. STILL FINE. Leave her be."*','Somebody has crossed out "MISSING", in *blue pen*, pretty hard. *"NOT MISSING. AT HOME. SAME HOME. BOTTOM LEFT."*'][i-1]);
  if(first&&num('po_gb')>=1&&posters()===3){await s.read('Bottom left of the poster? ...Bottom left of the *meadow*. The *southwest* corner.');follow(s,'giantbee');}}
async function moundTalk(s){if(got('giantbee'))return s.read('A note on the door: *"OUT. FOR ONCE."*');if(num('po_gb')<1)return s.read('An old termite mound with a very big, very neat hole in it. The doormat says *OH, IT\'S YOU*.');
  s.sfx('knock');await s.wait(30);if(posters()<3){await s.read('No answer. You can hear somebody inside *not answering*.');return;}
  s.music(null);await s.say('po_wallace',['It\'s *open*. It\'s been open since *1858*.']);const p=World.player;s.spawn({id:'gb',sprite:'big:giantbee',x:MOUND[0]+3,y:MOUND[1]+2,dir:'left',solid:false});s.sfx('buzz');s.shake(2,14);await s.wait(20);s.face('gb','player');s.face('player','gb');s.mapMusic();
  await s.read('She\'s as long as your thumb. She has to come out *sideways*.');await s.say('po_wallace',['Extinct, they said. It was in the *paper*. In a hundred and sixty-eight years, did anybody *knock?*'],{who:'gb'});
  s.sfx('paper');await s.say('po_wallace',['About the vote? Oh, I got the *card*. *SORRY WE MISSED YOU.*','I was *IN*. I was *standing behind the door*.'],{who:'gb'});
  await meet(s,'giantbee',{bg:'meadow',intro:'An inch and a half of nobody asking!',wait:'She goes back in. She leaves the door open. *Very* pointedly.',up:'She dusts herself off. "That\'s more *visitors* than I\'ve had all century."',join:'*WALLACE\'S GIANT BEE* joined you! She\'d like it noted that she was *never lost*.',vote:'"*YES*. I would have said so *last week*." *LATE VOTE* received!'});s.despawn('gb');}

// ── 6. DUST: do not say hello ──
const H1=[22,24],H2=[36,41];
LATEJOB('tarhawk',"The one you don't say hello to",()=>{const n=num('po_ta');return n<1?{t:'Ask JOAD who is missing',m:'joadsrest',at:'joad',d:'Joad will tell you everything he knows. It will not take long.'}:n===2?{t:'Tell JOAD about it. Loudly',m:'joadsrest',at:'joad',d:'It stung you. Joad did have some advice, if you had only waited for it.'}:{t:n===1?'Look for something blue and orange, by the wreck':'Go back. Do exactly what Joad said',m:'wreckage',at:n===1?H1:H2,d:n===1?'"Blue," says Joad. "Orange." He was about to say something else.':'"Lie down." That was the whole advice.'};});
own('joadsrest',['joad'],async(s,e,old)=>{if(got('tarhawk')){if(!has('po_jd1')){set('po_jd1');await s.say(null,'You tell him about it. It takes ten minutes. You do the voices.');await s.wait(30);await s.say('joad','Mm.');return;}return old();}const n=num('po_ta');
  if(n<1){await s.say('joad','The one that didn\'t vote?');await s.wait(40);await s.say('joad','Blue.');await s.wait(60);await s.say('joad','Orange.');await s.wait(30);await s.read('He breathes in. He is definitely going to say something else. You don\'t have all *day*.');
    await s.read('Something blue and orange was out by the *wreck*, just *south* of here.');set('po_ta',1);follow(s,'tarhawk');return;}
  if(n===2){await s.read('"AAAAAA," you explain.');await s.wait(30);await s.say('joad','You said *hello*, huh.');await s.wait(50);await s.say('joad','*Lie down.* That was the rest of it.');set('po_ta',3);follow(s,'tarhawk');return;}
  if(n===3)return s.say('joad','Go back. *Lie down*.');await s.say('joad','Blue. Orange. ...South. By the *wreck*.');});
add('wreckage',{npcs:[{id:'po_wasp',name:'SOMETHING BLUE AND ORANGE',sprite:'mini:tarhawk',x:()=>num('po_ta')>=2?H2[0]:H1[0],y:()=>num('po_ta')>=2?H2[1]:H1[1],dir:'left',label:'Hello?',if:()=>PO()&&num('po_ta')>=1&&!got('tarhawk'),talk:waspTalk}]});
// it takes its time: along the floor to a point on you, x pixels from your middle
async function crawl(s,id,x,n){const e=World.ent(id),p=World.player;if(!e)return;const ax=e.px,ay=e.py,bx=p.px+x,by=p.py+1,on=Math.abs(x)<16,z=e.zoff||0;e.dir=bx<ax?'left':'right';for(let i=1;i<=n;i++){const k=Test.fast?1:i/n;e.px=ax+(bx-ax)*k;e.py=ay+(by-ay)*k;e.zoff=z+((on?6:0)-z)*k;if(i%7===0)Sfx('step',{v:.12});await s.wait(1);if(Test.fast)break;}}
async function waspTalk(s,e){const n=num('po_ta');s.face('po_wasp','player');if(n===1){const c=await s.choose(null,'It is blue. It is orange. It is dragging a *whole spider*.',['Say hello','Back away'],{cancel:1});if(c===1)return s.read('You back away. It respects that.');
    await s.read('"Hello," you say.');await s.wait(30);s.sfx('sting');s.flash('#ffffff',30);s.shake(8,40);s.music(null);await s.wait(20);await s.read(['*AAAAAAAAAAAA*','(You take a breath.)','*AAAAAAAAAAAAAAAAAAAAAAA*']);await s.fadeOut(20);set('po_ta',2);World.refresh();s.mapMusic();await s.fadeIn(20);await s.read('It has moved away from you, to the *southeast*. You should have let *Joad* finish.');follow(s,'tarhawk');return;}
  if(n===2)return s.read('No. No no no. Not until you have talked to *Joad*.');
  const c=await s.choose(null,'It looks at you. Your arm remembers it.',['Lie down','Say hello again','Back away'],{cancel:2});if(c===2)return;if(c===1){s.sfx('sting');s.flash('#ffffff',30);s.shake(8,30);return s.read(['*AAAAAAAAAAAA*','You\'re not sure what you were hoping for.']);}
  s.bars(true);s.face('player','down');World.player.flat=true;s.sfx('thud',{v:.3});s.music(null);await s.wait(30);await crawl(s,'po_wasp',14,30);await s.read('It walks up your leg.');await crawl(s,'po_wasp',-9,70);await s.read('It stops at your *nose*.');await s.wait(50);await s.read('You say nothing. It is the best conversation it has *ever had*.');
  await s.say('po_hawk','...*Thank you*. Everybody wants to say *hello*.',{who:'po_wasp'});await s.read('You ask, from the ground, if it would like to vote.');await s.say('po_hawk','Is there *talking?*',{who:'po_wasp'});await s.read('There is no talking.');await s.say('po_hawk','Fine. Get up. *Quietly*.',{who:'po_wasp'});await crawl(s,'po_wasp',-22,24);World.player.flat=false;s.face('player','po_wasp');await s.wait(10);s.bars(false);s.mapMusic();
  await meet(s,'tarhawk',{bg:'desert',intro:'Nobody says hello.',wait:'It turns its back on you. It\'s the friendliest it has been all day.',up:'It climbs into your bag, and zips it up *from the inside*.',join:'The *TARANTULA HAWK* joined you! Please don\'t *mention* it.',vote:'It takes the card, and faces the wall. *LATE VOTE* received! It\'s been folded *very* small.'});}

// ── 7. WALLS AND DRAINS: LOS DOS ──
const BOOTH=[46,53];
LATEJOB('hisser','The one who vanished',()=>{const n=num('po_hi');return n<1?{t:'Ask EL REY who is missing',...elreyAt(),d:'El Rey still puts out two chairs. He says one is for his feet.'}:n===1?{t:'Follow the hissing, on the plaza',m:'mushicity',at:BOOTH,d:'He went to make a quick phone call. That was nine years ago. He hisses when he is nervous.'}:n===2?{t:'Ask SWATCO\'s desk about line two',m:'swatlobby',at:'recep9',d:'He has been on hold for nine years. He is next. He has been next since the spring.'}:{t:'Go back to the phone booth',m:'mushicity',at:BOOTH,d:'Somebody has finally picked up.'};});
function elreyAt(){for(const m of['domearena','domelocker'])for(const n of MAPS[m]?MAPS[m].npcs:[])if(n.id==='elrey'&&cond(n.if))return{m,at:'elrey'};return{m:'domelocker',at:'elrey'};}
const reyTalk=async(s,e,old)=>{if(got('hisser')){if(!has('po_rey1')){set('po_rey1');await s.say('elrey','*EL SILBIDO!* NINE YEARS I have been a tag team of *ONE!* I had to tag my own *HAND!*');await s.say('po_silbo','I got you *milk*.');await s.wait(40);await s.say('elrey','(El Rey has something in his *mask*.)');return;}return old();}const n=num('po_hi');
  if(n<1){await s.say('elrey',['EL REY fears *nothing!* ...Why do you look at the second chair.','We were *LOS DOS*. El Rey and *EL SILBIDO*. The Hiss! Nobody could *pin* him! He was so *flat!*','One night he goes to make a quick *phone call*. On the plaza, just *west* of this dome.','He hisses when he is nervous. If you hear it, tell him El Rey is not *angry*. (He is.)']);set('po_hi',1);follow(s,'hisser');return;}
  await s.say('elrey',n===2?'He waits for *SWATCO?* Then make them pick up! The big *TOWER!* North of the plaza!':n===3?'They picked UP? Then go to him! The *phone booth!* On the plaza!':'The plaza, *west* of the dome. *Hssss.* Like so. EL REY knows it in his *sleep*.');};
own('domearena',['elrey'],reyTalk);own('domelocker',['elrey'],reyTalk);
ownThing('mushicity','phone_booth',46,53,(s,e,old)=>num('po_hi')<1&&(set('po_bh',num('po_bh')+1),num('po_bh')%2===0)?old():boothTalk(s));
async function boothTalk(s){const n=num('po_hi');if(got('hisser'))return s.read('A phone booth. There are nine years of *coins* in it, in neat little towers.');if(n<1){s.sfx('poison',{v:.4});return s.read(['*Hsssss.* A flat brown hand turns a sign around. *OCCUPIED.*']);}
  if(n===1){s.sfx('poison',{v:.5});await s.say('po_silbo',['*Hssss!* I am on *hold*. I am *next*. I have been next since the *spring*.','I have a small complaint for SWATCO. They *swatted* me.','*"Your call is important to us."* I think she really *means* it.']);await s.read('You tell him El Rey isn\'t angry.');await s.say('po_silbo','...I cannot hang up *now*. If only somebody would answer *line two*. In the *SWATCO* tower, just *north*.');set('po_hi',2);follow(s,'hisser');return;}
  if(n===2)return s.say('po_silbo','*"You are number: one."* You see? Any *minute*. Unless somebody in the *SWATCO* tower picks up line two. Just *north*.');
  await s.say('po_silbo','They picked *up!* She said "hello", and I could not remember what I was *mad* about.');s.spawn({id:'hs',sprite:'big:hisser',x:BOOTH[0]+2,y:BOOTH[1]+2,dir:'left',solid:false});s.burst('hs','dust',14);s.shake(3,12);s.sfx('door');s.music('dome');await s.jump('hs');s.face('hs','player');
  await s.say('po_silbo','Nine years! My *knees!* I have six! We shall *PRACTICE!* *Hsssss!*',{who:'hs'});if(await meet(s,'hisser',{bg:'city',intro:'From the phone booth! Weighing... a *lot*, for a cockroach! *EL SILBIDO!*',wait:'He warms up against a lamp post. The lamp post *taps out*.',up:'He lies flat. He\'s *very* good at flat. "One, two, THREE!" he counts, for you.',join:'The *HISSING COCKROACH* joined you! He needs to stop for *milk*.',vote:'He signs it with a lipstick kiss and a dent. *LATE VOTE* received!'}))set('po_reyup');s.despawn('hs');s.mapMusic();}
own('swatlobby',['recep9'],async(s,e,old)=>{if(num('po_hi')!==2||got('hisser'))return old();await s.say('recep9','Line two? It\'s been blinking since I *started*. I thought it was decorative.');await s.wait(20);await s.read('She looks at line two. Line two blinks at her.');await s.say('recep9','...Oh *no*.');s.sfx('click');s.music(null);await s.wait(30);await s.say('recep9','Hello? Thank you for holding. How can I... he\'s *crying*. He says I have a nice *voice*.');s.mapMusic();set('po_hi',3);await s.give('honey',2,{text:'She gives you *2× HONEY JAR*, "for him, or whoever this has *happened* to".'});follow(s,'hisser');});

// ── 8. WE: the ant who isn't ──
const LINE=[[11,13],[13,13],[15,13],[18,13]];
LATEJOB('antmimic',"The ant who isn't",()=>num('po_an')<1?{t:'Ask HER MANYNESS who is missing',m:'antcourt',at:'antqueen',d:'Eleven million ants, and every one of them voted. She says. She coughed.'}:{t:'Count the legs, in Formica',m:'formica',at:['po_la0','po_la1','po_la2'].find((q,i)=>!has('po_lc'+i))||'po_mim',d:'Four ants, in a line behind the nursery, west of the palace. Be polite about it.'});
own('antcourt',['antqueen'],async(s,e,old)=>{if(got('antmimic')){if(!has('po_aq')){set('po_aq');await s.say('antqueen',['We have added her to the *sign*. Eleven million, twenty thousand and *four*. She cried. All *eight* eyes.']);await s.say('antqueen',['We would like you to have one of *Us*. She has asked to see the *sky*.']);await s.bug('antqueen',LV(-4,30),{text:'A *YOUNG ANT QUEEN* joined you! She has brought a list, and *forty clipboards*.'});return;}return old();}
  if(num('po_an')>=1){await s.say('antqueen','Behind the *nursery*, just *west* of the palace. Count the *legs*. You will be *polite*.');return;}
  await s.say('antqueen',['We *all* voted. ...One of Us said she had to go wash her legs. She was gone for *hours*. She has a *lot* of legs.','Four of Us are standing behind the *nursery*, just *west* of the palace. You may *count*. You will be *polite*.']);set('po_an',1);follow(s,'antmimic');});
add('formica',{npcs:[...[['c10:leafcutter:bowler','AN ANT',['Six. I count them every *morning*.','She looks at the ant on the end. She looks at the sky. She *whistles*.']],['c10:leafcutter:cap','ANOTHER ANT',['Six legs. That\'s the *usual*, isn\'t it. That\'s what We\'d all say.','*"SHE TAKES OUT THE TRASH,"* he adds, quickly.']],['c10:leafcutter:bonnet','A THIRD ANT',['Six! Same as *everybody*. Same as... everybody. In this *line*.','*"Don\'t look at her too hard,"* she whispers. *"She gets shy."*']]].map(([sprite,name,L],i)=>({id:'po_la'+i,sprite,name,x:LINE[i][0],y:LINE[i][1],dir:'down',label:'Count',light:{r:30,c:'#ffd890'},if:()=>PO()&&num('po_an')>=1&&!got('antmimic'),talk:async s=>{set('po_lc'+i);VIA.k='';await s.say('po_la'+i,L[0],{pic:'bug:leafcutter'});await s.read(L[1]);}})),
  {id:'po_mim',name:'ANT, HONEST',sprite:'big:antmimic',x:LINE[3][0],y:LINE[3][1],dir:'down',label:'Count',light:{r:54,c:'#ffd890'},if:()=>PO()&&num('po_an')>=1&&!got('antmimic'),talk:mimicTalk}]});
async function mimicTalk(s){await s.read('You count. One, two, three, four, five, six, seven... *eight.*');await s.emote('po_mim','sweat',40);s.music(null);await s.say('po_ant','*Six.*',{who:'po_mim'});await s.read('She puts two of them on her head, and wiggles them.');await s.say('po_ant','*Antennae.* I\'m an ant. I do ant things. I love a... *crumb*.',{who:'po_mim'});
  s.face('po_la0','po_mim');s.face('po_la1','po_mim');s.face('po_la2','po_mim');await s.wait(40);await s.say('po_la2','We know, hon.',{pic:'bug:leafcutter'});await s.say('po_la0','You waved at me with *six* of them. You were standing on the other two.',{pic:'bug:leafcutter'});await s.wait(60);await s.say('po_ant','...And I can still do the *trash?*',{who:'po_mim'});await s.say('po_la1','*Please* keep doing the trash.',{pic:'bug:leafcutter'});s.mapMusic();await s.jump('po_mim');
  await s.say('po_ant','OKAY! Ants *fight*, right? I\'ve been practicing! On the *trash cans!*',{who:'po_mim'});await meet(s,'antmimic',{bg:'ant',intro:'She salutes. With *several* arms.',wait:'She practices marching. She\'s got *extra*.',up:'She jumps up, all eight legs at once. "Was that *ant* enough?" It was very ant.',join:'The *ANT MIMIC* joined you! She\'d like to be introduced as an *ant*.',vote:'"*YES*. Signed, an ant." *LATE VOTE* received! There\'s a drawing of a *trash can*.'});}

// ── THE NINTH PLINTH: one of them votes no ──
job('box',{tab:0,name:'Turn in the late votes',show:()=>lateN()>=1,done:()=>has('po_all'),after:'Seven said yes. One said no. The no has been framed.',step:()=>lateN()<8?{t:`Get the late votes (${lateN()} of 8)`,m:'po_hall',at:'pl_nine',d:'There is a slot for them in the Hall of Naps, downstairs at your house.'}:{t:'Put all eight votes in the slot',m:'po_hall',at:'pl_nine',d:'Downstairs at your house. The ninth stand has a slot in the top.'}});
async function ninth(s){if(has('po_all'))return s.read('A slice of toast, in a glass case. There\'s a *bite* out of it. *"TOAST, MORNING 3,653. EATEN. - Fern."*');const n=lateN();if(n<8)return s.read('A ninth stand. It\'s got a slot, and a very hopeful *spider*. *"LATE VOTES HERE. ALL EIGHT, PLEASE."*');
  ROLL.clear();s.bars(true);s.place('player',11,6,'up');s.music(null);s.spawn({id:'cx',sprite:'alien_cmd',x:9,y:6,dir:'right'});await s.wait(20);await s.say('cmd','Your Majesty. I was *passing*. I will read them *out loud*.',{who:'cx'});
  const V=[['titan','YES. IS THERE A LAMP.'],['railworm','YES. SUBJECT TO DELAYS.'],['deathhawk','EEEEE.'],['giantbee','YES. I WAS IN.'],['hisser','YES! ONE, TWO, *YES!*'],['antmimic','YES. SIGNED, AN ANT.'],['triops','YES. WHAT WAS THE QUESTION.']];
  // each of them hops off its plinth to hear its own name
  const home=b=>{const i=COURT.findIndex(c=>c[1]===b);return[P9[i][0],P9[i][1]+1];},off=(b,x,y,then)=>{ROLL.add(b);const h=home(b);s.spawn({id:'v_'+b,sprite:'mini:'+b,x:h[0],y:h[1],dir:'down',solid:false});s.burst('v_'+b,'dust',6);return(async()=>{await s.jump('v_'+b);await s.walk('v_'+b,[x,y]);const e=World.ent('v_'+b);if(e)e.dir=then||(x<11?'right':'left');})();};
  const AT=[[13,6],[13,7],[12,7],[10,7],[9,7],[12,8],[10,8]];
  for(const[i,[b,t]]of V.entries()){s.sfx('stamp');s.burst([11,4],'spark',4,{c:'#f8d048'});off(b,...AT[i]);if(i%3===2||i===6)await s.read(V.slice(i-i%3,i+1).map(([b,t])=>`*${BUGS[b].name}:* "${t}"`).join('\n')+(i===6?'\nThe last one has been folded *very* small.':''));else await s.wait(16);}
  s.music(null);off('tarhawk',17,7,'right');await s.wait(40);await s.read(`*${BUGS.tarhawk.name}:* "*NO.*"`);await s.wait(60);await s.emote('cx','!',40);
  await s.say('cmd','It was *unanimous*. It was unanimous for a whole *week*.',{who:'cx'});await s.read('There\'s something on the back. *"I DIDN\'T READ IT. I JUST DON\'T LIKE FORMS."*');
  if(kingBug()){s.sfx('hop');s.spawn({id:'kx',sprite:'mini:king',x:12,y:5,dir:'left',solid:false});await s.read('King climbs out of your bag. He drags the *no* to the top of the pile, and sits down next to it.');await s.emote('kx','heart',50);}
  await s.say('cmd','...It looks *better*, actually. It looks as if somebody *read* it.',{who:'cx'});s.sfx('chime');s.music('memory');set('po_all');World.refresh();await s.wait(30);
  await s.read('The ninth stand opens. It\'s a slice of *toast*, with a bite out of it. *"TOAST, MORNING 3,653. EATEN. - Fern."*');await s.wait(40);s.sfx('fanfare');await s.give('po_scroll',1,{text:'You got the *ROYAL SCROLL*! It teaches any bug *ALL HAIL*, as often as you like.',desc:false});G.money+=8000;await s.give('growjelly',5,{text:'You got *5× GROW JELLY* and *8000 coins*!',desc:false});addItem('po_vote',-99);tick(s,'box','eight late votes');for(const[b]of[...V,['tarhawk']]){s.burst('v_'+b,'dust',4);s.despawn('v_'+b);ROLL.delete(b);}s.sfx('hop');s.despawn('cx');s.despawn('kx');s.bars(false);s.save();}

// ═════════════ "SORRY WE MISSED YOU": the whole set ═════════════
const SLIPS=[
  {n:'The woods',m:'mossywoods',at:'post2',on:'post2',d:'On a signpost in Mossy Woods.'},
  {n:'The pond',m:'murkypond',on:()=>1,d:'Under the lake weed in Murky Pond.'},
  {n:'The Hollow',m:'hollow',on:()=>1,d:'In a boot. Under a frog.'},
  {n:'The clouds',m:'high',at:[18,9],on:'c4_slip',d:'On a blue door in Way Up High, with no house behind it.'},
  {n:'The Hive',m:'sanctum',at:'amber',on:'c5_slip',d:"In a lump of amber, in the Queen's room."},
  {n:'High tide',m:'ch12_bridge',at:'cmd',on:()=>has('ch06_slip')||has('po_s6'),d:'It was on the old ship. The old ship is all over the desert.'},
  {n:'The desert',m:'abeltent',at:'tablet',on:'c7_true',d:"In stone. In Abel's tent, at Joad's Rest."},
  {n:'The cave',m:'neonrow',at:'cave',on:'c8_slip',d:'On a cave wall, behind a drain, under Mushi City.'},
  {n:'The ants',m:'antoffice',at:'amber',on:'c10_slip',d:'In amber, in the Formica post office.'},
  {n:'The deep',m:'underroot',at:[27,24],on:'c11_slip',d:'In the Underroot.'},
  {n:'The sea',m:'depot',at:[49,4],on:'c12_slip',d:'On the wall at the Depot.'},
  {n:'Your front door',m:'mosswick',on:()=>1,d:'It says SORRY WE MISS YOU. That one counts double.'},
];
const slipList=()=>SLIPS.map(x=>({...x,has:cond(x.on)}));
const slipNext=()=>slipList().find(x=>!x.has);
job('slips',{tab:1,name:'SORRY WE MISSED YOU, the whole set',done:()=>has('po_slipset'),after:'The only YOU WERE IN ever printed.',step(){const n=slipsHad(),x=slipNext();return!has('po_slip0')||!x||has('po_s6ask')&&0?{t:x?'Ask CMD about the slips':'Take the whole set to CMD',m:'ch12_bridge',at:'cmd',d:'CMD, on the ship in the pond. He wrote every one of them.'}:{t:`Find the slips (${n} of 12)`,m:x.m,at:x.at,d:x.d};}});
async function slipWall(s){const n=slipsHad(),x=slipNext();await s.read(has('po_slipset')?'*DELIVERY ATTEMPTS, 419,000,000 YEARS OF.* All twelve. In the middle, in a frame: *"YOU WERE IN."*':`*DELIVERY ATTEMPTS.* ${n} card${n===1?'':'s'}, ${12-n} gap${n===11?'':'s'}. ${x&&has('po_slip0')?`The next gap says *${x.n.toUpperCase()}*. ${x.d}`:'Somebody has drawn around each gap in pencil, very hopefully.'}`);}
own('ch12_bridge',['cmd'],async(s,e,old)=>{const n=slipsHad();if(has('po_slipset')){const c=await s.choose('cmd','Your Majesty.',['The Moon, please','How\'s the mail?','Bye'],{cancel:2});if(c===0)return old();if(c===1)await s.say('cmd',pick([['It is *all delivered*. It is very *echoey* back there now.'],'I printed a second *YOU WERE IN*. I am carrying it around. I am *ready*.',['NAV asks if we can deliver something to a place he *knows*. He does not know any.']]));return;}
  const c=await s.choose('cmd',n===12?'You have them *all?* I had better sit down.':'Your Majesty. The blinker is still on.',['About the slips',n===12?'(Hand them over)':'The Moon, please','Bye'],{cancel:2});if(c===2)return;if(c===1&&n<12)return old();
  if(!has('po_slip0')){set('po_slip0');await s.say('cmd',['You have been *keeping* those? I wrote some of them in *stone*.','There are *twelve*. If you had all twelve, there would be no *gaps*.']);if(!has('po_s6')&&!has('ch06_slip')){set('po_s6');await s.say('cmd','The ship fell into a desert, with everybody on it. I went back for *this*.');await s.give('slip',1,{desc:false});}follow(s,'slips');return;}
  if(!has('ch06_slip')&&!has('po_s6')){set('po_s6');await s.give('slip',1,{desc:false});}
  const m=slipsHad();if(m<12){const x=slipNext();await s.say('cmd',[`*${m}* of *12*. ${m>9?'I have *cleaned my desk* for this.':m>6?'My hand hurts just *looking* at them.':'It is a good start. So was the *planet*.'}`,`The next one: *${x.n}*. ${x.d}`]);for(const[k,at,r]of[['po_slt1',6,['silknet',6]],['po_slt2',9,['growjelly',3]]])if(m>=at&&!has(k)){set(k);await s.say('cmd','This was in the back of the ship. It has your *name* on it. I put it there.');await s.give(...r);}follow(s,'slips');return;}
  s.bars(true);s.music(null);s.place('player',6,8,'left');await s.walk('cmd',[4,8],{speed:14,ghost:true});s.face('cmd','right');await s.read('You put them down on the floor of the bridge. All twelve. In order.');await s.emote('cmd','...',60);await s.say('cmd',['Four hundred and nineteen million years. I knocked on every door there *was*.','There is another kind of card. It is for when somebody is *home*. I only ever had to print *one*.']);
  s.sfx('stamp');await s.read('He gives you a small card. The corners are soft. He\'s been carrying it.');s.sfx('fanfare');await s.read('*YOU WERE IN.*');await s.wait(60);set('po_slipset');await s.give('po_slips',1,{desc:false});await s.say('cmd','There was also something stuck to the *pad*. Since the Jurassic. I thought it was a *dot*.');await goldBug(s,'stamptick',LV(0,30),{nick:'DOT',text:'A *golden STAMP TICK* called *DOT* joined you!'});await s.money(4000);await s.walk('cmd',[3,5],{ghost:true});s.face('cmd','right');tick(s,'slips','the whole set of slips');s.mapMusic();s.bars(false);s.save();
},{id:'po_cmd',sprite:'alien_cmd',x:3,y:5,dir:'right',noturn:true});

// ═════════════ THE SECOND PARCEL ═════════════
const SEABOX=[45,59];
job('parcel',{tab:1,name:'The second parcel',done:()=>has('po_pc_done'),after:'Delivered. The sea has pressed SNOOZE.',step:()=>{const n=num('po_pc');return n<1?{t:'See what is knocking, on the ship',m:'ch12_bridge',at:'eng',d:'There was one parcel left on the ship. It was ticking. Now it is knocking.'}:n===1?{t:'Ask KEEPER FITZ about the sea',m:'lily_light',at:'c2_fitz',d:'Fitz, in the Lilyport lighthouse, has been looking at the sea for sixty years.'}:{t:'Mail it. End of the long pier',m:'lilyport',at:SEABOX,d:'The sea has a mailbox. Nobody has ever mailed it anything.'};}});
own('ch12_bridge',['eng'],async(s,e,old)=>{const n=num('po_pc');if(has('po_pc_done')){await s.read('You tell ENG what was in it.');await s.say('eng','...And it just pressed *SNOOZE?* I\'m going to go check the *tides*. No reason.');return;}if(n>=1){await s.say('eng',n===1?'Try the lighthouse guy. *Fitz*, in *Lilyport*. I just mopped up the puddle.':'The *mailbox*, right? End of the long pier, in Lilyport?');return;}
  await s.emote('eng','!',30);await s.say('eng','You know that *last parcel?* It was ticking. And then it *stopped* ticking.');for(let i=0;i<3;i++){s.sfx('knock');await s.wait(18);}await s.say('eng',['It *does that* now.','It says *2 OF 2*. Number *one* went to the land, a long time ago. It was, um. It was *all of you*.']);s.music(null);await s.wait(50);s.sfx('knock');
  await s.wait(20);await s.say('eng','This one\'s for the *sea*. There\'s a lighthouse guy who knows her. *Fitz*, over in *Lilyport*.');s.mapMusic();await s.give('po_parcel');set('po_pc',1);follow(s,'parcel');
},{id:'po_eng',sprite:'alien_eng',x:6,y:7,dir:'right'});
own('lily_light',['c2_fitz'],async(s,e,old)=>{const n=num('po_pc');if(n<1||has('po_pc_done'))return old();if(n===2)return s.say('c2_fitz','The mailbox. End of the *long pier*, all the way *south*. Watch the step. After the step it\'s all *her*.');
  s.sfx('knock');await s.say('c2_fitz',['For the *sea?* Sixty years I\'ve been waving that lamp at her. I never once got an *answer*.','Her mailbox is at the end of the long pier, all the way *south*. Mail it. Then stand back a little. Then... a little *more*.']);set('po_pc',2);follow(s,'parcel');});
add('lilyport',{objects:[['mailbox',...SEABOX,{id:'po_seabox',if:PO,label:'Look',talk:seaPost}],['po_bigparcel',46,57,{if:()=>SEA.p===1}],['po_clocksea',46,57,{if:()=>SEA.p===2}],['po_clocksea',46,57,{off:true,if:()=>SEA.p===3}]]});
const SEA={p:0};
async function seaPost(s){if(has('po_pc_done'))return s.read('*THE SEA. (PLEASE KNOCK.)* There\'s a wet note sticking out. *"thanks. - the sea"*');if(num('po_pc')<2)return s.read('*THE SEA. (PLEASE KNOCK.)* It has been painted sixty times. It\'s never been *opened*.');
  s.bars(true);s.place('player',47,55,'down');SEA.p=1;World.refresh();s.music(null);addItem('po_parcel',-1);s.sfx('knock');await s.wait(20);s.sfx('knock');await s.read('It\'s too big for the slot. You put it down, and knock. It knocks *back*.');
  await s.pan(46,60,40);await s.read('The sea goes flat. All of it. As far as you can see, it\'s *listening*.');await s.wait(40);s.sfx('bubble');s.spawn({id:'iso',sprite:'big:isopod',x:44,y:57,dir:'right',ghost:true});s.sfx('splash');s.shake(3,20);await s.wait(30);
  await s.say('po_sea','Evening. Bottom of the sea, front desk. Is this the *parcel*, or the *rock?* ...*Never mind* what rock.',{who:'iso'});s.sfx('stamp');for(let i=0;i<5;i++){s.sfx('tick');await s.wait(8);}await s.read('He signs for it, with *all fourteen* legs.');
  s.flash('#ffffff',20);s.sfx('jar');SEA.p=2;World.refresh();await s.wait(30);await s.say('po_sea','Oh. It\'s her *alarm clock*. She said ten more minutes. There weren\'t any *fish* yet.',{who:'iso'});await s.wait(30);s.sfx('alarm');s.shake(8,70);await s.wait(40);s.sfx('rumble');s.shake(10,60);await s.read('It goes off. Every boat in Lilyport goes up by a *foot*. The edge of the world sits up, and looks for its slippers.');
  s.sfx('click');SEA.p=3;World.refresh();await s.wait(30);s.sfx('splash',{v:.4});await s.read('You hit *SNOOZE*. The sea says something into its pillow, and lies down. *Nine more minutes.*');
  await s.read('There\'s a label on the bottom of the clock. *"IF UNDELIVERED, RETURN TO: THE OTHER MOON."*');await s.wait(30);await s.say('po_sea','I never *saw* that. I\'m due some vacation, actually. Eleven thousand *years* of it.',{who:'iso'});
  s.despawn('iso');set('po_pc_done');SEA.p=0;World.refresh();await s.bug('isopod',LV(0,40),{text:'The *GIANT ISOPOD* joined you! He\'s kept the *tie*.'});await s.give('jelly',3,{text:'He brought his own lunch. *3× ROYAL JELLY*. It\'s a little *salty*.',desc:false});await s.camBack();tick(s,'parcel','the second parcel');s.bars(false);s.mapMusic();s.save();}

// ═════════════ WHAT IS A HERO? BY PIP ═════════════
const ASK=[['pig','THE PIG','pigsty','pig','He won a pie contest he was judging.'],['joad','JOAD','joadsrest','joad','Bring a chair.'],['rey','EL REY','domelocker','elrey','Pip wants to know what he is afraid of.'],['winks','DR. WINKS','swattop','ch09_bed','Floor forty. She is asleep. Pip says that is fine, so were you.'],['jesse','JESSE','mosswick','po_jesse','On the green. Leaning on something.']],asked=()=>ASK.filter(a=>has('po_q_'+a[0])).length,needAsk=k=>num('po_pip')===1&&!has('po_q_'+k);
/** Who Pip still needs, and where they are. */
const PIPW={pig:'the *pig*, in Sporeham',joad:'*Joad*, in the desert',rey:'*El Rey*, at the Bug Dome',winks:'*Dr. Winks*, up the big tower in Mushi City',jesse:'*Jesse*, right here in Mosswick'},pipLeft=()=>{const L=ASK.filter(a=>!has('po_q_'+a[0])).map(a=>PIPW[a[0]]);return L.length>2?L.slice(0,2).join(', and ')+', for a start':L.join(', and ');};
const WITHJ='JESSE is right behind you. Stand still, and turn around.';
job('pip',{tab:1,name:"Pip's school project",done:()=>num('po_pip')>=3,after:'It got a B plus. Technically, King is a crustacean.',step:()=>{const n=num('po_pip');if(n<1)return{t:"Help PIP with the project",m:'mosswick',at:'pip',d:'It is called WHAT IS A HERO. It has a lot of glue on it already.'};if(n===1&&asked()<5){const a=ASK.find(a=>!has('po_q_'+a[0]));const r=a[0]==='rey'?elreyAt():{m:a[2],at:a[3]==='ch09_bed'?[4,12]:a[0]==='jesse'&&G.companion==='jesse'?null:a[3]};return{t:`Interview ${a[1]} (${asked()} of 5)`,...r,d:r.at?a[4]:WITHJ};}return n===1?{t:'Take the clipboard back to PIP',m:'mosswick',at:'pip',d:'Five heroes, five answers. One of them is mostly breathing.'}:{t:"Go to Pip's talk, at the school",m:'school',at:'c1_miss',d:'Tell Miss Marrow you are ready. She has a pointing stick.'};}});
own('mosswick',['pip'],async(s,e,old)=>{const n=num('po_pip');if(n>=3){return s.say('pip',pick(['I got a *B PLUS*. Dad put it on the fridge. It\'s so big we can\'t open the *fridge*.','Next it\'s *VOLCANOES*. Do you know any volcanoes?','BISCUIT says hi. She doesn\'t *say* it. She just gets *shiny*.']));}
  if(n<1){await s.say('pip',['I\'ve got to do a *PROJECT*. It\'s called *WHAT IS A HERO*. I have to ask *FIVE* of them.','I said can I ask *YOU*. Miss Marrow said you were *ASLEEP* for most of it.']);if(!await s.yes('pip','Will you be my *RESERCHER?* You get a clipboard.','Yes','Not today'))return s.say('pip','OK. I\'ll just do *VOLCANOES*. I\'ll just make some *UP*.');set('po_pip',1);await s.give('po_notes',1,{desc:false});await s.say('pip',['The *pig*, in Sporeham! *Joad*, in the desert! *El Rey*, at the Bug Dome!','The *sleepy lady*, up the big tower in Mushi City! And *JESSE!* Jesse\'s right *HERE!*']);follow(s,'pip');return;}
  if(n===1&&asked()<5)return s.say('pip',`I need *FIVE!* You still have to ask ${pipLeft()}!`);
  if(n===1){await s.say('pip','You got them *ALL!* Joad\'s one just says *"Mm."* ...That\'s the *BEST ONE*.');addItem('po_notes',-1);set('po_pip',2);await s.say('pip','I\'m on NOW. At *SCHOOL*. Up the road, *NORTHEAST*. Miss Marrow has the *POINTING STICK* out.');follow(s,'pip');return;}
  return s.say('pip','I\'m on in a MINUTE. At SCHOOL, *NORTHEAST*. I\'m not nervous. My *legs* are nervous.');});
const noted=async(s,k,t)=>{s.sfx('stamp',{v:.4});set('po_q_'+k);await s.read(`You write it down: *${t}*`);VIA.k='';if(asked()===5)follow(s,'pip');s.save();};
own('pigsty',['pig'],async(s,e,old)=>{if(!needAsk('pig'))return old();await s.say('pig','A hero! My dear. I am reminded of a *soup*. It was a Tuesday...');await s.fadeOut(16);await s.wait(20);await s.fadeIn(16);await s.say('pig','...and the carrot said *nothing*. And I thought: there. *That* is a hero.');await noted(s,'pig','"A HERO IS A CARROT."');});
own('joadsrest',['joad'],async(s,e,old)=>{if(!needAsk('joad')||num('po_ta')===2)return old();await s.read('You ask Joad what a hero is.');await s.wait(70);await s.read('The wind changes direction.');await s.wait(50);await s.read('Steinbeck lies down. Then he gets up again. It\'s *evening*, briefly.');await s.wait(50);await s.say('joad','Mm.');await noted(s,'joad','"MM."');});
const reyAsk=async(s,e,old)=>{if(!needAsk('rey'))return old();await s.say('elrey',['A HERO? *EL REY* IS A HERO! EL REY EATS *THUNDER!*','EL REY IS AFRAID OF *NOTHING!* THERE IS NO...']);s.sfx('knock');await s.say('po_mama','Tell them about the *hamster*, mijo.');s.music(null);await s.wait(40);await s.emote('elrey','sweat',50);await s.say('elrey',['...*Señor Bolitas*. He lived in a wheel. He never got *anywhere*. And every night he got back *on*.','(You will write that it was a *TIGER*.)']);s.mapMusic();await noted(s,'rey','"A HERO IS A TIGER. IN A WHEEL."');};
own('domearena',['elrey'],reyAsk);own('domelocker',['elrey'],reyAsk);
ownThing('swattop','ch09_bed',3,9,async(s,e,old)=>{if(needAsk('winks')){await s.read('*"What,"* you whisper, *"is a hero?"*');await s.wait(40);const c=await s.choose(null,'She turns over. She\'s holding somebody\'s sleeve. It\'s *yours*.',['Whisper it again','Just sit for a while']);await s.wait(40);await s.say('winks',c?'...Mm. You *stayed*. (She\'s talking to the *whale*.)':'...Whoever gets up... and puts the *cat* out.');await noted(s,'winks',c?'"A HERO IS A WHALE WHO STAYED."':'"A HERO PUTS THE CAT OUT."');return;}if(has('po_mitebed'))return s.read('There\'s a little gray bug on her pillow, eating the sound of the *traffic*. It has left the *birds*.');return old();});
async function jesseAsk(s,w){await s.say('jesse',['A hero? What, *me?* I don\'t know. Somebody who *shows up*.','Not when it\'s *exciting*. On, like, a *Sunday*. In the rain. When there\'s nothing to *see*.'],w);await s.wait(50);await s.say('jesse','...Don\'t write that. Write *"has a cool hat"*.',w);const c=await s.choose(null,'Your pen\'s already moving.',['Write the Sunday thing','Write "has a cool hat"']);await noted(s,'jesse',c?'"HAS A COOL HAT. (AND THE SUNDAY THING.)"':'"SOMEBODY WHO SHOWS UP. ON A SUNDAY."');}
own('school',['c1_miss'],async(s,e,old)=>{if(num('po_pip')!==2)return old();if(!await s.yes('c1_miss','Pip\'s been standing at the front since *nine-thirty*. Ready?','Go on','In a minute'))return;
  s.bars(true);s.place('player',10,5,'left');s.spawn({id:'pz',sprite:'pip',x:5,y:3,dir:'down'});s.spawn({id:'jz',sprite:'jesse',x:8,y:5,dir:'left',solid:false});await s.wait(30);const P=(t,o)=>s.say('pip',t,{who:'pz',...o});
  s.sfx('knock');await P('*WHAT IS A HERO.* By me. Hero one, a pig. A hero is a *CARROT*. Hero two, Joad. *"MM."*');await s.say('c1_ned','WHAT DOES *MM* MEAN?');await P('It means *MM*, NED.');
  await P(['Hero three, EL REY. A *TIGER*. In a *WHEEL*. Hero four was *ASLEEP*. I put a star.','Hero five said somebody who shows up. On a *Sunday*. When it\'s *RAINING*.']);s.face('jz','right');await s.emote('jz','sweat',50);await s.say('jesse','I said the *hat* thing.',{who:'jz'});
  await P('So a hero can\'t get anywhere, and is *ASLEEP*, and comes on SUNDAYS.');await s.say('c1_miss','Pip, that isn\'t anybody.');await s.wait(30);await P('That\'s *EVERYBODY I KNOW*.');s.music(null);await s.wait(90);s.sfx('applause');await s.jump('pz');s.mapMusic();
  await s.say('c1_miss','*B plus.* On page four you wrote that the King is an *insect*.');await P('This is for you, because you didn\'t lose the *PEN*. Her name\'s *BISCUIT*. She wouldn\'t get *OFF*.');
  set('po_pip',3);await goldBug(s,'ladybug',LV(-6,20),{nick:'BISCUIT',text:'A *golden LADYBUG* called *BISCUIT* joined you!'});tick(s,'pip',"Pip's project");s.despawn('pz');s.despawn('jz');s.bars(false);s.save();});

// The blue door in Way Up High still has its card, whatever else happens to that door.
ownThing('high','ch04_door',18,9,async(s,e,old)=>{if(!has('c4_slip')){set('c4_slip');await s.read('There\'s an old yellow card on the blue door. *"SORRY WE MISSED YOU. We left your package with a NEIGHBOR."*');return;}await s.read('*"SORRY WE MISSED YOU."* The date is a hundred years ago. Somebody has *watered* it.');});

// ═════════════ DR. MARSHALL'S BUGDEX ═════════════
const TIERS=[10,25,50,75,100],nextTier=()=>TIERS.find(t=>!has('po_d'+t));
job('dex',{tab:2,get name(){const t=nextTier();return t?`The Bugdex: ${caughtN()} of ${t}`:'The Bugdex';},done:()=>has('po_d100')&&has('po_party'),after:'Dr. Marshall has stopped crying. Mostly.',step:()=>{if(has('po_d100'))return{t:'Go to the green. Act surprised',m:'mosswick',at:[28,26],d:'You are not supposed to know about the cake.'};const t=nextTier()||100,n=caughtN();return{t:n>=t?`Show DR. MARSHALL. You've got ${n}!`:`Catch more kinds of bug (${n} of ${t})`,m:n>=t||!has('po_dx')?'dept':null,at:'marshall',d:n>=t?'He has been polishing his sunglasses since breakfast.':'Dr. Marshall has prizes. He also knows where the missing ones live.'};}});
/** Where does this one live? The honest answer. */
const HINTS={
  cicada:'The *CICADA*. The park has them, in the *trees*. Bring something for your *ears*.',
  isopod:'The *GIANT ISOPOD*. It works for the *sea*. You would have to *mail* the sea something. Ask ENG.',
  igbean:'The *I.G. BEAN*. One was *mailed*. It is at the bottom of the big *sack*, by the bandstand.',
  quietmite:'The *QUIET MITE*. The *school* has been very well behaved this week. I do not *like* it.',
  queenbee:'The *QUEEN BEE*. You cannot catch a queen. You can do her a *favor*.',
  antqueen:'The *ANT QUEEN*. Find them an ant they have *lost*, and they will send you one.',
  pillbug:'The *PILLBUG*. You used to have one. He got *promoted*.'};
/** Some of them never come out: they only bite. The water its page in the Bugdex names, or else where it bites most often (chapters/fishing.js), or null */
function onLine(id){if(typeof WATERS==='undefined'||HINTS[id])return null;const B=`*${BUGS[id].name}*`;
  if(id==='horseshoe'){const n=Fish.kinds(),N=['none','one','two','three','four','five','six','seven'];return{m:'lilyport',t:`The ${B}, under *${mapName('lilyport')}*. It only comes up for someone who has hooked *eight kinds* of bug. ${n<8?`You have *${N[n]}*.`:'You have. Keep casting.'}`};}
  let best=null,k=0,top=0;const home=(BUGS[id].home||'').toUpperCase();for(const w of Object.values(WATERS))for(const q of w.bugs)if(q[0]===id&&cond(q[2])){const v=q[1]/w.bugs.reduce((n,b)=>n+b[1],0)+(home.includes(mapName(FishLog.mapOf(w)).toUpperCase())?1:0);if(v>top){top=v;k=q[1];best=w;}}if(!best)return null;
  const m=FishLog.mapOf(best),at=`*${mapName(m)}*`;return{m,t:`The ${B} does not come out. It *bites*. ${best.bg==='sky'&&best.dry?`Let your crumb down ${best.at||'at the edge'}, at ${at}.`:best.dry?`Put your crumb down a *hole* in the sand, at ${at}.`:`Put your crumb in the *water*, at ${at}.`}${/^high/.test(m)?' You will need a nap.':SMALL.has(m)?' You will need to be *smaller*.':''}${k<3?' Bring a chair. It is *shy*.':''}`};}
function habitat(id){const w=[];for(const m in MAPS){const W=MAPS[m].wild;if(!W||!W.list)continue;for(const l of W.list)if(l[0]===id&&(cond(l[4])||/World\.player/.test(String(l[4])))&&!w.includes(m))w.push(m);}if(w.length)return{m:w[0],t:`The *${BUGS[id].name}* lives at *${mapName(w[0])}*. ${/^high/.test(w[0])?'You will need a nap.':SMALL.has(w[0])?'You will need to be *smaller*.':SPACE.has(w[0])?'You will need a coat.':BUGS[id].type==='AQUATIC'?'In the *shallow* water. You can walk right in.':'In the long grass.'}`};
  const line=onLine(id);if(line)return line;const from=DEX.find(o=>BUGS[o].evo&&BUGS[o].evo[1]===id);if(from)return{t:`The *${BUGS[id].name}*? You do not *find* one. You raise a *${BUGS[from].name}* and wait. ${G.caught[from]?'You have one. It is thinking about it.':''}`};const c=COURT.find(c=>c[1]===id);if(c)return{t:`The *${BUGS[id].name}* is on your *list*, I believe. It missed the vote.`};return{t:HINTS[id]||`The *${BUGS[id].name}*. I do not know where it is. That is my *favorite* kind.`};}
own('dept',['marshall'],async(s,e,old)=>{const n=caughtN(),t=nextTier();
  if(!has('po_dx')){set('po_dx');await s.say('marshall',['Ah! You brought the book. I would like to see it filled in. With them all still walking *around*.','I have *made* prizes. Some of them are still wet.']);follow(s,'dex');}
  if(t&&n>=t){await tier(s,t);return;}
  const gaps=DEX.filter(id=>!G.caught[id]&&BUGS[id]);const c=await s.choose('marshall',t?`*${n}*. The next prize is at *${t}*. I have wrapped it. I have wrapped the *tape*.`:`*${n}*. I look at the photograph every morning.`,['Ask about a missing bug','How are you, Doctor?','Bye'],{cancel:2});
  if(c===0){if(!gaps.length)return s.say('marshall',['*There are no gaps.* Excuse me. I have something in my... skeleton.']);const k=num('po_gap');set('po_gap',k+1);const seen=gaps.filter(id=>BUGS[id].rare!==2&&!COURT.some(c=>c[1]===id)),L=seen.length?seen:gaps;await s.say('marshall',habitat(L[(k*7)%L.length]).t);}
  if(c===1)await s.say('marshall',pick(['I took the sunglasses off. Fern said I had *kind eyes*. I counted them. Two. *Correct*.','I have joined a *choir*. They asked what my range was. I said about two and a half miles.','I bought a bed. I lie in it, and nothing happens for eight hours. It is *wonderful*.','Fern is teaching me jokes. A man walks into a bar. *Ow*. It is a very sad one.']));},{sprite:'doctor',name:'DR. MARSHALL',x:11,y:5,dir:'down'});
async function tier(s,t){s.sfx('fanfare');await s.jump('marshall',1.6);
  if(t===10){await s.say('marshall',['*Ten!* That is one for every finger! ...Yes. *Ten*. That is the usual number.']);await s.give('growjelly',3);await s.say('marshall','It is homemade. I am the only one who knows what is *in* it.');}
  if(t===25){await s.say('marshall',['*Twenty-five!* It is a hat. Well. It is *your hair*. From the pillow. It took a lot of glue.']);await s.gear('hat','bedhead',false);await s.say('marshall','Fern says bugs will come *quietly*. Fern did not say it in a *nice* voice.');}
  if(t===50){await s.say('marshall',['*Fifty.* I once showed you a *tray*. You could only take one. The others kept looking at the *door*.']);const two=['ambush','firefly','strider'].filter(x=>x!==G.flags.starter);await s.read('He puts down the tray. There are two jars on it. He\'s taken the *lids* off.');for(const id of two)await s.bug(id,LV(-6,20),{text:`*${BUGS[id].name}* climbs out, and up your arm, as if you were only *late*.`});await s.say('marshall','There. Nobody left on the tray. I am going to use it for *sandwiches*.');}
  if(t===75){await s.say('marshall',['*Seventy-five!* It is a net. I will not say what it is woven *from*, but I am fine. It grows back.']);await s.give('po_yesnet',5);await s.money(7500);}
  if(t===100){s.music(null);await s.wait(30);await s.say('marshall',['One hundred.','I came a very long way once, to get *one* bug. I had a jar. I had a *form*.','You got a *hundred*, and they all just... went with you.']);await s.emote('marshall','sweat',50);s.mapMusic();await s.say('marshall','Go to the *green*. There is a cake. I am not supposed to tell you that. Act *surprised*.');set('po_d'+t);job_party(s);s.save();return;}
  set('po_d'+t);s.sfx('quest');s.toast(`Next prize at ${nextTier()} kinds`,{life:190});s.save();}
const job_party=s=>{set('po_track','dex');VIA.k='';};

// ═════════════ THE PARTY ═════════════
const GUESTS=[['g_tom','tomi',26,24],['g_rax','rax',27,24],['g_rey','elrey',28,24],['g_iri','iris',29,24],['g_osb','ch09_osbert',30,24],['g_zar','zara',33,24],['g_mrg','margo',34,24],['g_cly','clyde',26,25],['g_bar','barb',27,25],['g_sal','sal',28,25],['g_jes','jesse',28,26],['g_mar','doctor',31,25],['g_fern','nurse',32,25],['g_dee','deet',35,25],['g_nor','nora',33,25],['g_aug','august',34,25],['g_pig','pig',26,26],['g_fel','felix',27,26],['g_pip','pip',31,26],['g_nel','nella',32,26],['g_cmd','alien_cmd',33,26],['g_nav','alien_nav',34,26],['g_eng','alien_eng',35,26],['g_win','winks',26,27],['g_joa','joad',34,27],['g_cam','camel',35,27]].map(g=>[...g,'down']);
async function party(s){if(World.map.id!=='mosswick')return;s.bars(true);s.music(null);const p=World.player;await s.fadeOut(16);const keep=G.companion;if(keep)s.companion(null);for(const f of World.tail||[])f.hidden=true;
  for(const n of World.ents)if(n.def&&n.x>=25&&n.x<=36&&n.y>=24&&n.y<=33)s.hide(n.id);s.place('player',29,28,'up');for(const[id,sprite,x,y,dir]of GUESTS)s.spawn({id,sprite,x,y,dir,solid:false});PARTY.on=true;World.refresh();for(const n of World.ents)if(!n.temp&&n.def&&n.id!=='po_cake'&&n.x>=25&&n.x<=36&&n.y>=24&&n.y<=33)n.hidden=true;await s.pan(30,27,1);await s.fadeIn(20);await s.wait(20);
  await s.say('po_all','^SURPRISE!^');s.sfx('crowd');s.music('party');s.shake(3,20);for(const q of['g_pip','g_jes','g_rey','g_mrg'])s.jump(q);s.burst([30,27],'star',20);await s.jump('player');
  await s.say('jesse','A *hundred*. I helped you catch the first one, with a *jam jar*. It bit me.',{who:'g_jes'});await s.say('joad','Cake.',{who:'g_joa'});await s.say('cmd','I have knocked on a lot of doors. Nobody has ever asked me *in* before.',{who:'g_cmd'});
  s.music(null);await s.walk('g_mar',[30,27],{speed:14,ghost:true});s.face('g_mar','down');await s.say('marshall','There was a fourth jar on my desk. I said it was for *pens*. It was never for pens.',{who:'g_mar'});await s.read('He\'s fixed the crack in it with *gold*. It has air holes, and a door, and a little *mat*.');await s.say('marshall','It is only so he has somewhere to come *back* to.',{who:'g_mar'});
  if(kingBug()){s.sfx('hop');s.spawn({id:'kp',sprite:'mini:king',x:31,y:28,dir:'up',solid:false});await s.jump('kp');await s.read('King walks all the way around the jar. He wipes his feet. *All* of them.');await s.emote('kp','heart',60);
    s.music('party');const c=await s.choose('marshall','I have some gold left over. I could give him a little... he would be very *shiny*.',['Make him shiny','He\'s fine as he is']);const k=kingBug();if(c===0){k.gold=true;(G.goldDex||(G.goldDex={}))[k.id]=true;const kp=World.ent('kp');if(kp)kp.gold=true;s.sfx('shield');s.burst('kp','spark',24,{c:'#f8d048'});await s.read('He looks at himself in the cake knife for a very long time.');}else await s.say('marshall','No. You are right. I will do the *spoon*.');}
  else s.music('party');
  await s.say('po_photo','Everybody *in!* Camel at the *back!* Say *"LARVA!"*');s.face('player','down');for(const g of GUESTS)s.face(g[0],'down');await s.wait(30);s.sfx('click');s.flash('#ffffff',30);await s.wait(40);
  await s.fadeOut(40);s.music(null);await s.read('It goes on until long after dark. At one point the pig *sings*.');set('po_party');PARTY.on=false;for(const g of GUESTS)s.despawn(g[0]);s.despawn('kp');for(const f of World.tail||[])f.hidden=false;if(keep&&keep!=='camel')s.companion(keep);World.refresh();s.heal();await s.camBack(1);await s.fadeIn(40);s.mapMusic();s.bars(false);
  G.money+=10000;await s.give('picnic',5,{text:'There were *leftovers*. *5× PICNIC BASKET*, and *10000 coins*.',desc:false});tick(s,'dex','a hundred kinds of bug');s.save();}
const PARTY={on:false};
add('mosswick',{objects:[['po_cake',29,26,{id:'po_cake',if:()=>PARTY.on}],['balloon',25,26,{if:()=>PARTY.on}],['balloon',36,25,{if:()=>PARTY.on}],['balloon',36,28,{if:()=>PARTY.on}]].filter(o=>OBJ[o[0]])});
async function photoTalk(s){const n=num('po_ph');set('po_ph',n+1);await s.read([['Everybody you know, squashed into one photograph. August is *blinking*. The tent pole in the middle is *El Rey*.'],['Dr. Marshall is at the front. He\'s looking at *all of you*, instead of the camera.'],['There\'s somebody at the back who wasn\'t invited. Nobody can *place* them. They\'re having a great time.'],['King is in the middle, on the cake. He\'s the only one *in focus*.']][n%4]);}
Object.assign(CAST,{po_all:{name:'EVERYBODY',v:1},po_photo:{name:'SOMEBODY WITH A CAMERA',v:1.1}});

// ═════════════ WHERE THE GAPS LIVE ═════════════
// Bugs you once met only in somebody else's team turn up in the wild now. They have heard you're all right.
for(const[m,L]of Object.entries({mosswick:[],mossywoods:[['cocoon',30,34,2],['silkcocoon',32,36,1.5],['leafcutter',34,38,1.5]],murkypond:[['raft',34,38,3],['caddis',32,36,4]],hivemeadow:[['hornet',42,46,3]],antlionpit:[['antlion',44,48,4],['rhino',44,48,2]],wreckage:[['antlion',44,48,3]],undergrass:[['leafcutter',42,46,4]],fungusfarm:[['leafcutter',42,46,5]],moon:[['nullmoth',52,56,2],['stamptick',50,54,2],['redtape',50,54,2],['mimic',52,56,1.5],['beanmoth',50,54,1.5]]})){const W=MAPS[m]&&MAPS[m].wild;if(W&&W.list)for(const l of L)if(BUGS[l[0]])W.list.push([...l,PO]);}

// ═════════════ SMALL THINGS: people who would have been standing about ═════════════
// ── Fern has a day off ──
job('fund',{tab:1,name:"Bandmaster Plum's List",done:()=>FUND.LIST.every(p=>flag('fund_'+p.id)),after:'Every line crossed out. The jar is pickles again.',step:()=>({t:'Put something in the jar on the green',m:'mosswick',at:'c1_plum',d:'A jar, a list, and a whole village that wants a Ferris wheel.'})});
job('fern',{tab:1,name:"Fern's day off",done:()=>has('po_fern'),after:'Nobody died. That is the whole job, really.',step:()=>({t:'Watch the front desk for FERN',m:'dept',at:'fern',d:'Fern has not had a day off in nine years. She has it on a chart.'})});
own('dept',['fern'],async(s,e,old)=>{if(has('po_fern'))return s.say('fern',pick(['I had a *second* day off. I didn\'t like it as much. I missed the *beeping*.','That coffee\'s for you. Don\'t stir it. It\'s had *enough*.',"The *doctor* asked if he can have a day off. I said, from *what?*"]));
  await s.say('fern','Nine years without a day off. I sat *down* once, in March. It was on a *cake*.');if(!await s.yes('fern','Would you watch the desk? I want to go look at a *tree*.','I\'ll do it','Not today'))return s.say('fern','That\'s all right. The tree can wait.');
  s.bars(true);await s.say('fern','Coffee\'s there, bandages are there. If anybody *dies*, there\'s a form.');await s.fadeOut(14);s.hide('fern');s.hide('marshall');s.place('player',15,7,'left');await s.fadeIn(14);s.sfx('door');await s.wait(40);s.sfx('chime',{v:.4});
  const enter=async(sprite)=>{s.sfx('door');s.spawn({id:'pt',sprite,x:10,y:10,dir:'up'});await s.walk('pt',[13,7],{speed:10});s.face('pt','right');},leave=async()=>{await s.walk('pt',[10,10],{speed:7});s.sfx('door');s.despawn('pt');await s.wait(12);};
  await enter('old2');await s.say('wendell','I bowed to the pillbug. That was *Thursday*. I\'m still down here.',{who:'pt'});let c=await s.choose(null,'He\'s folded in half, like a letter.',['Push','Put a cookie on the ceiling','Fold him the other way']);s.sfx(c===0?'crunch':c===1?'boost':'squeak');await s.jump('pt');await s.say('wendell',['*Ooh*. I can put my hat on again.','Is that *oatmeal raisin?* ...Ooh. Hello. I can see your *face*.','Ooh, *nice*. Now I\'m just the *right* kind of wrong.'][c],{who:'pt'});await leave();
  await enter('man5');c=await s.choose(null,'The bandmaster has a trumpet stuck on his *face*. It\'s been there since the *fourth song*.',['Pull','Butter','Ask for a high C']);s.sfx('horn');s.shake(4,14);await s.wait(20);await s.say('c1_plum',['*POP!* That\'s an E flat! I haven\'t hit an E flat in *years!*','Slippery! ...I\'m going to butter the rest of the *band*.','^PAAAARP!^ ...It\'s off! That\'s the best C I\'ve ever *played!*'][c],{who:'pt'});await leave();
  await enter('cat');c=await s.choose(null,'It\'s the cat. It gets up on the desk, and throws up on the *form*.',['Fill out the form','Pet it','Fill out the cat']);await s.read(['NAME: Cat. SYMPTOMS: Cat. The cat signs it with one claw. It\'s mostly *holes*.','It purrs so hard that three jars fall over. That\'s *cured*, probably.','It lets you write "FINE" on it, in pencil.'][c]);await leave();
  s.music(null);await enter('doctor');await s.say('marshall','Hello. I am a *patient*. I have a pain in my... what do people have. *Knees*.',{who:'pt'});await s.say(null,'You ask him how many of them.');await s.wait(40);await s.say('marshall',['*Six.*','...Two. It is *two*. The usual.'],{who:'pt'});c=await s.choose(null,'You\'ve got the bandages out.',['Two bandages','Six bandages']);await s.wait(20);if(c===1){await s.read('You put six on the desk. You don\'t say anything.');await s.wait(50);await s.say('marshall','...You are a very good doctor.',{who:'pt'});}else{await s.say('marshall','Thank you. That is exactly how many I have.',{who:'pt'});await s.wait(30);await s.read('He comes back a minute later and takes *four more*.');}s.mapMusic();await leave();
  s.sfx('door');await s.fadeOut(14);for(const q of['fern','marshall'])s.hide(q,false);s.place('player',13,7,'right');await s.fadeIn(14);await s.say('fern','I looked at the *whole tree*. It goes right up. ...Did anybody die?');await s.say(null,'You show her the form. It has a cat on it.');await s.say('fern','You\'re *hired*.');set('po_fern');await s.give('coffee',5);await s.give('nectar',4,{text:'And from the *good* cupboard: *4× ROYAL NECTAR*!'});tick(s,'fern',"Fern's day off");s.bars(false);s.save();});

// ── The last bit of the Quiet ──
job('mite',{tab:1,name:'Something quiet at the back',done:()=>has('po_mitebed'),after:'It eats the traffic, and leaves the birds.',step:()=>num('po_mt')<1?{t:"It's too quiet at the school",m:'school',at:num('po_mt0')?'po_mitey':'c1_miss',d:'The teacher has not scolded anybody in two days. She does not trust it.'}:{t:'Find it somewhere that needs quiet',m:'swattop',at:[4,12],d:'It eats noise. Who do you know who could use some of that?'}});
{const was=MAPS.school.npcs.find(n=>n.id==='c1_miss').talk;MAPS.school.npcs.find(n=>n.id==='c1_miss').talk=async(s,e)=>{if(!PO()||num('po_pip')===2)return was(s,e);if(num('po_mt')===1&&!has('po_mitebed'))return s.say('c1_miss',['Poor Dr. *Winks* can\'t sleep for the traffic. Top of the big tower, in *Mushi City*.']);if(has('po_mt'))return was(s,e);if(has('po_mt0'))return s.say('c1_miss','It\'s at the *back*. By the coats. There\'s nothing there. It\'s a very *loud* nothing.');set('po_mt0');await s.say('c1_miss',['I haven\'t *scolded* anybody since Tuesday. They just... *sit* there. NED *whispered*.']);await s.wait(20);await s.say('c1_miss','It\'s at the *back*. By the coats. There\'s nothing there. It\'s a very *loud* nothing.');follow(s,'mite');};}
add('school',{npcs:[{id:'po_mitey',name:'  ',sprite:'mini:quietmite',x:14,y:8,dir:'left',label:'...',if:()=>PO()&&num('po_mt')<1,talk:async s=>{s.music(null);const up=World.free(14,7,null,'up');await sight(s,14,7,26);if(up){await s.walk('po_mitey',[14,7],{speed:20,ghost:true});await s.face('po_mitey','left');}await s.read('There\'s something small and gray under the coats.');await s.wait(20);await s.read('Your shoes stop making a noise.');await s.wait(40);const c=await s.choose(null,'It\'s eating the squeak off the *radiator*. It looks thin.',['Say hello','Say nothing']);if(c===0){await s.read('You say "       ".');await s.wait(50);await s.read('It burps. It comes out in *your voice*. *"Hello."*');}else await s.read('It looks up. It hasn\'t had any *nothing* in a long time. It has seconds.');
  await s.wait(30);await s.read(['The rest went home when the big Quiet did. This one was having its *lunch*.','It gets into your sleeve. Your sleeve stops *rustling*.']);set('po_mt',1);World.refresh();s.mapMusic();s.sfx('chime',{v:.3});await s.camBack(20);await s.say('c1_ned','MISS MARROW! I CAN HEAR MY *SHOES!*');await s.say('c1_miss',['Oh, *thank* you. Poor Dr. *Winks* can\'t sleep for the traffic. Top of the big tower, in *Mushi City*.']);follow(s,'mite');s.save();}}]});
const bedWas=(()=>{const o=MAPS.swattop.objects.find(o=>o[0]==='ch09_bed'&&o[1]===3);return o&&o[3]&&o[3].talk;})();
if(bedWas)MAPS.swattop.objects.find(o=>o[0]==='ch09_bed'&&o[1]===3)[3].talk=async(s,o)=>{if(!PO()||num('po_mt')!==1||has('po_mitebed'))return bedWas(s,o);if(!await s.yes(null,'There\'s a car alarm going, forty floors down. Something in your sleeve has *smelled* it.','Let it out','Not yet'))return;s.music(null);s.spawn({id:'mt',sprite:'mini:quietmite',x:5,y:11,dir:'up',solid:false,zoff:60});await s.walk('mt',[5,9],{speed:20,ghost:true});await s.read('It eats the car alarm. It eats the elevator. It eats *somebody else\'s party*.');await s.wait(40);await s.read('It gets to the birds, and looks at them for a while.');await s.wait(50);await s.read('It leaves the birds.');await s.wait(60);await s.say('winks','...Mm. *There* you are.',{mood:'sleep'});await s.wait(30);set('po_mitebed');s.despawn('mt');await s.read('Something small and gray sits down on your shoe. There were *two* of them in there.');await s.bug('quietmite',LV(-4,30),{text:'A *QUIET MITE* joined you! It says "         ".'});tick(s,'mite','the quietest patient');s.mapMusic();s.save();};

defObj('po_bedmite',{w:1,h:1,solid:false,draw(g,x,y,t){g.drawImage(BugArt.mini('quietmite','left',(t>>5)&1),x,y-16,16,16);}});
add('swattop',{objects:[['po_bedmite',5,9,{z:14,if:()=>PO()&&has('po_mitebed')}]]});
// ── Forty floors, and no job ──
// ── FORTY FLOORS ── the slide, for real. You steer, the building goes past, and the duck takes the lift.
{const{PW,PH,art}=Arcade,FH=96,FL=40,END=FH*FL,PY=58,HALF=27,EDGE=20,SOCKS=['#e8483c','#3878d8','#48a850','#f8f4e8'];
  const mid=z=>{const k=clamp(z/260,0,1)*clamp((END-z)/200,0,1);return PW/2+k*(46*Math.sin(z*.0105)+12*Math.sin(z*.027));},lean=z=>(mid(z+3)-mid(z-3))/6,curl=z=>mid(z+6)-2*mid(z)+mid(z-6);
  // what is lying about on the way down: rows of odd socks on one side, office things on the other
  const course=()=>{const L=[];let side=1;for(let z=300,i=0;z<END-260;z+=150,i++){const h=hash2(i,7);if(h>.38)side=-side;
      if(i%5===4){L.push({k:'thing',v:i%4,z:z+30,u:-19},{k:'thing',v:(i+1)%4,z:z+30,u:19});for(let j=0;j<5;j++)L.push({k:'sock',v:(i+j)%4,z:z-18+j*22,u:0});}
      else{L.push({k:'thing',v:(i*7)%4,z:z+34,u:-side*11,roll:i>12&&i%3===0?1:0});for(let j=0;j<5;j++)L.push({k:'sock',v:(i+j)%4,z:z-10+j*20,u:side*(9+Math.sin(j)*5)});}}
    return L;};
  const sock=v=>art('po_sock'+v,13,14,p=>{const r=ramp(SOCKS[v]);p.poly([[3,1],[9,1],[9,8],[12,10],[12,12],[6,12],[3,8]],r[2]);p.rect(3,1,6,2,'#fffbe8');p.rect(3,5,6,1,v===3?'#e8483c':'#fffbe8');p.rect(3,8,7,1,v===3?'#e8483c':'#fffbe8');p.outline();});
  const thing=v=>art('po_thing'+v,24,26,[p=>{const m=ramp('#4870c0');p.rect(11,14,2,7,'#5a6078');p.limb([[5,23],[12,20],[19,23]],1.2,1.2,ramp('#5a6078'));p.grect(5,2,14,9,m,{r:2});p.grect(4,11,16,4,m,{r:1});p.outline();},
    p=>{const m=ramp('#c89858');p.grect(3,8,18,15,m);p.rect(3,8,18,2,m[4]);p.rect(11,8,2,15,'#e8d8b0');p.rect(6,3,12,5,'#f8f4e8');p.rect(7,1,10,2,'#e0dcc8');p.rect(8,5,7,1,'#8890a8');p.outline();},
    p=>{const m=ramp('#8c98ac');p.grect(5,2,14,22,m);for(let i=0;i<3;i++){p.rect(6,4+i*7,12,5,m[3]);p.rect(10,6+i*7,4,1,m[0]);}p.outline();},
    p=>{const m=ramp('#48a068');p.ell(12,7,9,6,m[2]);p.ell(9,5,4,3,m[4]);p.ell(16,8,4,3,m[1]);p.poly([[6,13],[18,13],[16,24],[8,24]],'#c0603c');p.rect(6,13,12,2,'#e08858');p.outline();}][v]);
  // forty floors of what was SWATCO. Real furniture, plants where the meetings were.
  const WALL=['#b8c4dc','#c8b8d8','#b0d0c8','#dcc8b0','#b8c8a8','#d8b8b8'],STUFF=[['copier','plant_corp'],['server_rack','lamp_floor'],['vending_coffee','stool'],['aquarium','plant_pot'],['cafe_table','lamp_floor'],['ch09_fax','filing_cabinet'],['sofa_corp','plant_corp'],['coffee_mountain','chair'],['terrarium','bookcase'],['desk_winks','plant_pot']];
  const NOTE={39:['bed','plant_corp'],36:['ch09_picnic'],28:['arcade','lamp_floor'],22:['aquarium','aquarium'],15:['ch09_decks'],11:['pill_bottle_pile','plant_pot'],6:['sofa_corp']};
  const put=(q,name,x,y)=>{const d=OBJ[name];if(!d||d.draw)return 0;try{const im=objArt(d,{o:{},seed:1},0);q.drawImage(im,Math.round(x-im.width/2),y-im.height);return im.width;}catch(e){return 0;}};
  const floors=[];
  const floor=n=>floors[n]||(floors[n]=(()=>{const c=makeCanvas(PW,FH),q=c.getContext('2d'),w=WALL[(n*5)%6],r=ramp(w);q.fillStyle=r[2];q.fillRect(0,0,PW,FH);q.fillStyle=r[3];for(let x=0;x<PW;x+=24)q.fillRect(x,0,1,FH);q.fillStyle=r[1];q.fillRect(0,FH-22,PW,2);
      for(let i=0;i<3;i++){const x=14+i*88;q.fillStyle='#3c4868';q.fillRect(x,18,36,30);q.fillStyle=mixHex('#ffd8a0','#78b8f0',n/40);q.fillRect(x+2,20,32,26);q.fillStyle='rgba(255,255,255,.45)';q.fillRect(x+2,20,32,3);q.fillStyle='#3c4868';q.fillRect(x+17,20,2,26);const hh=(n-4)*.5;if(n<30){q.fillStyle='#5868a0';q.fillRect(x+2,46-Math.min(18,(30-n)*.7),9,Math.min(18,(30-n)*.7));q.fillRect(x+22,46-Math.min(12,(30-n)*.5),8,Math.min(12,(30-n)*.5));}}
      q.fillStyle='#4a4668';q.fillRect(0,FH-8,PW,8);q.fillStyle='#8a84ac';q.fillRect(0,FH-8,PW,2);q.fillStyle='#2c2a44';q.fillRect(0,0,PW,2);
      const cx=mid((FL-n+.6)*FH),left=cx>PW/2,S=NOTE[n]||STUFF[(n*3)%STUFF.length],x0=left?26:PW-26;if(!lift(n))S.forEach((s,i)=>put(q,s,x0+(left?1:-1)*i*34,FH-7));
      if(n>1){const px=left?PW-30:6;q.fillStyle='#2c3050';q.fillRect(px,54,24,14);q.fillStyle='#f8d048';q.fillRect(px+1,55,22,12);q.fillStyle='#2c3050';q.font='8px "Press Start 2P"';q.textBaseline='alphabetic';q.fillText(String(n),px+(n>9?4:8),66);}
      return c;})());
  const lift=n=>n%9===8; // 35, 26, 17, 8 ... whatever you do, it is always just getting in
  const WHO={40:['boss','Zzz'],31:['man3','MY DESK!'],24:['clerk','OH!'],19:['old1','MORNING!'],13:['guard9','NO RUNN...'],4:['kid2','AGAIN!']};
  const chute=(g,z0)=>{for(let y=0;y<PH;y+=2){const z=z0+y-PY;if(z<-6||z>END-30)continue;const c=Math.round(mid(z)),b=((z/2|0)%26)<1;g.fillStyle='rgba(20,16,44,.30)';g.fillRect(c-HALF+5,y+4,HALF*2+2,2);g.fillStyle='#6a3a08';g.fillRect(c-HALF-1,y,HALF*2+2,2);g.fillStyle='#fff0a8';g.fillRect(c-HALF,y,3,2);g.fillStyle='#d88c18';g.fillRect(c-HALF+3,y,HALF*2-6,2);g.fillStyle=b?'#e8a828':'#f8c838';g.fillRect(c-HALF+7,y,HALF*2-14,2);g.fillStyle=b?'#f0b838':'#ffe070';g.fillRect(c-9,y,14,2);g.fillStyle='#fff0a8';g.fillRect(c+HALF-3,y,3,2);}};
  let duck=null;const duckIm=()=>duck||(duck=OBJ.ch02_duck?objArt(OBJ.ch02_duck,{o:{},seed:0},0):BugArt.mini('strider','down',0));
  const liftAt=(g,n,y,t)=>{const left=mid((FL-n+.6)*FH)>PW/2,x=left?14:PW-46,o=clamp((190-y)/50,0,1);g.fillStyle='#3a4058';g.fillRect(x-3,y+44,38,FH-51);g.fillStyle='#fff4d0';g.fillRect(x,y+48,32,FH-55);g.fillStyle='#e8d8a8';g.fillRect(x,y+FH-14,32,6);const im=duckIm();if(o>.2)g.drawImage(im,x+4,y+FH-9-im.height);g.fillStyle='#98a4bc';const w=Math.round(16*(1-o));g.fillRect(x,y+48,w,FH-55);g.fillRect(x+32-w,y+48,w,FH-55);g.fillStyle='#12141f';g.fillRect(x+8,y+36,16,7);g.fillStyle='#f86048';for(let i=0;i<3;i++)g.fillRect(x+11+i*4,y+39+(t>>3)%2,2,2);};
  let tr=[];
  const rider=(g,x,y,rot,t,o={})=>{g.save();g.translate(Math.round(x),Math.round(y));g.rotate(rot);Chars.draw(g,G.sprite||'player',0,10,'down',(t>>3)%2?1:0,{t});g.restore();if(o.wind)for(let i=0;i<3;i++){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(Math.round(x-9+i*9),Math.round(y-26-((t*3+i*9)%14)),1,7);}};
  Arcade.register('po_ride',{
    title:'FORTY FLOORS',sub:'Hands and feet wherever you like.',won:'SPLASH',music:'regatta',good:1500,max:3000,per:10,
    howto:[{name:'Steer',keys:['left','right'],touch:'hold and drag',pic(g,t){g.fillStyle='#b8c4dc';g.fillRect(0,0,100,64);chute2(g,t);rider(g,50+Math.sin(t*.05)*17,34,Math.sin(t*.05)*.3,t);}},
      {name:'Lost socks',keys:[],touch:'Lots in a row are worth more.',pic(g,t){g.fillStyle='#c8b8d8';g.fillRect(0,0,100,64);chute2(g,t);for(let i=0;i<4;i++)g.drawImage(sock(i),44+(i%2)*4,(i*18-t*.8%18+72)%72-8);}},
      {name:'Office things',keys:[],touch:'Go around. They live here.',pic(g,t){g.fillStyle='#b0d0c8';g.fillRect(0,0,100,64);chute2(g,t);for(let i=0;i<2;i++)g.drawImage(thing(i),i?56:30,60-((t*.8+i*50)%100));}}],
    warm(){const j=[];for(let n=40;n>0;n--)j.push(()=>floor(n));for(let i=0;i<4;i++)j.push(()=>sock(i),()=>thing(i));return j;},
    setup(){this.items=course();this.z=0;this.u=0;this.uv=0;this.got=0;this.top=0;this.said={};this.wait=40;tr=[];},
    start(){this.banner('FLOOR FORTY','Hold on. Or do not.');Sfx('fall');},
    retry(){this.z=Math.max(0,this.z-160);this.u=this.uv=0;for(const o of this.items)if(o.k==='thing'&&o.z<this.z+190&&o.z>this.z-20)o.hit=99;},
    again(){this.z=Math.max(0,this.z-300);this.retry();},sect(){return'floor '+Math.max(1,FL-Math.floor(this.z/FH));},progress(){return this.z/END;},
    lost:{title:'STUCK ON THE WAY',who:'old1',lines:['"It happens to everybody, dear. Watch the fern."','"You\'re in the filing now. Have a mint."','"The duck didn\'t have any trouble."']},
    stats(){return[['Lost socks',this.got],['Longest run',this.topChain],['Top speed',Math.round(this.top*11)+' mph']];},
    step(){if(this.wait>0){this.wait--;return;}
      const v=(2.5+1.6*clamp(this.z/2200,0,1))*this.slow*clamp(this.z/60+.35,0,1);this.top=Math.max(this.top,v);this.z+=v;
      let s=(Input.held('right')?1:0)-(Input.held('left')?1:0);if(!s&&this.aim)s=clamp((this.aim.x-mid(this.z)-this.u)/7,-1,1);
      this.uv=(this.uv+s*.46-curl(this.z)*v*.15)*.86;this.u+=this.uv;if(Math.abs(this.u)>EDGE){if(Math.abs(this.uv)>1.1&&this.clk%5===0)this.burst(mid(this.z)+this.u,PY+6,3,{c:['#fff0a8','#f8d048'],v:1.2,life:14});this.u=clamp(this.u,-EDGE,EDGE);this.uv*=-.2;}
      tr.unshift([mid(this.z)+this.u,this.z]);if(tr.length>26)tr.pop();
      for(const o of this.items){if(o.hit){o.hit++;continue;}if(o.z>this.z+30||o.z<this.z-24)continue;const du=Math.abs(this.ou(o)-this.u),dz=Math.abs(o.z-this.z-4);
        if(o.k==='sock'){if(dz<12&&du<14){o.hit=1;o.gone=true;this.got++;this.link();this.gain(10,mid(o.z)+o.u,PY-6,SOCKS[o.v]);Sfx('coin',{r:1+Math.min(12,this.chain%this.per)*.05,v:.5});this.burst(mid(o.z)+o.u,PY,4,{c:[SOCKS[o.v],'#fff'],v:1.4,life:16});}}
        else if(dz<8&&du<11){if(this.hurt(mid(this.z)+this.u,PY,['OOF!','SORRY!','EXCUSE ME!','FILED!'][o.v])){o.hit=1;o.side=Math.sign(this.ou(o)-this.u)||1;this.uv-=o.side*2.4;}}}
      const n=FL-Math.floor((this.z+70)/FH);if(lift(n)&&!this.said[n]){this.said[n]=1;Sfx('ding',{v:.5});}
      if(this.z>END-40)this.win();},
    hud(){if(this.mode!=='play')return;for(const k in WHO){const n=+k,y=(FL-n)*FH-this.z+PY;if(y<-50||y>PH-36)continue;const left=mid((FL-n+.6)*FH)>PW/2,w=textW(WHO[n][1],18,'bold')+18,x=clamp((left?(n===40?34:60):PW-60)*2-w/2,6,GW-6-w),yy=Math.max(74,(y+FH-50)*2);cutRect(x-2,yy-2,w+4,28,'#1c2030',4);cutRect(x,yy,w,24,'#fff',3);X.fillStyle='#1c2030';X.fillRect(x+w/2-5,yy+26,10,3);X.fillStyle='#fff';X.fillRect(x+w/2-3,yy+22,6,6);T(WHO[n][1],x+w/2,yy+18,18,INK,'center','bold');}},
    ou(o){return o.roll?o.u*Math.cos((this.clk+o.z)*.045)*1.3:o.u;},
    outro(n){if(n===1){Sfx('whoosh');this.sock0=this.got;}if(n===40){Sfx('splash');Fx.shake(8,20);this.burst(150,150,40,{c:['#c8ecf8','#78c0f0','#fff'],v:4,g:.12,life:44,ang:-1.57,fan:1.2});}if(n===96)Sfx('honk',{r:1.7,v:.5});return n>190;},
    paint(g){const t=this.clk;if(this.mode==='outro'||this.mode==='tally')return this.pool(g,this.mode==='tally'?200:this.mt,t);
      const z=this.z,f0=Math.floor((z-PY)/FH);for(let f=f0;f<=f0+3;f++){const n=FL-f,y=Math.round(f*FH-z+PY);if(n>FL||n<1){g.fillStyle=n>FL?'#78b8f0':'#4a4668';g.fillRect(0,y,PW,FH);if(n>FL){g.fillStyle='#fff';g.fillRect(24,y+50,34,7);g.fillRect(32,y+45,18,6);g.fillRect(170,y+30,40,8);g.fillStyle='#4a4668';g.fillRect(0,y+FH-6,PW,6);}continue;}
          g.drawImage(floor(n),0,y);if(lift(n))liftAt(g,n,y,t);const w=WHO[n];if(w){const left=mid((f+.6)*FH)>PW/2,x=left?46:PW-46;if(w[0]==='boss')put(g,'ch09_bed',left?34:PW-34,y+FH-7);else Chars.draw(g,CAST[w[0]]&&CAST[w[0]].sprite||w[0],x+(left?14:-14),y+FH-8,left?'right':'left',0,{t});}}
      chute(g,z);
      const L=this.items.filter(o=>o.z>z-90&&o.z<z+PH-PY+20&&!o.gone).sort((a,b)=>a.z-b.z);let me=false;const draw=()=>{me=true;if(this.inv>0&&(this.inv>>2)&1)return;const q=tr[14];if(q){const b=G.party[0];if(b)g.drawImage(BugArt.mini(b.id,'down',(t>>3)&1),Math.round(q[0]-10),Math.round(q[1]-z+PY-14));}rider(g,mid(z)+this.u,PY,clamp(lean(z)*-.35+this.uv*.09,-.6,.6),t,{wind:this.mode==='play'&&!this.wait});};
      for(const o of L){if(!me&&o.z>z)draw();const im=o.k==='sock'?sock(o.v):thing(o.v),k=o.k==='thing'&&o.hit&&o.hit<60?o.hit:0;if(o.hit>=60&&o.k==='thing')continue;const x=mid(o.z)+this.ou(o)+(k?o.side*k*2.4:0),y=o.z-z+PY-(k?Math.sin(k/22)*26:0);if(k){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(k*.16*o.side);g.drawImage(im,-im.width/2|0,-im.height/2|0);g.restore();}
        else{if(o.k==='thing'){g.fillStyle='rgba(90,40,0,.35)';g.fillRect(Math.round(x)-9,Math.round(y)+8,18,4);}g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height/2-(o.k==='sock'?Math.sin((t+o.z)*.12)*1.5:4)));}}
      if(!me)draw();
      if(z>END-420){const y=END-z+PY;const wy=Math.round(y)-14;g.fillStyle='#e8ecf4';g.fillRect(0,wy-4,PW,4);g.fillStyle='#3888c8';g.fillRect(0,wy,PW,PH);g.fillStyle='#58a8e0';g.fillRect(0,wy+7,PW,PH);g.fillStyle='#b8e4f8';for(let i=0;i<22;i++)g.fillRect((i*53+t/3|0)%PW,wy+10+(i*23)%150,i%3?12:7,1);}},
    // the bottom: out of the wall, through the air, into the fountain. The duck is already here.
    pool(g,n,t){g.fillStyle='#c4cce0';g.fillRect(0,0,PW,PH);g.fillStyle='#d4dcec';for(let y=0;y<PH;y+=24)for(let x=(y/24%2)*24;x<PW;x+=48)g.fillRect(x,y,24,24);g.fillStyle='#8c90b4';g.fillRect(0,0,PW,58);g.fillStyle='#a4a8c8';for(let x=0;x<PW;x+=30)g.fillRect(x,0,1,56);g.fillStyle='#5c5c84';g.fillRect(0,56,PW,4);
      put(g,'plant_corp',22,76);put(g,'plant_corp',220,76);const cy=150;g.fillStyle='#3c4468';g.beginPath();g.ellipse(PW/2,cy,104,50,0,0,7);g.fill();g.fillStyle='#e8ecf4';g.beginPath();g.ellipse(PW/2,cy-2,102,48,0,0,7);g.fill();g.fillStyle='#3888c8';g.beginPath();g.ellipse(PW/2,cy,94,41,0,0,7);g.fill();g.fillStyle='#58a8e0';g.beginPath();g.ellipse(PW/2,cy+3,88,36,0,0,7);g.fill();
      g.fillStyle='#b8e4f8';for(let i=0;i<9;i++){const x=PW/2-70+(i*37)%140;g.fillRect(Math.round(x+Math.sin(t*.04+i)*3),cy-22+(i*11)%48,12,1);}
      if(n>40){const r=(n-40)*1.4;g.strokeStyle='rgba(255,255,255,'+clamp(1-r/80,0,1)+')';g.lineWidth=1;for(const k of[0,12])if(r>k){g.beginPath();g.ellipse(132,cy+6,Math.min(80,r-k+4),Math.min(32,(r-k+4)*.4),0,0,7);g.stroke();}}
      const y=ramp('#f8c838');g.fillStyle='#6a3a08';g.fillRect(17,12,60,32);g.fillStyle=y[2];g.fillRect(19,14,56,28);g.fillStyle='#2b1c28';g.fillRect(25,18,44,20);g.fillStyle=y[4];g.fillRect(19,14,56,3);
      const im=duckIm();g.drawImage(im,186,cy-46-im.height/2+(n>96&&n<112?-2:0));
      for(let i=0;i<Math.min(9,this.got/8|0);i++)if(n>44+i*4)g.drawImage(sock(i%4),Math.round(i%2?166+(i*37)%44-(i%4)*2:44+(i*29)%50),Math.round(cy-20+(i*13)%34+Math.sin(t*.07+i)*1.5));
      if(n<40){const k=n/40,x=lerp(50,132,k),yy=lerp(30,cy,k)-Math.sin(k*Math.PI)*34;rider(g,x,yy,k*6.28,t);}else{const b=Math.sin(t*.08)*1.5,o=G.party[0];g.save();g.beginPath();g.rect(110,cy-44,44,48);g.clip();rider(g,132,cy+b+(n<60?(60-n)*.6:0),0,t);g.restore();g.fillStyle='#b8e4f8';g.fillRect(120,Math.round(cy+3),25,2);if(o&&n>70)g.drawImage(BugArt.mini(o.id,'left',(t>>3)&1),146,Math.round(cy+4-b));}},
  });
  function chute2(g,t){for(let y=0;y<64;y+=2){const b=((y+t*.8)/2|0)%16<1;g.fillStyle='#6a3a08';g.fillRect(21,y,58,2);g.fillStyle='#fff0a8';g.fillRect(22,y,56,2);g.fillStyle='#d88c18';g.fillRect(25,y,50,2);g.fillStyle=b?'#e8a828':'#f8c838';g.fillRect(29,y,42,2);}}
}
const TOWER=[['A slide. All forty floors',{n:'THE SLIDE',o:'po_slide'}],['A library you can shout in',{n:'THE LOUD LIBRARY',o:'po_shoutshelf'}],['Somewhere to sit',{n:'SOMEWHERE TO SIT',o:'sofa_corp'}]],built=()=>num('po_tw')>0&&DAY()>num('po_twd');
job('tower',{tab:1,name:'Forty floors, no job',done:()=>has('po_twdone'),after:'The line goes around the block. Nobody in it is in a hurry.',step:()=>num('po_tw')<1?{t:'Find something for the tower to do',m:'swatlobby',at:'recep9',d:'Forty floors, nine elevators, and nothing to do. There is a suggestion box.'}:built()?{t:'See what they did with the tower',m:'swatlobby',at:has('po_twin')?[[4,13],[3,12],[3,13]][num('po_tw')-1]:'recep9',d:'It took one night. Ants did it.'}:{t:'Sleep on it. The ants need one night',m:'swatlobby',at:'recep9',d:'There is a sofa in the lobby. It is the good one.'}});
/** One night on the good sofa, so nobody has to fly home and back to watch paint dry. */
async function sofaNight(s){if(!await s.yes('recep9','You can wait on the *sofa*. That\'s the good one. People have been *lost* in it.','Take the sofa','I\'ll come back'))return;
  await s.fadeOut(24);s.music(null);s.place('player',4,23,'down');World.player.flat=true;World.player.py-=19;World.player.px-=7;await sight(s,4,22,1);await s.fadeIn(24);await s.read('It\'s a *SWATCO* sofa. You get as far as "I\'ll just put my feet u');await s.fadeOut(50);
  for(let i=0;i<12;i++){s.sfx(['knock','clang','thud'][i%3],{v:.3,r:1.5+(i%4)*.15});await s.wait(i<8?9:5);}await s.wait(30);await s.read(['Hammering. Sawing. An argument about a *ruler*. Then somebody small puts a blanket on you.']);newDay();s.heal();World.player.flat=false;s.place('player',11,23,'up');await s.camBack(1);set('po_twin');VIA.k='';World.refresh();await s.fadeIn(30);s.mapMusic();
  await s.say('recep9','You\'ve been asleep for *eleven hours*. I didn\'t want to wake you. You\'re sort of *famous* for it.');s.sfx('fanfare');await sight(s,4,12,40);await s.wait(50);await s.camBack(30);await s.say('recep9',['It\'s *open!* There\'s a man here in his *swimming trunks!*','You go first. It\'s got your *name* on it. I can\'t get it off.']);s.save();}
own('swatlobby',['recep9'],async(s,e,old)=>{if(num('po_hi')===2&&!got('hisser'))return old();const k=num('po_tw');if(k<1){await s.say('recep9','Forty floors. The boss is asleep, the board\'s gone *fishing*, and I\'ve still got the *phones*.');const c=await s.choose('recep9','There\'s one card in the suggestion box. It says *"nap?"* What would *you* do with a tower?',[...TOWER.map(t=>t[0]),'Let me think']);if(c>2)return s.say('recep9','Take your time. I\'ve got *forty floors* of it.');set('po_tw',c+1);set('po_twd',DAY());await s.say('recep9','...*Ooh*. Do you know any builders? Small ones? *Very* fast?');s.sfx('phone');await s.wait(30);await s.read('The ants say *one night*. They\'d like to know if *last* night is any good.');follow(s,'tower');s.save();await sofaNight(s);return;}
  if(!built()){await s.say('recep9','I can hear *tiny hammering*. They said *tomorrow*. They said it like it was an insult.');await sofaNight(s);return;}if(!has('po_twdone')){set('po_twin');VIA.k='';await s.say('recep9',['It\'s *open!* There\'s a man here in his *swimming trunks!*','You go first. It\'s got your *name* on it. I can\'t get it off.']);}else{if(num('po_twd2')!==DAY()){set('po_twd2',DAY());await s.say('recep9',pick(['The phones are ringing and it\'s all people having a *nice time*.','Line two is a *different* cockroach. He just wanted to say *great job*.']));return;}
    const o=[0,1,2].filter(i=>i!==num('po_tw')-1),c=await s.choose('recep9','The ants are still around. They\'re *bored*. Should it be something else?',[...o.map(i=>TOWER[i][0]),'Leave it'],{cancel:2});if(c===2)return s.say('recep9','They\'ll be *crushed*. They\'ll be fine. They\'re very strong.');
    await s.fadeOut(8);for(let i=0;i<7;i++){s.sfx(i%2?'knock':'clang',{v:.3,r:1.6});await s.wait(5);}set('po_tw',o[c]+1);World.refresh();await s.fadeIn(8);await s.say('recep9','Done. They did it while you were *asking*.');s.save();}});
add('swatlobby',{objects:[['po_slide',3,11,{if:()=>PO()&&num('po_tw')===1&&built(),label:'Slide!',talk:rideSlide}],['po_shoutshelf',2,11,{if:()=>PO()&&num('po_tw')===2&&built(),label:'Borrow one',talk:shoutBook}],['po_shoutshelf',5,11,{if:()=>PO()&&num('po_tw')===2&&built(),label:'Borrow one',talk:shoutBook}],...[[2,12],[5,12],[18,12]].map(([x,y])=>['sofa_corp',x,y,{color:'#c86858',if:()=>PO()&&num('po_tw')===3&&built(),label:'Sit',talk:sitDown}]),['po_chalk',9,22,{if:()=>PO()&&built(),label:'Read',talk:s=>s.read(['*WELCOME TO '+TOWER[num('po_tw')-1][1].n+'.* Forty floors. No meetings. Please *do* touch.'])}]],
  npcs:[{id:'po_tw1',name:'MAN IN TRUNKS',sprite:'man3',x:17,y:21,dir:'left',if:()=>PO()&&built(),talk:s=>s.say('po_tw1',['I used to work on floor thirty-one. I did *spreadsheets*.','I used to work on thirty-one. I\'ve just been past it at *forty miles an hour*. It looked *great*.'][num('po_tw')===1?1:0])},{id:'po_tw2',name:'SOMEBODY\'S GRANDMA',sprite:'old1',x:6,y:21,dir:'right',if:()=>PO()&&built(),talk:s=>s.say('po_tw2',['Nine rides. I only came in for a *stamp*.','WHAT? OH. YES. IT\'S A *VERY GOOD ONE*. THE BUTLER DID IT.','I\'ve sat on that one, that one and *that* one.'][num('po_tw')-1])}]});
const twDone=async s=>{if(has('po_twdone'))return;set('po_twdone');await s.wait(20);await s.read('Upstairs, somebody turns over in bed and *smiles*. The whole building feels it.');await s.give('growjelly',4,{text:'There\'s a package for *"WHOEVER THOUGHT OF THIS"*. *4× GROW JELLY*!'});tick(s,'tower','a job for the tower');s.save();};
async function rideSlide(s){s.sfx('ding');await s.fadeOut(16);await s.wait(20);await s.read('*FORTIETH FLOOR.* "Hands and feet wherever you *like*."');s.sfx('whoosh');const r=await s.mini('po_ride');s.place('player',6,15,'left');s.mapMusic();
  if(!r.win){await s.fadeIn(16);return s.read(['You climb out on *nineteen* and take the stairs. The slide says it\'ll *wait*.']);}
  s.shake(6,20);await s.fadeIn(6);await s.jump('player');s.burst('player','splash',14,{c:'#c8ecf8'});await s.read(has('po_twdone')?pick(['You come out next to the fountain, *backwards* this time.','You come out next to the fountain. The duck gives you a *six*.','You come out next to the fountain. Somebody\'s grandma is *already* back in line.']):['You come out next to the fountain, sideways. The duck is *already here*. It took the elevator.']);await twDone(s);}
async function shoutBook(s){const B=[['*THE QUIET WOODS*, by A. Nobody.','"^IT WAS A DARK AND STORMY NIGHT!^" you read. Somebody two shelves over goes "^AND THEN WHAT!^"'],['*HOW TO WHISPER.* It\'s got a big red stamp in it: *WITHDRAWN*.','You shout the first chapter. Everybody *shouts* that they\'re clapping.'],['*The Sleeper*, by Pip. It\'s got a new last page, stuck in with *jam*.','"^AND THEN THEY GOT UP!^" you shout. "^THE END!^"']];const n=num('po_bk');set('po_bk',n+1);await s.read(B[n%3][0]);s.sfx('roar',{v:.4});s.shake(2,12);await s.read(B[n%3][1]);await twDone(s);}
async function sitDown(s){await s.read('You sit down.');await s.wait(90);await s.read('A man you\'ve never met sits down at the other end. He says *"Oof."*');await s.wait(80);await s.say(null,'You say *"Oof"* too.');await s.wait(60);await s.read('It\'s the best conversation this building\'s ever had.');s.heal();await twDone(s);}
// The lights go on when there's something to put them on for.
{const L=MAPS.swatlobby;if(L){const l=L.light,m=L.music,on=()=>PO()&&num('po_tw')>0&&built();L.light=()=>on()?'#fff0d8':typeof l==='function'?l():l;L.music=()=>on()?'shop':typeof m==='function'?m():m;}}

// ── A camel, and the sea ──
job('camel',{tab:1,name:'Steinbeck and the sea',done:()=>has('po_cam'),after:'He looked at it for a long time. Then he ate the sign.',step:()=>G.companion==='camel'?{t:'Show STEINBECK the sea',m:'lilyport',at:[46,55],d:'The end of the long pier, in Lilyport. The Bee Line takes camels.'}:{t:'See what STEINBECK is looking at',m:'joadsrest',at:'steinbeck',d:"The camel at Joad's Rest has been staring at the same postcard since spring."}});
own('joadsrest',['steinbeck'],async(s,e,old)=>{if(has('po_cam'))return s.read(pick(['Steinbeck has *seaweed* in his teeth. He does not want to talk about it.','He\'s looking out at the desert as if it\'s *slightly too dry*.']));
  await s.read('Steinbeck has been looking at one postcard since *spring*. It says *GREETINGS FROM LILYPORT*. It\'s mostly *blue*.');if(World.ent('joad')){await s.say('joad','Never seen the sea.');await s.wait(30);await s.say(null,'You ask if he means the camel.');await s.wait(50);await s.say('joad','...Mm.');}
  if(!await s.yes(null,'Steinbeck looks at you. He looks at the postcard.','Take him to the sea','Not today'))return s.read('He goes back to the postcard. He\'s good at *later*.');const j=G.companion==='jesse';if(j)await s.say('jesse','I\'ll walk back. I\'m not sharing a bee with a *camel*.');set('po_camgo');s.companion('camel');World.refresh();await s.read(['He leaves the postcard. He won\'t *need* it.','It says the best view is from the *long pier*, at the south end of *Lilyport*.']);follow(s,'camel');s.save();});
add('lilyport',{triggers:[{x:44,y:53,w:6,h:7,if:()=>PO()&&G.companion==='camel'&&has('po_camgo')&&!has('po_cam'),run:seaCamel}],objects:[['sign',48,57,{id:'po_seasign',if:()=>PO()&&!has('po_cam')&&!has('po_ate'),text:'*THE SEA.* You would have found it anyway.'}]]});
async function seaCamel(s){s.bars(true);s.place('player',45,57,'down');s.companion(null);s.spawn({id:'stb',sprite:'camel',x:47,y:57,dir:'down',solid:false});s.music(null);await s.pan(46,59,50);await s.wait(90);s.sfx('splash',{v:.2});await s.wait(70);await s.camBack();const c=await s.choose(null,'Steinbeck hasn\'t *blinked*.',['"Well?"','(Say nothing)']);if(c===0)await s.read('He gives you a look. You were *doing so well*.');else await s.read('He leans on you. It\'s like being leaned on by a *sofa*.');
  await s.wait(30);s.sfx('step');s.spawn({id:'jox',sprite:'joad',x:46,y:52,dir:'down',solid:false});await s.walk('jox',[46,57],{speed:14,ghost:true});s.face('jox','down');s.face('player','jox');await s.read('It\'s Joad. He\'s *walked*. It\'s four hundred miles.');s.face('player','down');await s.wait(80);await s.say('joad','Wet.',{who:'jox'});await s.wait(90);await s.say('joad','*All* of it.',{who:'jox'});await s.wait(60);
  s.face('stb','right');s.sfx('chomp');set('po_ate');World.refresh();await s.wait(10);await s.read('Steinbeck eats the sign.');s.face('stb','down');await evening(s,'#d484c0');await s.wait(40);await s.read('Nobody says anything until the sun\'s gone down. It\'s a *very good* afternoon.');await s.fadeOut(40);set('po_cam');s.despawn('stb');s.despawn('jox');World.refresh();await s.fadeIn(30);s.mapMusic();await s.read('They\'ve left you something, wrapped in a postcard. On the back it says: *"Mm. - J."*');await s.give('sugarwater',3);await s.give('picnic',2);tick(s,'camel','a camel and the sea');s.bars(false);s.save();}

// ── Nora, will you ──
job('nora',{tab:1,name:'The end of the sentence',done:()=>has('po_nora'),after:'He got to the end of it. It took forty-one years and a toffee.',step:()=>{const n=num('po_no');return n<1?{t:'Ask AUGUST what he almost said',m:'hivemeadow',at:'august',d:'The beekeepers in Hive Meadow. He starts sentences. She finishes them.'}:n===1?{t:'Get something for NORA to chew',m:'honeyshop',at:'ch05_clover',d:'Clover, at the big honey jar, sells the stickiest thing in the meadow.'}:{t:'Give NORA the toffee',m:'hivemeadow',at:'nora',d:'You have about nine minutes, once it takes hold.'};}});
own('hivemeadow',['august'],async(s,e,old)=>{const n=num('po_no');if(has('po_nora')){await s.say('august',pick([['I finished *four* sentences today. One was about a *spoon*. I got all the way to the end.'],'We\'re going on a honeymoon. To... to *Lilyport*. There! I *said* it!']));return;}if(n>=1){await s.say('august',n===1?'*Clover!* At the big honey jar, just *east!* Quick, before I lose my...':'You\'ve *got* it! Give it to her. I\'m ready. I\'ve got my good...');await s.say('nora',n===1?'*Hat*.':'*Pants* on.');return;}
  await s.say('august',['There\'s one sentence I\'ve been trying to finish for *forty-one years*.','I go, *"Nora, will you..."* And she goes...']);await s.say('nora','*Shut the gate*, August!');await s.say('august',['...It was never the *gate*.','If she only had something in her *mouth*. Something really...']);await s.say('nora','*Sticky!*');await s.say('august','...Sticky. *Clover* would have something. At the big honey jar, just *east*.');set('po_no',1);follow(s,'nora');});
own('honeyshop',['ch05_clover'],async(s,e,old)=>{if(num('po_no')!==1)return old();await s.say('ch05_clover','Something to keep *Nora* quiet? ...Is this about the *sentence?*');await s.read('She goes in the back. She comes out with tongs.');await s.give('po_gum',1,{desc:false});await s.say('ch05_clover','*Emergency Toffee*. We lost my grandpa to it. He was *stuck to the ceiling*.');set('po_no',2);follow(s,'nora');});
own('hivemeadow',['nora'],async(s,e,old)=>{const n=num('po_no');if(has('po_nora')){await s.say('nora',pick([['I let him finish *all* of them now. Yesterday he said a whole one about *gravel*.'],'I had the last word for forty-one years. It wasn\'t as good as *his*.']));return;}if(n<2)return old();
  await s.say('nora','Is that Clover\'s *toffee?* Ooh, I shouldn\'t. I really shouldn\'t. I... *mmf*.');addItem('po_gum',-1);s.bars(true);s.music(null);await s.wait(30);await s.jump('august');await s.say('august','*Now?* Now. Okay. Nora, will you...');await s.wait(80);await s.read('Nobody finishes it. The bees have all *stopped*.');await s.emote('august','sweat',60);await s.say('august','...pass the... *no*. Nora, will you *marry me*.');s.burst('august','heart',3);await s.wait(70);
  await s.read('She chews. She chews for a long time.');await s.wait(60);await s.say('august','Was that a yes? Was that the *toffee?*');await s.wait(40);s.sfx('pop');await s.say('nora','It\'s been *yes* for forty-one years, you big lump. I wanted to hear you get to the *end* of it.');s.mapMusic();s.sfx('swarm');await s.jump('nora');await s.jump('august');
  await s.say('august','Who does weddings? You need a captain. Or a... *king*.');
  await s.fadeOut(24);WED.on=true;World.refresh();const N=World.ent('nora'),A=World.ent('august'),h=N?[N.x,N.y,A.x,A.y]:null;s.place('nora',39,32,'left');s.place('august',37,32,'right');s.place('player',38,33,'up');s.spawn({id:'wk',sprite:'mini:king',x:38,y:31,dir:'down',solid:false,zoff:10});for(const[i,x,y,d]of[['w1',35,31,'right'],['w2',41,31,'left'],['w3',36,33,'up'],['w4',40,33,'up'],['w5',34,33,'right'],['w6',42,33,'left']])s.spawn({id:i,sprite:'mini:'+(i==='w2'?'hornet':'honeybee'),x,y,dir:d,solid:false});s.spawn({id:'w7',sprite:'woman5',x:35,y:32,dir:'right',solid:false});s.music('hive');await s.fadeIn(30);await s.wait(30);
  s.sfx('hop');await s.jump('wk');await s.read('King does the wedding. It\'s very *short*. The ring is a crunchy corn ring. There\'s one *bite* out of it.');await s.say('nora','I *do*, August.');await s.say('august','I was going to *say* that.');s.sfx('applause');for(const q of['nora','august','wk'])s.burst(q,'heart',6);for(let i=0;i<5;i++){s.burst([34+i*2,31],'leaf',6,{c:['#f8c8d8','#fff4c8'][i%2]});await s.wait(12);}await s.wait(40);
  await s.fadeOut(30);WED.on=false;s.despawn('wk');for(let i=1;i<8;i++)s.despawn('w'+i);if(h){s.place('nora',h[0],h[1],'down');s.place('august',h[2],h[3],'down');}set('po_nora');World.refresh();await s.fadeIn(20);s.mapMusic();await s.give('jelly',3,{quiet:true});await s.give('honeynet',6,{text:'*Everybody* gets a party favor. You get *6× HONEY NET* and *3× ROYAL JELLY*!',desc:false});tick(s,'nora','the end of the sentence');s.bars(false);s.save();});
const WED={on:false};
add('hivemeadow',{objects:[['po_cake',40,30,{if:()=>WED.on}]]});

// ── Wendell was right ──
const DUCK=[41,35];
job('wendell',{tab:1,name:'Wendell was right',done:()=>num('po_we')>=3,after:'He was right for forty years. Now he has a new one.',step:()=>{const n=num('po_we');return n===1?{t:'Watch the duck on the pond',m:'mosswick',at:DUCK,d:'"The duck is in charge." He needs a witness. Go look at the duck.'.replace(/\*/g,'')}:{t:n===2?'Tell WENDELL about the duck':'Cheer WENDELL up',m:'mosswick',at:'wendell',d:n===2?'You saw it. It nodded.':'His flying saucer is real. It is parked. He is not taking it well.'};}});
own('mosswick',['wendell'],async(s,e,old)=>{if(flag('bunsAsked')&&!flag('bunWendell'))return old();const n=num('po_we');if(n>=3)return s.say('wendell',pick([['Don\'t look around. It\'s *behind* you. It\'s on the *trash can*.'],['Nobody believes me. Not *one* of them. I haven\'t slept this well in *years*.']]));
  if(n<1){await s.say('wendell',['Forty years I told them. *"There\'s a flying saucer."* And there it is. *Parked*.','I was *right*. I don\'t know what to do with my *hands*.']);let q='I need a new one. Give me something *nobody* would believe.';const ideas=[['The Moon is a post office','That was on the *news*. They do *tours*.'],['A pillbug saved the world','I was *there*. I bowed.'],['The duck is in charge']];for(;;){const c=await s.choose('wendell',q,ideas.map(i=>i[0]));const i=ideas.splice(Math.max(0,c),1)[0];if(!i[1])break;q=i[1];}await s.wait(40);await s.say('wendell','...The *duck*. It never *does* anything. It never does anything very... *carefully*.');await s.emote('wendell','!',40);await s.say('wendell','I need a *witness!* It\'s on the pond, by the ship. That\'s *southeast*. Don\'t let it see you *looking*.');set('po_we',1);World.refresh();follow(s,'wendell');return;}
  if(n===1)return s.say('wendell','The *pond*. By the ship, *southeast*. Act like a *reed*.');
  await s.say(null,'You tell him. The duck looked at the ship. The ship moved over. The duck *nodded*.');s.music(null);await s.wait(60);await s.say('wendell','I *KNEW* it.');await s.jump('wendell');s.mapMusic();await s.say('wendell','I\'ll need *string*. I\'ll need *flyers*. Agnes! *AGNES!* It\'s the *DUCK!*');await s.say('agnes','Oh, good *grief*.');await s.say('wendell','Here. I won\'t need these. They only prove the *old* thing.');await s.money(3000);await s.give('shinyrock',4,{text:'He gives you his moon rocks. They were *real*. *4× SHINY ROCK*!'});set('po_we',3);tick(s,'wendell',"Wendell's new one");World.refresh();s.save();});
add('mosswick',{objects:[['ch02_duck',...DUCK,{id:'po_duckobj',if:()=>PO()&&num('po_we')>=1,label:'Look',talk:duckLook}],['po_chalk',29,24,{if:()=>PO()&&num('po_we')>=3,text:['*THE DUCK KNOWS.* Meetings Tuesdays. Bring your own string.']}]]});
async function duckLook(s){if(num('po_we')>=3)return s.read(['The duck isn\'t *doing* anything. It isn\'t doing it very *carefully*.']);if(num('po_we')===2)return s.read('The duck has gone back to being a duck. *Very* well.');await s.read('It\'s a duck.');await s.wait(50);await s.read('You look at it. It looks at the ship.');s.music(null);await s.pan(45,32,30);await s.wait(30);s.sfx('engine',{v:.4});const sh=World.objs.find(q=>q.type==='ship_exterior');for(let i=0;i<5;i++){s.sfx('thud',{v:.35});if(sh)sh.x-=.125;s.burst([41+i*2,34],'splash',5,{c:'#c8ecf8'});await s.wait(11);}await s.wait(20);await s.read('The ship shuffles over, about a foot.');await s.camBack();await s.wait(30);s.sfx('blip',{r:.5});await s.read('The duck *nods*.');await s.wait(60);s.mapMusic();await s.read('You should *absolutely not* tell anybody. You should tell *Wendell*.');set('po_we',2);VIA.k='';}

// ── Three lefts ──
job('nav',{tab:1,name:'NAV turns right',done:()=>has('po_nav'),after:'Four feet, to the right. It took him four hundred million years.',step:()=>({t:'Help NAV with something',m:'ch12_bridge',at:'nav',d:'NAV would like to try something. He has been standing on the left side of the room.'})});
/** The floor goes right. The people don't. */
const leftward=async s=>{World.cam.follow=false;const L=[World.player,...World.ents.filter(e=>e.kind==='npc')],x0=L.map(e=>[e,e.px]);s.sfx('squeak');for(let i=1;i<=22;i++){const k=ease.out(i/22);for(const[e,x]of x0)e.px=x-Math.round(k*Math.min(52,x-26));await s.wait(1);}s.sfx('thud');s.shake(5,14);L.forEach((e,i)=>{if(i<4)e.emote={k:i%2?'sweat':'!',t:44};});await s.wait(50);for(let i=1;i<=40;i++){for(const[e,x]of x0)e.px=Math.round(lerp(x-Math.min(52,x-26),x,i/40));if(i%8===1)s.sfx('step',{v:.5});await s.wait(1);}for(const[e,x]of x0)e.px=x;World.cam.follow=true;};
own('ch12_bridge',['nav'],async(s,e,old)=>{if(has('po_nav')){if(!has('po_nav2')){set('po_nav2');await s.say('nav',['I did *another* one this morning. There\'s a whole *closet* down there. I never knew!']);return;}return old();}const c=await s.choose('nav','Where to? I can do the *Moon*, or *Mosswick*. Anywhere that\'s on the *left*.',['Only on the left?','The Moon, or home','Nowhere'],{cancel:2});if(c===1)return old();if(c!==0)return;
  await s.say('nav','I\'ve never turned *right*. I do *three lefts*. We were a little *late* to some things.');if(!await s.yes('nav','Is it *hard?*','Show him','Not now'))return;
  s.bars(true);s.place('player',8,9,'up');await s.walk('nav',[10,8],{speed:12,ghost:true});s.face('nav','left');await s.wait(20);s.face('player','right');s.sfx('step');await s.wait(30);await s.emote('nav','!',40);await s.say('nav','Do it *again*. *Slower*.');s.face('player','up');await s.wait(40);s.face('player','right');await s.wait(30);await s.say('nav',['It was just... *there*. The whole *time*.','Right. Right! *RIGHT!* Everybody hold on to something on the *LEFT!*']);s.sfx('lever');await s.wait(30);s.sfx('engine');s.shake(6,90);await s.wait(40);s.sfx('splash');s.shake(9,40);await leftward(s);await s.wait(20);s.sfx('crash');await s.wait(20);s.sfx('horn',{r:.8});await s.wait(30);await s.read(['The ship goes *right*. There\'s a splash, a quack, and what sounds like most of a brass band.','It goes about *four feet*.']);await s.wait(30);await s.say('cmd','NAV. *What was that.*');await s.wait(30);await s.say('nav','That was a *right*, sir.');s.music(null);await s.wait(60);await s.emote('cmd','...',50);await s.say('cmd','...Do *another* one.');s.mapMusic();await s.jump('nav');await s.jump('eng');
  set('po_nav');await s.say('nav','Have these. They were in the *right-hand* drawer. We\'ve never *opened* it.');await s.give('coffee',4);await s.give('silknet',8);await s.walk('nav',[13,5],{ghost:true});s.face('nav','left');tick(s,'nav','a right turn');s.bars(false);s.save();},{id:'po_nav',sprite:'alien_nav',x:13,y:5,dir:'left',noturn:true});

// ═════════════ ANY TIME ═════════════
own('mosswick',['jesse','po_jesse'],jesseTalk);
add('mosswick',{npcs:[{id:'po_jesse',name:'JESSE',sprite:'jesse',x:30,y:20,dir:'down',move:'look',if:()=>PO()&&G.companion!=='jesse'&&!PARTY.on,talk:jesseTalk}]});
job('jesse',{tab:2,name:'Fight Jesse. Every day, if you like',done:()=>false,step:()=>{const done=num('po_jd')===DAY();return{t:done?'Jesse will be back tomorrow':'Bug fight with JESSE',m:'mosswick',at:G.companion==='jesse'?null:'po_jesse',d:done?scoreLine().replace(/\*/g,'')+' Sleep in your own bed, and it is tomorrow.':G.companion==='jesse'?WITHJ:'On the green, leaning on something. They will come along with you, too, if you ask.'};}});
job('gold',{tab:2,get name(){return goldGone()?"Today's golden bug: got it":'One golden bug, somewhere new every day';},bug:'ladybug',gold:true,done:()=>false,step:()=>{const g=goldToday();return goldGone()?{t:'Tomorrow, somewhere else',m:'mosswick',at:[16,20],d:'Sleep in your own bed, and it is tomorrow.'}:has('po_nb')||num('po_gn')>0?{t:`Find the golden ${BUGS[g.id].name.toLowerCase()}`.length>34?'Find the golden bug':`Find the golden ${BUGS[g.id].name.toLowerCase()}`,m:g.m,at:[g.x,g.y],d:g.news.replace(/\*/g,'')}:{t:'Read the notice board for GOLD',m:'mosswick',at:[16,19],d:'Every day a golden bug turns up somewhere it has no business being.'};}});
job('hall',{tab:2,name:'The Hall of Naps',done:()=>false,step:()=>({t:'Look around the Hall of Naps',m:'po_hall',at:'stats',d:'Downstairs at your house. There is a dummy who gives tours.'})});
job('cup',{tab:2,name:"The King's Cup",done:()=>false,step:()=>({t:"Enter the KING'S CUP",m:'safarilodge',at:'saf_steward',d:`The Great Bug-Off, at the bug park past Mosswick. ${((G.flags.saf_rec||{}).cups||{}).kings?'You have won it. Win it again.':'The best catchers in the world. And a duck.'}`})});
job('dome',{tab:2,name:'The Bug Dome Championship',done:()=>false,step:()=>({t:'Champion of the BUG DOME',m:'bugdome',at:'d_dolores',d:G.flags.c8b_crowned?'You are the champion. They all want a rematch.':'Eighteen matches, against everybody you have ever met.'})});
// ── People mention things ──
own('museum',['pettibone'],async(s,e,old)=>{if(!has('po_hallsaid')){set('po_hallsaid');await s.say('pettibone',['We\'ve opened the *HALL OF NAPS!* Downstairs! It used to be where I kept the *spare* spoons.']);await s.say('pettibone','And use the *bed*. You\'re the only exhibit that\'s allowed to.');return;}if(DAY()%3===0&&G.flags.po_ptl!==DAY()){set('po_ptl',DAY());return s.say('pettibone',lateN()>=8?'All eight stands are *occupied*. One of them keeps *correcting* the sign.':'You sleep in the bed, and it\'s *tomorrow!* I\'ve been charging people to watch.');}return old();});
own('mosswick',['agnes'],async(s,e,old)=>{if(flag('cricketsAsked')&&!flag('choirSang'))return old();const L=[];if(num('po_we')<1)L.push(['It\'s Wendell. He was *right*. He hasn\'t eaten. Go *talk* to him, hon, would you?']);if(!has('po_fern'))L.push('That nurse hasn\'t had a day off in *nine years*. I\'ve seen her look at *trees*.');if(!has('po_mitebed')&&num('po_mt')<1)L.push('It\'s gone awful quiet over at the *school*. Children should sound like a *drawer of forks*.');const k=num('po_ag');if(!L.length||k%2){set('po_ag',k+1);return old();}set('po_ag',k+1);await s.say('agnes',L[0]);});
own('mosswick',['c1_len'],async(s,e,old)=>{if(num('po_lk')%2){set('po_lk',num('po_lk')+1);return old();}set('po_lk',num('po_lk')+1);await s.say('c1_len',has('po_cam')?'Had a *camel* on Thursday. Paid in *hay*. Best-behaved passenger I\'ve had.':['There\'s a camel out at *Joad\'s Rest* that won\'t look at anything but a *postcard*.']);});
own('mosswick',['villager_a','c1_wife'],async(s,e,old)=>{if(!has('po_nora')&&!has('po_tour')){set('po_tour');return s.say('c1_wife','There\'s a man in *Hive Meadow* who\'s been in the middle of one sentence for *forty-one years*.');}if(!has('po_twdone')&&!has('po_tour2')){set('po_tour2');return s.say('villager_a','There\'s a *forty-floor tower* in the city with nobody in it. The lady on the desk looked so *bored*.');}return old();});
if(typeof Test!=='undefined'&&Test.on)Test.post={JOBS,JOB,via,habitat,slipList,goldToday,GOLDS,COURT,party,newDay,GUESTS};
})();
