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
async function plunkBefore(s){
  if(!flag('plunk_met')){setFlag('plunk_met');await plunkSay(s,['Shh. Hello. I\'m *Miss Plunk*.','I whisper because the bugs can *hear*. They don\'t mind us. They mind the *noise*.']);}
  await plunkSay(s,c1_ask({
    c1_margo:'The warden is *north* of here. Stay on the *path*, all the way up to the *stone steps*. You\'ll hear her before you see her.',
    c1_shake:'You want the *fruit trees*. They\'re up the *stone steps*, to the *left*. Shake them *politely*.',
    c1_signs:['Margo\'s signs? I heard them fall. *Thump*. Very rude.',`They're down at ${c1_and(c1_posts())}.`],
  },'I listen to the *pond*. It\'s a very good pond. Come back when you have a *minute*.'));
}

/** The story step. About a minute and a half, and it can't go wrong. */
async function plunkLesson(s){
  const again=hasItem('crumbrod'),a=Input.label('a');setFlag('plunk_met');
  if(again)await plunkSay(s,['You came back. So did *it*. It really wants that cookie.','Stand here, by me.']);
  else await plunkSay(s,['Shh. *Slowly*. They can hear your shoes.','Margo sent you. I know. I heard her. *Everybody* heard her.','You slept for ten years and didn\'t bother anybody. You\'re just who I need. Stand here, by me.']);
  await s.walk('player',PLUNK_BANK,{face:'right'});s.face('plunk','left');await s.wait(16);
  if(!again){
    await plunkSay(s,['This is a *stick*. This is a *string*. And on the end is a *cookie crumb*.','There\'s no hook. Hooks are *rude*.','A bug grabs the crumb and doesn\'t let go. Would *you* let go of a cookie?','So up it comes, and you say *hello*. That\'s all there is to it. I made one for you.']);
    await s.give('crumbrod',1,{desc:false});}
  await plunkSay(s,['We throw it in, and you watch the *float*. That\'s the little red thing on the string.',`Small nibbles don't count. Wait for the *big splash*. Then press *${a}*, and *keep it down*. That's how you *pull*.`]);
  s.face('plunk','right');
  let miss=0;const KIND=['You took it out again. That\'s all right. I have a *whole cookie*.','The little nibbles are only *hello*. Leave it in, and wait for the *big splash*.','No hurry, dear. I once sat here for a *week*. It was a lovely week.'];
  const r=await s.fish({d:'right',must:true,teach:true,quick:true,what:Fish.bug('glassworm',5,{gold:false}),
    intro:async s=>{await s.read('The string comes up. There\'s *nothing* on it.');s.face('plunk','left');await plunkSay(s,'Look *again*.');},
    line:['There *is* something there. You can see right *through* it.','It\'s a *GLASSWORM!* It has the crumb, and it won\'t let go.'],
    again:async s=>{s.face('plunk','left');await plunkSay(s,KIND[Math.min(miss++,2)]);s.face('plunk','right');},
    fight:{must:true,sure:true,hello:'The Glassworm is still holding on to the crumb!'}});
  s.mapMusic();await s.wait(20);s.face('plunk','left');
  if(r&&r.r==='caught')await plunkSay(s,['There. Nobody got *poked*, and somebody got a *cookie*.']);
  else{
    await s.read(['The glassworm lets go and drops back into the pond. *Plip*.','Then the water by your shoes moves. Something you can\'t quite see is climbing up your *net*.']);
    await s.bug('glassworm',5,{met:'It came back for the cookie'});await plunkSay(s,'It came back for the rest of the *cookie*. They do that. Very sensible.');}
  setFlag('plunk_done');
  await plunkSay(s,[`It works at *any* water. Ponds. The sea. Even *holes in the sand*. Stand at the edge and press *${a}*.`,'See the dark *shapes* in the water? That\'s *everybody*. Throw it right in front of one.','The strong ones pull *back*. Then the string turns *red*. So you let *go*. When it\'s *white* again, you pull.','Every place has its own bugs. And the *rare* ones only come to a crumb.','Everybody you meet gets written down in your *notebook*. Open the menu, pick *Notebook*, then *Fishing log*.','Come back when you\'ve met *five* different bugs. I\'ll have something for you. I\'m always *here*.']);
  await s.wait(20);await plunkSay(s,['Now, shh. *Listen*.','Birds. Crickets. The wind. That\'s the whole woods, having a *nice day*.']);
  await afterPlunk(s);
}

