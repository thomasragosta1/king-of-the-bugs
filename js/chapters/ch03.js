'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 3 · SOMETHING IN THE MUSHROOMS
// A village that can't sleep, a pig with standards, three holes in the ground,
// and Jesse, who hands you the most important animal in the world and can't say so.
// Clues planted: everyone's one dream, the slip dated that night, the mushrooms
// that lean (not at you: at your bag), four o'clock, the phone that said "oh."
// ─────────────────────────────────────────────────────────────

Object.assign(CAST,{
  button:{name:'BUTTON',sprite:'kid1',v:1.5},blewit:{name:'LAMPLIGHTER BLEWIT',sprite:'old1',v:.7},dorma:{name:'INNKEEPER DORMA',sprite:'woman3',v:1},oyster:{name:'GRANNY OYSTER',sprite:'old2',v:.95},
  bello:{name:'PORTER BELLO',sprite:'man2',v:.8},cep:{name:'COOK CEP',sprite:'chef',v:1.1},morel:{name:'MRS. MOREL',sprite:'spore2',v:1.1},hush:{name:'MR. HUSH OF SWATCO',sprite:'business',v:.75},enoki:{name:'ENOKI',sprite:'spore1',v:1.3},
  puff:{name:'PUFF',sprite:'spore1',v:.9},chanter:{name:'CHANTERELLE',sprite:'woman5',v:1.35},pin:{name:'PIN',sprite:'kid3',v:1.6},linus:{name:'SPORE-BATHER LINUS',sprite:'man4',v:.65},
  stu:{name:'FORAGER STU',sprite:'man5',v:.9},gus:{name:'HIKER GUS',sprite:'hiker',v:.8},milo:{name:'CAMPER MILO',sprite:'camper',v:1.1},pike:{name:'ANGLER PIKE',sprite:'fisher',v:.7},flora:{name:'NIGHT JOGGER FLORA',sprite:'woman4',v:1.2},twill:{name:'RAMBLER TWILL',sprite:'old1',v:.75},
  kevin:{name:'KEVIN',sprite:'bug:firefly',v:1.9},phone:{name:'the telephone',sprite:null,v:.4},
});

// ══ QUESTS ════════════════════════════════════════════════════
const c3Dreams=()=>['c3d_blewit','c3d_dorma','c3d_oyster'].filter(flag).length;
const c3Larva=()=>flag('c3b_larva')||G.party.concat(G.box).some(b=>b.id==='mosquito');
/** What Cook Cep still needs, nearest first */
const C3_BITS=[['c3b_crumbs','shop_spore','hush'],['c3b_butter','hollow','butterlog'],['c3b_larva','hollow','pike'],['c3b_cheese','house_oyster','cheese']];
const c3Has=k=>k==='c3b_larva'?c3Larva():flag(k),c3Bits=()=>C3_BITS.filter(b=>c3Has(b[0])).length,c3Next=()=>C3_BITS.find(b=>!c3Has(b[0]));
const c3East=()=>World.map&&World.map.id==='hollow'&&World.player.x>=33&&World.player.y<30;
defQuest('c3',{text:'Follow the path into the Hollow',map:'hollow',at:[24,53]});
defQuest('c3_village',{text:'Find the village, west of the fork',map:'sporeham',at:'button'});
defQuest('c3_dream',{text:()=>`Ask about the dream (${c3Dreams()} of 3)`,map:()=>!flag('c3d_blewit')?'sporeham':!flag('c3d_dorma')?'inn_spore':'house_oyster',at:()=>['blewit','dorma','oyster'].find(k=>!flag('c3d_'+k))||'blewit'});
defQuest('c3_iris',{text:'Find Iris in the purple tower',map:'irislab',at:'iris'});
defQuest('c3_pig',{text:'Call on the pig at LE STY',map:'pigsty',at:'pig'});
defQuest('c3_cook',{text:'Take the order to the inn cook',map:'inn_spore',at:'cep'});
defQuest('c3_bits',{text:()=>c3Next()?({c3b_crumbs:'Get toast crumbs from the shop',c3b_butter:"Get witches' butter by the pond",c3b_larva:'Borrow a larva from the angler',c3b_cheese:'Get cheese from Granny Oyster'}[c3Next()[0]]+` (${c3Bits()}/4)`):'Take it all to Cook Cep',map:()=>(c3Next()||[0,'inn_spore'])[1],at:()=>(c3Next()||[0,0,'cep'])[2]});
defQuest('c3_serve',{text:'Serve the pig his dinner',map:'pigsty',at:'pig'});
defQuest('c3_dig1',{text:'Follow his nose: the south glade',map:'hollow',at:'dig1'});
defQuest('c3_dig2',{text:'Follow his nose: the west glade',map:'hollow',at:'dig2'});
defQuest('c3_dig3',{text:()=>c3East()?'Follow his nose: he is trembling':'Bounce across the stream',map:'hollow',at:()=>c3East()?'dig3':'hopA'});
defQuest('c3_jesse',{text:'Take the truffle back to Iris',map:'hollow',at:()=>c3East()?'hopB':'jesse'});
defQuest('c3_show',{text:'Show Iris the truffle',map:'irislab',at:'iris'});
defQuest('c3_clear',{text:'Go to the clearing with Iris',map:'hollow',at:'ring'});
defQuest('c3_eat',{text:'Step into the circle',map:'hollow',at:[21,9]});

/** Things that only matter for a minute (not saved) */
const ch3={lean:null,bag:null,lan:0,glow:0};
const c3Night=()=>questReached('c3_clear')&&!flag('c3_done');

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
  defObj('ch03_lean',{w:1,h:1,size:[26,30],art(){},light:{y:-14,r:26,c:'#a0f0e0',a:.55},draw(g,x,y,t,o){const P=ch3.bag||World.player||{px:x,py:y},dx=P.px-x,d=Math.hypot(dx,P.py+16-y);const want=d<76?clamp(Math.round(dx/20),-2,2)||(d<30?0:Math.sign(dx)):0;o._f=o._f===undefined?0:o._f+(want-o._f)*.09;g.drawImage(leanPic(o.seed%3,Math.round(o._f)),x-11,y-28);}});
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
  /** Paper lanterns for the night in the clearing are just lights; this is a picnic nobody planned */
  defObj('ch03_snacks',{w:2,h:1,flat:true,solid:false,size:[36,24],art(p){for(let y=0;y<18;y++)for(let x=0;x<32;x++)p.set(2+x+(y>>2),3+y,((x>>2)+(y>>2))&1?'#e87888':'#fff4ec');p.ball(12,10,4,3,R('#f0c048'));p.ball(21,9,3,2.6,R('#d88858'));p.ball(26,13,3,2.4,R('#e8d0a0'));p.rect(14,14,6,3,'#8cb0d8');p.outline();}});
  /** Inside the mushrooms everything is made of mushroom */
  THEMES.ch03_in={ground:['wood','#cfa58c'],tall:'#58a868',path:'#c89c80',sand:'#e0ccb0',mud:'#8c6474',moss:'#80a078',water:'#6a62c0',cliff:['#e8d8d4','#a07c94'],pave:'#d8c8c8',road:'#a090a0',planks:'#b88468',floor:'#cda288',floor2:'#dcc8d0',rug:'#7c5ca4',metal:'#a8a0b0',myc:'#ece4f0',goo:'#60d060',wall:['#e6d2d2','#7c5c80'],wallstyle:'shroom',floorstyle:'wood',flower:['#f0a0e0'],scatter:0};
  THEMES.ch03_sty={...THEMES.ch03_in,floor:'#8c3c54',floor2:'#e8dcd4',rug:'#c89838',wall:['#5c2444','#3c1830'],ground:['wood','#8c3c54']};delete THEMES.ch03_sty._r;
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
const C3_LAMPS=[[1,43,27],[2,22,28],[3,28,11],[4,12,20]];
async function c3Fly(s,o,n){
  if(!flag('c3l_met')){await s.read("A firefly. It's not on a lamp. It should be on a lamp.");}
  if(n===1){const k=+flag('c3kev')||0;
    if(k<2){s.sfx('swing');await s.wait(8);s.burst([o.x,o.y],'spark',8,{c:'#f0ff90'});setFlag('c3kev',k+1);World.refresh();
      await s.read(k?["Missed. He's gone *down the rope* this time.","He's doing a little dance about it."]:['Missed! He zips off over the rope bridge.',"There's a tiny name tag on him. It says *KEVIN.*"]);return;}
    await s.read("You don't swing. You just hold out a hand. *Kevin* thinks it over.");await s.wait(40);await s.say('kevin','(blink) (blink) ...(blink.)');}
  else{s.sfx('swing');await s.wait(8);s.sfx('caught');}
  setFlag('c3l_'+n);s.burst([o.x,o.y],'spark',14,{c:'#f0ff90'});World.refresh();
  const L=C3_LAMPS[n-1];await s.pan(L[1],L[2],36);s.sfx('light');s.burst([L[1],L[2]-1],'spark',16,{c:'#ffe070'});await s.wait(40);await s.camBack(26);
  s.toast(`Fireflies home: ${c3Flies()} of 4`);if(c3Flies()===4)await s.read("That's all four! *Blewit* will want to know.");
}
async function c3Blewit(s){
  if(c3Done())return s.say('blewit',flag('gameDone')?"They tell me you sang something back into the whole *world.* Well. I've got four lamps. We all do our bit.":['Slept eight hours. *Eight!* Woke up and there was *drool.*','Best night of my life. I missed all of it.']);
  if(G.quest==='c3_dream'&&!flag('c3d_blewit')){
    await s.say('blewit',['Name\'s Blewit. *Blewit.* It\'s a sort of mushroom. It\'s a family name. Don\'t laugh.',"The dream? Aye. There's a light on the ground. Round as a plate. *My* sort of light."]);
    await s.say('blewit',"And I always think: *somebody ought to put that out.* And then I wake up, and it's ten past three.");
    setFlag('c3d_blewit');await c3DreamCheck(s);return;}
  if(!flag('c3l_met')){setFlag('c3l_met');await s.say('blewit',['Four lamps out. Four fireflies *off.* Said they were "stretching their legs".','They\'ve got *six.* That could take all night.']);await s.say('blewit',"If you see one, send it home, would you? Mind *Kevin.* Kevin's a runner.");World.refresh();return;}
  if(c3Flies()===4&&!flag('c3l_done')){await s.say('blewit',['All four! Even *Kevin!*',"You've earned the hat. My old dad's. Been on this family's heads two hundred years, and we've washed it *twice.*"]);await s.gear('hat','capcap',true);setFlag('c3l_done');return;}
  await s.say('blewit',flag('c3l_done')?"Look at that. You can see your feet. You can see *how high up you are.* ...Maybe I should turn one off.":`${4-c3Flies()} still out. One likes the *telescope.* One's behind the round house. Kevin's wherever you *aren't.*`);
}
async function c3Dorma(s){
  if(G.quest==='c3_dream'&&!flag('c3d_dorma')){
    await s.say('dorma',['Welcome to the *FORTY WINKS.* Twelve beds, twelve guests, and not one wink between them.','You want to know about the dream? Get in the queue, love.']);
    await s.say('dorma',["There's a circle of light, and someone standing in it. Small. Has a little *bag.*",'Then the phone rings at reception and I wake up, and we haven\'t *got* a phone at reception.']);
    setFlag('c3d_dorma');await s.say('dorma','You look dead on your feet. Sit down a minute, let your bugs have the good pillow.');s.heal();s.rest('inn_spore',6,6,'up');await s.read('*All better!*');await c3DreamCheck(s);return;}
  await s.say('dorma',c3Done()?(flag('gameDone')?"Fully booked till spring. People come from all over, just to *nod off.*":['SHHH. They\'re *all* asleep. All twelve. I\'ve been listening to it like music.','Your bugs can have the good pillow.']):pick(['A lie-down? It\'s on the house. It\'s only lying down. Nobody\'s ever got to the second part.','Twelve beds, twelve guests, no sleep. We do a lovely breakfast, though. They\'re always *up* for it.']));
  s.heal();s.rest('inn_spore',6,6,'up');await s.read('Your bugs had forty winks *each.* All better!');
}
async function c3Oyster(s){
  if(G.quest==='c3_dream'&&!flag('c3d_oyster')){
    await s.say('oyster',['Come in, come in. Don\'t mind *Gerald.*']);await s.read('Gerald is a cheese.');
    await s.say('oyster',["The dream! There's a light, and there's a little one in it, holding a jar. And they look up...",'...and they look round...']);
    await s.wait(40);await s.emote('oyster','...',60);await s.say('oyster','*Oh.*');await s.wait(30);await s.say('oyster',"Turn your head a bit, love. To the window.");s.face('player','left');await s.wait(50);await s.emote('oyster','!',30);
    s.music(null);await s.say('oyster',"It's *you.* You're the one who's in it.");await s.wait(40);
    await s.read("She isn't frightened. She looks like somebody who's found the other glove.");s.mapMusic();s.face('player','oyster');
    setFlag('c3d_oyster');await c3DreamCheck(s);return;}
  await s.say('oyster',c3Done()?(flag('gameDone')?'You look rested, love. The whole *sky* looks rested.':["I saw how it ended. We all did. You sat down, and then the light went *up.*","I said to Gerald: well, *that* was worth staying in for."]):questPast('c3_bits')?"He's got a lovely gap in him now. I think it makes him look *distinguished.*":["Forty years I've had Gerald. No relation.",'He only opens up if you say something *nice* to him.']);
}
async function c3DreamCheck(s){
  const n=c3Dreams();if(n<3){s.toast(`The same dream: ${n} of 3`);return;}
  await s.read(['A light on the ground. Somebody small, with a bag. A jar.','Everybody in this village has been dreaming about the worst night of your life.']);
  s.quest('c3_iris');await s.read("They all said the same thing at the end, too: *ask Iris.* The purple tower, on the north cap.");
}
/** Say something nice to a cheese */
async function c3Cheese(s){
  if(G.quest!=='c3_bits'||flag('c3b_cheese')){await s.read(flag('c3b_cheese')?"Gerald, minus a wedge. He's being very brave.":['A cheese the size of a toddler. A little flag says *GERALD.*','You get the feeling you should introduce yourself.']);return;}
  if(!s.ent('oyster'))return;s.face('oyster','cheese');await s.say('oyster',["For the *pig?* Well, he's got taste. But Gerald won't cut unless he's in the mood.",'Say something nice. Mean it.']);
  for(let i=0;;i++){const c=await s.choose(null,'You look at the cheese.',i%2?['"You have a lovely rind."','"You are the big cheese."','"I had a cheese once."']:['"You smell... strong."','"You remind me of the moon."','"Hello, Gerald."']);
    s.sfx('squeak');await s.wait(30);const ok=i>0||c===1||c===2;
    if(ok){await s.say('oyster',['Ohh. He *likes* that.','Look at him. He\'s gone all soft at the edges.']);break;}
    await s.read("Nothing happens. It's a cheese. But it's a cheese that heard you.");await s.say('oyster','Not *strong,* love. He\'s sensitive about it.');}
  s.sfx('drop');setFlag('c3b_cheese');s.sfx('item');await s.read('Gerald gives up a *golden wedge.*');await s.say('oyster',"Tell him he was delicious. The pig, I mean. *Tell the pig that Gerald was delicious.*");await c3BitDone(s);
}
const c3Phone=async s=>{
  if(!questPast('c3_show'))return s.read(['A telephone, grown out of a mushroom. You pick it up.','*...Tock. ...Tock. ...Tock.* Somebody down there is keeping time.']);
  const who=await s.choose(null,'It smells of earth and other people\'s ears. Ring somebody?',['Pip','Marshall','Barb','Whoever is counting','Hang up'],{cancel:4});if(who===4)return;s.sfx('roll');await s.wait(30);s.sfx('chirp');await s.wait(20);
  if(who===0){await s.say('pip',['WHO IS THIS. HOW DID YOU GET INSIDE THE MUSHROOM.',"It's YOU! I'm wearing the net! ON MY HEAD! It's going really well!"]);}
  if(who===1){await s.say('marshall',['Marshall. Department of Bugs.','...Yes. ...Yes. You\'re ringing me from a *what?* Very good. Fill in a form for that.']);}
  if(who===2){await s.say('barb',"I'm a *spider,* darling. I've got a web. I don't *need* a phone. (pause) How many legs has it got?");}
  if(who===3){await s.read(c3Done()?['Nobody picks up. But for a moment something down there hums a tune back.','It\'s your tune.']:['*Tock. Tock. Tock.* It\'s faster than yesterday.',"You say hello. The ticking stops. ...Then it *carries on,* a bit embarrassed."]);}
  s.sfx('close');
};

