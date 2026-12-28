'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 3 · SOMETHING IN THE MUSHROOMS
// A village that can't sleep, a pig with standards, three holes in the ground,
// and Jesse, who hands you the most important animal in the world and can't say so.
// Clues planted: everyone's one dream, the slip dated that night, the mushrooms
// that lean (not at you: at your bag), four o'clock, the phone that said "oh."
// ─────────────────────────────────────────────────────────────

/** Four faces of Sporeham, so nobody in the village shares one. */
defChar('ch03_morel',{skin:'#9a6444',hair:'#d8d0d0',hairStyle:'bob',hat:'mushroom',hatC:'#a8703c',hatC2:'#5c3a28',hatC3:'#f0dcb8',top:'apron',topC:'#f4ead0',topC2:'#8a5aa0',bottomC:'#6a4a78',shoes:'#5a4030',lash:true,glasses:'round',glassesC:'#c89038',build:'round',age:1,eyeC:'#5a3a28',backdrop:['#c8a070','spores'],pose:'hip'});
defChar('ch03_cep',{skin:'#f0c098',hair:'#a84c28',hairStyle:'curly',hat:'toque',hatC:'#fbfbf8',hatC2:'#e8e0dc',top:'apron',topC:'#f4f0ec',topC2:'#a86c3c',bottomC:'#5a4a58',shoes:'#3a3038',lash:true,freckles:true,build:'round',blush:'#f09880',eyes:'sleepy',eyeC:'#5a6a38',extra:[['kerchief','#a86c3c']],backdrop:['#f0b888','dots'],pose:'hip'});
defChar('ch03_puff',{skin:'#e0a880',hair:'#f0e8e0',hairStyle:'long',hat:'mushroom',hatC:'#f0ead8',hatC2:'#c8b8a0',hatC3:'#ffffff',top:'robe',topC:'#a8c8b8',topC2:'#587868',beltC:'#e8d8a0',shoes:'#6a4a3a',lash:true,eyes:'sleepy',bags:true,build:'round',eyeC:'#4a6858',backdrop:['#a8c8b0','spores'],pose:'soft'});
defChar('ch03_twill',{skin:'#d8a078',hair:'#c8c4c4',hairStyle:'side',beard:'full',beardC:'#c8c4c4',hat:'bucket',hatC:'#7a8a4c',top:'vest',topC:'#8a5a3c',innerC:'#d8c8a0',sleeveC:'#d8c8a0',bottomC:'#5a6048',shoes:'#4a3428',build:'old',age:2,eyes:'old',eyeC:'#4a5a38',extra:[['cane']],backdrop:['#a8b888','plain'],pose:'cane'});

Object.assign(CAST,{
  button:{name:'BUTTON',sprite:'kid1',v:1.5},blewit:{name:'LAMPLIGHTER BLEWIT',sprite:'old2',v:.7},dorma:{name:'INNKEEPER DORMA',sprite:'woman3',v:1},oyster:{name:'GRANNY OYSTER',sprite:'old1',v:.95},
  bello:{name:'PORTER BELLO',sprite:'man2',v:.8},cep:{name:'COOK CEP',sprite:'ch03_cep',v:1.1},morel:{name:'MRS. MOREL',sprite:'ch03_morel',v:1.1},hush:{name:'MR. HUSH OF SWATCO',sprite:'business',v:.75},enoki:{name:'ENOKI',sprite:'spore1',v:1.3},
  puff:{name:'PUFF',sprite:'ch03_puff',v:.9},chanter:{name:'CHANTERELLE',sprite:'woman5',v:1.35},pin:{name:'PIN',sprite:'kid3',v:1.6},linus:{name:'SPORE-BATHER LINUS',sprite:'man4',v:.65},
  stu:{name:'FORAGER STU',sprite:'man5',v:.9},gus:{name:'HIKER GUS',sprite:'hiker',v:.8},milo:{name:'CAMPER MILO',sprite:'camper',v:1.1},pike:{name:'ANGLER PIKE',sprite:'fisher',v:.7},flora:{name:'NIGHT JOGGER FLORA',sprite:'woman4',v:1.2},twill:{name:'GRUB WALKER TWILL',sprite:'ch03_twill',v:.75},
  kevin:{name:'KEVIN',sprite:'bug:firefly',v:1.9},phone:{name:'the telephone',sprite:null,v:.4},
});

// ══ QUESTS ════════════════════════════════════════════════════
/** Two dreams will do: somebody saw the light, and Granny Oyster saw who was in it. Dorma's counts as well as Blewit's */
const c3Light=()=>flag('c3d_blewit')||flag('c3d_dorma'),c3Dreams=()=>(c3Light()?1:0)+(flag('c3d_oyster')?1:0);
const c3Larva=()=>flag('c3b_larva')||G.party.concat(G.box).some(b=>b.id==='mosquito');
/** What Cook Cep still needs, nearest first */
const C3_BITS=[['c3b_crumbs','shop_spore','hush'],['c3b_butter','hollow','butterlog'],['c3b_larva','hollow','pike'],['c3b_cheese','house_oyster','cheese']];
const c3Has=k=>k==='c3b_larva'?c3Larva():flag(k),c3Bits=()=>C3_BITS.filter(b=>c3Has(b[0])).length,c3Next=()=>C3_BITS.find(b=>!c3Has(b[0]));
const c3East=()=>World.map&&World.map.id==='hollow'&&World.player.x>=33&&World.player.y<30;
const c3And=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+', and '+l[l.length-1];
/** Who still has to be asked about the dream, and what is still missing from the pig's dinner */
const c3Ask=()=>[c3Light()?'':'*Blewit* on the green',flag('c3d_oyster')?'':'*Granny Oyster* in the *northwest* corner'].filter(Boolean);
const c3Need=()=>[['c3b_crumbs','*toast crumbs* from the shop'],['c3b_cheese','*cheese* from Granny Oyster'],['c3b_butter',"*witches' butter* off the log by the pond"],['c3b_larva',"the *larva* on the angler's hook"]].filter(a=>!c3Has(a[0])).map(a=>a[1]);
/** Where to go next. Whoever sent you says it again when you ask; the pig and Iris when they are walking with you. */
const C3_KNOW={stu:'c3 c3_village',gus:'c3_village c3_show',milo:'c3_jesse',flora:'c3_jesse c3_show',twill:'c3_jesse c3_show',bello:'c3_village',button:'c3_village c3_dream',blewit:'c3_village c3_dream c3_iris',dorma:'c3_village c3_dream c3_iris',oyster:'c3_village c3_dream c3_iris',enoki:'c3_iris c3_show',iris:'c3_pig c3_jesse',pig:'c3_cook c3_bits',cep:'c3_bits c3_serve'};
const c3Where=()=>{const q=G.quest,hol=World.map.id==='hollow',up=t=>hol?'Up the *west* road. '+t:t,dig=t=>hol?'(sniff) '+t:'(sniff) Down in the *Hollow.* Over the *east* bridge.';
  return{c3:'Follow the path *north.*',c3_village:hol?'The *village?* West of the *signpost.*':'Talk to *Button,* the kid by the bridge.',c3_dream:up(`Go ask ${c3And(c3Ask())}.`),c3_iris:up('*Iris* is in the *purple tower,* north of the green.'),
    c3_pig:up('*LE STY,* in the *southwest* corner. He is a pig. Let *him* bring it up.'),c3_cook:up('*Cook Cep,* at the *inn.* She will sigh.'),c3_bits:c3Next()?`Still missing: ${c3And(c3Need())}.`:up("That's all four! *Cook Cep* is at the *inn.*"),c3_serve:up("It's *leaning!* Run! *Le Sty,* in the *southwest* corner!"),
    c3_dig1:dig('*South* of the pond. A ring of small mushrooms.'),c3_dig2:dig('North to the *campfire,* then *west.*'),c3_dig3:dig(c3East()?'*East!* The very end of this path!':'*East,* over the stream.'),
    c3_jesse:hol?"There's somebody on the path, by the *signpost.* Since noon.":'Somebody is waiting for you in the *Hollow,* by the signpost.',c3_show:up('*Iris* has to see that truffle! *Purple tower,* north of the green.'),
    c3_clear:hol?'*North,* dear. All the way up the path.':'Over the *east* bridge, dear, then *north* through the Hollow.',c3_eat:'Go on, dear. *North,* into the circle.'}[q]||null;};
/** One thing to say: the way, if this is somebody who knows it, or their own line */
const c3Line=(who,own)=>C3_KNOW[who]&&C3_KNOW[who].split(' ').includes(G.quest)&&c3Where()||own;
/** Down off the edge, or up on the big spring, whichever way the next thing is */
const c3Via=()=>{const n=c3Next(),m=World.map&&World.map.id;return m==='sporeham'&&n&&n[1]==='hollow'?'quickdown':m==='hollow'&&World.player.x>14&&World.player.y>30&&(!n||n[1]!=='hollow')?'quickup':null;};
defQuest('c3',{text:'Follow the path north',map:'hollow',at:[23,54]});
defQuest('c3_village',{text:'Find the village, west of the signpost',map:'sporeham',at:'button'});
defQuest('c3_dream',{text:()=>`Ask about the dream (${c3Dreams()} of 2)`,map:()=>c3Light()&&!flag('c3d_oyster')?'house_oyster':'sporeham',at:()=>c3Light()&&!flag('c3d_oyster')?'oyster':'blewit'});
defQuest('c3_iris',{text:'Find Iris in the purple tower',map:'irislab',at:'iris'});
defQuest('c3_pig',{text:'Visit the pig at LE STY',map:'pigsty',at:'pig'});
defQuest('c3_cook',{text:"Take the pig's order to Cook Cep",map:'inn_spore',at:'cep'});
defQuest('c3_bits',{text:()=>c3Next()?({c3b_crumbs:'Get toast crumbs from the shop',c3b_butter:"Get witches' butter by the pond",c3b_larva:'Borrow a larva from the angler',c3b_cheese:'Get cheese from Granny Oyster'}[c3Next()[0]]+` (${c3Bits()}/4)`):'Take it all to Cook Cep at the inn',map:()=>c3Via()?World.map.id:(c3Next()||[0,'inn_spore'])[1],at:()=>c3Via()||(c3Next()||[0,0,'cep'])[2]});
defQuest('c3_serve',{text:'Take the pig his dinner at LE STY',map:'pigsty',at:'pig'});
defQuest('c3_dig1',{text:'Dig in the ring south of the pond',map:'hollow',at:'dig1'});
defQuest('c3_dig2',{text:'Dig in the glade west of the campfire',map:'hollow',at:'dig2'});
defQuest('c3_dig3',{text:()=>c3East()?'Dig at the east end of the path':'Bounce east across the stream',map:'hollow',at:()=>c3East()?'dig3':'hopA'});
defQuest('c3_jesse',{text:'Take the truffle back to Iris',map:'hollow',at:()=>c3East()?'hopB':'jesse'});
defQuest('c3_show',{text:'Show Iris the truffle',map:'irislab',at:'iris'});
defQuest('c3_clear',{text:'Take Iris north to the clearing',map:'hollow',at:'ring'});
defQuest('c3_eat',{text:'Step into the circle',map:'hollow',at:[21,9]});

/** The pillbug, out of his lunchbox: ch3.pill={x,y} in world pixels, or {on:'player',x,y} */
function c3Pill(g,cx,cy,t){const q=ch3.pill;if(!q)return;const e=q.on&&World.player,x=(e?e.px:0)+q.x,y=(e?e.py:0)+q.y,im=BugArt.mini('pillbug',q.dir||'left',q.still?0:Math.floor(t/20)%2,{});g.drawImage(im,Math.round(x),Math.round(y+(q.hum?Math.sin(t*.3)*.8:0)));}
/** Things that only matter for a minute (not saved) */
const ch3={lean:null,bag:null,lan:0,glow:0};
const c3Night=()=>questReached('c3_clear')&&!flag('c3_done');
/** The light of one long afternoon. It never jumps: it slides to the next hour while you walk. */
const c3Late=()=>questReached('c3_jesse')&&!questReached('c3_clear');
function c3Sky(id,c){const k=ch3.sky||(ch3.sky={});if(k.id!==id||Test.fast){k.id=id;k.from=k.to=c;k.k=1;}else if(k.to!==c){k.from=mixHex(k.from,k.to,k.k);k.to=c;k.k=0;}if(k.k<1)k.k=Math.min(1,k.k+1/420);return k.k<1?mixHex(k.from,k.to,smooth(k.k)):c;}

/** Leap from a bounce cap. Everybody behind you comes too, whether they like it or not. */
async function c3Leap(s,o,x,y){
  const p=World.player,go=(e,a,n)=>{e.fx=e.x;e.fy=e.y;e.x=x;e.y=y;e.step=0;e.dur=n;e.jump=a;e.moving=true;};
  if(o){World.path=null;await s.walk('player',[o.x,o.y],{speed:9});o.hop=26;s.sfx('bounce');await s.wait(14);o.hop=30;}
  s.sfx('hop');s.sfx('whoosh');World.burst(p.px+8,p.py+8,'spark',10,{c:'#ffb0c8'});
  if(Test.fast){World.place(p,x,y);}
  else{const tail=(World.tail||[]).slice();go(p,58,38);World.trail=[];await s.wait(16);for(const f of tail){f.x=o?o.x:f.x;f.y=o?o.y:f.y;go(f,50,34);s.sfx('hop',{v:.5});await s.wait(4);}
    for(let i=0;i<90&&(p.moving||tail.some(f=>f.moving));i++)await s.wait(1);World.trail=[];}
  s.shake(2,8);s.sfx('drop');World.burst(p.px+8,p.py+14,'dust',8,{c:'#e8d8f0'});await s.wait(8);
}

// ══ ART ═══════════════════════════════════════════════════════
{
  const mx=(a,b,t)=>mix32(a,b,t),TA=Math.PI*2;
  const hexA=(h,a)=>h.slice(0,7)+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
  /** The top of a giant mushroom, big enough to live on. o:{rx,ry (pixels), c, spot, moss, stem (pixels), seed} */
  defObj('ch03_cap',{w:1,h:1,flat:true,solid:false,size:o=>[o.rx*2+12,o.ry*2+28+(o.stem||60)],art(p,o){
    const{rx,ry}=o,cx=rx+6,cy=ry+4,r=ramp(o.c||'#c4b0dc'),sd=o.s||1,rim=15,st=o.stem||60,W=p.w,H=p.h,deep='#2c2350';
    const wob=(a)=>1+Math.sin(a*3+sd)*.012+Math.sin(a*5+sd*2)*.012;
    // stalk, going down into the dark
    const sw=Math.max(16,rx*.3),sr=ramp('#cdbfd6');
    for(let y=cy+ry*.5|0;y<H;y++){const t=(y-cy-ry*.5)/(H-cy-ry*.5),w=sw*(1-.18*Math.sin(t*2.6)+t*.25);for(let x=-w|0;x<=w;x++){const u=x/w;let c=u<-.72?sr[3]:u<.1?sr[2]:u<.6?mx(sr[2],sr[1],.5):sr[1];if(((x+200+Math.floor(vnoise(x/5,y/30,sd)*4))%9)===0)c=mx(c,sr[0],.35);c=mx(c,deep,clamp(.18+t*.82,0,.94));const fade=t>.6?1-(t-.6)/.4:1;if(fade<1&&BAYER[((y&3)<<2)|((x+cx)&3)]>fade)continue;p.set(cx+x,y,c);}}
    // skirt round the stalk
    const sk=cy+ry*.5+rim+st*.42|0;for(let x=-sw*1.3|0;x<=sw*1.3;x++){const d=Math.sqrt(Math.max(0,1-(x/(sw*1.3))**2))*5;for(let j=0;j<4+(((x+90)%6)<3?2:0);j++)p.set(cx+x,sk+d+j,j===0?mx(sr[3],deep,.35):mx(sr[2],deep,.5));}
    // underside: gills with light in them
    const g=ramp(o.gill||'#58c8b8');for(let y=cy-2;y<=cy+ry+rim+7;y++)for(let x=0;x<W;x++){const ex=(x-cx)/(rx-3),ey=(y-cy-rim-3)/(ry+2);const q=ex*ex+ey*ey;if(q>1)continue;const a=Math.atan2(ey,ex),k=Math.floor(a*rx*.36+99)%3;let c=k===0?mx(g[1],deep,.35):mx(g[2],deep,.42);if(q>.93)c=mx(g[4],deep,.1);p.set(x,y,c);}
    // the thick rolled edge
    for(let j=rim;j>=0;j--)for(let i=0;i<=1400;i++){const a=i/1400*Math.PI,w=wob(a),x=cx+Math.cos(a)*rx*w*(1-(j/rim)**2*.028),y=cy+Math.sin(a)*ry*w+j;const u=Math.cos(a);let c=j>rim-2?r[0]:j>rim*.55?mx(r[1],r[0],u>.2?.5:.1):j>2?r[u>.35?1:2]:r[3];p.set(x,y,c);if(j>rim*.55&&j<rim-1&&i%88<2)p.set(x,y,mx(r[2],r[1],.4));}
    // top
    const mr=ramp(o.moss||'#6f9f70');
    for(let y=cy-ry-3|0;y<=cy+ry+3;y++)for(let x=0;x<W;x++){const ex=(x-cx)/rx,ey=(y-cy)/ry,a=Math.atan2(ey,ex),d=Math.hypot(ex,ey)/wob(a);if(d>1)continue;
      const n=vnoise(x/26+sd*7,y/18,4);let c=n>.63?mx(r[2],r[3],.55):n<.3?mx(r[2],r[1],.18):mx(r[2],r[3],.22);
      if(d>.9){const lit=clamp(ey*1.1+.5+(ex<0?.12:-.06),0,1),k=lit>.7?mx(r[3],r[4],.5):lit>.5?r[3]:lit>.3?mx(r[2],r[1],.12):mx(r[2],r[1],.4);c=d>.965?mx(k,lit>.5?r[4]:r[3],.55):k;}
      if(hash2(x>>1,y>>1,sd+4)<.012)c=r[1];
      if(o.moss){const e=.8+(vnoise(x/9,y/9,sd+2)-.5)*.16;if(d<e){const b=vnoise(x/34,y/26,sd);c=TEX.grass(x,y,mr);if(b>.58)c=mx(c,mr[3],.3);if(d>e-.035)c=ey>0?mr[1]:mr[3];}else if(d<e+.03&&ey>0)c=mx(c,r[0],.4);}
      p.set(x,y,c);}
    // warts, flat enough to walk over
    const spot=ramp(o.spot||'#f4e8d4');for(const[a,d,s]of o.spots||[[2.45,.86,8],[2.85,.84,5],[3.6,.85,7],[4.35,.83,9],[4.75,.86,5],[5.35,.86,7],[.3,.87,8],[.62,.84,4],[1.05,.88,7],[1.85,.88,9],[2.15,.86,4],[5.95,.86,5]]){const x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;p.ell(x+1,y+1,s,s*.62,r[1]);p.ell(x,y,s,s*.6,spot[2]);p.ell(x-1,y-1,s*.72,s*.36,spot[3]);p.set(x-s*.4,y-s*.25,spot[4]);p.set(x-s*.4+1,y-s*.25,spot[4]);}
    for(let i=0;i<9;i++){const a=.25+i/9*2.7,x=cx+Math.cos(a)*(rx-4),y=cy+Math.sin(a)*ry+rim+4+(i%3)*2;p.set(x,y,'#e8fff4');p.set(x,y+1,g[4]);}
  }});
  /** Rope bridges. Walk along them: `len` tiles, two wide. The near rope is a separate piece so it can pass in front of your legs. */
  const plank=(p,x,y,w,h,vert,i)=>{const r=ramp(['#b08458','#a4784e','#ba9062'][i%3]);p.rect(x,y,w,h,r[2]);if(vert){p.rect(x,y,w,1,r[4]);p.rect(x,y+h-1,w,1,r[0]);}else{p.rect(x,y,1,h,r[4]);p.rect(x+w-1,y,1,h,r[0]);}if(hash2(i,3)<.4)p.rect(x+(vert?3+i%9:1),y+(vert?1:4+i%11),vert?6:w-2,vert?1:1,r[1]);p.set(x+1,y+1,r[4]);};
  const cable=(p,x0,x1,y,sag,c=ramp('#d8b888'))=>{for(let x=x0;x<=x1;x++){const t=(x-x0)/(x1-x0),yy=Math.round(y+Math.sin(t*Math.PI)*sag);p.set(x,yy-1,'#4a3048');p.set(x,yy,((x>>1)&1)?c[3]:c[2]);p.set(x,yy+1,c[1]);p.set(x,yy+2,'#4a3048');}};
  const post=(p,x,y,h)=>{const r=ramp('#8c6048');p.rect(x-1,y-h-1,5,h+2,'#33203a');p.rect(x,y-h,3,h,r[2]);p.rect(x,y-h,1,h,r[3]);p.rect(x,y-h,3,1,r[4]);p.rect(x,y-h+3,3,2,'#d8b888');};
  defObj('ch03_bridge',{w:3,h:2,flat:true,solid:false,size:o=>[(o.w||3)*16+8,50],art(p,o){const W=(o.w||3)*16,sag=Math.min(4,W/24);
    for(let i=0;i*6<W;i++){const x=4+i*6,t=(i*6+3)/W,s=Math.round(Math.sin(t*Math.PI)*sag);p.rect(x,17+s+30,5,1,'#1c143c66');plank(p,x,15+s,5,31,false,i);}
    cable(p,4,W+3,16,sag);for(let i=1;i*12<W;i++){const t=i*12/W,s=Math.round(Math.sin(t*Math.PI)*sag);p.rect(4+i*12,6+Math.round(Math.sin(t*Math.PI)*6),1,10+s-Math.round(Math.sin(t*Math.PI)*6),'#b89870');}
    cable(p,4,W+3,5,6);post(p,2,18,16);post(p,W+3,18,16);}});
  defObj('ch03_rail',{w:3,h:1,solid:false,size:o=>[(o.w||3)*16+8,24],art(p,o){const W=(o.w||3)*16,sag=Math.min(4,W/24);for(let i=1;i*12<W;i++){const t=i*12/W;p.rect(4+i*12,8+Math.round(Math.sin(t*Math.PI)*6),1,12-Math.round(Math.sin(t*Math.PI)*3),'#c8a880');}cable(p,4,W+3,7,6);post(p,2,21,17);post(p,W+3,21,17);}});
  defObj('ch03_bridge_v',{w:2,h:3,flat:true,solid:false,size:o=>[42,(o.h||3)*16+14],art(p,o){const H=(o.h||3)*16;
    for(let i=0;i*6<H+4;i++)plank(p,6,8+i*6,30,5,true,i);
    const c=ramp('#d8b888');for(const x of[4,36]){for(let y=6;y<H+12;y++){p.set(x-1,y,'#4a3048');p.set(x,y,((y>>1)&1)?c[3]:c[2]);p.set(x+1,y,c[1]);p.set(x+2,y,'#4a3048');}for(let y=14;y<H+6;y+=12)p.rect(x===4?6:33,y,3,1,'#b89870');post(p,x-1,13,11);post(p,x-1,H+12,11);}}});
  /** Forest mushrooms: the woods round here. Three shapes, dusky colours, one tile wide at the foot. */
  const shroom=(p,cx,yb,o)=>{const r=ramp(o.c),st=ramp(o.st||'#d8cce0'),gl=ramp(o.g||'#58b8b0'),{rx,ry,h}=o,cy=yb-h;
    p.limb([[cx+(o.bend||0),cy+2],[cx+(o.bend||0)*.4,yb-h*.4],[cx,yb-2]],o.w0||3,o.w1||4.6,st);
    p.ell(cx+(o.bend||0),yb-h*.52,(o.w0||3)+2.4,1.8,st[1]);p.ell(cx+(o.bend||0),yb-h*.52-1,(o.w0||3)+2.4,1.4,st[3]);
    const x=cx+(o.bend||0);p.ell(x,cy+1.5,rx-1,ry*.42+1,gl[1]);for(let i=-rx+2;i<rx-1;i+=2)p.line(x+i*.35,cy-1,x+i,cy+1.5+Math.sqrt(Math.max(0,1-(i/rx)**2))*(ry*.4),gl[i&2?2:3]);
    if(o.cone){p.gpoly([[x-rx,cy+1],[x-rx*.45,cy-ry*.55],[x+rx*.12,cy-ry*1.5],[x+rx*.5,cy-ry*.5],[x+rx,cy+1],[x+rx*.5,cy+3],[x-rx*.5,cy+3]],r,{from:[x-rx*.7,cy-ry],to:[x+rx,cy+2],dither:.6});}
    else{for(let y=Math.floor(cy-ry);y<=cy+2;y++)for(let i=-rx;i<=rx;i++){const q=(i/rx)**2+((y-cy-1)/(ry+1))**2;if(q>1)continue;const nz=Math.sqrt(1-q),v=clamp((-(i/rx)*.5-((y-cy)/ry)*.62+nz*.5)*.62+.34,0,.999);p.set(x+i,y,p._tone(r,v,x+i,y,.35));}}
    p.clip();const sp=ramp(o.sp||'#f0e0ec');for(const[a,b,s]of o.spots||[[-.45,-.55,2.6],[.15,-.8,2],[.5,-.35,2.4],[-.05,-.28,1.8],[-.78,-.12,1.6]]){p.ell(x+a*rx,cy+b*ry,s,s*.78,sp[2]);p.set(x+a*rx-1,cy+b*ry-1,sp[4]);}p.unclip();};
  const DUSK=['#8a5a9c','#4a7c94','#a8586c','#6a62a8'];
  defObj('ch03_tree',{w:1,h:1,variants:6,size:[42,56],art(p,o,v){const c=o.c||DUSK[v%4];
    if(v%3===0)shroom(p,20,53,{c,rx:16,ry:13,h:33,w0:3.4,w1:5});
    else if(v%3===1){shroom(p,31,53,{c:mx(c,'#584878',.35),rx:7,ry:6,h:15,w0:1.6,w1:2.2,spots:[[-.3,-.5,1.2],[.4,-.3,1]]});shroom(p,17,53,{c,rx:12,ry:13,h:32,cone:1,bend:2,w0:2.6,w1:4});}
    else{shroom(p,28,53,{c,rx:12,ry:9,h:21,w0:2.6,w1:3.6});shroom(p,15,53,{c:mx(c,'#7868b0',.3),rx:13,ry:10,h:38,bend:-1,w0:2.6,w1:3.8});}
    p.outline();p.behind=true;p.ell(20,53,14,2.6,'#1c164058');p.behind=false;}});
  /** Mushrooms that listen. They tilt towards you as you go by. (Or towards something in your bag.) */
  const leanArt={};const leanPic=(k,f)=>{const id=k+','+f;return leanArt[id]||(leanArt[id]=pxCanvas(38,30,p=>{const b=f*3.2,c=['#d8688c','#e0a050','#8c74d0'][k%3],hs=[[13,18,8,6],[6,10,4.4,3.4],[20,9,4.2,3.2]];for(const[x,h,rx,ry]of[hs[1],hs[2],hs[0]])shroom(p,x+6,27,{c,rx,ry,h,bend:b*h/18,w0:rx>6?2:1.1,w1:rx>6?2.8:1.5,g:'#90fff0',spots:rx>6?[[-.4,-.5,1.5],[.35,-.45,1.2],[0,-.85,1]]:[[-.2,-.5,.9]]});p.outline();p.behind=true;p.ell(19,27,10,2,'#1c164058');p.behind=false;}));};
  defObj('ch03_lean',{w:1,h:1,size:[26,30],art(){},light:{y:-14,r:26,c:'#a0f0e0',a:.55},draw(g,x,y,t,o){const P=ch3.bag||World.player||{px:x,py:y},dx=P.px-x,d=Math.hypot(dx,P.py+16-y);{const w=ch3.bow&&d<ch3.bow?1:0;o._b=(o._b||0)+(w-(o._b||0))*.1;if(o._b>.02){const q=dx<0?-1:1,b=o._b;g.save();g.translate(x+8,y);g.transform(1,0,-q*b*.55,1-b*.38,0,0);g.drawImage(leanPic(o.seed%3,q),-19,-28);g.restore();return;}}const want=d<76?clamp(Math.round(dx/20),-2,2)||(d<30?0:Math.sign(dx)):0;o._f=o._f===undefined?0:o._f+(want-o._f)*.09;g.drawImage(leanPic(o.seed%3,Math.round(o._f)),x-11,y-28);}});
  /** A cap with a spring in it. Squash and boing are done by the script (o.hop counts down). */
  defObj('ch03_bounce',{w:1,h:1,size:[26,22],art(){},label:'Bounce',light:{y:-8,r:24,c:'#ffb0c0',a:.5},draw(g,x,y,t,o){const im=this._i||(this._i=pxCanvas(26,22,p=>{p.limb([[13,12],[13,18]],5,6,'#f0dcd0');p.ell(13,12,10,3.4,'#b85070');p.ball(13,8,12,7.4,'#f06a88',{dither:.5});p.clip();for(const[a,b,s]of[[6,6,2.4],[13,3,2.2],[19,7,2.6],[12,9,1.8]])p.ell(a,b,s,s*.7,'#fff0e0');p.unclip();p.outline();p.behind=true;p.ell(13,19,10,2,'#1c164058');p.behind=false;}));const q=o.hop>0?(o.hop--,Math.sin(o.hop*.5)*o.hop*.013):Math.sin(t*.07+o.seed)*.03;const w=26*(1+q),h=22*(1-q);g.drawImage(im,x+8-w/2,y+1-h,w,h);}});
  /** The bald circle in the clearing: nothing has grown here for ten years. */
  defObj('ch03_circle',{w:11,h:9,flat:true,solid:false,size:[176,144],art(p){const cx=88,cy=74;for(let y=0;y<144;y++)for(let x=0;x<176;x++){const ex=(x-cx)/84,ey=(y-cy)/66,d=Math.hypot(ex,ey)+(vnoise(x/6,y/6,4)-.5)*.035;if(d>1)continue;const n=vnoise(x/14,y/10,9);let c=d>.94?'#5c5478':d>.88?'#8c84a4':d>.8?'#d8d4e4':n>.6?'#c4bcd0':n<.34?'#aea4bc':'#b8b0c6';const a=Math.atan2(ey,ex);if(d<.8&&d>.1&&Math.abs(((a*9/Math.PI+20)%1)-.5)<.03+.012/d)c=mx(c,'#8c84a4',.7);if(d<.16)c=d<.05?'#f4f0ff':d<.1?'#8c84a4':'#d8d4e4';if(hash2(x>>1,y>>1,3)<.015)c='#8c84a4';if(d>.985&&hash2(x>>1,y>>1,6)<.5)continue;p.set(x,y,c);}
    p.set(88,70,'#fff');for(const[x,y]of[[70,82],[72,80],[103,66],[105,68]])p.rect(x,y,2,1,'#8c84a4');}});
}

