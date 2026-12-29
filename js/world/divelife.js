'use strict';
// ─────────────────────────────────────────────────────────────
// divelife.js — who lives how, down there (js/world/dive.js). All of it is what they really do.
//   diveLook(w)  the place under a water of WATERS (LOOKS in js/art/dive_places.js). A dry hole is a place, too: L.dry
//   LIVES.diver={at:[.25,.9],go:3.4,live:'fetch',…}    one kind of bug
//     at      where it lives: 0 the surface, 1 the bottom        see     how far it notices a crumb, to the side and up or down
//     go      how fast it comes for one, pixels a frame          need    how many frames the crumb has to stay near before it dares
//     live    how it spends its day (LIVE)                       n       how many of them come together
//     size    small, mid, large: only when it isn't what the millimeters say
//     yes, no, hang     how it makes up its mind, how it shrugs, and what it does while it hangs on the chain (ACT)
//     dry     what is different in a hole in the sand, or in the air
//   lifeOf(id)   the same with everything filled in, for the place you are in, and with
//     .think(b,d,k)   one frame. k from 0 to 1: it's making up its mind, turns to you, comes a little closer. k from -1 up to 0, in about 45 frames: no, thanks.
//                     The last one of these is a 0: then it's wherever it went      .chain(b,d)   one frame of hanging there
//     .back(b,cam)    or undefined: what belongs to it and stays where it is (a bell, a ledge, a door, a thread). Behind all the bugs
//   What it does goes into b.po, the pose: {x,y,r,sx,sy,a,up,fr,say}. It lasts for one frame. When drawing: posed(b) after the bug has been turned and scaled,
//   posed(b,true) when it hangs on the chain. That one also sees to how much of it you can see (X.globalAlpha). poseFr(b,fr) knows which of its two pictures,
//   and saying(b,x,y) draws the little sign over its head.
//   GUARDS     who doesn't want you down there. How to talk to them is written down there
// Everybody has b.x, b.y, b.left and b.t (its own frames). T is where the next one would hold on: {x,y}.
// ─────────────────────────────────────────────────────────────
const LOOK_OF={mossywoods:'woods',mosswick:'village',murkypond:'pond',lilyport:'harbor',lily_boats:'boats',hollow:'hollow',high:'high',high_edge:'edge',hivemeadow:'meadow',safaripark:'safari',shiphold:'ship',joadsrest:'oasis',antlionpit:'pit',wreckage:'wreck',joadsrest_sand:'dune',mushicity:'city',neonrow:'neon',swatlabs:'lab',undergrass:'puddle',fungusfarm:'fungus',armycamp:'camp',wishwell:'well'};
/** A water that nobody has painted yet looks like the one that is closest to it */
const LOOK_BG={sky:'high',pit:'pit',desert:'dune',ant:'fungus',grass:'puddle',city:'city',cave:'hollow',ship:'ship'};
function diveLook(w){const L=LOOKS[w.look]||LOOKS[LOOK_OF[w.id]]||(w.dry?LOOKS[w.bg==='sky'?'edge':w.bg]||LOOKS.pit:LOOKS[LOOK_BG[w.bg]])||LOOKS.pond;DiveArt.at(L);return L;}
const isDry=()=>!!(DiveArt.now&&DiveArt.now.dry);
/** Where a bug holds on and where the next one holds on to it, on its 64×64 picture (it faces left): [x, y of its claws, x, y of its end] */
const HOLD={
  strider:[6,40,57,38],backswim:[10,42,60,39],boatman:[10,40,58,44],glassworm:[6,40,58,38],caddis:[8,46,54,16],larva:[8,44,54,18],whirligig:[8,44,57,40],mosquito:[10,50,48,12],waterscorpion:[8,50,56,12],waterbug:[8,50,57,46],
  diver:[8,48,54,14],bellspider:[8,50,58,36],hellgrammite:[8,26,58,40],raft:[10,50,58,40],isopod:[8,48,58,44],waterflea:[14,30,54,54],rattail:[8,46,50,47],tardigrade:[8,40,58,44],fairyshrimp:[8,44,58,40],mayfly:[4,28,58,30],
  moneyspider:[4,46,36,12],springtail:[8,36,56,44],ladybug:[6,42,60,40],antlion:[6,38,62,34],tigerbeetle:[4,40,60,14],darkbeetle:[6,48,46,6],scorpion:[6,34,60,30],trapdoor:[6,44,62,30],desertant:[6,44,52,12],camelspider:[6,42,62,34],
  scarab:[6,20,56,50],drainfly:[6,40,62,44],cockroach:[8,36,62,54],molecricket:[6,46,60,36],worm:[10,12,58,46],horseshoe:[4,44,60,6]};
const LIVES={
  // ── at the surface ──
  strider:{at:[0,0],live:'skate',see:[150,46],go:3.6,yes:'drum',no:'glide',hang:'skate'},     // stands on the water. You meet it at the very beginning, and at the very end
  whirligig:{at:[.03,.16],live:'spin',see:[110,54],go:3.2,yes:'narrow',no:'wide',hang:'spin'},                 // round and round, and never straight at anything
  mosquito:{at:[.03,.2],live:'hang',see:[80,60],go:2.1,n:2,yes:'wriggle',no:'dip',hang:'wriggle'},             // hangs from the surface by its snorkel, wriggles off when something comes by
  moneyspider:{at:[0,0],live:'sail',see:[110,46],go:2.4,yes:'tiptoe',no:'abseil',hang:'abseil',dry:{at:[.02,1],live:'thread',see:[125,56],go:2.9}},   // the lightest sailor there is. In the air it goes by thread
  springtail:{at:[0,.14],live:'boing',see:[100,60],go:2.6,n:2,yes:'load',no:'boing',hang:'boing',dry:{at:[.04,.62],see:[110,60]}},    // it has a spring under its belly, and no way of steering
  ladybug:{at:[0,.5],live:'upward',see:[110,56],go:2.6,yes:'wings',no:'dead',hang:'wings',dry:{at:[.06,.8]}},   // up. Always up. That's where a ladybug takes off
  // ── on the way down ──
  backswim:{at:[.05,.34],live:'row',see:[125,50],go:2.9,flip:true,yes:'stroke',no:'over',hang:'stroke'},       // on its back, always
  waterflea:{at:[.03,.82],live:'hop',see:[80,60],go:2.2,n:2,yes:'hop',no:'sink',hang:'hop'},                    // hop, and sink. Hop, and sink
  fairyshrimp:{at:[.05,.92],live:'row',see:[125,50],go:2.6,flip:true,yes:'wave',no:'sink',hang:'wave'},         // on its back, eleven pairs of legs, one wave after the other
  mayfly:{at:[.06,.6],live:'dance',see:[120,56],go:2.6,yes:'dance',no:'late',hang:'dance',dry:{at:[.1,1]}},    // it has one day. It dances through it
  boatman:{at:[.12,.95],live:'row',see:[125,48],go:2.8,yes:'sing',no:'float',hang:'sing'},                     // it sings. And it eats down at the bottom, so it's everywhere
  raft:{at:[.05,.74],live:'climb',see:[150,34],go:4.6,need:16,yes:'feel',no:'hide',hang:'feel'},               // runs up and down a stem, keeps level with you, and jumps
  waterscorpion:{at:[.2,.9],live:'leaf',see:[112,40],go:4.4,need:26,yes:'arms',no:'leaf',hang:'leaf'},         // a dead leaf. Until something has been hanging right in front of it for a while
  glassworm:{at:[.16,.97],live:'float',see:[105,46],go:3.4,ghost:true,yes:'appear',no:'vanish',hang:'flick'},   // you can see right through it. By day it stays down in the dark
  bellspider:{at:[.2,.92],live:'home',see:[118,56],go:2.7,need:18,back:'bell',yes:'tap',no:'home',hang:'silver'},   // comes out of its bubble on a thread
  diver:{at:[.22,.95],live:'fetch',see:[140,62],go:3.7,yes:'nose',no:'air',hang:'tank'},                       // up for a bubble of air, down with it, up for a bubble of air
  drainfly:{at:[.02,.4],live:'flutter',see:[105,54],go:2.4,yes:'preen',no:'shake',hang:'flap'},                // so hairy that it can't get wet
  cockroach:{at:[.1,.9],live:'scurry',see:[130,50],go:3.9,yes:'feel',no:'bolt',hang:'run'},                    // up to half an hour without a breath. It isn't in a hurry, it just looks like it
  // ── further down ──
  larva:{at:[.4,.98],live:'jet',see:[190,40],go:7,need:12,yes:'aim',no:'settle',hang:'puffs'},                 // sits, aims, and shoots straight across. Be there when it comes by
  waterbug:{at:[.56,.97],live:'lurk',see:[120,76],go:1.9,yes:'open',no:'dead',hang:'dead'},                    // big, slow, and very interested. Wait for it
  tardigrade:{at:[.3,1],live:'float',see:[90,60],go:1.2,yes:'paddle',no:'tun',hang:'tun'},
  hellgrammite:{at:[.95,1],live:'walk',see:[170,70],go:1.5,yes:'jaws',no:'reverse',hang:'clamp'},
  caddis:{at:[.97,1],live:'walk',see:[190,70],go:1.3,yes:'peek',no:'shut',hang:'house'},                       // the whole house comes along
  rattail:{at:[1,1],live:'snorkel',see:[120,60],go:1.2,yes:'snorkel',no:'telescope',hang:'telescope'},         // its snorkel goes all the way up
  isopod:{at:[.97,1],live:'walk',see:[190,80],go:1.4,size:'large',yes:'wake',no:'nap',hang:'nap'},             // one of them once went five years without a meal. It wasn't hungry
  horseshoe:{at:[.9,1],live:'glide',see:[220,120],go:1.6,size:'large',yes:'eyes',no:'lid',hang:'steer'},       // it swims on its back, like a boat with legs
  // ── in the sand ──
  tigerbeetle:{at:[0,.5],live:'dash',see:[150,46],go:5,back:'ledge',yes:'spot',no:'blur',hang:'run'},          // so fast that it can't see where it's going. So it stops, looks, and runs again
  desertant:{at:[0,1],live:'zigzag',see:[150,50],go:4.4,back:'ledge',yes:'turnabout',no:'homeward',hang:'run'},   // looks for something in loops and curls, and then goes home in one straight line
  antlion:{at:[.06,.66],live:'backward',see:[120,54],go:2.2,back:'funnel',yes:'load2',no:'bury',hang:'backward'},   // it only knows one gear, and that's reverse
  darkbeetle:{at:[.2,.9],live:'stroll',see:[130,56],go:1.9,back:'ledge',yes:'bow',no:'headstand',hang:'headstand'},
  scarab:{at:[.05,.8],live:'roll',see:[130,56],go:2.1,back:'ledge',yes:'atop',no:'push',hang:'ball'},
  trapdoor:{at:[.28,1],live:'door',see:[118,50],go:4.6,need:20,back:'hole',yes:'ajar',no:'slam',hang:'ajar2'},
  scorpion:{at:[.4,1],live:'wait',see:[130,60],go:2.4,back:'ledge',yes:'tail',no:'pinch',hang:'tail'},
  camelspider:{at:[.3,1],live:'shade',see:[150,60],go:4.2,back:'ledge',yes:'raise',no:'shade',hang:'raise'},
  molecricket:{at:[.1,.86],live:'dig',see:[120,56],go:2.4,back:'tunnel',yes:'shovel',no:'digin',hang:'shovel'},
  worm:{at:[.2,1],live:'stretch',see:[120,60],go:1.6,back:'tunnel',yes:'long',no:'snap',hang:'stretch'},
};
const LIFE_WAY={circle:'spin',dive:'fetch',jet:'jet',sleep:'leaf',row:'row',heavy:'walk'};
const LIFE={};
function lifeOf(id){const dry=isDry(),key=id+(dry?'|':''),q=LIFE[key];if(q)return q;const w=()=>Fish.way(id).way,L=LIVES[id]||{at:w()==='heavy'?[.8,1]:[.1,.9],live:LIFE_WAY[w()]||'row',see:[125,50],go:2.7},k=Object.assign({},L,dry?L.dry:null),yes=ACT[k.yes||'nod'],no=ACT[k.no||'turn'],hang=ACT[k.hang||'kick'];
  if(dry&&!k.back&&k.live!=='boing'&&k.live!=='upward'&&k.live!=='dance')k.back=k.live==='thread'?'thread':'ledge';k.back=BACKS[k.back];
  // who sits on something stays there. Everybody else really goes away when it doesn't want to
  const sits=b=>b.stem||b.shelf||k.back,low=k.live==='walk'||k.live==='snorkel',top=k.at[1]===0;
  k.think=(b,d,v)=>{const p={t:b.t,x:0,y:0,r:0,sx:1,sy:1,a:1};
    if(v<0){b.no=(b.no||0)+1;b.po=p;no(p,Math.min(1,b.no/26),b,d,b.no);if(AWAY[k.no])return;const q=clamp(-v*4,0,1);p.r*=q;p.sx=lerp(Math.sign(p.sx),p.sx,q);p.sy=lerp(1,p.sy,q);if(q<.5&&p.up){p.up=false;p.y=0;}if(sits(b))p.x*=q;if(sits(b)||low||top)p.y*=q;return;}
    if(b.no){b.no=0;const o=b.po;if(o&&b.t-o.t<3){if(!sits(b)){b.x=clamp(b.x+o.x*b.s*(b.left?1:-1),64,GW-64);if(!low&&!top)b.y=clamp(b.y+o.y*b.s,12,d.deep-24);if(o.sx<0)b.left=!b.left;}b.fade=o.a;}}
    const s=b.x>d.x?1:-1;b.left=s>0;if(v>0&&!sits(b)){b.x+=clamp((d.x+s*(108-v*34+b.s*8)-b.x)*.05,-2,2);if(!low&&!top&&(b.y>24||d.y>b.y))b.y+=clamp((d.y-b.y)*.03*v,-1.3,1.3);b.rot*=.9;}b.po=p;yes(p,Math.min(1,v),b,d,b.t);};
  k.chain=(b,d)=>{const p=b.po={t:b.t,x:0,y:0,r:0,sx:1,sy:1,a:1,on:true};hang(p,.5+.5*Math.sin(b.t*.09+b.a),b,d,b.t+(b.a*20|0));if(!p.full){p.x*=.4;p.y*=.4;p.r*=.6;}};return LIFE[key]=k;}
