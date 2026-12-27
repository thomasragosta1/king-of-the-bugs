// ─────────────────────────────────────────────────────────────
// minis_u2.js — how hard, how long and how dull are the minigames of chapters 6 to 9?
//   node tools/minis_u2.js                       everything, 60 tries each
//   node tools/minis_u2.js --only darner,form    some of: darner form tiptoe moments
//   node tools/minis_u2.js --n 200               more tries
//   node tools/minis_u2.js --only darner --rules shield,fair   the darner again with other rules, laid over the game while it
//                                                runs (nothing in js/ changes). See RULES below for the words.
//   node tools/minis_u2.js --only tiptoe --rules .6,.03         the same for sneaking: how loud a loose tile is, how much a quiet step calms
//   node tools/minis_u2.js --only darner --finger              steering with a finger on the picture instead of the pad
// Four players with fixed dice:
//   clumsy    reacts after 25 frames, aims 12 pixels wrong, looks away now and then
//   ordinary  15 frames, 6 pixels, looks away less often
//   good      9 frames, 3 pixels
//   hammer    only ever presses A
// They read the state of the scene, but only what is on the picture, and what they decide reaches the buttons late and a little wrong.
// Playwright has to be installed: export NODE_PATH=$(npm root -g)
// ─────────────────────────────────────────────────────────────
const{chromium}=require('playwright'),path=require('path');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true;};
const N=+arg('n',60),ONLY=arg('only','darner,form,tiptoe,moments').split(','),RULES=arg('rules','')||'',FINGER=!!arg('finger',false);

const WHO={clumsy:{react:25,err:12,away:420,off:45,greedy:.5,roll:.7},ordinary:{react:15,err:6,away:700,off:32,greedy:.25,roll:.85},good:{react:9,err:3,away:0,off:0,greedy:0,roll:.97},hammer:{hammer:true}};