// ── village things ──
{
  const mx=(a,b,t)=>mix32(a,b,t),R=c=>ramp(c),shade=(p,x,y,rx,ry=2.4)=>{p.behind=true;p.ell(x,y,rx,ry,'#1c164058');p.behind=false;};
  /** Eighteen people drew their dream. It is always the same drawing. */
  defObj('ch03_drawline',{w:4,h:1,size:[72,34],art(p){for(const x of[3,67]){p.rect(x,4,3,27,R('#8c6048')[2]);p.rect(x,4,1,27,R('#8c6048')[3]);p.ell(x+1,4,2.4,2,'#e8788c');}for(let x=5;x<68;x++)p.set(x,8+Math.round(Math.sin((x-5)/63*Math.PI)*3),'#e8d8b8');
    const C=[['#f8f4e4','#f0c040','#5868a8'],['#f0e8f4','#f0d860','#58405c'],['#e8f4ec','#f0b838','#4c7c78'],['#f8ecd8','#f8d048','#8c4c5c'],['#f4f0ec','#f0c848','#48487c']];
    for(let i=0;i<5;i++){const x=8+i*12,y=10+Math.round(Math.sin((i+.7)/5*Math.PI)*3)+(i&1);p.rect(x,y,10,13,C[i][0]);p.rect(x+9,y+1,1,12,'#c8bcc8');p.rect(x,y+12,10,1,'#c8bcc8');p.rect(x+1,y+7,8,4,C[i][2]);p.ell(x+4.5,y+7,3.2,2.2,C[i][1]);p.ell(x+4.5,y+7,1.6,1,'#fffce0');p.rect(x+4,y-1,2,2,'#c06848');if(i===3){p.set(x+4,y+5,'#e03830');p.set(x+5,y+5,'#e03830');p.set(x+4,y+6,'#483040');}else{p.set(x+3,y+5,'#584858');p.set(x+6,y+5,'#584858');}}
    p.outline();shade(p,4,32,4,1.6);shade(p,68,32,4,1.6);}});
  /** Lamp of the village: a firefly lives in it. Unlit until its firefly comes home. */
  const lampArt=(p,on)=>{const w=R('#9c7058');p.limb([[9,33],[8,22],[9,12]],1.6,2.2,w);p.limb([[9,14],[13,9],[17,9]],1,1.3,w);p.line(17,9,17,12,'#58406c');const g=on?R('#ffd860'):R('#7c7898');p.ball(17,18,5.4,6,g,{amb:on?.35:0});if(on){p.ell(17,18,2.6,3,'#fffbd8');}p.rect(14,12,7,2,'#58406c');p.rect(15,24,5,2,'#58406c');p.set(14,16,'#fff');p.set(14,17,'#fff');p.ball(7,31,4,2.4,R('#58b8a8'));p.outline();shade(p,9,33,6);};
  defObj('ch03_lamp',{w:1,h:1,size:[26,36],art(p,o){lampArt(p,!!o.on);},label:'Look'});
  defObj('ch03_lamp_on',{w:1,h:1,size:[26,36],light:{x:12,y:-16,r:58,c:'#ffd070',a:.8},art(p){lampArt(p,true);},label:'Look'});
  /** An escaped firefly, minding its own business. */
  defObj('ch03_spark',{w:1,h:1,size:[16,26],art(){},solid:false,light:{y:-14,r:34,c:'#f0ff90',a:.8,flicker:true},label:'Catch',draw(g,x,y,t,o){const im=BugArt.mini('firefly',Math.sin(t*.01+o.seed)>0?'left':'right',Math.floor(t/12)%2,{}),a=t*.03+o.seed;g.fillStyle='rgba(20,16,50,.2)';g.beginPath();g.ellipse(x+8,y-2,4,1.6,0,0,7);g.fill();g.drawImage(im,Math.round(x+8-im.width/2+Math.sin(a)*4),Math.round(y-im.height-7+Math.cos(a*1.7)*3));}});
  defObj('ch03_goldgrub',{w:1,h:1,size:[16,20],art(){},light:{y:-6,r:22,c:'#ffe070',a:.6,flicker:true},label:'Net',draw(g,x,y,t){const im=BugArt.mini('grub',Math.sin(t*.008)>0?'left':'right',Math.floor(t/26)%2,{gold:true});g.fillStyle='rgba(20,16,50,.25)';g.beginPath();g.ellipse(x+8,y-2,6,2,0,0,7);g.fill();g.drawImage(im,Math.round(x+8-im.width/2),Math.round(y-im.height));const k=Math.floor(t/7)%9;if(k<4){g.fillStyle='#fffbd0';g.fillRect(x+2+((t/63|0)*7)%12,y-4-((t/63|0)*5)%9-k,k===1?2:1,k===1?2:1);}}});
  /** A hammock strung between two toadstools. o.puff: somebody is in it, eyes wide open */
  defObj('ch03_hammock',{w:3,h:1,size:[60,36],variants:1,art(p,o){for(const x of[6,53]){p.limb([[x,33],[x,14]],2.6,2.2,'#e0d0dc');p.ball(x,12,7,5.6,R('#5c94b0'),{dither:.35});p.clip();p.ell(x-2,9,1.6,1.2,'#f0e8f0');p.ell(x+3,12,1.4,1,'#f0e8f0');p.unclip();}
    const r=R('#d87890');for(let x=8;x<=52;x++){const t=(x-8)/44,y=16+Math.sin(t*Math.PI)*11;for(let j=0;j<7;j++)p.set(x,y+j-(t<.1||t>.9?0:2),j===0?r[4]:j<3?((x>>2)&1?r[3]:'#f8e8dc'):j<5?r[2]:r[1]);}
    if(o.puff){p.ball(17,18,4.2,3.8,R('#5880c8'));p.ell(20,20,3,2.6,'#f0c8a0');p.set(20,19,'#282038');p.set(22,19,'#282038');p.rect(19,18,2,1,'#fff');for(let x=24;x<46;x++){const y=20+Math.sin((x-24)/22*Math.PI)*3;p.rect(x,y,1,4,(x>>2)&1?'#b8c8e8':'#88a0d0');}p.rect(45,20,3,3,'#f0c8a0');}
    p.outline();shade(p,6,34,6);shade(p,53,34,6);}});
  /** A round-topped window. Outside: the evening, a cap or two, somebody else's lamp. */
  const winArt=k=>pxCanvas(34,28,p=>{const w=R('#a8746c'),S=[['#4c3c84','#7c5ca4','#b884b0'],['#8c5890','#d08c90','#f4bc90'],['#241c50','#30286c','#443a88'],['#8878b8','#c0a0cc','#e8c8d4']][k];
    p.ell(17,12,14,12,w[1]);p.rect(3,12,28,9,w[1]);p.ell(17,11.5,13,11,w[3]);p.rect(4,12,26,8,w[3]);p.ell(17,12,11,9.4,S[0]);p.rect(6,12,22,7,S[0]);p.clip();
    for(let y=2;y<19;y++)for(let x=6;x<29;x++){const e=((x-17)/11.3)**2+((y-12)/9.7)**2;if(y<12&&e>1)continue;const v=(y-2)/17+((x+y)&1)*.06;p.set(x,y,v>.68?S[2]:v>.36?S[1]:S[0]);}
    for(const[x,y,rx,c]of[[11,17,5,'#5c4890'],[24,15,6,'#744c84']]){p.rect(x-1,y,3,4,mx(c,'#fff0f8',.45));p.ell(x,y-1,rx,2.6,mx(c,S[2],.25));p.ell(x-1,y-2,rx*.6,1.2,mx(c,'#ffd8e8',.35));}
    p.set(12,17,'#ffe090');p.set(23,16,'#ffe090');p.set(24,16,'#ffe090');for(const[x,y]of k===2?[[10,6],[15,4],[21,7],[25,9],[13,10]]:[[14,8],[21,6]])p.set(x,y,k===2?'#fff8d8':'#f8e0b0');p.unclip();
    p.rect(16,2,2,17,w[2]);p.rect(6,11,22,1,w[2]);p.rect(2,20,30,2,w[4]);p.rect(2,22,30,2,w[1]);p.outline();});
  const winC=[],winK=()=>flag('c3_done')?3:c3Night()?2:c3Late()?1:0,winPatch=[];
  defObj('ch03_window',{w:2,h:1,solid:false,size:[34,28],art(){},light:{x:16,y:14,r:30,c:'#e8a8c8',a:.4},draw(g,x,y){const k=winK();g.drawImage(winPatch[k]||(winPatch[k]=pxCanvas(48,28,p=>{const c=['#d8a0e81c','#ffc08a34','#90a8ff20','#f0c8f01c'][k];for(let j=0;j<26;j++)for(let i=0;i<24;i++){if(i===11||i===12||j===12)continue;p.set(3+j*.4+i,j,c);}})),x,y+1);g.drawImage(winC[k]||(winC[k]=winArt(k)),x-1,y-26);}});
  /** Your bag, on the floor, being leaned at */
  defObj('ch03_bag',{w:1,h:1,size:[18,18],art(p){const r=R('#d8a040');p.ball(9,11,6,5.4,r,{dither:.4});p.rect(4,7,10,3,r[1]);p.rect(5,7,8,1,r[4]);p.rect(7,10,4,4,'#c84838');p.rect(8,11,2,1,'#f8e8a0');p.curve(6,7,9,1,12,7,'#8c5828');p.outline();shade(p,9,16,6,1.6);}});
  defObj('ch03_cheese',{w:2,h:1,size:[34,30],art(p,o){const w=R('#a87848');p.rect(3,20,28,4,w[2]);p.rect(3,20,28,1,w[4]);p.rect(5,24,3,5,w[1]);p.rect(26,24,3,5,w[1]);const r=R('#f0c048');for(let y=0;y<9;y++)for(let x=-11;x<=11;x++){const q=(x/11.4)**2;if(q<=1)p.set(17+x,11+y+Math.sqrt(1-q)*3.4,y===0?r[3]:x>5?r[1]:r[2]);}p.ell(17,10,11,4.2,r[3]);p.ell(15,9,7,2,r[4]);p.ell(12,16,1.6,1.4,r[0]);p.ell(20,18,1.4,1.2,r[0]);p.ell(23,15,1,1,r[0]);p.set(14,14,'#482830');p.set(19,14,'#482830');p.line(15,17,18,17,'#482830');if(o.cut){p.poly([[17,10],[28,8],[28,15],[19,15]],'#00000000');}p.rect(8,4,1,5,'#a87848');p.rect(5,2,8,4,'#f8f4e4');p.rect(6,3,5,1,'#8c6c60');p.outline();}});
  /** Le Sty: one table, for one. */
  defObj('ch03_table',{w:3,h:2,size:[56,46],light:[{x:8,y:-34,r:28,c:'#ffd080',a:.8},{x:40,y:-34,r:28,c:'#ffd080',a:.8}],art(p,o){const c=R('#f4ece8');p.ell(28,25,25,9,c[2]);for(let x=3;x<=53;x++){const k=Math.sqrt(Math.max(0,1-((x-28)/25.4)**2)),y=25+k*9,h=11+Math.sin(x*.7)*1.6;for(let j=0;j<h;j++)p.set(x,y+j,Math.sin(x*.7)>.3?c[1]:mx(c[2],c[1],.3));}p.ell(28,23,25,9,c[3]);p.ell(26,22,20,6,c[4]);
    for(const x of[12,44]){p.rect(x-1,9,3,12,R('#d8a838')[2]);p.rect(x-3,20,7,2,R('#d8a838')[1]);p.rect(x-1,4,3,6,'#fff8e8');p.rect(x,1,1,3,'#f8b030');p.set(x,2,'#fff8c0');}
    if(o.plate){p.ell(28,24,10,3.6,'#b8a8c0');p.ell(28,23,10,3.6,'#ffffff');p.ell(28,23,7,2.2,'#e8e0f0');p.ball(28,19,5,4,R('#f0c048'));}else{const s=R('#b8c4d4');p.ell(28,25,11,3.6,s[0]);p.ball(28,20,9.6,8,s,{spec:true});p.rect(27,10,3,3,s[3]);p.poly([[17,20],[39,20],[39,28],[17,28]].map(([x,y])=>[x,y+30]),s[1]);p.ell(28,25,11,2,s[1]);}
    p.outline();shade(p,28,43,24,2.6);}});
  defObj('ch03_chaise',{w:3,h:1,size:[52,32],art(p){const r=R('#9c3c68'),g=R('#d8a838');p.ball(9,13,7,10,r,{dither:.4});p.rect(6,14,40,9,r[2]);p.rect(6,14,40,2,r[4]);p.rect(6,20,40,3,r[1]);for(const x of[13,20,27,34,41])p.set(x,17,g[4]);p.ball(45,17,4.4,6,r,{dither:.4});p.rect(5,23,41,2,g[2]);p.rect(5,23,41,1,g[4]);for(const x of[7,42]){p.rect(x,25,3,4,g[1]);}p.outline();shade(p,26,29,22);}});
  /** Le Sty's walls: velvet, with gold cord */
  defObj('ch03_drape',{w:2,h:1,solid:false,size:[34,42],variants:1,art(p){const r=R('#8c2c58');for(let x=0;x<34;x++){const w=Math.sin(x*.75)*.5+.5;for(let y=4;y<40+w*2;y++)p.set(x,y,w>.75?r[3]:w>.4?r[2]:w>.15?r[1]:r[0]);}p.rect(0,2,34,3,'#d8a838');p.rect(0,2,34,1,'#f8e088');for(let x=2;x<34;x+=5){p.rect(x,5,1,3,'#f0c858');p.set(x,8,'#d8a838');}}});
  /** Iris's wall: a number for every day. They go down. */
  defObj('ch03_tally',{w:4,h:1,solid:false,size:[66,28],art(p){p.rect(1,1,64,24,'#33283c');p.rect(2,2,62,22,'#4c5c58');p.rect(2,2,62,1,'#66786c');const F={0:'757',1:'262',2:'653',3:'636',4:'571',5:'646',6:'475',7:'711',8:'777',9:'751'};const D=(x,y,s,c)=>{for(const ch of s){F[ch]&&[...F[ch]].forEach((n,j)=>{for(let b=0;b<3;b++)if((+n>>(2-b))&1)p.set(x+b,y+j,c);});x+=4;}};let n=3653;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const c=j===3&&i===3?'#f8d048':'#c8d4c8';D(5+i*15,4+j*4,String(n),c);if(!(j===3&&i===3))p.line(5+i*15,5+j*4,19+i*15,5+j*4,'#8ca49888');n-=j<2?1:j===2?9:131;}p.ring(57,18,9,4,'#e86858',1);p.outline();}});
  /** Witches' butter: a real fungus, and exactly as described */
  defObj('ch03_butter',{w:3,h:1,size:[54,28],light:{y:-12,r:30,c:'#ffc060',a:.6},variants:1,art(p,o){const r=R('#7c5a4c');p.limb([[5,18],[48,18]],7,7.4,r);p.ell(6,18,5.4,6.6,'#c8a07c');p.ring(6,18,4,5,'#a07858',1);p.ring(6,18,2,2.6,'#a07858',1);p.clip();for(let i=0;i<7;i++)p.line(14+i*5,13+i%3*3,19+i*5,13+i%3*3,r[1]);for(let i=0;i<9;i++)p.ell(12+i*4.4,11+(i%2),2.6,1.6,'#6c9c74');p.unclip();if(!o.bare){const b=R('#f8a830');for(const[x,y,s]of[[24,10,5],[30,9,5.4],[36,11,4.6],[27,14,4],[33,14,4.4],[21,13,3.4]])p.ball(x,y,s,s*.8,b,{dither:.35,spec:true});for(const[x,y]of[[25,11],[31,10],[36,12],[29,14]])p.curve(x-2,y,x,y+2,x+2,y,b[1]);}p.outline();shade(p,27,26,23);}});
  /** Cans of Quiet. 100% nothing. */
  defObj('ch03_cans',{w:2,h:1,size:[34,34],art(p){const can=(x,y)=>{const r=R('#a8b0b8');p.rect(x,y,8,10,r[2]);p.rect(x,y,2,10,r[3]);p.rect(x+6,y,2,10,r[1]);p.rect(x,y,8,1,r[4]);p.rect(x,y+3,8,4,'#5c6470');p.rect(x+2,y+4,4,1,'#e8ecf0');};for(const[x,y]of[[2,22],[12,22],[22,22],[7,12],[17,12],[12,2]])can(x,y);p.outline();shade(p,17,32,15,1.6);}});
  /** The lid of a jam jar, with holes punched in it. Lying in the middle of nothing. */
  defObj('ch03_lid',{w:1,h:1,flat:true,solid:false,size:[16,16],art(p){p.ell(8,9,5.4,3.6,'#5c4c5c');p.ell(8,8,5.4,3.6,'#b88868');p.ell(8,8,4,2.6,'#d0a078');for(const[x,y]of[[6,7],[9,7],[8,9],[10,9],[6,9]])p.set(x,y,'#3c2c40');p.set(5,6,'#fff0d8');}});
  /** Dug-out hollow with a spore-bather's head sticking out */
  defObj('ch03_mound',{w:1,h:1,flat:true,solid:false,size:[30,18],art(p){const r=R('#6d5468');p.ell(15,10,13,6.4,r[1]);p.ell(15,9,12,5.6,r[2]);p.ell(15,10,8,3.4,r[0]);for(let i=0;i<9;i++)p.ell(15+Math.cos(i*.7)*12,9+Math.sin(i*.7)*5.6,2,1.4,i&1?r[3]:r[2]);}});
  /** An extraordinary boot. Somebody lives in it. */
  defObj('ch03_boot',{w:1,h:1,size:[26,30],frames:2,fps:.7,art(p,o,v,f){const r=R('#9c6844'),g=R('#58a848');
      p.ball(13,9,6.6,5,g,{dither:.3});for(const x of[8,18]){p.ball(x,4,2.6,2.6,g);p.ell(x,4,1.5,f?.4:1.5,f?g[1]:'#fff8d0');if(!f)p.rect(x-.5,3.5,1,1,'#20203c');}p.line(8,10,18,10,g[0]);p.set(7,9,g[0]);p.set(19,9,g[0]);
      p.gpoly([[7,12],[19,12],[19,20],[24,22],[25,27],[7,27]],r,{dither:.5});p.rect(7,12,12,2,r[4]);p.rect(7,14,12,1,r[1]);p.rect(6,26,20,2,'#5c3c34');p.rect(6,26,20,1,'#7c5444');for(let i=0;i<3;i++)p.line(14,16+i*2,18,17+i*2,'#f0dcb8');p.ell(9,21,2,2.6,r[1]);p.ell(12,12,2,1.4,g[3]);p.ell(16,12,1.6,1.3,g[3]);p.outline();p.behind=true;p.ell(15,28,10,1.8,'#1c164058');p.behind=false;}});
  /** Paper lanterns for the night in the clearing are just lights; this is a picnic nobody planned */
  defObj('ch03_snacks',{w:2,h:1,flat:true,solid:false,size:[36,24],art(p){for(let y=0;y<18;y++)for(let x=0;x<32;x++)p.set(2+x+(y>>2),3+y,((x>>2)+(y>>2))&1?'#e87888':'#fff4ec');p.ball(12,10,4,3,R('#f0c048'));p.ball(21,9,3,2.6,R('#d88858'));p.ball(26,13,3,2.4,R('#e8d0a0'));p.rect(14,14,6,3,'#8cb0d8');p.outline();}});
  /** Inside the mushrooms everything is made of mushroom */
  THEMES.ch03_in={ground:['wood','#cfa58c'],tall:'#58a868',path:'#c89c80',sand:'#e0ccb0',mud:'#8c6474',moss:'#80a078',water:'#6a62c0',cliff:['#e8d8d4','#a07c94'],pave:'#d8c8c8',road:'#a090a0',planks:'#b88468',floor:'#cda288',floor2:'#dcc8d0',rug:'#7c5ca4',metal:'#a8a0b0',myc:'#ece4f0',goo:'#60d060',wall:['#e6d2d2','#7c5c80'],wallstyle:'shroom',floorstyle:'wood',flower:['#f0a0e0'],scatter:0};
  THEMES.ch03_sty={...THEMES.ch03_in,floor:'#8c3c54',floor2:'#e8dcd4',rug:'#c89838',wall:['#5c2444','#3c1830'],ground:['wood','#8c3c54']};delete THEMES.ch03_sty._r;
}

