'use strict';
// ─────────────────────────────────────────────────────────────
// dive.js — under water. The rules of a dive, without a picture.
//   The crumb goes down by itself, about three quarters of the way, and nobody bites on the way there. Then it's your turn:
//   roll the reel and it comes home, notch by notch. Stop, and it hangs there, and after a while it sinks a little. Nothing ever punishes turning.
//   The first one takes the crumb. The next one holds on to the first one's leg. And so on. Small ones grab at anything that comes by.
//   Big ones didn't get big by being careless: they look at it first, and only a crumb that comes slowly is one they'd go for. So your pace is what you are good at.
//   After each grab the ones close by are startled for a moment, and a crumb that nobody moves is old news: hanging in one place gets you one, not all of them.
//   At the surface a ring closes around everybody once. Press when it is gold, and they fly higher, and one or two more jump on.
//   Dive.make(o)                 a dive, as one plain object (d). Nobody needs a picture to play it. o:
//     water, first               where, and who it was meant for. first comes right away
//     must                       takes hold first and can't be shaken off · alone: nobody else is there · easy: no trouble, and the crumb lasts forever
//     giant                      the big one that is down there today (js/world/divebig.js) · boss: must is the horseshoe crab · boil: twice as many, nobody is shy
//     who                        a contest says who swims there. No things, no gold, no giants then
//     each, hud, cut, over, tell, teller, card      for the picture: js/world/divescene.js
//   Dive.step(d,C,hit,stop)      one frame. C: Input.crank.read(), hit: a press or a tap, stop: B
//   Dive.haul(d)                 what came up: [{w,mm,stars,clean}…], the first one first
//   Scenes.push('dive',{d,at})   the same with a picture
//   d.st  dive   you are playing        up    the string comes in by itself: the crumb is all gone, or you said so
//         yank   the ring at the top    out   they fly                 card  who it was
// Who lives there and how: js/world/divelife.js. What it looks like: js/art/dive_art.js. What comes of it: Fish.brought() in js/world/fishing.js.
// The numbers to keep: node tools/fishhands.js
// ─────────────────────────────────────────────────────────────
const Dive={
  /** plunge: how deep it goes by itself, as a share of the water · turn: pixels for one turn with nobody on it · drag: less of that for each unit of weight · top: the fastest it ever comes up · wait: frames it hangs before it sinks, sink: how fast then
   *  calm: turns a second. Slower than this, and a careful one trusts it · bold: pixels a frame. Faster than this, and even a small one misses it · fresh: how far you have to turn before the next one comes · zone: how far up or down they see it · scare: how far a grab is felt
   *  still: frames of slow before a grab counts as a clean one · gap: pixels from one swimmer to the next · need: frames the crumb has to be slow and near before a careful one dares, twice that for the most careful · shook: how long somebody small stays away after a grab next to it · brave, flee: how fast the giant comes closer while you are slow, and how fast it goes while you aren't
   *  life: frames that a crumb lasts · press: what an A is worth, in turns · notch: clicks a turn · auto: how fast the string comes in by itself · max: nobody has a longer string */
  K:{plunge:.75,turn:130,drag:.045,top:4.5,wait:80,sink:1,calm:.72,bold:4.7,fresh:.22,zone:62,scare:130,life:620,press:.22,notch:8,auto:8,max:13,still:9,gap:74,need:13,brave:.0115,flee:.016,shook:70,
    /** The ring at the top, in frames: when it begins to count, when it fits, and how far off is still gold, or still good */
    ring:{from:14,at:44,gold:7,good:13}},
  ID:0,
  /** What you have found out since the game was opened */
  knows:{turn:false,stop:false},
  look(w){if(typeof diveLook==='function'){const L=diveLook(w);if(L)return L;}const L=w.look||{hollow:'dark',lilyport:'salt',lily_boats:'salt',mossywoods:'clear',mosswick:'clear'}[w.id];return LOOKS[L]||LOOKS.pond;},

  // ═════════════ WHO IS DOWN THERE ═════════════
  /** One swimmer. shy: 0 grabs at anything, up to 1 thinks about it for a long time */
  one(w,x,y,o={}){const bug=w.k==='bug',mm=bug?Fish.size(w.id,w.u):0,k=bug?lifeOf(w.id):{live:'lie',at:[0,1]},shy=o.shy||0,s=!bug?2.6:w.giant?3.1:Math.round((shy?clamp(1.4+mm/60,1.45,2.1):clamp(.95+mm/70,.95,1.35))*(o.big?1.15:1)*8)/8,h=bug?HOLD[w.id]||[8,42,56,36]:[12,2,12,22];
    return Object.assign({n:++this.ID,w,k,mm,s,wt:!bug?(THINGS[w.id]&&THINGS[w.id].heavy?3:1.2):w.giant?11:shy?clamp(1.3+mm/28,1.3,3):.8,x,y,hx:x,hy:y,a:rnd(6),t:rint(0,99),st:'live',shy,need:this.K.need+shy*this.K.need+(w.gold?14:0),mind:0,left:x>GW/2,rot:0,fr:0,cool:0,ax:h[0],ay:h[1],len:Math.hypot(h[2]-h[0],h[3]-h[1])*s,ang:Math.atan2(h[3]-h[1],h[2]-h[0])},o);},
  WALKS:{walk:1,snorkel:1},
  /** Somebody for a depth between 0 and 1, out of the list of this water. shy: one of the big or rare ones. had: who is there already, was: who swims just below */
  any(W,f,shy,had={},was=''){const L=Fish.log(),row=Fish.row(),real=W.bugs.filter(q=>BUGS[q[0]]),now=real.filter(q=>cond(q[2])),all=now.length?now:real.length?real:[['waterflea',9]],mid=all.map(q=>Fish.range(q[0])[1]).sort((a,b)=>a-b)[all.length>>1]||0,others=all.filter(q=>q[0]!==was),lives=q=>{const k=lifeOf(q[0]),[a,b]=k.at;return this.WALKS[k.live]?f>.42:f>=a-.05&&f<=b+.05;},
      // whoever lives at this depth, and rather somebody who isn't there yet
      q=wpick((others.length?others:all).map(q=>{const big=Fish.range(q[0])[1]>mid,rare=q[1]<3;return[q,Math.sqrt(q[1])*(rare?1+row*.09:1)*(G.caught[q[0]]?1:1.5)*(shy?big||rare?3:1:big||rare?.35:1.6)*(lives(q)?1:.02)/Math.pow(1+(had[q[0]]||0)*1.5,2)];})),lv=q[3]||W.lv;
    had[q[0]]=(had[q[0]]||0)+(shy?2:1);return Fish.bug(q[0],rint(lv[0],lv[1]),{gold:false,u:shy?clamp(.46+f*.3+(Math.random()+Math.random()-1)*.22+row*.012+(chance(.06)?.2:0),.35,1.1):rnd(0,.42)});},
  make(o){const W=o.water,L=this.look(W),log=Fish.log(),D=L.deep,calm=!Opts.timing,n0=log.dives||0,K=this.K,boss=o.boss&&o.must||null,quiet=!!(o.alone||o.easy||boss);
    const d={W,L,o,deep:D,calm,boil:!!o.boil,t:0,st:'dive',x:GW/2,y:-26,py:-26,v:6,vy:0,plunged:false,plunge:D*K.plunge,rest:0,hang:0,slow:0,fresh:9,pull:0,cam:-150,most:K.max,chain:[],bugs:[],parts:[],pops:[],weeds:[],shelves:[],T:{x:GW/2,y:0},eye:{x:GW/2,y:0},sw:0,sv:0,hist:new Float32Array(64),life:K.life,all:K.life,owe:0,notch:0,turns:0,idle:0,ha:0,stop:0,quiet:0,lost:0,left:0,power:0,spd:0,wt:0,ring:null,yank:null,help:'',ghost:false,dull:0,big:null,guard:null,top:null,dim:0,hush:false,on:null,
      floor:x=>D-3-Math.max(0,x-380)*.3-Math.max(0,120-x)*.24,floorAt:x=>d.on&&d.on.shelf?d.on.shelf.y:d.floor(x),
      puff:(x,y,n)=>{for(let i=0;i<n;i++)if(d.parts.length<70)d.parts.push({k:'b',x:x+rnd(-5,5),y:y+rnd(-4,4),v:rnd(.7,1.8),r:pick([1,2,2,3,4]),a:rnd(6),t:0});},ringAt:x=>{d.parts.push({k:'r',x,y:0,t:0});},bump:(x,y,rx,ry)=>this.bump(d,x,y,rx,ry)};
    const sx=chance(.5)?-1:1,first=o.must||o.first;
    // what you threw at, if it was a glint and not somebody: it stands on a shelf, right where the crumb comes down
    if(boss)d.big={w:Object.assign({},boss,{giant:true,of:boss}),boss:true,st:'wait',t:0,n:0,pulls:3};
    else if(first&&first.k!=='bug')d.bugs.push(this.one(first,GW/2+sx*8,d.plunge+34,{st:'lie',sure:true,must:!!o.must}));
    else{const w=first||(o.who?o.who():this.any(W,.62,0));d.bugs.push(this.one(w,GW/2+sx*rint(120,165),d.plunge-rint(20,60),{first:true,must:!!o.must,shy:first&&this.isBig(W,first)?.4:0,big:W.big}));if(o.must&&o.first)d.bugs.push(this.one(o.first,GW/2-sx*150,d.plunge-90,{next:true}));}
    if(!o.alone&&!boss)this.fill(d,o,n0,sx);
    if(o.giant&&!boss)d.big={w:o.giant,st:'wait',t:0,n:0};
    if(!quiet&&!o.boil&&!o.giant&&!calm&&n0>2){const r=Math.random();if(L.top&&r<(o.duck===undefined?.22:o.duck))d.top={x:GW/2+rint(150,166),t:rint(0,99),k:0,st:'swim',f:0,saw:0};
      else if(L.guard&&GUARDS[L.guard]&&r<(o.guard===undefined?.6:o.guard)){const g=d.guard={st:'home',x:0,y:0,hy:D*rnd(.4,.5),side:chance(.5)?-1:1,t:0,f:0,cool:0,proud:0,shake:0,told:0};g.home=g.side;g.x=g.side<0?110:370;g.y=g.hy;g.left=g.side>0;}}
    this.plant(d);this.pose(d);return d;},
  /** Is this one of the big ones of this water, as a shadow you aimed at? */
  isBig(W,w){const m=W.bugs.filter(q=>BUGS[q[0]]).map(q=>Fish.range(q[0])[1]).sort((a,b)=>a-b);return Fish.size(w.id,w.u)>(m[m.length>>1]||0)*.8;},
  /** Small, big, small, big, all the way up: never two big ones close together, nobody right above his own kind */
  fill(d,o,n0,sx){const W=d.W,D=d.deep,had={},put=(w,f,shy,q={})=>{const k=lifeOf(w.id),still=k.live==='climb'||k.live==='leaf'||k.live==='home',b=this.one(w,GW/2+q.side*(still?rint(82,112):k.live==='jet'?rint(130,170):shy?rint(104,150):rint(76,150)),clamp(f,k.at[0]-.06,k.at[1]+.06)*D,Object.assign({shy,big:W.big},q));
        if(this.WALKS[k.live]){b.y=b.hy=f*D;if(f<.9){const y=Math.round(f*D+14);b.shelf={y,side:q.side,l:q.side<0?0:GW-116,r:q.side<0?116:GW};b.x=b.hx=q.side<0?70:GW-70;d.shelves.push(b.shelf);}else b.x=b.hx=GW/2+q.side*rint(40,80);}
        d.bugs.push(b);return b;};
    if(d.bugs[0]&&d.bugs[0].w.k==='bug')had[d.bugs[0].w.id]=1;if(o.giant)had[o.giant.id]=2;
    const gap=this.K.gap/D,F=[];for(let f=.95;f>.09;f-=gap)F.push(f);if(!o.boil&&chance(.6))F.push(.03);let side=-sx,was='',cast=null;
    if(o.who){cast=F.map(()=>o.who()).sort((a,b)=>Fish.size(a.id,a.u)-Fish.size(b.id,b.u));}
    F.forEach((f,i)=>{const big=i%2===1&&f>.08,shy=o.boil?0:big?rnd(.35,1):0,w=cast?big?cast.pop():cast.shift():this.any(W,f,shy,had,was);if(big)side=chance(.9)?-side:side;was=w.id;put(w,f+rnd(-.012,.012),shy,{side:big||chance(.7)?side:-side});});   // the big ones take turns, left and right. A small one sits over the big one below it, so the next big one has its side to itself
    // mosquitoes and the like come in pairs, and now and then there is a whole cloud of the smallest ones
    if(!o.who){for(const b of d.bugs.slice())if(!b.shy&&!b.first&&b.k.n>1&&chance(.5))d.bugs.push(this.one(Object.assign({},b.w,{u:Math.random()*.4}),clamp(b.x+rint(-46,46),70,GW-70),b.y+rint(-30,30),{big:W.big}));
      if(o.swarm||!o.giant&&!o.boil&&!o.easy&&n0>1&&chance(.1)){const q=W.bugs.filter(q=>BUGS[q[0]]&&cond(q[2])&&!this.WALKS[lifeOf(q[0]).live]).sort((a,b)=>Fish.range(a[0])[1]-Fish.range(b[0])[1])[0],y=D*rnd(.3,.55);if(q){d.bugs=d.bugs.filter(b=>b.first||b.st==='lie'||Math.abs(b.y-y)>60);for(let i=0;i<8;i++)d.bugs.push(this.one(Fish.bug(q[0],q[3]?q[3][0]:W.lv[0],{gold:false,u:Math.random()*.5}),GW/2+(i&1?1:-1)*rint(60,140),y+rint(-50,50),{swarm:true}));}}
      const shy=d.bugs.filter(b=>b.shy&&!b.first&&b.y>D*.25);if(shy.length&&chance(Math.min(.2,Fish.goldOdds()*1.6))){const b=pick(shy);b.w.gold=true;b.need+=14;}
      // things: on the bottom, right where a crumb would come down, or on their way there. Now and then somebody lives in it
      if(!o.first||o.first.k==='bug')if(n0>0&&!o.easy&&chance(.5)){const L_=Fish.log(),th=W.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L_.things[q[0]])).map(q=>[{k:'thing',id:q[0]},q[1]*(L_.things[q[0]]?.5:1)]),it=W.items.map(q=>[{k:'item',id:q[0],n:q[2]||1},q[1]*.7]);
        if(th.length+it.length){const low=chance(.45),b=this.one(wpick(th.concat(it)),GW/2+(low?rint(-14,14):(chance(.5)?1:-1)*rint(30,52)),low?D-26:D*rnd(.3,.58),{st:'lie',rot:rnd(-.6,.6),drift:!low});if(chance(.3))b.guest=this.any(W,.5,0);d.bugs.push(b);}}}
    // the pond boils: twice as many, nobody is shy
    if(o.boil){d.most=15;d.life=d.all=this.K.life*1.2;for(let i=0;i<14;i++){const f=.08+i*.05,w=this.any(W,f,0);put(w,f,0,{side:i&1?1:-1});}for(const b of d.bugs)b.boil=true;}},
  plant(d){const L=d.L,R=seeded(3+(this.ID%7)),spots=[[44,1],[92,.7],[140,.5],[352,.55],[398,.8],[442,1],[18,.6],[466,.7]];let i=0;for(const[k,n]of L.weeds||[])for(let j=0;j<n;j++){if(k==='lily'){const x=[70,150,352,424][(j*2+this.ID)%4]+R()*20-10;d.weeds.push({im:()=>DiveArt.plant('lily',Math.round(d.deep/2),1+j%2),x,y:d.deep+2,lily:1,t:R()*200});continue;}const[x,z]=spots[i++%spots.length],h=Math.round((60+R()*110)*(.6+z*.5)),s=1+j%3;d.weeds.push({im:()=>DiveArt.plant(k,h,s),x:x+R()*16-8,y:d.deep-4,t:R()*200});}
    for(const b of d.bugs){const v=b.k.live;if(v==='climb'||v==='leaf'||v==='home'){const s=b.n%3+1,h=Math.round((d.deep-b.k.at[0]*d.deep*(v==='climb'?.5:1)+30)/2)&~7;b.stem=()=>DiveArt.plant('ribbon',Math.min(400,h),s);}}},
  /** A few pictures at a time, for 3 milliseconds, while the crumb is still in the air, so that nothing stutters later. False when there is nothing left to paint */
  warm(d){if(!d.todo){const L=d.L,A=DiveArt;d.todo=[()=>A.back(L),()=>A.sky(L),()=>A.far(L),()=>DivePic.edges(A.floor(L)),()=>A.murk(L),()=>A.bank(L),...d.weeds.map(w=>w.im),...d.bugs.map(b=>b.stem).filter(Boolean)];if(d.shelves.length||d.guard)d.todo.push(()=>A.ledge(L));
      const all=d.bugs.map(b=>b.w).concat(d.big?[d.big.w]:[]);for(const w of all)if(w.k==='bug')for(const frame of[0,1])d.todo.push(()=>BugArt.get(w.id,{frame,gold:w.gold}),()=>DivePic.dim(w,frame,L),()=>DivePic.rim(w,frame));if(d.guard)for(let i=0;i<4;i++)d.todo.push(()=>GUARDS[L.guard].pic(i));}if(!d.todo.length)return false;const t=performance.now();do d.todo.shift()();while(d.todo.length&&performance.now()-t<3);return true;},

  // ═════════════ ONE FRAME ═════════════
  step(d,C,hit,stop){const K=this.K;d.t++;if(d.stop>0){d.stop--;d.owe=Math.min(.8,d.owe+C.q+(hit&&d.st==='dive'?K.press:0));return;}
    const q=this.wind(d,C,hit);let up=0;
    if(d.st==='dive'){if(stop&&d.t>10)this.hup(d,true);else if(!d.plunged)this.down(d);else{up=Math.min(K.top,q*K.turn*clamp(d.deep/760,.85,1.2)/(1+d.wt*K.drag));this.hangs(d,q);this.clock(d,q);}}
    else if(d.st==='up'){d.v=-Math.min(K.auto,1+d.ut*.4);d.ut++;if(d.ut%6===0)Sfx('reel',{r:1.1+d.ut*.006,v:.6});}
    else if(d.st==='yank'){this.yanks(d,hit);if(d.st!=='yank')return;}
    if(d.tug>0){d.tug--;up-=3.4*Math.sin(d.tug/this.TUG*Math.PI);if(d.tug%3===0)d.puff(d.T.x,d.T.y+20,2);}
    d.pull+=(clamp((up-d.v)/5,-.3,1)-d.pull)*.16;d.vy+=(d.v-up-d.vy)*.3;d.y+=d.v-up;const lo=d.deep-26;if(d.y>lo){d.y=lo;d.v=0;if(!d.land){d.land=true;Sfx('thud',{r:1.3,v:.5});for(let i=0;i<5;i++)d.parts.push({k:'m',x:d.x+rnd(-26,26),y:d.deep-10,r:rint(8,18),vx:rnd(-.5,.5),t:0});}}else if(d.y<lo-40)d.land=false;
    if(!d.chain.length&&d.y<14&&d.plunged&&d.st==='dive')d.y=14+Math.sin(d.t*.1)*2;   // nobody on it yet: it bobs until the first one is there
    d.py=d.y;d.eye.x=d.x;d.eye.y=d.y;this.notches(d,q);this.pose(d);
    d.busy=d.slow>3&&d.bugs.some(b=>b.st==='live'&&b.mind>.12);for(const b of d.bugs)this.live(d,b);d.bugs=d.bugs.filter(b=>!b.gone);this.apart(d);
    if(d.guard)this.guards(d,d.guard);if(d.top)this.duck(d,d.top);if(d.big)this.below(d,d.big);this.helps(d);
    // whoever it was meant for is there within a second or two. If there is no such one, somebody small takes heart
    if(d.plunged&&d.st==='dive'&&!d.chain.length&&!d.bugs.some(b=>b.first||b.sure)&&!(d.big&&d.big.boss)&&++d.dull>40){d.dull=0;const b=d.bugs.filter(b=>b.w.k==='bug'&&b.st==='live').sort((a,b)=>a.shy-b.shy||Math.abs(a.y-d.y)-Math.abs(b.y-d.y))[0];if(b){b.first=true;b.st='live';}}
    if(d.st==='up'&&!d.chain.length&&d.y<=14){d.st='out';return;}   // you changed your mind
    if(d.y<=12&&d.chain.length&&(d.st==='dive'||d.st==='up')){if(d.own||d.cutting)this.fly(d);else{d.st='yank';d.y=12;d.v=0;d.ring={t:0};Sfx('swing',{r:.7});}}},
  /** The reel. An A is worth a part of a turn, spread over a few frames so that it looks like one. Gives back how far it turned in this frame */
  wind(d,C,hit){const K=this.K;d.owe=Math.min(.8,d.owe+(hit&&d.st==='dive'&&d.plunged?K.press:0));const a=Math.min(d.owe,.04);d.owe-=a;let q=C.q+a;if(d.calm&&!q&&(C.held||C.press))q=.014;
    if(!d.plunged&&d.st==='dive'){d.ha-=d.v*.045;d.owe=0;return 0;}   // the string runs out
    if(q&&!d.dir)d.dir=C.s;d.ha+=C.s*q*Math.PI*2;d.turns+=q;d.spd+=(q*60-d.spd)*.12;d.slow=d.spd<K.calm*(d.calm?1.5:1)?d.slow+1:0;d.idle=q>.002?0:d.idle+1;if(d.turns>.7)this.knows.turn=true;d.fresh+=q;return q;},
  /** Down it goes. The last bit is slower, and then the string is tight */
  down(d){const left=d.plunge-d.y;d.v=Math.min(d.v+1,14*(d.calm?.7:1),2.2+left*.13);if(d.t%3===0)d.puff(d.x,d.y-10,1);if(left<4){d.plunged=true;d.v=1.4;d.sv+=(chance(.5)?1:-1)*.05;Sfx('bounce',{r:1.3,v:.5});Input.buzz(14);d.puff(d.x,d.y,7);d.ghost=true;}},
  /** Somebody turns: up. Nobody turns: it hangs still for a moment, and then it sinks, slowly */
  hangs(d,q){const K=this.K;if(q>.002){d.rest=0;d.hang=0;d.v*=.7;}else{d.rest++;const s=K.sink*(d.calm?.5:1)*(1+Math.min(.5,d.wt*.02));if(d.rest>K.wait)d.v=Math.min(s,d.v+.05);else d.v*=.82;d.hang=Math.abs(d.vy)<.5?d.hang+1:0;}},
  /** The crumb is the only clock (without one, the string comes in after 20 seconds in which nobody touched it). A crumb that nobody turns is eaten sooner. Once a giant has it, there is none */
  clock(d){if(d.eaten&&d.st==='dive'&&!d.tug&&d.idle>200){this.hup(d);return;}if((d.calm||d.o.easy)&&d.idle>1200&&d.chain.length){this.hup(d,true);d.own=false;return;}if(d.calm||d.o.easy||d.eaten||d.big&&(d.big.boss||d.big.st!=='wait'&&d.big.st!=='gone'))return;const k0=this.bites(d);d.life-=d.idle>200&&d.turns<.5?2.6:1;const k=this.bites(d);if(k<k0&&k>0){Sfx('crunch',{r:1+(5-k)*.06,v:.7});d.bite=10;}
    if(d.life<=0)this.hup(d);},
  /** 5 a whole one, 4, 3, 2, 1 the last bit, 0 gone */
  bites:d=>d.eaten?0:d.calm||d.o.easy?5:clamp(Math.ceil(d.life/d.all*5),0,5),
  notches(d,q){const W=d.wt;if(d.quiet>0)d.quiet--;d.notch+=q*this.K.notch;if(d.notch>=1&&!d.quiet){d.notch=Math.min(1,d.notch-1);d.quiet=3;d.nk=(d.nk||0)+1;Sfx('reel',{r:clamp(1.3-W*.05,.55,1.3)+(d.nk%2)*.05,v:clamp(.6+W*.03,.6,1)});Input.buzz(W>8?16:W>4?11:6);d.sv+=(d.nk&1?1:-1)*(.005+Math.min(.01,W*.0006));if(W>5&&d.nk%4===0)Sfx('creak',{r:1.2-Math.min(.5,W*.025),v:.35,must:1});if(d.nk%2===0)d.puff(d.x,d.y+8,1);}},
  /** The string comes in by itself, with everybody on it. own: you said so, or time is up */
  hup(d,own){if(d.st!=='dive')return;if(!d.chain.length&&!own){d.life=40;return;}d.st='up';d.ut=0;d.own=own;if(!own&&!d.eaten){d.eaten=true;Sfx('chomp');}Sfx('whoosh',{r:1.2});Sfx('zing');d.puff(d.x,d.y,8);d.sv+=.05;},
  /** A contest is over: in it comes, with everybody who is on it, and no ring */
  cut(d){if(d.st==='dive'){d.cutting=true;d.plunged=true;this.hup(d,true);}else if(d.st==='yank'){d.ring=null;this.fly(d);}},

  // ═════════════ THE STRING, AND EVERYBODY ON IT ═════════════
  /** Where everybody hangs: one below the other, a little to the left, a little to the right, and a swing runs down it from the top. When it gets long, they hold on closer. ride: sits on the giant's back */
  pose(d){d.sv+=-d.sw*.014-d.sv*.035;d.sw=clamp(d.sw+d.sv,-.9,.9);d.hist[d.t&63]=d.sw+Math.sin(d.t*.033)*.05;let x=d.x,y=d.y+14,i=0,sum=0,W=0;for(const c of d.chain){W+=c.wt;if(c.ride===undefined)sum+=c.len;}d.wt=W;const open=.5-Math.max(0,d.pull)*.24,fit=Math.min(1,284/(sum*.84+1)),lo=d.deep-20;
    d.chain.forEach((c,n)=>{c.t++;if(c.j>0)c.j--;const k=smooth(c.j/c.jn||0),h=d.hist[(d.t-4*n-2)&63];
      if(c.ride!==undefined){const g=d.chain[0],q=.2+c.ride*.17,s=c.ride&1?1:-1;c.flip=s<0;c.X=lerp(g.X,g.tx,q)+s*(20+c.ride*4);c.Y=lerp(g.Y,g.ty,q)-Math.abs(Math.sin(c.t*.13+c.a))*4;c.rot=Math.sin(c.t*.1+c.a)*.12+h*.4+s*.35;c.X+=(c.jx||0)*k;c.Y+=(c.jy||0)*k;c.tx=c.X;c.ty=c.Y;return;}
      const phi=(i&1?-1:1)*open*(c.w.giant?.4:c.w.k==='bug'?1:.35)+h*(1+n*.1)+Math.sin(d.t*(.13+c.n%5*.012)+c.a)*.07;c.flip=!!(i&1);i++;c.X=x+k*(c.jx||0);c.Y=y+k*(c.jy||0);c.rot=Math.PI/2-phi-(c.flip?Math.PI-c.ang:c.ang);c.tx=c.X+Math.sin(phi)*c.len;c.ty=c.Y+Math.cos(phi)*c.len;x+=Math.sin(phi)*c.len*.9;y=Math.min(lo,y+Math.cos(phi)*c.len*.92*fit);});d.T.x=x;d.T.y=y;},
  /** One more. It holds on to the last one, and everything swings. Taken from a slow crumb, or one that was slow when it set off, it's a clean one: a purer note, a golden number, and it counts bigger */
  join(d,b){const back=b.lostOnce,clean=!back&&!b.first&&b.w.k==='bug'&&d.st==='dive'&&(b.calm||d.slow>=this.K.still&&Math.abs(b.y-d.y)<52);d.bugs=d.bugs.filter(q=>q!==b);const n=d.chain.length,at={x:b.x,y:b.y};if(clean){b.clean=true;b.w.u=Math.min(1.12,(b.w.u||0)+.08);b.mm=Fish.size(b.w.id,b.w.u);}if(back)d.lost--;
    if(b.shy&&d.slow>4)this.knows.stop=true;b.st='on';b.first=b.next=false;b.no=d.joined=(d.joined||0)+1;b.a=rnd(6);b.jn=b.j=clamp(Math.round(Math.abs(d.T.y-b.y)/11),9,20);b.jx=b.jy=0;d.chain.push(b);d.dull=0;d.fresh=0;d.help='';this.pose(d);b.jx=at.x-b.X;b.jy=at.y-b.Y;b.X=at.x;b.Y=at.y;
    d.sv+=clamp((at.x-d.x)/60,-1,1)*-.06*Math.min(1.6,b.wt/(1+(d.wt-b.wt)*.2));d.v*=.6;d.stop=b.w.giant?10:b.shy?6:4;d.slow=Math.min(d.slow,6);
    const step=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n)],r=Math.pow(2,step/12);Sfx('pop',{r:r*.9,must:1,tune:1});Sfx(b.w.k!=='bug'?'clang':clean?'chime':'timing_good',{r:r*.75,v:.8,tune:1});Input.buzz(b.shy?36:24);d.puff(at.x,at.y,b.w.giant?16:6);
    d.pops=[{x:d.x+(at.x>d.x?-1:1)*58,y:d.y-6,t:0,s:n+1,c:clean||b.w.gold?'#ffe050':'#fff',z:clean?44:36,clean}];
    if(!d.hush)for(const q of d.bugs)if(q.st!=='lie'&&q.st!=='fall'&&!q.first&&!q.next&&!q.boil&&Math.abs(q.y-at.y)<this.K.scare){if(q.shy&&q.mind>.25&&d.turns>.3){q.due=true;q.fl=6;continue;}   // it had nearly made up its mind: a flinch, no more
        q.cool=q.swarm?16:q.shy?26:this.K.shook;q.mind=Math.max(0,q.mind)*.45;q.fl=12;if(q.st!=='live'){q.st='live';}}
    if(b.guest){const g=this.one(b.guest,b.x,b.y,{});g.st='go';g.g=0;g.first=true;g.late=26;d.bugs.push(g);b.guest=null;}},
  /** Something bumps into it, and everything swings. Only the last one can be shaken off, and only if it was hit. The one on the crumb never is. True if it touched */
  bump(d,x,y,rx,ry){if(d.st!=='dive')return false;const n=d.chain.length,at=c=>[.25,.6,.95].some(k=>Math.abs(lerp(c.X,c.tx,k)-x)<rx&&Math.abs(lerp(c.Y,c.ty,k)-y)<ry);if(!d.chain.some(at))return false;
    d.sv+=(x<d.x?1:-1)*.09;Fx.shake(4,12);Sfx('bounce');Input.buzz(45);d.stop=6;d.parts.push({k:'h',x:(x+d.T.x)/2,y,t:0});if(n>1&&at(d.chain[n-1]))this.drop(d,x<d.x?1:-1);return true;},
  drop(d,s){const c=d.chain[d.chain.length-1];if(!c||c.w.giant||c.must||c.ride!==undefined)return;d.chain.pop();d.lost++;Object.assign(c,{st:'fall',lostOnce:true,x:lerp(c.X,c.tx,.5),y:lerp(c.Y,c.ty,.5),v:2.4,vx:s*2.2,vr:s*.16,f:150,rot:0,cool:0,mind:0,clean:false});d.bugs.push(c);this.pose(d);Sfx('escape',{v:.6});d.pops=[{x:c.x,y:c.y-30,t:0,s:'!',c:'#ffd0c0',z:28}];},

  // ═════════════ EVERYBODY WHO ISN'T ON IT YET ═════════════
  /** Goes about its day, sees the crumb, makes up its mind, comes for it */
  live(d,b){const k=b.k,K=this.K,dx=d.x-b.x,dy=d.y-b.y,ax=Math.abs(dx),ay=Math.abs(dy);b.t++;if(b.cool>0)b.cool--;if(b.fl>0)b.fl--;
    if(b.st==='lie'){if(b.drift){b.y+=.22;b.x+=Math.sin(b.t*.02+b.a)*.3;b.rot+=Math.sin(b.t*.013)*.004;if(b.y>d.deep-26){b.y=d.deep-26;b.drift=false;}}if(!d.plunged||d.st!=='dive'||d.chain.length>=d.most)return;b.near=ay<44&&ax<62&&d.slow>3?(b.near||0)+1:0;if(b.near>8||b.sure&&ay<70)this.join(d,b);return;}
    if(b.st==='fall'){b.y+=b.v;b.v=Math.max(.45,b.v*.94);b.x+=b.vx;b.vx*=.95;b.rot+=b.vr;b.vr*=.97;b.fr=b.t>>2&1;b.f--;const u=d.T.x-b.x,v=d.T.y-b.y;if(b.f<120&&d.st==='dive'&&(Math.abs(u)<46&&Math.abs(v)<42||ax<46&&ay<42)){this.join(d,b);return;}if(b.w.k!=='bug'){if(b.y>d.deep-26){b.st='lie';b.drift=false;}return;}if(b.f<=0||b.y>d.deep-30){b.st='live';b.hx=clamp(b.x,80,GW-80);b.hy=b.y;b.rot=0;b.cool=60;b.lostOnce=true;}return;}
    if(b.st==='go'){this.goes(d,b);return;}
    if(b.st==='see'){if(!b.g++)b.calm=d.slow>=K.still;b.left=dx<0;b.rot*=.8;b.fr=1;if(b.g>=(b.shy?11:6)||b.first){b.st='go';b.g=0;Sfx('swing',{r:b.shy?1.05:1.5,v:.45});}return;}
    if(b.first||b.next){if(b.late>0){b.late--;return;}if(d.plunged&&(d.st==='dive')&&(!b.next||d.chain.length&&d.fresh>K.fresh)){b.st='go';b.g=0;return;}}
    const fresh=K.fresh*(d.boil?1.5:1),play=d.st==='dive'&&d.plunged&&!d.hush&&!b.cool&&(d.chain.length||b.first)&&d.chain.length<d.most;
    // it has looked at the crumb for a while, or it was in such a hurry that this one turns away: shrugs, and off it goes
    if(b.mind<0){b.mind=Math.min(0,b.mind+.022);this.think(d,b,b.mind);return;}
    if(!b.shy){if(play&&!d.busy&&d.fresh>=fresh&&Math.abs(d.vy)<K.bold&&dy<34+Math.max(0,-d.vy)*16&&dy>-46){b.st='see';b.g=0;b.left=dx<0;Sfx('blip',{r:1.5,v:.35});return;}}
    else{const z=K.zone,on=play&&ay<z;if(on)b.saw=true;if(on&&d.slow>3){const more=(d.hang>8?1.2:1)/b.need*(d.boil?3:1);b.mind=Math.min(d.fresh>=K.fresh||b.due?1:.86,b.mind+more);if(b.mind>=1){b.due=false;b.st='see';b.g=0;b.mind=0;b.left=dx<0;Sfx('blip',{r:1.15,v:.6});return;}}
      else if(b.saw&&!b.cool&&dy<-z&&d.st==='dive'){b.saw=b.due=false;b.mind=b.mind>.08||d.vy<-1.4?-1:0;return;}
      else if(b.mind>0)b.mind=Math.max(0,b.mind-(on?.016:.03));
      if(b.mind>.1){this.think(d,b,b.mind);return;}}
    this.day(d,b);},
  /** Two big ones never end up on top of each other: you couldn't tell who is who */
  apart(d){const B=d.bugs;for(let i=0;i<B.length;i++){const a=B[i];if(!a.shy||a.st!=='live')continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(!b.shy||b.st!=='live')continue;const x=b.x-a.x,y=b.y-a.y,w=(a.s+b.s)*25;if(Math.abs(x)>w||Math.abs(y)>w*.9)continue;const s=y>0||!y&&a.n<b.n?1:-1,v=1.5*(1-Math.abs(y)/(w*.9))+.4;for(const[q,k]of[[a,-s],[b,s]])if(!q.shelf&&!this.WALKS[q.k.live]&&!(q.mind>.3)){q.y+=k*v;if(!q.stem||q.k.live!=='climb')q.hy=clamp(q.hy+k*v,30,d.deep-40);}}}},
  /** What they do all day (LIVE): for them the crumb is what they look at, and whoever lives on a shelf stays on it */
  day(d,b){const T=d.T;d.T=d.eye;d.on=b;(LIVE[b.k.live]||LIVE.row).call(LIVE,b,d);d.T=T;d.on=null;if(b.shelf){if(b.x<b.shelf.l+34)b.left=false;if(b.x>b.shelf.r-34)b.left=true;b.x=clamp(b.x,b.shelf.l+20,b.shelf.r-20);return;}
    if(b.y<90&&b.x<210&&b.k.live!=='climb'&&b.k.live!=='leaf'){b.x+=2;b.hx=Math.max(b.hx,210);b.left=false;}   // not into the bank you stand on
    if(b.fl>0)b.x+=(b.x>d.x?1:-1)*b.fl*.22;else if(b.shy&&!b.stem&&Math.abs(b.x-d.x)<86&&b.k.live!=='fetch')b.x+=(b.x>d.x?1:-1)*.7;},   // big ones keep to the side, so that you see your string
  /** Making up its mind, k from 0 to 1: turns to the crumb, comes a little closer, stretches, trembles. Below 0: no. It turns away */
  think(d,b,k){b.t++;const s=b.x>d.x?1:-1;if(b.k.think){b.k.think(b,d,k);}
    else if(k<0){b.left=s<0;b.x=clamp(b.x+s*(1+k)*1.6,60,GW-60);b.rot=Math.sin(k*9)*.16;b.fr=b.t>>3&1;if(!b.stem&&!b.shelf)b.y+=.5;}
    else{b.left=s>0;const to=d.x+s*(108-k*34+b.s*8);if(!b.shelf)b.x+=(to-b.x)*.05;else b.x+=clamp(to-b.x,-1.2,1.2)*k;if(!b.shelf)b.y+=clamp((d.y-b.y)*.03*k,-1.3,1.3);b.rot+=(clamp(d.y-b.y,-30,30)/-60*k*(b.left?1:-1)*(b.left?1:-1)-b.rot)*.1;b.fr=k>.55?b.t>>2&1:b.t>>4&1;if(k>.7)b.x+=Math.sin(b.t*1.5)*1.3;}
    b.hx=b.stem?b.hx:clamp(b.x,90,GW-90);if(!b.stem&&!b.shelf&&b.k.live!=='hang')b.hy=clamp(b.y,d.deep*b.k.at[0],d.deep*b.k.at[1]);},
  /** Off it goes. It swims for the crumb, and whatever part of the string it gets hold of first will do: from there it climbs down to the last one */
  goes(d,b){b.g++;if(b.late>0){b.late--;b.y-=.6;return;}const c=d.chain,x=d.x,y=c.length?clamp(b.y,d.y,Math.max(d.y,d.T.y-10)):d.y,dx=x-b.x,dy=y-b.y,r=Math.hypot(dx,dy)||1,jet=b.k.live==='jet',v=jet?8:Math.min(7.5,Math.max(b.k.go||3,b.first?3.4:b.shy?5:3.8)*Math.min(1.3,.3+b.g*.09)+Math.max(0,b.g-26)*.1);
    b.x+=dx/r*Math.min(r,v);b.y+=dy/r*Math.min(r,v)+(c.length?0:Math.min(0,d.vy)*.8);if(b.k.live==='spin'){b.x+=Math.cos(b.t*.4)*2.4;b.y+=Math.sin(b.t*.4)*2.4;}if(Math.abs(dx)>6)b.left=dx<0;b.rot+=(clamp(dy/r,-1,1)*(b.left?-.4:.4)-b.rot)*.2;b.fr=b.t>>2&1;if(jet||b.shy&&b.g%3===0)d.puff(b.x-Math.sign(dx)*24,b.y,1);
    if(d.st!=='dive'&&d.st!=='yank'){if(d.st!=='up'||b.g>60)b.st='live';}
    if(r<22+b.s*6&&(d.st==='dive'||d.st==='yank'&&!d.ring.done||d.st==='up'&&b.first)){if(d.chain.length>=d.most){b.st='live';b.cool=99;return;}this.join(d,b);return;}
    if(!b.first&&b.g>75){b.st='live';b.cool=60;b.mind=b.shy?-1:0;}},

  // ═════════════ TROUBLE: ONE THING IN A DIVE, YOU SEE IT COMING, AND ONLY THE LAST ONE IS EVER IN DANGER ═════════════
  /** Whoever is at home here (GUARDS). He takes his time to say so: at least 48 frames, and he looks where he will go from the 20th on */
  guards(d,g){const G_=GUARDS[d.L.guard],need=48;if(g.done&&g.st==='home'&&g.t>400)g.cool=99;if(d.y<150||d.hush||d.chain.length<2)g.cool=Math.max(g.cool,8);if(g.st==='tell'){if(++g.told<need)g.t=Math.min(g.t,(G_.tell||30)-3);}else if(g.st==='home')g.told=0;if(g.st==='rush')g.done=true;else if(g.done)g.cool=99;G_.step(g,d);},
  /** A duck: a belly, two feet, and off to the side now and then the other end, which looks at your last one for almost a second before it does anything about it. Come up, or stay down: it has only that much neck. Once in a dive, and never when you are nearly home */
  duck(d,u){u.t++;if(u.st==='gone')return;u.x+=Math.sin(u.t*.017)*.25;const play=d.st==='dive'&&d.plunged&&d.y>78&&d.chain.length>1&&!d.hush,T=d.T;u.hx=u.hx||u.x-88;let k=0;
    if(u.st==='swim'){if(play&&T.y<330&&T.y>120&&d.y<300){u.st='look';u.saw=0;Sfx('drip',{r:.7});}}
    else if(u.st==='look'){k=1;u.f=u.saw>34?1:0;if(!play||T.y>350){u.st='done';}else if(T.y<300&&u.k>.8&&++u.saw===8)Sfx('honk',{r:1.6,v:.5});else if(u.saw>=52){u.st='snap';u.s=0;Sfx('swing',{r:.8});}}
    else if(u.st==='snap'){k=1;u.s++;const c=d.chain[d.chain.length-1];if(u.s===9){if(play&&c&&T.y<310){Sfx('chomp');Fx.shake(3,10);d.stop=5;d.puff(T.x,T.y,8);d.sv+=.07;this.drop(d,-1);}u.f=2;}if(u.s>34){u.st='done';u.f=0;}}
    u.k+=clamp(k-u.k,-.05,.06);const want=u.st==='snap'&&u.s<16?[T.x+34,Math.min(290,T.y-6)]:[u.x-92,u.st==='look'?clamp(T.y-60,70,170):90],e=u.st==='snap'?.32:.08;u.hx+=(want[0]-u.hx)*e;u.hy=(u.hy===undefined?80:u.hy)+(want[1]-(u.hy===undefined?80:u.hy))*e;},

  // ═════════════ THE TOP ═════════════
  /** The ring closes around everybody, once. With "Timing hits" off it waits for you */
  yanks(d,hit){const R=this.K.ring,r=d.ring;d.y=12+Math.sin(d.t*.2);d.v=0;r.t++;if(r.done){if(++r.done>7)this.fly(d);return;}if(d.calm&&r.t>R.at){r.wait=(r.wait||0)+1;r.t=R.at;if(r.wait>300)r.t=R.at+99;}
    const off=Math.abs(r.t-R.at);r.on=off<=R.gold;if(hit&&r.t>=R.from){r.done=1;d.yank=off<=R.gold?'gold':off<=R.good?'good':null;d.stop=d.yank==='gold'?8:3;if(d.yank==='gold'){Sfx('timing_perfect');Input.buzz(45);}else if(d.yank)Sfx('timing_good');return;}
    if(r.t>R.at+R.good)this.fly(d);},
  /** Out! With a good yank whoever is near the top jumps on as well */
  fly(d){const n=d.o.alone||d.big&&d.big.boss?0:d.yank==='gold'?chance(.5)?2:1:d.yank?1:0;d.st='out';d.ot=0;d.power=d.yank==='gold'?4:d.yank?2.4:1.2;d.left=d.life;if(n){const near=d.bugs.filter(b=>b.w.k==='bug'&&b.st!=='fall'&&!b.w.giant&&!b.gone).sort((a,b)=>a.y-b.y).slice(0,Math.min(n,d.most+2-d.chain.length));for(const b of near){b.X=b.x;b.Y=b.y;b.rot=0;b.wave=true;b.clean=false;b.no=d.joined=(d.joined||0)+1;d.chain.push(b);}d.bugs=d.bugs.filter(b=>!b.wave);}
    d.camOut=d.cam;Sfx('splash');Sfx('gotcha');Input.buzz(45);Fx.shake(d.yank==='gold'?7:4,14);if(d.top&&d.top.st!=='gone'){d.top.st='gone';d.top.g=0;Sfx('honk',{r:1.7});}},
  /** What came up: the first one first. A star for coming along, one for a clean grab, one for a golden yank */
  haul:d=>d.chain.slice().sort((a,b)=>a.no-b.no).map(c=>({w:c.w.of||c.w,mm:c.mm,stars:1+(c.clean?1:0)+(d.yank==='gold'?1:0),clean:!!c.clean})),

  // ═════════════ A PALE THUMB, UNTIL YOU HAVE DONE IT ONCE ═════════════
  /** 'roll' right after the plunge, and in some later dive the other half: 'stop', when somebody big is just above. Not a word about either */
  helps(d){const o=d.o,may=Opts.help!==false||o.tell,n=Fish.log().dives||0;d.ghost=false;if(!may||d.st!=='dive'||!d.plunged){d.help='';return;}
    if(d.turns<.7&&(o.tell||n<1||!this.knows.turn)&&(d.idle>4||d.help==='roll')){d.help='roll';d.ghost=true;return;}if(d.help==='roll')d.help='';
    if(d.help==='stop'){if(++d.helpT>170||!d.bugs.some(b=>b.n===d.helpN&&b.st==='live'&&d.y-b.y>-70))d.help='';return;}
    if((n<6||o.tell)&&!this.knows.stop&&!d.helped&&d.chain.length&&d.turns>1&&d.y>150){const b=d.bugs.find(b=>b.shy&&!b.cool&&b.st==='live'&&d.y-b.y>-10&&d.y-b.y<95);if(b){d.help='stop';d.helped=true;d.helpN=b.n;d.helpT=0;}}},
  /** For the A button of a phone: what it would do, and whether now is the moment (Fish.label and Fish.cue ask) */
  label:d=>d.st==='yank'&&!(d.ring&&d.ring.done)?'NOW!':d.st==='card'?d.keep?'Keep it':'Put back':'',
  cue:d=>d.st==='yank'&&d.ring&&d.ring.on&&!d.ring.done?'hit':'',
};