/** They are gone when they have said no, and come back a little later, from somewhere else */
const AWAY={bolt:1,vanish:1,blur:1,homeward:1,bury:1,digin:1,shade:1,late:1};
/** The pose of this frame, onto the drawing. Call it after the bug has been moved, turned and scaled: one unit is one pixel of its 64×64 picture.
 *  on: it hangs on the chain, 0,0 is where its claws are, and the picture gets drawn at -b.ax,-b.ay */
function posed(b,on){let p=b.po,a=b.k&&b.k.ghost?on?.8:.62:1;if(p&&b.t-p.t>1)p=null;if(b.fade<1){b.fade=Math.min(1,b.fade+.05);a*=b.fade;}
  if(p){const mx=on?32-b.ax:0,my=on?32-b.ay:0;X.translate(p.x,p.y);if(p.r&&!p.full)X.rotate(p.r);if(on)X.translate(mx,my);if(p.r&&p.full)X.rotate(p.r);if(p.up)X.scale(1,-1);if(p.sx!==1||p.sy!==1)X.scale(p.sx,p.sy);if(on)X.translate(-mx,-my);a*=p.a;}
  X.globalAlpha=clamp(X.globalAlpha*a,0,1);return p;}
/** Which of its two pictures: fr, unless the pose knows better */
const poseFr=(b,fr)=>{const p=b.po;return p&&b.t-p.t<=1&&p.fr!==undefined?p.fr:fr;};
/** A sign in the water. In Way Up High the whole picture stands on its head, but signs don't */
const signs=(s,x,y,z,c)=>{if(X.getTransform().d>0){TO(s,x,y,z,c,'center','bold','#12203a',3);return;}X.save();X.translate(x,y-z*.35);X.scale(1,-1);TO(s,0,z*.35,z,c,'center','bold','#12203a',3);X.restore();};
/** What a bug has to say, over its head. No words */
function saying(b,x,y){const p=b.po;if(!p||b.t-p.t>1||!p.say)return;const t=b.t,o=(s,c,z,dx=0,dy=0)=>signs(s,x+dx,y+dy,z,c);
  if(p.say==='z')o(t%60<30?'z':'zz','#d8f0ff',26,8,-Math.sin(t*.1)*3);else if(p.say==='note'){const i=(t/14|0)%3,k=t%14/14;o('♪','#ffe88c',26+i*2,(i-1)*18,-k*14);}
  else if(p.say==='sweat'){X.fillStyle='#12203a';X.beginPath();X.arc(x+16,y+8+t%20*.5,7,0,7);X.fill();X.fillStyle='#a8e8ff';X.beginPath();X.arc(x+16,y+8+t%20*.5,4.4,0,7);X.fill();}
  else if(p.say==='no')o('✕','#ffd0c0',26,Math.sin(t*.7)*3);else if(p.say==='dots')o('...'.slice(0,1+(t/12|0)%3),'#ffffff',30,0,-6);}