{const m=MAPS.sporeham,lampObj=([n,x,y])=>[['ch03_lamp',x,y,{if:'!c3l_'+n,text:"A firefly's lamp. Nobody home. There's a little note: \"BACK SOON. K.\""}],['ch03_lamp_on',x,y,{if:'c3l_'+n,text:'Warm. A bit smug.'}]];
  const door=(id,to,extra)=>{const o=m.objects.find(o=>o[0]===id[0]&&o[1]===id[1]);o[3].door=Object.assign({to,at:'door',dir:'up'},extra);};
  door(['shroom_house_tall',31],'irislab',{need:()=>questReached('c3_iris'),no:'It\'s locked. Something inside is going *tock, tock, tock.* You should ask around first.'});door(['shroom_house_tall',13],'house_oyster');door(['shroom_house',4],'house_button');door(['pigsty',5],'pigsty',{need:()=>questReached('c3_pig'),no:['A card on the door, in gold ink: *BY INVITATION.*','Through the keyhole comes a long, thoughtful *sniff.*']});door(['shroom_shop',37],'shop_spore');door(['shroom_inn',20],'inn_spore');
  Object.assign(m.objects.find(o=>o[0]==='mushroom_telephone')[3],{label:'Listen',talk:c3Phone});
  m.objects.push(
    ...C3_LAMPS.flatMap(lampObj),
    ...C3_FLY.flatMap(([id,...pl],i)=>pl.map(([x,y],k)=>['ch03_spark',x,y,{id:id+'_'+k,if:()=>questReached('c3_dream')&&!flag('c3l_'+(i+1))&&(i>0||(+flag('c3kev')||0)===k),talk:(s,o)=>c3Fly(s,o,i+1)}])),
    // the green: a ring of mushrooms round a wishing well
    ...Array.from({length:16},(_,i)=>i).filter(i=>i%4!==0).map(i=>{const a=i/16*Math.PI*2;return['mushroom_m',Math.round(27.5+Math.cos(a)*5.2),Math.round(25+Math.sin(a)*3.9),{}];}),
    ['ch03_drawline',23,30,{label:'Look',text:["Eighteen drawings, by eighteen people. They're all the same drawing.",'A yellow circle on the ground. In one of them, somebody very small is holding a jar.']}],['bench',31,21,{text:'You sit. Somebody has carved into it: "3:10 AM. STILL UP. - B."'}],['bench',24,21,{}],['noticeboard',33,27,{text:['*SLEEP CLINIC* tonight: we all stare at the same ceiling. Bring a cushion.','*LOST:* one good night. Last seen ten years ago. Sentimental value.','*WANTED:* anyone who can hum. (You.)']}],['signpost',34,23,{text:['*NORTH:* Iris, telephone. *WEST:* round houses, LE STY.','*SOUTH:* The Forty Winks, shop.','*DOWN:* Please, no.']}],
    ['shroom_lamp',22,24,{}],['shroom_lamp',34,30,{}],
    ['ch03_hammock',45,22,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'Snoring. One arm hanging out. *Bliss.*':'Two very round eyes look back at you over the edge. "What," says the hammock.')}],['ch03_lean',48,28,{text:"It's leaning at your *bag* again."}],['ch03_lean',42,23,{}],['ch03_bag',46,26,{if:()=>!!ch3.bag}],['glowshroom',50,23,{}],['mushroom_s',41,26,{}],['signpost',49,26,{text:['*SPOREHAM.* Population: 18, all awake.','Hold the ropes. Hold *each other.*']}],
    ['telescope',50,9,{text:['You look through it. Down below, in the Hollow, there\'s a round bald patch.','Nothing grows there. Even from up here, it\'s the brightest thing in the forest.']}],['bench',46,9,{text:'The best view in Sporeham. You can see all the way down to where you *stopped.*'}],['ch03_bounce',51,11,{id:'look_hop',talk:(s,o)=>c3Leap(s,o,54,5)}],['ch03_bounce',55,5,{id:'back_hop',talk:(s,o)=>c3Leap(s,o,50,12)}],['mushroom_giant',44,12,{}],
    ['mushroom_giant',37,7,{}],['mushroom_rack',28,6,{}],['cauldron',35,12,{text:'It\'s simmering. It smells like a thunderstorm in a library.'}],['mushroom_s',26,12,{}],['shroom_lamp',35,8,{}],['mushroom_s',29,12,{}],
    ['plant_pot',12,7,{}],['mushroom_s',18,6,{}],['haystack',18,11,{}],['flowerbed',15,12,{}],['shroom_lamp',17,8,{}],['mailbox',12,9,{text:'A card, pushed half in: *SORRY WE MISSED YOU!* We called to collect one (1) *granny.* Not in. She was in. *She was very in.*'}],['bench',10,11,{}],
    ['shroom_lamp',9,21,{}],['ch03_lean',12,25,{text:'Button has tied a ribbon on this one. It\'s leaning so hard the ribbon\'s come undone.'}],['flowerbed',9,25,{}],['mushroom_s',4,22,{}],['ch03_hammock',5,24,{text:'Button\'s hammock. It\'s full of drawings, and one biscuit.'}],['rocket_model',12,21,{text:"A rocket made out of egg boxes. It's pointing at the sky. On the side: *BUTTON 1.*"}],
    ['velvet_rope',9,35,{}],['shroom_lamp',4,35,{}],['cafe_table',7,38,{text:'A table for people who are waiting. A card on it says: *"Nobody has ever waited."*'}],['mushroom_s',13,39,{}],['flowerbed',9,40,{}],['mushroom_giant',12,33,{}],['plant_pot',11,37,{}],['sign',5,39,{text:['*LE STY.* One table. One guest. *One pig.*','Dress code: washed.']}],
    ['ch03_cans',42,35,{text:'*QUIET! In a can!* You shake one. You can\'t hear it. You *wouldn\'t.*'}],['shroom_lamp',37,35,{}],['barrel',44,34,{}],['crate',45,35,{}],['mushroom_m',38,38,{}],['mushroom_s',41,39,{}],['mushroom_s',47,37,{}],['bench',45,39,{}],
    ['shroom_lamp',27,40,{}],['ch03_hammock',29,43,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'(a small, happy whistle)':'"Is it morning?" No. "...Is it *night?*" Also no.')}],['ch03_hammock',21,44,{puff:1,label:'Look',talk:s=>s.read(flag('c3_done')?'Somebody has put a second blanket on this one.':'He is counting the ropes on the bridge. He is on his third time round.')}],['mushroom_rack',28,38,{}],['mushroom_giant',32,42,{}],['bench',24,43,{}],['glowshroom',19,42,{}],
    ['string_lights',24,39,{}],
    ['ch03_goldgrub',56,5,{if:'!c3_gold',talk:async s=>{
      await s.read(['A *golden grub.* It came up here for some *privacy.*','It rolls over and looks at you as if you\'d walked in on it in the bath.']);
      const r=await s.wild('grub',16,{gold:true,bg:'hollow'});if(r!=='ran'){setFlag('c3_gold');World.refresh();if(r==='win')await s.read('It huffs, and rolls off the edge. There\'s a soft *bounce* from a long way down.');}}}],
    ['pickup',22,30,{item:{id:'honey',n:1,flag:'it_s1'},if:'!it_s1'}],['pickup',14,12,{item:{id:'berry',n:2,flag:'it_s3'},if:'!it_s3'}],['pickup',44,39,{item:{id:'honeynet',n:1,flag:'it_s4'},if:'!it_s4'}],['pickup',5,38,{item:{id:'thornoil',n:1,flag:'it_s5'},if:'!it_s5'}],['pickup',25,45,{item:{money:240,flag:'it_s6'},if:'!it_s6'}],
  );
  m.npcs.push(
    {id:'button',x:45,y:25,dir:'right',if:()=>!c3Night(),talk:c3Button},
    {id:'blewit',x:23,y:27,dir:'down',if:()=>!c3Night(),talk:c3Blewit},

    {id:'enoki',x:29,y:9,dir:'left',if:()=>!c3Night(),talk:async s=>{
      if(c3Done())return s.say('enoki',flag('gameDone')?"I asked the mushrooms what happens next. They said *eat your tea.* So that's where we are.":['Iris let me *hold the telephone.*','It said my name. It said it *wrong.* I think it was trying.']);
      await s.say('enoki',["I'm Iris's apprentice. All the mushrooms in the world are the same mushroom, did you know? They're like *fingers.*",'...Nobody\'s ever asked me whose.']);
      const c=await s.choose(null,'',['Whose fingers?','Mushrooms don\'t have fingers'],{cancel:1});await s.wait(20);
      if(c===0){await s.emote('enoki','!',30);await s.say('enoki',"I don't *know!* But they've been drumming on the table for ten years.");}else await s.say('enoki',"They've got one *each.*");}},
    {id:'puff',x:46,y:23,dir:'down',if:()=>!c3Night(),talk:async s=>s.say('puff',c3Done()?(flag('gameDone')?'Ninety percent of my dreams are about breakfast now. It\'s *wonderful.*':"I *slept.* I slept so hard I've got the hammock on my *face.* Look. Look at it."):pick([["I'm not awake. I'm *lying down with my eyes open.* It's different.",'It feels exactly the same, though.'],"I counted sheep. I got to four hundred thousand. One of them's called *Brian.*"]))},
    {id:'bello',x:52,y:25,dir:'left',if:()=>!c3Night(),talk:async s=>{
      if(c3Done())return s.say('bello',flag('gameDone')?"Mind the bridge, champ. ...Do they still say *champ* for that? They should say something *bigger.*":'I had a dream about a *bus.* A normal bus. I\'ve never been so happy.');
      await s.say('bello',['Mind the bridge. It\'s quite safe. It\'s *very* safe.',"It's the *people on it* who are tired."]);}},
    {id:'chanter',x:30,y:26,dir:'left',if:()=>!c3Night(),talk:async s=>s.say('chanter',c3Done()?(flag('gameDone')?'(humming your tune) Sorry. It\'s just *in* here now.':"I dreamt the rest of it. It had *music* in it. Why did nobody say it had music?"):['Nobody sings up here any more. You start a lullaby and *everybody looks at you.* So hopeful.',"Then they don't nod off, and it's awful, and you have to do the washing-up."])},
    {id:'pin',x:11,y:24,dir:'up',move:'wander',range:2,if:()=>!c3Night(),talk:async s=>s.say('pin',c3Done()?(flag('gameDone')?'Did you *really* fight the whole of Quiet? With a *pillbug?* Was he *any good?*':'I fell asleep IN MY SOUP. Mum says that\'s *how it\'s supposed to be.*'):['My bedtime is NEVER.','I thought it would be better than this.'])},
    {id:'pike2',sprite:'camper',name:'PLUM',x:21,y:42,dir:'down',if:()=>!c3Night(),talk:async s=>s.read(c3Done()?'Fast asleep, with her mouth open. She looks about six. She\'s *seventy.*':['"I\'m resting my eyes," she says, with her eyes *wide open.*'])},
  );
  m.exits.push({x:57,y:24,w:1,h:2,to:'hollow',at:'sporeham',dir:'right',fixed:true});
  m.light=()=>c3Done()?'#c8b4d4':c3Night()?'#7870b0':'#b8a0cc';m.weather=()=>c3Night()?'spores fireflies':'spores';
  m.onEnter=async s=>{if(flag('c3_seen')||questPast('c3_village'))return;setFlag('c3_seen');s.bars(true);World.player.dir='left';await s.wait(20);await s.pan(29,24,150);await s.wait(60);
    await s.read(['*Sporeham.* Somebody hollowed out the mushrooms, a long time ago, and moved in.','Every light is on. Every kettle is on. It is the quietest village you have ever heard.']);
    await s.camBack(50);s.bars(false);};
}

