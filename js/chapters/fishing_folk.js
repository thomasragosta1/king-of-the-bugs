'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_folk.js — five people who have been fishing with hooks for years, and the oldest thing in the lake.
//   June (Murky Pond), Rod (Lilyport), Pike (Mushroom Hollow), Noll (the ship, then Joad's Rest) and the man on the pier in Mushi City.
//   Give each of them a crumb and something bites, for the first time ever. Then they write to Miss Plunk, who has been writing to them for years.
//   Everything here goes around the conversations they already have: whatever the story needs from them comes first.
//   They ask, they cast, something funny comes out: one box each time, and nobody tells the whole story.
//   Flags: crumb_june crumb_rod crumb_pike crumb_noll crumb_pier (done), the same with a 0 (asked before), crumb_noll1, crumb_noll_rest,
//   plunk_five, plunk_n, crumb_gold (the postcards), big_finn big_pru big_fitz (heard about it), big_met, big_u (its size), big_next, big_miss, big_said_… (said once).
// ─────────────────────────────────────────────────────────────

// ═════════════ SOMEBODY ELSE WITH A ROD ═════════════
/** One line in the water that isn't yours: await Angler.cast(s,who,'right',x,y), then come, nibble, bite, pull and back. Counts frames, like everything in a scene. */
const Angler={now:null,
  tip(){const n=this.now,[x,y]=Chars.rodTip(n.d,n.k);return[n.e.px+8+x,n.e.py+15+y];},
  ring(x=this.now.bx,y=this.now.by,life=26){if(!this.now.space)World.parts.push({k:'ring',x,y,t:0,life});},
  drops(n,v=1){const q=this.now;World.burst(q.bx,q.by,q.space?'spark':'drop',q.space?Math.ceil(n/3):n,{c:pick(q.space?['#fff','#b8d8ff']:['#e0f8ff','#a8e0ff']),v});},
  /** o.space: over the edge of a spaceship, where nothing goes splash */
  async cast(s,who,d,x,y,o={}){const e=World.ent(who);e.dir=d;const n=this.now=Object.assign({e,d,k:0,x:x*TS+8,y:y*TS+9,bx:0,by:0,dip:0,line:false,low:false},o);
    await s.wait(14);n.k=1;s.sfx('swing',{r:1.25,v:.7});n.line=true;const[ax,ay]=this.tip();n.bx=ax;n.by=ay;
    for(let i=1;i<=22;i++){const k=i/22;n.bx=lerp(ax,n.x,k);n.by=lerp(ay,n.y,k)-Math.sin(k*Math.PI)*16;await s.wait(1);}
    s.sfx(o.space?'whoosh':'drip',{r:.8,v:o.space?.4:1});this.ring();this.drops(4,.6);await s.wait(20);},
  /** A shadow swims up to the crumb */
  async come(s,id,o={}){const n=this.now,sx=n.x+(o.dx||0),sy=n.y+(o.dy===undefined?34:o.dy),N=o.n||46;n.sh={id,x:sx,y:sy,a:0,z:o.z||1};
    for(let i=1;i<=N;i++){const k=ease.inOut(i/N);n.sh.x=lerp(sx,n.x,k)+Math.sin(i*.12)*4*(1-k);n.sh.y=lerp(sy,n.y+4,k);n.sh.a=k;await s.wait(1);}},
  async nibble(s,wait=26){const n=this.now;n.dip=3;s.sfx('tick',{r:.8});this.ring(n.bx,n.by,18);for(let i=0;i<wait;i++){n.dip*=.86;await s.wait(1);}},
  async bite(s,who){const n=this.now;n.low=true;s.sfx('spot');this.drops(9);this.ring();await s.emote(who||n.e.id,'!',44);},
  /** Up it comes, and there it hangs, over their head, until somebody puts it back. id null: nothing to see */
  async pull(s,id,o={}){const n=this.now,e=n.e;n.low=true;n.sh=null;
    for(let j=0;j<(o.n||2);j++){n.k=2;s.sfx('wobble',{r:.9+j*.12,v:.7});this.drops(5,.9);for(let i=0;i<9;i++){n.bx=lerp(n.bx,e.px+8,.03);n.by=lerp(n.by,e.py+12,.03);await s.wait(1);}n.k=1;await s.wait(8);}
    n.k=2;const ux=n.bx,uy=n.by;s.sfx(n.space?'whoosh':'splash');this.drops(16,1.4);this.ring();n.line=false;n.up={id,x:ux,y:uy,z:o.z||1.35};
    for(let i=1;i<=26;i++){const k=i/26;n.up.x=lerp(ux,e.px+8,k);n.up.y=lerp(uy,e.py-17,k)-Math.sin(k*Math.PI)*22;await s.wait(1);}
    n.k=null;n.hold=true;e.dir='down';s.sfx(id?'gotcha':'drop');World.burst(e.px+8,e.py-19,'spark',id?8:3);await s.wait(20);},
  /** Back where it came from. o.soft: without waking anybody */
  async back(s,o={}){const n=this.now,e=n.e;if(n.up&&n.up.id){e.dir=n.d;const x=n.up.x,y=n.up.y;n.hold=false;for(let i=1;i<=24;i++){const k=i/24;n.up.x=lerp(x,n.x,k);n.up.y=lerp(y,n.y,k)-Math.sin(k*Math.PI)*12;await s.wait(1);}
      n.bx=n.x;n.by=n.y;s.sfx('drip',{v:o.soft?.4:1});this.ring();this.drops(o.soft?3:9,.8);}this.now=null;await s.wait(24);},
  async reel(s){const n=this.now,x=n.bx,y=n.by;n.k=2;s.sfx('whoosh',{r:1.4,v:.4});for(let i=1;i<=12;i++){const[ax,ay]=this.tip();n.bx=lerp(x,ax,i/12);n.by=lerp(y,ay+5,i/12);await s.wait(1);}this.now=null;await s.wait(10);},
  under(){const n=this.now,h=n&&n.sh;if(!h||!(h.a>0))return;const im=BugArt.mini(h.id,h.x>n.x+1?'left':'right',(World.t>>3)&1,{sil:'#0c2440'}),z=h.z;X.save();X.globalAlpha=.42*h.a;X.imageSmoothingEnabled=false;X.drawImage(im,h.x-8*z,h.y-7*z,16*z,14*z);X.restore();},
  over(){const n=this.now;if(!n)return;
    if(n.line){const[ax,ay]=this.tip(),by=n.by-3+(n.low?3:0)+Math.max(n.dip,Math.sin(World.t*(n.space?.04:.08))*(n.space?2.5:.6)),mx=(ax+n.bx)/2,my=(ay+by)/2+(n.low?0:7);X.strokeStyle=n.low?'#fff':'rgba(255,255,255,.75)';X.lineWidth=.5;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo(mx,my,n.bx,by);X.stroke();
      const x=Math.round(n.bx*2)/2,y=Math.round(by*2)/2,low=n.low&&!n.space;X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,low?3:5);X.fillStyle='#e8402c';X.fillRect(x-2,y-1.5,4,2);X.fillStyle='#201018';X.fillRect(x-1,y-1,1,1);if(!low){X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);}}
    const u=n.up;if(u&&u.id){const im=BugArt.mini(u.id,'left',(World.t>>4)&1),z=u.z;X.drawImage(im,Math.round(u.x-im.width*z/2),Math.round(u.y-im.height*z/2-(n.hold?1+Math.sin(World.t*.1):0)),im.width*z,im.height*z);}
    else if(u&&n.hold){const k=(World.t>>3)&1;X.fillStyle='#fffbe8';X.fillRect(u.x-.5+k*.5,u.y+1-k*.5,1,1);}},   // half a millimeter of somebody, waving
};
{const ent=World.drawEnt,under=Fish.drawUnder,over=Fish.drawOver;
  World.drawEnt=function(e){const n=Angler.now;if(!n||n.e!==e||n.k===null||e.moving)return ent.call(this,e);const draw=Chars.draw;Chars.draw=(g,id,x,y)=>Chars.rod(g,id,x,y,n.d,n.k,{});try{ent.call(this,e);}finally{Chars.draw=draw;}};
  Fish.drawUnder=function(){tableShadow();under.call(this);Angler.under();};
  Fish.drawOver=function(){over.call(this);Angler.over();};}

