'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_derby.js — the Quiet Derby. Ninety seconds at Miss Plunk's pond, and everybody whispers.
//   Only your five longest bugs count, laid end to end on a ruler. The longest line wins.
//   Opens with five kinds on the string, Margo's crest, and a crumb for June, Rod or Pike (fishing_folk.js). Miss Plunk tells you about it.
//   Derby.on       true from the countdown until somebody wins
//   Derby.tick()   once a frame, during a cast and in between (world/fishing.js calls it, and pick() between two casts)
//   Derby.hud()    clock, ruler, who is ahead
//   The casts are ordinary ones: Fish.play(at,null,{derby:Derby}). No log, no row, no golden ones, no fights. Everybody goes home with a crumb.
//   Everybody else's bugs are drawn before the start, with the second they come out. What you see at the end was never made up to fit yours.
//   Results: G.fish.derby={n: derbies finished, wins, best: longest line, avg: about how long they are, long: longest bug, got:{p1 p2 p3 p4 m80 m105 m130 duel, duelwon: you won against her, but don't have the hat yet}}. Missing = never.
//   Flags: derby_hint (she said there could be one), derby_told (she explained it), derby_duel (she asked for one herself).
// ─────────────────────────────────────────────────────────────
const DERBY_BANK=[30,40],DERBY_TIME=5400,DERBY_CALM=10;
/** Under the first, a bug (in mm) pulls like a small one. From the second on it pulls like a big one, and it can snap the string */
const DERBY_LOAD=[14,24];
/** What swims in the pond on derby day: how many of each, and after how many without a big one the next one is big. duel: she put a whole cookie in.
 *  calm: without a clock you only see about fifteen of them, so more of them are long. Lines come out at about 115 mm for somebody who picks big ones, 95 for somebody who takes whoever is closest, 70 for somebody who never lets go. Against her: about 150 with big ones */
const DERBY_WATER={open:{small:26,caddis:3.3,larva:1,dry:20,most:1},calm:{small:26,caddis:9,larva:2.4,dry:9,most:1},duel:{small:14,caddis:8,larva:2.6,dry:11,most:1},duelcalm:{small:8,caddis:9,larva:8,dry:4,most:3}};
/** Who comes. tot: how long their line gets, in mm (docs/ENGINE.md says how often you should win). loud: everybody else says shh */
const DERBY_WHO={
  june:{nm:'June',f:'crumb_june',sprite:'fisher',tot:[77,96],c:'#e89040',seat:['reeds','log','boat'],say:['Hello, you!','Not a weed!','You\'re no leaf!','Good morning!'],leaf:['Hello, leaf.','Sorry, leaf.']},
  rod:{nm:'Rod',f:'crumb_rod',sprite:'man5',tot:[72,91],c:'#7888e8',seat:['log','reeds','boat'],say:['Same spot.','Didn\'t move.','Right here.','Not one step.']},
  pike:{nm:'Pike',f:'crumb_pike',sprite:'derby_pike',tot:[41,44],one:true,c:'#48b0a0',seat:['boat','reeds','log'],say:['Hm? Oh. Hello.','Was I asleep?']},
  margo:{nm:'Margo',sprite:'margo',tot:[66,86],c:'#d85848',loud:true,seat:['log','reeds','boat'],say:['GOT ONE!','LOOK AT HIM!','HA! YES!','WHAT A BUG!']},
  noll:{nm:'Noll',f:'crumb_noll',sprite:'derby_noll',tot:[2.5,2.5],dot:true,c:'#a888d8',seat:['reeds','log','boat'],say:['It waved!','Hello, dot!','Another one!','Four arms!','Tiny! Perfect!']},
  pier:{nm:'the pier man',f:'crumb_pier',sprite:'derby_pier',tot:[114,142],c:'#e05890',seat:['boat','log','reeds'],say:['It likes it!','Nice snack!','Good morning!','Facing front!']},
  hugo:{nm:'Hugo',sprite:'kid1',tot:[35,55],c:'#e8c030',loud:true,seat:['reeds','log','boat'],say:['MINE!','It licked me!','I\'M SEVEN!','BIG ONE!']},
  plunk:{nm:'Miss Plunk',sprite:'plunk',tot:[150,150],c:'#f0c030',seat:['bank'],say:['Hello, dear.','There you are.','Shh. Welcome.','Oh, a long one.']},
};
/** Where they sit, which way they look, and where the string goes in (tiles). tall: how much higher the ! goes. The reeds are right under the clock, so there it stays low. None of it is in your water, and none of it is on a path. hull: below this line (world pixels) the side of the boat is in front of them */
const DERBY_SEATS={reeds:{x:32,y:36,d:'right',tall:-9,to:[35.7,36.1]},log:{x:34,y:38,d:'right',up:5,to:[37,36.9]},boat:{x:36,y:41,d:'right',px:6,up:7,hull:657,to:[37.3,38.5]},bank:{x:31,y:41,d:'right',to:[36,41]}};
// Three of them buy their hats in the same shop. On derby day they wear the good one.
for(const[id,o]of[['derby_pike',{hatC:'#4a86a8',hatC2:'#e8e0c8',topC:'#5a6e88',innerC:'#e0d8b8',sleeveC:'#e0d8b8'}],['derby_noll',{hat:'beanie',hatC:'#8a68b8',hatC2:'#e8d8f8',topC:'#6a5a80',innerC:'#d8c8a0',sleeveC:'#d8c8a0',hair:'#e8e4e8'}],['derby_pier',{hat:'brim',hatC:'#d85070',hatC2:'#f8e8d0',topC:'#a84860',innerC:'#f0e8d8',sleeveC:'#f0e8d8',bottomC:'#4a5a80'}]])defChar(id,Object.assign({},CHARS.fisher,o));
// What Miss Plunk gives you for a better line than hers
GEAR.hat.fi_quiethat={name:'THE QUIET HAT',perk:'quiet',perkText:'Wild bugs notice you less'};Chars.looks.hat.fi_quiethat={hat:'rain',hatC:'#f8c828',hatC2:'#e8a420'};
{const W=Scenes.defs.wardrobe;if(W&&W.HINTS)W.HINTS.fi_quiethat='For a line that is longer than Miss Plunk\'s.';}