// ═════════════ WHAT THEY DO WHILE THEY THINK, SHRUG, AND HANG ═════════════
// (p, k, b, d, t): p the pose, k from 0 to 1, t frames. The bug looks left: forward is minus x
const wave=(t,v,a=1)=>Math.sin(t*v)*a;
const ACT={
  // anybody
  nod(p,k,b,d,t){p.r=wave(t,.3,.12*k);p.x=-k*5;p.fr=t>>3&1;},
  turn(p,k,b,d,t){p.sx=Math.max(.15,Math.abs(1-k*2))*(k>.5?-1:1);p.y=k*3;p.fr=t>>2&1;},
  kick(p,k,b,d,t){p.r=wave(t,.16,.1);p.fr=t>>2&1;},
  /** It lies there, legs in the air, and has been dead for years. One leg twitches */
  dead(p,k,b,d,t){const on=p.on;if(!on)p.r=-Math.abs(b.rot)*k;p.up=on?t%150>14:k>.25;p.r=on?0:p.r+(1-k)*.5;p.y=p.up?10:0;p.fr=t%64<4?1:0;if(on&&t%150<14)p.say='dots';else if(!on)p.y+=k*5;},
  sink(p,k,b,d,t){p.y=k*18;p.r=k*.7;p.fr=0;p.a=1-k*.25;},
  feel(p,k,b,d,t){const w=t%22;p.x=w<5?-4-k*7:0;p.y=w<5?-1-k*2:0;p.r=wave(t,.5,.05*k)-k*.1;p.fr=w<11?1:0;},
  run(p,k,b,d,t){p.fr=t>>1&1;p.y=t&2?-1:0;p.r=p.on?wave(t,.2,.07):0;},
  // on the skin of the water: it feels every little wave with its feet, and answers with them
  drum(p,k,b,d,t){const w=Math.max(4,12-k*7)|0;p.y=t%w<2?-3-k*2:0;p.fr=t%w<3?1:0;if(t%(w*2)===0)d.ringAt(b.x+(b.left?-20:20));},
  glide(p,k,b,d,t){p.sx=-1;p.x=-ease.out(k)*34*-1;p.fr=k<.3?1:0;if(b.no===2)d.ringAt(b.x);},
  skate(p,k,b,d,t){const w=t%44;p.x=w<12?-w*.7:-8.4+(w-12)*.26;p.fr=w<8?1:0;},
  narrow(p,k,b,d,t){const r=14*(1-k)+2,a=t*(.24+k*.4);p.x=Math.cos(a)*r;p.y=Math.sin(a)*r*.6;p.r=Math.sin(a)*.3;p.fr=t>>1&1;},
  wide(p,k,b,d,t){const a=t*.3,r=6+k*26;p.x=Math.cos(a)*r;p.y=Math.sin(a)*r*.6;p.r=a%6.28;p.fr=t>>1&1;p.a=1-k*.2;},
  spin(p,k,b,d,t){const w=t%96;p.full=true;p.r=w<34?ease.inOut(w/34)*Math.PI*2:wave(t,.2,.06);p.fr=t>>1&1;if(w<34&&w%8===0)d.puff(b.X,b.Y,1);},
  wriggle(p,k,b,d,t){const q=p.on?1:.35+k*.65;p.sx=1-Math.abs(wave(t,.34))*.3*q;p.r=wave(t,.34,.3*q);p.fr=t>>2&1;},
  dip(p,k,b,d,t){p.x=-ease.out(k)*26;p.r=wave(t,.8,.5);p.fr=t>>1&1;},
  /** Up on eight toes, the behind in the air: that's how a little spider lets out a thread and waits for wind */
  tiptoe(p,k,b,d,t){p.y=-k*7;p.r=-k*.28;p.sy=1+k*.12;p.fr=t%20<4?1:0;},
  abseil(p,k,b,d,t){p.y=p.on?wave(t,.06,5):ease.out(k)*22;p.r=wave(t,.09,.25);p.fr=p.on?t>>3&1:t>>2&1;p.line=true;},
  load(p,k,b,d,t){p.sy=1-k*.34;p.sx=1+k*.18;p.y=k*9;p.x=t&2?k:-k;p.fr=0;},
  /** Boing. A springtail folds its spring under its belly, lets go, and turns over and over in the air */
  boing(p,k,b,d,t){p.full=p.on;const w=p.on?t%110:b.no,u=clamp(w/26,0,1);if(w<26){p.y=-Math.sin(u*Math.PI)*(p.on?16:34);p.r=u*Math.PI*(p.on?2:4);p.fr=1;if(!p.on)p.x=u*16;}else if(p.on&&w>98){p.sy=.8;p.y=5;}if(w===1)Sfx('bounce',{r:1.9,v:.3});},
  wings(p,k,b,d,t){const w=p.on?t%80<26:k>.4;p.sy=w?1.08+Math.abs(wave(t,1.3))*.1:1;p.y=w?-3+wave(t,1.1,1.4):0;p.r=w?.1:0;p.fr=t>>(w?1:3)&1;},
  // swimmers
  stroke(p,k,b,d,t){const w=t%26,s=w<8?w/8:1-(w-8)/18;p.x=-s*(5+k*5);p.fr=w<8?1:0;p.r=p.on?wave(t,.12,.1):-k*.12;if(w===7)d.puff(p.on?b.X:b.x,p.on?b.Y:b.y,1);},
  over(p,k,b,d,t){p.up=k<.75;p.y=p.up?6:0;p.r=(k-.4)*.7;p.fr=t>>1&1;p.say=k<.75?'sweat':undefined;},
  hop(p,k,b,d,t){const w=t%(p.on?30:Math.max(12,26-k*14)|0);p.y=w<6?-w*2:-12+(w-6)*.9;if(p.y>0)p.y=0;p.fr=w<6?1:0;p.r=wave(t,.2,.08);},
  wave(p,k,b,d,t){p.sx=1+wave(t,.42,.05);p.y=wave(t,.42,2);p.r=wave(t,.21,.07);p.fr=t>>2&1;p.x=p.on?0:-k*6;},
  dance(p,k,b,d,t){const w=t%36;p.y=w<12?-ease.out(w/12)*(p.on?7:15):-(1-(w-12)/24)*(p.on?7:15);p.fr=w<12?t>>1&1:0;p.r=w<12?.14:-.1;},
  /** It has other plans, and it only has today */
  late(p,k,b,d,t){p.y=-ease.in(k)*46;p.r=.35;p.fr=t>>1&1;p.say=k<.6?'sweat':undefined;},
  /** The front legs go over the face like a bow over a fiddle */
  sing(p,k,b,d,t){if(p.on&&t%130>70){ACT.stroke(p,.4,b,d,t);return;}p.sx=1+wave(t,1.4,.025);p.r=wave(t,.25,.06);p.fr=t>>2&1;p.say='note';},
  float(p,k,b,d,t){p.y=-ease.inOut(k)*30;p.r=wave(t,.15,.16);p.fr=0;},   // let go of the bottom, and up it goes, like a cork
  hide(p,k,b,d,t){p.sx=1-k*.35;p.sy=1-k*.2;p.y=k*12;p.a=1-k*.45;p.fr=t>>1&1;if(b.no%7===3)d.puff(b.x,b.y,1);},
  arms(p,k,b,d,t){p.r=k*.42;p.x=-k*6;p.fr=k>.6?t>>3&1:0;},
  leaf(p,k,b,d,t){p.r=p.on?wave(t,.045,.22):wave(t,.12,.2*k)-k*.62;p.y=p.on?0:k*10;p.fr=0;},
  appear(p,k,b,d,t){p.a=.55+k*1.1;p.r=k*-.1;p.fr=k>.8?t>>1&1:0;},
  vanish(p,k,b,d,t){p.a=1-k*.86;p.x=k*4;p.fr=0;},
  flick(p,k,b,d,t){const w=t%62;p.r=w<10?Math.sin(w/10*Math.PI)*.9:0;p.sx=w<10?1-Math.sin(w/10*Math.PI)*.35:1;p.a=w<16?1:.72;p.fr=w<10?1:0;},
  tap(p,k,b,d,t){const w=t%18;p.x=w<5?-4-k*4:0;p.fr=w<9?1:0;p.a=1;p.y=wave(t,.09,2);},
  home(p,k,b,d,t){const s=1-k*.45;p.sx=p.sy=s;p.y=-k*12;p.fr=t>>2&1;if(b.no%8===2)d.puff(b.x,b.y-10,2);},
  /** Wrapped in air it looks like a drop of silver */
  silver(p,k,b,d,t){p.r=wave(t,.1,.12);p.fr=t%50<10?1:0;p.shine=true;if(t%36===0)d.puff(b.X,b.Y,2);},
  nose(p,k,b,d,t){p.r=-k*.4;p.x=-k*4;p.y=wave(t,.2,1.5);p.fr=t>>2&1;if(t%14===0)d.puff(b.x+(b.left?22:-22),b.y-6,1);},
  air(p,k,b,d,t){p.r=k*1.05;p.y=-ease.inOut(k)*24;p.fr=t>>1&1;if(b.no%5===0)d.puff(b.x,b.y,1);},
  tank(p,k,b,d,t){p.fr=t>>2&1;p.r=wave(t,.14,.1);p.bubble=true;if(t%54===0)d.puff(b.tx||b.X,b.ty||b.Y,2);},
  preen(p,k,b,d,t){p.r=wave(t,.8,.05);p.sy=1-Math.abs(wave(t,.4))*.06;p.fr=t>>2&1;p.y=-k*3;},
  shake(p,k,b,d,t){const q=Math.max(0,k*2-1);p.x=wave(t,2.2,6*(1-q))+q*q*34;p.y=-q*20;p.sx=(1+wave(t,2.2,.12))*(q>0?-1:1);p.fr=t&1;if(b.no%5===0&&b.no<16)d.puff(b.x+rnd(-16,16),b.y,1);},
  flap(p,k,b,d,t){const w=t%50<30;p.sy=w?1+wave(t,1.5,.16):1;p.y=w?wave(t,.5,2):0;p.fr=w?t&1:0;},
  bolt(p,k,b,d,t){p.sx=-1;p.x=b.no<4?0:ease.in(k)*46;p.y=t&1;p.fr=t&1;p.a=1-Math.max(0,k-.6)*1.6;},
  // hunters, and heavy ones
  aim(p,k,b,d,t){p.x=k*8+wave(t,1.6,k*1.4);p.sx=1-k*.16;p.sy=1+k*.08;p.fr=0;if(k>.6&&t%6===0)d.puff(b.x+(b.left?24:-24),b.y,1);},   // it breathes in, at the wrong end
  settle(p,k,b,d,t){p.y=ease.in(k)*12;p.sy=1-k*.24;p.fr=0;if(b.no===20)d.puff(b.x,b.y+10,4);},
  puffs(p,k,b,d,t){const w=t%74;p.x=w<14?-Math.sin(w/14*Math.PI)*12:0;p.sx=w>60?.88:1;p.fr=w<14?1:0;if(w===1||w===5)d.puff(b.tx||b.X,b.ty||b.Y,4);},
  open(p,k,b,d,t){p.sx=1+k*.1;p.sy=1+k*.1;p.r=wave(t,.08,.09);p.x=-k*5;p.fr=t>>4&1;},
  paddle(p,k,b,d,t){p.x=wave(t,.2,2)-k*4;p.r=wave(t,.2,.12);p.fr=t>>2&1;p.y=-k*3;},
  /** Legs in, water out, and it's a little barrel. It can stay like that for years */
  tun(p,k,b,d,t){const q=p.on?clamp(Math.sin(t*.035)*2.4,0,1):k;p.sx=1-q*.42;p.sy=1-q*.2;p.r=q*(p.on?wave(t,.05,.3):b.no*.05);p.fr=q>.3?0:t>>2&1;p.y=p.on?0:q*12;},
  jaws(p,k,b,d,t){p.x=-k*4;p.r=wave(t,.3,.07);p.fr=t%Math.max(6,16-k*9|0)<5?1:0;},
  reverse(p,k,b,d,t){const w=b.no%13;p.x=ease.out(k)*30;p.sx=w<5?.84:1;p.fr=w<5?1:0;p.r=k*.2;},   // when it's had enough it swims off backward
  clamp(p,k,b,d,t){p.sx=1+wave(t,.11,.06);p.r=wave(t,.11,.09);p.fr=t%40<6?1:0;},
  peek(p,k,b,d,t){p.x=-k*6;p.sx=1+k*.08;p.fr=k>.3?t>>3&1:0;p.y=k>.3&&t%16<8?-1:0;},
  shut(p,k,b,d,t){p.sx=1-k*.16;p.y=b.no<8?b.no*.6:4.8;p.x=k*5;p.fr=0;p.r=b.no<14?wave(b.no,.9,.06):0;},
  house(p,k,b,d,t){const w=t%100;p.x=w<50?-3:3;p.fr=w<50?t>>3&1:0;p.r=wave(t,.1,.05);},
  snorkel(p,k,b,d,t){p.sx=1+k*.16;p.sy=1+k*.22;p.y=-k*6;p.x=-k*9;p.r=wave(t,.12,.06)+k*.1;p.fr=t>>3&1;if(t%40===0)d.puff(b.x+(b.left?26:-26),b.y-20,1);},
  telescope(p,k,b,d,t){const q=p.on?.5+wave(t,.05,.5):k;p.sx=1-q*.24;p.x=q*5;p.fr=0;p.y=p.on?0:q*4;},
  wake(p,k,b,d,t){p.say=k<.4?'z':undefined;p.y=k<.4?wave(t,.06,1):-3;p.fr=k<.4?0:t>>3&1;p.x=-k*8;p.r=k<.4?0:(k-.4)*.42;},
  nap(p,k,b,d,t){p.say='z';p.sy=1+wave(t,.06,.04)-(p.on?0:k*.2);p.sx=p.on?1:1+k*.08;p.fr=0;p.y=p.on?0:k*11;p.r=p.on?0:-k*.1;},
  eyes(p,k,b,d,t){p.up=true;p.r=wave(t,.05,.06)-k*.12;p.x=-k*4;p.fr=t>>4&1;},
  lid(p,k,b,d,t){p.up=k<.5;p.y=k*14;p.r=(1-k)*.4;p.fr=0;if(b.no===24)d.puff(b.x,b.y+14,6);},
  steer(p,k,b,d,t){p.r=wave(t,.045,.16);p.fr=t>>3&1;},
  // in the sand
  spot(p,k,b,d,t){const w=t%30;p.x=w<6?-w*(1+k):-6*(1+k)*(1-(w-6)/24);p.fr=w<6?t&1:0;p.y=w<6?-1:0;p.sy=w>8?1.04:1;},
  blur(p,k,b,d,t){p.sx=-1.25;p.x=b.no<5?0:ease.in(k)*70;p.a=b.no<5?1:1-k*.8;p.fr=t&1;if(b.no%3===0)d.puff(b.x+(b.left?k*60:-k*60),b.y+16,1);},
  /** It turns around once, all the way, and remembers what everything looks like from here */
  turnabout(p,k,b,d,t){const w=t%36;const c=Math.cos(w/36*Math.PI*2);p.sx=Math.sign(c||1)*Math.max(.55,Math.min(1,Math.abs(c)*1.5));p.fr=t>>1&1;p.y=-k*2;},
  homeward(p,k,b,d,t){p.sx=-1;p.x=ease.in(k)*60;p.fr=t&1;p.a=1-Math.max(0,k-.7)*2;},
  load2(p,k,b,d,t){const w=t%24;p.r=w<7?k*.3:-k*.1;p.y=w<7?-3*k:2*k;p.fr=w<7?1:0;if(w===6)d.puff(b.x+(b.left?-16:16),b.y-10,2);},
  bury(p,k,b,d,t){p.x=ease.inOut(k)*12;p.y=k*17;p.a=1-k*.65;p.r=wave(t,.9,.08);p.fr=t>>1&1;p.sx=.96;if(b.no%4===0)d.puff(b.x,b.y+12,2);},
  backward(p,k,b,d,t){p.x=t%20*.35;p.r=wave(t,.25,.1);p.fr=t%20<10?1:0;},
  bow(p,k,b,d,t){p.r=-k*.3;p.y=k*2;p.fr=t%26<8?1:0;},
  /** Head down, behind up, and a smell comes out of it. Nobody comes closer */
  headstand(p,k,b,d,t){const q=p.on?clamp(Math.sin(t*.04)*3,0,1):ease.out(k);p.r=-q*(p.on?.35:1.05);p.y=p.on?0:-q*6;p.fr=0;if(q>.8&&t%12===0)d.puff((p.on?b.tx:b.x+(b.left?14:-14))||b.x,(p.on?b.ty:b.y-26)||b.y,1);},
  /** On top of the ball it turns around and looks at the sky, to know where straight ahead is */
  atop(p,k,b,d,t){p.y=-k*8;p.r=wave(t,.16,.22);p.fr=t>>3&1;p.sx=k>.5&&t%48<24?-1:1;},
  push(p,k,b,d,t){p.x=k*26;p.r=k*.35;p.y=t%8<4?0:-1;p.fr=t>>2&1;},
  ball(p,k,b,d,t){p.r=wave(t,.07,.3);p.fr=t>>3&1;},
  ajar(p,k,b,d,t){p.sy=.5+k*.5;p.y=(1-k)*14;p.fr=k>.7&&t%20<5?1:0;p.a=.6+k*.4;},
  slam(p,k,b,d,t){p.sy=b.no<4?1-b.no*.2:.22;p.y=b.no<4?b.no*5:21;p.x=b.no<12?wave(b.no,2.4,1.6):0;p.fr=0;p.a=b.no<4?1:.9;if(b.no===4){Sfx('thud',{r:1.8,v:.5});d.puff(b.x,b.y+12,3);}},
  ajar2(p,k,b,d,t){const w=t%90;p.sy=w<12?.72:1;p.fr=w>40&&w<52?1:0;p.r=wave(t,.09,.08);},
  tail(p,k,b,d,t){const w=t%Math.max(14,34-k*18|0);p.r=(w<5?-.24:0)-(p.on?0:k*.12);p.y=w<5?-3:0;p.fr=w<9?1:0;p.x=(p.on?0:-k*5)-(w<5?5:0);},
  pinch(p,k,b,d,t){p.x=k*22;p.fr=b.no%8<4?1:0;p.r=k*.22;p.sy=1+k*.06;},
  raise(p,k,b,d,t){p.r=k*.3;p.x=t&2?-1:1;p.y=-k*4;p.fr=t>>1&1;},
  shade(p,k,b,d,t){p.sx=-1;p.x=ease.in(k)*52;p.y=t&1;p.fr=t&1;p.a=1-Math.max(0,k-.5)*1.5;},
  shovel(p,k,b,d,t){const w=t%14;p.x=w<6?-w*.9:-5.4+(w-6)*.7;p.fr=w<6?1:0;p.r=wave(t,.45,.06);if(!p.on&&w===5)d.puff(b.x+(b.left?-22:22),b.y+4,1);},
  digin(p,k,b,d,t){p.x=-k*8;p.y=ease.inOut(k)*18;p.r=-k*.7;p.a=1-k*.6;p.fr=t>>1&1;if(b.no%4===0)d.puff(b.x+(b.left?-14:14),b.y+8,2);},
  long(p,k,b,d,t){p.sx=1+k*.2;p.sy=1+k*.1+wave(t,.2,.05);p.r=wave(t,.12,.16);p.x=-k*6;p.fr=t>>4&1;},
  snap(p,k,b,d,t){const q=ease.out(Math.min(1,b.no/7));p.sy=1-q*.62;p.sx=1-q*.3;p.y=q*18;p.fr=0;if(b.no===6)d.puff(b.x,b.y+12,3);},
  stretch(p,k,b,d,t){p.sy=1+wave(t,.1,.14);p.sx=1-wave(t,.1,.1);p.r=wave(t,.05,.2);p.fr=t>>4&1;},
};