// ══ THE LUNCHBOX ══════════════════════════════════════════════
// A close-up that lies under the talking: a tin, two pairs of hands, and somebody asleep.
// ch3.box is the open picture. Scripts set its targets (lid, jesse, you, wake) and wait.
{
  const W=240,H2=216,R=c=>ramp(c),mx=(a,b,t)=>mix32(a,b,t);let A=null;
  const TIN=['#5c1c2c','#8c3038','#c04c44','#dc7058','#f4a07c'],STEEL=['#5c6078','#8c94ac','#b8c0d0','#dce4ec','#ffffff'];
  // where the fork went in, and somebody went round every one with a file
  const HOLES=[];for(let j=0;j<4;j++)for(let i=0;i<7;i++)HOLES.push([20+i*10+(hash2(i,j,7)*3|0),13+j*8+(hash2(j,i,3)*2|0)]);
  const tray=(p,x,y,w,h,c,r=5)=>{for(let j=0;j<h;j++){const k=Math.min(j,h-1-j),q=k<r?Math.round(r-Math.sqrt(r*r-(r-k)**2)):0;p.rect(x+q,y+j,w-q*2,1,c);}};
  const art=()=>A||(A={
    lid:pxCanvas(120,56,p=>{tray(p,0,0,120,56,TIN[1],7);tray(p,1,0,118,54,TIN[2],7);tray(p,3,2,114,49,TIN[3],6);tray(p,4,4,112,46,TIN[2],5);p.clip();for(let y=4;y<50;y++)for(let x=4;x<116;x++)if((x+y*1.7+vnoise(x/9,y/7,3)*16)%74<20)p.set(x,y,mx(TIN[2],TIN[3],.55));
      for(const[x,y,a,b]of[[100,14,7,5],[94,42,9,4],[9,36,5,6]]){p.ell(x,y,a,b,TIN[1]);p.ell(x+1,y+1,a-1.5,b-1.5,mx(TIN[2],TIN[1],.4));p.ell(x+2,y+2,a*.4,b*.3,TIN[3]);}
      for(const[x,y]of[[2,20],[117,30],[60,1],[30,53],[88,52],[112,6]])p.rect(x,y,2+(x%3),1,STEEL[1]);p.unclip();
      for(const[x,y]of HOLES){p.ell(x,y,2.6,2.2,STEEL[2]);p.ell(x,y-.3,2.6,1.9,STEEL[3]);p.ell(x,y,1.5,1.2,'#2c1424');}
      // a sticker of a moth, mostly thumbed off
      p.ell(103,28,8,7,'#f4e8cc');p.ell(103,28,7,6,'#fff8e0');p.ball(99,27,3.4,3,R('#e0a050'));p.ball(107,27,3.4,3,R('#e0a050'));p.rect(102,24,2,8,'#6c4830');p.rect(108,31,4,3,'#dcc8a8');p.outline();}),
    inn:pxCanvas(120,44,p=>{tray(p,0,0,120,44,STEEL[0],7);tray(p,2,2,116,41,STEEL[1],6);p.clip();for(let y=2;y<43;y++)for(let x=2;x<118;x++)if((x*.8+y)%60<17)p.set(x,y,STEEL[2]);p.unclip();for(const[x,y]of HOLES){p.ell(119-x,43-y*.8,2.2,1.8,STEEL[0]);p.ell(119-x,43-y*.8,1.4,1.1,'#ffe8b0');}p.outline();}),
    body:pxCanvas(120,92,p=>{tray(p,0,2,120,86,TIN[0],8);tray(p,1,2,118,84,TIN[1],8);
      p.rect(1,56,118,24,TIN[2]);for(let y=56;y<80;y++)for(let x=1;x<119;x++)if((x+y*1.7)%74<16)p.set(x,y,TIN[3]);p.rect(1,56,118,2,TIN[4]);p.rect(3,82,114,2,TIN[0]);p.rect(1,72,118,1,TIN[1]);
      tray(p,0,0,120,58,STEEL[0],7);tray(p,1,0,118,56,STEEL[3],7);tray(p,4,3,112,51,'#3c2c48',6);
      // a clean tea towel, folded to fit
      p.clip();for(let y=8;y<54;y++)for(let x=6;x<114;x++){const e=(x-60)/55,f=(y-30)/23,d=e*e+f*f;if(d>1.02+hash2(x>>2,y>>2,5)*.12)continue;const st=((x+(y>>1))%14<2)||(y%11<2);let c=st?'#7ca8c4':'#f4ecdc';if(d>.78)c=mx(c,'#6c587c',.34);else if((x*3+y*5)%31<2)c=mx(c,'#b0a0b8',.3);p.set(x,y,c);}p.unclip();
      p.rect(52,58,16,12,STEEL[1]);p.rect(53,58,14,11,STEEL[2]);p.rect(53,58,14,2,STEEL[4]);p.rect(57,63,6,3,STEEL[0]);
      for(const[x,y]of[[12,66],[96,62],[84,76],[30,77]])p.rect(x,y,3,1,STEEL[1]);p.ell(24,66,6,3.4,TIN[1]);p.ell(25,67,4,2,mx(TIN[2],TIN[1],.5));p.outline();}),
    pillow:pxCanvas(64,30,p=>{p.ell(33,20,28,8,'#6c587c70');const r=R('#e8d0a8');p.ball(32,14,28,11,r,{dither:.35});for(const[x,y]of[[5,6],[59,6],[6,22],[58,22]])p.ball(x,y,4,3.4,r);p.clip();for(let x=8;x<58;x+=8)p.curve(x,3,x+(x<32?-3:3),14,x,25,'#c87868');p.ell(32,13,13,5.4,mx('#e8d0a8','#a07c70',.45));p.unclip();p.outline();}),
    curl:[0,1].map(f=>pxCanvas(44,36,p=>{const r=['#28284c','#485880','#7088a4','#98b4c0','#c4dcdc'],cy=19-f*.6,ry=13.4+f*.9;p.ball(22,cy,16,ry,r,{dither:.4,amb:.06});p.clip();for(let i=-3;i<=3;i++){const a=i*5.1;p.curve(22+a*.5,cy-ry-1,22+a*1.35,cy,22+a*.5,cy+ry+1,r[0]);p.curve(23+a*.5,cy-ry-1,23+a*1.35,cy,23+a*.5,cy+ry+1,r[3]);}p.unclip();
      p.ball(12,cy+5,5.4,4.6,r);p.line(9,cy+5,12,cy+6,'#20203c');p.line(12,cy+6,14,cy+5,'#20203c');p.set(9,cy+8,'#e89ca0');p.set(10,cy+8,'#e89ca0');p.curve(9,cy+1,5,cy,6,cy+4,r[1]);p.outline();})),
    up:[0,1,2].map(f=>pxCanvas(56,46,p=>{const r=['#28284c','#485880','#7088a4','#98b4c0','#c4dcdc'];for(const s of[-1,1])for(let i=0;i<4;i++)p.limb([[28+s*(6+i*4),33],[28+s*(9+i*5),41-i]],1.3,.9,'#98a0b4');
      p.ball(28,21,20,16,r,{dither:.4,amb:.06});p.clip();for(let k=0;k<3;k++)for(let a=Math.PI;a<Math.PI*2;a+=.025){const c=Math.cos(a),s=Math.sin(a);p.set(28+c*(17.6-k*2.2),24+s*(16-k*3.4),r[0]);p.set(28+c*(16.8-k*2.2),25.2+s*(16-k*3.4),r[4]);}p.unclip();
      p.ball(28,29,12.6,10.4,r,{dither:.35,amb:.12});p.line(16.6,25,20,20,r[1]);p.line(39.4,25,36,20,r[1]);
      for(const s of[-1,1]){p.curve(28+s*4,20,28+s*9,9,28+s*15,12-(f===1?1:0),r[1],2);p.curve(28+s*15,12,28+s*19,13,28+s*18,18,r[2]);
        const x=28+s*5.6;if(f===2){p.line(x-3,30,x+3,30,'#20203c');p.line(x-2,31,x+2,31,'#20203c');}else{p.ell(x,29,3.5,4.3,'#1c1834');p.ell(x,31,2.4,1.8,'#58509c');p.rect(x-2,26,2,2,'#ffffff');p.set(x+1,31,'#c8c0f0');}
        p.rect(28+s*10-1,33,3,2,'#e89ca0');}
      p.curve(26,36,28,37.4,30,36,'#28284c');p.outline();})),
    hand:(()=>{const mk=(sl,cu,sk)=>pxCanvas(100,150,p=>{p.limb([[8,2],[36,66],[62,104]],19,14.5,sl);p.clip();const r=R(sl);for(const[a,b,c,d]of[[0,30,30,40],[16,62,46,58],[34,94,58,84]])p.curve(a,b,(a+c)/2,(b+d)/2+5,c,d,r[1]);p.unclip();p.limb([[63,106],[69,112]],15,14,cu);
        const k=R(sk);p.ball(76,117,12,11,k,{dither:.4});for(let i=0;i<4;i++)p.limb([[79,110+i*6.4],[92-(i===3?3:0),111+i*6.6]],3.4,3,k);for(let i=0;i<4;i++)p.rect(90-(i===3?3:0),109+i*6.6,3,2,k[4]);for(let i=1;i<4;i++)p.line(80,107+i*6.5,90,108+i*6.5,k[1]);p.outline();});
      return{jesse:mk('#2c9c90','#247c78','#a4623c'),you:mk('#d84034','#f4ecdc','#f0bc94')};})(),
  });
  Scenes.register('ch03box',{
    enter(a){art();ch3.box=this;const o=a||{};this.lid=this.lidTo=o.lid||0;this.jesse=this.jesseTo=o.jesse||0;this.you=this.youTo=o.you||0;this.wake=0;this.wakeTo=0;this.dy=o.still?0:-130;this.t=0;this.pop=0;
      const hud=World.nohud;World.nohud=true;World.draw();World.nohud=hud;this.bg=makeCanvas(40,36);const g=this.bg.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(SCREEN,0,SCREEN.height*.09,SCREEN.width,SCREEN.height*.82,0,0,40,36);},
    update(){this.t++;this.dy*=.88;if(Math.abs(this.dy)<.5)this.dy=0;const q=(k,v)=>{const d=this[k+'To']-this[k];this[k]+=clamp(d,-v,v);};q('lid',.035);q('jesse',.014);q('you',.03);q('wake',.02);if(Test.fast)for(const k of['lid','jesse','you','wake'])this[k]=this[k+'To'];},
    leave(){ch3.box=null;},
    draw(){const g=X,a=art();g.save();g.imageSmoothingEnabled=true;g.drawImage(this.bg,-12,-12,504,456);g.globalAlpha=.42;g.fillStyle='#3a1c3c';g.fillRect(0,0,GW,GH);g.globalAlpha=1;const v=g.createRadialGradient(240,170,40,240,190,330);v.addColorStop(0,'rgba(255,214,150,.34)');v.addColorStop(.5,'rgba(255,190,140,.06)');v.addColorStop(1,'rgba(30,10,40,.55)');g.fillStyle=v;g.fillRect(0,0,GW,GH);
      g.imageSmoothingEnabled=false;g.scale(2,2);for(let i=0;i<16;i++){const x=(hash2(i,2)*260+Math.sin(this.t*.008+i)*14)%W,y=((hash2(3,i)*200-this.t*(.06+i%4*.03))%200+200)%200;g.globalAlpha=.25+.25*Math.sin(this.t*.03+i*2);g.fillStyle=i%3?'#ffe8b0':'#ffd0e0';g.fillRect(x,y,i%4?1:2,i%4?1:2);}g.globalAlpha=1;
      const bob=Math.sin(this.t*.03)*1,y0=48+this.dy+bob,x0=60;const s=ease.inOut(clamp(this.lid,0,1)),k=Math.cos(s*Math.PI*.72);
      g.fillStyle='rgba(20,8,30,.35)';g.beginPath();g.ellipse(120,y0+92,64,7,0,0,7);g.fill();
      const hands=(im,q,top)=>{if(q<=0)return;const e=ease.inOut(clamp(q,0,1));for(const m of[1,-1]){g.save();g.translate(120,y0+(top?26:56));g.scale(m,top?1:-1);g.drawImage(im,-147,-117-(1-e)*160);g.restore();}};
      hands(a.hand.jesse,this.jesse,true);
      if(k<0){const h=44*-k;g.drawImage(a.inn,x0,y0+2-h,120,h);}
      g.drawImage(a.body,x0,y0);
      if(this.lid>.05){g.drawImage(a.pillow,88,y0+20);const w=this.wake;const br=Math.sin(this.t*.045)>.1?1:0;
        if(w<.5)g.drawImage(a.curl[w>0?0:br],98+(w>0&&this.t%6<3?1:0),y0+4);else{const f=this.t%210<7?2:(this.t%160<16?1:0);const r=ease.out(clamp((w-.5)*2,0,1));g.drawImage(a.up[f],92,y0-2+(1-r)*8,56,46*(.8+r*.2));}}
      if(k>=0){const h=56*k;g.drawImage(a.lid,x0,y0+(56-56)*0,120,Math.max(1,h));}
      hands(a.hand.you,this.you,false);g.restore();}
  });
  /** Put the picture up without waiting for it to come down again. */
  ch3.show=o=>{Scenes.push('ch03box',o);return ch3.box;};ch3.hide=()=>{if(ch3.box&&Scenes.top===ch3.box)Scenes.pop();ch3.box=null;};
}

