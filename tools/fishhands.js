'use strict';
// Hands for tools/fishing.js, and the pull without a screen: node tools/fishhands.js [n] [derby] [soft] [miss=1] [ev=3] [keys] [taps] [who=normal+good] plays Pull.step() of js/world/fishfight.js, n times for each size and way,
// with a thumb on a pad that isn't there and the real reel (Input.crank in js/core/input.js) in between. ev: a slow screen, which tells where the thumb is only every so many frames. keys, taps: the arrow keys, or the arms of the pad one after the other.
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
/** The Pull and the reel of the game (Input.crank), by themselves: no page, no picture */
function load(){const L=()=>{},c={Math,console,clamp,rnd,rint,chance,parseFloat,DIRS:{up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},DIRN:['up','down','left','right'],OPP:{up:'down',down:'up',left:'right',right:'left'},GW:480,GH:432,SCREEN:{style:{width:'390px'}},window:{addEventListener:L},document:{addEventListener:L},navigator:{},performance:{now:()=>0},Opts:{},Fish:{over:()=>false},Touch:{at:null}};
  // the order of the four sides is the one of the game (core/util.js), because the arrows go around by it
  const u=/const DIRS=\{[^;]*;/.exec(fs.readFileSync(path.join(__dirname,'../js/core/util.js'),'utf8'));vm.createContext(c);if(u)c.DIRN=Object.keys(vm.runInContext('('+/\{.*?\}/.exec(u[0])[0]+')',c));
  for(const f of['core/input.js','world/fishfight.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+f),'utf8')+'\n;this.Input=typeof Input!=="undefined"?Input:null;this.Pull=typeof Pull!=="undefined"?Pull:null;this.WAYS=typeof WAYS!=="undefined"?WAYS:null;',c);return c;}
/** A thumb on the pad. It draws circles somewhere near the middle, or goes over to one side. ev: how many frames the screen takes from one word about it to the next */
function thumb(C,ev=1){const T=C.Touch,r=rnd(.3,.42),ox=rnd(-.2,.2),oy=rnd(-.2,.2),J=()=>rnd(-.004,.004);let a=rnd(0,6.28),x=ox+Math.cos(a)*r,y=oy+Math.sin(a)*r,n=1,t=0;const go=(u,v,m)=>{const d=Math.hypot(u-x,v-y),k=Math.min(1,m/Math.max(d,1e-6));x+=(u-x)*k;y+=(v-y)*k;};T.at={x,y,n};
  return{a:()=>a,wind(v){a+=v/60*Math.PI*2;go(ox+Math.cos(a)*r,oy+Math.sin(a)*r,.3);},lean(i){a=i*Math.PI/2;go(ox*.3+Math.cos(a)*.6,oy*.3+Math.sin(a)*.6,.13);},lift(){T.at=null;},land(b){n++;t=0;a=b;x=ox+Math.cos(a)*r;y=oy+Math.sin(a)*r;T.at={x,y,n};C.Input.crank.land(x,y);},tap(i){n++;a=i*Math.PI/2;x=Math.cos(a)*.65;y=Math.sin(a)*.65;T.at={x,y,n};C.Input.crank.land(x,y);},up(){if(T.at)C.Input.crank.lift(x,y);T.at=null;},tick(){if(T.at&&t++%ev===0)T.at={x:x+J(),y:y+J(),n};}};}
/** One pull with the reel of the game between the hands and the string. play(f, t, H) moves the thumb H and returns true for a press of A. {r: up, snap, eaten or never, t, f, late} */
function pull(C,way,size,o,play){const{Pull,Input}=C,K=Input.crank;K.drop();if(K.on)K.free();C.Touch.at=null;K.grab();K.usual=1;const f=Pull.start(way,size,o),n={f,d:'up',o:{}},H=thumb(C,o.ev);let r='';while(!r&&f.t<5400){K.line=true;const A=play(f,f.t,H);H.tick();const q=Pull.hand(n,false,K.read());r=Pull.step(f,q.v,q.right?(f.dir+2)%4:-1,!!A);}C.Touch.at=null;return{r:r||'never',t:f.t,f,late:o.late||0};}
/** Somebody who presses instead of drawing circles: the arrow keys (dev 'keys') or the arms of the pad ('taps'), one after the other, seven a second at most; and the one to lean to is kept down */
function presser(C,H,keys){const K=C.Input.crank,D=C.Pull.SIDE;let k=rint(0,3),left=0,down=-1;const off=()=>{if(down<0)return;if(keys)K.up(D[down]);else H.up();down=-1;},on=i=>{off();down=i;if(keys)K.key(D[i]);else H.tap(i);};if(!keys)H.lift();else C.Touch.at=null;
  return{wind(v){left--;if(left<=0){left=Math.max(8,Math.round(60*K.STEP/Math.max(.4,v)*rnd(.9,1.1)));k=(k+1)%4;on(k);}else if(left<4)off();},lean(i){if(down!==i){on(i);k=i;}left=0;},rest(){off();left=0;}};}
function fight(C,way,size,B,o={}){const K=C.Pull.K,late=B.never?rint(0,1):(d=>d<=K.quick?0:Math.min(3,1+Math.floor((d-K.quick)/K.bite)))(react(B)+3),h=hand(B);let P=null;
  return pull(C,way,size,Object.assign({late},o),(f,t,H)=>{const q=h(f);if(o.dev&&!P)P=presser(C,H,o.dev==='keys');const M=P||H;if(q.v>.3||B.never&&B.v)M.wind(q.v);else if(q.lean>=0)M.lean(q.lean);else if(P)P.rest();else if(B.never)H.lift();return q.A;});}
/** Somebody who doesn't look at the picture at all, with the same thing over and over. strokes: `arc` turns in `time` frames, then `gap` frames of nothing, lift: with the thumb up in between · tap: one arm of the pad after the other, every so many frames · v: around and around · A: a press every so many frames */
const BLIND={'long strokes':{arc:.75,time:14,gap:8},'long strokes, A':{arc:.75,time:14,gap:8,A:9},'short strokes, A':{arc:.5,time:10,gap:8,A:9},'flicks':{arc:.75,time:14,gap:10,lift:true},'flicks, A':{arc:.75,time:14,gap:10,lift:true,A:9},'around, A':{v:2.5,A:9},'taps on the arms':{tap:14},'taps on the arms, A':{tap:9,A:9}};
function blind(C,way,size,Q,o={}){const j=x=>Math.max(1,Math.round(x*rnd(.82,1.18)));let on=false,left=0,da=0,nA=rint(1,Q.A||1),k=rint(0,3);
  return pull(C,way,size,Object.assign({late:0},o),(f,t,H)=>{if(Q.v)H.wind(Q.v*rnd(.9,1.1));else if(Q.tap){if(--left<=0){left=j(Q.tap);H.tap(k++%4);}else if(left<=Q.tap*.35)H.up();}
    else{if(left<=0){on=!on;left=j(on?Q.time:Q.gap);if(on){da=Q.arc*rnd(.85,1.15)/left*60;if(Q.lift)H.land(3+rnd(-.3,.3));}else if(Q.lift)H.up();}left--;if(on)H.wind(da);}
    if(Q.A&&--nA<=0){nA=j(Q.A);return true;}return false;});}
/** n of each: {size: {way: {up, t}, all, sec, st3, snap, eat}}. who: one of HANDS, or one of BLIND */
function table(C,who,n,o={}){const R={};for(const size of o.derby?['small','mid','large']:['small','mid','large','giant']){const A=R[size]={ways:{},n:0,up:0,t:0,st3:0,snap:0,eat:0,threads:0};for(const way in C.WAYS){const w=A.ways[way]={up:0,t:0};for(let i=0;i<n;i++){const q=BLIND[who]?blind(C,way,size,BLIND[who],o):fight(C,way,size,HANDS[who],o);A.n++;if(q.r==='up'){w.up++;w.t+=q.t;A.up++;A.t+=q.t;A.threads+=3-q.f.threads;if(C.Pull.stars(q.f,!q.late)===3)A.st3++;}else if(q.r==='snap')A.snap++;else A.eat++;}w.pc=w.up/n*100;w.sec=w.up?w.t/w.up/60:0;}A.pc=A.up/A.n*100;A.sec=A.up?A.t/A.up/60:0;A.stars=A.up?A.st3/A.up*100:0;}return R;}
/** The same hands for a page: tools/fishing.js runs this there, next to the game's own clamp, rnd and chance */
const src=`(()=>{const HANDS=${JSON.stringify(HANDS)},gauss=${gauss},react=${react};${hand};return{HANDS,hand};})()`;
module.exports={HANDS,BLIND,hand,load,fight,blind,table,src};
if(require.main===module){const a=process.argv.slice(2),n=+a.find(x=>/^\d+$/.test(x))||300,num=k=>+(a.find(x=>x.startsWith(k+'='))||'=0').split('=')[1],o={derby:a.includes('derby'),soft:a.includes('soft'),miss:num('miss'),ev:num('ev')||1,dev:a.includes('keys')?'keys':a.includes('taps')?'taps':''},C=load(),W=a.find(x=>x.startsWith('who=')),who=W?W.slice(4).split('+'):[...Object.keys(HANDS),...Object.keys(BLIND)];
  for(const b of who){console.log('\n'+b);const R=table(C,b,n,o);for(const s in R){const q=R[s];console.log('  '+s.padEnd(6)+Object.keys(q.ways).map(w=>`${w} ${String(Math.round(q.ways[w].pc)).padStart(3)}% ${q.ways[w].sec.toFixed(1).padStart(4)}s`).join('  ')+`  | all ${Math.round(q.pc)}% ${q.sec.toFixed(1)}s, three stars ${Math.round(q.stars)}%, snapped ${Math.round(q.snap/q.n*100)}%, eaten ${Math.round(q.eat/q.n*100)}%`);}}}
