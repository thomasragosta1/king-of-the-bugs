'use strict';
// ─────────────────────────────────────────────────────────────
// finds_moss.js — odd things to discover around Mosswick and Mossy Woods. None of it matters. That is the point of it.
//   Outside: a seesaw, a front door in a tree stump, two mittens, logs you can play, a gap in the trees, a wood pile, a puddle.
//   Indoors: a button in the museum, a very small theater in the school, warm bread, a machine that sells machines.
// See world/finds.js for how finds and happenings work. Everything here starts with fi_.
// ─────────────────────────────────────────────────────────────
{
const lead=()=>G.party.find(b=>b.hp>0)||null,num=k=>G.flags[k]||0,put=(k,v)=>{setFlag(k,v);World.refresh();};
const later=(k,n)=>G.stats.steps-num(k)>=n;                                  // n steps after G.flags[k] was noted down
const ARTS={},art=(k,w,h,f)=>ARTS[k]||(ARTS[k]=findArt('fi_'+k,w,h,f));
/** Something already painted, as a Px again, to stamp into the next picture */
const P_=f=>{const c=f(),p=new Px(c.width,c.height);p.d.set(new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer));return p;};
const shade=(p,x,y,rx,ry)=>{p.behind=true;p.ell(x,y,rx,ry,'#1410324a');p.behind=false;};
const LEAF=ramp('#4c9a48'),BARK=ramp('#8a5c38'),WOOD=ramp('#d8a868'),RED=ramp('#e04840'),STEEL=ramp('#a8b0c0'),PAPER=ramp('#f4ecd4'),CREAM=ramp('#f0e4cc'),INK_='#2a1c24';

// ═════════ 1. THE SEESAW ═════════
// Your bug takes the other end. It is lighter than you, so it has to get creative.
const SEE={a:-1,id:null,gold:false,z:0,on:false,leaf:0};
const plank=a=>{const k=Math.round(a*6);return art('see'+k,56,34,p=>{const q=k/6*8,y=x=>Math.round(19+q*(x-28)/24),B=ramp('#4888c8'),Y=ramp('#f0c040');
  p.gpoly([[20,32],[28,17],[36,32]],B);p.rect(26,24,4,1,B[4]);p.outline();const s=new Px(56,34);
  for(let x=3;x<=53;x++){const r=x<11||x>45?Y:RED;s.set(x,y(x)-1,r[4]);s.set(x,y(x),r[3]);s.set(x,y(x)+1,r[2]);s.set(x,y(x)+2,r[1]);}
  for(const x of[13,43]){s.rect(x,y(x)-7,1,6,STEEL[2]);s.rect(x-2,y(x)-8,5,2,STEEL[3]);s.set(x-2,y(x)-8,STEEL[4]);}
  s.ball(28,20,2,2,STEEL);s.outline();p.stamp(s,0,0);shade(p,28,32,24,1.6);});};
const leafArt=art('leaf',12,9,p=>{p.gpoly([[1,5],[3,2],[7,1],[10,3],[8,6],[4,7]],LEAF);p.line(2,5,9,3,LEAF[1]);p.outline();});
const seat=dx=>14-SEE.a*8*dx/24;                                             // how high the board is above the grass, dx from the middle
defObj('fi_seesaw',{w:3,h:1,size:[56,30],label:'Look',talk:s=>seesaw(s),draw(g,x,y,t,o){
  if(SEE.id){const im=BugArt.mini(SEE.id,'left',Math.floor(t/20)%2,{gold:SEE.gold});g.drawImage(im,x+42-im.width/2,Math.round((y+1-seat(18)-SEE.z-im.height)*2)/2);if(SEE.leaf)g.drawImage(leafArt(),x+37,Math.round((y-1-seat(18)-SEE.z-SEE.leaf)*2)/2);}
  g.drawImage(plank(SEE.a)(),x-4,y-33);}});
const ride=()=>{if(SEE.on)World.player.arc=seat(-18)-2;};
const tip=async(s,to,n)=>{const a=SEE.a;for(let i=1;i<=n;i++){SEE.a=lerp(a,to,ease.inOut(i/n));ride();await s.wait(1);}};
const hopTo=async(s,x,y,h,n=16)=>{const p=World.player,x0=p.px,y0=p.py,a=p.arc||0;Sfx('hop');for(let i=1;i<=n;i++){const k=i/n;p.px=lerp(x0,x,k);p.py=lerp(y0,y,k);p.arc=lerp(a,h,k)+Math.sin(k*Math.PI)*10;await s.wait(1);}p.px=x;p.py=y;p.arc=h;};
// the view from the top: the real map, all of it, painted once, very small
const puffy=art('puffy',84,38,p=>{const r=['#9cb4d4','#bcd0e6','#d8e6f2','#eef5fa','#ffffff'];for(const[x,y,a,b]of[[18,24,14,9],[66,25,13,8],[32,16,15,12],[52,15,16,13],[42,26,34,9]])p.ball(x,y,a,b,r);});
const SKY={c:null,t0:0,look:0,down:0,fx:0,fy:0,
  /** Paints one more piece of ground if some are missing, so that the big picture doesn't stutter */
  ahead(m){const n=Terrain.CT;for(let j=0;j*n<m.h;j++)for(let i=0;i*n<m.w;i++)if(!Terrain.has(m,i,j)){Terrain.chunk(m,i,j);return true;}return false;},
  shot(){const W=World,m=W.map,w=m.w*TS,h=m.h*TS,z=Math.max(GW/w,GH/h),P=Terrain.CT*TS;X.save();X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';X.scale(z,z);X.translate((GW/z-w)/2,0);
    for(let j=0;j*P<h;j++)for(let i=0;i*P<w;i++)X.drawImage(Terrain.chunk(m,i,j).c,i*P,j*P);const L=[];for(const o of W.objs)if(o.o.flat||o.def.flat)W.drawObj(o);else L.push([o.o.z!==undefined?o.o.z*TS:(o.y+o.h)*TS,o,0]);for(const e of W.ents)if(!e.hidden)L.push([e.py+TS-1,e,1]);
    L.sort((a,b)=>a[0]-b[0]).forEach(([,v,k])=>k?W.drawEnt(v):W.drawObj(v));X.restore();this.c=makeCanvas(SCREEN.width,SCREEN.height);this.c.getContext('2d').drawImage(SCREEN,0,0);}};
Scenes.register('fi_up',{enter(){SKY.c=null;SKY.look=SKY.down=0;SKY.t0=UI.t;},update(){},
  draw(){if(!SKY.c)SKY.shot();const t=UI.t-SKY.t0,d=SKY.down?UI.t-SKY.down:0,k=1.5-.5*ease.out(Math.min(1,t/70))+d*d*.0012;X.save();X.imageSmoothingEnabled=true;X.translate(SKY.fx,SKY.fy);X.scale(k,k);X.translate(-SKY.fx,-SKY.fy);X.drawImage(SKY.c,0,0,GW,GH);X.restore();X.imageSmoothingEnabled=false;X.fillStyle='rgba(200,228,255,.16)';X.fillRect(0,0,GW,GH);
    // clouds, some of them below you
    [[40,40,2,.35],[330,20,2,.5],[210,210,2,.42],[-60,250,3,.7],[400,190,3,.8]].forEach(([x,y,z,v],i)=>{const u=((x+t*v+200)%760)-200,q=y+(i>2?1:.4)*(Math.max(0,60-t)*4)-d*(i>2?14:6);X.globalAlpha=.22;X.fillStyle='#1c3050';X.beginPath();X.ellipse(u+42*z+34,q+38*z+50,34*z,9*z,0,0,7);X.fill();X.globalAlpha=i>2?.95:.9;X.drawImage(puffy(),Math.round(u),Math.round(q),84*z,38*z);});X.globalAlpha=1;
    // you
    X.save();X.scale(4,4);Chars.draw(X,G.sprite||'player',46,54+Math.sin(t*.07)*2+Math.max(0,30-t)*1.6+d*d*.05,SKY.look?'down':'up',(t>>3)%2?1:2,{t});X.restore();},
});
const seesaw=async s=>{const b=lead(),p=World.player,o=World.objs.find(q=>q.type==='fi_seesaw');if(!b||!o)return s.read('A *seesaw*. It takes two. You are one.');
  if(await s.choose(null,'A *seesaw*. It takes two.',['Sit down','Walk on'],{cancel:1}))return;
  const n=`*${bugName(b)}*`,B=BUGS[b.id].base,big=B.hp+B.def>=170,cam=World.cam,home=[p.px,p.py],tail=World.tail||[];
  cam.follow=false;tail.forEach(f=>f.hidden=true);
  try{await hopTo(s,o.x*TS-2,o.y*TS,seat(-18)-2);p.dir='right';SEE.on=true;Sfx('squeak',{v:.6});await s.wait(10);
    SEE.id=b.id;SEE.gold=b.gold;SEE.leaf=0;const tall=(()=>{const c=BugArt.mini(b.id,'left',0),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let y=0;while(y<c.height&&!d.slice(y*c.width*4,(y+1)*c.width*4).some((v,i)=>i%4===3&&v))y++;return c.height-y+3;})();   // where its head is
    for(let i=14;i>=0;i--){SEE.z=i*1.6;await s.wait(1);}Sfx('squeak',{r:1.3,v:.6});
    if(big){await tip(s,1,40);await s.read([`${n} sits down on the other end.`,'*Now you\'re up here.*']);}
    else await s.read([`${n} climbs up on the other end. Nothing happens.`,`You are a *lot* heavier than ${n}.`]);
    for(let i=0;i<5;i++){const c=await s.choose(null,`${n} is looking at you.`,['Kick your legs','Tell it to jump','Get off'],{cancel:2});if(c===2)break;
      if(c===0){if(big){for(let j=0;j<3;j++)await tip(s,j%2?1:.7,8);await s.read(`You kick your legs. ${n} kicks one of its legs back.`);}
        else{Sfx('bounce');await tip(s,.5,12);await tip(s,-1,14);Sfx('thud',{v:.5});World.burst(p.px+8,p.py+14,'dust',5,{c:'#c8b088'});await s.read(`You go *up*. You come *down*. ${n} says "wheee" without making a sound.`);}continue;}
      // the good bit
      Sfx('hop');for(let j=1;j<=44;j++){SEE.z=Math.sin(j/44*Math.PI)*64;await s.wait(1);}SEE.z=0;await tip(s,1,3);SEE.on=false;Sfx('thud');Sfx('fall',{r:1.5,v:.8});s.shake(5,12);World.burst(o.x*TS+42,o.y*TS+14,'dust',8,{c:'#c8b088'});
      for(let j=1;j<=46;j++){p.arc=16+j*5.4-j*j*.02;p.dir=DIRN[(j>>2)%4];await s.wait(1);}
      for(const m=World.map;SKY.ahead(m);)await s.wait(1);
      Sfx('gust',{r:1.3,v:.6});SKY.fx=(o.x+1.5)/World.map.w*GW;SKY.fy=o.y/World.map.h*GH;const up=s.scene('fi_up');await s.wait(50);await s.read('For a moment you can see the *whole village*.');SKY.look=1;await s.read('You can see your house from up here. It has a gift shop.');SKY.down=UI.t;Sfx('fall',{v:.7});await s.wait(26);Scenes.pop();await up;
      const top=p.arc;p.dir='down';for(let j=1;j<=34;j++){p.arc=lerp(top,seat(-18),Math.pow(j/34,2));await s.wait(1);}
      SEE.on=true;await tip(s,-1,3);Sfx('thud');s.shake(6,14);World.burst(p.px+8,p.py+14,'dust',10,{c:'#c8b088'});Sfx('hop',{r:1.4});
      for(let j=1;j<=60;j++){SEE.z=Math.sin(j/60*Math.PI)*110;if(j===30)SEE.leaf=tall;await s.wait(1);}SEE.z=0;Sfx('squeak');if(big)await tip(s,1,20);
      await s.read(foundIt('fi_seesaw')?`${n} has brought you another *leaf*.`:[`You come down, and ${n} goes *up*.`,'It comes back with a *leaf* on its head. It wants to go again.']);await s.found('fi_seesaw');}
  }finally{SEE.on=false;if(Math.abs(p.arc)>60)p.arc=10;SEE.id=null;SEE.z=0;if(World.player===p){await hopTo(s,home[0],home[1],0);p.arc=0;}SEE.a=-1;cam.follow=true;tail.forEach(f=>f.hidden=false);}};
defFind('fi_seesaw',{map:'mosswick',at:[20,5],name:'THE SEESAW',note:'You sat on one end and your bug jumped on the other. For a moment you could see your own house from above.',pic:art('seepic',36,36,p=>{p.stamp(P_(plank(-1)),-10,2);p.outline();})});

