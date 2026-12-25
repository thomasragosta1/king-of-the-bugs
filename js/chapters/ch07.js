'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 7 · DUST
// A spaceship in bits, a camel with a year of vet school, a night market, one campfire story,
// and something very old at the bottom of a hole that has eaten the last part.
// Clues planted: the cushion marked DOC (and its crossword), the man in the hedge, the grey car,
// the kid with one hand over a shirt pocket, the hail that wasn't, the voice on the black box.
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  clove:{name:'MADAM CLOVE',sprite:'woman3',v:.9},abel:{name:'HONEST ABEL',sprite:'man4',v:1.1},judge:{name:'JUDGE PRIM',sprite:'old2',v:1.15},
  oom:{name:'MADAME OOM',sprite:'nomad2',v:.7},pearl:{name:'LUCKY PEARL',sprite:'woman5',v:1.2},safi:{name:'SAFI',sprite:'kid4',v:1.45},otis:{name:'OTIS',sprite:'old1',v:.75},
  gus:{name:'NIGHT GUARD GUS',sprite:'nomad1',v:.8},dune_keep:{name:'SHOPKEEPER DUNE',sprite:'shopkeep',v:.95},tourist1:{name:'TOURIST',sprite:'man2',v:1},tourist2:{name:'TOURIST',sprite:'woman2',v:1.15},
  oldant:{name:'THE OLD ANTLION',sprite:'bug:antlion',v:.5},grand1:{name:'GRANDSON',sprite:'bug:antlion',v:1.4},grand2:{name:'OTHER GRANDSON',sprite:'bug:antlion',v:1.5},
  hedge:{name:'???',sprite:'doctor',v:.9},hailkid:{name:'???',sprite:'jesse_kid',v:1.4},trevor:{name:'TREVOR',sprite:'camel',v:1},
});
const R=id=>questReached(id),Q=id=>G.quest===id,DONE=()=>flag('c7_done');
/** dawn → day → night (the market) → gold (the pit and the truck) → after */
const phase=()=>DONE()?'after':R('c7_pit')?'gold':R('c7_rest')?'night':R('c7_dig')?'day':'dawn';
const near=(x,y)=>{const p=World.player;return Math.max(Math.abs(p.x-x),Math.abs(p.y-y));};
/** Two lines and a goodbye: before the campfire, the morning after, and once the whole story is over */
const chat=(a,b,g)=>async(s,e)=>{await s.say(e.id,flag('gameDone')&&g?g:(R('c7_pit')||DONE())&&b?b:a);};
const line=(a,b)=>['desert',a,b];