/** How they spend their day: (b, d) moves b by one frame. b.hx, b.hy is where it is at home, b.a a number of its own, b.f an extra step of its legs */
const LIVE={
  /** There and back at one height, in strokes */
  row(b,d){const k=Math.sin(b.t*.11+b.a);b.vx=lerp(b.vx||0,(b.left?-1:1)*(k>0?2.1*k:.15),.2);b.x+=b.vx;b.y=b.hy+Math.sin(b.t*.021+b.a)*16;this.turn(b,d);b.fr=k>0?1:0;if(k>.98&&b.t%6===0)d.puff(b.x+(b.left?26:-26),b.y,1);},
  turn(b,d,m=70){if(b.x<m)b.left=false;else if(b.x>GW-m)b.left=true;},
  skate(b,d){if(b.dash>0){b.dash--;b.x+=(b.left?-1:1)*4.2*Math.min(1,b.dash/10);}else if(b.t%70===Math.floor(b.a*10)){b.dash=20;if(chance(.4))b.left=!b.left;d.ringAt(b.x);}this.turn(b,d,60);b.y=-9*b.s;b.fr=b.dash>8?1:0;},
  spin(b,d){const w=b.t*.075+b.a;b.hx+=Math.sin(b.t*.006+b.a)*.5;b.x=clamp(b.hx,100,380)+Math.cos(w)*52;b.y=b.hy+Math.sin(w)*26;b.left=Math.sin(w)>0;b.fr=b.t>>2&1;if(b.t%7===0)d.puff(b.x,b.y,1);},
  /** Head down from the surface. When something comes by it wriggles off, and then it floats up again */
  hang(b,d){const n=Math.abs(d.T.y-b.y)<70&&Math.abs(d.T.x-b.x)<130;if(n&&!b.scare)b.scare=90;if(b.scare>0){b.scare--;b.y+=b.scare>50?1.1:.2;b.x+=Math.sin(b.t*.4)*2.2;b.rot=Math.sin(b.t*.4)*.5;b.fr=b.t>>2&1;}else{b.y+=(26*b.s-b.y)*.012;b.x+=Math.sin(b.t*.02+b.a)*.25;b.rot=Math.sin(b.t*.04+b.a)*.08;}},
  hop(b,d){const k=(b.t+b.a*20|0)%46;b.y+=k<9?-3.1*(1-k/9):.42;if(k===0){b.vx=rnd(-1.4,1.4);if(b.y<b.hy-30)b.y+=.1;}b.x+=(b.vx||0)*(k<14?1:.2);if(Math.abs(b.y-b.hy)>50)b.y+=(b.hy-b.y)*.02;b.x=clamp(b.x,60,GW-60);b.left=(b.vx||0)<0;b.fr=k<9?1:0;},
  /** On a stem, level with you: it runs, waits, runs. When you stay, it jumps */
  climb(b,d){const y=clamp(d.T.y,d.deep*b.k.at[0]-30,d.deep*(b.k.at[1]+.08)),e=y-b.y;b.x=b.hx+Math.sin(b.y*.015)*4;b.left=b.hx>GW/2;if(Math.abs(e)>16&&b.t%34<20&&Math.abs(e)<330){b.y+=clamp(e*.1,-2.7,2.7);b.fr=b.t>>2&1;}b.rot=b.left?-.5:.5;},
  leaf(b,d){b.x=b.hx+Math.sin(b.t*.025+b.a)*3;b.y=b.hy+Math.sin(b.t*.018+b.a)*2;b.left=b.hx>GW/2;b.rot=(b.left?-1:1)*(.55-Math.min(1,(b.near||0)/b.need)*.5)+Math.sin(b.t*.025)*.05;b.fr=b.near>8?b.t>>2&1:0;},
  /** Hangs there, level, and now and then it flicks itself somewhere else */
  float(b,d){if(b.t%110===Math.floor(b.a*15)){b.to=[clamp(b.x+rnd(-110,110),90,390),clamp(b.hy+rnd(-50,50),30,d.deep-60)];b.left=b.to[0]<b.x;}if(b.to){b.x+=(b.to[0]-b.x)*.12;b.y+=(b.to[1]-b.y)*.12;b.fr=Math.abs(b.to[0]-b.x)>4?b.t>>1&1:0;}b.y+=Math.sin(b.t*.05+b.a)*.2;},
  home(b,d){b.x=b.hx+Math.sin(b.t*.03)*2;b.y=b.hy+Math.sin(b.t*.045)*3;b.left=b.hx>GW/2;b.fr=b.t%80<8?1:0;},
  /** Up for air and down again, right through the middle */
  fetch(b,d){if(b.dir===undefined)b.dir=chance(.5)?1:-1;b.y+=b.dir*1.55;b.x+=Math.sin(b.t*.02+b.a)*1.5;b.x=clamp(b.x,90,390);const lo=d.deep*b.k.at[1];if(b.dir<0&&b.y<30){b.dir=1;b.air=1;d.puff(b.x,8,5);}else if(b.dir>0&&b.y>lo)b.dir=-1;b.left=Math.cos(b.t*.02+b.a)<0;b.rot=(b.left?-1:1)*b.dir*.5;b.fr=b.t>>3&1;if(b.dir>0&&b.t%16===0)d.puff(b.x,b.y-14*b.s,1);},
  /** Sits somewhere at the side. d.see starts it, LIVE.shoot does the rest */
  jet(b,d){b.x=lerp(b.x,b.hx,.04);b.y=lerp(b.y,b.hy,.04)+Math.sin(b.t*.03)*.2;b.left=b.x>GW/2;b.rot=b.near?Math.sin(b.t*1.1)*.05:0;b.fr=0;},
  lurk(b,d){b.x+=(b.left?-1:1)*.55;b.y=b.hy+Math.sin(b.t*.012+b.a)*34;this.turn(b,d,100);b.rot=Math.sin(b.t*.012+b.a)*.12;b.fr=b.t>>5&1;if(b.t%150===20)d.puff(b.x,b.y-24,3);},
  walk(b,d){b.y=d.floorAt(b.x)-19*b.s;if(b.t%90<56&&!(b.near>3)){b.x+=(b.left?-1:1)*.4;b.fr=b.t>>3&1;}this.turn(b,d,80);},
  snorkel(b,d){b.y=d.floorAt(b.x)-14*b.s;b.x=b.hx+Math.sin(b.t*.01)*8;b.left=b.x>GW/2;b.fr=b.t>>5&1;},
  // ── the ones from the sand, the air, and the drain ──
  /** It lifts its legs, or its behind, and the wind pushes it over the water. When it has had enough it drops an anchor: a thread */
  sail(b,d){const w=(b.t+b.a*40)%200;if(w<120){b.x+=(b.left?-1:1)*1.5*Math.min(1,w/20);if(b.t%26===0)d.ringAt(b.x);}this.turn(b,d,60);b.y=-9*b.s+Math.sin(b.t*.05)*2;b.rot=w<120?-.12:0;b.fr=w<120?0:b.t>>3&1;},
  /** On a thread, somewhere between up and down, and the wind decides about left and right */
  thread(b,d){const w=Math.sin(b.t*.012+b.a);b.y=b.hy+w*30+(b.t%90<20?-Math.sin(b.t%90/20*Math.PI)*6:0);b.x=b.hx+Math.sin(b.t*.017+b.a*2)*22;b.left=Math.cos(b.t*.017+b.a*2)<0;b.rot=Math.sin(b.t*.03)*.2;b.fr=b.t%90<20?b.t>>2&1:0;},
  boing(b,d){const w=(b.t+b.a*22|0)%96;if(w===0||b.vy===undefined){b.vy=-6.4;b.vx=rnd(-2.4,2.4)+(b.hx-b.x)*.03;}if(w<44){b.x+=b.vx;b.vy+=.29;b.y+=b.vy;b.rot=(b.left?-1:1)*w/44*Math.PI*4;b.fr=1;if(w===43){b.rot=0;b.y=b.hy;if(b.hy<30)d.ringAt(b.x);}}else{b.y+=(b.hy+(b.hy<30?-8*b.s:0)-b.y)*.2;b.rot=0;b.fr=b.t>>4&1;}b.x=clamp(b.x,60,GW-60);b.left=(b.vx||0)<0;},
  /** Up. When there is no more up, it takes off and starts again further down */
  upward(b,d){b.x=b.hx+Math.sin(b.t*.05+b.a)*5;b.y-=.9;b.rot=(b.left?1:-1)*1.1;b.fr=b.t>>2&1;const top=d.deep*b.k.at[0]-10;if(b.y<Math.max(top,b.hy-120)){b.y+=2.6;b.fly=70;}if(b.fly>0){b.fly--;b.y+=3.4;b.x+=Math.sin(b.fly*.2)*3;b.rot=0;b.fr=b.t&1;}},
  /** A whole swarm of them does this over the water in the evening: straight up, and slowly down again */
  dance(b,d){const w=(b.t+b.a*30)%64;b.y+=w<20?-2.6*(1-w/24):.82;b.y+=(b.hy-b.y)*.01;b.x=b.hx+Math.sin(b.t*.02+b.a)*26;b.left=Math.cos(b.t*.02+b.a)<0;b.rot=w<20?(b.left?.3:-.3):0;b.fr=w<20?b.t>>1&1:0;},
  /** Sits on the wall. Three hops, and it sits somewhere else */
  flutter(b,d){const w=(b.t+b.a*30|0)%130;if(w===0)b.to=[clamp(b.hx+rnd(-60,60),70,410),clamp(b.hy+rnd(-46,46),20,d.deep-60)];if(b.to&&w<40){b.x+=(b.to[0]-b.x)*.08;b.y+=(b.to[1]-b.y)*.08+Math.sin(b.t*1.2)*1.6;b.fr=b.t&1;b.left=b.to[0]<b.x;}else b.fr=0;b.rot=0;},
  scurry(b,d){const w=(b.t+b.a*20|0)%80;if(w===0)b.left=chance(.3)?!b.left:b.left;if(w<26){b.x+=(b.left?-1:1)*3.4;b.fr=b.t>>1&1;}else b.fr=b.t%30<5?1:0;b.y+=(b.hy-b.y)*.06;this.turn(b,d,84);if(w===26)d.puff(b.x,b.y-8,1);},
  on(b,m=34){if(b.x<b.hx-m)b.left=false;else if(b.x>b.hx+m)b.left=true;b.y=b.hy;},
  dash(b,d){const w=(b.t+b.a*20|0)%64;if(w<9){b.x+=(b.left?-1:1)*7;b.fr=b.t&1;if(w%3===0)d.puff(b.x+(b.left?18:-18),b.y+16,1);}else b.fr=0;if(w===40)b.left=!b.left;this.on(b,30);},
  zigzag(b,d){const w=(b.t+b.a*20|0)%26;if(w===0&&chance(.6))b.left=!b.left;b.x+=(b.left?-1:1)*2.1;b.rot=Math.sin(b.t*.24)*.16;b.fr=b.t>>1&1;this.on(b,40);b.y+=Math.sin(b.t*.13)*3;},
  backward(b,d){const w=(b.t+b.a*20|0)%70;if(w<44){b.x+=(b.left?1:-1)*.7;b.fr=b.t>>2&1;}else if(w===50)d.puff(b.x+(b.left?-18:18),b.y-6,3);b.rot=w>46&&w<54?(b.left?.25:-.25):0;if(b.x<b.hx-22)b.left=true;else if(b.x>b.hx+22)b.left=false;b.y=b.hy+Math.sin(b.t*.3)*.8;},
  stroll(b,d){if(b.t%120<80&&!(b.near>3)){b.x+=(b.left?-1:1)*.6;b.fr=b.t>>3&1;}else b.fr=0;b.rot=0;this.on(b);},
  roll(b,d){b.x+=(b.left?1:-1)*.65;b.fr=b.t>>3&1;b.y=b.hy+(b.t%16<8?0:-1);b.rot=0;if(b.x<b.hx-32)b.left=true;else if(b.x>b.hx+32)b.left=false;},   // backward, with its hind legs, head down
  door(b,d){b.x=b.hx;b.y=b.hy;b.left=b.hx>GW/2;b.rot=0;const w=(b.t+b.a*30|0)%150,k=w<20?w/20:w<70?1:w<76?1-(w-70)/6:0;b.fr=w>30&&w<40?1:0;if(!(b.near>3))b.po={t:b.t,x:0,y:(1-k)*21,r:0,sx:1,sy:.22+k*.78,a:1};},
  wait(b,d){b.x=b.hx+Math.sin(b.t*.012+b.a)*12;b.y=b.hy;b.left=b.hx>GW/2;b.rot=0;b.fr=b.t%70<10?1:0;},
  shade(b,d){const w=(b.t+b.a*20|0)%120;if(w<18){b.x+=(b.left?-1:1)*4;b.fr=b.t&1;}else b.fr=b.t%40<6?1:0;this.on(b,38);b.rot=0;},
  dig(b,d){const w=b.t%14;b.x+=(b.left?-1:1)*(w<6?1.1:.1);b.fr=w<6?1:0;b.rot=Math.sin(b.t*.45)*.05;if(b.t%28===5)d.puff(b.x+(b.left?-22:22),b.y+6,2);this.on(b,26);},
  stretch(b,d){b.x=b.hx+Math.sin(b.t*.03+b.a)*6;b.y=b.hy;b.left=b.hx>GW/2;b.rot=0;b.fr=b.t>>4&1;if(!(b.near>3)){const k=.5+.5*Math.sin(b.t*.04+b.a);b.po={t:b.t,x:0,y:(1-k)*12,r:Math.sin(b.t*.05)*.1,sx:1,sy:.6+k*.4,a:1};}},
  /** On its back, with all its legs going, and very slowly */
  glide(b,d){b.x+=(b.left?-1:1)*.8;b.y=Math.min(b.hy+Math.sin(b.t*.015)*20,d.floorAt(b.x)-16*b.s);this.turn(b,d,120);b.rot=Math.sin(b.t*.03)*.08;b.fr=b.t>>4&1;b.po={t:b.t,x:0,y:0,r:0,sx:1,sy:1,a:1,up:true};},
};

