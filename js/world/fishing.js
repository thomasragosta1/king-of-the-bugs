'use strict';
// ─────────────────────────────────────────────────────────────
// fishing.js — crumb fishing. A stick, a string and a cookie crumb: no hook. Bugs grab the crumb and won't let go.
//   defWater('murkypond',{…})   what lives in the water of a map (data in chapters/fishing.js)
//   defThing('boot',{…})        what else comes out of it
//   Fish.spot()                 the water you are facing, if you could cast there now
//   Fish.cast()                 what A does there. A tap on water walks to the bank first (Fish.aim)
//   await s.fish({…})           a cast in a story. See docs/ENGINE.md
// This file is what happens on the bank: throw (keep A down to choose who), and what comes of it afterwards. Everything in between is under water: world/dive.js.
// Who swims where is world/fishschool.js, the contest is chapters/fishing_derby.js.
// ─────────────────────────────────────────────────────────────
const WATERS={},THINGS={};
/** defWater(mapId,{lv:[min,max],bugs:[[species,weight,if,[min,max]]],things:[[id,weight,if]],items:[[item,weight,n]],bg,look,if,dry,special:()=>what|null,still:'why nothing bites'})
 *  `dry` is for holes in sand (place ['fi_hole',x,y]); a water without bugs but with `still` says so. `big:4` = you are tiny here: everything is huge. `look`: what it looks like down there, if not the way `bg` says (LOOKS).
 *  `special` comes before anybody else: a Fish.bug, a thing or an item that is waiting there today. With {meet:async(s,at,what,water)=>…} on it, it is a story of its own (the Big One). */
function defWater(id,d){WATERS[id]=Object.assign({id,lv:[5,7],bugs:[],things:[],items:[],bg:'pond'},d);}
/** defThing('boot',{name:'LEFT BOOT',art(p){…24×24…},text:'What you think of it.',money,item,then:async s=>{}}): counted in the fishing log, never in the bag.
 *  Shown big the first time. After that it is only on the card, unless there is something new to read: `tales`: how many times. again: what the log says about it once you have two. keeps(say): what every further one is good for, without a box */
function defThing(id,d){THINGS[id]=Object.assign({id},d);if(d.art)defItemArt('thing_'+id,d.art);}
/** What a bug looks like it is doing with the crumb: the first words about it, when it comes home with you */
const GRABS={};
DEX_EXTRA.push({ids:WATER_BUGS,when:()=>!!G&&(hasItem('crumbrod')||WATER_BUGS.some(id=>G.seen[id]))});