// ── the story, in the village ──
async function c3Button(s){
  if(c3Done())return s.say('button',flag('gameDone')?["You're the one from the TV. And from the *dream.* And from the *mug.*",'You\'re basically everybody.']:["You did it! You ate a truffle and *everyone fell asleep on the floor!*",'It was the best party we\'ve ever had.']);
  if(G.quest==='c3_village'){
    s.face('button','player');await s.emote('button','!',30);
    await s.say('button',['STOP. Put your bag down.','No, *slowly.*']);
    ch3.bag={px:46*16,py:27*16};World.refresh();s.sfx('drop');await s.wait(30);
    s.shake(1,20);s.sfx('squeak');await s.wait(40);
    await s.read("You put your bag down. Every mushroom on the ledge *leans over to look at it.*");
    await s.say('button',["See? It's not *you.* It's something in your *bag.*","They've been doing it since you got on the bridge. What have you GOT in there?"]);
    await s.read(["Berries. A net. A card that says SORRY WE MISSED YOU.",'You don\'t really want to think about which one it is.']);ch3.bag=null;World.refresh();
    await s.say('button',["Nobody here has slept since *before I was born.* I've got a drawing of it. Look."]);
    s.sfx('paper');await s.read(['It\'s a yellow circle on black paper. Somebody very small is standing in the middle of it.','They\'re holding a jar.']);
    await s.say('button',["That's the *dream.* We've all got the same one. It's very annoying, there's only one, we have to share.",'Ask anyone! Ask *Blewit!* Ask *Dorma* at the inn! Ask *Granny Oyster!* Ask her cheese!']);
    s.quest('c3_dream');return;}
  await s.say('button',questReached('c3_clear')?"I packed snacks. Don't tell Iris I packed snacks.":pick(["Everyone's a bit wobbly because nobody's slept. I'm *fine.* I'm four years old and I've been awake for all of them.",'Did you ask everybody about the dream? There\'s only one. We have to *take turns.*']));
}

// ══ MUSHROOM HOLLOW ═══════════════════════════════════════════
defMap('hollow',{
  name:'MUSHROOM HOLLOW',theme:'spore',music:'hollow',bg:'hollow',weather:()=>c3Night()?'spores fireflies':'spores rays',start:[24,58],startDir:'up',
  light:()=>flag('c3_done')?'#dcc8dc':c3Night()?'#6a64a8':G.quest==='c3_jesse'?'#d8ac9c':'#ab98c4', // late sun for Jesse
  gates:{south:[24,59],sporeham:[1,37],clearing:[22,13]},
  legend:{M:{t:'grass',obj:'ch03_tree'}},
  rows:[
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM*t....oMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMM....iiiii....MMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM..iiiiiiiiiii..MMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM...iiiiiiiiiiiii...MMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM..iiiiiiiiiiiiiii.tMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..iiiiiiiiiiiiiiiii..MMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..iiiiiiiiiiiiiiiii..MMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..iiiiiiiiiiiiiiiii^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMM..iiiiiiiiiiiiiii.^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMo..iiiiiiiiiiiii..^^^^^MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM..iiiii==iiii..M^^^^^MMMMMMMMM.MMMMMMMM',
    'MMMMMMMMMMMMMMMM....ii==i....MMM~~~MMMMMMMM.....MMMMMM',
    'MMMMMMMMMMMMMMMMMMM...==..MMMMM~~~~MMMMM..t...,,,MMMMM',
    'MMMMMMMMMMMMMMMMMMM...==.MMMMMMM~~~MMM..t.t..,,,,MMMMM',
    'MMMMMMMMMMMMMMMMMMM..===.MMMMMMM~~~~M.......,,,,,MMMMM',
    'MMMMMM...MMMMMMMM..*.===.*..M...~~~~...t...*,,,,,,MMMM',
    'MMMMM...*......MM....===........~~~~......ii,,,,,,,MMM',
    'MMM,,,,,.............===........~~~~.....iiii,,,,,.MMM',
    'MM,,,,,,,............===========~~~~.========i,,,..*MM',
    'MM,,,,,,,ii..........===========~~~..========i...*..MM',
    'MM,,,,,,,iii.===========......*.~~~.......iii.......MM',
    'MM.,,,,,iiiii===========........~~~..ggggggg.......MMM',
    'MMM.**.iiiii.==......===.......~~~~.ggggggggg......MMM',
    'MMMM....iii..........===..,,,MM~~~~MMggggggg.to..oMMMM',
    'MMMMM..t..,,,,,M.....===.,,,,MM~~~~MMMMMMM.......MMMMM',
    'MMMMMo.*.,,,,,,MM.*..===.,,,,MM~~~~MMMMMMMM.....MMMMMM',
    'MMMMM.*...,,,MMMM....===.,,,,MM~~~~MMMMMMMMMMMMMMMMMMM',
    'MMM^^^^^....^^^^^....===.,,,MMM~~~~MMMMMMMMMMMMMMMMMMM',
    'MMM^^^^^vvvv^^^^^....===.,,,MMMM~~~MMMMMMMMM.....MMMMM',
    'MMMMMMMM....MMMMMggg.===..,,MMMM~~~~~~~~..........MMMM',
    'MMMMMMMM....MMMMMgggg===......MM~~~~~~~~.*.......,MMMM',
    'MMMMMMMM,,,.MMMMMgggg===.......M~~~~~~~~.t...~..,,,MMM',
    '....,,,,,,,,,...ggggg===......o.~~~~~~~~.~~~~~~.,,,MMM',
    '.*....,,,,,....*.ggg.===......,,,......~~~~~~~~~,,,MMM',
    '==...................===.....,,,,,t*..~~~~~~~~~~.,,,MM',
    '====================================.~~~~~~~~~~~~.,.MM',
    '====================================.~~~~~~~~~~~~...MM',
    '========================......,,,.==.~~~~~~~~~~~~~..MM',
    'MMMMMMMMMMM...,,,....===...,,,....==.~~~~~~~~~~~~~..MM',
    'MMMMMMMMMMMM.,,,,,...===..,,,,,...==..~~~~~~~~~~~...MM',
    'MMMMMMMMMMMMM,,,,,,..===.,,,,,,,..==......~~~~~.t..MMM',
    'MMMMMMMMMMMMMMM,,,...===..,,,,,..M==..............MMMM',
    'MMMMMMMMMMMMMMMMMMMMM===*..,,,MMMMMM......,......MMMMM',
    'MMMMMMMMMMMMMMMMMMMMM===MMMMMMMMMMMM....,,,,....MMMMMM',
    'MMMMMMMMMMMMMMMMMMMMM=====.*.MMMMMMMM....,,....MMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMM=====....MMMMgggg..M....MMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM..=====.....MM.ggggg........MMMMMMM',
    'MMMMMMMMMMMMMMMM.....=====......*...........*t....MMMM',
    'MMMMMMMMMMMMMMM........===.*.......................MMM',
    'MMMMMMMMMMMMMMM.,,,....===.......*.........*....o..MMM',
    'MMMMMMMMMMMMMMM,,,,,..*=================...,,,.....MMM',
    'MMMMMMMMMMMMMMM,,,,,...=================.,,,,,,,...MMM',
    'MMMMMMMMMMMMMMM,,,,,...===....,,,........,,,,,,,..MMMM',
    'MMMMMMMMMMMMMMM,,,,,.gg===gg.,,,,M.......,,,,,,MMMMMMM',
    'MMMMMMMMMMMMMMMM,,,,ggg===gg,,,,MM,.*......,MMMMMMMMMM',
    'MMMMMMMMMMMMMMMM,,,gggg===ggg,,,MMMM*......MMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMM..gggg===gggg,,MMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM..gg===gg...MMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMM===...tMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMM===MMMMMMMMMMMMMMMMMMMMMMMMMMMM',
  ],
  objects:[
    ['ch03_circle',16,4,{}],['ch03_lid',21,8,{if:()=>flag('c3_done'),text:'The lid of a jam jar, punched full of holes with a fork. It was always going to be a jam jar.'}],
    ...[19,20,21,22,23,24].map(x=>['ch03_tree',x,15,{id:x===22?'ring':undefined,if:'!c3_parted',label:'Knock',talk:s=>c3Ring(s)}]),
    ...[[21,56],[27,55],[20,53],[27,51],[21,50]].map(([x,y])=>['ch03_lean',x,y,{text:"It's leaning. You lean the other way. So does it."}]),['ch03_lean',19,40,{}],['ch03_lean',24,35,{}],['ch03_lean',20,31,{}],['ch03_lean',24,20,{}],['ch03_lean',38,18,{}],['ch03_lean',46,23,{}],['ch03_lean',5,35,{}],
    ['mushroom_giant',18,46,{}],['mushroom_giant',29,46,{}],['mushroom_giant',17,34,{}],['mushroom_giant',26,31,{}],['mushroom_giant',49,24,{}],['mushroom_giant',4,18,{}],['mushroom_giant',47,48,{}],['mushroom_giant',2,33,{}],['mushroom_giant',12,33,{}],
    ['signpost',20,40,{text:['*WEST:* Sporeham. Up, then across, then don\'t look down.','*NORTH:* The clearing. (Somebody has crossed this out.)','*EAST:* The pond. Quiet anglers only.']}],
    ['sign',27,58,{text:['*MUSHROOM HOLLOW*','Please do not pick the mushrooms.','Underneath, in a different hand: "they notice"']}],
    ['lantern_post',16,36,{}],['lantern_post',8,36,{}],['lantern_post',26,47,{}],['lantern_post',2,40,{}],['lantern_post',20,24,{}],
    ['waterfall',32,12,{}],['log_mossy',29,54,{}],['log_mossy',7,18,{}],['stump',44,51,{}],['fairyring',9,20,{}],
    ['ch03_bounce',31,20,{id:'hopA',talk:(s,o)=>c3Hop(s,o,38,20)}],['ch03_bounce',36,21,{id:'hopB',talk:(s,o)=>c3Hop(s,o,29,21)}],
    ['ch03_butter',38,44,{id:'butterlog',if:'!c3b_butter',label:'Look',talk:s=>c3Butter(s)}],['ch03_butter',38,44,{bare:1,if:'c3b_butter',text:'A scraped log. Underneath: "Back in three weeks. - The Butter"'}],
    ['rowboat',43,42,{}],['reeds',38,35,{}],['reeds',49,41,{}],['cattail',37,40,{}],['lilypad',42,38,{}],['lilypad',45,36,{}],['lilyflower',46,40,{}],['lilypad',41,41,{}],['bench',45,43,{text:'You sit. The pond has a perfect upside-down village in it.'}],
    ['campfire',25,27,{label:'Rest',talk:async s=>{s.heal();s.rest('hollow',23,28,'left');await s.read('You toast a berry. Your bugs toast themselves. *All better!*');}}],['log',26,26,{}],['tent_nomad',25,22,{}],
    ...[['dig1',40,51],['dig2',9,25],['dig3',43,20]].map(([id,x,y])=>['dig_spot',x,y,{id,if:()=>questReached('c3_'+id)&&!flag('c3_'+id+'_done'),label:'Dig',talk:s=>c3Dig(s,id)}]),
    ...[['dig1',40,51],['dig3',43,20]].map(([id,x,y])=>['dug_hole',x,y,{if:'c3_'+id+'_done'}]),['ch03_mound',9,25,{if:'c3_dig2_done'}],
    ['glowshroom',30,31,{}],['glowshroom',18,21,{}],['glowshroom',40,16,{}],['glowshroom',36,24,{}],['glowshroom',47,31,{}],['glowshroom',15,56,{}],['glowshroom',36,49,{}],['glowshroom',5,26,{}],['glowshroom',14,9,{}],['glowshroom',30,9,{}],['glowshroom',13,41,{}],
    ['pickup',45,54,{item:{id:'honey',n:1,flag:'it_h1'},if:'!it_h1'}],['pickup',3,22,{item:{id:'silknet',n:3,flag:'it_h2'},if:'!it_h2'}],['pickup',49,17,{item:{id:'growjelly',n:1,flag:'it_h3'},if:'!it_h3'}],['pickup',28,44,{item:{id:'berry',n:3,flag:'it_h4'},if:'!it_h4'}],['pickup',47,33,{item:{id:'waxcoat',n:1,flag:'it_h5'},if:'!it_h5'}],['pickup',14,42,{item:{id:'leafwrap',n:2,flag:'it_h6'},if:'!it_h6'}],['pickup',20,33,{item:{money:180,flag:'it_h7'},if:'!it_h7'}],
  ],
  npcs:[
    {id:'stu',x:23,y:45,dir:'left',trainer:{name:'FORAGER STU',sight:2,team:[['slug',14],['carrion',14]],bg:'hollow',money:180,before:['Ooh. Is that one *edible?*','No, your *bug.* Is your bug edible?'],won:'I withdraw the question.',after:["I've eaten one of everything in this Hollow. The red ones made me see through time.",'Time is mostly queueing.']}},
    {id:'gus',x:10,y:39,dir:'up',trainer:{name:'HIKER GUS',sight:5,team:[['shroomfly',14],['millipede',15]],bg:'hollow',money:200,before:["You'll never guess what they call me round here.",'...Go on. Guess. My name is *Gus.*'],won:"FUN GUS! It's FUN GUS! You never even *guessed!*",after:["Beetles, mate. You want beetles. They eat mushrooms for breakfast.","The lady up north has nothing *but* mushroomy bugs. I'm just saying. I'm a *fun guy.*"]}},
    {id:'milo',x:24,y:26,dir:'left',trainer:{name:'CAMPER MILO',sight:8,team:[['mayfly',16],['fungus',16]],bg:'hollow',money:220,before:['Shhh! This is where it *happened.* Ten years ago, *this very path...*','A kid came up here in the dark. And then, *FWOOM.* Turned into *LIGHT.*'],won:'You fight like someone who\'s *heard* the story.'},talk:c3Milo},
    {id:'pike',x:38,y:42,dir:'up',talk:c3Pike},
    {id:'flora',x:33,y:35,dir:'left',move:'wander',range:1,trainer:{name:'NIGHT JOGGER FLORA',team:[['cricket',15],['mayfly',15],['firefly',16]],bg:'hollow',money:260,before:["Can't sleep. So I run. Can't stop. So I *battle.* Keep up!"],won:'Ooh, lactic acid.',after:"Ten years of no sleep and I've got the resting heart rate of a *rock.*"}},
    {id:'twill',x:36,y:54,dir:'left',trainer:{name:'RAMBLER TWILL',team:[['grub',15],['slug',15],['worm',16]],bg:'hollow',money:260,before:['I brought my grubs for some air. That big one\'s going to be a *Hercules* one day.','He doesn\'t believe me. Do you, lad.'],won:'He believes me *now.*',after:"There's a golden grub about, they say. Up past the telescope, where the caps run out. *You'd have to bounce.*"}},
    {id:'jesse',x:22,y:35,dir:'down',if:()=>G.quest==='c3_jesse',talk:c3Jesse},
  ],
  exits:[
    {x:23,y:61,w:3,h:1,to:'murkypond',at:'north',dir:'down',fixed:true,if:()=>true},
    {x:0,y:36,w:1,h:4,to:'sporeham',at:'east',dir:'left',fixed:true},
  ],
  triggers:[
    {x:21,y:53,w:7,h:1,if:()=>G.quest==='c3',run:c3LeanScene},
    {x:17,y:31,w:11,h:1,if:()=>G.quest==='c3_jesse',run:c3Jesse},
    {x:12,y:4,w:20,h:9,if:()=>G.quest==='c3_eat',run:c3Dream},
  ],
  wild:{n:7,if:()=>!c3Night(),list:[['carrion',12,15,9],['slug',12,14,9],['shroomfly',12,15,9],['fungus',13,16,8],['mayfly',12,15,6],['millipede',13,15,7],['grub',12,14,5]]},
  update:c3Doze,
  onEnter:async s=>{if(!flag('c3_in')&&!questPast('c3'))await c3Arrive(s);},
  lights(glow){for(const e of World.ents)if(e.lan)glow(e.px+8,e.py+4,46,'#ffcf80',.85);if(ch3.glow)glow(21*16+8,8*16+8,150,'#d8f0ff',ch3.glow);},
});