/** Somebody who was already past all this when she moved in */
async function plunkLate(s){
  setFlag('plunk_met');setFlag('plunk_done');
  await plunkSay(s,['Shh. Hello. I\'m *Miss Plunk*. We haven\'t met. You kept *running past*.','I made you something. It\'s a *stick*, a *string* and a *cookie crumb*. There\'s no hook. Hooks are *rude*.']);
  await s.give('crumbrod',1,{desc:false});
  await plunkSay(s,[`Stand at any water, look at it and press *${Input.label('a')}*. Wait for the *big splash*. Then press *${Input.label('a')}*, and *keep it down*.`,'If the string turns *red*, let *go*. When it\'s *white* again, pull.','The *rare* ones only come to a crumb. Tell me who you meet. I\'m always *here*.']);
}

// ── afterwards: how many, what for, and where next ──────────
const plunkBugs=()=>Fish.kinds(),plunkThings=()=>Object.keys(Fish.log().things).length;
/** What the stars in the log are for. With the hat, or the next time for whoever has the hat already */
const plunkStars=s=>{setFlag('plunk_stars');return plunkSay(s,['See the *stars* in your *fishing log?* You can get *three* for every bug.','One for getting it *out*. One for being *quick* at the big splash.','And one for letting *go* when the string is *red*. Then it\'s nice and *tired*.']);};
/** [flag, how many, what is waiting, giving it] */
const PLUNK_BUGS=[
  ['plunk_b5',5,'my other *hat*',async s=>{await plunkSay(s,['*Five* different bugs. Oh, that\'s lovely.','This is my other hat. Bugs *trust* it. I don\'t know why. It\'s only a hat.']);await s.gear('hat','bucket',false);await plunkStars(s);}],
  ['plunk_b10',10,'some *nets*, and a jar of coins',async s=>{await plunkSay(s,['*Ten!* I nearly said that out *loud*.','You\'ll need more nets. And I found these coins in a boot. I put the *boot* back.']);await s.give('silknet',5);await s.money(600);}],
  ['plunk_b16',16,'the *best* thing I have',async s=>{const had=hasItem('goldcrumb');
    await plunkSay(s,['*Sixteen*. I have to sit down. I *am* sitting down. I\'m just very short.',...(had?['This jelly is for one of your bugs. And I had a *golden crumb* for you. But you *have* one!','Then take *these*. Golden bugs can smell them, too.']:['This jelly is for one of your bugs. And this is a crumb from the *best cookie* I ever had.','*Golden* bugs can smell it. Tie it on next to the other one.'])]);await s.give('growjelly',1);if(had)await s.give('sugarwater',2);else await s.give('goldcrumb');}],
];
const PLUNK_THINGS=[
  ['plunk_t6',6,'a jar of *honey*',async s=>{await plunkSay(s,['*Six* different things that don\'t belong in the water. And you took them *out*.','The ponds are cleaner because of you. The bugs noticed. Have some honey.']);await s.give('honey',3);}],
  ['plunk_t12',12,'something *sweet*',async s=>{await plunkSay(s,['*Twelve!* I can see all the way down now. It turns out this pond has a *bottom*.','It\'s never been this clean. The bugs and I want you to have *this*.']);await s.give('nectar',3);await s.money(800);}],
];
const plunkNext=(L,n)=>L.find(q=>q[1]>n);
/** Maps you have been to and can get back to: on foot from here, or from any place the bees fly to */
function plunkReach(){const seen=new Set(),q=[World.map.id,...Object.keys(MAPS).filter(m=>MAPS[m].fastTravel)];while(q.length){const m=q.pop();if(seen.has(m)||!MAPS[m]||!G.visited[m])continue;seen.add(m);for(const e of MAPS[m].exits)if(typeof e.to==='string')q.push(e.to);}return seen;}
/** One bug you haven't had on the string, and the best place for it that you know, where it really bites right now. The first waters first, and the same bug until you have met it. */
function plunkHint(){
  const got=Fish.log().got,near=plunkReach(),ok=c=>{try{return cond(c);}catch(e){return false;}},tried=new Set();let far=false,left=false;
  const spots=id=>Object.values(WATERS).map(w=>{const m=FishLog.mapOf(w),q=near.has(m)&&ok(w.if)&&w.bugs.find(q=>q[0]===id&&ok(q[2]));return q&&{w,m,n:q[1],k:q[1]/w.bugs.reduce((n,q)=>n+q[1],0)};}).filter(Boolean).sort((a,b)=>b.k-a.k);
  for(const w of Object.values(WATERS))for(const[id]of[...w.bugs].sort((a,b)=>b[1]-a[1])){if(!BUGS[id]||got[id]||tried.has(id))continue;tried.add(id);left=true;
    const c=spots(id)[0];if(!c){if(!G.visited[FishLog.mapOf(w)])far=true;continue;}
    const n=BUGS[id].name;return[`Try ${c.m===World.map.id?'*right here*':`*${FishLog.name(c.m)}*`}${c.w.dry&&c.m!=='high'?', at a little *hole in the sand*':''}. There's ${/^[AEIOU]/i.test(n)?'an':'a'} *${n}* you haven't met.`,...(c.n<3?['It\'s very *shy*. It could take a lot of casts.']:[])];}
  return far?['The others live in waters you haven\'t *been* to yet. Keep going. I\'ll wait.']:left?['The others are a long way *off*. Somebody will take you, one day.']:['And that\'s *everybody*. You\'ve met everybody. I feel like I have, too.'];
}
/** Things she only says once */
async function plunkOnce(s){
  const L=Fish.log(),gold=goldDex(),K=flag('gameDone')&&!flag('plunk_king')&&G.party.concat(G.box).find(b=>b&&(b.key==='king'||b.id==='king'));
  if(K){setFlag('plunk_king');
    const p=World.player,[x,y]=p.x===30&&p.y===41?[31,42]:[30,41];s.sfx('hop');s.spawn({id:'plunk_k',sprite:'mini:king',x,y,dir:'up',solid:false});
    try{await s.jump('plunk_k');await s.emote('plunk','!',40);
      await plunkSay(s,['Oh. Oh, *my*. Is that *him?*','Your *Majesty*.','I always hoped it would be somebody *quiet*.','Would you like a crumb?']);
      await s.read('King takes the crumb in his two front feet. That leaves *twelve* to stand on.');await s.emote('plunk_k','heart',50);}finally{s.despawn('plunk_k');}
    return true;}
  const g=Object.keys(L.got).find(id=>gold[id]);
  if(g&&!flag('plunk_gold')){setFlag('plunk_gold');await plunkSay(s,[`A *golden ${BUGS[g].name}?* And it let you *hold* it?`,'I\'ve been sitting here for forty years, and I\'ve seen *one*. It winked at me. I\'ve never told anybody.']);return true;}
  const b=Object.keys(L.got).find(id=>BUGS[id]&&L.got[id].best>=Fish.range(id)[1]*.97);
  if(b&&!flag('plunk_big')){setFlag('plunk_big');await plunkSay(s,[`Your biggest *${BUGS[b].name}* was *${Fish.mm(L.got[b].best)}?* They don't come any *bigger*.`,'Did you hold it up to a ruler? I hope you *asked* first.']);return true;}
  if(flag('plunk_b5')&&!flag('plunk_stars')&&Fish.stars()){await plunkStars(s);return true;}
  return false;
}
async function plunkLog(s){
  if(flag('plunk_parcel')&&!flag('plunk_met')){setFlag('plunk_met');await plunkSay(s,['Shh. Hello. I\'m *Miss Plunk*. You got my *parcel*.','I threw it as quietly as I could.']);}
  let gave=false;const L=Fish.log(),jar=Math.min(300,L.jar);
  if(jar>=15){L.jar=0;const first=!flag('plunk_jar');setFlag('plunk_jar');await plunkSay(s,first?['Every time you put one *back*, I put three coins in a *jar*. I can hear the *plip* from here.','It\'s your jar. Here. It was getting *loud*.']:'You put some more of them *back*. I heard every *plip*. Here\'s your *jar*.');await s.money(jar);}
  for(const[n,L]of[[plunkBugs(),PLUNK_BUGS],[plunkThings(),PLUNK_THINGS]])for(const[f,k,,give]of L)if(n>=k&&!flag(f)){setFlag(f);await give(s);gave=true;}
  if(!gave&&await plunkOnce(s))return;
  const n=plunkBugs(),t=plunkThings(),a=plunkNext(PLUNK_BUGS,n),b=plunkNext(PLUNK_THINGS,t),out=[];
  if(!n)out.push(`Nobody on the string yet? They're only *shy*. When you've met *${numw(a[1])}* different bugs, you get ${a[2]}.`);
  else out.push(`${n>1?`You've met *${numw(n)}* different bugs on the string.`:'You\'ve met *one* bug on the string. That\'s how it *starts*.'} ${a?`At *${numw(a[1])}*, you get ${a[2]}.`:'That\'s more than *me*. Don\'t tell the pond.'}`);
  if(t)out.push(`And you pulled out *${numw(t)}* other ${t>1?'things':'thing'}. ${b?`At *${numw(b[1])}*, there's ${b[2]} in it for you.`:'You can stop now, if you like. You won\'t.'}`);
  await plunkSay(s,out.concat(plunkHint()));
}
async function plunkTalk(s){
  if(!questReached('c1_fish'))return plunkBefore(s);
  if(G.quest==='c1_fish')return plunkLesson(s);
  if(!Fish.has())return plunkLate(s);
  const way=c1_ask({
    c1_hatch:'Keep *walking*, dear. That\'s all a chrysalis wants. Up the path and back is plenty.',
    c1_quiet:'Everything *stopped*. It came from the *northwest*. Take the path up the *west* side. I like quiet, but not *that* kind.',
    c1_crest:['The crickets are back. That was *you*.','Margo is waiting at her *cabin*, up the *stone steps*. She wants to say *thank you*. Cover your ears.'],
    c2:!flag('plunk_c2')&&'Murky Pond is *east*, over the bridge. There are bugs in that water I\'ve only *heard* about. Take your *string*.',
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
    await s.read(['A small *parcel*. It\'s a little damp.','*FROM: MISS PLUNK. THE POND, MOSSY WOODS.*','There\'s a note inside, in very small letters.']);
    await s.read(['"Dear {name}. We haven\'t met. I\'m the one in the *yellow hat*. This is a *crumb rod*."','"It\'s a stick, a string and a cookie crumb. There\'s no hook. Hooks are *rude*."']);
  }finally{W.objs=W.objs.filter(q=>q!==o);}
  await s.give('crumbrod',1,{desc:false});setFlag('plunk_parcel');setFlag('plunk_done');
  {const w=[p.dir,...DIRN].find(d=>Fish.line(p.x,p.y,d).length);if(w)s.face('player',w);}   // the button says Cast right away
  await s.read([`"Stand at any water, look at it and press *${Input.label('a')}*. Wait for the *big splash*. Then press *${Input.label('a')}*, and *keep it down*."`,'"If the string turns *red*, let *go*. When it\'s *white* again, pull."',W.map.id==='mossywoods'?'"I\'m right over there, by the pond. I would have called you, but I don\'t *shout*."':'"Come and tell me who you *meet*. I\'m always at the pond, in *Mossy Woods*."']);
}