// ══ THE QUICK WAY DOWN ════════════════════════════════════════
// Two hundred feet, one parachute mushroom, nothing you can lose. Steer into the golden spores; the pink caps are springy.
{
  const R=c=>ramp(c),mx=(a,b,t)=>mix32(a,b,t);
  /** Parachute caps on a rack, straining at their strings */
  const chute=(p,x,y,rx,c)=>{const r=R(c);p.ball(x,y,rx,rx*.72,r,{dither:.45});p.clip();for(const q of[-.55,0,.5])p.ell(x+q*rx,y-rx*.3+Math.abs(q)*3,rx*.17,rx*.13,'#fff4e4');p.rect(x-rx-1,y+rx*.3,rx*2+3,rx,'#00000000');p.unclip();for(let i=-3;i<=3;i++)p.ell(x+i*rx*.29,y+rx*.3,rx*.17,rx*.16,r[i&1?1:3]);for(let i=-rx+2;i<rx-1;i+=3)p.line(x+i,y+rx*.36,x+i*.5,y+rx*.52,'#f4dce8');};
  defObj('ch03_quick',{w:2,h:1,size:[44,60],art(){},label:'Step off',light:{x:16,y:-34,r:40,c:'#ffd0a0',a:.5},draw(g,x,y,t){const A=this._a||(this._a={rack:pxCanvas(44,30,p=>{const w=R('#9c7058');for(const q of[5,38])p.limb([[q,28],[q,8]],2,1.8,w);p.limb([[3,12],[41,12]],1.5,1.5,w);p.rect(12,15,20,11,'#f8ecd0');p.rect(12,15,20,1,'#fffaf0');p.rect(12,25,20,1,'#c8a888');p.line(22,17,22,22,'#c04c44');p.line(19,20,22,23,'#c04c44');p.line(25,20,22,23,'#c04c44');p.outline();p.behind=true;p.ell(22,28,20,2,'#1c164058');p.behind=false;}),caps:['#f0a058','#d8709c','#8cb0e0'].map((c,i)=>pxCanvas(28,22,p=>{chute(p,14,10,i===1?11:9.5,c);p.outline();}))});
    [[7,30],[22,39],[37,30]].forEach(([q,h],i)=>{const b=Math.sin(t*.05+i*2)*1.6,sx=Math.sin(t*.03+i)*1.5;g.strokeStyle='#e8d8e0';g.lineWidth=1;g.beginPath();g.moveTo(x-6+q,y-17);g.lineTo(x-6+q+sx,y-h+b);g.stroke();g.drawImage(A.caps[i],Math.round(x-20+q+sx),Math.round(y-h-13+b));});g.drawImage(A.rack,x-6,y-29);}});
  /** The way back up: a very large mushroom with a very large spring in it */
  defObj('ch03_spring',{w:2,h:1,size:[46,36],art(){},label:'Bounce',light:{x:16,y:-12,r:44,c:'#ffd890',a:.6},draw(g,x,y,t,o){const im=this._i||(this._i=pxCanvas(48,34,p=>{const r=R('#f0a848');p.limb([[24,20],[24,29]],9,11,'#f0dcd0');for(let i=0;i<4;i++)p.line(14,21+i*3,34,20+i*3,'#c8a0a8');p.ell(24,18,21,5.4,'#a85c34');p.ball(24,13,22.4,11.6,r,{dither:.5});p.clip();p.ring(24,9,13,5,'#fff4dc',2);p.ring(24,9,5.4,2.4,'#fff4dc',2);p.unclip();p.outline();p.behind=true;p.ell(24,31,18,2.6,'#1c164058');p.behind=false;}));const q=o.hop>0?(o.hop--,Math.sin(o.hop*.5)*o.hop*.014):Math.sin(t*.06)*.03,w=48*(1+q),h=34*(1-q);g.drawImage(im,x+16-w/2,y+2-h,w,h);}});
  let F=null;const pics=()=>F||(F={
    chute:pxCanvas(56,40,p=>{chute(p,28,20,24,'#f0a058');p.outline();}),small:pxCanvas(28,20,p=>{chute(p,14,10,11,'#a8c890');p.outline();}),
    far:pxCanvas(240,320,p=>{for(const[x,w,c]of[[14,7,0],[58,5,1],[104,8,0],[150,5,1],[196,9,0],[230,5,1]]){for(let y=0;y<320;y++){const q=x+Math.sin(y/320*Math.PI*2+x)*5;p.rect(q-w/2,y,w,1,c?'#4a4080':'#54488c');p.rect(q-w/2,y,2,1,'#6456a0');}}for(const[x,y,r]of[[14,60,24],[104,190,30],[196,120,28],[58,270,20],[150,20,18],[230,240,18]]){p.ell(x,y+r*.3,r,r*.3,'#40386f');p.ball(x,y,r,r*.62,['#3c3470','#4c4284','#5a4e94','#6a5ca4','#8070b4']);p.clip();for(let i=0;i<4;i++)p.ell(x-r*.6+i*r*.42,y-r*.25+(i&1)*4,2.4,1.6,'#8c7cc0');p.unclip();}}),
    mid:pxCanvas(240,400,p=>{for(const[x,w]of[[-2,20],[242,22]]){for(let y=0;y<400;y++){const q=x+Math.sin(y/400*Math.PI*4+x)*4;for(let i=0;i<w;i++)p.set(q-w/2+i,y,i<w*.25?'#a090c4':i<w*.6?'#8c7cb4':'#6c5c98');}}for(const[x,y,r,c]of[[2,90,34,'#7c5ca4'],[240,250,38,'#5c7ca8'],[6,330,24,'#985c8c']]){p.ell(x,y+r*.34,r*.95,r*.26,'#6ce0c8');p.ball(x,y,r,r*.6,R(mixHex(c,'#4c4088',.25)),{dither:.5});p.clip();for(let i=0;i<6;i++)p.ell(x-r*.7+i*r*.28,y-r*.2+(i%2)*6,3,2,'#c8b8e0');p.unclip();}}),
    cap:pxCanvas(92,46,p=>{p.ell(46,26,40,7,'#a84868');for(let i=-36;i<37;i+=4)p.line(46+i*.8,24,46+i,30,'#f8b8c0');p.ball(46,20,42,17,R('#f06a88'),{dither:.5});p.clip();for(const[x,y,q]of[[20,16,5],[40,9,4.4],[60,15,5.4],[76,21,3.6],[32,23,3]])p.ell(x,y,q,q*.62,'#fff0e4');p.unclip();p.outline();}),
    ham:pxCanvas(108,40,p=>{const r=R('#d87890');for(let x=4;x<104;x++){const u=(x-4)/100,y=6+Math.sin(u*Math.PI)*20;for(let j=0;j<9;j++)p.set(x,y+j,j<1?r[4]:(x>>2)&1?r[3]:'#f8e8dc');p.rect(x,y+8,1,2,r[1]);}p.ball(38,18,7,6,R('#5880c8'));p.ell(42,21,5,4,'#f0c8a0');p.rect(41,19,2,3,'#282038');p.rect(45,19,2,3,'#282038');p.outline();}),
    ground:pxCanvas(240,130,p=>{for(let x=0;x<240;x++){const y=16+Math.sin(x*.05)*3+Math.sin(x*.13)*1.5;for(let j=y|0;j<130;j++){const d=j-y;p.set(x,j,d<2?'#a8c88c':d<14?((x*3+j*7)%11<2?'#94b87c':'#88ac74'):d<16?'#4c4470':'#6a62c0');}if(x%17===3)p.line(x,y,x+2,y-5,'#6c9464');}for(let i=0;i<22;i++)p.rect(hash2(i,1)*230,40+hash2(1,i)*80,8,1,'#8c84d8');for(const[x,c]of[[30,'#f0a0e0'],[72,'#fff0c0'],[150,'#f0a0e0'],[206,'#fff0c0']]){p.rect(x,13,1,5,'#6c9464');p.ell(x,12,2,2,c);}p.outline();}),
  });
  Scenes.register('ch03float',{
    LEN:1640,
    enter(){pics();Object.assign(this,{x:120,vx:0,y:0,vy:.2,t:0,got:0,down:0,parts:[],pop:0,slug:null,hi:0});this.sp=[];for(let i=0;i<50;i++)if(i%10<8)this.sp.push({x:120+Math.sin(i*.4)*58+Math.sin(i*.16+1)*20,y:180+i*27});this.caps=[[330,-1],[610,1],[1010,-1],[1300,1]].map(([y,d])=>({y,x:120+d*88,d,q:0}));},
    update(){this.t++;if(Test.fast){if(this.t>2)Scenes.pop({win:true,score:24});return;}
      for(const p of this.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.l--;}this.parts=this.parts.filter(p=>p.l>0);if(this.pop>0)this.pop--;for(const c of this.caps)c.q*=.93;
      if(this.down){this.down++;if(this.down>24&&this.down<56&&(Input.pressed('a')||Input.tap))this.down=56;if(this.down===56)Fx.to(1,14,'#443a80');if(this.down>71)Scenes.pop({win:true,score:this.got});return;}
      let a=0;if(Input.held('left'))a--;if(Input.held('right'))a++;const h=Input.hold;if(h&&!a){const d=h.x/2-this.x;if(Math.abs(d)>7)a=Math.sign(d);}if(a)this.led=1;
      this.vx=clamp(this.vx+a*.085,-2.1,2.1)*(a?.99:.955);this.x+=this.vx;if(this.x<34||this.x>206){this.x=clamp(this.x,34,206);this.vx*=-.5;}
      const want=Input.held('down')?2.3:1.3;this.vy+=clamp(want-this.vy,-.05,.05);this.y+=this.vy;
      for(const c of this.caps)if(this.vy>0&&this.y>c.y-16&&this.y<c.y&&Math.abs(this.x-c.x)<43){this.vy=-2.5;this.vx=-c.d*1.9;c.q=1;Sfx('bounce');Input.buzz(20);for(let i=0;i<5;i++)this.sp.push({x:120-c.d*(i*9-16),y:c.y-30+i*15});this.puff(this.x,c.y-14,'#ffb0c8',10);}
      for(const s of this.sp)if(!s.got&&Math.hypot(s.x-this.x,s.y-(this.y-6))<19){s.got=1;this.got++;this.pop=8;Sfx('coin',{v:.5});this.puff(s.x,s.y,'#ffe880',5);}
      // you are not the only one using it
      if(!this.slug&&this.y>640)this.slug={x:this.x>120?46:194,y:this.y-150,t:0};const g=this.slug;if(g){g.t++;const by=g.t<330?this.y+22:this.y+400;g.y+=clamp((by-g.y)*.045,-1,g.t<330?4:5);g.x+=((this.x>120?54:186)-g.x)*(g.t<330?.02:0);if(g.t===330)Sfx('whoosh',{v:.5});}
      if(this.y>=this.LEN){this.y=this.LEN;this.down=1;Sfx('land');Fx.shake(2,8);this.puff(this.x,this.y+16,'#d8f0c0',16);}},
    puff(x,y,c,n){for(let i=0;i<n;i++)this.parts.push({x,y,vx:rnd(-1.4,1.4),vy:rnd(-1.6,.4),c,l:24+rnd(0,16)});},
    draw(){const g=X,p=pics(),cam=Math.min(this.y-78,this.LEN-112),k=clamp(this.y/this.LEN,0,1);g.save();const s=g.createLinearGradient(0,0,0,432);s.addColorStop(0,mixHex('#b89cd0','#443a80',k));s.addColorStop(1,mixHex('#6c5ca8','#5c7ca0',k*k));g.fillStyle=s;g.fillRect(0,0,480,432);g.scale(2,2);g.imageSmoothingEnabled=false;
      const tile=(im,h,f)=>{const o=-(((cam*f)%h)+h)%h;for(let y=o;y<216;y+=h)g.drawImage(im,0,Math.round(y));};g.globalAlpha=.55;tile(p.far,320,.35);g.globalAlpha=.9;tile(p.mid,400,.7);g.globalAlpha=1;
      for(let i=0;i<26;i++){const x=(hash2(i,5)*260+Math.sin(this.t*.01+i)*12)%240,y=((hash2(6,i)*240-cam*(.5+i%3*.2))%240+240)%240;g.globalAlpha=.35;g.fillStyle=i%4?'#f0e0ff':'#90f0d8';g.fillRect(x,y,1,i%5?1:2);}g.globalAlpha=1;
      const gy=this.LEN+14-cam;if(gy<230)g.drawImage(p.ground,0,Math.round(gy-14));
      {const y=1130-cam;if(y>-60&&y<240)g.drawImage(p.ham,66,Math.round(y));}
      for(const c of this.caps){const y=c.y-cam;if(y<-60||y>270)continue;const h=46*(1-c.q*.3*Math.abs(Math.cos(c.q*9))),w=92*(1+c.q*.1);g.drawImage(p.cap,c.x-w/2,y+26-h,w,h);}
      for(const q of this.sp){if(q.got)continue;const y=q.y-cam+Math.sin(this.t*.06+q.y)*1.5;if(y<-8||y>224)continue;g.globalAlpha=.3;g.fillStyle='#ffe880';g.beginPath();g.arc(q.x,y,6,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#e8a030';g.fillRect(q.x-3,y-2,6,5);g.fillRect(q.x-2,y-3,4,7);g.fillStyle='#fff4b0';g.fillRect(q.x-2,y-2,3,3);}
      const l=this.slug;if(l&&l.y-cam<240&&l.y-cam>-60){const x=l.x+Math.sin(this.t*.04)*3,y=l.y-cam,fold=l.t>330;g.strokeStyle='#f0e0e8';g.lineWidth=.7;g.beginPath();g.moveTo(x-8,y-14);g.lineTo(x,y+4);g.lineTo(x+8,y-14);g.stroke();g.drawImage(p.small,fold?x-7:x-14,y-26,fold?14:28,20);const im=BugArt.mini('slug',this.x<x?'left':'right',0,{});g.drawImage(im,Math.round(x-im.width/2),Math.round(y-2));}
      {const x=this.x,y=this.y-cam,sw=this.vx*.16+Math.sin(this.t*.05)*.04;g.save();g.translate(x,y-30);g.rotate(sw);if(!this.down||this.down<8){g.strokeStyle='#f8e8f0';g.lineWidth=1;for(const q of[-15,-6,6,15]){g.beginPath();g.moveTo(q,2);g.lineTo(q>0?4:-4,23);g.stroke();}g.drawImage(p.chute,-28,-24);}else{const u=Math.min(1,(this.down-8)/26);g.save();g.translate(20*u,18*u);g.rotate(u*1.1);g.scale(1,1-u*.55);g.drawImage(p.chute,-28,-24);g.restore();}
        Chars.draw(g,'player',0,this.down?46:44+Math.sin(this.t*.09),this.down?'down':Math.abs(this.vx)<.5?'down':this.vx<0?'left':'right',this.down?0:[1,0,2,0][(this.t>>4)&3],{t:this.t});g.restore();}
      for(const q of this.parts){g.globalAlpha=Math.min(1,q.l/16);g.fillStyle=q.c;g.fillRect(q.x,q.y-cam,1.5,1.5);}g.globalAlpha=1;g.restore();
      {const y=(1130-cam)*2;if(y>30&&y<400){UI.panel(188,y-26,96,30,'box');T('Evening.',236,y-6,18,INK,'center');}}
      UI.panel(10,10,92,34,'dark');X.fillStyle='#ffe070';X.fillRect(22,20,12,14);X.fillRect(20,23,16,8);T('x '+this.got,46,34,this.pop?24:20,'#fff');
      if(!this.led)UI.panel(140,386,200,36,'dark'),T(Input.mode==='touch'?'Hold left or right':'Left or right',240,410,20,'#fff','center');}
  });
}
/** Off the edge of the shop. It is quicker. It is a great deal quicker. */
async function c3Down(s){
  if(!questReached('c3_bits'))return s.read('*THE QUICK WAY DOWN.* Hold the stalk. Step off. *Do not think about it.* (Closed. The attendant is trying to *sleep.*)');
  if(c3Night())return s.say('iris','After dark it goes *up,* dear.');
  if(G.companion==='pig')return s.say('pig','A pig does not *float.*');
  const first=!flag('c3_quick');
  World.path=null;s.bars(false);s.sfx('hop');await s.jump('player',2);s.sfx('whoosh');await s.fadeOut(12,'#443a80');const go=s.mini('ch03float');s.fadeIn(18);const r=await go;
  setFlag('c3_quick');s.rest('hollow',39,43,'down');await s.fadeOut(0,'#443a80');await s.warp('hollow',39,43,'down','none');await s.fadeIn(20);
  s.sfx('drop');s.burst('player','dust',8,{c:'#d8f0c0'});
  if(first){const e=s.spawn({id:'slugpal',bugSprite:'slug',x:41,y:42,dir:'left'});s.face('player','right');await s.emote('slugpal','star',40);e.dir='right';await s.wait(20);s.despawn('slugpal');}   // it got here first
  const n=(r&&r.score||0)*(first?5:1);if(n)await s.money(n);
}
async function c3Up(s,o){
  if(!questReached('c3_bits'))return s.read("An enormous springy mushroom. You give it a push. It's not in the mood.");
  if(c3Night())return s.say('iris',"In the dark, dear? You'd *miss.*");
  if(G.companion==='pig')return s.say('pig','No.');
  const p=World.player;World.path=null;
  if(!Test.fast){await s.walk('player',[o.x,o.y],{speed:9});s.face('player','down');p.px=p.x*16+8;p.py=p.y*16-9;p.zoff=24;
    for(const v of[2.4,5]){o.hop=26;s.sfx('bounce');await s.jump('player',v);s.shake(2,6);}
    o.hop=30;s.sfx('bounce');s.sfx('whoosh');p.vz=13;p.z=.1;s.burst('player','spark',12,{c:'#ffe0a0'});await s.wait(8);await s.fadeOut(24,'#d8b8e8');p.z=0;p.vz=0;p.zoff=0;}
  setFlag('c3_upped');await s.fadeOut(0,'#d8b8e8');await s.warp('sporeham',17,12,'down','none');const q=World.player;q.hidden=true;await s.fadeIn(20);
  if(!Test.fast){await s.wait(16);q.z=170;q.vz=-2;s.sfx('whoosh');}q.hidden=false;for(let i=0;i<60&&q.z>0;i++)await s.wait(1);
  s.sfx('drop');s.shake(3,12);s.burst('player','leaf',14,{c:'#e8c860'});
}
/** The road to the village, with a lunchbox under your arm */
async function c3Bow(s){
  setFlag('c3_bowed');s.music(null);s.bars(true);World.path=null;await s.wait(20);
  for(let i=1;i<=50;i++){ch3.bow=i*4;if(i%12===1)s.sfx('squeak',{v:.25});await s.wait(1);}await s.wait(20);
  await s.read('All along the road, the mushrooms *bow.*');
  s.face('player','right');await s.wait(24);s.face('player','left');if(s.ent('gus'))s.face('gus','up');await s.wait(16);
  await s.read('In the lunchbox, something small turns over in its sleep.');
  for(let i=50;i>=0;i-=2){ch3.bow=i*4;await s.wait(1);}ch3.bow=0;s.bars(false);s.mapMusic();
}
// ══ SPOREHAM ══════════════════════════════════════════════════
// Nine giant caps (and a secret one) in a ring over the Hollow, tied together with rope. From above, the village is a fairy ring.
const SPORE_CAPS=[
  // cx,cy,rx,ry in tiles, colour, spots
  {id:'oyster',x:15,y:9,rx:6,ry:5,c:'#a8c4c0',stem:90,s:1},{id:'lab',x:32,y:9,rx:8.5,ry:6,c:'#b8a0dc',stem:90,s:2},{id:'look',x:48,y:11,rx:5,ry:4,c:'#dcbc8c',stem:110,s:3},
  {id:'house',x:9,y:22,rx:6.5,ry:5.5,c:'#dcb0a4',stem:90,s:4},{id:'green',x:28,y:25,rx:8.5,ry:6.5,c:'#d8c4a0',moss:'#6c9c74',stem:100,s:5,spots:[]},{id:'step',x:46,y:25,rx:5.5,ry:4.5,c:'#c4b0dc',stem:90,s:6},
  {id:'pig',x:10,y:36,rx:6.5,ry:5.5,c:'#e0a8b8',stem:120,s:7},{id:'shop',x:42,y:36,rx:6.5,ry:5,c:'#98c8bc',stem:120,s:8},{id:'inn',x:26,y:41,rx:8,ry:5.5,c:'#d8a0ac',stem:90,s:9},{id:'secret',x:55,y:5,rx:2.7,ry:2.5,c:'#e8c878',stem:120,s:10},
];
const SPORE_ROPES=[ // x,y,len, and v for the ones that go north to south
  [36,24,6],[51,24,7],[15,23,6],[40,10,4],[20,9,5],[33,38,4],[15,38,5],
  [30,14,6,1],[31,30,8,1],[47,14,8,1],[44,28,5,1],[13,25,8,1],[12,12,7,1],
];
const spOpen=new Set();
for(const c of SPORE_CAPS)for(let y=0;y<50;y++)for(let x=0;x<58;x++)if(((x+.5-c.x)/(c.rx-.35))**2+((y+.5-c.y)/(c.ry-.3))**2<=1)spOpen.add(x+','+y);
for(const[x,y,n,v]of SPORE_ROPES)for(let i=0;i<n;i++)for(let j=0;j<2;j++)spOpen.add(v?(x+j)+','+(y+i):(x+i)+','+(y+j));
const spGround=[...SPORE_CAPS.map(c=>{const W=c.rx*32+12,H=c.ry*32+28+c.stem,w=2,h=1;return['ch03_cap',Math.round(c.x-1),0,{rx:c.rx*16,ry:c.ry*16,c:c.c,moss:c.moss,stem:c.stem,s:c.s,spots:c.spots,w:2,h:Math.round((c.y*16-c.ry*16-4+H)/16)}];}),
  ...SPORE_ROPES.map(([x,y,n,v])=>v?['ch03_bridge_v',x,y,{w:2,h:n}]:['ch03_bridge',x,y,{w:n}])];
let _spBack=null;
/** Far below: the Hollow, seen from the height of a church. */
function sporeBackdrop(g,cx,cy,t){
  if(!_spBack){_spBack=pxCanvas(320,320,p=>{
      for(let y=0;y<320;y++)for(let x=0;x<320;x++){const a=Math.sin(x/320*Math.PI*2)*.5+Math.sin(y/320*Math.PI*2+1)*.5,n=vnoise(x/20,y/16,3)*.4+a*.3;p.set(x,y,n>.32?'#3a2f68':n>.12?'#332a5e':n>-.1?'#2d2554':'#282048');}
      const list=[];for(let i=0;i<120;i++)list.push([hash2(i,1,5)*320,hash2(2,i,5)*320,3+hash2(i,i,8)*13,i]);list.sort((a,b)=>a[2]-b[2]);
      for(const[x,y,r,i]of list){const c=mix32(['#5c4890','#3c6080','#744c84','#4c4c94'][i%4],'#2d2554',.5-r/40);for(const ox of[-320,0,320])for(const oy of[-320,0,320]){const X0=x+ox,Y0=y+oy;if(X0<-30||X0>350||Y0<-30||Y0>350)continue;p.ell(X0,Y0+r*.34,r,r*.62,'#1e183c');p.ell(X0,Y0,r,r*.62,c);p.ell(X0-r*.15,Y0-r*.14,r*.7,r*.36,mix32(c,'#c8b0e8',.14));if(r>8){for(let k=0;k<4;k++)p.ell(X0+Math.cos(k*1.7+i)*r*.55,Y0+Math.sin(k*1.7+i)*r*.3,1.3,.9,mix32(c,'#ffffff',.34));}if(i%5===0){p.set(X0+r,Y0+2,'#90f0d8');p.set(X0-r+1,Y0+3,'#90f0d8');}}}
      for(let i=0;i<60;i++){const x=hash2(i,40)*320|0,y=hash2(41,i)*320|0;p.set(x,y,i%3?'#f8d890':'#90f0d8');}
    });}
  const s=320,ox=-((cx*.45)%s+s)%s,oy=-((cy*.45)%s+s)%s;for(let y=oy-s;y<VH;y+=s)for(let x=ox-s;x<VW;x+=s)if(x>-s&&y>-s)g.drawImage(_spBack,Math.round(x),Math.round(y));
  for(let i=0;i<5;i++){g.globalAlpha=.1;g.fillStyle=i%2?'#b8a0f0':'#80c8d8';const w=150+i*20,x=((t*.12*(1+i*.25)+i*113-cx*.65)%(VW+w*2)+VW+w*2)%(VW+w*2)-w,y=((i*71-cy*.65)%(VH+80)+VH+80)%(VH+80)-40;g.beginPath();g.ellipse(x,y,w,20+i*3,0,0,7);g.fill();}g.globalAlpha=1;}
defMap('sporeham',{
  name:'SPOREHAM',theme:'spore',music:'sporeham',bg:'hollow',weather:'spores',light:'#b8a0cc',start:[46,25],startDir:'left',fastTravel:[45,26],
  gates:{east:[55,24],lab:[33,8],inn:[23,40],pig:[7,35],shop:[39,35],oyster:[15,7],button:[6,21]},
  backdrop:sporeBackdrop,
  rows:Array(50).fill(' '.repeat(58)),
  objects:[...spGround,
    ['shroom_house_tall',31,5,{v:0}],['mushroom_telephone',26,8,{}],
    ['shroom_house_tall',13,4,{v:1}],['shroom_house',4,17,{v:0}],['pigsty',5,32,{}],['shroom_shop',37,32,{}],['shroom_inn',20,36,{}],
    ['spore_well',27,24,{}],
    ...SPORE_ROPES.filter(r=>!r[3]).map(([x,y,n])=>['ch03_rail',x,y+1,{w:n}]),
  ],
  npcs:[],
  exits:[],
});
MAPS.sporeham.open=spOpen;

// ── the people of Sporeham ──
const c3Done=()=>flag('c3_done');
/** The countdown, as of now. It has been getting faster since you woke. */
const C3_FLY=[['kevin1',[48,23],[40,38],[33,22]],['ff2',[10,11]],['ff3',[44,8]],['ff4',[4,25]]];
const c3Flies=()=>['c3l_1','c3l_2','c3l_3','c3l_4'].filter(flag).length;
const C3_LAMPS=[[1,43,27],[2,22,28],[3,28,11],[4,10,24]];
async function c3Fly(s,o,n){
  if(n===1){const k=+flag('c3kev')||0;
    if(k<2){s.sfx('swing');await s.wait(8);s.burst([o.x,o.y],'spark',8,{c:'#f0ff90'});setFlag('c3kev',k+1);World.refresh();
      await s.read(k?'Missed! *Kevin* zips off toward the *green.*':'Missed! The firefly zips off *south.* His name tag says *KEVIN.*');return;}
    await s.read("This time you just hold out a hand. *Kevin* thinks it over.");s.sfx('caught');}
  else{s.sfx('swing');await s.wait(8);s.sfx('caught');}
  setFlag('c3l_'+n);s.burst([o.x,o.y],'spark',14,{c:'#f0ff90'});World.refresh();
  const L=C3_LAMPS[n-1];await s.pan(L[1],L[2],24);s.sfx('light');s.burst([L[1],L[2]-1],'spark',16,{c:'#ffe070'});await s.wait(24);await s.camBack(18);
  s.toast(`Fireflies home: ${c3Flies()} of 4`);
}
async function c3Blewit(s){
  if(c3Done())return s.say('blewit',flag('gameDone')?'They tell me you sang to the whole *world.* I\'ve got four lamps. We all do our part.':'Slept eight hours. Woke up and there was *drool.* Best night of my life, and I missed all of it.');
  if(G.quest==='c3_dream'&&!flag('c3d_blewit')){
    await s.say('blewit','The dream? A *light* on the ground, round as a plate. Somebody should turn that *off.*');
    setFlag('c3d_blewit');return c3DreamCheck(s,'blewit');}
  if(!flag('c3l_met')){setFlag('c3l_met');await s.say('blewit','My four fireflies *left,* to stretch their legs. See one? Send it home. Watch out for *Kevin.*');World.refresh();return;}
  if(c3Flies()===4&&!flag('c3l_done')){await s.say('blewit','Even *Kevin!* Take my dad\'s hat. Two hundred years in the family, and we washed it *twice.*');await s.gear('hat','capcap',true);setFlag('c3l_done');return;}
  await s.say('blewit',c3Line('blewit',flag('c3l_done')?"Now you can see *how high up you are.* ...Maybe I should turn one off.":`Still out: ${c3And([flag('c3l_3')?'':'one by the *telescope*',flag('c3l_2')?'':"one at *Granny Oyster's*",flag('c3l_4')?'':'one *west,* behind the round house',flag('c3l_1')?'':"Kevin, wherever you *aren't*"].filter(Boolean))}.`));
}
async function c3Dorma(s){
  s.heal();s.rest('inn_spore',6,6,'up');
  if(G.quest==='c3_dream'&&!flag('c3d_dorma')){
    await s.say('dorma','Somebody *small,* in a light. Then the front desk phone rings. We don\'t *have* a phone.');
    setFlag('c3d_dorma');return c3DreamCheck(s,'dorma');}
  await s.say('dorma',c3Done()?(flag('gameDone')?'Booked solid until spring. People come from all over, just to *nod off.*':'SHHH. All twelve of them are *asleep.* Your bugs can have the good pillow.'):c3Line('dorma','Twelve beds, twelve guests, *no* sleep. Your bugs can have the good pillow.'));
}
async function c3Oyster(s){
  if(G.quest==='c3_dream'&&!flag('c3d_oyster')){
    await s.say('oyster','Don\'t mind *Gerald,* dear.');await s.read('Gerald is a cheese.');
    await s.say('oyster',"A little kid with a *jar.* The kid turns around, and...");
    s.face('player','left');s.music(null);await s.wait(30);await s.emote('oyster','!',30);s.face('player','oyster');
    await s.say('oyster',"*Oh.* It's *you.*");s.mapMusic();
    setFlag('c3d_oyster');return c3DreamCheck(s,'oyster');}
  await s.say('oyster',c3Done()?(flag('gameDone')?'You look rested, dear. The whole *sky* looks rested.':'So *that\'s* how it ends. I said to Gerald: well, that was worth staying in for.'):c3Line('oyster',questPast('c3_bits')?"Gerald has a gap in him now. I think it makes him look *distinguished.*":"I've had Gerald for *forty years.* That's longer than I've had these teeth."));
}
async function c3DreamCheck(s,who){
  if(c3Ask().length){s.toast('The same dream: 1 of 2');return;}
  await s.say(who,'Ask *Iris.* She talks to mushrooms. *Purple tower,* north of the green.');s.quest('c3_iris');
}
/** Say something nice to a cheese */
async function c3Cheese(s){
  if(G.quest!=='c3_bits'||flag('c3b_cheese'))return s.read(flag('c3b_cheese')?"Gerald, minus a wedge. He's being very brave.":'A cheese the size of a toddler. A little flag says *GERALD.*');
  if(!s.ent('oyster'))return;s.face('oyster','cheese');await s.say('oyster','He only shares if you say something *nice.*');
  for(let i=0;;i++){const c=await s.choose(null,'',i%2?['"You have a beautiful rind."','"You are the big cheese."','"I had a cheese once."']:['"You smell... strong."','"You remind me of the moon."','"Hello, Gerald."']);
    s.sfx('squeak');if(i>0||c===1||c===2)break;
    await s.say('oyster','Not *strong,* dear. He\'s sensitive about it.');}
  setFlag('c3b_cheese');await s.show('gift_cheese','Gerald goes soft around the edges. You got *golden cheese!*');await c3BitDone(s);
}
const c3Phone=async s=>{
  if(!questPast('c3_show'))return s.read('You pick up the mushroom. *...Tock. ...Tock.* Somebody far below is counting.');
  const who=await s.choose(null,'',['Pip','Marshall','Barb','Whoever is counting','Hang up'],{cancel:4});if(who===4)return;s.sfx('chirp');await s.wait(20);
  if(who===0)await s.say('pip','WHO IS THIS. HOW DID YOU GET INSIDE THE *MUSHROOM.*');
  if(who===1)await s.say('marshall','You are calling me from a *what?* Very good. There is a form for that.');
  if(who===2)await s.say('barb',"You're calling from inside a *mushroom,* hon? Is it *dry* in there?");
  if(who===3)await s.read(c3Done()?'Nobody picks up. But far below, somebody hums a tune. It\'s *your* tune.':'You say hello. The ticking stops. Then it *starts again,* a little embarrassed.');
  s.sfx('close');
};
{const m=MAPS.sporeham,lampObj=([n,x,y])=>[['ch03_lamp',x,y,{if:'!c3l_'+n,text:"A firefly's lamp. Nobody home. There's a little note: \"BACK SOON. K.\""}],['ch03_lamp_on',x,y,{if:'c3l_'+n,text:'The firefly is back in its lamp. It looks a little smug.'}]];
  const door=(id,to,extra)=>{const o=m.objects.find(o=>o[0]===id[0]&&o[1]===id[1]);o[3].door=Object.assign({to,at:'door',dir:'up'},extra);};
  door(['shroom_house_tall',31],'irislab',{need:()=>questReached('c3_iris'),no:s=>s.read(`Locked. A note says: "First ask ${c3And(c3Ask())} about the *dream.* - *Iris*"`)});door(['shroom_house_tall',13],'house_oyster');door(['shroom_house',4],'house_button');door(['pigsty',5],'pigsty',{need:()=>questReached('c3_pig'),no:'*BY INVITATION ONLY.* Through the keyhole comes a long, thoughtful *sniff.*'});door(['shroom_shop',37],'shop_spore');door(['shroom_inn',20],'inn_spore');
  Object.assign(m.objects.find(o=>o[0]==='mushroom_telephone')[3],{label:'Listen',talk:c3Phone});
  m.objects.push(
    ...C3_LAMPS.flatMap(lampObj),
    ...C3_FLY.flatMap(([id,...pl],i)=>pl.map(([x,y],k)=>['ch03_spark',x,y,{id:id+'_'+k,if:()=>questReached('c3_dream')&&!flag('c3l_'+(i+1))&&(i>0||(+flag('c3kev')||0)===k),talk:(s,o)=>c3Fly(s,o,i+1)}])),
    // the green: a ring of mushrooms round a wishing well
    ...Array.from({length:16},(_,i)=>i).filter(i=>i%4!==0).map(i=>{const a=i/16*Math.PI*2;return['mushroom_m',Math.round(27.5+Math.cos(a)*5.2),Math.round(25+Math.sin(a)*3.9),{}];}),
    ['ch03_drawline',23,30,{label:'Look',text:"Eighteen drawings, by eighteen people. They're all the same yellow circle."}],['bench',31,21,{text:'You sit. Somebody has carved into it: "3:10 AM. STILL UP. - B."'}],['bench',24,21,{}],['noticeboard',33,27,{text:'*LOST:* one good night. Last seen ten years ago. Sentimental value.'}],['signpost',34,23,{text:'*N:* Iris. *NW:* Granny Oyster. *SW:* Le Sty. *S:* the inn. *SE:* the shop. *DOWN:* hold on.'}],
    ['shroom_lamp',22,24,{}],['shroom_lamp',34,30,{}],
    ['ch03_hammock',45,22,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'Snoring. One arm hanging out. *Bliss.*':'Two very round eyes look over the edge. "What," says the hammock.')}],['ch03_lean',48,28,{text:"The mushroom is leaning toward your *bag* again."}],['ch03_lean',42,23,{}],['ch03_bag',46,26,{if:()=>!!ch3.bag}],['glowshroom',50,23,{}],['mushroom_s',41,26,{}],['signpost',49,26,{text:'*SPOREHAM.* Population: 18, all awake.'}],
    ['telescope',50,9,{text:'Down in the Hollow there\'s a round bald patch. It\'s the brightest thing in the forest.'}],['bench',46,9,{text:'The best view in Sporeham. You can see where you *fell asleep.*'}],['ch03_bounce',51,11,{id:'look_hop',talk:(s,o)=>c3Leap(s,o,54,5)}],['ch03_bounce',55,5,{id:'back_hop',talk:(s,o)=>c3Leap(s,o,50,12)}],['mushroom_giant',44,12,{}],
    ['mushroom_giant',37,7,{}],['mushroom_rack',28,6,{}],['cauldron',35,12,{text:'It\'s simmering. It smells like a thunderstorm in a library.'}],['mushroom_s',26,12,{}],['shroom_lamp',35,8,{}],['mushroom_s',29,12,{}],
    ['plant_pot',12,7,{}],['mushroom_s',18,6,{}],['haystack',18,11,{}],['flowerbed',15,12,{}],['shroom_lamp',17,8,{}],['mailbox',12,9,{text:'*SORRY WE MISSED YOU!* We came to pick up one (1) *granny.* Nobody was home. She was *very* home.'}],['bench',10,11,{}],
    ['shroom_lamp',9,21,{}],['ch03_lean',12,25,{text:'Button tied a ribbon on this mushroom. It\'s leaning so hard the ribbon\'s come undone.'}],['flowerbed',9,25,{}],['mushroom_s',4,22,{}],['ch03_hammock',5,24,{text:'Button\'s hammock. It\'s full of drawings, and one cookie.'}],['rocket_model',12,21,{text:"A rocket made out of egg cartons. It's pointing at the sky. On the side: *BUTTON 1.*"}],
    ['velvet_rope',9,35,{}],['shroom_lamp',4,35,{}],['cafe_table',7,38,{text:'A table for people waiting to be seated. A card on it says: *"Nobody has ever been seated."*'}],['mushroom_s',13,39,{}],['flowerbed',9,40,{}],['mushroom_giant',12,33,{}],['plant_pot',11,37,{}],['sign',5,39,{text:'*LE STY.* One table. One guest. *One pig.* Dress code: washed.'}],
    ['ch03_quick',45,37,{id:'quickdown',talk:c3Down}],['ch03_cans',42,35,{text:'*QUIET! In a can!* You shake one. You can\'t hear it. You *wouldn\'t.*'}],['shroom_lamp',37,35,{}],['barrel',44,34,{}],['crate',45,35,{}],['mushroom_m',38,38,{}],['mushroom_s',41,39,{}],['bench',42,39,{}],
    ['shroom_lamp',27,40,{}],['ch03_hammock',29,43,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'(a small, happy snore)':'"Is it morning?" No. "...Is it *night?*" Also no.')}],['ch03_hammock',21,44,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'Somebody has put a second blanket on this one.':'Somebody in here is counting the ropes on the bridge. For the *third* time.')}],['mushroom_rack',28,38,{}],['mushroom_giant',32,42,{}],['bench',24,43,{}],['glowshroom',19,42,{}],
    ['string_lights',24,39,{}],
    ['ch03_goldgrub',56,5,{if:'!c3_gold',talk:async s=>{
      await s.read('A *golden grub.* It looks at you like you walked in on its bath.');
      const r=await s.wild('grub',16,{gold:true,bg:'hollow'});if(r!=='ran'){setFlag('c3_gold');World.refresh();if(r==='win')await s.read('It huffs, and rolls off the edge. A long way down, something goes *boing.*');}}}],
    ['pickup',22,30,{item:{id:'honey',n:1,flag:'it_s1'},if:'!it_s1'}],['pickup',14,12,{item:{id:'berry',n:2,flag:'it_s3'},if:'!it_s3'}],['pickup',44,39,{item:{id:'honeynet',n:1,flag:'it_s4'},if:'!it_s4'}],['pickup',5,38,{item:{id:'thornoil',n:1,flag:'it_s5'},if:'!it_s5'}],['pickup',25,45,{item:{money:240,flag:'it_s6'},if:'!it_s6'}],
  );
  m.npcs.push(
    {id:'button',x:45,y:25,dir:'right',if:()=>!c3Night(),talk:c3Button},
    {id:'blewit',x:23,y:27,dir:'down',if:()=>!c3Night(),talk:c3Blewit},

    {id:'enoki',x:29,y:9,dir:'left',if:()=>!c3Night(),talk:async s=>s.say('enoki',c3Done()?(flag('gameDone')?'I asked the mushrooms what happens next. They said *eat your dinner.*':'Iris let me hold the *telephone.* It said my name. It said it *wrong.*'):c3Line('enoki',"All the mushrooms in the world are *one* mushroom. They're like *fingers.* ...Nobody ever asks me whose."))},
    {id:'puff',x:46,y:23,dir:'down',if:()=>!c3Night(),talk:async s=>s.say('puff',c3Done()?(flag('gameDone')?'I mostly dream about breakfast now. It\'s *wonderful.*':"I slept so hard I've got the hammock on my *face.* Look at it."):'I counted sheep. I got to four hundred thousand. One of them is named *Brian.*')},
    // looks across the way in: you can always get past him, on either side
    {id:'bello',x:49,y:23,dir:'down',if:()=>!c3Night(),get talkFirst(){return c3Done();},trainer:{name:'PORTER BELLO',sight:3,if:'!c3_done',team:[['carrion',14],['cricket',14]],bg:'hollow',money:180,before:'You look *awake.* Prove it.',won:"Wide awake. I'm so *jealous.*"},
      talk:async s=>s.say('bello',c3Done()?(flag('gameDone')?'Do they call you *champ* now? They should call you something *bigger.*':'I had a dream about a *bus.* A normal bus. I\'ve never been so happy.'):c3Line('bello',"The bridge is safe. It's the *people on it* who are tired."))},
    {id:'chanter',x:30,y:26,dir:'left',if:()=>!c3Night(),talk:async s=>s.say('chanter',c3Done()?(flag('gameDone')?'(humming your tune) Sorry. It\'s just *in* here now.':"The end of the dream had *music* in it! Why didn't anybody say it had music?"):'Nobody sings up here. You start a lullaby, and *everybody looks at you.* So hopeful.')},
    {id:'pin',x:11,y:24,dir:'up',move:'wander',range:2,if:()=>!c3Night(),talk:async s=>s.say('pin',c3Done()?(flag('gameDone')?'Did you *really* fight the whole Quiet with a *pillbug?*':'I fell asleep IN MY SOUP. Mom says that\'s *how it\'s supposed to be.*'):'My bedtime is NEVER. I thought it would be better than this.')},
    {id:'pike2',sprite:'camper',name:'PLUM',x:21,y:42,dir:'down',if:()=>!c3Night(),talk:async s=>s.read(c3Done()?'Fast asleep, with her mouth open. She looks about six. She\'s *seventy.*':'"I\'m resting my eyes," she says, with her eyes *wide open.*')},
  );
  m.exits.push({x:57,y:24,w:1,h:2,to:'hollow',at:'sporeham',dir:'right',fixed:true});
  m.light=()=>c3Sky('sporeham',c3Done()?'#c8b4d4':c3Night()?'#7870b0':c3Late()?'#d8b0b0':'#b8a0cc');m.weather=()=>c3Night()?'spores fireflies':'spores';
  // Nobody gets into the village past Button
  m.triggers.push({x:48,y:17,w:1,h:16,if:()=>G.quest==='c3_village',run:async s=>{const p=World.player;await s.emote('button','!',20);await s.walk('button',[p.x-1,p.y],{speed:7});await c3Button(s);}});
  const old=()=>{if(G.quest==='c3_dream'&&!c3Ask().length)G.quest='c3_iris';};   // a save from when it took three dreams
  m.onEnter=()=>{if(!flag('c3_seen'))setFlag('c3_seen');old();};m.onLoad=old;
}