const derbyLog=()=>{const f=Fish.log(),d=f.derby&&typeof f.derby==='object'&&!Array.isArray(f.derby)?f.derby:f.derby={};for(const k of['n','wins','best','long','avg'])d[k]=Math.max(0,+d[k]||0);d.n=Math.floor(d.n);d.wins=Math.floor(d.wins);if(!d.got||typeof d.got!=='object')d.got={};return d;};
const DERBY_REG=['june','rod','pike'];
const derbyReady=()=>Fish.has()&&flag('plunk_done')&&Fish.kinds()>=5&&hasCrest('moss')&&DERBY_REG.some(k=>flag(DERBY_WHO[k].f));
/** Three of them each time. Two of the three regulars, and the third seat goes around (as long as that can only be Margo, June always comes: somebody has to be good). If hardly anybody writes back yet, Margo and Hugo help out. */
function derbyGuests(n){
  const reg=DERBY_REG.filter(k=>flag(DERBY_WHO[k].f)),more=['margo','noll','pier'].filter(k=>!DERBY_WHO[k].f||flag(DERBY_WHO[k].f)),out=reg.length>2?(more.length>1?[['june','rod'],['june','pike'],['rod','june'],['rod','pike']]:[['june','rod'],['rod','june'],['june','pike']])[n%(more.length>1?4:3)]:[...reg];
  out.push(more[n%more.length]);for(const k of['margo','hugo'])if(out.length<3&&!out.includes(k))out.push(k);return out;
}
/** Five bugs that make up a line of that length, in the order they come out: [{id,mm}] */
function derbyBugs(total){
  const w=[rnd(.8,1.1),rnd(.8,1.1),rnd(.8,1.2),rnd(1,1.7),rnd(1.3,2.4)],k=total/w.reduce((a,b)=>a+b,0),L=w.map(v=>clamp(Math.round(v*k),6,45));
  for(let i=0,d=Math.round(total)-L.reduce((a,b)=>a+b,0);d&&i<200;i++){const j=i%5,q=Math.sign(d);if(L[j]+q>=6&&L[j]+q<=45){L[j]+=q;d-=q;}}
  return L.sort(()=>Math.random()-.5).map(mm=>({mm,id:derbyWho(mm)}));
}
const derbyWho=mm=>{if(mm>25)return'larva';if(mm>16)return mm>20&&chance(.4)?'larva':'caddis';const L=['strider','backswim','boatman','glassworm'].filter(id=>{const[a,b]=Fish.range(id);return mm>=a-1&&mm<=b+1;});return L.length?pick(L):'glassworm';};
const derbyNum=v=>v%1?v.toFixed(1):String(v),derbyTh=n=>['1st','2nd','3rd','4th'][n-1]||n+'th',derbyCap=t=>t[0].toUpperCase()+t.slice(1);

