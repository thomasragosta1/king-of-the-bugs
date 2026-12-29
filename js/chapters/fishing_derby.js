'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_derby.js — the Quiet Derby. Ninety seconds at Miss Plunk's pond, and everybody whispers.
//   Everybody you bring up counts, laid end to end on a ruler. The longest line wins. It's time for about ten dives.
//   Opens with five kinds on the string, Margo's crest, and a crumb for June, Rod or Pike (fishing_folk.js). Miss Plunk tells you about it.
//   Derby.on       true from the countdown until somebody wins
//   Derby.tick()   once a frame, on the bank (world/fishing.js calls it, and pick() between two casts) and under water (the dive does)
//   Derby.hud()    clock, ruler, who is ahead. Derby.strip(): the same, short, on top of a dive
//   The dives are ordinary ones: Fish.down(at,{derby:Derby,dive:{who,each,hud,cut,card:false}}). Nothing goes into the log, nobody is golden, and everybody goes home with a crumb.
//   Everybody else's strings are drawn before the start, with the second they come out. What you see at the end was never made up to fit yours.
//   Results: G.fish.derby={n: derbies finished, wins, line: longest line in mm, mean: about how long they are, long: longest bug, got:{p1 p2 p3 p4 m80 m105 m130 duel, duelwon: you won against her, but don't have the hat yet}}. Missing = never.
//     best and avg are from when only five bugs counted. They stay, and whatever they were good for still is.
//   Flags: derby_hint (she said there could be one), derby_told (she explained it), derby_new (…that everybody counts now), derby_duel (she asked for one herself).
// ─────────────────────────────────────────────────────────────
const DERBY_BANK=[30,40],DERBY_TIME=5400;
/** Throws without a clock: in a derby, and against her */
const DERBY_CALM=[8,11];
/** How long a line is, in mm, for somebody careful who takes whoever is closest: with the clock, and without it. `node tools/fishing.js --only derbyodds` measures it. Everybody else's lines are parts of this (DERBY_WHO) */
const DERBY_PAR=[780,630];
/** What swims in the pond on derby day: how many of each, and after how many without a big one the next one is big. duel: she put a whole cookie in. shadow: the ones you see from the bank, and one of those you can reach is always a long one (stock), so it pays to look before you throw */
const DERBY_WATER={open:{small:26,caddis:5,larva:1.6,dry:14},duel:{small:15,caddis:7,larva:4.2,dry:7},shadow:{small:24,caddis:5,larva:1}};
/** What changes in the last `left` frames: how many times as many long ones, and after how many without one the next is one */
const DERBY_LATE={left:1800,caddis:1.8,larva:2.5,dry:6};
/** Who comes. tot: how long their line gets, as a part of DERBY_PAR (docs/ENGINE.md says how often you should win). loud: everybody else says shh. one: a single string. dot: everybody on it is half a millimeter long. mm: from … to, whatever anybody else does */
const DERBY_WHO={
  june:{nm:'June',f:'crumb_june',sprite:'c2_june',tot:[.28,1.3],c:'#e89040',seat:['reeds','log','boat'],say:['Hello, you!','Not a weed!','You\'re no leaf!','Good morning!'],leaf:['Hello, leaf.','Sorry, leaf.']},
  rod:{nm:'Rod',f:'crumb_rod',sprite:'man5',tot:[.26,1.27],c:'#7888e8',seat:['log','reeds','boat'],say:['Same spot.','Didn\'t move.','Right here.','Not one step.']},
  pike:{nm:'Pike',f:'crumb_pike',sprite:'derby_pike',tot:[.24,.5],one:true,c:'#48b0a0',seat:['boat','reeds','log'],say:['Hm? Oh. Hello.','Was I asleep?']},
  margo:{nm:'Margo',sprite:'margo',tot:[.26,1.22],c:'#d85848',loud:true,seat:['log','reeds','boat'],say:['GOT ONE!','LOOK AT THEM!','HA! YES!','WHAT A STRING!']},
  noll:{nm:'Noll',f:'crumb_noll',sprite:'derby_noll',tot:[.03,.03],dot:true,c:'#a888d8',seat:['reeds','log','boat'],say:['They waved!','Hello, dots!','Another one!','Eight feet each!','Tiny! Perfect!']},
  pier:{nm:'the pier man',f:'crumb_pier',sprite:'derby_pier',tot:[.38,1.42],c:'#e05890',seat:['boat','log','reeds'],say:['They like it!','Nice snack!','Good morning!','Facing front!']},
  hugo:{nm:'Hugo',sprite:'kid1',tot:[.24,.62],c:'#e8c030',loud:true,seat:['reeds','log','boat'],say:['MINE!','It licked me!','I\'M SEVEN!','BIG ONE!']},
  plunk:{nm:'Miss Plunk',sprite:'plunk',mm:[870,1030],c:'#f0c030',seat:['bank'],say:['Hello, dears.','There you are.','Shh. Welcome.','Oh, a long one.']},
};
/** Where they sit, which way they look, and where the string goes in (tiles). tall: how much higher the ! goes. The reeds are right under the clock, so there it stays low. None of it is in your water, and none of it is on a path. hull: below this line (world pixels) the side of the boat is in front of them */
const DERBY_SEATS={reeds:{x:32,y:36,d:'right',tall:-9,to:[35.7,36.1]},log:{x:34,y:38,d:'right',up:5,to:[37,36.9]},boat:{x:36,y:41,d:'right',px:6,up:7,hull:657,to:[37.3,38.5]},bank:{x:31,y:41,d:'right',to:[36,41]}};
// Three of them buy their hats in the same shop. On derby day they wear the good one.
for(const[id,o]of[['derby_pike',{hatC:'#4a86a8',hatC2:'#e8e0c8',topC:'#5a6e88',innerC:'#e0d8b8',sleeveC:'#e0d8b8'}],['derby_noll',{hat:'beanie',hatC:'#8a68b8',hatC2:'#e8d8f8',topC:'#6a5a80',innerC:'#d8c8a0',sleeveC:'#d8c8a0',hair:'#e8e4e8'}],['derby_pier',{hat:'brim',hatC:'#d85070',hatC2:'#f8e8d0',topC:'#a84860',innerC:'#f0e8d8',sleeveC:'#f0e8d8',bottomC:'#4a5a80'}]])defChar(id,Object.assign({},CHARS.fisher,o));
// What Miss Plunk gives you for a better line than hers
GEAR.hat.fi_quiethat={name:'THE QUIET HAT',perk:'quiet',perkText:'Wild bugs notice you less'};Chars.looks.hat.fi_quiethat={hat:'rain',hatC:'#f8c828',hatC2:'#e8a420'};
{const W=Scenes.defs.wardrobe;if(W&&W.HINTS)W.HINTS.fi_quiethat='For a line that is longer than Miss Plunk\'s.';}