/** Everything below runs in the page. */
function lib(){
  const U=window.U={};
  U.seed=n=>{let s=n*7919+13;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  // the players have dice of their own, so that they don't change what the game rolls
  U.dice=n=>{let s=n*104729+7;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  U.bell=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r());
  U.flush=()=>Test.flush();
  U.up=()=>{for(const k of['left','right','up','down','a','b'])if(Input.down[k])Input.release(k);Input.hold=null;Input.tap=null;};
  U.a=()=>{Input.press('a','keys');Main.step();Input.release('a');Main.step();};
  U.med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:NaN;};
  U.avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);

  // ═══ the green darner ═══
  /** Other rules, laid over the scene. fair: no slower world and no extra hearts after a faint. shield: a roll stops nets and lights, not signs and trains.
   *  long: a roll needs 90 frames to come back. fast/fast2: 10%/20% faster. two: only two hearts to begin with. heartless: no heart at each new part. */
  U.rules=(D,list)=>{for(const w of list){
    if(w==='fair'){Object.defineProperty(D,'slow',{configurable:true,get:()=>D._k||1});D.heal=function(){this.maxH=this.hearts=D._h||3;};D._h=D._h||3;}
    if(w==='two'){D._h=2;D.maxH=D.hearts=2;}
    if(w==='fast')D._k=1.1;if(w==='fast2')D._k=1.2;if(w==='fast3')D._k=1.35;
    if(w==='shield'){const m=D.meet;D.meet=function(o){if(o.k==='sign'||o.k==='train'){const r=this.roll;this.roll=0;m.call(this,o);this.roll=r;}else m.call(this,o);};}
    if(w==='long'){const s=D.step;D.step=function(){const r=this.roll;s.call(this);if(r<=0&&this.roll>0)this.cool=90;};}
    if(w==='heartless'){const e=D.enterSection;D.enterSection=function(n){const h=this.hearts;e.call(this,n);this.hearts=h;};}}};
  /** One player at the darner until she is through. A try ends with a faint. */
  U.darner=async(seed,P,o)=>{
    const FAR=560,DP=60,R=U.dice(seed);U.seed(seed);U.up();await Test.start({map:'swatroof',x:12,y:12,nohud:true});Input.mode=o.finger?'touch':'keys';
    let res;Scenes.push('dragonfly',{must:true}).then(r=>{res=r||{};});const D=Scenes.top;Main.step();U.rules(D,o.rules);Main.draw();const by={},hu=D.hurt;D.hurt=function(x,y,w){const r=hu.call(this,x,y,w);if(r)by[w]=(by[w]||0)+1;return r;};
    const out={faints:0,overs:0,first:0,frames:0,hits:[],hurt:0,rolls:0,sec:-1,where:[],firstFrames:0};
    let q=[],keys={},plan=null,look=0,awayT=0,nextAway=P.away?P.away*(.5+R()):1e9,rollAt=-1,rollFor=null,f=0,was='',hp=D.hearts,aim=null,liftT=0,since=0;
    const at=(t,fn,move)=>q.push([t,fn,move]),key=(k,on)=>{if(!!keys[k]===on)return;keys[k]=on;on?Input.press(k,'keys'):Input.release(k);};
    /** Where to be for what is coming: [x,y,what] in the darner's plane */
    const want=()=>{const v=7.4*D.slow*(D.boost>8?1.75:1),T=i=>(i.z-D.z-DP)/v,see=D.items.filter(i=>!i.done&&i.z-D.z>DP+8&&i.z-D.z<FAR),hard=see.find(i=>i.k==='sign'||i.k==='train');
      const need=(x,y,x0=D.px,y0=D.py)=>Math.max(Math.abs(x-x0)/2.5,Math.abs(y-y0)/2.2),lag=P.react*.5+5;
      const snack=see.find(i=>(i.k==='ring'||i.k==='mos')&&need(i.x,i.y)-6<T(i)),free=(i,x,y,m)=>x+6+m<i.x0||x-6-m>i.x1||y+4+m<i.y0||y-4-m>i.y1;
      // the ways past a sign or a train, seen from where she wants to be
      const ways=(i,x,y)=>{const m=8,c=[];if(free(i,x,y,m))c.push([x,y]);if(i.x1<40)c.push([Math.max(x,i.x1+6+m),y]);if(i.x0>-40)c.push([Math.min(x,i.x0-6-m),y]);if(i.y1<82)c.push([x,Math.max(y,Math.min(90,i.y1+4+m))]);if(i.y0>26)c.push([x,Math.min(y,Math.max(14,i.y0-4-m))]);return c.sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y));};
      let t=snack?[snack.x,snack.y,snack]:[D.px,D.py,null];
      if(hard){
        if(snack&&snack.z<hard.z-20){const w=ways(hard,snack.x,snack.y),ok=w.some(q=>need(q[0],q[1],snack.x,snack.y)+lag<T(hard)-T(snack));if(!ok){if(snack._g===undefined)snack._g=R()<P.greedy;if(!snack._g){const q=ways(hard,D.px,D.py)[0];t=[q[0],q[1],hard];}}}
        else{const x=snack?snack.x:D.px,y=snack?snack.y:D.py,w=ways(hard,x,y),q=w.find(q=>need(q[0],q[1])+(plan&&plan.t===hard?0:lag)<T(hard))||ways(hard,D.px,D.py)[0];t=[q[0],q[1],hard];}}
      // a searchlight: where it seems to be going
      const b=see.find(i=>i.k==='beam'&&T(i)<44);if(b){const x0=D.beamX(b),v=Math.cos(D.clk*.026*D.slow+b.ph)*42*.026*D.slow,x=x0+v*T(b)*.7;if(Math.abs(t[0]-x)<22)t=[x>0?Math.max(-46,x-30):Math.min(46,x+30),t[1],b];}
      // a net that is on its way: anywhere but here
      const n=D.nets.find(n=>!n.done&&n.z<330&&Math.hypot(t[0]-n.tx,t[1]-n.ty)<20);if(n)t=[n.tx>0?n.tx-28:n.tx+28,t[1],n];
      return t;};
    /** Is something going to hit in a moment? Frames until then, or -1. */
    const danger=()=>{for(const i of D.items){if(i.done)continue;const d=i.z-D.z;if(d>330)break;if(d>DP&&(i.k==='sign'||i.k==='train'||i.k==='beam')&&D.threat(i,d))return[(d-DP)/(7.4*D.slow),i];}
      for(const n of D.nets)if(!n.done&&n.z<300&&Math.hypot(D.px-n.tx,D.py-n.ty)<17)return[(n.z-DP)/(7.3*D.slow),n];return null;};
    while(res===undefined&&f<60000&&out.faints<(P.hammer?6:20)){f++;
      if(D.mode!==was){if(D.mode==='swoon'){out.faints++;out.where.push(D.sec);if(!out.firstFrames)out.firstFrames=out.frames;out.hits.push(1);}was=D.mode;plan=null;q=[];for(const k in keys)key(k,false);Input.hold=null;aim=null;hp=D.hearts;}
      if(D.mode==='howto'||D.mode==='over'||D.mode==='tally'){if(D.mode==='over'&&D.mt===31)out.overs++;if(D.mt>34||D.mode==='howto'&&f>5){Main.draw();U.a();if(D.mode==='tally')U.a();}else Main.step();if(Scenes.top!==D)await U.flush();continue;}
      if(D.paused){Main.draw();U.a();continue;}
      if(D.mode==='outro'){Input.press('a','keys');Main.step();Input.release('a');continue;}
      if(D.mode==='play'){out.frames++;if(D.hearts<hp)out.hurt++;hp=D.hearts;
        if(P.hammer){if(f%8===0)Input.press('a','keys');if(f%8===2)Input.release('a');}
        else if(D.wait<=0){
          if(awayT>0)awayT--;else if(--nextAway<0){awayT=P.off*(.6+.8*R());nextAway=P.away*(.5+R());}
          if(awayT<=0){
            const g=danger();if(g&&rollFor!==g[1]&&D.cool<=0&&(o.rules.includes('shield')?g[1].k!=='sign'&&g[1].k!=='train':true)){const lead=11+U.bell(R)*P.react*.35;if(g[0]<=Math.max(P.react+4,lead+2)||g[0]<P.react+lead){rollFor=g[1];if(R()<P.roll)at(f+Math.max(P.react,Math.round(g[0]-lead)),()=>{rollAt=f;out.rolls++;});}}
            const t=want(),same=plan&&plan.t===t[2]&&Math.hypot(plan.x-t[0],plan.y-t[1])<12;if(f>=look||(!same&&f>=since)){if(!same)since=f+P.react;if(!same)plan={t:t[2],x:t[0],y:t[1],ex:U.bell(R)*P.err/2.1,ey:U.bell(R)*P.err/2};
              const X=Math.max(-49,Math.min(49,plan.x+plan.ex)),Y=Math.max(13,Math.min(91,plan.y+plan.ey)),delay=same?Math.round(P.react*.5):P.react,drift=(k,l,v)=>v*(keys[k]||keys[l]?delay:4),dx=X-D.px-drift('left','right',D.vx),dy=Y-D.py-drift('up','down',D.vy); // she knows which way she is moving
              if(o.finger){const s=D.screen(X,Y);at(f+delay,()=>{aim={x:s[0]*2,y:s[1]*2};});look=f+delay+4;}
              else{const go=(d,k1,k2,v)=>{if(Math.abs(d)<5)return 0;const n=Math.max(2,Math.round(Math.abs(d)/v+U.bell(R)*P.react*.12)),k=d>0?k1:k2;at(f+delay,()=>key(k,true),1);at(f+delay+n,()=>key(k,false),1);return n;};
                const at0=f+delay;q=q.filter(e=>!e[2]||e[0]<at0);at(at0,()=>{for(const k of DIRN)key(k,false);});
                look=f+delay+Math.max(go(dx,'right','left',2.5),go(dy,'up','down',2.2))+4;}}}
          q=q.filter(e=>e[0]>f||(e[1](),false));
          if(o.finger){if(rollAt===f){Input.hold=null;liftT=2;}if(liftT>0){liftT--;if(liftT===0&&aim)Input.tap={x:aim.x,y:aim.y};}else Input.hold=aim;}
          else{if(rollAt===f)Input.press('a','keys');if(rollAt+2===f)Input.release('a');}}}
      Main.step();if(f%600===0)await U.flush();if(Scenes.top!==D)await U.flush();}
    out.won=!!(res&&res.win);out.score=res&&res.score;out.rings=D.ringsGot;out.left=D.hearts;out.by=by;out.first=out.won&&!out.faints;U.up();return out;};

  // ═══ the customs form ═══
  /** What each page asks for: which boxes follow from looking at one row, column and box, and which need a second thought. */
  U.pages=()=>Customs.PAGES.map((_,k)=>{const p=Customs.load(k),cand=(g,i)=>{const s=new Set();for(const u of p.units)if(u.cells.includes(i))for(const c of u.cells)if(g[c]>=0)s.add(g[c]);return[...Array(p.n).keys()].filter(v=>!s.has(v));};
    const g=p.given.slice();let glance=0,search=0,deep=0,wrong=0,shown=0,start=0;g.forEach((v,i)=>{if(v<0&&cand(g,i).length===1)start++;});
    for(;;){const e=g.map((v,i)=>v<0?i:-1).filter(i=>i>=0);if(!e.length)break;let i=e.find(i=>cand(g,i).length===1);if(i!==undefined)glance++;else{i=undefined;for(const u of p.units)for(let v=0;v<p.n&&i===undefined;v++){const c=u.cells.filter(c=>g[c]<0&&cand(g,c).includes(v));if(c.length===1)i=c[0];}if(i!==undefined)search++;else{i=e[0];deep++;}}
      for(let v=0;v<p.n;v++)if(v!==p.sol[i]&&g.filter(q=>q===v).length<p.n)wrong++;g[i]=p.sol[i];}
    return{blanks:p.blanks,start,glance,search,deep,wrong};});
  U.form=async(seed,who,P)=>{const R=U.dice(seed);U.seed(seed);U.up();await Test.start({map:'shipbridge',x:11,y:12,nohud:true});Input.mode='touch';let res;Scenes.push('sudoku',{must:true}).then(r=>{res=r||{};});const D=Scenes.top;let f=0,taps=0,bad=0,looked=0,hintT=0;
    const go=n=>{for(let i=0;i<n&&Scenes.top===D;i++){Main.step();f++;}},tap=(x,y,e)=>{Main.draw();Input.tap={x:x+U.bell(R)*e,y:y+U.bell(R)*e};go(2);taps++;};
    const cand=(p,i)=>{const s=new Set();for(const u of p.units)if(u.cells.includes(i))for(const c of u.cells)if(p.g[c]>=0)s.add(p.g[c]);return[...Array(p.n).keys()].filter(v=>!s.has(v));};
    const wrongs=()=>D.wrong;let last=0;
    while(res===undefined&&f<40000){const m=D.mode;if(Scenes.top!==D){await U.flush();continue;}
      if(who==='hammer'){Main.draw();if(D.playing&&f>9000)break;Input.press('a','keys');go(2);Input.release('a');go(6);taps++;continue;}
      if(m==='howto'){go(P?90:20);tap(240,376,0);continue;}
      if(m==='done'){go(70);tap(240,200,0);continue;}
      if(!D.playing){go(5);continue;}
      const p=D.p,e=p.g.map((v,i)=>v<0?i:-1).filter(i=>i>=0),stampXY=v=>{const big=p.n===4,h=big?77:49;return[318+(v%2)*79+37,156+Math.floor(v/2)*(h+6)+h/2];},live=v=>p.g.filter(q=>q===v).length<p.n;
      let i,v,think=0;
      if(who==='random'){i=e[R()*e.length|0];const L=[...Array(p.n).keys()].filter(live);v=L[R()*L.length|0];think=10;}
      else if(who==='tryall'){i=e[0];const L=[...Array(p.n).keys()].filter(live);D._tried=D._tried&&D._tried.i===i&&D._tried.k===D.k?D._tried:{i,k:D.k,n:0};v=L[D._tried.n++%L.length];think=6;} // box after box, stamp after stamp, without looking at the form
      else{ // somebody who thinks: the box with the fewest answers, a slip now and then
        i=e.map(i=>[cand(p,i).length,i]).sort((a,b)=>a[0]-b[0])[0][1];const C=cand(p,i);think=70+C.length*40+P.react*3;if(R()<P.greedy*.3){const L=[...Array(p.n).keys()].filter(live);v=L[R()*L.length|0];}else v=C.length===1?C[0]:(R()<1-P.greedy?p.sol[i]:C[R()*C.length|0]);}
      const w=D.wrong;go(think);const[cx,cy,s]=D.cellAt(i);tap(cx+s/2,cy+s/2,P?P.err*.6:3);go(P?P.react:8);const xy=stampXY(v);tap(xy[0],xy[1],P?P.err*.6:3);go(P?P.react:6);if(D.wrong>w)bad++;}
    await U.flush();return{won:!!(res&&res.win),score:res&&res.score,frames:f,taps,bad,filled:res?30:D.filled+[0,6,16][D.k]};};

  // ═══ tiptoe ═══
  U.settle=async max=>{let n=0;while((Script.running||Dialog.active||Scenes.top.name!=='world')&&n++<max){if(Dialog.active&&n%6===0)Input.press('a','keys');Main.step();if(Input.down.a)Input.release('a');await U.flush();}return n;};
  const PLACE={lobby:{map:'swatlobby',from:[11,24],to:[9,3],quest:'c9_lobby'},drawers:{map:'swatoffice',from:[24,5],to:[12,3],quest:'c9_file',flags:{c9_27:1,c9_ride:1,c9_asked:1}},jars:{map:'swatlabs',from:[2,3],to:[8,3],quest:'c9_jars',flags:{c9_39:1}}};
  const isBoard=(x,y)=>World.objs.some(o=>o.type==='squeaky_board'&&o.x===x&&o.y===y);
  /** The shortest way that stays off the tiles for which `no` is true. */
  U.way=(x0,y0,X1,Y1,no=()=>false)=>{const p=World.player,q=[[x0,y0]],from=new Map([[x0+','+y0,null]]);while(q.length){const[x,y]=q.shift();if(x===X1&&y===Y1){const out=[];let k=x+','+y;while(from.get(k)){const f=from.get(k);out.unshift(f[1]);k=f[0];}return out;}
    for(const d of DIRN){const nx=x+DIRS[d][0],ny=y+DIRS[d][1],k=nx+','+ny;if(from.has(k)||!World.free(nx,ny,p,d)||World.exitAt(nx,ny)||no(nx,ny))continue;from.set(k,[x+','+y,d]);q.push([nx,ny]);}}return null;};
  /** How much of a puzzle the floor is: the shortest way, the loose tiles on it, and the shortest way without any. */
  U.floor=async where=>{const W=PLACE[where];await Test.start({map:W.map,x:W.from[0],y:W.from[1],quest:W.quest,flags:Object.assign({c9_in:1,noTravel:1},W.flags),nohud:true});await U.settle(200);const w=U.way(...W.from,...W.to),c=U.way(...W.from,...W.to,isBoard);let[x,y]=W.from,n=0;for(const d of w||[]){x+=DIRS[d][0];y+=DIRS[d][1];if(isBoard(x,y))n++;}return{short:w&&w.length,boards:n,clean:c&&c.length,all:World.objs.filter(o=>o.type==='squeaky_board').length};};
  /** Across a floor full of sleepers. sees: how many of the loose tiles she notices; slip: how often she puts a foot wrong; how: 'run' holds the run button,
   *  'drunk' walks about at random. rule {board,calm}: other numbers for a loose tile (.36 today) and for a quiet step (.13), laid over the game. */
  U.tiptoe=async(seed,o)=>{const W=PLACE[o.where],R=U.dice(seed);U.seed(seed);U.up();C9.tries={};C9.v=0;C9.map=null;await Test.start({map:W.map,x:W.from[0],y:W.from[1],quest:W.quest,flags:Object.assign({c9_in:1,noTravel:1},W.flags),nohud:true});await U.settle(200);
    const p=World.player,seen=new Map(),sees=(x,y)=>{if(!isBoard(x,y))return false;const k=x+','+y;if(!seen.has(k))seen.set(k,R()<o.sees);return seen.get(k);};let f=0,steps=0,boards=0,top=0,first=0,left=true;const step0=MAPS[W.map].onStep;
    if(o.rule)World.map.onStep=(x,y)=>{const v=C9.v;step0(x,y);const d=C9.v-v;if(isBoard(x,y)&&d>0)C9.v=v+d*o.rule.board/.36;else if(d<0)C9.v=Math.max(0,v-o.rule.calm);};
    const there=()=>p.x===W.to[0]&&p.y===W.to[1];if(o.how==='run')Input.press('run','keys');
    while(f<14000&&!there()){if(Script.running||Dialog.active){if(left){left=false;first=f;}f+=await U.settle(3000);if(o.how==='run'&&!Input.down.run)Input.press('run','keys');continue;}
      if(!p.moving){let d;if(o.how==='drunk'||R()<o.slip){const L=DIRN.filter(d=>World.free(p.x+DIRS[d][0],p.y+DIRS[d][1],p,d)&&!World.exitAt(p.x+DIRS[d][0],p.y+DIRS[d][1]));d=L[R()*L.length|0];}
        else d=(U.way(p.x,p.y,...W.to,sees)||U.way(p.x,p.y,...W.to)||[])[0];if(!d)break;Input.press(d,'keys');Main.step();f++;Input.release(d);if(p.moving){steps++;if(isBoard(p.x,p.y))boards++;}}
      Main.step();f++;top=Math.max(top,C9.v);if(f%10===0)await U.flush();}
    if(o.rule)World.map.onStep=step0;U.up();if(Input.down.run)Input.release('run');return{there:there(),woke:G.flags.c9_woke||0,frames:f,steps,boards,top,slippers:!!G.flags.c9_slip};};

  // ═══ moments ═══
  /** A scene or a piece of story, watched by somebody who reads at 6 frames a letter-group and presses on, or who does nothing (hands='none'), or hammers.
   *  Returns frames, how many of them had text on the screen, and the longest stretch in which a press did nothing. */
  U.watch=async(start,hands)=>{let over=false,f=0,text=0,quiet=0,longest=0;start().then(()=>{over=true;},()=>{over=true;});await U.flush();
    while(!over&&f<9000){const a=Dialog.active;if(a){text++;quiet=0;}else{quiet++;longest=Math.max(longest,quiet);}
      let press=false;if(hands==='hammer'&&!(a&&a.choices))press=f%8===0;else if(hands!=='none'&&a){const L=Dialog.len(a);press=a.n>=L&&a.hold>L*1.1+14&&!a.choices||(a.choices&&(a.up||0)>40);}
      if(press)Input.press('a','keys');Main.step();if(press)Input.release('a');await U.flush();f++;}
    U.up();return{frames:f,text,longest,over};};
}