const Derby={
  on:false,W:480,
  /** Everybody on their places. Whatever is changed here, close() puts back */
  open(ids,duel){const W=World,p=W.player,m=W.map,n=derbyLog().n;
    if(!this.was)this.was={m,x:p.x,y:p.y,dir:p.dir,plunk:(W.ent('plunk')||{}).dir,most:School.most};
    this.clean();Object.assign(this,{on:true,duel:!!duel,calm:!Opts.timing,t:0,cd:200,left:DERBY_TIME,el:0,tries:DERBY_CALM,five:[],tot:0,long:null,talk:[],quit:false,bh:-1,hq:Input.hold,sel:null,chosen:false,picking:false,dry:0,rung:false,done:false,flash:null,said:null,n});
    W.place(p,DERBY_BANK[0],DERBY_BANK[1]);p.dir='right';p.emote=null;for(const f of W.tail||[])f.hidden=true;
    const c=W.cam;c.pan=null;c.follow=false;c.x=424;c.y=528;W.clampCam();
    this.hid=W.ents.filter(e=>!e.hidden&&(e.kind==='bug'||e.id==='hugo'&&ids.includes('hugo')));for(const e of this.hid)e.hidden=true;
    const pl=W.ent('plunk');if(pl)pl.dir='right';
    const prop=(type,x,y,w,o)=>{const q={type,def:OBJ[type],x,y,w,h:1,o:Object.assign({v:0},o),seed:0,derby:true};W.objs.push(q);return q;};
    const free=Object.keys(DERBY_SEATS);this.riv=ids.map(k=>{const D=DERBY_WHO[k],at=D.seat.find(q=>free.includes(q));free.splice(free.indexOf(at),1);const S_=DERBY_SEATS[at];let e;
      if(k==='plunk')e=pl||this.seat(k,S_);else e=this.seat(k,S_);
      if(at==='boat')prop('rowboat',36,41,2);
      const lo=D.tot[0],hi=D.tot[1],reg=k==='june'||k==='rod',luck=reg&&n?1-Math.pow(1-Math.random(),1+2*clamp((derbyLog().avg-98)/14,0,1)):Math.random(),T=(lo+(hi-lo)*luck)*(reg&&!n?.85:1);   // June and Rod are out of practice the first time. Later they are in good form when you are
      const R={k,D,e,hull:S_.hull,d:S_.d,st:'idle',t:-rint(0,30),n:0,k_:0,x:S_.to[0]*TS+8,y:S_.to[1]*TS+9,bx:0,by:0,line:false,low:false,dip:0,up:null,five:[],tot:0,plan:this.plan(k,T)};e.derby=R;return R;});
    if(!duel)prop('banner_bunting',26.25,37,5);
    School.clear();School.most=0;School.near=([x,y])=>!!this.can({x:x*TS+8,y:y*TS+9,st:'lie'});School.map=m;School.look();this.dryBig=0;for(let i=0;i<6;i++){const s=this.stock();if(s)s.a=rnd(.3,.9);}
    Fish.now={st:'done',t:99,d:'right',k:0,x:p.px+8,y:p.py+9,bx:p.px+8,by:p.py+9,o:{derby:this},what:null,res(){}};Fish.float=Fish.goTo=null;},
  seat(k,q){const D=DERBY_WHO[k],e=S.spawn({id:'derby_'+k,sprite:D.sprite,x:q.x,y:q.y,dir:q.d,solid:true})||World.ent('derby_'+k);e.px+=q.px||0;e.py-=q.up||0;e.zoff=(q.up||0)+(q.up?3:0);e.tall=q.tall||0;return e;},
  /** What comes out for somebody, and when (in frames from the start). They fish the way you do: five of whatever comes first, and then the short ones make room for longer ones.
   *  So their line is about as far along as yours at any moment, and "1st!" means something. T: how long it will be in the end */
  plan(k,T){const D=DERBY_WHO[k];if(D.one)return[{t:rint(4300,5100),id:'larva',mm:Math.round(T)}];
    const at=(t,j)=>Math.round(t+rnd(-j,j));if(D.dot)return[1,2,3,4,5].map((n,i)=>({id:'tardigrade',mm:.5,t:at(500+i*900,150)}));
    const B=derbyBugs(T),lo=Math.min(...B.map(b=>b.mm)),S=[1,2,3].map(()=>{const mm=Math.max(4,lo-rint(1,4));return{mm,id:derbyWho(mm)};}),first=[...S,...B.splice(0,2)].sort(()=>Math.random()-.5);   // three short ones on top of the five that stay
    const L=[...first.map((b,i)=>Object.assign(b,{t:at(330+i*390,50)})),...B.map((b,i)=>Object.assign(b,{t:at(2560+i*860,190)}))];
    if(D.leaf){const j=rint(4,6);L.splice(j+1,0,{t:(L[j].t+L[j+1].t)>>1,leaf:true});}return L;},
  /** Takes away what open() put there, but leaves you where you are */
  clean(){const W=World;for(const R of this.riv||[]){delete R.e.derby;if(R.k!=='plunk')W.ents=W.ents.filter(e=>e!==R.e);}W.ents=W.ents.filter(e=>!/^derby_/.test(e.id||''));W.objs=W.objs.filter(o=>!o.derby);for(const e of this.hid||[])e.hidden=false;this.riv=[];this.hid=[];},
  close(){const b=this.was,W=World,p=W.player;this.on=this.picking=false;this.was=null;if(!b)return;this.clean();School.most=b.most;Fish.float=null;
    if(W.map!==b.m)return;   // somewhere else already: World.load has seen to the rest
    Fish.now=null;School.near=null;School.clear();W.place(p,b.x,b.y);p.dir=b.dir;p.emote=null;W.spawnFollower();const pl=W.ent('plunk');if(pl&&b.plunk)pl.dir=b.plunk;W.cam.pan=null;W.cam.follow=true;W.snapCam();Fish.last=W.t;W._press=-40;},

  // ── the water ──
  /** In reach, and where you can see it: not under the tree by the bank, and not behind Miss Plunk's hat. The same goes for the crumb: if it would land on somebody's clothes, it goes past the bug instead, or to one side of it */
  can(s){if(s.y>=41*TS+2||s.x<32*TS&&s.y>40*TS)return null;const[x,y]=DERBY_BANK,b=Fish.beside(s,x,y,'right');if(!b)return null;const see=(u,v)=>u>=x*TS+25&&!(u<x*TS+40&&v>y*TS-14);
    if(see(b.x*TS+8,b.y*TS+9))return b;for(const[i,j]of[[13,0],[9,-10],[9,10]]){const u=s.x+i,v=s.y+j;if(see(u,v)&&v<41*TS+2&&School.wet(u,v)&&School.open(s.x,s.y,u,v))return{x:(u-8)/TS,y:(v-9)/TS};}return null;},
  /** Somebody new. If there was no big one for a while, this is one: luck shouldn't decide it */
  any(){const Q=DERBY_WATER[(this.duel?'duel':'')+(this.calm?'calm':'')||'open'],many=School.list.filter(s=>s.w.id==='larva').length>=Q.most;let id=wpick([['small',Q.small],['caddis',Q.caddis],['larva',many?0:Q.larva]]);
    if(id==='larva')this.dryBig=0;else if(++this.dryBig>Q.dry&&!many){id='larva';this.dryBig=0;}if(id==='small')id=wpick([['strider',8],['backswim',6],['boatman',6],['glassworm',6]]);
    const two=this.duel||this.calm,u=id==='caddis'?rnd(.05,two?1:.92):id==='larva'?two?(Math.random()+Math.random())/2:Math.random()*Math.random()*1.05:rnd(.05,.85),mm=Math.round(Fish.size(id,u));return{k:'bug',id,lv:5,u,gold:false,mm,z:.42+mm*.0385,load:mm<DERBY_LOAD[0]?0:mm<DERBY_LOAD[1]?1:2};},
  stock(){const p=World.player,F=School.tiles.filter(([x,y])=>!School.list.some(s=>Math.hypot(s.x-x*TS-8,s.y-y*TS-9)<20)&&Math.hypot(x-p.x,y-p.y)>1.6);if(!F.length)return null;const[x,y]=pick(F),s=School.make(this.any(),x*TS+8+rnd(-3,3),y*TS+9+rnd(-3,3),{keen:1e9,till:rint(800,1500)});School.list.push(s);return s;},
  /** They are hungry (no nibbling), they stay where you can reach them, and they don't stay forever */
  fish(){let n=0;const L=School.list;for(const s of L)if(!s.held&&!s.gone&&!(s.hail>0))for(const o of L){const dx=s.x-o.x,dy=s.y-o.y;if(s!==o&&Math.abs(dx)<13&&Math.abs(dy)<10){const u=s.x+(Math.sign(dx)||(L.indexOf(s)<L.indexOf(o)?1:-1))*.25,v=s.y+(Math.sign(dy)||1)*.12;if(School.wet(u,v)&&School.open(s.x,s.y,u,v)){s.x=u;s.y=v;}}}   // side by side and never on top of each other, or you couldn't tell who the marks are on
    for(const s of L){if(s.held||s.gone||s.st!=='swim'||!s.keen)continue;if(!this.calm&&!s.call&&--s.till<0){s.keen=0;s.life=0;continue;}s.life=900;if(this.can(s)){n++;s.off=0;}else if(++s.off>40&&(s.off%50===0||!s.to))School.home(s);}
    if(this.t%10===0&&n<6&&School.list.length<10&&(!this.calm||n<5))this.stock();},

  // ── between two casts: who is next? ──
  /** What you do next: {x,y,d,…} to throw there, 'stop', or null when it's over. A tap on somebody else while the crumb was in the water (Fish.goTo) counts as one here */
  next(){return new Promise(res=>{const n=Fish.now;if(!n){res(null);return;}n.res=v=>{this.picking=false;res(v);};this.picking=true;});},
  pick(n,hit,pt,b){if(!this.picking)return;const p=World.player;if(n.lx&&n.t>34)n.lx=0;if(!n.lx)p.dir='right';
    const end=v=>{p.dir='right';n.lx=0;n.res(v);};
    if(this.over()){end(null);return;}
    this.choose();for(const d of DIRN)if(Input.pressed(d))this.move(d);
    const q=pt?World.tileAt(pt):this.cd>0?null:Fish.goTo;if(this.quit||b||pt&&Fish.onStop(pt)){this.quit=false;Fish.goTo=null;end('stop');return;}
    if(this.cd>0)return;
    if(q){Fish.goTo=null;p.dir='right';const s=this.ok(q.sh)?q.sh:this.who(q);if(!s&&this.me(q)){this.throw(end);return;}if(s){this.sel=s;this.chosen=true;this.throw(end);return;}const at=Fish.aim(q.x,q.y,q);if(at&&!at.path.length)end({x:at.x,y:at.y,d:'right',tap:true});else if(at)Fish.say('Too far!');return;}
    if(hit)this.throw(end);},
  /** Who a finger means there (World.tileAt), and whether it means yourself */
  who(q){let s=null,k=this.me(q)?12:28;for(const o of School.list)if(this.ok(o)){const r=Math.hypot(o.x-q.px,o.y-q.py)-School.size(o.w)*5+3;if(r<k){k=r;s=o;}}return s;},
  me(q){const p=World.player;return Math.hypot(q.px-p.px-8,q.py-p.py-4)<16;},
  throw(end){const s=this.sel,b=s&&this.can(s);if(b)end({x:b.x,y:b.y,d:'right',tap:this.chosen,sh:s});else{const l=Fish.line(DERBY_BANK[0],DERBY_BANK[1],'right');end({x:l[l.length-1][0],y:l[l.length-1][1],d:'right'});}},
  ok(s){return!!s&&School.list.includes(s)&&!s.held&&!s.gone&&s.st==='swim'&&s.a>.3&&s.keen>0&&!!this.can(s);},
  /** The one with the marks around it: whoever is closest, until you choose somebody yourself. That one gets the crumb (Fish.want) */
  choose(){const p=World.player;if(this.ok(this.sel))return;this.chosen=false;let b=null,k=1e9;for(const s of School.list)if(this.ok(s)){const q=Math.hypot(s.x-p.px-8,s.y-p.py-9);if(q<k){k=q;b=s;}}this.sel=b;},
  move(d){const c=this.sel,[dx,dy]=DIRS[d];if(!c)return;let b=null,k=1e9;for(const s of School.list){if(s===c||!this.ok(s))continue;const ax=s.x-c.x,ay=s.y-c.y,f=ax*dx+ay*dy,g=Math.abs(ax*dy)+Math.abs(ay*dx);if(f<3)continue;const q=f+g*1.6;if(q<k){k=q;b=s;}}if(b){this.sel=b;this.chosen=true;Sfx('tick',{r:1.3,v:.6});}},

  // ── once a frame ──
  over(){return this.calm?this.tries<=0:this.left<=0;},
  tick(){const n=Fish.now;if(!this.on||!n)return;this.t++;if(this.said&&this.said===Fish.float&&(n.st==='bite'||n.st==='pull'))Fish.float=null;   // how long the last one was is old news when the next one pulls
    for(const q of this.talk)q.t--;this.talk=this.talk.filter(q=>q.t>0);
    const h=Input.hold,l=this.hq;if(h&&Fish.onStop(h)&&(!l||!h.back&&Math.hypot(h.x-l.x,h.y-l.y)>40)){this.quit=true;Sfx('tick');}this.hq=h;   // the button, at any moment, and with a second finger too (one that only slides there doesn't count): whoever is on the string gets landed first. B takes one step back each time: the bug, the line, and between two casts (or kept down) it asks
    if(!Input.held('b'))this.bh=0;else if(this.bh>=0&&n.st!=='pull'&&++this.bh>30){this.bh=-1;this.quit=true;Sfx('tick');}
    if(this.quit&&/^(cast|wait|come|near)$/.test(n.st))Fish.reel();
    if(!this.done)for(const R of this.riv)this.act(R);this.fish();   // done: end() has counted all of theirs already, even the one in the air
    if(this.cd>0){if(this.cd%60===0)Sfx('tick',{r:this.cd>60?.9:1.1});if(--this.cd===0){Sfx('ding',{v:.5});this.words(World.ent('plunk'),'Go.',60);}return;}
    if(this.over()){this.stopAll(n);return;}
    if(this.calm){const to=(DERBY_CALM-this.tries+.85)/DERBY_CALM*DERBY_TIME;if(this.el<to)this.el=Math.min(to,this.el+3);}else{this.left--;this.el++;if(this.left===900){this.rung=true;Sfx('bell',{v:.55});this.words(World.ent('plunk'),'Fifteen seconds.',110);}else if(this.left<=300&&this.left>0&&this.left%60===0)Sfx('tick',{r:1.5});if(this.left===0){Sfx('bell',{v:.6});Input.buzz(40);}}},
  /** Time. The string comes in, unless somebody is on it */
  stopAll(n){if(n.st==='aim')Fish.end(null);else if(/^(cast|wait|come|near)$/.test(n.st))Fish.reel();},
  words(e,text,t=70,c='#fff'){if(!e)return;this.talk=this.talk.filter(q=>q.e!==e);this.talk.push({e,text,t,c});},

  // ── the others ──
  tip(R){const[x,y]=Chars.rodTip(R.d,R.k_||0);return[R.e.px+8+x,R.e.py+15+y];},
  ringAt(x,y,life=22){World.parts.push({k:'ring',x,y,t:0,life});},
  act(R){const e=R.e,D=R.D,go=st=>{R.st=st;R.t=0;};R.t++;R.dip*=.88;const q=R.plan[0];
    switch(R.st){
      case'idle':if(R.t>12&&this.cd<=0)go('cast');break;
      case'cast':{e.dir=R.d;if(R.t<12){R.k_=0;break;}R.k_=1;const k=Math.min(1,(R.t-12)/22),[ax,ay]=this.tip(R);R.line=true;R.bx=lerp(ax,R.x,k);R.by=lerp(ay,R.y,k)-Math.sin(k*Math.PI)*16;if(k>=1){Sfx('drip',{r:.8,v:.2});this.ringAt(R.x,R.y);go('wait');}break;}
      case'wait':if(R.t%64===0)this.ringAt(R.bx,R.by,30);if(D.one&&R.t%150===60)e.emote={k:'zzz',t:70};if(q&&this.el>=q.t-126)go('come');break;
      case'come':if(R.t%14===0)R.dip=2;if(R.t>=40){R.low=true;this.ringAt(R.bx,R.by);World.burst(R.bx,R.by,'drop',6,{c:'#e0f8ff'});if(!D.one)e.emote={k:'!',t:40};go('bite');}break;
      case'bite':if(R.t>=(D.one?60:40)){R.k_=2;go('pull');}break;
      case'pull':R.bx=lerp(R.bx,e.px+8,.03);R.by=lerp(R.by,e.py+12,.03);if(R.t%8===0)this.ringAt(R.bx,R.by,14);if(R.t>=20){R.up={q,x:R.bx,y:R.by,x0:R.bx,y0:R.by};R.line=R.low=false;World.burst(R.bx,R.by,'drop',10,{c:'#e0f8ff',v:1.2});Sfx('splash',{r:1.2,v:.22});go('up');}break;
      case'up':{const k=Math.min(1,R.t/26);R.up.x=lerp(R.up.x0,e.px+8,k);R.up.y=lerp(R.up.y0,e.py-15,k)-Math.sin(k*Math.PI)*20;if(k>=1){R.k_=null;e.dir='down';R.plan.shift();this.score(R,q);go('hold');}break;}
      case'hold':if(R.t>=64){R.up=null;e.dir=R.d;R.k_=0;go('cast');}break;
    }},
  score(R,q){const D=R.D,e=R.e;if(q.leaf){this.words(e,pick(D.leaf),80,'#d8f8b0');return;}const was=this.place();this.add(R,q);Sfx('pop',{r:.8,v:.35});
    this.words(e,D.say[R.n++%D.say.length],80,D.loud?'#ffd0a0':'#fff');if(D.one)e.emote={k:'!',t:30};
    if(D.loud)for(const o of[...this.riv.filter(o=>o!==R&&!o.D.one).map(o=>o.e),World.ent('plunk')])if(o&&!this.talk.some(t=>t.e===o))this.talk.push({e:o,text:'Shh!',t:rint(44,60),c:'#c8e8ff'});
    if(this.tot&&this.place()>was)this.flash={t:40,c:'#ff9880'};},
  /** The five longest of somebody else's */
  add(R,q){const F=R.five;if(F.length<5)F.push(q);else{let i=0;F.forEach((b,j)=>{if(b.mm<F[i].mm)i=j;});if(q.mm>F[i].mm)F[i]=q;}R.tot=F.reduce((n,b)=>n+b.mm,0);},
  /** Whatever they would have caught by the end */
  flush(){for(const R of this.riv)for(const q of R.plan.splice(0))if(!q.leaf)this.add(R,q);},

  // ── yours ──
  place(){return 1+this.riv.filter(R=>R.tot>this.tot).length;},
  mine(w){const mm=w.mm,F=this.five,b={id:w.id,mm,t:0},was=this.place();if(!this.long||mm>this.long.mm)this.long=b;
    if(F.length<5)F.push(b);else{let i=0;F.forEach((q,j)=>{if(q.mm<F[i].mm)i=j;});if(F[i].mm>=mm){Fish.say(`${mm} mm. Too short.`,'#d8e0f0');Sfx('drop',{v:.6});this.said=Fish.float;return;}b.old=F[i].mm;F[i]=b;}
    this.tot=F.reduce((n,q)=>n+q.mm,0);const p=this.place(),up=p<was&&this.riv.some(R=>R.tot>0);Fish.say(`${mm} mm!${up?` You're ${derbyTh(p)}!`:''}`,up?'#ffe050':'#c8f8ff');this.said=Fish.float;Sfx('count',{r:1+this.tot/300});if(up){Sfx('star',{v:.6});this.flash={t:40,c:'#ffe050'};}},
  /** Who is where: the one right in front of you, or right behind you */
  status(){const p=this.place(),m=this.tot,L=[...this.riv].sort((a,b)=>b.tot-a.tot),you=m?`you have ${m}`:'you have nothing yet';if(!m&&!L[0].tot)return'Nobody has a bug yet. Shh.';
    if(p===1)return L[0].tot?`1st! You have ${m}, ${L[0].D.nm} has ${derbyNum(L[0].tot)}.`:`1st! You have ${m} mm.`;const R=L[p-2];return`${derbyTh(p)}. ${derbyCap(R.D.nm)} has ${derbyNum(R.tot)}, ${you}.`;},

  // ── all of it ──
  /** One derby. Returns what the card needs, or null if you stopped */
  async contest(s){const W=World,m=W.map;
    if(Test.fast){for(let i=0;i<DERBY_CALM;i++)this.mine(this.any());return this.end();}
    for(;;){const at=await this.next();if(W.map!==m||!Fish.now)return null;
      if(at==='stop'){if(await s.choose('plunk','Do you want to stop? That\'s *all right*. It doesn\'t cost anything.',['Keep going','Stop here'],{cancel:0})===1)return null;this.hq=Input.hold;this.quit=false;continue;}
      if(!at)break;const ok=await Fish.play(at,null,{derby:this,tap:at.tap});if(W.map!==m||!Fish.now)return null;if(this.calm&&Fish.now.f)this.tries--;if(ok)this.mine(Fish.now.what);}
    return this.end();},
  end(){this.done=true;this.flush();const d=derbyLog(),you={you:true,nm:G.name,five:this.five,tot:this.tot,c:'#58b0f0'},rows=[you,...this.riv.map(R=>({nm:derbyCap(R.D.nm),sprite:R.D.sprite,five:R.five.filter(q=>!q.leaf),tot:R.tot,c:R.D.c}))].map((r,i)=>[r,i]).sort((a,b)=>b[0].tot-a[0].tot||a[1]-b[1]).map(q=>q[0]),place=rows.indexOf(you)+1;
    const r={rows,place,duel:this.duel,coins:0,tot:this.tot,long:this.long,was:d.best};
    if(this.duel){r.win=place===1&&this.tot>0;return r;}
    r.first=!d.got['p'+place];r.coins=(r.first?[300,200,120,60]:[80,50,30,15])[place-1]||0;r.longest=!!this.long&&this.riv.every(R=>R.five.every(q=>!(q.mm>this.long.mm)));if(r.longest)r.coins+=40;
    r.rec=this.tot>d.best;d.avg=d.n?lerp(d.avg||this.tot,this.tot,.35):this.tot;d.n++;if(place===1)d.wins++;d.got['p'+place]=1;d.best=Math.max(d.best,this.tot);if(this.long)d.long=Math.max(d.long,this.long.mm);G.money=Math.max(0,G.money+r.coins);return r;},

  // ── drawing ──
  /** In the water: whoever is coming to somebody else's crumb. And the marks around yours */
  drawUnder(){for(const R of this.riv){if(R.st!=='come'||!R.plan[0]||R.plan[0].leaf||R.D.dot)continue;const k=R.t/40,q=R.plan[0],z=.42+q.mm*.0385,im=BugArt.mini(q.id,'left',(R.t>>3)&1,{sil:'#0c2440'});X.save();X.globalAlpha=.45*k;X.imageSmoothingEnabled=false;X.drawImage(im,R.x+22*(1-k)-8*z,R.y+4+9*(1-k)-7*z,16*z,14*z);X.restore();}},
  drawOver(){const n=Fish.now;
    const on=this.picking&&this.cd<=0,s=on?this.sel:n&&n.want&&(n.st==='cast'||n.st==='wait')?n.want:null;   // they stay on it, fainter, until it has the crumb
    if(s){X.globalAlpha=on?1:.5;const z=School.size(s.w),w=Math.round(8*z+4+Math.sin(World.t*.18)*1.2),h=Math.round(6*z+3+Math.sin(World.t*.18)*.8),x=Math.round(s.x),y=Math.round(s.y);for(const[c,o]of[['#12203a',1],['#ffe050',0]]){X.fillStyle=c;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const u=x+i*w+o*.5,v=y+j*h+o*.5;X.fillRect(i<0?u:u-5,v-(j>0?1.5:0),5,1.5);X.fillRect(i<0?u:u-1.5,j<0?v:v-4.5,1.5,4.5);}}X.globalAlpha=1;}
    for(const R of this.riv){
      if(R.line){const[ax,ay]=this.tip(R),by=R.by-3+(R.low?3:0)+Math.max(R.dip,Math.sin(World.t*.08+R.x)*.6),mx=(ax+R.bx)/2,my=(ay+by)/2+(R.low?0:7);X.strokeStyle=R.low?'#fff':'rgba(255,255,255,.75)';X.lineWidth=.6;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo(mx,my,R.bx,by);X.stroke();
        const x=Math.round(R.bx*2)/2,y=Math.round(by*2)/2;X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,R.low?3:5);X.fillStyle=R.D.c;X.fillRect(x-2,y-1.5,4,2);if(!R.low){X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);}}
      const u=R.up;if(u){if(u.q.leaf)X.drawImage(ItemArt.get('leafwrap'),Math.round(u.x-8),Math.round(u.y-8),16,16);else if(R.D.dot){const k=(World.t>>3)&1;X.fillStyle='#fffbe8';X.fillRect(u.x-.5+k*.5,u.y+3-k*.5,1.5,1.5);}else{const z=Math.max(1,.42+u.q.mm*.0385),im=BugArt.mini(u.q.id,'left',(World.t>>4)&1);X.drawImage(im,Math.round(u.x-im.width*z/2),Math.round(u.y-im.height*z/2-(z-1)*6),im.width*z,im.height*z);}}}},
  hud(){const n=Fish.now,W=480;if(this.done)return;
    for(const q of this.talk)this.bubble(q);
    if(this.cd>0&&!this.duel)for(const R of this.riv)this.bubble({e:R.e,text:derbyCap(R.D.nm),t:99,c:'#ffe890'});
    // the clock
    const s=Math.ceil(this.left/60),hot=!this.calm&&this.left<=900,late=this.over(),txt=this.calm?late?'All done!':`${this.tries} ${this.tries===1?'bug':'bugs'} left`:late?'Time!':`${s/60|0}:${String(s%60).padStart(2,'0')}`,w=this.calm?146:98;
    cutRect(W/2-w/2,8,w,42,'#12141f',7);cutRect(W/2-w/2+2,10,w-4,38,hot?(this.left%60>30||late?'#b83028':'#8a2420'):'#1d3a56',6);T(txt,W/2,38,this.calm?24:28,hot?'#ffe8c0':'#fff','center','bold');
    // the way out
    if(!late)Fish.stopButton(this.quit||this.bh>0,this.bh/30,Input.mode==='touch'||!n||n.st==='done'?'Stop':n.st==='pull'?'Give up':'Back');
    if(this.cd>0&&this.cd<=180){const k=Math.ceil(this.cd/60),q=1-(this.cd%60)/60;TO(String(k),W/2+8,268-q*6,64,'#fff','center','bold');}
    if(late&&n&&(n.st==='pull'||n.st==='bite'))TO('Time! You can still land that one.',W/2,76,20,'#ffe890','center','bold');
    this.ruler();},
  /** What somebody says, over their head. Miss Plunk sits right in front of you, so hers is below her, or it would look like yours. Not while the panel of the pull is in the way: half a word is worse than none */
  bubble(q){const c=World.cam,n=Fish.now,at=n&&n.st==='pull'&&n.f&&n.f.at,w=textW(q.text,18,'bold')/2+8,up=q.e.derby&&q.e.derby.up,low=q.e.id==='plunk',x=clamp((q.e.px+8-c.x)*2,w,472-w),y=clamp((q.e.py-c.y)*2+(low?52:up?-66:q.e.emote?-50:-30),64,326);if(at&&x+w>at[0]&&x-w<at[0]+244&&y+6>at[1]&&y-16<at[1]+66)return;TO(q.text,x,y,18,q.c,'center','bold');},
  /** Your bugs, end to end, and a flag for everybody else */
  ruler(){const y0=340,x0=16,w=448,F=this.five,top=Math.max(this.duel?170:140,this.tot+6,...this.riv.map(R=>R.tot+6)),k=w/top;cutRect(4,y0-6,472,96,'#12141f',7);cutRect(6,y0-4,468,92,'#1d3a56',6);
    const fl=this.flash;if(fl&&--fl.t<=0)this.flash=null;T(this.cd>0?this.calm?`Your ${DERBY_CALM===10?'ten':DERBY_CALM} bugs start now. No clock.`:'Your five longest bugs count.':this.status(),x0,y0+18,20,fl&&(!Opts.flash||fl.t%10<6)?fl.c:'#fff','left','bold');
    const y=y0+48,h=28;cutRect(x0-4,y-2,w+8,h+10,'#5a3c18',4);cutRect(x0-2,y,w+4,h+6,'#e8c470',3);for(let mm=50;mm<top-8;mm+=50)T(String(mm),Math.round(x0+mm*k)-3,y+20,18,'#b08838','right','bold');X.fillStyle='#8a5a20';for(let mm=0;mm<=top;mm+=5){const a=x0+mm*k;X.fillRect(Math.round(a),y+h+6-(mm%50?mm%10?4:6:10),mm%50?1:2,mm%50?mm%10?4:6:10);}
    X.imageSmoothingEnabled=false;let x=x0;F.forEach((b,i)=>{const q=b.mm*k,g=b.t<14?1-Math.sin(++b.t/14*Math.PI)*.3:1,im=BugArt.mini(b.id,'right',(World.t>>4)&1);cutRect(Math.round(x)+1,y+1,Math.round(q)-1,h-3,['#a8dcf0','#c0ecb8','#f8d8a0','#e8c8f0','#f8c0b8'][i%5],3);const iw=Math.min(q-2,46),ih=Math.min(26,iw*.875)*g;X.drawImage(im,Math.round(x+q/2-iw/2),Math.round(y+h/2-1-ih/2),iw,ih);if(q>iw+14){X.fillStyle='#4a5a70';const v=y+h/2-1;X.fillRect(Math.round(x)+3,v,Math.round((q-iw)/2)-4,1);X.fillRect(Math.round(x+q/2+iw/2)+2,v,Math.round((q-iw)/2)-4,1);}x+=q;});
    T(`${F.length} of 5`,x0+w,y0+18,18,F.length<5?'#ffe890':'#a8c8e0','right','bold');
    // their flags. Yours is the end of your line
    const L=[...this.riv].filter(R=>R.tot>0).sort((a,b)=>a.tot-b.tot);let last=-99;for(const R of L){R.fu=Math.round(Math.max(x0+R.tot*k-9,last+20));last=R.fu;}for(let i=L.length-1,u=x0+w-18;i>=0;i--,u-=20)L[i].fu=Math.min(L[i].fu,Math.round(u));   // side by side, never on top of each other
    for(const[c,z]of[['#12141f',3],[0,1]])for(const R of L){const a=Math.round(x0+R.tot*k)+.5;X.strokeStyle=c||R.D.c;X.lineWidth=z;X.beginPath();X.moveTo(a,y+5);X.lineTo(a,y);X.lineTo(R.fu+9.5,y-4);X.stroke();}   // all the poles first
    for(const R of L){const u=R.fu;cutRect(u,y-22,19,20,'#12141f',3);cutRect(u+1,y-21,17,18,R.D.c,3);T(derbyCap(R.D.nm)[0],u+10,y-6,18,INK,'center','bold');}
    if(this.tot){X.fillStyle='#fff';X.fillRect(Math.round(x)-1,y-4,3,h+8);}},
};