// ═════════ 2. THE FRONT DOOR IN THE STUMP ═════════
// Knock once, twice, three times. Then give it a while.
const DOOR={s:0};                                                            // 0 dark, 1 a light goes on, 2 open
const stumpArt=s=>art('stump'+s,40,46,p=>{const r=BARK,G_=ramp('#3f8a4c');
  p.limb([[10,36],[4,42]],3.4,1.6,r);p.limb([[30,36],[36,42]],3.4,1.6,r);p.limb([[18,38],[15,43]],3,1.6,r);
  p.gpoly([[8,14],[32,14],[31,28],[34,42],[6,42],[9,28]],r,{from:[8,14],to:[34,20]});
  for(const[x,y,h]of[[11,20,9],[14,17,5],[28,19,8],[30,30,7],[10,33,5],[25,16,4]])p.rect(x,y,1,h,r[1]);
  p.ell(20,14,12,4.4,WOOD[1]);p.ell(20,13.4,11,3.6,WOOD[3]);p.ring(20,13.4,7.5,2.4,WOOD[1]);p.ring(20,13.4,3.6,1.1,WOOD[1]);
  p.ball(9,15,4,2.6,LEAF);p.ball(13,17,2.6,2,LEAF);p.ball(6.6,19,2,2.4,LEAF);          // moss hanging over the edge
  p.rect(26,5,4,8,STEEL[2]);p.rect(26,5,1,8,STEEL[4]);p.rect(29,5,1,8,STEEL[1]);p.rect(25,4,6,2,STEEL[3]);p.outline();   // a thimble for a chimney
  // the window
  p.rect(24,22,7,7,INK_);p.rect(25,23,5,5,s?'#ffe890':'#3a4668');if(s)p.rect(25,23,2,2,'#fffbe0');p.rect(27,23,1,5,INK_);p.rect(25,25,5,1,INK_);p.rect(24,29,7,1,WOOD[3]);
  // the door, up a few steps, so that somebody standing in front of it doesn't hide it
  p.rect(13,20,9,13,INK_);p.rect(14,19,7,1,INK_);
  if(s===2){p.rect(14,20,7,13,'#f8d878');p.rect(15,20,5,4,'#fff4c0');p.rect(10,21,4,11,G_[2]);p.rect(10,21,1,11,G_[4]);p.rect(10,20,4,1,INK_);p.rect(9,21,1,11,INK_);p.rect(10,32,4,1,INK_);
    const B=ramp('#b8583c');p.ell(17,29.4,3,3,B[2]);p.ell(16.4,28.6,1.8,1.4,B[4]);p.rect(15,26,5,3,B[3]);p.set(15,27,'#fff');p.set(16,27,INK_);p.set(18,27,'#fff');p.set(19,27,INK_);p.rect(15,24,5,2,'#5888d8');p.rect(16,23,4,1,'#78a8f0');p.set(20,23,'#5888d8');p.set(21,24,'#ffffff');p.set(14,31,B[0]);p.set(20,31,B[0]);}
  else{p.rect(14,20,7,13,G_[2]);p.rect(14,20,2,13,G_[3]);p.rect(17,22,2,4,G_[1]);p.rect(17,28,2,3,G_[1]);p.set(19,27,'#f8d848');p.set(19,26,'#fff0a0');}
  for(let i=0;i<4;i++){p.rect(12-i,33+i*2.5,11+i*2,2,'#e8d8b0');p.rect(12-i,34+i*2.5,11+i*2,1,'#a8946c');}
  shade(p,20,43,17,2.4);});
defObj('fi_stump',{w:2,h:1,size:[40,46],label:'Look',talk:s=>knock(s),draw(g,x,y,t){x-=4;g.drawImage(stumpArt(DOOR.s)(),x-4,y-44);
  if(num('fi_stumpdoor')>1&&DOOR.s<2){g.drawImage(doorSign(),x+9,y-23);}
  for(let i=0;i<3;i++){const k=((t+i*40)%120)/120;g.globalAlpha=(1-k)*.7;g.fillStyle='#fff';const r=1+k*2;g.beginPath();g.arc(x+24+Math.sin(k*5+i)*2,y-41-k*14,r,0,7);g.fill();}g.globalAlpha=1;}});
const doorSign=art('doorsign',10,6,p=>{p.rect(1,1,8,4,PAPER[3]);p.rect(2,2,6,1,'#6a5a68');p.rect(2,3,4,1,'#a89898');p.outline();});
const BED={pic:'bug:bedbug',name:'BED BUG'};
const knock=async s=>{const d=num('fi_stumpdoor');
  if(d>1)return s.read(['There\'s a new note on the tiny door.','*"PLEASE DON\'T KNOCK. I FOUND OUT WHAT TIME IT IS."*']);
  if(await s.choose(null,d?'The tiny front door. Somebody in there is looking for a *clock*.':'A tree stump with a *front door*. It\'s about as tall as your thumb.',['Knock','Walk on'],{cancel:1}))return;
  Sfx('knock',{r:1.7,v:.6});await s.wait(46);
  if(d){if(!later('fi_stumpAt',200)){await s.read(['You hear drawers opening and closing.','*"Still looking!"* says a very small voice.']);return;}
    DOOR.s=2;Sfx('door',{r:1.8,v:.6});await s.wait(24);
    await s.say(null,['It\'s *ten after two!*','...It was ten after two when I found the clock. That was a while ago.'],BED);
    await s.say(null,['You came *back*. Nobody ever comes back.','Wait there.'],BED);DOOR.s=1;Sfx('door',{r:1.8,v:.6});await s.wait(30);for(const r of[1.2,.9,1.5]){Sfx('thud',{r,v:.4});World.burst(16*16,27*16,'dust',3,{c:'#d8c8a0'});await s.wait(16);}
    DOOR.s=2;Sfx('door',{r:1.8,v:.6});await s.wait(16);await s.say(null,['This is my *bathtub*. I hardly ever use it.','You have a big round head. I think it\'ll *fit*.'],BED);
    setFlag('fi_stumpdoor',2);await s.gear('hat','fi_acorn',true);World.burst(World.player.px+8,World.player.py-4,'star',10);DOOR.s=0;Sfx('door',{r:1.8,v:.6});return;}
  await s.read('You knock with one finger. Nobody comes.');if(await s.choose(null,'It\'s very quiet in there.',['Knock again','Leave it'],{cancel:1}))return;
  Sfx('knock',{r:1.7,v:.7});await s.wait(40);DOOR.s=1;Sfx('click',{r:1.5});await s.wait(24);await s.read('A *light* goes on.');
  if(await s.choose(null,'Then nothing happens.',['Knock again','Run away'],{cancel:1})){DOOR.s=0;Sfx('click',{r:1.2});await s.read('The light goes out again.');return;}
  Sfx('knock',{r:1.7,v:.8});await s.wait(34);DOOR.s=2;Sfx('door',{r:1.8,v:.6});await s.wait(26);
  await s.say(null,'Do you know what *time* it is?',BED);const c=await s.choose(null,'It\'s a *bed bug*. It is wearing a tiny nightcap.',['No','Late?','Sorry!'],{cancel:2});
  await s.say(null,c===1?['*How* late?','You don\'t know either. ...Hold on. I have a clock somewhere. I\'ll go and look.']:c===2?['No, no. Now I want to know, too.','Hold on. I have a clock somewhere. I\'ll go and look.']:['Neither do I.','Hold on. I have a clock somewhere. I\'ll go and look.'],BED);
  DOOR.s=1;Sfx('door',{r:1.8,v:.6});await s.wait(20);DOOR.s=0;setFlag('fi_stumpdoor',1);setFlag('fi_stumpAt',G.stats.steps);await s.found('fi_stump');};
defFind('fi_stump',{map:'mosswick',at:[15,28],name:'A VERY SMALL FRONT DOOR',
  tryIt:async()=>{for(let i=0;i<6&&Math.abs(World.player.x-15)+Math.abs(World.player.y-28)>1;i++)await walk(await reach(15,28)||[]);World.player.dir=dirTo(World.player.x,World.player.y,15,28);World.interact();await Test.settle();},   // people wander about on the way there
  pic:art('stumppic',26,26,p=>{p.stamp(P_(stumpArt(2)),-7,-20);})});
Object.defineProperty(FINDS.fi_stump,'note',{get:()=>num('fi_stumpdoor')>1?'You knocked three times and woke up a bed bug. Later it gave you its bathtub. It\'s an acorn cap. You wear it on your head.':'You knocked three times and woke up a bed bug. It asked you what time it was. You didn\'t know, so it went to look for a clock.'});
GEAR.hat.fi_acorn={name:'ACORN CAP'};Chars.looks.hat.fi_acorn={hat:'beret',hatC:'#d09c54',hatC2:'#8a5a30'};
Scenes.defs.wardrobe.HINTS.fi_acorn='Somebody very small uses it as a bathtub.';

// ═════════ 3. TWO MITTENS ═════════
// One on a fence in the village, one around a mug in Margo's cabin. fi_mit: 1 read the note, 2 has the other one, 3 together, 4 and then there were three
const mitt=(p,x,y,flip,s=1,w=0)=>{const q=new Px(12,14),r=RED;if(s<1){q.ball(4,5,2.2,2.6,r);q.set(flip?1:7,5,r[2]);q.rect(2,8,5,2,CREAM[3]);q.set(2,8,CREAM[4]);}
  else{q.ball(5,5,4,4.6,r);q.rect(2,6,7,4,r[2]);q.rect(2,6,1,4,r[3]);q.limb([[8,8],[10.4,5.4-w]],1.5,1.3,r);q.rect(1,10,9,3,CREAM[3]);q.rect(1,10,9,1,CREAM[4]);for(const i of[3,5,7])q.rect(i,11,1,2,CREAM[1]);q.set(4,5,'#fff4e0');q.set(5,6,'#fff4e0');q.set(6,5,'#fff4e0');}
  q.outline();p.stamp(q,x,y,{flip});};
const fenceArt=(k,f)=>art('fence'+k+f,36,36,p=>{const W=ramp('#e8e0d0');for(const x of[4,28]){p.grect(x,13,4,21,W,{horiz:true});p.poly([[x,13],[x+2,10],[x+4,13]],W[4]);}
  for(const y of[17,26]){p.rect(1,y,34,3,W[3]);p.rect(1,y,34,1,W[4]);p.rect(1,y+2,34,1,W[1]);}p.outline();
  if(k<3){mitt(p,7,8,false,1,f*2);p.rect(20,18,8,9,PAPER[3]);p.rect(20,18,8,1,PAPER[4]);p.set(24,18,'#d83838');for(const[y,w]of[[20,5],[22,6],[24,4]])p.rect(21,y,w,1,'#8a7a80');p.rect(19,18,1,9,INK_);p.rect(28,18,1,9,INK_);p.rect(20,27,8,1,INK_);p.rect(20,17,8,1,INK_);}
  else{const g=k===4?2:0;mitt(p,6-g,8,false,1,f);mitt(p,17+g,8,true,1,f);if(k===4)mitt(p,14,11-f,false,.5);}
  shade(p,18,34,17,1.8);});
const mitStage=()=>{const m=num('fi_mit');return m===3&&later('fi_mitAt',160)?4:m;};
defObj('fi_mitfence',{w:2,h:1,size:[36,36],label:'Look',talk:s=>mittens(s),draw(g,x,y,t){const m=mitStage(),f=m<3?(t%260<96?(t>>3)%2:0):(t>>5)%2;g.drawImage(fenceArt(m<3?1:m,f)(),x-6,y-35);}});
const mittens=async s=>{const m=mitStage(),at=[37,16];
  if(m>=4){if(num('fi_mit')<4){setFlag('fi_mit',4);Sfx('heart');s.burst(at,'heart',5);await s.read(['There are *three* mittens now.','The new one is very small. You decide not to ask.']);}else{s.burst(at,'heart',2);await s.read('Three mittens. The small one is asleep. You *whisper*.');}return;}
  if(m===3)return s.read('Two red mittens, holding *hands*. You leave them alone.');
  if(m===2){await s.read('You hang the *right* mitten up next to the *left* one.');Sfx('pop');put('fi_mit',3);setFlag('fi_mitAt',G.stats.steps);await s.wait(20);Sfx('heart');s.burst(at,'heart',8);await s.wait(20);await s.read('They\'re holding *hands*. You look the other way, to be polite.');await s.found('fi_mittens');return;}
  await s.read(m?'The mitten waves at you again. It might be the wind.':['A red *mitten*, hanging on a fence. It waves at you. It might be the wind.','There\'s a note next to it. *"I am the LEFT one. I lost the RIGHT one. If you see it, please say hi."*']);if(!m)setFlag('fi_mit',1);};
const mugArt=(k,f)=>art('mug'+k+f,20,32,p=>{const T_=ramp('#9a6a40'),M=ramp('#58a0c8');for(const x of[4,14])p.limb([[x,24],[x+(x<9?-1:1),30]],1.2,1,T_);p.ball(9.5,23,7,2.6,T_);p.rect(3,22,14,1,T_[4]);p.outline();
  const q=new Px(20,32);q.ring(15,16,2.6,3,M[2],1);q.grect(5,11,9,11,M,{horiz:true});q.ell(9,11,4.4,1.4,'#6a3c28');q.rect(6,11,3,1,'#a06848');q.outline();
  if(k){const w=[RED,CREAM];for(let i=0;i<8;i++)q.rect(5,13+i,9,1,w[i>>1&1][i&1?2:3]);q.rect(5,13,1,8,'#fff4e055');q.rect(12,19,5,2,RED[2]);q.rect(12,21,5,1,RED[1]);q.rect(4,13,1,8,INK_);q.rect(14,13,1,6,INK_);}p.stamp(q,0,0);
  if(!k)mitt(p,4,9,true);
  for(let i=0;i<5;i++)p.set(8+Math.round(Math.sin(i*1.3+f*1.57)*1.4),8-i*1.6,i<3?'#ffffffc0':'#ffffff70');shade(p,9.5,30,7,1.4);});
defObj('fi_mug',{w:1,h:1,size:[20,32],frames:4,fps:4,label:'Look',talk:s=>mug(s),draw(g,x,y,t){g.drawImage(mugArt(num('fi_mit')>1?1:0,(t>>4)%4)(),x-2,y-31);}});
const mug=async s=>{const m=num('fi_mit');if(m>1)return s.read('A mug of hot cocoa, wearing a *sock*. It seems happy.');
  if(!m)return s.read(['A mug of hot cocoa, wearing a red *mitten*. It keeps the mug warm. Or the mug keeps the mitten warm.','It\'s a *right* one. You wonder where the left one is.']);
  await s.read('A mug of hot cocoa, wearing a red *mitten*. It\'s a *RIGHT* one!');const c=await s.choose(null,'The note on the fence asked you to say hi.',['Say hi','Take it along','Leave it'],{cancel:2});if(c===2)return;
  if(c===0){Sfx('blip');await s.read('You say *hi*. The mitten says nothing. It *is* a mitten.');if(await s.choose(null,'Now what?',['Take it along','Leave it'],{cancel:1}))return;}
  Sfx('pop');await s.read('You take the mitten off the mug. Now the mug is *cold*.');Sfx('rustle');put('fi_mit',2);World.burst(World.player.px,World.player.py,'puff',2);await s.read('You find a clean *sock* in your bag and put it on the mug. Everybody is happy.');};