const Fish={
  now:null,
  has:()=>hasItem('crumbrod'),
  /** casts, dives · row: how many times in a row you pulled them out at the right moment · fz: the frenzy meter, fzn: how many there were, fzb: the most bugs out of one · jar: coins at Miss Plunk's · small: dives since the last giant · chain: the longest string of bugs, in mm.
   *  got: species → {n, best (mm), s (stars)}. Older saves also have pulls and line: nobody asks for them any more, and nobody minds */
  log(){const f=G.fish||(G.fish=freshState().fish);for(const k of['got','things','maps'])if(!f[k]||typeof f[k]!=='object')f[k]={};
    if(this._ok!==f){this._ok=f;for(const id in f.got){const g=f.got[id],q=g&&typeof g==='object'?g:{n:+g||0};if(+q.n>0||+q.best>0)f.got[id]=Object.assign(q,{n:Math.max(1,+q.n||0),best:+q.best||0,s:clamp(+q.s||0,0,3)});else delete f.got[id];}}   // once for each save
    for(const k of['casts','dives','row','fz','fzn','fzb','jar','small','chain'])f[k]=Math.max(0,+f[k]||0);return f;},
  /** Different bugs you have had on the line */
  kinds(){return Object.keys(this.log().got).length;},
  /** Stars, three at most for each kind */
  stars(){return Object.values(this.log().got).reduce((n,g)=>n+(g.s||0),0);},
  way:id=>SWIMS[id]||{},
  here(){const w=World.map&&WATERS[World.map.id];return w&&!w.dry&&cond(w.if)?w:null;},
  /** Open water that a crumb can land in */
  wet(x,y){const W=World,m=W.map,at=x+','+y;if(!W.inside(x,y))return false;const k=W.kind(x,y);return(k==='water'||k==='goo')&&!(m.open&&m.open.has(at))&&!W.block.has(at)&&!W.exitAt(x,y)&&!W.targetAt(x,y);},   // the ground first: this runs every frame, and the rest goes through every door and object (Lilyport's doors stand in the water)
  /** You are looking at shallow water with no deep water in reach behind it. World.askBeside says so once a map, and only when A had nothing else to do. */
  shoal(){const p=World.player,[dx,dy]=DIRS[p.dir],t='Too shallow. Try the darker water.';if(!this.has()||this.now||p.moving||!this.here()||World.kind(p.x+dx,p.y+dy)!=='shallow'||this.line(p.x,p.y,p.dir).length)return false;if(!UI.toasts.some(q=>q.msg===t))UI.toast(t);return true;},
  /** The water in front of somebody at x,y looking at d: up to `most` tiles. You can cast over one lily pad or a bunch of reeds. */
  line(x,y,d,most=3){const[dx,dy]=DIRS[d],W=World,out=[];for(let i=1;i<most+2&&out.length<most;i++){const a=x+dx*i,b=y+dy*i;if(this.wet(a,b))out.push([a,b]);else{const k=W.inside(a,b)&&KIND[W.kind(a,b)];if(!(k&&k.liquid&&(!k.solid||i===1&&W.block.has(a+','+b)&&!W.targetAt(a,b))))break;}}return out;},
  /** Where to put the crumb for somebody who is swimming there, standing at x,y and looking at d: right in front of its nose, on your side. {x,y} in tiles, in between them too. Null if that is too far */
  beside(s,x,y,d){const[dx,dy]=DIRS[d],px=x*TS+8,py=y*TS+9,ax=s.x-px,ay=s.y-py,far=ax*dx+ay*dy,side=Math.abs(ax*dy)+Math.abs(ay*dx),r=Math.hypot(ax,ay);if(far<14||far>86||side>44)return null;
    const k=s.st==='lie'?1:Math.max(.2,(r-13)/r),u=px+ax*k,v=py+ay*k,f=this.line(x,y,d)[0];return f&&School.wet(u,v)&&School.open(f[0]*TS+8,f[1]*TS+9,u,v)?{x:(u-8)/TS,y:(v-9)/TS}:null;},
  /** Where the crumb would land now: {x,y,d, sh: who it is for}, or null. In front of whoever is easiest to reach, and a golden one before anybody else */
  spot(d=World.player.dir){if(!this.has()||this.now||!this.here())return null;const p=World.player,l=this.line(p.x,p.y,d);if(!l.length)return null;const out={x:l[l.length-1][0],y:l[l.length-1][1],d};if(!School.on())return out;
    const T=World.t,m=this._mark,q=m&&m.s;if(q&&m.d===d&&m.x===p.x&&m.y===p.y&&School.list.includes(q)&&(T-m.t<30||q.a>=.3&&q.st!=='lie'&&(q.w.gold||!School.list.some(s=>s.w.gold)))){const b=this.beside(q,p.x,p.y,d);if(b)return Object.assign(out,b,{sh:q});}   // the ring stays on the same one while you can reach it, or it would jump just before you press. Only a golden one takes it away, and a glint gives it up
    let best=null,k=1e9;for(const s of School.list){if(s.gone||s.a<.3)continue;const b=this.beside(s,p.x,p.y,d);if(!b)continue;const q=Math.hypot(s.x-p.x*TS-8,s.y-p.y*TS-9)-(s.w.gold?200:0)+(s.st==='lie'?25:0);if(q<k){k=q;best=[s,b];}}
    this._mark={d,x:p.x,y:p.y,t:T,s:best&&best[0]};return best?Object.assign(out,best[1],{sh:best[0]}):out;},
  /** A tap on water. Somebody swimming within a fingertip of it is meant. If you can reach it from where you are, you only turn; otherwise you walk to the closest bank with that water straight ahead, and it waits for you. {path,x,y,d,sh: who you tapped}.
   *  Banks from where the crumb lands on that very tile come first, then those it only flies toward. For somebody swimming you don't run around the whole pond: if the bank is more than twelve steps away, you throw from here and it swims over (School.eyes), and more than twenty is too far (null).
   *  pt: the tile with its exact pixels (World.tileAt) */
  aim(x,y,pt){if(!this.has()||!this.here())return null;const W=World,p=W.player,s=pt&&pt.px!==undefined&&School.on()?School.at(pt.px,pt.py,22):null;if(s){x=Math.floor(s.x/TS);y=Math.floor(s.y/TS);}if(!this.wet(x,y))return null;
    const to={x:x*TS+8,y:y*TS+9,st:'lie'},D=[p.dir,...DIRN.filter(d=>d!==p.dir)];if(!p.moving)for(const q of s?[s,to]:[to])for(const d of D){const b=this.line(p.x,p.y,d).length&&this.beside(q,p.x,p.y,d);if(b)return{path:[],x:b.x,y:b.y,d,sh:s};}   // no room in front of its nose: right on top of it, before you walk all the way around the pond
    const near=new Map(),far=new Map();
    for(const d of DIRN){const[dx,dy]=DIRS[d];for(let i=1;i<14;i++){const a=x-dx*i,b=y-dy*i;if(!W.inside(a,b))break;if(!W.ground(a,b)){if(KIND[W.kind(a,b)].liquid)continue;break;}
      const l=this.line(a,b,d,4),k=l.findIndex(q=>q[0]===x&&q[1]===y),e=l[k<0?l.length-1:k];if(e)(k<0?far:near).set(a+','+b,{x:e[0],y:e[1],d});break;}}
    const go=(at,most=1e9)=>{const path=at.size&&W.findPath(p.x,p.y,(a,b)=>at.has(a+','+b));if(!path||path.length>most)return null;let a=p.x,b=p.y;for(const d of path){a+=DIRS[d][0];b+=DIRS[d][1];}if(s&&s.st!=='lie')s.hail=path.length*18+60;return Object.assign({path,sh:s},at.get(a+','+b));};
    if(!s)return go(near)||go(far);if(s.st==='lie')return go(near,20);
    const off=(a,b)=>{const u=a*TS+8,v=b*TS+9,r=Math.hypot(u-s.x,v-s.y);return r<90&&School.open(s.x,s.y,u,v)?r:1e9;};for(const[k,q]of far)if(off(q.x,q.y)>90)far.delete(k);
    const here=()=>{let b=null,k=90;if(!p.moving&&!this.now)for(const d of D)for(const[u,v]of this.line(p.x,p.y,d)){const r=off(u,v);if(r<k){k=r;b={path:[],x:u,y:v,d,sh:s};}}return b;};
    return go(near,12)||here()||go(far,20)||go(near,20);},
  /** Who is under a fingertip in the water, or null (World.tileAt) */
  under(q){return this.has()&&this.here()&&School.on()&&this.wet(q.x,q.y)?School.at(q.px,q.py,22):null;},
  /** A finger comes down on somebody you can throw to: it means that one, however long it stays there. Anywhere else a finger that stays down leads the way (World.update) */
  meant(pt){const q=World.tileAt(pt),s=!this.now&&!Script.running&&this.under(q);return s&&this.aim(q.x,q.y,q)?s:null;},
  /** A tap on water that nobody can throw to: a ripple, and a word. True if it was one */
  tooFar(x,y){if(!this.has()||!this.here()||!this.wet(x,y))return false;World.ping(x,y);this.say('Too far from here.');Sfx('drop',{v:.4});return true;},

  // ── what bites ──
  /** Smallest and biggest in millimeters, from the size on its Bugdex page */
  range(id){const s=((BUGART[id]||{}).size||'10–20 mm').replace(/,/g,''),m=s.match(/([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*(mm|cm)/);if(!m)return[10,20];const u=m[3]==='cm'?10:1,a=+m[1]*u,b=m[2]?+m[2]*u:0;return b?[a,b]:/up to/.test(s)?[a*.45,a]:[a*.8,a*1.15];},
  /** u: 0 tiny … 1 as big as they get, a little more now and then */
  size(id,u){const[a,b]=this.range(id);return Math.round((a+(b-a)*u)*10)/10;},
  mm(v){return v>=100?(v/10).toFixed(v%10?1:0)+' cm':(v<10?v.toFixed(1):Math.round(v))+' mm';},
  /** How well it is going: the last yanks were all in the gold. Rare ones, large ones and golden ones like that */
  row(){return Math.min(10,this.log().row);},
  /** Somebody who lives in this water, or something that lies in it */
  any(w=this.here()){const L=this.log(),first=!L.casts,r=Math.random(),un=o=>o.filter(q=>cond(q[2])),th=w.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L.things[q[0]])).map(q=>[q[0],q[1]*(L.things[q[0]]?.5:1)]),it=w.items;   // what you know already lies there less often
    const bugs=un(w.bugs).filter(q=>BUGS[q[0]]);
    if(!first&&bugs.length){if(th.length&&r<.13)return{k:'thing',id:wpick(th)};if(it.length&&r<.2){const i=wpick(it.map(q=>[q,q[1]]));return{k:'item',id:i[0],n:i[2]||1};}}
    if(!bugs.length)return th.length?{k:'thing',id:wpick(th)}:null;
    if(this.wish){const q=bugs.filter(q=>!L.got[q[0]]).sort((a,b)=>a[1]-b[1])[0];this.wish=false;if(q){const lv=q[3]||w.lv;return this.bug(q[0],rint(lv[0],lv[1]),w.big?{big:true}:{});}}
    const rare=1+this.row()*.09,q=wpick(bugs.map(q=>[q,q[1]*(q[1]<3?rare:1)*(G.caught[q[0]]?1:1.6)])),lv=q[3]||w.lv;   // somebody new is a bit more curious than somebody you know
    return this.bug(q[0],rint(lv[0],lv[1]),w.big?{big:true}:{});},
  wish:false,   // the next one is somebody you have not met, the rarest first
  /** How likely a golden one is. Everything that helps adds up, but it stays something special: never more than one in six */
  goldOdds(){return Math.min(1/6,(G.lure>0?1/14:1/70)*(hasPerk('golden')?2:1)*(hasItem('goldcrumb')?2:1)*(1+this.row()*.15));},
  bug(id,lv,o={}){return Object.assign({k:'bug',id,lv,u:Math.min(1.12,(Math.random()+Math.random())/2+(chance(.06)?.3:0)+this.row()*.02),gold:chance(this.goldOdds())},o);},
  /** One of the biggest that live here waits at the bottom today. About one dive in eight, never in the first three, and never more than twelve without */
  giant(w){const L=this.log();if(L.dives<3||!chance(.1)&&++L.small<12)return null;L.small=0;const q=wpick(w.bugs.filter(q=>cond(q[2])&&BUGS[q[0]]&&this.range(q[0])[1]>18).map(q=>[q,this.range(q[0])[1]*Math.sqrt(q[1])]))||null;if(!q)return null;const lv=q[3]||w.lv;return this.bug(q[0],lv[1],{u:rnd(.97,1.12),gold:false,giant:true});},

  // ── the frenzy ──
  /** Everybody who comes up fills the meter, and it never goes down. When it's full, the water boils, and the next dive is a frenzy: twice as many down there, and nobody is shy */
  need(){return this.log().fzn?30:10;},
  /** at: where this cast goes. If it's for a golden one, that comes first, and the frenzy waits for the next cast */
  boils(at){const L=this.log(),q=at&&at.sh;return L.dives>2&&L.fz>=this.need()&&!World.map.nofrenzy&&!(q&&q.w.gold&&School.list.includes(q))&&!!School.on();},

  // ── one cast ──
  /** Somewhere else all of a sudden: the line is gone, and whoever is waiting for this cast gets null (or the script would wait forever) */
  leave(){const n=this.now;this.now=this.float=null;if(n)n.res(null);},
  last:-99,
  cast(at=this.spot(),o={}){const W=World,p=W.player,m=W.map;if(!at||this.now||!at.tap&&W.t-this.last<6)return false;const[x,y]=[p.x,p.y];
    if(at.sh&&School.list.includes(at.sh))for(const d of[at.d,...DIRN]){const b=this.line(x,y,d).length&&this.beside(at.sh,x,y,d);if(b){at=Object.assign({},at,b,{d});break;}}   // it swam on while you walked
    p.dir=at.d;Script.run(async s=>{try{await this.go(s,at,Object.assign({tap:at.tap},o));}finally{this.now=null;this.last=W.t;this.at={m,x:p.x,y:p.y};if(W.map===m&&p.x===x&&p.y===y)p.dir=at.d;}});return true;},   // you still look at the water afterwards, so the next cast is one press away
  /** You stand where you stood when the last crumb came up. As long as you do, nobody has to tell you where the story goes on (World.hud) */
  stays(){const a=this.at,p=World.player;return!!a&&!!p&&a.m===World.map&&a.x===p.x&&a.y===p.y&&!p.moving;},
  /** What A does, for the word under the button on a phone */
  label(){const n=this.now,d=n&&n.dive;return !n?'':n.st==='aim'?'Throw':n.st==='dive'&&d&&Dive.label?Dive.label(d):'';},
  /** 'hit' while a press would be the right thing: the A button blinks */
  cue(){const n=this.now;return n&&n.st==='dive'&&n.dive&&Dive.cue?Dive.cue(n.dive):'';},
  /** An ordinary cast, from the throw to the last word about it. o: {water, dry, dust, what: it is this one}. Returns {k,id,mm,n,r:'kept'|'back'} for the first one that came up, or null */
  async go(s,at,o={}){const w=o.water||this.here()||WATERS[World.map.id]||{bg:'pond',bugs:[],things:[],items:[]},L=this.log();
    const still=!o.what&&(!w.bugs.length&&w.still||World.quietTo>.5&&'Nothing bites. There isn\'t one bug in here. There isn\'t one *sound*.');
    if(still){await this.play(at,Object.assign({},o,{still:true}));this.now=null;await s.read(still);return null;}
    const boil=!o.what&&!o.dry&&this.boils(at),gold=at.sh&&at.sh.w.gold,what=o.what||!boil&&!gold&&w.special&&w.special()||null;L.casts++;if(!o.what)World.spend('lure',10);   // it counts steps, and nobody walks while fishing
    if(what&&what.meet)return what.meet(s,at,what,w);
    const H=await this.down(at,Object.assign({},o,{water:w,what,dive:boil?{boil:true}:{giant:this.giant(w)}}));if(!H)return null;
    if(boil){L.fz=0;L.fzn++;L.fzb=Math.max(L.fzb,H.list.filter(q=>q.w.k==='bug').length);}
    return this.brought(s,H);},
  /** Throws it in and goes down after it. o: {water, what: who comes first, dry, dust, wet: async()=>{} (something that happens on the bank before it sinks), dive: the rest of what Dive.make takes}. Returns {list:[{w,mm,stars,clean}…],pick,yank,lost,t}, or null if nobody was on it */
  async down(at,o){if(!await this.play(at,o))return null;const n=this.now,c=World.cam;if(o.wet&&!Test.fast)await o.wet();if(this.now!==n)return null;this.float=null;
    if(Test.fast||!n.dive){const q=o.what||this.any(o.water);return q?{list:[{w:q,mm:q.k==='bug'?this.size(q.id,q.u):0,stars:1,clean:false}],pick:q.k==='bug'&&!G.caught[q.id]?0:-1,yank:'good',lost:0,t:0}:null;}
    const x=(n.x-c.x)*2,y=(n.y-c.y)*2,H=await Scenes.push('dive',{d:n.dive,at:this.over()?[GW-x,GH-y]:[x,y]});if(!H||!H.list.length)return null;if(n.want&&School.list.includes(n.want))School.drop(n.want);return H;},
  /** The crumb flies. Resolves to true when it is in the water (or down the hole), and to null when it isn't going to be */
  play(at,o={}){return new Promise(res=>{const p=World.player,x=at.x*TS+8,y=at.y*TS+9;this.now={st:'cast',t:0,d:at.d,x,y,bx:x,by:y,o,res,dry:!!o.dry,k:0,dip:0,hn:Input.hold?Input.hold.n||0:-1,ha:-.6,want:null,dive:null};const n=this.now;p.moving=false;World.path=null;UI.toasts=UI.toasts.filter(t=>t.in!=='world');   // what there was to say about the last one is old news now
    n.ring=!o.what&&!o.tap&&!n.dry&&!o.still&&!o.derby&&this.line(p.x,p.y,at.d,4).length>1;if(!n.dry&&!o.still)this.want(at.sh);if(Test.fast){this.set('done');res(true);}});},
  /** This crumb is for somebody: that one comes first */
  want(s){const n=this.now;n.want=s&&!s.gone&&School.list.includes(s)&&(s.st!=='lie'||Math.hypot(s.x-n.x,s.y-n.y)<20)?s:null;if(n.want&&s.st!=='lie')s.call=n;},
  /** The same water, the way this dive finds it. Whatever Dive.make finds in `things` and `items` lies there every other time, and whoever holds still gets it. That would be too much of a good thing: so three dives in ten have a thing you don't know yet, one in six something you know, and one in thirteen an item */
  bed(w){const L=this.log(),r=Math.random(),k=w.things.some(q=>THINGS[q[0]]&&cond(q[2])&&!L.things[q[0]])?.6:.35;return Object.assign({},w,{things:r<k?w.things:[],items:r>=k&&r<k+.15?w.items:[]});},
  /** It leaves your hand. From here on it is known who is down there, and their pictures are painted while it flies (Dive.warm) */
  fling(n){const o=n.o;this.set('cast');n.t0=0;Sfx('swing',{r:1.25,v:.7});if(o.still)return;if(!n.want&&!o.what&&!n.dry)n.want=School.at(n.x,n.y,34);
    const d=n.dive=Dive.make(Object.assign({water:this.bed(o.water),first:o.dive&&o.dive.must?null:o.what||n.want&&n.want.w||null,over:this.over()},o.dive));if(hasPerk('bite'))for(const b of d.bugs)if(b.need)b.need*=.6;},   // the bucket hat: they make up their minds sooner
  set(st){this.now.st=st;this.now.t=0;},
  end(v){const n=this.now;this.set('done');n.res(v);},
  ring(x=this.now.bx,y=this.now.by,life=26){if(this.now.dry)World.burst(x,y,'dust',4,{c:this.now.o.dust||'#e8cf98',v:.7});else World.parts.push({k:'ring',low:1,x,y,t:0,life});},   // low: it lies on the water, so whoever sits in front of it covers it
  drops(n,v=1){const q=this.now;if(q.dry)World.burst(q.bx,q.by,'dust',n,{c:q.o.dust||'#e8cf98',v});else World.burst(q.bx,q.by,'drop',n,{c:pick(['#e0f8ff','#a8e0ff']),v});},
  update(){const n=this.now,o=n.o;n.t++;n.dip*=.86;if(n.dive)Dive.warm(n.dive,7);
    // a finger counts when it comes down, and it belongs to the line until it comes up (_press), or the tap that threw would walk as well
    const h=Input.hold,k=h?h.n||0:-1;let pt=null;if(h){World._press=-1e9;if(k>n.hn){n.hn=k;pt=h;}}if(Input.tap){if(Input.tap.n===undefined)pt=Input.tap;Input.tap=null;}
    const hit=!!Input.eat('a')||!!pt,held=Input.held('a'),b=!!Input.eat('b');if(o.derby)o.derby.tick();
    switch(n.st){
      case'cast':{if(b){if(n.t0===undefined)this.end(null);else this.reel();break;}if(n.t0===undefined){n.k=0;if(n.t<8)break;if(n.ring&&held){if(n.t>=10)this.set('aim');break;}this.fling(n);break;}
        n.k=1;const q=clamp(n.t/14,0,1),[ax,ay]=this.tip();n.bx=lerp(ax,n.x,q);n.by=lerp(ay,n.y,q)-Math.sin(q*Math.PI)*(this.over()?-16:16);if(q>=1&&(n.t>44||!n.dive||!n.dive.todo||!n.dive.todo.length))this.land();break;}   // a slow phone may paint a little longer, and the float waits for it
      case'aim':this.aiming(n,held,pt,b);break;
      case'wait':if(n.t%46===0)this.ring(n.bx,n.by,34);if(n.t>150||b||hit&&n.t>8)this.reel();break;   // still water: you can see that nobody comes
      case'reel':{n.k=2;const q=clamp(n.t/12,0,1),[ax,ay]=this.tip();n.bx=lerp(n.x,ax,q);n.by=lerp(n.y,ay+5,q)-Math.sin(q*Math.PI)*6;if(q>=1)this.end(null);break;}
      case'done':if(o.derby)o.derby.pick(n,hit,pt,b);break;   // between two casts of a contest
    }},
  land(){const n=this.now;n.bx=n.x;n.by=n.y;Sfx(n.dry?'drop':'drip',{r:.8});this.ring();this.drops(4,.6);Input.buzz(8);if(n.o.still)this.set('wait');else{this.set('dive');n.res(true);}},   // 'dive': the picture is under water now (js/world/divescene.js)
  reel(){const n=this.now;n.x=n.bx;n.y=n.by;Sfx('whoosh',{r:1.4,v:.4});this.set('reel');},
  /** The ring goes from one shadow to the next with the arrows, or nearer and farther where nobody swims. Let go of A to throw. A tap throws there */
  aiming(n,held,pt,b){const p=World.player,at=c=>{n.d=p.dir=c.d;n.x=c.x*TS+8;n.y=c.y*TS+9;n.snap=c.sh||null;},go=()=>{this.want(n.snap);this.fling(n);};
    if(n.snap===undefined){n.snap=n.want;n.want=null;if(n.snap)n.snap.call=null;Sfx('tick',{r:1.2,v:.5});}
    if(b){this.end(null);return;}
    if(pt){const q=World.tileAt(pt),c=this.aim(q.x,q.y,q);if(c&&!c.path.length)at(c);go();return;}
    const s=n.snap;if(s){const c=School.list.includes(s)&&this.beside(s,p.x,p.y,n.d);if(c)at(Object.assign(c,{d:n.d,sh:s}));else n.snap=null;}   // it swims on, and the ring goes with it
    for(const d of DIRN)if(Input.pressed(d)){const c=this.beyond(n,this.over()?OPP[d]:d);if(c){at(c);Sfx('tick',{r:1.3,v:.5});}}
    if(!held)go();},
  /** From the ring to whoever swims closest in that direction, or else one tile farther along the line: {x,y,d,sh} */
  beyond(n,d){const p=World.player,[dx,dy]=DIRS[d];let b=null,k=1e9;for(const s of School.list){if(s===n.snap||s.gone||s.a<.3)continue;const ax=s.x-n.x,ay=s.y-n.y,f=ax*dx+ay*dy,q=f+(Math.abs(ax*dy)+Math.abs(ay*dx))*1.6;if(f<4||q>=k)continue;for(const e of[n.d,...DIRN]){const c=this.line(p.x,p.y,e).length&&this.beside(s,p.x,p.y,e);if(c){k=q;b=Object.assign(c,{d:e,sh:s});break;}}}
    if(b)return b;const L=this.line(p.x,p.y,n.d,4),i=L.reduce((m,[x,y],j)=>Math.hypot(x*TS+8-n.x,y*TS+9-n.y)<Math.hypot(L[m][0]*TS+8-n.x,L[m][1]*TS+9-n.y)?j:m,0);if(d!==n.d&&d!==OPP[n.d]){const l=this.line(p.x,p.y,d);return l.length?{x:l[l.length-1][0],y:l[l.length-1][1],d}:null;}const c=L[clamp(i+(d===n.d?1:-1),0,L.length-1)];return c?{x:c[0],y:c[1],d:n.d}:null;},
  float:null,say(text,c='#fff',e){this.float={text,c,t:0,e};},
  tip(){const n=this.now,p=World.player,o=this.over(),[x,y]=Chars.rodTip(o?OPP[n.d]:n.d,n.k,0);return o?[p.px+8-x,p.py-3-y]:[p.px+8+x,p.py+15+y];},
  /** For Way Up High when it hangs over (chapters/ch04.js puts the real ones in): is it over now, and draw something upright all the same */
  over:()=>false,turn:(x,y,f)=>f(),
  /** The way out, in the corner: {x,y,w,h} on the screen */
  STOP:{x:396,y:8,w:76,h:42},
  onStop(q){const b=this.STOP;return q.x>=b.x-4&&q.y<=b.y+b.h+4&&q.y>=0;},
  stopButton(on,k=0,text='Stop'){const b=this.STOP;cutRect(b.x,b.y,b.w,b.h,'#12141f',6);cutRect(b.x+2,b.y+2,b.w-4,b.h-4,on?'#8a5a30':'#35405c',5);if(Input.mode==='touch')T(text,b.x+b.w/2,b.y+28,20,'#fff','center');else UI.hint(b.x+Math.min(8,(b.w-24-textW(text,18))/2),b.y+21,'b',text);},

  // ── what came up ──
  /** Everybody who came up goes into the book: how many, how big, how well. Every kind can have three stars: one for coming up, one for a clean grab (the crumb hung still, right in front of it), one for a yank in the gold */
  book(H){const L=this.log();L.dives++;L.maps[World.map.id]=(L.maps[World.map.id]||0)+1;if(H.yank==='gold'){L.row++;if(L.row===5||L.row%10===0)this.wish=true;}else if(!H.yank)L.row>>=1;   // a yank in the gold makes the row longer, any other yank keeps it. If the string had to come in by itself, half of it is gone
    for(const q of H.list){const w=q.w;if(w.k!=='bug')continue;const g=L.got[w.id]||(L.got[w.id]={n:0,best:0});g.n++;g.best=Math.max(g.best||0,q.mm);g.s=Math.max(g.s||0,q.stars||1);markSeen(w.id);}dexSync();},
  /** And after an ordinary cast: one of them goes home with you, the others go back in. What you found goes into the bag. A thing you never had before gets a page of its own, everything else was on the card */
  async brought(s,H){const L=this.log(),W=World,p=W.player,B=H.list.filter(q=>q.w.k==='bug'),q=H.list[H.pick],f=H.list[0];this.book(H);this.now=null;
    L.fz+=Math.min(3,Math.ceil(B.length/2));L.jar+=this.pay(B.filter(b=>b!==q));W.burst(p.px+8,p.py+4,'drop',8,{c:'#e0f8ff'});if(q)await this.keep(s,q.w,q.mm);
    for(const{w}of H.list)if(w.k==='item'){if(Reveal.isNew(w.id))await s.give(w.id,w.n,{text:`Something was down there! You got ${w.n>1?w.n+'× ':''}*${ITEMS[w.id].name}*!`});else addItem(w.id,w.n);}
      else if(w.k==='thing')await this.found(s,w.id);
    return{k:f.w.k,id:f.w.id,mm:f.mm,n:H.list.length,r:q?'kept':'back'};},
  /** Coins for everybody who goes back in: two for every centimeter, 40 at most. So a long one is worth the wait */
  pay:L=>Math.min(40,Math.ceil(L.reduce((n,q)=>n+q.mm,0)/5)),
  /** This one comes along, the way a present does: no fight, and no net. What it has to say was on the card. A giant stays one (b.giant: how large it was, in mm). The first time there is no room left, there is a box about the hotel, but not for somebody who already keeps bugs there */
  async keep(s,w,mm){const b=newBug(w.id,w.lv,{gold:w.gold,met:World.map.name}),nm=(w.gold?'GOLDEN ':'')+BUGS[w.id].name;if(w.giant)b.giant=mm||this.size(w.id,w.u);G.stats.catches++;const box=gainBug(b)==='box';if(!World.follower)World.spawnFollower();Sfx('caught');
    const first=box&&!flag('fi_full');if(box)setFlag('fi_full');if(first&&G.box.length<2){await Dialog.say(null,S.FULL.replace('It ',`*${nm}* `),{pic:'bug:'+w.id+(w.gold?':gold':'')});}
    else UI.toast(`${nm} ${box?'took a room at the BUG HOTEL.':'joined your team.'}`,{in:'world',life:110,color:'#2c5a7a'});return b;},
  async found(s,id){const L=this.log(),t=THINGS[id],m=L.things[id]=(L.things[id]||0)+1;
    if(m>(t.tales||1)){if(t.keeps)t.keeps(t=>UI.toast(t,{in:'world',life:110,color:'#2c5a7a'}));return;}
    const P=[].concat((typeof t.text==='function'?t.text(m):t.text)||'');P[0]=`*${t.name}!* ${P[0]}`;await Dialog.say(null,P,{big:{item:'thing_'+id,nw:m===1}});if(t.money)await s.money(t.money);if(t.item&&m===1)await s.give(...[].concat(t.item));if(t.then)await t.then(s,m);},
  star(x,y,r,c,e){X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;X.lineTo(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q));}X.closePath();X.fillStyle=c;X.fill();X.lineWidth=2;X.strokeStyle=e;X.stroke();},

  // ── drawing, in world pixels ──
  /** The person with the rod, in place of the usual picture. True if it was drawn */
  drawPlayer(e){const n=this.now;if(!n||n.st==='done')return false;Chars.rod(X,e.sprite,e.px+8,e.py+15,this.over()?OPP[n.d]:n.d,n.k,{gear:World.kind(e.x,e.y)==='shallow'?World.waders():undefined});return true;},
  drawUnder(){School.draw();},
  drawOver(){const n=this.now;if(!n||n.st==='done')return;
    if(n.st==='aim'){const s=2+Math.sin(World.t*.2),on=!!n.snap,[ax,ay]=this.tip();X.strokeStyle='rgba(255,255,255,.55)';X.lineWidth=1;X.setLineDash([2,3]);X.lineDashOffset=-World.t*.3;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo((ax+n.x)/2,(ay+n.y)/2-14,n.x,n.y);X.stroke();X.setLineDash([]);for(const[c,w]of[['#12203a',3],[on?'#ffe050':'#fff',1.5]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.ellipse(n.x,n.y,6+s,3.4+s*.6,0,0,7);X.stroke();}return;}
    if(n.st==='cast'&&n.t0===undefined)return;const[ax,ay]=this.tip(),y0=n.by-3+Math.sin(World.t*.08)*.6;X.strokeStyle='rgba(255,255,255,.85)';X.lineWidth=.7;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo((ax+n.bx)/2,(ay+y0)/2+7,n.bx,y0);X.stroke();
    const x=Math.round(n.bx*2)/2,y=Math.round(y0*2)/2;this.turn(x,y,()=>{X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,5);X.fillStyle='#e8402c';X.fillRect(x-2,y-1.5,4,2);X.fillStyle='#201018';X.fillRect(x-1,y-1,1,1);X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);});},   // the float: a cork, painted like a ladybug
  /** On top of everything: the words over your head, and how well it is going */
  hud(){this.turn(GW/2,GH/2,()=>{this.words();const n=this.now;if(!n||Dialog.active)return;if(n.o.derby)n.o.derby.hud();else if(n.st==='cast'||n.st==='aim')this.rowHud();});},
  /** What just happened, over your head: above the weather and the night, and never off the edge of the picture */
  words(){const f=this.float;if(!f)return;if(++f.t>76){this.float=null;return;}const p=f.e||World.player,c=World.cam,o=this.over(),x=(p.px+8-c.x)*2,y=(p.py+6-c.y)*2+(f.e?112:0),w=textW(f.text,22,'bold')/2+10,u=o?GW-x:x,v=Math.max(Opts.help&&QUESTS[G.quest]&&!World.banner?60:26,(o?GH-y:y)-56-Math.min(20,f.t));   // not over the goal
    X.save();X.globalAlpha=clamp((76-f.t)/16,0,1);TO(f.text,clamp(u,w,GW-w),v,22,f.c,'center','bold');X.restore();},
  /** Three yanks in the gold in a row, or more */
  rowHud(){const r=this.log().row;if(r<3||World.banner||UI.toasts.length)return;const t='×'+r,w=50+textW(t,22,'bold');cutRect(8,8,w,34,'#12141f',6);cutRect(10,10,w-4,30,'#1d3a56',5);this.star(27,25,10,'#f8c830','#7a4a08');T(t,42,33,22,'#ffe890','left','bold');},
};
/** The reel on the pad of a phone: it turns with the thumb, it glows while there is a line in the water, and a pale thumb goes around until yours does (Dive.helps) */
const Pull={
  pad(el){const n=Fish.now,d=n&&n.st==='dive'&&n.dive,s=Input.crank.on&&d?'w':'';if(el.dataset.s!==s)el.dataset.s=s;if(n&&n.ha!==this._ha){this._ha=n.ha;el.style.setProperty('--a',n.ha.toFixed(2)+'rad');}const g=!!(s&&d.ghost);if(g)el.style.setProperty('--g',(d.t/50%1).toFixed(3)+'turn');if(g!==this._g){this._g=g;el.classList.toggle('ghost',g);}}};
