'use strict';
// ─────────────────────────────────────────────────────────────
// fishfight.js — the string between you and a bug, and the reel you wind it in with. Three rules, and nobody says them out loud:
//   1. Roll your thumb and the string comes in. Faster is tighter. Yellow is best. Red slips, and pops a thread. The third thread is the last.
//   2. It bolts, far and fast: stop rolling, and rest your thumb on the side away from it. The string flickers before every bolt, and before every new stroke of the ones that row
//   3. It flops over: roll like mad. A is one big heave. While it bolts, or holds on to the bottom with the string loose, a heave only does harm
// Input.crank (core/input.js) reads the thumb, the arrows, the stick or a finger on the picture. Pull.step() is the whole fight without a screen: tools/fishing.js plays it thousands of times.
//   rest   it lets itself be wound in. Load is 0, so how tight the string is depends on how fast you turn
//   tell   it's about to go: it turns its head, there are bubbles, the string flickers. Winding still works
//   run    a bolt, in one or more legs. Winding gains nothing and makes red. Leaning away from it halves the load, loses no string and tires it out more than twice as fast
//   stuck  the heavy ones don't bolt, they sit down on the bottom. Wind the string tight, hold it there, and it comes loose. A while it's tight is a yank
//   flop   you leaned well, and it's worn out: turns count double, and one press is a heave. If you didn't lean, it only has a rest
// Nobody winding? Then it eats the crumb, and after the fourth bite it goes home, fed and happy. From 92% on it has given up.
// Four sizes (SIZES) times six ways (WAYS); who does which is FIGHTS, in chapters/fishing_fights.js. All of it is one plain object, n.f, on the cast going on.
// With "Timing hits" off (soft) the string is never red, nobody eats the crumb, every bolt ends in a flop that heaves by itself, and anything you hold down winds.
// ─────────────────────────────────────────────────────────────
/** turns: how many it takes · c: how much tighter a turn a second makes the string · load: how hard it pulls in a bolt · dig: how far a stuck one jerks it · len: how long a leg is · heave: turns that A is worth · stuck: frames to hold a stuck one tight · runs: when it bolts · out: how fast it takes string · tell: how long you see it coming
 *  click: notches in one turn of the reel · far: how many pixels it gets away in a bolt */