// ── what the five of them have in common ────────────────────
const CRUMBS=['crumb_june','crumb_rod','crumb_pike','crumb_noll','crumb_pier'];
const cardsSent=()=>CRUMBS.filter(k=>flag(k)).length;
/** Give them a crumb? If not, they ask again next time. */
async function crumbFor(s,who,text,yes='Here you go'){if(await s.choose(who,text,[yes,'Not now'],{cancel:1})!==0)return false;s.sfx('item');await s.emote(who,'heart',36);return true;}
/** Somebody is about to walk there: step aside if that is you */
async function asideFor(s,who,tiles){const p=World.player,k=new Set(tiles.map(String));if(k.has(p.x+','+p.y)){const path=World.findPath(p.x,p.y,(x,y)=>!k.has(x+','+y)&&World.free(x,y,p));if(path&&path.length)await s.walk('player',path.map(d=>d[0]+'1').join(' '));}s.face('player',who);}
/** A postcard is on its way */
async function crumbDone(s,f){setFlag(f);s.toast(`Postcards to Miss Plunk: ${cardsSent()} of ${CRUMBS.length}`,{life:170,color:'#2c5a7a'});}
/** Wrap a conversation. ready: nothing more important to say. Then: what they say afterwards, or the scene, if you have the rod. */
function anglerTalk(map,id,o){const n=MAPS[map]&&MAPS[map].npcs.find(n=>n.id===id);if(!n){console.warn('no angler',map,id);return null;}
  const was=n.talk;n.talk=async(s,e)=>{const done=flag(o.flag);if(!cond(o.ready)||!done&&!Fish.has())return was?was(s,e):s.say(id,n.trainer.after);if(done)return o.after(s,e);try{await o.scene(s,e);}finally{Angler.now=null;}};return n;}
