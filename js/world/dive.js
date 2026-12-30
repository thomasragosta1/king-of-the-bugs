'use strict';
// ─────────────────────────────────────────────────────────────
// dive.js — under water. The rules of a dive, without a picture.
//   The crumb goes down by itself, about three quarters of the way, and nobody bites on the way there. Then it's your turn:
//   roll the reel and it comes home, notch by notch. Stop, and it hangs there, and after a while it sinks a little. Nothing ever punishes turning.
//   The first one takes the crumb. The next one holds on to the first one's leg. And so on. Small ones grab at anything that comes by.
//   Big ones didn't get big by being careless. Every one of them that the crumb passes takes a look (?). While the crumb hangs still the ? grows, the closer the faster, and then it's a yes (!). Wind it away, and that was that (…). So what you are good at is looking, stopping in the right place, and going on again. There is no other rule about it.
//   After each grab the small ones close by are startled for a moment, and to them a crumb that nobody moves is old news: hanging in one place gets you one, not all of them.
//   At the surface a ring closes around everybody once. Press when it is gold, and they fly higher, and one or two more jump on.
//   Dive.make(o)                 a dive, as one plain object (d). Nobody needs a picture to play it. o:
//     water, first               where, and who it was meant for. first comes right away
//     must                       takes hold first and can't be shaken off · alone: nobody else is there · easy: no trouble, and the crumb lasts forever
//     giant                      the big one that is down there today (js/world/divebig.js) · boss: must is the horseshoe crab · boil: three times as many, and hardly anybody is shy
//     lesson:[id,level]          two of these come first, by themselves, and must sits farther up, where it can see the crumb stop. Whoever rolls right past it has it anyway: it swims after you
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
  /** plunge: how deep it goes by itself, as a share of the water · turn: pixels for one turn with nobody on it · drag: less of that for each unit of weight, heavy: and nobody feels heavier than this · top: the fastest it ever comes up · wait: frames it hangs before it sinks, late: not that many if somebody below it is asking, because you stopped a little late. sink: how fast then
   *  The big ones: zone, early: how far above it, and below it, one sees the crumb · look: how far it makes up its mind about one that moves (1: it comes), lose: what it forgets again in a frame of that · hang: frames without turning until the crumb hangs still · need: frames it has to hang there until one of them dares, twice that for the most careful · near: that close is as good as it gets, wide: and so many pixels farther off nothing much happens any more (far) · slow: a crumb that comes up slowly is noticed later, from this close on and the way of 16 frames more, so whoever stops at the ? ends up next to it, at any speed. One that hangs still already is noticed from near + wide on · flinch: how long a grab next to it puts it off
   *  The small ones: bold: pixels a frame. Faster than this, and they miss it · fresh: how far you have to turn before the next one comes · shook: how long one stays away after a grab next to it, scare: how far a grab is felt
   *  still: frames of hanging before a grab counts as a clean one, level: and how far above or below you it may be then (skin: for whoever lives right under the surface, where nobody can stop next to them) · combo: so many clean ones in one dive, and somebody rare comes to see who does that · gap: pixels from one swimmer to the next · brave, flee: how fast the giant comes closer while the crumb hangs still, and how fast it goes while it doesn't
   *  life: frames that a crumb lasts · press: what an A is worth, in turns · notch: clicks a turn · auto: how fast the string comes in by itself · max: nobody has a longer string. lots, rush: in a frenzy, that many, and one in that many frames
   *  A place can have more or less of one of these (`feel` in js/art/dive_places.js): gap, need, life, sink */
  K:{plunge:.75,turn:130,drag:.045,heavy:8,top:4.5,wait:80,late:16,sink:1,
    zone:62,early:80,look:.3,lose:.1,hang:5,need:22,near:8,wide:24,far:.15,slow:12,flinch:8,
    bold:4.7,fresh:.22,shook:70,scare:130,
    still:6,level:30,skin:90,combo:3,gap:77,brave:.0105,flee:.045,
    life:500,press:.22,notch:8,auto:8,max:13,lots:28,rush:9,
    /** The ring at the top, in frames: from when on a press counts, when it fits (at: a short string … a heavy one, so you have to look), how far off is still gold, or still good. halt: with a giant in it, it stops for a moment on the way */
    ring:{from:14,at:[52,35],gold:7,good:13,halt:14,call:16}},
  ID:0,HOLD:96,
  /** What you have found out since the game was opened */
  knows:{turn:false,stop:false},
  look:w=>diveLook(w),

  // ═════════════ WHO IS DOWN THERE ═════════════
  /** One swimmer. shy: 0 grabs at anything, up to 1 thinks about it for a long time */
  one(w,x,y,o={}){const bug=w.k==='bug',mm=bug?Fish.size(w.id,w.u):0,k=bug?lifeOf(w.id):{live:'lie',at:[0,1]},shy=o.shy||0,s=!bug?2.6:w.giant?3.1:Math.round((shy?clamp(1.4+mm/60,1.45,2.1):clamp(.95+mm/70,.95,1.35))*(o.big?1.15:1)*8)/8,h=bug?HOLD[w.id]||[8,42,56,36]:[12,2,12,22];
    return Object.assign({n:++this.ID,w,k,mm,s,wt:!bug?(THINGS[w.id]&&THINGS[w.id].heavy?3:1.2):w.giant?11:shy?clamp(1.3+mm/28,1.3,3):.8,x,y,hx:x,hy:y,a:rnd(6),t:rint(0,99),st:'live',shy,need:this.K.need+shy*this.K.need,mind:0,left:x>GW/2,rot:0,fr:0,cool:0,ax:h[0],ay:h[1],len:Math.hypot(h[2]-h[0],h[3]-h[1])*s,ang:Math.atan2(h[3]-h[1],h[2]-h[0])},o);},
  WALKS:{walk:1,snorkel:1},
  /** Who is down there this time: never everybody at once, so the next dive is somebody else's. Three or four kinds in a small water, six in a big one: half of them big ones, somebody for every depth, and rare ones (weight below 3) only now and then, more often when you have pulled a few out in the gold. Gives back the same water with a shorter list; all: the whole one */
  cast(W){const got=Fish.log().got,now=W.bugs.filter(q=>BUGS[q[0]]&&cond(q[2]));if(now.length<4)return W;const row=Fish.row(),top=q=>Fish.range(q[0])[1],mid=now.map(top).sort((a,b)=>a-b)[now.length>>1],w=q=>[q,Math.sqrt(q[1])*(q[1]<3?.3+row*.07:1)*(got[q[0]]?1:2.2)],set=[],take=(L,n)=>{L=L.slice();while(n-->0&&L.length){const q=wpick(L.map(w));L.splice(L.indexOf(q),1);set.push(q);}},many=now.length>9;
    take(now.filter(q=>top(q)>=mid),many?3:2);take(now.filter(q=>top(q)<mid),many?3:2);
    const at=(q,f)=>{const k=lifeOf(q[0]),[a,b]=k.at;return this.WALKS[k.live]?f>.42:f>=a-.05&&f<=b+.05;};for(const f of[.8,.5,.25])if(!set.some(q=>at(q,f))){const L=now.filter(q=>!set.includes(q)&&at(q,f));if(L.length)set.push(wpick(L.map(w)));}
    return Object.assign({},W,{bugs:set,all:W.bugs});},
  /** Somebody for a depth between 0 and 1, out of the list of this water. shy: one of the big or rare ones. had: who is there already, was: who swims just below */
  any(W,f,shy,had={},was=''){const L=Fish.log(),row=Fish.row(),real=W.bugs.filter(q=>BUGS[q[0]]),now=real.filter(q=>cond(q[2])),all=now.length?now:real.length?real:[['waterflea',9]],mid=all.map(q=>Fish.range(q[0])[1]).sort((a,b)=>a-b)[all.length>>1]||0,top=q=>Fish.range(q[0])[1],bigs=all.filter(q=>top(q)>mid||q[1]<3).length,once=q=>shy&&bigs>2&&had[q[0]]>=2,others=all.filter(q=>q[0]!==was&&!once(q)),lives=q=>{const k=lifeOf(q[0]),[a,b]=k.at;return this.WALKS[k.live]?f>.42:f>=a-.05&&f<=b+.05;},
      // whoever lives at this depth, and rather somebody who isn't there yet
      q=wpick((others.length?others:all).map(q=>{const big=Fish.range(q[0])[1]>mid,rare=q[1]<3;return[q,Math.sqrt(q[1])*(rare?1+row*.09:1)*(G.caught[q[0]]?1:1.5)*(shy?big||rare?3:1:big||rare?.35:1.6)*(lives(q)?1:.02)/Math.pow(1+(had[q[0]]||0)*1.5,2)];})),lv=q[3]||W.lv;
    had[q[0]]=(had[q[0]]||0)+(shy?2:1);return Fish.bug(q[0],rint(lv[0],lv[1]),{gold:false,u:shy?clamp(.46+f*.3+(Math.random()+Math.random()-1)*.22+row*.012+(chance(.06)?.2:0),.35,1.1):rnd(0,.42)});},
  make(o){const W=o.who||o.boil||o.alone?o.water:this.cast(o.water),L=this.look(W),log=Fish.log(),D=L.deep,calm=!Opts.timing,n0=log.dives||0,K=this.K,boss=o.boss&&o.must||null,feel=Object.assign({gap:1,need:1,life:1,sink:1},L.feel),quiet=!!(o.alone||o.easy||boss);
    const d={W,L,o,feel,deep:D,calm,boil:!!o.boil,t:0,st:'dive',x:GW/2,y:-26,py:-26,v:6,vy:0,plunged:false,plunge:D*K.plunge,rest:0,hang:0,still:0,jog:0,combo:0,fresh:9,pull:0,cam:-150,most:K.max,chain:[],bugs:[],parts:[],pops:[],weeds:[],shelves:[],homes:[],T:{x:GW/2,y:0},eye:{x:GW/2,y:0},sw:0,sv:0,hist:new Float32Array(64),life:K.life*feel.life,all:K.life*feel.life,owe:0,notch:0,turns:0,idle:0,ha:0,stop:0,quiet:0,lost:0,had:0,left:0,power:0,spd:0,wt:0,ring:null,yank:null,help:'',ghost:false,dull:0,big:null,guard:null,top:null,dim:0,hush:false,on:null,
      floor:x=>D-3-Math.max(0,x-380)*.3-Math.max(0,120-x)*.24,floorAt:x=>d.on&&d.on.shelf?d.on.shelf.y:d.floor(x),
      puff:(x,y,n)=>{for(let i=0;i<n;i++)if(d.parts.length<70)d.parts.push({k:'b',x:x+rnd(-5,5),y:y+rnd(-4,4),v:rnd(.7,1.8),r:pick([1,2,2,3,4]),a:rnd(6),t:0});},ringAt:x=>{d.parts.push({k:'r',x,y:0,t:0});},bump:(x,y,rx,ry)=>this.bump(d,x,y,rx,ry)};
    const sx=chance(.5)?-1:1,first=o.must||o.first;
    // what you threw at, if it was a glint and not somebody: it stands on a shelf, right where the crumb comes down
    if(boss)d.big={w:Object.assign({},boss,{giant:true,of:boss}),boss:true,st:'wait',t:0,n:0,pulls:3};
    else if(first&&first.k!=='bug')d.bugs.push(this.one(first,GW/2+sx*8,d.plunge+34,{st:'lie',sure:true,must:!!o.must}));
    else if(o.lesson){for(const[f,s,q]of[[.66,sx,{first:true}],[.6,-sx,{}]])d.bugs.push(this.one(Fish.bug(...o.lesson,{gold:false,u:rnd(.2,.5)}),GW/2+s*rint(110,140),D*f,q));d.bugs.push(this.one(o.must,GW/2-sx*112,D*.4,{must:true,waits:true,shy:.3}));}
    else{const w=first||(o.who?o.who():this.any(W,.62,0));d.bugs.push(this.one(w,GW/2+sx*rint(120,165),d.plunge-rint(20,60),{first:true,must:!!o.must,shy:first&&this.isBig(W,first)?.4:0,big:W.big}));if(o.must&&o.first)d.bugs.push(this.one(o.first,GW/2-sx*150,d.plunge-90,{next:true}));}
    if(!o.alone&&!boss)this.fill(d,o,n0,sx);
    if(o.giant&&!boss)d.big={w:o.giant,st:'wait',t:0,n:0};
    if(!quiet&&!o.boil&&!o.giant&&!calm&&n0>2){const r=Math.random();if(L.top&&r<(o.duck===undefined?.22:o.duck))d.top=GUARDS[L.top].make(d);else if(L.guard&&r<(o.guard===undefined?.6:o.guard))d.guard=GUARDS[L.guard].make(d);}
    for(const b of d.bugs)b.need*=feel.need;
    this.plant(d);d.homes=d.bugs.filter(b=>b.stem||b.k.back).map(b=>({b,k:b.k,stem:b.stem,hx:b.hx,hy:b.hy,x:b.hx,y:b.hy,s:b.s,a:b.a,n:b.n,t:b.t}));this.pose(d);return d;},
  /** Somebody with a stem, a ledge or a door of its own */
  settled:b=>!!(b.stem||b.k.back||b.shelf),
  /** Is this one of the big ones of this water, as a shadow you aimed at? */
  isBig(W,w){const m=W.bugs.filter(q=>BUGS[q[0]]).map(q=>Fish.range(q[0])[1]).sort((a,b)=>a-b);return Fish.size(w.id,w.u)>(m[m.length>>1]||0)*.8;},
  /** Small, big, small, big, all the way up: never two big ones close together, nobody right above his own kind */
  fill(d,o,n0,sx){const W=d.W,D=d.deep,had={},put=(w,f,shy,q={})=>{const k=lifeOf(w.id),still=k.live==='climb'||k.live==='leaf'||k.live==='home'||!!k.back,b=this.one(w,GW/2+q.side*(still?rint(82,112):k.live==='jet'?rint(130,170):shy?rint(104,150):rint(76,150)),clamp(f,k.at[0]-.06,k.at[1]+.06)*D,Object.assign({shy,big:W.big},q));if(k.back&&b.y<110&&b.x<GW/2)b.x=b.hx=GW-b.x;
        if(this.WALKS[k.live]){b.y=b.hy=f*D;if(f<.9){const y=Math.round(f*D+14);b.shelf={y,side:q.side,l:q.side<0?0:GW-116,r:q.side<0?116:GW};b.x=b.hx=q.side<0?70:GW-70;d.shelves.push(b.shelf);}else b.x=b.hx=GW/2+q.side*rint(40,80);}
        d.bugs.push(b);return b;};
    if(d.bugs[0]&&d.bugs[0].w.k==='bug')had[d.bugs[0].w.id]=1;if(o.giant)had[o.giant.id]=2;
    const gap=this.K.gap*d.feel.gap*(W.big?1.12:1)/D,F=[];for(let f=.95;f>.09;f-=gap)F.push(f);if(!o.boil&&chance(.6))F.push(.03);let side=-sx,was='',cast=null;
    if(o.who){cast=F.map(()=>o.who()).sort((a,b)=>Fish.size(a.id,a.u)-Fish.size(b.id,b.u));}
    F.forEach((f,i)=>{const big=i%2===1&&f>.08,shy=big?o.boil?.2:rnd(.35,1):0,w=cast?big?cast.pop():cast.shift():this.any(W,f,shy,had,was);if(big)side=chance(.9)?-side:side;was=w.id;put(w,f+rnd(-.012,.012),shy,{side:big||chance(.7)?side:-side});});   // the big ones take turns, left and right. A small one sits over the big one below it, so the next big one has its side to itself
    // mosquitoes and the like come in pairs (one pair at most, or it gets crowded), and now and then there is a whole cloud of the smallest ones
    if(!o.who){let two=1;for(const b of d.bugs.slice())if(two&&!b.shy&&!b.first&&b.k.n>1&&chance(.3)&&two--)d.bugs.push(this.one(Object.assign({},b.w,{u:Math.random()*.4}),clamp(b.x+rint(-46,46),70,GW-70),b.y+rint(-30,30),{big:W.big}));
      if(o.swarm||!o.giant&&!o.boil&&!o.easy&&n0>1&&chance(.1)){const q=W.bugs.filter(q=>BUGS[q[0]]&&cond(q[2])&&!this.WALKS[lifeOf(q[0]).live]).sort((a,b)=>Fish.range(a[0])[1]-Fish.range(b[0])[1])[0],y=D*rnd(.3,.55);if(q){d.bugs=d.bugs.filter(b=>b.first||b.st==='lie'||Math.abs(b.y-y)>60);for(let i=0;i<8;i++)d.bugs.push(this.one(Fish.bug(q[0],q[3]?q[3][0]:W.lv[0],{gold:false,u:Math.random()*.5}),GW/2+(i&1?1:-1)*rint(60,140),y+rint(-50,50),{swarm:true}));}}
      const shy=d.bugs.filter(b=>b.shy&&!b.first&&b.y>D*.25);if(shy.length&&chance(Math.min(.2,Fish.goldOdds()*1.6))){const b=pick(shy);b.w.gold=true;}
      // things: on the bottom, right where a crumb would come down, or on their way there. Now and then somebody lives in it
      if(!o.first||o.first.k==='bug')if(n0>0&&!o.easy&&chance(.5)){const L_=Fish.log(),th=W.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L_.things[q[0]])).map(q=>[{k:'thing',id:q[0]},q[1]*(L_.things[q[0]]?.5:1)]),it=W.items.map(q=>[{k:'item',id:q[0],n:q[2]||1},q[1]*.7]);
        if(th.length+it.length){const low=chance(.45),b=this.one(wpick(th.concat(it)),GW/2+(low?rint(-14,14):(chance(.5)?1:-1)*rint(30,52)),low?D-26:D*rnd(.3,.58),{st:'lie',rot:rnd(-.6,.6),drift:!low});if(chance(.3))b.guest=this.any(W,.5,0);d.bugs.push(b);}}}
    // the pond boils: three times as many. The big ones still want to see it hang, but they are quick about it. Whoever is nearest has the first bite, and then one small one every seventh of a second (K.rush)
    if(o.boil){d.most=this.K.lots;d.life=d.all=d.all*1.2;for(let i=0;i<20;i++){const f=.08+i*.035,w=this.any(W,f,0);put(w,f,0,{side:i&1?1:-1});}for(const b of d.bugs){b.boil=true;b.need*=.6;}}},
  plant(d){const L=d.L,R=seeded(3+(this.ID%7)),spots=(L.spots||[44,92,140,352,398,442,18,466]).map(x=>[x,.45+.55*Math.abs(x-240)/240]);let i=0;for(const[k,n]of L.weeds||[])for(let j=0;j<n;j++){if(k==='lily'){const x=[70,150,352,424][(j*2+this.ID)%4]+R()*20-10;d.weeds.push({im:()=>DiveArt.plant('lily',Math.round(d.deep/2),1+j%2),x,y:d.deep+2,lily:1,t:R()*200});continue;}const[x,z]=spots[i++%spots.length],h=Math.round((60+R()*110)*(.6+z*.5)),s=1+j%3;d.weeds.push({im:()=>DiveArt.plant(k,h,s),x:x+R()*16-8,y:d.deep-4,t:R()*200});}
    for(const b of d.bugs){const v=b.k.live;if(v==='climb'||v==='leaf'||v==='home'){const s=b.n%3+1,h=Math.round((d.deep-b.k.at[0]*d.deep*(v==='climb'?.5:1)+30)/2)&~7;b.stem=()=>DiveArt.plant('ribbon',Math.min(400,h),s);}}},
  /** A few pictures at a time, for 3 milliseconds, while the crumb is still in the air, so that nothing stutters later. False when there is nothing left to paint */
  warm(d,ms=3){if(!d.todo){const L=d.L,A=DiveArt;d.todo=[...A.warm(L),()=>DivePic.edges(A.floor(L)),...d.weeds.map(w=>w.im),...d.bugs.map(b=>b.stem).filter(Boolean)];if(d.shelves.length)d.todo.push(()=>A.ledge(L));
      for(const[pose,face]of[['reel',''],['heave','glad'],['joy','glad']])d.todo.push(()=>Chars.standing({pose,face}));d.todo.push(()=>DivePic.plate(),()=>A.crumb(5));   // you, too
      const all=d.bugs.map(b=>b.w).concat(d.big?[d.big.w]:[]);for(const w of all)if(w.k==='bug')for(const frame of[0,1])d.todo.push(()=>BugArt.get(w.id,{frame,gold:w.gold}),()=>DivePic.dim(w,frame,L),()=>DivePic.edge(w,frame),()=>DivePic.rim(w,frame));for(const g of[d.guard&&L.guard,d.top&&L.top])if(g)d.todo.push(...GUARDS[g].warm(L));}if(!d.todo.length)return false;const t=performance.now();do d.todo.shift()();while(d.todo.length&&performance.now()-t<ms);return true;},

  // ═════════════ ONE FRAME ═════════════
  step(d,C,hit,stop){const K=this.K;d.t++;if(stop)d.wish=true;if(d.stop>0){d.stop--;d.owe=Math.min(.8,d.owe+C.q+(hit&&d.st==='dive'?K.press:0));return;}
    const q=this.wind(d,C,hit);let up=0;
    if(d.st==='dive'){if(d.wish&&d.t>10){d.wish=false;this.hup(d,true);}else if(!d.plunged)this.down(d);else{up=Math.min(K.top,q*K.turn*clamp(d.deep/760,.85,1.2)/(1+Math.min(K.heavy,d.wt)*K.drag));
        // the first time somebody big is right there, the string gets heavy for a moment. Whoever stops now sees what comes of it
        d.held=d.help==='stop'&&d.helpT<this.HOLD;if(d.held)up*=.1;
        this.hangs(d,d.held?0:q);this.clock(d,q);}}
    else if(d.st==='up'){d.v=-Math.min(K.auto,1+d.ut*.4);d.ut++;if(d.ut%6===0)Sfx('reel',{r:1.1+d.ut*.006,v:.6});}
    else if(d.st==='yank'){this.yanks(d,hit);if(d.st!=='yank')return;}
    if(d.big&&d.big.lift>0&&up>0)up*=1.4;if(d.down)up-=d.down;   // the giant pulls, or it has had enough for now and comes along easily
    if(d.tug>0){d.tug--;up-=3.4*Math.sin(d.tug/this.TUG*Math.PI);if(d.tug%3===0)d.puff(d.T.x,d.T.y+20,2);}
    d.pull+=(clamp((up-d.v)/5,-.3,1)-d.pull)*.16;d.vy+=(d.v-up-d.vy)*.3;d.y+=d.v-up;const lo=d.deep-26;if(d.y>lo){d.y=lo;d.v=0;if(!d.land){d.land=true;Sfx('thud',{r:1.3,v:.5});for(let i=0;i<5;i++)d.parts.push({k:'m',x:d.x+rnd(-26,26),y:d.deep-10,r:rint(8,18),vx:rnd(-.5,.5),t:0});}}else if(d.y<lo-40)d.land=false;
    const W_=d.o.lesson&&d.bugs.find(b=>b.waits);if(W_&&d.plunged&&d.y<W_.y-54&&!W_.first){W_.first=true;W_.cool=0;}
    if((!d.chain.length||W_)&&d.y<14&&d.plunged&&d.st==='dive')d.y=14+Math.sin(d.t*.1)*2;   // nobody on it yet: it bobs until the first one is there
    d.py=d.y;d.eye.x=d.x;d.eye.y=d.y;this.notches(d,q);this.pose(d);
    d.ask=d.still>K.hang&&d.bugs.find(b=>b.st==='live'&&b.mind>.12);for(const b of d.bugs)this.live(d,b);d.bugs=d.bugs.filter(b=>!b.gone);this.apart(d);
    if(d.guard)GUARDS[d.L.guard].step(d.guard,d);if(d.top)GUARDS[d.L.top].step(d.top,d);if(d.big)this.below(d,d.big);this.helps(d);
    // whoever it was meant for is there within a second or two. If there is no such one, somebody small takes heart
    if(d.plunged&&d.st==='dive'&&!d.chain.length&&!d.bugs.some(b=>b.first||b.sure)&&!(d.big&&d.big.boss)&&++d.dull>40){d.dull=0;const b=d.bugs.filter(b=>b.w.k==='bug'&&b.st==='live').sort((a,b)=>a.shy-b.shy||Math.abs(a.y-d.y)-Math.abs(b.y-d.y))[0];if(b){b.first=true;b.st='live';}}
    if(d.st==='up'&&!d.chain.length&&d.y<=14){d.st='out';return;}   // you changed your mind
    if(d.y<=12&&d.chain.length&&(d.st==='dive'||d.st==='up')){if(d.own||d.cutting)this.fly(d);else{d.st='yank';d.y=12;d.v=0;d.ring=this.ringOf(d);Sfx('swing',{r:.7});}}},
  /** The reel. An A is worth a part of a turn, spread over a few frames so that it looks like one. Gives back how far it turned in this frame */
  wind(d,C,hit){const K=this.K;d.owe=Math.min(.8,d.owe+(hit&&d.st==='dive'&&d.plunged?K.press:0));const a=Math.min(d.owe,.04);d.owe-=a;let q=C.q+a;if(d.calm&&!q&&(C.held||C.press))q=.014;
    if(!d.plunged&&d.st==='dive'){d.ha-=d.v*.045;d.owe=0;return 0;}   // the string runs out
    if(q&&!d.dir)d.dir=C.s;d.ha+=C.s*q*Math.PI*2;d.turns+=q;d.spd+=(q*60-d.spd)*.12;d.idle=q>.002?0:d.idle+1;
    // does it hang still? A thumb that only trembles hasn't moved it
    d.jog=q>.002?Math.min(.06,d.jog+q):d.jog*.8;d.still=d.jog>.03?0:d.still+1;
    if(d.turns>.7)this.knows.turn=true;d.fresh+=q;return q;},
  /** Down it goes. The last bit is slower, and then the string is tight */
  down(d){const left=d.plunge-d.y;d.v=Math.min(d.v+1,14*(d.calm?.7:1),2.2+left*.13);if(d.t%3===0)d.puff(d.x,d.y-10,1);if(left<4){d.plunged=true;d.still=1;d.v=1.4;d.sv+=(chance(.5)?1:-1)*.05;Sfx('bounce',{r:1.3,v:.5});Input.buzz(14);d.puff(d.x,d.y,7);d.ghost=true;}},
  /** Somebody turns: up. Nobody turns: it hangs still for a moment, and then it sinks, slowly, but never away from somebody who is making up its mind, and soon if that one is below it */
  hangs(d,q){const K=this.K;if(q>.002){d.rest=0;d.hang=0;d.v*=.7;}else{if(!d.ask||d.ask.y>d.y)d.rest++;const s=K.sink*d.feel.sink*(d.calm?.5:1)*(1+Math.min(.5,d.wt*.02));if(d.rest>(d.ask&&d.ask.y-d.y>14?K.late:K.wait))d.v=Math.min(s,d.v+.05);else d.v*=.82;d.hang=Math.abs(d.vy)<.5?d.hang+1:0;}},
  /** The crumb is the only clock (without one, the string comes in after 20 seconds in which nobody touched it). A crumb that nobody turns is eaten sooner. Once a giant has it, there is none */
  clock(d){if(d.eaten&&d.st==='dive'&&!d.tug&&(d.idle>200||!d.big.boss&&++d.had>1200)){this.hup(d);return;}if((d.calm||d.o.easy)&&d.idle>1200&&d.chain.length&&!(d.o.lesson&&d.turns<.7)){this.hup(d,true);d.own=false;return;}if(d.calm||d.o.easy||d.eaten||d.big&&(d.big.boss||d.big.st!=='wait'&&d.big.st!=='gone'))return;const k0=this.bites(d);d.life-=d.idle>200&&d.turns<.5?2.6:1;const k=this.bites(d);if(k<k0&&k>0){Sfx('crunch',{r:1+(5-k)*.06,v:.7});d.bite=10;}
    if(d.life<=0){if(this.asks(d))d.life=1;else this.hup(d);}},
  /** Somebody big is making up its mind about a crumb that you hold still, or on its way already: nobody eats the last bit now, and nobody has to tell you to turn */
  asks:d=>d.bugs.some(b=>b.shy&&(b.st==='see'||b.st==='go'||d.still&&b.st==='live'&&b.mind>.12)),
  /** 5 a whole one, 4, 3, 2, 1 the last bit, 0 gone */
  bites:d=>d.eaten?0:d.calm||d.o.easy?5:clamp(Math.ceil(d.life/d.all*5),0,5),
  notches(d,q){const W=d.wt;if(d.quiet>0)d.quiet--;d.notch+=q*this.K.notch;if(d.notch>=1&&!d.quiet){d.notch=Math.min(1,d.notch-1);d.quiet=3;d.nk=(d.nk||0)+1;Sfx('reel',{r:clamp(1.3-W*.05,.55,1.3)+(d.nk%2)*.05,v:clamp(.6+W*.03,.6,1)});Input.buzz(W>8?16:W>4?11:6);d.sv+=(d.nk&1?1:-1)*(.005+Math.min(.01,W*.0006));if(W>5&&d.nk%4===0)Sfx('creak',{r:1.2-Math.min(.5,W*.025),v:.35,must:1});if(d.nk%2===0)d.puff(d.x,d.y+8,1);}},
  /** The string comes in by itself, with everybody on it. own: you said so, or time is up */
  hup(d,own){if(d.st!=='dive')return;if(!d.chain.length&&!own){d.life=40;return;}d.st='up';d.ut=0;d.own=own;if(!own&&!d.eaten){d.eaten=true;Sfx('chomp');}Sfx('whoosh',{r:1.2});Sfx('zing');d.puff(d.x,d.y,8);d.sv+=.05;},
  /** A contest is over: in it comes, with everybody who is on it, and no ring */
  cut(d){if(d.st==='dive'){d.cutting=true;d.plunged=true;this.hup(d,true);}else if(d.st==='yank'){d.ring=null;this.fly(d);}},

  // ═════════════ THE STRING, AND EVERYBODY ON IT ═════════════
  /** Where everybody hangs: one below the other, a little to the left, a little to the right, and a swing runs down it from the top. When it gets long, they hold on closer, and in the ring at the top closer than that (sq). ride: sits on the giant's back */
  pose(d){d.sv+=-d.sw*.014-d.sv*.035;d.sw=clamp(d.sw+d.sv,-.9,.9);d.hist[d.t&63]=d.sw+Math.sin(d.t*.033)*.05;d.sq=d.st==='yank'?Math.min(1,d.sq+.05):d.sq||0;let x=d.x,y=d.y+14,i=0,sum=0,W=0;for(const c of d.chain){W+=c.wt;if(c.ride===undefined)sum+=c.len;}d.wt=W;const open=.5-Math.max(0,d.pull)*.24,fit=Math.min(1,lerp(284,150,d.sq)/(sum*.84+1)),lo=d.deep-20;
    d.chain.forEach((c,n)=>{c.t++;if(c.j>0)c.j--;const k=smooth(c.j/c.jn||0),h=d.hist[(d.t-4*n-2)&63];
      if(c.ride!==undefined){const g=d.chain[0],q=.2+c.ride*.17,s=c.ride&1?1:-1;c.flip=s<0;c.X=lerp(g.X,g.tx,q)+s*(20+c.ride*4);c.Y=lerp(g.Y,g.ty,q)-Math.abs(Math.sin(c.t*.13+c.a))*4;c.rot=Math.sin(c.t*.1+c.a)*.12+h*.4+s*.35;c.X+=(c.jx||0)*k;c.Y+=(c.jy||0)*k;c.tx=c.X;c.ty=c.Y;return;}
      const phi=(i&1?-1:1)*open*(c.w.giant?.4:c.w.k==='bug'?1:.35)+h*(1+n*.1)+Math.sin(d.t*(.13+c.n%5*.012)+c.a)*.07;c.flip=!!(i&1);i++;c.X=x+k*(c.jx||0);c.Y=y+k*(c.jy||0);c.rot=Math.PI/2-phi-(c.flip?Math.PI-c.ang:c.ang);c.tx=c.X+Math.sin(phi)*c.len;c.ty=c.Y+Math.cos(phi)*c.len;x+=Math.sin(phi)*c.len*.9;y=Math.min(lo,y+Math.cos(phi)*c.len*.92*fit);});d.T.x=x;d.T.y=y;},
  /** One more. It holds on to the last one, and everything swings. Taken from a slow crumb, or one that was slow when it set off, it's a clean one: a purer note, a golden number, and it counts bigger. Only bugs have a number: the last one is the number on the bank */
  join(d,b){const back=b.lostOnce,clean=!back&&!b.first&&b.w.k==='bug'&&d.st==='dive'&&b.lvl<(b.hy<60?this.K.skin:this.K.level)&&(b.calm||d.still>=this.K.still);d.bugs=d.bugs.filter(q=>q!==b);const n=d.chain.length,at={x:b.x,y:b.y};if(clean){b.clean=true;d.combo++;b.w.u=Math.min(1.12,(b.w.u||0)+.08);b.mm=Fish.size(b.w.id,b.w.u);}if(back)d.lost--;
    if(b.shy&&b.calm)this.knows.stop=true;b.st='on';b.first=b.next=false;b.no=d.joined=(d.joined||0)+1;b.a=rnd(6);b.jn=b.j=clamp(Math.round(Math.abs(d.T.y-b.y)/11),9,20);b.jx=b.jy=0;d.chain.push(b);d.dull=0;d.fresh=0;if(d.help!=='stop'||b.n===d.helpN)d.help='';this.pose(d);b.jx=at.x-b.X;b.jy=at.y-b.Y;b.X=at.x;b.Y=at.y;
    d.sv+=clamp((at.x-d.x)/60,-1,1)*-.06*Math.min(1.6,b.wt/(1+(d.wt-b.wt)*.2));d.v*=.6;d.stop=b.w.giant?10:b.shy?6:4;
    const step=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n)],r=Math.pow(2,step/12);Sfx('pop',{r:r*.9,must:1,tune:1});Sfx(b.w.k!=='bug'?'clang':clean?'chime':'timing_good',{r:r*.75,v:.8,tune:1});Input.buzz(b.shy?36:24);d.puff(at.x,at.y,b.w.giant?16:6);
    if(b.w.k==='bug')d.pops=[{x:d.x+(at.x>d.x?-1:1)*58,y:d.y-6,t:0,s:d.chain.filter(c=>c.w.k==='bug').length,c:clean||b.w.gold?'#ffe050':'#fff',z:clean?44:36,clean:clean?Math.min(3,d.combo):0}];
    if(clean&&d.combo===this.K.combo)this.visit(d);
    if(!d.hush)for(const q of d.bugs)if(q.st!=='lie'&&q.st!=='fall'&&!q.first&&!q.next&&!q.boil&&Math.abs(q.y-at.y)<this.K.scare){if(q.shy&&(q.st==='see'||q.st==='go'||q.mind>.25&&d.turns>.3)){q.fl=6;continue;}   // it's on its way, or had nearly made up its mind: a flinch, no more
        q.cool=q.swarm?16:q.shy?this.K.flinch:this.K.shook;q.mind=Math.max(0,q.mind)*.45;q.fl=12;if(q.st!=='live')this.rest(q);}
    if(b.guest){const g=this.one(b.guest,b.x,b.y,{});g.st='go';g.g=0;g.first=true;g.late=26;d.bugs.push(g);b.guest=null;}},
  /** Three clean ones in one dive, and somebody comes to see who does that: one of this water that you don't have yet, the rarest one before the others, or else a really big one, and now and then a golden one. It still wants to see the crumb hang */
  visit(d){const W=d.W,here=d.bugs.concat(d.chain).map(b=>b.w.id),L=(W.all||W.bugs).filter(q=>BUGS[q[0]]&&cond(q[2])&&!this.WALKS[lifeOf(q[0]).live]);if(d.o.who||d.o.boil||d.o.alone||d.y<170||!L.length||d.big&&d.big.st!=='wait'&&d.big.st!=='gone')return;const nw=L.filter(q=>!Fish.log().got[q[0]]&&!here.includes(q[0])),q=nw.length?nw.sort((a,b)=>a[1]-b[1])[0]:wpick(L.map(q=>[q,Fish.range(q[0])[1]/Math.sqrt(q[1])])),lv=q[3]||W.lv,w=Fish.bug(q[0],lv[1],{u:rnd(.8,1.08),gold:!nw.length&&chance(.15)}),s=chance(.5)?-1:1,k=lifeOf(w.id),y=k.at[1]?Math.max(66,d.y-rint(120,150)):0;   // whoever stands on the water does so here, too
    const b=this.one(w,GW/2+s*(GW/2+30),y,{shy:.35,big:W.big});b.hx=GW/2+s*rint(104,132);b.hy=y;b.star=1;b.k=Object.assign({},k,{back:undefined,at:k.at[1]?[0,.9]:k.at});b.st='back';b.b0=0;b.t=0;b.cool=0;d.bugs.push(b);Sfx('star',{r:1.2,tune:1});},
  /** Something bumps into it, and everything swings. Only the last one can be shaken off, and only if it was hit. The one on the crumb never is. True if it touched */
  bump(d,x,y,rx,ry){if(d.st!=='dive')return false;const n=d.chain.length,at=c=>[.25,.6,.95].some(k=>Math.abs(lerp(c.X,c.tx,k)-x)<rx&&Math.abs(lerp(c.Y,c.ty,k)-y)<ry);if(!d.chain.some(at))return false;
    d.sv+=(x<d.x?1:-1)*.09;Fx.shake(4,12);Sfx('bounce');Input.buzz(45);d.stop=6;d.parts.push({k:'h',x:(x+d.T.x)/2,y,t:0});if(n>1&&at(d.chain[n-1]))this.drop(d,x<d.x?1:-1);return true;},
  drop(d,s){const c=d.chain[d.chain.length-1];if(!c||c.w.giant||c.must||c.ride!==undefined)return;d.chain.pop();d.lost++;Object.assign(c,{st:'fall',lostOnce:true,x:lerp(c.X,c.tx,.5),y:lerp(c.Y,c.ty,.5),v:2.4,vx:s*2.2,vr:s*.16,f:150,rot:0,cool:0,mind:0,clean:false});d.bugs.push(c);this.pose(d);Sfx('escape',{v:.6});d.pops=[{x:c.x,y:c.y-30,t:0,s:'!',c:'#ffd0c0',z:28}];},

  // ═════════════ EVERYBODY WHO ISN'T ON IT YET ═════════════
  /** Goes about its day, sees the crumb, makes up its mind, comes for it */
  live(d,b){const k=b.k,K=this.K,dx=d.x-b.x,dy=d.y-b.y,ax=Math.abs(dx),ay=Math.abs(dy);b.t++;if(b.cool>0)b.cool--;if(b.fl>0)b.fl--;
    if(b.st==='lie'){if(b.drift){b.y+=.22;b.x+=Math.sin(b.t*.02+b.a)*.3;b.rot+=Math.sin(b.t*.013)*.004;if(b.y>d.deep-26){b.y=d.deep-26;b.drift=false;}}if(!d.plunged||d.st!=='dive'||d.chain.length>=d.most)return;b.near=ay<44&&ax<62&&d.still>4?(b.near||0)+1:0;if(b.near>8||b.sure&&ay<70)this.join(d,b);return;}
    if(b.st==='fall'){b.y+=b.v;b.v=Math.max(.45,b.v*.94);b.x+=b.vx;b.vx*=.95;b.rot+=b.vr;b.vr*=.97;b.fr=b.t>>2&1;b.f--;const u=d.T.x-b.x,v=d.T.y-b.y;if(b.f<120&&d.st==='dive'&&(Math.abs(u)<46&&Math.abs(v)<42||ax<46&&ay<42)){this.join(d,b);return;}if(b.w.k!=='bug'){if(b.y>d.deep-26){b.st='lie';b.drift=false;}return;}if(this.settled(b)){if(b.y>Math.min(d.deep-20,d.cam+GH+70))b.gone=true;return;}   // its house is a long way up
      if(b.f<=0||b.y>d.deep-30){b.st='live';b.hx=clamp(b.x,80,GW-80);b.hy=b.y;b.rot=0;b.cool=60;b.lostOnce=true;}return;}
    if(b.st==='go'){this.goes(d,b);return;}
    if(b.st==='back'){const y=b.shelf?b.shelf.y-19*b.s:b.hy,u=b.hx-b.x,v=y-b.y,r=Math.hypot(u,v);b.left=u<0;b.fr=b.t>>2&1;b.rot*=.8;if(r<5||b.t-b.b0>120){b.st='live';b.rot=0;}else{b.x+=u/r*Math.min(r,5);b.y+=v/r*Math.min(r,5);}return;}
    if(b.st==='see'){if(!b.g++){b.calm=d.still>=K.still;b.lvl=ay;}b.left=dx<0;b.rot*=.8;b.fr=1;if(b.g>=(b.shy?11:6)||b.first){b.st='go';b.g=0;Sfx('swing',{r:b.shy?1.05:1.5,v:.45});}return;}
    // somebody big that you threw at is there first, but it wants to see the crumb hang, too. If you wind it away, it's one like the others
    if(b.first&&b.shy&&!b.must&&!d.o.easy&&d.plunged&&d.st==='dive'){if(d.turns>.5){b.first=false;b.mind=ay<K.early?K.look:0;b.cool=0;return;}if(d.still<22){this.think(d,b,clamp(d.still/22,.12,1));return;}}
    if(b.first||b.next){if(b.late>0){b.late--;return;}if(d.plunged&&(d.st==='dive')&&(!b.next||d.chain.length&&d.fresh>K.fresh)){b.st='go';b.g=0;return;}}
    const hung=d.still>K.hang,fresh=d.boil?0:K.fresh,play=(!d.boil||b.first||b.shy||d.t-(d.last||0)>=K.rush)&&d.st==='dive'&&d.plunged&&!d.hush&&!b.cool&&(d.boil||d.chain.length||b.first||b.shy&&!d.o.lesson)&&d.chain.length<d.most;
    // it had a look at the crumb, and then you wound it away: it shrugs, and goes about its day
    if(b.mind<0){b.mind=Math.min(0,b.mind+.022);this.think(d,b,b.mind);return;}
    if(!b.shy){if(play&&(!d.ask||d.boil)&&d.fresh>=fresh&&Math.abs(d.vy)<K.bold&&dy<(b.hy>=60?34+Math.max(0,-d.vy)*16:hung?K.skin:34+Math.max(0,-d.vy)*6)&&dy>-46){b.st='see';b.g=0;d.last=d.t;b.left=dx<0;Sfx('blip',{r:1.5,v:.35});return;}}
    else{const top=b.hy<60,far=top?Math.max(0,dy-60):ay,lim=dy<0?K.zone:top?50:K.early,on=play&&far<(b.mind>0?lim:hung?Math.min(lim,K.near+K.wide):dy>0?Math.min(lim,K.slow-Math.min(0,d.vy)*16):0);if(on)b.saw=true;   // nobody can stop next to somebody on the surface: a little below is close enough
      if(on&&hung){b.mind+=clamp(1-(far-K.near)/K.wide,K.far,1)/b.need*(d.calm?1.4:1);if(b.mind>=1&&!d.chain.length&&d.bugs.some(q=>q.first&&(q.st==='live'||q.st==='see'||q.st==='go')))b.mind=.99;   // whoever you threw at comes first
        if(b.mind>=1){b.st='see';b.g=0;b.mind=0;b.left=dx<0;Sfx('blip',{r:1.15,v:.6});return;}}
      else if(on){b.mind=b.mind<K.look?Math.min(K.look,b.mind+.05):Math.max(K.look,b.mind-K.lose);}
      else if(b.saw&&!b.cool&&dy<-K.zone&&d.st==='dive'){b.saw=false;b.mind=b.w.gold?0:-1;return;}
      else if(b.mind>0)b.mind=Math.max(0,b.mind-.03);
      if(b.mind>.1){this.think(d,b,b.mind);return;}}
    this.day(d,b);},
  /** Two big ones never end up on top of each other: you couldn't tell who is who */
  apart(d){const B=d.bugs;for(let i=0;i<B.length;i++){const a=B[i];if(!a.shy||a.st!=='live')continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(!b.shy||b.st!=='live')continue;const x=b.x-a.x,y=b.y-a.y,w=(a.s+b.s)*25;if(Math.abs(x)>w||Math.abs(y)>w*.9)continue;const s=y>0||!y&&a.n<b.n?1:-1,v=1.5*(1-Math.abs(y)/(w*.9))+.4;for(const[q,k]of[[a,-s],[b,s]])if(!q.shelf&&!q.k.back&&!this.WALKS[q.k.live]&&!(q.mind>.3)){if(q.hy<60){q.x=clamp(q.x+(q.x<(q===a?b:a).x?-v:v),80,GW-80);continue;}   // nobody gets pushed out of the water
        q.y+=k*v;if(!q.stem||q.k.live!=='climb')q.hy=clamp(q.hy+k*v,30,d.deep-40);}}}},
  /** What they do all day (LIVE): for them the crumb is what they look at, and whoever lives on a shelf stays on it */
  day(d,b){const T=d.T;d.T=d.eye;d.on=b;(LIVE[b.k.live]||LIVE.row).call(LIVE,b,d);d.T=T;d.on=null;if(b.shelf){if(b.x<b.shelf.l+34)b.left=false;if(b.x>b.shelf.r-34)b.left=true;b.x=clamp(b.x,b.shelf.l+20,b.shelf.r-20);return;}
    if(b.y<90&&b.x<210&&!this.settled(b)){b.x+=2;b.hx=Math.max(b.hx,210);b.left=false;}   // not into the bank you stand on
    if(b.fl>0)b.x+=(b.x>d.x?1:-1)*b.fl*.22;else if(b.shy&&!this.settled(b)&&Math.abs(b.x-d.x)<86&&b.k.live!=='fetch')b.x+=(b.x>d.x?1:-1)*.7;},   // big ones keep to the side, so that you see your string
  /** Making up its mind, k from 0 to 1: turns to the crumb, comes a little closer, stretches, trembles. Below 0: no. It turns away */
  think(d,b,k){b.t++;const s=b.x>d.x?1:-1;b.k.think(b,d,k);
    if(this.settled(b))return;b.hx=clamp(b.x,90,GW-90);if(b.k.live!=='hang')b.hy=clamp(b.y,d.deep*b.k.at[0],d.deep*b.k.at[1]);},
  /** Off it goes. It swims for the crumb, and whatever part of the string it gets hold of first will do: from there it climbs down to the last one */
  goes(d,b){b.g++;if(b.late>0){b.late--;b.y-=.6;return;}const c=d.chain,x=d.x,y=c.length?clamp(b.y,d.y,Math.max(d.y,d.T.y-10)):d.y,dx=x-b.x,dy=y-b.y,r=Math.hypot(dx,dy)||1,jet=b.k.live==='jet',v=jet?8:Math.min(7.5,Math.max(b.k.go||3,b.first?3.4:b.shy?5:3.8)*Math.min(1.3,.3+b.g*.09)+Math.max(0,b.g-26)*.1);
    b.x+=dx/r*Math.min(r,v);b.y+=dy/r*Math.min(r,v)+(c.length?0:Math.min(0,d.vy)*.8);if(b.k.live==='spin'){b.x+=Math.cos(b.t*.4)*2.4;b.y+=Math.sin(b.t*.4)*2.4;}if(Math.abs(dx)>6)b.left=dx<0;b.rot+=(clamp(dy/r,-1,1)*(b.left?-.4:.4)-b.rot)*.2;b.fr=b.t>>2&1;if(jet||b.shy&&b.g%3===0)d.puff(b.x-Math.sign(dx)*24,b.y,1);
    if(d.st!=='dive'&&d.st!=='yank'){if(d.st!=='up'||b.g>60)this.rest(b);}
    if(r<22+b.s*6&&(d.st==='dive'||d.st==='yank'&&!d.ring.done||d.st==='up'&&b.first)){if(d.chain.length>=d.most){this.rest(b);b.cool=99;return;}this.join(d,b);return;}
    if(!b.first&&b.g>75){this.rest(b);b.cool=60;b.mind=b.shy?-1:0;}},
  /** Never mind. Whoever has a place of its own goes back there, everybody else just goes on */
  rest(b){b.st=this.settled(b)?'back':'live';b.b0=b.t;},


  // ═════════════ THE TOP ═════════════
  /** t: frames · u: how far it has closed, at: where it fits · halt: frames that it stands still at stop */
  ringOf(d){const R=this.K.ring,G=d.big&&d.big.st==='on'&&!d.big.boss,at=d.o.easy?R.at[0]:Math.round(G?46:clamp(R.at[0]+3-d.wt*1.7,...R.at.slice().reverse())+rnd(-2,2));return{t:0,u:0,at,stop:G?rint(20,28):0,halt:G?R.halt:0,wait:0};},
  /** The ring closes around everybody, once: slowly around a short string, fast around a heavy one. With "Timing hits" off it waits for you, and it waits long */
  yanks(d,hit){const R=this.K.ring,r=d.ring;d.y=12+Math.sin(d.t*.2);d.v=0;r.t++;if(r.done){if(++r.done>7)this.fly(d);return;}if(r.halt>0&&r.u===r.stop)r.halt--;else r.u++;if(d.calm&&r.u>r.at){r.u=r.at;if(++r.wait>900){r.done=1;d.yank='good';return;}}
    const off=Math.abs(r.u-r.at);r.on=off<=R.gold;if(hit&&r.t>=R.from){r.done=1;d.yank=off<=R.gold?'gold':off<=R.good?'good':null;d.stop=d.yank==='gold'?8:3;if(d.yank==='gold'){Sfx('timing_perfect');Input.buzz(45);}else if(d.yank)Sfx('timing_good');return;}
    if(r.u>r.at+R.good)this.fly(d);},
  /** Out! With a good yank whoever is near the top jumps on as well */
  fly(d){const n=d.o.alone||d.big&&d.big.boss?0:d.yank==='gold'?chance(.5)?2:1:d.yank?1:0;d.st='out';d.ot=0;d.power=d.yank==='gold'?4:d.yank?2.4:1.2;d.left=d.life;if(n){const near=d.bugs.filter(b=>b.w.k==='bug'&&b.st!=='fall'&&!b.w.giant&&!b.gone).sort((a,b)=>a.y-b.y).slice(0,Math.min(n,d.most+2-d.chain.length));for(const b of near){b.X=b.x;b.Y=b.y;b.rot=0;b.wave=true;b.clean=false;b.no=d.joined=(d.joined||0)+1;d.chain.push(b);}d.bugs=d.bugs.filter(b=>!b.wave);}
    Sfx('splash');Sfx('gotcha');Input.buzz(45);Fx.shake(d.yank==='gold'?7:4,14);if(d.top&&d.top.st!=='gone'){d.top.st='gone';d.top.g=0;Sfx('honk',{r:1.7});}},
  /** What came up: the first one first. A star for coming along, one for a clean grab, one for a golden yank */
  haul:d=>d.chain.slice().sort((a,b)=>a.no-b.no).map(c=>({w:c.w.of||c.w,mm:c.mm,stars:1+(c.clean?1:0)+(d.yank==='gold'?1:0),clean:!!c.clean})),

  // ═════════════ A PALE THUMB, UNTIL YOU HAVE DONE IT ONCE ═════════════
  /** 'roll' right after the plunge, and then the other half: 'stop', when somebody big is right there. For that one the string stops by itself (d.held), so everybody sees once what comes of it. 'stop' again when a giant pulls. Not a word about any of it. In a lesson, and in the first three dives there ever were */
  helps(d){const o=d.o,may=Opts.help!==false||o.tell,n=Fish.log().dives||0,green=o.tell||n<3;d.ghost=false;if(!may||d.st!=='dive'||!d.plunged){d.help='';return;}
    if(d.turns<.7&&(o.tell||green&&!this.knows.turn)&&(d.idle>4||d.help==='roll')&&!this.asks(d)){d.help='roll';d.ghost=true;return;}if(d.help==='roll')d.help='';
    if(d.big&&d.big.st==='pull'){if(!this.knows.pull&&d.big.t>12){if(d.help!=='stop')d.helpT=this.HOLD;d.help='stop';d.helpT++;}else d.help='';return;}
    if(d.help==='stop'){if(++d.helpT>150||!d.bugs.some(b=>b.n===d.helpN&&(b.st==='live'||b.st==='see'||b.st==='go')&&d.y-b.y>-90))d.help='';return;}
    if((o.tell||n<8&&!this.knows.stop)&&!d.boil&&!d.helped&&d.chain.length&&d.turns>1&&d.y>130){const b=d.bugs.find(b=>b.shy&&!b.cool&&b.st==='live'&&d.y-b.y>-20&&d.y-b.y<(o.tell?30:42));if(b){d.help='stop';d.helped=true;d.helpN=b.n;d.helpT=0;b.mind=Math.max(b.mind,.2);}}},
  /** For the A button of a phone: what it would do, and whether now is the moment (Fish.label and Fish.cue ask) */
  label:d=>d.st==='yank'&&d.ring&&!d.ring.done&&d.ring.u>=d.ring.at-Dive.K.ring.call?'NOW!':d.st==='card'?d.keep?'Keep it':'Put back':'',
  cue:d=>d.st==='yank'&&d.ring&&d.ring.on&&!d.ring.done?'hit':'',
};