const derbyLog=()=>{const f=Fish.log(),d=f.derby&&typeof f.derby==='object'&&!Array.isArray(f.derby)?f.derby:f.derby={};for(const k of['n','wins','line','mean','long','best','avg'])d[k]=Math.max(0,+d[k]||0);d.n=Math.floor(d.n);d.wins=Math.floor(d.wins);if(!d.got||typeof d.got!=='object')d.got={};return d;};
const DERBY_REG=['june','rod','pike'];
const derbyReady=()=>Fish.has()&&flag('plunk_done')&&Fish.kinds()>=5&&hasCrest('moss')&&DERBY_REG.some(k=>flag(DERBY_WHO[k].f));
/** Three of them each time. Two of the three regulars, and the third seat goes around (as long as that can only be Margo, June always comes: somebody has to be good). If hardly anybody writes back yet, Margo and Hugo help out. */
function derbyGuests(n){
  const reg=DERBY_REG.filter(k=>flag(DERBY_WHO[k].f)),more=['margo','noll','pier'].filter(k=>!DERBY_WHO[k].f||flag(DERBY_WHO[k].f)),out=reg.length>2?(more.length>1?[['june','rod'],['june','pike'],['rod','june'],['rod','pike']]:[['june','rod'],['rod','june'],['june','pike']])[n%(more.length>1?4:3)]:[...reg];
  out.push(more[n%more.length]);for(const k of['margo','hugo'])if(out.length<3&&!out.includes(k))out.push(k);return out;
}
/** A string of bugs that is so long, the first one first: [{id,mm}] */
function derbyString(total){const L=[];let left=total;while(left>=8||!L.length){let mm=Math.round(chance(.2)?rnd(20,40):rnd(10,18));if(left-mm<8)mm=clamp(Math.round(left),8,45);L.push({mm,id:derbyWho(mm)});left-=mm;}return L;}
const derbyWho=mm=>{if(mm>25)return'larva';if(mm>16)return mm>20&&chance(.4)?'larva':'caddis';const L=['strider','backswim','boatman','glassworm'].filter(id=>{const[a,b]=Fish.range(id);return mm>=a-1&&mm<=b+1;});return L.length?pick(L):'glassworm';};
const derbyTh=n=>['1st','2nd','3rd','4th'][n-1]||n+'th',derbyCap=t=>t[0].toUpperCase()+t.slice(1);
/** 724 → '72.4 cm'. For the words of a script: a whole meter is a meter */
const derbyCm=v=>(v/10).toFixed(1).replace('.0','')+' cm';