async function c3Arrive(s){
  setFlag('c3_in');s.rest('hollow',24,58,'up');s.bars(true);await s.fadeOut(0);
  await s.chapter(3,'SOMETHING IN THE MUSHROOMS');s.place('player',24,59,'up');await s.fadeIn(50);await s.wait(20);
  await s.walk('player','u2',{speed:20});
  await s.read(['Mushroom Hollow. You came up this path once, at night, with a jar.','The mushrooms used to be taller.']);
  await s.wait(20);await s.read('...No. *You* used to be shorter.');
  s.bars(false);s.quest('c3');
}
async function c3LeanScene(s){
  s.bars(true);await s.wait(30);await s.emote('player','?',30);
  await s.read('The mushrooms are leaning.');
  await s.walk('player','l2',{speed:16});await s.wait(40);s.face('player','right');await s.wait(20);
  await s.walk('player','r4',{speed:16});await s.wait(50);s.face('player','down');await s.wait(20);await s.emote('player','...',50);
  await s.read(['They are leaning towards *you.*','You decide to walk a little faster.']);
  s.bars(false);s.quest('c3_village');
}
async function c3Hop(s,o,x,y){
  const first=!flag('c3_hopped')&&G.companion==='pig';
  if(first){setFlag('c3_hopped');await s.say('pig',['No.','Absolutely not. A pig has *four* feet for a *reason.*']);}
  await c3Leap(s,o,x,y);
  if(first){await s.wait(20);await s.emote('pig','star',40);await s.say('pig',['...','Tell no one. And we are going back the same way.']);}
}
/** Ghost-story Milo has more to say when you've met him */
async function c3Milo(s){
  if(flag('c3_done'))return s.say('milo',['I heard you went back. I heard you ate something off the ground and *flew.*',"I'm going to need you to slow down. I can't write this fast."]);
  const c=await s.choose('milo','A kid. And then, *FWOOM.* Nothing left but a *hat.*',['That was me','What happened to the hat?','Sounds made up'],{cancel:2});
  if(c===0){await s.wait(20);await s.say('milo',["(laughs for quite a long time)","You don't *look* like light."]);}
  else if(c===1)await s.say('milo','A *museum* has it. They charge five coins. For a HAT.');
  else await s.say('milo',["There were *two* kids, my cousin says. The other one came back every day for a year and shouted at the ground.",'I leave that bit out. It gets a different sort of quiet round the fire.']);
}

async function c3Pike(s){
  if(flag('c3_done'))return s.say('pike','Slept like a log. Woke up on a log. *Different* log.');
  if(!c3Larva()&&G.quest==='c3_bits'){
    await s.say('pike',["I'm not after fish. I'm after *nodding off.* Nine years, not a nibble.",'You want a *larva?* Got a mosquito larva here. He keeps getting on the hook. I think he likes the ride.']);
    await s.bug('mosquito',14,{met:'Borrowed from an angler',text:'*MOSQUITO LARVA* hopped in, before anybody asked him.'});setFlag('c3b_larva');
    await s.say('pike','For *who?* The pig? ...Tell him to sit up straight, then. The larva, I mean. *And* the pig.');return;}
  await s.say('pike',c3Larva()&&questReached('c3_bits')&&!questPast('c3_bits')?"That larva of yours has excellent posture. He'd look well on a *plate.*":["Shh. I very nearly yawned.",'...Gone. You frightened it.']);
}
async function c3Butter(s){
  if(G.quest!=='c3_bits'){await s.read(["*Witches' butter.* It's orange. It wobbles.",'It looks like a jelly that got some bad news.']);return;}
  await s.read(["*Witches' butter.* You reach for it, and it wobbles.","You haven't touched it yet."]);await s.shake(2,20);
  await s.emote('player','!',30);await s.read('Something under the log would like a word.');
  await s.wild('fungus',16,{noRun:true,bg:'hollow'});
  setFlag('c3b_butter');s.sfx('item');World.refresh();await s.read(["You scrape off a curl of *witches' butter.*",'It wobbles all the way into your bag.']);await c3BitDone(s);
}
async function c3BitDone(s){if(c3Bits()===4)await s.read("That's everything. Back to *Cook Cep* at the inn!");}