/** What belongs to a bug and stays behind when it goes: (b, y on the screen, b.st==='live') */
const BACKS={
  bell(b,y,in_){const im=DiveArt.bell();if(!in_){X.strokeStyle='#e8f8ff';X.lineWidth=1.5;X.beginPath();X.moveTo(b.hx,y);X.lineTo(b.x,b.y+y-b.hy);X.stroke();}X.drawImage(im,Math.round(b.hx-im.width*.9),Math.round(y-im.height*.95),im.width*1.8,im.height*1.8);},
  /** A ledge, from the wall to under its feet */
  ledge(b,y,in_,kind){const L=DiveArt.now||LOOKS.pit,im=DiveArt.ledgeOf(L,kind||'flat'),r=b.hx>GW/2,y1=Math.round(y+(kind==='tunnel'?-34:17)*b.s-(kind==='tunnel'?0:4));X.save();if(r){X.translate(GW,0);X.scale(-1,1);}const x=r?GW-b.hx:b.hx;X.drawImage(im,Math.round(x+46-im.width*2),y1,im.width*2,im.height*2);X.restore();},
  funnel(b,y,i){BACKS.ledge(b,y,i,'funnel');},hole(b,y,i){BACKS.ledge(b,y,i,'hole');},tunnel(b,y,i){BACKS.ledge(b,y,i,'tunnel');},
  /** All the way up to the cloud */
  thread(b,y,in_){const x1=in_?b.x:b.hx,y1=in_?y+b.y-b.hy:y;X.strokeStyle='#ffffff';X.globalAlpha=.7;X.lineWidth=1.5;X.beginPath();X.moveTo(b.hx+(b.hx-GW/2)*.2,y-b.hy-20);X.quadraticCurveTo(b.hx+Math.sin(b.t*.02+b.a)*10,y-b.hy*.4,x1,y1-6*b.s);X.stroke();X.globalAlpha=1;},
};