// ── the story, in the village ──
async function c3Button(s){
  if(c3Done())return s.say('button',flag('gameDone')?"You're the one from the TV. And from the *dream.* And from the *mug.*":'You ate a truffle and *everyone fell asleep on the floor!* It was the best party ever.');
  if(G.quest==='c3_village'){
    s.face('button','player');await s.say('button','STOP. Put your bag down. *Slowly.*');
    ch3.bag={px:46*16,py:27*16};World.refresh();s.sfx('drop');await s.wait(16);s.shake(1,20);s.sfx('squeak');await s.wait(30);
    await s.say('button',"See how they lean? It's something in your *bag.*");
    await s.read('Berries. A net. A card that says SORRY WE MISSED YOU.');ch3.bag=null;World.refresh();
    await s.say('button','Nobody here has slept since *before I was born.* We all get the same *dream.*');
    await s.say('button','Ask *Blewit* on the green. Then *Granny Oyster,* up *northwest!*');
    s.quest('c3_dream');return;}
  await s.say('button',c3Line('button',"I'm four years old, and I've been awake for *all* of it."));
}
// ══ MUSHROOM HOLLOW ═══════════════════════════════════════════
defMap('hollow',{
  name:'MUSHROOM HOLLOW',theme:'spore',music:'hollow',bg:'hollow',weather:()=>c3Night()?'spores fireflies':'spores rays',start:[24,58],startDir:'up',
  light:()=>c3Sky('hollow',flag('c3_done')?'#dcc8dc':c3Night()?'#6a64a8':c3Late()?'#dcb09c':questReached('c3_dig1')?'#c0a4bc':'#b09cc8'), // late sun for Jesse
  gates:{south:[24,59],sporeham:[1,37],clearing:[22,13]},
  legend:{M:{t:'grass',obj:'ch03_tree'}},
  rows:[
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM*t*..*oMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMM....iiiii....MMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM..iiiiiiiiiii..MMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM...iiiiiiiiiiiii..MMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM..iiiiiiiiiiiiiii.MMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..iiiiiiiiiiiiiiiiiMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM*.iiiiiiiiiiiiiiiiiMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..iiiiiiiiiiiiiiiii^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM*.iiiiiiiiiiiiiii.^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMo..iiiiiiiiiiiiio.^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM..iiiii==iiii*.M^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMM....ii==i..o.MMMM~~~MMMMMMMM...MMMMMMM',
    'MMMMMMMMMMMMMMMMMMM.*===..MMMMMMM~~~MMMMMM..*..oMMMMMM',
    'MMMMMMMMMMMMMMMMMMM..===.MMMMMMMM~~~MM.......*.,,MMMMM',
    'MMMMMMMMMMMMMMMMMM...===.MMMMMMM~~~MM.........,,,MMMMM',
    'MMMMMM...MMMMMMMM....===..,,M..M~~~M.........,,,,,MMMM',
    'MMMMMM....MMMMMMMM...===..,,,...~~~.***...iiii,,,,MMMM',
    'MMMM,,,....,,,..MM...====..,....~~~......iiiiii,,,,MMM',
    'MMM,,,,,..,,,,,.......==========~~~.========iii.....MM',
    'MM,,,,,,...,,,.......*=========.~~~.========iii*...*MM',
    'MM.,,,,,.i...........====.......~~~...====iiii.,....MM',
    'MM.,,,,iiii======..======..*....~~~...gggg...,,,,,.MMM',
    'MMM..,iiiii=============.......M~~~M.ggggg...,,,,,MMMM',
    'MMMM..iiiiiii...======.*.gg...MMM~~~Mgggg.**.*.,,MMMMM',
    'MMMMM.iiiiiii..,,,===..gggg..*MMM~~~MMMMMMM.....MMMMMM',
    'MMMMM...i.....M,,,===..ggggg..MMM~~~MMMMMMMMM.MMMMMMMM',
    'MMM^^^^^....^^^^,,====*ggggg.MMM~~~MMMMMMMMMMMMMMMMMMM',
    'MMM^^^^^vvvv^^^^,,,====..gg..MMM~~~MMMMMMMMMM..MMMMMMM',
    'MMMMMMMM....MMM,,,..===....gMMMM~~~~~~MMMt.......MMMMM',
    'MMMMMMMM....MMM.gg...===.ggMMMMM~~~~~~...........,MMMM',
    'MMMMMMMM....MMMgggg..===.ggMMMMM~~~~~~~~.....*...,,MMM',
    'MMM,,,,,.......gggg..===.ggggMMM~~~~~~~~....t*.*.,,MMM',
    '..,,,,,,,...*iiigggg.===...gg.MMMMM..~~~.~~~~~~..,,MMM',
    '...,,,,,*...iiiiigg..===...,,,,........~~~~~~~~~.,,,MM',
    '=======......i==========..,,,,,,......~~~~~~~~~~.,,,MM',
    '==============================,,....*~~~~~~~~~~~~.,..M',
    '================================.....bbbb~~~~~~~~....M',
    '=*.....========......===.....======..bbbb~~~~~~~~~...M',
    'MM.....,,,,,,...ggg..===....*..======~~~~~~~~~~~~....M',
    'MM....,,,,,,,..ggggg.===.,,,,....=====~~~~~~~~~~~....M',
    'MMM....,,,,,....gMM..=====,,,,.....g==....~~~~~~~gg..M',
    'MMMMMM.........MMMMMMM=====,,,.................~~gggMM',
    'MMMMMMMMMMMMMMMMM....M..===.ggggggM...........bbgggMMM',
    'MMMMMMMMMMMMMMMM.......====*ggggg.........,,,bb..gMMMM',
    'MMMMMMMMMMMMMMMM,,,.=======..gggg.MM....ggg,,~~.MMMMMM',
    'MMMMMMMMMMMMMMM,,,,=======.*.....MMMMMMMgggMM~~MMMMMMM',
    'MMMMMMMMMMMMMM,,,,=====.......MMMMM.ggggggg.,~~MMMMMMM',
    'MMMMMMMMMMMMM.,,,,===.,,,,..MMMMM...ggggg.,,,~~..MMMMM',
    'MMMMMMMMMMMMM..,,,===.,,,,,.MMMM.....gggg.,,,,~~..MMMM',
    'MMMMMMMMMMMMMM....===..,,,,.....======.....,,,~~,,,MMM',
    'MMMMMMMMMMMMMMM...=========================....~~,,MMM',
    'MMMMMMMMMMMMMMMM..*==============....=====....*~~,,MMM',
    'MMMMMMMMMMMMMMMMM.gg======gggg...,,,,,.........~~,MMMM',
    'MMMMMMMMMMMMMMMM.gggg====.ggggg.,,,,,,.........~~MMMMM',
    'MMMMMMMMMMMMMMM.ggggg.====ggggg..,,,,,........~~MMMMMM',
    'MMMMMMMMMMMMMMM.gggg...===ggggg.MMMMM.*....*..~~MMMMMM',
    'MMMMMMMMMMMMMMMM..g....===gggg*.MMMMMMMMM...MMMMMMMMMM',
    'MMMMMMMMMMMMMMMMM......===..g...MMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM....===...*.MMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMM.===...MMMMMMMMMMMMMMMMMMMMMMMMM',
  ],
  objects:[
    ['ch03_circle',16,4,{}],['ch03_lid',21,8,{if:()=>flag('c3_done'),text:'The lid of a jam jar, with holes punched in it by a fork.'}],
    ...[19,20,21,22,23,24].map(x=>['ch03_tree',x,15,{id:x===22?'ring':undefined,if:'!c3_parted',label:'Knock',talk:s=>c3Ring(s)}]),
    // the way in: they were smaller, last time
    ['mushroom_giant',19,59,{}],['mushroom_giant',28,59,{}],['sign',22,58,{text:'*MUSHROOM HOLLOW.* Please do not pick the mushrooms. (Under that, in pencil: "they notice")'}],
    ...[[21,56],[27,56],[19,54],[26,54],[18,50]].map(([x,y])=>['ch03_lean',x,y,{text:"The mushroom is leaning. You lean the other way. So does it."}]),
    ['glowshroom',17,56,{}],['mushroom_m',30,57,{}],['glowshroom',29,54,{}],['log_mossy',29,50,{}],['mushroom_s',16,51,{}],['mushroom_m',24,48,{}],
    ['ch03_snacks',26,49,{id:'stusnack',solid:true,text:'A picnic for one. There is one bite out of everything, including the *plate.*'}],['lantern_post',23,50,{}],['mushroom_giant',29,44,{}],['fairyring',17,47,{}],
    // crossroads
    ['signpost',20,40,{text:'*WEST:* Sporeham. Don\'t look down. *EAST:* the pond. *NORTH:* (somebody has crossed this out.)'}],
    ['mushroom_giant',17,35,{}],['mushroom_giant',25,33,{}],['ch03_lean',24,35,{}],['ch03_lean',20,34,{}],['lantern_post',25,40,{}],['ch03_lean',27,40,{}],['mushroom_m',18,42,{}],
    // the west road
    ...[[3,35],[6,35],[10,35],[13,36],[4,40],[7,41],[12,40]].map(([x,y])=>['ch03_lean',x,y,{}]),['lantern_post',8,35,{}],['lantern_post',2,40,{}],['mushroom_giant',1,33,{}],['mushroom_giant',12,33,{}],
    // the pond
    ['ch03_spring',41,43,{id:'quickup',talk:c3Up}],['rowboat',43,41,{}],['reeds',36,35,{}],['reeds',49,41,{}],['cattail',36,40,{}],['lilypad',42,37,{}],['lilypad',46,36,{}],['lilyflower',46,39,{}],['lilypad',44,39,{}],['bench',45,43,{text:'You sit. The whole village is in the pond, upside down.'}],['log_mossy',30,35,{}],['ch03_lean',33,36,{}],['mushroom_giant',48,33,{}],['glowshroom',51,38,{}],['mushroom_m',50,44,{}],['glowshroom',34,43,{}],
    ['ch03_butter',36,43,{id:'butterlog',if:'!c3b_butter',label:'Look',talk:s=>c3Butter(s)}],['ch03_butter',36,43,{bare:1,if:'c3b_butter',text:'A scraped log. Underneath: "Back in three weeks. - The Butter"'}],
    // the south glade: a ring of small ones, all looking at the same bit of ground
    ...[[37,51],[38,49],[41,49],[43,50],[43,52]].map(([x,y])=>['mushroom_m',x,y,{}]),['stump',45,52,{}],['mushroom_giant',44,57,{}],['glowshroom',33,55,{}],['mushroom_m',36,54,{}],['ch03_lean',33,50,{}],['log_mossy',49,51,{}],
    // the middle
    ['campfire',25,27,{label:'Rest',talk:async s=>{s.heal();s.rest('hollow',23,28,'left');await s.read('You toast a berry. Your bugs toast themselves. *All better!*');}}],['log',26,26,{}],['tent_nomad',25,22,{}],['lantern_post',18,24,{}],['ch03_lean',24,20,{}],['ch03_lean',18,27,{}],['mushroom_giant',17,19,{}],['glowshroom',28,19,{}],['mushroom_m',29,24,{}],['ch03_lean',19,32,{}],
    // the west glade
    ['mushroom_giant',4,18,{}],['log_mossy',11,18,{}],['fairyring',6,22,{}],['ch03_lean',11,26,{}],['ch03_lean',7,26,{}],['glowshroom',13,22,{}],['glowshroom',4,26,{}],['mushroom_m',12,25,{}],
    // over the water
    ['waterfall',32,12,{}],['ch03_bounce',31,20,{id:'hopA',hop:[38,20],talk:(s,o)=>c3Hop(s,o,38,20)}],['ch03_bounce',36,21,{id:'hopB',hop:[29,21],talk:(s,o)=>c3Hop(s,o,29,21)}],
    ['ch03_lean',41,18,{}],['ch03_lean',45,19,{}],['ch03_lean',45,22,{}],['ch03_lean',41,22,{}],['mushroom_giant',46,25,{}],['glowshroom',40,16,{}],['glowshroom',38,24,{}],['mushroom_m',44,15,{}],['glowshroom',13,7,{}],['glowshroom',30,9,{}],
    ...[['dig1',40,51],['dig2',9,25],['dig3',43,20]].map(([id,x,y])=>['dig_spot',x,y,{id,if:()=>questReached('c3_'+id)&&!flag('c3_'+id+'_done'),label:'Dig',talk:s=>c3Dig(s,id)}]),
    ...[['dig1',40,51],['dig3',43,20]].map(([id,x,y])=>['dug_hole',x,y,{if:'c3_'+id+'_done'}]),['ch03_mound',9,25,{if:'c3_dig2_done'}],['ch03_boot',40,50,{if:()=>!!(ch3.boot||flag('c3_dig1_done')),label:'Look',text:'An *extraordinary* boot. A frog has moved in.'}],
    ['pickup',40,55,{item:{id:'honey',n:1,flag:'it_h1'},if:'!it_h1'}],['pickup',5,20,{item:{id:'silknet',n:3,flag:'it_h2'},if:'!it_h2'}],['pickup',49,18,{item:{id:'growjelly',n:1,flag:'it_h3'},if:'!it_h3'}],['pickup',27,45,{item:{id:'berry',n:3,flag:'it_h4'},if:'!it_h4'}],['pickup',46,33,{item:{id:'waxcoat',n:1,flag:'it_h5'},if:'!it_h5'}],['pickup',15,40,{item:{id:'leafwrap',n:2,flag:'it_h6'},if:'!it_h6'}],['pickup',20,32,{item:{money:180,flag:'it_h7'},if:'!it_h7'}],
  ],
  npcs:[
    {id:'stu',x:26,y:47,dir:'left',trainer:{name:'FORAGER STU',sight:5,team:[['slug',14],['carrion',14]],bg:'hollow',money:180,before:'Is that one *edible?* ...No, your *bug.*',won:'I withdraw the question.',after:'I\'ve eaten one of everything in this Hollow. The red ones made me see through *time.*'},talk:c3Chat},
    {id:'gus',x:10,y:40,dir:'up',trainer:{name:'HIKER GUS',sight:5,team:[['shroomfly',14],['millipede',15]],bg:'hollow',money:200,before:'Guess what they call me. My name is *Gus.*',won:'FUN GUS! You never even *guessed!*',after:'*Iris* has nothing but mushroom bugs. And beetles eat mushrooms for *breakfast.* I\'m just saying.'},talk:c3Chat},
    {id:'milo',x:24,y:26,dir:'left',trainer:{name:'CAMPER MILO',sight:8,team:[['mayfly',16],['fungus',16]],bg:'hollow',money:220,before:'Ten years ago a kid walked up here, and *FWOOM!* Turned into *LIGHT!*',won:'You fight like you\'ve *heard* the story.',after:'There were *two* kids. The other one came back every day for a year, and yelled at the *ground.*'},talk:c3Milo},
    {id:'pike',x:40,y:38,dir:'right',noturn:true,talk:c3Pike},
    {id:'flora',x:31,y:36,dir:'down',trainer:{name:'NIGHT JOGGER FLORA',sight:4,team:[['cricket',15],['mayfly',16]],bg:'hollow',money:260,before:"Can't sleep. Can't stop. Keep *up!*",won:'Leg cramp! *Leg cramp!*',after:'Ten years without sleep, and I have the heart rate of a *rock.*'},talk:c3Chat},
    {id:'twill',x:35,y:50,dir:'down',trainer:{name:'GRUB WALKER TWILL',sight:4,team:[['grub',15],['worm',16]],bg:'hollow',money:260,before:"One day this grub will be a *Hercules* beetle. He doesn't believe me.",won:'He believes me *now.*',after:"There's a *golden grub* up in the village, past the telescope. You'd have to bounce."},talk:c3Chat},
    {id:'jesse',x:22,y:35,dir:'down',if:()=>G.quest==='c3_jesse',talk:c3Jesse},
  ],
  exits:[
    {x:23,y:61,w:3,h:1,to:'murkypond',at:'north',dir:'down',fixed:true,if:()=>true},
    {x:0,y:36,w:1,h:4,to:'sporeham',at:'east',dir:'left',fixed:true},
  ],
  triggers:[
    {x:15,y:55,w:18,h:1,if:()=>G.quest==='c3',run:c3LeanScene},
    {x:16,y:31,w:15,h:1,if:()=>G.quest==='c3_jesse',run:c3Jesse},{x:15,y:33,w:1,h:9,if:()=>G.quest==='c3_jesse',run:c3Jesse},
    {x:11,y:34,w:1,h:8,if:()=>G.quest==='c3_show'&&!flag('c3_bowed'),run:c3Bow},
    {x:12,y:4,w:20,h:9,if:()=>G.quest==='c3_eat',run:c3Dream},
  ],
  wild:{n:7,if:()=>!c3Night(),list:[['carrion',12,15,9],['slug',12,14,9],['shroomfly',12,15,9],['fungus',13,16,8],['mayfly',12,15,6],['millipede',13,15,7],['grub',12,14,5]]},
  update:c3Doze,
  onEnter:async s=>{if(!flag('c3_in')&&!questPast('c3'))await c3Arrive(s);},
  lights(glow){for(const e of World.ents)if(e.lan)glow(e.px+8,e.py+4,46,'#ffcf80',.85);if(ch3.glow)glow(21*16+8,8*16+8,150,'#d8f0ff',ch3.glow);},
});

