'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_story.js — Miss Plunk at the pond in Mossy Woods: the crumb rod, the first catch, the parcel for older saves, and what she gives you for more.
//   The story step is c1_fish (ch01.js), between the trail signs and the chrysalis.
//   Flags: plunk_met, plunk_done (the first catch), plunk_parcel (it came by parcel), plunk_b5 b10 b16 (bugs), plunk_t6 t12 (things),
//   plunk_big, plunk_gold, plunk_king, plunk_stars (said once), plunk_c2, plunk_jar (coins for the ones you put back: Fish.log().jar).
// ─────────────────────────────────────────────────────────────
CAST.plunk={name:'MISS PLUNK',sprite:'plunk',v:1.3};
{const W=Scenes.defs.wardrobe;if(W&&W.HINTS)W.HINTS.bucket='For anyone who has met five bugs on a string.';}
const PLUNK_AT=[31,41],PLUNK_BANK=[30,40];

/** Her bucket. The guests can leave whenever they like. */
defObj('plunk_bucket',{w:1,h:1,frames:4,fps:3,label:'Look',size:[20,22],art(p,o,s,f){const m=ramp('#5a9ab8'),x=[7,9,12,9][f];
  p.ell(10,19,8,2.4,'#1e14324d');p.poly([[2,8],[18,8],[15,19],[5,19]],m[2]);p.poly([[2,8],[6,8],[7,19],[5,19]],m[3]);p.poly([[14,8],[18,8],[15,19],[13,19]],m[1]);p.rect(3,12,14,1,m[1]);
  p.ell(10,8,8,2.8,m[4]);p.ell(10,8,6.4,2,'#3a88b8');p.rect(x-3,8,7,1,'#8ad0e8');p.rect(x-1,7,3,2,'#6a4a28');p.set(x-2,8,'#3a2818');p.set(x+2,8,'#3a2818');p.outline();}});

// ── what she says ───────────────────────────────────────────
const plunkSay=(s,t,o)=>s.say('plunk',t,o);
const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const numw=n=>NUMW[n]||String(n);
/** Before you know each other: she whispers, and she always knows where you were going. */
const plunkBefore=s=>{setFlag('plunk_met');return plunkSay(s,c1_ask({
  c1_margo:'Shh. The warden is *north*, up the *stone steps*. You\'ll hear her before you see her.',
  c1_shake:'Shh. The *fruit trees* are up the *stone steps*, to the *left*. Shake them *politely*.',
  c1_signs:'Margo\'s *signs?* I heard them fall. *Thump*. Very rude.',
},'Shh. I\'m listening to the *pond*. It\'s a very good pond.'));};

/** The story step: get the rod, one line, cast. The rest you find out with the reel under your thumb: a pale one shows how it goes around until yours does. It can't go wrong. */
async function plunkLesson(s){
  const again=hasItem('crumbrod');setFlag('plunk_met');
  await plunkSay(s,again?'You came back. So did *it*. It really wants that cookie.':'Shh. *Slowly*. They can hear your *shoes*.');
  await s.walk('player',PLUNK_BANK,{face:'right'});s.face('plunk','left');
  if(!again){
    await plunkSay(s,'A *stick*. A *string*. A *cookie crumb*. There\'s no hook. Hooks are *rude*.');
    await s.give('crumbrod',1,{desc:false});
    await plunkSay(s,'The bugs hold on all by *themselves*. Would *you* let go of a cookie?');}
  s.face('plunk','right');
  let miss=0;const KIND=['You took it out again. That\'s all right. I have a *whole cookie*.','The little nibbles are only *hello*. Wait for the *big splash*.','No hurry, dear. I once sat here for a *week*. It was a lovely week.'];
  const r=await s.fish({d:'right',must:true,teach:true,tell:'Round and round, dear.',teller:'plunk',quick:true,what:Fish.bug('glassworm',5,{gold:false}),
    intro:async s=>{await s.read('The string comes up. There\'s *nothing* on it.');s.face('plunk','left');await plunkSay(s,'Look *again*.');},
    line:'It\'s a *GLASSWORM!* You can see right *through* it.',
    again:async s=>{s.face('plunk','left');await plunkSay(s,KIND[Math.min(miss++,2)]);s.face('plunk','right');},
    fight:{must:true,sure:true,hello:'The Glassworm won\'t let go of the crumb!'}});
  s.mapMusic();s.face('plunk','left');
  if(!r||r.r!=='caught'){await s.read('The glassworm drops back into the pond. *Plip*. Then something you can\'t quite *see* climbs up your net.');await s.bug('glassworm',5,{met:'It came back for the cookie'});}
  setFlag('plunk_done');
  await plunkSay(s,['There. Nobody got *poked*, and somebody got a *cookie*.','Come and tell me when you\'ve met *five* different bugs. You can *whisper*.']);
  await afterPlunk(s);
}