// ── the three digs ──
async function c3Dig(s,id){
  if(G.companion!=='pig'){s.companion('pig');await s.wait(10);}
  const o=World.objs.find(q=>q.o.id===id);s.bars(true);
  const px=World.player.x,side=px<=o.x?1:-1;
  await s.walk('pig',[o.x+side,o.y],{speed:14});s.face('pig',side>0?'left':'right');s.face('player',o.x===px?'down':side>0?'right':'left');
  const dig=async n=>{for(let i=0;i<n;i++){s.sfx('dig');World.burst(o.x*16+8,o.y*16+8,'dust',9,{c:'#8c6c80',v:1.3});s.shake(1,8);await s.wait(16);}};
  if(id==='dig1'){
    await s.say('pig',['*Shh.* (sniff)','Ahh. Autumn. Regret. A hint of... *walnut.*','Stand back. I am about to be *excellent.*']);
    await dig(4);await s.wait(20);await s.emote('pig','...',50);
    await s.read("It's a boot.");await s.say('pig',"It is an *extraordinary* boot.");
    await s.read("There's a frog in the boot. There's a card under the frog.");s.sfx('paper');
    await s.read(['*SORRY WE MISSED YOU!* We called to collect one (1) item.','*Reason not collected:* ~small person in the way.~']);
    await s.wait(30);s.music(null);await s.wait(40);
    await s.read(["There's a date on it. Ten years old, to the day.","You know that date. It's on your *hospital bracelet.*"]);
    await s.emote('player','...',60);addItem('slip');s.sfx('item');await s.wait(10);s.mapMusic();
    await s.say('pig',['Do put it down. One does not know where it has been.','*Onward.* I smell something in the west. Something *aged.*']);
    setFlag('c3_dig1_done');s.bars(false);s.quest('c3_dig2');return;}
  if(id==='dig2'){
    const again=flag('c3_lin');
    await s.say('pig',again?'He\'s put himself *back.* I admire that. Again!':['(sniff) Oh. *Oh,* yes. Mature. Full-bodied. A little damp.','Ten years in the ground, I should say. *Untouched.*']);
    await dig(5);await s.wait(10);
    s.spawn({id:'linus',sprite:'man4',x:o.x,y:o.y,dir:'down'});await s.jump('linus',2.6);await s.emote('linus','anger',40);
    if(again)await s.say('linus','TWICE! *TWICE* in one day! I\'d just got the *corners* warm!');
    else{await s.say('linus',['Do you *MIND?*','I had *eight hours* going there! I had a *streak!*']);
      await s.say('pig','Full-bodied, I said. I stand by it.');
      await s.say('linus',["Nobody sleeps up in that village! So I come down here, I have myself *buried,* and I get a light dusting of spores!",'And I would like to say goodnight to you. With *beetles.*']);}
    setFlag('c3_lin');s.bars(false);
    await s.battle({name:'SPORE-BATHER LINUS',sprite:'man4',who:'linus',team:[['carrion',16],['slug',16],['grub',17]],bg:'hollow',money:260,lose:'...Actually, I feel quite sleepy now. Thank you.'});s.bars(true);
    await s.say('linus',["You know what's funny? Down there, I don't get the circle dream.","I get *humming.* Lovely, it is. Like somebody huge, doing the washing-up."]);
    await s.emote('linus','zzz',50);s.despawn('linus');setFlag('c3_dig2_done');World.refresh();
    await s.say('pig',['...','Next.','(sniff) Now... *wait.* East. Over the water. I have not smelled that since I was a *piglet.*']);
    s.bars(false);s.quest('c3_dig3');return;}
  // the third dig, always
  if(!flag('c3_mil')){s.music(null);await s.wait(40);await s.emote('pig','!',40);
    await s.say('pig','Do not speak.');await s.wait(60);await s.say('pig','...I said, do not *speak.*');await s.say('pig','I was talking to myself.');
    await dig(3);await s.hum(50);await s.read('The ground is warm. The ground is *humming.*');}
  await dig(2);s.shake(3,40);s.sfx('rumble');
  await s.emote('pig','!',30);await s.say('pig','Those are not roots. *Those are not roots!*');
  setFlag('c3_mil');s.bars(false);await s.wild('millipede',18,{noRun:true,nocatch:true,boss:true,bg:'hollow',music:'boss'});
  s.bars(true);s.music(null);await s.wait(20);await dig(2);s.flash('#fff0d0',20);await s.wait(20);
  setFlag('c3_dig3_done');await s.give('truffle');
  await s.wait(20);await s.say('pig',['Forty years I have looked for that one. My *mother* looked for that one.','It is right there. I have a mouth. I have no *manners.* It would be so easy.']);
  await s.wait(70);s.face('pig',side>0?'right':'left');await s.wait(40);
  await s.say('pig',['Take it. Quickly. Before I remember that I am a pig.']);
  await s.wait(30);s.face('pig','player');await s.emote('pig','?',36);
  await s.say('pig',["(sniff) There is somebody on the path. They have been standing there since noon.",'They smell of rain, and *potato.*']);
  await s.say('pig',['I shall go the other way. That is not a conversation for pigs.']);
  s.companion(null);s.spawn({id:'pig2',sprite:'pig',x:o.x+side,y:o.y,dir:'up'});await s.walk('pig2',side>0?'u1 r4':'u1 l2',{speed:8});s.burst('pig2','dust',8);s.despawn('pig2');
  s.mapMusic();s.bars(false);s.quest('c3_jesse');
}

// ── Jesse ──
async function c3Jesse(s){
  s.music(null);s.bars(true);World.path=null;
  const p=World.player;if(p.y>32||p.y<30){await s.fadeOut(14);s.place('player',22,31,'down');await s.fadeIn(14);}else await s.walk('player',[22,31],{speed:14});
  s.place('jesse',22,35,'down');s.face('player','down');await s.wait(40);
  await s.pan(22,34,50);await s.wait(50);
  await s.read("There's somebody on the path. They haven't turned round.");await s.wait(30);
  await s.say('jesse','Heard you woke up.');await s.wait(50);
  const c=await s.choose(null,'',['...Jesse?','You got tall.',"You didn't visit."]);
  if(c===0)await s.say('jesse','Last time I checked.');
  if(c===1)await s.say('jesse','Yeah. One of us was upright.');
  if(c===2){await s.emote('jesse','...',80);await s.say('jesse',"...Must've just missed you.");}
  await s.wait(30);s.face('jesse','up');await s.wait(30);
  setFlag('metJesse');
  await s.say('jesse',['You look *terrible.* I mean that nicely.',"What time is it?"]);
  await s.read("It's nearly four.");await s.wait(50);
  await s.say('jesse','Huh.');await s.wait(60);await s.say('jesse',"...I don't have to be anywhere.");await s.wait(50);
  await s.say('jesse',['Right! Battle. That\'s how this goes. Two people, one path.',"Don't go easy on me just because I look *amazing.*"]);
  const r=await s.battle({name:'JESSE',sprite:'jesse',who:'jesse',team:[['cricket',17],['hornet',18]],bg:'hollow',music:'rival',money:300,canLose:true,lose:"Okay. *Okay.*",
    events:[{when:'start',once:true,do:async ui=>{await ui.say('jesse','You still hold the net like a *spoon.*');}},{when:'hp',index:1,below:.5,once:true,do:async ui=>{await ui.say('jesse',"Ten years flat on your back, and you're *still* like this.");}}]});
  s.music(null);await s.wait(30);
  await s.say('jesse',r==='win'?["Unbelievable. You nap for ten years and I'm the one who's *tired.*"]:["Ha! See, I've been *practising.* You should try it. You start by being awake."]);
  await s.wait(60);s.face('jesse','left');await s.wait(40);
  await s.say('jesse',["I've got something that's...",'I got you a thing. For winning. For *losing.* Whatever. It\'s a reward.']);
  await s.walk('jesse','u1',{speed:26});await s.wait(20);await s.walk('player','d1',{speed:22});World.cam.follow=false;await s.walk('player','d1',{speed:22});s.face('jesse','up');await s.wait(30);
  await s.read(['Jesse holds out a tin lunchbox. Somebody has punched holes in the lid.','Every hole has been filed smooth.']);
  s.face('jesse','left');await s.say('jesse','Here. Take it.');await s.wait(30);
  s.sfx('squeak');await s.read(["There's a *pillbug* in there. An ordinary grey one, fast asleep.",'He has his own *pillow.*']);
  const d=await s.choose(null,'',['A pillbug?','Why are you giving me this?','Does he have a name?']);
  if(d===0){await s.say('jesse','Yep.');await s.wait(40);await s.say('jesse',"It's a pillbug.");}
  if(d===1){await s.emote('jesse','...',70);await s.say('jesse','I don\'t know. You like bugs.');}
  if(d===2){await s.read('Jesse opens their mouth.');await s.wait(80);await s.read('Jesse closes it again.');}
  await s.wait(30);
  await s.say('jesse',["He eats potato peel. Not the potato. The *peel.*","He'll pretend he wants the potato. Don't fall for it."]);
  await s.wait(40);await s.say('jesse',"And don't put him in a jar.");await s.wait(60);await s.say('jesse','I mean it.');
  if(!flag('gotPillbug')){const b=newBug('pillbug',Math.max(16,partyLevel()-2),{key:'king',met:'A gift from Jesse'}),w=gainBug(b);setFlag('gotPillbug');s.sfx('item');await s.read('*PILLBUG* joined you.',{});if(w==='box')await s.read('Your team is full, so his lunchbox goes in the *BUG HOTEL.* You can swap him in from the menu.');}
  await s.wait(30);await s.read("Jesse hasn't looked at the box once. Or at you.");
  await s.walk('jesse','d2',{speed:18});await s.wait(70);await s.emote('jesse','...',70);
  await s.say('jesse','Hey.');await s.wait(80);
  await s.say('jesse',"...Nothing. It's good. You being up. It's good.");await s.wait(20);
  await s.walk('jesse','d8',{speed:12});s.hide('jesse');
  await s.wait(80);
  await s.read(["The lunchbox is warm, as if somebody has been holding it all day.",'The pillbug uncurls. He looks at you for a very long time.']);
  s.sfx('chirp');await s.wait(40);await s.read('Then he goes back to sleep on your thumb.');
  await s.wait(20);s.bars(false);s.mapMusic();s.quest('c3_show');
}

// ── the clearing ──
async function c3Ring(s){
  if(!questReached('c3_clear')){await s.read(['The mushrooms are standing shoulder to shoulder.','You step left. They step left.']);return;}
  if(G.companion!=='iris')s.companion('iris');
  s.bars(true);const P=World.player;await s.walk('iris',[clamp(P.x+(P.x<23?1:-1),20,23),P.y],{speed:16});s.face('iris','up');s.face('player','up');
  await s.say('iris',["They've been like this for ten years. They won't let anybody by.",'(knocks, very politely)','It\'s only us. I\'ve brought them *back.*']);
  s.music(null);await s.wait(50);
  const ts=World.objs.filter(o=>o.type==='ch03_tree'&&o.y===15&&o.o.if);
  for(const o of ts){o.hurt=true;s.sfx('pop');await s.wait(9);}await s.hum(40);
  for(let i=0;i<3;i++){for(const o of[ts[2-i],ts[3+i]])if(o){World.burst(o.x*16+8,o.y*16+4,'spark',12,{c:'#c8a8ff'});World.burst(o.x*16+8,o.y*16+12,'dust',6,{c:'#d8c8e8'});World.objs=World.objs.filter(q=>q!==o);}s.sfx('whoosh',{v:.6});await s.wait(20);}
  setFlag('c3_parted');World.refresh();await s.wait(20);
  await s.say('iris',["...Oh. They *shuffled.* I've never seen one shuffle.","I'm going to have to throw away *four* books."]);
  s.bars(false);s.mapMusic();s.quest('c3_eat');
}
async function c3Dream(s){
  s.bars(true);World.path=null;if(G.companion!=='iris')s.companion('iris');
  s.music('sad');s.place('player',22,12,'up');s.place('iris',23,12,'up');await s.pan(21,8,60);await s.wait(30);
  await s.read(['A circle where no mushroom will grow.','Not one. Not in ten years.']);
  await s.walk('player',[21,10],{speed:20});await s.walk('iris',[22,10],{speed:18});s.face('iris','up');
  await s.say('iris',["They won't tell me why. Mushrooms remember *everything,* it's all they do.",'But I ask them about this place, and they just hold each other\'s hands.']);
  await s.read("There's something in the very middle, half sunk in the dirt. The lid of a *jam jar.*");
  await s.read(['It has little holes punched in it. The kind you make with a fork.','You remember the fork.']);
  await s.wait(40);await s.emote('iris','!',30);
  // the whole village has followed, in slippers
  s.face('iris','down');s.face('player','down');await s.pan(21,14,40);
  const crowd=[['oyster',20,14,18,11],['dorma',21,14,17,9],['blewit',22,14,18,6],['button',23,14,25,11],['bello',21,15,26,9],['cep',22,15,26,7],['morel',23,15,24,5],['enoki',20,15,20,5],['pig',22,16,23,12]];
  for(const[id,x,y]of crowd){const e=s.spawn({id:'cr_'+id,sprite:CAST[id].sprite,x,y,dir:'up'});e.lan=id!=='pig';}
  await s.wait(30);
  await s.say('dorma',"We weren't following you.");await s.say('blewit','We *were* following you.');await s.say('button','We brought SNACKS!');
  await s.say('pig','I was merely passing.');await s.say('bello',"He's wearing a nightcap.");await s.say('pig','I was passing *slowly.*');
  await s.all(...crowd.map(([id,,,x,y],i)=>(async()=>{await s.wait(i*8);await s.walk('cr_'+id,[x,y],{speed:12});s.face('cr_'+id,'player');})()));
  await s.camBack(30);s.face('iris','left');s.face('player','up');
  await s.say('oyster',['Ten years we\'ve had the start of that dream, love. Every night. Never the end.','Somebody ought to go and see how it *finishes.*']);
  await s.say('iris',["Sit down in the middle. Eat the truffle. I'll hold your hand."]);
  await s.walk('player',[21,8],{speed:22});await s.walk('iris',[22,8],{speed:18});s.face('iris','left');s.face('player','down');
  const c=await s.choose('iris',"I won't let go. I'm very strong. It's all the *stirring.*",["What if I don't wake up?",'What will I see?',"I'm ready"]);
  if(c===0){await s.wait(30);await s.say('iris',['Then we\'ll keep your bed made.','...That was meant to be comforting. I don\'t get out much.']);}
  if(c===1)await s.say('iris',"Last time, *I* saw a very long corridor and a man selling hats. I bought one. This is it.");
  if(c===2)await s.say('iris','Nobody ever is. Open wide.');
  // someone else came too
  await s.wait(20);s.spawn({id:'jesse9',sprite:'jesse',x:13,y:9,dir:'right'});await s.pan(14,8,50);await s.wait(50);await s.emote('jesse9','...',70);
  s.face('jesse9','left');await s.wait(40);await s.walk('jesse9','l1',{speed:20});s.despawn('jesse9');await s.wait(20);await s.pan(21,8,50);
  s.take('truffle');s.sfx('eat');await s.wait(40);
  await s.read(['It tastes like soil. And rain. And the inside of a tent.','It tastes like being *nine.*']);
  s.music('memory');await s.wait(30);await s.hum(80);
  for(const id of['button','oyster','cep','blewit','morel','enoki','bello','dorma']){const e=s.ent('cr_'+id);if(e){e.emote={k:'zzz',t:400};s.sfx('pop',{v:.4});}await s.wait(18);}
  await s.read('One after another, all round the circle, the people of Sporeham *fall asleep.*');
  {const e=s.ent('cr_pig');if(e)e.emote={k:'zzz',t:400};}await s.wait(30);await s.say('pig',"(snore) ...No, no. I'm *awake.* I'm resting my snout. (snore)");
  for(let i=0;i<40;i++){ch3.glow=i/40*.9;await s.wait(2);}
  await s.say('iris',["There. The circle's lighting up. *Oh,* it's...",'...Give my regards to... whoever... it...']);
  s.ent('iris')&&(s.ent('iris').emote={k:'zzz',t:300});await s.hum(90);await s.wait(20);
  await s.read(['Her hand is still holding on. ~Very tightly.~','~And the whole sky leans down to look at you.~']);
  setFlag('c3_done');s.companion(null);s.bars(false);await s.fadeOut(70,'#fff');ch3.glow=0;s.despawn('iris');for(const[id]of crowd)s.despawn('cr_'+id);
  World.place(World.player,22,12);s.quest('c4');
}
/** The dream itself starts here, so a game saved with your eyes shut wakes up in the right place. */
function c3Doze(){if(G.quest!=='c4'||Script.running||Dialog.active||World.player.y>14||Scenes.top.name!=='world')return;
  Script.run(async s=>{if(MAPS.high)await s.warp('high','start',undefined,'up','white');else{s.quest('c4');await s.fadeIn(60);World.place(World.player,22,17);}});}

