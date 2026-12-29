'use strict';
// ─────────────────────────────────────────────────────────────
// fishing.js — crumb fishing. A stick, a string and a cookie crumb: no hook. Bugs grab the crumb and won't let go.
//   defWater('murkypond',{…})   what lives in the water of a map (data in chapters/fishing.js)
//   defThing('boot',{…})        what else comes out of it
//   Fish.spot()                 the water you are facing, if you could cast there now
//   Fish.cast()                 what A does there. A tap on water walks to the bank first (Fish.aim)
//   await s.fish({…})           a cast in a story. See docs/ENGINE.md
// Who swims where is world/fishschool.js, the pull is world/fishfight.js, the contest is chapters/fishing_derby.js.
// One cast: throw (keep A down to choose who), turn the reel to wiggle the crumb, wait for the big splash, strike, wind it in, and a card with what it was.
// Everything counts frames. The pad, the arrows, the stick or a finger on the picture turn the reel (Input.crank), and it belongs to the line from the splash of the crumb until the thumb has come to rest.
// ─────────────────────────────────────────────────────────────
const WATERS={},THINGS={};
/** defWater(mapId,{lv:[min,max],bugs:[[species,weight,if,[min,max]]],things:[[id,weight,if]],items:[[item,weight,n]],bg,if,dry,special:()=>what|null,still:'why nothing bites'})
 *  `dry` is for holes in sand (place ['fi_hole',x,y]); a water without bugs but with `still` says so. `big:4` = you are tiny here: everything is huge. */
function defWater(id,d){WATERS[id]=Object.assign({id,lv:[5,7],bugs:[],things:[],items:[],bg:'pond'},d);}
/** defThing('boot',{name:'LEFT BOOT',art(p){…24×24…},text:'What you think of it.',money,item,then:async s=>{}}): counted in the fishing log, never in the bag */
function defThing(id,d){THINGS[id]=Object.assign({id},d);if(d.art)defItemArt('thing_'+id,d.art);}
/** What a bug looks like it is doing with the crumb: defGrab('waterscorpion','has the crumb in both arms') */
const GRABS={};
DEX_EXTRA.push({ids:WATER_BUGS,when:()=>!!G&&(hasItem('crumbrod')||WATER_BUGS.some(id=>G.seen[id]))});

