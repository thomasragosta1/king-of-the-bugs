'use strict';
// ─────────────────────────────────────────────────────────────
// dive.js — under water. The crumb goes down on its string, and everybody down there would like it.
//   Big ones didn't get big by being careless: they want to look at it longer, from closer by (shy). A long chain makes them curious.
//   One thing to do: roll the reel, and the crumb goes up, notch by notch. Rest, and it sinks.
//   The first one grabs the crumb. The next one grabs the first one's leg. And so on. At the top they all come flying out.
//   When the pond has been boiling (the frenzy), there are twice as many down there: o.boil
//   Dive.make({water,first,…})   a dive, as one plain object (d). Nobody needs a picture to play it
//   Dive.step(d,C,hit,stop)      one frame. C: Input.crank.read(), hit: a press or a tap, stop: B
//   Scenes.push('dive',{d})      the same with a picture. Gives back {list:[{w,mm}…],pick: which one to catch, or -1}
// Who lives there and how: js/world/divelife.js. What it looks like: js/art/dive_art.js. What comes of it: Fish.brought() in js/world/fishing.js.
//   st  dive   you are playing          up   the string comes in by itself: the crumb is all gone, or you said so
//       out    they fly                 card  who it was
// The crumb is the only clock. It gets smaller, slower in the cold below than up here, and when it's gone the string comes in, with everybody on it.
// ─────────────────────────────────────────────────────────────
const Dive={
  /** turn: how many pixels one turn is worth with nobody on it · drag: how much less for each unit of weight · sink, heavy: how fast it goes down, and how much faster with weight · wait: frames before it starts to sink · calm: nobody takes a crumb that comes by faster than this · skin: turns that it takes to get out of the water · life: frames that a crumb lasts · press: what an A is worth, in turns */
  K:{turn:150,drag:.12,sink:3,heavy:.07,fast:3.8,wait:7,pick:.16,calm:1.9,life:500,press:.22,notch:8,auto:6.4,reach:20,skin:.7},
  ID:0,
  look(w){const L=w.look||{hollow:'dark',lilyport:'salt',lily_boats:'salt',mossywoods:'clear',mosswick:'clear'}[w.id];return LOOKS[L]||LOOKS.pond;},
  /** Weight: a whirligig is .8, a giant water bug 3.5, a big one 8 */
  weigh:(w,mm)=>w.k!=='bug'?(THINGS[w.id]&&THINGS[w.id].heavy?3:1.4):w.giant?7:clamp(.5+mm/18,.6,4),
  scale:(w,mm)=>w.k!=='bug'?2.6:Math.round((w.giant?3:clamp(1+mm/42,1,2.3))*8)/8,
  one(w,x,y,o={}){const bug=w.k==='bug',mm=bug?Fish.size(w.id,w.u):0,k=bug?lifeOf(w.id):{see:[60,60],go:0,live:'lie'},s=this.scale(w,mm),z=bug&&!w.giant?clamp((mm-9)/30,0,1):0,h=bug?HOLD[w.id]||[8,42,56,36]:[12,2,12,22];
    return Object.assign({n:++this.ID,w,k,mm,s,wt:this.weigh(w,mm),x,y,hx:x,hy:y,a:rnd(6),t:rint(0,99),st:'live',shy:z,need:(k.need||15)+z*24,left:x>GW/2,rot:0,fr:0,near:0,cool:0,ax:h[0],ay:h[1],len:Math.hypot(h[2]-h[0],h[3]-h[1])*s,ang:Math.atan2(h[3]-h[1],h[2]-h[0])},o);},
  /** Somebody for a depth between 0 and 1, out of the list of this water */
  any(W,f,had={}){const L=Fish.log(),B=W.bugs.filter(q=>BUGS[q[0]]&&cond(q[2])&&(had[q[0]]||0)<2),fits=B.filter(q=>{const[a,b]=lifeOf(q[0]).at;return f>=a-.03&&f<=b+.03;}),q=wpick((fits.length?fits:B.length?B:W.bugs).map(q=>[q,Math.sqrt(q[1])*(q[1]<3?1+Fish.row()*.09:1)*(G.caught[q[0]]?1:1.5)])),lv=q[3]||W.lv;
    had[q[0]]=(had[q[0]]||0)+1;return Fish.bug(q[0],rint(lv[0],lv[1]),{gold:false,u:clamp((Math.random()+Math.random())*.24+f*.62+(chance(.06)?.3:0),0,1.1)});},
  /** o: {water, first: who it is for, giant: the big one that waits below, what: more things lying there, easy: nobody chases you} */
  make(o){const W=o.water,L=this.look(W),log=Fish.log(),D=L.deep,calm=!Opts.timing,had={},n0=log.dives||0,K_=this.K.life;
    const d={W,L,o,deep:D,calm,t:0,st:'dive',x:GW/2,y:-26,mud:0,dull:0,skin:0,run:0,v:7,rest:0,sunk:0,pull:0,cam:-150,chain:[],bugs:[],parts:[],pops:[],weeds:[],T:{x:GW/2,y:0},sw:0,sv:0,hist:new Float32Array(64),life:this.K.life,all:this.K.life,owe:0,notch:0,turns:0,ha:0,stop:0,quiet:0,lost:0,left:0,power:0,spd:0,ghost:false,seen:0,big:null,guard:null,top:null,floorAt:x=>D-3-Math.max(0,x-380)*.3-Math.max(0,120-x)*.24,
      puff:(x,y,n)=>{for(let i=0;i<n;i++)if(d.parts.length<70)d.parts.push({k:'b',x:x+rnd(-5,5),y:y+rnd(-4,4),v:rnd(.7,1.8),r:pick([1,2,2,3,4]),a:rnd(6),t:0});},ringAt:x=>{d.parts.push({k:'r',x,y:0,t:0});},bump:(x,y,rx,ry)=>this.bump(d,x,y,rx,ry)};
    // who you aimed at comes first. If that was a glint, it lies down there, right under you
    let f=o.first;const lies=[];if(f&&f.k!=='bug'){lies.push(f);f=null;}if(!f)f=this.any(W,.1,had);else had[f.id]=1;if(o.giant)had[o.giant.id]=2;let turn=chance(.5)?1:-1;
    const sx=chance(.5)?-1:1;d.bugs.push(this.one(f,GW/2+sx*rint(150,190),rint(150,190),{first:true,cool:0}));
    for(const q of[.03,.1,.3,.39,.48,.57,.66,.75,.84,.92,.99]){const w=this.any(W,q,had),k=lifeOf(w.id),y=clamp(q+rnd(-.03,.03),k.at[0],k.at[1])*D,side=turn=q<.2?1:-turn,at=k.live==='climb'||k.live==='leaf'||k.live==='home'?GW/2+side*rint(76,112):GW/2+side*(k.live==='jet'?rint(120,170):rint(60,170));
      for(let i=0;i<(k.n||1);i++){const b=this.one(i?Object.assign({},w,{u:Math.random()}):w,at+(i?rint(-60,60):0),y+(i?rint(-40,40):0));if(k.at[0]===1)b.hx=b.x=GW/2+side*rint(20,60);d.bugs.push(b);}}
    // now and then a whole cloud of the smallest ones, all at one depth
    if(o.swarm||!o.giant&&!o.boil&&n0>1&&chance(.13)){const q=W.bugs.filter(q=>BUGS[q[0]]&&cond(q[2])).sort((a,b)=>Fish.range(a[0])[1]-Fish.range(b[0])[1])[0],y=D*rnd(.36,.66);if(q){d.swarm=true;d.bugs=d.bugs.filter(b=>b.first||Math.abs(b.y-y)>70);for(let i=0;i<9;i++)d.bugs.push(this.one(Fish.bug(q[0],q[3]?q[3][0]:W.lv[0],{gold:false,u:Math.random()}),GW/2+(i&1?1:-1)*rint(46,130),y+rint(-46,46),{need:8}));}}
    // the pond boils: twice as many, nobody is shy, and nobody guards anything
    if(o.boil){d.boil=true;d.life=d.all=K_*1.25;for(let i=0;i<13;i++){const f=.12+i*.066,w=this.any(W,f);d.bugs.push(this.one(w,GW/2+(i&1?1:-1)*rint(50,150),f*D+rint(-16,16)));}for(const b of d.bugs){b.shy=0;b.need=8;}}
    if(chance(Math.min(.2,Fish.goldOdds()*1.6))){const b=pick(d.bugs.filter(b=>!b.first&&b.y>D*.3));if(b)b.w.gold=true;}
    // what lies at the bottom. One thing, right in the middle, where a crumb comes down
    if(!lies.length&&n0>0&&chance(.6)){const L_=log,th=W.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L_.things[q[0]])).map(q=>[{k:'thing',id:q[0]},q[1]*(L_.things[q[0]]?.5:1)]),it=W.items.map(q=>[{k:'item',id:q[0],n:q[2]||1},q[1]*.7]);if(th.length+it.length)lies.push(wpick(th.concat(it)));}
    for(const w of lies)d.bugs.push(this.one(w,GW/2+rint(-14,14),D-26,{st:'lie',sure:o.first===w,rot:rnd(-.6,.6)}));   // sure: that's what you threw at, and the crumb finds it by itself
    if(o.giant)d.big={w:o.giant,st:'lurk',t:0,b:null};
    if(!o.easy&&!o.boil&&n0>0&&L.guard)d.guard={st:'home',x:0,y:0,hy:D*rnd(.44,.54),side:chance(.5)?-1:1,t:0,f:0,cool:0,proud:0,shake:0};if(d.guard){const g=d.guard;g.home=g.side;g.x=g.side<0?110:370;g.y=g.hy;g.left=g.side>0;}
    if(!o.easy&&n0>1&&L.top&&chance(o.duck===undefined?.5:o.duck))d.top={x:GW/2+rint(70,96),t:rint(0,99),k:0,st:'swim',fed:0};
    d.ghost=(n0<1||!Pull.knows.turn)&&Opts.help!==false;
    this.plant(d);return d;},
  plant(d){const L=d.L,R=seeded(3+(this.ID%7)),spots=[[44,1],[92,.7],[140,.5],[352,.55],[398,.8],[442,1],[18,.6],[466,.7]];let i=0;for(const[k,n]of L.weeds)for(let j=0;j<n;j++){if(k==='lily'){const x=[70,150,352,424][(j*2+this.ID)%4]+R()*20-10;d.weeds.push({im:()=>DiveArt.plant('lily',Math.round(d.deep/2),1+j%2),x,y:d.deep+2,lily:1,t:R()*200});continue;}const[x,z]=spots[i++%spots.length],h=Math.round((60+R()*110)*(.6+z*.5)),s=1+j%3;d.weeds.push({im:()=>DiveArt.plant(k,h,s),x:x+R()*16-8,y:d.deep-4,t:R()*200});}
    for(const b of d.bugs){const v=b.k.live;if(v==='climb'||v==='leaf'||v==='home'){const s=b.n%3+1,h=Math.round((d.deep-b.k.at[0]*d.deep*(v==='climb'?.5:1)+30)/2)&~7;b.stem=()=>DiveArt.plant('ribbon',Math.min(400,h),s);}}},
  /** One picture at a time, while the crumb is still in the air, so that nothing stutters later. False when there is nothing left to paint */
  warm(d){if(!d.todo){const L=d.L,A=DiveArt;d.todo=[()=>A.back(L),()=>A.sky(L),()=>A.far(L),()=>A.floor(L),()=>A.murk(L),()=>A.bank(L),...d.weeds.map(w=>w.im),...d.bugs.map(b=>b.stem).filter(Boolean)];for(const b of d.bugs)if(b.w.k==='bug')for(const frame of[0,1])d.todo.push(()=>BugArt.get(b.w.id,{frame,gold:b.w.gold}));if(d.guard)for(let i=0;i<4;i++)d.todo.push(()=>A.stickle(i));}const f=d.todo.shift();if(f)f();return!!f;},

  // ═════════════ ONE FRAME ═════════════
  step(d,C,hit,stop){const K=this.K;d.t++;if(d.stop>0){d.stop--;d.owe+=C.q+(hit?K.press:0);return;}
    // the reel. An A is worth a part of a turn, spread over a few frames so that it looks like one
    d.owe=Math.min(.8,d.owe+(hit?K.press:0));const a=Math.min(d.owe,.045);d.owe-=a;let q=C.q+a;if(d.calm&&!q&&(C.held||C.press))q=.03;d.ha+=C.s*q*Math.PI*2;d.turns+=q;if(d.turns>.45&&d.ghost){d.ghost=false;Pull.knows.turn=true;}
    const W=d.chain.reduce((s,c)=>s+c.wt,0),px=K.turn/(1+W*K.drag);d.wt=W;d.spd+=(q*60-d.spd)*.08;let up=q*px;
    if(d.st==='dive'){if(stop&&d.t>10){this.hup(d,true);}else{
        if(q>.002){d.rest=0;d.v=Math.min(d.v,.4)*.8;}else d.rest++;{const top=Math.min(K.fast,K.sink+W*K.heavy)*(d.calm?.55:1);if(d.v>top)d.v=Math.max(top,d.v*.965);else if(d.rest>(d.calm?16:K.wait))d.v=Math.min(top,d.v+K.pick);}if(d.tug>0){d.tug--;up-=2.6*Math.sin(d.tug/26*Math.PI);if(d.tug%3===0)d.puff(d.T.x,d.T.y+30,2);}
        if(!d.calm)d.life-=d.mud>12?4:d.vy<-.8?.4:d.y>d.deep*.5?.55:1;if(d.life<d.all*.12&&!d.last){d.last=true;Sfx('crunch');}if(d.life<=0)this.hup(d);}}
    else if(d.st==='up'){d.v=-Math.min(K.auto,.6+d.ut*.35)/(1+W*.012);d.ut++;if(d.ut%6===0)Sfx('reel',{r:1.1+d.ut*.006,v:.6});}
    d.pull+=(clamp((up-d.v)/7,-.3,1)-d.pull)*.16;
    d.vy=(d.vy||0)+(d.v-up-(d.vy||0))*.3;d.y+=d.v-up;const lo=d.deep-16-(d.chain.length?d.T.y-d.y+8:0);if(d.y>lo-7&&d.v>=up){if(d.y>lo){d.y=Math.max(lo,d.y-4);d.v=0;}d.mud=Math.min(40,d.mud+1);if(!d.land){d.land=true;Sfx('thud',{r:1.3,v:.5});}if(d.mud%5===1&&d.parts.length<60)d.parts.push({k:'m',x:d.T.x+rnd(-26,26),y:d.deep-10,r:rint(8,18),vx:rnd(-.5,.5),t:0});}else{d.mud=Math.max(0,d.mud-4);if(d.y<lo-40)d.land=false;}
    if(!d.chain.length&&d.y<12&&d.t>20)d.y=12+Math.sin(d.t*.1)*2;   // nobody on it yet: it bobs
    {const m=d.py-d.y;d.run=m>.5?d.run+m:d.y>50&&m<-.5?0:d.run;d.py=d.y;}this.notches(d,q,W);this.pose(d);
    for(const b of d.bugs)this.live(d,b);d.bugs=d.bugs.filter(b=>!b.gone);
    if(d.guard)GUARDS[d.L.guard].step(d.guard,d);if(d.top)this.duck(d,d.top);if(d.big)this.below(d,d.big);
    // nobody has come for quite a while: the closest one that isn't shy takes heart. In the mud nobody finds it
    if(d.mud>12)d.dull=0;else if(++d.dull>(d.chain.length?190:120)&&d.st==='dive'){d.dull=60;const r=b=>Math.hypot(b.x-d.T.x,b.y-d.T.y),b=d.bugs.filter(b=>b.w.k==='bug'&&b.st==='live'&&b.shy<.5&&r(b)<230).sort((a,b)=>r(a)-r(b))[0];if(b&&!d.bugs.some(b=>b.first)){b.first=true;d.dull=0;}}
    if(d.st==='up'&&!d.chain.length&&d.y<=14){d.st='out';return;}   // you changed your mind
    // the skin of the water holds everybody for a moment: one more good pull, and out they come. So nobody leaves by accident
    if(d.y<=6&&d.chain.length){if(d.st==='up')this.fly(d);else{d.y=Math.max(d.y,2);d.skin+=q;if(d.skin>=K.skin)this.fly(d);}}else if(d.y>30)d.skin=0;},
  notches(d,q,W){if(d.quiet>0)d.quiet--;d.notch+=q*this.K.notch;if(d.notch>=1&&!d.quiet){d.notch=Math.min(1,d.notch-1);d.quiet=3;d.nk=(d.nk||0)+1;Sfx('reel',{r:clamp(1.25-W*.045,.6,1.3)+(d.nk%2)*.05,v:.75});Input.buzz(W>4?10:6);d.sv+=(d.nk&1?1:-1)*.006;if(W>4&&d.nk%4===0)Sfx('creak',{r:1.2-W*.02,v:.35,must:1});if(d.nk%2===0)d.puff(d.x,d.y+8,1);}},
  /** The string comes in by itself. own: you said so */
  hup(d,own){if(d.st!=='dive')return;if(!d.chain.length){const b=d.bugs.find(b=>b.first);if(b&&!own){d.life=60;return;}}d.st='up';d.ut=0;d.own=own;if(!own)Sfx('chomp');Sfx('whoosh',{r:1.2});Sfx('zing');d.puff(d.x,d.y,8);d.sv+=.05;},
  /** Where everybody hangs. It zigzags, one to the left, one to the right, and a swing runs down it from the top */
  pose(d){d.sv+=-d.sw*.014-d.sv*.035;d.sw=clamp(d.sw+d.sv,-.9,.9);d.hist[d.t&63]=d.sw+Math.sin(d.t*.033)*.05;let x=d.x,y=d.y+15;const open=.98-d.pull*.36;
    d.chain.forEach((c,i)=>{const h=d.hist[(d.t-4*i-2)&63],phi=(i&1?-1:1)*open*(c.w.k==='bug'?1:.35)+h*(1+i*.12)+Math.sin(d.t*(.13+c.n%5*.012)+c.a)*.09;c.flip=!!(i&1);c.t++;if(c.j>0)c.j--;const k=c.j/10;c.X=x+k*k*c.jx;c.Y=y+k*k*c.jy;c.rot=Math.PI/2-phi-(c.flip?Math.PI-c.ang:c.ang);c.tx=c.X+Math.sin(phi)*c.len;c.ty=c.Y+Math.cos(phi)*c.len;x=x+Math.sin(phi)*c.len*.92;y=y+Math.cos(phi)*c.len*.92;});d.T.x=x;d.T.y=y;},
  /** Everybody who isn't on it yet: goes about its day, sees the crumb, comes for it, and holds on */
  live(d,b){const T=d.T,k=b.k;b.t++;if(b.cool>0)b.cool--;if(b.q>0)b.q--;const dx=T.x-b.x,dy=T.y-b.y,ax=Math.abs(dx),ay=Math.abs(dy);
    if(b.st==='lie'){b.near=ay<64&&ax<60&&d.st==='dive'&&d.mud<12&&Math.abs(d.vy)<this.K.calm?b.near+1:0;if(b.near>12||b.sure&&ay<60&&ax<60&&d.st==='dive')this.join(d,b);return;}
    if(b.st==='fall'){b.y+=b.v;b.v=Math.max(.5,b.v*.94);b.x+=b.vx;b.vx*=.95;b.rot+=b.vr;b.vr*=.97;b.fr=b.t>>2&1;b.f--;if(b.f<96&&ax<34&&ay<34&&d.st==='dive'){this.join(d,b);return;}if(b.w.k!=='bug'){b.v=Math.max(b.v,1.4);b.f=Math.max(b.f,1);if(b.y>d.deep-26){b.y=d.deep-26;b.st='lie';}return;}if(b.f<=0||b.y>d.deep-30){b.st='live';b.hx=b.x;b.hy=b.y;b.rot=0;b.cool=60;}return;}
    if(b.st==='go'){b.g++;const r=Math.hypot(dx,dy)||1;if(k.live==='jet'&&!b.first){b.x+=b.gx;b.y+=clamp(dy,-.7,.7);b.gx*=.992;d.puff(b.x-Math.sign(b.gx)*24,b.y,1);b.rot=0;b.fr=1;}
      else{const v=(b.first?Math.max(k.go,2.6)+b.g*.03:k.go)*(k.live==='row'?.55+Math.abs(Math.sin(b.t*.15))*.75:1)*Math.min(1,b.g/8)*(ay<24?1.45:1);b.x+=dx/r*Math.min(r,v);b.y+=dy/r*Math.min(r,v);if(k.live==='spin'){b.x+=Math.cos(b.t*.2)*3;b.y+=Math.sin(b.t*.2)*3;}if(ax>6)b.left=dx<0;b.rot+=(clamp(dy/r,-1,1)*(b.left?-.4:.4)-b.rot)*.2;b.fr=b.t>>2&1;}
      if(r<this.K.reach+b.s*7&&d.st!=='out'){this.join(d,b);return;}
      if(!b.first&&(b.g>(k.go<2?190:95)||ay>105-b.shy*40||k.live==='jet'&&(b.x<40&&b.gx<0||b.x>GW-40&&b.gx>0))){b.st='live';b.cool=70;b.near=0;b.q=ay>60?40:0;b.hx=k.live==='jet'?b.x:clamp(b.x,90,390);b.hy=clamp(b.y,k.at[0]*d.deep,k.at[1]*d.deep);}return;}
    if(b.st==='see'){b.g++;if(b.g>9||b.first){b.st='go';b.g=0;if(k.live==='jet'){b.gx=Math.sign(dx)*k.go;Sfx('swing',{r:1.4,v:.5});}}return;}
    (LIVE[k.live]||LIVE.row).call(LIVE,b,d);
    if(b.y<90&&b.x<210&&k.live!=='climb'&&k.live!=='leaf'){b.x+=2;b.hx=Math.max(b.hx,210);b.left=false;}   // not into the bank you stand on
    if(b.first){if(d.y>60||d.t>40){b.st='go';b.g=0;b.near=0;}return;}
    if(b.cool||d.st!=='dive'||d.mud>12||!d.chain.length&&d.t<200)return;
    const rx=k.see[0],shy=b.shy*(1-Math.min(.75,d.chain.length*.15)),ry=k.see[1]*(1.25-.6*shy),need=b.need-(b.shy-shy)*24,m=d.calm?1.3:1,on=Math.abs(d.vy)<this.K.calm*m&&ax<rx*m&&ay<ry*m&&(ax<64||dx<0===!!b.left||k.need);b.near=on?b.near+(ay<18?3:1):Math.max(0,b.near-2);if(b.near>need){b.st='see';b.g=0;b.near=0;if(ax>4)b.left=dx<0;Sfx('blip',{r:1.3,v:.5});}},
  /** One more. It holds on to the last one, and everything swings */
  join(d,b){d.bugs=d.bugs.filter(q=>q!==b);const i=d.chain.length,T=d.T;b.jx=b.x-T.x;b.jy=b.y-T.y;b.j=10;b.st='on';b.first=false;d.dull=0;b.a=rnd(6);d.chain.push(b);d.sv+=clamp(b.jx/60,-1,1)*-.06*Math.min(1.6,b.wt/(1+(d.wt||0)*.2));d.v*=.6;d.stop=4;this.pose(d);
    const step=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,i)];Sfx('pop',{r:Math.pow(2,step/12)*.9,must:1,tune:1});Sfx(b.w.k==='bug'?'timing_good':'clang',{r:Math.pow(2,step/12)*.75,v:.8,tune:1});Input.buzz(28);d.puff(T.x,T.y,b.w.giant?16:6);
    d.pops.push({x:b.X,y:b.Y+20,t:0,s:i+1,c:b.w.gold?'#ffe050':b.w.giant?'#ff9048':'#fff',z:b.w.giant?52:34});
    if(b.w.giant){d.life=Math.max(d.life,d.all*.55);Fx.shake(7,26);Sfx('rumble');Sfx('gotcha');d.big_=true;d.tugT=130;d.stop=10;}},
  /** Something bumps into it, and everything swings. If it was the last one, that one lets go and tumbles down. The one on the crumb never does. True if it touched */
  bump(d,x,y,rx,ry){if(d.st!=='dive')return false;const n=d.chain.length,at=c=>[.25,.6,.95].some(k=>Math.abs(lerp(c.X,c.tx,k)-x)<rx&&Math.abs(lerp(c.Y,c.ty,k)-y)<ry);if(!d.chain.some(at))return false;
    d.sv+=(x<d.x?1:-1)*.09;Fx.shake(4,12);Sfx('bounce');Input.buzz(45);d.stop=6;d.parts.push({k:'h',x:(x+d.T.x)/2,y,t:0});if(n<2||!at(d.chain[n-1]))return true;this.drop(d,x<d.x?1:-1);return true;},
  drop(d,s){const c=d.chain[d.chain.length-1];if(c.w.giant)return;d.chain.pop();d.lost++;Object.assign(c,{st:'fall',x:lerp(c.X,c.tx,.5),y:lerp(c.Y,c.ty,.5),v:2.2,vx:s*2.4,vr:s*.16,f:130,rot:0,q:0,cool:0});d.bugs.push(c);this.pose(d);Sfx('escape',{v:.6});d.pops.push({x:c.x,y:c.y-30,t:0,s:'!',c:'#ffd0c0',z:28});},
  /** A duck, and all you see of it is its belly. Every now and then the other end comes down, looks around, and would like a cookie */
  duck(d,u){u.t++;const T=150,m=u.t%T,near=d.y<330;if(u.st==='gone')return;u.x+=Math.sin(u.t*.017)*.35;const want=u.fed>0||!near&&u.k<=0?0:m>84&&m<136?1:m>66&&m<=84?-.06:0;u.k+=clamp(want-u.k,-.07,.085);if(m===85&&near)Sfx('drip',{r:.7});u.f=u.fed>0?2:m>98&&m<126&&u.k>.7?1:0;if(u.fed>0)u.fed--;
    if(u.k>.6&&!u.fed&&d.st==='dive'&&d.y<112&&d.y>6&&Math.abs(d.x-u.x+78)<46&&Opts.timing){u.fed=150;Sfx('chomp');Sfx('honk',{r:1.5});d.life=Math.max(60,d.life-90);Fx.shake(4,12);d.puff(d.x,d.y,8);d.sv+=.08;if(d.chain.length>1)this.drop(d,chance(.5)?1:-1);}},
  /** The big one. It waits in the dark with its eyes open. If a crumb hangs down there for a while, it comes */
  below(d,g){g.t++;if(d.st!=='dive'){if(g.st==='rise'&&g.b){g.b.st='live';g.b.cool=9;}g.st='gone';return;}
    if(g.st==='lurk'){if(g.x===undefined){g.x=GW/2+(chance(.5)?-1:1)*110;g.y=d.deep*.84;}if(d.chain.length&&d.T.y>d.deep*.55&&Math.abs(d.vy)<2&&!d.mud)g.n=(g.n||0)+1;else g.n=Math.max(0,(g.n||0)-2);if(g.n>40){g.st='rise';g.t=0;Sfx('rumble');Fx.shake(3,40);}}
    else if(g.st==='rise'){if(g.t<34){if(g.t%4===0)d.puff(g.x+rnd(-40,40),g.y,2);g.y-=.6;return;}if(!g.b){g.b=this.one(g.w,g.x,g.y,{first:true,st:'go',g:0});d.bugs.push(g.b);g.st='here';}}
    if(d.big_&&d.tugT>0&&--d.tugT===0){d.tugT=rint(110,150);d.tug=26;Sfx('rumble',{v:.5});Input.buzz(30);}},
  /** Out! */
  fly(d){const own=d.st==='dive';d.st='out';d.ot=0;d.power=clamp(d.spd,0,4);if(own)this.wave(d);d.left=d.life;d.camOut=d.cam;Sfx('splash');Sfx('gotcha');Input.buzz(45);Fx.shake(5,14);if(d.top&&d.top.st!=='gone'){d.top.st='gone';d.top.g=0;Sfx('honk',{r:1.7});}},
  /** Whoever comes up under their own steam makes a wave, and it takes along who is near the surface: the longer and the faster you came up without a stop, the more of them. When the string comes in by itself there is none */
  wave(d){const r=d.run*Math.min(1.3,d.spd/2),n=r>460?3:r>320?2:r>200?1:0;d.waved=d.bugs.filter(b=>b.w.k==='bug'&&b.st!=='fall'&&b.y<150&&!b.w.giant).sort((a,b)=>a.y-b.y).slice(0,n);for(const b of d.waved){b.X=b.x;b.Y=b.y;b.rot=0;b.wave=true;d.chain.push(b);}d.bugs=d.bugs.filter(b=>!b.wave);},
  /** What came up: the first one first */
  haul:d=>d.chain.map(c=>({w:c.w,mm:c.mm})),
};