// ══ INSIDE THE MUSHROOMS ══════════════════════════════════════
const C3_OUT={x:0,h:1,w:2,to:'sporeham',dir:'down',fixed:true};
defMap('irislab',{
  name:"IRIS'S LABORATORY",theme:'ch03_in',music:'dept',bg:'hollow',start:[6,8],startDir:'up',gates:{door:[6,8]},weather:'spores',
  rows:['##############','##############','#____________#','#____________#','#____""""____#','#____""""____#','#____________#','#____________#','#____________#','######cc######'],
  objects:[['ch03_tally',4,1,{label:'Read',text:["Ten years of numbers, in chalk. One a day. They only ever go *down.*",'The last few aren\'t days any more. Somebody has started writing *hours.*']}],['window',9,1,{}],
    ['bookcase',1,2,{text:'"WHAT THE MUSHROOMS SAID", volumes 1 to 40. Volume 41 just says: "They\'ve gone shy."'}],['mushroom_rack',10,2,{}],['cauldron',11,5,{text:'It smells like rain in a library. There\'s a label. It says *TUESDAY.*'}],['distiller',1,5,{}],['microscope',12,3,{}],
    ['mushroom_telephone',6,3,{id:'phone',label:'Listen',talk:async s=>{await s.read(c3Done()?'*Tock.* ...*Tock.* Much slower. Almost as if it\'s waiting for you to catch up.':'You put your ear to it. A long way down, somebody is *counting.*');}}],
    ['glowshroom',1,8,{}],['glowshroom',12,8,{}],['mushroom_s',3,8,{}],['plant_pot',12,7,{text:'It\'s a mushroom in a plant pot. It looks a bit embarrassed.'}],['rug_round',5,6,{flat:true}],['pickup',2,7,{item:{id:'growjelly',n:1,flag:'it_i1'},if:'!it_i1'}]],
  npcs:[{id:'iris',x:8,y:5,dir:'left',noturn:true,if:()=>!c3Night(),talk:c3Iris}],
  exits:[{...C3_OUT,x:6,y:9,at:'lab'}],
});
async function c3Iris(s){
  if(c3Done())return s.say('iris',flag('gameDone')?["The phone rang this morning. Nobody was counting. They just wanted to know *how you were.*",'I said you were asleep. They were *so* pleased.']:["You talked in your sleep, you know. Eleven hours of it. I wrote it all down.",'Most of it was *directions.*']);
  if(G.quest==='c3_iris'){
    s.face('iris','left');await s.say('iris','*Shh.* It\'s on the phone.');await s.wait(40);await s.read('*Tock. Tock. Tock.*');await s.wait(20);s.face('iris','player');await s.emote('iris','!',30);
    await s.say('iris',['Oh! It\'s *you.* You\'re late.',"Ten years. No, that's fine. That's *inside the window.*"]);
    await s.say('iris',["I'm Iris. I brew things, and I talk to mushrooms. Mostly they talk to *me.* Mostly about *you.*",'You left something in the ground when you fell. Not a *thing.* The *start of a dream.*']);
    await s.say('iris',["The mushrooms remember it. We live on the mushrooms. So every night, everybody here gets a bit of it.",'And it *stops,* love. Right at the good bit. Nobody can sleep through that.']);
    const c=await s.choose('iris','You\'ll have to come and dream the rest.',['How?','Do I have to?'],{cancel:1});if(c===1)await s.say('iris','No. But there are eighteen people out there who\'d like to go to bed.');
    await s.say('iris',["With a *mystery truffle.* You eat it on the spot, and it finds the end for you.",'There\'s one. There\'s only ever one. And only one nose that can find it.']);
    await s.say('iris',["He lives at *LE STY,* over by the round houses. He's a pig.",'Don\'t *tell* him he\'s a pig. He knows. He\'ll bring it up himself.']);
    s.quest('c3_pig');return;}
  if(G.quest==='c3_show')return c3Show(s);
  await s.say('iris',{c3_pig:'Le Sty. Over the west bridge, by the round houses. Wipe your feet. Then wipe them *again.*',c3_jesse:"You've got it! I can smell it from here. *Come up,* come up, don't run on the bridges!"}[G.quest]||(questReached('c3_dig1')?"He's digging? Good. Don't rush him. He's an *artist.* He'll tell you.":'He wants feeding first? He would. *Cook Cep,* at the inn. Tell her it\'s for the pig. She\'ll sigh.'));
}
async function c3Show(s){
  if(!flag('c3_phoned')){
    s.music(null);await s.say('iris','Is that...');await s.wait(40);await s.say('iris',['*Oh,* that\'s a beauty. That\'s older than the *village.*','And who\'s this in your pocket?']);
    s.sfx('chirp');await s.wait(20);await s.read('The pillbug has climbed out of his lunchbox. He is standing on your sleeve, looking at Iris.');await s.wait(40);
    await s.say('iris',['Hm. Fourteen legs. Gills.','*Technically,* that\'s a crustacean.']);await s.wait(30);
    await s.say('iris',["He's a very small *lobster,* love. Don't tell the museum.",'Where did you get him?']);
    await s.read('You tell her about Jesse. She listens to the whole of it without looking up.');await s.say('iris',"...And they didn't say why. No. They *wouldn't.*");
    await s.wait(30);await s.walk('iris',[7,5],{speed:18});s.face('iris','up');
    await s.say('iris',["Now you'd better hear this. Pick up the phone.",'It used to count in *days.* Since you woke up, it counts in *hours.*']);
    const ph=World.objs.find(o=>o.o.id==='phone');s.face('player','up');await s.walk('player',[6,5],{speed:16});s.face('player','up');
    s.sfx('spotted');await s.wait(20);
    await s.read(['*...six hundred and four. Six hundred and three...*','A small, tired, very patient voice, a very long way down.']);await s.wait(40);
    await s.read(['Then the pillbug leans off your sleeve, and puts both feelers on the receiver.','And he *hums.*']);await s.hum(80);
    await s.wait(30);await s.read('The counting stops.');await s.wait(110);await s.read('*"...oh."*');await s.wait(90);
    await s.read('*"...Six hundred and two."*');await s.wait(40);if(ph)ph.hurt=true;
    s.face('iris','player');await s.emote('iris','!',40);
    await s.say('iris',['It has never said *"oh"* before.','Ten years. I\'ve got it *all written down.*']);s.mapMusic();setFlag('c3_phoned');}
  await s.say('iris',["Right. A truffle shows you everything you're carrying. I need to know you can *put it down again.*",'So. Battle me. It\'s that or a *questionnaire.*']);
  await s.battle({name:'IRIS',sprite:'iris',who:'iris',team:[['shroomfly',18],['millipede',18],['fungus',19]],bg:'hollow',music:'boss',money:900,boss:true,lose:'There. You came back up. *Good.*',
    events:[{when:'start',once:true,do:async ui=>{await ui.say('iris',"Mine are mushrooms, mostly. They're not in a hurry.");}},{when:'hp',index:1,below:.45,once:true,do:async ui=>{await ui.say('iris','Hold on, dear. Everybody up here is *holding hands* under the floor.');ui.flash('#c8f0d0',14);ui.sfx('heal');ui.heal('foe',.25);await ui.say('iris','That\'s the mycelium. It *shares.*');}}]});
  await s.say('iris',["That'll do. That'll do *nicely.*",'You fight like you\'ve got somewhere to be. Here. This has been growing on the windowsill for you.']);
  await s.crest('spore');s.heal();
  await s.say('iris',["Now. Down to the clearing, where they found you. The mushrooms have put a *wall* round it.","I'll have to knock. And bring a jumper. It's a long dream."]);
  s.rest('irislab',6,7,'up');s.companion('iris');World.refresh();s.quest('c3_clear');
  await s.say('iris','Don\'t mind the lanterns. That\'s only the *neighbours.*');
}