const NO_CRANK={q:0,v:0,s:1,lean:null,held:false,still:99};
const Fish={
  now:null,
  has:()=>hasItem('crumbrod'),
  /** row: catches in a row · line: the last ten of them · pulls: bugs pulled out · fz: the frenzy meter, fzn: how many there were, fzb: the best one · jar: coins at Miss Plunk's · small: small ones since something bigger came */
  log(){const f=G.fish||(G.fish=freshState().fish);for(const k of['got','things','maps'])if(!f[k])f[k]={};for(const k of['casts','row','pulls','fz','fzn','fzb','jar','small'])f[k]=f[k]||0;if(!Array.isArray(f.line))f.line=[];return f;},
  /** Different bugs you have had on the line */
  kinds(){return Object.keys(this.log().got).length;},
  /** Stars, three at most for each kind */
  stars(){return Object.values(this.log().got).reduce((n,g)=>n+(g.s||0),0);},
  way:id=>FIGHTS[id]||{},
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
    const T=World.t,m=this._mark,q=m&&m.s;if(q&&m.d===d&&m.x===p.x&&m.y===p.y&&School.list.includes(q)&&!q.held&&q.st!=='flee'&&(T-m.t<30||q.a>=.3&&q.st!=='lie'&&(q.w.gold||!School.list.some(s=>s.w.gold)))){const b=this.beside(q,p.x,p.y,d);if(b)return Object.assign(out,b,{sh:q});}   // the ring stays on the same one while you can reach it, or it would jump just before you press. Only a golden one takes it away, and a glint gives it up
    let best=null,k=1e9;for(const s of School.list){if(s.held||s.st==='flee'||s.a<.3)continue;const b=this.beside(s,p.x,p.y,d);if(!b)continue;const q=Math.hypot(s.x-p.x*TS-8,s.y-p.y*TS-9)-(s.w.gold?200:0)-(s.keen?60:0)+(s.st==='lie'?25:0);if(q<k){k=q;best=[s,b];}}
    this._mark={d,x:p.x,y:p.y,t:T,s:best&&best[0]};return best?Object.assign(out,best[1],{sh:best[0]}):out;},
  /** A tap on water. Somebody swimming within a fingertip of it is meant. If you can reach it from where you are, you only turn; otherwise you walk to the closest bank with that water straight ahead, and it waits for you. {path,x,y,d,sh: who you tapped}.
   *  Banks from where the crumb lands on that very tile come first, then those it only flies toward. For somebody swimming you don't run around the whole pond: if the bank is more than twelve steps away, you throw from here and it swims over (Fish.wants), and more than twenty is too far (null).
   *  pt: the tile with its exact pixels (World.tileAt) */
  aim(x,y,pt){if(!this.has()||!this.here())return null;const W=World,p=W.player,s=pt&&pt.px!==undefined&&School.on()?School.at(pt.px,pt.py,22,{tap:true}):null;if(s){x=Math.floor(s.x/TS);y=Math.floor(s.y/TS);}if(!this.wet(x,y))return null;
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
  under(q){return this.has()&&this.here()&&School.on()&&this.wet(q.x,q.y)?School.at(q.px,q.py,22,{tap:true}):null;},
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
  /** As big as they get, or nearly */
  crown(id,mm){const[a,b]=this.range(id);return mm>=a+(b-a)*.97;},
  row(){return Math.min(10,this.log().row||0);},
  /** A cast with the choice already made (a hole in the sand, a story): something special first */
  what(w=this.here()){return w.special&&w.special()||this.any(w);},
  /** Somebody who lives in this water, or something that lies in it */
  any(w=this.here()){const L=this.log(),first=!L.casts,r=Math.random(),un=o=>o.filter(q=>cond(q[2])),th=w.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L.things[q[0]])).map(q=>[q[0],q[1]*(L.things[q[0]]?.5:1)]),it=w.items;   // what you know already lies there less often
    const bugs=un(w.bugs).filter(q=>BUGS[q[0]]);
    if(!first&&bugs.length){if(th.length&&r<.13)return{k:'thing',id:wpick(th)};if(it.length&&r<.2){const i=wpick(it.map(q=>[q,q[1]]));return{k:'item',id:i[0],n:i[2]||1};}}
    if(!bugs.length)return th.length?{k:'thing',id:wpick(th)}:null;
    if(this.wish){const q=bugs.filter(q=>!L.got[q[0]]).sort((a,b)=>a[1]-b[1])[0];this.wish=false;if(q){const lv=q[3]||w.lv;return this.bug(q[0],rint(lv[0],lv[1]),w.big?{big:true,need:w.big}:{});}}
    const rare=1+this.row()*.09,q=wpick(bugs.map(q=>[q,q[1]*(q[1]<3?rare:1)*(G.caught[q[0]]?1:1.6)])),lv=q[3]||w.lv;   // somebody new is a bit more curious than somebody you know
    return this.bug(q[0],rint(lv[0],lv[1]),w.big?{big:true,need:w.big}:{});},
  wish:false,   // the next one is somebody you have not met, the rarest first
  /** How likely a golden one is. Everything that helps adds up, but it stays something special: never more than one in six */
  goldOdds(){return Math.min(1/6,(G.lure>0?1/14:1/70)*(hasPerk('golden')?2:1)*(hasItem('goldcrumb')?2:1)*(1+this.row()*.15));},
  bug(id,lv,o={}){return Object.assign({k:'bug',id,lv,u:Math.min(1.12,(Math.random()+Math.random())/2+(chance(.06)?.3:0)+this.row()*.02),gold:chance(this.goldOdds())},o);},
  heavy(w){return w.k!=='bug'?w.k==='thing'&&!!THINGS[w.id].heavy:w.gold||w.u>.86||(BUGS[w.id].rare||0)>1||w.big;},
  /** Somebody bigger who swims after a small one. About one small one in ten, and never more than fifteen without */
  bigger(n){const w=n.what,o=n.o,L=this.log(),W=School.on();if(!W||!n.open||w.k!=='bug'||w.gold||w.big||w.u>.5||L.pulls<5)return null;if(!chance(.1)&&++L.small<15)return null;L.small=0;
    const B=W.bugs.filter(q=>cond(q[2])&&BUGS[q[0]]),q=wpick(B.map(q=>[q,this.range(q[0])[1]*Math.sqrt(q[1])])),lv=q[3]||W.lv;return this.bug(q[0],lv[1],{u:rnd(.97,1.12),gold:false,giant:true});},

  // ── one cast ──
  /** Somewhere else all of a sudden: the line is gone, and whoever is waiting for this cast gets null (or the script would wait forever). */
  leave(){const n=this.now;this.now=this.float=null;if(n){n.res(null);if(n.cres)n.cres(0);}},
  cast(at=this.spot(),o={}){const W=World,p=W.player,m=W.map;if(!at||this.now||!at.tap&&W.t-this.last<6)return false;const[x,y]=[p.x,p.y];this.goTo=null;
    if(at.sh&&School.list.includes(at.sh))for(const d of[at.d,...DIRN]){const b=this.line(x,y,d).length&&this.beside(at.sh,x,y,d);if(b){at=Object.assign({},at,b,{d});break;}}   // it swam on while you walked
    p.dir=at.d;Script.run(async s=>{let r=null;try{const hot=this.boils(at),deep=hot&&this.deep(this.here(),o||{});if(deep){const L=this.log();L.fz=0;L.fzn++;}r=await(hot&&!deep?this.frenzy(s,at):this.go(s,at,Object.assign({tap:at.tap,mine:true,boil:deep},o)));}finally{this.now=null;this.last=W.t;if(W.map===m&&p.x===x&&p.y===y){p.dir=at.d;if(!r&&this.goTo)W.tapTo(this.goTo);}}});return true;},   // back to the water afterwards, so the next cast is one press away
  last:-99,goTo:null,   // where you tapped while the line was in (sh: on whom, and it waits): you reel in, and go there
  /** What A does while the line is in the water, for the word under the button on a phone */
  label(){const n=this.now;return!n?'':n.st==='aim'?'Throw':this.cue()==='hit'?'NOW!':n.st==='card'?n.what.k!=='bug'?'OK':n.sel?'Catch it':'Put it back':'';},
  /** What the hands should be doing: 'hit' (a fresh press), 'turn', a side of the picture to lean to ('up', 'down', 'left', 'right'), or '' (wait). On 'hit' the A button on a phone blinks (Touch.sync) */
  cue(){const n=this.now;return!n||Dialog.active?'':n.st==='bite'?'hit':n.st==='pull'?Pull.cue(n):'';},
  /** From the throw to the last word about it. Returns {k,id,r} for what came out, or null. */
  async go(s,at,o={}){const w=o.water||this.here()||WATERS[World.map.id]||{bg:'pond',bugs:[],things:[],items:[]},L=this.log();
    const still=!o.what&&(!w.bugs.length&&w.still||World.quietTo>.5&&'Nothing bites. There isn\'t one bug in here. There isn\'t one *sound*.');
    if(still){await this.play(at,null,Object.assign({still:true},o));await s.read(still);return null;}
    const open=!o.what&&!o.water&&!!School.on(),sp=!o.what&&w.special&&w.special(),deep=this.deep(w,o)&&!sp,what=o.what||sp||(open||deep?null:this.any(w));if(!o.derby)L.casts++;if(!o.what&&!o.derby&&G.lure>0&&!(G.lure=Math.max(0,G.lure-10)))UI.toast('The sugar water is all gone.');   // it counts steps, and nobody walks while fishing
    if(deep){const ok=await this.play(at,null,Object.assign({dive:w},o));return ok?this.brought(s,await this.dive(w,o),w,o):null;}
    if(!await this.play(at,what,o))return null;const got=this.now.what;L.maps[World.map.id]=(L.maps[World.map.id]||0)+1;return this.landed(s,got,w,o);},
  play(at,what,o){return new Promise(res=>{const p=World.player,[tx,ty]=[at.x*TS+8,at.y*TS+9],slow=hasPerk('bite')?.5:1,new_=this.kinds()<1,q=o.quick||new_,h=Input.hold?Input.hold.n||0:-1,stay=o.rush&&o.rush.in;
    this.now={st:'cast',t:0,d:at.d,x:tx,y:ty,bx:tx,by:ty,what,o,res,dry:!!o.dry,k:0,dip:0,open:!what&&!o.still&&!!School.on(),sh:null,a:rnd(Math.PI*2),early:0,wig:0,wt:-99,wq:0,fast:0,hn:h,td:h,hd:0,want:null,ha:-.6,
      wait:Math.round((o.rush?4:rint(q?18:26,q?30:o.dry?72:54))*slow),min:Math.round(rint(12,30)*slow),max:Math.round(rint(36,58)*slow),nib:0};
    const n=this.now;n.ring=!o.what&&!o.rush&&!o.tap&&!n.dry&&!o.still&&this.line(p.x,p.y,at.d,4).length>1;p.moving=false;World.path=null;
    if(n.open)this.want(at.sh);
    if(stay){Object.assign(n,stay);this.bite(n);}   // the frenzy: the crumb is still in the water
    if(Test.fast){if(!n.what)n.what=o.still?null:this.any();this.set('done');res('ok');}else if(o.dive){n.dive=Dive.make({water:o.dive,first:(n.want=n.want||School.at(n.x,n.y,34)||null)?n.want.w:null,giant:o.boil?null:this.giant(o.dive),boil:o.boil});}});},
  /** This crumb is for somebody. It gets the first chance: only if it's gone, or can't get there, does anybody else take it */
  want(s){const n=this.now;n.want=s&&!s.held&&!s.gone&&School.list.includes(s)&&(s.st!=='lie'||Math.hypot(s.x-n.x,s.y-n.y)<20)?s:null;if(n.want&&s.st!=='lie')s.call=n;},
  /** 1: it can come now, 0: it's there, but too far off or something is in the way, -1: gone */
  wants(s){const n=this.now;return s.held||s.gone||s.st==='flee'||!School.list.includes(s)?-1:Math.hypot(s.x-n.x,s.y-n.y)<100&&School.open(s.x,s.y,n.x,n.y)?1:0;},
  set(st){this.now.st=st;this.now.t=0;},
  end(v){const n=this.now;this.set('done');n.res(v);},
  ring(x=this.now.bx,y=this.now.by,life=26){if(this.now.dry)World.burst(x,y,'dust',4,{c:this.now.o.dust||'#e8cf98',v:.7});else World.parts.push({k:'ring',low:1,x,y,t:0,life});},   // low: it lies on the water, so whoever sits in front of it covers it
  drops(n,v=1){const q=this.now;if(q.dry)World.burst(q.bx,q.by,'dust',n,{c:q.o.dust||'#e8cf98',v});else World.burst(q.bx,q.by,'drop',n,{c:pick(['#e0f8ff','#a8e0ff']),v});},
  /** Where a finger came down: at the crumb, on other water, or on dry land */
  where(pt){const n=this.now,W=World,q=W.tileAt(pt);if(Math.hypot(q.px-n.bx,q.py-n.by)<26)return'here';if(n.o.derby&&n.o.derby.who(q))return'water';if(this.wet(q.x,q.y))return n.o.what||n.o.derby&&!this.beside({x:q.px,y:q.py,st:'lie'},W.player.x,W.player.y,n.d)?'here':'water';return q.x===W.player.x&&q.y===W.player.y||KIND[W.kind(q.x,q.y)]&&KIND[W.kind(q.x,q.y)].liquid?'here':'ground';},
  /** While these go on, turning belongs to the line and not to your feet */
  winds(n){return n.st==='wait'||n.st==='come'||n.st==='near'||n.st==='bite'||n.st==='pull'||!!n.o.rush&&(n.st==='up'||n.st==='done');},
  update(){const n=this.now,W=World,p=W.player,o=n.o;n.t++;if(n.dive)Dive.warm(n.dive);n.dip*=.86;if(n.eye>0)n.eye--;Reel.slide(n);const on=this.winds(n);if(on)Input.crank.grab();const C=on?Input.crank.read():NO_CRANK;Input.crank.mid=n.reel?{x:n.reel[0],y:n.reel[1]}:null;
    // Until the splash a finger may be there to turn the reel, so it counts as a tap when it goes up again, soon and in the same place. After that it counts when it comes down. It belongs to the line until it comes up (_press), or the tap that closes the card would walk or cast as well
    // A second finger can tap while the first one turns: every touch has a number (hn: the last one that came down, td: the last one that has counted already)
    const h=Input.hold,k=h?h.n||0:-1,down=k>n.hn,late=n.st==='wait'||n.st==='come'||n.st==='near',T=Input.tap;let pt=null;if(h){W._press=-1e9;n.hd=down?0:n.hd+1;}if(down){n.hn=k;if(!late){pt=h;n.td=k;}}if(T){if(T.n===undefined||T.n!==n.td&&(!late||n.hd<=14))pt=T;Input.tap=null;}
    const own=!!Input.eat('a'),hit=own||!!pt,held=Input.held('a'),b=Input.eat('b');this.lull=own?0:Math.min(999,this.lull+1);if(o.derby)o.derby.tick();
    if(o.rush){if(!o.rush.calm)o.rush.left--;if(n.st!=='cast'&&n.st!=='reel')Pull.spin(n,hit,held,C);if(n.st!=='done'&&(b||pt&&this.onStop(pt))){o.rush.quit=true;Sfx('tick');World.player.emote=null;if(n.st==='cast'||n.st==='pull')this.reel();return;}}   // it asks first (frenzy)
    /** Before the splash: B or a tap on the ground (not in the first lesson, and not in a contest) takes the line out, a tap on other water puts it there. True if that happened */
    const off=()=>{if(pt&&!o.still&&!o.rush){const w=this.where(pt);if(w!=='here'&&!((o.derby||o.teach)&&w==='ground')){const q=this.goTo=W.tileAt(pt);q.cast=w==='water';q.sh=o.derby?o.derby.who(q):this.under(q);if(q.sh)q.sh.hail=o.derby?16:40;this.reel();return true;}}if(b||o.still&&hit&&n.t>8){this.reel();return true;}return false;};
    /** How many quarter turns went by. Each one pulls the crumb a little closer */
    const quarters=()=>{n.wq+=C.q;let k=0;while(n.wq>=.25){n.wq-=.25;k++;}return k;};
    switch(n.st){
      case'cast':{if(b){if(n.t0===undefined)this.end(null);else this.reel();break;}if(n.t0===undefined){n.k=0;if(n.t<8)break;if(n.ring&&held){if(n.t<10)break;this.set('aim');break;}n.t0=n.t;Sfx('swing',{r:1.25,v:.7});break;}
        n.k=1;const k=clamp((n.t-n.t0)/14,0,1),[ax,ay]=this.tip();n.bx=lerp(ax,n.x,k);n.by=lerp(ay,n.y,k)-Math.sin(k*Math.PI)*(this.over()?-16:16);if(k>=1)this.land();break;}
      case'aim':this.aiming(n,held,pt,b);break;
      case'wait':if(off())break;if(hit&&!o.still)this.hop();for(let k=quarters();k-->0&&n.st==='wait';)this.hop(true);if(n.st!=='wait')break;if(o.still){if(n.t>150)this.reel();else if(n.t%46===0)this.ring(n.bx,n.by,34);break;}
        if(!n.open){if(n.t>=n.wait){if(n.what)this.take(n.sh||this.guest(n.what));else this.reel();break;}}
        else if(n.t>=8){const q=n.want,k=q?this.wants(q):-1;if(k>0){this.take(q);break;}if(q&&(k<0||n.t>n.min+50))n.want=q.call=null;if(n.want||n.t<n.min)break;
          const s=School.at(n.x,n.y,30+Math.min(70,n.t)*.35+(n.wig&&26+n.wig*24),{bugs:true,water:true});if(s){this.take(s);break;}if(n.t>n.max){const q=this.newcomer();if(q)this.take(q);else this.reel();break;}}
        if(n.t%46===0)this.ring(n.bx,n.by,34);break;
      case'come':{const s=n.sh;if(off())break;if(hit)this.hop();for(let k=quarters();k-->0&&n.st==='come';)this.hop(true);if(n.st!=='come')break;const dx=n.x-s.x,dy=n.y+4-s.y,r=Math.hypot(dx,dy),v=(s.keen?1.9:1.5)*(n.fast>0?1.5:1)*(n.what.big&&n.what.need>9?.75:1)*Math.min(1,n.t/10);if(n.fast>0)n.fast--;s.t++;s.a=Math.min(1,s.a+.04);s.dip*=.9;if(Math.abs(dx)>1)s.left=dx<0;
        if(r<=Math.max(v,7)){this.set('near');n.gap=rint(16,30);break;}s.x+=dx/r*v-dy/r*Math.sin(n.t*.13)*.5;s.y+=dy/r*v+dx/r*Math.sin(n.t*.13)*.4;if(n.t>420){s.x=n.x;s.y=n.y+4;}break;}
      case'near':{const s=n.sh,lie=n.what.k!=='bug';if(b){this.reel();break;}
        if(hit&&!lie){if(!n.nib&&n.gap-n.t<=8){this.set('bite');this.strike(true);break;}if(!n.early){n.early++;n.back=n.t;n.gap=n.t+rint(42,54);Sfx('drop',{v:.5});this.ring();}}   // too soon: it backs off, once, and comes again
        for(let k=quarters();k-->0;){n.gap=Math.max(n.t+6,n.gap-6);n.dip=-1.5;this.ring(n.bx,n.by,18);Sfx('reel',{r:1.2,v:.6});}
        if(!lie){const k=n.back!==undefined?Math.max(0,1-Math.abs((n.t-n.back)/20-1)):0;s.t++;s.x=n.x+(s.left?1:-1)*(5+k*13)+Math.sin(n.t*.07+n.a)*1.6;s.y=n.y+4+Math.cos(n.t*.05+n.a);s.a=1;}
        if(n.t>=n.gap){if(n.nib>0){n.nib--;n.dip=3.4;Sfx('tick',{r:.8,must:1});this.ring(n.bx,n.by,18);if(!lie)s.x=n.x+(s.left?2:-2);n.gap=n.t+rint(16,30);}else{this.set('bite');n.roll=C.v>.3;n.wq=0;n.dip=0;Sfx('spot');this.drops(9);this.ring();Input.buzz(45);p.emote={k:'!',t:70};if(lie)this.say(n.dry?'There\'s something in there!':'It\'s caught on something!');}}break;}
      case'bite':{const easy=this.log().pulls<8||n.what.k!=='bug',win=!Opts.timing||o.teach||o.must?1e9:(easy?100:n.what.big&&n.what.need>9?48:this.heavy(n.what)?54:62)*(hasPerk('bite')?1.3:1);if(n.t%9===1)this.ring(n.x+rnd(-3,3),n.y+rnd(-2,2),16);if(n.t%90===0){Sfx('spot',{v:.6});this.drops(7);p.emote={k:'!',t:70};}
        // a press, a tap or an eighth of a turn. A thumb that was rolling already does it by itself, but nobody would call that quick
        if(n.roll&&C.still>3){n.roll=false;n.wq=0;}else if(!n.roll)n.wq+=C.q;
        if(hit||(held||!Opts.timing&&C.held)&&n.t>20)this.strike(hit);else if(n.roll?n.t>=12:n.wq>=.125)this.strike(!n.roll);else if(b&&n.t>10){p.emote=null;this.reel();}else if(n.t>win)this.lose('Too late! It ate the crumb.');break;}
      case'pull':{const f=n.f;if(f.rush){this.boiling(n);break;}if(o.tell&&f.turned<1){if(!this.float)this.say(o.tell,'#fff',W.ent(o.teller));this.float.t=Math.min(this.float.t,20);}const r=Pull.frame(n,own||!!pt&&Pull.tap(n,pt),held,C);n.bh=Input.held('b')?(n.bh||0)+1:0;if(b&&C.still>120)n.bh=99;
        if(r==='snap'){Sfx('fray',{r:.7});this.lose('Snap!');break;}if(r==='eaten'){this.lose('It ate the whole crumb!');break;}if(n.bh>(o.derby?8:30)){n.bh=0;if(o.derby)o.derby.bh=-1;this.lose(n.what.k==='bug'?'It swam off with the crumb.':'It sank again.');break;}
        Pull.pose(n);
        const B=n.big;if(B&&f.p>.3){if(!B.in){B.in=true;const a=Math.atan2(n.y-p.py-9,n.x-p.px-8);B.x=n.x+Math.cos(a)*40;B.y=n.y+Math.sin(a)*32;Sfx('rumble',{v:.6});}B.a=Math.min(1,B.a+.02);B.t++;B.left=B.x>n.bx;B.x+=(n.bx+(B.left?24:-24)-B.x)*.03;B.y+=(n.by+7-B.y)*.03;}
        if(r==='up')this.up();break;}
      case'up':{const T=o.rush?clamp(Math.round(21-(o.rush.v||0)*3.2),9,18):o.derby?24:26,k=clamp(n.t/T,0,1),v=this.over();n.lx=lerp(n.ux,p.px+8,k);n.ly=lerp(n.uy,v?p.py+27:p.py-15,k)-Math.sin(k*Math.PI)*(v?-22:22)*(n.high?1.6:1);if(k>=1){p.dir=v?'up':'down';if(!o.rush)this.float=null;W.burst(p.px+8,v?p.py+31:p.py-19,n.what.gold||n.st3?'star':'spark',n.what.gold?16:n.st3?12:8);this.end('ok');}break;}
      case'lost':n.k=1;if(n.sh&&!n.open)n.sh.a=Math.max(0,1-n.t/20);if(n.t>=26)this.reel();break;
      case'reel':{n.k=2;const k=clamp(n.t/12,0,1),[ax,ay]=this.tip();n.bx=lerp(n.x,ax,k);n.by=lerp(n.y,ay+5,k)-Math.sin(k*Math.PI)*6;if(k>=1)this.end(null);break;}
      case'card':this.cardKeys(n,hit,pt,b);break;
      case'dive':break;   // the picture is under water (js/world/divescene.js)
      case'done':if(o.derby)o.derby.pick(n,hit,pt,b);break;   // between two casts of a contest
    }},
  land(){const n=this.now;n.bx=n.x;n.by=n.y;Sfx(n.dry?'drop':'drip',{r:.8});this.ring();this.drops(4,.6);Input.buzz(8);n.reel=n.reel||Reel.place(n);if(n.o.rush){this.bite(n);return;}if(n.o.dive){this.set('dive');n.res('ok');return;}this.set('wait');if(n.open){const s=n.want||School.at(n.x,n.y,15);if(s&&s.st==='lie')this.take(s);}},
  /** The ring goes from one shadow to the next with the arrows, or nearer and farther where nobody swims. Let go of A to throw. A tap throws there */
  aiming(n,held,pt,b){const p=World.player,at=c=>{n.d=p.dir=c.d;n.x=c.x*TS+8;n.y=c.y*TS+9;n.snap=c.sh||null;},go=()=>{this.set('cast');this.want(n.snap);n.t0=0;Sfx('swing',{r:1.25,v:.7});};
    if(n.snap===undefined){n.snap=n.want;n.want=null;if(n.snap)n.snap.call=null;Sfx('tick',{r:1.2,v:.5});}
    if(b){this.end(null);return;}
    if(pt){const q=World.tileAt(pt),c=this.aim(q.x,q.y,q);if(c&&!c.path.length)at(c);go();return;}
    const s=n.snap;if(s){const c=!s.held&&s.st!=='flee'&&School.list.includes(s)&&this.beside(s,p.x,p.y,n.d);if(c)at(Object.assign(c,{d:n.d,sh:s}));else n.snap=null;}   // it swims on, and the ring goes with it
    for(const d of DIRN)if(Input.pressed(d)){const c=this.beyond(n,this.over()?OPP[d]:d);if(c){at(c);Sfx('tick',{r:1.3,v:.5});}}
    if(!held)go();},
  /** From the ring to whoever swims closest in that direction, or else one tile farther along the line: {x,y,d,sh} */
  beyond(n,d){const p=World.player,[dx,dy]=DIRS[d];let b=null,k=1e9;for(const s of School.list){if(s===n.snap||s.held||s.st==='flee'||s.a<.3)continue;const ax=s.x-n.x,ay=s.y-n.y,f=ax*dx+ay*dy,q=f+(Math.abs(ax*dy)+Math.abs(ay*dx))*1.6;if(f<4||q>=k)continue;for(const e of[n.d,...DIRN]){const c=this.line(p.x,p.y,e).length&&this.beside(s,p.x,p.y,e);if(c){k=q;b=Object.assign(c,{d:e,sh:s});break;}}}
    if(b)return b;const L=this.line(p.x,p.y,n.d,4),i=L.reduce((m,[x,y],j)=>Math.hypot(x*TS+8-n.x,y*TS+9-n.y)<Math.hypot(L[m][0]*TS+8-n.x,L[m][1]*TS+9-n.y)?j:m,0);if(d!==n.d&&d!==OPP[n.d]){const l=this.line(p.x,p.y,d);return l.length?{x:l[l.length-1][0],y:l[l.length-1][1],d}:null;}const c=L[clamp(i+(d===n.d?1:-1),0,L.length-1)];return c?{x:c[0],y:c[1],d:n.d}:null;},
  /** A little hop toward you: everybody around it looks up, and whoever is on the way hurries. A does one, and so does every quarter turn of the reel (wound). Wound all the way in, the cast is over */
  hop(wound){const n=this.now,p=World.player;if(!wound&&n.t-n.wt<8&&n.wt<=n.t)return;n.wt=n.t;n.wig=Math.min(4,n.wig+(wound?.34:1));n.fast=40;n.wait-=6;n.max-=5;n.dip=-3;if(wound)Sfx('reel',{r:1.2,v:.6});else Sfx('drip',{r:1.5,v:.6});this.ring(n.bx,n.by,wound?18:30);
    if(n.dry)return;const r=Math.hypot(p.px+8-n.x,p.py+9-n.y)||1,x=n.x+(p.px+8-n.x)/r*3,y=n.y+(p.py+9-n.y)/r*3;if(r<17||!School.wet(x,y)){if(wound&&!n.o.must&&!n.o.teach)this.reel();return;}n.x=n.bx=x;n.y=n.by=y;},
  /** This one has seen the crumb. Somebody new, somebody large and a golden one nibble once before they bite */
  take(s){const n=this.now;n.sh=s;n.what=s.w;s.held=true;s.call=n.want=null;s.hail=0;s.miss=s.miss||0;const lie=s.w.k!=='bug';n.nib=lie||s.keen||n.o.derby?0:!this.log().got[s.w.id]||this.heavy(s.w)?1:0;if(lie&&!n.dry){this.set('near');n.gap=26;return;}this.set('come');if(!n.dry){n.eye=30;Sfx('blip',{v:.4});}},
  /** Somebody who isn't in the water yet, some way off */
  guest(w){const n=this.now;let a=n.a,x=n.x,y=n.y,r=46;for(let i=0;i<14;i++){const u=n.x+Math.cos(a)*r,v=n.y+Math.sin(a)*r*.75;if(n.dry||School.open(n.x,n.y,u,v)){x=u;y=v;break;}a+=2.4;r=Math.max(18,r-3);}return School.make(w,x,y,{held:true});},
  newcomer(){const w=School.on(),D=this.now.o.derby;let q=w&&(D?D.any():this.any(w));if(!q)return null;return this.guest(q);},
  /** You felt it. own: you did that yourself, and not a thumb that was rolling anyway */
  strike(own){const n=this.now;World.player.emote=null;n.struck=Opts.timing?n.t:0;n.quick=!Opts.timing||!!own&&n.t<=20&&!n.early;Sfx(n.quick?'timing_perfect':'timing_good');if(n.quick&&n.what.k==='bug'&&!n.o.derby&&!n.o.tell)this.say('Quick!','#f8d048');this.drops(8);Input.buzz(20);
    const g=!n.o.derby&&this.bigger(n);if(g){n.big=School.make(g,n.x,n.y,{held:true});n.big.a=0;}this.set('pull');Pull.begin(n);n.k=2;},
  /** It got away. If it's a real one in open water it stays around: it liked the crumb, it takes the next one without thinking twice, and it's tired */
  lose(text){const n=this.now,L=this.log(),s=n.sh,p=World.player;p.emote=null;if(!n.o.derby){L.row>>=1;L.line=L.row?L.line.slice(-L.row):[];}this.say(text);Sfx('escape',{v:.6});Input.buzz(45);this.letGo(n);
    if(n.open&&s&&n.what.k==='bug'){n.sh=null;s.x=n.bx;s.y=n.by+4;s.miss++;s.keen=700;if(s.miss>2)School.flee(s,p.px+8,p.py+9);else School.free(s);}this.set('lost');n.x=n.bx;n.y=n.by;},
  letGo(n){if(n.big){if(n.big.in)School.free(n.big);n.big=null;}},
  up(){const n=this.now,L=this.log(),w=n.what,f=n.f,o=n.o;n.ux=n.bx;n.uy=n.by;Sfx(o.dust?'whoosh':n.dry?'dig':'splash');if(!o.rush){Sfx('gotcha');Input.buzz(45);}this.drops(16,1.4);this.ring();if(n.sh&&School.list.includes(n.sh))School.drop(n.sh);n.sh=null;n.high=f&&f.hit>8;
    if(w.k==='bug'&&f&&!o.rush){n.stars=Pull.stars(f,n.quick);n.st3=n.stars===3;L.pulls++;}
    if(!o.rush&&!o.derby&&o.mine){L.row++;if(w.k==='bug'){L.line.push(w.id);L.fz+=n.st3?2:1;}else L.line.push(w.k==='thing'?'thing_'+w.id:w.id);L.line=L.line.slice(-Math.min(10,L.row));if(L.row===5||L.row===10||L.row>10&&L.row%10===0)this.wish=true;}
    const B=n.big;if(B){n.big=null;if(B.in){B.keen=900;School.free(B);n.after=true;}}this.set('up');n.k=2;},
  reel(){const n=this.now,s=n.sh;n.x=n.bx;n.y=n.by;World.player.emote=null;this.letGo(n);if(n.o.rush)n.o.rush.in=null;if(s){if(n.open&&s.a>.2)School.free(s);n.sh=null;}Sfx('whoosh',{r:1.4,v:.4});this.set('reel');},
  /** How long nobody has pressed A. Whoever hammers it to the end of a pull shouldn't answer a question with that that they haven't seen yet (cardKeys, landed) */
  lull:99,async quiet(s){for(let i=0;i<30&&this.lull<15&&!Test.fast;i++)await s.wait(1);},
  float:null,say(text,c='#fff',e){this.float={text,c,t:0,e};},
  /** How far the string bends the stick */
  bend(){const n=this.now;return n&&n.st==='pull'&&n.f?n.f.bend||0:0;},
  tip(){const n=this.now,p=World.player,o=this.over(),[x,y]=Chars.rodTip(o?OPP[n.d]:n.d,n.k,this.bend());return o?[p.px+8-x,p.py-3-y]:[p.px+8+x,p.py+15+y];},
  /** For Way Up High when it hangs over (chapters/ch04.js puts the real ones in): is it over now, and draw something upright all the same */
  over:()=>false,turn:(x,y,f)=>f(),

  // ── the frenzy ──
  /** Every catch fills the meter, a perfect one twice, and it never goes down. When it's full, the water boils, and the next cast is one */
  need(){return this.log().fzn?30:10;},
  /** at: where this cast goes. If it's for a golden one, that comes first, and the frenzy waits for the next cast */
  boils(at){const L=this.log(),q=at&&at.sh;if(L.fz<this.need()||World.map.nofrenzy||q&&q.w.gold&&School.list.includes(q))return false;const w=School.on();return !!w&&this.known(w).length>0;},
  /** Who lives here and has been on your string before. In water where you know nobody there is no frenzy: it waits until you have met the first one */
  known(w){const L=this.log();return w.bugs.filter(q=>L.got[q[0]]&&BUGS[q[0]]&&cond(q[2]));},
  /** Twenty seconds, three turns of the reel for each bug, and the crumb stays in the water. Only bugs you know: nobody new is thrown back by accident. B, or the button at the top, asks if you want to stop; the clock waits for the answer. Without "Timing hits" there is no clock: it's over after fifteen bugs, about as many as a quick thumb gets in twenty seconds.
   *  R.in: the crumb is in the water, and where. R.p: how much of the next one is wound in already */
  async frenzy(s,at){const L=this.log(),w=this.here(),calm=!Opts.timing,all=calm?15:1200,R=this.rush={calm,left:all,all,n:0,ids:[],p:0,owe:0,in:null},p=World.player,B=this.known(w);L.fz=0;L.fzn++;let early=false;
    School.most=9;this.say('FRENZY!','#ffe050');Sfx('fanfare');
    try{while(R.left>0){if(R.quit){R.quit=false;R.in=null;if(await s.choose(null,'Stop the frenzy here?',['Keep going','Stop here'],{cancel:0})===1){early=true;break;}if(World.map!==School.map)return null;continue;}
        const id=wpick(B),what=this.bug(id,w.lv[0],{gold:false});p.dir=at.d;const ok=await this.play({x:at.x,y:at.y,d:at.d},what,{rush:R});
        if(!this.now&&World.map!==School.map)return null;if(!ok)continue;const mm=this.size(id,what.u),g=L.got[id]||(L.got[id]={n:0,best:0});g.n++;g.best=Math.max(g.best||0,mm);markSeen(id);R.n++;if(calm)R.left--;R.ids.push(id);Sfx('pop',{r:.8+Math.min(1.2,R.n*.05)});this.say(this.mm(mm),'#c8f8ff');}
    }finally{School.most=5;this.rush=null;}
    dexSync();L.jar+=R.n*3;const rec=R.n>L.fzb;if(rec)L.fzb=R.n;this.wish=true;this.now=null;p.dir='down';Sfx('applause',{v:.5});
    await s.read(R.n?`*FRENZY!* You pulled out *${R.n} ${R.n===1?'bug':'bugs'}*${early||calm?'':' in twenty seconds'}. ${rec&&L.fzn>1?'That\'s your *record!*':'They all went home with a crumb.'}`:'The water goes quiet again.');return{k:'frenzy',n:R.n};},
  /** In a frenzy: the next one has the crumb */
  bite(n){const R=n.o.rush;n.k=2;n.sh=School.make(n.what,n.x+rnd(-6,6),n.y+4+rnd(-3,3),{held:true});n.sh.a=.2;Pull.rush(n);R.in={x:n.x,y:n.y,bx:n.x,by:n.y,reel:n.reel,rk:n.rk,ha:n.ha};this.set('pull');},
  /** In a frenzy: is it out yet? */
  boiling(n){const R=n.o.rush,f=n.f,p=World.player,s=n.sh,k=clamp(R.p,0,1)*.5;n.bx=lerp(n.x,p.px+8,k)+Math.sin(n.t*.5)*2;n.by=lerp(n.y,p.py+9,k)+Math.cos(n.t*.4)*1.4;if(!n.dry&&!School.wet(n.bx,n.by)){n.bx=n.x;n.by=n.y;}s.a=Math.min(1,s.a+.12);s.t+=2;s.left=(n.t>>4)&1?true:false;s.x=n.bx;s.y=n.by+4;f.p=R.p;
    if(R.left<=0){this.reel();return;}if(R.p>=1){R.p-=1;this.up();Object.assign(R.in,{rk:n.rk,ha:n.ha});}},
  rush:null,
  /** The way out, in the corner of a contest or a frenzy: {x,y,w,h} on the screen */
  STOP:{x:396,y:8,w:76,h:42},
  onStop(q){const b=this.STOP;return q.x>=b.x-4&&q.y<=b.y+b.h+4&&q.y>=0;},
  /** k: 0 to 1, how long B has been down already (contest) */
  stopButton(on,k=0,text='Stop'){const b=this.STOP;cutRect(b.x,b.y,b.w,b.h,'#12141f',6);cutRect(b.x+2,b.y+2,b.w-4,b.h-4,on?'#8a5a30':'#35405c',5);if(k>0)cutRect(b.x+2,b.y+2,Math.max(6,(b.w-4)*Math.min(1,k)),b.h-4,'#d88838',5);if(Input.mode==='touch')T(text,b.x+b.w/2,b.y+28,20,'#fff','center');else UI.hint(b.x+Math.min(8,(b.w-24-textW(text,18))/2),b.y+21,'b',text);},

  // ── under water ──
  /** Is this an ordinary cast into real water? Then it goes down there (js/world/dive.js). Stories, contests, holes in the sand and frenzies still do it the old way */
  deep:(w,o)=>!o.what&&!o.derby&&!o.rush&&!o.teach&&!o.dry&&!o.still&&!o.line&&!!w.bugs.length&&!w.big,
  /** One of the biggest that live here waits at the bottom today. About one dive in eight, and never more than twelve without */
  giant(w){const L=this.log();if((L.dives||0)<3||!Opts.timing&&!chance(.1)||Opts.timing&&!chance(.1)&&++L.small<12)return null;L.small=0;const q=wpick(w.bugs.filter(q=>cond(q[2])&&BUGS[q[0]]&&this.range(q[0])[1]>18).map(q=>[q,this.range(q[0])[1]*Math.sqrt(q[1])]))||null;if(!q)return null;const lv=q[3]||w.lv;return this.bug(q[0],lv[1],{u:rnd(.97,1.12),gold:false,giant:true});},
  /** Down and up again. Gives back {list:[{w,mm}…],pick} */
  async dive(w,o){const n=this.now,c=World.cam;if(Test.fast||!n.dive){const q=n.what;return q?{list:[{w:q,mm:q.k==='bug'?this.size(q.id,q.u):0}],pick:q.k==='bug'&&!G.caught[q.id]?0:-1}:null;}
    if(n.want&&School.list.includes(n.want))School.drop(n.want);return Scenes.push('dive',{d:n.dive,at:[(n.x-c.x)*2,(n.y-c.y)*2]});},
  /** Everybody who came up goes into the book. What you found goes into the bag, and the one you want to catch gets a fight */
  async brought(s,H,d,o){const L=this.log(),p=World.player,W=World;this.now=null;p.dir=p.dir;if(!H||!H.list.length)return null;L.dives=(L.dives||0)+1;L.maps[W.map.id]=(L.maps[W.map.id]||0)+1;let out=null,back=0,first=!this.kinds();
    for(const[i,{w,mm}]of H.list.entries())if(w.k==='bug'){const g=L.got[w.id]||(L.got[w.id]={n:0,best:0});g.n++;g.best=Math.max(g.best||0,mm);markSeen(w.id);L.line.push(w.id);if(!out)out={k:'bug',id:w.id,r:'back',mm};if(i!==H.pick)back++;}
    L.row=Math.min(99,L.row+1);L.line=L.line.slice(-Math.min(10,L.row));L.fz+=Math.min(3,Math.ceil(H.list.length/2));L.jar+=back+2;dexSync();W.burst(p.px+8,p.py+4,'drop',8,{c:'#e0f8ff'});
    const q=H.list[H.pick];if(q){const w=q.w;out={k:'bug',id:w.id,mm:q.mm};const n=H.list.length;out.r=await s.wild(w.id,w.lv,Object.assign({hp:n>5?.5:n>2?.65:.8,first:true,gold:w.gold,wade:W.kind(p.x,p.y)==='shallow',bg:d.bg||W.map.bg,hello:`The ${w.gold?'golden':'wild'} ${BUGS[w.id].name} won't let go of the crumb!`},o.fight));}
    for(const{w}of H.list)if(w.k==='item'){if(Reveal.isNew(w.id))await s.give(w.id,w.n,{text:`Something in the water! You got ${w.n>1?w.n+'× ':''}*${ITEMS[w.id].name}*!`});else addItem(w.id,w.n);out=out||{k:'item',id:w.id};}
      else if(w.k==='thing'){const t=THINGS[w.id],m=L.things[w.id]=(L.things[w.id]||0)+1,tx=m>1&&t.again?t.again:t.text;out=out||{k:'thing',id:w.id};if(m===1||!t.once&&t.then){const P=[].concat(typeof tx==='function'?tx(m):tx||'');P[0]=`*${t.name}!* ${P[0]}`;await Dialog.say(null,P,{big:{item:'thing_'+w.id,nw:m===1}});}if(t.money&&(m===1||!t.once))await s.money(t.money);if(t.item&&m===1)await s.give(...[].concat(t.item));if(t.then)await t.then(s,m);}
    if(first&&out)this.noted(out.k==='bug'?BUGS[out.id].name:out.k==='thing'?THINGS[out.id].name:ITEMS[out.id].name);return out;},

  // ── what came out ──
  /** The one box about a catch, before the fight. rec: bigger than the last one */
  line1(w,mm,rec){const b=BUGS[w.id],nm=w.gold?`golden ${b.name}`:b.name,a=/^[AEIOU]/i.test(nm)?'An':'A',t=`${a} *${nm}*, ${this.mm(mm)}!`;return w.giant?`The *big one!* ${t}`:rec?`${t} That's your *biggest* yet!`:`${t} It ${GRABS[w.id]||"has the crumb, and it won't let go"}.`;},
  async landed(s,w,d,o){const L=this.log(),p=World.player,n=this.now,stars=n.stars||0,after=n.after;let out={k:w.k,id:w.id,stars};
    if(w.k==='bug'){const mm=this.size(w.id,w.u),g=L.got[w.id]||(L.got[w.id]={n:0,best:0}),had=G.caught[w.id],rec=g.n>0&&mm>g.best,isNew=!g.n,top=this.crown(w.id,mm)&&!(g.n&&this.crown(w.id,g.best));g.n++;g.best=Math.max(g.best||0,mm);if(stars>(g.s||0))g.s=stars;markSeen(w.id);dexSync();out.mm=mm;
      const tired={hp:stars===3?.5:stars===2?.7:.85,first:true,gold:w.gold,wade:World.kind(p.x,p.y)==='shallow',bg:d.bg||World.map.bg,hello:stars===3&&!w.big?`The ${w.gold?'golden':'wild'} ${BUGS[w.id].name} is all worn out!`:`The ${w.gold?'golden':'wild'} ${BUGS[w.id].name} won't let go of the crumb!`};
      const fight=async()=>{this.now=null;out.r=await s.wild(w.id,w.lv,Object.assign(tired,o.fight));if(isNew&&!o.quiet&&this.kinds()===1)this.noted(BUGS[w.id].name);if(after)this.behind();return out;};
      // somebody you have at home already: a card, and back it goes
      if(had&&!w.gold&&!w.giant&&!o.must&&!o.line&&!o.intro){const go=await this.card(w,mm,{stars,isNew,rec:rec&&g.n>3,top});if(go===1)return fight();this.now=null;Sfx('drip');World.burst(p.px+8,p.py+4,'drop',6,{c:'#e0f8ff'});L.jar+=3;out.r='back';if(after)this.behind();return out;}
      await s.wait(o.quiet?0:26);await this.quiet(s);if(o.intro)await o.intro(s);const text=[].concat(o.line||this.line1(w,mm,rec)),pic={pic:'bug:'+w.id+(w.gold?':gold':'')};
      let go=0;if((had||g.n>2)&&!w.gold&&!o.must)go=await Dialog.choose(null,text,['Catch it','Put it back'],Object.assign({cancel:1},pic));else await Dialog.say(null,text,pic);
      if(go===1){this.now=null;Sfx('drip');World.burst(p.px+8,p.py+4,'drop',6,{c:'#e0f8ff'});L.jar+=3;out.r='back';await s.wait(10);if(after)this.behind();return out;}
      return fight();}
    if(w.k==='item'){if(!Reveal.isNew(w.id)&&!o.must){addItem(w.id,w.n);Sfx('item');await this.card(w,0,{});this.now=null;return out;}await s.wait(20);this.now=null;await s.give(w.id,w.n,{text:`Something in the ${o.dry?'hole':'water'}! You got ${w.n>1?w.n+'× ':''}*${ITEMS[w.id].name}*!`});return out;}
    await s.wait(20);await this.quiet(s);const t=THINGS[w.id],m=L.things[w.id]=(L.things[w.id]||0)+1,tx=m>1&&t.again?t.again:t.text,P=[].concat(typeof tx==='function'?tx(m):tx||'');P[0]=`*${t.name}!* ${P[0]}`;await Dialog.say(null,P,{big:{item:'thing_'+w.id,nw:m===1}});this.now=null;
    if(t.money&&(m===1||!t.once))await s.money(t.money);if(t.item&&m===1)await s.give(...[].concat(t.item));if(t.then)await t.then(s,m);if(m===1&&Object.keys(L.things).length===1)this.noted(t.name);return out;},
  /** Where to read about it: for the first bug and the first thing ever, and never again */
  noted(name){UI.toast('New in your notebook: '+name,{life:150,color:'#2c5a7a'});},
  behind(){this.say('Something BIG followed it! Look!','#ffd860');Sfx('rumble',{v:.6});},

  // ── the card: who it was, how big, how well, and back into the water ──
  card(w,mm,i){const n=this.now;return new Promise(res=>{if(Test.fast){res(0);return;}Object.assign(n,{card:Object.assign({w,mm},i),sel:0,free:false});n.cres=res;this.set('card');if(i.rec||i.top||i.isNew)Sfx('star');if(i.stars)for(let k=0;k<i.stars;k++)n.card['s'+k]=8+k*9;});},
  CARD:{x:26,w:428,h:132},
  cardAt(){const p=World.player,y=(p.py-World.cam.y)*2;return(this.over()?GH-y:y)>GH/2-10?14:GH-146;},
  cardKeys(n,hit,pt,b){const c=n.card,bug=c.w.k==='bug',y=this.cardAt(),C=this.CARD,end=v=>{Sfx(v?'select':'back');n.cres(v);};
    if(!n.free){n.free=n.t>70||n.t>16&&!Input.held('a')&&!Input.hold&&(this.lull>=15||n.t>45);if(n.free&&Input.held('right')&&(Input.rep.right||0)<=n.t){n.sel=1;Sfx('tick');}return;}   // the finger that pulled it out comes up first, and whoever hammers A gets time to look
    if(!bug){if(hit||b||n.t>100)end(0);return;}
    if(pt){end(pt.y>=y+C.h-52&&pt.y<=y+C.h+6&&pt.x>=C.x+C.w/2&&pt.x<=C.x+C.w?1:0);return;}   // only its own button catches it. A tap anywhere else puts it back
    if(DIRN.some(d=>Input.pressed(d))){n.sel^=1;Sfx('tick');}if(b)end(0);else if(hit)end(n.sel);},
  drawCard(n){const c=n.card,w=c.w,C=this.CARD,k=ease.out(clamp(n.t/9,0,1)),top=this.cardAt(),y=Math.round(lerp(top<GH/2?-C.h-10:GH+10,top,k)),x=C.x,bug=w.k==='bug',h=bug?C.h:84;UI.panel(x,y,C.w,h,'box');
    cutRect(x+12,y+12,72,h-24>72?62:60,'#7cc8e4',4);X.fillStyle='#5cb0d8';X.fillRect(x+13,y+48,70,24);X.imageSmoothingEnabled=false;
    if(!bug){X.drawImage(ItemArt.get(w.id),x+24,y+18,48,48);T(ITEMS[w.id].name+(w.n>1?' ×'+w.n:''),x+98,y+38,24,INK,'left','bold');T('It goes in your bag.',x+98,y+62,20,'#6a5a50');return;}
    {const im=BugArt.mini(w.id,'left',(n.t>>4)&1,{gold:w.gold});X.drawImage(im,x+16,y+14+Math.round(Math.sin(n.t*.1)*1.5),64,56);}
    const nm=BUGS[w.id].name;T(nm,x+98,y+34,textW(nm,24,'bold')>200?20:24,INK,'left','bold');T(this.mm(c.mm).replace('.0 ',' '),x+98,y+62,24,'#2c6a9a','left','bold');const tag=c.isNew?['NEW','#2c8a4a']:c.top?['AS BIG AS THEY GET','#b8780c']:c.rec?['YOUR BIGGEST','#b8780c']:null;if(tag)T(tag[0],x+106+textW(this.mm(c.mm).replace('.0 ',' '),24,'bold'),y+62,18,tag[1],'left','bold');
    for(let i=0;i<3;i++){const on=i<c.stars&&n.t>c['s'+i],q=on?Math.max(1,1.5-(n.t-c['s'+i])*.06):1;if(on&&n.t===c['s'+i]+1)Sfx('star',{r:1+i*.15,v:.6,tune:1});this.star(x+C.w-94+i*32,y+30,12*q,on?'#f8c830':'#d8ccb4',on?'#a86810':'#b8a890');}
    ['Put it back','Catch it'].forEach((t,i)=>{const bx=x+12+i*(C.w/2-6),by=y+C.h-52,bw=C.w/2-18,on=n.sel===i;cutRect(bx,by,bw,42,on?'#2b3044':'#b8a890',5);cutRect(bx+2,by+2,bw-4,38,on?'#f8d048':'#fff6e0',4);T(t,bx+bw/2,by+28,22,INK,'center',on?'bold':'body');});},
  star(x,y,r,c,e){X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;X.lineTo(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q));}X.closePath();X.fillStyle=c;X.fill();X.lineWidth=2;X.strokeStyle=e;X.stroke();},

  // ── drawing, in world pixels ──
  /** The person with the rod, in place of the usual picture. True if it was drawn. */
  drawPlayer(e){const n=this.now;if(!n||n.st==='card'||!n.o.rush&&(n.st==='done'||n.st==='up'&&n.t>20))return false;const f=n.st==='pull'&&n.f,j=f&&f.s>=1&&Opts.shake?Math.round(Math.sin(f.t*1.9)):0;Chars.rod(X,e.sprite,e.px+8+j*.5,e.py+15,this.over()?OPP[n.d]:n.d,n.k,{bend:this.bend(),gear:World.kind(e.x,e.y)==='shallow'?World.waders():undefined});return true;},
  /** The picture gives a little jerk the way it bolts (Options: shake), but never over the edge of the map */
  nudge(){const n=this.now,f=n&&n.st==='pull'&&n.f,k=f&&f.kick>0?Math.sin(f.kick/12*Math.PI)*5:0;if(!k)return[0,0];const c=World.cam,m=World.map,[dx,dy]=DIRS[Pull.world(n)],go=(v,d,max)=>clamp(v+d*k,Math.min(0,v),Math.max(max,v))-v;return[go(c.x,dx,m.w*TS-VW),go(c.y,dy,m.h*TS-VH)];},
  drawUnder(){School.draw();const n=this.now;if(!n)return;if(n.big&&n.big.in)School.one(n.big);const s=n.sh,f=n.st==='pull'&&n.f;if(!s||n.dry||f&&f.mode==='flop')return;
    if(f&&f.mode==='run'&&f.m>.3){const[dx,dy]=DIRS[Pull.world(n)],a=Math.atan2(-dy,-dx),k=f.right?.7:1;X.strokeStyle='rgba(255,255,255,'+(f.way==='dive'?.45:.8)+')';X.lineWidth=1;for(const q of[-.5,.5]){X.beginPath();X.moveTo(s.x-Math.cos(a)*4,s.y-Math.sin(a)*3);X.lineTo(s.x+Math.cos(a+q)*19*k,s.y+Math.sin(a+q)*14*k);X.stroke();}X.lineWidth=.8;for(let i=0;i<3;i++){const u=(f.t*1.1+i*8)%24*k;X.globalAlpha=1-u/24;X.beginPath();X.moveTo(s.x+Math.cos(a-.42)*u,s.y+Math.sin(a-.42)*u*.8);X.lineTo(s.x+Math.cos(a+.42)*u,s.y+Math.sin(a+.42)*u*.8);X.stroke();}X.globalAlpha=1;}   // the wake
    School.one(s);if(n.eye>0){const y=Math.round(s.y-School.size(s.w)*6-5-Math.min(4,30-n.eye)),x=Math.round(s.x);X.fillStyle='#12203a';X.fillRect(x-1.5,y-7,4,10);X.fillStyle='#ffe050';X.fillRect(x-.5,y-6,2,5);X.fillRect(x-.5,y+0,2,2);}},
  drawOver(){const n=this.now;if(n){const f=n.st==='pull'&&n.f;
      if(n.st==='aim'){const s=2+Math.sin(World.t*.2),on=!!n.snap,[ax,ay]=this.tip();X.strokeStyle='rgba(255,255,255,.55)';X.lineWidth=1;X.setLineDash([2,3]);X.lineDashOffset=-World.t*.3;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo((ax+n.x)/2,(ay+n.y)/2-14,n.x,n.y);X.stroke();X.setLineDash([]);for(const[c,w]of[['#12203a',3],[on?'#ffe050':'#fff',1.5]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.ellipse(n.x,n.y,6+s,3.4+s*.6,0,0,7);X.stroke();}}
      if(n.o.rush&&n.t0!==undefined||n.o.rush&&n.o.rush.in||n.st!=='done'&&n.st!=='card'&&n.st!=='aim'&&!(n.st==='cast'&&n.t0===undefined)&&n.st!=='up'){const[ax,ay]=this.tip(),flop=f&&f.mode==='flop',z=f?f.z:0,by=n.by-3-z+(n.st==='bite'?3:0)+(n.dip||(f?0:Math.sin(World.t*.08)*.6)),[c,w,sag,shiver]=f?Pull.line(n):n.st==='bite'?['#fff',1,0,false]:['rgba(255,255,255,.85)',.7,7,false];
        this.string(ax,ay,n.bx,by,c,w,sag,shiver,f&&f.mode==='run'&&!f.right?f.t:0,f&&!f.rush?3-f.threads:0,f&&f.mode==='tell'&&!Opts.flash);
        if(flop&&n.what.k==='bug')this.turn(n.bx,n.by-z,()=>{const up=z>5,im=BugArt.mini(n.what.id,f.t&8?'left':'right',(f.t>>2)&1,{gold:n.what.gold}),q=(up?1.3:1.1)*(n.what.big?1.6:n.what.z?Math.max(.8,n.what.z*.8):1),W_=im.width*q,H_=im.height*q;X.save();X.translate(Math.round(n.bx),Math.round(n.by-z));if(!up){X.scale(1,-1);X.rotate(Math.sin(f.t*.5)*.18);}X.drawImage(im,-W_/2,-H_/2,W_,H_);X.restore();});   // belly up, or in the air
        else{const x=Math.round(n.bx*2)/2,y=Math.round(by*2)/2,low=n.st==='bite'||n.st==='pull';this.turn(x,y,()=>{X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,low?3:5);X.fillStyle='#e8402c';X.fillRect(x-2,y-1.5,4,2);X.fillStyle='#201018';X.fillRect(x-1,y-1,1,1);if(!low){X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);}});}   // the float: a cork, painted like a ladybug
      }
      if((n.st==='up'||n.st==='done'||n.st==='card')&&n.lx&&n.what)this.turn(n.lx,n.ly,()=>this.drawCatch(n.lx,n.ly-(n.st!=='up'?1+Math.sin(World.t*.1):0)));}},
  /** The string, from the tip of the stick to the crumb. sag: how far it hangs through, run: it's running out (frames), torn: how many threads have popped, dots: it's about to go, for those who don't want it to flicker */
  string(ax,ay,bx,by,c,w,sag,shiver,run,torn,dots){const t=World.t,j=shiver?(t&2?.5:-.5):0,mx=(ax+bx)/2+j,my=(ay+by)/2+sag+j,at=k=>{const q=1-k;return[q*q*ax+2*q*k*mx+k*k*bx,q*q*ay+2*q*k*my+k*k*by];},go=(st,lw)=>{X.strokeStyle=st;X.lineWidth=lw;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo(mx,my,bx,by);X.stroke();};
    if(w>=1)go('rgba(18,24,48,.55)',w+1);go(c,w);if(run){X.setLineDash([3,5]);X.lineDashOffset=-run*.9;go('#fff',.8);X.setLineDash([]);}
    if(dots){X.fillStyle=c==='#fff'?'#ffe050':'#fff';for(let k=1;k<5;k++){const[x,y]=at(k/5);X.fillRect(x-1.25,y-1.25,2.5,2.5);}}
    for(let i=0;i<torn;i++){const[x,y]=at(i?.36:.62),s=i?-1:1;X.strokeStyle='rgba(18,24,48,.55)';X.lineWidth=1.8;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+4*s,y-2,x+5*s,y-6);X.stroke();X.strokeStyle='#ffd0c0';X.lineWidth=.9;X.stroke();}},
  drawCatch(x,y){const w=this.now.what;if(w.k==='bug'){const im=BugArt.mini(w.id,'left',(World.t>>4)&1,{gold:w.gold}),z=w.z||(w.big?1.8:w.giant?1.5:1);X.drawImage(im,Math.round(x-im.width*z/2),Math.round(y-im.height*z/2-(w.z?(z-1)*6:0)),im.width*z,im.height*z);}else{const im=ItemArt.get(w.k==='item'?w.id:'thing_'+w.id);X.drawImage(im,Math.round(x-9),Math.round(y-10),18,18);}},
  /** On top of everything: the words over your head, the reel, the card, and who you have had in a row */
  hud(){this.turn(GW/2,GH/2,()=>{this.words();const n=this.now;if(!n||Dialog.active)return;if(n.st==='card'){this.drawCard(n);return;}if(n.o.rush)this.rushHud(n);else if(n.o.derby)n.o.derby.hud();else if(n.st!=='up'&&n.st!=='done')this.rowHud(n);Reel.draw(n);});},
  /** What just happened, over your head: above the weather and the night, and never off the edge of the picture */
  words(){const f=this.float;if(!f)return;if(++f.t>76){this.float=null;return;}const p=f.e||World.player,c=World.cam,o=this.over(),x=(p.px+8-c.x)*2,y=(p.py+6-c.y)*2+(f.e?112:0),w=textW(f.text,22,'bold')/2+10,n=this.now;
    let u=o?GW-x:x,v=Math.max(26,(o?GH-y:y)-56-Math.min(20,f.t));if(n&&Reel.covers(n,clamp(u,w,GW-w)-w,v-20,w*2,26))v=n.reel[1]+(n.reel[1]<GH/2?88:-66);   // under the reel or over it, never on it
    X.save();X.globalAlpha=clamp((76-f.t)/16,0,1);TO(f.text,clamp(u,w,GW-w),v,22,f.c,'center','bold');X.restore();},
  /** The last catches, side by side, while you haven't missed one */
  rowHud(n){const L=this.log();const I=L.line,w=I.length*26+58;if(L.row<3||n.o.what||n.st==='pull'||World.banner||UI.toasts.length||Reel.covers(n,8,8,w,32))return;cutRect(8,8,w,32,'#12141f',6);cutRect(10,10,w-4,28,'#1d3a56',5);X.imageSmoothingEnabled=false;I.forEach((id,i)=>{const hop=i===I.length-1&&n.t<20?Math.round(Math.sin(n.t/20*Math.PI)*8):0;if(BUGS[id]){const im=BugArt.mini(id,'left',0);X.drawImage(im,14+i*26,10-hop,28,25);}else X.drawImage(ItemArt.get(id),15+i*26,11-hop,24,24);});T('×'+L.row,I.length*26+20,31,22,'#ffe890','left','bold');},
  rushHud(n){const R=n.o.rush,w=300,x=GW/2-w/2-6,k=clamp(R.left/R.all,0,1);cutRect(x,8,w,50,'#12141f',7);cutRect(x+2,10,w-4,46,'#8a2c50',6);T('FRENZY!',x+14,34,24,!Opts.flash||World.t%16<8?'#ffe050':'#fff','left','bold');T(String(R.n),x+w-14,36,28,'#fff','right','bold');cutRect(x+12,40,w-24,10,'#12141f',4);cutRect(x+14,42,Math.max(4,(w-28)*k),6,k<.2&&!R.calm?'#ff6048':'#ffe050',3);this.stopButton(R.quit);
    const I=R.ids.slice(-15);X.imageSmoothingEnabled=false;I.forEach((id,i)=>{const im=BugArt.mini(id,i%2?'left':'right',(World.t>>3)+i&1),hop=i===I.length-1?Math.max(0,Math.sin(Math.min(1,n.t/14)*Math.PI))*10:0;X.drawImage(im,GW/2-I.length*15+i*30,GH-42-hop,32,28);});},
};
/** A cast inside a story. The player must be standing at the water. Returns {k,id,r} or null if nothing came of it.
 *  o:{d:'left' (default: where they look),what:Fish.bug('diver',9),must:true (cast again until it works),line:'the words when it is out' (or a list of pages),intro:async s=>{} (before those words),teach:true (a short one that can't go wrong),quick:true,fight:{…},at:{x,y,d}} */
S.fish=async function(o={}){const p=World.player,m=World.map,d=o.d||(o.at&&o.at.d)||p.dir;p.dir=d;const l=o.at?[[o.at.x,o.at.y]]:Fish.line(p.x,p.y,d);if(!l.length){console.warn('no water to fish in at',World.map.id,p.x,p.y,d);return null;}const[x,y]=l[l.length-1];for(;;){let r=null;try{r=await Fish.go(S,{x,y,d},o);}finally{Fish.now=null;}if(r||!o.must||World.map!==m)return r;await S.wait(12);if(o.again)await o.again(S);p.dir=d;}};