/** Somebody who was already past all this when she moved in */
async function plunkLate(s){
  setFlag('plunk_met');setFlag('plunk_done');
  await plunkSay(s,'We haven\'t met. You kept *running past*. I made you a *stick*, a *string* and a *cookie crumb*. No hook. Hooks are *rude*.');
  await s.give('crumbrod',1,{desc:false});
  await plunkSay(s,'Any *water* will do. Come and tell me who you *meet*.');
}

// ── afterwards: how many, what for, and where next ──────────
const plunkBugs=()=>Fish.kinds(),plunkThings=()=>Object.keys(Fish.log().things).length;
/** What the stars in the log are for: once, the next time you come by after the hat */
const plunkStars=s=>{setFlag('plunk_stars');return plunkSay(s,'Every bug has three *stars*. Get it *out*. Be *quick* at the big splash. And keep the *string* whole.');};
/** [flag, how many, what is waiting (nothing said about it: a surprise), giving it] */
const PLUNK_BUGS=[
  ['plunk_b5',5,'my other *hat*',async s=>{await plunkSay(s,'*Five!* This is my other hat. Bugs *trust* it. I don\'t know why. It\'s only a hat.');await s.gear('hat','bucket',false);}],
  ['plunk_b10',10,'some *nets*, and a jar of coins',async s=>{await plunkSay(s,'*Ten!* I nearly said that out *loud*. I found some coins in a boot. I put the *boot* back.');await s.give('silknet',5);await s.money(600);}],
  ['plunk_b16',16,'the *best* thing I have',async s=>{const had=hasItem('goldcrumb');
    await plunkSay(s,'*Sixteen*. I have to sit down. I *am* sitting down. I\'m just very short.');await s.give('growjelly',1);if(had)await s.give('sugarwater',2);else await s.give('goldcrumb');}],
];
const PLUNK_THINGS=[
  ['plunk_t6',6,null,async s=>{await plunkSay(s,'You took *six* things out of the water that don\'t belong there. The bugs *noticed*. They got you something.');await s.give('honey',3);}],
  ['plunk_t12',12,null,async s=>{await plunkSay(s,'You took out *twelve* things, and now I can see all the way down. It turns out this pond has a *bottom*.');await s.give('nectar',3);await s.money(800);}],
];
const plunkNext=(L,n)=>L.find(q=>q[1]>n);
/** Maps you have been to and can get back to: on foot from here, or from any place the bees fly to */
function plunkReach(){const seen=new Set(),q=[World.map.id,...Object.keys(MAPS).filter(m=>MAPS[m].fastTravel)];while(q.length){const m=q.pop();if(seen.has(m)||!MAPS[m]||!G.visited[m])continue;seen.add(m);for(const e of MAPS[m].exits)if(typeof e.to==='string')q.push(e.to);}return seen;}
/** One line: a bug you haven't had on the string, and the best place for it that you know, where it really bites right now. The first waters first, and the same bug until you have met it. */
function plunkHint(){
  const got=Fish.log().got,near=plunkReach(),ok=c=>{try{return cond(c);}catch(e){return false;}},tried=new Set();let far=false,left=false;
  const spots=id=>Object.values(WATERS).map(w=>{const m=FishLog.mapOf(w),q=near.has(m)&&ok(w.if)&&w.bugs.find(q=>q[0]===id&&ok(q[2]));return q&&{w,m,n:q[1],k:q[1]/w.bugs.reduce((n,q)=>n+q[1],0)};}).filter(Boolean).sort((a,b)=>b.k-a.k);
  for(const w of Object.values(WATERS))for(const[id]of[...w.bugs].sort((a,b)=>b[1]-a[1])){if(!BUGS[id]||got[id]||tried.has(id))continue;tried.add(id);left=true;
    const c=spots(id)[0];if(!c){if(!G.visited[FishLog.mapOf(w)])far=true;continue;}
    const n=BUGS[id].name;const a=`There's ${/^[AEIOU]/i.test(n)?'an':'a'} *${n}*`;return(c.m===World.map.id?a+' *right here*.':`Try *${FishLog.name(c.m)}*. ${a} ${c.w.dry&&c.m!=='high'?'in a *hole in the sand*':'there'}.`)+(c.n<3?' It\'s very *shy*.':'');}
  return far?'The others live in waters you haven\'t *been* to yet.':left?'The others are a long way *off*.':'That\'s *everybody*. I feel like I\'ve met them, too.';
}
/** Things she only says once */
async function plunkOnce(s){
  const L=Fish.log(),gold=goldDex(),K=flag('gameDone')&&!flag('plunk_king')&&G.party.concat(G.box).find(b=>b&&(b.key==='king'||b.id==='king'));
  if(K){setFlag('plunk_king');
    const p=World.player,[x,y]=p.x===30&&p.y===41?[31,42]:[30,41];s.sfx('hop');s.spawn({id:'plunk_k',sprite:'mini:king',x,y,dir:'up',solid:false});
    try{await s.jump('plunk_k');await s.emote('plunk','!',40);
      await plunkSay(s,'Oh. Oh, *my*. Your *Majesty*. Would you like a *crumb?*');
      await s.read('King takes the crumb in his two front feet. That leaves *twelve* to stand on.');await s.emote('plunk_k','heart',50);}finally{s.despawn('plunk_k');}
    return true;}
  const g=Object.keys(L.got).find(id=>gold[id]);
  if(g&&!flag('plunk_gold')){setFlag('plunk_gold');await plunkSay(s,`A *golden ${BUGS[g].name}?* In forty years, I've seen *one*. It *winked* at me. I've never told anybody.`);return true;}
  const b=Object.keys(L.got).find(id=>BUGS[id]&&L.got[id].best>=Fish.range(id)[1]*.97);
  if(b&&!flag('plunk_big')){setFlag('plunk_big');await plunkSay(s,`A *${BUGS[b].name}* of *${Fish.mm(L.got[b].best)}?* They don't come any *bigger*. I hope you *asked* before you measured it.`);return true;}
  if(flag('plunk_b5')&&!flag('plunk_stars')&&Fish.stars()){await plunkStars(s);return true;}
  return false;
}
async function plunkLog(s){let gave=false;
  if(flag('plunk_parcel')&&!flag('plunk_met')){setFlag('plunk_met');await plunkSay(s,'You got my *parcel*. I threw it as *quietly* as I could.');gave=true;}
  const L=Fish.log(),jar=Math.min(300,L.jar);
  if(jar>=15){L.jar=0;const first=!flag('plunk_jar');setFlag('plunk_jar');await plunkSay(s,first?'Every time you put one *back*, I hear the *plip*, and I put three coins in a jar. It\'s *your* jar.':'You put some more of them *back*. I heard every *plip*.');await s.money(jar);gave=true;}
  for(const[n,L]of[[plunkBugs(),PLUNK_BUGS],[plunkThings(),PLUNK_THINGS]])for(const[f,k,,give]of L)if(n>=k&&!flag(f)){setFlag(f);await give(s);gave=true;}
  if(gave||await plunkOnce(s))return;
  // one box: how many, what is waiting, and who to look for
  const n=plunkBugs(),a=plunkNext(PLUNK_BUGS,n),N=numw(n),one=!n?'Nobody yet? They\'re only *shy*.':`*${N[0].toUpperCase()+N.slice(1)}* ${a?`so far. At *${numw(a[1])}*, you get ${a[2]}.`:'of them. That\'s more than *me*.'}`,hint=plunkHint(),all=one+' '+hint;
  await plunkSay(s,wrap(plain(all),338,22).length>3?[one,hint]:all);
}
async function plunkTalk(s){
  if(!questReached('c1_fish'))return plunkBefore(s);
  if(G.quest==='c1_fish')return plunkLesson(s);
  if(!Fish.has())return plunkLate(s);
  const way=c1_ask({
    c1_hatch:'Keep *walking*, dear. That\'s all a chrysalis wants.',
    c1_quiet:'Everything *stopped*, up in the *northwest*. I like quiet, but not *that* kind.',
    c1_crest:'The crickets are back. That was *you*. Margo wants to say *thank you*, up at her *cabin*. Cover your ears.',
    c2:!flag('plunk_c2')&&'There are bugs in *Murky Pond* that I\'ve only *heard* about. It\'s *east*, over the bridge.',
  },'');
  if(way){if(G.quest==='c2')setFlag('plunk_c2');return plunkSay(s,way);}
  return plunkLog(s);
}