const SIZES={
  small:{turns:5,c:.26,load:.86,dig:0,len:.8,heave:1,stuck:30,runs:[.4],out:.8,tell:1,click:10,far:38},
  mid:{turns:10,c:.3,load:.93,dig:.3,len:1,heave:1.5,stuck:60,runs:[.24,.62],out:1,tell:1,click:8,far:46},
  large:{turns:18,c:.32,load:.94,dig:.34,len:1.05,heave:2,stuck:95,runs:[.16,.45,.74],out:1.2,tell:1.3,click:6,far:54},
  giant:{turns:26,c:.35,load:.95,dig:.31,len:1.2,heave:2.5,stuck:125,runs:[.12,.34,.56,.78],out:1.2,tell:1.2,click:5,far:62},
};
/** In a contest everybody is hungry and in a hurry: shorter, and one bolt fewer */
const DERBY_SIZES={small:{turns:4,runs:[]},mid:{turns:7,runs:[.4]},large:{turns:13,runs:[.25,.6]}};
/** tell, leg, gap: frames · legs: how many in one bolt · out: turns of string it takes in a frame when you don't lean · good: frames of leaning that wear it out · flop: how much longer it lies there · quiet: comes like a wet leaf until the first bolt */
const WAYS={
  circle:{turns:1,tell:24,leg:32,legs:3,out:.012,good:12},
  dive:{turns:1,tell:26,leg:84,legs:1,out:.014,good:8,flop:1.5},
  jet:{turns:1,tell:15,leg:34,legs:1,out:.03,good:5},
  sleep:{turns:1,tell:18,leg:48,legs:2,out:.016,good:8,quiet:true},
  row:{turns:1,tell:20,leg:30,legs:3,gap:30,load:.86,out:.012,good:8},
  heavy:{turns:1.1,tell:26},
};
const FIGHTS={};
const Pull={
  /** fray: red frames that pop a thread · free: red frames at the start of a leg that cost nothing · grip: a stuck string holds from here on · tight: yellow starts here, and a turn is worth `gold` · loose: from here on it has given up · slack: frames without winding before it takes a bite, and again: before the next one · quick, bite: how long you can wait at the splash before it costs a bite, and the next · calm: whoever turns slower than this is resting, and only then it counts as leaning · least: turning any faster than that in a bolt pulls at least this hard, so nobody creeps through one · warn: how long the string flickers before the next stroke of the same bolt · slip: what an A costs while a stuck string is still loose · jab: how much tighter an A makes the string in a bolt · taut: how slowly it gives in a bolt as long as nobody leans */
  K:{fray:14,grip:.65,yank:30,wind:.33,leak:.0018,spill:.03,up:.1,down:.11,tight:.6,gold:1.5,runC:1.4,free:12,leanFast:2.5,flop:50,loose:.92,crumb:4,slack:42,again:36,heal:.6,quick:19,bite:24,rest:.6,calm:.3,least:.8,warn:18,slip:.3,jab:.3,taut:.08},
  SIZES,DERBY:DERBY_SIZES,SIDE:['right','down','left','up'],
  /** o: {derby, miss: how often it got away before (it comes back tired), late: bites it took before you struck, soft, safe: threads and crumb hold, none: it never bolts, learn: the first bolt waits until you stop, tell: how much longer you see it coming, turns} */
  start(way,size,o={}){const Z=Object.assign({},SIZES[size],o.derby?DERBY_SIZES[size]:null,o.turns?{turns:o.turns}:null),Y=WAYS[way],K=this.K,miss=o.miss||0,runs=o.none?[]:Z.runs;
    return{Z,Y,way,size,L:Z.turns*Y.turns,p:.15*miss,s:0,c:K.crumb-(o.late||0),red:0,threads:3,mode:'rest',left:0,next:0,runs:runs.slice(miss?Math.min(miss,runs.length-1):0).map(r=>r+rnd(-.05,.05)),i:0,dig:0,u:0,age:0,slack:0,t:0,good:0,dir:3,leg:0,side:1,hot:false,quiet:!!Y.quiet,
      soft:!!o.soft,safe:!!(o.safe||o.soft),learn:!!o.learn,tell:Z.tell*(o.tell||1),bolts:0,flops:0,heaves:0,turned:0,lost:0,ev:''};},
  /** One frame. v: turns a second, lean: the side a resting thumb is on (0 to 3 as in f.dir, or -1), A: a fresh press. Returns '', 'up' (it's out), 'snap' or 'eaten'. f.ev says what happened */
  step(f,v,lean,A){const Z=f.Z,Y=f.Y,K=this.K,q=v/60,loose=f.p>=K.loose;f.t++;f.turned+=q;f.ev='';let load=0,c=Z.c,gain=1,out=0,free=false,held=false,right=false;
    switch(f.mode){
      case'rest':case'tell':
        if(f.quiet){c*=.6;gain=1.3;}
        if(f.mode==='tell'){if(--f.left<=0&&f.leg){this.leg(f);f.ev='leg';}else if(f.left<=0){f.bolts++;if(f.way==='heavy'){f.mode='stuck';f.u=0;f.age=0;f.dig=0;f.ev='stuck';}else{f.good=0;this.leg(f);f.ev='bolt';}}}
        else if(f.next>0){if(loose)f.next=0;else if(--f.next<=0){f.mode='tell';f.left=f.told;f.ev='tell';}}
        else if(f.i<f.runs.length&&f.p>=f.runs[f.i]&&!loose){f.i++;f.leg=0;f.quiet=false;f.mode='tell';f.left=f.told=Math.round(Y.tell*f.tell);f.dir=this.away(f);f.ev='tell';}
        break;
      case'run':right=lean>=0&&lean===(f.dir+2)%4;f.age++;load=Z.load*(Y.load||1)*(right?.5:1);c*=K.runC;gain=0;out=right||f.soft?0:Y.out*Z.out;free=f.age<=K.free+(f.lag||0)*1.5;if(right)f.good++;if(A&&!f.safe)f.s+=K.jab;
        if((f.s<1||f.safe)&&!(f.learn&&f.bolts===1&&v>=K.rest&&f.age<150))f.left-=right?K.leanFast:1;
        if(f.left<=0){f.leg++;if(f.leg<Y.legs){f.dir=f.way==='circle'?(f.dir+f.side+4)%4:(f.dir+2)%4;if(Y.gap){f.told=Math.round(K.warn*f.tell);f.mode='rest';f.next=Math.max(10,Y.gap-f.told);}else{this.leg(f);f.ev='leg';}}
          else if(f.good>=Y.good||f.soft)this.flop(f);else{f.mode='rest';f.ev='tired';}}break;
      case'stuck':gain=0;held=true;f.s=clamp(f.s+q*K.wind-(f.s>.95&&v<K.rest?K.spill:K.leak),0,f.soft?.95:1.15);
        if(Z.dig&&!f.soft&&--f.dig<=0){if(f.age++){f.s+=Z.dig;f.ev='dig';}f.dig=rint(40,70);}
        if(f.soft)f.u+=q>0?1:0;else if(f.s>=K.grip&&(f.s<1||f.safe&&f.t%3===0))f.u++;
        if(A&&f.s>=K.grip){f.heaves++;f.u+=K.yank;f.s-=.35;f.ev='yank';}else if(A&&!f.safe){f.s=Math.max(0,f.s-K.slip);f.ev='slip';}
        if(f.u>=(f.soft?40:Z.stuck))this.flop(f);break;
      case'flop':c=.06;gain=2;if((A||f.soft)&&f.hot){f.hot=false;f.p+=Z.heave/f.L;f.heaves++;f.ev='heave';}if(--f.left<=0){f.mode='rest';f.hot=false;}break;
    }
    if(loose&&f.mode!=='run'){load=0;c=.06;gain=2;}
    if(!held){const T=load+c*(f.mode==='run'&&v>K.calm?Math.max(v,K.least):v);f.s+=(T-f.s)*(T>f.s?K.up:f.mode==='run'&&!right?K.taut:K.down);}
    if(f.soft)f.s=Math.min(f.s,.95);const red=f.s>=1;if(red)gain*=f.safe?.3:0;else if(f.s>=K.tight)gain*=K.gold;
    f.p=clamp(f.p+gain*q/f.L-out/f.L,0,2);f.lost+=out;f.gain=gain*q;f.out=out;
    if(red&&!free&&!f.safe){if(++f.red>=K.fray){f.red=0;f.threads--;f.ev='pop';if(!f.threads)return'snap';}}else f.red=Math.max(0,f.red-K.heal);
    if(v<.3&&(f.mode==='rest'||f.mode==='tell'||f.mode==='stuck'&&f.s<K.grip)&&!f.safe&&!loose){if(++f.slack>=K.slack){f.slack=K.slack-K.again;f.ev='bite';if(--f.c<=0)return'eaten';}}else f.slack=0;
    return f.p>=1?'up':'';},
  leg(f){f.mode='run';f.age=0;f.left=f.long=Math.round(f.Y.leg*f.Z.len*(f.soft?.5:1));},
  /** Which way it goes first, seen from you: 3 is straight away from you, 0 and 2 are the two sides */
  away(f){if(f.way==='dive')return 3;const R=f.room&&f.room(),r=Math.random();if(f.way==='jet'&&r>=.8)return 3;let d=chance(.5)?0:2;if(R&&R[d]<16&&R[2-d]>R[d]+6)d=2-d;f.side=d?1:-1;return d;},   // room: how much water there is on each side (begin). Nobody bolts into the bank
  flop(f){f.mode='flop';f.hot=true;f.left=f.long=Math.round(this.K.flop*(f.Y.flop||1));f.flops++;f.slack=0;f.ev='flop';},

  /** One for having it, one for a quick strike, one for the string: not a thread popped, or no more than one with a large or a giant one */
  stars:(f,quick)=>1+(quick?1:0)+(f.threads>(f.size==='large'||f.size==='giant'?1:2)?1:0),

  // ── a real one, on the screen ──
  sizeOf(w){if(w.k!=='bug')return Fish.heavy(w)?'large':'small';if(w.load!==undefined)return['small','mid','large'][w.load];if(w.giant||(w.need||0)>9)return'giant';if(w.need)return'mid';return Fish.heavy(w)?'large':w.u<.4?'small':'mid';},
  /** What you have found out since the game was opened: how to turn it, how to lean. Somebody who fished before there was a reel hasn't, whatever the log says */
  knows:{turn:false,lean:0},
  begin(n){const w=n.what,bug=w.k==='bug',o=n.o,F=bug?Fish.way(w.id):{way:'heavy'},new_=Fish.log().pulls||0,calm=!Opts.timing,miss=bug&&!o.derby?Math.min(2,n.sh&&n.sh.miss||w.miss||0):0,at=n.struck||0,late=at<=this.K.quick||!bug?0:Math.min(3,1+Math.floor((at-this.K.quick)/this.K.bite));
    const f=n.f=this.start(WAYS[F.way]?F.way:'row',o.teach?'small':this.sizeOf(w),{derby:o.derby,miss,late,soft:calm||o.must,safe:!bug||o.teach||new_<3,none:!bug||o.teach,learn:new_<3,tell:new_<10&&!o.derby?1.5:1});
    return Object.assign(f,{F,bug,room:()=>[0,1,2].map(i=>i===1?0:this.reach(n,i)[2]),kick:0,sing:0,to:null,auto:calm,show:o.teach||Opts.help,glow:o.teach||Opts.help&&new_<6,ghost:o.teach||Opts.help&&!this.knows.turn,a:rnd(Math.PI*2),m:0,z:0,gx:0,gy:0,hit:0,notch:0,quietT:0,right:false,jerk:0,ft:0,t0:0});},
  /** The side of the picture a bolt goes to. Upside down in Way Up High it's the other one, and so is your thumb's */
  world(n,i=n.f.dir){return this.SIDE[(i+1+this.SIDE.indexOf(n.d))%4];},
  screen(n,i){const d=this.world(n,i);return Fish.over()?OPP[d]:d;},
  /** Is a thumb that rests at this angle on the side away from it? A third of the way around is right */
  leans(n,a){if(a===null)return false;const[x,y]=DIRS[OPP[this.screen(n)]],[u,v]=[Math.cos(a),Math.sin(a)];return u*x+v*y>=.5;},
  /** What the reel makes of the hands in this frame: how fast it turns, and whether they lean the right way */
  hand(n,held,C){const f=n.f,run=f.mode==='run',v=f.auto&&(held||C.held)?Math.max(C.v,1.2):C.v,right=run&&v<this.K.calm&&(this.leans(n,C.lean)||this.leans(n,C.lean2));if(run){Input.crank.brake(OPP[this.screen(n)],f.bolts+'.'+f.leg);f.lag=clamp(Input.crank.usual-1,0,4);}return{v,right};},
  /** One frame: the hand, the fight, and what you hear and feel. C: Input.crank.read(), hit: a fresh press, held: A is down */
  frame(n,hit,held,C){const f=n.f,mode=f.mode,s0=f.s,{v,right:lean}=this.hand(n,held,C);
    if(lean&&!f.right){this.knows.lean++;Sfx('swing',{r:.8,v:.4});}f.right=lean;
    const r=this.step(f,v,lean?(f.dir+2)%4:-1,hit);n.ha=(n.ha||0)+C.s*(v/60-f.out*1.5-(f.sing||0)*.02)*Math.PI*2;if(f.turned>=.5){f.ghost=false;this.knows.turn=true;}
    f.m+=clamp((f.mode==='run'?1:0)-f.m,-.08,.1);if(f.hit>0)f.hit--;f.jerk*=.8;if(f.mode!==mode||f.ev==='leg'){f.t0=f.t;f.ft=0;}else f.ft++;
    this.hear(n,f,v,r,s0);return r;},
  hear(n,f,v,r,s0){const W=World,loose=f.p>=this.K.loose&&f.mode!=='run',red=f.s>=1,tight=f.s>=this.K.tight,x=n.bx,y=n.by;if(f.quietT>0)f.quietT--;
    if(red&&!f.soft){if(f.t%7===0){Sfx('creak',{r:1.1,v:.8,must:1});Input.buzz(20);}}
    else if(v>0&&f.mode!=='run'){f.notch+=v/60*f.Z.click*(loose?2:1);if(f.notch>=1&&!f.quietT){f.notch=Math.min(1,f.notch-1);f.quietT=3;f.ck=(f.ck||0)+1;Sfx('reel',{r:({small:1.3,mid:1.1,large:.9,giant:.7})[f.size]+f.s*.3+(loose?(f.p-this.K.loose)*6:0),v:.75});Input.buzz(tight?12:6);if(tight&&f.ck%4===0)Sfx('creak',{r:1.4,v:.3,must:1});if(f.ck%5===0)Fish.ring(x,y,14);}}
    switch(f.ev){
      case'tell':Sfx('tick',{r:1.6,v:.9,must:1});W.burst(x,y,n.dry?'dust':'drop',4,{c:n.dry?'#e8cf98':'#e0f8ff',v:.5});break;
      case'bolt':case'leg':if(f.ev==='bolt'){Input.buzz(45);if(f.F.say&&f.bolts===1&&!n.o.derby&&!n.o.what&&!Fish.log().got[n.what.id])Fish.say(f.F.say,'#ffd8c8');}Fish.drops(16,1.8);Fish.ring();Fish.ring(x,y,38);Sfx('zing',{r:1.35});if(f.ev==='bolt')Sfx(n.dry?'dig':'splash',{r:1.5,v:.45});break;
      case'stuck':Sfx('thud',{r:.8,v:.8});Input.buzz(20);f.jerk=3;Fish.drops(4,.5);if(f.F.say&&f.bolts===1&&!n.o.derby&&!n.o.what&&f.bug&&!Fish.log().got[n.what.id])Fish.say(f.F.say,'#ffd8c8');break;
      case'dig':Sfx('thud',{r:1.4,v:.55});Input.buzz(20);f.jerk=4;this.mud(n,4);break;
      case'yank':Sfx('thud',{r:1.1});Input.buzz(20);f.jerk=-5;f.hit=8;this.mud(n,8);break;
      case'flop':Sfx(n.dry?'dig':'splash',{r:1.25,v:.75});Input.buzz(20);Fish.drops(10,1.2);Fish.ring();break;
      case'heave':f.hit=14;Sfx('timing_perfect',{r:1+f.heaves*.08});Input.buzz(24);W.burst(x,y-f.z-2,'star',9);Fish.drops(10,1.3);break;
      case'pop':Sfx('fray');Input.buzz(45);f.popped=f.t;break;
      case'bite':Sfx('crunch',{v:.7});Input.buzz(12);n.dip=3;Fish.ring(x,y,18);break;
    }
    if(f.mode==='run'&&!f.right&&f.ft%6===5)Sfx('zing',{r:1.35-.55*clamp(1-f.left/f.long,0,1),v:.8});
    if(f.mode==='stuck'&&s0<this.K.grip&&f.s>=this.K.grip)Sfx('creak',{r:.9,v:.5,must:1});},
  mud(n,k){World.burst(n.bx,n.by+3,'dust',k,{c:n.dry?n.o.dust||'#e8cf98':'#8a7458',v:.7});},
  /** How far along it is, between where you cast (n.x, n.y) and you. It stays a few steps away from you to the last, so that there is always room for a bolt you can see */
  base(n){const p=World.player,X_=p.px+8,Y_=p.py+9,r=Math.hypot(n.x-X_,n.y-Y_)||1,k=clamp(n.f.p,0,1)*clamp(1-24/r,.08,.72);return[lerp(n.x,X_,k),lerp(n.y,Y_,k),(n.x-X_)/r,(n.y-Y_)/r];},
  /** The way open to a bolt to side i: [x, y, how far], as far as there is water and as far as you can see it. A little away from you rather than straight to the side */
  reach(n,i=n.f.dir){const f=n.f,c=World.cam,o=Fish.over(),[bx,by,ux,uy]=this.base(n),[dx,dy]=DIRS[this.world(n,i)],far=f.Z.far*(n.dry?.6:1),ok=(x,y)=>{const u=x-c.x,v=y-c.y;return u>10&&u<VW-10&&v>18&&v<VH-12&&!Reel.covers(n,(o?VW-u:u)*2-8,(o?VH-v:v)*2-8,16,16)&&(n.dry||School.wet(x,y));};let best=[0,0,0];
    for(const t of i===3?[0,.35,-.35,.7,-.7]:[.3,0,.65,-.3]){const a=Math.atan2(dy,dx),q=i===3?t:t*(Math.sign(dx*uy-dy*ux)||1),x=Math.cos(a+q),y=Math.sin(a+q)*.9;let d=0;while(d<far&&ok(bx+x*(d+4),by+y*(d+4)))d+=2;if(d*Math.cos(q)>best[2]*1.15)best=[x*d,y*d,d*Math.cos(q)];if(d>=far)break;}return best;},
  /** Sets the crumb (n.bx, n.by), the shadow and how you hold the rod (n.k). In a bolt it's off with most of the string in the first ten frames */
  pose(n){const f=n.f,run=f.mode==='run',[dx,dy]=DIRS[this.world(n)],jet=f.way==='jet',[bx,by]=this.base(n),gx0=f.gx,gy0=f.gy;
    if(run&&f.ft===0){f.to=this.reach(n);f.kick=Opts.shake?12:0;}const to=run&&f.to||[0,0],k=run&&f.right?.75:1,e=run?f.right?.07:jet?.26:.16:.05;f.gx+=(to[0]*k-f.gx)*e;f.gy+=(to[1]*k-f.gy)*e;f.sing=run?Math.max(0,(f.gx-gx0)*dx+(f.gy-gy0)*dy):0;if(f.kick>0)f.kick--;
    const w=this.way(n);let gx=f.gx+w.x*.4,gy=f.gy+w.y*.4;if(f.mode==='tell'){gx+=Math.sin(f.t*1.3)*1.6;}
    if(!n.dry&&!School.wet(bx+gx,by+gy)){gx=f.gx;gy=f.gy;for(let i=0;i<6&&!School.wet(bx+gx,by+gy);i++){gx*=.8;gy*=.8;}}
    if(run&&f.ft<16&&f.sing>.7&&f.ft%2===0){Fish.drops(3,1.2);if(f.ft%4===0)Fish.ring(n.bx,n.by,22);}
    n.bx=bx+gx;n.by=by+gy+(f.mode==='stuck'?f.jerk*.5:0);
    const leap=f.F.leap&&!n.dry;f.z=f.mode==='flop'?leap&&f.ft<38?Math.sin(Math.min(1,f.ft/38)*Math.PI)*24:2+Math.sin(f.ft*.25)*1:0;if(leap&&f.mode==='flop'&&f.ft===38){Sfx('splash',{v:.6});Fish.drops(9);Fish.ring();}
    const lead=OPP[this.screen(n)];n.k=run?f.right?OPP[lead]===(Fish.over()?OPP[n.d]:n.d)?2:lead==='left'||lead==='up'?3:4:1:2;f.bend=Math.round(clamp(f.s,0,1.1)*4.6);
    const s=n.sh;if(s){if(run||f.mode==='tell'){if(dx)s.left=dx<0;}else if(Math.abs(n.bx-s.x)>.12)s.left=n.bx<s.x;s.x=n.bx;s.y=n.by+4;s.t+=run?2:1;s.dip=w.deep;s.a=1;}},
  /** The small movements of each kind, on top of the bolt: {x,y} and how deep it is (0…1) */
  way(n){const f=n.f,m=f.m,t=f.ft,p=World.player,ax=n.x-p.px-8,ay=n.y-p.py-9,r=Math.hypot(ax,ay)||1,ux=ax/r,uy=ay/r;let x=0,y=0,deep=0;
    if(f.F.float){x=Math.cos(t*.14+f.a)*11;y=-8+Math.sin(t*.14+f.a)*5;}
    else switch(f.way){
      case'circle':x=Math.cos(t*.22+f.a)*13;y=Math.sin(t*.22+f.a)*9;break;
      case'row':{const s=Math.sin(t*.32)*12;x=ux*7-uy*s;y=uy*6+ux*s*.8;break;}
      case'dive':deep=1;x=Math.sin(t*.3)*4;break;
      case'heavy':break;
      case'sleep':x=Math.sin(t*.7)*3;break;
    }
    return{x:x*m,y:y*m,deep:deep*m};},
  /** A finger comes down on the picture. That is an A when one would help. On the drawn reel it's one of the four arms, as on the pad. Anywhere else it's only there to turn, or to lean */
  tap(n,q){const f=n.f,C=Input.crank,m=C.mid;if(this.cue(n)==='hit'||f.mode==='stuck'&&f.s>=this.K.grip)return true;if(m&&!Input.crank.pad){const k=(parseFloat(SCREEN.style.width)||GW)/GW/C.R,x=(q.x-m.x)*k,y=(q.y-m.y)*k;if(Math.hypot(x,y)<1&&f.mode!=='run'){C.land(x,y);C.arm=null;}}return false;},
  /** What the hands should be doing: 'turn', 'hit' (a fresh press), a side of the picture to lean to, or '' (wait) */
  cue(n){const f=n.f,K=this.K;if(f.rush)return'turn';if(f.mode==='run')return OPP[this.screen(n)];if(f.mode==='flop'&&f.hot)return'hit';if(f.mode==='stuck'&&!f.soft&&f.s>=K.grip+.1)return'';return f.s>=.97&&!f.soft?'':'turn';},
  /** The string is the gauge: [color, width in world pixels, how far it hangs through, does it tremble] */
  line(n){const f=n.f,s=f.s;if(f.rush)return['#fff',1,3,false];const c=s>=1?'#ff4a38':s>=this.K.tight?'#ffe050':'#fff';
    if(f.mode==='tell'&&s<1)return[Opts.flash?f.t%8<4?'#ffe050':'#fff':c,1,f.s<this.K.tight?4:0,Opts.flash];
    return[c,s>=1?1.5:1,f.mode==='stuck'||f.mode==='flop'?Math.max(0,6*(1-s/.4)):Math.max(0,9*(1-s/this.K.tight)),s>=this.K.tight&&Opts.flash];},

  // ── the frenzy: no fight, only turning ──
  /** Three turns for each bug. A press is a third of a turn. Four turns a second is as fast as it goes, and the faster you turn (R.v), the sooner the next one bites. What you turn while one is in the air is for the next one (R.p) */
  rush(n){const f=n.f={rush:true,F:{},p:0,s:0,m:0,z:0,mode:'rest',t:0,turned:0,threads:3,c:4,notch:0,quietT:0,hit:0,way:'row',size:'small',Z:SIZES.small,show:false,out:0,bend:2};return f;},
  spin(n,hit,held,C){const R=n.o.rush,v=R.calm&&(held||C.held)?Math.max(C.v,1.2):C.v,f=n.f;R.owe=Math.min(1.2,(R.owe||0)+v/60+(hit?1/3:0));const q=Math.min(R.owe,4/60);R.owe-=q;R.v=lerp(R.v||0,q*60,.08);R.p=(R.p||0)+q/3;n.ha=(n.ha||0)+C.s*q*Math.PI*2;this.knows.turn=this.knows.turn||R.p>.2;
    if(f){f.t++;f.s=Math.min(.95,f.s+(q*60*.32-f.s)*.1);f.notch+=q*10;if(f.quietT>0)f.quietT--;if(f.notch>=1&&!f.quietT){f.notch=Math.min(1,f.notch-1);f.quietT=3;Sfx('reel',{r:1.2+Math.min(1,R.n*.04)+R.p*.3,v:.75});Input.buzz(6);if(f.t%4===0)Fish.ring(n.bx,n.by,14);}}},

  /** The pad of a phone is the reel: its rim has the color of the string, and the side to lean to lights up, and a light runs around it until somebody turns it (Touch.sync) */
  pad(el){const n=Fish.now,f=n&&(n.st==='pull'?n.f:n.st==='dive'&&n.dive&&(n.dive.f||(n.dive.f={s:0,mode:'dive',get ghost(){return n.dive.ghost;},get t(){return n.dive.t;}}))),on=Input.crank.on,s=!on||!f?'':f.s>=1?'r':f.s>=this.K.tight?'y':'w',l=on&&f?this.show(n):'';if(el.dataset.s!==s)el.dataset.s=s;if((el.dataset.lean||'')!==l)el.dataset.lean=l;if(n&&n.ha!==this._ha){this._ha=n.ha;el.style.setProperty('--a',n.ha.toFixed(2)+'rad');}const g=on&&f&&f.ghost&&!l;if(g)el.style.setProperty('--g',(f.t/50%1).toFixed(3)+'turn');if(g!==this._g){this._g=g;el.classList.toggle('ghost',!!g);}},
  /** Which arm to light up: the side to lean to, in the first few pulls. Before anybody has turned the thing, a light runs around the rim instead (.ghost) */
  show(n){const f=n.f;return f&&!f.rush&&f.mode==='run'&&(f.glow||f.show&&this.knows.lean<2)?OPP[this.screen(n)]:'';},
};