defMap('pigsty',{
  name:'LE STY',theme:'ch03_sty',music:'lilyport',bg:'hollow',start:[5,8],startDir:'up',gates:{door:[5,8]},
  rows:['############','############','#__________#','#__________#','#__________#','#____""____#','#____""____#','#____""____#','#____""____#','#####cc#####'],
  objects:[...[1,3,7,9].map(x=>['ch03_drape',x,1,{}]),['painting',5,1,{text:'A portrait of his mother. She\'s holding an acorn like a champion.'}],
    ['ch03_table',4,4,{if:()=>!questReached('c3_serve')||questPast('c3_serve')}],['ch03_table',4,4,{plate:1,if:()=>G.quest==='c3_serve'&&ch3.lan}],['ch03_table',4,4,{if:()=>G.quest==='c3_serve'&&!ch3.lan}],
    ['ch03_chaise',8,3,{text:'A chaise longue. Even the cushions have cushions.'}],['bookcase',1,2,{text:'"TRUFFLES I HAVE KNOWN." Volume one of one. It\'s mostly *photographs.*'}],['velvet_rope',3,7,{}],['velvet_rope',7,7,{}],['lamp_floor',1,7,{}],['lamp_floor',10,7,{}],['vase',10,2,{}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'pig',x:5,y:3,dir:'down',noturn:true,if:()=>G.companion!=='pig'&&!c3Night(),talk:c3Pig,label:'Approach'}],
  exits:[{...C3_OUT,x:5,y:9,at:'pig'}],
});
async function c3Pig(s){
  if(c3Done())return s.say('pig',flag('gameDone')?["One hears one is now *King.* Congratulations. One was *always* a pig.",'Do sit. The usual? The *larva* asks after you.']:['One snored. In *company.* We need not discuss it.',"I dreamt of it, you know. The truffle. It said I'd been *very good.*"]);
  if(G.quest==='c3_pig'){
    await s.wait(20);await s.emote('pig','...',50);await s.say('pig','(a very long sniff)');
    await s.say('pig',['Hospital corridor. Pond. A *cicada,* briefly. And underneath... *potato?*','No. That\'s not on you *yet.*']);
    await s.say('pig',["I am a pig. I shall say it so that you don't have to. I am *the* pig.",'You want the *truffle.* They always want the truffle. Nobody ever asks if I have *eaten.*']);
    const c=await s.choose('pig','...',['Have you eaten?','I\'ll pay you','Do you know a lot of truffles?'],{});
    if(c===0)await s.say('pig','*No.* Thank you. I thought nobody would ever ask.');if(c===1)await s.say('pig',"Money. With *what* pocket? With *which* pocket?");if(c===2)await s.say('pig','I know *one.* The others were potatoes.');
    await s.say('pig',['Bring me the *LARVA AU GRATIN.* Mosquito larva. Golden cheese. Crumbs. A curl of witches\' butter.','And *plated.* If it is not plated, it is an accident.']);
    const d=await s.choose(null,'',['You want to eat a larva?','Coming right up'],{cancel:1});
    if(d===0){await s.emote('pig','anger',40);await s.say('pig',['EAT it? One does not *EAT* the larva!','One is not an *animal.*']);await s.wait(50);await s.say('pig','One is a pig.');}
    await s.say('pig','The larva sits on top. For the *atmosphere.* Go. Cook Cep knows. She will sigh.');s.quest('c3_cook');return;}
  if(G.quest==='c3_serve'){
    ch3.lan=1;World.refresh();s.face('player','up');s.sfx('drop');s.burst([5,4],'spark',14,{c:'#ffe070'});await s.wait(20);
    await s.read(['You set down the *LARVA AU GRATIN.* Golden. Bubbling. Perfectly stacked.','The larva waves.']);await s.wait(40);
    await s.emote('pig','...',60);s.sfx('eat');await s.wait(30);s.sfx('eat');await s.wait(50);
    const top=G.stats.scores.ch03plate>=11;
    await s.say('pig',top?['...','One is weeping. One has not wept since the *quince.*']:['The left side is *leaning.* It is *leaning,* and yet it stands. As do we all.','...I may be a little moved.']);
    s.take('larvaplate');await s.read('The larva hops off the plate, takes a bow, and gets back in your bag.');
    await s.say('pig',["Very well. A pig who has dined can smell *anything.* I can smell the *time.*",'Come. We dig three times. We always dig three times. The first two are for *practice.*']);
    await s.say('pig','We shall not be taking the *bridges.* Bridges are for people with *ankles.* I have a bucket.');
    s.companion('pig');ch3.lan=0;s.quest('c3_dig1');await s.fadeOut(20);s.sfx('squeak');await s.wait(30);s.sfx('roll');await s.wait(30);await s.read(['It is a very nice bucket. It has *curtains.*','You go down two hundred feet of rope, knee to trotter, in silence.']);s.sfx('drop');s.shake(3,14);
    await s.warp('hollow','sporeham',undefined,'right');await s.say('pig',['We shall never speak of the bucket.','(sniff) *South.* The first one is south. By the pond path.']);return;}
  if(questReached('c3_dig1')&&!questPast('c3_dig3')){s.companion('pig');World.refresh();return s.say('pig','You *left* me. I have been standing here, being *magnificent,* to nobody. Come.');}
  await s.say('pig',questPast('c3_dig3')?"You're going down there tonight. I smell it on you. I'll be passing. I'm always *passing.*":'I smell... an *absence* of gratin. Cook Cep, at the inn. I shall wait. I\'m told I do it *beautifully.*');
}