const Derby={
  on:false,W:480,
  /** Everybody on their places. Whatever is changed here, close() puts back */
  open(ids,duel){const W=World,p=W.player,m=W.map,n=derbyLog().n;
    if(!this.was)this.was={m,x:p.x,y:p.y,dir:p.dir,plunk:(W.ent('plunk')||{}).dir,most:School.most};
    this.clean();Object.assign(this,{on:true,duel:!!duel,calm:!Opts.timing,throws:DERBY_CALM[duel?1:0],t:0,cd:200,left:DERBY_TIME,el:0,tries:DERBY_CALM[duel?1:0],line:[],tot:0,long:null,most:0,talk:[],shout:null,quit:false,hq:Input.hold,day:Math.random(),sel:null,chosen:false,picking:false,dry:0,rung:false,done:false,flash:null,said:null,n});
    W.place(p,DERBY_BANK[0],DERBY_BANK[1]);p.dir='right';p.emote=null;for(const f of W.tail||[])f.hidden=true;
    const c=W.cam;c.pan=null;c.follow=false;c.x=424;c.y=528;W.clampCam();
    this.hid=W.ents.filter(e=>!e.hidden&&(e.kind==='bug'||e.id==='hugo'&&ids.includes('hugo')));for(const e of this.hid)e.hidden=true;
    const pl=W.ent('plunk');if(pl)pl.dir='right';
    const prop=(type,x,y,w,o)=>{const q={type,def:OBJ[type],x,y,w,h:1,o:Object.assign({v:0},o),seed:0,derby:true};W.objs.push(q);return q;};
    const free=Object.keys(DERBY_SEATS);this.riv=ids.map(k=>{const D=DERBY_WHO[k],at=D.seat.find(q=>free.includes(q));free.splice(free.indexOf(at),1);const S_=DERBY_SEATS[at];let e;
      if(k==='plunk')e=pl||this.seat(k,S_);else e=this.seat(k,S_);
      if(at==='boat')prop('rowboat',36,41,2);
      const R={k,D,e,hull:S_.hull,d:S_.d,st:'idle',t:-rint(0,30),n:0,k_:0,x:S_.to[0]*TS+8,y:S_.to[1]*TS+9,bx:0,by:0,line:false,low:false,dip:0,up:null,all:[],tot:0,plan:this.plan(k,this.long_(k))};e.derby=R;return R;});
    if(!duel)prop('banner_bunting',26.25,37,5);
    School.clear();School.most=0;School.near=([x,y])=>!!this.can({x:x*TS+8,y:y*TS+9,st:'lie'});School.map=m;School.look();this.dryBig=0;this.fill();
    Fish.now={st:'done',t:99,d:'right',k:0,hn:Input.hold?Input.hold.n||0:-1,x:p.px+8,y:p.py+9,bx:p.px+8,by:p.py+9,o:{derby:this},res(){}};Fish.float=null;},
  seat(k,q){const D=DERBY_WHO[k],e=S.spawn({id:'derby_'+k,sprite:D.sprite,x:q.x,y:q.y,dir:q.d,solid:true})||World.ent('derby_'+k);e.px+=q.px||0;e.py-=q.up||0;e.zoff=(q.up||0)+(q.up?3:0);e.tall=q.tall||0;return e;},
  /** How long somebody's line is going to be, in mm. Some days the pond is slow for all of them (day), so somebody slow can win one, too. Everybody is out of practice the first time. Later June and Rod are in good form when you are */
  long_(k){const D=DERBY_WHO[k],d=derbyLog(),par=DERBY_PAR[this.calm?1:0],reg=k==='june'||k==='rod',u=clamp((this.day===undefined?Math.random():this.day)+rnd(-.13,.13),0,1),luck=reg&&d.n?1-Math.pow(1-u,1+.7*clamp((d.mean/par-1)*4,0,1)):u;return D.mm?rnd(...D.mm):par*lerp(D.tot[0],D.tot[1],luck)*(d.n?1:.6);},
  /** What comes out for somebody, and when (in frames from the start). They fish the way you do, a string every ten seconds, so their line is about as far along as yours at any moment, and "1st!" means something. T: how long it will be in the end */
  plan(k,T){const D=DERBY_WHO[k];if(D.one)return[{t:rint(3700,4900),L:derbyString(T)}];
    const n=D.dot?6:rint(8,9),w=Array.from({length:n},()=>rnd(.6,1.5)),all=w.reduce((a,b)=>a+b,0),L=w.map((q,i)=>({t:Math.round(560+i*4560/(n-1)+rnd(-110,110)),L:D.dot?Array.from({length:Math.max(1,Math.round(T*q/all/.5))},()=>({id:'tardigrade',mm:.5})):derbyString(T*q/all)}));
    // cutting it up leaves a bit over: the last string gets it, so the line is as long as it should be
    if(!D.dot){const b=L[n-1].L[0],d=Math.round(T)-L.reduce((m,q)=>m+q.L.reduce((m,b)=>m+b.mm,0),0);if(b)b.mm=clamp(b.mm+d,8,45);}
    if(D.leaf){const j=rint(3,5);L.splice(j+1,0,{t:(L[j].t+L[j+1].t)>>1,leaf:true});}return L;},
  /** Takes away what open() put there, but leaves you where you are */
  clean(){const W=World;for(const R of this.riv||[]){delete R.e.derby;if(R.k!=='plunk')W.ents=W.ents.filter(e=>e!==R.e);}W.ents=W.ents.filter(e=>!/^derby_/.test(e.id||''));W.objs=W.objs.filter(o=>!o.derby);for(const e of this.hid||[])e.hidden=false;this.riv=[];this.hid=[];},
  close(){const b=this.was,W=World,p=W.player;this.on=this.picking=false;this.was=null;if(!b)return;this.clean();School.most=b.most;Fish.float=null;
    if(W.map!==b.m)return;   // somewhere else already: World.load has seen to the rest
    Fish.now=null;School.near=null;School.clear();W.place(p,b.x,b.y);p.dir=b.dir;p.emote=null;W.spawnFollower();const pl=W.ent('plunk');if(pl&&b.plunk)pl.dir=b.plunk;W.cam.pan=null;W.cam.follow=true;W.snapCam();Fish.last=W.t;W._press=-40;},

  // ── the water ──
  /** In reach, and where you can see it: not under the tree by the bank, and not behind Miss Plunk's hat. The same goes for the crumb: if it would land on somebody's clothes, it goes past the bug instead, or to one side of it */
  can(s){if(s.y>=41*TS+2||s.x<32*TS&&s.y>40*TS)return null;const[x,y]=DERBY_BANK,b=Fish.beside(s,x,y,'right');if(!b)return null;const see=(u,v)=>u>=x*TS+25&&!(u<x*TS+40&&v>y*TS-14);
    if(see(b.x*TS+8,b.y*TS+9))return b;for(const[i,j]of[[13,0],[9,-10],[9,10]]){const u=s.x+i,v=s.y+j;if(see(u,v)&&v<41*TS+2&&School.wet(u,v)&&School.open(s.x,s.y,u,v))return{x:(u-8)/TS,y:(v-9)/TS};}return null;},
  /** Somebody new, in the water you see (shadow) and in the water you don't. If there was no big one for a while, this is one: luck shouldn't decide it */
  any(shadow,big){const Q=DERBY_WATER[shadow?'shadow':this.duel?'duel':'open'],fin=this.late();let id=wpick([['small',Q.small],['caddis',Q.caddis*(fin?DERBY_LATE.caddis:1)],['larva',Q.larva*(fin?DERBY_LATE.larva:1)]]);
    if(shadow){if(big)id='larva';}else if(id==='larva')this.dryBig=0;else if(++this.dryBig>(fin?DERBY_LATE.dry:Q.dry)){id='larva';this.dryBig=0;}if(id==='small')id=wpick([['strider',8],['backswim',6],['boatman',6],['glassworm',6]]);
    const u=id==='larva'?shadow?rnd(.6,1.1):Math.random()*(this.duel?1:Math.random()):rnd(.05,.9),mm=Fish.size(id,u);return{k:'bug',id,lv:5,u,gold:false,z:.42+mm*.0385};},
  /** The last half minute: now the long ones come, so it isn't over before it's over */
  late(){return!this.calm&&this.on&&this.left<=DERBY_LATE.left;},
  /** One more shadow. If you can't reach any long one right now, it is one, and you can */
  stock(){const p=World.player,near=q=>!!this.can(q),big=!School.list.some(s=>s.w.id==='larva'&&!s.gone&&!s.out&&near(s)),A=School.tiles.filter(([x,y])=>!School.list.some(s=>Math.hypot(s.x-x*TS-8,s.y-y*TS-9)<20)&&Math.hypot(x-p.x,y-p.y)>1.6),B=big?A.filter(([x,y])=>near({x:x*TS+8,y:y*TS+9})):A,F=B.length?B:A;if(!F.length)return null;const[x,y]=pick(F),s=School.make(this.any(true,big&&F===B),x*TS+8+rnd(-3,3),y*TS+9+rnd(-3,3),{till:rint(800,1500)});School.list.push(s);return s;},
  /** You come back from under water: the pond is full again, with a long one in it, and you can see all of them */
  fill(){const L=School.list;for(const s of L)if(!this.can(s)&&s.w.id==='larva')s.gone=true;School.list=L.filter(s=>!s.gone);for(let i=School.list.filter(s=>!s.out&&this.can(s)).length;i<6;i++){const s=this.stock();if(s)s.a=rnd(.4,.9);}},
  /** They stay where you can reach them, and they don't stay forever */
  fish(){let n=0;const L=School.list;for(const s of L)if(!s.gone&&!(s.hail>0))for(const o of L){const dx=s.x-o.x,dy=s.y-o.y;if(s!==o&&Math.abs(dx)<13&&Math.abs(dy)<10){const u=s.x+(Math.sign(dx)||(L.indexOf(s)<L.indexOf(o)?1:-1))*.25,v=s.y+(Math.sign(dy)||1)*.12;if(School.wet(u,v)&&School.open(s.x,s.y,u,v)){s.x=u;s.y=v;}}}   // side by side and never on top of each other, or you couldn't tell who the marks are on
    for(const s of L){if(s.gone||s.out)continue;if(!this.calm&&!s.call&&--s.till<0){s.out=true;s.life=0;continue;}s.life=900;if(this.can(s)){n++;s.off=0;}else if(++s.off>40&&(s.off%50===0||!s.to))School.home(s);}
    if(this.t%10===0&&n<6&&School.list.length<10)this.stock();},

  // ── between two casts: who is next? ──
  /** What you do next: {x,y,d,…} to throw there, 'stop', or null when it's over */
  next(){return new Promise(res=>{const n=Fish.now;if(!n){res(null);return;}n.res=v=>{this.picking=false;res(v);};this.picking=true;});},
  pick(n,hit,pt,b){if(!this.picking)return;World.player.dir='right';const end=v=>n.res(v);if(this.over()){end(null);return;}
    this.choose();for(const d of DIRN)if(Input.pressed(d))this.move(d);if(this.quit||b||pt&&Fish.onStop(pt)){this.quit=false;end('stop');return;}if(this.cd>0)return;
    if(pt){const q=World.tileAt(pt),s=this.who(q);if(s){this.sel=s;this.chosen=true;this.throw(end);return;}if(this.me(q)){this.throw(end);return;}const at=Fish.aim(q.x,q.y,q);if(at&&!at.path.length)end({x:at.x,y:at.y,d:'right',tap:true});else if(at)Fish.say('Too far!');else this.throw(end);return;}   // a tap anywhere else is a throw, too: nobody has time to aim
    if(hit)this.throw(end);},
  /** Who a finger means there (World.tileAt), and whether it means yourself */
  who(q){let s=null,k=this.me(q)?12:28;for(const o of School.list)if(this.ok(o)){const r=Math.hypot(o.x-q.px,o.y-q.py)-School.size(o.w)*5+3;if(r<k){k=r;s=o;}}return s;},
  me(q){const p=World.player;return Math.hypot(q.px-p.px-8,q.py-p.py-4)<16;},
  throw(end){const s=this.sel,b=s&&this.can(s);if(b)end({x:b.x,y:b.y,d:'right',tap:this.chosen,sh:s});else{const l=Fish.line(DERBY_BANK[0],DERBY_BANK[1],'right');end({x:l[l.length-1][0],y:l[l.length-1][1],d:'right'});}},
  ok(s){return!!s&&School.list.includes(s)&&!s.gone&&!s.out&&s.a>.3&&!!this.can(s);},
  /** The one with the marks around it: whoever is closest, until you choose somebody yourself. That one gets the crumb (Fish.want) */
  choose(){const p=World.player;if(this.ok(this.sel))return;this.chosen=false;let b=null,k=1e9;for(const s of School.list)if(this.ok(s)){const q=Math.hypot(s.x-p.px-8,s.y-p.py-9);if(q<k){k=q;b=s;}}this.sel=b;},
  move(d){const c=this.sel,[dx,dy]=DIRS[d];if(!c)return;let b=null,k=1e9;for(const s of School.list){if(s===c||!this.ok(s))continue;const ax=s.x-c.x,ay=s.y-c.y,f=ax*dx+ay*dy,g=Math.abs(ax*dy)+Math.abs(ay*dx);if(f<3)continue;const q=f+g*1.6;if(q<k){k=q;b=s;}}if(b){this.sel=b;this.chosen=true;Sfx('tick',{r:1.3,v:.6});}},

  // ── once a frame ──
  over(){return this.calm?this.tries<=0:this.left<=0;},
  tick(){const n=Fish.now;if(!this.on||!n||this.done)return;this.t++;const bank=n.st!=='dive';
    for(const q of this.talk)q.t--;this.talk=this.talk.filter(q=>q.t>0);if(this.shout&&--this.shout.t<=0)this.shout=null;
    if(bank){const h=Input.hold,l=this.hq;if(h&&Fish.onStop(h)&&(!l||!h.back&&Math.hypot(h.x-l.x,h.y-l.y)>40)){this.quit=true;Sfx('tick');}this.hq=h;if(this.quit&&n.st==='cast')Fish.reel();this.fish();}   // the button, while the crumb flies too
    for(const R of this.riv)this.act(R);
    if(this.cd>0){if(this.cd%60===0)Sfx('tick',{r:this.cd>60?.9:1.1,must:1});if(--this.cd===0){Sfx('ding',{v:.5});this.words(World.ent('plunk'),'Go.',60);}return;}
    if(this.over()){if(bank&&n.st==='cast')Fish.reel();return;}
    if(this.calm){const to=(this.throws-this.tries+.85)/this.throws*DERBY_TIME;if(this.el<to)this.el=Math.min(to,this.el+3);return;}
    this.left--;this.el++;if(this.left===DERBY_LATE.left){this.dryBig=99;Sfx('rumble',{v:.6});}else if(this.left===900){Sfx('bell',{v:.55});this.words(World.ent('plunk'),'Fifteen seconds.',110);}else if(this.left<=300&&this.left>0&&this.left%60===0)Sfx('tick',{r:1.5,must:1});if(this.left===0){Sfx('bell',{v:.6});Input.buzz(40);}},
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
  score(R,q){const D=R.D,e=R.e;if(q.leaf){this.words(e,pick(D.leaf),80,'#d8f8b0');return;}const was=this.place(),mm=q.L.reduce((n,b)=>n+b.mm,0),t=D.say[R.n++%D.say.length];this.add(R,q);Sfx('pop',{r:.8,v:.35});
    this.words(e,t,80,D.loud?'#ffd0a0':'#fff');this.shout={R,text:t,mm,t:96};if(D.one)e.emote={k:'!',t:30};
    if(D.loud)for(const o of[...this.riv.filter(o=>o!==R&&!o.D.one).map(o=>o.e),World.ent('plunk')])if(o&&!this.talk.some(t=>t.e===o))this.talk.push({e:o,text:'Shh!',t:rint(44,60),c:'#c8e8ff'});
    if(this.tot&&this.place()>was)this.flash={t:40,c:'#ff9880'};},
  add(R,q){R.all.push(q.L);for(const b of q.L)R.tot+=b.mm;},
  /** Whatever they would have brought up by the end */
  flush(){for(const R of this.riv)for(const q of R.plan.splice(0))if(!q.leaf)this.add(R,q);},

  // ── yours ──
  place(){return 1+this.riv.filter(R=>R.tot>this.tot).length;},
  /** A whole string, onto the ruler: one after the other */
  mine(list){const L=list.filter(q=>q.w.k==='bug').map((q,i)=>({id:q.w.id,mm:q.mm,t:-i*4})),was=this.place();if(!L.length)return;const mm=L.reduce((n,b)=>n+b.mm,0);this.line.push(L);this.most=Math.max(this.most,L.length);for(const b of L)if(!this.long||b.mm>this.long.mm)this.long=b;
    this.tot=Math.round((this.tot+mm)*10)/10;const p=this.place(),up=p<was&&this.riv.some(R=>R.tot>0);Fish.say(`+${derbyCm(mm)}!${up?` You're ${derbyTh(p)}!`:''}`,up?'#ffe050':'#c8f8ff');Sfx('count',{r:1+Math.min(1,mm/200)});if(up){Sfx('star',{v:.6});this.flash={t:40,c:'#ffe050'};}},
  /** Who is where: the one right in front of you, or right behind you */
  status(){const p=this.place(),m=derbyCm(this.tot),L=[...this.riv].sort((a,b)=>b.tot-a.tot),you=this.tot?`you have ${m}`:'you have nothing yet';if(!this.tot&&!L[0].tot)return'Nobody has a bug yet. Shh.';
    if(p===1)return L[0].tot?`1st! You have ${m}, ${L[0].D.nm} has ${derbyCm(L[0].tot)}.`:`1st! You have ${m}.`;const R=L[p-2];return`${derbyTh(p)}. ${derbyCap(R.D.nm)} has ${derbyCm(R.tot)}, ${you}.`;},

  // ── all of it ──
  /** One derby. Returns what the card needs, or null if you stopped */
  async contest(s){const W=World,m=W.map;
    if(Test.fast){for(let i=0;i<this.throws;i++)this.mine([1,2,3,4].map(()=>{const w=this.any();return{w,mm:Fish.size(w.id,w.u)};}));return this.end();}
    for(;;){const at=await this.next();if(W.map!==m||!Fish.now)return null;
      if(at==='stop'){if(await s.choose('plunk','Do you want to *stop?* That\'s *all right*.',['Keep going','Stop here'],{cancel:0})===1)return null;this.hq=Input.hold;this.quit=false;continue;}
      if(!at)break;const H=await Fish.down(at,{derby:this,tap:at.tap,water:WATERS.mossywoods,dive:{who:()=>this.any(),each:()=>this.tick(),hud:()=>this.strip(),cut:()=>!this.calm&&this.left<=0,card:false}});if(W.map!==m||!Fish.now)return null;
      Fish.set('done');Fish.log().dives++;this.fill();if(H){this.mine(H.list);if(this.calm)this.tries--;}}
    return this.end();},
  end(){this.done=true;this.flush();const d=derbyLog(),you={you:true,nm:G.name,all:this.line,tot:this.tot,c:'#58b0f0'},rows=[you,...this.riv.map(R=>({nm:derbyCap(R.D.nm),sprite:R.D.sprite,all:R.all,tot:R.tot,c:R.D.c}))].map((r,i)=>[r,i]).sort((a,b)=>b[0].tot-a[0].tot||a[1]-b[1]).map(q=>q[0]),place=rows.indexOf(you)+1;
    const r={rows,place,duel:this.duel,coins:0,tot:this.tot,long:this.long,most:this.most,was:d.line};
    if(this.duel){r.win=place===1&&this.tot>0;return r;}
    r.first=!d.got['p'+place];r.coins=(r.first?[300,200,120,60]:[80,50,30,15])[place-1]||0;r.longest=!!this.long&&this.riv.every(R=>R.all.every(L=>L.every(q=>!(q.mm>this.long.mm))));if(r.longest)r.coins+=40;
    r.rec=this.tot>d.line;d.mean=d.mean?lerp(d.mean,this.tot,.35):this.tot;d.n++;if(place===1)d.wins++;d.got['p'+place]=1;d.line=Math.max(d.line,this.tot);if(this.long)d.long=Math.max(d.long,this.long.mm);G.money=Math.max(0,G.money+r.coins);return r;},

  // ── drawing ──
  /** In the water: whoever is coming to somebody else's crumb. And the marks around yours */
  drawUnder(){for(const R of this.riv){if(R.st!=='come'||!R.plan[0]||R.plan[0].leaf||R.D.dot)continue;const k=R.t/40,q=R.plan[0].L[0],z=.42+q.mm*.0385,im=BugArt.mini(q.id,'left',(R.t>>3)&1,{sil:'#0c2440'});X.save();X.globalAlpha=.45*k;X.imageSmoothingEnabled=false;X.drawImage(im,R.x+22*(1-k)-8*z,R.y+4+9*(1-k)-7*z,16*z,14*z);X.restore();}},
  drawOver(){const n=Fish.now;
    const on=this.picking&&this.cd<=0,s=on?this.sel:n&&n.want&&n.st==='cast'?n.want:null;   // they stay on it, fainter, while the crumb flies
    if(s){X.globalAlpha=on?1:.5;const z=School.size(s.w),w=Math.round(8*z+4+Math.sin(World.t*.18)*1.2),h=Math.round(6*z+3+Math.sin(World.t*.18)*.8),x=Math.round(s.x),y=Math.round(s.y);for(const[c,o]of[['#12203a',1],['#ffe050',0]]){X.fillStyle=c;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const u=x+i*w+o*.5,v=y+j*h+o*.5;X.fillRect(i<0?u:u-5,v-(j>0?1.5:0),5,1.5);X.fillRect(i<0?u:u-1.5,j<0?v:v-4.5,1.5,4.5);}}X.globalAlpha=1;}
    for(const R of this.riv){
      if(R.line){const[ax,ay]=this.tip(R),by=R.by-3+(R.low?3:0)+Math.max(R.dip,Math.sin(World.t*.08+R.x)*.6),mx=(ax+R.bx)/2,my=(ay+by)/2+(R.low?0:7);X.strokeStyle=R.low?'#fff':'rgba(255,255,255,.75)';X.lineWidth=.6;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo(mx,my,R.bx,by);X.stroke();
        const x=Math.round(R.bx*2)/2,y=Math.round(by*2)/2;X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,R.low?3:5);X.fillStyle=R.D.c;X.fillRect(x-2,y-1.5,4,2);if(!R.low){X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);}}
      const u=R.up;if(u){if(u.q.leaf)X.drawImage(ItemArt.get('leafwrap'),Math.round(u.x-8),Math.round(u.y-8),16,16);else if(R.D.dot)for(let i=0;i<Math.min(9,u.q.L.length);i++){const k=(World.t+i*5>>3)&1;X.fillStyle='#fffbe8';X.fillRect(u.x-.5+k*.5+(i&1),u.y+3-k*.5+i*2.5,1.5,1.5);}
        else u.q.L.slice(0,6).forEach((b,i)=>{const z=clamp(.4+b.mm*.022,.6,1.3),im=BugArt.mini(b.id,i&1?'right':'left',(World.t+i*7>>4)&1);X.drawImage(im,Math.round(u.x-im.width*z/2+(i&1?2:-2)),Math.round(u.y-im.height*z/2+i*9),im.width*z,im.height*z);});}}},   // the whole string, one under the other
  /** The clock, in both pictures */
  clock(){const s=Math.ceil(this.left/60);return this.calm?this.over()?'All done!':`${this.tries} ${this.tries===1?'throw':'throws'} left`:this.over()?'Time!':`${s/60|0}:${String(s%60).padStart(2,'0')}`;},
  hot(){return!this.calm&&this.left<=900;},
  hud(){const n=Fish.now,W=480;if(this.done||n&&n.st==='dive')return;
    for(const q of this.talk)this.bubble(q);
    if(this.cd>0&&!this.duel)for(const R of this.riv)this.bubble({e:R.e,text:derbyCap(R.D.nm),t:99,c:'#ffe890'});
    const hot=this.hot(),late=this.over(),w=this.calm?172:98;cutRect(W/2-w/2,8,w,42,'#12141f',7);cutRect(W/2-w/2+2,10,w-4,38,hot?(this.left%60>30||late?'#b83028':'#8a2420'):'#1d3a56',6);T(this.clock(),W/2,38,this.calm?24:28,hot?'#ffe8c0':'#fff','center','bold');
    if(!late)Fish.stopButton(this.quit,0,'Stop');   // the way out
    if(this.cd>0&&this.cd<=180){const k=Math.ceil(this.cd/60),q=1-(this.cd%60)/60;TO(String(k),W/2+8,268-q*6,64,'#fff','center','bold');}
    this.ruler();},
  /** On top of a dive (below, while everybody flies out of the water): the clock, and everybody's line as a race to the right. Yours is the gold one. Under it, now and then, what somebody up there just said */
  strip(){const land=Scenes.is('dive')&&Scenes.top.d.st==='out',y=land?374:6,hot=this.hot(),x0=this.calm?14:104,w=(this.calm?368:278)-46,all=Math.max(DERBY_PAR[0],this.tot,...this.riv.map(R=>R.tot))*1.04,k=w/all,fl=this.flash;if(fl&&--fl.t<=0)this.flash=null;
    cutRect(6,y,384,46,'#12141f',7);cutRect(8,y+2,380,42,'#1d3a56',6);if(!this.calm){cutRect(8,y+2,88,42,hot?this.left%60>30||this.over()?'#b83028':'#8a2420':'#28506e',6);T(this.clock(),52,y+33,28,hot?'#ffe8c0':'#fff','center','bold');}
    const b=y+26;cutRect(x0,b,w,14,'#12141f',4);cutRect(x0+2,b+2,w-4,10,'#0c2234',3);if(this.tot)cutRect(x0+2,b+2,Math.max(6,this.tot*k-2),10,fl&&(!Opts.flash||fl.t%10<6)?fl.c:'#f8c838',3);
    this.flags(x0,k,b,b+14,w,18);if(this.tot||this.riv.some(R=>R.tot))T(derbyTh(this.place()),384,y+34,22,this.place()===1?'#ffe050':'#fff','right','bold');
    const q=this.shout;if(q&&!this.over()){const a=clamp(q.t/12,0,1)*clamp((96-q.t)/8,0,1);X.globalAlpha=a;TO(`${derbyCap(q.R.D.nm)}: ${q.text} +${derbyCm(q.mm)}`,14,land?y-14:y+70,20,q.R.D.c==='#d85848'?'#ff9a88':mixHex(q.R.D.c,'#ffffff',.45),'left','bold');X.globalAlpha=1;}
    if(this.over())TO('Time!',GW/2,land?y-16:120,44,'#ffe890','center','bold');},
  /** A little flag for everybody else, standing where their line ends. side by side, never on top of each other */
  flags(x0,k,top,foot,w,z){const L=[...this.riv].filter(R=>R.tot>0).sort((a,b)=>a.tot-b.tot);let last=-99;for(const R of L){R.fu=Math.round(Math.max(x0+R.tot*k-z/2,last+z+1));last=R.fu;}for(let i=L.length-1,u=x0+w-z+1;i>=0;i--,u-=z+1)L[i].fu=Math.min(L[i].fu,Math.round(u));
    for(const[c,q]of[['#12141f',3],[0,1]])for(const R of L){const a=Math.round(x0+R.tot*k)+.5;X.strokeStyle=c||R.D.c;X.lineWidth=q;X.beginPath();X.moveTo(a,foot);X.lineTo(a,top);X.lineTo(R.fu+z/2,top-3);X.stroke();}   // all the poles first
    for(const R of L){cutRect(R.fu,top-z-2,z,z,'#12141f',3);cutRect(R.fu+1,top-z-1,z-2,z-2,R.D.c,3);T(derbyCap(R.D.nm)[0],R.fu+z/2,top-5,18,INK,'center','bold');}},
  /** What somebody says, over their head. Miss Plunk sits right in front of you, so hers is below her, or it would look like yours */
  bubble(q){const c=World.cam,w=textW(q.text,18,'bold')/2+8,up=q.e.derby&&q.e.derby.up,low=q.e.id==='plunk',x=clamp((q.e.px+8-c.x)*2,w,472-w),y=clamp((q.e.py-c.y)*2+(low?52:up?-66:q.e.emote?-50:-30),64,326);TO(q.text,x,y,18,q.c,'center','bold');},
  /** Everybody you had, end to end, and a flag for everybody else. A color for each string */
  ruler(){const y0=340,x0=16,w=448,top=Math.max(DERBY_PAR[0]*.6,this.duel?DERBY_WHO.plunk.mm[1]*1.05:0,this.tot*1.06,...this.riv.map(R=>R.tot*1.04)),k=w/top;cutRect(4,y0-6,472,96,'#12141f',7);cutRect(6,y0-4,468,92,'#1d3a56',6);
    const fl=this.flash;if(fl&&--fl.t<=0)this.flash=null;T(this.cd>0?this.calm?`You have ${numw(this.throws)} throws, and no clock.`:'Everybody on your string counts.':this.status(),x0,y0+18,20,fl&&(!Opts.flash||fl.t%10<6)?fl.c:'#fff','left','bold');
    const y=y0+48,h=28;cutRect(x0-4,y-2,w+8,h+10,'#5a3c18',4);cutRect(x0-2,y,w+4,h+6,'#e8c470',3);for(let mm=100;mm<top-20;mm+=100)T(String(mm/10),Math.round(x0+mm*k)-3,y+20,18,'#b08838','right','bold');X.fillStyle='#8a5a20';for(let mm=0;mm<=top;mm+=10){const a=x0+mm*k;X.fillRect(Math.round(a),y+h+6-(mm%100?mm%50?4:6:10),mm%100?1:2,mm%100?mm%50?4:6:10);}
    X.imageSmoothingEnabled=false;let x=x0;this.line.forEach((L,i)=>L.forEach((b,j)=>{if(++b.t<0)return;const q=b.mm*k,g=b.t<14?1+Math.sin(b.t/14*Math.PI)*.5:1,iw=Math.max(11,Math.min(q*1.15,30))*g,ih=iw*.875;X.fillStyle=['#a8dcf0','#c0ecb8','#f8d8a0','#e8c8f0','#f8c0b8'][i%5];X.fillRect(Math.round(x),y+2,Math.ceil(q),h-3);if(!j){X.fillStyle='#5a3c18';X.fillRect(Math.round(x),y+2,1,h-3);}X.drawImage(BugArt.mini(b.id,'right',(World.t+j*3>>4)&1),Math.round(x+q/2-iw/2),Math.round(y+h/2+(j&1?4:-4)-ih/2),iw,ih);x+=q;}));
    this.flags(x0,k,y,y+5,w,19);if(this.tot){X.fillStyle='#fff';X.fillRect(Math.round(x)-1,y-4,3,h+8);}},
};