/** One of a few things to say, in turn */
const folkTurn={};
const inTurn=(k,L)=>{const i=folkTurn[k]||0;folkTurn[k]=i+1;return L[i%L.length];};

// ═════════════ JUNE: NINE YEARS OF WEEDS ═════════════
async function juneScene(s,e){
  const id=e.id,party=id==='c2_june2',say=t=>s.say(id,t);
  setFlag('crumb_june0');
  if(!await crumbFor(s,id,party?'Nine years with a *hook:* two fish, and a *mountain* of weeds. Could I have *one crumb?*':'Nine years with a *hook*, and I only catch *weeds*. Could I have *one crumb?*'))return say('That\'s okay. I\'ve waited nine years. I\'m *good* at it.');
  if(party){await asideFor(s,id,[[29,28],[28,28],[29,27]]);await s.walk(id,'d1 l1');s.face('player',id);await Angler.cast(s,id,'down',28,30);}
  else{await asideFor(s,id,[[20,37]]);await Angler.cast(s,id,'right',21,37);}
  await Angler.come(s,'waterscorpion',party?{dx:30,dy:10}:{dx:44,dy:-26});await Angler.nibble(s);await Angler.bite(s);
  await say('It\'s *pulling!* Weeds don\'t *pull!*');await Angler.pull(s,'waterscorpion',{n:3});
  await s.emote(id,'...',50);await say('It\'s flat. It\'s brown. It\'s *weeds*.');
  await s.say(null,'The weed opens its *arms*. It\'s a *WATER SCORPION!*',{pic:'bug:waterscorpion'});
  await s.jump(id);await say('It\'s a *somebody!* I\'ve been throwing them over my *shoulder* for nine *years!*');
  s.face(id,party?'down':'right');await s.wait(14);await s.jump(id);await say('*SORRY, EVERYBODY!*');
  for(const[x,y]of party?[[26,29],[24,30],[28,31]]:[[21,35],[23,36],[26,36]]){s.sfx('drip',{r:rnd(.8,1.2)});World.parts.push({k:'ring',x:x*TS+8,y:y*TS+8,t:0,life:34});World.burst(x*TS+8,y*TS+8,'drop',4,{c:'#e0f8ff',v:.7});await s.wait(14);}
  await Angler.back(s);s.face(id,'player');await s.give('leafwrap',3);
  await say('I have to write to *Miss Plunk*. Every New Year, she sends me a card: *"Try a cookie, dear."*');
  if(party){await s.walk(id,'r1 u1');s.face(id,'player');}
  await crumbDone(s,'crumb_june');
}
const juneAfter=async(s,e)=>{if(G.caught.horseshoe&&!flag('big_said_june')){setFlag('big_said_june');return s.say(e.id,'You caught that *horseshoe crab?* To throw *that* over my shoulder, I\'d need a *running start*.');}
  return s.say(e.id,inTurn('june',[...derbyWord('june'),'I went through my old pile of weeds. *Four* of them walked off.','I say hello to every *leaf* now. It takes most of the morning.']));};
anglerTalk('murkypond','c2_june',{flag:'crumb_june',ready:()=>!['c2','c2_ferry','c2_rake'].includes(G.quest),scene:juneScene,after:juneAfter});
anglerTalk('murkypond','c2_june2',{flag:'crumb_june',scene:juneScene,after:juneAfter});