/** A cast inside a story: one bug, nobody else, and nothing can go wrong. The player must be standing at the water. Returns what Fish.down gives back, already in the log, or null. What happens to the bug is up to the story: nobody has it yet.
 *  o:{what:Fish.bug('diver',9), d:'left' (default: where they look), must:true (cast again until it works), again:async s=>{} (what somebody says before that), dive:{…} (more for Dive.make: tell, teller), dry, dust, water, at:{x,y,d}} */
S.fish=async function(o={}){const p=World.player,m=World.map,d=o.d||(o.at&&o.at.d)||p.dir;p.dir=d;const l=o.at?[[o.at.x,o.at.y]]:Fish.line(p.x,p.y,d);if(!l.length){console.warn('no water to fish in at',World.map.id,p.x,p.y,d);return null;}const[x,y]=l[l.length-1],w=o.water||Fish.here()||WATERS[m.id];
  for(;;){let H=null;try{H=await Fish.down({x,y,d},{what:o.what,water:w,dry:o.dry,dust:o.dust,dive:Object.assign({must:o.what,alone:true,easy:true,card:false},o.dive)});}finally{Fish.now=null;}if(H&&o.must&&o.what&&!H.list.some(q=>q.w===o.what))H=null;   // somebody else came up, but not this one
    if(H)Fish.book(H);if(H||!o.must||World.map!==m)return H;await S.wait(12);if(o.again)await o.again(S);p.dir=d;}};