defFind('fi_mittens',{map:'mosswick',at:[36,16],flags:{fi_mit:2},name:'TWO MITTENS',pic:art('mitpic',26,26,p=>{mitt(p,2,6,false);mitt(p,13,6,true);})});
Object.defineProperty(FINDS.fi_mittens,'note',{get:()=>num('fi_mit')>3?'You found the other mitten in Margo\'s cabin, and hung it up next to the first one. When you came back there were three.':'You found the other mitten in Margo\'s cabin, keeping a mug warm. You hung it up next to the first one. Now they hold hands.'});

// ═════════ 4. THE LOGS ═════════
// Eight logs across the clearing. Walk on them. Whoever walks behind you plays the same thing, one step late.
const LX=44,LY=35,SCALE=[1,9/8,5/4,4/3,3/2,5/3,15/8,2],LCOL=['#e85848','#f09040','#f0d048','#70c858','#48b8c8','#5888e0','#9068d8','#e078b8'],LOG={hit:[],run:[],last:'',said:0};
const logArt=n=>art('log'+n,16,36,p=>{const L=15-n,y0=18-L,r=ramp(n%2?'#b07c48':'#a06c3c'),b=ramp(LCOL[n]);for(const y of[y0+4,18+L-5])p.rect(0,y,16,2,'#e8d4a0');
  const q=new Px(16,36);q.grect(2,y0+1,12,L*2-2,r,{horiz:true});q.ell(8,y0+2,5.4,2,WOOD[3]);q.ring(8,y0+2,3,1,WOOD[1]);q.rect(4,y0+6,1,L*2-12,r[4]);for(const[x,y,h]of[[9,y0+7,5],[11,18,4],[6,16+L-9,4]])q.rect(x,y,1,h,r[1]);
  q.rect(2,16,12,4,b[2]);q.rect(2,16,12,1,b[4]);q.rect(2,19,12,1,b[1]);for(const y of[y0+4,18+L-5]){q.rect(2,y,12,2,'#d8c088');q.rect(2,y+1,12,1,'#a88c58');}q.outline();p.stamp(q,0,0);p.behind=true;p.rect(3,18+L,12,2,'#1410324a');p.behind=false;});
defObj('fi_log',{w:1,h:1,size:[16,36],flat:true,solid:false,draw(g,x,y,t,o){const n=o.o.n,h=LOG.hit[n]||0,d=h>t?Math.ceil((h-t)/5):0;g.drawImage(logArt(n)(),x,y-26+d);if(h>t){g.globalAlpha=(h-t)/14*.5;g.fillStyle='#fffbe0';g.fillRect(x+3,y-26+18-15+n+3+d,10,24-n*2);g.globalAlpha=1;}}});
const strike=(n,v,up)=>{Sfx('ding',{r:SCALE[n]/3*(up?2:1),v});Sfx('click',{r:.5,v:v*.6});LOG.hit[n]=World.t+14;World.burst((LX+n)*TS+8,LY*TS-6,'note',up?1:2,{c:LCOL[n],v:.6,g:-.01,life:40});};
const onLog=(x,y)=>y===LY&&x>=LX&&x<LX+8?x-LX:-1;
{const m=MAPS.mossywoods,step=m.onStep,upd=m.update;
  m.onStep=function(x,y){if(step)step.call(this,x,y);const n=onLog(x,y);if(n>=0){strike(n,.9);LOG.run.push(n);return;}const r=LOG.run;if(!r.length)return;LOG.run=[];
    if(Script.running||new Set(r).size<5)return;const all=r.join('')==='01234567',b=World.follower,q=G.party.find(k=>k.hp>0);if(foundIt('fi_logs')&&(!all||flag('fi_scale')))return;
    Script.run(async s=>{await s.wait(20);if(!foundIt('fi_logs')){await s.read(['The logs make *music* when you walk on them!',b&&q?`*${bugName(q)}* is playing, too. It walks behind you, so it's always one step *late*.`:'The long ones are low. The short ones are high.']);await s.found('fi_logs');}
      if(all&&!flag('fi_scale')){setFlag('fi_scale');await s.wait(24);Sfx('applause',{v:.35});await s.wait(40);await s.read(['Somewhere in the trees, somebody *claps*.','You look around. There\'s nobody there. Just a lot of trees, looking innocent.']);}});};
  m.update=function(W){if(upd)upd.call(this,W);const f=(W.tail||[]).find(k=>k.id==='follower');if(!f||f.hidden||f.moving)return;const k=f.x+','+f.y;if(k===LOG.last)return;const was=LOG.last;LOG.last=k;const n=onLog(f.x,f.y);if(n>=0&&was&&(f.x!==W.player.x||f.y!==W.player.y))strike(n,.35,true);};}
defFind('fi_logs',{map:'mossywoods',at:[48,35],name:'LOGS THAT PLAY MUSIC',note:'Eight logs in the grass. Every one plays a note when you step on it. You walked up and down a lot. You had to. It was for the music.',pic:art('logpic',44,44,p=>{for(const[i,n]of[[0,0],[1,3],[2,6]])p.stamp(P_(logArt(n)),i*14,4);p.outline();}),
  tryIt:async()=>{World.place(World.player,43,35);await walk(Array(9).fill('right'));}});

// ═════════ 5. WHERE THE BALLS GO ═════════
// A gap in the trees behind the pond, and everything that ever flew over them.
const W_=ramp('#f4f0e8'),K_=ramp('#3a3444'),YE=ramp('#f0cc40'),BL=ramp('#4890e0');
const BALL={tennis:[4,(u,v)=>Math.abs(Math.hypot(u+1.1,v)-.8)<.17||Math.abs(Math.hypot(u-1.1,v)-.8)<.17?W_:ramp('#c8e040')],red:[5,(u,v)=>Math.abs(v)<.24?W_:RED],
  beach:[7,(u,v)=>Math.hypot(u,v)<.2?W_:[RED,W_,YE,W_,BL,W_][Math.floor((Math.atan2(v,u)/Math.PI+1)*2.999)]],
  soccer:[5,(u,v)=>{if(Math.hypot(u,v)<.32)return K_;const a=Math.atan2(v,u);return Math.hypot(u,v)>.76&&Math.cos(a*5)>.35?K_:W_;}],base:[4,(u,v)=>Math.abs(Math.hypot(u+1.2,v)-.85)<.13||Math.abs(Math.hypot(u-1.2,v)-.85)<.13?RED:W_],
  bowling:[6,(u,v)=>[[-.2,-.45],[.2,-.5],[0,-.15]].some(q=>Math.hypot(u-q[0],v-q[1])<.13)?K_.slice(0,1).concat(K_[0],K_[0],K_[0],K_[0]):ramp('#6858b8')],basket:[6,(u,v)=>Math.abs(u)<.1||Math.abs(v)<.1||Math.abs(Math.hypot(u+1.3,v)-.8)<.1||Math.abs(Math.hypot(u-1.3,v)-.8)<.1?ramp('#5a2c20'):ramp('#e88038')],
  golf:[2.4,()=>W_],ping:[2.6,()=>ramp('#f8a040')]};
const ballArt=(k,f)=>art('ball_'+k+f,18,18,p=>{const[R,pat]=BALL[k],a=f/8*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const d=Math.hypot(x,y)/(R+.35);if(d>1)continue;const v=clamp((-x*.5-y*.7)/(R+.3)*.5+.5+Math.sqrt(1-d*d)*.18,0,.99);p.set(8+x,8+y,pat((x*c+y*s)/R,(-x*s+y*c)/R)[Math.floor(v*5)]);}
  if(R>3){p.set(8-R*.4,8-R*.5,'#ffffff');if(R>5)p.set(9-R*.4,8-R*.5,'#ffffff');}p.outline();});
// things that are not balls, but went over the trees anyway
const JUNK={shoe:art('shoe',18,18,p=>{const r=ramp('#5878c8');p.gpoly([[3,8],[8,7],[10,11],[15,12],[15,15],[3,15]],r);p.rect(3,14,13,2,'#f4f0e8');p.rect(3,15,13,1,'#c8c0b8');p.rect(8,9,3,1,'#fff');p.rect(9,11,3,1,'#fff');p.rect(4,8,3,1,r[0]);p.outline();}),
  duck:art('duck',18,18,p=>{const r=ramp('#f8d038');p.ball(9,12,5.4,3.6,r);p.ball(6,7,3.4,3.2,r);p.poly([[13,10],[16,7],[15,13]],r[2]);p.rect(1,7,3,2,'#f08030');p.set(5,6,INK_);p.set(5,5,'#fff');p.curve(8,12,11,14,13,11,r[1]);p.outline();}),
  purse:art('purse',18,18,p=>{const r=ramp('#b85890');p.ball(9,11,5.6,4.6,r);p.rect(4,6,11,2,'#e8c048');p.rect(4,6,11,1,'#fff0a0');p.rect(8,4,2,2,'#e8c048');p.rect(10,4,1,2,'#c89828');p.outline();}),
  kite:art('kite',18,18,p=>{p.poly([[9,1],[15,7],[9,16],[3,7]],RED[2]);p.poly([[9,1],[9,8],[3,7]],YE[3]);p.poly([[9,7],[15,7],[9,16]],BL[2]);p.line(9,1,9,15,INK_);p.line(3,7,15,7,INK_);p.outline();}),
  sandwich:art('sandwich',18,18,p=>{const r=ramp('#d8a058');p.gpoly([[3,7],[15,5],[14,9],[3,10]],r);p.rect(3,10,12,1,'#58a848');p.rect(4,11,10,1,'#e85848');p.gpoly([[3,12],[15,11],[14,14],[4,14]],r);p.ell(14,6,2,2,null);p.outline();})};
const lostArt=(k,a)=>BALL[k]?ballArt(k,((Math.round(a/(Math.PI/4))%8)+8)%8)():JUNK[k]();
const wide=k=>BALL[k]?BALL[k][0]:5,heft=k=>k==='bowling'?.16:k==='beach'?1.5:k==='golf'||k==='ping'?1.25:BALL[k]?1:.55;
// The field: everything on it rolls when you walk into it.
const YARD={who:null,L:[],fly:null,mouth:null};
const START=[['soccer',6.4,6.2],['beach',10.6,8.4],['basket',4.6,8.6],['tennis',9.6,5.6],['tennis',7.2,9.8],['golf',8.4,8.8],['ping',5.4,5],['bowling',11.8,6.6],['base',12.6,8.2],['tennis',5.6,7.4],['soccer',9.4,10.4],['duck',12,5]];
const lie=(k,x,y,o)=>YARD.L.push(Object.assign({k,x,y,vx:0,vy:0,z:0,vz:0,a:0},o));
const roll=W=>{if(YARD.who!==W.player){YARD.who=W.player;YARD.L=[];YARD.fly=YARD.mouth=null;START.forEach(([k,x,y])=>lie(k,x*TS,y*TS,{a:x*3}));}
  const feet=[W.player,...(W.tail||[]),...W.ents].filter(e=>!e.hidden);for(const b of YARD.L){const R=wide(b.k);
    for(const e of feet){const dx=b.x-e.px-8,dy=b.y-e.py-13,d=Math.hypot(dx,dy*1.3);if(d>=R+4||b.z>10)continue;if(!e.moving){b.x+=dx/(d||1)*.8;b.y+=dy/(d||1)*.6;continue;}if(b.hit>W.t)continue;const[mx,my]=DIRS[e.dir],q=(e.run?2.7:1.8)*heft(b.k);b.vx=(dx/(d||1)*.6+mx)*q;b.vy=(dy/(d||1)*.6+my)*q;b.vz=q*.7;b.hit=W.t+10;
      if(b.k==='duck')Sfx('squeak',{r:1.3,v:.7});else if(b.k==='bowling')Sfx('thud',{r:1.4,v:.6});else Sfx('bounce',{r:clamp(6/R,.8,2.2),v:.45});}
    const ok=(x,y)=>W.ground(Math.floor(x/TS),Math.floor(y/TS))&&!W.exitAt(Math.floor(x/TS),Math.floor(y/TS));
    if(!ok(b.x+b.vx,b.y)){b.vx*=-.7;}else b.x+=b.vx;if(!ok(b.x,b.y+b.vy)){b.vy*=-.7;}else b.y+=b.vy;if(!ok(b.x,b.y)){b.x+=(8.5*TS-b.x)*.03;b.y+=(7.5*TS-b.y)*.03;}
    b.z+=b.vz;b.vz-=.16;if(b.z<=0){b.z=0;b.vz=b.vz<-.6?-b.vz*.55:0;}const f=b.z>0?.995:b.k==='bowling'?.985:.955;b.vx*=f;b.vy*=f;if(BALL[b.k])b.a+=(b.vx+b.vy*.4)/R;
    for(const c of YARD.L){if(c===b)continue;const dx=c.x-b.x,dy=c.y-b.y,d=Math.hypot(dx,dy),m=R+wide(c.k)-1;if(d>=m||!d)continue;const q=(m-d)/2,hb=heft(b.k),hc=heft(c.k),v=Math.hypot(b.vx,b.vy)*.6;c.x+=dx/d*q*hc;c.y+=dy/d*q*hc;b.x-=dx/d*q*hb;b.y-=dy/d*q*hb;if(v>.3){c.vx+=dx/d*v*hc;c.vy+=dy/d*v*hc;b.vx*=.6;b.vy*=.6;}}}};