async function c3Arrive(s){
  setFlag('c3_in');s.rest('hollow',24,58,'up');s.bars(true);await s.fadeOut(0);
  await s.chapter(3,'SOMETHING IN THE MUSHROOMS');s.place('player',24,59,'up');await s.fadeIn(30);
  await s.walk('player','u2',{speed:16});
  await s.read('Ten years ago, the mushrooms were taller. ...No. *You* were shorter.');
  s.bars(false);s.quest('c3');
}
async function c3LeanScene(s){
  s.bars(true);await s.emote('player','?',24);
  await s.walk('player','l2',{speed:12});s.face('player','right');await s.wait(16);
  await s.walk('player','r3',{speed:12});await s.emote('player','...',30);
  await s.pan(24,51,24);await s.say('stu','The mushrooms lean at *everybody!* ...Okay, just *you.* Ask in the *village,* *west* of the signpost!');await s.camBack(18);
  s.bars(false);s.quest('c3_village');
}
/** Somebody you have already battled */
async function c3Chat(s,e){await s.say(e.id,c3Line(e.id,e.def.trainer.after));}
async function c3Hop(s,o,x,y){
  const first=!flag('c3_hopped')&&G.companion==='pig';
  if(first){setFlag('c3_hopped');s.face('pig','player');await s.emote('pig','...',30);}
  await c3Leap(s,o,x,y);
  if(first){await s.emote('pig','star',24);await s.say('pig','A pig does not *bounce.*');}
}
/** Ghost-story Milo has more to say when you've met him */
async function c3Milo(s,e){
  if(flag('c3_done'))return s.say('milo','I heard you ate something off the ground and *flew.* Slow down. I can\'t write this fast.');
  await c3Chat(s,e);
}

async function c3Pike(s){
  if(flag('c3_done'))return s.say('pike','Slept like a log. Woke up on a log. *Different* log.');
  if(!c3Larva()&&G.quest==='c3_bits'){
    await s.say('pike',"I'm fishing for *sleep.* All I ever catch is this *larva.*");
    await s.bug('mosquito',14,{met:'Borrowed from an angler',text:'*MOSQUITO LARVA* hopped into your bag before you could ask.'});setFlag('c3b_larva');await c3BitDone(s);return;}
  await s.say('pike','Shh. I almost *yawned.*');
}
async function c3Butter(s){
  if(G.quest!=='c3_bits')return s.read("*Witches' butter.* It's a mushroom. It looks like a dessert that got some bad news.");
  await s.shake(2,20);await s.read("*Witches' butter.* You haven't touched it yet, and it *wobbles.*");
  await s.wild('fungus',16,{noRun:true,bg:'hollow'});
  setFlag('c3b_butter');World.refresh();await s.show('gift_butter',"You got *witches' butter!*");await c3BitDone(s);
}
/** The last thing off Cook Cep's list */
async function c3BitDone(s){if(!c3Next())await s.read("That's all four. *Cook Cep* is at the *inn.*");}
// ── the three digs ──
async function c3Dig(s,id){
  if(G.companion!=='pig'){s.companion('pig');await s.wait(4);}
  const o=World.objs.find(q=>q.o.id===id);s.bars(true);
  const px=World.player.x,side=px<=o.x?1:-1;
  await s.walk('pig',[o.x+side,o.y],{speed:10});s.face('pig',side>0?'left':'right');s.face('player',o.x===px?'down':side>0?'right':'left');
  const dig=async n=>{for(let i=0;i<n;i++){s.sfx('dig');World.burst(o.x*16+8,o.y*16+8,'dust',9,{c:'#8c6c80',v:1.3});s.shake(1,8);await s.wait(12);}};
  if(id==='dig1'){
    await s.say('pig','(sniff) Autumn. Regret. *Walnut.*');
    if(World.player.x===o.x&&World.player.y===o.y-1){await s.walk('player','l1');s.face('player','right');}
    await dig(4);ch3.boot=1;World.refresh();s.sfx('pop');World.burst(o.x*16+8,o.y*16-4,'dust',10,{c:'#8c6c80'});await s.emote('pig','...',40);
    await s.read("It's a boot.");s.music(null);s.sfx('paper');
    await s.give('slip',1,{desc:false,text:'In the boot: *SORRY WE MISSED YOU!* Not picked up: one (1) item. Reason: *small person in the way.*'});
    await s.read("The date is the one on your *hospital bracelet.*");s.mapMusic();
    await s.say('pig','An *extraordinary* boot. (sniff) *North* to the *campfire,* then *west.*');
    setFlag('c3_dig1_done');ch3.boot=0;s.bars(false);s.quest('c3_dig2');return;}
  if(id==='dig2'){
    const again=flag('c3_lin');
    await s.say('pig',again?'He has put himself *back.* I admire that. Again!':'(sniff) Mature. Full-bodied. *Ten years* in the ground.');
    await dig(4);
    s.spawn({id:'linus',sprite:'man4',x:o.x,y:o.y,dir:'down'});await s.jump('linus',2.6);
    await s.say('linus',again?'TWICE! *TWICE* in one day!':'Do you *MIND?* I had *eight hours* going there!');
    setFlag('c3_lin');s.bars(false);
    await s.battle({name:'SPORE-BATHER LINUS',sprite:'man4',who:'linus',team:[['carrion',16],['slug',16],['grub',17]],bg:'hollow',money:260,lose:'...Now I\'m *sleepy.*'});s.bars(true);
    await s.say('linus','Down here I don\'t dream. I hear *humming.* Like somebody huge, doing the dishes.');
    await s.emote('linus','zzz',30);s.despawn('linus');setFlag('c3_dig2_done');World.refresh();
    await s.say('pig','(sniff) I have not smelled *that* since I was a piglet. *East!* Over the stream!');
    s.bars(false);s.quest('c3_dig3');return;}
  // the third dig, always
  if(!flag('c3_mil')){s.music(null);await s.emote('pig','!',30);await dig(3);await s.hum(45);await s.read('The ground is warm. The ground is *humming.*');}
  await dig(2);s.shake(3,40);s.sfx('rumble');await s.say('pig','*Those are not roots!*');
  setFlag('c3_mil');s.bars(false);await s.wild('millipede',18,{noRun:true,nocatch:true,boss:true,bg:'hollow',music:'boss'});
  s.bars(true);s.music(null);await dig(2);s.flash('#fff0d0',20);
  setFlag('c3_dig3_done');await s.give('truffle',1,{desc:false,text:'You got the *MYSTERY TRUFFLE!*'});
  s.face('pig',side>0?'right':'left');await s.wait(40);s.face('pig','player');
  await s.say('pig','Take it to *Iris.* Quickly. Before I remember that I am a pig.');
  await s.say('pig','(sniff) Somebody is on the path. Rain, and *potato.*');
  s.companion(null);s.spawn({id:'pig2',sprite:'pig',x:o.x+side,y:o.y,dir:'up'});await s.walk('pig2',side>0?'u1 r4':'u1 l2',{speed:6});s.burst('pig2','dust',8);s.despawn('pig2');
  s.mapMusic();s.bars(false);s.quest('c3_jesse');
}

