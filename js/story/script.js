'use strict';
// ─────────────────────────────────────────────────────────────
// script.js — cutscenes and quest logic as plain async functions.
//   Script.run(async s=>{ await s.say('pip','WOW!'); await s.walk('pip','u2 l1'); })
// While a script runs the player can't move. Timing is counted in game
// frames (60/s), never wall-clock, so tests can run it at any speed.
// ─────────────────────────────────────────────────────────────
class ScriptAbort extends Error{}
const Script={
  running:0,waits:[],
  tick(){if(!this.waits.length)return;const w=this.waits;this.waits=[];for(const q of w){if(--q.n<=0)q.res();else this.waits.push(q);}},
  wait(n){return n<=0?Promise.resolve():new Promise(res=>this.waits.push({n:typeof Test!=='undefined'&&Test.fast?Math.min(n,2):n,res}));},
  async run(fn){this.running++;try{return await fn(S);}catch(e){if(e instanceof ScriptAbort){Fx.barsTo=0;if(World.cam)World.cam.follow=true;}else{Main.errs++;console.error('script error',e);UI.toast('Something went wrong here, but you can keep playing.');if(Fx.cover>0)Fx.to(0,10);Fx.barsTo=0;if(World.cam)World.cam.follow=true;}}finally{this.running--;if(!this.running){Fx.barsTo=0;if(World.map&&!World.cam.follow&&!World.cam.pan)World.cam.follow=true;}if(!this.running&&World.map){World.refresh();if(!World.follower)World.spawnFollower();Save.auto();}}},
};
/** The script API. Every method is awaitable. `who` is an NPC id, 'player', a CAST id, or null for the narrator. */
const S={
  G:()=>G,
  // ── talking ──
  say:(who,text,o)=>Dialog.say(who,text,o),
  /** Narration or a sign: no portrait */
  read:text=>Dialog.say(null,text),
  /** Returns the index chosen */
  choose:(who,text,choices,o)=>Dialog.choose(who,text,choices,o),
  async yes(who,text,y='Yes',n='No'){return(await Dialog.choose(who,text,[y,n],{cancel:1}))===0;},
  toast:(t,o)=>UI.toast(t,o),
  // ── staging ──
  wait:n=>Script.wait(n),
  ent:id=>World.ent(id),
  face(who,to){const e=World.ent(who);if(!e)return;if(DIRS[to])e.dir=to;else{const o=World.ent(to);if(o)e.dir=dirTo(e.x,e.y,o.x,o.y);}},
  /** Walk a path: 'u3 l2 d1', or to a tile [x,y] (path-finds). o:{speed (frames/tile), ghost, face} */
  async walk(who,path,o={}){const e=World.ent(who);if(!e)return;const sp=o.speed||(o.run?RUN:WALK);let steps=[];if(Array.isArray(path)){steps=World.pathFor(e,path[0],path[1]);if(!steps){World.place(e,path[0],path[1]);return;}}else for(const p of path.trim().split(/\s+/)){const d={u:'up',d:'down',l:'left',r:'right'}[p[0]],n=parseInt(p.slice(1)||'1');for(let i=0;i<n;i++)steps.push(d);}
    for(const d of steps){while(e.moving)await Script.wait(1);World.tryStep(e,d,sp,true);await Script.wait(sp);while(e.moving&&!(typeof Test!=='undefined'&&Test.fast))await Script.wait(1);if(typeof Test!=='undefined'&&Test.fast&&e.moving){e.moving=false;e.px=e.x*TS;e.py=e.y*TS;}}if(o.face)S.face(who,o.face);},
  /** Several things at once: await s.all(s.walk(..),s.walk(..)) */
  all:(...p)=>Promise.all(p),
  async emote(who,k='!',n=40){const e=World.ent(who);if(!e)return;e.emote={k,t:n};Sfx(k==='!'?'emote':'pop');await Script.wait(n);},
  async jump(who,v=2.4){const e=World.ent(who);if(!e)return;e.vz=v;e.z=.01;Sfx('hop');await Script.wait(Math.ceil(v*2/.32)+2);},
  spawn(def){const e=World.mk(Object.assign({kind:'npc',def:Object.assign({id:def.id},def),sprite:def.sprite||def.id,hx:def.x,hy:def.y,temp:true},def));e.def=null;e.scripted=def;if(def.talk)e.def={id:def.id,talk:def.talk,name:def.name};World.ents.push(e);return e;},
  despawn(who){World.ents=World.ents.filter(e=>e.id!==who);},
  place(who,x,y,dir){const e=World.ent(who);if(!e)console.warn('place: no',who);if(e){World.place(e,x,y);if(dir)e.dir=dir;}},
  hide(who,v=true){const e=World.ent(who);if(e)e.hidden=v;},
  // ── camera and screen ──
  pan:(x,y,n=40)=>World.panTo(x,y,typeof Test!=='undefined'&&Test.fast?1:n),
  async camBack(n=24){const p=World.player;await World.panTo(p.x,p.y,n);World.cam.follow=true;},
  shake:(m,n)=>{Fx.shake(m,n);},
  flash:(c,n)=>{Fx.flash(c,n);},
  fadeOut:(n=20,c='#000',mode)=>Fx.to(1,Test.fast?1:n,c,mode),
  fadeIn:(n=20,mode)=>Fx.to(0,Test.fast?1:n,Fx.coverC,mode||Fx.mode),
  title:(lines,o)=>Fx.title(lines,o),
  bars:(on=true)=>{Fx.barsTo=on?1:0;},
  burst(who,kind,n,o){const e=Array.isArray(who)?{px:who[0]*TS,py:who[1]*TS}:World.ent(who);if(e)World.burst(e.px+8,e.py+4,kind,n,o);},
  // ── sound ──
  music:(n,o)=>Music(n,o),sfx:(n,o)=>Sfx(n,o),
  mapMusic(){const m=World.map;Music(typeof m.music==='function'?m.music():m.music);},
  // ── the world ──
  /** Go to a map. x can be a gate name: s.warp('mosswick','north') */
  /** s.warp('map',x,y,'down','white') or s.warp('map','gate','down','white'). fx: fade, white, door, none */
  async warp(map,x,y,dir,fx='fade'){if(typeof x==='string'&&DIRS[y]){fx=dir||fx;dir=y;}if(typeof x==='string'||x===undefined){[x,y]=arrival(map,x);}const p=World.player,c=World.cam;if(fx!=='none'){if(fx==='door'){Sfx('door');Fx.irisAt((p.px+8-c.x)*2,(p.py+4-c.y)*2);await Fx.to(1,Test.fast?1:16,'#000','iris');}else await Fx.to(1,Test.fast?1:14,fx==='white'?'#fff':'#000');}
    World.load(map,x,y,dir);const q=World.player;World.draw();if(MAPS[map].onEnter&&fx!=='silent'){S._enter=MAPS[map].onEnter;}if(fx!=='none'){Fx.irisAt((q.px+8-World.cam.x)*2,(q.py+4-World.cam.y)*2);await Fx.to(0,Test.fast?1:16,Fx.coverC,fx==='door'?'iris':'fade');}if(S._enter){const f=S._enter;S._enter=null;await f(S);}},
  refresh:()=>World.refresh(),
  quiet(on=true,instant){World.quietTo=on?1:0;if(instant)World.quiet=World.quietTo;if(on)Music('quiet');},
  /** Colour floods back from a point: the best moment in the game, use it for victories over the Quiet. */
  async bloom(){Sfx('bloom');Fx.flash('#fff8d8',30);World.quietTo=0;const p=World.player;for(let i=0;i<5;i++){World.burst(p.px+8+rnd(-70,70),p.py+rnd(-50,50),pick(['spark','leaf','note','star']),14,{v:1.6,c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#fff'])});await Script.wait(7);}S.mapMusic();await Script.wait(20);},
  /** Let the whole screen ripple with the Hum for a moment. */
  async hum(n=90){Sfx('hum');World.humT=n;for(let i=0;i<n/15;i++){World.burst(World.player.px+8+rnd(-90,90),World.player.py+rnd(-80,80),'spark',5,{c:pick(['#80ffe0','#ffe890','#f0a0ff']),g:-.02,life:50});await Script.wait(15);}},
  setTile:(x,y,k)=>Terrain.set(World.map,x,y,k),
  // ── progress ──
  flag:(k,v)=>setFlag(k,v),has:k=>!!G.flags[k],
  /** Move the main story on. With tutorials on it also shows the new objective. */
  quest(id){if(!QUESTS[id]){console.warn('unknown quest',id);return;}if(G.quest===id)return;G.quest=id;if(typeof Test!=='undefined'&&Test.reached)Test.reached.add(id);if(Opts.help){Sfx('quest');const q=QUESTS[id],t=typeof q.text==='function'?q.text():q.text;UI.toast(t,{life:200,color:'#3a4a80'});}World.refresh&&World.map&&World.refresh();},
  /** Chapter card. s.chapter(2,'WEEDS') or s.chapter(6,'SORRY WE MISSED YOU','ACT TWO - THE DELIVERY') */
  async chapter(n,title,act){setFlag('chapter',n);if(n!==13)Sfx('chapter');await Fx.title([],{hold:220,draw:t=>chapterCard(t,n,title,act)});},
  /** Someone walks behind you from now on (character id), or null to stop */
  companion(id){if(id)G.companion=id;else delete G.companion;World.spawnFollower();},
  /** Bugs that trail behind you (species ids), or null */
  swarm(ids){if(ids)G.swarm=ids;else delete G.swarm;World.spawnFollower();},
  /** Play as somebody else ('player_kid'), or null for yourself */
  playAs(sprite){if(sprite)G.sprite=sprite;else delete G.sprite;if(World.player)World.player.sprite=sprite||'player';},
  // ── things ──
  /** Give an item with a fanfare. o:{quiet,text} */
  async give(id,n=1,o={}){addItem(id,n);if(o.quiet)return;Sfx(ITEMS[id].kind==='key'?'fanfare':'item');await Dialog.say(null,o.text||`You got ${n>1?n+'× ':''}*${ITEMS[id].name}*!`,{pic:'item:'+id});if(ITEMS[id].kind==='key'&&o.desc!==false)await Dialog.say(null,ITEMS[id].desc,{pic:'item:'+id});if(ITEMS[id].kind==='egg'){addItem(id,-n);for(let i=0;i<n;i++)G.hatching.push({item:id,species:ITEMS[id].species,steps:0,need:ITEMS[id].need});}},
  take:(id,n=1)=>addItem(id,-n),
  /** Pick up something lying in the world: {id,n,flag} | {money,flag} | {gear:[slot,id],flag} */
  async pickup(it){setFlag(it.flag);World.refresh();if(it.money){await S.money(it.money);return;}if(it.gear){await S.gear(...it.gear);return;}await S.give(it.id,it.n||1);},
  async money(n){G.money=Math.max(0,G.money+n);Sfx('coin');if(n>0)await Dialog.say(null,`You got *${n} coins*!`);},
  async gear(slot,id,wear){G.gearOwned[id]=1;if(wear)G.gear[slot]=id;Sfx('fanfare');const g=GEAR[slot][id];await Dialog.say(null,[`You got the *${g.name}*!`,g.perkText?`Wear it for: *${g.perkText}*. Change clothes in the menu.`:wear?'You put it on.':'Change clothes in the menu.']);},
  /** Give a bug (new or pre-made). Returns the instance. */
  async bug(id,lv,o={}){const b=newBug(id,lv,o),w=gainBug(b);Sfx('caught');await Dialog.say(null,o.text||`*${bugName(b)}* joined you!`,{pic:'bug:'+id+(o.gold?':gold':'')});if(w==='box')await Dialog.say(null,'Your team is full, so it went to the *BUG HOTEL*. Swap bugs there from the menu.');if(!World.follower)World.spawnFollower();return b;},
  async hatch(h){const b=newBug(h.species,Math.max(5,partyLevel()-1),{met:World.map.name});Sfx('spot');await Scenes.push('evolve',{hatch:true,from:h.item,bug:b});const w=gainBug(b);S.flag('hatched_'+h.species);await Dialog.say(null,`*${bugName(b)}* crawled out and looked right at you!`,{pic:'bug:'+h.species});if(w==='box')await Dialog.say(null,'Your team is full, so it went to the *BUG HOTEL*. Swap bugs there from the menu.');World.refresh();},
  heal(){healParty();Sfx('heal');},
  /** Award a crest with the full ceremony. */
  async crest(id){if(!hasCrest(id))G.crests.push(id);const song=Audio2.song();Music(null);await Scenes.push('crest',{id});if(song)Music(song.name);healParty();UI.toast('Your bugs feel brand new.');},   // the hall is silent until its own fanfare
  rest(map,x,y,dir){G.rest={map,x,y,dir};},
  // ── big things ──
  /** Trainer/boss battle. Only returns once you have won (losing offers a retry or a way out).
   *  b:{name,sprite,team:[[id,lv,{moves,gold}],...],bg,music,money,intro,lose,boss,canLose,ally,noItems} */
  async battle(b){const k=lostKey(b.who||b.name,b.team);for(;;){const r=await Scenes.push('battle',Object.assign({kind:'trainer',tries:flag(k)||0},b));if(r&&r.win){setFlag(k,false);return'win';}if(b.canLose){healParty();return'lose';}
      setFlag(k,(flag(k)||0)+1);if(await S.tryAgain())continue;await S.goRest();throw new ScriptAbort();}},   // how often you lost is kept, so the quiet help is still there when you come back later
  /** Wild encounter. Returns 'win' | 'caught' | 'ran'. Losing sends you to your last rest spot. */
  async wild(id,lv,o={}){const k=lostKey('wild',[[id,lv]]);for(;;){const r=await Scenes.push('battle',Object.assign({kind:'wild',team:[[id,lv,{gold:o.gold}]]},o.must?{tries:flag(k)||0}:null,o));
      if(r&&(r.win||r.caught||r.ran)){if(o.must)setFlag(k,false);return r.caught?'caught':r.win?'win':'ran';}
      if(o.must){setFlag(k,(flag(k)||0)+1);if(await S.tryAgain())continue;}await S.goRest();throw new ScriptAbort();}},
  /** After a lost fight: true to have another go. */
  async tryAgain(){Fx.cover=0;const i=await Dialog.choose(null,['Your bugs are worn out.','You find a quiet spot and share a snack with them. Everyone feels better.'],['Try again','Come back later'],{});healParty();return i===0;},
  async goRest(){healParty();const r=G.rest||{map:'dept',x:MAPS.dept?MAPS.dept.start[0]:1,y:MAPS.dept?MAPS.dept.start[1]:1};Fx.cover=0;World.quietTo=0;await S.warp(r.map,r.x,r.y,r.dir||'down','fade');await Dialog.say(null,'You hurried back to somewhere safe. Everyone is rested.');},
  /** Minigame. Returns its result object, e.g. {win:true,score:120}. o.must repeats until won (with a skip after 2 tries). */
  async mini(name,o={}){let tries=0;const r=!Opts.help&&!flag('told_'+name)&&RULES[name];
    if(r){await Dialog.say(r[0],r[1](Input.mode==='touch'));setFlag('told_'+name);}
    for(;;){const p=Scenes.push(name,Opts.help?o:Object.assign({noCard:true},o));if(Fx.cover>0)Fx.to(0,Test.fast?1:14,Fx.coverC,Fx.mode);const r=await p||{win:false,score:0};const k=name+(o.level||'');if((r.score||0)>(G.stats.scores[k]||0))G.stats.scores[k]=r.score;if(r.win||!o.must)return r;if(++tries<2){await Dialog.say(null,'So close! Shake out your hands. Once more!');continue;}if(await Dialog.choose(null,'So close! Try again, or call that good enough?',['Try again','Good enough'],{}))return Object.assign(r,{win:true,skipped:true});}},
  shop:(stock,o={})=>Scenes.push('shop',Object.assign({stock},o)),
  scene:(name,args)=>Scenes.push(name,args),
  save:()=>Save.write(),
};
/** With the tutorials off there is no how-to page: somebody who is there explains the game instead, once. [who, touch → what they say] */
const RULES={
  strider:['tomi',t=>[`Rings spread out from your strider. When one touches the *white circle*, ${t?'tap the lake':`press *${Input.label('a')}*`}. That's one stroke!`,t?'Tap up or down the lake to *steer*. Lily pads make you *jump*. Tap in the air to do a *trick!*':`Up and down *steer*. Lily pads make you *jump*. Press *${Input.label('a')}* in the air to do a *trick!*`]],
  runner:['pig',t=>[t?'*Tap* to jump, dreamer. *Hold* your finger down to jump higher.':`*${Input.label('a')}* to jump, dreamer. *Hold* it to jump higher.`,t?'*Swipe down* to slide under things. And do land on the *beds*. They bounce.':'Press *down* to slide under things. And do land on the *beds*. They bounce.']],
  cicada:['seventeen',t=>[`The notes come down the road at you. When one lands on its *ring*, ${t?'tap that *ring*':'press *that button*'}. If it's a long one, *hold on*.`,`When the *star* fills up, ${t?'tap it':`press *${Input.label('a')}*`}. Everything counts *double*.`]],
  sudoku:['nav',t=>['It\'s a grid of little *symbols*. Each symbol goes *once* in every row, *once* in every column and *once* in every box.',`${t?'Tap an empty square, then tap a *stamp*':'Pick an empty square, then pick a *stamp*'}. If you get stuck, ask me for a *hint*. I have time.`]],
  dragonfly:[null,t=>[`She goes where you lean. ${t?'Hold and drag to *steer*':'*Steer* with the arrows'}, and fly through the *rings*. Every ring sets a bug free.`,`${t?'A quick *tap*':`*${Input.label('a')}*`} makes her *roll*. Nothing can touch you while she rolls.`]],
  dungball:['barrel',t=>['Push every ball into a *hole*. You can *push* a ball, but you can\'t *pull* one, so don\'t get it stuck in a corner!',`${t?'Swipe, or tap where you want to go':'Just walk into it'}. If you mess up, you can *undo*. I do. All the time.`]],
  flight:['eng',t=>[`*${t?'Hold and drag':'Use the arrows'}* to steer. Don't hit the rocks. Pick up the *stamps*. They charge the blue thing.`,`When the blue thing *hums*, ${t?'tap it':`press *${Input.label('a')}*`}. It clears the way. We don't know why.`]],
  sorting:['ch12_slot',t=>[`Each parcel has a *stamp* on it. Send it to the chute with the *same shape*. ${t?'Just tap the chute.':'Use the arrows.'}`,'If it\'s *ticking*, send it *up*. I don\'t care what the stamp says. Five mistakes and you\'re out.']],
  po_ride:[null,t=>`${t?'Hold and drag':'Use left and right'} to *steer* on the way down.`],
};
const lostKey=(who,team)=>'lost_'+(who||'')+'_'+[].concat(...(team||[]).slice(0,1)).slice(0,2).join('');
/** Colour and bug of each chapter's card */
const CHAPTERS=[['#5aa848','firefly'],['#3a90d0','strider'],['#a860c0','slug'],['#f088c0','tentcat'],['#f0b428','honeybee'],['#6c7cf0','radiocockroach'],['#d88838','scorpion'],['#30c0a8','rhino'],['#7868d8','bedbug'],['#c84838','armyant'],['#e0609c','glowworm'],['#48b8e8','cometfly'],['#c8ccd8','pillbug'],['#f0a820','pillbug']];
/** The card itself: the chapter's bug in a spotlight (a shadow if you haven't met it yet), its name, and the crests so far.
 *  WAKE UP is tidied away like everything else in it: no colour, no crests, no tune. */
function chapterCard(t,n,title,act){
  const tidy=n===13,[c,id]=CHAPTERS[n-1],deep=tidy?'#f4f5f8':mixHex(c,'#0a0c18',.78),top=tidy?'#f4f5f8':mixHex(c,'#0a0c18',.6),ink=tidy?'#8a90a0':'#fff',cx=GW/2,cy=146;
  for(let y=0;y<GH;y+=12){X.fillStyle=mixHex(top,deep,y/GH);X.fillRect(0,y,GW,12);}
  const disc=(r,col)=>{r=Math.round(r/4)*4;X.fillStyle=col;for(let y=-r;y<r;y+=4){const w=Math.round(Math.sqrt(r*r-(y+2)*(y+2))/4)*4;X.fillRect(cx-w,cy+y,w*2,4);}},k=ease.back((t-6)/26);
  if(!tidy)for(let i=0;i<10;i++){const a=i/10*Math.PI*2+t*.003,b=a+.3;X.fillStyle=mixHex(top,c,.16);X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*420*k,cy+Math.sin(a)*420*k);X.lineTo(cx+Math.cos(b)*420*k,cy+Math.sin(b)*420*k);X.fill();}
  if(k>0){disc(104*k,tidy?'#e2e5ec':mixHex(c,'#0a0c18',.25));disc(96*k,tidy?'#eceef3':mixHex(c,'#ffffff',.3));disc(80*k,tidy?'#f2f3f7':mixHex(c,'#ffffff',.48));}
  const up=ease.back((t-16)/22),seen=G.seen[id]&&!tidy;if(up>0){X.save();X.beginPath();X.rect(cx-120,0,240,cy+76);X.clip();X.drawImage(BugArt.get(id,{frame:tidy?0:(t>>5)&1,sil:seen?undefined:tidy?'#c6cbd6':mixHex(c,'#0a0c18',.7)}),cx-96,Math.round(cy+74-186*up),192,192);X.restore();}
  const show=(at,f)=>{const q=ease.out((t-at)/16);if(q>0){X.globalAlpha=q;f(Math.round((1-q)*14));X.globalAlpha=1;}},w=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN'][n];
  if(act){const[a,b]=act.split(' - ');show(34,d=>T(b&&b!==title?a+': '+b:a,cx,28-d,22,mixHex(c,'#ffffff',.55),'center','bold'));}
  let ls=[title];if(title.length>17){const i=title.lastIndexOf(' ',Math.ceil(title.length/2)+1);ls=[title.slice(0,i),title.slice(i+1)];}const z=Math.min(ls.length>1?28:32,Math.floor((GW-40)/Math.max(...ls.map(l=>l.length))/2)*2),gap=z+8,y0=ls.length>1?324:334;
  show(24,d=>H('CHAPTER '+w,cx,(ls.length>1?278:284)+d,16,tidy?'#a4aab8':mixHex(c,'#ffffff',.55),'center'));
  ls.forEach((l,i)=>show(32+i*8,d=>tidy?H(l,cx,y0+i*gap+d,z,ink,'center'):TO(l,cx,y0+i*gap+d,z,ink,'center','head',mixHex(c,'#0a0c18',.86),4)));
  if(!tidy)Object.keys(CRESTS).forEach((id,i)=>{const x=cx-140+i*36,y=386;show(50+i*4,d=>{if(hasCrest(id))X.drawImage(CrestArt.get(id),x-2,y-d,32,32);else{X.fillStyle=mixHex(deep,'#ffffff',.14);X.fillRect(x+9,y+11,10,10);X.fillRect(x+11,y+9,6,14);X.fillRect(x+7,y+13,14,6);}});});
}
World.place=function(e,x,y){e.x=e.fx=x;e.y=e.fy=y;e.px=x*TS;e.py=y*TS;e.moving=false;e.hx=x;e.hy=y;if(e===this.player){this.trail=[];for(const f of this.tail||[]){f.x=f.fx=x;f.y=f.fy=y;f.px=x*TS;f.py=y*TS;f.moving=false;}this.snapCam();}};
World.pathFor=function(e,x,y){const q=[[e.x,e.y]],from=new Map([[e.x+','+e.y,null]]);while(q.length){const[a,b]=q.shift();if(a===x&&b===y)break;for(const d of DIRN){const nx=a+DIRS[d][0],ny=b+DIRS[d][1],k=nx+','+ny;if(from.has(k)||!this.inside(nx,ny))continue;const ok=(nx===x&&ny===y)||(this.ground(nx,ny)&&this.kind(nx,ny)!=='ledge'&&!this.entAt(nx,ny,e));if(!ok)continue;from.set(k,[a,b,d]);q.push([nx,ny]);}}if(!from.has(x+','+y))return null;const out=[];let k=x+','+y;while(from.get(k)){const[a,b,d]=from.get(k);out.unshift(d);k=a+','+b;}return out;};