// ═════════════ ROD: ONE STEP ═════════════
async function rodScene(s){
  const id='c2_rod',say=t=>s.say(id,t);
  setFlag('crumb_rod0');
  if(!await crumbFor(s,id,'No hook? That\'s not fishing. That\'s *feeding*. Fine. *One* crumb. But I stay in *my spot*.'))return say('Suit yourself. I\'m *always* here.');
  await asideFor(s,id,[[45,23],[45,24],[46,24],[46,23]]);await s.walk(id,'d1');s.face('player',id);
  await Angler.cast(s,id,'right',48,24);await s.emote(id,'...',70);
  await Angler.reel(s);s.face(id,'down');await say('My wife always says, *"Rod. Move."* ...*One* step. That\'s all she\'s getting.');
  await s.walk(id,'r1',{speed:34});s.face('player',id);await Angler.cast(s,id,'right',49,24);
  await Angler.come(s,'bellspider',{dx:-26,dy:14,n:26});await Angler.bite(s);
  await say('*That was ONE STEP!*');await Angler.pull(s,'bellspider');
  await s.say(null,'A *DIVING BELL SPIDER*. She lives in one bubble, in one *spot*, and she never moves.',{pic:'bug:bellspider'});
  await s.emote(id,'heart',46);await say('She\'s the only one in town who *understands* me.');await Angler.back(s);
  await say('So my wife was *right*. And so was *Miss Plunk*, with her cards: *"Try a cookie, dear."* They can *never* find out.');
  const gill=World.ent('c2_gill');if(gill){s.face('c2_gill',id);await s.say('c2_gill','I\'m *telling* them.');await s.emote(id,'sweat',50);}
  s.face(id,'player');await s.give('silknet',3);
  await s.walk(id,'u1');s.face(id,'right');if(gill)s.face('c2_gill','down');await crumbDone(s,'crumb_rod');
}
{const n=anglerTalk('lilyport','c2_rod',{flag:'crumb_rod',ready:()=>G.quest!=='c2_ropes'||flag('c2_rope3'),scene:rodScene,
    after:async s=>s.say('c2_rod',inTurn('rod',[...derbyWord('rod'),'I have a *new* spot. It\'s one step to the *right* of the old one.','Three bites this week. All of them *her*. The spider. Not my wife.']))});
  if(n){n.x=()=>flag('crumb_rod')?46:45;Object.defineProperty(n,'dir',{configurable:true,enumerable:true,get:()=>flag('crumb_rod')?'right':'left'});}}

// ═════════════ PIKE: FISHING FOR SLEEP ═════════════
async function pikeScene(s){
  const say=t=>s.say('pike',t);
  setFlag('crumb_pike0');
  if(!await crumbFor(s,'pike','Could I try a *crumb?* The hook keeps me *awake*.')){await say('No hurry. I\'ll just close my *eyes*.');return s.emote('pike','zzz',60);}
  await Angler.cast(s,'pike','right',43,38);
  await say('Now you just *watch*. The float goes up. And down. And up...');await s.emote('pike','zzz',70);
  await Angler.come(s,'backswim',{dx:34,dy:26});await Angler.nibble(s);await Angler.nibble(s);await Angler.bite(s,'player');
  await s.read('Pike snores. It\'s a *big* one. The whole rod goes *up*.');s.shake(2,18);await Angler.pull(s,'backswim',{n:1});
  await s.emote('pike','!',40);await s.say(null,'A *BACKSWIMMER*. It spends its whole life lying on its *back*.',{pic:'bug:backswim'});
  await say('You\'re lying *down*. And you\'re still getting things *done*.');await s.emote('pike','heart',50);await Angler.back(s,{soft:true});
  s.face('pike','player');await say('I caught that with my eyes *closed*. So I don\'t need these anymore.');await s.give('coffee',2);
  await say('I\'ll write *Miss Plunk* a card. She always says, *"Try a cookie, dear."* But first, a *nap*.');
  s.face('pike','right');await crumbDone(s,'crumb_pike');
}
anglerTalk('hollow','pike',{flag:'crumb_pike',ready:()=>flag('c3_done'),scene:pikeScene,after:async s=>{await s.say('pike',inTurn('pike',[...derbyWord('pike'),'Shh. I\'m *fishing*.','If the float only *wiggles*, stay asleep. If it goes *under*, wake up. That\'s all I know.']));await s.emote('pike','zzz',50);}});