// ═════════════ WHO DOESN'T WANT YOU DOWN THERE ═════════════
// L.guard (somebody who lives halfway down) and L.top (somebody at the surface) are names in here, or null.
//   g=GUARDS[name].make(d)   somebody new, for this dive (it needs d.deep and d.L). Who isn't made gets made at the first step. g.st='gone' sends a duck home
//   GUARDS[name].step(g,d)   one frame. g.st: 'home' it minds its own business · 'tell' it has seen you, and everybody can see that · 'rush' here it comes
//   .back(g,d,cam), .draw(g,d,cam)   the picture: what is behind the bugs (its nest, its pipe), and itself with its warning sign, in front of them
//   .warm(L)                 a list of functions. Each paints one picture for later
// They need from d: st, t, y, deep, chain (each with X,Y,tx,ty), T, calm, bump(x,y,rx,ry), puff(x,y,n), ringAt(x), L. They leave d.trouble=g while something is going on.
// The rule is the same for all of them (rule):
//   · only while you play, never when timing is off, never with less than two on the chain, never when the crumb is close to the surface (110, for a duck 78)
//   · never two at a time · you see it for at least 45 frames before anything can touch you · where it's going to be doesn't change after half of that
//   · it only ever takes the last one, and that one tumbles down and can be caught again. Then it's happy for the rest of the dive. It tries twice at most
//   · up is a way out, and so is down
const GUARDS={
  rule:(g,d)=>d.st==='dive'&&!d.calm&&!d.hush&&!d.eaten&&Opts.timing&&d.chain.length>1&&d.y>(g.near||110)&&!(g.cool>0)&&d.t>90&&!g.had&&(g.tries||0)<2&&(!d.trouble||d.trouble===g),
  on(g,d,st){g.st=st;g.t=0;if(st==='home'){if(d.trouble===g)d.trouble=null;}else d.trouble=g;if(st==='tell'){g.tries=(g.tries||0)+1;Sfx('deny',{r:1.3});d.guardSaw=true;}},
  /** Is the end of the last one here? */
  last(d,x,y,rx,ry){const c=d.chain[d.chain.length-1];return !!c&&d.st==='dive'&&[.6,.95].some(k=>Math.abs(lerp(c.X,c.tx,k)-x)<rx&&Math.abs(lerp(c.Y,c.ty,k)-y)<ry);},
  base:(d,o)=>{const s=chance(.5)?-1:1;return Object.assign({mk:true,st:'home',side:s,home:s,x:s<0?84:GW-84,y:0,hy:d.deep*rnd(.44,.54),t:rint(0,99),f:0,cool:0,proud:0,shake:0,left:s>0},o);},
  /** Where the end of the string is going to be if it goes on like this, k: for about that many times 50 frames. That's where they aim, so somebody who only goes on winding winds right into it. They make up their mind at the ! and stay with it, and you see it (band, dots): stop, or race */
  aim(g,d,k=1){if(g.st!=='tell'||g.t<3||g.aim===undefined)g.aim=d.T.y+clamp((d.glide||0)*50*k,-150,20);return g.aim;},
  /** ! */
  bang(x,y,t,z=44){const k=t<8?1.6-t*.075:1;signs('!',clamp(x,30,GW-30),y,Math.round(z*k),'#ff7058');},
  /** Where it's going to be */
  band(y,h,t){X.globalAlpha=.16+(Opts.flash?.08*Math.sin(t*.5):0);X.fillStyle='#ff6048';X.fillRect(0,Math.round(y-h/2),GW,h);X.globalAlpha=1;},
  dots(q,n,t){for(let i=0;i<n;i++){const k=(i+t*.06%1)/n,[x,y]=q(k);X.globalAlpha=.85*(1-Math.abs(k-.5)*.8);X.fillStyle='#12203a';X.fillRect(Math.round(x)-5,Math.round(y)-5,10,10);X.fillStyle='#ff7058';X.fillRect(Math.round(x)-3,Math.round(y)-3,6,6);}X.globalAlpha=1;},
  put(im,x,y,left,rot,s=2){X.save();X.translate(Math.round(x),Math.round(y));if(!left)X.scale(-1,1);if(rot)X.rotate(rot);X.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);X.restore();},
  /** Something that sticks out of the wall on its side */
  wall(im,side,y,x=0){X.save();if(side>0){X.translate(GW,0);X.scale(-1,1);}X.drawImage(im,x,Math.round(y),im.width*2,im.height*2);X.restore();},
};
const GUARD={w:64,h:44,make(d){return GUARDS.base(d,{y:0});},born(g,d){if(!g.mk){const hy=g.hy;Object.assign(g,this.make(d),hy?{hy}:null);}if(!g.y)g.y=g.hy;},back(){},draw(g,d,cam){const y=g.y-cam;if(y<-80||y>GH+80)return;GUARDS.put(this.pic(g.f),g.x+(g.shake||0),y,g.left);if(g.st==='tell')GUARDS.bang(g.x,y-46,g.t);},warm(){return[0,1,2,3].map(i=>()=>this.pic(i));}};
const guard=(id,o)=>{GUARDS[id]=Object.assign({},GUARD,o);const s=o.step;GUARDS[id].step=function(g,d){this.born(g,d);g.t++;if(g.cool>0)g.cool--;if(g.st==='gone')return;if(g.st==='tell'&&(d.hush||d.y<(g.near||110)-24)){GUARDS.on(g,d,'home');g.cool=60;}if(g===d.guard||!d.guard)d.glide=(d.glide||0)+((d.vy||0)-(d.glide||0))*.06;const n=d.chain.length;s.call(this,g,d);if(d.chain.length<n)g.had=true;};};

/** The stickleback. The father builds the nest, and guards it, and would take on a duck. He comes straight across, at the height where the last one hung. Roll up, or go on down: he can't turn */
guard('stickle',{pic:f=>DiveArt.stickle(f),tell:52,v:8.2,make(d){return GUARDS.base(d);},
  back(g,d,cam){const y=g.hy+40-cam;if(y<GH+60&&y>-90){const im=DiveArt.ledge(d.L),n=DiveArt.nest();GUARDS.wall(im,g.home,y);GUARDS.wall(n,g.home,y-34,26);}},
  step(g,d){const T=d.T,G_=GUARDS;
    if(g.st==='home'){g.x+=(g.left?-1:1)*(g.proud>0?.4:1);const[a,b]=g.home<0?[64,168]:[312,416];if(g.x<a)g.left=false;if(g.x>b)g.left=true;g.y+=(g.hy+Math.sin(g.t*.05)*9-g.y)*.08;g.f=g.t>>3&1;if(g.proud>0)g.proud--;if(Math.abs(T.y-g.y)<104&&G_.rule(g,d))G_.on(g,d,'tell');}
    else if(g.st==='tell'){g.left=g.home>0;g.f=2;if(g.t<24)g.y+=clamp(G_.aim(g,d)-g.y,-7,7)*.8;g.x+=(g.home<0?62:GW-62)*.08-g.x*.08;g.shake=g.t>20?Math.sin(g.t*1.6)*2:0;if(d.st!=='dive'||Math.abs(T.y-g.hy)>230&&g.t<24){g.shake=0;G_.on(g,d,'home');g.cool=40;}else if(g.t>=this.tell){G_.on(g,d,'rush');g.hit=false;Sfx('dash',{r:.8});}}
    else{g.shake=0;g.f=3;g.x+=(g.left?-1:1)*this.v*Math.min(1,.35+g.t*.09);if(g.t%2===0)d.puff(g.x+(g.left?50:-50),g.y+rnd(-14,14),1);const x=g.x+(g.left?-34:34);if(!g.hit&&G_.last(d,x,g.y,38,26)){g.hit=d.bump(x,g.y,38,26);}
      if(g.x<-90||g.x>GW+90){G_.on(g,d,'home');g.x=g.home<0?-70:GW+70;g.left=g.home>0;g.cool=g.hit?300:150;g.proud=g.hit?200:0;}}},
  draw(g,d,cam){const y=g.y-cam;if(y<-80||y>GH+80)return;if(g.st==='tell'&&g.t>16)GUARDS.band(y,52,g.t);GUARDS.put(this.pic(g.f),g.x+g.shake,y,g.left,g.proud>0&&g.st==='home'?Math.sin(g.t*.4)*.15:0);if(g.st==='tell')GUARDS.bang(g.x,y-46,g.t);}});

/** A newt. It doesn't chase anybody: too much trouble. But when something hangs around right in front of it for a while, it opens its mouth. Don't hang around */
const newt=ax=>({w:76,h:44,pic:f=>DiveArt.newt(f,ax),tell:54,make(d){return GUARDS.base(d,{hy:d.deep*rnd(.4,.6)});},
  back(g,d,cam){const y=g.hy+24-cam;if(y<GH+60&&y>-90)GUARDS.wall(DiveArt.ledge(d.L),g.home,y);},
  step(g,d){const T=d.T,G_=GUARDS,out=g.home<0?1:-1,at=g.home<0?84:GW-84;
    if(g.st==='home'){g.x+=(at+Math.sin(g.t*.013)*18-g.x)*.05;g.left=g.home>0;if(g.back_>0){g.back_--;g.left=!g.left;}g.y+=(g.hy-g.y)*.06;g.f=g.t%90<40?g.t>>3&1:0;const near=Math.abs(T.y-g.y)<84&&G_.rule(g,d);g.n=near?(g.n||0)+1:Math.max(0,(g.n||0)-2);if(g.n>26){g.n=0;G_.on(g,d,'tell');}}
    else if(g.st==='tell'){g.left=g.home>0;g.f=2;if(g.t<26)g.y+=clamp(T.y-g.y,-2.6,2.6);g.x+=out*.5;if(d.st!=='dive'||g.t<26&&Math.abs(T.y-g.y)>110){G_.on(g,d,'home');g.cool=50;}else if(g.t>=this.tell){G_.on(g,d,'rush');g.hit=false;Sfx('swing',{r:.7});}}
    else{g.f=g.t<20?3:g.t>>3&1;g.x+=g.t<16?out*8.6*(1-g.t/22):g.t<30?0:-out*3;const x=g.x+out*46;if(!g.hit&&g.t<20&&G_.last(d,x,g.y,40,19))g.hit=d.bump(x,g.y,40,19);if(g.t===30)g.back_=30;if(g.t>30)g.left=g.home<0;if(g.t>54){G_.on(g,d,'home');g.cool=g.hit?320:170;}}},
  draw(g,d,cam){const y=g.y-cam,s=g.home<0?1:-1;if(y<-80||y>GH+80)return;if(g.st==='tell'&&g.t>16)GUARDS.dots(k=>[g.x+s*(60+k*110),y],5,g.t);GUARDS.put(this.pic(g.f),g.x,y,g.left);if(g.st==='tell')GUARDS.bang(g.x,y-46,g.t);}});
guard('newt',newt(false));guard('axolotl',newt(true));

/** A crayfish. When it gets a fright it goes off backward, with its tail, and it doesn't look where. The dots show where */
guard('crayfish',{w:84,h:48,pic(f){return DiveArt.crayfish(f,DiveArt.now&&DiveArt.now.id==='neon');},tell:54,make(d){return GUARDS.base(d,{hy:d.deep*rnd(.46,.6)});},
  back(g,d,cam){const y=g.hy-16-cam;if(y<GH+90&&y>-120){GUARDS.wall(DiveArt.ledge(d.L),g.home,y+42);GUARDS.wall(DiveArt.den(d.L),g.home,y-36,-34);}},
  path(g,k){return[lerp(g.x0,g.home<0?GW+90:-90,k),g.y0-Math.sin(k*Math.PI*.8)*g.up];},
  step(g,d){const T=d.T,G_=GUARDS,at=g.home<0?108:GW-108;
    if(g.st==='home'){g.x+=(at+Math.sin(g.t*.02)*14-g.x)*.06;g.y+=(g.hy-g.y)*.1;g.left=g.home>0;g.f=g.t%100<60?g.t>>3&1:0;if(Math.abs(T.y-g.y)<120&&T.y<g.y+50&&G_.rule(g,d))G_.on(g,d,'tell');}
    else if(g.st==='tell'){g.f=2;g.left=g.t<20?g.home>0:g.home<0;if(g.t<=26){g.x0=g.x;g.y0=g.y;g.up=clamp(g.y-G_.aim(g,d),-50,150)/.94;}if(d.st!=='dive'||g.t<26&&Math.abs(T.y-g.y)>170){G_.on(g,d,'home');g.cool=40;}else if(g.t>=this.tell){G_.on(g,d,'rush');g.hit=false;Sfx('whoosh',{r:.9});}}
    else if(g.back_){g.f=g.t>>2&1;g.x+=g.home<0?1.6:-1.6;g.left=g.home>0;if(g.home<0?g.x>=at:g.x<=at){g.back_=false;G_.on(g,d,'home');g.cool=g.hit?260:120;}}
    else{g.f=3;const k=g.t/44;[g.x,g.y]=this.path(g,k);if(g.t%3===0)d.puff(g.x,g.y,2);if(!g.hit&&G_.last(d,g.x,g.y,44,20))g.hit=d.bump(g.x,g.y,44,20);if(k>=1){g.back_=true;g.x=g.home<0?-70:GW+70;g.y=g.hy;if(d.trouble===g)d.trouble=null;}}},
  draw(g,d,cam){const y=g.y-cam;if(g.st==='tell'&&g.t>14)GUARDS.dots(k=>{const[a,b]=this.path(g,.12+k*.7);return[a,b-cam];},8,g.t);if(y<-90||y>GH+90)return;GUARDS.put(this.pic(g.f),g.x,y,g.left,g.st==='rush'&&!g.back_?(g.home<0?-.3:.3):0);if(g.st==='tell')GUARDS.bang(g.x,y-48,g.t);}});