extendMap('mossywoods',{
  npcs:[{id:'plunk',x:PLUNK_AT[0],y:PLUNK_AT[1],dir:'right',talk:plunkTalk}],
  objects:[['plunk_bucket',30,42,{talk:async s=>{await s.read('There\'s a *backswimmer* in the bucket, doing laps. A tiny card on the handle says *GUEST*.');}}]],
});

// ── the parcel, for a save that was already past the pond ───
/** It comes once, in a quiet moment, by some water that has bugs in it. Whoever got the rod from her in person never sees it. */
const plunkPost={map:'',idle:0};
const plunkWorldUpdate=World.update;
World.update=function(...a){const r=plunkWorldUpdate.apply(this,a);plunkWatch(this);return r;};
function plunkWatch(W){
  if(!G||!W.map||!W.player||Test.fast||hasItem('crumbrod')||!questPast('c1_fish'))return;
  if(plunkPost.map!==W.map.id){plunkPost.map=W.map.id;plunkPost.idle=0;}
  const w=!Script.running&&!Dialog.active&&Scenes.is('world')&&!W.player.moving&&!W.path&&Fx.cover<=0&&!G.sprite&&!(W.quiet>0)&&!W.player.flat?Fish.here():null;
  plunkPost.idle=w&&w.bugs.length&&!w.still?plunkPost.idle+1:Math.min(plunkPost.idle,120);
  if(plunkPost.idle>200)Script.run(plunkParcel);
}
async function plunkParcel(s){
  const W=World,p=W.player,free=d=>{const[x,y]=[p.x+DIRS[d][0],p.y+DIRS[d][1]];return W.ground(x,y)&&!W.targetAt(x,y)&&!W.exitAt(x,y);},D=['down',p.dir,'left','right','up'].filter(free),d=D.find(d=>W.kind(p.x+DIRS[d][0],p.y+DIRS[d][1])!=='shallow')||D[0],[x,y]=d?[p.x+DIRS[d][0],p.y+DIRS[d][1]]:[p.x,p.y];
  const o={type:'parcel',def:OBJ.parcel,x,y:y-9,w:1,h:1,o:{size:'s',v:0,z:y+1.2},seed:0};W.objs.push(o);
  try{
    s.sfx('whistle');for(let i=1;i<=34;i++){const k=i/34;o.y=y-9*(1-k*k);await s.wait(1);}
    const wet=W.kind(x,y)==='shallow';s.sfx(wet?'splash':'thud',{v:.6});W.burst(x*TS+8,y*TS+13,wet?'drop':'dust',10);await s.emote('player','!',40);if(d)s.face('player',d);
    await s.read(['A small *parcel*. It\'s a little damp. *FROM: MISS PLUNK, THE POND, MOSSY WOODS.*','"Dear {name}. This is a stick, a string and a *cookie crumb*. There\'s no hook. Hooks are *rude*."']);
  }finally{W.objs=W.objs.filter(q=>q!==o);}
  await s.give('crumbrod',1,{desc:false});setFlag('plunk_parcel');setFlag('plunk_done');
  {const w=[p.dir,...DIRN].find(d=>Fish.line(p.x,p.y,d).length);if(w)s.face('player',w);}   // the button says Cast right away
  await s.read('"I would have called you, but I don\'t *shout*."');
}