// ═════════════ NOLL: FOURTEEN YEARS ═════════════
/** Still up there: he casts into space. You need better eyes than his to see what bites. */
async function nollScene(s){
  const id='ch06_noll',say=t=>s.say(id,t);
  setFlag('crumb_noll0');
  if(!await crumbFor(s,id,'Fourteen years, and not one *bite*. You put a *crumb* on yours? Let me try that. Over the *edge*.'))return say('That\'s all right. I\'ve only been here *fourteen years*.');
  await asideFor(s,id,[[17,18],[16,18],[15,18],[14,18],[14,19],[14,20]]);await s.all(s.walk(id,'l3 d2'),s.pan(13,22,60));s.face('player',id);await Angler.cast(s,id,'left',10,21,{space:true});
  await Angler.nibble(s,14);await s.emote(id,'!',36);
  await say('A *tug!* That\'s how it always *starts!*');await Angler.pull(s,null,{n:1});await s.emote(id,'...',50);
  await say('And that\'s how it always *ends*. *Nothing*. *Hundreds* of times.');await s.emote('player','?',40);
  await s.say(null,'There\'s a *dot* on the crumb. It\'s *waving*. It\'s a *WATER BEAR*, and it can live in *open space*.',{pic:'bug:tardigrade'});
  await s.jump(id);await say('It was there the *whole time!* I didn\'t need a better *rod*. I needed my *glasses*.');await s.emote(id,'heart',46);
  Angler.now=null;s.face(id,'player');await s.give('shinyrock',1,{desc:false});
  await say('*Miss Plunk* sent me a card once: *"Try a cookie, dear."* How many *stamps* is it from here?');
  await s.all(s.walk(id,'u2 r3'),s.camBack(60));s.face(id,'right');await crumbDone(s,'crumb_noll');
}
anglerTalk('shiphold','ch06_noll',{flag:'crumb_noll',ready:()=>flag('ch06_comet')&&G.quest!=='c6_home',scene:nollScene,after:async s=>s.say('ch06_noll',inTurn('noll',['Shh. I have *eleven* of them on here now. They\'re all *waving*.','Fourteen years, and I was never *alone*. I was just *nearsighted*.']))});

/** Afterwards: he fell out of the ship, all the way down, into the only pond in the desert. */
async function nollRest(s,e){
  const id=e.id,say=t=>s.say(id,t);
  if(flag('crumb_noll')&&!flag('crumb_noll_rest')){setFlag('crumb_noll_rest');return say('I yelled *"GOT ONE!"* all the way down from the ship. It was my own *coat*. The little ones came, too. They\'re in my *hat*.');}
  if(flag('crumb_noll'))return say(inTurn('nollr',['This pier is *low*. I like it. You can hear the *water*.','Fourteen years up there, and all I needed was a *cookie*.']));
  if(!Fish.has())return say('I yelled *"GOT ONE!"* all the way down from the ship. It was my own *coat*. Nothing\'s bitten since.');
  setFlag('crumb_noll1');
  if(!await crumbFor(s,id,'I yelled *"GOT ONE!"* all the way down from the ship. It was my own *coat*. Is that... a *cookie?*','Have a crumb'))return say('No rush. I\'m only *old*.');
  await Angler.cast(s,id,'right',32,26);
  await Angler.come(s,'fairyshrimp',{dx:16,dy:-34});await Angler.nibble(s);await Angler.bite(s);await say('*GOT ONE!* And it isn\'t my *coat!*');await Angler.pull(s,'fairyshrimp',{n:3});
  await s.say(null,'A *FAIRY SHRIMP*. Its egg can lie in the dry sand for *years and years*, until there\'s a pond.',{pic:'bug:fairyshrimp'});
  await say('How many years? More than *fourteen?*');await s.emote('player','...',56);
  await say('It waited longer than *me*. And it came up *dancing*.');await s.emote(id,'heart',50);await Angler.back(s);
  s.face(id,'player');await s.give('sugarwater',1);
  await say('*Miss Plunk* sent me fourteen cards. *"Try a cookie, dear."* Now I owe her *fourteen* back.');s.face(id,'right');setFlag('crumb_noll_rest');await crumbDone(s,'crumb_noll');
}
extendMap('joadsrest',{npcs:[{id:'noll_rest',name:'ANGLER NOLL',sprite:'fisher',voice:.7,x:29,y:26,dir:'right',if:()=>flag('c6_done'),talk:async(s,e)=>{try{await nollRest(s,e);}finally{Angler.now=null;}}}]});

