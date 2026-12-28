// ─────────────────────────────────────────────────────────────
// minis_u2.js — how hard, how long and how dull are the minigames of chapters 6 to 9?
//   node tools/minis_u2.js                       everything, 60 tries each
//   node tools/minis_u2.js --only darner,form    some of: darner form tiptoe jars moments. With goals: exits 1 when one is missed
//   node tools/minis_u2.js --n 200               more tries.  --who ordinary,good   only these players
//   node tools/minis_u2.js --only darner --finger              steering with a finger on the picture instead of the pad
//   node tools/minis_u2.js --only darner --try 'mini/dragonfly.js|CHASE=22|CHASE=30'   the same with a line of the game changed on its
//                                                way into the page (nothing in js/ changes). Several, with ;; between them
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
const N=+arg('n',60),ONLY=arg('only','darner,form,tiptoe,jars,moments').split(','),TRY=String(arg('try','')||'').split(';;').filter(Boolean).map(t=>t.split('|')),FINGER=!!arg('finger',false),PICK=String(arg('who','')||'').split(',').filter(Boolean);

const WHO={clumsy:{react:25,err:12,away:420,off:45,greedy:.5,roll:.7,slip:.16,deep:.4},ordinary:{react:15,err:6,away:700,off:32,greedy:.25,roll:.85,slip:.07,deep:.6},good:{react:9,err:3,away:0,off:0,greedy:0,roll:.97,slip:.015,deep:.95},hammer:{hammer:true}};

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
  /** One player at the darner until she is through. A try ends with a faint. */
  U.darner=async(seed,P,o)=>{
    const FAR=560,DP=60,R=U.dice(seed);U.seed(seed);U.up();await Test.start({map:'swatroof',x:12,y:12,nohud:true});Input.mode=o.finger?'touch':'keys';
    let res;Scenes.push('dragonfly',{must:true}).then(r=>{res=r||{};});const D=Scenes.top;Main.step();Main.draw();const by={},hu=D.hurt;D.hurt=function(x,y,w){const r=hu.call(this,x,y,w);if(r)by[w]=(by[w]||0)+1;return r;};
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
    /** Is something going to hit in a moment that a roll helps against? [frames until then, what]. Signs and trains can only be flown around. */
    const danger=()=>{for(const i of D.items){if(i.done)continue;const d=i.z-D.z;if(d>330)break;if(d>DP&&i.k==='beam'&&!D.boost&&Math.abs(D.px-D.beamX(i))<16)return[(d-DP)/(7.4*D.slow),i];}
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
            const g=danger();if(g&&rollFor!==g[1]&&D.cool<=0){const lead=11+U.bell(R)*P.react*.35;if(g[0]<=Math.max(P.react+4,lead+2)||g[0]<P.react+lead){rollFor=g[1];if(R()<P.roll)at(f+Math.max(P.react,Math.round(g[0]-lead)),()=>{rollAt=f;out.rolls++;});}}
            const t=want(),same=plan&&plan.t===t[2]&&Math.hypot(plan.x-t[0],plan.y-t[1])<12;if(f>=look||(!same&&f>=since)){if(!same)since=f+P.react;if(!same)plan={t:t[2],x:t[0],y:t[1],ex:U.bell(R)*P.err/2.1,ey:U.bell(R)*P.err/2};
              const X=Math.max(-49,Math.min(49,plan.x+plan.ex)),Y=Math.max(13,Math.min(91,plan.y+plan.ey)),delay=same?Math.round(P.react*.5):P.react,drift=(k,l,v)=>v*(keys[k]||keys[l]?delay:4),dx=X-D.px-drift('left','right',D.vx),dy=Y-D.py-drift('up','down',D.vy); // she knows which way she is moving
              if(o.finger){const s=D.screen(X,Y);at(f+delay,()=>{aim={x:s[0]*2,y:s[1]*2};});look=f+delay+4;}
              else{const go=(d,k1,k2,v)=>{if(Math.abs(d)<5)return 0;const n=Math.max(2,Math.round(Math.abs(d)/v+U.bell(R)*P.react*.12)),k=d>0?k1:k2;at(f+delay,()=>key(k,true),1);at(f+delay+n,()=>key(k,false),1);return n;};
                const at0=f+delay;q=q.filter(e=>!e[2]||e[0]<at0);at(at0,()=>{for(const k of DIRN)key(k,false);});
                look=f+delay+Math.max(go(dx,'right','left',2.5),go(dy,'up','down',2.2))+4;}}}
          q=q.filter(e=>e[0]>f||(e[1](),false));
          if(o.finger){if(rollAt===f){Input.hold=null;liftT=2;}if(liftT>0){liftT--;if(liftT===0&&aim)Input.tap={x:aim.x,y:aim.y};}else Input.hold=aim;}
          else{if(rollAt===f)Input.press('a','keys');if(rollAt+2===f)Input.release('a');}}}
      Main.step();UI.items=[];UI.fire=null; // nothing is drawn here, so the buttons of the last picture would still be listening
      if(f%600===0)await U.flush();if(Scenes.top!==D)await U.flush();}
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
    /** Boxes that can be settled by somebody who also looks for where a stamp can still go: [[cell,value]] */
    const forced=p=>{const out=[];for(const u of p.units)for(let v=0;v<p.n;v++){if(u.cells.some(c=>p.g[c]===v))continue;const c=u.cells.filter(c=>p.g[c]<0&&cand(p,c).includes(v));if(c.length===1)out.push([c[0],v]);}return out;};
    let asked=0;const torn=[0,0,0];let known={},knownP=null;
    while(res===undefined&&f<40000){const m=D.mode;if(Scenes.top!==D){await U.flush();continue;}
      if(who==='hammer'){Main.draw();if(f>9000)break;Input.press('a','keys');go(2);Input.release('a');go(6);taps++;continue;}
      if(m==='done'){go(70);tap(240,200,0);continue;}
      if(m==='ask'){if(Dialog.active&&Dialog.active.choices&&Dialog.active.up>30){asked++;Input.press('down','keys');go(2);Input.release('down');go(4);Input.press('a','keys');go(2);Input.release('a');}else go(5);await U.flush();continue;} // 'After you'
      if(!D.playing){go(5);continue;}
      const p=D.p,e=p.g.map((v,i)=>v<0?i:-1).filter(i=>i>=0),stampXY=v=>{const[x,y,w,h]=D.stampAt(v);return[x+w/2,y+h/2];},live=v=>p.g.filter(q=>q===v).length<p.n;
      let i,v,think=0;if(knownP!==p){known={};knownP=p;}
      if(who==='random'){i=e[R()*e.length|0];const L=[...Array(p.n).keys()].filter(live);v=L[R()*L.length|0];think=10;}
      else if(who==='tryall'){i=e[0];const L=[...Array(p.n).keys()].filter(live);D._tried=D._tried&&D._tried.i===i&&D._tried.k===D.k?D._tried:{i,k:D.k,n:0};v=L[D._tried.n++%L.length];think=6;} // box after box, stamp after stamp, without looking at the form
      else{ // somebody who thinks. P.slip: overlooks a stamp in the row, column or box; P.deep: finds the place where a stamp can still go before losing patience and guessing between what is left
        const L=e.map(i=>[cand(p,i).filter(v=>!(known[i]||[]).includes(v)),i]).sort((a,b)=>a[0].length-b[0].length),one=L.filter(q=>q[0].length===1);
        if(R()<P.slip){i=e[R()*e.length|0];const A=[...Array(p.n).keys()].filter(q=>live(q)&&!(known[i]||[]).includes(q));v=A[R()*A.length|0];think=60+P.react*3;}
        else if(one.length){const q=one[R()*one.length|0];i=q[1];v=q[0][0];think=(p.n===4?70:110)+P.react*4;}
        else{const F=forced(p);think=170+P.react*6;if(F.length&&R()<P.deep){const q=F[R()*F.length|0];i=q[0];v=q[1];}else{i=L[0][1];v=L[0][0][R()*L[0][0].length|0];}}}
      const w=D.torn*3+D.wrong,k=D.k;go(think);const[cx,cy,s]=D.cellAt(i);tap(cx+s/2,cy+s/2,P?P.err*.6:3);go(P?P.react:8);const xy=stampXY(v);tap(xy[0],xy[1],P?P.err*.6:3);go(P?P.react:6);if(D.torn*3+D.wrong>w){bad++;(known[i]=known[i]||[]).push(v);}if(D.torn>torn[0]+torn[1]+torn[2])torn[k]++;}
    await U.flush();return{won:!!(res&&res.win),score:res&&res.score,frames:f,taps,bad,torn,nav:asked,filled:res?28:D.filled+[0,6,14][D.k]};};

  // ═══ tiptoe ═══
  U.settle=async max=>{let n=0;while((Script.running||Dialog.active||Scenes.top.name!=='world')&&n++<max){if(Dialog.active&&n%6===0)Input.press('a','keys');Main.step();if(Input.down.a)Input.release('a');await U.flush();}return n;};
  const PLACE={lobby:{map:'swatlobby',from:[11,24],to:[9,3],quest:'c9_lobby'},drawers:{map:'swatoffice',from:[24,5],to:[12,3],quest:'c9_file',flags:{c9_27:1,c9_ride:1,c9_asked:1}}};
  const isBoard=(x,y)=>World.objs.some(o=>o.type==='squeaky_board'&&o.x===x&&o.y===y);
  /** The cheapest way there: a tile for which `no` is true costs as much as `fear` steps. */
  U.way=(x0,y0,X1,Y1,no=()=>false,fear=1)=>{const p=World.player,best=new Map([[x0+','+y0,0]]),from=new Map([[x0+','+y0,null]]);let q=[[0,x0,y0]];while(q.length){q.sort((a,b)=>a[0]-b[0]);const[c,x,y]=q.shift();if(x===X1&&y===Y1){const out=[];let k=x+','+y;while(from.get(k)){const f=from.get(k);out.unshift(f[1]);k=f[0];}return out;}
    for(const d of DIRN){const nx=x+DIRS[d][0],ny=y+DIRS[d][1],k=nx+','+ny;if(!World.free(nx,ny,p,d)||World.exitAt(nx,ny))continue;const v=c+(no(nx,ny)?fear:1);if(best.has(k)&&best.get(k)<=v)continue;best.set(k,v);from.set(k,[x+','+y,d]);q.push([v,nx,ny]);}}return null;};
  /** How much of a puzzle the floor is: the shortest way and the loose tiles on it, and how many of them nobody can walk around. */
  U.floor=async where=>{const W=PLACE[where];await Test.start({map:W.map,x:W.from[0],y:W.from[1],quest:W.quest,flags:Object.assign({c9_in:1,noTravel:1},W.flags),nohud:true});await U.settle(200);const count=w=>{let[x,y]=W.from,n=0;for(const d of w||[]){x+=DIRS[d][0];y+=DIRS[d][1];if(isBoard(x,y))n++;}return n;},w=U.way(...W.from,...W.to),c=U.way(...W.from,...W.to,isBoard,999);
    return{short:w&&w.length,boards:count(w),clean:c&&c.length,must:count(c),all:World.objs.filter(o=>o.type==='squeaky_board').length};};
  /** Across a floor full of sleepers. sees: how many of the loose tiles she notices. knows: how likely she understands the snoring just by looking; learns: how likely after a loud
   *  squeak or after being caught. early: starts with the first Z, not somewhere in the middle of a breath (everybody does after being caught in spite of waiting). hasty: how often she goes anyway. how: 'run' holds the run button, 'drunk' walks about at random, 'blind' goes straight on. */
  U.tiptoe=async(seed,o)=>{const W=PLACE[o.where],R=U.dice(seed);U.seed(seed);U.up();C9.v=0;C9.map=null;await Test.start({map:W.map,x:W.from[0],y:W.from[1],quest:W.quest,flags:Object.assign({c9_in:1,noTravel:1},W.flags),nohud:true});await U.settle(200);
    const p=World.player,seen=new Map(),sees=(x,y)=>{if(!isBoard(x,y))return false;const k=x+','+y;if(!seen.has(k))seen.set(k,R()<o.sees);return seen.get(k);};let f=0,steps=0,boards=0,loud=0,top=0,sank=-99,early=!!o.early,knows=R()<o.knows,wait=Math.round(R()*90),go=0,v0=0;
    // what can be seen of the nearest sleeper: do the Zs climb?
    const climbs=(x,y)=>{let b=null,d=6.5;for(const g of World.objs)if(g.type==='sleeping_guard_chair'){const k=Math.hypot(g.x-x,g.y-y);if(k<d){d=k;b=g;}}return b?!!b.was:null;};
    const there=()=>p.x===W.to[0]&&p.y===W.to[1];if(o.how==='run')Input.press('run','keys');let rise=0;
    while(f<20000&&!there()){if(Script.running||Dialog.active){f+=await U.settle(3000);if(knows)early=true;if(R()<o.learns)knows=true; // caught although she waited: next time she starts with the first Z
        sank=-99;if(o.how==='run'&&!Input.down.run)Input.press('run','keys');go=0;continue;}
      if(wait>0)wait--;
      else if(!p.moving){let d;if(o.how==='drunk'){const L=DIRN.filter(d=>World.free(p.x+DIRS[d][0],p.y+DIRS[d][1],p,d)&&!World.exitAt(p.x+DIRS[d][0],p.y+DIRS[d][1]));d=L[R()*L.length|0];}
        else d=(U.way(p.x,p.y,...W.to,sees,8)||[])[0];if(!d)break;
        const nx=p.x+DIRS[d][0],ny=p.y+DIRS[d][1],on=isBoard(p.x,p.y);let ok=true;
        if(sees(nx,ny)&&knows&&!o.how){const c=climbs(nx,ny);if(c===null)ok=true;else if(on)ok=go>f-60||c;else{if(!c){rise=0;sank=f;}else rise++;if(R()<o.hasty/60)ok=true;else ok=c&&rise>=o.react&&rise<44&&(!early||sank>=f-rise-2);}}
        else if(knows&&!o.how&&C9.v>.5&&R()<.97)ok=false; // she heard somebody stir, and stands still for a moment
        if(ok){Input.press(d,'keys');Main.step();f++;Input.release(d);if(p.moving){steps++;if(isBoard(p.x,p.y)){boards++;seen.set(p.x+','+p.y,true);if(!on)go=f;}}}}
      Main.step();f++;if(C9.v>v0+.3){loud++;if(R()<o.learns)knows=true;}v0=C9.v;top=Math.max(top,C9.v);if(f%10===0)await U.flush();}
    U.up();if(Input.down.run)Input.release('run');return{there:there(),woke:G.flags.c9_woke||0,frames:f,steps,boards,loud,top,slippers:!!G.flags.c9_slip};};

  /** The six jars: every order of the four that matter, played for real. A jar whose lid went back on waits for the next round. */
  U.jars=async()=>{const all=[],perm=(a,L)=>L.length?L.forEach((x,i)=>perm([...a,x],L.filter((_,j)=>j!==i))):all.push(a),out=[];perm([],['cricket','cicada','honeybee','watchbeetle']);
    for(const o of all){U.seed(1);U.up();await Test.start({map:'swatlabs',x:2,y:3,quest:'c9_jars',flags:{c9_in:1,noTravel:1,c9_39:1,beat_pym9:1},nohud:true});await U.settle(200);C9.read={};C9.put=0;const all6=['orchid',...o,'dragonfly'];let woke=0,f=0,n=0;
      while(n++<4&&nJars()<6)for(const id of all6){if(G.flags['c9_jar_'+id])continue;const j=JARS.find(k=>k[0]===id);S.place('player',j[1],j[2]+1,'up');Script.run(s=>freeJar(s,id));f+=await U.settle(3000);if(!G.flags['c9_jar_'+id])woke++;}
      out.push({order:o.join(' '),woke,frames:f,done:nJars()===6});}return out;};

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
  const open=async()=>{const p=await b.newPage({viewport:{width:480,height:432}});
    for(const[f,was,now]of TRY)await p.route('**/'+f+'*',async r=>{const s=require('fs').readFileSync(path.join(__dirname,'..','js',f),'utf8'),t=TRY.filter(q=>q[0]===f).reduce((s,q)=>{if(!s.includes(q[1]))throw new Error('--try: not in '+f+': '+q[1]);return s.split(q[1]).join(q[2]);},s);await r.fulfill({body:t,contentType:'text/javascript'});});p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message);});await p.goto('file://'+path.join(__dirname,'..','index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);await p.evaluate(lib);return p;};
  const many=async(n,fn,arg)=>{const p=await open(),out=[];for(let i=0;i<n;i+=10)out.push(...await p.evaluate(async([src,from,to,arg])=>{const fn=new Function('return '+src)(),o=[];for(let i=from;i<to;i++)o.push(await fn(i+1,arg));return o;},[fn.toString(),i,Math.min(n,i+10),arg]));await p.close();return out;};
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1];},avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);

  // The goals. was: the same number before the games were changed (commit 2714d22)
  const GOALS=[],goal=(what,v,lo,hi,was,unit='%')=>GOALS.push([what,Math.round(v),lo,hi,was,unit]);
  if(ONLY.includes('darner')){console.log(`\nTHE GREEN DARNER  ${FINGER?'finger':'pad'}   (a try ends when she faints; "lost" = the go is over and starts again at the part)`);
    for(const[who,P]of Object.entries(WHO)){if(PICK.length&&!PICK.includes(who))continue;const n=who==='hammer'?Math.min(N,60):N,r=await many(n,(i,a)=>U.darner(i,a.P,a),{P,finger:FINGER});const w=r.filter(q=>q.first).length,by=k=>r.filter(q=>q.won&&q.faints<k).length,at=[0,1,2,3].map(s=>r.reduce((x,q)=>x+(q.where[0]===s?1:0),0));
      console.log(`  ${who.padEnd(9)} first try ${pct(w,n).padStart(4)}  by 2nd ${pct(by(2),n).padStart(4)}  by 3rd ${pct(by(3),n).padStart(4)}  by 5th ${pct(by(5),n).padStart(4)}  never lost ${pct(r.filter(q=>q.won&&!q.overs).length,n).padStart(4)}  hits ${avg(r.map(q=>q.hurt)).toFixed(1)}  hearts left (first-try wins) ${avg(r.filter(q=>q.first).map(q=>q.left)).toFixed(1)}  rings ${avg(r.map(q=>q.rings)).toFixed(0)}  rolls ${avg(r.map(q=>q.rolls)).toFixed(0)}  time ${sec(med(r.map(q=>q.frames)))}  first faint in part ${at.map((v,i)=>`${i+1}:${v}`).join(' ')}  hit by ${Object.entries(r.reduce((m,q)=>{for(const k in q.by)m[k]=(m[k]||0)+q.by[k];return m;},{})).map(([k,v])=>`${k} ${(v/n).toFixed(1)}`).join(', ')}`);
      const d='darner, '+(FINGER?'finger':'pad')+', '+who,one=100*w/n,five=100*by(5)/n,W=FINGER?{clumsy:52,ordinary:100,good:100,hammer:0}:{clumsy:4,ordinary:87,good:99,hammer:0};if(who==='ordinary')goal(d+': first try',one,40,65,W[who]);if(who==='good')goal(d+': first try',one,85,100,W[who]);if(who==='clumsy'){goal(d+': first try',one,0,30,W[who]);goal(d+': by the fifth',five,90,100,100);}if(who==='hammer')goal(d+': by the fifth',five,0,0,0);}}

  if(ONLY.includes('form')){const p=await open(),pg=await p.evaluate(()=>U.pages());await p.close();console.log('\nTHE CUSTOMS FORM');pg.forEach((q,k)=>console.log(`  page ${k+1}: ${q.blanks} empty boxes, ${q.start} of them settled at first sight. On the way: ${q.glance} by a glance at row, column and box, ${q.search} by asking where a stamp can go, ${q.deep} by more. Wrong stamps on offer: ${q.wrong}`));
    for(const[who,P]of[['clumsy',WHO.clumsy],['ordinary',WHO.ordinary],['good',WHO.good],['tryall',null],['random',null],['hammer',null]]){const n=who==='hammer'?3:N,r=await many(n,(i,a)=>U.form(i,a.who,a.P),{who,P});console.log(`  ${who.padEnd(9)} through ${pct(r.filter(q=>q.won).length,n).padStart(4)}  time ${sec(med(r.map(q=>q.frames)))}  taps ${med(r.map(q=>q.taps))}  wrong stamps ${avg(r.map(q=>q.bad)).toFixed(1)}  score ${med(r.map(q=>q.score||0))} of 300  boxes filled ${med(r.map(q=>q.filled))} of 28  torn pages ${avg(r.map(q=>q.torn[0]+q.torn[1]+q.torn[2])).toFixed(1)}  first go at page 1/2/3 ${[0,1,2].map(k=>pct(r.filter(q=>!q.torn[k]&&q.filled>[5,13,27][k]).length,n)).join(' ')}  none torn ${pct(r.filter(q=>q.won&&!(q.torn[0]+q.torn[1]+q.torn[2])).length,n)}  let NAV finish ${pct(r.filter(q=>q.nav).length,n)}`);
      const none=100*r.filter(q=>q.won&&!(q.torn[0]+q.torn[1]+q.torn[2])).length/n,two=100*r.filter(q=>!q.torn[1]&&q.filled>13).length/n,d='form, '+who;if(who==='random'){goal(d+': page 2 at the first go',two,0,10,100);goal(d+': no page torn',none,0,5,100);}if(who==='tryall')goal(d+': no page torn',none,0,5,100);if(who==='ordinary'){goal(d+': no page torn',none,40,85,100);goal(d+': time',med(r.map(q=>q.frames))/60,45,120,120,' s');}if(who==='good')goal(d+': no page torn',none,85,100,100);if(who==='clumsy')goal(d+': gets through',100*r.filter(q=>q.won).length/n,95,100,100);if(who==='hammer')goal(d+': gets through',100*r.filter(q=>q.won).length/n,0,0,0);}}

  if(ONLY.includes('tiptoe')){console.log('\nTIPTOE');
    for(const where of['lobby','drawers']){const p=await open(),q=await p.evaluate(w=>U.floor(w),where);await p.close();console.log(`  ${where}: the shortest way is ${q.short} steps with ${q.boards} loose tiles on it; nobody gets by with fewer than ${q.must} (${q.clean} steps); ${q.all} loose tiles on the floor`);
      for(const[who,o]of[['clumsy',{sees:.6,knows:.1,learns:.4,hasty:.5,react:25}],['ordinary',{sees:.85,knows:.3,learns:.75,hasty:.2,react:15}],['good',{sees:1,knows:.9,learns:1,hasty:0,react:9,early:true}],['blind',{sees:0,how:'blind'}],['run',{sees:0,how:'run'}],['drunk',{sees:0,how:'drunk'}]]){if(PICK.length&&!PICK.includes(who))continue;const n=who==='drunk'?Math.min(N,30):N,r=await many(n,(i,a)=>U.tiptoe(i,a),Object.assign({where},o,where==='drawers'?{knows:Math.max(o.knows||0,(o.learns||0)*.9)}:{})),by=k=>pct(r.filter(q=>q.there&&q.woke<k).length,n).padStart(4);
        console.log(`    ${who.padEnd(9)} there ${pct(r.filter(q=>q.there).length,n).padStart(4)}  first try ${by(1)}  by 2nd ${by(2)}  by 3rd ${by(3)}  by 5th ${by(5)}  slippers ${pct(r.filter(q=>q.slippers).length,n).padStart(4)}  loud ${avg(r.map(q=>q.loud)).toFixed(1)}  loudest ${avg(r.map(q=>q.top)).toFixed(2)} of 1  steps ${med(r.map(q=>q.steps))}  tiles trodden on ${med(r.map(q=>q.boards))}  time ${sec(med(r.map(q=>q.frames)))}`);
        const B=k=>100*r.filter(q=>q.there&&q.woke<k).length/n,d='tiptoe, '+where+', '+who;if(who==='ordinary'){goal(d+': first try',B(1),where==='lobby'?35:30,65,100);goal(d+': by the third',B(3),90,100,100);goal(d+': gets the slippers',100*r.filter(q=>q.slippers).length/n,0,10,0);}if(who==='good')goal(d+': first try',B(1),85,100,100);if(who==='clumsy')goal(d+': by the fifth',B(5),85,100,100);if(who==='blind')goal('tiptoe, '+where+', straight on: first try',B(1),0,0,100);if(who==='run')goal(d+': first try',B(1),0,0,0);}}}

  if(ONLY.includes('jars')){const p=await open(),r=await p.evaluate(()=>U.jars());await p.close();const w=r.filter(q=>!q.woke).length;console.log(`\nSIX JARS\n  ${w} of ${r.length} orders wake nobody (all of them start with the cricket: ${r.filter(q=>!q.woke).every(q=>/^cricket/.test(q.order))}); the floor wakes ${avg(r.map(q=>q.woke)).toFixed(1)} times on average, ${Math.max(...r.map(q=>q.woke))} at most; all six open in the end: ${r.every(q=>q.done)}`);goal('jars: orders that wake nobody',100*w/r.length,20,30,100);goal('jars: all six open in the end',100*r.filter(q=>q.done).length/r.length,100,100,100);}


  if(ONLY.includes('moments')){console.log('\nMOMENTS   (frames; "text" = with words on the screen; "still" = the longest stretch without words to turn)');const p=await open();
    const MG={'ch06_process read':[500,621],'ch06_process hammer':[300,473],'ch08b_wool hammer':[660,840],'ch08b_wool none':[1620,2700],'ch07_drive hammer':[1560,1740],'ch07_drive read':[2160,2340]};
    const show=(name,r)=>{const g=MG[name];if(g)goal(name,r.frames,0,g[0],g[1],' frames');return line(name,r);},line=(name,r)=>console.log(`  ${name.padEnd(30)} ${String(r.frames).padStart(5)} frames ${sec(r.frames).padStart(4)}  text ${String(r.text).padStart(4)}  still ${String(r.longest).padStart(4)}${r.over?'':'  NOT OVER'}`);
    for(const sc of['ch06_process','ch08b_bow','ch08b_wool'])for(const hands of['read','hammer','none'])show(sc+' '+hands,await p.evaluate(async([sc,hands])=>{U.seed(1);U.up();await Test.start({map:'shipbridge',x:11,y:12,nohud:true});return U.watch(()=>Scenes.push(sc,{}),hands);},[sc,hands]));
    for(const hands of['read','hammer']){ // these three have talk in them, and talk waits for you
      show('ch07_stone '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();await Test.start({map:'abeltent',x:6,y:7,quest:'c7_bring',nohud:true});await U.settle(400);const t=MAPS.abeltent.objects.find(o=>o[3]&&o[3].id==='tablet')[3].talk;return U.watch(()=>Script.run(s=>t(s)),hands);},hands));
      show('ch07_drive '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();await Test.start({map:'wreckage',x:40,y:48,quest:'c7_truck',flags:{c7_woke:1,c7_bye:1},nohud:true});await U.settle(600);let t;for(const m of Object.values(MAPS))for(const n of m.npcs||[])if(n.id==='felix'&&n.talk&&/driveOff/.test(n.talk.toString()))t=n.talk;return U.watch(()=>Script.run(s=>t(s)),hands);},hands));
      show('ch06_fall '+hands,await p.evaluate(async hands=>{U.seed(1);U.up();const fl={ch06_lights:1,ch06_fuse:1,ch06_crane:1,ch06_mimic:1,ch06_sal:1,ch06_form:1};for(const k of['cow','dot','brisk','orin','noll','cat'])fl['ch06_out_'+k]=1;await Test.start({map:'shiphold',x:9,y:16,quest:'c6_home',flags:fl,nohud:true});await U.settle(600);let t;for(const o of MAPS.shiphold.objects)if(o[3]&&typeof o[3].talk==='function'&&/lastOut/.test(o[3].talk.toString()))t=o[3].talk;for(const n of MAPS.shiphold.npcs||[])if(typeof n.talk==='function'&&/lastOut/.test(n.talk.toString()))t=n.talk;if(!t)return{frames:0,text:0,longest:0};return U.watch(()=>Script.run(s=>t(s)),hands);},hands));}
    await p.close();}
  if(GOALS.length&&!TRY.length){console.log('\nGOALS'.padEnd(53)+'now'.padStart(13)+'before'.padStart(14)+'   goal');for(const[w,v,lo,hi,was,u]of GOALS){const ok=v>=lo&&v<=hi;if(!ok)bad++;console.log(`  ${ok?'ok  ':'MISS'} ${w.padEnd(46)}${(v+u).padStart(12)}${(was+u).padStart(14)}   ${lo===hi?lo:lo+' to '+hi}`);}}
  await b.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
