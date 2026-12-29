'use strict';
// ─────────────────────────────────────────────────────────────
// divelife.js — who lives how, down there (js/world/dive.js). All of it is what they really do.
//   LIVES.diver={at:[.25,.9],go:3.4,live:'fetch',…}    one kind of bug
//     at      where it lives: 0 the surface, 1 the bottom        see     how far it notices a crumb, to the side and up or down
//     go      how fast it comes for one, pixels a frame          need    how many frames the crumb has to stay near before it dares
//     live    how it spends its day (LIVE)                       n       how many of them come together
//   A kind that isn't in here lives the way it swims (FIGHTS): everything in every water works from the start.
//   GUARDS     who doesn't want you down there. One rule for all: whatever touches your last one shakes it off
// Everybody has b.x, b.y, b.left and b.t (its own frames). T is where the next one would hold on: {x,y}.
// ─────────────────────────────────────────────────────────────
/** Where a bug holds on and where the next one holds on to it, on its 64×64 picture (it faces left): [x, y of its claws, x, y of its end] */
const HOLD={strider:[6,40,57,38],backswim:[10,42,60,42],boatman:[10,40,58,44],glassworm:[6,40,58,38],caddis:[8,46,54,16],larva:[8,44,54,18],whirligig:[8,44,57,40],mosquito:[10,50,48,12],waterscorpion:[8,50,56,12],waterbug:[8,50,57,46],diver:[8,48,54,14],bellspider:[8,50,58,36],hellgrammite:[8,26,58,40],raft:[10,50,58,40],isopod:[8,48,58,44],waterflea:[14,30,54,54],rattail:[8,46,52,42],tardigrade:[8,40,58,44],fairyshrimp:[8,44,58,40],mayfly:[8,40,58,30]};
const LIVES={
  strider:{at:[0,0],live:'skate',see:[150,46],go:3.6},                      // stands on the water. You meet it at the very beginning, and at the very end
  whirligig:{at:[.03,.16],live:'spin',see:[110,54],go:3.2},                 // round and round, and never straight at anything
  mosquito:{at:[.03,.2],live:'hang',see:[80,60],go:2.1,n:2},                // hangs from the surface by its snorkel, wriggles off when something comes by
  backswim:{at:[.05,.34],live:'row',see:[125,50],go:2.9,flip:true},         // on its back, always
  waterflea:{at:[.08,.6],live:'hop',see:[80,60],go:2.2,n:2},                // hop, and sink. Hop, and sink
  boatman:{at:[.12,.55],live:'row',see:[125,48],go:2.8},
  raft:{at:[.08,.42],live:'climb',see:[150,34],go:4.6,need:16},             // runs up and down a stem, keeps level with you, and jumps
  waterscorpion:{at:[.2,.6],live:'leaf',see:[112,40],go:4.4,need:26},       // a dead leaf. Until something has been hanging right in front of it for a while
  glassworm:{at:[.24,.7],live:'float',see:[105,46],go:3.4,ghost:true},      // you can see right through it
  bellspider:{at:[.28,.66],live:'home',see:[118,56],go:2.7,need:18},        // comes out of its bubble on a thread
  diver:{at:[.22,.88],live:'fetch',see:[140,62],go:3.7},                    // up for a bubble of air, down with it, up for a bubble of air
  larva:{at:[.4,.94],live:'jet',see:[190,40],go:7,need:12},                 // sits, aims, and shoots straight across. Be there when it comes by
  waterbug:{at:[.56,.96],live:'lurk',see:[120,76],go:1.9},                  // big, slow, and very interested. Wait for it
  hellgrammite:{at:[.95,1],live:'walk',see:[170,70],go:1.5},
  caddis:{at:[.97,1],live:'walk',see:[190,70],go:1.3},                      // the whole house comes along
  rattail:{at:[1,1],live:'snorkel',see:[120,60],go:1.2},                    // its snorkel goes all the way up
  isopod:{at:[.97,1],live:'walk',see:[190,80],go:1.4},
  tardigrade:{at:[.3,1],live:'float',see:[90,60],go:1.2},
  fairyshrimp:{at:[.05,.7],live:'row',see:[125,50],go:2.6,flip:true},
  mayfly:{at:[.1,.6],live:'row',see:[120,50],go:2.6},
};
const LIFE_WAY={circle:'spin',dive:'fetch',jet:'jet',sleep:'leaf',row:'row',heavy:'walk'};
const lifeOf=id=>LIVES[id]||(LIVES[id]={at:Fish.way(id).way==='heavy'?[.8,1]:[.1,.9],live:LIFE_WAY[Fish.way(id).way]||'row',see:[125,50],go:2.7});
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
  walk(b,d){b.y=d.floorAt(b.x)-19*b.s;if(b.t%90<56){b.x+=(b.left?-1:1)*.4;b.fr=b.t>>3&1;}this.turn(b,d,80);},
  snorkel(b,d){b.y=d.floorAt(b.x)-14*b.s;b.x=b.hx+Math.sin(b.t*.01)*8;b.left=b.x>GW/2;b.fr=b.t>>5&1;},
};

/** Somebody at home in the middle of the water. He sees you, he puffs himself up, and then he comes straight across, at the height where you were. Roll up, or stay above: he can't turn */
const GUARDS={
  stickle:{w:64,h:44,s:2,pic:f=>DiveArt.stickle(f),tell:30,v:8.4,step(g,d){const T=d.T,k=this;g.t++;const calm=!Opts.timing;
    if(g.st==='home'){g.x+=(g.left?-1:1)*(g.proud>0?.4:1);const[a,b]=g.side<0?[64,176]:[304,416];if(g.x<a)g.left=false;if(g.x>b)g.left=true;g.y+=(g.hy+Math.sin(g.t*.05)*9-g.y)*.08;g.f=g.t>>3&1;if(g.proud>0)g.proud--;if(g.cool>0)g.cool--;
      if(d.st==='dive'&&!g.cool&&d.t>40&&d.chain.length>1&&Math.abs(T.y-g.y)<104){g.st='tell';g.t=0;Sfx('deny',{r:1.3});d.guardSaw=true;}}
    else if(g.st==='tell'){g.left=g.side>0;g.f=2;g.y+=clamp(T.y-g.y,-4,4)*(g.t<20?.8:0);g.x+=g.left?.8:-.8;g.shake=g.t>12?Math.sin(g.t*1.6)*2:0;if(Math.abs(T.y-g.hy)>190||d.st!=='dive'){g.st='home';g.cool=30;}else if(g.t>=k.tell){if(calm){g.st='home';g.cool=200;}else{g.st='rush';g.t=0;g.hit=false;Sfx('dash',{r:.8});}}}
    else if(g.st==='rush'){g.shake=0;g.f=3;g.x+=(g.left?-1:1)*k.v*Math.min(1,.35+g.t*.09);if(g.t%2===0)d.puff(g.x+(g.left?50:-50),g.y+rnd(-14,14),1);if(!g.hit&&d.bump(g.x+(g.left?-34:34),g.y,38,30)){g.hit=true;}
      if(g.x<-90||g.x>GW+90){g.st='home';g.x=g.side<0?-70:GW+70;g.left=g.side>0;g.cool=g.hit?300:130;g.proud=g.hit?200:0;}}}},
};
