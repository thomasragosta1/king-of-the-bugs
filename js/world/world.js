'use strict';
// ─────────────────────────────────────────────────────────────
// world.js — walking around: entities, camera, collisions, interaction,
// wild bugs, trainers who spot you, exits, lighting and weather.
// Drawn in world pixels (16 per tile); one world pixel is 2 screen units,
// so the view is 240×216 world pixels, about 15×13.5 tiles.
// ─────────────────────────────────────────────────────────────
const VW=GW/2,VH=GH/2,WALK=12,RUN=7;
/** Every painted object hangs here. What nobody has drawn for the last KEEP places is let go, and painted again when somebody needs it. */
const Shelf={n:0,KEEP:8,all:new Set(),tidy(){this.n++;for(const C of this.all){for(const[k,im]of C)if(this.n-im.at>this.KEEP)C.delete(k);if(!C.size)this.all.delete(C);}}};
const World={
  map:null,player:null,ents:[],objs:[],parts:[],cam:{x:0,y:0,tx:null,ty:null},t:0,prompt:'',banner:null,quiet:0,quietTo:0,path:null,lock:0,wildT:60,follower:null,light:null,arrow:null,stepsSince:0,_idle:0,
  // ── loading a map ──
  load(id,x,y,dir){
    const m=MAPS[id];if(!m)throw new Error('No map '+id);
    // Painted ground takes a quarter to a whole megabyte a piece: keep the last few places, hand the rest back
    const kept=this._kept=[...(this._kept||[]).filter(q=>q!==m),m];while(kept.length>1&&(kept.length>6||kept.reduce((n,q)=>n+q.chunks.size,0)>70))Terrain.free(kept.shift());Shelf.tidy();
    this.map=m;m._ex=null;Fish.leave();dexSync();this.parts=[];this.path=null;this.prompt='';this.wildT=30;this.floats=[];
    if(x===undefined){[x,y]=m.start||[Math.floor(m.w/2),Math.floor(m.h/2)];}
    this.player=this.mk({id:'player',kind:'player',sprite:G.sprite||'player',x,y,dir:dir||m.startDir||'down'});G.map=id;G.x=x;G.y=y;G.visited[id]=true;
    this.ents=[];this._placed={};Happen.leave();this.refresh();this.spawnFollower();this.quietTo=this.quiet=(m.quiet&&cond(m.quiet))?1:m.quietZone?m.quietZone(x,y):0;
    this.cam.follow=true;this.cam.ox=this.cam.oy=0;this.snapCam();const n=typeof m.name==='function'?m.name():m.name;if(n&&n!==this._lastName)this.banner={text:n,t:0};this._lastName=n;
    const mu=typeof m.music==='function'?m.music():m.music;if(mu!==undefined)Music(this.quiet>.5?'quiet':mu);for(let i=0;i<(m.wild?6:0);i++)this.spawnWild(true);
  },
  mk(o){return Object.assign({dir:'down',px:o.x*TS,py:o.y*TS,step:0,dur:0,fx:o.x,fy:o.y,moving:false,anim:0,z:0,vz:0,bob:hash2(o.x,o.y)*60|0,solid:true},o);},
  /** Re-check every `if` on NPCs, objects and items. Runs after scripts and flag changes. */
  refresh(){
    const m=this.map;if(!m)return;const keep=new Map(this.ents.filter(e=>e.def).map(e=>[e.def,e]));const rest=this.ents.filter(e=>!e.def||e.guest);
    const out=[];for(const d of m.npcs){if(!cond(d.if))continue;const old=keep.get(d);if(old){out.push(old);continue;}const x=typeof d.x==='function'?d.x():d.x,y=typeof d.y==='function'?d.y():d.y;out.push(this.mk({id:d.id,kind:'npc',def:d,sprite:d.sprite||(CAST[d.id]&&CAST[d.id].sprite)||d.id,bugSprite:d.bugSprite,gold:d.gold,x,y,hx:x,hy:y,dir:d.dir||'down',solid:d.solid!==false,mv:d.move,wait:60+(hash2(x,y)*90|0)}));}
    this.ents=[...out,...rest];
    this.objs=[];const add=(o,auto)=>{const[type,x,y,opt={}]=o;if(!cond(opt.if))return;const def=OBJ[type]||(typeof opt.art==='function'?(opt._def||(opt._def=Object.assign({w:1,h:1},opt))):null);if(!def){if(!this._warned)this._warned={};if(!this._warned[type]){this._warned[type]=1;console.warn('unknown object',type,'on',m.id);}}this.objs.push({type,def:def||{w:1,h:1,missing:true},x,y,o:opt,w:opt.w||(def&&def.w)||1,h:opt.h||(def&&def.h)||1,seed:opt.seed===undefined?Math.floor(hash2(x,y,m.w)*1000):opt.seed});};
    m.auto.forEach(o=>add(o));m.objects.forEach(o=>add(o));Happen.things.forEach(o=>add(o));
    this.block=new Map();for(const o of this.objs){const s=o.o.solid!==undefined?o.o.solid:o.def.solid;if(s===false)continue;for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){if(Array.isArray(s)&&(s[j]===undefined||s[j][i]!=='#'))continue;this.block.set((o.x+i)+','+(o.y+j),o);}}
    for(const e of exitsOf(m))if(e.isDoor&&cond(e.if))this.block.delete(e.x+','+e.y);
  },
  /** Who walks behind you: a companion (G.companion, a character id), your lead bug, then a swarm (G.swarm, species ids). */
  /** Put companion, lead bug and swarm back on the map. `behind`: in a line behind the player (after the menu or Continue) instead of on the player's own tile. */
  spawnFollower(behind){const was=(this.tail||[]).map(f=>[f.x,f.y]);this.tail=[];this.trail=[];this.follower=null;const m=this.map,p=this.player;if(!m||!p)return;const add=o=>this.tail.push(this.mk(Object.assign({kind:'follower',x:p.x,y:p.y,dir:p.dir,solid:false},o)));
    if(G.companion&&!m.nocompanion)add({id:'companion',kind:'npc',sprite:G.companion});const b=G.party.find(b=>b.hp>0);if(b&&Opts.follower&&!m.nofollow)add({id:'follower',bug:b.id,gold:b.gold});if(G.swarm&&!m.nofollow)G.swarm.slice(0,14).forEach((id,i)=>add({id:'swarm'+i,bug:id}));this.follower=this.tail[0]||null;if(behind)this.lineUp(was);},
  /** Everybody stands where they stood, or on free tiles leading away behind the player. */
  lineUp(was){const p=this.player,free=(x,y)=>this.inside(x,y)&&this.ground(x,y)&&this.kind(x,y)!=='ledge'&&!this.entAt(x,y,p)&&!was.some(q=>q[0]===x&&q[1]===y)&&!(x===p.x&&y===p.y);was=was.slice(0,this.tail.length);
    if(was.length<this.tail.length||was.every(q=>q[0]===p.x&&q[1]===p.y)){was=[];let x=p.x,y=p.y,d=OPP[p.dir];for(let i=0;i<this.tail.length;i++){const n=[d,...DIRN.filter(k=>k!==d&&k!==OPP[d]),OPP[d]].slice(0,i?4:1).find(k=>free(x+DIRS[k][0],y+DIRS[k][1]));if(n){x+=DIRS[n][0];y+=DIRS[n][1];d=n;}was.push([x,y]);}}
    this.trail=was.map(q=>[q[0],q[1]]);this.tail.forEach((f,i)=>{const[x,y]=was[i],q=i?was[i-1]:[p.x,p.y];f.x=f.fx=x;f.y=f.fy=y;f.px=x*TS;f.py=y*TS;if(q[0]!==x||q[1]!==y)f.dir=dirTo(x,y,q[0],q[1]);});},
  ent(id){return id==='player'||id==='you'?this.player:this.ents.find(e=>e.id===id)||(this.tail||[]).find(e=>e.id===id||(e.id==='companion'&&(id===G.companion||(CAST[id]&&CAST[id].sprite===G.companion))));},
  // ── collisions ──
  inside(x,y){return x>=0&&y>=0&&x<this.map.w&&y<this.map.h;},
  kind(x,y){return KN[Terrain.kindAt(this.map,x,y)];},
  ground(x,y){if(!this.inside(x,y))return false;const m=this.map;if(KIND[KN[m.kind[y*m.w+x]]].solid&&!(m.open&&m.open.has(x+','+y)))return false;if(m.xsolid&&m.xsolid.has(x+','+y))return false;return !this.block.has(x+','+y);},
  entAt(x,y,not){if(this.player!==not&&this.player.x===x&&this.player.y===y)return this.player;for(const e of this.ents)if(e!==not&&e.solid&&!e.gone&&((e.x===x&&e.y===y)||(e.moving&&e.fx===x&&e.fy===y)))return e;return null;},
  free(x,y,who,dir){if(!this.ground(x,y))return false;if(this.kind(x,y)==='ledge'&&dir!=='down')return false;const e=this.entAt(x,y,who);return !e||(who&&who.kind==='player'&&e.kind==='bug');},
  /** Start a one-tile step. Returns false if blocked. */
  tryStep(e,dir,dur=WALK,force){e.dir=dir;const[dx,dy]=DIRS[dir];let nx=e.x+dx,ny=e.y+dy;if(e.kind==='player'&&this.kind(nx,ny)==='ledge'&&dir==='down'&&this.inside(nx,ny+1)&&this.ground(nx,ny+1)){e.jump=9;ny++;dur=16;Sfx('hop');}
    else if(!force&&!this.free(nx,ny,e,dir))return false;if(this.map.bounce&&!e.jump){e.jump=this.map.bounce;dur=Math.round(dur*1.5);}e.fx=e.x;e.fy=e.y;e.x=nx;e.y=ny;e.step=0;e.dur=dur;e.moving=true;return true;},
  moveEnt(e){if(e.vz||e.z>0){e.z+=e.vz;e.vz-=.32;if(e.z<=0){e.z=0;e.vz=0;}}
    if(!e.moving)return false;e.step++;const k=Math.min(1,e.step/e.dur);e.px=lerp(e.fx,e.x,k)*TS;e.py=lerp(e.fy,e.y,k)*TS;e.anim+=1/e.dur*2;e.arc=e.jump?Math.sin(k*Math.PI)*e.jump:0;if(k>=1){e.moving=false;e.px=e.x*TS;e.py=e.y*TS;e.arc=0;e.jump=0;return true;}return false;},
  // ── main update ──
  update(){
    this.t++;const p=this.player;if(!p)return;School.update();if(Fish.now)Fish.update();const free=!Script.running&&this.lock<=0;
    // a finger that stays down leads the way, moving or not. Letting go of it after a while isn't another tap, and one that was fishing (below zero) does neither. Only one that came down on a shadow in the water is a tap on it, however long it stays (_fish), and the shadow waits.
    if(Input.hold){this._press=(this._press||0)+1;if(this._press===1){this._fish=Fish.meant(Input.hold);if(this._fish)this.path=null;}else if(Input.drag||this._press<0)this._fish=null;if(this._fish)this._fish.hail=Math.max(this._fish.hail||0,30);}else{if(this._press>32&&!this._fish||this._press<0)Input.tap=null;this._press=0;this._fish=null;}if(this.lock>0)this.lock--;
    this._ask=false;if(!free){this.path=null;this.later={};this._idle=0;}else if(p.moving){this._idle=0;this.remember();}else if(this.wore.length&&!Fish.now)this.wearOff();else this.control();
    if(this.moveEnt(p))this.arrived(p);this.updFollower();
    for(const e of this.ents){if(this.moveEnt(e)){if(e.onArrive)e.onArrive();}else if(!e.moving&&free)this.think(e);if(e.emote&&--e.emote.t<=0)e.emote=null;}
    if(p.emote&&--p.emote.t<=0)p.emote=null;this.ents=this.ents.filter(e=>!e.gone);
    if(free)Happen.update();if(free&&this.map.wild&&--this.wildT<=0){this.wildT=90;this.spawnWild();}
    this.updCam();this.updParts();this.quiet+=clamp(this.quietTo-this.quiet,-.02,.02);
    this.prompt=free&&!p.moving||free?this.findPrompt():'';if(this.map.update)this.map.update(this);if(this._ask&&!Script.running&&!Dialog.active&&Scenes.is('world'))this.askBeside();
    if(free&&this.t%3600===0)Save.auto();
  },
  /** Buttons and taps that arrive in the middle of a step are kept until the step ends, so nothing is ever ignored. */
  later:{},
  remember(){const l=this.later,at=this.t;if(Input.pressed('a'))l.a=at;if(Input.pressed('start')||Input.pressed('esc'))l.start=at;
    if(Input.tap&&!this.hudTap(Input.tap)&&Input.tap)l.tap=Object.assign({at},this.tileAt(Input.tap));for(const d of DIRN)if(Input.pressed(d))l.dir={d,at};},
  tileAt(pt){const px=pt.x/2+this.cam.x,py=pt.y/2+this.cam.y;return{x:Math.floor(px/TS),y:Math.floor(py/TS),px,py};},
  control(){
    const p=this.player,l=this.later,recent=at=>at!==undefined&&this.t-at<16;this.later={};
    if(Input.pressed('start')||Input.pressed('esc')||recent(l.start)){Input.eat('b');Sfx('open');Scenes.push('menu').then(()=>{this.refresh();this.spawnFollower(true);Save.auto();});return;}
    if(Input.tap&&this.hudTap(Input.tap))return;if(Input.pressed('a')||recent(l.a)){this.path=null;if(this.interact()||(l.a!==undefined||p.streak>0)&&this.earlyA(p))return;if(this._idle>20)this._ask=true;this._idle=0;}
    let d=Input.dir()||(l.dir&&recent(l.dir.at)?l.dir.d:null);if(!this.path||d&&d!==this.aim)this.aim=null;else if(this.aim)d=null;if(d){this.path=null;this._idle=0;}   // aim: earlyA is taking the last step; still holding that way must not cancel it
    if(!d&&Input.tap){this.tapTo(this.tileAt(Input.tap));Input.tap=null;}else if(!d&&l.tap)this.tapTo(l.tap);
    else if(!d&&!this.aim&&Input.hold&&this._press>0&&(Input.drag||this._press>12&&!this._fish)&&this.t-(this._steer||0)>5){this._steer=this.t;this.tapTo(this.tileAt(Input.hold),true);}
    if((d||this.path)&&this.map.gait&&this.map.gait(this)<0){if(d)this.player.dir=d;return;}   // the map says: not now (the safari). The way you were going stays
    if(!d&&this.path){if(!this.path.length){const pd=this.pathDo;this.path=null;this.pathDo=null;if(pd)pd();return;}
      d=this.path.shift();if(this.tryStep(p,d,this.speed(true)))return;
      this.path=null;if(this.tryExit(p.x+DIRS[d][0],p.y+DIRS[d][1]))return;if(this.goal&&this.tries++<3)this.tapTo(this.goal,true,true);return;}   // somebody stepped in the way: go round
    if(!d){p.push=0;p.streak=0;this._idle++;return;}
    if(this.tryStep(p,d,this.speed())){p.push=0;p.streak=(p.streak||0)+1;return;}
    p.streak=0;
    // blocked: slide round single-tile corners so doors and gaps are easy to hit
    p.push=(p.push||0)+1;const[dx,dy]=DIRS[d],tx=p.x+dx,ty=p.y+dy;if(this.targetAt(tx,ty)||this.exitAt(tx,ty)){if(p.push===1)this.tryExit(tx,ty);return;}
    if(p.push===1&&this.t-(this._bump||-99)>18){this._bump=this.t;Sfx('bump');}
    if(p.push>5){const sides=dx?['up','down']:['left','right'],ok=sides.filter(s=>{const[sx,sy]=DIRS[s];return this.free(p.x+sx,p.y+sy,p,s)&&(this.free(p.x+sx+dx,p.y+sy+dy,p,d)||this.exitAt(p.x+sx+dx,p.y+sy+dy));});if(ok.length){const s=ok.length===2?ok[(p.lastSide===ok[1])?1:0]:ok[0];p.lastSide=s;this.tryStep(p,s,this.speed());p.dir=d;p.push=2;}}
  },
  /** Frames per tile. Tapping somewhere far away runs there; with 'auto' you break into a run after three steps. A map with gait(world) decides for itself: frames, 0 for as always, -1 for no step now. */
  speed(auto){const g=this.map.gait&&this.map.gait(this);if(g>0)return g;const r=Input.running()||(auto?this.path&&this.path.length>3:Opts.run==='auto'&&this.player.streak>=3);this.player.run=r&&!this.map.norun;let s=this.player.run?RUN:this.map.walk||WALK;if(this.player.run&&hasPerk('speed'))s=5;return s;},
  /** Tap-to-walk: go to a tile, or walk up to a thing and use it. */
  tapTo(tile,steer,again){const p=this.player,cont=steer&&!again;let wx=tile.x,wy=tile.y;if(!again){this.tries=0;this.goal=cont?null:tile;}if(wx===p.x&&wy===p.y){if(!cont){this.path=null;this.pathDo=null;this.interact();}return;}
    const door=cont?null:this.doorAt(wx,wy);if(door){const pa=this.findPath(p.x,p.y,(x,y)=>x===door.x&&y===door.y);if(pa){this.path=pa;this.pathDo=null;this.ping(door.x,door.y);return;}}
    const pet=cont?null:this.petAt(wx,wy),on=pet&&this.targetAt(wx,wy);if(pet&&(!on||this.floor(on))&&Math.abs(wx-p.x)+Math.abs(wy-p.y)===1){this.path=null;this.pathDo=null;this.ask(pet);return;}
    let tgt=cont||Fish.under(tile)?null:this.targetAt(wx,wy)||(t=>t&&!t.counter&&!(t.obj&&t.obj.def.low)?t:null)(this.targetAt(wx,wy+1));if(tgt){const gx=tgt.x,gy=tgt.y;const pa=this.findPath(p.x,p.y,(x,y)=>Math.abs(x-gx)+Math.abs(y-gy)===1||(tgt.far&&Math.abs(x-gx)+Math.abs(y-gy)===2&&(x===gx||y===gy)));if(pa){this.path=pa;this.pathDo=()=>{p.dir=dirTo(p.x,p.y,gx,gy);this.interact();};return;}}
    const f=cont?null:Fish.aim(wx,wy,tile);if(f){const cast=f.sh||tile.cast||!p.moving&&!f.path.length&&f.d===p.dir;this.path=f.path;f.tap=true;this.pathDo=()=>cast?Fish.cast(f):void(p.dir=f.d);this.ping(wx,wy);return;}   // water: somebody in it, or the water you are looking at: cast. Any other water: walk to the bank and look at it
    const pa=!cont&&Fish.under(tile)?null:this.findPath(p.x,p.y,(x,y)=>x===wx&&y===wy,[wx,wy]);if(pa){this.path=pa;this.pathDo=null;if(!steer)this.ping(wx,wy);}else if(!steer)Fish.tooFar(wx,wy);},
  ping(x,y){this.parts.push({k:'ping',x:x*TS+8,y:y*TS+8,t:0,life:18});},
  /** The way in, when you tap anywhere on a building that has one */
  doorAt(x,y){for(const o of this.objs){if(!o.o.door||x<o.x||x>=o.x+o.w||y>=o.y+o.h||y<o.y+o.h-Math.floor(objArt(o.def,o,0).height/TS))continue;const e=exitsOf(this.map).find(e=>e.isDoor&&e.x>=o.x&&e.x<o.x+o.w&&e.y===o.y+o.h-1&&cond(e.if));if(e)return e;}return null;},
  findPath(sx,sy,goal,near){const q=[[sx,sy]],from=new Map([[sx+','+sy,null]]);let best=null,bd=1e9;while(q.length){const[x,y]=q.shift();if(goal(x,y)&&!(x===sx&&y===sy&&near)){best=[x,y];bd=-1;break;}if(near){const d=Math.abs(x-near[0])+Math.abs(y-near[1]);if(d<bd){bd=d;best=[x,y];}}
      for(const dir of DIRN){const[dx,dy]=DIRS[dir],nx=x+dx,ny=y+dy,k=nx+','+ny;if(from.has(k)||Math.abs(nx-sx)>90||Math.abs(ny-sy)>90)continue;const ex=this.exitAt(nx,ny);if(ex&&!goal(nx,ny))continue;if(!this.free(nx,ny,this.player,dir)&&!(ex&&goal(nx,ny)))continue;from.set(k,[x,y,dir]);q.push([nx,ny]);}}
    if(!best||(near&&bd>3))return null;const out=[];let k=best[0]+','+best[1];while(from.get(k)){const[x,y,d]=from.get(k);out.unshift(d);k=x+','+y;}return out;},
  // ── things you can use ──
  targetAt(x,y){const e=this.ents.find(e=>!e.gone&&e.x===x&&e.y===y&&(e.kind==='bug'||(e.def&&(e.def.talk||e.def.trainer||e.def.text))));if(e)return{x,y,ent:e,label:e.kind==='bug'?'Net':e.def.label||'Talk'};
    let o=null;for(const q of this.objs){if(x<q.x||y<q.y||x>=q.x+q.w||y>=q.y+q.h)continue;if(q.o.talk||q.o.text||q.def.talk||q.o.item){if((q.o.usable===undefined||cond(q.o.usable))&&(!o||q.w*q.h<o.w*o.h))o=q;}else if(!o&&(q.def.counter||q.o.counter))return{x,y,counter:true};}   // the smallest thing on a tile: a rock in a crop circle comes before the circle
    return o&&{x,y,obj:o,label:o.o.label||o.def.label||(o.o.item?'Take':o.o.text?'Read':'Look')};},
  /** Something readable that is as big as a floor. Whatever stands or lies on it goes first. */
  floor(t){const o=t&&t.obj;return!!o&&!!(o.o.flat||o.def.flat)&&o.w*o.h>3;},
  /** Your bug or the friend walking behind you, if that is who you are looking at. They always have an idea of where to go. */
  petAt(x,y){return(this.tail||[]).find(f=>(f.id==='follower'||f.id==='companion')&&!f.hidden&&f.x===x&&f.y===y)||null;},
  /** Turn around and ask */
  ask(f){const p=this.player;p.dir=dirTo(p.x,p.y,f.x,f.y);Script.run(s=>this.askPet(s,f));},
  /** A on the buttons, standing still with nothing to use: you turn to whoever is walking with you (a tap can just point at them). Not while a wild bug is close, and not if the map has its own use for A. */
  askBeside(){const p=this.player;if(this.prompt||this.ents.some(e=>e.kind==='bug'&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<5))return;const f=[OPP[p.dir],...DIRN].map(d=>this.petAt(p.x+DIRS[d][0],p.y+DIRS[d][1])).find(f=>f&&!f.moving);if((!f||Fish.told!==this.map)&&Fish.shoal()){Fish.told=this.map;return;}if(f)this.ask(f);},
  async askPet(s,f){if(f.id==='companion')return this.askFriend(s,f);const b=G.party.find(b=>b.hp>0);if(!b)return;const p=this.player,n=bugName(b),g=this.guideTarget();f.dir=dirTo(f.x,f.y,p.x,p.y);f.vz=2;f.z=.01;Sfx('chirp');await s.wait(18);
    if(!g||G.flags.gameDone){this.burst(f.px+8,f.py+2,'heart',5);await s.read(`*${n}* is happy to be out.`);return;}
    const w=this.wayTo(g.x-p.x,g.y-p.y);f.dir=dirTo(f.x,f.y,g.x,g.y);await s.wait(12);await s.read(w?`*${n}* looks *${w}*.`:`*${n}* is excited about something *right here*.`);},
  /** What a friend says when you turn around and ask. (w: north, southwest... or null when it is right here) */
  FRIENDS:{jesse:['jesse',w=>w?`I think it's *${w}* of here.`:"It's right around *here*."],jesse_kid:['jkid',w=>w?`*${w[0].toUpperCase()+w.slice(1)}!* Come on!`:'*Here!* Right here!'],pig:['pig',w=>w?`*${w[0].toUpperCase()+w.slice(1)}.* My nose is never wrong.`:'Here. I can *smell* it.'],
    iris:['iris',w=>w?`According to my notes, *${w}*.`:'It should be right *here*.'],camel:[null,w=>w?`Steinbeck chews. Then he looks *${w}*.`:'Steinbeck stares at something *right here*.'],'big:centipede':[null,w=>w?`It points *${w}*, with about forty feet.`:'It taps the ground *right here*, with all of its feet.'],
    frog:[null,w=>w?`The Lord Chancellor looks *${w}*. He says nothing.`:'The Lord Chancellor looks at something *right here*.'],'mini:pillbug':[null,w=>w?`Your pillbug looks *${w}*. It takes him a while.`:'Your pillbug taps the ground *right here*.']},
  async askFriend(s,f){const p=this.player,g=this.guideTarget(),F=this.FRIENDS[G.companion];f.dir=dirTo(f.x,f.y,p.x,p.y);await s.wait(10);if(!F||!g||G.flags.gameDone){f.emote={k:'heart',t:40};Sfx('pop');return;}
    const w=this.wayTo(g.x-p.x,g.y-p.y);if(!F[0])f.dir=dirTo(f.x,f.y,g.x,g.y);await s.say(F[0],F[1](w));},
  /** 'north', 'southwest'... or null when it is only a few steps away */
  wayTo(dx,dy){if(Math.abs(dx)+Math.abs(dy)<4)return null;return(Math.abs(dy)*2>Math.abs(dx)?dy<0?'north':'south':'')+(Math.abs(dx)*2>Math.abs(dy)?dx<0?'west':'east':'');},
  /** A pressed one step too soon, while still walking up to somebody: take that step, then talk. */
  earlyA(p){const[dx,dy]=DIRS[p.dir],t=this.targetAt(p.x+dx*2,p.y+dy*2);if(!t||t.counter||t.ent&&t.ent.kind==='bug'||!this.free(p.x+dx,p.y+dy,p,p.dir)||this.exitAt(p.x+dx,p.y+dy))return false;this.tapTo({x:t.x,y:t.y});this.aim=p.dir;return true;},
  /** What A would do now: faced tile first, then across counters, then any neighbour. */
  findTarget(){const p=this.player;let low=null;const at=d=>{let t=this.targetAt(p.x+DIRS[d][0],p.y+DIRS[d][1]);if(t&&t.counter)t=this.targetAt(p.x+DIRS[d][0]*2,p.y+DIRS[d][1]*2);return t&&!t.counter?t:null;},use=t=>{if(!t||t.counter)return false;if(!this.floor(t))return true;low=low||t;return false;};
    let t=at(p.dir);if(use(t))return t;t=this.targetAt(p.x,p.y);if(use(t))return t;for(const d of DIRN){t=at(d);if(t)t.turn=d;if(t&&t.ent&&t.ent.kind==='bug'&&d!==p.dir&&Fish.spot())continue;if(use(t))return t;}return low;},   // whoever looks at the water throws a crumb, not a net at somebody behind them
  findPrompt(){const t=this.findTarget();if(!t&&!this.player.moving){const c=Fish.spot();if(c){this.promptAt=Object.assign(c,{cast:true});return Fish.boils(c)?'Frenzy!':'Cast';}}this.promptAt=t;return t?t.label:'';},
  interact(){const t=this.findTarget(),p=this.player;if(!t||this.floor(t)){const f=this.petAt(p.x+DIRS[p.dir][0],p.y+DIRS[p.dir][1]);if(f){this.ask(f);return true;}}if(!t)return Happen.press()||Fish.cast();if(t.turn)p.dir=t.turn;if(t.ent){const e=t.ent;if(e.kind==='bug'){this.netSwing(e);return true;}e.dir=OPP[p.dir];if(e.def.noturn)e.dir=e.def.dir||e.dir;this.talkTo(e);return true;}
    const o=t.obj,ob=o.o;if(ob.item&&typeof ob.item==='object'){Script.run(async s=>{await s.pickup(ob.item);});return true;}const tk=ob.talk||o.def.talk;if(typeof tk==='function')Script.run(s=>tk(s,o));else{const w=typeof ob.text==='function'?ob.text():ob.text;if(w)Script.run(s=>s.read(w));}return true;},
  talkTo(e){const d=e.def;Script.run(async s=>{if(d.trainer&&!G.flags['beat_'+e.id]&&!d.talkFirst)await this.trainerFight(s,e);else if(typeof d.talk==='function')await d.talk(s,e);else if(d.trainer&&d.trainer.after)await s.say(e.id,d.trainer.after);else if(d.text||d.talk)await s.say(e.id,d.text||d.talk);});},
  /** One box before and one after: `before` goes before `intro`, `won` before `lose` */
  async trainerFight(s,e){const t=e.def.trainer;if(t.before)await s.say(e.id,t.before);await s.battle(Object.assign({name:e.def.name||(CAST[e.id]&&CAST[e.id].name),sprite:e.sprite,who:e.id},t,t.before?{intro:null}:null,t.won?{lose:null}:null));setFlag('beat_'+e.id);if(t.won)await s.say(e.id,t.won);if(t.reward)await t.reward(s,e);},
  exitAt(x,y){return exitsOf(this.map).find(e=>x>=e.x&&y>=e.y&&x<e.x+e.w&&y<e.y+e.h&&cond(e.if));},
  tryExit(x,y){const e=this.exitAt(x,y);if(e){this.useExit(e);return true;}return false;},
  useExit(e){const p=this.player;if(!cond(e.need)){
      // Nobody stays on a closed gate, or the next step would lead through it. Back is where the way comes from, for somebody behind it too (not for a door: its `dir` is how you stand on the other side)
      const back=OPP[!e.isDoor&&e.dir||p.dir],off=()=>(p.x===e.x&&p.y===e.y||this.exitAt(p.x,p.y)===e)&&this.free(p.x+DIRS[back][0],p.y+DIRS[back][1],p,back)&&this.tryStep(p,back,WALK);
      if(this._gate===e&&this.t-this._gateT<40){off();return;}   // it has only just said why
      this._gate=e;Script.run(async s=>{if(typeof e.no==='function')await e.no(s);else await s.say(e.who||null,e.no||'Not this way. Not yet.');if(off())await s.wait(WALK+2);this._gateT=this.t;});return;}
    if(e.run){Script.run(s=>e.run(s));return;}let[tx,ty]=arrival(e.to,e.at);if(e.w>1&&!e.fixed)tx+=p.x-e.x;if(e.h>1&&!e.fixed)ty+=p.y-e.y;Script.run(s=>s.warp(e.to,tx,ty,e.dir||p.dir,e.isDoor?'door':'fade'));},
  arrived(p){G.x=p.x;G.y=p.y;if(this.map.quietZone){const q=this.map.quietZone(p.x,p.y);if((q>.5)!==(this.quietTo>.5)){const mu=this.map.music;Music(q>.5?'quiet':typeof mu==='function'?mu():mu);}this.quietTo=q;}G.stats.steps++;this.stepsSince++;if(this.map.onStep)this.map.onStep(p.x,p.y);
    const k=this.kind(p.x,p.y);if(k==='tall'){Sfx('grass');for(let i=0;i<3;i++)this.parts.push({k:'leaf',x:p.px+4+rnd(8),y:p.py+12,vx:rnd(-.6,.6),vy:rnd(-1,-.4),t:0,life:22,c:THEMES[this.map.theme].tall});}else if(p.run&&(k==='path'||k==='sand'||k==='mud'))this.parts.push({k:'puff',x:p.px+8,y:p.py+14,t:0,life:14});else if(k==='shallow'){const u=Fish.over()?-1:1;Sfx('splash',{v:.4});this.parts.push({k:'ring',low:1,x:p.px+8,y:p.py+6+7*u,t:0,life:20});for(let i=0;i<(p.run?5:2);i++)this.parts.push({k:'drop',x:p.px+4+rnd(8),y:p.py+6+5*u,vx:rnd(-.7,.7),vy:rnd(-1.1,-.5)*u,g:.09*u,t:0,life:16,s:1,c:'#e8fbff'});}
    if(!Script.running){if(this.stepHooks())return;const e=this.exitAt(p.x,p.y);if(e){this.useExit(e);return;}for(const t of this.map.triggers){if(t.once&&G.flags[t.once])continue;const w=t.w||1,h=t.h||1;if(p.x<t.x||p.y<t.y||p.x>=t.x+w||p.y>=t.y+h||!cond(t.if))continue;this.path=null;Script.run(async s=>{await t.run(s);if(t.once)setFlag(t.once);});return;}
      const b=this.ents.find(e=>e.kind==='bug'&&e.x===p.x&&e.y===p.y);if(b){this.wildFight(b,false);return;}if(!this.checkSight())Happen.step();}},
  /** Citronella and sugar water (LASTS) count steps. The last one stops you and says so, as soon as you are free: not on the way through a door, not with a line in the water */
  wore:[],
  spend(k,n=1){if(G[k]>0&&!(G[k]=Math.max(0,G[k]-n)))this.wore.push({k,g:G});},
  wearOff(){const q=this.wore.shift();if(q.g!==G||G[q.k]>0)return;const L=LASTS[q.k],star=L.star&&G.flags[L.star];if(star)delete G.flags[L.star];this.path=null;
    Script.run(async s=>{Sfx('powerdown');this.player.emote={k:'!',t:40};await s.wait(14);if(star){await s.read('Your *wish* wore off.');return;}
      const it=ITEMS[L.id],n=G.bag[L.id]||0,t=`The *${it.name.toLowerCase()}* wore off.`,o={pic:'item:'+L.id};if(!n){await s.say(null,t,o);return;}
      if(await s.choose(null,t,[`Use another (${n} left)`,'No'],Object.assign({cancel:1},o))===0){ItemUse.apply(L.id);Sfx('item');}});},
  /** Things that count steps: what you smell of, and what is about to hatch */
  stepHooks(){for(const k in LASTS)this.spend(k);for(const h of G.hatching){h.steps++;if(h.steps>=h.need&&!this.map.nohatch){G.hatching=G.hatching.filter(x=>x!==h);Script.run(s=>s.hatch(h));return true;}}return false;},
  checkSight(){const p=this.player;for(const e of this.ents){const t=e.def&&e.def.trainer;if(!t||!t.sight||G.flags['beat_'+e.id]||e.moving||!cond(t.if))continue;const[dx,dy]=DIRS[e.dir];for(let i=1;i<=t.sight;i++){const x=e.x+dx*i,y=e.y+dy*i;if(p.x===x&&p.y===y){this.path=null;Script.run(async s=>{Sfx('spot');Music('spotted');await s.emote(e.id,'!',28);for(let j=1;j<i;j++){this.tryStep(e,e.dir,8,true);await s.wait(9);}p.dir=OPP[e.dir];await this.trainerFight(s,e);});return true;}if(!this.ground(x,y))break;}}return false;},
  // ── NPC and wild bug behaviour ──
  think(e){if(e.brain)return e.brain(e);if(e.kind==='bug')return this.thinkBug(e);if(!e.mv||--e.wait>0)return;if(Math.abs(e.x-this.player.x)+Math.abs(e.y-this.player.y)===1&&this.promptAt&&this.promptAt.ent===e){e.wait=20;return;}e.wait=50+rint(0,110);const d=pick(DIRN);if(e.mv==='look'){e.dir=d;return;}const r=e.def.range||2,[dx,dy]=DIRS[d];if(Math.abs(e.x+dx-e.hx)>r||Math.abs(e.y+dy-e.hy)>r||this.exitAt(e.x+dx,e.y+dy)){e.dir=d;return;}this.tryStep(e,d,18);},
  /** Bugs that swim live in the shallows of a map that has any, the rest in its tall grass (or wild.terrain) */
  livesAt(id,x,y){const w=this.map.wild,k=this.kind(x,y),t=w&&w.terrain||'tall',m=this.map;if(m._wade===undefined)m._wade=m.kind.includes(KI.shallow);if(m._wade&&BUGS[id].type==='AQUATIC')return k==='shallow';return t==='any'?k!=='shallow'&&this.ground(x,y):k===t;},
  spawnWild(initial){const w=this.map.wild,m=this.map;if(!w||!cond(w.if)||G.repel>0||this.quietTo>.5&&!w.inQuiet)return;const n=this.ents.filter(e=>e.kind==='bug').length;if(n>=(w.n||5))return;const p=this.player;
    // first who, then where: a lot of water does not mean a lot of water bugs. A water bug with no water near gives its turn to a land bug, never the other way round
    let L=w.list.filter(l=>cond(l[4]));for(let r=0;r<2&&L.length;r++){const e=wpick(L.map(l=>[l,l[3]||10])),wa=BUGS[e[0]].type==='AQUATIC';
    for(let i=0;i<24;i++){const x=p.x+rint(-9,9),y=p.y+rint(-8,8);if(!this.inside(x,y)||!this.livesAt(e[0],x,y)||!this.free(x,y)||this.exitAt(x,y)||Math.abs(x-p.x)+Math.abs(y-p.y)<(initial?3:4))continue;const lv=rint(e[1],e[2]);
      const gold=chance((G.lure>0?1/14:1/90)*(hasPerk('golden')?2:1));const b=this.mk({id:'wild'+this.t+i,kind:'bug',bug:e[0],lv,gold,x,y,dir:pick(DIRN),wait:rint(10,60),life:1500+rint(0,900),mood:pick(['idle','idle','shy','bold']),pop:14});this.ents.push(b);markSeenOnce(e[0]);return b;}
      L=m._wade&&wa?L.filter(l=>BUGS[l[0]].type!=='AQUATIC'):[];}},
  thinkBug(e){if(e.pop>0){e.pop--;return;}if(--e.life<=0){e.gone=true;this.parts.push({k:'puff',x:e.px+8,y:e.py+10,t:0,life:14});return;}if(e.gold&&this.t%14===0)this.parts.push({k:'spark',x:e.px+rnd(16),y:e.py+rnd(14),t:0,life:20,c:'#ffe860'});if(--e.wait>0)return;const p=this.player,dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx)+Math.abs(dy);let dir;
    if(d<=(hasPerk('quiet')?2:4)&&e.mood!=='idle'){if(!e.saw){e.saw=true;e.emote={k:e.mood==='bold'?'!':'sweat',t:36};e.wait=22;return;}const toward=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');dir=e.mood==='bold'?toward:OPP[toward];e.wait=e.mood==='bold'?10:8;}else{e.saw=false;dir=pick(DIRN);e.wait=rint(24,80);}
    const[ax,ay]=DIRS[dir],nx=e.x+ax,ny=e.y+ay;e.dir=dir;if(p.x===nx&&p.y===ny&&!p.moving){if(e.mood==='bold')this.wildFight(e,false);return;}if(!this.free(nx,ny,e,dir)||this.exitAt(nx,ny))return;if(!this.livesAt(e.bug,nx,ny))return;this.tryStep(e,dir,16);},
  netSwing(e){this.wildFight(e,true);},
  wildFight(e,first){this.path=null;e.life=999;Script.run(async s=>{const wet=this.kind(e.x,e.y)==='shallow',w=wet&&WATERS[this.map.id];UI.toasts.forEach(t=>t.life=Math.min(t.life,t.t+14));if(first){this.player.swing=14;Sfx('swing');await s.wait(9);Sfx('gotcha');}else{Sfx('spot');}e.emote={k:first?'star':'!',t:30};await s.wait(12);const r=await s.wild(e.bug,e.lv,Object.assign({gold:e.gold,first},{wade:this.kind(this.player.x,this.player.y)==='shallow'},w?{bg:/neon|sky/.test(w.bg)?w.bg:'pond'}:null));if(r!=='retry')e.gone=true;});},
  updFollower(){const p=this.player,tl=this.tail;if(!tl||!tl.length)return;
    if(p.moving&&p.step===1){this.trail.unshift([p.fx,p.fy]);this.trail.length=Math.min(this.trail.length,tl.length+1);tl.forEach((f,i)=>{const q=this.trail[i];if(!q||(f.x===q[0]&&f.y===q[1]))return;f.px=f.x*TS;f.py=f.y*TS;f.fx=f.x;f.fy=f.y;f.dir=dirTo(f.x,f.y,q[0],q[1]);f.x=q[0];f.y=q[1];f.step=0;f.dur=p.dur;f.moving=true;f.run=p.run;if(p.jump)f.jump=p.jump;});}
    for(const f of tl){this.moveEnt(f);if(!f.moving&&!p.moving&&(f.x!==p.x||f.y!==p.y)&&f===tl[0])f.dir=dirTo(f.x,f.y,p.x,p.y);}},
  // ── camera ──
  snapCam(){const p=this.player;this.cam.x=p.px+8-VW/2;this.cam.y=p.py+8-VH/2;this.clampCam();},
  clampCam(){const c=this.cam,W=this.map.w*TS,H=this.map.h*TS;c.x=W<=VW?(W-VW)/2:clamp(c.x,0,W-VW);c.y=H<=VH?(H-VH)/2:clamp(c.y,0,H-VH);},
  updCam(){const c=this.cam,p=this.player;if(c.pan){const a=c.pan;a.t++;const k=ease.inOut(a.t/a.n);c.x=lerp(a.x0,a.x1,k);c.y=lerp(a.y0,a.y1,k);if(a.t>=a.n){c.pan=null;a.res();}}else if(c.follow){const x=p.px+8-VW/2,y=p.py+8-VH/2;c.x=x;c.y=y;this.clampCam();}},
  panTo(x,y,n){return new Promise(res=>{const c=this.cam,ox=c.x,oy=c.y;c.follow=false;c.x=x*TS+8-VW/2;c.y=y*TS+8-VH/2;this.clampCam();const x1=c.x,y1=c.y;c.x=ox;c.y=oy;c.pan={x0:ox,y0:oy,x1,y1,t:0,n:Math.max(1,n),res};});},
  updParts(){for(const q of this.parts){q.t++;if(q.vx)q.x+=q.vx;if(q.vy!==undefined){q.y+=q.vy;q.vy+=q.g===undefined?.05:q.g;}}this.parts=this.parts.filter(q=>q.t<q.life);},
  /** World-space effect burst: kind 'spark','leaf','heart','note','dust','star','drop','ring' */
  burst(x,y,kind='spark',n=10,o={}){for(let i=0;i<n;i++){const a=rnd(Math.PI*2),v=rnd(.4,1.6)*(o.v||1);this.parts.push(Object.assign({k:kind,x:x+rnd(-3,3),y:y+rnd(-3,3),vx:Math.cos(a)*v,vy:Math.sin(a)*v-.5,t:0,life:rint(18,36),c:o.c||pick(['#fff8c0','#f8d048','#f8f8f8'])},o));}},
  // ── drawing ──
  draw(){
    const m=this.map,c=this.cam,t=this.t;if(!m)return;X.fillStyle=m.voidColor||'#12121c';X.fillRect(0,0,GW,GH);X.save();X.scale(2,2);const cx=Math.round(c.x*2)/2,cy=Math.round(c.y*2)/2;if(m.backdrop)m.backdrop(X,cx,cy,t);X.translate(-cx,-cy);
    const P=Terrain.CT*TS,ax=Math.floor(cx/P),bx=Math.floor((cx+VW)/P),ay=Math.floor(cy/P),by=Math.floor((cy+VH)/P),mxx=Math.ceil(m.w/Terrain.CT)-1,mxy=Math.ceil(m.h/Terrain.CT)-1;let made=0;
    const ff=Math.floor(t/16)%4,fi=[0,1,2,1][ff];
    for(let j=Math.max(0,ay);j<=Math.min(mxy,by);j++)for(let i=Math.max(0,ax);i<=Math.min(mxx,bx);i++){if(!Terrain.has(m,i,j))made++;const k=Terrain.chunk(m,i,j);X.drawImage(k.c,i*P,j*P);if(k.foam){X.globalAlpha=.75;X.drawImage(k.foam[fi],i*P,j*P);X.globalAlpha=1;}}
    if(!made)for(let j=Math.max(0,ay-1);j<=Math.min(mxy,by+1)&&!made;j++)for(let i=Math.max(0,ax-1);i<=Math.min(mxx,bx+1);i++)if(!Terrain.has(m,i,j)){Terrain.ahead(m,i,j);made=1;break;}
    if(m.drawUnder)m.drawUnder(X,cx,cy,t);this.glints(cx,cy);Fish.drawUnder();this.drawParts(1);
    // y-sorted: objects and people
    const list=[];for(const o of this.objs){const wpx=o.x*TS,wpy=(o.y+o.h)*TS;if(wpx>cx+VW+80||wpx+o.w*TS<cx-80||wpy<cy-20||wpy>cy+VH+280)continue;const flat=o.o.flat||o.def.flat;if(flat)this.drawObj(o);else list.push([o.o.z!==undefined?o.o.z*TS:wpy-(o.def.zoff||0),0,o]);}
    for(const e of[...this.ents,this.player,...(this.tail||[])]){if(!e||e.hidden)continue;if(e.px<cx-40||e.px>cx+VW+40||e.py<cy-40||e.py>cy+VH+50)continue;list.push([e.py+TS-(e.kind==='follower'?1.5:e.kind==='player'?.5:1)+(e.zoff||0),1,e]);}
    list.sort((a,b)=>a[0]-b[0]);for(const[,k,v]of list)k?this.drawEnt(v):this.drawObj(v);
    for(const o of this.objs){const f=o.o.over||o.def.over;if(typeof f==='function')f(X,o.x*TS,o.y*TS,t,o);}
    this.drawParts();Fish.drawOver();if(m.drawOver)m.drawOver(X,cx,cy,t);for(const e of[...this.ents,this.player])if(e.emote)this.drawEmote(e);this.drawPrompt();
    X.restore();this.drawLight(cx,cy);if(m.drawLit){X.save();X.scale(2,2);X.translate(-cx,-cy);m.drawLit(X,cx,cy,t);X.restore();}if(m.quietZone&&this.quiet<1)this.drawZone(m,cx,cy);if(this.quiet>0){X.save();X.globalCompositeOperation='saturation';X.globalAlpha=this.quiet;X.fillStyle='#808080';X.fillRect(0,0,GW,GH);X.globalCompositeOperation='source-over';X.globalAlpha=this.quiet*.16;X.fillStyle='#606878';X.fillRect(0,0,GW,GH);X.restore();}
    if(typeof Weather!=='undefined')Weather.draw(m,cx,cy,t);Happen.draw();if(!this.nohud)this.hud(cx,cy);Fish.hud();
  },
  drawObj(o){const d=o.def,x=o.x*TS,y=(o.y+o.h)*TS;if(d.missing){X.fillStyle='#f0f';X.fillRect(x,y-o.h*TS,o.w*TS,o.h*TS);return;}if(d.draw){d.draw(X,x,y,this.t,o);return;}const im=objArt(d,o,this.t);const a=o.hurt?Math.sin(this.t)*2:0;X.drawImage(im,Math.round(x+(o.w*TS-im.width)/2+(d.ox||0)+a),Math.round(y-im.height+(d.oy||0)));},
  /** Your clothes with waders over them */
  waders(){const g=G.gear,k=[g.hat,g.jacket,g.tool].join();if(this._wdk!==k){this._wdk=k;this._wd=Object.assign({},g,{wade:1});}return this._wd;},
  drawEnt(e){const y=e.py-(e.z||0)-(e.arc||0),t=this.t,k=this.kind(Math.round(e.px/TS),Math.round(e.py/TS)),wet=k==='shallow'&&!e.arc&&!e.z;
    if((!wet||(BUGS[e.bug||e.bugSprite]||{}).type==='FLYING')&&(e.kind!=='bug'||!e.gone)){X.fillStyle='rgba(20,16,50,.22)';X.beginPath();X.ellipse(e.px+8,e.py+14,e.kind==='bug'||e.kind==='follower'?5:6,2.4,0,0,7);X.fill();}
    if(e.kind==='bug'||e.kind==='follower'||e.bugSprite){const id=e.bug||e.bugSprite,f=e.moving?Math.floor(e.anim*2)%2:Math.floor((t+e.bob)/22)%2,im=BugArt.mini(id,e.dir,f,{gold:e.gold}),fly=BUGS[id]&&BUGS[id].type==='FLYING'?3+Math.sin((t+e.bob)*.12)*1.6:0;const s=e.pop>0?1-e.pop/14:1;X.drawImage(im,Math.round(e.px+8-im.width*s/2),Math.round((y+15-im.height*s-fly)*2)/2,im.width*s,im.height*s);}
    else if(e!==this.player||!Fish.drawPlayer(e)){const fr=e.moving?[1,0,2,0][Math.floor(e.anim*2)%4]:0;Chars.draw(X,e.sprite,e.px+8,y+15,e.dir,fr,{t,ent:e,run:e.run&&e.moving,swing:e.swing,gear:wet&&e.sprite==='player'?this.waders():undefined});if(e.swing)e.swing--;}
    if(k==='tall'&&!e.arc&&!e.z){const im=tuftFront(this.map.theme);X.drawImage(im,Math.round(e.px),Math.round(e.py)+8);}else if(wet)this.drawWet(e,t);},
  /** The water comes up over the feet, with a ring round it that opens and closes */
  drawWet(e,t){const th=THEMES[this.map.theme]||THEMES.meadow,bug=e.kind==='bug'||e.kind==='follower'||e.bugSprite,x=Math.round(e.px)+8,y=Math.round(e.py)+14-(bug&&{glassworm:4,hellgrammite:4,tardigrade:2,waterscorpion:2,triops:2,drainfly:1,fairyshrimp:1}[e.bug||e.bugSprite]||0),w=bug?6:7,o=((t+(e.bob||0))>>4)&1;if(bug&&BUGS[e.bug||e.bugSprite]&&BUGS[e.bug||e.bugSprite].type==='FLYING')return;
    X.fillStyle=Terrain._ramps(th).shallow[2];X.globalAlpha=bug?.45:.72;X.fillRect(x-w+1,y-1,w*2-2,1);X.fillRect(x-w,y,w*2,2);X.fillRect(x-w+2,y+2,w*2-4,1);
    X.fillStyle='#f0fdff';X.globalAlpha=.85;X.fillRect(x-w-o,y,2,1);X.fillRect(x+w-2+o,y,2,1);X.fillRect(x-w+1-o,y+1,2,1);X.fillRect(x+w-3+o,y+1,2,1);X.fillRect(x-w+3,y+2,w*2-6,1);X.globalAlpha=1;},
  drawEmote(e){const a=e.emote,k=Math.min(1,(a.max||(a.max=a.t),a.max-a.t+1)/7),y=e.py-16-(e.z||0)-ease.back(k)*6-(e.tall||0);drawBubble(X,e.px+8,y,a.k,this.t);},
  drawPrompt(){const t=this.promptAt;if(!t||!this.prompt||Script.running||Dialog.active)return;
    if(t.cast){if(this._idle<10)return;const x=t.x*TS+8,y=t.y*TS+9,r=(this.t%60)/60;X.globalAlpha=(1-r)*.9;X.strokeStyle='#fff';X.lineWidth=1;X.beginPath();X.ellipse(x,y,3+r*7,1.5+r*3.5,0,0,7);X.stroke();X.globalAlpha=1;return;}
    const x=t.x*TS+8,o=t.obj,y=(o?(o.y+o.h)*TS-Math.min(o.def.missing?16:objArt(o.def,o,this.t).height,44)-6:t.y*TS-16)+Math.sin(this.t*.12)*1.5;X.fillStyle='#1c2030';X.fillRect(x-5,y-5,10,9);X.fillRect(x-2,y+4,4,2);X.fillStyle='#f8d048';X.fillRect(x-4,y-4,8,7);X.fillStyle='#1c2030';X.fillRect(x-1,y-3,2,3);X.fillRect(x-1,y+1,2,1);},
  /** low: only the ones that lie on the ground, which everybody stands on top of */
  drawParts(low){for(const q of this.parts){if(!low!==!q.low)continue;const a=1-q.t/q.life;const x=Math.round(q.x*2)/2,y=Math.round(q.y*2)/2;X.globalAlpha=Math.min(1,a*1.8);X.fillStyle=q.c||'#fff';
      if(q.k==='leaf')X.fillRect(x,y,2,1);else if(q.k==='puff'){X.fillStyle='#fff8e8';const r=2+q.t*.3;X.globalAlpha=a*.6;X.beginPath();X.arc(x-3,y,r*.7,0,7);X.arc(x+3,y,r*.7,0,7);X.fill();}
      else if(q.k==='ring'||q.k==='ping'){X.strokeStyle=q.k==='ping'?'#fff':'#e0f8ff';X.lineWidth=1;X.beginPath();X.ellipse(x,y,2+q.t*.5,1+q.t*.25,0,0,7);X.stroke();}
      else if(q.k==='heart'){X.fillStyle=q.c&&q.c!=='#fff8c0'?q.c:'#f06080';X.fillRect(x-2,y-1,2,2);X.fillRect(x+1,y-1,2,2);X.fillRect(x-1,y,3,2);X.fillRect(x,y+2,1,1);}
      else if(q.k==='note'){X.fillRect(x,y-4,1,5);X.fillRect(x-2,y,3,2);X.fillRect(x+1,y-4,2,1);}
      else if(q.k==='spark'||q.k==='star'){const s=a>.5?1:0;X.fillRect(x,y,1,1);if(s){X.fillRect(x-1,y,3,1);X.fillRect(x,y-1,1,3);}}else X.fillRect(x,y,q.s||1.5,q.s||1.5);}X.globalAlpha=1;},
  /** Little sun glints on open water */
  glints(cx,cy){const m=this.map,x0=Math.floor(cx/TS),y0=Math.floor(cy/TS);for(let y=y0;y<=y0+14;y++)for(let x=x0;x<=x0+15;x++){if(!this.inside(x,y)||m.kind[y*m.w+x]!==KI.water)continue;const h=hash2(x,y,31);if(h>.3)continue;const f=Math.floor(this.t/9+h*400)%26;if(f>3)continue;const px=x*TS+4+h*20,py=y*TS+4+h*22;X.fillStyle='#fff';X.globalAlpha=.8;X.fillRect(Math.round(px-(f===1||f===2?1:0)),Math.round(py),f===1||f===2?3:1,1);if(f===1||f===2)X.fillRect(Math.round(px),Math.round(py)-1,1,3);X.globalAlpha=1;}},
  /** Ambient light: map.light = 'day'|'dusk'|'night'|'cave'|'neon'|'dream'|'dark' or '#hex' (or a function) */
  drawLight(cx,cy){const m=this.map;let l=typeof m.light==='function'?m.light():m.light;if(!l||l==='day')return;const A={dusk:'#f0b89c',night:'#5a68b8',cave:'#6c6494',neon:'#7a78c0',dream:'#ffe8f8',dark:'#3a3a68',ship:'#a8b8e0'}[l]||l;if(!this._lc){this._lc=makeCanvas(VW/2,VH/2);}const g=this._lc.getContext('2d'),S=.5;g.globalCompositeOperation='source-over';g.fillStyle=A;g.fillRect(0,0,VW,VH);g.globalCompositeOperation='lighter';
    const glow=(x,y,r,c,a=1)=>{x=(x-cx)*S;y=(y-cy)*S;r*=S;if(x<-r||y<-r||x>VW*S+r||y>VH*S+r)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(.45,mixHex(c,'#000000',.45));q.addColorStop(1,'#000000');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;};this._glow=glow;
    for(const o of this.objs){const li=o.o.light||o.def.light;if(!li)continue;const f=li.flicker?.88+Math.sin(this.t*.21+o.seed)*.06+Math.sin(this.t*.13)*.06:1;for(const q of Array.isArray(li)?li:[li])glow(o.x*TS+(q.x===undefined?o.w*8:q.x),(o.y+o.h)*TS+(q.y===undefined?-12:q.y),(q.r||40)*f,q.c||'#ffd890',q.a||.9);}
    const p=this.player;if(l!=='dusk'&&l!=='dream'&&m.lantern!==0)glow(p.px+8,p.py+6,m.lantern||44,'#c8b890',.75);for(const e of this.ents)if(e.def&&e.def.light)glow(e.px+8,e.py+4,e.def.light.r||40,e.def.light.c||'#ffd890');if(m.lights)m.lights(glow,this.t);
    X.save();X.globalCompositeOperation='multiply';X.imageSmoothingEnabled=true;X.drawImage(this._lc,0,0,GW,GH);X.restore();},
  /** A quiet patch looks grey from outside too: one soft-edged dot of grey per tile, over the finished picture. Only the part that is grey: this kind of blending is slow. */
  drawZone(m,cx,cy){const w=(VW/TS|0)+3,h=(VH/TS|0)+3,x0=Math.floor(cx/TS)-1,y0=Math.floor(cy/TS)-1,z=this._zone||(this._zone={c:makeCanvas(w+1,h+1),k:''}),k=m.id+x0+','+y0+','+(this.t>>4);
    if(z.k!==k){z.k=k;const g=z.c.getContext('2d');g.clearRect(0,0,w+1,h+1);let l=w,u=h,r=0,b=0;z.box=null;for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){const q=m.quietZone(x0+x,y0+y);if(q>0){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y);z.box=1;g.fillStyle=`rgba(128,128,128,${q})`;g.fillRect(x,y,1,1);}}if(z.box){l=Math.max(0,l-1);u=Math.max(0,u-1);z.box=[l,u,Math.min(w,r+1)-l+1,Math.min(h,b+1)-u+1];}}
    if(!z.box)return;X.save();X.imageSmoothingEnabled=true;X.globalAlpha=1-this.quiet;X.globalCompositeOperation='saturation';const T2=TS*2,[l,u,n,k2]=z.box,A=[z.c,l,u,n,k2,(x0*TS-cx)*2+l*T2,(y0*TS-cy)*2+u*T2,n*T2,k2*T2];X.drawImage(...A);X.globalCompositeOperation='multiply';X.globalAlpha=.3*(1-this.quiet);X.drawImage(...A);X.restore();},
  // ── heads-up display ──
  hud(cx,cy){const still=Fish.stays()&&this._goal===G.quest,q=Opts.help&&!still&&QUESTS[G.quest];
    if(this.banner&&this.banner.t>110)this.banner=null;if(this.banner){const b=this.banner,k=b.t<14?ease.out(b.t/14):b.t>90?1-ease.in((b.t-90)/20):1,w=textW(b.text,16,'head')+44,y=Math.round(-40+k*50+Fx.barsNow()*34);UI.panel(14,y,w,36,'dark');H(b.text,14+w/2,y+25,14,'#fff','center');}
    if(Script.running||Dialog.active)return;const show=!this.banner&&!UI.toasts.length;if(q&&show){let txt=plain(typeof q.text==='function'?q.text():q.text);const far=this.farAway(),fit=(t,z)=>textW(t,z)<=GW-96;if(far)txt+=' (use the MAP)';const z=fit(txt,18)?18:16,w=Math.min(GW-56,textW(txt,z)+40);
      // a new goal drops in, bright at first. Nothing else announces it
      if(this._goal!==G.quest){this._goal=G.quest;this._goalT=UI.t;}const n=UI.t-this._goalT+1,y=Math.round(8-(1-ease.back(Math.min(1,n/16)))*40),lit=n<90&&(n>>3)%4<3;if(n<90)UI.panel(8,y,w,28,'plain',{bg:lit?'#3a4a80':'#5a70b8'});else UI.panel(8,y,w,28,'glass');
      X.fillStyle='#f8d048';X.fillRect(18,y+8,4,8);X.fillRect(18,y+18,4,3);T(txt,30,y+20,z,'#fff');}
    if(Input.mode!=='touch'||!Touch.on){cutRect(GW-40,8,32,28,'#12141f',4);cutRect(GW-38,10,28,24,'#2c3a5c',3);X.fillStyle='#fff';for(let i=0;i<3;i++)X.fillRect(GW-31,16+i*5,14,2);}
    if(!still)this.guide(cx,cy);this.lasts(q);},
  /** What you smell of, in the corner, and for how many more steps. The last twenty are red, and they blink */
  lasts(q){let y=q||Input.mode!=='touch'||!Touch.on?42:8;for(const k in LASTS){const L=LASTS[k],n=G[k];if(!(n>0)){L.up=0;continue;}if(this.banner)continue;L.up=Math.min(16,(L.up||0)+1);const low=n<=20,on=low&&(!Opts.flash||UI.t%30<18),w=78,x=GW-8-w+Math.round((1-ease.back(L.up/16))*(w+12)),star=L.star&&G.flags[L.star];
      if(low&&L.low!==n&&(n===20||n<=5))Sfx('tick',{r:n===20?1:1.3});L.low=n;UI.panel(x,y,w,32,'dark',on?{bg:'#a83830'}:{});X.imageSmoothingEnabled=false;if(star){X.fillStyle='#ffe068';for(const[a,b,c,d]of[[-2,-9,4,18],[-9,-2,18,4],[-5,-5,10,10]])X.fillRect(x+19+a,y+16+b,c,d);}else X.drawImage(ItemArt.get(L.id),x+7,y+4,24,24);T(String(n),x+w-9,y+23,20,low?'#ffe068':'#fff','right','bold');y+=36;}},
  hudTap(p){if(Input.mode==='touch'&&Touch.on)return false; // no menu button in the picture then, there is one below it
    if(p.x>GW-48&&p.y<44){Input.tap=null;Sfx('open');Scenes.push('menu').then(()=>{this.refresh();this.spawnFollower(true);Save.auto();});return true;}return false;},
  /** Where the current quest wants you: {x,y} on this map (target, or the exit that leads there). */
  guideTarget(){const q=QUESTS[G.quest];if(!q)return null;const map=typeof q.map==='function'?q.map():q.map;if(!map)return null;
    if(map===this.map.id){let a=typeof q.at==='function'?q.at():q.at;if(!a)return null;if(typeof a==='string'){const e=this.ent(a);if(e)return{x:e.x,y:e.y,ent:e};const o=this.objs.find(o=>o.o.id===a);if(o)return{x:o.x+(o.w>>1),y:o.y+o.h-1,obj:o};const g=this.map.gates&&this.map.gates[a];return g?{x:g[0],y:g[1]}:null;}return{x:a[0],y:a[1]};}
    const key=this.map.id+'>'+map;if(!this._rt||this._rt.key!==key||this.t-this._rt.t>120){const r=routeMaps(this.map.id,map)||routeMaps(this.map.id,map,true);this._rt={key,t:this.t,e:r&&r[0]};}const e=this._rt.e;return e?{x:e.x+((e.w||1)>>1),y:e.y+((e.h||1)>>1),exit:e}:null;},
  /** The quest is somewhere no road leads to from here, but the Bee Line does. */
  farAway(){const q=QUESTS[G.quest],m=q&&(typeof q.map==='function'?q.map():q.map);return!!(m&&m!==this.map.id&&!this.guideTarget()&&G.flags.fastTravel&&!G.flags.noTravel);},
  guide(cx,cy){if(!Opts.help||!Opts.arrows)return;const g=this.guideTarget();if(!g)return;const sx=(g.x*TS+8-cx)*2,sy=(g.y*TS+8-cy)*2,b=Math.sin(this.t*.1)*4;if(sx>10&&sx<GW-10&&sy>10&&sy<GH-10){if(this.promptAt&&this.prompt&&this.promptAt.x===g.x&&this.promptAt.y===g.y)return;const y=sy-50+b-(g.exit?-10:0);X.fillStyle='#1c2030';X.beginPath();X.moveTo(sx-13,y-10);X.lineTo(sx+13,y-10);X.lineTo(sx,y+8);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(sx-8,y-7);X.lineTo(sx+8,y-7);X.lineTo(sx,y+4);X.fill();return;}
    const px=(this.player.px+8-cx)*2,py=(this.player.py+4-cy)*2,a=Math.atan2(sy-py,sx-px),R=62+b;X.save();X.globalAlpha=.9;X.translate(px+Math.cos(a)*R,py+Math.sin(a)*R);X.rotate(a);X.fillStyle='#1c2030';X.beginPath();X.moveTo(-14,-13);X.lineTo(19,0);X.lineTo(-14,13);X.lineTo(-6,0);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(-9,-8);X.lineTo(13,0);X.lineTo(-9,8);X.lineTo(-2,0);X.fill();X.restore();},
};
const dirTo=(ax,ay,bx,by)=>Math.abs(bx-ax)>Math.abs(by-ay)?(bx>ax?'right':'left'):(by>ay?'down':'up');
/** What wears off after a number of steps, by the name of its counter in G. star: this flag says it came from a falling star, not out of a jar */
const LASTS={repel:{id:'citronella'},lure:{id:'sugarwater',star:'lure_star'}};
const markSeenOnce=id=>{if(!G.seen[id])G.seen[id]=1;};
/** Cached art for an object instance */
function objArt(d,o,t){const n=d.frames||1,f=n>1?Math.floor(t/(60/(d.fps||4))+o.seed)%n:0,v=d.variants?o.seed%d.variants:0;const key=Chars.whoIs()+v+'|'+f+'|'+(o._ok||(o._ok=JSON.stringify(o.o,(k,x)=>typeof x==='function'?undefined:(k==='door'||k==='text'||k==='if'||k==='talk')?undefined:x)))+(d.byTheme?World.map.theme:'');const C=d._c||(d._c=new Map());let im=C.get(key);if(!im){const s=typeof d.size==='function'?d.size(o.o):d.size||[d.w*TS,d.h*TS];const p=new Px(s[0],s[1]);if(d.art)d.art(p,o.o,d.variants?v:o.seed,f);im=p.canvas();C.set(key,im);Shelf.all.add(C);}im.at=Shelf.n;return im;}
const _tf={};
function tuftFront(theme){if(_tf[theme])return _tf[theme];const th=THEMES[theme]||THEMES.meadow,p=new Px(16,16);Terrain.tuft(p,0,0,ramp(th.tall),1,1,{l:1,r:1,u:1,d:1,dry:/sand|dust/.test(th.ground[0])});const q=new Px(16,8);for(let y=0;y<8;y++)for(let x=0;x<16;x++){const v=p.d[(y+8)*16+x];if(y>1||((x*7)%4)<2)q.d[y*16+x]=v;}return _tf[theme]=q.canvas();}
/** Emote bubbles: ! ? ... heart note zzz anger sweat bulb star skull */
const EMO={'!':['..##..','..##..','..##..','......','..##..'],'?':['.####.','....#.','..##..','......','..##..'],'...':['......','......','#.##.#','#.##.#','......'],heart:['.#..#.','######','######','.####.','..##..'],note:['...##.','...#.#','...#..','.###..','.##...'],zzz:['###...','.#....','###.##','....#.','....##'],anger:['#.##.#','.#..#.','......','.#..#.','#.##.#'],sweat:['..#...','.###..','.###..','.###..','..#...'],bulb:['.####.','.####.','..##..','..##..','..##..'],star:['..##..','######','.####.','.####.','##..##'],skull:['.####.','#.##.#','######','.####.','.#..#.']};
function drawBubble(g,x,y,k,t){x=Math.round(x);y=Math.round(y);g.fillStyle='#1c2030';g.fillRect(x-7,y-10,14,13);g.fillRect(x-6,y-11,12,15);g.fillRect(x-1,y+4,3,2);g.fillStyle='#fffdf0';g.fillRect(x-6,y-10,12,13);g.fillRect(x,y+3,1,2);const c={heart:'#e84870',note:'#4878d8',anger:'#d83828',sweat:'#48a0e0',bulb:'#e8a818',star:'#e8a818',zzz:'#6878a8'}[k]||(k==='!'?'#d83828':'#303850');g.fillStyle=c;(EMO[k]||EMO['!']).forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]==='#')g.fillRect(x-3+i,y-7+j*(k==='!'||k==='?'?1.4:1.2),1,1.4);});}
Scenes.register('world',{enter(a){if(a.map)World.load(a.map,a.x,a.y,a.dir);},update(){World.update();},draw(){World.draw();}});