const lostAt=(g,k,x,y,z,a,s=1)=>{const im=lostArt(k,a),w=18*s;if(z>=0){g.fillStyle='rgba(20,16,50,.24)';g.beginPath();g.ellipse(x,y+1,wide(k)*clamp(1-z/160,.3,1),1.8,0,0,7);g.fill();}g.drawImage(im,Math.round((x-w/2+.5)*2)/2,Math.round((y-Math.max(0,z)-9-wide(k)+.5)*2)/2,w,w);};
defObj('fi_heap',{w:2,h:1,size:[44,42],label:'Look',text:['A pile of *lost balls*. Some of them have names on them.','One of them just says *"NOT AGAIN"*.'],art(p){const P=[['basket',8,30],['tennis',18,33],['red',27,32],['soccer',36,32],['beach',30,24],['base',22,26],['bowling',14,24],['tennis',8,21],['golf',36,25],['basket',22,18],['tennis',30,15],['soccer',15,14],['ping',24,10],['tennis',20,8]];
  for(const[k,x,y]of P)p.stamp(P_(ballArt(k,(x+y)%8)),x-8,y-8);p.behind=true;p.ell(22,37,20,3,'#1410324a');p.behind=false;}});
defObj('fi_dogbed',{w:2,h:1,size:[34,18],flat:true,solid:false,label:'Look',text:'A beach ball with no air in it. It has a dog-shaped dent. It\'s a *bed*.',art(p){p.ball(17,10,15,6,ramp('#e85048'));p.clip();p.poly([[17,10],[2,5],[17,2]],W_[3]);p.poly([[17,10],[32,5],[33,13]],YE[3]);p.poly([[17,10],[8,17],[24,17]],BL[3]);p.unclip();p.ell(17,9,9,3,'#00000030');p.rect(13,3,3,1,'#fff');p.outline();shade(p,17,14,16,3);}});
defObj('fi_kitetree',{w:1,h:1,solid:false,flat:false,size:[18,40],draw(g,x,y,t){const w=Math.sin(t*.05)*1.5;g.drawImage(JUNK.kite(),x-1+Math.round(w)/2,y-40);g.fillStyle='#fff8e0';for(let i=0;i<7;i++)g.fillRect(x+8+Math.sin(t*.05+i*.8)*(1+i*.4),y-24+i*2,1,1);for(let i=0;i<3;i++){g.fillStyle=['#e85048','#f0cc40','#4890e0'][i];g.fillRect(x+7+Math.sin(t*.05+i*1.9)*(1+i),y-21+i*5,3,2);}}});
const GAP={dx:0,dy:0,a:0,hide:false};
defObj('fi_treegap',{w:2,h:1,solid:false,size:[44,36],art(p){const D=ramp('#1c3c34'),L=ramp('#2c6c48');p.poly([[8,35],[7,18],[13,8],[22,4],[31,8],[37,18],[36,35]],'#142824');p.poly([[13,35],[13,20],[18,12],[22,10],[27,12],[31,20],[31,35]],'#1e4434');p.poly([[17,35],[18,22],[22,17],[26,22],[27,35]],'#3a7844');p.poly([[19,35],[20,26],[22,23],[24,26],[25,35]],'#78b858');
  p.poly([[14,35],[20,26],[24,26],[30,35]],'#b08a58');p.poly([[17,35],[21,27],[23,27],[26,35]],'#c8a470');
  for(const[x,r]of[[7,2.6],[37,2.6]])p.limb([[x,16],[x,35]],r,r+.8,ramp('#6a4a34'));for(const[x,y,r]of[[4,14,5],[9,8,5.4],[16,4,5],[24,3,5],[32,6,5.4],[39,12,5]])p.ball(x,y,r,r*.8,L);for(const[x,y]of[[11,13],[15,9],[30,10],[34,15]])p.ball(x,y,2.4,2,D);p.outline();}});
defObj('fi_paws',{w:2,h:2,flat:true,solid:false,size:[32,32],art(p){for(const[x,y]of[[22,4],[17,9],[23,14],[16,20],[9,24],[4,29]]){p.rect(x,y,3,2,'#3c6e3c');for(const d of[-1,1,3])p.set(x+d,y-1-(d===1?1:0),'#3c6e3c');}}});
defObj('fi_gapball',{w:1,h:1,solid:false,size:[16,16],label:'Look',talk:s=>gapBall(s),draw(g,x,y,t){if(!GAP.hide)lostAt(g,'tennis',x+8+GAP.dx,y-8+GAP.dy,0,GAP.a);}});
const gapBall=async s=>{if(GAP.hide)return;if(await s.choose(null,'A tennis ball. It\'s covered in *teeth marks*.',['Kick it','Leave it'],{cancel:1}))return;
  Sfx('bounce',{r:1.5});for(let i=1;i<=34;i++){const k=ease.out(i/34);GAP.dx=k*30;GAP.dy=-k*17;GAP.a=k*14;await s.wait(1);}GAP.hide=true;Sfx('rustle');World.burst(44*TS,4*TS+8,'leaf',6,{c:'#5fae54'});await s.wait(50);await s.read('It rolls *in between the trees*. Something in there says *"Woof."*');await s.wait(20);
  GAP.hide=false;Sfx('rustle');for(let i=1;i<=40;i++){const k=ease.out(i/40);GAP.dx=30-k*30;GAP.dy=-17+k*17;GAP.a=14-k*14;await s.wait(1);}GAP.dx=GAP.dy=0;await s.read('The ball comes back *out*.');};
defMap('fi_lostballs',{name:'WHERE THE BALLS GO',theme:'forest',music:'woods',bg:'forest',start:[8,12],startDir:'up',gates:{gap:[8,12]},
  rows:['TTTTTTTTTTTTTTTTT','TTTTTTTTTTTTTTTTT','TTTTTTTTTTTTTTTTT','TTTTTT.....TTTTTT','TTTT....*....TTTT','TTT...........TTT','TTT.*.........TTT','TTT.........*.TTT','TTT...........TTT','TTTT..*......TTTT','TTTTT.......TTTTT','TTTTTT.....TTTTTT','TTTTTTT...TTTTTTT','TTTTTTT===TTTTTTT','TTTTTTT===TTTTTTT'],
  objects:[['fi_heap',7,4,{}],['fi_dogbed',11,4,{}],['fi_kitetree',4,4,{}],['mushroom_s',3,8,{solid:false}]],
  npcs:[{id:'fi_dog',name:'THE DOG',sprite:'dog',x:10,y:6,dir:'down',move:'look',label:'Dog',talk:s=>dog(s)}],
  exits:[{x:7,y:14,w:3,h:1,to:'mossywoods',at:'fi_treegap',dir:'down',fixed:true}],
  update:W=>roll(W),drawUnder(g){for(const b of YARD.L)lostAt(g,b.k,b.x,b.y,b.z,b.a);},
  drawOver(g){const f=YARD.fly,m=YARD.mouth;if(f)lostAt(g,f.k,f.x,f.y,f.z,f.a);if(m){const e=World.ent('fi_dog');if(e){const d=e.dir==='left'?-9:e.dir==='right'?9:0;lostAt(g,m,e.px+8+d,e.py+(e.dir==='up'?4:8)+wide(m)/2,-1,0,.8);}}}});
const LOOT=[['base',['It brings back a *ball*. It\'s not the same ball.','The dog doesn\'t see the problem.']],['shoe',['It brings back a *shoe*. You check your feet.','It\'s not one of yours.']],['red',null],['purse',null],['duck',['It brings back a *rubber duck*. It squeaks it four times before it lets go.']],['shoe','It brings back *the other shoe*. Now you have a pair! They\'re much too small.'],['sandwich',['It brings back half a *sandwich*.','No. It *shows* you half a sandwich. Then it eats it.']],['tennis',['It brings back *the same ball*. You both look very surprised.']]];
const dog=async s=>{const n=num('fi_fetch'),p=World.player,e=World.ent('fi_dog');if(!e)return;
  if(!n){await s.jump('fi_dog',2);Sfx('bounce',{r:1.4,v:.4});await s.read(['A *dog*. It puts a tennis ball on your foot.','It looks at you. It looks at the ball. It looks at *you*.']);}
  const c=await s.choose(null,n?'The dog is *ready*. The dog has never been so ready.':'Well?',['Throw it','Pet the dog','Keep the ball'],{cancel:1});
  if(c===2){await s.read('You put the ball in your pocket. The dog looks at your *pocket*.');await s.wait(50);await s.read('It keeps looking. You give the ball back.');return;}
  if(c===1){s.burst('fi_dog','heart',6);Sfx('heart');for(const b of YARD.L)if(Math.hypot(b.x-e.px-8,b.y-e.py-8)<44){b.vx=rnd(-2,2);b.vy=rnd(-1.5,1.5);b.vz=1.4;}await s.read('Good dog. Its tail goes so fast that it could knock something over.');return;}
  // throw: as far from you as it gets
  const T_=[[4,8],[12,5],[4,5],[11,9],[6,10],[12,7],[8,11]].filter(q=>World.free(q[0],q[1],e)&&Math.abs(q[0]-p.x)+Math.abs(q[1]-p.y)>3),[tx,ty]=T_[n%T_.length]||[8,8],x0=p.px+8,y0=p.py+10,x1=tx*TS+8,y1=ty*TS+12;
  s.face('player',[tx,ty][0]<p.x-1?'left':tx>p.x+1?'right':ty<p.y?'up':'down');p.vz=1.8;p.z=.01;Sfx('whoosh');const F=YARD.fly={k:'tennis',x:x0,y:y0,z:14,a:0};e.dir=dirTo(e.x,e.y,tx,ty);await s.wait(6);
  for(let i=1;i<=38;i++){const k=i/38;F.x=lerp(x0,x1,k);F.y=lerp(y0,y1,k);F.z=lerp(14,0,k)+Math.sin(k*Math.PI)*46;F.a+=.3;if(i===16){e.dir=dirTo(e.x,e.y,tx,ty);s.emote('fi_dog','!',20);}await s.wait(1);}YARD.fly=null;lie('tennis',x1,y1,{vx:(x1-x0)*.006,vy:(y1-y0)*.006,vz:1.4});Sfx('bounce');
  const back=[e.x,e.y];e.solid=false;await s.walk('fi_dog',[tx,ty],{speed:6});Sfx('rustle');for(const d of['left','right','up']){e.dir=d;await s.wait(9);}World.burst(e.px+8,e.py+8,'leaf',6,{c:'#5fae54'});
  const L=n<LOOT.length?LOOT[n]:pick([['golf','It brings back a *golf ball*. There is no golf in Mosswick.'],['tennis','It brings back a ball. It might be the right one. *Nobody knows anymore*.'],['duck','The *duck* again. The dog is very proud of the duck.'],['basket','It rolls a *basketball* back with its nose.']]);
  YARD.L.splice(YARD.L.findIndex(b=>b.k==='tennis'&&Math.hypot(b.x-x1,b.y-y1)<40),1);YARD.mouth=L[0];await s.walk('fi_dog',back,{speed:7});e.dir=dirTo(e.x,e.y,p.x,p.y);await s.wait(8);Sfx('pop');
  const drop=()=>{YARD.mouth=null;if(YARD.L.length<20)lie(L[0],lerp(e.px+8,p.px+8,.5)+rnd(-3,3),e.py+15,{vx:rnd(-.6,.6),vy:.5,vz:1});};
  setFlag('fi_fetch',n+1);
  if(L[0]==='red'){await s.read(['It brings back a *red ball*. Somebody wrote *BEN* on it.','You put it in your backpack, in case you meet a Ben.']);YARD.mouth=null;setFlag('fi_benball',1);}
  else if(L[0]==='purse'){await s.read(['It brings back an old *coin purse*. There\'s a note inside.','*"IF YOU FOUND THIS, YOU CAN KEEP IT. I AM NOT GOING IN THERE."*']);YARD.mouth=null;await s.money(120);}
  else if(L[0]==='sandwich'){await s.read(L[1][0]);Sfx('eat');YARD.mouth=null;World.burst(e.px+8,e.py+8,'dust',6,{c:'#e8c080'});await s.wait(20);await s.read(L[1][1]);}
  else{if(L[0]==='duck')for(let i=0;i<4;i++){Sfx('squeak',{r:1.4});await s.wait(14);}drop();await s.read(L[1]);}
  e.solid=true;await s.found('fi_lostballs');};
defFind('fi_lostballs',{map:'fi_lostballs',at:[10,6],times:2,name:'WHERE THE BALLS GO',note:'There\'s a gap in the trees behind the pond in Mossy Woods. Every ball that ever flew over the trees is in there. So is a dog.',pic:art('yardpic',34,34,p=>{for(const[k,x,y]of[['basket',10,22],['soccer',22,22],['tennis',16,12],['beach',26,12],['tennis',5,13]])p.stamp(P_(ballArt(k,1)),x-8,y-8);})});
// The boy in the village who wants to know. He never says where, because he has no idea.
const benTalk=async s=>{const r=num('fi_benball');
  if(r===1){await s.jump('fi_ben',3);await s.say('fi_ben',['My *BALL!* You found my *BALL!*','Watch *THIS!*']);setFlag('fi_benball',2);await kick(s);await s.emote('fi_ben','...',60);await s.say('fi_ben','...It went over the trees.');return;}
  if(r===2)return s.say('fi_ben',pick(['I kicked it *really* far, though. Did you see?','I\'m saving up for a new one. I\'m going to kick it *so* hard.']));
  if(foundIt('fi_lostballs')){await s.say('fi_ben','A *dog* has them? All of them?');const c=await s.choose('fi_ben','Is it a *good* dog?',['A very good dog','It cheats'],{cancel:0});return s.say('fi_ben',c?'Good. I *like* that dog.':'Oh. Then that\'s okay.');}
  await s.say('fi_ben',['I kicked my ball over the trees. It didn\'t come back.','They *never* come back. Where do they all *go?*']);};
const kick=async s=>{const b=World.ent('fi_ben'),c=World.cam,x=b.px+14,y=b.py+12;Sfx('hit');b.dir='right';let k=0;Happen.show({life:1e9,draw(g){const q=k/70,z=1-q*.55;lostAt(g,'red',x-c.x+q*78,y-c.y-Math.sin(q*.8*Math.PI)*58-q*34,-1,q*20,z);}});
  for(;k<70;k++){if(k===30)Sfx('fall',{r:1.4,v:.6});await s.wait(1);}Happen.sky=null;Sfx('rustle');await s.wait(40);};

