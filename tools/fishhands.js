'use strict';
// Hands for tools/fishing.js, and the pull without a screen: node tools/fishhands.js [n] [derby] [soft] [miss=1] plays Pull.step() of js/world/fishfight.js, n times for each size and way.
// What a hand knows is a few frames old, it sees some bolts coming and misses others, it leans the wrong way now and then, and its speed wobbles.
const fs=require('fs'),path=require('path'),vm=require('vm');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),rint=(a,b)=>Math.floor(rnd(a,b+1)),chance=p=>Math.random()<p;
/** r: frames to react · v: turns a second · slip: slips in a second · dull: how often a reaction takes nearly twice as long · tell: how often it sees a bolt coming · side: how often it leans the right way · ease: how tight before it eases off · low: how loose before it speeds up again · wob: how unsteady · A: how often it uses a heave · aim: how tight it holds a stuck one */
const HANDS={
  beginner:{r:21,v:1.5,slip:.2,dull:.25,tell:.2,side:.45,ease:.98,low:.7,wob:.22,A:.2,aim:.8},
  normal:{r:15,v:2.5,slip:.08,dull:.14,tell:.55,side:.8,ease:.92,low:.75,wob:.17,A:.6,aim:.78},
  good:{r:11,v:3.5,slip:.03,dull:.07,tell:.85,side:.95,ease:.92,low:.8,wob:.11,A:.92,aim:.76},
  stops:{r:18,v:2,slip:.08,dull:.15,tell:.4,side:0,ease:.94,low:.72,wob:.18,A:0,aim:.8},   // stops at every bolt, but never leans and never presses A
  // these shouldn't get far
  mad:{r:11,v:4,wob:.08,never:true},steady:{r:15,v:1.5,wob:.1,never:true},mash:{r:15,v:0,wob:0,never:true,mash:true},nothing:{r:15,v:0,wob:0,never:true},lean:{r:15,v:0,wob:0,never:true,lean:0},
  // with "Timing hits" off
  rest:{r:15,v:1.2,wob:0,never:true},
};
const gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return(u-3)*1.41;},react=B=>Math.max(8,Math.round(B.r*Math.exp(gauss()*.24)*(chance(B.dull||0)?1.8:1)));
/** One player with one bug: hand(B)(f) gives {v, lean (0 to 3 as f.dir, or -1), A} for this frame. */
function hand(B){const H=[];let v=0,wob=0,slip=0,cur='',seen=0,delay=B.r,plan={},lastA=-99,cap=B.v;
  return f=>{const stage=f.mode==='run'?'run'+f.bolts+'.'+f.leg:f.mode==='tell'?'tell'+f.i:f.mode==='flop'?'flop'+f.flops:f.mode;H.push({mode:f.mode,s:f.s});
    if(stage!==cur){cur=stage;seen=0;delay=react(B);if((f.way==='row'||f.way==='circle')&&f.leg>0)delay=Math.round(delay*.6);plan={note:chance(B.tell||0),right:chance(B.side||0),A:chance(B.A||0)};}else seen++;
    const h=H[Math.max(0,H.length-1-B.r)],mode=seen>=delay?f.mode:H[Math.max(0,H.length-1-delay)].mode;let want=B.v,lean=-1,A=false;
    if(B.never){if(B.mash)A=f.t%10===0;if(B.lean!==undefined)lean=B.lean;}
    else{if(h.mode==='rest'||h.mode==='tell'){if(h.s>=1)cap=Math.max(.7,cap*.95);else if(h.s>=B.ease)cap=Math.max(.7,cap*.985);else if(h.s<B.low)cap=Math.min(B.v,cap*1.012+.004);}want=cap;
      if(mode==='tell'&&plan.note&&f.mode==='tell')want=Math.min(want,.7);
      if(mode==='run'){want=0;if(f.mode==='run'&&seen>=delay+8&&plan.right)lean=(f.dir+2)%4;}
      if(mode==='flop'){want=B.v*1.15;if(plan.A&&f.mode==='flop'&&f.hot&&seen>=delay+3)A=true;}
      if(mode==='stuck'){want=h.s>=B.aim-.05?0:Math.min(B.v,2.2);if(plan.A&&h.s>=.72&&h.s<1&&f.t-lastA>B.r+10&&f.mode==='stuck')A=true;}
      if(slip>0){slip--;want*=.15;}else if(chance((B.slip||0)/60))slip=rint(14,34);}
    if(A)lastA=f.t;wob+=-wob*.03+rnd(-1,1)*B.wob*.24;v+=clamp((want*(1+wob)-v)*.7,-2,1.2);return{v:Math.max(0,v),lean:v<.6?lean:-1,A};};}