const pct=(a,b)=>String(Math.round(100*a/Math.max(1,b)))+'%',sec=f=>(f/60).toFixed(0)+'s';
(async()=>{
  const b=await chromium.launch();let bad=0;
  const open=async()=>{const p=await b.newPage({viewport:{width:480,height:432}});p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message);});await p.goto('file://'+path.join(__dirname,'..','index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(lib);return p;};
  const many=async(n,fn,arg)=>{const p=await open(),out=[];for(let i=0;i<n;i+=10)out.push(...await p.evaluate(async([src,from,to,arg])=>{const fn=new Function('return '+src)(),o=[];for(let i=from;i<to;i++)o.push(await fn(i+1,arg));return o;},[fn.toString(),i,Math.min(n,i+10),arg]));await p.close();return out;};
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1];},avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);

  if(ONLY.includes('darner')){const rules=RULES?String(RULES).split(','):[];console.log(`\nTHE GREEN DARNER  ${FINGER?'finger':'pad'}${rules.length?'  rules: '+rules.join(' '):''}   (a try ends when she faints; "lost" = the go is over and starts again at the part)`);
    for(const[who,P]of Object.entries(WHO)){const n=who==='hammer'?Math.min(N,60):N,r=await many(n,(i,a)=>U.darner(i,a.P,a),{P,rules,finger:FINGER});const w=r.filter(q=>q.first).length,by=k=>r.filter(q=>q.won&&q.faints<k).length,at=[0,1,2,3].map(s=>r.reduce((x,q)=>x+(q.where[0]===s?1:0),0));
      console.log(`  ${who.padEnd(9)} first try ${pct(w,n).padStart(4)}  by 2nd ${pct(by(2),n).padStart(4)}  by 3rd ${pct(by(3),n).padStart(4)}  by 5th ${pct(by(5),n).padStart(4)}  never lost ${pct(r.filter(q=>q.won&&!q.overs).length,n).padStart(4)}  hits ${avg(r.map(q=>q.hurt)).toFixed(1)}  hearts left (first-try wins) ${avg(r.filter(q=>q.first).map(q=>q.left)).toFixed(1)}  rings ${avg(r.map(q=>q.rings)).toFixed(0)}  rolls ${avg(r.map(q=>q.rolls)).toFixed(0)}  time ${sec(med(r.map(q=>q.frames)))}  first faint in part ${at.map((v,i)=>`${i+1}:${v}`).join(' ')}  hit by ${Object.entries(r.reduce((m,q)=>{for(const k in q.by)m[k]=(m[k]||0)+q.by[k];return m;},{})).map(([k,v])=>`${k} ${(v/n).toFixed(1)}`).join(', ')}`);}}

  if(ONLY.includes('form')){const p=await open(),pg=await p.evaluate(()=>U.pages());await p.close();console.log('\nTHE CUSTOMS FORM');pg.forEach((q,k)=>console.log(`  page ${k+1}: ${q.blanks} empty boxes, ${q.start} of them settled at first sight. On the way: ${q.glance} by a glance at row, column and box, ${q.search} by asking where a stamp can go, ${q.deep} by more. Wrong stamps on offer: ${q.wrong}`));
    for(const[who,P]of[['clumsy',WHO.clumsy],['ordinary',WHO.ordinary],['good',WHO.good],['tryall',null],['random',null],['hammer',null]]){const n=who==='hammer'?3:N,r=await many(n,(i,a)=>U.form(i,a.who,a.P),{who,P});console.log(`  ${who.padEnd(9)} through ${pct(r.filter(q=>q.won).length,n).padStart(4)}  time ${sec(med(r.map(q=>q.frames)))}  taps ${med(r.map(q=>q.taps))}  wrong stamps ${med(r.map(q=>q.bad))}  score ${med(r.map(q=>q.score||0))} of 300  boxes filled ${med(r.map(q=>q.filled))} of 30`);}}

  if(ONLY.includes('tiptoe')){const rule=RULES?(q=>({board:+q[0],calm:+q[1]}))(String(RULES).split(',')):null;console.log(`\nTIPTOE${rule?`  rules: a loose tile ${rule.board}, a quiet step ${rule.calm}`:''}`);
    for(const where of['lobby','drawers','jars']){const p=await open(),q=await p.evaluate(w=>U.floor(w),where);await p.close();console.log(`  ${where}: the shortest way is ${q.short} steps with ${q.boards} loose tiles on it, the shortest way without any is ${q.clean} steps; ${q.all} loose tiles on the floor`);
      for(const[who,o]of[['clumsy',{sees:.3,slip:.12}],['ordinary',{sees:.7,slip:.04}],['good',{sees:.95,slip:0}],['blind',{sees:0,slip:0}],['run',{sees:0,slip:0,how:'run'}],['drunk',{sees:0,slip:0,how:'drunk'}]]){const n=who==='blind'?3:who==='drunk'?Math.min(N,30):N,r=await many(n,(i,a)=>U.tiptoe(i,a),Object.assign({where,rule},o));
        console.log(`    ${who.padEnd(9)} there ${pct(r.filter(q=>q.there).length,n).padStart(4)}  never woke anybody ${pct(r.filter(q=>q.there&&!q.woke).length,n).padStart(4)}  woke ${avg(r.map(q=>q.woke)).toFixed(1)} times  slippers ${pct(r.filter(q=>q.slippers).length,n).padStart(4)}  loudest ${avg(r.map(q=>q.top)).toFixed(2)} of 1  steps ${med(r.map(q=>q.steps))}  tiles trodden on ${med(r.map(q=>q.boards))}  time ${sec(med(r.map(q=>q.frames)))}`);}}}

  if(ONLY.includes('moments')){console.log('\nMOMENTS   (frames; "text" = with words on the screen; "still" = the longest stretch without words to turn)');const p=await open();
    const show=(name,r)=>console.log(`  ${name.padEnd(30)} ${String(r.frames).padStart(5)} frames ${sec(r.frames).padStart(4)}  text ${String(r.text).padStart(4)}  still ${String(r.longest).padStart(4)}${r.over?'':'  NOT OVER'}`);
    for(const sc of['ch06_process','ch08b_bow','ch08b_wool'])for(const hands of['read','hammer','none'])show(sc+' '+hands,await p.evaluate(async([sc,hands])=>{U.seed(1);U.up();await Test.start({map:'shipbridge',x:11,y:12,nohud:true});return U.watch(()=>Scenes.push(sc,{}),hands);},[sc,hands]));
    for(const hands of['read','hammer']){ // these three have talk in them, and talk waits for you
      show('ch07_stone '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();await Test.start({map:'abeltent',x:6,y:7,quest:'c7_bring',nohud:true});await U.settle(400);const t=MAPS.abeltent.objects.find(o=>o[3]&&o[3].id==='tablet')[3].talk;return U.watch(()=>Script.run(s=>t(s)),hands);},hands));
      show('ch07_drive '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();await Test.start({map:'wreckage',x:40,y:48,quest:'c7_truck',flags:{c7_woke:1,c7_bye:1},nohud:true});await U.settle(600);let t;for(const m of Object.values(MAPS))for(const n of m.npcs||[])if(n.id==='felix'&&n.talk&&/driveOff/.test(n.talk.toString()))t=n.talk;return U.watch(()=>Script.run(s=>t(s)),hands);},hands));
      show('ch06_fall '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();const fl={ch06_lights:1,ch06_fuse:1,ch06_crane:1,ch06_mimic:1,ch06_sal:1,ch06_form:1};for(const k of['cow','dot','brisk','orin','noll','cat'])fl['ch06_out_'+k]=1;await Test.start({map:'shiphold',x:9,y:16,quest:'c6_home',flags:fl,nohud:true});await U.settle(600);let t;for(const o of MAPS.shiphold.objects)if(o[3]&&typeof o[3].talk==='function'&&/lastOut/.test(o[3].talk.toString()))t=o[3].talk;for(const n of MAPS.shiphold.npcs||[])if(typeof n.talk==='function'&&/lastOut/.test(n.talk.toString()))t=n.talk;if(!t)return{frames:0,text:0,longest:0};return U.watch(()=>Script.run(s=>t(s)),hands);},hands));}
    await p.close();}
  await b.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