// ═════════════ THE PIER: WHERE HAVE ALL THE FLIES GONE ═════════════
async function pierScene(s){
  const id='cf1',say=t=>s.say(id,t);
  setFlag('crumb_pier0');
  if(!await crumbFor(s,id,'The fish are *jumping*, and my rod\'s at *home!* Could I borrow yours? Is that a *snack* on it?'))return say('Of course. It\'s *your* snack.');
  await asideFor(s,id,[[50,66],[49,66],[48,66]]);await s.walk(id,'l2');s.face('player',id);await Angler.cast(s,id,'left',45,66);
  await Angler.come(s,'rattail',{dx:-24,dy:30});await Angler.nibble(s);await Angler.bite(s);await say('*It LIKES the cookie!*');await Angler.pull(s,'rattail',{n:3});
  await s.say(null,'A *RAT-TAILED MAGGOT*. When it grows up, it\'s going to be a *fly*.',{pic:'bug:rattail'});
  await s.emote(id,'!',40);await say('First the *flies* went. Then the fish. Then the *fishermen*. So if there\'s a *fly*...');await s.jump(id);
  for(const[x,y]of[[46,65],[44,66],[45,67],[43,67]]){s.sfx('splash',{r:rnd(.9,1.3),v:.6});World.parts.push({k:'ring',x:x*TS+8,y:y*TS+8,t:0,life:30});World.burst(x*TS+8,y*TS+6,'drop',9,{c:'#e0f8ff',v:1.2});await s.wait(9);}
  await say('*Everybody\'s coming BACK!*');await Angler.back(s);
  s.face(id,'player');await s.money(500);
  await say('I\'m writing to *Miss Plunk*. Every year, she sends me a card: *"Try a cookie, dear."* I\'ll draw her a *fish*.');
  await s.walk(id,'r2');s.face(id,'down');await crumbDone(s,'crumb_pier');
}
anglerTalk('mushicity','cf1',{flag:'crumb_pier',ready:()=>questReached('c10')||flag('gameDone'),scene:pierScene,after:async s=>s.say('cf1',inTurn('pier',['A man asked what I ever caught with my *hooks*. *"Nothing,"* I said. *"That\'ll be the hooks,"* he said.','I say *good morning* to all the fish now. It takes a while.','I got four bites today. One of them was a *phone*.']))});

// ═════════════ FIVE POSTCARDS ═════════════
/** One name at a time: whoever is next on the road */
const cardNext=()=>{const k=CRUMBS.find(k=>!flag(k)&&k!=='crumb_noll')||'crumb_noll';return{crumb_june:'If you see *June*, at *Murky Pond*, give her a *crumb*.',crumb_rod:'If you see *Rod*, on the fish barge in *Lilyport*, give him a *crumb*.',crumb_pike:'If you see *Pike*, on the dock in *Mushroom Hollow*, give him a *crumb*.',crumb_pier:'If you see the man on the big *pier* in *Mushi City*, give him a *crumb*.',
  crumb_noll:flag('c6_done')?'My last card to *Noll* came back. He lives in the *desert* now, at *Joad\'s Rest*. Give him a *crumb*.':'*Noll* went to look for a *higher pier*, fourteen years ago. If you ever see him, give him a *crumb*.'}[k];};
/** Miss Plunk has written to all five of them, every year. Nobody ever wrote back. True if she had something to say about it. */
async function plunkPostcards(s){
  if(!Fish.has()||flag('crumb_gold')||!questPast('c1_crest')||!flag('plunk_done')||G.quest==='c2'&&!flag('plunk_c2'))return false;
  const n=cardsSent(),had=flag('plunk_n')||0,say=t=>s.say('plunk',t),N=['','One','Two','Three','Four','Five'];
  if(n<5){const first=!flag('plunk_five');if(!first&&n<=had)return false;setFlag('plunk_five');setFlag('plunk_n',n);
    await say([first?`Five people still fish with *hooks*. Every year, I write to them: *"Try a cookie, dear."* ${n?'And now they write *back!*':'Nobody ever writes *back*.'}`:`*${N[n]}* of my five hook people wrote *back!* The ${n>1?'cards are':'card is'} under my *hat*. I\'m not *peeking*.`,cardNext()]);return true;}
  setFlag('crumb_gold');setFlag('plunk_five');setFlag('plunk_n',5);
  await s.emote('plunk','!',40);await say('Shh. Sit down. All *five* of my hook people wrote *back*. I didn\'t want to read them *alone*.');
  for(const t of['"Dear Miss Plunk. I thought you were *selling* cookies. I\'m sorry. I\'ve said sorry to the *weeds*, too. *June*."','"I moved. *One* step. My wife says hello. She also says *HA*. *Rod*."','"Caught one in my sleep. Best day of my li" and then a long line, all the way off the edge of the card. It\'s from *Pike*.',
    flag('crumb_noll1')?'"It waited longer than me. We\'re having *lunch*. Thirteen more cards to follow. *Noll*."':'"It was there the whole time. It *WAVED*. *Noll*." The stamp is from *space*.','The last one is a drawing of a *fish*. It looks very *happy*. It\'s from *the pier*.']){s.sfx('paper');await s.read(t);}
  await s.emote('plunk','heart',60);
  if(hasItem('goldcrumb')){await say('*Forty years* of cards. So I baked. I *never* bake. Take the whole *basket*.');await s.give('picnic',2);await s.give('sugarwater',2);}
  else{await say('*Forty years* of cards. This is from the *best cookie* I ever had. Put it away, *quick*. I can smell it, too.');await s.give('goldcrumb');}
  return true;
}
/** She says it when you stop by, before she asks about your bugs. (Being asked twice does no harm.) */
{const n=MAPS.mossywoods&&MAPS.mossywoods.npcs.find(n=>n.id==='plunk');if(n&&n.talk){const was=n.talk;n.talk=async(s,e)=>await plunkPostcards(s)?undefined:was(s,e);}}