/** The Pull of the game, by itself */
function load(){const c={Math,console,clamp,rnd,rint,chance,Fish:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/world/fishfight.js'),'utf8')+'\n;this.Pull=Pull;this.WAYS=WAYS;',c);return c;}
/** What the reel makes of a thumb, without a thumb: like Input.crank (js/core/input.js), which pays every turn out over a few frames and swallows half a turn while a thumb that has stopped goes over to the other side. reel(q, f, B) → {v, lean} */
function reel(){let owe=0,still=0,ease=0,over=0,was=false;return(q,f,B)=>{let k=q.v>.3||B.never?q.v/60:0;const lean=q.lean>=0;if(lean&&!was)over=6;was=lean;if(over>0){over--;k+=.066;}if(f.mode!=='run')ease=0;else if(still>1){owe=0;if(still>3)ease=.5;}const e=Math.min(k,ease);ease-=e;k-=e;still=k>.004?0:still+1;owe=Math.min(.27,owe+k);const p=Math.min(4/60,owe*.25);owe-=p;return{v:p*60,lean:p*60<.6?q.lean:-1};};}
/** {r: up, snap, eaten or never, t, f, late} */
function fight(Pull,way,size,B,o={}){const late=B.never?rint(0,1):(d=>d<=Pull.K.quick?0:Math.min(3,1+Math.floor((d-Pull.K.quick)/Pull.K.bite)))(react(B)+3),f=Pull.start(way,size,Object.assign({late},o)),h=hand(B),R=reel();while(f.t<5400){const q=h(f),c=R(q,f,B),r=Pull.step(f,c.v,c.lean,q.A);if(r)return{r,t:f.t,f,late};}return{r:'never',t:f.t,f,late};}
/** n of each: {size: {way: {up, t}, all, sec, st3, snap, eat}} */
function table(Pull,WAYS,name,n,o={}){const R={};for(const size of o.derby?['small','mid','large']:['small','mid','large','giant']){const A=R[size]={ways:{},n:0,up:0,t:0,st3:0,snap:0,eat:0};for(const way in WAYS){const w=A.ways[way]={up:0,t:0};for(let i=0;i<n;i++){const q=fight(Pull,way,size,HANDS[name],o);A.n++;if(q.r==='up'){w.up++;w.t+=q.t;A.up++;A.t+=q.t;if(!q.late&&q.f.threads>1)A.st3++;}else if(q.r==='snap')A.snap++;else A.eat++;}w.pc=w.up/n*100;w.sec=w.up?w.t/w.up/60:0;}A.pc=A.up/A.n*100;A.sec=A.up?A.t/A.up/60:0;A.stars=A.up?A.st3/A.up*100:0;}return R;}
/** The same hands for a page: tools/fishing.js runs this there, next to the game's own clamp, rnd and chance */
const src=`(()=>{const HANDS=${JSON.stringify(HANDS)},gauss=${gauss},react=${react};${hand};return{HANDS,hand};})()`;
module.exports={HANDS,hand,load,fight,table,src};
if(require.main===module){const a=process.argv.slice(2),n=+a.find(x=>/^\d+$/.test(x))||300,o={derby:a.includes('derby'),soft:a.includes('soft'),miss:+(a.find(x=>x.startsWith('miss='))||'=0').split('=')[1]},{Pull,WAYS}=load();
  for(const b in HANDS){console.log('\n'+b);const R=table(Pull,WAYS,b,n,o);for(const s in R){const q=R[s];console.log('  '+s.padEnd(6)+Object.keys(q.ways).map(w=>`${w} ${String(Math.round(q.ways[w].pc)).padStart(3)}% ${q.ways[w].sec.toFixed(1).padStart(4)}s`).join('  ')+`  | all ${Math.round(q.pc)}% ${q.sec.toFixed(1)}s, three stars ${Math.round(q.stars)}%, snapped ${Math.round(q.snap/q.n*100)}%, eaten ${Math.round(q.eat/q.n*100)}%`);}}}