// ── the main road ───────────────────────────────────────────
defQuest('c7',{text:'Talk to the man by the fire',map:'wreckage',at:'joad'});
defQuest('c7_wreck',{text:'See who is taking the ship apart',map:'wreckage',at:'rax'});
defQuest('c7_learn',{text:'Teach a bug to DIG',map:'wreckage',at:'rax'});
defQuest('c7_dig',{text:()=>`Dig up ship parts (${found()} of 4)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_dig2',{text:()=>`Dig up ship parts (${found()} of 12)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_rest',{text:'Follow the lanterns north',map:'joadsrest',at:'joad'});
defQuest('c7_bring',{text:()=>`Bring three things for the fire (${brought()} of 3)`,map:()=>bringNext()[0],at:()=>bringNext()[1]});
defQuest('c7_fire',{text:"Sit down at Joad's fire",map:'joadsrest',at:'joad'});
defQuest('c7_white',{text:'Walk on',map:'whitenight',at:()=>[46,9]});
defQuest('c7_bed',{text:"Sleep in Joad's big tent",map:'joadtent',at:'cushions'});
defQuest('c7_pit',{text:'Rax and Zara have found the hole',map:'antlionpit',at:'zara'});
defQuest('c7_bottom',{text:'Get to the bottom of the pit',map:'antlionpit',at:()=>pitHint()});
defQuest('c7_truck',{text:"Meet Felix at the truck",map:'wreckage',at:'felix'});

// ═════════════ the hunt ═════════════
// Eleven parts under the sand. The first four are close to the hull, the rest are all over the place.
const SPOTS=[[25,25],[39,25],[22,19],[38,15], [9,28],[23,10],[43,11],[51,20],[52,40],[23,39],[43,38]];
const found=()=>SPOTS.filter((q,i)=>flag('c7_p'+i)).length;
const wave=()=>Q('c7_dig')?[0,1,2,3]:Q('c7_dig2')?[4,5,6,7,8,9,10]:[];
const left=()=>wave().filter(i=>!flag('c7_p'+i));
const Hunt={t:0,since:0,band:0,heat:0,ping:0,pulse:0,last:0};
/** The nearest part still in the ground: [index, distance in tiles] */
function nearest(){const p=World.player;let b=null,bd=1e9;for(const i of left()){const d=Math.hypot(p.x-SPOTS[i][0],p.y-SPOTS[i][1]);if(d<bd){bd=d;b=i;}}return b===null?null:[b,bd];}
/** No arrow at first: it's a game of hot and cold. Steinbeck gives in after a while (the test bot is told at once). */
function huntHint(){const n=World.map&&World.map.id==='wreckage'&&nearest();return n&&(Test.fast||Hunt.since>60*45)?SPOTS[n[0]]:null;}
const WORDS=['FREEZING','COLD','WARMER','HOT','BOILING'],HUES=['#5088e8','#58b8e0','#f0c040','#f08030','#f04838'];
function huntUpdate(){
  const on=(Q('c7_dig')||Q('c7_dig2'))&&!Script.running&&!Dialog.active,n=on&&nearest();Hunt.on=!!n;if(!n)return;
  const d=n[1];Hunt.since++;Hunt.t++;Hunt.heat=lerp(Hunt.heat,clamp(1-(d-1)/17,0,1),.12);
  const b=d<=1.5?4:d<=4.2?3:d<=8?2:d<=14?1:0;
  if(b!==Hunt.band){const up=b>Hunt.band,c=World.ent('camel')||World.ent('steinbeck');if(c)c.emote={k:up?['...','?','note','!','heart'][b]:['zzz','...','...','?','!'][b],t:44};
    if(b===4){Sfx('ding');if(c){c.vz=2.2;c.z=.01;}Input.buzz&&Input.buzz(20);}Hunt.band=b;Hunt.pop=10;}
  if(Hunt.pop)Hunt.pop--;
  const gap=[110,80,54,30,15][b];if(++Hunt.ping>=gap){Hunt.ping=0;Hunt.pulse=1;Sfx('blip',{pitch:.6+b*.22,v:.3+b*.08});}
  Hunt.pulse=Math.max(0,Hunt.pulse-.045);
}
/** Coloured rings round your feet, and Steinbeck's face on a plank with five lamps. */
function huntDraw(X,cx,cy,t){
  if(!Hunt.on)return;const p=World.player,b=Hunt.band,c=HUES[b];
  if(Hunt.pulse>0){const k=1-Hunt.pulse;X.globalAlpha=Hunt.pulse*.8;X.strokeStyle=c;X.lineWidth=2;X.beginPath();X.ellipse(p.px+8,p.py+13,8+k*22,4+k*11,0,0,7);X.stroke();X.globalAlpha=1;}
  X.save();X.translate(cx,cy);X.scale(.5,.5);
  const w=236,h=54,x=(GW-w)/2,y=GH-h-10-(Hunt.pop?Math.sin(Hunt.pop/10*3.14)*5:0);
  UI.panel(x,y,w,h,'dark');
  camelFace(X,x+31,y+h/2,b,t);
  for(let i=0;i<5;i++){const lx=x+72+i*30,on=i<=b;X.fillStyle='#0e101a';X.beginPath();X.arc(lx,y+18,9,0,7);X.fill();X.fillStyle=on?HUES[i]:'#343a50';X.beginPath();X.arc(lx,y+18,7,0,7);X.fill();if(on){X.fillStyle='rgba(255,255,255,.55)';X.fillRect(lx-4,y+13,4,3);}if(i===b&&(t>>3)&1){X.globalAlpha=.35;X.fillStyle=HUES[i];X.beginPath();X.arc(lx,y+18,12,0,7);X.fill();X.globalAlpha=1;}}
  T(WORDS[b],x+62,y+44,20,c,'left','bold');
  X.restore();
}
/** Steinbeck from the front, 34 units wide, with five opinions. */
const FACE=[];
function camelFace(X,x,y,b,t){
  const f=FACE[b]||(FACE[b]=(()=>{const p=new Px(22,24),c='#dca860',d='#b87c40',l='#f4d49c',k='#4a2c20';
    p.ell(4,6,2.6,3.4-(b<1?1:0),d);p.ell(18,6,2.6,3.4-(b<1?1:0),d);if(b>=3){p.rect(3,0,2,6,d);p.rect(17,0,2,6,d);}
    p.ell(11,4,5,3.4,'#8a5630');p.ell(11,10,7,7,c);p.ell(11,17,6.4,5,l);p.rect(6,8,10,1,c);
    const eye=(ex,open)=>{if(!open){p.rect(ex-1,11,4,1,k);return;}p.rect(ex-1,9,4,4,'#fff8ec');p.rect(ex,b===4?9:10,2,b>=3?3:2,k);if(b<=1)p.rect(ex-1,9,4,2,d);};
    eye(6,b>0);eye(14,b>0);if(b===2){p.rect(13,6,5,1,k);p.rect(5,8,4,1,k);}if(b>=3){p.rect(5,6,4,1,k);p.rect(13,6,4,1,k);}
    p.set(9,16,k);p.set(13,16,k);if(b===0)p.rect(9,19,4,1,k);if(b===1)p.rect(8,19,6,1,k);if(b===2)p.rect(9,19,5,1,k);if(b===3){p.rect(8,18,6,1,k);p.set(7,17,k);p.set(14,17,k);}
    if(b===4){p.rect(7,18,8,3,k);p.rect(8,18,6,1,'#fff8ec');p.rect(12,20,3,4,'#f07888');}
    p.outline('auto');return p.canvas();})());
  const bob=b===4?Math.abs(Math.sin(t*.3))*4:b===0?Math.sin(t*.04)*1.5:0;X.imageSmoothingEnabled=false;X.drawImage(f,Math.round(x-22),Math.round(y-23-bob),44,48);
  if(b===0){X.globalAlpha=.6+.4*Math.sin(t*.05);T('z',x+17,y-10-((t>>4)%3)*2,16,'#a8c0f0');X.globalAlpha=1;}
}
/** One invisible thing per buried part: lights up a patch of sand when you are close, and says Dig. */
defObj('ch07_buried',{w:1,h:1,solid:false,flat:true,size:[16,16],art(){},draw(g,x,y,t,o){
  if(!wave().includes(o.o.i))return;const d=near(o.x,o.y);if(d>2)return;const c=['#fff2b0','#ffd070','#f8a850'][d];
  g.fillStyle='rgba(120,70,40,.3)';g.beginPath();g.ellipse(x+8,y-5,8,4.4,0,0,7);g.fill();g.fillStyle='#f8dca0';g.beginPath();g.ellipse(x+8,y-6.4,7,3.6,0,0,7);g.fill();g.fillStyle='#fff0c4';g.beginPath();g.ellipse(x+6.5,y-7.4,3.6,1.6,0,0,7);g.fill();
  for(let i=0;i<3;i++){const k=((t*.02+i/3)%1);g.globalAlpha=1-k;g.fillStyle=c;g.fillRect(Math.round(x+4+i*4),Math.round(y-8-k*12),1,2);}g.globalAlpha=1;}});

/** The bug that does the digging: whoever knows Dig, else whoever is in front. */
const digger=()=>G.party.find(b=>b.moves.includes('Dig'))||G.party.find(b=>b.hp>0)||G.party[0];
async function digUp(s,o){
  const i=o.o.i;if(!wave().includes(i)||flag('c7_p'+i))return;const n=found();Hunt.since=0;
  const f=World.ent('follower'),b=digger();s.music(null);
  if(f){f.bug=b.id;await s.jump('follower',2);}
  for(let k=0;k<4;k++){s.sfx('dig');s.shake(2,6);s.burst([o.x,o.y],'dust',10,{c:pick(['#e8c078','#f8dca0','#c89050']),v:1.5});await s.wait(11-k);}
  s.sfx('clang');s.burst([o.x,o.y],'spark',8);await s.wait(16);
  await PIECES[n](s,o);
  setFlag('c7_p'+i);World.refresh();s.mapMusic();Hunt.band=0;Hunt.heat=0;
  const m=found();if(m<4)s.toast(`${m} of 4 found`);
  if(m===4){await felixArrives(s);return;}
  if(m===11){await nightFalls(s);return;}
}
const got=(s,id,t)=>s.give(id,1,{text:t,desc:false});

// Parts turn up in this order whatever you dig first, so the jokes land in the right place.
const PIECES=[
  async s=>{
    await s.read(['It is a *cup holder*.',"There's still a cup in it."]);
    const c=await s.choose(null,'The tea is still hot.',['Drink it','Leave it']);
    if(c===0){s.sfx('eat');await s.wait(20);s.heal();await s.read('It tastes of prophecy, with a bit of mint. Everybody feels *much* better.');}
    else await s.read('Your bug drinks it. Your bug hums for a minute.');
    await got(s,'metal','You got the *cup holder*! Zero-gravity steel. Dishwasher safe.');
  },
  async s=>{
    await s.read('It is the *horn*.');
    for(let k=0;k<3;k++){const c=await s.choose(null,k?'Again?':'It is quite a big horn.',[k?'Again':'Press it','Leave it']);if(c===1)break;s.sfx('honk');s.shake(3,10);await s.wait(34);
      const cam=World.ent('camel');if(cam){await s.emote('camel',['!','anger','star'][k],20);s.sfx('honk',{pitch:.7+k*.1});cam.vz=2;cam.z=.01;await s.wait(36);}
      if(k===2){await s.wait(50);s.sfx('honk',{pitch:1.3,v:.25});await s.read(['...','From very, very far away, somebody honks *back*.']);}}
    await got(s,'orb','You got the *horn*! Steinbeck would like a word with it later.');
  },
  async s=>{
    await s.read(['A *seat cushion*. Seat four of four. Somebody has stitched a name on it.','*DOC*.',"There's a crossword stuffed down the side, and a pencil."]);
    await s.read('Seven letters, "home". It has been filled in and rubbed out so many times there is a hole.');
    await got(s,'wire','You got *seat four*! It has not been sat on in ten years. It has been dusted.');
  },
  async s=>{
    await s.read('The *autopilot*. It is a grey box with one button. The button says *YES*.');
    const c=await s.choose(null,'It seems to be waiting.',['YES','Not today']);
    if(c===0){s.sfx('type');await s.wait(20);await s.read(['*WHERE TO?*','*...YOU SAID "YES". THERE IS NO PLACE CALLED "YES".*','*GOING THERE ANYWAY.*']);s.sfx('engine');s.shake(2,20);await s.wait(30);await s.read('It drives eleven inches into a rock and stops, very pleased.');}
    else await s.read('The button dims. You feel you have let it down.');
    await got(s,'metal','You got the *autopilot*! It explains a lot about the landing.');
  },
  // ── after Felix ──
  async s=>{
    await s.read(["A yellow sign that unfolds, and unfolds, and unfolds.","*CAUTION: WET FLOOR.* In eleven languages.",'One of the languages is a smell.']);
    await got(s,'wire','You got the *sign*! Felix will want to know which bit was the smell.');
  },
  async s=>{
    await s.read(['A parcel! Brown paper, string, a nice neat label.','It is addressed to *you*.']);
    await s.wait(30);await s.emote('player','...',30);await s.read('It is *breathing*.');
    await s.wild('mimic',31,{must:true,noRun:true,nocatch:true,boss:true,bg:'desert',music:'battle',name:'PARCEL MIMIC'});
    s.mapMusic();s.music(null);
    await s.read(['The parcel folds itself up, apologises to nobody, and hops off over the dunes.','It was sitting on the *wing mirror* the whole time.']);
    await got(s,'metal','You got the *wing mirror*! "Objects in mirror are older than they appear."');
  },
  async s=>{
    await s.read('A *customer service bell*.');
    let c=0;for(let k=0;k<3&&c===0;k++){c=await s.choose(null,k?'Nobody comes.':'You could ring it.',[k?'Ring it again':'Ring it','Leave it']);if(c===0){s.sfx('ding');await s.wait(40);}}
    if(c===0){await comeOver(s,'rax');await s.say('rax','Yeah? How can I help?');await s.wait(40);await s.say('rax',['...','Sorry. Nine years in hotels.']);await goHome(s,'rax');}
    await got(s,'orb','You got the *bell*! Try not to ring it near Rax.');
  },
  async s=>{
    await s.read(["The navigator's *map of Earth*. A big arrow says *YOU ARE HERE*.",'It is pointing at a coffee stain.']);
    await s.read('On the back, underlined four times: "Left at the big wet one. *LEFT.*"');
    await got(s,'wire',"You got the *star map*! It has never once been right.");
  },
  async s=>{
    await s.read(["The ship's *warranty*. It covers everything. Falling, exploding, deserts, camels.",'It ran out four hundred and eighteen million years ago.']);
    await s.read('Missed it by a whisker.');
    await got(s,'metal','You got the *warranty*! It is engraved on a solid plate. They must have been so sure.');
  },
  async s=>{
    await s.read('A chair with straps, a spring as big as your leg, and a sticker that says *DO NOT SIT*.');
    await comeOver(s,'felix');
    await s.say('felix',["An *ejector seat!* Oh, that's beautiful. May I?","Quite safe. After a fall like that there's no chance it still w"],{});
    const f=World.ent('felix');s.sfx('bounce');s.shake(6,14);if(f){f.vz=9;f.z=.01;f.emote={k:'!',t:40};}
    await s.wait(24);if(f)f.hidden=true;await s.wait(100);await s.emote('camel','...',40);await s.wait(30);
    if(f){f.hidden=false;f.z=110;f.vz=0;}s.sfx('fall');await s.wait(28);while(f&&f.z>0&&!Test.fast)await s.wait(1);if(f){f.z=0;f.vz=0;}s.sfx('slam');s.shake(5,14);s.burst('felix','dust',20,{c:'#e8c078',v:2});await s.wait(40);
    await s.say('felix',['Still works.','I could see my *house!*']);await goHome(s,'felix');
    await got(s,'metal','You got the *ejector seat*! It is now marked DO NOT SIT, FELIX.');
  },
  async s=>{
    await s.read(['A box. Bright orange. Somebody has written *BLACK BOX* on it.','You press the green button.']);
    s.quiet(false);s.sfx('static');await s.wait(30);
    await s.say('cmd','Everybody rate your calm. One to five.',{pic:null});
    await s.say('nav','Is five good?',{pic:null});
    await s.say('eng','Who touched the bl',{pic:null});
    s.sfx('explode');s.shake(8,30);await s.wait(50);await s.read('...');
    await s.say('nav',["The core's rolling away.","It's rolling toward that hole. The one with the *teeth*."],{pic:null});
    s.sfx('crunch');await s.wait(30);await s.say('eng','It ate it.',{pic:null});await s.wait(40);
    await s.say('cmd',['Leave it. Hats on. Walk *normally*.','People here walk normally. I have read about it.'],{pic:null});
    s.sfx('static');await s.wait(50);s.shake(2,20);
    await s.say(null,['*THE GRACE PERIOD FOR THIS PARCEL HAS ENDED.*','*A COLLECTION HAS BEEN ARRANGED.*','*PLEASE DO NOT GET UP.*']);
    s.sfx('click');await s.wait(50);await s.read('That last voice was not on the ship.');
    await got(s,'orb','You got the *black box*! It is warm on one side.');
  },
];
/** Somebody jogs over from just off the screen, and jogs off again after. */
const HOME={rax:[31,26],zara:[35,26],felix:[28,22]};
async function comeOver(s,id){const p=World.player,e=World.ent(id);if(!e)return;const side=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>World.free(p.x+a,p.y+b,e))||[1,0],tx=p.x+side[0],ty=p.y+side[1];
  let sx=tx,sy=ty;for(let k=1;k<=8;k++){const nx=tx+side[0]*k,ny=ty+side[1]*k;if(!World.free(nx,ny,e))break;sx=nx;sy=ny;}
  World.place(e,sx,sy);await s.walk(id,[tx,ty],{run:true});s.face(id,'player');s.face('player',id);}
async function goHome(s,id){const e=World.ent(id);if(!e)return;const p=World.player;await s.wait(6);const dx=Math.sign(e.x-p.x),dy=Math.sign(e.y-p.y),d=dx>0?'r':dx<0?'l':dy>0?'d':'u';let n=0;while(n<7&&World.free(e.x+dx*(n+1),e.y+dy*(n+1),e))n++;if(n)await s.walk(id,d+n,{run:true});World.place(e,...HOME[id]);}

// ═════════════ scenes at the wreck ═════════════
async function wake(s){
  setFlag('noTravel');s.rest('wreckage',14,43,'down');await s.fadeOut(0);s.bars(true);s.music(null);await s.wait(50);
  await s.read(['...','Something is chewing.','It is quite close.']);await s.wait(30);await s.read('It is your *sleeve*.');
  await s.chapter(7,'DUST');
  s.place('player',14,43,'left');s.place('steinbeck',12,43,'right');s.face('joad','down');
  await s.fadeIn(80);s.mapMusic();await s.wait(30);await s.emote('player','!');await s.emote('steinbeck','...');
  s.bars(false);setFlag('c7_woke');
}
async function joadTalk(s){
  if(Q('c7')){
    s.face('joad','player');await s.say('joad','Morning.');await s.wait(30);await s.say('joad','You fell.');
    s.face('joad','up');await s.wait(50);s.face('joad','player');await s.say('joad','From up.');
    const c=await s.choose('joad',"Broke your arm. Camel fixed it.",['The CAMEL fixed it?','Where am I?','Where is the ship?']);
    if(c===0)await s.say('joad',['He did a year at vet school.','As the patient. He watched.']);
    if(c===1)await s.say('joad',['Desert.',"There's more of it that way."]);
    if(c===2)await s.say('joad',["You're sat on some of it."]);
    await s.read('There is a splint on your arm. It is tied with a very neat *bow*.');
    // the kneel
    s.music(null);await s.wait(20);await s.walk('steinbeck',[World.player.x-1,World.player.y]);s.face('steinbeck','player');await s.emote('steinbeck','?',30);
    await s.read('Steinbeck puts his nose in your bag. He looks at the *pillbug*. The pillbug looks at him.');await s.wait(40);
    const e=World.ent('steinbeck');if(e){for(let k=0;k<5;k++){e.z=-k;await s.wait(5);}}s.sfx('hum');await s.wait(70);
    await s.read('The camel kneels.');await s.wait(40);await s.say('joad','Huh.');
    await s.say('joad',['Never does that.','Not for me. Not for the mayor. Not for *soup*.']);
    if(e){for(let k=4;k>=0;k--){e.z=-k;await s.wait(4);}}s.mapMusic();
    await s.say('joad',['Two folk up at your big silver thing.','Pulling bits off it.']);
    await s.say('joad',"Rest here any time. Kettle's on.");s.heal();s.quest('c7_wreck');return;
  }
  if(Q('c7_wreck')||Q('c7_learn')){const c=await s.choose('joad','Tea?',['Yes please','Not now']);if(c===0){s.sfx('eat');s.heal();await s.say('joad','Good for bugs too.');}else await s.say('joad','Hm.');return;}
  if(Q('c7_dig')||Q('c7_dig2')){const c=await s.choose('joad',pick(["Warm or cold, he'll tell you.","Desert keeps things. You just have to ask it nicely.","Don't rush him. He'll sit down."]),['Rest a while','Back to it']);if(c===0){s.sfx('eat');s.heal();await s.say('joad','There.');}return;}
  if(flag('gameDone')){await s.say('joad',['Heard you were on the moon.','How was it?']);await s.say('joad','Hm. Quiet, I bet.');return;}
  await s.say('joad','Hm.');
}
async function wreckTalk(s,e){
  if(Q('c7_wreck'))return raxZara(s);
  if(Q('c7_learn'))return e.id==='rax'?teachDig(s):s.say('zara',['Go on, give it to somebody with claws.','Rax tried to learn it himself. It was a long week.']);
  if(e.id==='rax')return s.say('rax',pick(["That camel's got a nose like a bank manager.","I found a spring! I'm calling it mine till you say otherwise.","If it's shiny it's yours. If it's shiny and *small*, let's talk."]));
  const c=await s.choose('zara','Bugs look tired. Juice?',['Yes please','No thanks']);if(c===0){s.heal();await s.say('zara','There. On the house. The house fell out of the sky.');}
}
async function raxZara(s){
  if(!Q('c7_wreck'))return;s.music(null);s.face('rax','zara');s.face('zara','rax');
  if(!flag('c7_met')){
    await s.pan(33,24,40);
    await s.say('zara',"It's a *door*, Rax. You can't sell a door. Where's it a door *to*?");
    await s.say('rax',"It's a door to four hundred coins, Zara.");
    await s.camBack();await s.emote('rax','!');s.face('rax','player');s.face('zara','player');
    await s.say('rax',['Oh, look. A customer.']);
    await s.say('rax',["Finders keepers. That's the whole law out here.",'It fits on a stamp.']);
    const c=await s.choose('zara','Can we help you?',['That is my ship.','I fell out of that.','I want the door.']);
    if(c===0)await s.say('zara','Got a receipt? Nobody ever has a receipt.');
    if(c===1)await s.say('rax','Then finders keepers, we found *you*.'),await s.say('zara',"No, Rax. We've nowhere to put one.");
    if(c===2)await s.say('rax','Four hundred and *ten*. It just got popular.');
    setFlag('c7_met');
  }
  if(!flag('c7_rax')){
    await s.say('rax','You want it? Win it.');
    await s.battle({name:'DRIFTER RAX',sprite:'rax',who:'rax',team:[['darkbeetle',29],['dlocust',29],['desertant',30]],bg:'desert',money:420,intro:'Finders keepers!',lose:'Losers... weepers.'});
    setFlag('c7_rax');await s.say('rax',"Huh. Zara, it's got *technique*.");
  }
  s.face('zara','player');await s.say('zara',['Hold still, everybody. Juice.',"I don't fight tired bugs. It's rude and it's quick."]);s.heal();
  if(!flag('c7_zara')){
    await s.battle({name:'DUNE SCOUT ZARA',sprite:'zara',who:'zara',team:[['velvetant',30],['camelspider',30],['scorpion',30]],bg:'desert',money:460,intro:'Now we can do it properly.',lose:'That was *lovely*.'});
    setFlag('c7_zara');
  }
  s.heal();s.mapMusic();
  await s.say('zara',"All right. It's your ship. We'll put the door back.");s.face('rax','zara');await s.say('rax',"I'd got it off so *nicely*.");s.face('rax','player');
  await s.say('zara',['It broke up when it hit. Buried itself.','Twelve bits, we reckon. Deep. A shovel just makes the sand laugh.']);
  await s.say('rax','You need somebody who can really *dig*. Here. It was wrapped round a sandwich.');
  if(!hasItem('digscroll'))await s.give('digscroll');
  s.quest('c7_learn');await teachDig(s);
}
async function teachDig(s){
  if(!Q('c7_learn'))return;const known=G.party.find(b=>b.moves.includes('Dig'));let b=known;
  if(!known){const i=await s.choose('rax','So. Who gets the claws?',G.party.map(b=>bugName(b)),{});b=G.party[Math.max(0,i)];
    if(await ItemUse.learn(b,'Dig'))await s.read(`*${bugName(b)}* learned *DIG*!`);
    else await s.read(`*${bugName(b)}* read the scroll, and would rather not use it in a fight. It will dig, though.`);}
  setFlag('taughtDig');
  // a first go, right here
  await s.say('zara','Try it. Anywhere. Well. Not under *me*.');
  const f=World.ent('follower');if(f){f.bug=b.id;await s.jump('follower',2.4);}
  for(let k=0;k<4;k++){s.sfx('dig');s.shake(2,6);s.burst('player','dust',9,{c:'#e8c078',v:1.5});await s.wait(10);}
  s.sfx('coin');await s.wait(16);await s.read('A boot! A left boot.');await s.say('rax',['...',"I've been looking for that since *March*."]);
  // enter Steinbeck
  s.music(null);await s.wait(10);const p=World.player;s.hide('steinbeck');s.companion('camel');s.sfx('grass');const c=World.ent('camel');
  if(c){World.place(c,p.x-7,p.y);await s.walk('camel','r6',{speed:9});s.face('camel','player');}s.mapMusic();
  await s.say('zara',["That's Joad's camel. He can smell a coin through a church.",'*Watch his face.*']);
  await s.say('rax',['Blue lamps, he is bored. *Red* lamps, start digging.','If he sticks his tongue out, you are standing on it.']);
  await s.read(`When Steinbeck's face lights up, press *${Input.label('a')}* to dig.`);
  Hunt.since=0;s.quest('c7_dig');
}
async function felixArrives(s){
  s.music(null);await s.wait(30);await s.say('felix','...eeeeeEEEEE',{pic:null,name:'???'});
  const p=World.player;s.face('camel','down');await s.emote('player','?',30);
  const e=s.spawn({id:'felix',sprite:'felix',x:p.x,y:p.y});World.ents=World.ents.filter(q=>q!==e);
  let y=p.y;while(y<p.y+8&&World.ground(p.x,y+1))y++;World.ents.push(e);World.place(e,p.x,Math.max(y,p.y+1));
  if(y>p.y+1){await s.walk('felix','u'+(y-p.y-1),{speed:5});}
  s.sfx('squeak');s.shake(2,8);await s.jump('felix',3);s.face('player','felix');
  await s.say('felix',['*I SAW IT!*','I saw it! I saw it come *down!*']);
  await s.say('felix',["Eleven years I've pointed a telescope at the sky. *Eleven.* Do you know what I'd seen?",'A bin bag.']);
  await s.wait(30);await s.say('felix','And last night, a *SPACESHIP!* I was brushing my TEETH!',{mood:'happy'});
  s.sfx('squeak');await s.emote('felix','sweat',40);await s.read('He is crying so hard his glasses have come off. He is *beaming*.');
  s.face('camel','felix');await s.emote('camel','heart',40);await s.read('Steinbeck licks his face, once, all the way up.');
  await s.say('felix',["Thank you. I'm Felix. *Dr.* Felix Okafor. I do physics. Mostly alone."]);
  const c=await s.choose('felix','Please, please tell me you were *in* it.',['I was driving. Sort of.','I have a horn. Look.','There were three aliens.']);
  if(c===0)await s.say('felix','*Sort of!* You SORT OF DROVE a SPACESHIP! I need to sit down. I am sitting down.');
  if(c===1){s.sfx('honk');await s.wait(20);await s.say('felix','I *heard* that! I honked back! I was so *lonely!*');}
  if(c===2)await s.say('felix',["*Three!* ...Where are they? Are they all right? Do they like *soup?*"]);
  await s.say('felix',["We're going to fix it. It'll fly. I've had the drawings done since I was nine."]);
  await s.read('He shows you the drawings. They are in *crayon*. They are, in fact, completely correct.');
  await s.say('felix',["Four parts here. It wants twelve. Eight to go!","I'll be hugging the hull if you need me."]);
  s.despawn('felix');setFlag('c7_felix');s.quest('c7_dig2');World.place(World.ent('felix'),p.x+(World.free(p.x+1,p.y)?1:0),p.y+(World.free(p.x+1,p.y)?0:1));await goHome(s,'felix');
}
async function nightFalls(s){
  s.music(null);await comeOver(s,'felix');await s.say('felix',["Eleven! So the last one is the *core*. The anti-grav. The bit that makes it *up*."]);
  await s.say('felix',"And it's in... a hole. With *teeth*.");await s.wait(40);
  await s.fadeOut(60,'#1c1840');setFlag('c7_dusk');s.quest('c7_rest');World.refresh();s.sfx('wind');await s.wait(50);await s.fadeIn(70);
  s.music('night');await s.wait(20);
  const p=World.player,e=World.ent('felix');s.spawn({id:'joad2',sprite:'joad',name:'CAMEL MAN JOAD',x:p.x,y:p.y});const j=World.ent('joad2');let k=1;while(k<6&&World.free(p.x-k-1,p.y,j))k++;World.place(j,p.x-k,p.y,'right');if(k>1)await s.walk('joad2','r'+(k-1),{speed:16});s.face('player','joad2');
  await s.say('joad','Supper.');await s.wait(30);
  await s.say('felix','But the hole! The core! The *teeth!*');await s.say('joad',['Nobody goes down that hole at night.','It wakes up *hungry*. Supper.']);
  s.face('joad2','up');await s.say('joad',"North. Follow the lights. You'll hear it first.");
  await s.fadeOut(20);s.despawn('joad2');s.refresh();await s.fadeIn(20);
}

// ═════════════ the crash site ═════════════
const wildList=[['desertant',28,31,12],['dlocust',28,31,12],['darkbeetle',28,31,10],['velvetant',29,31,8],['camelspider',29,32,7],['scorpion',29,32,7],['scarab',29,32,6],['jewel',30,32,1]];
defMap('wreckage',{
  name:'THE WRECK',theme:'desert',music:()=>phase()==='night'?'night':'desert',bg:'desert',weather:()=>phase()==='night'?'stars':'dust',start:[14,43],startDir:'left',
  light:()=>({dawn:'#ffc4ae',day:'day',night:'night',gold:'#ffbe88',after:'day'})[phase()],lantern:60,
  gates:{start:[14,43],camp:[16,43],truck:[46,44],north:[31,2],pit:[57,33]},
  rows:/*rows:wreckage*/['.'],/*end*/
  objects:[
    ['wreck_hull',30,18,{id:'hull',door:{to:'wreckcabin',at:'door',dir:'up',need:()=>R('c7_learn'),no:'The door is currently for sale.'}}],['wreck_engine',23,22,{text:'One engine. It is ticking as it cools, like a kettle that has seen things.'}],['wreck_fin',19,21,{}],['wreck_fin',12,18,{}],
    ['crater',6,15,{text:'The first bounce.'}],['crater',13,18,{text:'The second bounce. You can see where NAV corrected left.'}],
    ['scrap_pile',28,24,{v:0}],['scrap_pile',37,22,{v:1}],['scrap_pile',20,25,{v:2}],['scrap_pile',40,24,{v:3}],
    // Joad's camp
    ['tent_nomad',9,38,{}],['campfire',15,41,{id:'fire',label:'Rest',talk:s=>campRest(s)}],['camel_trough',10,43,{}],['pottery',14,39,{}],['log',17,41,{}],
    // the road
    ['road_sign_desert',42,44,{text:['*NOWHERE* 0','*MUSHI CITY* 212','Somebody has drawn a camel on it. It is a good likeness.']}],
    ['truck_felix',47,43,{id:'truck',if:()=>flag('c7_felix')&&!DONE(),text:"Felix's truck. The back is full of blankets, wires and one very large net."}],
    ['sand_skull',20,8,{text:'Something enormous had teeth like these, once, and nobody to brush them for.'}],
    ...SPOTS.map((q,i)=>['ch07_buried',q[0],q[1],{i,label:'Dig',usable:()=>wave().includes(i)&&near(q[0],q[1])<=1,talk:digUp}]),
    ...SPOTS.map((q,i)=>['dug_hole',q[0],q[1],{if:'c7_p'+i,solid:false,flat:true}]),
  ],
  npcs:[
    {id:'joad',sprite:'joad',x:14,y:41,dir:'down',if:()=>!R('c7_rest')||R('c7_truck')&&!DONE(),talk:joadTalk},
    {id:'steinbeck',sprite:'camel',x:11,y:44,dir:'right',if:()=>G.companion!=='camel'&&!R('c7_dig'),talk:s=>s.say('steinbeck',pick(['He chews. He considers you. He chews.','He smells of hay, and somehow of soap.']),{name:'STEINBECK'})},
    {id:'rax',x:31,y:26,dir:'up',if:()=>!R('c7_rest'),talk:wreckTalk},{id:'zara',x:35,y:26,dir:'up',if:()=>!R('c7_rest'),talk:wreckTalk},
    {id:'felix',x:()=>R('c7_truck')?46:28,y:()=>R('c7_truck')?44:22,dir:'down',if:()=>flag('c7_felix')&&(!R('c7_rest')||Q('c7_truck')),talk:felixTalk},
    {id:'gus',x:29,y:7,dir:'right',if:()=>R('c7_rest')||DONE(),trainer:{sight:5,bg:'desert',money:380,if:()=>R('c7_rest'),team:[['camelspider',31],['scorpion',31]],before:['HALT! Who goes there!','...Sorry. Six years I have been saying that. You are the first one to go.'],won:'Pass, friend! Oh, that felt *wonderful*. Can you go round and come in again?',after:'Mind how you go. HALT! ...No, no, carry on. I just like it.'}},
  ],
  exits:[
    {x:29,y:0,w:5,h:1,to:'joadsrest',at:'south',dir:'up',fixed:true,need:()=>R('c7_rest'),no:s=>s.read(Q('c7_dig')||Q('c7_dig2')?'Steinbeck sits down in the gap. He is not leaving with half a spaceship still in the sand.':'It is a long way to anywhere. Better see to things here first.')},
    {x:59,y:31,w:1,h:5,to:'antlionpit',at:'top',dir:'right',fixed:true,need:()=>R('c7_pit'),no:s=>s.read(["A sign, hand-painted: *DO NOT.*","It doesn't say do not *what*."])},
  ],
  triggers:[{x:27,y:27,w:12,h:2,if:()=>Q('c7_wreck'),run:raxZara}],
  wild:{n:5,terrain:'tall',list:wildList,if:()=>R('c7_learn')},
  update(){huntUpdate();},
  drawOver:huntDraw,
  async onEnter(s){if(!flag('c7_woke'))await wake(s);s.rest('wreckage',14,43,'down');},
});
async function campRest(s){s.sfx('heal');s.heal();await s.read('You sit by the fire for a bit. Everybody feels better.');}
async function felixTalk(s){
  if(Q('c7_truck'))return driveOff(s);
  await s.say('felix',pick(["I'm not hugging it. I'm *measuring* it. With my arms.",'It has cup holders! Nobody drew the cup holders! I should have drawn the *cup holders!*','Do you hear that hum? No? It is mostly me.']));
}
/** What's left of the inside: four seats, one of them missing its cushion */
defMap('wreckcabin',{name:'INSIDE THE WRECK',theme:'ship',music:'ship',bg:'ship',nocompanion:true,start:[5,8],gates:{door:[5,8]},light:()=>phase()==='night'?'ship':'#c8d0e8',
  rows:['###########','###########','#_________#','#_________#','#_________#','#___"""___#','#___"""___#','#_________#','#_________#','#####c#####'],
  objects:[['console',4,2,{text:['*DELIVERY IN PROGRESS.*','*ESTIMATED ARRIVAL: YOU ARE LYING ON IT.*']}],
    ['chair',2,4,{text:'A chair marked CMD. There is a clipboard shaped dent in the arm.'}],['chair',8,4,{text:'A chair marked ENG. The seatbelt has been mended nine times.'}],['chair',2,6,{text:'A chair marked NAV. It faces backwards.'}],['chair',8,6,{text:()=>found()>2?'The fourth chair. No cushion. You have the cushion.':'A fourth chair. The cushion is missing. The dust is not.'}]],
  exits:[{x:5,y:9,to:'wreckage',at:[33,23],dir:'down',fixed:true}]});