defMap('inn_spore',{
  name:'THE FORTY WINKS',theme:'ch03_in',music:'sporeham',bg:'hollow',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['####################','####################','#__________#_______#','#__________#_______#','#__________#_______#','#__________#_______#','#__________________#','#__________________#','#__________#_______#','######cc############'],
  objects:[['counter',4,4,{}],['counter',5,4,{}],['counter',6,4,{}],['shelf_shop',5,2,{}],['bed',1,2,{text:'Somebody is in it, wide awake, looking at the ceiling. They wave.'}],['bed',1,5,{text:'"Don\'t mind me," says the lump. "I\'m on *night eleven thousand.*"'}],['bed',9,2,{text:'Two feet sticking out. The feet are *also* awake.'}],['bed',9,5,{text:'A note on the pillow: "GONE FOR A WALK. AGAIN."'}],['rug_round',5,6,{flat:true}],['window',3,1,{}],['window',8,1,{}],['lamp_floor',1,8,{}],['plant_pot',10,8,{}],
    ['stove',13,2,{}],['kitchen_counter',14,2,{}],['sink',16,2,{}],['fridge',18,2,{text:'Eleven kinds of mushroom. One yoghurt. The yoghurt has a name on it. The name is *HANDS OFF.*'}],['kitchen_counter',15,5,{}],['kitchen_counter',16,5,{}],['window',15,1,{}],['barrel',18,8,{}],['crate',12,8,{}],
    ['pickup',12,7,{item:{id:'leafwrap',n:1,flag:'it_n1'},if:'!it_n1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'dorma',x:5,y:3,dir:'down',noturn:true,talk:c3Dorma},{id:'cep',x:15,y:3,dir:'down',noturn:true,talk:c3Cep},
    {id:'insom',sprite:'old2',name:'MISS TILLY',x:3,y:7,dir:'right',talk:async s=>s.say('insom',c3Done()?'(snoring, gently, like a small boat)':["I've read every book in this inn. I've read the *fire notice.* Twice.",'I liked the ending. Everybody gets out.'],{name:'MISS TILLY'})}],
  exits:[{...C3_OUT,x:6,y:9,at:'inn'}],
});
async function c3Cep(s){
  if(c3Done())return s.say('cep',flag('gameDone')?'Order for the pig! *Always* an order for the pig! ...I\'d be lost without him.':"First night's sleep and he sends a *note.* Look: \"Leaning slightly. Otherwise, art.\" I'm framing it.");
  if(G.quest==='c3_cook'){await s.say('cep','(sighs)');await s.say('cep',["It's for the pig, isn't it.",'LARVA AU GRATIN. Right. That\'s *four* things, and I\'ve got *none* of them.']);
    await s.say('cep',['*Golden cheese:* Granny Oyster\'s. *Crumbs:* Mrs. Morel at the shop. *Witches\' butter:* that\'s a fungus, down by the pond.','And a *larva* with good posture. The angler by the pond has one. Nobody knows why.']);s.quest('c3_bits');return;}
  if(G.quest==='c3_bits'){const m=c3Next();if(m){await s.say('cep',`${c3Bits()} of four. I still need ${c3Has('c3b_cheese')?'':'*golden cheese,* '}${c3Has('c3b_crumbs')?'':'*crumbs,* '}${c3Has('c3b_butter')?'':"*witches' butter,* "}${c3Has('c3b_larva')?'':'*a larva,* '}`.replace(/, $/,'.'));return;}
    await s.say('cep',['All four! Right. Now the hard bit. *You* plate it.','I can cook. I\'ve got *no eye.* He sent the last one back for being "a bit Tuesday".']);
    await s.say('cep','Drop everything in a nice neat stack. The larva goes on *last.* He knows what to do.');
    const r=await s.mini('ch03plate',{must:true});await s.give('larvaplate',1,{text:'You got the *LARVA AU GRATIN!*'});
    await s.say('cep',r&&r.score>=11?"That's... I've never seen it stand up *on its own.* Go! Go, before it *leans!*":'It\'s leaning. It\'s *characterful.* Go on, quick, before it lies down!');s.quest('c3_serve');return;}
  await s.say('cep',questPast('c3_serve')?"He sent the plate back! *Empty!* He LICKED it! He'll say he didn't.":questReached('c3_serve')?'It\'s getting *cold!* The pig! *Le Sty!* GO!':['Mushroom soup, mushroom pie, mushroom *water.* That\'s just water that\'s been near a mushroom.','Forty winks, it says outside. I\'ve had *four.* And one of those was a blink.']);
}

defMap('shop_spore',{
  name:'MOREL & DAUGHTERS',theme:'ch03_in',music:'shop',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['shelf_shop',1,2,{}],['shelf_shop',3,2,{}],['shelf_shop',8,2,{}],['counter',5,4,{}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['mushroom_rack',9,4,{}],['ch03_cans',1,5,{if:()=>flag('c3b_crumbs')||!questReached('c3_bits'),text:'*QUIET! In a can!* Now half price. Then a quarter price. Then *please.*'}],['ch03_cans',9,6,{if:()=>flag('c3b_crumbs')||!questReached('c3_bits'),text:'A can of Quiet, open. You listen to it for a bit. It\'s *aggressively* boring.'}],['window',6,1,{}],['rug_round',4,5,{flat:true}],['glowshroom',10,7,{}],['pickup',1,7,{item:{id:'silknet',n:2,flag:'it_sp1'},if:'!it_sp1'}]],
  npcs:[{id:'morel',x:6,y:3,dir:'down',noturn:true,talk:c3Morel},{id:'hush',x:4,y:6,dir:'right',if:()=>!flag('c3b_crumbs'),talk:c3Hush}],
  exits:[{...C3_OUT,x:5,y:8,at:'shop'}],
});
const c3Stock=()=>['berry','silknet','leafwrap','honey',{id:'sugarwater'},{id:'growjelly'},{gear:['shoes','slippers']}].filter(e=>typeof e==='string'?ITEMS[e]:e.gear?GEAR[e.gear[0]]&&GEAR[e.gear[0]][e.gear[1]]:ITEMS[e.id]);
async function c3Morel(s){
  if(c3Done()&&!flag('c3m_done')){setFlag('c3m_done');await s.say('morel',["I'm giving everyone a present. I've never felt so *rested.* It's very expensive.",'Here! Take it before I have a coffee and change my mind.']);await s.give('honey',2);}
  if(G.quest==='c3_bits'&&!flag('c3b_crumbs')){await s.say('morel',["Toast crumbs? You'd think so. I had *forty bags.*",'*He* bought the lot. The man in the suit. He says crunching is a *noise.*']);s.face('player','down');s.face('hush','player');return;}
  await s.say('morel',flag('c3_done')?'Everything half price for the well rested. That\'s *everybody!* Oh no.':pick(['Berries, nets, honey. No earplugs. We\'ve got a *man* for earplugs. I wish we hadn\'t.','Take your time. Nobody\'s going to *bed.*']));
  await s.shop(c3Stock(),{title:'MOREL & DAUGHTERS',keeper:'morel'});
}
async function c3Hush(s){
  if(G.quest!=='c3_bits'){await s.say('hush',['*(whispering)* SWATCO. We sell the finest *Quiet* in the world. In a *can.*','Tired? Can\'t sleep? It\'s all that *noise,* isn\'t it. Dreaming. It\'s *very* loud.']);return;}
  await s.say('hush',['*(whispering)* Forty bags of toast crumbs. Do you know how much *CRUNCHING* that is?','Crunching is four percent of all noise. *Four percent!* We\'ve got a chart.']);
  await s.say('hush',["I'll be recycling them. *Silently.* Unless you'd like to *make a noise* about it?"]);
  await s.battle({name:'MR. HUSH OF SWATCO',sprite:'business',who:'hush',team:[['silverfish',15],['slug',15],['clothesmoth',16]],bg:'hollow',money:420,before:null,lose:'*(at full volume)* OW! ...Sorry. *Ow.*'});
  await s.say('hush',['Fine! Take your *crumbs!* Crunch away! *CRUNCH!*',"I've got a village here that hasn't slept in ten years, and not *one* of them will buy a can of nothing!"]);
  await s.emote('hush','anger',30);setFlag('c3b_crumbs');s.sfx('crunch');await s.read('You took a bag of *toast crumbs.* You ate one, very loudly.');
  await s.walk('hush','d1',{speed:12});s.hide('hush');await s.wait(10);World.refresh();
  await s.say('morel',["He paid *cash,* mind. I'll miss him.","Here, love. *Leafwraps.* On the house, on account of the noise."]);await s.give('leafwrap',2);await c3BitDone(s);
}

defMap('house_oyster',{
  name:"GRANNY OYSTER'S",theme:'ch03_in',music:'sporeham',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__""""____#','#__""""____#','#__________#','#__________#','#####cc#####'],
  objects:[['window',2,1,{}],['fireplace',5,1,{}],['bookcase',1,2,{text:'"CHEESE, A LIFE." "CHEESE, A DEATH." "CHEESE, WHAT NOW?"'}],['ch03_cheese',7,3,{id:'cheese',label:'Greet',talk:c3Cheese}],['table_round',3,4,{}],['bed',10,2,{}],['rug_round',3,5,{flat:true}],['plant_pot',10,7,{}],['mushroom_rack',9,5,{}],['pickup',1,7,{item:{id:'berry',n:2,flag:'it_o1'},if:'!it_o1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'oyster',x:5,y:4,dir:'down',noturn:true,if:()=>!c3Night(),talk:c3Oyster},{id:'ocat',sprite:'cat',name:'BISCUIT',x:2,y:6,dir:'right',talk:async s=>s.say('ocat',c3Done()?'(a purr, asleep, from inside the slipper)':'(blink) The cat hasn\'t slept in ten years either. The cat is *furious.*')}],
  exits:[{...C3_OUT,x:5,y:8,at:'oyster'}],
});
defMap('house_button',{
  name:"BUTTON'S HOUSE",theme:'ch03_in',music:'sporeham',bg:'hollow',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['window',7,1,{}],['bed',1,2,{text:'Under the pillow: a torch, a jam sandwich, and a list called THINGS TO ASK MUSHROOMS.'}],['bed',4,2,{}],['ch03_drawline',6,3,{text:"Button's gallery. Eighteen yellow circles, all signed BUTTON."}],['rocket_model',2,6,{text:'BUTTON 2. It has a *cushion.*'}],['table_round',7,5,{}],['rug_round',4,5,{flat:true}],['bookcase',10,2,{text:'A bedtime story called "THE KID WHO WENT TO SLEEP". Every page has been read until it\'s see-through.'}],['plant_pot',10,7,{}],['pickup',9,6,{item:{id:'berry',n:1,flag:'it_b1'},if:'!it_b1'}]].filter(o=>OBJ[o[0]]),
  npcs:[{id:'mel',name:'PAPA MEL',sprite:'man3',x:6,y:6,dir:'left',talk:c3Mel}],
  exits:[{...C3_OUT,x:5,y:8,at:'button'}],
});
Object.assign(CAST,{mel:{name:'PAPA MEL',sprite:'man3',v:.75}});
/** A bedtime story. Every choice is right, and none of them work. */
async function c3Mel(s){
  if(c3Done())return s.say('mel',flag('gameDone')?"Button wants to be you when they grow up. I said, pick someone *easier.*":["They went down at *seven.* I stood in the doorway for an *hour.* I'd forgotten what it looks like.",'...Thank you.']);
  if(flag('c3_story')){await s.say('mel','Best story they\'ve ever had. They\'re still awake, but it\'s a *better* sort of awake.');return;}
  await s.say('mel',['Bedtime\'s ten years overdue, and I\'ve run out of stories. I told them the *tax forms* last night.','You\'ve been places. Tell me one. *Please.*']);
  const a=await s.choose(null,'Once there was a...',['...cicada who asked riddles','...frog who was king of a pond','...pillbug in a lunchbox'],{});
  await s.say('mel',['A *cicada!* What was it like?','A *frog?* A *KING* frog?','A pillbug. In a *lunchbox.* ...Go on.'][a]);
  const b=await s.choose(null,'And then what happened?',['Somebody lost at sudoku','Everybody lost their hat','Then they all went to sleep'],{});
  if(b===2){await s.wait(30);await s.say('mel','...And did they?');await s.wait(40);await s.say('mel',"No. No, don't tell me. *We'll find out.*");}else await s.say('mel','NO! Oh, that\'s *awful.* What did they do?');
  await s.say('mel',['That\'s a *good* one. I\'ll do the voices.','Here. It\'s from under the sofa. It\'s been going on *forever.*']);setFlag('c3_story');await s.give('growjelly');
}

// ══ PLATING ═══════════════════════════════════════════════════
// Drop four things in a neat stack. The last one is alive and has opinions.
const HOV=140; // how high the food hovers
Scenes.register('ch03plate',{
  // drop · catch · bow
  LAYERS:[['toast','TOAST CRUMBS',46],['cheese','GOLDEN CHEESE',42],['butter',"WITCHES' BUTTER",36],['larva','THE LARVA',26]],
  enter(){this.i=0;this.t=0;this.state='go';this.x=240;this.y=HOV;this.vy=0;this.stack=[];this.score=0;this.msg='';this.msgT=0;this.wob=0;this.done=0;this.miss=0;this.parts=[];Music('shop');
    this.bg=pxCanvas(240,216,p=>{const w=ramp('#dcb8a8'),k=ramp('#8c5c58');for(let y=0;y<150;y++)for(let x=0;x<240;x++)p.set(x,y,(x%30===0||y%16===0)&&y<104?w[2]:mix32(w[3],w[4],vnoise(x/9,y/9,2)*.3));
      p.rect(0,104,240,46,k[2]);p.rect(0,104,240,2,k[4]);for(let i=0;i<6;i++){p.rect(4+i*40,110,32,36,k[1]);p.rect(5+i*40,111,30,34,k[2]);p.rect(5+i*40,111,30,1,k[3]);p.ball(20+i*40,128,2.4,2.4,ramp('#f0c048'));}
      const s2=ramp('#a8b0c0');for(const[x,h]of[[62,13],[72,17],[164,15],[176,12]]){p.rect(x,84,1,h-6,s2[1]);p.ball(x,78+h,4,3.4,s2,{spec:true});}p.rect(58,83,24,1,s2[0]);p.rect(158,83,24,1,s2[0]);for(let x=0;x<240;x++)for(let y=150;y<216;y++)p.set(x,y,mix32('#e8d8cc','#c4a898',(y-150)/66*.7+((x+y)&1)*.05));p.rect(0,150,240,2,'#f8f0e8');
      for(const[x,c]of[[14,'#58a868'],[30,'#e87888'],[196,'#7c5ca4'],[214,'#f0c048']]){p.rect(x,60,12,18,ramp(c)[2]);p.rect(x,60,12,2,ramp(c)[4]);p.rect(x+3,56,6,4,'#8c6c60');}p.rect(8,78,38,3,k[1]);p.rect(190,78,38,3,k[1]);
      const win=ramp('#7c64b0');p.rect(92,18,56,50,k[1]);p.rect(95,21,50,44,win[1]);for(let i=0;i<26;i++)p.set(97+hash2(i,3)*46|0,23+hash2(4,i)*40|0,i%3?'#f8d890':'#90f0d8');p.ell(134,32,6,6,'#f8f0d8');p.rect(119,21,2,44,k[2]);p.rect(95,42,50,2,k[2]);
      p.ell(120,174,60,9,'#a8887c');p.ell(120,171,58,9,'#e0d0c8');p.ell(120,170,50,7,'#ffffff');p.ell(120,170,38,4.6,'#ece4ec');});
    this.art={toast:pxCanvas(46,12,p=>{const r=ramp('#d8964c');p.rect(1,3,44,8,r[2]);p.rect(1,3,44,2,r[4]);p.rect(1,9,44,2,r[1]);for(let i=0;i<22;i++)p.set(2+i*2,1+hash2(i,2)*2|0,r[4]);p.outline();}),
      cheese:pxCanvas(42,13,p=>{const r=ramp('#f0c040');p.rect(0,4,42,5,r[2]);p.rect(0,4,42,2,r[4]);for(let x=0;x<42;x+=5)p.ell(x+2,9+hash2(x,1)*3,2.4,2+hash2(2,x)*2,r[2]);p.ell(12,6,2,1.4,r[1]);p.ell(28,7,2.4,1.4,r[1]);p.outline();}),
      butter:pxCanvas(38,14,p=>{const r=ramp('#f8a830');for(const[x,y,s]of[[7,9,5],[14,7,6],[22,8,6],[30,9,5],[18,4,4]])p.ball(x,y,s,s*.8,r,{dither:.35,spec:true});p.outline();}),
      larva:BugArt.mini('mosquito','down',0,{})};this.larva2=BugArt.mini('mosquito','down',1,{});},
  top(){return 344-this.stack.reduce((a,l)=>a+l.h,0);},
  update(){this.t++;this.msgT=Math.max(0,this.msgT-1);if(this.wob>0)this.wob*=.93;for(const p of this.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.l--;}this.parts=this.parts.filter(p=>p.l>0);
    const L=this.LAYERS[this.i];
    if(this.state==='go'){const sp=.028+this.i*.007;this.x=240+Math.sin(this.t*sp)*150;if(L[0]==='larva')this.y=HOV+Math.sin(this.t*.2)*4;
      const tap=Input.tap&&Input.tap.y>60,auto=Test.fast&&Math.abs(this.x-240)<4;if(Input.pressed('a')||tap||auto){Input.edge={};this.state='fall';this.vy=1;Sfx('whoosh',{v:.6});}}
    else if(this.state==='fall'){this.vy+=.7;this.y+=this.vy;const h=L[0]==='larva'?this.art.larva.height*2:this.art[L[0]].height*2,cx=this.stack.length?this.stack[this.stack.length-1].x:240,off=Math.abs(this.x-cx);
      if(this.y>=this.top()-h){this.y=this.top()-h;if(off>44&&!Test.fast){this.miss++;this.say('SPLAT! Again.');Sfx('drop');Fx.shake(2,8);this.puff('#e8c8b8',10);this.state='go';this.t=0;this.y=HOV;return;}
        const g=off<9?3:off<22?2:1;this.score+=g;this.wob=g===3?1:5;Sfx(g===3?'star':'drop');this.puff(['#ffe070','#f0c0a0','#c8a898'][3-g]||'#ffe070',g*6);
        this.stack.push({k:L[0],x:clamp(this.x,cx-34,cx+34),h:h-6,g});this.say(['','WOBBLY.','NEAT.','PERFECT!'][g]);this.i++;this.y=HOV;this.t=0;
        if(this.i>=4){this.state='end';this.end=0;Sfx('fanfare');}else this.state='go';}}
    else if(this.state==='end'){this.end++;if(this.end>40&&(Input.pressed('a')||Input.pressed('b')||Input.tap||Test.fast||this.end>420)){Input.edge={};Scenes.pop({win:true,score:this.score,max:12});}}
  },
  say(m){this.msg=m;this.msgT=50;},puff(c,n){for(let i=0;i<n;i++)this.parts.push({x:this.x+rnd(-20,20),y:this.top()-6,vx:rnd(-2,2),vy:rnd(-3,-1),c,l:30+rnd(0,20)});},
  drawPiece(k,x,y,f){const im=k==='larva'?((this.t>>3)&1&&f?this.larva2:this.art.larva):this.art[k];X.drawImage(im,Math.round(x-im.width),Math.round(y),im.width*2,im.height*2);},
  draw(){X.imageSmoothingEnabled=false;X.drawImage(this.bg,0,0,480,432);
    let y=344;this.stack.forEach((l,j)=>{const im=l.k==='larva'?this.art.larva:this.art[l.k],h=im.height*2;y-=l.h;this.drawPiece(l.k,l.x+Math.sin(this.t*.3+j)*this.wob*(j+1)*.5,y-6+(l.k==='larva'&&this.state==='end'?-Math.abs(Math.sin(this.end*.15))*14:0),true);});
    if(this.state==='go'||this.state==='fall'){const L=this.LAYERS[this.i];if(L){X.globalAlpha=.18;X.fillStyle='#402030';X.beginPath();X.ellipse(this.x,this.top()-2,L[2]*.8,5,0,0,7);X.fill();X.globalAlpha=1;this.drawPiece(L[0],this.x,this.y,true);}}
    for(const p of this.parts){X.globalAlpha=Math.min(1,p.l/20);X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,4,4);}X.globalAlpha=1;
    UI.panel(10,8,150,104,'card');T('ORDER 001',85,28,11,'#8c5c58','center','head');this.LAYERS.forEach((l,j)=>{const d=j<this.i;T((d?'- ':'  ')+l[1],22,50+j*17,16,d?'#b8a898':INK);if(d){X.fillStyle='#d8483c';X.fillRect(20,45+j*17,textW(l[1],16)+14,2);}});
    if(this.msgT>0&&this.state!=='end')TO(this.msg,240,210,20,this.msg==='PERFECT!'?'#ffe070':'#fff','center','head');
    if(this.state==='end'){UI.panel(60,60,360,92,'box');T(this.score>=11?'IT STANDS UP ON ITS OWN!':'IT IS LEANING. IT IS ART.',240,96,12,ACCENT,'center','head');T('Stacked '+this.score+' out of 12. The larva is waving.',240,126,20,INK,'center');}
    else{UI.panel(100,384,280,40,'dark');T(`${Input.label('a')}: drop the ${this.LAYERS[Math.min(this.i,3)][1].toLowerCase()}`,240,410,20,'#fff','center');}
  },
});
// People whose sprite has a different name from their id
for(const id of['hollow','sporeham','irislab','pigsty','inn_spore','shop_spore','house_oyster','house_button'])for(const n of MAPS[id].npcs)if(!n.sprite&&!n.bugSprite&&CAST[n.id])n.sprite=CAST[n.id].sprite;