// ═════════ 6. ONE STICK TOO MANY ═════════
const pileArt=(k,f)=>art('pile'+k+f,40,36,p=>{const cs=['#a87048','#8a5c40','#b8845c','#9a6844'];let n=0;for(const[y,x0,c]of[[29,5,5],[24,8,4],[19,11,3]])for(let i=c-1;i>=0;i--){const r=ramp(cs[(n++*3)%4]),x=x0+i*5;p.limb([[x+3,y-2],[x+8,y-4]],2.2,2,r);p.line(x+3,y-4,x+8,y-6,r[4]);p.ell(x+2,y-1,2.6,2.6,r[0]);p.ell(x+2,y-1,1.8,1.8,WOOD[3]);p.set(x+2,y-1,WOOD[1]);p.set(x+1,y-2,WOOD[4]);}
  p.outline();{const x=29,y=24;p.rect(x,y,8,6,PAPER[3]);p.rect(x,y,8,1,PAPER[4]);p.rect(x+1,y+2,1,3,'#5a4a58');p.rect(x+3,y+2,2,1,'#5a4a58');p.rect(x+4,y+3,1,1,'#5a4a58');p.rect(x+3,y+4,3,1,'#5a4a58');p.rect(x-1,y,1,6,INK_);p.rect(x+8,y,1,6,INK_);p.rect(x,y-1,8,1,INK_);p.rect(x,y+6,8,1,INK_);}
  if(k){const q=new Px(40,36),r=ramp('#9a9048');q.limb([[8,14+f],[18,13],[32,11-f]],1.3,1.1,r);q.ball(33.5,10-f,1.8,1.5,r);q.line(35,9-f,39,6,r[1]);q.line(35,10-f,39,10,r[1]);for(const[x,y]of[[13,13],[20,12],[28,11]]){q.line(x,y,x-3,y-4,r[1]);q.line(x-3,y-4,x-4,y+4,r[1]);q.line(x,y,x+3,y+5,r[1]);}q.outline();q.set(34,9-f,f?r[1]:INK_);p.stamp(q,0,0);}
  shade(p,20,31,18,2.4);});
defObj('fi_sticks',{w:2,h:1,size:[40,34],label:'Look',talk:s=>sticks(s),draw(g,x,y,t){const c=t%230;g.drawImage(pileArt(flag('fi_stick')?0:1,c<10||c>20&&c<28?1:0)(),x-4,y-33);}});
const sticks=async s=>{if(flag('fi_stick'))return s.read('Twelve sticks. You count them *twice*, just to be sure.');
  await s.read(['A pile of firewood. A tag says *"12 STICKS. I COUNTED. - MARGO"*.','You count them, too. There are *thirteen*.']);
  for(let i=0;i<4;i++){const c=await s.choose(null,'One of these is not a stick.',['The bent one','The mossy one','The one that is holding its breath','Leave them alone'],{cancel:3});if(c===3)return;
    if(c===0){Sfx('tick');await s.read('You poke it. It\'s a *stick*.');continue;}if(c===1){Sfx('tick');await s.read('You poke it. It\'s a stick with *moss* on it. The stick next to it looks relieved.');continue;}
    Sfx('gust',{r:1.6,v:.5});World.burst(42*TS+6,15*TS-6,'puff',3);await s.wait(24);await s.read('You wait. And wait. Then it breathes *out*.');Sfx('spot');await s.wait(10);
    if(!lead())return s.read('It looks at you. You look at it. Your bugs are too *tired* for this. You both pretend you didn\'t see anything.');
    const r=await s.wild('stickbug',8,{first:true,bg:'forest'});if(r!=='caught'&&r!=='win')return s.read('It climbs back onto the pile and holds its breath again.');
    put('fi_stick',1);await s.read(r==='caught'?'Now there are twelve. Margo was *right*.':'It walks off and stands next to a tree. It does a pretty good *branch*.');await s.found('fi_sticks');return;}};
defFind('fi_sticks',{map:'mossywoods',at:[41,15],name:'ONE STICK TOO MANY',note:'Margo\'s wood pile had thirteen sticks. It was supposed to have twelve. The extra one was holding its breath.',pic:'bug:stickbug'});

// ═════════ 7. THE PUDDLE ═════════
// Light on it, wind on it, and it is always the middle of the night in there.
defObj('fi_puddle',{w:2,h:1,size:[38,24],flat:true,frames:4,fps:3,label:'Look',talk:s=>puddle(s),art(p,o,sd,f){const M=ramp('#7a5c40');p.poly([[2,13],[5,7],[13,4],[24,4],[33,7],[36,12],[33,18],[24,21],[12,21],[4,18]],M[2]);p.poly([[3,12],[6,7],[13,5],[24,5],[32,8],[34,12]],M[3]);p.outline();
  p.poly([[5,13],[8,8],[14,6],[24,6],[31,8],[33,13],[30,17],[23,19],[13,19],[7,17]],'#101a48');p.poly([[8,14],[11,10],[16,8],[24,8],[29,11],[28,15],[22,17],[14,17]],'#1c2c6c');p.poly([[13,14],[17,11],[24,11],[26,14],[21,16]],'#2c3f88');
  p.ell(26,10,2.4,2.2,'#fff4c0');p.ell(27.4,9.4,1.8,1.7,'#1c2c6c');const S=[[10,12],[14,8],[18,14],[21,9],[12,16],[24,15],[17,10],[30,13]];S.forEach(([x,y],i)=>{const b=(i+f)%4;if(b<3)p.set(x,y,b?'#a8c0f0':'#ffffff');if(!b&&i%3===0){p.set(x-1,y,'#7088d0');p.set(x+1,y,'#7088d0');}});}});
const puddle=async s=>{if(await s.choose(null,'A puddle. It\'s the middle of the *night* in there.',['Look closer','Walk on'],{cancel:1}))return;await s.fadeOut(12);const p=s.scene('fi_sky');s.fadeIn(24);await p;await s.fadeIn(14);
  const first=!foundIt('fi_puddle');await s.read(first?['You look up. The sky is *blue*. There\'s one cloud.','You look down. *Stars*.']:'You look up. It\'s still daytime up here.');await s.found('fi_puddle');};
const mud=art('mud',240,216,p=>{const M=ramp('#6a4c34'),L=ramp('#4c8c48');for(let y=0;y<216;y++)for(let x=0;x<240;x++){const a=Math.atan2(y-108,x-120),w=1+Math.sin(a*3+1)*.03+Math.sin(a*7)*.018,d=Math.hypot((x-120)/108,(y-104)/92)/w;if(d<1)continue;p.set(x,y,d<1.02?M[4]:d<1.05?M[3]:d<1.1?M[2]:d<1.2?(vnoise(x*.12,y*.12,3)>.6?M[2]:M[1]):vnoise(x*.09,y*.09,5)>.45?L[1]:L[0]);}
  const r=seeded(7);for(let i=0;i<90;i++){const a=r()*6.283,k=1.12+r()*.3,x=120+Math.cos(a)*108*k,y=106+Math.sin(a)*94*k;for(let j=0;j<3;j++)p.line(x+j*2-2,y+4,x+j*3-3+r()*2,y-3-r()*4,L[1+Math.floor(r()*3)]);}
  for(const[x,y,s]of[[22,60,6],[214,150,7],[36,176,5],[196,34,5],[60,204,4]]){p.ball(x,y,s,s*.7,ramp('#8a8898'));p.line(x-s+1,y+s*.7,x+s-1,y+s*.7,'#1c142060');}});
// somebody very big and very quiet: two wings, painted once, and a furry body
const bigWing=art('bigwing',66,96,p=>{const r=seeded(4),D='#1a2a6c',M='#263c8a',E='#3a55ac';p.poly([[2,44],[10,22],[26,8],[46,2],[62,4],[64,14],[58,30],[46,44],[30,52],[10,54]],M);p.poly([[4,50],[22,52],[40,52],[52,60],[54,74],[44,88],[30,92],[18,82],[8,66]],D);p.clip();for(let i=0;i<7;i++)p.curve(4,46,20+i*6,30-i*3,58-i*3,8+i*7,E,1);for(let i=0;i<5;i++)p.curve(6,56,20+i*5,64+i*2,50-i*6,66+i*6,'#2a4090',1);
  for(const[x,y,q]of[[40,22,7],[34,70,6]]){p.ell(x,y,q,q,'#5c78cc');p.ell(x,y,q-2,q-2,'#101a48');p.ell(x-1,y-1,2,2,'#fff4c0');}for(let i=0;i<70;i++){const x=r()*64|0,y=r()*94|0;if(p.get(x,y))p.set(x,y,r()<.35?'#ffffff':'#90a4ec');}p.unclip();
  for(let i=0;i<=26;i++){const u=i/26,x=lerp(46,60,u)+Math.sin(u*9)*1.2,y=lerp(3,28,u);p.set(x,y,'#c8d4ff');}});