// ═════════════ THE REEL IN THE PICTURE ═════════════
/** 116 pixels across, in the corner away from the bug. The handle turns with your thumb, and backward when the bug takes string. Around it: how tight the string is. On the spool: how much of it is in. Below: three threads. In the middle: what is left of the crumb */
const Reel={
  A:{},R:58,im(k,w,h,f){return this.A[k]||(this.A[k]=pxCanvas(w,h,f));},
  plate(){return this.im('plate',60,60,p=>{const c=30;p.ell(c,c+1,28.6,28.6,'#0c101c');p.ell(c,c,28.6,28.6,'#12141f');p.ell(c,c,27.4,27.4,'#2a3654');p.ell(c,c-1,26.4,25.6,'#37466c');p.ell(c,c,26,26,'#1b2338');   // the rim that the gauge runs in
      p.ell(c,c,21.2,21.2,'#12141f');p.ell(c,c,20,20,'#7c4c1c');p.ell(c,c,19,19,'#c88a34');p.ell(c-.6,c-.8,17.8,17.6,'#f0c060');p.ell(c,c,16.8,16.8,'#8a5a24');p.ell(c,c,15.6,15.6,'#2a1c18');   // brass, and a dark well
      for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;p.rect(Math.round(c+Math.cos(a)*18.2)-1,Math.round(c+Math.sin(a)*18.2)-1,2,2,'#7c4c1c');}});},
  /** 0 almost bare … 5 full */
  spool(i){return this.im('spool'+i,60,60,p=>{const c=30,r=8+i*1.5;p.ell(c,c,r,r,'#8c7448');p.ell(c,c,r-.8,r-.8,'#f4e8c8');for(let q=r-2;q>6;q-=2)p.ring(c,c,q,q,q%4<2?'#d0bc8c':'#e4d4a8');for(let k=0;k<5;k++){const a=k*1.26+i;p.line(c+Math.cos(a)*7,c+Math.sin(a)*7,c+Math.cos(a+.5)*(r-1),c+Math.sin(a+.5)*(r-1),'#c4ac78');}p.ell(c,c,6.8,6.8,'#7c4c1c');p.ell(c,c,5.9,5.9,'#e0a848');});},
  arm(i){return this.im('arm'+i,60,60,p=>{const a=i/32*Math.PI*2,c=30,x=c+Math.cos(a)*18,y=c+Math.sin(a)*18,u=c+Math.cos(a)*5,v=c+Math.sin(a)*5,w=c-Math.cos(a)*9,z=c-Math.sin(a)*9;
      p.line(w,z,x,y,'#12141f',4.6);p.line(w,z,x,y,'#8894b0',2.6);p.line(w-.5,z-.6,x-.5,y-.6,'#dce4f4',1);p.ell(w,z,2.8,2.8,'#12141f');p.ell(w,z,1.8,1.8,'#a8b4cc');
      p.ell(x,y+.6,6.2,6.2,'#12141f');p.ell(x,y,5.2,5.2,'#2c6cb0');p.ell(x-.5,y-.7,4.2,4,'#58a8e8');p.ell(x-1.4,y-1.8,1.7,1.4,'#d8f0ff');});},
  crumb(k){return this.im('crumb'+k,16,16,p=>{p.ell(8,8,6,6,'#5a3414');p.ell(8,8,5.2,5.2,'#c88844');p.ell(7.4,7.2,4.2,4,'#e8b070');for(const[x,y]of[[6,6],[9,7],[7,10],[10,10],[5,9]])p.rect(x,y,1.6,1.6,'#5a3018');
      for(const[x,y]of[[13,4],[13,11],[5,14]].slice(0,4-k))p.ell(x,y,3.9,3.9,null);});},
  /** The thumb that shows how: pale, and only until you have done it once */
  thumb(){return this.im('thumb',18,18,p=>{p.ell(9,9,7.6,7.6,'#ffffff');p.ell(9,9,6.4,6.4,'#fff0e0');p.ell(9,7,3.6,3,'#ffd8c0');});},
  /** Its corner, once for each cast, so that it doesn't jump around: at the bottom, away from the bug, or at the top left if you stand down there or a contest has its ruler there. Never on top of you or the crumb, and never where the button to stop is */
  place(n){const c=World.cam,p=World.player,o=Fish.over(),X_=v=>o?GW-v:v,Y_=v=>o?GH-v:v,px=X_((p.px+8-c.x)*2),py=Y_((p.py+8-c.y)*2),bx=X_((n.x-c.x)*2),by=Y_((n.y-c.y)*2),L=[bx>=px?66:GW-66,bx>=px?GW-66:66],low=py>GH-140||n.o.derby,S=low?[[66,66]]:[];for(const x of L)if(!n.o.derby)S.push([x,GH-66]);S.push([66,66],[66,GH-66]);
    const free=([x,y])=>[[px,py],[bx,by],[(px+bx)/2,(py+by)/2]].every(([u,v])=>Math.hypot(u-x,v-y)>94);n.reel=S.find(free)||S[0];return n.reel;},
  /** It slides in when the crumb is in the water, and out again. Once a frame */
  slide(n){n.rk=clamp((n.rk||0)+(/^(wait|come|near|bite|pull)$/.test(n.st)||n.o.rush&&n.o.rush.in?.1:-.1),0,1);},
  draw(n){const f=n.f;if(!n.rk||!n.reel)return;const[x0,y0]=n.reel,k=ease.out(n.rk),x=Math.round(x0),y=Math.round(lerp(y0>GH/2?GH+70:-70,y0,k)),pull=n.st==='pull'&&f,g=X,i=((Math.round((n.ha||0)/(Math.PI*2)*32)%32)+32)%32,u=x-60,v=y-60;
    g.save();g.imageSmoothingEnabled=false;const S=120;g.drawImage(this.plate(),u,v,S,S);
    // the gauge: from the lower left around to the lower right. White, then yellow where it's best, then red
    const s=pull?f.s:0;for(let j=0;j<=28;j++){const w=j/28*1.15,a=(.75+j/28*1.5)*Math.PI,z=w<Pull.K.tight?0:w<1?1:2,lit=w<=s&&s>.03;g.fillStyle=lit?['#ffffff','#ffd838','#ff4a38'][z]:['#46567c','#7a6424','#70302c'][z];const b=lit&&z===2?3.5:3;g.fillRect(Math.round((x+Math.cos(a)*47.5)/2)*2-b,Math.round((y+Math.sin(a)*47.5)/2)*2-b,b*2,b*2);}
    // three threads. A popped one stands on end
    const T_=pull&&f.bug!==false?f.threads:3;for(let j=0;j<3;j++){const a=x-12+j*12,b=y+46,gone=j>=T_;g.fillStyle='#12141f';g.fillRect(a-4,b-7,8,14);if(gone){g.fillStyle='#c05048';g.fillRect(a-3,b+2,2,4);g.fillRect(a+1,b+1,2,5);}else{g.fillStyle='#f4e8c8';g.fillRect(a-2,b-6,4,12);g.fillStyle='#c4ac78';g.fillRect(a-2,b-2,4,2);g.fillRect(a-2,b+3,4,2);}}
    g.drawImage(this.spool(clamp(Math.round((pull?clamp(f.rush?n.o.rush.p||0:f.p,0,1):0)*5),0,5)),u,v,S,S);
    g.drawImage(this.arm(i),u,v,S,S);
    const c=pull?clamp(f.c,0,4):4;if(c>0)g.drawImage(this.crumb(c),x-13,y-13,26,26);
    if(pull&&f.show&&!f.right){const l=Pull.show(n);if(l){const[dx,dy]=DIRS[l],q=Opts.flash&&f.t%16>9?4:0;for(const[c,o]of[['#12141f',4],['#ffe050',0]]){g.fillStyle=c;for(let j=-o/2;j<13+o/2;j++){const w=(13-j)*1.5+o,a=26+q+j*2;g.fillRect(Math.round(x+dx*a-(dx?1:w)),Math.round(y+dy*a-(dy?1:w)),dx?2:w*2,dy?2:w*2);}}}}   // an arrow: rest your thumb on this side
    if(pull&&f.ghost){const a=f.t/50*Math.PI*2-Math.PI/2;g.globalAlpha=.8;g.drawImage(this.thumb(),Math.round(x+Math.cos(a)*38)-18,Math.round(y+Math.sin(a)*38)-18,36,36);g.globalAlpha=.35;for(let j=1;j<5;j++){const b=a-j*.28,r=8-j*1.4;g.fillStyle='#fff';g.fillRect(Math.round(x+Math.cos(b)*38-r/2),Math.round(y+Math.sin(b)*38-r/2),r,r);}}
    g.restore();},
  /** Is it in the way of something at x,y,w,h? */
  covers(n,x,y,w,h){const r=n&&n.rk&&n.reel;return!!r&&x+w>r[0]-60&&x<r[0]+60&&y+h>r[1]-60&&y<r[1]+60;},
};