// ═════════════ THE BIG ONE ═════════════
// A horseshoe crab, in the lake under Lilyport. It was here when the lake was still the sea.
const BIG_NEED=8;
const bigReady=()=>flag('c2_done')&&!G.caught.horseshoe;
/** Called by the water in Lilyport for every cast: what bites, or null for the ordinary ones. About every third cast, and never more than three in a row without. */
function bigOne(){
  if(!bigReady()||Fish.kinds()<BIG_NEED||Fish.log().casts<(flag('big_next')||0))return null;
  const miss=flag('big_miss')||0;if(!chance(1/3)&&miss<3){setFlag('big_miss',miss+1);return null;}
  setFlag('big_miss',0);return Fish.bug('horseshoe',clamp(partyLevel()-2,24,50),{big:true,need:12,gold:false,u:rnd(.82,1.08),miss:flag('big_met')?1+bigTired:0});
}
/** It got away again since the game was opened: it gets tired, too (Pull.begin) */
let bigTired=0;
/** It went home. It comes back in a few casts: it has time. */
const bigGone=()=>{if(flag('big_met'))bigTired++;setFlag('big_met');setFlag('big_next',Fish.log().casts+4);};
const isBig=w=>!!w&&w.k==='bug'&&w.id==='horseshoe'&&!!w.big;
{const set=Fish.set,play=Fish.play,landed=Fish.landed;
  // The music stops when the shadow comes, and starts again when you pull
  Fish.set=function(st){const n=this.now,big=isBig(n.what);if(big&&st==='come'&&!n.early){n.saw=true;Music(null);this.say('The water goes dark.','#b8d0ff');Fx.shake(1,40);}if(big&&st==='bite')Fx.shake(3,22);if(big&&st==='pull')Music('boss');return set.call(this,st);};
  Fish.play=async function(at,w,o){const q=play.call(this,at,w,o),n=this.now,ok=await q;if(isBig(w)&&!ok&&n.saw){bigGone();S.mapMusic();}return ok;};   // you took the line out before it came: then you haven't met it
  Fish.landed=async function(s,w,d,o){if(!isBig(w))return landed.call(this,s,w,d,o);
    if(flag('big_u'))w.u=flag('big_u');else setFlag('big_u',w.u);   // there is only one of it, so it is the same size every time
    const mm=this.mm(this.size(w.id,w.u)),again=flag('big_met');let r;s.shake(3,30);
    try{r=await landed.call(this,s,w,d,Object.assign({must:true},o,{
      line:again?`It\'s *back*. The old *HORSESHOE CRAB*, ${mm}. It isn\'t in a *hurry*.`:['It\'s as big as a *table*. It has legs, too. It has quite a *lot* of legs.',`It\'s a *HORSESHOE CRAB*, ${mm}. It was here when this lake was still the *sea*. It\'s older than *hands*.`],
      fight:Object.assign({music:'boss',hello:'The horseshoe crab looks at you with all ten eyes.'},o.fight)}));}catch(e){bigGone();throw e;}   // you lost, and somebody carried you home: it still remembers you
    s.mapMusic();
    if(r.r==='caught'){setFlag('big_met');await s.read('The lake goes *flat*. For the first time in a very long time, there\'s *nobody* down there.');}
    else{bigGone();await s.read(r.r==='ran'?'It sinks, without a *splash*. It isn\'t angry. It has *time*.':'It sinks, to have a *rest*. Maybe for a day. Maybe for a *million years*.');}
    return r;};}
/** Two lanes of open water in Lilyport where a shadow goes by once in a while: north of the arch, and south of the last pier */
function tableShadow(){
  const W=World,m=W.map;if(!m||m.id!=='lilyport'||!bigReady()||!Fish.has()||Fish.now&&isBig(Fish.now.what)||G.quest==='c2_race')return;
  const k=W.t%2400/1500;if(k>=1)return;const n=(W.t/2400|0)%2,x=lerp(-3,42,k)*TS,y=(n?58.6:5.2)*TS+Math.sin(k*9)*6,z=3.4,im=BugArt.mini('horseshoe','right',(W.t>>4)&1,{sil:'#0c2440'});
  X.save();X.globalAlpha=.26*Math.min(1,k*8,(1-k)*8);X.imageSmoothingEnabled=false;X.drawImage(im,x-8*z,y-7*z,16*z,14*z);X.restore();
}