const bigBody=art('bigbody',30,74,p=>{const c='#22357c',e='#4460b4';p.curve(13,18,6,8,1,3,e,1);p.curve(17,18,24,8,29,3,e,1);for(let i=0;i<6;i++){p.line(3+i*1.8,5+i*1.8,1+i*2,8+i*2,e);p.line(27-i*1.8,5+i*1.8,29-i*2,8+i*2,e);}p.ell(15,20,6,5,c);p.ell(15,34,9,13,c);p.ell(15,54,6,16,'#1a2a6c');for(let i=0;i<40;i++){const a=i/40*6.283;p.line(15+Math.cos(a)*7,34+Math.sin(a)*11,15+Math.cos(a)*10.5,34+Math.sin(a)*14.5,i%2?e:c);}for(let y=44;y<68;y+=5)p.line(11,y,19,y,e);p.ell(11,18,2,2.4,'#fff4c0');p.ell(19,18,2,2.4,'#fff4c0');p.set(11,18,'#101a48');p.set(19,18,'#101a48');const r=seeded(9);for(let i=0;i<26;i++){const x=8+r()*14|0,y=20+r()*46|0;if(p.get(x,y))p.set(x,y,r()<.4?'#ffffff':'#90a4ec');}});
// the sky itself: dark at the top, lighter below, with a band of star dust from one corner to the other
const nightSky=art('nightsky',240,216,p=>{const N=['#080d2c','#0a1034','#0c143e','#0f1a4c','#13205a','#172868','#1c3076','#223a84'],B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<216;y++)for(let x=0;x<240;x++){const b=(B[(y&3)*4+(x&3)]+.5)/16-.5,u=(x*.555+(190-y)*-.832+0)/1,d=(x*160+(y-190)*240)/288,k=Math.exp(-(d*d)/900)*(.35+vnoise(x*.045,y*.045,9)*1.1)*(d>-3&&d<5&&vnoise(x*.08,y*.08,4)>.55?.35:1);p.set(x,y,N[clamp(Math.floor(y/216*4.6+k*3.4+b*1.1),0,7)]);if(k>.55&&hash2(x,y,77)<.012+k*.02)p.set(x,y,hash2(x,y,5)<.4?'#a8b8f0':'#6478c8');}});
const moon=art('moon',38,38,p=>{p.ell(18.5,18.5,17,17,'#fff8d4');p.clip();p.ell(26,27,17,17,'#f0e0a4');p.ell(16,15.5,16.4,16.4,'#fff8d4');for(const[x,y,a]of[[12,11,3.6],[22,8,2.2],[9,21,2.4],[20,20,4.4],[27,16,2],[15,29,2.6],[26,27,2.6]]){p.ell(x,y,a,a*.86,'#f0e2ac');p.ell(x+.6,y+.6,a-1,a*.86-1,'#e6d494');}p.unclip();});
const SKYSTARS=(()=>{const r=seeded(11),L=[];for(let i=0;i<190;i++){const band=i>90,u=r(),v=r();L.push([band?u*240:u*240,band?190-u*160+(v-.5)*46+(r()-.5)*20:v*216,r()<.12?2:r()<.4?1:0,r()*200|0,['#ffffff','#ffffff','#c8d8ff','#fff0c0','#ffd0d8'][r()*5|0]]);}return L;})();
Scenes.register('fi_sky',{
  enter(){this.rip=[];this.x=120;this.y=112;this.fall=[];this.idle=0;const q=Chars.preview(G.gear),f=makeCanvas(q.width,q.height),g=f.getContext('2d');g.drawImage(q,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#070b26';g.fillRect(0,0,q.width,q.height);this.face=f;const b=lead();this.pal=b&&BugArt.get(b.id,{sil:'#070b26',frame:0});},
  touch(x,y){this.rip.push({x,y,t:0});if(this.rip.length>6)this.rip.shift();Sfx('drip',{r:rnd(.8,1.3)});if(chance(.4))this.fall.push({x:rnd(60,190),y:rnd(20,70),t:0});},
  update(){for(const r of this.rip)r.t++;this.rip=this.rip.filter(r=>r.t<130);for(const f of this.fall)f.t++;this.fall=this.fall.filter(f=>f.t<34);if(this.t%5===0&&this.t<4)this.touch(120,100);
    for(const d of DIRN)if(Input.held(d)){this.x=clamp(this.x+DIRS[d][0]*1.6,24,216);this.y=clamp(this.y+DIRS[d][1]*1.6,24,192);}
    if(Input.tap){if(Input.tap.y<GH-28){this.x=Input.tap.x/2;this.y=Input.tap.y/2;this.touch(this.x,this.y);}Input.tap=null;}
    if(Input.pressed('a'))this.touch(this.x,this.y);if(this.t===300)Sfx('gust',{r:.6,v:.35});if(Input.pressed('b')||Test.fast&&this.t>5){Sfx('back');Scenes.pop();}},
  /** How far the rings have pushed the picture at x,y */
  push(x,y){let a=0,b=0;for(const r of this.rip){const dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy)||1,q=d-r.t*1.25;if(q<-22||q>8)continue;const w=Math.sin(q*.55)*4*(1-r.t/130);a+=dx/d*w;b+=dy/d*w*.8;}return[a,b];},
  draw(){X.save();X.scale(2,2);const t=this.t,bg=nightSky();X.drawImage(bg,0,0);if(this.rip.length)for(let j=0;j<216;j+=8)for(let i=0;i<240;i+=8){const[a,b]=this.push(i+4,j+4);if(a||b)X.drawImage(bg,i,j,8,8,i+a,j+b,8,8);}
    for(const[x,y,z,s,c]of SKYSTARS){const k=(t+s)%200;if(k<14&&z<2)continue;const[a,b]=this.push(x,y),u=Math.round((x+a)*2)/2,v=Math.round((y+b)*2)/2;X.fillStyle=z?c:'#6a80c8';X.fillRect(u,v,1,1);if(z===2){X.fillStyle=k<100?'#8098e0':'#5468b0';X.fillRect(u-1,v,1,1);X.fillRect(u+1,v,1,1);X.fillRect(u,v-1,1,1);X.fillRect(u,v+1,1,1);}}
    // the moon, one row at a time, so it wobbles
    const mo=moon();for(let y=0;y<38;y++){const[a]=this.push(166,40+y);X.drawImage(mo,0,y,38,1,147+a,40+y,38,1);}
    // something very big, in no hurry at all
const q=t-260;if(q>0&&q%1900<760){const u=(q%1900)/760,cx=lerp(-70,310,u),cy=128-u*74+Math.sin(q*.02)*10,fl=.62+.38*Math.sin(q*.05),[pa,pb]=this.push(cx,cy),w=bigWing();X.save();X.translate(cx+pa*.6,cy+pb*.6-fl*4);X.rotate(.5);X.globalAlpha=.94;for(const d of[-1,1]){X.save();X.scale(d*fl,1);X.rotate((1-fl)*-.24);X.drawImage(w,3,-50);X.restore();}X.drawImage(bigBody(),-15,-40);X.restore();}
    for(const f of this.fall){for(let i=0;i<10;i++){X.globalAlpha=(1-i/10)*(1-f.t/34);X.fillStyle=i<2?'#fff':'#f8e890';X.fillRect(f.x-f.t*2.4+i*2.4,f.y+f.t*1.1-i*1.1,i<2?2:1,1);}}X.globalAlpha=1;
    // you, leaning over
    const br=Math.sin(t*.03)*1.2,fc=this.face,fw=fc.width;for(let y=0;y<fc.height-26;y++){const[a]=this.push(104,132+y*2);X.drawImage(fc,0,y,fw,1,104-fw+a,132+y*2+br,fw*2,2);}
    if(this.pal){const[a]=this.push(170,176);X.drawImage(this.pal,142+a,146-br,56,56);}
    for(const r of this.rip){X.globalAlpha=(1-r.t/130)*.55;X.strokeStyle='#a8c4ff';X.lineWidth=1;for(const d of[0,9]){const R=r.t*1.25-d;if(R>1){X.beginPath();X.ellipse(r.x,r.y,R,R*.8,0,0,7);X.stroke();}}}X.globalAlpha=1;
    X.drawImage(mud(),0,0);const c=Math.sin(t*.12)*1.2;X.strokeStyle='#ffffffc0';X.lineWidth=1;X.beginPath();X.ellipse(this.x,this.y,5+c,4+c*.8,0,0,7);X.stroke();X.restore();UI.footer([['a','Touch the water'],['b','Back']]);},
});
defFind('fi_puddle',{map:'mossywoods',at:[8,40],name:'THE NIGHT PUDDLE',note:'A puddle in the woods where it is always night. You saw the moon in there, and a lot of stars, and a moth as big as a house.',pic:art('nightpic',38,38,p=>{for(let y=0;y<38;y++)p.rect(0,y,38,1,['#0c1440','#101a4c','#152258','#1a2a66'][y/10|0]);p.ell(26,11,6,6,'#fff6cc');p.ell(28.5,9.5,5,5,'#0e1746');const r=seeded(3);for(let i=0;i<40;i++)p.set(r()*38|0,r()*38|0,r()<.4?'#fff':'#7890e0');p.at(-60,4);p.at(0,0);})});

// ═════════ 8. PLEASE DO NOT PRESS ═════════
const DIG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
const BTN={d:0,show:null};
const btnArt=d=>art('btn'+d,22,46,p=>{const M=ramp('#b8b0c8'),W=ramp('#7a5438');p.grect(5,26,12,16,W,{horiz:true});p.rect(4,41,14,3,W[1]);p.rect(4,41,14,1,W[3]);p.rect(3,23,16,4,M[2]);p.rect(3,23,16,1,M[4]);p.rect(3,26,16,1,M[1]);p.ell(11,22,5.4,1.8,M[1]);if(d){p.ell(11,21.5,4.4,1.8,RED[2]);p.ell(11,21,3.4,1,RED[3]);}else{p.ball(11,20,4.6,3.6,RED);p.rect(8,18,2,1,'#ffffff');}p.outline();
  p.rect(10,10,2,8,M[1]);p.rect(1,1,20,12,INK_);p.rect(2,2,18,10,PAPER[3]);p.rect(2,2,18,1,PAPER[4]);p.rect(3,4,16,7,'#201828');shade(p,11,43,8,1.6);});
const often=art('often',24,10,p=>{p.rect(1,1,22,8,'#f8e070');p.rect(1,1,22,1,'#fff4b0');p.sprite(3,3,['###.###.###.###.#.#','#.#.##...#..##..###','#.#.#....#..#...###','###.#....#..###.#.#'],{'#':'#4a3820'});p.outline();});
const pressDays=()=>num('fi_btn')?Math.floor((G.stats.steps-num('fi_btnAt'))/600):1204;
defObj('fi_button',{w:1,h:1,size:[22,46],label:'Look',talk:s=>button(s),draw(g,x,y,t){g.drawImage(btnArt(BTN.d)(),x-3,y-45);if(num('fi_btn')>3){g.drawImage(often(),x-4,y-43+Math.round(Math.sin(t*.04)*.4));return;}
  const v=String(BTN.show===null?pressDays():BTN.show),w=v.length*4-1;g.fillStyle='#f06858';[...v].forEach((c,i)=>{const b=DIG[+c];for(let k=0;k<15;k++)if(b[k]==='1')g.fillRect(x+8-Math.floor(w/2)+i*4+k%3,y-40+(k/3|0),1,1);});}});
const button=async s=>{const n=num('fi_btn');
  if(await s.choose(null,n>3?'The button. Somebody has stuck a yellow note over the counter. It says *"OFTEN"*.':n?`*"PLEASE DO NOT PRESS."* The counter says *${pressDays()}*. That was you.`:['*EXHIBIT E: A BUTTON.* A sign says *"PLEASE DO NOT PRESS."*','There\'s a counter on it. *DAYS SINCE SOMEBODY PRESSED IT: 1204.*'],['Press it','Do not press it'],{cancel:1})){if(!n)await s.read('You don\'t press it. Nobody will ever know how hard that was.');return;}
  BTN.d=1;Sfx('click');Sfx('knock',{r:.6,v:.3});await s.wait(10);
  if(n>3){await s.wait(10);BTN.d=0;await s.read('*Click.* It\'s a good button.');return;}
  const from=pressDays();for(let i=1;i<=(from?44:4);i++){BTN.show=Math.round(lerp(from,0,ease.out(i/44)));if(i%3===0)Sfx('tick',{r:1.4,v:.5});await s.wait(1);}BTN.show=0;BTN.d=0;setFlag('fi_btn',n+1);setFlag('fi_btnAt',G.stats.steps);BTN.show=null;Sfx('ding',{r:.7});await s.wait(14);
  const all=World.ents.filter(e=>e.kind==='npc'&&!e.moving);if(!n){for(const e of all){e.dir=dirTo(e.x,e.y,World.player.x,World.player.y);e.emote={k:'!',t:50};}Sfx('emote');await s.wait(60);await s.read(['The counter goes back to *0*. Everybody looks at you.','It doesn\'t do anything else. That was the *whole button*.']);await s.found('fi_button');}
  else await s.read(n===1?'It goes from 0 to *0*. Somebody behind you sighs.':n===2?'*Click.* The counter is starting to look tired.':'*Click.* Somebody walks up, sticks a *note* over the counter, and leaves again without a word.');};
defFind('fi_button',{map:'museum',at:[1,8],name:'PLEASE DO NOT PRESS',note:'Nobody had pressed the button for 1204 days. Then you came in.',pic:art('btnpic',26,26,p=>{p.stamp(P_(btnArt(0)),2,-8);})});

// ═════════ 9. A PLAY BY THE WORMS ═════════
const stageArt=f=>art('stage'+f,30,34,p=>{const C=ramp('#c83848'),W=ramp('#b07840'),T_=ramp('#8a5c3c');p.grect(1,26,28,3,T_);for(const x of[3,24])p.rect(x,29,3,4,T_[1]);p.grect(2,7,26,19,W);p.rect(5,10,20,15,'#301828');for(let i=0;i<10;i++)p.rect(5+i*2,10,2,14-(i%2),C[i%2?1:2+(i%4===0?1:0)]);
  p.poly([[2,7],[15,1],[27,7]],W[3]);p.rect(2,7,26,1,W[1]);p.ball(15,4.6,1.8,1.4,YE);for(let i=0;i<6;i++)p.ell(6.5+i*3.4,10.6,1.8,1.8,C[3]);p.rect(5,24,20,2,W[1]);p.rect(5,24,20,1,W[4]);p.outline();
  if(f){p.limb([[15,24],[15,19]],1.6,1.5,ramp('#e89090'));p.set(14,19,INK_);p.set(16,19,INK_);p.rect(13,16,5,1,'#f8d040');for(const x of[13,15,17])p.set(x,15,'#f8d040');}
  shade(p,15,32,14,1.4);});
defObj('fi_wormstage',{w:1,h:1,size:[30,34],label:'Watch',talk:s=>play(s),draw(g,x,y,t){const c=t%300;g.drawImage(stageArt(c<50?1:0)(),x-5,y-33);}});
const PLAY={cur:0,l:0,r:0,mid:0,dance:0,bow:0};
const seg=art('seg',16,16,p=>{p.ball(7.5,7.5,6,6,ramp('#e08888'));}),segB=art('segb',16,16,p=>{p.ball(7.5,7.5,6,6,ramp('#c86878'));});
const wormHead=king=>art('whead'+king,34,38,p=>{const r=ramp('#e89494');p.ball(16,25,9,9,r);p.ball(13,29,4,2.4,'#f0b0a8');for(const x of[12,20]){p.ell(x,23,2.4,3,'#fff');p.rect(x,23,2,3,INK_);p.set(x,23,'#fff');}p.curve(13,30,16,32,19,30,'#8a3848');if(king){p.poly([[7,17],[6,8],[11,12],[16,5],[21,12],[26,8],[25,17]],YE[3]);p.rect(7,15,19,3,YE[2]);p.rect(7,17,19,1,YE[1]);p.ball(16,13,1.6,1.6,RED);p.set(10,15,'#58b0f0');p.set(22,15,'#58b0f0');}
  else{const b=ramp('#f080c0');p.poly([[16,14],[5,7],[6,19]],b[2]);p.poly([[16,14],[27,7],[26,19]],b[3]);p.ball(16,13.6,2.6,2.6,b);for(const x of[10,22]){p.line(x-2,20,x-3,18,INK_);p.line(x+1,19,x+1,17,INK_);}p.ell(9.5,28,1.6,1,'#f07090');p.ell(23,28,1.6,1,'#f07090');}p.outline();});
const setArt=art('set',150,96,p=>{for(let y=0;y<96;y++)p.rect(0,y,150,1,y<24?'#9cd0e8':y<48?'#b0dcec':'#c8e8ec');const S=ramp('#f8d048');p.ball(24,20,10,10,S);for(let i=0;i<10;i++){const a=i*.628;p.line(24+Math.cos(a)*13,20+Math.sin(a)*13,24+Math.cos(a)*17,20+Math.sin(a)*17,S[2]);}p.set(20,18,INK_);p.set(28,18,INK_);p.curve(20,23,24,27,28,23,INK_);
  const K=ramp('#b8a8c0');p.grect(92,34,44,50,K);for(const x of[86,130]){p.grect(x,24,14,60,K,{horiz:true});p.poly([[x-2,24],[x+7,8],[x+16,24]],RED[2]);p.poly([[x-2,24],[x+7,8],[x+7,24]],RED[3]);p.rect(x+5,34,4,7,'#4a3858');}for(let i=0;i<5;i++)p.rect(101+i*6,30,4,5,K[3]);p.ell(114,66,7,9,'#5a4058');p.rect(107,66,15,18,'#5a4058');p.line(114,8,114,8,INK_);
  p.outline();for(const[x,w]of[[52,20],[66,14]]){p.ell(x,16,w/2,4,'#ffffff');p.ell(x-3,13,w/3,3.4,'#ffffff');}});
Scenes.register('fi_play',{enter(){Object.assign(PLAY,{cur:0,l:0,r:0,mid:0,dance:0,bow:0,face:0});},update(){},
  draw(){const t=UI.t,P=PLAY,dn=P.dance;X.fillStyle='#2a1a30';X.fillRect(0,0,GW,GH);for(let i=0;i<8;i++){X.fillStyle=i%2?'#301e38':'#342240';X.fillRect(i*60,0,60,GH);}X.save();X.scale(2,2);
    // the box, the painted world, the dirt
    X.fillStyle='#5a3820';X.fillRect(36,18,168,126);X.fillStyle='#8a5c34';X.fillRect(38,20,164,122);X.drawImage(setArt(),45,30);X.fillStyle='#5a3a28';X.fillRect(45,118,150,20);X.fillStyle='#7a5038';X.fillRect(45,118,150,3);X.fillStyle='#4a2e20';for(let i=0;i<16;i++)X.fillRect(48+i*9.3,125+(i*7)%9,3,1);
    const wob=dn?Math.sin(t*.16)*7*dn:0,hop=dn?Math.abs(Math.sin(t*.16))*6*dn:0,lx=86+wob+P.face*10,rx=154+wob-P.face*10,ly=124-P.l*48-hop-Math.sin(t*.05)*1.2,ry=124-P.r*48-hop-Math.sin(t*.05+2)*1.2,bow=P.bow*14;
    X.save();X.beginPath();X.rect(45,20,150,104);X.clip();
    if(P.mid>0){for(let i=0;i<=26;i++){const u=i/26,x=lerp(86,154,u),y=128-Math.sin(u*Math.PI)*34*P.mid-hop*.5;X.drawImage((i%5?seg:segB)(),x-8,y-8);}}
    const body=(x0,x1,y)=>{const n=14;for(let i=0;i<=n;i++){const u=i/n;X.drawImage((i%4===3?segB:seg)(),lerp(x0,x1,Math.pow(u,1.4))-8+Math.sin(t*.05+u*3)*.8,lerp(130,y,u)-8);}};
    if(P.l>0){body(86,lx,ly);X.drawImage(wormHead(1)(),lx-16+P.face*2,ly-27+bow);}if(P.r>0){body(154,rx,ry);X.drawImage(wormHead(0)(),rx-16-P.face*2,ry-27+bow);}X.restore();
    for(let i=0;i<8;i++){X.fillStyle='#6a4630';X.beginPath();X.arc(50+i*20,119+(i%2),4,Math.PI,0);X.fill();}
    // curtains
    const w=lerp(76,14,P.cur);for(const sd of[0,1])for(let i=0;i<7;i++){const a=w/7;X.fillStyle=['#a82c40','#d04050','#b83448'][i%3];const x=sd?195-(i+1)*a:45+i*a;X.fillRect(Math.floor(x),24,Math.ceil(a)+.5,114);}
    for(let i=0;i<10;i++){X.fillStyle=i%2?'#c83c4c':'#e05060';X.beginPath();X.arc(52+i*15.2,28,8.6,0,Math.PI);X.fill();}X.fillStyle='#e8c050';X.fillRect(38,18,164,6);X.fillStyle='#fff0a0';X.fillRect(38,18,164,1);X.fillStyle='#a07828';X.fillRect(38,23,164,1);
    // the front row
    [['ladybug',44],['worm',84],['cricket',126],['ladybug',168]].forEach(([id,x],i)=>{const im=BugArt.mini(id,'up',Math.floor((t+i*13)/20)%2,{});X.drawImage(im,x,140-(P.clap?Math.abs(Math.sin(t*.25+i))*5:0),im.width*1.75,im.height*1.75);});X.restore();},
});
const play=async s=>{if(await s.choose(null,foundIt('fi_play')?'A *very* small theater. The sign says *"NEXT SHOW: NOW"*.':['A *very* small theater, made out of a shoebox.','A sign says *"A PLAY BY THE WORMS. NEXT SHOW: NOW."*'],['Sit down','Not now'],{cancel:1}))return;
  await s.fadeOut(12);const done=s.scene('fi_play'),P=PLAY,go=async(k,to,n)=>{const a=P[k];for(let i=1;i<=n;i++){P[k]=lerp(a,to,ease.inOut(i/n));await s.wait(1);}},K={name:'THE KING',pic:null},R={name:'THE PRINCESS',pic:null};await s.fadeIn(16);
  await s.say(null,'*THE KING AND THE PRINCESS.* A love story.',{});Sfx('whoosh',{r:.7});await go('cur',1,40);Sfx('dig');await go('l',1,24);await s.say(null,'I am the *king!* I live here all alone.',K);
  Sfx('dig');await go('r',1,24);await s.say(null,'I am the *princess!* I live here all alone, too.',R);await go('face',1,24);await s.say(null,'Have we met? You look *familiar*.',K);await s.say(null,'So do *you!* Let\'s dance!',R);await go('face',0,12);
  Sfx('song');P.dance=1;await s.wait(60);Sfx('dig');await go('mid',1,40);P.dance=0;Sfx('spot');await s.wait(40);await s.say(null,'Uh-oh.',K);await s.read(['It\'s all *one worm*. It was playing both parts.','One part at each end.']);
  await go('bow',1,14);await go('bow',0,14);await s.say(null,'*THE END!*',K);await s.say(null,'*THE OTHER END!*',R);P.clap=1;Sfx('applause');go('cur',0,50);await s.wait(80);P.clap=0;await s.fadeOut(12);Scenes.pop();await done;await s.fadeIn(14);await s.found('fi_play');};
defFind('fi_play',{map:'school',at:[2,10],name:'A PLAY BY THE WORMS',note:'One worm played the king and the princess. The king was one end and the princess was the other. You clapped for both.',pic:art('playpic',34,34,p=>{p.rect(0,0,34,34,'#b0dcec');p.stamp(P_(wormHead(1)),0,-2);p.limb([[16,30],[16,40]],7,7,ramp('#e08888'));})});

// ═════════ 10. WARM BREAD ═════════
const breadArt=f=>art('bread'+f,26,50,p=>{const W=ramp('#a8743c'),L=ramp('#d89848');p.grect(2,6,22,41,ramp('#7a4e30'),{horiz:true});p.rect(4,8,18,37,'#4a2e24');for(const y of[19,32,45]){p.rect(2,y,22,3,W[3]);p.rect(2,y,22,1,W[4]);p.rect(2,y+2,22,1,W[1]);}p.rect(1,4,24,3,W[3]);p.rect(1,4,24,1,W[4]);p.outline();
  const loaf=(x,y)=>{const q=new Px(12,10);q.ball(5.5,5,4.6,3.6,L);for(const i of[3,5,7])q.line(i,2,i+1,5,'#f8dca0');q.outline();p.stamp(q,x,y);};loaf(2,10);loaf(12,10);loaf(2,36);loaf(12,36);loaf(7,33);
  // and then this one
  if(f>8){shade(p,13,47,11,1.8);return;}const q=new Px(26,14),c=ramp('#e09c4c');q.ball(12,8,8,4.4,c);q.ball(6,6.6,4,3.6,c);q.poly([[2,5],[2,0],[6,3]],c[2]);q.poly([[6,4],[f&1?10:9,f&1?1:0],[10,5]],c[1]);for(const i of[11,14,17])q.line(i,4,i+1,7,'#fbe4b4');q.curve(18,11,22,12,22,f>1?6:9,c[2],2);q.rect(3,7,2,1,INK_);q.rect(7,7,2,1,INK_);q.set(5,8,'#f08080');q.outline();p.stamp(q,1,19);
  p.rect(5,34,1,1,INK_);shade(p,13,47,11,1.8);});
// what happens when you try to pick it up
const longCat=n=>art('longcat'+n,60,30,p=>{const c=ramp('#e09c4c'),L=8+n*4,d=n*.9;p.curve(4,14,0,8,3,3,c[2],2);p.limb([[7,13],[7+L*.5,13+d*.8],[7+L,11+d]],4,3.4,c);for(let x=11;x<6+L;x+=4){const y=9+d*(x-7)/L+(n>3?1:0);p.line(x,y,x+1,y+4,'#fbe4b4');}p.limb([[6,15],[5,19]],1.4,1.2,c);p.limb([[10,16],[10,19]],1.4,1.2,c);
  const x=9+L;p.ball(x,8+d,4.4,3.8,c);p.poly([[x-4,6+d],[x-4,1+d],[x,4+d]],c[2]);p.poly([[x,4+d],[x+4,1+d],[x+4,6+d]],c[1]);p.limb([[x-1,12+d],[x+4,13+d]],1.2,1,c);p.rect(x-3,8+d,2,1,INK_);p.rect(x+1,8+d,2,1,INK_);p.set(x,9+d,'#f08080');p.outline();});
const CAT={n:-1};
const breadTag=k=>art('btag'+k,14,9,p=>{p.rect(1,1,12,7,k?'#f06858':PAPER[3]);if(k)p.rect(3,4,8,1,'#fff');else{p.rect(3,3,1,3,'#5a4a58');p.rect(5,3,3,3,'#5a4a58');p.set(6,4,PAPER[3]);p.rect(9,4,2,1,'#a89898');}p.outline();});
defObj('fi_breadcat',{w:1,h:1,size:[26,50],label:'Look',talk:s=>bread(s),draw(g,x,y,t){const c=t%190,f=(c<8||c>16&&c<24?1:0)+(t%120<60?2:0);g.drawImage(breadArt(CAT.n<0?f:9)(),x-5,y-48);if(CAT.n>=0)g.drawImage(longCat(CAT.n)(),x-2,y-36);g.drawImage(breadTag(flag('fi_loaf')?1:0)(),x+8,y-18);if(t%100<2&&chance(.5))World.parts.push({k:'puff',x:x+4,y:y-32,t:0,life:12});}});
const bread=async s=>{const mine=flag('fi_loaf');
  if(!mine)await s.read(foundIt('fi_breadcat')?'The *warm* loaf is still here. It has moved a little.':['Fresh bread, *10 coins* each. They all look good.','The one in the middle is *purring*.']);
  const c=await s.choose(null,mine?'*SOLD*, says the tag. Your cat is asleep.':'What do you do?',mine?['Pet your cat','Let it sleep']:['Pet the bread','Buy the bread (10 coins)','Leave it'],{cancel:mine?1:2});if(c===(mine?1:2))return;
  if(c===0){Sfx('snore',{r:1.8,v:.4});World.burst(1*TS+12,3*TS+8,'heart',5);await s.wait(30);await s.read(mine?'It opens *one* eye. That\'s a lot, for a cat.':'It\'s warm. It\'s soft. It\'s the best bread you have ever *petted*.');await s.found('fi_breadcat');return;}
  if(G.money<10)return s.read('You don\'t have *10 coins*. The bread doesn\'t mind.');
  await s.money(-10);put('fi_loaf',1);if(s.ent('c1_baker')){await s.say('c1_baker',['You bought *that* one? Finally!','I carry it outside every night. Every morning it\'s back on the *shelf*.']);}
  const p=World.player,x0=p.px,by=p.x===2&&p.y===5,pull=async(a,b,n)=>{for(let i=1;i<=n;i++){const k=ease.inOut(i/n);CAT.n=Math.round(lerp(a,b,k));if(by)p.px=x0+CAT.n*3;await s.wait(1);}};
  try{p.dir='left';await pull(0,8,50);await s.read(['You try to pick it up. It gets *longer*.','It doesn\'t get any *closer*.']);Sfx('squeak',{r:1.6,v:.5});await pull(8,0,8);}finally{CAT.n=-1;p.px=x0;}
  await s.wait(10);await s.read('You own a *cat* now. It lives here.');await s.found('fi_breadcat');};
defFind('fi_breadcat',{map:'ch01_bakery',at:[1,5],name:'WARM BREAD',pic:art('breadpic',26,26,p=>{p.stamp(P_(breadArt(2)),0,-13);})});
Object.defineProperty(FINDS.fi_breadcat,'note',{get:()=>flag('fi_loaf')?'You bought a loaf of bread for 10 coins. It was a cat. It still lives at the bakery, but it\'s yours.':'There was a cat on the bread shelf in the bakery. It is exactly the shape of a loaf. The price tag says 10 coins.'});

// ═════════ 11. THE MACHINE THAT SELLS MACHINES ═════════
const CAPS={sh:0,ball:null};
const capsArt=k=>k===0?art('caps0',22,42,p=>{const B=ramp('#d84860'),G_=ramp('#a8d8e8');p.rect(8,34,6,5,STEEL[1]);p.rect(4,38,14,3,STEEL[2]);p.rect(4,38,14,1,STEEL[4]);p.grect(4,22,14,13,B,{horiz:true});p.rect(4,22,14,1,B[4]);p.ell(11,13,8,8.6,G_[3]);const C=['#f8d048','#58b8f0','#f07848','#78d068','#c888f0','#ffffff'];let i=0;for(const[x,y]of[[6,18],[10,19],[14,18],[16,15],[8,15],[12,15],[5,14],[10,11],[14,11]]){const c=C[i++%6];p.ell(x,y,1.8,1.8,mixHex(c,'#402040',.35));p.ell(x-.4,y-.4,1.3,1.3,c);p.set(x-1,y-1,'#fff');}
    p.line(5,10,8,6,'#ffffff');p.line(6,11,9,7,'#ffffffa0');p.rect(6,3,10,2,B[2]);p.rect(6,3,10,1,B[4]);p.rect(9,1,4,2,B[3]);p.ell(8,27,2.6,2.6,STEEL[3]);p.rect(7,27,4,1,STEEL[0]);p.rect(12,29,5,4,'#301828');p.rect(12,29,5,1,B[0]);p.outline();shade(p,11,40,8,1.4);})
  :art('caps'+k,[0,12,7,4][k],[0,19,11,5][k],p=>{if(k===3){p.rect(1,1,2,2,'#c8e8f0');p.rect(1,3,2,1,'#d84860');return;}const w=p.w,h=p.h,B=ramp('#d84860');p.rect(w*.2,h*.55,w*.65,h*.35,B[2]);p.rect(w*.2,h*.55,1,h*.35,B[4]);p.ell((w-1)/2,h*.33,w*.36,w*.36,'#c8e8f0');p.set(w*.35,h*.25,'#fff');p.set(w*.6,h*.4,'#f8d048');p.set(w*.4,h*.45,'#58b8f0');if(k<2){p.set(w*.6,h*.3,'#78d068');p.rect(3,12,2,2,STEEL[3]);p.rect(7,14,2,2,'#301828');}p.outline();});
defObj('fi_caps',{w:1,h:1,size:[22,42],label:'Look',talk:s=>capsules(s),draw(g,x,y,t){const n=num('fi_capsN');g.drawImage(capsArt(0)(),x-3+(CAPS.sh>t?Math.sin(t*1.6)*1:0),y-41);let u=x+35;for(let k=1;k<=Math.min(3,n);k++){const im=capsArt(k)(),q=clamp(1-(CAPS['b'+k]-t)/34||1,0,1),h=q<1?Math.abs(Math.sin(q*q*Math.PI*3))*9*(1-q*.6):0;g.drawImage(im,Math.round(lerp(x+12,u,q)),Math.round(y-2-im.height-h));u+=im.width+3;}}});
const capsules=async s=>{const n=num('fi_capsN'),out=async k=>{CAPS.sh=World.t+30;Sfx('lever',{r:1+k*.4});await s.wait(30);Sfx('roll',{r:1.2+k*.4});await s.wait(16);CAPS['b'+k]=World.t+34;setFlag('fi_capsN',k);Sfx('pop',{r:1+k*.3});for(const d of[12,10,8]){await s.wait(d);Sfx('bounce',{r:1.2+k*.5,v:.3});}await s.wait(10);};
  if(n>3)return s.read(['The capsule machine is *SOLD OUT*.','If you hold your breath, you can hear the smallest one. It\'s still going.']);
  if(!n){if(await s.choose(null,['A *capsule machine*. 5 coins. It says *"WHAT\'S INSIDE? FIND OUT!"*'],['Turn the handle (5 coins)','Walk on'],{cancel:1}))return;if(G.money<5)return s.read('You don\'t have *5 coins*. You turn the handle anyway. It says *clunk*.');await s.money(-5);await out(1);await s.read('A capsule rolls out. Inside is... a *smaller capsule machine*.');}
  if(num('fi_capsN')===1){if(await s.choose(null,'The small machine wants a *smaller coin*.',['Use a button from your jacket','Walk on'],{cancel:1}))return;await out(2);await s.read('A tiny capsule rolls out. Inside is an even *smaller* capsule machine.');}
  if(num('fi_capsN')===2){if(await s.choose(null,'It takes *crumbs*. You have a crumb.',['Use the crumb','Walk on'],{cancel:1}))return;await out(3);await s.read(['Something rolls out. You have to lie down on the floor to see it.','It\'s a *capsule machine*.']);}
  if(await s.choose(null,'You can\'t turn that handle. It\'s smaller than your *fingerprint*.',['Blow on it','Walk on'],{cancel:1}))return;Sfx('gust',{r:2,v:.4});await s.wait(30);Sfx('ding',{r:2,v:.6});setFlag('fi_capsN',4);await s.wait(20);
  await s.read(['*Ding!* The smallest capsule in the world rolls out.','There\'s a note in it. It takes you a while. *"YOU WIN! ASK FOR YOUR PRIZE."*']);if(s.ent('dot'))await s.say('dot','You got *all* the way down? Nobody ever gets all the way down! Here.');await s.give('berry',2);await s.found('fi_caps');};
defFind('fi_caps',{map:'shop_moss',at:[1,7],name:'THE MACHINE THAT SELLS MACHINES',note:'You bought a capsule. There was a smaller capsule machine in it. You kept going until you had to blow on it.',pic:art('capspic',30,30,p=>{p.stamp(P_(capsArt(0)),0,-1);p.stamp(P_(capsArt(1)),20,11);})});

// ═════════ HAPPENING: THE FLOWER POT ═════════
/** Sprites for my two walkers: [width, height, paint(p, step)], feet on the lowest row but one. */
const POT=['#7c3420','#a84c2c','#d0703c','#ec9c60','#fcc890'];
const potArt=(p,x,y)=>{p.poly([[x+4,y],[x+18,y],[x+20,y+11],[x+2,y+11]],POT[2]);p.poly([[x+4,y],[x+8,y],[x+7,y+11],[x+2,y+11]],POT[3]);p.poly([[x+15,y],[x+18,y],[x+20,y+11],[x+16,y+11]],POT[1]);p.rect(x+4,y,14,1,POT[4]);p.ell(x+11,y+.6,2.4,.8,'#4a2418');p.rect(x,y+11,22,4,POT[2]);p.rect(x,y+11,7,4,POT[3]);p.rect(x+17,y+11,5,4,POT[1]);p.rect(x,y+11,22,1,POT[4]);p.rect(x,y+14,22,1,POT[0]);p.set(x+6,y+4,POT[4]);p.line(x+13,y+3,x+12,y+6,POT[1]);p.line(x+12,y+6,x+14,y+8,POT[1]);};
const WALKER={fi_pot:[26,24,(p,fr)=>{const b=fr?4:0;potArt(p,2,6-b);p.outline();if(fr)for(let i=0;i<5;i++){const x=5+i*4;p.line(x,20,x-1,22,'#4a2430');p.line(x+1,20,x+2,22,'#4a2430');}}],
  fi_potup:[52,46,p=>{potArt(p,15,1);p.outline();}],
  fi_brolly:[34,34,(p,fr)=>{const b=fr?1:0,r=ramp('#e85880'),y=11-b;p.line(20,31,20,y,'#6a4a38');p.line(21,31,21,y,'#4a3028');p.gpoly([[5,y],[8,y-5],[14,y-8],[20,y-9],[26,y-8],[32,y-5],[33,y]],r);for(const[x,h]of[[12,6],[26,6]])p.rect(x,y-h,1,h,r[1]);p.rect(18,y-8,1,8,r[4]);for(const x of[7,14,21,28])p.rect(x,y,3,1,r[0]);p.rect(19,y-11,2,2,'#f8d048');p.outline();}]};
const walker=(id,fr)=>{const[w,h,f]=WALKER[id];return art(id+fr,w,h,p=>f(p,fr))();};
{const d0=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o){const w=WALKER[id];if(!w)return d0.call(this,g,id,x,y,dir,fr,o);const t=o&&o.t||0;if(id==='fi_brolly'){d0.call(this,g,'frog',x,y,'down',0,o);const im=walker(id,(t>>5)%2);g.drawImage(im,x-12,y-31);return;}const up=o&&o.ent&&o.ent.up,hop=!up&&o&&o.ent&&(t>>3)&1,im=walker(up?'fi_potup':id,hop?1:0);if(up){[0,1,2,3,4].forEach(i=>{const m=BugArt.mini('cricket',i>2?'left':'right',0);g.drawImage(m,Math.round(x-31+i*10),y-18+(i&1)*5);});g.drawImage(im,Math.round(x-26),y-37+Math.round(Math.sin(t*.1)));return;}g.drawImage(im,Math.round((x-im.width/2)*2)/2,y-im.height+3);
  if(o&&o.ent)for(let i=0;i<2;i++){const u=((t+i*34)%68)/68,X0=Math.round(x+(i?8:-6)+Math.sin(u*7)*3),Y0=Math.round(y-22-u*20);g.globalAlpha=1-u;g.fillStyle=i?'#e86a9c':'#4878d8';g.fillRect(X0,Y0-5,1,6);g.fillRect(X0-2,Y0,3,2);g.fillRect(X0+1,Y0-5,2,2);g.globalAlpha=1;}};}