// ── Jesse ──
async function c3Jesse(s){
  s.music(null);s.bars(true);World.path=null;
  const p=World.player;if(p.y>32||p.y<30||Math.abs(p.x-22)>5){await s.fadeOut(14);s.place('player',22,31,'down');await s.fadeIn(14);}else await s.walk('player',[22,31],{speed:14});
  s.place('jesse',22,35,'down');s.face('player','down');await s.pan(22,34,40);await s.wait(40); // somebody on the path, who hasn't turned round
  await s.say('jesse','Heard you woke up.');await s.wait(30);s.face('jesse','up');await s.wait(20);setFlag('metJesse');
  await s.read('*Jesse.* Last time, he was nine, and holding the flashlight.');
  await s.say('jesse','You look *terrible.* I would\'ve visited. I guess I just missed you.');
  await s.say('jesse','What time is it?');await s.read("Almost four o'clock.");await s.wait(50);
  await s.say('jesse',"...I don't have to be anywhere. Okay! *Battle!*");
  const r=await s.battle({name:'JESSE',sprite:'jesse',who:'jesse',team:[['cricket',17],['hornet',18]],bg:'hollow',music:'rival',money:300,canLose:true,lose:"Okay. *Okay.*",
    events:[{when:'start',once:true,do:async ui=>{await ui.say('jesse','You still hold the net like a *spoon.*');}}]});
  s.music(null);await s.wait(20);
  await s.say('jesse',r==='win'?'You nap for ten years, and you *win.*':'Ha! Try *practicing.* You start by being awake.');
  s.face('jesse','right');await s.wait(40);await s.say('jesse','...I got you a thing. Whatever.');
  await s.all(s.walk('jesse','u1',{speed:26}),(async()=>{await s.wait(12);await s.walk('player','l1 d3',{speed:14});s.face('player','right');})());s.face('jesse','left');
  // the box. Hands, and no faces.
  const box=ch3.show({jesse:1});await s.wait(50);
  await s.read('A tin lunchbox. Every air hole in the lid has been filed *smooth.*');
  box.youTo=1;await s.wait(75);box.jesseTo=0;await s.wait(40); // four hands, for a bit longer than you need
  box.lidTo=1;s.sfx('squeak');await s.wait(40);
  await s.read('A *pillbug,* fast asleep. He has his own *pillow.*');
  await s.say('jesse','He eats potato *peels.* And don\'t put him in a jar. I mean it.');
  if(!flag('gotPillbug')){const b=newBug('pillbug',Math.max(16,partyLevel()-2),{key:'king',met:'A gift from Jesse'}),w=gainBug(b);setFlag('gotPillbug');s.sfx('item');await s.read(w==='box'?'*PILLBUG* joined you! Your team is full. You can swap him in at the *BUG HOTEL.*':'*PILLBUG* joined you!');}
  await s.read('You ask what his name is. Jesse opens his mouth, and closes it again.');
  s.face('jesse','right');ch3.hide();await s.walk('jesse','d2',{speed:16});await s.wait(50);
  await s.say('jesse',"It's good. You being up. ...Now go show *Iris* that truffle. It *stinks.*");
  s.face('player','down');await s.walk('jesse','d2 r3 d5',{speed:9});s.hide('jesse');
  const b2=ch3.show({you:1,lid:1});await s.wait(40);
  await s.read('The lunchbox is warm, like somebody has been holding it all day.');
  b2.wakeTo=1;s.sfx('chirp');await s.wait(110);b2.wakeTo=0;await s.wait(40);
  await s.read('He looks at you for a long time. Then he rolls back up. It takes *two tries.*');
  ch3.hide();await s.camBack(24);s.bars(false);s.mapMusic();s.quest('c3_show');
}
// ── the clearing ──
async function c3Ring(s){
  if(!questReached('c3_clear'))return s.read('The mushrooms stand shoulder to shoulder. You step left. They step left.');
  if(G.companion!=='iris')s.companion('iris');
  s.bars(true);const P=World.player;await s.walk('iris',[clamp(P.x+(P.x<23?1:-1),20,23),P.y],{speed:12});s.face('iris','up');s.face('player','up');
  await s.say('iris',"(knocks, very politely) Look who I brought *back.*");
  s.music(null);await s.wait(30);
  const ts=World.objs.filter(o=>o.type==='ch03_tree'&&o.y===15&&o.o.if);
  for(const o of ts){o.hurt=true;s.sfx('pop');await s.wait(6);}await s.hum(30);
  for(let i=0;i<3;i++){for(const o of[ts[2-i],ts[3+i]])if(o){World.burst(o.x*16+8,o.y*16+4,'spark',12,{c:'#c8a8ff'});World.burst(o.x*16+8,o.y*16+12,'dust',6,{c:'#d8c8e8'});World.objs=World.objs.filter(q=>q!==o);}s.sfx('whoosh',{v:.6});await s.wait(16);}
  setFlag('c3_parted');World.refresh();
  await s.say('iris',"They *shuffled!* There go *four* of my books. *North,* into the circle.");
  s.bars(false);s.mapMusic();s.quest('c3_eat');
}
async function c3Dream(s){
  s.bars(true);World.path=null;if(G.companion!=='iris')s.companion('iris');
  s.music('sad');s.place('player',22,12,'up');s.place('iris',23,12,'up');await s.pan(21,9,40);
  await s.all(s.walk('player',[21,10],{speed:16}),(async()=>{await s.wait(16);await s.walk('iris',[22,10],{speed:16});s.face('iris','up');})());
  await s.read('Nothing grows here. In the middle is the lid of a *jam jar.* You remember poking the holes.');
  await s.emote('iris','!',24);
  // the whole village has followed, in slippers
  s.face('iris','down');s.face('player','down');await s.pan(21,14,30);
  const crowd=[['oyster',20,14,18,11],['dorma',21,14,17,9],['blewit',22,14,18,6],['button',23,14,25,11],['bello',21,15,26,9],['cep',22,15,26,7],['morel',23,15,24,5],['enoki',20,15,20,5],['pig',22,16,23,12]];
  for(const[id,x,y]of crowd){const e=s.spawn({id:'cr_'+id,sprite:CAST[id].sprite,x,y,dir:'up'});e.lan=id!=='pig';}
  await s.wait(16);
  await s.say('dorma',"We weren't following you.");await s.say('blewit','We *were* following you.');
  await s.all(...crowd.map(([id,,,x,y],i)=>(async()=>{await s.wait(i*2);await s.walk('cr_'+id,[x,y],{speed:6});s.face('cr_'+id,'player');})()));
  await s.camBack(24);s.face('iris','left');s.face('player','up');
  await s.say('oyster','Ten years, and never the *end.* Somebody should go and look.');
  await s.walk('player',[21,8],{speed:16});await s.walk('iris',[22,8],{speed:14});s.face('iris','left');s.face('player','down');
  await s.say('iris',"Eat the truffle. I'll hold your hand. If you don't wake up, we'll keep your bed *made.*");
  // someone else came too
  {const e=s.spawn({id:'jesse9',sprite:'jesse',x:14,y:9,dir:'right'});e.lan=1;await s.pan(15,8,40);await s.wait(50);
  e.lan=0;s.sfx('tick');await s.wait(24);s.face('jesse9','left');await s.walk('jesse9','l2',{speed:16});s.despawn('jesse9');}await s.pan(21,8,40);
  s.take('truffle');s.sfx('eat');await s.wait(20);
  await s.read('It tastes like dirt, and rain, and being *nine.*');
  s.music('memory');await s.hum(45);
  for(const id of['button','oyster','cep','blewit','morel','enoki','bello','dorma']){const e=s.ent('cr_'+id);if(e){e.emote={k:'zzz',t:400};s.sfx('pop',{v:.4});}await s.wait(12);}
  {const e=s.ent('cr_pig');if(e)e.emote={k:'zzz',t:400};}await s.say('pig',"(snore) I am *awake.* I am resting my snout.");
  (async()=>{for(let i=0;i<20&&!flag('c3_done');i++){ch3.glow=i/20*.9;await s.wait(3);}})();
  s.ent('iris')&&(s.ent('iris').emote={k:'zzz',t:300});await s.hum(60);
  await s.read('~And the whole sky leans down to look at you.~');
  setFlag('c3_done');s.companion(null);s.bars(false);await s.fadeOut(50,'#fff');ch3.glow=0;s.despawn('iris');for(const[id]of crowd)s.despawn('cr_'+id);
  World.place(World.player,22,12);s.quest('c4');
}
/** The dream itself starts here, so a game saved with your eyes shut wakes up in the right place. */
function c3Doze(){if(G.quest!=='c4'||Script.running||Dialog.active||World.player.y>14||Scenes.top.name!=='world')return;
  Script.run(async s=>{if(MAPS.high)await s.warp('high','start',undefined,'up','white');else{s.quest('c4');await s.fadeIn(60);World.place(World.player,22,17);}});}