/** Tadpoles, a whole school class of them. They come through slowly, and nibble at everything. It tickles. Whoever hangs there while they pass lets go */
guard('tads',{w:24,h:14,pic:f=>DiveArt.tad(f&1),make(d){const g=GUARDS.base(d,{hy:d.deep*rnd(.4,.6)});g.x=g.side<0?-150:GW+150;g.left=g.side>0;g.all=[];for(let i=0;i<13;i++)g.all.push([rnd(-74,74),rnd(-26,26),rnd(6)]);g.cool=80;return g;},
  step(g,d){const G_=GUARDS;if(!g.all)Object.assign(g,{all:this.make(d).all});if(g.st==='home'){g.x=g.left?GW+150:-150;if(g.cool<=0&&Math.abs(d.T.y-g.hy)<200&&G_.rule(g,d)){g.y=clamp(G_.aim(g,d,1.6)-10,d.deep*.2,d.deep*.8);g.hy=g.aim=g.y;G_.on(g,d,'tell');}}
    else{const v=g.st==='tell'?1.5:g.gone?4:2;g.x+=(g.left?-1:1)*v;g.y+=Math.sin(g.t*.05)*.3;if(g.st==='tell'){if(g.t>=48){G_.on(g,d,'rush');g.hit=0;}}else if(!g.gone){const on=G_.last(d,g.x,g.y,70,26);g.hit=on?g.hit+1:Math.max(0,g.hit-1);if(on&&g.t%9===0){d.sv+=(chance(.5)?1:-1)*.02;Sfx('blip',{r:1.8,v:.3});}if(g.hit>16){d.bump(g.x,g.y,80,34);g.gone=true;}}
      if(g.left?g.x<-160:g.x>GW+160){G_.on(g,d,'home');g.left=!g.left;g.cool=g.gone?360:240;g.gone=false;}}},
  draw(g,d,cam){if(g.st==='home'||!g.all)return;const y=g.y-cam;if(y>-80&&y<GH+80)for(const[i,q]of g.all.entries()){const im=this.pic((g.t>>2)+i),x=g.x+q[0]+Math.sin(g.t*.06+q[2])*9,v=y+q[1]+Math.sin(g.t*.09+q[2]*2)*6;GUARDS.put(im,x,v,g.left,0,2);}if(g.st==='tell'){GUARDS.band(y,66,g.t);GUARDS.bang(g.left?GW-36:36,clamp(y,70,GH-40)-40,g.t);}},
  warm(){return[()=>DiveArt.tad(0),()=>DiveArt.tad(1)];}});

/** One tadpole. But you are as big as an ant. It doesn't want anything from you, it just doesn't look where it's going */
guard('bigtad',{w:92,h:52,pic:f=>DiveArt.bigtad(f),make(d){const g=GUARDS.base(d,{hy:d.deep*rnd(.4,.6),cool:80});g.x=g.side<0?-120:GW+120;g.left=g.side>0;return g;},
  step(g,d){const G_=GUARDS;if(g.st==='home'){g.x=g.left?GW+120:-120;if(g.cool<=0&&Math.abs(d.T.y-g.hy)<220&&G_.rule(g,d)){g.y=g.hy=g.aim=clamp(G_.aim(g,d,1.6),d.deep*.2,d.deep*.82);G_.on(g,d,'tell');Sfx('rumble',{v:.5});}}
    else if(g.st==='tell'){const x=g.left?GW-8:8;if(g.t%3===0)d.puff(x,g.y+rnd(-36,36),2);if(g.t>=50){G_.on(g,d,'rush');g.hit=false;}}
    else{g.x+=(g.left?-1:1)*(3.4+Math.sin(g.t*.16)*1.2);g.y+=Math.sin(g.t*.04)*.3;g.f=(g.t>>2&1)+(Math.abs(g.x-GW/2)<130?2:0);if(g.t%10===0)d.puff(g.x+(g.left?80:-80),g.y,1);if(!g.hit&&G_.last(d,g.x+(g.left?-30:30),g.y,56,40))g.hit=d.bump(g.x+(g.left?-30:30),g.y,56,40);if(g.left?g.x<-130:g.x>GW+130){G_.on(g,d,'home');g.left=!g.left;g.cool=300;}}},
  draw(g,d,cam){const y=g.y-cam;if(g.st==='home'||y<-90||y>GH+90)return;if(g.st==='tell'){GUARDS.band(y,84,g.t);GUARDS.bang(g.left?GW-36:36,y-20,g.t,54);}else GUARDS.put(this.pic(g.f),g.x,y,g.left,Math.sin(g.t*.12)*.05,2.4);}});

/** A swift lives in the air, and off everything that floats in it: little spiders on their threads, for one. First you see it far away */
guard('swift',{w:80,h:56,pic:f=>DiveArt.swift(f),make(d){return GUARDS.base(d,{cool:60,x:-200});},
  step(g,d){const G_=GUARDS;if(g.st==='home'){g.x=-200;if(g.cool<=0&&G_.rule(g,d)&&d.T.y>150&&d.T.y<d.deep-60){g.side=-g.side;G_.on(g,d,'tell');Sfx('swing',{r:1.9,v:.5});}}
    else if(g.st==='tell'){if(g.t<28)g.y=G_.aim(g,d,1.3)-4;g.far=g.t/56;if(g.t>=56){G_.on(g,d,'rush');g.hit=false;g.left=g.side>0;g.x=g.left?GW+90:-90;Sfx('whoosh',{r:1.3});}}
    else{g.x+=(g.left?-1:1)*12;const u=(g.x-GW/2)/300;g.by=g.y-u*u*70;g.f=g.t<8?3:g.t>>2&1?3:2;const x=g.x+(g.left?-30:30);if(!g.hit&&G_.last(d,x,g.by,36,28))g.hit=d.bump(x,g.by,36,28);if(g.x<-110||g.x>GW+110){G_.on(g,d,'home');g.cool=g.hit?320:200;}}},
  back(g,d,cam){if(g.st!=='tell')return;const k=g.far,y=g.y-cam-60+Math.sin(k*3.1)*50,x=g.side>0?lerp(-20,GW+30,k):lerp(GW+20,-30,k);X.globalAlpha=.5;GUARDS.put(this.pic(g.t>>2&1),x,y,g.side<0,0,.7);X.globalAlpha=1;},
  draw(g,d,cam){if(g.st==='home')return;const y=(g.st==='rush'?g.by:g.y)-cam;if(y<-140||y>GH+90)return;if(g.st==='tell'){if(g.t>14)GUARDS.dots(k=>[g.side>0?GW-k*GW:k*GW,y-Math.pow(k*2-1,2)*46],9,g.t);GUARDS.bang(g.side>0?GW-34:34,y-60,g.t);}else GUARDS.put(this.pic(g.f),g.x,y,g.left,(g.left?-1:1)*(g.x-GW/2)/300*.3);}});

/** An antlion at the edge of its funnel. It loads sand on its head, takes aim, and throws. That's how it brings down ants */
guard('flinger',{w:60,h:46,pic:f=>DiveArt.flinger(f),tell:52,make(d){return GUARDS.base(d,{hy:d.deep*rnd(.4,.62)});},
  back(g,d,cam){const y=g.hy+30-cam;if(y<GH+60&&y>-90)GUARDS.wall(DiveArt.ledge(d.L),g.home,y);},
  path(g,k){return[lerp(g.x,g.tx,k),lerp(g.y-50,g.ty,k)-Math.sin(k*Math.PI)*70];},
  step(g,d){const T=d.T,G_=GUARDS;g.x=g.home<0?74:GW-74;g.y=g.hy;g.left=g.home>0;
    if(g.st==='home'){g.f=g.t%110<20?g.t>>2&1:0;if(g.clod)g.clod=null;if(Math.abs(T.y-g.y)<150&&G_.rule(g,d))G_.on(g,d,'tell');}
    else if(g.st==='tell'){g.f=2;if(g.t<=24){g.tx=T.x;g.ty=G_.aim(g,d,1.3)-8;}if(g.t%6===0)d.puff(g.x,g.y-34,1);if(d.st!=='dive'||g.t<24&&Math.abs(T.y-g.y)>210){G_.on(g,d,'home');g.cool=40;}else if(g.t>=this.tell){G_.on(g,d,'rush');g.hit=false;Sfx('swing',{r:.9});}}
    else{g.f=g.t<14?3:0;const k=g.t/26;g.clod=k<1.12?this.path(g,k):null;if(g.clod){const[x,y]=g.clod;if(!g.hit&&k>.98&&k<1.05&&G_.last(d,x,y,30,24)){g.hit=d.bump(x,y,30,24);g.clod=null;d.puff(x,y,12);g.t=40;}}if(g.t>60){G_.on(g,d,'home');g.cool=g.hit?280:150;}}},
  draw(g,d,cam){const y=g.y-cam;if(y>-90&&y<GH+90){GUARDS.put(this.pic(g.f),g.x,y-8,g.left);if(g.st==='tell')GUARDS.bang(g.x,y-70,g.t);}if(g.st==='tell'&&g.t>14){GUARDS.dots(k=>{const[a,b]=this.path(g,k);return[a,b-cam];},7,g.t);X.strokeStyle='#ff7058';X.lineWidth=3;X.globalAlpha=.8;X.beginPath();X.arc(g.tx,g.ty-cam,24-Math.sin(g.t*.4)*3,0,7);X.stroke();X.globalAlpha=1;}if(g.st==='rush'&&g.clod)GUARDS.put(DiveArt.clod(),g.clod[0],g.clod[1]-cam,g.left,g.t*.3);},
  warm(){return[0,1,2,3].map(i=>()=>this.pic(i)).concat(()=>DiveArt.clod());}});

/** The robot that cleans the tank. It goes up and down the glass, it looks where it's dirty (that's you), and then it takes its time: its brush comes out slowly, and goes back in slowly */
guard('robot',{w:56,h:52,pic:f=>DiveArt.robot(f),make(d){return GUARDS.base(d,{hy:d.deep*.35});},
  step(g,d){const T=d.T,G_=GUARDS;g.x=g.home<0?46:GW-46;g.left=g.home>0;
    if(g.st==='home'){g.out=0;const lo=d.deep*.24,hi=d.deep*.8;if(g.dir===undefined)g.dir=1;g.y+=g.dir*1.1;if(g.y>hi)g.dir=-1;if(g.y<lo)g.dir=1;g.f=g.t>>2&1;if(Math.abs(T.y-g.y)<46&&G_.rule(g,d))G_.on(g,d,'tell');}
    else if(g.st==='tell'){g.f=2+(g.t>>2&1);if(g.t<24)g.y+=clamp(G_.aim(g,d,1.3)-g.y,-5,5);if(g.t%12===1)Sfx('blip',{r:.8,v:.4});if(d.st!=='dive'){G_.on(g,d,'home');}else if(g.t>=54){G_.on(g,d,'rush');g.hit=false;Sfx('reel',{r:.6});}}
    else{g.f=2+(g.t>>1&1);const far=GW/2+20;g.out+=g.t<48?4.4:g.t<70?0:-5;g.out=clamp(g.out,0,far-50);const x=g.home<0?g.x+30+g.out:g.x-30-g.out;if(g.t<72&&g.t%4===0)d.puff(x,g.y+rnd(-36,36),2);if(!g.hit&&g.t<72&&G_.last(d,x,g.y,30,42))g.hit=d.bump(x,g.y,30,42);if(g.t>70&&g.out<=0){G_.on(g,d,'home');g.cool=g.hit?300:190;}}},
  draw(g,d,cam){const y=g.y-cam,s=g.home<0?1:-1;if(y<-100||y>GH+100)return;if(g.st==='tell'){const k=clamp(g.t/14,0,1);X.globalAlpha=.24+(Opts.flash?.08*Math.sin(g.t*.5):0);X.fillStyle='#ff6858';X.beginPath();X.moveTo(g.x+s*10,y-6);X.lineTo(g.x+s*(20+240*k),y-44*k);X.lineTo(g.x+s*(20+240*k),y+44*k);X.fill();X.globalAlpha=1;}
    if(g.out>0){const x=g.x+s*(30+g.out);X.fillStyle='#12203a';X.fillRect(Math.min(g.x,x),Math.round(y-6),Math.abs(x-g.x),12);X.fillStyle='#a8b8c8';X.fillRect(Math.min(g.x,x),Math.round(y-4),Math.abs(x-g.x),8);X.fillStyle='#e8f0f4';X.fillRect(Math.min(g.x,x),Math.round(y-4),Math.abs(x-g.x),2);const im=DiveArt.brush(g.t>>1&1);X.save();X.translate(Math.round(x),Math.round(y));X.scale(-s,1);X.drawImage(im,-34,-46,52,92);X.restore();}
    GUARDS.put(this.pic(g.f),g.x,y,g.left);if(g.st==='tell')GUARDS.bang(g.x,y-54,g.t);},
  warm(){return[0,1,2,3].map(i=>()=>this.pic(i)).concat(()=>DiveArt.brush(0),()=>DiveArt.brush(1));}});