const potPic=()=>walker('fi_pot',0);
defHappening('fi_pot',{maps:['mosswick'],weight:9,name:'THE SINGING FLOWER POT',pic:potPic,note:'A flower pot was hopping down the street, singing. You picked it up. There were five crickets under it, and they stopped until you put it back.',
  run(h){const a=h.spot({min:4,max:7,kind:['path','planks','pave'],open:true});if(!a)return false;h.guest({id:'fi_potG',sprite:'fi_pot',name:'FLOWER POT',label:'Look',x:a[0],y:a[1],go:'cross',speed:30,life:2600,talk:async(s,e)=>{const sing=()=>{for(let i=0;i<6;i++)Sfx('chirp',{r:[1,1.25,1.5,1.25,1.5,2][i],v:.4,in:i*.14});};sing();
    if(foundIt('fi_pot'))return s.read('The flower pot hops around your shoe. It has learned a *new* song.');
    await s.read('A *flower pot* is hopping down the street. It is singing.');const c=await s.choose(null,'It is pretty good.',['Pick it up','Let it go'],{cancel:1});if(c){sing();await s.read('The flower pot hops on. It is a love song. It is about *lettuce*.');await Happen.seen(s,'fi_pot');return;}
    Sfx('pop');e.up=true;await s.wait(24);await s.read(['Five *crickets*. They stop singing. They all look up at you.','Nobody moves.']);await s.wait(50);await s.read('One of them coughs.');e.up=false;Sfx('land',{v:.6});await s.wait(24);await s.read('You put the pot back down. *"And a one, and a two..."* says the pot.');sing();await Happen.seen(s,'fi_pot');}});}});