// ══ INSIDE THE MUSHROOMS ══════════════════════════════════════
const c3In=()=>c3Night()?'#c8b4d8':c3Late()?'#f4d8c8':'#e8d4e4';
const C3_OUT={x:0,h:1,w:2,to:'sporeham',dir:'down',fixed:true};
defMap('irislab',{
  name:"IRIS'S LABORATORY",theme:'ch03_in',light:c3In,music:'dept',bg:'hollow',start:[6,8],startDir:'up',gates:{door:[6,8]},weather:'spores',drawOver:c3Pill,
  rows:['##############','##############','#____________#','#____________#','#____""""____#','#____""""____#','#____________#','#____________#','#____________#','######cc######'],
  objects:[['ch03_tally',4,1,{label:'Read',text:'Ten years of numbers, in chalk, one a day. They only go *down.* The last few are in *hours.*'}],['ch03_window',8,1,{}],
    ['bookcase',1,2,{text:'"WHAT THE MUSHROOMS SAID", volumes 1 to 40. Volume 41 just says: "They got shy."'}],['mushroom_rack',10,2,{}],['cauldron',11,5,{text:'It smells like a wet *coat.* The label says *TUESDAY.*'}],['distiller',1,5,{}],['microscope',12,3,{}],
    ['mushroom_telephone',6,3,{id:'phone',label:'Listen',talk:async s=>{await s.read(c3Done()?'*Tock.* ...*Tock.* Slower now. Almost as if it\'s waiting for you.':'A long way down, somebody is *counting.*');}}],
    ['glowshroom',1,8,{}],['glowshroom',12,8,{}],['mushroom_s',3,8,{}],['plant_pot',12,7,{text:'It\'s a mushroom in a plant pot. It looks a little embarrassed.'}],['rug_round',5,6,{flat:true}],['pickup',2,7,{item:{id:'growjelly',n:1,flag:'it_i1'},if:'!it_i1'}]],
  npcs:[{id:'iris',x:8,y:5,dir:'left',noturn:true,if:()=>!c3Night(),talk:c3Iris}],
  exits:[{...C3_OUT,x:6,y:9,at:'lab'}],
});
async function c3Iris(s){
  if(c3Done())return s.say('iris',flag('gameDone')?'The phone rang this morning. No counting. It just wanted to know *how you were.*':'You talked in your sleep, dear. Eleven hours. I wrote it all down. It was mostly *directions.*');
  if(G.quest==='c3_iris'){
    s.face('iris','left');await s.say('iris','*Shh.* I\'m on the phone with the *ground.*');s.face('iris','player');await s.emote('iris','!',24);
    await s.say('iris',"It's *you!* The night you fell, half your *dream* leaked into the mushrooms. We *live* in the mushrooms.");
    await s.say('iris','So we all get it, up to the good part. A *mystery truffle* would show you the *end.*');
    await s.say('iris','Only one nose can find it: *LE STY,* *southwest* corner. He\'s a pig. Let *him* bring it up.');
    s.quest('c3_pig');return;}
  if(G.quest==='c3_show')return c3Show(s);
  await s.say('iris',c3Line('iris',{c3_cook:'He wants *dinner* first? Of course he does.',c3_bits:'Larva au gratin? Oh, he\'s *picky.*',c3_serve:'I can smell that gratin from here. It smells *dramatic.*'}[G.quest]||"Don't rush the pig, dear. He's an *artist.*"));
}
async function c3Show(s){
  if(!flag('c3_phoned')){
    s.music(null);await s.say('iris','Good, the truffle. And who\'s *that* on your sleeve?');
    ch3.pill={on:1,x:5,y:-4,dir:'right'};s.burst('player','spark',5);s.sfx('chirp');await s.wait(40);
    await s.say('iris','Hm. Fourteen legs. Gills. *Technically,* that\'s a crustacean.');
    await s.walk('iris',[7,5],{speed:14});s.face('iris','up');
    await s.say('iris','This phone used to count in *days.* Since you woke up, it\'s *hours.*');
    const ph=World.objs.find(o=>o.o.id==='phone');await s.walk('player',[6,5],{speed:12});s.face('player','up');s.sfx('spotted');
    await s.read('A small, tired voice, far below: *"Six hundred and four. Six hundred and three..."*');
    ch3.pill={x:6*16+9,y:2*16-2,dir:'left'};s.sfx('hop');await s.wait(40);ch3.pill.hum=1;await s.hum(60);
    await s.read('The pillbug puts both feelers on the phone, and *hums.*');await s.wait(80);
    await s.read('*"...oh."*');await s.wait(60);if(ph)ph.hurt=true;await s.wait(20);if(ph)ph.hurt=false;ch3.pill={on:1,x:5,y:-4,dir:'right'};
    s.face('iris','player');s.mapMusic();setFlag('c3_phoned');
    await s.say('iris','It *never* said "oh" before. ...Battle me, dear. I need to know you\'re *tough.*');ch3.pill=null;}
  else await s.say('iris','Again, dear. That dream has *sad* parts. I need to know you\'re tough enough.');
  await s.battle({name:'MYCOLOGIST IRIS',sprite:'iris',who:'iris',team:[['shroomfly',18],['carrion',21],['mayfly',21],['millipede',21],['fungus',23]],snacks:0,bg:'hollow',music:'boss',money:900,boss:true,lose:'Tough *enough!*',
    events:[{when:'hp',index:3,below:.45,once:true,do:async ui=>{ui.flash('#c8f0d0',14);ui.heal('foe',.25);await ui.say('iris','Mushrooms *hold hands* underground, dear. They *share.*');}}]});
  await s.crest('spore');s.heal();
  s.rest('irislab',6,7,'up');s.companion('iris');World.refresh();s.quest('c3_clear');
  await s.say('iris','Back to where you *fell asleep,* dear. The *north* end of the Hollow.');
}
defMap('pigsty',{
  name:'LE STY',theme:'ch03_sty',light:c3In,music:'lilyport',bg:'hollow',start:[5,8],startDir:'up',gates:{door:[5,8]},
  rows:['############','############','#__________#','#__________#','#__________#','#____""____#','#____""____#','#____""____#','#____""____#','#####cc#####'],
  objects:[...[1,3,7,9].map(x=>['ch03_drape',x,1,{}]),['painting',5,1,{text:'A portrait of his mother. She\'s holding an acorn like a champion.'}],
    ['ch03_table',4,4,{if:()=>!questReached('c3_serve')||questPast('c3_serve')}],['ch03_table',4,4,{plate:1,if:()=>G.quest==='c3_serve'&&ch3.lan}],['ch03_table',4,4,{if:()=>G.quest==='c3_serve'&&!ch3.lan}],
    ['ch03_chaise',8,3,{text:'Even the pillows have pillows.'}],['bookcase',1,2,{text:'"TRUFFLES I HAVE KNOWN." Volume one of one. It\'s all *photographs.*'}],['velvet_rope',3,7,{}],['velvet_rope',7,7,{}],['lamp_floor',1,7,{}],['lamp_floor',10,7,{}],['vase',10,2,{}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'pig',x:5,y:3,dir:'down',noturn:true,if:()=>G.companion!=='pig'&&!c3Night(),talk:c3Pig,label:'Approach'}],
  exits:[{...C3_OUT,x:5,y:9,at:'pig'}],
});
async function c3Pig(s){
  if(c3Done())return s.say('pig',flag('gameDone')?'One hears your *pillbug* is now King. Congratulations. One is still a *pig.*':'One snored. In *company.* We need not discuss it.');
  if(G.quest==='c3_pig'){
    await s.say('pig','(a very long sniff) Hospital. Pond. And... *potato?* No. That comes *later.*');
    await s.say('pig','You want the *truffle.* Nobody ever asks if I have *eaten.*');
    await s.say('pig','I shall have the *LARVA AU GRATIN.* One does not eat the *larva.* One is not an *animal.*');await s.wait(40);
    await s.say('pig','...One is a pig. *Crumbs* from the shop. Granny Oyster\'s *cheese.* *Witches\' butter* and a *larva,* from the *pond* below.');
    await s.say('pig','Then *Cook Cep,* at the *inn.* She will sigh.');s.quest('c3_bits');return;}
  if(G.quest==='c3_serve'){
    ch3.lan=1;World.refresh();s.face('player','up');s.sfx('drop');s.burst([5,4],'spark',14,{c:'#ffe070'});await s.wait(30);s.sfx('eat');await s.wait(30);s.sfx('eat');await s.wait(30);
    await s.say('pig',G.stats.scores.ch03plate>=11?'One is weeping. One has not wept since the *soufflé.*':'It is *leaning.* And yet it stands. As do we all.');
    s.take('larvaplate');await s.read('The larva takes a bow, and hops back in your bag.');
    s.companion('pig');ch3.lan=0;s.quest('c3_dig1');await s.fadeOut(20);s.sfx('squeak');await s.wait(30);s.sfx('roll');await s.wait(30);s.sfx('drop');s.shake(3,14);
    await s.warp('hollow','sporeham',undefined,'right');await s.say('pig','We came down in a *bucket.* We shall never speak of it.');await s.say('pig','(sniff) First hole: *south* of the pond, in a ring of mushrooms.');return;}
  if(questReached('c3_dig1')&&!questPast('c3_dig3')){s.companion('pig');World.refresh();return s.say('pig','You *left* me. I have been standing here, being *magnificent,* to nobody. The *Hollow!*');}
  await s.say('pig',c3Line('pig',questPast('c3_dig3')?'You are going to the clearing tonight. I shall be *passing by.*':'I smell... an *absence* of gratin.'));
}
defMap('inn_spore',{
  name:'THE FORTY WINKS',theme:'ch03_in',light:c3In,music:'sporeham',bg:'hollow',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['####################','####################','#__________#_______#','#__________#_______#','#__________#_______#','#__________#_______#','#__________________#','#__________________#','#__________#_______#','######cc############'],
  objects:[['counter',4,4,{}],['counter',5,4,{}],['counter',6,4,{}],['shelf_shop',5,2,{}],['bed',1,2,{text:'Somebody is in it, wide awake. She waves.'}],['bed',1,5,{text:'"Don\'t mind me," says the lump. "I\'m on *night three thousand.*"'}],['bed',9,2,{text:'Two feet sticking out. The feet are *also* awake.'}],['bed',9,5,{text:'A note on the pillow: "GONE FOR A WALK. AGAIN."'}],['rug_round',5,6,{flat:true}],['ch03_window',3,1,{}],['ch03_window',8,1,{}],['lamp_floor',1,8,{}],['plant_pot',10,8,{}],
    ['stove',13,2,{}],['kitchen_counter',14,2,{}],['sink',16,2,{}],['fridge',18,2,{text:'One yogurt. It has a name on it. The name is *HANDS OFF.*'}],['kitchen_counter',15,5,{}],['kitchen_counter',16,5,{}],['ch03_window',15,1,{}],['barrel',18,8,{}],['crate',12,8,{}],
    ['pickup',12,7,{item:{id:'leafwrap',n:1,flag:'it_n1'},if:'!it_n1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'dorma',x:5,y:3,dir:'down',noturn:true,talk:c3Dorma},{id:'cep',x:15,y:3,dir:'down',noturn:true,talk:c3Cep},
    {id:'insom',sprite:'woman2',name:'MISS TILLY',x:3,y:7,dir:'right',talk:async s=>s.say('insom',c3Done()?'(snoring, gently, like a small boat)':"I've read the *fire escape plan* twice. I like the ending. Everybody gets out.",{name:'MISS TILLY'})}],
  exits:[{...C3_OUT,x:6,y:9,at:'inn'}],
});
async function c3Cep(s){
  if(c3Done())return s.say('cep',flag('gameDone')?'Order for the pig! *Always* an order for the pig! ...I\'d be lost without him.':'The pig sent me a *note:* "Leaning slightly. Otherwise, art." I\'m framing it.');
  if(G.quest==='c3_cook'){await s.say('cep',"(sighs) *Toast crumbs,* from the shop. *Cheese,* from Granny Oyster.");
    await s.say('cep',"*Witches' butter* and a *larva,* from the *pond* in the Hollow."+(c3Larva()?" ...You *have* a larva? Of course you do.":''));s.quest('c3_bits');return;}
  if(G.quest==='c3_bits'&&!c3Next()){
    await s.say('cep','*You* stack it. I can\'t make it *pretty.*');
    await s.mini('ch03plate',{must:true});await s.give('larvaplate',1,{desc:false,text:'You got the *LARVA AU GRATIN!*'});
    await s.say('cep','It\'s *leaning!* Run! *Le Sty,* *west* over the bridge!');s.quest('c3_serve');return;}
  await s.say('cep',c3Line('cep',questPast('c3_serve')?"The plate came back *empty!* He LICKED it! He'll say he didn't.":'The sign says *forty* winks. I\'ve had *four.* And one of those was a blink.'));
}
defMap('shop_spore',{
  name:'MOREL & DAUGHTERS',theme:'ch03_in',light:c3In,music:'shop',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['shelf_shop',1,2,{}],['shelf_shop',3,2,{}],['shelf_shop',8,2,{}],['counter',5,4,{}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['mushroom_rack',9,4,{}],['ch03_cans',1,5,{if:()=>flag('c3b_crumbs')||!questReached('c3_bits'),text:'*QUIET! In a can!* The price is crossed out. Now it just says *please.*'}],['ch03_cans',9,6,{if:()=>flag('c3b_crumbs')||!questReached('c3_bits'),text:'An open can of Quiet. You listen to it. It\'s *aggressively* boring.'}],['ch03_window',6,1,{}],['rug_round',4,5,{flat:true}],['glowshroom',10,7,{}],['pickup',1,7,{item:{id:'silknet',n:2,flag:'it_sp1'},if:'!it_sp1'}]],
  npcs:[{id:'morel',x:6,y:3,dir:'down',noturn:true,talk:c3Morel},{id:'hush',x:4,y:6,dir:'right',if:()=>!flag('c3b_crumbs'),talk:c3Hush}],
  exits:[{...C3_OUT,x:5,y:8,at:'shop'}],
});
const c3Stock=()=>['berry','silknet','leafwrap','honey',{id:'sugarwater'},{id:'growjelly'},{gear:['shoes','slippers']}].filter(e=>typeof e==='string'?ITEMS[e]:e.gear?GEAR[e.gear[0]]&&GEAR[e.gear[0]][e.gear[1]]:ITEMS[e.id]);
async function c3Morel(s){
  if(c3Done()&&!flag('c3m_done')){setFlag('c3m_done');await s.say('morel','I\'m giving everyone a present. I\'ve never felt so *rested.* It\'s very expensive.');await s.give('honey',2);}
  if(G.quest==='c3_bits'&&!flag('c3b_crumbs')){await s.say('morel','*Crumbs?* That man in the suit bought all forty bags. He says crunching is *noise.*');s.face('player','down');s.face('hush','player');return;}
  await s.shop(c3Stock(),{title:'MOREL & DAUGHTERS',keeper:'morel'});
}
async function c3Hush(s){
  if(G.quest!=='c3_bits')return s.say('hush','*(whispering)* Can\'t sleep? It\'s all that *dreaming.* Dreaming is *very* loud. Try a can of *Quiet.*');
  await s.say('hush','*(whispering)* Forty bags of crumbs. That is a *lot* of *CRUNCHING.*');
  await s.battle({name:'MR. HUSH OF SWATCO',sprite:'business',who:'hush',team:[['silverfish',15],['slug',15],['clothesmoth',16]],bg:'hollow',money:420,before:null,lose:'*(at full volume)* OW! ...Sorry. *Ow.*'});
  await s.say('hush','Fine! *Crunch!* I sell *Quiet* in a *can,* and nobody here *buys* it!');
  setFlag('c3b_crumbs');s.sfx('crunch');await s.give('leafwrap',2,{quiet:true});await s.show('gift_crumbs','You got *toast crumbs* and 2 *leaf wraps.* You ate a crumb, very loudly.');
  await s.walk('hush','d1',{speed:9});s.hide('hush');World.refresh();await c3BitDone(s);
}
defMap('house_oyster',{
  name:"GRANNY OYSTER'S",theme:'ch03_in',light:c3In,music:'sporeham',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__""""____#','#__""""____#','#__________#','#__________#','#####cc#####'],
  objects:[['ch03_window',3,1,{}],['fireplace',5,1,{}],['bookcase',1,2,{text:'"CHEESE, A LIFE." "CHEESE, A DEATH." "CHEESE, WHAT NOW?"'}],['ch03_cheese',7,3,{id:'cheese',label:'Greet',talk:c3Cheese}],['table_round',3,4,{}],['bed',10,2,{}],['rug_round',3,5,{flat:true}],['plant_pot',10,7,{}],['mushroom_rack',9,5,{}],['pickup',1,7,{item:{id:'berry',n:2,flag:'it_o1'},if:'!it_o1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'oyster',x:5,y:4,dir:'down',noturn:true,if:()=>!c3Night(),talk:c3Oyster},{id:'ocat',sprite:'cat',name:'BISCUIT',x:2,y:6,dir:'right',talk:async s=>s.say('ocat',c3Done()?'(a sleepy purr, from inside a slipper)':'(The cat hasn\'t slept in ten years either. The cat is *furious.*)')}],
  exits:[{...C3_OUT,x:5,y:8,at:'oyster'}],
});
defMap('house_button',{
  name:"BUTTON'S HOUSE",theme:'ch03_in',light:c3In,music:'sporeham',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['ch03_window',7,1,{}],['bed',1,2,{text:'Under the pillow is a list called THINGS TO ASK MUSHROOMS.'}],['bed',4,2,{}],['ch03_drawline',6,3,{text:'Eighteen yellow circles, all signed BUTTON.'}],['rocket_model',2,6,{text:'BUTTON 2. It has a *cushion.*'}],['table_round',7,5,{}],['rug_round',4,5,{flat:true}],['bookcase',10,2,{text:'"THE KID WHO WENT TO SLEEP." Every page has been read until it\'s see-through.'}],['plant_pot',10,7,{}],['pickup',9,6,{item:{id:'berry',n:1,flag:'it_b1'},if:'!it_b1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'mel',name:'PAPA MEL',sprite:'man3',x:6,y:6,dir:'left',talk:c3Mel}],
  exits:[{...C3_OUT,x:5,y:8,at:'button'}],
});
Object.assign(CAST,{mel:{name:'PAPA MEL',sprite:'man3',v:.75}});
/** A bedtime story. Every choice is right, and none of them work. */
async function c3Mel(s){
  if(c3Done())return s.say('mel',flag('gameDone')?'Button wants to be *you* one day. I said, pick someone *easier.*':'Button fell asleep at *seven.* I stood in the doorway for an *hour.* ...Thank you.');
  if(flag('c3_story'))return s.say('mel','Best story Button\'s ever had. Still awake, but it\'s a *better* kind of awake.');
  const a=await s.choose('mel','I\'m out of bedtime stories. Last night I read the *tax forms.* You tell one. *Please.*',['A cicada who asked riddles','A frog who was king of a pond',flag('gotPillbug')?'A pillbug in a lunchbox':'A kid who fell asleep'],{});
  await s.say('mel',['A *cicada!* I\'ll do the voices.','A *KING* frog? I\'ll do the voices.',flag('gotPillbug')?'In a *lunchbox?* ...I might cry. I\'ll do the voices.':'Asleep! *Asleep.* ...Say that part again, *slower.*'][a]);
  setFlag('c3_story');await s.give('growjelly');
}
// ══ PLATING ═══════════════════════════════════════════════════
// Thirteen things on one plate, all the way up to the moon. The pile leans the way you miss, and the next piece straightens it.
// Three of the thirteen are alive and crawl to the low side, so waiting costs, and each one more than the last.
const PLATE={HOV:128,TOP:262,FALL:56,EDGE:52,PULL:.6,CRAWL:[0,.035,.13,.2],SPIN:.022,FASTER:.001,IN:20,h:{toast:18,cheese:20,butter:22,larva:30},art:null};
Scenes.register('ch03plate',{
  // go · fall · tip · heap · end
  ORDER:['toast','cheese','butter','larva','toast','cheese','butter','larva','toast','cheese','butter','larva','toast'],
  enter(){this.i=0;this.t=0;this.state='go';this.x=-80;this.y=PLATE.HOV;this.vy=0;this.stack=[];this.side=1;this.way=1;this.lean=0;this.at=0;this.va=0;this.cam=0;this.msg='';this.msgT=0;this.miss=0;this.bits=[];this.lost=[];this.parts=[];this.end=0;this.f=0;Music('shop');
    if(PLATE.art){this.bg=PLATE.bg;this.art=PLATE.art;return;}
    this.bg=PLATE.bg=pxCanvas(240,320,p=>{p.at(0,104);const w=ramp('#dcb8a8'),k=ramp('#8c5c58');for(let y=-104;y<150;y++)for(let x=0;x<240;x++)p.set(x,y,(x%30===0||(y+112)%16===0)&&y<104?w[2]:mix32(w[3],w[4],vnoise(x/9,(y+104)/9,2)*.3));
      p.rect(0,104,240,46,k[2]);p.rect(0,104,240,2,k[4]);for(let i=0;i<6;i++){p.rect(4+i*40,110,32,36,k[1]);p.rect(5+i*40,111,30,34,k[2]);p.rect(5+i*40,111,30,1,k[3]);p.ball(20+i*40,128,2.4,2.4,ramp('#f0c048'));}
      const s2=ramp('#a8b0c0');for(const[x,h]of[[62,13],[72,17],[164,15],[176,12]]){p.rect(x,84,1,h-6,s2[1]);p.ball(x,78+h,4,3.4,s2,{spec:true});}p.rect(58,83,24,1,s2[0]);p.rect(158,83,24,1,s2[0]);for(let x=0;x<240;x++)for(let y=150;y<216;y++)p.set(x,y,mix32('#e8d8cc','#c4a898',(y-150)/66*.7+((x+y)&1)*.05));p.rect(0,150,240,2,'#f8f0e8');
      for(const[x,c]of[[14,'#58a868'],[30,'#e87888'],[196,'#7c5ca4'],[214,'#f0c048']]){p.rect(x,60,12,18,ramp(c)[2]);p.rect(x,60,12,2,ramp(c)[4]);p.rect(x+3,56,6,4,'#8c6c60');}p.rect(8,78,38,3,k[1]);p.rect(190,78,38,3,k[1]);
      // higher up: the window with the moon in it, onions on a string, a clock that gave up at bedtime
      const win=ramp('#7c64b0');p.rect(88,-96,64,62,k[1]);p.rect(91,-93,58,55,win[1]);for(let i=0;i<34;i++)p.set(93+hash2(i,3)*54|0,-91+hash2(4,i)*50|0,i%3?'#f8d890':'#90f0d8');p.ell(134,-79,9,9,'#c8b8e0');p.ell(134,-79,7.6,7.6,'#f8f0d8');p.ell(131,-81,1.6,1.4,'#e0d0b8');p.ell(137,-76,2.2,1.8,'#e0d0b8');p.rect(119,-93,2,55,k[2]);p.rect(91,-66,58,2,k[2]);p.rect(85,-35,70,3,k[3]);p.rect(85,-32,70,1,k[0]);
      p.rect(30,-104,1,114,'#8c6c40');for(let i=0;i<5;i++){const y=-44+i*12;p.ball(28+(i&1)*5,y,5,4.6,ramp(i%2?'#e0a050':'#c86078'),{spec:true});p.rect(28+(i&1)*5,y-7,1,3,'#a89058');}
      p.ball(206,-26,13,13,k);p.ell(206,-26,10.4,10.4,'#f8f0e0');for(let i=0;i<12;i++)p.set(206+Math.cos(i*Math.PI/6)*8.6,-26+Math.sin(i*Math.PI/6)*8.6,k[1]);p.line(206,-26,206,-32,k[0]);p.line(206,-26,202,-24,k[0]);});
    PLATE.dish=pxCanvas(124,22,p=>{p.ell(62,13,60,8,'#a8887c');p.ell(62,10,58,8.4,'#e0d0c8');p.ell(62,9,50,6.6,'#ffffff');p.ell(62,9,38,4.4,'#ece4ec');});
    const grub=(f,w)=>pxCanvas(56,w?40:24,p=>{const r=['#30181c','#6c4830','#a87c4c','#d8bc88','#f0e4b8'],o=w?16:0,b=f?-2:0,d='#281418';   // tail right, face left. w: up on its back half and waving
      p.limb([[50,o+8],[53,o+2+(f?1:0)]],1.2,.8,r);for(const[x,y]of[[-3,-1],[-1,-3],[1,-3],[3,-1]])p.line(53,o+3,53+x*.8,o+1+y*.6,'#f8f0e0');
      if(!w){for(const x of[16,22,29,36,42]){p.line(x,o+15,x-1+(f?2:0),o+21,d);p.set(x-2+(f?2:0),o+21,d);}p.limb([[22,13],[30,13+b],[38,14+b],[46,13],[50,8]],7,3,r);for(const x of[29,34,39,44])p.line(x,6+b+(x-29)*.12,x-1,17+b,r[2]);for(const x of[24,32,40])p.line(x,6+b,x+1,3+b,d);p.ball(19,13,7,6.6,r,{dither:.3});p.line(18,6,17,3,d);p.ball(10,13,7,6.6,r,{dither:.3});p.ell(8,12,3,3.4,'#f8f0e0');p.ell(7,12,2,2.6,'#241830');p.set(7,11,'#fff');p.line(3,17,1,19,'#e0b048');p.line(5,18,4,20,'#e0b048');p.line(11,6,10,3,d);}
      else{for(const x of[32,38,43]){p.line(x,o+16,x,o+21,d);}p.limb([[23,12],[25,22],[30,28],[38,29],[46,28],[50,24]],7,3,r);for(const[x,y]of[[21,20],[25,26],[33,24],[39,24],[44,24]])p.line(x,y,x+3,y+7,r[2]);for(const s of[-1,1]){const a=f?-1:1;p.line(22+s*5,17,22+s*11,14+a*s*3,d);p.line(22+s*11,14+a*s*3,22+s*13,8+a*s*4,d);}p.ball(22,9,7.6,7.2,r,{dither:.3});for(const x of[19,25]){p.ell(x,8,2.2,2.8,'#f8f0e0');p.ell(x,8.4,1.4,1.9,'#241830');p.set(x,7,'#fff');}p.line(20,13,24,13,d);p.set(19,12,d);p.set(25,12,d);p.line(18,2,16,0,d);p.line(26,2,28,0,d);}
      p.outline();});
    this.art=PLATE.art={toast:pxCanvas(46,12,p=>{const r=ramp('#d8964c');p.rect(1,3,44,8,r[2]);p.rect(1,3,44,2,r[4]);p.rect(1,9,44,2,r[1]);for(let i=0;i<22;i++)p.set(2+i*2,1+hash2(i,2)*2|0,r[4]);p.outline();}),
      cheese:pxCanvas(42,13,p=>{const r=ramp('#f0c040');p.rect(0,4,42,5,r[2]);p.rect(0,4,42,2,r[4]);for(let x=0;x<42;x+=5)p.ell(x+2,9+hash2(x,1)*3,2.4,2+hash2(2,x)*2,r[2]);p.ell(12,6,2,1.4,r[1]);p.ell(28,7,2.4,1.4,r[1]);p.outline();}),
      butter:pxCanvas(42,14,p=>{const r=ramp('#f8a830');for(const[x,y,s]of[[7,9,5],[15,7,6],[24,8,6],[33,9,5],[20,4,4]])p.ball(x,y,s,s*.8,r,{dither:.35,spec:true});p.outline();}),
      larva:grub(0),larva2:grub(1),wave:grub(0,1),wave2:grub(1,1)};},
  base(){return 344;},tall(){return this.stack.reduce((a,l)=>a+l.h,0);},top(){return this.base()-this.tall();},
  /** Where the middle of the pile is at height q (0 the plate, 1 the top) */
  mid(q=1){return 240+this.at*Math.pow(q,1.25);},
  update(){this.f++;this.msgT=Math.max(0,this.msgT-1);for(const p of this.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.l--;}this.parts=this.parts.filter(p=>p.l>0);
    for(const b of this.bits){if(b.still)continue;b.x+=b.vx;b.y+=b.vy;b.vy+=.5;b.a=clamp(b.a+b.va,-.45,.45);if(Math.abs(b.a)>.44)b.va*=-1;if(b.y>b.rest&&b.vy>0){b.y=b.rest;if(b.vy>4){b.vy*=-.3;b.vx*=.5;b.va*=.4;Sfx(b.k==='larva'?'bounce':'drop',{v:.6,r:rnd(.8,1.3)});}else{b.still=true;b.a*=.4;}}}
    this.cam+=((this.state==='heap'?0:Math.max(0,PLATE.TOP-(344-this.tall())))-this.cam)*(this.state==='heap'?.14:.09);
    // the pile: it swings after what it is told, and it creaks before it goes
    this.va+=(this.lean-this.at)*.035;this.va*=.9;this.at+=this.va;
    const low=this.stack.filter(l=>l.k==='larva').length,bad=Math.abs(this.lean);
    if((this.state==='go'||this.state==='fall')&&low&&!Test.fast){const d=this.lean<0?-1:1;this.lean+=d*PLATE.CRAWL[low];for(const l of this.stack)if(l.k==='larva'){l.dir=d;l.u=clamp(l.u+d*.12,-22,22);}}
    if(bad>34&&this.state!=='heap'&&this.state!=='end'&&this.f%26===0){Sfx('squeak',{v:.5,r:.45+bad/160});this.puff('#e8c8b8',2,this.mid(.8)+Math.sign(this.lean)*40,this.top()+20);}
    if(this.state==='go'){const k=this.ORDER[this.i];this.x=this.swing();this.y=PLATE.HOV-this.cam+(k==='larva'?Math.sin(this.t*.2)*4:0);
      if(bad>PLATE.FALL)return this.go('tip');
      const auto=Test.fast&&Math.abs(this.x-240)<5;if(this.t>PLATE.IN&&(Input.pressed('a')||Input.tap)||auto){Input.edge={};Input.tap=null;this.go('fall');this.vy=1;Sfx('whoosh',{v:.6});}}
    else if(this.state==='fall'){this.vy+=.7;this.y+=this.vy;const k=this.ORDER[this.i],off=Test.fast?0:this.x-this.mid();
      if(this.y>=this.top()){this.y=this.top();
        if(Math.abs(off)>PLATE.EDGE){this.miss++;this.say('SPLAT!');Sfx('drop');Sfx('squeak',{v:.4,r:.7});Fx.shake(2,8);this.puff('#e8c8b8',10,this.x,this.top());this.lean-=Math.sign(off)*14;this.bits.push({k,x:this.x,y:this.y,vx:Math.sign(off)*2.4,vy:-3,a:0,va:Math.sign(off)*.06,rest:352+rnd(0,40)});this.go(this.miss<8?'go':'tip');return;}   // eight on the floor: that plate is over too
        this.lean+=off*PLATE.PULL;this.va+=off*.05;this.stack.push({k,u:off*(1-PLATE.PULL),h:PLATE.h[k],dir:this.lean<0?-1:1});Sfx('drop',{r:1+this.i*.07});if(Math.abs(off)<7)Sfx('star');this.puff(Math.abs(off)<7?'#ffe070':'#f0c0a0',8,this.x,this.top());this.i++;
        if(this.i===4&&!Test.fast)Sfx('chirp');this.go(this.i<this.ORDER.length?'go':'hold');}}
    else if(this.state==='hold'){if(bad>PLATE.FALL)return this.go('tip');if(this.t>46||Test.fast){this.go('end');Sfx('fanfare');}}
    // too far: it thinks about it, and then it goes, all of it
    else if(this.state==='tip'){const d=Math.sign(this.lean)||1;this.lean+=d*(.4+this.t*.12);if(this.t===1)Sfx('squeak',{r:.4});
      if(this.t>=24){let y=this.top();const n=this.stack.length;this.stack.slice().reverse().forEach((l,j)=>{const q=(n-j)/n;this.bits.push({k:l.k,x:this.mid(q)+l.u,y,vx:d*(1.2+q*4.4)+rnd(-.6,.6),vy:-2-q*2,a:0,va:d*rnd(.03,.12),rest:366-(n-j)*6+rnd(-4,4),dir:l.dir});y+=l.h;});this.side=d;this.stack=[];this.lean=this.at=this.va=0;Sfx('crash');Fx.shake(5,20);this.go('heap');}}
    else if(this.state==='heap'){if(this.t===34)Sfx('hop');if(this.t===60)Sfx('chirp');if(this.t>=116||this.t>44&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.edge={};Input.tap=null;Scenes.pop({win:false,score:0,max:12});}}
    else if(this.state==='end'){this.end++;if(this.end===20)Sfx('chirp');if(this.end>40&&(Input.pressed('a')||Input.pressed('b')||Input.tap||Test.fast||this.end>420)){Input.edge={};Scenes.pop({win:true,score:this.score(),max:12});}}
  },
  go(s){this.state=s;this.t=0;if(s==='go'){this.y=PLATE.HOV-this.cam;this.side=-this.side;this.x=this.swing();}},
  /** From the left, from the right, from the left: each a little quicker than the last */
  swing(){const a=Math.max(0,this.t-PLATE.IN*.5)*(PLATE.SPIN+this.i*PLATE.FASTER);this.way=this.side*(Math.sin(a)>=0?1:-1);return 240-this.side*(Math.cos(a)*150+Math.pow(Math.max(0,1-this.t/PLATE.IN),2)*170);},
  /** Twelve points for a pile that stands straight, one for a pile that only just stands */
  score(){return Math.max(1,12-Math.floor(Math.abs(this.lean)/4));},
  say(m){this.msg=m;this.msgT=50;},puff(c,n,x,y){for(let i=0;i<n;i++)this.parts.push({x:x+rnd(-20,20),y,vx:rnd(-2,2),vy:rnd(-3,-1),c,l:30+rnd(0,20)});},
  /** One piece with its foot at y, tipped by dy pixels for every pixel sideways: cut into strips, so the pixels stay square */
  piece(k,x,y,tip=0,dir=1){let im=this.art[k];if(k==='larva'&&(this.f>>3)&1)im=this.art.larva2;const n=k==='larva',W=im.width*2,H=im.height*2;x=Math.round(x-W/2);y=Math.round(y-H+(n?8:4));
    for(let i=0;i<im.width;i+=2){const sx=n&&dir>0?im.width-2-i:i,dy=Math.round((i*2+2-W/2)*tip/2)*2;if(n&&dir>0){X.save();X.translate(x+i*2+4,y+dy);X.scale(-1,1);X.drawImage(im,sx,0,2,im.height,0,0,4,H);X.restore();}else X.drawImage(im,sx,0,2,im.height,x+i*2,y+dy,4,H);}},
  wave(x,y){const im=(this.f>>3)&1?this.art.wave2:this.art.wave;X.drawImage(im,Math.round(x-52),Math.round(y-im.height*2+2),im.width*2,im.height*2);},
  draw(){X.imageSmoothingEnabled=false;const cam=Math.round(this.cam);X.drawImage(this.bg,0,cam-208,480,640);
    const slide=this.state==='heap'?0:Math.round(Math.pow(clamp(1-this.f/18,0,1),2)*340),b=this.base(),n=this.stack.length,H=Math.max(1,this.tall());X.save();X.translate(0,cam);X.drawImage(PLATE.dish,116+slide,b-20+Math.round(this.state==='tip'?Math.sin(this.f)*2:0),248,44);
    const tip=clamp(this.at/PLATE.FALL,-1.6,1.6)*.2,shake=Math.abs(this.lean)>34&&this.state!=='end'?Math.round(Math.sin(this.f*1.3))*(this.state==='tip'?2:1):0;let y=0;
    this.stack.forEach(l=>{const q=(y+l.h/2)/H;this.piece(l.k,this.mid(q)+l.u+shake,b-y,tip*q,l.dir);y+=l.h;});
    if(this.state==='end'){const j=Math.abs(Math.sin(this.end*.15))*14,k=clamp(this.end/16,0,1);this.wave(lerp(this.mid(.8)+60,this.mid(),k),b-y+4-(k<1?Math.sin(k*3.1)*50:j));}
    // tongs, and what they hold
    if(this.state==='go'||this.state==='fall'){const k=this.ORDER[this.i],o=this.state==='fall'?26:0,x=Math.round(this.x),w=k==='larva'?38:30;for(const[c,d]of[['#5c6478',0],['#c8d0e0',2]]){X.fillStyle=c;for(const s of[-1,1])for(let i=0,h=PLATE.HOV-20;i<h;i+=4){const u=i/h;X.fillRect(Math.round((x+s*(6+(w+o)*u*u))/2)*2+d-3,i-cam-(this.state==='fall'?Math.min(60,this.t*5):0),4-d*.5,4);}}
      this.piece(k,this.x,this.y,0,this.way);}
    const heap=this.state==='heap';for(const p of this.bits)if(!(heap&&p.k==='larva'))this.piece(p.k,p.x,p.y,p.a,p.dir);
    if(heap){const B=this.bits.filter(p=>p.k!=='larva'),x=240+this.side*96,k=clamp((this.t-22)/26,0,1),foot=B.length?Math.min(...B.filter(p=>Math.abs(p.x-x)<70).map(p=>p.y),366)-14:352;if(this.t>=22)this.wave(lerp(240-this.side*300,x,k),foot-Math.sin(k*3.14)*120-(this.t>60?Math.abs(Math.sin(this.t*.15))*6:0));}
    for(const p of this.parts){X.globalAlpha=Math.min(1,p.l/20);X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,4,4);}X.globalAlpha=1;X.restore();
    if(this.state!=='end'){UI.panel(10,8,152,58,'card');T('ORDER 001',86,34,20,'#8c5c58','center','bold');this.ORDER.forEach((k,j)=>{const c={toast:'#d8964c',cheese:'#f0c040',butter:'#f8a830',larva:'#8c6440'}[k];X.fillStyle=INK;X.fillRect(21+j*10,43,10,12);X.fillStyle=j<this.i?c:'#e8e0cc';X.fillRect(23+j*10,45,6,8);});}
    if(this.msgT>0&&this.state!=='end'&&!heap)TO(this.msg,240,226,20,'#fff','center','head');
    if(heap&&this.t>30)TO('DECONSTRUCTED.',240,236,20,'#ffe070','center','head');
    if(this.state==='end'&&this.end>14){UI.panel(40,338,400,84,'box');const s=this.score();T(s>=11?'IT STANDS UP ON ITS OWN!':'IT IS LEANING. IT IS ART.',240,372,12,ACCENT,'center','head');T(`Straight: ${s} out of 12. The larva is waving.`,240,402,20,INK,'center');}
    else if(!this.i&&!this.miss&&this.state==='go'&&!PLATE.done){UI.panel(190,384,100,40,'dark');T(`${Input.label('a')}: drop`,240,410,20,'#fff','center');}
    if(this.i)PLATE.done=1;
  },
});
// People whose sprite has a different name from their id
for(const id of['hollow','sporeham','irislab','pigsty','inn_spore','shop_spore','house_oyster','house_button'])for(const n of MAPS[id].npcs)if(!n.sprite&&!n.bugSprite&&CAST[n.id])n.sprite=CAST[n.id].sprite;