{const ent=World.drawEnt,under=Fish.drawUnder,over=Fish.drawOver,label=Fish.label;
  World.drawEnt=function(e){let R=null;if(Derby.on&&!e.moving){if(e.derby&&e.derby.k_!==null&&e.derby.st!=='hold')R=e.derby;else if(e===this.player&&Fish.now&&Fish.now.st==='done'&&!Derby.done)R={d:'right',k_:0};}
    const hull=Derby.on&&e.derby&&e.derby.hull;if(hull){X.save();X.beginPath();X.rect(e.px-60,e.py-60,160,hull-e.py+60);X.clip();}
    const draw=Chars.draw;if(R)Chars.draw=(g,id,x,y)=>Chars.rod(g,id,x,y,R.d,R.k_||0,{});try{return ent.call(this,e);}finally{Chars.draw=draw;if(hull)X.restore();}};
  Fish.drawUnder=function(){under.call(this);if(Derby.on)Derby.drawUnder();};
  Fish.drawOver=function(){over.call(this);if(Derby.on)Derby.drawOver();};
  Fish.label=function(){return Derby.on&&Derby.picking&&!Dialog.active?Derby.cd>0||Derby.over()?'':'Throw':label.call(this);};}

// ═════════════ THE CARD ═════════════
const DERBY_SAYS=['','You win! Everybody claps with two fingers.','Second! Nobody breathed at the end.','Third! Somebody whispers "well done".','Fourth. The bugs liked you best.'];
Scenes.register('derby_card',{
  enter(a){this.a=a;this.sent=false;this.ready=104+a.rows.length*14;UI.setFocus(a.duel&&a.win?'done':'again','derby_card');Sfx('paper');if(Test.fast)Scenes.pop('done');},
  at(i){return 10+(this.a.rows.length-1-i)*14;},   // the last place first
  update(){const n=this.a.rows.length,t=this.t;for(let i=0;i<n;i++)if(t===this.at(i))Sfx(i?'pop':'star',{r:1+(n-i)*.08});if(t===14+n*14){Sfx(this.a.place===1?'applause':'ding',{v:.45});if(this.a.coins)Sfx('coin',{v:.7});}
    if(t<this.ready&&(Input.pressed('a')||Input.tap))this.ready=clamp(t+50,this.ready,170+n*14);   // everybody is still tapping when the time is up: first you get to read it, a second and a half at least
    if(t>30+n*14&&(Input.pressed('b')||Input.pressed('start'))){Sfx('back');this.go('done');}},
  go(v){if(!this.sent){this.sent=true;Scenes.pop(v);}},
  draw(){const a=this.a,t=this.t,n=a.rows.length,top=Math.max(200,...a.rows.map(r=>r.tot)),k=366/top;UI.begin('derby_card');UI.backdrop('#2c6078','#28586e');UI.header(a.duel?'YOU AND MISS PLUNK':'THE QUIET DERBY');X.imageSmoothingEnabled=false;
    a.rows.forEach((r,i)=>{const q=t-this.at(i);if(q<0)return;const x=8+(1-ease.out(clamp(q/12,0,1)))*300,y=44+i*51;cutRect(x,y,464,48,'#161a28',5);cutRect(x+2,y+2,460,44,r.you?'#ffe9a0':'#fffaf0',4);
      cutRect(x+7,y+9,30,32,['#f0b830','#c4ccd8','#d08a50'][i]||'#b8b0a0',4);T(String(i+1),x+22,y+33,24,INK,'center','bold');cutRect(x+42,y+6,38,38,'#48587c',3);X.drawImage(Chars.portrait(r.you?'player':r.sprite,{mood:i?'':'happy'}),x+43,y+7,36,36);
      T(r.nm,x+88,y+20,textW(r.nm,20,'bold')>200?18:20,INK,'left','bold');T(derbyCm(r.tot),x+454,y+20,22,i?'#4a5470':'#b8780c','right','bold');
      let u=x+88;cutRect(u-2,y+25,370,21,'#d8c8a0',3);r.all.forEach((L,j)=>{const w=L.reduce((n,b)=>n+b.mm,0)*k,b=L.reduce((m,b)=>b.mm>m.mm?b:m);X.fillStyle=['#a8dcf0','#c0ecb8','#f8d8a0','#e8c8f0','#f8c0b8'][j%5];X.fillRect(Math.round(u),y+26,Math.max(1,Math.round(w)-1),19);const iw=Math.min(w-1,22),ih=iw*.875;if(iw>7)X.drawImage(BugArt.mini(b.id,'right',(t>>4)&1),Math.round(u+w/2-iw/2),Math.round(y+35.5-ih/2),iw,ih);u+=w;});});   // a color for each string, and the longest one on it
    if(t<14+n*14)return;const y=47+n*51,h=a.duel?116:373-y;cutRect(8,y,464,h,'#161a28',5);cutRect(10,y+2,460,h-4,'#e4f4e0',4);let v=y+28;const line=(l,r,c=INK,b)=>{T(l,22,v,20,c,'left',b);if(r)T(r,458,v,20,'#8a5a08','right','bold');v+=25;};
    if(a.duel){const p=a.rows.find(r=>!r.you),d=Math.round(Math.abs(a.tot-p.tot)*10)/10;line(a.win?'You win! Miss Plunk puts down the ruler.':d<100?'So close. Miss Plunk is smiling.':'Miss Plunk wins. She says thank you.','','#2c6a48','bold');
      line(d?`${a.win?'Your':'Her'} line is ${derbyCm(d)} longer.`:'Both lines are the same!');if(a.most)line(`Most on one string: ${a.most}`);if(a.long)line(`Your longest: ${Math.round(a.long.mm)} mm, ${BUGS[a.long.id].name}`);}
    else{line(DERBY_SAYS[a.place]||DERBY_SAYS[4],'','#2c6a48','bold');const pay=a.coins-(a.longest?40:0);line(`${derbyTh(a.place)} place${a.first?', for the first time':''}`,`+${pay} coins`);
      if(a.long)line(`Your longest: ${Math.round(a.long.mm)} mm, ${BUGS[a.long.id].name}`,a.longest?'+40 coins':'');line(a.rec?`Your line: ${derbyCm(a.tot)}. That's your record!`:`Your record: ${derbyCm(a.was)}`,'',a.rec?'#b8480c':INK,a.rec?'bold':undefined);}
    if(t<this.ready)return;const go=a.duel&&a.win;if(!go&&UI.btn('again',14,380,222,44,'Again',{color:'#f8d868',size:22}))this.go('again');if(UI.btn('done',go?130:244,380,222,44,'Done',{size:22}))this.go('done');},
});