// ═════════ HAPPENING: THE FROG WITH THE UMBRELLA ═════════
const brolly=()=>{const f=brolly;if(!f.c){f.c=makeCanvas(34,40);const g=f.c.getContext('2d');Chars.draw(g,'fi_brolly',12,37,'down',0,{t:0});}return f.c;};
const SOCKC=[['#e84858','#fff4e0'],['#4888d8','#f8d048'],['#58b060','#fff4e0'],['#9868c8','#f8a8c8'],['#f0a030','#7a3c20'],['#e8e4f0','#6878a8']];
const sock=i=>art('sock'+i,14,16,p=>{const C=ramp(SOCKC[i][0]),K=SOCKC[i][1];p.poly([[3,1],[8,1],[8,8],[12,10],[12,13],[10,14],[5,14],[3,11]],C[2]);p.rect(3,1,2,10,C[3]);p.poly([[8,9],[12,10],[12,13],[9,14]],C[1]);p.rect(3,1,6,2,K);for(let y=5;y<10;y+=3)p.rect(3,y,6,1,K);p.rect(10,11,2,3,K);p.outline();})();
defHappening('fi_brolly',{maps:['mossywoods'],weight:9,name:'LIGHT SOCKS',pic:brolly,note:'A frog with an umbrella said there would be light socks in the afternoon. Then it rained socks. You did not have an umbrella.',
  run(h){const a=h.spot({min:4,max:7,open:true,kind:['grass','path']});if(!a)return false;h.guest({id:'fi_frogG',sprite:'fi_brolly',name:'FROG',x:a[0],y:a[1],dir:'down',life:3200,wait:1e6,talk:async(s,e)=>{e.dir='down';const F={name:'FROG',pic:'frog'},say=t=>s.say(null,t,F);
    if(foundIt('fi_brolly')||Happen.sky)return say(['Tomorrow: *heavy* socks.','And one boot.']);
    await say(['This is the *weather*.','Sunny. A little wind. Then *light socks*.']);await s.read('You look up. There isn\'t a *single* cloud.');await say('Wait.');await s.wait(40);
    const p=World.player,T0=World.t,r=seeded(T0+3),L=Array.from({length:38},(_,i)=>({x:i?p.px+8+(r()-.5)*230:p.px+6,y:i?p.py+14+(r()-.5)*190:p.py-11,at:i?60+r()*300:0,c:i%6,sp:r()*6,l:r()<.5}));
    h.show({life:760,draw(g,t){const T=World.t-T0,c=World.cam,out=T>640?clamp((T-640)/80,0,1):0;g.globalAlpha=1-out;for(const q of L){const k=(T-q.at)/70;if(k<0)continue;const d=k>=1,x=q.x-c.x+(d?0:Math.sin(q.sp+k*8)*7*(1-k)),y=q.y-c.y-(d?0:(1-k)*190),im=sock(q.c);g.fillStyle='rgba(20,30,20,.25)';if(!d)g.fillRect(Math.round(q.x-c.x-4),Math.round(q.y-c.y+5),9,2);g.save();g.translate(Math.round(x),Math.round(y));g.rotate(d?(q.l?1.57:-1.57)*(q===L[0]?.18:1):Math.sin(q.sp+k*9)*.7);g.drawImage(im,-7,-8);g.restore();}g.globalAlpha=1;}});
    await s.wait(66);Sfx('pop',{r:.8,v:.6});await s.jump('player',1.2);await s.wait(30);await s.read('A *sock* lands on your head.');for(let i=0;i<9;i++){Sfx('drop',{r:rnd(.7,1.3),v:.35});await s.wait(18);}await say(['*Light* socks.','Tomorrow it will be *heavy* socks.']);await s.wait(20);await s.read('Far away, somebody yells: *"WHO TOOK MY SOCKS?"*');await h.seen(s,'fi_brolly');}});}});

// ═════════ WHERE IT ALL IS ═════════
extendMap('mosswick',{objects:[['fi_seesaw',20,5,{}],['fi_stump',15,28,{}],['fi_mitfence',36,16,{}]],npcs:[{id:'fi_ben',name:'BEN',sprite:'kid3',x:23,y:6,dir:'right',noturn:false,if:()=>G.quest!=='c12_blue',talk:benTalk}]});
// the wood pile closes a corner by the water: somebody whose save has them standing in it starts next to the fire instead
{const m=MAPS.mossywoods,was=m.onLoad;m.onLoad=function(){if(was)was.call(this);const p=World.player;if(p.y===14&&(p.x===40||p.x===41))World.place(p,39,16);};}
extendMap('mossywoods',{objects:[...SCALE.map((q,i)=>['fi_log',LX+i,LY,{n:i}]),['fi_treegap',43,4,{z:5.01}],['fi_paws',43,5,{}],['fi_gapball',42,5,{}],['fi_sticks',41,15,{}],['fi_puddle',8,40,{}]],
  gates:{fi_treegap:[44,5]},exits:[{x:43,y:4,w:2,h:1,to:'fi_lostballs',at:'gap',dir:'up',fixed:true}]});
extendMap('margocabin',{objects:[['fi_mug',1,5,{}]]});
extendMap('museum',{objects:[['fi_button',1,8,{}]]});
extendMap('school',{objects:[['fi_wormstage',2,10,{}]]});
extendMap('ch01_bakery',{objects:[['fi_breadcat',1,5,{}]]});
extendMap('shop_moss',{objects:[['fi_caps',1,7,{}]]});
}