{const ent=World.drawEnt,under=Fish.drawUnder,over=Fish.drawOver,label=Fish.label;
  World.drawEnt=function(e){let R=null;if(Derby.on&&!e.moving){if(e.derby&&e.derby.k_!==null&&e.derby.st!=='hold')R=e.derby;else if(e===this.player&&Fish.now&&Fish.now.st==='done'&&!Fish.now.lx&&!Derby.done)R={d:'right',k_:0};}
    const hull=Derby.on&&e.derby&&e.derby.hull;if(hull){X.save();X.beginPath();X.rect(e.px-60,e.py-60,160,hull-e.py+60);X.clip();}
    const draw=Chars.draw;if(R)Chars.draw=(g,id,x,y)=>Chars.rod(g,id,x,y,R.d,R.k_||0,{});try{return ent.call(this,e);}finally{Chars.draw=draw;if(hull)X.restore();}};
  Fish.drawUnder=function(){under.call(this);if(Derby.on)Derby.drawUnder();};
  Fish.drawOver=function(){over.call(this);if(Derby.on)Derby.drawOver();};
  Fish.label=function(){return Derby.on&&Derby.picking&&!Dialog.active?Derby.cd>0?'':'Throw':label.call(this);};}

// ═════════════ THE CARD ═════════════
const DERBY_SAYS=['','You win! Everybody claps with two fingers.','Second! Nobody breathed at the end.','Third! Somebody whispers "well done".','Fourth. The bugs liked you best.'];
Scenes.register('derby_card',{
  enter(a){this.a=a;this.sent=false;this.ready=104+a.rows.length*14;UI.setFocus(a.duel&&a.win?'done':'again','derby_card');Sfx('paper');if(Test.fast)Scenes.pop('done');},
  at(i){return 10+(this.a.rows.length-1-i)*14;},   // the last place first
  update(){const n=this.a.rows.length,t=this.t;for(let i=0;i<n;i++)if(t===this.at(i))Sfx(i?'pop':'star',{r:1+(n-i)*.08});if(t===14+n*14){Sfx(this.a.place===1?'applause':'ding',{v:.45});if(this.a.coins)Sfx('coin',{v:.7});}
    if(t<this.ready&&(Input.pressed('a')||Input.tap))this.ready=clamp(t+50,this.ready,170+n*14);   // everybody is still tapping when the time is up: first you get to read it, a second and a half at least
    if(t>30+n*14&&(Input.pressed('b')||Input.pressed('start'))){Sfx('back');this.go('done');}},
  go(v){if(!this.sent){this.sent=true;Scenes.pop(v);}},
  draw(){const a=this.a,t=this.t,n=a.rows.length,top=Math.max(60,...a.rows.map(r=>r.tot)),k=262/top;UI.begin('derby_card');UI.backdrop('#2c6078','#28586e');UI.header(a.duel?'YOU AND MISS PLUNK':'THE QUIET DERBY');X.imageSmoothingEnabled=false;
    a.rows.forEach((r,i)=>{const q=t-this.at(i);if(q<0)return;const x=8+(1-ease.out(clamp(q/12,0,1)))*300,y=44+i*51;cutRect(x,y,464,48,'#161a28',5);cutRect(x+2,y+2,460,44,r.you?'#ffe9a0':'#fffaf0',4);
      cutRect(x+7,y+9,30,32,['#f0b830','#c4ccd8','#d08a50'][i]||'#b8b0a0',4);T(String(i+1),x+22,y+33,24,INK,'center','bold');cutRect(x+42,y+6,38,38,'#48587c',3);X.drawImage(Chars.portrait(r.you?'player':r.sprite,{mood:i?'':'happy'}),x+43,y+7,36,36);
      T(r.nm,x+88,y+20,textW(r.nm,20,'bold')>200?18:20,INK,'left','bold');T(derbyNum(r.tot)+' mm',x+454,y+33,24,i?'#4a5470':'#b8780c','right','bold');
      let u=x+88;cutRect(u-2,y+25,266,21,'#d8c8a0',3);r.five.forEach((b,j)=>{const w=b.mm*k;if(w<3){X.fillStyle='#8a5a20';X.fillRect(Math.round(u),y+34,Math.max(1,w),3);u+=w;return;}cutRect(Math.round(u),y+26,Math.max(2,Math.round(w)-1),19,['#a8dcf0','#c0ecb8','#f8d8a0','#e8c8f0','#f8c0b8'][j%5],2);const iw=Math.min(w-1,32),ih=Math.min(19,iw*.875);X.drawImage(BugArt.mini(b.id,'right',(t>>4)&1),Math.round(u+w/2-iw/2),Math.round(y+35.5-ih/2),iw,ih);u+=w;});});
    if(t<14+n*14)return;const y=47+n*51,h=a.duel?116:373-y;cutRect(8,y,464,h,'#161a28',5);cutRect(10,y+2,460,h-4,'#e4f4e0',4);let v=y+28;const line=(l,r,c=INK,b)=>{T(l,22,v,20,c,'left',b);if(r)T(r,458,v,20,'#8a5a08','right','bold');v+=25;};
    if(a.duel){const p=a.rows.find(r=>!r.you),b=p.five.reduce((m,q)=>!m||q.mm>m.mm?q:m,null),d=Math.abs(a.tot-p.tot);line(a.win?'You win! Miss Plunk puts down the ruler.':d<16?'So close. Miss Plunk is smiling.':'Miss Plunk wins. She says thank you.','','#2c6a48','bold');
      line(d?`${a.win?'Your':'Her'} line is ${derbyNum(d)} mm longer.`:'Both lines are the same!');if(a.long)line(`Your longest: ${a.long.mm} mm, ${BUGS[a.long.id].name}`);if(b)line(`Her longest: ${b.mm} mm, ${BUGS[b.id].name}`);}
    else{line(DERBY_SAYS[a.place]||DERBY_SAYS[4],'','#2c6a48','bold');const pay=a.coins-(a.longest?40:0);line(`${derbyTh(a.place)} place${a.first?', for the first time':''}`,`+${pay} coins`);
      if(a.long)line(`Your longest: ${a.long.mm} mm, ${BUGS[a.long.id].name}`,a.longest?'+40 coins':'');line(a.rec?`Your line: ${a.tot} mm. That's your record!`:`Your record: ${a.was} mm`,'',a.rec?'#b8480c':INK,a.rec?'bold':undefined);}
    if(t<this.ready)return;const go=a.duel&&a.win;if(!go&&UI.btn('again',14,380,222,44,'Again',{color:'#f8d868',size:22}))this.go('again');if(UI.btn('done',go?130:244,380,222,44,'Done',{size:22}))this.go('done');},
});