// ═════════════ MISS PLUNK ═════════════
const derbySay=(s,t)=>s.say('plunk',t),derbyList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
/** [what for, how long, how long it had to be when only five bugs counted, what she says, giving it] */
const DERBY_LINES=[
  ['m80',600,80,'is longer than my *arm*. I measured my arm *twice*.',s=>s.give('silknet',5)],
  ['m105',850,105,'is longer than my *ruler*. I had to use my *bucket*.',s=>s.money(300)],
  ['m130',1000,130,'is so long that the end of it is in the *bushes*.',s=>s.give('growjelly',1)],
];
/** Autosave waits while a script runs, and this one can go on for half an hour. So: after every contest, and after every present */
const derbySave=()=>{if(currentSlot!==null)Save.write();};
/** Presents for a long line, each of them once, and never two on one day: there is still something to come back for. A line from the old days still counts */
async function derbyGifts(s,l){const d=derbyLog();for(const[f,mm,old,t,give]of DERBY_LINES)if((d.line>=mm||d.best>=old)&&!d.got[f]){d.got[f]=1;await derbySay(s,d.line>=mm?l+' '+t:'This is for your *five longest*. I hadn\'t *forgotten*.');await give(s);derbySave();return;}}
/** Her hat, for a line that's longer than hers */
async function derbyHat(s){await derbySay(s,'You *won*. I could almost *speak up*. This is my *good* hat. Bugs don\'t hear you coming in it.');await s.gear('hat','fi_quiethat',false);const g=derbyLog().got;g.duel=1;delete g.duelwon;derbySave();}
/** Whatever she still has for you, because the game was closed before she could give it to you */
async function derbyOwed(s){if(derbyLog().got.duelwon)await derbyHat(s);await derbyGifts(s,'Your longest line');}
/** From the first ripple to the card. Again and again, if you like. The card is the last word: afterwards she only speaks if she has a present for you */
async function derbyDay(s,duel){
  const m=World.map;let last=null;await s.fadeOut(14);
  try{for(let again=true;again;){again=false;Derby.open(duel?['plunk']:derbyGuests(derbyLog().n),duel);s.music('sneaking');await s.fadeIn(14);
      const r=await Derby.contest(s);if(World.map!==m)return;Fish.float=null;if(!r)break;last=r;const d=derbyLog();Sfx('applause',{v:.3});await s.wait(30);
      if(r.win)d.got.duelwon=1;derbySave();const go=await Scenes.push('derby_card',r);if(!duel)await derbyGifts(s,'That line');
      if(go==='again'){again=true;await s.fadeOut(12);}}
    await s.fadeOut(12);
  }finally{Derby.close();if(World.map===m)s.mapMusic();if(Fx.cover>0||Fx.tw)Fx.to(0,Test.fast?1:14);}
  if(World.map!==m)return;s.face('player','plunk');
  if(duel&&last&&last.win)return derbyHat(s);
}
const derbyDuel=()=>{const d=derbyLog();return d.wins>=3&&!d.got.duel&&!d.got.duelwon;};
/** The first time, she brings it up herself. Two boxes, and the question */
async function derbyTold(s){
  setFlag('derby_told');setFlag('derby_new');const L=DERBY_REG.filter(k=>flag(DERBY_WHO[k].f)).map(k=>`*${DERBY_WHO[k].nm}*`);
  await derbySay(s,[`Shh. ${derbyList(L)} ${L.length>1?'are':'is'} here for a *derby*. You didn't hear a thing. That's the *point*.`,
    `${Opts.timing?'You get *ninety seconds*':`You get *${numw(DERBY_CALM[0])} throws*, and no clock`}. I lay *everybody* you bring up *end to end*. The *longest line* wins.`]);
  if(await s.choose('plunk','And *whisper*. Ready?',['I\'m ready','Not now'],{cancel:1})!==0)return derbySay(s,'Just *ask* me. They\'re very good at *waiting*.');
  return derbyDay(s);
}
async function derbyAsk(s,old){await derbyOwed(s);const d=derbyLog();
  if(!flag('derby_new')){setFlag('derby_new');if(d.n)await derbySay(s,`I used to measure only your *five longest*. The short ones were *sad*. Now *everybody* counts.`);}
  if(derbyDuel()&&!flag('derby_duel')){setFlag('derby_duel');
    await derbySay(s,'You won *three times*. Nobody does *that*. I only hold the *ruler*. But I\'d like to try it, *once*.');
    if(await s.choose('plunk','Just *you and me*. I should tell you: my line is always about *one meter*.',['You and me','Not now'],{cancel:1})===0)return derbyDay(s,true);return;}
  const L=derbyGuests(d.n).map(k=>DERBY_WHO[k].nm),C=[['The derby',()=>derbyDay(s)],...(derbyDuel()?[['You and me',()=>derbyDay(s,true)]]:[]),['About my bugs',old],['Not now',null]];
  const i=await s.choose('plunk',`A *derby?* ${derbyCap(derbyList(L))} are here.${d.line?` Your longest line is *${derbyCm(d.line)}*.`:''}`,C.map(c=>c[0]),{cancel:C.length-1});return C[i]&&C[i][1]?C[i][1]():undefined;
}
/** Has she something to give, or to tell, that comes before any contest? */
function derbyWaits(){
  const L=Fish.log(),n=plunkBugs(),t=plunkThings(),cards=cardsSent();
  if(!questPast('c1_crest')||G.quest==='c2'&&!flag('plunk_c2')||flag('plunk_parcel')&&!flag('plunk_met'))return true;
  if(!flag('crumb_gold')&&(!flag('plunk_five')||cards>(flag('plunk_n')||0)||cards>=CRUMBS.length))return true;
  return L.jar>=15||PLUNK_BUGS.some(q=>n>=q[1]&&!flag(q[0]))||PLUNK_THINGS.some(q=>t>=q[1]&&!flag(q[0]))||!!flag('gameDone')&&!flag('plunk_king')&&G.party.concat(G.box).some(b=>b&&(b.key==='king'||b.id==='king'));
}
/** That there could be one, and what it takes. Then every other time, instead of what she says about your bugs, what is still missing. One box */
async function derbyHint(s){
  const first=!flag('derby_hint'),n=Fish.kinds();setFlag('derby_hint');
  return derbySay(s,first?`One day, I'd like to have a *derby* here. A very *quiet* one. ${n<5?'First you should meet *five* different bugs.':'We only need somebody to fish *against*.'}`:n<5?`Meet *${numw(5-n)}* more ${n===4?'kind':'kinds'} of bugs, and we can have our *derby*.`:`${cardNext()} We need somebody for our *derby*.`);
}
{const n=MAPS.mossywoods&&MAPS.mossywoods.npcs.find(n=>n.id==='plunk');if(n&&n.talk){const was=n.talk;n.talk=async(s,e)=>{
  const ready=derbyReady();if(ready&&flag('derby_told')&&!derbyWaits())return derbyAsk(s,()=>was(s,e));
  const first=ready&&!flag('derby_told'),hint=!ready&&flag('plunk_five')&&hasCrest('moss')&&Fish.has()&&!derbyWaits();
  if(first&&!derbyWaits())return derbyTold(s);if(hint&&(!flag('derby_hint')||!(folkTurn.derby=!folkTurn.derby)))return derbyHint(s);return was(s,e);};}}
/** What June, Rod and Pike say about it, among the other things (fishing_folk.js) */
function derbyWord(k){
  return derbyReady()?[`There's a *derby* at Miss Plunk's pond, in *Mossy Woods*. ${{june:'I\'ll be there. So will the *leaves*.',rod:'I have a *spot* there. I don\'t move.',pike:'I sleep through *most* of it.'}[k]}`]:[];
}