/** Something falls into the water, and flutters down, left and right and left. A penny in a wishing well does that, and so does a leaf. You see where it's going to be */
const falling=(art,v,wide,rx,ry)=>({w:30,h:30,pic:f=>DiveArt[art](f*2),make(d){return GUARDS.base(d,{cool:70,x:-200});},
  path(g,y){return GW/2+g.side*Math.sin((y-g.cy)/g.w)*wide*clamp(y/70,0,1);},
  step(g,d){const G_=GUARDS;if(g.st==='home'){g.x=-200;if(g.cool<=0&&G_.rule(g,d)&&d.T.y>190){g.side=chance(.5)?1:-1;g.w=52;g.cy=G_.aim(g,d,1.5);g.y=Math.max(-20,Math.min(g.cy-v*56-60,d.y-150));g.y0=g.y;G_.on(g,d,'tell');Sfx(art==='penny'?'coin':'drip',{r:.8});if(g.y<0)d.ringAt(this.path(g,0));}}
    else{g.y+=v;g.x=this.path(g,g.y);if(g.st==='tell'&&g.t>=46)g.st='rush';if(!g.hit&&g.st==='rush'&&Math.abs(g.y-g.cy)<44&&G_.last(d,g.x,g.y,rx,ry)){g.hit=d.bump(g.x,g.y,rx,ry);if(g.hit)g.side=-g.side*.4;}if(g.y>d.deep-14||g.y>g.cy+300){if(g.y>d.deep-20)Sfx(art==='penny'?'clang':'thud',{r:1.4,v:.3});G_.on(g,d,'home');g.cool=g.hit?280:200;g.hit=false;}}},
  draw(g,d,cam){if(g.st==='home')return;const y=g.y-cam;if(g.t<150&&!g.hit)GUARDS.dots(k=>{const q=g.y+30+k*230;return[this.path(g,q),q-cam];},9,-g.t);if(y>-50&&y<GH+50)GUARDS.put(DiveArt[art](g.t>>2&7),g.x,y,true,Math.cos((g.y-g.cy)/g.w)*.5*g.side,art==='penny'?1.8:2);if(g.st==='tell')GUARDS.bang(clamp(g.x+44,30,GW-30),clamp(y,70,GH),g.t);},
  warm(){return[0,1,2,3,4,5,6,7].map(i=>()=>DiveArt[art](i));}});
guard('coin',falling('penny',3.5,96,34,30));guard('leaf',falling('bit',2.6,104,42,28));

/** A duck. Mostly you see its feet. Now and then it tips over, and then you see the other end, and its neck is longer than you'd think. It stays on its side, and only takes what comes close to its bill */
guard('duck',{w:46,h:44,pic:f=>DiveArt.head(Math.min(2,f)),make(d){const x=GW/2+rint(150,168);return{mk:true,st:'home',x,y:0,hy:0,side:1,home:1,t:rint(0,99),k:0,f:0,cool:60,left:true,near:78,mx:x-44,my:150};},
  step(g,d){const G_=GUARDS,T=d.T;g.x+=Math.sin(g.t*.017)*.2;g.k=clamp(g.k+(g.st==='home'?-.05:.045),0,1);
    if(g.st==='home'){g.f=0;if(g.fed>0){g.fed--;g.f=2;}if(!(g.cool>0)&&T.y>120&&T.y<300&&G_.rule(g,d)){G_.on(g,d,'tell');Sfx('drip',{r:.7});}}
    else if(g.st==='tell'){g.f=g.t>30?1:0;if(g.t<28)g.my=clamp(G_.aim(g,d),110,290);g.mx+=(GW/2+104-g.mx)*.2;if(d.st!=='dive'){G_.on(g,d,'home');g.cool=40;}else if(g.t>=56){G_.on(g,d,'rush');g.hit=false;}}
    else{g.f=g.t<12?1:2;g.mx=GW/2+104-Math.sin(clamp(g.t/18,0,1)*Math.PI)*58;if(!g.hit&&g.t<16&&G_.last(d,g.mx-34,g.my,26,20)){g.hit=d.bump(g.mx-34,g.my,26,20);if(g.hit)Sfx('honk',{r:1.5});}if(g.t>20){G_.on(g,d,'home');g.cool=g.hit?300:190;g.fed=g.hit?60:0;}}},
  draw(g,d,cam){const y=-cam;if(y<-330)return;const A=DiveArt,L=d.L,w=L.id==='safari'?['#a8a8a4','#ecece8']:['#12301c','#208860'];
    if(g.st==='gone'){g.g=(g.g||0)+1;const k=g.g;if(k<90){const im=A.back_(1,L);X.save();X.translate(Math.round(g.x+k*4.4),Math.round(y-70-k*k*.05-k*2.2));X.scale(-1,1);X.rotate(.32+Math.sin(k*.9)*.08);X.drawImage(im,-112,-60,224,120);X.restore();}return;}
    const bob=Math.round(Math.sin(g.t*.06)*3),ft=Math.sin(g.t*(g.k>.2?.5:.12))>0?1:0;if(y>0)X.drawImage(A.back_(g.k>.1?0:1,L),Math.round(g.x-112),y-118+bob,224,120);for(const[x,q]of[[-22,ft],[20,1-ft]])X.drawImage(A.foot(q),Math.round(g.x+x),y+58+bob,48,48);X.drawImage(A.duck(L),Math.round(g.x-104),y-2+bob,208,92);
    if(g.k>0){const hx=lerp(g.x-40,g.mx,g.k),hy=y+lerp(-60,g.my,ease.inOut(g.k)),im=A.head(g.f,L);X.save();X.beginPath();X.rect(0,y-2,GW,GH+400);X.clip();for(const[c,z]of[[w[0],34],[w[1],27]]){X.strokeStyle=c;X.lineWidth=z;X.lineCap='round';X.beginPath();X.moveTo(g.x-30,y+20);X.quadraticCurveTo(g.x+18,(y+hy)/2,hx+14,hy+4);X.stroke();}X.drawImage(im,Math.round(hx-46),Math.round(hy-34),92,88);X.restore();if(g.st==='tell'){GUARDS.bang(hx+34,hy-34,g.t);}}},
  warm(L){return[()=>DiveArt.duck(L),()=>DiveArt.back_(0,L),()=>DiveArt.back_(1,L),()=>DiveArt.foot(0),()=>DiveArt.foot(1),()=>DiveArt.head(0,L),()=>DiveArt.head(1,L),()=>DiveArt.head(2,L)];}});

/** A pigeon at the edge of the fountain. It has no teeth to bite off a piece of bun, so it shakes the bun until there are pieces. They land in the water. The last one on your chain likes bun, too, and lets go when one sinks along right in front of it. Here only up helps */
guard('pigeon',{w:72,h:64,pic:f=>DiveArt.pigeon(f),make(d){return{mk:true,st:'home',x:GW-76,y:0,hy:0,side:1,home:1,t:rint(0,99),f:0,cool:90,left:true,bits:[]};},
  step(g,d){const G_=GUARDS;if(!g.bits)g.bits=[];
    if(g.st==='home'){g.f=g.t%70<20?1:0;if(!(g.cool>0)&&d.T.y>150&&G_.rule(g,d)){G_.on(g,d,'tell');Sfx('blip',{r:.6});}}
    else if(g.st==='tell'){g.f=2+(g.t>>2&1);if(g.t===30||g.t===38||g.t===46){const n=g.bits.length;g.bits.push({x:GW/2+[62,-58,96][n%3]+rnd(-8,8),y:Math.max(-6,d.cam-20-n*30),k:n&1,a:rnd(6)});Sfx('drip',{r:1.2,v:.5});d.ringAt(g.bits[n].x);}if(g.t>=54){G_.on(g,d,'rush');g.n=0;}}
    else{g.f=0;const c=d.chain[d.chain.length-1];let on=false;for(const q of g.bits){q.y+=2.1;q.x+=Math.sin(q.y*.03+q.a)*.9;if(c&&d.st==='dive'&&Math.abs(q.y-c.ty)<30&&Math.abs(q.x-c.tx)<96)on=q;}g.n=on?g.n+1:Math.max(0,g.n-1);g.eye=on;if(g.n>13&&!g.had&&d.chain.length>1){d.bump(c.tx,c.ty,50,40);on.y=9999;g.n=0;for(const q of g.bits)q.done=true;}g.bits=g.bits.filter(q=>q.y<d.deep-20&&q.y<d.cam+GH+120);if(!g.bits.length){G_.on(g,d,'home');g.cool=240;}}},
  draw(g,d,cam){const y=-cam;if(y>-20){const s=DiveArt.sill(d.L);X.drawImage(s,GW-148,Math.round(y-22),148,44);GUARDS.put(this.pic(g.f),g.x,y-80+(g.f===1?2:0),true);}if(g.st==='tell')GUARDS.bang(GW-150,Math.max(60,y-90),g.t);for(const q of g.bits||[]){const v=q.y-cam;if(v>-30&&v<GH+30){GUARDS.put(DiveArt.crumbs(q.k),q.x,v,true,q.y*.02,2);if(g.st==='tell'||g.t<60)GUARDS.dots(k=>[q.x+Math.sin((q.y+k*150)*.03+q.a)*20,v+20+k*150],5,-g.t);}}
    if(g.eye){const c=d.chain[d.chain.length-1];if(c)GUARDS.bang(c.tx+30,c.ty-cam,g.n,34);}},
  warm(L){return[0,1,2,3].map(i=>()=>this.pic(i)).concat(()=>DiveArt.crumbs(0),()=>DiveArt.crumbs(1),()=>DiveArt.sill(L));}});