// ═════════════ MISS PLUNK ═════════════
const derbySay=(s,t)=>s.say('plunk',t),derbyList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
/** [what for, how long, giving it (l: which line)] */
const DERBY_LINES=[
  ['m80',80,async(s,l)=>{await derbySay(s,[l+' made it to *80 millimeters*. That\'s *wider* than my *hand*.','Here. I keep these for people with long *lines*.']);await s.give('silknet',5);}],
  ['m105',105,async(s,l)=>{await derbySay(s,[l+' made it to *105 millimeters!* I ran out of *hand*. I had to use my *bucket*.','There was a jar under it. It\'s yours.']);await s.money(300);}],
  ['m130',130,async(s,l)=>{await derbySay(s,[l+' made it to *130 millimeters*. I had to turn my ruler *around* and start again.','Give this to one of your bugs. It helps them *grow*.']);await s.give('growjelly',1);}],
];
/** Autosave waits while a script runs, and this one can go on for half an hour. So: after every contest, and after every present */
const derbySave=()=>{if(currentSlot!==null)Save.write();};
/** Presents for a long line, each of them once */
async function derbyGifts(s,l){const d=derbyLog();for(const[f,mm,give]of DERBY_LINES)if(d.best>=mm&&!d.got[f]){d.got[f]=1;await give(s,l);derbySave();}}
/** Her hat, for a line that's longer than hers */
async function derbyHat(s,text){await derbySay(s,[...text,'This is my *good* hat. Bugs don\'t hear you coming in it.']);await s.gear('hat','fi_quiethat',false);const g=derbyLog().got;g.duel=1;delete g.duelwon;derbySave();}
/** Whatever she still has for you, because the game was closed before she could give it to you */
async function derbyOwed(s){if(derbyLog().got.duelwon)await derbyHat(s,['There you are. You *won* against me, and I still have something for you.']);await derbyGifts(s,'Your longest line');}
/** From the first ripple to the last. Again and again, if you like */
async function derbyDay(s,duel){
  const m=World.map;let last=null;await s.fadeOut(14);
  try{for(let again=true;again;){again=false;Derby.open(duel?['plunk']:derbyGuests(derbyLog().n),duel);s.music('sneaking');await s.fadeIn(14);
      const r=await Derby.contest(s);if(World.map!==m)return;Fish.float=null;if(!r)break;last=r;const d=derbyLog();Sfx('applause',{v:.3});await s.wait(46);
      if(r.win)d.got.duelwon=1;derbySave();const go=await Scenes.push('derby_card',r);if(!duel)await derbyGifts(s,'That line');
      if(go==='again'){again=true;await s.fadeOut(12);}}
    await s.fadeOut(12);
  }finally{Derby.close();if(World.map===m)s.mapMusic();if(Fx.cover>0||Fx.tw)Fx.to(0,Test.fast?1:14);}
  if(World.map!==m)return;await s.wait(16);s.face('player','plunk');
  if(!last)return derbySay(s,'That\'s all right. The pond isn\'t going *anywhere*.');
  if(duel){if(!last.win)return derbySay(s,['That was the best thing I\'ve done all *year*.','Come back, and we\'ll do it *again*. I have more *cookies*.']);
    const her=last.rows.find(r=>!r.you).tot;return derbyHat(s,[last.tot===her?'Oh. Oh, *my*. Yours is as long as *mine*. Then *you* win. I hold the ruler.':'Oh. Oh, *my*. Yours is longer than *mine*.','I\'m so happy that I could *speak up*. I won\'t. But I *could*.']);}
  return derbySay(s,last.place===1?inTurn('derbyw',['You *won*. I clapped. Did you hear it? *Good*.','That was a *long* line. I had to move my *bucket*.',`They all went home on their *toes*. ${last.rows.some(r=>r.nm==='June')?'June':'Somebody'} waved. At a *leaf*.`]):inTurn('derbyl',['I held my *breath* at the end. I forgot to stop.','They all went home on their *toes*. Come again. They *will*.','Next time, wait for a *big* shadow. The big ones are worth it.']));
}
/** How it works, in a few lines */
async function derbyRules(s){
  await derbySay(s,[...(Opts.timing?['You get *ninety seconds*. Pull out as many bugs as you like.']:['There\'s *no clock* for you. You get *ten bugs* on the string, and all the time you want. When one comes out, another one swims in.']),
    'Only your *five longest* count. I lay them end to end on my *ruler*. The longest line *wins*.','*Big* shadows are *long* bugs. They pull harder, too. When the string is *red*, let go, '+(Opts.timing?'or it *snaps*.':'and they get *tired*.'),
    'Everybody gets *coins* at the end. A very long line gets a *present*, too.',
    Input.mode==='touch'?`*Tap* the shadow you want. Or move the *yellow marks* to it, and press *${Input.label('a')}*.`:`The *yellow marks* show who you throw to. Push any *direction* to choose somebody else.`]);
}
const derbyDuel=()=>{const d=derbyLog();return d.wins>=3&&!d.got.duel&&!d.got.duelwon;};
/** The first time, she brings it up herself */
async function derbyTold(s){
  setFlag('derby_told');const R=DERBY_REG.filter(k=>flag(DERBY_WHO[k].f)),L=R.map(k=>`*${DERBY_WHO[k].nm}*`);
  await derbySay(s,[`Shh. Come *closer*. ${derbyList(L)} wrote to me again. ${L.length>1?'They want':R[0]==='june'?'She wants':'He wants'} to fish here, with ${L.length>1?'*crumbs*':'a *crumb*'}.`,'So now there\'s a *derby*. Right here, at my pond. It\'s the *quietest* contest in the world.']);
  await derbyRules(s);await derbySay(s,'And everybody *whispers*. I\'m only strict about *that*.');
  if(await s.choose('plunk','Do you want to try it?',['I\'m ready','Not now'],{cancel:1})!==0)return derbySay(s,'Whenever you like. Just *ask* me. They\'re very good at *waiting*.');
  await derbySay(s,'They\'re *here* already. You didn\'t hear them. That\'s the *point*.');return derbyDay(s);
}
async function derbyAsk(s,old){await derbyOwed(s);
  if(derbyDuel()&&!flag('derby_duel')){setFlag('derby_duel');
    await derbySay(s,['You won *three times*. Nobody does *that*.','I never take part. I only hold the *ruler*. But I\'d like to, *once*. Just *you and me*.','I\'ll put a whole *cookie* in the water. Then the *big* ones come. My line is always *150 millimeters*.']);
    if(await s.choose('plunk','Well?',['You and me','Not now'],{cancel:1})===0)return derbyDay(s,true);return derbySay(s,'I\'ll keep the *cookie*. Ask me any time.');}
  const d=derbyLog(),L=derbyGuests(d.n).map(k=>DERBY_WHO[k].nm),C=[['The derby',()=>derbyDay(s)],...(derbyDuel()?[['You and me',()=>derbyDay(s,true)]]:[]),['How it works',async()=>{await derbyRules(s);return derbyAsk(s,old);}],['About my bugs',old],['Not now',null]];
  const i=await s.choose('plunk',`Shh. A *derby?* ${derbyCap(derbyList(L))} are here.${d.best?` Your longest line is *${d.best} mm*.`:''}`,C.map(c=>c[0]),{cancel:C.length-1});return C[i]&&C[i][1]?C[i][1]():undefined;
}
/** Has she something to give, or to tell, that comes before any contest? */
function derbyWaits(){
  const L=Fish.log(),n=plunkBugs(),t=plunkThings(),cards=cardsSent();
  if(!questPast('c1_crest')||G.quest==='c2'&&!flag('plunk_c2')||flag('plunk_parcel')&&!flag('plunk_met'))return true;
  if(!flag('crumb_gold')&&(!flag('plunk_five')||cards>(flag('plunk_n')||0)||cards>=CRUMBS.length))return true;
  return L.jar>=15||PLUNK_BUGS.some(q=>n>=q[1]&&!flag(q[0]))||PLUNK_THINGS.some(q=>t>=q[1]&&!flag(q[0]))||!!flag('gameDone')&&!flag('plunk_king')&&G.party.concat(G.box).some(b=>b&&(b.key==='king'||b.id==='king'));
}
/** She says once that there could be one, and what it takes */
async function derbyHint(s){
  setFlag('derby_hint');const n=Fish.kinds();
  await derbySay(s,['One day I\'d like to have a *derby* here. A very *quiet* one. For people with *crumbs*.',
    n<5?`First you should meet *five* different bugs on the string. ${n?`You've met *${numw(n)}*.`:''}`:'You\'ve met enough bugs for it. We only need somebody to fish *against*.',
    ...(DERBY_REG.some(k=>flag(DERBY_WHO[k].f))?[]:['Give *June*, *Rod* or *Pike* a crumb. They would *come*. I know they would.',DERBY_WHERE])]);
}
const DERBY_WHERE='*June* is at *Murky Pond*, *Rod* is in *Lilyport*, and *Pike* is in *Mushroom Hollow*.';
/** And from then on, at the end of whatever else she says, what is still missing */
async function derbyNeed(s){
  const n=Fish.kinds();if(n<5)return derbySay(s,`For the *derby* you still have to meet *${numw(5-n)}* more ${n===4?'kind':'kinds'} of bugs on the string.`);
  return derbySay(s,['For the *derby* we still need somebody to fish *against*. Give *June*, *Rod* or *Pike* a crumb.',DERBY_WHERE]);
}
{const n=MAPS.mossywoods&&MAPS.mossywoods.npcs.find(n=>n.id==='plunk');if(n&&n.talk){const was=n.talk;n.talk=async(s,e)=>{
  const ready=derbyReady();if(ready&&flag('derby_told')&&!derbyWaits())return derbyAsk(s,()=>was(s,e));
  const first=ready&&!flag('derby_told'),hint=!ready&&flag('plunk_five')&&hasCrest('moss')&&Fish.has()&&!derbyWaits(),again=flag('derby_hint');
  if(first&&!derbyWaits())return derbyTold(s);await was(s,e);if(hint&&!derbyReady()){await s.wait(10);await(again?derbyNeed:derbyHint)(s);}};}}
/** What June, Rod and Pike say about it, among the other things (fishing_folk.js) */
function derbyWord(k){
  if(derbyReady())return[{june:['There\'s a *derby* at Miss Plunk\'s pond, in *Mossy Woods*. Just ask her.','I\'ll be there. So will the *leaves*.'],rod:['Miss Plunk has a *derby* now, at her pond in *Mossy Woods*. Ask her about it.','I have a *spot* there. I don\'t move.'],pike:['There\'s a *derby* at Miss Plunk\'s pond, in *Mossy Woods*. Ask her. It\'s very *quiet*.','I sleep through *most* of it.']}[k]];
  return flag('plunk_done')&&Fish.has()&&Fish.kinds()<5?[`Miss Plunk wants to have a *derby* at her pond in *Mossy Woods*. She's waiting until you've met *five* different bugs.`]:[];
}