// ── what people in Lilyport say about it ────────────────────
const tableTalk=()=>bigReady()&&Fish.has();
/** Finn felt it, Pru counts the bumps, Fitz has it in the book. Each of them says it once, and then every other time. */
async function finnBig(s,old){
  if(!flag('big_finn')){setFlag('big_finn');return s.say('c2_finn','Something went *under* me this morning, as big as a *table*. My float sat down on it and had a *ride*.');}
  if(folkTurn.finn=!folkTurn.finn)return old();
  return s.say('c2_finn',flag('big_met')?'I heard. You had the *table* on a *string*.':'The *table* went by again. I waved. It didn\'t wave back. It\'s a *table*.');
}
async function pruBig(s,old){
  if(!flag('big_pru')){setFlag('big_pru');return s.say('c2_pru','*Four* boats bumped into something this week. I asked the captains what it looked like. They all said *furniture*.');}
  if(folkTurn.pru=!folkTurn.pru)return old();
  return s.say('c2_pru',flag('big_met')?'You had it on a *string?* Next time, ask it to *signal* before it turns.':'Two more boats got bumped. I put up a sign for it. It says *SLOW*.');
}
async function fitzBig(s){
  const n=Fish.kinds();
  if(!flag('big_fitz')){setFlag('big_fitz');return s.say('c2_fitz',['The thing under the boats? This was all *sea* once. The sea left. It *didn\'t*.','Grandpa wrote: *"It only comes up for somebody who has had EIGHT KINDS of bug on the line."* I don\'t know who\'s *counting*.']);}
  if(flag('big_met'))return s.say('c2_fitz','You *met* it? It\'ll come back, right here in *Lilyport*. Bring your best *nets*.');
  return s.say('c2_fitz',n>=BIG_NEED?'Eight kinds? Then it knows you\'re *here*. Cast anywhere in *Lilyport*, and bring good *nets*.':`It wants *eight* kinds of bug on your line. You\'ve had *${['none','one','two','three','four','five','six','seven'][n]}*.`);
}
/** Put something in front of what somebody already says. fn(s,old,e): old() is whatever they would have said. */
function folkTalk(map,id,fn){const n=MAPS[map]&&MAPS[map].npcs.find(n=>n.id===id);if(!n||!n.talk){console.warn('nobody to ask',map,id);return;}const was=n.talk;n.talk=(s,e)=>fn(s,async()=>was(s,e),e);}
folkTalk('lilyport','c2_finn',(s,old)=>tableTalk()&&G.quest!=='c3'?finnBig(s,old):old());
folkTalk('lily_boats','c2_pru',async(s,old)=>{
  if(G.caught.horseshoe&&!flag('big_said_pru')){setFlag('big_said_pru');return s.say('c2_pru','You *caught* it? Now the captains are *bored*. One of them hit the dock, just to *feel* something.');}
  return tableTalk()?pruBig(s,old):old();});
folkTalk('lily_light','c2_fitz',async(s,old)=>{
  if(!flag('c2_fitzHi')||[1,2,3,4,5].every(i=>flag('c2_l'+i))&&!flag('c2_fitz')||(flag('po_pc')||0)>=1&&!flag('po_pc_done'))return old();   // his lamps and his parcel come first
  if(G.caught.horseshoe&&!flag('big_said_fitz')){setFlag('big_said_fitz');return s.say('c2_fitz','You caught it? Then this is the *last* line in Grandpa\'s book: *"It left with a kid and a cookie."*');}
  if(!tableTalk())return old();if(flag('big_fitz')&&!(folkTurn.fitz=!folkTurn.fitz))return old();return fitzBig(s);});
// Dr. Marshall has seen one before. He just can't say where.
folkTalk('dept','marshall',async(s,old)=>{
  if(!G.caught.horseshoe||flag('big_said_doc')||!questPast('c1')||(QUESTS[G.quest]||{}).map==='dept')return old();setFlag('big_said_doc');
  return s.say('marshall',flag('gameDone')?'A *horseshoe crab!* It was already here when *we* came. It looked up at the ship. Then it looked down again.':'A *horseshoe crab!* It has *blue* blood. People say that\'s a strange color. I *never* know what to say.');});
